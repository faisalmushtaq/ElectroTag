// What the interaction log records about itself and about the page (docs/interaction_logs.md, "The visit"),
// loaded once a visit's log begins (logger.begin), so that the sign-in page does not carry it:
//
// - `log_problem` `{problem: 'events_lost', lost: {<why>: n}, lost_in}`: events that never reached the study, so
//   that a gap in a log is never silent. The logger counts them (log/logger.js `_lose`): `study_unreachable` when
//   more than 5000 waited while the study could not be reached (the oldest go), `not_sent` when the last ones
//   could not be sent as the page closed or the person signed out. Those of a visit that has ended are kept in
//   this browser and logged at the start of the next visit, with `lost_in` naming the visit they belonged to.
// - `error` `{kind, name, message, file, line, column}`: an unexpected error on the page (a fault in ElectroTag,
//   never the person's), at most MAX_ERRORS in a visit. The message is cut to 200 characters and anything shaped
//   like an email address is replaced, so that no name or contact detail can reach the log.

export const MAX_ERRORS = 20;
export const LOST_KEY = 'electrotag.log_lost';
const EMAIL = /[^\s@"'<>()]+@[^\s@"'<>()]+\.[^\s@"'<>()]+/g;

let installed = null; // the logger the page's errors go to

/** The fields of an `error` event from an ErrorEvent or a rejection's reason. */
export function errorFields(kind, err, where = {}) {
  const e = err instanceof Error ? err : null;
  const text = e ? e.message : (err && typeof err === 'object' && 'message' in err ? String(err.message) : String(err ?? ''));
  let file = String(where.filename || '');
  try { file = file ? new URL(file).pathname.split('/').slice(-3).join('/') : ''; } catch { /* kept as it is */ }
  return {
    kind,
    name: e ? e.name : (err && err.name ? String(err.name) : typeof err),
    message: text.replace(EMAIL, '[email]').slice(0, 200),
    file: file.slice(0, 120),
    line: Number(where.lineno) || null,
    column: Number(where.colno) || null,
  };
}

/**
 * The logger's `_lost(n, why, visitId)`: count `n` events lost for `why`; with `visitId` (the visit is ending, so
 * nothing more can be logged in it), keep the count in this browser for the next visit. Called with no `n`, log
 * what has been counted as one log_problem, if the visit is being logged.
 */
export function lost(logger, n, why, visitId, storage = globalThis.localStorage) {
  if (n) {
    const counts = logger.lostCounts || (logger.lostCounts = {});
    counts[why] = (counts[why] || 0) + n;
    if (!visitId) return null;
    logger.lostCounts = null;
    try {
      const kept = JSON.parse(storage.getItem(LOST_KEY) || 'null'); // an earlier loss of the same visit adds up
      if (kept && kept.visit_id === visitId) for (const [k, v] of Object.entries(kept.lost || {})) counts[k] = (counts[k] || 0) + v;
      storage.setItem(LOST_KEY, JSON.stringify({ visit_id: visitId, lost: counts }));
    } catch { /* not kept */ }
    return null;
  }
  const counts = logger.lostCounts;
  if (!counts || !logger.enabled) return null;
  logger.lostCounts = null;
  const fields = { problem: 'events_lost', lost: counts, lost_in: logger.visitId };
  logger.event('log_problem', fields);
  return fields;
}

/** Log the events lost in an earlier visit (kept in this browser by the logger), once. */
export function reportKeptLoss(logger, storage = globalThis.localStorage) {
  let kept = null;
  try {
    kept = JSON.parse(storage.getItem(LOST_KEY) || 'null');
    storage.removeItem(LOST_KEY);
  } catch { return null; }
  if (!kept || !kept.lost || !logger.enabled) return null;
  const fields = { problem: 'events_lost', lost: kept.lost, lost_in: String(kept.visit_id || '') };
  logger.event('log_problem', fields);
  return fields;
}

/** Start watching for the page's errors (once) and log any loss kept from an earlier visit. */
export function watch(logger) {
  if (!installed && typeof window !== 'undefined') {
    let n = 0;
    const note = (kind, err, where) => {
      if (!installed || !installed.enabled || n >= MAX_ERRORS) return;
      n += 1;
      installed.event('error', errorFields(kind, err, where));
    };
    window.addEventListener('error', (ev) => note('error', ev.error ?? ev.message, ev));
    window.addEventListener('unhandledrejection', (ev) => note('unhandled_rejection', ev.reason));
  }
  installed = logger;
  logger.problems = { lost };
  reportKeptLoss(logger);
}
