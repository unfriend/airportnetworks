// ================================================================ EXPLORE ==
// Explore mode (src/SPEC.md, section 8): one state, the target Ze in [-8.4, 7.3], starting where the story ended. The
// shown Z walks to it at most 0.6 decades a second (min(0.6, 0.12 + 1.2 |dZ|), easing in and out: diveWalk); the tilt
// and the frames are the same functions of Z as the story's, so explore is the story's own path. Inputs on a page: the
// wheel (0.1 decade a notch), a pinch on a phone, keys + and -, the slider and buttons in the pane ("Out to the Earth",
// "In to the helix", one per band); dragging the scene turns it about the focus (az) and tilts it (dE, within 30 to 80
// degrees at rest); dragging the ladder's bead (or anywhere on its spine) sets the target, a click on a landmark's name
// glides there (diveLadderHit). In a headset the same with the ray and the trigger, and the right stick's up and down
// moves the target at up to 0.5 decades a second (diveSticks, e2_scene.js; never A or X, never while the sticks move you).
const SCENES = [['scale', 'The dive', 'One zoom from the Earth to the double helix.']];
const TABS = [['zoom', 'Zoom']];
const Z_TOP = DIVE_BANDS[0].z0, Z_BOT = DIVE_BANDS[DIVE_BANDS.length - 1].z1;
//#use SCENE_SHORT ctlsOf ctlShown~2
// z: the Z shown, ze: the target, v: the walk's speed; az, dE: the turn and the tilt added by hand (a page's own)
// zts, zh: the relay's time of the last move of the target by hand (whole ms) and whether it is still held (the room's
// ts and h: 1, src/SPEC.md section 8)
const X = { tab: 'zoom', scene: 'scale', ctl: {}, t0: 0, turn: 'off', z: Z_BOT, ze: Z_BOT, v: 0, az: 0, dE: 0, zt: 0, zts: 0, zh: 0 };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
//#use orbit ctlValue ctlOf
//#use CAM_ALIAS camFor viewCam viewIs~2
//#use api NEXT

// the walk: one step of dt seconds towards X.ze; true when there
function diveWalk(dt) {
  const d = X.ze - X.z;
  if (Math.abs(d) < 1e-4) { X.z = X.ze; X.v = 0; return true; }
  const vmax = Math.min(0.6, 0.12 + 1.2 * Math.abs(d));
  X.v = Math.min(vmax, X.v + dt * 1.2);
  X.z += Math.sign(d) * Math.min(Math.abs(d), X.v * dt);
  return false;
}
// a new target (clamped to the story's range); hand: 1 a move by hand, 2 one still held (a drag, the stick), else none
// (the room's own, or the story's end)
function diveTarget(z, hand) {
  if (!isFinite(z)) return;
  X.ze = clamp(z, Z_BOT, Z_TOP);
  if (hand) { X.zts = Math.round(HOST.collab && HOST.collab.now ? HOST.collab.now() : Date.now()); X.zh = hand === 2 ? 1 : 0; }
  const sl = $('#dzSlider');
  if (sl && document.activeElement !== sl) sl.value = String(X.ze);
}
// what explore asks for: the sets' resting params (no keys here); the walk moves on, once a frame
function exploreTargets(now = performance.now()) {
  const dt = X.zt ? Math.min(0.1, Math.max(0, (now - X.zt) / 1000)) : 0;
  X.zt = now;
  diveWalk(dt);
  diveZoomSync(now);
  const out = {};
  for (const n in DEF) out[n] = XS[n];
  return out;
}
// the explore pane's read-out and band chips follow the target between renders (the wheel, keys, a pinch, the bead and
// the slider move it without one): on a page, at most 5 times a second, in place (the slider is never rewritten while
// it is held)
const DZS = { at: 0, ze: NaN, b: null };
function diveZoomSync(now) {
  if (X.ze === DZS.ze || now - DZS.at < 200 || (GL.renderer && GL.renderer.xr.isPresenting)) return;
  const rd = $('#dzRead');
  if (!rd || !rd.firstChild) return;
  DZS.at = now; DZS.ze = X.ze;
  const s = scaleReadout(X.ze).join(': ');
  if (rd.firstChild.nodeValue !== s) rd.firstChild.nodeValue = s;
  const b = diveBandAtZ(X.ze);
  if (b === DZS.b) return;
  DZS.b = b;
  for (const el of document.querySelectorAll('#pane-zoom [data-b]')) {
    const on = !!b && el.dataset.b === b.key;
    el.setAttribute('aria-pressed', String(on)); el.style.cssText = on ? 'background:var(--cyan);color:var(--panel-solid)' : '';
  }
}
//#use exploreStep pushState
function openScene(k) { renderAll(); }
//#use setCtl
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the target (3 decimals), an outcome of a move by hand; followers
// glide there at the cap, never jump. The walk, the camera, the turn and tilt by hand, the stick's rate are each
// person's own. A move by hand carries ts (the relay's time of the move, whole ms) and h: 1 while still held (a drag of
// the bead, the stick); comparisons leave both out. v: the shape of this state (2: ts and h).
const COLLAB_V = 2;
//#use collabView collabSetView
function collabState() {
  const o = { v: COLLAB_V, z: Math.round(X.ze * 1000) / 1000 };
  if (X.zts) o.ts = X.zts;
  if (X.zh) o.h = 1;
  return o;
}
// every field is checked; unknown ones are ignored; only the target is set (ts and h kept, so state() gives the same
// back); nothing is published
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (typeof v.z !== 'number' || !isFinite(v.z) || v.z < Z_BOT - 1e-9 || v.z > Z_TOP + 1e-9) return;
  X.zts = typeof v.ts === 'number' && isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0;
  X.zh = v.h === 1 ? 1 : 0;
  if (Math.abs(v.z - X.ze) < 5e-4) return;
  diveTarget(v.z);
  renderAll();
}

