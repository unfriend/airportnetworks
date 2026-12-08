//#use head GL
// the globe's options (globeOptions: the airports story's look, colours and limits unsaid; every option in
// tools/engine/SPEC.md, "The globe parts"): explore mode's first view [lat, lon, height above the surface in radii, tilt,
// heading], named views [lat, lon, height] (sets/earth.js's View control, cam's views) and named places [lat, lon] (the
// data's: sets/data.js)
const GLOBE = globeOptions({ explore: [30, 10, 2.2, 0, 0], views: { europe: [50, 12, 0.9] }, places: YOURKEY_DATA.places });
// (SET_ORDER, the sets in the order the story shows them, is the story's own: its engine/e3_story.js)
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// the globe's look (the sphere, its land, lakes, grid and glow, the light over your shoulder, places on it) and the Earth
// as a set (globeSet, globePrep: sets/earth.js)
//#use @globe-look
//#use globeSet globePrep
