//#use head GL
// the airports story's globe, made once as the story starts (sets/model.js, wrapped by build.mjs as AIRPORTS_GLOBE): its
// network and maths now, its scene when the set is built (sets/globe.js). Its own renderer is never made: the engine's is
// the one (buildScene, below), and the globe's scene goes into the set's group. (Its renderer stands in for the engine's,
// which owns the canvas: the globe asks it only how big a land texture the graphics card takes: sets/globe.js)
const AM = AIRPORTS_GLOBE({ makeRenderer: () => ({ xr: {}, setPixelRatio() {}, capabilities: GL.renderer.capabilities }) });
// the globe's names the story and its panes use, as the hand-written story had them
const { NET, A, COMM_NAMES, COMM_COLORS, STATS, HOP_DIST, LIFT, PATH_COL, PATH_A, bfs, bestPath, connectivity, permutation, km, matches,
  findAirport, setClosedAttributes, setPathAttribute } = AM;
// a bright overlay of routes (example edge, path, a hub's fan, a selection), faded with the set
const setHighlight = (key, pairs, color, opts) => GL.sets.globe.highlight(key, pairs, color, opts);
// the sets, in the order they appear in the story: the globe alone
const SET_ORDER = ['globe'];
//#use FRAME frameOf buildScene buildSet updateSets~2 _vd viewDir narrowK lowK _yA keepCamera
// what joins the sets once built: the routes' buffers sent to the graphics card in the load, not in the frame that first
// shows them (the edges chapter: the set's prime)
function sceneJoin() { GL.sets.globe.prime(); }
// ---------------------------------------------------------------- camera --
// The hand-written story's camera, kept: [lat, lon, distance above the surface, tilt, heading] looks at the point of the
// globe's surface at [lat, lon] from that distance, leaning back by the tilt (towards the south at heading 0) and turned
// by the heading. The engine's views hold it as [lon + 90, lat, distance from the middle, 0, 0, 0 ...] (e3_story.js,
// toView); the story's views carry the old camera whole in v[12] to v[16] (storyCam), explore mode's its tilt and heading
// in orbit.cur[6] and [7] (EXV is drawn from them): with them 0 it is the engine's own picture of the globe's middle
// (the headset's xrPlace turns and sizes the globe from v[0] to v[2] alone)
// (its vectors and the answer kept: it runs every frame; the callers copy what they need at once)
const _cpU = new THREE.Vector3(), _cpN = new THREE.Vector3(), _cpE = new THREE.Vector3(), _cpF = new THREE.Vector3(), _cpP = { C: new THREE.Vector3(), T: new THREE.Vector3(), up: new THREE.Vector3() };
function cameraPose(lat, lon, dist, tilt, heading) {
  const la = lat * D2R, lo = lon * D2R, ti = tilt * D2R, he = heading * D2R;
  const U = _cpU.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
  const Nn = _cpN.set(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo));
  const E = _cpE.set(-Math.sin(lo), 0, -Math.cos(lo));
  const hint = Nn.multiplyScalar(Math.cos(he)).add(E.multiplyScalar(Math.sin(he)));
  const T = _cpP.T.copy(U);
  const Cp = _cpP.C.copy(T).addScaledVector(U, Math.cos(ti) * dist).addScaledVector(hint, -Math.sin(ti) * dist);
  const F = _cpF.copy(T).sub(Cp).normalize();
  _cpP.up.copy(hint).addScaledVector(F, -hint.dot(F)).normalize();
  return _cpP;
}
// (no narrow factor, FIT or LOW in this story: GL.fit alone, as the hand-written story had it)
const _acC = [0, 0, 0, 0, 0];   // (kept: no array a frame)
function applyCamera(v) {
  const c = _acC;
  if (v.length > 16 && v !== EXV) for (let k = 0; k < 5; k++) c[k] = v[12 + k];
  else { c[0] = v[1]; c[1] = v[0] - 90; c[2] = v[2] - 1; c[3] = v === EXV ? orbit.cur[6] || 0 : 0; c[4] = v === EXV ? orbit.cur[7] || 0 : 0; }
  const { C, T, up } = cameraPose(c[0], c[1], (c[2] + 1) * (GL.fit || 1) - 1, c[3], c[4]);
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
// the engine's resize with the hand-written story's framing: no strip fit on a small screen held sideways (its fit is
// the engine's before STRIP_FIT)
function resize() {
  GL.bare = !!(HOST.focus && HOST.focus());   // focus mode (the shell's): the 3D alone on the page, no panel to clear
  if (GL.renderer.xr.isPresenting) return;
  const w = window.innerWidth, h = window.innerHeight, { renderer, camera } = GL;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = w >= 900;
  GL.wide = wide; GL.aspect = w / h;
  if (GL.bare) camera.setViewOffset(w, h, 0, 0.05 * h, w, h);   // (its middle a little above the page's: more bar below)
  else if (wide) camera.setViewOffset(w, h, -0.14 * w, 0, w, h);
  else camera.setViewOffset(w, h, 0, 0.21 * h, w, h);
  GL.fit = wide ? Math.max(1, 1.55 / (w / h)) : Math.max(1.15, 1.5 / (w / h) * 0.62);
  // (focus mode: the page between the top bar, 48 px, and the bar and subtitles below, 126 px, about the scene's
  // middle at 0.45 h; at fit 1 a scene reaches about 0.95 of the screen's half height up and down, 1 to the sides)
  if (GL.bare) GL.fit = Math.max(1, 0.95 / Math.max(0.25, Math.min(0.45 * h - 48, 0.55 * h - 126) / (0.5 * h)), h / w);
  camera.updateProjectionMatrix();
}
//#use LV updateLight
