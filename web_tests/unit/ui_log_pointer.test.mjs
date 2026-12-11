// How often the pointer's place on the EEG is recorded (js/log/logger.js; docs/interaction_logs.md, "Mouse,
// touch and keys"): the study's `logging.pointer_hz`, at most that many `pointer` events a second while the pointer
// moves over the EEG, none at all when the study sets 0, and 5 a second when it gives no value.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InteractionLogger, pointerRate } from '../../electrotag/web/static/js/log/logger.js';

test('pointer_hz: the study\'s value, 0 for none, and 5 only when it gives none or one that cannot be used', () => {
  assert.equal(pointerRate({ pointer_hz: 0 }), 0);
  assert.equal(pointerRate({ pointer_hz: '0' }), 0);
  assert.equal(pointerRate({ pointer_hz: 10 }), 10);
  assert.equal(pointerRate({ pointer_hz: 2.5 }), 2.5);
  assert.equal(pointerRate({ interactions: true }), 5);
  assert.equal(pointerRate({ pointer_hz: null }), 5);
  assert.equal(pointerRate(null), 5);
  assert.equal(pointerRate(undefined), 5);
  assert.equal(pointerRate({ pointer_hz: -1 }), 5);
  assert.equal(pointerRate({ pointer_hz: 'often' }), 5);
});

/** A logger whose listeners are installed on a stand-in for the page, with the EEG under every point. */
function onPage(logging) {
  const handlers = {};
  const target = { addEventListener: (type, fn) => { handlers[type] = fn; } };
  const saved = { document: globalThis.document, window: globalThis.window };
  globalThis.document = { ...target, visibilityState: 'visible', title: 'ElectroTag' };
  globalThis.window = target;
  const lg = new InteractionLogger();
  try {
    lg._install();
  } finally {
    globalThis.document = saved.document;
    globalThis.window = saved.window;
  }
  Object.assign(lg, { enabled: true, visitId: 'a'.repeat(32), pointerHz: pointerRate(logging) });
  lg.eegAt = (x, y) => ({ area: 'eeg', eeg_t: x / 100, eeg_channel: 'Fz', y });
  const recorded = [];
  lg.event = (type, fields) => { recorded.push({ type, ...fields }); };
  return { lg, handlers, recorded };
}

/** Moves the pointer across the EEG for `ms` milliseconds, one movement every 10 ms. */
async function sweep(handlers, ms) {
  for (let i = 0; i <= ms / 10; i++) {
    handlers.pointermove({ clientX: 100 + i, clientY: 50 });
    await new Promise((r) => setTimeout(r, 10));
  }
}

test('pointer_hz 0 records no pointer positions, however much the pointer moves', async () => {
  const { handlers, recorded } = onPage({ interactions: true, pointer_hz: 0 });
  await sweep(handlers, 600);
  assert.equal(recorded.filter((e) => e.type === 'pointer').length, 0);
});

test('with the default rate the pointer is recorded while it moves, a few times a second', async () => {
  const { handlers, recorded } = onPage({ interactions: true });
  await sweep(handlers, 600);
  const n = recorded.filter((e) => e.type === 'pointer').length;
  assert.ok(n >= 1 && n <= 4, `${n} pointer events in 0.6 s at 5 a second`);
  assert.ok(recorded.filter((e) => e.type === 'pointer').every((e) => e.area === 'eeg' && typeof e.dist_px === 'number'));
});
