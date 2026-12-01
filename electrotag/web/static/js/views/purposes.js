// What a recording is opened for, when it is someone's saved work rather than one's own assignment: an
// administrator's review, and the expert area's purposes (a correction, a replay, an adjudication, a
// moment of the library, an annotator's view of a corrected version). The open view reads and
// fingerprints the file on this computer as usual; then, instead of asking the study whether it is one
// of the person's recordings, it checks the file against the manifest of the work to be shown
// (checkStudyCopy) and hands it to the purpose.
//
// PURPOSES[kind] = async (app, {recording, fp, view, target}) => ..., where `view` is the open view (its
// `purpose` holds `kind`, `target` and what to say), `recording` the file read, `fp` its fingerprint and
// `target` the work to show (from the study: its manifest, annotations, ...). Each later part of the
// expert work adds its purpose here with one line, loading its own module when it is used.

import { h } from '../ui/dom.js';
import { inform, showDialog } from '../ui/dialog.js';

/**
 * The file is the study's copy of the target's recording (its fingerprint), or one the person confirms is
 * the same recording (its name, sampling rate and length match). True to go on; false when the open view
 * now says what to do instead. `verb` names what happens next on the buttons ("Review with it anyway").
 */
export async function checkStudyCopy(app, recording, fp, view, target, { verb = 'Open', kind = 'purpose' } = {}) {
  const t = target || {};
  const m = t.manifest || {};
  const want = m.fingerprint || {};
  view.step('match', 'Comparing it with the study\'s copy…');
  if (!(want.hex === fp.hex && (!want.size_bytes || Number(want.size_bytes) === Number(recording.sizeBytes)))) {
    const same = recording.fileName === m.file_name && Number(recording.sfreq) === Number(m.sfreq) && Number(recording.nSamples) === Number(m.n_samples);
    if (!same) {
      view.step('match', 'Not the recording that was annotated', 'failed');
      view.showProblem(`This file is not ${t.file_name}: its fingerprint differs from the study's copy. Choose the file that ${t.annotator_id || 'was annotated'}${t.annotator_id ? ' annotated' : ''}.`, [view.chooseAgainButton()]);
      return false;
    }
    const go = await showDialog({ title: 'Not exactly the study\'s copy', logText: `${kind} fingerprint differs`,
      body: h('p.dialog-text', {}, `This file has the name, sampling rate and length of ${t.file_name}, but its fingerprint differs from the study's copy, so its contents are not exactly the same. ${verb} with it only if you are sure it is the same recording.`),
      buttons: [{ label: 'Choose another file', value: false }, { label: `${verb} with it anyway`, value: true, kind: 'primary' }], cancelValue: false });
    if (!go || !app._stillOpen(view)) {
      if (app._stillOpen(view)) view.showMessage('Choose the study\'s copy of the recording.', [view.chooseAgainButton()]);
      return false;
    }
  }
  view.step('match', t.attempt ? `This is ${t.file_name}: version ${t.attempt} of ${t.annotator_id}` : `This is ${t.file_name}`, 'done');
  return true;
}

/** An administrator's review of someone's saved recording (docs/admin_area.md, "Reviewing saved work"). */
async function openReview(app, { recording, fp, view, target }) {
  if (!(await checkStudyCopy(app, recording, fp, view, target, { verb: 'Review', kind: 'review' }))) return;
  const t = target;
  const m = t.manifest || {};
  const parts = await app._openingParts(['session', 'workspace', 'reviewPass'], () => openReview(app, { recording, fp, view, target }));
  if (!parts || !app._stillOpen(view)) return;
  const [{ AnnotationSession }, { Workspace }, { ReviewPass, savedReviewMessage }] = parts;
  let session;
  try {
    session = new AnnotationSession({ backend: app.backend, recording, manifest: m, recordingId: t.recording_id, mode: 'standard', contextId: '',
      me: app.me, catalogue: app.catalogue, sha256: fp.hex, readOnly: true });
    session.store.reset((t.annotations || []).filter((a) => app.catalogue.has(a.label)));
  } catch (exc) {
    view.showProblem(exc.message, [view.chooseAgainButton()]);
    return;
  }
  if (app.ws) app.ws.destroy();
  const ws = new Workspace(app, session, { kind: 'reviewing' });
  ws.reviewBack = view.purpose.back;
  app.ws = ws;
  app._render(ws.el, 'admin-review');
  ws.mount(app.content);
  new ReviewPass(ws, { target: t, backend: app.backend, onSaved: async (review) => { // eslint-disable-line no-new
    await savedReviewMessage(review);
    if (app.ws === ws) app.leaveRecording(ws, 'review saved');
  } });
}

