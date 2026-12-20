# The author's guide: its older notes (frozen 20 December 2026)

Frozen: Grep it, do not edit it. On 20 December 2026 `tools/packages/AUTHORING.md` was given a short path at its top (the
second modularity review's row 4, plan row MR2) and lost what only told its history: its old opening (Quick start, About
this guide, Contents: below as they were), its section 12 (the plan's steps, below as it was) and the dated, coded or
versioned asides of its other sections (below by section, as notes). The guide is the current text; where they differ,
the guide is right.

## The old opening, as it was

### Quick start

From the repository's root:

```
node tools/packages/new.mjs <key> --title "Your title"            # packages/<key>/ from the template (--globe: the Earth; --net: a network; --cell: a cell; --protein: proteins; --body: a body; --zoom: a zoom across scales; --data: numbers with their sources)
node packages/<key>/src/build.mjs && node tools/packages/scan.mjs  # main.js, then the index: after every change in src/
node packages/<key>/src/test-data.mjs                              # your data's own test
node tools/packages/check.mjs packages/<key> --load                # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs <key> <set> --t 3                       # one set in a picture (packages/<key>/src/shots/)
node relay/server.mjs --static . --watch --build                   # look at it: http://localhost:8787/#<key>
node tools/voice/narrate.mjs <key> --dry                           # a synthetic voice: what it reads, when (section 4)
```

`new.mjs` writes `story.json` (its `needs` the lowest the template's parts allow), `README.md` and `src/`, with your key
and a first set (`--set <name>`; unsaid, the key without its dashes) put in everywhere: nothing to rename or delete.
The fields only you know say *FILL IN*, and `check.mjs` warns while one does. `--build` builds and lists it at once. It
refuses a key the app has and a folder that is there already, and a set's name the timeline or JavaScript keeps (`camera`,
`panel`, `class`, `constructor` ...: where it comes from your key, keep the key and name the set with `--set`), and
writes nothing outside `packages/<key>/` (but the index, with `--build`).

The files you edit:

| File | What goes there |
| --- | --- |
| `story.json`, `README.md` | its card (title, kick, colour, one sentence), who made it, its data and the permission to show it (section 1) |
| `src/sets/data.js` | the data and every number the story quotes, `<KEY>_DATA`; its `facts` are `FACTS` in the text (section 3, "A file of data or helpers") |
| `src/sets/<set>.js` | what the story draws, a file a set, each listed once, in `build.mjs`'s `SETS`, in the order the story shows them (the build writes `SET_ORDER` from it; the first is the scene explore mode opens on; section 3) |
| `src/timeline.json` | the chapters, every timed change and the narration's timing (section 4) |
| `src/text.json` | the story's words by key and language: chapter names, panel lines, labels, tabs and controls (section 15) |
| `src/engine/e3_story.js` | `NARROW`, `FACTS`, each chapter's panel (`storyHTML()`, its words `T('<key>')`: section 4, 15); the rest is `//#use @story-std` |
| `src/engine/e4_explore.js` | explore mode: `SCENES`, `TABS`, the shared state `XDEF`, `COLLAB_V`, `PANES` (section 5); the rest is `//#use @explore-std` |
| `src/test-data.mjs` | a check for each number the story quotes (section 10) |

Your two engine files hold your story's content alone (8 December 2026, F3): everything else they need is three shared
groups, `//#use @story-std` first in `e3_story.js`, `//#use @story-end` last in its `buildStory`, `//#use @explore-std` last
in `e4_explore.js`. You add to them with functions of your own, which the shared code calls where you write one:
`exploreMore(tg, c)` (what a field's `param` cannot say, section 5), `tabPicked(k)` (what a tab picked by hand
brings), `storyTimed()` and `storyVals()` (the timed code and the values of section 4). A part you write yourself you drop
on the group's line: `//#use @explore-std -pickWith -pickPos -pickText -choosePick` and your own picking (section 5),
`//#use @story-std -FIT` and your own `FIT`. The other engine files are shared defaults. To add to one (a part, a constant
of your own), write a file of its name in `src/engine/` whose first line is `//#extend`: your lines join the default's, and
its later fixes still reach you (section 2, "Your own engine file"). The parts your pane rows draw with in the headset (a
slider's `numRow`, a list's `drawList` ...) the build adds itself.

A slider or an on/off switch is one field of `XDEF` (8 December 2026, F4; `needs` 341): `num: { label, min, max, step }`
or `toggle: '<its words>'`, and `param: '<set>_<param>'` for the set's param it drives in explore mode; a row
`{ field: '<name>' }` in a tab's `PANES` places it, drawn on the page and in the headset (section 5, "A slider or a
switch"). The template shows one of each (`size` and `core`; the globe template `pins` and `pinH`).

What tells you what is wrong. The build fails, saying what to write, on: a `needs` too low (it prints the lowest your
story can state; a higher one is a note), a pane row whose page part you do not take (the `//#use` line to add to
`e4_explore.js`), a slider on a field that is no number or a switch on one that is no `'bool'`, a field row whose field
gives no control, a name declared twice, a timeline line or set your text does not have, a scene in `SCENES` that is no
set of `build.mjs`'s list, a changed shared state without a new `COLLAB_V` once the story is published or listed (before,
while it is hidden, the build records it again and says so: section 6), a narration whose last pair is not the last
chapter's end (you lengthened or shortened the last chapter: it prints the pair to write, `"sync": [[0, 0], [<end>,
<end>]]` while there is no recording; section 4). It warns (and `check.mjs` with it) on a slider or switch that drives a set
explore mode never shows (section 5, "A slider or a switch").
`check.mjs --load` then plays the story in a page, opens explore mode and paints the headset's panel on every tab. What
passes both opens in a headset; how it looks and feels there stays untested until someone wears one (section 7).

Playwright (for `check.mjs --load` and `shot.mjs`): Node must find it from the checkout. A new `git worktree` has no
`node_modules`: link the global one (git ignores the link), or set `PLAYWRIGHT_MODULE` to its `index.mjs`; `check.mjs`
says which, with the path, when it cannot find it (section 10):

```
ln -s "$(dirname "$(dirname "$(command -v node)")")/lib/node_modules" node_modules
```

Never in your story's shared state: the settings that belong to the device, such as labels and subtitles (section 6,
"Settings that belong to the device").

### About this guide

This guide takes you from nothing to a published story. It follows one path, in the order you meet things: the
folder, the template, sets, chapters, explore mode, shared rooms, the headset, the rules, replacing a part, testing and
publishing. Sections 1 to 12 take their examples from the example story, `packages/hello/` (*Six handshakes*: sixty people in a ring,
and how a few shortcuts bring everyone close); open it beside this guide. Sections 13 to 19 take theirs from the starters they
are about (`tools/packages/template-globe/`, `template-net/`, `template-cell/`, `template-protein/`, `template-body/`, `template-zoom/`, and section 15's words file from
`packages/airports/src/text.json` and the starters' own `text.json` (`tools/packages/template/text.json` and the rest); `hello` has none).

It describes the app as it is at networks-v352 (9 December 2026). Section 12, "What is coming", lists the steps of the
plan (`docs/plan-2026-12-08.md`: the framework F1 to F8, the network starter V3, translations T1, the cell S1, proteins S2, the body S3, the zoom S4),
all done by v357; a step the plan adds later is there first, and until it is done you do it the way written here.

Three other files go with this one:

- `tools/packages/SPEC.md`: the package contract, field by field. Where this guide and the contract differ, the
  contract is right (and this guide has a fault: say so).
- `tools/packages/DRAWING.md`: how much a story can draw in a headset, every number with its source.
- `docs/working-on-a-story.md`: working on a story from a fork, and handing it back.

### Contents

- Quick start (above)
1. What a story is
2. Making one from the template
3. Sets: what the story draws
4. Chapters: the story part
5. Explore mode
6. Shared rooms
7. The headset
8. The rules a story keeps, and why
9. Replacing a part
10. Testing
11. Publishing
12. What is coming
13. A globe story
14. A network story
15. Words in more than one language
16. A cell story
17. A protein story
18. A body story
19. A zoom story
20. A data story

## Section 12, as it was

### 12. What is coming

From `docs/plan-2026-12-06.md` (the numbered steps, all done) and `docs/plan-2026-12-08.md` (the framework for future
stories, F1 to F8: the preparations, with only airports moved onto them for now; then V3, T1, S1, S2, S3, S4 and S5, the starters for network, translated, cell, protein, body, zoom and data stories, no story moved onto them). Until a step is done, use the way this
guide describes.

| Step | What it brings an author |
| --- | --- |
| 3 | done (v300): network parts (`NETK`, `NETD`), the drawing budget `DRAW`, links kept within a budget, a pick tree; `tools/nets/SPEC.md` |
| 4 | done (hidden, `packages/drawlab/`; its plan `bench/plans/drawlab.json`, run on the headset on 7 December 2026): `drawlab`, a test story: what each kind of drawing costs on the Quest; its numbers fill `DRAWING.md` |
| 6 | done: groups at build time (`//#use @xr`, `-name`), a shared default for `e5_xr.js`, the duplicate-name check (sections 2 and 9); since 7 December 2026 the template holds only `e3_story.js` and `e4_explore.js`, the rest defaults (section 2) |
| 10 | done (drawlab only so far): drawing parts `BALLD`, `MOLC`, `molCoarse`, `LABELD`, build slices `SLICE`, the kit's maths `MATHS` (section 3) |
| 11 | done (v308): shared code as parts: the chapter list, `cam`, the start and end of `initEnd`, the returned object, `smin`, `smax`, `perp` (section 4) |
| 12 | done: one set harness for every story (`node tools/engine/shot.mjs <key> <set>`, section 10) |
| 13 | done (v309; hello, soil and the templates, airports since v320): panes and state described once (`PANES`, `XDEF`), the build's check of `v` (sections 5 and 6) |
| 15 | done (needs 311; endo, lbi and nmd, airports since v320): search with suggestions and the keyboard as parts, a `search` row in `PANES` (section 5); one way to take another story's sets, `'<key>/<set>'` in the build's list (section 3) |
| 16 | done (needs 312; hello, airports since step 18, both templates since 7 December 2026): the timeline as data, `src/timeline.json`, retimed as a studio sequence on a copy and baked back with `tools/engine/bake.mjs` (section 4) |
| 18 | done (needs 312): airports on the framework, as its test: the default head, `@xr-on`, `@panel`, the search parts and the keyboard, `@init`, `initGo`, `storyReturn`, `@chapters` and its timeline as data; its own camera, labels, panes and state stay (its `src/README.md` says why); the guide's gaps it found are fixed in sections 2, 4, 5, 6, 7 and 9 ("Moving a story of your own onto the parts") |
| 19 | done (7 December 2026, on networks-v312, all 25 stories): the budgets (`tools/bench/budgets/quest-3.json`) and `DRAWING.md`'s numbers measured again |
| - | done (needs 320, 7 December 2026; airports, pass and the exposome): the globe parts, a globe, its camera, labels pinned to a set's point and a legend (section 13) |
| - | done (needs 320, 7 December 2026; airports): the rest of airports on the template: its panes and the bar in `PANES` (the rows `list`, `seg`, `big`, `plot`, `ends`, section 5), its state in `XDEF` (the kind `int[]`, `COLLAB_V` 1, `FORMAT` `networks-68`), the shared `sfxPos`, `initKeys` with `SEARCH_KEY`, `xrPickSuggestion` |
| F1 | done (8 December 2026, tools only): the build checks each pane row's drawing parts and `needs` (the plain build too, printing the lowest `needs`); `check.mjs --load` paints the headset's panel on every tab; `shot.mjs` prints the params as drawn (sections 1, 5 and 10) |
| F5 | done (8 December 2026, tools only): `node tools/packages/new.mjs <key> [--globe]`, both templates with a data file and `FACTS`, the quick start at the top of this guide; since V3, S1, S2, S3, S4 and S5 the switches `--net`, `--cell`, `--protein`, `--body`, `--zoom` and `--data` too (one template at a time) |
| F2 | done (8 December 2026, tools and airports' sources; airports' program the same lines, moved): defaults you add to instead of replacing (`//#extend`, `-name` to drop a part), and the build adding the headset's drawing parts each pane row needs, so a slider needs no copy of `e6_panels.js`; airports' head and panel and the globe template's scene extend the defaults (section 2) |
| F3 | done (8 December 2026, `needs` 338; airports the only story changed): the plumbing out of your files, the groups `@story-std`, `@story-end` and `@explore-std` (`exploreTargets`, `buildExplore`, `pickTab`, `renderAll`, `sceneRows`, `X`, `CH`, `chNarrT`, `storyRun` and the pick stubs as parts), the hooks `exploreMore`, `tabPicked`, `storyVals` and `storyTimed`, one list of sets (the build writes `SET_ORDER` from `build.mjs`'s list; Quick start, sections 2, 4 and 5; `tools/engine/SPEC.md`, "The standard story and explore mode") |
| F4 | done (8 December 2026, `needs` 341; airports the only story changed, its two sliders): each control described once in `XDEF` (`num`, `toggle`, `param`): a slider or an on/off switch in a line or two, placed by a `field` row, a `toggle` row kind; both templates show one of each (Quick start, sections 5 and 6; `tools/engine/SPEC.md`, "Each control described once") |
| F6 | done (8 December 2026, release 344): the narration as data in both templates, `@story-std` taking `tlNarration`, a new story's `timeline.json` holding its narration on its own clock until `node tools/voice/narrate.mjs <key>` writes the voice's (section 4) |
| F7 | done as V3, the network starter (9 December 2026, networks-v347, `needs` 347; no story changed): a starter for network stories, `tools/packages/template-net/` and `new.mjs <key> --net`: a small network's nodes as spheres, a seekable network set (`@netset`), a seeded generator (`netGen`), the Network tab (`@netview-pane`) (section 14; `tools/engine/SPEC.md`, "Network stories (V3)") |
| F8 | done (9 December 2026, `needs` 349 for a network story, `netViewX`; no story changed): the trial again, a small network story from `new.mjs --net`, its friction logged and fixed: the made network's numbers (`madeFacts`, `tools/nets/netgen.mjs`), a warning for a switch that drives a set explore mode hides, a draft shape record while the story is hidden, *Its own* over `NET` (sections 4, 5, 6 and 14; `tools/engine/SPEC.md`, "The second trial (F8)") |
| T1 | done (9 December 2026, networks-v350, `needs` 350; airports the only story changed, English only): a story's words as data, `src/text.json` by key and language, `T('<key>', ...values)`, one language switch a device on the page and the headset's panel, a recording a language (section 15) |
| S1 | done (9 December 2026, networks-v351, `needs` 351; no story changed): the cell as a standard, shared parts (`CELLK`, `CELLD`, `cellSet`) that draw the cell and place a story's proteins where each is documented, with seekable moves, the Cell tab (`@cell-pane`), `tools/packages/template-cell/` and `new.mjs <key> --cell` (section 16; `tools/engine/SPEC.md`, "The cell (S1)") |
| S2 | done (9 December 2026, networks-v352, `needs` 352; no story changed): proteins as a standard, one protein at three distances and a crowd of them packed from a seed (`PROTK`, `protSet`), the Protein tab (`@prot-pane`), `tools/packages/template-protein/` and `new.mjs <key> --protein` (section 17; `tools/engine/SPEC.md`, "Proteins (S2)") |
| S3 | done (9 December 2026, `needs` 353, the body parts' release; no story changed): the body and its organs as a standard, the LBI tour's figure as a PET scan with micro's thirty organ models placed by anatomy inside it (`BODYK`, `ORGANK`, `bodySet`), one system alone, one organ brought out to a spot and back, the Body tab (`@body-pane`), `tools/packages/template-body/` and `new.mjs <key> --body` (section 18; `tools/engine/SPEC.md`, "The body (S3)") |
| S4 | done (9 December 2026, `needs` 357, the zoom parts' release; no story changed): the zoom across scales as a standard, one seekable zoom from the Earth to a person, a cell, a crowd of proteins and one protein at its true size, a scale bar always on screen, at most two levels drawn at once with the colour of the last one's stuff between (`ZOOMK`, `zoomSet`), the Zoom tab (`@zoom-pane`), `tools/packages/template-zoom/` and `new.mjs <key> --zoom` (section 19; `tools/engine/SPEC.md`, "The zoom across scales (S4)") |
| S5 | done (9 December 2026, `needs` 360, the data parts' release; no story changed: topo, soil and cdk5 keep `TDATA`, `SDATA`, `CDATA`): data and sources as a standard, one lookup of the authors' numbers with each number's source (`DATAK`, proven to the bit against the three stories' packs), the numbers a set draws made pickable (`dataSpots`), the Sources tab (`@data-pane`), `tools/packages/template-data/` with its generator in `src/data/` and `new.mjs <key> --data` (section 20; `tools/engine/SPEC.md`, "Data and sources (S5)") |

## The asides taken out, by section

- Section 1: `needs`: "(networks-v344 ran shell 343, and a `needs` of 344 was refused)"; "`new.mjs` writes the lowest the template allows (321 when it was written, for the clean-ups' parts of 7 December 2026; at v352 it is 350 for the plain, globe and network templates, 351 for the cell's and 352 for the protein's, since they take the groups and words files of F3 to S2); take a part that came later (`NETG`, 323) ..."; `src/program.json` came with the part-reach record of 7 December 2026; the engine had 401 parts when the guide was written (652 `//#part` lines on 20 December 2026); the example `story.json` said `"needs": 341`.
- Section 2: `//#extend` came with F2 (8 December 2026); the two own files' groups with F3 (8 December 2026); "Groups and defaults" was step 6; airports moved its description out of an own `e1_head.js` at step 18; `//#use @xr` was 113 parts; "the template held its own `e1_head.js`, `e2_scene.js`, `e6_panels.js` and `e7_app.js` until 7 December 2026, when they became the defaults"; "`//#use @chapters` in `engine/e3_story.js`" (the older stories; `@story-std` holds the chapters now); hello's path drawn in its ring's frame was the example of a whole copy of `e2_scene.js` until hello took `//#extend -FRAME` (20 December 2026); the old rule "its first set is the scene explore mode opens on" (it opens on the scene most on show as the story ends).
- Section 3: The set contract was in `packages/lbi/src/SPEC.md`, "What a set exports" (it moved into section 3, 20 December 2026); `uses` was step 15 (7 December 2026); the kit's three.js was r128 until the r187 move; hello's helpers were `net.js` (now `data.js`, `HELLO_DATA`).
- Section 4: The timeline as data came with step 16 (7 December 2026; `needs` 312), the templates the same day, airports at step 18; the narration beside the timeline with the airports pilot (7 December 2026; `needs` 321), in the starters since F6 (8 December 2026); the two groups of `e3_story.js` with F3 (8 December 2026; `needs` 338); `storyHTML()` as a function with T1 (9 December 2026; before it the parts `chapterSections` and `chapterItems`, the group `@chapters`); "What the parts write for you" was step 11 (7 December 2026); `SEARCH_KEY` came at `needs` 320; the build refuses own `smin`, `smax`, `perp` since 7 December 2026. By hand without the groups (a story from before F3): `//#use TL_KINDS tlNorm tlChapters TLX` and `const CH = tlChapters();` where `CH` was; after `const wp = []`, `cam` and the panel, the `tlRun` call; and `//#use tlLines tlCheck tlBuild tlRun tlAt tlApply` beside `buildCamera`, `"needs": 312`. hello wrote its timeline without the groups until 20 December 2026 (its own `tlRun` call, after `//#use @story-end -storyRun`), and did not sort its cues ("no copy of hello with cue edits was known").
- Section 5: hello wrote `X`, `STEP` and its explore plumbing itself until 20 December 2026 ("hello wrote these before F3"); the two own files' groups came with F3 (8 December 2026, `needs` 338), the controls said once with F4 (8 December 2026, `needs` 341: `field` and `toggle` rows, `XDEF`'s `num`, `toggle`, `param`, `set(x, ui)`, the parts `NUM`, `sOf`, `vOf`, `setNum`); `list`, `seg`, `plot`, `ends` and the kind `'int[]'` came with airports' panes (`needs` 320), `search` at `needs` 311; the headset's row parts are added by the build since F2 (8 December 2026); before 8 December 2026 the build checked the row parts of `search`, `list`, `seg`, `plot` and `ends` only; hello's PANES was a plain list with its words typed in, and its file named `//#use PANE_ACT paneWords paneRows paneItems paneCtl paneKey renderPane renderPanes paneClick` itself.
- Section 5: Search was step 15 (7 December 2026; `needs` 311; its headset parts added by the build since F2); `tabPicked` came with F3; airports' Paths tab with its two ends, 7 December 2026; soil kept its own `NUM`, `setNum` and `syncNums` from before F4.
- Section 6: Before `FORMAT` networks-79 (plan row SF) a story could not add `COLLAB_V` in its package alone; airports did it with `FORMAT` `networks-68` (its state `{ v: 1, tab, scene, ctl, closeMode, closeK, closed, sel, pathEnds, hubsBy, color, pillars, routes, iso }`), and kept a state without `v` until 7 December 2026. `xOk~2` came with F4 (a story before F4 takes `xOk`); the shape record's draft with F8; the template wrote `collabState` and `collabApply` itself before `XDEF`; 16 older stories were listed as version 0.
- Section 8: The draw-hook rule came from the exposome (v212 to v226), the link gate with v297. The numbers check was tried on 7 December 2026 against the stories' `FACTS`: most typed numbers in a panel are in no data, a size, a code, a quote, so it warned on the wrong ones: six of seven; the seventh, soil's network threshold, "at least 0.6", which its `FACTS.thresholds` also holds, is a setting of the method the text names. `INFO_TODO` held twelve stories.
- Section 9: The duplicate-name refusal came with step 6; "Since slice S6 no built story replaces a part of `e5_xr` or `e6_panels` except to fill a hook"; airports moved onto the parts at step 18 (`needs` 312, run at 313).
- Section 10: `check.mjs --load` paints the headset's panel since 8 December 2026 (a slider whose drawing part was missing passed every other check and threw only in a headset). *Fixed in networks-v301:* until then a package with `"list": "hidden"` failed `--load` with *TypeError: Cannot read properties of null (reading 'focus')*: the check's page holds only your package, a hidden one gives the Stories screen no card, and the screen's focus found none. A shell older than v301 still does; there, run the check with `"list": "experiments"` and set `"hidden"` back after it. The set harness was step 12 (6 December 2026); airports moved its `GLOBE` and `AM` into `sets/globe.js` on 7 December 2026; the stories' own harnesses but five were deleted on 7 December 2026.
- Section 13 to 20: The starters came with the plan's steps: the globe template on 7 December 2026 (`needs` 320, 321 with the clean-ups' parts; by hand `"needs": 341`, the template's groups, F3, and its controls, F4), airports' explore mode on the globe the same day; the network starter with V3 (9 December 2026; `needs` 349 since F8 changed `netViewX`; V3 itself was released in networks-v347, F8 in v349; `madeFacts` came with F8); translations with T1 (9 December 2026, `needs` 350, networks-v350); the cell with S1 (`needs` 351, networks-v351); proteins with S2 (`needs` 352, networks-v352); the body with S3 (`needs` 353); the zoom with S4 (`needs` 357; its first-use hitches were seen on both Quest 3s at v357, 9 December 2026); the data starter with S5 (`needs` 360).
