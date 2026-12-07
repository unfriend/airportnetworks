//#use head GL
// the globe's options (the shared globe parts, tools/engine/SPEC.md, "The globe parts"): the defaults are this story's look;
// its explore mode opens on [lat 26, lon -55, 3.5 above the surface] (where the hand-written story opened it)
const GLOBE = globeOptions({ explore: [26, -55, 3.5, 0, 0] });
// the airports story's globe, made once as the story starts (sets/model.js, wrapped by build.mjs as AIRPORTS_GLOBE): its
// network and maths now, its scene when the set is built (sets/globe.js). Its own renderer is never made: the engine's is
// the one (buildScene, below), and the globe's scene goes into the set's group. (Its renderer stands in for the engine's,
// which owns the canvas: the globe asks it only how big a land texture the graphics card takes: sets/globe.js)
const AM = AIRPORTS_GLOBE({ makeRenderer: () => ({ xr: {}, setPixelRatio() {}, capabilities: GL.renderer.capabilities }), globe: GLOBE });
// the globe's names the story and its panes use, as the hand-written story had them
const { NET, A, COMM_NAMES, COMM_COLORS, STATS, HOP_DIST, LIFT, PATH_COL, PATH_A, bfs, bestPath, connectivity, permutation, km, matches,
  findAirport, setClosedAttributes, setPathAttribute } = AM;
// a bright overlay of routes (example edge, path, a hub's fan, a selection), faded with the set
const setHighlight = (key, pairs, color, opts) => GL.sets.globe.highlight(key, pairs, color, opts);
// the sets, in the order they appear in the story: the globe alone
const SET_ORDER = ['globe'];
// (no strip fit on a small screen held sideways: the hand-written story's framing)
const STRIP_FIT = 0;
//#use FRAME frameOf buildScene buildSet updateSets~2 _vd viewDir narrowK lowK _yA keepCamera resize
// what joins the sets once built: the routes' buffers sent to the graphics card in the load, not in the frame that first
// shows them (the edges chapter: the set's prime)
function sceneJoin() { GL.sets.globe.prime(); }
// the globe (its land, lakes, surface and glow; the story's set adds the airports and routes: sets/globe.js) and its camera
// on a page, [lat, lon, height above the surface, tilt, heading] (globePose, applyCamera~2: no narrow factor, FIT or LOW in
// this story: GL.fit alone); not the plain globe set (the story's own set is the globe)
//#use @globe -globeSet -globePrep
//#use LV updateLight
