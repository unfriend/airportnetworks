# Starter: a film: its sources

This folder is the `src/` of the story package `packages/starter-film/`, a story told as one film: one unbroken way of the view
through one world, true to scale, under the film layer's light. `node tools/packages/new.mjs <key> --film` writes it, a
small real story that runs. From here to a finished one: `tools/packages/AUTHORING.md`, "From a working story to a
finished one". Rewrite this file as the story grows: what it shows, its sets, where its data comes from.

A line with `CHANGE:` says what you change there. `grep -rn CHANGE: packages/starter-film/src` lists them all.

| File | What you write there |
| --- | --- |
| `BRIEF.md` | one page, first: the sentence, the running image, the pictures, the way, what is true, what is worst now |
| `script.mjs` | the story: each line of the panel, what the voice says with it, and everything that moves while it does |
| `sets/world.js` | the places of your world, in metres; the script's way names them |
| `sets/data.js` | every number the story quotes, worked out from its source: `FACTS` |
| `sets/cell.js`, `sets/globin.js` | the scenes, one a file: what stands there, in units of its own, and what its params do |
| `models/blood.mjs` | makes `../data/blood.bin`, the models the scenes draw (`tools/forms/README.md`) |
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
node tools/story/score.mjs starter-film --speak                               # after a change to the script: the files it writes, each new line measured with the voice
node packages/starter-film/src/build.mjs && node tools/packages/scan.mjs      # after every change in src/
node tools/story/shot.mjs starter-film --at 20,45                             # pictures of those story seconds (--headset: from the seat)
node tools/story/all.mjs starter-film                                         # every check of the film at once
node packages/starter-film/src/test-data.mjs                                  # the story's own test
node tools/packages/check.mjs packages/starter-film --load                    # the package's rules, and the story in a page and in the headset's panel
```
