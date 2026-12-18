// ================================================================ HOST.home ==
// The headset's Stories screen drawn by the shell (v268; the owner, 3 December 2026: "do the shell owning the headset
// layer"; docs/stories-screen/plan-step2.md, 2). Enter VR or AR from the start page (HOST.bare) opens it with no story
// loaded, 'bare': its own scene, camera, frame (the rig), stars, two rays and the cards of the set on show (the pasted
// xrLandingCards, drawn by the pasted drawLandCard), all in the renderer's reference space and drawn by its own frame loop
// (marked shell: HOST.loading.wrap gives it the shell's frame wrappers, never a story's chime or fade). A card pressed starts
// its story (HOST.go); HOST.run hands the session over (leave: the place and the controllers, as a story change hands them)
// and the story opens in it at the same place, as from the landing before. The session ended here: HOST.bare.leave (exit).
// (v294, R2) In a joined shared room too: the cards hide away from every station (loop: xrRoomOnly) and show at an All
// stories circle; walking into a circle loads its story through the room (shared.js goTo, HOST.go), handed over as a card's.
// The shared room's menu hangs in its scene (shared.js, HOST.stage()); shared.js's ray and press reach the cards
// (HOST.home.ray, press), the release acts here (release). Nothing of it is in any state(), room key or log key (no FORMAT).
// (v270, slice 2: docs/stories-screen/plan-slice2.md, 4.0 and S1) 'hosted': a story's Stories button shows these same cards
// in that story's frame. The story calls hosted(hook) as the last line of its xrBegin, each frame of a session (its rays
// have asked HOST.collab.ray, and through it ray() here, by then); the cards hang on the story's rig (hook.rig()), are lit
// where its rays point (hook.hover(i): the point homeRay returned) and drawn by its render. The story's own trigger presses
// (xrPress, HOST.collab.press, press() here); the release is this file's selectend listener's (release(), the only call
// that fires a card). The cards are kept for the session (D12), taken off a story's
// rig before it is disposed (detach(), HOST.teardown) and freed at the session's end. A story of an older release never
// calls hosted(): the home stays 'off' with it and draws its own cards. (v271) While the screen is closed the cards are
// drawn and sent to the graphics chip in the background, one step every few frames (warmTick; H.warm false: not), so the first
// opening in a session that began inside a story, or after the other set of cards was on show, is as quick as the next.
Object.assign(H, {
  mode: 'off', s: null, scene: null, cam: null, rig: null, stars: null, rc: null, hits: [], vis: [], rays: [],
  gFor: null, gpair: 0, src: [null, null], hov: [null, null], hvo: [null, null], res: [null, null], pt: [null, null],
  armed: [null, null], wantPress: [false, false], asked: [false, false], keyK: [-2, -2], keyId: ['', ''],
  needRecenter: false, placed: false, show: false, msg: '', msgAt: 0, hiddenAt: 0, frames: 0, listeners: 0, fov: false,
  ref: null, onVis: null, onEnd: null, onReset: null,
  back: null, keptFor: null, onKeptEnd: null, hostedN: 0, wasShow: false,   // (v270: hosted mode)
  warm: true, wCur: null, wAt: 0, wLast: 0, wMin: 0, wGap: 0, wUp: null, wK: 0, wSweep: 0, wDraws: 0, wUploads: 0,   // (v271: warm)
  wWhy: '', sel: [false, false],   // (v271: why the last due step waited, a pinch or grip held)
  wHeld: [0, 0], wHold: null,   // (v272: when each hand's unbroken hold was first seen, 0 none; the hold limit's test and bench value, null WARM.hold)
  wPrime: null, wPrimes: 0,   // (v273: the card drawn unseen this frame, put back at the next; how many so far)
  empty: false,   // (the bench's idle page, tools/bench/SPEC.md 48: bare with nothing of the Stories screen drawn, the stars neither)
  own: [false, false], unEmpty: false,   // (SPEC 48: the shell's own thing under each ray last frame; the cards back after a press at one)
});
const FRESH = 250;   // (ms: a hover older than this is gone; a press and its release must find the same card's region)
const AWAY_MS = 3000;   // (the headset off for longer: a new wearer, placed in front again; as XR_AWAY_MS)
// (v271) the cards drawn and sent to the graphics chip in the background while a story plays in a session and its Stories
// screen is closed, so its first opening has nothing left to do (warmStep). Measured on the Quest 3 (4 December 2026, a
// bench script on v270, a fresh page whose session began in airports, one sample each): a card's first draw on its canvas
// 1.1 to 1.3 ms, mostly on time (2 of 8 lone draws had a frame of 17 to 19 ms, near the quiet frames' noise); its upload
// alone 0.1 to 0.2 ms in the frame, on time; both in one frame 2.7 to 4.5 ms and a missed frame each (13.6 to 22.3 ms); a
// step every frame missed 2 frames in 8 (a gap of 6 frames not measured yet). So one step (a draw, or an upload) in a
// frame, the upload at least gap frames after its draw, each step in a frame that follows an on-time one, never while the
// story still builds or primes its own sets; wait ms after a story's first frame in the session; sweep ms between two
// looks at a drawn card whose signature may have changed (what it shows, hidden); (v272) hold ms: a trigger, grip or pinch
// held on a hand holds the warming back for at most this long of one unbroken hold, then no longer counts (handsBusy)
const WARM = { wait: 1500, gap: 6, slow: 1.5, sweep: 120, font: 5000, hold: 5000 };
// (v274) a lit card is sent whole, as in v272, unless a bench job sets the switch 'home.bands' (v273's way: only its outline's
// bands, P.hb). On the Quest 3 (4 December 2026, v273 as deployed, one session, arms in turn: docs/headset-runs-2026-12-03.md,
// part 10) the bands' sends were followed by a late frame (16 to 25 ms) and the whole sends were not. Read each frame, so it
// reaches cards already made; a Map lookup, nothing allocated; off on every page that is not a bench job's
const bands = () => !!(HOST.bench && typeof HOST.bench.ab === 'function' && HOST.bench.ab('home.bands', false));
const quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
// (v289) the pasted vfont part forgets its text widths when a font loads (document.fonts' loadingdone): that listener was
// added as home.js ran, before any story, so no story's teardown records it; this second one, a function of its own added
// with HOST.quiet, holds even if it ever were, for the home lives as long as the shell
if (document.fonts && document.fonts.addEventListener) quietly(() => document.fonts.addEventListener('loadingdone', () => TXW.clear()));
// a hover still current: under FRESH ms old, or from this frame or the one before (a slow frame rate, a headless test)
const fresh = h => !!(h && (performance.now() - h.at < FRESH || h.fr >= H.frames - 1));

