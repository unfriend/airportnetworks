# The living body: its sources

*One scan, one system* told again: a person drawn in points of light, each one an atom that decays; the sugar that carried it
there; the scanner; the organs; 658 scans; and the network they form. The first story (`packages/pet`) stays as it is; this
one takes its numbers (`PET_DATA`, `packages/pet/src/sets/data.js`) as they are.

Built from this folder by `node packages/pet3d/src/build.mjs`, then `node tools/packages/scan.mjs`. The author's guide is
`tools/packages/AUTHORING.md`.

| File | What it is |
| --- | --- |
| `timeline.json`, `text.json`, `say.json` | the chapters, every timed change, the words, and how the voice says a few of them |
| `engine/e2_scene.js` | the light of a frame (`lookFrame`) and `SIGHT`: every part drawn once, unseen, at the load, so that no scene stalls a headset at its first frame; the page's card (`PAGECARD`) |
| `engine/e3_story.js`, `e4_explore.js`, `e7_app.js` | the text; explore mode (scenes, any organ, any comparison of networks); this story's lines in the engine's frame and load |
| `sets/look.js` (`LK`) | how everything is drawn: baked light in the corners of a mesh, one key light, haze, molecules, balls, threads, soft lights (`glows`), rays (`beams`); the `data/*.bin` reader |
| `sets/lens.js` | the page's lens: depth of field and a soft glow (never in a headset) |
| `sets/body.js` | the person: points of light, glass skin, solid organs that step apart, vessels, the needle and how far the sugar has come; `BODY` lends its skin and its points to the scanner, and its glass outlines of single organs (`BODY.ghost`) to the networks |
| `sets/blood.js`, `door.js`, `flash.js` | a small vessel; a cell's skin with its doors and the enzyme; one molecule of the tracer and what its atom does |
| `sets/scan.js` | the scanner, cut open (`data/scan*.bin`), its crystals drawn as one grid; every pair of rays begins at one of the points of light and ends on two crystals, which blink |
| `sets/crowd.js` | 658 small people, each a picture from twelve sides made at the start from the same points, an organ a layer; with one organ alone the whole figure takes that organ's colour, deep blue to white |
| `sets/web.js` | one or two figures, their organs in a ring, and the links of the published networks; an organ that is not in a network stays as an outline |
| `models/*.py` | what makes `data/*.bin` (below) |
| `test-data.mjs` | the numbers the story says, counted again |
| `minis.js` | its miniature |

## The models

`kit.py` holds the tools (fields, surfaces, simplifying, baked light, the file format). Each maker writes a light file for
headsets and phones and, with `--hi` (`mols.py`: `--fine`), a finer one that only computers load (`LK.hi()`).

| Maker | Makes | From |
| --- | --- | --- |
| `body.py` (with `hra.py`, `vol.py`, `flow.py`) | `body*.bin` (organs, skin, vessels), `light*.bin` (the points), `fig*.bin` (the same person, lighter) | `~/petraw/hra`: the Human Reference Atlas' united male, v1.10 (HuBMAP, CC BY 4.0, https://cdn.humanatlas.io/digital-objects/ref-organ/united-male/v1.10/assets/3d-vh-m-united.glb); the brain's surface: FreeSurfer's fsaverage |
| `scanner.py` | `scan*.bin` (the housing, the detector blocks with their boards, fins, cables and pipes, the couch) | our own drawing, after how such machines are built, no maker's plans; the mattress is pressed in by `fig_hi.bin`, so it runs after `body.py` |
| `mols.py` | `mols*.bin` | `~/petraw/pdb`: fetched from the Protein Data Bank and OPM when missing |

They need Python with numpy, scipy, scikit-image, gemmi, embreex, meshoptimizer and fast-simplification. The raw files stay
outside the repository.

## What is ours, and why it is still right

- **No patient.** The person, the tumour and the crowd are made up. The points of light are drawn from typical uptakes of each
  organ (the first story's illustrative values), more of them where there is more sugar; the brain's bark, the heart's wall, the
  kidneys' rim and the bladder are brighter, as in any FDG scan.
- **The crowd is a stand-in** (`PET_DATA.synth`): values drawn so that the organs go together as in the published network.
  The panel says so. Its correlations are not the paper's partial correlations, and no number of it is shown.
- **The networks** are looked up, never worked out here. A link is a partial correlation that holds with all the other organs
  taken into account. The story says *go together*, never that one organ acts on another; groups, never single people.
- **The vessels** run along the cheapest ways from the heart to every part of the body, thicker where they feed more; the great
  ones follow the atlas' own. When the sugar arrives where is ours; that it is everywhere in about a minute is not.
- **The door.** GLUT1 as it stands open to the cell (4PYP); how each of its halves turns when it opens to the blood was measured
  on GLUT3 in that state (4ZWC). The sugars are drawn 1.7 times too large. Hexokinase 2 (2NZT) is drawn close to the skin; in a
  cell it is mostly at the mitochondria.
- **The lamp.** FDG atom by atom (ligand G2F). Fluorine-18 has nine protons and nine neutrons; fluorine-19, with ten, is stable.
  The nucleus is drawn some ten thousand times too large and the positron's way far too short; in tissue it goes about a millimetre.
- **The scanner** follows no single maker's design; it has the measures of the longest ones built (a bore of 76 cm, 1.94 m of crystals), which see a whole body at
  once. Most scanners, and those of the study, see a part of it at a time and move the couch. More than 100 million decays a second: 250 to
  300 MBq given, an hour of decay and some of it passed.
- **The aim** in the last chapter is an aim. The paper does not test whether one scan can tell how a single person is.

## Who made it

Barbara Katharina Geist and colleagues, *Med* 6, 100881 (2025), https://doi.org/10.1016/j.medj.2025.100881: the study and its networks.
The Human Reference Atlas (HuBMAP), CC BY 4.0: the anatomy, posed and simplified here. FreeSurfer: the brain. The Protein Data Bank:
4PYP, 4ZWC, 2NZT, 2ZXE, 1J4N, 1U8F, 1ZAH, 1T5A, 1AO6, 1UBQ and the ligands BGC and G2F. The app's authors: the rest.
