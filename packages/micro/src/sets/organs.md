# `organs`: small 3D models of the 29 organs (file `sets/organs.js`, `ORGAN3D`)

The story's organs as small lit 3D models instead of flat line icons: one for each organ of `MICRO_DATA.organs`
(adipose, adrenal gland, artery, bladder, brain, breast, cervix, colon, oesophagus, fallopian tube, heart, kidney,
liver, lung, minor salivary gland, muscle, nerve, ovary, pancreas, pituitary, prostate, skin, small intestine, spleen,
stomach, testis, thyroid, uterus, vagina). They replace the PET story's icons (`packages/pet/src/sets/icons.js`, which the PET
story keeps); an organ's model is found by its name (`idOf`), the only link between the data and the models.

Since v104 the PET story uses them too, in its opening's vision row (the network of organs; see
`packages/pet/src/sets/scan.md`), with one more model of its own: **the bone marrow** (`marrow`, in `extra`, not in `ids`):
a short piece of a long bone (the knee end whole, two knuckles capped with bluish-white cartilage) cut through at the
other end, where the red marrow, laced with pale spongy bone, shows inside a ring of hard bone, sunk a little into the
cut (a smooth, shallow dish: a cup with walls thinner than the grid tore the surface); built along the bone's axis
(`BONE`, `inBone`) and leant 0.6 rad to the right and 0.75 towards you so the cut shows; 34 cells along its longest
side, about 2,800 triangles. Being extra keeps the microanatomy and tissue topology stories as they were: their `ids`,
queue (`step`), `ready()` and pictures are the 29 (their models byte for byte the same), and nothing builds the marrow
unless asked for by name.

## How they are built

- Each organ is a signed distance field of a few primitives (spheres, ellipsoids turned in place, round cones, tubes
  through Catmull-Rom points, rounded boxes) blended softly (`smin`), with cuts (open ends, a lumen, the kidney's hilum),
  a small displacement for texture (the brain's gyri, the pancreas's lobules, the oesophagus's rings, the colon's
  haustra) and colours per part (blended near the seams) or painted (the skin's layers, the artery's cut wall).
  Natural colours, a little brightened for the dark scene.
- Polygonised by surface nets: a coarse 16-cell pass finds the organ's box and the far cells (their fine points take
  the sign without evaluating), then a grid of 24 cells along the longest side (28 for the brain); each vertex is
  pulled onto the surface, its normal from the field's gradient (four samples), darkened in creases (one look outwards).
  Centred and scaled to a unit sphere. About 900 to 3,600 triangles each, 46,000 in all; about 430,000 field
  evaluations for all 29.
- Built between frames, one organ after another, its model and then its picture (so pictures come one by one from the
  start, not all at the end): `step(ms)` runs the queue as resumable jobs (a row of the grid, or 100 triangles of a
  picture, at a time) for at most `ms` milliseconds. In the story the engine steps it every frame from the first
  (`ORGAN3D.driven`; 3 ms a frame in a headset, elsewhere a quarter of the frame's time, 4 to 8 ms, a little more
  where frames are slow anyway); the sets then leave it alone (in the harness they step it themselves: the network set
  3 ms a frame while hidden, 4 while shown, the atlas set 3 while its models are missing). `want(id)` puts an organ at
  the front: the engine wants the stomach first (the first model the story shows), and a pane or the body wants the
  organ it shows. `geo(id)` builds one at once if needed; the harness and the sweeps build all at once (`finish`). All
  29 models take 0.4 to 0.6 s of CPU in Node unloaded (1.1 to 2 s on a machine with a load average of 16; several
  times longer on a Quest, about 15 s at 3 ms a frame), plus the pictures. In headless Chromium under
  that load, with frames of about 3 s, `#micro&explore&organ=Ovary` showed the ovary's picture (chip and heading) on
  the second build step and the other 28 one by one, without errors.
- Pictures: `canvas(id, px)` draws a model once onto a 2D canvas, lit the same way, with a painter's algorithm (flat
  triangles sorted far to near, each filled and stroked against seams), at twice the size and scaled down. No WebGL, so
  no render target and nothing to do with a headset session. Both canvases stay in memory (`willReadFrequently`): on
  the GPU, each picture's data URL had to be read back from it and waited for the frame being drawn (in headless
  Chromium 9 s of the first 10 after the story started; on a headset a stall each time). Measured there since, a
  slice of the queue takes 8 ms (median; 90 % within 12 ms, the longest 29 ms under load). The panes ask with `pic(id)` and `picUrl(id)`, which
  never draw: they give the 64 px picture once the queue has drawn it, else null (or '') and want the organ next.

