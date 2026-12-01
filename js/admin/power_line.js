// Power-line frequency (docs/admin_area.md, "Power-line frequency"): each recording's notch filter is set at the mains
// frequency of the place it was made, 50 or 60 Hz, which registration reads from its BIDS eeg.json
// (PowerLineFrequency). Where it is missing, or the recording was registered before ElectroTag read it, the study team
// finds it here before the recording can be given to anyone: choose the recordings' folder again so that the browser
// reads their eeg.json (power_line_read.js), or choose 50 or 60 Hz for the recordings ticked, or a default for a
// dataset. What was given out before stays given. While some recordings lack a frequency, a notice at the top of the
// admin area says so from the moment an administrator signs in (powerLineNotice).

import { h, clear } from '../ui/dom.js';
import { CAN_CHOOSE_FOLDER, acceptFiles } from '../util.js';
import { actionButton, card, dataTable, messageArea, recordingName, select, textInput } from './ui.js';
import { plural } from './model.js';

const FREQUENCIES = [['50', '50 Hz (UK, Europe, most of Asia, Africa, Australia)'], ['60', '60 Hz (North and Central America, parts of South America, Korea, Taiwan)'], ['other', 'Another frequency…']];

/** A frequency typed by the study team: any number above 0 and at most 1000 Hz, taken as it is (null otherwise). */
export function typedHz(text) {
  const t = String(text || '').trim();
  if (!/^[+]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]+)?$/.test(t)) return null;
  const x = Number(t);
  return Number.isFinite(x) && x > 0 && x <= 1000 ? x : null;
}

/** The most recordings sent in one call (the study takes up to 5000): a large upload is sent in parts. */
export const PART = 1000;

/** `items` in parts of at most `n`. */
export function inParts(items, n = PART) {
  const out = [];
  for (let i = 0; i < items.length; i += n) out.push(items.slice(i, i + n));
  return out;
}

/** The items that confirm, as their eeg.json gives it, the frequency of every recording of `rows` waiting for it. */
export function confirmItems(rows) {
  return (rows || []).filter((r) => r.state === 'unconfirmed' && r.hz != null).map((r) => ({ scope: r.scope, recording_id: r.recording_id, hz: r.hz }));
}

/** A choice of 50 Hz, 60 Hz or another frequency typed in: {el, value(): number | null | undefined} (undefined: none chosen). */
function frequencyChoice(first, label, log) {
  const sel = select([['', first], ...FREQUENCIES], '');
  sel.setAttribute('aria-label', label);
  sel.dataset.log = log;
  const other = textInput({ placeholder: 'Hz, for example 55' });
  other.setAttribute('aria-label', `${label}: another frequency in Hz`);
  other.setAttribute('inputmode', 'decimal');
  other.hidden = true;
  sel.addEventListener('change', () => { other.hidden = sel.value !== 'other'; });
  return {
    el: h('span.row.wrap', {}, sel, other),
    set(hz) {
      if (hz == null) { sel.value = ''; other.hidden = true; return; }
      if (hz === 50 || hz === 60) { sel.value = String(hz); other.hidden = true; return; }
      sel.value = 'other'; other.value = String(hz); other.hidden = false;
    },
    value() {
      if (!sel.value) return undefined;
      if (sel.value !== 'other') return Number(sel.value);
      const hz = typedHz(other.value);
      if (hz === null) throw new Error('Type the frequency in Hz: a number above 0 and at most 1000.');
      return hz;
    },
  };
}

/** Where a recording stands, in words. */
export function stateText(r) {
  if (r.state === 'unchecked') return 'Not looked for yet: registered before ElectroTag read it';
  if (r.state === 'unconfirmed') return `Its eeg.json says ${r.value || r.hz} Hz, not 50 or 60 Hz: confirm it, or choose another`;
  if (r.value != null && r.value !== '') return `Its eeg.json says ${r.value}, which the notch filter cannot use`;
  return r.checked_at ? 'Not in its eeg.json (looked for again)' : 'Not in its eeg.json';
}

/** Who has it already, in words ('' when no one). */
export function givenText(r) {
  const parts = [];
  if (r.assigned) parts.push(`given to ${plural(r.assigned, 'person', 'people')}`);
  if (r.browsed) parts.push('in a dataset experts look through');
  return parts.length ? `${parts.join(', ')}: kept` : '';
}

