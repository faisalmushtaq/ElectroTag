// The training context of a visit's interaction log (docs/interaction_logs.md, "The visit").
//
// A visit's header records the context it opened in: `programme` true while the person's training programme is
// unfinished, with its `reference_set`. When the page learns that this has changed (the programme finished, or an
// administrator moved the person to another set or out of the programme), it logs `context_changed` once, with
// `source` `page`. The study itself logs an administrator's change at once, with `source` `admin`
// (electrotag/web/visits.py), so a change can appear twice: when it was made and when the person's page saw it.
// Kept out of app.js, whose sign-in page has a budget of JavaScript (web_tests/e2e/v_loading.e2e.mjs).

import { logger } from './logger.js';

/** The context the page now knows of: `{programme, reference_set}`, as the visit's header gives it. */
export function currentContext(app) {
  const programme = app.inTraining();
  return { programme, reference_set: programme ? app.me.programme.set_id : '' };
}

/** What kind of change goes from `was` to `now` (`programme_completed` when the programme is there but finished). */
export function contextChange(was, now, completed) {
  if (!now.programme) return completed ? 'programme_completed' : 'left_programme';
  return was.programme ? 'reference_set_changed' : 'joined_programme';
}

/**
 * Bring the page's idea of the programme up to date with the training path's answer (`training`, newer than GET /me:
 * its `set_id` and whether a next step is left), and log `context_changed` when the visit's context differs from
 * the one logged last. Returns the event's fields, or null when nothing changed or no visit is logged.
 */
export function noteContext(app, training = null) {
  const p = app.me && app.me.programme;
  if (p && training) {
    if (training.set_id) p.set_id = training.set_id;
    p.complete = !training.next;
  }
  const was = app.logContext;
  if (!was || !app.visitId) return null;
  const now = currentContext(app);
  if (now.programme === was.programme && now.reference_set === was.reference_set) return null;
  const fields = { ...now, previous: was, change: contextChange(was, now, Boolean(p && p.complete)), source: 'page' };
  app.logContext = now;
  logger.event('context_changed', fields);
  return fields;
}
