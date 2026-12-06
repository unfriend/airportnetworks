# The shared engine: arrangements, and the story build's groups, defaults and duplicate-name check

Two specs in one file: *arrangements*, a story's copy on the relay, retimed and rearranged (step 3 of the packages plan;
from here to "The shell's side"), and the story build's part groups (`//#use @xr`, `-name`), default engine files and
duplicate-name check (slice P1-3; the last section, "Groups, defaults and the duplicate-name check").

The owner, 18 and 19 November 2026: the stories stay as they are in git; "a copy button to copy them to the relay and
then edit in case this is wanted"; what is edited is "rearranging and timing etc, no logic"; captions may be edited, the
numbers computed from the data staying live (`{tokens}`).

An *arrangement* is plain data laid over a story's own timeline: never code. The story still runs from its own file
(`stories/<key>.js`, or a package's `main.js`); with an arrangement it plays the same sets, chapters and explore mode,
retimed and rearranged. Every story built with the shared engine parts (the built stories, and every package
made from the template, and since December 2026 airports, proteins and spatial) can be arranged; the studio cannot (no
*Copy to relay* there).

## Where it lives

A copy is a scene on the relay: a folder made with the scenes API (`POST /api/scenes { name }`), its `layout.json`
`{ "studio": 1, "story": <arrangement> }` saved with `POST /api/scenes/<name>/layout` (2 MB at most, history kept, the
relay's password, folder or R2: all as for a scene; the relay needs no change). Its name is `<key>-copy`, `<key>-copy-2`
... (the scene name rule). A recording uploaded for it goes into the copy's `sounds/` (the scenes' sound upload). The
studio lists copies with the scenes and opens one by starting the story with it (below); it never edits a copy's layout
as a scene, and its Save never drops the `story` field.

## The address and the room

- `#<key>&arr=<scene name>` opens the story with that copy's arrangement (the relay the page already uses, with its
  password); `&edit` also opens the editor (a page only). Without a relay, or when the copy cannot be read, the story
  plays as its own and the bar says *Copy not found*.
- In a shared room a station may run a copy: the station gains the key `st.<id>.arr` = `{ v: <the scene name>, story,
  by, at }` (absent or `null`: none; as `st.<id>.ui`, gone with the station's other keys when it shows another story),
  set by whoever opens the copy at that station, and written again by a save there (`at` moves on: every device reads
  it again); every device reads the arrangement from the relay and plays it. This changes the room's keys: `FORMAT`
  goes to `networks-54`. A device that cannot read the copy plays the story as its own and says so. The arrangement
  itself is never in `collab.state()`. (A key of its own rather than a field of the station's record: a move by hand
  rewrites the record, and the relay's epoch rule already drops a station's keys when its story changes.)

## The story's side: `arrange` in a story's returned object (shared engine parts)

```
arrange: {
  model(),      // the story's own timeline as data (below), as built by buildStory, before any arrangement
  apply(A),     // lay arrangement A over it (null: back to the story's own); returns { dropped: [ids] }; safe while
                // playing or paused and in explore mode; the story's time (APP.t) keeps its place in the story
  get(),        // the arrangement now applied, or null
}
```

### The model (`model()`)

All times are the story's own seconds (story time, `CH` a/b), before any arrangement.

```
{ v: 1, key, len,                                  // len: the story's end in story time
  chapters: [ { key, name, a, b } ],
  sync: [ [rec, story], ... ],                     // NARRATION_SYNC (recording seconds -> story seconds)
  narration: <address or null>,
  tracks: [ { id, name, set, kind, keys: [ { i, t, v } ] } ],   // every param track (TR): id 'p:<param>'; kind 'show'
                                                   // for a set's fade (<set>_a), 'step' for a step param, else 'param'
  camera: [ { i, t, label } ],                     // the camera's waypoints, in order
  captions: [ { id, ch, i, at, text, tokens } ],   // the story panel's points per chapter (id '<chapter key>:<i>'), when
                                                   // each shows (at, story time), their plain text and the numbers in it
  labels: [ { id, t0, t1, text } ],                // the story's timed labels, if any
  cues: [ { i, t, name } ],                        // sound effects on the timeline (sfxCue)
  sets: [ { key, name } ] }
```

### The arrangement (`A`, what is saved)

```
{ v: 1, key, made: '<date>', from: '<the story file's fingerprint when copied>',
  chapters: { '<chapter key>': { len: <seconds>, skip: true } },   // a new length (stretched or squeezed), or skipped
  keys:     { '<track id>#<i>': { t, was } },     // a keyframe moved: t its new time, was the time it had (story time)
  camera:   { '<i>': { t, was } },
  cues:     { '<i>': { t, was } },
  captions: { '<id>': { text, was, at, wasAt } }, // new text (and/or time): {1}, {2} ... are the numbers of the story's
                                                  // own text, in order, filled in live; was: the story's own text
  labels:   { '<id>': { text, was } },
  sync:     [ [rec, story], ... ] | absent,        // the narration's timing replaced (story time, before chapter lengths)
  narration: 'sounds/<file>.mp3' | absent,         // a recording in the copy's folder
  place:    { '<set key>': [dx, dy, dz, turn, scale] } }   // a set moved (story units), turned (degrees about up),
                                                           // scaled (1 = as is), on top of where the story puts it
```

Every edit names what it changed from (`was`): an edit whose `was` no longer matches the story's own (the story changed
since the copy was made) is dropped and listed (`dropped`), never applied to something else. Unknown fields are
ignored; a bad value is dropped.

