// Shared parts of the built stories' engine file e5_xr.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part WEBXR
// ================================================================= WEBXR ==
// Headset mode (built for Meta Quest, works in any WebXR browser). Each scene
// floats in front of you as an object: the story's camera moves become
// rotations and scaling of the scene, the side panel is redrawn on a canvas you
// point at, and labels become sprites on top or signs in the scene. Controllers: point and pull the trigger
// to click, drag the scene with the trigger or grip, thumbstick spins and zooms,
// A and X do nothing (play and pause are on the panel). Hand tracking: point and pinch.
//#part XR
// (a story with headset state of its own adds it to XR in its own e5_xr.js, after this)
const XR = {
  on: false, mode: null, session: null, needRecenter: false, fov: false, fontOK: 0, clear: true,
  head: new THREE.Vector3(), headQ: new THREE.Quaternion(), globeOff: new THREE.Vector3(), size: 1, globeBase: new THREE.Vector3(), camLocal: new THREE.Vector3(0, 0, 5),
  rot: new THREE.Quaternion(), free: false, lm: 'face', signL: new THREE.Quaternion(), signH: new THREE.Vector3(),
  pSpin: 0, pYaw: 0,   // (the carried panel's spin by the sticks with Free moving off, kept for its next carry, and its yaw then: carry, v270)
  baseR: 0.36, R: 0.36, viewH: 1600, hitR: 1, target: new THREE.Vector3(),
  ctrls: [], panels: [], main: null, foot: null, tip: null, tipI: -1, tipT: 0, elInfo: null,
  kbd: { open: false, q: '' },
};
//#part _xd
const _xd = new THREE.Vector3(), _xp = new THREE.Vector3(), _xq = new THREE.Quaternion();
//#part _xq2
const _xq2 = new THREE.Quaternion(), _xm = new THREE.Matrix4(), _xinv = new THREE.Matrix4();
//#part _xa
const _xa = new THREE.Vector3(), _xb = new THREE.Vector3(), _xc = new THREE.Vector3(), _xz = new THREE.Vector3(0, 0, 1);

//#part _xX
// ------------------------------------------------------------ scene pose --
// Turn a story/orbit view [az, el, dist, tx, ty, tz] into a pose for the
// floating scene: the side the camera looks from faces you, "up" stays up, the
// target sits in front of you, and closer views make the scene bigger.
const _xX = new THREE.Vector3(1, 0, 0), _xY = new THREE.Vector3(0, 1, 0);
//#part xrPlace
// (a story's stated xrSize, xrHitR and xrStand, and its xrCap, rely on this order: XR.target and XR.globeBase are set
// before xrCap runs, and XR.R, the scale, the turn and the position before xrStand and xrStandIn)
function xrPlace(v, dt) {
  if (xrPlaceLife(v)) return;   // (life size round you: the story's own placing)
  // (explore mode's view no nearer than a story's stated XR_NEAREST where it states one: a view shared from a page may
  // come closer than the headset's own zoom; only the placing, the view and what it publishes stay as they are)
  const d = Math.max(v[2], typeof XR_NEAREST === 'number' && typeof orbit !== 'undefined' && v === orbit.cur ? XR_NEAREST : 0.05);
  _xq.setFromAxisAngle(_xX, clamp(v[1], -85, 85) * D2R).multiply(_xq2.setFromAxisAngle(_xY, -v[0] * D2R));
  // (a story may state its own size law, xrSize(d), and its own reach for the ray's ball, xrHitR(d): cdk5's map)
  const R0 = (typeof xrSize === 'function' ? xrSize(d) : XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10)) * XR.size;   // (times the size your hands or the room gave it)
  XR.hitR = typeof xrHitR === 'function' ? xrHitR(d) : 1.15 * d / 3.6;
  XR.target.set(v[3], v[4], v[5]);
  // a little right of centre and below eye level, leaving room for the panel on the left
  const dc = 1.2, cx = 0.3, cy = -0.2;
  // plus wherever you have moved it with the grip; the story's focus side keeps facing you (moving freely, it keeps
  // the turn its home place gives it, times the turn you gave it, XR.rot)
  const gx = cx + XR.globeOff.x, gy = cy + XR.globeOff.y, gz = -dc + XR.globeOff.z;
  XR.globeBase.set(cx, cy, -dc);
  xrFace(_xq2, gx, gy, gz);
  GL.world.quaternion.copy(_xq2).multiply(_xq);
  XR.R = xrCap(R0, gx, gy, gz, dt);
  GL.world.scale.setScalar(XR.R);
  // the target lands on the placement point
  _xb.copy(XR.target).applyQuaternion(GL.world.quaternion).multiplyScalar(XR.R);
  GL.world.position.set(gx - _xb.x, gy - _xb.y, gz - _xb.z);
  // standing inside the scene (a story that states xrStand: it brings its weight XR.inW up to date and gives the inside
  // view to stand in, or false; cdk5's map, the exposome's cloud): xrStandIn blends the pose to it
  const vi = typeof xrStand === 'function' && xrStand(dt);
  if (vi) xrStandIn(vi);
}
//#part xrStandIn
// standing inside the scene, blended by the weight XR.inW (0..1) from the pose xrPlace just set: upright, the side the
// inside view vi looks at in front of you, where its camera stands at your eyes (the rig's origin: where your head was as
// the scene was placed), XR_IN m a unit (unstated: 1.25) times the size your hands or the room gave it; the ray's ball
// grows to 3 units round your head. vi is read, never written (cdk5 passes its live orbit.cur); nothing is made a frame
const _xqi = new THREE.Quaternion();
function xrStandIn(vi) {
  const w = XR.inW, Ri = (typeof XR_IN === 'number' ? XR_IN : 1.25) * XR.size;
  _xqi.setFromAxisAngle(_xY, -vi[0] * D2R);
  viewDir(vi, _xb).multiplyScalar(vi[2]).add(_xp.set(vi[3], vi[4], vi[5])).applyQuaternion(_xqi).multiplyScalar(Ri);
  GL.world.quaternion.slerp(_xqi, w);
  GL.world.position.lerp(_xb.negate(), w);
  XR.R = Math.exp(Math.log(XR.R) + (Math.log(Ri) - Math.log(XR.R)) * w);
  XR.hitR = XR.hitR * (1 - w) + 3 * w;
  if (w > 0.5) viewDir(vi, XR.target).multiplyScalar(vi[2]).add(_xp.set(vi[3], vi[4], vi[5]));   // (the ray's ball round your head)
  GL.world.scale.setScalar(XR.R);
}
//#part xrPlaceLife
// a story shown life size round you places it itself here and says true; the others float in front of you
function xrPlaceLife() { return false; }
//#part xrCap
// the scene's scale, R0 as the view asks (a story that keeps its scene clear of your head caps it here)
function xrCap(R0) { return R0; }
//#part xrCap~2
// kept clear of where your head was when the scene was placed (the rig's origin: xrRecenter, an anchor, a new session;
// xrClear), never of where it is now (v282: a head that comes close, leans in or walks in changes nothing). The fit is
// for the scene where the story puts it (XR.globeBase, facing that point, the view's turn: _xq, just set by xrPlace) at
// the size the view asks; the place, turn and size your hands give it are left out of it, and the size multiplies what
// comes out (XR.size). It is worked out again only when the view or the sets on show change, and every 0.2 s for parts
// that move (XR.fit), not each frame; the cap comes in quickly and lets go slowly, and the scale bends smoothly into it;
// it never takes away the size of an overview (lo)
function xrCap(R0, gx, gy, gz, dt) {
  const s = XR.size, R1 = R0 / s, lo = Math.min(R1, XR.baseR), b = XR.globeBase, now = performance.now();
  const F = XR.fit || (XR.fit = { q: new THREE.Quaternion(), k: new Float64Array(12), c: 0, t: -1e9 }), k = F.k;
  F.q.setFromUnitVectors(_xz, _xh.copy(b).negate().normalize()).multiply(_xq);
  let on = 0;
  for (let i = 0; i < SET_ORDER.length; i++) { const S = GL.sets[SET_ORDER[i]]; if (S.keepClear && S.group.visible) on += 2 ** i; }
  const T = XR.target, q = F.q;   // (nothing made a frame: the key is compared and written in place)
  const same = now - F.t <= 200 && k[0] === R1 && k[1] === q.x && k[2] === q.y && k[3] === q.z && k[4] === q.w && k[5] === T.x && k[6] === T.y &&
    k[7] === T.z && k[8] === b.x && k[9] === b.y && k[10] === b.z && k[11] === on;
  k[0] = R1; k[1] = q.x; k[2] = q.y; k[3] = q.z; k[4] = q.w; k[5] = T.x; k[6] = T.y; k[7] = T.z; k[8] = b.x; k[9] = b.y; k[10] = b.z; k[11] = on;
  if (!same) { F.c = Math.max(lo, xrClear(b.x, b.y, b.z, 2 * R1, F.q)); F.t = now; }
  const c = F.c;
  XR.cap = XR.cap > 0 && dt !== undefined ? XR.cap * Math.pow(c / XR.cap, 1 - Math.exp(-dt / (c < XR.cap ? 0.12 : 0.5))) : c;
  const x = R1 / XR.cap;
  return s * Math.max(lo, XR.cap * (x < 0.8 ? x : 0.8 + 0.2 * Math.tanh((x - 0.8) / 0.2)));
}
//#part xrRecenterAsk
// Recenter (the panel's button and the shell's menu, through recenter in the object the story returns): you in front of
// it again (anchored: Place again); at a station in a shared room the station's scene and panel go back where the story
// puts them instead, for everyone at its circle (the shell's HOST.room.recenter, refused while its story is locked)
function xrRecenterAsk() {
  if (HOST.room && HOST.room.recenter && HOST.room.placing && HOST.room.placing()) { if (typeof xrRecenterRoom === 'function') xrRecenterRoom(); return HOST.room.recenter(); }   // (the studio's xrRecenterRoom: its stick walk back first)
  if (HOST.anchor.on) HOST.anchor.again();
  XR.needRecenter = true;
  return true;
}
//#part xrRecenter
function xrRecenter() {
  XR.globeOff.set(0, 0, 0); XR.size = 1; XR.rot.identity(); XR.pSpin = 0; xrLifeHome();
  if (XR.panelGroup) xrPanelPose(XR.panelHome.p, XR.panelHome.yaw);
  // anchored: the scene and the panel go back where they were saved with the place
  const s = HOST.anchor.saved();
  if (s) { XR.globeOff.fromArray(s.off); XR.size = s.s || 1; xrSceneRot(s.q); if (XR.panelGroup) xrPanelPose(s.pp, s.pr, s.pq); }
  const yaw = new THREE.Euler().setFromQuaternion(XR.headQ, 'YXZ').y;
  GL.rig.position.copy(XR.head);
  GL.rig.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
}
//#part xrLifeHome
// what a story keeps life size round you goes home too (Recenter, a new wearer)
function xrLifeHome() {}

