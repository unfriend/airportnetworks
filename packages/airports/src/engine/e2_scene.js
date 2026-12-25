//#use head GL
// (the globe's options, GLOBE, and the airports story's globe, AM, are made in sets/globe.js, beside the set that draws them,
// so the set harness draws the set by itself: tools/engine/shot.mjs airports globe)
// the globe's names the story and its panes use, as the hand-written story had them
const { NET, A, COMM_NAMES, COMM_COLORS, STATS, HOP_DIST, LIFT, PATH_COL, PATH_A, bfs, bestPath, connectivity, permutation, km, matches,
  findAirport, setClosedAttributes, setPathAttribute } = AM;
// a bright overlay of routes (example edge, path, a hub's fan, a selection), faded with the set
const setHighlight = (key, pairs, color, opts) => GL.sets.globe.highlight(key, pairs, color, opts);
// (no strip fit on a small screen held sideways: the hand-written story's framing)
const STRIP_FIT = 0;
//#use FRAME frameOf buildScene buildSet updateSets~2 _vd viewDir narrowK lowK _yA keepCamera resize
// what joins the sets once built: the routes' buffers sent to the graphics card in the load, not in the frame that first
// shows them (the edges chapter: the set's prime)
function sceneJoin() { GL.sets.globe.prime(); }
// the globe (its land, lakes, surface and glow; the story's set adds the airports and routes: sets/globe.js) and its camera
// on a page, [lat, lon, height above the surface, tilt, heading] (globePose, applyCamera: no narrow factor, FIT or LOW in
// this story: GL.fit, and LOWK); not the plain globe set (the story's own set is the globe)
//#use @globe -globeSet -globePrep -applyCamera~2
// a phone held sideways: the page's fit (GL.fit) keeps room for a sheet that is not there, and the globe was 150 px of its
// 390, so it stands nearer: in the story with room for a title and two lines of subtitles, in explore mode for the bars alone
const LOWK = () => (GL.bare && window.innerHeight < 500 && GL.aspect > 1 ? (APP.mode === 'story' ? .84 : .74) : 1);
// (the engine's applyCamera~2, times LOWK)
const _acC = [0, 0, 0, 0, 0];   // (kept: no array a frame)
function applyCamera(v) {
  const c = _acC;
  if (v.length > 16 && v !== EXV) for (let k = 0; k < 5; k++) c[k] = v[12 + k];
  else { c[0] = v[1]; c[1] = v[0] - 90; c[2] = v[2] / GLOBE.r - 1; c[3] = v === EXV ? orbit.cur[6] || 0 : 0; c[4] = v === EXV ? orbit.cur[7] || 0 : 0; }
  const { C, T, up } = globePose(c[0], c[1], (c[2] + 1) * (GL.fit || 1) * LOWK() - 1, c[3], c[4]);
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
//#use LV updateLight
