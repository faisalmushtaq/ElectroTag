// An expert's marks from looking for training recordings, offered back once the recording is in a training set
// (docs/admin_area.md, "The expert area"; docs/api.md, "Looking for training recordings"). When
// the expert opens the recording as their own work, the study's answer to /match carries `earlier_marks`; with no
// unfinished work to continue, they choose once whether to accept the marks as they are (Save and Finish follows
// at once, with its usual checks), edit them, or start over. The choice is kept with browse_carry; opened again
// later, the recording starts the way they chose. The marks keep their IDs, so the study and the interaction log
// know which annotations came from looking (from_browsing), and the analyses of how people annotate leave them out.

import { h } from '../ui/dom.js';
import { showDialog } from '../ui/dialog.js';
import { plural } from '../util.js';
import { marksText } from './browse_model.js';

/** The choices, with the words of their buttons. */
export const CHOICES = Object.freeze({ accept: 'Accept them as they are', edit: 'Edit them', fresh: 'Start over' });

/** The training sets a recording is in, in words. */
export function setsText(sets) {
  const names = (sets || []).map((s) => s.name || s.set_id);
  if (!names.length) return 'a training set';
  return names.length === 1 ? `the training set ${names[0]}` : `the training sets ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** The annotations of `annotations` that came from looking (by their IDs). */
export function countFromBrowsing(annotations, earlier) {
  const ids = new Set((earlier && earlier.annotation_ids) || []);
  return (annotations || []).filter((a) => a && ids.has(a.annotation_id)).length;
}

/** The question: accept, edit or start over (Esc keeps the marks to edit, which loses nothing). */
export async function askEarlierMarks(earlier, fileName) {
  return showDialog({
    title: 'Your marks from looking for training recordings',
    logText: 'earlier marks offered',
    body: h('div', {},
      h('p.dialog-text', {}, `While looking for training recordings you marked ${fileName}: ${marksText(earlier.n_annotations, earlier.labels)}. `
        + `It has since been added to ${setsText(earlier.sets)}, and you are annotating it now as study work.`),
      h('p.dialog-text', {}, 'You can accept those marks as they are and save them straight away, edit them first, or start over with an empty recording. '
        + 'Your marks stay kept with your notes whichever you choose. They were made under other conditions, so the study records which annotations came from them '
        + 'and leaves those out of the analyses of how people annotate.')),
    buttons: [{ label: CHOICES.fresh, value: 'fresh' }, { label: CHOICES.edit, value: 'edit' }, { label: CHOICES.accept, value: 'accept', kind: 'primary' }],
    cancelValue: 'edit',
  });
}

/**
 * Before the annotation view opens (app.js, openWorkspace): offer the marks, load them as chosen, and say what to log.
 * Returns null when they are not used, or {choice, fields} where `fields` goes with recording_opened
 * (from_browsing: the annotations the recording opens with that came from looking).
 */
export async function offerEarlierMarks(app, session, earlier) {
  if (!earlier || !Array.isArray(earlier.annotations) || !earlier.annotations.length) return null;
  if (session.resumed || session.store.size) {
    // unfinished work continued: the marks it holds from looking are counted, nothing is asked
    const n = countFromBrowsing(session.store.toJSON(), earlier);
    return n ? carriedOver(earlier.choice || 'edit', { from_browsing: n, from_browsing_choice: earlier.choice || 'edit' }, false) : null;
  }
  let choice = earlier.choice;
  const asked = !choice;
  if (asked) choice = await askEarlierMarks(earlier, session.recording.fileName);
  if (asked) {
    app.backend.expert('browse_carry', { recording_id: session.recordingId, choice }).catch(() => {}); // asked again next time if lost
  }
  if (choice === 'fresh') return carriedOver('fresh', { from_browsing: 0, from_browsing_choice: 'fresh' }, asked);
  const marks = earlier.annotations.filter((a) => app.catalogue.has(a.label));
  session.store.reset(marks);
  session._dirty = true; // kept as a draft like any other work, with their IDs
  const n = countFromBrowsing(session.store.toJSON(), earlier);
  return carriedOver(choice === 'accept' && asked ? 'accept' : 'edit', { from_browsing: n, from_browsing_choice: choice }, asked,
    asked ? null : `${plural(n, 'mark')} from looking for training recordings ${n === 1 ? 'is' : 'are'} loaded, as you chose before.`);
}

/**
 * What offerEarlierMarks returns: the choice, the fields logged with recording_opened, and opened(ws), which app.js
 * calls once the view is on screen (a message, and Save and Finish at once for marks accepted as they are).
 */
function carriedOver(choice, fields, asked, message = null) {
  return { choice, fields, asked, message,
    opened(ws) {
      if (message) ws.say(message);
      if (choice === 'accept') void ws.saveAndFinish();
    } };
}