//#part xrLabelMode
// ------------------------------------------------- labels and free moving --
// The shell's headset settings, the same for everyone in a shared room (HOST.xr; read every frame, and a shell
// without them means labels on top and nothing free): the scene's small labels 'face' (on top: sprites turned to you,
// over everything), 'fixed' (in 3D: upright signs in the scene, turned to you) or 'hidden'; the cards (the story panels
// here, the station cards and name tags in the shell) the same three ways, independent of the labels (a shell without
// them: as the labels); free moving holds what the grip takes like a real object.
const xrLabelMode = () => (HOST.xr && HOST.xr.labels ? HOST.xr.labels() : 'face');
//#part xrCardMode
const xrCardMode = () => (HOST.xr && HOST.xr.cards ? HOST.xr.cards() : xrLabelMode());
//#part xrFreeOn
const xrFreeOn = () => !!(HOST.xr && HOST.xr.free && HOST.xr.free());
//#part xrSig
const xrSig = () => (HOST.xr && HOST.xr.sig ? HOST.xr.sig() : '') + (HOST.panels && HOST.panels.sig ? HOST.panels.sig(XR_HERE) : '') + (xrAllHere() ? 'A' : '');
//#part xrWalking
// the shell moving this headset with the sticks in VR (HOST.xr.walking): the story's own stick use waits meanwhile
const xrWalking = () => !!(HOST.xr && HOST.xr.walking && HOST.xr.walking());
//#part xrPanels
// this story's panels in a headset (the shell's HOST.panels, each story its own; at a station in a shared room the
// station's, for everyone at that circle): 'shown', 'controls' (only the foot bar) or 'hidden' (neither: play and pause
// on the menu's Story tab); a shell without it: shown
const xrPanels = () => (HOST.panels && HOST.panels.get ? HOST.panels.get(XR_HERE) : 'shown');
//#part xrRoomOnly
// a headset in a shared room (the shell's HOST.room): no Stories screen there, a story runs only at its station (reached
// by walking into its circle), and away from one it is hidden, not pointable, paused and silent. A shell without
// HOST.room.away: as before (only at a station is the story the station's)
const xrRoomOnly = () => !!(HOST.room && HOST.room.away && HOST.room.inRoom());
//#part xrAway
const xrAway = () => !!(HOST.room && HOST.room.away && HOST.room.away());
//#part _xrNoWalk
// away a second from every station (v136): the story is hidden, paused and silent (xrUpdate hid it, its fades done), so
// the frame works nothing of it out, no sets, labels or panels, but xrBegin (the rays at the shell's things), the quiet
// narration and the render, and three.js leaves the hidden GL.world's matrices alone until the first frame back (a live
// simulation goes on from where it was); called after xrBegin in frame, every frame
const _xrNoWalk = () => {};
//#part xrIdle
function xrIdle(xr, dt) {
  const away = xr && xrAway(), cards = xr && !away && !!XR.stories, kind = away ? 'a' : cards ? 'c' : '';
  if (kind !== XR.idleK) { XR.idleK = kind; XR.awayT = 0; }   // (away, then behind the cards: a second of full frames between)
  XR.awayT = kind ? (XR.awayT || 0) + dt : 0;
  const idle = XR.awayT > 1;
  if (idle !== (GL.world.updateMatrixWorld === _xrNoWalk)) {
    if (idle) { GL.world.updateMatrixWorld = _xrNoWalk; if (XR.onIdle) XR.onIdle(); } else { delete GL.world.updateMatrixWorld; if (XR.onWake) XR.onWake(); }
  }
  if (!idle) return false;
  // behind the Stories screen the story's own panels go on (the shell's menu shows its main panel); the cards are the
  // shell's (HOST.home, v270: xrHome, at the end of xrBegin, which runs before this); away, nothing
  if (cards) { const now = performance.now(); for (const P of XR.panels) panelTick(P, now); }
  audioSync(); GL.renderer.render(GL.scene, GL.camera); window.__frames = (window.__frames || 0) + 1;
  return true;
}
//#part compileLate
// (v224) something made after the load (a label's sprite or sign, a set's late mesh), compiled at once with the scene's
// lights and its textures sent to the card, not on the frame that first shows it: three.js r128 keys every program by
// the scene's light counts, an unlit material's too, so one compiled in a scene without lights was linked again there.
// Returns o
function compileLate(o) {
  const r = GL.renderer;
  if (!r || !o || !GL.scene) return o;
  const sc = compileLate.sc || (compileLate.sc = new THREE.Scene());
  try {
    sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => o.traverse(f), traverseVisible() {} });
    r.compile(sc, GL.camera);
    const tex = t => { if (t && t.isTexture && t.image) r.initTexture(t); };   // (a map, or a shader's texture: ovary's stain)
    o.traverse(x => { for (const m of [].concat(x.material || [])) { tex(m.map); for (const k in m.uniforms || {}) tex(m.uniforms[k].value); } });
  } catch (e) { /* compiled on first use instead */ }
  sc.children = [];
  return o;
}
//#part xrWarm
// the headset's own materials compiled in the load, not in the frame that first shows one (v137): a label's sprite, a 3D
// sign or panel, a panel on top, a controller's dot and ray, with the scene's lights (compileLate, v224); and (S4's warm, 9
// December 2026) the shell's notes, a picture on both sides (shared.js's sheet: linked the first time a note showed, 4 ms
// in the zoom starter's body). Kept (never disposed: a compiled program goes when the last material that uses it does), a
// handful of objects
function xrWarm() {
  try {
    const sc = new THREE.Group(), t = new THREE.Texture(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
    sc.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.1 })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, depthTest: false, depthWrite: false })));
    compileLate(sc);
    XR.warmed = sc;
  } catch (e) { /* compiled on first use instead */ }
}
//#part xrCards
// an All stories circle in a shared room (the shell's HOST.room: cards, its live station shows its cards; allHere, it is
// one, its cards or a story picked there): the single-player Stories screen there, a card picking for everyone at the
// circle, and the story panel's Stories button back to the cards for them. A shell without them: as before
const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());
//#part xrAllHere
const xrAllHere = () => !!(HOST.room && HOST.room.allHere && HOST.room.allHere());
//#part xrCaption
// the line on show, for the shell's subtitles in a headset (HOST.xr.subs, drawn by shared.js): the chapter on show's cues
// (ST.items: els with at and out), the story time now, the chapter's end and narrT (to the clock's time); null in
// explore mode, on the Stories screen and away from a station
const xrCaption = () => {
  if (APP.mode !== 'story' || XR.stories || xrAway()) return null;
  const s = storyT(APP.t), c = CH.find(x => s >= x.a && s < x.b) || CH[CH.length - 1], it = ST.items.find(x => x.ch === c);
  return it ? { s, end: c.b, els: it.els, narrT } : null;
};
//#part _fq
const _fq = new THREE.Quaternion(), _fv = new THREE.Vector3();
//#part yawOf
// the yaw of a turn: where its front (+z) points along the floor (def when it points straight up or down)
function yawOf(q, def) { _fv.set(0, 0, 1).applyQuaternion(q); return Math.hypot(_fv.x, _fv.z) < 1e-4 ? +def || 0 : Math.atan2(_fv.x, _fv.z); }
//#part xrQ
// a turn from the shell or the room ([x, y, z, w] or a quaternion) into q; false when there is none
function xrQ(v, q) {
  if (v && v.isQuaternion) { q.copy(v); return true; }
  if (!Array.isArray(v) || v.length !== 4 || !v.every(Number.isFinite) || !v.some(x => x)) return false;
  q.fromArray(v).normalize();
  return true;
}
//#part xrSceneRot
// the scene's own turn: moving freely, all of it; otherwise it faces you, turned only by a yaw (the spin the sticks gave
// it about its own upright while carried, v270: xrFace), the turn's twist about the vertical, none without one
function xrSceneRot(q) {
  if (!xrQ(q, XR.rot)) { XR.rot.identity(); return; }
  if (xrFreeOn()) return;
  XR.rot.x = XR.rot.z = 0;
  if (Math.abs(XR.rot.y) + Math.abs(XR.rot.w) < 1e-9) XR.rot.identity(); else XR.rot.normalize();
}
//#part xrPanelPose
// the story panel at p in the rig, upright at yaw, or (free moving) held at the turn q
function xrPanelPose(p, yaw, q) {
  const g = XR.panelGroup;
  if (p && p.isVector3) g.position.copy(p); else if (p) g.position.fromArray(p);
  if (xrFreeOn() && xrQ(q, g.quaternion)) return;
  // (turned elsewhere, by the room or the anchor, the sticks' spin kept from the last carry goes; the room's own echo of that
  // carry's last yaw, rounded, keeps it: v270 review)
  const y = +yaw || 0, d = y - XR.pYaw;
  if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > 0.01) XR.pSpin = 0;
  g.rotation.set(0, y, 0);
}
//#part xrRigTurn
// a turn of the hand (in the room) as a turn in the rig's frame, where the scene and the panel hang
function xrRigTurn(q, out) { return out.copy(GL.rig.quaternion).invert().multiply(q).multiply(_fq.copy(GL.rig.quaternion)); }
//#part xrFace
// the scene's facing, into q: from its placement point (gx, gy, gz) towards you; moving freely, from its home place,
// then turned by XR.rot; otherwise turned on its own by XR.rot, a yaw (the sticks' spin, v270: about its own upright as
// it faces you, so its pole leans no more than its facing does)
function xrFace(q, gx, gy, gz) {
  if (XR.free) _fv.copy(XR.globeBase).negate(); else _fv.set(-gx, -gy, -gz);
  q.setFromUnitVectors(_xz, _fv.normalize());
  if (XR.free) q.premultiply(XR.rot); else q.multiply(XR.rot);
  return q;
}
//#part xrSettings
// once a frame: the settings as they are now; free moving turned off gives the scene back its facing and stands the
// panel up again (its yaw kept), and turned on it keeps the scene's facing as it is, with the spin the sticks gave it
// (no jump: its facing from where it stands, then its yaw, as seen from its home place's facing); either way the panel's
// spin starts afresh (XR.pSpin)
function xrSettings() {
  XR.lm = xrLabelMode(); XR.cm = xrCardMode();
  const free = xrFreeOn();
  if (free === XR.free) return;
  XR.pSpin = 0;
  if (!free) { XR.rot.identity(); XR.panelGroup.rotation.set(0, yawOf(XR.panelGroup.quaternion, 0), 0); }
  else {
    _fv.copy(XR.globeBase).add(XR.globeOff).negate().normalize();
    XR.rot.premultiply(_fq.setFromUnitVectors(_xz, _fv)).multiply(_fq.setFromUnitVectors(_xz, _fv.copy(XR.globeBase).negate().normalize()).invert());
  }
  XR.free = free;
}

//#part LBL_STYLE
// ---------------------------------------------------------------- labels --
const LBL_STYLE = { '': ['#f2f6fc', null], mag: ['#ffd2f4', '#ff5ad9'], vio: ['#e6e1ff', '#b3a4ff'], amb: ['#ffe2b0', '#ffb43b'],
  grn: ['#c9ffe3', '#3ee08f'], cyn: ['#d2f6ff', '#46d9ff'], tl: ['#cbfff3', '#38e6c7'], tip: ['#e7eef8', '#46d9ff'] };   // (tl: teal, the pass story's cell map signals; vio: violet, the airports' shortest paths)
//#part labelWords
// a label's picture, shared by its sprite and its sign. One whose words change (a function's) keeps its canvas, texture,
// sprite and sign, and is drawn again in place (labelRedraw); its canvas has room for longer words, and a label too long
// for it is made again, wider
function labelWords(L) {
  if (L.txt) return L.txt;
  const b = L.el.querySelector('b'), bold = b ? b.textContent : '';
  return [bold, L.el.textContent.slice(bold.length).trim(), ['mag', 'vio', 'amb', 'grn', 'cyn', 'tl'].find(k => L.el.classList.contains(k)) || ''];   // (v289: tl was missing here, so a headset drew the teal labels plain)
}
//#part labelPaint
// the label drawn on cv at its left, its plate as wide as its words; fresh: cv sized for it (a function's label with room
// to spare), else cleared and drawn again, or false when its words no longer fit. (v289) Its widths from the text memo
// (textW); a canvas drawn again in place sets its fonts through setFont (the memo then knows its font), a new one directly
// (a tag for each new canvas would cost more than it saves) and looks its widths up by the font it was just given.
// Returns its class and the width its words use. (T4, v290) A label of a pool (L.pool, set only by the studio on its hover's
// and selection's labels: a canvas kept at one size whose words change) is drawn again in place by the taker's labelPool
// (it makes the canvas wider or clears what was used before); no story sets L.pool or states labelPool
function labelPaint(L, cv, fresh) {
  TXW.on = HOST.bench && HOST.bench.ab ? HOST.bench.ab('engine.text', 1) : 1;   // (the bench's switch for the text memo: read each paint)
  const [bold, rest, cls] = labelWords(L), ctx = cv.getContext('2d'), px = 34, H = 56, pad = 16, gap = bold && rest ? 10 : 0, fb = vfont(px, 700), fr = vfont(px);
  let wb, wr;
  if (fresh) { ctx.font = fb; wb = bold ? textW(ctx, bold, fb) : 0; ctx.font = fr; wr = rest ? textW(ctx, rest, fr) : 0; }
  else { setFont(ctx, fb); wb = bold ? textW(ctx, bold) : 0; setFont(ctx, fr); wr = rest ? textW(ctx, rest) : 0; }
  const w = Math.ceil(pad * 2 + wb + gap + wr);
  if (fresh) { cv.width = L.fn ? Math.ceil(w * 1.3 + 40) : w; cv.height = H; }
  else if (L.pool && typeof labelPool === 'function') labelPool(L, cv, ctx, w, H);
  else if (w > cv.width) return false;
  else ctx.clearRect(0, 0, cv.width, H);
  const [col, acc] = LBL_STYLE[cls] || LBL_STYLE[''];
  ctx.save(); rr(ctx, 0, 0, w, H, 8); ctx.clip();
  ctx.fillStyle = cls === 'tip' ? 'rgba(10,19,34,0.97)' : 'rgba(3,8,16,0.82)'; ctx.fillRect(0, 0, w, H);
  if (acc) { ctx.fillStyle = acc; ctx.fillRect(0, 0, 5, H); }
  ctx.restore();
  ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  if (fresh) ctx.font = fb; else setFont(ctx, fb);
  ctx.fillText(bold, pad, H / 2 + 1);
  if (fresh) ctx.font = fr; else setFont(ctx, fr);
  ctx.fillText(rest, pad + wb + gap, H / 2 + 1);
  return { cls, w };
}
//#part labelTex
function labelTex(L) {
  if (L.ltex) return L.ltex;
  // (v235) drawn on the CPU (willReadFrequently): its upload to the card is then a plain copy; a canvas drawn on the
  // GPU stalled a headset's GPU on each upload (labelPaint's getContext gets this same context)
  const cv = document.createElement('canvas');
  cv.getContext('2d', { willReadFrequently: true });
  const p = labelPaint(L, cv, true), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  return (L.ltex = { tex, cv, aspect: cv.width / cv.height, tip: p.cls === 'tip' });
}
//#part labelRedraw
// a label whose words changed (labelText): its picture drawn again in place; too long for its canvas, dropped and made again
function labelRedraw(L) {
  const o = L.ltex;
  if (!o) return;
  if (labelPaint(L, o.cv, false)) o.tex.needsUpdate = true; else dropSprite(L);
}
//#part labelSprite
// labels on top: a sprite turned to you, drawn over everything, beside its point
function labelSprite(L) {
  if (L.sprite) return L.sprite;
  const t = labelTex(L);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = t.tip ? 11 : 10;
  sp.userData.aspect = t.aspect;
  sp.center.set(-0.35 / sp.userData.aspect, 0.5);
  GL.world.add(compileLate(sp));
  return (L.sprite = sp);
}
//#part labelSign
// labels in 3D: a flat sign at the sprite's place and size, turned to you each frame, readable from both sides (a quad facing +z and one facing
// -z with its picture flipped, so its text never reads mirrored), in the scene's depth: what stands in front of it
// hides it, and it hides what is behind it (drawn first of the see-through things; its clear corners cut away)
function labelSign(L) {
  if (L.sign) return L.sign;
  const t = labelTex(L), a = 0.35 / t.aspect, b = a + 1;   // (in its width, as the sprite's centre)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, -0.5, 0, b, -0.5, 0, b, 0.5, 0, a, 0.5, 0, a, -0.5, 0, b, -0.5, 0, b, 0.5, 0, a, 0.5, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  const sg = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, alphaTest: 0.1 }));
  sg.renderOrder = -1;
  sg.userData.aspect = t.aspect;
  GL.world.add(compileLate(sg));
  return (L.sign = sg);
}
//#part dropSprite
function dropSprite(L) {
  if (!L) return;
  for (const k of ['sprite', 'sign']) {
    const o = L[k];
    if (!o) continue;
    if (o.parent) o.parent.remove(o);
    if (k === 'sign') o.geometry.dispose();
    o.material.dispose();
    L[k] = null;
  }
  if (L.ltex) { L.ltex.tex.dispose(); L.ltex = null; if (typeof pC === 'function') pC('labels: dropped'); }   // (T4: the studio's profile count; no story states pC)
  L.wt = 0;   // (made ahead again, where its set says it will show soon: xrUpdate)
}
//#part hideLabelXR
function hideLabelXR(L) { if (L.sprite) L.sprite.visible = false; if (L.sign) L.sign.visible = false; }
//#part placeLabelXR
function placeLabelXR(L, alpha, S) {
  // on top (a sprite), in 3D (a sign) or hidden, as the shell's setting says; the pointer's tip is always a sprite
  const m = L === XR.tip ? 'face' : XR.lm, fixed = m === 'fixed';
  if (alpha <= 0.001 || m === 'hidden') { hideLabelXR(L); return; }
  if (fixed ? L.sprite : L.sign) (fixed ? L.sprite : L.sign).visible = false;
  // (a story's labelFade, where it has one, fades a label too, not the pointer's tip: XR.camLocal is your head in the scene's frame)
  const sp = fixed ? labelSign(L) : labelSprite(L), o = L !== XR.tip && typeof labelFade === 'function' ? alpha * labelFade(L, XR.camLocal) : alpha;
  sp.visible = o > 0.01;
  sp.material.opacity = o;
  labelPos(L, sp.position);
  const hm = xrLabelH(sp);
  sp.scale.set(hm * sp.userData.aspect, hm, 1);
  if (fixed) {
    // upright and turned to you, about the vertical only (the rig's frame): a sign in the scene, not a sprite on top
    _fv.copy(sp.position).applyMatrix4(GL.world.matrix);
    sp.quaternion.copy(XR.signL).multiply(_fq.setFromAxisAngle(_xY, Math.atan2(XR.signH.x - _fv.x, XR.signH.z - _fv.z)));
  }
}
//#part xrLabelH
// a label's height in the world's units: 2.1 cm (at arm's length)
function xrLabelH() { return 0.021 / XR.R; }
//#part xrLabelH~2
// a label's height: the same size to the eye, near or far (life size: labels may be metres away)
function xrLabelH(sp) { return 0.021 * Math.max(1, sp.position.distanceTo(XR.camLocal)); }
//#part pickMemo
// (v224) a headset points each controller every frame: a ray that has not moved, over a scene that has not moved or
// changed, is not tested again (pickRay; fn(a, b) tests it). Its key: the ray, the world's and every set's matrices and
// what the story's pickSig(out) adds (what can be picked; false: test this ray); a story without pickSig tests every
// ray, as before. Two keys are kept, one a controller (a miss takes the place of the one used longer ago)
const PKM = { k: [[], []], r: [null, null], u: [0, 0], t: [], n: 0 };
function pickMemo(o, d, fn, a, b) {
  const K = PKM.t;
  K.length = 0;
  if (typeof pickSig !== 'function' || pickSig(K) === false) return fn(a, b);
  K.push(o.x, o.y, o.z, d.x, d.y, d.z);
  const W = GL.world.matrixWorld.elements;   // (indexed: for...of made garbage a controller a frame, M5)
  for (let i = 0; i < 16; i++) K.push(W[i]);
  for (let k = 0; k < SET_ORDER.length; k++) { const E = GL.sets[SET_ORDER[k]].group.matrixWorld.elements; for (let i = 0; i < 16; i++) K.push(E[i]); }
  for (let j = 0; j < 2; j++) {
    const P = PKM.k[j];
    if (P.length !== K.length) continue;
    let same = true;
    for (let i = 0; i < K.length && same; i++) same = P[i] === K[i];
    if (same) { PKM.u[j] = ++PKM.n; return PKM.r[j]; }
  }
  const j = PKM.u[0] <= PKM.u[1] ? 0 : 1, r = fn(a, b);
  PKM.t = PKM.k[j]; PKM.k[j] = K; PKM.r[j] = r; PKM.u[j] = ++PKM.n;
  return r;
}
//#part pickRay
function pickRay(o, d) {
  if (APP.mode !== 'explore') return null;
  _prc.set(o, d);
  return pickMemo(o, d, pickWith, _prc);
}

