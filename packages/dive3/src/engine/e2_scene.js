//#use head GL
// the sets: the scale (drawn always, in the view's own units, in GL.world) and the levels from the Earth down
// (src/sets/dive.js, DIVE_CHAIN), which hang in DIVE.root, turned about the focus. The kit is joined to the story's one
// uniform object before any set is made (diveKit: K.U is D3.u)
const SET_ORDER = ['scale'].concat(DIVE_CHAIN);
// every set in the scale's frame: the story never turns one set to meet the camera (setYaw stays 0), the dive places
// them all (updateSets)
const FRAME = Object.fromEntries(SET_ORDER.map(k => [k, 'scale']));
//#use STRIP_FIT frameOf buildScene BUILD buildMs buildTurn PRIME primeCheck primeStep _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight

// ---------------------------------------------------------------------------------------------------- dive --
// The load (e7_app.js, init): every set made at once (cheap: each level's L and child, no geometry), the chain's frames
// composed (diveSetup: F, the focus in each level's frame, float64); the data files fetched and unpacked in slices
// (diveFetch); the land's heights to PL and the backdrop (diveGround); then each level builds its geometry about its F as a
// load step of its own (buildSet), its shaders compiled (warm). The levels hang in DIVE.root (turned about the focus each
// frame), the scale in GL.world. Page camera: fov 32, the focus 3.5 units away, near 0.05, far 50 (src/SPEC.md).
function* diveMake() {
  diveKit(K);
  for (const k of SET_ORDER) { yield; const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  yield; diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
  yield LOAD_REST;
  diveIn = FORMS.load(['shaders'].concat(diveFiles(DIVE.sets))); if (D3.prep) D3.prep(0, true);   // (both begun here: they go on in Workers while the page does the rest)
  GL.camera.near = 0.05; GL.camera.far = 50; GL.camera.updateProjectionMatrix();
  GL.stars.visible = false;   // (the shell's stars stay out: they know nothing of the lens's linear picture; a scene brings its own)
  yield* GL.sets.scale.words;   // (the ruler's words, one after the other, while the files come)
}
// a load step that runs again until the files are in: FORMS unpacks a slice a call; and the grain and the noise with them. Both
// are made in Workers (forms.js, look.js) where there are any: then there is little to do here but wait
// files: which are waited for (the others come meanwhile); the grain, which every material asks for, with any
let diveIn = null;
function diveFetch(files) {
  const t0 = performance.now(), left = () => Math.max(1, Math.min(10, DIVE_TURN.end - performance.now())), a = FORMS.ready(files), b = !D3.prep || D3.prep(left(), true);
  if (a && b) return false; if (!a) diveIn(left());
  return performance.now() - t0 > 1 ? true : LOAD_WAIT;   // (it had work to do: on with it; else it waits)
}
// what a level needs of the files: its own and those of the levels before it (they come in this order), and the last one what stands round you
const diveNeeds = k => { const i = DIVE_CHAIN.indexOf(k); return i < 0 ? [] : [...new Set(['places'].concat(DIVE_CHAIN.slice(0, i + 1).flatMap(x => GL.sets[x].files || []), i === DIVE_CHAIN.length - 1 ? AROUND.files : []))]; };
// one level's geometry, a load step (true: it has more to build, the step runs again)
function buildSet(k) { return k === 'scale' ? false : diveBuild(K, k); }
// once every set is built: the clock's comfort band checked (a console warning if not: diveCheck, twenty times a second of the story;
// the test looks a thousand times)
function sceneJoin() { DIVE.check = diveCheck(DIVE_CLOCK, .05); LENS.after = [GL.sets.scale.group]; }   // (the ruler is drawn after the lens)

// Each frame: Z (the story's diveZ of story time, or explore's walk, X.z) places every level (diveApply: the root turned by
// the tilt about the focus, the light and the haze, the slab, each level's scale 10^(L - Z)); the scale follows Z. All a
// set draws with is on the graphics card since the load (diveSend, e7_app.js). GL.rig is never moved: in a headset the world is placed round you
// (xrPlaceLife) and the fall scales the levels inside it, about the focus. There is one way to see it in a headset, Around
// you (a ball in front of you, dive's other one, waits: src/notes/B1a.md).
const _dAsVR = /^(1|true)$/, _dOpt = { xr: false, ar: false, eye: null, az: 0, dE: 0, linear: false, near: .05, far: 50 }, _dEye = [0, 0, 1], _dSky = new THREE.Color(), _dBlack = new THREE.Color(0, 0, 0);
function updateSets(S, t, dt, story) {
  const xr = GL.renderer.xr.isPresenting;
  if (xr && !story) diveSticks(dt);
  // (the session ended under a held stick or a ladder press: let go, never h: 1 left behind)
  if (!xr && DSTK.xr) { DSTK.on = false; if (X.zh) diveTarget(X.ze, 1); }
  DSTK.xr = xr;
  const Z = story ? diveZ(t) : X.z;
  diveFacing();
  if (!xr) { const p = GL.camera.position; _dEye[0] = p.x; _dEye[1] = p.y; _dEye[2] = p.z; }
  // (ar: a passthrough session, the room shows where the fall draws nothing; the bench's switch dive3.asvr, only in a bench
  // job: '1' (or true) draws an AR session as VR (backdrop, opaque clear), so a bench headset that runs in AR can measure VR)
  const ab = !!(HOST.bench && HOST.bench.ab), ar = xr && !XR.clear && !(ab && _dAsVR.test(String(dive3Ab('asvr', ''))));
  // (its options one object kept and refilled: no allocation a frame; linear: the lens finishes the picture, a page's only)
  const o = _dOpt; o.xr = xr; o.ar = ar; o.eye = xr ? null : _dEye; o.az = story ? 0 : X.az; o.dE = story ? 0 : X.dE; o.linear = !xr && LENS.step > 0;
  o.near = GL.camera.near; o.far = GL.camera.far;  // (a session's eyes take the camera's)
  diveApply(Z, t, S, o);
  // (the bench's switches, only in a bench job: what not to draw, and the fill probe: src/sets/dive.js)
  if (ab || DIVE_WAS.off) diveOff(ab ? dive3Ab('off', '') : '');
  if (ab) { diveFill(dive3Ab('fill', 0), GL.scene); }
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  if (ab || DPROBE.on) diveProbe(dive3Ab('probe', ''), sc.group);   // (one still test in place of the fall: src/sets/probe.js)
  // in AR the clear lets the room through wherever nothing is drawn, and what is far fades to it (D3); in VR and on the page
  // the backdrop covers all, and the clear is the same colour for the frame it is not there yet
  GL.stars.visible = false;
  if (ar) GL.renderer.setClearColor(_dBlack, 0);
  else if (xr) { const m = D3.u.uMed.value; GL.renderer.setClearColor(_dSky.setRGB(m.x, m.y, m.z), 1); }
  primeStep(dt);   // (nothing waits there but what a set adds later: all of it went to the card in the load, e7_app.js, diveSend)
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
// the scale's turn about up (DIVE.face, degrees: it faces you): from the camera on a page (GL.world is not moved there),
// from your head in a headset (taken into GL.world's frame; the camera's own pose is never asked for)
const _zm = new THREE.Matrix4(), _zv = new THREE.Vector3();
function diveFacing() {
  if (GL.renderer.xr.isPresenting) { _zm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _zv.copy(XR.head).applyMatrix4(_zm); }
  else _zv.copy(GL.camera.position);
  DIVE.face = Math.atan2(_zv.x, _zv.z) / D2R;
}
// the scale's HTML twin (src/SPEC.md, section 6): a sticky strip at the panel's top, above the story and explore mode
// (the headset's: the panel's foot, xrHint): the view's width on a 1-2-5 ladder (scaleReadout), and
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
  // (held flush with the panel's top edge, whatever its padding in this layout: no strip of text above it)
  const top = -parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop) + 'px';
  if (ZPANEL.el.style.top !== top) ZPANEL.el.style.top = top;
  const r = scaleReadout(DIVE.z), lg = DIVE.z + Math.log10(SCALE.lay.len / 2), bar = Math.pow(10, Math.floor(lg) - lg);   // (the largest power of ten the ruler's window holds, as a share of it)
  const s = `<span style="opacity:0.8">${esc(r[1])}</span>`;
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
