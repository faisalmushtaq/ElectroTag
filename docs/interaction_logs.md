# Interaction logs and activity analysis

ElectroTag can keep a detailed, time-stamped record of how each annotator
uses it: every click, key press and shortcut, what was on screen, every change
to the annotations, the dialogs they saw and answered, and the periods when they
were idle or working in another program. The logs are research data. They make
it possible to describe the annotation process itself, for example how long
recordings take, whether annotators get faster over the course of a study, how
much of each recording they looked at, how often they undo, and how training
changes this.

This document describes what is recorded, the file format, and the tables and
report that `electrotag activity` and the admin area ([admin_area.md](admin_area.md))
make from the logs. The application records the logs and sends them to the
study in batches.

<!-- contents: made by scripts/docs_contents.py from the headings; run it after changing them -->
**Contents**

- [Switching logging on and off](#switching-logging-on-and-off)
- [What is never recorded](#what-is-never-recorded)
- [Where the logs are](#where-the-logs-are)
- [File format](#file-format)
  - [Event kinds](#event-kinds)
- [Making the tables and the report](#making-the-tables-and-the-report)
  - [Looking for training recordings](#looking-for-training-recordings)
  - [Active time](#active-time)
  - [Ratings, notes, problems and reviews](#ratings-notes-problems-and-reviews)
  - [Expert work and skipped stages](#expert-work-and-skipped-stages)
  - [visits.tsv](#visitstsv)
  - [recordings.tsv](#recordingstsv)
- [Analysing the tables](#analysing-the-tables)
<!-- /contents -->

## Switching logging on and off

Logging is on by default. The study configuration controls it:

```json
{"settings": {"logging": {"interactions": true, "pointer_hz": 5, "idle_after_s": 30}}}
```

`interactions` switches the logs on or off for the study. `pointer_hz` is how
many times a second the position of the mouse pointer over the EEG is recorded
while it moves (0 records no pointer positions; clicks and keys are always
recorded). Before 11 December 2026 the page read 0 as the default and recorded the pointer five
times a second even so. `idle_after_s` is how many seconds without any input count as idle
(see *Active time* below).

When logging is on, annotators are told after they sign in: "This study
records how you use ElectroTag (times, clicks, keys and what is on screen) for
research. The study team can replay a session from this record, step by step,
and an expert's sessions may be shown to trainees when the expert agrees. It
never records what you type, such as notes or passwords. Ask the study team if
you have questions." Annotators must
be told about the logs and agree to them under the study's ethics approval; the
study settings guide has a paragraph on this.

## What is never recorded

Characters typed into text fields are never recorded: key presses in a text
field are left out, and for a search box or a name field the log only says that
the field was edited (and, for number boxes such as the exact start and end of
an annotation, the number chosen). Nothing at all is recorded from password
fields. Go to time, in the annotation view, is a text field like the others:
what is typed into it is never recorded, only the time the view went to, as a
number in seconds (`go_to_time`, below), which is navigation data of the same
kind as the times in `view` events. The annotator's display name is not in the logs; the annotator ID
identifies them within the study. The computer's name is not recorded either. The note of a problem
report is not recorded either, only its length; the report itself, note included,
goes to the study team.
The text of a note on an annotation is research content, saved with the
annotation in the result files and never in the log: the log says only that a
note was added, changed or removed, and how many characters it has.
The sign-up questionnaire's page is never logged at all, as the admin area is
not: no click, choice or field on it reaches the log. Once the answers are
saved the log gains `questionnaire_answered` with `n_answered`, the number of
questions answered ("Prefer not to say" counts), and nothing else: no answer,
no words typed beside Other, no name and no contact detail. The answers
themselves are research data kept by annotator ID with the study's records
([file formats](file_formats.md), "The sign-up questionnaire").
An expert looking at a recording for training (the expert area's Find
training recordings) works under other conditions than in study work, so it is
logged apart from it ("Looking for training recordings" below); their marks,
notes and ratings there are kept apart from every result ([the admin
area](admin_area.md), "Looking for training recordings"). The note itself is
typed text and is never in any log. From 16 November to 1 December 2026 such a
recording was not logged at all.

## Where the logs are

One log is kept per visit, from signing in until signing out or closing the
page. The ElectroTag server writes each
visit's log into the study's results as the events arrive; a study on Firebase
keeps the events in Firestore, and `electrotag web export` writes the same
files:

```
<results folder>/interaction_logs/annotator-<ID>/<YYYYMMDDTHHMMSS>_<mode>.jsonl
```

for example `Annotated_Events/interaction_logs/annotator-A01/20261027T140311_standard.jsonl`.
In the admin area, Results downloads them in the same folders, every log or those of chosen people,
kinds of session, days and recordings ([admin_area.md](admin_area.md), "Results"); a visit counts as each
kind of session of the recordings it opened, whatever the mode in its file name.
The analyses of annotations (agreement, competency) never read these files.

Beside the result files of each saved version of a recording, the study also
keeps that version's share of the logs, `<output basename>_interaction_log.jsonl`
(for example `Annotated_Events/annotator-A01/sub-001/eeg/sub-001_task-rest_eeg_annotator-A01_interaction_log.jsonl`):
the events of every time the annotator had the recording open since the version
before it was saved, from the visits in which that happened, with a header that
lists those times and how long each lasted. It is made from the visits' logs, so
the visits' logs remain the complete record; [file formats](file_formats.md)
describes it. `electrotag activity` reads the visits' logs only, so nothing is
counted twice.

## File format

Each log is a [JSON Lines](https://jsonlines.org/) file: one JSON object per
line. Lines are written as they happen, so a log survives a crash up to its last
event; the last line may then be cut short, which the analysis reports and skips.

The **first line** is the header: `type` (`"header"`), `schema`
(`"electrotag.interaction_log"`), `schema_version` (`"1.5.0"`), `started_at`
(local time with its UTC offset), `visit_id`, `annotator_id`, `mode`
(`guided` for a visit of the training programme, `standard` for any other, or
`browse` for an expert looking for training recordings), `context_id` and
`reference_set` (the training programme's reference set, or empty), `programme`
(true while the person's training programme is unfinished), `study_id`,
`versions` (ElectroTag, Python, the study's back end and the browser's user agent), `os`, `screens` (the screen's width,
height and device pixel ratio), `settings_sha256` (a checksum of the study
settings in force), `filters` (the default viewing filters), `logging` (the
pointer rate and idle threshold) and `browser` (what the page reported about
itself: the back end, user agent, screen and window size).

The header describes the visit as it began, when the person signed in, and is
never written again. What a visit does after that is in its events: each
recording's own mode and reference set are in its `recording_opened` (a visit
of the training programme opens guided, practice and assessment recordings, and
a visit of standard work can open practice or assessment recordings it was
given), and a change to the training programme during the visit is a
`context_changed` event (below). A trainee who has finished the programme signs
in to visits of mode `standard` with `programme` false, though they stay
enrolled in its set.

Logs of `schema_version` `"1.4.0"` differ in one way: their `view` events have no
`cause`. Logs of `schema_version` `"1.3.0"` differ in that way too, and their header
also carries `assessment_kind`, `dataset_root` and `output_root`, which are always empty.
Logs of `schema_version` `"1.2.0"` differ in those ways too, and in three more:
their `visit_started` also carries `mode`, `choose_recording` (always true), `reference_set` and
`assessment_kind` (always empty), copies of the header from the desktop
application's time; a visit that ended normally can close with two `log_closed`
lines, the page's and the study's; and `error` and `log_problem` never appear.
Logs of `schema_version` `"1.1.0"` differ in these ways too, and in three more:
`programme`, the `guided` mode and the `reference_set` stayed in the header of
every visit of a trainee still enrolled, after the programme was finished too; `recording_opened` has no `context_id`, so each recording's
reference set is taken from the header; and there are no `context_changed`
events. `electrotag activity` reads them as before.

Logs written before 26 November 2026 have `schema_version` `"1.0.0"` and also
carry `client` (`"web"`) in the header and in `visit_started`. The field told the
browser's logs apart from the desktop application's, and every log has come from
the browser since the desktop application was retired, so version 1.1.0 leaves it
out. Nothing else changed, and `electrotag activity` reads both versions alike.

**Every other line** is one event: a JSON object whose `type` names the kind of
event, once, with the fields every event has (below) and the event's own fields
beside them. For example, a key press while a recording is open:

```json
{"seq": 42, "t": 83.412, "wall": "2026-12-01T10:15:02.118+00:00", "type": "key", "recording": "sub-001/eeg/sub-001_task-rest_eeg.vhdr", "window_no": 1, "key": "1", "modifiers": [], "widget": "canvas", "auto_repeat": false}
```

Every event has `seq`, `t`, `wall` and `type`, including the ones that open and
close a visit; `recording` and `window_no` are there while a recording is open:

| Field | Meaning |
|---|---|
| `seq` | Event number within the visit (1, 2, ...). |
| `t` | Seconds since the visit started, on a monotonic clock (unaffected by changes to the computer's clock). |
| `wall` | Local date and time with its UTC offset. |
| `type` | The kind of event (below). |
| `recording` | The recording open for annotation, while one is open. |
| `window_no` | Number of the recording opened within the visit (1, 2, ...), while one is open. |

### Event kinds

Each kind below is named by its `type`, followed in brackets by its own fields.

**The visit.** `visit_started` (the first event, with `t` 0, written by the
study when the person signs in; it has no fields of its own, since what the
visit is for is in the header and each recording's own mode and reference set
in its `recording_opened`);
`context_changed` (since schema 1.2.0: the training programme changed during
the visit; `programme` and `reference_set` as the header would now give them,
`previous` with the two as they were, `change`: `programme_completed`,
`joined_programme`, `left_programme` or `reference_set_changed`, and `source`:
`admin` when the study notes an administrator's change at the moment it is made,
with `by`, the administrator, or `page` when the person's page learns of it, on
the training path or on coming back to My recordings; one change can therefore
appear twice, when it was made and when the person saw it);
`questionnaire_answered` (since 30 October 2026: the sign-up
questionnaire was saved, at the first sign-in or when the answers were changed
from the home page; `n_answered`, the number of questions answered, and nothing
of the answers; it appears only in a visit in which the person saved the
questionnaire, and the log is paused while its page is open, so opening it and
leaving without saving leaves nothing); `log_closed` (the last line, written
once, by the study, when the visit ends: `reason`, `sign_out`, `page_closed`, or
`browsing_left` for a visit looking for training recordings; the page sends the
events it has not sent yet with the request that closes the visit, so they come
before it; a visit whose page stopped without closing, after a crash or a lost
connection, has no `log_closed`);
`error` (since schema 1.3.0: an unexpected error on the page, a fault in
ElectroTag rather than anything the person did: `kind` (`error`, or
`unhandled_rejection` for a failure nothing caught), `name` (such as
`TypeError`), `message` (at most 200 characters, with anything shaped like an
email address replaced by `[email]`), and `file`, `line` and `column` where it
happened, when known; at most 20 in a visit);
`log_problem` (since schema 1.3.0: the log itself is missing something;
`problem` `events_lost` with `lost`, how many events never reached the study
and why (`study_unreachable`: more than 5000 waited while the study could not be
reached, and the oldest were dropped; `not_sent`: the last events could not be
sent as the page closed or the person signed out), and `lost_in`, the visit they
belonged to. Events lost as a visit ends are kept in the browser and logged at
the start of that person's next visit in the same browser, so this event can
name an earlier visit).

**Recordings.** `recording_loading` (`recording_id`); `recording_opened`
(`session_id`, `mode`, `context_id` (the reference set the recording
was opened for, empty for standard work; since schema 1.2.0),
`duration_s`, `sfreq`, `n_samples`, `n_channels_shown`, `n_channels_hidden`,
`format`, `filters` and `filter_settings`, `original_events`, `resumed`,
`annotations_restored`, `window_px`, `comfort`, the
annotator's display choices, `overlay` and `value_readout` (whether the recording opened in the
overlay and with the value under the pointer shown), and for work that is saved `elapsed_restored_s`, the
time worked before when a draft was restored, `viewed_fraction`, and `revision`, the
version a revision will save; `from_browsing`, the annotations the recording opens with that the
expert first made while looking for training recordings, and `from_browsing_choice`, whether they
accepted them as they are, edited them or started over (`accept`, `edit` or `fresh`), when there
were any); `viewer_ready` (the viewer is on screen and
the clock starts); `annotations_snapshot` (since 30 October 2026: the annotations
present when a recording opens, logged right after `recording_opened` when there are any, as after a
restored draft, in a revision or in a correction; `part` and `n_parts`, at most 60 annotations an
event, `n_total`, `reason` (`draft`, `revision`, `correction` or the view's kind) and `annotations`,
each summarised as in the events below, so that a replay starts from them); `autosave` (`n_annotations`,
when a draft is sent to the study); `recording_finished`
(`session_id`, the same ID the save carries, `attempt`, the version saved,
`n_annotations`, `counts_by_label`, `elapsed_s` as measured by the
session clock, which leaves out the time paused,
`viewed_fraction`, the proportion of the recording that was on the screen, from 0 to 1, leaving out
stretches without data, `paused_s`, the seconds paused while the recording was open,
`n_pauses`, and `version` for a revision); `closed_without_saving` (`n_annotations`,
`kept` and, for a revision, `revises`); `load_failed`
(`recording_id`, `kind`, `reason`); `recording_unavailable` (`recording_id`,
`reason`).

**Drafts.** `draft_discarded` (`recording_id`, `n_annotations`,
`elapsed_s`, and `revises` for a revision) records Start afresh (or Start again
from the saved version) when a draft was offered for restoring; the work is set
aside in the browser tab. `discarded_work_restored` (`n_annotations`,
`elapsed_s`, `replaced`, the number of annotations it replaced) records Bring it
back in the Annotations tab. `draft_not_sent` (`online`, whether the browser
believed it was connected) is logged once when drafts stop reaching the study,
and `draft_sent_again` when one reaches it again; the draft is in the browser
meanwhile.

**Own files.** `own_results_downloaded` (`recording_id`, `mode`,
`version`, `n_files`, and `as`: `zip` or `files`) records that the annotator
downloaded their own saved files of a recording, from the Saved dialog or the
History.

**The artifact reference guide.** `guide_opened` (`where`: `panel`,
the annotation view's Guide tab, `tab`, a new tab, or `page`; and `label`, the
type it opened at, or null); `guide_search` (`n_chars`, the length of what was
typed, never the words, and `n_matches`); and `guide_printed`, with no fields of its own,
which records a press of the Print button on the guide's own page (in a new tab or at `#guide`;
the Guide tab of the annotation view has no Print button). The page draws every type's example
and then opens the browser's print dialog, so the event shows that printing was asked for: a
dialog cancelled or saved as a PDF logs the same, and printing from the browser's own menu or
keyboard shortcut is not logged.

**Revisions.** An annotator may open a recording they finished and
submit it again as a new version (docs/using.md, "History and revisions").
`revision_started` (`session_id`, `recording_id`, `version`, the version a
submission will save, `revises`, the version opened, `revises_saved_at`,
`annotations_loaded`, `resumed` when a draft of the revision was continued)
follows its `recording_opened`; `revision_submitted` (`session_id`, `version`,
`revises`, `n_annotations`, `changed`, whether the annotations differ from the
version revised, and `elapsed_s`, the time spent revising) follows its
`recording_finished`; and `revision_left` (`session_id`, `revises`, `changed`,
`elapsed_s`) records Leave without changes. `revision_answer_lost` (`session_id`,
`revises`) records a revision that was most likely saved although the page never heard so. It
is logged when Submit the revision got no answer from the study (the connection dropped, or the
study failed once), the annotator pressed it again, and the study refused that second press
because it already held a newer version than the one opened. That newer version is almost
certainly the first submission, so the page tells the annotator their revision was probably
saved, points them to their history to check, and closes the recording; no
`revision_submitted` is logged for it. The time spent revising is measured by the session clock
as for any recording.

**Problem reports and feedback.** An annotator may report a problem
with a recording (docs/using.md, "When a recording cannot be annotated"):
`problem_reported` (`recording_id`, `mode`, `reason`, `outcome`, `noted` or
`unusable`, `where`, `home` or `annotate`, `already`, true when the study had
kept that report already, and `note_length`, the number of characters of the
note, never its text) and `problem_report_failed` (`recording_id`, `reason`,
`outcome`, `code`). A recording set aside closes with its draft kept. The feedback
on reviewed work (docs/using.md, "Reviews of your work") gives
`feedback_shown` (`recording_id`, `reviews`, `items`, `kind`, `feedback` when read
only or `annotate` beside a revision), `feedback_item_jumped` (`status`,
`onset_s`, `item`) and `feedback_closed` (`to`, `home` or `revision`). An
administrator's review pass belongs to the admin area, whose work is not part of
the interaction log: the reviews given are in the study's review records
([file formats](file_formats.md)), and the activity tables count the reviews
each annotator received and read.

**Corrections and replays.** An expert's correction of someone's saved work
(docs/admin_area.md, "Correcting saved work") is logged in the expert's own log, in place of
`recording_opened`: `correction_started` (`annotator_id`, `recording_id`, `attempt`, the version
corrected, `n_annotations`, `session_id`, `resumed` when work kept in the browser was continued),
followed by an `annotations_snapshot` of the marks it opens with; the changes then log as any
annotating does. `correction_reason_set` (`annotation_id`, `change`, `reason`, `note_length`, never
the note's text, and `via`) records each reason given; `correction_submitted` (`added`, `removed`,
`changed`, `elapsed_s`, `already`, true when the study had kept that correction already,
`correction_id`, `n_corrections_of_version`) and `correction_left` (`n_changes`, `kept`, whether the
work stays in the browser) end it, and `state` with `original_layer` records the original shown or
hidden. The annotator's view of a correction (docs/using.md, "Corrections of your work") gives
`correction_feedback_shown` (`correction_id`, `recording_id`, `attempt`, `n_changes`, and
`standing`: `single`, or `adjudicated` once several experts' corrections were settled) and
`correction_feedback_item_jumped` (`correction_id`, `change`, `reason`, `item`); opening Where the
experts disagreed logs `correction_outcome_opened` (`places`, and `via` from the history). The ? key
of the correction view, the annotator's view of a correction and the replay logs `key_sheet_shown`
(`view`: `correction`, `correction_feedback` or `replay`). A replay of a
session (docs/admin_area.md, "Replaying a session") is logged in the watcher's log as
`replay_opened` (`annotator_id`, `recording_id`, `n_segments`, `n_events`, `attempt`),
`replay_control` (`action`: `play`, `pause`, `speed`, `skip_pauses`, `follow`, `seek`, `start`,
`next_event`, `prev_event`, `next_change`, `prev_change`, `scrub`, `scrub_key` or `end`, with `speed`,
`t`, the replay's time, `on` or `via` as they apply, and for `end` whether the replay matched the
saved version, `same` and `differing`) and `replay_closed` (`watched_s`, `ended`, `same`); the
replayed annotations are only shown, never logged as the watcher's. The application also logs
Bring it back, the work set aside in a tab returning, as `annotations_reset` (`added`, `removed`,
`changed`).

The view of everyone's marks on one recording (docs/admin_area.md, "Everyone's marks on one
recording") is logged in the viewer's log as `overlay_opened` (`recording_id`, `people`, `lanes`,
`anonymous`, `load_ms`), `overlay_lane` (`action`: `add` or `remove`, `annotator_id`, `lanes`, and
`via`: `list`, `band` or `button`), `overlay_filter` (`filter`: `label`, `role`, `from`, `to` or
`facets`, whether one is `on`, and the number left in the `crowd`), `overlay_disagreement` (`index`,
`of`, `t`, `via`), `overlay_downloaded` (`people`, `lanes`) and `overlay_closed` (`recording_id`,
`lanes`, `s`); its ? key logs `key_sheet_shown` with `view` `overlay`. Nothing typed in its search is
logged, and it logs no `recording_opened`, so it never counts as an annotation session.

**Milestones and goals.** When the game elements are on
(docs/admin_area.md, "Study settings"), `milestone_reached` (`milestone`, such
as `recordings-10`, `streak-3`, `thorough-5` or `team-50`, its `kind`, `name`
and `target`) records each milestone that a Save and Finish reached, once;
`goal_set` (`goal_per_week`, or null when the goal was removed) and
`leaderboard_visibility` (`shown`) record the annotator's own choices. A study
that reports the effect of game elements can find in these events when each
annotator saw a milestone.

**Mouse, touch and keys.** `mouse_press`, `mouse_release` and `double_click` (`button`,
`pointer`, which is `mouse`, `touch` for a finger or `pen` for a
stylus such as the Apple Pencil, `modifiers`, the `widget` (the kind of control, such as
`button`, `input`, `select`, `canvas` or a menu item), its `name` and `text` where it has them, the
`top_window` (the page: `signin`, `home`, `annotate`, `training`
and so on), the position `x` and `y` in that window, and for lists and tables
the `row`, `column` and the `item`'s text). On the EEG they also have `area`
(`eeg`, `channel_names` or `axes`), `eeg_t` (the time under the pointer, in
seconds) and `eeg_channel` (the channel under it); a release on the EEG has
`drag_px`, the distance from the press. On the overview bar they have
`overview_t`. `wheel` (`dx`, `dy`, the `modifiers` held and, on the EEG, the time and channel under
the pointer). Since 30 October 2026 the wheel alone changes the amplitude, Shift with the wheel and a
sideways trackpad movement (`dx`) move along time, Ctrl or ⌘ with it (a trackpad's pinch) shows more
or less time and Alt scrolls through the channels; before then the wheel moved along time and
Shift+wheel through the channels. The `view` event that follows says what changed. `key` (`key`, `modifiers`, `widget`, `auto_repeat` for repeats
while a key is held down; keys pressed on their own such as Shift are not
counted). `shortcut` (`key` and the `action` it triggered, for example
`Type 3: EMG-artifact`, `Mark start, then end`, `Next annotation`, `Undo`).
`field_edited` (a text or number field was changed: its `widget`, `name`,
`placeholder`, window `title`, and for number fields the `value`).
`pointer` (sampled while the pointer moves over the EEG: `eeg_t`,
`eeg_channel`, `area` and `dist_px`, the distance travelled since the previous
sample).

**What is on screen.** `view`, logged once scrolling, zooming or scaling has
settled for a quarter of a second: `t_start` and `duration` (the time shown, in
seconds), `ch_start` and `n_channels` (the channels shown), `first_channel` and
`last_channel`, `scale_factor` (the amplitude scale, 1 at the start) and
`butterfly`, which is true while the overlay draws the channels on screen on one
shared axis. While only some channels are shown (Show some channels), `ch_start` and `n_channels`
count the channels shown, and the event adds `channels_shown`, how many there are, and
`montage_rows`, the places in the montage (from 0) of the channels on the screen, which the
proportion of channels seen in the summary tables uses. `cause` says what moved the view: `key`,
`wheel`, `touch` (two fingers on the EEG), `button` (the buttons under the EEG on a touch screen),
`toolbar` (the time scale and amplitude buttons), `overview` (the overview bar), `drag` (the channels
scrolled while drawing a mark near the edge), `selection` (a mark selected while off the screen,
brought into view), `jump` (Go to, or a double click in the list, taking the view to a mark or an item), `go_to_time`, `show_all` and
`show_all_back`, `unviewed` (Next part not yet viewed, or Go to the first part of the check before
Save and Finish), `topomap` (an electrode clicked on the topographic map), `overlay_switched`,
`channels_shown` (Show some channels), `overlay` (a place chosen in everyone's
marks), `coach` (a step of guided training), `bounds` (kept within a task's part of the recording),
`restore` (the view a draft was left at) or `code` (anything else). When several changes settle into
one `view`, it gives the cause of the last. `status_message` (`text` shown in the status line).
`window_activated` and `window_deactivated` (`top_window`, `title`; when the
page gains or loses the focus).
`app_state` (`state`: `active`, `inactive`, `hidden` or `suspended`).
`idle_start` (`last_input_t`, `after_s`) and `idle_end` (`idle_s`).

**Pauses, breaks and what has been viewed.** `pause` (`reason`:
`button` or `key` when the annotator paused, `idle` after the study's minutes without input,
`hidden` when the page was out of sight for more than ten seconds, `break` for Take a break; the
`elapsed_s` worked so far; for `idle` also `idle_s`, the seconds since the last input, of which
the study's idle minutes are still counted as work and any beyond them (a computer that slept with
the page on screen) are not, since the pause starts when those minutes ran out; for `hidden` also `hidden_s`, the seconds since the page was hidden, which
are not, since the pause starts when the page was hidden) and `resume` (the pause's `reason`,
`paused_s`, its length, `via`: `button`, `key`, `save` or `close` when Save and Finish or Close
ended it, `counts_as_break`, true for Take a break or a pause of five minutes or more, and
`elapsed_s`). `break_reminder` (`worked_s` since the last break and the study's `interval_s`) and
`break_reminder_closed` (`choice`: `take_break`, `remind_later` or `paused` when a pause put it
away). `next_unviewed` (`from_s` and `to_s` of the stretch shown, `n_unviewed`, the stretches left,
`partly_viewed`, true when the stretch was on the screen only while some good channels were hidden,
and `via`). `coverage_check`, before Save and Finish (`viewed_fraction`, `n_unviewed`,
`n_partly_viewed`, how many of those were seen only with some good channels hidden, `unviewed_s`,
and `choice`: `save` for Save anyway, `goto` for Go to the first part, or `cancel`).
`uncertain_check`, before Save and Finish when marks are still Uncertain (`n_uncertain`,
`n_annotations`, and `choice`: `save`, `goto` for Go to the first, or `cancel`). A
change of the annotator's display comfort is a `state` event with `comfort` (`trace`, `names`
and `panel`).

**Viewing filters.** A change of the viewing filters is a `state` event with `filters` (`highpass_hz`,
`notch_hz` and `notch_harmonics`, null for a filter that is off, and `method`) and `via`. The
toolbar's No high-pass and No notch add `filter` (`highpass` or `notch`), `applied` (false
when the press showed the EEG without that filter, true when it brought the filter back) and `via:
button`; a change in the side panel's viewing options has neither `filter` nor `applied`.

**Viewing tools.** Switching the overlay on or off is a `state` event with
`overlay` (true or false) and `via` (`key` for O, `button` for the toolbar or the touch button);
showing one channel alone is a `state` event with `isolated_channel` (its name, or null when all the
channels are shown again) and `via` (`key`, `button`, or `view` when moving the channels on screen
took the channel shown alone with it). The value under the pointer is a `state` event with
`value_readout` (true or false) and `via`; showing only some channels is a `state` event with
`shown_channels` (their names, or null when all the channels are shown again), `n_channels_shown`
and `via` (`key` for S and Shift+S, `button`, `menu`, `dialog`, or `coverage_check` when Go to the first
part of the check before Save and Finish showed them all); the values it shows are not logged, since the `pointer`
events already say where the pointer was. Widening, narrowing or hiding the side panel (since 9 November
2026) is a `state` event with `side_panel`, holding `width_px`, the panel's width in pixels, and
`hidden` (true or false), and `via` (`drag` for its edge dragged, `key` for the arrow keys on the
edge, `reset` for a double click back to the usual width, `button` for the button that hides or shows
it). `go_to_time` records each use of Go to time: `valid`
(false when what was typed could not be read as a time), and for a jump `t_s`, the time the view
went to, in seconds, `clamped`, true when the time typed lay outside the recording and the start or
end was used instead, and `via` (`key` for G, `button` for the touch button). `show_all` records
Show all (`on`: true when the whole recording came on the screen, with `duration_s`, the seconds
shown, false when the view went back to where it was; and `via`). In a task on a part of a
recording, Show all shows that part with a second either side, and `duration_s` is the length of
that stretch. A view opened this way, of the whole recording or of the task's part, does not count as
viewed (before 11 December 2026 Show all of a part counted as viewed).

**The channel map.** In the channel chooser, `channel_chooser_view` (`view`:
`list` or `map`) records a switch between the list and the map, and `channel_map` each change made
on the map: `action` (`toggle` for a click or tap on one electrode, with its `channel` and whether
it is now `chosen`; `box` for a box dragged with the mouse or the Pencil, with `chosen` and the
`pointer`; `all`, `none` and `invert` for the buttons; `zoom`, with the new `zoom`), `n_changed`,
the number of channels whose choice changed, and `n_chosen`, the number chosen afterwards. A box or
a button names no channels, only their number; the channels finally chosen are in the `state`
event (`selected_channels`) or the `annotation_channels_changed` event that follows OK. Once per
recording opened, `electrode_positions` says where the map places the electrodes: `source` (`file`
for the recording's own electrodes.tsv, `standard` for the standard positions of their names,
`order` for rings in the order of the channels), `opened_from` (`chosen`, `link`, `device` for a
copy kept on this device, or `other`, such as an example recording) and, for `file`, `n_placed`,
the number of channels the file places, and `coordinate_system`, the EEGCoordinateSystem of its
coordsystem.json (empty when there is none). It names neither the file nor where it came from. When
a recording is kept on the device, `device_kept` says with `electrodes` (true or false) whether its
electrode files were kept with it.

**The recordings folder.** `recordings_folder` records, by `action`, a folder `chosen` or
`forgotten`, a recording `found` in it or `missing` from it, the browser's answer when asked again
(`allowed` or `refused`) and a folder that has `gone`, with `mode` (`kept` between visits or
`visit`); never the folder's or the files' names.

**The topographic map.** Once per recording opened, `topomap_available` says whether the map is
shown (`shown`), where its electrode positions come from (`source`: `file`, `standard` or `none`),
whether they were given when the recording was added to the study (`registered`) and how many
channels it places (`n_placed`); it is not sent when the study has turned the map off. `topomap`
records what is done with it, by `action`: `show` each time the map shows something new, with
`what` (`moment`, with the time cursor's `t_s`, or `mean` or `rms` over a mark, with its
`annotation_id`, `onset_s` and `duration_s`), the signal's `filters` and `reference`, and `n_bad`,
the channels on the map marked bad; `open` and `close` for the heading; `measure` (`mean` or `rms`)
for Over a mark; `signal` with the `filters` and `reference` chosen; `scale` with the new
`limit_uv`; and `channel` for a click on an electrode, with its `channel`.

**Dialogs.** `dialog_shown` (`dialog` class, `title`; for messages also the
`text`, `informative` text and the `buttons` offered) and `dialog_closed`
(`accepted`, the `button` clicked, the `chosen` type in the type picker, the
`channels` chosen in the channel chooser).

**The annotation view's state.** `state` (only what changed:
`current_label`, `scope`, `selected_channels`, `drawing_enabled`,
`mark_start_s`) and `selection` (`annotation_id`, `label`). Both carry `via`
(below). A drag down the channel names gives one `state` event with the channels selected when the
drag ends (its input is `channel_names_drag`), and `channel_selection_cleared` (`n_cleared`, `via`:
`key` for X, `button`, or `menu`) records Clear channel selection. The toolbar's time scale and
amplitude buttons change the view as the keys do, and the `view` event follows.

**Channels marked bad.** `channel_bad` records each channel the annotator marks bad for the whole
recording, or good again: `channel`, `bad` (true or false), `n_bad`, the number marked bad
afterwards, and `via` (the menu or chooser input, or `undo` and `redo` when Undo or Redo changed it).
It carries channel names only: nothing is typed. The channels marked bad when the recording is saved
are in its annotations file (see the file formats guide).

**Annotations.** `annotation_created`, `annotation_deleted`,
`annotation_edited` (start or end), `annotation_channels_changed` and
`annotation_relabelled` carry `annotations` (each with `id`, `label`,
`onset_s`, `offset_s`, `channels`, `n_channels`, `confidence`, null when none
was given, and `note_length`, the number of characters of its note, 0 for
none), `before` (the previous state,
for changes), `description`, `n_total` (annotations afterwards) and `via`; an
annotation that was merged automatically with an overlapping one of the same
type has `auto_merged` and `merged_away`. `undo`, `redo`,
`annotations_merged` and `annotations_reset` carry `added`, `removed` and
`changed`.

**Confidence and notes.** `confidence_set`, when the annotator rates an
annotation from 1 to 5 or clears its rating (with D and a digit, the menu or
the numbers below the Annotations list), carries `annotations` (each with `id`,
`label`, `confidence`, the new rating or null, and `before`), `description`,
`n_total` and `via` (`shortcut:Confidence 3` for D then 3).
`confidence_prompt`, when a request for a rating ends, says how it was opened
(`trigger`: `key` for D, `new_mark` after a new mark in an every-mark study,
`rate_them` when stepping through the unrated marks before Save and Finish),
how it ended (`outcome`: `rated`, `cleared`, `cancelled` with Esc after D or in
Rate them, `later` with the bar's Later or with Esc after a new mark,
`other_input` when another key was pressed after D, `replaced` by a newer
prompt, or `deleted` when the annotation went, for example with Undo),
`n_annotations` and, when rated, `confidence`. Since 29 October 2026 a prompt
never ends by itself; `timeout` appears in logs written before then, when it
ended after a few seconds.
`confidence_check`, before Save and Finish in an every-mark study, gives
`n_unrated`, `n_annotations` and `choice` (`rate` for Rate them, `save` for
Save anyway, or `cancel`). `note_set`, when a note is added,
changed or removed (from the menu, the list or Edit times…), carries
`annotations` (each with `id`, `label`, `change`: `added`, `changed` or
`removed`, `note_length` and `previous_length`), `description`, `n_total` and
`via`; the note's text is never logged. A note changed in Edit times… together
with the times gives `annotation_edited` followed by `note_set`.

`via` says which input caused a change, when one happened in the three seconds
before it: `eeg_drag`, `eeg_click` or `eeg_double_click` (on the EEG; on a touch
screen also `eeg_double_tap` and `eeg_long_press`),
`shortcut:<action>`, `key:<key>`, `button:<text>`, `menu:<text>`,
`list:<name>`, `dialog:<title>`, or `unknown`.

**Quiz.** `quiz_item_shown` (`item_id`, `index`, `n_items`, `quiz_mode`),
`quiz_answer` (`item_id`, `answer`, `correct`, `response_time_s`) and
`quiz_finished` (`n_items`, `n_correct`, `proportion_correct`). Each also
carries `set_id`, and the quiz adds `quiz_opened` (`n_items`,
`answered`, `quiz_mode`, `finished`), `quiz_recording_checked` (`recording_id`,
`file_name`, `matched`: whether the file opened is the study's copy),
`quiz_answer_refused` (`item_id`, `reason`, `kept_answer`: an answer the study
did not take, because the segment was answered already or the quiz was
finished elsewhere), `quiz_stopped` (`answered`, `n_items`: Stop for now) and
`quiz_ended_early` (`answered`, `n_items`: End the quiz now, which is followed
by `quiz_finished`).

**Adjudication and the library.** The expert area is logged like annotation
work. Opening an adjudication logs `recording_opened` (with `segment`
`adjudication` and the `unit_id`) and `adjudication_opened` (`unit_id`,
`n_conflicts`, `decided`, `mode`: `decide` or `view`, and `letters`, the number
of versions compared). Choosing what to keep logs `adjudication_choice`
(`conflict_id`, `choice`, `via`); each decision the study keeps logs
`adjudication_decision` (`conflict_id`, `kinds`, `choice`, `reason_code`,
`reason_length`, `n_marks` for marks chosen one by one or drawn by the
adjudicator, `seconds` on the conflict before deciding, and `already` when
the study had it); the reason's text is never logged. A reason chosen with
Shift and a digit is a `shortcut` (`Reason <code>`). `adjudication_skipped`
(`conflict_id`), `adjudication_lanes` (`mode`: `all` or the one letter shown),
`adjudication_keys_shown` (the ? key sheet), `adjudication_reopened`
(`unit_id`, `already`, `reason_length`), `adjudication_finished` (`unit_id`,
`n_conflicts`, `by_choice`) and `adjudication_closed` (`unit_id`, `decided`,
`n_conflicts`, `reason`, and `unsaved`, the choices left unsaved) follow the
rest. In the queue, `adjudication_queue_searched` (`shown`, `of`: never what
was typed) and `adjudication_reference_made` (`use`). Correct the marks (docs/admin_area.md) logs `planted_opened` (`mode`: `trainee` on
the training path, or `try` for an expert trying an exercise; `n_planted`; `restored` when a draft
was continued), with an `annotations_snapshot` of the copy it opens with, then
`planted_checked` (`fixed`, `n_errors`, `new_mistakes`: an expert's Check my corrections),
`planted_reference_layer` (`shown`), `planted_item_jumped` (`kind`, `fixed`), `planted_restarted`
and, after a trainee's save, `planted_result_shown` (`fixed`, `n_errors`, `new_mistakes`); an
expert's try opens with `recording_opened` (`segment` `planted`). Making an exercise in the expert
area logs `planted_made` (`set_id`, `n_errors`, `capped` or `from`) and `planted_removed`. An expert
making their own version with mistakes opens with `recording_opened` (`segment` `planted`) and
`planted_author_opened` (`start`: `reference` or `empty`; `n_marks`), and logs `planted_author_saved`
(`n_errors`, `n_marks`) or `planted_author_refused` (`code`, the study's reason). In the library: `library_filtered` (the names of the filters used,
never what was typed in the search, and the number shown), `library_opened_entry`
(`status`, `kinds`), `library_downloaded` (`kind`, `n`) and `library_promoted`
(`to`, `already`, `explanation_length`). On an annotator's home page,
`adjudication_outcomes_shown` (`recordings`, `conflicts`) and
`adjudication_outcome_opened` (`conflicts`).

**Training.** The training programme records its own events in the same log,
with names starting `guided_`, `practice_`, `assessment_`, `training_` or
`stage_`. On the training path: `training_path_opened` (the state of each
stage and the next step), `stage_started`, `stage_completed`,
`training_path_left`, and for the five stages of the path `stage_skipped`
(`set_id`, `stage`, and `policy`, the stages the study let trainees skip at the
time), `stage_skip_cancelled` (the question answered with Keep it) and
`stage_resumed` (`set_id`, `stage`: Do it after all). The study also keeps each
skip, taking up again and finished tour or snippets in the trainee's progress
file, with its time. The platform tour, which opens a practice recording made in
the browser (its `recording_opened` has `segment` `tour`), records
`tour_started` (`n_steps`), `tour_step` for each step (`step`: `move`, `mark`,
`channels`, `undo`, `confidence`, `selected` (since 9 November 2026: a selected annotation brought back into
view by a change) or `save`; `index`; `completed_by`: `action`
when the tour saw it done, `next` when it was skipped; and `seconds` on it),
`tour_finished` and `tour_left` (closed during the tour, with the step reached);
its marks are logged as in any annotation view. The snippets of *Meet the
artifacts* record `snippets_opened` (`set_id`, `n_snippets`, `n_recordings`),
`snippets_recording_checked` (`recording_id`, `file_name`, `matched`),
`snippet_viewed` (`snippet_id`, `label`, `recording_id`, `n_seen`,
`n_snippets`), `snippets_quiz_opened`, `snippets_done` and `snippets_left` (each
with how many were seen). In a guided recording, with the `recording` and
`window_no`: `guided_step_started` (the experts' annotation for the step:
`target_label`, `target_onset_s`, `target_offset_s`, `target_channels`, and the
`guidance` level), `guided_check` after every change (`matched`, `problems`
such as `type`, `start`, `end`, `scope` or `channels`, the differences in
seconds and the messages shown), `guided_show_me`, `guided_step_completed`
(`attempts`, `failed_attempts`, `stars`, `seconds`, which leaves out the time
paused during the step, `used_show_me`) and
`guided_recording_completed` (steps, stars, attempts and time for the
recording). After a practice recording: `practice_scored` (`event_f1`,
`label_accuracy`, `passed`, and the numbers missed, extra and of another type),
and in its review `practice_review_opened`, `review_item_jumped` (each item of
*What to look at* opened) and `practice_review_closed`. The visit's header has
`programme` true for a training programme unfinished at sign-in; the mode and
reference set of each recording are in its `recording_opened` event, and a
programme finished or changed during the visit is a `context_changed` event.
Kinds the analysis does not know are kept in the events table.

## Making the tables and the report

The admin area shows the report and offers the tables for the study's logs.
From a terminal, on the results of a study on the ElectroTag server or on
the folder written by `electrotag web export`:

```
electrotag activity "path/to/Annotated_Events"
electrotag activity "path/to/Annotated_Events" --annotator A01 --events --out activity
electrotag activity "path/to/Annotated_Events" --browsing   # with the experts' looking for training recordings
```

Both write to `activity_reports/<date and time>/` in the results folder unless
`--out` is given: `visits.tsv`, `recordings.tsv`, `events.tsv` (with
`--events`: every event, with its own fields as JSON in a `data` column),
`about_these_tables.txt` (what every column means) and `activity_report.html`.

The report opens with the number of annotators, visits, finished recordings,
active hours and annotations saved. Learning curves follow: active minutes per
finished recording, seconds per annotation, and the training score where there
is one, each against the order in which the annotator did their recordings, one
line per annotator with the median across annotators as a grey band (with more
than eight annotators every line is grey and the median carries the colour).
Holding the pointer over a chart shows the values at that recording. A table
then compares each annotator's first finished recordings with their last ones.
When the logs hold confidence ratings, notes, problem reports or feedback on
reviewed work, a table gives for each annotator the annotations saved in their
finished recordings, how many of them had a rating and the share rated, how
many had a note, the problems they reported and the reviews of their work they
read, with each recording's reviews counted once however often they were
opened. When the logs hold expert work, an Expert work table gives for each
person the corrections of others' work the study kept with the marks they
changed, the conflicts they decided in adjudications with the mean seconds per
decision, and the replays they watched with the minutes watched; and when a
trainee skipped a stage of the training path, a Training stages skipped table
lists the stages. The last table lists every row.

### Looking for training recordings

From 1 December 2026, an expert looking at a recording for training is logged in a visit of its
own, of mode `browse` (a file `<time>_browse.jsonl`), because they work under other conditions than
in study work: with their own marks that are never saved as work, no clock and no checks. Its
`recording_opened` has `segment` and `mode` `browse` and the `dataset_id`, and the view's close is
`browsing_closed` (`recording_id`, `n_annotations`). The person's own visit is paused meanwhile, as
for the sign-up questionnaire, and records only `browsing_started` (`recording_id`) and
`browsing_ended` (`browse_visit_id`, the visit that logged it, or null when the study could not open
one), so that time counts as inactive, never as the person's active time.

`electrotag activity` and the admin area's activity analysis leave the `browse` visits out, with a
note in the report that says how many; `electrotag activity --browsing` takes them in, and each
recording looked at is then a row of its own, `segment` `browse`, which no count of recordings, learning
curve or comparison of first and last recordings uses. The download of the logs from Results holds
them only when Experts looking for training recordings is ticked, and its `README.txt` says so. A
saved version's own share of the logs never holds them, because its recordings are opened in mode
`browse`.

Once a recording is approved into a training set, the expert is offered their marks when they open
it as study work. A recording that opens with them has `from_browsing` in its `recording_opened` and
in its row of recordings.tsv, and its `seconds_per_annotation` is left empty, since those marks were
not made in the time the row measures; the saved files say which annotations they are
([file formats](file_formats.md), `session.context.from_browsing`).

### Active time

The time between two inputs (mouse, wheel, keys and pointer movement over the
EEG) counts in full up to `idle_after_s` seconds; a longer gap counts only its
first `idle_after_s` seconds. Time while ElectroTag was not the active
application (another program in front) does not count. Opening and closing the
recording count as inputs, so a recording's active time is never longer than its
wall-clock time. `idle_s` is the rest of the wall-clock time. Which of
`active_s` and `wall_s` a study reports is the study setting
`preregistration.working_time` (Study settings, Working time the study reports),
confirmed before the study starts with the idle threshold
([admin area guide](admin_area.md), "Before the study starts").

### Ratings, notes, problems and reviews

The counts of ratings, prompts, checks and notes come from the
`confidence_set`, `confidence_prompt`, `confidence_check` and `note_set` events
of each row; a rating changed and changed back counts each time it was given.
`annotations_rated`, `share_rated` and `annotations_with_note` describe the
annotations at the end of the row instead, and so follow undo and redo. They
are worked out by following the annotations through the row's events, each of
which names the annotations it changed with their rating and the length of
their note. A recording that opens with annotations already in it, from a
draft continued or the version a revision starts from, takes them from the
annotator's previous row for the same recording and mode when that row ended
with the same number of annotations; when there is no such row, or the
annotations followed in the log do not add up to `final_annotations`, the three
columns are empty. The text of a note is never in the log, so the tables count
notes and nothing more.

`problems_reported` in visits.tsv counts every report sent during the visit,
including those sent from the list of recordings; in recordings.tsv it counts
the reports sent from the annotation view while that recording was open. The
feedback an annotator reads on reviewed work forms a row with `segment` set to
`feedback`, with `reviews_received`, `feedback_items` and
`feedback_items_opened`; a revision opened with the feedback beside it gives the
same columns on its own row.

### Expert work and skipped stages

An expert's correction, an adjudication and a replay each form a row of their
own, with `segment` set to `correction`, `adjudication` or `replay` (from the
`correction_started`, `adjudication_opened` or `recording_opened` with
`segment` `adjudication`, and `replay_opened` events), so they never count as
anyone's annotation: they are left out of `recordings_opened`, the learning
curves and the first and last recordings. Their outcome is `finished` when the
correction was submitted, the adjudication finished or the replay closed. The
columns `corrections_submitted` and `correction_changes` come from
`correction_submitted` (a second press that found the correction kept already,
`already`, is not counted again), `adjudication_decisions` and
`adjudication_mean_s` from `adjudication_decision` and its `seconds`, and
`replays_watched` and `replay_watched_s` from `replay_opened` and the
`watched_s` of `replay_closed`. The annotator's view of a correction of their
work is a `feedback` row. The platform tour (its `recording_opened` has
`segment` `tour`) is a `tour` row, finished with `tour_finished` and closed with
`tour_left`, and the snippets' events form one `snippets` row per visit. A
skipped stage of the training path (`stage_skipped`, counted as well under the
name `training_stage_skipped`) is counted in `stages_skipped` of the visit's
`training` row, and `stages_skipped_names` lists the stages in order.

### visits.tsv

| Column | Meaning |
|---|---|
| `visit_id` | Identifier of the visit (one log file: from signing in until signing out or closing the page). |
| `annotator_id` | The annotator's ID. |
| `mode` | The visit's mode as it began: guided for a visit in an unfinished training programme, standard otherwise (browse for an expert looking for training recordings); each recording's own mode is in recordings.tsv. |
| `context_id` | Reference set of the training programme the visit began in (empty otherwise). |
| `file` | The log file. |
| `started_at` | Local date and time the visit started, with its UTC offset. |
| `ended` | How the visit ended: sign_out or page_closed, or 'not closed' when the log stopped unexpectedly. |
| `wall_s` | Seconds from the start of the visit to its last event. |
| `active_s` | Active seconds in the visit (see 'Active time'). |
| `recordings_opened` | Recordings opened for annotation. |
| `recordings_finished` | Recordings saved with Save and Finish. |
| `recordings_closed_without_saving` | Recordings closed without saving. |
| `annotations_saved` | Annotations in the recordings saved during the visit. |
| `clicks` | Mouse button presses anywhere in ElectroTag. |
| `key_presses` | Key presses (not counting held-down repeats or keys typed into text fields). |
| `shortcuts` | Keyboard shortcuts used (for example 1 to 9, M, N, Delete, Ctrl+Z). |
| `ratings_given` | Confidence ratings from 1 to 5 given to annotations (a mark rated again counts again). |
| `notes_written` | Notes added to annotations or changed (a count: the text of a note is never logged). |
| `problems_reported` | Problems reported with recordings, from the list of recordings or the annotation view. |
| `feedback_views` | Times the feedback on reviewed work was shown, read only or beside a revision. |
| `events` | Events in the log. |
| `bad_lines` | Lines that could not be read (usually the last line after a crash). |
| `electrotag_version` | ElectroTag version. |
| `os` | Operating system. |
| `screen` | Size of the primary screen in pixels (width x height). |
| `device_pixel_ratio` | Pixel ratio of the primary screen (2 on most high-resolution screens). |

### recordings.tsv

One row per annotator, recording and visit. A recording annotated over two
visits (continued from a draft) has two rows, the second with `resumed`
true. A practice recording reviewed against the reference has a second row
with `segment` set to `review` (the time and clicks spent in the review).
Reading the feedback on reviewed work gives a row with `segment` set to
`feedback`. Quiz answers form a row with `recording` set to `quiz`, and training
events that happened outside a recording a row with `segment` set to `training`.
In the training programme, `mode` is each recording's own mode (`guided`,
`practice` or `assessment`), so `order_in_mode` counts guided, practice and
assessment recordings separately.

| Column | Meaning |
|---|---|
| `annotator_id` | The annotator's ID. |
| `visit_id` | The visit (see visits.tsv). |
| `mode` | standard, guided, practice or assessment: the recording's own mode (in the training programme one visit has recordings of several modes). |
| `context_id` | Reference set the work was for (empty for standard annotation): the recording's own, or in logs before schema 1.2.0 the visit's as changed by any context_changed before it. |
| `recording` | Recording ID (path relative to the dataset); 'quiz' for the short-segment quiz. |
| `segment` | recording (a recording opened for annotation), review (a practice recording reviewed against the reference), feedback (the annotator reading the reviews or corrections of their saved work, read only), correction (an expert correcting someone's saved work), replay (a session played back), adjudication (an expert deciding the conflicts between versions), planted (an expert trying a correct-the-marks exercise), tour (the platform tour), snippets (the gallery of artifact snippets), quiz, training (training events outside a recording), or browse (an expert looking for training recordings, in the tables only when asked for). |
| `window_no` | Number of the recording opened within the visit (1, 2, ...). |
| `order` | Position among all of this annotator's rows, in the order they were started (1 = first). |
| `order_in_mode` | The same, counting only rows of the same mode. |
| `started_at` | Local date and time the recording opened, with its UTC offset. |
| `outcome` | finished (Save and Finish; for a review or feedback row, closed), closed_without_saving, or not_finished (the log ended first). |
| `resumed` | True if unfinished work from an earlier visit was restored. |
| `from_browsing` | Annotations the recording opened with that were first made while looking for training recordings (other conditions than study work; empty for none). seconds_per_annotation is then left empty. |
| `recording_duration_s` | Length of the recording in seconds. |
| `n_channels_shown` | Channels shown in the viewer. |
| `wall_s` | Seconds from opening the recording to finishing or closing it. |
| `active_s` | Active seconds (see 'Active time'). |
| `inactive_s` | Seconds while ElectroTag was not the active application. |
| `idle_s` | Seconds without input beyond the idle threshold (wall_s minus active_s and inactive_s). |
| `idle_periods` | Number of idle periods logged. |
| `clicks` | Mouse button presses. |
| `eeg_clicks` | Mouse button presses on the EEG traces. |
| `double_clicks` | Double-clicks. |
| `wheel_turns` | Mouse wheel or trackpad scroll events. |
| `key_presses` | Key presses (not counting held-down repeats or keys typed into text fields). |
| `key_repeats` | Repeats while a key was held down. |
| `shortcuts` | Keyboard shortcuts used. |
| `shortcuts_by_name` | Each shortcut used and how often (JSON). |
| `keys_by_name` | Each key pressed (outside shortcuts and text fields) and how often (JSON). |
| `annotations_created` | Annotations created (by dragging, keys or otherwise). |
| `created_by_drag` | Annotations created by dragging across the EEG. |
| `created_by_keys` | Annotations created with the M, [ and ] keys. |
| `annotations_deleted` | Annotations deleted. |
| `annotations_edited` | Changes of start, end or channels. |
| `annotations_relabelled` | Changes of artifact type. |
| `annotations_merged` | Merges (by the Merge button or automatically when same-type annotations overlapped). |
| `undos` | Undo steps. |
| `redos` | Redo steps. |
| `final_annotations` | Annotations when the recording was saved (or when it was closed). |
| `time_to_first_annotation_s` | Seconds from the viewer being ready to the first annotation. |
| `seconds_per_annotation` | active_s divided by final_annotations (empty when there are none, or when the recording opened with marks made while looking for training recordings). |
| `annotations_per_active_minute` | annotations_created per active minute. |
| `share_seen` | Proportion of the recording's time that was on screen at some point (0 to 1). |
| `share_channels_seen` | Proportion of the channels that were on screen at some point (0 to 1). |
| `screens_viewed` | Number of different views (after scrolling, zooming or scaling settled). |
| `mean_dwell_s` | active_s divided by screens_viewed. |
| `scale_changes` | Changes of the amplitude scale. |
| `pointer_samples` | Pointer positions sampled over the EEG. |
| `pointer_distance_px` | Distance the pointer travelled over the EEG, in screen pixels. |
| `dialogs` | Dialogs shown (questions, channel chooser, type picker and so on). |
| `status_messages` | Messages shown in the status line. |
| `ratings_given` | Confidence ratings from 1 to 5 given to annotations (a mark rated again counts again). |
| `ratings_cleared` | Confidence ratings cleared. |
| `annotations_rated` | Annotations with a confidence rating among final_annotations (empty when the log does not show the ratings of annotations restored at opening). |
| `share_rated` | annotations_rated divided by final_annotations (0 to 1). |
| `confidence_prompts` | Requests for a rating (after D, after a new mark in an every-mark study, or with Rate them before Save and Finish). |
| `confidence_prompts_by_outcome` | How the requests for a rating ended (rated, cleared, cancelled, later, other_input, replaced, deleted, and timeout in older logs) and how often (JSON). |
| `confidence_checks` | Times Save and Finish found marks without a rating in an every-mark study. |
| `confidence_check_choices` | The choices at those checks (rate, save, cancel) and how often (JSON). |
| `notes_written` | Notes added to annotations or changed (a count: the text of a note is never logged). |
| `notes_removed` | Notes removed. |
| `annotations_with_note` | Annotations with a note among final_annotations (empty as for annotations_rated). |
| `problems_reported` | Problems reported with the recording from the annotation view. |
| `set_aside` | True if a problem report set the recording aside as one that cannot be annotated. |
| `reviews_received` | Reviews of the recording shown to the annotator (in the feedback view, or beside a revision). |
| `feedback_items` | Items of feedback shown (reviewed annotations and stretches without one). |
| `feedback_items_opened` | Items of feedback the annotator went to. |
| `guided_steps` | Guided training: steps completed. |
| `guided_attempts` | Guided training: attempts at the steps. |
| `guided_show_me` | Guided training: times the expert's answer was shown. |
| `guided_stars_mean` | Guided training: mean stars per completed step. |
| `guided_seconds_per_step` | Guided training: mean seconds per completed step. |
| `practice_score` | Practice: the score against the reference (event F1 when given). |
| `practice_passed` | Practice: True if the recording reached the reference set's pass mark (empty otherwise). |
| `quiz_items` | Quiz: items answered. |
| `quiz_correct` | Quiz: correct answers. |
| `quiz_proportion_correct` | Quiz: proportion correct. |
| `quiz_mean_response_s` | Quiz: mean seconds from showing a segment to answering. |
| `score` | practice_score if there is one, otherwise quiz_proportion_correct. |
| `corrections_submitted` | Correction: corrections of someone's saved work that the study kept (a press that found the correction kept already does not count again). |
| `correction_changes` | Correction: marks added, removed or changed in those corrections. |
| `adjudication_decisions` | Adjudication: conflicts decided (a decision the study had already does not count again). |
| `adjudication_mean_s` | Adjudication: mean seconds spent on a conflict before deciding it. |
| `replays_watched` | Replay: sessions played back (the replay opened). |
| `replay_watched_s` | Replay: seconds of the replay watched. |
| `stages_skipped` | Training: stages of the training path skipped (stage_skipped). |
| `stages_skipped_names` | Training: the stages skipped, in order (for example tour, snippets). |

## Analysing the tables

The tables are plain tab-separated text in UTF-8 and read directly into R or
Python. Empty cells are missing values (for example seconds per annotation in a
recording without annotations).

In Python:

```python
import pandas as pd

rec = pd.read_csv("recordings.tsv", sep="\t")
done = rec[(rec.segment == "recording") & (rec.outcome == "finished")]
# Seconds per annotation over each annotator's recordings, in the order they did them.
curves = done.pivot_table(index="order", columns="annotator_id", values="seconds_per_annotation")
print(curves.round(1))
```

In R:

```r
rec <- read.delim("recordings.tsv")
done <- subset(rec, segment == "recording" & outcome == "finished" & !is.na(seconds_per_annotation))
# A log-linear learning curve per annotator: does the time per annotation fall with practice?
fit <- lm(log(seconds_per_annotation) ~ log(order) * annotator_id, data = done)
summary(fit)
```

With many annotators a mixed model (for example with `lme4`, annotators as a
random effect) describes the typical curve and how much annotators differ.
Order counts each annotator's rows across visits and modes; use
`order_in_mode` to count, say, only standard annotation. To relate the logs to
the annotations themselves, match the annotator, the recording and the mode
with the recording's `_session.json`.

The events table has one row per event (with `--events`); its `data` column
holds the event's own fields as JSON, which `json.loads` in Python and
`jsonlite::fromJSON` in R read.