//#part xrController
// ----------------------------------------------------------- controllers --
function xrController(i) {
  const g = GL.renderer.xr.getController(i);
  const c = { i, g, src: null, hover: null, press: null, grab: null, wantPress: false, o: new THREE.Vector3(), d: new THREE.Vector3() };
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
  c.ray = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }));
  c.ray.renderOrder = 60;
  g.add(c.ray);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
  g.add(tip);
  c.dot = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
  c.dot.renderOrder = 61; c.dot.visible = false;
  GL.scene.add(c.dot);
  g.visible = false;
  g.addEventListener('connected', e => { c.src = e.data; c.ray.visible = e.data.targetRayMode !== 'screen'; });
  g.addEventListener('disconnected', () => { c.src = null; c.press = null; xrLetGo(c); c.hover = null; c.wantPress = false; c.dot.visible = false; });
  // presses are handled on the next frame, once the ray has its fresh pose; the trigger of a controller carrying the scene
  // or the panel presses nothing (it swaps the sticks: trigOnly, v270)
  g.addEventListener('selectstart', () => { c.wantPress = !trigOnly(c); });
  g.addEventListener('selectend', () => { if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); } xrRelease(c); });
  g.addEventListener('squeezestart', () => xrGrab(c, true));
  g.addEventListener('squeezeend', () => xrGrab(c, false));
  GL.scene.add(g);
  XR.ctrls.push(c);
}
//#part xrLetGo
// a hand lets go of what it holds (the grip up, the controller gone, locked meanwhile, the session over); a panel keeps
// the spin the sticks gave it with Free moving off for its next carry (XR.pSpin, v270)
function xrLetGo(c) { if (c.grab && c.grab.target === 'panel' && Number.isFinite(c.grab.ps)) { XR.pSpin = c.grab.ps; XR.pYaw = yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y); } c.grab = null; }
//#part buzz
function buzz(c, s, ms) {
  try {
    const a = c.src && c.src.gamepad && c.src.gamepad.hapticActuators;
    if (a && a[0] && a[0].pulse) a[0].pulse(s || 0.3, ms || 18);
  } catch (e) { /* no haptics */ }
}
//#part rayAngles
function rayAngles(c) {
  _xd.copy(c.d).applyQuaternion(_xq.copy(GL.rig.quaternion).invert());
  return [Math.atan2(_xd.x, -_xd.z), Math.asin(clamp(_xd.y, -1, 1))];
}
//#part startDrag
function startDrag(c) {
  const [az, el] = rayAngles(c), centre = _xp.setFromMatrixPosition(GL.world.matrixWorld);
  return { az, el, az0: az, el0: el, moved: false, k: Math.max(0.6, (c.o.distanceTo(centre) - XR.R) / XR.R) };
}
//#part dragGlobe
// dragging moves the globe surface along with the ray (explore mode only). A story that says XR_DRAG_LAT = true turns
// east-west by the ray's angle over max(0.3, cos(latitude)), as the three once hand-written stories did, so the surface
// point stays under the ray near the poles too; without it the turn is the ray's angle (every other story)
function dragGlobe(c, st) {
  const [az, el] = rayAngles(c);
  if (!st.moved) {
    if (Math.hypot(az - st.az0, el - st.el0) < 0.025) return;
    st.moved = true;
  }
  let da = az - st.az;
  da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI;
  const de = el - st.el;
  st.az = az; st.el = el;
  if (APP.mode !== 'explore') return;
  orbit.to = null;
  const kd = st.k / D2R;
  orbit.cur[0] -= da * kd / (typeof XR_DRAG_LAT !== 'undefined' && XR_DRAG_LAT ? Math.max(0.3, Math.cos(orbit.cur[1] * D2R)) : 1);
  orbit.cur[1] = clamp(orbit.cur[1] - de * kd, -80, 80);
}
//#part xrPress
function xrPress(c) {
  const h = c.hover;
  c.press = null;
  if (!h) return;
  if (h.kind === 'shell') { HOST.collab.press(c.i); return; }   // the shared room's panel, previews, calibration
  if (h.kind === 'panel') {
    const r = h.P.at(h.x, h.y);
    if (!r) return;
    c.press = { kind: 'panel', P: h.P, id: r.id, r };
    if (r.drag) { r.drag(h.x, h.y); buzz(c, 0.2, 12); }
  } else xrPressScene(c, h);
}
//#part xrPressScene
// the trigger on the scene: dragging it turns it (explore mode); let go unmoved, it clicks what it was on. (S3) A story's
// own kinds first: its xrPressOwn(c, h), where it states one, tests the hover's kind and says true when it took the
// press (dive's ladder, pass's sea; flock, robots and the tutorial take every press), and then nothing more happens here
function xrPressScene(c, h) {
  if (typeof xrPressOwn === 'function' && xrPressOwn(c, h)) return;
  c.press = Object.assign(startDrag(c), { kind: 'globe', i: h.i, pk: h.pk }); orbit.held = true;
}
//#part xrRelease
function xrRelease(c) {
  const p = c.press;
  c.press = null;
  if (!p) return;
  if (p.kind === 'panel') {
    if (p.r.drag) { if (typeof xrDragEnd === 'function') xrDragEnd(p.r); return; }   // (the studio's xrDragEnd: a drag's own end, its colour picker's)
    const h = c.hover;
    if (h && h.kind === 'panel' && h.P === p.P) {
      const r = h.P.at(h.x, h.y);
      // (a soft click at the button, unless the press made a sound of its own: the shell's rule for page buttons)
      if (r && r.id === p.id && r.fn) { buzz(c); const n = sfxN(); r.fn(); if (sfxN() === n) sfxPlay('click', 'world', h.point); }
    }
  } else xrReleaseScene(c, p);
}
//#part xrReleaseScene
// (S3) a press of the story's own kind let go: its xrReleaseOwn(c, p), where it states one, says true when it was its
// (dive's ladder, pass's sea); else a globe press ends, and unmoved it clicks: the story's xrClick(c, p) where it states
// one (lbi's protein and nmd's gene, picked by index), else the pick it was on (a dragged press clicks nothing)
function xrReleaseScene(c, p) {
  if (typeof xrReleaseOwn === 'function' && xrReleaseOwn(c, p)) return;
  if (p.kind === 'globe') orbit.held = false;
  if (!p.moved) { if (typeof xrClick === 'function') xrClick(c, p); else if (p.pk) { buzz(c); xrClickPick(p.pk); } }
}
//#part xrReleaseScene~2
function xrReleaseScene() {}
//#part xrGrab
function xrGrab(c, on) {
  xrLetGo(c);
  const h = c.hover;
  if (!on || !h) return;
  if (XR.stories || h.menu || HOST.anchor.locked(h.kind)) return; // the Stories screen stays put, and so does an anchored place (in a shared room: only at its station, unless locked)
  if (h.kind !== 'panel' && xrGrabScene(c, h)) return;   // (the story's own: refused, or taken)
  // the scene is held by its placement point (where the view's target sits), so a still hand moves nothing; the sticks'
  // state from here (holdInit), Free moving as it is (a switch meanwhile takes it afresh: carry), the home place's facing
  // (qf: the scene's own axes, moving freely) and the panel's spin so far; this hand's trigger only swaps the sticks now
  const p0 = h.kind === 'panel' ? XR.panelGroup.getWorldPosition(new THREE.Vector3()) : GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff));
  c.grab = holdInit({ target: h.kind === 'panel' ? 'panel' : 'globe', q0: new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert(),
    o0: c.o.clone(), p0, reach: 1, r0: (h.kind === 'panel' ? XR.panelGroup.quaternion : XR.rot).clone(), free: XR.free, ps: +XR.pSpin || 0,
    qf: new THREE.Quaternion().setFromUnitVectors(_xz, _gh.copy(XR.globeBase).negate().normalize()) });
  trigFree(c);
  buzz(c, 0.4, 25);
}
//#part xrGrabScene
// the grip on the scene: the story may refuse it or take it (true), else the scene is carried
function xrGrabScene() { return false; }
//#part xrGrabScene~2
// life size, the scene stays where it is: only the panel moves
function xrGrabScene() { return true; }
//#part _gq
const _gq = new THREE.Quaternion(), _gv = new THREE.Vector3(), _gh = new THREE.Vector3(), _gr = new THREE.Quaternion();
//#part carry
// the grabbed object keeps its offset from the controller, so moving or turning your hand carries it (moving freely,
// it also turns with your hand, about it: what you hold stays in your hand). One hand carrying it, the sticks steer it
// (v270, as the studio's items: holdSticks; the owner, 3 December 2026): the size stick's up and down size the scene
// (XR.size, a quarter to four times as both grips allow, about its middle: xrPlace scales about the placement point), its
// left and right tilt it about its own axis that faces you; the push stick's up pushes it away along the carrying ray and
// its down pulls it in, its left and right spin it about its own upright axis. Its own axes are the scene's frame as
// placed (XR.rot times its home place's facing: not explore's view inside it, which is the content's own turn), its middle
// the placement point, where the hand holds it, and no turn or size moves it. The turn the sticks gave is G.sq, on the
// right of what the hand gives, so the hand's turning, the sticks, the size and the reach compose with no drift. Free
// moving off, both sticks' left and right spin it about its upright: a yaw in XR.rot (xrFace turns its facing by it), kept
// when it is let go and shared with the room as the station's turn. A panel: away, nearer and the spin, never a size or a
// tilt (with Free moving off its spin is G.ps, kept in XR.pSpin for the next carry)
function carry(c, dt) {
  const G = c.grab;
  if (HOST.anchor.locked(G.target === 'panel' ? 'panel' : 'globe')) { xrLetGo(c); return; }   // locked meanwhile (a shared room's story lock: Lock this story)
  if (xrCarryScene(c, G, dt)) return;   // (something of the story's own in the hand)
  // both hands on the scene resize it (xrResize, once a frame); when one lets go, the other carries on from there
  if (G.target === 'globe') for (let i = 0; i < XR.ctrls.length; i++) { const o = XR.ctrls[i]; if (o !== c && o.grab && o.grab.target === 'globe' && o.src && o.g.visible) { if (c.i > o.i) xrResize(o, c); return; } }
  // taken afresh from what is shown now (no jump): after both hands, or Free moving switched during the carry
  if (G.two || G.free !== XR.free) {
    G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.reach = 1;
    if (G.target === 'globe') { G.p0.copy(GL.rig.localToWorld(_kv.copy(XR.globeBase).add(XR.globeOff))); G.r0.copy(XR.rot); }
    else { XR.panelGroup.getWorldPosition(G.p0); G.r0.copy(XR.panelGroup.quaternion); }
    G.free = XR.free; G.ps = +XR.pSpin || 0; G.qf.setFromUnitVectors(_xz, _kv.copy(XR.globeBase).negate().normalize());
    // (a panel switched to Free moving off keeps the yaw it shows, as the spin from facing you: v270 review)
    if (G.target !== 'globe' && !XR.free) { const p = XR.panelGroup.position; GL.rig.worldToLocal(_gh.copy(XR.head)); G.ps = yawOf(XR.panelGroup.quaternion, 0) - Math.atan2(_gh.x - p.x, _gh.z - p.z); }
    holdInit(G);
  }
  holdSticks(c);
  const globe = G.target === 'globe', sx = HS.sx, px = HS.px;
  // (the reach no further than the 4 m it may lie from the hand: a stick held on does not wind it up past that)
  if (HS.py) G.reach = clamp(G.reach * Math.exp(-HS.py * HOLD.push * dt), 0.15, Math.min(6, 4 / Math.max(1e-3, _gv.copy(G.p0).sub(G.o0).length())));
  if (globe && HS.sy) XR.size = clamp(XR.size * Math.exp(-HS.sy * HOLD.grow * dt), 0.25, 4);   // (the axes are negative up: up grows)
  _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);
  _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
  const lenMax = 4;
  if (_gv.length() > lenMax) _gv.setLength(lenMax);
  _gv.applyQuaternion(_gq).add(c.o);
  GL.rig.worldToLocal(_gv);
  if (globe) {
    XR.globeOff.copy(_gv).sub(XR.globeBase);
    if (!XR.free) { const a = (px + sx) * HOLD.turn * dt; if (a) XR.rot.multiply(_kq.setFromAxisAngle(_xY, a)).normalize(); return; }   // (pushed right: its near side goes right)
    const Hr = xrRigTurn(_gq, _gr);
    if (!px) G.spOn = false;
    if (!sx) G.tlOn = false;
    if (px || sx) {
      _kq.copy(Hr).multiply(G.r0).multiply(G.qf).multiply(G.sq);   // (its own axes as shown, in the rig's frame)
      // (each axis chosen as its stick leaves the dead zone, leaving out the one the other stick turns it about)
      if (px && !G.spOn) { ownUp(_kq, G.spA, sx && G.tlOn ? ownIdx(G.tlA) : -1); G.spOn = true; }
      if (sx && !G.tlOn) { ownFacing(_kq, _kv.copy(XR.globeBase).add(XR.globeOff), GL.rig.worldToLocal(_kh.copy(XR.head)), G.tlA, px && G.spOn ? ownIdx(G.spA) : -1); G.tlOn = true; }
      if (px) ownTurn(G.sq, G.spA, px * HOLD.turn * dt);   // (pushed right: its near side goes right)
      if (sx) ownTurn(G.sq, G.tlA, -sx * HOLD.turn * dt);   // (pushed right: clockwise seen from you)
    }
    XR.rot.copy(Hr).multiply(G.r0).multiply(G.qf).multiply(G.sq).multiply(_kq.copy(G.qf).invert());
    return;
  }
  XR.panelGroup.position.copy(_gv);
  const a = (px + sx) * HOLD.turn * dt;   // (a panel never tilts: both sticks' left and right spin it)
  if (XR.free) {   // held as it is: it may tilt
    const Hr = xrRigTurn(_gq, _gr);
    if (!a) G.spOn = false;
    else { if (!G.spOn) { ownUp(_kq.copy(Hr).multiply(G.r0).multiply(G.sq), G.spA, -1); G.spOn = true; } ownTurn(G.sq, G.spA, a); }
    XR.panelGroup.quaternion.copy(Hr).multiply(G.r0).multiply(G.sq);
    return;
  }
  G.ps += a;
  GL.rig.worldToLocal(_gh.copy(XR.head));
  XR.panelGroup.rotation.set(0, Math.atan2(_gh.x - _gv.x, _gh.z - _gv.z) + G.ps, 0); // keep it upright, facing you (turned by the sticks' spin)
}
//#part xrCarryScene
// a grab of the story's own (xrGrabScene) carried: true when it was one
function xrCarryScene() { return false; }
//#part xrResize
// both hands on the scene: it grows and shrinks with the distance between them (a quarter to four times the
// story's own size) and moves with their middle; moving freely, the line between them turns it about their middle
function xrResize(a, b) {
  const d = a.o.distanceTo(b.o);
  _gv.copy(a.o).add(b.o).multiplyScalar(0.5);
  GL.rig.worldToLocal(_gv);
  _gh.copy(b.o).sub(a.o).applyQuaternion(_gr.copy(GL.rig.quaternion).invert()).normalize();   // (in the rig's frame)
  const T = a.grab.two || (a.grab.two = b.grab.two = { d0: Math.max(0.05, d), s0: XR.size, m0: _gv.clone(), off0: XR.globeOff.clone(), l0: _gh.clone(), r0: XR.rot.clone() });
  XR.size = clamp(T.s0 * d / T.d0, 0.25, 4);
  XR.globeOff.copy(T.off0).add(_gv).sub(T.m0);
  if (!XR.free) return;
  _gq.setFromUnitVectors(T.l0, _gh);
  XR.rot.copy(_gq).multiply(T.r0);
  XR.globeOff.copy(XR.globeBase).add(T.off0).sub(T.m0).applyQuaternion(_gq).add(_gv).sub(XR.globeBase);
}
//#part HOLD
// ------------------------------------------------------------ the sticks --
// The sticks while one hand carries something, the studio's items since v269 and every story's scene and panel since v270
// (carry; the owner, 6 November and 3 December 2026): the SIZE stick (the left one) up sizes it up and down down, its left
// and right TILT it about its own axis that faces you; the PUSH stick (the right one) up pushes it away along the carrying
// ray and down pulls it in, its left and right SPIN it about its own upright axis; the carrying hand's trigger, held,
// swaps the two sticks' whole roles (and is then only that). A dead zone of 0.2, then the rate rises with the square of
// the push (holdDz): twice the size in 1.5 s, 90 degrees a second, the reach e^1.5 times a second. The parts HOLD to
// ownIdx are the studio's too (tools/studio/build.mjs pastes them into stories/studio.js): the same text in both
const HOLD = { dz: 0.2, grow: Math.LN2 / 1.5, turn: Math.PI / 2, push: 1.5 };
//#part holdDz
// a stick's value past the dead zone (-1 to 1, the square of the push past it)
const holdDz = v => { const m = (Math.abs(v) - HOLD.dz) / (1 - HOLD.dz); return m > 0 ? Math.sign(v) * m * m : 0; };
//#part holdTrig
// a hand's trigger held: a controller's (a tracked hand's pinch never swaps the sticks)
function holdTrig(c) {
  if (!c.src || c.src.hand) return false;
  const gp = c.src.gamepad, b = gp && gp.buttons && gp.buttons[0];
  return !!b && (!!b.pressed || b.value > 0.5);
}
//#part holdInit
// the sticks' own state on a carry, made as it is taken (no garbage a frame): the turn they gave so far (sq, in its own
// frame), the axes the spin and the tilt turn about (each chosen as its stick leaves the dead zone: spOn, tlOn), and
// whether the roles are swapped (sw)
function holdInit(G) { G.sq = new THREE.Quaternion(); G.spA = new THREE.Vector3(0, 1, 0); G.tlA = new THREE.Vector3(0, 0, 1); G.spOn = G.tlOn = false; G.sw = false; return G; }
//#part OWN_ORDER
// The turns about a thing's own axes, as small parts that read nothing of the studio's or a story's own state (a turn
// and places in, an axis out).
// ownNear: of a thing's three own axes (x, y, z turned by q, its turn in the room), leaving out the one numbered skip
// (0 x, 1 y, 2 z; -1 none), the one nearest the room direction d (unit), signed to point along it; into out (an axis in
// its own frame, +-1 on one of x, y, z); returns its number. Ties go to y, then z, then x (a later one must beat by 1e-9)
const OWN_ORDER = [1, 2, 0], _ow = new THREE.Vector3(), _oh = new THREE.Vector3(), _ou = new THREE.Vector3(), _oq = new THREE.Quaternion();
//#part ownNear
function ownNear(q, d, skip, out) {
  let best = 1, bd = -1, sg = 1;
  for (let n = 0; n < 3; n++) {
    const i = OWN_ORDER[n];
    if (i === skip) continue;
    const v = _ow.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(q).dot(d), m = Math.abs(v);
    if (m > bd + 1e-9) { bd = m; best = i; sg = v < 0 ? -1 : 1; }
  }
  out.set(best === 0 ? sg : 0, best === 1 ? sg : 0, best === 2 ? sg : 0);
  return best;
}
//#part ownUp
// SPIN's axis: its own upright one (nearest the room's vertical, pointing up); skip: an own axis left out (the one the
// other stick is turning it about, so the two never turn one axis), -1 none
const ownUp = (q, out, skip) => ownNear(q, _xY, skip === undefined ? -1 : skip, out);
//#part ownFacing
// TILT's axis: of the two others, the one nearest the line from its middle (mid) to the head (in the room), pointing at
// the head (the head at its very middle: as if along its own z); the others: all but its upright one, or but skip (the
// axis the other stick is spinning it about) when given
function ownFacing(q, mid, head, out, skip) {
  const up = skip >= 0 ? skip : ownNear(q, _xY, -1, _ou);
  _oh.copy(head).sub(mid);
  if (_oh.lengthSq() < 1e-12) _oh.set(0, 0, 1).applyQuaternion(q);
  return ownNear(q, _oh.normalize(), up, out);
}
//#part ownTurn
// a turn by a (radians) about an own axis, on the right of sq (the turn so far, in its own frame): that axis keeps its
// direction in the room
const ownTurn = (sq, axis, a) => (a ? sq.multiply(_oq.setFromAxisAngle(axis, a)) : sq);
//#part ownIdx
// an own axis's number (0 x, 1 y, 2 z)
const ownIdx = v => (v.x ? 0 : v.y ? 1 : 2);
//#part steers
// The stories' own parts of the sticks (v270): steers to holdSticks. The studio has its own of the same names (its items,
// groups and paint mode: tools/studio/engine/e8_xr.js) and pastes none of these.
// What a hand carries that the sticks steer: the scene or the panel (not something of the story's own: the pass story's sea)
const steers = c => !!(c.grab && (c.grab.target === 'globe' || c.grab.target === 'panel'));
//#part stkCarry
// a controller (a tracked hand has no stick) carrying what the sticks steer: explore mode's stick and the dive's zoom wait
// meanwhile, on the other hand too (XR.ctrls.some(stkCarry): the function itself, no closure a frame)
const stkCarry = c => steers(c) && !!c.src && !c.src.hand && !!c.src.gamepad;
//#part trigOnly
// the carrying controller's trigger is only a modifier (it swaps the sticks): it presses, drags and picks nothing then
// (xrController, xrPoint). A tracked hand's pinch works as before
const trigOnly = c => stkCarry(c);
//#part trigFree
// as a carry begins: what this controller's trigger had begun is dropped, so nothing fires when it comes up (an explore
// drag ends as if moved: no click or pick; a press on the panel, a slider's drag too, is let go of)
function trigFree(c) {
  if (!c.src || c.src.hand || !c.src.gamepad) return;
  const p = c.press;
  c.press = null; c.wantPress = false;
  if (p && p.kind !== 'panel') { p.moved = true; xrReleaseScene(c, p); }
}
//#part holdStick
// the stick of the controller in that hand (src.handedness: 'left', 'right') into out ({ x, y }, past the dead zone), for
// the carry of hand c: zero when there is none, it is a tracked hand or has no gamepad, the shell's controllers' holder
// claims it (HOST.extras, v373: an extra's spaceship flies with it; none on an older shell), or it carries something else itself (both hands on the scene never come here: xrResize)
function holdStick(c, side, out) {
  out.x = out.y = 0;
  let k = null;
  for (let i = 0; i < XR.ctrls.length; i++) { const x = XR.ctrls[i]; if (x.src && x.g.visible && x.src.handedness === side) { k = x; break; } }
  const gp = k && !k.src.hand && k.src.gamepad;
  if (!gp || !gp.axes || gp.axes.length < 4 || (HOST.extras && HOST.extras.claims && HOST.extras.claims(k.src, 'stick')) || (k !== c && k.grab && k.grab.target !== c.grab.target)) return out;
  out.x = holdDz(gp.axes[2]); out.y = holdDz(gp.axes[3]);
  return out;
}
//#part HS
// what the sticks give this frame (holdSticks): the size stick's left-right and up-down, the push stick's (sx, sy, px,
// py), and the scratch the carry works with (no garbage a frame)
const HS = { sx: 0, sy: 0, px: 0, py: 0 }, _hsL = { x: 0, y: 0 }, _hsR = { x: 0, y: 0 }, _kq = new THREE.Quaternion(), _kv = new THREE.Vector3(), _kh = new THREE.Vector3();
//#part holdSticks
// once a frame, by the carrying hand (carry): the two sticks into HS, the roles swapped while its trigger is held (each
// turn's axis then chosen afresh). Nothing for a tracked hand, nor while both hands hold the scene. While the sticks move
// you (the shell's, xrWalking) the shell leaves only the carrying controller's own stick to the story: only that one
// counts then, in its side's role (the left sizes and tilts, the right pushes and spins), swapped by its trigger, and the
// other one goes on moving you
function holdSticks(c) {
  HS.sx = HS.sy = HS.px = HS.py = 0;
  const G = c.grab;
  if (!G || !c.src || c.src.hand || !c.src.gamepad || G.two) return HS;
  const sw = holdTrig(c);
  if (sw !== !!G.sw) { G.sw = sw; G.spOn = G.tlOn = false; }
  if (xrWalking()) {
    const left = c.src.handedness === 'left', k = holdStick(c, c.src.handedness, left ? _hsL : _hsR);
    if (left !== sw) { HS.sx = k.x; HS.sy = k.y; } else { HS.px = k.x; HS.py = k.y; }
    return HS;
  }
  const L = holdStick(c, 'left', _hsL), R = holdStick(c, 'right', _hsR), S = sw ? R : L, P = sw ? L : R;
  HS.sx = S.x; HS.sy = S.y; HS.px = P.x; HS.py = P.y;
  return HS;
}
//#part XR_HOME
// --------------------------------------------------- the Stories screen --
// The Stories screen is the shell's (HOST.home api 2, its hosted mode, v270): pressing Stories in a story shows the same
// cards as the start page's headset screen. The story calls the home once a frame, as the last thing of xrBegin (its rays
// have asked the shell's first: homeRay), with these hooks: whether the screen is open here (XR.stories), whether the
// story has run (Resume or Start), the frame the cards hang on (GL.rig), Back (xrLandingClose) and what each hand points
// at (the very point the shell's ray gave it: the card it lights)
const XR_HOME = { open: () => XR.on && !!XR.stories, inStory: () => !!XR.inStory, rig: () => GL.rig,
  back: () => xrLandingClose(), hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.hover.point : null; } };