### How it is applied, in order

1. The story's own timeline (as `model()` gives it).
2. Moved keyframes, waypoints, cues, captions' times and labels (story time); a track's keyframes stay in time order
   (a key moved past its neighbour is clamped to it).
3. Chapter lengths: each chapter's span is stretched or squeezed to its new length and every time inside it (keyframes,
   waypoints, cues, captions, labels, the narration's story side) scaled with it; everything after it moves on. `CH`,
   the timeline's chapter marks and the slideshow follow.
4. Skipped chapters: playing jumps from a skipped chapter's start to the next one not skipped (the narration with it);
   the timeline shows them greyed; explore mode is unchanged.
5. The narration: `sync` replaces `NARRATION_SYNC` (before step 3's stretch); `narration` replaces the recording
   (fetched from the copy with the password and played by the shell's narration as a story's own).
6. Places: each set's group moved, turned and scaled on top of what the story does with it, every frame, in story and
   explore mode, page and headset (a `keepClear` set still never comes nearer than 0.35 m).
7. Captions: the text replaces the point's, `{n}` filled with the n-th number of the story's own text as it is now; the
   page's HTML twin and the headset's canvas twin both show it.

Without an arrangement nothing changes: `tools/engine/same.mjs`, `xrsame.mjs` and `panelsame.mjs` show no difference.

### As built (the story's side, `ARR` in `tools/engine/e7_app.js`)

- `arrange.apply(A, name)`: `name` is the copy's (for its recording); at the load the story asks
  `HOST.arrange.current(key)` (`{ name, A }` or null) once it is written, and an `apply` before then waits for it.
  `model()` is null until then. `get()` is the object last given to `apply`; `dropped()` the `dropped` of the last
  apply, whoever asked for it (the load's, the pass story's change of language: the shell's editor shows it).
- `dropped` lists `'<field>:<id>'` (`'keys:p:atlas_a#3'`, `'camera:4'`, `'cues:2'`, `'captions:atlas:2'`, `'labels:l0'`,
  `'chapters:slide'`, `'place:hier'`), `'sync'`, `'narration'`, or `'key'` (an arrangement of another story: nothing is
  applied). A caption's or label's `was` is compared with its numbers left out (they come from the data). A `was` of a
  time matches within 1 ms.
- The model's labels are `l0`, `l1` ... (the story's labels in order); a waypoint's `label` is the set it shows (and
  *(turning)* for a spin). A caption's or label's text is its words as plain text, a space between two elements that
  would run together (`<b>Nuclei</b>purple-blue`: `Nuclei purple-blue`). New words are written into the text nodes where
  they differ from the old, so the bold and colours stay where they were; a paragraph's headset text (`data-xr`) gives
  way to them. Numbers are `\d+([.,]\d+)*`.
