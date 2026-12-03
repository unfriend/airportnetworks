// ================================================================= WEBXR ==
// Headset mode (built for Meta Quest, works in any WebXR browser). The scene stands life size round you, the side
// panel is redrawn on a canvas you point at, and labels become sprites on top or signs in the scene.
// Editing: point at an item to light it, pull the trigger (or pinch) to select it, and grip it to carry it: it follows
// your hand (and turns with it, moving freely), both grips size an object or a cut-out, the grip on a selected cube's
// or cut-out's corner stretches it; let go, it stays. While something is carried the sticks steer it (holdSticks): the
// left sizes it and tilts it, the right pushes it away or pulls it in and spins it, each about its own axes; the carrying
// hand's trigger swaps the two (it selects nothing then). In VR, nothing carried, the left
// stick walks you through the scene and the right stick turns you (the scene moves, not you). Those are the studio's own
// sticks; the left stick clicked twice (the shell's moving with the sticks, HOST.xr.walk, VR only) switches them to moving you
// (the scene, by the shell's numbers), also while something is carried, which comes along in the hand (stickMove). The
// grip on the panel moves the panel. A and X do nothing (play and pause are on the panel). Record its movement (an item's
// card, e6f_path.js) arms the next grip as Hold it does, and what it carries is recorded until it is let go.
const XR = {
  on: false, mode: null, session: null, needRecenter: false, fov: false, fontOK: 0, clear: true, lost: false,
  head: new THREE.Vector3(), headQ: new THREE.Quaternion(), globeOff: new THREE.Vector3(), size: 1, globeBase: new THREE.Vector3(), camLocal: new THREE.Vector3(0, 0, 5),
  baseR: 0.36, R: 0.36, viewH: 1600, hitR: 1, target: new THREE.Vector3(),
  ctrls: [], panels: [], main: null, foot: null, tip: null, tipI: -1, elInfo: null,
  kbd: { open: false, q: '' }, pf: -1, pt: -1, pick: 'from',
  rot: new THREE.Quaternion(), free: false, lm: 'face', signL: new THREE.Quaternion(), signH: new THREE.Vector3(),
  pSpin: 0, pYaw: 0,   // (the carried panel's spin by the sticks with Free moving off, kept for its next carry, and its yaw then: carry, v270)
  walk: { x: 0, z: 0, yaw: 0 }, floorSpace: null, floorY: null, atSt: false, turnArm: true,
  hold: '',   // (Hold it: the selected item the next grip carries, wherever it points)
  rec: '',   // (Record its movement: the selected item the next grip carries and records, as Hold it; e6f_path.js)
};
const _xd = new THREE.Vector3(), _xp = new THREE.Vector3(), _xq = new THREE.Quaternion();
const _xq2 = new THREE.Quaternion(), _xm = new THREE.Matrix4(), _xinv = new THREE.Matrix4();
const _xa = new THREE.Vector3(), _xb = new THREE.Vector3(), _xc = new THREE.Vector3(), _xz = new THREE.Vector3(0, 0, 1);

// ------------------------------------------------------------ scene pose --
const _xX = new THREE.Vector3(1, 0, 0), _xY = new THREE.Vector3(0, 1, 0);
// The scene is life size round you: outside a room its origin at the rig's floor point (where you stood as the session
// or the studio began, facing your way, or the anchored place), the floor the session's local-floor where it has one
// (its height in the renderer's local space), else a standing eye height under the rig. At a station in a shared room
// (v125; the owner, 8 November 2026: "align all things to the room marks and have the circle only be the entry") the
// scene's frame is the room's (xrRoomBase: the floor at y = 0, the origin and axes the room's; on a room calibrated on
// its floor spots spot A, x towards spot B), so every item stands at one place in the real room whichever circle shows
// it and wherever that circle stands: the rig (and the panels on it) is the station's spot, and the scene hangs from it
// at the room's origin, so moving or turning the circle moves nothing of the scene. The VR stick walk moves the scene
// (XR.walk, in the rig's frame), never the rig; views do not move it
const XR_EYE = 1.6, XR_AHEAD = 0;
const _xRB = new THREE.Matrix4(), _xRW = new THREE.Matrix4(), _xRS = new THREE.Vector3();
function xrPlace(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const fy = XR.atSt || XR.floorY === null ? -XR_EYE : XR.floorY - GL.rig.position.y;
  GL.world.scale.setScalar(1);
  GL.world.quaternion.setFromAxisAngle(_xY, XR.walk.yaw);
  GL.world.position.set(XR.walk.x, fy, XR.walk.z);
  XR.globeBase.set(0, fy, 0);
  if (XR.atSt && xrRoomBase(_xRB)) {
    _xRW.makeRotationY(XR.walk.yaw).setPosition(XR.walk.x, 0, XR.walk.z).multiply(_xRB);
    _xRW.decompose(GL.world.position, GL.world.quaternion, _xRS);
  }
}
// the room's frame in the rig's (into out), or null: the shell's room matrix (room coordinates to the renderer's space,
// as it places the rig at the station: HOST.room.place) seen from the rig as it stands this frame. A shell without
// HOST.room.matrix: null (the scene at the spot, as before v125)
function xrRoomBase(out) {
  let m = null;
  try { m = HOST.room && HOST.room.matrix ? HOST.room.matrix() : null; } catch (e) { m = null; }
  if (!m) return null;
  GL.rig.updateMatrix();
  return out.copy(GL.rig.matrix).invert().multiply(m);
}
// Recenter (the panel's button and the shell's menu, through recenter in the object the story returns): you in front of
// it again (anchored: Place again); at a station in a shared room the station's scene and panel go back where the story
// puts them instead, for everyone at its circle (the shell's HOST.room.recenter, refused while its story is locked), and
// this headset's own stick walk goes back (XR.walk: you where you really stand in the scene again)
function xrRecenterAsk() {
  if (HOST.room && HOST.room.recenter && HOST.room.placing && HOST.room.placing()) { XR.walk.x = XR.walk.z = XR.walk.yaw = 0; return HOST.room.recenter(); }
  if (HOST.anchor.on) HOST.anchor.again();
  XR.needRecenter = true;
  return true;
}
function xrRecenter() {
  XR.globeOff.set(0, 0, 0); XR.size = 1; XR.rot.identity(); XR.pSpin = 0;
  XR.walk.x = XR.walk.z = XR.walk.yaw = 0;   // (the stick walk goes back too: you where you stand)
  if (XR.panelGroup) xrPanelPose(XR.panelHome.p, XR.panelHome.yaw);
  // anchored: the scene and the panel go back where they were saved with the place
  const s = HOST.anchor.saved();
  if (s) { XR.globeOff.fromArray(s.off); XR.size = s.s || 1; xrSceneRot(s.q); if (XR.panelGroup) xrPanelPose(s.pp, s.pr, s.pq); }
  const yaw = new THREE.Euler().setFromQuaternion(XR.headQ, 'YXZ').y;
  GL.rig.position.copy(XR.head);
  GL.rig.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
}

// ------------------------------------------------- labels and free moving --
// The shell's headset settings, the same for everyone in a shared room (HOST.xr; read every frame, and a shell
// without them means labels on top and nothing free): the scene's small labels 'face' (on top: sprites turned to you,
// over everything), 'fixed' (in 3D: upright signs in the scene, turned to you) or 'hidden'; the cards (the story panels
// here, the station cards and name tags in the shell) the same three ways, independent of the labels (a shell without
// them: as the labels); free moving holds what the grip takes like a real object.
const xrLabelMode = () => (HOST.xr && HOST.xr.labels ? HOST.xr.labels() : 'face');
const xrCardMode = () => (HOST.xr && HOST.xr.cards ? HOST.xr.cards() : xrLabelMode());
const xrFreeOn = () => !!(HOST.xr && HOST.xr.free && HOST.xr.free());
const xrSig = () => (HOST.xr && HOST.xr.sig ? HOST.xr.sig() : '') + (HOST.panels && HOST.panels.sig ? HOST.panels.sig(XR_HERE) : '') + (xrAllHere() ? 'A' : '');
// the shell moving this headset with the sticks in VR (HOST.xr.walking): the story's own stick use waits meanwhile
const xrWalking = () => !!(HOST.xr && HOST.xr.walking && HOST.xr.walking());
// this story's panels in a headset (the shell's HOST.panels, each story its own; at a station in a shared room the
// station's, for everyone at that circle): 'shown', 'controls' (only the foot bar) or 'hidden' (neither: play and pause
// on the menu's Story tab); a shell without it: shown
const xrPanels = () => (HOST.panels && HOST.panels.get ? HOST.panels.get(XR_HERE) : 'shown');
// a headset in a shared room (the shell's HOST.room): no Stories screen there, a story runs only at its station (reached
// by walking into its circle), and away from one it is hidden, not pointable, paused and silent. A shell without
// HOST.room.away: as before (only at a station is the story the station's)
const xrRoomOnly = () => !!(HOST.room && HOST.room.away && HOST.room.inRoom());
const xrAway = () => !!(HOST.room && HOST.room.away && HOST.room.away());
// away a second from every station (v136): the story is hidden, paused and silent (xrUpdate hid it, its fades done), so
// the frame works nothing of it out, no sets, labels or panels, but xrBegin (the rays at the shell's things), the quiet
// narration and the render, and three.js leaves the hidden GL.world's matrices alone until the first frame back (a live
// simulation goes on from where it was); called after xrBegin in frame, every frame
const _xrNoWalk = () => {};
function xrIdle(xr, dt) {
  const away = xr && xrAway(), cards = xr && !away && !!XR.stories, kind = away ? 'a' : cards ? 'c' : '';
  if (kind !== XR.idleK) { XR.idleK = kind; XR.awayT = 0; }   // (away, then behind the cards: a second of full frames between)
  XR.awayT = kind ? (XR.awayT || 0) + dt : 0;
  const idle = XR.awayT > 1;
  if (idle !== (GL.world.updateMatrixWorld === _xrNoWalk)) {
    if (idle) { GL.world.updateMatrixWorld = _xrNoWalk; if (XR.onIdle) XR.onIdle(); } else { GL.world.updateMatrixWorld = walkTop; if (XR.onWake) XR.onWake(); }   // (v243: the scene's frame's own walk again, e2_scene.js)
  }
  if (!idle) return false;
  // behind the Stories screen the studio's own panels go on (the shell's menu shows its main panel); the cards are the
  // shell's (HOST.home, v270: xrHome, at the end of xrBegin, which runs before this); away, nothing
  if (cards) { const now = performance.now(); for (const P of XR.panels) panelTick(P, now); }
  audioSync(); try { GL.renderer.render(GL.scene, GL.camera); } finally { LOOKS.unhide(); } window.__frames = (window.__frames || 0) + 1;   // (v247: the looks' roots hidden for the render shown again, as renderSplit)
  return true;
}
// the headset's own materials compiled in the load, not in the frame that first shows one (v137): a label's sprite, a 3D
// sign or panel, a panel on top, a controller's dot and ray. Kept (never disposed: a compiled program goes when the last
// material that uses it does), a handful of objects. (v254) Compiled with the scene's own lights beside them: three.js
// keys a program by the lights in the scene even for an unlit material, so warmed in a scene without them they were
// another program than the one a label's sprite drew with (two directional lights and a sky light), and the first label
// in a session, and every label made again after, linked its own
function xrWarm() {
  try {
    const sc = new THREE.Scene(), t = new THREE.Texture(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
    sc.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.1 })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, depthTest: false, depthWrite: false })));
    const own = sc.children;
    sc.children = GL.scene.children.filter(x => x.isLight).concat(own);
    try { GL.renderer.compile(sc, GL.camera); } finally { sc.children = own; }
    XR.warmed = sc;
  } catch (e) { /* compiled on first use instead */ }
}
// an All stories circle in a shared room (the shell's HOST.room: cards, its live station shows its cards; allHere, it is
// one, its cards or a story picked there): the single-player Stories screen there, a card picking for everyone at the
// circle, and the story panel's Stories button back to the cards for them. A shell without them: as before
const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());
const xrAllHere = () => !!(HOST.room && HOST.room.allHere && HOST.room.allHere());
// the line on show, for the shell's subtitles in a headset (HOST.xr.subs, drawn by shared.js): the chapter on show's cues
// (ST.items: els with at and out), the story time now, the chapter's end and narrT (to the clock's time); null in
// explore mode, on the Stories screen and away from a station
const xrCaption = () => {
  if (APP.mode !== 'story' || XR.stories || xrAway()) return null;
  const s = storyT(APP.t), c = CH.find(x => s >= x.a && s < x.b) || CH[CH.length - 1], it = ST.items.find(x => x.ch === c);
  return it ? { s, end: c.b, els: it.els, narrT } : null;
};
const _fq = new THREE.Quaternion(), _fv = new THREE.Vector3();
// the yaw of a turn: where its front (+z) points along the floor (def when it points straight up or down)
function yawOf(q, def) { _fv.set(0, 0, 1).applyQuaternion(q); return Math.hypot(_fv.x, _fv.z) < 1e-4 ? +def || 0 : Math.atan2(_fv.x, _fv.z); }
// a turn from the shell or the room ([x, y, z, w] or a quaternion) into q; false when there is none
function xrQ(v, q) {
  if (v && v.isQuaternion) { q.copy(v); return true; }
  if (!Array.isArray(v) || v.length !== 4 || !v.every(Number.isFinite) || !v.some(x => x)) return false;
  q.fromArray(v).normalize();
  return true;
}
// the scene's own turn (free moving only: otherwise it faces you)
function xrSceneRot(q) { if (!(xrFreeOn() && xrQ(q, XR.rot))) XR.rot.identity(); }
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
// a turn of the hand (in the room) as a turn in the rig's frame, where the scene and the panel hang
function xrRigTurn(q, out) { return out.copy(GL.rig.quaternion).invert().multiply(q).multiply(_fq.copy(GL.rig.quaternion)); }
// the scene's facing, into q: from its placement point (gx, gy, gz) towards you; moving freely, from its home place,
// then turned by XR.rot
function xrFace(q, gx, gy, gz) {
  if (XR.free) _fv.copy(XR.globeBase).negate(); else _fv.set(-gx, -gy, -gz);
  q.setFromUnitVectors(_xz, _fv.normalize());
  if (XR.free) q.premultiply(XR.rot);
  return q;
}
// once a frame: the settings as they are now; free moving turned off gives the scene back its facing and stands the
// panel up again (its yaw kept), and turned on it keeps the scene's facing as it is (no jump)
function xrSettings() {
  XR.lm = xrLabelMode(); XR.cm = xrCardMode();
  const free = xrFreeOn();
  if (free === XR.free) return;
  XR.pSpin = 0;   // (the panel's spin by the sticks starts afresh, v270)
  if (!free) { XR.rot.identity(); XR.panelGroup.rotation.set(0, yawOf(XR.panelGroup.quaternion, 0), 0); }
  else if (XR.globeOff.lengthSq() > 1e-8) {
    _fv.copy(XR.globeBase).add(XR.globeOff).negate().normalize();
    XR.rot.setFromUnitVectors(_xz, _fv).multiply(_fq.setFromUnitVectors(_xz, _fv.copy(XR.globeBase).negate().normalize()).invert());
  } else XR.rot.identity();
  XR.free = free;
  dirty();   // (a card's line on the sticks says whether they tilt: holdSay; XR.free is in paneSig)
}

