// ================================================================ EXPLORE ==
// The whole story is explore mode: one view that goes from the living globe to a molecule, through the woman or the man. Where one may stand and how the view goes there: sets/tree.js and sets/hand.js.
// X holds outcomes alone, what everyone in a room shares (src/SPEC.md, section 9); BODY is each device's own: how far things have got on the way there.
//   X.who 'w' or 'm'; X.at the end the view goes towards ('hall', 'w.liver', 'm.nose.virus' ...); X.lw where on that way; X.look 'closed', 'open', 'glass'; X.net the network switch; X.sel an organ picked ('')
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['body', T('tab.body')]];
const LOOKS = ['closed', 'open', 'glass'], PACES = ['calm', 'normal', 'quick'], ORGANS = Object.keys(WAYS), REST = [0, 0, 3.6, 0, 0, 0];
const XDEF = {
  who: { first: 'w', kind: 'str', in: ['w', 'm'] }, look: { first: 'closed', kind: 'str', in: LOOKS }, net: { first: false, kind: 'bool' }, sel: { first: '', kind: 'str' },
  at: { first: 'hall', kind: 'str' }, lw: { first: .02, kind: 'str' },
};
const COLLAB_V = 1;
const restOf = o => WAYS[o].rest || (WAYS[o].hand + .22), endOf = id => id.split('.');
const PANES = {
  body: () => [
    { sub: { page: T('x.page'), xr: T('x.xr') }, lines: 2 },
    { head: T('x.who'), chips: () => ['w', 'm'].map(w => ({ id: 'who:' + w, label: T('x.who.' + w), on: X.who === w, act: () => bodyWho(w) })), px: 24, h: 54 },
    { head: T('x.deep'), chips: () => ORGANS.map(o => ({ id: 'go:' + o, label: T('organ.' + o), on: endOf(X.at)[1] === o, act: () => goPress(o) })), px: 23, h: 54 },
    { head: T('x.look'), chips: () => LOOKS.map(k => ({ id: 'look:' + k, label: T('x.look.' + k), on: X.look === k, act: () => bodyLook(k) })), px: 23, h: 54 },
    { head: T('x.pace'), chips: () => PACES.map(k => ({ id: 'pace:' + k, label: T('x.pace.' + k), on: HAND.speed === k, act: () => { HAND.speed = k; sfxAct('step', 'trip', null); renderAll(); } })), px: 23, h: 54 },
    { chips: () => [{ id: 'hall', label: T('x.hall'), act: () => bodyGo('hall', TREE.home) }, { id: 'earth', label: T('x.earth'), act: () => bodyGo('hall', TREE.TOP) }, { id: 'deep', label: T('x.down'), act: () => bodyDown() }], px: 23, h: 54 },
  ],
};
//#use @explore-std -pickWith -pickPos -pickText -choosePick -bindCanvas -X -collabState -collabApply -collabView -collabSetView
const X = { tab: TABS[0][0], scene: SCENES[0][0], ctl: {}, t0: 0, turn: 'off', ...xFirst() };

