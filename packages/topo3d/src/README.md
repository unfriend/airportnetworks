# The living tissue: its sources

The rules are `tools/packages/AUTHORING.md`; this says what is particular here.

| File | What it is |
| --- | --- |
| `sets/topo/data`, `sets/topo/tdata` | the story The shape of tissue's own data and look-ups (`TDATA`), built in, never copied |
| `sets/look.js` | `LK`: the light, the materials, how a data file is read, the evening sky; a new surface goes through it |
| `sets/lens.js` | the page's soft focus, glow and dark corners; never in a headset; the blur is weaker in explore mode |
| `sets/land.js` | `landOf`: the land, its water and cut sides, the threads, the golden islands, the golden bars; used for the patch (`land`) and for one cell's piece (`scar`) |
| `sets/block.js` | the block of liver before it is cut |
| `sets/slice.js` | the stained slice, its found cells, the wall of the study's other slides (drawn) |
| `sets/tops.js` | the 123 tops on their table, the two averages, the band, the patch's own top |
| `sets/scar.js` | the new slide: every cell a pebble with its score, and the piece round one cell |
| `models/*.py`, `models/dump.mjs` | what makes `../data/*.bin`; below |
| `timeline.json`, `text.json` | the story's times and words; after a change of a spoken line or a chapter's length the voice is made again |
| `minis.js` | the miniature (`node tools/lowpoly/build.mjs --only topo3d`) |
| `test-data.mjs` | the data's own test: each land against topocyte's stored numbers |

```
node packages/topo3d/src/build.mjs && node tools/packages/scan.mjs
node packages/topo3d/src/test-data.mjs
node tools/packages/check.mjs packages/topo3d --load      # two to three minutes alone on the machine
node tools/voice/narrate.mjs topo3d                       # tools/voice/README.md, "Setup (once)"
```

## The land

The ground's height at a point is its distance to the nearest cell. So each cell's own region is a cone, drawn as a fan from
the cell to the region's edge: `land.bin` keeps the edges (`ring`, a point wherever a straight line would leave the cone), the
passes between two lakes (`joins`: where and how high), the islands (`loops`: born, gone, where they go) and three pictures
(the painted slice, the fine relief, and how high the water stands when a point is cut off, with the sun's shadows). The
water is the same fan again, each point drawn in to the shore. In raw shaders three.js declares `position` as a vec3, so a
vec4 attribute has another name (`aV`).

What the headset pays for is the ground's noise under the water: details fade out below the surface, a reflection is traced
only where the water is seen at a low angle, and the golden islands are their own small mesh (`caps`), not the land cut away.

## The models

Only needed to change a shape: the built files are in `../data/`. They are made with the shared kit; its
Python is one command (`tools/forms/README.md`, "Setup"). `py` is `node <the repository>/tools/forms/python.mjs`:

```
node models/dump.mjs <data.json>                     # the numbers, from packages/topo
py models/land.py <data.json> ../data/land.bin   # a minute; the patch, its passes held to topocyte's
py models/slice.py <data.json> ../data/slice.bin
py models/block.py <data.json> ../data/block.bin
py models/scar.py <data.json> ../data/scar.bin
```

The kit packs a file; `models/paint.py` paints a stained section round given cells (plates of liver cells, sinusoids,
fibres, blood) and gives `land.py` its colours.
