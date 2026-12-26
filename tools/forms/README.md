# The model kit

Every shape a story shows is made before it runs, by a script in `packages/<key>/src/models/`: from a formula, from the
measured atoms of a molecule, or from public data. The script writes numbers into `packages/<key>/data/<name>.bin`; a set reads
them. Nobody models by hand in a program, nothing is made in the browser, and nothing in this folder reaches the app.
The kit is here once: `kit.mjs` and `models.mjs` for Node, `kit.py` for Python. A story takes it, and never copies it.

## Which way for which shape

| What it is | Way | Look at |
| --- | --- | --- |
| A thing with a direction: a pipe, a bottle, a limb, a stem, a cell round an axis | Node: a maker of `kit.mjs` (`lathe`, `loft`, `sweep`, `limb`), then `finish` and `write` of `models.mjs` | `example/models/first.mjs` |
| Cloth, a leaf, a wall, a membrane as a sheet | Node: `sheet`; a cage with `subdivide` for smooth shells | `proofs/blanket.mjs` |
| Soft masses that flow into each other; anything cut open so that one looks in; pebbles, tubes and folds by the hundred | Python: a field (a function under nought inside), `solid`, `bake` | `example/models/first.py`; `packages/ppicell3d/src/models/cell.py` |
| A protein as a smooth body, from its atoms | Node: `readCIF` or `readPDB`, `molecule`, `finish`; in Python a field round the atoms | the example, both files |
| A protein as a ribbon, or a small model that is one of many | `tools/mol/build.py` with the story's `src/models.json` | `tools/mol/README.md` |
| A person | the figures of *The future, remade*, stood and dressed by numbers (`person`, `rig`); a body with its organs from an atlas | `packages/future/src/models/crowd.mjs`; `packages/pet3d/src/models/body.py` |
| A surface from public data: an organ, a brain, a nerve cell, the ground | read it (`readGLB`; Python with trimesh or nibabel), make it whole, fewer triangles, `bake` | `packages/muscle/src/models/heart.py`, `packages/cdk5live/src/models/brain.py` |
| A plate with holes, printed lines, a cut outline | Python with shapely, and triangle for the faces | `packages/qubits3d/src/models/metal.py` |
| How things fall, cloth that hangs, light that goes round a room | Blender's Python (`bpy`), run without its window, for that one step | `packages/exposome3d/src/models/pair_pills.py` |
| A long journey through sizes: many models, each with levels of detail and its own checks | a model file for `run.mjs`, "How to write a model file" below | `packages/dive3/src/models/` |

`example/` and `proofs/` are the kit's own and small: begin there. A file under `packages/` is another story's whole workshop, with
readers and folders of its own: look at how it goes about the shape, do not copy it, and change nothing in it.

**The makers of Node's side** (`F.<name>`; each one's options in full stand over it in its file). A place is `[x, y, z]`, `(p, n, i)` a
point of the mesh, its normal and its number, every length in the model's own units:

| Maker | Gives |
| --- | --- |
| `lathe([[radius, height], ..], sides)` | an outline turned round the y axis, from below upwards |
| `loft({ rows, sides, at: (t, a, j) => [x, y, z] })` | a skin of rings: `t` 0 to 1 along it, `a` the angle; `caps`, `hard`, `wall` |
| `sweep(path, { sides, section: (u, a) => radius, taper })` | a tube along a path of places, round at its ends |
| `limb(path, [[t, half width, half depth], ..], { sides, shape })` | a bone's flesh: parts that overlap |
| `sheet((u, v) => [x, y, z], { nu, nv, thick })`, `blade({ length, width })`, `heightfield((x, z) => height, { r: [from, to], cell })` | cloth and walls with a thickness; a leaf of grass; a ground, finer near its middle |
| `sphere(c, r)`, `capsule(a, b, r)`, `ellipsoid(c, axes, r)`, `roundBox(c, axes, half, r)`, `union(k, ..)`, `diff(k, a, b)`, `displace(a, fn, most)` | a field; `surface(field, { cell })` makes it a mesh; `k`: how softly they flow together |
| `subdivide(cage, n)`, then `shrink(m, field)` | a smooth shell from a few faces by hand |
| `molecule(atoms, { cell, blur, col: i => colour })` (`models.mjs`) | a molecule's skin; `readCIF`, `readPDB`, `pick(atoms, i => ..)` give the atoms |
| `merge([..])`, `sew`, `collar`, `slice(m, y)` | parts as one mesh, a seam, a fillet, a cut with its lid |
| `paint(m, (p, n, i) => ({ col, rough, wet, part }))` | colour (linear light, `lin('#a8242c')`), roughness, wetness, a part's number |
| `moved(m, p => [..])`, `scaled(m, s)`, `place(m, { at, scale, center })` | the same mesh elsewhere |
| `finish(m, { tris, reach, thick })` (`models.mjs`) | fewer triangles and the light baked in: `reach`, how far a hollow's walls shade each other; `thick`, how deep light goes in |