/**
 * The study team looks at a trainee's assessment recording beside its reference before deciding the assessment
 * (docs/admin_area.md, "Deciding an assessment"): the file is opened from this computer and checked against the
 * study's copy, then shown as a practice review shows it, read only. `back`: the admin area's section to return to.
 */
export async function startAssessmentReview(app, { annotator_id: aid, recording_id: rid, back }) {
  let target;
  try {
    target = await app.backend.admin('assessment_review_get', { annotator_id: aid, recording_id: rid });
  } catch (exc) {
    if (exc.status !== 401) await inform('The assessment cannot be shown', exc.message);
    return;
  }
  const m = target.manifest || {};
  await app.openFromComputer({ recording_id: rid, file_name: target.file_name, format: m.format }, { purpose: { kind: 'assessment', route: 'admin-review', target, back,
    onBack: () => app.showAdmin(back.route, back.params), title: `${aid}'s assessment: ${target.file_name}`,
    note: `Open the recording from this computer: its fingerprint is checked against the study's copy, then ${aid}'s marks are shown beside the reference, read only.` } });
}

/** A trainee's assessment recording beside its reference, as a practice review shows it, read only (startAssessmentReview). */
async function openAssessment(app, { recording, fp, view, target }) {
  const t = target;
  const parts = await app._openingParts(['session', 'workspace', 'practice'], () => openAssessment(app, { recording, fp, view, target }));
  if (!parts || !app._stillOpen(view)) return;
  const [{ AnnotationSession }, { Workspace }, { PracticeReview, reviewAnnotations }] = parts;
  let session;
  try {
    session = new AnnotationSession({ backend: app.backend, recording, manifest: t.manifest, recordingId: t.recording_id, mode: 'review', contextId: t.set_id,
      me: app.me, catalogue: app.catalogue, sha256: fp.hex, readOnly: true });
    session.store.reset(reviewAnnotations(t.annotations || [], t.reference || []).filter((a) => app.catalogue.has(a.label)));
  } catch (exc) {
    view.showProblem(exc.message, [view.chooseAgainButton()]);
    return;
  }
  if (app.ws) app.ws.destroy();
  const ws = new Workspace(app, session, { kind: 'reviewing' });
  ws.reviewBack = view.purpose.back;
  app.ws = ws;
  app._render(ws.el, 'admin-review');
  ws.mount(app.content);
  new PracticeReview(ws, { feedback: t, mine: t.annotations || [], backend: app.backend, who: t.annotator_id }); // eslint-disable-line no-new
  ws.logOpened({ recording_id: t.recording_id, segment: 'assessment_review' });
}

/**
 * The study team looks at the marks an expert made on a recording they asked to be added to the training material,
 * before deciding the request (docs/admin_area.md, "Looking for training recordings"): the file is opened from this
 * computer and checked against the study's copy, then the expert's marks are shown read only, with their rating
 * (never their note). `request` is a row of training_requests_list; `back`: the admin area's section to return to.
 */
export async function startRequestMarks(app, request, back = { route: 'admin-training', params: null }) {
  let target;
  try {
    target = await app.backend.admin('training_request_marks_get', { request_id: request.request_id });
  } catch (exc) {
    if (exc.status !== 401) await inform('The marks cannot be shown', exc.message);
    return;
  }
  const m = target.manifest || {};
  await app.openFromComputer({ recording_id: target.recording_id, file_name: target.file_name, format: m.format }, { purpose: { kind: 'requestMarks', route: 'admin-review', target, back,
    onBack: () => app.showAdmin(back.route, back.params), title: `${target.annotator_id}'s marks on ${target.file_name}`,
    note: `${target.annotator_id} asked for this recording to be added to the training material. Open it from this computer: its fingerprint is checked against the study's copy, then the marks ${target.annotator_id} made while looking are shown read only.` } });
}

const RATING_TEXT = { yes: 'Yes', maybe: 'Maybe', no: 'No' };

