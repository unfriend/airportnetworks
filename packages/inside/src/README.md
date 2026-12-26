# Inside us: its sources

One unbroken picture from the living globe to a molecule, through a woman or a man. It opens in explore mode; its story is one short
chapter in the hall. The contract between the parts, and how a part hangs in, is `SPEC.md` (section 9 for the builders); the plan for people `PLAN.md`.

| File | What it holds |
| --- | --- |
| `script.mjs` | the one short chapter's lines (`node tools/story/score.mjs inside` writes `timeline.json`, `sets/way.js` and its words) |
| `ways/<organ>.js` | the way into one organ: its places from the skin to its ends, its stops, its cards' marks |
| `sets/tree.js` | the tree of places and every way between two of them; pure, walked by `test-tree.mjs` |
| `sets/hand.js` | how the view goes along the ways: one eased, limited speed for wheel, pinch, stick, buttons and rides; pure, moved by `test-hand.mjs` |
| `sets/world.js` | the one world in metres, where each figure stands now (`ROOT`), where a branch hangs (`mountOf`) |
| `sets/hall.js`, `shell.js`, `organs.js` | the hall, the two skins, what is inside |
| `wings/<name>.mjs` | a wing: another story's sets, fetched when one goes there |
| `engine/e4_explore.js` | what one can do: the state, the panel's rows, the pointer, the address |
| `models/fit.json` | how the atlas's organs lie in the two figures, and the places of the branches |
| `look.mjs` | pictures of any place, a whole way in steps, a ride frame by frame, with what leaps |

```
node packages/inside/src/build.mjs && node tools/packages/scan.mjs                         # after every change in src/
node packages/inside/src/test-tree.mjs                                                     # the ways and the hand
node packages/inside/src/look.mjs --way w.liver --back --twist 120 --out <folder>          # every hand-over of a way, frame by frame
node tools/packages/check.mjs packages/inside --load                                       # the package's rules
```
