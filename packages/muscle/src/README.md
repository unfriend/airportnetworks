# The living muscle: sources

`node packages/muscle/src/build.mjs` writes `main.js` (and `src/shape.json`, `src/program.json`); then `node tools/packages/scan.mjs`.

| File | What |
| --- | --- |
| `SPEC.md` | the design |
| `script.mjs`, `voice.json` | the chapters: what the panel shows, what the voice says and, by the line it belongs to, everything that moves (`tools/story/README.md`, "The script"); how long the voice takes over each line |
| `timeline.json`, `text.json` | every timed change; every word. The story's own lines and times are the script's (`node tools/story/score.mjs muscle` writes them); the words of explore mode, the labels and the controls (`tab. scene. ctl. lbl. kbd. x.`) are written here |
| `sets/data.js` | `MUSCLE_DATA`: the facts, the genes, layers, links, strands, ropes and the walk, worked out once from `NMD_DATA`; `join`, the places where two scenes meet; the colours that mean something; the heart's beat |
| `sets/look.js` | the light and the materials (`FX`), one line: the shared ones as they are. They, the page's camera (`LENS`), the reader of model files (`MODELS`) and the paced opening are shared parts: `tools/engine/SPEC.md`, "The film layer" |
| `sets/<set>.js` | one scene each: `arm cord gap sarco head heart stack twin` |
| `models/<set>.mjs`, `models/*.py` | what makes `data/<set>.bin` out of public sources, offline, with the shared kit (`tools/forms/README.md`: its Python is one command) |
| `notes/<set>.md` | how a scene was made: sources, licences, what is illustrative, what is weak |
| `engine/e1_head.js` ... `e7_app.js` | this story's own lines over the engine's defaults: `e3` the panel's text and the views' framing, `e4` explore mode, `e2` the light, `e7` the frame with the light and the lens, and the shared opening taken |
| `minis.js` | the card's icon (`node tools/lowpoly/build.mjs --only muscle`) |
| `test-data.mjs` | the numbers and the seams |
| `tools.json` | what the shared story tools must know of this story (`tools/story/README.md`): pictures, film, cost, the seat, the opening on a slow device |

**Where the kit comes from.** The writer of the model files, the light and the materials, the opening, the reader and the lens were copied from *The future, remade*
(`packages/future/src`) as it stood after commit `53410d14134c6d3867aa8a24894d2643445d4b8c`. They are shared now, mended once for all: the models' kit in `tools/forms/` (its README.md: which way for
which shape, the one setup, the raw files), the light, the opening, the reader and the lens in the film layer (release 407), the picture tools and the opening's test in `tools/story/`, the build's cutting
of the sets in `tools/engine/slices.mjs`.

## Stand-ins

The eight scenes are rough: right in their params, views, anchors, labels, controls and hand-overs, poor in looks. To make one anew, replace `sets/<set>.js` (and add `models/<set>.mjs`, `data/<set>.bin`, `notes/<set>.md`); nothing else has to change:

- `return Object.assign(set, { params, mood, update, cam, anchors, labels, controls, explore, api })` keeps every name that is there now. `node packages/muscle/src/test-data.mjs` says which name of the timeline is missing. The words are `T('lbl. ...')`, `T('ctl.<set>. ...')` in `text.json`.
- A view that two scenes share is `MUSCLE_DATA.join.<place>.view`, never written out again; what is drawn there stands at the place and in the size `join` gives.
- The control of the views has the key `view`, and its values are names of `cam`.
- Beside the set, for the engine: `SETS.<set>.prep = ms => ...` (the load calls it in small turns until it is true: the genes, `MUSCLE_DATA.prep(ms)`, and the set's file, `MODELS.prep('<set>', ms)`); `SETS.<set>.fit = { <view>: [az, el, dist, x, y, z] }`, added to a view beside the page's panel; `SETS.<set>.narrow = { <view>: 1.4 }`, how much
  further off on a phone held upright; `SETS.<set>.heavy = true`, geometry made off the main thread, and `SETS.<set>.pics = true`, a file with pictures (both as the shared opening takes them, the part `loadFilm`). A `data/<name>.bin` is found through the package's index.
- A set that comes or goes by its fade (`S.<set>_a`) darkens and stands where it is: it hides what lies behind it from the first moment. What must not hide its neighbour grows out of it, or stays inside it, until it is there (`heart.js` and `sarco.js` do so by `S.<set>_a`).
- `update(S, t)`: a function of the params and the time alone; nothing is allocated in it, and no `Math.random`. `head_turns`, `arm_run` and `stack_walk` count on without end.

| Set | On show (story seconds) | Comes in from, goes over to (`MUSCLE_DATA.join`) |
| --- | --- | --- |
| `arm` | 0 to 31, 225 to 282, 502 to the end | `neck` to cord; `home` from heart; `disc` to stack; `part` from twin, then `biceps` and `heart` |
| `cord` | 29 to 80 | `neck` from arm; `end` to gap (and `fibre`, the fibre that end sits on) |
| `gap` | 78 to 115 | `end` from cord; `fibre` to sarco |
| `sarco` | 113 to 158 | `fibre` from gap (`sarco_in` 0); `thread` to head |
| `head` | 156 to 183 | `thread` from sarco; `stripes` to heart (`head_all` 2) |
| `heart` | 181 to 228 | `stripes` from head (`heart_cells` 1); `home` to arm (`heart_home` 1), beating by `MUSCLE_DATA.beat(t, 62)` on both sides |
| `stack` | 280 to 426 | `disc` from arm (`stack_one` 0); `rope` to twin (`stack_rope` 1, threads where `MUSCLE_DATA.ropeAt` says) |
| `twin` | 424 to 504 | `rope` from stack; `part` to arm (`twin_part` 1, `arm_ropes` 0, threads where `MUSCLE_DATA.ropeOn` says) |

What explore mode asks of a set's `api()` stands at the head of `engine/e4_explore.js`; only `stack` has to have it.
