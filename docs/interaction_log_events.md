# Interaction log events

This is the reference to every kind of event in the interaction logs, one entry per event. Each
entry says what the event records and when it appears, lists the fields it carries with what each
one means, links to the events that usually come near it in a log, and ends with how older logs
differ, where they do. The [interaction logs guide](interaction_logs.md) tells the same story as
continuous text, with a link to the entry here for each event it names; this page is the place to
look an event up.

To find an event, look up its name in the alphabetical index below and follow the link, or use
Find on this page (Ctrl+F, or ⌘F on a Mac) and type its name. The search box at the top of a
GitHub page searches the whole repository and lists files, so it leads here only as one result
among many. The entries are grouped in the order the guide follows, and the list of contents under
this introduction gives every group with its events.

<!-- contents: made by scripts/docs_contents.py from the headings; run it after changing them -->
**Contents**

- [Index of events](#index-of-events)
- [Fields every event has](#fields-every-event-has)
  - [How a change says what caused it](#how-a-change-says-what-caused-it)
- [The visit](#the-visit)
  - [`visit_started`](#visit_started)
  - [`context_changed`](#context_changed)
  - [`questionnaire_answered`](#questionnaire_answered)
  - [`admin_area_opened`](#admin_area_opened)
  - [`admin_area_closed`](#admin_area_closed)
  - [`log_closed`](#log_closed)
  - [`error`](#error)
  - [`log_problem`](#log_problem)
- [Recordings and drafts](#recordings-and-drafts)
  - [`recording_loading`](#recording_loading)
  - [`recording_opened`](#recording_opened)
  - [`viewer_ready`](#viewer_ready)
  - [`annotations_snapshot`](#annotations_snapshot)
  - [`autosave`](#autosave)
  - [`recording_finished`](#recording_finished)
  - [`closed_without_saving`](#closed_without_saving)
  - [`load_failed`](#load_failed)
  - [`draft_discarded`](#draft_discarded)
  - [`discarded_work_restored`](#discarded_work_restored)
  - [`draft_not_sent`](#draft_not_sent)
  - [`draft_sent_again`](#draft_sent_again)
- [Where recordings come from](#where-recordings-come-from)
  - [`recordings_folder`](#recordings_folder)
  - [`link_fetched`](#link_fetched)
  - [`link_failed`](#link_failed)
  - [`link_fallback`](#link_fallback)
  - [`device_kept`](#device_kept)
  - [`device_persist`](#device_persist)
  - [`device_full`](#device_full)
  - [`device_keep_failed`](#device_keep_failed)
  - [`device_opened`](#device_opened)
  - [`device_removed`](#device_removed)
- [Revisions, problem reports and feedback on saved work](#revisions-problem-reports-and-feedback-on-saved-work)
  - [`revision_started`](#revision_started)
  - [`revision_submitted`](#revision_submitted)
  - [`revision_left`](#revision_left)
  - [`revision_answer_lost`](#revision_answer_lost)
  - [`problem_reported`](#problem_reported)
  - [`problem_report_failed`](#problem_report_failed)
  - [`feedback_shown`](#feedback_shown)
  - [`feedback_item_jumped`](#feedback_item_jumped)
  - [`feedback_closed`](#feedback_closed)
  - [`correction_feedback_shown`](#correction_feedback_shown)
  - [`correction_feedback_item_jumped`](#correction_feedback_item_jumped)
  - [`correction_outcome_opened`](#correction_outcome_opened)
- [Own files, the artifact guide and milestones](#own-files-the-artifact-guide-and-milestones)
  - [`own_results_downloaded`](#own_results_downloaded)
  - [`guide_opened`](#guide_opened)
  - [`guide_search`](#guide_search)
  - [`guide_printed`](#guide_printed)
  - [`milestone_reached`](#milestone_reached)
  - [`goal_set`](#goal_set)
  - [`leaderboard_visibility`](#leaderboard_visibility)
- [Mouse, touch and keys](#mouse-touch-and-keys)
  - [`mouse_press`](#mouse_press)
  - [`mouse_release`](#mouse_release)
  - [`double_click`](#double_click)
  - [`wheel`](#wheel)
  - [`key`](#key)
  - [`shortcut`](#shortcut)
  - [`field_edited`](#field_edited)
  - [`pointer`](#pointer)
- [What is on screen](#what-is-on-screen)
  - [`view`](#view)
  - [`window_activated`](#window_activated)
  - [`window_deactivated`](#window_deactivated)
  - [`app_state`](#app_state)
  - [`idle_start`](#idle_start)
  - [`idle_end`](#idle_end)
- [Pauses, breaks and what has been viewed](#pauses-breaks-and-what-has-been-viewed)
  - [`pause`](#pause)
  - [`resume`](#resume)
  - [`break_reminder`](#break_reminder)
  - [`break_reminder_closed`](#break_reminder_closed)
  - [`next_unviewed`](#next_unviewed)
  - [`coverage_check`](#coverage_check)
  - [`uncertain_check`](#uncertain_check)
- [Viewing tools and settings](#viewing-tools-and-settings)
  - [`state`](#state)
  - [`selection`](#selection)
  - [`channel_selection_cleared`](#channel_selection_cleared)
  - [`go_to_time`](#go_to_time)
  - [`show_all`](#show_all)
  - [`channel_bad`](#channel_bad)
- [The channel chooser, electrodes and the topographic map](#the-channel-chooser-electrodes-and-the-topographic-map)
  - [`channel_chooser_view`](#channel_chooser_view)
  - [`channel_map`](#channel_map)
  - [`electrode_positions`](#electrode_positions)
  - [`topomap_available`](#topomap_available)
  - [`topomap`](#topomap)
- [Annotations, confidence and notes](#annotations-confidence-and-notes)
  - [`annotation_created`](#annotation_created)
  - [`annotation_deleted`](#annotation_deleted)
  - [`annotation_edited`](#annotation_edited)
  - [`annotation_channels_changed`](#annotation_channels_changed)
  - [`annotation_relabelled`](#annotation_relabelled)
  - [`annotations_merged`](#annotations_merged)
  - [`undo`](#undo)
  - [`redo`](#redo)
  - [`annotations_reset`](#annotations_reset)
  - [`confidence_set`](#confidence_set)
  - [`confidence_prompt`](#confidence_prompt)
  - [`confidence_check`](#confidence_check)
  - [`note_set`](#note_set)
- [Dialogs and status messages](#dialogs-and-status-messages)
  - [`dialog_shown`](#dialog_shown)
  - [`dialog_closed`](#dialog_closed)
  - [`status_message`](#status_message)
- [Corrections, replays and everyone's marks](#corrections-replays-and-everyones-marks)
  - [`correction_started`](#correction_started)
  - [`correction_reason_set`](#correction_reason_set)
  - [`correction_submitted`](#correction_submitted)
  - [`correction_left`](#correction_left)
  - [`replay_opened`](#replay_opened)
  - [`replay_control`](#replay_control)
  - [`replay_closed`](#replay_closed)
  - [`key_sheet_shown`](#key_sheet_shown)
  - [`overlay_opened`](#overlay_opened)
  - [`overlay_lane`](#overlay_lane)
  - [`overlay_filter`](#overlay_filter)
  - [`overlay_disagreement`](#overlay_disagreement)
  - [`overlay_downloaded`](#overlay_downloaded)
  - [`overlay_closed`](#overlay_closed)
  - [`probability_shown`](#probability_shown)
  - [`probability_changed`](#probability_changed)
  - [`probability_downloaded`](#probability_downloaded)
- [Adjudication, the library and their outcomes](#adjudication-the-library-and-their-outcomes)
  - [`adjudication_queue_searched`](#adjudication_queue_searched)
  - [`adjudication_reference_made`](#adjudication_reference_made)
  - [`adjudication_opened`](#adjudication_opened)
  - [`adjudication_choice`](#adjudication_choice)
  - [`adjudication_decision`](#adjudication_decision)
  - [`adjudication_skipped`](#adjudication_skipped)
  - [`adjudication_lanes`](#adjudication_lanes)
  - [`adjudication_keys_shown`](#adjudication_keys_shown)
  - [`adjudication_finished`](#adjudication_finished)
  - [`adjudication_reopened`](#adjudication_reopened)
  - [`adjudication_closed`](#adjudication_closed)
  - [`library_filtered`](#library_filtered)
  - [`library_opened_entry`](#library_opened_entry)
  - [`library_downloaded`](#library_downloaded)
  - [`library_promoted`](#library_promoted)
  - [`adjudication_outcomes_shown`](#adjudication_outcomes_shown)
  - [`adjudication_outcome_opened`](#adjudication_outcome_opened)
- [Training](#training)
  - [`training_path_opened`](#training_path_opened)
  - [`stage_started`](#stage_started)
  - [`training_path_left`](#training_path_left)
  - [`stage_skipped`](#stage_skipped)
  - [`stage_skip_cancelled`](#stage_skip_cancelled)
  - [`stage_resumed`](#stage_resumed)
  - [`tour_started`](#tour_started)
  - [`tour_step`](#tour_step)
  - [`tour_finished`](#tour_finished)
  - [`tour_left`](#tour_left)
  - [`snippets_opened`](#snippets_opened)
  - [`snippets_recording_checked`](#snippets_recording_checked)
  - [`snippet_viewed`](#snippet_viewed)
  - [`snippets_quiz_opened`](#snippets_quiz_opened)
  - [`snippets_quiz_left`](#snippets_quiz_left)
  - [`snippets_done`](#snippets_done)
  - [`snippets_left`](#snippets_left)
  - [`quiz_opened`](#quiz_opened)
  - [`quiz_recording_checked`](#quiz_recording_checked)
  - [`quiz_recording_reused`](#quiz_recording_reused)
  - [`quiz_item_shown`](#quiz_item_shown)
  - [`quiz_answer`](#quiz_answer)
  - [`quiz_answer_refused`](#quiz_answer_refused)
  - [`quiz_stopped`](#quiz_stopped)
  - [`quiz_ended_early`](#quiz_ended_early)
  - [`quiz_finished`](#quiz_finished)
  - [`guided_step_started`](#guided_step_started)
  - [`guided_check`](#guided_check)
  - [`guided_show_me`](#guided_show_me)
  - [`guided_step_completed`](#guided_step_completed)
  - [`guided_recording_completed`](#guided_recording_completed)
  - [`practice_scored`](#practice_scored)
  - [`practice_review_opened`](#practice_review_opened)
  - [`review_item_jumped`](#review_item_jumped)
  - [`practice_review_closed`](#practice_review_closed)
  - [`planted_opened`](#planted_opened)
  - [`planted_checked`](#planted_checked)
  - [`planted_item_jumped`](#planted_item_jumped)
  - [`planted_reference_layer`](#planted_reference_layer)
  - [`planted_restarted`](#planted_restarted)
  - [`planted_result_shown`](#planted_result_shown)
  - [`planted_review_item`](#planted_review_item)
  - [`planted_made`](#planted_made)
  - [`planted_removed`](#planted_removed)
  - [`planted_author_opened`](#planted_author_opened)
  - [`planted_author_saved`](#planted_author_saved)
  - [`planted_author_refused`](#planted_author_refused)
- [Looking for training recordings](#looking-for-training-recordings)
  - [`browsing_started`](#browsing_started)
  - [`browsing_ended`](#browsing_ended)
  - [`browsing_closed`](#browsing_closed)
- [Events no log holds](#events-no-log-holds)
  - [`review_marked`](#review_marked)
  - [`review_range_marked`](#review_range_marked)
- [The header](#the-header)
<!-- /contents -->

## Index of events

Every event in alphabetical order, with what it records in a few words.

| Event | Records |
|---|---|
| [`adjudication_choice`](#adjudication_choice) | A choice of what to keep for a conflict, before it is saved |
| [`adjudication_closed`](#adjudication_closed) | Leaving an adjudication |
| [`adjudication_decision`](#adjudication_decision) | A decision on a conflict that the study accepted |
| [`adjudication_finished`](#adjudication_finished) | An adjudication finished, every conflict decided |
| [`adjudication_keys_shown`](#adjudication_keys_shown) | The ? key's list of keys in an adjudication |
| [`adjudication_lanes`](#adjudication_lanes) | The versions shown in an adjudication's lanes |
| [`adjudication_opened`](#adjudication_opened) | An adjudication opened |
| [`adjudication_outcome_opened`](#adjudication_outcome_opened) | An annotator opening the decisions on one of their recordings |
| [`adjudication_outcomes_shown`](#adjudication_outcomes_shown) | The card of decisions on an annotator's disagreements, on the home page |
| [`adjudication_queue_searched`](#adjudication_queue_searched) | A search of the adjudication queue |
| [`adjudication_reference_made`](#adjudication_reference_made) | A finished adjudication made into a training reference |
| [`adjudication_reopened`](#adjudication_reopened) | A finished adjudication opened again to change it |
| [`adjudication_skipped`](#adjudication_skipped) | A conflict passed over for now |
| [`admin_area_closed`](#admin_area_closed) | Leaving the admin area |
| [`admin_area_opened`](#admin_area_opened) | Entering the admin area, after which nothing is logged until it is left |
| [`annotation_channels_changed`](#annotation_channels_changed) | The channels of an annotation changed |
| [`annotation_created`](#annotation_created) | A new annotation |
| [`annotation_deleted`](#annotation_deleted) | Annotations deleted |
| [`annotation_edited`](#annotation_edited) | The start or end of an annotation changed |
| [`annotation_relabelled`](#annotation_relabelled) | The type of an annotation changed |
| [`annotations_merged`](#annotations_merged) | Annotations merged with the Merge button |
| [`annotations_reset`](#annotations_reset) | The whole set of annotations replaced at once |
| [`annotations_snapshot`](#annotations_snapshot) | The annotations a view opens with |
| [`app_state`](#app_state) | The page hidden or shown again |
| [`autosave`](#autosave) | A draft sent to the study |
| [`break_reminder`](#break_reminder) | The reminder to take a break |
| [`break_reminder_closed`](#break_reminder_closed) | How the break reminder was answered |
| [`browsing_closed`](#browsing_closed) | A recording looked at for training closed |
| [`browsing_ended`](#browsing_ended) | The end of looking for training recordings, in the person's own visit |
| [`browsing_started`](#browsing_started) | The start of looking for training recordings, in the person's own visit |
| [`channel_bad`](#channel_bad) | A channel marked bad, or good again |
| [`channel_chooser_view`](#channel_chooser_view) | The channel chooser switched between its list and its map |
| [`channel_map`](#channel_map) | A change made on the channel chooser's map |
| [`channel_selection_cleared`](#channel_selection_cleared) | Clear channel selection |
| [`closed_without_saving`](#closed_without_saving) | A recording closed without Save and Finish |
| [`confidence_check`](#confidence_check) | The check for unrated marks before Save and Finish |
| [`confidence_prompt`](#confidence_prompt) | A request for a confidence rating, when it ends |
| [`confidence_set`](#confidence_set) | A confidence rating given or cleared |
| [`context_changed`](#context_changed) | The person's training programme changed during the visit |
| [`correction_feedback_item_jumped`](#correction_feedback_item_jumped) | An annotator going to one change in an expert's correction of their work |
| [`correction_feedback_shown`](#correction_feedback_shown) | An annotator opening an expert's correction of their work |
| [`correction_left`](#correction_left) | An expert leaving a correction without submitting it |
| [`correction_outcome_opened`](#correction_outcome_opened) | Where the experts disagreed, opened by the annotator |
| [`correction_reason_set`](#correction_reason_set) | A reason given for one change in a correction |
| [`correction_started`](#correction_started) | An expert opening someone's saved work to correct it |
| [`correction_submitted`](#correction_submitted) | A correction submitted |
| [`coverage_check`](#coverage_check) | The check for unviewed parts before Save and Finish |
| [`device_full`](#device_full) | No room on the device to keep a copy of a recording |
| [`device_keep_failed`](#device_keep_failed) | A copy of a recording could not be kept on the device |
| [`device_kept`](#device_kept) | A copy of a recording kept on the device |
| [`device_opened`](#device_opened) | A recording opened from the copy kept on the device |
| [`device_persist`](#device_persist) | The browser's answer to keeping the device's copies for good |
| [`device_removed`](#device_removed) | Copies of recordings removed from the device |
| [`dialog_closed`](#dialog_closed) | A dialog closed, and how |
| [`dialog_shown`](#dialog_shown) | A dialog opened |
| [`discarded_work_restored`](#discarded_work_restored) | Work set aside brought back with Bring it back |
| [`double_click`](#double_click) | A double click |
| [`draft_discarded`](#draft_discarded) | A draft offered for restoring and declined |
| [`draft_not_sent`](#draft_not_sent) | Drafts stopped reaching the study |
| [`draft_sent_again`](#draft_sent_again) | Drafts reaching the study again |
| [`electrode_positions`](#electrode_positions) | Where the channel map places the electrodes |
| [`error`](#error) | An unexpected error on the page |
| [`feedback_closed`](#feedback_closed) | The feedback on reviewed work closed |
| [`feedback_item_jumped`](#feedback_item_jumped) | Going to one item of the feedback on reviewed work |
| [`feedback_shown`](#feedback_shown) | The feedback on reviewed work opened |
| [`field_edited`](#field_edited) | A field changed, without what was typed |
| [`go_to_time`](#go_to_time) | Go to time used |
| [`goal_set`](#goal_set) | The annotator's weekly goal set or removed |
| [`guide_opened`](#guide_opened) | The artifact reference guide opened |
| [`guide_printed`](#guide_printed) | Print pressed on the guide's own page |
| [`guide_search`](#guide_search) | A search in the artifact reference guide |
| [`guided_check`](#guided_check) | The coach's check of a guided step after a change |
| [`guided_recording_completed`](#guided_recording_completed) | Every step of a guided recording done |
| [`guided_show_me`](#guided_show_me) | Show me pressed in a guided step |
| [`guided_step_completed`](#guided_step_completed) | A guided step done |
| [`guided_step_started`](#guided_step_started) | A guided step begun |
| [`idle_end`](#idle_end) | The first input after an idle spell |
| [`idle_start`](#idle_start) | No input for the study's idle threshold |
| [`key`](#key) | A key pressed |
| [`key_sheet_shown`](#key_sheet_shown) | The ? key's list of keys in an expert view |
| [`leaderboard_visibility`](#leaderboard_visibility) | The annotator's place on the leaderboard shown or hidden |
| [`library_downloaded`](#library_downloaded) | The library of conflicts downloaded |
| [`library_filtered`](#library_filtered) | The library of conflicts filtered |
| [`library_opened_entry`](#library_opened_entry) | An entry of the library opened |
| [`library_promoted`](#library_promoted) | A library entry made into a quiz item or a snippet |
| [`link_failed`](#link_failed) | A recording's link could not be opened |
| [`link_fallback`](#link_fallback) | The next step offered when a link could not be opened |
| [`link_fetched`](#link_fetched) | A recording downloaded from a link |
| [`load_failed`](#load_failed) | A recording's files could not be read |
| [`log_closed`](#log_closed) | The end of a visit |
| [`log_problem`](#log_problem) | Events that never reached the study |
| [`milestone_reached`](#milestone_reached) | A milestone reached by a Save and Finish |
| [`mouse_press`](#mouse_press) | A mouse button, finger or pen pressed |
| [`mouse_release`](#mouse_release) | A mouse button, finger or pen released |
| [`next_unviewed`](#next_unviewed) | Next part not yet viewed |
| [`note_set`](#note_set) | A note added to an annotation, changed or removed |
| [`overlay_closed`](#overlay_closed) | Everyone's marks closed |
| [`overlay_disagreement`](#overlay_disagreement) | Going to a disagreement in everyone's marks |
| [`overlay_downloaded`](#overlay_downloaded) | Everyone's marks downloaded |
| [`overlay_filter`](#overlay_filter) | A filter of everyone's marks changed |
| [`overlay_lane`](#overlay_lane) | A person given a lane of their own, or taken out of it |
| [`overlay_opened`](#overlay_opened) | Everyone's marks opened |
| [`own_results_downloaded`](#own_results_downloaded) | An annotator downloading their own saved files |
| [`pause`](#pause) | The clock of a recording paused |
| [`planted_author_opened`](#planted_author_opened) | An expert starting their own version with mistakes |
| [`planted_author_refused`](#planted_author_refused) | The study refusing an expert's version with mistakes |
| [`planted_author_saved`](#planted_author_saved) | An expert's version with mistakes saved as the exercise |
| [`planted_checked`](#planted_checked) | Check my corrections in an expert's try of an exercise |
| [`planted_item_jumped`](#planted_item_jumped) | Going to one mistake of an expert's try |
| [`planted_made`](#planted_made) | A Correct the marks exercise made |
| [`planted_opened`](#planted_opened) | A Correct the marks exercise opened |
| [`planted_reference_layer`](#planted_reference_layer) | The experts' marks shown or hidden in an expert's try |
| [`planted_removed`](#planted_removed) | A Correct the marks exercise removed |
| [`planted_restarted`](#planted_restarted) | An expert's try started again |
| [`planted_result_shown`](#planted_result_shown) | A trainee's result after saving an exercise |
| [`planted_review_item`](#planted_review_item) | Going to one mistake in a trainee's result |
| [`pointer`](#pointer) | The pointer's place while it moves over the EEG |
| [`practice_review_closed`](#practice_review_closed) | The review after a practice recording closed |
| [`practice_review_opened`](#practice_review_opened) | The review after a practice recording opened |
| [`practice_scored`](#practice_scored) | A practice recording scored against the reference |
| [`probability_changed`](#probability_changed) | A setting of the probability map changed |
| [`probability_downloaded`](#probability_downloaded) | The probability map downloaded |
| [`probability_shown`](#probability_shown) | The probability map shown or hidden |
| [`problem_report_failed`](#problem_report_failed) | A problem report that did not reach the study |
| [`problem_reported`](#problem_reported) | A problem with a recording reported |
| [`questionnaire_answered`](#questionnaire_answered) | The sign-up questionnaire saved |
| [`quiz_answer`](#quiz_answer) | A quiz item answered |
| [`quiz_answer_refused`](#quiz_answer_refused) | A quiz answer the study did not take |
| [`quiz_ended_early`](#quiz_ended_early) | End the quiz now |
| [`quiz_finished`](#quiz_finished) | A quiz finished, with its score |
| [`quiz_item_shown`](#quiz_item_shown) | A quiz item shown |
| [`quiz_opened`](#quiz_opened) | A quiz opened |
| [`quiz_recording_checked`](#quiz_recording_checked) | A recording chosen for the quiz checked against the study's copy |
| [`quiz_recording_reused`](#quiz_recording_reused) | A recording the snippets had open lent to the quiz |
| [`quiz_stopped`](#quiz_stopped) | Stop for now in a quiz |
| [`recording_finished`](#recording_finished) | A recording saved with Save and Finish |
| [`recording_loading`](#recording_loading) | A recording recognised and about to open |
| [`recording_opened`](#recording_opened) | A recording on the screen |
| [`recordings_folder`](#recordings_folder) | The recordings folder chosen, forgotten or used |
| [`redo`](#redo) | Redo |
| [`replay_closed`](#replay_closed) | A replay closed |
| [`replay_control`](#replay_control) | A control of a replay used |
| [`replay_opened`](#replay_opened) | A replay of a session opened |
| [`resume`](#resume) | The clock of a recording started again |
| [`review_item_jumped`](#review_item_jumped) | Going to one item of the review after a practice recording |
| [`review_marked`](#review_marked) | Written in an administrator's review, which no log holds |
| [`review_range_marked`](#review_range_marked) | Written in an administrator's review, which no log holds |
| [`revision_answer_lost`](#revision_answer_lost) | A revision most likely saved, although the page never heard so |
| [`revision_left`](#revision_left) | A revision left without changes |
| [`revision_started`](#revision_started) | A revision of a saved recording begun |
| [`revision_submitted`](#revision_submitted) | A revision submitted |
| [`selection`](#selection) | The selected annotation changed |
| [`shortcut`](#shortcut) | A key that did something, with what it did |
| [`show_all`](#show_all) | Show all, and going back from it |
| [`snippet_viewed`](#snippet_viewed) | A snippet of Meet the artifacts shown |
| [`snippets_done`](#snippets_done) | Meet the artifacts finished |
| [`snippets_left`](#snippets_left) | Meet the artifacts left before the end |
| [`snippets_opened`](#snippets_opened) | Meet the artifacts opened |
| [`snippets_quiz_left`](#snippets_quiz_left) | Back from the recognition check to the snippets |
| [`snippets_quiz_opened`](#snippets_quiz_opened) | The recognition check opened from the snippets |
| [`snippets_recording_checked`](#snippets_recording_checked) | A recording chosen for the snippets checked against the study's copy |
| [`stage_resumed`](#stage_resumed) | A skipped stage taken up again |
| [`stage_skip_cancelled`](#stage_skip_cancelled) | Keep it, answered to the question about skipping a stage |
| [`stage_skipped`](#stage_skipped) | A stage of the training path skipped |
| [`stage_started`](#stage_started) | A stage of the training path begun from the path |
| [`state`](#state) | A setting of the view or of the annotation tools changed |
| [`status_message`](#status_message) | A message shown in the status line |
| [`topomap`](#topomap) | What is done with the topographic map |
| [`topomap_available`](#topomap_available) | Whether a recording has a topographic map |
| [`tour_finished`](#tour_finished) | The platform tour finished |
| [`tour_left`](#tour_left) | The platform tour closed before the end |
| [`tour_started`](#tour_started) | The platform tour begun |
| [`tour_step`](#tour_step) | A step of the platform tour done or skipped |
| [`training_path_left`](#training_path_left) | Back from the training path to the home page |
| [`training_path_opened`](#training_path_opened) | The training path shown |
| [`uncertain_check`](#uncertain_check) | The check for Uncertain marks before Save and Finish |
| [`undo`](#undo) | Undo |
| [`view`](#view) | What the EEG shows, once it has settled |
| [`viewer_ready`](#viewer_ready) | The viewer on the screen and the clock started |
| [`visit_started`](#visit_started) | The start of a visit |
| [`wheel`](#wheel) | The mouse wheel or a trackpad scroll |
| [`window_activated`](#window_activated) | The page gaining the focus |
| [`window_deactivated`](#window_deactivated) | The page losing the focus |

## Fields every event has

Every event is one line of the log, a JSON object with these fields as well as its own.

| Field | Meaning |
|---|---|
| `seq` | The event's number within the visit (1, 2, ...), given by the study in the order the events arrive. |
| `t` | Seconds since the visit started, on a monotonic clock, unaffected by changes to the computer's clock. |
| `wall` | The local date and time, with its UTC offset. |
| `type` | The kind of event: the name of its entry on this page. |
| `recording` | The recording open, while a view of the EEG is open (any view: annotating, a review, a correction, a replay, an adjudication, everyone's marks, the tour). |
| `window_no` | The number of the view of the EEG within the visit (1 for the first opened, 2 for the next, and so on), while one is open. |

The study keeps no event larger than 16 KB once written out as JSON, cuts any text to 2000
characters, and drops any field named `password`, `token`, `id_token` or `authorization`, whatever
the page sends.

### How a change says what caused it

Many events carry `via`, the input that caused the change when one happened in the three seconds
before it: `eeg_drag`, `eeg_click` or `eeg_double_click` on the EEG (on a touch screen also
`eeg_double_tap` and `eeg_long_press`), `shortcut:<action>` for a key that is a shortcut (for
example `shortcut:Confidence 3` for D then 3), `key:<key>` for another key, `button:<text>` for a
button or link, `menu:<text>` for a menu item, `list:<name>` for a row of a list, `dialog:<title>`,
or `unknown` when no input was noted in those three seconds. A click on a radio button, a tick box
or a choice in a drop-down list is not noted as an input, so a change made that way has `via`
`unknown` (or the name of a button pressed just before it); the `mouse_press` just before it names
the control. Some events give `via` a value of their own instead, such as `key` or `button`; their
entries say so.

## The visit

### `visit_started`

The first event of every visit, with `t` 0, written by the study when the person has signed in and
the page asks it to open the visit. It has no fields of its own: what the visit is for is in the
[header](#the-header), and each recording's own mode and reference set in its
[`recording_opened`](#recording_opened). The page never writes this event; the study keeps only its
own.

**Comes near:** the header before it; [`log_problem`](#log_problem) soon after, when events of an
earlier visit were lost; [`dialog_shown`](#dialog_shown) for the study's notice about logging.

**Older logs:** before `schema_version` 1.3.0 it also carried `mode`, `choose_recording` (always
true), `reference_set` and `assessment_kind` (always empty), which repeat the header. Logs written
before 26 November 2026 (`schema_version` 1.0.0) also carry `client` (`"web"`).

### `context_changed`

The person's training programme changed during the visit. The header gives the programme as it was
at sign-in and is never written again, so this event records each change after that.

| Field | Meaning |
|---|---|
| `programme` | True while the person's training programme is unfinished, as the header would now give it. |
| `reference_set` | The programme's reference set, as the header would now give it (empty out of the programme). |
| `previous` | The two as they were: `{programme, reference_set}`. |
| `change` | `programme_completed`, `joined_programme`, `left_programme` or `reference_set_changed`. |
| `source` | `admin` when the study notes an administrator's change at the moment it is made, or `page` when the person's page learns of it (on the training path, or on coming back to My recordings). |
| `by` | With `source` `admin`: the administrator who made the change. |

One change can appear twice, once when the administrator made it and once when the person's page
saw it. The study writes the `admin` events only into the person's visits that are open and began in
the last 24 hours. A change seen by the page from a finished programme is `programme_completed`; the
study, which writes at the moment of an administrator's change, never writes that one.

**Comes near:** [`training_path_opened`](#training_path_opened).

**Older logs:** none before `schema_version` 1.2.0; in those logs `programme` and the reference set
stayed in the header of every visit of a trainee still enrolled, even after the programme was
finished.

### `questionnaire_answered`

The sign-up questionnaire saved, at the first sign-in or when the answers were changed from the home
page. Nothing else on the questionnaire's page is logged: the log pauses while it is open, so
opening it and leaving without saving leaves no trace.

| Field | Meaning |
|---|---|
| `n_answered` | How many questions were answered ("Prefer not to say" counts); never an answer. |

**Older logs:** none before 30 October 2026.

### `admin_area_opened`

The person went into the admin area. The log pauses there: nothing done in the admin area is
logged, not even clicks, until the person leaves it. A study's records of what administrators do are
in its audit log, not in the interaction logs.

**Comes near:** [`admin_area_closed`](#admin_area_closed), which follows when the person leaves.

### `admin_area_closed`

The person left the admin area for any page that is logged (the expert area, the home page, a
recording). Its `t` minus that of the [`admin_area_opened`](#admin_area_opened) before it is the
time spent in the admin area.

### `log_closed`

The last line of a visit, written once, by the study, when the visit ends. The page sends any events
it has not sent yet with the request that closes the visit, so they all come before it. A visit
whose page stopped without closing, after a crash or a lost connection, has no `log_closed`.

| Field | Meaning |
|---|---|
| `reason` | `sign_out`, `page_closed`, or `browsing_left` for a visit of an expert looking for training recordings. |

**Older logs:** before `schema_version` 1.3.0 a visit that ended normally could close with two
`log_closed` lines, the page's and the study's.

### `error`

An unexpected error on the page: a fault in ElectroTag, never anything the person did. At most 20
are logged in a visit.

| Field | Meaning |
|---|---|
| `kind` | `error`, or `unhandled_rejection` for a failure that nothing caught. |
| `name` | The error's name, such as `TypeError`. |
| `message` | The error's message, at most 200 characters, with anything shaped like an email address replaced by `[email]`. |
| `file`, `line`, `column` | Where in ElectroTag's code it happened, when known (the last parts of the file's path). |

**Older logs:** none before `schema_version` 1.3.0.

### `log_problem`

The log itself is missing something, so that a gap in a log is never silent.

| Field | Meaning |
|---|---|
| `problem` | `events_lost`. |
| `lost` | How many events never reached the study, by why: `study_unreachable` when more than 5000 waited while the study could not be reached and the oldest were dropped, `not_sent` when the last events could not be sent as the page closed or the person signed out. |
| `lost_in` | The visit the lost events belonged to. |

Events lost as a visit ends cannot be logged in that visit, so the browser keeps their number and
logs it at the start of the same person's next visit in the same browser, with `lost_in` naming the
earlier visit.

**Comes near:** [`visit_started`](#visit_started), for a loss carried over from an earlier visit.

**Older logs:** none before `schema_version` 1.3.0.

## Recordings and drafts

### `recording_loading`

The study recognised a file the person opened as one of its recordings, and the recording is about
to open (for annotating, for reading feedback, or for any other view).

| Field | Meaning |
|---|---|
| `recording_id` | The recording, as the study names it. |
| `match` | How the file was recognised: `matched` by its fingerprint, or `matched_metadata` by its timing and channels when its bytes differ from the study's copy. |
| `file_name` | The name of the file opened. |
| `size_bytes` | Its size. |

**Comes near:** [`recording_opened`](#recording_opened) after it, or [`load_failed`](#load_failed)
before it when the file could not be read.

### `recording_opened`

A recording is on the screen. Most views of the EEG begin with it: annotating (study work and the
training programme), reading the feedback on reviewed work, the review after a practice recording,
an adjudication, an expert's try or own version of a Correct the marks exercise, the platform tour,
and an expert looking at a recording for training. A correction, a replay and everyone's marks do
not: they begin with [`correction_started`](#correction_started),
[`replay_opened`](#replay_opened) and [`overlay_opened`](#overlay_opened), so they never count as
anyone's annotation.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `segment` | The kind of view, when it is not annotating: `feedback`, `review` (the review after a practice recording), `corrections_review` (a trainee's result after a Correct the marks exercise), `adjudication`, `planted` (an expert's try or own version of an exercise), `tour`, or `browse`. |
| `match` | As in [`recording_loading`](#recording_loading), for annotating and for feedback. |
| `session_id` | The session's ID, which its saved files carry too. |
| `mode` | The recording's mode: `standard`, `guided`, `practice` or `assessment`; `review` in the review after a practice recording and in a trainee's result after Correct the marks; `tryout` in the tour and in an expert's try or own version of an exercise, whose marks are never saved as work; `browse` for looking for training recordings. An adjudication opens in mode `standard`. |
| `context_id` | The reference set the recording was opened for; empty for standard work. |
| `duration_s`, `sfreq`, `n_samples`, `format` | The recording's length in seconds, sampling rate, number of samples and file format. |
| `n_channels_shown`, `n_channels_hidden` | The channels in the montage, and those left out of it. |
| `filters` | The viewing filters in words, such as "1 Hz high-pass, 50 Hz notch and harmonics", or "no high-pass, no notch". |
| `filter_settings` | The same as numbers: `highpass_hz`, `notch_hz`, `notch_harmonics` and `method`, as in [`state`](#state). |
| `original_events` | How many events the recording's own files carry. |
| `resumed` | True when an unfinished draft was continued. |
| `annotations_restored` | How many annotations came back from that draft, leaving out any whose type is no longer in the catalogue; 0 when no draft was continued, including a revision, whose starting number is in [`revision_started`](#revision_started). |
| `window_px` | The browser window's width and height in pixels. |
| `comfort` | The annotator's display choices: `trace` (thin, normal or thick), `names` and `panel` (normal or large). |
| `overlay` | Whether the recording opened in the overlay. |
| `value_readout` | Whether it opened with the value under the pointer shown. |
| `elapsed_restored_s` | For work that is saved: the time worked before, when a draft was restored. |
| `viewed_fraction` | For work that is saved: the share of the recording viewed so far (0 for a new start). |
| `revision` | For a revision: the version a submission will save. |
| `task_window` | For a task on a part of a recording: `start_s` and `end_s` of the part. |
| `from_browsing`, `from_browsing_choice` | For an expert who first marked the recording while looking for training recordings: how many of the annotations it opens with were made then, and whether they were taken as they are, edited or set aside (`accept`, `edit` or `fresh`, with `from_browsing` 0). |
| `unit_id` | For an adjudication: the unit adjudicated. |
| `version` | For feedback: the saved version shown. |
| `set_id` | For an expert's try of an exercise: the reference set. |
| `dataset_id` | For looking at a recording for training: the dataset it is in. |

**Comes near:** [`recording_loading`](#recording_loading) before it;
[`annotations_snapshot`](#annotations_snapshot) and [`viewer_ready`](#viewer_ready) at once after
it; [`revision_started`](#revision_started) for a revision; [`electrode_positions`](#electrode_positions)
and [`topomap_available`](#topomap_available) soon after; and later
[`recording_finished`](#recording_finished) or [`closed_without_saving`](#closed_without_saving).

**Older logs:** `context_id` since `schema_version` 1.2.0; before that the reference set comes from
the header.

### `viewer_ready`

The viewer is on the screen and the clock of the recording starts. No fields of its own. It follows
[`recording_opened`](#recording_opened) and any [`annotations_snapshot`](#annotations_snapshot).

### `annotations_snapshot`

The annotations present when a view opens, logged at once after its
[`recording_opened`](#recording_opened) (or [`correction_started`](#correction_started)) whenever
there are any, so that a replay starts from them. A long list is split over several events.

| Field | Meaning |
|---|---|
| `part`, `n_parts` | This part's number and how many parts there are: at most 60 annotations go in one part, to keep each event within the study's size limit. |
| `n_total` | The number of annotations in all. |
| `reason` | Where they came from: `draft` (an unfinished draft continued), `revision`, `correction` (the work an expert is correcting), `correct` (the copy of a Correct the marks exercise), or the kind of view, such as `annotate`. |
| `annotations` | Each annotation, summarised as in [`annotation_created`](#annotation_created). |

Where `annotations_restored` in `recording_opened` is only a count, and only for a draft, the
snapshot lists the annotations themselves, whatever their source; after a restored draft its
`n_total` equals `annotations_restored`. A part whose annotations name many channels each can pass
the study's size limit of 16 KB, and the study then leaves it out of the log.

**Older logs:** none before 30 October 2026.

### `autosave`

A draft sent to the study while annotating.

| Field | Meaning |
|---|---|
| `n_annotations` | The number of annotations in the draft. |

**Comes near:** [`draft_not_sent`](#draft_not_sent) when drafts stop reaching the study.

### `recording_finished`

A recording saved with Save and Finish, logged once the study has the save.

| Field | Meaning |
|---|---|
| `session_id` | The same ID the save carries. |
| `attempt` | The version saved. |
| `n_annotations` | The number of annotations saved. |
| `counts_by_label` | How many of each type. |
| `elapsed_s` | The time worked on the recording, pauses left out and the work of earlier visits carried in a draft included. |
| `viewed_fraction` | The share of the recording that was on the screen, from 0 to 1, leaving out stretches without data (for work that is saved). |
| `paused_s` | The seconds paused during this opening of the recording only (pauses of earlier visits are not carried over). |
| `n_pauses` | The number of those pauses. |
| `version` | For a revision: the version saved. |

**Comes near:** [`coverage_check`](#coverage_check), [`uncertain_check`](#uncertain_check) and
[`confidence_check`](#confidence_check) before it; [`resume`](#resume) with `via` `save` when it
ended a pause; [`revision_submitted`](#revision_submitted) after it for a revision;
[`milestone_reached`](#milestone_reached) when game elements are on.

### `closed_without_saving`

A recording closed without Save and Finish.

| Field | Meaning |
|---|---|
| `n_annotations` | The number of annotations when it closed. |
| `kept` | True when the draft was kept (Close and finish later), false when the annotations were deleted (Discard and close). |
| `revises` | For a revision kept to finish later: the version it revises. |

A recording set aside with a problem report closes without this event (see
[`problem_reported`](#problem_reported)).

### `load_failed`

A recording's files could not be read.

| Field | Meaning |
|---|---|
| `kind` | `read`. |
| `reason` | The error's message. |

### `draft_discarded`

A draft was offered for restoring and the person chose Start afresh (or Start again from the saved
version, for a revision). The work is set aside in the browser tab, and Bring it back in the
Annotations tab returns it ([`discarded_work_restored`](#discarded_work_restored)).

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `n_annotations` | The annotations in the draft declined. |
| `elapsed_s` | The time worked in it. |
| `revises` | For a revision: the version it revises. |

### `discarded_work_restored`

Bring it back in the Annotations tab: work set aside with Start afresh returns.

| Field | Meaning |
|---|---|
| `n_annotations` | The annotations brought back. |
| `elapsed_s` | The time worked in them. |
| `replaced` | The number of annotations they replaced. |

**Comes near:** [`annotations_reset`](#annotations_reset) just before it, which records the same
change of the annotations.

### `draft_not_sent`

Drafts stopped reaching the study; logged once until one reaches it again. The draft stays in the
browser meanwhile.

| Field | Meaning |
|---|---|
| `online` | Whether the browser believed it was connected. |

### `draft_sent_again`

A draft reached the study again after [`draft_not_sent`](#draft_not_sent). No fields of its own.

## Where recordings come from

### `recordings_folder`

Something happened with the recordings folder, the folder of recordings a person can link to
ElectroTag so that each recording opens without choosing its file. Neither the folder's name nor
any file's name is ever logged.

| Field | Meaning |
|---|---|
| `action` | `chosen` or `forgotten` for the folder; `found` when a recording was found in it, `missing` when it was not there; `allowed` or `refused` for the browser's answer when asked again; `gone` when the folder kept from an earlier visit was no longer there. |
| `mode` | `kept` where the browser keeps the folder between visits (Chrome and Edge on a computer), or `visit` where it is chosen afresh on each visit (Safari, Firefox). |

The browser keeps the folder between visits but not the permission to read it. On a later visit,
the first time a recording is wanted from the folder, the page offers Open it from my recordings
folder, and pressing it makes the browser ask whether ElectroTag may read the folder again. `allowed`
means the browser then allowed it; `refused` means it did not, because the person declined or closed
the question, or because the browser did not ask. Nothing is logged if the person chooses the file
instead, and the question never comes up in mode `visit`. The admin area's Use my recordings folder
can ask the same question, but the admin area is not logged.

### `link_fetched`

A recording's files downloaded from a link (Open from a link, or the study's online repository).
The link itself is a secret and is never logged.

| Field | Meaning |
|---|---|
| `service` | `dropbox`, `onedrive`, `sharepoint`, `google`, `nextcloud`, or `web` for any other address. |
| `files` | The number of files downloaded. |
| `size_bytes` | Their size together. |
| `from` | `pasted` for a link the person pasted, `repository` for the links the study keeps of the recording in its online repository, which the page fetches by itself. |

**Older logs:** no `from` before `schema_version` 1.6.0 (every link was pasted).

### `link_failed`

A link could not be opened.

| Field | Meaning |
|---|---|
| `service` | As in [`link_fetched`](#link_fetched), or empty when the link could not be read at all. |
| `kind` | Why: for example `refuses` or `blocked` (the service does not let other pages read its files), `page` (the link opens a web page instead of the file), `not_found`, `not_public`, `too_large`, `interrupted`, `offline`, `aborted` (stopped), or a link that is not one: `not_a_link`, `insecure`, `folder`, `not_a_file`, `empty`. |
| `status` | The service's HTTP status, or 0. |
| `from` | As in [`link_fetched`](#link_fetched). |

**Comes near:** [`link_fallback`](#link_fallback).

**Older logs:** no `from` before `schema_version` 1.6.0 (every link was pasted).

### `link_fallback`

The next step after a link could not be opened: downloading the file in a new tab, or choosing the
downloaded file.

| Field | Meaning |
|---|---|
| `step` | `download` or `choose`. |
| `service` | With `download`: the service. |

### `device_kept`

A copy of a recording kept on this device, so that it opens again without downloading (when the
person chose to keep recordings).

| Field | Meaning |
|---|---|
| `files` | The number of files kept. |
| `size_bytes` | Their size. |
| `source` | Where the files came from: `chosen`, `link` or `folder`. |
| `store` | The browser's storage used: `opfs` or `idb`. |
| `electrodes` | Whether electrode files were kept with it. |

**Comes near:** [`device_persist`](#device_persist) after the first copy kept.

### `device_persist`

After the first copy kept on a device, the page asks the browser to keep its copies for good rather
than clear them when space runs short.

| Field | Meaning |
|---|---|
| `granted` | The browser's answer. |

### `device_full`

No room to keep a copy of the recording just opened (the recording opens all the same).

| Field | Meaning |
|---|---|
| `size_bytes` | The size that did not fit. |

**Comes near:** [`dialog_shown`](#dialog_shown) for the dialog This device is full, and
[`device_removed`](#device_removed) if finished recordings were removed to make room.

### `device_keep_failed`

A copy could not be kept for another reason.

| Field | Meaning |
|---|---|
| `reason` | The kind of error. |

### `device_opened`

A recording opened from the copy kept on this device.

| Field | Meaning |
|---|---|
| `files` | The number of files read. |
| `size_bytes` | Their size. |

### `device_removed`

Copies of recordings removed from this device. Annotations and results are never affected.

| Field | Meaning |
|---|---|
| `reason` | `one` (Remove on one recording), `finished` (the finished recordings), `all`, `finished_recording` (removed after Save and Finish, as the person chose), `sign_out` (removed at signing out), or `broken` (a copy that could not be read). |
| `count` | The number of recordings removed. |
| `size_bytes` | The space freed. |
| `in_use` | Recordings left because a tab had them open. |

## Revisions, problem reports and feedback on saved work

### `revision_started`

A revision begun: an annotator opened a recording they finished to submit it again as a new
version. It follows the revision's [`recording_opened`](#recording_opened).

| Field | Meaning |
|---|---|
| `session_id` | The session. |
| `recording_id` | The recording. |
| `version` | The version a submission will save. |
| `revises` | The version opened. |
| `revises_saved_at` | When that version was saved. |
| `annotations_loaded` | The annotations the revision starts with. |
| `resumed` | True when a draft of the revision was continued. |

### `revision_submitted`

A revision submitted. It follows the revision's [`recording_finished`](#recording_finished).

| Field | Meaning |
|---|---|
| `session_id`, `version`, `revises` | As in [`revision_started`](#revision_started). |
| `n_annotations` | The annotations saved. |
| `changed` | Whether they differ from the version revised. |
| `elapsed_s` | The time spent revising. |

### `revision_left`

Leave without changes in a revision.

| Field | Meaning |
|---|---|
| `session_id`, `revises` | As in [`revision_started`](#revision_started). |
| `changed` | Whether changes were made and then discarded. |
| `elapsed_s` | The time spent revising. |

### `revision_answer_lost`

A revision that was most likely saved although the page never heard so. Submit the revision got no
answer from the study (the connection dropped, or the study failed once), the annotator pressed it
again, and the study refused the second press because it already held a newer version than the one
opened. That newer version is almost certainly the first submission, so the page tells the
annotator their revision was probably saved, points them to their history to check, and closes the
recording; no [`revision_submitted`](#revision_submitted) follows.

| Field | Meaning |
|---|---|
| `session_id`, `revises` | As in [`revision_started`](#revision_started). |

### `problem_reported`

A problem with a recording reported to the study team, from the home page or from the annotation
view. The note written with it goes to the study team and never to the log.

| Field | Meaning |
|---|---|
| `recording_id`, `mode` | The recording and its mode. |
| `reason` | `file_wont_open`, `wrong_recording`, `bad_channels`, `too_noisy` or `other`. |
| `outcome` | `noted`, to carry on, or `unusable`, to set the recording aside (only for an unfinished study recording). |
| `where` | `home` or `annotate`. |
| `already` | True when the study had kept that report already (a report sent again). |
| `note_length` | The number of characters of the note. |

A recording set aside from the annotation view closes at once, its draft kept in the browser,
without [`closed_without_saving`](#closed_without_saving); it counts as finished for the annotator's
progress, and the study team can give it back to them.

### `problem_report_failed`

A problem report that did not reach the study.

| Field | Meaning |
|---|---|
| `recording_id`, `reason`, `outcome` | As in [`problem_reported`](#problem_reported). |
| `code` | The study's error code, when it answered. |

### `feedback_shown`

The feedback on reviewed work opened: a lead annotator's review of a recording the annotator saved
(Agree, Caveat or Comment on each annotation, sometimes with a note), shown read only or beside a
revision.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `reviews` | The number of reviews shown. |
| `items` | The items of feedback (reviewed annotations, and stretches commented on without one). |
| `kind` | `feedback` when read only, `annotate` beside a revision. |

**Comes near:** [`recording_opened`](#recording_opened) with `segment` `feedback` before it;
[`feedback_item_jumped`](#feedback_item_jumped); [`feedback_closed`](#feedback_closed).

### `feedback_item_jumped`

Going to one item of the feedback, by choosing it in the list or with N and P: the EEG moved to it
and nothing changed. N on the last item, or P on the first, logs that item again.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `status` | The item's status in the review. |
| `onset_s` | Where it starts. |
| `item` | Its place in the list, counting from 1. |

### `feedback_closed`

The feedback closed.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `to` | `home`, or `revision` when the annotator opened the recording to revise it. |

### `correction_feedback_shown`

An annotator opened an expert's correction of their saved work: the expert's new version, with a
reason for each change.

| Field | Meaning |
|---|---|
| `correction_id` | The correction. |
| `recording_id` | The recording. |
| `attempt` | The version corrected. |
| `n_changes` | The changes the expert made. |
| `standing` | `single`, or `adjudicated` once several experts' corrections of the same version were settled. |

**Comes near:** [`correction_feedback_item_jumped`](#correction_feedback_item_jumped),
[`correction_outcome_opened`](#correction_outcome_opened), and [`key_sheet_shown`](#key_sheet_shown)
with `view` `correction_feedback` for its ? key. There is no event for closing it.

### `correction_feedback_item_jumped`

Going to one change of the correction, by choosing it in the list or with N and P.

| Field | Meaning |
|---|---|
| `correction_id` | The correction. |
| `change` | The kind of change: `added`, `removed` or `changed`. |
| `reason` | The reason the expert gave, or null. |
| `item` | Its place in the list, counting from 1. |

### `correction_outcome_opened`

Where the experts disagreed opened, for a correction settled by adjudication.

| Field | Meaning |
|---|---|
| `places` | The places where the experts disagreed. |
| `via` | `history` when opened from the annotator's history; absent otherwise. |

## Own files, the artifact guide and milestones

### `own_results_downloaded`

An annotator downloaded their own saved files of a recording, from the Saved dialog or the History.

| Field | Meaning |
|---|---|
| `recording_id`, `mode` | The recording and its mode. |
| `version` | The version downloaded. |
| `n_files` | The number of files. |
| `as` | `zip` or `files`. |

### `guide_opened`

The artifact reference guide opened.

| Field | Meaning |
|---|---|
| `where` | `panel` (the annotation view's Guide tab, logged once per recording opened), `tab` (Open in a new tab), or `page` (the guide shown as a page of its own, as in that new tab). |
| `label` | The type it opened at, or null. |

### `guide_search`

A search in the guide. What was typed is never logged.

| Field | Meaning |
|---|---|
| `n_chars` | The length of what was typed. |
| `n_matches` | The types found. |

### `guide_printed`

Print pressed on the guide's own page (the Guide tab of the annotation view has no Print button).
The page draws every type's example and opens the browser's print dialog, so the event shows that
printing was asked for: a dialog cancelled or saved as a PDF logs the same, and printing from the
browser's own menu or keys is not logged. No fields of its own.

### `milestone_reached`

A milestone reached by a Save and Finish, when the study's game elements are on; logged once, just
after the save that reached it, when the home page celebrates it.

| Field | Meaning |
|---|---|
| `milestone` | Its identifier, such as `recordings-10`, `streak-3`, `thorough-5` or `team-50`. |
| `kind` | `recordings`, `streak`, `thorough` or `team`. |
| `name` | Its name as shown. |
| `target` | The number it stands for (for `team`, a share of the team's recordings). |

### `goal_set`

The annotator set their weekly goal or removed it.

| Field | Meaning |
|---|---|
| `goal_per_week` | The goal, or null when it was removed. |

### `leaderboard_visibility`

The annotator chose whether they appear on the leaderboard.

| Field | Meaning |
|---|---|
| `shown` | True to appear, false to be hidden. |

## Mouse, touch and keys

### `mouse_press`

A mouse button, a finger or a pen pressed anywhere in ElectroTag.

| Field | Meaning |
|---|---|
| `button` | `left`, `middle`, `right`, `back` or `forward`. |
| `pointer` | `mouse`, `touch` for a finger, or `pen` for a stylus such as the Apple Pencil. |
| `modifiers` | The keys held: `Shift`, `Ctrl`, `Alt`, `Meta`. |
| `widget` | The kind of control pressed, such as `button`, `a`, `input`, `select`, `canvas`, `tr`, or a role such as `div:menuitem` or `button:tab`. |
| `name` | The control's name, when it has one. |
| `text` | The text of a button, link, menu item, tab or option (at most 80 characters). |
| `input_type` | For a field: its type, such as `text`, `number` or `checkbox`. |
| `row`, `item` | For a row of a list or table: its place (from 0) and its first cell's text. |
| `top_window` | The page: `home`, `annotate`, `training`, `review`, `quiz`, `expert-queue` and so on. |
| `x`, `y` | The position in the window, in pixels. |
| `area` | Over the EEG: `eeg`, `channel_names` or `axes`; or `overview` on the overview bar. |
| `eeg_t`, `eeg_channel` | Over the EEG: the time under the pointer in seconds, and the channel. |
| `overview_t` | On the overview bar: the time in seconds under the pointer. |

The overview bar is the thin strip under the EEG that stands for the whole recording, from start to
end. It shows each annotation in its type's colour, a tick for each of the recording's own events,
the stretches without data, the parts not yet viewed and, in an outlined box, the stretch on the
screen; a click or a drag on it moves the EEG there.

**Comes near:** [`mouse_release`](#mouse_release), and whatever the press did.

### `mouse_release`

The release of a press, with the same fields as [`mouse_press`](#mouse_press), and after a press on
the EEG `drag_px`, the distance in pixels from where it was pressed.

### `double_click`

A double click, with the fields of [`mouse_press`](#mouse_press) (`button` is always `left`). On a
touch screen the viewer recognises a finger's double tap itself, and what it did carries `via`
`eeg_double_tap`.

### `wheel`

The mouse wheel or a trackpad's scroll, summed over a tenth of a second, since a trackpad sends many
small movements.

| Field | Meaning |
|---|---|
| `dx`, `dy` | The movement sideways and up or down. |
| `modifiers` | The keys held. |
| `area`, `eeg_t`, `eeg_channel`, `overview_t` | As in [`mouse_press`](#mouse_press), where the burst began. |

On the EEG the wheel alone changes the amplitude, Shift with the wheel or a sideways movement on a
trackpad moves along time, Ctrl or ⌘ with it (a trackpad's pinch) shows more or less time, and Alt
scrolls through the channels. The [`view`](#view) that follows says what changed.

**Older logs:** before 30 October 2026 the wheel alone moved along time and Shift with the wheel
moved through the channels.

### `key`

A key pressed. Keys pressed in a text field are left out, so nothing typed is recorded, and so are
keys pressed on their own such as Shift.

| Field | Meaning |
|---|---|
| `key` | The key: a letter in capitals, a digit, `Space`, or a name such as `ArrowLeft`, `Escape` or `Delete`. |
| `modifiers` | The keys held with it. |
| `widget` | The kind of control that had the focus. |
| `auto_repeat` | True for a repeat while the key is held down. |

**Comes near:** [`shortcut`](#shortcut), when the key did something.

### `shortcut`

A key that did something, with what it did.

| Field | Meaning |
|---|---|
| `key` | The key. |
| `action` | What it did, for example `Type 3:` with the type's name, `Mark start, then end`, `Next annotation`, `Pause`, `Reason clear_artifact` (an adjudication's reason) or `Reason: Wrong type` (a correction's). |

### `field_edited`

A field was changed: logged when the change is finished, such as when the field loses the focus,
never as each key is pressed. What is typed into a text field is never recorded, and nothing at all
from a password field.

| Field | Meaning |
|---|---|
| `widget` | The field's type: `text`, `number`, `checkbox`, `radio`, `select`, `textarea` and so on. |
| `name` | Its name. |
| `placeholder` | Its placeholder text. |
| `title` | The title of the dialog it is in, or the page. |
| `value` | Only for a number field, a tick box (true or false), a radio button or a drop-down list: the value chosen. |

### `pointer`

The pointer's place while it moves over the EEG or the overview bar, at most `pointer_hz` times a
second (the study's setting, 5 by default; 0 records none). A pointer that stays still records
nothing, even while the EEG scrolls under it, and the first movement after it comes onto the EEG
only starts the count.

| Field | Meaning |
|---|---|
| `area`, `eeg_t`, `eeg_channel`, `overview_t` | As in [`mouse_press`](#mouse_press). |
| `dist_px` | The distance travelled since the previous record, in pixels. |

**Older logs:** before 11 December 2026 a study that set `pointer_hz` to 0 still recorded the
pointer five times a second.

## What is on screen

### `view`

What the EEG shows, logged once scrolling, zooming or scaling has settled for a quarter of a second,
and each time in full, so that any one `view` says exactly what was on the screen. A quick scroll
past something and back leaves no `view`.

| Field | Meaning |
|---|---|
| `t_start`, `duration` | The stretch of time shown, in seconds. |
| `ch_start`, `n_channels` | The first row on the screen (from 0) and how many rows are shown. |
| `first_channel`, `last_channel` | The names of the first and last channels on the screen. |
| `scale_factor` | The amplitude scale, 1 at the start. |
| `butterfly` | True while the overlay draws the channels on one shared axis. |
| `cause` | What moved the view (below). |
| `channels_shown` | While only some channels are shown: how many. |
| `montage_rows` | While only some channels are shown: the places in the montage (from 0) of the channels on the screen. |

`cause` is `key`, `wheel`, `touch` (two fingers on the EEG), `button` (the buttons under the EEG on a
touch screen), `toolbar` (the time scale and amplitude buttons), `overview` (the overview bar),
`drag` (the channels scrolled while drawing a mark near the edge), `selection` (a mark selected while
off the screen, brought into view), `jump` (Go to, or a double click in the list, taking the view to
a mark or an item), `go_to_time`, `show_all` and `show_all_back`, `unviewed` (Next part not yet
viewed, or Go to the first part of the check before Save and Finish), `topomap` (an electrode clicked
on the topographic map), `overlay_switched`, `channels_shown` (Show some channels), `overlay` (a place
chosen in everyone's marks), `coach` (a step of guided training), `bounds` (kept within a task's part
of the recording), `restore` (the view a draft was left at) or `code` (anything else). When several
changes settle into one `view`, it gives the cause of the last.

Changing the side panel's width draws the same view wider or narrower and logs no `view`.

**Comes near:** [`state`](#state) with `overlay` or `shown_channels`, which a `view` follows;
[`go_to_time`](#go_to_time), [`show_all`](#show_all), [`next_unviewed`](#next_unviewed).

**Older logs:** no `cause` before `schema_version` 1.5.0.

### `window_activated`

The page gained the focus (the person came back to it from another program or tab).

| Field | Meaning |
|---|---|
| `top_window` | The page. |
| `title` | The browser tab's title, which names the recording while one is open. |

### `window_deactivated`

The page lost the focus, with the fields of [`window_activated`](#window_activated).

### `app_state`

The page hidden (another tab in front, the window minimised, the screen locked) or shown again.

| Field | Meaning |
|---|---|
| `state` | `hidden` or `active`. |

**Comes near:** [`pause`](#pause) with `reason` `hidden`, when a recording was open and the page
stayed hidden for more than ten seconds.

### `idle_start`

No input (mouse, wheel, keys or pointer movement) for the study's `idle_after_s` seconds (30 by
default), while the page is in sight. This is the idle threshold of the activity tables; a
recording's own pause after some minutes without input is a [`pause`](#pause).

| Field | Meaning |
|---|---|
| `last_input_t` | The `t` of the last input. |
| `after_s` | The threshold. |

### `idle_end`

The first input after [`idle_start`](#idle_start).

| Field | Meaning |
|---|---|
| `idle_s` | The seconds since the last input before it. |

## Pauses, breaks and what has been viewed

### `pause`

The clock of a recording stopped.

| Field | Meaning |
|---|---|
| `reason` | `button` or `key` when the person paused; `idle` after the study's minutes without input (3 by default); `hidden` when the page was out of sight for more than ten seconds; `break` for Take a break. |
| `elapsed_s` | The time worked on the recording so far, a running total that the pause does not change. |
| `idle_s` | For `idle`: the seconds since the last input. The study's idle minutes still count as work, and any beyond them (a computer that slept with the page on the screen) do not, since the pause starts when those minutes ran out. |
| `hidden_s` | For `hidden`: the seconds since the page was hidden, none of which count as work, since the pause starts when the page was hidden. |

**Comes near:** [`resume`](#resume), which ends it; [`break_reminder_closed`](#break_reminder_closed)
with `choice` `paused` when a pause put the reminder away.

### `resume`

The clock started again.

| Field | Meaning |
|---|---|
| `reason` | The pause's reason. |
| `paused_s` | How long that one pause lasted. |
| `via` | `button` or `key`, or `save` or `close` when Save and Finish or Close ended the pause. |
| `counts_as_break` | True for Take a break, or a pause of five minutes or more. |
| `elapsed_s` | The time worked so far, the same as in the `pause` it ends. |

### `break_reminder`

The reminder to take a break, after the study's minutes of work without one (50 by default).

| Field | Meaning |
|---|---|
| `worked_s` | The seconds worked since the last break. |
| `interval_s` | The study's interval between breaks. |

### `break_reminder_closed`

How the reminder was answered.

| Field | Meaning |
|---|---|
| `choice` | `take_break`, `remind_later`, or `paused` when a pause put it away. |

### `next_unviewed`

Next part not yet viewed (U, or its button, in work that is saved) showed the next stretch of the recording that has not
been on the screen.

| Field | Meaning |
|---|---|
| `from_s`, `to_s` | The stretch shown. |
| `n_unviewed` | The stretches left. |
| `partly_viewed` | True when the stretch had been on the screen, but only while some good channels were hidden. |
| `via` | `key` or `button`. |

### `coverage_check`

The check before Save and Finish when parts of the recording have not been on the screen, with the
dialog Parts not yet viewed.

| Field | Meaning |
|---|---|
| `viewed_fraction` | The share viewed, from 0 to 1. |
| `n_unviewed` | The stretches not viewed. |
| `n_partly_viewed` | How many of those were seen only with some good channels hidden. |
| `unviewed_s` | Their length in seconds. |
| `choice` | `save` for Save anyway, `goto` for Go to the first part, or `cancel` for Keep annotating. |

**Comes near:** [`dialog_shown`](#dialog_shown) and [`dialog_closed`](#dialog_closed) for the dialog
itself, just before it.

### `uncertain_check`

The check before Save and Finish when marks are still of the type Uncertain.

| Field | Meaning |
|---|---|
| `n_uncertain` | The Uncertain marks. |
| `n_annotations` | All the annotations. |
| `choice` | `save`, `goto` for Go to the first, or `cancel`. |

## Viewing tools and settings

### `state`

A setting changed by one action, written at once and holding only what changed. The settings of the
view and of the annotation tools share this one event; which field is present says which setting it
is, and each carries `via`. A setting that changes what is on the screen can appear here and in the
[`view`](#view) that follows.

| Field | Meaning |
|---|---|
| `filters` | The viewing filters now in force: `highpass_hz`, `notch_hz`, `notch_harmonics` (null for a filter that is off) and `method` (`fir`). |
| `filter` | With `filters`, from the toolbar's No high-pass and No notch: `highpass` or `notch`. |
| `applied` | With `filter`: false when the press showed the EEG without that filter, true when it brought it back. A change in the side panel's viewing options has neither `filter` nor `applied`, since it can also change only the notch frequency or its harmonics; compare `filters` with those before (or with `filter_settings` in [`recording_opened`](#recording_opened)). |
| `overlay` | The overlay switched on or off (Overlay in the toolbar, or O): every channel on the screen drawn on one shared axis, as a butterfly plot, so that an artifact reaching many channels at once stands out as a dark band. Only the display changes; marks made in it apply to the whole montage. `via` is `key` or `button`. |
| `isolated_channel` | One channel shown alone in the overlay (its name), or null when all are shown again. Showing a channel alone switches the overlay on first. `via` is `key`, `button`, `menu`, the input that chose it, or `view` when moving the channels on the screen took the channel shown alone with it. |
| `shown_channels` | Only some channels shown (their names), or null when all are shown again; with `n_channels_shown`. `via` is `key` for S and Shift+S, `button`, `menu`, `dialog`, or `coverage_check` when Go to the first part of the check before Save and Finish showed them all. |
| `value_readout` | The value under the pointer switched on or off (V, or its button). The values it shows are never logged. |
| `side_panel` | The side panel widened, narrowed or hidden: `width_px` and `hidden`. `via` is `drag` for its edge dragged, `key` for the arrow keys on the edge, `reset` for a double click back to the usual width, or `button` for the button that hides or shows it. |
| `channel_colours` | The colouring of the channels: `off`, `region`, `side` or `type`. |
| `comfort` | The display comfort: `trace`, `names` and `panel`. |
| `original_layer` | In an expert's correction: the dashed outlines of the saved version shown or hidden (L, or Hide the original). |
| `current_label` | The type chosen for the next mark. |
| `scope` | Whether the next mark is for the whole montage or chosen channels. |
| `selected_channels` | The channels chosen for the next mark. A drag down the channel names gives one event, with the channels chosen when the drag ends (`via` `channel_names_drag`). |
| `drawing_enabled` | Whether marking is on. |
| `mark_start_s` | The start of a mark begun with M, or null when it was cancelled. |
| `via` | What caused the change: see [How a change says what caused it](#how-a-change-says-what-caused-it). |

The `original_layer` outlines only keep in sight where the annotator's marks were, so that a mark
removed or moved stays visible; the marks being corrected stay on the screen either way, and the
correction's list of changes shows every difference. The view opens with the outlines shown and does
not log that, so a correction with no such event had them shown throughout.

**Older logs:** `side_panel` since 9 November 2026.

### `selection`

The selected annotation changed.

| Field | Meaning |
|---|---|
| `annotation_id`, `label` | The first annotation selected, or null when nothing is. |
| `n_selected` | How many are selected. |
| `via` | What caused it. |

### `channel_selection_cleared`

Clear channel selection.

| Field | Meaning |
|---|---|
| `n_cleared` | The channels that were chosen. |
| `via` | `key` for X, `button` or `menu`. |

### `go_to_time`

Go to time used. What was typed is never logged, only where the view went.

| Field | Meaning |
|---|---|
| `valid` | False when what was typed could not be read as a time (nothing more is logged). |
| `t_s` | The time the view went to, in seconds. |
| `clamped` | True when the time typed lay outside the recording and the start or end was used instead. |
| `via` | `key` for G, `button` for the touch button. |

### `show_all`

Show all put the whole recording on the screen, or the view went back to where it was. A view
opened this way does not count as viewed.

| Field | Meaning |
|---|---|
| `on` | True when Show all was switched on, false when the view went back. |
| `duration_s` | With `on` true: the seconds shown. This is the recording's length, except in a task on a part of a recording, where Show all shows that part with a second either side and `duration_s` is the length of that stretch. |
| `via` | `key` or `button`. |

**Older logs:** before 11 December 2026, Show all in a task on a part of a recording counted the part
as viewed.

### `channel_bad`

A channel marked bad for the whole recording, or good again. The channels marked bad when the
recording is saved go into its annotation files.

| Field | Meaning |
|---|---|
| `channel` | The channel. |
| `bad` | True or false. |
| `n_bad` | The channels marked bad afterwards. |
| `via` | The menu or the chooser that changed it, or `undo` and `redo`. |

## The channel chooser, electrodes and the topographic map

### `channel_chooser_view`

The channel chooser switched between its list and its map.

| Field | Meaning |
|---|---|
| `view` | `list` or `map`. |

### `channel_map`

A change made on the channel chooser's map. A box or a button names no channels, only their number;
the channels finally chosen are in the [`state`](#state) (`selected_channels`) or the
[`annotation_channels_changed`](#annotation_channels_changed) that follows OK.

| Field | Meaning |
|---|---|
| `action` | `toggle` for a click or tap on one electrode; `box` for a box dragged with the mouse or the Pencil; `all`, `none` and `invert` for the buttons; `zoom`. |
| `channel`, `chosen` | For `toggle`: the electrode, and whether it is now chosen. |
| `chosen`, `pointer` | For `box`: whether the box chose or left out, and the pointer used. |
| `zoom` | For `zoom`: the new zoom. |
| `n_changed` | The channels whose choice changed. |
| `n_chosen` | The channels chosen afterwards. |

### `electrode_positions`

Once per recording opened: where the channel map places the electrodes. It names neither the file
nor where it came from.

| Field | Meaning |
|---|---|
| `source` | `file` for the recording's own electrodes.tsv, `standard` for the standard positions of the channels' names, or `order` for rings in the order of the channels. |
| `opened_from` | `chosen`, `link`, `folder`, `device` for a copy kept on this device, or `other`, such as an example recording. |
| `n_placed` | For `file`: the channels the file places. |
| `coordinate_system` | For `file`: the EEGCoordinateSystem of its coordsystem.json (empty when there is none). |

### `topomap_available`

Once per recording opened, when the study shows the topographic map: whether this recording has one.

| Field | Meaning |
|---|---|
| `shown` | True when the map can be drawn (positions for at least three channels); this says nothing of whether its section is folded away. |
| `source` | Where its electrode positions come from: `file`, `standard` or `none`. |
| `registered` | Whether they were given when the recording was added to the study. |
| `n_placed` | The channels it places. |

### `topomap`

Something done with the topographic map, by `action`.

| Field | Meaning |
|---|---|
| `action` | `show`, `open`, `close`, `measure`, `signal`, `scale` or `channel` (below). |
| `what` | With `show`: `moment` for the time cursor, or `mean` or `rms` over a mark (the setting of Over a mark at that moment, applied to the selected mark or the mark just drawn). |
| `t_s` | With `what` `moment`: the time cursor's time. |
| `annotation_id`, `onset_s`, `duration_s` | With `mean` or `rms`: the mark, its start, and the stretch the map is worked out over, at most the mark's first 30 seconds. |
| `filters`, `reference` | With `show` and `signal`: the map's signal, `as_shown` or `none`, and `as_recorded` or `average`. |
| `n_bad` | With `show`: the channels on the map marked bad. |
| `measure` | With `measure`: `mean` or `rms`, chosen in Over a mark. |
| `limit_uv` | With `scale`: the new limit of the colour scale, in microvolts. |
| `channel` | With `channel`: the electrode clicked, which brings that channel onto the screen and then works as a click on its name beside the EEG (in a read-only view it only brings it into view). |
| `via` | What caused it (`topomap` for `channel`; none with `show`). |

`show` is logged each time the map shows something new. `open` and `close` record the map unfolded
or folded away with its heading, the line Topographic map at the top of its section, which ElectroTag
remembers in this browser; while it is folded the map computes nothing and logs no `show`, and
whether it starts folded is not logged. `measure` records the setting for what the map shows over a
mark from then on, remembered in this browser; it is logged even while the map shows the time
cursor, so the new choice first appears in the `what` of the next `show` over a mark. Beside the
panel of a review, a correction, a replay, an adjudication or everyone's marks, the map is a tab of
its own, Map, without a heading: it logs no `open` or `close` there, and its `show` events are logged
whichever tab is in front.

## Annotations, confidence and notes

### `annotation_created`

A new annotation (and, when it overlapped one of the same type, the merge that made it).

| Field | Meaning |
|---|---|
| `annotations` | Each annotation as it now is: `id`, `label`, `onset_s`, `offset_s`, `channels` (empty for the whole montage), `n_channels`, `confidence` (null when none was given) and `note_length` (0 for no note). |
| `description` | The change in words. |
| `n_total` | The annotations afterwards. |
| `via` | What caused it: see [How a change says what caused it](#how-a-change-says-what-caused-it). |
| `auto_merged`, `merged_away` | When the new annotation was merged automatically with an overlapping one of the same type: the number of merges, and the IDs merged away. |

### `annotation_deleted`

Annotations deleted, each summarised as in [`annotation_created`](#annotation_created) as it was,
with `description`, `n_total` and `via`.

### `annotation_edited`

The start or end of annotations changed, with `annotations` as they now are, `before` as they were,
`description`, `n_total` and `via`. A note changed together with the times in Edit times… gives this
event followed by [`note_set`](#note_set).

### `annotation_channels_changed`

The channels of annotations changed, with the fields of [`annotation_edited`](#annotation_edited).

### `annotation_relabelled`

The type of annotations changed, with the fields of [`annotation_edited`](#annotation_edited).

### `annotations_merged`

Annotations merged with the Merge button.

| Field | Meaning |
|---|---|
| `added`, `removed`, `changed` | The annotations added, removed and changed, each summarised as in [`annotation_created`](#annotation_created). |
| `description`, `n_total`, `via` | As in [`annotation_created`](#annotation_created). |

### `undo`

Undo, with the fields of [`annotations_merged`](#annotations_merged): what the step added, removed
and changed.

### `redo`

Redo, with the fields of [`annotations_merged`](#annotations_merged).

### `annotations_reset`

The whole set of annotations replaced at once, as when Bring it back returns work set aside, with
the fields of [`annotations_merged`](#annotations_merged).

**Comes near:** [`discarded_work_restored`](#discarded_work_restored).

### `confidence_set`

A confidence rating from 1 to 5 given to annotations, or cleared, with D and a digit, the menu or the
numbers below the Annotations list.

| Field | Meaning |
|---|---|
| `annotations` | Each with `id`, `label`, `confidence` (the new rating, or null when cleared) and `before`. |
| `description`, `n_total` | As in [`annotation_created`](#annotation_created). |
| `via` | What caused it, such as `shortcut:Confidence 3` for D then 3. |

### `confidence_prompt`

A request for a rating, logged when it ends.

| Field | Meaning |
|---|---|
| `trigger` | How it was opened: `key` for D, `new_mark` after a new mark in a study that asks after every mark, or `rate_them` when stepping through the unrated marks before Save and Finish. |
| `outcome` | How it ended: `rated`, `cleared`, `cancelled` (Esc after D, or in Rate them), `later` (the bar's Later, or Esc after a new mark), `other_input` (another key pressed after D), `replaced` (by a newer request), or `deleted` (the annotation went, for example with Undo). |
| `n_annotations` | The annotations it was for. |
| `confidence` | When rated: the rating. |

**Older logs:** before 29 October 2026 a request ended by itself after a few seconds, with `outcome`
`timeout`.

### `confidence_check`

The check before Save and Finish, in a study that asks for a rating after every mark, when marks
have none.

| Field | Meaning |
|---|---|
| `n_unrated` | The marks without a rating. |
| `n_annotations` | All the annotations. |
| `choice` | `rate` for Rate them, `save` for Save anyway, or `cancel`. |

### `note_set`

A note on annotations added, changed or removed (from the menu, the list or Edit times…). The note's
text is never logged; it is saved with the annotation in the result files.

| Field | Meaning |
|---|---|
| `annotations` | Each with `id`, `label`, `change` (`added`, `changed` or `removed`), `note_length` and `previous_length`. |
| `description`, `n_total`, `via` | As in [`annotation_created`](#annotation_created). |

## Dialogs and status messages

### `dialog_shown`

A dialog opened: a box over the page that waits for an answer, such as Parts not yet viewed when
Save and Finish is pressed before the whole recording has been seen, Restore unfinished work? when a
recording with a kept draft is opened, a yes-or-no question such as Delete your unfinished work?, or
the type picker.

| Field | Meaning |
|---|---|
| `dialog` | Its kind, such as `coverage-check`, `restore-question`, `confidence-check`, `uncertain-check`, `picker-dialog` (the type picker), `note-dialog`, `key-sheet`, `planted-dialog`, or `message` for a plain question or message. |
| `title` | Its title. |
| `buttons` | The labels of the buttons offered. |
| `text` | For a yes-or-no question, the question as shown. For a few other dialogs, a short summary written for the log rather than the words on the screen (for Parts not yet viewed, for example, "2 unviewed parts, 34 s"). The type picker, the channel chooser and the dialogs with fields have none. |

**Comes near:** [`dialog_closed`](#dialog_closed).

**Older logs:** earlier versions of the interaction logs guide named fields `informative`,
`accepted`, `chosen` and `channels` for dialogs; no log has them.

### `dialog_closed`

How a dialog closed. Nothing typed into a dialog is logged; the channels chosen in the channel
chooser appear in the events that follow it.

| Field | Meaning |
|---|---|
| `dialog`, `title` | As in [`dialog_shown`](#dialog_shown). |
| `button` | The label of the button pressed, or null after Esc, a click outside it or a choice made inside it. |
| `result` | The answer it gave, such as `save`, `goto`, `restore`, `afresh`, `true`, `ok`, or the type chosen in the type picker; null when cancelled. |

### `status_message`

A message shown in the status line, the line of short messages at the bottom of the annotation view
and of the views built on it (corrections, feedback, replays, adjudication, everyone's marks).

| Field | Meaning |
|---|---|
| `text` | The message in full, for example "Next: Eye-blink-artifact. Drag across the EEG, or press M at the start and again at the end." after a type is chosen with its number key. |

The messages are ElectroTag's own wording, filled in with what the log records elsewhere (types,
channel names, counts) or with an error's message; none repeats anything typed, and a message about a
note gives only its length.

## Corrections, replays and everyone's marks

These events are written in the expert's own log, in the expert area. They never count as anyone's
annotation.

### `correction_started`

An expert opened someone's saved work to correct it. It takes the place of
[`recording_opened`](#recording_opened).

| Field | Meaning |
|---|---|
| `annotator_id` | Whose work is corrected. |
| `recording_id` | The recording. |
| `attempt` | The version corrected. |
| `n_annotations` | Its annotations. |
| `session_id` | The correction's session. |
| `resumed` | True when a correction kept in the browser was continued. |
| `at` | The local date and time. |

**Comes near:** [`annotations_snapshot`](#annotations_snapshot) with `reason` `correction` after it;
the annotation events of each change; [`correction_reason_set`](#correction_reason_set);
[`state`](#state) with `original_layer`; [`key_sheet_shown`](#key_sheet_shown) with `view`
`correction`; [`correction_submitted`](#correction_submitted) or [`correction_left`](#correction_left).

### `correction_reason_set`

A reason given for one change of the correction, or a note written beside it. The note's text is
never logged.

| Field | Meaning |
|---|---|
| `annotation_id` | The mark changed. |
| `change` | `added`, `removed` or `changed`. |
| `reason` | `missed`, `not_artifact`, `wrong_type`, `boundaries`, `channels`, `split_merge` or `other`, or null when cleared. |
| `note_length` | The length of the note. |
| `via` | `button`, `digit`, `shift` or `arrow` for a reason chosen; absent when only the note was changed. |

### `correction_submitted`

The correction submitted.

| Field | Meaning |
|---|---|
| `added`, `removed`, `changed` | The number of marks of each kind of change. |
| `elapsed_s` | The time spent correcting. |
| `already` | True when the study had kept that correction already (a second press after a lost answer). |
| `correction_id` | The correction. |
| `n_corrections_of_version` | How many experts' corrections of that version the study now has. |

### `correction_left`

The expert left without submitting.

| Field | Meaning |
|---|---|
| `n_changes` | The changes made. |
| `kept` | Whether they stay in the browser for later. |

### `replay_opened`

A replay of a session opened, in the watcher's log.

| Field | Meaning |
|---|---|
| `annotator_id`, `recording_id` | Whose session, of which recording. |
| `n_segments` | The times the recording was open that make up the replay. |
| `n_events` | Their events. |
| `attempt` | The saved version the replay ends with, or null. |

A replay with nothing to replay (a study that keeps no logs, or a version saved before the logs were
kept) is logged with `n_segments` and `n_events` 0 and no `attempt`.

### `replay_control`

A control of the replay used.

| Field | Meaning |
|---|---|
| `action` | `play`, `pause`, `speed`, `skip_pauses`, `follow`, `seek`, `start`, `next_event`, `prev_event`, `next_change`, `prev_change`, `scrub`, `scrub_key`, or `end`. |
| `speed`, `t`, `on`, `via` | As they apply: the speed, the replay's time, whether a switch is now on, and how it was used. |
| `same`, `differing` | With `end`: whether the replay ended with the saved version, and how many annotations differ. |

### `replay_closed`

The replay closed. The replayed annotations are only shown, never logged as the watcher's.

| Field | Meaning |
|---|---|
| `annotator_id`, `recording_id` | As in [`replay_opened`](#replay_opened). |
| `watched_s` | The seconds of replay watched. |
| `ended` | Whether it was at its end. |
| `same` | Whether the replay matched the saved version, or null when it did not get there. |

### `key_sheet_shown`

The ? key's list of keys in an expert view.

| Field | Meaning |
|---|---|
| `view` | `correction`, `correction_feedback` (an annotator's view of a correction of their work), `replay`, `overlay` or `adjudication`. |

### `overlay_opened`

Everyone's marks on one recording opened: several people's annotations laid over one recording, in
lanes and a crowd. It logs no [`recording_opened`](#recording_opened), so it never counts as an
annotation session. This is a different thing from the overlay of channels, which is a
[`state`](#state) with `overlay`.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `people` | The people with saved work on it. |
| `lanes` | The people given lanes of their own at the start. |
| `anonymous` | Whether people are shown without their IDs. |
| `load_ms` | How long the marks took to load. |

### `overlay_lane`

A person given a lane of their own, or taken out of it (at most eight lanes).

| Field | Meaning |
|---|---|
| `action` | `add` or `remove`. |
| `annotator_id` | The person. |
| `lanes` | The lanes afterwards. |
| `via` | `list`, `band` or `button`. |

### `overlay_filter`

A filter of the crowd changed. Nothing typed in its search is logged.

| Field | Meaning |
|---|---|
| `filter` | `label` (a type), `role`, `from`, `to`, or `facets` (the view's other filters of people, which a study can add). |
| `on` | Whether a filter of that kind is now in use. |
| `crowd` | The people left in the crowd. |

### `overlay_disagreement`

Going to the next or previous disagreement among the people shown.

| Field | Meaning |
|---|---|
| `index`, `of` | Its number, and how many there are. |
| `t` | Its middle, in seconds. |
| `via` | `key` or `button`. |

### `overlay_downloaded`

The marks shown downloaded.

| Field | Meaning |
|---|---|
| `people` | The people shown. |
| `lanes` | The lanes. |

### `overlay_closed`

Everyone's marks closed.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `lanes` | The lanes at the end. |
| `s` | The seconds it was open. |

### `probability_shown`

For an administrator in everyone's marks on a study recording: the probability map shown or hidden.
The map is a lane above the EEG with the weighted share of the raters marking each moment.

| Field | Meaning |
|---|---|
| `on` | True when shown. |
| `raters` | The raters it is worked out from. |

### `probability_changed`

A setting of the probability map changed.

| Field | Meaning |
|---|---|
| `what` | The setting: `category`, `by_channel`, `confidence`, `question`, `answer`, `no_answer` or `reset`. |
| `category` | `any` (any artifact) or `type` (one type). |
| `by_channel` | Whether the map is broken down by channel. |

### `probability_downloaded`

The probability map downloaded.

| Field | Meaning |
|---|---|
| `one` | True for this recording's map, false for every recording's. |
| `recordings` | The maps in the download. |

## Adjudication, the library and their outcomes

### `adjudication_queue_searched`

The search of the adjudication queue used. The queue is the list, in the expert area (Adjudication
in its menu), of everything that can be adjudicated, with tabs for Ready, In progress, Finished,
Waiting and Needs review, and a search for a recording, a person or a task's note. The words typed
are never logged.

| Field | Meaning |
|---|---|
| `shown` | The rows found in the tab in front. |
| `of` | The rows in that tab. |

It is logged each time typing pauses for a fifth of a second, so one search can give several, and
again when the tab changes while words are in the box. The tab is not named; the
[`mouse_press`](#mouse_press) on it says which.

### `adjudication_reference_made`

A finished adjudication of a whole recording made into a training reference, with Make it a training
reference… in the queue, logged once the study has accepted it.

| Field | Meaning |
|---|---|
| `use` | What the reference is for: `practice`, `assessment` or `guided`. |

Which adjudication and which reference set are not in the event; the reference itself names the
adjudication it came from. Making a reference from a finished adjudication in the admin area's
Training is not logged, since the admin area is not.

### `adjudication_opened`

An adjudication opened, to decide its conflicts or to look at it.

| Field | Meaning |
|---|---|
| `unit_id` | What is adjudicated: one recording (or part of one) and the versions compared. |
| `n_conflicts` | The conflicts between the versions. |
| `decided` | How many are decided already. |
| `mode` | `decide`, or `view` for a finished adjudication or a library entry, read only. |
| `letters` | The number of versions compared (A, B, ...). |

**Comes near:** [`recording_opened`](#recording_opened) with `segment` `adjudication` and the
`unit_id`, just before it.

### `adjudication_choice`

A choice of what to keep for the conflict in front, before it is saved.

| Field | Meaning |
|---|---|
| `conflict_id` | The conflict. |
| `choice` | A version's letter (keep that version), `all` (keep both or all), `none`, `pick` (choose marks one by one), `edited` (the adjudicator's own marks), or null when Esc took the choice back. |
| `via` | `key`, `button` or `escape`. |

### `adjudication_decision`

A decision on a conflict that the study accepted. The reason's text is never logged.

| Field | Meaning |
|---|---|
| `conflict_id` | The conflict. |
| `kinds` | What kind of disagreement it is: `presence` (marked by some only), `type`, `timing` (start or end apart), `channels`, `split`. |
| `choice` | As in [`adjudication_choice`](#adjudication_choice). |
| `reason_code` | The reason chosen: `clear_artifact`, `not_artifact`, `type_evidence`, `boundary_evidence`, `channels_evidence`, `both_valid` or `other`, or null. |
| `reason_length` | The length of the reason written. |
| `n_marks` | For `pick` and `edited`: the marks chosen or drawn; otherwise null. |
| `seconds` | The seconds on the conflict since it was shown, before deciding (after coming back to it, counted from the return). |
| `already` | True when the study already had exactly this decision for the conflict (the same choice, marks and reason), so nothing changed: the adjudicator went back to a decided conflict and saved it again as it was, or sent it again after an error although the first had reached the study. A different decision for a conflict already decided has `already` false and replaces the earlier one. |

A reason chosen with Shift and a digit is also a [`shortcut`](#shortcut) with `action` `Reason`
and its code.

### `adjudication_skipped`

A conflict passed over for now.

| Field | Meaning |
|---|---|
| `conflict_id` | The conflict, or null. |

### `adjudication_lanes`

The versions shown in the lanes changed.

| Field | Meaning |
|---|---|
| `mode` | `all`, or the one letter shown. |

### `adjudication_keys_shown`

The ? key in an adjudication, which also logs [`key_sheet_shown`](#key_sheet_shown) with `view`
`adjudication`. No fields of its own.

### `adjudication_finished`

The adjudication finished: the adjudicated version saved, with the marks everyone agreed on and the
decision on each conflict.

| Field | Meaning |
|---|---|
| `unit_id` | As in [`adjudication_opened`](#adjudication_opened). |
| `n_conflicts` | The conflicts. |
| `by_choice` | How many conflicts were decided each way: `one` (one version kept), `all`, `none`, `pick`, `edited`. |
| `already` | True when the study had it finished already. |

### `adjudication_reopened`

A finished adjudication opened again to change it. The reason's text is never logged.

| Field | Meaning |
|---|---|
| `unit_id` | As in [`adjudication_opened`](#adjudication_opened). |
| `already` | True when the study had it reopened already. |
| `reason_length` | The length of the reason given. |

### `adjudication_closed`

The adjudication left.

| Field | Meaning |
|---|---|
| `unit_id` | As in [`adjudication_opened`](#adjudication_opened). |
| `decided` | The conflicts decided. |
| `n_conflicts` | The conflicts. |
| `reason` | `finished`, `back`, or `closed`. |
| `unsaved` | The choices left unsaved. |

### `library_filtered`

The library of conflicts filtered. The library, in the expert area, holds every conflict between annotators,
decided or not, and a conflict can be promoted from it to a quiz item or a snippet.

| Field | Meaning |
|---|---|
| `keys` | The names of the filters in use, never what was typed in its search. |
| `shown` | The entries shown. |

### `library_opened_entry`

An entry of the library opened.

| Field | Meaning |
|---|---|
| `status` | `awaiting` (no adjudication yet), `open` or `decided`. |
| `kinds` | As in [`adjudication_decision`](#adjudication_decision). |

### `library_downloaded`

The entries shown downloaded.

| Field | Meaning |
|---|---|
| `kind` | `tsv` or `json`. |
| `n` | The entries. |

### `library_promoted`

A library entry made into a quiz item or a snippet of a reference set.

| Field | Meaning |
|---|---|
| `to` | `quiz_item` or `snippet`. |
| `already` | True when the study had made it already. |
| `explanation_length` | The length of the explanation written. |

### `adjudication_outcomes_shown`

On an annotator's home page: the card Decisions on your disagreements, with an expert's decision on
each place where their annotations and a colleague's disagreed.

| Field | Meaning |
|---|---|
| `recordings` | The recordings with decisions. |
| `conflicts` | The places decided. |
| `settled_corrections` | The corrections of the annotator's work settled by adjudication. |

### `adjudication_outcome_opened`

The annotator opened one recording's decisions on that card.

| Field | Meaning |
|---|---|
| `conflicts` | The places listed. |

## Training

The training programme's events, in the same log as everything else. A trainee's guided, practice
and assessment recordings open with [`recording_opened`](#recording_opened) in their own mode.

### `training_path_opened`

The training path shown.

| Field | Meaning |
|---|---|
| `reference_set` | The programme's reference set. |
| `stages` | Each stage: `key` (`tour`, `snippets`, `guided`, `practice`, `assessment`), `status` (such as `available`, `in_progress`, `completed`, `skipped`, `locked` or `not_used`), `done` and `total`. |
| `next_stage`, `next_recording` | The next step, or null. |
| `message` | The message shown at the top, such as after a stage was skipped. |

**Comes near:** [`context_changed`](#context_changed) when the path shows that the programme changed.

### `stage_started`

A stage begun from the training path.

| Field | Meaning |
|---|---|
| `stage` | The stage. |
| `recording` | Its recording, or null for the tour and the snippets. |
| `repeat` | True when a stage done already is opened again, such as the tour or the snippets to look at them again. |

### `training_path_left`

Back from the training path to the home page. No fields of its own.

### `stage_skipped`

One of the five stages skipped.

| Field | Meaning |
|---|---|
| `set_id` | The reference set. |
| `stage` | The stage. |
| `policy` | The stages the study let trainees skip at the time. |

The study also keeps each skip, taking up again and finished tour or snippets in the trainee's
progress file, with its time; a stage's completion is kept there, and is not a log event.

### `stage_skip_cancelled`

Keep it, answered to the question about skipping a stage, with `set_id` and `stage`.

### `stage_resumed`

Do it after all: a skipped stage taken up again, with `set_id` and `stage`.

### `tour_started`

The platform tour (Find your way around) begun, on a practice recording made in the browser whose
[`recording_opened`](#recording_opened) has `segment` `tour`. Its marks are logged as in any
annotation view, and are never kept.

| Field | Meaning |
|---|---|
| `n_steps` | The steps. |

### `tour_step`

A step of the tour done or skipped.

| Field | Meaning |
|---|---|
| `step` | `move`, `mark`, `channels`, `undo`, `confidence`, `selected` (a selected annotation brought back into view by a change) or `save`. |
| `index` | Its number. |
| `completed_by` | `action` when the tour saw it done, `next` when it was skipped. |
| `seconds` | The seconds on it. |

**Older logs:** the step `selected` since 9 November 2026.

### `tour_finished`

The tour finished, with `n_steps`.

### `tour_left`

The tour closed before the end.

| Field | Meaning |
|---|---|
| `step`, `index` | The step reached. |

### `snippets_opened`

Meet the artifacts opened: short examples of each type of artifact, with the experts' notes.

| Field | Meaning |
|---|---|
| `set_id` | The reference set. |
| `n_snippets` | The snippets. |
| `n_recordings` | The recordings they come from. |

### `snippets_recording_checked`

A recording chosen for the snippets checked against the study's copy.

| Field | Meaning |
|---|---|
| `recording_id`, `file_name` | The recording and the file chosen. |
| `matched` | Whether the file is the study's copy. |

### `snippet_viewed`

A snippet shown.

| Field | Meaning |
|---|---|
| `snippet_id`, `label`, `recording_id` | The snippet, its type and its recording. |
| `n_seen`, `n_snippets` | How many have been seen, of how many. |

### `snippets_quiz_opened`

The recognition check opened from the snippets, with `set_id` and `n_seen`. The check is a quiz
(below).

### `snippets_quiz_left`

Back from the recognition check to the snippets, with `set_id`.

### `snippets_done`

The snippets finished, with `set_id`, `n_seen` and `n_snippets`.

### `snippets_left`

The snippets left before the end, with `n_seen` and `n_snippets`.

### `quiz_opened`

A quiz opened: one short EEG segment at a time, with the question which artifact type is the main
one in the shaded segment. A quiz is reached from the training path, as the recognition check after
the snippets among others.

| Field | Meaning |
|---|---|
| `set_id` | The reference set. |
| `n_items` | The segments. |
| `answered` | How many are answered already. |
| `quiz_mode` | `practice` when each answer is marked at once, `assessment` when the score comes at the end. |
| `finished` | Whether the quiz is finished. |

Every quiz event has `quiz_mode` and `set_id`, apart from
[`quiz_recording_checked`](#quiz_recording_checked) and [`quiz_recording_reused`](#quiz_recording_reused),
which have no `quiz_mode`, and the latter no `set_id`.

### `quiz_recording_checked`

A recording chosen for the quiz checked against the study's copy, with `set_id`, `recording_id`,
`file_name` and `matched`.

### `quiz_recording_reused`

A recording the snippets had open lent to their recognition check, so it need not be chosen again,
with `recording_id`.

### `quiz_item_shown`

A segment shown.

| Field | Meaning |
|---|---|
| `item_id` | The segment. |
| `index`, `n_items` | Its number, of how many. |

### `quiz_answer`

A segment answered.

| Field | Meaning |
|---|---|
| `item_id` | The segment. |
| `answer` | The type answered. |
| `correct` | Whether it was right. |
| `response_time_s` | The seconds from showing the segment to answering. |

### `quiz_answer_refused`

An answer the study did not take, because the segment was answered already (from another tab, or
before an answer was lost) or the quiz was finished elsewhere.

| Field | Meaning |
|---|---|
| `item_id` | The segment. |
| `reason` | The study's reason, such as `already_answered` or `finished`. |
| `kept_answer` | The answer the study kept, when it was already answered. |

### `quiz_stopped`

Stop for now: the answers stay with the study, to carry on later.

| Field | Meaning |
|---|---|
| `answered`, `n_items` | How many were answered, of how many. |

### `quiz_ended_early`

End the quiz now, with `answered` and `n_items`; [`quiz_finished`](#quiz_finished) follows.

### `quiz_finished`

The quiz finished.

| Field | Meaning |
|---|---|
| `n_items` | The segments scored. |
| `n_correct` | The right answers. |
| `proportion_correct` | Their share. |

### `guided_step_started`

A step of a guided recording (Learn with the experts) begun: one of the experts' annotations to
match.

| Field | Meaning |
|---|---|
| `recording` | The recording. |
| `step`, `steps` | The step's number, of how many. |
| `guidance` | How much help the recording gives. |
| `target_label` | The type of the experts' annotation. |
| `target_onset_s`, `target_offset_s`, `target_channels` | Where it is, when the step shows it. |

### `guided_check`

The coach's check of the step after a change.

| Field | Meaning |
|---|---|
| `recording`, `step` | As in [`guided_step_started`](#guided_step_started). |
| `matched` | Whether the trainee's mark matches. |
| `candidate` | The mark checked. |
| `problems` | What differs, such as `type`, `start`, `end`, `scope` or `channels`. |
| `messages` | The messages shown. |
| `extras` | The trainee's marks that should go: those that overlap none of the experts' annotations, and second attempts at a step. |
| `deltas` | The differences in seconds. |

### `guided_show_me`

Show me: the experts' annotation put in place of the trainee's attempt.

| Field | Meaning |
|---|---|
| `recording`, `step` | As in [`guided_step_started`](#guided_step_started). |
| `replaced` | The marks it replaced. |
| `target` | The experts' annotation in words, with its type and times. |

### `guided_step_completed`

A step done.

| Field | Meaning |
|---|---|
| `recording`, `step`, `guidance` | As in [`guided_step_started`](#guided_step_started). |
| `stars` | The stars earned. |
| `used_show_me` | Whether Show me was used. |
| `seconds` | The seconds on the step, leaving out the time paused. |
| `annotation_id`, `label` | The trainee's mark that matched, and its type. |

### `guided_recording_completed`

Every step of a guided recording done.

| Field | Meaning |
|---|---|
| `recording` | The recording. |
| `steps` | The steps. |
| `stars`, `max_stars` | The stars earned, of how many. |
| `attempts`, `failed_attempts` | The attempts at the steps, and those that did not match. |
| `shown` | The steps where Show me was used. |
| `time_s` | The seconds spent. |

### `practice_scored`

A practice recording (On your own) scored against the reference, after its Save and Finish.

| Field | Meaning |
|---|---|
| `recording` | The recording. |
| `event_f1` | The event F1 score. |
| `label_accuracy` | The share of matched annotations of the right type. |
| `passed` | Whether it reached the pass mark. |
| `missed`, `extra`, `other_type` | The experts' annotations missed, the trainee's extra ones, and those of another type. |

### `practice_review_opened`

The review after a practice recording opened, with the trainee's marks beside the reference and a
list of What to look at. Its [`recording_opened`](#recording_opened) has `segment` `review`.

| Field | Meaning |
|---|---|
| `recording` | The recording. |
| `flags` | The items to look at. |
| `passed` | Whether the recording passed. |

### `review_item_jumped`

Going to one item of What to look at, by choosing it in the list or with N and P.

| Field | Meaning |
|---|---|
| `recording` | The recording. |
| `flag` | The kind of item: `MISSED`, `EXTRA` or `TYPE` (of another type). |
| `label` | Its type. |
| `onset_s`, `offset_s` | Where it is. |
| `item` | Its place in the list, counting from 1. |

### `practice_review_closed`

The review closed, with `recording`. The same event closes a trainee's result after a Correct the
marks exercise ([`planted_result_shown`](#planted_result_shown)).

### `planted_opened`

A Correct the marks exercise opened: a copy of the experts' marks for a guided recording with
deliberate mistakes planted in it, which the trainee puts right. The events of the exercise begin
with `planted_` after those mistakes, which is also the exercise's name in the study's records.

| Field | Meaning |
|---|---|
| `mode` | `trainee` on the training path, or `try` for an expert trying the exercise as a trainee would (nothing is saved). |
| `n_planted` | The mistakes planted. |
| `restored` | True when a trainee's draft was continued. |

**Comes near:** [`annotations_snapshot`](#annotations_snapshot) with `reason` `correct` for the copy
it opens with (or `draft` for a draft continued); for an expert's try,
[`recording_opened`](#recording_opened) with `segment` `planted` before it.

### `planted_checked`

Check my corrections, in an expert's try: the marks on the screen scored against the mistakes.

| Field | Meaning |
|---|---|
| `fixed` | The mistakes put right. |
| `n_errors` | The mistakes planted. |
| `new_mistakes` | Mistakes made that were not planted. |

### `planted_item_jumped`

In an expert's try, going to one mistake in the list after Check my corrections.

| Field | Meaning |
|---|---|
| `kind` | The kind of mistake: `missing`, `type`, `boundary`, `extra` or `channels`. |
| `fixed` | Whether it was put right. |

### `planted_reference_layer`

In an expert's try, the experts' marks shown or hidden as dashed outlines.

| Field | Meaning |
|---|---|
| `shown` | True when shown. |

### `planted_restarted`

In an expert's try, the exercise started again from its copy. No fields of its own.

### `planted_result_shown`

A trainee's result after saving the exercise: their saved marks on the EEG, read only, beside each
mistake, fixed or not. Its [`recording_opened`](#recording_opened) has `segment`
`corrections_review`.

| Field | Meaning |
|---|---|
| `fixed`, `n_errors`, `new_mistakes` | As in [`planted_checked`](#planted_checked). |

### `planted_review_item`

Going to one mistake in the trainee's result, by choosing it or with N and P.

| Field | Meaning |
|---|---|
| `kind`, `fixed` | As in [`planted_item_jumped`](#planted_item_jumped). |
| `item` | Its place in the list, counting from 1. |

### `planted_made`

An exercise made on the expert area's page Correct the marks (making one from the admin area's
Training is not logged, since the admin area is not).

| Field | Meaning |
|---|---|
| `set_id` | The reference set. |
| `n_errors` | The mistakes planted. |
| `capped` | When ElectroTag made it: whether it planted fewer mistakes than asked, because the reference is small. |
| `from` | `document` when it was made from an annotation file with deliberate mistakes. |

### `planted_removed`

An exercise removed in the expert area, with `set_id`.

### `planted_author_opened`

An expert began their own version with mistakes (Make my own version with mistakes), on the
recording opened with [`recording_opened`](#recording_opened) `segment` `planted`.

| Field | Meaning |
|---|---|
| `start` | `reference` (from the experts' marks) or `empty` (from none). |
| `n_marks` | The marks it starts with. |

### `planted_author_saved`

The expert's version saved as the exercise.

| Field | Meaning |
|---|---|
| `n_errors` | The mistakes the study found by comparing it with the reference. |
| `n_marks` | The marks in it. |

### `planted_author_refused`

The study refused the expert's version.

| Field | Meaning |
|---|---|
| `code` | The study's reason. |

## Looking for training recordings

An expert looking at a recording for training (the expert area's Find training recordings) works
under other conditions than in study work, so it is logged in a visit of its own, of mode `browse`.

### `browsing_started`

In the person's own visit: they began looking at a recording for training. Their own visit is then
paused, with no events, until [`browsing_ended`](#browsing_ended).

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |

### `browsing_ended`

In the person's own visit: they stopped looking.

| Field | Meaning |
|---|---|
| `browse_visit_id` | The visit of mode `browse` that logged it, or null when the study could not open one. |

### `browsing_closed`

In the visit of mode `browse`: the recording closed, before its [`log_closed`](#log_closed) with
`reason` `browsing_left`. Its [`recording_opened`](#recording_opened) has `segment` and `mode`
`browse` and the `dataset_id`.

| Field | Meaning |
|---|---|
| `recording_id` | The recording. |
| `n_annotations` | The expert's marks on it, which are never saved as work. |

**Older logs:** from 16 November to 1 December 2026 a recording looked at this way was not logged at
all.

## Events no log holds

### `review_marked`

The page writes this event when an administrator marks an annotation in a review of someone's saved
work (Agree, Caveat or Comment). The review is part of the admin area, which pauses the log, so no
log holds it; the reviews given are in the study's review records.

### `review_range_marked`

As [`review_marked`](#review_marked), for a stretch without an annotation commented on in a review.

## The header

The first line of every log describes the visit as it began, when the person signed in, and is never
written again.

| Field | Meaning |
|---|---|
| `type` | `header`. |
| `schema` | `electrotag.interaction_log`. |
| `schema_version` | `1.6.0` for logs written now (see below). |
| `started_at` | The local date and time, with its UTC offset. |
| `visit_id` | The visit. |
| `annotator_id` | The person signed in. |
| `mode` | `guided` for a visit of the training programme, `standard` for any other, or `browse` for an expert looking for training recordings. |
| `context_id`, `reference_set` | The training programme's reference set, or empty. |
| `programme` | True while the person's training programme is unfinished. |
| `study_id` | The study. |
| `versions` | `electrotag`, `python` (the study server's), `server` (the study's back end: `files` or `firestore`) and `browser` (the browser's user agent). |
| `os` | The operating system, as the browser reports it. |
| `screens` | The screen's `width`, `height` and `device_pixel_ratio`. |
| `settings_sha256` | A checksum of the study settings in force. |
| `filters` | The study's default viewing filters. |
| `logging` | `pointer_hz` and `idle_after_s`. |
| `browser` | What the page reported about itself: the back end, user agent, screen and window size. |

A trainee who has finished the programme signs in to visits of mode `standard` with `programme`
false, though they stay enrolled in its set. A change during the visit is a
[`context_changed`](#context_changed).

**Older logs.** Logs of `schema_version` 1.5.0 differ in one way: their
[`link_fetched`](#link_fetched) and [`link_failed`](#link_failed) events have no `from`, and every
link in them was pasted. Logs of 1.4.0 differ in that way too, and their [`view`](#view) events have
no `cause`. Logs of 1.3.0 differ in those ways too, and their header also carries `assessment_kind`,
`dataset_root` and `output_root`, which are always empty. Logs of 1.2.0 differ in those ways too, and
in three more: their [`visit_started`](#visit_started) also carries `mode`, `choose_recording`
(always true), `reference_set` and `assessment_kind` (always empty), which repeat the header; a visit
that ended normally can close with two [`log_closed`](#log_closed) lines, the page's and the study's;
and [`error`](#error) and [`log_problem`](#log_problem) never appear. Logs of 1.1.0 differ in these
ways too, and in three more: `programme`, the `guided` mode and the `reference_set` stayed in the
header of every visit of a trainee still enrolled, after the programme was finished too;
[`recording_opened`](#recording_opened) has no `context_id`, so each recording's reference set is
taken from the header; and there are no [`context_changed`](#context_changed) events. Logs written
before 26 November 2026 have `schema_version` 1.0.0 and also carry `client` (`"web"`) in the header
and in `visit_started`, which version 1.1.0 leaves out, since every log comes from the browser.
`electrotag activity` reads every version.
