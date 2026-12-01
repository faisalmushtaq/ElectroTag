// An expert's marks from looking for training recordings, offered back once the recording is in a training set
// (js/expert/earlier_marks.js), and the visit of its own that logs looking (js/expert/browse_pass.js, suspendLog and
// resumeLog): the person's visit is set aside with its clock and carries on afterwards.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CHOICES, countFromBrowsing, offerEarlierMarks, setsText } from '../../electrotag/web/static/js/expert/earlier_marks.js';
import { resumeLog, suspendLog } from '../../electrotag/web/static/js/expert/browse_pass.js';

const MARKS = [
  { annotation_id: 'm1', label: 'Eye-blink-artifact', onset_sample: 10, duration_samples: 20, channels: [] },
  { annotation_id: 'm2', label: 'EMG-artifact', onset_sample: 100, duration_samples: 20, channels: [] },
  { annotation_id: 'm3', label: 'Not-in-the-catalogue', onset_sample: 300, duration_samples: 20, channels: [] },
];
const EARLIER = { annotations: MARKS, n_annotations: 3, labels: {}, annotation_ids: ['m1', 'm2', 'm3'], sets: [{ set_id: 'pilot', name: 'Pilot set' }], choice: null };

/** A session as offerEarlierMarks sees it: a store with reset, toJSON and size. */
function fakeSession({ items = [], resumed = false } = {}) {
  let held = [...items];
  return {
    recordingId: 'r1', resumed, recording: { fileName: 'r1.edf' }, _dirty: false,
    store: { reset(list) { held = [...list]; }, toJSON: () => held.map((a) => ({ ...a })), get size() { return held.length; } },
  };
}

function fakeApp() {
  const calls = [];
  return { calls, catalogue: { has: (l) => l !== 'Not-in-the-catalogue' }, backend: { expert: async (op, body) => { calls.push([op, body]); return {}; } } };
}

test('the words of the choices and of the training sets', () => {
  assert.deepEqual(Object.keys(CHOICES), ['accept', 'edit', 'fresh']);
  assert.equal(setsText([{ set_id: 'a', name: 'Blinks' }]), 'the training set Blinks');
  assert.equal(setsText([{ set_id: 'a' }, { set_id: 'b', name: 'B' }, { set_id: 'c', name: 'C' }]), 'the training sets a, B and C');
  assert.equal(setsText([]), 'a training set');
  assert.equal(countFromBrowsing([{ annotation_id: 'm1' }, { annotation_id: 'x' }], EARLIER), 1);
});

test('a choice made before is followed without asking again', async () => {
  const app = fakeApp();
  const edit = fakeSession();
  const out = await offerEarlierMarks(app, edit, { ...EARLIER, choice: 'edit' });
  assert.equal(out.choice, 'edit');
  assert.deepEqual(edit.store.toJSON().map((a) => a.annotation_id), ['m1', 'm2'], 'the marks of the catalogue, with their IDs');
  assert.equal(edit._dirty, true, 'kept as a draft like any other work');
  assert.deepEqual(out.fields, { from_browsing: 2, from_browsing_choice: 'edit' });
  assert.match(out.message, /2 marks from looking/);
  assert.equal(app.calls.length, 0, 'nothing is sent: the choice is kept already');

  const accepted = await offerEarlierMarks(app, fakeSession(), { ...EARLIER, choice: 'accept' });
  assert.equal(accepted.choice, 'edit', 'accepted before, but not saved then: opened to edit, never saved without asking');

  const fresh = fakeSession();
  const none = await offerEarlierMarks(app, fresh, { ...EARLIER, choice: 'fresh' });
  assert.equal(none.choice, 'fresh');
  assert.equal(fresh.store.size, 0);
  assert.deepEqual(none.fields, { from_browsing: 0, from_browsing_choice: 'fresh' });
});

test('unfinished work continued is counted, and nothing is asked', async () => {
  const app = fakeApp();
  const resumed = fakeSession({ items: [MARKS[0], { annotation_id: 'own', label: 'EMG-artifact' }], resumed: true });
  const out = await offerEarlierMarks(app, resumed, EARLIER);
  assert.deepEqual(out.fields, { from_browsing: 1, from_browsing_choice: 'edit' });
  assert.equal(resumed.store.size, 2, 'the draft is kept as it is');
  const mine = await offerEarlierMarks(app, fakeSession({ items: [{ annotation_id: 'own', label: 'EMG-artifact' }], resumed: true }), EARLIER);
  assert.equal(mine, null, 'a draft without any of the marks says nothing of them');
  assert.equal(await offerEarlierMarks(app, fakeSession(), null), null);
  assert.equal(await offerEarlierMarks(app, fakeSession(), { ...EARLIER, annotations: [] }), null);
});

test('opened(ws) says what was loaded, and Save and Finish follows only for marks accepted when asked', async () => {
  const said = [];
  let finished = 0;
  const ws = { say: (m) => said.push(m), saveAndFinish: async () => { finished += 1; } };
  const out = await offerEarlierMarks(fakeApp(), fakeSession(), { ...EARLIER, choice: 'edit' });
  out.opened(ws);
  assert.equal(said.length, 1);
  assert.equal(finished, 0);
});

test('the person\'s visit is set aside while another is logged, and carries on with its own clock', async () => {
  const sent = [];
  const lg = {
    backend: { eventFlushMs: 60_000 }, visitId: 'main', t0: 123, enabled: true, pointerHz: 5, idleAfterS: 30, context: { recording: 'x' },
    _timers: [], _idle: true, flushed: 0,
    async flush() { this.flushed += 1; }, _checkIdle() {},
    event(type) { if (this.enabled) sent.push([this.visitId, type]); },
  };
  const state = await suspendLog(lg);
  assert.equal(lg.flushed, 1, 'its events are sent first');
  assert.equal(lg.visitId, null);
  assert.equal(lg.enabled, false);
  lg.event('mouse_press');
  assert.deepEqual(sent, [], 'nothing reaches it meanwhile');
  Object.assign(lg, { visitId: 'browse', t0: 999, enabled: true });
  lg.event('recording_opened');
  resumeLog(state, lg);
  assert.equal(lg.visitId, 'main');
  assert.equal(lg.t0, 123, 'its own clock');
  assert.equal(lg.enabled, true);
  assert.deepEqual(lg.context, { recording: 'x' });
  assert.equal(lg._idle, false);
  assert.equal(lg._timers.length, 2);
  lg._timers.forEach(clearInterval);
  lg.event('mouse_press');
  assert.deepEqual(sent, [['browse', 'recording_opened'], ['main', 'mouse_press']]);
  resumeLog(null, lg); // nothing to resume: nothing changes
  assert.equal(lg.visitId, 'main');
});