/** The summary above the list. */
export function summaryText(status) {
  const c = (status && status.counts) || {};
  if (status && status.required === false) {
    const left = (status.recordings || []).length;
    return 'The study fixes the notch filter off for everyone (Study settings, Display filters), so no one needs a power-line frequency and recordings are given out without one.'
      + (left ? ` ${plural(left, 'recording')} ${left === 1 ? 'has' : 'have'} none yet: that matters again only if the notch filter is turned on, and you can find ${left === 1 ? 'it' : 'them'} beforehand below.` : '');
  }
  const n = (status && status.needed) || 0;
  if (!n) return 'Every recording\'s power-line frequency is known: each one\'s notch filter is set at it.';
  const parts = [];
  if (c.unchecked) parts.push(`${plural(c.unchecked, 'recording')} registered before ElectroTag read it from the eeg.json`);
  if (c.missing) parts.push(`${plural(c.missing, 'recording')} whose eeg.json gives none`);
  if (c.unconfirmed) parts.push(`${plural(c.unconfirmed, 'recording')} whose eeg.json gives a frequency other than 50 or 60 Hz, to confirm`);
  return `${plural(n, 'recording')} ${n === 1 ? 'has' : 'have'} no power-line frequency yet (${parts.join('; ')}). `
    + 'They cannot be given to anyone until it is known. What was given out already stays given, with the notch filter at the study\'s setting meanwhile.';
}

/** The words of what a check of the folder found. */
export function checkText(out, notFound) {
  const r = (out && out.results) || [];
  const found = r.filter((x) => x.result === 'found').length;
  const none = r.filter((x) => x.result === 'not_found').length;
  const toConfirm = r.filter((x) => x.result === 'to_confirm').length;
  const changed = r.filter((x) => x.result === 'sidecar_changed');
  const parts = [`Found the power-line frequency of ${plural(found, 'recording')} in their eeg.json.`];
  if (toConfirm) parts.push(`${plural(toConfirm, 'recording')} ${toConfirm === 1 ? 'gives' : 'give'} a frequency other than 50 or 60 Hz: confirm ${toConfirm === 1 ? 'it' : 'them'} below.`);
  if (none) parts.push(`${plural(none, 'recording')} ${none === 1 ? 'has' : 'have'} none there: choose it below.`);
  if (changed.length) parts.push(changed.map((x) => x.message).join(' '));
  const away = (notFound || []).filter((x) => x.reason === 'not_in_folder').length;
  const other = (notFound || []).filter((x) => x.reason === 'different_file').length;
  if (away) parts.push(`${plural(away, 'recording')} ${away === 1 ? 'is' : 'are'} not in the folder chosen.`);
  if (other) parts.push(`${plural(other, 'file')} in the folder ${other === 1 ? 'is' : 'are'} not the one registered (another size), so ${other === 1 ? 'it was' : 'they were'} left alone.`);
  return parts.join(' ');
}

