// ================================================================ HOST.home ==
// The headset's Stories screen drawn by the shell (v268; the owner, 3 December 2026: "do the shell owning the headset
// layer"; docs/stories-screen/plan-step2.md, 2). Enter VR or AR from the start page (HOST.bare) opens it with no story
// loaded, 'bare': its own scene, camera, frame (the rig), stars, two rays and the cards of the set on show (the pasted
// xrLandingCards, drawn by the pasted drawLandCard), all in the renderer's reference space and drawn by its own frame loop
// (marked shell: HOST.loading.wrap gives it the shell's frame wrappers, never a story's chime or fade). A card pressed starts
// its story (HOST.go); HOST.run hands the session over (leave: the place and the controllers, as a story change hands them)
// and the story opens in it at the same place, as from the landing before. The session ended here: HOST.bare.leave (exit).
// The shared room's menu hangs in its scene (shared.js, HOST.stage()); shared.js's ray and press reach the cards
// (HOST.home.ray, press), the release acts here (release). Nothing of it is in any state(), room key or log key (no FORMAT).
// Slice 1 is bare only: a running story's Stories button still shows that story's own pasted cards.
Object.assign(H, {
  mode: 'off', s: null, scene: null, cam: null, rig: null, stars: null, bg: null, rc: null, hits: [], vis: [], rays: [],
  gFor: null, gpair: 0, src: [null, null], hov: [null, null], hvo: [null, null], res: [null, null], pt: [null, null],
  armed: [null, null], wantPress: [false, false], asked: [false, false], keyK: [-2, -2], keyId: ['', ''],
  needRecenter: false, placed: false, show: false, msg: '', msgAt: 0, hiddenAt: 0, frames: 0, listeners: 0, fov: false,
  ref: null, onVis: null, onEnd: null, onReset: null,
});
const FRESH = 250;   // (ms: a hover older than this is gone; a press and its release must find the same card's region)
const AWAY_MS = 3000;   // (the headset off for longer: a new wearer, placed in front again; as XR_AWAY_MS)
const quietly = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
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
function drawHead(ctx, P) {
  drawLandHead(ctx, P);
  if (!H.msg) return;
  // (a line in place of the hint: why a card did not open, or what toBare was asked for)
  ctx.clearRect(40, 120, P.w - 80, 92);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)'; ctx.fillRect(40, 120, P.w - 80, 92);
  textBlock(ctx, H.msg, 48, 128, P.w - 96, 27, 38, VC.amber, 700, 2);
}
function freeCards() {
  for (const P of XR.land) {
    if (P.mesh.parent) P.mesh.parent.remove(P.mesh);
    P.tex.dispose(); P.mesh.geometry.dispose(); P.mesh.material.dispose();
    P.cv.width = P.cv.height = 0;   // (the canvas's memory too: slice 1 builds them again at the next bare entry)
  }
  XR.land = []; XR.panels = []; XR.panelMeshes = []; XR.landRev = -1; XR.landN = 0;
  if (XR.landGroup && XR.landGroup.parent) XR.landGroup.parent.remove(XR.landGroup);
  XR.landGroup = null;
}
function buildCards() {
  freeCards();
  quietly(() => {
    XR.landGroup = new THREE.Group();
    H.rig.add(XR.landGroup);
    const head = makePanel(1400, 236, 1.02, drawHead, () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle() + H.msg);
    head.mesh.position.set(0, XR_LAND.head, -1.22);
    XR.landGroup.add(head.mesh); XR.land.push(head); XR.panels.push(head);
    xrLandingCards();
  });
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
      g.addEventListener('disconnected', () => { H.src[i] = null; H.armed[i] = H.hov[i] = null; H.wantPress[i] = false; });
      g.addEventListener('selectstart', () => { if (H.mode === 'bare') H.wantPress[i] = true; });
      g.addEventListener('selectend', () => {
        if (H.mode !== 'bare') return;
        if (H.wantPress[i]) { H.wantPress[i] = false; collabPress(i); }
        queueMicrotask(() => release(i));
      });
    }
  });
}
function listenSession(s) {
  H.onVis = () => {
    const v = s.visibilityState;
    if (v === 'hidden') { if (!H.hiddenAt) H.hiddenAt = performance.now(); }
    else if (v === 'visible' && H.hiddenAt) {
      const away = performance.now() - H.hiddenAt;
      H.hiddenAt = 0;
      if (away > AWAY_MS && !HOST.anchor.held()) H.needRecenter = true;   // (a new wearer: in front of them; an anchored place stays)
    }
  };
  H.onEnd = () => setTimeout(() => { if (HOST.bare && typeof HOST.bare.leave === 'function') HOST.bare.leave(); }, 0);
  H.onReset = () => { H.needRecenter = true; };
  quietly(() => {
    s.addEventListener('visibilitychange', H.onVis);
    s.addEventListener('end', H.onEnd);
    H.listeners = 2;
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
  // in a shared room away from every station nothing of the Stories screen shows (no Stories screen in a room), but at an
  // All stories circle, whose cards it is
  const roomOnly = xrRoomOnly(), cards = xrCards();
  H.show = !roomOnly || cards;
  XR_HERE = ''; XR.inStory = false;
  H.rig.updateMatrixWorld(true);
  // the rays: from three.js's controller groups (their matrix, as xrPoint), the sources from their connected events (never
  // session.inputSources here: a headset on a desk has none, the bench's pretend hand is announced only to the groups).
  // HOST.collab.ray asks the menu, the Update question and (shared.js) the cards; its answer is the dot
  for (let i = 0; i < 2; i++) {
    const g = r.xr.getController(i), s = H.src[i], R = H.rays[i];
    H.asked[i] = false;
    if (!(s && g.visible && s.targetRayMode !== 'screen')) { R.line.visible = R.tip.visible = R.dot.visible = false; H.hov[i] = null; continue; }
    H.o.setFromMatrixPosition(g.matrix);
    H.d.set(0, 0, -1).transformDirection(g.matrix);
    let sh = null;
    try { sh = HOST.collab && typeof HOST.collab.ray === 'function' ? HOST.collab.ray(i, H.o, H.d, Infinity) : null; } catch (e) { sh = null; }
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
  // the cards: built again when the list changes (a release's new story, the other set of cards), lit where a ray is,
  // drawn when what they show changes, two first draws a frame at most (panelTick)
  if (XR.landRev !== HOST.listRev) quietly(xrLandingCards);
  XR.landN = 0;
  for (const P of XR.land) {
    let hv = null;
    for (let i = 0; i < 2; i++) { const h = H.hov[i]; if (h && h.P === P && h.r && fresh(h)) hv = h.r.id; }
    P.hover = hv; P.want = H.show;
    panelTick(P, now);
    P.mesh.visible = H.show && (!P.cap || P.nd > 0);
  }
  H.stars.visible = XR.clear;
  if (H.msg && now - H.msgAt > 12000) H.msg = '';
  H.frames++;
  r.render(H.scene, H.cam);
}

// ---- the members (HOST.home; 2.1 of the plan)
function enterBare(s, why) {
  const r = HOST.renderer;
  if (!s || s !== HOST.session || HOST.cur || HOST.curKey || H.mode === 'bare' || !r) return false;
  if (HOST.collab && HOST.collab.joined) return false;   // (a room joined while the session was asked for: slice 1 has no home in a room)
  make();
  listenControllers(r);
  H.s = s;
  for (let i = 0; i < 2; i++) H.src[i] = (HOST.inputs && HOST.inputs[i]) || srcAt(s, i) || null;
  clearHands();
  // VR clears to the scene's colour with stars; AR (or a see-through blend) clears transparent, the room behind
  XR.clear = !(s.environmentBlendMode && s.environmentBlendMode !== 'opaque') && HOST.mode !== 'immersive-ar';
  let bg = '';
  try { bg = getComputedStyle(document.documentElement).getPropertyValue('--scene').trim(); } catch (e) { /* no style */ }
  if (XR.clear) r.setClearColor(new THREE.Color(bg || '#040912'), 1); else r.setClearColor(0x000000, 0);
  if (document.fonts && !XR.fontOK) {
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { XR.fontOK = 1; }).catch(() => {});
  }
  HOST.landingVR = false;
  XR.inStory = false; XR_HERE = '';
  buildCards();
  // the place: where the story before had its frame (toBare), else in front of you at the first frame
  const p = HOST.xrPose, ok = v => !!(v && ['x', 'y', 'z'].every(k => Number.isFinite(v[k])));
  if (p && ok(p.rp) && p.rq && Number.isFinite(p.rq.w)) {
    H.rig.position.set(p.rp.x, p.rp.y, p.rp.z); H.rig.quaternion.set(p.rq.x, p.rq.y, p.rq.z, p.rq.w);
    H.placed = true; H.needRecenter = false;
  } else { H.rig.position.set(0, 0, 0); H.rig.quaternion.identity(); H.placed = false; H.needRecenter = true; }
  H.fov = false; H.msg = ''; H.frames = 0; H.show = false;
  listenSession(s);
  H.mode = 'bare';
  r.setAnimationLoop(loop);
  HOST.setUrl(true);
  if (why) say(why);
  return true;
}
// the hand-over (HOST.run, before its teardown: 2.5 of the plan): the place and the controllers for the story, as a story
// change hands them (HOST.xrPose, HOST.inputs), then nothing of the home left in the session
function leave() {
  if (H.mode !== 'bare') return false;
  HOST.xrPose = xrPose();
  HOST.inputs = [H.src[0] || null, H.src[1] || null];
  HOST.landingVR = false;   // (else the story's xrEnterScene opens on its own cards)
  done();
  return true;
}
// the session ended on the home (HOST.bare.leave): no place written
function exit() {
  if (H.mode !== 'bare') return false;
  done();
  H.src[0] = H.src[1] = null;
  return true;
}
function done() {
  unlisten();
  try { if (HOST.collab && typeof HOST.collab.detach === 'function') HOST.collab.detach(); } catch (e) { /* no overlay */ }
  try { if (HOST.ships && typeof HOST.ships.detach === 'function') HOST.ships.detach(); } catch (e) { /* no ships */ }
  hideRays(); freeCards(); clearHands();
  H.mode = 'off'; H.s = null; H.msg = ''; H.show = false;
}
// (tests and the bench, D13) the story on show put away and the home opened in the same session, where the story's frame
// stood; refused in a joined room, while a story loads, with no session
function toBare(why) {
  const s = HOST.session;
  if (!s || H.mode === 'bare' || HOST.busy || (HOST.collab && HOST.collab.joined) || !HOST.renderer) return false;
  if (HOST.cur) HOST.teardown();
  HOST.curKey = '';
  if (document.getElementById('picker').hidden && HOST.openPicker) HOST.openPicker();   // (no story: the page's Stories screen, as at the start)
  return enterBare(s, why);
}
function say(text) { H.msg = String(text || ''); H.msgAt = performance.now(); }
// a ray at the cards (shared.js's ray only, after its own things): { dist, point, key } or null. The point is this hand's
// own vector (the loop knows the cards won by it); key changes as the ray moves to another card or region (its hover tick)
function ray(i, o, d) {
  i = i === 1 ? 1 : 0;
  if (H.mode !== 'bare' || !H.show || !XR.land.length || !H.rc) return null;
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
  if (H.mode !== 'bare' || !fresh(h) || !h.r || typeof h.r.fn !== 'function') return false;
  H.armed[i] = { P: h.P, id: h.r.id };
  H.msg = '';
  return true;
}
// the trigger up: the card acts if the ray is still on the region it went down on (a soft buzz and click, as a story's)
function release(i) {
  i = i === 1 ? 1 : 0;
  const a = H.armed[i], h = H.hov[i];
  H.armed[i] = null;
  if (!a || H.mode !== 'bare' || !fresh(h) || h.P !== a.P || !h.r || h.r.id !== a.id || typeof h.r.fn !== 'function') return false;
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
  return { mode: H.mode, api: 1, shown: H.mode === 'bare' && H.show, cards: XR.land.length, drawn: XR.land.filter(P => P.nd > 0).length, landN: XR.landN,
    rig: R ? [R.position.x, R.position.y, R.position.z, y] : null, src: [!!H.src[0], !!H.src[1]], armed: [!!H.armed[0], !!H.armed[1]],
    msg: H.msg, listeners: H.listeners, gpair: H.gpair, frames: H.frames, placed: H.placed };
}

HOST.home = {
  ok: true, api: 1,
  get mode() { return H.mode; },
  get scene() { return H.scene; },
  enterBare, leave, exit, toBare, say, ray, press, release, recenter, xrPose, state,
  shown: () => H.mode === 'bare' && H.show,
  hovered: i => fresh(H.hov[i === 1 ? 1 : 0]),
  parts: () => ({ scene: H.scene, cam: H.cam, rig: H.rig, land: XR.land }),
};
