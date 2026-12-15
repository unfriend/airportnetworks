//#from e2_scene

//#use GL
// Which three.js the page runs (three.js stage 1, plan row TJ; three-compat.js): R187 takes r187's ways where the two copies
// differ (the add-ons' calls, the texture coordinate sets, a texture's colour space at its upload, the pixel store), r128's
// own kept exactly; LIT, what the studio's own lights are multiplied by (1 on r128, pi on r187, whose lights are physical)
const R187 = !!(THREE.COMPAT && THREE.COMPAT.rev >= 150), LIT = THREE.COMPAT ? THREE.COMPAT.LIGHT : 1;
// The frame's profile (v242; developer mode, the headset bench: STUDIO.bench.prof). Off unless asked: each section costs
// one test of PRF.on then. On, performance.now() around the frame's sections (pT starts a stretch, pA adds it to a
// section and starts the next), summed over windows of PRF.win ms, and counts (pC); prof() gives the last whole window as
// ms a frame per section and counts a frame (and in all)
const PRF = { on: false, win: 2000, t: Object.create(null), c: Object.create(null), n: 0, t0: 0, f0: 0, last: null, k: { walk: 0, comp: 0, mul: 0, still: 0, drop: 0, held: 0 }, why: Object.create(null), scene: null };
const pT = () => (PRF.on ? performance.now() : 0);
function pA(k, t) { if (!PRF.on) return 0; const n = performance.now(); PRF.t[k] = (PRF.t[k] || 0) + n - t; return n; }
function pC(k, n) { if (PRF.on) PRF.c[k] = (PRF.c[k] || 0) + (n === undefined ? 1 : n); }
function pMove(from, to, ms) { if (!PRF.on || !ms) return; PRF.t[from] = (PRF.t[from] || 0) - ms; PRF.t[to] = (PRF.t[to] || 0) + ms; }
function profSnap() {
  const n = Math.max(1, PRF.n), r = v => Math.round(v * 1000) / 1000, ms = {}, per = {}, all = {};
  let sum = 0;
  for (const k of Object.keys(PRF.t).sort((a, b) => PRF.t[b] - PRF.t[a])) { if (k !== 'frame (all)') sum += PRF.t[k]; ms[k] = r(PRF.t[k] / n); }
  if (PRF.t['frame (all)'] !== undefined) ms['other (frame minus sections)'] = r((PRF.t['frame (all)'] - sum) / n);
  const c = Object.assign({}, PRF.c, { 'items: nodes walked': PRF.k.walk, 'items: matrices composed': PRF.k.comp, 'items: world matrices made': PRF.k.mul, 'items: still nodes skipped': PRF.k.still, 'items: stale marks dropped': PRF.k.drop, 'items: still models not entered': PRF.k.held });
  for (const k of Object.keys(c).sort()) { per[k] = r(c[k] / n); all[k] = c[k]; }
  // (v244) which nodes began a remaking of world matrices under them, a frame (the 16 most), and the scene's census
  const why = {};
  for (const k of Object.keys(PRF.why).sort((a, b) => PRF.why[b] - PRF.why[a]).slice(0, 16)) why[k] = r(PRF.why[k] / n);
  return { frames: PRF.n, sec: r((performance.now() - PRF.t0) / 1000), xr: !!(GL.renderer && GL.renderer.xr.isPresenting), edit: typeof editOn === 'function' ? editOn() : null, dev: devState(), ms, per, all, why, scene: PRF.scene };
}
function profReset() { PRF.t = Object.create(null); PRF.c = Object.create(null); PRF.n = 0; PRF.k.walk = PRF.k.comp = PRF.k.mul = PRF.k.still = PRF.k.drop = PRF.k.held = 0; PRF.why = Object.create(null); PRF.scene = null; PRF.t0 = performance.now(); }
// (v244) the scene's census, once a window, right after a render (the profile on): its nodes by kind, shown (it and all
// above it visible) or hidden; what the render's list held (after culling: opaque, transparent); three.js's programs,
// textures and geometries; the shown meshes' materials by type (the lit and shader ones carry the most uniforms)
function profCensus() {
  if (!PRF.on || PRF.scene) return;
  const kinds = {}, mats = {}, seen = new Set();
  const kindOf = o => (o.isInstancedMesh ? 'InstancedMesh' : o.isSkinnedMesh ? 'SkinnedMesh' : o.isMesh ? 'Mesh' : o.isLineSegments ? 'LineSegments' : o.isLine ? 'Line' : o.isPoints ? 'Points' : o.isSprite ? 'Sprite' : o.isLight ? 'Light' : o.isBone ? 'Bone' : o.isCamera ? 'Camera' : o.isGroup ? 'Group' : 'Object3D');
  const walk = (o, shown) => {
    shown = shown && o.visible;
    const k = kindOf(o), e = kinds[k] || (kinds[k] = { shown: 0, hidden: 0 });
    e[shown ? 'shown' : 'hidden']++;
    if (shown && o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !seen.has(m)) { seen.add(m); mats[m.type] = (mats[m.type] || 0) + 1; }
    for (const c of o.children) walk(c, shown);
  };
  walk(GL.scene, true);
  const R = GL.renderer, out = { nodes: kinds, materials: mats };
  try { const L = R.renderLists.get(GL.scene, 0); out.list = { opaque: L.opaque.length, transparent: L.transparent.length }; } catch (e) { out.list = null; }
  try { out.programs = R.info.programs ? R.info.programs.length : null; out.textures = R.info.memory.textures; out.geometries = R.info.memory.geometries; } catch (e) { /* (none) */ }
  PRF.scene = out;
}
// (a frame begins: the window rolled over when it is full)
function profFrame() { if (!PRF.on) return 0; const t = performance.now(); if (t - PRF.t0 >= PRF.win && PRF.n) { PRF.last = profSnap(); profReset(); } PRF.n++; profProgs(); return t; }
// (v254) shader programs linked since the last frame: three.js numbers its programs as it makes them, so the newest
// number past the last one seen counts each made (one made and let go within a frame still counts once a later one comes)
function profProgs() {
  const L = GL.renderer && GL.renderer.info.programs;
  if (!L) return;
  let m = 0;
  for (const p of L) if (p.id > m) m = p.id;
  if (PRF.pid !== undefined && m > PRF.pid) pC('gl: programs linked', m - PRF.pid);
  if (PRF.pid === undefined || m > PRF.pid) PRF.pid = m;
}
// on: true starts it (a fresh window, win ms long: 2,000 by default), false stops it; either way the last window comes back
// (a fresh start forgets the last program seen, so programs linked while it was off are not counted in its first frame)
function prof(on, win) {
  if (on === true) { PRF.win = Math.max(200, +win || 2000); PRF.last = null; PRF.pid = undefined; profReset(); PRF.on = true; return { on: true, win: PRF.win }; }
  const s = PRF.last || (PRF.n ? profSnap() : null);
  if (on === false) PRF.on = false;
  return s;
}
// The frame's switches (v244; developer mode, the headset bench): window.__studioDev, read at each frame's start (devRead),
// each taking ONE suspect out of the frame so the headset's own frame time says what it costs. Absent (or null, or
// neither developer mode nor the bench on): the studio as ever. View only: nothing of it is in state(), saved or sent, and
// what a switch holds still (a pose, a look, a fade) comes back from where it is at the next frame without it.
// { looks: false (the editing looks neither gathered nor drawn), tags: false, lines: false, instanced: false (each of the
// three batched kinds), loops: { poses, behaviours, cubes, sounds, clips, ghosts, fades, cuts, groups, screens, edit,
// emitters, trails: false } (that per-frame step skipped), pick: false (no ray tests of items or screens' bars), walk:
// 'frame' (frame()'s own scene walk skipped) | 'none' (xrBegin's rig walk too; the render's own walk stays), freeze: true
// (the items' root walked once, then never: three.js makes no world matrix under it), models: k (only every k-th model
// shown), flat: true (each model drawn as copies of its meshes in one flat holder at their places as they stood: no node
// of the models walked, drawn or culled but those), panel: false (the headset's panels neither signed, painted nor sent),
// labels: false (the scene's labels and the tip), marks: true (v243's walks: an unchanged node marked by
// updateWorldMatrix makes its world matrix and all under it again), split: false (the profile's render not split),
// nothing: true (the frame only renders); v245: lists: false (each per-item step walks every item again, not only those
// with its feature), still: false (a still model's inside walked at every walk again), proxies: false (the unseen boxes the
// pointer finds in the render's walk again), pickmemo: false (a pick tests every object again when anything moved); v246: roots: false (every root of the items' and
// the looks' holders walked at every walk again), keep: false (the editing looks gathered and compared every frame), hide:
// false (the looks' roots that draw nothing on their own left in the render's walk), steps: false (the per-item steps that
// follow a holder, a head or a list work every frame again: heldSame, e6_items.js); v247: quiet: false (every item visited by
// the looks and fades loop again: quietNow, e6_items.js), tagruns: false (the tags written and sent as one stretch, all
// of them compared each frame one moved: sets/looks.js), fillfast: false (the looks' key worked out from every root's shown
// each frame: sets/looks.js), behfast: false (an animation's key words made every frame again, as v246), scenewalk: false
// (the scene's own children all forced at every walk, as three.js: walkScene) }
const DEV_LOOPS = ['poses', 'behaviours', 'cubes', 'sounds', 'clips', 'ghosts', 'fades', 'cuts', 'groups', 'screens', 'edit', 'emitters', 'trails'];
const DEV_DEF = { looks: true, tags: true, lines: true, instanced: true, pick: true, walk: 'all', freeze: false, models: 1, flat: false, panel: true, labels: true, marks: false, split: true, nothing: false, lists: true, still: true, proxies: true, pickmemo: true, roots: true, keep: true, hide: true, steps: true, quiet: true, tagruns: true, fillfast: true, behfast: true, scenewalk: true };
const DEV = Object.assign({ on: false, raw: null, n: 0, why: '', loops: {} }, DEV_DEF);
DEV_LOOPS.forEach(k => { DEV.loops[k] = true; });
function devAllowed() {
  try { return !!((HOST.dev && HOST.dev.on && HOST.dev.on()) || (HOST.bench && HOST.bench.on && HOST.bench.on())); } catch (e) { return false; }
}
// read once a frame: a new object, or the same one each second (changed in place, or the gate), checked field by field;
// a field it does not know, or a value out of range, is ignored (DEV.why says which)
function devRead() {
  let raw = null;
  try { raw = window.__studioDev || null; } catch (e) { raw = null; }
  // (v246: the gate asked every frame while switches stand, so they stop at once as developer mode or the bench ends)
  if (raw === DEV.raw && (!raw || (++DEV.n % 120 && (!DEV.on || devAllowed())))) return DEV.on;
  DEV.raw = raw; DEV.n = 0;
  Object.assign(DEV, DEV_DEF); DEV_LOOPS.forEach(k => { DEV.loops[k] = true; });
  DEV.on = false; DEV.why = '';
  if (!raw || typeof raw !== 'object') return false;
  if (!devAllowed()) { DEV.why = 'neither developer mode nor the bench is on'; return false; }
  const bad = [];
  for (const k of Object.keys(raw)) {
    const v = raw[k];
    if (k === 'loops') {
      if (!v || typeof v !== 'object') { bad.push(k); continue; }
      for (const l of Object.keys(v)) { if (DEV_LOOPS.includes(l) && typeof v[l] === 'boolean') DEV.loops[l] = v[l]; else bad.push('loops.' + l); }
    } else if (k === 'walk') { if (v === 'all' || v === 'frame' || v === 'none') DEV.walk = v; else bad.push(k); }
    else if (k === 'models') { if (Number.isInteger(v) && v >= 1 && v <= 1000) DEV.models = v; else bad.push(k); }
    else if (k in DEV_DEF && typeof DEV_DEF[k] === 'boolean') { if (typeof v === 'boolean') DEV[k] = v; else bad.push(k); }
    else bad.push(k);
  }
  DEV.why = bad.length ? 'ignored: ' + bad.join(', ') : '';
  DEV.on = true;
  return true;
}
// (v245) what a switch changes in the scene itself, once as it changes (devRead's caller, frame()): proxies, the unseen
// boxes and balls the pointer finds shown to the render again (LOOKS.unseen) or hidden from it
let devProx = true;
function devApply() {
  if (devProx === DEV.proxies || !GL.scene) return;
  devProx = DEV.proxies;
  GL.scene.traverse(o => { if (o.userData.unseen) o.visible = !devProx; });
}
// what the switches stand at (STUDIO.bench.dev()): only what differs from the studio as ever
function devState() {
  const out = { on: DEV.on, why: DEV.why }, loops = {};
  for (const k of Object.keys(DEV_DEF)) if (DEV[k] !== DEV_DEF[k]) out[k] = DEV[k];
  for (const k of DEV_LOOPS) if (!DEV.loops[k]) loops[k] = false;
  if (Object.keys(loops).length) out.loops = loops;
  if (FLAT.g) out.flatMeshes = FLAT.n;
  return out;
}
// flat: each shown model's meshes (not a skinned one's: that model stays as it is) copied, sharing their geometry and
// material, into one holder under the scene's frame at their places in it as they stood when the switch came on; the
// models themselves hidden while it holds (itemsStep, devFlatHide). Made again when the scene's items change
const FLAT = { g: null, n: 0, rev: -1 };
const _flI = new THREE.Matrix4();
function devFlat(on) {
  if (!on) { if (FLAT.g) { GL.world.remove(FLAT.g); FLAT.g = null; FLAT.n = 0; FLAT.rev = -1; } return; }
  if (FLAT.g && FLAT.rev === STU.rev) return;
  devFlat(false);
  const g = FLAT.g = new THREE.Group();
  g.matrixAutoUpdate = false; g.name = 'dev flat';
  GL.world.updateMatrixWorld(true);
  _flI.copy(GL.world.matrixWorld).invert();
  for (const it of STU.items.values()) {
    if (it.kind !== 'o' || !it.model || !it.holder.visible || it.hid) continue;
    it.model.o.visible = true;   // (hidden by the switch itself since it was made: devFlatHide)
    let skin = false;
    it.model.o.traverse(m => { if (m.isSkinnedMesh) skin = true; });
    if (skin) { it.flatSkip = true; continue; }
    it.flatSkip = false;
    it.model.o.traverseVisible(m => {
      if (!m.isMesh || m.userData.ghost || m.material.visible === false) return;
      const c = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, m.material, m.count) : new THREE.Mesh(m.geometry, m.material);
      if (m.isInstancedMesh) { c.instanceMatrix = m.instanceMatrix; c.instanceColor = m.instanceColor; }
      c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(_flI, m.matrixWorld);
      c.renderOrder = m.renderOrder; c.frustumCulled = m.frustumCulled; c.layers.mask = m.layers.mask;
      c.onBeforeRender = m.onBeforeRender; c.onAfterRender = m.onAfterRender;
      g.add(c); FLAT.n++;
    });
  }
  GL.world.add(g);
  g.updateMatrixWorld(true);
  FLAT.rev = STU.rev;
}
// the sets, in the order they appear (one: the stage; the scene's items hang beside it, GL.items)
const SET_ORDER = ['stage'];
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  // (the renderer is the shell's, shared by every story: its output stays linear, as theirs; a model's textures are
  // drawn as they are, LIB's look)
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 1200);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  // lit as a room is: a sky and ground light, a light from over your shoulder, and a cool rim light from behind
  scene.add(GL.hemi = new THREE.HemisphereLight(0xe8eeff, 0x2a2f3a, 0.9 * LIT));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.9 * LIT);
  scene.add(GL.sun); scene.add(GL.sun.target);
  GL.rim = new THREE.DirectionalLight(0x9fc8ff, 0.35 * LIT);
  scene.add(GL.rim); scene.add(GL.rim.target);
  // stars (kept for the engine's sake; the studio has none)
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false }));
  scene.add(GL.stars); GL.stars.visible = false;
  for (const o of [GL.hemi, GL.sun, GL.sun.target, GL.rim, GL.rim.target, GL.stars]) o.__own = true;   // (v247: walked as the items are, walkScene)
  // the scene's items (objects, cubes, sounds) and what is drawn for editing, in the scene's frame
  // (v243) the scene's walk: the rig and the scene's frame only where something moved (walkRig, walkTop); the rest of
  // the scene's own children (the controllers, the lights, the outlines, the page's arrows) forced as three.js does
  GL.scene.updateMatrixWorld = walkScene; GL.rig.updateMatrixWorld = walkRig; GL.world.updateMatrixWorld = walkTop;
  GL.items = new THREE.Group(); GL.world.add(GL.items);
  GL.items.updateMatrixWorld = walkItems;   // (v236: what is hidden in it is placed, but not what is under it)
  GL.edit = new THREE.Group(); GL.world.add(GL.edit);
  GL.edit.updateMatrixWorld = function (f) { walkRoots(this, f); };   // (v246: only the looks touched, walkRoots)
  // (v235) the editing looks are not walked while hidden (walkShown): every look added here; (v246) each added to either
  // holder is walked at the next walk (a root of its own)
  GL.edit.add = function (...o) { for (const x of o) { x.updateMatrixWorld = walkShown; ROOT.set.add(x); uwOwn(x); } return THREE.Object3D.prototype.add.apply(this, o); };
  GL.items.add = function (...o) { for (const x of o) { ROOT.set.add(x); uwOwn(x); } return THREE.Object3D.prototype.add.apply(this, o); };
  // (the stage, built on its own as a step of the load: buildSet, LOAD)
  GL.sets = {};
}
// (v235) a matrix walk that passes over what is hidden: the editing looks and the grey boxes, hundreds of nodes all
// hidden while nobody edits, were walked three times a frame in a headset. One shown again is walked on that frame's
// next walk; what reads a hidden one's place asks updateWorldMatrix itself. (v243: one hidden while its parent moved is
// marked, __wHid, and placed with all under it when shown again)
function walkShown(f) { if (!this.visible) { if (f) this.__wHid = true; return; } walkNode(this, f, true); }
// (v236) the items' walk: three.js's own, except that a hidden node is placed (its own matrixWorld stays right for what
// reads it) but nothing under it is walked: some 800 hidden nodes (models' hidden parts, sounds and cubes while nobody
// edits) were walked twice a headset frame. It is marked, so the first walk that finds it shown places all under it
// again; a node with a walk of its own (walkShown, a skinned mesh) keeps it. What reads the place of something under a
// hidden node asks updateWorldMatrix itself (picking passes over hidden holders)
// (v243, the Quest's profile: the walks were 0.4 to 0.6 ms a frame and much of the render's 1.6 to 2.2) a node's matrix
// is composed only when its position, turn, size or parent changed since the walk that last composed it, or its matrix was
// composed from other numbers meanwhile (wkMoved: the ten numbers and the matrix compared, kept on the node as __wk), and its world matrix made only when it or a parent's changed, as three.js
// does for a node whose matrixWorldNeedsUpdate is set. Unchanged, three.js composed every node's and made every world
// matrix again at each walk (three a headset frame: xrBegin's, frame()'s and the render's), as its updateMatrix sets
// matrixWorldNeedsUpdate whether or not anything changed. A node whose matrix is set by hand (matrixAutoUpdate off) says
// so with matrixWorldNeedsUpdate (updateMatrix does), or is placed the first time it is walked (and again when moved to
// another parent); one turned back to matrixAutoUpdate is composed again
const _umw = THREE.Object3D.prototype.updateMatrixWorld;
// (three.js stage 1) r187 makes a node's world matrix when it is asked for (updateWorldMatrix: getWorldPosition and the
// like) only when the node is marked (its own updateMatrix marks it, a matrix set by hand does not), where r128 made it
// every time: so a node set by hand under one that moved (an object's slot, its holder drawn by the pipeline, a model's
// still nodes) kept its old place until the next walk, and what read a place through it then (a sound following a bone
// of a model just sized, the offset written as it was let go) read the old one. Those nodes here are given r128's way;
// the walks (updateMatrixWorld) are the studio's own and unchanged
const _uwm = THREE.Object3D.prototype.updateWorldMatrix;
function uwAlways(up, down) { return _uwm.call(this, up, down, true); }
const uwOwn = R187 ? o => { o.updateWorldMatrix = uwAlways; return o; } : o => o;
function wkMoved(o) {
  let c = o.__wk;
  if (!o.matrixAutoUpdate) {
    if (c) c[0] = NaN;   // (set by hand meanwhile: composed again once it is automatic again)
    if (o.__wp !== o.parent) { o.__wp = o.parent; o.matrixWorldNeedsUpdate = true; }
    return false;
  }
  // (unchanged: the same ten numbers it was composed from, the same parent, and its matrix still the one composed from
  // them; something else may have composed it from other numbers meanwhile, updateWorldMatrix among them)
  const p = o.position, q = o.quaternion, s = o.scale, e = o.matrix.elements;
  if (c === undefined || c === null) { c = o.__wk = new Float64Array(22); c[0] = NaN; }
  else if (c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z && o.__wp === o.parent &&
    c[10] === e[0] && c[11] === e[1] && c[12] === e[2] && c[13] === e[4] && c[14] === e[5] && c[15] === e[6] && c[16] === e[8] && c[17] === e[9] && c[18] === e[10] && c[19] === e[12] && c[20] === e[13] && c[21] === e[14]) return false;
  c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; o.__wp = o.parent;
  o.updateMatrix();   // (composed here, and marked for its world matrix)
  o.__mv = true;   // (v245: a move the next walk takes as one, wherever it was found: inScene composes too, and its mark was dropped)
  if (!WK.in) wkTouch(o);   // (v246: found outside a walk, inScene's: its root is walked next)
  c[10] = e[0]; c[11] = e[1]; c[12] = e[2]; c[13] = e[4]; c[14] = e[5]; c[15] = e[6]; c[16] = e[8]; c[17] = e[9]; c[18] = e[10]; c[19] = e[12]; c[20] = e[13]; c[21] = e[14];
  return true;
}
// (the switch freeze: the items' root walked once, then left as it stands)
function walkItems(force) { if (DEV.freeze) { if (this.__frz) return; this.__frz = true; } else this.__frz = false; walkRoots(this, force); }
// (v246, roots) The items' holder (GL.items) and the editing looks (GL.edit) are walked only where something moved: a
// walk enters only the roots (their children: an item's holder, its grey box, a look) a mover marked (wkTouch: a carry, a
// size, Undo and a record from the room, its glide, the pose pipeline (motions, paths, behaviours, trackers), a clip or a
// skinned animation, a model built or dropped, a tag or a look placed where it changed, groups, the page's arrows), and
// a few others in turn each frame (the sweep: at least 4 and roots / 30 a frame, so what a mover forgot is placed within
// about 30 frames whatever the number of roots, and counted,
// ROOT.miss, which the tests and STUDIO.bench.stale() read: it must stay 0). A move of the rig, the scene's frame or the
// holder itself forces all of it, as before. Until v245 each of the three walks a headset frame entered every root and
// compared every node under it (some 450 a walk editing bliss-xp, 32 of them moving). The switch roots: false walks
// every root again. A root touched while hidden waits (ROOT.hid) until it is shown
const ROOT = { set: new Set(), hid: new Set(), miss: 0, missed: [], warned: new Set(), f: 0, K: 4, F: 30, walked: 0 };
const WK = { n: 0, in: 0 };   // (world matrices made, whatever the profile; inside a walk: a move found there needs no touch)
function wkRootOf(o) {
  for (let n = o; n; n = n.parent) { const p = n.parent; if (!p) return null; if (p === GL.items || p === GL.edit) return n; }
  return null;
}
// (v247) a root that carries a look's own root (an item's holder and its deco in GL.edit: a name, corners, a frame that
// follow it) touches that too, in this one place: whatever moves or sizes the holder places its look as well
function wkTouch(o) { if (!o) return; const r = o.parent === GL.items || o.parent === GL.edit ? o : wkRootOf(o); if (r) { ROOT.set.add(r); if (r.__deco) ROOT.set.add(r.__deco); } }
// after a step wrote a node's place each frame: touched only when its numbers (or its parent) differ from those it was
// last composed from, or a hand set its matrix and marked it
function wkDiff(o) {
  if (!o.matrixAutoUpdate) return o.matrixWorldNeedsUpdate || o.__wp !== o.parent;
  const c = o.__wk, p = o.position, q = o.quaternion, s = o.scale;
  return !c || !(c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z && o.__wp === o.parent);
}
function wkChk(o) { if (o && wkDiff(o)) wkTouch(o); }
// (v247) a look's deco root (in GL.edit) whose own place, its name's or its corners' were written this frame: walked when
// any of them differs (the corners are written together: the last one stands for all)
function decoChk(L) { const d = L && L.deco; if (!d) return; const c = L.corners; if (wkDiff(d) || (L.name && wkDiff(L.name)) || (c && c.length && wkDiff(c[c.length - 1]))) wkTouch(d); }
// one root walked as its parent's walk would (its own walk kept: walkShown, a skinned mesh)
function wkOne(r) { if (r.updateMatrixWorld === _umw) walkNode(r, false, false); else r.updateMatrixWorld(false); }
const wkName = o => { const u = o.userData, i = (u && u.id) || o.__of, it = i && typeof STU !== 'undefined' ? STU.items.get(i) : null; return (o.name || o.type) + (o.__of ? ' deco' : '') + (it ? ' (' + it.kind + ' ' + String((it.rec && it.rec.name) || it.id).slice(0, 24) + ')' : ''); };
function walkRoots(o, force) {
  if (!DEV.roots) { walkNode(o, force, true); return; }
  if (PRF.on) PRF.k.walk++;
  const mv = wkMoved(o) || o.__mv === true;
  if (o.__mv) o.__mv = false;
  wkMark(o, mv, force);
  if (PRF.on && !force && o.matrixWorldNeedsUpdate) wkWhy(o, mv);
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    o.matrixWorldNeedsUpdate = false; force = true; o.__wn = ++WK.n;
    if (PRF.on) PRF.k.mul++;
  }
  const ch = o.children;
  WK.in++;
  try {
    if (force) {
      // (all of it, as before: what is touched is placed now; a hidden root waits until shown)
      for (let i = 0; i < ch.length; i++) { const c = ch[i]; ROOT.set.delete(c); if (c.updateMatrixWorld === _umw) walkNode(c, true, false); else c.updateMatrixWorld(true); if (!c.visible) ROOT.hid.add(c); }
      return;
    }
    for (const r of ROOT.hid) if (r.parent !== o && r.parent !== GL.items && r.parent !== GL.edit) ROOT.hid.delete(r); else if (r.parent === o && r.visible) { ROOT.hid.delete(r); ROOT.set.add(r); }
    for (const r of ROOT.set) {
      if (r.parent !== o) { if (r.parent !== GL.items && r.parent !== GL.edit) ROOT.set.delete(r); continue; }
      ROOT.set.delete(r);
      wkOne(r); ROOT.walked++;
      if (PRF.on) pC('roots: walked');
      if (!r.visible) ROOT.hid.add(r);
    }
    // the sweep: once a frame, a few roots in turn walked as ever (v247: at least ROOT.K, and as many as a whole sweep in
    // about ROOT.F frames needs: 400 roots, 14 a frame); one found moved is a mover's lost touch
    if (o.__swf !== ROOT.f && ch.length) {
      o.__swf = ROOT.f;
      for (let k = Math.min(Math.max(ROOT.K, Math.ceil(ch.length / ROOT.F)), ch.length); k > 0; k--) {
        const i = (o.__swi = ((o.__swi || 0) + 1) % ch.length), r = ch[i];
        if (!r.visible || ROOT.hid.has(r)) continue;
        const n0 = WK.n;
        wkOne(r);
        if (PRF.on) pC('roots: swept');
        if (WK.n !== n0) { ROOT.miss++; const nm = wkName(r); if (ROOT.missed.length < 12) ROOT.missed.push(nm + ' @' + ROOT.f); if (PRF.on) pC('roots: missed moves found'); wkLoud(nm); }
      }
    }
  } finally { WK.in--; }
}
// (v247) a miss said once a name on the console, in developer mode or the bench: a mover that forgot its touch is a bug
function wkLoud(nm) {
  if (ROOT.warned.has(nm) || ROOT.warned.size > 40 || !devAllowed()) return;
  ROOT.warned.add(nm);
  try { console.warn('studio: a move no mover touched, found by the sweep: ' + nm); } catch (e) { /* no console */ }
}
function walkTop(force) { walkNode(this, force, true); }   // (the scene's frame, GL.world: hidden or not, all under it walked)
// (v244, the Quest's profile at v243: some 1,100 world matrices made a frame with nothing moving) three.js's
// updateWorldMatrix (and so getWorldPosition and the rest, worldToLocal's callers, xrBegin's and xrUpdate's reads of the
// rig's and the scene's own frames, the selected outline's every frame) composes each node it passes and marks it
// (updateMatrix sets matrixWorldNeedsUpdate) without clearing the mark, though its world matrix is made there and then.
// The scene and the rig were so marked twice a frame: the next walk took the mark for a move and made every world matrix
// under them again. A mark on a node that composes itself (matrixAutoUpdate) whose numbers, parent and matrix are as
// they were (wkMoved) is such a mark: its world matrix is current (any change above it is found where it happened, and
// forces all under it), so it is dropped. A mark on a node set by hand is always kept. The switch marks: true keeps them
function wkMark(o, moved, force) {
  if (!o.matrixWorldNeedsUpdate || force || moved || !o.matrixAutoUpdate || DEV.marks) return;
  o.matrixWorldNeedsUpdate = false;
  if (PRF.on) PRF.k.drop++;
}
// (the profile, when on: which node began a remaking of world matrices under it, and why: moved, or marked by hand)
function wkWhy(o, moved) {
  const u = o.userData, it = u && u.id && typeof STU !== 'undefined' ? STU.items.get(u.id) : null;
  const k = (moved ? 'moved: ' : 'marked: ') + (o === GL.scene ? 'scene' : o === GL.rig ? 'rig' : o === GL.world ? 'scene frame' : o === GL.items ? 'items' : it ? it.kind + ' ' + String((it.rec && it.rec.name) || it.id).slice(0, 24) : (o.name || o.type));
  PRF.why[k] = (PRF.why[k] || 0) + 1;
}
function walkNode(o, force, top) {
  if (PRF.on) PRF.k.walk++;
  const mv = wkMoved(o) || o.__mv === true;
  if (o.__mv) o.__mv = false;
  if (mv) { if (PRF.on) PRF.k.comp++; } else if (PRF.on) PRF.k.still++;
  wkMark(o, mv, force);
  if (o.__wHid && o.visible) { o.__wHid = false; force = true; }   // (shown again after its parent moved while it was hidden)
  // (v247: hidden, its own world matrix was made as its parent moved, only what is under it was not: that alone placed now.
  // Until v247 its own was made again too, which the roots' sweep counted as a lost move)
  let fc = false;
  if (o.__wHc && o.visible) { o.__wHc = false; fc = true; }
  if (PRF.on && !force && o.matrixWorldNeedsUpdate) wkWhy(o, mv);
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    o.matrixWorldNeedsUpdate = false; force = true; o.__wn = ++WK.n;
    if (PRF.on) PRF.k.mul++;
  }
  if (!o.visible && !top) { if (force && o.children.length) o.__wHc = true; return; }
  // (v245, still: a model whose holder stood still and whose inside has not changed for three frames, __sn kept by itemsStep:
  // nothing under it is entered. Its world matrices are as they were; what moves it, or anything above it, forces all of
  // it. Its inside changes only with a model built or dropped, an animation, the mirror, a show or hide: each sets __sn 0)
  if (fc) force = true;
  if (!force && o.__sn > 2 && DEV.still) { if (PRF.on) PRF.k.held++; return; }
  const ch = o.children;
  for (let i = 0; i < ch.length; i++) { const c = ch[i]; if (c.updateMatrixWorld === _umw) walkNode(c, force, false); else c.updateMatrixWorld(force); }
}
// (v245, a developer's check: STUDIO.bench.stale()) every node whose kept world matrix differs from one made afresh from its
// parent's (made afresh too) and its own numbers (or its matrix, set by hand): what the walks above must never leave behind.
// Checked: what is shown (it and all above it visible) and the unseen boxes the pointer tests (a mesh whose material is
// unseen, under shown parents); a node under a hidden one is placed when shown (walkShown, __wHid), and the cameras are the
// shell's and three.js's. Run it after a render: the list of { node, d (the largest difference) }, at most 40, and counts
function staleCheck(tol) {
  tol = tol > 0 ? tol : 1e-5;
  const out = [], L = new THREE.Matrix4();
  let n = 0, bad = 0;
  const name = o => { const u = o.userData, it = u && u.id && typeof STU !== 'undefined' ? STU.items.get(u.id) : null; return (o.name || o.type) + (it ? ' (' + it.kind + ' ' + String((it.rec && it.rec.name) || it.id).slice(0, 24) + ')' : ''); };
  const walk = (o, pw, path) => {
    if (o.isCamera) return;
    const W = new THREE.Matrix4().multiplyMatrices(pw, o.matrixAutoUpdate ? L.compose(o.position, o.quaternion, o.scale) : o.matrix);
    const unseenMesh = !!(o.isMesh && o.material && !Array.isArray(o.material) && o.material.visible === false);
    if (o.visible || unseenMesh) {
      n++;
      const a = W.elements, b = o.matrixWorld.elements;
      let d = 0;
      for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i]) / (1 + Math.abs(a[i])));
      if (d > tol) { bad++; if (out.length < 40) out.push({ node: path + ' > ' + name(o), d: Math.round(d * 1e6) / 1e6 }); }
    }
    if (!o.visible) return;
    const p = path.length > 160 ? path : path + ' > ' + name(o);
    for (const c of o.children) walk(c, W, p);
  };
  walk(GL.scene, new THREE.Matrix4(), '');
  // (v246) the roots: touched and waiting, hidden and waiting, the moves the sweep found that no mover touched (0), and
  // the kept looks and lists that must match what they are kept from (staleKept, e6_items.js)
  const roots = { on: DEV.roots, pending: ROOT.set.size, hidden: ROOT.hid.size, missed: ROOT.miss, which: ROOT.missed.slice() };
  const kept = typeof staleKept === 'function' ? staleKept() : null;
  return { checked: n, stale: bad, nodes: out, roots, kept };
}
// the rig: its own matrix as walkNode makes it; the scene's frame (GL.world) walked only as far as something moved, the
// rest it holds (the panels, the Stories screen, what the shell hangs on it) forced as three.js walks them
function walkRig(force) {
  const o = this;
  if (PRF.on) PRF.k.walk++;
  const mv = wkMoved(o) || o.__mv === true;
  if (o.__mv) o.__mv = false;
  if (mv && PRF.on) PRF.k.comp++;
  wkMark(o, mv, force);
  if (PRF.on && !force && o.matrixWorldNeedsUpdate) wkWhy(o, mv);
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    o.matrixWorldNeedsUpdate = false; force = true; o.__wn = ++WK.n;
  }
  const ch = o.children;
  for (let i = 0; i < ch.length; i++) { const c = ch[i]; c.updateMatrixWorld(c === GL.world ? force : true); }
}
// the scene: its own matrix (never moved) and its children as three.js walks them, but the rig as walkRig decides
function walkScene(force) {
  const o = this;
  const mv = wkMoved(o) || o.__mv === true;
  if (o.__mv) o.__mv = false;
  wkMark(o, mv, force);
  if (PRF.on && !force && o.matrixWorldNeedsUpdate) wkWhy(o, mv);
  if (o.matrixWorldNeedsUpdate || force) { o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
  const ch = o.children, own = DEV.scenewalk;
  // (v247, scenewalk: the studio's own children of the scene (its lights, outlines, the looks' batches, the rays' dots:
  // __own) walked as the items are, only where they moved; what the shell hangs here forced as three.js does)
  for (let i = 0; i < ch.length; i++) { const c = ch[i]; if (own && c.__own && c.updateMatrixWorld === _umw) walkNode(c, force, false); else c.updateMatrixWorld(c === GL.rig ? force : true); }
}
// one set, built as a step of the load (LOAD) and hidden until the story fades it in
function buildSet(k) {
  const s = SETS[k](K);
  GL.sets[k] = s;
  GL.world.add(s.group);
  s.group.userData.btSkip = true;   // (no look of the editing's in it: LOOKS.fill passes over it)
  s.setAlpha(0);
}
// once every set is built (a step of the load): what joins them
function sceneJoin() {
  orbit.cur = view('stage', 'default');
}
// a soft, room-like light for glTF's metal and gloss (PBR materials need something to reflect): a small room of
// gradient walls and a few bright panels, prefiltered once, the first time a model wants it
function envMap() {
  if (GL.env !== undefined) return GL.env;
  GL.env = null;
  try {
    const room = new THREE.Scene(), geo = new THREE.BoxGeometry(1, 1, 1), mats = [];
    const wall = new THREE.MeshBasicMaterial({ color: 0x5a6070, side: THREE.BackSide }); mats.push(wall);
    const box = new THREE.Mesh(geo, wall); box.scale.set(12, 6, 12); box.position.y = 2; room.add(box);
    for (const [x, y, z, sx, sy, sz, c] of [[0, 4.9, 0, 6, 0.1, 6, 0xffffff], [-5.9, 2.5, 0, 0.1, 2, 5, 0xc8d8ff], [5.9, 2, 1, 0.1, 1.5, 3, 0xffe2c0], [0, -0.9, 0, 12, 0.1, 12, 0x2a2f3a]]) {
      const m = new THREE.MeshBasicMaterial({ color: c }); mats.push(m);
      const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); p.scale.set(sx, sy, sz); room.add(p);
    }
    const pm = new THREE.PMREMGenerator(GL.renderer);
    GL.env = pm.fromScene(room, 0.04).texture;
    pm.dispose(); geo.dispose(); for (const m of mats) m.dispose();
  } catch (e) { GL.env = null; /* no reflections: still lit */ }
  return GL.env;
}
// show each set as far as S fades it in, and let the visible ones update
function updateSets(S, t, dt) {
  for (const k of SET_ORDER) {
    const s = GL.sets[k], a = S[k + '_a'] || 0;
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
  }
}