// ----------------------------------------------------- where one stands --
const handOn = t => handOf(t, { gate: WINGS.gate, wide: WINGS.wide }); let TREE = TREES.page, HAND = handOn(TREE);
// open, glass: how far the switch has got (0 to 1); kind: how much each figure's own opening (round the organ one goes to) counts; dark: the short dark of a skip; next: what it hides
const BODY = { xr: false, eye: 0, open: 0, glass: 0, net: 0, kind: {}, dark: 0, next: null, veil: null, told: '', sent: 0, hands: { page: HAND }, first: true };
const KINDS = ['open', 'head', 'skull', 'arm']; for (const w of ['w', 'm']) for (const k of KINDS) BODY.kind[w + k] = 0;
const sm01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), toward = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));
// a headset has a tree of its own (its places at life size, at one's own eyes' height): the place stays
function bodyHand() {
  const xr = !!(XR.on || GL.seat), eye = xr ? Math.round(1.4 * 50) / 50 : 0; if (xr === BODY.xr && eye === BODY.eye) return;
  const end = HAND.end, home = end === 'hall' && Math.abs(HAND.goal - TREE.home) < .02, lw = HAND.goal, pace = HAND.speed; BODY.xr = xr; BODY.eye = eye; TREE = TREES.of(xr, eye); HAND = handOn(TREE); HAND.speed = pace; HAND.jump(end, home ? TREE.home : lw); told(true);
}
// what the room and the panel are told: the outcome of what the hand does (hand: 1 let go, 2 held)
function told(quiet) { X.at = HAND.end; X.lw = Math.round(1000 * HAND.goal) / 1000; if (X.at !== 'hall') X.who = X.at[0]; if (!quiet) renderAll(); }
function bodyGo(end, lw, sound = 'whoosh') { HAND.go(end, lw); told(); if (sound) sfxAct(sound, 'trip', null, { dur: .8 }); }
// there at once, behind a short dark
function bodySkip(end, lw) { BODY.next = [end, lw]; }
function bodyJump(end, lw) { HAND.jump(end, lw); for (const k in BODY.kind) BODY.kind[k] = 0; const [w, o] = endOf(end); if (o) BODY.kind[w + (WAYS[o].opens || 'open')] = 1; told(); }
// (for a picture, look.mjs: stood at a place, everything as it is there; twist: the base turned by so many degrees and the view with it)
function bodyStand(end, lw, twist) { bodyHand(); HAND.twist = twist || 0; bodyJump(end, lw); BODY.dark = 0; BODY.next = null; }
// an organ pressed: there, so that it fills the picture; pressed again on the way: there at once; pressed when there: all the way down
function goPress(o, w = X.who) {
  const end = w + '.' + o, lw = restOf(o), here = endOf(HAND.end)[0] === w && endOf(HAND.end)[1] === o;
  if (here && HAND.riding) { bodySkip(HAND.end, HAND.goal); return; }
  if (here && Math.abs(HAND.lw - lw) < .06) { bodyDown(); return; } bodyGo(end, lw);
}
function bodyDown() { const r = HAND.rail; if (r.organ) bodyGo(HAND.end, TREE.rail(HAND.end).bottom); }
function bodyWho(w) { if (X.who === w) return; X.who = w; const [a, o, f] = endOf(HAND.end); if (o) bodyGo([w, o, f].filter(Boolean).join('.'), HAND.goal); else { sfxAct('step', 'trip', null); renderAll(); } }
function bodyLook(k) { if (X.look === k) return; X.look = k; sfxAct(k === 'glass' ? 'rise' : 'whoosh', 'trip', null, { dur: 1.6 }); renderAll(); }
function bodyNudge(d, at) { if (BODY.next || BODY.dark > .3) return; HAND.nudge(d, at); told(true); }

// each frame, after the sticks and buttons have moved the view (orbit, as in every story) and before the camera is set
function bodyMove(dt) {
  bodyHand(); const c = orbit.cur; orbit.to = null;
  if (Math.abs(c[2] - 3.6) > 1e-5 && dt > 0) { HAND.push(clamp(-Math.log(c[2] / 3.6) / (1.5 * dt), -1, 1)); BODY.pushed = true; c[2] = 3.6; } else if (BODY.pushed) { BODY.pushed = false; HAND.let(); told(); }
  if (c[0] || c[1]) { HAND.turn(-c[0], c[1]); c[0] = c[1] = 0; } c[3] = c[4] = c[5] = 0;
  if (!BODY.veil) { BODY.veil = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x05070b, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); BODY.veil.renderOrder = 2000; BODY.veil.frustumCulled = false; BODY.veil.visible = false; GL.scene.add(BODY.veil); }
  const ar = LOOK.o.ar, to = BODY.next || [HAND.end, HAND.riding ? HAND.goal : HAND.lw], [, o1, f1] = endOf(to[0]); BODY.waits = BODY.next ? WINGS.busy(to[0], to[1]) : HAND.held !== null ? Math.max(.01, WINGS.busy(HAND.end, HAND.held - .02), WINGS.busy('hall', HAND.held + .02)) : 0; WINGS.ask(o1 || '', f1 || '', to[1], HAND.lw); WINGS.step(dt, BODY.xr, BODY.waits > 0);
  if (BODY.next && (BODY.dark >= 1 || ar) && !BODY.waits) { const [e, lw] = BODY.next; BODY.next = null; bodyJump(e, lw); }
  BODY.dark = clamp(BODY.dark + (BODY.next ? dt / .22 : -dt / .5), 0, 1); BODY.veil.visible = BODY.dark > .002 && !ar; BODY.veil.material.opacity = sm01(BODY.dark); if (BODY.veil.visible) { BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld); BODY.veil.scale.setScalar(Math.max(1, 3 * GL.camera.near)); }
  HAND.step(Math.min(dt, .05));
  const n = performance.now(); if (BODY.wheel && n - BODY.wheel > 200) { BODY.wheel = 0; told(); } if (BODY.told !== HAND.end + HAND.rail.id && n - BODY.sent > 150) { BODY.sent = n; BODY.told = HAND.end + HAND.rail.id; renderAll(); }
}
// ... and before the world is laid: the pose for every level, and what is open, by the place alone where one zooms, by time where the switch moves it
function bodyStep(S, dt) {
  const P = HAND.pose, lw = P[3], O = TRIP.own, V = TRIP.view, r = HAND.rail, a = P[4] * D2R / 2, b = P[5] * D2R / 2, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  O.u = 1; O.n++; O.f[0] = P[0]; O.f[1] = P[1]; O.f[2] = P[2]; O.lw = lw; O.q[0] = sa * cb; O.q[1] = ca * sb; O.q[2] = sa * sb; O.q[3] = ca * cb;
  V.P = P; V.end = HAND.end; V.who = r.who; V.organ = r.organ; V.fork = r.fork; V.lw = lw; V.xr = BODY.xr; V.ar = !!LOOK.o.ar; V.tip = r.tip(lw); V.look = X.look; V.net = X.net;
  BODY.open = toward(BODY.open, X.look === 'open' ? 1 : 0, dt / (X.look === 'open' ? 2.4 : 1.8)); BODY.glass = toward(BODY.glass, X.look === 'glass' || (X.net && X.look === 'closed') ? 1 : 0, dt / 1.8);   // (the network shines through glass: on porcelain it would be a smear)
  BODY.net = toward(BODY.net, X.net ? 1 : 0, dt / 2.2); V.netOn = sm01(BODY.net);
  const kind = r.organ ? r.who + (r.W.opens || 'open') : '', deep = sm01((-.15 - lw) / .4), leave = sm01((-.5 - lw) / .15), glass = sm01(BODY.glass), open = sm01(BODY.open);
  ['w', 'm'].forEach((w, i) => {
    const R = ROOT[w], on = P[8 + i], other = P[9 - i]; R.turn = P[6 + i]; R.y = FITS.plinth + P[10]; R.q[1] = Math.sin(R.turn * D2R / 2); R.q[3] = Math.cos(R.turn * D2R / 2); R.on = 1 - leave * sm01(other * 1.2);
    for (const k of KINDS) { const n = w + k; BODY.kind[n] = toward(BODY.kind[n], n === kind ? 1 : 0, dt / 1.2); const by = sm01(BODY.kind[n]) * deep * sm01(on * 1.25); S[w + '_' + k] = k === 'open' ? Math.max(open, by) : by; }
    S[w + '_glass'] = glass; S['plinth_' + w] = R.turn;
  });
  V.nets = NETSHOW.step(V, X.net, X.net ? X.sel : '', dt); Object.assign(S, V.nets);
  WINGS.drive(S, V, dt); S.hall_glass = glass; S.hall_roof = sm01((lw - .1) / .25) * (1 - sm01((lw - .8) / .4)); S.org_pick = X.sel ? ORGANS.indexOf(X.sel) + 1 : 0; S.org_lift = 0;
}

