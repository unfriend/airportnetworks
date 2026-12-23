# The living cell: its sources

The rules are `tools/packages/AUTHORING.md`; this says what is particular here.

| File | What it is |
| --- | --- |
| `sets/data.js` | `NETF`: the interactome, addresses and judgement of `packages/ppicell` (its `data`, `pdata`, `sides` and `psides` are built in, never copied), and every number the text quotes, counted once in steps |
| `sets/look.js` | `LK`: the light, the materials and how a data file is read; a new surface goes through it, so that everything stands in one light |
| `sets/lens.js` | the page's soft focus, glow and dark corners; never in a headset |
| `sets/cell.js` | the cell cut open; its rooms light up (`cell_r<n>`), its front opens (`cell_lid`) |
| `sets/net.js` | the map: a ball of dots, its flight home, the links at home, one protein's own links; `hit(ray)` finds a bead |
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

## Kept true

- A link is drawn through a door only at a real one (a pore of the model, the near side of an organelle); one that cannot
  be stops at both walls.
- The pore's two front parts and the threads in front of the middle come away (`pore_open`): a cutaway, said in explore mode.
- Nothing is made in a frame; the only copies that move by themselves are the few in `pore.js` and `wall.js`.