// ---------------------------------------------------------------- labels --
const LBL_STYLE = { '': ['#f2f6fc', null], mag: ['#ffd2f4', '#ff5ad9'], amb: ['#ffe2b0', '#ffb43b'],
  grn: ['#c9ffe3', '#3ee08f'], cyn: ['#d2f6ff', '#46d9ff'], tip: ['#e7eef8', '#46d9ff'] };
// a label's picture, shared by its sprite and its sign. One whose words change (a function's) keeps its canvas, texture,
// sprite and sign, and is drawn again in place (labelRedraw); its canvas has room for longer words, and a label too long
// for it is made again, wider
function labelWords(L) {
  if (L.txt) return L.txt;
  const b = L.el.querySelector('b'), bold = b ? b.textContent : '';
  return [bold, L.el.textContent.slice(bold.length).trim(), ['mag', 'amb', 'grn', 'cyn'].find(k => L.el.classList.contains(k)) || ''];
}
// the label drawn on cv at its left, its plate as wide as its words; fit: cv sized for it (a label made once), else (the
// hover's and the selection's, LBLX) drawn on the canvas as it is, cleared as far as it was used before, made wider only
// when the words do not fit it. Returns its class and the width it uses
// (v256) The hover's and the selection's label keep a canvas and a texture of one size (LBLX.w wide, wider once for words
// longer than that, and so it stays), show only the part their words use (the texture's repeat, which the sprite and the
// sign both read; their proportions from that width, so the words are as large to the eye as before) and send only that
// part (texSubImage2D, labelSend), with no mipmaps. Until v256 each new word on them resized the canvas and sent the whole
// texture again at its new size with its mipmaps (0.6 to 1.2 ms of script on the Quest at each change of what the ray
// points at: about 0.2 missed frames a change)
// (mip: false, no mipmaps: measured headless at 18 to 22 px tall, about its size in a Quest at any distance, the words are
// sharper than mipmapped and change 2 to 3 % in their edges' contrast as they move a fraction of a pixel, against 1 %
// mipmapped; true makes the mipmaps again after each part sent, the canvas and texture still never resized)
const LBLX = { w: 1024, step: 256, H: 56, mip: false };
function labelPaint(L, cv, fit) {
  const [bold, rest, cls] = labelWords(L), ctx = cv.getContext('2d'), px = 34, H = LBLX.H, pad = 16, gap = bold && rest ? 10 : 0;
  setFont(ctx, vfont(px, 700)); const wb = bold ? textW(ctx, bold) : 0;
  setFont(ctx, vfont(px)); const wr = rest ? textW(ctx, rest) : 0;
  const w = Math.ceil(pad * 2 + wb + gap + wr), o = L.ltex;
  if (fit) { cv.width = w; cv.height = H; ctx.__vf = undefined; }   // (a canvas sized afresh forgets its font: setFont)
  else if (w > cv.width || cv.height !== H) { cv.width = Math.max(LBLX.w, Math.ceil(w / LBLX.step) * LBLX.step); cv.height = H; ctx.__vf = undefined; pC('labels: canvas made wider'); }
  else {   // (the state a fresh canvas has, where the label sets none; what it used before cleared, two columns past it)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.textAlign = 'start';
    ctx.clearRect(0, 0, Math.min(cv.width, Math.max(w, o && o.uw || 0) + 2), H);
  }
  const [col, acc] = LBL_STYLE[cls] || LBL_STYLE[''];
  ctx.save(); rr(ctx, 0, 0, w, H, 8); ctx.clip();
  ctx.fillStyle = cls === 'tip' ? 'rgba(10,19,34,0.97)' : 'rgba(3,8,16,0.82)'; ctx.fillRect(0, 0, w, H);
  if (acc) { ctx.fillStyle = acc; ctx.fillRect(0, 0, 5, H); }
  ctx.restore();
  ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  setFont(ctx, vfont(px, 700)); ctx.fillText(bold, pad, H / 2 + 1);
  setFont(ctx, vfont(px)); ctx.fillText(rest, pad + wb + gap, H / 2 + 1);
  return { cls, w };
}
// (v257) the part shown ends half a texel inside the words' width: the quad's right edge at column w would blend the
// plate's last column with the cleared one past it (no mipmaps, linear), its edge faded
const labelRep = (w, cw) => Math.max(0, w - 0.5) / cw;
function labelTex(L) {
  if (L.ltex) return L.ltex;
  // (v235) drawn on the CPU (willReadFrequently): its upload to the card is then a plain copy, as the stories' labelTex
  const cv = document.createElement('canvas'), fixed = L.kind === 'extra';
  cv.getContext('2d', { willReadFrequently: true });
  if (fixed) { cv.width = LBLX.w; cv.height = LBLX.H; }
  const p = labelPaint(L, cv, !fixed), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  if (fixed) { if (!LBLX.mip) { tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; } tex.repeat.set(labelRep(p.w, cv.width), 1); }
  pC('labels: made');
  return (L.ltex = { tex, cv, fixed, uw: p.w, cw: cv.width, aspect: p.w / cv.height, tip: p.cls === 'tip' });
}
// a label whose words changed (labelSet): its picture drawn again in place (v254), sent to its own texture; its sprite, sign
// and their materials kept, so no shader program is let go and linked again. Until v254 the studio's hover and selection
// labels were dropped and made anew at every change of words: when the old sprite was the last user of its program,
// three.js deleted it and linked it again in the next render (2 to 5 ms on the Quest, besides the new canvas, texture and
// material). (v256) On its canvas as it is (labelPaint, LBLX), only the part used now or before sent. Emptied (nothing
// pointed at or selected), the label is only hidden (xrUpdate) and keeps its last picture until new words come
function labelRedraw(L) {
  const o = L.ltex;
  if (!o || !L.txt) return;
  if (!o.fixed) {   // (a label of its own size: drawn again at the words' width, sent whole)
    const w0 = o.cv.width;
    labelPaint(L, o.cv, true); o.uw = o.cv.width;
    o.tex.needsUpdate = true;
    if (o.cv.width !== w0) labelAspect(L);
    pC('labels: redrawn in place');
    return;
  }
  const u0 = o.uw, p = labelPaint(L, o.cv, false);
  o.uw = p.w;
  if (o.cv.width !== o.cw) { o.cw = o.cv.width; o.tex.needsUpdate = true; }   // (made wider: sent whole, once)
  else labelSend(o, Math.min(o.cv.width, Math.max(p.w, u0) + 2));
  o.tex.repeat.set(labelRep(p.w, o.cv.width), 1);
  if (p.w !== u0) labelAspect(L);
  pC('labels: redrawn in place');
}
// the columns 0 to x1 of a label's canvas sent into its texture as they are (WebGL 2; else, or before its first upload, sent whole)
function labelSend(o, x1) {
  const R = GL.renderer, T = o.tex;
  try {
    const pr = R.properties.get(T), wt = pr && pr.__webglTexture;
    if (!wt || pr.__version !== T.version || !R.capabilities.isWebGL2) { T.needsUpdate = true; return; }
    const gl = R.getContext();
    R.state.bindTexture(gl.TEXTURE_2D, wt);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x1, o.cv.height, gl.RGBA, gl.UNSIGNED_BYTE, o.cv);
    if (T.generateMipmaps && T.minFilter !== THREE.NearestFilter && T.minFilter !== THREE.LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);
    pC('labels: sent in part'); pC('labels: sent px', x1 * o.cv.height);
  } catch (e) { T.needsUpdate = true; }
}
// its sprite's and sign's proportions follow the width its words use (the same height: the same size to the eye)
function labelAspect(L) {
  const o = L.ltex, a = (o.aspect = o.uw / o.cv.height);
  if (L.sprite) { L.sprite.userData.aspect = a; L.sprite.center.set(-0.35 / a, 0.5); }
  if (L.sign) {
    const x0 = 0.35 / a, x1 = x0 + 1, P = L.sign.geometry.attributes.position;
    P.array.set([x0, -0.5, 0, x1, -0.5, 0, x1, 0.5, 0, x0, 0.5, 0, x0, -0.5, 0, x1, -0.5, 0, x1, 0.5, 0, x0, 0.5, 0]);
    P.needsUpdate = true; L.sign.geometry.boundingSphere = null; L.sign.geometry.boundingBox = null;
    L.sign.userData.aspect = a;
  }
}
// labels on top: a sprite turned to you, drawn over everything, beside its point
function labelSprite(L) {
  if (L.sprite) return L.sprite;
  const t = labelTex(L);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = t.tip ? 11 : 10;
  sp.userData.aspect = t.aspect;
  sp.center.set(-0.35 / sp.userData.aspect, 0.5);
  GL.world.add(sp);
  return (L.sprite = sp);
}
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
  GL.world.add(sg);
  return (L.sign = sg);
}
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
  if (L.ltex) { L.ltex.tex.dispose(); L.ltex = null; pC('labels: dropped'); }
}
function hideLabelXR(L) { if (L.sprite) L.sprite.visible = false; if (L.sign) L.sign.visible = false; }
function placeLabelXR(L, alpha, S) {
  // on top (a sprite), in 3D (a sign) or hidden, as the shell's setting says; the pointer's tip is always a sprite
  const m = L === XR.tip ? 'face' : XR.lm, fixed = m === 'fixed';
  if (alpha <= 0.001 || m === 'hidden') { hideLabelXR(L); return; }
  if (fixed ? L.sprite : L.sign) (fixed ? L.sprite : L.sign).visible = false;
  const sp = fixed ? labelSign(L) : labelSprite(L), o = alpha;
  sp.visible = o > 0.01;
  sp.material.opacity = o;
  labelPos(L, sp.position);
  const hm = 0.021 * Math.max(1, sp.position.distanceTo(XR.camLocal));   // the same size to the eye, near or far
  sp.scale.set(hm * sp.userData.aspect, hm, 1);
  if (fixed) {
    // upright and turned to you, about the vertical only (the rig's frame): a sign in the scene, not a sprite on top
    _fv.copy(sp.position).applyMatrix4(GL.world.matrix);
    sp.quaternion.copy(XR.signL).multiply(_fq.setFromAxisAngle(_xY, Math.atan2(XR.signH.x - _fv.x, XR.signH.z - _fv.z)));
  }
}
function xrTip() {}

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
  GL.scene.add(c.dot); c.dot.__own = true;
  g.visible = false;
  g.addEventListener('connected', e => { c.src = e.data; c.ray.visible = e.data.targetRayMode !== 'screen'; });
  g.addEventListener('disconnected', () => { c.src = null; c.press = null; xrLetGo(c); c.hover = null; c.wantPress = false; c.dot.visible = false; });
  // presses are handled on the next frame, once the ray has its fresh pose
  g.addEventListener('selectstart', () => { c.wantPress = !trigOnly(c); });   // (pressed while it carries: nothing waits to fire, even if the grip is let go first)
  g.addEventListener('selectend', () => { if (c.wantPress) { c.wantPress = false; if (!trigOnly(c)) xrPress(c); } xrRelease(c); });   // (the carrying hand's trigger presses nothing: trigOnly)
  g.addEventListener('squeezestart', () => xrGrab(c, true));
  g.addEventListener('squeezeend', () => xrGrab(c, false));
  GL.scene.add(g);
  XR.ctrls.push(c);
}
function buzz(c, s, ms) {
  try {
    const a = c.src && c.src.gamepad && c.src.gamepad.hapticActuators;
    if (a && a[0] && a[0].pulse) a[0].pulse(s || 0.3, ms || 18);
  } catch (e) { /* no haptics */ }
}
function xrPress(c) {
  const h = c.hover;
  c.press = null;
  if (paintKeepsPress(h)) return;   // (paint mode: the trigger paints (paintXR), it selects nothing; a panel's press is still a press: e6r_paint.js)
  if (!h) { if (editOn() && !XR.stories && !STU.pick && !STU.txp && !STU.plp && !STU.prp && !STU.follow && !STU.gpick && !STU.keyPick && APP.mode === 'explore') select(''); return; }   // (pointing at nothing: no selection)
  if (h.kind === 'shell') { HOST.collab.press(c.i); return; }   // the shared room's panel, previews, calibration
  if (h.kind === 'panel') {
    const r = h.P.at(h.x, h.y);
    if (!r) return;
    c.press = { kind: 'panel', P: h.P, id: r.id, r };
    if (r.drag) { r.drag(h.x, h.y); buzz(c, 0.2, 12); }
  } else if (h.kind === 'bar' && !XR.stories) {   // a screen's bar: its transport (no selection, no Undo step; e6q_screens.js)
    c.press = { kind: 'bar', id: h.id, seek: h.key === 'seek', frac: h.frac };
    if (screenBarPress(h.id, h.key, h.frac)) buzz(c, 0.3, 25);
  } else if (h.kind === 'item' && !XR.stories) {   // the trigger (or a pinch) on an item selects it (or, picking for a cube, puts it on the cube's list)
    c.press = { kind: 'item' };
    // (without editing: the trigger on an item that can be pressed presses it, a visitor too: e6t_press.js)
    if (!editOn()) { const pit = STU.items.get(h.id); if (pressable(pit)) pressGo(h.id, h.point, c); return; }
    pressItem(h.id, h.ray); buzz(c, 0.4, 30);
  } else if (h.kind === 'floor' && editOn() && !STU.pick && !STU.txp && !STU.plp && !STU.prp && !STU.follow && !STU.gpick && !STU.keyPick) select('');
}
function xrRelease(c) {
  const p = c.press;
  c.press = null;
  if (!p) return;
  if (p.kind === 'panel') {
    if (p.r.drag) { if (p.r.end) p.r.end(); return; }   // (a drag's end: the colour picker writes what it showed, one Undo step)
    const h = c.hover;
    if (h && h.kind === 'panel' && h.P === p.P) {
      const r = h.P.at(h.x, h.y);
      // (a soft click at the button, unless the press made a sound of its own: the shell's rule for page buttons)
      if (r && r.id === p.id && r.fn) { buzz(c); const n = sfxN(); r.fn(); if (sfxN() === n) sfxPlay('click', 'world', h.point); }
    }
  }
}
const _gw = new THREE.Vector3(), _gwq = new THREE.Quaternion();
// the items move in the scene's own frame, never the rig: an anchored place (HOST.anchor.locked outside a room) leaves
// them free to edit; in a shared room the room's word on the grip holds them (away from its station, its story locked)
const itemGripLocked = () => { try { return !!(HOST.room && HOST.room.inRoom && HOST.room.inRoom() && HOST.room.gripLocked && HOST.room.gripLocked()); } catch (e) { return false; } };
function xrGrab(c, on) {
  xrLetGo(c);
  const h = on ? holdHover(c) : c.hover;
  if (!on || !h || h.kind === 'bar') return;   // (a screen's bar is pressed, not held)
  if (XR.stories || h.menu || (h.kind === 'item' ? itemGripLocked() : HOST.anchor.locked(h.kind))) return; // the Stories screen stays put, and so does an anchored place (in a shared room: only at its station, unless locked)
  if (h.kind === 'item') {   // an item (editing), taken where it is: it keeps its offset from the hand; a cube's corner stretches it
    const it = STU.items.get(h.id);
    if (!it || (!editOn() && !visitMove(it) && !wearable(it))) return;
    if (!editOn()) {
      // (without editing, v140: an item anyone may move, carried by this hand alone: no group, corner, sizing or selection,
      // and no Undo step; its record written as it moves, for everyone. The VR goggles, v197: carried here alone, never
      // written, back where they stand when let go or put on: wear, e6z_goggles.js)
      const wear = wearable(it);
      poseRest(it); GL.world.updateMatrixWorld(true);
      c.grab = { target: 'item', id: it.id, q0: new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert(), o0: c.o.clone(), p0: it.holder.getWorldPosition(new THREE.Vector3()),
        r0: it.holder.getWorldQuaternion(new THREE.Quaternion()), reach: 1, at: 0, s0: it.holder.scale.clone(), rr: 0, kz: 1, sth: 0, vis: true, wear };
      holdInit(c.grab); trigFree(c); c.grab.r0.normalize();
      if (wear) gogTaken(it);
      it.carry = true; it.gl = null;
      buzz(c, 0.4, 25); sfxAct('grab', 'world', c.grab.p0);
      return;
    }
    // (taken where it stands, not where its motion draws it; a sound or a cut-out with what it is on: e6e_motion.js)
    poseRest(it); if ((it.kind === 's' || it.kind === 'x') && STU.items.get(it.rec.on)) poseRest(STU.items.get(it.rec.on));
    GL.world.updateMatrixWorld(true);
    const q0 = new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert();
    // (locked in place: refused, with a short buzz and a knock, and said on its card; e6d_shapes.js)
    const refuse = x => { buzz(c, 0.15, 12); lockRefused(x); };
    if (it.kind === 'g') { if (lockWhy(it)) refuse(it); else groupGrab(c, it, q0); return; }   // (a group selected, held by Hold it: the whole group)
    // (a group's member, unless it is selected on its own: its whole group. The other hand carrying its group: this one
    // joins it, a corner too. The other hand carrying a member of its group on its own (or by a corner): this one alone,
    // never the group round what that hand holds)
    const gOf = GROUP_KINDS.includes(it.kind) ? groupOf(it.id) : null, other = XR.ctrls.filter(k => k !== c && k.grab);
    if (REC && REC.id === it.id && !(REC.beat && REC.by === 'beat' && !other.some(k => k.grab.id === it.id))) { buzz(c, 0.15, 12); return; }   // (recording its path: one hand carries it, a path has no size; on the beat, v158, a hand may take it up, or again, while it records)
    const solo = !!gOf && other.some(k => (k.grab.target === 'item' || k.grab.target === 'corner') && (k.grab.id === it.id || groupOf(k.grab.id) === gOf));
    const grp = gOf && (other.some(k => k.grab.target === 'group' && k.grab.id === gOf.id) || (h.corner === undefined && STU.sel !== it.id && !solo)) ? gOf : null;
    if (grp) { if (lockWhy(grp)) refuse(grp); else groupGrab(c, grp, q0); return; }
    if (lockWhy(it)) { refuse(it); return; }
    if (h.corner !== undefined && it.kind === 'c') {
      const k = h.corner, sg = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], r = it.rec;
      // the opposite corner stays where it is (the scene's frame); the hand keeps its offset from the corner it took
      const opp = new THREE.Vector3(-sg[0] * r.size[0] / 2, -sg[1] * r.size[1] / 2, -sg[2] * r.size[2] / 2).applyAxisAngle(_xY, r.yaw).add(_gw.fromArray(r.p));
      const cor = new THREE.Vector3(sg[0] * r.size[0] / 2, sg[1] * r.size[1] / 2, sg[2] * r.size[2] / 2).applyAxisAngle(_xY, r.yaw).add(_gw.fromArray(r.p));
      c.grab = { target: 'corner', id: it.id, sg, opp, off: cor.sub(GL.world.worldToLocal(c.o.clone())), at: 0 };
    } else if (h.corner !== undefined && (it.kind === 'x' || it.kind === 'p')) {
      // a cut-out's corner (or a shape's, a cube): as a cube's, its box turned as it is (a full turn), the turn kept while it
      // stretches
      const k = h.corner, sg = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1], q = it.holder.quaternion.clone(), s = it.holder.scale, P = it.holder.position;
      const opp = new THREE.Vector3(-sg[0] * s.x / 2, -sg[1] * s.y / 2, -sg[2] * s.z / 2).applyQuaternion(q).add(P);
      const cor = new THREE.Vector3(sg[0] * s.x / 2, sg[1] * s.y / 2, sg[2] * s.z / 2).applyQuaternion(q).add(P);
      c.grab = { target: 'corner', id: it.id, sg, opp, q, off: cor.sub(GL.world.worldToLocal(c.o.clone())), at: 0 };
    } else {
      c.grab = { target: 'item', id: it.id, q0, o0: c.o.clone(), p0: it.holder.getWorldPosition(new THREE.Vector3()), r0: it.holder.getWorldQuaternion(new THREE.Quaternion()), reach: 1, at: 0,
        s0: it.holder.scale.clone(), rr: it.kind === 's' ? it.rec.r : 0, kz: 1, sth: 0 };   // (the sticks' size and turn from here: holdSticks)
      holdInit(c.grab); trigFree(c);   // (its trigger from now on only swaps the sticks)
      c.grab.r0.normalize();   // (a record's turn, kept to 4 decimals, is a hair off unit length: the sticks' turns about its own axes are exact on a unit one)
    }
    beginChange([it.id]);
    it.carry = true; it.gl = null;
    select(it.id);   // (carried, it rests where it is placed, its path and motion too: motionRests)
    // (Record its movement armed: what this hand carries is recorded until it lets go, unless the other hand holds it too)
    if (h.rec && c.grab.target === 'item' && !other.some(k => k.grab.id === it.id)) recBegin(it, 'xr', c);
    buzz(c, 0.4, 25); sfxAct('grab', 'world', c.grab.p0 || null);   // (sound effects: picked up)
    return;
  }
  if (h.kind !== 'panel') return;   // the scene stays where it is: only the panel and the items move
  const p0 = XR.panelGroup.getWorldPosition(new THREE.Vector3());
  // (the sticks on it from here, v270: away, nearer and the spin, never a size; its spin so far with Free moving off)
  c.grab = { target: 'panel', q0: new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert(),
    o0: c.o.clone(), p0, reach: 1, r0: XR.panelGroup.quaternion.clone(), kz: 1, ps: +XR.pSpin || 0, free: XR.free };
  holdInit(c.grab); trigFree(c);   // (its trigger from now on only swaps the sticks)
  buzz(c, 0.4, 25);
}
// Hold it (a selected item's card, in a headset): the next grip of either hand, wherever it points, carries the selected
// item as a grip on it would (from where it stands: it keeps its offset from the hand), so a thing too big or too far to
// point at (a room scan you stand in) can be carried; once, then disarmed. Not at the shell's menu or a station (the
// shell takes those grips itself) or at the studio's own panel (the grip moves it): it stays armed then. Disarmed by
// another selection, editing off, or the session's end
// (Record its movement, XR.rec, arms it the same way, and what it carries is recorded: rec)
function holdHover(c) {
  const h = c.hover, rec = !!XR.rec, id = XR.rec || XR.hold;
  if (!id || (h && (h.kind === 'shell' || h.kind === 'panel' || h.menu))) return h;   // (the grip on a panel moves the panel)
  XR.hold = XR.rec = '';
  dirty(true);
  const it = STU.items.get(id);
  return it && id === STU.sel && editOn() ? { kind: 'item', id, hold: true, rec } : h;
}
const holdStep = () => {
  if (XR.hold && (XR.hold !== STU.sel || !editOn() || !XR.on)) { XR.hold = ''; dirty(true); }
  if (XR.rec && (XR.rec !== STU.sel || !editOn() || !XR.on)) { XR.rec = ''; dirty(true); }
};
// let go of an item (the grip up, the controller gone, or locked meanwhile): it stays where it is (its record written),
// unless the other hand still holds it
function xrLetGo(c) {
  paintLetGo(c);   // (a stroke being drawn ends with its controller: e6r_paint.js)
  const G = c.grab;
  c.grab = null;
  if (G && G.target === 'panel' && Number.isFinite(G.ps)) { XR.pSpin = G.ps; XR.pYaw = yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y); }   // (the panel keeps its spin for its next carry, v270)
  if (G && G.target === 'group') { groupLetGo(c, G); return; }
  if (!G || (G.target !== 'item' && G.target !== 'corner')) return;
  const o = XR.ctrls.find(k => k !== c && k.grab && k.grab.id === G.id);
  if (o) { if (o.grab.target === 'item') xrRegrip(o); return; }
  const it = STU.items.get(G.id);
  // (recording its path: kept, its place as it was; e6f_path.js. Else where the hand left it)
  // (on the beat, v158: let go early it stays where it was let go until the recording's end downbeat, which writes it; e6w_loops.js)
  if (it && REC && REC.id === it.id && REC.beat && REC.by === 'beat') { it.carryR = 0; sfxAct('drop', 'world', it.holder.getWorldPosition(new THREE.Vector3()).toArray()); }
  else if (it && G.wear) gogBack(it);   // (the goggles back where they stand: e6z_goggles.js)
  else if (it) { if (REC && REC.id === it.id && REC.by === 'xr') recEnd(true); else carryWrite(it, true); it.carry = false; it.carryR = 0; sfxAct('drop', 'world', it.holder.getWorldPosition(new THREE.Vector3()).toArray()); }
  // (one Undo step for both hands: it ends once neither carries anything)
  if (!xrHeld()) endChange();
}
// a hand's hold taken from it (what it held removed, here or from the room: removeItem; gone as it was carried): its
// change ends once nothing else is held, so Undo and Unsaved changes work again at once (its grip coming up finds nothing
// to let go). Once a frame, after the hands, never inside a change
function xrHeld() { return XR.ctrls.some(k => k.grab && ['item', 'corner', 'group'].includes(k.grab.target)); }
function xrLost() {
  if (!XR.lost) return;
  XR.lost = false;
  if (SNAP && !xrHeld() && !X.tcDrag) endChange();
}
// the grip on a group's member: the whole group, taken where it stands (its members carried, one change); the other hand
// on a member of the same group joins it (both size it about its pivot)
function groupGrab(c, g, q0) {
  trigFree(c);   // (its trigger from now on only swaps the sticks)
  const o = XR.ctrls.find(k => k !== c && k.grab && k.grab.target === 'group' && k.grab.id === g.id);
  if (!o) groupHold(g);
  const B = g.base, P = GL.items.localToWorld(B.P.clone().add(g.T.t));
  c.grab = { target: 'group', id: g.id, q0, o0: c.o.clone(), p0: P, reach: 1, th0: g.T.th, k0: g.T.k, kz: 1, sth: 0, at: 0, base: B, wy0: XR.walk.yaw };
  select(g.id);
  buzz(c, 0.4, 25); sfxAct('grab', 'world', P.toArray());
}
// one hand lets go of a group: the other, if it holds the group too, carries on from there; else it stays where it is
// (every member's record written), and the change ends once nothing is carried
function groupLetGo(c, G) {
  const g = STU.items.get(G.id), o = XR.ctrls.find(k => k !== c && k.grab && k.grab.target === 'group' && k.grab.id === G.id);
  if (o) { groupRegrip(o); return; }
  if (g && g.kind === 'g' && g.base) { groupMove(g.base, g.T.t, g.T.th, g.T.k, true); sfxAct('drop', 'world', GL.items.localToWorld(g.base.P.clone().add(g.T.t)).toArray()); groupRelease(g); }
  else groupRelease(null, G.base);
  if (!xrHeld()) endChange();
}
// a hand that holds a group alone again carries on from where it is now
function groupRegrip(c) {
  const G = c.grab, g = STU.items.get(G.id);
  if (!g || !g.base) return;
  G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.reach = 1; G.th0 = g.T.th; G.k0 = g.T.k; G.kz = 1; G.sth = 0; G.wy0 = XR.walk.yaw;
  G.p0.copy(GL.items.localToWorld(g.base.P.clone().add(g.T.t)));
}
// a hand that holds an item alone again (the other let go) carries on from where it is now
function xrRegrip(c) {
  const G = c.grab, it = STU.items.get(G.id);
  if (!it) return;
  G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.reach = 1;
  it.holder.getWorldPosition(G.p0); it.holder.getWorldQuaternion(G.r0).normalize();
  G.s0 = it.holder.scale.clone(); G.kz = 1; G.sth = 0; if (it.kind === 's') G.rr = it.carryR || it.rec.r;   // (the sticks from here)
  if (G.sq) { G.sq.identity(); G.spOn = G.tlOn = false; }   // (its turn so far is in r0 now: no jump; the axes chosen afresh)
}
// what a carried item's holder shows, into its record (at most ten times a second while it moves, and as it is let go)
function carryWrite(it, now) {
  const t = performance.now();
  if (!now && t - (it.wrote || 0) < 100) return;
  it.wrote = t;
  const h = it.holder;
  if (it.kind === 'o') setObj(it.id, { p: h.position.toArray(), q: h.quaternion.toArray(), s: h.scale.x });   // (sized by both grips: its sounds keep their place on it)
  else if (it.kind === 'c') setRec(it.id, { p: h.position.toArray(), yaw: new THREE.Euler().setFromQuaternion(h.quaternion, 'YXZ').y, size: h.scale.toArray() });
  else if (it.kind === 'x') setRec(it.id, cutRecOf(it));   // (in the frame of the object it cuts)
  else if (it.kind === 'p') setRec(it.id, { p: h.position.toArray(), q: h.quaternion.toArray(), size: h.scale.toArray().map(v => clamp(v, 0.01, 100)) });
  else if (it.kind === 'v') setRec(it.id, { p: h.position.toArray(), q: h.quaternion.toArray(), w: clamp(h.scale.x, 0.2, 20) });   // (a screen: its width)
  else if (it.kind === 'd') setRec(it.id, { p: h.position.toArray(), q: h.quaternion.toArray(), s: +clamp(h.scale.x, 0.05, 20).toPrecision(4) });   // (a painting: its size)
  else if (it.kind === 'e') setRec(it.id, { p: h.position.toArray(), q: h.quaternion.toArray() });
  else setRec(it.id, Object.assign(soundAt(it, h.position), it.carryR ? { r: it.carryR } : {}));   // (a sound that follows a model: its offset from where the hand puts it; its reach as the left stick sizes it)
}
const _gq = new THREE.Quaternion(), _gv = new THREE.Vector3(), _gh = new THREE.Vector3(), _gr = new THREE.Quaternion();
// the grabbed object keeps its offset from the controller, so moving or turning your hand carries it (moving freely,
// it also turns with your hand, about it: what you hold stays in your hand)
function carry(c, dt) {
  const G = c.grab;
  // both hands on the scene resize it (xrResize, once a frame); when one lets go, the other carries on from there
  // (the goggles carried to put them on, v197: never moved for anyone, so neither lock holds them; e6z_goggles.js)
  if (G.wear) { if (!wearable(STU.items.get(G.id))) { xrLetGo(c); return; } }
  else if ((G.target === 'item' || G.target === 'corner' || G.target === 'group') ? itemGripLocked() || !(editOn() || (G.vis && visitMove(STU.items.get(G.id)))) || !!lockWhy(STU.items.get(G.id)) : HOST.anchor.locked(G.target === 'panel' ? 'panel' : 'globe')) { xrLetGo(c); return; }   // locked meanwhile (a shared room's story lock: Lock this story; the item locked in place)
  if (G.target === 'item') { carryItem(c, dt); return; }
  if (G.target === 'group') { carryGroup(c, dt); return; }
  if (G.target === 'corner') { stretchCube(c); return; }
  const o = G.target === 'globe' ? XR.ctrls.find(k => k !== c && k.grab && k.grab.target === 'globe' && k.src && k.g.visible) : null;
  if (o) { if (c.i > o.i) xrResize(o, c); return; }
  if (G.two) { G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.p0.copy(GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff))); G.reach = 1; G.r0.copy(XR.rot); }
  // the sticks (v270, as on the items and in every story: holdSticks): the push stick's up pushes it away, its down pulls
  // it in (the reach, no further than the 4 m it may lie from the hand); on the panel both sticks' left and right spin it
  // (never a size; the scene, a target the studio's xrGrab never makes, only the push)
  if (!G.sq) holdInit(G);
  // (the panel taken afresh from what is shown now when Free moving is switched during the carry: no jump, as in the stories)
  if (G.target === 'panel' && G.free !== XR.free) {
    G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.reach = 1; XR.panelGroup.getWorldPosition(G.p0); G.r0.copy(XR.panelGroup.quaternion);
    G.free = XR.free; G.ps = +XR.pSpin || 0; holdInit(G);
    // (switched to Free moving off: the yaw it shows kept, as the spin from facing you: v270 review)
    if (!XR.free) { const p = XR.panelGroup.position; GL.rig.worldToLocal(_gh.copy(XR.head)); G.ps = yawOf(XR.panelGroup.quaternion, 0) - Math.atan2(_gh.x - p.x, _gh.z - p.z); }
  }
  holdSticks(c, G, dt, 1, 1);
  if (G.reach * G.p0.distanceTo(G.o0) > 4) G.reach = Math.max(0.15, 4 / Math.max(1e-3, G.p0.distanceTo(G.o0)));
  _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);
  _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
  const lenMax = 4;
  if (_gv.length() > lenMax) _gv.setLength(lenMax);
  _gv.applyQuaternion(_gq).add(c.o);
  GL.rig.worldToLocal(_gv);
  if (G.target === 'globe') {
    XR.globeOff.copy(_gv).sub(XR.globeBase);
    if (XR.free) XR.rot.copy(xrRigTurn(_gq, _gr)).multiply(G.r0);
  } else {
    XR.panelGroup.position.copy(_gv);
    const a = (HS.px + HS.sx) * HOLD.turn * dt;   // (a panel never tilts: both sticks' left and right spin it)
    if (XR.free) {   // held as it is: it may tilt
      xrRigTurn(_gq, _gr);
      if (!a) G.spOn = false;
      else { if (!G.spOn) { ownUp(_hW.copy(_gr).multiply(G.r0).multiply(G.sq), G.spA, -1); G.spOn = true; } ownTurn(G.sq, G.spA, a); }
      XR.panelGroup.quaternion.copy(_gr).multiply(G.r0).multiply(G.sq);
      return;
    }
    G.ps += a;
    GL.rig.worldToLocal(_gh.copy(XR.head));
    XR.panelGroup.rotation.set(0, Math.atan2(_gh.x - _gv.x, _gh.z - _gv.z) + G.ps, 0); // keep it upright, facing you (turned by the sticks' spin)
  }
}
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
// The sticks while something is carried (the owner, 6 November 2026: "Things in edit mode should be turnable and zoomable
// with the sticks once grabbed like the models in the stories"; 3 December 2026: "lets make the left stick turn about the
// axis facing us instead. and we flip the sticks left right functions when the trigger is pressed so that one handed can
// still access all options", "the stick should always turn an item around its own axis"). One hand carrying it, two
// roles: the SIZE stick (the left one) up sizes it up (twice the size in 1.5 s held fully) and down sizes it down, about
// its middle (a group about its pivot), within what both grips and the size steps allow (a twentieth to twenty times, and
// each record's own limits: an object's cut-outs and the sounds following it keep their place on it, scaleFollowers; a
// shape's, a cube's and a cut-out's sides, a sound's reach), never while its path is recorded nor when it is moved
// without editing; its left and right TILT it. The PUSH stick (the right one) up pushes it away along the carrying ray
// and down pulls it in; its left and right SPIN it. While the carrying hand's trigger is held the two sticks swap their
// whole roles, so one hand alone reaches all four (that trigger is then only this: it selects, presses and paints
// nothing, trigOnly). The other hand's stick counts only while that hand carries nothing else; a hand that carries
// something else itself has only its own stick, in its side's role, swapped by its own trigger.
//   SPIN: about the thing's own upright axis through its own middle (of its three own axes as it is shown, the one nearest
// the room's vertical: ownUp), 90 degrees a second; pushed right, its near side goes right. TILT: about its own axis that
// faces you (of the two others, the one nearest the line from its middle to your head: ownFacing), as fast; pushed right
// its top goes right as you see it (clockwise seen from you). Each axis is chosen as that stick's left-right leaves the
// dead zone and kept until it comes back (or the roles swap, a hand re-grips, the carry ends): a turn about an own axis
// keeps that axis's direction in the room; never the axis the other stick is turning it about. What cannot tilt has
// SPIN on both sticks' left-right: free moving off, a cube (always level), a group (level, its T.th), a path recorded on
// the floor (recFloor: only about the vertical); a sound only moves. The turn so far is G.sq, a turn in the thing's own
// frame multiplied on the right of what the hand gives (beside the hand's own turning, the size and the reach, with no drift);
// a group's, level, is G.sth. A dead zone of 0.2, then the rate rises with the push (its square). All of it part of the
// carry: written with its records (the full turn: carryWrite), one Undo step; nothing new in the room or in state()
// (v270) HOLD, holdDz, holdTrig, holdInit and the own axes' parts (OWN_ORDER to ownIdx) are tools/engine/e5_xr.js's, the
// same text in every story's carry (tools/studio/build.mjs pastes them here); the shell's Stories screen's hooks too
// (XR_HOME, xrHomeOK, xrHome). The studio keeps its own steers, trigOnly, trigFree, trigHeld, holdStick, HS, holdSticks,
// holdTurn, holdApply and holdRange (its items, groups and paint mode; the stories' parts of those names it never pastes)
//#use HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx XR_HOME xrHomeOK xrHome
// what a hand carries that the sticks steer: an item, a group, or the panel (v270: away, nearer and the spin)
const steers = k => !!(k.grab && (k.grab.target === 'item' || k.grab.target === 'group' || k.grab.target === 'panel'));
// the carrying hand's trigger is only a modifier (it swaps the sticks): a controller's, never a tracked hand's pinch (hands
// carry as they always did)
const trigOnly = c => steers(c) && !!c.src && !c.src.hand && !!c.src.gamepad;   // (no gamepad: it cannot swap them, so its trigger works as before)
// as a carry begins: what this hand's trigger had begun is dropped (a press waiting, a button held: nothing fires when it
// comes up; a colour drag ends as it would), so it is a modifier only from here
function trigFree(c) {
  if (!c.src || c.src.hand || !c.src.gamepad) return;
  const p = c.press;
  c.press = null; c.wantPress = false;
  if (p && p.kind === 'panel' && p.r && p.r.drag && p.r.end) p.r.end();
}
// paint mode (paintXR, e6r_paint.js): the carrying hand's trigger paints nothing, and held on after the carry, nothing
// until it is up again
function trigHeld(c, down) {
  const on = trigOnly(c);
  if (on) { if (down) c.tmod = true; } else if (!down) c.tmod = false;
  return on || !!c.tmod;
}
// a hand's stick into out ({ x, y }) for the carry of hand c: its own, or the other hand's while that one carries nothing
// else (both hands on one thing: either)
const _hsL = { x: 0, y: 0 }, _hsR = { x: 0, y: 0 };
function holdStick(c, hand, out) {
  out.x = out.y = 0;
  let k = null;
  for (let i = 0; i < XR.ctrls.length; i++) { const x = XR.ctrls[i]; if (x.src && x.g.visible && x.src.handedness === hand) { k = x; break; } }
  const gp = k && k.src.gamepad;
  if (!gp || !gp.axes || gp.axes.length < 4 || (k !== c && steers(k) && (k.grab.target !== c.grab.target || k.grab.id !== c.grab.id))) return out;   // (the panel has no id: its target tells)
  out.x = holdDz(gp.axes[2]); out.y = holdDz(gp.axes[3]);
  return out;
}
// once a frame, by the carrying hand, before the hand's pose: the roles (the carrying hand's trigger swaps them), G.kz (its
// size since it took hold, held within lo and hi: the size stick's up and down) and G.reach (the push stick's); the two
// sticks' left and right into HS for the turns (holdTurn; a group's in carryGroup)
const HS = { sx: 0, sy: 0, px: 0, py: 0 };
function holdSticks(c, G, dt, lo, hi) {
  HS.sx = HS.sy = HS.px = HS.py = 0;
  if (xrWalking()) { G.spOn = G.tlOn = false; return HS; }   // (the sticks move you instead, and what is carried comes along: stickMove)
  // (both hands on one thing: either's trigger)
  const L = holdStick(c, 'left', _hsL), R = holdStick(c, 'right', _hsR), o = carryOther(c, G.target, G.id), sw = holdTrig(c) || (!!o && holdTrig(o));
  if (sw !== !!G.sw) { G.sw = sw; G.spOn = G.tlOn = false; }   // (the roles swapped: each axis chosen afresh)
  const S = sw ? R : L, P = sw ? L : R;
  HS.sx = S.x; HS.sy = S.y; HS.px = P.x; HS.py = P.y;
  if (HS.sy) G.kz = clamp(G.kz * Math.exp(-HS.sy * HOLD.grow * dt), Math.min(lo, 1), Math.max(hi, 1));
  if (HS.py) G.reach = clamp(G.reach * Math.exp(-HS.py * HOLD.push * dt), 0.15, 8);
  return HS;
}
// how far the sticks may size an item from where it was taken: a twentieth to twenty times, and within its record's own
// limits (an empty has no size)
function holdRange(it, G) {
  const s = G.s0, mn = Math.min(s.x, s.y, s.z), mx = Math.max(s.x, s.y, s.z);
  const a = it.kind === 'o' ? 1e-4 / mx : it.kind === 'c' ? 0.05 / mn : it.kind === 'p' ? 0.01 / mn : it.kind === 'v' ? 0.2 / mn : it.kind === 'd' ? 0.05 / mn : it.kind === 'x' ? 0.01 / mn : it.kind === 's' ? 0.1 / G.rr : 1;
  const b = it.kind === 'o' ? 1e4 / mx : it.kind === 'c' ? 100 / mx : it.kind === 'p' ? 100 / mx : it.kind === 'v' ? 20 / mx : it.kind === 'd' ? 20 / mx : it.kind === 'x' ? 50 / mx : it.kind === 's' ? 20 / G.rr : 1;
  HR.lo = Math.max(1 / 20, a); HR.hi = Math.min(20, b);
  return HR;
}
const HR = { lo: 1, hi: 1 };
// the sticks' turns this frame on an item the hand holds as it is (its holder's turn and place as the hand gives them, in
// the scene's frame): SPIN and TILT (what cannot tilt: SPIN on both) about its own axes, each chosen as its stick leaves
// the dead zone and kept while it is held, into G.sq
const _hW = new THREE.Quaternion(), _hM = new THREE.Vector3();
function holdTurn(it, G, dt, tilts) {
  const spin = HS.px + (tilts ? 0 : HS.sx), tilt = tilts ? HS.sx : 0;
  if (!spin) G.spOn = false;
  if (!tilt) G.tlOn = false;
  if (!spin && !tilt) return;
  const H = it.holder;
  // (its turn in the room as shown: the scene's turn, the hand's, the sticks' so far; its middle as the hand holds it)
  _hW.copy(_mi).invert().multiply(H.quaternion).multiply(G.sq);   // (_mi: the scene's turn undone, carryItem)
  // (each axis chosen leaving out the one the other stick is turning it about, if it is)
  if (spin && !G.spOn) { ownUp(_hW, G.spA, tilt && G.tlOn ? ownIdx(G.tlA) : -1); G.spOn = true; }
  if (tilt && !G.tlOn) {
    _hM.set(0, 0, 0);
    if (it.kind === 'o' && it.model) _hM.copy(it.proxy.position).multiply(G.s0).applyQuaternion(H.quaternion);
    ownFacing(_hW, GL.world.localToWorld(_hM.add(H.position)), XR.head, G.tlA, spin && G.spOn ? ownIdx(G.spA) : -1); G.tlOn = true;
  }
  if (spin) ownTurn(G.sq, G.spA, spin * HOLD.turn * dt);   // (pushed right: its near side goes right)
  if (tilt) ownTurn(G.sq, G.tlA, -tilt * HOLD.turn * dt);   // (pushed right: clockwise seen from you)
}
// the sticks' size and turn on the pose the hand gives it: about its middle (an object's own box's; the others' holders
// stand at their middles), the turn G.sq on the right of the hand's; a sound's reach instead of a size
const _hm = new THREE.Vector3();
function holdApply(it, G) {
  const H = it.holder, model = it.kind === 'o' && it.model;
  if (it.kind === 's') { it.carryR = clamp(r2(G.rr * G.kz), 0.1, 20); return; }
  if (model) H.position.add(_hm.copy(it.proxy.position).multiply(G.s0).applyQuaternion(H.quaternion));   // (its middle, as the hand holds it)
  if (it.kind !== 'e') H.scale.copy(G.s0).multiplyScalar(G.kz);
  H.quaternion.multiply(G.sq);
  if (model) H.position.sub(_hm.copy(it.proxy.position).multiply(H.scale).applyQuaternion(H.quaternion));
}
// the other hand carrying the same thing (a loop, not a closure: no garbage a frame)
function carryOther(c, target, id) {
  for (let i = 0; i < XR.ctrls.length; i++) { const k = XR.ctrls[i]; if (k !== c && k.grab && k.grab.target === target && k.grab.id === id && k.src && k.g.visible) return k; }
  return null;
}
// an item in the hand: where the hand puts it (an object, a cut-out, a shape or an empty, moving freely, turns with the
// hand as a real object would; else, and a cube always, it turns only about the vertical; a sound only moves); both hands
// on an object, a cut-out or a shape size it (a twentieth to twenty times; a cut-out and a shape every side alike) and move
// it with their middle; one hand on it, the sticks steer it (holdSticks, holdTurn)
const _mq = new THREE.Quaternion(), _mi = new THREE.Quaternion(), _mv = new THREE.Vector3(), _me = new THREE.Euler();
function carryItem(c, dt) {
  const G = c.grab, it = STU.items.get(G.id);
  if (!it) { c.grab = null; XR.lost = true; return; }
  const o = carryOther(c, 'item', G.id);
  GL.world.updateWorldMatrix(true, false);   // (only the scene's own frame, v242: a forced walk of the whole scene every frame of a carry was 0.7 ms; what reads an item's place makes its own current)
  _mi.copy(GL.world.getWorldQuaternion(_mq)).invert();
  if (o && !G.vis && (it.kind === 'o' || it.kind === 'x' || it.kind === 'p' || it.kind === 'v' || it.kind === 'd')) {
    if (c.i < o.i) return;   // (once a frame, by the second hand)
    const d = c.o.distanceTo(o.o), vec = it.kind === 'x' || it.kind === 'p' || it.kind === 'v' || it.kind === 'd';
    _mv.copy(c.o).add(o.o).multiplyScalar(0.5);
    const W = G.two || (G.two = o.grab.two = { d0: Math.max(0.05, d), s0: vec ? it.holder.scale.clone() : it.holder.scale.x, m0: _mv.clone(), p0: it.holder.getWorldPosition(new THREE.Vector3()) });   // (as shown: the sticks may have sized it since its record was last written)
    it.holder.position.copy(GL.world.worldToLocal(W.p0.clone().add(_mv).sub(W.m0)));
    if (vec) it.holder.scale.copy(W.s0).multiplyScalar(clamp(d / W.d0, 1 / 20, 20));   // (every side alike: its shape kept)
    else it.holder.scale.setScalar(clamp(W.s0 * d / W.d0, W.s0 / 20, W.s0 * 20));
    wkTouch(it.holder); carryWrite(it);
    return;
  }
  if (o) { if (c.i < o.i) return; }
  if (G.two) xrRegrip(c);
  if (!G.sq) holdInit(G);
  const rec = !!REC && REC.id === it.id;   // (recording its path: the sticks turn and push it, never size it; e6f_path.js)
  if (rec || G.vis) holdSticks(c, G, dt, 1, 1);   // (moved without editing: never sized)
  else { const r = holdRange(it, G); holdSticks(c, G, dt, r.lo, r.hi); }
  _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);   // the hand's turn since it took hold
  _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
  if (_gv.length() > 30) _gv.setLength(30);
  _gv.applyQuaternion(_gq).add(c.o);
  it.holder.position.copy(GL.world.worldToLocal(_gv));
  if (it.kind !== 's') {
    // (moving freely, not a cube: it turns with the hand and the sticks may tilt it; else level by the hand, only a yaw,
    // and the sticks only spin it about its own upright axis, a tilt it had kept)
    const tilts = XR.free && it.kind !== 'c';
    let q;
    if (tilts) q = _mq.copy(_gq).multiply(G.r0);
    else { _me.setFromQuaternion(_gq, 'YXZ'); q = _mq.setFromAxisAngle(_xY, _me.y).multiply(G.r0); }
    it.holder.quaternion.copy(q.premultiply(_mi));
    holdTurn(it, G, dt, tilts && !(rec && REC.floor));   // (recording on the floor: it turns only about the vertical, recFloor, so no tilt)
  }
  holdApply(it, G); wkTouch(it.holder);   // (v246: the roots, e2_scene.js)
  if (it.kind === 'c') it.holder.rotation.set(0, _me.setFromQuaternion(it.holder.quaternion, 'YXZ').y, 0);
  if (rec) recStep(); else if (G.wear) gogCarry(c, it); else carryWrite(it);   // (recording: nothing written until it is let go, its pose sampled now; the goggles never: e6z_goggles.js)
}
// a group in the hand: its pivot where the hand puts it, its members keeping their places about it; level, taking only a
// yaw from the hand's turn while free moving is on; both hands size it about its pivot (a twentieth to twenty times) and
// move it with their middle; one hand on it, the sticks size it, spin it about its pivot (both sticks' left and right: a
// group never tilts) and push or pull it (holdSticks). Records written ten times a second (and as it is let go: groupLetGo), the members shown where the hand
// puts them meanwhile
function carryGroup(c, dt) {
  const G = c.grab, g = STU.items.get(G.id);
  if (!g || g.kind !== 'g' || !g.base) { c.grab = null; groupLetGo(c, G); return; }   // (gone meanwhile, as from the room: its members let go)
  const T = g.T, o = carryOther(c, 'group', G.id);
  GL.items.updateWorldMatrix(true, false);   // (the items' frame only, v242: no forced walk of the whole scene a frame)
  if (o) {
    if (c.i < o.i) return;   // (once a frame, by the second hand)
    const d = c.o.distanceTo(o.o);
    _mv.copy(c.o).add(o.o).multiplyScalar(0.5);
    const W = G.two || (G.two = o.grab.two = { d0: Math.max(0.05, d), m0: GL.items.worldToLocal(_mv.clone()), t0: T.t.clone(), k0: T.k });
    T.k = clamp(W.k0 * d / W.d0, 1 / 20, 20);
    T.t.copy(W.t0).add(GL.items.worldToLocal(_mv.clone())).sub(W.m0);
  } else {
    if (G.two) groupRegrip(c);
    holdSticks(c, G, dt, 1 / 20 / G.k0, 20 / G.k0);   // (the group a twentieth to twenty times its size as it began)
    G.sth += (HS.sx + HS.px) * HOLD.turn * dt;   // (level: SPIN on both sticks' left and right, about its pivot)
    _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);   // the hand's turn since it took hold
    _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
    if (_gv.length() > 30) _gv.setLength(30);
    _gv.applyQuaternion(_gq).add(c.o);
    T.t.copy(GL.items.worldToLocal(_gv)).sub(g.base.P);
    // (moving freely it turns with the hand; the scene turned by the sticks meanwhile, stickMove, taken off again, so it
    // stays as the hand holds it)
    T.th = G.th0 + (XR.free ? _me.setFromQuaternion(_gq, 'YXZ').y - (XR.walk.yaw - (G.wy0 || 0)) : 0) + G.sth;
    T.k = G.k0 * G.kz;
  }
  const t = performance.now(), write = t - (g.wrote || 0) >= 100;
  if (write) g.wrote = t;
  groupMove(g.base, T.t, T.th, T.k, write);
}
// the grip on a selected cube's corner: the opposite corner stays, this one follows the hand (each side at least 10 cm)
function stretchCube(c) {
  const G = c.grab, it = STU.items.get(G.id);
  if (!it) { c.grab = null; XR.lost = true; return; }
  if (it.kind === 'x' || it.kind === 'p') { stretchCut(c, G, it); return; }   // (a shape's corners: a cube's)
  GL.world.updateMatrixWorld(true);
  const r = it.rec, cor = GL.world.worldToLocal(_mv.copy(c.o)).add(G.off).sub(G.opp).applyAxisAngle(_xY, -r.yaw);
  const size = [0, 1, 2].map(i => Math.max(0.1, cor.getComponent(i) * G.sg[i]));
  const mid = new THREE.Vector3(G.sg[0] * size[0] / 2, G.sg[1] * size[1] / 2, G.sg[2] * size[2] / 2).applyAxisAngle(_xY, r.yaw).add(G.opp);
  it.holder.position.copy(mid); it.holder.scale.fromArray(size);
  wkTouch(it.holder); carryWrite(it);
}
// the grip on a selected cut-out's corner: the opposite corner stays, this one follows the hand, its turn kept (each side
// at least 1 cm)
function stretchCut(c, G, it) {
  GL.world.updateMatrixWorld(true);
  const iq = _mq.copy(G.q).invert(), cor = GL.world.worldToLocal(_mv.copy(c.o)).add(G.off).sub(G.opp).applyQuaternion(iq);
  const size = [0, 1, 2].map(i => Math.max(0.01, cor.getComponent(i) * G.sg[i]));
  it.holder.position.set(G.sg[0] * size[0] / 2, G.sg[1] * size[1] / 2, G.sg[2] * size[2] / 2).applyQuaternion(G.q).add(G.opp);
  it.holder.quaternion.copy(G.q); it.holder.scale.fromArray(size);
  wkTouch(it.holder); carryWrite(it);
}
// a stick pushed up or down while its ray is on the studio's panel (its own, or its copy on the menu's Story tab) scrolls
// the pane there when it is taller than the panel: up shows what is above. A dead zone, then faster the further it is
// pushed, and faster still the longer it is held (from a third of the speed to all of it in 0.8 s); held at the ends as
// Up and More are. Never while something is carried (the sticks steer it then: holdSticks), nor while the sticks move you
// (moving with the sticks: they move you wherever the ray is; the pane's Up and More still scroll it)
const SCROLL = { dz: 0.2, slow: 0.25, fast: 1.6, ramp: 0.8 };   // (speeds in the pane's heights a second)
function stickScroll(c, gp, dt) {
  const h = c.hover, y = gp && gp.axes.length >= 4 ? gp.axes[3] : 0;
  if (!h || h.kind !== 'panel' || h.P !== XR.main || c.grab || XR.ctrls.some(steers) || XR.stories || APP.mode !== 'explore' || xrWalking() || Math.abs(y) < SCROLL.dz) { c.scrollT = 0; return; }
  const tab = X.tab, max = X.scrollMax[tab] || 0, view = X.scrollView || 1000;
  if (!(max > 0)) { c.scrollT = 0; return; }
  c.scrollT = (c.scrollT || 0) + dt;
  const m = (Math.abs(y) - SCROLL.dz) / (1 - SCROLL.dz), ramp = Math.min(1, 1 / 3 + c.scrollT / SCROLL.ramp * 2 / 3);
  const v = (SCROLL.slow + (SCROLL.fast - SCROLL.slow) * m * m) * ramp * view;
  // (the stick's fraction kept between frames; Up or More pressed meanwhile: from where they put it)
  const F = X.scrollF;
  if (F.tab !== tab || F.at !== (X.scroll[tab] || 0)) { F.tab = tab; F.v = X.scroll[tab] || 0; }
  F.v = clamp(F.v + Math.sign(y) * v * dt, 0, max);
  F.at = X.scroll[tab] = Math.round(F.v);
}
// VR (not passthrough), nothing carried: the left stick walks you through the scene (it moves, not the rig), the right
// stick turns you 30 degrees a flick, about where you stand. Not a stick whose ray is on the studio's panel (it scrolls
// there: stickScroll); a turn held there waits for the stick to come back to the middle. The studio's own sticks: not
// while they move you (moving with the sticks: stickMove)
function stickWalk(c, gp, dt) {
  // (v203: not while the VR goggles are on: both sticks steer their game, and you stay where you sit; e6z_goggles.js)
  if (!XR.clear || APP.mode !== 'explore' || XR.stories || xrAway() || xrWalking() || gogOn() || XR.ctrls.some(k => k.grab) || !gp || gp.axes.length < 4) return;
  const ax = gp.axes[2], ay = gp.axes[3], hand = c.src.handedness;
  if (c.hover && c.hover.kind === 'panel') { if (hand === 'right' && Math.abs(ax) >= 0.3) XR.turnArm = false; return; }
  if (hand === 'left') {
    const m = Math.hypot(ax, ay);
    if (m < 0.15) return;
    GL.rig.updateMatrixWorld(true);
    _gh.set(0, 0, -1).applyQuaternion(XR.headQ).applyQuaternion(_gr.copy(GL.rig.quaternion).invert());
    _gh.y = 0;
    if (_gh.lengthSq() < 1e-6) return;
    _gh.normalize();
    const v = 1.5 * dt * Math.min(1, (m - 0.15) / 0.85) / m, fx = -ay * v, sx = ax * v;   // (forward and to the side)
    XR.walk.x -= _gh.x * fx - _gh.z * sx; XR.walk.z -= _gh.z * fx + _gh.x * sx;
  } else if (hand === 'right' && !shipFlying()) {
    let th = turnSmooth(ax, dt, -1);   // (v202: the shell's Turn setting, smooth by default)
    if (th === null) {
      if (Math.abs(ax) < 0.3) { XR.turnArm = true; return; }
      if (!XR.turnArm || Math.abs(ax) < 0.7) return;
      XR.turnArm = false;
      th = ax > 0 ? Math.PI / 6 : -Math.PI / 6;
      buzz(c, 0.2, 12);
    } else { XR.turnArm = false; if (!th) return; }
    const h = GL.rig.worldToLocal(_gv.copy(XR.head)), cs = Math.cos(th), sn = Math.sin(th);
    const dx = XR.walk.x - h.x, dz = XR.walk.z - h.z;
    XR.walk.x = h.x + cs * dx + sn * dz; XR.walk.z = h.z - sn * dx + cs * dz; XR.walk.yaw += th;
  }
}
// Moving with the sticks (the shell's HOST.xr.walk, the left stick clicked twice since v132, the same setting as in every story; the owner,
// 8 November 2026: "i want stick movement in studio mode too, just make it switchable with the double stick click so that
// i can switch between the two modes of stick operation in studio mode"): in VR, on, the sticks move you, by the shell's
// numbers, also while something is carried (it comes along in the hand: carry something far across the scene) and
// wherever the ray is (the pane scrolls by its Up and More); the studio's own sticks rest meanwhile (xrWalking:
// stickWalk, holdSticks, stickScroll). The studio moves you itself, as its own walk does (XR.walk: the scene moves, the
// rig and its panels stay with you), in a shared room too (the shell's travel stays as it is: HOST.xr.walkSelf), so the
// panels behave alike in both modes, in a room and out, and the others see you where you really stand: the left stick
// along the floor where your head faces, 1.5 m/s at full push (a dead zone of 0.2, the rate the push's square past it),
// the right stick about your head, smoothly (v202, the shell's Turn: smooth, the default: up to 90 degrees a second, a
// dead zone of 0.15, the push's square past it) or 30 degrees a flick past 0.6, again once it is back under 0.3 (Turn:
// steps; the studio's own walk, stickWalk, follows the same setting). Switching either way
// keeps where you are (XR.walk stays as it was; Recenter takes it back, as for the studio's own walk). AR: you walk for
// real, and the studio's sticks steer and scroll (the shell refuses the double click there and says why)
const MOVE = { dz: 0.2, speed: 1.5, turn: Math.PI / 6, flick: 0.6, back: 0.3, tdz: 0.15, rate: Math.PI / 2 };
// the turn this frame while the shell's Turn setting is smooth (sign: which way a push to the right turns the walk), else
// null (steps: the flick's own lines)
function turnSmooth(ax, dt, sign) {
  if (!(HOST.xr && HOST.xr.turn && HOST.xr.turn() === 'smooth')) return null;
  const a = Math.abs(ax);
  if (a <= MOVE.tdz || !dt) return 0;
  const k = Math.min(1, (a - MOVE.tdz) / (1 - MOVE.tdz));
  return -sign * Math.sign(ax) * MOVE.rate * k * k * dt;
}
const xrSelfMove = () => !!(HOST.xr && HOST.xr.walkSelf && HOST.xr.walkSelf());
// (a spaceship flying, the shell's ships.js: the right controller is the ship's, so its stick turns nothing here)
const shipFlying = () => !!(HOST.ships && HOST.ships.flying && HOST.ships.flying());
// once a frame for each controller, before any carry (xrBegin), so what a hand carries is placed on the scene as it now
// stands: true when it moved the scene
function stickMove(c, dt) {
  const gp = c.src && c.g.visible && c.src.gamepad;
  // (not while a path is recorded: moving the scene under the hand would go into the recorded path)
  if (!XR.clear || XR.stories || xrAway() || !xrSelfMove() || REC || gogOn() || !gp || !gp.axes || gp.axes.length < 4) { c.moveArm = false; return false; }   // (the VR goggles on: you stay where you sit)
  const ax = +gp.axes[2] || 0, ay = +gp.axes[3] || 0, hand = c.src.handedness;
  if (hand === 'left') {
    const m = Math.hypot(ax, ay);
    if (m <= MOVE.dz || !dt) return false;
    GL.rig.updateMatrixWorld(true);
    _gh.set(0, 0, -1).applyQuaternion(XR.headQ).applyQuaternion(_gr.copy(GL.rig.quaternion).invert());
    _gh.y = 0;
    if (_gh.lengthSq() < 1e-8) _gh.set(0, 0, -1);   // (looking straight down or up: -z)
    _gh.normalize();
    const k = Math.min(1, (m - MOVE.dz) / (1 - MOVE.dz)), v = MOVE.speed * k * k * dt / m, fx = -ay * v, sx = ax * v;   // (forward and to the side)
    XR.walk.x -= _gh.x * fx - _gh.z * sx; XR.walk.z -= _gh.z * fx + _gh.x * sx;
    return true;
  }
  if (hand !== 'right' || shipFlying()) return false;
  let th = turnSmooth(ax, dt, -1);
  if (th === null) {
    if (Math.abs(ax) < MOVE.back) { c.moveArm = true; return false; }
    if (!c.moveArm || Math.abs(ax) < MOVE.flick) return false;
    c.moveArm = false;
    th = ax > 0 ? MOVE.turn : -MOVE.turn;
  } else { c.moveArm = false; if (!th) return false; }
  GL.rig.updateMatrixWorld(true);
  const h = GL.rig.worldToLocal(_gv.copy(XR.head)), cs = Math.cos(th), sn = Math.sin(th);
  const dx = XR.walk.x - h.x, dz = XR.walk.z - h.z;
  XR.walk.x = h.x + cs * dx + sn * dz; XR.walk.z = h.z - sn * dx + cs * dz; XR.walk.yaw += th;
  return true;
}
// which the sticks are now, for the panels' lines: 'move' (they move you), 'own' (the studio's) or 'ar' (passthrough: you
// walk for real; the studio's steer and scroll)
const stickMode = () => (XR.on && !XR.clear ? 'ar' : xrWalking() ? 'move' : 'own');
function xrPoint(c, dt) {
  const g = c.g;
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; xrLetGo(c); return; }   // (a controller gone lets go)
  c.o.setFromMatrixPosition(g.matrix);
  c.d.set(0, 0, -1).transformDirection(g.matrix);
  let hit = null, dist = 2.5;
  // panels first: they are drawn on top of everything
  XR.raycaster.set(c.o, c.d);
  const hs = gogHide() ? [] : XR.raycaster.intersectObjects(XR.panelMeshes.filter(m => m.visible), false);   // (the VR goggles' game drawn: the studio's panels hidden, nothing of it pointable)
  // then the shared room's own things (its panel, the other stations, a calibration), if nearer than a panel
  const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);
  if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }   // (this panel in the shell's menu, its Story tab)
  else if (sh) { hit = sh; dist = sh.dist; }
  else if (xrAway() || gogHide()) hit = null;   // away from its station in a shared room: nothing of the story to point at
  else if (hs.length) {
    const h = hs[0], P = XR.panels.find(q => q.mesh === h.object);
    hit = { kind: 'panel', P, x: h.uv.x * P.w, y: (1 - h.uv.y) * P.h, point: h.point };
    dist = h.distance;
  } else if (!XR.stories && APP.mode === 'explore') {
    // an item (editing: lit, its name shown), else the floor (the dot only)
    // (nothing else found, and the controller inside an object's unseen box: that object, as you stand in a room scan)
    // (the scene's matrices as xrBegin made them; again only when the other hand's press or carry moved something since)
    if (XR.pickStale && editOn()) { XR.pickStale = false; GL.world.updateMatrixWorld(true); }
    const ih = !DEV.pick ? null : editOn() ? rayPick(XR.raycaster, { inside: true }) : visitPick(XR.raycaster);   // (without editing: only what anyone may move, v140; the switch pick: false, none)
    // a screen's bar (e6q_screens.js): pressed, never selected; a ray on a screen or its bar lights the bar for 3 s
    const bh = DEV.pick ? screenRay(XR.raycaster, performance.now()) : null;
    if (bh && (!ih || bh.dist <= ih.dist + 0.02)) { hit = { kind: 'bar', id: bh.id, key: bh.key, frac: bh.frac, point: bh.point }; dist = bh.dist; }
    else if (ih) { hit = { kind: 'item', id: ih.id, corner: ih.corner, point: ih.point, ray: ih.ray, inside: !!ih.inside }; dist = ih.dist; }
    else {
      const ts = XR.raycaster.intersectObjects(XR.solid, false);
      if (ts.length && ts[0].distance < 30) { hit = { kind: 'floor', point: ts[0].point.clone() }; dist = ts[0].distance; }
    }
  }
  c.hover = hit;
  // a soft tick as the ray comes onto a button of the story's panels (as on the shell's menu)
  const hr = hit && hit.kind === 'panel' && hit.P.at(hit.x, hit.y), hk = hr && hr.fn ? XR.panels.indexOf(hit.P) + '.' + hr.id : '';
  if (hk && hk !== c.hk) sfxPlay('hover', 'world', hit.point);
  c.hk = hk;
  // (the seek bar held: it follows the ray along the bar)
  if (c.press && c.press.kind === 'bar' && c.press.seek && hit && hit.kind === 'bar' && hit.id === c.press.id && hit.key === 'seek' && Math.abs(hit.frac - (c.press.frac || 0)) > 0.002) { c.press.frac = hit.frac; screenBarPress(hit.id, 'seek', hit.frac); }
  paintXR(c, c.src.gamepad, dt);   // (paint mode: the trigger draws a stroke from just ahead of the controller; e6r_paint.js)
  if (c.wantPress) { c.wantPress = false; if (!trigOnly(c)) { xrPress(c); XR.pickStale = true; } }   // (the carrying hand's trigger only swaps the sticks: trigOnly)
  // (v242: a carry no longer marks the scene stale, pickStale, for a whole walk of the rig in the next xrBegin: frame()'s walk
  // and the render's after the carry leave every matrix current for the next frame's picks; a press still does)
  if (c.grab) { const p0 = pT(); carry(c, dt); if (PRF.on) PRF.carry = (PRF.carry || 0) + performance.now() - p0; }
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  // the sticks walk and turn (VR)
  const gp = c.src.gamepad;
  if (gp) {
    stickScroll(c, gp, dt);
    stickWalk(c, gp, dt);
  }
  c.ray.scale.z = dist;
  if (hit) {
    c.dot.visible = true;
    c.dot.position.copy(hit.point);
    c.dot.lookAt(XR.head);
    c.dot.scale.setScalar(0.005 * Math.max(0.3, c.dot.position.distanceTo(XR.head)));
  } else c.dot.visible = false;
}

