# Down to the roots: its sources

The rules are `tools/packages/AUTHORING.md`; this says what is particular here.

| File | What it is |
| --- | --- |
| `sets/endo/data` | the story Disease endotypes' own data (`ENDO_DATA`, the authors' run), built in, never copied |
| `sets/core.js` | `ED`: that data unpacked, and everything the text quotes counted from it |
| `sets/look.js` | `LK`: the light, the materials, how a data file is read; a new surface goes through it. A set with `uHue` can fall quiet (`QUIET`): its colours go to slate and a room of it lights in a colour of its own |
| `sets/lens.js` | the page's soft focus, glow and dark corners; never in a headset |
| `sets/garden.js` | the soil (a grain a protein), the seeds, the roots, the tree, its forks; and `GARDEN_LEAVES`, the 393 leaves, used by the junction too, so the two scenes can change over while the leaves are in the air. The seeds' groups have a colour each (`tell`): a group that swallows another keeps its own |
| `sets/junction.js` | a nerve ending on a muscle fibre; the leaves come home (`TURN`: in which order) and light their place (`PLACE`) |
| `sets/gap.js` | the gap, a molecule at a time; one clock, `gap_go`, runs a whole message; `gap_hero` is the one receptor whose two messengers are seen to dock, `gap_drug` the medicine at the enzyme |
| `models/*.py` | what makes `../data/*.bin`; below |
| `timeline.json`, `text.json` | the story's times and words; after a change of a spoken line or a chapter's length the voice is made again |
| `test-data.mjs` | the story's own test: what is said and drawn against the data |

```
node packages/endo3d/src/build.mjs && node tools/packages/scan.mjs
node packages/endo3d/src/test-data.mjs
node tools/packages/check.mjs packages/endo3d --load      # two to three minutes alone on the machine
node tools/voice/narrate.mjs endo3d                       # tools/voice/README.md, "Setup (once)"
```

## What is the study's, and what is drawn

The endotypes are the authors'. The steps before them (the groups of seeds, the walk, the neighbourhoods, the tree) are re-run with
EndotypY's defaults on the same network. The tree on show is the study's own tree: two leaves part where their genes do, a bough's
length follows the height at which it parts, and the eleven forks are the ones the test accepts. While a fork is tested its two sides are lit in two tones; the one shown to fail is a fork inside endotype 9 of the authors' own tree. The colours of the seeds' groups are only colours. A grain lies near the seed whose
walk reaches it first; apart from that a grain's place says nothing. Where a leaf comes home follows its endotype's place, not the single gene.

The junction and the gap are illustrations after textbook sizes (Slater, 2017): boutons of a few micrometres, vesicles of about 50 nm with about
ten thousand messengers (half are drawn, the bubble being cut in half), a gap of about 50 nm (in the junction it is drawn two and a half times as wide, or it would not be seen), receptors at about ten thousand a square
micrometre. A vesicle that opens is a part of a ball on the wall's plane whose skin keeps its area.

## The molecules (gap.py)

Surfaces from the Protein Data Bank: the human muscle receptor at rest and open (10VS, 10VW), acetylcholinesterase with its collagen tail's anchor
(13CO), VAChT (9KKN), the proton pump (6WM2, its bacterial helpers left out), the SNARE bundle (3HD7, rat), agrin, LRP4 and MuSK (8S9P), Nav1.4
(6AGF). Drawn without a measured shape: the collagen tail, rapsyn's struts, the felt, the threads inside the nerve, the medicine's molecules.

## The models

Only needed to change a shape: the built files are in `../data/`. They are made with the shared kit; its
Python is one command (`tools/forms/README.md`, "Setup"). `py` is `node <the repository>/tools/forms/python.mjs`:

```
py models/garden.py <data.json> ../data/garden.bin      # half a minute; data.json is ENDO_DATA unpacked
py models/junction.py <data.json> ../data/junction.bin  # two minutes
py models/gap.py ../data/gap.bin                        # the first run fetches the entries from the PDB
```
