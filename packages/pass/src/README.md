# packages/pass/src: the sources of "Pass it on" (`packages/pass/main.js`)

An outreach story of the Ludwig Boltzmann Institute for Network Medicine (LBI-NetMed) for a general audience (about 12
and up): how warnings, viruses and signals spread through networks, at three scales: a school of fish, the airports'
globe with an outbreak on its routes, and the cell map's cell. English and German. The globe and the cell are the
airports story's and the cell map story's own, taken unchanged from `packages/airports/src/sets/model.js` (with its `sets/graph.js` in
place of the line `//@@GRAPH@@`, as airports' own build pastes it) and `packages/spatial/src/sets/model.js` when the story is built;
the fish are new, after the flock. Never edit `packages/pass/main.js` by hand. The globe's land, lakes,
shaders, meshes and light are the shared globe parts since 7 December 2026 (`tools/engine/e2_scene.js`, `@globe-look`,
taken in `engine/e2_scene.js`; `tools/engine/SPEC.md`, "The globe parts"), which the airports story's `buildScene` builds
its globe with; `sets/globe.js` lights it with `globeLight` (`needs` 320). The same pictures as before: 0 pixels differ
at story times 150, 175 and 200 at 960 x 600 and 640 x 400; the smoke block `pass` ok.

```sh
node packages/pass/src/build.mjs          # writes packages/pass/main.js (and packages/pass/src/gen/, for the harness)
node packages/pass/src/build.mjs --check  # exits 1 if packages/pass/main.js is out of date (also after airports.js or spatial.js changed)
node packages/pass/src/build.mjs --full <file> # the whole program the shell puts together (main.js is the story's own code)
node packages/pass/src/test-sets.mjs      # the sets without a browser: the outbreak, the school, the cell (about 30 s)
```

| Path | What it is |
| --- | --- |
| `build.mjs` | the assembler; `ORIGINALS` says which sections and declarations of the airports story's globe (`packages/airports/src/sets/model.js`, a source since December 2026) and the cell map's model cell (`packages/spatial/src/sets/model.js`, a source since December 2026) are taken (whole, unchanged) and what they hand the sets |
| `gen/` | the cut-out originals (`airports.js`: `PASS_AIRPORTS`, `spatial.js`: `PASS_SPATIAL`), written by the build for the harness; not committed |
| `sets/fish.js` | the school of fish in deep water: a live simulation after the flock's (neighbours watched 1-12, links, a shark of its own that swims heavily and, while you are the shark, stays and cruises round the school, the warning flashing from fish to fish) |
| `sets/globe.js` | the airports' globe behind the set contract, and a seeded S/E/I/R outbreak on its route network |
| `sets/cell.js` | the cell map's cell behind the set contract: its organelles, proteins, links, moves, signals and wrong places as params, its explore tools as an API |
| `sets/<name>.md` | each set's manifest: params, suggested keys, API, anchors, labels, views, controls, what may be said |
| `engine/e1_head.js` ... `e7_app.js` | the story engine, adapted from the qubits story's (the life-size fish from the flock's): `e2_text.js` holds every word of the story in English and German (`STR`, `T()`); `e3_story.js` the six chapters, their keys, camera and labels; `e4_explore.js` the Fish, Outbreak, Cell and Scenes tabs and the shared-room hooks; `e6_panels.js` their headset twins |
| `SPEC.md` | the contract between the sets and the engine: how the originals are taken, the language, placement, the chapter plan, explore mode, shared rooms |
| `harness.html`, `shot.mjs`, `sweep.mjs` | one set alone (`harness.html?set=globe&p=globe_out:1,globe_day:20&cam=start&lang=de&call=set.api.start('LHR')`; `fov`, `follow`, `warm`, `steer` for the fish), its screenshots, and screenshots of the whole story (`SHOTS=<dir>`, `PORT=<port>`) |
| `test-sets.mjs` | the sets' checks in Node (three.js builds without a page; nothing is drawn) |

Serve the repository root (`npx http-server -p 8123 -c-1 .`), run `node packages/pass/src/build.mjs` once, then the tools from
this folder (`node shot.mjs fish "cam=afar&fov=60&follow=1&warm=20&p=fish_links:1" fish`). Shots go to `shots/`.

The narration: a recording per language on one timeline, `packages/pass/audio/narration.mp3` (English, Kokoro's `af_heart`) and
`packages/pass/audio/narration-de.mp3` (German, Piper's Thorsten voice), made by `node tools/voice/narrate.mjs pass` (it writes
`NARRATION_SYNC` and `NARRATION_ENDS` in `engine/e3_story.js` and rebuilds) and checked by
`node tools/voice/check.mjs pass` and `--lang de`; see `tools/voice/README.md`. The story plays the language on show and
changes the file in place when the language changes (`audioLang` in `engine/e7_app.js`). Run it again after the text
changes in either language (not `tools/pace.mjs`, which leaves a narrated story alone).

Sources: the airports story's data (OpenFlights.org routes, 2014 snapshot, Open Database License; Natural Earth
coastlines) and the cell map story's lists (Human Protein Atlas and UniProt places; ideas from Thul et al. 2017, Go et al.
2021, Cho et al. 2022, Qin et al. 2021, Lundberg & Borner 2019), as those stories credit them; the fish are after the
flock (Ballerini et al. 2008 for starlings) and studies of schooling fish (Rosenthal et al. 2015, Handegard et al. 2012).

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The fish and their links each names its stretch with `clearUpdateRanges()` and `addUpdateRange()` (r187's names for
r128's `updateRange`); the story's own `src/engine/e2_scene.js` lights times `THREE.COMPAT.LIGHT`, as the shared
engine's; the globe takes airports' change to `sets/model.js`. r128 keeps today's behaviour through `three-compat.js`,
which teaches it these names; `story.json`'s `needs` is 365.
