# Why a leaf is green

A film of a little over a minute: from one cell of a leaf down to the protein that catches the light, and back out. Sunlight
is a meal of all colours; the leaf eats the red and the blue, and green is what it leaves on its plate.

- **Made by**: Claude (Anthropic), as a trial of the author's guide (`tools/packages/AUTHORING.md`). No scientist has read it yet.
- **Data**: the protein is Protein Data Bank entry 1RWT, spinach light-harvesting complex II (Liu et al., Nature 428:287,
  2004), chains C, E and H; its 42 chlorophylls (24 a, 18 b) and 12 carotenoids are counted from the file. The cell, the
  chloroplasts and the piles of thylakoids are made from formulas, with sizes from textbooks and Mustárdy and Garab, Trends
  Plant Sci 8:117, 2003. Every number with its source: `src/sets/data.js`; every shape and process: `src/BRIEF.md`.
- **Permission**: none needed: the Protein Data Bank's files are in the public domain (CC0 1.0), all else is our own.
- **Illustrative**: light drawn as balls and lines, and its pace; the colours; the upper disc left out; every protein of the
  membrane drawn as this one; which chlorophyll takes which light, and the path the energy takes. The panel's small print says so.
- **Not tried yet**: untested in a headset (comfort, sizes, reading the panel, frame rate). The voice is synthetic and, like
  the sounds, unheard.

Its sources are `src/` (`src/README.md` says what each file is for). Made with `node tools/packages/new.mjs` from the
film template (`tools/packages/template-film/`).