// ---- made once (a scene of its own, never a story's), with HOST.quiet set
function make() {
  if (H.scene) return;
  quietly(() => {
    H.scene = new THREE.Scene();
    H.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 300);
    H.rig = new THREE.Group();
    H.scene.add(H.rig);
    // the stars, as a story's (1800 at 150 m, the headset's size: xrStars), with a seed of the home's own; only in VR
    let seed = 268;
    const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
    for (let i = 0; i < 1800; i++) {
      const z = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(rnd(), 3);
      sp.set([150 * r * Math.cos(t), 150 * z, 150 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    H.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true }));
    H.scene.add(H.stars);
    H.rc = new THREE.Raycaster();
    H.head = new THREE.Vector3(); H.headQ = new THREE.Quaternion(); H.o = new THREE.Vector3(); H.d = new THREE.Vector3();
    H.fwd = new THREE.Vector3(0, 0, -1); H.up = new THREE.Vector3(0, 1, 0); H.eul = new THREE.Euler();
    // a ray per hand, as a story's (E5 xrController): the line, a small tip at the hand and the dot where it meets something.
    // In the home's scene, never on three.js's controller groups (HOST.teardown clears those)
    for (let i = 0; i < 2; i++) {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]),
        new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }));
      line.renderOrder = 60;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
      const dot = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
      dot.renderOrder = 61;
      line.visible = tip.visible = dot.visible = false;
      H.scene.add(line, tip, dot);
      H.rays.push({ line, tip, dot });
      H.pt[i] = new THREE.Vector3();
      H.hvo[i] = { P: null, r: null, at: 0, fr: 0, point: H.pt[i] };
      H.res[i] = { dist: 0, point: H.pt[i], key: '' };
    }
  });
  loop.shell = true;   // (HOST.loading.wrap: the shell's frame wrappers, no chime, no fade, HOST.loading.built() stays false)
}

// ---- the cards: the header (the home's own, with its say line) and one card per story of the set on show (pasted)
// (plan row AC) every story switched off at this shared room's circles (HOST.menu.none: no card at all): a line saying so
const noneHere = () => !!(HOST.menu && HOST.menu.none && HOST.menu.none());
function drawHead(ctx, P) {
  drawLandHead(ctx, P);
  const none = !H.msg && noneHere(), msg = H.msg || (none ? 'The host has switched every story off in this room for now.' : '');
  if (!msg) return;
  // (a line in place of the hint: why a card did not open, or what toBare was asked for, or that no story is here (AC);
  // hosted, left of Back to the story, which stays seen where it can be pressed: v270 review)
  const w = P.w - 80 - (P.regions.some(r => r.id === 'back') ? 346 : 0);
  ctx.clearRect(40, 120, w, 92);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fillRect(40, 120, w, 92);
  textBlock(ctx, msg, 48, 128, w - 16, 27, 38, none ? VC.ink : VC.amber, 700, 2);
}
// the cards off whatever holds them (a story's rig, the home's own) and hidden, kept for the next opening (v270)
function hideCards() {
  unprime();
  const g = XR.landGroup;
  if (g && g.parent) g.parent.remove(g);
  for (const P of XR.land) { P.want = false; P.mesh.visible = false; }   // (v274: its light kept as drawn, so warming finds nothing to draw again; hosted reads the rays again after the opening's frame)
}
// (v273) the card warmTick drew unseen in the last frame, as it was again (warmTick's prime step)
function unprime() { const P = H.wPrime; if (!P) return; H.wPrime = null; P.mesh.material.opacity = 1; P.mesh.frustumCulled = true; }
function freeCards() {
  unprime(); dropKept();
  for (const P of XR.land) {
    if (P.mesh.parent) P.mesh.parent.remove(P.mesh);
    P.tex.dispose(); P.mesh.geometry.dispose(); P.mesh.material.dispose();
    P.cv.width = P.cv.height = 0;   // (the canvas's memory too: built again at the next opening)
  }
  XR.land = []; XR.panels = []; XR.panelMeshes = []; XR.landRev = -1; XR.landN = 0;
  if (XR.landGroup && XR.landGroup.parent) XR.landGroup.parent.remove(XR.landGroup);
  XR.landGroup = null;
}
// built once for a session (v270: kept by leave, toBare and a change of story, D12): kept cards of the list as it is are
// only hung on the home's rig again (a story added meanwhile: its card joins, xrLandingCards)
function buildCards() {
  if (XR.land.length && XR.landGroup) {
    quietly(() => { if (XR.landGroup.parent !== H.rig) H.rig.add(XR.landGroup); if (XR.landRev !== HOST.listRev) xrLandingCards(); });
    return false;
  }
  freeCards();
  quietly(() => {
    XR.landGroup = new THREE.Group();
    H.rig.add(XR.landGroup);
    const head = makePanel(1400, 236, 1.02, drawHead, () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle() + H.msg + (noneHere() ? 'n' : ''));
    head.mesh.position.set(0, XR_LAND.head, -1.22);
    XR.landGroup.add(head.mesh); XR.land.push(head); XR.panels.push(head);
    xrLandingCards();
  });
  return true;
}
// (v270) cards kept by leave() for a story of this session: freed at its end if no story took them (one of an older release
// never calls hosted), or at the next opening's own free
function keepFor(s) {
  dropKept();
  if (!s || !s.addEventListener) return;
  H.keptFor = s;
  H.onKeptEnd = () => { const was = H.keptFor; dropKept(); if (was === s && H.mode === 'off' && H.s === null) freeCards(); };
  quietly(() => s.addEventListener('end', H.onKeptEnd));
}
function dropKept() {
  if (H.keptFor && H.onKeptEnd) try { H.keptFor.removeEventListener('end', H.onKeptEnd); } catch (e) { /* the session went */ }
  H.keptFor = null; H.onKeptEnd = null;
}

