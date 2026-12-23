# All the way in 3 (a story package, on the Experiments set)

One unbroken fall from the whole Earth to the double helix, in twelve chapters and four minutes: the evening Earth, the
Danube, Vienna, the Prater and one person on a blanket, through the skin to the liver, its lobules, its cells, one cell, the
nucleus, the thread and the first letters of the albumin gene. One number falls steadily (Z, the power of ten of the view's
width in metres, 7.3 to -8.4); a ruler and a ladder of sizes say how small one has become. Then explore mode: the same way,
at one's own pace. It is the story of *All the way in* (`packages/dive/`, which stays as it is), with the same words and the
same recording, every model and picture made anew for a headset at the quality of a museum piece.

- **Made by**: the app's authors, December 2026 (plan row A3; the plan: `docs/history/all-the-way-in-3/`).
- **Voice**: a synthetic voice (Kokoro, af_heart); `audio/narration.mp3` is a copy of `packages/dive/audio/narration.mp3`, byte for byte.
- **Made for** the Quest 3 at 90 pictures a second, never under 72; laptops get finer edges and a soft glow on top.

## What is real, what is ours

- **Real**: the land, the sea, one day's great cloud systems and the city lights; the Danube's course; the heights (away from Vienna drawn
  twice as high); the outlines of Vienna's blocks, streets and waters, simplified and moved a little near the park; the wheel's
  size; the places of the organs and the thickness of the layers, as typical values; the sizes of lobules, cells and what is in
  them; the double helix, the spool and the enzyme that reads the gene, from measured structures; the gene's first letters.
- **Ours**: the small clouds over Central Europe, houses, roofs and windows, the trees, the people (made-up figures, nobody's likeness), the round opening in the belly,
  all colours from the liver on, the drawing of the lobules and the cell, how the chromosomes and the thread lie.
- Every number on the panel comes from `src/sets/facts.js` (its source beside it).

## Sources and credits

Every source with its terms and the words its credit needs stands in the scene's notes: `src/notes/S1.md` (Earth, land,
river, clouds), `S2.md` (the city), `S3.md` (the park), `S5.md` (person and organs), `S6.md` (lobules and cells), `S7.md` (the cell), `S8.md` (the
nucleus), `S9.md` (thread and helix). In short:

- NASA: Blue Marble Next Generation, Black Marble 2016, VIIRS clouds of 22 September 2024; NOAA: ETOPO 2022; JAXA and NASA: AMSR2
  sea ice; Natural Earth; most of it by way of *The living network* (`packages/airports3d/`).
- Sentinel-2 cloudless, https://s2maps.eu, by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0; changed.
- basemap.at, CC BY 4.0; Stadt Wien, data.wien.gv.at, CC BY 4.0; both changed.
- Heights: Terrain Tiles (SRTM, GMTED, ETOPO1, EU-DEM and others; the full list in `S1.md`).
- Protein Data Bank: 1BNA, 1KX5, 5FLM; Ensembl 116 (GRCh38), the start of the gene ALB.
- The way light, cut faces and soft edges are worked out follows an open project under the MIT licence: `LICENSE-cloud-forest.txt`.

## Building and trying

```
node packages/dive3/src/build.mjs && node tools/packages/scan.mjs     # after every change in src/
node packages/dive3/src/test-dive3.mjs                                # the story's own test (test-look, test-lens, test-places beside it)
node packages/dive3/src/shot.mjs "z=-4.6|z=-4.6&sur|z=-4.6&sur&ar" <name> --out <folder>    # pictures: page, around you, AR
node packages/dive3/src/film.mjs                                      # pictures one after the other: flicker, jumps, strange motion
```

`src/SPEC.md` is the contract every scene keeps (the sizes, the light, the hand-overs, the budgets); `src/notes/S<n>.md` says how each scene
is made. `main.js`, `data/*.bin` and `src/program.json` are written by the tools, never by hand. Addresses: `#dive3&t=120` (story
seconds), `#dive3&explore&z=-4.6`.

## Untested

What only a person in the headset can judge: comfort, stereo, the edges of the cuts in both eyes, a real VR session, the sound.
