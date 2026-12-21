//#use head GL
// the sets: the scale (drawn always, in the view's own units, in GL.world) and the levels from the Earth down
// (src/sets/dive.js, DIVE_CHAIN), which hang in DIVE.root, turned about the focus
const SET_ORDER = ['scale'].concat(DIVE_CHAIN);
// every set in the scale's frame: the story never turns one set to meet the camera (setYaw stays 0), the dive places
// them all (updateSets)
const FRAME = Object.fromEntries(SET_ORDER.map(k => [k, 'scale']));
//#use STRIP_FIT frameOf buildScene BUILD buildMs buildTurn PRIME primeCheck primeStep _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight

// ---------------------------------------------------------------------------------------------------- dive --
// The load (e7_app.js, init): every set made at once (cheap: each level's L and child, no geometry), the chain's frames
// composed (diveSetup: F, the focus in each level's frame, float64); then each level builds its geometry about its F as a load
// step of its own (buildSet), its shaders compiled (warm). The levels hang in DIVE.root (turned about the focus each
// frame), the scale in GL.world. Page camera: fov 32, the focus 3.5 units away, near 0.05, far 50 (src/SPEC.md, section 3).
function diveMake() {
  for (const k of SET_ORDER) { const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
  GL.camera.near = 0.05; GL.camera.far = 50; GL.camera.updateProjectionMatrix();
  GL.stars.scale.setScalar(0.3);   // (inside the far plane)
  GL.stars.material.transparent = true;
}
// one level's geometry, a load step (true: it has more to build, the step runs again)
function buildSet(k) { return k === 'scale' ? false : diveBuild(K, k); }
// once every set is built: the clock's comfort band checked (a console warning if not: diveCheck)
function sceneJoin() { DIVE.check = diveCheck(); }

// Each frame: Z (the story's diveZ of story time, or explore's walk, X.z) places every level (diveApply: the root turned
// by the tilt about the focus, each level's scale 10^(L - Z), its tiers); the scale follows Z; the stars fade out as the
// city comes; in a headset's VR the backdrop follows Z (diveSky). Hidden sets go to the graphics card meanwhile (PRIME),
// all of them during the first band. GL.rig is never moved: in a headset the world is placed in front of you as in any
// story (xrPlace) and the dive scales the levels inside it, about the focus.
const _dAsVR = /^(1|true)$/, _dOpt = { xr: false, sur: false, ar: false, head: null, seat: null, eye: null, az: 0, dE: 0 }, _dSeat = new THREE.Vector3(), DIVE_XR_EYE = [0, 0.17, 0.985], _dEye = [0, 0, 1], _dSky = new THREE.Color(), _dSkyA = [0, 0, 0], _dBlack = new THREE.Color(0, 0, 0);
// Around you or in a ball (src/SPEC.md, "Surround"): this device's choice, a headset's only (a page is unchanged), kept
// in this browser, never in the room's state; Around you by default
const DSUR = { on: true, key: 'dive2.around' };
try { if (localStorage.getItem(DSUR.key) === '0') DSUR.on = false; } catch (e) { /* (private window: the default) */ }
// (DSUR.vr: whether this device can open a VR session, asked once; only then does a page show the switch)
if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { DSUR.vr = !!ok; }, () => {});
const diveSur = () => DSUR.on && !!GL.renderer && GL.renderer.xr.isPresenting;
function diveSurSet(on) {
  DSUR.on = !!on;
  try { localStorage.setItem(DSUR.key, on ? '1' : '0'); } catch (e) { /* (kept for this visit only) */ }
  ZPANEL.s = ''; ZPANEL.at = 0;
  if (APP.mode === 'explore') renderAll();
}
// a still ring at the chamber's rim on the cut's floor, around you only (the one thing in the room that never moves
// with the zoom besides the scale: a horizon to rest the eyes on); in GL.world, view units, one draw, a centimetre over the
// floor and depth tested (what stands nearer hides it, as it should in stereo)
function diveRing() {
  const n = 96, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p[3 * i] = Math.cos(a); p[3 * i + 2] = Math.sin(a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.LineBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.28, depthWrite: false });
  DSUR.ring = new THREE.LineLoop(g, m); DSUR.ring.renderOrder = 99; DSUR.ring.visible = false; DSUR.ring.frustumCulled = false;
  GL.world.add(DSUR.ring);
}
function updateSets(S, t, dt, story) {
  const xr = GL.renderer.xr.isPresenting;
  if (xr && !story) diveSticks(dt);
  // (the session ended under a held stick or a ladder press: let go, never h: 1 left behind)
  if (!xr && DSTK.xr) { DSTK.on = false; if (X.zh) diveTarget(X.ze, 1); }
  DSTK.xr = xr;
  const Z = story ? diveZ(t) : X.z;
  diveFacing();
  if (!xr) { const p = GL.camera.position; _dEye[0] = p.x; _dEye[1] = p.y; _dEye[2] = p.z; }
  // (ar: a passthrough session, the room shows where the dive draws nothing, v329; the bench's switch dive2.asvr, only in
  // a bench job: '1' (or true) draws an AR session as VR (backdrop, rooms, opaque clear), so the bench headset, which runs in AR,
  // can still measure what VR draws)
  const sur = xr && DSUR.on, ar = xr && !XR.clear && !(HOST.bench && HOST.bench.ab && _dAsVR.test(String(HOST.bench.ab('dive2.asvr', ''))));
  // (around you: your head as the headset last gave it, for detail by distance only: nothing hides near it since 14 December
  // 2026; in a ball, o.seat: the rig's origin, where the scene was placed, for the fades by a point's size)
  // (its options one object kept and refilled: no allocation a frame, the package check's warning until v329)
  const o = _dOpt; o.xr = xr; o.sur = sur; o.ar = ar; o.head = sur ? XR.head : null; o.seat = xr && !sur ? _dSeat.setFromMatrixPosition(GL.rig.matrixWorld) : null; o.eye = xr ? DIVE_XR_EYE : _dEye; o.az = story ? 0 : X.az; o.dE = story ? 0 : X.dE;
  diveApply(Z, t, S, o);
  // (the bench's switch dive2.off, only in a bench job (HOST.bench.ab, src/../README.md "Switches for the bench"): a comma
  // list of what not to draw, to find what fills the headset's GPU: rooms, faces (the rooms' floors), bg, or a level's key)
  const off = HOST.bench && HOST.bench.ab ? HOST.bench.ab('dive2.off', '') : '';
  if (HOST.bench && HOST.bench.ab && sur) { const l = +HOST.bench.ab('dive2.lod', -1); if (l >= 0) DIVE.u.uDLod.value.set(l * DIVE.u.uCoreR.value, (l + 0.3) * DIVE.u.uCoreR.value); }
  // (the look round's shader switches, sets/dive.js dxAb: only on a page with the bench, so a switch flips in one session)
  if (HOST.bench && HOST.bench.ab) diveDx();
  // (the bench's switch dive2.fill, sets/dive.js diveFill: the cover model's probe, one opaque layer over each eye at 0, 500 or
  // 2,000 operations a pixel; read every frame, the layer made only the first time it is above 0)
  if (HOST.bench && HOST.bench.ab) diveFill(HOST.bench.ab('dive2.fill', 0), GL.scene);
  if (off) for (const k of DIVE_CHAIN) {
    const st = GL.sets[k];
    if (off.indexOf(k) >= 0) st.group.visible = false;
    if (st.rooms) for (const r of st.rooms) { if (off.indexOf('rooms') >= 0) r.room.visible = false; if (off.indexOf('faces') >= 0) r.face.visible = false; }
    if (off.indexOf('bg') >= 0 && DIVE.bg) DIVE.bg.visible = false;
  }
  if (!DSUR.ring) diveRing();
  DSUR.ring.visible = sur;
  if (sur) { const r = DIVE.u.uCoreR.value; DSUR.ring.scale.set(r, 1, r); DSUR.ring.position.set(0, DIVE.u.uPlane.value + 0.01 / DIVE.sur.m, 0); }
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  GL.stars.material.opacity = clamp((Z - 4.6) / 0.6, 0, 1);
  // (stars only in VR, as every story: AR shows the room. In AR the room shows wherever the dive draws nothing, in the
  // story as in explore (v329, the owner: "let the real world through where it makes sense, also inside the body"): no
  // sky over the city and park, no medium's ball inside the body, the clear transparent (alpha 0), and what fades at the
  // far sphere fades to the room (diveApply's ar, src/sets/dive.js diveFogA); until v328 the story hid the room in AR
  // too behind an opaque backdrop, src/SPEC.md "Surround")
  GL.stars.visible = Z > 4.6 && (!xr || XR.clear);
  if (ar && DIVE.bg) DIVE.bg.visible = false;
  if (xr && !ar) { const c = sur ? diveMed(Z, _dSkyA) : diveSky(Z, _dSkyA); GL.renderer.setClearColor(_dSky.setRGB(c[0], c[1], c[2]), 1); }
  else if (xr) GL.renderer.setClearColor(_dBlack, 0);
  for (const k of SET_ORDER) { const s = GL.sets[k]; if (!s.primed) { primeCheck(s); if (s.primed) primeSmall(s); } }
  primeStep(dt);
  divePanel();
}
// explore in a headset: the right stick's up and down moves the target at up to 0.5 decades a second (up: in), held
// while the stick is off its rest (the room's h: 1), never while the sticks move you (xrWalking), the shell's
// controllers' holder claims that hand (HOST.extras: an extra's spaceship flying with it), or the controller holds or presses something, nor while either controller carries the scene or the
// panel (v270: the sticks steer that, carry), nor on a headset held by a shared room's presenter mode (the shell's
// HOST.room.sticksLocked, plan row PR); never A or X (src/SPEC.md, section 8)
const DSTK = { on: false, xr: false };
function diveSticks(dt) {
  let on = false;
  const held = XR.ctrls.some(stkCarry);
  for (const c of XR.ctrls) {
    const gp = c.src && c.src.gamepad;
    if (held || !gp || c.src.handedness !== 'right' || gp.axes.length < 4 || c.press || c.grab || xrWalking() || (HOST.extras && HOST.extras.claims && HOST.extras.claims(c.src)) ||
      (HOST.room && HOST.room.sticksLocked && HOST.room.sticksLocked())) continue;
    const ay = gp.axes[3];
    if (Math.abs(ay) > 0.2) { on = true; diveTarget(X.ze + 0.5 * dt * Math.sign(ay) * Math.min(1, (Math.abs(ay) - 0.2) / 0.7), 2); }
  }
  if (DSTK.on && !on) diveTarget(X.ze, 1);   // (let go: no longer held)
  DSTK.on = on;
}
// the rest of a set to the card too, one thing a frame (primeStep): primeCheck sends only its big buffers, the small ones
// go here (zoom's primeSmall: a first showing never uploads)
function primeSmall(s) {
  if (PRIME.off) return;
  const q = new Set(PRIME.q);
  s.group.traverse(o => {
    if (q.has(o) || !o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { if (m.map && m.map.isTexture && m.map.image && !q.has(m.map)) { q.add(m.map); PRIME.q.push(m.map); } }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (as primeCheck)
    q.add(o); PRIME.q.push(o);
  });
}
// the scale's turn about up (DIVE.face, degrees: it faces you): from the camera on a page (GL.world is not moved there),
// from your head in a headset (taken into GL.world's frame; the camera's own pose is never asked for)
const _zm = new THREE.Matrix4(), _zv = new THREE.Vector3();
function diveFacing() {
  if (GL.renderer.xr.isPresenting) { _zm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _zv.copy(XR.head).applyMatrix4(_zm); }
  else _zv.copy(GL.camera.position);
  DIVE.face = Math.atan2(_zv.x, _zv.z) / D2R;
}
// the scale's HTML twin (src/SPEC.md, section 6): a sticky strip at the panel's top, above the story and explore mode
// (the headset's: the panel's foot, xrHint): the band's name and the view's width on a 1-2-5 ladder (scaleReadout), and
// a small CSS ruler bar
// (not in a headset, where it is not shown; on a page at most every 100 ms: the view's size changes every frame)
const ZPANEL = { el: null, s: '', at: 0 };
function divePanel() {
  if (GL.renderer.xr.isPresenting) return;
  const now = performance.now();
  if (now - ZPANEL.at < 100 && now >= ZPANEL.at) return;
  ZPANEL.at = now;
  if (!ZPANEL.el) {
    const p = $('#panel'), st = $('#story');
    if (!p || !st) return;
    ZPANEL.el = document.createElement('div');
    ZPANEL.el.id = 'dscale';
    ZPANEL.el.setAttribute('aria-live', 'off');
    // (held at the panel's top while the story scrolls under it: always on screen)
    ZPANEL.el.style.cssText = 'position:sticky;top:0;z-index:3;font-size:15px;line-height:1.35;color:var(--muted);margin:-12px 0 10px;padding:6px 10px;border-left:3px solid ' + DCOL.scale + ';background:linear-gradient(rgba(143,211,255,0.09),rgba(143,211,255,0.09)),var(--panel-solid,#f3f6fb);border-radius:4px;box-shadow:0 6px 10px -6px rgba(0,0,0,0.35)';
    p.insertBefore(ZPANEL.el, st);
    ZPANEL.txt = document.createElement('div'); ZPANEL.el.appendChild(ZPANEL.txt);
    const rb = document.createElement('div');
    rb.style.cssText = 'height:3px;margin-top:4px;background:rgba(127,140,160,0.25);border-radius:2px;overflow:hidden';
    ZPANEL.bar = document.createElement('div');
    ZPANEL.bar.style.cssText = 'height:100%;background:' + DCOL.lit + ';transform-origin:0 50%';
    rb.appendChild(ZPANEL.bar); ZPANEL.el.appendChild(rb);
  }
  // the headset's switch (the canvas twin: diveSurButtons, e6_panels.js), shown only where this device can open a VR
  // session (DSUR.vr: a headset's browser); a desktop or a phone keeps the read-out as it was
  if (DSUR.vr && !ZPANEL.sw) {
    ZPANEL.sw = document.createElement('div');
    ZPANEL.sw.style.cssText = 'margin-top:5px;font-size:13px';
    ZPANEL.sw.addEventListener('click', ev => { const b = ev.target.closest('[data-sur]'); if (b) { diveSurSet(b.dataset.sur === '1'); divePanel(); } });
    ZPANEL.el.appendChild(ZPANEL.sw); ZPANEL.swOn = null;
  }
  if (ZPANEL.sw && ZPANEL.swOn !== DSUR.on) {
    ZPANEL.swOn = DSUR.on;
    const b = (v, label, on) => `<button type="button" class="btn" data-sur="${v}" aria-pressed="${on}" style="padding:2px 8px;font-size:13px${on ? ';background:var(--cyan);color:var(--panel-solid)' : ''}">${label}</button>`;
    ZPANEL.sw.innerHTML = `In a headset: ${b(1, 'Around you', DSUR.on)} ${b(0, 'In a ball', !DSUR.on)}`;
  }
  // (held flush with the panel's top edge, whatever its padding in this layout: no strip of text above it)
  const top = -parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop) + 'px';
  if (ZPANEL.el.style.top !== top) ZPANEL.el.style.top = top;
  const r = scaleReadout(DIVE.z), lg = DIVE.z + Math.log10(SCALE.win), bar = Math.pow(10, Math.floor(lg) - lg);   // (the largest power of ten the ruler's window holds, as a share of it)
  const s = `<b style="color:var(--ink)">${esc(r[0])}</b> · <span style="opacity:0.8">${esc(r[1])}</span>`;
  if (ZPANEL.bar) ZPANEL.bar.style.transform = `scaleX(${bar.toFixed(3)})`;
  if (s !== ZPANEL.s) {
    const h0 = ZPANEL.el.offsetHeight;
    ZPANEL.s = s; ZPANEL.txt.innerHTML = s;
    if (ZPANEL.el.offsetHeight !== h0) diveHeadClear();   // (a read-out that wraps to one more line, or one fewer)
  }
}
// the panel's line below which nothing is under the read-out once it is held at the top (its foot then: sticky's top is
// taken from the panel's padding edge); the panel's own top without it
function diveClearTop(p, pr) {
  pr = pr || p.getBoundingClientRect();
  const el = ZPANEL.el, top = pr.top + p.clientTop;
  if (!el || !el.offsetParent) return top;
  return top + parseFloat(getComputedStyle(p).paddingTop) + (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight;
}
// scroll the panel to `top`, giving the chapter room at its foot when the panel cannot go that far (the last line of a
// chapter, with a heading to take out of sight under the read-out); the room goes when the chapter changes
function diveScroll(p, sec, top, smooth) {
  const short = top - (p.scrollHeight - p.clientHeight);
  if (short > 0 && sec) sec.style.paddingBottom = Math.ceil((parseFloat(sec.style.paddingBottom) || 0) + short) + 'px';
  if (smooth) p.scrollTo({ top, behavior: 'smooth' }); else p.scrollTop = top;
}
// a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half (after the
// read-out changes height while it is held at the top)
function diveHeadClear() {
  const p = $('#panel'), sec = $('#story .ch.on'), h = sec && sec.querySelector('h1, h2');
  if (!p || !h || document.body.classList.contains('exploring')) return;
  const hr = h.getBoundingClientRect(), edge = diveClearTop(p);
  if (hr.top < edge && hr.bottom > edge) diveScroll(p, sec, p.scrollTop + hr.bottom - edge + 4, false);
}