/** The card, at the top of Recordings (`section.area`). */
export function powerLineCard(section) {
  const area = section.area;
  const msg = messageArea();
  const summary = h('p', { 'data-part': 'power-line-summary' });
  const body = h('div.power-line-body');
  const el = card('Power-line frequency',
    h('p.caption', {}, 'Each recording\'s notch filter is set at the power-line (mains) frequency of the place it was recorded, read from its BIDS eeg.json (PowerLineFrequency) when it is registered. '
      + 'A recording without one cannot be given to anyone until you find it: choose the recordings\' folder again so that ElectroTag reads it, or choose it yourself. '
      + 'Mains are 50 or 60 Hz, so a recording whose eeg.json gives another frequency waits until you confirm it, or choose another.'),
    summary, msg, body);
  el.dataset.card = 'power-line';
  let status = null;
  let table = null;

  const pickFiles = (folder) => new Promise((resolve) => {
    const input = h('input', { type: 'file', multiple: true, hidden: true, 'data-log': folder ? 'power-line-folder' : 'power-line-files',
      ...(folder ? { webkitdirectory: true } : { accept: acceptFiles('.edf,.bdf,.rec,.vhdr,.vmrk,.eeg,.json') }) });
    input.addEventListener('change', () => { const f = [...input.files]; input.remove(); resolve(f); });
    document.body.append(input);
    input.click();
  });
  const check = async (folder) => {
    const files = await pickFiles(folder);
    if (!files.length) return;
    const rows = (status && status.recordings) || [];
    msg.show('info', `Reading the eeg.json of ${plural(rows.length, 'recording')}…`);
    const { readPowerLines } = await import('./power_line_read.js');
    let settings;
    try { settings = (await area.read('settings_get')).settings; } catch { /* the reader's defaults */ }
    const { items, notFound } = await readPowerLines(files, rows, { settings });
    let out = null;
    for (let i = 0; i < items.length; i += 200) {
      out = await area.write('power_line_check', { items: items.slice(i, i + 200) });
      if (i === 0) out.all = [...out.results]; else out.all = [...(out.all || []), ...out.results];
    }
    if (out) { draw(out); msg.show('success', checkText({ results: out.all || out.results }, notFound)); }
    else msg.show('error', checkText({ results: [] }, notFound));
  };
  const folderBtn = actionButton('Choose their folder…', { kind: 'primary', working: 'Reading…', msg, log: 'power-line-check', onClick: () => check(true) });
  folderBtn.hidden = !CAN_CHOOSE_FOLDER;
  const filesBtn = actionButton('Choose their files…', { kind: CAN_CHOOSE_FOLDER ? '' : 'primary', working: 'Reading…', msg, log: 'power-line-check-files', onClick: () => check(false) });

  /** Send `items` to power_line_set in parts (a large upload at once), then show the last answer; how many changed. */
  const setInParts = async (items, doing) => {
    let out = null;
    let changed = 0;
    const parts = inParts(items);
    for (const [i, part] of parts.entries()) {
      if (parts.length > 1) msg.show('info', `${doing}: part ${i + 1} of ${parts.length}…`);
      out = await area.write('power_line_set', { items: part });
      changed += (out.changed || []).length;
    }
    if (out) draw(out);
    return changed;
  };
  const hz = frequencyChoice('Choose…', 'Power-line frequency for the recordings ticked', 'power-line-hz');
  const setBtn = actionButton('Set it for the recordings ticked', { working: 'Saving…', msg, log: 'power-line-set', onClick: async () => {
    const rows = table ? table.selectedRows() : [];
    if (!rows.length) throw new Error('Tick the recordings first (Tick all ticks every recording listed).');
    const value = hz.value();
    if (value === undefined) throw new Error('Choose 50 Hz, 60 Hz or another frequency.');
    const n = await setInParts(rows.map((r) => ({ scope: r.scope, recording_id: r.recording_id, hz: value })), 'Saving');
    msg.show('success', `The notch filter of ${plural(n, 'recording')} is now at ${value} Hz.`);
  } });
  // a frequency other than 50 or 60 Hz from the eeg.json, confirmed as it is: the recordings ticked, or all at once
  const confirmBtn = actionButton('Confirm the ticked as their eeg.json gives', { working: 'Confirming…', msg, log: 'power-line-confirm', onClick: async () => {
    const items = confirmItems(table ? table.selectedRows() : []);
    if (!items.length) throw new Error('Tick recordings whose eeg.json gives a frequency to confirm, or choose Confirm all.');
    const n = await setInParts(items, 'Confirming');
    msg.show('success', `Confirmed the frequency of ${plural(n, 'recording')} as their eeg.json gives it.`);
  } });
  const confirmAllBtn = actionButton('Confirm all', { kind: 'primary', working: 'Confirming…', msg, log: 'power-line-confirm-all', onClick: async () => {
    const items = confirmItems((status && status.recordings) || []);
    if (!items.length) throw new Error('No recording is waiting for its frequency to be confirmed.');
    const n = await setInParts(items, 'Confirming');
    msg.show('success', `Confirmed the frequency of ${plural(n, 'recording')} as their eeg.json gives it.`);
  } });
  const ticked = h('span.caption', { 'aria-live': 'polite', 'data-part': 'power-line-ticked' });
  const tickAll = h('button.btn.small', { type: 'button', 'data-log': 'power-line-tick-all', onclick: () => table && table.selectWhere(() => true) }, 'Tick all');
  const tickWaiting = h('button.btn.small', { type: 'button', 'data-log': 'power-line-tick-unconfirmed', onclick: () => table && table.selectWhere((r) => r.state === 'unconfirmed') }, 'Tick all to confirm');
  const tickNone = h('button.btn.small', { type: 'button', 'data-log': 'power-line-tick-none', onclick: () => table && table.clearSelection() }, 'Untick all');
  const dataset = select([], '');
  dataset.setAttribute('aria-label', 'Dataset');
  dataset.dataset.log = 'power-line-dataset';
  const defaultHz = frequencyChoice('No default', 'The dataset\'s default power-line frequency', 'power-line-default');
  dataset.addEventListener('change', () => {
    const d = ((status && status.datasets) || []).find((x) => x.dataset_id === dataset.value);
    defaultHz.set(d && d.default_hz ? d.default_hz : null);
  });
  const defaultBtn = actionButton('Make it the dataset\'s default', { working: 'Saving…', msg, log: 'power-line-set-default', onClick: async () => {
    if (!dataset.value) throw new Error('Choose the dataset.');
    const value = defaultHz.value();
    const out = await area.write('power_line_set', { dataset_id: dataset.value, default_hz: value === undefined ? null : value });
    draw(out);
    msg.show('success', value !== undefined
      ? `${value} Hz is the default of the dataset: ${plural(out.changed.length, 'recording')} without a frequency took it, and so will those registered in it later without one.`
      : 'The dataset has no default now; the recordings that took it keep it.');
  } });

  function draw(s) {
    status = s;
    if (area.powerLineNotice) area.powerLineNotice.refresh(s);
    summary.textContent = summaryText(s);
    clear(body);
    const keep = dataset.value;
    clear(dataset);
    for (const d of s.datasets || []) dataset.append(h('option', { value: d.dataset_id }, `${d.name || d.dataset_id}${d.default_hz ? ` (default ${d.default_hz} Hz)` : ''}`));
    if ((s.datasets || []).some((d) => d.dataset_id === keep)) dataset.value = keep;
    dataset.dispatchEvent(new Event('change'));
    const defaults = h('div.row.wrap.controls', {}, h('span', {}, 'Default for a dataset:'), dataset, defaultHz.el, defaultBtn);
    if (!(s.recordings || []).length) { body.append(h('details.power-line-defaults', {}, h('summary', {}, 'Defaults for datasets'), h('p.caption', {}, 'A dataset\'s default is the frequency of its recordings registered without one in their eeg.json.'), defaults)); return; }
    table = dataTable([
      { title: 'Recording', sort: (r) => r.recording_id, render: (r) => h('span', {}, recordingName(r.recording_id, r.file_name), h('span.caption.block', {}, r.dataset_name || r.scope)) },
      { title: 'Power-line frequency', sort: (r) => r.state, render: (r) => h('span.caption', {}, stateText(r)) },
      { title: 'Given out', sort: (r) => r.assigned, render: (r) => h('span.caption', {}, givenText(r) || 'Not yet') },
    ], s.recordings || [], { rowKey: (r) => `${r.scope}|${r.recording_id}`, selectable: true, sortable: true, pageSize: 25, empty: 'Nothing to do.',
      onSelect: (keys) => { ticked.textContent = keys.length ? `${plural(keys.length, 'recording')} ticked, on every page` : ''; } });
    ticked.textContent = '';
    const waiting = (s.counts && s.counts.unconfirmed) || 0;
    confirmAllBtn.textContent = `Confirm all ${plural(waiting, 'frequency', 'frequencies')} as their eeg.json gives them`;
    tickWaiting.hidden = !waiting;
    body.append(h('div.row.wrap.controls', {}, folderBtn, filesBtn),
      h('p.caption', {}, 'Choose the folder you registered the recordings from (the dataset folder): only their eeg.json files are read, and checked against those registered.'),
      ...(waiting ? [h('div.row.wrap.controls', { 'data-part': 'power-line-confirm-all' }, confirmAllBtn,
        h('span.caption', {}, `${plural(waiting, 'recording')} ${waiting === 1 ? 'gives' : 'give'} a frequency other than 50 or 60 Hz: confirm them all at once, or tick some below.`))] : []),
      h('div.row.wrap.controls', {}, tickAll, tickWaiting, tickNone, ticked),
      table, h('div.row.wrap.controls', {}, hz.el, setBtn, waiting ? confirmBtn : null), defaults);
  }

  return {
    el,
    async load() {
      try {
        draw(await area.read('power_line_status_get'));
      } catch (exc) {
        clear(body);
        if (exc && (exc.status === 404 || exc.code === 'unknown_operation' || area.isDemo)) {
          summary.textContent = area.isDemo ? 'The demonstration follows the study\'s notch filter setting: finding each recording\'s power-line frequency needs a study server or Firebase.'
            : 'This study\'s server or functions do not offer this yet: they may need updating to the current version of ElectroTag.';
        } else msg.problem(exc);
      }
    },
  };
}

/**
 * The notice at the top of the admin area while recordings lack a power-line frequency: read when an administrator
 * signs in (the area is made at each sign-in), and again after the card changes something (area.powerLineNotice).
 * Never in the demonstration. Returns {el, refresh(status?)}.
 */
export function powerLineNotice(area) {
  const text = h('span', {});
  const el = h('aside.banner.admin-power-line-note', { hidden: true, role: 'status', 'data-part': 'power-line-notice' }, text, ' ',
    h('button.btn.small', { type: 'button', 'data-log': 'power-line-notice', onclick: () => area.go('recordings', { powerLine: true }) }, 'Find them now'));
  const refresh = async (status = null) => {
    if (area.isDemo) return;
    let s = status;
    if (!s) {
      try { s = await area.read('power_line_status_get'); } catch { return; }
    }
    el.hidden = !s || !s.needed;
    if (s && s.needed) {
      const unchecked = (s.counts && s.counts.unchecked) || 0;
      text.textContent = `${summaryText(s)}${unchecked ? ' For those registered before, choose their folder again so that ElectroTag reads their eeg.json; where it gives none, choose 50 or 60 Hz.' : ''}`;
    }
  };
  return { el, refresh };
}
