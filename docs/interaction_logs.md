# Interaction logs and activity analysis

ElectroTag can keep a time-stamped record of how each person uses it while they work: the clicks,
keys and shortcuts they use, what the EEG viewer shows them, every change they make to the
annotations, the dialogs they see and answer, and when they pause, go idle or work in another
program. These interaction logs are research data. They make it possible to study the annotation
process itself: how long recordings take, whether annotators get faster as a study goes on, how
much of each recording they look at, how often they undo, and how training changes all of this.

This guide describes what the logs record, where they are kept and how they are laid out, and the
tables and report that `electrotag activity` and the admin area ([admin_area.md](admin_area.md))
make from them. Every kind of event has an entry of its own in the
[interaction log events](interaction_log_events.md), the reference that lists all its fields; each
event named here links to its entry.

<!-- contents: made by scripts/docs_contents.py from the headings; run it after changing them -->
**Contents**

- [Switching logging on and off](#switching-logging-on-and-off)
- [What is never recorded](#what-is-never-recorded)
- [Where the logs are](#where-the-logs-are)
- [File format](#file-format)
- [What the logs record](#what-the-logs-record)
  - [The visit](#the-visit)
  - [Recordings](#recordings)
  - [Drafts](#drafts)
  - [Where recordings come from](#where-recordings-come-from)
  - [Revisions](#revisions)
  - [Problem reports](#problem-reports)
  - [Feedback on saved work](#feedback-on-saved-work)
  - [Own files, the artifact guide and milestones](#own-files-the-artifact-guide-and-milestones)
  - [Mouse, touch and keys](#mouse-touch-and-keys)
  - [What is on screen](#what-is-on-screen)
  - [Pauses, breaks and what has been viewed](#pauses-breaks-and-what-has-been-viewed)
  - [Viewing filters](#viewing-filters)
  - [Viewing tools](#viewing-tools)
  - [The channel chooser and electrode positions](#the-channel-chooser-and-electrode-positions)
  - [The topographic map](#the-topographic-map)
  - [The annotation view's state](#the-annotation-views-state)
  - [Annotations](#annotations)
  - [Confidence and notes](#confidence-and-notes)
  - [Dialogs and status messages](#dialogs-and-status-messages)
  - [Corrections and replays](#corrections-and-replays)
  - [Everyone's marks](#everyones-marks)
  - [Adjudication and the library](#adjudication-and-the-library)
  - [Training](#training)
  - [The admin area](#the-admin-area)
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

The interaction logs are on by default. The study settings control them:

```json
{"settings": {"logging": {"interactions": true, "pointer_hz": 5, "idle_after_s": 30}}}
```

`interactions` switches logging on or off for the whole study. `pointer_hz` is how many times a
second the position of the mouse pointer is recorded while it moves over the EEG (5 by default, and
0 records no pointer positions at all; clicks and keys are always recorded). Before 11 December
2026 the page read 0 as the default, so a study that set 0 still had the pointer recorded five times a
second. `idle_after_s` is how many seconds without any input count as idle (30 by default; see
*Active time* below).

When logging is on, annotators are told so straight after they sign in: "This study records how you
use ElectroTag (times, clicks, keys and what is on screen) for research. The study team can replay a
session from this record, step by step, and an expert's sessions may be shown to trainees when the
expert agrees. It never records what you type, such as notes or passwords. Ask the study team if you
have questions." Annotators must be told about the logs and agree to them under the study's ethics
approval; the study settings guide has a paragraph on this.

## What is never recorded

The logs record most of what a person does, with one firm exception: they never record the
characters typed into text fields. Key presses in a text field are left out, and for a search box or
a name field the log only says that the field was edited. In some places it records how many
characters were typed, or the outcome of what was typed: if the user types a time into Go to time in
the annotation view, the log gives the time the view went to, in seconds, but never what was typed,
and for number boxes, such as the exact start and end of an annotation, it gives the number chosen.
Nothing at all is recorded from password fields.

The text of a note on an annotation is research content, saved with the annotation in the result
files and never in the log: the log says only that a note was added, changed or removed, and how many
characters it has. The note written with a problem report goes to the study team, and the log keeps
only its length. The annotator's display name is not in the logs, since the annotator ID identifies
them within the study, and neither is the computer's name.

Two parts of ElectroTag are not logged at all. The sign-up questionnaire's page records no click,
choice or field; once the answers are saved the log gains one event saying how many questions were
answered, and nothing of the answers, which are research data kept by annotator ID with the study's
records ([file formats](file_formats.md), "The sign-up questionnaire"). The admin area is not logged
either: the log notes only that it was entered and left (*The admin area* below). An expert looking
at a recording for training works under other conditions than in study work, so that is logged apart
from it (*Looking for training recordings* below).

## Where the logs are

One log is kept per visit. Nothing is recorded on the sign-in page: a visit begins only once the
person has signed in, when the page asks the study to open one. The study takes the person from the
account they signed in with, never from the page, gives the visit an ID of its own and writes its
first line; only then does the page start sending events, each batch with the visit's ID, and the
study accepts a batch only from the person whose visit it is. The log ends when the person signs out
or closes the page. If the visit cannot be opened, the person can still work, but that visit has no
log.

The ElectroTag server writes each visit's log into the study's results as the events arrive; a study
on Firebase keeps the events in Firestore, and `electrotag web export` writes the same files:

```
<results folder>/interaction_logs/annotator-<ID>/<YYYYMMDDTHHMMSS>_<mode>.jsonl
```

for example `Annotated_Events/interaction_logs/annotator-A01/20261027T140311_standard.jsonl`. In the
admin area, Results downloads them in the same folders, every log or those of chosen people, kinds of
session, days and recordings ([admin_area.md](admin_area.md), "Results"); a visit counts as each kind
of session of the recordings it opened, whatever the mode in its file name. The analyses of
annotations (agreement, competency) never read these files.

Beside the result files of each saved version of a recording, the study also keeps that version's
share of the logs, `<output basename>_interaction_log.jsonl` (for example
`Annotated_Events/annotator-A01/sub-001/eeg/sub-001_task-rest_eeg_annotator-A01_interaction_log.jsonl`):
the events of every time the annotator had the recording open since the version before it was saved,
from the visits in which that happened, with a header that lists those times and how long each
lasted. It is made from the visits' logs, so the visits' logs remain the complete record;
[file formats](file_formats.md) describes it. `electrotag activity` reads the visits' logs only, so
nothing is counted twice.

## File format

Each log is a [JSON Lines](https://jsonlines.org/) file, with one JSON object per line. Because the
lines are written as they happen, a log survives a crash up to its last event; the last line may then
be cut short, which the analysis reports and skips.

The log begins with a header line, written when the user signs in, that describes the visit as it
began: who signed in, the visit's mode and training programme, ElectroTag's version, the browser,
operating system and screen, a checksum of the study settings, and the logging settings. The header
is never written again, so what the visit does after that is in its events: each recording's own
mode and reference set are in its [`recording_opened`](interaction_log_events.md#recording_opened), and a change to the training programme during
the visit is a [`context_changed`](interaction_log_events.md#context_changed). The [header's entry](interaction_log_events.md#the-header) lists
its fields, and says how logs written by earlier versions of ElectroTag differ (the header's
`schema_version` says which version wrote a log; `electrotag activity` reads them all).

Every following line is one event: a JSON object whose `type` names the kind of event, with the
fields every event has and the event's own fields beside them. For example, a key press while a
recording is open:

```json
{"seq": 42, "t": 83.412, "wall": "2026-12-01T10:15:02.118+00:00", "type": "key", "recording": "sub-001/eeg/sub-001_task-rest_eeg.vhdr", "window_no": 1, "key": "1", "modifiers": [], "widget": "canvas", "auto_repeat": false}
```

The fields every event has are its number within the visit (`seq`), the seconds since the visit
started (`t`, on a clock that changes to the computer's clock do not affect), the local date and time
(`wall`) and its kind (`type`); while a view of the EEG is open, every event also gives the recording
(`recording`) and the number of that view within the visit (`window_no`). The study keeps no event
larger than 16 KB, and a larger one is left out of the log.

## What the logs record

The events below follow a visit from its start to its end, then the annotation view and the
expert area, and finally the training programme. Each event's name links to its entry, which lists
every field it carries.

### The visit

When the visit first starts, the first event is [`visit_started`](interaction_log_events.md#visit_started), with `t` 0. It has no fields of
its own, as what the visit is for is already in the header. To describe changes to what the header
gives about the training programme, there is a [`context_changed`](interaction_log_events.md#context_changed) event. It gives the `programme`
and `reference_set` as the header would now give them, the two as they were before (`previous`), the
`change` (`programme_completed`, `joined_programme`, `left_programme` or `reference_set_changed`) and
its `source`: `admin` when the study logs a change made by an administrator at the moment it is
made, or `page` when the user's page learns of it, on the training path or on coming back to their
recordings. The same change can therefore be recorded twice.

There is also a [`questionnaire_answered`](interaction_log_events.md#questionnaire_answered) event, which gives `n_answered`, how many questions the
user answered ("Prefer not to say" counts), but nothing of the answers themselves. It is only
recorded when the user saves the questionnaire: when they first see it at sign-in, or when they
change their answers from the home page.

When the visit ends, its last line is [`log_closed`](interaction_log_events.md#log_closed), written by the study, with the `reason`:
`sign_out`, `page_closed`, or `browsing_left` for an expert who was looking for training recordings.
The page sends any events that have not been sent yet along with the request to close, so they appear
before [`log_closed`](interaction_log_events.md#log_closed). If a visit stopped without closing, because of a crash or a lost connection,
there is no [`log_closed`](interaction_log_events.md#log_closed).

Two events record problems with ElectroTag itself. An [`error`](interaction_log_events.md#error) is an unexpected error on the page,
a fault in ElectroTag rather than anything the user did: it gives the `kind` (`error`, or
`unhandled_rejection` for a failure that nothing caught), the error's `name` and `message`, and the
place in ElectroTag's code where it happened, and at most 20 are logged in a visit. A
[`log_problem`](interaction_log_events.md#log_problem) means the log missed something: it gives how many events never reached the study, and
why (`study_unreachable` when more than 5000 events waited while the study could not be reached and
the oldest were dropped, or `not_sent` when the last events could not be sent as the page closed or
the user signed out). Events lost as a visit ends are kept in the browser and logged at the start of
the user's next visit in the same browser, with `lost_in` naming the visit they belonged to.

### Recordings

There are a number of events that describe the recordings opened, the EEG data files of the study.
The first of these is [`recording_loading`](interaction_log_events.md#recording_loading), logged once the study has recognised the file the user
opened, with the `recording_id`, how the file was recognised (`match`), its name and its size. Once
the recording is on the screen, the log records [`recording_opened`](interaction_log_events.md#recording_opened), which has a large number of
fields. Generally speaking, these describe what the user sees (how many channels are shown, which
filters are applied, whether the overlay or the value under the pointer is on, the size of the
window and the user's display comfort settings), the recording itself (its length, sampling rate and
format), where the work stands (`resumed` when an unfinished draft was continued, how many
annotations came back with it, and the time worked on it before) and what kind of view it is
(`segment`, for any view other than annotating, such as the feedback on reviewed work or an
adjudication). It is followed at once by [`viewer_ready`](interaction_log_events.md#viewer_ready), when the viewer is on the screen and the
clock starts.

When a recording opens with annotations already in it, as after a restored draft, in a revision or
in a correction, [`annotations_snapshot`](interaction_log_events.md#annotations_snapshot) lists them straight after [`recording_opened`](interaction_log_events.md#recording_opened), so that a
replay of the session starts from them. Where `annotations_restored` in [`recording_opened`](interaction_log_events.md#recording_opened) is only
a count, the snapshot lists the annotations themselves. A long list is split over several events, at
most 60 annotations to an event, to keep each one within the study's size limit; a part whose
annotations each name many channels can still pass that limit, and is then left out of the log.

While the user works, an [`autosave`](interaction_log_events.md#autosave) is logged each time a draft is sent to the study. When they
press Save and Finish and the study has the save, the log records [`recording_finished`](interaction_log_events.md#recording_finished), giving the
final details of the session: the version saved (`attempt`), the number of annotations and how many
of each type, the time worked, the share of the recording that was on the screen, and the time
paused and number of pauses. Two clocks are worth telling apart here. `elapsed_s` is the time worked
on the recording, which stops while the clock is paused and carries on from an unfinished draft, so
it includes earlier visits' work on the same recording. `paused_s` is time stopped, and covers only
the pauses of this opening of the recording.

If the user closes the recording without Save and Finish, the log records [`closed_without_saving`](interaction_log_events.md#closed_without_saving),
with the number of annotations and whether the draft was `kept` (Close and finish later) or deleted
(Discard and close). If a recording's files could not be read, it is recorded as [`load_failed`](interaction_log_events.md#load_failed),
with the error's message.

### Drafts

Certain events relate specifically to drafts. When a draft is offered for restoring and the user
chooses Start afresh (or Start again from the saved version, in a revision), the log records
[`draft_discarded`](interaction_log_events.md#draft_discarded), with the number of annotations and the time worked in the draft that was set
aside. The work set aside stays in the browser tab, and if the user brings it back from the
Annotations tab, the log records [`annotations_reset`](interaction_log_events.md#annotations_reset) for the annotations themselves, followed by
[`discarded_work_restored`](interaction_log_events.md#discarded_work_restored), with the number of annotations they replaced.

There are also events for problems with sending drafts: [`draft_not_sent`](interaction_log_events.md#draft_not_sent), logged once when drafts
stop reaching the study, with `online`, whether the browser believed it was connected, and
[`draft_sent_again`](interaction_log_events.md#draft_sent_again) when a draft reaches the study again. The draft is kept in the browser in the
meantime.

### Where recordings come from

A user can open a recording by choosing its file, from their recordings folder, from a link, or from
a copy kept on their device, and each way has events of its own. None of them ever records the name
of a file or folder, or a link.

When the user links their recordings folder with the site, or uses it, the log records
[`recordings_folder`](interaction_log_events.md#recordings_folder) with an `action`. A folder can be `chosen` or `forgotten`, a recording can be
`found` in it or `missing` from it, and a folder kept from an earlier visit that is no longer there is
`gone`. The browser's answer when asked again, `allowed` or `refused`, needs a word of explanation.
Chrome and Edge keep the folder between visits (`mode` `kept`), but not the permission to read it, so
on a later visit the page offers Open it from my recordings folder, which makes the browser ask
whether ElectroTag may read the folder again. The log records `allowed` when the browser then allows
it, and `refused` when it does not, because the user declined or closed the question or because the
browser did not ask. Nothing is recorded if the user chooses the file instead, and the question never
comes up in Safari and Firefox, where the folder is chosen afresh on each visit (`mode` `visit`).

A recording opened from a link records [`link_fetched`](interaction_log_events.md#link_fetched), with the service it came from and the size
of the files; a link that could not be opened records [`link_failed`](interaction_log_events.md#link_failed), with why, and the next step
the page offered then is [`link_fallback`](interaction_log_events.md#link_fallback). When the user keeps recordings on their device, the log
records [`device_kept`](interaction_log_events.md#device_kept) for each copy kept and [`device_opened`](interaction_log_events.md#device_opened) each time one is opened from it, with
the number and size of the files; [`device_persist`](interaction_log_events.md#device_persist) gives the browser's answer when asked to keep the
copies for good, [`device_full`](interaction_log_events.md#device_full) and [`device_keep_failed`](interaction_log_events.md#device_keep_failed) record a copy that could not be kept, and
[`device_removed`](interaction_log_events.md#device_removed) records copies removed, with why.

### Revisions

As annotators may open recordings that they have already finished and submit them again as new
versions (docs/using.md, "History and revisions"), there are a number of events associated with
this. A revision opens as normal with [`recording_opened`](interaction_log_events.md#recording_opened), but this is followed by
[`revision_started`](interaction_log_events.md#revision_started), which reports the `version` that a submission will save, the version opened
(`revises`) and when it was saved, the number of annotations it starts with, and `resumed` when a
draft of the revision was continued.

When the user submits the revision, it ends with [`recording_finished`](interaction_log_events.md#recording_finished) as usual, followed by
[`revision_submitted`](interaction_log_events.md#revision_submitted), which includes the number of annotations, whether they differ from the
version revised (`changed`) and the time spent revising. If the user leaves without making changes,
the log records [`revision_left`](interaction_log_events.md#revision_left). If the user submits a revision and, because of an error, receives
no answer from the study, then presses Submit again, the study refuses the second press because it
already holds a newer version: almost certainly the first submission. The page then tells the user
that their revision was probably saved and points them to their history to check, and the log
records [`revision_answer_lost`](interaction_log_events.md#revision_answer_lost) in place of [`revision_submitted`](interaction_log_events.md#revision_submitted).

### Problem reports

Annotators can report a problem with a recording to the study team (docs/using.md, "When a recording
cannot be annotated"). The log records this as [`problem_reported`](interaction_log_events.md#problem_reported), with the `recording_id`, the
`reason` chosen, where it was sent from, and the `outcome`: `noted` to carry on, or `unusable` to set
the recording aside. The note written with the report goes to the study team and is never logged,
apart from its length. A recording set aside closes at once, its draft kept in the browser, and
counts as finished for the annotator's progress until the study team gives it back. A report that did
not reach the study is recorded as [`problem_report_failed`](interaction_log_events.md#problem_report_failed).

### Feedback on saved work

Two kinds of feedback reach an annotator about a recording they saved, and each has its own events.
A review (docs/using.md, "Reviews of your work") is a lead annotator's verdict on each annotation
(Agree, Caveat or Comment, sometimes with a note), and it leaves the saved work as it was. When the
user views the reviews of their own work, the log records [`feedback_shown`](interaction_log_events.md#feedback_shown), with the number of
reviews and items, and whether it is read only (`kind` `feedback`) or beside a revision
(`annotate`). While they look through it, each item they go to is a [`feedback_item_jumped`](interaction_log_events.md#feedback_item_jumped), and
when they close it the log records [`feedback_closed`](interaction_log_events.md#feedback_closed), with where they went (`home` or
`revision`).

A correction (docs/using.md, "Corrections of your work") is an expert's new version of the work, with
a reason for each change. When the user opens it, the log records [`correction_feedback_shown`](interaction_log_events.md#correction_feedback_shown), with
the number of changes and its `standing`: `single`, or `adjudicated` when several experts corrected
the same version and their corrections were settled. Each change they go to is a
[`correction_feedback_item_jumped`](interaction_log_events.md#correction_feedback_item_jumped), and opening Where the experts disagreed records
[`correction_outcome_opened`](interaction_log_events.md#correction_outcome_opened); the ? key records [`key_sheet_shown`](interaction_log_events.md#key_sheet_shown). Neither kind of feedback is part
of the training programme, whose review after a practice recording is described under *Training*.

Several views list items beside the EEG in this way: the feedback on reviewed work, a correction of
the user's work, the review after a practice recording, and the result of a Correct the marks
exercise. Each time the user goes to one of them, by choosing it in the list or with N and P, the view
logs an event ending in `_item_jumped` (or [`planted_review_item`](interaction_log_events.md#planted_review_item)): the EEG moved to that item, and
nothing was changed. N on the last item, or P on the first, logs that item again.

### Own files, the artifact guide and milestones

Certain user behaviours have their own events. When a user downloads their own saved files of a
recording, from the Saved dialog or their History, the log records it as [`own_results_downloaded`](interaction_log_events.md#own_results_downloaded),
with the version, the number of files, and whether they came as a zip or as files.

When a user opens the artifact reference guide, the log records [`guide_opened`](interaction_log_events.md#guide_opened) with where they
viewed it (`where`: `panel` for the annotation view's Guide tab, `tab` when it was opened in a new
tab, or `page` for the guide shown as a page of its own) and the type it opened at (`label`), or null
if it did not open at a particular type. A search within the guide is a [`guide_search`](interaction_log_events.md#guide_search), which
records the number of characters typed, but never the characters themselves, and the number of
matches. Pressing the Print button, which only the guide's own page has, records [`guide_printed`](interaction_log_events.md#guide_printed);
this shows that printing was asked for, not that anything was printed.

When the study's game elements are on, [`milestone_reached`](interaction_log_events.md#milestone_reached) records each milestone that a Save and
Finish reached, such as `recordings-10` or `streak-3`, once, just after that save. The choices the
user makes about the game elements are recorded too: [`goal_set`](interaction_log_events.md#goal_set) for their weekly goal (or null when
they removed it) and [`leaderboard_visibility`](interaction_log_events.md#leaderboard_visibility) for whether they appear on the leaderboard. A study
looking at the effect of game elements can find in these events when each annotator saw a milestone.

### Mouse, touch and keys

Simple actions made with the mouse, a finger, a stylus or the keys are all recorded. A press is a
[`mouse_press`](interaction_log_events.md#mouse_press) and its release a [`mouse_release`](interaction_log_events.md#mouse_release), and a [`double_click`](interaction_log_events.md#double_click) is recorded too. Each gives
the `pointer` used (`mouse`, `touch` for a finger, or `pen` for a stylus such as the Apple Pencil), the
`button` and the keys held (`modifiers`), the kind of control pressed (`widget`, such as a button, a
field, a menu item or the EEG's canvas) with its name and text where it has them, the page
(`top_window`), and the position in the window (`x` and `y`); for a row of a list it gives the row
and its text.

Over the EEG the same events also report the `area` (`eeg`, `channel_names` or `axes`), the time
under the pointer in seconds (`eeg_t`) and the channel under it (`eeg_channel`). A release after a
press on the EEG gives `drag_px`, the distance in pixels from where it was pressed. On the overview
bar, the thin strip under the EEG that stands for the whole recording from start to end (with each
annotation in its type's colour, the parts not yet viewed, and the stretch on the screen in an
outlined box), the events give `area` `overview` and `overview_t`, the time under the pointer.

A [`wheel`](interaction_log_events.md#wheel) event records a turn of the mouse wheel or a trackpad's scroll, with its movement, the
keys held and, on the EEG, the time and channel under the pointer. On the EEG viewer the wheel
changes the amplitude, Shift with the wheel (or a sideways movement on a trackpad) moves along time,
Ctrl or ⌘ with it increases or decreases the time shown, and Alt scrolls through the channels. The
[`view`](interaction_log_events.md#view) event that follows says what changed.

When a user presses a key, a [`key`](interaction_log_events.md#key) event is recorded, with the key, the keys held with it, the kind
of control that had the focus, and `auto_repeat` when a key held down repeats; keys pressed on their
own, such as Shift, are left out. If the key is a shortcut, a [`shortcut`](interaction_log_events.md#shortcut) event follows, with the key
and the action it triggered: pressing 3 to choose the third type in the annotation view, for example,
gives `Type 3:` and the type's name. When the user changes a field, the log records
[`field_edited`](interaction_log_events.md#field_edited), with the kind of field, its name, its placeholder and the title of the dialog or
page it is in, and for a number box, a tick box, a radio button or a drop-down list the value chosen.
The content of a text field is never recorded.

While the pointer moves over the EEG, a [`pointer`](interaction_log_events.md#pointer) event records where it is (the time and channel
under it, and the distance travelled since the previous record), at most `pointer_hz` times a second.
A record is taken only while the pointer moves: a pointer that stays still records nothing, even
while the EEG scrolls under it. Presses, releases, double clicks and the wheel give the place on the
EEG each time they happen, whatever `pointer_hz` is. The value under the pointer (V) is a different
thing: a readout on the screen of the voltage under the pointer, whose values are never logged.

### What is on screen

Two kinds of event describe the EEG on the screen. A [`view`](interaction_log_events.md#view) says where the window onto the
recording is: the stretch of time shown (`t_start` and `duration`), the channels shown (`ch_start`,
`n_channels`, `first_channel` and `last_channel`), the amplitude scale (`scale_factor`, 1 at the
start) and whether the overlay is on (`butterfly`). These change continuously while the user scrolls
or zooms, so a [`view`](interaction_log_events.md#view) is written only once they have settled for a quarter of a second, and each
time it gives all of them, so that any one [`view`](interaction_log_events.md#view) says exactly what was on the screen. It also gives
its `cause`, what moved the view: a key, the wheel, two fingers, the toolbar, the overview bar, Go to
time, Show all and so on (the entry lists them all). If only some channels are shown, `ch_start` and
`n_channels` count the channels shown, and the event adds `channels_shown` and `montage_rows`, which
say which channels of the montage are on the screen.

A [`state`](interaction_log_events.md#state) event records a setting changed by one action: a filter, the overlay, one channel shown
alone, the side panel, or the type, channels or scope chosen for the next mark. It is written at once,
holds only what changed, and says what caused it (`via`). A setting that changes what is on the
screen can appear in both: switching the overlay gives a [`state`](interaction_log_events.md#state) with `overlay` and then a [`view`](interaction_log_events.md#view)
with `butterfly`, and showing some channels a [`state`](interaction_log_events.md#state) with `shown_channels` and then a [`view`](interaction_log_events.md#view) with
`channels_shown`. An action that moves the view, such as Go to time or Show all, has an event of its
own for what was asked, and the [`view`](interaction_log_events.md#view) after it says where it went.

Other events report whether the user is at the screen. [`window_activated`](interaction_log_events.md#window_activated) and
[`window_deactivated`](interaction_log_events.md#window_deactivated) record the page gaining or losing the focus, as when the user goes to another
program and back, and [`app_state`](interaction_log_events.md#app_state) records the page being `hidden` (another tab in front, the window
minimised) or `active` again. [`idle_start`](interaction_log_events.md#idle_start) records that there has been no input for `idle_after_s`
seconds, with when the last input was, and [`idle_end`](interaction_log_events.md#idle_end) the first input after it, with how long the
user was idle.

### Pauses, breaks and what has been viewed

When the clock of a recording stops, the log records a [`pause`](interaction_log_events.md#pause) with its `reason`: `button` or `key`
if the user paused it themselves, `idle` if they went a number of minutes without any input (3 by
default, set in the study settings), `hidden` if the page was out of sight for more than ten seconds,
or `break` when they chose Take a break. It also reports the time worked so far, `elapsed_s`, which
the pause leaves as it is. Certain fields belong to particular kinds of pause. For `idle`, `idle_s`
is the seconds since the last input: the study's idle minutes still count as work, but anything
beyond them does not, since the pause starts when those minutes ran out. For `hidden`, `hidden_s` is
the seconds since the page was hidden, none of which count as work.

When the user returns to work after a pause, a [`resume`](interaction_log_events.md#resume) event is recorded, which repeats the
pause's reason and gives how long that pause lasted (`paused_s`) and how it was ended (`via`: `button`
or `key`, or `save` or `close` when Save and Finish or Close ended it). It also gives
`counts_as_break`, which is true if the pause came from Take a break or lasted five minutes or more.
When the user is reminded to take a break, a [`break_reminder`](interaction_log_events.md#break_reminder) event is recorded, with the time worked
since the last break and the study's interval between breaks, and the user's answer is recorded as
[`break_reminder_closed`](interaction_log_events.md#break_reminder_closed), with `choice` `take_break`, `remind_later`, or `paused` when the user paused
and this put the reminder away.

The log also reports what has been viewed of the recording. [`next_unviewed`](interaction_log_events.md#next_unviewed) records the use of Next
part not yet viewed, with the stretch shown, the number of stretches left, and `partly_viewed`, which
is true when that stretch had been on the screen only while some good channels were hidden. Before
the user is allowed to Save and Finish, the log may record [`coverage_check`](interaction_log_events.md#coverage_check), when parts of the
recording have not been on the screen: it gives the share viewed, the number of stretches not viewed
(and of those seen only with some channels hidden), their length, and the user's `choice`: `save` to
save anyway, `goto` to go to the first stretch not yet viewed, or `cancel` to carry on working.
Another check before Save and Finish is [`uncertain_check`](interaction_log_events.md#uncertain_check), when annotations are still of the type
Uncertain, with how many there are and the user's `choice` in the same way.

### Viewing filters

When the user changes the viewing filters, this is reported as a [`state`](interaction_log_events.md#state) event with `filters`, which
gives every filter now in force (`highpass_hz`, `notch_hz` and `notch_harmonics`, null for a filter
that is off, and `method`), and `via`. The toolbar's No high-pass and No notch buttons add `filter`
(`highpass` or `notch`) and `applied`, which is false when the press showed the EEG without that
filter and true when it brought the filter back. A change in the side panel's viewing options is
recorded too, as the same [`state`](interaction_log_events.md#state) event, but without `filter` or `applied`: one change there can
switch a filter on or off, or only alter the notch frequency or its harmonics, so what changed is
found by comparing `filters` with those of the event before (or with `filter_settings` in
[`recording_opened`](interaction_log_events.md#recording_opened)). An event with `filter` therefore came from the toolbar, and one without came
from the side panel. A click on an option in the side panel is not noted as an input, so its `via` is
often `unknown`; the [`mouse_press`](interaction_log_events.md#mouse_press) just before it names the option clicked.

### Viewing tools

The user can switch the overlay on or off (Overlay in the toolbar, or O), which is reported as a
[`state`](interaction_log_events.md#state) event with `overlay` (true or false) and `via` (`key` or `button`). The overlay draws every
channel on the screen on one shared axis, as a butterfly plot, so that an artifact that reaches many
channels at once, such as a blink, stands out as a dark band; only the display changes, and new
annotations made in it apply to the whole montage. This overlay of channels is a different thing
from everyone's marks in the expert area (*Everyone's marks* below), which lays several people's
annotations over one recording.

If the user shows one channel alone, this is also a [`state`](interaction_log_events.md#state) event, with `isolated_channel` set to
the channel's name, or to null when all the channels are shown again. One channel alone is part of
the overlay, and switches the overlay on first. Its `via` is `key`, `button` or `menu`, or `view` when
the user moved the channels on the screen and this took the channel shown alone with it. If only some
channels are shown, a [`state`](interaction_log_events.md#state) event records `shown_channels`, their names, or null when all the
channels are shown again, with the number shown and `via` (`key`, `button`, `menu`, `dialog`, or
`coverage_check` when Go to the first part in the check before Save and Finish showed them all).

The value under the pointer, switched on or off with V or its button, is a [`state`](interaction_log_events.md#state) event with
`value_readout` (true or false) and `via`; the values it shows are never logged. Other display changes
the user makes are recorded in the same way. Widening, narrowing or hiding the side panel is a
[`state`](interaction_log_events.md#state) event with `side_panel`, giving its width in pixels, whether it is `hidden`, and `via`:
`drag` if its edge was dragged, `key` if the arrow keys on the edge were used, `reset` if the user
double clicked to return it to its usual width, or `button` for the button that hides or shows it.
Changing the panel's width does not change what is shown: the EEG keeps the same stretch of time, the
same channels and the same scale, drawn wider or narrower, so no [`view`](interaction_log_events.md#view) follows. The colouring of
the channels and the user's display comfort settings are also [`state`](interaction_log_events.md#state) events, with
`channel_colours` and `comfort`.

When the user uses Go to time, a [`go_to_time`](interaction_log_events.md#go_to_time) event is recorded, with `valid` (false if what was
typed could not be read as a time, and the request was refused), `t_s` (the time the view went to, in
seconds), `clamped` (true if the time typed lay beyond the recording and its start or end was used
instead) and `via` (`key` for G, `button` for the touch button). If the user selects Show all, a
[`show_all`](interaction_log_events.md#show_all) event is recorded with `on` true when the whole recording appeared on the screen, and
false when the view went back to where it was. With `on` true it also gives `duration_s`, the seconds
shown: this is the length of the recording, except in a task on a part of a recording, where Show all
shows that part with a second either side. A view opened this way never counts as viewed.

### The channel chooser and electrode positions

The user may choose channels on a map of the electrodes in the channel chooser, and there are
specific events for this. Switching between the list and the map is a [`channel_chooser_view`](interaction_log_events.md#channel_chooser_view), and
each change made on the map is a [`channel_map`](interaction_log_events.md#channel_map) event, with the `action` (`toggle` for a click or
tap on one electrode, with its name and whether it is now chosen; `box` for a box dragged with the
mouse or the Pencil; `all`, `none` and `invert` for the buttons; and `zoom`), the number of channels
whose choice changed, and the number chosen. A box or a button names no channels, only their number;
the channels finally chosen when the user presses OK are in the [`state`](interaction_log_events.md#state) event with
`selected_channels`, or the [`annotation_channels_changed`](interaction_log_events.md#annotation_channels_changed) event, that follows.

Once per recording opened, the log reports how the map places the electrodes, as
[`electrode_positions`](interaction_log_events.md#electrode_positions). It gives the `source` (`file` for the recording's own electrodes.tsv,
`standard` for the standard positions of the channels' names, or `order` for rings in the order of the
channels) and where the recording was opened from (`chosen`, `link`, `folder`, `device` or `other`).
If the positions come from a file, it also gives the number of channels placed and the coordinate
system its coordsystem.json names. It names neither the file nor where it came from. When a
recording is kept on the device, [`device_kept`](interaction_log_events.md#device_kept) says whether its electrode files were kept with it.

### The topographic map

Information is also recorded about the topographic map. Once per recording opened, when the study
shows the map, [`topomap_available`](interaction_log_events.md#topomap_available) says whether the recording has a map that can be drawn
(`shown`), where the electrode positions come from (`file`, `standard` or `none`), whether they were
given when the recording was added to the study (`registered`), and how many channels it places. If
the study has turned the map off, this event is not sent.

When the user interacts with the map, a [`topomap`](interaction_log_events.md#topomap) event records what is done with it, by `action`.
`show` is recorded each time the map shows something new, with `what` it shows: `moment` for the time
cursor, with its time, or `mean` or `rms` over a mark, with the mark, its start and the stretch the
map is worked out over (at most the mark's first 30 seconds). `open` and `close` record the map
unfolded or folded away with its heading, the line Topographic map at the top of its section. While
it is folded the map shows nothing and records no `show`, and whether it starts folded is not
recorded. `measure` records a change of Over a mark, the setting for what the map shows over a mark
from then on (`mean` or `rms`); it is recorded even while the map shows the time cursor, so the new
choice first appears in the `what` of the next `show` over a mark. `signal` records the filters and
reference chosen for the map, `scale` the new limit of its colour scale, and `channel` a click on an
electrode. Beside the panel of a review, a correction, a replay, an adjudication or everyone's marks,
the map is a tab of its own, Map, with no heading: there it records no `open` or `close`, and its
`show` events are recorded whichever tab is in front.

### The annotation view's state

The log reports the settings of the annotation tools, though it only records them as and when they
change. A [`state`](interaction_log_events.md#state) event gives the item that has changed: `current_label` (the type chosen for the
next mark), `scope` (the whole montage or chosen channels), `selected_channels`, `drawing_enabled`, or
`mark_start_s` (the start of a mark begun with M). The annotation selected is a [`selection`](interaction_log_events.md#selection) event,
with its ID and type and the number selected. These always carry `via`. A drag down the channel names
gives just one [`state`](interaction_log_events.md#state) event, with the channels chosen when the drag ends (its `via` is
`channel_names_drag`). If the user selects Clear channel selection, it is recorded as
[`channel_selection_cleared`](interaction_log_events.md#channel_selection_cleared), with the number cleared and `via` (`key` for X, `button` or `menu`).
The toolbar's time scale and amplitude buttons change the view as the keys do, and the [`view`](interaction_log_events.md#view) event
that follows reports the change.

`via` says which input caused a change, when one happened in the three seconds before it: a drag,
click or double click on the EEG (`eeg_drag`, `eeg_click`, `eeg_double_click`, and on a touch screen
`eeg_double_tap` and `eeg_long_press`), a shortcut (`shortcut:` and its action), another key (`key:`
and the key), a button, a menu item or a row of a list (`button:`, `menu:` or `list:` and its text),
a dialog (`dialog:` and its title), or `unknown`. Some events give `via` values of their own, such as
`key` and `button`, as described above.

If the user marks a channel as bad for the whole recording, or good again, it is reported as
[`channel_bad`](interaction_log_events.md#channel_bad), with the channel, whether it is now `bad`, the number marked bad afterwards, and
`via` (the menu or the chooser, or `undo` and `redo` when Undo or Redo changed it). It carries only
channel names, since nothing is typed. The channels marked bad when the recording is saved are
written into its annotations file ([file formats](file_formats.md)).

### Annotations

There are a number of events for the annotations themselves. The most basic of these are
[`annotation_created`](interaction_log_events.md#annotation_created), [`annotation_deleted`](interaction_log_events.md#annotation_deleted), [`annotation_edited`](interaction_log_events.md#annotation_edited) (a change of start or end),
[`annotation_channels_changed`](interaction_log_events.md#annotation_channels_changed) and [`annotation_relabelled`](interaction_log_events.md#annotation_relabelled). All of these carry `annotations`, each
with its ID, type (`label`), start and end in seconds, channels (none for the whole montage) and
their number, confidence (null when none was given) and `note_length`, the number of characters in its
note (0 for none). They also carry `before` (the previous state, for changes), a `description` of the
change, the number of annotations afterwards (`n_total`) and `via`. If a new annotation is merged
automatically with an overlapping one of the same type, the event also includes `auto_merged` and
`merged_away`. [`undo`](interaction_log_events.md#undo), [`redo`](interaction_log_events.md#redo), [`annotations_merged`](interaction_log_events.md#annotations_merged) (the Merge button) and [`annotations_reset`](interaction_log_events.md#annotations_reset)
(the whole set replaced at once) carry the annotations `added`, `removed` and `changed`.

### Confidence and notes

Annotators can rate the annotations they make with their confidence in them, and the log has a
number of events which record this. The first of these is [`confidence_set`](interaction_log_events.md#confidence_set), when a user gives an
annotation a rating from 1 to 5 or clears it (with D and a digit, the menu, or the numbers below the
Annotations list). It carries the annotations, each with its new rating or null and the rating
`before`, as well as `description`, `n_total` and `via` (for example `shortcut:Confidence 3` for D
then 3).

When a request for a rating ends, a [`confidence_prompt`](interaction_log_events.md#confidence_prompt) event is recorded, which states how the
request was opened (`trigger`: `key` for D, `new_mark` after a new mark in a study that asks for a
rating after every mark, or `rate_them` when stepping through the unrated marks before Save and
Finish) and how it ended (`outcome`: `rated`, `cleared`, `cancelled`, `later`, `other_input` when
another key was pressed, `replaced` by a newer request, or `deleted` when the annotation went). It
also gives the number of annotations and, when rated, the rating. In a study that asks after every
mark, the log records [`confidence_check`](interaction_log_events.md#confidence_check) before the user is able to Save and Finish with marks still
unrated, with how many there are and the user's `choice` (`rate`, `save` or `cancel`).

When a note is added, changed or removed, this is reported as [`note_set`](interaction_log_events.md#note_set), with the annotations, each
with the `change` (`added`, `changed` or `removed`) and the length of the note before and after. The
note's text is never logged. If the user edits an annotation's note and its times together, in Edit
times…, [`annotation_edited`](interaction_log_events.md#annotation_edited) is reported first, followed by [`note_set`](interaction_log_events.md#note_set).

### Dialogs and status messages

A dialog is a box that opens over the page and waits for an answer: for example Parts not yet viewed,
when the user presses Save and Finish before the whole recording has been on the screen (with Keep
annotating, Save anyway and Go to the first part), Restore unfinished work?, when a recording with a
kept draft is opened, a yes-or-no question such as Delete your unfinished work?, or the type picker.
When the user sees a dialog, it is recorded as [`dialog_shown`](interaction_log_events.md#dialog_shown), with its kind (`dialog`, such as
`coverage-check` or `picker-dialog`, or `message` for a plain question or message), its `title`, the
`buttons` offered and, for some dialogs, `text`. For a yes-or-no question `text` is the question as
shown; for a few other dialogs it is a short summary written for the log rather than the words on the
screen (for Parts not yet viewed, for example, "2 unviewed parts, 34 s"). When the dialog closes, the
log records [`dialog_closed`](interaction_log_events.md#dialog_closed), with the `button` pressed (null after Esc, a click outside the dialog or
a choice made inside it) and the `result`, the answer it gave, such as `save`, `goto`, `restore`, or the
type chosen in the type picker. Nothing typed into a dialog is recorded, and the channels chosen in
the channel chooser appear in the events that follow it.

A [`status_message`](interaction_log_events.md#status_message) records, in full, each message shown in the status line: the line of short
messages at the bottom of the annotation view, and of the views built on it (corrections, feedback,
replays, adjudication and everyone's marks). For example, choosing a type with its number key before
drawing shows "Next: Eye-blink-artifact. Drag across the EEG, or press M at the start and again at the
end." The messages are ElectroTag's own wording, filled in with what the log records elsewhere (types,
channel names, counts) or with an error's message; none repeats anything typed, and a message about a
note gives only its length.

### Corrections and replays

When an expert reviews someone else's saved work to make corrections (docs/admin_area.md, "Correcting
saved work"), the work is logged in the expert's own log. It begins with [`correction_started`](interaction_log_events.md#correction_started) in
place of [`recording_opened`](interaction_log_events.md#recording_opened), giving whose work it is, the recording, the version corrected
(`attempt`) and its number of annotations, and `resumed` if work kept in the browser is being
continued. This is followed by [`annotations_snapshot`](interaction_log_events.md#annotations_snapshot), which gives the marks the recording opens
with. The changes the expert makes are logged in the same way as any annotating. If the expert gives a
reason for a change, it is reported as [`correction_reason_set`](interaction_log_events.md#correction_reason_set), with the mark, the kind of change,
the reason and the length of any note (never the note's text).

The expert can also show or hide the original, the dashed outlines of the saved version (L, or Hide
the original), which is reported as a [`state`](interaction_log_events.md#state) event with `original_layer`. The outlines only keep in
sight where the annotator's marks were, so that a mark removed or moved stays visible; the marks being
corrected stay on the screen either way, and the list of changes shows every difference whatever is
shown. The view opens with the outlines shown and does not log that, so a correction with no such
event had them shown throughout. When the expert leaves the correction view, this part of the log
ends with either [`correction_submitted`](interaction_log_events.md#correction_submitted), with the number of marks added, removed and changed, or
[`correction_left`](interaction_log_events.md#correction_left) if they leave without submitting, with whether their work is kept in the browser.
The ? key of the correction view records [`key_sheet_shown`](interaction_log_events.md#key_sheet_shown).

If a user watches a replay of a session (docs/admin_area.md, "Replaying a session"), it is logged in
the watcher's log as [`replay_opened`](interaction_log_events.md#replay_opened), with whose session it is, the recording, the number of
segments and events replayed, and the saved version it ends with. The controls the watcher uses during
the replay are all logged as [`replay_control`](interaction_log_events.md#replay_control), such as `play`, `pause`, `speed` or `next_event`, and
at the end of the replay whether it matched the saved version. When they close the replay, the log
reports [`replay_closed`](interaction_log_events.md#replay_closed), with the seconds watched; the replayed annotations are only shown, never
logged as the watcher's.

### Everyone's marks

Experts and administrators can view everyone's marks on one recording, laid over it in lanes and a
crowd (docs/admin_area.md, "Everyone's marks on one recording"). When they do this, it is logged in
their own log as [`overlay_opened`](interaction_log_events.md#overlay_opened), with the recording, the number of people with saved work on it,
the lanes, whether the people are shown anonymously, and how long the marks took to load. While they
are viewing it, the log records [`overlay_lane`](interaction_log_events.md#overlay_lane) when someone is given a lane of their own or taken out
of it, [`overlay_filter`](interaction_log_events.md#overlay_filter) when the crowd is filtered (with the kind of filter, whether it is on, and the
number left in the crowd), [`overlay_disagreement`](interaction_log_events.md#overlay_disagreement) for each disagreement they go to, and
[`overlay_downloaded`](interaction_log_events.md#overlay_downloaded) and [`overlay_closed`](interaction_log_events.md#overlay_closed). Its ? key records [`key_sheet_shown`](interaction_log_events.md#key_sheet_shown). Nothing typed in
its search is logged, and it logs no [`recording_opened`](interaction_log_events.md#recording_opened), so it never counts as an annotation
session. An administrator can show a probability map there, the weighted share of raters marking each
moment, which records [`probability_shown`](interaction_log_events.md#probability_shown), [`probability_changed`](interaction_log_events.md#probability_changed) for its settings and
[`probability_downloaded`](interaction_log_events.md#probability_downloaded).

### Adjudication and the library

Where two or more people annotated the same recording, or two or more experts corrected the same saved
work, an expert can adjudicate their disagreements: go through each conflict between the versions and
decide what to keep. Adjudication is done in the expert area and logged like annotation work, in the
adjudicator's own log.

The work starts in the adjudication queue, the list in the expert area (Adjudication in its menu) of
everything that can be adjudicated, with tabs for Ready, In progress, Finished, Waiting and Needs
review. The queue has a search box for a recording, a person or a task's note, and each use of it is
recorded as [`adjudication_queue_searched`](interaction_log_events.md#adjudication_queue_searched), with the number of rows found (`shown`) of the rows in the
tab (`of`); the words typed are never logged. It is recorded each time typing pauses, so one search
can give several, and again when the tab changes while words are in the box. A finished adjudication
of a whole recording can be made into a training reference from the queue, which is recorded as
[`adjudication_reference_made`](interaction_log_events.md#adjudication_reference_made) once the study has accepted it, with what the reference is for
(`use`: `practice`, `assessment` or `guided`). The event does not say which adjudication or which
reference set; the reference itself names the adjudication it came from.

Opening an adjudication logs [`recording_opened`](interaction_log_events.md#recording_opened), with `segment` `adjudication` and the `unit_id`,
followed by [`adjudication_opened`](interaction_log_events.md#adjudication_opened), with the number of conflicts, how many are decided already,
whether it is open to decide or only to look at (`mode`: `decide` or `view`), and the number of
versions compared. For each conflict the adjudicator chooses what to keep, which is logged as
[`adjudication_choice`](interaction_log_events.md#adjudication_choice): one version (by its letter), all of them, none, marks picked one by one
(`pick`), or their own marks (`edited`). The choice is not kept until it is saved. Each decision that
the study accepts is logged as [`adjudication_decision`](interaction_log_events.md#adjudication_decision), with the kinds of disagreement, the choice,
the reason chosen (`reason_code`) and the length of any reason written (never its text), the number of
marks for a choice of marks, and the seconds spent on the conflict. It also gives `already`, which is
true when the study already had exactly this decision for the conflict, so that nothing changed: the
adjudicator went back to a decided conflict and saved it again as it was, or sent a decision again
after an error although the first had reached the study. A different decision for a conflict already
decided has `already` false and replaces the earlier one. A reason chosen with Shift and a digit is
also reported as a [`shortcut`](interaction_log_events.md#shortcut), with `Reason` and the reason's code.

Other events follow the rest of the work. [`adjudication_skipped`](interaction_log_events.md#adjudication_skipped) records a conflict passed over for
now, [`adjudication_lanes`](interaction_log_events.md#adjudication_lanes) a change of the versions shown in the lanes, and
[`adjudication_keys_shown`](interaction_log_events.md#adjudication_keys_shown) the ? key, which also records [`key_sheet_shown`](interaction_log_events.md#key_sheet_shown). When every conflict is
decided and the adjudicator finishes, the log records [`adjudication_finished`](interaction_log_events.md#adjudication_finished), with how many
conflicts were decided each way; a finished adjudication opened again to change it records
[`adjudication_reopened`](interaction_log_events.md#adjudication_reopened), with the length of the reason given. Leaving the adjudication records
[`adjudication_closed`](interaction_log_events.md#adjudication_closed), with how many conflicts were decided, why it was left, and the number of
choices left unsaved.

The library, also in the expert area, holds every conflict between annotators, decided or not, and an
expert can promote a conflict from it to a quiz item or a snippet. Its events are
[`library_filtered`](interaction_log_events.md#library_filtered) (the names of the filters used, never what was typed in its search, and the
number of entries shown), [`library_opened_entry`](interaction_log_events.md#library_opened_entry), [`library_downloaded`](interaction_log_events.md#library_downloaded) and [`library_promoted`](interaction_log_events.md#library_promoted).

Annotators see the outcome of adjudication on their home page, in the card Decisions on your
disagreements, which records [`adjudication_outcomes_shown`](interaction_log_events.md#adjudication_outcomes_shown) with the number of recordings and places
decided, and [`adjudication_outcome_opened`](interaction_log_events.md#adjudication_outcome_opened) when they open one recording's decisions.

### Training

The training programme records its own events in the same log as everything else. A trainee's
guided, practice and assessment recordings open with [`recording_opened`](interaction_log_events.md#recording_opened) in their own mode, and their
annotations are logged as in any annotation view; the events below record what is particular to
training.

The training path is the trainee's page of the programme, with its five stages: the platform tour,
Meet the artifacts, Learn with the experts, On your own, and the competency assessment. Showing the
path records [`training_path_opened`](interaction_log_events.md#training_path_opened), with the state of each stage and the next step; beginning a
stage from it records [`stage_started`](interaction_log_events.md#stage_started), and going back to the home page [`training_path_left`](interaction_log_events.md#training_path_left). If the
study lets trainees skip stages, skipping one records [`stage_skipped`](interaction_log_events.md#stage_skipped), with the stage and the stages
the study let trainees skip at the time; answering Keep it to the question about skipping records
[`stage_skip_cancelled`](interaction_log_events.md#stage_skip_cancelled), and taking a skipped stage up again records [`stage_resumed`](interaction_log_events.md#stage_resumed). The study also
keeps each skip, each stage taken up again and each finished tour or set of snippets in the trainee's
progress file, with its time.

The platform tour opens a practice recording made in the browser, whose [`recording_opened`](interaction_log_events.md#recording_opened) has
`segment` `tour`; nothing marked in it is kept. It records [`tour_started`](interaction_log_events.md#tour_started), a [`tour_step`](interaction_log_events.md#tour_step) for each
step done or skipped (with how it was completed and the seconds spent on it), and [`tour_finished`](interaction_log_events.md#tour_finished), or
[`tour_left`](interaction_log_events.md#tour_left) with the step reached if the trainee closed it during the tour.

Meet the artifacts shows short examples of each type of artifact, with the experts' notes. Opening it
records [`snippets_opened`](interaction_log_events.md#snippets_opened), checking a recording the trainee chose against the study's copy
[`snippets_recording_checked`](interaction_log_events.md#snippets_recording_checked), and each example shown [`snippet_viewed`](interaction_log_events.md#snippet_viewed), with how many have been seen.
Leaving records [`snippets_done`](interaction_log_events.md#snippets_done) or [`snippets_left`](interaction_log_events.md#snippets_left). From the snippets the trainee can take a quick
recognition check, which records [`snippets_quiz_opened`](interaction_log_events.md#snippets_quiz_opened) and, on the way back, [`snippets_quiz_left`](interaction_log_events.md#snippets_quiz_left).

That check is a quiz: one short EEG segment at a time, with the question which artifact type is the
main one in the shaded segment. Quizzes are reached from the training path, and every quiz event gives
the reference set and the `quiz_mode`, which is `practice` when each answer is marked at once and
`assessment` when the score comes at the end. Opening a quiz records [`quiz_opened`](interaction_log_events.md#quiz_opened), with the number of
segments and how many are answered already. The trainee opens the quiz's recordings from their own
computer, and each is checked against the study's copy ([`quiz_recording_checked`](interaction_log_events.md#quiz_recording_checked)); a recording the
snippets already have open is lent to the quiz instead ([`quiz_recording_reused`](interaction_log_events.md#quiz_recording_reused)). Each segment shown
records [`quiz_item_shown`](interaction_log_events.md#quiz_item_shown), and each answer [`quiz_answer`](interaction_log_events.md#quiz_answer), with the type answered, whether it was
correct and the seconds taken; an answer the study did not take, because the segment was answered
already or the quiz was finished elsewhere, records [`quiz_answer_refused`](interaction_log_events.md#quiz_answer_refused). Stop for now records
[`quiz_stopped`](interaction_log_events.md#quiz_stopped), End the quiz now [`quiz_ended_early`](interaction_log_events.md#quiz_ended_early), and a finished quiz [`quiz_finished`](interaction_log_events.md#quiz_finished), with the
number correct and the proportion.

In a guided recording (Learn with the experts), the trainee marks each of the experts' annotations in
turn, with help from a coach. Each step begins with [`guided_step_started`](interaction_log_events.md#guided_step_started), giving the experts'
annotation for the step and the level of guidance. After every change the coach checks the step,
which records [`guided_check`](interaction_log_events.md#guided_check): whether the trainee's mark matched and, if not, what differed (such as
the type, start, end or channels) and the messages shown. Show me, which puts the experts' annotation
in place, records [`guided_show_me`](interaction_log_events.md#guided_show_me). Each step done records [`guided_step_completed`](interaction_log_events.md#guided_step_completed), with the stars
earned, whether Show me was used and the seconds spent, leaving out time paused, and the whole
recording done records [`guided_recording_completed`](interaction_log_events.md#guided_recording_completed), with the steps, stars, attempts and time.

The guided recording can instead carry a Correct the marks exercise: a copy of the experts' marks with
deliberate mistakes planted in it, which the trainee puts right. Its events begin with `planted_`,
after those planted mistakes, which is also the exercise's name in the study's records. Opening the
exercise records [`planted_opened`](interaction_log_events.md#planted_opened), with `mode` `trainee` and the number of mistakes planted, and an
[`annotations_snapshot`](interaction_log_events.md#annotations_snapshot) of the copy it opens with. After the trainee saves it, the log records
[`planted_result_shown`](interaction_log_events.md#planted_result_shown), with how many mistakes were put right and any new mistakes; the result opens
with [`recording_opened`](interaction_log_events.md#recording_opened) `segment` `corrections_review`, and going to each mistake in it records
[`planted_review_item`](interaction_log_events.md#planted_review_item). Experts make and try these exercises on the expert area's page Correct the
marks (administrators reach the same page from a guided recording's Manage in Training, but the admin
area is not logged). Making one records [`planted_made`](interaction_log_events.md#planted_made) and removing it [`planted_removed`](interaction_log_events.md#planted_removed); an expert's
own version with mistakes records [`planted_author_opened`](interaction_log_events.md#planted_author_opened) and then [`planted_author_saved`](interaction_log_events.md#planted_author_saved), or
[`planted_author_refused`](interaction_log_events.md#planted_author_refused) if the study refused it. An expert trying an exercise as a trainee would
opens it with [`recording_opened`](interaction_log_events.md#recording_opened) `segment` `planted` and [`planted_opened`](interaction_log_events.md#planted_opened) with `mode` `try`; nothing
is saved, Check my corrections records [`planted_checked`](interaction_log_events.md#planted_checked), going to a mistake in the list
[`planted_item_jumped`](interaction_log_events.md#planted_item_jumped), showing the experts' marks [`planted_reference_layer`](interaction_log_events.md#planted_reference_layer), and starting again
[`planted_restarted`](interaction_log_events.md#planted_restarted).

After a practice recording (On your own), the trainee's Save and Finish is followed by
[`practice_scored`](interaction_log_events.md#practice_scored), with the score against the reference and whether it passed. The review that
follows shows the trainee's marks beside the reference with a list of What to look at: it opens with
[`recording_opened`](interaction_log_events.md#recording_opened) `segment` `review` and [`practice_review_opened`](interaction_log_events.md#practice_review_opened), each item gone to records
[`review_item_jumped`](interaction_log_events.md#review_item_jumped), and closing it [`practice_review_closed`](interaction_log_events.md#practice_review_closed) (which also closes the result of a
Correct the marks exercise).

### The admin area

When a person goes into the admin area, the log records [`admin_area_opened`](interaction_log_events.md#admin_area_opened) and then pauses: nothing
done in the admin area is logged, not even clicks, until they leave it, which records
[`admin_area_closed`](interaction_log_events.md#admin_area_closed). What administrators change is kept instead in the study's audit log. Anything
reached from the admin area that opens a page of its own, such as the expert area, a correction or a
replay, is logged as usual. A review of someone's saved work stays within the admin area, so the
events the page writes while marking it, [`review_marked`](interaction_log_events.md#review_marked) and
[`review_range_marked`](interaction_log_events.md#review_range_marked), are in no log; the reviews given are kept in the study's
review records ([file formats](file_formats.md)), and the activity tables count the reviews each
annotator received and read.

## Making the tables and the report

The admin area shows the report and offers the tables for the study's logs. From a terminal, on the
results of a study on the ElectroTag server or on the folder written by `electrotag web export`:

```
electrotag activity "path/to/Annotated_Events"
electrotag activity "path/to/Annotated_Events" --annotator A01 --events --out activity
electrotag activity "path/to/Annotated_Events" --browsing   # with the experts' looking for training recordings
```

Both write to `activity_reports/<date and time>/` in the results folder unless `--out` is given:
`visits.tsv`, `recordings.tsv`, `events.tsv` (with `--events`: every event, with its own fields as JSON
in a `data` column), `about_these_tables.txt` (what every column means) and `activity_report.html`.

The report opens with the number of annotators, visits, finished recordings, active hours and
annotations saved. Learning curves follow: active minutes per finished recording, seconds per
annotation, and the training score where there is one, each against the order in which the annotator
did their recordings, one line per annotator with the median across annotators as a grey band (with
more than eight annotators every line is grey and the median carries the colour). Holding the pointer
over a chart shows the values at that recording. A table then compares each annotator's first finished
recordings with their last ones. When the logs hold confidence ratings, notes, problem reports or
feedback on reviewed work, a table gives for each annotator the annotations saved in their finished
recordings, how many of them had a rating and the share rated, how many had a note, the problems they
reported and the reviews of their work they read, with each recording's reviews counted once however
often they were opened. When the logs hold expert work, an Expert work table gives for each person the
corrections of others' work the study kept with the marks they changed, the decisions they saved in
adjudications with the mean seconds per decision, and the replays they watched with the minutes
watched; and when a trainee skipped a stage of the training path, a Training stages skipped table lists
the stages. The last table lists every row.

### Looking for training recordings

From 1 December 2026, an expert looking at a recording for training is logged in a visit of its own,
of mode `browse` (a file `<time>_browse.jsonl`), because they work under other conditions than in
study work: with their own marks that are never saved as work, no clock and no checks. Its
[`recording_opened`](interaction_log_events.md#recording_opened) has `segment` and `mode` `browse` and the `dataset_id`, and the view's close is
[`browsing_closed`](interaction_log_events.md#browsing_closed). The person's own visit is paused meanwhile, as for the sign-up questionnaire, and
records only [`browsing_started`](interaction_log_events.md#browsing_started) and [`browsing_ended`](interaction_log_events.md#browsing_ended) (which names the visit that logged it, or null
when the study could not open one), so that time counts as inactive, never as the person's active time.
From 16 November to 1 December 2026 such a recording was not logged at all.

`electrotag activity` and the admin area's activity analysis leave the `browse` visits out, with a note
in the report that says how many; `electrotag activity --browsing` takes them in, and each recording
looked at is then a row of its own, `segment` `browse`, which no count of recordings, learning curve or
comparison of first and last recordings uses. The download of the logs from Results holds them only
when Experts looking for training recordings is ticked, and its `README.txt` says so. A saved
version's own share of the logs never holds them, because its recordings are opened in mode `browse`.

Once a recording is approved into a training set, the expert is offered their marks when they open it
as study work. A recording that opens with them has `from_browsing` in its [`recording_opened`](interaction_log_events.md#recording_opened) and in
its row of recordings.tsv, and its `seconds_per_annotation` is left empty, since those marks were not
made in the time the row measures; the saved files say which annotations they are
([file formats](file_formats.md), `session.context.from_browsing`).

### Active time

The time between two inputs (mouse, wheel, keys and pointer movement over the EEG) counts in full up
to `idle_after_s` seconds; a longer gap counts only its first `idle_after_s` seconds. Time while
ElectroTag was not the active application (another program in front) does not count. Opening and
closing the recording count as inputs, so a recording's active time is never longer than its
wall-clock time. `idle_s` is the rest of the wall-clock time. Which of `active_s` and `wall_s` a study
reports is the study setting `preregistration.working_time` (Study settings, Working time the study
reports), confirmed before the study starts with the idle threshold ([admin area guide](admin_area.md),
"Before the study starts"). This idle threshold is a different thing from a recording's own pause
after some minutes without input, which stops its clock ([`pause`](interaction_log_events.md#pause) with `reason` `idle`).

### Ratings, notes, problems and reviews

The counts of ratings, prompts, checks and notes come from the [`confidence_set`](interaction_log_events.md#confidence_set),
[`confidence_prompt`](interaction_log_events.md#confidence_prompt), [`confidence_check`](interaction_log_events.md#confidence_check) and [`note_set`](interaction_log_events.md#note_set) events of each row; a rating changed and
changed back counts each time it was given. `annotations_rated`, `share_rated` and
`annotations_with_note` describe the annotations at the end of the row instead, and so follow undo and
redo. They are worked out by following the annotations through the row's events, each of which names
the annotations it changed with their rating and the length of their note. A recording that opens with
annotations already in it, from a draft continued or the version a revision starts from, takes them
from the annotator's previous row for the same recording and mode when that row ended with the same
number of annotations; when there is no such row, or the annotations followed in the log do not add up
to `final_annotations`, the three columns are empty. The text of a note is never in the log, so the
tables count notes and nothing more.

`problems_reported` in visits.tsv counts every report sent during the visit, including those sent from
the list of recordings; in recordings.tsv it counts the reports sent from the annotation view while
that recording was open. The feedback an annotator reads on reviewed work forms a row with `segment`
set to `feedback`, with `reviews_received`, `feedback_items` and `feedback_items_opened`; a revision
opened with the feedback beside it gives the same columns on its own row.

### Expert work and skipped stages

An expert's correction, an adjudication and a replay each form a row of their own, with `segment` set
to `correction`, `adjudication` or `replay` (from the [`correction_started`](interaction_log_events.md#correction_started), [`adjudication_opened`](interaction_log_events.md#adjudication_opened) or
[`recording_opened`](interaction_log_events.md#recording_opened) with `segment` `adjudication`, and [`replay_opened`](interaction_log_events.md#replay_opened) events), so they never count
as anyone's annotation: they are left out of `recordings_opened`, the learning curves and the first and
last recordings. Their outcome is `finished` when the correction was submitted, the adjudication
finished or the replay closed. The columns `corrections_submitted` and `correction_changes` come from
[`correction_submitted`](interaction_log_events.md#correction_submitted) (a second press that found the correction kept already, `already`, is not
counted again), `adjudication_decisions` and `adjudication_mean_s` from [`adjudication_decision`](interaction_log_events.md#adjudication_decision) and
its `seconds`, leaving out those with `already` true (a decision changed later counts again, so this
counts decisions saved rather than conflicts decided), and `replays_watched` and `replay_watched_s`
from [`replay_opened`](interaction_log_events.md#replay_opened) and the `watched_s` of [`replay_closed`](interaction_log_events.md#replay_closed). The annotator's view of a correction of
their work is a `feedback` row. The platform tour (its [`recording_opened`](interaction_log_events.md#recording_opened) has `segment` `tour`) is a
`tour` row, finished with [`tour_finished`](interaction_log_events.md#tour_finished) and closed with [`tour_left`](interaction_log_events.md#tour_left), and the snippets' events form
one `snippets` row per visit. A skipped stage of the training path ([`stage_skipped`](interaction_log_events.md#stage_skipped), counted as well
under the name `training_stage_skipped`) is counted in `stages_skipped` of the visit's `training` row,
and `stages_skipped_names` lists the stages in order.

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
| `adjudication_decisions` | Adjudication: decisions saved (one the study had already does not count again; a decision changed later counts again). |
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
