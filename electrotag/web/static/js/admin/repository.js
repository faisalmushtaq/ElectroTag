// The online repository (docs/admin_area.md, "The online repository"): while the study setting is on (Study settings,
// Online repository), the study team links recordings to where they are kept online, a Nextcloud share or any file
// store that serves files at a web address, and annotators' browsers fetch them from there when they open them, with
// no account in the repository and no copy of their own. Recordings are linked by the folder they were added from
// (its share link: the study makes each file's address from its path in the folder), when they are added or later
// for a dataset, a reference set or the recordings chosen in the list; or one by one, on a recording's page, with
// the share link of each of its files. After linking, the page checks one link as an annotator's browser would
// (js/data/repository.js) and says what stops it, such as a repository that does not let other web pages read
// its files. The links are secrets: the audit log keeps the recordings and the repository's host only.

import { h, clear } from '../ui/dom.js';
import { checkLink } from '../data/repository.js';
import { actionButton, card, checkbox, chip, field, messageArea, progressLine, select, textArea, textInput } from './ui.js';
import { plural } from './model.js';

/** The most recordings linked in one call (the study takes up to 1000). */
export const PART = 1000;

/** The words for a service. */
const SERVICE_WORDS = { nextcloud: 'Nextcloud', dropbox: 'Dropbox', onedrive: 'OneDrive', sharepoint: 'SharePoint', google: 'Google Drive', web: 'web address' };

