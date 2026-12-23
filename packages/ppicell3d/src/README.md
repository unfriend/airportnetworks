# The living cell: its sources

The rules are `tools/packages/AUTHORING.md`; this says what is particular here.

| File | What it is |
| --- | --- |
| `sets/data.js` | `NETF`: the interactome, addresses and judgement of `packages/ppicell` (its `data`, `pdata`, `sides` and `psides` are built in, never copied), and every number the text quotes, counted once in steps |
| `sets/look.js` | `LK`: the light, the materials and how a data file is read; a new surface goes through it, so that everything stands in one light |
| `sets/lens.js` | the page's soft focus, glow and dark corners; never in a headset; the blur is much weaker in explore mode |
| `sets/cell.js` | the cell cut open; its rooms light up (`cell_r<n>`), its front opens (`cell_lid`) |
| `sets/net.js` | the map: its communities as clusters, their links bundled through the middle, its flight home, the links at home, one protein's own links; `hit(ray)` finds a bead |
| `sets/crowd.js`, `sets/wall.js`, `sets/pore.js` | the three close-ups, each in one scale (nanometres times `*_NM`) |
| `models/*.py`, `models/net.mjs` | what makes `../data/*.bin`; below |
| `timeline.json`, `text.json` | the story's times and words; after a change of a spoken line or a chapter's length the voice is made again |
| `say.json` | how the voice says RELA and DNA |
| `minis.js` | the miniature (`node tools/lowpoly/build.mjs --only ppicell3d`) |
| `test-data.mjs` | the data's own test: the counts, and that each link drawn is one of the data's under its own verdict |

```
node packages/ppicell3d/src/build.mjs && node tools/packages/scan.mjs
node packages/ppicell3d/src/test-data.mjs
node tools/packages/check.mjs packages/ppicell3d --load      # two to three minutes alone on the machine
node tools/voice/narrate.mjs ppicell3d                       # tools/voice/README.md, "Setup (once)"
```

## The models

Only needed to change a shape: the built files are in `../data/`. They are made with Python outside the repository:

```
uv venv ~/cellenv/b --python 3.13
uv pip install --python ~/cellenv/b/bin/python numpy scipy numba scikit-image trimesh fast_simplification meshoptimizer gemmi pillow embreex rtree igraph bpy
~/cellenv/b/bin/python models/cell.py [--only part,part]          # data/cell.bin; parts are kept in ~/cellenv/cache
~/cellenv/b/bin/python models/mols.py [--only name,name]          # data/mols.bin, pore.bin: PDB files, fetched into ~/cellenv/pdb
~/cellenv/b/bin/python models/closeups.py [crowd] [ring] [wall] [around]
node models/net.mjs <net.json> && ~/cellenv/b/bin/python models/place.py <net.json> [--only groups,map,links]   # data/net.bin
```

`place.py` finds each protein's spot by rays in the finished cell (so a bead is never inside a wall), draws the map from
its communities (V. A. Traag et al., From Louvain to Leiden, Scientific Reports 9, 5233, 2019) and picks which links are
drawn. The shade in every file is baked: how much of the sky each point sees.

## Fast in a headset

Measured on a Quest 3 at 120 Hz (December 2026; the headset bench, the story put there as an overlay): a mean of about
9.2 ms a frame, no second of the story over 11.6 (the close views of the organelles; 11.1 is 90 Hz, 13.9 is 72). Once or
twice a minute a single frame takes 20 to 47 ms, at no fixed place in the story; most likely the browser's own clean-up (not proven). In explore mode 8.3 to
12.0 ms (measured before the last changes to the models). What keeps it there:

- **Fades** (`LK`'s `fades`, `sets/look.js`): a set that comes or goes leaves out a part of the picture's points. In a headset a mask
  of depths does it, so that what is hidden is never shaded; two scenes at once cost 15 to 22 ms without it. For that second the
  real world hides nothing at the wiped points. On a page each surface leaves out its own points, since the lens reads the depths.
- **Half the triangles while two scenes change** (`lite`, `sets/look.js`): each surface has a second list of triangles, made as it
  loads (corners in one small box that look the same way become one), drawn while the set has less than 0.8 of the picture and
  another one has the rest. The cell into the crowd and the wall went from 13.4 and 13.9 ms to 10.7. No third set may be on during a change.
- **Everything is sent to the chip while it loads** (`sendOn`, `engine/e7_app.js`): each mesh drawn once, unseen. The first show of
  the cell stopped the picture for 250 ms before.
- **The grain** of a surface is a small texture (`GR`, `sets/look.js`), not sums in the shader.
- **Triangles**: the cell has about 495,000, those no one can ever see taken out as it is made (`cell.py`: `that can be seen`). A finger of
  the outer wall has two shapes, a round one where it is near (`cell_fine`); a headset leaves out a quarter of the ribosomes.
  Behind the pore stand far versions of the big molecules (`*_f`, `mols.py`), round GRB2 in the crowd finer ones (`*_n`).

## Kept true

- A link is drawn through a door only at a real one (a pore of the model, the near side of an organelle); one that cannot
  be stops at both walls.
- The pore's two front parts and the threads in front of the middle come away (`pore_open`): a cutaway, said in explore mode.
- The phosphates on the receptor's tails, the beads of the sugars and of the messenger are drawn larger than they are.
- Nothing is made in a frame; the only copies that move by themselves are the few in `pore.js` and `wall.js`.