//#use _vd
function viewDir(v, out) {
  const A = v[0] * D2R, E = clamp(v[1], -85, 85) * D2R;
  return out.set(Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A));
}
function applyCamera(v) {
  viewDir(v, _vd); _vt.set(v[3], v[4], v[5]);
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * (GL.fit || 1));
  GL.camera.position.y = Math.max(GL.camera.position.y, 0.15);   // never under the floor
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// (T4, v290) the page's size: the shared resize (it also keeps GL.aspect, which nothing in the studio reads, and stands a
// story's scene back on a narrow screen held sideways by STRIP_FIT, 0 here: the studio keeps its framing there)
const STRIP_FIT = 0;
//#use resize
// the sun comes from over the viewer's left shoulder, the rim light from behind; point sizes follow the screen
//#use LV
function updateLight(xr) {
  const q = xr ? XR.headQ : GL.camera.quaternion;
  LV.set(-0.5, 0.8, 1.0).normalize().applyQuaternion(q);
  LV.y = Math.max(LV.y, 0.4);   // (always from above: a room's light)
  GL.sun.position.copy(LV); GL.sun.target.position.set(0, 0, 0);
  LV.set(0.3, 0.5, -1.0).normalize().applyQuaternion(q);
  GL.rim.position.copy(LV); GL.rim.target.position.set(0, 0, 0);
  if (xr) K.U.uPx.value = XR.viewH * 0.5 * XR.R;
  else K.U.uPx.value = GL.renderer.getDrawingBufferSize(_v2).y * 0.5;
}
// (slice N2) what may be drawn and a network pack drawn (tools/nets/SPEC.md): the studio's Data network, e6zp_dnet.js;
// (step 17) its labels in batches (LABELD: the names near the eye, a time layout's years and lanes, the legend);
// (V1) the network viewer itself, NETV: loading, the card, the tip, picking and pressing, through the studio's hooks (the
// four as the group @netview: DRAW LABELD NETD NETV, tools/engine/groups.mjs)
//#use @netview
