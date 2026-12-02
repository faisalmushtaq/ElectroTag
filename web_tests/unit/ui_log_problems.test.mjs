// The ends of a visit's interaction log and what the log records about itself (js/log/logger.js,
// js/log/problems.js; docs/interaction_logs.md): the study writes log_closed once, after the last events, which
// go with the closing request; events that never reach the study become a log_problem, in the same visit or,
// once it has ended, at the start of the next; and an unexpected error on the page is an `error` event.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InteractionLogger } from '../../electrotag/web/static/js/log/logger.js';
import { LOST_KEY, MAX_ERRORS, errorFields, lost, reportKeptLoss } from '../../electrotag/web/static/js/log/problems.js';

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}
globalThis.localStorage ??= memoryStorage();

/** A logger logging visit `id` to a backend that records what it is sent, or fails when `failing` is true. */
function logging(id = 'a'.repeat(32)) {
  const sent = { batches: [], closed: [] };
  const backend = {
    failing: false,
    async sendEvents(visitId, events) { if (backend.failing) throw new Error('offline'); sent.batches.push(events); },
    async closeVisit(visitId, reason, o = {}) { if (backend.failing) throw new Error('offline'); sent.closed.push({ visitId, reason, events: o.events || [] }); },
  };
  const lg = new InteractionLogger();
  Object.assign(lg, { backend, visitId: id, enabled: true, problems: { lost } });
  return { lg, backend, sent };
}

test('signing out sends the events still waiting with the closing request, and the page writes no log_closed of its own', async () => {
  const { lg, backend, sent } = logging();
  backend.sendEvents = async () => { throw new Error('offline'); }; // the batches fail; the close goes through
  lg.event('key', { key: '1' });
  lg.event('key', { key: '2' });
  await lg.end('sign_out');
  assert.equal(sent.closed.length, 1);
  assert.equal(sent.closed[0].reason, 'sign_out');
  assert.deepEqual(sent.closed[0].events.map((e) => [e.type, e.key]), [['key', '1'], ['key', '2']]);
  assert.ok(sent.closed[0].events.every((e) => typeof e.t === 'number' && e.wall));
  assert.ok(!sent.closed[0].events.some((e) => e.type === 'log_closed'));
  assert.equal(lg.visitId, null);
});

test('more than 5000 waiting events while the study cannot be reached: the oldest go, and a log_problem says how many', async () => {
  const { lg, backend, sent } = logging();
  backend.failing = true;
  for (let i = 0; i < 5100; i++) lg.queue.push({ t: i, wall: '', type: 'key' });
  await lg.flush();
  assert.equal(lg.queue.length, 5000);
  assert.equal(lg.queue[0].t, 100); // the oldest went
  backend.failing = false;
  await lg.flush(); // the study answers: the queue goes, and the loss is logged
  await lg.flush();
  const problems = sent.batches.flat().filter((e) => e.type === 'log_problem');
  assert.equal(problems.length, 1);
  assert.deepEqual([problems[0].problem, problems[0].lost, problems[0].lost_in], ['events_lost', { study_unreachable: 100 }, lg.visitId]);
});

test('events lost as a visit ends are kept in this browser and logged once at the start of the next visit', () => {
  localStorage.removeItem(LOST_KEY);
  const ended = logging('b'.repeat(32)).lg;
  lost(ended, 3, 'not_sent', ended.visitId);
  lost(ended, 2, 'not_sent', ended.visitId); // the same visit adds up
  const { lg } = logging('c'.repeat(32));
  const fields = reportKeptLoss(lg);
  assert.deepEqual(fields, { problem: 'events_lost', lost: { not_sent: 5 }, lost_in: 'b'.repeat(32) });
  assert.deepEqual(lg.queue.map((e) => e.type), ['log_problem']);
  assert.equal(reportKeptLoss(lg), null); // once
});

test('an error event carries what went wrong and where, never an email address, and is short', () => {
  const f = errorFields('error', new TypeError('Cannot read x of jo.bloggs@example.org'),
    { filename: 'https://study.example.org/js/annotate/workspace.js?v=2', lineno: 12, colno: 7 });
  assert.deepEqual(f, { kind: 'error', name: 'TypeError', message: 'Cannot read x of [email]', file: 'js/annotate/workspace.js', line: 12, column: 7 });
  const r = errorFields('unhandled_rejection', { name: 'ApiError', message: 'x'.repeat(500) });
  assert.equal(r.name, 'ApiError');
  assert.equal(r.message.length, 200);
  assert.deepEqual([r.file, r.line, r.column], ['', null, null]);
  assert.ok(MAX_ERRORS > 0);
});
