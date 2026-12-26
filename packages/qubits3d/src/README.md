# The coldest map: its sources

The rules are `tools/packages/AUTHORING.md`; this says what is particular here.

| File | What it is |
| --- | --- |
| `sets/qubits/data`, `sets/qubits/qmath` | the story Quantum network compression's own numbers and sums (`QMATH`), built in, never copied |
| `sets/core.js` | `QW`: the example network once for all sets, the wave, the ordinary walk and the rounds of gates as tables over time, what has flowed along each of the 28 ways, the looks |
| `sets/look.js` | `LK`: the light, the materials, how a data file is read, the evening; a new surface goes through it |
| `sets/lens.js` | the page's soft focus, glow and dark corners; never in a headset |
| `sets/map.js` | the paper map: its folds, its threads, the walkers, the roll into a tube and on into the cube's corners |
| `sets/cube.js` | the glass cube, the ten bricks, the pearls; its state is one small texture, a row a cube |
| `sets/fridge.js` | the refrigerator, its lines' pulses, the dive |
| `sets/chip.js` | the chip: gates as pulses, a cross as bright as it is likely to be a 1 |
| `models/*.py` | what makes `../data/*.bin`; below |
| `timeline.json`, `text.json` | the story's times and words; after a change of a spoken line or a chapter's length the voice is made again |
| `minis.js` | the miniature (`node tools/lowpoly/build.mjs --only qubits3d`) |
| `test-walk.mjs` | the story's sums against what the voice and the panel say |

```
node packages/qubits3d/src/build.mjs && node tools/packages/scan.mjs
node packages/qubits3d/src/test-walk.mjs
node tools/packages/check.mjs packages/qubits3d --load    # two to three minutes alone on the machine
node tools/voice/narrate.mjs qubits3d                     # tools/voice/README.md, "Setup (once)"
```

## The threads

A thread finer than a pixel covers a part of it (alpha to coverage), so from afar the threads are a haze and the paper stays
readable; each has its own share of the steps, or they would all hide the same samples. The threads between neighborhoods run in
streets, near panels low, far panels in an arch. They fade when the sheet closes over them: they would run through the paper.

## The page beside its panel

The panel takes two fifths of a wide page. `narrowK` (`engine/e2_scene.js`) steps back there: the cube says how far (`set.page`: more for
the two walkers side by side and for the row of bricks), the map and the chip take a share of their `NARROW` factor, and `FIT`
(`engine/e3_story.js`) moves them a little to the right. Without the panel (the bare page, a headset) nothing changes.

## The models

Only needed to change a shape: the built files are in `../data/`. They are made with the shared kit; its Python is one command
(`tools/forms/README.md`, "Setup"), with triangle: `node tools/forms/python.mjs --setup --with triangle`. `py` is
`node <the repository>/tools/forms/python.mjs`:

```
py models/fridge.py ../data/fridge.bin    # half a minute; --quick for a rough one
py models/chip.py ../data/chip.bin
```

`models/metal.py` makes the parts (plates, rods, tubes, screws, connectors) and bakes how much of the room each point sees,
the kit packs a file. The chip's face is a picture of distances (`sdf`): the distance to the nearest edge, which part
it is, and how far along its line a point lies; the shader cuts the grooves and runs the pulses from it.
