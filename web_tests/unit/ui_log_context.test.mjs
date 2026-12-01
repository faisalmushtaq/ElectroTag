// The training context of a visit's interaction log (js/log/context.js; docs/interaction_logs.md, "The visit"):
// the header gives the context the visit began in, and the page logs context_changed once when it learns that
// the programme finished, or that an administrator moved the person to another set or out of the programme.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logger } from '../../electrotag/web/static/js/log/logger.js';
import { contextChange, currentContext, noteContext } from '../../electrotag/web/static/js/log/context.js';

/** A stand-in for the application: its `me`, its visit, and the context logged when the visit opened. */
function fakeApp(programme) {
  const app = {
    me: { programme },
    visitId: 'v'.repeat(32),
    inTraining() { return Boolean(this.me && this.me.programme && !this.me.programme.complete); },
  };
  app.logContext = currentContext(app);
  return app;
}

function logged() {
  const events = [];
  logger.enabled = true;
  logger.queue = { push: (e) => events.push(e), length: 0 };
  return events;
}

test('the context is the unfinished programme and its set, or nothing', () => {
  assert.deepEqual(currentContext(fakeApp({ set_id: 'pilot', complete: false })), { programme: true, reference_set: 'pilot' });
  assert.deepEqual(currentContext(fakeApp({ set_id: 'pilot', complete: true })), { programme: false, reference_set: '' });
  assert.deepEqual(currentContext(fakeApp(null)), { programme: false, reference_set: '' });
});

test('each kind of change has its name', () => {
  const inSet = (s) => ({ programme: true, reference_set: s });
  const out = { programme: false, reference_set: '' };
  assert.equal(contextChange(inSet('a'), out, true), 'programme_completed');
  assert.equal(contextChange(inSet('a'), out, false), 'left_programme');
  assert.equal(contextChange(out, inSet('a'), false), 'joined_programme');
  assert.equal(contextChange(inSet('a'), inSet('b'), false), 'reference_set_changed');
});

test('finishing the programme on the training path is logged once', () => {
  const events = logged();
  const app = fakeApp({ set_id: 'pilot', complete: false });
  assert.equal(noteContext(app, { set_id: 'pilot', next: { stage: 'assessment' } }), null);
  const fields = noteContext(app, { set_id: 'pilot', next: null });
  assert.deepEqual(fields, { programme: false, reference_set: '', previous: { programme: true, reference_set: 'pilot' },
    change: 'programme_completed', source: 'page' });
  assert.equal(app.me.programme.complete, true);
  assert.equal(noteContext(app, { set_id: 'pilot', next: null }), null); // already logged
  assert.deepEqual(events.map((e) => [e.type, e.change]), [['context_changed', 'programme_completed']]);
});

test('a new assessment set seen on the training path is logged, with the set it came from', () => {
  logged();
  const app = fakeApp({ set_id: 'pilot', complete: false });
  const fields = noteContext(app, { set_id: 'second', next: { stage: 'assessment' } });
  assert.equal(fields.change, 'reference_set_changed');
  assert.deepEqual([fields.reference_set, fields.previous.reference_set], ['second', 'pilot']);
  assert.equal(app.me.programme.set_id, 'second');
});

test('nothing is logged without a visit, or for a person outside any programme who stays outside', () => {
  const events = logged();
  const none = fakeApp(null);
  assert.equal(noteContext(none), null);
  const unlogged = fakeApp({ set_id: 'pilot', complete: false });
  unlogged.visitId = null;
  unlogged.me.programme = null;
  assert.equal(noteContext(unlogged), null);
  assert.deepEqual(events, []);
});
