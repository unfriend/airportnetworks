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
| OpenFlights airports and routes (2014) | `packages/airports/src/sets/model.js` (built into `packages/airports/main.js`); reused in `packages/lbi/main.js`, `packages/pass/main.js`, `packages/airports3d/` and `packages/infection/` (`data/globe.bin`, `src/sets/`) | Open Database License (ODbL): credit OpenFlights; the routes as used here are offered under the ODbL too |
| Natural Earth coastlines | `packages/airports/src/sets/model.js`, `packages/pass/main.js` | public domain |
| Geist et al., Med 2025 (the PET story) | `packages/pet/src/`, `packages/pet/main.js` | CC BY 4.0: credit the authors |
| Buljan, Bago-Horvath, Rendeiro, bioRxiv 2025 (the microanatomy story) | `packages/micro/src/`, `packages/micro/main.js` | CC BY-NC: credit the authors; no commercial use |
| HistoPLUS cells on GTEx slides (the tissue topology story) | `packages/topo/src/`, `packages/topo/main.js` | CC BY 4.0: credit the authors |
| Lombardo, Hütter, Unterlass, Menche, Nat Commun 2026 (the exposome story): their Zenodo deposit (record 18793297, concept doi 10.5281/zenodo.10829456) | `packages/exposome/src/sets/data.js`, `packages/exposome/data/`, `packages/exposome/main.js` | the deposit CC BY 4.0 (its code MIT, github.com/menchelab/Exposome): credit the authors. It is built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network's list, the European Environment Agency's industrial reporting (E-PRTR) and the Global Burden of Disease study (IHME), each under its own terms (DisGeNET's and IHME's non-commercial terms still to be checked: docs/data-and-permissions.md). Only derived numbers are in the repository |
| The interactome of Menche et al., Science 2015 (Data S1), the Human Protein Atlas's subcellular locations, NCBI Gene, UniProt (membrane sides) and the Complex Portal (the *Back into the cell* story, from v205) | `packages/ppicell/src/sets/`, `packages/ppicell/main.js` | the interactome: shown with the authors' permission (a published paper's supplement); the Atlas: CC BY 4.0 (its licence page, read on 26 December 2026): cite the primary paper and proteinatlas.org; NCBI Gene: public domain; UniProt: CC BY 4.0; the Complex Portal: **terms to be confirmed** (docs/data-and-permissions.md). Only derived numbers are in the repository |
| Predicted protein structures from the AlphaFold Protein Structure Database (AlphaFold v6; Jumper et al., Nature 2021; Varadi et al., Nucleic Acids Res 2024), and three structures from the Protein Data Bank (1H4L, 3OL2, 5O3L), as balls of their residues in the CDK5 story (from 30 November 2026) | `packages/cdk5/src/sets/balls.js`, `packages/cdk5/main.js` | AlphaFold DB: CC BY 4.0, credit DeepMind and EMBL-EBI (the papers above; credited in the story's About pane); predicted, and said so. PDB: CC0. Only derived balls are in the repository, never the downloaded files |
| Protein locations and interactions (the proteins and cell map stories, the pass story's cell) | `packages/proteins/src/sets/model.js`, `packages/spatial/src/sets/model.js`, `packages/pass/main.js` | curated by hand from the literature, the Human Protein Atlas and UniProt; see their terms |
| The authors' own data, figures and posters (the muscle, endotype, PET, microanatomy, ovary, qubits, mutation, tissue topology and soil stories and the tour); the CDK5 story's data from the Menche lab's CDK5_data repository (public on GitHub; no licence stated in that repository); Gene Ontology release files (CC BY 4.0) for its process names | `packages/<key>/src/`, `packages/<key>/main.js` | no licence: shown with the authors' permission, not for reuse; ask the authors |
| The remakes reuse their first story's data: *The living cell* (the rows above for Menche et al., the Human Protein Atlas, NCBI Gene, UniProt, the Complex Portal), *The living tissue* (HistoPLUS on GTEx; topocyte's numbers), *The living muscle*, *Down to the roots*, *The coldest map*, *The living neuron*, *One wrong letter* (the authors' own data, below), *Faster than the shark* (OpenFlights, below), *The living body* (Geist et al., above) and *The living city* (Buljan et al., above), *The living ovary* (the ovary poster, the authors' own data, below), *One ordinary morning* (the exposome deposit, above, with its open question about DisGeNET's and IHME's terms), *The one that got away* (the soil field trial, the authors' own data, below: `soil`'s two data files as they are); *The future, remade* uses the Menche interactome | `packages/{ppicell3d,topo3d,muscle,endo3d,qubits3d,future,cdk5live,pet3d,micro3d,mutation3d,pass3d,ovary3d,exposome3d,soil3d}/` | as those rows say |
| BodyParts3D 4.0, (c) The Database Center for Life Science: shapes of bones, muscles, organs, skin and vessels | `packages/future/` (scales, body), `packages/muscle/` (arm, spinal cord slice, heart arteries), `packages/infection/` (the inside of the head) | CC BY 4.0 |
| Human Reference Atlas (HuBMAP): united male v1.10 (*The living body*); 3D Reference Organ for Lung, Male, v1.4 (Browne, Schlehlein): shape; 3D spinal cord, male, v1.1 (Browne, Schlehlein): outline | `packages/pet3d/`, `packages/future/` (lung), `packages/muscle/` (cord) | CC BY 4.0 |
| Rodero et al., PLOS Computational Biology 2021, healthy four-chamber heart meshes (Zenodo 4590294), one heart: shape and fibre directions | `packages/muscle/` | CC BY 4.0 |
| OpenOrganelle, HHMI Janelia: `jrc_hela-2` (Xu et al. 2021; Heinrich et al., Nature 599, 2021): a HeLa cell and a mitochondrion, shapes; `jrc_mus-skel-muscle-1` (doi 10.25378/janelia.32038068): a fibre's cut end, outlines and picture | `packages/future/` (hela), `packages/muscle/` (muscle) | CC BY 4.0 |
| AlphaFold Protein Structure Database (v6; Jumper et al., Nature 2021): predicted protein shapes | `packages/future/` | CC BY 4.0 |
| UniProt: protein lengths; peroxisomal disorder genes | `packages/future/` | CC BY 4.0 |
| Guthrie et al., AutoCore, Science Advances 9, eadg6375 (2023), table S4: 173 genes of inborn errors of immunity, their clinical category and molecular cluster, and counts | `packages/future/` (`src/sets/data.js`, `data/net.bin`, `data/loom.bin`) | **CC BY-NC 4.0: no commercial use** |
| Protein Data Bank: molecular structures (entries listed in each story's notes or README) | `packages/{future,muscle,ppicell3d,endo3d,cdk5live,pet3d,mutation3d,pass3d,exposome3d,infection,soil3d,greenleaf,starter-film,dive3}/` | CC0 |
| Suman Samantray, a computed sheet of real fats (a cell membrane): Zenodo 8331752 | `packages/exposome3d/` (`data/entry_skin.bin`) | **CC BY 4.0: credit the author** (named in the story's text and card) |
| IntAct (Del Toro et al., Nucleic Acids Res 50, 2022): which human proteins the flu's proteins touch; the interactome of Menche et al., Science 2015 | `packages/infection/` (`src/models/flu-partners.json`, `data/`) | CC BY 4.0: credit the authors |
| MakeHuman community assets: figures, clothes, a hand | `packages/future/`, `packages/muscle/`, `packages/infection/` (the people in the arrivals hall) | CC0 |
| OPM (Lomize et al., Nucleic Acids Res 40, 2012): where proteins sit in a membrane | `packages/{ppicell3d,future,endo3d,cdk5live,pet3d}/`; `packages/exposome3d/` (only how far three proteins are turned) | **TO FILL** |
| UCSC Genome Browser, hg38 `cytoBand`: chromosome bands; Ensembl: gene places | `packages/future/` | UCSC: stated as public; Ensembl: **TO FILL** |
| NASA Blue Marble Next Generation, Black Marble 2016, VIIRS clouds, AMSR2 sea ice (JAXA, NASA LANCE), all through NASA GIBS; NOAA CoastWatch currents: maps | `packages/future/` (`data/planet/`), `packages/pass3d/` (`data/col*`, `dat*`, `sky*`), `packages/exposome3d/` (`data/europe.bin`), `packages/infection/` (`data/planet/`), `packages/airports3d/` (`data/`), `packages/dive3/` (`data/`) | free to use; credit NASA, JAXA, NOAA |
| NOAA NCEI ETOPO 2022 and Natural Earth: relief, coasts, lakes, towns | `packages/future/`, `packages/pass3d/` (ETOPO), `packages/exposome3d/`, `packages/infection/`, `packages/airports3d/`, `packages/dive3/` | public domain |
| Sentinel-2 cloudless 2016, https://s2maps.eu, by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016); basemap.at; Stadt Wien, data.wien.gv.at; all changed by us | `packages/dive3/` | CC BY 4.0: credit them in these words |
| Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others); Ensembl 116 (the start of the gene ALB) | `packages/dive3/` | each its own terms (`packages/dive3/src/notes/S1.md`); Ensembl: public |
| Natural Earth; the albumin gene's first letters and exons from Ensembl 116 | `packages/dive/`, `packages/dive2/` | public domain; Ensembl: public |
| PubChem: structures of substances | `packages/exposome3d/` | **TO FILL** |
| Poly Haven and ambientCG: pictures and shapes | `packages/exposome3d/` | CC0 |
| *Inside us* takes from most rows of this table, and from fsaverage (FreeSurfer's licence) and the MNI ICBM152 average (their texts: `packages/inside/licences/`) | `packages/inside/` | source by source, with its terms: `packages/inside/NOTICE.txt` |
| OpenFlights (through the airports story): cities, airports, routes | `packages/future/` (cities), `packages/pass3d/` (`data/net.bin`: airports and 18,858 routes) | ODbL, as above |
| Wikipedia: 36 cable systems and 174 landing towns, typed in; facts about the stomach wall's layers | `packages/future/` | facts only, no text copied (Wikipedia's text is CC BY-SA) |
| Apple Macintosh 128K schematics (bitsavers.org): 83 parts and 146 links | `packages/future/` | facts only; the drawings state no licence and are not here |
| Numbers, findings and descriptions from papers the stories cite on screen or in their notes | `packages/future/` (`src/text.json` credits, `src/notes/`); `packages/muscle/` (Slater 2017, Piasecki 2016, Trojaborg 1976, Buphamalai 2021); `packages/endo3d/` (Slater 2017); `packages/qubits3d/` (Krinner et al. 2019, Barends et al. 2013: the refrigerator and chip follow them) | cited; licences **TO FILL** |
| Facts from Gerlotto et al. 2006, Brockmann and Helbing 2013, Prior, Hood and Hartley 2020 | `packages/pass3d/` | cited; licences **TO FILL** |
| H01, human temporal cortex, release `proofread_104` (Shapson-Coe et al., Science 2024): nerve cells, shapes | `packages/cdk5live/` | CC BY 4.0 |
| FreeSurfer's fsaverage (Fischl et al. 1999, from TemplateFlow) and the MNI ICBM152 2009 average (Fonov et al.): brain surfaces | `packages/cdk5live/`, `packages/pet3d/` (FreeSurfer) | **TO FILL** |
| Reactome, Gene Ontology and Disease Ontology (through the CDK5 story's data): pathways, process and disease names | `packages/cdk5live/` | Gene Ontology CC BY 4.0; Reactome and Disease Ontology: **TO FILL** |
| Papers behind numbers and pictures: Patrick et al. 1999, Lee et al. 2000, Pao et al. 2023 (CDK5); Jónsson et al., Nature 2017, Bębenek and Ziuzia-Graczyk 2018, GRCh38 thread lengths (mutation) | `packages/cdk5live/`, `packages/mutation3d/` | cited; licences **TO FILL** |
| Two recordings of cats from freesound.org: "Cat Meows 7x" by Kinoton (584895) and "cat meowing D100 AB.wav" by Archos (488750): eight single meows cut from them | `extras/cat/sounds.js` (`src/voice.py`) | CC0 |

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
| Piper's German voice Thorsten (`de_DE-thorsten-high`) | made the German narrations of the pass story and *Faster than the shark* (not shipped) | its data CC0 (Thorsten-Voice); fine-tuned from Piper's English lessac voice, whose data is under a research licence: see docs/data-and-permissions.md |
| EndotypY | used offline to make the endotype story's data (not shipped) | MIT |
| esbuild 0.25.12 | bundles three.js r187 and its add-ons (`tools/vendor/three.mjs`; not shipped, not in the repository) | MIT |
| graphology, graphology-metrics, graphology-shortest-path, graphology-components; mathjs; ml-matrix | fetched pinned by the tests' cross-checks (`tools/vendor/cross.mjs`; not shipped, not in the repository) | MIT; mathjs Apache License 2.0 |
| topocyte | run offline to make the tissue topology story's numbers (not shipped) | GPL-3.0 |