//#part xrHomeOK
// a shell whose home hosts the Stories screen; without one (only a broken cache: index.html pins home.js) a story in a
// headset shows no Stories button and no cards at an All stories circle, and opens at its start and plays
const xrHomeOK = () => !!(HOST.home && HOST.home.api >= 2 && typeof HOST.home.hosted === 'function');
//#part xrHome
function xrHome() { if (xrHomeOK()) try { HOST.home.hosted(XR_HOME); } catch (e) { /* the shell's: never the story's frame */ } }
//#part _xUp
// ---------------------------------------------------------------- frames --
const _xUp = new THREE.Vector3(0, 1, 0);
//#part xrBegin
function xrBegin(frame, dt) {
  XR.xf = frame;   // (this frame's XRFrame: a card's last strip stamps it, P.stf, so Sharp text's layer write waits for the next frame; engine.strips)
  xrSettings();
  const ref = GL.renderer.xr.getReferenceSpace();
  const pose = frame && ref ? frame.getViewerPose(ref) : null;
  if (pose) {
    const p = pose.transform.position, q = pose.transform.orientation;
    XR.head.set(p.x, p.y, p.z); XR.headQ.set(q.x, q.y, q.z, q.w);
    if (XR.needRecenter) { if (!HOST.anchor.held()) xrRecenter(); XR.needRecenter = false; } // an anchored place stays put
    // anchored: the spot in the room carries the frame that holds the panels, the Stories screen and the scene
    // (asked only once the headset has a pose, so a new anchor goes where things really are)
    const A = HOST.anchor.frame(frame, ref);
    if (A) { GL.rig.position.fromArray(A.p); GL.rig.quaternion.setFromAxisAngle(_xUp, A.yaw); }
    // in a shared room no Stories screen: a story is reached by walking into its station's circle, and at its station it
    // is the station's (a shell without HOST.room.away: only there); leaving the room brings it back, as for a new wearer
    const roomOnly = xrRoomOnly();
    if (XR.inRoom && !roomOnly) xrFreshStart();
    XR.inRoom = roomOnly;
    // (at an All stories circle its cards are the Stories screen, opened as the panel's Stories button opens it, and they
    // close once a story is picked there or the headset walks into another circle; a shell whose home cannot host them:
    // no cards, the story shows)
    if (xrCards() && !XR.stories && xrHomeOK()) { XR.stories = true; XR.inStory = false; XR.kbd.open = false; APP.playing = false; }
    if (XR.stories && !xrCards() && (roomOnly || (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();
  }
  xrPosed(frame, ref, pose);
  const bl = XR.session && XR.session.renderState.baseLayer;
  if (bl) {
    if (bl.framebufferHeight) XR.viewH = bl.framebufferHeight;
    if (!XR.fov) {
      XR.fov = true;
      try { if ('fixedFoveation' in bl) bl.fixedFoveation = 0.5; } catch (e) { /* not supported */ }
    }
  }
  GL.rig.updateMatrixWorld(true);
  _xinv.copy(GL.world.matrixWorld).invert();
  for (let i = 0; i < XR.ctrls.length; i++) xrPoint(XR.ctrls[i], dt);   // (indexed loops in the per-frame parts: for...of made garbage a frame, M5)
  // away from its station in a shared room the story waits, silent (hidden in xrUpdate, not pointable in xrPoint); a
  // pause made here is not the room's (the shell takes no clock or state from a headset that is not at a station)
  if (xrAway() || xrCards()) { APP.playing = false; SLIDE.tail = null; }
  xrPointed(frame, ref);
  for (let j = 0; j < XR.panels.length; j++) {
    const P = XR.panels[j];
    let hv = null;
    for (let i = 0; i < XR.ctrls.length; i++) {
      const c = XR.ctrls[i];
      if (c.hover && c.hover.kind === 'panel' && c.hover.P === P) { const r = P.at(c.hover.x, c.hover.y); if (r) hv = r.id; }
    }
    P.hover = hv;
  }
  xrHome();   // (last: the shell's Stories screen hangs its cards on the rig, lights what the rays point at, shows or hides them)
}
//#part xrPosed
// once the head's pose is read (pose: null without one), before the panels are drawn: a story's own room or place
function xrPosed() {}
//#part xrPointed
// once the controllers have pointed (xrPoint): what a story's own pointing lights up
function xrPointed() {}
//#part xrUpdate
function xrUpdate(S) {
  // the Stories screen (the shell's cards: xrHome, v270) replaces the story's panels and hides the story
  const land = !!XR.stories, away = xrAway();   // (away from its station in a shared room: the story hidden, only the shell's things)
  // cards hidden: no story panel at all, in story and explore mode (the Stories screen, the shell's menu and its
  // clock stay, and its Story tab plays); cards in 3D: the panels stand in the scene, as the labels' signs do (the
  // labels have their own setting). And this story's panels (xrPanels): controls only keeps just the foot bar, hidden
  // neither
  const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden';
  XR.main.want = XR.main.mesh.visible = pv && pm === 'shown';   // (want: what xrUpdate shows; a panel it does not show is not drawn, panelTick)
  XR.foot.want = XR.foot.mesh.visible = pv && pm !== 'hidden';
  panelDepth(XR.main, XR.cm === 'fixed'); panelDepth(XR.foot, XR.cm === 'fixed');
  GL.world.visible = !land && !away;
  if (land !== XR.landShown) { XR.landShown = land; HOST.setUrl(land); }
  GL.rig.updateMatrixWorld(true);
  panelBackTick(XR.panelGroup, XR.panels);   // (plan row PB: the panels' backs, only while your head is behind them)
  XR.camLocal.copy(XR.head);
  GL.world.worldToLocal(XR.camLocal);
  // labels in 3D: each sign turns to you (placeLabelXR) from the world's frame back to the rig's, where your head is
  XR.signL.copy(GL.world.quaternion).invert();
  GL.rig.worldToLocal(XR.signH.copy(XR.head));
  const story = APP.mode === 'story', ts = story ? storyT(APP.t) : 0;
  // (S4's warm, 9 December 2026) a label made before it shows, hidden, one a frame (lw): its picture drawn and sent to the
  // card (compileLate) then, not on the frame it first shows (the zoom starter's organ names, seven pictures in one frame of
  // a headset; its protein's name, beside the dithered surface's link). A timed label any time before its time where its
  // set says labelsAhead (a zoom: a chip or a seek may put its view at any level, and it has a timed label or so a beat);
  // a set label once its set says it will show soon (its warm(S): a zoom's next level), made once (wt). A label with no
  // words takes no turn: a fixed one is never made ahead, one whose words come later (its text a function, read at most
  // ten times a second, labelText) is made once they have come. One that cannot be made ahead (its words or picture
  // throw) is left to be made as it shows, as before, and never tried ahead again (ah, wt): the failure stays where it
  // was, on the frame it shows, not on every frame from the first. Other stories' labels are made as they show, as before
  let lw = XR.lm === 'hidden';
  for (let i = 0; i < ST.labels.length; i++) {
    const L = ST.labels[i];
    if (!story) { hideLabelXR(L); continue; }
    const a = fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.sa || (L.sa = L.set + '_a')] > 0.5 ? 1 : 0);
    placeLabelXR(L, a, S);
    if (L.ah === undefined) L.ah = !!(GL.sets[L.set] && GL.sets[L.set].labelsAhead);
    if (lw || !L.ah || a > 0.001 || !(ts < L.tIn) || L.sprite || L.sign) continue;
    lw = true;
    try { (XR.lm === 'fixed' ? labelSign(L) : labelSprite(L)).visible = false; } catch (e) { L.ah = false; hideLabelXR(L); }
  }
  for (let i = 0; i < LBL.sets.length; i++) {
    const L = LBL.sets[i], a = setLabelAlpha(L, S);
    placeLabelXR(L, a, S);
    if (lw || a > 0.001 || !L.warm || L.wt || L.sprite || L.sign || !L.warm(S)) continue;
    try {
      if (L.fn && typeof labelText === 'function') labelText(L);
      if (L.none) { if (!L.fn) L.wt = 1; continue; }
      lw = true; L.wt = 1;
      (XR.lm === 'fixed' ? labelSign(L) : labelSprite(L)).visible = false;
    } catch (e) { lw = true; L.wt = 1; hideLabelXR(L); }
  }
  for (let i = 0; i < LBL.extra.length; i++) {
    const L = LBL.extra[i];
    if (!story) placeLabelXR(L, xrExtraAlpha(L), S);
    else hideLabelXR(L);
  }
  xrTip(S);
  const now = performance.now();
  XR.landN = 0;   // (the Stories screen's cards drawn for the first time this frame: panelTick)
  // (a panel kept hidden, P.want false, returns at once in panelTick but for the story's two: only those are called)
  for (let i = 0; i < XR.panels.length; i++) { const P = XR.panels[i]; if (P.want !== false || P === XR.main || P === XR.foot) panelTick(P, now); }
}
//#part xrExtraAlpha
// how much an explore label of the story's own (LBL.extra) shows in the headset
function xrExtraAlpha() { return 1; }

//#part xrClickPick
// ---------------------------------------------------------- explore glue --
function xrClickPick(pk) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  choosePick(pk);
}
//#part xrMinD
// how close the headset may zoom (the scene's middle, in the view's units): a story's own nearest distance now where it
// states one (xrMinNear(): a number, 0 for none; endo, nmd and pet: 5 cm while life size), else its stated XR_NEAREST,
// else as close as the scene's own closest view (the views of the set XR_MIN_SET names where a story states one, else of
// X.scene's set; a view named XR_MIN_SKIP left out: cdk5's standing inside), else 0.9 (closer, the scene would surround
// your head)
const xrMinD = () => {
  const n = typeof xrMinNear === 'function' ? xrMinNear() : 0;
  if (n) return n;
  if (typeof XR_NEAREST === 'number') return XR_NEAREST;
  const sk = typeof XR_MIN_SKIP === 'string' ? XR_MIN_SKIP : null;
  return Math.min(0.9, ...Object.entries(GL.sets[typeof XR_MIN_SET === 'string' ? XR_MIN_SET : X.scene].cam || {}).filter(([k]) => k !== sk).map(([, v]) => +v[2] || 9));
};
//#part xrZoom
// the footer's Zoom: the distance from the scene's middle times f, from xrMinD out to a story's stated XR_FARTHEST, else
// 40 (as the thumbstick, xrSticks)
function xrZoom(f) {
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = c.slice(); orbit.to[2] = clamp(c[2] * f, xrMinD(), typeof XR_FARTHEST === 'number' ? XR_FARTHEST : 40);
  orbit.t0 = performance.now();
}

