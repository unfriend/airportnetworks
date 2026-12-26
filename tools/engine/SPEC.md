# The shared engine: arrangements, the story build's groups, defaults and duplicate-name check, blocks as parts, the set harness, the drawing parts, panes and state described once, uses, search, the timeline as data, the narration as data, the globe parts, the part-reach record, the network viewer, the standard story and explore mode, each control described once, network stories, a selection's neighbours' links, translations as data, the cell, proteins, the body and the zoom across scales as standards, data and sources

Twenty specs in one file: *arrangements*, a story's copy on the relay, retimed and rearranged (step 3 of the packages
plan; from here to "The shell's side"), the story build's part groups (`//#use @xr`, `-name`), default engine files and
duplicate-name check, with the tables of who takes what that `tools/engine/takenby.mjs` writes (slice P1-3; "Groups,
defaults and the duplicate-name check"), the blocks and helpers the stories
shared as parts (slice P1-5; "Blocks and helpers as parts"), the set harness that draws one set of any built story by
itself (slice P1-4; "The set harness"), the drawing parts (slice P1-6, step 10; "The drawing parts"), and the panes and
the shared state a story describes once, `PANES` and `XDEF`, with the build's check of the state's `v` (slice P1-7, step
13; "Panes and state described once"), the one way a build takes another story's sets, `uses` (slice P1-8, step 15;
"Taking another story's sets: uses"), and the search box with its suggestions and the headset's keyboard (slice P1-8,
step 15; "Search"), and a story's chapters and timed changes as data, retimed in the studio's lane view on a copy and baked
back by `tools/engine/bake.mjs` (slice P1-9, step 16; "The timeline as data"), the narration's timing beside it, airports
(7 December 2026) and both templates (F6, 8 December 2026; "The narration as data"), the globe parts: a globe, its camera, labels pinned to a set's point
and a legend, which airports, pass and the exposome take (7 December 2026; "The globe parts"), and the record each story's
build keeps of its program and the parts it takes, `src/program.json`, which shows in git which stories a change to a
shared part reaches (7 December 2026; "The part-reach record"), and the network viewer moved out of the studio into
shared parts, `NETVS` and `NETV`, which the studio's Data network takes and a story may (V1, 8 December 2026; "The network
viewer"), and the plumbing out of the author's files: the standard story and explore mode as groups of parts with small
hooks, and one list of sets, from which the build writes `SET_ORDER` (F3, 8 December 2026; "The standard story and
explore mode", "One list of sets"), and each control described once: a field of `XDEF` that gives its slider (`num`), its
switch (`toggle`) and its param, from which `NUM`, `TOGGLE`, the setters by hand, the field and toggle rows of `PANES` and
the targets come (F4, 8 December 2026; "Each control described once"), and network stories on the shared viewer: a small
network's nodes as real spheres, a seekable network set, a network made from a seed, the Network tab as a group of parts and
the network template (V3, 9 December 2026; "Network stories (V3)"), and a story's words by key and language, with one
language switch a device and a recording a language (T1, 9 December 2026; "Translations as data (T1)"), and the cell as
a standard: the two cells the app drew as one model, proteins placed where each is documented and moved through a pore,
the cell as a set and its tab, and the cell template (S1, 9 December 2026; "The cell (S1)"), and proteins as a standard:
one protein at three distances and a crowd of them packed from a seed, the Protein tab and the protein template (S2, 9
December 2026; "Proteins (S2)"), and the body and its organs as a standard: the LBI tour's figure as a PET scan with the
tissue microanatomy story's organ models placed by anatomy inside it, one body system alone, one organ brought out, the Body
tab and the body template (S3, 9 December 2026; "The body (S3)"), and the zoom across scales as a standard: one seekable
zoom from the Earth to a protein on the globe, body, cell and protein parts, a list of levels moved by one value, two drawn
at most, a scale bar always on screen, the Zoom tab and the zoom template (S4, 9 December 2026; "The zoom across scales
(S4)"), and data and sources as a standard: one lookup of the authors' numbers with each number's source, the Sources tab
and the data template (S5, 9 December 2026; "Data and sources (S5)"), and the engine contract: no part a story or a
released story names is dropped without an alias (EC, 17 December 2026; "The engine contract"), and the film layer: the paced
load, the model reader, the lens, the light and the materials the film stories share, in a file of their own (25 December
2026; "The film layer").

The owner, 18 and 19 November 2026: the stories stay as they are in git; "a copy button to copy them to the relay and
then edit in case this is wanted"; what is edited is "rearranging and timing etc, no logic"; captions may be edited, the
numbers computed from the data staying live (`{tokens}`).

An *arrangement* is plain data laid over a story's own timeline: never code. The story still runs from its own file
(its package's `main.js`); with an arrangement it plays the same sets, chapters and explore mode,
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
  place:    { '<set key>': [dx, dy, dz, turn, scale] },   // a set moved (story units), turned (degrees about up),
                                                           // scaled (1 = as is), on top of where the story puts it
  timeline: { v: 1, from: '<TIMELINE.fp>', ev: [...] } }   // a story whose timeline is data: its events retimed in the
                                                           // studio's lane view ("The timeline as data", step 16)
```

Every edit names what it changed from (`was`): an edit whose `was` no longer matches the story's own (the story changed
since the copy was made) is dropped and listed (`dropped`), never applied to something else. Unknown fields are
ignored; a bad value is dropped.

### How it is applied, in order

1. The story's own timeline (as `model()` gives it); for a story whose timeline is data, the copy's `timeline` built in
   its place first and taken as the story's own from here on (`tlApply`; "The timeline as data").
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
  `'chapters:slide'`, `'place:hier'`, `'timeline:3'`), `'sync'`, `'narration'`, `'timeline'` (made on another timeline of
  the story), or `'key'` (an arrangement of another story: nothing is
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
  takes it on a line of its own elsewhere (`//#use @panel -sigMain`, proteins and spatial: their colour constant stands
  between).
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
  `node tools/engine/groups.mjs @xr` a group's lines, as a `main.js` gets them). The columns Area, Parts and Named by are
  written by `node tools/engine/takenby.mjs` ("Who takes what, written from the builds", below); What is by hand:

<!-- takenby: groups (tools/engine/takenby.mjs) -->

| Group | Area | Parts | What | Named by (`takenby.mjs`) |
| --- | --- | --- | --- | --- |
| `@xr-core` | `e5_xr` | 93 | the headset: the session, placing, labels, pointing, the grip, the sticks, the panels' frame | ppicell (`-xrSceneHit`), zoom (`-xrCap`) |
| `@xr-home` | `e5_xr` | 20 | the shell's Stories screen and the sticks on a carried scene or panel (v270) | 18: cdk5, dive, dive2, dive3, endo, exposome, flock, lbi, nmd, pass, pet, picnic, ppicell, proteins, robots, spatial, tutorial, zoom |
| `@xr` | `e5_xr` | 113 | `@xr-core`, the comment line `// the shell's Stories screen ... (v270)`, `@xr-home`: the nine stories' list | drawlab; through `defaults/e5_xr.js` (35: airports3d (`-xrExtraAlpha`), cdk5live, cellstress, crowds, endo3d, exhubs, exposome3d, exring, future (`-labelWords`), greenleaf (`-xrZoom`), hello, infection (`-xrZoom`), micro, micro3d, muscle, mutation, mutation3d, ovary, ovary3d (`-xrPlaceLife` `-xrLabelH` `-labelSprite`), pass3d (`-xrCaption`), pet3d, ppicell3d, qubits, qubits3d, soil, soil3d (`-xrZoom`), starter-body, starter-cell, starter-data, starter-film (`-xrZoom`), starter-net, starter-protein, starter-zoom, topo, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template (`-xrZoom`)) |
| `@xr-on` | `e5_xr` | 114 | `@xr` with `xrOn` straight after `xrZoom` (what a story hears of the headset) | airports |
| `@panel` | `e6_panels` | 21 | a panel's drawing, painting and fades, the main panel's signature (`sigMain`) | 26: cdk5, cellstress, crowds, dive, dive2, dive3, drawlab, endo, exposome, flock, lbi, micro, mutation, nmd, ovary, pass, pet, ppicell, proteins (`-sigMain`), qubits, robots, soil, spatial (`-sigMain`), topo, tutorial, zoom |
| `@audio` | `e7_app` | 26 | the narration's sync, the slideshow, the sound effects | 25: airports, airports3d, cdk5, cellstress, crowds, drawlab, endo, exposome, flock, lbi, micro, mutation, nmd, ovary, pass, pet, ppicell, proteins (`-sfxPos`), qubits, robots, soil, spatial (`-sfxPos`), topo, tutorial, zoom (`-slideDOM`) |
| `@chapters` | `e3_story` | 2 | the story panel's sections and `ST.items`, a block inside `buildStory` (P1-5) | 20: cellstress, crowds, dive, dive2, dive3, endo, exposome, flock, lbi, micro, mutation, nmd, ovary, pet, ppicell, qubits, soil, topo, tutorial, zoom |
| `@init` | `e7_app` | 3 | the start of `initEnd`, a block (P1-5) | 21: airports, airports3d, cdk5, cellstress, crowds, dive, dive2, dive3, exposome, flock, micro, mutation, ovary, pet, ppicell, qubits, robots, soil, topo, tutorial, zoom; through `defaults/e7_app.js` (27: cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template) |
| `@globe-look` | `e2_scene` | 17 | the globe's look: the land and lakes, the options, the land's picture, the surface's and the glow's shaders and meshes, the light, a point's fade behind it, places and km ("The globe parts") | exposome, pass, starter-zoom; the globe template, the zoom template |
| `@globe` | `e2_scene` | 21 | `@globe-look`, a globe as a set (`globeSet`, `globePrep`) and the globe's camera on a page (`globePose`, `applyCamera~2`) | airports (`-globeSet` `-globePrep` `-applyCamera~2`) |
| `@globecam` | `e3_story` | 9 | a globe story's camera (`[lat, lon, height, tilt, heading]` waypoints, eased, the longitude unwrapped) and its labels' fade behind the globe | airports, airports3d (`-globeCamAt`) |
| `@globe-orbit` | `e4_explore` | 8 | a globe story's explore camera and its view in a shared room | airports, airports3d (`-flyTo~2` `-orbitDrag` `-orbitStep~2` `-orbitZoom`) |
| `@netview-data` | `e1_head` | 3 | the network viewer's data half: the graph maths, a network as data (a pack) and the viewer's view, hints, card fields and controls (`NETVS`; "The network viewer") | exhubs, starter-net; the network template |
| `@netview` | `e2_scene` | 4 | the network viewer itself: what may be drawn, labels in batches, a pack drawn (`NETD`) and the live viewer (`NETV`); needs `@netview-data` (V1: the studio takes the group, no story yet) | exhubs, starter-net; the network template |
| `@netset` | `e2_scene` | 5 | (to write) | exhubs, starter-net; the network template |
| `@story-std` | `e3_story` | 74 | the standard story (F3, "The standard story and explore mode"): the chapters from the timeline's data (`CH`), the narration's timing without a recording (`NARRATION_SYNC`) and the chapters' times on its clock (`chNarrT`), the params at rest and keyed, the views, the camera, the labels, the timeline as data and the page's timeline; first in a story's `e3_story.js` | 24: airports3d (`-DEF_MORE` `-storyState` `-buildCamera` `-setYaw` `-storyCam` `-updateStoryDOM` `-placeLabels` `-MORPH` `-smoothSeg` `-spinEase` `-fadeVal`), cdk5live, endo3d, exhubs, exposome3d (`-FIT`), exring, future (`-FIT` `-labelEl`), hello, micro3d, muscle (`-FIT` `-trackHTML`), mutation3d (`-labelPos`), ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d (`-labelPos`), starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template |
| `@story-end` | `e3_story` | 3 | the end of `buildStory` (F3), a block: `@chapters`, `cam` and `storyRun` (everything timed built: `tlRun` with the story's `storyVals()` and `storyTimed()`) | 28: airports3d (`-cam` `-storyRun`), cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template |
| `@lang` | `e3_story` | 10 | (to write) | airports |
| `@explore-std` | `e4_explore` | 74 | the standard explore mode (F3): the state `X` from `XDEF`, the scenes and their controls, `XDEF`'s controls described once (F4: `NUM`, `TOGGLE`, `setNum`, `xToggle`, `xParams` ..., "Each control described once"), the targets the sets ease to (`exploreTargets~2`, with the fields' params and the story's `exploreMore`), the shared state (`xOk~2`: a slider's ends), the page's panel (`buildExplore`, `pickTab` with the story's `tabPicked`, `renderAll`, the Scene tab's `sceneRows`), the panes (`paneRows~2`: field and toggle rows) and the canvas with nothing to pick (the four stubs); last in a story's `e4_explore.js`, after its `SCENES`, `TABS`, `XDEF`, `COLLAB_V` and `PANES` | 28: airports3d (`-X` `-STEP` `-orbit` `-flyTo` `-orbitStep` `-exploreStep` `-flyNear` `-showView` `-collabView` `-collabSetView` `-renderAll` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels` `-bindCanvas`), cdk5live (`-openScene` `-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), endo3d (`-vOf` `-STEP` `-syncNums` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), exhubs (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), exposome3d (`-ctlSound` `-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), exring, future (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), greenleaf (`-STEP`), hello (`-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick`), infection, micro3d (`-openScene` `-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), muscle (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), mutation3d (`-openScene` `-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), ovary3d (`-openScene` `-STEP` `-exploreStep`), pass3d (`-openScene` `-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), pet3d (`-viewCam` `-openScene` `-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), picnic, ppicell3d (`-STEP` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), qubits3d (`-vOf` `-STEP` `-syncNums` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`), soil3d (`-pickWith` `-pickPos` `-pickText` `-choosePick` `-sOf` `-vOf` `-xToggle` `-X`), starter-body (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), starter-cell (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), starter-data (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), starter-film, starter-net (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), starter-protein (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), starter-zoom (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), topo3d (`-sOf` `-vOf` `-STEP` `-syncNums` `-ctlSound` `-pickWith` `-pickPos` `-pickText` `-choosePick` `-updateExtraLabels`); the template, the globe template, the network template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the cell template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the protein template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the body template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the zoom template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the data template (`-STEP` `-pickWith` `-pickPos` `-pickText` `-choosePick`), the film template |
| `@netview-pane` | `e4_explore` | 16 | (to write) | exhubs, starter-net; the network template |
| `@cell-data` | `e1_head` | 1 | the cell's data half (S1, "The cell (S1)"): `CELLK`, the places and the cell model (ppicell's and spatial's numbers), the proteins' text read, placed by place and moved through a pore, all seekable and run in Node too (`tools/engine/cellk.mjs`) | starter-cell, starter-zoom; the cell template, the zoom template |
| `@cell` | `e2_scene` | 3 | the cell drawn (S1): `BALLD` (the proteins as real spheres), `CELLD` (the membranes and organelles in 12 draws) and `cellSet` (the set: its params, anchors, views, `keepClear` and `cellv` for the pane); needs `@cell-data` | starter-cell, starter-zoom; the cell template, the zoom template |
| `@cell-pane` | `e4_explore` | 8 | the cell's pane and picks (S1): `cellOk`, `cellOf`, `cellPress`, `cellRows` (a place's chips, the fields' switches, the picked protein's line) and the canvas's pick of a protein (`pickWith~3` ... `choosePick~3`, which `@explore-std`'s stubs give way to with `-pickWith -pickPos -pickText -choosePick`) | starter-cell; the cell template |
| `@prot-data` | `e1_head` | 1 | the proteins' data half (S2, "Proteins (S2)"): `PROTK`, the proteins' text read, the crowd packed in a cube from its seed (ppicell's packing, to the last bit) and the bridge to a cell's symbols, run in Node too (`tools/engine/protk.mjs`) | starter-protein, starter-zoom; the protein template, the zoom template |
| `@prot` | `e2_scene` | 9 | the proteins drawn (S2): the model parts (`MOLS`, `molLoad`, `molParse`, `molMaterial`, `molCoarse`), `BALLD`, `MOLC`, `protPrep` (the files fetched, the crowd packed in the load's steps) and `protSet` (one protein at three distances and a crowd of them at three distances: its params, anchors, views, `keepClear` and `protv` for the pane); needs `@prot-data` | starter-protein, starter-zoom (`-BALLD`); the protein template, the zoom template (`-BALLD`) |
| `@prot-pane` | `e4_explore` | 10 | the proteins' pane and picks (S2): `protOk`, `protOf`, `protKindP`, `protPress`, `protRows` (a protein's chips, the fields' switch and slider, the protein's or the picked molecule's lines), `protSig` (the story's `pickSig`: a still ray not tested again) and the canvas's pick of a molecule (`pickWith~4` ... `choosePick~4`, which `@explore-std`'s stubs give way to with `-pickWith -pickPos -pickText -choosePick`) | starter-protein; the protein template |
| `@body-data` | `e1_head` | 2 | the body's data half (S3, "The body (S3)"): `BODYK` (the body systems, the thirty organs' table placed by anatomy, the organs' text read, the pick spheres, the figure's anchors) and `ORGANK` (micro's thirty organ models, to the last bit), run in Node too (`tools/engine/bodyk.mjs`) | starter-body, starter-zoom; the body template, the zoom template |
| `@body` | `e2_scene` | 3 | the body drawn (S3): `bodyCloud` (the LBI tour's figure as a PET scan, its points to the last bit, made a slice at a time), `bodyPrep` (the figure and the models made in the load's steps) and `bodySet` (the scan and the organs inside it: shown in turn, named, one system alone, one selected and brought out to a spot and back; its params, anchors, views, `keepClear` and `bodyv` for the pane); needs `@body-data` | starter-body, starter-zoom; the body template, the zoom template |
| `@body-pane` | `e4_explore` | 9 | the body's pane and picks (S3): `bodyOk`, `bodyOf`, `bodyPress`, `bodyRows` (a system's chips, the scan and bring-out switches, the selected organ's lines), `bodySig` (the story's `pickSig`) and the canvas's pick of an organ (`pickWith~5` ... `choosePick~5`, which `@explore-std`'s stubs give way to with `-pickWith -pickPos -pickText -choosePick`) | starter-body; the body template |
| `@zoom-data` | `e1_head` | 1 | the zoom's data half (S4, "The zoom across scales (S4)"): `ZOOMK` (a zoom's levels chained and refused, each level's weight and the canvas between, each level's frame with the focus panned on the screen, the tilt, the scale bar's round length and its words km to nm, a timeline's pace, explore mode's glide), run in Node too (`tools/engine/zoomk.mjs`) | starter-zoom; the zoom template |
| `@zoom` | `e2_scene` | 11 | the zoom drawn (S4): the build turns and the card's priming (`BUILD` ... `primeStep`, which a story with its own drops), `zoomKit` (a kit a level), `zoomDraw` (the canvas and the scale bar, one draw each), `zoomPrep` (each level made in the load's steps) and `zoomSet` (one zoom across scales: the levels in holders, two drawn at most, faded, seekable; its params, anchors, labels, views and `zoomv` for the pane); needs `@zoom-data` | starter-zoom; the zoom template |
| `@zoom-pane` | `e4_explore` | 12 | the zoom's pane and picks (S4): `zoomOk`, `zoomOf`, `zoomSelP`, `zoomPress`, `zoomRows` (the levels as chips, the view's size as a slider, what is across the view, the thing selected), `zoomTick` and `zoomPanelSig` (the tab kept up to date while the view glides, at most four times a second: the story's `exploreMore` and `sigMainXS`), `zoomSig` (the story's `pickSig`) and the canvas's pick on the largest level on show (`pickWith~6` ... `choosePick~6`, which `@explore-std`'s stubs give way to with `-pickWith -pickPos -pickText -choosePick`) | starter-zoom; the zoom template |
| `@data-data` | `e1_head` | 1 | data and sources' lookup (S5, "Data and sources (S5)"): `DATAK`, a story's data pack opened (plain, base64 typed, varint, bit and deflated fields; codes made numbers; numbers by field, item and column) with each number's source and how it was got, and `check`, a pack's faults | starter-data; the data template |
| `@data` | `e2_scene` | 1 | the numbers a set draws made pickable (S5): `dataSpots`, a sphere a number in the set's frame, what a ray meets, a version that moves only with a spot | starter-data; the data template |
| `@data-pane` | `e4_explore` | 12 | the Sources tab and its picks (S5): `dataLook`, `dataOk`, `dataOf`, `dataPress`, `dataRows` (the number or field picked, the fields as chips, the sources as a list, the source picked, the pack's about line), `dataSig`, the list's own parts (`itemAttrs`, `listHtml`) and the four picks (`pickWith~7` ...) | starter-data; the data template |
| `@story-film` | `e3_story` | 75 | the standard story of a film: `@story-std` with what each set says of its own views and params (`FIT~2`, which gives `NARROW` too, and `DEF_MORE~2`), and the panel from the script's lines (`storyHTML`; the story's `panelSays`) | greenleaf, infection, soil3d, starter-film; the film template |

<!-- /takenby -->

- How the others differ (the `e5_xr` lists, against `@xr`): cellstress, crowds and hello had a blank line before
  `@xr-home`'s comment (`@xr-core`, the blank line, the comment and `@xr-home`) until 7 December 2026, when they took
  `//#use @xr` and their `main.js` lost the blank line (their own files went the same day: they take the default);
  airports takes `@xr-on` (step 18, its own lines after it); proteins and spatial hold `@xr-on`'s list (`xrOn` added),
  but with their own code between its lines and wrapped otherwise; ppicell drops `xrSceneHit`, zoom `xrCap` (`-name`);
  cdk5 adds `xrStandIn`, and dive, endo, exposome, flock, lbi, nmd, pass, pet, robots and the tutorial take variants
  (`xrCap~2`, `xrTip~3` ...), fewer parts or `xrOn`, all in lines of their own between their code: these keep their
  lines and name `@xr-home`. A story moves onto a group only where its build's `--check` stays byte for byte.
- The others: dive holds `@audio`'s parts with its own lines between them; proteins and spatial drop `sigMain` from
  `@panel` (their colour constant stands between; airports did too until step 18, when its colour constant became one
  read at draw time) and `sfxPos` from `@audio`, zoom `slideDOM`; airports took `@audio` whole on 7 December 2026
  (`sfxPos` takes a place the set's `point(at)` gives: an airport's code), `@chapters` since step 18 and `@init` whole
  since 7 December 2026 (`-initKeys` from step 18, then `SEARCH_KEY`).

### Defaults

- `tools/engine/defaults/` holds default engine files. A story whose `src/engine/` has no `e1_head.js`, `e2_scene.js`,
  `e5_xr.js`, `e6_panels.js` or `e7_app.js` takes the file of that name there, as if it were its own: its text, groups
  resolved, goes into `main.js` after the file's `//#from` line. `e3_story.js` and `e4_explore.js` are always the story's
  own; a missing file with no default fails the build.
- A default is made from a file several stories hold the same, as the build reads it, or (the owner's decision of 6
  December 2026, `docs/details-to-agree-2026-12-06.md`, "To agree" 6) from the template's own engine files. Its text is
  pasted into every `main.js` that takes it, so it keeps only short comments that help the reader of a `main.js` (why a
  line is there, where the story's own part is); the author's how-to is `tools/packages/AUTHORING.md`'s and the
  template's `README.md`'s. Five since 7 December 2026:
  - `defaults/e5_xr.js`, the line `//#use @xr`, which micro, mutation, ovary, qubits, soil and topo take (their own
    copies, byte for byte the same, were deleted on 7 December 2026); cellstress, crowds and hello held `@xr-core`, a
    blank line, the comment and `@xr-home`, which gives `main.js` one blank line more: their files then read `//#use @xr`
    (their `main.js` lost that blank line, `progdiff` 0) and went too, so all nine take the default.
  - `defaults/e1_head.js`, `e2_scene.js`, `e6_panels.js` and `e7_app.js`: the template's own until 7 December 2026
    (moved, their comments cut to what a `main.js` reader needs). The template (`tools/packages/template/engine/`) now
    holds only `e3_story.js` and `e4_explore.js` (and takes `defaults/e5_xr.js`), so a story made from it takes the
    defaults, and later improvements to them reach it. `SET_ORDER`, which the template's `e2_scene.js` held, moved to
    the top of its `e3_story.js`: the default `e2_scene.js` leaves it to the story, and the build refuses a story that
    takes `buildDefaults` or `keepCamera` and declares no `SET_ORDER` (`NEEDS_DECL` in `story.mjs`). The template built
    as a package gives the same program but for that one line's place (`progdiff`'s normalising: 2 lines, the line
    moved; the sorted lines the same) and passes `check.mjs --load --phone`. Since F3 (8 December 2026) the template
    declares none: the build writes `SET_ORDER` from its list of sets ("One list of sets"), and the refusal stays for a
    story whose sets the build is not given that way.
  - Of these four only `e1_head.js` is taken by stories. Airports took it first (7 December 2026, its own read as the
    default since step 18, its description moved to `packages/airports/README.md`), held its own again from the
    airports pilot's part 2 the same day (the default and one more line, `//#use MATHS NETG`), and since F2 (8 December
    2026) extends it (`//#extend` and that line: "Extending a default", below), so the default's later changes reach it
    again. Since the framework's part 2 the same day it is taken by
    cellstress, crowds, dive, exposome, hello, ppicell, proteins, spatial and zoom, whose own heads differed from it only
    in comment and blank lines (their own description at the top): those nine files were deleted, `progdiff` 0 for each
    (their `main.js` lost only those comment lines); proteins' and spatial's descriptions moved to their package
    `README.md`, as airports' had, the other seven READMEs already saying more. Every other story's head differs in code,
    and its scene, panel and app differ in code (`SET_ORDER`, panes, loads). The globe template extends the default
    `e2_scene.js` since F2 (`GLOBE` and `@globe-look` after its last line; its own copy before). `node
    tools/engine/groups.mjs` lists, for each default, the stories that take it, those that extend it (with their drops),
    those whose own file reads as it does (they may go) and those whose own file differs from it only in comment and blank
    lines (their `main.js` would lose those lines); `takenby.mjs` writes the same here, the templates among them:

<!-- takenby: defaults (tools/engine/takenby.mjs) -->

| Default | Taken by | Extended by (`//#extend`, with its drops) | Its own file the same (it may go) | Its own file the same but for comment and blank lines |
| --- | --- | --- | --- | --- |
| `defaults/e1_head.js` | 22: airports3d, cdk5live, cellstress, crowds, dive, dive2, endo3d, exposome, exring, hello, micro3d, mutation3d, pass3d, pet3d, picnic, ppicell, ppicell3d, proteins, qubits3d, spatial, topo3d, zoom; the template, the globe template | 8: airports, exhubs, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom; the network template, the cell template, the protein template, the body template, the zoom template, the data template | none | none |
| `defaults/e2_scene.js` | exring; the template | 19: airports3d (`-updateSets~2` `-applyCamera`), cdk5live (`-FRAME`), endo3d, exhubs, hello (`-FRAME`), micro3d (`-FRAME`), mutation3d (`-FRAME` `-narrowK`), ovary3d, pass3d (`-FRAME`), pet3d (`-FRAME`), ppicell3d (`-FRAME`), qubits3d (`-narrowK`), starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom (`-updateSets~2`), topo3d; the globe template, the network template, the cell template, the protein template, the body template, the zoom template (`-updateSets~2`), the data template | none | none |
| `defaults/e5_xr.js` | 20: cellstress, crowds, exhubs, exring, hello, micro, micro3d, mutation, mutation3d, ovary, pet3d, qubits, soil, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom, topo; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template | 11: airports3d (`-xrExtraAlpha`), cdk5live, endo3d, exposome3d, future (`-labelWords`), muscle, ovary3d (`-xrPlaceLife` `-xrLabelH` `-labelSprite`), pass3d (`-xrCaption`), ppicell3d, qubits3d, topo3d | none | none |
| `defaults/e6_panels.js` | 12: exhubs, exring, hello, micro3d, mutation3d, pet3d, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template | 9: airports (`-sigMainS` `-XR_TITLE` `-stats` `-drawFootX`), airports3d (`-sigMainS` `-stats` `-drawFootX`), cdk5live, endo3d, ovary3d (`-drawStoryPane`), pass3d, ppicell3d, qubits3d, topo3d | none | none |
| `defaults/e7_app.js` | 9: exhubs, exring, picnic, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template | 11: cdk5live, endo3d, hello (`-frameLife`), micro3d, mutation3d, ovary3d (`-init` `-loadStep` `-warm`), pass3d, pet3d, ppicell3d, qubits3d, topo3d | none | none |
| `defaults/film/e1_head.js` | none | 7: exposome3d (`-FXMELT` `-wayPath` `-wayRuler` `-wayHand`), future (`-FXMELT` `-wayPath` `-wayRuler` `-wayHand`), greenleaf, infection, muscle (`-FXMELT` `-wayPath` `-wayRuler` `-wayHand`), soil3d (`-wayHand` `-fxLight`), starter-film; the film template | none | none |
| `defaults/film/e2_scene.js` | greenleaf, starter-film; the film template | exposome3d, future, infection, soil3d | muscle | none |
| `defaults/film/e5_xr.js` | greenleaf, starter-film; the film template | soil3d (`-xrZoom~2`) | infection | none |
| `defaults/film/e6_panels.js` | greenleaf, starter-film; the film template | exposome3d, future, muscle | infection, soil3d | none |
| `defaults/film/e7_app.js` | greenleaf, starter-film; the film template | 5: exposome3d (`-frameSets` `-frameDraw` `-labelEnd` `-benchHide`), future (`-frameSets` `-frameDraw` `-labelEnd` `-benchHide`), infection (`-labelEnd`), muscle (`-frameSets` `-frameDraw` `-labelEnd` `-benchHide`), soil3d (`-frameSets`) | none | none |

<!-- /takenby -->

  - The defaults take the one-line parts of "Blocks and helpers as parts", "The clean-ups" (`STRIP_FIT` in
    `e2_scene.js`; `sigMainS`, `XR_HERE`, `XR_TITLE`, `XR_STEP_LINES`, `FLOW_BOLD` in `e6_panels.js`; `narrationFile`,
    `hasNarration`, `audioInit~2` and `frameLife` in `e7_app.js`), so a story on them needs release 321.
- A story that needs more than the default adds to it with an //#extend file (below); one that must change the default's
  own lines copies the default into its `src/engine/` and owns it from then on (`AUTHORING.md`, section 2, "Your own
  engine file").

### Extending a default (`//#extend`, F2, 8 December 2026)

Before F2 a story that needed one more part than a default took (a slider's `numRow`) copied the whole default and from
then on missed its later fixes (the trial of 8 December 2026 copied the 20-line `e6_panels.js` for one word). Now an own
engine file may add to the default instead (`tools/engine/groups.mjs`, `extended()`; read by `engineFile()`, so every tool
that reads a story's engine files as its build does sees the same text):

- A story's own `src/engine/<f>.js`, `f` one of `e1_head`, `e2_scene`, `e5_xr`, `e6_panels`, `e7_app`, whose first line
  is `//#extend` is read as `tools/engine/defaults/<f>.js` with the own file's lines in it: the default's lines up to and
  with its last `//#use` line, then the own file's lines after its first, then the rest of the default. So in
  `e1_head.js` the own lines come before `KEY`, `pkgUrl`, `pkgMeta`, `SETS` and `//@@SETS@@` (a part the sets read as they
  are pasted, `MATHS`, `NETG`, `smin`, goes there, as the head's rule asks); in `e7_app.js` before the closing `});` of
  `HOST.register`'s function; in `e2_scene.js`, `e5_xr.js` and `e6_panels.js` at the end. Own code that reads `KEY` or
  `SETS` as the program starts (not inside a function) cannot stand in an `//#extend` head: keep a whole copy there.
- The own lines are any engine file's lines: `//#use` lines (groups resolved: `//#use @globe-look`), code, comments. The
  `//#extend` line itself never reaches `main.js`, which holds the default's and the own lines together as plain
  `//#use` lines, as for any story; `engine.js` and the shell never see it. A file that is only `//#extend` reads as the
  default (its build's `--check` says it may go).
- `-name` on the `//#extend` line (any number: `//#extend -sigMainS -XR_TITLE`) drops a part from the default's `//#use`
  lines, as on a group's line: a plain line left with no part goes, with the comment lines just above it, up to a blank
  line, another `//#use` or `//@@` line, or a section's header (a line that begins `// ----` or `// ====`), which stays
  (`//#extend -narrationFile -hasNarration -audioInit~2` on `e7_app.js` takes the default's narration line and the two
  comment lines above it, and keeps `// ---- narration --`); a group line of the default that holds the part gets the
  `-name` (`//#extend -xrCap` on `e5_xr.js` makes the default's `//#use @xr` `//#use @xr -xrCap`). A variant is dropped by
  its whole name, as it stands on the default's line (`-audioInit~2`, `-head~2`): `-audioInit` drops nothing and is
  refused, the message naming the variant the default takes (*it takes audioInit~2: a variant is dropped by its whole
  name (-audioInit~2)*). The story then declares its own (`const XR_TITLE = ...`) or takes another variant on its own
  lines (`//#use stats~3`), in its own lines' place.
- How `//#use` lines merge: the default's stay where they are (less the drops), the own lines' come after them; a part is
  taken once. Refused, the file and line named: `//#extend` on any line but the first (a whole file too); on a file with
  no default (`e3_story.js`, `e4_explore.js`, or a default not there); a word on the line that is no `-name`; a `-name` the
  default does not take; a part the own lines name that the default (after the drops) takes too (*take it off this line,
  or write -name on the //#extend line to take it here*). And, as for every story, the duplicate-name check: a variant
  beside the default's part (`stats~3` beside `stats`) or the story's own `const` beside a default's part names the
  default's line and says to write the `-name` on the `//#extend` line; a story that takes a default whole and declares
  one of its parts is told to begin its own file with `//#extend -name`.
- The messages name each line by the file it came from: the default's lines as `tools/engine/defaults/<f>.js line N`,
  the own lines as `packages/<key>/src/engine/<f>.js line N`.
- A change to a default reaches every story that takes it and every story that extends it: `node tools/engine/all.mjs`
  rebuilds them all, as before. The part-reach record (`src/program.json`) adds `"extends": [...]` after `"defaults"`
  where a story extends one (only there, so every other record stayed byte for byte); `groups.mjs` and `takenby.mjs`'s
  defaults table (above) name the extenders with their drops.
- Who extends (F2): airports' `e1_head.js` (`//#extend` and `//#use MATHS NETG`: its `main.js` byte for byte as with its
  whole copy) and `e6_panels.js` (`//#extend -sigMainS -XR_TITLE -stats -drawFootX`, its own constants, `//#use stats~3
  drawFootX~2 sigFootX`, its rows' parts added by the build: the same parts and lines, its own lines moved after the
  default's, so its program changed in order only, `progdiff` 204 lines moved, the sorted lines the same, and
  `same.mjs` 0.00 % at every moment on both views, `panelsame.mjs` 57 moments and 419 clicks the same, `xrsame.mjs` 14,430
  values the same); airports' `e2_scene.js` stays whole (it drops three of the default's parts and puts its own code
  between them: a globe story's scene, not the default with lines added). The globe template's `e2_scene.js`
  (`//#extend`, `GLOBE` and its two lines; `GLOBE` now after the default's parts, which never read it as the program
  starts). Test: `node tools/engine/test-extend.mjs`.

### The row parts the build adds (F2, 8 December 2026)

F1 made the build fail on a pane row whose drawing part the story does not take (`ROW_NEEDS`, `rowParts`, "Panes and
state described once", below), telling the author to copy the default `e6_panels.js` and add the line. Since F2 the build
adds them itself where the file is not the story's own whole copy (`tools/engine/story.mjs`, `rowAdds()` and
`storyFiles()`):

- What a story's rows draw with, read as the checks read them: each row's kinds on each side (`rowKinds`) and
  `ROW_NEEDS`; the kinds `list`, `seg`, `plot` and `ends` (`ROW_DECL`) and a search row (`SEARCH_ROW_DECL`, and what its
  `drawKeyboard` reads that is a part: `KROWS`, `xrPickSuggestion`) as `needDecl` finds them; a side only where the story
  takes its pane part (`renderPane`, `drawPane`). A name counts as there when the program declares it (a part taken,
  `stats~3` counting for `stats`, or the story's own text).
- The rows and the names already there are read from the engine files alone, never the sets (`PANES` is
  `e4_explore.js`'s): so the tools that read no sets (`takenby.mjs`, the `parts.mjs` report, `all.mjs`'s shared-parts
  check) see the very parts the build adds, and a set that declares a row part's name itself is refused as a name declared
  twice (*the part e6_panels numRow (added by the build ...) and the sets the build gives, line N*), never left out in one
  reading and not the other.
- Only parts are added, and only to an engine file that is the default or an `//#extend` file: the page's parts live in
  `e4_explore.js` (always the story's own), so in practice the headset's: `numRow`, `vSlider`, `flow`, `head~2`,
  `stats`, `drawList`, `drawSeg`, `drawPlot`, `drawEnds`, `searchField`, `KROWS`, `drawKeyboard` to `e6_panels.js`,
  `xrPickSuggestion` to `e5_xr.js`. A name no part declares (`matches`; before F4 also `NUM`, `sOf`) is the story's to
  write, and the build says where, as F1's did. (F4) A field row (`{ field: 'size' }`) is read as its field's control's
  row (`rowKinds` with `XDEF`'s controls, `xdefCtls`), so a slider's field row gets `numRow` too.
- Where: one `//#use` line, the names in the order of the parts file (`tools/engine/<area>.js`), after the file's last
  `//#use` line, with the comment line `// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md,
  "The row parts the build adds")` above it. So `main.js` holds it as any `//#use` line (`engine.js` puts the parts in as
  ever), and the part-reach record lists the parts.
- A story that holds its own whole copy of the default gets nothing added: it chose to own the file, and its build fails
  as F1's did, naming the part and the `//#use` line to add, and now saying that an `//#extend` file would get such parts
  from the build.
- Every story's `main.js` and `src/program.json` but airports' stayed byte for byte (`node tools/engine/all.mjs --check`):
  none took the default `e6_panels.js` but the templates, whose rows asked for nothing more, and every story's rows had
  their parts; `tools/engine/test-extend.mjs` proves on every story and template it finds that each part the build adds is
  one a row of that story draws with; since F4 both templates get `numRow` (their field rows' sliders); since v372 each
  `starter-<kind>` package must take what its `template-<kind>` does. Tools that read a story's engine files as its build does (`takenby.mjs`, the `parts.mjs` report, the
  studio's shared-parts check in `all.mjs`) read the added parts too (`storyFiles`).

### The duplicate-name check

- Every story build (write, `--check`, `--full`) refuses a program in which a name is declared at top level more than
  once: by a part the story takes (`//#use`, a group, a default) and again (another part, the same part taken twice, a
  variant beside the group's part, the story's own engine files, its sets or the kit), or twice by the story's own text.
  Without it a replaced part the story forgot to drop wins, or loses, silently by its place. No built story declares a
  name twice (6 December 2026).
- Then every build compiles the whole program (`compiles()` in `story.mjs`, `vm.Script`, never run) and refuses one that
  does not, naming the line (slice P1-5): a block part declares names inside a function (`cam`, `chapterSections`' `story`,
  `initPlay`'s `hp`), where the top-level check cannot see a second declaration, and the page would refuse the program.
- Copied from the studio's guard (`tools/studio/build.mjs`, "the guard"): the names each part taken declares at top
  level (column 0), then the story's own; with one difference, the depth of braces: a declaration at column 0 inside a
  function is not top level (airports', proteins' and spatial's `sets/model.js` declare `GL`, `$`, `buildScene` ... inside
  a function of their own; `e1_head.js`'s own text counts from inside `HOST.register`'s function).
- The message names every place and the way out, for example:
  `xrCap is declared at top level 2 times: the part e5_xr xrCap (packages/zoom/src/engine/e5_xr.js line 1, //#use
  @xr-core) and packages/zoom/src/engine/e5_xr.js line 11. Keep one: write -xrCap on the group's line
  (packages/zoom/src/engine/e5_xr.js line 1); or take out the story's own`. For a default's part (since F2): `give the
  story its own engine/e5_xr.js beginning //#extend -xrCap (it takes tools/engine/defaults/e5_xr.js; tools/engine/SPEC.md,
  "Extending a default")`; for a part of the default an `//#extend` file adds to: `write -stats on the //#extend line
  (packages/<key>/src/engine/e6_panels.js line 1)`.
- `node tools/engine/test-groups.mjs` (`--keep` leaves its made-up stories in the system's temporary folder; otherwise
  it removes them when it ends): the groups well formed and in order, each group's lines pinned (`PINNED`), `-name`,
  every refusal, a line ending in `\r`, a default taken, a story's own file kept, the template on the five defaults (built
  clean, its key in the head) and a story with the default scene but no `SET_ORDER` refused, each file of any default
  that may go, the check on
  each kind of duplicate, a block part's name declared again beside it (the compile; `-initKeys` and `-chapterItems`
  keeping the story's own), and every real story's build clean with its real sets and the kit (`--full -`, which writes no
  file). Run it after changing `groups.mjs`, a group or `tools/engine/defaults/`, then `node tools/engine/all.mjs --check`.

A part may declare more than one name when the new ones go only where the part goes (no story declares them; the check
above refuses a clash): the part `panelDepth` (`e6_panels.js`) also declares `panelBack`, `panelBackDraw`,
`panelBackTitle` and `panelBackTick`, the panels' plain backs (plan row PB, 16 December 2026; `docs/agents/shell.md`, "Panels per story"),
which the shared `xrSetup` and `xrUpdate` (`e5_xr.js`) and the studio's own call. Every story and the studio take
`panelDepth`, so no `//#use` list changed and no `PART_FLOOR` was needed: a story's program is put together from the
shell's `engine.js` as it opens, so the new names come with the `xrSetup` that calls them (a shell release; the studio's
`stories/studio.js` is built whole).

### Who takes what, written from the builds (`tools/engine/takenby.mjs`, 7 December 2026)

The tables in this file that say who takes a group, a part, a default or another story's file are written by
`node tools/engine/takenby.mjs`, in the manner of `tools/docs/toc.mjs`: no list of takers is kept by hand. It reads every
story's engine files as its build reads them (`storyFiles()` in `story.mjs`: its own, the default or a default an
`//#extend` file adds to, groups resolved, and the parts the build adds for its rows; the same reading as the `parts.mjs`
report) and, for another story's files, every build's `--uses` (`tools/engine/uses.mjs`). The
takers are every `packages/<key>/src/engine/` (drawlab among them) and the two templates, *the template*
(`tools/packages/template/`) and *the globe template* (`tools/packages/template-globe/`); not the studio, which takes its
parts through `tools/studio/taken.txt` (`docs/agents/studio.md`, "Shared engine parts").

- It rewrites only what stands between a line `<!-- takenby: <kind> [args] (tools/engine/takenby.mjs) -->` and the next
  `<!-- /takenby -->`; the rest of the file stays as it is. The kinds: `groups` (the groups table above: Area, Parts and
  Named by written by the row's group, What kept; a group with no row gets one, its words *(to write)*, a row of a group
  that is gone goes), `parts` (a table with Area and Part columns: its Taken by cells written, the groups that bring the
  part with who takes them, then who names it alone; the other cells kept), `list <area>:<name>,<name> ...` (a table
  written whole, a row a part or `@group`, rows of one area with the same takers joined), `defaults` (written whole: who
  takes each default, who extends it with its drops (F2), whose own file reads the same, whose differs only in comment
  and blank lines) and `uses` (written
  whole: each story file another build takes, and who, with `uses.mjs`'s count line).
- The words: the stories by key, *every story but x, y (n)* where three or fewer are missing, a count before a list of
  five or more, a story's drops after it (`` (`-sigMain`) ``), then the templates; *none* for a part no one takes.
- `node tools/engine/takenby.mjs [--check] [file.md ...]` (`tools/engine/SPEC.md` when no file is named): `--check` writes
  nothing and exits 1 when a region is out of date, or a marker is no marker or a kind's arguments name a part or group
  that is not there, naming the line; `node tools/engine/all.mjs --check` runs it (about two seconds, after `uses.mjs
  --check`), and a plain `node tools/engine/all.mjs` (with or without files) runs it without `--check` last, so the builds
  and the tables come up to date in one command. After a change to who takes what (a group, a default, a story's `//#use`
  lines, a build's `use()`), run either and commit `SPEC.md` with the change.

## Blocks and helpers as parts (slice P1-5, 7 December 2026)

The owner's word (6 December 2026, `docs/details-to-agree-2026-12-06.md`, section 1, "Decided"): an old story moves onto
shared code only where a check proves the same program; the proof is `node tools/engine/progdiff.mjs <base dir> <key>` at
0 lines. Step 11 found the blocks the stories repeat (`docs/seven-questions-2026-12-06.md`, section 1, "What we can take
from the stories into one version") and made each a part.

### A block part

- A part may be a run of statements, not a declaration: the very lines the stories hold, cut from the same place in each,
  their indentation kept, with a comment of the part's own on top that says where it goes. A story takes it with a
  `//#use` line at column 0 where its copy stood, inside a function (`buildStory`, `initEnd`) or at the end of the story;
  `expand()` and `assemble()` replace any `//#use` line at column 0 wherever it stands, so the program the shell puts
  together is the story's own, comments aside (progdiff 0), and `main.js` keeps the plain line.
- A block opens and closes its own braces (the duplicate-name check counts depth through the story's text without it). A
  name a block declares (`story`, `hp`, `cam`) is declared inside the story's function, not at top level: the
  duplicate-name check cannot see a story's own copy beside the part, but the build's compile of the whole program
  refuses it (`'cam' has already been declared`, with the line; `test-groups.mjs` tries `cam` and `hp`). The set program
  would take the part for a set that named one (none does: every moved story's `--sets` program is unchanged).
- The way out, as for every part: a story whose lines differ writes its own in place of the `//#use` line; in a group,
  `-name` drops one block (`//#use @init -initKeys`, then the story's own keydown; `//#use @chapters -chapterItems`).
- `needs`: `PART_FLOOR` in `tools/engine/story.mjs` names each new part with the release whose `engine.js` first has it
  (308: step 10's release takes 307; the main conversation changes the one number if the release differs). A story whose
  `main.js` names one and whose `needs` is lower fails its build's `--check`: an older shell's `assemble()` finds no such
  part and the story does not open. Since F1 (8 December 2026) the plain build refuses it too (`needsBad`, the same
  checks), writing nothing, and prints the lowest `needs` the story can state (`needsFloor`: the highest of the floors its
  text meets, and what sets it); a `needs` above that floor is a note, never a failure (a story may lean on a change inside
  a part that kept its name, which no floor sees); `tools/packages/new.mjs` writes the floor into a new `story.json`.
  A floor and a `needs` are shell releases, `HOST.shell.n` (index.html's stamp, `tools/lib/shell.mjs`), never `sw.js`'s
  `VERSION`, which `tools/release.mjs` moves past the shell when no shell file changes: a `needs` above the shell is
  refused by the page (v344 kept shell 343; `tools/packages/check.mjs` warns, and its `--load` fails at once, 9 December 2026).
  The check reads `main.js`, where a group is already its plain `//#use` lines, so a part
  a group brings is checked as one named alone. If the release is not 308: change the number in `PART_FLOOR`, then
  `node tools/engine/all.mjs --check` names every story below it (each that takes one: the table below); the docs' 308 (this section,
  `AUTHORING.md`, the template's `README.md`, `docs/agents/stories.md`) by a search for 308 in those files.

### The parts

<!-- takenby: parts (tools/engine/takenby.mjs) -->

| Area | Part | Where it goes | Taken by (`takenby.mjs`) | Kept their own copy, and why |
| --- | --- | --- | --- | --- |
| `e3_story` | `chapterSections` | in `buildStory`, after the story's `html`: `const story = $('#story')`, a section a chapter | `@chapters` (20: cellstress, crowds, dive, dive2, dive3, endo, exposome, flock, lbi, micro, mutation, nmd, ovary, pet, ppicell, qubits, soil, topo, tutorial, zoom), cdk5, robots | pass (its language switch before the sections, `story.lang`) |
| `e3_story` | `chapterItems` | straight after: each chapter's `data-at` elements into `ST.items` (airports fills its `data-grow` bars on a line of its own after it; robots has its `liveEls` line between the two) | `@chapters` (20: cellstress, crowds, dive, dive2, dive3, endo, exposome, flock, lbi, micro, mutation, nmd, ovary, pet, ppicell, qubits, soil, topo, tutorial, zoom), pass, robots | cdk5 (`K_T *` each time) |
| `e3_story` | `cam` | in `buildStory`, after `const wp = []`: `cam(t, set, view, spin, ease, nudge)` | `@story-end` (27: cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), 10: cellstress, crowds, exposome, micro, ovary, pass, pet, ppicell, qubits, zoom | mutation, soil, topo (`lowOf` in each waypoint), cdk5 (`t * K_T`, `lowOf`), endo, flock, nmd (`[t, ...v, ease, k]`), airports (its own camera's waypoints, `[t, lat, lon, height, tilt, heading]`, given to `tlRun`); dive, lbi, robots, tutorial have none |
| `e7_app` | `initStart` | the start of `initEnd`: the labels' lists, the theme, the mode button, the story's Explore button | `@init` (48: airports, airports3d, cdk5, cdk5live, cellstress, crowds, dive, dive2, dive3, endo3d, exhubs, exposome, exposome3d, exring, flock, future, greenleaf, hello, infection, micro, micro3d, muscle, mutation, mutation3d, ovary, ovary3d, pass3d, pet, pet3d, picnic, ppicell, ppicell3d, qubits, qubits3d, robots, soil, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo, topo3d, tutorial, zoom; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), endo, lbi, nmd, pass | none |
| `e7_app` | `initKeys` | the space bar plays and pauses; a story's `SEARCH_KEY` (since 7 December 2026, `needs` 320; airports' `'/'`) opens the tab with the search row and focuses `#q` (pass has its language switch's listener before it) | `@init` (48: airports, airports3d, cdk5, cdk5live, cellstress, crowds, dive, dive2, dive3, endo3d, exhubs, exposome, exposome3d, exring, flock, future, greenleaf, hello, infection, micro, micro3d, muscle, mutation, mutation3d, ovary, ovary3d, pass3d, pet, pet3d, picnic, ppicell, ppicell3d, qubits, qubits3d, robots, soil, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo, topo3d, tutorial, zoom; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), pass | endo, lbi, nmd (a `/` key to the search) |
| `e7_app` | `initPlay` | playing or paused, the start screen, `storypause`, `storyrestart`, `hp` and `&t` | `@init` (48: airports, airports3d, cdk5, cdk5live, cellstress, crowds, dive, dive2, dive3, endo3d, exhubs, exposome, exposome3d, exring, flock, future, greenleaf, hello, infection, micro, micro3d, muscle, mutation, mutation3d, ovary, ovary3d, pass3d, pet, pet3d, picnic, ppicell, ppicell3d, qubits, qubits3d, robots, soil, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo, topo3d, tutorial, zoom; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), endo, lbi, nmd, pass | none |
| `e7_app` | `initGo` | the end of `initEnd`: the frame loop, a session taken over, the loading card gone | every story but drawlab, proteins, spatial (52); the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template | none |
| `e7_app` | `storyReturn` | the object the story returns, `info` and `openStories` in it (at the end, after `//#use ARR`) | 41: airports, airports3d, cdk5, cdk5live, cellstress, endo, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, lbi, micro, micro3d, muscle, mutation, mutation3d, nmd, ovary, ovary3d, pass3d, pet, pet3d, picnic, ppicell3d, qubits, qubits3d, soil, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template | crowds (its page handles), dive and zoom (the read-out on the shell's panel), exposome (`XB.blurT`), ppicell (`netStop()`), flock, robots, tutorial (an `effect` in the room; the tutorial's recenter and guide), pass (an effect, the panel's language) |
| `e1_head` | `smin`, `smax`, `perp` | a set's helpers, for new sets: a `//#use smin smax` line in the story's own `engine/e1_head.js`, before `//@@SETS@@`; such a set is drawn by `tools/engine/shot.mjs` (the set program brings the head's parts), never by a story's own `harness.html` that loads set files with the kit alone; `perp` reads `K.v3`, no drop-in for the copies' own `v3` | none | the copies stay: lbi's body, micro's organs, nmd's motor, the ovary's organ, pet's liver, organs and scan (smin; smax in five of them), cellstress, the exposome (two) and ppicell's cell (perp) |

<!-- /takenby -->

Not taken by any: proteins and spatial (their own engine, `CM`; their chapter items differ too, no `Infinity` for the
last chapter and a `data-grow` list) and drawlab (step 10's branch; its copies are the same code). airports takes them
since step 18 (its `AM` engine kept): `@chapters` with its `data-grow` list filled on a line of its own after it (the
`grow: []` each item gets), its last chapter's lines given a `dur` in its timeline so they go at the chapter's end as
they did; `@init -initKeys` and its own `/` key (since 7 December 2026 `@init` whole, `SEARCH_KEY`); `initGo`; `storyReturn`. Groups: `@chapters` (`e3_story`:
`chapterSections chapterItems`) and `@init` (`e7_app`: `initStart initKeys initPlay`), pinned in `test-groups.mjs`.

`storyReturn`'s declared hook (the modularity review's row 7, 17 December 2026): the object carries `info`, made once
with the object, `{ v: 1, chapters: () => CH, end: () => T_END, chapterEnds: () => CH.map(c => narrT(c.b)), camera: ()
=> GL.camera, building: () => !!(GL.jobPend === true || (typeof PRIME !== 'undefined' && PRIME.q.length)), inXR, stories,
inStory }` (the last three `XR.on`, `XR.stories`, `XR.inStory`), and `openStories(inStory)`, which opens the headset's
Stories screen as `HOST.putPlace` does (`xrHomeOK()`, else the story's own panel) and says whether it is open. Functions,
not values: `T_END` is a `let` and `building` changes every frame; nothing is made per read, since automatic quality
reads `building` once a frame. The shell reads a story only through them (`docs/agents/shell.md`, "What the shell reads
of a story"); `peek` stays for the tests, the bench, the developer modules and the console. The part reaches the 20
programs that take it with a shell release alone. A story with its own returned object carries the same lines;
`tools/packages/check.mjs` refuses one without them, but its shrink-only `INFO_TODO` (the twelve the shell's seam serves).

### The proof (7 December 2026)

- `node tools/engine/progdiff.mjs <dev bdc5572> cdk5 cellstress crowds dive endo exposome flock hello lbi micro mutation nmd
  ovary pass pet ppicell qubits robots soil topo tutorial zoom`: 0 lines for every one; the template built as a package
  against the same base: 0. Each moved story's set program (`build.mjs --sets`) is byte for byte the base's.
- `node tools/engine/all.mjs --check` (airports, proteins, spatial, drawlab, `home.js` and the studio byte for byte),
  `test-groups.mjs`, `hooks.mjs --check`, `pack.mjs --check`; in a copy with a release stamped: `check.mjs --load` on the
  template, pass and lbi, and the smoke blocks `engine` (every story put together by the page's `engine.js` is its build's
  whole program, hello and the template among them), `micro`, `pass` and `robots`.
- The helpers were moved and taken back: hoisting `smin` and `smax` out of the sets makes progdiff 2 to 10 lines a story
  (the same function, declared once at the top; run again on 7 December 2026 after the harnesses went, each set's own
  lines dropped and `//#use smin smax` in each story's `e1_head.js`: dive 5, endo 4, lbi 2, micro 5, nmd 4, ovary 5,
  pet 10, topo 5, zoom 5), and a page that loads set files with the kit alone, where a part is not, stops on a set that
  reads the shared `smin`: the own `harness.html` of lbi, micro, nmd, the ovary, pet, endo and topo did (deleted on 7
  December 2026); dive's and zoom's still do (their `build.mjs --harness` bundle, which dive's `test-dive.mjs` runs too:
  *smin is not defined*). `perp`'s copies use the set's own `v3`; the part reads `K.v3`.
  The copies stay; new ones are refused (the owner, 7 December 2026: "ok for the smin smax etc things as long as we use
  them from now on"): the build fails on a story's own `smin`, `smax` or `perp` beyond the count each story held that day
  (`HELPER_COPIES` and `helperCopies` in `story.mjs`).

### The clean-ups (framework, part 2, 7 December 2026)

The owner's "do all of these now" (7 December 2026): the clean-ups a proof covers, with nothing a user sees. Each is
`progdiff` 0 for all 26 stories against `dev` at ecd9497, both templates' programs (`texts()` on
`tools/packages/template` and `template-globe` with the defaults) 0 lines, every story's set program (`--sets`) the same
bytes or 0 normalised lines, and every story's part-reach record (below) keeps its program's fingerprint. The proofs the
record names were run too, on all 26 stories, against a copy of ecd9497 and a copy of the change, both with `VERSION`
networks-v321 and `tools/release.mjs` run (a 320 shell refuses stories that need 321): `xrsame.mjs` 0 values differ;
`panelsame.mjs` 0 differ but drawlab (not in its own list), whose pictures scene shows how long its page file took to
read, measured in real time, and differs base against base at the same 11 moments; `same.mjs` within what base against
base differs by itself (under 1% of pixels at a story moment, more in explore mode); `test-bake.mjs` and the smoke block
`engine` pass there.

- **The default head.** The nine stories whose `src/engine/e1_head.js` differed from `defaults/e1_head.js` only in
  comments (cellstress, crowds, dive, exposome, hello, ppicell, proteins, spatial, zoom) take the default ("Defaults").
- **drawlab names its groups**: `//#use @xr` (its `e5_xr.js`, then its own `xrSize`) and `//#use @panel`, where it wrote
  their lines out; `main.js` lost one blank line.
- **`audioInit~2`** (`tools/engine/e7_app.js`): the `audioInit` ten stories held the same (airports, cellstress, crowds,
  drawlab, exposome, hello, ppicell, proteins, spatial, zoom; drawlab's without two comments), which differs from
  `audioInit` by its recording's guard (`if (!hasNarration() && !ARR.url) return;`) and `if (AUD)` in the wrapped calls.
  A variant, not the guard in `audioInit` itself: the fifteen on `audioInit` would then change program. It reads the
  story's `hasNarration` (`NEEDS_DECL`; a story without it is refused, naming the part to take). dive keeps its own
  (`DAF`). The default `e7_app.js` takes it.
- **The one-line settings**: a line a story declares at column 0 of its own engine file, held byte for byte the same by
  many, is a part with the comment most of them carried; a story with another value keeps its own line (the way out as
  for every part), and the templates say how to give one's own:

  | Area | Part | The line | Taken by |
  | --- | --- | --- | --- |
  | `e2_scene` | `STRIP_FIT` | `const STRIP_FIT = 0.9;` | 17 stories and the default |
  | `e3_story` | `DEF_MORE` | `const DEF_MORE = {}, LIN = new Set(), LOG = new Set();` | 17 and both templates |
  | `e3_story` | `FIT` | `const FIT = {};` | 12 (not the tutorial: its `needs` stays 308) and both templates |
  | `e3_story` | `MORPH` | `const MORPH = {};` | 16 and both templates |
  | `e4_explore` | `CAM_ALIAS` | `const CAM_ALIAS = {};` | 8 and both templates |
  | `e4_explore` | `SCENE_SHORT` (a part before) | `const SCENE_SHORT = {};` | cellstress, crowds, drawlab, hello, ppicell and both templates, beside dive, the ovary, soil and topo |
  | `e6_panels` | `sigMainS` | `const sigMainS = () => '';` | 18 and the default |
  | `e6_panels` | `XR_HERE`, `XR_TITLE` | `const XR_HERE = KEY;`, `const XR_TITLE = (pkgMeta() \|\| {}).title \|\| KEY;` | 11 and 8, and the default |
  | `e6_panels` | `XR_STEP_LINES` | `const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';` | 20 and the default |
  | `e6_panels` | `FLOW_BOLD` | `const FLOW_BOLD = true;` | 21 and the default |
  | `e7_app` | `narrationFile`, `hasNarration` | `() => pkgUrl('audio/narration.mp3')`, whether the index lists it | the 11 on `audioInit~2` and dive, and the default |
  | `e7_app` | `frameLife` | `const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};` (nothing life size, low or on a floor) | 12 and the default |

  `tools/engine/hooks.mjs` lists the `e6_panels` ones as hooks (a story's own value is no NEW replacement).
- **`needs` 321.** The new parts are in `CLEAN_PARTS` (`tools/engine/story.mjs`), each floored at 321 in `PART_FLOOR`:
  every `story.json` but the tutorial's (308) and airports' (323, for `NETG`: "The drawing parts") says 321, and the template's floor test (`test-globe.mjs`) refuses 320. If
  the release is not 321, change the number in `CLEAN_PARTS`' line of `PART_FLOOR` and in the `story.json` files
  (`node tools/engine/all.mjs --check` names every story below it). The second round of one-line parts (`FIT`,
  `CAM_ALIAS`, `narrationFile`, `hasNarration`, `frameLife`, and `SCENE_SHORT`, an older part, for five more) raises no
  story's `needs` by itself: every story that takes one of them also takes a part of the first round (`audioInit~2`,
  `STRIP_FIT` ... `FLOW_BOLD`). A shell before 321 has none of these parts in its `engine.js`, so it cannot put the
  stories together: the change goes out only with the release whose `VERSION` is 321 (`node tools/release.mjs --check`
  fails until then, since `engine.js` changed), and every story is downloaded afresh once (its `main.js` changed too).
- **airports' and proteins' graph maths, one copy**: `bfs`, `bestPath`, `connectivity` and `mulberry` were the same text
  in both `sets/model.js` (69 lines); they are `packages/airports/src/sets/graph.js`, pasted where each `model.js` holds
  the line `//@@GRAPH@@` (airports' build and `test-globe.mjs`; proteins' build by `use('airports/graph')` and
  `test-proteins.mjs`; the pass story's build by `ORIGINALS`' `fill`): the functions stand where they stood in each
  program ("Taking another story's sets: uses"). Later the same day airports' own build pasted `sets/netk.js` there
  instead, the same maths on `NETG` and `MATHS` ("The drawing parts", "Who takes what"); `graph.js` stays proteins' and
  pass's, and `test-globe.mjs` runs both.

### Found repeated, not moved

The survey (normalised code, four lines or more alike in five stories or more, airports, proteins, spatial and drawlab
aside) found more, each a fragment of an object or a function with a story's lines between, so none is a block yet:
`const APP = { mode, t, playing, seek, togglePlay, enterExplore() {` (22 stories) and its explore start and `enterStory`
(19 to 20); the `collab: { ... }` lines of the returned object (18) and `dispose`'s scene traversal (15); the explore tabs'
listeners and `buildExplore`'s tabs (14 to 15); `exploreTargets`' head and end (6 to 10); the narration's
`const KEY` and `pkgUrl`, `pkgMeta` in `e1_head` (7); the older stories' `frame` (6: cdk5, flock, lbi, pass, robots,
tutorial). `rampAt` is step 10's (`MATHS`). Moved since (7 December 2026, "The clean-ups"): the narration's
`narrationFile`, `hasNarration` and `audioInit` (`audioInit~2`), `XR_HERE` and `XR_TITLE`; the heads that held `KEY`,
`pkgUrl` and `pkgMeta` take the default head.

The one-line declarations left (a story's own engine files, column 0, 7 December 2026), and why:

- `SETS = {}` (16 heads, the same): the head's frame for `//@@SETS@@`, the line before it; a part saves no line.
- `const API = {};` (12 `e4_explore.js`, the same, each under its own comment of what its sets know): a part `API` is
  `e3_story`'s already (micro and the ovary take it there); a second of that name in `e4_explore` would make
  `PART_FLOOR`, which goes by name, hold the first one's takers to 321 too, and moving the line to `e3_story` would move
  it in the program, which `progdiff` would show.
- `COLLAB_V = 1` (6 of 10): the story's shared-state version; the v rule reads it from the story's own text.
- Lines that differ per story, or the same in a few: `SET_ORDER` (24 texts in 26), `TABS`, `SCENES`, `X`, `NARROW`,
  `FRAME`, `QUICK`, `orbit`, `NARRATION_ENDS` (one each), `STEP` (18 texts in 20; `new Set()` in 3), `pickText` (10 in
  13; `p => ['', '']` in 4), `frameLife`'s other lines (4 texts in 6), the colour names `CYAN ...` (6 in 10), `ctlsOf` (6
  in 6); and the stories' own values of the parts above (`XR_TITLE` 17 stories, 17 texts; `XR_HERE` 15, 15; `DEF_MORE`
  9, 9; `sigMainS` 8, 7; `STRIP_FIT` 6, all `0`; `XR_STEP_LINES` 6, 2): a second common value would be a variant of the
  part (`STRIP_FIT~2`), for a line a story keeps short anyway.

## The set harness (slice P1-4, 6 December 2026)

Before it, 17 stories each carried a `src/harness.html` and `src/shot.mjs` of their own (cdk5, dive, endo, flock, lbi,
micro, mutation, nmd, ovary, pass, pet, qubits, robots, soil, topo, tutorial, zoom) and hello and the template none. Now one
harness draws one set (or several in one frame) of any built story by itself, from the story's own sources as its build
puts them together; nothing a story ships changes (`node tools/engine/all.mjs --check` byte for byte). Twelve stories'
own harnesses, proven at 0 px below, were deleted on 7 December 2026 (the owner's word: cdk5, endo, lbi, micro,
mutation, nmd, ovary, pet, qubits, robots, soil, topo; each story's `sweep.mjs` stays); dive's, flock's, pass's,
tutorial's and zoom's stay (their builds or tests use them, or the shared one differs). The author's guide is `tools/packages/AUTHORING.md`, section 10, "A set on its own".

### The set program (`tools/engine/story.mjs`)

- Every build ends with `build()` of `story.mjs`, so every build takes `--sets [file]`: it writes the story's *set
  program* (`setProgram(src, key, sets, engine)`) to the file, or to `packages/<key>/src/shots/set-program.js` (git
  ignores `packages/*/src/shots/`), and not `main.js`; the duplicate-name check runs first, as for every build. A build that
  reads its arguments itself passes `--sets` on (dive's `--out`, zoom's and dive's `--harness` are theirs); pass's writes
  its `gen/` (git-ignored) as on any build without `--check` or `--full`.
- The program, in order: the whole program's head exactly as the build pastes it (`headText`, shared with `texts()`:
  `e1_head` with its parts, the key and the kit, then the sets the build gives, so the story's other sets, pasted files and
  data are there as in `main.js`); then the parts of the engine files after the head that the sets name, in the whole
  program's order, each after a line `// (part <area> <name>)`; then the end, `return { SETS, K, peek: src => eval(src) };`
  and `});`. The program runs inside the story's own `HOST.register` function, strict, as in the story.
- Which parts (`setParts(files, sets)`): every part a story's engine files take (`//#use`, groups resolved) declares names
  (`groups.mjs` `topLevel`); a part goes in when the sets refer to a name it declares, and so do the parts such a part
  refers to, in turn. `refs(text)` reads a text's identifiers outside comments, strings, regular expressions and template
  text (their `${}` read), leaving out a property's name after a dot, an object's key before a colon, a method's name
  (getters, setters, `static` and `async` ones too) and the language's words; a use is the text's own where it lies inside
  the reach of a binding of its name, per scope: a const, let or class to the end of its block (in a for's head, the
  loop), a var or a function declaration to its function, a parameter (a function's, a method's, an arrow's, a catch's) to
  its body (an arrow's expression body to the expression's end), a pattern's names likewise, a default value read as a
  use, not bound. (Until the fix round it bound a name for the whole text: a name local in one place and free in another
  took no part, which left exposome's label without `cap`.) It is no parser: it may take a part a set names but never
  calls, declared and never run. On 6 December 2026: none for 14 stories; `GL` (and `XR`) for most others (airports' globe
  reads `GL` outside its model's own); crowds `buildMs`; micro `PRIME`, `compileLate`; ovary `compileLate`; exposome `f2`,
  `cap`; ppicell `LV MOLS molLoad molParse molMaterial molMesh`.
- `setList(sets)` (and `setNames`): the sets a story defines, each `SETS.<name> =` at the sets' own depth (another
  story's file pasted inside a function keeps its `SETS` to itself, as zoom's `REUSE`), in order, and whether a
  `SETS.<name>.prep =` gives it a load step; the build prints the names with the parts. `--sets --list` prints them one a
  line (`(prep)` after a set with a load step) and writes nothing; on 6 December 2026 the same list as the page's
  `Object.keys(SETS)` for 13 stories tried (hello, zoom, ppicell, dive, pass, exposome, pet, crowds, lbi, micro, qubits,
  soil, tutorial).
- Nothing else of the story's own engine text goes in. A set that reads a name the story's engine files declare
  themselves is not drawn (proteins' and spatial's cells `CM`, made in their own `e2_scene.js` from `GL.renderer` as the
  program loads): such a name belongs in a set file, or the story keeps its harness. airports did so on 7 December 2026:
  its `GLOBE` and `AM` moved from `e2_scene.js` into `sets/globe.js`, above `SETS.globe` (the story is the same: below).
  The build says so: `setProgram` returns `missing` (the names the sets, or the parts they take, read that the story's own
  engine files after the head declare at top level, `GL`, `XR`, `HOST` and `THREE` left out, which the page stands in for)
  and the build prints a `warning:` line naming each and its file (proteins and spatial `CM`; airports `AM` until 7
  December 2026; exposome six
  names of its explore mode, `APP`, `XB`, `XC` ..., which the sets read only there, so its sets draw). It returns `lazy` too:
  the sets call `buildMs` themselves (crowds), so a set builds in its `update` a slice a frame, and the build prints a
  `note:` line (give it time: `--sim`, `--anim`).

### The page (`tools/engine/harness.html`)

- Served from the app's folder (`<base href="../../">`, so a set's `pkgUrl` and data files resolve as in the app); it
  loads three.js through `tools/three/pick.js` (`three.min.js`, r187 since the flip; `?three=128` for
  `three-r128.min.js`) and `three-compat.js`, then the program (`packages/<key>/src/shots/set-program.js`, or `program=<address>`), runs its
  factory with the page's `HOST` and reads `SETS`, `K` and `peek`.
- The scene is the story harnesses' own: a renderer with `antialias`, pixel ratio 1, cleared to `0x040912`; a camera of
  32 degrees, 0.01 to 200 (`fov`, `near`, `far`); a hemisphere light (`0xdde8ff`, `0x1a2233`, 0.85) and a directional one
  (0.85) on the camera at (-0.5, 0.6, 1); the view `[az, el, dist, tx, ty, tz]` placed as they place it; the labels as
  HTML over the canvas, a label's text re-read every frame; the line of numbers bottom right (`info=0` hides it).
- Stand-ins for what a set reads of the engine and the shell: the program's own `GL` (its part, where the sets name it)
  and the page's are given `renderer`, `scene`, `camera`, `world` (the scene), `canvas` and `sets`; `XR` is off (`on:
  false`, `R` 0.36, `viewH` 1600, as zoom's); `K.renderer` (pass's engine gives its globe the renderer); `HOST.register`,
  `HOST.renderer` and `HOST.needBodies` (loads `ik.js` and `bodies.js` as `shared.js` does; `bodies=0` refuses: the
  tutorial's plain guide); nothing else of `HOST` (no `bench`, no `dev`).
- The build, in the engine's order: each set's `prep(25)` a frame at a time until it says done (the load's step; 60 s at
  most), then `SETS[k](K)`; `build=finish` (default) calls `finish()` at once, where the story harnesses call it;
  `build=slices` builds as the engine builds a hidden set, `early(30)` a frame, then `idle(dt, ms)` by turns with the page's
  budget `ms = clamp(dt * 125, 2, 8)` (`e2_scene.js` `buildMs`), until each says done, and counts the frames; `build=none`
  (or `nofinish=1`) leaves it to `update`.
- The params: each set's own (the first set's win where two name one), `<set>_a` 1 where the params do not give it, then
  `p=name:value,...` (numbers) and `params={json}` (any values). Until the page is ready the sets are given the params
  through a proxy that notes each name they read: a name asked that no set declares and none reads is refused then (an
  error, no picture: *zz: no param of ring, and it does not read it (its params: ...)*); one a set reads without declaring
  it is taken. `cam`: a view of any of the sets by name (the first set's first), or six numbers.
- The address is checked before anything is built: `t`, `fov` (above 0, below 180), `near` (above 0), `far` (beyond
  `near`), `sim` (0 or more), each `p=` value a number, `params` a JSON object, `see` `cam` or three numbers, `bg` six hex
  digits, `build` finish, slices or none; a set the story does not have, and (once the sets are made) a view none of them
  names, stop the page with one error in words, *did you mean* where a name is a letter or two off or the start of one
  (`crowds crowd`: *did you mean crowds?*). A frame that throws (a label's text, an `update`) ends the page with its
  error, ready, so a script never waits out its time.
- A frame, as the engine's: `K.U.uTime` the time, `K.U.uPx` half the drawing buffer's height, the camera placed and its
  matrix updated, each set faded (`setAlpha`) and updated where it shows (the first always, as the story harnesses), then
  drawn. The time stands still and `update` is given `dt` 0 unless `anim=1`, so one address gives one picture, a live
  simulation's too; `sim=<s>` runs the sets s seconds first in steps of 1/60 s, the time going on (as the robots'
  harness); `see=cam` or `x,y,z` tells a live set's `see(head, hands)` where the viewer is, every frame (flock, robots, the
  fish); `call=<code>` runs once before the first frame with `set`, `sets`, `S`, `K`, `peek`. The page is ready
  (`window.__ready`) after its third frame and three more once a shell load the set asked for (`needBodies`) has come.
- The page notes (`window.__notes`, printed as `note:`) when the draws, triangles, points or lines still change from the
  second frame to the third with the time standing still: a set that builds in its `update` over frames shows only part of
  itself. (crowds builds 2 ms a frame and shows nothing for many frames, unchanged: the build's `note:` above says it.)
- For tests: `window.__stats` (key, sets, build, build ms and frames, draws, triangles, points, lines, frame ms, t, each
  set's params and view names), `__errors`, `__notes`, `__list` (no `set=`: the story's sets), `__pixels()` (one more frame drawn and
  its pixels read: `{ w, h, data }`, RGBA in base64, rows from the bottom), `__program`, `__gl` (renderer, scene, camera, S).

### The tool (`tools/engine/shot.mjs`)

`node tools/engine/shot.mjs <key> <set>[,<set>...] [--t s,s] [--cam view] [--params json] [--p name:value,...]
[--size WxH] [--out file.png] [--build finish|slices|none] [--fov --near --far] [--sim s] [--anim s] [--see cam]
[--call code] [--no-labels] [--no-info] [--bg rrggbb] [--no-build] [--port n] [--sweep param:from:to:n] [--film] [--cols n]
[--ar] [--room rrggbb] [--lens aperture] [--unlit] [--jobs n]`, or `<key> --list` (the build's
`--sets --list`: no program written, no browser). `--t` and `--cam` may come again (`--cam top --cam low`), a `--cam` may
hold several split by `|` (quoted: the shell reads a bare `|` as a pipe). It refuses, before building, a switch it does
not know, a switch without its value, a word more than the key and the sets (`--cam top low`), and the numbers and values
the page checks (above). It runs the story's build with `--sets` (unless `--no-build`) and prints its `wrote`,
`warning:` and `note:` lines, serves the app's folder (`tools/lib/serve.mjs`, a free port), opens the page in headless
Chromium with software graphics (SwiftShader, the smoke test's switches; `PLAYWRIGHT_MODULE`, `CHROMIUM_PATH`) at 640 x
400 by default, once a picture (every time at every view), and writes `packages/<key>/src/shots/<set>.png` (several sets
`<a>+<b>.png`; `-1`, `-2` ... for several pictures; every run writes the same file again) or `--out`. `--anim s` takes the
picture s seconds after the page is ready, the time running on from `--t`: not the same picture each run. It prints each
picture's file and numbers, the page's notes and errors; exit 1 on an error. Output into a pipe that closes (`| head`)
ends it quietly.

Since 26 December 2026 it also does what the film stories' own `look.mjs` did. `--p` may come again (a picture each), `--sweep
param:from:to:n` runs a param through (`t`, the story's time), and more than one picture also makes a contact sheet,
`<name>-sheet.jpg` (`--cols`). `--film` says how much each picture differs from the last and marks the leaps. A story on the
film layer is drawn in its own light (`FX.demo`), over a drawn room with `--ar` (`--room` its colour), through the page's lens with
`--lens`; `--unlit` leaves the light out. The built story as a whole, from the page or the headset's seat: `tools/story/`.

### The proof (6 December 2026)

Software graphics draw the same pixels for the same program, scene and size, so the pictures were compared exactly.
- hello's ring (hello has no harness): the story itself (`index.html#hello&t=<T>`, its `main.js` put together by
  `engine.js`), its own ring set taken at the story's params and time (`storyState(storyT(APP.t))`) and drawn through the
  harness's camera and lights in the story's own renderer, read back at once; against the harness at those params and
  time (`__pixels()`): 0 pixels differ at t = 10, 30, 60, 80, each from the views `default` and `top` (the rewiring at
  0, 0.57 and 1).
- soil (against `packages/soil/src/harness.html`, deleted since, 7 December 2026; screenshots with the labels): `field`
  (`p=field_date:2,field_chl:1&cam=low`), `field` with `net` (`with=net`; here `set=field,net`) and `soil`: 0 pixels.
  The line of numbers bottom right (`#info`) was hidden in both pages before each screenshot (`visibility: hidden`, by
  the comparing script): the two pages write it differently (soil's own its numbers, this one the key, the sets and
  `t=`), so with it shown about 480 pixels differ, all inside that line's box (476 for `field` at the low view; the
  review's run with soil's own `shot.mjs`, 492, x 69 to 603, y 381 to 394). The same for every screenshot comparison below;
  hello's was read from the canvas (`__pixels()`), which holds no HTML.
- Run again after the review's fix round (6 December 2026: the scoped `refs`, the checks, the params' proxy): hello's ring
  0 pixels at the eight times and views, soil's three 0, micro's `slide` (`p=slide_tiles:1,slide_feat:1`) and `hier` 0.
- Every story with a harness of its own, its sets at their defaults (`t=3`, the camera of that harness); the twelve at
  0 px (pass's globe and cell aside) had their own harness and `shot.mjs` deleted on 7 December 2026:

| Story | Sets compared | Result | Why |
| --- | --- | --- | --- |
| cdk5 | net, core | 0 px | |
| endo | net, tree | 0 px | |
| lbi | atp, web | 0 px | |
| micro | hier, slide (tiles, features) | 0 px | `build=slices` gives hier's same picture too |
| mutation | rule, tree | 0 px | |
| nmd | tower, motor | 0 px | |
| ovary | organ, section | 0 px | `build=slices`: organ's same picture in 6 frames |
| pass | globe, cell | 0 px | `far=3000`; the globe matched once the kit had the renderer (`K.renderer`, as pass's engine) |
| pass | fish | differs | a live simulation; its harness steps it by the frames' wall-clock time and differs from itself (14,552 px run to run) |
| pet | scan, liver | 0 px | |
| qubits | cube, pairs | 0 px | |
| robots | robots; robots with `sim=4` in the box room | 0 px | `fov=50&near=0.03&far=3000&see=cam`, the room through `call=set.setRoom(...)` |
| soil | field, field + net, soil | 0 px | |
| topo | tower, map | 0 px | |
| flock | flock | differs | a live simulation; its harness steps it by wall-clock time and differs from itself (115 px); the shared harness repeats itself exactly |
| tutorial | guide at 60 s (`fov=58`, bodies loaded) | 23 px | the guide's own clock (`LC.t`: its gems and nodes turn) adds up the frames' `dt`, which its harness gives and this one does not |
| zoom | cell, earth, nucleus | 0, 0, 0 px drawn; with the labels 1 and 4 px of 1/255 | `far=400`; the scene is the same, the few pixels are at a label's edge in the HTML over it |
| dive | (not compared) | | the dive's sets have no params or views of their own and draw nothing alone: its chain (`diveSetup`, `diveBuild`, `diveApply` at a zoom) places, scales and shows them, which its own harness does |

Stories without a harness, drawn without an error: hello, cellstress (cell), exposome (cloud, ppi: its `prep` reads the
data files), ppicell (cell; walls and lens after the cell), crowds (its crowd builds in `update` over many frames: 3
frames show its frame only; `--sim 5` shows it, 99,836 points). Not drawn: proteins, spatial (`CM`, above).

airports (7 December 2026, the pilot): its globe set's `GLOBE` and `AM` moved from `engine/e2_scene.js` into
`sets/globe.js`, so the set program has them, and `node tools/engine/shot.mjs airports globe` draws it with no error and
no `warning:` from the build: at its defaults (4 draws, 44,033 triangles, 3,214 points), with the routes
(`--p globe_nodes:1,globe_routes:1`: 98,157 lines), coloured by community (`globe_wcomm:1`), the pillars by routes
(`globe_degh:1,globe_wdeg:1`: 82,601 triangles) and the central airports closed (`globe_tgt:4,globe_wbtw:1`). What the
story draws is unchanged (the same declarations, moved; "The narration as data", "The proof": the page at ten moments 0
pixels, `same --keys airports` 0.00%); `packages/airports/src/test-globe.mjs` passes.

## The drawing parts (slice P1-6, step 10, 7 December 2026)

Engine parts a story takes with `//#use` (opt-in: drawlab, and since 7 December 2026 airports, "Who takes what" below; `tools/packages/DRAWING.md`,
"Shared drawing parts", has what each draws and where its numbers come from; `tools/packages/AUTHORING.md`, section 3,
how an author uses them). The full argument lists are in the comment above each part; this is the shape. Every part
reads story globals only with `typeof` (`GL`, `XR`, `DRAW`, `K`, `labelPaint` ...), so the studio could take it too,
makes nothing new in a frame, and never calls `getWorld*` on a camera (it reads `camera.matrixWorld`).

Who takes them (`takenby.mjs`; the studio takes `NETK`, `NETD`, `DRAW` and `LABELD` through `tools/studio/taken.txt`,
for its Data network):

<!-- takenby: list e1_head:MATHS,SLICE,NETK e2_scene:molCoarse,BALLD,MOLC,LABELD,DRAW,NETD (tools/engine/takenby.mjs) -->

| Area | Parts | Taken by |
| --- | --- | --- |
| `e1_head` | `MATHS` | airports, drawlab |
| `e1_head` | `SLICE` | drawlab |
| `e1_head` | `NETK` | `@netview-data` (exhubs, starter-net; the network template) |
| `e2_scene` | `molCoarse` | `@prot` (starter-protein, starter-zoom; the protein template, the zoom template), drawlab |
| `e2_scene` | `BALLD` | `@cell` (starter-cell, starter-zoom; the cell template, the zoom template), `@prot` (starter-protein; the protein template), drawlab |
| `e2_scene` | `MOLC` | `@prot` (starter-protein, starter-zoom; the protein template, the zoom template), drawlab |
| `e2_scene` | `LABELD` | `@netview` (exhubs, starter-net; the network template), drawlab |
| `e2_scene` | `DRAW`, `NETD` | `@netview` (exhubs, starter-net; the network template) |

<!-- /takenby -->

**Where.** `MATHS` and `SLICE` are in `e1_head.js`, after `d_smooth_clamp`: the sets are pasted inside e1_head
(`//@@SETS@@`), before e2_scene's parts are declared, and a set file that makes its tables as it loads calls them there
(a `const` of e2_scene would not exist yet). `molCoarse`, `BALLD`, `MOLC` and `LABELD` are in `e2_scene.js` (after the
molecule parts; `LABELD` before `DRAW`). `MOLC` needs `BALLD`, `MOLS`, `molParse`, `molMaterial` and `molCoarse`.

**Budgets.** `BALLD`, `MOLC` and `LABELD` each keep a `DEF` of their numbers and fill them into `DRAW` where `DRAW` has
none (so a story sets its own first); `make(..., { budget })` overrides any field for one object; `over()` returns what
is past the budget as text (empty when nothing is). Nothing refuses a count, except `MOLC`'s levels, which take no more
molecules (and no more triangles past `molTris`) than their numbers and raise their thresholds instead.

| Part | Call | Returns |
| --- | --- | --- |
| `MATHS` | an object of functions | `GA`, `rng(seed)` (the kit's mulberry32), `hash(a, b, c)`, `hashSin(a, b, kx, ky)`, `shuffle(a, r)`, `sphere(i, n, out)`, `spherePts(n, rad, out)`, `disc(i, n, out)`, `ball(i, n, out)`, `quat(r, out)` (Shoemake), `smooth`, `smoother`, `ease.{in,out,inOut}`, `rampAt(t0, t1, f)`, `mix3(a, b, t, out)`, `ramp(stops, t, out)`, `hsl(h, s, l, out)`: each the same numbers as the copies it replaces |
| `SLICE` | `SLICE.job(pieces, { idleMs 3, showMs 4, done })`; a piece is `f(ms) -> true when done`, a generator (or `{ gen, done(v) }`), or `{ n, each(i), every 256 }` | `{ step(ms), idle(dt, ms), show(dt), finish(), early(ms), done(), progress(), late(), hook(set) }`; `finish()` gives the same result as any number of slices; `late()` counts steps that ran past their time by half again (`SLICE.warn` logs the first) |
| `molCoarse` | `molCoarse(m, k)` (a loaded MOLS model) | `[[x, y, z, r], ...]` in angstroms about the model's middle: the file's `coarse` list, else fitted once (k-means, 6 to 25 balls) and kept on the model |
| `BALLD` | `BALLD.make({ n, count, way: 'imp' \| 'ico20' \| 'ico80', ball, col, color, set, renderer, budget, name, order })` | `{ group, ball, col, set(i, x, y, z, r), color(i, r, g, b), show(i, a), moved(first, count), tinted(first, count, later), send(win), waiting(), count(k), way(w), pick(origin, dir) -> { i, t }, stats(), over(near), objects(), dispose() }`; the colour's alpha byte shows (255), hides (0) or dithers a fade; `later` spans go to the card a window a frame through `send` |
| `MOLC` | `MOLC.make(set, { kinds: [{ name, c, balls }], n, kind, pos, quat, scale, px [110, 14], level, fade 0.3, slice 2048, moveMs 2, send 16384, budget, renderer })` | `{ group, prep(ms), update(now, camera), settle(camera), count(k), moved(first, count), level(i), stats(), over(), bytes(i), balls, meshes(), dispose() }`; far through one `BALLD`, middle and near one instanced draw a kind with `molMaterial`'s own program (no `discard`), and a second, the dithered copy (`renderOrder` 1), only while some of that kind fade (`meshes()` gives both: `...:mid` and `...:mid:fade`, `:near` likewise; since job `20261207-053757-7fas`, `tools/packages/DRAWING.md`, "MOLC's middle level and the discard"); `settle` at every jump or seek (the levels otherwise depend on what was played), and a settled crowd stays as it is while the eye is still (a full level's threshold rises only while it turns a molecule away: 20 December 2026, it rose at rest and the fades, timed by the clock, left the levels where the frames' pace put them; where `molTris` cuts a level too: the settle keeps nothing past the cut under the line the sweep keeps that level above, a molecule turned away for triangles the near copies alone fill counts for no rise, and the near's threshold falls back only while its own copies hold under 0.8 of `molTris`); the far balls' fade bytes `send` balls a frame, round the array, a surface fading against them showing the rest of what the card holds (late, never holed); `bytes(i)` for tests |
| `LABELD` | `LABELD.make({ n, h 0.05, near 0, page [2048, 2048], order 10, depthTest false, renderer, set, budget, name, showMs 4, mipEvery 8 })` | `{ group, add(pic, x, y, z, a, w, mx) -> i (mx: its most width, a wider picture scaled down to it), text(i, pic), move(i, x, y, z), alpha(i, a), height(h), sort(camera, step), prep(ms), idle(dt, ms), show(dt), finish(), pending(), count(), stats(), over(), objects(), dispose() }`; also `LABELD.paint(cv, words)`, `LABELD.DEF` |
| `DRAW` | the budget object (step 3) | the fields above plus `points`, `pictures`, `links`, `linksMax`, `sel`, `draws` |

**LABELD's pages.** A page is a `DataTexture` made empty on the card (no pixels sent), with its mip levels, in a slice
of its own once a label needs it (no place let go wide enough for its picture, no room left on the current page);
each label is painted on its own canvas and sent alone (`copyTextureToTexture` in r187's argument order, its own rectangle, about 60 KB for a few
words, x a multiple of 16), a slice at a time within the build budget; the pages' mip levels are made on the card once
every `mipEvery` (8) slices and when nothing waits, and a label painted into a new place stays hidden until then. One
draw a page with a label on show (a page with none on show is hidden). `text(i, pic)` paints a label again in its own
place when it fits, else in another: the place it leaves is let go and taken by the next picture it fits (`add`'s `w`
keeps a place wide enough for words that change). A canvas higher than 64 px or wider than the page is scaled down. A
lost context, restored: every label painted and sent again, seen at the part's next draw, `prep` or `sort` by three.js's
renderer properties made afresh (no listener on the shared canvas, which the shell never takes off). `sort(camera)`
orders each page's labels farthest first (when the eye has moved more than a label's height, or a label was placed,
moved or let go since; an insertion sort in place). `dispose()` frees the pages: the set's own `dispose` calls it.

**NETD's look** (NA, 8 December 2026; NETD itself is `tools/nets/SPEC.md`'s, "NETD", "The look"). `net.look({ node,
nodeB, pics, linkW, linkA, names })` sets node size and brightness, picture size, link thickness (pixels) and strength
and the label batch's size in place: uniforms and materials only, nothing made again, the pick radius, the near query and
the names' anchor following the node size (the pick's ball no larger than the chip's largest point drawn near the eye);
`net.size(i)` is a node's diameter as drawn. Past 1 pixel the drawn links are one instanced draw of bands facing the eye
(`THICK_V`), made the first time (their program compiled ahead by `prep`), their ends written only when the links are
chosen again, freed back at 1 pixel. Only the studio takes NETD (its Data network's record fields `nodeK` ... `nameK`,
`docs/agents/studio.md`); `engine.js` packs it, so a change to it is a shell change.

**Tests.** `node tools/engine/test-draw.mjs` (`--no-browser`; `--pics <dir>` saves its pictures): MATHS against the copies
it replaces, SLICE's slices against `finish()`, molCoarse against the `.mol` lists `tools/mol/build.py` wrote, then in a
page BALLD, MOLC and LABELD (draws, budgets, levels and the cross-fade, a seek, a pick, uploads in slices, no whole page
sent, LABELD's pixels against the sprites it replaces: under 10 % of pixels differ by more than 16 far off, where the
page's mip levels average differently from a sprite's own, under 1 % close: a smoke guard set from the first measurement,
not a proof of the look, which a picture by eye checks), and the fix round's checks (a forced level, a kind with no
surface, a threshold of 0, a fade turned round, moved() in slices, colour spans a window a frame, LABELD's page slice,
hidden until its levels, places let go and taken again, a large canvas, sort, SLICE's late count), and the second
look's (3,000 molecules jumped into and out of, far bytes sent 4,096 balls a frame: the card's bytes followed from each
update's range, no hole in any frame; moved() then count(); BALLD's send with spans every frame on both sides and one
longer than the window; no page made before it is needed; a still eye sorting after a move; a reused place against a
place of its own, pixel for pixel; a context lost and restored), and `MOLC`'s render state pinned (7 December 2026: at rest
every draw is `molInstanced`'s very program with the same state, the dithered copies empty and hidden; while molecules
fade the dithered copies hold exactly the surfaces under 255 and draw after the whole ones; none once nothing fades).
drawlab's own
`src/test-lab.mjs` runs its sets through the parts.

**Hidden balls** (plan row HB, 9 December 2026). `node tools/engine/hidden.mjs [--crowds crowds,ppicell,protein] [--n
100000,1000000] [--trials a,b,c] [--pics <dir>]` counts how many of a crowd's balls are hidden behind others, headless:
`tools/engine/hidden.html` builds the protein crowds bed (`CROWDS.build`), ppicell's crowd (`CROWD.pack`) and the protein
starter's (`tools/engine/protk.mjs`) with their own code and draws each ball's number into an id picture with the stories'
impostor depth (true depth per pixel, or flat at the front), from outside, at the edge and inside; float counters give the
fragments drawn, those that pass the depth test in draw order and, by a model, those the GPU shades. Its cuts (switches of
the tool, nothing in a shared part): `a` the balls no outside view reaches left out, `b` near balls flat (`b1`) or as
80-triangle meshes (`b2`) so early depth rejection works, `c` a depth pyramid (last pose's visible balls drawn first, or a
pre-pass of every ball flat at its middle) and each ball tested against it; each with the pixels that differ and before and
after pictures.

### Who takes what

- drawlab: `MATHS`, `SLICE` (its head), `molCoarse`, `BALLD`, `MOLC`, `LABELD` (its `e2_scene.js`): every part, the bench
  that measured them.
- airports (the framework's pilot, part 2, 7 December 2026; the owner: "do as much of it now but only change it for the
  airports story for now", "Yes, with a headset check"): `MATHS` and `NETG` (the network kit's graph maths, below) in its own
  `engine/e1_head.js` (the default head and that line). Its graph maths, `bfs`, `bestPath`, `connectivity` and `mulberry`,
  are `sets/netk.js`, a few lines over `NETG.reach`, `NETG.best` (weight `Math.log(degree)`), `NETG.joined` and
  `MATHS.rng`, on `NETG.csr` of its routes in their order (each row in `NET.adj`'s order, so ties go as before); its build pastes that file in place of `sets/model.js`'s
  line `//@@GRAPH@@`. The story's own copies, `sets/graph.js`, stay for the two that paste them with `model.js`: the
  protein story (`use('airports/graph')`) and the pass story (`ORIGINALS`' `fill`), whose programs are the same
  (`progdiff` 0 lines, and the exposome's); `model.js` is not changed, so what pass pastes is as it was (its own copies of
  `smooth`, `clamp`, `$`, `fmt`, `esc`, `css`, `D2R` and its shuffle in `permutation` stay: they are that original's,
  pasted inside a function of its own). Not taken, and why: `LABELD` (airports shows at most 6 labels at once in the
  story, the shortest path's airports, and in explore mode the eight hubs, a path's airports and the pick, about 14 for a
  path of five flights and past 20 only for the longest paths: within the 20 sprites `DRAWING.md` finds a Quest 3 draws
  alike; and its labels are the shared headset label parts every story keeps the same:
  sprites on top, signs in the scene for the Labels setting's *fixed*, the pointer's tip, which a batch on top does not
  draw); `SLICE` (airports has no build slices: its globe is built in one load step, about 95 ms here, the routes' buffers
  sent in the load by the set's `prime`); `BALLD` and `MOLC` (no balls or molecules: its airports are points, its pillars
  one instanced draw, its paths' stops part of each path's tube).
- `NETG` (the pilot's fix round, 7 December 2026): the graph maths, `csr`, `degree`, `bfs`, `reach`, `path`, `best`,
  `components` and `joined`, a part of their own (about 7 KB of program) since the review found airports took the whole
  of `NETK` (about 53 KB: tables, packs, picture pages, the pick grid) for four of them, its program 63 KB larger. `NETK`
  is built on it and hands each on under the same name (`NETK.csr` is `NETG.csr`), so its callers are unchanged, but
  whatever takes `NETK` takes `NETG` before it: `//#use NETG NETK` (the studio, `tools/studio/taken.txt`;
  `tools/nets/netk.mjs` runs both parts' text), and a story's build refuses `NETK` without `NETG` before it (`NEEDS_DECL`
  and `PART_BEFORE`, `tools/engine/story.mjs`). `reach`, `best`, `joined` and the `skip` in `bfs` and `components` are new
  for airports (`tools/nets/SPEC.md`, "NETG"), so `PART_FLOOR` holds `NETG` and `NETK` at 323 (shells 321 and 322 went
  out without them): a story taking either needs that shell, and airports' `story.json` says `"needs": 323`. airports'
  whole program grew by about 12 KB (915,518 characters at v322 to 927,694 at v323, as its build gives them with
  `--check`, comments counted: `MATHS` and `NETG` in,
  `graph.js`'s 67 lines out; 978,365 with all of `NETK`), which compiles in 6.2 ms in headless Chromium against 6.0 ms
  before (7.2 ms with all of `NETK`), best of 15.

The proof (7 December 2026): `node packages/airports/src/test-globe.mjs` runs `model.js` twice in Node, with `netk.js`
and with `graph.js`, on the real network: `NETG.csr`'s rows equal `NET.adj`; `mulberry` the copy's numbers (10,000 of
each of 12 seeds) and `permutation`'s shuffles; `connectivity`'s three numbers exactly the same under 206 closures (none,
the story's, explore's whole curve, 20 at random); on 30 small networks with routes repeated and loops (which the real
one lacks), `connectivity`, `bfs` and `bestPath` the same in 126,210 calls; `bfs` from every airport with none and three closures (12,856
searches: distances, order, reach); `bestPath` for 9,652 pairs (from every airport to two others, every third under each
of the three closures, the story's pairs): every path and count the same, 6,884 of them with several shortest paths and
77 of those with a step chosen between neighbours as heavy (the row order decides). `tools/nets/test.mjs` tests the new
functions against brute force. `progdiff`: pass, the exposome and proteins 0 lines; airports `MATHS` and `NETK` in,
`graph.js` out (`NETG` in place of `NETK` since the fix round). The globe set drawn by `shot.mjs` with five sets of params, before and after: the same PNG bytes and the
same draws, triangles, points and lines. The whole story in headless Chromium, before and after in scratch copies stamped
release 321 (with `NETK`, and again with `NETG` in the fix round; the floor and airports' `needs` were raised to 323
afterwards, since 321 and 322 had gone out without `NETG`): at 22 story times every picture the same (but 3 pixels of one, by a shade) and the
renderer's draws, triangles, points and lines and the panel's text the same; in 11 explore states (an airport, two paths,
three closures, a path with closures, a closed airport, the hubs, a community alone) the same draws, triangles, points,
lines, pane text and camera, and the canvas the same pixel for pixel once explore's eases are run to their end; the page's
labels may settle a pixel or two apart, as they do between two pages of the same copy (their places are worked out frame
by frame from where they were). `same.mjs` on airports, pass, the exposome and proteins differs no more than the before
copy against itself; the smoke block `airports` and `check.mjs packages/airports --load` pass there (and in the fix
round the blocks `studio datanet` and `studio dnetconv`, `tools/nets/test.mjs`, 101 of 101, and `test-convert.mjs`, 60
of 60, for the studio's `NETK` on `NETG`). The cost: `connectivity` under the Closures curve's 186 closure sets, each way
in a fresh page of headless Chromium, about 29 ms the first time and 23 ms warm with `NETG.joined` (a search of its own
over bytes), against 34 to 41 and 27 ms with the story's own union of parts, and 32 to 70 and 27 ms with the first
`NETK.joined` (through `components()`, which the fix round dropped; a union of parts over the rows, 31 ms in Node, or over
the links' ends came out slower); in Node 29 and 22 ms against 32 and 21. In Node, `bfs` from 500 airports 37 against 44
ms, `bestPath` for 500 pairs 357 against 309 ms (the copies against the shared part). The curve is worked out once, the
first time the Closures tab shows.

## Panes and state described once (slice P1-7, step 13, 7 December 2026)

The owner's word (6 December 2026, "yes to all" on `docs/details-to-agree-2026-12-06.md`, section 1): a story's author
writes, in `e4_explore.js`, the scenes, the controls, *the state described once (`XDEF`) and the panes described once
(`PANES`)*; a pane described once keeps two wordings (the page's and the headset's may differ) and has a custom row as its
escape; every part is opt-in by `//#use` and replaced by declaring the same name (`-name` on a group's line); *the shared
state keeps the package rule: a story changes its state's shape only together with its own `v`*, and the build fails
otherwise. Before it, each story wrote every pane twice by hand (98 `render*` panes and 97 `draw*Pane` twins), listed what
they show in `sigMainX` by hand, and wrote `collabState` and `collabApply` itself (`docs/seven-questions-2026-12-06.md`,
section 1). Moved: hello and soil (soil over qubits: its panes needed three custom rows, qubits' seven, a table, a gate
grid, two side-by-side flows and its own slider among them), and the template. No other story changed; `FORMAT` and
`shared.js` are untouched, and each moved story's `collab.state()` JSON is the same, byte for byte.

### PANES

`const PANES = { <tab>: [rows] }` in `e4_explore.js`, a tab's rows a list or a function giving one (so its words and rows
follow the state: soil computes `fieldInfo()` once a pane). From it `renderPane(tab)` writes `#pane-<tab>` on the page and
`drawPane(tab, ctx, P, x, y, W, bottom)` draws the headset's twin; `renderPanes()` does every tab PANES names, and the
part `drawTabPane` draws `X.tab`'s. A row is drawn on both sides unless it says `only: 'page'` or `only: 'xr'`, and only
while its `when()` (if any) is true. Its words (`sub`, `head`, `title`, `note`, a chip's `label`) are a string, a function
giving one, or `{ page, xr }` of those. (F4) A row `{ field: '<name>' }` or `{ toggle: '<name>' }` is first made the row
of that field's control in `XDEF` (`paneRows~2`, "Each control described once": a `num` row or a toggle's chips row). A
row's kind is the first it gives, in this order: `search` (step 15, "Search"),
`ends`, `chips` or `ctl`, `list`, `seg`, `stats`, `big`, `plot`, `num`, `sub`, `title`, `note`, a custom row (`html`,
`draw`); the rest of those keys are not read (`ends`, `list`, `seg`, `big` and `plot`: 7 December 2026, airports on the
template, `ROW_FLOOR` 320). Its `head`, where it
gives one, comes first whatever the kind (the page writes it straight before the row, the headset draws it above), and
a row of a `head` alone is a heading.

| Row | Page | Headset (each number a row may give: `px`, `h`, `lh`, `lines`, `weight`, `gap`) |
| --- | --- | --- |
| `sub` | `<p class="sub">` | `textBlock` 23 px, line 32, muted, 400, 3 lines; gap 12 |
| `head` alone | `<p class="grp-h">` | `head()` (22 px, muted, 34 high); gap 0 |
| `head` on any other row | `p.grp-h` straight before the row's own HTML | `head()` above it, the row's own gap after |
| `title` (`col`) | `<h3>` (its colour through `inkCol`) | `textBlock` 26 px, line 34, ink or `col`, 700, 1 line; gap 4 |
| `chips` | one `div.chips` a line | one `flow` (px 22, h 50), the lines flowed on; gap 14 |
| `ctl: [scene, key]` | as chips | as chips |
| `stats` (rows or a function; `kw`) | `statsHtml` | `stats(rows, kw)`; gap 10 |
| `num: key` | a `NUM` slider: its heading with the value, then the range | `numRow` (88); gap 0 |
| `field: name` (F4) | its field's control: as `num` where `XDEF` gives it `num`, as `toggle` where `toggle`; neither: left out (the build refuses it) | the same |
| `toggle: name` (F4) | a chips row of one button, `<its words>: on` or `off`, lit while on, `data-act="toggle" data-v="<name>"` (the chips path's writing of the id `toggle:<name>`); a press turns the field over (`xToggle`). No drawing of its own: `ctlRow` makes it that chips row before `renderPane` sees it | as chips: one `flow` button, `toggle:<name>`, the headset's words (made a chips row before `drawPane` sees it) |
| `note` (`room` 60, `lines` 4) | `<p class="note">` | `textBlock` 21 px, line 29, faint, as many lines as fit up to `lines`, only where `room` is left; gap 0 |
| custom `{ html(), draw(ctx, P, x, y, W, bottom), acts }` | `html()` | `draw(...)`, which gives back its height; gap 0 |
| `search` (words, `label`; step 15) | `searchBox` written once and kept, its suggestions (`attachSuggest`) | `searchField` (66 high); 90 under it; the keyboard in place of the pane while open |
| `list` (items or a function of the side; `look` `rank`, `legend` or `hops`; `max`, `more(n)`, `col`) | `listHtml`: `ol.rank`, `ul.legend.comm` (a row with an `act` a `role="button"` li, `aria-pressed` its `on`) or `ol.hops <col>`; `p.caption` with `more(n)` | `drawList`: rows `h` 52 (legend 72), as many as fit up to `max`, each a region with an `act`; then the `more` line; gap 10 |
| `seg` (its label, `items`; `num`, `cls`, `same`) | `segHtml`: `div.grp` with a `span` and `div.seg` of buttons (the bar's look); with `num` a range in `div.grp[data-keep="num:<key>"]`, kept while dragged | `drawSeg`: the label, then buttons 56 high (each its words' width + 44, or `w`); `same: true` on the line before; a `num` seg is drawn only on the page; gap 18 |
| `big` (words, `col`) | `div.result <col>` | `vfont(px 64, 700)` in `VC[col]`, `h` 80 |
| `plot` (a function giving `{ xs, max, lines: [[ys, colour]], mark, base }` or null; `keys`, `tail`, `label`) | `plotHtml`: `svg.curve` 300 x 150, then `p.caption` | `drawPlot`: `h` 150, the lines 3 px, `mark` dashed; the keys a line under it |
| `ends` (`[{ id, label, value(), pick(i, text), on(), show(), hint, act }]`) | `endsHtml`: `div.row[data-keep="ends"]` of `div.field`s, each input typed in with `attachSuggest` (a pick sets the field and calls `pick`), kept, written again from `value()` unless typed in | `drawEnds`: buttons 98 high side by side (`end:<id>`), the label (with `hint` while `on()`) and `show()` or `value()`; 116 |

- A tab named `bar` that has no `#pane-bar` is written into the page's `#viewctl` (its clicks: `paneClick` on
  `#viewctl` too) and drawn as the headset's explore footer by `drawFootX~2` (`drawPane('bar', ...)`), its signature
  `sigFootX` (each `seg` row's words and which item is on). airports' Color, Pillars and Route lines.
- `stats` rows may give a fourth value, a swatch's colour (`statsHtml~2`, `stats~3`: the value and its note wrapped to
  two lines each; airports' community).

- A chip item: `{ id, label, on, col, ink, icon, act, attrs, html }`. On the page its attributes are `attrs`, else, with an
  `act`, `data-act` and `data-v` from its `id` (`'mod:3'`: `data-act="mod" data-v="3"`; `'clear'`: `data-act="clear"`),
  else `disabled`; its text is `html`, else its label escaped. The parts escape what they write into an attribute (the
  `id`'s parts, a `ctl` row's scene, key and value: `esc`), and `paneKey` reads attributes back decoded, as the clicked
  button's `dataset` gives them, so an id or a value built from data (with `&`, `<`, `>` or `"` in it) finds its act; an
  `attrs` a story writes itself is the story's to escape, each value in double quotes. In the headset it is a `flow` item
  (`act` its `fn`; its `id` as given, nothing escaped). A list of lists gives lines: each its own `div.chips` on the page,
  one flow in the headset (hello's two people and its two buttons; soil's wheat and regime).
- A `ctl` row's chips are the set's control's options (or the row's own `opts: [[value, label]]`, some of them or in
  another order); the row may give, each a function of the option's value, `id` (unstated `ctl:<key>:<value>`), `on` (the
  value on show), `sw` (a swatch's colour), `act` (unstated `sceneCtl(scene, key, value)`) and `attrs` (unstated
  `data-act="ctl" data-scene data-ctl data-v`).
- `col`: a CSS colour, a key of `VC` (in the headset) or a function giving one. `live: '<name>'` on any row: its page HTML
  inside `<div data-live="<name>">`, for the story's own `syncNums` to write again in place while a slider is dragged
  (soil's network numbers).
- A custom row's page buttons do what its `acts` says: `{ '<their attributes>': act }`; its `draw` puts its own regions
  (`vButton`, `flow`) on the panel.
- The page's clicks: `$('#explore').addEventListener('click', paneClick)`. `paneClick(ev)` runs the act a pane's button
  was written with (`PANE_ACT[tab]`, by its `data-act`, `data-v`, `data-scene`, `data-ctl`), else a control's
  (`data-act="ctl"`: `sceneCtl`) or a scene's (`data-act="scene"`: `openScene`) as the shared Scenes pane writes them, and
  gives back true when it took the click: a story with buttons of its own writes `if (!paneClick(ev)) ...`.
  `paneInput(ev)` (the `input` listener) sets a `NUM` slider's value in place (`setNum(key, vOf(NUM[key], value), true)`).
- The parts the rows `search`, `list`, `seg`, `plot` and `ends` read are checked by the build (`SEARCH_ROW_DECL`,
  `ROW_DECL` in `story.mjs`: a missing one named, `needs` 311 or 320 asked); since F1 (8 December 2026) those of `head`,
  `chips`, `ctl`, `stats`, `num` and `title` with `col` too (`ROW_NEEDS`, `rowParts`: each row of `PANES` read as the kind
  it is on each side, `paneRowsOf` and `rowKinds`; a name counts when a part the story takes declares it or the story's own
  text does): a missing part fails the build with the `//#use` line to add and the file, a missing name of the story's own
  (`NUM`, `sOf`, `vOf`, `setNum`) with where to declare it. Since F2 the build adds a missing part itself to a default or
  an `//#extend` file ("The row parts the build adds", above), so only a story's own whole copy (or `e4_explore.js`, the
  page's parts) still fails so. Before F1 a slider without `numRow` passed every check and threw only in a headset's panel (the
  trial of 8 December 2026). A row is an object literal that stands in a list (`[...]`, `rows.push(...)`,
  `.concat([...])`, `.map(c => ({ ... }))`, a ternary there) or is returned, read as a tree from `PANES`'s own literal
  down: nothing inside a row counts (a list's items `{ n, name, note }`, a chips row's chips, a `draw` row's code), nor
  an object that is a key's value (`{ label: { page, xr } }`, a table `{ a: { stats: ... } }`) or a name's (`const W = {
  num: 1 }`), so a `num` or `stats` key there asks for nothing (the review of F1). Rows a function outside `PANES` gives,
  or a row first kept in a name, are not read, and a custom row's `html` and `draw` are the story's: such a row throws
  when first drawn (on the page when its tab is first written, in the headset when it is first shown), which
  `tools/packages/check.mjs --load` now shows for both sides (it paints the headset's panel on every tab, and fails a story
  the engine puts together that has no panel to paint).
  The `//#use` lines, by kind (`e1_head.js`, `e3_story.js`, `e4_explore.js`; `e6_panels.js`):

  | Rows | Page | Headset |
  | --- | --- | --- |
  | every pane | `esc` (e1); `PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick` | `drawTabPane drawPane VC textBlock` |
  | `head` | | `head~2` |
  | `chips`, `ctl` | `chip`; a `ctl` row also `ctlsOf ctlOf ctlValue sceneCtl` (and `openScene` `setCtl`) | `flow` (which draws with `vButton`, `swatch`, `fitText` and reads the story's `FLOW_BOLD`) |
  | `stats` | `statsHtml` | `stats` (`stats~2` where a row gives `kw`) |
  | `title` with `col` | `inkCol` (e3) | |
  | `num` | `numOf paneInput`, and `NUM`, `sOf`, `vOf`, `setNum` (parts since F4, from `XDEF`'s `num`; or the story's own) | `numRow vSlider` |
  | `toggle` (F4) | `chip paneItems TOGGLE xToggle` | `flow paneItems TOGGLE xToggle` |
  | `field` (F4) | as its field's control's row (`num` or `toggle`), and `paneRows~2 ctlRow` | as its control's row |
  | `list` | `listHtml itemAttrs` (`paneEnter` on `keydown`) | `drawList` |
  | `seg` | `segHtml itemAttrs` | `drawSeg`; the bar `drawFootX~2 sigFootX` |
  | `plot` | `plotHtml` | `drawPlot` |
  | `ends` | `endsHtml attachSuggest searchItem` | `drawEnds` |
  | custom | what its `html()` calls | what its `draw()` calls |

### XDEF

`const XDEF = { <name>: { first, kind, in, ok, set } }` in `e4_explore.js`, before `//#use XKEYS xFirst` and `X`: each
shared field of `X` beyond the tab, the scene and the sets' controls (those come as before), once. An entry `'a b'`
names fields set together (hello's two people: `first` an array, `set(a, b)`). `kind`: `'int'`, `'num'` (finite),
`'str'`, `'bool'` or `'int[]'` (a list of whole numbers, compared element by element by `xApply`; `LIST_KIND_FLOOR` 320,
airports' closed airports and path ends), with `'|null'` where null is allowed (null then needs neither `in` nor `ok`); an entry of several
fields may give a list, one a field. `in`: the values allowed; `ok(x, name)`: a test; in an entry of several fields both
apply to each field alike (`in` is one list for all of them, never a list a field as `kind` may be; `ok` gets the field's
name as its second argument to tell them apart). `set(...values)`: the setter that applies a room's value (with `ui`
false: it changes its field and redraws, nothing more), unstated: each value put into `X`; since F4 it is also given `ui`
last, true when the value was set here by hand (`xSet`). (F4) An entry may also give its field's control and param,
`num`, `toggle` and `param` ("Each control described once"). Per-device fields (`t0`, `turn`, `pickT`, the camera) are never in it. `const XDEF = {}` is a state of the tab,
the scene and the controls alone (the template's).

- `X = { tab: ..., scene: ..., ctl: ..., ...xFirst(), ... }`: `xFirst()` gives the first values in XDEF's order, so `X`'s
  keys keep their order; `XKEYS` is XDEF's field names in order.
- `collabState()`: `{ v, tab, scene, ctl: every scene's controls, ...each XDEF field in its order }`, `v` only where the
  story states `COLLAB_V` (soil states none: a `v` would change its JSON). The same JSON, key for key, as the moved
  stories' own functions, so rooms with an older copy still match. Since `FORMAT` networks-79 (plan row SF) the shell
  reads that `v` (0 where none) as the story's state version and never hands `collabApply` a state of another
  (`docs/agents/shared-rooms.md`, "A story's state version"); the check here stays for a state from elsewhere.
- `collabApply(v)`: ignores what is no object, and a state of another `v` where the story states `COLLAB_V`; then the tab
  (if one of `TABS`), the scene (if one of `SCENES`), each control (one of its options; `setCtl` on the scene on show,
  else written into `X.ctl`), then `xApply`: an entry is taken only whole, when each value passes `xOk` (its kind, then
  `in`, then `ok`) and one differs from `X`, through its setter, in XDEF's order; a field missing, bad or unknown is never
  read; then `renderAll()`. It never publishes. soil's own applied the threshold before the picks; the parts take XDEF's
  (the state's) order. Each setter changes its own field only, so the state after is the same; only sound effects asked in
  one apply start in another order, at the same moment. soil's own also compared the threshold as its slider rounds it
  (`Math.round(rho * 100) / 100`); `xApply` compares the value as it arrives, so an unrounded `0.655` against `0.66` calls
  `setRho`, which rounds it and returns at once: the same outcome (and soil sends only rounded values).
- `sigMainX()` (`e6_panels.js`): `'x'`, `audioLabel()`, `xrSig()`, the tab, the scene, `JSON.stringify(X.ctl)`, each XDEF
  field, then the terms of the story's `sigMainXS()` (a function declaration giving an array: soil's `[XR.on]`), joined by
  `|`: the same string as hello's and soil's own, so a field added to XDEF reaches the signature by itself and the
  redraws stay as they were. (A null field and an empty string give the same term, as the stories' own lines did.)

### The v rule (`tools/engine/story.mjs`)

The build reads the state's shape from the text (nothing runs): XDEF's fields with their kinds in its order, each scene's
controls' keys (the scenes `SCENES` writes out as strings; where it does not, every set with controls; less `HIDE_CTL`'s
keys, plus `OWN_CTL`'s, as `allCtl` gives them; a `NUM` control a story's `isNum` takes out stays in the record: the check
reads no function) and `COLLAB_V` (null where there is none). It keeps the shape in `packages/<key>/src/shape.json`
(`{ about, v, fields: [[name, kind]], ctl: { scene: [key] } }`): in `src/`, which the scan leaves out of the package's
fingerprint, so the record changes no device and no index entry (in `story.json` it would). A write and `--check` both
fail when the shape differs from the record while `v` is the recorded one, saying *raise COLLAB_V* (or *add one*, where
the story has none, as soil), and what changed. With `v` raised the write records the new shape; `--check` fails on a
missing or stale record. A kind that is none of the four, a field with no kind written out, and an XDEF with something
the check cannot read (a spread, a computed key) fail too. A story with no XDEF is not checked; `--full` and `--sets`
skip the check. `NEEDS_DECL`: a story whose `main.js` names `XKEYS`, `xFirst`, `xApply`, `collabState`, `collabApply` or
`sigMainX` must declare `XDEF`, and one that names `paneRows`, `renderPane`, `renderPanes`, `drawPane` or `drawTabPane`
must declare `PANES`, or its build fails saying so. A new story's first build writes its record; from then on a change
of shape needs a new `COLLAB_V`, also while it is hidden. One exception (F8, 9 December 2026): a record that says
`"draft": true`, which `tools/packages/new.mjs` writes for the story it makes, is recorded again under the same `v` when
the shape changes (the build says *a draft: changed (...) and recorded again under the same v*), since no other device
holds a copy before the story is first published; `tools/packages/publish.mjs` seals it then (the draft line goes, after
its build), and from that change on the rule holds. The draft waits only while the story is hidden (`story.json`'s `list`
`"hidden"`, as `new.mjs` writes it; the review of F8): a listed story's draft record is held to the rule like a sealed
one (a changed shape under the same `v` fails, saying why), and its build seals it (`--check` calls it out of date until
then), so a story that reaches the Stories screen without `publish.mjs` does not keep the rule off for good. A hidden story
that reaches other devices another way (a commit to `dev`): drop the draft line by hand first. No story before F8 has a
draft record.

What the check cannot see, so the author raises `COLLAB_V` by hand where it matters:

- A set's controls it cannot read. It reads a literal list only, `controls: [ { key: '...' }, ... ]` or `const controls =
  [ ... ]` in the set's `SETS.<name> = ` text; a list built by a function, a spread or a variable from elsewhere gives a
  short or empty record, so a control added there changes the state's `ctl` without failing the build.
- Values. Only the fields' names and kinds and the controls' keys are recorded, not a control's option values nor XDEF's
  `in` lists and `ok` tests: an option added, dropped or renamed changes which states `apply()` takes without failing the
  build (an older copy then ignores that one value, not the whole state, as it would with another `v`).
- What a story's own code puts into the state (its own `collabState`, where it keeps one beside XDEF).

### The parts

`e4_explore.js`: `XKEYS`, `xFirst`, `xOk`, `xApply`, `collabState`, `collabApply`, `PANE_ACT`, `paneWords`, `paneRows`,
`paneItems`, `paneCtl`, `paneKey`, `renderPane`, `renderPanes`, `paneClick`, `paneInput`; `e6_panels.js`: `sigMainX`,
`drawPane`, `drawTabPane`. `PART_FLOOR` gives all nineteen 309 (the release this step is meant for: for another, change
the number there, then `node tools/engine/all.mjs --check` names each moved `story.json` below it). The stated names
they read with `typeof`: `COLLAB_V` and `sigMainXS` (`tools/engine/hooks.mjs`, `STATED`); `sigMainX` and `drawTabPane` are
hooks (a story's own is its version). A story that keeps its own `render*`, `draw*Pane`, `sigMainX`, `collabState` or
`collabApply` simply does not take that part: every story not moved is byte for byte what it was. soil writes its own
`drawTabPane` (its Scenes tab is the shared `drawScenesPane`, the rest `drawPane`), and its `renderAll` calls
`renderPanes()` and the shared `renderScenes()`. Who takes them (`takenby.mjs`):

<!-- takenby: list e4_explore:XKEYS,xFirst,xOk,xApply,collabState,collabApply,PANE_ACT,paneWords,paneRows,paneItems,paneCtl,paneKey,renderPane,renderPanes,paneClick,paneInput e6_panels:sigMainX,drawPane,drawTabPane (tools/engine/takenby.mjs) -->

| Area | Parts | Taken by |
| --- | --- | --- |
| `e4_explore` | `XKEYS`, `xFirst` | `@explore-std` (28: airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), airports, soil |
| `e4_explore` | `xOk` | soil |
| `e4_explore` | `xApply`, `collabState`, `collabApply`, `PANE_ACT`, `paneWords` | `@explore-std` (28: airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), airports, soil |
| `e4_explore` | `paneRows` | airports, soil |
| `e4_explore` | `paneItems`, `paneCtl`, `paneKey`, `renderPane`, `renderPanes`, `paneClick`, `paneInput` | `@explore-std` (28: airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template), airports, soil |
| `e6_panels` | `sigMainX`, `drawPane` | 30: airports, airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template |
| `e6_panels` | `drawTabPane` | 29: airports, airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, greenleaf, hello, infection, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, soil3d, starter-body, starter-cell, starter-data, starter-film, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template, the film template |

<!-- /takenby -->

What stays each story's own (no part fitted cheaply): the address (`initEnd`'s `hp` reads, `&scene=`), `APP.enterExplore()`
(the values nearest to the story's last moment), `pickTab` (the scene a tab brings up), a slider's `syncNums`, the
Scenes pane (the shared `renderScenes` and `drawScenesPane` where a story had them).

### The proof (7 December 2026)

Against `dev` at 6e17fee (v308), in a copy with VERSION 309 stamped by `release.mjs`:

- `node tools/engine/panelsame.mjs <base> <copy> --keys hello,soil`: hello 43 moments and 39 clicks, soil 52 moments and
  91 clicks, the same (signatures, regions with their ids, pixels, the click-through, the redraw counts: equal, the
  signature strings being the same).
- At many states set through each story's own functions (hello 22, soil 40: every tab, each control, picks, the module,
  the threshold, the shuffle and the split, room states whole, bad, of the wrong kinds, rounded, missing and none, and
  `apply(state())`), in both copies: `JSON.stringify(collabState())`, every pane's `innerHTML`, the main panel's
  signature, regions and pixels, and every page button clicked and every headset region pressed from each state, with the
  state and signature after: the same. hello's panes' HTML is the same byte for byte; soil's differs only in the
  whitespace between tags (its templates joined some rows with a line break and some with none), and its panes' layout
  (each element's box, every pane shown in turn) and a picture of the pane on show are the same.
- `node tools/engine/test-panes.mjs` (no browser, a few seconds): every row kind's HTML and its headset twin by hand, the
  clicks and presses, XDEF's round trip and every bad value, and the v rule on made-up packages built by hello's build.
- The template built as a package (`needs` 309) in a scratch folder against the copy: its build, `--check` and
  `node tools/packages/check.mjs <it> --load --phone` pass.

## Taking another story's sets: uses (slice P1-8, step 15, 7 December 2026)

The owner's word (6 December 2026, "yes to all" on `docs/details-to-agree-2026-12-06.md`, section 1): what an author
writes is *`src/build.mjs`, about three lines, with `uses` as the one way to take another story's sets*. Before it there
were four ways (`docs/seven-questions-2026-12-06.md`, section 1, "What is missing" 6): paths into other packages in a
build's `SET_FILES` (pet, micro, ovary, topo, soil, cdk5, endo), zoom's and dive's `REUSE`, the pass story's whole-file
wrap of airports' and spatial's `model.js`, and the exposome's cut script; and the list of who pastes what was kept by
hand in AGENTS.md.

### What a build writes

`uses` lives in the build (`src/build.mjs`), not in `story.json`: `story.json` is served to devices and fingerprinted in
`packages/index.json`, so a line there would reach every device for nothing, and the order the sets are pasted in is
part of the program's bytes, which the list keeps. The build gives its sets as a list:

```js
build({ src: import.meta.url, sets: ['data', 'icons', { use: 'micro/organs', upTo: GALLERY }, 'scan', 'lbi/body', 'organs', 'liver'] });
```

- `'net'`: this story's own `src/sets/net.js`;
- `'lbi/body'`: another story's set, `packages/lbi/src/sets/body.js` (a use); `'<key>/<path with its extension>'` is a
  file of that package (`'ppicell/models/index.json'`);
- `{ use: 'micro/organs', upTo: '<marker>' }`: the same, cut just before the marker's first place (pet's cut of micro's
  harness gallery);
- `{ text }`: text the build made itself, pasted as it is.

Each file's Node export line (`if (typeof module !== 'undefined') module.exports = ...`) goes, then its trailing space,
and two newlines follow it, as the builds pasted them by hand. `src` may be the build's folder or its `import.meta.url`.
A build that takes another story's file its own way (wrapped in a function, a section cut out, a value read) gets the
text from `use('<key>/<set>', { upTo })`, and its path from `useFile('<key>/<set>').rel`; `use` reads it the same way
and records it. A use that names no story, no set (the message lists the story's sets), or a marker that moved fails the
build; a build that names its own key as a use is refused (`'net'`, not `'<own key>/net'`). `node <build> --uses` prints
the record (`{ key, uses: [{ key, set, rel, upTo }] }`, one line of JSON; a file once a form: one taken both whole and
cut is recorded twice, so the table's `*` is right for each) and stops, writing nothing. `--check`, when a `main.js` is
out of date, names the files it takes (a change there needs this build too).

**A program written slim** (23 December 2026, for a story put together when it opens; today only `dive3` asks for it). `build({ .., slim: true })` writes
`main.js` without its comments and its needless white space (`tools/engine/slim.mjs`; its head says what goes and what stays, `node tools/engine/test-slim.mjs`
holds it, with `--all` every story's program against acorn's syntax tree). All the build's own checks and `src/program.json` still read the full text;
`--check` adds that the program put together, made slim, is the sources' whole program made slim. `check.mjs` finds the sources' lines through it. `pick` in the
same file gives of a shared file only the declarations that are named. For a story near or over half a megabyte: the headset takes the text in on the frame's own
thread (fetched, put together, handed to the compiler). The engine's own parts keep their comments (`engine.js` is the shell's).

### The four ways, and what each became

| Way | Stories | Now |
| --- | --- | --- |
| paths in `SET_FILES` | pet, micro, ovary, topo, soil, cdk5, endo | the sets list (`'lbi/body'`, pet's `{ use: 'micro/organs', upTo: GALLERY }`); endo's shim of the muscle story's groups is `{ text }` made from `use('nmd/data')` |
| zoom's and dive's `REUSE` | zoom, dive | kept: each file pasted inside a function of its own with a header line, which is their program; the files read by `use()` (`upTo` for micro's organs), the headers' paths from `useFile` |
| the whole-file wrap | pass | kept: `ORIGINALS` (`use: 'airports/model'`, `'spatial/model'`) wrapped and renamed as before, read by `use()`; since 7 December 2026 airports' with `fill: { '//@@GRAPH@@': 'airports/graph' }`, the line its own build fills |
| the exposome's cut | exposome | kept: `src/c-cut.mjs`'s `cuts(use, useFile)` cuts ppicell's `cell.js` and airports' `model.js` |
| (and) crowds' and drawlab's ppicell files with a header line | crowds, drawlab | kept (their header lines): read by `use()`; drawlab's model list by `use('ppicell/models/index.json')` |

Every `main.js` is byte for byte what it was. The kept ways are escapes because each wraps or cuts the file into its
own shape (a function scope, renamed names, a section, a header line), which is the story's program: `uses` options for
each would be one option a story. What they share is that the file is read through `use()`, so it is in the table.

A file two stories held the same (7 December 2026): airports' and proteins' `sets/model.js` both held `bfs`,
`bestPath`, `connectivity` and `mulberry`. They are `packages/airports/src/sets/graph.js`; each `model.js` keeps a line
`//@@GRAPH@@` where the functions stood, and every build that pastes a `model.js` puts the file there (a build checks
the line is there once): airports' own build reads it, proteins' build takes it by `use('airports/graph')`, and the
pass story's `ORIGINALS` entry for airports names it in `fill`. So the table has it: a change to `graph.js` rebuilds
airports, proteins and pass (`all.mjs packages/airports/src/sets/graph.js`).

### The table and the dependants

- `node tools/engine/uses.mjs` runs every built story's build with `--uses` (four at a time, about half a second for all)
  and prints the table: each story and what it takes, then each file taken and the builds a change to it reaches
  besides its own (the table at the end of this section, written by `takenby.mjs`). `--json`: the table as JSON;
  `--of <file> ...`: the stories whose build a change to each file reaches (its own package's, for a file of
  `packages/<key>/src/` outside `shots/` and `gen/`, and each that takes it; a file that is not there, a misspelt
  package key among them, is refused with exit 1 before the table is read); `--check`: fails when a build's `--uses`
  fails or a build, or a module beside it that it names (`'<name>.mjs'`), names another story's file by hand
  (`packages/<key>/` or `'packages', '<key>'` outside comments) instead of by `use()`; and when an offline script reads
  another story's file that is not named (next point).
- **Ties of the model scripts.** A story's offline scripts make its `data/` files; no build runs them, so `--uses` does not see
  what they read. `tools/engine/ties.mjs` looks through every `.mjs`, `.cjs`, `.js`, `.py` and `.sh` file of a story's `src/`, comments left
  out, but what its build reads (`engine/`, `sets/`, `gen/`, `minis.js`, `build.mjs` and the modules it names), its pictures and its
  `test-*` files. Each path into another story must be named in the story's `src/ties.json`: `{ "ties": [{ "file": "models/a.mjs",
  "from": ["packages/<key>/.."], "what": ".." }] }`, `from` the file, or the folder where the script puts the file's name together (a tie that
  names one file does not cover its folder). `uses.mjs` prints them under its table, `uses.mjs --of <file>` the scripts that read the file
  (nothing rebuilds them: a person decides whether the model is made again), and `uses.mjs --check` (so `all.mjs --check` too, with the
  file and the line) refuses a tie that is not named, one that stands in the script's comments alone, and one to a file that is gone.
  What is plainly general goes into the model kit instead (`tools/forms/README.md`).
- What `ties.mjs` can and cannot see. A path whose story is worked out (`packages/${k}/..`, `f'../../../{k}/data/a.bin'`, `path.join(P,
  'packages', k)`) names no story, so it cannot be told: it is refused until the key is written out, or named with `"from": ["packages"]`
  and the stories in `what`. A path handed to a script on its command line stands only in its first lines: `"given": true` in the tie says
  so, and the check then looks for the story's folder there. Not seen, so named by hand if at all: a folder that comes in under another
  name (`${FROM}/data/a.bin`), a key alone handed to a function that makes the path (`read('topo')`), a path inside a Python `"""text"""`.
- `node tools/engine/all.mjs <file> ...` rebuilds only the builds a change to those files reaches (printed, a line a
  file), then the index; a file outside `packages/` rebuilds everything, as without files; a file that is not there is
  refused (exit 1) before anything runs (for a file deleted, run it without files). `all.mjs --check` runs
  `uses.mjs --check` after `hooks.mjs --check`.
- The relay's `--build` (`relay/watch.mjs`, `buildMap`) reads `uses.mjs --json` in the background after each map and
  keeps each build's taken files, the exact ones (`applyUses`, `takersOf`): a change to `packages/lbi/src/sets/body.js`
  on the relay rebuilds lbi, pet, micro, ovary, topo and zoom, not the stories that take another lbi file (dive, soil);
  a taken file outside `src/` (ppicell's `models/index.json`, which drawlab takes) is watched too. The last table goes on
  a new map at once (a changed build script keeps its readers); a change seen while a table is being read (at the
  relay's start, or after a build script changed: it runs every build's `--uses`, seconds) is kept and done again for
  the takers the new table adds (`W.usesLate`). `node relay/test.mjs`'s step *--build: the files another story's build
  takes* proves both with a stand-in table that takes 3 s.
- `tools/packages/publish.mjs` names a package's readers from the table too (besides its text match).
- A giver's readers tested (plan row IR, 17 December 2026; `tools/engine/readers.mjs`): `all.mjs <file>` (with files of
  `packages/`, a write or `--check`) and `publish.mjs` do not only rebuild the stories that read a changed giver, they prove
  them: each reader's own `src/test-*.mjs`, then `tools/packages/check.mjs packages/<key> --load` where Playwright with
  Chromium is installed (loaded, played, explore mode, the headset's panel painted, no console error). A failure fails
  `all.mjs` (exit 1) or stops `publish.mjs`; not run after a failed build; `all.mjs --no-readers` skips it. The readers
  with no test of their own are named: endo, micro, ovary, pet and zoom today, so for them only the load proves anything.
  The giver's own test is the giver's (`publish.mjs` runs it; `all.mjs` leaves it to its author). Each load takes about
  10 s here; lbi's body reaches five readers. `node tools/engine/readers.mjs <key> ... [--no-load]` proves stories by hand.
  Each reader is announced as it starts (`proving <key> (2 of 5; 31 s so far)`). An agent's foreground command is cut at
  590 s: for a giver with many readers (lbi's body, ppicell's sets) run `all.mjs <file> --no-readers`, then
  `readers.mjs` on the readers in two or three calls, or the whole in the background.
  The load needs `engine.js` stamped in `index.html` (`MODS_FP`): on a branch whose `engine.js` changed before its release
  (`VERSION` and `node tools/release.mjs`), every load fails with a timeout, as every story does in the app then.
- Copies by hand (plan row IR; `tools/engine/copies.mjs`): two stories adapted another's file into one of their own, which
  no build reads, so neither `uses` nor the readers' proof reaches them: cellstress's `sets/cell.js` (spatial's model cell,
  `packages/spatial/src/sets/model.js`) and cdk5's `sets/net.js` (the soil story's net set). Neither is byte for byte its
  original (each was rebuilt round its own data), so they cannot be taken by `uses`; each is listed in the copier's
  `src/copies.json` (`file`, `from`, `what`, and `seen`: the original's fingerprint, `norm`ed, when the copy last looked
  at it). When the original's code changes, `all.mjs --check`, `all.mjs <the original>`, `publish.mjs` of its story and
  `uses.mjs`'s table warn (never fail) until someone has looked whether the change belongs in the copy too and run
  `node tools/engine/copies.mjs --seen <key>`. `copies.mjs` alone lists them; `--of <file>` the copies of a file. A
  story's branch writes only its own `copies.json`.
- The table (`takenby.mjs`, from `uses.mjs`'s):

<!-- takenby: uses (tools/engine/takenby.mjs) -->

30 of 55 built stories take 42 files of 17 others (each build's `--uses`, `node tools/engine/uses.mjs`):

| File taken | Taken by (besides its own story) |
| --- | --- |
| `packages/airports/src/sets/graph.js` | airports3d, infection, pass, proteins |
| `packages/airports/src/sets/model.js` | airports3d, infection, pass |
| `packages/cdk5/src/sets/cdata.js` | cdk5live |
| `packages/cdk5/src/sets/data.js` | cdk5live |
| `packages/crowds/src/sets/crowds.js` | drawlab |
| `packages/crowds/src/sets/cull.js` | drawlab |
| `packages/dive/src/sets/facts.js` | dive3 |
| `packages/dive/src/sets/geodata.js` | dive3 |
| `packages/endo/src/sets/data.js` | endo3d |
| `packages/lbi/src/sets/atp.js` | zoom |
| `packages/lbi/src/sets/body.js` | micro, ovary, pet, topo, zoom |
| `packages/lbi/src/sets/tissue.js` | micro |
| `packages/lbi/src/sets/web.js` | dive, dive2, soil, zoom |
| `packages/micro/src/sets/data.js` | micro3d |
| `packages/micro/src/sets/organs.js` | dive, dive2, pet, topo, zoom |
| `packages/mutation/src/sets/data.js` | mutation3d |
| `packages/mutation/src/sets/mmath.js` | mutation3d |
| `packages/nmd/src/sets/data.js` | endo, muscle |
| `packages/nmd/src/sets/motor.js` | endo |
| `packages/ovary/src/sets/data.js` | ovary3d |
| `packages/ovary/src/sets/look.js` | ovary3d |
| `packages/pet/src/sets/data.js` | pet3d |
| `packages/ppicell/models/index.json` | drawlab |
| `packages/ppicell/src/sets/balls.js` | cdk5, crowds, drawlab |
| `packages/ppicell/src/sets/cell.js` | exposome, zoom |
| `packages/ppicell/src/sets/crowd.js` | crowds, drawlab |
| `packages/ppicell/src/sets/data.js` | future, ppicell3d, zoom |
| `packages/ppicell/src/sets/pathways.js` | zoom |
| `packages/ppicell/src/sets/pdata.js` | ppicell3d, zoom |
| `packages/ppicell/src/sets/pnet.js` | zoom |
| `packages/ppicell/src/sets/psides.js` | ppicell3d, zoom |
| `packages/ppicell/src/sets/sides.js` | ppicell3d, zoom |
| `packages/ppicell/src/sets/structs.js` | crowds, drawlab |
| `packages/qubits/src/sets/data.js` | qubits3d |
| `packages/qubits/src/sets/qmath.js` | qubits3d |
| `packages/soil/src/sets/data.js` | soil3d |
| `packages/soil/src/sets/sdata.js` | soil3d |
| `packages/spatial/src/sets/model.js` | pass |
| `packages/topo/src/sets/data.js` | topo3d |
| `packages/topo/src/sets/look.js` | cdk5, soil |
| `packages/topo/src/sets/tdata.js` | topo3d |
| `packages/zoom/src/sets/nucleus.js` | dive, dive2 |

<!-- the stories these tables cover (tools/engine/takenby.mjs; a story not named here is new): airports airports3d cdk5 cdk5live cellstress crowds dive dive2 dive3 drawlab endo endo3d exhubs exposome exposome3d exring flock future greenleaf hello infection lbi micro micro3d muscle mutation mutation3d nmd ovary ovary3d pass pass3d pet pet3d picnic ppicell ppicell3d proteins qubits qubits3d robots soil soil3d spatial starter-body starter-cell starter-data starter-film starter-net starter-protein starter-zoom topo topo3d tutorial zoom -->

<!-- /takenby -->

### The proof (7 December 2026)

- `node tools/engine/all.mjs --check`: every build current (each paster's `main.js` byte for byte as on `dev` at 6b381b3).
- `node tools/engine/test-uses.mjs` (no browser, about ten seconds, 28 checks): a made-up app in the system's temporary
  folder (a copy of `tools/engine`, a giving package, a taking package from hello): the list builds the same text as
  pasting by hand; `upTo`; `--uses`; a file taken whole and cut recorded once each way; a missing story, set or marker
  refused with its message; the build's own key refused; `usesTable`, `reaches` and `handReads`; and on the real app:
  `lbi/body` reaches lbi, micro, ovary, pet, topo and zoom, airports' model reaches airports and pass (the exposome takes
  the shared globe parts since 7 December 2026, not airports' model), no
  build reads another story's file by hand, and `all.mjs` and `uses.mjs --of` refuse a file that is not there.
- Against `dev`, `handReads` finds 32 hand reads in 13 files (the four ways and crowds' and drawlab's paths); here none.
- The readers and the copies (17 December 2026): `node tools/engine/test-readers.mjs` (11 checks, about a second): topo's
  test found and the five readers with none named; `proveReaders` on a made-up root names a failing test and a story with
  none; the two copies listed as seen; on a made-up root a comment in the original moves nothing, code moves it and
  warns, a missing original or copy is named. By hand, in a released scratch copy: `all.mjs packages/lbi/src/sets/body.js`
  rebuilt lbi, micro, ovary, pet, topo and zoom and proved the five readers (topo's own test, each opened headless).

## Search (slice P1-8, step 15, 7 December 2026)

The search box with its suggestions on the page and the keyboard in the headset, as endo, lbi and nmd wrote them (2 to 5
lines differed: `docs/seven-questions-2026-12-06.md`, section 1, the table "What we can take from the stories into one
version"), as parts, each opt-in by `//#use` and replaced by declaring the same name. proteins and spatial read their
own engine (`CM`) and keep their own: their `drawKeyboard` is in `hooks.mjs`'s `TODO`. airports takes them since step 18
("Moved, and the proof", below).

### The parts

- `searchBox(ph, label)` (`e4_explore.js`): the page's box, `<div class="search">` with the input `#q` (`type="search"`,
  a combobox) and its list `#qs`; `ph` its placeholder and `label` its `aria-label`, both escaped. One a story.
- `attachSuggest(input, list, onPick)` (`e4_explore.js`): the suggestions of a box: on each input, `matches(q, 8)`, each
  written as `searchItem(i, 'page')` gives it (`<li>` of `<b>` name, `<span>` line, `<em>` note, escaped); the arrows
  mark one, Enter picks it (`onPick(i, text)`, or `onPick(null, text)` with none marked), a click picks one, Escape and a
  blur close them. A stated `searchSkip` (a pattern) leaves them closed for a query it matches (lbi's routes).
- `drawKeyboard(ctx, P, x, y, W)` (`e6_panels.js`): the headset's keyboard in place of the pane while `XR.kbd.open`: a
  hint, the field with `XR.kbd.q`, up to five `matches(q, 5)` drawn as `searchItem(i, 'xr')` gives them (`[name, line,
  note, note's colour]`; a press calls `xrPickSuggestion(i)`), the letters (`KROWS`), a row of digits, a dash, Clear,
  Delete, and Choose (the first) or Close. A stated `KBD` (an object, every field optional): `hint` (words or a function;
  unstated *Search with the keys below*), `noun` (*No gene matches ...*; unstated *Nothing matches ...*), `tip` (a line
  while nothing is typed), `row` (`{ x: 170, px: 22, cut: 420, note: 220 }`: the line's place and font, its cut at
  `W - cut`, the note's cut), `digits: false`, `space: true` (a Space key for the dash), `pair` (`{ test, say, label,
  go(q) }`: a query of two, lbi's route: no suggestions, `say` in their place, the last key `label`, pressing it `go`).
- `xrPickSuggestion(i)` (`e5_xr.js`): a suggestion pressed: the keyboard closes and empties, `#q` shows the item's name,
  the story's `searchPick(i, text)`; since 7 December 2026 `#q` only where the search row is in the open tab's pane (in
  airports' Paths tab `searchPick` fills the next end instead). A hook: endo, lbi and nmd write their own (lbi fills a
  route's end while routing).
- `searchField` and `KROWS` (`e6_panels.js`, before this step): the pane's search button that opens the keyboard, and
  the letters.

What a story gives: `function matches(q, limit)` (its items' indices, best first) and `searchItem(i, side)` (`'page'` or
`'xr'`), which `needDecl` checks for `attachSuggest` and `drawKeyboard` (`NEEDS_DECL` now takes a list of names and a
`function` declaration; since the fix round a name a `//#use` line takes counts as there too, and `drawKeyboard` also
asks for `KROWS` and `xrPickSuggestion`, a part or the story's own); `searchPick(i, text)` for the part
`xrPickSuggestion`; `KBD` and `searchSkip` where it states
them (`hooks.mjs`, `STATED`: read with `typeof`). A story's `sigMainX` must hold `XR.kbd.open` and `XR.kbd.q` (the shared
`sigMainX` adds them while the keyboard is open or typed in, so a story with no keyboard signs as before). `PART_FLOOR`
gives the four parts 311 (the release this step is meant for: for another, change it there, then `all.mjs --check` names
each `story.json` below it). Who takes them (`takenby.mjs`):

<!-- takenby: list e4_explore:searchBox,attachSuggest e5_xr:xrPickSuggestion e6_panels:drawKeyboard,searchField,KROWS (tools/engine/takenby.mjs) -->

| Area | Parts | Taken by |
| --- | --- | --- |
| `e4_explore` | `searchBox`, `attachSuggest` | 10: airports, airports3d, cdk5live, endo, exposome3d, future, lbi, muscle, nmd, ppicell3d |
| `e5_xr` | `xrPickSuggestion` | 7: airports, airports3d, cdk5live, exposome3d, future, muscle, ppicell3d |
| `e6_panels` | `drawKeyboard`, `searchField`, `KROWS` | 12: airports, airports3d, cdk5live, endo, exposome3d, future, lbi, muscle, nmd, ppicell3d, proteins, spatial |

<!-- /takenby -->

### A PANES search row

`{ search: { page: 'Find a gene, or a process', xr: 'Search a gene' }, label: 'Search genes', head: '...' }`: on the page
`renderPane` writes `searchBox` (its words the placeholder, `label` the `aria-label`, else the same) with its head before
it, the first time with `attachSuggest` (a pick sets `#q` to the item's name and calls the story's `searchPick(i, text)`,
`i` null for the query as typed); after that the box is kept, the same element with its listeners, and only the rows
before and after it are written again round it, so a redraw never cuts typing short or loses the text; a list of
suggestions open then is written again from `matches` as they are now (an `input` event on `#q`: the mark goes), so a
redraw that changed what matches shows no stale list. In the headset `drawPane` draws `searchField` with the headset's
words and 90 under it, and while the keyboard is open a tab whose search row it draws (not `only: 'page'`, not hidden by
`when()`) is the keyboard alone (`drawKeyboard`). A story with a search row takes `searchBox attachSuggest` (e4),
`searchField KROWS drawKeyboard` (e6) and `xrPickSuggestion` (e5), gives `matches`, `searchItem` and `searchPick`, and
closes the keyboard in its `pickTab` (`XR.kbd.open = false`). The build checks it (the fix round): `paneSearch` finds a
search row in the text of the story's `PANES` (strings and comments skipped), and then `needDecl` also asks, for
`renderPane`, `searchBox`, `attachSuggest`, `searchItem` and `searchPick`, and for `drawPane`, `searchField` and
`drawKeyboard` (`SEARCH_ROW_DECL`), each taken or declared, or the build fails naming it; and a story put together when it
opens needs `SEARCH_ROW_FLOOR` (311: the release whose `renderPane` and `drawPane` know the row), which `proof()` asks of
its `story.json`'s `needs`. `renderPane`, `drawPane` and `sigMainX` keep `PART_FLOOR` 309, since a story without a search
row draws with them as before. A story without one draws and signs as before (hello's and soil's panels: `panelsame` 0).
One search row a story (`#q`, `#qs`).

### Moved, and the proof (7 December 2026)

endo, lbi and nmd take `searchBox attachSuggest` and `KROWS drawKeyboard`, each with its `searchItem`, `KBD` (endo: its
hint, `noun` gene, a wider row, the note in the endotype's colour; nmd: its hint, `noun` gene; lbi: its hint while
routing, `noun` named protein, its tip, its row, no digits, a Space key, `pair` for routes) and lbi's `searchSkip`; their
`xrPickSuggestion` stays their own; `needs` 311. Against `dev` at 6b381b3, in a copy with VERSION 311 stamped by
`release.mjs`:

- `progdiff`: endo 42 lines (16 -, 26 +), nmd 41 (15 -, 26 +), lbi 59 (23 -, 36 +); hello and soil 22 each (the parts
  they paste: `renderPane`'s search row, `drawPane`'s, `sigMainX`'s line).
- `panelsame --keys endo,nmd,lbi`: 0 differ (56, 57 and 64 moments; 187, 231 and 236 clicks), with keyboard moments of
  their own (`KQ`: nothing typed, a name with suggestions, one with none, endo's and nmd's digits and parts, lbi's route
  with Find route pressed and both ends while routing), at which every key and suggestion is pressed and the state after
  compared. `--keys hello,soil`: 0 differ.
- The page's search (`node tools/engine/pagesearch.mjs <before dir> <after dir> [--keys endo,nmd,lbi]`, a scratch test
  until the fix round, kept since; Playwright, both copies): typing, the arrows, Enter on a marked suggestion and with
  none, a suggestion clicked, cleared, Escape, a query with no match, a blur; lbi's route typed and entered, its From and
  To fields picked by Enter and by a click, Find route: the box's HTML, the list, `aria-expanded`, `#q`'s value, the
  focus, the gene or protein pane, the address and the route: the same at every step (endo 16 steps, nmd 16, lbi 22).
- `node tools/engine/test-panes.mjs`: 166 checks since the fix round (the search row on both sides in a fake pane, an
  open list written again on a redraw, the keyboard with no `KBD`, a tab whose search row the headset does not draw, a
  pick on each side, `sigMainX`, `needDecl` with a search row, `paneSearch`, `proof`'s `SEARCH_ROW_FLOOR`).
- Smoke blocks `endo`, `nmd`, `lbi` and `soil` in the copy: ok.

airports (step 18, against `dev` at c28a483): `searchBox attachSuggest` with its `searchItem` (code, city and country,
routes) and `searchSkip` (a route, `AMS to SYD`), its one box above the tabs (no `PANES`: `searchBox` written in
`buildExplore`'s HTML; `attachSuggest` also on the Paths tab's From and To fields), and `KROWS drawKeyboard` with its
`KBD` (its hint by tab and end, `noun` airport, its tip, `row: { x: 106, px: 23, cut: 300 }`, no digits, a Space key,
`pair` for routes: Find route); its `xrPickSuggestion` stays its own (a press fills the Paths tab's end), so it declares
no `searchPick`; `hooks.mjs`'s `TODO` lost `airports:drawKeyboard`. `pagesearch.mjs` has airports' queries (and the
route block for lbi and airports both), `panelsame.mjs` its keyboard moments (the Airport tab: nothing typed, `AM`,
`ZZQX`, a route; the Paths tab's From and To ends): the same at every step (22 steps; 6 keyboard moments, 259 clicks).

## The timeline as data (slice P1-9, step 16, 7 December 2026)

The owner (6 December 2026, `docs/plan-2026-12-06.md` row 16): the framework "all the way", and for the timeline "might
be good if its a studio sequence if possible". A story's chapters and timed changes can be data, in a studio sequence's
form, retimed in the studio's lane view on a copy of the story on the relay, and baked back into the story by
`tools/engine/bake.mjs`. A story opts in; a story whose timeline is code keeps working (every story but hello and
airports today). Both templates start on the data since 7 December 2026, so a story made from either does ("The
templates", below; who takes the parts: "The parts, and how code and data mix").

### The data: `src/timeline.json`

```
{ "v": 1, "about": "<words>",
  "chapters": [ { "key": "ring", "name": "Ring", "a": 0, "b": 24 }, ... ],   // CH as it was: key, name, start, end
  "start": { "<param>": <number or "$name">, ... },                          // keyed at 0 (a set's resting value never leaks)
  "ev": [ { "t": <story s>, "on": <lane>, "what": <kind>, ...its fields, "note": <words> }, ... ] }
```

Events are a studio sequence's (`{ t, on, what, ... }`, `tools/studio/engine/e6s_seq.js`), in story seconds, `t` from 0 to
36000. The kinds (`TL_KINDS`, `tools/engine/e3_story.js`) and what each makes in the story:

| `what` | `on` | fields | made as |
| --- | --- | --- | --- |
| `show`, `hide` | a set | `dur` (1 when unsaid) | `ramp(set_a, t, t + dur, 0, 1)` (or 1, 0): the studio's own kinds |
| `ramp` | a param | `dur`, `from`, `to` | `ramp(on, t, t + dur, from, to)` |
| `key` | a param | `v` | `key(on, t, v)` |
| `jump` | a param | `from`, `to` | `key(on, t - 0.01, from); key(on, t, to)` (a step param's change) |
| `cam` | `camera` | `set`, `view`, `spin`, `ease`, `nudge` | `cam(t, set, view, spin, ease, nudge)`: a waypoint (`ease: 'spin'`: a turn) |
| `label` | `labels` | `set`, `at`, `html`, `dur`, `cls` | `label(set, at, html, t, t + dur, cls)` |
| `line` | `panel` | `line`, `dur` | the panel's element `data-line="<line>"` comes in at `t` (out at `t + dur`, else its chapter's end) |
| `cue` | `sound` | `name`, `set`, `at`, `opt` | `sfxCue(t, name, set, at, opt)` |

`show` and `hide` are the studio's kinds (a sequence shows and hides items). The rest are the story's own, because the
studio has none of them: no step param (the studio's items have no params), no story camera with waypoints and turns, no
story label anchored to a set's point, no panel line, no shell sound effect (the studio's sounds are items). A value field
(`from`, `to`, `v`, `spin`) is a number or `"$name"`: a value the story's code works out from its data at load
(`tlRun(..., vals)`; hello's `$L1`, `$A0`, `$B0`: the first shortcuts' level, the people at A and B), so the file never
holds a number the data computes. `note` (words, at most 200) says why; it is never timing (left out of the fingerprint,
below). Unknown fields, a missing field, a kind not in the table, a `$name` the story does not give and any event past the
5000th are faults (`tlNorm`, in the story and in Node alike).

Where it lives: `packages/<key>/src/timeline.json`, which the build reads (`tools/engine/timeline.mjs` `read`: a fault
fails the build, each named with its place) and pastes after the sets as one line, `const TIMELINE = { v, chapters, start,
ev, fp };` (the events as `tlNorm` puts them, their notes kept; `fp` the FNV-1a fingerprint of that canonical form: the
order of events at one time kept, about, the events' notes and spacing left out, so a note changed leaves every copy's
saved timing standing). So no device fetches anything new (the data is in `main.js`, which every device already has and
the index fingerprints), a story's events are checked before a device sees them, and the studio reads the same line out of
`main.js` (`extract`). The build also checks the data against the story's own text and sets (`storyFaults`): a `line`
event whose `data-line="<name>"` the story's text lacks (asked while every `data-line` there is a plain word), a panel line
two events time, and a set (a show's or hide's `on`, a camera move's, label's or cue's `set`) the story has none of fail
the build; a `data-line` no event times is said as a warning (it never shows; a copy may take a line out). A param, a
point and a `$name` in `start` are known only on a device: `tlCheck` and `tlRun` say them there. The file has one form
(`format`: a chapter and an event a line, fields in their kind's order), which `bake.mjs` writes.

### The parts, and how code and data mix

`//#use TL_KINDS tlNorm tlChapters TLX` before `CH`, then `const CH = tlChapters();`; after the story's `const wp = []`,
`cam` and the chapters' panel, `tlRun(wp, cam, vals, code)`; `//#use tlLines tlCheck tlBuild tlRun tlAt tlApply` beside
`buildCamera` (hello: `packages/hello/src/engine/e3_story.js`). Each part's floor is 312 (`PART_FLOOR`); `tlChapters`,
`tlBuild`, `tlRun` and `tlApply` need `TIMELINE` (`NEEDS_DECL`: a story without `src/timeline.json` that takes one is
refused with *write src/timeline.json*).

- `tlRun` puts the panel's `[data-line]` elements into the chapters' items (`tlLines`, in the page's order, their times
  `Infinity` until an event gives one), checks the events against the story (`tlCheck`: a set, param, panel line or point
  the story lacks leaves its event out, said with `console.error`, which a test sees; a label's or cue's `at` word is one
  of its set's `anchors` or a point the set labels itself), says a `start` entry whose param the story lacks or whose
  `$name` gives no number (`console.error`, and that entry is left out) and a panel line no event times (`console.warn`),
  and builds them (`tlBuild`).
- `tlBuild(ev)` makes everything timed afresh: every key of `TR`, the camera's waypoints, the sound cues and spans, the
  story labels, the panel lines' times; then the start values at 0, each event's call, then the story's own code (`code`),
  then sorts the tracks and builds the camera. Anything timed made before `tlRun` would be lost when a copy builds its own,
  so `tlRun` says so with `console.error`.
- Code beside data: `code` runs after the events, each time a timeline is built, and makes what is worked out rather than
  placed (hello's chain of pulses along the path, the shortcuts' snaps as the rewiring ramp passes each link's level). It
  follows the data through `tlAt(on, m)`, so a retimed ramp carries the code's changes with it. `m` an object of fields
  finds the first event on the lane, in time order, that has them (hello: `tlAt('ring_rw', { from: 0, to: '$L1' })`, the
  shortcuts' ramp among the lane's three): a retime never changes them (the studio's Timing moves events and sets lengths
  only), so the code follows the right event however the lane's events are reordered or one of them deleted (then `null`,
  and the code makes nothing of it). `m` a number is the m-th event on the lane in time order, which follows a retime only
  while the lane's events keep their order: use it only for a lane of one event. A story keeps any timed code it wants
  there; one that keeps all of it as code takes none of these parts.

Who takes them (`takenby.mjs`):

<!-- takenby: list e3_story:TL_KINDS,tlNorm,tlChapters,TLX,tlLines,tlCheck,tlBuild,tlRun,tlAt,tlApply (tools/engine/takenby.mjs) -->

| Area | Parts | Taken by |
| --- | --- | --- |
| `e3_story` | `TL_KINDS`, `tlNorm` | `@story-film` (greenleaf, infection, soil3d, starter-film; the film template), `@story-std` (24: airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, hello, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template), airports |
| `e3_story` | `tlChapters` | none |
| `e3_story` | `TLX`, `tlLines`, `tlCheck`, `tlBuild`, `tlRun`, `tlAt`, `tlApply` | `@story-film` (greenleaf, infection, soil3d, starter-film; the film template), `@story-std` (24: airports3d, cdk5live, endo3d, exhubs, exposome3d, exring, future, hello, micro3d, muscle, mutation3d, ovary3d, pass3d, pet3d, picnic, ppicell3d, qubits3d, starter-body, starter-cell, starter-data, starter-net, starter-protein, starter-zoom, topo3d; the template, the globe template, the network template, the cell template, the protein template, the body template, the zoom template, the data template), airports |

<!-- /takenby -->

### A copy plays its timeline (the arrangement's `timeline`)

The copy's arrangement (above, "The arrangement") gets one field: `timeline: { v: 1, from: <TIMELINE.fp>, ev: [...] }`,
written by the studio (below). `arrApply` (`tools/engine/e7_app.js`) calls `tlApply(A.timeline, drop)` first, on every
device that plays the copy: the copy's events are checked as the story's are and built in place of the story's own by the
same `tlBuild`, then taken as the story's own for the rest of the arrangement (`arrTimed`: its keys, waypoints, cues and
labels taken afresh, so a chapter length or a moved key still applies on top). A timeline whose `from` is not the story's
`TIMELINE.fp` now (the story's data changed since) is dropped as `'timeline'`; an event it cannot build as
`'timeline:<i>'`. A copy is anyone's who may write to the relay, so its label words go in only as the story's own labels'
words or cut down to text with `<b>`, `<i>` and `<br>` (`tlNorm`'s `trust`: no other markup, no script, ever comes in
from a copy; a story's own `src/timeline.json`, reviewed in git, may hold any). No timeline, or the story's own events: the
story's own (built again only if a copy's was built). Nothing
new goes into the room: the copy's name is the station's `st.<id>.arr` as before, and each device reads the copy itself,
so `FORMAT` is unchanged. A copy is a separate place for edits (`<key>-copy` on the relay), so the story's own file stays
as it is in git until the bake.

### The studio's side, and why the copy itself

The studio still refuses to open a story's copy as a scene (`tools/studio/engine/e4_files.js`: two editors writing one
layout). It does not need to: *Timing* on a copy's row (the Scene tab, Copies of stories; a page whose relay it may write
to; never with `&visit`; a headset shows it greyed, *Timing (on a page)*) reads the story's `TIMELINE` from its `main.js`
and the copy's arrangement (`HOST.arrange.read`), and opens the events in the lane view as a sequence of its own
(`TLS.q`, never an item of the scene); *Save* reads the arrangement afresh and writes it back through the shell
(`HOST.arrange.save`) with only its `timeline` changed, as the story's own editor writes it, so the copy's other edits and
whoever made them are kept. No `<key>-timeline` scene: it would be a second place for one story's edits, which the copy
already is. A timing equal to the story's own takes the field out. Only the kinds above come in: the studio's items,
behaviours, trigger cubes and sound items never (they cannot go back into a story). The story's `main.js` is read fresh,
past every cache (`?fresh=`, `no-store`), so the copy's `from` is the fingerprint the site serves now. A copy whose timing
was made on an older timeline opens with the story's own events and *Save* offered at once, which takes the old timing out
(or saves the new one). `docs/agents/studio.md`, "A story's timing in the lane view".

### The bake: `node tools/engine/bake.mjs <key>`

Reads the copy's timing (`<key>-copy` on the relay, or `--copy <name>`; the relay `NOTES_RELAY` or `--relay`, its
password `BAKE_TOKEN` or `NOTES_TOKEN`, sent as a header and never printed; or `--file` with a copy's `layout.json`, its
arrangement or its timeline) and writes its events into `src/timeline.json`, keeping the file's chapters, start and about,
in the one form. It prints the differences (each event *moved* with its old and new time and the amount, a length changed,
*added*, *removed*; events paired by everything but their time, length and note) and names the copy's other edits, which
stay the copy's. An event keeps the note of the story's own event it pairs with (a copy saved before a note changed does
not bring the old one back). `--dry` writes nothing; `--check` exits 0 when the file holds the copy's timing (its events
are the file's, notes aside: before the bake only for a copy equal to the story's own, and after the bake and the build,
when the copy's `from` is the story's old fingerprint, too) and 1 while it does not; a bake of a copy whose events the file
holds already writes nothing; `--build` runs the story's build and the scan after writing; `--root` bakes into another
checkout. Refused, with the reason and nothing written: a copy made on another timeline of the story whose events the file
does not hold (its `from` is not the fingerprint of `src/timeline.json` now: open its Timing again, which starts from the
story's own, and save), an event that is not one (`tlNorm`'s reason), an event naming a set, param, panel line or
`$value` the story's own timeline never names, or showing or hiding a set the story's own never shows or hides (it could be
the copy's mistake, and the story would leave it out), a label whose words bring markup the story's own labels do not have
(the copy plays them cut down to text), a panel line shown twice, a copy of another story, a copy with no timing; a
`--relay` address with a user or password in it (the password goes in `BAKE_TOKEN`; the relay is printed without one).
Exit codes: 0 done (written, nothing to write, a dry run, `--check` held); 1 refused, `--check` not held, or the build
after it failed; 2 a wrong call, no `src/timeline.json`, a faulty file, or the relay not reached or answering with an error.
The relay is only read: once the story is built with the timing, the copy's `from` is the old fingerprint, so the copy
drops its timing and plays the story's own, which is now the same.

### The proof (7 December 2026)

Against `dev` at bcaff26, in a scratch copy with VERSION 312 stamped by `release.mjs`:

- hello on the data: `TR`, the waypoints and turns, the sound cues (as a set: the data's come first now, then the code's,
  so an older hello copy's `cues` edits, kept by their place in the list, find another cue there and are dropped by their
  `was`; no copy with cue edits is known),
  the story labels, the panel lines' times, `CH`, `T_END`, `storyState` and `storyCam` at six times: the same as before;
  `same --keys hello`: 0.00% at every paused moment on desk and phone (explore mode differs by itself, base against base
  1.91% and 0.33%); `panelsame --keys hello`: 0 differ (43 moments, 39 clicks).
- `node tools/engine/test-timeline.mjs` (63 checks): reading and writing the data, a copy's label words cut down, the
  5000-event cap, the build's checks against the story's text and sets, the fingerprint (notes left out), the build's line,
  and the bake's differences, `--dry`, `--check` before and after the bake, the notes kept, its three file forms, the relay
  (an in-process one; an address with a user or password refused) and its refusals.
- `node tools/engine/test-bake.mjs --app <a copy with release 312>` (40 checks, Playwright, a relay of its own): a hello copy
  retimed through the lane view's own paths (drags, an Alt copy, the arrow keys, the length field, Delete) by known
  amounts, saved, played (`#hello&arr=hello-copy`, nothing dropped, its timed parts differ from the story's own), baked
  from the relay into a made-up app and built there; the baked story plays exactly as the copy did (every key, waypoint,
  turn, cue, span, label, panel line, chapter, the end, state and camera at seven times), `--check` then holds, and the
  copy on the baked story drops its timing and plays the same; a copy on an older timeline opens with *Save* offered; a
  copy's `<img onerror>` label plays as text, and the snaps follow the shortcuts' ramp moved past the lane's others.

airports (step 18, against `dev` at c28a483): its ten chapters, `start` (`globe_a`) and 97 placed events are
`packages/airports/src/timeline.json` (the panel's 41 placed lines, the globe's 36 ramps and 4 keys, 16 sound cues),
written from the story's own calls by a scratch script and `timeline.mjs`'s `format`. What it works out stays code in
`tlRun`'s last argument: the airports' labels (its own `label(i, html, h, ...)`, an airport and a pillar's height, so no
`label` events), the path's keys, labels, legs and cues, the betweenness labels, the closures' steps (`ST.robSteps`,
following the data's ramps by `tlAt('globe_rnd', { from: 0, to: 1 })` and `tlAt('globe_tgt', { from: k, to: k + 1 })`),
and the camera's waypoints (places on the globe, `[t, lat, lon, height, tilt, heading]`, not a set's named views, which
is all a `cam` event names; its own `cam` maps a copy's `cam` events to that form), built by its own `buildCamera(wp)`
(the waypoints sorted and the longitude unwrapped), which `tlBuild` calls. The code empties the lists it fills
(`ST.hopEnds`) at its start. Its legend's lines (one a community, their times worked out) keep `data-at` beside the
`data-line` ones; the outro's lines carry a `dur` to 215.95, so they go as the hand-written story's did. Proof: a
scratch comparison of `TR`, the waypoints, `CH`, `T_END`, the cues, the labels, the panel items, `ST.hopEnds`,
`ST.robSteps`, the path, `storyState`, `storyCam` and `camAt` at 584 times, and the room's state: the same as the base;
`same --keys airports` 0.00% at every moment on desk and phone; `panelsame` 0 differ; `xrsame` 0 of 14135 values; the
smoke block `airports` in a copy at release 313. The code ends by sorting the sound cues by time
(`SFXQ.cues.sort((x, y) => x.t - y.t)`; `tlBuild` puts the data's first, as in hello), which gives back the hand-written
story's list in its order (compared in order, not only as a set), so an airports copy's cue edits, kept by their place
in that list, keep their cue.

### The templates (7 December 2026)

Both templates, `tools/packages/template/` and `tools/packages/template-globe/`, moved onto the data, so that a new story
starts on it (`tools/packages/AUTHORING.md`, section 4). Each has a `timeline.json` beside its `build.mjs` (copied to
the package's `src/timeline.json`: `AUTHORING.md`, section 2) with its two chapters, its `start` values and every timed
change its `buildStory` made in code (the template: 20 events, the orb's camera, show, ramps, two cues, a label and the
panel's lines; the globe template: 22, the Earth's show and camera views, two cues, the two labels and the panel's lines), in
the form `timeline.mjs`'s `format` writes (which since then writes an empty object as `{}`). Its `e3_story.js` makes
`CH` with `tlChapters()`, names the panel's lines (`data-line`) where they had `data-at`, and calls `tlRun(wp, cam, {},
() => { ... })` with an empty code argument: nothing in either template is worked out from the data, so no timed code
stays. (Since F3, 8 December 2026, both are the parts `CH` and `storyRun` of the groups `@story-std` and `@story-end`:
"The standard story and explore mode".) Proof, each template built as a made-up package against `dev` at ecd9497 (the same scratch copies before and
after): the timed state the same at 19 times on desk and phone (`TR`, the waypoints and turns, the cues and spans, the
labels with their elements, the panel items' `at` and `out`, `CH`, `T_END`, `storyState`, `storyCam`; no console
error); `same.mjs` 0.00% at every story moment on desk and phone (explore differs by itself); `panelsame.mjs` 0 differ
(43 moments, 39 clicks); `check.mjs --load --phone` ok; `test-groups.mjs` (101, the template's timeline pasted, `tlRun`
taken and called, no `CH` of its own, refused without its `timeline.json`) and `test-globe.mjs` (77, its labels and the
legend's lines read from its `TIMELINE`) pass.
## The narration as data (the airports pilot, 7 December 2026)

The owner (7 December 2026): "do as much of it now but only change it for the airports story for now". A story on the
timeline as data can keep its narration's timing beside its chapters and events, in `src/timeline.json`, instead of the
two tables `NARRATION_SYNC` and `NARRATION_ENDS` in its `engine/e3_story.js`. airports is the only story of the app's that
does; every other story keeps its tables in code, and its build is the same as before (`all.mjs --check`). Since F6 (8
December 2026) both templates do too, so every story made from one starts with its narration as data ("The templates'
narration (F6)", below).

### The data: `narration` in `src/timeline.json`

```
"narration": { "about": "<words>",
  "sync": [ [<recording s>, <story s>], ... ],     // NARRATION_SYNC as it was: the recording's clock against story time
  "ends": { "<chapter key>": <recording s>, ... } } // NARRATION_ENDS as it was: where each chapter's words end (slideVoice)
```

- Between `start` and `ev`, in the file's one form (`format`): the pairs a chapter a line, a new line past 96 characters,
  `ends` on one line. `about` says where the times come from (airports': a person's recording, measured with ffmpeg's
  silencedetect; never written by `narrate.mjs`).
- Checked (`checkNarration`, in `check`, so a fault fails the build with its place): only the fields `about`, `sync` and
  `ends`; `sync` at least two pairs of two times of 0 or more, each pair after the one before in both times; `ends`
  numbers of 0 or more, each named by a chapter of the file.
- Pasted (`pasteText`): `narration: { sync, ends }` after `fp` in the `const TIMELINE = {...}` line (the about left out).
  The narration is not in the canonical form, so the fingerprint is the one it was: an airports copy's saved timing stands.
  A copy's timing never holds the narration (the recording does not move when its events do), and `bake.mjs` keeps the
  file's narration as it keeps its chapters and about.

### The part and the build's checks

- `tlNarration` (`tools/engine/e3_story.js`): `const NARRATION_SYNC = TIMELINE.narration.sync.map(p => p.slice());` and
  `const NARRATION_ENDS = Object.assign({}, TIMELINE.narration.ends);`, copies of their own, since a copy's arrangement
  changes the two in place (`arrApply`), as before. The story writes `//#use tlNarration` where its tables stood (before
  `//#use storyT narrT T_END`). `NEEDS_DECL` `TIMELINE`; `PART_FLOOR` 321 (shell 320 went out without it), in the floors'
  literal with the others: `"needs": 321` or later in `story.json`. 321 is the release expected to carry it: if the shell
  that first carries `tlNarration` goes out under another number, raise its floor in `PART_FLOOR` (the build then refuses
  airports' `needs` below it) and airports' `needs` with it, rebuild and scan. The shell and the package go out in one
  push: `node tools/release.mjs --check` fails while any package in `packages/index.json` needs a newer shell than the
  release stamps (a page refuses such a package, the first story too), so a push of airports ahead of its shell is
  caught by the cheap checks; a normal run of `release.mjs` only warns (`tools/live.mjs` makes such a package on purpose).
- The build (`tools/engine/story.mjs`) fails a story whose `src/timeline.json` holds a narration while its engine files
  do not take `tlNarration` (*write //#use tlNarration where NARRATION_SYNC and NARRATION_ENDS stood*), and one that takes
  `tlNarration` while its file holds none.

### The tools that write it

- `node tools/voice/narrate.mjs <key>`: for a story whose `src/timeline.json` holds a narration, the new pairs and ends go
  there (`narrationWrite`: the sync and ends replaced, the about and the rest of the file kept, the file checked before it
  is written, a bad table refused with the file left as it was), then the build and the scan as before; for every other
  story the tables in code, as before.
- `node tools/pace.mjs <url> --write <key>`: the same for the pace's pairs (`sync` only; `ends` stay as they are).
- airports' own times are a person's recording: neither tool is run on it (no Kokoro, no new render for the pilot). So
  at the pilot the data path was tested only on a copy of airports' file (`test-timeline.mjs`: `narrationWrite`, a
  two-language `ends` as `narrate.mjs` hands it over). Since F6 it is proven end to end on a story made from the template
  with a real Kokoro render (below, "The templates' narration (F6)"). A story that moves its narration into the data
  still runs `narrate.mjs --dry` first, which prints the file's `narration` as it will be written (`narrationLines`) and
  writes nothing; a story in two languages likewise (its `ends` the later of the two).

### The studio's lane: the spoken lines (read only)

A copy's *Timing* (`tools/studio/engine/e7i_timing.js`, `e7h_seqview.js`) shows, for a story whose timeline holds the
narration with a voice laid out (its `ends` written: airports', or a synthetic voice's; F6: a story on its own clock or a
reading pace has none and shows no lane, nothing being spoken), a lane *Voice (read only)* pinned above the event lanes (the view one lane taller for it; the event lanes past
its height scroll beneath it: Shift and the wheel, or the wheel over their names): a block a spoken line, from its panel
line's time in the story's own events to the next spoken line of its chapter, the chapter's last to where its words end
(`ends`, taken to story time through `sync` as `storyT` takes it, at least 0.5 s; a chapter with no end: its end). Its
words are the line's `data-say`, else the line's own text (markup, buttons and `${...}` left out, read past braces in its
strings and templates nested in it; `data-say=""` and a line with no letter are silent; `.credits` left out; F6: a line
whose `data-line` a helper writes, `data-line="${line}"` as the templates' `step(...)` and `legendHTML`, by its name
among a call's or an array's quoted arguments, the words its other quoted arguments, `tlArgs`), cut to the block's width
as measured. They are the words `narrate.mjs` would read, not a transcript: a human recording such as
airports' says them its own way, and the lane's name says *the panel's words*. It is the story's own voice, so a drag of
a panel line in the copy moves the event and leaves the voice where the recording has it: the lane shows where a retimed
line now falls against the words. No hit, no drag, no Undo; *Save* never writes it. `seqViewState().voice` and
`STUDIO.timing().voice` say what it holds (the bake test).

### The proof (7 December 2026)

Against `dev` at ecd9497 (release 320), in scratch copies stamped release 321 by `release.mjs` (the base too, so the
stamp does not differ):

- The runtime tables: `NARRATION_SYNC` (38 pairs), `NARRATION_ENDS` (8 chapters, their key order too) from the new
  `main.js` through `tlNarration` in a vm, against the old `e3_story.js`'s tables: the same entry for entry (`===`);
  `TIMELINE`'s print unchanged (`d4bb6396`) and the rest of `TIMELINE` as before. In the page: `NARRATION_SYNC`,
  `NARRATION_ENDS`, `T_END`, `CH` with each chapter's recording times, `storyT` and `narrT` at several times,
  `slideVoice` of every chapter, the keys of `TR` and the camera's legs: the same.
- Pictures: `same --keys airports` 0.00% at every moment on desk and phone; the page at `APP.t` 5, 30, 60, 100, 140, 175,
  200, 225 and opened at `#airports&t=60` and `&t=150`: 0 pixels differ but in the shell's *Shared* button's box, where
  the new page against itself differs as much (the shell's own text, not the story).
- `node tools/voice/check.mjs airports`: the same verdicts and words before and after (26 FAIL lines on both: a known red
  result, `docs/agents/testing.md`; the check expects a synthetic voice, and airports' slideshow stops before a chapter's
  words end, as it did). It proves the change moved nothing, not that the check suits a human recording.
- `node tools/engine/test-timeline.mjs` (83 checks: the narration's faults, its form byte for byte, the paste, the
  fingerprint, `narrationWrite` with a two-language `ends`, a bake keeping the narration); `node tools/engine/test-bake.mjs
  --app <a copy at 321>` (an airports copy's Timing with the voice lane, its lines and times, no hits, a drag leaving it,
  the view one lane taller and its lanes scrolled, the words read past nested templates);
  `packages/airports/src/test-globe.mjs` (its pins read the file's narration; `main.js` names `tlNarration` and holds no
  table).
- The build's refusals tried in scratch copies (the part missing, the part without the data, `needs` 320).

### The templates' narration (F6, 8 December 2026)

`docs/plan-2026-12-08.md`, row F6: narration as data in both templates, proven end to end with a synthetic voice on a
scratch copy. Tools and templates only: no shared part's text changed, so `engine.js` is the same (`pack.mjs --check`), no
`PART_FLOOR`, no shell release, no `FORMAT`; every story's `main.js` and `src/program.json` are byte for byte the same
(`all.mjs --check`: no story of the app takes `@story-std`).

- **The group.** `@story-std` (`tools/engine/groups.mjs`) takes `tlNarration` where F3 put `NARRATION_SYNC` (the story's
  own clock), still 64 parts, in the order the program needs (`CH`, then `tlNarration`, before `T_END` and `chNarrT`;
  pinned in `test-groups.mjs`). A story made from a template states nothing for it: `//#use @story-std` reads the
  timeline file's narration. The part `NARRATION_SYNC` stays in `engine.js` for a story built from the template between
  338 and F6, whose `main.js` names it (its next build asks for the narration, below). Its comment there still names the
  F3 way, to change with the next change of `e3_story.js` that is released: `engine.js` runs only when it matches the
  `MODS_FP` that `tools/release.mjs` stamps into `index.html`, so a comment's change alone there stops every story until a
  release. `defaults/e7_app.js`'s comment (only in a story made from a template from now on, no built file) says where a
  recording's timing lives since F6.
- **The data.** Both templates' `timeline.json` hold `"narration": { "about": ..., "sync": [[0, 0], [40, 40]], "ends": {} }`
  between `start` and `ev`, in the file's one form: no recording yet, the story's own clock (what F3's part made of the
  chapters), and no ends (`slideVoice` 0, as before). The story plays the same: `NARRATION_SYNC` the same pairs,
  `NARRATION_ENDS` `{}` where it was undeclared (`slideVoice` and `arrApply` read either alike). Its `about` says what the
  two fields are, that `narrate.mjs <key>` writes them (`new.mjs` puts the story's key in for `<key>`) and that the last
  pair moves with the chapters; it stays true after a voice is written (`narrationWrite` keeps it).
- **The build's checks.** `check` (`tools/engine/timeline.mjs`) fails a narration whose last pair's story time is not the
  last chapter's end (within 0.01 s): `T_END` is that pair's recording time, so a story whose chapters were lengthened and
  its pairs not would end early (or run on past its chapters). The message gives the pair to write with no recording
  (`[[0, 0], [<end>, <end>]]`) and the tools that write a voice's or a reading pace's. airports' file passes it (216 and
  216). A story that takes `tlNarration` (the group) while its file holds no narration fails with the line to write,
  the end worked out from its chapters (`tools/engine/story.mjs`).
- **The readers.** A panel line the data times (`data-line`) carries an empty `data-at` (`tlLines`) and its time in the
  story's own items (`ST.items`, `tlBuild`). `tools/voice/narrate.mjs`, `tools/voice/check.mjs`, `tools/narration.mjs`
  and `tools/pace.mjs` read `+data-at`, so every such line was read at its chapter's start: the template's five title lines
  all at 0, the voice laid out wrong and `check.mjs` red (three FAIL lines on the trial story with the old readers). Each
  now takes a `data-line`'s time from `ST.items` (a line no event times, which never shows, is left out) and reads every
  `data-at` line as before, so no other story's reading changes. `narrate.mjs --dry` prints the file's narration as it
  will be written (`narrationWrite(..., true)`, `narrationLines`) in place of the code tables, for a story whose
  narration is data; a fault in the file (read once before any voice is spoken) or a voice laid out on the served page's
  older chapters is said in the check's own words, exit 1, nothing written (the fix round). Where the story's timed
  elements cannot be read, the four readers say how many `data-line` lines then read at their chapter's start. `tools/voice/check.mjs` jumps to lines in a story of under 24 lines too (its pick, `i % 1 === 3`,
  took none there).
- **The studio and the bake.** `bake.mjs` reads and keeps a template story's narration as airports' (nothing changed in
  it). The voice lane (`tlVoice`, `stories/studio.js`: a shell release) shows only once a voice is laid out (`ends`
  written): on the template's own clock nothing is spoken, and the words a voice would read move with their panel lines
  (`narrate.mjs <key> --lines` lists them). It reads a line's words from `main.js`'s text; a line whose `data-line` a
  helper writes (the template's `step(...)`, the globe template's `legendHTML`) is found by its name among that call's or
  array's quoted arguments (`tlArgs`; an occurrence inside braces, the line's event in the pasted `TIMELINE`, is passed
  over), its words the other quoted arguments, a colour and a line's name left out. `narrate.mjs` and `check.mjs` read the
  page itself. `test-bake.mjs` proves it on a story made from each template (below).

The proof (8 December 2026, the worktree at 7be07ea8 plus this change, a scratch copy under the session's scratchpad):

- End to end with a synthetic voice: `node tools/packages/new.mjs f6voice --title "A voice trial" --build` in the copy,
  the copy served; `narrate.mjs f6voice --phonemes`: 8 lines read, 1 left out (`.credits`), each at its line event's time
  (0.6, 1.6, 3, 6, 12; 20.6, 21.5, 28), where the old reader put all of them at 0 and 20; `--dry`: the narration as it
  will be written, the file unchanged; the real run (Kokoro-82M v1.0, `af_heart`, set up as `tools/voice/README.md`'s
  "Setup (once)" says, in `~/kokoro`): `audio/narration.mp3` (47.3 s, 0.36 MB), the file's `sync` (9 pairs, the story
  0:40 to 0:48) and `ends` (`title` 21.5, `grow` 38.85; silencedetect 21.41 and 38.76) written, the about and the rest
  kept, built (`TIMELINE` holds them) and listed (the index names the recording); `node tools/voice/check.mjs f6voice`:
  all 14 passed (each line 0.3 s after its cue, each chapter's words ending where `NARRATION_ENDS` says, the clock
  following the sound, six jumps, both slideshow stops). The recording is unheard.
- `tools/voice/check.mjs airports` with the new readers: still the 26 FAIL lines of the known red result
  (`docs/agents/testing.md`), now against each line's own time.
- `node tools/engine/test-timeline.mjs` (88: the last pair's check, both templates' files, the dry run and
  `narrationLines`), `node tools/engine/test-bake.mjs` (85: a story made from each template in a made-up app with a
  relay of its own; each plays its file's narration, the template's own clock and a voice's pairs written by
  `narrationWrite`; the voiced copy's Timing shows the spoken lines, its `step(...)` line among them, each at its line's
  time, a chapter's last to where its words end through the voice's pairs, and the copy on its own clock no voice lane;
  the globe template's `legendHTML` and `step(...)` lines' words found by their names (`tlArgs`); a panel line dragged and saved,
  baked from the relay, the narration in the file byte for byte, built, `--check` holding),
  `node tools/packages/test-new.mjs` (both templates: the narration in the file and in `TIMELINE`, `tlNarration` taken,
  the build's two refusals), `node tools/engine/test-groups.mjs` (the pin and the order).
- Untested on a headset: a story made from a template, with or without a voice (nothing of the headset changed).

## The globe parts (7 December 2026)

The owner (7 December 2026): "globe cam is also a good idea since there will be more globe stories, labels and legends
sounds like something every story needs ... i want the template for new stories to be ready for this kind of story".
The airports story's globe, camera, labels and legend became shared parts; airports, pass and the exposome take them
(their pictures unchanged: below), and a new globe story takes them with a few `//#use` lines and options
(`tools/packages/AUTHORING.md`, "A globe story"). Every part named here has `PART_FLOOR` 320 (shells 318 and 319 went out without them; `tools/engine/story.mjs`,
`GLOBE_PARTS`): a story that takes one says `needs` 320 or later. The parts that read the story's options need it to state
`GLOBE` (`NEEDS_DECL`: `globePose`, `applyCamera~2`, `globeToView`, `globeFromView`, `globeSetCam`, `orbit~2`, `flyTo~2`,
`orbitStep~2`, `orbitZoom`, `orbitDrag`, `collabSetView~3`, `globeXR`); the build says how (`DECL_HOW`).

### The options: `GLOBE = globeOptions({ ... })`

A globe story states `const GLOBE = globeOptions({ ... })` in its `engine/e2_scene.js` (before the parts that read it), or
in the set file that draws the globe, which the set harness then draws too (airports' `sets/globe.js`, since 7 December
2026: a set file comes before the engine files in `main.js`, and `globeOptions`, a function declaration, is there already).
Unsaid, each is the airports story's look (`tools/engine/e2_scene.js:2385`):

| Option | Unsaid | What it is |
| --- | --- | --- |
| `r` | 1 | the globe's radius in the scene's units (heights are in radii) |
| `land`, `lakes`, `grid` | true | the land (else all sea), its lakes, the lines every 30 degrees |
| `atmosphere` | true | the glow round the edge |
| `ocean`, `ground`, `coast`, `lines`, `rim`, `glow`, `glowA` | airports' | the colours, `[r, g, b]` from 0 to 1, and the glow's strength |
| `sun` | `[-0.55, 0.42, 1]` | where the light comes from, in the view's frame (over your left shoulder) |
| `near`, `far`, `dragLat` | 0.9, 5, true | the headset's zoom (heights above the surface) and its east-west drag over cos(latitude) (`globeXR`) |
| `zoom` | `[0.35, 5]` | the heights a page's wheel and pinch and a shared view may take (`orbitZoom`, `collabSetView~3`) |
| `explore` | `[26, -55, 3.5, 0, 0]` | explore mode's first view |
| `views` | `{}` | named views `[lat, lon, height, tilt, heading]`: a timeline `globe` event's `view`, a `globeSet`'s camera views |
| `places` | `{}` | named points `[lat, lon, height]`, a `globeSet`'s anchors (labels, sounds) |
| `placeH` | 0.004 | a place's or a point's height above the surface where it gives none (`globeSet`; a place's own 0 is 0) |
| `flyLat` | `[0.85, -70, 75]` | `flyTo`'s latitude: times `[0]`, within `[1]` and `[2]` (the place a little above the view's middle) |
| `dragSpeed`, `maxLat` | `[0.2, 0.35, 3.4]`, 80 | a page's drag (`orbitDrag`): degrees a pixel `[0] * (height + [1]) / [2]`, the latitude within +-`maxLat` (north stays up: the heading is not read; the headset's drag is the shared `dragGlobe`'s) |

### The parts

`tools/engine/e2_scene.js` (the look, `@globe-look`, and the camera on a page, `@globe`):

- `GLOBE_LAND` (2376): Natural Earth's land and lakes (`GLOBE_LAND`, `GLOBE_LAKES`, about 133 KB of base64: moved
  unchanged from `packages/airports/src/sets/model.js`); the shell keeps it out of `engine.js`, in `globe-land.js` ("The
  land, a file of its own", below).
- `globeOptions` (2385), `globeBytes` (2403), `globeRings` (2410): the options; the rings decoded.
- `globeW` (2429): the land picture's width (4096 where the chip takes 8192 and the screen is big, 2048 in a headset).
- `globeMask(W, o, cpu)` (2433): the land as a W x W/2 mask, made a step at a time (`step()`: the canvas, the land, the
  lakes, then 256 rows read back a step; `all()` at once); `cpu`: a `willReadFrequently` canvas (the exposome's).
- `globeTexture(mask, W, caps, aniso)` (2469): one channel (red on WebGL 2), mipmaps, anisotropy `aniso` or up to 8.
- `globeGLSL` (2480), `globeMaterial(tex, o)` (2483), `atmosphereMaterial(o)` (2524): the surface's and the glow's
  shaders, the airports story's, their colours from the options (`grid: false` drops the lines).
- `globeSphere(mat)` (2563), `globeAtmosphere(mat, order)` (2566): the meshes (the glow's sphere and its ring turned to
  the viewer; draw order 5 unsaid, the exposome's 30).
- `globeLight(renderer, cam, mw, rig, gm, am, sun)` (2583): in a draw hook, the glow's middle and size and the sun, the
  camera read from its `matrixWorld` (never recomposed, v228), the rig's turn in a headset.
- `globeShows(p, c, r)` (2596): 1 for a point in front, 0 behind the globe, a fade over 3% of the radius at the edge (a
  set's `shows`, which `labelFade` asks).
- `globeXYZ(lat, lon, h, r)` (2605), `globeLL(v)` (2614), `globeKm` (2617): places (lon 0 towards +x, 90 E towards -z).
- `globeSet(K, o, name)` (2623): a plain globe as a set (`SETS.earth = K => globeSet(K, GLOBE, 'earth')`;
  `SETS.earth.prep = () => globePrep(GLOBE)`, `globePrep` 2670: one step of its land in the load): faded with the set,
  lit, `anchors` from `o.places`, `point('48.2_16.4')`, `shows`, its views `default` (`o.explore`) and each of `o.views`
  for the engine's `cam` and explore mode.
- `globePose(lat, lon, h, tilt, heading)` (2674): the airports story's `cameraPose`; `applyCamera~2` (2696): a story
  view's globe view whole from `v[12]`-`v[16]`, explore mode's tilt and heading from `orbit.cur[6]`, `[7]`.

`tools/engine/e3_story.js` (`@globecam`, the legend, the timeline):

- `globeToView(c)` (788), `globeFromView(v)` (796): a globe view `[lat, lon, height, tilt, heading]` as the engine's
  `[lon + 90, lat, (height + 1) r, 0, 0, 0]` and back.
- `globeCam(wp, t, c, way)` (798): a waypoint `[t, lat, lon, height, tilt, heading, way]`; `globeSetCam(wp)` (803): the
  `cam` a story gives `tlRun` (a set's named view as a globe view, turned by its spin).
- `buildCamera~4` (807): the waypoints in time order, each longitude unwrapped to the short way from the one before, or
  on eastward however far for `way: 'east'`.
- `globeCamAt(t)` (820): the view at t, eased (`smooth`), the height on a log scale (with no waypoint at all,
  `GLOBE.explore`: a story with no `globe` event and none from its code); `storyCam~3` (837): the engine's view
  with the globe view in `v[12]`-`v[16]` (tilted: turned to the camera's own direction, for the headset's `xrPlace`);
  `setYaw~2` (852): a globe never turns to meet the camera.
- `labelFade(L, c)` (855): a label fades as its point slips behind its set's body where the set has `shows` (the camera
  taken into the set's frame, the set's matrix inverted once while it stays as it was, not once a label a frame);
  `placeLabels` and `placeLabelXR` ask it where it is taken.
- `label` (141): a string `at` that is no anchor of the set is looked up by the set's `point(at)` (a place `'48.2_16.4'` on
  a `globeSet`, an airport's code on airports'), so a timeline `label` event can pin a label to a set's point.
- `legendHTML(items, out)` (867): `<ul class="legend">`, a line a `[colour, words, at]` (colour CSS or `[r, g, b]`; `at` a
  number for `data-at`, a string for `data-line`); the page's panel and the headset's (`drawStoryEl`) draw it. The
  timeline's check (`tools/engine/timeline.mjs`, `storyFaults`) counts a quoted word last in an item written out in
  `legendHTML([...])` as a panel line, so a `line` event naming a legend's line passes and a mistyped one is still
  reported; a legend of items made elsewhere (`legendHTML(ITEMS)`) lets any quoted word of the story's text count.
- `TL_KINDS` (588), `tlNorm` (611), `tlCheck` (684), `tlBuild` (701): the timeline's `globe` kind, `{ what: 'globe', t,
  view }` (a name of `GLOBE.views`) or `{ what: 'globe', t, ll: [lat, lon, height, tilt, heading] }` (3 to 5 numbers, a
  height over 0), and `way: 'east'`; exactly one of `view` and `ll`; built by `globeCam` into the camera lane (the studio's
  lane view shows its name or place, `tools/studio/engine/e7i_timing.js`).

`tools/engine/e4_explore.js` (`@globe-orbit`): `orbit~2` (499: opens at `GLOBE.explore`), `flyTo~2(lat, lon, h)` (505:
the latitude 0.85 of itself within -70 and 75: `GLOBE.flyLat`), `orbitStep~2` (515: the height eased on a log scale,
written into `orbit.cur`, no new array a frame), `orbitZoom(f)` (523: within `GLOBE.zoom`), `orbitDrag(dx, dy)` (526:
slower close to the surface, `GLOBE.dragSpeed` and `GLOBE.maxLat`), `globeOrbitFrom(ts)` (533: explore
opens where the story's camera is; a headset keeps a tilted moment's turn), `collabView~3` and `collabSetView~3` (542,
550: the shared view as a globe view, rounded, a new array each call: the room's client keeps what it is given; a view
from the room within `GLOBE.zoom`).

`tools/engine/e5_xr.js`: `globeXR` (1536): `XR_NEAREST`, `XR_FARTHEST` and `XR_DRAG_LAT` stated from the options (the
stated names the headset's parts read; `hooks.mjs` does not count a part's statement of them as a replacement).

### The groups (`tools/engine/groups.mjs`, pinned in `test-groups.mjs`)

| Group | Area | Parts |
| --- | --- | --- |
| `@globe-look` | e2_scene | `GLOBE_LAND globeOptions globeBytes globeRings globeW globeMask globeTexture globeGLSL globeMaterial atmosphereMaterial globeSphere globeAtmosphere globeLight globeShows globeXYZ globeLL globeKm` |
| `@globe` | e2_scene | `@globe-look`, `globeSet globePrep globePose applyCamera~2` |
| `@globecam` | e3_story | `globeToView globeFromView globeCam globeSetCam buildCamera~4 globeCamAt storyCam~3 setYaw~2 labelFade` |
| `@globe-orbit` | e4_explore | `orbit~2 flyTo~2 orbitStep~2 orbitZoom orbitDrag globeOrbitFrom collabView~3 collabSetView~3` |

`legendHTML` and `globeXR` are named alone.

### Who takes what

The groups and the parts named alone (`takenby.mjs`; the groups table under "Groups" has the same groups' takers):

<!-- takenby: list e2_scene:@globe-look,@globe e3_story:@globecam,labelFade,legendHTML e4_explore:@globe-orbit e5_xr:globeXR (tools/engine/takenby.mjs) -->

| Area | Parts | Taken by |
| --- | --- | --- |
| `e2_scene` | `@globe-look` | exposome, pass, starter-zoom; the globe template, the zoom template |
| `e2_scene` | `@globe` | airports (`-globeSet` `-globePrep` `-applyCamera~2`) |
| `e3_story` | `@globecam` | airports, airports3d (`-globeCamAt`) |
| `e3_story` | `labelFade` | `@globecam` (airports, airports3d), the globe template |
| `e3_story` | `legendHTML` | airports, airports3d; the globe template |
| `e4_explore` | `@globe-orbit` | airports, airports3d (`-flyTo~2` `-orbitDrag` `-orbitStep~2` `-orbitZoom`) |
| `e5_xr` | `globeXR` | airports, airports3d |

<!-- /takenby -->

What each does with them:

- airports: `GLOBE` (in `sets/globe.js` since 7 December 2026, with `AM`), `@globe -globeSet -globePrep`, `@globecam`, `legendHTML`, the shared `label`, `@globe-orbit`,
  `globeXR`; 22 `globe` and 2 `label` events in its `timeline.json` (`packages/airports/src/README.md`, "The globe parts").
- pass: `@globe-look` (its pasted `buildScene`, the airports story's, builds the globe with it and lights it with `globeLight`).
- the exposome: `@globe-look` (`sets/globe.js`: `globeMask` in the load's steps, `globeTexture` at anisotropy 4, the
  materials, meshes and light; its cut of airports' `model.js`, `EXPO_GLOBE`, went).
- the globe template, `tools/packages/template-globe/` (7 December 2026, the review's fix round): the template with the
  Earth as its set (`sets/earth.js`: `globeSet`, `globePrep`, a View control), `GLOBE` and `@globe-look` in its own
  `engine/e2_scene.js`, a two-chapter story with a label on a place by name and one by number and a legend
  (`labelFade`, `legendHTML`), explore mode on the Earth; copied and built it is a working story
  (`tools/packages/AUTHORING.md`, section 13).

The land in `engine.js`: `GLOBE_LAND` and `GLOBE_LAKES` (about 133 KB of base64) are parts, so `engine.js`, which every
story's load fetches and the service worker caches, grew from 561,515 to 741,659 bytes (gzip 186 KB to 267 KB, about
+80 KB) for the three stories that draw a globe. Accepted on `dev` (the review, 7 December 2026); the same day the land
became a file of its own, fetched only by a story that names it (below).

### The land, a file of its own (`globe-land.js`, 7 December 2026)

The owner's "do all of these now" (7 December 2026), part 4 of the framework. The part `GLOBE_LAND` stays where it is
(`tools/engine/e2_scene.js`, in `@globe-look`), every build pastes it as before, and every program put together is byte
for byte what it was (the stories' `main.js` did not change: their `//#use` lines name it as before). Only the shell's
copy moved: `tools/engine/pack.mjs` writes it into a file of its own beside `engine.js`, and the shell fetches that file
only for a story whose text names it.

- `pack.mjs`'s `AWAY` (`{ globeLand: { file: 'globe-land.js', parts: { e2_scene: ['GLOBE_LAND'] } } }`; since 25 December
  2026 also `filmLayer`, `film-layer.js`: "The film layer"): the parts kept
  out of `engine.js`, by the name of the shell's module that holds them. `engineText()` leaves them out; `awayText(name)`
  writes the file, `HOST.globeLand = { parts: { e2_scene: { GLOBE_LAND: <text> } } }` and nothing else; `pack.mjs` writes
  and `--check`s both files (so `all.mjs` and `release.mjs --check` do). `packed()` still gives every part, the land too:
  what `check.mjs` and `all.mjs` put together from the sources is unchanged. `awayFor(text)`: the modules of `AWAY` whose
  parts a story's text names on a `//#use` line. The drift check (`pack.mjs`, `--check` too) refuses an `AWAY` part that is
  missing, one whose name another parts file also has (the shell finds the file by the name alone), and an `index.html`
  whose `HOST.mods` does not list the same file (`FILES`) and the same names (its line `const AWAY = {...};`, JSON), or
  whose test of a `//#use` line is not `pack.mjs`'s word for word: `awayFor` and `HOST.mods.away` both test a name with
  `named(n)` (escaped by `esc(n)`), and `drift()` finds `pack.mjs`'s two lines, `const esc = ...;` and
  `const named = ...;` (their source, `Function.prototype.toString`), in `index.html` as they are (the review's
  finding, 7 December 2026: two copies of one regular expression could drift, and the smoke block `engine`, which compares
  the two choices for every story, is not among the cheap checks).
- The shell (`index.html`, `HOST.mods`): `globeLand: 'globe-land.js'` is a module as `engine` is (its fingerprint in
  `MODS_FP`, stamped by `tools/release.mjs`; a file of another release refused; a failed fetch asked again at once by
  `load(name, true)`). `HOST.mods.away(text)` is `awayFor`'s test (the same two lines, checked by `drift()`; the smoke
  block `engine` also compares the two choices for every story); `HOST.mods.join()` adds the parts of each such module that has come to `HOST.engine.parts`, called as
  `engine.js` or the land comes and by the loader (a test's stand-in comes by no load).
- The loader (`HOST.loadLate`): with the story's text fetched, it asks for `engine.js` and the files the text names at
  once (`Promise.all`), not one after the other, so a globe story's first opening on a page waits for no extra round
  trip; a file that did not come is *Could not load the <key> story* and asked for again at the next opening, one
  refused (another release's) is the refusal of a story too new, as for `engine.js`. Then `join()` and `assemble` as
  before. Untested on the Quest (the review, 7 December 2026, an accepted risk): how long a globe story's first opening
  takes there, and a flaky network, which now has two files to fail where it had one (either failing is *Could not
  load*, and the next opening asks again). With the service worker installed both are in its cache from the install
  (`SHELL`), and `sw.js`'s `fresh()` answers a shell file from that copy when the network fails or has not answered in
  4 s, so only a page without its worker yet (a first visit) meets the network alone. To measure on the next headset run.
- In `tools/app-files.mjs` (the list of the app's files, since 17 December 2026): from it `sw.js` `SHELL` (so it is there
  offline: the install takes it with the shell), the relay's `APP_FILES` and `SHELL_FILES`, the page's `HOST.mods` table,
  the shell's id, the overlay's `APP_TOP`, `tools/live.mjs`'s and the smoke's release-step copies. A change to the land
  is a shell release, as a change to a part is.
- `tools/engine/story.mjs`'s proof (each build's `--check`) runs `engine.js` and then each file `awayFor` names, joins
  their parts as the shell does, and puts the story together with that: airports, pass and the exposome are their whole
  programs byte for byte.
- Sizes as released (bytes; gzip -9): `engine.js` 750,667 (269,558) at v320, 620,439 (204,996) at v321 with the land
  out and the framework's part 2 parts in (616,728, 203,845, on the branch at `dev` 00a9615 before the merge), 625,522
  (206,709) at v323 with `NETG`; `globe-land.js` 134,426 (63,358), unchanged since v321. So every story's opening loads
  about 64 KB less over the wire and parses about 130 KB less; a globe story's first opening on a page loads about the
  same, in two files fetched side by side.
- `HOST.mods.away` runs one regular expression a part name over the text: under 1 ms for zoom's 2.2 MB text in Node, before any
  fetch; not measured on the Quest.
- The proof (7 December 2026, against `dev` at 00a9615, in scratch copies; this branch's stamped as release 321 by
  `release.mjs`, as a page refuses an `engine.js` its `MODS_FP` does not name): every build's `--check`
  (`all.mjs --check`, 31 builds: each program put together by `late.mjs` and by `engine.js` with the land joined is the
  whole program byte for byte); `tools/engine/test-globe.mjs` 77 of 77, `packages/airports/src/test-globe.mjs`,
  `packages/pass/src/test-sets.mjs` and `packages/exposome/src/test-data.mjs` passed; the smoke blocks `engine`,
  `airports`, `pass`, `exposome`, `stick moving` and `developer mode` ok; `node relay/test.mjs` 1,722 checks passed (every
  file `SHELL` names served); `tools/update.mjs` from `dev` to the branch all good (airports opened offline from the
  cache, its land with it). Pictures (960 x 600, the page, no service worker; `same.mjs`'s method at set story times):
  airports at 20 and 60 s and `same.mjs` at a quarter, half, three quarters and explore: 0 pixels differ; pass at 200 and
  230 s (the globe): 0; the exposome at 480, 510, 540 and 570 s (Europe, A map): 0 (a first run showed a few hundred
  pixels in airports and pass that a second run did not: the settle's timing; pass at 150 s is its live fish). The set
  harness (`shot.mjs`, `--no-info`) on pass's and the exposome's `globe` sets: 0 pixels differ (it pastes the land from
  the sources, as before; airports' globe set is not drawn alone, "The set harness"). `pack.mjs --check` with a wrong
  `AWAY` line in `index.html` fails and names it, as does (the fix round) a changed or missing `const esc` or `const named`
  line there, fed to `drift()` in memory. Smoke ran only on that stamped scratch copy, since an unreleased tree's page
  refuses the new `engine.js` (its `MODS_FP` names the last release's): after the release (`VERSION` and
  `release.mjs`), run the smoke blocks `engine`, `airports`, `pass` and `exposome` once on the released tree, and
  `tools/update.mjs` from the release before.

What `PART_FLOOR` checks: the new parts above (320). The parts changed in place keep their names and their new ways are
not told apart from the old (`label` and `sfxPos` given a set's point, the timeline's `globe` kind in `TL_KINDS` ...
`tlBuild`): a story leaning on them needs 320 unchecked, except where a new part comes with them (a set's point is a
`globeSet`'s, a `globe` event needs `globeCam`). A story's `SEARCH_KEY` (`initKeys`) is checked (`SEARCH_KEY_FLOOR`
320), as are an `XDEF` field `'int[]'` (`LIST_KIND_FLOOR`) and the new row kinds (`ROW_FLOOR`).

### The proof (7 December 2026)

Against `dev` at 79aa4eac, in scratch copies stamped release 318 by `release.mjs` (before the floors moved to 320):

- pass and the exposome: pictures at their globe chapters (pass 150, 175, 200 s of story time; the exposome 410, 435,
  470 s) at 960 x 600 and 640 x 400: 0 pixels differ; `same --keys pass,exposome` within what base against base gives;
  `xrsame` 12,020 and 27,124 values, 4 and 2 differ: only the globe shader's program keys (pass has it twice, faded with
  its set and not; its text writes `0.02` where the old wrote `0.020`: the same numbers); the smoke blocks
  `pass` and `exposome` ok; `packages/pass/src/test-sets.mjs` (it now loads `@globe-look` into its sandbox) and
  `packages/exposome/src/test-data.mjs` pass.
- airports: 16 moments and explore mode at 960 x 600 and 5 at 640 x 400: 0 pixels differ; its labels on show the same
  (words, place, times); `panelsame` 0 differ; `xrsame` 14,135 values, 2 differ (the shader's key); the smoke block
  `airports` ok (its tilted-moment check reads `globeCamAt`); `test-globe.mjs` all passed; `test-bake.mjs` 40 of 40.
- `node tools/engine/test-globe.mjs` (48 checks, no browser): places, poses, the unwrap both ways over the date line and
  east, the easing and the log height, `globeSetCam`, `storyCam~3`, `globeShows` and `labelFade` (a turned, a scaled
  globe, a turned world), explore's zoom limits and `flyTo`'s latitude, the legend, the timeline's globe events.
- A scratch globe story made from the template as `AUTHORING.md` says (the generic camera, `globeSet`, a place label, a
  legend, explore mode): built, opened, its labels placed and faded, no page errors (not committed). The review found the
  guide's steps short of a working story (the template's `orb` left in `buildStory` and `SCENES`); the fix round shipped
  the globe template instead, and `test-globe.mjs` (77 checks since) also runs `globeSet` with the whole look (the land's
  mask handed in), `label` and `labelFade` through the engine's own `anchorOf`, a story with no waypoint, explore's
  options, the timeline check's legend lines, and builds the globe template as a made-up package (the whole program
  compiles, `--check`, `needs` 319 refused and 320 taken).

## The part-reach record (7 December 2026)

The owner's word (7 December 2026, the framework's part 2): a change to a shared part must show which stories' programs
it changes. A late story's `main.js` holds only its own text (`//#use` lines and all), so a change to a part changed
`engine.js` alone, and nothing in git said which stories it reached.

### What a build writes: `src/program.json`

Every story's build (`tools/engine/story.mjs`, `programText`, `programCheck`) writes, beside `src/shape.json` and like it
outside the package's fingerprint (the scan leaves `src/` out: no device gets it), a small file:

```json
{
  "about": "...",
  "own": "6db5457094af1666",
  "defaults": ["e1_head","e5_xr"],
  "takes": [],
  "parts": {
    "e1_head": ["D2R","$", "..."],
    "...": []
  }
}
```

- `own`: the first 16 hex digits of the SHA-256 of the story's own text (its engine files as the build reads them, a
  default's text among them, its sets and what it takes from other stories, its `//#use` and `//#from` lines left out),
  normalised as `progdiff` normalises it (`tools/engine/hooks.mjs`'s `norm`: `//` comments out, spaces folded, lines
  trimmed, blank lines dropped). A comment or spacing changes no record.
- `defaults`: the engine files the story takes from `tools/engine/defaults/`; `takes`: the other stories' files its build
  takes (uses, `(cut)` for one taken up to a marker); `parts`: each engine file's `//#use` names in order, one line an
  area, so `grep -l '"xrPlace"' packages/*/src/program.json` lists the stories that take a part.
- No times, no paths, LF only; the same sources give the same bytes. Everything in it is read off the story's `main.js`
  and sources, so the record changes when `main.js` does, and only then.
- A default (`tools/engine/defaults/*.js`) is the stories' own text, not a part: an edit to one still rewrites `main.js`
  and `src/program.json` of every story that takes it (16 records for `defaults/e1_head.js`). Such an edit is an
  integrator's step on `dev`, committed with `all.mjs`'s writes, never made in a story's branch.

Until 17 December 2026 it also held `program` and `lines`, a fingerprint of the whole program put together. A change to a
part's text alone then rewrote every record of a story that took it (the three.js stage 1 commits 3e3375e9 and 4a6ebc23
touched 32 records and no `main.js`): a shell change written into the stories' folders, which a story's branch must not
touch and which conflicts with every story branch open at the time. The choice (plan row EC): the record keeps only what
the story itself decides (its own text and the names it takes), and which stories a part's change reaches is computed
from those names when it is asked for (`tools/engine/reach.mjs`, below), not stored. Moving every record into one shared
file was ruled out, since a story's branch writes its own record; keeping `program` but no longer checking it would have
let the records drift and be rewritten by whichever story built next.

A write refreshes it when it differs (`wrote packages/<key>/src/program.json (the story's own text changed: <old> ->
<new>)`, or *the first record*, or *the own text the same, its parts or takes recorded anew*); `--check` fails while it is
missing or out of date, with the line `PROGRAM_MOVED` matches. `--full`, `--sets` and `--uses` neither read nor write it.

### What `tools/engine/all.mjs` says, and `tools/engine/reach.mjs`

`node tools/engine/reach.mjs [--since <commit>] [--json]` compares the parts' code (`norm`, comments and spaces aside) in
`engine.js` (and `globe-land.js`) as committed at `<commit>` (default `HEAD`: what is not committed yet) with the parts
the sources pack now (`pack.mjs`'s `packed()`), and names each part changed, new or gone, and the stories whose record's
`parts` take one; a changed kit reaches every story that takes the part holding `//@@KIT@@` (`K`). A review of a commit
runs it in a checkout of that commit with `--since <commit>^`. A record names a part as the story's `main.js` does, so a
part reached through an alias (`ALIAS`, below) reaches the stories that still name its old name, listed `<area> <old>
(now <part>)`.

`all.mjs` (a write and `--check`) ends by naming the stories whose own text changed (the records before and after, or
the builds' `--check` lines) and those that take a part changed since `HEAD` (`--since <commit>` for another), and the
proofs to run against a copy from before the change:

```
parts changed since HEAD: e2_scene LV; taken by <keys>
programs changed (the story's own text, src/program.json: <keys>; a part they take: <keys>): <keys>
  against a copy from before the change (git worktree add <before dir> HEAD), what changed: node tools/engine/progdiff.mjs <before dir> <keys>
  then prove each the same: node tools/engine/same.mjs <before dir> . --keys <keys>
                            node tools/engine/panelsame.mjs <before dir> . --keys <keys>
                            node tools/engine/xrsame.mjs <before dir> . --keys <keys>
  and on the headset, each story whole: node tools/bench/bench.mjs whole <keys>
```

(and *first part-reach records* for stories with none yet). A changed part is a changed program by definition, so
`progdiff` shows what changed rather than proving it the same; `same`, `panelsame` and `xrsame` prove the behaviour, and
the whole-story run on the headset is the device's word. `tools/packages/publish.mjs` takes a conflicted `program.json`
as written by the build (it builds again after a merge) and commits the records of the stories that read the published
one.

### The proof (7 December 2026)

- `node tools/engine/test-groups.mjs` (15 checks of the record): the same text twice, LF only, no path or time; its
  fields, one line of parts an area; a comment leaves both fingerprints, code added to the whole program changes
  `program` and not `own`, code added to the story's own text changes `own`; `programCheck` on no record, a current and
  a stale one; and a made-up package built by hello's build (`--root`): `--check` fails on the missing record with the
  line `all.mjs` reads as *missing*, the first write says *the first record*, `--check` then passes, a comment added to
  an engine file keeps the record, a line of code fails `--check` with the line read as *changed*, and the write records
  the new program.
- By hand: `FLOW_BOLD = true` written `!0` in `tools/engine/e6_panels.js`: `all.mjs --check` named the 21 stories that take
  it with the proofs, and a write rewrote their records; written back, the records came back; a comment added to the
  part changed none.
- The second round of one-line parts ("The clean-ups": `FIT`, `CAM_ALIAS`, `SCENE_SHORT`, `narrationFile`,
  `hasNarration`, then `frameLife`) changed 16 and 12 records' `own` and `parts` and no `program`: the same proof
  `progdiff` gave (0 for all 26).
- 17 December 2026 (plan row EC), the record without `program`: `test-groups.mjs`'s record checks (now: a part's code
  changed leaves the record byte for byte, the own text changed changes `own`; the made-up package's `--check` lines as
  before); `node tools/engine/test-contract.mjs` (the reach: engine.js on disk against the sources is no change, a part's
  code changed names exactly the stories whose record takes it, a comment names none, the kit reaches all 32). By hand,
  in a scratch copy: `LV` in `e2_scene.js` given one more name: `all.mjs` wrote `engine.js` and `stories/studio.js` and
  no `packages/` file, and named the stories with the proofs (write and `--check`); committed, `reach.mjs --since HEAD~1`
  named them again and `reach.mjs` alone nothing.

## The engine contract (plan row EC, 17 December 2026)

The owner, 16 December 2026, asked where the stories and the shell stand on independence. A story the engine puts
together (`story.json` `engine`) ships only its own text and the names of the parts it takes; the parts come from the
shell's `engine.js`. A story's `main.js` can outlive the engine it was built against (a package published to the relay by
`tools/packages/publish.mjs`, a device's cache, a story branch merged after an engine change), so the engine promises not
to take a name away.

- `node tools/engine/pack.mjs` (a write and `--check`) refuses, writing nothing, an engine in which a name is missing
  that any `packages/*/main.js` takes on a `//#use` line (read by area, after its `//#from` line), or that a released
  story took: the kept list, `tools/engine/kept-names.json`, every name by parts file, only ever added to by
  `node tools/engine/pack.mjs --keep`, which `tools/release.mjs` runs at each write. The refusal names the stories, or
  says *a released story took*, and the remedy.
- The remedy for a part renamed, merged or moved within its file: `ALIAS` in `pack.mjs`, `{ <area>: { <old name>: <the
  part's name now> } }`. `assemble()` (`tools/engine/late.mjs`) reads an alias as its part (a fourth argument); `engine.js`
  carries `ALIAS` as `HOST.engine.alias`, and its `assemble` uses it when the caller passes none, so the shell's call
  (`E.assemble(txt, E.parts, E.kit)`) is unchanged. The Node callers (the builds' proof in `story.mjs`, `check.mjs`,
  `all.mjs`, `arch.mjs`) pass `packed().alias`. Refused as well: an alias whose old name is a part again (drop it), one
  whose part is gone, one in no parts file, and one leading to a part kept out of `engine.js` (`AWAY`: the shell fetches
  `globe-land.js` by the names on a story's `//#use` lines, so it would not for the old one), and a `main.js` that names
  both an old name and the part it is aliased to (or two old names of one part) in one parts file: `assemble()` would
  paste the part twice.
- Builds still use the parts by their names now: a story's own engine files are moved to the new name when a part is
  renamed (`parts.mjs` knows no aliases), so an alias serves only `main.js` files built before.
- A name taken out of the kept list by hand only when no release ever carried it (one added on `dev` and dropped before a
  release). The engine's API number (`pack.mjs` `API`, `story.json` `engine`) stays 1: an alias needs nothing new of a
  story.
- The proof: `node tools/engine/test-contract.mjs` (28 checks, about two seconds): the sources pass; a part renamed is
  refused with the stories named, and passes with an alias; a kept name lost is refused; the four bad aliases refused; a
  made-up `main.js` naming an old name and its alias's part refused, the old name alone through;
  `assemble` with and without the alias; `engine.js` carries `ALIAS` and its three-argument `assemble` puts hello together
  as `late.mjs` does; and the reach (above), an aliased part changed reaching the stories that name its old name. By hand, in a scratch copy: `//#part MOLC` renamed `MOLC2`: `pack.mjs`
  refused, naming drawlab's, starter-protein's and starter-zoom's `main.js`; with `ALIAS = { e2_scene: { MOLC: 'MOLC2' } }`
  it wrote `engine.js`, and drawlab's old `main.js` was put together with `MOLC2`'s text.

## The network viewer (V1, 8 December 2026)

The owner (8 December 2026, evening): "if we create a unified network viewer for the stories it should also be used by
the network viewer in the studio scenes i guess so we do not write that twice?" (`docs/plan-2026-12-08.md`, "One network
viewer for stories and the studio"). V1 moved the layer above the data and drawing parts (`NETG`, `NETK`, `NETD`,
`LABELD`, `DRAW`) out of the studio's Data network (`tools/studio/engine/e6zp_dnet.js`, 1,148 lines before, 495 after)
into two shared parts. The studio is their first user and takes them by name (`tools/studio/taken.txt`); no story takes
them yet (V3, v347, made a starter for network stories, `new.mjs --net`; no published story is on it). Every story's `main.js` and `src/program.json` stayed byte for byte
(`all.mjs --check`); `engine.js` grew from 638,239 to 710,245 bytes (210,658 to 234,798 gzipped at level 9), the two
parts with their comments.

### `NETVS` (`e1_head`): the view state, the hints, the card's fields and the controls as data

Plain JavaScript with no three.js and no page (as `NETK`), so `tools/nets/test.mjs` runs its very text in Node; nothing
runs until called, and `DRAW` is read only with `typeof` (the links' budget). What it holds, each the same as it was in
the studio:

| Name | What | Was (e6zp_dnet.js) |
| --- | --- | --- |
| `norm(x, r, mid)` | the view's fields put on `r`, each optional one only when good, never `null`; the look held within `LK` and kept only off 1; `mid(r)` runs after `lay` (the studio's `sync` stands there, so its record's field order stays) | `normDnet`'s view fields |
| `sel(v)` | a selection `{ fp, n (at most SEL, 12, each once), at }`, or `null` | `normWr` |
| `LK`, `LKK`, `lkOf`, `lkTo`, `lv`, `lookOf`, `sameLook` | the six look ladders (node size and brightness, picture size, link thickness and brightness, name size), each naming NETD's field | `DN_LK`, `DN_LKK`, `dnLkTo`, `dnLv`, `dnLookOf`, `dnSameLook` |
| `hints(P)`, `hintCols(P)` | the pack's hints (step 17), each checked against the pack; the text columns to decode first, one a frame | `dnHints` |
| `show(D, r)`, `sameShow` | what the view and the hints make of it: the layout drawn (one without the hubs), the kinds on and in a selection, the layers, the hidden nodes' mask (kept while it is the same) | `dnShow`, `dnSameShow` |
| `view(P, r)` | the pack as the view shows it (sizes by a column or by links, colours by a column) | `dnView` |
| `name`, `values`, `num`, `kindName` | the node card's fields | `dnName`, `dnValues`, `dnNum`, `dnKindName` |
| `mk`, `mkNot`, `lay` | what NETD is made with; another remakes it | `dnMk`, `dnMkNot`, `dnLay` |
| `controls(c)` | the viewer's controls as data, in the pane's order: `{ id, kind ('seg', 'toggle', 'step', 'num'), label, text, value, ladder, dev, opts: [{ id, key, v, label, on, sw, dis }] }`, or a note `{ kind: 'note', text, tone, dev }`. `dev`: this device's (the sharp pictures and names near you), never the view's. An opt's `id` is the studio's block id without `dn:`; `dis` that its press would change nothing (a ladder's end) | `dnetBlocks`' rows |
| `press(key, v, c)` | a press's change: a patch of the view (a field `undefined` goes), or `null` | the `ITEM_ACT` edits |

`c` (for both): `{ r (the view), P, H (hints), S (show's, as drawn now), kc (each link kind's colour), big, marks (the map's
labels made), st (NETD's `stats()`, `null` while nothing is drawn), dev ({ pics, names }) }`. The studio makes its pane's
blocks from `controls` (`dnBlock`: a seg or toggle a row, a step a row of three with its value in the label, the links a
row, a note a faint line) and sends each press through `press`, then `setRec` (Undo); its own rows (the folder, *Selection
for*, the width, Turn, the selection's state) stay its own. A story makes its `PANES` rows from the same list and keeps the
view in `XDEF` fields (V3).

### `NETV` (`e2_scene`): the live viewer

`NETV.make(o)` makes a viewer on hooks; the part's header lists every hook. In short:

- `view()` (the view, read each frame and compared by reference: a new object each change), `scale()` (metres a layout
  unit), `sel: { get, set }` (the selection's store: the studio's `wr.<id>` or `DN.own`), `now()` (the clock a selection's
  `at` is read on).
- `src: { page(i), get(name, init), bundle(b), image(s) }`: picture pages, a fetch, a bundle's name, a node's own picture
  file (the studio: the scene's files through the relay, from the source's folder).
- `frame: { mid, parent, holder, touch, chk, fit }`: where NETD's group goes, the card's and the tip's parent, the network's
  pose, the studio's world keys, the fitted box. `touch(holder)` comes in every frame whose `update` moved or added
  something under NETD's group (NETD's `moved()` count changed: each frame of a glide and its last, where `gliding()` is
  already false, the thick links made or dropped, a labels' page made; V1b), never every frame for nothing: a drop of the
  thick links is told too (nothing left to place, one walk more), prep's stand-in band (made and let go in one call) is not.
- `usable()`, `tag()` (the tip: a studio tag), `warm(o)` (optional: without it the card and NETD's prep compile on the
  renderer given, with `GL.scene`'s lights), `dev`, `fx: { act, buzz, link, why }` (sounds only through
  the host's effects; links through `HOST.link` unless given), `note(i, what)`, `changed()`.

The viewer `v` keeps its state as fields (`state`, `why`, `P`, `H`, `show`, `net`, `ms`, `sel`, `selW`, `hov`, `cardK`,
`draws`, `pic`, `said`, `armed`, `card`, `text`, `tip` ...), which the studio's `it.dn` is: `reset(key)` (another source,
`gen` up), `take(buf)`, `load()` (one stage a call: `verify` a slice of the hash a call, `read`, `hints` a column a call,
`make`, `marks` a part a call, `prep` a piece a call, `ready`, where a changed view is applied: the layout glides, another
look remakes), `step(now, cam, drawn, here, hv)` (NETD's frame, the selection, the card placed and drawn again only when
what it shows changes, never for a move, the tip), `restyle()`, `relabel()`, `dev(k, on)`, `picFor(i)` and `bigBlob(i)`
(the 512-pixel picture by one byte-range request, 32 MB at most), `nodeAt`, `hit(rc, best)`, `press(h, c, shift)`,
`select(n)`, `open(i)`, `say(text, t)`, `dispose()`. Module level: `NETV.hit(rc)` (every usable viewer; a hit is plain
fields `{ id, i, part, dist, point }`, its viewer `NETV.of(id)`), `ray(rc, c)` (a hand's pick every 100 ms at most:
`c.dnH`, `c.dnT`), `pressHand(c)`, `pagePoint(rc, other)`, `release(c)` (the link asked for, opened as the trigger comes
up: `c.dnGo` the viewer's id, `c.dnGoI` the node, so a viewer let go meanwhile is not held and opens nothing), `all`.
Another pack (`reset(key)`) lets go of the old one's asked link and words. One viewer's link waits for its second press at a time: asking on another card lets the
first go and draws it again at once (in the studio before, the first card's words still said *press again*, though a
press there no longer opened, until something else drew that card again).

Rules it keeps: nothing allocated a frame (a hit is made only when a pick runs, at most every 100 ms a hand or a page's
pointer); one loading stage a frame (the host runs `load()` once a frame across its viewers); the card is never drawn
again because the network moved; draw hooks read only `camera.matrixWorld`; GL and HOST read only with `typeof`.

### The network viewer outside editing

V2 (8 December 2026; `docs/plan-2026-12-08.md`, V2): the API a host takes once, the studio first and V3's stories unchanged.

- **`NETVS.pose(x)`**: the node card's shared place as a host keeps it, `{ p, q, ts, h }` (`p` 3 numbers within 1 km to the
  millimetre, in the card's parent's frame; `q` 4 numbers normalised to 4 decimals; `ts` a whole number of the host's clock
  when moved by hand, optional; `h: 1` only while held) or `null` when it is not one. `NETVS.samePose(a, b)`: the same place
  (`p` and `q` only, as every comparison of a move by hand leaves `ts` and `h` out; `null` and `null` the same).
- **The shared card** (`o.card: { shared: true, move(pose), can() }`; absent: the card beside the network, as before, and a
  story's card is never shared unless the story asks). The card gains a top band (512 by 48 pixels in the viewer's colour,
  drawn once; its cross at the right end, so with a shared card the cross is on the band, not on the words) and *Back*
  beside the cross (its own mesh, shown only while the card stands away; both faces). Parts a hit names: `band`, `back`, and
  as before `card`, `link`, `close`. A hand's grip anywhere on it (`NETV.grip(c, h, M)`, `carry(c, M)` each frame,
  `letGo(c)`) carries it with the hand, upright (its turn about the parent's vertical only), its offset kept; a page's press
  on the band (`pageGrab(h, rc)`, `pageDrag(rc)`, `pageUp()`) drags it in the plane facing the view through where it was
  taken. Held, the viewer writes through `move` ten times a second (`h: 1`) and once as it is let go (no `h`, the place as
  written, so its echo changes nothing); *Back* (`cardBack`, a press on `back`) calls `move(null)` and glides it beside the
  network. The host gives its stored place back through `v.card.shared(pose | null, glide)` (from the room: gliding 250 ms
  there; ignored while this device holds it; the same place changes nothing). `v.card.pose()` is the place in effect. A
  move, a glide or Back never draws the card's canvases again (`draws`); `can()` false refuses taking and Back.
- **The gates** (`o.gate: { grab(), view() }`): whether a hand or a drag may carry the network now (the host carries it:
  NETV only reports, `v.canGrab()`) and whether its view may be changed now (`v.canView()`); none given, neither. The studio:
  `visitMove(it)` and `editOn() || dnViewAny(it)`.
- **The card of your own** (`o.own !== false`; `o.title()` the network's name on it): the node this device pressed last on
  any viewer (`MINE`, module level: one a page), whatever others select since; `NETV.own()` gives `{ id, i, fp, ok, name,
  pic }` (`ok`: its pack still the one drawn) or `null`, `v.card.own()` the same when it is that viewer's. Its picture is
  fetched as the card's is, one request for both when they show the same node (each takes the other's while it holds or
  fetches it). Shown in a headset as the menu page `netcard`, *Card* (`HOST.menuPage`, added while a viewer with one is
  made, taken away with the last; also a row of a room's limited menu: *Show it here*, which selects its node as a press
  would, and *Forget it*), and on a page as a small panel at the lower left (`.netv-own`, `NETV.ownEl()`: written only as it
  changes, hidden in a headset session). Never stored, sent, in a `state()` or Undo; let go with its viewer or another
  source. It is on unless the host says `own: false`: a V3 story that makes a viewer gets the menu's fifth tab *Card*
  (the tabs' words drawn at 20 px instead of 24 while there are five) and the page's panel; one that wants neither passes
  `own: false` (the `netcard` page is added while any viewer with one is made, so one such viewer is enough for the tab).
- **Proof**: `tools/nets/test.mjs`'s NETV block makes a second viewer with a shared card (taken by a hand and by a page's
  drag, written held and let go, its echo, Back, no redraw), its gates, the card of your own and the menu page through a
  stub `HOST.menuPage`.

### The groups and the floors

`@netview-data` (`e1_head`: `NETG NETK NETVS`) and `@netview` (`e2_scene`: `DRAW LABELD NETD NETV`), pinned in
`tools/engine/test-groups.mjs`; the studio takes them by the groups on its own `//#use` lines (`engine/e1_head.js`,
`engine/e2_scene.js`; its build resolves a group as a story's does, `tools/studio/build.mjs`). `PART_FLOOR` 339 for `NETVS` and
`NETV` since V2 (V1 made them 337; V3, v347, raised both, with `NETD`, to 347: "Network stories (V3)", floors; V2's API, `pose`, the shared card, the gates and the card of your own, 339 (after F3's 338): for another
release, change it in `tools/engine/story.mjs`); `NEEDS_DECL`: `NETV` reads
`NETVS` and `NETD` (`DECL_HOW` names the groups). NETD itself is unchanged but for `moved()` (V1b: a count, nothing drawn
differs).

### The proof (8 December 2026)

- `node tools/nets/test.mjs`: `NETVS` in Node (the view's clamps and field order, a selection's checks, the ladders and
  the links' steps, the hints of the pack with kinds and of one without, `show` with the hubs' layout and the layers' mask,
  `view`, the card's fields, the controls' rows and words as the studio's pane says them, and every control's press as the
  controls say it: a seg's choice on afterwards, a switch flipped, a step moved); `NETV` in Chromium through stub hooks on
  the pack with kinds (the stages one a call, a ray from the eye meeting a node, a press selecting it at the host's clock,
  the card drawn once and not again for a move and a turn, its cross, link and words met where it draws them, the link
  opened at once from a page and asked first from a hand, then opened on the trigger's release, shift in and out, the tip's
  name set once, a hand's pick kept 100 ms, nothing met while not usable, a layout glide and a remake, `dispose`); V1b:
  NETD's `moved()` growing for thick links made and dropped and through a glide and the same through the viewer's stages
  (prep's stand-in band), NETV touching the holder in every frame of a glide, its last one too, then not every frame, and
  once in each frame a labels' page is made (64 caller's labels a row wide), in no other.
- `node tools/engine/all.mjs --check`: every story byte for byte; `node tools/studio/build.mjs --check`,
  `node tools/engine/pack.mjs --check`; smoke `studio datanet` and `studio dnetconv`; `collab --datanet`.
- Untested on a headset: the memes and `datanet` plans' frame times against NA's (within 0.2 ms), the card, the tip and
  the link in a worn headset.

## The standard story and explore mode (F3, 8 December 2026)

The trial of 8 December 2026 (`docs/plan-2026-12-08.md`, row F3) found the template's two engine files mostly plumbing:
about 1.5 lines of `//#use` lines, hand-written engine code and "a story with its own writes ..." comments for each line
of story. F3 made that plumbing shared parts, in three groups, so the author's `engine/e3_story.js` and
`engine/e4_explore.js` hold the story's content alone (`NARROW`, the numbers it quotes, each chapter's words; `SCENES`,
`TABS`, `XDEF`, `COLLAB_V`, `PANES`), and a story adds to the shared code through a few functions of its own (hooks) or
drops a part it writes itself (`-name` on the group's line). `e3_story.js` and `e4_explore.js` stay the story's own files
(no default, no `//#extend`: "Defaults"); the groups are how they take the shared code.

### The groups

| Group | Area | Where it goes | What |
| --- | --- | --- | --- |
| `@story-std` | `e3_story` | first in `e3_story.js` | the template's whole `//#use` list (64 parts) in the order the program reads them as it starts: the timeline's parts, `CH` (the chapters from `TIMELINE`), `NARRATION_SYNC` (none: the story's own clock; since F6 `tlNarration`, the timeline file's narration: "The templates' narration (F6)"), `storyT`, `narrT`, `T_END`, `chNarrT` (each chapter's times on the recording's clock); the params (`DEF_MORE`, `DEF`, `buildDefaults`, the keys and ramps), `ST`, the views (`FIT`, `view`, `fitShift`, `narrowOf`), `API` (the sets' `api()`, until then the template's own line in `e4_explore.js`), the helpers, `MORPH` and the camera, the labels, the timeline's build and the page's timeline |
| `@story-end` | `e3_story` | inside `buildStory`, last, after the story's `html` | a block: `@chapters`, `cam` and `storyRun` (`const wp = []` and `tlRun(wp, cam, vals, code)`) |
| `@explore-std` | `e4_explore` | last in `e4_explore.js`, after `SCENES`, `TABS`, `XDEF`, `COLLAB_V` and `PANES` | 61 parts (74 since F4: `XDEF`'s controls, `exploreTargets~2`, `xOk~2`, `paneRows~2` with `ctlRow`; "Each control described once"): `X` (from `TABS[0]`, `SET_ORDER[0]` and `xFirst()`), the scenes' controls, `STEP` (none), `exploreTargets`, `exploreStep`, the setters, `ctlSound`, the shared state's parts, `buildExplore`, `setTurn`, `showTab`, `pickTab`, `renderAll`, `sceneRows`, the panes' parts (with `paneInput` and `paneEnter`), `updateExtraLabels` (none), the four pick stubs, `pickAt`, `bindCanvas` |

Each is pinned in `tools/engine/test-groups.mjs` (`PINNED`), which also checks the order the program needs as it starts:
`tlChapters` before `CH` before `NARRATION_SYNC` before `T_END` and `chNarrT`, `CH` before `C`; `XKEYS` and `xFirst`
before `X`. The author's content in `e4_explore.js` comes before `@explore-std` for the same reason: `X` reads `TABS`,
`SET_ORDER` and `XDEF` (through `xFirst`) and `PANE_ACT` and the panes read `PANES` when called, `XKEYS` reads `XDEF` at
once. `PANES = { scenes: sceneRows }` works before the group because `sceneRows` is a function declaration.

### The new parts (`PART_FLOOR` 338, `STD_PARTS` in `tools/engine/story.mjs`)

| Area | Part | What | Was |
| --- | --- | --- | --- |
| `e3_story` | `CH` | `const CH = tlChapters();` | the template's line |
| `e3_story` | `NARRATION_SYNC` | `[[0, 0], [end, end]]`: no recording, the story keeps its own clock | the template's line (a story with a recording: `//#use tlNarration`, then `//#use @story-std -NARRATION_SYNC`; since F6 the group takes `tlNarration` itself and this part is in no group) |
| `e3_story` | `chNarrT` | `CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); });` | the template's and airports' line |
| `e3_story` | `storyRun` | a block: `const wp = [];` then `tlRun(wp, cam, storyVals() or {}, storyTimed or null)` | the template's `tlRun` call |
| `e4_explore` | `X` | explore mode's state: the first tab, the first set, every control at rest, Turn on, `XDEF`'s first values | the template's line |
| `e4_explore` | `STEP` | `const STEP = new Set();` (params that jump: none) | the template's line |
| `e4_explore` | `exploreTargets` | the scene's set in, every other out, its `explore(c)`, then the story's `exploreMore(tg, c)` | the template's function (no hook) |
| `e4_explore` | `ctlSound` | a view whooshes, another control steps | the template's function |
| `e4_explore` | `buildExplore` | the tabs and their panes; `paneClick` (and `paneInput`, `paneEnter` where taken) on `#explore`, and on `#viewctl` where `PANES.bar` describes the bar, else the scene's Turn On and Off there | the template's and airports' functions, one each way |
| `e4_explore` | `pickTab` | `showTab(k)`, then the story's `tabPicked(k)` | the template's and airports' |
| `e4_explore` | `renderAll`, `renderAll~2` | the panes and `updateExtraLabels()`; `~2` the panes alone (airports, whose setters bring their labels up to date themselves) | the template's and airports' |
| `e4_explore` | `sceneRows` | the Scene tab's rows: the scenes as chips (when several), the scene's name (page) and words, its controls the panes offer now | the template's `PANES.scenes` |
| `e4_explore` | `pickWith`, `pickPos`, `pickText`, `choosePick` | nothing to pick: `null`, `null`, `['', '']`, nothing | the template's four stubs |

`NEEDS_DECL`: `X` reads `TABS`, `SET_ORDER` and `xFirst` (`PART_BEFORE`: `xFirst` taken after `X` is refused, the
program would throw as it starts), `buildExplore` reads `TABS` and `PANES`, `sceneRows` `SCENES` and `SCENE_SHORT`
(`DECL_HOW` says where each goes). Every new part is 338's: a story that names one needs 338 (the template's floor, so
`new.mjs` writes `needs: 338`; the plain build refuses less and prints the lowest).

### The hooks, and why hooks

Four functions a story may state (`tools/engine/hooks.mjs` `STATED`: each read with `typeof` on the part's own line, so
an older story's text meets a newer `engine.js` safely, and none is in any story before F3):

- `exploreMore(tg, c)`: called by `exploreTargets` each frame after the scene's set gave its targets, changing `tg` in
  place: a field of `XDEF` carried into a set's param (`tg.orb_size = X.size`), the trial's F12 hand edit inside the
  template's function. Since F4 a field says that itself (`param: 'orb_size'`, carried by `xParams` in
  `exploreTargets~2`), and `exploreMore` is for what a param cannot say (it still runs last).
- `tabPicked(k)`: called by `pickTab` after the tab is shown: what a tab picked by hand brings (airports: the keyboard
  closes, the hubs' pillars and colour, the communities' colour, none isolated outside its tab).
- `storyVals()`, `storyTimed()`: `storyRun`'s values the data names as `"$name"` and the story's own timed code (run again
  when a copy builds its own timeline). A story whose timed code reads `buildStory`'s own names (hello's) drops `storyRun`
  (`//#use @story-end -storyRun`, or `@chapters` and `cam` on lines of their own) and writes its own `const wp = []` and
  `tlRun(...)` there.

Hooks where the shared code needs one more step in the middle of a function the template wrote whole (`exploreTargets`,
`pickTab`, `tlRun`'s arguments): a story keeps the shared function and fills only its step. `-name` and its own code where
a story replaces a whole thing: the pick stubs (a story with things to pick writes `pickWith`, `pickPos`, `pickText` and
`choosePick` and drops the four, as `packages/hello`), `X` (fields of `X` outside `XDEF`, as airports'), `STEP`, `FIT`,
`DEF_MORE`, `MORPH`. A variant where a story's version differs by one line no hook would carry cleanly: `renderAll~2`.
`//#extend` is not for these files (it extends a default, and `e3_story.js` and `e4_explore.js` have none).

### The openings in frame and init

(25 December 2026, release 407.) The engine's `frame` and `init` (`e7_app`) have five openings, so that a story with a light
of its own, a lens or more to load states its few lines instead of keeping a copy of either: until then
twenty-two stories had a private `frame` and nineteen a private `init`, which no fix reached (now six and ten). Each is a name in `STATED`, read with `typeof` on
the part's own line; a story that states none has the frame and the load it had. In the order a frame meets them:

| Name | What it is | Called |
| --- | --- | --- |
| `frameView(v, dt, xr)` | the view this frame is drawn from, given the story's camera or explore mode's orbit (never written) | once a frame, before the camera is placed |
| `PAGECARD` | what the part `pageCard` makes ("The film's page card", below) | `fit` once a frame, `look` at the load's end, `back` in `applyTheme` |
| `frameSets(at, S, t, dt, xr)` | the story's own work round the sets' update (a story that states none and has a way, `const TRIP = wayPath(..)`, gets `TRIP.drive(S)` before it) | twice a frame: `'before'` it (`S` may still be changed), `'after'` it, every set in its place, before explore mode's asked steps and the headset's panels |
| `frameDraw(S, t, dt, xr)` | the picture drawn the story's way (its light set, on the page a lens); true when it drew it | once a frame, last; a headset is always drawn straight by the engine, whatever it says |
| `loadMore(at, label, k)` | more load steps, an array as `LOAD.steps` holds them, or nothing | as the load begins: `'set'` once for each set `k` (its steps straight after that set's programs, `label` that set's), `'scenes'` once (before the story is written) |

A film story's whole `engine/e7_app.js` (`packages/cdk5live`):

```
//#extend
function frameDraw(S, t, dt, xr) { lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, t); }
function loadMore(at, label, k) {
  if (at === 'set') return [[label, () => LK.settle(GL.renderer, GL.sets[k].group)]];
  return [['Setting up the camera', () => LENS.warm(GL.renderer) === true, true], ['Getting every scene ready', () => SIGHT.step(), true]];
}
```

- They run every frame in a headset: no object, array or closure made in them (`docs/agents/stories.md`, "Frame time in a
  headset").
- They are functions in `engine/e7_app.js`, state in `engine/e2_scene.js` (or `e5_xr.js`): what an `//#extend` `e7_app.js`
  writes stands after the story's `return`, where a function is found and a `const` or a `let` is never set. The build
  refuses one there, a `var` and a statement (an assignment, a call, a block) too (`needDecl`: *declares STAND after the story's return*): with that fault, and `xrStand` stated without
  the part `xrStandIn` that stands you in its view, `packages/pass3d` drew no frame in VR until 407.
- They need 407 (`STATED_FLOOR`; `needsBad` and `needsFloor` read it): an older shell would open the story and never call
  them, the lens gone without a word.
- A need the five do not carry goes into one of them, if it means the same thing for any story; not into a name for one.
- Who keeps a copy still: `dive3` its load (a layer of its own); `cdk5`, `flock`, `lbi`, `pass`, `robots` and
  `tutorial` their frame, `dive`, `dive2` and `ovary` their `init`, all older; and `ovary3d` its load, another design (`OWN` in
  `tools/engine/hooks.mjs`). `exposome3d`, `future`, `infection`, `muscle` and `soil3d` take the film layer's load in place of
  the engine's ("The film layer", below).

**The watcher.** `hooks.mjs` lists the replacements in `e2_scene` and `e7_app` too (an unlisted one is NEW, a warning: a new
story adds a line to no list), and `ownCopies()` answers the other way round: for each part that changed, the stories that
keep their own copy of it (not those that fill a hook, `HOOKS`; and for a variant, `name~2`, only those whose own text is
nearest to it). `reach.mjs` and `all.mjs` print them:

```
not reached: stories with their own copy of a part that changed (look whether the change belongs there too, by hand):
  e7_app frame: cdk5 flock lbi pass robots tutorial
```

### The film's page card

(25 December 2026, release 407; the part `pageCard`, `e2_scene`.) The dark glass card beside the scene, as tall as what its
chapter has said so far, the chapters' names under the timeline with none over another, and the shades along the picture's
foot and top. Seven stories had it as near copies (`CARD`, `NAMES`, `cardFit`, `namesFit`, `pageLook`, `applyTheme`); now each
takes the part and states what is its own, both in its `engine/e2_scene.js`:

```
//#use pageCard
const PAGECARD = pageCard({ back: 0x030309 });
```

`back` is the colour behind the picture and of the shades; `shade` how strong those are; `css` the story's own rules after
the shared ones; `low` what a window too low for the card does (`'all'` scrolls once the whole chapter would not fit,
`'said'` once what has been said does not, `'roll'` moves the text up); `words(it, t)` what a story does to a chapter's own
lines each frame (`packages/ovary3d`, whose paragraphs go again). `cdk5live`, `micro3d`, `mutation3d` and `pet3d` state `back`
alone, `pass3d` `low` too, `airports3d` `shade` and `css`, `ovary3d` `low`, `words` and `css`. Nothing else in a story calls the
card, but `airports3d`, which fits it before it scrolls its text and as explore mode opens.

### One list of sets

The template named its sets three times, kept in step by hand (`build.mjs`'s `SETS`, `SET_ORDER`, `SCENES`). Now the
build's list is the one (`tools/engine/story.mjs` `withOrder`): the sets its files define (each `SETS.<name> =`, in the
list's order: `setNames`) are written after the sets and the timeline as

```
// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['orb'];
```

unless the story's engine files or its sets declare a `SET_ORDER` of their own (every story built before F3 but airports,
whose `e2_scene.js` held `['globe']`: their `main.js` is byte for byte the same). Where the build writes it, it also checks
`SCENES` (`orderFaults`): a scene that is no set of the list fails the build, naming the scene and the list. So a set is
listed once, in `build.mjs`, in the order the story shows it; a story with a set it never shows, or shows in another
order, writes its own `SET_ORDER`.

Both are read as the program's tokens (`story.mjs` `tokens`, as `setList` reads the sets), never as a line's text. A story
declares its own `SET_ORDER` with `const`, `let` or `var` at any indent, or as a further name of such a list (`const A = 1,
SET_ORDER = [...]`); one named in a comment, a string or a comparison is none (`declaresOrder`). `SCENES` is the one
declared with `const`, `let` or `var` (`sceneList`), its entries read whole whatever their lines, a comment after the list
or brackets and quotes in a scene's words; each entry's set is its first item where that is a quoted string
(`['orb', 'Orb', '...']`). What the build cannot read it says and does not refuse (`orderWarnings`, a `warning:` line): a
`SCENES` that is no list written out (`SET_ORDER.map(...)`), and an entry whose name is no quoted string (a spread, a
variable, a template string); those go unchecked. The first set of the list is the scene explore mode opens on (the part
`X`: `scene: SET_ORDER[0]`, as the template's own `X` before F3), so the build also says when it is not `SCENES`' first:
list that scene first among the sets (helpers, which define no `SETS.<name>`, are not in the list), or declare the
story's own `SET_ORDER`.

### Airports, the only story that changed

`packages/airports` (`needs` 323 to 338): its `e4_explore.js` takes `buildExplore`, `pickTab` and `renderAll~2` in place of
its own three (its tab's look moved into `tabPicked(k)`), its `e3_story.js` `CH` and `chNarrT` in place of its two lines,
and its `e2_scene.js` no longer declares `SET_ORDER` (the build writes `['globe']`). Its whole program differs in 23
normalised lines, exactly those (`progdiff.mjs`). It keeps its own `X`, `exploreStep`, picks, `bindCanvas` and panes.

### The proof (8 December 2026)

- `node tools/engine/all.mjs --check`: every other story's `main.js` and `src/program.json` byte for byte (the studio's
  too); `node tools/engine/pack.mjs --check`; `tools/engine/test-groups.mjs` (the pins, the order, the template's
  `SET_ORDER` written, a story's own kept, `orderFaults`), `test-extend.mjs` and `tools/packages/test-check.mjs` (the
  slider written into the new template: its lines before `@explore-std`, its row before `sceneRows()`), `test-globe.mjs`
  (the globe template refused at 337, taken at 338), `tools/packages/test-new.mjs` (both templates scaffolded, built,
  `check.mjs --load`); `test-panes.mjs`, `test-uses.mjs`.
- airports: its own `test-globe.mjs`, `check.mjs packages/airports --load`, smoke block `airports`, and against a copy of
  v337 `panelsame.mjs --keys airports` (57 moments, 419 clicks, 0 differ) and `xrsame.mjs --keys airports` (14,430
  values, 0 differ), run on a scratch copy whose `sw.js` said 338 (a 337 shell refuses `needs` 338).
- The template's engine files: `e3_story.js` 84 lines to 44 (14 `//#use` lines to 2), `e4_explore.js` 112 to 26 (17
  to 1); the globe template's 89 to 49 and 112 to 26. `engine.js` grew by the new parts with their comments: 710,578 to 718,512
  bytes (7.7 KB more), gzipped (`gzip -9`) 234,915 to 237,532 (2.6 KB more).
- `node tools/test-own.mjs -j 2` on that scratch copy: 40 of 41 passed (306 s); the one red, `test-extend.mjs`'s count
  of `//#extend` packages, was the copy's own scaffolded globe story, a third. In the tree `test-new.mjs` and
  `test-check.mjs` are red until release 338 (`docs/agents/testing.md`, "Known red results").
- Untested on a headset: airports' explore mode in a worn headset (the panel's tabs and footer, the bar's sliders and
  segments, the keyboard) and a scaffolded story there. *Measured since (9 December 2026):* Network theory on the standard story was
  played whole on q3x, nobody wearing it (`docs/headset-runs-2026-12-08.md` part 30, job `20261208-220400-xsxx`, v338: 8.41 ms
  mean, 1.09 missed a second, GPU 77 %, the same as part 25's run before it). Still untested: a worn headset's hands in the
  explore panel, the keyboard, a scaffolded story there.

## Each control described once (F4, 8 December 2026)

The trial of 8 December 2026 (`docs/plan-2026-12-08.md`, row F4) found one slider written in five places: its field in
`XDEF` (with its ends in `ok`), its `NUM` entry (the same ends again), a setter, `setNum` mapping the key to that setter,
and its row in `PANES`; a switch the same way, by hand, as a chips row; and a field carried into a set's param in
`exploreMore`. F4 lets the field say all of it once, in its `XDEF` entry, and the shared parts make the rest.

### The fields

An entry of `XDEF` may give, besides `first`, `kind`, `in`, `ok` and `set`:

- `num: { label, min, max, step, col, text, log }`: its slider. Left out: `label` the field's name, `col` cyan
  (`#46d9ff`), `step` 1 for a whole number (`'int'`) and a hundredth of the range else, `text` the value with as many
  decimals as the step. `min` and `max` are stated here only: they clamp a value set by hand (`setNum`) and refuse a
  room's value past them (`xOk~2`), so `ok` no longer repeats them. `log: true` (a slider on a log ruler, drawn 0 to 1000
  along it by the story's own `sOf` and `vOf`, as topo's radius): a `'num'` field's `step` left out is 0, no grid (a
  hundredth of the range would be a coarse grid at the ruler's low end), and its `text` three figures; a whole number
  keeps step 1, and a `step` given is kept.
- `toggle: '<its words>'` (or `{ page, xr }`): its switch, on a field of the kind `'bool'`; drawn as the shell's own
  switches read, one button `<its words>: on` or `off`, lit while on (a chips row of one button: "The rows", below).
- `param: '<set>_<param>'`, or a function of the value giving `{ <param>: value, ... }`: the set's param the field drives
  in explore mode, each frame (`true` and `false` as 1 and 0, so a switch's param eases as any other). Only explore
  mode: in the story the param is the set's own default (its `params`) unless the timeline keys it, and the field's
  `first` is where explore mode starts; the param eases from one to the other as explore mode opens (the globe template:
  `earth_pins: 0`, no pins in the story; `pins` `first: true`, pins in explore mode).
- `set(...values, ui)`: the setter now also gets `ui` last, true when the value was set here by hand (a slider, a switch,
  a button of the story's own through `xSet`), so it may sound; a room's value comes through `xApply` without it.

An entry of several fields (`'a b'`) gives each as a list, one a field, `null` where a field has none (as `kind` may be):
airports' `'closeMode closeK closed'` gives `num: [null, { ... }, null]`.

```js
const XDEF = {
  size: { first: 1, kind: 'num', num: { label: 'Size', min: 0.5, max: 1.5, step: 0.05, text: v => Math.round(v * 100) + '%' }, param: 'orb_size' },
  core: { first: true, kind: 'bool', toggle: 'Core', param: 'orb_core' },
};
const PANES = { scenes: () => [...sceneRows(), { field: 'size' }, { field: 'core' }] };
```

### The rows

- `{ field: '<name>' }`: the control `XDEF` gives that field, a `num` row for a `num`, a toggle row for a `toggle`; a field
  with neither is left out (and refused by the build). The row's other keys stay: `head`, `when`, `only`, `gap`, `px`, `h`.
- `{ toggle: '<name>' }`: a toggle row: a chips row of one button, `toggle:<name>` (on the page the chips path writes that
  id as `data-act="toggle" data-v="<name>"`, with `aria-pressed` its on), its words for each side with `: on` or `: off`,
  lit while on, which turns the field over by hand (`xToggle`: `xSet(n, !X[n], true)`, then `renderAll()`). So the page
  and the headset draw it as twins through the chips path both already had (`renderPane`'s chips, `drawPane`'s `flow`),
  and `sigMainX` follows it as any field.
- A toggle row is a row kind of `PANES` but no drawing of its own: the plan (row F4) asked for a new kind drawn by
  `renderPane` and `drawPane`; it was made instead a rewrite (`ctlRow`) into the chips row above before either sees it, so
  neither has a toggle branch, the two twins stay in step by construction and no story's `renderPane` or `drawPane`
  changed. A switch drawn otherwise (a sliding knob, say) would be a toggle branch in both, a variant of each.
- Both are made the rows the panes draw by `paneRows~2` (with `ctlRow`); a tab without such rows is its rows as they are
  (the same list). `paneRows`, which every story before F4 takes, declares the same name and leaves them undrawn, so a
  story with such a row takes `paneRows~2` (`@explore-std` holds it).

### The parts (`PART_FLOOR` 341, `CTL_PARTS` in `tools/engine/story.mjs`)

| Part | What |
| --- | --- |
| `xOf(n)` | a field's entry: `[its key in XDEF, the entry, the field's place in it]`, or null |
| `xCtl(key)` | one key of the entries by field (`num`, `toggle`, `param`), a list read one a field |
| `NUM` | the sliders from `num`, with what a `num` leaves out filled in (read by `renderPane`'s num row, `numRow`, `paneInput`, `setNum`, `syncNums`); a `log` ruler's `'num'` field no step (0) and three figures |
| `TOGGLE` | the switches' words from `toggle` |
| `sOf`, `vOf` | a slider's place from its value and back: on a straight ruler the value itself (a story with a log ruler drops them, `-sOf -vOf`, and writes its own) |
| `xSet(n, v, ui)` | a field set by hand: through its entry's setter, `set(...the entry's values, ui)` with its other fields as they are, or into `X` |
| `setNum(k, v, ui)` | a slider moved by hand (`paneInput`, `numRow`, a button of the story's): its value on its step's grid from `min` (a step that is a whole fraction, 0.05, as `Math.round(v * 20) / 20`, the stories' own rounding before F4; a step of 0, no grid) and within `min` and `max`; where that differs from `X`, `xSet`, then `syncNums()`. A drag on one value of the grid sets nothing |
| `syncNums()` | every slider's readout (`[data-numv]`) and the page's sliders not being dragged written again in place |
| `xToggle(n)` | a toggle pressed: the field turned over by hand, every pane drawn again |
| `xParams(tg)` | the fields that give `param`, carried into the targets (read once from `XDEF` as the program starts: no allocation a frame) |
| `exploreTargets~2` | `exploreTargets` with `xParams(tg)` after the scene's `explore(c)` and before the story's `exploreMore(tg, c)` (which keeps the last word) |
| `xOk~2` | `xOk`, and where the field has a `num`, within its `min` and `max` |
| `ctlRow(r)`, `paneRows~2` | the field and toggle rows made the rows the panes draw (a toggle row a chips row: no drawing of its own) |

`@explore-std` takes them all (74 parts); a story outside the group takes what it uses (airports:
`//#use xOf xCtl NUM sOf vOf numOf xSet setNum syncNums` and `xOk~2`). Each is 341's (`PART_FLOOR`; for another release,
change the number there, then `node tools/engine/all.mjs --check` names each `story.json` below it): the templates' floor,
so `new.mjs` writes `needs: 341`. Variants and new names only, so every story that takes `exploreTargets`, `xOk` or
`paneRows` (hello, soil, airports' `paneRows`) is byte for byte what it was.

### What the build checks

The build reads the controls off `XDEF`'s text as it reads the state's shape, nothing run (`xdefCtls`: each field's
kind and whether it gives `num`, `toggle` (its words where a string) and `param`):

- `rowKinds` reads a field row as its field's control's row, so `ROW_NEEDS` and the parts the build adds ("The row parts
  the build adds") follow it: a slider's field row gets `numRow` on a default or `//#extend` `e6_panels.js`. A toggle row
  draws with `chip paneItems TOGGLE xToggle` on the page, `flow paneItems TOGGLE xToggle` in the headset.
- `ctlFaults` refuses, each with the line to write: a `num` on a field whose kind is no number (`'int'` or `'num'`), a
  `toggle` on one that is not `'bool'`; a `num` without the part `NUM` (a `NUM` of the story's own leaves `XDEF`'s
  unread), with `xApply` but without `xOk~2` (saying so where it takes `xOk`); a `toggle` without `TOGGLE`; a `param`
  without `xParams`, or with F3's `exploreTargets` (which does not carry it); a field or toggle row without `paneRows~2`
  (`ROW_VARIANT`); a field row whose field gives neither control, or names no field, or is no string; a toggle row whose
  field gives no toggle.
- `ctlWarnings` warns (a `warning:` line, the build goes on) on a switch whose words name a setting that belongs to the
  device (labels, cards, subtitles, sound, narration, panels, frame rate, occlusion, talk, bodies ...: `DEVICE_WORDS`);
  those are each person's own and never in a story's state (AGENTS.md, "The shell and stories").
- The state's shape (`src/shape.json`) records names and kinds only, so moving a field's ends into `num`, or adding a
  `toggle` or `param` to it, changes no shape and needs no new `COLLAB_V`.

### Airports, the only story that changed

`packages/airports` (`needs` 338 to 341): its two sliders are their fields' `num` (`closeK` in the closures' entry, a list
`[null, { ... }, null]`; `routes`), its own `NUM`, `sOf`, `vOf`, `setNum` and `setCloseK` gone (the headset's ±10 and ±1
and the link's `&k=` call `setNum('closeK', ...)`), `setRoutes` and `setClosures` clamping to `NUM`'s ends, and
`xOk~2` in place of `xOk` (its `ok` no longer repeats the two ranges). Its closures' setter passes `ui` on. It keeps
`paneRows` (its rows are `num` rows already) and its own `exploreStep` (its routes' brightness is a globe param the step
writes itself). Its `collab.state()` keeps its shape (`COLLAB_V` 1, `FORMAT` networks-74). Its whole program differs in 61
normalised lines (13 out, 48 in: the parts pasted where its own were; `progdiff.mjs`), program `ba555a22799f47ad` to
`891f82811bdf9c62`.

### The templates

Both show one slider and one switch: the template `size` (`orb_size`, the ball's scale) and `core` (`orb_core`, the core
and its label shown); the globe template `pins` (`earth_pins`, a pin at each of its places; 0 in the story, which keys
neither param, so the globe template's story looks as it did before F4, the pins only in explore mode) and `pinH`
(`earth_pinh`, the pins' height, shown while the pins are; `when: () => X.pins`). Their `PANES` place them after `sceneRows()` with field
rows; their sets read the params (`sets/orb.js`, `sets/earth.js`, which now makes the pins round `globeSet`'s set).

### The proof (8 December 2026)

- `node tools/engine/all.mjs --check`: every story's `main.js` and `src/program.json` but airports' byte for byte (the
  studio's too); `node tools/engine/pack.mjs --check`; `engine.js` 718,512 to 727,358 bytes (8.8 KB more), gzipped
  (`gzip -9`) 237,542 to 240,356 (2.8 KB more).
- `tools/engine/test-panes.mjs` (268 checks, 200 before; 270 since the fix round): the parts in Node, field and toggle rows
  on the page and in the headset against twins written by hand, their buttons and regions pressed, `setNum`'s grid and
  ends (a log ruler's slider: no grid unless it gives a step), `xOk~2`, `xParams`,
  `exploreTargets~2`'s text, and the build's `xdefCtls`, `rowKinds`, every `ctlFaults` refusal, `ctlWarnings`;
  `test-groups.mjs` (the group's 74, its pin and order), `test-extend.mjs` (the templates' `numRow` added),
  `test-globe.mjs` (the globe template refused at 338, taken at 341), `tools/packages/test-check.mjs` (the template's own
  slider; the faults through the build; the browser part) and `test-new.mjs` (both templates scaffolded, built,
  `check.mjs --load`).
- airports, against a copy of v338 (`7be07ea8`), both copies stamped 341 by `release.mjs`: `panelsame.mjs --keys airports`
  (57 moments, 419 clicks, the same), `xrsame.mjs --keys airports` (14,430 values, 0 differ), and the page's two sliders
  driven in both copies (`&k=37` from the link, `closeK` dragged to 120 twice, the route lines to 1.234 and 0: the state's
  JSON and the panes' HTML the same at every step, the routes 1.25 and 0); its own `test-globe.mjs`,
  `check.mjs packages/airports --load`, smoke block `airports`.
- `node tools/test-own.mjs --no-browser -j 3` on that copy: 37 passed, 2 left out (browser runs); `test-bake.mjs` with
  its browser: passed. In the tree `test-new.mjs` and `test-check.mjs` are red until release 341 (their stories need 341;
  `docs/agents/testing.md`, "Known red results").
- Untested on a headset: airports' closures slider and its ±10 and ±1, the route lines' − and +, and a template's slider
  and switch in a worn headset. *Measured since (9 December 2026):* on q3x, nobody wearing it, Network theory played whole
  (part 36 of `docs/headset-runs-2026-12-08.md`, job `20261209-002032-d2sq`, v344: means within 0.01 ms of v338's) and its
  slider and switch plan (job `20261209-005222-rmns`: 11 steps ok, 0 missed, 11.11 ms at 90 Hz); then part 37, job
  `20261209-011617-f4un`, with pretend rays aimed at the panel's own hit regions: the drag set the slider, each step added
  its amount, the route lines changed and Reopen all put it back. Still untested: a worn headset's real hands and comfort.

## Network stories (V3, 9 December 2026)

Row V3 of `docs/plan-2026-12-08.md`: a starter for network stories on the shared viewer (`NETVS`, `NETV`, above). The
owner's decisions (8 and 9 December 2026): a small network is drawn as "Real spheres"; a story shows the node card "not
always shown, only if the story needs it"; visitors get the viewer too (V2); framework only: no story moves onto it (every
story's `main.js` and `src/program.json` byte for byte, `all.mjs --check`). What it brings, each below: spheres for small
networks in NETD (the studio's Data network gets them through NETV), a seekable network set, a network made from a seed,
the Network tab as a group of parts, and `tools/packages/template-net/` with `node tools/packages/new.mjs <key> --net`.
`engine.js` grew from 754,930 to 812,706 bytes (249,153 to 268,303 gzipped at level 9); `stories/studio.js` 8.3 KB (NETD's
spheres and NETVS's button).

### The spheres, the blend and the generator (NETD, NETV, `netGen`)

- **NETD** (`tools/nets/SPEC.md`, "The balls" and "layoutAt, place and fade"): `o.balls` draws the nodes that would be
  discs as real spheres, one instanced draw (320 triangles a sphere up to 500 nodes, 80 past), with the points' own pick
  grid, hover, selection, marks and ribbons; a sphere far away is drawn no smaller than 0.8 px in radius (as a disc no
  smaller than 1 px: no shimmer of sub-pixel spheres), near as large as it is (a real sphere: no cap such as a point's);
  `layoutAt(a, b, x)` holds two layouts blended at a fixed mix (seekable: the same arguments, the same places);
  `place(i, out)`, `blending()`, `fade(a)`; `mode()` `'balls'`; `DRAW.netBalls` 2,000 and `DRAW.netBallsMax` 10,000.
  Whether spheres are drawn is decided when NETD is made (never with a picture target): a pack in the pictures look whose
  every page failed falls back to discs drawn as points (`mode()` `'discs'`), while NETV's `v.balls` and the look button's
  *Spheres* say what the discs look draws, which a press of it does.
- **NETV**: `o.balls` (true: spheres up to `DRAW.netBallsMax` nodes; false: never; absent: up to `DRAW.netBalls`, or up to
  `netBallsMax` where the pack's hint `nodeBalls` says so); `v.balls` (chosen at each make); `v.blend(a, b, x)` (NETD's
  `layoutAt`, held through a remake, the view's own layout left alone meanwhile; `v.blend(null)` lets go, and the view's
  layout glides in at the next `load()`); `v.nodeAt` reads a blend's places; `o.card.hide` (true: no node card at all and
  none warmed; a function: none while it says true, read each frame). The studio makes its viewers with no `balls`, so a
  pack of 2,000 nodes or fewer in the discs look is drawn as spheres there; `NETVS.controls` takes `c.balls` (the discs'
  button says *Spheres*) and says *A small network: its N nodes drawn as spheres.* while they are drawn (and leaves out the
  note on a point's largest size, which a sphere does not have). `NETK`'s hints read `nodeBalls`, `NETVS.hints(P).balls`.
- **`netGen`** (`e1_head`, after `@netview-data`; `tools/nets/SPEC.md`, "netGen"): a network made from a seed (a small world,
  scale-free, communities, a ring, a grid; up to 10,000 nodes), its layouts and names, as wwiznet's tables, the same pack
  and fingerprint on every device; `netGen.job(o)` makes it a slice at a time for a load's steps.

### The network set (the group `@netset`, `e2_scene`)

`//#use @netset` after `//#use @netview` (the template's `engine/e2_scene.js`): `netView0 netEyeP11 netSet netPrepRead
netPrep`. A story states its network's options, `const NET = { ... }`, and a set file of two lines (both as functions,
since a set's file is pasted before `engine/e2_scene.js` states `NET`):

```js
SETS.net = K => netSet(K, NET, 'net');
SETS.net.prep = () => netPrep(NET);   // the network made and loaded a step at a time in the load's steps
```

- **`NET`**: `gen` (netGen's options: the template's `YOURKEY_DATA.gen`), `scale` (its longest side in the set's units:
  2), `look` (`'discs'`: spheres up to 2,000 nodes; `'glow'`), `links` (at most so many drawn: `DRAW.links`), `size`,
  `color`, `label` (the columns its sizes, colours and names follow: NETVS's view), `balls` (NETV's), `card` (true: the node
  card beside the network while a node is selected, in the story and in explore mode; an object: the same with V2's shared
  place, NETV's `o.card` `{ shared, move(pose), can() }`, the story keeping the place and giving it back with
  `NET.v.card.shared(pose)`; unsaid: no card at all, none warmed), `own` (true: the card of your own, the headset menu's
  *Card* page and the page's panel; unsaid: none, so a network story adds no fifth menu tab unless it asks), `gate`
  (NETV's `{ grab(), view() }`; unsaid: neither), `title`, `anchors` (`{ <name>: a node's number }`), `rowsOff` (control
  ids the Network tab leaves out: `['links', 'label']` unsaid, so the tab fits a headset's panel).
- **`netPrep(NET)`** (the set's `prep`, a step of the load at a time, `buildSet`): netGen's job (its force layout 6 ms a
  step), the tables read, packed (`NETK.pack`), its viewer made (NETV, into a frame of its own: `NET.root`, `NET.holder`
  scaled to `scale`), and loaded one NETV stage a step (`verify`, `read`, `hints`, `make`, `marks`, `prep`) until ready;
  `netPrepRead` then counts each node's links (`NET.deg`) and finds the hub (`NET.hub`, the most links), which the timeline
  may name (`storyVals()`: `{ hub: NET.hub }`, so `"to": "$hub"`). A failure is said in the console and the set shows
  nothing; the story goes on. `buildSet` runs the prep until it is done and only then makes the set; a set made sooner (a
  harness of one's own) reads the viewer where it uses it, takes it and its frame once `netPrep` has made it, and keeps its
  own view and selection (`NET.held`, which `netPrep` leaves alone); it shows nothing until then.
- **`netSet(K, NET, name)`**, the set (its key `k`): params `<k>_la` and `<k>_lb` (two layouts by number: step params),
  `<k>_mix` (0 the first alone, 1 the second: NETV's `blend`, NETD's `layoutAt`; ramp it and seeking finds the same
  picture), `<k>_node`, `<k>_bright`, `<k>_links`, `<k>_linkw`, `<k>_names` (the look: node size and brightness, link
  brightness, link width in pixels, name size; 1 each, the view's `nodeK`, `nodeB`, `linkB`, `linkW`, `nameK`, rounded to
  hundredths so a ramp makes a new view at most a hundredth a step), `<k>_sel` (a node the story selects, -1 none: a step
  param), `<k>_view` (1: explore mode's view: the Network tab's `XDEF` fields and its selection; `explore()` gives it).
  `update(S, t)` depends only on these and the time (AGENTS.md: seeking works). Anchors: `centre`, `hub` and `NET.anchors`'
  names, each where its node is drawn now (labels and sound cues follow it through a blend; one array an anchor, filled
  each time it is asked; `hub` the centre until the hub is found). Views: `default` and `close`.
  It fades with the set (`setAlpha`: NETD's `fade`). `keepClear` true (a headset keeps it clear of your head). `netv`: the
  Network tab's hold on it (`{ N, v(), hit(rc), hover(i), press(h), stats() }`). The eye NETD measures near nodes by: the
  page's camera, or in a headset the head with an eye's projection (`netEyeP11`: the first eye camera the shell locked,
  its matrix read, else a Quest 3's 0.835, as the studio's `dnEyeP11`). It is usable (picked, pressed) only in explore
  mode; the story's own selection is `<k>_sel`.

### The Network tab (the group `@netview-pane`, `e4_explore`)

`//#use @netview-pane` in the story's `engine/e4_explore.js`, before its `XDEF` (which takes `NETNUM` and `netOk`): `NETP
NETPD NETNUM netOk netOf netViewX netSelX netSelSetX netCardX netPress netRows netSig` and the four pick parts
`pickWith~2 pickPos~2 pickText~2 choosePick~2`, in place of `@explore-std`'s stubs, which the story drops with its `STEP`:
`//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick`.

- **The rows**: `PANES.network = netRows` (a tab given as a function: its rows made as the story runs). `netRows` walks
  `NETVS.controls` (the studio's one list of controls, V1) in its order: a control whose `XDEF` field is a slider or a
  switch is a field row (F4: `{ field }`), a note is words, the others chips (each option a chip, its press `netPress`,
  which applies `NETVS.press`'s patch as `xSet` by hand; an option whose press would change nothing shown off; no
  *Pictures* for a pack without them; a choice of one left out); the link kinds, hubs and layers are left out (a made
  network has none), and `NET.rowsOff`'s ids; then *Selected: <name>, N links* and the card's switch (only where `NET.card`
  asks for the card: without it no card is drawn, and a switch would turn nothing). The build reads the
  rows such a function makes as if `PANES` held them (`ROWS_MADE` in `tools/engine/story.mjs`: `netRows` makes head and
  chips, num, toggle and words rows), so it adds their headset drawing parts and checks them as for written rows.
- **The fields** (each optional: the tab shows a control only where its field is in `XDEF`): `netLook` (str, in
  `NETVS.LOOKS`), `netLay` (int: a layout by number), `netLinks` (int: -1 the budget's), `netSize`, `netColor`, `netLabel`
  (str: a column, `''` its own, deciding over `NET`'s since F8), `netNodeK`, `netNodeB`, `netLinkW`, `netLinkB`, `netNameK` (num, `NETNUM`'s sliders along
  NETVS's ladders' ends, each with `param: '<set>_node'` ... so the slider drives the set's param in explore mode),
  `netSel` (`'int[]'`: the nodes selected, at most 12; a press in explore mode sets it by hand), `netMarks` (bool),
  `netCard` (bool: the node card's switch, `toggle`, where `NET.card` asks for the card). All are outcomes, so a shared room
  sees one view and one selection; this device's switches near the eye (names, sharp pictures: `NETPD`) are never in the
  state (`netPress` flips them here alone). `netViewX` makes explore mode's view from them, one object while they stay the
  same (NETV compares the view by reference).
- **Picking**: `pickWith(rc)` meets the network on show in explore mode (NETV's `hit`: a node, its link or its card's
  parts) and makes the node pointed at the viewer's hover; `pickText` names it with its links and first values;
  `choosePick` is NETV's press (a node selected alone, or none when it was alone; the card's cross clears, its link opens
  through `HOST.link`). `sigMainXS = () => netSig()` adds the network's loading state, its mode and this device's switches
  to the headset panel's signature.

### The template and `new.mjs --net`

`tools/packages/template-net/` (its `README.md`; `tools/packages/AUTHORING.md`, section 14): the template with its set
replaced by a network: `sets/data.js` (`YOURKEY_DATA.gen`, a small world of 300 nodes, `k` 4, `p` 0.1, seed 7, layouts
ring and springs; `facts`), `sets/net.js` (the two lines above), `engine/e1_head.js` and `engine/e2_scene.js` (`//#extend`:
`@netview-data` and `netGen`; `NET = { gen, scale: 2, look: 'discs', card: true }`, `@netview @netset`), `engine/e3_story.js`
(two chapters' words, `storyVals()`), `engine/e4_explore.js` (`@netview-pane`, every field above but `netMarks`, `PANES`,
`STEP`, `sigMainXS`), `timeline.json` (the ring shown, its hub labelled and selected by `net_sel` jumping to `"$hub"`,
then `net_mix` ramped 0 to 1 over 8 s, the ring pulling into its springs, and `net_node` 1 to 1.5; its narration on its
own clock, F6). The template asks for the card because its story selects the hub, whose card names it; a story that needs
none drops `card` from `NET` and `netCard` from `XDEF`. `node tools/packages/new.mjs <key> --net [--set <name>]` writes it
(the set `net` unsaid), its `needs` the floor below.
The set harness (`tools/engine/shot.mjs`) cannot draw a network set alone (`netSet` reads explore mode's parts and
the story's `NET`, which it does not paste: *TABS is not defined*); `new.mjs --net` names `check.mjs --load --shots <dir>`
for pictures instead, in the README it writes and its next steps.

### The floors

**Update ranges and names on r187 (v365, TJ step 3).** Shell and engine code write r187's calls: an overwrite of a buffer's
stretch is `attr.clearUpdateRanges(); attr.addUpdateRange(start, count)`, a merge is `addUpdateRange` alone, and `K.upload`
ends `attr.addUpdateRange(o, e - o)`; every `onUpload` clears the ranges. `three-compat.js` keeps r128 working: its r128 half
turns the ranges back into r128's single `updateRange`, its r187 half folds a list past 16 ranges into one stretch (a hidden,
changing buffer cannot pile them up). `copyTextureToTexture` is called in r187's order (LABELD, NETD); an empty `DataTexture`
(LABELD pages, NETD's `shTex`) is made with `source.dataReady = false`. `NEEDS_FLOOR` (`tools/engine/story.mjs`) holds
`addUpdateRange`, `clearUpdateRanges` and `copyTextureToTexture` at 364: a story whose own text calls one needs 364 (robots'
`story.json` says so; its own call moves in step 4).

`PART_FLOOR` 347 (V3's release, v347; 346 went to the studio's floor) for `NET_PARTS` (`tools/engine/story.mjs`: `netGen`, the five of
`@netset`, the sixteen of `@netview-pane`) and for `NETVS`, `NETV` and `NETD` (their V3 options changed them in place; so since v347 these three are 347 in the code, no
longer V1/V2's 339). `netViewX` alone 349 (F8, v349, changed it in place: a
column field in `XDEF` decides over `NET`), so a new
network story's `needs` is 349. `NEEDS_DECL` says what each reads (`netSet` NETV,
`netPrep` netGen, `netRows` NETVS, NUM, TOGGLE ...) and `DECL_HOW` which group or part to take. No published story takes
them. The groups are pinned in `tools/engine/test-groups.mjs` (`netset`, `netview-pane`).

### The proof (9 December 2026)

- `node tools/nets/test.mjs` (165 checks): NETD's spheres against its discs on one pack
  (pick, hover, select, draws), `layoutAt` (half way, drawn half way between where each layout alone draws a node, seekable, the ends, back to one), `fade`, NETV's choice by the node
  count and the hint, `view.html?balls=1`; `netGen` in Node (fingerprints, slices, options, layouts, hint, its sine).
- `node tools/packages/test-new.mjs` (`--net --set web`: written, built, `--check`, the index, its data's test, the network
  parts in `main.js`, the params renamed, `needs` the floor; its `check.mjs --load` waits for V3's release, said);
  `test-check.mjs`; `tools/engine/test-panes.mjs`, `test-groups.mjs`, `test-timeline.mjs`; `node tools/engine/all.mjs
  --check`; `pack.mjs --check`; `tools/studio/build.mjs --check`; smoke `studio datanet` (the test scene's 2,000-node pack
  and the 300-node tables in the discs look now `balls`).
- A `--net` story loaded headless on a copy stamped a release higher (`check.mjs --load`: played, explored, the headset's
  panel painted on both tabs) and pictured at four story times and in explore mode.
- Untested on a headset: everything a frame costs (2,000 spheres at 80 triangles fixed, near and at x4, a glide, the
  budget: `bench/plans/netballs.json`, written for the main conversation), the Network tab in a worn headset, the pick on
  spheres with a hand.

### The second trial (F8, 9 December 2026)

Row F8 of `docs/plan-2026-12-08.md`: a small network story (*The few with many*: netGen's scale-free kind, 120 nodes, its
hub selected and ringed, four chapters, a switch of its own) written from `new.mjs --net` in a throwaway copy, its
friction logged. About 71 in 100 of the lines written were the story's content (the first trial, before F3 to F6: under
half); every check passed. What it found, by cost, and what changed:

- **Numbers of the made network** (the hub's links, the median): known only once the network is made (`NET.deg`,
  `NET.hub`), named nowhere in the guide, and the data's test could not make the network. Now the template's
  `sets/data.js` gives `madeFacts(deg, hub)` beside `facts`, `engine/e3_story.js` merges it into `FACTS` as `buildStory`
  begins (`if (NET.deg) Object.assign(FACTS, ...)`) and quotes `FACTS.hubLinks`; `tools/nets/netgen.mjs` (new: `netGen`
  and `made(gen)` -> `{ n, m, deg, hub, P }`, the network packed and counted as `netPrep` and `netPrepRead` do) lets the
  data's test, which `new.mjs --net` writes, check each number on the same network made in Node.
- **The blend in explore mode**: a field driving `net_mix` does nothing there (`netSet` lets go of the blend while
  `net_view` is 1). Said now (`AUTHORING.md` 14, the template's `XDEF` comment): the Network tab's `netLay` and `netSel`
  stand in for `net_la`, `net_lb`, `net_mix` and `net_sel`. Not built: a blend slider in explore mode (a field `netMix`,
  or the params' blend kept where `XDEF` has no `netLay`): a change of `netSet`, so of `engine.js` and its floor, a shell
  release.
- **A second set hidden in explore mode, silently**: a switch driving only `halo_on` read *on* and drew nothing (explore
  mode brings only the scene's `<set>_a` to 1). The build's `ctlWarnings` now warns on a field whose `param` names a
  param of a set that is no scene of `SCENES` without that set's `_a` (nor `exploreMore` setting it), and
  `tools/packages/check.mjs` gives the same warnings (`xdefCtls` reads the names a param holds: `params`). The engine's
  `xParams` was left alone: airports and hello take it, and their programs stay byte for byte.
- **A label quoting a computed number** needs `storyTimed()` (a label's `html` takes no `$name`): said now in
  `AUTHORING.md` 4 and 14, with the line. Filling `{name}` in `tlApply` would change a part airports and hello take.
- **Sizing nodes by their links** (`NET.size: 'degree'`), said twice: the template's `NET` comment names `size`,
  `color`, `label` and `anchors`, and its `XDEF` takes `netLook`, `netSize`, `netColor` and `netLabel`'s firsts from
  `NET`. With `NET.size` set, the Network tab's *Its own* chip did nothing (`netViewX` left a `''` column out, so
  `netSet`'s view kept `NET`'s; the trial's story had it too): `netViewX` now gives each column field that is in `XDEF`,
  `''` too, so the field decides over `NET`, and a field left out of `XDEF` leaves `NET`'s. A change inside a part that
  keeps its name, so `PART_FLOOR` raises `netViewX` alone to 349 (the review of F8: on shell 347 or 348 the chip did
  nothing, and nothing kept such a story off them; `new.mjs` writes 349 into a new network story's needs), in `engine.js` only: no
  story takes `netViewX` yet, so every story's `main.js` and `src/program.json` stay byte for byte; `engine.js` changed,
  which needs a shell release.
- **A set beside the network** (`anchorOf('net', 'hub')` in its `update`), **the close view inside a ring** (close frames
  the middle: for the springs), **`cam` on a set that is never a scene** (it may go: only a scene or a `cam` event's set
  needs `default`): each a sentence in `AUTHORING.md` 3 and 14, the template's `README.md` and `timeline.json`'s `about`.
- **`COLLAB_V` raised on a story nobody shares yet**: the draft record above.

## A selection's neighbours' links (V5, 9 December 2026)

The owner (9 December 2026): "For networks viewer add if a node is selected show its links and its neighbours links, for
use with networks where we cannot show all links all the time for performance reasons", *when selected only* (nothing new
while only pointing). Plan row V5 (`docs/plan-2026-12-08.md`), branch `nv-v5`. The whole of it is in the shared parts, so
the studio's data networks and every network story have it at once, with no line of their own; the detail is
`tools/nets/SPEC.md`, "The neighbours' links".

- **`NETK.ringSteps(G, from, nf, k, ok, w, o)`** (`e1_head`): the strongest k links of the nodes listed, each once,
  strongest first, a step at a time (`step(most)`), by a heap over their rows (a pack's rows come strongest first), `ok(e,
  a, b)` reading the other end beside the link in the row; the caller's own arrays (`o`: `out`, `hk`, `hp`, `hu`), so it
  makes only the stepper. `NETK.selLinks` merges a pack's rows the same way since (a hub of 18,751 links: 0.1 to 0.3 ms
  in Node for its first 4,000 once warm, 1 to 1.4 ms its first call, from 2 to 3 ms), the same links as before.
- **`DRAW.sel2`** (`e2_scene`, 2,000 since networks-v356, 4,000 before; 0 none; measured on both Quest 3s (9 December 2026, bench jobs 20261209-160744-e6af on q3x and 20261209-160753-fra1 on q3u, a hub of 9,007 links near the eye): 4,000 cost about 1.1 ms a frame and 22 missed frames a second there, 2,000 half of it, nothing away from the head): the most of a selection's neighbours' own links drawn with it; with
  `DRAW.sel` under the 10,000 ribbons drawlab held away from the head (`tools/packages/DRAWING.md`).
- **NETD**: `select(nodes)` chooses the lit neighbours' links (no loop, no selected or hidden other end, the selection's
  kinds) with `ringSteps`: a selection of at most 512 own links 2,048 links off the rows in its own call and 2,048 a frame
  in `update` after that; past 512 (a hub; V5's review) none in its own call, which then holds only the own links, the lit
  neighbours (a byte a node, no `Set`) and the own ribbons (0.25 to 1 ms in Node for a hub of 26,556 links, 1.2 to 2.8
  the first ones before the JIT; from 1.6 to 2.7 and 4 to 12.5 before the review), the heap made in `update`'s next frame
  and 2,048 a frame after (0.3 to 0.45 ms each, at most about 1.5 cold). It draws
  them, once all are chosen, as thinner and dimmer ribbons (`o.ribbon2`, `[width, least pixels, alpha]`, `[half the
  ribbon's width, 1, 0.35]`) in the selection's own instanced draw, beneath its own (no draw more: `DRAW.draws` stays 23),
  gliding, blending and fading as they do; its answer says `links2` and `more`, `selMore()` is true while it chooses,
  `stats()` has `sel2` and `sel2More`; the bench's switch `net.sel2` (V5's review, `tools/bench/SPEC.md` 23.2: 0 to
  `DRAW.sel2`, read each frame while a selection is shown, a change chosen again; outside a bench job the budget) lets one
  `ab` job measure it. The lit neighbours' glow and the marks are drawn after the ribbons since (over
  them; their depth test stays on, so a node in front still hides them: only their order among the see-through draws
  changed, and both are additive, so against the links nothing changed either). Nothing per frame but a step while one is
  under way and the switch's lookup while a selection is shown; nothing made but the stepper.
- **`netSet`** (`@netset`): its `idle` says busy while its network's selection is still choosing (only while the set is
  on show), so a paused page at rest draws on until the neighbours' links are in (`pageBusy`).
- **NETV, NETVS, the studio, the network starter**: unchanged; they select as before and get the neighbours' links.
- **A room**: no change of shape. The selection is already shared (NETVS's `sel`); the neighbours' links follow from it,
  the filter and the pack, the same on every device. No `FORMAT`, `COLLAB_V` or `src/shape.json` change, and no switch:
  a story that wants none sets `DRAW.sel2 = 0` in its own `engine/e2_scene.js` (a call, `budget: { sel2: 0 }`).
- **The floors**: unchanged (NETD and `netSet` stay 347, NETK 323). A story's own code calls nothing new; the behaviour
  comes with the shell's `engine.js`, its NETK, NETD and `netSet` from the same file, so on an older shell a network
  story simply draws no neighbours' links. Only `engine.js` and the studio's build change (every story's `main.js` and
  `src/program.json` stay byte for byte), which needs a shell release: the release that carries V5 (its number in plan row
  V5).
- **The proof** (9 December 2026): `node tools/nets/test.mjs` (169 checks since V5's review): in Node, a pack's selection's links and
  `ringSteps` at once and two links a step against brute force on 40 random graphs (loops, repeats, ties, a node taken out,
  `ok` asked with the listed node and the other end); in Chromium (`tools/nets/view.html`), node 4 of the kinds pack
  selected: its 11 neighbours' links the brute force's, in the one draw beneath its own (the fourth bytes), the kinds kept
  (one kind: 1), none with `sel2` 0 and as many draws, three links a step over four frames the same links, a hub's way
  (`o.ringNow` 0: none in `select`'s own call, the heap in the next frame) the same ribbons byte for byte, the bench's
  `net.sel2` (5, 0, past the budget, none) chosen again at each change, a hover alone none. The headless pictures: a ring, a scale-free network near and far and a hub, with and without (`&sel2=0`). Not
  measured on a headset.

## Translations as data (T1, 9 December 2026)

Row T1 of `docs/plan-2026-12-08.md`, the framework part only: a story's words in one data file, by key and language, so a
second language is a column more and no code. The pass story keeps its own way (its language switch, `passLang`); no
other story moved but airports, English only.

### The file: `src/text.json`

```json
{ "about": "...", "langs": ["en"], "strings": { "title.lede": { "en": "A story package, made from the template" },
  "title.points": { "en": "{0} points gather into a ball." }, "ch.title": { "en": "Hello" } } }
```

- `langs`: the story's languages, codes (`en`, `de`, `pt-BR`); the first is the one it is written in: its recording is
  `audio/narration.mp3`, a chapter's name in it is the timeline's.
- `strings`: a key (a letter, then letters, digits, `_ . -`; 80 at most) and its words in every language listed. `{0}`,
  `{1}` ... are values the story fills in. The words are what the place they go to takes: HTML on the story panel and in
  a label (a `<b>` may stand there), plain text in the panes.
- Keys the shared parts read by name: `ch.<chapter>` (a chapter's name; in the first language the same as
  `timeline.json`'s, which the studio and the bake read), `tab.<tab>`, `scene.<set>` and `scene.<set>.about` (the tabs'
  and scenes' words, put into `TABS` and `SCENES` when the language changes). Every other key is the story's own.
- The build pastes the file after the sets and the timeline as one line, `const TEXT = { langs, strings }` (`about` left
  out; `tools/engine/text.mjs` `pasteText`). `TIMELINE.fp` does not change with it.

### The parts (the group `@lang`, `e3_story`)

`@story-std` takes `@lang` before the chapters (airports, which takes the parts one by one, on a line of its own):

- `LANGS` (the story's languages), `langStart` and `LANG`: the language on show on this device. One language: that one,
  nothing read or kept. More: the link's `&lang=<code>` (kept), this story's choice kept on this device (`localStorage`
  `<key>Lang`, as the pass story keeps `passLang`: one story's choice is not another's, whose languages may differ), the
  device's own languages in order (`de-AT` is `de` where the story has no `de-AT`), else the first. **Never in a room's
  state**: `XDEF` holds no language, `collab.state()` is the same in every language.
- `T(key, ...values)`: the words in the language on show, `{n}` filled. A key the story lacks gives the key itself (the
  build refuses a key `T` is given that names none: below).
- `num(n)`: a whole number as the language writes it (12,345 in English, as the kit's `fmt`; 12.345 in German).
- `chName`, `tlChapters~2`: the chapters named in the language on show. `label~2`: a label's `{<key>}` (a timeline label,
  `"<b>LHR</b>{lbl.london}"`) put in.
- `storyPanel` (and the block `panelWrite`, in `@story-end` where `@chapters` stood): the story panel written from the
  story's own `storyHTML()` (one chapter's panel text a key, in the language on show), with `langSwitch` above the
  chapters, then each chapter's timed elements and the story's own `storyItems()` where it has one. The subtitles in a
  headset (`xrCaption`) read the same elements, so they follow.
- `storyHTML` (26 December 2026; needs 407; no group takes it): that function for a story whose lines come from a script: every line
  the timeline times, in the order `text.json` has them, `<chapter>.title` a heading, `.go` the button into explore mode,
  `.credits` small print, the others paragraphs, each with its `.say` for the voice. `tools/story/README.md` has it in use.
- `langRows()`: the switch as a chips row for `PANES` (`...langRows()` where the story wants it; nothing with one
  language). `drawMainFoot` (`e6_panels`, in the default): the switch at the foot of the headset's story panel, at the
  hint's right, regions `lang:<code>`; a story with one language draws exactly what it drew before.
- `setLang(l, keep = true)`: the language changed on this device. It names the chapters again, writes the story panel
  again, times the lines and the timeline again (an arrangement laid over it again), the chapter list, `TABS` and
  `SCENES`, a set's own `setLang` where one has it, the panes, explore mode's labels, the headset's panels (drawn again
  whole), then `audioLang`.
- The headset menu's buttons (plan row PL, 16 December 2026): the part `storyReturn` returns `langs()`, `{ list: LANGS, on:
  LANG, set: setLang }` once the story is built and has more than one language (null otherwise; `typeof LANGS`, as a
  story may take no `@lang`), so the shell's limited menu shows a button a language, each named in itself
  (`docs/agents/shell.md`, "The story's languages in the headset's menu").
- Words of the engine's own a story in more than one language gives in its `src/text.json` (in English without them):
  `name` and `name.sub` (its name and the line beside it in the page's top bar and the browser's tab, `storyReturn`'s
  `words()`, asked for where the language on show is not the first: `story.json`'s words are in that one), `bar.turn`,
  `bar.on`, `bar.off` and `bar.whole` (Turn, On, Off and Whole scene: `buildExplore`'s `turnBar` on the page, `drawFootX`
  in the headset, where a longer word for Turn moves the rest on) and `slides.on`, `slides.off` (the slideshow's button).
- `NUM` (changed in place): a slider's `label` may be a function, `() => T('x.size')`, read each time it is drawn; a
  switch's `toggle` and a pane row's words already could be.

### A recording a language (`e7_app`, in the default)

`narrationName(l)`: `audio/narration.mp3` for the first language, `audio/narration-<code>.mp3` for another where the
package's index lists it, else the first's (the words stay in the language chosen). `narrationFile~2` and
`hasNarration~2` read it for the language on show. `audioLang()` (from `setLang`) swaps the recording from where the story
is, as a copy's recording comes in (`arrVoiceSwap`); an arrangement's recording stays. One timeline: every language's
recording keeps the narration's timing, as the pass story's two do.

### What the build checks (`tools/engine/story.mjs`, `tools/engine/text.mjs`)

- The file itself (`check`): its fields, the codes, every key in every listed language, no language the story does not
  list. A translation whose `{n}` differ from the first language's is a warning. A key without a listed language:

  ```
  packages/airports: src/text.json:
    "title.lede" has no "de", a language the story lists (langs: en, de): write its words in de
  ```

- The words against the story (`storyFaults`): a key `T` is given that the file lacks
  (`T('zz.nowhere') in the story's text: src/text.json has no "zz.nowhere" (write its words there, in en, de)`), a
  timeline label's `{<key>}` the file lacks, `ch.<key>` in the first language unlike the timeline's name; with more than
  one language a chapter without `ch.<key>` is a warning. A key `T` is given (`tCalls`, read off the text, nothing run;
  `foo.T(...)`, `new T(...)` and `function T(` are not calls of it): one written whole as its first argument,
  `T('paths.def')`; each whole value of that argument, `T(n === 1 ? 'p.more.one' : 'p.more', n)` (a value: at the
  argument's start or after `?`, `:`, `||`, `&&` or `??`, and at its end or before `:`, `||`, `&&` or `??`; not a
  comparison's `'btw' === m` nor a part of a sum); and where the argument is a property, `T(X.pathErr)`, each whole value
  the text gives that property (`X.pathErr = 'p.err.ends'`, `X.pathErr = c ? 'p.err.closed' : 'p.err.none'`). A key put
  together, `T('color.' + v)` or ``T(`color.${v}`)``, cannot be read whole: a warning when the file has no key that
  begins so (the shared parts' `ch.`, `tab.` and `scene.` excepted, each guarded where it is read). A key passed through
  a plain name, `T(k)`, is not read: the words it names show as the key when missing.
- The words and the parts come together: `T` or `LANGS` taken without `src/text.json`, or the file without `@lang`, is
  refused, naming the line to write.
- `PART_FLOOR`: `LANG_PARTS` (the 18 parts above) at 350, so a story taking them states `needs` 350. 350, T1's release (v350).
- `tools/packages/check.mjs` warns on a key the story names nowhere (`unused`: a key counts as named when it is quoted
  whole, written `{key}`, begins with a prefix `T` is given with a value after it, `T('color.' + v)`, or one quoted by
  itself, `'color.'`, is a named key with an ending `T` is given after it, `T(k + '.say')`, or is a
  `ch.`/`tab.`/`scene.` key of a chapter, tab or scene the story names). With `--load` and more than one language it
  finds the page's switch and the headset's `lang:` regions, puts each other language on, checks that the words change
  and that both panels paint in the story and in explore mode, then puts the first back.

### The templates and `new.mjs`

All three templates (`template`, `template-globe`, `template-net`) start on it, English only: `text.json` beside
`timeline.json`, their panel text in `storyHTML()` by `T()`, a timeline label's words as `{lbl.*}`, their controls'
labels `() => T('x.*')`, `...langRows()` at the end of their Scene tab. `new.mjs` copies the file to `src/text.json`.

### Airports, the only story that moved

`needs` 349 to 350. Its 157 keys (`packages/airports/src/text.json`): the chapter names, every panel line, the tabs and
scenes, the explore panes' words (closures, pillars, modes, paths, hubs, communities and their errors), the headset
keyboard's words (`kbd.*`, getters in `e6_panels.js`). Left in English as data or engine words: the cities and airport
names, the communities' names (`COMM_NAMES`), the sets' own control words, the shell's and the engine's words (the mode
button among them). Its `collab.state()`, `shape.json`, `COLLAB_V`, `timeline.json` and `FORMAT` are unchanged; its
program differs in 328 normalised lines (129 out, 199 in; `progdiff.mjs`), program `5ac69c47167c5576` to
`6ade3c060422f5c3`, `main.js` 475,027 to 483,443 bytes.

### The proof (9 December 2026)

- `node tools/engine/all.mjs --check`: every story's `main.js` and `src/program.json` but airports' byte for byte, the
  studio's and `home.js` too; `node tools/engine/pack.mjs --check`; `engine.js` 814,216 to 826,721 bytes, gzipped
  (`gzip -9`) 268,839 to 272,801 (3.9 KB more): a shell release.
- airports against a copy of `10bd0015`, both stamped by `release.mjs`: `same.mjs` (desk and phone, t 25, 50, 75 and
  explore: 0.00 %), five story moments and seven explore states (0.00 % but the airport tab 0.22 % and the path 0.04 %,
  which the base against itself gives too: animation), `panelsame.mjs` (57 moments, 419 clicks, the same; its `lang`
  field read only for a story with two languages), `xrsame.mjs` (14,430 values, 0 differ), `shot.mjs airports globe` (no
  difference), and the page's texts in 19 steps (228 texts and `collabState()` the same).
- `test-groups.mjs` 137, `test-extend.mjs` 50, `test-globe.mjs` 81 (the globe template refused at 341, taken at 350),
  `tools/packages/test-check.mjs` 99, `test-new.mjs` 129 (a two-language copy built, a missing `de` and an unknown key
  refused, a spare key warned, the switch shown and pressed on the page and the headset's panel); `node tools/test-own.mjs`
  on the stamped copy (the studio's change below applied there): all 40 passed; smoke blocks `airports`, `engine`, `stated`, `headset`.
- In the tree, `test-check.mjs` and `test-new.mjs` are red until release 350 (their stories need 350).
- The studio's voice lane (`tools/studio/engine/e7i_timing.js`, `tlSay`, `tlArgs`) reads a line's words out of
  `main.js`; a line written `${T('<key>')}` needs the words from `TEXT`. The change was left out of this row (another
  builder works in `tools/studio/`) and goes in after it (`tlText`, a function before `tlSay` that reads each
  `T('<key>', ...)` as its words in the first language, then `tlSay`'s `T = tlText(String(text))`): until then
  airports' Voice lane finds none of its spoken lines and `test-bake.mjs` fails 5 of 32 checks (with it, 85 of 85, the
  studio built with it on the stamped copy).
- Untested on a headset: the switch at the story panel's foot and in explore mode's panes in a worn headset, a second
  language's recording swapped in a headset session. *Measured since (9 December 2026):* Network theory with its words
  from `src/text.json` on q3x, nobody wearing it (`docs/headset-runs-2026-12-08.md` part 46, v350: played whole, job
  `20261209-070959-x65p`, every chapter's mean within 0.07 ms of v344's; the slider and switch plan, job
  `20261209-071005-nrsr`, 0 missed, the closures tab drawn from the words file as before). No second language exists yet,
  so the switch was never pressed; still untested: that, a recording swapped in a session, a worn headset, how any voice sounds (unheard).

## The cell (S1, 9 December 2026)

Plan row S1 (`docs/plan-2026-12-08.md`), "the cell as a standard, framework only": the parts and a starter for a new story
whose scene is a human cell; no story moved (ppicell and spatial keep their own cells: `node tools/engine/all.mjs --check`
showed every build unchanged byte for byte). Generalised from the two cells the app had, ppicell's `sets/cell.js` and
spatial's `sets/model.js` (the same cell: membrane, nucleus, envelope and pores, nucleolus, the ER's three perforated
sheets, the Golgi's five cisternae, 7 mitochondria, 7 lysosomes, 8 endosomes, 5 peroxisomes, microtubules from the
centrosome and an actin web), and spatial's way of writing proteins (`SYM|name|what|place[:hint] ...`). Three groups:

| Group | Area | Parts |
| --- | --- | --- |
| `@cell-data` | `e1_head` | `CELLK` |
| `@cell` | `e2_scene` | `BALLD`, `CELLD`, `cellSet` (needs `@cell-data`) |
| `@cell-pane` | `e4_explore` | `cellOk`, `cellOf`, `cellPress`, `cellRows`, `pickWith~3`, `pickPos~3`, `pickText~3`, `choosePick~3` |

### The data half: `CELLK` (`e1_head`, the group `@cell-data`)

Plain JavaScript, no three.js: `tools/engine/cellk.mjs` runs the part's own text in Node (a story's `src/test-data.mjs`,
`tools/engine/test-cell.mjs`).

- `CELLK.model(o)`: the cell (`{ pm, nuc, nucl, gdir, er, golgi, centro, erMask, eScale, mitos, lysos, endos, peroxs,
  pores, mts }`, radius about 1 for about 20 micrometres). `o.seed` (17), `o.pores` (44), `o.axes` (`'ppicell'`, the
  default, or `'spatial'`): the two cells differ in one number only, the perpendicular each mitochondrion's axis turns
  from; `model()` is ppicell's to the last bit, `model({ axes: 'spatial' })` spatial's, its pores too (`test-cell.mjs`
  proves both from the stories' own sources).
- `CELLK.PLACES`: the thirteen places, spatial's keys, order and colours (`ext`, `pm`, `cyto`, `cytosk`, `nuc`, `nucl`,
  `ne`, `er`, `golgi`, `mito`, `lyso`, `endo`, `perox`), each `[key, name, short, rgb, organelle]`; `CELLK.ORGS`: the ten
  organelles in the order a story reveals them (`pm`, `nuc`, `nucl`, `er`, `golgi`, `mito`, `lyso`, `endo`, `perox`,
  `cytosk`); `ix(key)`, `org(key)`, `hex(key)`; `HINTS`: `in`, `out`, `pore`, `pore-in`, `pore-out`, `mt`, `actin`.
- `CELLK.parse(text)`: one protein a line, `SYM|name|what it does|place[:hint] ...` (`#` a comment), its usual place
  first: the places UniProt's subcellular location and the Human Protein Atlas give, illustrative and well documented,
  the story's own. A hint says where in a place: `in` an organelle's lumen or matrix (the envelope's inner face), `out`
  its outer face, `pore` (and `pore-in`, `pore-out`) a nuclear pore, `mt` and `actin` the cytoskeleton's two; none: the
  membrane for a membrane or organelle, the volume for the cytosol, nucleus, nucleolus and outside. It throws, naming the
  line, on a line of the wrong form (four fields with `|` between them, so no `|` inside one: the message says so), a
  place or hint it does not know, a hint where it means nothing (`in` and `out` only on `pm`, `ne`, `er`, `golgi`,
  `mito`, `lyso`, `endo`, `perox`; the pores only on `ne`; `mt` and `actin` only on `cytosk`: `CELLK.HINT_AT`), more
  than one hint on a place (`nuc:in:x`), a symbol twice, a place twice. spatial's whole list reads.
- `CELLK.layout(C, P, { per, size, seed })`: `per` balls (6) a protein in each of its places, radius `size` (0.013), as
  `{ n, ball (x, y, z, r a ball), place, prot, rand, runs, of, used }`; each protein's spots from a seed of its own (a hash
  of its symbol, place and `seed`), so a protein added or removed moves no other.
- `CELLK.moves(C, L, P, list)`: `[{ sym, from, to, at: [a, b] }]`, a protein's balls in `from` travelling to `to` over the
  stretch `a` to `b` of the set's `<k>_move`; they end on its balls in `to` where it lists `to` (those hidden meanwhile),
  else on spots of their own there; across the envelope through the pore nearest the travellers, the leg in the cytosol
  kept off the envelope (a traveller on the far side goes round). Refused: a protein not listed, a place there is not, a
  `from` the protein does not list. `CELLK.moveAt(C, L, m, u, out)`: the travellers at progress `u`, a function of `u`
  alone (seekable), each a little after the last (`moveU`).
- `CELLK.anchors(C)`, `CELLK.SEG(detail)`, `CELLK.tris(detail)`: label places; each skin's segments; the triangles three.js
  r128 makes (28,024 at the default detail 0.5, the exposome's halved spheres; 115,584 at 1, the segments the two cells use; the total is CELLD's own,
  with two mitochondrion membranes as ppicell has, where spatial has one).

### The cell drawn: `CELLD` and `cellSet` (`e2_scene`, the group `@cell`)

- `CELLD.skins(K, set, C, o)`: the skins in the two cells' shader (a lit rim, see-through, no depth written; the ER's
  sheets cut by `erMask`, the mitochondria's cristae), each organelle kind's copies merged into one geometry: 12 draws (the
  membrane, the nucleus, its pores, the nucleolus, the ER, the Golgi, the mitochondria's two membranes, lysosomes,
  endosomes, peroxisomes, the centrosome, the cytoskeleton's lines). Small skins and the ER draw front faces only (spatial's
  rule: a headset is short of fill). `alpha(key, a)` an organelle's strength; at 0 its draws are hidden. Each vertex
  keeps its own coordinate scaled but not turned or moved (`aO`, as the two cells scaled their geometry first), so a
  mitochondrion's `aO.x / aP` runs -1 to 1 and its cristae are the two cells' (about four and a half stripes).
- `cellSet(K, O, name)`: the set. Options: `proteins` (`parse`'s text or list), `per`, `size`, `seed`, `moves`, `detail`
  (0.5), `pores`, `cytosk`, `cell` (`model`'s options), `way` (the balls' `BALLD` way: `'ico80'`, real spheres of 80
  triangles, up to `spheres` balls; `'imp'` past), `spheres` (that count: `DRAW.spheres80`, 10,000, measured for balls
  alone on drawlab; a story or a bench A/B lowers it should the skins and the balls together go over a frame). Params (`k` its key): `<k>_a`, `<k>_shell` (the skins, 0 to
  1), `<k>_org` (organelles revealed in `ORGS`' order, 0 to 10, each easing in over one), `<k>_prot` (proteins revealed, 0
  to 1, each at its turn, a dither fade), `<k>_iso` (a place's number, alone: its balls and organelle bright, the rest dim;
  -1 none; a step param), `<k>_sel` (a protein's number, its balls larger and bright, the rest dim; a step param),
  `<k>_move` (0 to 1, the moves); `update(S)` reads only these, and repaints the balls only when one of `prot`, `iso`,
  `sel`, `move` changed, with no new arrays a ball while a move runs (`moveAt` and the colours write in place). Anchors: `centre`, each organelle, `sel` and `mover` (where the selected protein's first ball and
  the first traveller are now; each its own array, written in place). Views: `default` [20, 12, 3.4], `close` [30, 8, 2.3], `nucleus` [25, 10, 1.5 at the
  nucleus]. `keepClear`: the skins as every mesh (the close-view fit keeps the membrane 0.35 m from where the head was);
  the balls, inside it, not sampled. `explore()`: every organelle and protein shown. `cellv`: the Cell tab's hold (`P`,
  `L`, `C`, `M`, `used`, `balls`, `tris()`, `hit(raycaster)`, `pos(i)`).
- `BALLD` (step 10, drawlab's) draws the proteins: one draw, a pick through its grid (built only after a move), the dither
  fade for `<k>_prot`.

The starter's cost, counted headless (`tools/engine/shot.mjs`): 13 calls, 45,304 triangles (28,024 skins and 216 balls of
80), 752 line segments; at `<k>_org` 3.5 with no proteins 5 calls. Frame times are the headset's (below).

### The Cell tab (`e4_explore`, the group `@cell-pane`)

`cellRows` (the tab's `PANES` function): *Show one place* (chips: All and each place the story's proteins use, with its
colour), the fields `cellShell` and `cellMove` as switches where `XDEF` has them, and the picked protein's line
(*Selected: SYM, name: what*, cut at three lines on the headset's panel, then on a row of its own, never cut, *In this
map: its places.*, a place a move of it ends in said apart, *Once it has moved: the nucleus.*, since its balls there
show only once the move has brought them), or how to pick. `cellOk.place` and `cellOk.prot` test the
fields `cellIso` (a place's key, `''` none) and `cellSel` (a protein's number, -1 none); `cellOf()` finds the first cell
set of the story; `cellPress(q)` sets `cellIso` from a chip. A pick is `{ cell, i, p }` (`pickWith~3`), never the ray's
distance: the headset's tip keys on the pick's JSON, and a distance that shakes with the hand would redraw and upload
it every 100 ms (v235, v236). Pointing at a ball names its protein (`pickText~3`), pressing
selects it in `cellSel` and again lets go (`choosePick~3`, the `pick` sound through `sfxAct`): the story's `XDEF` holds
the selection, so a shared room sees the same. The story drops `@explore-std`'s stubs:
`//#use @explore-std -STEP -pickWith -pickPos -pickText -choosePick`.

### The template and `new.mjs --cell`

`tools/packages/template-cell/` (its `README.md`; `tools/packages/AUTHORING.md`, section 16): the template with its set
replaced by a cell: `sets/data.js` (26 proteins, each in its documented places, `moves` RELA from the cytosol into the
nucleus, `facts` of the list, `madeFacts(C)` of the made cell), `sets/cell.js` (one line: `cellSet` with the data's
proteins and moves, `per` 8, `detail` 0.5), `engine/e1_head.js` and `engine/e2_scene.js` (`//#extend`: `@cell-data`,
`@cell`), `engine/e3_story.js` (four chapters' words, `storyVals()` `er` and `mover`, `madeFacts` merged into `FACTS` as
`buildStory` begins), `engine/e4_explore.js` (`@cell-pane`, the four fields, `PANES.parts`, `STEP`), `text.json` and
`timeline.json` (four chapters, 66 s: the membrane, the rooms revealed and labelled, the proteins and the ER alone, NF-κB
selected and moved into the nucleus with the camera on it; the narration on its own clock, `[[0, 0], [66, 66]]`). The
Cell tab's key is `parts`, not the set's name, which `new.mjs` renames. `node tools/packages/new.mjs <key> --cell [--set
<name>]` writes it (the set `cell` unsaid; the word stays in the prose, renamed only where the code names the set: its
params, strings, `SETS.cell`, `scene.cell`, `NARROW`'s key, its file), its `needs` the floor below, and a
`src/test-data.mjs` that reads, places and moves the proteins in Node (`tools/engine/cellk.mjs`) and checks `facts` and
`madeFacts`. The set harness draws the cell alone: `node tools/engine/shot.mjs <key> cell --p cell_a:1` (its `--p` for
the other params; the template's `cell_a` rests at 0).

### The floors

`PART_FLOOR` 351 for `CELL_PARTS` (`tools/engine/story.mjs`: `CELLK`, `CELLD`, `cellSet`, the eight of `@cell-pane`),
(S1's release, v351). `BALLD` needs none of its own (in `engine.js`
since step 10, v307). `NEEDS_DECL`
says what each reads, `DECL_HOW` which group to take, `ROWS_MADE` the rows `cellRows` makes (chips, toggle, sub), so the
build adds their drawing parts. The groups are pinned in `tools/engine/test-groups.mjs` (`cell-data`, `cell`,
`cell-pane`). No published story takes them.

### The proof (9 December 2026)

- `node tools/engine/test-cell.mjs` (71 checks): the model is ppicell's and spatial's cells to the last bit; parse and its
  refusals (a hint where it means nothing, two hints, a `|` inside a field among them); every ball of spatial's whole list and the template's where its place and hint say; the layout the same twice,
  a protein added moving no other; the moves (pore, ends, seekable, refusals); the set's params, seeks in any order, the
  organelles revealed (hidden at 0), a place alone, a protein selected, anchors (sel and mover each its own array), views,
  `keepClear`, `explore()`, a pick (the same ball from two distances the same pick); the skins' own coordinates (a
  mitochondrion's `aO.x / aP` within -1 to 1, the ER's on its sheets);
  the counts (the skins' triangles as three.js makes them, 13 draws at most, 216 balls in one draw, impostors past
  `DRAW.spheres80`, the template's whole cell under 50,000 triangles).
- `node tools/packages/test-new.mjs` (`--cell --set body`: written, built, `--check`, the index, its data's test, the cell
  parts in `main.js`, the params renamed, the tab's key kept, `needs` the floor; `--cell` refused beside `--net`); on a copy
  stamped a release higher, its `check.mjs --load` too (171 of 171); `test-groups.mjs`; `node tools/engine/all.mjs
  --check`; `pack.mjs --check`.
- A `--cell` story loaded headless on a copy stamped a release higher (`check.mjs --load`: played, explored, the headset's
  panel painted on both tabs), pictured at five story times and in explore mode, and its set alone in five views.
- Untested on a headset: everything a frame costs (the starter's 13 calls and 45,304 triangles, the see-through skins'
  fill near and inside the cell, detail 1's 115,584), the Cell tab in a worn headset, the pick on balls with a hand, the
  close-view fit (`keepClear`) with a head near the membrane. *Measured since (9 December 2026, v351):* a story made from the
  starter on q3x, nobody wearing it (`docs/headset-runs-2026-12-08.md` part 47): played whole, job `20261209-083542-17cj`,
  8.37 to 8.39 ms, GPU 52 %; explore stretches, job `20261209-083544-wm2p` (216 balls: 16 calls, 45 k triangles, GPU 44 to
  60 %), and the ladders with 8,910 and 9,990 real spheres (jobs `yx51`, `u9yo`) and detail 1 (`fj05`, `2ftf`): every row held
  120 Hz by its mean, the GPU 83 to 97 % busy at the full counts, detail 0.5 right. Pictures looked at (the cell, its
  proteins, the Cell tab as meant). Still untested: a worn headset (comfort, the head inside the cell, the pick tip with a
  hand), 6,000 or 7,000 balls, sound.

## Proteins (S2, 9 December 2026)

Plan row S2 (`docs/plan-2026-12-08.md`), "proteins as a standard, framework only": the parts and a starter for a new
story whose scene is proteins as structures; no story moved (ppicell, crowds, drawlab and zoom keep their own:
`node tools/engine/all.mjs --check` showed every build unchanged byte for byte, no `main.js` or `program.json` changed).
Generalised from Back into the cell's `sets/structs.js`, `balls.js`, `crowd.js` and `models.js` (a protein's structure
file, its coarse balls, its surface, its residues as balls, a crowd of a few kinds packed in a cube) on the drawing parts
of step 10 (`BALLD`, `MOLC`, `molCoarse`) and `DRAW`'s numbers. Three groups:

| Group | Area | Parts |
| --- | --- | --- |
| `@prot-data` | `e1_head` | `PROTK` |
| `@prot` | `e2_scene` | `MOLS`, `molLoad`, `molParse`, `molMaterial`, `molCoarse`, `BALLD`, `MOLC`, `protPrep`, `protSet` (needs `@prot-data`) |
| `@prot-pane` | `e4_explore` | `protOk`, `protOf`, `protKindP`, `protPress`, `protRows`, `protSig`, `pickWith~4`, `pickPos~4`, `pickText~4`, `choosePick~4` |

### The data half: `PROTK` (`e1_head`, the group `@prot-data`)

Plain JavaScript, no three.js: `tools/engine/protk.mjs` runs the part's own text in Node, and `protMade(dir, O)` there
reads a folder's structure files and packs the crowd with the very text of `e2_scene.js`'s `molParse`, `molCoarse` and
`protPrep` (a story's `src/test-data.mjs`, `tools/engine/test-protein.mjs`).

- `PROTK.parse(text)`: one protein a line, `key|name|what it does|credit|share`, with an optional sixth field `|SYM SYM`
  (`#` a comment). The key is its structure file's name in the story's own `models/` folder (`models/<key>.mol`, built by
  `tools/mol/build.py` from `src/models.json`; `tools/mol/README.md`); the credit is where the structure comes from (the
  file's own: a story's test checks they agree); the share its part of a crowd (above 0, relative to their sum); the
  symbols the gene symbols a cell story's lines (S1, `CELLK.parse`'s `SYM`) name it by. It throws, naming the line, on a
  line of the wrong form (five or six fields, so no `|` inside one), a key that is no key, a key an anchor of `protSet`
  takes (`centre`, `hero`, `sel`, `corner`, `chain<n>`), a key twice, an empty field, a share that is no number above 0,
  a symbol that is none, more than 255 proteins (a crowd's kinds are bytes).
- `PROTK.packer(o)`: a crowd packed a slice at a time, as ppicell packed its cube (`test-protein.mjs` proves it packs
  ppicell's own cube again to the last bit, every molecule's kind, middle and phase and every ball where it landed): the
  kinds largest first (by reach), each molecule a random middle in the cube and a random turn (three.js r128's Euler turn
  in its own arithmetic, `PROTK.quat` and `turn`, with no three.js), kept where none of its balls comes nearer another's
  than `tol` (0.9) times their two radii, a kind stopping at its share of `want` or after `misses` (400) tries in a row;
  `obst` keeps room free (the protein shown alone's place in the middle, `protPrep`'s `hole`). From its seed (23), the same
  crowd on every device and at every seek: nothing in it is live. `step(ms)`, `done()`, `mols`, `arrays()` (what `MOLC.make`
  takes).
- `PROTK.PAL` (the crowd's colours in turn, ppicell's five first), `CHAINS` (a protein's chains' colours, near), `rng`
  (mulberry32), `reach(balls)`, `bySym(P, sym)` (the bridge to S1: the protein that stands for a cell protein's symbol, so
  a cell story can open one of its proteins as its structure; S4's to use).

### The proteins drawn: `protPrep` and `protSet` (`e2_scene`, the group `@prot`)

- `protPrep(O, ms)`: a step of the set's making, in the load's steps (`SETS.prot.prep = ms => protPrep(PROT, ms)`): the
  lines read, the structure files fetched from the story's own `models/` (`O.urlOf`, unsaid `f => pkgUrl('models/' + f)`;
  a file that cannot be had leaves its protein out), each one's coarse balls (`molCoarse`: the file's own), then the crowd
  packed a slice a step. What it made stays on the options (`O.made`), so the set is made at once from it.
- `protSet(K, O, name)`: the set. Options: `proteins`, `urlOf`, `crowd` (`{ side: 550, want: 600, tol, seed: 23, misses }`
  in angstroms; `false`: none), `size` (the cube's side in the set's units, 1.2), `hole` (`false`: no room kept), `heroR`
  (every protein shown alone at this radius, 0.32), `colours`, and `MOLC`'s `px`, `fade`, `budget`. Params (`k` its key):
  `<k>_a`; the protein alone: `<k>_one` (0 to 1, a dither fade), `<k>_look` (0 far: its few coarse balls; 1 middle: its
  surface; 2 near: each residue a ball coloured by its chain; a dithered cross-fade over 0.4 about 0.5 and 1.5, one look
  showing the lower share of its pixels and the next the upper, never both whole), `<k>_hero` (which, by number; a step
  param), `<k>_chain` (one chain lit, the others dim and the surface glowing over its residues; -1 none; a step param),
  `<k>_fit` (its size, from its own to the crowd's scale in the room at the crowd's middle: one protein shrinking into the
  crowd it is one of); the crowd: `<k>_open` (from a dot to the cube; 0 hidden), `<k>_kind` (one protein lit, the others
  dim; -1 none; a step param), `<k>_sel` (a molecule selected: its kind lit, its far balls bright and a level ring about
  it, drawn over the molecules in front, 480 triangles, one draw while one is selected; a step param); and
  `<k>_turn` (both turned about the vertical, degrees: the crowd's only motion, never live). `update(S, t)` reads only
  these; the crowd's levels (far balls, middle surfaces, near surfaces) follow the camera (`MOLC`, by each molecule's size on
  screen) and are settled again at a seek (a jump of `t` or of `<k>_open` past 0.25), so a crowd jumped to has the levels
  a crowd made there has (`test-protein.mjs`: the same draws, counts, colours and bytes whatever came before), and keeps them
  while the time and the view stand still (`MOLC` raises a full level's threshold only while it turns a molecule away: before
  v397 it rose at rest, and a seek's levels in the protein starter came out as the frames' pace left them, one run in a few).
  The settle reads the camera as the frame has placed it for the new time (`frame` places it before `updateSets`). Anchors:
  `centre`, `hero` (above the protein alone), `chain0` ... `chain7` (its chains' middles; a chain it lacks: the centre),
  `corner`, `sel` and each protein's key (its molecule nearest the middle), each its own array, where it is now. Views:
  `far`, `default`, `near` (the protein alone), `cube` and `inside` (the crowd). `keepClear`: the protein alone sampled, the
  crowd (which `inside` stands in) not. `explore()`: the crowd open, the one alone hidden. `protv`, the tab's hold: `key`,
  `P`, `n`, `kind`, `count`, `hex(i)`, `info(i)` (residues, chains, size), `hit(raycaster)` (the protein alone while it is
  shown, else the first molecule the ray meets, each a sphere of 0.8 its reach, the radii worked out once: no per-frame
  picks, nothing made per ray), `sig(out)` (what `hit` reads beyond the ray and the set's matrix, for `protSig`), `pos(m)`, `stats()`
  (`{ hero, crowd, over }`), `crowd` (its `MOLC`).
- The protein alone is one `BALLD` (its coarse balls, then its residues; real spheres up to `DRAW.spheres80`, the near
  balls counted only while they show; colours written when the lit chain changes, each look's alpha bytes, far or near,
  sent only when that look's byte changes, so a far-to-middle fade sends the few far balls) and its surface as one tinted instance (`molMaterial`, a dithered copy only while it
  fades). The crowd is `MOLC`: far balls in one `BALLD` draw, middle and near surfaces instanced by kind.

The starter's cost, counted headless (`tools/engine/shot.mjs`, 640x400): the protein alone 1 call (ubiquitin far 480
triangles, middle 1,200, near 6,560; tubulin's pair near 69,040, a cross-fade 2 calls); the crowd of 600 seen whole 5
calls, 125,648 triangles; from inside 15 calls, 394,508 triangles; from far 1 call, its far balls alone; every view within
`DRAW` (`MOLC`'s `over()` empty). Frame times are the headset's (below).

### The Protein tab (`e4_explore`, the group `@prot-pane`)

`protRows` (the tab's `PANES` function): *Light one protein* (*Show one protein* while `protOne` is on; chips: All and
each protein, in its colour), the fields `protOne` (a switch) and `protLook` (a slider) where `XDEF` has them, then the
protein alone's lines or the selected molecule's (*Alone: name - what it does*; its residues, chains and size, the
structure's longest side; its credit), or how to select one. `protOk.kind` and `protOk.mol` test the fields `protKind` (a key, `''` none) and `protSel` (a
molecule's number, -1 none); `protKindP(k, v)` turns a key into `<k>_kind` and `<k>_hero`; `protOf()` finds the first
protein set of `SET_ORDER`; `protPress(q)` sets `protKind` from a chip. A pick is `{ prot, m, k }` (`pickWith~4`; `m` -1
the protein alone), never the ray's distance (S1's reason); pointing names the protein and its credit (`pickText~4`),
pressing selects the molecule in `protSel` and again lets go (`choosePick~4`, the `pick` sound through `sfxAct`), so a
shared room sees the same. `protSig` is the story's `pickSig` (`pickMemo`, `e5_xr.js`): the scene and the protein set's
`sig(out)` (shown alone or the crowd, their sizes and turn), so a headset's still ray over a still crowd is not tested
again each frame; a story with a `pickSig` of its own drops it (`-protSig`) and calls `protOf().sig(out)` there. The
story drops `@explore-std`'s stubs: `//#use @explore-std -STEP -pickWith -pickPos
-pickText -choosePick`.

### The template and `new.mjs --protein`

`tools/packages/template-protein/` (its `README.md`; `tools/packages/AUTHORING.md`, section 17): the template with its
set replaced by proteins: `sets/data.js` (four illustrative, well-documented structures from the Protein Data Bank, public
domain (CC0): ubiquitin 1UBQ, calmodulin 1CLL, actin 1ATN, tubulin's alpha-beta pair 1JFF, each with its credit, share
and symbols; the crowd, 600 in a cube 55 nm across from seed 23; the complex, tubulin's chains A and B; `facts`),
`models.json` (Back into the cell's own recipe for the four), `sets/prot.js` (`PROT` and `protSet`, `protPrep` as its
prep), `engine/e1_head.js` and `engine/e2_scene.js` (`//#extend`: `@prot-data`, `@prot`), `engine/e3_story.js` (four
chapters' words, `storyVals()` `complex` and `lit`, `NARROW`), `engine/e4_explore.js` (`@prot-pane`, the four fields,
`PANES.protein`, `STEP`), `text.json` and `timeline.json` (four chapters, 64 s: ubiquitin from far to near; the crowd
whole, from inside, calmodulin lit; tubulin's pair near, each chain lit and labelled; explore; the narration on its own
clock, `[[0, 0], [64, 64]]`). `node tools/packages/new.mjs <key> --protein [--set <name>]` writes it (the set `prot`
unsaid, renamed where the code names it: its params, strings, `SETS.prot`, `scene.prot`, `NARROW`'s key, its file), copies
the four structure files and their `index.json` entries from `packages/ppicell/models/` into the package's `models/` (so it
runs before anyone builds a structure; refused, writing nothing, if one is missing there), its `needs` the floor below,
and a `src/test-data.mjs` that reads the proteins, finds each file and its credit, and packs the crowd in Node as the story
does (`protMade`). The set harness draws it: `node tools/engine/shot.mjs <key> prot --p prot_a:1` (`--p prot_one:0,
prot_open:1 --cam cube` for the crowd; `prot_a` rests at 0).

### The floors

`PART_FLOOR` 352 for `PROT_PARTS` (`tools/engine/story.mjs`: `PROTK`, `protPrep`, `protSet`, the ten of `@prot-pane`),
(S2's release, v352). The model parts, `BALLD` and `MOLC` need none
of their own (in `engine.js` since step 10, v307). `NEEDS_DECL` says what each reads, `DECL_HOW` which group to take,
`ROWS_MADE` the rows `protRows` makes (chips, num, toggle, sub), so the build adds their drawing parts. The groups are
pinned in `tools/engine/test-groups.mjs` (`prot-data`, `prot`, `prot-pane`). No published story takes them.

### The proof (9 December 2026)

- `node tools/engine/test-protein.mjs` (61 checks): the groups and `protk.mjs`; parse and its refusals; the packer is
  ppicell's cube to the last bit, the same sliced as at once; the template's crowd all 600 inside, no two balls nearer than
  0.9 times their radii, the middle's room free, the same twice; the set's params, the looks' bytes complementary, each
  protein alone near within `DRAW.spheres80`, a chain lit, the crowd at the views `cube`, `inside`, `far` within `DRAW`,
  the levels following the camera; seeks in any order giving the same draws as a fresh set; anchors (`sel` following the
  turn), views, `keepClear`, `explore()`, `hit`; `protOk`, `protKindP`; the template's facts and credits.
- `node tools/packages/test-new.mjs` (`--protein --set mol`: written, built, `--check`, the index, its data's test, the
  protein parts in `main.js`, the params renamed, the files copied byte for byte, `needs` the floor; `--protein` refused
  beside `--cell`); on a copy stamped a release higher, its `check.mjs --load` too (216 of 216); `test-groups.mjs`;
  `node tools/engine/all.mjs --check`; `pack.mjs --check`.
- A `--protein` story loaded headless on a copy stamped a release higher (`check.mjs --load`: played, explored, the
  headset's panel painted on both tabs), pictured at eleven story times and in explore mode, and its set alone in ten views.
- Untested on a headset: everything a frame costs (the crowd from inside, 15 calls and about 395,000 triangles; tubulin's
  pair near; the cross-fades' dithered draws; `MOLC` moving molecules between levels while the head moves), the Protein tab
  in a worn headset, the pick on molecules with a hand, the close-view fit (`keepClear`) with a head near the protein.
  *Measured since (9 December 2026, v352):* a story made from the starter on q3x, nobody wearing it
  (`docs/headset-runs-2026-12-08.md` part 49; `tools/packages/DRAWING.md`, "Proteins alone and in crowds"): played whole,
  job `20261209-092430-6a0t`, 8.38 to 8.43 ms, GPU 57 %; the lone protein at every look and the fade, the crowd of 600 at
  the cube, inside (14.3 calls, 387 k triangles, GPU 82 %) and far views, job `20261209-092433-nr6f`: every row 8.33 to
  8.35 ms; 1,229 molecules (`4vy4`) held, inside at GPU 91 %; 3,000 molecules in an 80 nm cube (`tppx`) over inside (9.85
  ms, GPU 98 %); a held ray and a selection (`hbfy`) cost no measurable time. Still untested: a worn headset (the levels
  changing as the head moves, real hands and the pick tip, comfort near the lone protein), sound, a shared room.

## The body (S3, 9 December 2026)

Plan row S3 (`docs/plan-2026-12-08.md`), "the body and its organs as a standard, framework only": the parts and a starter
for a new story whose scene is a human body and its organs; no story moved (lbi, micro, ovary, pet, topo, zoom and dive
keep their own: `node tools/engine/all.mjs --check` showed every build unchanged byte for byte, no `main.js` or
`program.json` changed). Generalised from the LBI tour's `sets/body.js` (the standing figure as a total-body PET scan) and
the tissue microanatomy story's `sets/organs.js` (`ORGAN3D`, thirty organ models), each kept to the last bit (the proof
below), with the organs placed by anatomy in the figure, One thread (the zoom story, `packages/zoom/src/sets/person.js`)
placing the eleven it shows and micro's map of where each tissue lies the rest. Three groups:

| Group | Area | Parts |
| --- | --- | --- |
| `@body-data` | `e1_head` | `BODYK`, `ORGANK` |
| `@body` | `e2_scene` | `bodyCloud`, `bodyPrep`, `bodySet` (needs `@body-data`) |
| `@body-pane` | `e4_explore` | `bodyOk`, `bodyOf`, `bodyPress`, `bodyRows`, `bodySig`, `pickWith~5`, `pickPos~5`, `pickText~5`, `choosePick~5` |

### The data half: `BODYK` and `ORGANK` (`e1_head`, the group `@body-data`)

Plain JavaScript, no three.js: `tools/engine/bodyk.mjs` runs the two parts' own text in Node (a story's
`src/test-data.mjs`, `tools/engine/test-body.mjs`).

- `BODYK.SYSTEMS`: the ten body systems, `[key, name, colour]`, in the order the chips show them: `nervous` (Nerves),
  `endocrine` (Hormones), `breathing`, `circulation`, `digestion`, `urinary`, `reproductive`, `blood`, `movement` (Muscle),
  `skin`. `sysIx(key)` (-1 none; own keys only, so `constructor` is none).
- `BODYK.ORGANS`: the thirty organs a body story may show, `[key, name, model, system, sex, radius, turn, x, y, z,
  pair]`, in lbi's figure's frame (y up, facing +z, the person's left +x, the soles at -0.95, the crown at 0.82, every x
  slimmed as lbi slims it): its model (one of `ORGANK`'s thirty, each once), its system, `'f'`, `'m'` or `''`, the radius
  of its model's unit sphere, its turn about the vertical, its middle, and whether it is a pair (the breasts, adrenals,
  kidneys, bone marrow, fallopian tubes, ovaries, testes): 0 one copy; 1 or -1 two, the first on the person's left (+x, where
  the table places it, the same side for every pair: the copy a selection brings out, its anchor and its label) and the
  second its mirror image at -x; -1 where the model is a right one (micro's kidney, its hilum facing +x in its own frame; its
  adrenal and ovary drawn the same way), so the first copy is the model's mirror image and the second the model as it is,
  each kidney's hilum towards the middle (the proof). Every organ and its mirror
  lie within 0.03 of a point of the scan (the proof). `byKey(key)`.
- `BODYK.parse(text)`: the story's organs, one a line, `key|name|what it does` (`#` a comment, blank lines skipped): the
  key one of `ORGANS`', the name the story's own word, what it does a short textbook line. It throws, naming the line, on a
  line of the wrong form (three fields, so no `|` inside one), an empty field, a key that is none of `ORGANS`' (the message
  lists them), a key twice, and no organs at all. Each organ read is `{ i, key, name, what, model, sys, sx (its system's
  number), sex, r, turn, at, pair, flip }` (`flip`: a right model's pair, the first copy mirrored).
- `BODYK.blobs(pos, k)`: a model's pick spheres, `k` (6) of them, `[x, y, z, r]` in its unit frame, from its vertices
  (farthest points first, eight rounds of moving each to its vertices' middle, each radius the distance nine in ten of its
  vertices lie within), the same on every device.
- `BODYK.ANCHORS` (lbi's: `head`, `feet`, `chest`, `belly`, `injection`, `aorta`, the point on the aortic arch the
  template's sound cue takes) and `TALL` (sole to crown, 1.776). The organ key `aorta` is a name of the figure's too: the
  figure's anchor keeps it, and the organ is reached as `organ:aorta` (below, `bodySet`'s anchors).
- `ORGANK`: micro's `ORGAN3D` (`packages/micro/src/sets/organs.js`), the thirty models to the last bit: `ids`, `extra`,
  `idOf`, `geo(id)` (`{ pos, nrm, col, idx }`, a unit sphere's size), `lite(id)`, `merged(ids)` (one geometry with a slot a
  copy), `shader(n, o)` (the slots' uniforms: `uP[n]` place and size, `uQ[n]` alpha, glow, turn and tint), `build(ids, ms)`
  (a slice at a time), `has`, `version`, `names`, and `col(id)` (a model's first colour, for a chip or a label).

### The body drawn: `bodyCloud`, `bodyPrep` and `bodySet` (`e2_scene`, the group `@body`)

- `bodyCloud(K)`: lbi's figure as a generator, a yield after each row of its grid, every 250 points of tissue, every 300
  points of each fill (`ellFill`, `tubeFill` and the vessels' `flow` are generators, taken with `yield*`), each few
  vertebrae, each rib, side and organ section (181 slices; the slowest's median about 1 ms in Node, 3.6 ms before the review
  of S3; none of the yields draws a random number, so the figure is the same however it is sliced), its seeds lbi's: `{ n,
  pos, aI, aU, aB, aSz, aK }`, 52,394 points, the arrays lbi's scan draws byte for byte.
- `bodyPrep(O, ms)`: a step of the set's making, in the load's steps (`SETS.body.prep = ms => bodyPrep(BODY, ms)`): the
  lines read, the figure's points a slice at a time (`O.scan` false: none), the models built (`ORGANK.build`, micro's
  slices) and each model's pick spheres, a model at a time, the clock looked at between slices and models (a step makes at
  least one, so even 0 ms ends). What it made stays on the options (`O.made`), so the set is made at once from it; a set made
  without its prep (a test, the set harness) does it all at once.
- `bodySet(K, O, name)`: the set. Options: `organs` (`BODYK.parse`'s lines, or its list), `scan` (`false`: the organs
  alone), `spot` (where an organ brought out stands, `[0, 0.25, 0.42]`, in front of the chest), `focusR` (its radius there,
  0.22), `ghost` (a ghost organ's alpha, 0.2). Params (`k` its key): `<k>_a`; `<k>_pet` (lbi's tracer: 0 just injected, 1
  the steady scan); `<k>_scan` (the scan's strength; it cools and dims by itself as the first organ comes, more while one is
  brought out); `<k>_org` (the organs shown in the list's order, each easing in over one unit, its size from six tenths; 0
  none, the list's length all); `<k>_names` (their labels); `<k>_sys` (one body system alone, `SYSTEMS`' number: the other
  organs ghosts, their labels dim; -1 none; a step param); `<k>_sel` (an organ selected, its number in the list: it glows;
  -1 none; a step param); `<k>_focus` (the selected organ's first copy brought out of the body to the spot, grown to
  `focusR` on a log scale, every other organ a ghost and the scan dimmed); `<k>_turn` (it turned there, degrees). `update(S,
  t)` reads only these; a system none of the organs belongs to counts as none (no ghosts), an organ number past the list as
  none. Anchors: `centre`, the figure's (`head`, `feet`, `chest`, `belly`, `injection`, `aorta`), `spot`, `sel` (the selected
  organ, where it is now), and each organ (its first copy, where it is now) as `organ:<key>` and as its key where the set
  does not name it already (every organ but the aorta, whose key stays the figure's point on the arch; never `centre`,
  `spot` or `sel`), each its own array; the labels sit on `organ:<key>`. Views: `default`
  and `side` (lbi's, the whole figure), `torso` and `organ` (the spot); a `view` control (Body, Torso, Side, Organ).
  `explore(c)`: every organ, no names, the steady scan, the organ brought out turning. `keepClear`: the points and the organ
  brought out sampled; the organs' slots (placed in the shader, their raw vertices a unit sphere) not.
- Drawn as: the scan, lbi's material to the letter (`k:scan`, drawn after the organs with lbi's brightest-along-the-ray
  blending, so its glow stays over an organ only where it lies in front), one draw; the organs, every copy a slot of one
  merged geometry placed, turned and lit by its slot's uniforms, drawn twice from one geometry: solid (`k:organs`, depth
  written) and as ghosts (`k:ghosts`, a cool tint, no depth), each slot in one of the two; each draw sends the whole
  merged index (26,620 triangles for the starter's twelve, 59,300 for all thirty: a slot shown in the other collapses to
  nothing in the vertex shader), and is skipped (hidden) while no slot shows there (the ghosts while no organ is a ghost, or
  `ghost` 0), a test of the frame's own params, so a seek gives the same; the organ brought out, its model alone (`k:out`, made at its first selection, placed by its matrix so the close
  view's fit samples it; a right model's first copy brought out as its mirror image), one draw while `<k>_focus` is above
  0. A pair's mirrored copy (the second, or a right model's first) is mirrored in the merged arrays (x and the normals' x
  negated, its triangles wound the other way, its turn negated), so a left breast faces forward as the right does.
- `bodyv`, the tab's hold: `key`, `L`, `n`, `systems()` (those the organs belong to: `{ key, name, hex, i }`), `hex(i)`,
  `sysName(i)`, `hit(raycaster)` (the organs shown solid and the one brought out, each its pick spheres in the set's frame,
  kept where each slot is now; the nearest entered: `{ i, c }`, the organ and its copy, or null; a ghost is never met; no
  per-frame picks, nothing made per ray), `sig(out)` (what `hit` reads beyond the ray and the set's matrix, for `bodySig`),
  `pos(i)`, `stats()` (`{ points, tris, draws }`).

The starter's cost, counted headless (`tools/engine/shot.mjs`, 640x400, `test-body.mjs`): the scan alone 1 call, 52,394
points; the twelve organs 2 calls, 26,620 triangles; one system alone 3 calls, 53,240 (every slot in both meshes' index,
each shown in one); one brought out 3 calls, 28,456 (the heart's 1,836 more); half-way out with a system alone 4 calls,
55,076; all thirty organs 2 calls, 59,300 triangles. Frame times are the headset's: not measured yet.

### The Body tab (`e4_explore`, the group `@body-pane`)

`bodyRows` (the tab's `PANES` function): *Show one system* (chips: All and each system the organs belong to, in its
colour), the fields `bodyScan` and `bodyFocus` (switches) where `XDEF` has them, then the selected organ's lines (*Selected:
name - what it does*, its system, *Two of them, left and right* for a pair), or how to select one. `bodyOk.sys` and
`bodyOk.organ` test the fields `bodySys` (a system's key, `''` all) and `bodySel` (an organ's number, -1 none); `bodyOf()`
finds the first body set of `SET_ORDER`; `bodyPress(q)` sets `bodySys` from a chip (the `step` sound). `bodyOk` cannot
know the story's list (`XDEF` is read before the set is made): a system none of its organs belongs to and an organ number
past its last pass it, and the set and `bodyRows` read them as none (All lit, how to select one); a story's own `ok` may
narrow them (`ok: v => bodyOk.organ(v) && v < YOURKEY_DATA.facts.organs`). A pick is `{ body,
i, c }` (`pickWith~5`), never the ray's distance (S1's reason); pointing names the organ, what it does and its system
(`pickText~5`), pressing selects it in `bodySel` and again lets go (`choosePick~5`, the `pick` sound through `sfxAct`), so
a shared room sees the same. `bodySig` is the story's `pickSig` (`pickMemo`, `e5_xr.js`): the scene and the body set's
`sig(out)`, so a headset's still ray over a still body is not tested again each frame; a story with a `pickSig` of its own
drops it (`-bodySig`) and calls `bodyOf().sig(out)` there. The story drops `@explore-std`'s stubs: `//#use @explore-std
-STEP -pickWith -pickPos -pickText -choosePick`.

### The template and `new.mjs --body`

`tools/packages/template-body/` (its `README.md`; `tools/packages/AUTHORING.md`, section 18): the template with its set
replaced by the body: `sets/data.js` (twelve of the thirty organs, the LBI tour's network of organs, each with a short
textbook line; the system shown alone, digestion, and the organ brought out, the heart; `facts`), `sets/body.js` (`BODY`
and `bodySet`, `bodyPrep` as its prep), `engine/e1_head.js` and `engine/e2_scene.js` (`//#extend`: `@body-data`, `@body`),
`engine/e3_story.js` (five chapters' words; `FACTS` adds the numbers counted from the organs as the story reads them: how
many systems, the one shown alone and how many organs it has; `storyVals()` `n`, `sys` and `sel`; `NARROW`),
`engine/e4_explore.js` (`@body-pane`, the four fields, `PANES.organs`, `STEP`), `text.json` and `timeline.json` (five
chapters, 66 s: the scan as the tracer spreads; the organs coming in, named, the scan cooling to a ghost; digestion alone;
the heart selected, brought out and turning; explore; the narration on its own clock, `[[0, 0], [66, 66]]`).
`node tools/packages/new.mjs <key> --body [--set <name>]` writes it (the set `body` unsaid, renamed where the code names
it: its params, strings, `SETS.body`, `scene.body`, `NARROW`'s key, its file, never the word in a sentence or a part's
name such as `bodySet`), its `needs` the floor below, and a `src/test-data.mjs` that reads the organs as the story does,
builds each one's model with its pick spheres, checks the system and organ the chapters show and the quoted numbers, and
keeps the organs' triangles (a pair's two copies counted) within 60,000. The set harness draws it: `node
tools/engine/shot.mjs <key> body --p body_a:1,body_org:12,body_names:1 --cam torso` (`body_a` rests at 0; `body_sel:3,
body_focus:1 --cam organ` for the heart brought out).

### The floors

`PART_FLOOR` 353 for `BODY_PARTS` (`tools/engine/story.mjs`: `BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet`, the
nine of `@body-pane`), S3's release. `NEEDS_DECL` says what each reads, `DECL_HOW` which group to take, `ROWS_MADE` the rows
`bodyRows` makes (chips, toggle, sub), so the build adds their drawing parts. The groups are pinned in
`tools/engine/test-groups.mjs` (`body-data`, `body`, `body-pane`). No published story takes them.

### The proof (9 December 2026)

- `node tools/engine/test-body.mjs` (47 checks, about 2 s): the groups and `bodyk.mjs`; `bodyCloud` is lbi's scan to the
  last bit (52,394 points, every array), the same made a slice at a time; `ORGANK` builds micro's thirty models and their
  lite copies again to the last bit, `merged` and `shader` the same; the table (thirty rows, each model once, every organ
  and its mirror inside the figure); `parse` and its refusals; `blobs` (the same each time, reaching nine in ten of a
  model's vertices); every pair's first copy on the person's left; the set's params; a pair's mirror, the kidney a right
  model (its first copy mirrored, each hilum towards the middle, brought out mirrored); seeks in any order giving the same uniforms, organ brought out,
  scan, anchors and places as a fresh set; one system alone; an organ selected and brought out to the spot at `focusR`,
  turned; the pick (the brain, the heart, the left kidney from behind as the second copy, nothing beside the body, the
  organ brought out, a ghost not met); `sig`; views, `explore()`, `keepClear`, systems and labels; the counts, no ghost draw
  while no slot is a ghost; the anchors (`aorta` kept with the organ aorta listed, `organ:<key>`); `scan: false`; `bodyPrep`
  in 2 ms steps; `bodyOk`, and `bodyRows` reading a system without the story's organs and an organ past the list as none;
  the template's facts.
- `node tools/packages/test-new.mjs` (`--body --set fig`: written, built, `--check`, the index, its data's test, the body
  parts in `main.js`, the Body tab keeping its key, the params renamed, `needs` the floor; `--body` refused beside
  `--protein`); on a copy stamped a release higher, its `check.mjs --load` too (262 of 262); `test-groups.mjs` (146);
  `node tools/test-own.mjs --no-browser` (42 passed); `node tools/engine/all.mjs --check`; `pack.mjs --check`.
- A `--body` story loaded headless on a copy stamped a release higher (`check.mjs --load`: 66 s of story, played, explored,
  the headset's panel painted on both tabs), and its set pictured: the scan, the organs named, one system alone, the heart
  brought out, all thirty organs from the front and behind.
- Untested on a headset: everything a frame costs (the scan's 52,394 points with its brightest-along-the-ray blending over
  the organs, the ghosts' see-through layer over a full figure, the organ brought out near the head), the Body tab in a
  worn headset, the pick on organs with a hand, the close-view fit (`keepClear`) with a head near the organ brought out,
  sound, a shared room.

## The zoom across scales (S4, 9 December 2026)

Plan row S4 (`docs/plan-2026-12-08.md`), "the zoom across scales as a standard, framework only": the parts and a starter
for a new story that is one seekable zoom with a scale always on screen, from the Earth to a person, into a cell and to a
protein, on the shared globe parts, `BODYK`/`bodySet` (S3), `CELLK`/`cellSet` (S1) and `PROTK`/`protSet` (S2); no story
moved (dive and zoom keep their own: `node tools/engine/all.mjs --check` showed every build unchanged byte for byte, no
`main.js` or `program.json` changed). What it takes from the two zoom stories without changing them: dive's one value on a
log scale, the size of the view, with a scale bar always on screen and its explore walk's pace (0.6 decades a second at
most, `min(0.6, 0.12 + 1.2 |dZ|)`); One thread's levels nested where the story's things are (a person at a place on the
globe, an organ, a cell's spot). From outside: Scale Trotter's flat context (a level that has grown past the view leaves
the colour of its stuff round it until the next is whole: the canvas) and CellWalk's crowd at its true size. Three groups:

| Group | Area | Parts |
| --- | --- | --- |
| `@zoom-data` | `e1_head` | `ZOOMK` |
| `@zoom` | `e2_scene` | `BUILD`, `buildMs`, `buildTurn`, `PRIME`, `primeCheck`, `primeStep`, `zoomKit`, `zoomDraw`, `zoomPrep`, `zoomMake`, `zoomSet` (needs `@zoom-data`) |
| `@zoom-pane` | `e4_explore` | `zoomOk`, `zoomOf`, `zoomSelP`, `zoomPress`, `zoomRows`, `zoomTick`, `zoomPanelSig`, `zoomSig`, `pickWith~6`, `pickPos~6`, `pickText~6`, `choosePick~6` |

A zoom story updates its sets with `updateSets~3` (the starter: `//#extend -updateSets~2` and `//#use updateSets~3` after
`@zoom`): its `buildTurn` and `primeStep` serve the zoom's hidden levels too, and the zoom set never calls `primeStep`
itself (on `updateSets~2` the levels go to the card only in a paused page's quiet frames). A story whose own lines hold
`BUILD` ... `primeStep` already drops those six from `@zoom` (`-BUILD -buildMs ...`).

### The model

- **A zoom is a list of levels**, each a set of its own (`make: K => globeSet(...)`, `bodySet`, `cellSet`, `protSet` or a
  story's own), largest first, each at least a decade below the one before. A level has its `size` in metres (what it
  measures across: the Earth's 12,742 km, a person's 1.8 m, a cell's 20 µm), its `unit` (the metres of one of its set's
  units: the Earth's radius, a metre, ten micrometres; or `s => metres`, a function of the made set, read once the sets are
  made: the one protein's, its radius read off its file, so it stands at its true size), and where it sits in the level
  before: on a globe at `place` (`[lat, lon]`, its axes east, up and south, `yaw` and `height` optional), else at `at` (a
  point of the level before, or the name of one of its anchors: `'liver'`), its own point `origin` set there and its
  `turn` (degrees). `focus` (a point or an anchor of its own; unsaid, where the next sits) is where the view goes in it.
- **One value moves it all**: `Z`, the view's size, log10 of the metres across it (7.4 the whole Earth, 0.6 a person,
  -4.4 a cell, -8.2 one protein). The view ball is `ZOOMK.V`, 2 of the root's units (the engine's views stand 3.5 back with
  a 32-degree lens), so a level's scale is `s = unit · V / 10^Z` root units to one of its own, and the timeline ramps `Z`
  like any param. `ZOOMK.range(levels, opt)` gives the slider's ends from the sizes alone (XDEF is read before any set is
  made): the first level's size plus `above` (0.6), the last's minus `below` (0.4).
- **Two levels at most**, each faded by its weight (`ZOOMK.weights(Z, xr, F)`): a level comes in as its size falls from
  10^2.2 to 10^1.0 times the view (`in`, `ZOOMK.TIER.in`) and goes as it grows from 10^0.4 to 10^0.9 times the view (`out`);
  the first never comes in, the last never goes; the chain refuses a level that comes in before the one two above it has
  gone. Between two levels where neither is whole, the going level's **canvas** (`canvas: '#rrggbb'`, the colour of its
  stuff: the ground, the liver's tissue, the cytosol) fills the view behind, a pattern that grows a decade a turn of Z;
  the chain refuses a gap with nothing drawn and no canvas. A level may give its own windows: the globe keeps longer
  (`out: [1.8, 2.4]`: its surface lies under the focus, away from the head, and its 160 by 100 sphere and its land picture
  hold to about a 50 km view).
- **In a headset each level goes sooner** (`outXR`, `ZOOMK.TIER.outXR`: from 10^0.1 to 10^0.4 times the view), so a level
  that surrounds the focus is gone before it reaches a wearer's head, which stands nearer the focus than a page's camera.
  There is no `keepClear`: "A free head" (`AGENTS.md`), nothing moves or fades because a head comes close; the zoom's
  look depends on Z alone, the same for every head. A level with its own `out` keeps it in the headset too.
- **The focus pans on the screen** (`ZOOMK.frames(Z, F)`): each level's own focus moves to the next's spot from just after
  the level fills the view (`zf0`, half a decade below its size, or 0.3 above `zf1`) to when the next comes in (`zf1`),
  eased so that the next's spot slides to the middle from where it stands on the screen at `zf0`, its offset there
  shrinking smoothly (a smooth zoom and pan, as van Wijk and Nuij's): the view never heads elsewhere and swerves late. The
  focus is one point in every level, worked out level by level in float64 from the first still on its way, so no level's
  numbers pass through another's far larger or smaller ones; each level hangs in a holder of its own scaled by `s` and
  placed so the focus stays at the root's middle, so the card's float32 sees each level's own sizes only.
- **The root's tilt** (`tilt: [[Z, degrees], ...]`, for a globe zoom `[[5.5, 90], [2, 0]]` unsaid): above 10^5.5 m the
  view looks down on the place, north up; below 100 m the person stands upright; eased between.
- **Camera speed is tied to scale**: the timeline's zoom is checked against `ZOOMK.RATE.max`, half a decade a second at a
  ramp's peak (a ramp eases: its peak is 1.5 times its mean): the build warns of each ramp of `<k>_z` past it
  (`tools/engine/story.mjs`, `ZOOMK.pace`), and a story's test may refuse it. Explore mode glides to a new Z at
  `RATE.glide`, 0.6 decades a second, gaining speed by `RATE.acc`, 3 a second, never past the target (`ZOOMK.glide`): the
  same decades a second in metres or nanometres, the Earth to a protein in about 26 s.

### The data half: `ZOOMK` (`e1_head`, the group `@zoom-data`)

Plain JavaScript, no three.js: `tools/engine/zoomk.mjs` runs the part's own text in Node (a story's `src/test-data.mjs`,
`tools/engine/test-zoom.mjs`). `ZOOMK.chain(levels, opt)` returns `F`: `{ n, L (each level: key, name, size, unit, L
(log10 of size), globe, in, out, outXR, canvas, at, origin, A, f, R, q, zf0, zf1), err (the refusals, each naming the
level), ref, tilt, zMin, zMax, V }` and its frame arrays (`w`, `c`, `iw`, `ow`, `s`, `G`, `P`, `pos`, `t`, `top`), which
`weights` and `frames` write in place: no array a frame. It refuses: fewer than two levels; a key that is no lower-case name
or a key twice; a size or unit not above 0; a level less than a decade below the one before; `place` where the level before
is no globe, none where it is one, `at` on a globe; a point that is not three numbers; a window backwards; a canvas that is
no colour; three levels at once; a gap with nothing drawn and no canvas (the headset's windows, the earlier); a tilt not
from the largest Z down; a slider's lower end under what the scale bar names (its shortest length, 0.1 nm, at `BARF`,
0.45, of the view: a view under 0.22 nm across, where an atom's level would draw a bar longer than its plate). Besides: `home(F, i)` (a level a little under the view, `L + 0.2`, within the ends), `toRoot(F, i,
p, out)` (a level's point in the root before the tilt), `up` and `down` (a point between two levels), `tilt(Z, T)`,
`words(m)` (a length in words, km to nm, three figures, thousands marked: 12,700 km, 1.8 m, 20 µm, 0.5 nm), `LABELS` (the 54
round lengths, 1, 2 and 5 of each power of ten from 0.1 nm to 50,000 km), `BARF` (0.45, the bar's share of the view at
most), `bar(W, frac, out)` (the longest round length within `frac` of a view `W` metres across: `{ m, k, slot }`), `pace(ev, key, max, vals)`, `glide(g, want, dt, rate)`,
`range(levels, opt)`, `onGlobe`, `euler` and `mul`.

### The zoom drawn: `zoomKit`, `zoomDraw`, `zoomPrep`, `zoomMake` and `zoomSet` (`e2_scene`, the group `@zoom`)

- `zoomSet(K, ZOOM, '<k>')`, the set (`SETS.zoom = K => zoomSet(K, ZOOM, 'zoom')`): `ZOOM` is `{ levels, tilt, above, below,
  canvas (false: none), ruler (false: none), warm (decades, 2 unsaid: the warm, below) }`, each level `ZOOMK.chain`'s fields with `make`, `prep` (its set's prep: a
  globe's land, a body's scan and models, the proteins' files and crowd) and `explore` (params of its own set's that
  explore mode sets after the set's own: the one protein stays shown, `{ mol_one: 1 }`). Its params: `<k>_z` (the view's
  size, the one value the timeline moves; the first level's home unsaid), `<k>_ruler` (the scale bar, 0 to 1), `<k>_canvas`
  (the canvas's strength, 0 to 1), `<k>_glide` (explore mode's 1: the view glides to `<k>_z` at a scale's pace; the story's
  0: `<k>_z` exactly) and every level's own params but its fade (`<level>_a`: the zoom fades its levels), which the
  timeline moves as it would the level alone (`body_org`, `cell_prot`, `prot_kind`, `mol_look` ...). `update(S, t, dt)`
  reads only these in the story: seekable. Each frame: the weights and frames at Z, the holders placed, each level faded by
  its weight; a shown level updated with its kit's point size scaled by its holder (`zoomKit`: a kit a level, sharing the
  story's clock, so points keep their size on screen); a hidden level not updated, and sent to the card once, the first
  frame it is hidden, however far from the view (`primeCheck`: a seek or a chip may jump past it; `updateSets~3`'s
  `primeStep` sends one thing a frame; a zoom sent whole while it was hidden sent its levels with it). The shared levels
  (`globeSet`, `bodySet`, `cellSet`, `protSet`) are made whole in the load's steps (`zoomPrep`: each level's own prep in
  slices, then its set in a step of its own, as long as that set's own story's step; `protSet`'s crowd and surfaces in one);
  only a story's own level with `idle()` (`SLICE`'s) builds in slices once the story runs: one slice a frame between the
  hidden ones (`buildMs`, by turns as `buildTurn` hands them), never beside another set of the story still building
  (that one has `updateSets`' turn), and the zoom's own `idle(dt, ms)` gives `updateSets`' turn to them while the zoom
  itself is hidden (`pageBusy` asks it too; `GL.jobPend` is left to `updateSets`). Anchors: `centre` and `focus` (the middle), and each level's as `<level>.<anchor>` (`earth.vienna`,
  `body.liver`, `body.sel`, `cell.nuc`, `prot.ubq`, `mol.hero`), each where the level stands now, its own array. Labels:
  each level's, at its anchors, faded with it. Views: `default`, `side` and `top`, about the focus; a control `view`.
  `explore(c)`: `<k>_glide` 1, then each level's explore and its own `explore`, into one answer kept on the set (an indexed
  loop: no object of the zoom's a frame; each level's own explore makes its own answer, as in its own story). `zoomv`, the
  Zoom tab's hold: `{ key, F, sets, n, levels ([{ key, name }]), now() (the view's Z), top() (the largest level on show),
  home(i), words(), moving() (the glide under way), hit(rc) -> { lv, it, c } (on the largest level on show at half weight
  or more: a body's organs, a cell's proteins, a crowd's molecules, or a story's set with a `pickv` of that form), text(lv,
  it, c) (`c` -1, as the tab asks for the thing selected: the thing's own words, a crowd's molecule by its kind),
  pos(lv, it, c), sel(lv) (the level's `<level>_sel` param, made once), canSel(lv, it), sig(out), stats() }`.
- `zoomPrep(ZOOM, ms)`, its prep (`SETS.zoom.prep = ms => zoomPrep(ZOOM, ms)`): one action a load step, each level's own
  prep a slice at a time, then that level's set in a step of its own (`zoomMake`), so every level is made before the story
  starts; a set made without its prep (a test, the set harness) makes each level at once.
- `zoomDraw`: the canvas (a sphere of radius 30 about the focus seen from inside, 960 triangles, drawn first and writing no
  depth, so everything draws over it) and the scale bar (one quad under the focus facing the eye drawing it, the camera's
  `matrixWorld` read, never asked: v228's rule; the bar as long as its round length is at the focus; its label from a canvas
  of the 54 round lengths made once, so a frame writes uniforms only; `zoomDraw.drop()` frees it on the card, the zoom
  set's `dispose`). The canvas's pattern has three octaves a decade apart, each faded to its mean brightness where a pixel
  cannot hold it (`fwidth` of the direction): no moire, no shimmer as Z moves (seen in software graphics only).
- The warm (9 December 2026, after v357's first-use hitches on both Quest 3s: the crowd's swap to one protein linked the
  dithered surface and sent the protein's label in one frame, the body's arrival sent the organs' seven labels in one).
  Nothing a level draws with is first compiled or first sent on the frame its weight rises. At the load, LOAD's `warm`
  (`e7_app`) compiles each object's `userData.alt` too, the other materials it draws with (`protSet`'s hero surface carries
  its dithered copy), its own material put back at once. While the story runs, a level within `ZOOM.warm` decades of Z
  (2 unsaid; 0: none of this) of coming in, either way, or first on show (the load, a seek), is handed once to
  `PRIME.warm(root)`, one level a frame: each material and alternate still without a program, compiled with the scene's
  lights, and each texture not yet sent, whatever its size, queued for `primeStep`, one thing a frame (its large meshes
  went at the load, `primeCheck`; small ones are left to their first frame: a few kilobytes, and some a story never shows).
  `primeStep` carries the scene's lights, fog and environment in its own draws and compiles, as the frame that shows them
  does (three.js r128 keys every program by the scene's light counts: its draws without lights had linked a second program
  for each mesh it sent, nine at the starter's load, never used again). In a headset each level's labels are made ahead,
  hidden, one a frame, while it is near (the zoom's labels carry `warm()`, `xrUpdate` makes them), and the story's timed
  labels on the zoom from its start (`labelsAhead`; other stories' labels are made as they show, as before); `xrWarm`
  compiles the shell's notes (a picture on both sides) in every story. Measured headless in the pretend Quest (the starter, 90 Hz): programs 31 at the
  load and 31 at the end (before: 29, then 38 by the first frame, 40 at the end); from 20 to 28 s and from 61 to 70 s no
  program linked and no picture sent (before: the note's link and eight pictures at 24.9 to 27.1 s, the surface's 6.2 ms
  link at 68.7 s and the protein's label at 69.0 s), after a seek straight to 63 s too; the organs' labels made at 13.6 s,
  one a frame (`test-zoom.mjs`, "the warm"). A compile `primeStep` makes for `PRIME.warm` is a whole link, 1 to 13 ms on a
  Quest, in its frame: while the frame is already more than 4 ms into its work (`performance.now() - lastNow`, from the
  story's frame time) it goes back to the end of the queue, at most 30 times, then is compiled anyway, still well before its
  level shows; a long one can still miss a frame at 120 Hz, alone rather than beside the level's first frame, so a level's
  materials are best made with its set and its switch-to materials named in `userData.alt` (compiled in the load). The
  story's `dispose` lets the queue go (`PRIME.off`, `PRIME.q` emptied: its items hold the story's objects and materials) and
  disposes each object's `userData.alt` with its own material (compiled at the load now, or the shell's renderer would
  keep their programs). In a headset a label that cannot be made ahead (its words or its picture throw) is left to be made
  as it shows, as before, and never tried ahead again; a set label with no words takes no turn (a fixed one is never made
  ahead, one whose words come later is made once they have come).

### The Zoom tab (`e4_explore`, the group `@zoom-pane`)

`PANES: { scales: zoomRows }`: the levels as chips (Go to: each takes the view to its home, gliding; the largest on show
lit), the view's size as a slider (`zoomZ`, its words the scale bar's), what is across the view now, and the thing selected
(its name and words) or how to select one. The fields, each optional (the tab shows a control only where its field is in
`XDEF`): `zoomZ` (`num`, `ok: zoomOk.z`, `param: '<k>_z'`) and `zoomSel` (`int[]`, `[level, thing]`, `[-1, -1]` none, `ok:
zoomOk.sel`, `param: v => zoomSelP(v)`, which sets that level's `<level>_sel` and every other's -1 in one kept object). The
canvas's pick (`pickWith~6` ... `choosePick~6`, in place of `@explore-std`'s stubs: `-STEP -pickWith -pickPos -pickText
-choosePick` on its line, the story writing its `STEP`): what a ray meets on the largest level on show, its words, its
place in the set's frame, a press selecting it in `zoomSel` and a second letting it go; `zoomSig` is the story's `pickSig`
(the scene, the view, the largest level and that level's own memo key; a level without one tests the ray). The rows' words
are the engine's, in English, as the Cell, Protein and Body tabs'. While the view glides by itself (a chip, the slider, a
shared room's view arriving) the tab's fields stay as they are, so the story keeps the tab up to date: its `exploreMore`
calls `zoomTick()` each frame of explore mode, which keeps the view to a two-hundredth of a decade and the level on show
(`ZOOMW`, numbers only), takes them again at once when the level changes or the glide rests and else at most four times a
second, and each time writes the page's panes again (`renderAll`, not in a headset); its `sigMainXS` is `zoomPanelSig`,
those numbers, so the headset's panel is drawn again at most as often, never a frame.

**Shared rooms**: the view's size and the selection are `XDEF` fields, so `collab.state()` carries them (`zoomZ`,
`zoomSel`), the build records their shape in `src/shape.json` under `COLLAB_V`, and every device in a room shows one view
and one selection; each device glides to the shared value at its own frames (the glide's state is the device's, never in
`state()`), and nothing else per device is in it. In the story the view is the timeline's, as every param.

### The template and `new.mjs --zoom`

`tools/packages/template-zoom/` (its `README.md`; `tools/packages/AUTHORING.md`, section 19): the template with its set
replaced by the zoom: `sets/data.js` (the place, Vienna; seven organs and the one the zoom goes into, the liver; the cell's
eleven proteins; the crowd's four proteins, whose structure files `new.mjs` copies from `packages/ppicell/models/`, and the
crowd; `facts`), `sets/zoom.js` (`ZOOM` and its five levels: the Earth, a person standing at the place, a liver cell at the
body's anchor `liver`, the proteins' crowd at a point of the cytosol, one protein at its true size in the crowd's middle,
its unit read off its file; the levels' options, `GLOBE` among them, so the set harness draws the zoom alone; `zoomSet`,
`zoomPrep` as its prep; the crowd gone sooner in a headset, `outXR: [-0.1, 0.2]`, so it and the one protein coming in, the
heaviest moment, are not drawn together there), `engine/e1_head.js` and `engine/e2_scene.js` (`//#extend`: the levels' data
and parts and the zoom's; `updateSets~3` in place of the default's `updateSets~2`), `engine/e3_story.js` (five chapters'
words; `FACTS` adds each level's size in the bar's words, how many cells line up across a millimetre and the powers of ten
from the Earth to the crowd; the one protein's longest side read off its structure file once the zoom is made, `molLong`,
since the last level's `size` is the view's there, typed as a number; `storyVals()` `n` and `into`; `NARROW`),
`engine/e4_explore.js` (`@zoom-pane`, the two fields, `PANES.scales`, `STEP`, `exploreMore` calling `zoomTick` and
`sigMainXS` `zoomPanelSig`; explore mode first at the last level's home, where the story ends), `text.json` and `timeline.json` (five chapters, 82 s: the whole
Earth, down to the place, 7.4 to 0.6 over 21 s; a person, the organs, the liver selected; into the liver to a cell, -4.4
over 15 s; into the cytosol to the crowd, -7 over 8 s, the ubiquitins lit, and into one of them, -8.2 over 4 s, its look
from coarse balls to each residue; explore; every ramp within half a decade a second; the narration on its own clock,
`[[0, 0], [82, 82]]`). `node tools/packages/new.mjs <key> --zoom [--set <name>]` writes it (the set `zoom` unsaid, renamed
where the code names it, never a level's name: earth, body, cell, prot and mol are refused), its `needs` the floor below,
and a `src/test-data.mjs` that reads `sets/zoom.js` with the data and chains the levels as the story does (each level's key
the one its `make` names, a unit given as a function worked out from the structure file), checks two levels at most at
every view, the timeline's zoom within the ends and at a scale's pace, the organs, the cell's proteins and the crowd read as
their parts read them (the crowd packed), the quoted numbers, the last level's size against its protein's longest side
read off the file, and the three labels (`lbl.place`, `lbl.into`, `lbl.hero`) naming the data's place, organ and first
protein: a timeline label's `{lbl.*}` takes no values, so those words change with the data by hand.

### Limits

- Between two levels only the canvas shows where neither is whole: in the starter from about a 50 km view to 290 m (the
  globe's sphere and land go at 50 km), from 23 cm to 3 mm and around 2 µm. A story fills a gap with a level of its own (a
  city, a map, a tissue), as dive does with its region, city, park and picnic, its liver and lobule; each must be a decade
  below the one before.
- The levels' own explore params are merged: two levels with the same set's explore (two `protSet`s) set their own keys
  only, and a level's `explore` field sets what its set's own would hide.
- The one protein's level hangs in the crowd's middle at true scale; the crowd's own hero stays hidden (`prot_one` 0), so
  no protein is drawn twice. A level's `size` is a number (the slider's ends are read before any set is made): with
  another protein first in the data, give the last level that protein's longest side (`models/index.json`'s `size`, in
  angstroms; the story's test checks it); the words quote the side read off the file.
- The shared levels are made whole in the load's steps, one step a level (`protSet` packs its crowd and makes its surfaces
  in one, as S2's own story does): if a bench shows one of those steps long, the crowd's packing (`PROTK.packer`'s
  `step(ms)`) is the one to split.

### The floors

`PART_FLOOR` 357 for `ZOOM_PARTS` (`tools/engine/story.mjs`: `ZOOMK`, `zoomKit`, `zoomDraw`, `zoomPrep`, `zoomMake`,
`zoomSet`, the twelve of `@zoom-pane`), S4's release. `NEEDS_DECL` says what each reads, `DECL_HOW` which group to take,
`ROWS_MADE` the rows `zoomRows` makes (chips, num, sub), so the build adds their drawing parts. The groups are pinned in
`tools/engine/test-groups.mjs` (`zoom-data`, `zoom`, `zoom-pane`). No published story takes them.

### The proof (9 December 2026)

- `node tools/engine/test-zoom.mjs` (75 checks, about 3 s; 67 before the review's fixes): the groups and `zoomk.mjs`;
  `words`, the 54 lengths, `bar` over 17 decades; the chain and its fifteen refusals (an atom's level under what the bar
  names among them, every allowed view's bar within `BARF`); at most two levels at every view on a page and in a headset, each
  weight continuous, the canvas only between, `top`; a headset's level going sooner, a globe keeping its own window; a
  point the same place in the root read in either level, the focus at the middle at every view, the pan under 1 % of the
  view a hundredth of a decade (no late swerve); `home`, `tilt`; `pace` and `glide`; `zoomPrep` a step at a time with a
  kit a level; `zoomSet` on made-up levels: its params, seeks in any order giving the same holders, alphas, canvas, bar and
  anchors, two levels visible at most, a hidden level not updated, labels faded, the bar and canvas switches, `explore()`
  with a level's own last into one kept answer, the glide at a scale's pace, a unit as a function, `zoomv`'s pick, words,
  place and memo key, its refusals, `dispose` (the bar's labels freed on the card); the build turns (one slice a frame,
  none beside another set building, the zoom's `idle`, every hidden level to the card once, no `primeStep` of its own);
  the real levels (`bodySet`, `cellSet`, two `protSet`s as the template makes them): a ray on each names its thing and the
  tab's words for the thing selected are the pick's, a crowd's molecule among them; the zoom's own draws (960 and 2
  triangles); `zoomOk`, `zoomSelP`, `zoomPress`, `zoomRows`, `zoomTick` and `zoomPanelSig`, the four picks and `pickSig`;
  the template's facts, its five levels chained (the one protein at its true size), two at most, its timeline within the
  ends and at a scale's pace, explore mode first where the story ends, its last level as large as its protein's file says,
  its labels naming its data.
- `node tools/packages/test-new.mjs` (`--zoom --set trip`: written, built, `--check`, the index, its data's test with the
  five levels chained, the zoom's and every level's parts in `main.js`, the Zoom tab keeping its key, the params renamed,
  the structure files copied, `needs` the floor; `--zoom` refused beside `--body` and with `--set mol`; 303 of 303 without
  the browser); `test-groups.mjs` (149); `node tools/engine/all.mjs --check`; `pack.mjs --check`; `test-cell`,
  `test-protein`, `test-body`, `test-globe` unchanged.
- A `--zoom` story loaded headless on a copy stamped a release higher (`check.mjs --load`: 82 s of story, played,
  explored, the headset's panel painted on both tabs), pictured at each level and hand-over and counted (DRAWING.md, "The
  zoom across scales"); in explore mode the Body chip glided from the protein to the person at 0.6 decades a second, a ray
  at the liver named it and a press selected it (`zoomSel` `[1, 3]`, `body_sel` 3, carried in `collab.state()`), the same
  for a cell's albumin, and `apply(state())` gave `state()` back.
- Untested on a headset: everything a frame costs at the hand-overs (two levels at once, the canvas's fill, the crowd at a
  25 nm view: the starter's heaviest moment, about 390,000 triangles counted headless, as S2's crowd "inside", 8.34 ms on
  `q3x`, before the protein, the canvas and the bar; not measured on a headset: measure 66 to 72 s with `bench whole` and
  its GPU-busy rows before calling the starter done, and narrow the crowd's `outXR` or its near count if it is over), the
  levels going sooner in a worn headset, the canvas's pattern in a headset (its octaves' fade seen in software graphics
  only), the scale bar read in a headset, the Zoom tab with a hand, the
  pick with a ray, comfort at the timeline's pace and the glide's, sound, a shared room.

## Data and sources (S5, 9 December 2026)

Plan row S5 (`docs/plan-2026-12-08.md`), "data and sources as a standard, framework only": one lookup of the authors'
numbers in place of three copies of one idea (tissue topology's `TDATA`, soil's `SDATA`, CDK5's `CDATA`: each a
generator offline, the numbers packed as base64 typed arrays, looked up in the app, never worked out there), with each
number's source said where it is shown, a standard Sources tab and a starter. No story moved: topo, soil and cdk5 keep
their packs, and `node tools/engine/all.mjs --check` showed every build unchanged byte for byte (31 builds, no `main.js`
or `program.json` changed). Three groups:

| Group | Area | Parts |
| --- | --- | --- |
| `@data-data` | `e1_head` | `DATAK` |
| `@data` | `e2_scene` | `dataSpots` |
| `@data-pane` | `e4_explore` | `dataLook`, `dataOk`, `dataOf`, `dataPress` (and `dataSrcPress`), `dataRows`, `dataSig`, `itemAttrs`, `listHtml`, `pickWith~7`, `pickPos~7`, `pickText~7`, `choosePick~7` |

`@data-pane` holds `itemAttrs` and `listHtml` itself: the build adds a made row's drawing parts only to a default or
`//#extend` file, and `e4_explore.js` is always a story's own (the canvas side, `drawList`, goes into `e6_panels` by
the build: `ROWS_MADE` names `dataRows`' rows, and `rowAdds` now reads made rows too).

### The pack

A story's data is one constant, `<KEY>_DATA` in `src/sets/data.js`, written by its generator
(`src/data/gen_data.mjs`, in Node, from the authors' files, which never go into the repository):
`{ about, sources: [record], fields: { <key>: field }, facts }`.

- A source record: `id`, `label` (a short name, shown in the list), `by` (who), `what`, `where` (a paper's place, a
  figure's number; never a path of the authors' files), `kind` (paper, poster, dataset, figure, slide, talk, database,
  repository, notes, map, example), `how` (`authors`: their own numbers; `computed`: worked out offline, never in the app;
  `read`: read off a figure, `readers` how many people read it; `ours`: our own reading; `example`: made up),
  `permission` (the licence, or the authors' word and its date), `note`, `example` (true: made up, said in the list and
  after its how wherever that is said, whatever its how: a made-up log reads "the authors' own numbers (made up)").
- A field: its numbers as `v` (a plain list: names, a few numbers), `b` (base64 of a typed array of type `t`: u8, i8,
  u16, i16, u32, i32, f32, f64, `varint` or `bits`) or `z` (the same deflated, raw); `d` values an item (1 unsaid),
  `n` items, `sum` (a running sum first), `x` (codes made numbers, `[[op, k], ...]`, op `+ - * /` in order, into a
  typed array of `out`, f32 unsaid), `src` (a source's id, or a list of them with `si`: base64 of one u8 an item or a
  value, which of the list each comes from), and for the tab `name`, `unit`, `dp` (decimals shown), `items` (the key of
  a field of names, one an item) and `cols` (a name a column). `dp` unsaid: a whole number shows as it is, any other to at
  most three decimals, and nothing shows as -0.
- `facts`: the numbers the words quote, worked out by the generator when it wrote the pack (never in the app); a story's
  test looks each one up again through the lookup.

`tools/engine/datak.mjs` (Node) gives the generator the same `DATAK` (zlib's inflate, so a pack opens at once) and
`packField(values, opts)` (the ops inverted, rounded where `round` says, the type's range checked, the values read back
within 1e-6, or half a step with `round`), `packText` and `writePack` (the file, its header saying which generator wrote
it, a Node export line the build drops).

A pack is opened when the story file runs (`LOOK = DATAK.open(...)` in `e3_story.js`), before the first load step: its
plain and base64 fields are decoded there in one go, its deflated ones after `ready`. A large pack (hundreds of thousands
of numbers, as topo's, soil's or cdk5's) deflates its large fields (`z`, `packField`'s `deflate`), or opens the pack in
a load step instead, so no step runs long before the loading card; `DATAK.advice` names a plain field of more than
200 KB of base64. The set that draws it waits for `LOOK.done` (its `prep`, as the starter's `SETS.island.prep`).

### The lookup: `DATAK` (`e1_head`, the group `@data-data`)

`DATAK.open(D)` returns `{ D, done, ready, failed, about, has, keys, shown, field, col, n, get(k, i, j), text(k, i, j),
label(k, i, j), itemName(k, i), colName(k, j), sourceOf(k, i, j), sourcesOf(k), source(id), sources() }`: plain fields at
once, deflated ones once `ready` settles (`DecompressionStream('deflate-raw')` in a page, `done` then; `failed` says
why one could not be read), a field it lacks, an item or a column past its last answer null. `sourceOf` reads `si` per
item, or per value where `si` has one a value. `open(null)` opens with no fields (a story without its data still runs).
`DATAK.check(D)` lists what is wrong with a pack (a record without its id, label, who, what, permission or a known `how`
and `kind`, a path-like string, a duplicate; a field with none or two of `v`, `b`, `z`, an unknown type or op, a `src`
naming no record, `si` out of range, a length that is not `n × d`, `items` or `cols` that do not fit, bytes that are no
whole number of the type's values, a varint left unfinished: a pack cut short): the generator
refuses to write a pack with a fault and the starter's test runs it. The rest are the codecs the three stories had (`b64`
to the bit as `TDATA`'s, `varints` and `bits` as `CDATA`'s, `apply` the ops as each did them) and the words of how a
number was got (`HOW`: words, a colour, a short word and the shell's colour of the same, a key such as `cyan` for a
pane row; `howWords`, `colour`, `key`, `short`, `cap`, and `fmt`, one kept `Intl.NumberFormat` a number of decimals).
`DATAK.advice(D)` lists what a pack had better do and is no fault (the generator prints it and writes the pack): a plain
field of more than 200 KB of base64, a source whose `what` and `where`, or `permission` and `note`, run past about 230
characters (the headset's Sources tab gives each four lines and cuts the rest; the page shows them whole).

### The numbers drawn: `dataSpots` (`e2_scene`, the group `@data`)

A set that draws its numbers gives each a spot: `set.datav = dataSpots(set, '<set>', n)`, `put(k, f, i, j, x, y, z, r)`
(spot `k` is field `f`, item `i`, column `j`, a sphere in the set's own frame; `r` 0 takes it out, and so does a
coordinate or radius that is not a number, NaN from a number missing, which then stays out with no move), `hit(rc)` (the
nearest spot a ray meets, `{ f, i, j, k, t }`, none while the set is hidden), `pos(f, i, j)` and `sig(out)` (a version
bumped only by a put that moves a spot, compared as float32, and the set's visibility). Nothing a frame beyond the puts.

### The Sources tab (`e4_explore`, the group `@data-pane`)

`PANES = { ..., sources: dataRows }` with `XDEF` fields `dataField` (`ok: dataOk.field`), `dataIx` (`dataOk.item`, its
`param` the set's selection), `dataCol` (`dataOk.col`) and `dataSrc` (`dataOk.source`); a field missing from `XDEF` leaves
its rows out. The rows: the number picked (a big row in the shell's colour of how it was got, `DATAK.key`, the page's
class and the headset's `VC` alike, then its label and "From <source>: <how>"; no column picked in a field of several: its
first, named in the words as in the number, the tip too), else the field picked (its name and how many numbers, in what
unit, from which sources), else how to pick one; the fields with a name as chips; the sources as a list (look `legend`:
each its label, who, made up where it is, its colour and short word; every one on a page, four in a headset, where the
source picked and the picked number's go first when they would be past the fourth); the source picked (what, where and
how; what it is shown under and its note; four lines each in the headset); the pack's `about`. While a deflated field is
read the tab says so and draws itself again once it is (not for a story that has gone, `LOAD.gone`); a field that could
not be read is said above the rest. In the scene a ray names the number it meets (`pickText~7`: the number with its unit, its label and
its source's), a press picks it (`choosePick~7`, by hand) and the set's selection follows; `dataSig` is the story's
`pickSig`. The picks are outcomes in `state()` like any `XDEF` field; the source of a number is the pack's, the same on
every device.

### The template and `new.mjs --data`

`tools/packages/template-data/` (its `README.md`; `tools/packages/AUTHORING.md`, section 20): the template with its set
replaced by a made-up island's rain gauges, every source labelled made up (`example: true`, the sums worked out from
made-up numbers too): `data/gen_data.mjs` (eight gauges from a seed,
monthly rain to a tenth of a millimetre deflated, two of them read off a chart by two readers, each year the sum of its
months; three sources, `log` standing in for the authors' own, `chart` read off, `sum` worked out; `facts`; `--check`;
`DATAK.advice` printed), `sets/data.js` (what
it writes), `sets/island.js` (the island, a column a gauge in the colour of its source, two spots a gauge, the month and
the year as params, anchors on the wettest gauge, the read ones and the one selected; while the month eases a column is a
blend of two months and its spots name the nearer), `engine/e1_head.js` and
`engine/e2_scene.js` (`//#extend` with `@data-data` and `@data`), `engine/e3_story.js` (`LOOK = DATAK.open(...)`,
five chapters' words quoting `FACTS` and the lookup), `engine/e4_explore.js` (`@data-pane`, the four fields, the month
as a slider and the year as a switch, `PANES.sources`), `text.json` and `timeline.json` (five chapters, 64 s, the
narration on its own clock, `[[0, 0], [64, 64]]`). `node tools/packages/new.mjs <key> --data [--set <name>]` writes it
(the set `island` unsaid, renamed where the code names it), its `needs` the floor below, and a `src/test-data.mjs` that
runs `DATAK.check`, the generator's `--check`, reads every field with its sources, checks every number shown has one and
looks each quoted number up again (23 checks).

### The floors

`PART_FLOOR` 360 for `DATA_PARTS` (`tools/engine/story.mjs`: `DATAK`, `dataSpots`, the twelve of `@data-pane`), S5's
release. `DECL_HOW` says which group to take, `ROWS_MADE` the rows `dataRows` makes (big, sub, title, chips, list,
note). The groups are pinned in `tools/engine/test-groups.mjs` (`data-data`, `data`, `data-pane`). No published story
takes them.

### The proof (9 December 2026)

- `node tools/engine/test-datak.mjs` (106 checks, a few seconds): the groups and `datak.mjs`; bit for bit against the
  three stories' own packs: topo's tiles and slides (i16 / 10), types, the 50 and 100 µm lows, edges, curves (u16 / 65535)
  and its local bars deflated (by zlib and by `DecompressionStream`); soil's ranks (a running sum), abundances (its ops),
  places, rho, degrees and common taxa; CDK5's sphere layout (its ops), gene indices, the two bit sets, the disease terms'
  genes (varints, summed) and the degrees from its links; a made-up pack with every type, the lookups, sources per item and
  per value, `open(null)`, `ready` and a field that cannot be inflated; `packField`'s refusals and `round`; `packText`;
  `check`'s faults and `advice`; how a number was got in words (made up for an example source), its colour key, `cap` and
  `fmt`; `dataSpots` (NaN taken out); the Sources tab's rows and the four picks on a pretend story (a late field drawn
  again, a failed one said, more than four sources in the headset, no column picked); the template's generator current,
  its pack without a fault, its facts agreeing, every source made up and said so.
- What the proof covers: the decoding only, for a sample (one field or a few of each encoding the three stories use),
  each field's recipe written in the test. It checks no source record of topo, soil or cdk5: a story that moves onto
  `DATAK` writes its recipes into its own pack, runs the proof again for its fields and takes each source's permission
  from `docs/data-and-permissions.md`.
- `node tools/packages/test-new.mjs` (`--data --set map`: written, built, `--check`, the index, its data's test, the data's
  parts in `main.js`, the Sources tab, the params renamed, the generator copied and current, `needs` the floor; `--data`
  refused beside `--zoom`); `test-groups.mjs`; `node tools/engine/all.mjs --check`; `pack.mjs --check`.
- A `--data` story loaded headless (`check.mjs --load`: 64 s of story, played, explored, the headset's panel painted on
  both tabs).
- Untested on a headset: the Sources tab with a hand, the pick of a number with a ray, the list's colours read in a
  headset, a shared room.

## The film layer (25 December 2026)

Release 407. Five film stories (`exposome3d`, `future`, `infection`, `muscle`, `soil3d`) held the same load, the same reader
of model files and the same lens, copied from one to the next, so that a fault found in one had to be mended in five by
hand. They are parts now, seven of them, and each story states only what is its own. `ovary3d` takes the lens; its load and
its reader are another design and stay its own.

The light and the materials (`FX`) came the same day, the same way: four parts more, eleven in all. All six stories make their
things from them, `ovary3d` too; `soil3d` keeps a light of its own (daylight) over the shared makers.

The day after came the journey, two parts more, thirteen in all: the way of the view through one world (`wayPath`) and its
ruler (`wayRuler`), which `infection` and `soil3d` had copied one from the other ("The way of the view and its ruler", below).

Then what the stories' own engine files still wrote alike became parts too, twenty-two in all, and the default engine files
of a film story (`tools/engine/defaults/film/`): a story whose `engine/e1_head.js` begins with `//#extend film` takes them and
writes only what is its own ("What a new film story writes", below). The starter shows how little that is
(`node tools/packages/new.mjs <key> --film`).

### Where it is: `film-layer.js`

The parts stand in `tools/engine/e1_head.js`, `e2_scene.js`, `e3_story.js`, `e5_xr.js` and `e7_app.js` like any other, but `pack.mjs` keeps them out of
`engine.js` (`AWAY`'s `filmLayer`, as it keeps the globe's land: "The land, a file of its own"): they go into
`film-layer.js` (201 KB, 71 KB gzip), which the shell fetches beside `engine.js`, at the same time, only for a story whose
`//#use` lines name one of them. The other stories neither fetch nor parse it. It is one file, not two: all six stories
take parts of both halves, so a second file would be one more fetch for each and spare nobody anything.

- Offline: it is in `sw.js`'s `SHELL`, so an installed app has it from its install, like `engine.js`.
- It did not come (a first visit whose network fails): *Could not load the muscle story*, and it is asked for again at
  the next opening. One of another release: *The living muscle story needs a newer version of the app*.
- An older shell: the parts and the names a story states for them have the floor 407 (`PART_FLOOR`, `STATED_FLOOR`), so
  the build refuses a lower `needs` in `story.json`, and an older shell holds the story back instead of opening it.
- Its part names are for ever: the shell finds the file by them, so `pack.mjs` takes no `ALIAS` for one ("The engine
  contract"), and it looks for each in every story it opens. So they are few and large. A new part of the layer goes into
  `AWAY` and into the same line of `tools/shell/index/11-modules-extras-and-miniatures.js` (`pack.mjs --check` compares them).

### What each part does

| Part | File | What it is |
| --- | --- | --- |
| `CARD` | `e1_head` | the layer's one way into three.js's inside: `CARD.prog(r, m)`, the program a material was given, and `CARD.pic(r, t)`, a texture's own on the card. Its comment lists everything the layer leans on that three.js promises nobody: look there first when three.js takes a step |
| `TURN` | `e1_head` | turns: `late()` and `late8()` say that this turn is over; `inTurn`, `inSlices` and `bitsOf` make a loop or a set in pieces (`tools/engine/slices.mjs` writes them into the sets); and the load's own state: `LOAD_REST`, `LOAD_WAIT`, `PACE`, `SEND` |
| `MODELS` | `e1_head` | the reader of `data/<name>.bin` (*FUT1*, written by the model kit: `tools/forms/README.md`): meshes, arrays, pictures; in the load a Worker reads the files, and twins of the program work out beside the page what a set's `prep` hands to `MODELS.away` |
| `LENS` | `e1_head` | the page's camera: soft focus, glow, a contact shade, the film curve, grain; never in a headset. `LENS.after`, the groups drawn after it, over everything (none unless a story sets it). This device's choice is kept as `<key>.lens` |
| `FXK` | `e1_head` | what every light stands on: colours, the studio and the grain as numbers and as pictures, the pieces of shader both halves of a light use |
| `fxMakers` | `e1_head` | the makers over a light: `solid`, `glass`, `floor`, `beads`, `links`, `threads`, `glow`, and what they stand on (`of`, `own`, `shader`, `over`, `add`, `inst`) |
| `FXMELT` | `e1_head` | for a story that goes from scale to scale: things melt in, are cut with a clean edge, and leave the headset's text panel free |
| `fxLight` | `e1_head` | the whole light: the studio, the backdrop, a frame's mood, and the makers over them. `const FX = fxLight()` |
| `wayPath` | `e1_head` | one shot through one world: the pose of the view as a function of one number, the sets as levels of that world, their names. `const TRIP = wayPath(WAY({ .. }), { .. })` |
| `wayRuler` | `e1_head` | its instrument: a ruler true at what you look at, a ladder of powers of ten with a few things at their true sizes, how fast time runs. `const RULER = wayRuler(TRIP, { .. })` |
| `wayHand` | `e1_head` | explore mode along the way: the wheel, a pinch and the stick go along it, a chip to each stop of the script, a slider the whole of it, and every param is as the story has it there. `const HAND = wayHand({ label })` |
| `LOOK` | `e2_scene` | what a frame does with the light and the lens: `lookStage`, `lookFrame`; a story's `lookMore` has a word in it |
| `FIT~2`, `DEF_MORE~2` | `e3_story` | what a set says of itself beside its own text: `SETS.<name>.fit`, `.narrow` (its views clear of the panel, further back on a phone) and `.even` (the params that run at an even pace, not eased; the way's always does) |
| `xrZoom~2` | `e5_xr` | the headset's Zoom buttons: a step along the way |
| `frameSets`, `frameDraw`, `labelEnd`, `benchHide` | `e7_app` | the frame's openings as a film story fills them: explore mode's step and the way before the sets, the light and the lens for the picture, labels that keep clear of the ladder, a switch for the bench that hides a set |
| `loadTurns` | `e7_app` | the pace: `loadStep`, `loadPaced`, `loadBeat`, `loadNext`, `loadMs`, `loadSay`, `loadHold`. In a headset a turn of 3.5 to 4.5 ms after each frame, so the loading card stays still while you look round; on a page 40 ms at a time |
| `loadSend` | `e7_app` | everything to the graphics card before the first frame, in strips: `sendFind`, `sendPut`, `sendAttr`, `sendIndex`, `sendTurn`, `sendPicture`, `sendNow`, `askNow`, `sendAsk`, `sendReady`, `sendPlaces`, `sendDraw`, `sendSome`, `sendFirst` |
| `loadFilm` | `e7_app` | the steps: `init` (in place of the engine's) and `loadTwins`, `loadPrep`, `loadSet`, `loadKinds`, `loadPanels`, `loadOnce`, `loadTidy` |

What was measured on the headset, and why each piece is as it is: `packages/future/src/SPEC.md`, section 7 (the load) and
section 4 (the light).

### The light and the makers

One studio for a whole story: a warm softbox (the key, high on the left behind you), a cold blue strip (the rim, behind on the
right), dark walls that are not black. No three.js lights and no shadow maps: how open a place lies and how much sun reaches
it is baked into the model, a small picture of the studio is what shiny things mirror, and everything is worked out in linear
light and finished by one line, by the lens on a page, by the shader itself in a headset.

What a set asks of it (`FX.of(set)` is the set's own light; colours are written as they look on a screen):

| Maker | What it is for | What it takes, beside `move`, `head`, `body`, `uniforms`, `defines` (shader text and numbers of a thing's own) |
| --- | --- | --- |
| `FX.of(set)` | the set's own light | `.gain(key, fill, mirrored, exposure)`, `.fog(near, per unit)` |
| `FX.solid(set, o)` | every solid thing; never see-through, a set's fade takes its light down into the backdrop | `geo` (a model's own: always give it), `col`, `rough`, `metal`, `coat` (lacquer, wet), `thin` (light through it), `wrap` (soft things), `emi` (its own light), `map`, `grain: { tile, scale, bump, col, rough }`, `side` |
| `FX.glass(set, o)` | clear shells, laid over by blending; at most one before the subject | the same, and `cover` (tint face on, .04), `edge` (at the rim, .35), `shine` |
| `FX.floor(set, o)` | the studio's floor, lost in the backdrop at its rim (in the load, a piece a turn) | `r`, `y`, `col`, `rough`, `gloss`, `shade(x, z)` (what is baked on it), `pool(x, z)` (where the light lies) |
| `FX.beads(set, n, o)` | many lit balls, two triangles each: `at.iPos`, `at.iCol`, `at.iAux` | `rough`, `metal`, `coat`, `thin`, `wrap`, `glow`, `minPx`, `adds` (it comes and goes as light), `deep` (balls that meet; dear), `split`; in a set with `f.panel` a ball before the text panel is drawn smaller, so that it never covers it (`free: true`: not) |
| `FX.links(set, n, o)` | straight threads of light: `at.iA`, `at.iB`, `at.iCol`, `at.iAux` | `light`, `hot`, `minPx`, `maxPx`, `pulse`, `depth`, `order`, `own` (the arrays themselves) |
| `FX.threads(set, curves, o)` | bent ones, from lists of points (or a number: so many pieces, for the set to write); in the load, a piece a turn | the same |
| `FX.glow(set, n, o)` | soft points of light | `light`, `fall`, `order` |
| `FX.inst(geo, n)` | copies of one model: `iPos`, `iQuat`, `iTint` | |
| `FX.seen(set, mesh, dist, more)` | a crowd whose far end the haze takes: of a mesh of instances (`FX.inst`, `FX.beads`) only those are drawn that the haze leaves | `dist`: how far each stands from the set's middle, in the mesh's own units, **the nearest first**; `more`: its size and its drift. The haze must be the set's (`.fog`) |

`FX.lin('#hex')` and `FX.hex` are linear light; `FX.back('#hex')` the linear light that shows as that colour once the picture is
finished. A set says its backdrop in `mood: { top, low, pool, size, .. }` (`FX.moodOf` its defaults) and frames between two sets
mix theirs. Each number and what it costs a headset stands beside its line in `e1_head.js`.

**The numbers of each maker.** `o` is what the second argument may hold; one of another kind than its form stops the story with the
maker's name, what was given and what it wants. A length is in the set's own units, or in view units where the table says so (the view
stands some four of them off); a share is 0 to 1. `{ value }` is an object kept by the set, whose `value` its `update` changes.

| In `o` | For | Form | Unstated | What one sees |
| --- | --- | --- | --- | --- |
| `geo` | solid, glass | a geometry, `MODELS.geo(..)` or `FX.inst(..)` | always give it | the shape, with its baked shade |
| `col` | solid, glass, floor | `'#a8242c'` or `[r, g, b]`, each 0 to 1, as on a screen | white | its colour, times the model's own |
| `rough` | solid, glass, floor, beads | share | .5; floor .45; beads .35 | 0 a mirror, .3 lacquer, .6 skin, 1 chalk |
| `metal` | solid, beads | share | 0 | no colour but in what it mirrors |
| `coat` | solid, beads | share | 0 | a clear wet skin over it |
| `thin` | solid, beads | 0 to 1, or more | 0 | light from behind shines through it, in its colour |
| `wrap` | solid, beads | share | 0; beads .15 | light reaches round its edge: flesh, wax, foam |
| `emi` | solid, glass | `[r, g, b]` in linear light (1 is white, more glows under the lens), or `'#hex'` | none | it shines by itself, in the dark too |
| `map` | solid | a texture on the model's `aUv` | none | a picture on it |
| `grain` | solid | `{ tile, scale, bump, col, rough }`: which of the eight, how many to a unit, how deep, how much in the colour and in the gloss | none | pores, fibres, dust: close up only |
| `side` | solid, glass | `THREE.DoubleSide` .. | the front | the inside of what is open |
| `cover`, `edge`, `shine` | glass | shares | .04, .35, 1 | the tint face on and at the rim; how much it mirrors |
| `r`, `y`, `gloss` | floor | lengths; a share | 2.2, 0, 1 | how wide it is, how high it lies, how much it mirrors |
| `shade(x, z)`, `pool(x, z)` | floor | functions: `[open, sun]`; a share | all open; a soft disc | the shadow lying on it; where the light lies |
| `minPx` | beads, links, threads | pixels, half a bead or a thread | .8 | thinner things keep this width and grow dimmer |
| `maxPx` | links, threads | pixels, half a thread | 5 | a thread near the eye is no wider: dear in a headset |
| `glow` | beads | a number | 1.6 | how bright the own light of a bead is (`iCol`'s fourth) |
| `light` | links, threads, glow | a number | 1 | how bright all of them are |
| `hot` | links, threads | share | 0 | a white core in the thread |
| `pulse` | links, threads | `[turns a second, pulses a thread, how short, how bright]` | none | light runs along it, from its beginning (`[.2, 1, 200, 3]`: one short bright one every five seconds; a larger third number is shorter) |
| `fall` | glow | a number | 14 | large: a small bright middle; small: a wide soft disc |
| `adds`, `deep`, `split` | beads | true or false | false, false, true | come and go as light; balls that cut into each other (dear); small ones lit more cheaply |
| `order` | beads, links, threads, glow | a whole number | 0; beads that add 59, threads 60, glow 62 | a higher one is drawn later, over the others |
| `part` | all, with `FXMELT` | `{ value: 0 to 1 }` | 1 | this thing alone melts in and out, its set's share besides |
| `near` | solid, glass, with `FXMELT` | view units from your seat; on a page from the camera | none | what is nearer is cut away with a clean edge |
| `gone`, `hole` | the same | `{ value: new THREE.Vector4(x, y, z, radius) }`, the set's frame, view units | none | nothing outside the ball; nothing inside it |
| `soft`, `free`, `flat` | the same | true | false | a cut of the thing's own (`fxCov`); never before the panel; never thinned out (cheaper) |

`near` goes by the camera on a page, and that stands further off where the picture is narrow: on an upright phone twice as far (`GL.fit`
times), so `near` cuts nothing there, and you look at the back of a wall. Where a cut must open the view, drive it by the view's own
size (`gone`, `hole`, or a `part` that goes by `TRIP`'s width at that second), never by `near` alone.

What the arrays hold (`e.at.<name>` of what a maker gives back; write them, then `e.sent()`). Bytes are 0 to 255 for 0 to 1:

| Array | Of | Its numbers, one after the other |
| --- | --- | --- |
| `iPos` | beads, glow | place x, y, z; radius. Of `FX.inst`: place; size |
| `iCol` (bytes) | beads, glow, links, threads | the colour as its square root, `Math.sqrt(linear)`; then how much of it is its own light |
| `iAux` (bytes) | beads | how open it lies, 255 fully lit; three free ones for a shader of the story's own |
| `iA`, `iB` | links, threads | one end, x, y, z, and half its width there; the other |
| `iAux` (bytes) | links, threads | where along the whole thread the piece begins, and ends; where its pulse starts (a chance number); one free |
| `iTa`, `iTb` | threads | the way it goes at each end, for a bend without a corner |
| `iQuat` | `FX.inst` | the turn, x, y, z, w |
| `iTint` (bytes) | `FX.inst` | the copy's colour, times the model's; a fourth for the story's own |

`FX.threads`'s curves are `{ pts: [[x, y, z], ..], w, col, light, seed }`: `w` half a width or `[at its beginning, at its end]`, `col` `'#hex'` or
linear `[r, g, b]`, `light` a share. The uniform `uGrow` of a thread's material, 0 to 1, draws it from its beginning.

**A wide ground.** The haze is worked out at a model's corners. A ground of a few large faces whose corners all lie far off goes dark as the
view comes near it: give it corners where one looks, rings that grow finer towards the middle (`FX.floor` has them, `F.heightfield` makes them).

With `FXMELT` every maker takes `part` besides (its own share of a set's coming in), and a mesh's: `near` (nothing of it nearer the
seat than so many view units), `gone` and `hole` (nothing outside, or inside, a ball), `soft`, `free`, `flat`; the set's light has
`uMelt`, `uDeep` and `panel`, and `FX.cap(k)` closes a set's far end with haze. Its comment in `e1_head.js` says each.

What a story states of its own, each only where it differs (`fxLight({ .. })`; a name that is none of these stops the story with
a sentence, one inside `order`, `out` or the makers' `text` too, and so does one of `fxMakers`; a number in `uniforms` that no
shader declares does as well, since the browser would only say so as a line of GLSL):

| Opening | What it says | Who |
| --- | --- | --- |
| nothing | the light as it is | `muscle` |
| `cuts: FXMELT` | things melt and are cut | `infection` |
| `behind(set, f)` | how far back a set's depth is moved, 0 to 1, read as it is drawn | `future`, `exposome3d` |
| `focus()` | whether threads say under the lens how near they are | `future` |
| `core` | how bright a thread must be before another set to keep its depth | `exposome3d` |
| `uniforms`, `names`, `places`, `head` | more numbers of the light, how the shaders declare them (each of them in one of the three: `names: ', uZip'` a float, `places: ', uZip'` a vec3, `head` any other), and shader text after them | `exposome3d`, `ovary3d` |
| `back` | what lies behind a direction (`fxBack`) | `exposome3d`, `ovary3d` |
| `mood(o)`, `tone(..)` | more numbers of a set's mood; the last word on a frame's | `exposome3d` both, `ovary3d` `tone` |
| `eye`, `clip` | the vertex half's seat, eye and place | `ovary3d` |
| `pixel: true` | the backdrop behind a point is worked out in the pixel | `ovary3d` |
| `out: { solid, bead }` | the line that writes a colour | `ovary3d` |
| `set(set, f)`, `ask(o)` | more numbers of each set's; the last word on what a set asks for | `ovary3d` |
| `order: { beads, threads, glow }` | when they are drawn (59, 60, 62) | `ovary3d` |
| `prep(u, ms)`, `each(scene)` | the two pictures made another way; before each picture of the set harness | `ovary3d` |

A light of another kind takes the makers without `fxLight`: `fxMakers({ u, text, .. })` over its own uniforms and its own text of
the light. `soil3d` does (`sets/look.js`, 255 lines: daylight from a sun and a sky as numbers, no picture; its own bodies of a
solid and of its crumbs of earth). `OWN` in `hooks.mjs` says so, so a change to `fxLight` names it as not reached.

Three rules for who changes these parts:

- **No comment and no indent in a shader's text.** `pack.mjs` writes the parts as they stand, and `slim` takes comments out of a
  story's own code only: a comment inside a text would reach the headset's compiler, and be paid for in the file. What is to be
  said stands beside the text, in JavaScript. `test-extend.mjs` holds it.
- **Some lines are looked for by their words.** The sets change a maker's text for a thing of their own
  (`m.fragmentShader.replace('vec3 c = fxLight(m, V);', ..)`, 129 patches in the six stories), and a line reworded here would leave
  such a set as it was made, with nobody told. `test-extend.mjs` looks each of them up and names the story, the file and the
  line. It reads statements, not lines (`patches.mjs`): a `.replace` that goes on over ten lines, words kept in a name, a
  helper's by what each caller hands it. Words that also stand elsewhere (another maker, the story's own text) are listed in its
  `LINES` with the makers that must have them; a new patch that needs a line there is told so. A patch known to find nothing is in
  `DEAD`, with what it was for, and is printed at each run: today none.
- **What a set gives wins.** `own` puts a set's numbers after the light's, a thing's after the set's.

### The way of the view and its ruler

(26 December 2026) A story told in one shot, from the whole Earth or a field down to a molecule, has no named views. Its world is
drawn in metres, every scale of it where it really lies, and the view is a pose of that world, a pure function of one param
(`trip_at`, story seconds): so nothing cuts, and a jump gives the picture playing gives. The keys of the way are written by the
story's script (`sets/way.js`; `tools/story/README.md`, "The way of the view", has the files a story writes, whole); the places and
the turns are the story's own (`sets/world.js`).

`wayPath(keys, o)`, keys `[[second, what is looked at [x, y, z], metres a view unit, the turn (a quaternion)], ...]`:

| `o` | is |
| --- | --- |
| `soft` | how many seconds the way is evened out over (1) |
| `steps` | with how many poses to either side (32). With fewer the speed changes in small steps from frame to frame: `infection` still has 12, and `score.mjs --way` names where |
| `far` | how many view units more than its `near` a level is still on show (0) |
| `jump: { at, by }` | the view goes to a place far off (`by`: how far, metres), and at that second the home world stands there: one place becomes another in one frame, where both look alike. Keys from then on name places at home |
| `not(level, pose)` | true where a level is not there, whatever its widths say |

What comes back, `TRIP`:

| Name | is |
| --- | --- |
| `pose(at)` | `{ f, h, lw, w, q }`: what is looked at, the same without the jump, log10 of a view unit in metres, a view unit, the turn. One object, kept |
| `level(set, SETS.x.world)` | hangs the set in the world, and gives it what every such set would write alike, unless it writes its own (`params`, `anchors`, `labels`, `controls`, `explore`, the view `default`, an `update` that lays it): `.g`, the group for its things, in its own units; `.put(S)` lays it (false: not on show); `.win(a, b, c, d)` a part's own share; `.eye(out)`, `.focus(out)` in its units; `.late(n, parts)` |
| `names(L, [[key, where, from, to], ..])` | `{ anchors, labels }` of the names a set shows (`lbl.<key>`, `lbl.<key>.is`), by story seconds: marks |
| `drive(S)` | says which sets are on, `<set>_a`. The frame calls it; a story with a `frameSets` of its own calls it there, `'before'` |
| `own`, `wide`, `room` | explore mode's: a place of its own to stand (`{ u, n, f, lw, q }`), how much longer names show, the room beside the panel |
| `turn(q, v, out)`, `back(q, v, out)`, `wayPath.ground(pitch, yaw)` | a vector turned, turned back; the turn of a view that looks down so many degrees |

A level is `{ unit, at, q, lw: [a, b, c, d], near, far, when, first, away, both, late }`: `unit` metres a unit of its own, `at` its origin; it melts in as
a view unit falls from 10^a to 10^b metres and goes from 10^c to 10^d. The part's head says the rest. It needs `SETS` and, for
`names`, `T`. A set on the film layer's makers melts by `FX`'s `uMelt`; one of the kit's materials (`K.fade`) is faded by `put`.

`wayRuler(TRIP, o)` gives `set` for the set `trip` (`SETS.trip = wayRuler(TRIP, o).set;`, its `prep` and `fit` on it; both by themselves too), and `round(m)` (a length in words) and `ss` for explore mode. `o`: `marks`
(`[[key, metres], ..]`, the largest first, six to eleven; their names are `mark.<key>`), `tempo` (`TEMPO`; its words are `pace.<word>`), `top` and
`bot` (the ladder's powers of ten, 7 and -9), `low` (how high it stands over a page's foot, CSS px: `[94, 186]`, as a rule and in
focus mode over the subtitles), `hide` and `flat` (`[[from, to], ..]`: no ruler and no ladder; no ladder on a page). It is drawn on a page
at the window's foot and right edge, in a headset as one block beside the scene.

What stays in the story: the places and turns, the grain's fall and the root (`soil3d`), what the outbreak does to the map
(`infection`), explore mode's own way. `dive3` has the ruler these two came from, over a world of another kind; it keeps its own.

Before and after, the two stories every tenth of a second: 3,849 and 2,859 poses, each with its levels' shares, places, turns and
scales, the seat and the focus: the same to the last bit. The two copies of the ruler had drifted apart in where it stands on a page: the
later one (`soil3d` had the earlier) is the part's, so on a phone `soil3d`'s ladder stands a little otherwise, and in focus mode on a wide page
its ruler stands over the subtitles.

### What a story states

| Name | What it is | Who |
| --- | --- | --- |
| `loadAlso(at, ms)` | a function in `engine/e7_app.js`: the story's own work at five places of the load. `'files'`, the data files have just been asked for (true: enough for this turn); `'light'`, each time the load waits for the light, with `ms` to spare; `'labels'`, the labels are made; `'explore'`, explore mode is made; `'gone'`, the story is left | `future` (its Earth, its map's names), `soil3d` (`'explore'`) |
| `TWIN_JOBS` | a const in `engine/e2_scene.js`: what each twin works out, the most wanted first. Unstated: the light, then every set that says `SETS.<name>.heavy = true`, one a twin | `future` |
| `DATA_FILES` | a const beside it: the files in the order they are wanted. Unstated: every `data/*.bin` the package's index names | `future` |
| `lookMore(o, xr)` | a function: changes what the light is told this frame. `o.back`: how much further off than its views were made for the page stands (the haze steps back with it; a small page's own step back, `GL.fit`, is in it already) | `infection`, `soil3d` |
| `panelSays()` | a function in `engine/e3_story.js`, for the panel from the script's lines (`storyHTML`): `amber`, the lines that stand out; `values`, the numbers for `{0}`, `{1}` in a line's words; `head`, HTML before the first line | `infection`, `soil3d`, the starter |
| `labelEnd()` | a function: px from the left where the page's labels must end (`placeLabels`). The part of that name keeps them clear of the ladder | the part |
| `loadMore`, `PAGECARD` | the engine's own openings ("The openings in frame and init"), read at the same places | none of the five yet |

A set says for itself what the load should know of it, in its own file: `SETS.<name>.prep = ms => ...` (false while it still
waits or works), `SETS.<name>.heavy = true` (its `prep` works something out: a twin does it), `SETS.<name>.pics = true`
(it looks into its file's pictures there), a material's other forms in `userData.alt`.

What the parts read of the story, which the build asks for by name (`NEEDS_DECL`): `KEY`, `pkgUrl`, `SETS_END` and the name
`STORY` in `engine/e1_head.js`; `lookStage()` in `engine/e2_scene.js`; and `FX`, the story's light (`sets/look.js`), of which the
load calls `prep(ms)` and `mix(sets)` and reads `u.uEnv` and `u.uGrain`, the lens `u.uFin` and `u.uJoin`. `fxLight()` gives all of
it. A light worked out in the shaders has no picture to hand over: its `uEnv` is a number (`soil3d`).

### What a new film story writes

`node tools/packages/new.mjs <key> --film` writes all of it, a small story that runs (`tools/packages/AUTHORING.md`, "From a
working story to a finished one"). Beside the script, the words and the sets it is this:

- `engine/e1_head.js`, one line: `//#extend film`. It makes the story a film story: every default engine file it does not
  write itself (`e1_head`, `e2_scene`, `e5_xr`, `e6_panels`, `e7_app`) is then the one in `tools/engine/defaults/film/`, which
  is the plain default with the layer's parts and openings in it.
- One of these files of its own says in its first line which default it goes with: `//#extend film` adds to the film default, or takes
  something out of it by name (`//#extend film -lookMore`), and your lines stand after the default's; `//#extend plain` adds to the plain one, without the
  layer's parts; `//#extend none` stands in place of both. Any other first line, and a film default that is not there, is refused by the build (`wordOf` in `groups.mjs`).
- `engine/e3_story.js`: `//#use @story-film`, `panelSays` and `buildStory`. `engine/e4_explore.js`: `const HAND = wayHand({ label })`
  before `XDEF`, whose field `way` takes `HAND.num` and `HAND.set`; `PANES` shows `{ chips: HAND.stops }` and `{ field: 'way' }`. A field
  that gives params (`param: '<set>_<param>'`, or a function, `param: v => ({ <set>_<param>: v })`) keeps them from the story's hands.
- `sets/look.js`: `const FX = fxLight({ cuts: FXMELT });` (`FXMELT` for a story that goes from scale to scale), its name before the
  sets in `src/build.mjs`.
- `story.json`: `"engine": 1, "needs": 407`. `src/build.mjs`: `slim: true, slices: true` (`tools/engine/slices.mjs`: each set cut into
  short pieces for the load).

A mark, a stop or a panel line that the story's files name and its script no longer gives (`MARK.fell`, `STOPS.top`, `panelSays`) is
refused by the build, with the file, the line and the names there are; so are a label, a ruler's mark or a tempo without its words in `text.json`,
a place the way needs and `sets/world.js` does not give, a mark off the ruler's ladder, and a label or a level whose end comes before its beginning
(`scriptFaults` in `names.mjs`).

A film story without one way of the view leaves those parts out by name, `//#extend film -FXMELT -wayPath -wayRuler -wayHand` in its
`e1_head.js` and `//#extend film -frameSets -frameDraw -labelEnd -benchHide` with a `frameDraw` of its own in its `e7_app.js`, and its
`e5_xr.js` begins with `//#extend plain` (`muscle`, `future`, `exposome3d`).

A set, with one solid thing and one of glass round it (`sets/thing.js`):

```
SETS.thing = function (K) {
  const { THREE } = K, set = K.newSet('thing'), ball = new THREE.IcosahedronGeometry(1, 5);
  FX.of(set).gain(1, 1, 1);
  const core = new THREE.Mesh(ball, FX.solid(set, { col: '#c8452e', rough: .4, coat: .5, grain: { tile: 3, scale: 2 } }));
  const shell = new THREE.Mesh(ball, FX.glass(set, { col: '#9fc4ff', edge: .5 }));
  core.scale.setScalar(.45); shell.scale.setScalar(.7); set.group.add(core, shell);
  return Object.assign(set, {
    mood: { top: '#101624', low: '#07080c', pool: '#2d3a55', size: .9 },
    params: { thing_a: 1 },
    update(S, t) { core.rotation.y = .3 * t; },
    anchors: { core: [0, .5, 0] }, labels: [], cam: { default: [20, 14, 3.6, 0, 0, 0] },
    controls: [], explore() { return {}; },
  });
};
```

- A story may take the lens alone (`//#use CARD LENS`), the reader alone, or the light without either (`//#use FXK fxMakers
  fxLight`: no reader, no lens, `u.uFin` then stays 1).
- Nothing here is made anew each frame; a story's openings keep to that too.
- A twin runs the program's text up to `SETS_END` with a stand-in for the page: what stands before that line may not touch
  the page as the program starts.

### Who has it, and what is left

- `exposome3d`, `future`, `infection`, `muscle`, `greenleaf` (26 December 2026, a trial of the author's guide): all of
  it, through `//#extend film` (`FXMELT`, `wayPath`, `wayRuler` and `wayHand` only `infection` and `greenleaf`).
- `starter-film` and every story `new.mjs --film` writes: all of it.
- `ovary3d`: the lens, `FXK`, `fxMakers`, `fxLight`, and `CARD` in its own load (`sets/calm.js`: one program asked for at a time; its
  reader answers questions, `AWAY.clerk`). `OWN` in `tools/engine/hooks.mjs`. Its shaders are shortened on the way to the headset by its
  own `lean.mjs` and lie ready in `data/shaders.bin`, so a change to a maker or the light needs `node
  packages/ovary3d/src/shaders.mjs` after it: the file's fingerprint covers `FXK`, `fxMakers` and `fxLight` (comments aside)
  since 26 December 2026, and `reach.mjs`, `all.mjs` (its `--check` fails) and the story's `src/test-data.mjs` name the command.
  Any package whose `src/shaders.mjs` exports `behind()` is asked the same way.
- `soil3d`: all but `fxLight`: daylight of its own over the shared makers and `FXMELT`; and it goes along the way in explore mode by lines of its own.
- `dive3`: nothing yet. Its load is the one all of these grew from; its lens is a larger one, and its light (`D3`) another one: a mood
  by the height you have fallen to, eight families of shader, three ways to cut a level.
- `cdk5live`, `endo3d`, `micro3d`, `mutation3d`, `pass3d`, `pet3d`, `ppicell3d`, `qubits3d` and `topo3d`: nothing yet. They read
  another file format (*CEL1*, in `sets/look.js`) and an older, smaller lens (`LENS.draw(renderer, scene, camera, focus, t)`),
  and load with the engine's `init` through `loadMore`. Their light (`LK`) is no form of `FX`: one key, a sky and a ground as
  numbers, no studio mirrored; a corner carries its own shade, sky, key and thinness; a set fades by a second material that leaves
  pixels out. On the makers of `FX` they would look otherwise. They are three families (`cdk5live` `micro3d` `mutation3d` `pet3d`;
  `endo3d` `ppicell3d` `topo3d`, with `qubits3d` near them; `pass3d`), alike enough within each for parts of their own.

### The proof (25 December 2026)

Before is `dev` with the openings (cb68e609), after this step; both in software graphics on one machine.

- Pictures, six stories on a page on one held clock, the picture alone: six moments of each story the same pixel for pixel;
  in two of explore mode the pictures move with the clock and differ a little: as the clock stood at the load's end (the shared
  load asks it less often), and a copy of the old program with its clock set so differs from itself as much.
- In a pretend headset (VR; `future` in AR), four moments and explore mode: every frame the same pixel for pixel.
- The load: the same steps, words and order. The opening test of the five (now `tools/story/opening.mjs`), three to five runs each way, in turn: the
  longest turn 65 to 155 ms before, 40 to 149 after; turns over 15 ms 25 to 67 before, 18 to 76 after (the limit is 90).
- `test-extend.mjs` (74 checks, sixteen for this layer: it runs `loadFilm` in Node and holds that a story's `loadAlso` is told
  each of its five names, at its place, *gone* above all); the smoke block `engine` (who asks for `film-layer.js`, what is
  said when it is a 404, and that the story opens once it is back) and the six stories' blocks; `tools/spec/contract.mjs`. With the network off, a story on the layer opened.
- A change put into `LENS` in a copy: `reach.mjs` names all six stories; into `TURN` or `loadSend`, the five, and for
  `loadSend` that `dive3` has a copy of its own.
- **One thing the lens's move touched beside it**: `packages/ovary3d/data/shaders.bin` keeps a fingerprint of the files in
  `src/sets/` (and, since the day after, of the shared parts); `src/test-data.mjs` was red until `shaders.mjs` had written it
  again (the same 40 programs).
- A page draws nothing ahead (`sendFirst`), so its first frame builds the opening's programs in one go: in software 2.3 to 5.3 s,
  the longest in `soil3d`, before and after alike. The smoke step *loads in steps* counts that frame (its limit is 4 s) and
  may be red on a busy machine; it is not a step of the load.
- Untested: a real headset (the opening's frames there, a first opening that fetches one file more, comfort).

The light and the makers (the same day; before is e82b19b8, one step earlier):

- Pictures on a page, 640x360, eight moments of each story and two of explore mode, before, after and before again: all 48 moments
  of the stories the same pixel for pixel, with the same programs, draws, uniforms and textures a frame; explore mode differs as much as before
  differs from itself (it goes by the clock of the load). In a pretend headset, VR and AR, four moments a story: 48 pictures the same.
- Every mesh of every set, before beside after: the same defines, uniforms, states and shader texts, but for the light's notation in
  five stories (they take `ovary3d`'s, the same arithmetic) and one line of `exposome3d`'s two floors.
- `packages/ovary3d/data/shaders.bin`: the same 39 programs and one page; only the fingerprint of `src/sets/` changed.
- **What pixels found that the texts had not**: `own` had put the light's `uPx` last, over a set's own (`ovary3d`'s room, its lines too
  thin by a shade, 951 points of one picture). A test holds the order now.
- `test-extend.mjs` (112 checks). In a copy: each of thirteen faults (an opening dropped or misspelt, an option that does nothing, a comment in a
  shader, a looked-for line reworded, the floor lowered) turns it red. A change put into `fxMakers`: `reach.mjs` names all six
  stories; into `fxLight`: five, and `soil3d` as not reached, with a light of its own.
- After an update a device compiles the programs of five stories once anew, since their texts are not the same letters (`ovary3d`'s are).

The default engine files (26 December 2026; before is 01e222bf):

- The five stories that take them now, page and headset seat, every chapter: 112 of 112 pictures the same pixel for pixel; `ovary3d` was not
  touched. The five pictures of explore mode differ as two runs of the same code do (its clock turns the view).
- `test-extend.mjs` holds how `//#extend film` is read, what a set says of itself, `panelSays` and `wayHand`; `test-new.mjs` that
  `new.mjs --film` writes what `packages/starter-film` is.

After the review (26 December 2026; before is f18437dc). No shader text changed.

- `test-extend.mjs` (125 checks) read lines that held `vertexShader =` or `fragmentShader =`, so a `.replace` on the next line went
  unseen, and two reworded lines passed. In a copy both turn it red now (`future`'s `loom.js`, the floor's fade; its `tower.js`, the
  glass shade). Each shared line that holds a patch's words, reworded one at a time, 48 rewordings: 37 red; no patch of a running
  story lands on the other 11 (every search of a shader's text recorded in the browser, six stories).
- `data/shaders.bin` written again: the same 39 programs and one page, texts, times and moments; only the fingerprint is new. In a
  copy a number changed in `FXK`'s shell is named with the command; a comment is not.
- The pretend headset's pictures above had been compared without their alpha, which in AR says how much of the room is seen. Again
  with it, AR, four moments of each of the six stories against e82b19b8: the same.
