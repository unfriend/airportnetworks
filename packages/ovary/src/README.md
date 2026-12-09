# packages/ovary/src: the sources of the aging ovary story (`packages/ovary/main.js`)

"The aging ovary: what 255 ovaries show about aging", after the poster "Mapping the histological landscape of human
ovarian aging" (Parijat Chakraborty, Samir Moustafa, André Rendeiro; LBI for Network Medicine, CeMM, Faculty of Computer
Science, University of Vienna; support CeMM and the ERC; data GTEx). Built like the microanatomy story (`packages/micro/src/`):
the shared kit (`tools/engine/kit.js`) and body set and three sets of its own. Everything is drawn as lit
3D objects; no GTEx image and no image from the poster is used. American spelling in this story only. Never edit
`packages/ovary/main.js` by hand.

```sh
node packages/ovary/src/data/gen_data.mjs      # -> sets/data.js (OVARY_DATA)
node packages/ovary/src/build.mjs              # writes packages/ovary/main.js
node packages/ovary/src/build.mjs --check      # exits 1 if out of date
```

| Path | What it is |
| --- | --- |
| `data/figures.json` | the poster's figures as read (two readers, reconciled; disagreements decided by a third reading, in `resolved`) |
| `data/gen_data.mjs` | the poster's numbers (typed in exactly), the readings the story uses and the 255 donors' ages (filling the histogram's bars) -> `sets/data.js` |
| `sets/data.js` | `OVARY_DATA` (generated; its header documents the fields) |
| `sets/look.js` | `OVARY_TREND` (the poster's lines and numbers looked up) and `OVARY_LOOK` (colors, the lit material for merged objects by age, masks, shapes, surface nets) |
| `sets/organ.js`, `sets/section.js`, `sets/charts.js` | the 3D sets (the cut-away ovary; a drawn H&E section with the method and the network; the donors' slides and age histogram), each with a manifest `sets/<name>.md` |
| `engine/e1_head.js` ... `e7_app.js` | the story engine, adapted from the microanatomy story's: the six chapters, the explore tabs (Objects, Age, Methods, Scenes) and the headset panels |
| `SPEC.md` | what each set and the engine must do, the chapters, explore mode; read with `packages/lbi/src/SPEC.md` |
| `build.mjs` | the assembler |
| `sweep.mjs` | screenshots of the whole story (`SHOTS=<dir>` and `PORT=<port>`); one set alone: `node tools/engine/shot.mjs ovary body,<set> [--cam view] [--build slices\|none]` (the body drawn behind it; the story's own `harness.html` and `shot.mjs` were deleted on 7 December 2026) |

The story draws no trend, comparison or score charts and no dots (the owner's rule against 2D graphs, October 2026):
the trends are told on the ovary, whose tags give each method's count on the poster's lines (read off its figures:
approximate), and in words; the scores are tags on the section's own objects. Of the donors the data keeps only their
ages, filling the histogram's bars (the one graph, in passing). The lines, r and p are the poster's. The network of the
last chapter is the poster's next step, drawn as an illustration and gathered into hubs by kind.

Explore mode makes next to nothing new a frame in the story's own code (plan row M2b, the explore-mode stall, 9 December
2026: a headset's heap filled with about 14 KB a frame and a long collection missed a frame about every 45 s).
`exploreTargets` writes one kept object, each scene keeps the values it hands its `explore()`, `ctlsOf` and `camFor`
answer from what they found once, and the sets' updates walk lists made once (a set's `explore()` still answers with one
small new object). Keep it so: no object, array, closure, pattern or joined string made each frame there (the headset's
own part, `tools/engine/e5_xr.js`, is shared and not covered).
