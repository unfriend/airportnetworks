// The room test's pretend headset (tools/collab/README.md): poses in the pretend room, the pretend headset with its seat
// counter (spotN, spotChecked: kept here, private, so the seats follow one another across the whole run), its frames and
// walks, and following a person. ROOM is the room's frame: a round that moves it calls setRoom.
import path from 'path';
import fs from 'fs';
import { SPOTS } from '../lib/seats.mjs';
import { FORMAT, angle, check, fmt, near, open, port, ready, sleep, stationOf, until } from './head.mjs';
import { OTHER_STORY, PICK_STORY } from './stories.mjs';

// ---- poses in the pretend room: [x, y, z, yaw] (yaw about the vertical, three.js's way)
const rot = (yaw, v) => [v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), v[1], -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw)];
const apply = (P, v) => { const r = rot(P[3], v); return [r[0] + P[0], r[1] + P[1], r[2] + P[2]]; };
const unapply = (P, v) => rot(-P[3], [v[0] - P[0], v[1] - P[1], v[2] - P[2]]);
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
// the physical room: the room frame, the shared space's origin, this headset's local-floor and local origins
let ROOM = [2, 0, 1, 0.3];
const SHARED = [-1, 0, 0.5, 1.1], FLOOR = [0.4, 0, -0.7, -0.5], LOCAL = [0.9, 1.6, 0.2, 0.8];
// the calibration spots are tape crosses on the floor (v122), touched with the controller's tip on it: its target ray's
// origin TIP over the true floor (y 0 in the pretend room; shared.js's FLOOR_TIP)
const TIP = 0.02;
const frameFor = (P, uuid, by, at) => ({ uuid, o: unapply(SHARED, [P[0], P[1], P[2]]), x: rot(-SHARED[3], rot(P[3], [1, 0, 0])), by, at, src: 'marks' });
// Every pretend headset stands away from its session's origin (the owner, 27 November 2026, after a headset fault the
// tests could not see because a pretend head stood at the origin with no turn: "put the test headsets about 180 cm in
// each direction around origin"; the rule and the table: tools/lib/seats.mjs). Each pretend device (a browser context)
// takes the next of SPOTS ([x, z, yaw]): its own
// spaces (local, local-floor, and a shared space that is only its own floor) are moved in the pretend room, by D, so that
// at its first session's start its head stands in its local space 1.8 m off in x and in z, turned by a yaw that is no
// multiple of 90 degrees, a different spot for each device. local keeps its height (WebXR's local space starts at the eyes
// on a headset; local-floor stays on the floor, the head 1.6 m over it, or the height a round gives on purpose). Everything
// physical stays where the round puts it: the head (so the controllers held from it), the room, the stations, the shared
// space, anchors and marks. So a round gives every pose of a headset's own spaces (installXR's local and floor, a
// floorReset, a re-made local) before D, the page moves it by D (X.own), and an expectation in the headset's own
// coordinates takes its space through ownPose(page, P). { origin: true }: the spaces exactly as given (D none), only for a
// check that truly needs a headset at its origin, saying why at the call. D stays the device's across its sessions, as a
// headset's floor does.
const spotOf = new WeakMap();
let spotN = 0, spotChecked = false;
const compose = (A, B) => [...apply(A, B.slice(0, 3)), A[3] + B[3]];
const inverse = P => [...rot(-P[3], [-P[0], -P[1], -P[2]]), -P[3]];
// a pose of page's own spaces (as the round gives it) where that headset has it: moved by its device's D
const ownPose = (page, P) => { const D = spotOf.get(page.context()); return D ? compose(D, P) : P; };
function xrInstall(page, o) {
  const ctx = page.context();
  let D = o.origin ? [0, 0, 0, 0] : spotOf.get(ctx);
  if (!D) {
    const [qx, qz, qa] = SPOTS[spotN++ % SPOTS.length], h = o.head, L = o.local;
    // local's origin flat on the head's spot less the head's place in it, then D carries the given local there
    D = compose(compose([h[0], 0, h[2], h[3] || 0], inverse([qx, 0, qz, qa])), inverse([L[0], 0, L[2], L[3]]));
  }
  spotOf.set(ctx, D);
  const first = !o.origin && !spotChecked;
  if (first) spotChecked = true;
  const name = 'the pretend headsets stand away from their session\'s origin: the first one\'s head 1.8 m off in x and z of its local space, turned by no multiple of 90 degrees';
  return page.evaluate(installXR, Object.assign({}, o, { D, sharedOwn: o.shared === o.floor })).then(async r => {
    if (!first) {
      // (every later session too, without a check of its own a session: its head in its local space where its device's D puts
      // it, so a session given another device's D, or none, says so; the frame's getViewerPose answers from these same W)
      if (o.origin || !o.head || !o.local) return r;
      const L = o.local, H = [o.head[0], o.head[1], o.head[2], o.head[3] || 0], want = compose(inverse(compose(D, L)), H);
      const h = await page.evaluate(() => { const X = window.__xr, m = X.W.local.clone().invert().multiply(X.W.head), p = new THREE.Vector3().setFromMatrixPosition(m); return [p.x, p.y, p.z, 2 * Math.atan2(new THREE.Quaternion().setFromRotationMatrix(m).y, new THREE.Quaternion().setFromRotationMatrix(m).w)]; }).catch(() => null);
      if (!h || Math.hypot(h[0] - want[0], h[1] - want[1], h[2] - want[2]) > 1e-3 || angle(h[3], want[3]) > 1e-3) check(name + ' (a later session: at its device\'s spot)', false, (h ? fmt(h) : 'no head read') + ' want ' + fmt(want));
      return r;
    }
    // (once a run: the first pretend headset's head, as its session sees it in the story's local space, is off its origin)
    const h = await page.evaluate(() => { const X = window.__xr, m = X.W.local.clone().invert().multiply(X.W.head), p = new THREE.Vector3().setFromMatrixPosition(m); return [p.x, p.y, p.z, 2 * Math.atan2(new THREE.Quaternion().setFromRotationMatrix(m).y, new THREE.Quaternion().setFromRotationMatrix(m).w)]; });
    const q = SPOTS[0];
    check('the pretend headsets stand away from their session\'s origin: the first one\'s head 1.8 m off in x and z of its local space, turned by no multiple of 90 degrees',
      Math.abs(h[0] - q[0]) < 1e-3 && Math.abs(h[2] - q[1]) < 1e-3 && angle(h[3], q[2]) < 1e-3, fmt(h));
    return r;
  });
}

