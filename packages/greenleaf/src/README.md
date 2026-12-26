# Why a leaf is green: its sources

This folder is the `src/` of the story package `packages/greenleaf/`, a story told as one film: one unbroken way of the view
through one world, true to scale, under the film layer's light. Three chapters: a cell of the leaf and white light on it
(`sets/leaf.js`), into one chloroplast among its piles (`sets/grana.js`), and one protein of one plate, in light
(`sets/plate.js`); then all the way out again. The green of all three scenes is one pair of uniforms (`GREENS`, in
`sets/leaf.js`), so explore mode's lamp and chlorophyll change it everywhere.

Two things to know. A control's `param` is one name, never a function: `wayHand` puts every other param back as the story has
it. The models take some 20 seconds to make: `node packages/greenleaf/src/models/leaf.mjs`.

| File | What you write there |
| --- | --- |
| `BRIEF.md` | one page, first: the sentence, the running image, the pictures, the way, what is true, what is worst now |
| `script.mjs` | the story: each line of the panel, what the voice says with it, and everything that moves while it does |
| `sets/world.js` | the places of your world, in metres; the script's way names them |
| `sets/data.js` | every number the story quotes, worked out from its source: `FACTS` |
| `sets/leaf.js`, `sets/grana.js`, `sets/plate.js` | the scenes, one a file: what stands there, in units of its own, and what its params do |
| `models/leaf.mjs` | makes `../data/leaf.bin`, the models the scenes draw (`tools/forms/README.md`) |
| `sets/trip.js` | the ruler: the things named on its ladder of sizes |
| `sets/look.js` | the light: the film layer's; a line of yours only where yours differs |
| `engine/e3_story.js` | `panelSays`: which line of each chapter stands out, and the numbers in the lines |
| `engine/e4_explore.js` | explore mode: its controls, rows and tabs |
| `text.json` | the labels' and explore mode's words (the chapters' are written there from the script) |
| `build.mjs` | the list of the files in `sets/`: a scene more is a name more |
| `test-data.mjs` | your own test: each number the story shows or says, worked out again |

Written by tools, never by hand: `timeline.json`, `sets/way.js` and the chapters' words in `text.json` (from the script, by
`score.mjs`), `voice.json` (how long each spoken line is), `program.json`, `shape.json` and `state-shape.json` (by the
build). Every engine file that is not here is the film layer's (`tools/engine/defaults/film/`), because `engine/e1_head.js`
begins with `//#extend film`; one of your own that begins with that line adds to it.

```
node tools/story/score.mjs greenleaf --speak                               # after a change to the script: the files it writes, each new line measured with the voice
node packages/greenleaf/src/build.mjs && node tools/packages/scan.mjs      # after every change in src/
node tools/story/shot.mjs greenleaf --at 20,45                             # pictures of those story seconds (--headset: from the seat)
node tools/story/all.mjs greenleaf                                         # every check of the film at once
node packages/greenleaf/src/test-data.mjs                                  # the story's own test
node tools/packages/check.mjs packages/greenleaf --load                    # the package's rules, and the story in a page and in the headset's panel
```
