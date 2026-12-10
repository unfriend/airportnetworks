# Starter: data and sources: its sources

This folder is the `src/` of the story package `packages/starter-data/`, made by `node tools/packages/new.mjs` from the
data template, `tools/packages/template-data/`. The author's guide is `tools/packages/AUTHORING.md`: start with its
quick start. Rewrite this file as the story grows: what it shows, its sets and where its data comes from.

| File | What you write there |
| --- | --- |
| `data/gen_data.mjs` | the generator: it reads the numbers (the authors' files, never kept in the repository), packs each field and names its sources, and writes `sets/data.js` (`node packages/starter-data/src/data/gen_data.mjs`; `--check` says whether it is current) |
| `sets/data.js` | the data pack the generator writes, `STARTER_DATA_DATA`: never edited by hand; the story looks its numbers up with `LOOK` (`DATAK.open`), each with its source, and quotes its `facts` as `FACTS` |
| `sets/island.js` | the first set, `SETS.island`: what the story draws (its params start `island_`); more sets go beside it, each listed once, in `build.mjs`'s `SETS`, in the order the story shows them (the build writes `SET_ORDER` from it) |
| `timeline.json` | the chapters and every timed change: sets shown and hidden, params eased, camera waypoints, labels, panel lines, sound cues; and the narration's timing (`narration`: the story's own clock until `node tools/voice/narrate.mjs starter-data` writes a synthetic voice's there, with `audio/narration.mp3`; its last pair is the last chapter's end, so it moves with that end: the build refuses the story until it does and prints the pair) |
| `text.json` | the story's words, each by its key in each of its languages (`langs`: English only to start; a language more is its words for every key, and a switch shows on the panel): the panel's lines, the chapters' names (`ch.<chapter>`), the labels', the tabs', the scenes' and the controls' words (`tools/packages/AUTHORING.md`, section 15) |
| `engine/e3_story.js` | `NARROW`, `FACTS`, each chapter's text as `storyHTML()` (its lines named for the timeline, its words `T('<key>')` from `text.json`); the rest is shared, `//#use @story-std` |
| `engine/e4_explore.js` | explore mode: the scenes, tabs and panes (`PANES`), the shared state (`XDEF`, `COLLAB_V`); the rest is shared, `//#use @explore-std` (with `exploreMore`, `tabPicked` and picking of your own) |
| `engine/e1_head.js`, `engine/e2_scene.js` | the data's parts, added to the default head and scene (`//#extend`): `@data-data` (the lookup, `DATAK`) and `@data` (`dataSpots`: the numbers a set draws made pickable); the set is the story's own, `sets/island.js` |
| `test-data.mjs` | your own test of the data: a check for each number the story quotes |

The other engine files are the shared defaults (`tools/engine/defaults/`). To add to one, write a file of its name in
`engine/` that begins with the line `//#extend`: your lines join the default's, whose later changes still reach you.
The parts your pane rows draw with in the headset (a slider's `numRow` ...) the build adds itself (`AUTHORING.md`,
section 2, "Your own engine file"). From the repository's root:

```
node packages/starter-data/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/starter-data/src/test-data.mjs                               # the data's own test
node tools/packages/check.mjs packages/starter-data --load                 # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs starter-data island --t 3                          # one set in a picture
node tools/voice/narrate.mjs starter-data --lines                          # what a synthetic voice would read (the folder served first: tools/voice/README.md)
```