// a pretend headset session in a page (WebXR in software, as tools/smoke.mjs does): fake spaces and frames
// whose poses come from the room above; the story's xrBegin and the shell's own frame callback are driven by step()
function installXR(o) {
  // (a row the menu's menuFind gives, pressed by calling its fn as most rounds do, is pressed as a ray or a fingertip
  // presses it: the menu drawn again at the next frame, its sig cleared (shared.js press). Since v222 the menu is drawn at
  // most 10 times a second unless a press clears it, so a fn called alone could leave the old page drawn for the next
  // 100 ms, and the steps after it read the old rows: Sound check, Cards and the panels' rows red now and then, more
  // often where the head looks at little and its frames are quick)
  if (HOST.collab.menuFind && !HOST.collab.menuFind.pressed) {
    const mf = HOST.collab.menuFind;
    HOST.collab.menuFind = Object.assign(id => { const r = mf(id); if (r && r.fn) { const f = r.fn; r.fn = (...a) => { const v = f(...a); const P = HOST.collab.overlay().panel; if (P) P.sig = ''; return v; }; } return r; }, { pressed: true });
  }
  if (HOST.collab.autoAll) HOST.collab.autoAll(!!o.autoAll);   // (the first headset's All stories circle: only where a test asks for it)
  if (HOST.collab.autoGuide) HOST.collab.autoGuide(!!o.guide);   // (the room setup guide opening by itself: likewise)
  if (HOST.collab.autoWelcome) HOST.collab.autoWelcome(!!o.welcome);   // (the welcome, Getting around, once a session: likewise)
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
  const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(Y, a[3]), V(1, 1, 1));
  // (o.D: this device's spot, xrInstall's: own(a) is a pose of its own spaces as the round gives it, moved there)
  const DM = M(o.D || [0, 0, 0, 0]), own = a => DM.clone().multiply(M(a));
  const X = window.__xr = { W: { local: own(o.local), floor: own(o.floor), shared: o.sharedOwn ? own(o.shared) : M(o.shared), head: M(o.head) }, own, D: o.D || [0, 0, 0, 0], raf: [], made: [], handles: window.__handles || new Map(), resets: {}, n: 0 };
  window.__handles = X.handles;   // saved anchors outlive a session, as on a headset
  // the place this headset keeps for the room it is in (v130: roomFrames, a calibration per room), as stored; null: none
  window.__stored = () => { try { const s = JSON.parse(localStorage.getItem('roomFrames') || 'null'); return ((s && s.places) || []).find(p => p.code === HOST.collab.code) || null; } catch (e) { return null; } };
  const sp = name => ({ name, addEventListener(t, fn) { (X.resets[name] = X.resets[name] || []).push(fn); }, removeEventListener() {} });
  X.spaces = { local: sp('local'), 'local-floor': sp('local-floor'), shared: Object.assign(sp('shared'), { UUId: o.sharedId || '' }) };
  // (o.walk: moving with the sticks, the walk round's: the local space makes offset spaces, as WebXR's do, its origin at the
  // offset's pose in it: what the shell's hook answers three.js's questions from while the sticks have moved you)
  if (o.walk) X.spaces.local.getOffsetReferenceSpace = T => { const m = new THREE.Matrix4().fromArray(T.matrix); return Object.defineProperty(sp('local-moved'), 'world', { get: () => X.W.local.clone().multiply(m) }); };
  // a phone (o.phone: camera mode's round): its viewer space is where its camera is (the head), aimed by X.look
  if (o.phone) X.spaces.viewer = Object.defineProperty(sp('viewer'), 'world', { get: () => X.W.head });
  const world = s => s.world || X.W[{ local: 'local', 'local-floor': 'floor', shared: 'shared' }[s.name]];
  const pose = m => {
    const p = V(), q = new THREE.Quaternion(), sc = V();
    m.decompose(p, q, sc);
    return { transform: { position: { x: p.x, y: p.y, z: p.z, w: 1 }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w }, matrix: Float32Array.from(m.elements) } };
  };
  // (a phone's Chrome: anchors without persistent handles)
  const mkAnchor = w => o.phone ? { anchorSpace: { world: w }, delete() {} } : mkAnchorQ(w);
  const mkAnchorQ = w => { const a = { anchorSpace: { world: w, anchor: true }, delete() {},
    requestPersistentHandle: () => {   // a full store (o.cap handles) refuses, with Quest Browser's words
      if (o.cap && X.handles.size >= o.cap) return Promise.reject(new DOMException('Failed to execute \'requestPersistentHandle\' on \'XRAnchor\': Maximum number of anchors reached!', 'InvalidStateError'));
      const u = 'room' + ++X.n + Math.random().toString(36).slice(2, 6); X.handles.set(u, w); return Promise.resolve(u);
    } }; return a; };
  // (X.jit: an anchor's turn read with a wobble about the vertical, up to X.jit radians either way, as a real anchor's turn
  // may wobble: places' one anchor per room)
  const wob = s => (X.jit && s.anchor ? world(s).clone().multiply(new THREE.Matrix4().makeRotationY((Math.random() * 2 - 1) * X.jit)) : world(s));
  X.frame = {
    getPose: (s, b) => pose(world(b).clone().invert().multiply(wob(s))),
    getViewerPose: b => pose(world(b).clone().invert().multiply(X.W.head)),
    getJointPose: (j, b) => (j && j.world ? pose(world(b).clone().invert().multiply(j.world)) : null),   // a tracked hand's joint
    createAnchor(t, b) {
      const w = world(b).clone().multiply(new THREE.Matrix4().compose(V(t.position.x, t.position.y, t.position.z),
        new THREE.Quaternion(t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w), V(1, 1, 1)));
      X.made.push({ p: [t.position.x, t.position.y, t.position.z], space: b.name });
      return Promise.resolve(mkAnchor(w));
    },
  };
  // a phone's hit test (o.phone): its view straight ahead meets the floor (y 0 of the pretend room) where it points down,
  // nothing while it has not found the floor yet (X.noFloor) or points up
  if (o.phone) X.frame.getHitTestResults = src => {
    if (!src || src !== X.hitSrc || X.noFloor) return [];
    const p = V().setFromMatrixPosition(X.W.head), d = V(0, 0, -1).transformDirection(X.W.head);
    if (d.y > -0.05) return [];
    const at = p.addScaledVector(d, -p.y / d.y);
    return [{ getPose: b => pose(world(b).clone().invert().multiply(new THREE.Matrix4().makeTranslation(at.x, 0, at.z))) }];
  };
  X.sl = []; X.ev = {};
  X.session = { mode: o.mode, enabledFeatures: o.features, visibilityState: 'visible', renderState: {},
    addEventListener(t, fn) { if (t === 'visibilitychange') X.sl.push(fn); else (X.ev[t] = X.ev[t] || []).push(fn); },
    removeEventListener(t, fn) { X.sl = X.sl.filter(f => f !== fn); if (X.ev[t]) X.ev[t] = X.ev[t].filter(f => f !== fn); }, inputSources: [],
    requestReferenceSpace: t => (t === 'local' || o.features.includes(t) || (o.phone && t === 'viewer') ? Promise.resolve(X.spaces[t]) : Promise.reject(new Error(t + ' not supported'))),
    requestAnimationFrame(cb) { X.raf.push(cb); return X.raf.length; },
    restorePersistentAnchor: u => (X.handles.has(u) ? Promise.resolve(mkAnchor(X.handles.get(u))) : Promise.reject(new Error('unknown'))),
    deletePersistentAnchor: u => { if (X.stuck) return Promise.reject(new DOMException('cannot delete', 'InvalidStateError')); X.handles.delete(u); return Promise.resolve(); },
    get persistentAnchors() { return [...X.handles.keys()]; } };
  // (o.walk: two controllers with sticks, held a little in front of the head, as the shell's hook and its double clicks
  // read them: X.stick(hand, x, y) pushes one, X.click(hand) presses and lets go its stick)
  if (o.walk) {
    const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] });
    const held = dx => Object.defineProperty({}, 'world', { get: () => X.W.head.clone().multiply(M([dx, -0.4, -0.3, 0])) });
    X.L = { handedness: 'left', targetRayMode: 'tracked-pointer', targetRaySpace: held(-0.2), gripSpace: held(-0.2), gamepad: pad() };
    X.R = { handedness: 'right', targetRayMode: 'tracked-pointer', targetRaySpace: held(0.2), gripSpace: held(0.2), gamepad: pad() };
    X.session.inputSources.push(X.L, X.R);
    X.stick = (h, x, y) => { const a = X[h].gamepad.axes; a[2] = x; a[3] = y; };
  }
  // (and a phone's session ends as a person ends it: Exit, camera mode's)
  if (o.phone) Object.assign(X.session, { domOverlayState: o.overlay === false ? undefined : { type: 'screen' }, end: () => { X.ended = (X.ended || 0) + 1; X.end(); return Promise.resolve(); },
    requestHitTestSource: q => (q && q.space === X.spaces.viewer ? Promise.resolve(X.hitSrc = { space: q.space, cancel() { if (X.hitSrc === this) X.hitSrc = null; } }) : Promise.reject(new Error('no such space'))) });
  const xr = HOST.renderer.xr;
  X.getRef = X.getRef || xr.getReferenceSpace;
  xr.getReferenceSpace = () => X.spaces.local;
  X.begin = () => {
    HOST.closePicker();
    HOST.mode = o.mode; HOST.session = X.session;
    HOST.cur.peek('(XR.session = HOST.session, XR.mode = HOST.mode, xrEnterScene())');
  };
  // one frame: the story's headset loop (which asks HOST.anchor.frame), then the shell's own callback
  // (while a story changes, the next one only joins in once it has taken over the session: xrAdopt)
  X.step = () => {
    if (HOST.cur && HOST.cur.peek('typeof XR !== "undefined" && XR.on')) HOST.cur.peek('xrBegin')(X.frame, 0.016);
    for (const cb of X.raf.splice(0)) cb(performance.now(), X.frame);
  };
  X.head = h => { X.W.head = M(h); };
  // the phone held at eye (room coordinates), its camera looking at target: where its view straight ahead goes
  X.look = (eye, target) => { X.W.head = new THREE.Matrix4().lookAt(V(...eye), V(...target), Y).setPosition(V(...eye)); };
  // the headset taken off (hidden) or put on again (visible): its listeners in the order they were added
  X.visibility = v => { X.session.visibilityState = v; for (const fn of X.sl.slice()) fn({ session: X.session }); };
  // a session event (squeezestart, squeezeend) to the listeners the page added
  X.fire = (t, e) => { for (const fn of (X.ev[t] || []).slice()) fn(e); };
  // controller i by its whole pose in the story's local space: the story's controller and the session's input
  // source (whose target ray the shell reads while it carries a station)
  X.aim = (i, m) => {
    const c = HOST.cur.peek('XR.ctrls')[i];
    const src = X.session.inputSources[i] || (X.session.inputSources[i] = { targetRayMode: 'tracked-pointer', handedness: i ? 'left' : 'right', gamepad: null, targetRaySpace: {} });
    c.src = src; c.g.visible = true; c.g.matrix.copy(m);
    src.targetRaySpace.world = X.W.local.clone().multiply(m);
  };
  // a controller's ray, given in the room (world) coordinates
  X.ctrl = (i, ow, dw) => {
    const c = HOST.cur.peek('XR.ctrls')[i];
    if (!ow) { c.src = null; c.g.visible = false; return; }
    const inv = X.W.local.clone().invert(), ol = V(...ow).applyMatrix4(inv), dl = V(...dw).normalize().transformDirection(inv);
    c.src = c.src || { targetRayMode: 'tracked-pointer', handedness: i ? 'left' : 'right', gamepad: null };
    c.g.visible = true;
    c.g.matrix.compose(ol, new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), dl), V(1, 1, 1));
  };
  X.end = () => { try { HOST.cur.peek('xrEnded()'); } catch (e) { /* no story */ } HOST.session = null; HOST.mode = null; xr.getReferenceSpace = X.getRef; };
  // local-floor moves to F (the room's pose of its origin, before this device's spot) and says so as Quest Browser does: a reset whose
  // transform carries points from the old coordinates into the new ones, its height the head's change (dy, which
  // must not count); err moves the reported origin (Quest's was 1 to 1.5 cm out)
  X.floorReset = (F, dy, err) => {
    const old = X.W.floor, E = err ? own([F[0] + err[0], F[1], F[2] + err[2], F[3]]) : own(F);
    X.W.floor = own(F);
    const newFromOld = new THREE.Matrix4().makeTranslation(0, dy || 0, 0).multiply(E.clone().invert().multiply(old));
    for (const fn of X.resets['local-floor'] || []) fn({ transform: { matrix: Float32Array.from(newFromOld.elements), inverse: { matrix: Float32Array.from(newFromOld.clone().invert().elements) } } });
  };
  return true;
}
// the pretend headset H put down and woken up (standbySteps, and the main run's nights): the floor moved to F (its reset
// saying how) and the shared space at S meanwhile, then 20 frames; and the shared space back at S (its reset; nothing is
// let go within 20 s of waking, so that time is taken as passed), giving when the room last looked at the space
const sleepWake = (H, F, S) => H.evaluate(([F, S]) => {
  const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
  X.visibility('hidden'); X.floorReset(F, 0.2); X.W.shared = M(S); X.visibility('visible');
  for (let k = 0; k < 20; k++) X.step();
  return { src: HOST.room.src, frame: HOST.room.frame && { o: HOST.room.frame.o.slice(), x: HOST.room.frame.x.slice() }, held: window.__collabLog.slice(-40).some(e => e.ev === 'shared held after wake') };
}, [F, S]);
const spaceBack = (H, S) => H.evaluate(S => {
  const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
  X.W.shared = new THREE.Matrix4().compose(V(S[0], S[1], S[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S[3]), V(1, 1, 1));
  for (const fn of X.resets.shared || []) fn({ transform: null });
  HOST.room.internals().visibleAt -= 21000;   // (nothing is let go within 20 s of waking)
  return HOST.room.internals().recAt;   // (when the room last looked at the shared space: not since the hold began)
}, S);
// a pretend headset aligned through the shared space (U1, the room's frame published for it, src 'adopted', its floor
// FLOOR): the shared space glitching as Quest Browser's did, then standby with the shared space in use, and woken again on
// the first floor (the main run's pretend headset, and --standby's: standbyRound). wantO: the room's origin on FLOOR
async function standbySteps(H, wantO) {
  // the shared space as the relay logs caught Quest Browser: its pose at the head right after waking (not used,
  // nothing compared or published from it), and a space that is just this headset's own floor (named on the panel)
  const glitch = await H.evaluate(() => {
    const X = window.__xr, keep = X.W.shared, R = HOST.room.internals(), sa = R.sharedAlign;
    R.sharedAlign = false;   // the adopted frame stays put meanwhile
    X.head([-6, 1.6, 6, 0]);   // away from the stations (a second at one would make it the headset's)
    X.W.shared = X.W.head.clone(); X.step(); X.step();
    const atHead = !R.sharedOK && R.sharedHead && window.__collabLog.some(e => e.ev === 'shared at head');
    X.W.shared = X.W.floor.clone(); X.step(); X.step();
    const own = R.sharedOK && /your own floor/.test(HOST.room.sharedLine());
    X.W.shared = keep; X.step(); X.step();
    R.sharedAlign = sa;
    return { atHead, own, back: R.sharedOK && !R.sharedHead && !/your own floor/.test(HOST.room.sharedLine()) };
  });
  check('headset: a shared space at the head is not used, and one that is just its own floor is named on the panel', glitch.atHead && glitch.own && glitch.back, JSON.stringify(glitch));
  // standby with the shared space in use: the floor moves while the headset sleeps (a reset says how; Quest's floor
  // came back 12 to 17 cm off) and the shared space is wrong for a while: the frame the reset carried over holds;
  // once the space is back and agrees, the room is where it was, and at the same height as before
  const F6 = [FLOOR[0] + 0.5, -0.15, FLOOR[2] - 0.3, FLOOR[3] + 0.6], JUNK = [SHARED[0] + 0.8, 0, SHARED[2] - 0.4, SHARED[3] + 0.35];
  const held6 = await sleepWake(H, F6, JUNK);
  const r6 = await spaceBack(H, SHARED);
  // The room takes the space's frame again, at its held height, on its first look at the space once the space agrees
  // (a look at most every 500 ms, R.recAt, and only in a frame). This step used to wait a fixed 800 ms of frames, which
  // failed in every main run of v119 and v120: a page drawing in software spends 1 to 4 s on some of its frames (shaders
  // compiled as the stations' icons and cards first show), and where those frames fall had moved. When the room's last look
  // before the standby came less than 500 ms before the space agreed (the menu's notice, waited for above, came late, just
  // after such a frame), the next such frame took the rest of the 800 ms, and the height was read before the room had
  // looked again. So the frames go on until that look has been made (up to 8 s), and the room is read then. (recAt only
  // grows by a look, to that moment's performance.now(): a reset that had zeroed it leaves r6 at 0, and only a look after
  // it passes.) A wait that runs out fails the check below, which says so
  const t6 = Date.now();
  const looked = await until(H, r => { window.__xr.step(); const R = HOST.room.internals(); return !R.wakeHold && R.recAt > r; }, r6, 8000);
  const waited = Date.now() - t6;
  console.log(looked ? `     (the room looked at the shared space again ${waited} ms after it was back)`
    : `     (the room had not looked at the shared space again, or still held its frame, ${waited} ms after it was back)`);
  const back6 = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, note: HOST.room.floorNote(), after: window.__collabLog.filter(e => e.ev === 'shared after wake').slice(-1)[0] || null,
    // (what the room did meanwhile, for a failure: its height comes back from the shared space, and is lost if the space's id changed)
    trail: window.__collabLog.filter(e => /shared|floor|wake|frame|reset|visib|height/.test(e.ev)).slice(-16).map(e => [e.t, e.ev, e.id || e.src || e.d || e.was || ''].join(' ')) }));
  const F6h = ownPose(H, F6), w6 = unapply(F6h, ROOM.slice(0, 3)), x6 = rot(-F6h[3], rot(ROOM[3], [1, 0, 0]));   // (F6 where this headset has it: its spot)
  check('headset: after standby, while the shared space is wrong, the frame the floor\'s reset carried over holds', held6.src === 'adopted' && held6.held && !!held6.frame &&
    near([held6.frame.o[0], held6.frame.o[2]], [w6[0], w6[2]], 2e-3) && near(held6.frame.x, x6, 2e-3), JSON.stringify(Object.assign(held6, { want: [w6, x6] })));
  check('headset: once the shared space agrees again the room is where it was, at the same height though the floor moved 15 cm', looked && back6.src === 'adopted' &&
    near(back6.frame.o, [w6[0], 0.15, w6[2]], 2e-3) && near(back6.frame.x, x6, 2e-3) && !!back6.after && back6.after.agree && /floor moved 15 cm down/.test(back6.note),
    (looked ? '' : 'the room did not look at the shared space again within 8 s: ') + JSON.stringify(Object.assign(back6, { want: [w6, x6], waited, r6 })));
  await sleepWake(H, FLOOR, SHARED);   // and back to the floor the rest expects
  await H.evaluate(() => { HOST.room.internals().visibleAt -= 21000; });   // (held for 20 s after waking, at the height it had)
  await frames(H, 800);
  // (a frame or two at a time on a busy machine: given up to 8 s more to come back)
  await until(H, w => { window.__xr.step(); const o = HOST.room.frame && HOST.room.frame.o; return !!o && Math.abs(o[0] - w[0]) < 2e-3 && Math.abs(o[1]) < 2e-3 && Math.abs(o[2] - w[2]) < 2e-3; }, wantO, 8000);
  check('headset: woken again on the first floor, the room is back on it', near(await H.evaluate(() => HOST.room.frame.o), [wantO[0], 0, wantO[2]], 2e-3),
    fmt(await H.evaluate(() => HOST.room.frame.o)));
}
// frames for a while (real time passes: the station dwell, the reconciliation)
const frames = (page, ms) => page.evaluate(async ms => {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) { window.__xr.step(); await new Promise(r => setTimeout(r, 16)); }
}, ms);
// frames on pretend headsets hs (all at once) until fn(arg) holds on page Q, ms at most: a wait on a condition instead of a
// fixed time (a busy machine draws a pretend headset's frames far apart, and what a page hears of it comes later)
async function framesUntil(hs, Q, fn, arg, ms) {
  const go = Promise.all(hs.map(h => h.evaluate(async ms => { window.__go = true; const t0 = performance.now(); while (window.__go && performance.now() - t0 < ms) { window.__xr.step(); await new Promise(r => setTimeout(r, 16)); } }, ms)));
  const ok = await until(Q, fn, arg, ms);
  await Promise.all(hs.map(h => h.evaluate(() => { window.__go = false; }).catch(() => {})));
  await go;
  return ok;
}
// frames on pretend headsets, all at once, until each is lined up (30 s at most). A headset takes a frame published for
// its shared space only once its socket has been open 5 s (the room's members known: shared.js align's early); since
// v219's quicker start (no story behind the start page, a story's file run as a script element) a fixed 300 ms after the
// space's id came in can fall before then, and a headset whose frames stop between steps stays waiting
const alignedAll = (hs, ms = 30000) => Promise.all(hs.map(h => until(h, () => { window.__xr.step(); return HOST.room.aligned; }, null, ms)));
const rigOf = page => page.evaluate(() => { const r = HOST.cur.peek('GL.rig'); return [r.position.x, r.position.y, r.position.z, 2 * Math.atan2(r.quaternion.y, r.quaternion.w)]; });
// where a story's rig must stand at station s: its spot at eye height, in this headset's local space
const rigAt = (s, L) => { L = L || LOCAL; const w = apply(ROOM, [s.x, 1.6, s.z]); return [...unapply(L, w), ROOM[3] + s.yaw - L[3]]; };
const headAt = (s, yaw) => [...apply(ROOM, [s.x, 1.6, s.z]), yaw || 0];
// a spot 2 m (or a little more) from station s with every other station more than 1.7 m away (room coordinates [x, z]):
// walking there leaves s's circle and enters no other
const awaySpot = (page, s) => page.evaluate(s => {
  const all = HOST.collab.stations().filter(o => o.id !== s.id);
  for (let r = 2; r < 4; r += 0.5) for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12, x = s.x + r * Math.sin(a), z = s.z + r * Math.cos(a);
    if (all.every(o => Math.hypot(o.x - x, o.z - z) > 1.7)) return [x, z];
  }
  return null;
}, s);
// where a ray rests on station id, in the story's space: a point on its ring, 0.5 m over the floor (its near side, seen
// from the pretend headset's head) while the ring can be pointed at, else its icon (in a circle the others show their icons only,
// and a ring only within 2 m of its spot)
const ringAt = (page, id) => page.evaluate(id => {
  const X = window.__xr, O = HOST.collab.overlay(), o = O.rings.get(id);
  if (!o) return null;
  if (!O.hit.includes(o.ring)) return o.ball.getWorldPosition(new THREE.Vector3()).toArray();
  const c = o.ring.getWorldPosition(new THREE.Vector3()), head = new THREE.Vector3().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
  return c.addScaledVector(head.sub(c).setY(0).normalize(), 0.48).toArray();
}, id);
// controller 0 of a pretend headset pointing from just below its head at t (the story's space), for a couple of frames
// (the session's input source too, whose grip the shell hears)
const pointAt = (page, t) => page.evaluate(t => {
  const X = window.__xr, V = THREE.Vector3;
  const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()), o = head.clone().add(new V(0.12, -0.3, -0.1));
  X.aim(0, new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), new V(...t).sub(o).normalize()), new V(1, 1, 1)));
  X.step(); X.step();
  const h = HOST.collab.internals().hov.get(0);
  return h && h.target.kind === 'station' ? h.target.id : '';
}, t);
// walk a pretend headset to station s: after a second there its story starts (frames go on until it has), and
// takes over the session as a story does in its init (xrAdopt). Returns whether it switched, and not too early.
async function walk(page, s, story, yaw, ms) {
  await page.evaluate(h => window.__xr.head(h), headAt(s, yaw));
  await frames(page, 500);
  const early = await page.evaluate(k => HOST.curKey === k, story);
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { await frames(page, 300); ok = await page.evaluate(k => HOST.curKey === k, story); }
  ok = ok && await ready(page, story, ms || 40000);   // (ms: a scene story on a machine busy with other pages loads slowly)
  if (ok) { await page.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(page, 200); }
  return ok && !early;
}