// the address: #inside&at=w.liver&lw=-4&look=open&turn=20; a name alone (at=liver) is the woman's; nothing: the hall
BODY.wait = () => { const [, o, f] = endOf(HAND.end); return o ? !WINGS.ready(o, f || '') && !WINGS.failed(o) : WINGS.busy('hall', HAND.lw) > 0; };
function bodyFirst() {
  const h = new URLSearchParams(location.hash.slice(1)), num1 = (k, d) => { const v = parseFloat(h.get(k)); return Number.isFinite(v) ? v : d; };
  let at = h.get('at') || 'hall'; if (WAYS[at.split('.')[0]]) at = 'w.' + at; try { TREES.page.rail(at); } catch (e) { at = 'hall'; }
  const o = endOf(at)[1]; if (LOOKS.includes(h.get('look'))) { X.look = h.get('look'); BODY.open = +(X.look === 'open'); BODY.glass = +(X.look === 'glass'); }
  if (PACES.includes(h.get('pace'))) HAND.speed = h.get('pace'); if (h.get('at') || h.get('lw')) { const l = num1('lw', o ? restOf(o) : TREE.home); bodyJump(at, l); if (WINGS.busy(at, l)) { BODY.next = [at, l]; BODY.dark = 1; } }
  if (h.get('turn') || h.get('tilt')) { HAND.turn(num1('turn', 0), num1('tilt', 0)); for (let i = 0; i < 60; i++) HAND.step(1 / 60); }
  if (!h.get('t')) NEXT_OPEN = () => APP.enterExplore();
}
let NEXT_OPEN = null;

// ------------------------------------------------- shared rooms --
// What everyone at a station sees alike: the place one goes to and what is switched on there; the way, its speed and the looking round are each device's own.
function collabState() { const o = { v: COLLAB_V, who: X.who, at: X.at, lw: X.lw, look: X.look, net: X.net, sel: X.sel }; if (X.ts) o.ts = X.ts; if (X.h) o.h = 1; return o; }
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return; const at = typeof v.at === 'string' && (v.at === 'hall' || TREE.ends().includes(v.at)) ? v.at : X.at, lw = Number.isFinite(v.lw) ? v.lw : X.lw;
  if (v.who === 'w' || v.who === 'm') X.who = v.who; if (LOOKS.includes(v.look)) X.look = v.look; if (typeof v.net === 'boolean') X.net = v.net; if (typeof v.sel === 'string') X.sel = v.sel; X.ts = Number.isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0; X.h = v.h === 1 ? 1 : 0;
  if (at !== X.at || Math.abs(lw - X.lw) > 5e-4) { HAND.go(at, lw); X.at = at; X.lw = lw; } renderAll();
}
const collabView = () => null; function collabSetView() {}