//#part xrMsg
// --------------------------------------------------------------- session --
function xrMsg(text) {
  const el = $('#xrmsg');
  el.textContent = text; el.style.display = 'block';
  clearTimeout(xrMsg.t);
  xrMsg.t = setTimeout(() => { el.style.display = 'none'; }, 6000);
}
//#part xrStart
async function xrStart(mode) {
  if (XR.session || !navigator.xr) return;
  let session;
  try {
    session = await (HOST.xr.request ? HOST.xr.request(mode) : navigator.xr.requestSession(mode, { optionalFeatures: HOST.xr.features(mode) }));
  } catch (err) {
    HOST.landingVR = false;
    xrMsg(`Could not start ${mode === 'immersive-ar' ? 'AR' : 'VR'}: ${err && err.message ? err.message : err}`);
    return;
  }
  XR.session = session; XR.mode = mode;
  HOST.session = session; HOST.mode = mode;
  session.addEventListener('visibilitychange', xrVisibility);
  xrEnterScene();
  try {
    GL.renderer.xr.setReferenceSpaceType('local');
    await GL.renderer.xr.setSession(session);
    const ref = GL.renderer.xr.getReferenceSpace();
    if (ref && ref.addEventListener) ref.addEventListener('reset', xrOnReset);
    if (typeof xrFloor === 'function') xrFloor(session);   // (the studio's xrFloor: the session's local floor asked for)
  } catch (err) {
    console.error(err);
    xrMsg('Could not start the headset view: ' + (err && err.message ? err.message : err));
    try { await session.end(); } catch (e) { /* already ended */ }
    if (XR.on) xrEnded();
  }
}
//#part xrOnReset
// the reference space was reset (the headset recentred): the scene comes in front of you again; then what a story asked
// to hear with xrOn('reset', fn), given the event (robots: the room comes again in new coordinates)
function xrOnReset(ev) { XR.needRecenter = true; for (const f of (XR.ons && XR.ons.reset) || []) f(ev); }
//#part xrEnterScene
function xrEnterScene() {
  XR.stories = false;
  XR.on = true; XR.needRecenter = true; XR.fov = false; XR.tipI = -1;
  XR.free = xrFreeOn(); XR.lm = xrLabelMode(); XR.cm = xrCardMode();   // (as the shell has them: nothing to turn off or on at the first frame)
  document.body.classList.add('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  XR.clear = !(XR.session.environmentBlendMode && XR.session.environmentBlendMode !== 'opaque') && XR.mode !== 'immersive-ar';
  applyTheme();
  xrStars(true);
  for (const P of XR.panels) { P.mesh.visible = true; P.last = ''; }
  XR.kbd.open = false;
  xrOnEnter();
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.o = -1;
  // every headset session starts the story from the top; entered from the start screen, it shows the Stories menu first
  // (not in a shared room: there a story is reached by walking into its station's circle)
  XR.inRoom = xrRoomOnly();
  const fromStart = (HOST.picking || HOST.landingVR) && !XR.inRoom;
  HOST.landingVR = false;
  HOST.closePicker();
  // (a shell whose home cannot host the Stories screen: the story opens at its start and plays)
  if (fromStart && xrHomeOK()) { APP.enterStory(0); APP.playing = false; XR.stories = true; XR.inStory = false; audioSync(); }
  else if (fromStart) { APP.enterStory(0); XR.inStory = true; APP.playing = APP.mode === 'story'; audioSync(); }
  else { XR.inStory = true; if (APP.mode === 'story') APP.playing = true; } // already in a story: carry on where you were
  $('#tip').style.opacity = 0;
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.el.style.opacity = 0;
  if (document.fonts && !XR.fontOK) {
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => {
      XR.fontOK = 1; TXW.clear();   // (v289: the text memo's widths measured again in the font now in, in the same tick)
      if (typeof xrFontsIn === 'function') xrFontsIn();   // (a story's own, stated: nothing does now)
      [...ST.labels, ...LBL.sets, ...LBL.extra].forEach(dropSprite);
    }).catch(() => {});
  }
}
//#part xrOnEnter
// a headset session begins (xrEnterScene): what a story asked to hear with xrOn('enter', fn) (its own headset state from
// the page's)
function xrOnEnter() { for (const f of (XR.ons && XR.ons.enter) || []) f(); }
//#part xrStars
// the stars in the headset (on) and back on the page: in a headset bigger, and only in VR
function xrStars(on) {
  if (on) { GL.stars.visible = XR.clear; GL.stars.material.size = 2.2; }
  else { GL.stars.visible = true; GL.stars.material.size = 1.3; }
}
//#part xrStars~2
// no stars here (a sky or a room of the story's own): they stay hidden
function xrStars(on) {
  if (on) GL.stars.material.size = 2.2;
  else GL.stars.visible = false;
}
//#part xrStars~3
// the stars in the headset: only in VR, faint (a tenth); never on the page (the tutorial)
function xrStars(on) {
  if (on) { GL.stars.visible = XR.clear; GL.stars.material.size = 2.2; }
  else GL.stars.visible = false;
}
//#part xrStars~4
// no stars at all (a story that has none: robots)
function xrStars() {}
//#part XR_AWAY_MS
// Headset taken off (or put to sleep) for more than a few seconds: treat the next
// wearer as a new visitor. Restart the story and place everything in front of them
// (when anchored, everything stays at its spot in the room).
const XR_AWAY_MS = 3000;
//#part xrVisibility
function xrVisibility() {
  const v = XR.session && XR.session.visibilityState;
  if (v === 'hidden') { if (!XR.hiddenAt) XR.hiddenAt = performance.now(); }
  else if (v === 'visible' && XR.hiddenAt) {
    const away = performance.now() - XR.hiddenAt;
    XR.hiddenAt = 0;
    if (away > XR_AWAY_MS) xrFreshStart();
  }
  audioSync();
}
//#part xrFreshStart
function xrFreshStart() {
  XR.kbd.open = false; XR.kbd.q = '';
  for (const c of XR.ctrls) { c.press = null; xrLetGo(c); c.wantPress = false; }
  XR.pSpin = 0;   // (a new wearer's panel carry starts with no spin of the last wearer's, in a room too: v270 review)
  if (typeof xrFreshHome === 'function') xrFreshHome(); else xrLifeHome();   // (the studio's xrFreshHome in place of its walk going home)
  // in a shared room the story and its place stay (at its station the room's clock and state go on applying; away from
  // one a new wearer walks up to a station: no Stories screen in a room)
  if (HOST.collab.mine() || xrRoomOnly()) { lastNow = 0; return; }
  APP.enterStory(0);
  // a new wearer lands in the Stories screen (a shell whose home cannot host it: the story from its start, playing)
  if (xrHomeOK()) { APP.playing = false; XR.stories = true; XR.inStory = false; } else { XR.inStory = true; APP.playing = APP.mode === 'story'; }
  audioSync();
  XR.needRecenter = true; // uses the new wearer's head position and direction on the next frame
  lastNow = 0;
}
//#part xrAdopt
// a story picked inside the headset takes over the running session
function xrAdopt() {
  XR.session = HOST.session; XR.mode = HOST.mode;
  XR.session.addEventListener('visibilitychange', xrVisibility);
  XR.ctrls.forEach((c, i) => { const s = HOST.inputs[i]; if (s) { c.src = s; c.ray.visible = s.targetRayMode !== 'screen'; } });
  xrEnterScene();
  // keep the scene and the panel where they were in the story before
  const p = HOST.xrPose;
  if (p) {
    XR.needRecenter = false;
    GL.rig.position.copy(p.rp); GL.rig.quaternion.copy(p.rq);
    XR.globeOff.copy(p.off); XR.size = p.s || 1; xrSceneRot(p.rot || p.q);
    xrPanelPose(p.pp, p.pr, p.pq);
  }
  const ref = GL.renderer.xr.getReferenceSpace();
  if (ref && ref.addEventListener) ref.addEventListener('reset', xrOnReset);
  if (typeof xrFloor === 'function') xrFloor(XR.session);   // (the studio's xrFloor, as in xrStart)
}
//#part xrFloor
// (T4, v290: the studio's real floor; no story takes it yet) the session's local-floor, asked for once the session is set
// (xrStart) or taken over (xrAdopt): XR.floorSpace (null till it comes, or refused), its height XR.floorY (null: unknown).
// A taker states xrFloor by taking it, calls xrFloorRead(frame, ref) each session frame (a story: from xrPosed) and places
// its scene on XR.floorY where known (null or undefined: a standing eye height, 1.6 m, under its rig); it clears
// XR.floorSpace and XR.floorY in its xrEnded (the shared xrEnded leaves them; the studio's own xrEnded clears them).
// XR.floorReal: the real floor as last read (V1c: XR.floorY is the bench's fixed floor while its fixed view holds,
// xrFloorRead)
function xrFloor(session) {
  XR.floorSpace = null; XR.floorY = null; XR.floorReal = null;
  if (!session || !session.requestReferenceSpace) return;
  session.requestReferenceSpace('local-floor').then(s => { if (XR.session === session) XR.floorSpace = s; }, () => { /* none: 1.6 m under the eyes */ });
}
//#part xrFloorRead
// (T4, v290: with xrFloor) the real floor's height in the local space ref, from XR.floorSpace in this XRFrame (XR.floorReal;
// a pose that throws forgets the space), and the floor the scene stands on, XR.floorY: the real one, except (V1c, 9 December
// 2026) while the headset bench's fixed view holds (HOST.xr.benchViewOn, v233; bench mode only), when it is that view's own
// floor, y = 0 in three.js's space, 1.6 m under the head it places whatever the rig's height (the null default stands a
// scene 1.6 m under the rig: the same only while the rig is at the head, as a placement puts it). The real floor's pose
// is read in three.js's own space (the shell answers only rays, grips and joints from the fixed view's: index.html,
// dress), so in the fixed view it gave a number from wherever the session began, and the studio's scene stood 3.6 to
// 4.2 m under the bench's head on the Quests, by headset and by day. Let go (the job's end, view asis), the real floor
// again on the next frame; outside bench mode the floor is always the real one
function xrFloorRead(frame, ref) {
  if (XR.floorSpace) { try { const fp = frame.getPose(XR.floorSpace, ref); if (fp) XR.floorReal = fp.transform.position.y; } catch (e) { XR.floorSpace = null; } }
  XR.floorY = HOST.xr && HOST.xr.benchViewOn && HOST.xr.benchViewOn() ? 0 : XR.floorReal === undefined ? null : XR.floorReal;
}
//#part xrEnded
function xrEnded() {
  if (!XR.on) return;
  const away = xrAway();   // (asked while the session is still the shell's)
  XR.on = false; XR.session = null; XR.mode = null; XR.hiddenAt = 0;
  XR.xf = null;   // (the session's last XRFrame forgotten: a card's send still pending, P.upw, goes at its next look; engine.split)
  HOST.session = null;
  document.body.classList.remove('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.scale.setScalar(1);
  for (const P of XR.panels) P.mesh.visible = false;
  for (const c of XR.ctrls) { c.g.visible = false; c.dot.visible = false; c.press = null; xrLetGo(c); c.hover = null; c.src = null; }
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) { hideLabelXR(L); L.o = -1; }
  if (XR.tip) dropSprite(XR.tip);
  XR.tip = null; XR.tipI = -1;
  XR.clear = true;
  xrStars(false);
  GL.world.visible = true;
  xrOnEnd();
  if (xrHomeOK()) try { HOST.home.detach(GL.rig); } catch (e) { /* the shell's */ }   // (the shell's Stories cards off this story's rig)
  // left the headset from the Stories screen, or away from a station in a shared room (its story hidden and paused
  // there): back to the Stories screen on the page
  if (XR.stories || away) { XR.stories = false; HOST.openPicker(); }
  applyTheme();
  resize();
}
//#part xrOnEnd
// the headset session is over (xrEnded): what a story asked to hear with xrOn('end', fn) (its own headset state put back
// for the page)
function xrOnEnd() { for (const f of (XR.ons && XR.ons.end) || []) f(); }
//#part xrOnEnd~2
// (the cap that kept the scene clear of your head starts afresh: xrCap; then the story's xrOn('end', fn), as xrOnEnd)
function xrOnEnd() { XR.cap = 0; for (const f of (XR.ons && XR.ons.end) || []) f(); }
//#part xrOn
// what a story hears of the headset, instead of replacing a part: xrOn(name, fn) calls fn at each 'enter' (a session
// begins, after xrEnterScene's own lines: xrOnEnter), 'end' (it is over, after xrEnded's: xrOnEnd) and 'reset' (the
// reference space was reset, after XR.needRecenter is set, with the event: xrOnReset), in the order given.
// More names may follow; a name nobody fires is kept and never called. The listeners live on this story's XR, so a
// story change takes them with it
function xrOn(name, fn) { const L = XR.ons || (XR.ons = {}); (L[name] || (L[name] = [])).push(fn); }
//#part xrSetup
function xrSetup() {
  XR.raycaster = new THREE.Raycaster();
  // panel 0.62 m wide, about 40 degrees to the left and facing you
  const mw = 0.62, px = -0.56, py = 0.04, pz = -0.86, yaw = Math.atan2(-px, -pz);
  XR.main = makePanel(1024, 1200, mw, drawMain, sigMain);
  XR.foot = makePanel(1024, 176, mw, drawFoot, sigFoot);
  // (v236) what changes each second in a story (sigFoot after \u0001: the clock, the track, its knob, the chapter's name) is
  // in this band, so the second's tick sends only it (panelSend), not the whole footer
  XR.foot.tick = [316, 30, 708, 104];
  XR.panelGroup = new THREE.Group();
  XR.panelHome = { p: new THREE.Vector3(px, py, pz), yaw };
  XR.panelGroup.position.copy(XR.panelHome.p); XR.panelGroup.rotation.y = yaw;
  GL.rig.add(XR.panelGroup);
  XR.foot.mesh.position.set(0, -(mw * 1200 / 1024) / 2 - 0.012 - (mw * 176 / 1024) / 2, 0);
  for (const P of [XR.main, XR.foot]) { XR.panelGroup.add(P.mesh); XR.panels.push(P); }
  XR.panelMeshes = XR.panels.map(P => P.mesh);
  panelBack(XR.main); panelBack(XR.foot);   // (plan row PB: their plain backs, seen only from behind: panelBackTick)
  for (let i = 0; i < 2; i++) xrController(i);
  GL.renderer.xr.addEventListener('sessionend', xrEnded);
  $('#btnVR').addEventListener('click', () => xrStart('immersive-vr'));
  $('#btnAR').addEventListener('click', () => xrStart('immersive-ar'));
  if (!navigator.xr) {
    if (/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) xrMsg('Open this page over https:// to view it in VR.');
    return;
  }
  navigator.xr.isSessionSupported('immersive-vr').then(vr => {
    if (vr) $('#btnVR').hidden = false;
    // headsets support both; phones only AR, which this layout is not made for
    return navigator.xr.isSessionSupported('immersive-ar').then(ar => { if (ar && vr) $('#btnAR').hidden = false; });
  }).catch(() => {});
}