/** The links typed in a box, one per line (blank lines left out). */
export function linesOf(text) {
  return String(text || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
}

/** What the list shows of a recording's link: a chip, or null when it has none. */
export function repositoryChip(r) {
  const s = r && r.repository;
  if (!s) return null;
  return s.changed ? chip('Link out of date', 'warning') : chip('Online', 'done');
}

/** The recordings a target of the folder form stands for: 'dataset:<id>', 'scope:<scope>' or 'chosen'. */
export function targetRecordings(recordings, target, chosen = []) {
  const list = recordings || [];
  if (target === 'chosen') return chosen;
  if (target.startsWith('dataset:')) {
    const id = target.slice(8);
    return list.filter((r) => r.scope === 'study' && (r.dataset_id || 'study-recordings') === id);
  }
  if (target.startsWith('scope:')) return list.filter((r) => r.scope === target.slice(6));
  return [];
}

/** Link recordings of one place to a folder, in parts; the answers merged. */
export async function linkToFolder(area, scope, folder, ids, onProgress = () => {}) {
  const out = { linked: [], cleared: [], unchanged: [], skipped: [] };
  for (let i = 0; i < ids.length; i += PART) {
    onProgress(i, ids.length);
    const r = await area.write('repository_links_set', { scope, folder, recording_ids: ids.slice(i, i + PART) });
    for (const k of Object.keys(out)) out[k].push(...(r[k] || []));
  }
  return out;
}

/** Check one linked recording's first link, as an annotator's browser would fetch it: {ok, message} or null. */
export async function checkOne(area, scope, recordingId) {
  const all = await area.read('repository_links_list', { scope });
  const rec = (all.recordings || []).find((r) => r.recording_id === recordingId);
  if (!rec || !rec.links.length) return null;
  return { recording_id: recordingId, ...(await checkLink(rec.links[0])) };
}

/** What a linking did, as a message with the check of one of its recordings. */
function linkedText(r) {
  const parts = [];
  if (r.linked.length) parts.push(`Linked ${plural(r.linked.length, 'recording')}`);
  if (r.unchanged.length) parts.push(`${plural(r.unchanged.length, 'recording')} linked already with the same links`);
  if (r.skipped.length) parts.push(`${r.skipped.length} skipped`);
  return `${parts.join('; ') || 'Nothing to link'}.`;
}

function checkBox(result) {
  if (!result) return null;
  return h(`div.${result.ok ? 'success' : 'banner'}`, { role: 'status' },
    h('p', {}, h('b', {}, result.ok ? `Checked ${result.recording_id || 'the link'}` : `Checked ${result.recording_id || 'the link'}: annotators cannot open it yet`)),
    h('p', {}, result.message));
}

/**
 * The Online repository card of the Recordings section: how many recordings are linked, and linking a folder.
 * @param {object} section the Recordings section (admin/recordings.js)
 */
export function repositoryCard(section) {
  const area = section.area;
  const msg = messageArea();
  const status = h('p.caption', { role: 'status' });
  const folder = textInput({ placeholder: 'https://cloud.example.ac.uk/s/…', name: 'repository_folder' });
  const target = select([]);
  target.setAttribute('aria-label', 'Which recordings');
  const onlyNew = checkbox('Leave the recordings that are linked already as they are', true);
  const progress = progressLine();
  const result = h('div.admin-stack');
  let chosen = [];
  const state = { enabled: false, linked: 0, changed: 0 };

  function fillTargets() {
    const keep = target.value;
    clear(target);
    if (chosen.length) target.append(h('option', { value: 'chosen' }, `The ${plural(chosen.length, 'recording')} chosen in the list`));
    const datasets = section.datasets.length ? section.datasets : [{ dataset_id: 'study-recordings', name: 'Study recordings' }];
    for (const d of datasets) target.append(h('option', { value: `dataset:${d.dataset_id}` }, `The dataset ${d.name || d.dataset_id}`));
    for (const s of section.sets.filter((x) => x.self_contained !== false)) {
      if (section.recordings.some((r) => r.scope === `set:${s.set_id}`)) target.append(h('option', { value: `scope:set:${s.set_id}` }, `The reference set ${s.name || s.set_id}`));
    }
    if ([...target.options].some((o) => o.value === keep)) target.value = keep;
  }

  const go = actionButton('Link them', { kind: 'primary', working: 'Linking…', msg, log: 'repository-link-folder', onClick: async () => {
    clear(result);
    const url = folder.value.trim();
    if (!url) throw new Error('Paste the share link of the folder first.');
    let list = targetRecordings(section.recordings, target.value, chosen);
    if (onlyNew.input.checked) list = list.filter((r) => !r.repository || r.repository.changed);
    if (!list.length) throw new Error('There are no recordings to link there: they are all linked already, or there are none.');
    const byScope = new Map();
    for (const r of list) byScope.set(r.scope, [...(byScope.get(r.scope) || []), r.recording_id]);
    const all = { linked: [], cleared: [], unchanged: [], skipped: [] };
    for (const [scope, ids] of byScope) {
      const r = await linkToFolder(area, scope, url, ids, (i, n) => progress.set(i / n, `Linking ${i + 1}–${Math.min(i + PART, n)} of ${n}…`));
      for (const k of Object.keys(all)) all[k].push(...r[k]);
    }
    progress.set(null, 'Checking one of them as an annotator\'s browser would…');
    const first = list.find((r) => all.linked.includes(r.recording_id) || all.unchanged.includes(r.recording_id));
    const checked = first ? await checkOne(area, first.scope, first.recording_id) : null;
    progress.hide();
    chosen = [];
    msg.show(all.linked.length || all.unchanged.length ? 'success' : 'note', linkedText(all));
    result.append(checkBox(checked) || '',
      all.skipped.length ? h('div.banner', {}, h('p', {}, h('b', {}, 'Skipped')), h('ul', {}, all.skipped.slice(0, 50).map((x) => h('li', {}, h('span.file', {}, x.recording_id), `: ${x.reason}`)))) : '');
    await section.reload();
  } });

  const el = card('Online repository',
    h('p', {}, 'Annotators open the recordings linked here straight from the study\'s online repository, without an account there or a copy of their own. '
      + 'Share the folder you added the recordings from (in Nextcloud: Share, then Share link, so that anyone with the link can view it, without a password), and paste its link. '
      + 'Each recording is found in it by its path, as when it was added. Recordings in Dropbox, OneDrive or Google Drive are linked one by one, on their own pages.'),
    status,
    h('div.form-grid', {}, field('Folder link', folder, { hint: 'The share link of the folder in the repository that matches the folder the recordings were added from.', wide: true }),
      field('Which recordings', target)),
    onlyNew,
    h('div.btn-row', {}, go),
    progress, msg, result);
  el.hidden = true;
  el.dataset.card = 'repository';

  return {
    el,
    state,
    /** Read whether the study uses its repository, and how many recordings are linked; the card shows only then. */
    async load() {
      try {
        const got = await area.read('repository_links_list');
        state.enabled = Boolean(got.enabled);
      } catch { state.enabled = false; }
      state.linked = section.recordings.filter((r) => r.repository && !r.repository.changed).length;
      state.changed = section.recordings.filter((r) => r.repository && r.repository.changed).length;
      el.hidden = !state.enabled;
      status.textContent = `${plural(state.linked, 'recording')} of ${section.recordings.length} linked.`
        + (state.changed ? ` ${plural(state.changed, 'recording')} ${state.changed === 1 ? 'was' : 'were'} added again from another file since ${state.changed === 1 ? 'it was' : 'they were'} linked: link ${state.changed === 1 ? 'it' : 'them'} again.` : '');
      fillTargets();
    },
    /** Link the recordings chosen in the list (the list's bulk bar). */
    useChosen(list) {
      chosen = list;
      fillTargets();
      target.value = 'chosen';
      el.scrollIntoView({ block: 'start' });
      folder.focus({ preventScroll: true });
    },
  };
}

/**
 * The online repository on a recording's page: its links, one per file, to change, check or take off.
 * @param {object} section the Recordings section
 * @param {object} r the recording, as the list has it
 */
export function repositoryDetail(section, r) {
  const area = section.area;
  const msg = messageArea();
  const box = textArea({ rows: 3, placeholder: 'https://cloud.example.ac.uk/s/… (one link per file)' });
  box.name = 'repository_links';
  box.setAttribute('aria-label', `Links to the files of ${r.recording_id} in the online repository`);
  const result = h('div.admin-stack');
  const how = h('p.caption');
  const body = { scope: r.scope };
  const load = async () => {
    const got = await area.read('repository_links_list', { scope: r.scope });
    const rec = (got.recordings || []).find((x) => x.recording_id === r.recording_id);
    box.value = rec ? rec.links.join('\n') : '';
    how.textContent = rec
      ? `Linked ${rec.how === 'folder' ? 'from its folder' : 'file by file'} (${SERVICE_WORDS[rec.service] || rec.service}) by ${rec.set_by || '–'}.${rec.changed ? ' It was added again from another file since: link it again.' : ''}`
      : 'Not linked yet. Paste the share link of each of its files, one per line (a BrainVision recording has three).';
  };
  const save = actionButton('Save the links', { kind: 'primary', working: 'Saving…', msg, log: 'repository-save', onClick: async () => {
    clear(result);
    const links = linesOf(box.value);
    if (!links.length) throw new Error('Paste the links first, or use Take the link off.');
    const out = await area.write('repository_links_set', { ...body, items: [{ recording_id: r.recording_id, links }] });
    msg.show('success', out.linked.length ? 'Links saved.' : 'These links were saved already.');
    result.append(checkBox({ recording_id: r.recording_id, ...(await checkLink(links[0])) }));
    await section.reload();
  } });
  const check = actionButton('Check', { working: 'Checking…', msg, log: 'repository-check', onClick: async () => {
    clear(result);
    const links = linesOf(box.value);
    if (!links.length) throw new Error('There is no link to check.');
    for (const url of links) result.append(checkBox({ recording_id: r.recording_id, ...(await checkLink(url)) }));
  } });
  const off = actionButton('Take the link off', { working: 'Saving…', msg, log: 'repository-off', onClick: async () => {
    clear(result);
    const out = await area.write('repository_links_set', { ...body, items: [{ recording_id: r.recording_id, links: [] }] });
    msg.show('success', out.cleared.length ? 'The link is off: annotators choose this recording\'s file themselves.' : 'It had no link.');
    await section.reload();
  } });
  const el = h('div.repository-detail', {},
    h('h3', {}, 'Online repository'),
    how, field('Links to its files', box), h('div.btn-row', {}, save, check, off), msg, result);
  load().catch((exc) => msg.problem(exc));
  return el;
}

/** The field of the adding card: the folder's link in the repository, to link the recordings as they are added. */
export function addFolderField() {
  const input = textInput({ placeholder: 'https://cloud.example.ac.uk/s/… (optional)', name: 'repository_add_folder' });
  const el = field('Its folder in the online repository', input, { hint: 'The share link of the same folder in the study\'s online repository. The recordings added are linked to it, so that annotators open them from there. Leave it empty to link them later.', wide: true });
  el.hidden = true;
  return { el, input };
}
