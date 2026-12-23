# The living neuron: its sources

Built from this folder by `node packages/cdk5live/src/build.mjs`, then `node tools/packages/scan.mjs`. The author's guide is
`tools/packages/AUTHORING.md`.

| File | What it is |
| --- | --- |
| `timeline.json`, `text.json`, `say.json` | the chapters, every timed change, the words, and how the voice says a few of them |
| `engine/e2_scene.js` | the light of a frame (`lookFrame`) and `SIGHT`: every part drawn once, unseen, at the load, so that no scene stalls a headset at its first frame |
| `engine/e3_story.js`, `e4_explore.js`, `e7_app.js` | the text; explore mode (scenes, any protein, any disease); the frame, the page's look |
| `sets/look.js` (`LK`) | how everything is drawn: baked light in the corners of a mesh, one key light, haze, the dark a scene fades through, molecules, balls, threads, lamps; the `data/*.bin` reader |
| `sets/lens.js` | the page's lens: depth of field and a soft glow (never in a headset) |
| `sets/brain.js` ... `track.js` | the eight scenes; each one's header says what its params do |
| `sets/data.js` | what the story counts from the map |
| `models/*.py` | what makes `data/*.bin` (below) |
| `test-data.mjs` | the numbers the story says, counted again |
| `minis.js` | its miniature |

## The models

`kit.py` holds the tools (fields, surfaces, simplifying, baked light, the file format). Each maker writes a light file for
headsets and phones and, with `--hi`, a finer one that only computers load (`LK.hi()`).

| Maker | Makes | From |
| --- | --- | --- |
| `brain.py` | `brain.bin`, `brain_hi.bin` | `~/cdk5raw/brain`: fsaverage's surfaces (TemplateFlow, `tpl-fsaverage`), the MNI ICBM152 2009 average |
| `neuron.py` | `neuron*.bin`, `wood*.bin` | `~/cdk5raw/h01`: meshes and `synapse_locations.csv` of `gs://h01-release/data/20210601/proofread_104` |
| `mols.py` | `mols.bin` | `~/cdk5raw/pdb`: fetched from the Protein Data Bank and OPM when missing |
| `close.py` | `track*.bin`, `gene.bin` | the same |
| `soft.py` | `synapse*.bin`, `cone*.bin` | nothing: sculpted |

They need Python with numpy, scipy, scikit-image, nibabel, gemmi, embreex, meshoptimizer and fast-simplification. The raw files stay
outside the repository.

## What is ours, and why it is still right

- **The switch.** CDK5 is active only with p35 or p39; p35 is moored by a myristoyl tail and has a half-life of about half an
  hour; calpain, woken by calcium, cuts it to p25, which has no anchor and lives several times longer (Patrick et al. 1999;
  Lee et al. 2000). The seam of the pair is the crystal's (1UNL); p35's first 98 residues have no known shape and are a
  thread of beads. *On* is a glow, *stuck* is red: colours, not physics.
- **The peptide.** Twelve residues, a copy of CDK5's own activation loop, which parts CDK5 from p25 and leaves p35 alone in
  the authors' tests (Pao et al., *PNAS* 2023). Where exactly it sits is ours. The story says: mice, a beginning, not a medicine.
- **The conversations.** Reactome's pathways of the first story: signalling by NTRK2, semaphorin interactions, regulation
  by NPAS4. The story says CDK5 *helps* or *is one of the hands*, never that it is the cause.
- **Tangles.** CDK5 is one of several kinases that tag tau, and the panel says so. The filament is the core solved from
  a patient's brain in 2017 (5O3L), swept along its true twist; the ribs on it are its rungs, every second one drawn.
- **Sizes.** Within a scene everything has one scale, except: rows of thin branches are never thinner than about a pixel, lamps
  are far larger than a protein, and in the brain and the cell a lamp stands for very many switches.
