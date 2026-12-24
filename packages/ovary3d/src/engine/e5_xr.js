//#extend -xrPlaceLife -xrLabelH -labelSprite
// The default headset parts (tools/engine/defaults/e5_xr.js), and where and how large each scene stands: a set says so itself (its `xr`, in its own file):
//   at     where the middle of its view stands, metres from where your head was as the scene was placed [right, up, back] (unless said, as big and most: OVARY3D_DATA.place.xr)
//   big    how large it is against the shared law      most   the largest it may stand, metres a unit
//   unit   metres a unit while you sit inside it (with seat: the view whose place is where you sit)
//   in     how far it has gone from the page's view to the seat, 0 to 1 (the set's own update writes it; unstated: 1)
//   over   1 while its seat counts whole though another scene is on show with it (the hall comes in inside the ovary's own hollow; unstated: 0)
// The shared place is 0.3 m to the right at 1.2 m, right for a thing the size of a football. These scenes are windows and boulders: they stand a step
// further off, 10 degrees right of straight ahead (the panel ends 16 degrees left of it) and nearly twice as large, levelling off at `most` so that a close
// view brings nothing nearer than 0.35 m to where you sat (src/seat.mjs measures it). While two scenes hand over, both stand at the mix of their places,
// or, where they share no picture (XR_APART), each at its own.
const { at: XR_AT, big: XR_BIG, most: XR_MOST } = OVARY3D_DATA.place.xr, OV_HOME = [0, 0, 0, 0, 0];
function ovHome(only) {
  const H = OV_HOME, L = GL.sets.egg && GL.sets.egg.group.visible && GL.sets.egg.xr; let w = 0; H.fill(0);   // (L: the last picture's one place for the ovary and the egg, sets/egg.js)
  for (const k of SET_ORDER) { const S = GL.sets[k]; if (!S || S.back || (only ? k !== only : !S.group.visible)) continue; const a = S.uA.value + 1e-4, x = L && L.last && k === 'organ' ? L : S.xr, p = (x && x.at) || XR_AT; w += a; H[0] += a * p[0]; H[1] += a * p[1]; H[2] += a * p[2]; H[3] += a * ((x && x.big) || XR_BIG); H[4] += a * ((x && x.most) || XR_MOST); }
  if (w) for (let i = 0; i < 5; i++) H[i] /= w; else { H[0] = XR_AT[0]; H[1] = XR_AT[1]; H[2] = XR_AT[2]; H[3] = XR_BIG; H[4] = XR_MOST; }
  return H;
}
// a small label's plate: 2.1 cm at a metre and the same to the eye farther off (the hall's and the ring's stand 3 to 4 m away: 21 mm there is eight pixels)
function xrLabelH(sp) { return 0.021 * Math.max(1, sp.position.distanceTo(XR.camLocal) * XR.R) / XR.R; }
// the engine's own sprite of a small label, but drawn after all that a scene draws see-through or late (orders up to 48): at the engine's 10 the egg's cells and the hall lay over it.
// Still under the panel's 50
function labelSprite(L) {
  if (L.sprite) return L.sprite;
  const t = labelTex(L), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = t.tip ? 49.5 : 49; sp.userData.aspect = t.aspect; sp.center.set(-0.35 / t.aspect, 0.5); GL.world.add(compileLate(sp));
  return (L.sprite = sp);
}
const xrSize = d => Math.pow(Math.pow(OV_HOME[3] * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10), -6) + Math.pow(OV_HOME[4], -6), -1 / 6);
// Two scenes that share no picture (XR_APART: the one that goes, the one that comes): while the camera goes from the one's view to the other's (on a page) each stands here as it stands alone, in
// its own view or round your seat, all the way. (Mixed by how much of each is on show, a page just coming in stood as large as the ovary and shrank within .15 s.) The world takes the place of
// the one more on show; the other's group makes up the difference, from after the sets' update on (xrApart, in the frame). The ring of people also hears where the ovary will stand: its sparks go there.
const XR_APART = ['organ page', 'page organ', 'page people', 'people organ'], XAP = { wp: null, list: [], k: '', was: '', C: new THREE.Matrix4(), W: new THREE.Matrix4(), V: new THREE.Matrix4() };
function xrPair(t) {
  if (XAP.wp !== ST.wp) {
    XAP.wp = ST.wp; XAP.list = []; const of = w => { let k = ''; for (const y of ST.yaw) if (y.t0 <= w[0] + 1e-6) k = y.k; return k; };
    for (let i = 1; i < ST.wp.length; i++) { const a = ST.wp[i - 1], b = ST.wp[i], k = [of(a), of(b)]; if (XR_APART.includes(k.join(' '))) XAP.list.push({ t0: a[0] - (k.includes('people') ? 4 : 0), t: a[0], b: b[0], t1: b[0] + 1, k, v: [a.slice(1, 7), b.slice(1, 7)] }); }   // (people: from before it comes, and from before its sparks fly)
  }
  for (const p of XAP.list) if (t >= p.t0 && t <= p.t1) return p; return null;
}
function xrApart(on) {
  const k = on ? XAP.k : ''; if (XAP.was && XAP.was !== k) { GL.sets[XAP.was].group.matrixAutoUpdate = true; XAP.was = ''; }
  if (k) { const g = GL.sets[k].group; g.updateMatrix(); g.matrix.premultiply(XAP.C); g.matrixAutoUpdate = false; g.matrixWorldNeedsUpdate = true; XAP.was = k; }
}
// one scene as it stands alone
function xrAlone(k, v, M) {
  const S = GL.sets[k], x = S.xr, W = GL.world; xrPlaceOne(v, k); XR.inW = x && x.seat ? 1 : 0; if (XR.inW) { XR_IN = x.unit; xrStandIn(S.cam[x.seat]); }
  return M.compose(W.position, W.quaternion, W.scale);
}
// the engine's own place for a story that places itself: its xrPlace (tools/engine/e5_xr.js) line for line, but for the home place, which is the scene's own
function xrPlaceLife(v) {
  const P = APP.mode === 'story' ? xrPair(storyT(APP.t)) : null; XAP.k = '';
  if (P && GL.sets[P.k[0]] && GL.sets[P.k[1]]) {
    const i = GL.sets[P.k[1]].uA.value > GL.sets[P.k[0]].uA.value ? 1 : 0, t = storyT(APP.t), w = [t < P.t ? v : P.v[0], t > P.b ? v : P.v[1]]; xrAlone(P.k[1 - i], w[1 - i], XAP.C); XAP.C.premultiply(XAP.V.copy(xrAlone(P.k[i], w[i], XAP.W)).invert()); XAP.k = P.k[1 - i];
    if (P.k[0] === 'people') { const e = (i ? XAP.V.copy(XAP.C).invert() : XAP.C).elements; GL.sets.people.api().to(e[12], e[13], e[14], Math.hypot(e[0], e[1], e[2])); }
    return true;
  }
  xrPlaceOne(v); const vi = xrStand(); if (vi) xrStandIn(vi);
  return true;
}
function xrPlaceOne(v, only) {
  const H = ovHome(only), d = Math.max(v[2], 0.05), gx = H[0] + XR.globeOff.x, gy = H[1] + XR.globeOff.y, gz = H[2] + XR.globeOff.z;
  _xq.setFromAxisAngle(_xX, clamp(v[1], -85, 85) * D2R).multiply(_xq2.setFromAxisAngle(_xY, -v[0] * D2R));
  XR.hitR = 1.15 * d / 3.6; XR.target.set(v[3], v[4], v[5]); XR.globeBase.set(H[0], H[1], H[2]);
  xrFace(_xq2, gx, gy, gz); GL.world.quaternion.copy(_xq2).multiply(_xq);
  XR.R = xrSize(d) * XR.size; GL.world.scale.setScalar(XR.R);
  _xb.copy(XR.target).applyQuaternion(GL.world.quaternion).multiplyScalar(XR.R); GL.world.position.set(gx - _xb.x, gy - _xb.y, gz - _xb.z);
}
// You sit inside the follicle, the ring of people and the forest: the view the set names is where your head was as the scene was placed. Its share (XR.inW)
// comes with the set and goes with it, so the change of size happens while the one scene hands over to the other
//#use xrStandIn
let XR_IN = 1.6;
function xrStand() {
  let best = null, a = 0, all = 0; for (const k of SET_ORDER) { const S = GL.sets[k]; if (!S || S.back || !S.group.visible) continue; const x = S.uA.value; all += x; if (S.xr && S.xr.seat && x > a) { a = x; best = S; } }
  const w = best ? Math.max(a / Math.max(all, .01), a * (best.xr.over || 0)) : 0; XR.inW = w * w * (3 - 2 * w) * (best && best.xr.in !== undefined ? best.xr.in : 1); if (!(XR.inW > .001)) return null; XR_IN = best.xr.unit; return best.cam[best.xr.seat];
}
// The panel's home here: low on your left, turned to you, a little smaller than in the other stories, since it holds the chapter's name and the words of now
// (engine/e6_panels.js): its right edge 26 degrees left of straight ahead, its top just over the height of your eyes. The scenes stand clear of it.
function xrPanelLow() {
  const H = XR.panelHome; if (!H) return; H.p.set(-0.74, -0.27, -0.87); H.yaw = Math.atan2(0.74, 0.87);
  XR.panelGroup.position.copy(H.p); XR.panelGroup.rotation.y = H.yaw; XR.panelGroup.scale.setScalar(0.86);
}
