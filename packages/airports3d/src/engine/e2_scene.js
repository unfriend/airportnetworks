//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the globe: its options (globeOptions: the airports story's look, colours and limits unsaid; every option in
// tools/engine/SPEC.md, "The globe parts"): explore mode's first view [lat, lon, height above the surface in radii, tilt,
// heading], named views [lat, lon, height] (sets/world.js's View control, cam's views) and named places [lat, lon] (the
// data's: sets/data.js)
const GLOBE = globeOptions({ explore: [24, 10, 2.2, 0, 0], views: { europe: [44, 12, 0.9] }, places: AIRPORTS3D_DATA.places });
// the globe's look (the sphere, its land, lakes, grid and glow, the light over your shoulder, places on it) and the Earth
// as a set (globeSet, globePrep: sets/world.js)
//#use @globe-look
//#use globeSet globePrep globePose