**What it is written as.** A new story takes the film layer's file, *FUT1*: `write` of `models.mjs` from Node, `film` of `kit.py`
from Python, one and the same; the shared reader `MODELS` opens it and `FX.solid` draws it (`tools/engine/SPEC.md`, "The film
layer"). Two older kinds stay with the stories that have them, each with its reader in the story's `sets/`: *CEL1* (`pack` of
`kit.py`: `cdk5live`, `endo3d`, `micro3d`, `mutation3d`, `pass3d`, `pet3d`, `ppicell3d`, `qubits3d`, `topo3d`) and *D3F1* (`run.mjs`: `dive3`).
`ovary3d` writes a FUT1 file under its own four letters, *OVA1* (`story(import.meta.url, { magic: 'OVA1' })`).

## Setup

Node's side needs nothing: Node 22 and this folder. Python's side is one command, once a machine:

```
node tools/forms/python.mjs --setup            # some 20 s on a good line, 0.5 GB
node tools/forms/python.mjs --check            # what is there, in a second: exit 0, or 3 (not set up), or 1 (not as the lock says)
node tools/forms/python.mjs packages/<key>/src/models/<script>.py [its arguments]
```

- It installs exactly `python.lock` (every library below at one version, held to its sha256; the tools that build the two which come as source,
  setuptools and meson among them, are held to a version only, in `python.toml`) with [uv](https://docs.astral.sh/uv/), which must be there
  (`python3 -m pip install uv`), into a folder outside the repository: `networks-models-<hash of the lock>` in the system's temporary
  folder, or the one `$MODELS_PYTHON` or `--dir` names. A changed lock is a new folder. Numba's compiled code stays there too.
  Python 3.13 is the machine's, or uv fetches it.
- Offline, without uv, or where a library cannot be built, it says so and exits with 3. It never passes for a setup.
- One library of the base (and scikit-fmm) comes only as source, so a C++ compiler must be there (`gcc` or `clang`; on Windows the
  Visual Studio build tools).
- A script that wants a rare or heavy library names it: `--setup --with rdkit,igraph`. What was asked for once stays.
- To change what is in it: edit `python.toml`, then `node tools/forms/python.mjs --lock` (`--upgrade`: newer versions of all), and
  make one model of a story again to see that its bytes are the same. The tables here follow (`test-models.mjs` compares them).

| In the base | Licence | For |
| --- | --- | --- |
| numpy 2.5.5 | BSD-3-Clause | everything |
| scipy 1.18.1 | BSD-3-Clause | nearest points, filters, splines |
| numba 0.68.1 | BSD-2-Clause | loops as fast as C |
| scikit-image 0.26.0 | BSD-3-Clause | a surface out of a grid |
| trimesh 5.2.6 | MIT | reading and mending meshes |
| rtree 1.4.1, networkx 3.7 | MIT; BSD-3-Clause | what trimesh leans on |
| fast-simplification 0.2.0 | MIT | fewer triangles, by the shape |
| meshoptimizer 0.2.30a0 | MIT | fewer triangles, by the shade; source only |
| embreex 4.4.0.post1 | BSD-2-Clause (Embree in it: Apache-2.0) | rays, for the baked light |
| gemmi 0.7.5 | MPL-2.0 | structure files |
| pillow 13.0.0 | MIT-CMU | pictures |
| shapely 2.2.0 | BSD-3-Clause (GEOS in it: LGPL-2.1) | outlines |

| Asked for by name | Licence | Who needs it |
| --- | --- | --- |
| bpy 5.3.1 (0.4 GB) | GPL-3.0 * | `exposome3d`: `pair_pills.py`, `table_light.py`, `table_tree.py` |
| rdkit 2026.9.3 | BSD-3-Clause | `exposome3d`: `heroes.py`, `entry.py`, `pair_er.py`, `src/data/mols.py` |
| igraph 1.0.0 | GPL-2.0 or later | `ppicell3d`: `place.py` |
| nibabel 5.5.0 | MIT | `cdk5live`: `brain.py` |
| triangle 20250106 | LGPL-3.0; Shewchuk's Triangle in it: free for private, research and institutional use, not to be sold | `qubits3d`: `metal.py` |
| scikit-fmm 2025.6.23, xatlas 0.0.11 | BSD-3-Clause; MIT | `muscle`: `heart.py` |

They bring with them: llvmlite (BSD-2-Clause, Apache-2.0 with LLVM's exception), imageio (BSD-2-Clause), tifffile, lazy-loader (BSD-3-Clause), packaging
(Apache-2.0 or BSD-2-Clause); with igraph texttable (MIT); with bpy * attrs, cattrs, charset-normalizer, urllib3 (MIT), cython,
requests (Apache-2.0), idna, zstandard (BSD-3-Clause), typing-extensions (PSF-2.0) and certifi (MPL-2.0). The licences are read from the
installed packages' own files (26 December 2026); those with a * only from PyPI's record, since bpy has not been set up with this lock yet:
look at its files when you first do. All of it only makes files here; none of it is given on with the app.

## What is in a structure file

`node tools/forms/structure.mjs 2DN1` (or a file, or an address) lists an entry of the Protein Data Bank before you draw it: its title,
its chains with their residues and size, those alike together, its ligands with how many atoms, and how many chains the whole
has. `<id>.cif` is what the crystal's smallest part holds, `<id>-assembly1.cif` the whole as it is found. Haemoglobin's whole is four chains;
that of `1RWT`, a protein of leaves that works in threes, is a shell of 60, so take the plain file there and `pick` three chains.

A body softer than `blur: 2.2` stands in places over 5.5 Angstrom from every atom, where `molecule`'s `col` does not reach and the mesh keeps
its light grey. It says so; `far: true` gives those points their nearest atoms' colour. (It is not the default, since the models made
before it would come out with other bytes.)

## Raw files

Downloads never go into the repository, only the numbers made from them; an author's own data not even as numbers without their word.

- **A script that fetches by itself** does it with `fetch(url, to)` of `kit.py` or `fetched(url, to)` of `models.mjs`: once, held to the
  file's sha256 in `raw.json`. A file that is no longer the same is refused, with what to look at; so is one that lies there already and
  is another (half a download, an older version): nothing is written over or taken away for you, move it away and run again. An address
  that is new is fetched, and the line to add is printed: it goes into a `raw.json` of the story's own beside its scripts,
  `packages/<key>/src/models/raw.json`, `{ "files": { "<address>": "<sha256>" } }`, which is read as well, so a story's branch touches only its
  folder. The kit's own list holds what several stories take. `muscle`'s `sarco.mjs --fetch` cuts three slices out of a volume of 30 GB
  and holds each to its hash with `held`. Without `to` it goes to `$MODELS_RAW`, else `networks-raw` in the system's temporary folder.
  The Protein Data Bank mends its entries now and then: look at the entry's revision history, make the model again, look at it, then
  take the new number.
- **Not held to a hash**, each with a download of its own: `dive3`'s `city-fetch.mjs`, `earth-fetch.mjs` and `park-fetch.mjs`, and
  generators of older stories in `src/data/` (`cdk5`'s `gen_balls.py`, `ppicell`'s `gen_structs.py` and `gen_sides.py`, `gen_geo.mjs` of
  `dive` and `dive2`). They take what the source gives that day: look at what comes out. A new script does not follow them.
- **What is fetched by hand** is told by the story, in the first lines of the script and in its notes, with the source and its licence:

| Story | Where its scripts look | From | Told in |
| --- | --- | --- | --- |
| `cdk5live` | `~/cdk5raw` | the brain: FreeSurfer's fsaverage (TemplateFlow) and the MNI average; the neurons: H01; molecules: fetched | `src/README.md` |
| `dive3` | the folder each command names | `*-fetch.mjs` in `src/models/` fetch: Vienna's open data, the Earth | those files |
| `endo3d` | `~/cellenv/pdb` | molecules: fetched | `src/README.md` |
| `exposome3d` | `$EXPO_PDB`, `$EXPO_SRC`, `$TABLE_PH`, `$LEAF` | Protein Data Bank; the authors' deposit (Zenodo); Poly Haven, ambientCG | `src/notes/` |
| `future` | `$FUTURE_SRC` | Protein Data Bank, AlphaFold DB, BodyParts3D, Human Reference Atlas, OpenOrganelle, MakeHuman, NOAA, Natural Earth | `src/notes/` |
| `infection` | the folder each command names, `$HALL_SRC` | Protein Data Bank, BodyParts3D, MakeHuman, NASA's night lights | `src/notes/` |
| `micro3d`, `ovary3d`, `qubits3d`, `topo3d` | nothing to fetch | formulas, and the numbers of the story they retell | `src/README.md` |
| `muscle` | `$MUSCLE_SRC` and the ones its scripts name | Protein Data Bank, BodyParts3D, Human Reference Atlas, Janelia's COSEM volumes | `src/notes/` |
| `mutation3d` | `~/muraw/pdb` | Protein Data Bank: 1BNA, 1QC0, 2KOC, 6TNY (`.cif`) | `src/README.md` |
| `pass3d` | the folder `relay.py` is given | Protein Data Bank (`.cif`) | `src/README.md` |
| `pet3d` | `~/petraw` | the Human Reference Atlas' united male; molecules: fetched | `src/README.md` |
| `ppicell3d` | `~/cellenv/pdb` | molecules: fetched | `src/README.md` |

Molecules: the Protein Data Bank (files.rcsb.org, CC0), as they lie in a membrane from OPM (Lomize et al. 2012), and the shape of a small one
from the bank's own ligand files. Name the entry and its paper in the script's first lines and in the story's sources.

What a script reads of another story (its numbers, a file, a script) is named in the story's `src/ties.json`:
`node tools/engine/uses.mjs` prints them all, its `--check` refuses one that is not named.

## A first model

`example/` holds one of each kind, small, to copy as they are: a red blood cell from its formula and a protein from its measured atoms.

1. Copy `example/models/first.mjs` into `packages/<key>/src/models/` and run it:
   `node packages/<key>/src/models/first.mjs`. After some seconds `packages/<key>/data/first.bin` is there (0.3 MB). The heart of it:

```js
import { F, story, fetched, readCIF, molecule, finish } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);                                        // (this story's data/)
const m = F.lathe(outline, 96);                                                  // the formula: an outline turned round an axis
F.paint(m, p => ({ col: F.lin('#a8242c'), rough: .38 }));
const cell = [14000, 3000, 700].map(tris => finish(m, { tris, reach: 3, thick: 1.2 }));      // three levels, the light baked in
const p = molecule(readCIF(fetched('https://files.rcsb.org/download/1CRN.cif')), { cell: .7, blur: 1 });
write('first', { meshes: { cell, protein: finish(p, { tris: 9000, reach: 9, thick: 4 }) }, meta: { across: 7.82 } });
```

2. `example/models/first.py` makes the same two shapes with the Python kit, by other ways, into a file of the same name and kind that the
   same set draws (not the same bytes: 0.27 MB for 0.33); copied too, it runs as
   `node tools/forms/python.mjs packages/<key>/src/models/first.py`. Take one of the two.
3. Copy `example/sets/first.js` into `packages/<key>/src/sets/` and name it in `src/build.mjs`, after `'look'`. It draws both side by side:
   `SETS.first.prep = () => MODELS.prep('first')`, then `MODELS.geo('first', 'cell', 0)` into `FX.solid`. The story stands on the film
   layer (`//#extend film`; `node tools/packages/new.mjs <key> --film` writes such a story with two models of its own, and
   `tools/packages/AUTHORING.md`, section 21, says when a model's turn comes and how good it must be).

Look before you paint, from more than one side. `node tools/forms/test-models.mjs` runs the example with made-up atoms.

**A Python script of a story** begins with where the kit is, then takes it:

```python
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))
from kit import *
```

`settings(simplify='edges', corners='numbers')` after it is for `endo3d`, `ppicell3d`, `qubits3d` and `topo3d`: their files were made so, and their
readers know no other. A new story says nothing. `taskset -c 0,1` before a command holds it to two processors.

## How to write a model file

For a story with many models and levels (`dive3`). A model file says how each thing is built, `run.mjs` builds, checks and
packs them into `packages/<key>/data/<file>.bin`, and the story reads that with `FORMS` (`packages/dive3/src/sets/forms.js`).
No model is made in the browser. Three finished examples: `proofs/hand.mjs`, `proofs/mitochondrion.mjs`, `proofs/blanket.mjs`.

```js
export default {                                    // packages/dive3/src/models/<file>.mjs
  file: 'cell', unit: 2.2e-5, uses: [], sun: null,  // metres a model unit; more files the hash hangs on; F.D3_SUN outdoors
  models: { bean: {
    mat: { family: 'wet', grain: true },            // what D3.mat takes
    close: { px: 600, seat: 0.8, Z: -5 },           // widest on the screen, nearest to the seat (m), the mood it is seen in
    levels: [{ tris: 9000, px: 250 }, { tris: 900, px: 60 }, { tris: 200, px: 12 }],   // from how many px on; last: 12
    seen: ['two walls with a gap', 'folds that stop short'],   // what must be seen in it
    build(F) {                                      // F: everything in this folder, by name
      const m = F.loft({ rows: 40, sides: 32, at: (t, a) => [..] });
      F.paint(m, (p, n, i) => ({ col: F.lin('#4c8a78'), rough: 0.4, wet: 0.6, part: 0, grain: 5, strength: 0.4 }));
      F.light(m, { reach: 0.4, rays: 96, thick: 0.1 });
      return { mesh: m };
    },
  } },
};
```

**Run it.** `node tools/forms/run.mjs <model file> [--only bean]` builds what changed (a model is kept under a hash of its own
text, so an edit to one builds one; `--cache <dir>`), `--check` says whether the data file is today's (not after a change to the packer either:
run it again, nothing is built for that). Give a model under 90 s; one that crashes, throws or runs over `--limit` (300 s) is named with why, no data
file is written and the exit code is 1.
Its colour pictures are packed by a headless browser. **Look at it** without one: `node tools/forms/render.mjs <file.bin>
--only bean --clay --out <picture.jpg>` (six sides). The picture that counts is the story's own (`src/harness.html`, `--turn`).

**Which maker.** Round things with a direction (digits, stems, pipes, bottles): `loft`, `sweep`, `limb`, `lathe`, never a field.
Cloth, leaves, plates, walls: `sheet`, which has thickness and a rolled rim. Smooth shells with few faces: a cage by hand,
`subdivide`, `shrink` onto a field, `skin`. Only soft masses that flow into each other (a palm, a liver): a field, taken out by
`surface`. Parts meet by `sew` (ring to ring; `rims` finds the rings), `collar` (a fillet) or `joinNormals`; never by a field
that blends two things that are separate. `slice` cuts a finished solid and gives it a real lid.

**A mesh** is typed arrays: `pos nrm idx`, and `tan uv col rough ao sun thick kind move cut`. Colours are linear light
(`lin('#..')`). `kind` holds the part's number, wetness, grain (tile 0 to 7 plus 32 times its strength, 0 to 7) and movement:
let `paint` write it. `uv` must lie in 0..1. `pig` is yours (a maker's mark a vertex); it is not packed. **Scale**: model units are
yours, the box's longest side best near 1 to 10; every length you give (`reach`, `cell`, `thick`) is in them, nothing is assumed.
Above 1e-4 view units a 16-bit step `run` refuses the mesh: split it, or say `f32: true` (land; one with a cut too).

**Levels** are made for you, each from the finer one: its vertices stay where they were, so a level grows out of the one before.
A painted stripe or vein costs like a dent (`paint` in `decimate`), and what is still lost is averaged into the paint, so
nothing sparkles. `return { mesh, weight }`: `weight(p, n, i, m)` over 1 where a mistake would show (a face, a fingertip). A
level may bring its own `mesh`, or `keep(part, pig) => false` to leave hidden insides out.

**More to return**: `meshes: { name: mesh }`, `crowds: { name: F.crowd(items, { of: 'mesh', leave }) }` (an item: `p, s, q, tint,
ao`, and `win: [Z in, Z out]`; Z falls as the story goes), `maps: { name: F.image(w, h, fn) }`, `tile` (from `F.tile`), `anchors`.
`F.clusters(m, leaveOf)` stores a wide mesh so that what leaves the view first is drawn no more. Files read by a model:
`src: ['name']` in its entry, `F.src('name')` in `build`, the folder by `--src`.

**What `run` checks**: triangles a level; `gaps: 0.02` with `parts` and `names` (what should be separate is); `closed: true`; your own
`checks: [F.ends(..), F.unique(crowd)]`. `node tools/forms/test-forms.mjs [part ..]` tests the kit itself and the loader (a minute).

**What it only prints**: `facets`, how many of the outline's edges lie over half a pixel off the round form at the `close` size, and the
worst (`outline: [parts]` looks at those parts alone). No rich model keeps 1 % of that within the triangles a Quest 3 allows, so it never
fails a model: `facets: 40` in the entry says from what percent on `run` and `--check` warn (1 where nothing is said). Write
the figure you accept once you have looked at the outline; a warning later says that an edit made it coarser.

**What saves an evening.** Look from six sides in clay before you paint. A field needs a `cell` three times finer
than its smallest fold; most of the time a loft is the answer. Give `light` the parts that stand near (`bvh: F.bvh([..])`).
Bake a sun only for what stands under the park's still sun (`sun: F.D3_SUN`). Repeat nothing exactly: `noise3(seed)`, `rng(seed)`,
never `Math.random`. Real shapes and sizes where they are known, with the source in the file's first lines.

`math`, `loft`, `join`, `sheet`, `bake` and `maps` hold close ports of parts of Cloud Forest (Robin Witzner, MIT): the notice stays in
those files, and the licence is `packages/dive3/LICENSE-cloud-forest.txt`.
