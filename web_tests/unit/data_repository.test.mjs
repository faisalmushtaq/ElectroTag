// The study's online repository in the browser (js/data/links.js, js/data/repository.js and admin/repository.js):
// Nextcloud share links and the WebDAV addresses the study makes for the files of a shared folder, the items the
// open view fetches, and the admin area's check of a link, which says in plain words what stops an annotator's
// browser. The whole way, from the admin area to an annotator's open view, is tried in a browser
// (web_tests/e2e/zf_repository.e2e.mjs) against a stand-in repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { directLink } = await import('../../electrotag/web/static/js/data/links.js');
const { checkLink, corsAdvice, repositoryItems } = await import('../../electrotag/web/static/js/data/repository.js');
const { fetchLinkedFiles } = await import('../../electrotag/web/static/js/data/fetch_links.js');
const { linesOf, targetRecordings } = await import('../../electrotag/web/static/js/admin/repository.js');

const DAV = 'https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7';

test('a Nextcloud file share is read from its download address, at any host and below any path', () => {
  for (const text of ['https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7', 'https://cloud.example.ac.uk/index.php/s/Ab12Cd34Ef56Gh7',
    'https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7/download', 'https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7/']) {
    const l = directLink(text);
    assert.equal(l.service, 'nextcloud', text);
    assert.equal(l.url, 'https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7/download', text);
    assert.equal(l.downloadUrl, l.url);
    assert.equal(l.readable, true);
  }
  assert.equal(directLink('https://uni.example.org/nextcloud/s/Ab12Cd34Ef56Gh7').url, 'https://uni.example.org/nextcloud/s/Ab12Cd34Ef56Gh7/download');
});

test('a file of a shared Nextcloud folder is read at its WebDAV address, and downloaded through the share as the fallback', () => {
  const l = directLink(`${DAV}/sub-01/eeg/sub-01%20task_eeg.edf`);
  assert.equal(l.service, 'nextcloud');
  assert.equal(l.url, `${DAV}/sub-01/eeg/sub-01%20task_eeg.edf`);
  assert.equal(l.name, 'sub-01 task_eeg.edf');
  assert.equal(l.downloadUrl, 'https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7/download?path=%2Fsub-01%2Feeg&files=sub-01%20task_eeg.edf');
  // other addresses are left as they were
  assert.equal(directLink('https://store.example.org/s/a.edf').service, 'web');
});

test('the open view fetches a recording\'s linked files, its electrodes.tsv optional', () => {
  assert.deepEqual(repositoryItems([`${DAV}/r.vhdr`, `${DAV}/r.vmrk`, `${DAV}/r.eeg`, `${DAV}/sub-01_electrodes.tsv`]), [
    { role: '', url: `${DAV}/r.vhdr` }, { role: '', url: `${DAV}/r.vmrk` }, { role: '', url: `${DAV}/r.eeg` },
    { role: '', url: `${DAV}/sub-01_electrodes.tsv`, optional: true }]);
  assert.deepEqual(repositoryItems(null), []);
  assert.deepEqual(repositoryItems(['', 3]), []);
});

test('files from the repository arrive as if chosen, without cookies, referrer or custom headers', async () => {
  let asked = null;
  const r = await fetchLinkedFiles(repositoryItems([`${DAV}/sub-01/eeg/sub-01_eeg.edf`]), {
    fetchImpl: async (url, init) => { asked = { url, init }; return new Response('EDF', { status: 200, headers: { 'Content-Length': '3' } }); },
  });
  assert.equal(asked.url, `${DAV}/sub-01/eeg/sub-01_eeg.edf`);
  assert.equal(asked.init.credentials, 'omit');
  assert.equal(asked.init.headers, undefined, 'a simple request: the repository needs to allow it, and no preflight');
  assert.equal(r.files[0].name, 'sub-01_eeg.edf');
});

// ------------------------------------------------------------------ the admin area's check
const ok = async () => new Response(new Uint8Array(5000), { status: 200, headers: { 'Content-Length': '5000', 'Content-Disposition': 'attachment; filename="sub-01_eeg.edf"' } });

test('a link annotators can open is said to be so, with the file\'s name and size', async () => {
  const r = await checkLink(`${DAV}/sub-01/eeg/sub-01_eeg.edf`, { fetchImpl: ok, origin: 'https://study.web.app' });
  assert.equal(r.ok, true);
  assert.equal(r.name, 'sub-01_eeg.edf');
  assert.equal(r.size, 5000);
  assert.match(r.message, /^ElectroTag can read sub-01_eeg\.edf from Nextcloud \(5,000 bytes\): annotators' browsers will open it by themselves\.$/);
});

test('what stops an annotator\'s browser is said in plain words, with what to change', async () => {
  const blocked = async () => { throw new TypeError('Failed to fetch'); };
  const r = await checkLink(`${DAV}/a.edf`, { fetchImpl: blocked, origin: 'https://study.web.app' });
  assert.equal(r.ok, false);
  assert.equal(r.kind, 'blocked');
  assert.match(r.message, /did not let ElectroTag's pages read the file/);
  assert.match(r.message, /Access-Control-Allow-Origin: https:\/\/study\.web\.app/);
  const pw = await checkLink(`${DAV}/a.edf`, { fetchImpl: async () => new Response('no', { status: 401 }) });
  assert.equal(pw.kind, 'not_public');
  assert.match(pw.message, /share with a password cannot be used/);
  const page = await checkLink('https://store.example.org/a.edf', { fetchImpl: async () => new Response('<html>', { status: 200, headers: { 'Content-Type': 'text/html' } }) });
  assert.equal(page.kind, 'page');
  const gone = await checkLink('https://store.example.org/a.edf', { fetchImpl: async () => new Response('', { status: 404 }) });
  assert.equal(gone.kind, 'not_found');
  const google = await checkLink('https://drive.google.com/file/d/abc/view');
  assert.equal(google.kind, 'refuses');
  const bad = await checkLink('http://example.org/a.edf');
  assert.equal(bad.kind, 'insecure');
  const slow = await checkLink(`${DAV}/a.edf`, { timeoutMs: 20,
    fetchImpl: (url, init) => new Promise((resolve, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('stop'), { name: 'AbortError' })))) });
  assert.equal(slow.kind, 'slow');
});

test('the advice on CORS names the site, for Nextcloud and for any file store', () => {
  assert.match(corsAdvice('nextcloud', 'https://x.web.app'), /\/public\.php\/dav\/ and \/s\//);
  assert.match(corsAdvice('web', 'https://x.web.app'), /CORS rules/);
  assert.match(corsAdvice('dropbox', ''), /download each file/);
});

test('the admin area reads links one per line and finds the recordings a folder is linked to', () => {
  assert.deepEqual(linesOf(' https://a/x.vhdr \n\nhttps://a/x.vmrk\r\n'), ['https://a/x.vhdr', 'https://a/x.vmrk']);
  const recs = [{ scope: 'study', recording_id: 'a', dataset_id: 'youth' }, { scope: 'study', recording_id: 'b', dataset_id: null },
    { scope: 'set:t1', recording_id: 'c' }];
  assert.deepEqual(targetRecordings(recs, 'dataset:youth').map((r) => r.recording_id), ['a']);
  assert.deepEqual(targetRecordings(recs, 'dataset:study-recordings').map((r) => r.recording_id), ['b']);
  assert.deepEqual(targetRecordings(recs, 'scope:set:t1').map((r) => r.recording_id), ['c']);
  assert.deepEqual(targetRecordings(recs, 'chosen', [recs[1]]), [recs[1]]);
});