// ---------------------------------------------------------------- frames --
const _xUp = new THREE.Vector3(0, 1, 0);
// (v235) o stands where its matrix (made at the last walk) says: its position, turn and size unchanged since
const _xst = new THREE.Matrix4();
function xrStill(o) {
  const a = _xst.compose(o.position, o.quaternion, o.scale).elements, b = o.matrix.elements;
  for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false;
  return true;
}
function xrBegin(frame, dt) {
  const q0 = pT();   // (the profile's sections, when on: e2_scene.js)
  xrSettings();
  const ref = GL.renderer.xr.getReferenceSpace();
  const pose = frame && ref ? frame.getViewerPose(ref) : null;
  if (pose) {
    const p = pose.transform.position, q = pose.transform.orientation;
    XR.head.set(p.x, p.y, p.z); XR.headQ.set(q.x, q.y, q.z, q.w);
    mirGrips(frame, ref);   // (your grips or wrists, for a mirror: e6l_puppet.js)
    if (XR.needRecenter) { if (!HOST.anchor.held()) xrRecenter(); XR.needRecenter = false; } // an anchored place stays put
    // anchored: the spot in the room carries the frame that holds the panels, the Stories screen and the scene
    // (asked only once the headset has a pose, so a new anchor goes where things really are)
    const A = HOST.anchor.frame(frame, ref);
    if (A) { GL.rig.position.fromArray(A.p); GL.rig.quaternion.setFromAxisAngle(_xUp, A.yaw); }
    XR.atSt = !!(A && A.room);   // (at a station the rig is its spot, 1.6 m over the room's floor; the scene the room's: xrPlace)
    // the real floor: the session's local-floor, as a height in the renderer's local space
    if (XR.floorSpace) { try { const fp = frame.getPose(XR.floorSpace, ref); if (fp) XR.floorY = fp.transform.position.y; } catch (e) { XR.floorSpace = null; } }
    // in a shared room no Stories screen: a story is reached by walking into its station's circle, and at its station it
    // is the station's (a shell without HOST.room.away: only there); leaving the room brings it back, as for a new wearer
    const roomOnly = xrRoomOnly();
    if (XR.inRoom && !roomOnly) xrFreshStart();
    XR.inRoom = roomOnly;
    // (at an All stories circle its cards are the Stories screen, opened as the panel's Stories button opens it, and they
    // close once a story is picked there or the headset walks into another circle; a shell whose home cannot host them:
    // no cards, the studio shows)
    if (xrCards() && !XR.stories && xrHomeOK()) { XR.stories = true; XR.inStory = false; XR.kbd.open = false; APP.playing = false; }
    if (XR.stories && !xrCards() && (roomOnly || (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();
  }
  const bl = XR.session && XR.session.renderState.baseLayer;
  if (bl) {
    if (bl.framebufferHeight) XR.viewH = bl.framebufferHeight;
    if (!XR.fov) {
      XR.fov = true;
      try { if ('fixedFoveation' in bl) bl.fixedFoveation = 0.5; } catch (e) { /* not supported */ }
    }
  }
  // moving with the sticks (stickMove): the scene moved first, so a carried item is placed on it as it now stands
  let moved = false;
  for (const c of XR.ctrls) moved = stickMove(c, dt) || moved;
  if (moved) xrPlace();
  // (v235) the whole rig walked only when it or the scene stands elsewhere than at the last render (a recentre, an
  // anchor, the sticks, xrPlace) or a press or carry changed the scene (pickStale): else the render's own walk left
  // every matrix current (a scene of some 2,000 nodes cost 0.7 ms a walk), and only the rig's own is made again
  if (DEV.walk !== 'none' && (moved || XR.pickStale || !xrStill(GL.rig) || !xrStill(GL.world))) { GL.rig.updateMatrixWorld(true); pC('rig: whole walks (xrBegin)'); }   // (the switch walk: 'none' leaves it to the render's walk, e2_scene.js)
  else GL.rig.updateWorldMatrix(true, false);
  XR.pickStale = false;   // (the scene's matrices current for the controllers' picks: rayPick makes none of its own)
  _xinv.copy(GL.world.matrixWorld).invert();
  wallsXR(frame, ref);   // (the room's walls from the room scan in AR, for things on walls: e6o_walls.js)
  scanXR(frame, ref);   // (the room scan saved as a model of the scene: e6p_scan.js)
  let q = pA('xr: head, anchor, rig walk, room scan', q0);
  for (const c of XR.ctrls) xrPoint(c, dt);
  if (PRF.on) { q = pA('xr: rays (pick, press)', q); pMove('xr: rays (pick, press)', 'xr: grip carry', PRF.carry); PRF.carry = 0; }
  xrLost();
  holdStep();
  q = pA('xr: holds', q);
  // away from its station in a shared room the story waits, silent (hidden in xrUpdate, not pointable in xrPoint); a
  // pause made here is not the room's (the shell takes no clock or state from a headset that is not at a station)
  if (xrAway() || xrCards()) { APP.playing = false; SLIDE.tail = null; }
  for (const P of XR.panels) {
    let hv = null;
    for (const c of XR.ctrls) {
      if (c.hover && c.hover.kind === 'panel' && c.hover.P === P) { const r = P.at(c.hover.x, c.hover.y); if (r) hv = r.id; }
    }
    P.hover = hv;
  }
  // the item a controller points at (or holds) lights up and shows its name; a cube's corner too
  const ch = XR.ctrls.find(c => c.grab && c.grab.id) || XR.ctrls.find(c => c.hover && c.hover.kind === 'item');
  STU.hover = ch ? (ch.grab ? ch.grab.id : ch.hover.id) : '';
  const cc = XR.ctrls.find(c => c.grab && c.grab.target === 'corner') || XR.ctrls.find(c => c.hover && c.hover.kind === 'item' && c.hover.corner !== undefined);
  STU.hotCorner = cc ? { id: (cc.grab || cc.hover).id, k: cc.grab && cc.grab.target === 'corner' ? [0, 1, 2].reduce((k, i) => k + (cc.grab.sg[i] > 0 ? 1 << i : 0), 0) : cc.hover.corner } : null;
  pA('xr: panels\' hover, what is pointed at', q);
  xrHome();   // (last: the shell's Stories screen hangs its cards on the rig, lights what the rays point at, shows or hides them)
}
function xrUpdate(S) {
  const q0 = pT();   // (the profile's sections, when on: e2_scene.js)
  // the Stories screen (the shell's cards: xrHome, v270) replaces the story's panels and hides the story
  const land = !!XR.stories, away = xrAway();   // (away from its station in a shared room: the story hidden, only the shell's things)
  // cards hidden: no story panel at all, in story and explore mode (the Stories screen, the shell's menu and its
  // clock stay, and its Story tab plays); cards in 3D: the panels stand in the scene, as the labels' signs do (the
  // labels have their own setting). And this story's panels (xrPanels): controls only keeps just the foot bar, hidden
  // neither
  const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden' && !gogHide();   // (the VR goggles' game drawn: no studio panel)
  XR.main.want = XR.main.mesh.visible = pv && pm === 'shown';   // (want: what xrUpdate shows; a panel it does not show is not drawn, panelTick)
  XR.foot.want = XR.foot.mesh.visible = pv && pm !== 'hidden';
  panelDepth(XR.main, XR.cm === 'fixed'); panelDepth(XR.foot, XR.cm === 'fixed');
  GL.world.visible = !land && !away && !gogHide();   // (the VR goggles' game drawn here: the scene hidden for you, not unloaded)
  if (land !== XR.landShown) { XR.landShown = land; HOST.setUrl(land); }
  // (the rig's and the scene's own frames, for the two worldToLocal below: not the whole scene again, which xrBegin and
  // frame() have walked this frame and render walks once more; v223, audit row E)
  GL.world.updateWorldMatrix(true, false);
  XR.camLocal.copy(XR.head);
  GL.world.worldToLocal(XR.camLocal);
  // labels in 3D: each sign turns to you (placeLabelXR) from the world's frame back to the rig's, where your head is
  XR.signL.copy(GL.world.quaternion).invert();
  GL.rig.worldToLocal(XR.signH.copy(XR.head));
  const story = APP.mode === 'story';
  if (DEV.labels) for (const L of ST.labels) {
    if (story) placeLabelXR(L, fadeVal(storyT(APP.t), L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0), S);
    else hideLabelXR(L);
  }
  if (DEV.labels) for (const L of LBL.sets) placeLabelXR(L, setLabelAlpha(L, S), S);
  if (DEV.labels) for (const L of LBL.extra) {
    if (!story && L.txt) placeLabelXR(L, L.show, S);
    else hideLabelXR(L);
  }
  let q = pA('xr: panels shown, scene labels placed', q0);
  if (DEV.labels) xrTip(S);
  q = pA('xr: labels and tip', q);
  const now = performance.now();
  XR.landN = 0;   // (the Stories screen's cards drawn for the first time this frame: panelTick)
  if (DEV.panel) for (const P of XR.panels) panelTick(P, now);   // (the switch panel: false, none of it)
  pA('xr: panels (signature, paint, upload)', q);
}

// --------------------------------------------------------------- session --
function xrMsg(text) {
  const el = $('#xrmsg');
  el.textContent = text; el.style.display = 'block';
  clearTimeout(xrMsg.t);
  xrMsg.t = setTimeout(() => { el.style.display = 'none'; }, 6000);
}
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
    if (ref && ref.addEventListener) ref.addEventListener('reset', () => { XR.needRecenter = true; });
    xrFloor(session);
  } catch (err) {
    console.error(err);
    xrMsg('Could not start the headset view: ' + (err && err.message ? err.message : err));
    try { await session.end(); } catch (e) { /* already ended */ }
    if (XR.on) xrEnded();
  }
}
function xrEnterScene() {
  XR.stories = false;
  XR.on = true; XR.needRecenter = true; XR.fov = false; XR.tipI = -1;
  XR.free = xrFreeOn(); XR.lm = xrLabelMode(); XR.cm = xrCardMode();   // (as the shell has them: nothing to turn off or on at the first frame)
  document.body.classList.add('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  tcAttach();   // (the page's arrows are not drawn in a headset)
  XR.clear = !(XR.session.environmentBlendMode && XR.session.environmentBlendMode !== 'opaque') && XR.mode !== 'immersive-ar';
  applyTheme();
  GL.stars.material.size = 2.2;
  for (const P of XR.panels) { P.mesh.visible = true; P.last = ''; }
  XR.kbd.open = false;
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.o = -1;
  // every headset session starts the story from the top; entered from the start screen, it shows the Stories menu first
  // (not in a shared room: there a story is reached by walking into its station's circle)
  XR.inRoom = xrRoomOnly();
  const fromStart = (HOST.picking || HOST.landingVR) && !XR.inRoom;
  HOST.landingVR = false;
  HOST.closePicker();
  // (a shell whose home cannot host the Stories screen: the studio opens at its start and plays)
  if (fromStart && xrHomeOK()) { APP.enterStory(0); APP.playing = false; XR.stories = true; XR.inStory = false; audioSync(); }
  else if (fromStart) { APP.enterStory(0); XR.inStory = true; APP.playing = APP.mode === 'story'; audioSync(); }
  else { XR.inStory = true; if (APP.mode === 'story') APP.playing = true; } // already in a story: carry on where you were
  $('#tip').style.opacity = 0;
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.el.style.opacity = 0;
  if (document.fonts && !XR.fontOK) {
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => {
      XR.fontOK = 1; TXW.clear();
      [...ST.labels, ...LBL.sets, ...LBL.extra].forEach(dropSprite);
    }).catch(() => {});
  }
}
// Headset taken off (or put to sleep) for more than a few seconds: treat the next
// wearer as a new visitor. Restart the story and place everything in front of them
// (when anchored, everything stays at its spot in the room).
const XR_AWAY_MS = 3000;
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
function xrFreshStart() {
  XR.kbd.open = false; XR.kbd.q = '';
  for (const c of XR.ctrls) { c.press = null; xrLetGo(c); c.wantPress = false; }
  XR.pSpin = 0;   // (a new wearer's panel carry starts with no spin of the last wearer's, in a room too: v270 review)
  xrLost();
  // in a shared room the story and its place stay (at its station the room's clock and state go on applying; away from
  // one a new wearer walks up to a station: no Stories screen in a room)
  if (HOST.collab.mine() || xrRoomOnly()) { lastNow = 0; return; }
  APP.enterStory(0);
  // a new wearer lands in the Stories screen (a shell whose home cannot host it: the studio from its start, playing)
  if (xrHomeOK()) { APP.playing = false; XR.stories = true; XR.inStory = false; } else { XR.inStory = true; APP.playing = APP.mode === 'story'; }
  audioSync();
  XR.needRecenter = true; // uses the new wearer's head position and direction on the next frame
  lastNow = 0;
}
// a story picked inside the headset takes over the running session
function xrAdopt() {
  XR.session = HOST.session; XR.mode = HOST.mode;
  XR.session.addEventListener('visibilitychange', xrVisibility);
  XR.ctrls.forEach((c, i) => { const s = HOST.inputs[i]; if (s) { c.src = s; c.ray.visible = s.targetRayMode !== 'screen'; } });
  xrEnterScene();
  // keep the cell and the panel where they were in the story before
  const p = HOST.xrPose;
  if (p) {
    XR.needRecenter = false;
    GL.rig.position.copy(p.rp); GL.rig.quaternion.copy(p.rq);
    XR.globeOff.copy(p.off); XR.size = p.s || 1; xrSceneRot(p.rot || p.q);
    xrPanelPose(p.pp, p.pr, p.pq);
  }
  const ref = GL.renderer.xr.getReferenceSpace();
  if (ref && ref.addEventListener) ref.addEventListener('reset', () => { XR.needRecenter = true; });
  xrFloor(XR.session);
}
// the session's own local-floor (asked for as an optional feature): where the real floor is, for objects to stand on
function xrFloor(session) {
  XR.floorSpace = null; XR.floorY = null;
  if (!session || !session.requestReferenceSpace) return;
  session.requestReferenceSpace('local-floor').then(s => { if (XR.session === session) XR.floorSpace = s; }, () => { /* none: 1.6 m under the eyes */ });
}
function xrEnded() {
  if (!XR.on) return;
  const away = xrAway();   // (asked while the session is still the shell's)
  XR.on = false; XR.session = null; XR.mode = null; XR.hiddenAt = 0;
  HOST.session = null;
  if (WALLS.src === 'xr') wallsSet([], '');   // (the room scan's walls go with the session: things on walls back where they are placed)
  scanEnd();   // (nothing more of the room scan to read: e6p_scan.js)
  document.body.classList.remove('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.scale.setScalar(1);
  for (const P of XR.panels) P.mesh.visible = false;
  for (const c of XR.ctrls) { c.g.visible = false; c.dot.visible = false; c.press = null; xrLetGo(c); c.hover = null; c.src = null; }
  xrLost();
  STU.hover = ''; STU.hotCorner = null; XR.floorSpace = null; XR.floorY = null; XR.atSt = false; XR.hold = XR.rec = '';
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) { hideLabelXR(L); L.o = -1; }
  if (XR.tip) dropSprite(XR.tip);
  XR.tip = null; XR.tipI = -1;
  XR.clear = true;
  GL.stars.visible = false;   // (the room has no stars)
  GL.world.visible = true;
  if (xrHomeOK()) try { HOST.home.detach(GL.rig); } catch (e) { /* the shell's */ }   // (the shell's Stories cards off the studio's rig)
  // left the headset from the Stories screen, or away from a station in a shared room (its story hidden and paused
  // there): back to the Stories screen on the page
  if (XR.stories || away) { XR.stories = false; HOST.openPicker(); }
  applyTheme();
  resize();
  tcAttach();
}
function xrSetup() {
  XR.raycaster = new THREE.Raycaster();
  // panel 0.62 m wide, about 40 degrees to the left and facing you
  const mw = 0.62, px = -0.56, py = 0.04, pz = -0.86, yaw = Math.atan2(-px, -pz);
  XR.main = makePanel(1024, 1200, mw, drawMain, sigMain);
  XR.main.head = sigHead; XR.main.paneY = 110;   // (v254: the pane under the header, y 110 on, painted and sent alone: panelTick)
  XR.foot = makePanel(1024, 176, mw, drawFoot, sigFoot);
  XR.panelGroup = new THREE.Group();
  XR.panelHome = { p: new THREE.Vector3(px, py, pz), yaw };
  XR.panelGroup.position.copy(XR.panelHome.p); XR.panelGroup.rotation.y = yaw;
  GL.rig.add(XR.panelGroup);
  XR.foot.mesh.position.set(0, -(mw * 1200 / 1024) / 2 - 0.012 - (mw * 176 / 1024) / 2, 0);
  for (const P of [XR.main, XR.foot]) { XR.panelGroup.add(P.mesh); XR.panels.push(P); }
  XR.panelMeshes = XR.panels.map(P => P.mesh);
  XR.solid = GL.sets.stage.solid;   // what the pointer's dot lands on when it misses an item: the floor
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
