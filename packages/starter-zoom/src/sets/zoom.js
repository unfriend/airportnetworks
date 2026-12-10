// The zoom template's set: one zoom across scales on the shared parts (tools/engine/e2_scene.js's zoomSet; tools/engine/
// SPEC.md, "The zoom across scales (S4)"), from the Earth to a person, into an organ, a cell, the proteins in it and one of
// them. Each level is a set of its own (the globe parts', bodySet, cellSet, protSet: each S1 to S3's, with its options here; a
// set may be two levels, as protSet is the crowd and then one protein alone), with its
// size in metres (what it measures across), its unit (the metres of one of its set's units) and where it sits in the level
// before it: on a globe at a place ([lat, lon], its axes east, up and south), else at a point or an anchor of the level
// before (at), its own point set there (origin) and its turn. A level's canvas is the colour of its stuff, drawn round the
// view after it has grown past the view and until the next is whole (where no level is drawn: chain refuses a zoom without
// one there). The levels' windows (in, out, outXR: ZOOMK.TIER unsaid) say when each comes in and goes; the globe keeps
// longer than the others (its surface lies under the focus, away from a wearer's head). One value moves it all: zoom_z, the
// view's size (log10 of the metres across it), which the timeline ramps (at most half a decade a second at a ramp's peak:
// the build warns, ZOOMK.pace); every level's own params are the zoom's too (body_org, cell_prot, prot_kind, mol_look ...). Explore
// mode's Zoom tab drives zoom_z and the selection through XDEF (engine/e4_explore.js). Anchors: centre, focus and each
// level's as <level>.<anchor> (earth.vienna, body.liver, cell.nuc, prot.ubq, mol.hero ...)
// the globe's options (globeOptions: the airports story's look; its place the data's, where the body stands)
const GLOBE = globeOptions({ explore: [30, 10, 2.2, 0, 0], places: { [STARTER_ZOOM_DATA.place.key]: STARTER_ZOOM_DATA.place.at } });
const BODY = { organs: STARTER_ZOOM_DATA.organs, spot: [0, 0.25, 0.42], focusR: 0.22 };
const CELL = { proteins: STARTER_ZOOM_DATA.cell, per: 8, detail: 0.5 };
const PROT = { proteins: STARTER_ZOOM_DATA.proteins, crowd: STARTER_ZOOM_DATA.crowd, size: 1.2, heroR: 0.32 };
// (the protein alone: protSet's hero with no crowd, the data's first protein, at heroR in its set's units)
const MOL = { proteins: STARTER_ZOOM_DATA.proteins, crowd: false, heroR: 0.32 };
const ZOOM = {
  levels: [
    // the Earth: the globe's radius is 1 (GLOBE.r), so a unit is the Earth's radius
    { name: 'Earth', size: 1.2742e7, unit: 6.371e6, globe: true, canvas: '#3c5a3e', out: [1.8, 2.4],
      make: K => globeSet(K, GLOBE, 'earth'), prep: () => globePrep(GLOBE) },
    // a person standing at the place, a unit a metre, the feet on the ground
    { name: 'Body', size: 1.8, unit: 1, place: STARTER_ZOOM_DATA.place.at, origin: [0, -0.93, 0], focus: [0, 0, 0], canvas: '#7a3428',
      make: K => bodySet(K, BODY, 'body'), prep: ms => bodyPrep(BODY, ms) },
    // a cell of the organ the zoom goes into (the starter's a liver cell: 20 micrometres across, its radius a unit)
    { name: 'Cell', size: 2e-5, unit: 1e-5, at: STARTER_ZOOM_DATA.into, canvas: '#183a44',
      make: K => cellSet(K, CELL, 'cell') },
    // the proteins' crowd, a cube 55 nanometres a side (1.2 of its units), in the cell's cytosol; its own hero stays hidden
    // (prot_one 0: the next level is the one protein). In a headset it goes sooner than a level's usual (outXR: from 0.8 to
    // 1.6 times the view, not 1.25 to 2.5), so the crowd seen from inside and the one protein coming in, the starter's
    // heaviest moment, are not drawn together there (tools/packages/DRAWING.md, "The zoom across scales"; not measured on a
    // headset yet)
    { name: 'Proteins', size: 5.5e-8, unit: 5.5e-8 / 1.2, at: [0.55, 0.15, 0.35], outXR: [-0.1, 0.2],
      make: K => protSet(K, PROT, 'prot'), prep: ms => protPrep(PROT, ms) },
    // one protein at its true size in the crowd's middle; a unit is what its radius makes it, read off its file once the set
    // is made (heroR set units are its own radius); in explore mode it stays shown (protSet's own explore hides a hero). Its
    // size is the view's at this level, a number here (the slider's ends are read off the sizes before any set is made): the
    // longest side of the first protein's structure file (ubiquitin's model, 4.6 nm: models/index.json's size, in angstroms),
    // a decade below the crowd at least. With another protein first in the data, give its longest side here (src/
    // test-data.mjs checks the two agree); the words quote the side read off the file itself (engine/e3_story.js, molLong)
    { name: 'One protein', size: 4.6e-9, unit: s => 1e-10 * s.protv.info(0).radius / MOL.heroR, at: [0, 0, 0],
      explore: { mol_one: 1, mol_fit: 0, mol_look: 2 },
      make: K => protSet(K, MOL, 'mol'), prep: ms => protPrep(MOL, ms) },
  ],
  // (the slider's ends: past the Earth by 0.6 decades, into the one protein by 0.6, its building blocks a nanometre across)
  above: 0.6, below: 0.6,
};
SETS.zoom = K => zoomSet(K, ZOOM, 'zoom');
SETS.zoom.prep = ms => zoomPrep(ZOOM, ms);   // each level's own making, then its set, a step at a time in the load's steps
