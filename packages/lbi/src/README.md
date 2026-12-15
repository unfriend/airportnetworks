# packages/lbi/src: the sources of the tour (`packages/lbi/main.js`)

`packages/lbi/main.js` is assembled from the files in this folder. Edit these, then
rebuild; never edit `packages/lbi/main.js` by hand, and commit both together.

```sh
node packages/lbi/src/build.mjs           # writes packages/lbi/main.js
node packages/lbi/src/build.mjs --check   # exits 1 if packages/lbi/main.js is out of date
```

| Path | What it is |
| --- | --- |
| (the kit) | `makeKit(THREE)`: the shared helpers and materials every set uses, pasted in from `tools/engine/kit.js` at build time |
| `sets/<name>.js` | one 3D set each (`crowd` and `sankey` share `clinic.js`); `sets/<name>.md` is its manifest: params, anchors, labels, views, controls, sources, what a narrator may say |
| `engine/e1_head.js` ... `e7_app.js` | the story engine: scene and camera, story text and keyframes (`e3_story.js`), explore mode, headset code, headset panels, narration and the frame loop; the start in steps that yield, each set built (`buildSet`) and its shaders compiled (`warm`) on its own, reported to the shell's loading bar (`LOAD` in `e7_app.js`, the same lines in every engine; docs/agents/shell.md "Inside a story") |
| `SPEC.md` | the contract for sets: API, rules, performance budget, palette, shared facts. Read it before adding or changing a set |
| `build.mjs` | the assembler |
| `sweep.mjs` | screenshots of the whole tour at chosen story seconds, from one page load |
| `data/` | generators: `extract_proteins.mjs` and `extract_airports.mjs` read the other stories' sources (`packages/proteins/src/sets/model.js` and the chapters in its `src/engine/e3_story.js`; `packages/airports/src/sets/model.js`); `gen_int.mjs` writes the data block of `sets/int.js`; `body_cage.cjs` placed the organ network's nodes |

## Changing something

- **Panel text, timing, camera path:** `engine/e3_story.js` (`html`, the `ramp`/`key`/`show` calls, the `cam` waypoints).
- **A 3D scene:** its `sets/<name>.js`; keep `update(S, t)` pure in the params and time, and the manifest in step.
- **Headset panels:** `engine/e5_xr.js` and `engine/e6_panels.js`; shared panel code must stay identical to the other three stories.

Test a set alone first (cheap), then the story:

```sh
npx http-server -p 8123 -c-1 .                                     # from the repository root
node tools/engine/shot.mjs lbi atp --p atp_build:1 --t 2                 # one set, one look (its own harness went on 7 December 2026)
cd packages/lbi/src && node sweep.mjs check "118,215,431"           # the tour at a few seconds
cd ../.. && node packages/lbi/src/build.mjs && node tools/smoke.mjs        # build, then the smoke test
```

The Playwright scripts read `PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` like `tools/smoke.mjs`. Screenshots go to
`packages/lbi/src/shots/` (ignored by git). See "Working economically" in `AGENTS.md` before starting large reviews.

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The cables' `morphTargets` and `morphNormals` are given only on r128 (r187 reads morphs off the geometry and warns at
the flags). r187's `vColor` is a vec4 where r128's is a vec3: the DNA set's hacks write and read its `.rgb`; the blocks'
and the pins' emissive hacks (`sets/clinic.js`, `sets/int.js`) keep their text, so r128's programs and their keys stay
the same, and on r187 a step after them reads `vColor.rgb` (lbi compiled four shaders with errors on r187 before); on
r187 that step's material keys its program by the hack's own text (`customProgramCacheKey`), since the step's text is
the same for every hack.
`story.json`'s `needs` is 365 (the story reads `THREE.COMPAT`).
