# One thread (a story package, on the Experiments set)

One continuous zoom, and one lit thread followed all the way: the whole Earth's friendship network, people in one city
(Vienna), one person, the liver, a liver lobule and its plates of cells, one liver cell with its protein-protein
interaction network, a mitochondrion and ATP synthase; back out across the cell to the nucleus, its chromosome
territories, chromatin and one gene, ATP5F1A (the alpha chain of ATP synthase); the way its message and protein go back
into the machine; then all the way out to the Earth. Each stop shows its own network with the thread's node lit. In
development: the builders' contract is `src/SPEC.md`.

- Made by: the app's authors (1 December 2026, for the owner).
- What is measured and what is drawn: protein contacts are measured (the interactome below); the machine's subunit
  contacts are the tour's curated model (`packages/lbi/src/sets/atp.js`); friendships, city ties, vessels, cell
  neighbours, the liver's lobules and chromatin's loops are drawn for illustration, and the panel says so.
- Numbers: `src/sets/facts.js`, each with its source (placeholders until checked: marked `unchecked`); counts of data
  are computed at load.
- Reused, pasted at build time and unchanged (`src/build.mjs`): the tour's friendship globe, body, ATP synthase and DNA
  sets (`packages/lbi/src/sets/`), the microanatomy story's 3D organs (`packages/micro/src/sets/organs.js`) and Back
  into the cell's cell and data (`packages/ppicell/src/sets/`).
- Data and permissions: the interactome of J. Menche et al., Uncovering disease-disease relationships through the
  incomplete interactome, Science 347, 1257601 (2015), used with Jörg Menche's permission (as Back into the cell uses
  it); the Human Protein Atlas's subcellular locations (proteinatlas.org; CC BY-SA as far as we know, to confirm); NCBI
  Gene (public domain); UniProt (CC BY 4.0) and the Complex Portal (terms to confirm before the story moves to `main`),
  as carried by Back into the cell's data. No patient or variant data. ATP5F1A's exons from public genome annotation
  (GRCh38), to be credited where the checked table names its source.
