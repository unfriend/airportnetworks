# Licences and credits

Networks is made of the project's own code, the project's own words, sounds and pictures, data from other people's
work, and a few parts written by others. Each keeps its own terms, as below. The full record, story by story, is
[docs/data-and-permissions.md](docs/data-and-permissions.md).

## The project's code: MIT

Everything written for this project is under the MIT licence in [LICENSE](LICENSE) (Copyright (c) 2026 Martin
Chiettini): the app (`index.html`, the scripts beside it, `stories/`, `packages/`), its tools (`tools/`), the relay
(`relay/`) and the files built from them. Not covered: the data in those files (below) and the third-party parts
(below).

## Words, narrations, documentation and icons: CC BY 4.0

The stories' words (their narration scripts, captions and panels, in English and, for the pass story, German), the
narrations in `packages/<key>/audio/` (the airports story's recorded by Martin Chiettini, `narration.mp3`, and the others'
synthetic, also `narration.mp3`; the pass story's German `narration-de.mp3`), the documentation (`docs/`, the READMEs, `HANDOVER.md`) and
the app's icons (`icons/`) are under the Creative Commons Attribution 4.0 International licence
(https://creativecommons.org/licenses/by/4.0/). Credit them as "Networks, by Martin Chiettini".

## Data: its sources' own terms

The data in the stories is not relicensed by this project. Each keeps its source's terms:

| Data | Where | Terms |
| --- | --- | --- |
| OpenFlights airports and routes (2014) | `packages/airports/src/sets/model.js` (built into `packages/airports/main.js`); reused in `packages/lbi/main.js` and `packages/pass/main.js` | Open Database License (ODbL): credit OpenFlights; the routes as used here are offered under the ODbL too |
| Natural Earth coastlines | `packages/airports/src/sets/model.js`, `packages/pass/main.js` | public domain |
| Geist et al., Med 2025 (the PET story) | `packages/pet/src/`, `packages/pet/main.js` | CC BY 4.0: credit the authors |
| Buljan, Bago-Horvath, Rendeiro, bioRxiv 2025 (the microanatomy story) | `packages/micro/src/`, `packages/micro/main.js` | CC BY-NC: credit the authors; no commercial use |
| HistoPLUS cells on GTEx slides (the tissue topology story) | `packages/topo/src/`, `packages/topo/main.js` | CC BY 4.0: credit the authors |
| Lombardo, Hütter, Unterlass, Menche, Nat Commun 2026 (the exposome story): their Zenodo deposit (record 18793297, concept doi 10.5281/zenodo.10829456) | `packages/exposome/src/sets/data.js`, `packages/exposome/data/`, `packages/exposome/main.js` | the deposit CC BY 4.0 (its code MIT, github.com/menchelab/Exposome): credit the authors. It is built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network's list, the European Environment Agency's industrial reporting (E-PRTR) and the Global Burden of Disease study (IHME), each under its own terms (DisGeNET's and IHME's non-commercial terms still to be checked: docs/data-and-permissions.md). Only derived numbers are in the repository |
| The interactome of Menche et al., Science 2015 (Data S1), the Human Protein Atlas's subcellular locations, NCBI Gene, UniProt (membrane sides) and the Complex Portal (the *Back into the cell* story, from v205) | `packages/ppicell/src/sets/`, `packages/ppicell/main.js` | the interactome: shown with the authors' permission (a published paper's supplement); the Atlas: CC BY-SA as far as we know, **to be confirmed**; NCBI Gene: public domain; UniProt: CC BY 4.0; the Complex Portal: **terms to be confirmed** (docs/data-and-permissions.md). Only derived numbers are in the repository |
| Predicted protein structures from the AlphaFold Protein Structure Database (AlphaFold v6; Jumper et al., Nature 2021; Varadi et al., Nucleic Acids Res 2024), and three structures from the Protein Data Bank (1H4L, 3OL2, 5O3L), as balls of their residues in the CDK5 story (from 30 November 2026) | `packages/cdk5/src/sets/balls.js`, `packages/cdk5/main.js` | AlphaFold DB: CC BY 4.0, credit DeepMind and EMBL-EBI (the papers above; credited in the story's About pane); predicted, and said so. PDB: CC0. Only derived balls are in the repository, never the downloaded files |
| Protein locations and interactions (the proteins and cell map stories, the pass story's cell) | `packages/proteins/src/sets/model.js`, `packages/spatial/src/sets/model.js`, `packages/pass/main.js` | curated by hand from the literature, the Human Protein Atlas and UniProt; see their terms |
| The authors' own data, figures and posters (the muscle, endotype, PET, microanatomy, ovary, qubits, mutation, tissue topology and soil stories and the tour); the CDK5 story's data from the Menche lab's CDK5_data repository (public on GitHub; no licence stated in that repository); Gene Ontology release files (CC BY 4.0) for its process names | `packages/<key>/src/`, `packages/<key>/main.js` | no licence: shown with the authors' permission, not for reuse; ask the authors |

The authors' source files are not in the repository, only numbers derived from them.

## Parts written by others: their own licences

Every vendored file, its version, source, licence and hash: `tools/vendor/manifest.json` (`tools/vendor/README.md`).

| Part | Where | Licence |
| --- | --- | --- |
| three.js r187 | `three.min.js`, `three-r187.min.js` (since v370; its `@license` line at the top) | MIT, [three.LICENSE.txt](three.LICENSE.txt) |
| three.js r128 | `three-r128.min.js` (developer mode only, until it goes) | MIT, [three.LICENSE.txt](three.LICENSE.txt) |
| three.js r128's loaders and exporter, r133's KTX2 loader | `tools/studio/vendor/`, pasted into `stories/studio.js` and its parts | MIT, as three.js |
| three.js r187's add-ons, with ktx-parse and zstddec (Zstandard) inside the KTX2 loader | `tools/studio/vendor-r187/`, pasted into `stories/studio-*187.js` | MIT (Zstandard: BSD); the texts in [tools/studio/vendor-r187/README.md](tools/studio/vendor-r187/README.md) |
| three.js r187 (ES modules, a bench experiment, not the app) | `bench/exp/multiview/three-r187/` | MIT, [its LICENSE.txt](bench/exp/multiview/three-r187/LICENSE.txt) |
| PeerJS 1.5.5 | `peerjs.min.js` | MIT, [PEERJS-LICENSE.txt](PEERJS-LICENSE.txt) |
| meshoptimizer 1.3.0 (its simplifier) | `tools/studio/vendor/`, pasted into `stories/studio-convert*.js` | MIT |
| fflate 0.6.9 | `tools/studio/vendor/`, pasted into `stories/studio.js` and its parts | MIT |
| Basis Universal (KTX2 encoder and transcoder) | `basis/` | Apache License 2.0, [basis/LICENSE.txt](basis/LICENSE.txt) |
| The B612 font (regular, bold, italic), by the B612 Project Authors | `fonts/` (served with the app since v213, copied unchanged) | SIL Open Font License 1.1, [fonts/OFL.txt](fonts/OFL.txt) |
| Kokoro-82M v1.0 (hexgrad), voice `af_heart` | made the English synthetic narrations (not shipped) | Apache License 2.0; the recordings it made are the project's (CC BY 4.0, above) |
| Piper's German voice Thorsten (`de_DE-thorsten-high`) | made the pass story's German narration (not shipped) | its data CC0 (Thorsten-Voice); fine-tuned from Piper's English lessac voice, whose data is under a research licence: see docs/data-and-permissions.md |
| EndotypY | used offline to make the endotype story's data (not shipped) | MIT |
| esbuild 0.25.12 | bundles three.js r187 and its add-ons (`tools/vendor/three.mjs`; not shipped, not in the repository) | MIT |
| graphology, graphology-metrics, graphology-shortest-path, graphology-components; mathjs; ml-matrix | fetched pinned by the tests' cross-checks (`tools/vendor/cross.mjs`; not shipped, not in the repository) | MIT; mathjs Apache License 2.0 |
| topocyte | run offline to make the tissue topology story's numbers (not shipped) | GPL-3.0 |
