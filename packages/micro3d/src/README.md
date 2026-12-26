# How The living city is made

`node packages/micro3d/src/build.mjs` builds `main.js`; `node packages/micro3d/src/test-data.mjs` holds the words, the drawn
shares and the model files against the study's numbers. The words: `text.json`; the times: `timeline.json`.

## The sets (`sets/`)

- `look.js`: the light, the materials, the loading of the model files (`LK`), from The living cell and The living neuron;
  `LK.pict` with `age` shows a cut whose picture holds two states and when each place turns; `LK.tell` is a label that counts
  along with an age (the study's shares at 20 and 70 only: between them the drawing is no measurement); `LK.pins` are the
  fine lines from a label to what it names, `LK.signs` names written as light in a scene, `LK.settle` sends what a set draws to
  the graphics card in the load.
- `wall.js`: the block of bowel wall, the blade and the slice that leaves it and lies down on its lit glass (`wall_cut`, 0 to 1,
  the whole of it), its two dyes, and its districts (`wall_map`).
- `tile.js`: the material of the tile cities; `city.js`: one slice, square by square (alone, asked, asked again, as districts:
  `city_ask` 0 to 3; `city_wave`: how many rings of neighbours one square has reached), and its plan of streets (`city_net`);
  `atlas.js`: 29 organs as small cities, their names in front of them (`atlas_names`).
- `towers.js`: a tower for each of the 40 tissues, a window for each slide, lit from the front tower outwards.
- `aged.js`: an ovary, a pituitary, a slice of the heart, an artery, each growing older on its cut (`<set>_age`).
- `lens.js`: the page's lens (soft far and near, glow); not in a headset.

## The models (`models/`, on the shared kit: `tools/forms/README.md`, "Setup")

Each is run in `models/` as `py <file> ../../data [--hi]` (`py`: `node <the repository>/tools/forms/python.mjs`): without `--hi` the light file for headsets, with it the fine one for a page.

- `gut.py`, `paint.py`, `wall.py`, `wall_pic.py`: the wall block and its painted cuts. `city.py`: its slice as squares: what
  each looks like alone, and after asking its neighbours twice and fourteen times.
- `slides.py`: a stained slice of each of the 29 organs, its districts as large as in the study's map.
- `aged.py`: the four organs that grow older. The ovary's scars and the pituitary's front lobe take up what the study found at 20
  and at 70; the heart's scar and the artery's plaque are illustrative.
- The kit (`tools/forms/kit.py`) writes the model files ("CEL1").