// ---- listeners (all under HOST.quiet; with no story HOST_REC records nothing, so each is removed by hand)
const srcAt = (s, i) => { try { return (s.inputSources && s.inputSources[i]) || null; } catch (e) { return null; } };
const collabPress = i => { try { if (HOST.collab && typeof HOST.collab.press === 'function') HOST.collab.press(i); } catch (e) { console.warn('The press was not taken:', e); } };
// three.js's two controller groups, once per renderer: where the hands' sources come from (connected, also the bench's
// pretend one), and the trigger (pressed on the next frame, once the ray has its fresh pose; released after the
// selectend listeners, in a microtask)
function listenControllers(r) {
  if (H.gFor === r) return;
  H.gFor = r; H.gpair++;
  quietly(() => {
    for (let i = 0; i < 2; i++) {
      const g = r.xr.getController(i);
      g.addEventListener('connected', e => { H.src[i] = (e && e.data) || null; });
      g.addEventListener('disconnected', () => { H.src[i] = null; H.armed[i] = H.hov[i] = null; H.wantPress[i] = false; H.sel[i] = false; });
      // (v270, hosted: the story's own selectstart and xrPress press, and its selectend presses first when the press is still
      // to come; the release here, a microtask after every selectend listener, is the only call that fires a card, D3)
      // (an emptied home, SPEC 48: a wearer's trigger brings the Stories screen back, the press taking no card; a trigger at the
      // shell's own thing (the menu, a calibration's mark: no card is drawn to be under it) is pressed as ever, the cards back
      // after it: 18 December 2026, the bench's calibration by hand on emptied pages lost its first press and took no spot B)
      g.addEventListener('selectstart', () => { H.sel[i] = true; if (H.mode === 'bare' && H.empty) { if (!H.own[i]) { H.empty = false; return; } H.unEmpty = true; } if (H.mode === 'bare') H.wantPress[i] = true; });
      g.addEventListener('selectend', () => {
        H.sel[i] = false;
        if (H.mode !== 'bare' && H.mode !== 'hosted') return;
        if (H.mode === 'bare' && H.wantPress[i]) { H.wantPress[i] = false; collabPress(i); }
        queueMicrotask(() => release(i));
      });
      // (v271) a pinch or a grip held, also a hand's (no gamepad): warming waits (handsBusy)
      g.addEventListener('squeezestart', () => { H.sel[i] = true; });
      g.addEventListener('squeezeend', () => { H.sel[i] = false; });
    }
  });
}
// the session's own listeners: bare, the end hands back to the start page (HOST.bare.leave) and a reset recentres; hosted
// (v270), the end frees the cards (the story ends the rest itself, xrEnded) and the story recentres itself
function listenSession(s, hosted) {
  H.onVis = () => {
    const v = s.visibilityState;
    if (v === 'hidden') { if (!H.hiddenAt) H.hiddenAt = performance.now(); }
    else if (v === 'visible' && H.hiddenAt) {
      const away = performance.now() - H.hiddenAt;
      H.hiddenAt = 0;
      if (away > AWAY_MS && !HOST.anchor.held()) H.needRecenter = true;   // (a new wearer: in front of them; an anchored place stays)
    }
  };
  H.onEnd = hosted ? () => { if (H.s === s) ended(); } : () => setTimeout(() => { if (HOST.bare && typeof HOST.bare.leave === 'function') HOST.bare.leave(); }, 0);
  H.onReset = () => { H.needRecenter = true; };
  quietly(() => {
    s.addEventListener('visibilitychange', H.onVis);
    s.addEventListener('end', H.onEnd);
    H.listeners = 2;
    if (hosted) return;
    const ref = HOST.renderer.xr.getReferenceSpace();
    if (ref && ref.addEventListener) { ref.addEventListener('reset', H.onReset); H.ref = ref; H.listeners++; }
  });
}
function unlisten() {
  const s = H.s;
  if (s && H.onVis) { s.removeEventListener('visibilitychange', H.onVis); s.removeEventListener('end', H.onEnd); }
  if (H.ref && H.onReset && H.ref.removeEventListener) H.ref.removeEventListener('reset', H.onReset);
  H.ref = null; H.onVis = H.onEnd = H.onReset = null; H.listeners = 0; H.hiddenAt = 0;
}
function hideRays() { for (const R of H.rays) R.line.visible = R.tip.visible = R.dot.visible = false; }
function clearHands() { for (let i = 0; i < 2; i++) { H.hov[i] = H.armed[i] = null; H.wantPress[i] = false; H.asked[i] = false; } }

// ---- the place: in front of your head (as xrRecenter), or where the anchor holds it (HOST.anchor.frame)
function recenterNow() {
  const yaw = H.eul.setFromQuaternion(H.headQ, 'YXZ').y;
  H.rig.position.copy(H.head);
  H.rig.quaternion.setFromAxisAngle(H.up, yaw);
  H.placed = true;
}
// the arrangement a story's xrPose gives (2.1 of the plan), every vector a THREE object: HOST.anchor.create's fallback
// with no story (it calls toArray on off and pp) and the hand-over (xrAdopt copies off into a Vector3); null before the
// rig is placed. Anchored: the scene and the panel where the saved place has them; else a story's defaults
function xrPose() {
  if (!H.placed || !H.rig) return null;
  let A = null;
  try { A = HOST.anchor && HOST.anchor.saved ? HOST.anchor.saved() : null; } catch (e) { A = null; }
  const v3 = (a, x, y, z) => { const v = new THREE.Vector3(x, y, z); if (a && a.isVector3) v.copy(a); else if (Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every(Number.isFinite)) v.fromArray(a); return v; };
  const q4 = a => (a && a.isQuaternion ? a.clone() : Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && a.some(x => x) ? new THREE.Quaternion().fromArray(a).normalize() : null);
  const yawQ = y => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y);
  const P = { rp: H.rig.position.clone(), rq: H.rig.quaternion.clone(), s: 1, held: '' };
  if (A) {
    P.off = v3(A.off, 0, 0, 0); P.s = +A.s || 1; P.pp = v3(A.pp, -0.56, 0.04, -0.86); P.pr = +A.pr || 0;
    P.rot = q4(A.q) || new THREE.Quaternion(); P.pq = q4(A.pq) || yawQ(P.pr);
  } else {
    P.off = new THREE.Vector3(0, 0, 0); P.pp = new THREE.Vector3(-0.56, 0.04, -0.86); P.pr = Math.atan2(0.56, 0.86);
    P.rot = new THREE.Quaternion(); P.pq = yawQ(P.pr);
  }
  return P;
}

