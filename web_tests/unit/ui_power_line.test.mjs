// Each recording's power-line frequency, which sets its notch filter: what registration reads from the eeg.json
// (js/eeg/register.js, as electrotag/app/eeg/power_line.py), reading it again from a folder chosen for recordings
// registered before (js/admin/power_line_read.js), and the words of the admin area's card (js/admin/power_line.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { parsePowerLineHz, powerLineFromSidecar, powerLineWarning, usablePowerLineHz } from '../../electrotag/web/static/js/eeg/register.js';
import { keptPath, matchRecording, readPowerLines } from '../../electrotag/web/static/js/admin/power_line_read.js';
import { PART, checkText, confirmItems, givenText, inParts, stateText, summaryText, typedHz } from '../../electrotag/web/static/js/admin/power_line.js';
import { sha256Blob } from '../../electrotag/web/static/js/eeg/sha256.js';

/** A file as a folder chooser gives it, with its path below the folder chosen. */
function file(path, text) {
  const f = new File([text], path.split('/').pop());
  Object.defineProperty(f, 'webkitRelativePath', { value: path });
  return f;
}

test('registration reads the frequency as electrotag/app/eeg/power_line.py does: any number, as it is', () => {
  const read = (v, kind) => powerLineFromSidecar({ PowerLineFrequency: v }, kind);
  assert.deepEqual(read(50), { hz: 50, source: 'eeg_json', value: null });
  assert.deepEqual(read(60), { hz: 60, source: 'eeg_json', value: null });
  assert.deepEqual(read('50'), { hz: 50, source: 'eeg_json', value: null }, 'a number in quotes');
  assert.deepEqual(read(' 60.0 '), { hz: 60, source: 'eeg_json', value: null });
  assert.deepEqual(read(55.5, 'float'), { hz: 55.5, source: 'eeg_json', value: '55.5', confirmed: false });
  assert.deepEqual(read('49.9'), { hz: 49.9, source: 'eeg_json', value: '49.9', confirmed: false }, 'never rounded');
  assert.deepEqual(read(100), { hz: 100, source: 'eeg_json', value: '100', confirmed: false });
  assert.deepEqual(powerLineFromSidecar({}), { hz: null, source: 'none', value: null });
  assert.deepEqual(read(null), { hz: null, source: 'none', value: null });
  assert.deepEqual(read('n/a'), { hz: null, source: 'none', value: 'n/a' });
  assert.deepEqual(read('50 Hz'), { hz: null, source: 'none', value: '50 Hz' });
  assert.deepEqual(read(0), { hz: null, source: 'none', value: '0' });
  assert.deepEqual(read(-50), { hz: null, source: 'none', value: '-50' });
  assert.deepEqual(read(true), { hz: null, source: 'none', value: 'True' });
  assert.deepEqual(read([50]), { hz: null, source: 'none', value: 'an object or a list' });
  assert.equal(parsePowerLineHz('1e2'), 100);
  assert.equal(parsePowerLineHz('٥٠'), null, 'ASCII digits only, as Python is asked to read them');
  assert.equal(parsePowerLineHz(1001), null);
  assert.equal(usablePowerLineHz('50'), 50);
  assert.equal(usablePowerLineHz(55), null);
  assert.equal(usablePowerLineHz(true), null);
  assert.equal(powerLineWarning({ PowerLineFrequency: 50 }), null);
  assert.equal(powerLineWarning({ PowerLineFrequency: '60' }), null);
  assert.equal(powerLineWarning({ PowerLineFrequency: 400 }),
    'eeg.json gives a power-line frequency of 400, not 50 or 60 Hz: the study team confirms it in the admin area before the recording is given out');
  assert.equal(powerLineWarning({ PowerLineFrequency: 'n/a' }),
    "eeg.json gives a power-line frequency of n/a, which is not a frequency: choose the recording's power-line frequency in the admin area");
});

test('a registered recording is found in the folder by its path, below a dataset prefix too', () => {
  const found = [{ recordingId: 'sub-01/eeg/a.edf' }, { recordingId: 'sub-02/eeg/b.edf' }];
  assert.equal(matchRecording({ recording_id: 'sub-01/eeg/a.edf' }, found), found[0]);
  assert.equal(matchRecording({ recording_id: 'adults/sub-02/eeg/b.edf', relative_path: 'adults/sub-02/eeg/b.edf' }, found), found[1]);
  assert.equal(matchRecording({ recording_id: 'sub-03/eeg/c.edf' }, found), null);
  const kept = { eeg_json: { path: 'adults/sub-02/eeg/b_eeg.json' } };
  assert.equal(keptPath('sub-02/eeg/b_eeg.json', kept), 'adults/sub-02/eeg/b_eeg.json');
  assert.equal(keptPath('task-rest_eeg.json', {}), 'task-rest_eeg.json');
});