// a pretend headset's head put at (x, y, z) in room coordinates, looking along yaw (room)
const goRoom = (p, x, y, z, yaw) => p.evaluate(([x, y, z, yaw]) => {
  const X = window.__xr, R = HOST.room.internals(), v = new THREE.Vector3(x, y, z).applyMatrix4(R.m).applyMatrix4(X.W.local);
  const a = yaw + R.yaw + Math.atan2(-X.W.local.elements[2], X.W.local.elements[0]);
  X.head([v.x, v.y, v.z, a]);
}, [x, y, z, yaw]);
// render what H sees from its head, looking at yaw (room) and pitch
// (size [w, h]: drawn at twice that off screen and scaled down, instead of at the page's size)
// (pre: code run in the story just before drawing, as HOST.cur.peek runs it)
async function headView(H, file, yawRoom, pitch, size, pre) {
  const url = await H.evaluate(([yawRoom, pitch, size, pre]) => {
    const X = window.__xr, R = HOST.room.internals(), r = HOST.renderer;
    const loop = HOST.cur.peek('frame');
    r.setAnimationLoop(null);
    // (placed as its frame places it in a headset: a story built from sets by its view, a life-size one round you)
    HOST.cur.peek('(typeof xrPlace === "function" && xrPlace(APP.mode === "story" ? storyCam(storyT(APP.t)) : orbit.cur), (APP.mode === "story" || typeof XS !== "undefined") && ' +
      'xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS), XR.panels.forEach(P => { P.last = ""; P.t = -1e9; panelTick(P, performance.now() + 1e6); }))');
    if (pre) HOST.cur.peek(pre);
    HOST.collab.internals().pumpAt = 0;
    for (const cb of X.raf.splice(0)) cb(performance.now(), X.frame);
    const hp = new THREE.Vector3().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
    const cam = new THREE.PerspectiveCamera(84, size ? size[0] / size[1] : r.domElement.width / r.domElement.height, 0.05, 2000);
    cam.position.copy(hp);
    cam.quaternion.setFromEuler(new THREE.Euler(pitch, yawRoom + R.yaw, 0, 'YXZ'));
    const sc = HOST.cur.peek('GL.scene');
    sc.updateMatrixWorld(true);
    let u;
    if (size) {
      const w = size[0] * 2, h = size[1] * 2, rt = new THREE.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4);
      r.setRenderTarget(rt); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); rt.dispose();
      const big = document.createElement('canvas'), out = document.createElement('canvas'), id = new ImageData(w, h);
      for (let y = 0; y < h; y++) id.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);   // (its rows come bottom up)
      big.width = w; big.height = h; big.getContext('2d').putImageData(id, 0, 0);
      out.width = size[0]; out.height = size[1];
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#040912'; ctx.fillRect(0, 0, size[0], size[1]); ctx.drawImage(big, 0, 0, size[0], size[1]);
      u = out.toDataURL('image/png');
    } else { r.render(sc, cam); u = r.domElement.toDataURL('image/png'); }
    r.setAnimationLoop(loop);
    return u;
  }, [yawRoom, pitch, size || null, pre || '']);
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
}