//#part xrTip
// what a controller points at in explore mode (its pick: pickText), labelled where the ray meets it. (v235) One tip
// is kept for the session (a label with room to spare, fn) and its words drawn again in place when the pick changes:
// a new canvas and texture at every change stalled a headset's GPU; pointing at nothing hides it
function xrTip(S) {
  let h = null;
  if (APP.mode === 'explore') for (let j = 0; j < XR.ctrls.length; j++) { const c = XR.ctrls[j]; if (c.hover && c.hover.kind === 'globe' && c.hover.pk) { h = c.hover; break; } }   // (indexed: M5)
  const id = h ? JSON.stringify(h.pk) + X.scene : '', now = performance.now();
  // (v236) new words at most every 100 ms (XR.tipT): a fast sweep changed them about 45 times a second, each a redraw and
  // upload of the tip's canvas and a missed frame; held, the tip keeps its last words (a hidden one stays hidden) and
  // takes the pointer's once the time is up
  if (id !== XR.tipI && (!h || now - XR.tipT >= 100)) {
    XR.tipI = id;
    if (h) XR.tipT = now;
    if (!h) { if (XR.tip) hideLabelXR(XR.tip); }
    // (the tip hangs in the set XR_PICK_SET names where a story states one, else X.scene's: cdk5's proteins are drawn in its net)
    else if (!XR.tip) XR.tip = { set: typeof XR_PICK_SET === 'string' ? XR_PICK_SET : X.scene, at: [0, 0, 0], txt: [...pickText(h.pk), 'tip'], fn: true };
    else { XR.tip.set = typeof XR_PICK_SET === 'string' ? XR_PICK_SET : X.scene; XR.tip.txt = [...pickText(h.pk), 'tip']; labelRedraw(XR.tip); }
  }
  if (h && XR.tip && XR.tipI) { GL.sets[XR.tip.set].group.worldToLocal(_xp.copy(h.point)); XR.tip.at = [_xp.x, _xp.y, _xp.z]; placeLabelXR(XR.tip, 1, S); }
}

