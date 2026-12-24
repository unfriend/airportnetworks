# One ordinary morning

A breakfast before sunrise, and what it hands you: smoke, caffeine, a lemon's smell, a flat molecule from burnt toast. The story follows that molecule into a cell and to a gene, ties nearly ten thousand
substances together by the genes they touch, hangs every protein on one spider's web to see which touches shake it, and looks at Europe from above. A remake of `packages/exposome` (*Invisible threads*), with
its own script and every picture new; the first story stays as it is.

Made by the app's authors after: Salvo Danilo Lombardo, Christiane V. R. Hütter, Miriam M. Unterlass and Jörg Menche, *A network-based map of the chemical exposome connects molecular interactions to public
health*, Nature Communications 17, 5754 (2026), doi 10.1038/s41467-026-72402-y. British English only; no patient data; no health advice.

- `src/SPEC.md`: the design: the script's thread, the sets, their params, the places where two chapters meet, the colours, the budgets, the data and its terms.
- `src/README.md`: the files, how to build and look.
- Data: the authors' deposit (Zenodo, doi 10.5281/zenodo.18793297, CC BY 4.0), as the first story derived it, one copy packed anew by `src/data/gen.mjs` into `data/*.bin`; the substances' own structures from
  PubChem, folded with RDKit (`src/data/mols.py`); where each gene lies from UCSC's refGene (hg38). Its record: `docs/data-and-permissions.md` (exposome).

Build: `node packages/exposome3d/src/weave.mjs && node packages/exposome3d/src/build.mjs && node tools/packages/scan.mjs`, then `node tools/packages/check.mjs packages/exposome3d --load`.