// ---- follow a person (a page only): a pretend person in a headset (a socket of its own speaking as a headset's page
// does: hello as 'ar', presence ten times a second with the station it stands at, st) and a page D that follows them from
// its Shared dialog: not at a station yet (the dialog stays, saying so), into a circle (the page follows that station),
// on to the next (it switches), out of every circle and their presence quiet (it stays on the last one); a station
// followed by hand, Stop following in their row and a story picked by hand each stop it; they leave the room (it stops,
// the page stays at their last station). dir: pictures of the people list with Follow and the dialog following them
function person(code, id, name) {
  const G = { id, st: '', head: [0, 1.6, 0], on: true, timer: 0, ws: new WebSocket(`ws://127.0.0.1:${port}/api/ws?room=${code}&id=${id}&proto=1`) };
  G.open = new Promise((res, rej) => { G.ws.onopen = res; G.ws.onerror = () => rej(new Error('the person\'s socket failed')); });
  G.ws.onmessage = () => {};
  G.open.then(() => {
    G.ws.send(JSON.stringify({ t: 'hello', name, color: '#ff7a59', kind: 'ar', here: true, version: FORMAT, proto: 1, dev: 'headset' }));
    G.timer = setInterval(() => {
      if (G.on && G.ws.readyState === 1) G.ws.send(JSON.stringify({ t: 'fx', k: 'p.' + id, v: { st: G.st, head: [...G.head, 0, 0, 0, 1], hands: [], bv: '', sp: '', al: '' } }));
    }, 100);
  }, () => {});
  G.close = () => { clearInterval(G.timer); try { G.ws.close(1000); } catch (e) { /* closed */ } };
  return G;
}
async function personFollow(code, dir) {
  const D = await open('#s=' + code, { width: 760, height: 900 });
  await until(D, () => HOST.collab.status === 'open' && HOST.collab.stations().length > 1, null, 30000);
  const [s1, s2] = [await stationOf(D, PICK_STORY), await stationOf(D, OTHER_STORY)];
  const [t1, t2] = await D.evaluate(k => k.map(x => HOST.meta(x).title), [PICK_STORY, OTHER_STORY]);
  const G = person(code, 'guide' + Math.random().toString(36).slice(2, 7), 'Guide');
  await G.open;
  // (where they stand: on a station's spot, or a step back from it)
  const spot = await D.evaluate(ids => ids.map(id => { const s = HOST.collab.station(id); return [s.x, 1.6, s.z]; }), [s1, s2]);
  const go = (st, i, off) => { G.st = st; G.head = [spot[i][0], 1.6, spot[i][2] + (off || 0)]; };
  const line = () => D.evaluate(() => { const e = document.querySelector('#shared .sh-room span'); return e ? e.textContent : ''; });
  const fol = () => D.evaluate(() => [HOST.collab.followingWho(), HOST.collab.following(), HOST.curKey]);
  const at = (id, k) => until(D, ([i, k]) => HOST.collab.following() === i && HOST.curKey === k && !HOST.busy, [id, k], 60000).then(ok => ok && ready(D, k, 60000));
  const click = q => D.evaluate(q => { HOST.collab.dialog(true); const b = document.querySelector('#shared ' + q); if (b) b.click(); return !!b; }, q);
  const see = async (q, file) => { if (!dir) return; await D.evaluate(q => { const e = document.querySelector('#shared ' + q); if (e) e.scrollIntoView({ block: 'center' }); }, q); await sleep(300); await D.screenshot({ path: path.join(dir, file) }); };
  try {
    // the people list: Follow for a person in a headset; none for a screen or for you
    await D.evaluate(() => HOST.collab.dialog(true));
    const btn = await until(D, id => !!document.querySelector(`#shared [data-sh="who:${id}"]`), G.id, 15000);
    const rows = await D.evaluate(() => [...document.querySelectorAll('#shared .sh-people li')].map(li => [li.textContent.replace(/\s+/g, ' ').trim(), !!li.querySelector('[data-sh^="who:"]')]));
    check('follow a person: the people list has Follow for a person in a headset, none for a screen or for you',
      btn && rows.filter(r => r[1]).length === 1 && rows.some(r => /Guide/.test(r[0]) && /headset/.test(r[0]) && r[1]) && rows.some(r => /\(you\)/.test(r[0]) && !r[1]) && rows.some(r => /screen/.test(r[0]) && !/\(you\)/.test(r[0]) && !r[1]), JSON.stringify(rows));
    await see('.sh-people', 'follow-person-1-people.png');
    // not at a station yet: the dialog stays open and says so
    await click(`[data-sh="who:${G.id}"]`);
    const w0 = await until(D, () => !document.getElementById('shared').hidden && document.querySelector('#shared .sh-room span').textContent === 'Following Guide (not at a station yet)', null, 10000);   // (10 s, not 5: red once under load, then right)
    check('follow a person not at a station yet: the dialog stays open and says so', w0 && (await fol())[0] === G.id, JSON.stringify([await line(), await fol()]));
    // they walk into a circle: the page follows that station, and the dialog says where they are
    go(s1, 0);
    const a1 = await at(s1, PICK_STORY), l1 = await line();
    check('following a person: the page follows the station they walk into, and the dialog says "Following Guide (at <story>)"', a1 && l1 === `Following Guide (at ${t1})`, JSON.stringify({ f: await fol(), l1 }));
    await D.evaluate(() => HOST.collab.dialog(true));
    await see('.sh-room', 'follow-person-2-following.png');
    await see('.sh-people', 'follow-person-3-people-following.png');
    const stopRow = await D.evaluate(id => { const b = document.querySelector('#shared .sh-people li.on [data-sh="unfollow"]'); return !!b && /Guide/.test(b.closest('li').textContent); }, G.id);
    check('... and their row in the people list says Stop following', stopRow);
    // on to the next circle: it switches
    go(s2, 1);
    const a2 = await at(s2, OTHER_STORY), l2 = await line();
    check('... and switches as they walk to the next circle', a2 && l2 === `Following Guide (at ${t2})`, JSON.stringify({ f: await fol(), l2 }));
    // out of every circle: it stays on the last one; their presence quiet too (a headset taken off)
    go('', 1, 1.8);
    await until(D, () => /; in no circle now\)$/.test(document.querySelector('#shared .sh-room span').textContent), null, 6000);   // (a busy page: its pump waits for frames)
    const [f3, l3] = [await fol(), await line()];
    G.on = false;
    await sleep(4500);
    const f4 = await fol();
    G.on = true;
    check('... and stays on the last one when they step out of every circle (and when their presence goes quiet)',
      f3.join() === [G.id, s2, OTHER_STORY].join() && l3 === `Following Guide (last at ${t2}; in no circle now)` && f4.join() === f3.join(), JSON.stringify({ f3, l3, f4 }));
    // a station followed by hand stops it: their walking no longer moves the page
    const hb = await click(`[data-sh="follow:${s1}"]`);
    const h1 = await at(s1, PICK_STORY);
    go(s2, 1);
    await sleep(3500);
    const f5 = await fol();
    check('a station followed by hand stops following the person (their walking no longer moves the page)', hb && h1 && f5.join() === ['', s1, PICK_STORY].join(), JSON.stringify(f5));
    // followed again (now at the second station): the page goes there and the dialog closes; Stop following in their row
    await click(`[data-sh="who:${G.id}"]`);
    const a6 = await at(s2, OTHER_STORY), shut = await D.evaluate(() => document.getElementById('shared').hidden);
    await click('.sh-people [data-sh="unfollow"]');
    const f6 = await fol();
    check('followed again: the page goes to their station (the dialog closes); Stop following in their row stops it', a6 && shut && f6[0] === '' && f6[1] === '', JSON.stringify({ a6, shut, f6 }));
    // a story picked by hand stops it
    await D.evaluate(id => HOST.collab.followPerson(id), G.id);
    await until(D, id => HOST.collab.following() === id, s2, 5000);
    await D.evaluate(k => HOST.start(k), PICK_STORY);
    await ready(D, PICK_STORY, 60000);
    go(s1, 0); await sleep(500); go(s2, 1);
    await sleep(3000);
    const f7 = await fol();
    check('a story picked by hand stops following the person (and the station), and their walking no longer moves the page', f7.join() === ['', '', PICK_STORY].join(), JSON.stringify(f7));
    // they leave the room: following them stops after a moment (a socket back within it keeps them), the page stays at their last station
    await D.evaluate(id => HOST.collab.followPerson(id), G.id);
    const a8 = await at(s2, OTHER_STORY);
    G.close();
    await sleep(4000);
    const mid = await fol();
    const gone = await until(D, () => !HOST.collab.followingWho(), null, 25000);
    await until(D, () => / has left the room\)$/.test(document.querySelector('#shared .sh-room span').textContent), null, 3000);   // (the dialog redrawn)
    const [f8, l8] = [await fol(), await line()];
    check('they leave the room: following them stops after a moment, the page stays at their last station and the dialog says they have left',
      a8 && mid[0] === G.id && gone && f8.join() === ['', s2, OTHER_STORY].join() && l8 === `Following ${t2} on this page (Guide has left the room)`, JSON.stringify({ mid, f8, l8 }));
  } finally {
    G.close();
    await D.context().close();
  }
}
const setRoom = v => { ROOM = v; };   // (a round that moves the room's frame for a while: ROOM is read live everywhere)
export { FLOOR, LOCAL, ROOM, SHARED, TIP, alignedAll, apply, awaySpot, frameFor, frames, framesUntil, goRoom, headAt, headView, ownPose, personFollow, pointAt, rigAt, rigOf, ringAt, rot, setRoom, sleepWake, spaceBack, standbySteps, unapply, unit, walk, xrInstall };