//#part _prc
// ------------------------------------------------------------- picking --
// What a ray points at in explore mode (the story's pickWith), or null
const _prc = new THREE.Raycaster();
//#part xrPoint
function xrPoint(c, dt) {
  const g = c.g;
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; xrLetGo(c); return; }   // (a controller gone lets go)
  c.o.setFromMatrixPosition(g.matrix);
  c.d.set(0, 0, -1).transformDirection(g.matrix);
  let hit = null, dist = 2.5;
  // panels first: they are drawn on top of everything
  XR.raycaster.set(c.o, c.d);
  // (the panels on show gathered into one kept array and their hits into another, each frame: no new arrays or closures)
  const pv = XR.pvis || (XR.pvis = []), hs = XR.phits || (XR.phits = []);
  pv.length = 0; hs.length = 0;
  for (let i = 0; i < XR.panelMeshes.length; i++) if (XR.panelMeshes[i].visible) pv.push(XR.panelMeshes[i]);   // (indexed: M5)
  XR.raycaster.intersectObjects(pv, false, hs);
  // then the shared room's own things (its panel, the other stations, a calibration), if nearer than a panel
  const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);
  if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }   // (this panel in the shell's menu, its Story tab)
  else if (sh) { hit = sh; dist = sh.dist; }
  else if (xrAway()) hit = null;   // away from its station in a shared room: nothing of the story to point at
  else if (hs.length) {
    const h = hs[0];
    let P = null;
    for (let i = 0; i < XR.panels.length; i++) if (XR.panels[i].mesh === h.object) { P = XR.panels[i]; break; }
    hit = { kind: 'panel', P, x: h.uv.x * P.w, y: (1 - h.uv.y) * P.h, point: h.point };
    dist = h.distance;
  } else if (!XR.stories) {
    // (the story's scene, or nothing; (S4) a hit that carries its own ray length, dist, is drawn that long: flock's sky
    // at 6 m, the tutorial's floor in its set's frame)
    hit = xrSceneHit(c);
    if (hit) dist = hit.dist != null ? hit.dist : c.o.distanceTo(hit.point);
  }
  c.hover = hit;
  // a soft tick as the ray comes onto a button of the story's panels (as on the shell's menu), or (S4) onto what a story's
  // hit names by its tick key, hk (the tutorial's node: 'n' and its id)
  const hr = hit && hit.kind === 'panel' && hit.P.at(hit.x, hit.y), hk = hr && hr.fn ? XR.panels.indexOf(hit.P) + '.' + hr.id : (hit && hit.hk) || '';
  if (hk && hk !== c.hk) sfxPlay('hover', 'world', hit.point);
  c.hk = hk;
  if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); }   // (a carrying controller's trigger presses nothing: trigOnly)
  xrDrag(c);
  if (c.grab) carry(c, dt);
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  // thumbstick: spin and zoom the globe, out to XR_FARTHEST from its middle where a story states one, else 40 (not while the
  // sticks move you: the shell's, xrWalking; nor the right stick while
  // the shell's controllers' holder claims it (HOST.extras, v373: an extra's spaceship flying with it); nor while a controller carries the scene or the panel:
  // the sticks steer that, carry; nor on a headset that is not the presenter in a shared room's presenter mode: the
  // shell's HOST.room.sticksLocked, plan row PR)
  const gp = c.src.gamepad;
  if (gp) {
    const ga = gp.axes, ax = ga.length >= 4 ? ga[2] : 0, ay = ga.length >= 4 ? ga[3] : 0;   // (the axes read once)
    if (APP.mode === 'explore' && !c.press && !c.grab && !xrWalking() && !(HOST.extras && HOST.extras.claims && HOST.extras.claims(c.src, 'stick')) && xrSticks() && !XR.ctrls.some(stkCarry) &&
      !(HOST.room && HOST.room.sticksLocked && HOST.room.sticksLocked())) {
      if (Math.abs(ay) > 0.2) { orbit.to = null; orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ay * dt * 1.5), xrMinD(), typeof XR_FARTHEST === 'number' ? XR_FARTHEST : 40); }
      if (Math.abs(ax) > 0.2) { orbit.to = null; orbit.cur[0] -= ax * dt * 60; }
    }
  }
  c.ray.scale.z = dist;
  // the dot where the ray ends, facing you; (S4) a story that states xrDot(c, hit) draws it its own way and says true
  // (robots' dot lies on the floor), else as here
  if (hit) {
    c.dot.visible = true;
    c.dot.position.copy(hit.point);
    if (typeof xrDot !== 'function' || !xrDot(c, hit)) { c.dot.lookAt(XR.head); c.dot.scale.setScalar(0.005 * Math.max(0.3, c.dot.position.distanceTo(XR.head))); }
  } else c.dot.visible = false;
}

//#part xrBallHit
// the scene counts as a ball around the view's target; a pick counts if the ray passes close (pickRay): a pick with a
// point of its own is marked there (in the frame of the set XR_PICK_SET names where a story states one, else X.scene's),
// else the ball's surface
function xrBallHit(c) {
  const oL = _xa.copy(c.o).applyMatrix4(_xinv), dL = _xb.copy(c.d).transformDirection(_xinv);
  _xc.copy(oL).sub(XR.target);
  const b = _xc.dot(dL), disc = b * b - (_xc.lengthSq() - XR.hitR * XR.hitR);
  const t = disc > 0 ? -b - Math.sqrt(disc) : -1;
  const pk = pickRay(c.o, c.d);
  if (!(t > 0 || pk)) return null;
  const q = pk ? pickPos(pk) : null;
  if (q) _xp.set(q[0], q[1], q[2]).applyMatrix4(GL.sets[typeof XR_PICK_SET === 'string' ? XR_PICK_SET : X.scene].group.matrixWorld);
  else _xp.copy(dL).multiplyScalar(t > 0 ? t : Math.max(0, _xc.copy(XR.target).sub(oL).dot(dL))).add(oL).applyMatrix4(GL.world.matrixWorld);
  return { kind: 'globe', i: -1, pk, point: _xp.clone() };
}
//#part xrSceneHit
// what of the scene a controller points at (xrPoint, once no panel is nearer), or null
function xrSceneHit(c) { return xrBallHit(c); }
//#part xrDrag
// a press on the scene held: dragging turns it; (S3) any other press held, a panel's too, goes each frame to the story's
// xrDragOwn(c) where it states one, which tests its own kind (dive's ladder, pass's shark)
function xrDrag(c) { if (c.press && c.press.kind === 'globe') dragGlobe(c, c.press); else if (c.press && typeof xrDragOwn === 'function') xrDragOwn(c); }
//#part xrSticks
// whether the thumbstick spins and zooms the scene now (explore mode, nothing held)
function xrSticks() { return true; }
//#part xrTip~2
// nothing to point at in explore mode: no tip
function xrTip() {}
//#part xrTip~3
// (S2) the tip of a story whose ray picks by index (xrSceneHit~2: hit.i, -1 for none): its words the story's
// xrTipText(i) (the tip's lines, or null: nothing to label), its point the story's xrPickAt(i) (where pick i is drawn, in
// its set's frame), called each time the label is placed; the tip hangs in the set XR_PICK_SET names (else X.scene's).
// The same 100 ms rule (v236) and the one tip kept for the session (v235) as xrTip
function xrTip(S) {
  let i = -1;
  if (APP.mode === 'explore') for (let j = 0; j < XR.ctrls.length; j++) { const c = XR.ctrls[j]; if (c.hover && c.hover.kind === 'globe' && c.hover.i >= 0) { i = c.hover.i; break; } }   // (indexed: M5)
  const now = performance.now();
  if (i !== XR.tipI && (i < 0 || now - XR.tipT >= 100)) {
    XR.tipI = i;
    if (i >= 0) XR.tipT = now;
    const txt = i >= 0 ? xrTipText(i) : null, at = txt ? () => xrPickAt(i) : null;
    if (!txt) { if (XR.tip) hideLabelXR(XR.tip); }
    else if (!XR.tip) XR.tip = { set: typeof XR_PICK_SET === 'string' ? XR_PICK_SET : X.scene, at, txt, fn: true };
    else { XR.tip.at = at; XR.tip.txt = txt; labelRedraw(XR.tip); }
  }
  if (XR.tipI >= 0 && XR.tip) placeLabelXR(XR.tip, 1, S);
}
//#part xrSceneHit~2
// (S2) a story whose ray picks by index: the scene counts as a ball around the view's target; pick i (the story's
// pickRay(o, d) in the world's frame: an index, -1 for none) counts if the ray passes close, marked where the story's
// xrPickAt(i) says it is drawn in the set XR_PICK_SET names (else X.scene's), else the ball's surface: { kind, i, point }
function xrSceneHit(c) {
  const oL = _xa.copy(c.o).applyMatrix4(_xinv), dL = _xb.copy(c.d).transformDirection(_xinv);
  _xc.copy(oL).sub(XR.target);
  const b = _xc.dot(dL), disc = b * b - (_xc.lengthSq() - XR.hitR * XR.hitR);
  const t = disc > 0 ? -b - Math.sqrt(disc) : -1;
  const i = pickRay(oL, dL);
  if (!(t > 0 || i >= 0)) return null;
  if (i >= 0) { const q = xrPickAt(i); _xp.set(q[0], q[1], q[2]).applyMatrix4(GL.sets[typeof XR_PICK_SET === 'string' ? XR_PICK_SET : X.scene].group.matrix); }
  else _xp.copy(dL).multiplyScalar(t).add(oL);
  _xp.applyMatrix4(GL.world.matrixWorld);
  return { kind: 'globe', i, point: _xp.clone() };
}

