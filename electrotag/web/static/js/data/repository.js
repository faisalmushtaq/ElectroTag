// The study's online repository (docs/admin_area.md, "The online repository"): recordings the study team has
// linked to a Nextcloud share or another file store, which annotators' browsers fetch straight from there
// (js/data/fetch_links.js) without an account or a copy of their own. The study sends each annotator the links
// of their own recordings (items[].repository of GET /assignments); experts and administrators ask for the links
// of a recording they open (the expert operation repository_link_get). Here: the items the open view fetches,
// and the check the admin area makes of a link, which reads the start of the file as an annotator's browser
// would and says in plain words what stops it. Plain ES module without DOM access, so that Node can test it.

import { problemForStatus } from './fetch_links.js';
import { directLink, fileNameFromDisposition, LinkProblem, SERVICE_NAMES } from './links.js';

/** How long a check waits for the repository's answer. */
export const CHECK_WAIT_MS = 20000;

/** Whether a file name is that of a BIDS electrodes.tsv or coordsystem.json (optional when fetched). */
const SIDECAR = /(^|_)(electrodes\.tsv|coordsystem\.json)$/i;

/**
 * The files of a recording to fetch from its links, as the link panel takes them (js/views/links_panel.js).
 * @param {string[]} links
 * @returns {{role: string, url: string, optional?: boolean}[]}
 */
export function repositoryItems(links) {
  return (Array.isArray(links) ? links : []).filter((x) => typeof x === 'string' && x).map((url) => {
    let name = '';
    try { name = directLink(url).name; } catch { /* the fetch says what is wrong with it */ }
    return { role: '', url, ...(SIDECAR.test(name) ? { optional: true } : {}) };
  });
}

/** What the study team does when the repository does not let other web pages read its files. */
export function corsAdvice(service, origin) {
  const site = origin || 'ElectroTag\'s address';
  if (service === 'nextcloud') {
    return `Nextcloud lets only its own pages read its files until its web server allows others. Ask whoever runs it to add the header Access-Control-Allow-Origin: ${site} (with Access-Control-Expose-Headers: Content-Disposition, Content-Length) for /public.php/dav/ and /s/ in the web server's settings; the admin guide gives the lines for Apache and nginx.`;
  }
  if (service === 'web') {
    return `The server that holds the file has to allow web pages from ${site} to read it (CORS): add Access-Control-Allow-Origin: ${site} to its answers. Storage services such as Amazon S3 or Azure call this their CORS rules.`;
  }
  return 'Annotators can still download each file and choose it, which the page offers them.';
}

/**
 * Check a link as an annotator's browser would fetch it: ask for the file, read the start of its answer and stop.
 * Never rejects.
 * @param {string} url
 * @param {{fetchImpl?: typeof fetch, timeoutMs?: number, origin?: string}} [options]
 * @returns {Promise<{ok: boolean, service: string, kind?: string, message: string, name?: string, size?: number|null}>}
 */
export async function checkLink(url, options = {}) {
  const fetchImpl = options.fetchImpl || globalThis.fetch.bind(globalThis);
  const origin = options.origin ?? (globalThis.location ? globalThis.location.origin : '');
  let link;
  try { link = directLink(url); } catch (e) {
    if (e instanceof LinkProblem) return { ok: false, service: '', kind: e.kind, message: e.message };
    throw e;
  }
  const who = SERVICE_NAMES[link.service] || SERVICE_NAMES.web;
  const fail = (kind, message) => ({ ok: false, service: link.service, kind, message });
  if (!link.readable || !link.url) {
    return fail('refuses', `${who} does not let other web pages read its files, so annotators would download each file and choose it. A Nextcloud share, or a file store that allows ElectroTag's pages (CORS), opens by itself.`);
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), options.timeoutMs ?? CHECK_WAIT_MS);
  let res;
  try {
    res = await fetchImpl(link.url, { method: 'GET', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'follow', cache: 'no-store', signal: ac.signal });
  } catch (e) {
    clearTimeout(timer);
    if (e && e.name === 'AbortError') return fail('slow', `${who} did not answer within ${Math.round((options.timeoutMs ?? CHECK_WAIT_MS) / 1000)} seconds. Try again; if it stays slow, annotators will wait too.`);
    return fail('blocked', `${who} did not let ElectroTag's pages read the file, so annotators' browsers cannot open it yet. ${corsAdvice(link.service, origin)}`);
  }
  try {
    if (!res.ok) {
      const [message, kind] = problemForStatus(res.status, link);
      const share = res.status === 401 && link.service === 'nextcloud' ? ' A Nextcloud share with a password cannot be used: take the password off the share, or share it again without one.' : '';
      return fail(kind, `${message}${share}`);
    }
    if ((res.headers.get('content-type') || '').toLowerCase().startsWith('text/html')) {
      return fail('page', 'The link opens a web page instead of the file. Share the file (or its folder) with everyone who has the link, and paste the share link itself.');
    }
    const length = res.headers.get('content-length');
    const size = length !== null && !res.headers.get('content-encoding') && Number.isFinite(Number(length)) ? Number(length) : null;
    const name = fileNameFromDisposition(res.headers.get('content-disposition')) || link.name || '';
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      await reader.read();
      try { await reader.cancel(); } catch { /* already closed */ }
    }
    return { ok: true, service: link.service, message: `ElectroTag can read ${name || 'the file'} from ${who}${size !== null ? ` (${size.toLocaleString('en-GB')} bytes)` : ''}: annotators' browsers will open it by themselves.`, name, size };
  } catch (e) {
    if (e && e.name === 'AbortError') return fail('slow', `${who} began to send the file but did not finish the start of it in time. Try again.`);
    return fail('interrupted', `The answer from ${who} was interrupted. Try again.`);
  } finally {
    clearTimeout(timer);
    try { ac.abort(); } catch { /* done */ }
  }
}
