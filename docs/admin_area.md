# The admin area

This guide is for the lead researchers who run a study of ElectroTag. The admin area is the part
of the application where you add the study's recordings and accounts,
decide who annotates what, set up the training programme and its reference sets, run the agreement
and activity analyses, follow everyone's progress and keep the study's records. Only administrators
see it.

Everything in the admin area keeps to the rule of the whole application: the EEG stays on the
computers where the files are. When you add recordings, your browser reads them on your own
computer and sends the study only a description of each one (its manifest: the fingerprint of the
data file, the timing, the channels and the original events). Annotators receive the files in
another way, for example on an encrypted drive, and open them in their own browsers.

<!-- contents: made by scripts/docs_contents.py from the headings; run it after changing them -->
**Contents**

- [Getting in](#getting-in)
- [Trying it in the demonstration](#trying-it-in-the-demonstration)
- [Overview](#overview)
- [Progress](#progress)
- [Annotators](#annotators)
  - [Inviting people](#inviting-people)
  - [Adding several people](#adding-several-people)
  - [Several people at once](#several-people-at-once)
- [Groups](#groups)
- [Questionnaire](#questionnaire)
- [Datasets](#datasets)
  - [Tracking](#tracking)
- [Recordings](#recordings)
  - [Adding recordings from this computer](#adding-recordings-from-this-computer)
  - [Power-line frequency](#power-line-frequency)
  - [The online repository](#the-online-repository)
  - [Notes, retiring and removing](#notes-retiring-and-removing)
- [Giving out work](#giving-out-work)
  - [Assignments](#assignments)
  - [Hand-outs](#hand-outs)
  - [Tasks](#tasks)
- [Training](#training)
  - [Recordings and references](#recordings-and-references)
  - [Settings](#settings)
  - [Competency criteria](#competency-criteria)
  - [Quiz](#quiz)
  - [Snippets](#snippets)
  - [Artifact type descriptions](#artifact-type-descriptions)
  - [Looking for training recordings](#looking-for-training-recordings)
  - [The example training set](#the-example-training-set)
  - [Before the study starts](#before-the-study-starts)
- [Analyses](#analyses)
  - [Deciding an assessment](#deciding-an-assessment)
- [Results](#results)
  - [One person's saved work](#one-persons-saved-work)
- [Reviewing saved work](#reviewing-saved-work)
- [Problems](#problems)
- [Records](#records)
- [Study settings](#study-settings)
- [Repeat ratings](#repeat-ratings)
- [The expert area](#the-expert-area)
  - [Saved work](#saved-work)
  - [Correcting saved work](#correcting-saved-work)
  - [Replaying a session](#replaying-a-session)
  - [Everyone's marks on one recording](#everyones-marks-on-one-recording)
- [Adjudication](#adjudication)
- [Library](#library)
- [Correct the marks](#correct-the-marks)
- [When something goes wrong](#when-something-goes-wrong)
<!-- /contents -->

## Getting in

Accounts with the role of administrator see the admin area. Sign in as usual: an administrator goes
straight to the admin area, and the header offers My recordings to annotate (an administrator can
annotate too) and Admin to come back. My recordings asks the study for your recordings each time you
come back from the admin area or the expert area, so recordings you have just given yourself, by a
hand-out or an assignment, are listed straight away. The first time you have recordings of your own,
the sign-up questionnaire opens before them (see "Questionnaire" below). A person can hold several roles: annotator, expert and
administrator. Experts open the expert area from the Expert work card on their home page or the
Expert work button in the header (see "The expert area" below); an administrator may use it too. The study's administrator accounts are made when the study is
set up (docs/firebase.md and docs/server.md), and from then on you can make more in the
admin area itself.

The admin area has twelve sections, listed on the left (at the top on a narrow screen) in four groups:
Study (Overview, Progress, Results, Analyses and Records), People (Annotators, Assignments, Tasks and
Training), Data (Recordings and Problems) and Settings (Study settings). Under Study, Adjudication
(marked with an arrow) opens the adjudication queue in the expert area, which administrators may
use too (see "Adjudication" below). Help, beside each section's
heading, opens that section of this guide in a new tab, and the analyses' settings link to the
parts of the [reliability guide](reliability_guide.md) that explain them; the guides are read on
GitHub, wherever the application is served from. The first press of Tab offers Skip to the section,
which goes past the header and the menu to the section's heading. Each group folds away under its heading
and opens again with the same heading; your browser remembers which groups you folded, for each
administrator, and the section you are in stays in the menu even when its group is folded. Each
section has an address of its own, such as `#admin-recordings`, so the browser's Back and Forward
buttons move between them and a bookmark opens the section again. Find, in the header, goes straight
to a person or a recording: type part of an ID, a name, an email address or a file name, then choose
from the list with the pointer or with the arrow keys and Enter (on an iPad held upright, Find has
a line of its own under the header). Crowded sections have tabs of their
own, such as Accounts, Invitations and Add several in Annotators. Annotating needs a computer or a tablet;
the admin area also works on a phone, for a quick look at progress or to switch an account off. On
an iPad, recordings are added by choosing their files (their names become their IDs), since the
iPad cannot choose a whole dataset folder with its paths; that needs a computer. Work in progress carries on while you look at another section: a folder of recordings
being read, or an analysis being computed, is still there when you come back.

When a study records how its annotators use ElectroTag, what you do in the admin area is left out
of that record; the interaction log notes only that the admin area was opened and left.

## Trying it in the demonstration

The demonstration that needs no server (the page published on GitHub Pages, or opened without a
study) has a demo administrator: sign in as ADMIN with the password demo. Everything you change is
kept in your browser, and the annotators of the demonstration see it: an annotator you add can sign
in with the temporary password shown, recordings you assign appear in their list, and the settings
you choose apply when they next open a recording. Invitation links work too, in the same browser:
open one in another tab to see the welcome a new annotator sees. Reset the demonstration, on the
home page, forgets it all.

The demonstration also has a demo expert who annotates too, E01 (password demo), whose home page
has the Expert work card.

The demonstration has one reference set, its Demonstration training set, which runs as T01's
training programme: you can change its pass mark, its guided matching, how much help each guided
recording gives and the experts' notes, and T01 sees the change. Reference sets of your own and
their quizzes need a study server or Firebase, and so does what needs ElectroTag's Python code: the
agreement and activity analyses, competency reports, consensus and adjudicated references, the
example set's files, the results as one zip file, and tasks (sharing recordings out, below). The demonstration says so when you try, and
suggests the local demonstration server
(`electrotag-web demo`, where ADMIN has the password electrotag), which runs every part of the
admin area on your own computer.

## Overview

The overview shows the study at a glance: how many recordings are registered, how many annotators
and administrators there are, and how much of the assigned work is done, in progress or still to
do. Below are the latest changes from the study's records and the latest work that annotators
saved. The buttons take you to the most common jobs: adding recordings, adding an annotator,
assigning recordings and following progress. Two further figures count the open problem reports (with the
recordings that cannot be annotated) and the saved recordings that have been reviewed. Each figure
opens the section behind it: Open problems opens Problems, Reviewed the list of reviews in Results,
and so on. Above them, until each is confirmed, Before the study starts lists the settings the study
chooses before its first study recording is saved (see below).

While hand-outs are open, a line under the figures says how many people have overdue work and across
how many open hand-outs, with a warning chip when anyone is late, and See the hand-outs opens the
Hand-outs section. Hand out recordings, among the buttons, opens it too.

When a trainee has finished the competency assessment and its criteria did not pass it (no criteria
are set, some could not be judged, or they were not met) and nobody has decided it yet, a card at the
top says that an assessment waits for your decision, with See the competency report beside each
trainee, which writes the report in Analyses with the decision under it ("Deciding an assessment"
under Analyses).

## Progress

Progress shows how far the study has got and how long the work takes, in three tabs. The study tab
gives the recordings done of those assigned, with their share; the annotator-hours spent; the
median minutes a recording takes; the recordings completed in the last 7 and 30 days; the pace of
the last 14 days; and a projected finish date at that pace. In a study younger than 14 days the pace
is that of the days since the first recording was completed, so that a team in its first week is
not shown as slower than it is; the projection waits until three days have passed since then (After
three days of work), because a single day says too little about the pace, and until at least three
recordings have been completed in those days it says there is not enough work yet. Below the figures,
a chart shows the recordings completed on each of the last 30 days, for the whole study or for one
person; move the pointer over it, or focus it and use the arrow keys, to read each day, and open
The numbers, day by day for the same figures as a table. Two more figures count the recordings that annotators
set aside as ones that cannot be annotated, which are kept apart from done and taken from the work
remaining, and the saved recordings that have been reviewed.

The Annotators tab has a row for each person: what is assigned to them, done, in progress and still
to do, with the share done as a thin bar; their total time and the median time of a recording; the
median number of annotations they saved in a recording; when they were last active; and how many
recordings they completed in the last 7 days. The Recordings tab has a row for each recording: how
many of the people given it have saved it, the median time it took them, and the median, fewest and
most annotations they saved. A wide spread between the fewest and the most is worth a look, since
it can show a recording that is hard to annotate or a label that people read differently. Every
table sorts by any of its columns (press a column's heading, and again for the other direction),
filters by search and by role, and downloads as a CSV file. Choosing a person opens their page in
Annotators, with their work recording by recording.

The times are those measured in each annotator's browser: the time a recording was open and not
paused, so breaks are left out. Total time and annotator-hours include work in progress (the time
kept with each draft); the medians use saved recordings only. Count chooses the study's own
annotation, which is the default, or all work with the training programme included.

## Annotators

The Annotators section has three tabs. Accounts lists every account of the study with its roles,
whether it is active, where its invitation stands, how much of its work is done and when the person
last signed in. The full name a person gave in the sign-up questionnaire is shown under their
account where it differs from the name you gave it, and Questionnaire to answer marks someone who
has not answered yet. Search by ID, name or email, or show only one role or status, and sort by any
column. A person's page (Manage) ends with Questionnaire and contact details: their full name,
email, phone and institution as they gave them, and their current answers to the sign-up
questionnaire with the date and the version of the questions, with Earlier answers opening each
earlier set and its date.

To add someone, use Add an account below the list: give their annotator ID (up to 32 letters, digits,
hyphens or underscores, as the study's records name them; it cannot be changed later), their name if
you like, their email address and their roles: Annotator, Expert and Administrator, as many as
apply (an expert who also annotates has both). On a study
on Firebase people sign in with their email address, so it is needed, and the study answers with a
private invitation link, lasting 14 days, that lets the person choose their own password (an
administrator gets Firebase's own link, which lasts an hour). On a study server the person signs
in with their annotator ID, and First sign-in chooses how they get in: a temporary password that
the study makes, a private invitation link, or a password of at least eight characters that you
choose; the line under First sign-in says what the choice does. An administrator is always given a
password, so the invitation link is not offered for one. The link or the password is shown once, with
a Copy button: pass it on in a separate message from the study's address, or in person. Each one made
stays listed under the form, the newest first, until you leave the page, so adding the next person
(or a mistake in the next form) never hides it. Assign recordings to the new person straight away
from the same place. After each account is added the form starts afresh with Annotator alone ticked,
so an Expert or Administrator role chosen for one person is never carried over to the next; tick it
again for each person who needs it.

### Inviting people

A private invitation link lets one person choose their own password and sign in. When they open
it, a welcome card names the study and their annotator ID and asks for the new password twice;
then they are signed in and see their recordings. When the study cannot be reached as the link
opens, the card says that the invitation could not be checked and offers Try again, keeping the link
for the browser tab. A link that has been used says so and leads to the sign-in; one that has
expired or been replaced says so and asks the person to contact the study team who invited them for
a new link, for example by replying to the email that brought it. Opened on a phone, the welcome
card says first that annotating needs a tablet or a computer, before the link is used. The link
works once. It stops working when it
has been used, when it expires (after 14 days unless you choose 7, 30 or 90), when you make a newer
link for the same person, when you withdraw it, when you reset the person's password or make them an
administrator, and when the account is switched off or removed. Administrators are given a password
rather than a link, because a link travels by email and must not open the admin area. On
a study server the study keeps only a fingerprint of each link (a SHA-256 hash of its random token),
so a link is shown only when it is made; if one was not copied, make a new one, and the old one
stops working. The study's records note every link made and withdrawn, never the link itself.

The Invitations tab shows where each person's link stands: not invited, invited on a date with the
date it expires, accepted, expired or withdrawn. Someone who was never invited but has signed in
shows Signs in with a password, and Make a link asks first for them, since a link lets them choose a
new password (the present one keeps working until they do). For a link made on this page, Copy link copies it
and Email the link opens a short, friendly message that you can edit, with the link, the person's
ID and the date the link expires, which asks them to open it on the tablet or computer they will
annotate on; Open in my email then starts a new message in your own email
program, ready to send, and nothing is sent from the study itself. New link makes another link and
Withdraw stops the open one at once. The page builds each link from its own address, so a link made
on the study server's own page opens that page; when the application is served from another site,
the link also names the study server. On Firebase the links work in the same way and last as long
as New links last says; the link also names the study, and the welcome page shows the email address
the person signs in with. Reset the password on Firebase makes such a link too, lasting 14 days,
for an annotator or an expert.

Every new link comes with a warning of its time limit beside it, giving the date it stops working.
An administrator on Firebase is the exception: Firebase Authentication makes their link to choose a
password, and Firebase stops it working an hour after it is made, a limit Firebase sets and does
not give with the link. For that link the warning gives the time of day, about an hour from when
it was made, and asks you to send it at once, and the email from Email the link asks the person to
open it as soon as it arrives. When several links are made together the warning gives the earliest
limit among them. A link that has run out does nothing harmful: make a new one. On Firebase a
person whose link has run out can also choose Forgot password? on the sign-in page, which emails
them a link of Firebase's own.

### Adding several people

Add several makes many accounts at once. Paste one line for each person, or choose a CSV file saved
from a spreadsheet with Choose a CSV file…, whose lines then appear in the box to look over before
anything is made. Each line gives the person's annotator ID, their name, their email address and,
if you like, their roles, separated by commas (a spreadsheet's columns pasted with tabs work too, as
does a file saved with semicolons, and a cell in double quotes may hold a comma). A first line of
column names is read as such, so a file's columns may come in any order: ElectroTag reads the
columns ID, Name, Email and Roles (Annotator ID, Display name and Email address are understood too),
and points out any other column rather than guess at it. Roles in a line are annotator, expert and
administrator, several separated by spaces, semicolons or "and"; the Roles boxes under the list give
the roles of everyone whose line names none, Annotator unless you choose otherwise. A spreadsheet
file (.xlsx) is turned away with a request to save it as CSV first.

Choose Check the list: every line is checked before anything is made. IDs that are malformed, taken
already or given twice, email addresses that are malformed or given twice, and roles ElectroTag
does not know are listed by line, and nothing is created until they are corrected. The list then
shows each account with its roles. When the list is right, Create makes the accounts, showing how
far it has got and what happened to each person. Annotators and experts each get a private
invitation link, and the links appear in a table, with Copy all and a download as a CSV file of the
IDs, names, email addresses, links and their expiry dates. Keep the file safe, since each link signs
a person in, and send each link to its person in a separate message. An administrator gets a
temporary password instead, shown once in a table of its own, because a link sent by email must
never open the admin area; pass it on by hand, apart from the ID. On Firebase an administrator gets
Firebase's own link to choose a password, as when one account is added.

### Several people at once

Tick people in the Accounts list (the box in the heading ticks everyone the filters show) and a bar
of actions appears under the list, staying at the foot of the window while the list is in view:
Assign recordings… takes them to Assignments with the people chosen, Switch off (which asks first,
since it signs people out at once) and Switch on change their accounts, saying for anyone already
in that state that nothing changed, and New invitation links makes a fresh link
for each, lasting as long as the list beside it says, shown in a table to copy or download as above. The actions run one person at a time with
a line that shows how far they have got, and a table then says what happened to each, with the
reason for anything not done. Your own account is left out of switching off and on and of new
links. One action runs at a time: another pressed meanwhile says that the first is still running. The
action carries on while you look at other sections, and its table is there when you come back;
closing or reloading the page while it runs asks you first, since the people not reached yet would
be left as they were.

Manage opens a person's page. There you change their name, their roles and the notes the study team
keeps about them, reset their password (which shows a new invitation link or temporary password and
stops the old one working), switch the account off and on again, and remove it from the study. A
switched-off account cannot sign in, and its work stays. Removing an account takes away its
assignments and its training programme; its saved results and interaction logs stay with the study.
You cannot take away your own administrator role, switch off your own account or remove it: another
administrator does that. A person keeps at least one role, and the participant role of a later crowd
study cannot be given yet.

The person's page also chooses their training programme (a trainee works through the five stages of
the training path: a tour of the platform, examples of each artifact type, the chosen reference set's
guided recordings, then its practice recordings, then its assessment) and lists their work: each
recording given to them, with its status, the time it took, the annotations saved, when it was saved
and how many times. The time is the time the recording was open in their browser and not paused. A
study recording waiting for the trainee's competency assessment is listed as Locked until the
assessment is passed. From the same page you can make a private invitation link for the person.

For a trainee, Training path shows each stage as they see it, whether their study recordings are open
(in words for the study team, such as "T03's study recordings stay locked until they pass the
competency assessment at the end of their training path") and, under What happened to the stages,
every stage they skipped, took up again or finished, with when. Once the assessment is finished,
Write T03's competency report opens Analyses with the trainee and their set chosen. After an
assessment that did not meet the criteria it offers the two ways on. Reopen the
training sends the trainee back to learning with the experts or to practice: they work through the
stages from there again and retake the assessment, and only what they save from then on counts
(everything saved before is kept). The reopened stages cannot be skipped until they are done again,
whatever the study's skipping policy: reopening is the study team's decision that the trainee
practises before the next attempt, so the trainee cannot undo it with one press. Give this assessment
enrols them in another reference set with assessment recordings. Each learning stage is carried over
as it was in the earlier set, done there or skipped there ("Skipped in Pilot training set"), so a
skip is never turned into a completed stage, and the earlier set's skips are listed under What
happened to the stages and in the new competency report. Each asks first, and both are written to
the audit log.

A trainee in a programme is locked out of study work until they pass its assessment, whatever they have
been given: their study recordings stay off their home page, which says how many wait. When their
training set has no assessment recordings, the lock lifts once they have finished the training path.
Let through without passing, on this card, opens their study recordings at once, for a trainee who
needs no training or whom you have assessed another way; Lock their study work again undoes it. Both
ask first and are written to the audit log, and the card says who let them through and when. Someone
outside a training programme is never locked, and enrolling them in one locks their study work from
then on. Either way the round that ended stays listed under Earlier rounds of the assessment,
with its result and its competency report (See the report, and Download the report), as it was when
the round ended.

## Groups

Groups gather people whom the study team hands recordings out to together, such as Leeds RAs or
Experts. The section is under People. New group asks for a name, an optional description for the
study team and the first members, ticked in a list that shows each person's name beside their ID once
they have given it in the sign-up questionnaire. A group's page shows its members, the history of who
joined and who left and when, and its details, which can be changed, archived (an archived group can
be given nothing new) or removed. A group that an open hand-out names is removed only once that
hand-out is withdrawn; archive it instead to keep it on record.

Tick and untick members, then Save the members. Someone taken out keeps everything they were given.
When an open hand-out of the kind "everyone gets all of it" follows the group, the page first says
what adding people would give them, for example "Adding A12 gives them 2 hand-outs that follow this
group (240 recordings).", and offers Add and give or Add only. The group's page also lists which open
hand-outs follow it, and Hand out to this group… opens the hand-out form with the group chosen. When
an account is removed, its rows in every group's history are closed as removed with the account.

## Questionnaire

Annotators and experts answer the sign-up questionnaire at their first sign-in, before any recording,
training or expert work opens, and can change their answers later from their home page; an
administrator who does not annotate is never asked. An administrator who annotates is asked as soon as
they have recordings of their own (an assignment, a hand-out, a task's share or a training programme),
whether or not their account has the Annotator role: the questionnaire opens when they next sign in, or
when they go to My recordings from the admin area, and their recordings and training open once it is
answered. The admin area and the expert operations stay open to them meanwhile. Their answers can be
changed later from My recordings, under the recordings list, as everyone's can. The Questionnaire section, under People, shows
what they said. Answers lists each person's current answers by annotator ID, with when they answered,
the first questions of the questionnaire and how many times they changed their answers; Open goes to
their page in Annotators, which has every answer, the earlier versions and their contact details. The
line under the table names the people who have not answered yet, whose work stays closed until they
do, and the next line those who still have questions added or changed since they answered, which they
are asked at their next sign-in. Download the answers (CSV) saves the table, a row for each person and a column for each question
(with the words given with Other beside it). Answers by question counts how often each answer was
given; Prefer not to say counts as an answer, and a question answered in the person's own words
counts as answered. The answers are research data kept under annotator IDs, as the results zip keeps
them.

Contact details gives Download the contacts list (CSV): each person's annotator ID, full name, email,
phone and institution, when they last changed them and whether their account is active. The file
identifies people, so the page says so and asks before downloading it; keep it apart from the research
data, share it only with the study team, and delete it when it is no longer needed. Each download is
noted in the audit log. The questions themselves are edited in Study settings, under Sign-up
questionnaire: reword a question, change its options, add one with Add a question, move or remove one.
A question answered in the person's own words (A short answer in their own words) can also offer up to
five tick boxes, under Tick boxes instead of the text, such as None or Not applicable: ticking one
greys out the text and answers the question, so a required question is answered without any text.
When you add a required question, or change the wording or the options of one, after people have
answered, each of them is asked it at their next sign-in, before anything else, with their other
answers kept; their work stays open meanwhile, since they have answered once. A changed question is
asked afresh, without the earlier answer. Changing only a question's help, its group or whether it is
required asks nobody again, and adding a question that is not required asks nobody either.

## Datasets

Datasets hold the study's recordings by where they came from, and show how far each set has been
rated. The section is the first under Data and has three tabs: Datasets, Collections and Tracking.
Annotators never see anything kept here; a recording reaches them through a hand-out (below), which
they know only by its title.

**Source datasets.** Each study recording belongs to one source dataset, such as "Youth low-density
2026" or "OpenNeuro ds003420". The built-in dataset, Study recordings, holds the recordings
registered before datasets existed and those added without choosing one. The list shows each
dataset with its number of recordings, formats, channels, total length, how many of its recordings
have met its target of ratings (a bar with the words under it), its open hand-outs and its state.
New dataset asks for its name and, optionally, an ID (made from the name when left empty, and fixed
after), a description, its origin or address, its licence, a citation, a contact, notes, a path
prefix and its target of ratings. A dataset's page shows these details with a summary worked out
from its recordings: how many there are and how many are retired, their formats, sampling rates and
numbers of channels, their total length and size, when the first and the last were added, and how
many people have rated them. The details can be changed there; the path prefix is fixed once the
dataset has recordings. Archive keeps a dataset on record while it takes no new recordings and
cannot be handed out again; Remove is offered for a dataset without recordings or open hand-outs.

**The target of ratings.** Each dataset and each collection has a number of ratings to reach for every
recording: 2 unless you choose otherwise, and any whole number from 1 upwards. A target of 100 or
more is asked about before it is saved ("A target of 150 ratings?"), in case a key was pressed once
too often; Keep it saves it as typed and Change it leaves the form open. A recording counts as rated once that many
different people have saved it in study mode, whoever gave it to them; a person's revisions count
once, and a report that the recording cannot be annotated is shown beside the ratings without being
one. A dataset or collection is fully rated when every recording of it in use has met the target,
and the lists mark it so. Recordings added later count at once, so a fully rated dataset that gains
recordings is no longer fully rated until they are rated too.

**Path prefixes.** A recording's ID is its path inside the folder it was registered from, so two
BIDS datasets would both have `sub-001/eeg/...`. The study refuses to register a recording under an
ID that belongs to a recording of another dataset, even when replacing, and the Recordings section
says so before anything is sent. A dataset with a path prefix, such as `ds003420`, puts it in front of
every recording ID registered into it (`ds003420/sub-001/eeg/...`), which keeps the two apart.
Opening a recording matches its fingerprint and file name, so annotators open their files as before.

**The recordings of a dataset.** Its page lists its recordings with their format, length, channels,
how many people have been given each and how many have rated it against the target. Tick recordings
to move them to another dataset (Move to) or to add them to a collection (Add to, which offers the
collections in use and A new collection…). Hand out this dataset… opens the hand-out form with the
dataset chosen, Add recordings to it… opens Recordings with the dataset chosen for adding, and Who
has rated what opens its recordings in Tracking. Its hand-outs are listed at the foot of the page.

**Collections.** A collection is a hand-picked, ordered list of study recordings drawn from any
datasets, such as "Pilot: 20 hard recordings", with a target of ratings of its own. Make one by
ticking recordings on a dataset's page and choosing A new collection…, or with Build from filters on
the Collections tab: choose the datasets, part of a file name, a format, a range of lengths in
minutes and "rated by at most" a number of people, and optionally a random sample of a number of the
matches. The sample is drawn with a seed, shown in its field, so the same filters and seed draw the
same recordings again. The form says how many recordings match and lists them before Make a
collection of these; retired recordings are left out, and a collection holds at most 2,000. The
filters are kept with the collection, and its list of recordings is what counts. A collection's
page shows its recordings in order, with Move up, Move down and Take out of the collection for each,
and its details, which can be changed, archived or removed (once no open hand-out names it). A
retired recording stays in a collection and is given to nobody new; a recording whose registration
is removed leaves every collection.

### Tracking

The Tracking tab shows who has what. Choose its rows: Datasets, Collections or Hand-outs. Each row
shows how many of its recordings in use have met the target of ratings, then one column for each
person who has been given something of it, headed by their ID with their name beside it where the
study has it. A cell such as "38 of 40" counts what the person has saved of what they were given, with
an Overdue chip when a hand-out with a passed due date still leaves them work, or Done; hover the cell
for the rest: revisions, recordings set aside, in progress, opened or locked until the competency
assessment is passed, when the first recording was given, when the last was saved, and the due date.
Filter the rows by person, by Overdue only and by whether they are complete, and sort by any column.
The line above the table says when the figures were worked out ("Figures from 10:42"); on Firebase
they are kept for up to two minutes to spare the study's reads, and Refresh works them out again.

Choose a row's name to see its recordings one by one: each cell says where one person stands with
one recording (Not given, Given, Opened, In progress, Locked, Saved, Revised v2 or Set aside), with
the dates in its title: when it was given and by whom, opened, first and last saved, set aside, and
the due date. Ratings shows the different people who saved it against the target. Filter by status,
person, Overdue only or file name; a long dataset comes 1,000 recordings at a time, with Load the
next. Download as a table (CSV) gathers every page with the same filters into one file, one row for
each recording and person, with the columns `target_kind`, `target_id`, `recording_id`, `file_name`,
`dataset_id`, `annotator_id`, `status`, `assigned_at`, `assigned_by`, `handout_id`, `task_id`,
`opened_at`, `first_saved_at`, `saved_at`, `version`, `set_aside_at`, `due_at`, `overdue`, `n_rated`
and `ratings_target`. The table names people by their IDs only, like the study's other research files.

## Recordings

The Recordings section lists the registered recordings: those of the study and those of each
reference set. Filter the list by where the recordings are, by the dataset a study recording belongs
to (Datasets, above), by whether they are in use or retired, or by name. Manage shows a recording's details (its format, length, channels, file size and
fingerprint, who added it, when and how, and what was found when it was added) with the notes the
study team keeps about it. The recordings with something found when they were added are also listed
under Problems, where they can be dismissed once looked at.

### Adding recordings from this computer

Choose the dataset folder with Choose a folder…, or the files of some recordings with Choose
files…. Your browser then reads each recording with the same rules as `electrotag-web register`
on the command line: it finds the recordings among the files (EDF, BDF and BrainVision, the latter
with its .vhdr, .vmrk and .eeg files), works out the fingerprint of each data file, reads the
channels and their types, the original events and the stretches without data, and uses the BIDS
files beside each recording (channels.tsv for channel types and bad channels, events.tsv and its
JSON for the events, and eeg.json for the power-line frequency that sets the notch filter, below).
The study's settings for hidden channels and channel types apply. A
progress bar shows how far it has got; large recordings take a little while, because every byte of
the data file goes into its fingerprint.

The folder you choose is the dataset folder, and each recording's ID is its path inside it, for
example `sub-001/eeg/sub-001_task-rest_eeg.vhdr`, just as `electrotag-web register` names
recordings. Choose the same folder for every batch, so that the same recording always has the same
ID.

A file that is byte for byte the same as another (the same fingerprint) under another ID, whether a
recording registered already or another file in the same batch, is marked same file as, with the
other recording's ID. Each copy would be assigned and annotated as a recording of its own, which
inflates the counts and the agreement, so copies are skipped unless you tick Add the copies too; the
study checks this as well, whichever way the recordings are sent.

When the files have been read, a table shows what was found: each recording's ID, format, number of
channels and length, with anything the checks noticed (an unusual amplitude, for example), and the
files that could not be read with the reason. Choose where the recordings go, the study or one of
the reference sets, and for the study the dataset they come from (Dataset, with New dataset… to make
one there with its name and path prefix), then Add; its button counts the recordings that will be
added, leaving out those registered already (unless Replace is ticked), copies, and recordings whose
IDs belong to a recording of another dataset. Those are marked with that dataset's name before
anything is sent, since the study leaves them as they are even when replacing; a new dataset with a
path prefix keeps the two apart. With a prefix, the table shows the IDs as they will be registered. Assign them…, afterwards, opens
Assignments with the new recordings chosen. Only the descriptions are sent, in small groups. The answer lists the
recordings added, replaced and skipped, with the reason for each skipped one. A recording that is
registered already is skipped unless you tick Replace; even then, a recording that someone has
saved results for is replaced only by the very same file (the same fingerprint), so results always
match the file that was annotated. Recordings in a reference set are offered only for training,
never for the study's own annotation.

Before Add, the page asks whether to add the recordings with their electrode positions, for the
topographic map that annotators see beside the EEG ([using ElectroTag](using.md), "The topographic
map"); Add waits for the answer. With positions, each recording takes those of its own BIDS
electrodes.tsv among the files chosen (with its coordsystem.json, matched to the recording as BIDS
matches sidecars), or, without one, the standard positions of its channel names when those are
10-20, 10-10 or 10-05 names. The Electrode positions column of the table says which, and Choose
position files… adds electrodes.tsv and coordsystem.json files that were not among those chosen. A
recording for which neither is found is named in a note and added without a map. Without positions,
a note says that the recordings will have no topographic map while they are annotated. Only the
electrodes' places on the map's drawing of the head are sent, for the EEG channels; the files stay
on this computer. To change a recording's positions later, add it again with Replace ticked, which a
recording with saved results allows for the very same file. A recording's page says where its
positions came from; recordings added before this question, or with `electrotag-web register`, have
no positions of their own, and each annotator's browser places their electrodes as the channel
chooser does (from an electrodes.tsv opened with the recording, or from standard names).

### Power-line frequency

Each recording's notch filter is set at the power-line (mains) frequency of the place where it was
recorded, so that a study can hold recordings from countries with 50 Hz and 60 Hz mains side by
side. Registration reads it from the recording's BIDS eeg.json (`PowerLineFrequency`, inherited from
the folders above it as BIDS allows), and annotators, experts and trainees then see that recording
with its notch filter at that frequency, whatever the study's setting (which still decides whether
the notch filter is on, and its harmonics). Any number is taken as the frequency, written as a
number or as a number in quotes (`"50"`), exactly as it is, without rounding. Mains are 50 Hz or
60 Hz, so a recording whose eeg.json gives another number (`55`, `49.9`, `100`) is registered with a
warning and flagged for you to confirm; one whose eeg.json gives no frequency, or something that is
not a number (`"n/a"`, `"50 Hz"`, `true`), is registered with a warning too. Either way it cannot be
given to anyone, in an assignment, a task, a hand-out, a training programme or a dataset for experts
to look through, until its frequency is known and, when it is not 50 or 60 Hz, confirmed; until then
it opens with the study's notch setting. Assigning "all" recordings, a share-out and a hand-out
leave such recordings out, with the reason; naming one is refused with the list of those that need
a frequency.

The Power-line frequency card at the top of Recordings lists the recordings without one, and those
waiting for you to confirm theirs, and a notice at the top of the admin area says how many there
are whenever you sign in. To confirm frequencies other than 50 or 60 Hz as the eeg.json gives them,
choose Confirm all, which confirms every one waiting at once, or tick some recordings and choose
Confirm the ticked as their eeg.json gives. Tick all, Tick all to confirm and Untick all, above the
list, tick on every page, so that a large upload is dealt with in one step; the page sends it to the
study in parts of 1000 recordings. The notch filter is then at each recording's own frequency, and the confirmation holds when the same recording is registered again with the
same frequency. Otherwise, find the frequency in one of three ways. Choose their folder… (or Choose their files…) reads it from the
recordings' own eeg.json: choose the folder you registered them from, and only the eeg.json files of
the recordings listed are read, each checked against the fingerprint kept when the recording was
registered (a sidecar that has changed since is named, and the recording left as it was) and the
data file checked by its size; a frequency other than 50 or 60 Hz found there waits for you to
confirm it. Otherwise tick recordings and choose 50 Hz, 60 Hz or Another frequency… (typed in Hz,
taken as it is) for them, or choose a default for a dataset in the same way: its recordings without
a frequency take the default at once, and so do those registered in it later without one in their
eeg.json. A frequency from the eeg.json always comes first (a default never replaces one waiting to
be confirmed), and registering a recording again keeps a frequency you chose for it when its eeg.json still
gives none. Every choice is written to the audit log.

While the study fixes the notch filter off for everyone (Study settings, Display filters: the notch
filter unticked with Fix these filters for every annotator), no one sees a notch, so the frequency is
not needed: recordings are given out without one, the notice stays away, and the card says so while
still listing the recordings without one, so that you can find their frequency beforehand. Once the
notch filter is on again, or no longer fixed, recordings without a frequency wait for one again.

Recordings registered before 1 December 2026, when ElectroTag began reading the frequency, are
listed as not looked for yet, and the notice asks you to choose their folder again. What was given
out before then stays given: their assignments, and the datasets experts were given to look
through, are kept, and until the frequency is known those recordings open with the notch filter at
the study's setting, as before. New recordings without a frequency are not offered to experts
looking through a dataset until it is found.

If you close the page before Add, nothing is registered. If the connection fails part of the way
through, the page says how many recordings were added; choose Add again for the rest, and those
added already are skipped. The `electrotag-web register` command remains for registering from the
command line.

### The online repository

A study can keep its recordings in an online repository, such as a Nextcloud server or any file store
that serves files at a web address, so that annotators need neither an account there nor a copy of
their own. Each annotator's browser then fetches a recording from the repository when they open it,
reads it and checks its fingerprint exactly as for a file chosen on the computer, so the recording
still has to be registered here first (above). The files travel from the repository straight to the
browser and never pass through the study. Choosing files on the computer, a recordings folder, a
copy kept on the device and Open from a link all go on working as before, for every recording and
whether or not it is linked.

The repository is optional and is switched on in Study settings, under Online repository. Check
first that the study's ethics approval and data agreements allow the recordings to be kept online,
since anyone who has a recording's share link can download it. While it is off, the study keeps any
links already made and gives them to no one. While it is on, the Online repository card appears in
Recordings, together with the places below where recordings are linked.

Only the study team links recordings, and there are three ways to do it. When adding recordings,
paste the share link of the same folder in the repository into Its folder in the online repository,
and the recordings are linked as they are added. Later, in the Online repository card, paste the
folder's link, choose a dataset or a reference set, and choose Link them; Leave the recordings that
are linked already as they are, ticked at first, links only the rest. To link some recordings
only, tick them in the list and choose Link to the online repository… in the bar under it, which
fills in the card. In each of these the study finds every recording in the folder by its path, as
when it was added: `sub-001/eeg/sub-001_task-rest_eeg.vhdr` in a folder shared as
`https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7` is fetched from
`https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/sub-001/eeg/sub-001_task-rest_eeg.vhdr`,
with the .vmrk and .eeg beside it for a BrainVision recording. A dataset added with a path prefix
is found without the prefix, as the folder had no prefix. Any other web address of a folder has the
path added after it, keeping anything after a question mark, such as the signature of a link from
Amazon S3 or Azure. Finally, a recording's page (Manage) shows its links one per line and lets you
change them, paste a link for each of its files (the way to link recordings kept in Dropbox or
OneDrive, whose folder links do not lead to the files inside them), check them, or take the link
off.

To share a folder from Nextcloud, choose Share on the folder, then Share link, and copy the link.
Leave it open to anyone who has the link, without a password, and allow viewing and downloading.
Linking a folder this way needs Nextcloud 29 or later, which serves a public share's files at
`/public.php/dav/files/`; a single file's share link (`/s/…`) works with any version.

After linking, the page fetches the start of one recording's first file as an annotator's browser
would, and says whether annotators will be able to open it or what stands in the way: a link that is
no longer shared, a share with a password, a link that opens a web page, or a repository that does
not let other web pages read its files. Check on a recording's page does the same for each of its
links. Browsers let a web page read a file from another site only when that site allows it (Cross-Origin Resource
Sharing, CORS), and Nextcloud does not allow it until the web server in front of it is told to. Ask
whoever runs the Nextcloud server to add these lines, with the study's own address (for a study on
Firebase, `https://<project>.web.app`) in place of the example. For Apache, in the site's
configuration or Nextcloud's `.htaccess`, with `mod_headers` enabled:

```apache
<If "%{REQUEST_URI} =~ m#^/(public\.php/dav/|(index\.php/)?s/)#">
    Header always set Access-Control-Allow-Origin "https://your-study.web.app"
    Header always set Access-Control-Expose-Headers "Content-Disposition, Content-Length"
</If>
```

For nginx, a `map` in the `http` block chooses the requests, and two lines go in the location that
passes requests to Nextcloud's PHP (`location ~ \.php(?:$|/)` in Nextcloud's own example), since
nginx leaves out a server block's `add_header` lines in any location that has some of its own:

```nginx
map $request_uri $electrotag_origin {
    ~^/(public\.php/dav/|(index\.php/)?s/)  "https://your-study.web.app";
    default                                  "";
}
# in the location that passes requests to PHP:
add_header Access-Control-Allow-Origin $electrotag_origin always;
add_header Access-Control-Expose-Headers "Content-Disposition, Content-Length" always;
```

The page asks for each file with a plain request, without cookies or extra headers, so nothing else
is needed. A file store such as Amazon S3, Azure Blob Storage or Google Cloud Storage calls the same
permission its CORS rules: allow `GET` from the study's address. Until the repository allows it,
annotators are told that the recording could not be fetched and are offered the next step, which is
to download the file in a new tab and choose it, as for a link they paste themselves.

Annotators receive the links of their own recordings only, and the page never shows them (someone
who reads the page's traffic with the browser's developer tools can still find them, as with any file a
web page downloads): the page fetches the files by itself when they open a recording, shows how far the download has got, and keeps a copy
on the device when they choose to. Experts and administrators who open any recording to review,
correct or replay it, or to see everyone's marks, have it fetched in the same way. A recording added
again from another file loses its link, since that would no longer lead to the file it is registered
from, and the list marks it Link out of date until it is linked again. The list marks each linked
recording Online. Every change to the links is written to the audit log with the recordings and the
repository's host. The links themselves are left out of it, because each one is a key to its file.

### Notes, retiring and removing

Retire a recording to stop offering it for new assignments; work already assigned stays, and Bring
back into use undoes it. Remove deletes the recording's registration, its description in the study,
after you confirm it on the page; the question says how many people it is assigned to, since those
assignments go with it (work in progress is kept by the study and comes back if the recording is
added and assigned again), and suggests retiring it to keep them. The EEG file itself never reached
the study and stays where it is. A recording that someone has saved, or that a reference set uses, cannot be removed, because
research results are never deleted; retire it instead.

Tick recordings in the list (the box in the heading ticks every recording the filters show) to act
on several at once: Assign to… takes the study's recordings chosen to Assignments, Retire and Bring
back into use change them all, and Remove… removes their registrations after you confirm. Each runs
one recording at a time with a line that shows how far it has got, and a table then says what
happened to each. As for people, the bar of actions stays at the foot of the window while the list is in view, one action runs at a time and closing the page meanwhile asks first. Removing keeps every recording with saved results or a place in a reference set,
says which were kept and why, and offers to retire them instead.

## Giving out work

Recordings reach people in three ways, which share one page under People, Giving out work, with a tab
for each and a fourth that lists everything given out. Assignments gives chosen recordings to chosen
people one by one, for the study's own work or for training. Hand-outs give a whole dataset or
collection to people and groups, with a due date and the title annotators see. Tasks share recordings
out so that several people annotate each one independently, which is what agreement and adjudication
need. A hand-out can also share its recordings out as tasks, and an assignment made with a due date
becomes a hand-out of its own, so the three overlap; each tab lists only what was made in its own
way, while Everything given out lists all of it. The old addresses of the three (#admin-assignments,
#admin-handouts and #admin-tasks) open their tabs.

**Everything given out** lists every recording each person has: the annotator, the recording, how it
was given, the mode, its status and the last activity. Given through says Assigned by itself, Hand-out
(with the hand-out's name, or the title annotators see and "given in Assignments" for one made with a
due date there, and "shared out as tasks" for a hand-out that shared its recordings out), Task (for a
share-out made in Tasks itself, with its name) or Training programme for the recordings of a trainee's
programme. A hand-out's name opens it, and a task's opens
the Tasks tab at that recording. Filter the list by person, by how the recordings were given or by
status, or search the recordings and the names of hand-outs and share-outs; the line above the list
counts what is shown, how much is done and how it was given. Taking a recording away is done where it
was given: Unassign in Assignments, Withdraw for a hand-out, and Change people or Remove for a task.

### Assignments

Assign recordings chooses one or more annotators (All ticks the active annotators; switched-off
accounts and administrators are ticked one by one), one or more recordings (or every recording of the
study, leaving out retired ones), and the mode: Annotation for the study's own work, or a training
mode (guided, practice or assessment) with the reference set the recordings come from. The answer
says how many assignments were new and how many existed already. Annotators see their recordings in
the order the study's selection setting gives (Study settings).

For the study's own work you may also give a due date. The recordings chosen then go to the people
chosen as a hand-out of their own, with that due date, so that it works as every other due date
does (see "Due dates and overdue work" under Hand-outs): work still open after the day is marked
overdue in the admin area, and the annotator's home page groups the recordings under "Recordings due
20 November" with a Due card. A recording someone holds already keeps its place in their list and
takes the due date. The hand-out is listed under Hand-outs by the title annotators see, with "Given in
Assignments" under it, where the due date can be changed or taken away and the overdue work
followed, and Withdraw takes back what nobody has started. Without a due date, the recordings are
assigned as before.

Every assignment lists all of them with the annotator, the recording, the mode, the status and the
last activity, filtered by person, mode, status or recording. Unassign takes an unfinished
recording away from someone after you confirm it; when they have started it, the question says that
their unsaved work stays with the study and comes back if the recording is assigned to them again.
Finished work stays with their results. A recording that its annotator set aside as one that cannot
be annotated has See the report instead, since it is settled through the problem report (Problems):
returned to their list, or given to someone else. Trainees'
recordings come from their training programme, which you change on their page in Annotators.

### Hand-outs

A hand-out gives a dataset or a collection to people and groups. It is a tab of Giving out work. The
form has four steps. What: the dataset or collection, listed with its recordings in use. Who: people,
ticked one by one (All leaves out the same accounts as in Tasks), and groups, with Also give it to
people who join these groups later. How: Everyone gets all of it, where each person is given every
recording in use, or Shared out, where each recording goes to a number of the people chosen as
independent tasks, through the Tasks tab's own share-out. When and what annotators see: an
optional due date, the title annotators see, a name for the study team and a note for the study team.

**What annotators see.** Annotators see a hand-out by its title alone: their home page groups their
recordings under it and shows its due date. The title starts as the dataset's name for a source
dataset, and as "Recordings due 20 November" (or "Recordings to annotate" without a due date) for a
collection, so that a collection's name, such as "Pilot: 20 hard recordings", never reaches the
people annotating it and cannot colour their work. The field shows the title that would be used; type
another to change it. The names, descriptions and notes of datasets and collections, and the team's
note on a hand-out, stay in the admin area.

**Preview, then Hand out.** Preview the hand-out works out what it would do without doing it. For
Everyone gets all of it, a sentence such as "40 recordings to 3 people: 118 new assignments; 2
recordings that people hold already stay as they are, with this hand-out's due date.", each person's
new recordings and those they hold already, and the recordings left out with the reason (retired,
for example). A recording someone holds already keeps its place in their list and takes the
hand-out's due date. For a share-out, the preview is the Tasks section's own, with each person's
share and how evenly the pairs of annotators share recordings; a recording that has an open task
already is left out, so a second share-out of the same recordings needs the first one's tasks closed.
Hand out is ready once the preview is shown, and a change to the choices asks for the preview again.
The hand-out is made once, however often the button is pressed or however late the answer arrives.

**Due dates and overdue work.** A due date is a day, given here or with recordings assigned in
Assignments. From the day after it, by the study's own date,
a person who still has recordings of the hand-out that are neither saved nor set aside is overdue:
the hand-out's row, its page, the tracking grids and Overview mark it, and the annotator's home page
shows a Due card with the overdue chip. Due dates never change the order of work, which the study's
selection setting decides.

**Every hand-out.** The list shows each hand-out by its name, with the title annotators see under it,
what it gives, how, to how many people, its due date with how many people are overdue, its progress
("30 of 80 saved, 2 set aside") and its state, with a chip when recordings have been added to its
dataset or collection since. Filter it by state, Overdue only or a search of names and titles. A
hand-out's page lists each person's part (given, saved, set aside, left to do, and whether they are
overdue), and offers: change the due date or the title; Give the 12 new recordings, for recordings
added since it was handed out, which wait until you give them; add people (for Everyone gets all of
it); Who has rated what, which opens it in Tracking; and Withdraw…, which takes back only what
nobody has started. Saved work, drafts and recordings set aside stay with the people who have them,
and the hand-out stays on record as withdrawn.

#### What would be notified

ElectroTag sends no email yet. At the foot of the section, What would be notified lists what a notice
would say if it did, worked out from the study as it is now: datasets and collections newly fully
rated, people with overdue work, and a weekly summary of the open hand-outs. Each notice shows who it
would go to and its text, with Copy the text to paste it into an email of your own. Nothing on the
page is sent. Sending notices by email waits for the study to choose an email service and to check
that its ethics approval and data protection arrangements allow reminders to annotators and summaries
that name them.

### Tasks

Tasks share recordings out so that several people annotate each one independently, as in the
dual screening of a systematic review: each recording, or each part of one, goes to k annotators
(2 to 10), who meet it as one more recording in their own list. Once all of them have saved it, the
differences between their versions are the task's conflicts, which experts adjudicate. Known-answer
recordings can be mixed in to measure each person's accuracy. It is a tab of Giving out work.

**Sharing out.** Choose the annotators to share among. All ticks the active accounts with the
annotator role whose study work is open. It leaves out switched-off accounts, accounts without the
annotator role (an expert who only adjudicates, or an administrator who does not annotate) and
trainees whose study work is locked until they pass the competency assessment, and the list marks
each of them (for example "trainee, study work locked" or "expert only, no annotator role"). Tick any
of them by hand if you mean to: the preview then warns that a locked trainee's tasks wait in Collecting
until they pass, and that someone given tasks cannot adjudicate them. Then choose the recordings (every
recording of the study, or those you tick), how many annotators each recording goes to (Study
settings, Corrections and adjudication, sets the starting number), and the part of each recording: the
whole recording, one stretch of each (from and to, in seconds), or consecutive parts of a length you
choose, which may overlap. A share-out can have a name, such as Pilot round, to find its tasks by
later. Preview the share-out works out what would be made without making anything: a sentence such
as "200 tasks, each to 2 people: 400 new assignments. Everyone gets 40.", how evenly the pairs of
annotators would share tasks (for example "After this share-out, each of the 45 pairs of annotators
shares 4 or 5 tasks", counting the study's earlier tasks too), any warnings about the people
chosen, each person's open tasks now, their new ones and their total after it, the tasks
themselves, and what is left out and why. Make the tasks is ready once the preview is shown, and any change to the choices asks for the
preview again. The tasks are made once, however often the button is pressed or the answer is late.

Each task goes to the people with the fewest open tasks, so the work is shared evenly. Among people
equally free, it goes to those who have shared the fewest tasks with each other so far, counting the
study's earlier tasks too, so that every pair of annotators shares about as many recordings: pairwise
agreement compares each pair on the recordings they share, and a pair with few in common gives a
less certain figure. With 10 annotators and 200 recordings, each person gets 40 and each of the 45
pairs shares 4 or 5 when every recording goes to two people (13 or 14 when it goes to three). The
last ties are settled by a fixed order, so the same choices give the same share-out. Someone who already has the
whole recording comes first for a task of the whole recording, and their assignment joins the task;
they are left out of a task for a part of it, which would shut them out of the rest. Nobody holds two
parts of one recording, so a recording cut into many parts needs at least k people for each part. A
recording that already has an open task is left out. Tick Turn recordings already given to two or
more of these people into tasks to make tasks of assignments as they are, for example those of a
study that began before tasks existed: each such recording becomes a task of the people who have it.

**Parts of a recording.** An annotator given a part sees it named at the top (Your part: 0:20 to
0:40), with the rest of the recording hatched; the view stays within the part and a second either
side, a mark outside it is refused with a plain message, and what counts as viewed is the part
alone. The study refuses a draft or a save with a mark outside the part as well.

**Known answers.** Choose a reference set under Known answers to make known-answer tasks: each
recording of the selection that has a reference in that set goes to every annotator chosen, and
nothing in the annotator's list or view tells it apart from other work. Use a set kept for this,
with references the study trusts and no trainees enrolled in it, since its recordings would
otherwise be familiar. After each save the annotations are compared with the reference, as practice
feedback compares them, and Accuracy on known answers lists each person's number of known answers
saved, their mean score (F1, the balance of artifacts found and marks that match) and how often they
chose the right type. Once a person has saved as many known answers as the study's settings ask
(Corrections and adjudication), a weight appears for combining their marks with other people's. Known-answer
tasks are never adjudicated.

**Every task** lists the tasks with their recording, part, people (each with their letter and where
they stand), how many have saved, and the status: Collecting while some have still to save; All
saved once everyone has (Conflicts to resolve or Agreed once the conflicts are counted); Being
adjudicated and Adjudicated as the experts work through it; Known answer for a known-answer task.
Filter by status or person, or search the recordings and the share-out names. Change people takes
someone out, puts someone in, or replaces one by the other; someone who has saved stays. Close takes
the recording from the lists of those who have not saved it and keeps every saved result; Reopen gives
it back. Remove takes away a task that nobody has saved yet, with its assignments (someone who had
the recording before the task keeps it). Every change goes into the audit log, and the results zip
holds every task and the known-answer scores (docs/file_formats.md). The demonstration shows the
section and says that sharing out needs a study server or Firebase.

## Training

Reference sets hold the recordings and the experts' annotations behind the training programme, the
competency assessment and the short-segment quiz. The experts' annotations stay with the study:
trainees see a reference only where the programme shows it to them (the guided steps, and the review
after a practice recording when the set allows it).

Choose a set on the left, or create one with New reference set (an identifier such as `pilot`, which
cannot be changed, a name and a description). Its page has four tabs. The study's experts set up
reference sets in the same way, from Training sets in the expert area ("The expert area" below).

### Recordings and references

The first tab lists the set's recordings, what each is used for (guided learning, practice or
assessment), where its reference came from and how many annotations it holds. To add a recording,
choose it (it must be registered first, in the study or in this set; the list offers only the
recordings with annotations to make a reference from, those that someone has saved annotations of
or that already hold a reference in a set, and every registered recording when the reference is an
annotation file, since the file brings its own),
choose how it is used, with
no default, because a recording used by mistake for assessment after practice would no longer be
blinded, and choose where its reference comes from. There are four sources.

**Someone's saved annotations.** An expert annotates the recording in the study, in Annotation
mode, and saves it; their saved annotations become the reference. This is the simplest way to make
a reference in a browser study: give the experts accounts, assign them the recording, and add the
reference once they have saved.

**An annotation file.** An ElectroTag `_annotations.json`, for example one an expert saved in
another ElectroTag study. It must be for the same recording (the same sampling rate and length).

**A consensus of several annotators.** Two or more experts annotate the recording and the study
combines their saved annotations, sample by sample and type by type: where enough of them marked an
artifact of a type, the consensus has it. Needed to agree is that number (empty means more than half
of them); Merge gaps joins stretches of the same type separated by less than that many seconds;
Shortest artifact leaves out shorter pieces. Afterwards the page lists every stretch where the
experts disagreed, with who marked it and what the consensus kept, for adjudication; differences
shorter than 0.1 s, where the experts' boundaries differ a little, are listed apart under their own
heading, so that the stretches worth adjudicating come first. Download the table (TSV) saves every
row. For a crowd study, where people differ in measured accuracy, the admin operation behind this
page can weight each person, by their accuracy on the known-answer tasks or by weights given
(`weights` of the consensus Source, [api.md](api.md) "Derived versions in the analyses"): a moment
is then in the consensus when the people who marked it carry more than half of the total weight.
The page itself makes the unweighted consensus.

**A finished adjudication.** The adjudicated version of a whole recording from the expert area's
adjudication queue (see Adjudication below): the marks the annotators agreed on and the
adjudicator's decision on each conflict. Choose it from the list of finished adjudications; the
recording is the adjudication's own, so the Recording field above is not used. The reference is
recorded with the people compared as its experts and the adjudicator, and keeps the versions
compared as its sources. An adjudication of a part of a recording cannot become a reference, since
a reference covers the whole recording. The same can be done from the queue's **Make it a training
reference…**.

**An adjudicator's own annotations.** The older way, outside the adjudication queue: after
reviewing the disagreements, an adjudicator annotates the recording in the study; their saved
annotations become the reference, recorded with the experts whose disagreements they resolved.

A study recording added to a set is copied into the set, and the copy is offered only for training.
Write a note about the reference (who the experts are, how they worked); it is kept with the record
of where the reference came from.

Manage changes what a recording is used for and, for a guided recording, how much help it gives:
by its place in the set (the first guided recording shows each artifact, the second names it,
later ones only say an artifact follows), or one of these levels chosen for it, and the line under
the choice says what the level chosen does. Show each artifact outlines each of the experts'
artifacts on the screen, with its type and channels, for the trainee to mark over; Name each
artifact tells the trainee its type and shows a screen that holds it, and they find where it is;
Only say an artifact follows leaves them to find it, choose its type and mark it; and Correct the
marks gives them a copy of the experts' marks with deliberate mistakes to put right. Correct the
marks is offered only for a recording whose exercise has been made from its reference as it is now
("Correct the marks" below); until then a note under the choice says to make it first, and it
appears as soon as it is made. When a recording
that trainees have already annotated in training becomes an assessment recording, the page warns
that the assessment is no longer blinded for them. Edit the guided notes writes the note shown with
each of the experts' annotations while a trainee is guided through the recording. Remove from the
set takes the recording and its reference out of the set.

### Settings

The set's name and description; whether trainees are offered a review of each practice recording
against the reference; who may use the set (nobody ticked means everyone); the pass mark for
practice, as a score (the F1 of matching the experts' artifacts, which falls for each one missed and
for each mark that matches none) and the share of the artifacts found given the right type; and when
a guided step matches, as how close the start and end must be (in seconds or as a share of the
artifact's length) and how many of the channels must be the same. A set that trainees are enrolled
in, or have saved work in, cannot be deleted.

**Matching in practice and assessment** decides when a trainee's mark counts as finding one of the
experts' artifacts, for the practice score and for every competency measure: by overlap (the time
both marks cover divided by the time either covers, at least 0.2 by default), by start and end each
within a tolerance (0.5 s by default), or by both. Changing it changes the result of a competency
report the next time the report is opened, including for trainees who have already finished. The
defaults are starting points; [Study settings](study_settings.md#competency-criteria) says where
they come from, and the [reliability guide](reliability_guide.md#choosing-settings) how to choose.

### Competency criteria

The criteria decide whether a trainee's assessment meets the standard. Each measure (event F1,
sensitivity, precision, kappa and positive agreement sample by sample, positive agreement sample by
sample in each channel, the mean overlap of matched events in time and in channels, the share given the same
label, and extra events per minute) can be ticked with a threshold, overall or in every assessed
category. A threshold can be given straight away, and giving one, or changing where it applies, ticks
its measure; only the ticked measures count and are saved. A category is assessed only when the
reference has at least the given number of events of it. Leave every measure unticked to report results without a pass or fail decision. ElectroTag
suggests no thresholds: they depend on pilot data and on how well the experts agree with each other.
The Overview's Before the study starts lists each set's criteria under Training standards, to confirm
before the study starts.

### Quiz

The quiz shows short segments of the set's recordings and asks which artifact type is the main one.
Each item names its recording, the start and end of the segment, how much EEG to show around it,
the correct answer and any other answers to accept (where the study's catalogue gives the type's
group term, such as Eye-artifact for an eye blink, one tick accepts that too), and an explanation
shown after each answer when the quiz gives feedback. The form offers the set's guided recordings
whose reference marks artifacts, and under The segment it lists the artifacts the experts marked on
the chosen recording, in time order with their type, times and channels, and a list
of the types narrows it; choosing one fills in the start, the end and the correct answer. Look at it
on the EEG, under the times, opens your copy of the recording (read in your browser and never
uploaded) and shows the segment as the quiz will, drawn again as the times change. The times can
still be changed by hand. To add several at once, tick their boxes in the list, or press Select all
(which ticks every artifact listed under the type chosen), then Add the chosen quiz items: each
becomes an item of its own, its type the correct answer (with its group term when Also accept its
group term is ticked), the experts' note as its explanation and the context shown in the form. An
artifact already in the quiz is marked Added and cannot be chosen again, and the study refuses the
same segment with the same answer twice.
Annotators allowed to use the set are offered its quiz, and trainees take it as the recognition check of Meet the artifacts. A segment never comes
from a practice or assessment recording, of this set or of another set that holds the same file:
the experts' annotations of those are the answers trainees are scored against, so such an item is
refused. A quiz with an item of that kind from before (or from a recording given such a use later)
is held back: the tab says so and names the items, trainees are not offered the quiz and it is left
out of the recognition check, until those items are removed. The library's Promote follows the same
rule.

### Snippets

Snippets are the short examples trainees look through in the second stage of their training path,
Meet the artifacts. The tab lists the set's own snippets, then those made from the guided recordings:
one for each of the experts' annotations there, with its guided note as the explanation (change the
notes with Edit the guided notes under Recordings and references). Add a snippet takes one of the
set's recordings whose reference marks artifacts and lists those artifacts, as the quiz's form does: choosing one
fills in its type, where it starts and ends and the channels it is on (and its guided note as the
explanation, when the explanation is still empty). Several can be ticked, or all of them with Select
all, and added at once with Add the chosen snippets, each with its type, times, channels and the
experts' note; an artifact the set already has as a snippet is marked Added and cannot be chosen
again, and the study refuses the same snippet twice. It takes the type, where the artifact starts and ends, how much EEG to show on each side (2 s
unless you choose up to 10 s), the channels it is on (none for the whole montage) and an
explanation of up to 1000 characters. A snippet is at most 60 s long. As you type the times, a line
under them says how long the recording is, how long the snippet lasts and which stretch trainees see
with the EEG on each side. Look at it on the EEG opens your copy of the recording (read in your
browser and never uploaded; the demonstration offers its built-in copy) and draws the stretch as
trainees will see it, with the artifact outlined on the channels you named, drawn again as you change
the times or the channels. Practice and assessment recordings are never offered, because a snippet of
one would show trainees its answers, and the same holds for a recording that another set uses for
practice or assessment; snippets of such a recording, including those made from a guided reference,
are left out of the gallery. Remove takes
a snippet out after asking. Experts add and remove snippets with the same operations in the expert
channel (`snippet_add` and `snippet_remove` in [the API](api.md), "Training stages").

### Artifact type descriptions

Under the reference sets, Artifact type descriptions puts any artifact type in the study's own words.
Choose a type: its description (the definition from the catalogue, shown on the type buttons, in the
type picker, in training and at the top of its entry in the artifact reference guide) and the words of
its guide entry (where it shows, its frequency, its shape, its duration, and how to tell it from each
look-alike, with Add a look-alike and Remove) are shown as they stand, each marked as the original or
the study's own words. Change any of them and press Save; annotators and trainees see the new words
the next time a page opens, and your own pages at once. Use the original beside a field takes that
field back. The example pictures of the guide stay as they are, and a description cannot be left empty.
Each change is written to the audit log with the words saved, under the name of whoever made it.
Experts can do the same from the expert area's Training sets.

### Looking for training recordings

Experts can look through a whole dataset for the recordings that suit training, and ask for them to be
added. Give an expert a dataset on its page under Data, Datasets: **Experts looking for training
recordings** lists the study's experts, and ticking one lets them look through every recording of the
dataset in use, from their own copy of the files, in the expert area's Find training recordings
("The expert area" below); unticking takes it back, and each change is in the audit log.
Administrators may look through every dataset without being given it. What an expert marks, writes and
rates while looking is theirs alone: it is never saved as study work, never exported, never in the
results zip or an analysis. Looking is recorded in the interaction log in a visit of its own, of mode
`browse`, because the expert works under other conditions than in study work: the activity analysis
and the download of the logs leave those visits out unless they are asked for
([interaction logs](interaction_logs.md), "Looking for training recordings").

**Recordings the experts asked for**, below the reference sets in Training, lists the experts'
requests, those waiting for a decision first (choose Approved, Declined or Every request to see the
others), each with the recording, its dataset, who asked, their rating (Yes, Maybe or No) and the
types of the marks they made while looking; their notes stay their own. **See on the EEG**, under
the marks, opens the recording from this computer (its fingerprint is checked against the study's
copy) with the expert's marks shown read only beside their rating, so that you can look at them before
deciding; Close brings you back to Training. Tick requests, choose a
training set from the list and press Approve into the set; the last choice of the list, A new
training set…, asks for the new set's identifier and name and creates it as it approves. Decline
declines the requests ticked, with a reason the expert sees if you give one. A declined request may be
made again.

An approved recording waits in its set under **Awaiting annotation**, on the set's Recordings and
references tab, with who asked for it and when it was approved. Give it to the experts to annotate
properly (Giving out work), then add its reference as any other ("Recordings and references" above):
once the set holds it, it leaves the list by itself. Take off the list takes it off sooner. An expert
who marked the recording while looking does not have to mark it again: when they open it as their
own work, they are asked once whether to accept those marks as they are (saved straight away, with the
usual checks), edit them or start over. Their saved files then record which annotations came from
looking (`context.from_browsing`, [file formats](file_formats.md)), and the activity analysis leaves
those annotations out of its timings.

**Artifact types that need training material**, also in Training, lists the types chosen in Study
settings (under Training policy; the types on the number keys 1 to 9 until you choose), each with the
number of the experts' reference marks of it in every training set, the quiz answers of it and the
sets that hold it, and names the types that have none yet.

### The example training set

Create the example training set makes ElectroTag's simulated set (two recordings to learn with the
experts and one to practise on) and offers its recordings as a zip file to give to trainees. It is a
placeholder until your experts' recordings are ready; replace it then.

### Before the study starts

Some settings decide what the study's results mean, so the study team chooses them before the first
annotator saves a recording and reports them with the results, much as a study's analysis plan is
registered before its data are collected. Until each of them is confirmed, a card at the top of the
Overview, **Before the study starts**, lists them with their values in words. The **agreement
settings** are the agreement analysis's time bins, matching, categories and the other settings of what
is measured, saved as the study's own on the Analyses page (Save these as the study's pre-registered
settings, under Settings of the analysis). **Working time** is the measure of working time the study
reports, active time (idle time and time in other programs left out) or wall-clock time, together with
the number of seconds without input after which an annotator counts as idle; both are chosen in Study
settings, under Interaction log. **Repeat ratings** says whether recordings are rated again for
test-retest reliability, which ones, how many times and how many days apart, as chosen in Repeat
ratings. **Training standards** gathers what decides whether a trainee passes: for each reference set,
its practice pass mark, how many assessment recordings it has and its competency criteria (a set with
no criteria ticked is described as one whose assessment reports results without a pass or fail), and
the study's training policy, what study work waits for and which stages trainees may skip. These live
in each set (Training, Settings and Competency criteria) and in Study settings, so the button beside
the group opens Training, where a study without any set yet creates one or adds the example set. A
study that uses no training confirms that instead, with Confirm: no training, and creating a set
later asks for the group to be confirmed again.

Every one of these has a default, so ElectroTag cannot tell an untouched study from one that kept the
defaults on purpose. Each group therefore has its own **Confirm** button, which records who confirmed
it, when and the values confirmed; the button beside it opens the section where the group is chosen.
Changing a set's pass mark or criteria, adding a set or an assessment recording, or changing the
training policy marks the training standards as changed in the same way. Confirm confirms the values
on your screen: when another administrator has changed the group since you opened the Overview,
nothing is confirmed, a note says so, and the list shows the values as they are now to check and
confirm again.
Confirm stays greyed out for the agreement settings until the study has saved some of its own. A group
whose settings change after it was confirmed is marked Changed since confirmed, with Confirm again,
and every confirmation is kept in the audit log. Once every group is confirmed, the card folds into
one line, Settings chosen before the study started: all confirmed, which opens to show them.

The study counts as started when the first study recording is saved (training does not count). A
confirmation says whether it came before or after that, and once the study has started the card says
so too, so that a group confirmed late is recorded as such. The results download holds the
confirmations with their values (`study/preregistration.json`) and, once saved, the agreement settings
in the form `electrotag-agreement --config` reads (`study/agreement_settings_preregistered.json`).

## Analyses

The study computes the analyses from the saved annotations and the interaction logs, with the same
code as the command-line tools, and sends back a report and its tables. Each report appears in a
frame on the page, separated from the rest of the application, and Download the report (HTML) and
the buttons named after its tables save them. An analysis can take a while on a large study; the
page shows that it is working, and its button cannot be pressed again until the answer arrives.

The **agreement analysis** compares annotators with each other, or, with **Who is compared** set to
Each annotator with their own repeat ratings, each person's first rating of a recording with their
own repeat ratings of it (see Repeat ratings). It compares them by category and time. The channels a mark was on are
left out, so the same type marked at the same time agrees on whatever channels; Time and channel, under
Compare in Settings of the analysis, adds the tables that compare the channels too. Choose the
annotators and the recordings (none ticked means all of them), the kinds of session (usually
research annotation), and whether everyone is compared with one reference annotator (an expert, for
example) rather than every pair with each other. Categories chooses the artifact types; ANY-artifact
(any artifact against none) is always included. Settings of the analysis holds the measures' own
settings, with ElectroTag's defaults: the time bins for the binned comparisons, the share of a bin
an annotation must cover, how events are matched (by overlap, by the closeness of their start and
end, or both) with the overlap thresholds and the main threshold, the tolerances, whether one event
may match several, the channel overlap needed (shown under Compare once Time and channel is ticked,
since it counts only when channels are compared), which channels to leave out, and when a category has too few annotations for the figures. The defaults are starting points:
choose the settings for your study before you look at its results, report them, and keep The
settings used (JSON) with the report. Each setting links to the part of the reliability guide that
explains it.

**Save these as the study's pre-registered settings**, at the foot of Settings of the analysis, keeps
the categories and these settings as the study's own (all of them apart from the report's layout:
Fewest annotations for figures and Recordings drawn as timelines); confirm them on the Overview, under
Before the study starts. From then on the form starts from them, with a line at its top that says
whether they are confirmed, and each report's summary says whether the analysis used them. An analysis
whose settings differ is still run, with a warning that names the settings that differ and says to
report it as exploratory. Who is compared, the versions and the sessions are chosen for each analysis
and never make it differ.

**Versions** chooses what is compared once experts have corrected or adjudicated work: the
originals, as the annotators saved them (the default, which leaves every correction and adjudicated
version out); the versions as the experts corrected them, where a recording whose corrections are
still waiting for adjudication is left out and named in the warnings; or each annotator against the
adjudicated versions, which are then the reference (the Reference annotator field is hidden). Against
the adjudicated versions, a recording without a finished adjudication is left out and named in the
warnings; known-answer recordings are left out too, without a warning, since they are scored against
their references and never adjudicated.
**Compare** can take each task's part of a recording on its own rather than whole recordings. With
another version than the originals, Compare with the original versions (ticked at first) runs the
analysis of the originals too, with the same choices, and shows above the report a table of the key
results of both, pair by pair, with their difference; against the adjudicated versions the pairs
differ, so the mean over pairs is the row to compare. The report then opens with a paragraph on the
versions analysed and has a section on what the corrections or the adjudication changed, with the
tables `versions.tsv`, `corrections_effect.tsv`, `adjudication.tsv`, `adjudication_pairs.tsv` and
`adjudication_survival.tsv` that the reliability guide's "Versions of the annotations" explains.

Above the report, a few lines give the recordings analysed, those with two or more annotators to
compare, the annotators and the recordings left out because they were set aside; the key results
are in the report. Besides the tables of the command (the reliability guide lists them), the report
offers `annotation_notes.tsv`, every annotation that carries a note with its annotator, place,
confidence and note, which is always sent, and the confidence tables (`confidence_by_annotator.tsv`,
`confidence_sensitivity.tsv` and `confidence_calibration.tsv`) that the reliability guide's
"Confidence of the annotations" explains. On a large study the tables of every matched and unmatched
event (`events_matched.tsv` and `events_unmatched.tsv`) can be too large to send through the page;
the warning then says so. The settings used (JSON) is the file that `electrotag-agreement --config`
reads, with the recordings left out named in it, so the command shown under the downloads,
`electrotag-agreement Annotated_Events --config agreement_settings.json`, run on the results zip
with the file beside its `Annotated_Events` folder, repeats the analysis with the same recordings
and gives the same numbers, those large tables included.

The **activity analysis and learning curves** summarise the interaction logs: time spent, clicks
and keys, confidence ratings and notes on the annotations saved (counts only, never the text of a
note), problems reported, the feedback on reviewed work that annotators read, and how annotators got
faster with practice, for everyone or for the annotators ticked. Expert work (corrections,
adjudication decisions and replays watched) has a table of its own and stays out of the learning
curves, and a second table lists the training stages each trainee skipped.

A **competency report** compares a trainee's assessment recordings with a reference set's
references and criteria, once every assessment recording is saved, and shows whether the criteria
are met; download it as HTML, and its data as JSON. The trainee list offers first the people whose
training programme is the set chosen. When the report cannot be made yet, the message says what is
missing and where to look.

### Deciding an assessment

Under a trainee's competency report, when the reference set is their training programme, Decide
T03's assessment says what its criteria concluded and whether anyone has decided it, with Pass and
Fail. Your decision counts whatever the criteria said: Pass opens their study recordings and Fail
keeps them locked, and the criteria's own result is kept with the decision and in the audit log. Before
deciding, Look at it in the viewer beside each assessment recording opens the recording from this
computer, as a review does, and shows the trainee's marks beside the reference, labelled with their
ID and Experts, with what they missed, what they marked that the experts did not and where the type
differs, as the practice review shows a trainee; N and P step through them and Back returns to the
report. After Fail, ElectroTag asks you to go through the areas of weakness with the trainee, so that
they know what to work on before they try again, and lists them: the criteria not met and the artifact
types with the lowest scores. Then reopen their training or give them a new assessment on their page.
A decision can be changed (a pass to a fail, or back) until the training is reopened or a new
assessment given, which starts a new round without one. Experts see none of this; it is for
administrators.

**Probability maps** downloads, for every recording with at least the number of raters chosen (two or
more), the weighted share of its raters who marked each sample as an artifact: one TSV a recording, with
`probability.json` beside them recording the weights and the raters, for training and checking automatic
artifact detection. Maps of chooses any artifact alone or each type as well, and Break each map down by channel as well
adds a map for each channel. The weights are those last chosen in a recording's probability map (Everyone's marks,
"Probability maps"), and the card says what they are. The answer names the recordings left out for having
too few raters and those that come from only two.

## Results

Each person's work lists each person with their work done, in progress and to do (and any that
cannot be annotated), their training programme's stages and when they were last seen; Work shows
their recordings one by one, and Download the table (CSV) saves the list. Reviews lists every review
of saved work, newest first, filtered by annotator, reviewer or mark; open one to read its marks and
notes. Download all results (zip) gives every result of the study in one file: the annotations in
ElectroTag's usual folders (an `_annotations.json`, `_events.tsv`, `_events.json` and
`_session.json` for each recording and annotator), the interaction logs, the training progress, the
reports, the problem reports and the reviews, under `Annotated_Events/`; the study's settings
(`study/electrotag_study.json`), its audit log (`study/audit_log.jsonl`, one change a line, oldest
first) and its recordings' manifests (`study/manifests.json`); and a `README.txt` that says what is
where and how to analyse it. The answers to the sign-up questionnaire are in
`Annotated_Events/questionnaire/` by annotator ID, with every earlier set of answers and the version
of the questions each was given to. Names and contact details go into the zip only when you tick
Include names and contact details, as `contacts.csv` at its top; the page then warns that the file
identifies people, and the download is noted in the audit log. When the results are too large to send through the page, the
page gives the command to use instead: on a study server the results are already in the study
folder's `Annotated_Events`, and on Firebase `electrotag-web export` writes them into the same
folders (docs/firebase.md).

Interaction logs downloads the logs of the visits, each from signing in to signing out, as one zip
file: every log when nothing is chosen, or those of the people ticked, of the kinds of session
ticked (annotation, guided training, practice and assessment, and, only when ticked, experts looking
for training recordings, whose visits are made under other conditions), of the visits begun between two days
and of the visits that opened any of the recordings ticked. A visit belongs to each kind of session of the
recordings it opened, so one visit of the training programme can be chosen for guided training, practice
or assessment, and a visit that opened no recording belongs to its own kind. A visit chosen for a recording keeps all
of its events, so that its log stays whole; each saved version's own share of the logs is in the
results zip. Each log is the JSON Lines file of the [interaction logs guide](interaction_logs.md), under
`interaction_logs/annotator-<ID>/`, beside `interaction_logs/visits.tsv`, which lists the visits with
the recordings each opened, and a `README.txt` that records what was chosen; `electrotag activity`
makes the activity tables and report from the folder. The download is noted in the audit log with
what was chosen. When nothing matches, the page says so; when the logs are larger than the page can
send, it asks for fewer people, sessions or days, and gives the command that exports the whole study.

### One person's saved work

A person's Work, here and on their page under Annotators, has two more buttons beside each recording
they have saved. **Download** gives every saved version of that recording in one zip, a folder for
each version holding the files the results zip holds for it (the `_annotations.json`, `_events.tsv`,
`_events.json`, `_session.json` and `_time_viewed.txt`, with `_channels.tsv` when channels were
marked bad).

**Withdraw** takes every saved version of a study recording out of the study's results: from the
lists, the progress figures, the analyses, the results zip and `electrotag web export`. It first
asks what happens to the recording in the person's list. Give it back to annotate again puts it
back among their recordings to do, and Take it off their list removes it, so that it can be given
to someone else. The work is kept aside rather than deleted, and is listed under Withdrawn work
with **Restore**, which puts every version back as it was and the recording back on the person's
list as done. Restore waits while the person has saved the recording again since, because the new
work would take the same version numbers; withdraw that first to put the earlier work back.

Some work stays where it is. Training work belongs to the trainee's programme and its competency
report, so only study recordings can be withdrawn. Work that an expert has corrected, or that an
adjudication has compared, stays while that correction or adjudication exists, because they were
made from it. A recording that came to the person through a task can be given back to them, while
taking it off their list is done by taking them out of the task under Tasks.

When the whole results were downloaded after the work was saved, Withdraw says so first, with when
and by whom, and asks again: the results zip, the download from the study server's address and
`electrotag web export` are each noted in the audit log for this, and a copy downloaded then still
holds the work, which withdrawing cannot reach. Downloads made before this check was added in
November 2026 are noted only when they included the names and contact details. On a study server,
anyone who can read the study folder can also copy `Annotated_Events` directly, which the study
cannot see. Withdrawn work is kept in the study folder's `withdrawn/` folder on a study server and
in the study's `withdrawn` documents on Firebase. Each withdrawal and restoration is in the audit
log, with who did it, the versions and what happened to the recording.

Annotators can download their own saved files of each recording themselves, from the Saved dialog
after Save and Finish and from their History (see "Your own files" in the
[annotators' guide](using.md#your-own-files)). They get exactly the files that this zip holds for
them, one recording and one version at a time, and never anyone else's; Download all results (zip)
stays the way to collect the whole study.

## Reviewing saved work

A lead annotator can spot-check a saved recording, annotation by annotation, and the annotator sees
the feedback. Choose Review beside a saved study recording in a person's Work (Annotators, then
the person) or in Results (Work beside the person). Open the recording from this computer, as
annotators do: the EEG never reaches the study, so the browser checks the file's fingerprint
against the study's copy and refuses another recording. The recording opens in the annotation view
in a read-only review mode, with the annotations of the latest saved version drawn as they were
saved; the status line names the annotator whose work it is and the version, and you as the
reviewer.

The side panel lists those annotations, each with what the annotator recorded with it (their
confidence from 1 to 5 and their note, where they gave them), and Agree, Caveat and Comment with an
optional note of up to 300 characters. N and P move from one annotation to the next, A agrees, C adds a caveat, M
a comment, Delete clears the mark and Enter goes to the note; on an iPad the marks are buttons to
tap. To point out an artifact that was not annotated, drag across the EEG over the stretch: it is
listed under Stretches without an annotation with the comment "missed artifact?", which you can
change. An overall note may go with the review. Save the review keeps it, once however often the
button is pressed; Back leaves without saving, after asking when something is marked.

A review is a record of its own, with the reviewer, the time, the version reviewed and each item
(an annotation's ID, or a stretch's start and length, with its mark and note). It never changes the
annotation files, and a recording can have several reviews, by different people or over time. The
person's page lists their reviews, each of which opens to show its marks and notes, Results lists
every review of the study with filters, Progress counts the reviewed recordings, every review is in the
audit log, and the results zip holds a TSV and a JSON file for each. The agreement analyses do not
use reviews. Two settings in Study settings govern them (see below).

## Problems

Annotators can report a problem with a recording instead of saving it as having no artifacts: the
file will not open, it is the wrong recording, channels are flat, missing or disconnected, or it is
too noisy or too short to annotate, with an optional note. They either carry on, or mark the
recording as one that cannot be annotated. Such a recording has the status Cannot be annotated
(`unusable`): it counts as finished for the annotator's progress, is kept apart from Done in
Overview, Progress and Results, and is left out of the agreement analyses, whose report says how
many recordings were left out and why.

Problems, under Data, lists the reports, the open ones first, with filters for open or resolved,
the reason, the person and the recording, and Download the table (CSV). Deal with it… beside an
open report resolves it with a note (for example "replaced the file"), returns the recording to the
annotator's to-do list, which undoes Cannot be annotated and shows the annotator a short line with
your note on their home page, or gives it to someone else, who is assigned the recording. The list of
people to give it to marks those who have it already, who cannot be chosen; the study refuses it too,
and the report stays open, since nothing would change. A report given to someone shows Given to and
their ID. Overview and
Progress count the open reports and the recordings that cannot be annotated. Reports are kept with
the results (the results zip holds them in `problem_reports/`), are in the audit log and are never
deleted.

Below the reports, Warnings when recordings were added lists every recording, of the study or of a
reference set, for which the checks noticed something when it was added: an unusual amplitude, events
outside the recording, channels or BIDS files that could not be read as expected, and so on, as the
table under Adding recordings from this computer showed them at the time. Each row gives the
recording, where it is, what was found, and when and by whom it was added. Once you have looked at a
recording, Dismiss takes it off the list; tick Show the dismissed ones too to see them again, each
with who dismissed it and when, and List it again to bring one back. A dismissal holds for the
warnings that were dismissed: a recording added again with other warnings is listed again. The
warnings stay with the recording (its Manage in Recordings shows them), and every dismissal is in the
audit log.

## Records

The audit log records every change made to the study, in the admin area and with the
`electrotag-web` commands: when, by whom, what was done, and the details. It shows the newest
first; Show older entries goes further back, and the filters show one person's changes or one kind
of change among the entries shown, problem reports and reviews included. Every kind of change has a
title in words, such as Recordings shared out as tasks, Snippet added, Training reopened, Correction
saved or Conflict decided, and the kinds are listed in alphabetical order in the filter. A decision on
a conflict names whose version it kept, for example "kept A01's version (A)" or "kept E02's correction
of A01's work (B)", from the start of the same adjudication among the entries shown (until that entry
is shown, the letter alone is named). A change of the study
settings names only the settings that changed, each in words with its value before and after, for
example "allow reviews (annotation) from on to off". A group of settings is gone through value by
value, so a new amplitude scale reads "eeg (display scalings) from 50 µV to 70 µV" and a stricter
review rule "iou threshold (review matching) from 0.2 to 0.3"; the questionnaire's questions are named
by their IDs ("text (questionnaire questions q1) from … to …", or a question added or taken out); and a
long list, such as the channels hidden, says what was added and taken out. A change that changes
nothing (switching off an account that is off already, or saving the settings as they were) is not
recorded. An entry longer than three lines, here and in Recent changes on the overview, shows its
first lines with Show all beside it, which opens it in full (Show less closes it again). Recordings
added together are one entry however many they are, for example "Registered 200 new recordings in
study", although the admin area sends them to the study 40 at a time and each part is kept in the
audit log with the same batch ID in its details.

Visits lists each time someone signed in and used ElectroTag, newest first, with the mode, when
the visit ended and how many interaction events it logged. When the study records interactions,
each visit has its own log among the results (`interaction_logs`). An administrator's visit is
marked as such: what they do in the admin area is never logged, only the annotating they do.

## Study settings

The study settings apply to every annotator, from the next time they open a recording or sign in.

**The study's name** is shown on the sign-in page and in the header. **Display filters** choose the
high-pass filter and the notch filter at the mains frequency (50 Hz in the UK and Europe, 60 Hz in
North America), with or without its harmonics. The notch filter of a recording whose power-line
frequency is known (Recordings, "Power-line frequency") is set at that frequency instead; the
setting here is used for the others. They change only what is shown, never the
recordings. Tick Fix these filters for every annotator for a reliability study, so that everyone
sees the same traces. **The display** chooses how many seconds and channels fill the screen at
first, the starting choice of channel colours (none, by region of the head, by side or by channel
type, in a palette checked for colour-blind readers; `display.channel_colours`), and the starting
amplitude of each channel type in microvolts (the scale bar shows twice the value); annotators can
still change the colours and the amplitude for themselves, and a recording whose amplitudes are
implausible is shown at a scale of its own, with a warning. Under Topographic map, Show the
topographic map beside the EEG (on at first; `display.topomap`) gives annotators the map of
"The topographic map" in the guide for annotators, and Its filters at first and Its reference at
first choose the signal it maps (`display.topomap_filters`: as in the viewer, or none;
`display.topomap_reference`: as recorded, or the average of the good channels). Each annotator can
choose another signal for themselves, in their browser.

**Channels** lists the channels to hide (headset housekeeping channels, for example; `*` stands for
any characters), the channel types to give by name pattern (EXG1 to EXG8 as EOG, for example), and
whether the channel types and bad channels of the recordings' `channels.tsv` files are used. These
settings shape the manifests of recordings added afterwards; add a recording again with Replace for
a change to apply to it.

**Online repository** (`loading.online_repository`, off by default) lets annotators open the
recordings linked under Recordings straight from the study's online repository, with no account
there and no copy of their own ("The online repository", under Recordings). Off, the links are kept
and no one receives them.

**The next recording** chooses the order in which annotators are offered their recordings: at
random among those they have not finished, in a reproducible order made from a seed and the
annotator's ID, or in the order they were assigned. Unfinished work always comes first.
**Annotation** opens with the checklist Artifact types annotators can choose, every type ticked at
first. Untick a type the study does not use to take it out of every list annotators choose a type
from: the type buttons and number keys, Find a type, Change type and the menus of a mark, for
experts and trainees as well. A type you untick leaves its number key at once, with a line naming
the keys emptied. A mark that already has the type keeps it and can still be changed, the artifact
reference guide still describes it, and Data-artifact (Uncertain / needs review) is always available.
At least one specific type must stay ticked. Since this changes what annotators can mark, settle it
before the study starts. When a training set's reference marks or quiz answers use a type you
untick, a warning under the checklist names each such set, the type and how many marks and answers
use it, since trainees would be asked for a type they can no longer choose; change those in
Training, or keep the type available. The warning does not stop you saving.
Annotation then chooses the artifact types on the number keys 1 to 9, in the order the toolbar shows
them, and the shortest annotation in samples. Data-artifact, the type for an artifact whose type
cannot be told, always has the key 0 and its own Uncertain button, so it is left out of the numbered
keys when it is chosen for one. **Join a mark that overlaps another of the same type**
(`annotation.merge_overlapping`, on by default) joins a mark drawn or changed so that it overlaps
another of the same type on the same channels into one, and tells the annotator, whose Undo takes it
back; off, overlapping marks stay as drawn. Marks with a gap between them, however brief, and marks
that only touch are never joined, so separate occurrences stay separate. Under Long sessions it also sets three comforts for
annotators who work for hours: after how many minutes of work since their last break they are
offered a break (50 by default, counted across all the recordings of their session), after how many minutes without any input the working-time clock
pauses itself (3 by default), and whether Save and Finish first lists the parts of the recording that
have never been on the screen, with Go to the first part and Save anyway (on by default). A value of 0
turns the reminder or the pause off. The time annotators work on each recording is research data,
and it always leaves out the time they were paused, whether they pressed Pause, stopped giving input
or left the page out of sight for more than ten seconds; the annotators' guide describes what they
see.

**Annotation** also chooses how confidence is asked for (`annotation.confidence`). Annotators can
always rate their confidence in a mark on a 5-point scale, from 1 (not at all confident) to 5
(completely confident), and add a short note to it; the annotators' guide describes how. No mark
starts with a rating. With **Optional** (`"optional"`, the default) annotators rate a mark only when
they wish, which costs them nothing; the saved files hold `n/a` for a mark without a rating. With
**Every mark** (`"every_mark"`) annotators are asked for a rating after each new mark, answered with
one key or tap, and Save and Finish lists the marks left unrated, with Rate them and Save anyway; the
question never blocks their work. The setting is recorded in each saved result, and the analyses
report each annotator's ratings, agreement for all marks and again without the marks rated 1 or 2,
and whether marks rated higher are found more often by other annotators (see the
[design decisions](design_decisions.md), "Confidence and notes").

**Annotation** also chooses whether annotators may revise recordings they have
finished (on by default; `annotation.allow_revisions`). A revision is saved as a new attempt of the
same assignment beside the earlier files, which stay exactly as they were; the completion register
gains the new attempt, and the analyses and exports use each annotator's latest attempt. Switch
revisions off when the study's design needs each recording to be annotated once and then left.

**Annotation** also chooses whether administrators may review saved recordings
(`annotation.allow_reviews`, on by default) and whether annotators see the reviews of their work
(`annotation.show_reviews_to_annotators`, on by default). Switch the second off for blind reviews,
when the study does not want feedback to change how its annotators work; the reviews are still
kept and exported.

**Game elements** (`gamification.enabled` and `gamification.leaderboard`, both on by default) add,
beside the annotator's own progress on the home page, the number of annotations made (for interest
only), a goal for the week, the team's progress, milestones, and an anonymised
leaderboard on which each annotator appears under a pseudonym and may choose to be hidden. Rank the
leaderboard by recordings viewed in full (`gamification.leaderboard_viewed_only`) to reward
thoroughness over completion. The milestones reward finishing recordings and viewing them in full,
never speed or the number of annotations, so that nothing pushes annotators to mark more than they
see. Game elements may still change how people work, so a study that uses them should say so in
its methods, with the settings it used; switch them off, or the leaderboard alone, when the study
needs annotators who are not nudged at all.

**Corrections and adjudication** (the `review` block) chooses whether experts may correct saved
work, whether annotators see the corrections of their work with the reasons, and whether they see the
decisions on the conflicts in their work (all on by default). It also sets how many annotators each
task goes to (2 by default), when an adjudicator gives a reason for a decision, the rules by which two
marks count as the same (matched by overlap, by start and end within tolerances, or both; the overlap
needed; the tolerances; and the share of channels in common), and how many known-answer recordings a
person must have saved before their accuracy weighs their marks (beside Annotators per task, with the
other choices about tasks). These choices apply to the expert area's
corrections, tasks and adjudication as the study offers them. Under **Replays** it chooses whether
experts and administrators may replay annotators' sessions step by step from the interaction log,
and whether trainees may watch the sessions of experts who have agreed to it; each expert gives or
withdraws that agreement in the expert area. Let trainees see everyone's marks as a crowd (off
until the team ticks it) shows trainees, on the training recordings for learning with the experts
only, how everyone who worked on them marked them, with nobody named ("Everyone's marks on one
recording" below). Replays use the interaction log for teaching and for
checking work, so say so in the study's information for participants and check that the ethics
approval covers it.

**Training policy** (the `training` block) chooses, under Trainees may skip, the stages a trainee may
skip (the tour, the snippets, learning with the experts and practice; the blind competency assessment
never); an unticked stage stays on the path and must be done. It also chooses what real
study work waits for (a passed assessment, by default, a finished one, or nothing; experts and
administrators never wait), whether the path begins with a tour of the platform, and whether the
snippets stage needs its recognition check finished. Every skip is noted in the trainee's progress
and listed in their competency report. A change applies at once. Under **Artifact types that need
training material**, tick the types the training sets should hold examples of, as many or as few as
the study needs; until you choose they are the types on the number keys 1 to 9, and Use the types on
the number keys ticks those again. Training shows how far the sets cover them ("Looking for training
recordings" below).

**Sign-up questionnaire** (the `questionnaire` block) chooses whether annotators and experts answer
it before their first recording, training or expert work (on by default), whether it includes the
demographic questions (age, gender and first language), which contact details it asks for, and the
questions. Include the demographic questions only if the study's ethics approval covers collecting
them, as the card says; switch them off otherwise. Full name, email, phone and institution can each
be Required, Optional or Not asked (the name and email are required by default); the email address is
filled in from the account where it has one. Each question opens on its fields: the question, its
group (experience of EEG, career stage and field, or about you), whether it takes one answer, several
or a short answer in the person's own words, its options one per line, the option that asks for the
person's own words (Other, say), a line of help, and whether an answer is needed. Every question offers
Prefer not to say by itself, so leave it out of the options. Move up, Move down and Remove arrange
them, Add a question adds one, and Put back the default questions restores ElectroTag's own. Changing
the wording or the options starts a new version of the questionnaire: answers already given keep the
version they were given to, and the results name it. Someone who answered before a required question
was added is not stopped; their home page offers the new questions.

**Interaction log** chooses whether the study records
how annotators use ElectroTag (clicks, keys and what is on the screen, never what they type), how
often the pointer is sampled over the EEG, after how many seconds without input an annotator counts
as idle, and the notice each annotator reads once after signing in; say there what is recorded and
why, as the study's information sheet does. **Working time the study reports** records which measure of
the activity analysis the study's results use: active time (`active_s`, which leaves out idle time and
time in other programs) or wall-clock time (`wall_s`, all the time from opening a recording to closing
it). Both are always in the activity tables, and idle periods are labelled in the logs either way;
confirm the choice on the Overview, under Before the study starts.

Save the settings, in the bar that stays at the foot of the window, checks them first and says in
plain words, in that bar, what to correct (for example a type given to two number keys), with the
field concerned marked and focused. The bar says Unsaved changes while there are any; leaving the
section with unsaved changes asks first (Leave without saving, or Stay here), and so does closing or
reloading the page.

## Repeat ratings

Repeat ratings ask annotators to rate recordings they have saved again after some days, so that the
study can measure how consistent each person is with themselves: intra-rater, or test-retest,
reliability. They are off until **Ask annotators to rate recordings again** is ticked and saved, and
switching them off later stops any further repeat from coming due while keeping the rules for later.

Each **rule** says which recordings it covers, how many times each is **rated again** after the first
rating (1 to 10), and the **days between ratings** (1 to 365), counted from when one rating was saved
until the recording comes back for the next. A rule covers **all recordings**, or **some recordings**:
the datasets ticked (all their recordings, including those added to the dataset later) and the
recordings ticked one by one, together. The sentence under each rule says what it does, for example "1
recording: rated 2 more times, 3 days apart". The rules are applied in order, and a recording takes
the first rule that covers it, so rules for some recordings go above a rule for all of them; Move up
and Move down put them in order, and a name helps the study team tell them apart. Save the repeat
ratings checks the rules first and says what to correct, and the change is written to the audit log.

A repeat comes back to every annotator who saved the recording, in their list as a new recording to
do: their earlier marks are not shown and nothing says it is a repeat, so that they rate what they
see rather than what they remember. Its save is kept as the next attempt of their work, marked as
that repeat (`retest` in the completion register and the saved files), and the next repeat comes due
the chosen days after it. A revision of a repeat stays that repeat, and revising never moves the next
one. In the study team's counts a recording stays done while a repeat is due. The comparisons between
annotators use each person's first rating (with its revisions) and leave the repeats out; Analyses
compares each annotator with their own repeats when Who is compared is set to Each annotator with
their own repeat ratings (the reliability guide, "Repeat ratings (test-retest)"). Whether repeats are on,
and their rules, are among the settings the study confirms before it starts (Overview, Before the study
starts), including when it does without them.

## The expert area

Experts, and administrators, open the expert area from the Expert work card on their home page
(My recordings, for an administrator); an expert also finds Expert work in the header. My
recordings in the expert area's header leads back, and an administrator also has Admin there, which
returns to the admin area in one press.
Its menu lists the parts of the expert work the study offers, and its Overview says what the area is
for. Expert work is logged like annotation work, while the admin area is not, and nor is looking at a
recording for training (Find training recordings, below).

**Your sessions for teaching.** The study team can replay any annotator's session, step by step,
from the record of how they worked. Trainees may watch an expert's sessions only when that expert
agrees: tick Let trainees watch replays of my sessions and press Save my choice, and untick it to
withdraw. Each expert decides for their own sessions only; the study's audit log keeps every change,
and a save that changes nothing writes nothing. When the study's settings do not show experts'
sessions to trainees (Study settings, Replays), the choice is kept for when they do. Trainees are
shown only an expert's sessions on the training recordings for learning with the experts (the guided
recordings of a training set with its own recordings), never a study recording, so that nobody
watches an expert mark a recording they hold, or may later be given, as study work; "Replaying a
session" below says how to give them sessions to watch.

**Training sets.** Experts set up the reference sets behind the training programme, the competency
assessment and the quiz as administrators do, in the expert area's Training sets: the admin area's
Training section ("Training" above), with its four tabs, its Snippets and the artifact type descriptions. Their changes are written to
the study's audit log under their own ID. Registering recordings stays with the administrators, so a
recording appears there once an administrator has added it and it has annotations;
and where the admin area lists people with their names, an expert sees their IDs only.

**Find training recordings.** Here an expert looks through the datasets the study team has given
them ("Looking for training recordings" above): each is listed with its recordings in use, how many
the expert has rated and how many they asked for, and Look through it lists its recordings. Each
recording shows its length, the expert's own rating for training (Yes, Maybe or No, pressed here or
while looking, and pressed again to take it back), their marks and note, and where their request
stands (Asked for, Approved into a set, Declined or Taken back); filter the list by rating, by
Asked for or by With a note. Open asks for the file on this computer, checks its fingerprint against
the study's copy and opens it in the annotation view, with the expert's own marks, to mark what they
see as they would annotate. Beside the EEG are Good for training? with the three ratings, Your note
(up to 5000 characters) and Ask for it to be added to training, or Take the request back while it
waits. The marks, the note and the rating are saved for the expert a moment after each change and
when they leave; until the study has them the marks are kept in this browser too, and come back the
next time the recording is opened here. They are the expert's alone, never study work: another
expert never sees them, the study team sees only the rating and the types of the marks with a
request, and nothing of them is exported or analysed. Looking is logged in a visit of its own (mode
`browse`), which the analyses of the logs leave out, and the expert's own visit notes only that they
were looking. Once a recording they asked for is approved into a training set, its line says so, and
the marks are offered back when the study team gives the expert the recording to annotate: opening
it then asks whether to accept the marks as they are, edit them or start over, and the choice is
kept. To ask for
several recordings at once, tick them in the list (or tick the box at the top for every one shown)
and press Ask for the chosen recordings.

### Saved work

Saved work lists every saved study recording, the latest version of each person's work, newest
first, with its version, when it was saved, its number of annotations and how many corrections that
version has. Under the number of annotations, "2 marks need review" counts the marks of the
uncertain type, Data-artifact, which annotators make when they can see an artifact but cannot tell
its type, and a line counts the channels the annotator marked bad for the whole recording. Choose a
person, a recording, whether it was corrected, or Marks need review, to narrow the list; Correct or
Everyone then shows those marks, labelled Uncertain on the EEG. Each row
has Correct, Replay and Everyone (everyone's marks on that recording, with this person in a lane:
"Everyone's marks on one recording" below); your own work has no Correct, because you revise it from your history on the
home page, and Correct is off while the study takes no corrections (Study settings, Corrections and
adjudication). A correction you kept in this browser when you left it shows as "Yours in progress, in
this browser" in its row, whose Correct button then reads Carry on.

### Correcting saved work

Correct opens the recording from this computer, as annotators open theirs: the EEG never reaches
the study, so the browser checks the file's fingerprint against the study's copy. The saved version
opens in the annotation view with every annotating tool, and the original stays on the EEG as
dashed outlines labelled Original, so that a mark you remove or move remains in sight; L, or Hide the
original, takes the outlines away and brings them back. Change, add and remove marks as you would
annotate.

The Changes panel on the right lists the difference from the saved version as it stands, in the
order of the recording and in plain words: "Added Eye-blink-artifact 12.30–12.71 s", "Changed type:
Eye-blink-artifact to Eye-artifact", "Removed EMG-artifact 4.10–4.62 s". Give each change its reason
with a chip and, if it helps the annotator, a note of up to 300 characters; a note on the whole
correction may go below. The chips are numbered 1 to 7 (Missed artifact, Not an artifact, Wrong type,
Start or end, Channels, Should be split or merged, Other), and each change is offered the reasons
that suit it: an added mark is never Not an artifact, a removed mark never Missed artifact, and a
changed mark, which is still marked, neither; the study refuses those combinations too. Which changes
need a reason is the study's choice (every change, by default; or only changed and removed marks; or
none), and Submit the correction outlines in amber each change still without one.

The keys are those of the other expert views. N and P go to the next and previous change and show
it on the EEG; Shift+N and Shift+P select the next and previous mark, changed or not, as N and P do
when annotating. R goes to the current change's reasons, where the left and right arrow keys or the
reason's number choose one, Space takes it back and Esc returns to the EEG; Shift and a number gives
the current change that reason from anywhere. The keyboard stays on the chosen chip while the list is
drawn again. L shows or hides the original, and ? lists every key of the view. On a touch screen the
chips are large enough for a finger and the keys are not mentioned.

Submit the correction asks once, then saves the correction as a new version of the person's work,
credited to you: the five result files in `derived/corrections/` (docs/file_formats.md), with each
change and its reason. The version you corrected never changes, the person's progress and times are
untouched, and the analyses use the originals. The correction is saved once however often Submit is
pressed, and when the answer does not arrive, pressing it again sends the same correction. If the
person saves the recording again while you correct it, the study refuses yours and says so: open
the latest version and correct that. Your work in progress is kept in this browser, never as anyone's
draft with the study, and Back offers to keep it there, to discard it, or to carry on. When another
expert has corrected the same version, the panel says so before you start: both corrections are
kept, and their disagreements go to adjudication. Every correction is in the audit log, and the
results zip holds `corrections/corrections.tsv`, a row for each change with its reason.

### Replaying a session

Replay plays back how a person worked on a recording, from the study's record of their sessions (the
interaction log), on the EEG opened from this computer. Every session the person spent on the
recording up to the version shown is played in order, a second apart. The view follows theirs, a
small blue ring shows their pointer, their annotations build up in the Annotations tab as they made
them, and a line under the EEG says what they did; the side panel lists the sessions and what
happened last. Under the EEG are Play and Pause (Space), the speed from half to sixteen times (- and
=), steps to the previous and next event (, and .) and change of the annotations (< and >, or N and
P as in the other expert views), Home for the start, and a bar to go anywhere in the session, with a
tick for each change of the annotations and the pauses greyed. Skip pauses (I) shortens every stillness to three seconds; moving through
the EEG yourself leaves the person's view, and Follow again (F) returns to it. What happened last, in
the side panel, folds a key pressed several times in a row into one line ("× 3"), and ? lists the
player's keys. At the end, the player says whether the replay ends with the saved version, on the
line under the EEG and near the top of the side panel, in view on a small screen too. Notes and anything typed are never recorded, so
a note shows only its length. A session saved before ElectroTag recorded the annotations a session
opens with may start from the end of the session before it; when the study does not record how
annotators work, there is nothing to replay and the saved version is shown.

Experts and administrators may replay anyone while the study's replays are on (Study settings,
Replays). Trainees, and annotators, may watch only the sessions of experts who agree to it (Your
sessions for teaching, above), only while the study shows experts' sessions to trainees, and only on a
teaching recording: a recording of a training set that keeps its own recordings, used there for
learning with the experts, which the study's own recordings hold neither under its name nor as the
same file. Annotations stay independent that way: nobody watches an expert mark a recording they
hold, or may later be given, as study work, and the practice and assessment recordings, whose answers
a replay would give away, are never shown. An expert's sessions on study recordings are never shown
for teaching. To give trainees sessions to watch, have an expert who agrees to it annotate the
guided recordings of such a set as training work on that set (the admin channel's `assign` with the
set and the mode `practice`). The study checks all of this for every request, and gives a trainee
one session at a time. Replays are logged in the watcher's own record.

### Everyone's marks on one recording

Everyone's marks puts the saved marks of everyone who annotated a recording over the same EEG,
the latest version of each person's work. It opens from Everyone in Saved work, Everyone's marks
in the adjudication queue and the library (with the annotators compared in lanes, at the moment of
a library entry), Everyone's marks on this recording in a replay's side panel, and Everyone's
marks on a study recording's page in the admin area (Recordings, Manage). As with a correction,
the recording opens from this computer and its fingerprint is checked against the study's copy.

Up to eight people have **lanes** of their own above the EEG. Each person has a colour and a
pattern (plain, striped, dotted and so on), chosen so that the colours stay apart for readers
with red-green colour blindness and the pattern tells them apart when the colours do not; their
ID is written on every mark wide enough to hold it, and their marks are outlined on the EEG in the
same colour and line pattern, with their ID at the top of the outline. The person whose row you
started from has the first lane; when eight people or fewer saved the recording, everyone does.
The legend in the side panel names each lane, with its number of marks, its pattern and its
version, and Remove puts a person back in the crowd.

Everyone else is **the crowd**. A thin band under each channel is shaded by the share of the crowd
that marked each moment on that channel, the darker the larger the share, and the Crowd lane above
the EEG does the same for marks on the whole montage. Rest the pointer on a band to read the
channel, the time, the share of the crowd ("75% of the crowd (150 of 200)"), the types they chose
with how many chose each, and who; a click lists everyone who marked that moment, each with Show
in a lane, which gives them a lane of their own. The crowd's list in the side panel finds anyone by
ID or name, with the same button.

**Needs review**, above the disagreements when there are any, counts the marks of the uncertain type
(Data-artifact) and says whose they are; Show only these sets the type filter to them. On the EEG
these marks are labelled Uncertain.

The **filters** narrow what is shown: a type (the lanes and the crowd show only marks of that
type), a role (annotators, experts or administrators in the crowd), and when the work was saved.
Two more appear beside these once the study has the information: Group, for the groups of
the Datasets page (a person in several groups passes for each), and Datasets analysed, the band
each person gave in their latest answers to the sign-up questionnaire. Nobody's name or contact
details reach this view through them. Offer the corrected versions and Offer the adjudicated version add those
derived versions to the list, to be shown in lanes; the crowd always holds people's own work only.

**Disagreements** are the stretches where some of the people shown marked an artifact and others
did not: with two or three people, any split; with more, between a fifth and four fifths of them.
N and P, or Next and Previous, go to the next and previous one, and the panel says how many of the
people shown marked it and with which types. ? lists the keys. Download the summary (TSV) saves the
view as a table: a row for each stretch in which the number of people marking stays the same, with
the share, whether it is a disagreement, the types chosen and which people in lanes marked it, for
the people and filters shown.

The view reads everyone's marks in one compact answer and counts the crowd in the browser, so it
opens in a few seconds and moves through the EEG as quickly with hundreds of people as with three.
Experts and administrators see everyone by ID and name. A trainee sees a crowd only, with nobody
named, and only when the study allows it (Study settings, Replays: Let trainees see everyone's
marks as a crowd), on the training recordings for learning with the experts, as for replays: never
on a study recording, nor a practice or assessment recording. The view is logged as
`overlay_opened`, `overlay_lane`, `overlay_filter`, `overlay_disagreement`, `overlay_downloaded`
and `overlay_closed`, with IDs and counts only.

#### Probability maps

Administrators, and nobody else, find a **Probability map** section in the side panel of Everyone's
marks on a study recording. Show the probability map draws a lane above the others with the weighted
share of the raters who marked each moment, from 0 at the foot to 1 at the top, with a faint line at
one half; rest the pointer on it to read the value and how many raters marked that moment. What the map
is of chooses any artifact or one type, and Break it down by channel shades the band under each channel
by that channel's map in place of the crowd's share. The raters are listed with their weights. They are
everyone's latest study work on the recording and, for a recording of a training reference set, the
experts' own files kept with its reference; practice and assessment work, corrections and adjudicated
versions are left out. A map needs two raters, and with only two a warning says that the sample is small.

Weights holds how raters count. The confidence sliders give the weight of a mark rated 1 to 5 (20 % to
100 % at first); marks without a confidence and unmarked time always count in full. Below them, tick a
question of the sign-up questionnaire to weigh raters by their answers to it, as they stood when they
saved the recording, with a slider for each answer and one for no answer; with several questions ticked,
a rater's weights are multiplied. Back to equal weights undoes it all. The weights are kept in this
browser and used by the downloads here and on the Analyses page. Download this recording (TSV) saves the
map of the recording, and Download every recording (zip) the maps of every recording with two raters
or more, with the types chosen under Types in the download. The reliability guide's "Probability
maps" gives the calculation and how to read a map with MNE-Python, and the file formats guide the files.

## Adjudication

Adjudication settles the disagreements between annotators the way a systematic review settles
those between its two screeners. When two or more people have annotated the same recording, each
on their own, ElectroTag compares their versions with the agreement analysis's matching rules (the
study's settings, under Corrections and adjudication) and lists every **conflict**: a mark
only some of them made, different types, a start or end further apart than the tolerance,
different channels, or a stretch one person marked as two. An expert who annotated neither version
decides each conflict, and finishing saves an **adjudicated version**. Adjudication is not
blinded: you see who made each mark, which is why nobody adjudicates their own work. The versions
compared are never changed.

The **queue** (Adjudication in the expert area's menu, and in the Study group of the admin area's
menu) lists what can be adjudicated: each study recording given to two or more people, each task
once its annotators have saved, and each saved recording that two or more experts have corrected,
so that their corrections are settled before the corrected version is used. Its tabs show what is
Ready (everyone has saved and there are conflicts), In progress, Finished, Waiting (someone has
not saved yet, or everyone agrees) and Needs review, every row whose versions hold marks of the
uncertain type (Data-artifact), whatever its status, with a chip such as "2 marks need review" beside
its conflicts; the queue opens on In progress when you have adjudications of
your own under way, and lists your own first. Each row says what is compared (the whole recording,
a part of it, or the corrections of someone's version), its annotators, the number of conflicts and
how many are decided, and the adjudicator; a row you cannot start says why (your own work, or
another expert adjudicating it). The search above the tabs finds a recording, a person (by ID or
name) or a task's note. The line above the search counts what is ready to adjudicate, with the
number of recordings beside it when parts of a recording or sets of corrections make the two
differ, says how many of those are your own work, and totals the conflicts you have left to
decide. The home page's Expert work card says the same in short. **Start** asks for the recording's file on this computer,
checks it against the study's copy, and starts the adjudication: from then on the versions
compared stay as they were when it started, even if someone revises their work, so that the
decisions keep their meaning. **Continue** takes you back to your own adjudication where you left
it, because every decision is kept by the study as you make it.

In the **adjudication view** every version is drawn on the EEG with its letter before the type (A:
Eye-blink-artifact, B: Eye-movement-artifact), each letter in its own colour, and the lanes above
the EEG put each person's marks side by side on the same time axis, named in the same colours. There
are six colours: the first six people (A to F) have one each, and the next six (G to L) take them again
with a dashed outline on their marks and a dashed underline beneath their letter, so that A and G share
a colour and are told apart by the outline and by the letter, which every mark carries. The
side panel keeps the current conflict (its kinds and what each person marked, with their confidence
and note) and the decision bar at its top, where they stay while the list of every conflict below
them scrolls, in the order of the recording, with a tick once a conflict is decided. The panel's
Annotations, Recording and Help tabs fold away while you adjudicate (on a short screen they are
hidden); press one to open it. For the corrections of someone's version, each expert's change at
the conflict is listed with its reason and note, and the version they corrected is drawn dashed
on the EEG and in a lane of its own (L hides and shows it). Decide with the keys or the buttons;
**?** shows the keys of the view, in the same sheet as the other expert views:

| Key | What it does |
| --- | --- |
| 1 to 6, or A to D | keep that person's version of the conflict |
| K | keep both (with more than two people, keep all): one mark of each type, spanning its marks |
| X | keep neither (with more than two people, none) |
| M | choose the marks to keep one by one, from one person or several (tick them, or click them in the lanes): for a place where two people saw two different artifacts |
| E | your own marks instead, up to five (each with its type, start and end, and channels; drag across the EEG to set the times of the mark you are on) |
| Shift and 1 to 7 | the reason, in the order of the reason buttons, which show their number |
| R | write the reason |
| Enter | save the decision and go to the next conflict not decided yet |
| S | skip to the next conflict not decided yet |
| N and P | the next and the previous conflict |
| T | the lanes: every version, then each one alone (the EEG follows) |
| ? | the keys of this view |
| F | finish the adjudication |

Give a reason with a decision by choosing one (Clear artifact, Not an artifact, Type shows in the
EEG, Start and end show, Channels show, Both are valid, Other) or writing a few words, as the
study's setting **A reason for each decision** asks: for every decision, only when keeping
neither version or editing a mark, or never. The reasons are one group of buttons, as in the
correction view: the arrow keys or a reason's number choose within it, Shift and the number
chooses from anywhere, and Enter on a reason saves the decision. A typical decision with a reason is
three keys (2, Shift+3, Enter). ElectroTag has no study-wide default reason: a reason records why
the adjudicator decided as they did at that place, and the setting already lets a study ask for
reasons only where they matter most. A choice you have not saved yet stays with its conflict when
you move to another one (the list marks it "Chosen, not saved"), and leaving with such choices
asks first. Each decision is sent to the study on its own and kept at once; the bar waits while it
is sent, and you can change a decision until you finish. **Finish adjudication** appears once every
conflict is decided, and saves the adjudicated version: the marks everyone agreed on (each at the
middle of their starts and ends, on the channels most of them cover) and your decisions. It is
saved like any result, with its five files, under `derived/adjudications/` in the results, and
the annotators then see the outcome of their own conflicts when the study shows it to them
(Study settings, Corrections and adjudication). A finished adjudication of a whole
recording can become a training reference: **Make it a training reference…** on its row of the
queue's Finished tab asks for the reference set and its use (practice, assessment or guided), and
Training's "A finished adjudication" does the same; the people compared are its experts and you
its adjudicator.

A finished adjudication can be **reopened**, as a screening tool lets a resolved conflict be
changed: open it from the queue (or the library) and press **Change decisions…**. Its adjudicator
or an administrator may do so, and the study records it in the audit log. The adjudicated version
saved when it was finished is kept, never deleted, and stays the one that counts (for the
annotators' outcomes, training references and the analyses) until you finish again; the newer
adjudicated version then supersedes it, and the record keeps the history of what was finished
before.

In the sandbox the queue says that adjudication needs a study server: comparing versions needs
ElectroTag's own Python code. Run `electrotag-web demo` to try it on this computer.

## Library

The library holds every conflict between annotators, decided or not: from the adjudications, and
from the recordings that wait for one. It is worked out afresh each time from the adjudications,
so it always shows the decisions as they stand. Filter it by artifact type, by the **confused
pair** (an eye blink against an eye movement, say), by the kind of conflict, by status (Not
started, Open, Decided) and decision, by annotator and by recording, or search the reasons, types
and recordings. Each row says where the conflict is, its kinds, the types involved, who marked
what, the decision with its reason, and where it was promoted to.

**Open at this moment** opens the recording from this computer at the conflict, read only, with
every version, the lanes and the decision. **Download TSV** and **Download JSON** save the list as
filtered (the results zip holds the whole library as `library/library.tsv`, and every decision in
`adjudications/decisions.tsv`). Each row of the file names the letters (`A=A08,B=A03`) and the
people whose marks the decision kept, since the letters differ from one adjudication to the next.
**Promote…** makes a decided entry a quiz item or an artifact snippet of a reference set (a
conflict not yet decided cannot be promoted): the type, times and explanation start from the
decision and its reason, and you can change them. The item keeps a note of the conflict it came
from, the row then says where it went, and promoting the same entry to the same set again gives
the item made before.

## Correct the marks

An exercise for Learn with the experts, made from a guided recording of a reference set: a copy of the
experts' marks with deliberate mistakes, which trainees put right. Experts reach it in the expert
area's **Correct the marks**, which lists every set's guided recordings and whether each has an
exercise; administrators also reach it from a guided recording's Manage in Training.

**Make the exercise** copies the experts' marks and plants the mistakes in the copy: a mark left out
(one well apart from its neighbours), a mark given a type it is easily mistaken for (another type of
the same family, preferably one the reference uses), a start or an end moved by two to three times
the guided tolerance, and a mark where the experts marked nothing. None overlaps another mark, and
every mark of the copy has a new identifier, so nothing in it shows which marks were changed. Choose
how many of each kind (one each by default) and, if you want, the **seed**: the same seed always gives
the same exercise, so every trainee meets the same one, and **Make it again** with another seed gives
another. A small reference takes fewer mistakes than asked (at most half its marks are changed), and
the page says so. The page lists each mistake in plain words.

An expert can also make the exercise themselves. **Make my own version with mistakes** opens the
recording from this computer, starting from the experts' marks (**Start from the experts' marks**) or
from none (**Start from no marks**). Put in the mistakes you want trainees to find, using **Show the
experts' marks** to compare, and press **Save as the exercise**: the study finds the mistakes by
comparing your version with the reference and says how many it found. **Use an annotation file with
deliberate mistakes** does the same with an `_annotations.json` made outside this study. Either way
the study keeps the version with the reference set as a version with deliberate mistakes, named
`…_annotator-<ID>_flawed_annotations.json` ([file formats](file_formats.md)), and no analysis reads
a file named so, so the same expert's correct annotations of other recordings count in the analyses
as usual. Work saved in the study is never used as a version with mistakes: a file of it is refused,
since it counts in the analyses. **Try it** opens the recording from this computer with the copy, as a
trainee sees it, but nothing is saved: correct it, press **Check my corrections** to see what a trainee
would be told, and **Show the experts' marks** to see the reference as dashed outlines. **Remove the
exercise** gives the recording back to the step-by-step coach.

To give the exercise to trainees, choose **Correct the marks** under "How much help the guided
recording gives" in the recording's Manage (Training in the admin area, or Training sets in the
expert area). It is offered there only once the recording has an exercise made from its reference
as it is now, and appears as soon as one is made; the exercise's page says so too. When a
recording's reference is replaced, its exercise no longer fits it: trainees are not given it, and
Correct the marks is not offered for the recording, until it is made again. Trainees who did the recording before keep their results. In the
sandbox, the first guided recording of the demonstration set has a ready-made exercise to try; making
exercises needs a study server or Firebase.

## When something goes wrong

Every problem is reported on the page where it happened, in plain words: the study's own message
when it refused something (an account that exists already, a recording that has results), or an
explanation when the study could not be reached. Nothing is changed twice: a button that sends a
change cannot be pressed again until the answer arrives, and changes are never repeated
automatically. A study on Firebase can take a few seconds to answer after a quiet period; it is
asked a second time when reading a list fails, and for anything else, wait for the answer before
trying again.

If the page says that the study does not offer a part of the admin area yet, its server or its
Firebase functions are older than the application: update them as docs/server.md and
docs/firebase.md describe. If your sign-in ends while you work, sign in again: the admin area
opens at the section you were in.