// ---- the frame (HOST.renderer's animation loop while bare; 2.2 of the plan)
function loop(t, f) {
  if (!f || H.mode !== 'bare' || HOST.session !== H.s) return;
  const r = HOST.renderer, now = performance.now();
  let ref = null, vp = null;
  try { ref = r.xr.getReferenceSpace(); vp = ref ? f.getViewerPose(ref) : null; } catch (e) { vp = null; }
  if (vp) {
    const p = vp.transform.position, q = vp.transform.orientation;
    H.head.set(p.x, p.y, p.z); H.headQ.set(q.x, q.y, q.z, q.w);
    if (H.needRecenter) { if (!HOST.anchor.held()) recenterNow(); H.needRecenter = false; }   // (an anchored place stays put)
    let A = null;
    try { A = HOST.anchor.frame(f, ref); } catch (e) { A = null; }
    if (A) { H.rig.position.fromArray(A.p); H.rig.quaternion.setFromAxisAngle(H.up, A.yaw); H.placed = true; }
  }
  if (!H.fov) {   // (this session's fixed foveation, as a story's first xrBegin sets it; HOST.xr.layerStep after the frame)
    const bl = H.s.renderState && H.s.renderState.baseLayer;
    if (bl) { H.fov = true; try { if ('fixedFoveation' in bl) bl.fixedFoveation = 0.5; } catch (e) { /* not supported */ } }
  }
  // in a shared room away from every station nothing of the Stories screen shows (the room has circles, not cards), but at
  // an All stories circle, whose cards it is
  const roomOnly = xrRoomOnly(), cards = xrCards();
  H.show = (!roomOnly || cards) && !H.empty;
  XR_HERE = ''; XR.inStory = false;
  H.rig.updateMatrixWorld(true);
  // the rays: from three.js's controller groups (their matrix, as xrPoint), the sources from their connected events (never
  // session.inputSources here: a headset on a desk has none, the bench's pretend hand is announced only to the groups).
  // HOST.collab.ray asks the menu, the Update question and (shared.js) the cards; its answer is the dot
  for (let i = 0; i < 2; i++) {
    const g = r.xr.getController(i), s = H.src[i], R = H.rays[i];
    H.asked[i] = false;
    if (!(s && g.visible && s.targetRayMode !== 'screen')) { R.line.visible = R.tip.visible = R.dot.visible = false; H.hov[i] = null; H.own[i] = false; continue; }
    H.o.setFromMatrixPosition(g.matrix);
    H.d.set(0, 0, -1).transformDirection(g.matrix);
    let sh = null;
    try { sh = HOST.collab && typeof HOST.collab.ray === 'function' ? HOST.collab.ray(i, H.o, H.d, Infinity) : null; } catch (e) { sh = null; }
    H.own[i] = !!sh && !H.show;   // (no card drawn: what answered is the shell's own)
    if (!(sh && H.asked[i] && sh.point === H.pt[i])) H.hov[i] = null;   // (the menu, or the Update question, in front: not a card)
    const dist = sh && Number.isFinite(sh.dist) ? sh.dist : 2.5;
    R.line.position.copy(H.o); R.line.quaternion.setFromUnitVectors(H.fwd, H.d); R.line.scale.set(1, 1, Math.max(0.001, dist));
    R.tip.position.copy(H.o);
    R.line.visible = R.tip.visible = true;
    if (sh && sh.point) {
      R.dot.position.copy(sh.point); R.dot.lookAt(H.head);
      R.dot.scale.setScalar(0.005 * Math.max(0.3, R.dot.position.distanceTo(H.head)));
      R.dot.visible = true;
    } else R.dot.visible = false;
    if (H.wantPress[i]) { H.wantPress[i] = false; collabPress(i); }
  }
  if (H.unEmpty && !H.wantPress[0] && !H.wantPress[1]) { H.unEmpty = false; H.empty = false; }   // (the press made: the cards back)
  // the cards: built again when the list changes (a release's new story, the other set of cards), lit where a ray is,
  // drawn when what they show changes, two first draws a frame at most (panelTick)
  if (XR.landRev !== HOST.listRev) quietly(xrLandingCards);
  XR.landN = 0;
  const hb = bands() ? XR_LAND.hb : null;   // (v274: whole, or the bench's bands)
  for (let j = 0; j < XR.land.length; j++) {   // (indexed: for...of made garbage a frame, M5)
    const P = XR.land[j];
    let hv = null;
    for (let i = 0; i < 2; i++) { const h = H.hov[i]; if (h && h.P === P && h.r && fresh(h)) hv = h.r.id; }
    P.hover = hv; P.want = H.show;
    if (P.cap) P.hb = hb;
    panelTick(P, now);
    P.mesh.visible = H.show && (!P.cap || P.nd > 0);
    if (!P.onDrawn) P.mesh.onAfterRender = P.onDrawn = () => { P.wUsed = P.tex.version; };   // (v273: drawn by the renderer as it is now; one out of view is not drawn, nor marked)
  }
  H.stars.visible = XR.clear && !H.empty;
  if (H.msg && now - H.msgAt > 12000) H.msg = '';
  H.frames++;
  r.render(H.scene, H.cam);
}

