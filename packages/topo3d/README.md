# The living tissue (a story package, Experiments)

A piece of liver, cut into slices, stained, its cells found; then the slice becomes a land. Every point of the ground is as
high as it is far from its nearest cell, and water rises in it: the lakes are the pieces the cells make at that distance,
the islands the gaps they stand around. What the water passes on its way up is the tissue's shape at every scale at once,
and from 123 livers that shape tells cirrhosis from healthy tissue. The remake of *The shape of tissue* (`packages/topo/`,
which stays as it is): the same numbers, everything drawn anew. Ten chapters (5:33, a synthetic voice), then explore mode:
raise the water yourself, pick one of the 123 slides or any cell of a new slide.

- **Made by**: Simon Schindler, André Rendeiro and Jörg Menche (topocyte and every number); the app's authors (the drawing).
- **Data**, all taken from `packages/topo/src/sets/data.js` at build time (its README has the source, licence and permissions;
  nothing is copied by hand, nothing scientific is computed in the app). The liver slides are the GTEx project's; their cells
  were found and labelled by HistoPLUS, not by a pathologist. Slides are numbered, never named; no sample or donor numbers,
  no donor details, and none of the slides' own pictures.
- **The land is exact**: water at a height covers exactly the circles of that radius round the cells, so its lakes and islands
  are topocyte's own. `src/test-data.mjs` holds each pass and each island of the drawn land against topocyte's stored numbers
  (within 0.006 µm) and the ground against the nearest cell.
- **What is drawn by hand**: the liver itself. The block, its plates of cells, its fibres, its blood channels and the stained
  picture are painted by `src/models/` round the found cells' real places, after textbook liver histology; the rock and
  its beds, the evening and the colours of the lakes mean nothing. The water's colour only tells one lake from another.
- **Two rulers**: the land's heights are true to its width. When the lives are read (threads and golden islands) and for the
  tops, height is on the study's logarithmic ruler, 1.5 to 60 µm.
- **A top** is as wide at each height as its slide has islands there (each to its own largest); red and blue are the diagnosis. The
  other 122 slides on the wall behind the first one are drawn, not the study's pictures.
- **The computer's answers** are the study's, for each slide by a classifier that had not seen it (five-fold). The new slide's
  scores are the study's too, from the cells within 50 µm (or 100 µm) of each cell.

Its sources are `src/` (`src/README.md` says what each file is for).