//#use chip cap
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === X.tab}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#explore').addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'z') { diveTarget(parseFloat(b.dataset.v), 1); sfxAct('whoosh', 'scale', null, { dur: 0.8 }); renderAll(); }
    if (b.dataset.act === 'lens') { LENS.set(+b.dataset.v); renderAll(); }
  });
  $('#explore').addEventListener('input', ev => { if (ev.target.id === 'dzSlider') diveTarget(parseFloat(ev.target.value), 2); });
  $('#explore').addEventListener('change', ev => { if (ev.target.id === 'dzSlider') { diveTarget(parseFloat(ev.target.value), 1); renderAll(); } });
  renderAll();
  $('#viewctl').innerHTML = '';
  showTab(X.tab);
}
//#use setTurn showTab
function pickTab(k) { showTab(k); }
function renderAll() { renderZoom(); updateExtraLabels(); }
// the pane: out and in, a button a band, the slider (the target's Z: the Earth at the top)
function renderZoom() {
  const pane = $('#pane-zoom');
  if (!pane) return;
  const b = diveBandAtZ(X.ze);
  DZS.ze = X.ze; DZS.b = b;
  pane.innerHTML = `<div class="chips">${chip(`data-act="z" data-v="${Z_TOP}"`, '↑ Out to the Earth', false)}${chip(`data-act="z" data-v="${Z_BOT}"`, '↓ In to the helix', false)}</div>
    <div class="chips">${DIVE_BANDS.map(c => chip(`data-act="z" data-b="${c.key}" data-v="${((c.z0 + c.z1) / 2).toFixed(3)}"`, esc(c.name), c === b)).join('')}</div>
    <p class="grp-h">Zoom: the Earth at the top, the helix at the foot</p>
    <div style="display:flex;gap:14px;align-items:stretch"><input id="dzSlider" type="range" min="${Z_BOT}" max="${Z_TOP}" step="0.01" value="${X.ze}" aria-label="Zoom: log10 of the view's width in metres" aria-orientation="vertical" style="writing-mode:vertical-lr;direction:rtl;height:200px;width:28px;margin:0">
    <p class="sub" id="dzRead" style="margin:0">${esc(scaleReadout(X.ze).join(': '))}<br><br>The wheel, + and − zoom; drag the bead on the ladder, or click a landmark's name to glide there.</p></div>`;
  renderLens(pane);
}
// the camera's effects (LENS: air, blur, glow), this device's own choice. On the page only: a headset draws none, so the
// canvas pane (drawScenesPane, e6_panels.js) leaves the row out on purpose, the one row that has no twin
function renderLens(pane) {
  if (LENS.stub || LENS.can === false) return;
  const top = LENS.top === undefined ? LENS.step : LENS.top;
  pane.insertAdjacentHTML('beforeend', `<p class="grp-h">Camera effects (this device only)</p>
    <div class="chips">${[[3, 'Full'], [2, 'Less'], [1, 'Glow only'], [0, 'Off']].map(([n, w]) => chip(`data-act="lens" data-v="${n}"`, w, top === n)).join('')}</div>`);
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene: the ladder (diveLadderHit), or null
function pickWith(rc) { return diveLadderHit(rc.ray.origin, rc.ray.direction); }
// The ladder of powers of ten (sets/scale.js) as something to point at: a ray (world coordinates) taken into the scale's
// own frame (its group in GL.world) meets its plane (z = 0); a point beside the spine, from its names on the left to a
// little right of it, between its foot and its top, is on the ladder. Returns { kind: 'ladder', z: the Z of that height,
// mark: the landmark whose name is there (its index in SCALE_MARKS) or -1, point: the world point } or null.
const _dlm = new THREE.Matrix4(), _dlo = new THREE.Vector3(), _dld = new THREE.Vector3();
const DLAD = { loose: false };   // (loose: while the bead is dragged, any height counts, beside the ladder or not)
function diveLadderHit(o, d) {
  const g = GL.sets.scale && GL.sets.scale.group;
  if (!g || !g.visible) return null;
  g.updateWorldMatrix(true, false);
  _dlm.copy(g.matrixWorld).invert();
  _dlo.copy(o).applyMatrix4(_dlm); _dld.copy(d).transformDirection(_dlm);
  if (Math.abs(_dld.z) < 1e-6) return null;
  const t = -_dlo.z / _dld.z;
  if (!(t > 0)) return null;
  const x = _dlo.x + _dld.x * t, y = _dlo.y + _dld.y * t, Ly = SCALE.lay, ts = Ly.ts || 1;
  if (!DLAD.loose && (x < Ly.lx - 0.6 * ts || x > Ly.lx + 0.2 * ts || y < scaleLadY(SCALE.nBot) - 0.08 || y > scaleLadY(SCALE.nTop + 0.5) + 0.05)) return null;
  const z = scaleLadZ(y), off = scaleSpread.o || [];
  let mark = -1;
  if (x < Ly.lx - 0.04 * ts) {   // (on the names: the nearest name's landmark, within half a name's spacing)
    let best = 0.5 * SCALE.gap;
    SCALE_MARKS.forEach((m, i) => { const e = Math.abs(z - (m.L + (off[i] || 0))); if (e < best) { best = e; mark = i; } });
  }
  return { kind: 'ladder', z, mark, point: _dlo.clone().addScaledVector(_dld, t).applyMatrix4(g.matrixWorld) };
}
// a press let go on the ladder without moving: a landmark's name glides there, the spine sets the target at its height
function diveLadderClick(h) {
  diveTarget(h.mark >= 0 ? SCALE_MARKS[h.mark].L : h.z, 1);
  sfxAct('whoosh', 'scale', null, { dur: 0.8 });
  renderAll();
}
//#use pickAt
function pickPos(p) { return null; }
const pickText = p => ['', ''];
function choosePick(p) {}
// the canvas in explore mode: the wheel and a pinch move the target, a drag turns and tilts the scene about the focus
function bindCanvas() {
  const cv = GL.canvas, pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    // (on the ladder in explore mode: the bead follows the pointer; else the scene turns)
    const lad = APP.mode === 'explore' && pts.size === 1 ? pickAt(ev.clientX, ev.clientY) : null;
    down = { x: ev.clientX, y: ev.clientY, moved: false, lad };
    orbit.held = !lad;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (!pts.has(ev.pointerId)) { if (APP.mode === 'explore' && !ev.buttons) cv.style.cursor = pickAt(ev.clientX, ev.clientY) ? 'ns-resize' : ''; return; }
    if (APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0 && d > 0) diveTarget(X.ze - Math.log10(d / pinch), 2);
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.lad) {
      if (down.moved) { DLAD.loose = true; const h = pickAt(ev.clientX, ev.clientY); DLAD.loose = false; if (h) diveTarget(h.z, 2); }
      return;
    }
    if (down && down.moved) {
      X.az -= dx * 0.25;
      const E0 = diveTilt(X.z);
      // (within 30 to 80 degrees, but from straight down above Z 6 too: the first move never snaps the tilt by 10)
      X.dE = clamp(E0 + X.dE + dy * 0.25, 30, Math.max(80, E0)) - E0;
    }
  });
  const end = ev => {
    if (down && down.lad && pts.size === 1) {
      // (a cancelled drag, a phone's gesture or a lost capture, is let go too: the room never keeps h: 1)
      if (ev.type === 'pointerup' && !down.moved) diveLadderClick(down.lad); else if (down.moved || ev.type !== 'pointerup') { diveTarget(X.ze, 1); renderAll(); }
    }
    pts.delete(ev.pointerId);
    if (pts.size < 2 && pinch) { pinch = 0; diveTarget(X.ze, 1); }   // (a pinch let go: no longer held)
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    diveTarget(X.ze + Math.sign(ev.deltaY) * 0.1, 1);
  }, { passive: false });
  document.addEventListener('keydown', ev => {
    if (APP.mode !== 'explore' || ev.target.closest('input, textarea')) return;
    if (ev.key === '+' || ev.key === '=') diveTarget(X.ze - 0.1, 1);
    else if (ev.key === '-' || ev.key === '_') diveTarget(X.ze + 0.1, 1);
  });
}