// ---- the members (HOST.home; 2.1 of the plan)
// VR clears to the scene's colour with stars; AR (or a see-through blend) clears transparent, the room behind; and the
// cards' font (both modes)
function sessionLook(s) {
  XR.clear = !(s.environmentBlendMode && s.environmentBlendMode !== 'opaque') && HOST.mode !== 'immersive-ar';
  if (document.fonts && !XR.fontOK) {
    // (v289: the pasted text memo's widths, measured in a stand-in font until now, forgotten in the same tick)
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { TXW.clear(); XR.fontOK = 1; }).catch(() => {});
  }
}
function enterBare(s, why) {
  const r = HOST.renderer;
  if (!s || s !== HOST.session || HOST.cur || HOST.curKey || H.mode === 'bare' || !r) return false;
  make();
  listenControllers(r);
  if (H.mode === 'hosted') { unlisten(); hideCards(); }   // (v270, toBare from a story: the hosted session's listeners go, its cards stay)
  dropKept();
  H.s = s; H.back = null;
  for (let i = 0; i < 2; i++) H.src[i] = (HOST.inputs && HOST.inputs[i]) || srcAt(s, i) || null;
  clearHands();
  sessionLook(s);
  let bg = '';
  try { bg = getComputedStyle(document.documentElement).getPropertyValue('--scene').trim(); } catch (e) { /* no style */ }
  if (XR.clear) r.setClearColor(new THREE.Color(bg || '#040912'), 1); else r.setClearColor(0x000000, 0);
  HOST.landingVR = false;
  XR.inStory = false; XR_HERE = '';
  buildCards();
  // the place: where the story before had its frame (toBare), else in front of you at the first frame
  const p = HOST.xrPose, ok = v => !!(v && ['x', 'y', 'z'].every(k => Number.isFinite(v[k])));
  if (p && ok(p.rp) && p.rq && Number.isFinite(p.rq.w)) {
    H.rig.position.set(p.rp.x, p.rp.y, p.rp.z); H.rig.quaternion.set(p.rq.x, p.rq.y, p.rq.z, p.rq.w);
    H.placed = true; H.needRecenter = false;
  } else { H.rig.position.set(0, 0, 0); H.rig.quaternion.identity(); H.placed = false; H.needRecenter = true; }
  H.fov = false; H.msg = ''; H.frames = 0; H.show = false; H.empty = false; H.unEmpty = false;
  listenSession(s);
  H.mode = 'bare';
  r.setAnimationLoop(loop);
  HOST.setUrl(true, 'now');   // (v273: at once, as the session starts; later in a session the address waits for its end)
  if (why) say(why);
  return true;
}
// the hand-over (HOST.run, before its teardown: 2.5 of the plan): the place and the controllers for the story, as a story
// change hands them (HOST.xrPose, HOST.inputs), then nothing of the home left in the session
function leave() {
  if (H.mode !== 'bare') return false;
  const s = H.s;
  HOST.xrPose = xrPose();
  HOST.inputs = [H.src[0] || null, H.src[1] || null];
  HOST.landingVR = false;   // (else the story's xrEnterScene opens on its own cards)
  done(true);   // (v270: the cards kept for the story's Stories button, hosted, D12)
  if (XR.land.length) keepFor(s);
  return true;
}
// the session ended on the home (HOST.bare.leave): no place written; (v270) or, hosted, the cards freed
function exit() {
  if (H.mode === 'hosted') { ended(); return true; }
  if (H.mode !== 'bare') return false;
  done();
  H.src[0] = H.src[1] = null;
  return true;
}
function done(keep) {
  unlisten();
  try { if (HOST.collab && typeof HOST.collab.detach === 'function') HOST.collab.detach(); } catch (e) { /* no overlay */ }
  try { if (HOST.extras && typeof HOST.extras.detach === 'function') HOST.extras.detach(); } catch (e) { /* no extras */ }
  hideRays();
  if (keep) hideCards(); else freeCards();
  clearHands();
  H.mode = 'off'; H.s = null; H.msg = ''; H.show = false; H.back = null; H.empty = false; H.unEmpty = false;
}
// (v270) a hosted session's end (its end listener, or exit): the cards off the story's rig and freed, the home 'off'. The
// story ends its own things (xrEnded); the menu's overlay and the extras are the story's to hand over then, not the home's
function ended() {
  unlisten(); dropKept();
  H.wCur = null; H.wUp = null; H.sel[0] = H.sel[1] = false; H.wHeld[0] = H.wHeld[1] = 0;   // (v271: nothing of the last story or its cards held)
  hideCards(); freeCards(); clearHands();
  H.mode = 'off'; H.s = null; H.msg = ''; H.show = false; H.back = null; H.src[0] = H.src[1] = null;
}
// (v270, S1) each frame of a story in a session, the last line of its xrBegin (after its xrPoint loop): the Stories screen
// hosted in that story's frame. hook (the story's XR_HOME, docs/stories-screen/plan-slice2.md 4.0): open() whether its
// Stories screen is up, inStory() whether a story runs behind it, rig() the frame to hang the cards on, back() its way back
// (xrLandingClose), hover(i) the point its controller i's ray found (homeRay's own vector when it is on a card). Renders
// nothing (the story's frame does); allocates nothing a frame. False when it did nothing (no story, no session, bare)
function hosted(hook) {
  const s = HOST.session, r = HOST.renderer;
  if (!hook || !HOST.cur || !s || !r || H.mode === 'bare') return false;
  if (H.s !== s) {   // once a session (a story started it, or took it from the home or from a story before)
    make();
    listenControllers(r);   // (once a renderer: the release; quietly, so no story's teardown takes it)
    if (H.s) unlisten();
    dropKept();
    H.s = s;
    listenSession(s, true);
    sessionLook(s);
    for (let i = 0; i < 2; i++) H.src[i] = srcAt(s, i) || (HOST.inputs && HOST.inputs[i]) || null;
    clearHands();
    H.msg = ''; H.frames = 0; H.hostedN++; H.wasShow = false;
    H.wCur = null; H.wLast = 0; H.wMin = 0; H.wUp = null; H.wGap = 0; H.sel[0] = H.sel[1] = false; H.wHeld[0] = H.wHeld[1] = 0;   // (v271: warming starts afresh in a new session)
  }
  // the cards built at the story's first session frame, as its own xrSetup built them, never on a press (R-H7); kept ones
  // (leave, a story before) reused
  const open = !!hook.open();
  if (!XR.landGroup) buildCards();
  // (1) the cards on this story's rig, this story's card the one here
  const rig = hook.rig(), g = XR.landGroup;
  if (g && rig && g.parent !== rig) quietly(() => rig.add(g));
  H.mode = 'hosted'; XR_HERE = HOST.curKey || ''; XR.inStory = !!hook.inStory(); H.back = hook.back;
  // (2) up while the story's Stories screen is, never in a shared room away from every station but at an All stories circle
  const away = xrRoomOnly() && !xrCards();
  H.show = open && !away;
  // (3) a card lit only where the story's ray took this file's answer (its point is the home's own vector)
  for (let i = 0; i < 2; i++) if (!(H.asked[i] && hook.hover(i) === H.pt[i])) H.hov[i] = null;
  // (4) the cards: built again when the list changes, lit, drawn when what they show changes (two first draws a frame)
  if (XR.landRev !== HOST.listRev && XR.landGroup) quietly(xrLandingCards);
  XR.landN = 0;
  const now = performance.now();
  unprime();   // (v273: warmTick's unseen draw lasts one frame)
  // (v274) hb: whole, or the bench's bands. flip: the frame the screen opens in. The rays cannot reach hidden cards, so the
  // light read while the screen is closed, and in that frame, is always none: a card lit when the screen last closed was
  // drawn dark (in that frame, or by warming's look while closed) and lit again 60 ms later (the throttle), two draws and
  // two sends an opening, each followed by a late frame with the bands (part 10; sent whole, the second was on time in 4 of
  // 5, so this saves work rather than a late frame). So a hidden card keeps its light as last drawn, and in the frame the
  // screen opens in the cards stay as they are and are looked at the next frame, whatever the throttle, where the rays are
  // (a card whose look changed while hidden shows its old look one frame longer)
  const hb = bands() ? XR_LAND.hb : null, flip = H.show && !H.wasShow;
  for (let j = 0; j < XR.land.length; j++) {   // (indexed: for...of made garbage a frame, M5)
    const P = XR.land[j];
    let hv = null;
    for (let i = 0; i < 2; i++) { const h = H.hov[i]; if (h && h.P === P && h.r && fresh(h)) hv = h.r.id; }
    if (H.show && !flip) P.hover = hv;
    P.want = H.show;
    if (P.cap) P.hb = hb;
    if (flip && P.nd) P.t = 0; else panelTick(P, now);
    P.mesh.visible = H.show && (!P.cap || P.nd > 0);
    if (!P.onDrawn) P.mesh.onAfterRender = P.onDrawn = () => { P.wUsed = P.tex.version; };   // (v273: drawn by the renderer as it is now; one out of view is not drawn, nor marked)
  }
  if (H.msg && now - H.msgAt > 12000) H.msg = '';
  // (5) the next frame's rays ask afresh
  H.asked[0] = H.asked[1] = false;
  H.frames++;
  H.wasShow = H.show;
  warmTick(s, now, away);
  return true;
}
// (v271) a card's texture on the graphics chip as its canvas is now (three.js's own record of it, as panelPatch reads it)
function onGpu(P) {
  try { const pr = HOST.renderer.properties.get(P.tex); return !!(pr && pr.__webglTexture) && pr.__version === P.tex.version; } catch (e) { return false; }
}
// (v271) a trigger or grip held on either hand, a gamepad's or a pinch's (the session's select and squeeze events): a
// press or a carry may be on (the story's own; the home cannot see its carry). (v272) Only for WARM.hold ms of one
// unbroken hold on that hand, from when a due step first saw it: on the Quest 3 lying unworn (4 December 2026) a hand's
// button 0 read pressed for good (why not known), so v271 never warmed there; a longer hold is
// taken as stuck or forgotten (warming during a real carry measured about +0.3 to 0.5 ms of p95 for its 1.5 s)
function handsBusy(now) {
  const lim = H.wHold != null ? H.wHold : WARM.hold;
  let busy = false;
  for (let i = 0; i < 2; i++) {
    const g = H.src[i] && H.src[i].gamepad, b = g && g.buttons;
    if (!(H.sel[i] || (b && ((b[0] && b[0].pressed) || (b[1] && b[1].pressed))))) { H.wHeld[i] = 0; continue; }
    if (!H.wHeld[i]) H.wHeld[i] = now;
    if (now - H.wHeld[i] < lim) busy = true;
  }
  return busy;
}
// a story that is still loading (the loading card is up; its fade after is through within the wait), not handed its frame
// yet, or still building or priming its own sets between frames (the engine's GL.jobPend and PRIME.q, each 1 ms a frame in
// a headset: e2_scene.js), as the story's info.building() says (the declared hook: the shell's legacyInfo for an older
// story). Allocates nothing
function storyBusy() {
  const L = HOST.loading, c = HOST.cur;
  if (HOST.busy || !c) return 'story';
  try { if (L && typeof L.built === 'function' && !L.built()) return 'story'; } catch (e) { return 'story'; }
  try { if (c.info && c.info.building()) return 'build'; } catch (e) { /* not building */ }
  return '';
}
// (v271) each hosted frame, the Stories screen closed: at most one step of warming the cards (WARM). The first opening
// before it is through takes over as before (two first draws a frame, panelTick). Its draw is panelTick's own, as the
// opening would draw the card (P.want held up for the call), so the card shows exactly as today; nothing of it is in a
// state() or the room. Not in a shared room away from every station but an All stories circle (away: the cards cannot
// show there). The step due is found first, the rest read only then: once every card is warm a frame reads 17 cards'
// records and nothing else. H.warm false: nothing done before an opening (v270's way)
function warmTick(s, now, away) {
  const dt = H.wLast ? now - H.wLast : 0;
  H.wLast = now; H.wGap++;
  if (dt > 0.5) H.wMin = H.wMin ? Math.min(dt, H.wMin * 1.02) : dt;   // (the shortest frame of late: it creeps up 2 % a frame)
  if (HOST.cur !== H.wCur) { H.wCur = HOST.cur; H.wAt = now + WARM.wait; H.wUp = null; H.wHeld[0] = H.wHeld[1] = 0; }   // (a story's first frame here)
  if (H.show || away) H.wHeld[0] = H.wHeld[1] = 0;   // (v272: a hold's clock starts afresh after a Stories visit, away or a swap)
  if (H.warm === false || H.show || away || !XR.land.length || !XR.landGroup || now < H.wAt || H.wGap < WARM.gap) return;
  // the step due: an upload of the card drawn gap frames ago, as its canvas is now; else the first card round the arch not
  // drawn yet, or drawn and not sent; else, now and then, the next card looked at again
  let P = H.wUp, sweep = false;
  if (P && !(XR.land.includes(P) && P.nd && !onGpu(P))) P = H.wUp = null;
  if (!P) for (let i = 0; i < XR.land.length; i++) { const Q = XR.land[i]; if (!Q.wBad && (!Q.nd || !onGpu(Q) || Q.wUsed !== Q.tex.version)) { P = Q; break; } }   // (indexed: M5)
  if (!P) { if (now < H.wSweep) return; sweep = true; P = XR.land[H.wK % XR.land.length]; if (P.wBad) { H.wK++; return; } }
  const fr = s && s.frameRate > 0 ? 1000 / s.frameRate : 0, per = Math.max(H.wMin, 0.9 * fr);
  if (!(dt > 0 && dt < per * WARM.slow + 1)) { H.wWhy = 'late'; return; }   // (only after a frame that came on time)
  if (!XR.fontOK && now < H.wAt + WARM.font) { H.wWhy = 'font'; return; }   // (the cards' font first, as the opening would draw them)
  if (handsBusy(now)) { H.wWhy = 'hands'; return; }
  const sb = storyBusy();
  if (sb) { H.wWhy = sb; return; }
  H.wWhy = '';
  if (sweep) { H.wSweep = now + WARM.sweep; H.wK++; }
  if (P.nd && !onGpu(P)) { H.wUp = null; quietly(() => HOST.renderer.initTexture(P.tex)); H.wUploads++; H.wGap = 0; return; }
  // (v273) sent and never drawn by the renderer as it is now: drawn once, unseen (opacity 0, nothing written, wherever the
  // head looks), in this frame's render; hosted() puts it back at the next. On the Quest 3 a fresh page's first opening drew
  // all seventeen for the first time in one frame (the render 3.4 to 3.8 ms, the frame after 25 to 27 ms; part 9)
  if (P.nd && !sweep && P.wUsed !== P.tex.version) {
    const m = P.mesh; m.material.opacity = 0; m.frustumCulled = false; m.visible = true;
    P.wUsed = P.tex.version; H.wPrime = P; H.wPrimes++; H.wGap = 0; return;
  }
  const nd = P.nd || 0;
  P.want = true;
  // (a card whose draw throws is left out from then on, the others warmed; its signature forgotten, so the opening tries it)
  try { panelTick(P, now); } catch (e) { P.wBad = true; P.last = null; console.warn('A Stories card was not drawn:', e); } finally { P.want = false; }
  if ((P.nd || 0) !== nd) { H.wUp = P; H.wDraws++; H.wGap = 0; }
}
// (v270) the cards off rig (a story's, before it is disposed: HOST.teardown, its xrEnded) or off whatever holds them, and
// hidden; never freed (the next story's first hosted() hangs them on its rig). Not while bare: the home's own
function detach(rig) {
  const g = XR.landGroup;
  H.wCur = null; H.wUp = null;   // (v271: the story going is not held; the next one's first frames wait before warming)
  if (H.mode === 'bare' || (rig && g && g.parent !== rig)) return false;
  hideCards(); clearHands();
  H.show = false; H.back = null; H.msg = '';   // (a reason said about a card, failed, goes with the story it was said over: v270 review)
  return true;
}
// (v270, a test seam) the kept cards: the header ('head') and one a story, each with a hash of its canvas's pixels ('' not
// drawn yet) and whether it shows; parts().land holds the panels themselves
function cards() {
  const L = HOST.menu ? HOST.menu.cards() : HOST.list, same = XR.landRev === HOST.listRev;
  const hash = P => {
    if (!P.cx || !P.cv.width) return '';
    const d = P.cx.getImageData(0, 0, P.cv.width, P.cv.height).data;
    let h = 2166136261;
    for (let i = 0; i < d.length; i += 4) h = Math.imul(h ^ (d[i] | d[i + 1] << 8 | d[i + 2] << 16 | d[i + 3] << 24), 16777619) >>> 0;
    return P.cv.width + 'x' + P.cv.height + ':' + h;
  };
  return XR.land.map((P, k) => ({ key: !k ? 'head' : same && L[k - 1] ? L[k - 1].key : '', hash: hash(P), visible: !!P.mesh.visible }));
}
// (tests and the bench, D13) the story on show put away and the home opened in the same session, where the story's frame
// stood; refused in a joined room, while a story loads, with no session
function toBare(why) {
  const s = HOST.session;
  if (!s || H.mode === 'bare' || HOST.busy || (HOST.collab && HOST.collab.joined) || !HOST.renderer) return false;
  if (HOST.cur) HOST.teardown();   // (v270: which takes a hosted screen's cards off the story's rig, detach; enterBare keeps them)
  HOST.curKey = '';
  if (document.getElementById('picker').hidden && HOST.openPicker) HOST.openPicker();   // (no story: the page's Stories screen, as at the start)
  return enterBare(s, why);
}
// (the bench's idle page, tools/bench/SPEC.md 48; the owner, 18 December 2026: "in an empty space so that they do not constantly
// run hot") bare with nothing of the Stories screen drawn, nor the stars: in AR the room alone, in VR the scene's colour; the
// menu and the rays stay the shell's. Until the next story, a new bare entry, or a wearer's trigger. Only while bare
function empty(on) {
  if (H.mode !== 'bare') return false;
  H.empty = on !== false;
  return true;
}
function say(text) { H.msg = String(text || ''); H.msgAt = performance.now(); }
// a ray at the cards (shared.js's ray only, after its own things): { dist, point, key } or null. The point is this hand's
// own vector (the loop knows the cards won by it); key changes as the ray moves to another card or region (its hover tick)
function ray(i, o, d) {
  i = i === 1 ? 1 : 0;
  if ((H.mode !== 'bare' && H.mode !== 'hosted') || !H.show || !XR.land.length || !H.rc) return null;
  H.asked[i] = true;
  const vis = H.vis, hits = H.hits;
  vis.length = 0; hits.length = 0;
  for (const P of XR.land) if (P.mesh.visible) vis.push(P.mesh);
  H.rc.set(o, d); H.rc.far = 30;
  H.rc.intersectObjects(vis, false, hits);
  const h = hits[0];
  if (!h || !h.uv) { H.hov[i] = null; return null; }
  let k = 0;
  while (k < XR.land.length && XR.land[k].mesh !== h.object) k++;
  const P = XR.land[k];
  if (!P) { H.hov[i] = null; return null; }
  const rg = P.at(h.uv.x * P.w, (1 - h.uv.y) * P.h), V = H.hvo[i], id = rg ? rg.id : '';
  H.pt[i].copy(h.point);
  V.P = P; V.r = rg; V.at = performance.now(); V.fr = H.frames;
  H.hov[i] = V;
  const res = H.res[i];
  if (H.keyK[i] !== k || H.keyId[i] !== id) { H.keyK[i] = k; H.keyId[i] = id; res.key = 'h:' + k + ':' + id; }
  res.dist = h.distance;
  return res;
}
// the trigger down on a card (shared.js's press, its hover the home's): armed when the ray is on a region that acts
function press(i) {
  i = i === 1 ? 1 : 0;
  const h = H.hov[i];
  if ((H.mode !== 'bare' && H.mode !== 'hosted') || !fresh(h) || !h.r || typeof h.r.fn !== 'function') return false;
  H.armed[i] = { P: h.P, id: h.r.id };
  H.msg = '';
  return true;
}
// the trigger up: the card acts if the ray is still on the region it went down on (a soft buzz and click, as a story's)
function release(i) {
  i = i === 1 ? 1 : 0;
  const a = H.armed[i], h = H.hov[i];
  H.armed[i] = null;
  if (!a || (H.mode !== 'bare' && H.mode !== 'hosted') || !H.show || !fresh(h) || h.P !== a.P || !h.r || h.r.id !== a.id || typeof h.r.fn !== 'function') return false;
  try { const g = H.src[i] && H.src[i].gamepad, ha = g && g.hapticActuators; if (ha && ha[0] && ha[0].pulse) ha[0].pulse(0.3, 18); } catch (e) { /* no haptics */ }
  const S = HOST.sfx, n = S && S.count ? S.count() : 0, pt = h.point;
  h.r.fn();
  try { if (S && S.play && (!S.count || S.count() === n)) S.play('click', { at: [pt.x, pt.y, pt.z] }); } catch (e) { /* no sound */ }
  return true;
}
// Recenter (the menu's row in bare mode): in front of you again; anchored, Place again (as a story's xrRecenterAsk)
function recenter() {
  if (HOST.anchor && HOST.anchor.on) HOST.anchor.again();
  H.needRecenter = true;
  return true;
}
function state() {
  const R = H.rig, y = R ? H.eul.setFromQuaternion(R.quaternion, 'YXZ').y : 0;
  return { mode: H.mode, api: 2, shown: (H.mode === 'bare' || H.mode === 'hosted') && H.show, empty: H.mode === 'bare' && H.empty, cards: XR.land.length, drawn: XR.land.filter(P => P.nd > 0).length, landN: XR.landN,
    rig: R ? [R.position.x, R.position.y, R.position.z, y] : null, src: [!!H.src[0], !!H.src[1]], armed: [!!H.armed[0], !!H.armed[1]],
    msg: H.msg, listeners: H.listeners, gpair: H.gpair, frames: H.frames, placed: H.placed,
    on: XR.landGroup && XR.landGroup.parent ? (XR.landGroup.parent === H.rig ? 'home' : 'story') : '', kept: !!H.keptFor, hostedN: H.hostedN,
    // (v271) the warming: on (the switch), done (cards drawn and on the graphics chip) of the cards, its steps so far, why
    // the last step due waited ('' none: late, font, hands, story, build), cards whose draw failed
    warm: { on: H.warm !== false, done: XR.land.filter(P => P.nd > 0 && onGpu(P)).length, of: XR.land.length, draws: H.wDraws, uploads: H.wUploads,
      used: XR.land.filter(P => P.nd > 0 && P.wUsed === P.tex.version).length, primes: H.wPrimes,   // (v273: drawn by the renderer as they are, the unseen draws so far)
      why: H.wWhy, bad: XR.land.filter(P => P.wBad).length } };
}

HOST.home = {
  ok: true, api: 2,
  get mode() { return H.mode; },
  get scene() { return H.scene; },
  get warm() { return H.warm !== false; },
  set warm(v) { H.warm = v !== false; },   // (v271's switch, for the bench: false draws nothing before an opening, as v270)
  // (v272, tests and the bench) the hold limit in ms (WARM.hold); a number of 0 or more sets it (Infinity: v271's way, any
  // hold blocks), anything else puts WARM.hold back
  get warmHold() { return H.wHold != null ? H.wHold : WARM.hold; },
  set warmHold(v) { const n = typeof v === 'number' ? v : NaN; H.wHold = n >= 0 ? n : null; },
  enterBare, leave, exit, toBare, empty, say, ray, press, release, recenter, xrPose, state, hosted, detach, cards,
  shown: () => (H.mode === 'bare' || H.mode === 'hosted') && H.show,
  hovered: i => fresh(H.hov[i === 1 ? 1 : 0]),
  parts: () => ({ scene: H.scene, cam: H.cam, rig: H.rig, land: XR.land }),
};