## Exports (`ORGAN3D`)

| Name | What |
| --- | --- |
| `ids` | the 29 model ids |
| `extra` | models beyond the 29, built only when asked for by name: `['marrow']` (the PET story's) |
| `idOf(name)` | the model for an organ of `MICRO_DATA.organs` (or a GTEx organ name), else null |
| `geo(id)` | `{ pos, nrm, col, idx, view }` (built now if not yet) |
| `has(id)`, `ready()`, `built()` | built yet? all built? how many |
| `mesh(id)` | the model if built, else null (and it is wanted next) |
| `want(id)` | build this organ (model and picture) next |
| `step(ms)` | build ahead for at most ms milliseconds; true once models and pictures are done |
| `build(list, ms)` | build only the models of a list (another story's, the marrow among them), without the queue or pictures, for at most ms milliseconds; true once all are built (the PET story's load asks it 25 ms at a time) |
| `version()` | goes up as each model and picture is done (the panes redraw on it) |
| `driven` | set by the engine: it steps the queue itself every frame (the sets then do not) |
| `lite(id)` | a lighter copy of the model, for where it is small on screen: its vertices merged on a grid twice as coarse as it was built on (vertex clustering; collapsed triangles dropped), about a quarter of the triangles (11,600 for all 29), made on first use from the built model |
| `merged(ids, { lite })` | one geometry of several models (duplicates allowed; `lite`: the lighter copies): `{ pos, nrm, col, slot, idx, tris }`; `aSlot` is the index in the list |
| `shader(n, o)` | GLSL for a lit material over a merged geometry: `uP[n]` place and size, `uQ[n]` alpha, glow, turn about y, and how far the model takes the colour `uTint`; `o.tints`: a colour per model instead (`uT[n]`, the PET story's network); without it the same GLSL as before |
| `canvas(id, px)`, `url(id, px)` | the picture, as a canvas or a data URL (cached; drawn now if need be) |
| `pic(id)`, `picUrl(id)` | the 64 px picture (canvas, data URL) if the queue has drawn it, else null or '' (never draws) |

## Where they show

- The network set's organ ring (`hier`): each organ node is its model (radius 0.062 + 0.005 √degree), turning slowly,
  in a glow of the level's dark green; spheres until the models are ready (in the story, long before the network shows).
- The atlas's plates: each section's organ floats at its plate's top left corner (hidden as the tiles fly to the cloud
  and beside a plot); the focused section's is larger (at most 0.075). They are the lighter copies (`lite`): 40
  models at 20 to 70 pixels, 16,500 triangles instead of 66,000.
- The body (the engine's `makeDots`): the picked organ's model grows out in front of the body beside its point (the
  intro's dive into the stomach; explore's organ picks). Only that model is drawn: its geometry is swapped in when the
  pick changes (as soon as the model is built; one that comes late grows from then).
- The panes: the Organs tab's chips and its heading (HTML pictures at 22 px, canvas pictures in the headset's panels).
  Until an organ's picture is drawn its HTML chip keeps the place with a soft dot and its canvas chip a small dot; each
  picture goes into the chips waiting for it as it comes (`fillOrganPics`, nothing drawn again all at once), and the
  headset's panels redraw on `GL.orgV` (the queue's version, at most twice a second while it runs).

- The PET story's vision row: its 14 organs (the marrow among them) as the network's nodes, each taking half of its
  `PET_DATA` colour (`shader(14, { tints: true })`), turning slowly; built in the story's load before the scanner's set
  (`build`).
- The PET story's `organs` set (since v107): the same 14 as the paper's networks' nodes (`merged`, full models; a hub's
  tinted orange-yellow), and as `lite` copies at the uptake bars' feet, the slab's column heads and the scatter panel's
  axes; the lighter copies made in its load (`SETS.organs.prep`).

## Harness

`node tools/engine/shot.mjs micro organs` (the shared set harness; the story's own `harness.html` was deleted on 7
December 2026) shows all 29 in a grid, and the marrow (`extra`) after them (`--p organs_spin:1` turns them, `organs_tint:1` takes the level colour,
`organs_pics:1` lays the pictures over the page on a light and a dark ground, `organs_lite:1` shows the lighter
copies instead). `SETS.organs` is only the harness's
gallery: the story builds it into `packages/micro/main.js` but never makes it.

## For the narrator

The models are drawn, schematic and not to scale with each other; they say which organ, not what it looks like
inside. Do not describe them as anatomy (the colon's haustra or the brain's gyri are suggestions).