// ------------------------------------------------- pointed at and pressed --
// an organ of a figure, or the figure itself: a ball about its place, in the picture's own units
const _pm = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3(), _pq = [0, 0, 0], _pt = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, SPOT = { liver: .085, heart: .06, nose: .08, brain: .085, muscle: .07 };
// (a place of the world, metres, in view units)
function seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw); _pq[0] = (p[0] - Q.f[0]) / w; _pq[1] = (p[1] - Q.f[1]) / w; _pq[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, _pq, o); }
function pickWith(rc) {
  if (BODY.dark > .2 || TRIP.own.lw > .9 || TRIP.own.lw < -1) return null; const g = GL.sets.trip.group; g.updateWorldMatrix(true, false); _pm.copy(g.matrixWorld).invert(); _po.copy(rc.ray.origin).applyMatrix4(_pm); _pd.copy(rc.ray.direction).transformDirection(_pm);
  const c = [0, 0, 0], w0 = Math.pow(10, TRIP.own.lw); let best = null, least = 1;
  for (const w of ['w', 'm']) if (ROOT[w].on > .5) for (const o of ORGANS) { mountOf(w, o, _pt); seen(_pt.at, c); const x = c[0] - _po.x, y = c[1] - _po.y, z = c[2] - _po.z, t = x * _pd.x + y * _pd.y + z * _pd.z, e = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)) / Math.max(SPOT[o] / w0, .05); if (t > 0 && e < least) { least = e; best = { who: w, organ: o, at: c.slice() }; } }
  return best;
}
const pickPos = p => p.at, pickText = p => [T('organ.' + p.organ), ' ' + T('x.of.' + p.who)];
function choosePick(p) { if (!p) return; $('#tip').style.opacity = 0; if (X.who !== p.who) X.who = p.who; goPress(p.organ, p.who); }
// where in the picture the pointer is: view units from its middle, at the depth of what is looked at
function bodyPoint(mx, my) { _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1); _rc.setFromCamera(_m2, GL.camera); const r = _rc.ray, t = -r.origin.z / (r.direction.z || -1); return [clamp(r.origin.x + t * r.direction.x, -2.5, 2.5), clamp(r.origin.y + t * r.direction.y, -1.5, 1.5)]; }

function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map(); let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]); cv.setPointerCapture(ev.pointerId); down = { x: ev.clientX, y: ev.clientY, moved: false, went: HAND.riding || Math.abs(HAND.v) > .03 }; HAND.touch(); told(true);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); down.moved = true; }
  });
  cv.addEventListener('pointermove', ev => {
    if (pts.has(ev.pointerId)) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1]; pts.set(ev.pointerId, [ev.clientX, ev.clientY]); tip.style.opacity = 0;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0 && d > 0) bodyNudge(Math.log10(d / pinch), bodyPoint((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); pinch = d; return; }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true; if (down && down.moved) HAND.turn(dx * .25, dy * .2); return;
    }
    if (ev.pointerType === 'touch') return; const p = pickAt(ev.clientX, ev.clientY); cv.style.cursor = p ? 'pointer' : 'grab';
    if (p) { const [b, r] = pickText(p); tip.innerHTML = `<b>${esc(b)}</b>${esc(r)}`; tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`; tip.style.opacity = 1; } else tip.style.opacity = 0;
  });
  // (a press while the view goes only stops it; a press on an organ goes there)
  const end = ev => { pts.delete(ev.pointerId); if (pts.size < 2 && pinch) { pinch = 0; told(); } if (down && !down.moved && !down.went && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY)); else if (down) told(); if (!pts.size) down = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  // (a notch of the wheel, 100 or 120 of its units, is a tenth of a tenfold; a touchpad's many small ones add up alike)
  cv.addEventListener('wheel', ev => { ev.preventDefault(); const u = ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 100 : 1; bodyNudge(-clamp(ev.deltaY * u, -150, 150) / 1100, bodyPoint(ev.clientX, ev.clientY)); BODY.wheel = performance.now(); }, { passive: false });
  document.addEventListener('keydown', ev => { if (ev.target.closest('input, textarea')) return; if (ev.key === '+' || ev.key === '=') bodyNudge(.1, null); else if (ev.key === '-' || ev.key === '_') bodyNudge(-.1, null); });
}