test('the eeg.json of each recording is read, as BIDS inherits it, with its fingerprint', async () => {
  const top = '{"PowerLineFrequency": 60}';
  const own = '{"SamplingFrequency": 250}';
  const files = [
    file('ds/task-rest_eeg.json', top),
    file('ds/sub-01/eeg/sub-01_task-rest_eeg.edf', 'x'.repeat(100)),
    file('ds/sub-01/eeg/sub-01_task-rest_eeg.json', own),
    file('ds/sub-02/eeg/sub-02_task-rest_eeg.edf', 'y'.repeat(120)),
  ];
  const rows = [
    { scope: 'study', recording_id: 'sub-01/eeg/sub-01_task-rest_eeg.edf', data_file: { path: 'sub-01/eeg/sub-01_task-rest_eeg.edf', size: 100 },
      eeg_json_fingerprints: { eeg_json: { path: 'sub-01/eeg/sub-01_task-rest_eeg.json' } } },
    { scope: 'study', recording_id: 'sub-02/eeg/sub-02_task-rest_eeg.edf', data_file: { path: 'sub-02/eeg/sub-02_task-rest_eeg.edf', size: 999 } },
    { scope: 'study', recording_id: 'sub-03/eeg/sub-03_task-rest_eeg.edf' },
  ];
  const seen = [];
  const { items, notFound } = await readPowerLines(files, rows, { progress: (d, n) => seen.push(`${d}/${n}`) });
  assert.deepEqual(seen, ['1/3', '2/3', '3/3']);
  assert.equal(items.length, 1);
  assert.equal(items[0].recording_id, 'sub-01/eeg/sub-01_task-rest_eeg.edf');
  assert.equal(items[0].found, true);
  assert.equal(items[0].value, 60, 'inherited from the dataset folder');
  assert.deepEqual(items[0].sidecars.map((s) => s.path), ['task-rest_eeg.json', 'sub-01/eeg/sub-01_task-rest_eeg.json']);
  assert.equal(items[0].sidecars[1].sha256, await sha256Blob(new Blob([own])));
  assert.deepEqual(notFound, [{ recording_id: 'sub-02/eeg/sub-02_task-rest_eeg.edf', reason: 'different_file' },
    { recording_id: 'sub-03/eeg/sub-03_task-rest_eeg.edf', reason: 'not_in_folder' }]);
});

test('without an eeg.json, the recording is sent as not found there', async () => {
  const files = [file('ds/sub-01/eeg/sub-01_task-rest_eeg.edf', 'x')];
  const { items } = await readPowerLines(files, [{ scope: 'study', recording_id: 'sub-01/eeg/sub-01_task-rest_eeg.edf' }]);
  assert.deepEqual(items, [{ scope: 'study', recording_id: 'sub-01/eeg/sub-01_task-rest_eeg.edf', found: false, sidecars: [] }]);
});

test('the card says where each recording stands and what a check found', () => {
  assert.match(stateText({ state: 'unchecked' }), /registered before/);
  assert.equal(stateText({ state: 'unconfirmed', hz: 55, value: '55' }), 'Its eeg.json says 55 Hz, not 50 or 60 Hz: confirm it, or choose another');
  assert.equal(typedHz(' 49.5 '), 49.5);
  assert.equal(typedHz('50 Hz'), null);
  assert.equal(typedHz('0'), null);
  assert.match(summaryText({ needed: 1, counts: { unconfirmed: 1 } }), /other than 50 or 60 Hz, to confirm/);
  assert.match(checkText({ results: [{ result: 'to_confirm' }] }, []), /1 recording gives a frequency other than 50 or 60 Hz: confirm it below/);
  assert.match(stateText({ state: 'missing', value: 'n/a' }), /says n\/a/);
  assert.match(stateText({ state: 'missing', value: null, checked_at: '2026-12-01' }), /looked for again/);
  assert.equal(givenText({ assigned: 2, browsed: true }), 'given to 2 people, in a dataset experts look through: kept');
  assert.equal(givenText({ assigned: 0 }), '');
  assert.match(summaryText({ needed: 0 }), /Every recording/);
  // the study fixes the notch filter off for everyone: nothing is needed, and the list is there to fill beforehand
  assert.match(summaryText({ needed: 0, required: false, recordings: [{}, {}] }), /fixes the notch filter off for everyone.*2 recordings have none yet/);
  assert.doesNotMatch(summaryText({ needed: 0, required: false, recordings: [] }), /none yet/);
  const s = summaryText({ needed: 3, counts: { unchecked: 2, missing: 1 } });
  assert.match(s, /^3 recordings have no power-line frequency yet \(2 recordings registered before/);
  assert.match(s, /stays given/);
  const out = checkText({ results: [{ result: 'found' }, { result: 'not_found' }, { result: 'sidecar_changed', message: 'x changed.' }] },
    [{ reason: 'not_in_folder' }, { reason: 'different_file' }]);
  assert.equal(out, 'Found the power-line frequency of 1 recording in their eeg.json. 1 recording has none there: choose it below. x changed. '
    + '1 recording is not in the folder chosen. 1 file in the folder is not the one registered (another size), so it was left alone.');
});

test('many frequencies are confirmed at once, sent in parts', () => {
  const rows = [
    { scope: 'study', recording_id: 'a.edf', state: 'unconfirmed', hz: 55 },
    { scope: 'study', recording_id: 'b.edf', state: 'missing', hz: null },
    { scope: 'set:x', recording_id: 'c.edf', state: 'unconfirmed', hz: 49.9 },
    { scope: 'study', recording_id: 'd.edf', state: 'unchecked', hz: null },
  ];
  assert.deepEqual(confirmItems(rows), [{ scope: 'study', recording_id: 'a.edf', hz: 55 }, { scope: 'set:x', recording_id: 'c.edf', hz: 49.9 }],
    'only those waiting for confirmation, each at the frequency its eeg.json gives');
  assert.deepEqual(confirmItems(null), []);
  const many = Array.from({ length: 2500 }, (_, i) => i);
  assert.deepEqual(inParts(many).map((p) => p.length), [PART, PART, 500]);
  assert.ok(PART <= 5000, 'within what the study takes in one call');
  assert.deepEqual(inParts([]), []);
});
