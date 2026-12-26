# How One wrong letter is made

`node packages/mutation3d/src/build.mjs` builds `main.js`; `node packages/mutation3d/src/test-data.mjs` holds the words, the
three beds, the tree and the machine against the first story's maths and the authors' test. The words: `text.json`; the times:
`timeline.json`.

## The sets (`sets/`)

- `look.js`: the light, the materials, the loading of the model file (`LK`), from The living cell and The living neuron. `lens.js`:
  the page's lens (soft far and near, glow); not in a headset.
- `atoms.js` (`ATOM`): the enzyme and the letters, every atom a ball drawn from one point (its depth is the ball's own on
  computers only). `nuc` draws many letters at once, `hair` puts a small RNA fold of any six pairs.
- `brass.js` (`FORGE`): shapes for clockwork (turned, cut, geared, bent), and materials lit by a small studio that is worked out in
  the shader, no picture; `glass` is a ball or tube of glass.
- `copy.js`: the copying. `copy_n` is the letter being put in; the slip is letter 29, and one later on (37) gets through.
  `copy_open` cuts the enzyme open along a fixed cone, 1 at the place of copying, 2 up to the proofreader (never by where the eye
  is: that hid the wrong half); `copy_want` shows the letter that belongs there, `copy_abc` the letters' names.
- `tree.js`: the family tree out of helices, the old strand dark, the new one light; all tips stand at one height, today.
  `tree_grow`, `tree_pick` with `tree_only` (one branch), `tree_words` (the texts at the tips and the root), `tree_abc` (names round
  one swap), `tree_mach` (a small machine on every branch) and `tree_run` (one letter goes up through them). Seen from 18 degrees
  above, no text stands in front of another. `rule.js`: the four letters, the flow of
  swaps, the body of all mixes. `needles.js`: two qubits and four tubes. `machine.js`: the brass machine; its cams are cut from
  `MMATH.angles`, a rod rides on each and its rack turns a drum by just that angle; `machine_show` lights the twelve turns, then the
  twelve links.
- `stem.js`: the fold whose pair breaks and holds again; the block of 4 to the power of n lights, followed cell by cell along each
  line of sight; the twenty needles. `fields.js`: the authors' test: 6,000 stems with their own letters. Each is made of strips
  that face the eye and are shaded as round rods, because real tubes were four times the triangles and too slow in a headset.
  `fields_sort` gathers the whole ones in the middle of their bed, so that the lit part is their share of it. `you.js`: 46 threads,
  one ring from each parent, and seventy lights.
- Names on things: `LK.inks` prints a letter on a ball, a little towards the eye; `LK.words` writes a short text in light with a
  dark edge.

## The models (`models/`, on the shared kit: `tools/forms/README.md`, "Setup" and "Raw files")

`node tools/forms/python.mjs packages/mutation3d/src/models/models.py` writes `data/atoms.bin`: `enzyme.py` takes the enzyme from the Protein Data Bank entry 6TNY and turns it
so that its own DNA lies along the scene's thread; `nuc.py` builds the letters, their pairs and the loop of 2KOC; the kit
writes the file ("CEL1"). The entries themselves (6TNY, 2KOC, 1BNA, 1QC0) are fetched by hand into `~/muraw/pdb`.