- Step 3, a departure: scaling the narration's story side alone would leave a narrated chapter as long as ever (the
  recording is the clock). So each chapter's span of the timeline (`APP.t`, `na`/`nb`, `T_END`) is scaled by the same
  factor as its story time, and the recording is played line by line: each stretch between two points of the narration's
  timing (with a point added at every chapter's ends) starts on its cue at its own pace; in a longer chapter it is
  followed by a quiet pause, in a shorter one it is cut. Without a change of length the timeline is the recording's own,
  as before.
- Step 4: playing into a skipped chapter seeks to 0.02 s after the next chapter's start (or the end), with no sound cue;
  a skipped chapter has no slideshow stop; the page's timeline shows it hatched and its name struck through, the headset's
  greyed. Scrubbing into it shows it.
- Step 5: with `narration` the slideshow does not know where the copy's lines end (`NARRATION_ENDS`): its voice pauses
  with the clock at a stop. A package without a recording of its own plays a copy's.
- Step 6: the turn is about the set's own origin, in its parent's frame; a set the story turns only about up keeps a plain
  turn (`rotation.y`). Whatever the story writes to the group each frame is taken as the base.
- The pass story: switching the language lays the arrangement again over the other language's panel; captions and labels
  rewritten in the other language are dropped (their `was` no longer matches; `dropped()` says so). Once the editor has
  taken a model, the snapshot of the story's own words is taken again at every switch, with or without an arrangement.

## The shell's side

- `HOST.arrange`: `read(name)`, `save(name, A)`, `copy(key)` (a new copy: the next free `<key>-copy[-n]`, its layout
  `{ studio: 1, story: { v: 1, key, made, from } }`), `list()` (the relay's copies: scenes whose layout has `story`),
  `isCopy(name)` (by the layout `list()` read, never by the name alone), `upload(name, file)` (a recording into its
  `sounds/`), `url(name, path)` (a file of the copy, fetched with the password
  as the studio fetches scene files: never a password in an address; a promise of a `blob:` address, which
  `HOST.audio.narration` can fetch as a story's own file), `current(key)` (`{ name, A }`: the copy the page plays for the
  story, from the address's `&arr=` or its station's `arr`; `A` null while it is read or when it could not be; null for
  none), `open(key, name, edit)`, `own()`.
- The shell lays the arrangement over the story itself: `HOST.cur.arrange.apply(A, name)` once the story is built
  (its frame loop given, `HOST.loading.built()`), again whenever the copy is read, edited or changed at the station, and
  `apply(null)` when it goes; a story need not ask for it (it may call `current(key)` while it loads, and an `apply` of
  the same arrangement again must change nothing). The editor seeks with `APP.seek` on the timeline's clock (`APP.t`),
  through the narration's timing as arranged (step 5's `sync`, then step 3's stretch: a chapter of a new length has its
  span of the recording scaled by the same factor, as the story does), and reads the playhead the same way back.
- *Copy to relay*: on a story that has `arrange`, when a relay is known and its password held: on the page's story bar
  (in developer mode, and always when the page has `&edit`; never with `&visit`, which also ignores `&edit`); it makes
  the copy and opens it with the editor.
- The editor (a page only; a headset plays a copy but does not edit it): a drawer above the timeline.
  - The chapters as a strip: drag a chapter's end to change its length; a switch to skip it.
  - Lanes: the narration's timing (its anchors, dragged), each set's show and hide (from its `show` track), the other
    tracks (folded by set), the camera, captions, labels and sound cues: keyframes as dots, dragged in time; the story
    seeks to what is dragged.
  - A caption clicked: its text in a box, numbers shown as `{1}`, `{2}`; *Back to the story's own*.
  - Places: each set's move, turn and size as small controls (and in the drawer only, never by dragging the scene).
  - The recording: *Upload a recording* (MP3) for the copy, *Back to the story's own recording*.
  - *Save* (to the copy on the relay), *Undo*/*Redo* (this page's), *Unsaved changes*, and a line for edits dropped
    because the story changed (`arrange.dropped()`: the story's last apply, whoever asked for it).
  - A save made elsewhere (the station's copy read again): a clean editor follows it, its history starting there; one
    with unsaved changes keeps them and says a newer copy was saved elsewhere (Save replaces it).
- The studio: its scene list shows copies (*Copy of <title>*, with *Open*), which start the story with the copy
  (`HOST.go(key)` with `arr`); a copy is never opened as a scene to place things in.

## Groups, defaults and the duplicate-name check (slice P1-3, 6 December 2026)

The owner approved the plan on 6 December 2026 (`docs/details-to-agree-2026-12-06.md`, "Decided"): a story's sources
shorter, not a byte of anything a story ships changed. All three live in `tools/engine/groups.mjs` and are resolved by the
story build (`tools/engine/story.mjs`, `engineFile()`): `main.js` keeps plain `//#use` lines, so `engine.js`, the shell
and every older shell that opens the stories never see a group, and `node tools/engine/all.mjs --check` proved every
`main.js`, `home.js`, `engine.js` and the studio byte for byte when the stories moved. `tools/engine/hooks.mjs`, `all.mjs`
(the studio's shared parts) and the `parts.mjs` report read a story's engine files as its build does.

### Groups

- A group is a named list of parts of one area, kept in `GROUPS` as the very lines a story would hold: `//#use` lines (of
  parts, or of groups of the same area) and comment lines. A story's engine file writes `//#use @xr`; the build puts the
  group's lines in its place, in the group's order and wrapping, comments included.
- `-name` on the group's line drops a part of it: the story declares its own (`//#use @xr-core -xrCap`, zoom's cap), or
  takes it on a line of its own elsewhere (`//#use @panel -sigMain`, airports: its colour constant stands between).
  A `//#use` line the drops empty goes, with the comment lines just above it in the group. Two groups may share a line
  (`//#use @xr-core @xr-home`); a line that names a group names only groups and `-name`s.
- Refused when the story is built, its file and line named: an unknown group, a group of another area, a `-name` the
  line's groups do not hold, a `-name` with no group, a part beside a group, drops that leave no part, groups on one
  line that name a part twice (a group twice, or beside a group that holds it), an indented group line (it would be
  neither resolved nor taken out). A `-name` written twice is harmless. A line ending in `\r` (a Windows checkout's line
  ends) resolves as the same line without it, its group's lines ending in `\r`.
- Changing a group changes the `main.js` of every story that names it, as editing their files would: run
  `node tools/engine/all.mjs` and commit them (a story change, no release; the relay's `--watch` does not see
  `groups.mjs`, as it does not see `story.mjs`), and write the group's new hash into `PINNED` in
  `tools/engine/test-groups.mjs` (each group's lines are pinned there, so a group changed by mistake fails the test).
- The groups (`node tools/engine/groups.mjs` prints them, with the stories that name each, from the tree;
  `node tools/engine/groups.mjs @xr` a group's lines, as a `main.js` gets them):

| Group | Area | Parts | What | Named by (6 December 2026) |
| --- | --- | --- | --- | --- |
| `@xr-core` | `e5_xr` | 93 | the headset: the session, placing, labels, pointing, the grip, the sticks, the panels' frame | cellstress, crowds, hello; ppicell `-xrSceneHit`, zoom `-xrCap` (their own) |
| `@xr-home` | `e5_xr` | 20 | the shell's Stories screen and the sticks on a carried scene or panel (v270) | the 19 stories not on `@xr` (one line each, in place of the 20 names) |
| `@xr` | `e5_xr` | 113 | `@xr-core`, the comment line `// the shell's Stories screen ... (v270)`, `@xr-home`: the nine stories' list | micro, mutation, ovary, qubits, soil, topo; `defaults/e5_xr.js` |
| `@xr-on` | `e5_xr` | 114 | `@xr` with `xrOn` straight after `xrZoom` (what a story hears of the headset) | none: airports, proteins and spatial hold this list, but with their own code between its lines and wrapped otherwise |
| `@panel` | `e6_panels` | 21 | a panel's drawing, painting and fades, the main panel's signature (`sigMain`) | every story; airports, proteins and spatial `-sigMain` |
| `@audio` | `e7_app` | 26 | the narration's sync, the slideshow, the sound effects | every story but dive (its own lines between them); airports, proteins and spatial `-sfxPos`, zoom `-slideDOM` (their own) |

- How the others differ (the `e5_xr` lists, against `@xr`): cellstress, crowds and hello have a blank line before
  `@xr-home`'s comment (so `@xr-core`, the blank line, the comment and `@xr-home`); airports, proteins and spatial add
  `xrOn` (`@xr-on`), their lines split round their own code; ppicell drops `xrSceneHit`, zoom `xrCap` (`-name`); cdk5
  adds `xrStandIn`, and dive, endo, exposome, flock, lbi, nmd, pass, pet, robots and the tutorial take variants
  (`xrCap~2`, `xrTip~3` ...), fewer parts or `xrOn`, all in lines of their own between their code: these keep their lines
  and name `@xr-home`. A story moves onto a group only where its build's `--check` stays byte for byte.

### Defaults

- `tools/engine/defaults/` holds default engine files. A story whose `src/engine/` has no `e1_head.js`, `e2_scene.js`,
  `e5_xr.js`, `e6_panels.js` or `e7_app.js` takes the file of that name there, as if it were its own: its text, groups
  resolved, goes into `main.js` after the file's `//#from` line. `e3_story.js` and `e4_explore.js` are always the story's
  own; a missing file with no default fails the build.
- A default is made only from a file several stories hold the same, as the build reads it; it carries no comment of its
  own (its text is pasted into every `main.js` that takes it). Today one: `defaults/e5_xr.js`, the line `//#use @xr`,
  which micro, mutation, ovary, qubits, soil and topo hold byte for byte (each build's `--check` notes that the file may
  go; `test-groups.mjs` proves each builds the same text without it). The heads (`e1_head.js`) and scenes
  (`e2_scene.js`) differ in every story (its own comment, `SET_ORDER`), and so do the panels and the apps (their panes,
  their loads): no default for them yet.

### The duplicate-name check

- Every story build (write, `--check`, `--full`) refuses a program in which a name is declared at top level more than
  once: by a part the story takes (`//#use`, a group, a default) and again (another part, the same part taken twice, a
  variant beside the group's part, the story's own engine files, its sets or the kit), or twice by the story's own text.
  Without it a replaced part the story forgot to drop wins, or loses, silently by its place. No built story declares a
  name twice (6 December 2026).
- Copied from the studio's guard (`tools/studio/build.mjs`, "the guard"): the names each part taken declares at top
  level (column 0), then the story's own; with one difference, the depth of braces: a declaration at column 0 inside a
  function is not top level (airports', proteins' and spatial's `sets/model.js` declare `GL`, `$`, `buildScene` ... inside
  a function of their own; `e1_head.js`'s own text counts from inside `HOST.register`'s function).
- The message names every place and the way out, for example:
  `xrCap is declared at top level 2 times: the part e5_xr xrCap (packages/zoom/src/engine/e5_xr.js line 1, //#use
  @xr-core) and packages/zoom/src/engine/e5_xr.js line 11. Keep one: write -xrCap on the group's line
  (packages/zoom/src/engine/e5_xr.js line 1); or take out the story's own`. For a default's part: `give the story its own
  engine/e5_xr.js (it takes tools/engine/defaults/e5_xr.js): //#use @xr -xrCap`.
- `node tools/engine/test-groups.mjs` (`--keep` leaves its made-up stories in the system's temporary folder; otherwise
  it removes them when it ends): the groups well formed and in order, each group's lines pinned (`PINNED`), `-name`,
  every refusal, a line ending in `\r`, a default taken, a story's own file kept, each file that may go, the check on
  each kind of duplicate, and every real story's build clean with its real sets and the kit (`--full -`, which writes no
  file). Run it after changing `groups.mjs`, a group or `tools/engine/defaults/`, then `node tools/engine/all.mjs --check`.