//#part XR_NEAR
// ------------------------------------------------------------ keep clear --
// However close the view, the scene never comes nearer your eyes than XR_NEAR (metres): the scale a close view asks for
// is capped, smoothly, so that no visible part of a set that keeps clear (keepClear: its parts are drawn where their
// geometry says) passes through your head. Each object is sampled once, in its set's units: a point per XR_VOX cell of
// its surface (an instance as a ball round its place), gathered in clumps and the clumps in blocks; a block or clump that
// stays clear at this scale is passed over, and for the points of the others the largest safe scale is solved exactly.
// The sampling runs in slices between frames (xrPrep, from the start wherever WebXR is), so the headset never stalls on
// it; an object not sampled yet counts as its bounding ball. A set may say where an object is never drawn (as the
// junction's cut-away does): keepClear(o) returns a test (x, y, z, i) => drawn, for a point of the object and a vertex
// of its triangle, or nothing.
const XR_NEAR = 0.35, XR_VOX = 0.035;
//#part _xsm
const _xsm = new WeakMap(), _xh = new THREE.Vector3(), _xu = new THREE.Vector3(), _xw = new THREE.Matrix4(), _xo = new THREE.Matrix4(), _xr = new THREE.Matrix4(), _xs = new THREE.Matrix4();
//#part xrKey
const xrKey = o => (o.isInstancedMesh ? o : o.geometry);
//#part xrDrawn
const xrDrawn = o => (o.isMesh || o.isPoints || o.isLine) && !!o.geometry && !!o.geometry.attributes.position;
//#part xrSampler
// the sampler of one object, in slices (a generator: each step a few thousand points)
function* xrSampler(o, set) {
  const geo = o.geometry, pa = geo.attributes.position, P = pa.array, n = pa.count, group = set.group;
  const drawn = typeof set.keepClear === 'function' ? set.keepClear(o) : null;
  // the voxel in the object's own units, so every part of a set is sampled alike whatever its scale
  group.updateWorldMatrix(true, false); o.updateWorldMatrix(true, false);
  const e = _xs.copy(group.matrixWorld).invert().multiply(o.matrixWorld).elements;   // (its own matrix: xrClear holds _xo's)
  const v = XR_VOX / Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), rv = 0.5 * v;
  const cells = new Map(), pts = [];   // pts: x, y, z, radius
  let w = 0;   // work since the last slice
  // (cells keyed by 10 bits a side, so the keys stay small integers: a set's parts lie well within 1024 cells across)
  const add = (x, y, z, r, i) => { if (drawn && !drawn(x, y, z, i)) return; const k = (Math.round(x / v) & 1023) | (Math.round(y / v) & 1023) << 10 | (Math.round(z / v) & 1023) << 20; if (!cells.has(k)) { cells.set(k, 1); pts.push(x, y, z, r); } };
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  if (!o.isInstancedMesh && geo.boundingSphere.radius < 2 * v) pts.push(...geo.boundingSphere.center.toArray(), geo.boundingSphere.radius);   // a small part: its ball
  else if (o.isInstancedMesh) {
    const c = geo.boundingSphere.center, r = geo.boundingSphere.radius, I = o.instanceMatrix.array;
    for (let i = 0; i < o.count; i++) {
      const f = 16 * i, s = Math.sqrt(Math.max(I[f] * I[f] + I[f + 1] * I[f + 1] + I[f + 2] * I[f + 2], I[f + 4] * I[f + 4] + I[f + 5] * I[f + 5] + I[f + 6] * I[f + 6], I[f + 8] * I[f + 8] + I[f + 9] * I[f + 9] + I[f + 10] * I[f + 10]));
      pts.push(I[f] * c.x + I[f + 4] * c.y + I[f + 8] * c.z + I[f + 12], I[f + 1] * c.x + I[f + 5] * c.y + I[f + 9] * c.z + I[f + 13], I[f + 2] * c.x + I[f + 6] * c.y + I[f + 10] * c.z + I[f + 14], s * r);
    }
  } else {
    for (let i = 0; i < n; i++) { add(P[3 * i], P[3 * i + 1], P[3 * i + 2], rv, i); if (++w >= 1500) { w = 0; yield; } }
    // large triangles and long segments get points inside them too
    const ix = geo.index ? geo.index.array : null, st = o.isMesh ? 3 : o.isLineSegments ? 2 : 0, at = j => (ix ? ix[j] : j);
    const m = st ? Math.floor((ix ? ix.length : n) / st) : 0;
    const d2 = (i, j) => (P[i] - P[j]) ** 2 + (P[i + 1] - P[j + 1]) ** 2 + (P[i + 2] - P[j + 2]) ** 2;
    for (let f = 0; f < m; f++) {
      if (++w >= 1500) { w = 0; yield; }
      let a = 3 * at(st * f), b = 3 * at(st * f + 1), c = st === 3 ? 3 * at(st * f + 2) : b;
      // rows along the longest edge (a to b), from it to the far corner (c), each as long as the triangle is wide there
      if (d2(b, c) > d2(a, b) && d2(b, c) >= d2(a, c)) { const t = a; a = b; b = c; c = t; } else if (d2(a, c) > d2(a, b)) { const t = c; c = b; b = a; a = t; }   // (no array a triangle: v224)
      const L = Math.sqrt(d2(a, b));
      if (L < 2 * v) continue;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
      const q2 = c === b ? 0 : Math.ceil(Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / L / v);
      for (let j = 0; j <= q2; j++) {
        const t = q2 ? j / q2 : 0, q = Math.max(1, Math.ceil((1 - t) * L / v));
        const x0 = P[a] + t * wx, y0 = P[a + 1] + t * wy, z0 = P[a + 2] + t * wz, dx = (1 - t) * ux, dy = (1 - t) * uy, dz = (1 - t) * uz;
        for (let i = 0; i <= q; i++) add(x0 + dx * i / q, y0 + dy * i / q, z0 + dz * i / q, rv, a / 3);
        if ((w += q) >= 1500) { w = 0; yield; }
      }
    }
  }
  yield;
  // clumps of 4 x 4 x 4 cells, in blocks of 4 x 4 x 4 clumps, each with its middle and reach (points' own radii included)
  const cell = (x, s) => Math.floor(x / s) & 1023, keyOf = (i, s) => cell(pts[i], s) | cell(pts[i + 1], s) << 10 | cell(pts[i + 2], s) << 20;
  const blocks = new Map();
  for (let i = 0; i < pts.length; i += 4) {
    const kb = keyOf(i, 16 * v), kc = keyOf(i, 4 * v);
    let B = blocks.get(kb); if (!B) blocks.set(kb, B = new Map());
    let L = B.get(kc); if (!L) B.set(kc, L = []);
    L.push(i);
    if (++w >= 1500) { w = 0; yield; }
  }
  const ball = L => {   // the middle and reach of a list of balls [x, y, z, r]
    let cx = 0, cy = 0, cz = 0, r = 0;
    for (const b of L) { cx += b[0] / L.length; cy += b[1] / L.length; cz += b[2] / L.length; }
    for (const b of L) r = Math.max(r, Math.hypot(b[0] - cx, b[1] - cy, b[2] - cz) + b[3]);
    return [cx, cy, cz, r];
  };
  const ballAt = L => {   // the same for the points of pts at the indices L (v224: no array a point)
    let cx = 0, cy = 0, cz = 0, r = 0;
    for (const i of L) { cx += pts[i] / L.length; cy += pts[i + 1] / L.length; cz += pts[i + 2] / L.length; }
    for (const i of L) r = Math.max(r, Math.hypot(pts[i] - cx, pts[i + 1] - cy, pts[i + 2] - cz) + pts[i + 3]);
    return [cx, cy, cz, r];
  };
  const PT = new Float32Array(pts.length), CL = [], CE = [], BL = [], BE = [];
  let np = 0;
  for (const B of blocks.values()) {
    const cs = [];
    for (const L of B.values()) {
      for (const i of L) { const k = 4 * np++; PT[k] = pts[i]; PT[k + 1] = pts[i + 1]; PT[k + 2] = pts[i + 2]; PT[k + 3] = pts[i + 3]; }
      if ((w += L.length) >= 1500) { w = 0; yield; }
      const c = ballAt(L); CL.push(c[0], c[1], c[2], c[3]); CE.push(np); cs.push(c);
    }
    BL.push(...ball(cs)); BE.push(CE.length);
  }
  const top = BL.length ? ball(Array.from({ length: BL.length / 4 }, (_, j) => BL.slice(4 * j, 4 * j + 4))) : [0, 0, 0, 0];
  _xsm.set(xrKey(o), { P: PT, C: new Float32Array(CL), CE: new Uint32Array(CE), B: new Float32Array(BL), BE: new Uint32Array(BE), top });
}
//#part _xjob
// sampling in slices of about ms milliseconds, one object after another, until every object of the sets that keep clear
// has its sample (a part made later, such as the heart, is taken up when the headset meets it: xrClear says so)
let _xjob = null, _xdone = false;
//#part xrPrep
// (v236) load: true is the load's own step (xrLoadPrep), which passes over instanced objects (their places are set by the
// sets' updates, so they are sampled in the frames, quickly) and returns whether any other object is still to sample
function xrPrep(ms, load) {
  if (_xdone && !_xjob) return false;
  const t0 = performance.now();
  try {
    while (performance.now() - t0 < ms) {
      if (!_xjob) {
        let o = null, g = null;   // (g: its set)
        for (const k of SET_ORDER) if (GL.sets[k].keepClear && !o) GL.sets[k].group.traverse(c => { if (!o && xrDrawn(c) && !(load && c.isInstancedMesh) && !_xsm.has(xrKey(c))) { o = c; g = GL.sets[k]; } });
        if (!o) { if (!load) _xdone = true; return false; }
        _xjob = xrSampler(o, g);
      }
      if (_xjob.next().done) _xjob = null;
    }
  } catch (err) { console.warn('headset guard: sampling stopped', err); _xdone = true; _xjob = null; return false; }   // never every frame
  return true;
}
// (v236) the headset's sample of the sets that keep clear, as steps of the load (30 ms each, behind the loading card):
// in the frames it took 2 ms of every frame for the first seconds, and its garbage a long collection later
const xrLoadPrep = () => !!navigator.xr && typeof xrPrep === 'function' && SET_ORDER.some(k => GL.sets[k].keepClear) && xrPrep(30, true);
//#part xrClear
// the largest scale up to Rmax at which nothing of the sets that keep clear comes within XR_NEAR of the placement point
// (the rig's origin: where your head was when the scene was placed, never where it is now), with the view's target at
// (gx, gy, gz) in the rig's frame and the scene turned by q (the parts where they were last drawn)
function xrClear(gx, gy, gz, Rmax, q) {
  const wx = gx, wy = gy, wz = gz, c0 = wx * wx + wy * wy + wz * wz - XR_NEAR * XR_NEAR;
  if (c0 <= 0) return Rmax;   // the scene's middle is at the placement point: there is no keeping clear of it
  _xw.copy(GL.world.matrixWorld).invert();
  _xr.makeRotationFromQuaternion(q);
  let R = Rmax, m = null;
  // a ball (centre u per unit of scale out from the view's target, radius r per unit) as the scale grows: whether it stays
  // clear up to the scale reached so far (its centre's nearest pass, less its largest reach), and the scale where it stops
  const at = (C, j) => { const x = C[j], y = C[j + 1], z = C[j + 2]; return _xu.set(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]); };
  const clear = (u, r) => { const uu = u.lengthSq(), s = uu > 0 ? clamp(-(wx * u.x + wy * u.y + wz * u.z) / uu, 0, R) : 0; return Math.hypot(wx + s * u.x, wy + s * u.y, wz + s * u.z) - R * r >= XR_NEAR; };
  const solve = (u, r) => {   // the smallest root of |w + R u| = XR_NEAR + R r
    const A = u.lengthSq() - r * r, B = wx * u.x + wy * u.y + wz * u.z - XR_NEAR * r, D = B * B - A * c0, q = -B + Math.sqrt(Math.max(D, 0));
    if (D >= 0 && q > 0 && (A <= 0 || B < 0)) R = Math.min(R, c0 / q);
  };
  for (const k of SET_ORDER) {
    const g = GL.sets[k].group;
    if (!GL.sets[k].keepClear || !g.visible) continue;
    g.traverseVisible(o => {
      if (!xrDrawn(o)) return;
      // the object's frame, turned as the view asks, measured from the view's target: u = A p + b
      _xo.multiplyMatrices(_xw, o.matrixWorld);
      const e = _xo.elements, sc = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]));
      e[12] -= XR.target.x; e[13] -= XR.target.y; e[14] -= XR.target.z;
      m = _xo.premultiply(_xr).elements;
      let Q = _xsm.get(xrKey(o));
      if (!Q) {   // not sampled yet: its bounding ball (an instanced object is sampled at once: that is quick)
        if (o.isInstancedMesh) { const it = xrSampler(o, GL.sets[k]); while (!it.next().done); Q = _xsm.get(xrKey(o)); }
        else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; solve(at(bs.center.toArray(), 0), sc * bs.radius); _xdone = false; return; }
      }
      const P = Q.P, C = Q.C, CE = Q.CE, B = Q.B, BE = Q.BE;
      if (clear(at(Q.top, 0), sc * Q.top[3])) return;
      for (let b = 0, j0 = 0; b < BE.length; j0 = BE[b++]) {
        if (clear(at(B, 4 * b), sc * B[4 * b + 3])) continue;
        for (let j = j0; j < BE[b]; j++) {
          if (clear(at(C, 4 * j), sc * C[4 * j + 3])) continue;
          for (let i = j ? CE[j - 1] : 0; i < CE[j]; i++) solve(at(P, 4 * i), sc * P[4 * i + 3]);
        }
      }
    });
  }
  return R;
}
//#part xrPickSuggestion
// (slice P1-8, step 15) a suggestion pressed on the headset's keyboard (drawKeyboard): the keyboard closes and empties, the
// page's search box (#q, where there is one) shows the item's name, and the story's searchPick(i, text) does what a pick
// on the page does (a story with a PANES search row; endo, lbi and nmd write their own). (7 December 2026) The box shows
// it only where it is in no pane or in the tab on show: a keyboard opened in another tab picks for that tab (airports' Paths
// tab: the From or To end, its searchPick)
function xrPickSuggestion(i) {
  const q = XR.kbd.q, box = $('#q'), pn = box && box.closest ? box.closest('.pane') : null;
  XR.kbd.open = false; XR.kbd.q = '';
  if (box && (!pn || pn.id === 'pane-' + X.tab)) box.value = searchItem(i, 'page')[0];
  searchPick(i, q);
}
//#part globeXR
// what a globe story states to the headset's shared parts (xrMinD, xrZoom, xrSticks, xrPlace, dragGlobe; docs/agents/shell.md,
// "What a story states and what it hears"), from its options: the globe's middle comes no nearer than GLOBE.near and goes no
// farther than GLOBE.far above its surface (in radii: the thumbstick, the footer's Zoom and where explore mode's view is
// placed, a view shared from a page may be closer), and a drag turns east-west over cos(latitude), as on a globe
const XR_NEAREST = GLOBE.r * (1 + GLOBE.near);
const XR_FARTHEST = GLOBE.r * (1 + GLOBE.far);
const XR_DRAG_LAT = GLOBE.dragLat;
//#part xrZoom~2
// (the film layer) the footer's Zoom in a story with one way of the view: a step along it at once (wayHand)
function xrZoom(f) { HAND.zoom(f); }