/** An expert's marks on a requested recording, read only (startRequestMarks). */
async function openRequestMarks(app, { recording, fp, view, target }) {
  const t = target;
  const parts = await app._openingParts(['session', 'workspace'], () => openRequestMarks(app, { recording, fp, view, target }));
  if (!parts || !app._stillOpen(view)) return;
  const [{ AnnotationSession }, { Workspace }] = parts;
  let session;
  try {
    session = new AnnotationSession({ backend: app.backend, recording, manifest: t.manifest, recordingId: t.recording_id, mode: 'standard', contextId: '',
      me: app.me, catalogue: app.catalogue, sha256: fp.hex, readOnly: true });
    session.store.reset((t.annotations || []).filter((a) => app.catalogue.has(a.label)));
  } catch (exc) {
    view.showProblem(exc.message, [view.chooseAgainButton()]);
    return;
  }
  if (app.ws) app.ws.destroy();
  const ws = new Workspace(app, session, { kind: 'reviewing' });
  ws.reviewBack = view.purpose.back;
  app.ws = ws;
  app._render(ws.el, 'admin-review');
  ws.mount(app.content);
  const who = `${t.annotator_id}${t.display_name ? ` (${t.display_name})` : ''}`;
  const rating = RATING_TEXT[t.rating_now || t.rating];
  ws.reviewHost.append(h('section.review.card.request-marks', { 'aria-label': 'An expert\'s request for a training recording' },
    h('h2', {}, 'Asked for training'),
    h('p', {}, `${who} asked for this recording${t.dataset_name ? ` of ${t.dataset_name}` : ''} to be added to the training material.`),
    h('p.caption', {}, rating ? `Their rating: ${rating}.` : 'They have not rated it.'),
    h('p.caption', {}, (t.n_annotations ? `The ${t.n_annotations === 1 ? 'mark' : `${t.n_annotations} marks`} they made while looking are shown read only.`
      : 'They made no marks while looking.') + ' Their note is their own and is not shown.'),
    h('p.caption', {}, 'Approve or decline the request in Training, under Recordings the experts asked for.')));
  ws.hintEl.textContent = `${who}'s marks, read only`;
}

/**
 * A purpose whose view is in a part of its own (js/lazy.js): the file is checked against the study's copy,
 * then the part's `open` function takes it (corrections and replays: js/expert/, js/replay/).
 */
function fromPart(part, fn, verb, kind) {
  const open = async (app, { recording, fp, view, target }) => {
    if (!(await checkStudyCopy(app, recording, fp, view, target, { verb, kind }))) return;
    const parts = await app._openingParts([part], () => open(app, { recording, fp, view, target }));
    if (!parts || !app._stillOpen(view)) return;
    await parts[0][fn](app, { recording, fp, view, target });
  };
  return open;
}

/** What each purpose does once its file is read: one line per purpose. */
export const PURPOSES = {
  review: openReview,
  correct: fromPart('corrections', 'openCorrection', 'Correct', 'correction'), // an expert's correction (js/expert/correction_pass.js)
  replay: fromPart('replay', 'openReplay', 'Replay', 'replay'), // a replay of a session (js/replay/player.js)
  corrected: fromPart('correctionFeedback', 'openCorrected', 'Open', 'corrected'), // the annotator's view of a correction
  adjudicate: async (app, o) => (await import('../expert/adjudicate.js')).openAdjudication(app, o), // the adjudication pass
  library: async (app, o) => (await import('../expert/adjudicate.js')).openAdjudication(app, o), // a library entry, read only
  overlay: fromPart('overlay', 'openOverlay', 'Open', 'overlay'), // everyone's marks on one recording (js/expert/overlay.js)
  assessment: async (app, o) => { // the study team looking at a trainee's assessment recording beside its reference
    if (!(await checkStudyCopy(app, o.recording, o.fp, o.view, o.target, { verb: 'Open', kind: 'assessment' }))) return;
    await openAssessment(app, o);
  },
  requestMarks: async (app, o) => { // the study team looking at an expert's marks on a requested recording
    if (!(await checkStudyCopy(app, o.recording, o.fp, o.view, o.target, { verb: 'Open', kind: 'request marks' }))) return;
    await openRequestMarks(app, o);
  },
  browse: async (app, o) => { // an expert looking at a recording for training, with their own marks (js/expert/browse_pass.js)
    if (!(await checkStudyCopy(app, o.recording, o.fp, o.view, o.target, { verb: 'Open', kind: 'browse' }))) return;
    await (await import('../expert/browse_pass.js')).openBrowse(app, o);
  },
  planted: async (app, o) => { // an expert trying a correct-the-marks exercise (js/training/correct.js)
    if (!(await checkStudyCopy(app, o.recording, o.fp, o.view, o.target, { verb: 'Try', kind: 'planted' }))) return;
    await (await import('../training/correct.js')).openPlantedTry(app, o);
  },
};

/** Add a purpose (a later part may also add its line to PURPOSES above). */
export function registerPurpose(kind, fn) {
  if (PURPOSES[kind] && PURPOSES[kind] !== fn) throw new Error(`The purpose ${kind} is registered twice`);
  PURPOSES[kind] = fn;
}

/** Open the file read in the open view for its purpose (app.js calls this for every purpose with a target). */
export async function openForPurpose(app, recording, fp, view) {
  const fn = PURPOSES[view.purpose && view.purpose.kind];
  if (!fn) {
    view.step('match', 'This page cannot open the recording', 'failed');
    view.showProblem('This version of ElectroTag cannot open the recording for this. Reload the page and try again.', [view.backButton()]);
    return;
  }
  await fn(app, { recording, fp, view, target: view.purpose.target });
}
