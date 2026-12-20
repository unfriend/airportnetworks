# Six handshakes: its sources

This folder is the `src/` of the story package `packages/hello/`, the author's guide's running example
(`tools/packages/AUTHORING.md`). It has the shape `node tools/packages/new.mjs` gives a story from the plain template
(`tools/packages/template/`), with the template's ball of points replaced by the story's own two sets.

| File | What is there |
| --- | --- |
| `sets/data.js` | the example's network and every number the story quotes, `HELLO_DATA` (its `facts` are `FACTS` in the text; `stats` and `path` explore mode's numbers): a file that is not a set, first in `build.mjs`'s `SETS` |
| `sets/ring.js` | `SETS.ring`: the 60 people, their links and the shortcuts that rewiring makes, and the counter in the middle (params `ring_people`, `ring_links`, `ring_rw`, `ring_count`); its controls are explore mode's rewiring and view |
| `sets/path.js` | `SETS.path`: the shortest chain of handshakes between two people, drawn hop by hop over the ring (params `path_from`, `path_to`, `path_show`) |
| `timeline.json` | the four chapters and every timed change: sets shown, params eased, camera waypoints, a label, panel lines, sound cues; the narration's timing is the story's own clock (no recording) |
| `text.json` | every word the story and explore mode show, by key, in English (`T('<key>', ...)`); the ring's label as `lbl.friends` (`{lbl.friends}` in the timeline: a label's words take no values, so they name the data's K in words and `test-data.mjs` checks them) |
| `engine/e3_story.js` | `NARROW`, `FACTS`, each chapter's text (`storyHTML()`), the values the timeline names (`storyVals()`: `$L1`, `$A0`, `$B0`) and the sound effects it works out from the data's ramps (`storyTimed()`); the rest is `//#use @story-std` and `@story-end` |
| `engine/e4_explore.js` | explore mode: one scene, one tab described once (`PANES`), the two people picked as a field of `XDEF` (`'a b'`), `COLLAB_V`, and the parts it writes itself (picking, two params that jump, its sounds), dropped from `//#use @explore-std` on its line |
| `engine/e2_scene.js` | `//#extend -FRAME`: the default scene, the path drawn in the ring's frame, and the frame's hooks with the headset bench's switch `hello.many` (`README.md`, "Switches for the bench") |
| `engine/e7_app.js` | `//#extend -frameLife`: the default app less the frame's empty hooks, which `e2_scene.js` declares |
| `test-data.mjs` | the story's own test: every number it quotes worked out again from the links, and the label's words against the data's K |
| `minis.js`, `props.json` | its miniature (`tools/lowpoly/build.mjs` writes `packages/hello/minis.js`) and its card in the catalogue of sets |

From the repository's root:

```
node packages/hello/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/hello/src/test-data.mjs                              # the data's own test
node tools/packages/check.mjs packages/hello --load                # the rules, then every chapter and explore mode in a page
node tools/engine/shot.mjs hello ring --t 3                         # one set in a picture
```
