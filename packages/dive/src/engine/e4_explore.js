// ================================================================ EXPLORE ==
// Explore mode (src/SPEC.md, section 8): one state, the target Ze in [-8.4, 7.3], starting where the story ended. The
// shown Z walks to it at most 0.6 decades a second (min(0.6, 0.12 + 1.2 |dZ|), easing in and out: diveWalk); the tilt
// and the frames are the same functions of Z as the story's, so explore is the story's own path. Inputs on a page: the
// wheel (0.1 decade a notch), a pinch on a phone, keys + and -, the slider and buttons in the pane ("Out to the Earth",
// "In to the helix", one per band); dragging the scene turns it about the focus (az) and tilts it (dE, within 30 to 80
// degrees at rest). (WP9: dragging the ladder's bead, a click on a landmark, the headset's ray and right stick.)
const SCENES = [['scale', 'The dive', 'One zoom from the Earth to the double helix.']];
const TABS = [['zoom', 'Zoom']];
const Z_TOP = DIVE_BANDS[0].z0, Z_BOT = DIVE_BANDS[DIVE_BANDS.length - 1].z1;
//#use SCENE_SHORT ctlsOf ctlShown~2
// z: the Z shown, ze: the target, v: the walk's speed; az, dE: the turn and the tilt added by hand (a page's own)
const X = { tab: 'zoom', scene: 'scale', ctl: {}, t0: 0, turn: 'off', z: Z_BOT, ze: Z_BOT, v: 0, az: 0, dE: 0, zt: 0 };
//#use XS
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
//#use orbit ctlValue ctlOf
// a view option's camera: the cam view of the same name, or the one it stands for ({ set: { option: view } })
const CAM_ALIAS = {};
//#use camFor viewCam viewIs~2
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
// a new target (clamped to the story's range)
function diveTarget(z) {
  if (!isFinite(z)) return;
  X.ze = clamp(z, Z_BOT, Z_TOP);
  const sl = $('#dzSlider');
  if (sl && document.activeElement !== sl) sl.value = String(X.ze);
}
// what explore asks for: the sets' resting params (no keys here); the walk moves on, once a frame
function exploreTargets(now = performance.now()) {
  const dt = X.zt ? Math.min(0.1, Math.max(0, (now - X.zt) / 1000)) : 0;
  X.zt = now;
  diveWalk(dt);
  const out = {};
  for (const n in DEF) out[n] = XS[n];
  return out;
}
//#use exploreStep pushState
function openScene(k) { renderAll(); }
//#use setCtl
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
//#use showView flyTo orbitStep flyNear sceneCtl

// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the target (3 decimals), an outcome of a move by hand; followers
// glide there at the cap, never jump. The walk, the camera, the turn and tilt by hand are each person's own. v: the shape
// of this state. (WP9: the write's ts and h: 1 while dragging, src/SPEC.md section 8.)
const COLLAB_V = 1;
//#use collabView collabSetView
function collabState() { return { v: COLLAB_V, z: Math.round(X.ze * 1000) / 1000 }; }
// every field is checked; unknown ones are ignored; only the target is set; nothing is published
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (typeof v.z !== 'number' || !isFinite(v.z) || v.z < Z_BOT - 1e-9 || v.z > Z_TOP + 1e-9) return;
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
    if (b.dataset.act === 'z') { diveTarget(parseFloat(b.dataset.v)); sfxAct('whoosh', 'scale', null, { dur: 0.8 }); renderAll(); }
  });
  $('#explore').addEventListener('input', ev => { if (ev.target.id === 'dzSlider') diveTarget(parseFloat(ev.target.value)); });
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
  pane.innerHTML = `<div class="chips">${chip(`data-act="z" data-v="${Z_TOP}"`, '↑ Out to the Earth', false)}${chip(`data-act="z" data-v="${Z_BOT}"`, '↓ In to the helix', false)}</div>
    <div class="chips">${DIVE_BANDS.map(c => chip(`data-act="z" data-v="${((c.z0 + c.z1) / 2).toFixed(3)}"`, esc(c.name), c === b)).join('')}</div>
    <p class="grp-h">Zoom</p><input id="dzSlider" type="range" min="${Z_BOT}" max="${Z_TOP}" step="0.01" value="${X.ze}" aria-label="Zoom: log10 of the view's width in metres" style="width:100%">
    <p class="sub">${esc(scaleReadout(X.ze).join(': '))}</p>`;
}
//#use updateExtraLabels

//#use _rc
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene, or null: nothing to pick yet (WP9: the
// ladder's landmarks)
function pickWith(rc) { return null; }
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
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    orbit.held = true;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (!pts.has(ev.pointerId) || APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0 && d > 0) diveTarget(X.ze - Math.log10(d / pinch));
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.moved) {
      X.az -= dx * 0.25;
      const E0 = diveTilt(X.z);
      X.dE = clamp(E0 + X.dE + dy * 0.25, 30, 80) - E0;
    }
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    diveTarget(X.ze + Math.sign(ev.deltaY) * 0.1);
  }, { passive: false });
  document.addEventListener('keydown', ev => {
    if (APP.mode !== 'explore' || ev.target.closest('input, textarea')) return;
    if (ev.key === '+' || ev.key === '=') diveTarget(X.ze - 0.1);
    else if (ev.key === '-' || ev.key === '_') diveTarget(X.ze + 0.1);
  });
}
