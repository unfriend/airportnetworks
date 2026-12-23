# The living neuron: its sources

This folder is the `src/` of the story package `packages/cdk5live/`, made by `node tools/packages/new.mjs` from the
template, `tools/packages/template/`. The author's guide is `tools/packages/AUTHORING.md`: start with its
quick start. Rewrite this file as the story grows: what it shows, its sets and where its data comes from.

| File | What you write there |
| --- | --- |
| `sets/data.js` | the story's data and every number it quotes, `CDK5LIVE_DATA` (its `facts` are `FACTS` in the text): a file that is not a set, first in `build.mjs`'s `SETS` |
| `sets/cdk5live.js` | the first set, `SETS.cdk5live`: what the story draws (its params start `cdk5live_`); more sets go beside it, each listed once, in `build.mjs`'s `SETS`, in the order the story shows them (the build writes `SET_ORDER` from it) |
| `timeline.json` | the chapters and every timed change: sets shown and hidden, params eased, camera waypoints, labels, panel lines, sound cues; and the narration's timing (`narration`: the story's own clock until `node tools/voice/narrate.mjs cdk5live` writes a synthetic voice's there, with `audio/narration.mp3`; its last pair is the last chapter's end, so it moves with that end: the build refuses the story until it does and prints the pair) |
| `text.json` | the story's words, each by its key in each of its languages (`langs`: English only to start; a language more is its words for every key, and a switch shows on the panel): the panel's lines, the chapters' names (`ch.<chapter>`), the labels', the tabs', the scenes' and the controls' words (`tools/packages/AUTHORING.md`, section 15) |
| `engine/e3_story.js` | `NARROW`, `FACTS`, each chapter's text as `storyHTML()` (its lines named for the timeline, its words `T('<key>')` from `text.json`); the rest is shared, `//#use @story-std` |
| `engine/e4_explore.js` | explore mode: the scenes, tabs and panes (`PANES`), the shared state (`XDEF`, `COLLAB_V`); the rest is shared, `//#use @explore-std` (with `exploreMore`, `tabPicked` and picking of your own) |
| `test-data.mjs` | your own test of the data: a check for each number the story quotes |

The other engine files are the shared defaults (`tools/engine/defaults/`). To add to one, write a file of its name in
`engine/` that begins with the line `//#extend`: your lines join the default's, whose later changes still reach you.
The parts your pane rows draw with in the headset (a slider's `numRow` ...) the build adds itself (`AUTHORING.md`,
section 2, "Your own engine file"). From the repository's root:

```
node packages/cdk5live/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/cdk5live/src/test-data.mjs                               # the data's own test
node tools/packages/check.mjs packages/cdk5live --load                 # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs cdk5live cdk5live --t 3                          # one set in a picture
node tools/voice/narrate.mjs cdk5live --lines                          # what a synthetic voice would read (the folder served first: tools/voice/README.md)
```
