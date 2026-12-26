// Shared parts of the built stories' engine file e2_scene.js: see tools/engine/parts.mjs. Edit a part here, then
// rebuild every story that uses it (node tools/engine/all.mjs); node tools/engine/parts.mjs lists who uses what.
//#part head

//#part GL
// ================================================================= SCENE ==
const GL = {};
//#part frameOf
const frameOf = k => FRAME[k] || k;
//#part buildScene
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 400);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  // lit sets share one sky light and a light from over your shoulder (times COMPAT.LIGHT: pi on r187, whose lights are
  // physical, so as bright as on r128; three-compat.js)
  const LIT = THREE.COMPAT ? THREE.COMPAT.LIGHT : 1;
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85 * LIT));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85 * LIT);
  scene.add(GL.sun); scene.add(GL.sun.target);
  // stars
  const sr = K.rng(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([150 * r * Math.cos(t), 150 * z, 150 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars);
  // the sets themselves: each built on its own, a step of the load (buildSet, LOAD)
  GL.sets = {};
}
//#part buildSet
// one set, built as a step of the load (LOAD) and hidden until the story fades it in; what a set needs built first (the
// PET scanner's vision row: its 3D organs) is built a slice a step until done (prep; the step runs again while it says no)
function buildSet(k) {
  if (SETS[k].prep && !SETS[k].prep(25)) return true;
  const s = SETS[k](K);
  GL.sets[k] = s;
  GL.world.add(s.group);
  s.setAlpha(0);
}
//#part BUILD
// what the sets still building may take of a frame, all of them together (v136; each hidden one took 3 or 4 ms a frame
// before, two at a time in some stories: 5 to 10 ms a frame in a story's first seconds): in a headset about 1 ms, on a
// page an eighth of the frame, 2 to 8 ms (more where frames are slow anyway). The hidden ones take it by turns, one a
// frame (buildTurn; each of the others is only asked whether it still has work: idle(dt, 0) builds nothing, and returns
// false once it has none); a set on show builds on demand in its update, and finish() at once, as before
const BUILD = { i: 0 };
//#part buildMs
const buildMs = dt => (GL.renderer && GL.renderer.xr.isPresenting ? 1 : clamp((dt || 0) * 125, 2, 8));
//#part buildTurn
function buildTurn(jobs, dt) {
  const want = jobs.filter(j => j.buildPend !== false), go = want.length ? want[BUILD.i++ % want.length] : null, ms = buildMs(dt);
  for (const j of jobs) j.buildPend = j.idle(dt, j === go ? ms : 0) !== false;
  GL.jobPend = jobs.some(j => j.buildPend);   // (a paused page at rest waits for these too: pageBusy)
}
//#part PRIME
// A set that has finished building sends its textures and buffers to the graphics card before it is shown, one thing a
// frame (v137): its first frame on show otherwise uploads some 5 MB of textures and 20 MB of buffers at once. Each mesh
// is drawn once, unseen, into a 1 x 1 target by a camera looking away from everything (frustum culling and the headset's view off for that draw), put back where
// it was; a texture goes through renderer.initTexture. Any failure stops it for good; nothing else depends on it.
// (S4's warm, 9 December 2026) That draw carries the scene's lights, fog and environment, as the frame that shows it does:
// three.js r128 keys every program by the scene's light counts, an unlit material's too, so a draw in a scene without
// lights linked a second program for each mesh it sent (nine at the zoom starter's load, none of them ever used again).
// PRIME.warm(root) queues what the card has not had of everything under root (a zoom's next level, a few decades before
// its weight rises): each material without a program, and each of an object's userData.alt (the other materials it draws
// with), compiled with the scene's lights (an item { o, m }), and each texture not yet sent, whatever its size; not its
// meshes (the large ones are primeCheck's; a small one's buffers are a few kilobytes, and a level's meshes include some a
// story never shows: drawing them all sent half a megabyte more at the starter's cell). Sent one a frame by primeStep; it
// returns how many it queued
const PRIME = { q: [], sc: null, cam: null, off: false,
  warm(root) {
    const r = GL.renderer;
    if (PRIME.off || !r || !root || !root.traverse) return 0;
    const P = r.properties, n0 = PRIME.q.length, seen = new Set();
    const tex = t => {
      if (!t || !t.isTexture || seen.has(t) || t.isCubeTexture || t.isDataTexture3D || t.isDataTexture2DArray || t.isData3DTexture || t.isDataArrayTexture || !(t.version > 0) || !t.image || t.image.complete === false) return;
      seen.add(t);
      if (P.get(t).__version !== t.version) PRIME.q.push(t);
    };
    root.traverse(o => {
      if (!o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      const ms = [].concat(o.material), alt = o.userData && Array.isArray(o.userData.alt) ? o.userData.alt.filter(m => m && m.isMaterial) : [];
      for (const m of ms.concat(alt)) {
        tex(m.map); for (const k in m.uniforms || {}) tex(m.uniforms[k].value);
        if (!seen.has(m) && !P.get(m).currentProgram) { seen.add(m); PRIME.q.push({ o, m }); }
      }
    });
    return PRIME.q.length - n0;
  } };
//#part primeCheck
function primeCheck(s) {
  if (PRIME.off || s.primed || (s.idle && s.buildPend !== false) || !GL.renderer) return;
  s.primed = true;
  const seen = new Set(), tex = t => { if (t && t.isTexture && !seen.has(t) && (t.isDataTexture || (t.image && t.image.width >= 256))) { seen.add(t); PRIME.q.push(t); } };
  s.group.traverse(o => {
    if (!o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { tex(m.map); for (const k in m.uniforms || {}) tex(m.uniforms[k].value); }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (a lit built-in: left to its first frame, as before the draw carried the scene's lights)
    const p = o.geometry.attributes.position;
    if (o.isInstancedMesh || (p && p.count > 3000)) PRIME.q.push(o);
  });
}
//#part primeStep
function primeStep(dt) {
  const r = GL.renderer;
  if (PRIME.off || !PRIME.q.length || !r || dt > 0.02) return;   // (only while frames come at 50 a second or better)
  const o = PRIME.q.shift(), sc = PRIME.sc || (PRIME.sc = new THREE.Scene()), sl = GL.scene || null;
  try {
    if (o.isTexture) { r.initTexture(o); return; }
    // (the scene's lights as its children, not moved there: each keeps its parent; its fog and environment)
    sc.children = sl ? sl.children.filter(x => x.isLight) : [];
    sc.fog = sl ? sl.fog : null; sc.environment = sl ? sl.environment : null;
    if (!o.isObject3D) {   // (PRIME.warm's { o, m }: m compiled as o draws it, o's own material put back at once)
      if (r.properties.get(o.m).currentProgram) return;
      // (a link, 1 to 13 ms on a Quest, all of it in this frame: not in a frame already more than 4 ms into its work,
      // counted from its own time (lastNow, the story's frame); put back at the end of the queue instead, at most 30 times,
      // then compiled anyway, still well before its level shows (ZOOM.warm's decades ahead). A long link may still miss a
      // frame at 120 Hz, alone rather than beside the level's first frame; a frame time that reads oddly only moves it later)
      if (typeof lastNow === 'number' && lastNow > 0 && performance.now() - lastNow > 4 && (o.n = (o.n || 0) + 1) <= 30) { PRIME.q.push(o); return; }
      const ob = o.o;
      sc.children.push({ traverse: f => { const m0 = ob.material; ob.material = o.m; try { f(ob); } finally { ob.material = m0; } }, traverseVisible() {} });
      r.compile(sc, GL.camera);
      return;
    }
    const par = o.parent;
    if (!par || [].concat(o.material).some(m => !(r.properties.get(m).currentProgram))) return;   // (no program yet: drawing it would link one here)
    const rt = r.primeRT || (r.primeRT = new THREE.WebGLRenderTarget(1, 1));   // (linear, as the frame's output is: the same program as the real frame's)
    let cam = PRIME.cam;
    if (!cam) { cam = PRIME.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); cam.position.set(0, 1e5, 0); cam.lookAt(0, 2e5, 0); cam.updateMatrixWorld(); }   // (looking away from everything: all clipped, nothing shaded)
    const vis = o.visible, cull = o.frustumCulled, mw = o.matrixWorld.clone(), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
    sc.add(o); o.visible = true; o.frustumCulled = false; r.xr.enabled = false; r.autoClear = false;
    try { r.setRenderTarget(rt); r.render(sc, cam); } finally {
      r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar;
      sc.remove(o); par.add(o); o.visible = vis; o.frustumCulled = cull; o.matrixWorld.copy(mw);
    }
  } catch (e) { PRIME.off = true; PRIME.q.length = 0; console.warn('prime: stopped', e); }
  finally { sc.children = []; sc.fog = null; sc.environment = null; }
}
//#part STRIP_FIT
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#part _vd
// ---------------------------------------------------------------- camera --
// A view is [az, el, dist, tx, ty, tz]: look at the target (tx, ty, tz) from the
// direction az (around the vertical, degrees) and el (up, degrees), dist away.
const _vd = new THREE.Vector3(), _vt = new THREE.Vector3();
//#part viewDir
function viewDir(v, out) {
  const A = v[0] * D2R, E = clamp(v[1], -85, 85) * D2R;
  return out.set(Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A));
}
// on a screen narrower than square (a phone held upright) a wide view stands further back: GL.nf is the view's own
// factor (NARROW in the story; 1 for most views), taken in full at half as wide as tall
GL.nf = 1;
//#part narrowK
const narrowK = () => ((GL.wide && !GL.bare) || !(GL.nf > 1) ? 1 : 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1));
//#part _yA
// sets on show may keep the camera out of their solid parts (as the muscle story's supercomputer does): keepOut takes the camera's
// position in the set's own frame (t: story time, for the set's turn; null in explore mode) and returns it, moved if
// need be; still(p) says explore mode should stop swaying the view (GL.still, read next frame)
const _yA = new THREE.Vector3(0, 1, 0), _kp = new THREE.Vector3();
//#part keepCamera
function keepCamera(S, t) {
  GL.still = false;
  for (const k of SET_ORDER) {
    const s = GL.sets[k];
    if (!s.keepOut || (S[k + '_a'] || 0) < 0.05) continue;
    const yaw = t === null ? 0 : setYaw(k, t) * D2R;
    _kp.copy(GL.camera.position).applyAxisAngle(_yA, -yaw);
    const p = [_kp.x, _kp.y, _kp.z], q = s.keepOut(p);
    if (s.still && s.still(q)) GL.still = true;
    if (q !== p) { GL.camera.position.copy(_kp.set(q[0], q[1], q[2]).applyAxisAngle(_yA, yaw)); GL.camera.lookAt(_vt); }
  }
}
//#part resize
function resize() {
  GL.bare = !!(HOST.focus && HOST.focus());   // focus mode (the shell's): the 3D alone on the page, no panel to clear
  if (GL.renderer.xr.isPresenting) return;
  const w = window.innerWidth, h = window.innerHeight, { renderer, camera } = GL;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = w >= 900;
  GL.wide = wide; GL.aspect = w / h;
  if (GL.bare) camera.setViewOffset(w, h, 0, 0.05 * h, w, h);   // (its middle a little above the page's: more bar below)
  else if (wide) camera.setViewOffset(w, h, -0.14 * w, 0, w, h);
  else camera.setViewOffset(w, h, 0, 0.21 * h, w, h);
  // (on a narrow screen held sideways the panel leaves only a strip above it, about 0.56 h - 122 px tall: the scene
  // stands back far enough to fit that strip, in full from 1.2 : 1 on; upright screens keep their own framing)
  // (STRIP_FIT: the story's own share of that, 0.9; 0 in the stories framed before it, which keep their framing there)
  const strip = Math.max(0.12, (0.56 * h - 122) / h);
  GL.fit = wide ? Math.max(1, 1.55 / (w / h)) : Math.max(1.15, 1.5 / (w / h) * 0.62, STRIP_FIT / strip * clamp((w / h - 0.6) / 0.6, 0, 1));
  // (focus mode: the page between the top bar, 48 px, and the bar and subtitles below, 126 px, about the scene's
  // middle at 0.45 h; at fit 1 a scene reaches about 0.95 of the screen's half height up and down, 1 to the sides)
  if (GL.bare) GL.fit = Math.max(1, 0.95 / Math.max(0.25, Math.min(0.45 * h - 48, 0.55 * h - 126) / (0.5 * h)), h / w);
  camera.updateProjectionMatrix();
}
//#part LV
// the sun comes from over the viewer's left shoulder; point sizes follow the screen (and the world's scale in a headset)
const LV = new THREE.Vector3(), _v2 = new THREE.Vector2();
//#part updateLight
function updateLight(xr) {
  LV.set(-0.5, 0.6, 1.0).normalize().applyQuaternion(xr ? XR.headQ : GL.camera.quaternion);
  GL.sun.position.copy(LV); GL.sun.target.position.set(0, 0, 0);
  if (xr) K.U.uPx.value = XR.viewH * 0.5 * XR.R;
  else K.U.uPx.value = GL.renderer.getDrawingBufferSize(_v2).y * 0.5;
}

//#part sceneJoin
// once every set is built (a step of the load): what joins them (nothing here)
function sceneJoin() {}
//#part FRAME
// (no set is drawn in another's frame here; the engine's shared lines keep the hook)
const FRAME = {};
//#part updateSets~2
// show each set as far as S fades it in, and let the visible ones update (the hidden ones idle); in the story a set
// may be turned to meet the camera (see buildCamera)
function updateSets(S, t, dt, story) {
  let ak = updateSets.ak;   // (the names kept, an indexed loop: no garbage a frame, M5; made again if SET_ORDER grows or shrinks)
  if (!ak || ak.length !== SET_ORDER.length) ak = updateSets.ak = SET_ORDER.map(k => k + '_a');
  for (let i = 0; i < SET_ORDER.length; i++) {
    const k = SET_ORDER[i], s = GL.sets[k], a = S[ak[i]] || 0;
    s.group.rotation.y = story ? setYaw(k, t) * D2R : 0;
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
    else if (s.idle) s.idle(dt);   // a hidden set may build in slices
  }
}

//#part lowK
// on a screen held sideways without the side panel (the panel below, the scene in a strip above it) a view may come
// closer and aim lower: v[10] and v[11] (LOW in the story), taken in full from 1.2 : 1 on (as GL.fit's strip)
const lowK = () => (GL.wide || GL.bare ? 0 : clamp(((GL.aspect || 1) - 0.6) / 0.6, 0, 1));
//#part applyCamera
// (v[7..9]: the target's shift clear of the side panel, FIT in the story; on a screen without a side panel it goes back)
function applyCamera(v) {
  const u = GL.wide && !GL.bare ? 0 : 1, L = lowK(), lk = 1 + ((v[10] || 1) - 1) * L;
  viewDir(v, _vd); _vt.set(v[3] - u * (v[7] || 0), v[4] - u * (v[8] || 0) + L * (v[11] || 0), v[5] - u * (v[9] || 0));
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * (GL.fit || 1) * narrowK() * lk);
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
//#part lazy
const lazy = (d, dz) => Math.sign(d) * Math.max(0, Math.abs(d) - dz);
//#part track
// turn o[x] towards g: the speed it wants grows with the error beyond the dead zone; its speed o[w] eases there
function track(o, x, w, g, dz, gain, top, dt) {
  const want = clamp(lazy(g - o[x], dz) * gain, -top, top);
  o[w] += (want - o[w]) * (1 - Math.exp(-dt * 4));
  o[x] += o[w] * dt;
}
//#part updateSets
// show each set as far as S fades it in, and let the visible ones update; in the story a set
// may be turned to meet the camera (see buildCamera)
function updateSets(S, t, dt, story) {
  let ak = updateSets.ak;   // (the names kept, an indexed loop: no garbage a frame, M5; made again if SET_ORDER grows or shrinks)
  if (!ak || ak.length !== SET_ORDER.length) ak = updateSets.ak = SET_ORDER.map(k => k + '_a');
  for (let i = 0; i < SET_ORDER.length; i++) {
    const k = SET_ORDER[i], s = GL.sets[k], a = S[ak[i]] || 0;
    s.group.rotation.y = story ? setYaw(k, t) * D2R : 0;
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
  }
}

//#part updateSets~3
// show each set as far as S fades it in, and let the visible ones update (the hidden ones idle); in the story a set
// may be turned to meet the camera (see buildCamera)
function updateSets(S, t, dt, story) {
  const hid = [];
  let ak = updateSets.ak;   // (the names kept, an indexed loop: no garbage a frame, M5; made again if SET_ORDER grows or shrinks)
  if (!ak || ak.length !== SET_ORDER.length) ak = updateSets.ak = SET_ORDER.map(k => k + '_a');
  for (let i = 0; i < SET_ORDER.length; i++) {
    const k = SET_ORDER[i], s = GL.sets[k], a = S[ak[i]] || 0;
    s.group.rotation.y = story ? setYaw(k, t) * D2R : 0;
    s.setAlpha(a);
    if (a > 0.003) s.update(S, t, dt);
    else { if (s.idle) hid.push(s); primeCheck(s); }   // a hidden set may build in slices (buildTurn, below), and is sent to the card when done (primeStep)
  }
  buildTurn(hid, dt);
  primeStep(dt);
}

//#part MOLS
// ================================================================ MODELS ==
// Protein models built by tools/mol/build.py (tools/mol/SPEC.md): one <name>.mol per model, its residue table and its
// looks (surface and cartoon, three levels of detail each; balls drawn from the table). MOLS.m[name] is the parsed
// file ({ head, res, geo }), or { pend: true } while it loads, or { err } if it could not be had.
const MOLS = { m: {}, px: 600, frame: -1 };
//#part molLoad
// starts fetching models; urlOf gives a file's address (in a package f => pkgUrl('models/' + f)). Calling it again for
// a model asked for before does nothing, so a set's prep may call it every time: molReady(urlOf, names) is true once
// all of them have come (or failed), for SETS.x.prep, which buildSet runs again until it is
function molLoad(urlOf, names) {
  for (const n of names) {
    if (MOLS.m[n]) continue;
    const m = MOLS.m[n] = { pend: true };
    fetch(urlOf(n + '.mol')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => Object.assign(m, molParse(b), { pend: false }))
      .catch(e => { m.pend = false; m.err = String(e); console.warn(`model ${n} not loaded: ${e}`); });
  }
}
const molWait = () => Object.values(MOLS.m).some(m => m.pend);
const molReady = (urlOf, names) => { molLoad(urlOf, names); return !names.some(n => MOLS.m[n].pend); };
//#part molParse
// a .mol file: 'MOL1', the format's version and the header's length (uint32 each), the header (JSON: each array's
// offset into the data after it), the data. Views on the file's own buffer: nothing is copied
function molParse(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x314c4f4d) throw new Error('not a .mol file');
  if (dv.getUint32(4, true) > 1) throw new Error('a newer .mol format: update the app');
  const n = dv.getUint32(8, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, n))), o = 12 + n;
  const at = (T, off, len) => new T(buf, o + off, len), R = head.res, N = R.n;
  const res = { n: N, chain: at(Uint8Array, R.chain, N), num: at(Int32Array, R.num, N), one: at(Uint8Array, R.one, N),
    kind: at(Uint8Array, R.kind, N), ss: at(Uint8Array, R.ss, N), dom: at(Uint8Array, R.dom, N), pos: at(Float32Array, R.pos, 3 * N),
    col: at(Uint8Array, R.col, 4 * N), chains: head.chains, domains: head.domains };
  return { head, res, at, geo: {} };
}
// one look's level of detail as a BufferGeometry (made once, shared): positions int16 (the mesh's own scale and
// position turn them back into angstroms), normals oct-encoded int8, colour and ambient occlusion uint8, residue uint16
function molGeo(m, look, lod) {
  const k = look + lod;
  if (m.geo[k]) return m.geo[k];
  const L = m.head.looks[look][lod], g = new THREE.BufferGeometry(), at = m.at;
  g.setAttribute('position', new THREE.BufferAttribute(at(Int16Array, L.pos, 3 * L.v), 3));
  g.setAttribute('aN', new THREE.BufferAttribute(at(Int8Array, L.nrm, 2 * L.v), 2, true));
  g.setAttribute('aCol', new THREE.BufferAttribute(at(Uint8Array, L.col, 4 * L.v), 4, true));
  g.setAttribute('aRes', new THREE.BufferAttribute(at(Uint16Array, L.res, L.v), 1));
  g.setIndex(new THREE.BufferAttribute(at(L.i32 ? Uint32Array : Uint16Array, L.idx, 3 * L.t), 1));
  g.computeBoundingSphere();
  return (m.geo[k] = g);
}
//#part molMaterial
// The models' one material (every look): sky light times the baked ambient occlusion, a key light from the scene's
// sun (LV, where the story has it), a little specular and a soft rim; a highlighted residue range glows (uHi: first and
// last residue index, uHiC its colour, uHiK its strength). The set's fade (uA) as the kit's: see-through and no depth
// written only while it fades. opts.balls: the instanced balls (a unit sphere, each instance a residue)
function molMaterial(set, opts = {}) {
  const lv = typeof LV !== 'undefined' ? LV : new THREE.Vector3(-0.5, 0.6, 1).normalize();
  const m = new THREE.ShaderMaterial({
    defines: opts.balls ? { MOL_BALLS: 1 } : {},
    uniforms: { uA: set ? set.uA : { value: 1 }, uL: { value: lv }, uTime: K.U.uTime, uHi: { value: new THREE.Vector2(-1, -1) },
      uHiC: { value: new THREE.Color(1, 0.85, 0.35) }, uHiK: { value: 0 } },
    vertexShader: `
attribute vec2 aN; attribute vec4 aCol; attribute float aRes;
uniform vec2 uHi;
varying vec3 vC, vN, vW; varying float vAO, vHi;
vec3 octN(vec2 e) {
  vec3 v = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) v.xy = (1.0 - abs(v.yx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
  return normalize(v);
}
void main() {
#ifdef MOL_BALLS
  vec3 n = position;
#else
  vec3 n = octN(aN);
#endif
  vec4 p = vec4(position, 1.0);
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vec4 w = modelMatrix * p;
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
  vC = aCol.rgb; vAO = aCol.a;
#ifdef USE_INSTANCING_COLOR
  vC *= instanceColor;
#endif
  vHi = step(uHi.x - 0.5, aRes) * step(aRes, uHi.y + 0.5);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform float uA, uTime, uHiK; uniform vec3 uL, uHiC;
varying vec3 vC, vN, vW; varying float vAO, vHi;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), h = normalize(uL + v);
  float ao = vAO, nv = max(dot(n, v), 0.0);
  vec3 amb = mix(vec3(0.36, 0.33, 0.38), vec3(0.95, 0.97, 1.0), 0.5 + 0.5 * n.y) * (0.15 + 0.85 * ao) * 0.52;
  float dif = max(dot(n, uL), 0.0) * (0.45 + 0.55 * ao) * 0.62;
  float sp = pow(max(dot(n, h), 0.0), 40.0) * 0.16 * ao, rim = pow(1.0 - nv, 3.0) * 0.16 * ao;
  vec3 col = vC * (amb + dif + rim) + sp;
  float k = vHi * uHiK;
  col = mix(col, uHiC * (0.55 + 0.6 * ao), k * 0.55) + uHiC * k * (0.22 + 0.1 * sin(uTime * 4.0));
  gl_FragColor = vec4(col, uA);
}`,
  });
  const U = m.uniforms;
  Object.defineProperty(m, 'transparent', { configurable: true, get: () => U.uA.value < 0.999, set() {} });
  Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => U.uA.value > 0.97, set() {} });
  if (set) set.mats.push(m);
  return m;
}
//#part molMesh
// A model as a set shows it. opts: look ('surface', 'cartoon' or 'balls'), its size (width: scene units along its own
// x, its longest axis as built; or radius: of its bounding sphere; or scale: scene units per angstrom), lod ('auto',
// the default: by its size on screen, page or headset; or 0, 1, 2), lodPx (the auto choice's radii in pixels, [260, 70]),
// centred (true: its middle at the group's origin; false: where the entry's coordinates put it, for models built with
// orient: false). Returns { group, ok, s (scene units per angstrom), res (the residue table), find(chain, num),
// anchor(chain, num, v), setHighlight(from, to, colour, strength), lod() }; a model that did not load gives an empty group
function molMesh(set, name, opts = {}) {
  const m = MOLS.m[name], look = opts.look || 'surface', group = new THREE.Group();
  const out = { group, ok: false, s: 1, res: null, find: () => -1, anchor: (c, n, v) => v || new THREE.Vector3(), setHighlight() {}, lod: () => 0 };
  if (!m || !m.head || (look !== 'balls' && !m.head.looks[look])) return out;
  const H = m.head, R = m.res, s = opts.scale || (opts.radius ? opts.radius / H.radius : (opts.width || 1) / H.size[0]);
  const mat = molMaterial(set, { balls: look === 'balls' }), inner = new THREE.Group(), C = H.centre;
  inner.scale.setScalar(s);
  if (opts.centred !== false) inner.position.set(-C[0] * s, -C[1] * s, -C[2] * s);
  group.add(inner);
  const levels = [0, 1, 2].map(i => {
    if (look === 'balls') return molBalls(m, mat, i);
    const o = new THREE.Mesh(molGeo(m, look, i), mat);
    o.position.fromArray(H.q.off); o.scale.setScalar(H.q.scale);
    return o;
  });
  let cur = opts.lod === undefined || opts.lod === 'auto' ? -1 : K.clamp(opts.lod | 0, 0, 2);
  if (cur >= 0) inner.add(levels[cur]);
  else {
    const L = new THREE.LOD(), px = opts.lodPx || [260, 70], c = new THREE.Vector3(), e = new THREE.Vector3();
    levels.forEach((o, i) => L.addLevel(o, i));
    cur = 1;
    // (THREE.LOD's own distances know nothing of scale: the level comes from the model's radius on screen, with a
    // margin so it does not flicker between two)
    L.update = cam => {
      molPx();
      c.fromArray(C).applyMatrix4(L.matrixWorld); e.setFromMatrixPosition(cam.matrixWorld);
      const r = H.radius * L.matrixWorld.getMaxScaleOnAxis(), d = Math.max(c.distanceTo(e) - r * 0.5, r * 0.2, 1e-4);
      const p = r / d * cam.projectionMatrix.elements[5] * MOLS.px;
      cur = p > px[0] * (cur === 0 ? 0.88 : 1) ? 0 : p > px[1] * (cur <= 1 ? 0.88 : 1) ? 1 : 2;
      levels.forEach((o, i) => { o.visible = i === cur; });
    };
    inner.add(L);
  }
  // a residue's index in the table (chain null: the first); a number not in the model: the one before it (after: after)
  const _f = (chain, num, after) => {
    const ci = H.chains.indexOf(chain == null ? H.chains[0] : String(chain));
    let best = -1;
    for (let i = 0; i < R.n; i++) if (R.chain[i] === ci) {
      if (R.num[i] === num) return i;
      if (after ? R.num[i] > num && best < 0 : R.num[i] < num) best = i;
    }
    return best;
  };
  // a residue named 'B:60', or 60 (in the first chain)
  const idx = (x, after) => (typeof x === 'string' && x.includes(':') ? _f(x.split(':')[0], parseInt(x.split(':')[1], 10), after) : _f(null, +x, after));
  Object.assign(out, {
    ok: true, s, res: R, mat, levels, find: _f, lod: () => cur,
    // a residue's place (its alpha carbon, or phosphate) in the group's frame, scene units
    anchor(chain, num, v = new THREE.Vector3()) {
      const i = _f(chain, num);
      if (i < 0) return v.set(0, 0, 0);
      return v.set(R.pos[3 * i], R.pos[3 * i + 1], R.pos[3 * i + 2]).multiplyScalar(s).add(inner.position);
    },
    // light up residues from..to ('A:60', 'A:152'; or numbers in the first chain); from null: none
    setHighlight(from, to, colour, strength = 1) {
      const U = mat.uniforms;
      if (from == null) { U.uHiK.value = 0; return; }
      U.uHi.value.set(idx(from, true), idx(to == null ? from : to));
      if (colour) U.uHiC.value.set(colour);
      U.uHiK.value = strength;
    },
  });
  return out;
}
// half the view's height in pixels (a headset's eye, or the page's drawing buffer), once a frame
function molPx() {
  const r = typeof GL !== 'undefined' && GL.renderer;
  if (!r || MOLS.frame === r.info.render.frame) return;
  MOLS.frame = r.info.render.frame;
  MOLS.px = r.xr.isPresenting && typeof XR !== 'undefined' && XR.viewH ? XR.viewH / 2 : r.getDrawingBufferSize(new THREE.Vector2()).y / 2;
}
// the balls: one instanced sphere per residue (alpha carbon or phosphate; nucleotides bigger), detail by level
function molBalls(m, mat, lod) {
  const R = m.res, n = R.n, geo = new THREE.IcosahedronGeometry(1, 2 - lod);
  const o = new THREE.InstancedMesh(geo, mat, n), M = new THREE.Matrix4(), id = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = R.kind[i] === 1 ? 3.0 : R.kind[i] === 2 ? 1.8 : 2.3;
    M.makeScale(r, r, r).setPosition(R.pos[3 * i], R.pos[3 * i + 1], R.pos[3 * i + 2]);
    o.setMatrixAt(i, M); id[i] = i;
  }
  geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(R.col, 4, true));
  geo.setAttribute('aRes', new THREE.InstancedBufferAttribute(id, 1));
  o.frustumCulled = false;
  return o;
}
//#part molInstanced
// many copies of one model in one draw (a crowd): opts look ('surface'), lod (2), count, and its size as for molMesh
// (width, radius or scale). Returns { mesh, s, setAt(i, pos, quat, k) } (k: that copy's size, 1 by default); each copy
// may be tinted with mesh.setColorAt (multiplies the model's own colours)
function molInstanced(set, name, opts = {}) {
  const m = MOLS.m[name], look = opts.look || 'surface', n = opts.count || 1;
  if (!m || !m.head || !m.head.looks[look]) return { mesh: new THREE.Group(), s: 1, setAt() {} };
  const H = m.head, s = opts.scale || (opts.radius ? opts.radius / H.radius : (opts.width || 1) / H.size[0]);
  const mesh = new THREE.InstancedMesh(molGeo(m, look, opts.lod === undefined ? 2 : opts.lod), molMaterial(set), n);
  mesh.frustumCulled = false;   // (three.js r128 culls an instanced mesh by its geometry alone)
  const B = new THREE.Matrix4().makeScale(H.q.scale, H.q.scale, H.q.scale)
    .setPosition(H.q.off[0] - H.centre[0], H.q.off[1] - H.centre[1], H.q.off[2] - H.centre[2]);
  const M = new THREE.Matrix4(), S = new THREE.Vector3();
  return { mesh, s, setAt(i, pos, quat, k = 1) {
    mesh.setMatrixAt(i, M.compose(pos, quat, S.setScalar(s * k)).multiply(B));
    mesh.instanceMatrix.needsUpdate = true;
  } };
}
//#part molCoarse
// A model's coarse balls, the far look of a molecule crowd (MOLC): [[x, y, z, r], ...] in angstroms about the model's
// middle (head.centre, where molInstanced and MOLC put a copy's place). The file's own list where tools/mol/build.py
// wrote one (head.coarse); else fitted here once and kept on the model (m.coarse), in a load step: the residues'
// anchors (alpha carbon or phosphate) grouped by k-means (k = residues / 25, kept within 6 and 25; 30 rounds, the
// starting middles every (n / k)th residue, ties to the lower group), each ball at its group's mean, its radius the
// group's root-mean-square distance from it plus 2.4 A: as build.py fits them, and as ppicell's src/data/gen_structs.py
// fitted PPI_STRUCTS. k: a count of one's own (then always fitted). A model that did not load gives []
function molCoarse(m, k) {
  if (!m || !m.res) return [];
  if (!k && m.coarse) return m.coarse;
  if (!k && Array.isArray(m.head.coarse) && m.head.coarse.length) return (m.coarse = m.head.coarse.map(b => [+b[0], +b[1], +b[2], +b[3]]));
  const R = m.res, n = R.n, C = m.head.centre, P = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) P[3 * i + a] = R.pos[3 * i + a] - C[a];
  const out = molFit(P, n, k || Math.max(6, Math.min(25, Math.floor(n / 25))));
  if (!k) m.coarse = out;
  return out;
}
// (the k-means: P the points (3n), the balls rounded to a hundredth of an angstrom, as the file keeps them)
function molFit(P, n, k) {
  k = Math.max(1, Math.min(k, n));
  const c = new Float64Array(3 * k), g = new Int32Array(n), s = new Float64Array(4 * k);
  for (let j = 0; j < k; j++) for (let a = 0; a < 3; a++) c[3 * j + a] = P[3 * Math.floor(j * n / k) + a];
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < n; i++) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < k; j++) { const x = P[3 * i] - c[3 * j], y = P[3 * i + 1] - c[3 * j + 1], z = P[3 * i + 2] - c[3 * j + 2], d = x * x + y * y + z * z; if (d < bd) { bd = d; best = j; } }
      g[i] = best;
    }
    s.fill(0);
    for (let i = 0; i < n; i++) { const j = g[i]; s[4 * j] += P[3 * i]; s[4 * j + 1] += P[3 * i + 1]; s[4 * j + 2] += P[3 * i + 2]; s[4 * j + 3]++; }
    for (let j = 0; j < k; j++) if (s[4 * j + 3]) for (let a = 0; a < 3; a++) c[3 * j + a] = s[4 * j + a] / s[4 * j + 3];
  }
  const r2 = new Float64Array(k), out = [], rd = v => Math.round(v * 100) / 100;
  for (let i = 0; i < n; i++) { const j = g[i], x = P[3 * i] - c[3 * j], y = P[3 * i + 1] - c[3 * j + 1], z = P[3 * i + 2] - c[3 * j + 2]; r2[j] += x * x + y * y + z * z; }
  for (let j = 0; j < k; j++) if (s[4 * j + 3]) out.push([rd(c[3 * j]), rd(c[3 * j + 1]), rd(c[3 * j + 2]), rd(Math.sqrt(r2[j] / s[4 * j + 3]) + 2.4)]);
  return out;
}
//#part BALLD
// ========================================================= BALLS DRAWN ==
// Many balls in one draw (docs/details-to-agree-2026-12-06.md, 1; tools/packages/DRAWING.md, "What drawlab measured"):
// each ball one point shaded as a lit sphere with its true depth (an impostor, as ppicell's BALLS.mat draws its crowds:
// held 200,000 at the bench's fixed view and 100,000 near and inside on a Quest 3), or, as a choice, an indexed
// icosphere copied by the graphics card (20 triangles: held 30,000; 80: 10,000). Per ball its middle, radius and
// colour; the alpha of its colour shows it (255), hides it (0) or fades it by a dither pattern between (1 to 127: that
// share of 128 shown; 128 to 254: the share the other half of the pattern shows, so a ball fading out at b and another
// fading in at 255 - b cover the pixels once between them: MOLC's cross-fade), with no sort and depth written as for
// any solid. Moving balls is writing into the same array and saying which range changed (moved): no new buffer. The
// pick (a world ray -> the ball it meets first) walks a grid of cells built only when a pick comes after a move, never
// each frame by itself. Reads story globals only with typeof (GL, XR, DRAW), so the studio can take it too; needs
// nothing but three.js.
// BALLD.make(o) -> balls; o: { n (the most balls), count (drawn, n), way ('imp' | 'ico20' | 'ico80', 'imp'), ball
//   (Float32Array(4n) of x, y, z, r to draw from, else its own), col (Uint8Array(4n) of RGBA bytes, else its own, every
//   ball color), color ([r, g, b] 0..1, [0.7, 0.75, 0.8]), set (a kit set: its fade uA, its mats list), renderer
//   (GL.renderer), budget (fields over DRAW's), name, order (renderOrder) }
// balls: { group (add it to the scene: the balls are in its frame), ball, col (the arrays: write, then moved or
//   tinted), set(i, x, y, z, r), color(i, r, g, b) (0..1; the alpha kept), show(i, a) (the alpha byte), moved(first,
//   count) and tinted(first, count, later) (what changed since the last frame; no arguments: all; later: kept as a span
//   until send), send(win) (once a frame: the spans kept, those within win balls (16,384) of where the last call stopped,
//   handed over as one range; the rest wait), waiting(), count(k), way(w) (another way: built once, its buffers its own),
//   pick(origin, dir) -> { i (-1: none), t (world units along dir) }, stats() { balls, way, draws, points, tris, grid },
//   over(near) (what is past the budget, as text; near: the near and inside numbers), objects() (each way's object
//   built), dispose() (a set's own dispose calls it) }
// Limits: an impostor is a point, so it is clipped by its middle (a ball whose middle leaves the eye's view goes at once,
// and from inside a ball nothing of it shows) and no larger than the chip's largest point (1,023 px on a Quest 3, read
// from the context): nearer than that it draws smaller than it is, its depth that of the smaller ball. Balls seen that
// close, or from inside, are drawn the ico way. A way is built when way() first asks for it, but its program is compiled
// and its buffers sent only when it first draws (a frame's hitch of tens of ms on a Quest the first time a way shows: warm
// it in a load step, or flip ways only between scenes). The pick's grid is built in the pick that comes first after a
// move, all of it (two passes over every ball, hidden ones too: about 30 ms headless for 200,000): pick sets that stand
// still, or do not pick in a frame after a move.
// Colours, moves and counts: write into ball and col, then say the range (moved, tinted): three.js sends one range a
// buffer a frame, so two ranges far apart send everything between them; for a few balls scattered through a large array
// every frame use tinted(first, count, true) and send() once a frame.
// DRAW's numbers (filled into DRAW where it has none of its own, so a story may set them first): balls 200,000 and
// ballsNear 100,000 (impostors), spheres20 30,000, spheres80 10,000 (each the top rung drawlab held 120 Hz on a
// Quest 3).
const BALLD = (() => {
  const DEF = { balls: 200000, ballsNear: 100000, spheres20: 30000, spheres80: 10000 };
  const budget = o => {
    const D = typeof DRAW === 'object' && DRAW ? DRAW : null;
    if (D) for (const k in DEF) if (D[k] === undefined) D[k] = DEF[k];
    return Object.assign({}, DEF, D || {}, (o && o.budget) || {});
  };
  // the chip's largest point, once a renderer
  const MAXPT = new WeakMap();
  const maxPt = r => { if (!r) return 1023; if (!MAXPT.has(r)) { const p = r.getContext().getParameter(r.getContext().ALIASED_POINT_SIZE_RANGE); MAXPT.set(r, p && p[1] ? p[1] : 64); } return MAXPT.get(r); };
  // half the eye's height in pixels: a headset's eye (XR.viewH, the engine's), its session's frame buffer, or the
  // page's
  const V2 = new THREE.Vector2();
  const halfH = r => {
    if (!r) return 400;
    if (r.xr && r.xr.isPresenting) {
      if (typeof XR !== 'undefined' && XR && XR.viewH) return XR.viewH / 2;
      const s = r.xr.getSession && r.xr.getSession(), bl = s && s.renderState && s.renderState.baseLayer;
      if (bl && bl.framebufferHeight) return bl.framebufferHeight / 2;
    }
    return r.getDrawingBufferSize(V2).y / 2;
  };
  // an indexed icosphere of radius 1 (detail 0: 12 vertices, 20 triangles; 1: 42 and 80), its normals its positions
  // (three.js r128's own repeats each corner per face, five times the vertex work)
  const ICO = {};
  function ico(detail) {
    if (ICO[detail]) return ICO[detail];
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < detail; d++) {
      const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { const v = [0, 1, 2].map(i => V[a][i] + V[b][i]), l = Math.hypot(v[0], v[1], v[2]); V.push(v.map(x => x / l)); mid.set(k, V.length - 1); } return mid.get(k); };
      F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
    }
    return (ICO[detail] = { pos: new Float32Array([].concat(...V)), idx: new Uint16Array([].concat(...F)), tris: F.length, verts: V.length });
  }
  // the fade's dither (a 4 x 4 Bayer pattern from the pixel's place) and the alpha byte's meaning; the same text in
  // MOLC
  const DITHER = `
float balB2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float balDith() { vec2 a = gl_FragCoord.xy; return balB2(0.5 * a) * 0.25 + balB2(a) + 1.0 / 32.0; }
bool balHide(float v) { if (v > 254.5) return false; float d = balDith(); return v < 127.5 ? d >= v / 128.0 : d < (255.0 - v) / 128.0; }
`;
  // the light: the impostor's, in the eye's frame (ppicell's BALLS.mat), so the two ways look alike
  const SHADE = `
vec3 balShade(vec3 c, vec3 n, float nv) {
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float diff = max(dot(n, L), 0.0), spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0), rim = pow(1.0 - nv, 2.0);
  return c * (0.42 + 0.62 * diff) * (0.78 + 0.22 * nv) + 0.22 * spec + 0.18 * rim * c;
}
`;
  const IMP_V = `
attribute float aRad; attribute vec4 aCol;
uniform float uHalf, uMaxPt;
varying vec3 vC, vP; varying float vR, vV;
void main() {
  vV = floor(aCol.a * 255.0 + 0.5);
  if (aRad <= 0.0 || vV < 0.5) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float r = aRad * length(modelViewMatrix[0].xyz);
  gl_Position = projectionMatrix * mv;
  float want = 2.0 * r * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-4), size = clamp(want, 1.0, uMaxPt);
  gl_PointSize = size;
  // (past the chip's largest point the disc is drawn smaller than the ball: its depth then that of the smaller ball it
  // shows, so what is drawn and what is written to depth agree)
  vC = aCol.rgb; vP = mv.xyz; vR = r * min(1.0, size / max(want, 1e-6));
}`;
  const IMP_F = `
uniform float uA; uniform mat4 projectionMatrix;   // (three.js declares it only in the vertex shader)
varying vec3 vC, vP; varying float vR, vV;
${DITHER}${SHADE}
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; c.y = -c.y;
  float d2 = dot(c, c);
  if (d2 > 1.0 || uA < 0.004 || balHide(vV)) discard;
  vec3 n = vec3(c, sqrt(1.0 - d2));
  vec4 clip = projectionMatrix * vec4(vP + n * vR, 1.0);
  gl_FragDepthEXT = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(balShade(vC, n, n.z), uA);
}`;
  const ICO_V = `
attribute vec4 aBall, aCol;
varying vec3 vC, vN, vP; varying float vV;
void main() {
  vV = floor(aCol.a * 255.0 + 0.5);
  if (aBall.w <= 0.0 || vV < 0.5) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  vec4 mv = modelViewMatrix * vec4(aBall.xyz + position * aBall.w, 1.0);
  vN = normalize(mat3(modelViewMatrix) * position); vP = mv.xyz; vC = aCol.rgb;
  gl_Position = projectionMatrix * mv;
}`;
  const ICO_F = `
uniform float uA;
varying vec3 vC, vN, vP; varying float vV;
${DITHER}${SHADE}
void main() {
  if (uA < 0.004 || balHide(vV)) discard;
  vec3 n = normalize(vN);
  gl_FragColor = vec4(balShade(vC, n, max(dot(n, normalize(-vP)), 0.0)), uA);
}`;
  // (see-through only while the set fades, and then writing no depth, as ppicell's balls and the kit's materials)
  function material(o, imp) {
    const set = o.set, U = { uA: set && set.uA ? set.uA : { value: 1 }, uHalf: { value: 400 }, uMaxPt: { value: 1023 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: imp ? IMP_V : ICO_V, fragmentShader: imp ? IMP_F : ICO_F, extensions: imp ? { fragDepth: true } : {} });
    Object.defineProperty(m, 'transparent', { configurable: true, get: () => U.uA.value < 0.999, set() {} });
    Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => U.uA.value >= 0.999, set() {} });
    if (set && set.mats) set.mats.push(m);
    return m;
  }
  function make(o) {
    o = o || {};
    const n = Math.max(1, o.n | 0), B = budget(o), r = o.renderer || (typeof GL !== 'undefined' && GL && GL.renderer) || null;
    const ball = o.ball || new Float32Array(4 * n), col = o.col || new Uint8Array(4 * n);
    if (!o.col) { const c = o.color || [0.7, 0.75, 0.8]; for (let i = 0; i < n; i++) { col[4 * i] = Math.round(255 * c[0]); col[4 * i + 1] = Math.round(255 * c[1]); col[4 * i + 2] = Math.round(255 * c[2]); col[4 * i + 3] = 255; } }
    const group = new THREE.Group();
    group.name = o.name || 'balls';
    let cnt = Math.max(0, Math.min(n, o.count === undefined ? n : o.count | 0)), cur = null, dead = false;
    const ways = {};
    // (a way's object, made the first time it is asked for: the impostors' points read ball as position and radius
    // interleaved; the spheres' instances read it as one vec4. Their own buffers on the chip; the arrays shared)
    function build(w) {
      if (ways[w]) return ways[w];
      const imp = w === 'imp', mat = material(o, imp);
      let obj, geo, ib;
      if (imp) {
        geo = new THREE.BufferGeometry(); ib = new THREE.InterleavedBuffer(ball, 4);
        geo.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); geo.setAttribute('aRad', new THREE.InterleavedBufferAttribute(ib, 1, 3));
        obj = new THREE.Points(geo, mat);
      } else {
        const I = ico(w === 'ico80' ? 1 : 0);
        geo = new THREE.InstancedBufferGeometry(); ib = new THREE.InstancedInterleavedBuffer(ball, 4, 1);
        geo.setIndex(new THREE.BufferAttribute(I.idx, 1)); geo.setAttribute('position', new THREE.BufferAttribute(I.pos, 3));
        geo.setAttribute('aBall', new THREE.InterleavedBufferAttribute(ib, 4, 0));
        obj = new THREE.Mesh(geo, mat);
        obj.userData.tris = I.tris;
      }
      const ca = imp ? new THREE.BufferAttribute(col, 4, true) : new THREE.InstancedBufferAttribute(col, 4, true);
      geo.setAttribute('aCol', ca);
      // (the first upload is of the whole buffer, whatever range was asked before it: the ranges start afresh after it)
      ib.onUpload(() => { ib.clearUpdateRanges(); }); ca.onUpload(() => { ca.clearUpdateRanges(); });
      obj.frustumCulled = false; obj.renderOrder = o.order | 0; obj.name = group.name + ':' + w; obj.visible = false;
      const W = ways[w] = { w, obj, geo, ib, ca, mat, imp, tris: obj.userData.tris || 0 };
      // (the points' scale before each draw, from the renderer's size: never the camera's pose)
      if (imp) obj.onBeforeRender = rr => { mat.uniforms.uHalf.value = halfH(rr); mat.uniforms.uMaxPt.value = maxPt(rr); };
      group.add(obj);
      return W;
    }
    // (a range changed, told to a way's buffer at once: three.js hands a buffer over as it walks the scene, before any
    // object's onBeforeRender, and clears its ranges once it has; two ranges before then are both sent (r128, through
    // three-compat.js: joined into one stretch). Every built way is told, the hidden ones too: r187 keeps the ranges of one
    // not drawn until it is, and three-compat.js folds them into one stretch past 16)
    const mark = (buf, a, b) => { buf.addUpdateRange(4 * a, 4 * (b - a)); buf.needsUpdate = true; };
    function show(w) {
      const W = build(w);
      for (const k in ways) ways[k].obj.visible = ways[k] === W && cnt > 0;
      cur = W; count(cnt);
      return w;
    }
    function count(k) {
      cnt = Math.max(0, Math.min(n, k | 0));
      if (cur) { if (cur.imp) cur.geo.setDrawRange(0, cnt); else cur.geo.instanceCount = cnt; cur.obj.visible = cnt > 0 && !dead; }
      return cnt;
    }
    let stale = true;
    function moved(a, c) {
      a = a === undefined ? 0 : Math.max(0, a | 0); const b = c === undefined ? n : Math.min(n, a + (c | 0));
      if (b <= a) return;
      for (const k in ways) mark(ways[k].ib, a, b);
      stale = true;
    }
    // (colours sent: at once, as one range joined with any other not yet handed over; or later (a few balls scattered
    // through the array, every frame), kept as spans that send() hands over a window at a time, so a few far apart never
    // send the whole array in a frame)
    const spans = [];
    let cur0 = 0;
    function tinted(a, c, later) {
      if (a === undefined && c === undefined) spans.length = 0;   // (everything: whatever waited goes with it)
      a = a === undefined ? 0 : Math.max(0, a | 0); const b = c === undefined ? n : Math.min(n, a + (c | 0));
      if (b <= a) return;
      if (later) { spans.push(a, b); return; }
      for (const k in ways) mark(ways[k].ca, a, b);
    }
    // the spans waiting, those inside a window of win balls from the first one at or past where the last call stopped (or
    // the first of all), as one range; the rest wait for the next call (once a frame). The next call starts at least a
    // window further on, so spans that keep coming just ahead never hold the others back: a span waits at most about
    // twice n / win calls. -> spans still waiting
    function send(win) {
      if (!spans.length) return 0;
      win = Math.max(1, win || 16384);
      let lo = Infinity, lo0 = Infinity;
      for (let k = 0; k < spans.length; k += 2) { const a = spans[k]; if (a < lo0) lo0 = a; if (a >= cur0 && a < lo) lo = a; }
      if (lo === Infinity) lo = lo0;
      const lim = lo + win;
      let hi = lo, w = 0;
      for (let k = 0; k < spans.length; k += 2) {
        const a = spans[k], b = spans[k + 1];
        if (a >= lo && a < lim) { if (b > hi) hi = b; } else { spans[w++] = a; spans[w++] = b; }
      }
      spans.length = w;
      for (const k in ways) mark(ways[k].ca, lo, hi);
      cur0 = Math.max(hi, lim);
      return w / 2;
    }
    const set = (i, x, y, z, rr) => { ball[4 * i] = x; ball[4 * i + 1] = y; ball[4 * i + 2] = z; ball[4 * i + 3] = rr; };
    const color = (i, R, G, Bc) => { col[4 * i] = Math.round(255 * R); col[4 * i + 1] = Math.round(255 * G); col[4 * i + 2] = Math.round(255 * Bc); };
    const showBall = (i, a) => { col[4 * i + 3] = a; };
    // ---- the pick grid: cells of one size over the drawn balls' box (each at least a ball across, about four balls a
    // cell, at most 2 million cells), every ball listed in each cell its box touches; a ray walks the cells in its
    // order (a 3D digital differential analyser) and stops at the first cell whose far side lies past the nearest ball
    // met
    let G = null;
    function grid() {
      const N = cnt, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      let maxR = 0, m = 0;
      for (let i = 0; i < N; i++) { const rr = ball[4 * i + 3]; if (!(rr > 0)) continue; m++; if (rr > maxR) maxR = rr; for (let a = 0; a < 3; a++) { const v = ball[4 * i + a]; if (v - rr < lo[a]) lo[a] = v - rr; if (v + rr > hi[a]) hi[a] = v + rr; } }
      if (!m) return { m: 0 };
      const ext = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], vol = Math.max(1e-30, ext[0] * ext[1] * ext[2]);
      let c = Math.max(2 * maxR, Math.cbrt(vol / m * 4), 1e-9);
      let d = ext.map(e => Math.max(1, Math.ceil(e / c)));
      while (d[0] * d[1] * d[2] > 2097152) { c *= 1.26; d = ext.map(e => Math.max(1, Math.ceil(e / c))); }
      const nc = d[0] * d[1] * d[2], start = G && G.start && G.start.length >= nc + 1 ? G.start : new Uint32Array(nc + 1);
      start.fill(0, 0, nc + 1);
      const cl = (v, a) => Math.max(0, Math.min(d[a] - 1, Math.floor((v - lo[a]) / c)));
      let total = 0, items = null, fill = null;
      // (twice over the balls: counting each cell's, then listing them)
      for (let pass = 0; pass < 2; pass++) {
        if (pass) {
          for (let k = 0; k < nc; k++) start[k + 1] += start[k];
          items = G && G.items && G.items.length >= total ? G.items : new Uint32Array(total);
          fill = G && G.fill && G.fill.length >= nc ? G.fill : new Uint32Array(nc);
          fill.set(start.subarray(0, nc));
        }
        for (let i = 0; i < N; i++) {
          const x = ball[4 * i], y = ball[4 * i + 1], z = ball[4 * i + 2], rr = ball[4 * i + 3];
          if (!(rr > 0)) continue;
          const x0 = cl(x - rr, 0), x1 = cl(x + rr, 0), y0 = cl(y - rr, 1), y1 = cl(y + rr, 1), z0 = cl(z - rr, 2), z1 = cl(z + rr, 2);
          for (let gz = z0; gz <= z1; gz++) for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
            const k = gx + d[0] * (gy + d[1] * gz);
            if (pass) items[fill[k]++] = i; else { start[k + 1]++; total++; }
          }
        }
      }
      return { m, lo, c, d, start, items, fill, total, cells: nc };
    }
    // (nothing made per pick: no garbage)
    const M4 = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(), res = { i: -1, t: Infinity };
    const o3 = [0, 0, 0], d3 = [0, 0, 0], cell = [0, 0, 0], step = [0, 0, 0], tMax = [0, 0, 0], tDel = [0, 0, 0];
    function pick(origin, dir) {
      res.i = -1; res.t = Infinity;
      if (dead || !cnt) return res;
      if (stale || !G || G.n !== cnt) { G = grid(); G.n = cnt; stale = false; }
      if (!G.m) return res;
      group.updateWorldMatrix(true, false);
      M4.copy(group.matrixWorld).invert();
      O.copy(origin).applyMatrix4(M4); D.copy(origin).add(dir).applyMatrix4(M4).sub(O);
      const k2 = D.length() / (dir.length() || 1);   // (local units a world unit along the ray)
      D.normalize();
      const lo = G.lo, c = G.c, d = G.d, start = G.start, items = G.items;
      o3[0] = O.x; o3[1] = O.y; o3[2] = O.z; d3[0] = D.x; d3[1] = D.y; d3[2] = D.z;
      // (where the ray enters and leaves the grid's box)
      let t0 = 0, t1 = Infinity;
      for (let a = 0; a < 3; a++) {
        const L = lo[a], H = lo[a] + d[a] * c;
        if (Math.abs(d3[a]) < 1e-12) { if (o3[a] < L || o3[a] > H) return res; continue; }
        let ta = (L - o3[a]) / d3[a], tb = (H - o3[a]) / d3[a];
        if (ta > tb) { const t = ta; ta = tb; tb = t; }
        if (ta > t0) t0 = ta; if (tb < t1) t1 = tb;
      }
      if (t0 > t1) return res;
      for (let a = 0; a < 3; a++) {
        const p = o3[a] + d3[a] * t0;
        cell[a] = Math.max(0, Math.min(d[a] - 1, Math.floor((p - lo[a]) / c)));
        step[a] = d3[a] > 0 ? 1 : d3[a] < 0 ? -1 : 0;
        tDel[a] = step[a] ? c / Math.abs(d3[a]) : Infinity;
        tMax[a] = step[a] ? (lo[a] + (cell[a] + (step[a] > 0 ? 1 : 0)) * c - o3[a]) / d3[a] : Infinity;
      }
      let bi = -1, bt = Infinity;
      for (;;) {
        const k = cell[0] + d[0] * (cell[1] + d[1] * cell[2]);
        for (let q = start[k], e = start[k + 1]; q < e; q++) {
          const i = items[q];
          if (col[4 * i + 3] === 0) continue;   // (a hidden ball is not picked)
          const px = ball[4 * i] - o3[0], py = ball[4 * i + 1] - o3[1], pz = ball[4 * i + 2] - o3[2], rr = ball[4 * i + 3];
          const tp = px * d3[0] + py * d3[1] + pz * d3[2], q2 = px * px + py * py + pz * pz - tp * tp;
          if (q2 > rr * rr) continue;
          const h = Math.sqrt(rr * rr - q2);
          if (tp + h < 0) continue;
          const tt = Math.max(0, tp - h);
          if (tt < bt || (tt === bt && i < bi)) { bt = tt; bi = i; }
        }
        const a = tMax[0] < tMax[1] ? (tMax[0] < tMax[2] ? 0 : 2) : (tMax[1] < tMax[2] ? 1 : 2), exit = tMax[a];
        if (bi >= 0 && bt <= exit) break;
        if (exit > t1) break;
        cell[a] += step[a];
        if (cell[a] < 0 || cell[a] >= d[a]) break;
        tMax[a] += tDel[a];
      }
      res.i = bi; res.t = bi >= 0 ? bt / k2 : Infinity;
      return res;
    }
    const stats = () => ({ balls: cnt, way: cur ? cur.w : null, draws: cur && cnt > 0 && !dead ? 1 : 0, points: cur && cur.imp ? cnt : 0, tris: cur && !cur.imp ? cnt * cur.tris : 0, grid: G && G.m ? { cells: G.cells, listed: G.total } : null });
    function over(near) {
      const w = cur ? cur.w : 'imp', key = w === 'ico20' ? 'spheres20' : w === 'ico80' ? 'spheres80' : near ? 'ballsNear' : 'balls';
      return cnt > B[key] ? [`${key} ${cnt} > ${B[key]}`] : [];
    }
    function dispose() {
      dead = true;
      for (const k in ways) { const W = ways[k]; W.geo.dispose(); W.mat.dispose(); if (o.set && o.set.mats) { const j = o.set.mats.indexOf(W.mat); if (j >= 0) o.set.mats.splice(j, 1); } }
      if (group.parent) group.parent.remove(group);
    }
    show(o.way || 'imp');
    return { group, ball, col, n, budget: B, set, color, show: showBall, moved, tinted, send, waiting: () => spans.length / 2, count, way: show, pick, stats, over, dispose, objects: () => Object.values(ways).map(W => W.obj) };
  }
  return { make, ico, DEF, DITHER, SHADE };
})();
//#part MOLC
// ======================================================= MOLECULE CROWDS ==
// Many molecules of a few kinds at three distances (docs/details-to-agree-2026-12-06.md, 1, "To agree" 2; drawlab's
// numbers on a Quest 3): far, each its coarse balls (molCoarse: 6 to 25), all of them one draw through BALLD (20,000
// molecules held, 235,810 points); middle, the low-detail surface (level 2 of its .mol), copied by the graphics card,
// one draw a kind (3,000 held, about 1,000 k triangles; a second while some of that kind fade); near, the full surface
// (level 0) for the nearest few (100 held, 300 just missed). The level by the molecule's size on screen (its reach over
// its distance, in pixels, as molMesh chooses), with a margin each way (up past 1.1 of a threshold, down under 0.9), so
// it never flips at a boundary; and never more of a level than its budget: a level that is full takes no more, and its
// threshold rises (by 15 % a sweep) while it turns a molecule away, falling back (by 10 % a sweep) once there is room, so
// the nearest stay. A full level that turns none away keeps its threshold: a crowd settled with a level at its budget
// stays as it is while the eye is still (20 December 2026: it rose at once, the fades it set off, timed by the clock, left
// the levels where the frames' pace put them, so a seek's levels differed run to run). Where molTris cuts a level the
// same holds: the settle sends a level down what it kept past the cut under the sweep's line, a molecule turned away for
// triangles the near copies alone leave no room for counts for no rise (the middle's threshold rose without end), and
// the near's threshold falls back only while its own copies hold under 0.8 of molTris, as the middle's under 0.8 of all.
// Not every molecule each frame: a slice of them (o.slice, 2,048), in turn, so 20,000 take ten frames; settle() looks
// at all at once (on the first frame, after count(), and for a jump or a seek: its levels then as a crowd made there
// would have them).
// A level changes by a short cross-fade (o.fade, 0.3 s): the old look and the new drawn together through BALLD's
// dither, the new one on the pixels the old one leaves, so nothing is see-through or sorted and the depth is written;
// and the coarse balls are fitted to the residues, so the far look is about the surface's size: no pop. Only a fading
// surface draws through the dither (its kind's dithered copy, after the whole ones): a molecule shown whole is drawn by
// molMaterial's own program, which has no discard, so the chip can test depth before it shades (likely the cause, not
// measured apart: with one dithered copy for all, drawlab's 3,000 middle cost 11.03 against 8.35 ms a frame on a Quest 3;
// tools/packages/DRAWING.md). A molecule that turns back during its fade turns the fade round from where it stands, each
// look keeping the pixels it had (no jump, no flicker); one sent to a level with no slot free keeps the fade under way.
// Needs BALLD, MOLS and molParse (molGeo), molMaterial, molCoarse; DRAW where the story has it. Reads story globals
// only with typeof (GL, XR, DRAW, MOLS).
// Levels depend on what came before (the margins, the thresholds that rise and fall a sweep at a time, the fades), so a
// crowd played on and one jumped to may differ near a boundary: a set that seeks (a jump, a chapter, a scrub) calls
// settle(camera) there, which gives the levels a crowd made at that moment would have. A level can also be forced
// (o.level): every molecule wants it, no sweep runs, and only the budgets send some a level down (drawlab's scenes).
// MOLC.make(set, o) -> crowd; set: a kit set (its fade) or null; o: { kinds ([{ name (a loaded MOLS model), c
//   ([r, g, b] 0..1: the far balls' colour and the surfaces' tint, both c over its largest channel, as drawlab's middle
//   scene), balls (its own coarse balls, angstroms; else molCoarse; [] for none: a kind not drawn far) }]), n, kind
//   (Uint8Array(n): each molecule's kind), pos (Float32Array(3n), its middle in the group's frame), quat
//   (Float32Array(4n), its turn; none: unturned), scale (group units per angstrom), px ([near, middle] in pixels of reach
//   on screen, [110, 14]), level (0, 1 or 2: forced; none: by px), fade (seconds, 0.3), slice, moveMs (a frame's slice
//   of placing moved molecules again, 2), send (far balls a frame whose fade bytes are sent, 16,384), budget (fields over
//   DRAW's), renderer }
// crowd: { group (add it), prep(ms) (its balls placed a slice at a time, true once all are: a set's prep or build
//   budget; else the first update places them all), update(now, camera) once a frame (camera: the one drawing, GL.camera
//   in a headset too, whose matrixWorld and projection three.js sets from the headset's view as it draws: a frame behind,
//   which levels do not mind; nothing else of it is read), settle(camera) (every molecule at once: O(n), headless 2 to 15
//   ms for 3,000 to 20,000, so in a load step or at a jump or seek, not every frame), count(k) (molecules 0 to k - 1
//   shown: settles at the next update), moved(first, count) (pos or quat of those changed, none given: all: placed again
//   moveMs a frame from the next update, their levels by the sweep; a molecule kept middle or near gets its slot's matrix
//   again; the settle after count() places what is left at once), level(i) (0 far, 1 middle, 2 near), stats() {
//   molecules, far, mid, near, fading, balls, draws, tris, kN, kM, slotsMid, slotsNear, moving, waiting (molecules whose
//   far bytes wait) }, over(), bytes(i) (for tests: [far balls' byte wanted, on the card, middle copy's, near copy's]: -1
//   none, 255 whole), balls (its BALLD), meshes() (the middle and near copies, two a kind and level: '<name>:<kind>:mid'
//   whole and '...:mid:fade' dithered, ':near' likewise; a copy with nothing in it hidden once it has drawn once),
//   dispose() (a set's own dispose calls it: the copies' buffers, and the shared surfaces taken off them first) }
// A fade's far-ball bytes go to the card a window of o.send balls a frame (from where the last window ended, at least a
// window on each frame, round the array), so molecules fading far apart in the array never send the whole of it in one
// frame. A surface fading against its far balls shows the rest of what the card has (255 less that byte), never of what
// is still to come, so the two cover each pixel once whenever the bytes arrive: a fade there only runs late, by up to
// about balls / o.send frames (about 15 for 20,000 molecules, 0.12 s at 120 Hz), and one into the far balls keeps its
// surface's slot until their last byte is on the card.
// DRAW's numbers (filled in as BALLD's are): molFar 20,000, molMid 3,000, molNear 100 (molecules: each the top rung
// drawlab held), molTris 1,000,000 (the middle and near copies' triangles together: drawlab's 3,000 held at 1,005 k;
// a level takes no copy past it, as past its count). Each was measured alone, a level forced and no fade: a crowd that
// holds all three at once, switching and fading, is measured by drawlab's mixed crowd (its A/B plan).
const MOLC = (() => {
  const DEF = { molFar: 20000, molMid: 3000, molNear: 100, molTris: 1000000 };
  const budget = o => {
    const D = typeof DRAW === 'object' && DRAW ? DRAW : null;
    if (D) for (const k in DEF) if (D[k] === undefined) D[k] = DEF[k];
    return Object.assign({}, DEF, D || {}, (o && o.budget) || {});
  };
  // (molMaterial with the fade's dither: aV per copy, the alpha byte's meaning as BALLD's)
  function fadeMat(set) {
    const m = molMaterial(set);
    const V0 = 'attribute vec2 aN;', V1 = '\nvoid main() {\n', F1 = '\nvoid main() {\n';
    if (m.vertexShader.indexOf(V0) < 0 || m.vertexShader.indexOf(V1) < 0 || m.fragmentShader.indexOf(F1) < 0) throw new Error('MOLC: molMaterial\'s shaders are not the ones it knows');
    m.vertexShader = m.vertexShader.replace(V0, V0 + ' attribute float aV; varying float vV;').replace(V1, V1 + '  vV = aV;\n');
    m.fragmentShader = 'varying float vV;\n' + BALLD.DITHER + m.fragmentShader.replace(F1, F1 + '  if (balHide(vV)) discard;\n');
    return m;
  }
  function make(set, o) {
    o = o || {};
    const n = Math.max(0, o.n | 0), B = budget(o), kinds = o.kinds || [], s = o.scale || 1, fadeS = o.fade === undefined ? 0.3 : o.fade;
    const PX = o.px || [110, 14], slice = Math.max(1, (o.slice | 0) || 2048), r = o.renderer || (typeof GL !== 'undefined' && GL && GL.renderer) || null;
    const FORCED = o.level === 0 || o.level === 1 || o.level === 2 ? o.level : -1, moveMs = o.moveMs === undefined ? 2 : o.moveMs, sendN = o.send || 16384;
    const kind = o.kind || new Uint8Array(n), pos = o.pos || new Float32Array(3 * n), quat = o.quat || null;
    const group = new THREE.Group(), T = THREE;
    group.name = o.name || 'crowd';
    // each kind: its balls (angstroms about its middle), its reach (group units), its surfaces' base matrix
    // (molInstanced's), the far balls' colour (c over its largest channel, as the surfaces' tint)
    const K2 = kinds.map((k, ki) => {
      const m = typeof MOLS !== 'undefined' && MOLS.m[k.name], H = m && m.head, ok = !!(H && H.looks && H.looks.surface && !m.err);
      const balls = k.balls || (m && m.res ? molCoarse(m) : []), c = k.c || [0.7, 0.75, 0.8], mx = Math.max(c[0], c[1], c[2]) || 1;
      const reach = Math.max(H ? H.radius : 0, ...balls.map(b => Math.hypot(b[0], b[1], b[2]) + b[3])) * s;
      const base = ok ? new T.Matrix4().makeScale(H.q.scale, H.q.scale, H.q.scale).setPosition(H.q.off[0] - H.centre[0], H.q.off[1] - H.centre[1], H.q.off[2] - H.centre[2]) : null;
      return { ki, name: k.name, m, ok, balls, c, fc: [c[0] / mx, c[1] / mx, c[2] / mx], reach, base, count: 0 };
    });
    for (let i = 0; i < n; i++) if (K2[kind[i]]) K2[kind[i]].count++;
    // ---- far: every molecule's balls, in order (first[i] its first ball), shown or hidden by their alpha (its colours its
    // own array, written as each molecule is first placed: no pass over every ball here)
    const first = new Uint32Array(n + 1);
    for (let i = 0; i < n; i++) first[i + 1] = first[i] + (K2[kind[i]] ? K2[kind[i]].balls.length : 0);
    const NB = first[n], balls = BALLD.make({ n: Math.max(1, NB), count: 0, col: new Uint8Array(4 * Math.max(1, NB)), set, renderer: r, name: group.name + ':far', budget: o.budget });
    group.add(balls.group);
    const Q = new T.Quaternion(), P = new T.Vector3(), Vb = new T.Vector3(), S3 = new T.Vector3(), M = new T.Matrix4();
    const quatOf = i => (quat ? Q.set(quat[4 * i], quat[4 * i + 1], quat[4 * i + 2], quat[4 * i + 3]) : Q.set(0, 0, 0, 1));
    let placed = false;   // (every molecule placed once: its colours written)
    function placeBalls(i) {
      const k = K2[kind[i]]; if (!k) return;
      quatOf(i);
      for (let j = 0, b = first[i]; j < k.balls.length; j++, b++) {
        const q = k.balls[j];
        Vb.set(q[0] * s, q[1] * s, q[2] * s).applyQuaternion(Q);
        balls.set(b, pos[3 * i] + Vb.x, pos[3 * i + 1] + Vb.y, pos[3 * i + 2] + Vb.z, q[3] * s);
        if (!placed) balls.color(b, k.fc[0], k.fc[1], k.fc[2]);
      }
    }
    const alpha = (i, a) => { for (let b = first[i]; b < first[i + 1]; b++) balls.show(b, a); };
    // ---- middle and near: per kind two instanced copies of its level 2 and level 0 surface, each as many slots as the
    // level's budget (or the kind's count, if fewer): the whole copy, for molecules shown whole, drawn with molMaterial
    // itself (the program molInstanced draws with: no discard, so the chip can test depth before it shades and keep its
    // own coarse depth, the likely cause though not measured apart; one dithered copy for all cost 11.03 against
    // 8.35 ms a frame at drawlab's middle 3,000 on a Quest 3, job 20261207-053757-7fas, tools/packages/DRAWING.md), and
    // the dithered copy (fadeMat: a fade byte a slot, a discard) for those fading, drawn after the whole ones
    // (renderOrder 1). A molecule shown at a level holds one slot in one of the two (moved across, its matrix copied,
    // when its fade starts or ends); a slot let go takes the copy's last slot's molecule (so the slots in use are
    // always the first ones: the mesh's count). A copy with no slot in use is not drawn, once it has drawn (count 0) on
    // the first frame its crowd is on show: its program compiled then, not at the first fade
    // (used: a level's slots taken, fading too; tris: the triangles of every slot taken, both levels; trisN: the near
    // level's alone, what no rise of the middle's threshold can give back)
    const LOD = [null, 2, 0], CAP = [0, B.molMid, B.molNear], used = [0, 0, 0];
    let tris = 0, trisN = 0;
    // (slotOf: a molecule's slot at a level, -1 none; dith: in which copy, 0 whole, 1 dithered)
    const slotOf = [null, new Int32Array(n).fill(-1), new Int32Array(n).fill(-1)], dith = [null, new Uint8Array(n), new Uint8Array(n)];
    const meshes = [null, [], []];
    for (const L of [1, 2]) for (const k of K2) {
      if (!k.ok || !k.count || !(CAP[L] > 0)) { meshes[L].push(null); continue; }
      const cap = Math.max(1, Math.min(CAP[L], k.count)), src = molGeo(k.m, 'surface', LOD[L]);
      // (the kind's tint on every slot; made here, not by setColorAt, which sizes it by the count, 0 now)
      const tint = new Float32Array(3 * cap);
      for (let j = 0; j < cap; j++) { tint[3 * j] = k.fc[0]; tint[3 * j + 1] = k.fc[1]; tint[3 * j + 2] = k.fc[2]; }
      const copy = d => {
        const g = new T.BufferGeometry();
        for (const a in src.attributes) g.setAttribute(a, src.attributes[a]);
        g.setIndex(src.index); g.boundingSphere = src.boundingSphere;
        const aV = d ? new T.InstancedBufferAttribute(new Float32Array(cap), 1) : null;
        if (aV) g.setAttribute('aV', aV);
        const mesh = new T.InstancedMesh(g, d ? fadeMat(set) : molMaterial(set), cap);
        for (const u of [mesh.instanceMatrix, aV]) if (u) u.onUpload(() => { u.clearUpdateRanges(); });   // (as BALLD's)
        mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = d;
        mesh.name = group.name + ':' + k.name + (L === 1 ? ':mid' : ':near') + (d ? ':fade' : '');
        mesh.instanceColor = new T.InstancedBufferAttribute(tint, 3);
        const C = { mesh, aV, own: new Int32Array(cap), used: 0, dM: null, dV: null, warm: false };
        mesh.onBeforeRender = () => { C.warm = true; };   // (drawn once: its program made; reads nothing)
        group.add(mesh);
        return C;
      };
      meshes[L].push({ src, cap, used: 0, tris: k.m.head.looks.surface[LOD[L]].t, sub: [copy(0), copy(1)] });
    }
    const mark = (S, key, a, b) => { const k = S[key]; if (!k) S[key] = [a, b]; else { if (a < k[0]) k[0] = a; if (b > k[1]) k[1] = b; } };
    // (a slot's matrix (copy C, slot j): the molecule's place, turn and scale times its kind's base)
    const fit = (C, i, j) => { quatOf(i); P.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]); M.compose(P, Q, S3.setScalar(s)).multiply(K2[kind[i]].base).toArray(C.mesh.instanceMatrix.array, 16 * j); mark(C, 'dM', j, j + 1); };
    // (room for molecule i at level L: its slot already, or one free in its kind's copies and the level's budget)
    const room = (L, i) => { if (L === 0 || slotOf[L][i] >= 0) return true; const S = meshes[L][kind[i]]; return !!S && S.used < S.cap && used[L] < CAP[L]; };
    // (a slot in copy d of S for molecule i at level L: its matrix fitted, or the 16 numbers given)
    function take(S, d, L, i, mx) {
      const C = S.sub[d], j = C.used++;
      C.own[j] = i; slotOf[L][i] = j; dith[L][i] = d;
      if (mx) { C.mesh.instanceMatrix.array.set(mx, 16 * j); mark(C, 'dM', j, j + 1); } else fit(C, i, j);
      C.mesh.count = C.used;
      return j;
    }
    // (slot j of copy d of S let go: the copy's last slot's molecule moved into it)
    function free(S, d, L, j) {
      const C = S.sub[d], last = --C.used, w = C.own[last];
      if (j !== last) {
        C.mesh.instanceMatrix.array.copyWithin(16 * j, 16 * last, 16 * last + 16);
        if (C.aV) { C.aV.array[j] = C.aV.array[last]; mark(C, 'dV', j, j + 1); }
        C.own[j] = w; slotOf[L][w] = j; mark(C, 'dM', j, j + 1);
      }
      C.mesh.count = C.used;
    }
    const MX = new Float32Array(16);
    function put(L, i, v) {   // (molecule i shown at level L with fade byte v (255: whole): a slot taken if it has none)
      const S = meshes[L][kind[i]], d = v < 255 ? 1 : 0;
      let j = slotOf[L][i];
      if (j < 0) {
        if (!room(L, i)) return false;
        S.used++; used[L]++; tris += S.tris; if (L === 2) trisN += S.tris;
        j = take(S, d, L, i, null);
      } else if (dith[L][i] !== d) {   // (its fade started or ended: its slot moved to the other copy, the matrix as it was)
        const o = dith[L][i], A = S.sub[o].mesh.instanceMatrix.array;
        for (let e = 0; e < 16; e++) MX[e] = A[16 * j + e];
        const j0 = j;
        j = take(S, d, L, i, MX);
        free(S, o, L, j0);
      }
      if (d) { S.sub[1].aV.array[j] = v; mark(S.sub[1], 'dV', j, j + 1); }
      return true;
    }
    function drop(L, i) {   // (molecule i no longer at level L: its slot let go)
      const S = meshes[L][kind[i]], j = slotOf[L][i];
      if (j < 0 || !S) return;
      free(S, dith[L][i], L, j);
      S.used--; used[L]--; tris -= S.tris; if (L === 2) trisN -= S.tris;
      slotOf[L][i] = -1;
    }
    // (the slots changed this frame told to their buffers, added to the ranges not yet handed over: see BALLD's mark; these
    // buffers are small, a slot a level's budget: a joined range (r128's, or three-compat.js's fold on r187 past 16) costs
    // little)
    const tell = (buf, w, a, b) => { buf.addUpdateRange(w * a, w * (b - a)); buf.needsUpdate = true; };
    // (and each copy drawn only with a slot in use, or until it has drawn once)
    const flush = () => {
      for (const L of [1, 2]) for (const S of meshes[L]) if (S) for (const C of S.sub) {
        if (C.dM) { tell(C.mesh.instanceMatrix, 16, C.dM[0], C.dM[1]); C.dM = null; }
        if (C.dV) { tell(C.aV, 1, C.dV[0], C.dV[1]); C.dV = null; }
        C.mesh.visible = C.used > 0 || !C.warm;
      }
    };
    // ---- the levels: lvl the level a molecule is (or is going to), from the level it leaves while it fades (prev),
    // since t0 (turned round: flip)
    const lvl = new Uint8Array(n), prev = new Uint8Array(n), t0 = new Float64Array(n), fading = new Int32Array(n), at = new Int32Array(n).fill(-1), flip = new Uint8Array(n);
    const inLvl = [0, 0, 0];
    let nf = 0, cnt = n, kN = 1, kM = 1, cursor = 0, swept = 0, need = true, dead = false;
    const away = [0, 0, 0];   // (a molecule turned away from a level with a copy of its kind, this sweep: its threshold may rise)
    // ---- the far balls' fade bytes: each molecule's byte wanted (fw: written into the colours at once) and the byte on the
    // card (fc: handed over), those waiting listed (fl, nq) and sent a window of o.send balls a frame, from where the last
    // window ended (fcur, in balls; at least a window further on each frame, round the array), so a few molecules fading
    // far apart never send the whole array in a frame. A surface fading against its far balls shows 255 less fc, what the
    // card has, not what it is about to have: the two cover the pixels once whenever the far bytes come (a fade only runs
    // late, never thins out or shows holes)
    const fw = new Uint8Array(n), fc = new Uint8Array(n), fq = new Uint8Array(n), fl = new Int32Array(Math.max(1, n));
    let nq = 0, fcur = 0;
    const farSet = (i, v) => { if (fw[i] === v) return; fw[i] = v; alpha(i, v); if (!fq[i]) { fq[i] = 1; fl[nq++] = i; } };
    function sendFar() {
      if (!nq) return;
      let lo = -1, lo0 = -1;
      for (let q = 0; q < nq; q++) { const i = fl[q]; if (lo0 < 0 || i < lo0) lo0 = i; if (first[i] >= fcur && (lo < 0 || i < lo)) lo = i; }
      if (lo < 0) lo = lo0;
      const lim = first[lo] + sendN;
      let hi = lo, w = 0;
      for (let q = 0; q < nq; q++) {
        const i = fl[q];
        if (i >= lo && first[i] < lim) { if (i > hi) hi = i; fc[i] = fw[i]; fq[i] = 0; } else fl[w++] = i;
      }
      nq = w;
      balls.tinted(first[lo], first[hi + 1] - first[lo]);
      fcur = Math.max(first[hi + 1], lim);
    }
    // (a look shown at a fade byte (255: whole) or hidden; the far balls' byte wanted, sent later)
    const show = (L, i, v) => (L === 0 ? (farSet(i, v), true) : put(L, i, v));
    const hide = (L, i) => { if (L === 0) farSet(i, 0); else drop(L, i); };
    // (a fade's progress, 0 to 1: at once with no fade or for a time before its start (a seek back); and the byte of the
    // look it leaves, b of 128 of the pattern (the look it goes to: 255 - b, the rest). Turned round, each look keeps the
    // pixels it had: the one it leaves keeps the upper share of the pattern (255 - b), the one it goes back to the lower)
    const B7 = x => Math.max(1, Math.min(127, Math.round(128 * x)));
    const prog = (i, now) => (fadeS > 0 && now >= t0[i] ? Math.min(1, (now - t0[i]) / fadeS) : 1);
    const outB = (i, f) => (flip[i] ? 255 - B7(f) : B7(1 - f));
    // (the far balls' byte wanted for a fade with a far side: the fade's, then whole or none at its end)
    function wantFar(i, now) {
      const p = prev[i], L = lvl[i];
      if (p !== 0 && L !== 0) return;
      const f = prog(i, now);
      farSet(i, f >= 1 ? (L === 0 ? 255 : 0) : L === 0 ? 255 - outB(i, f) : outB(i, f));
    }
    function endFade(i) { hide(prev[i], i); show(lvl[i], i, 255); const q = at[i], last = fading[--nf]; fading[q] = last; at[last] = q; at[i] = -1; prev[i] = lvl[i]; flip[i] = 0; }
    // (after the far bytes of this frame are sent: each fade's surfaces, and the fades that are over (one into the far
    // balls only once their last byte is on the card: its surface kept until then))
    function fadeSurfaces(now) {
      for (let q = nf - 1; q >= 0; q--) {
        const i = fading[q], p = prev[i], L = lvl[i], f = prog(i, now);
        if (p !== 0 && L !== 0) { if (f >= 1) endFade(i); else { const o = outB(i, f); show(p, i, o); show(L, i, 255 - o); } continue; }
        if (f >= 1 && (L !== 0 || fc[i] === 255)) { endFade(i); continue; }
        show(p === 0 ? L : p, i, 255 - fc[i]);
      }
    }
    function go(i, L, now) {
      if (at[i] >= 0) {
        if (L === lvl[i]) return true;
        // (back to the level it is fading from: the fade turned round from where it stands, each look keeping its pixels)
        if (L === prev[i]) { const f = prog(i, now); inLvl[lvl[i]]--; inLvl[L]++; prev[i] = lvl[i]; lvl[i] = L; t0[i] = now - (1 - f) * fadeS; flip[i] ^= 1; wantFar(i, now); return true; }
        if (!room(L, i)) return false;   // (no slot there: the fade under way goes on)
        endFade(i);
      }
      const from = lvl[i];
      if (L === from) return true;
      if (!room(L, i)) return false;   // (no slot: it stays)
      inLvl[from]--; inLvl[L]++;
      lvl[i] = L; prev[i] = from; t0[i] = now; flip[i] = 0;
      at[i] = nf; fading[nf++] = i;
      // (a surface taken at its fade's byte: against the far balls, the rest of what they show on the card now)
      if (L > 0) show(L, i, from === 0 ? 255 - fc[i] : 255 - outB(i, prog(i, now)));
      wantFar(i, now);
      return true;
    }
    // (a molecule's reach on screen in pixels: f its reach over its distance from the eye, the eye's scale pk)
    const E = new T.Vector3(), Mi = new T.Matrix4(), V2 = new T.Vector2();
    let pk = 400;
    const px = i => {
      const k = K2[kind[i]], R = k ? k.reach : 0, x = pos[3 * i] - E.x, y = pos[3 * i + 1] - E.y, z = pos[3 * i + 2] - E.z;
      return R / Math.max(Math.sqrt(x * x + y * y + z * z) - R * 0.5, R * 0.2, 1e-9) * pk;
    };
    const trisAt = (L, i) => { const S = L ? meshes[L][kind[i]] : null; return S ? S.tris : 0; };
    const want = (i, p) => {
      const L = lvl[i], tN = PX[0] * kN, tM = PX[1] * kM;
      const up2 = p > tN * (L === 2 ? 0.9 : 1.1), up1 = p > tM * (L >= 1 ? 0.9 : 1.1);
      return up2 ? 2 : up1 ? 1 : 0;
    };
    function eye(camera) {
      group.updateWorldMatrix(true, false);
      const e = camera.matrixWorld.elements;
      E.set(e[12], e[13], e[14]).applyMatrix4(Mi.copy(group.matrixWorld).invert());
      const rr = r, hh = rr ? (rr.xr && rr.xr.isPresenting && typeof XR !== 'undefined' && XR && XR.viewH ? XR.viewH / 2 : rr.getDrawingBufferSize(V2).y / 2) : 400;
      pk = hh * camera.projectionMatrix.elements[5];
    }
    // ---- all at once: every molecule's level from scratch (the slots handed out in molecule order, so a seek gives
    // the same buffers as a crowd made there); where a level would hold more than its budget, its nearest (largest on
    // screen) are kept and its threshold starts at the first one left out (a kind with no copy at a level, its model not
    // loaded, goes a level down without moving the threshold); scratch arrays made once
    let sP = null, sL = null, sW = null;
    function settle(camera) {
      need = false;
      if (camera) eye(camera);
      for (const L of [1, 2]) for (const S of meshes[L]) if (S) { S.used = 0; for (const C of S.sub) { C.used = 0; C.mesh.count = 0; } }
      used.fill(0); tris = 0; trisN = 0;
      slotOf[1].fill(-1); slotOf[2].fill(-1); at.fill(-1); flip.fill(0); fq.fill(0);
      nf = 0; nq = 0; kN = 1; kM = 1; inLvl.fill(0); away.fill(0);
      if (!sP) { sP = new Float32Array(Math.max(1, n)); sL = new Uint8Array(Math.max(1, n)); sW = new Int32Array(Math.max(1, n)); }
      const p = sP, L = sL;
      for (let i = 0; i < cnt; i++) { p[i] = camera ? px(i) : 0; L[i] = FORCED >= 0 ? FORCED : p[i] > PX[0] ? 2 : p[i] > PX[1] ? 1 : 0; }
      const roomOf = lv => { let room = 0; for (const k of K2) { const S = meshes[lv][k.ki]; if (S) room += S.cap; } return Math.min(CAP[lv], room); };
      const per = K2.map(() => 0), byP = (a, b) => p[b] - p[a] || a - b;
      let tsum = 0;   // (the triangles kept so far: near first, then the middle)
      for (const lv of [2, 1]) {
        let m = 0; for (let i = 0; i < cnt; i++) if (L[i] === lv) sW[m++] = i;
        if (!m) continue;
        const keep = roomOf(lv), w2 = sW.subarray(0, m);
        // (the kinds' own room too: a kind's slots, then the level's budget, the largest first)
        w2.sort(byP);
        for (const k of K2) per[k.ki] = meshes[lv][k.ki] ? meshes[lv][k.ki].cap : 0;
        let kept = 0, cut = -1, cq = -1;
        for (let q = 0; q < m; q++) {
          const i = w2[q], S = meshes[lv][kind[i]];
          if (!S) { L[i] = lv - 1; continue; }
          if (kept < keep && per[kind[i]] > 0 && tsum + S.tris <= B.molTris) { per[kind[i]]--; kept++; tsum += S.tris; } else { L[i] = lv - 1; if (cut < 0) { cut = p[i]; cq = q; } }
        }
        // (a threshold of 0 or none (a forced level, or a px of 0 or Infinity) is left as it is)
        const t = PX[lv === 2 ? 0 : 1];
        if (cut >= 0 && FORCED < 0 && t > 0 && isFinite(t)) {
          const kk = cut / t * 1.001, k = lv === 2 ? (kN = Math.max(1, kk)) : (kM = Math.max(1, kk)), line = t * k * 0.9;
          // (kept past the cut, a smaller copy that still fitted the triangles, but under the line the sweep keeps this
          // level above (want's: the same sum, its own px): a level down now, its triangles given back, or the first
          // sweep would send it down and a settled crowd at rest would move)
          for (let q = cq + 1; q < m; q++) { const i = w2[q]; if (L[i] === lv && !(px(i) > line)) { L[i] = lv - 1; tsum -= meshes[lv][kind[i]].tris; } }
        }
      }
      // (the far balls' bytes all sent at once: wanted and on the card alike)
      const a0 = (i, v) => { alpha(i, v); fw[i] = fc[i] = v; };
      for (let i = 0; i < n; i++) {
        const lv = i < cnt ? L[i] : 0;
        lvl[i] = lv; prev[i] = lv; inLvl[lv] += i < cnt ? 1 : 0;
        a0(i, i < cnt && lv === 0 ? 255 : 0);
        if (i < cnt && lv > 0 && !put(lv, i, 255)) { lvl[i] = 0; prev[i] = 0; inLvl[lv]--; inLvl[0]++; a0(i, 255); }
      }
      balls.tinted(); balls.count(first[cnt]);
      balls.group.visible = inLvl[0] > 0;   // (no molecule far: no draw of balls all hidden by their alpha)
      cursor = 0; swept = 0;
    }
    // (molecules ma to mb - 1 to be placed (again): every one at first, then what moved() names; a slice of ms
    // milliseconds a call (a set's prep, or its build budget), or all at once; a molecule shown middle or near gets its
    // slot's matrix again)
    let ma = 0, mb = n;
    function prep(ms) {
      const t1 = performance.now(), a0 = ma;
      while (ma < mb) {
        const i = ma++;
        placeBalls(i);
        if (placed) for (const L of [1, 2]) { const j = slotOf[L][i]; if (j >= 0) fit(meshes[L][kind[i]].sub[dith[L][i]], i, j); }
        if ((ma & 63) === 0 && performance.now() - t1 > ms) break;
      }
      if (ma > a0) { balls.moved(first[a0], first[ma] - first[a0]); if (!placed) balls.tinted(first[a0], first[ma] - first[a0]); }
      if (ma >= mb) placed = true;
      return ma >= mb;
    }
    function update(now, camera) {
      if (dead) return;
      if (!placed) prep(Infinity);   // (none placed yet: all now; a set does it in its load steps, prep)
      else if (ma < mb) prep(moveMs);   // (moved: a slice a frame)
      // (a settle after count(): what moved() left placed first, as the public settle does, so the frame is exact)
      if (need || !camera) { if (ma < mb) prep(Infinity); settle(camera); flush(); return; }
      // a forced level: nothing changes until the count or a settle
      if (FORCED >= 0) { flush(); return; }
      eye(camera);
      // the fades under way: their far balls' bytes wanted (their surfaces once those are sent, below)
      for (let q = nf - 1; q >= 0; q--) wantFar(fading[q], now);
      // a slice of the molecules looked at
      const m = Math.min(slice, cnt);
      for (let q = 0; q < m; q++) {
        const i = cursor; cursor = cursor + 1 >= cnt ? 0 : cursor + 1;
        let w = want(i, px(i));
        if (w === lvl[i]) continue;
        // (a level up only with room, and its triangles within molTris: a slot it holds still (a fade turned back) counted already;
        // turned away for triangles the near level's alone leave no room for, it counts for no rise: no threshold of the
        // middle's could let it in, and the middle's would rise without end, a crowd at rest whose near copies fill molTris)
        if (w > lvl[i]) {
          while (w > lvl[i] && (!room(w, i) || (slotOf[w][i] < 0 && tris + trisAt(w, i) - trisAt(lvl[i], i) > B.molTris))) { if (meshes[w][kind[i]] && !(room(w, i) && trisN + trisAt(w, i) > B.molTris)) away[w] = 1; w--; }
          if (w <= lvl[i]) continue;
        }
        if (!go(i, w, now) && w > 0 && w < lvl[i]) { if (meshes[w][kind[i]]) away[w] = 1; go(i, 0, now); }   // (no room a level down: to the far balls)
      }
      swept += m;
      sendFar();
      fadeSurfaces(now);
      // once a sweep: a full level's threshold rises while it turns molecules away (the middle's too when the triangles
      // are full and the near level turned one away), one with room falls back toward its own; full and turning none
      // away, it stays (a settled crowd at rest: its levels as the settle left them, whatever the frames' pace). Room is
      // slots and triangles: the middle's falls back only under 0.8 of molTris, the near's only while its own copies hold
      // under 0.8 of it (a settle cut by the triangles keeps its threshold)
      if (swept >= cnt) {
        swept = 0;
        if (used[2] >= CAP[2]) { if (away[2]) kN *= 1.15; } else if (used[2] < 0.8 * CAP[2] && trisN < 0.8 * B.molTris && kN > 1) kN = Math.max(1, kN / 1.1);
        const trisFull = tris >= 0.98 * B.molTris, fullM = used[1] >= CAP[1] || trisFull;
        if (fullM) { if (away[1] || (trisFull && away[2])) kM *= 1.15; } else if (used[1] < 0.8 * CAP[1] && tris < 0.8 * B.molTris && kM > 1) kM = Math.max(1, kM / 1.1);
        away[1] = away[2] = 0;
      }
      balls.group.visible = inLvl[0] > 0 || nf > 0;
      flush();
    }
    function count(k) { cnt = Math.max(0, Math.min(n, k | 0)); need = true; balls.count(first[cnt]); return cnt; }
    // (pos or quat of molecules first to first + count - 1 changed (none given: all): placed again a slice a frame (o.moveMs,
    // 2 ms) from the next update on, their levels by the sweep as the camera's; settle() places what is left at once)
    function moved(a, c) {
      a = a === undefined ? 0 : Math.max(0, a | 0); const b = c === undefined ? n : Math.min(n, a + (c | 0));
      if (b <= a) return;
      if (ma >= mb) { ma = a; mb = b; } else { ma = Math.min(ma, a); mb = Math.max(mb, b); }
    }
    const level = i => lvl[i];
    function stats() {
      let draws = balls.group.visible ? balls.stats().draws : 0, tris = 0, mid = 0, near = 0;
      for (const L of [1, 2]) for (const S of meshes[L]) if (S) for (const C of S.sub) if (C.mesh.count) { draws++; tris += C.mesh.count * S.tris; if (L === 1) mid += C.mesh.count; else near += C.mesh.count; }
      return { molecules: cnt, far: inLvl[0], mid: inLvl[1], near: inLvl[2], fading: nf, balls: first[cnt], draws, tris, kN, kM, slotsMid: mid, slotsNear: near, moving: mb - ma, waiting: nq };
    }
    // (molecule i's fade bytes, for tests: [its far balls' wanted, on the card, its middle copy's, its near copy's (-1: none;
    // 255: in the whole copy)])
    const bytes = i => [fw[i], fc[i], ...[1, 2].map(L => { const j = slotOf[L][i]; return j < 0 ? -1 : dith[L][i] ? meshes[L][kind[i]].sub[1].aV.array[j] : 255; })];
    function over() {
      const out = [];
      if (cnt > B.molFar) out.push(`molFar ${cnt} > ${B.molFar}`);
      if (inLvl[1] > B.molMid) out.push(`molMid ${inLvl[1]} > ${B.molMid}`);
      if (inLvl[2] > B.molNear) out.push(`molNear ${inLvl[2]} > ${B.molNear}`);
      const tr = stats().tris;
      if (tr > B.molTris) out.push(`molTris ${tr} > ${B.molTris}`);
      return out;
    }
    // (each copy's own buffers freed: its instances' (the mesh's dispose event, three.js's own) and aV; the surface's
    // attributes are molGeo's, shared with every other copy of that model, so they are taken off the geometry first and
    // left on the card)
    function dispose() {
      dead = true;
      balls.dispose();
      for (const L of [1, 2]) for (const S of meshes[L]) if (S) for (const C of S.sub) {
        const g = C.mesh.geometry;
        for (const a in S.src.attributes) if (g.attributes[a] === S.src.attributes[a]) g.deleteAttribute(a);
        g.setIndex(null); g.dispose(); C.mesh.dispose(); C.mesh.material.dispose();
        if (set && set.mats) { const j = set.mats.indexOf(C.mesh.material); if (j >= 0) set.mats.splice(j, 1); }
      }
      if (group.parent) group.parent.remove(group);
    }
    return { group, balls, budget: B, prep, update, settle: c => { if (ma < mb) prep(Infinity); settle(c); flush(); }, count, moved, level, stats, over, bytes, dispose, meshes: () => meshes[1].concat(meshes[2]).filter(Boolean).flatMap(S => S.sub.map(C => C.mesh)) };
  }
  return { make, DEF };
})();
//#part LABELD
// ======================================================== LABELS DRAWN ==
// Many labels in one draw a page (docs/details-to-agree-2026-12-06.md, 1, "To agree" 3; drawlab on a Quest 3: 200
// sprites took 209 draws and 9.81 ms a frame, one batch of the same 200 held 120 Hz in 10 draws, near too; sprites held
// 20, so past about 20 labels on show a story batches them). The look of the engine's label sprites (labelSprite): each
// label's picture painted as labelPaint paints it (the story's own labelPaint where it has one, else the same plate,
// 34 px B612, 56 px high), a quad turned to the eye in its vertex shader as a sprite turns (anchored at its point, 0.35
// of its height to the right, centred on it in height), see-through and drawn on top (no depth test, renderOrder 10),
// sprite's tone mapping and output encoding. The pictures live on atlas pages (2,048 x 2,048 by default: rows of 64 px,
// each label as wide as its words), one draw a page. A page is made empty on the graphics card (no pixels sent), with its
// smaller levels, in a slice of its own, once a label needs it (no place let go wide enough for its picture and no room
// left on the current page); each label's picture is sent alone, its own rectangle (texSubImage2D: about 60 KB for a
// label of a few words, at most 2,048 x 64), as it is painted: a slice at a time within the build budget (prep, idle,
// show), never a whole page in a frame. The pages' smaller levels are made on the card once every few slices (o.mipEvery,
// 8) and when nothing waits, not after every slice; a label painted into a new place stays hidden until then (sampled far
// off before, it would be missing). A place a label leaves (painted again wider) is let go and taken by the next picture
// it fits; a width given to add() keeps a place that wide, so a label whose words change (a count) stays in it. Pages are
// kept until dispose. A lost graphics context, once restored: every label is painted and sent again (seen by the renderer's
// properties being made afresh, so no listener on the shared canvas outlives the story). Labels on a page are drawn in its
// order, and pages one after another: sort(camera) puts each page's farthest first, as three.js orders sprites (when the
// eye has moved more than a label's height since the last sort, or a label was placed, moved or let go since; a label on
// a later page still lies over an earlier page's). Reads story globals only with typeof (GL, DRAW, labelPaint, LBL_STYLE, vfont, rr, K), so the studio can take
// it too.
// LABELD.make(o) -> labels; o: { n (the most labels), h (a label's height in the group's units, 0.05), near (0: off; else
//   the height grows past this distance from the eye, in the group's units, as a life-size story's xrLabelH~2: h times
//   max(1, distance / near)), page ([2,048, 2,048] pixels: about 350 labels of a word or two), order (10), depthTest (false:
//   on top), renderer (GL.renderer), set (its fade uA), budget (fields over DRAW's), name, showMs (a slice on show: 4),
//   mipEvery (8) }
// labels: { group (add it), add(pic, x, y, z, a, w, mx) -> i (pic: [bold, rest, style] as labelWords gives, a string
//   (bold), or a canvas of one's own: one higher than 64 px or wider than the page is scaled down to fit; a its alpha, 1; w
//   the least width of its place in pixels, 0; mx its most, the page's width: a wider picture scaled down to it, its aspect
//   kept, so it is drawn as large, a little less sharp, and its place is never outgrown), text(i, pic) (painted again: in its own place when it fits, else another),
//   move(i, x, y, z), alpha(i, a) (0 hides), height(h), near(d) (o.near anew; 0 off), sort(camera, step) (true if it sorted), prep(ms) (paint and send
//   for ms; true once none waits), idle(dt, ms), show(dt), finish() (as SLICE's job: a set may hand them to buildTurn),
//   pending(), count(), on(i) (label i drawn now: painted, sent and not hidden), stats() { labels, painted, shown, waiting,
//   pages, draws, bytes, sent, free, mips }, over(), objects(),
//   dispose() (its pages freed: a set's own dispose calls it) }
// DRAW's numbers (filled in as BALLD's are): labelSprites 20 (advice for the author only: past about this many labels on
// show, batch them; nothing reads it or switches by itself), labelsBatch 200 (the most labels drawlab's batch was
// measured at: it held there; over() names more on show).
const LABELD = (() => {
  const DEF = { labelSprites: 20, labelsBatch: 200 };
  const budget = o => {
    const D = typeof DRAW === 'object' && DRAW ? DRAW : null;
    if (D) for (const k in DEF) if (D[k] === undefined) D[k] = DEF[k];
    return Object.assign({}, DEF, D || {}, (o && o.budget) || {});
  };
  const PX = 34, HP = 56, PAD = 16, ROW = 64, GAP = 8;
  // (labelPaint's styles, where the story has no LBL_STYLE)
  const STYLE = { '': ['#f2f6fc', null], mag: ['#ffd2f4', '#ff5ad9'], vio: ['#e6e1ff', '#b3a4ff'], amb: ['#ffe2b0', '#ffb43b'],
    grn: ['#c9ffe3', '#3ee08f'], cyn: ['#d2f6ff', '#46d9ff'], tl: ['#cbfff3', '#38e6c7'], tip: ['#e7eef8', '#46d9ff'] };
  const font = w => (typeof vfont === 'function' ? vfont(PX, w) : `${w} ${PX}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`);
  const round = (ctx, w, h, r) => {
    if (typeof rr === 'function') { rr(ctx, 0, 0, w, h, r); return; }
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, h, r); ctx.arcTo(w, h, 0, h, r); ctx.arcTo(0, h, 0, 0, r); ctx.arcTo(0, 0, w, 0, r); ctx.closePath();
  };
  // a label's words on cv, its plate as wide as they are (labelPaint's own drawing where the story has it)
  function paint(cv, words) {
    if (typeof labelPaint === 'function') { labelPaint({ txt: words }, cv, true); return; }
    const [bold, rest, cls] = words, ctx = cv.getContext('2d'), gap = bold && rest ? 10 : 0;
    ctx.font = font(700); const wb = bold ? ctx.measureText(bold).width : 0;
    ctx.font = font(400); const wr = rest ? ctx.measureText(rest).width : 0;
    const w = Math.ceil(PAD * 2 + wb + gap + wr);
    cv.width = w; cv.height = HP;
    const S = typeof LBL_STYLE !== 'undefined' ? LBL_STYLE : STYLE, [col, acc] = S[cls] || S[''];
    ctx.save(); round(ctx, w, HP, 8); ctx.clip();
    ctx.fillStyle = cls === 'tip' ? 'rgba(10,19,34,0.97)' : 'rgba(3,8,16,0.82)'; ctx.fillRect(0, 0, w, HP);
    if (acc) { ctx.fillStyle = acc; ctx.fillRect(0, 0, 5, HP); }
    ctx.restore();
    ctx.textBaseline = 'middle'; ctx.fillStyle = col;
    ctx.font = font(700); ctx.fillText(bold, PAD, HP / 2 + 1);
    ctx.font = font(400); ctx.fillText(rest, PAD + wb + gap, HP / 2 + 1);
  }
  const VS = `
attribute vec2 aCorner; attribute float aA;
uniform float uH, uNear;
varying vec2 vUv; varying float vA;
void main() {
  vA = aA;
  if (aA < 0.002) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float s = length(modelViewMatrix[0].xyz), h = uH * s;
  if (uNear > 0.0) h *= max(1.0, length(mv.xyz) / (uNear * s));
  mv.xy += aCorner * h;
  vUv = uv; gl_Position = projectionMatrix * mv;
}`;
  const FS = `
uniform sampler2D uMap; uniform float uA;
varying vec2 vUv; varying float vA;
void main() {
  vec4 c = texture2D(uMap, vUv);
  gl_FragColor = vec4(c.rgb, c.a * vA * uA);
  #include <tonemapping_fragment>
  #include <${THREE.COMPAT && THREE.COMPAT.rev >= 154 ? 'colorspace_fragment' : 'encodings_fragment'}>
}`;
  function make(o) {
    o = o || {};
    const n = Math.max(1, o.n | 0), B = budget(o), PW = (o.page && o.page[0]) || 2048, PH = (o.page && o.page[1]) || 2048, set = o.set;
    const mipEvery = Math.max(1, (o.mipEvery | 0) || 8);
    const group = new THREE.Group();
    group.name = o.name || 'labels';
    // per label four corners: its point, the corner (in heights), its place on its page, its alpha
    const pos = new Float32Array(12 * n), cor = new Float32Array(8 * n), uv = new Float32Array(8 * n), aA = new Float32Array(4 * n);
    const A = { position: new THREE.BufferAttribute(pos, 3), aCorner: new THREE.BufferAttribute(cor, 2), uv: new THREE.BufferAttribute(uv, 2), aA: new THREE.BufferAttribute(aA, 1) };
    for (const k in A) { const a = A[k]; a.setUsage(THREE.DynamicDrawUsage); a.onUpload(() => { a.clearUpdateRanges(); }); }
    const mark = (a, w, i0, i1) => { a.addUpdateRange(w * i0, w * (i1 - i0)); a.needsUpdate = true; };
    const U = { uH: { value: o.h || 0.05 }, uNear: { value: o.near || 0 }, uA: set && set.uA ? set.uA : { value: 1 } };
    // (the label's own state: words, alpha asked, its page and place there, painted and shown (ok: its page's smaller
    // levels made since it was painted into a new place), waiting (q), on the list of the newly painted (f))
    const L = [], wait = [], pages = [], free = [], fresh = [];
    let cnt = 0, sent = 0, dead = false, cur = 0, slices = 0, mipsMade = 0;
    const r = () => o.renderer || (typeof GL !== 'undefined' && GL && GL.renderer) || null;
    function page() {
      const tex = new THREE.DataTexture(null, PW, PH, THREE.RGBAFormat);
      tex.flipY = false; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 4; tex.needsUpdate = true;
      // (made empty on the chip, with its levels, and never sent whole: only its pictures go, copyTextureToTexture. r187 makes
      // its storage and sends no data while its source says none is ready (else an empty upload, a GL error); r128 has no
      // source, and makes it empty from the null. Its data stays null: whoever gives it data to send whole one day sets
      // dataReady true first, or r187 sends nothing)
      if (tex.source) tex.source.dataReady = false;
      const g = new THREE.BufferGeometry();
      for (const k in A) g.setAttribute(k, A[k]);
      const idx = new THREE.BufferAttribute(4 * n > 65535 ? new Uint32Array(6 * n) : new Uint16Array(6 * n), 1);
      idx.setUsage(THREE.DynamicDrawUsage); idx.onUpload(() => { idx.clearUpdateRanges(); });
      g.setIndex(idx); g.setDrawRange(0, 0);
      const mat = new THREE.ShaderMaterial({ uniforms: Object.assign({ uMap: { value: tex } }, U), vertexShader: VS, fragmentShader: FS,
        transparent: true, depthTest: !!o.depthTest, depthWrite: false });
      const mesh = new THREE.Mesh(g, mat);
      mesh.frustumCulled = false; mesh.renderOrder = o.order === undefined ? 10 : o.order; mesh.name = group.name + ':page' + pages.length; mesh.visible = false;
      mesh.onBeforeRender = rr => check(rr);   // (a context restored since: see check; the renderer only, never the camera)
      group.add(mesh);
      const P = { tex, g, idx, mat, mesh, own: new Int32Array(n), x: 0, y: 0, k: 0, on: 0, dirty: false };
      pages.push(P);
      return P;
    }
    // (label i's picture, w wide, needs a page not made yet: no place of its own wide enough, none let go, no room in the
    // current page's row or its next row. The page is then made on the card in a slice of its own: empty, with its
    // smaller levels, so no slice that paints also allocates, and only when a label needs it)
    function wantsPage(i, w) {
      const l = L[i];
      w = Math.min(PW, Math.max(w, l.min));
      if (l.at && w <= l.at.w) return false;
      for (let q = 0; q < free.length; q++) if (free[q].w >= w) return false;
      const P = pages[cur];
      if (P && (P.x + w > PW ? P.y + ROW : P.y) + ROW <= PH) return false;
      return pages.length <= (P ? cur + 1 : cur);
    }
    // a place for a picture w wide (its row 64 px high): one let go that is wide enough (the narrowest such), else the
    // current page's row, its next row, or the next page
    function place(w) {
      w = Math.min(PW, w);
      let b = -1;
      for (let q = 0; q < free.length; q++) if (free[q].w >= w && (b < 0 || free[q].w < free[b].w)) b = q;
      if (b >= 0) { const at = free[b]; free[b] = free[free.length - 1]; free.pop(); return at; }
      let P = pages[cur];
      if (P && P.x + w > PW) { P.x = 0; P.y += ROW; }
      if (!P || P.y + ROW > PH) { if (P) cur++; P = pages[cur] || page(); }
      const at = { P, x: P.x, y: P.y, w, hh: 0, cw: 0 };
      P.x += (w + GAP + 15) & ~15;   // (each picture at a multiple of 16 px, as the rows are of 64: the page's smaller levels
      // average the same pixels together as a picture of its own would, down to its fourth level)
      return at;
    }
    // (its alpha written, and its page told whether it shows: a page with no label on show is not drawn)
    const seen = l => { const v = !!(l.at && l.ok && l.a > 0.002); if (v !== l.on) { l.on = v; l.at.P.on += v ? 1 : -1; l.at.P.mesh.visible = l.at.P.on > 0; } };
    const writeA = i => { const l = L[i], v = l.at && l.ok ? l.a : 0; for (let c = 0; c < 4; c++) aA[4 * i + c] = v; mark(A.aA, 1, 4 * i, 4 * i + 4); if (l.at) seen(l); };
    const queue = i => { const l = L[i]; if (!l.q) { l.q = true; wait.push(i); } };
    let order = true;   // (a label placed, moved or out of its page since the last sort: sort again, still eye or not)
    function add(pic, x, y, z, a, w, mx) {
      if (cnt >= n) return -1;
      const i = cnt++;
      L[i] = { pic, a: a === undefined ? 1 : a, at: null, w: 0, min: Math.min(PW, w | 0), mx: mx > 0 ? Math.min(PW, mx | 0) : PW, k: -1, on: false, ok: false, q: false, f: false };
      for (let c = 0; c < 4; c++) { pos[12 * i + 3 * c] = x; pos[12 * i + 3 * c + 1] = y; pos[12 * i + 3 * c + 2] = z; }
      mark(A.position, 3, 4 * i, 4 * i + 4);
      writeA(i); queue(i);
      return i;
    }
    function move(i, x, y, z) { for (let c = 0; c < 4; c++) { pos[12 * i + 3 * c] = x; pos[12 * i + 3 * c + 1] = y; pos[12 * i + 3 * c + 2] = z; } mark(A.position, 3, 4 * i, 4 * i + 4); order = true; }
    function alpha(i, a) { const l = L[i]; if (!l || l.a === a) return; l.a = a; writeA(i); }
    function text(i, pic) { const l = L[i]; if (!l) return; l.pic = pic; queue(i); }
    // ---- painting and sending: a scratch canvas (on the CPU, as labelTex's: its upload a plain copy) and a second one the
    // size of the place, for a picture that does not fill it (cleared, so nothing of an earlier picture is left) or a
    // canvas of one's own larger than a row (scaled down to fit)
    let cv = null, cv2 = null;
    const scratch = () => { if (!cv) { cv = document.createElement('canvas'); cv.getContext('2d', { willReadFrequently: true }); cv2 = document.createElement('canvas'); cv2.getContext('2d', { willReadFrequently: true }); } };
    const V2 = new THREE.Vector2(), SRC = { image: null }, QUAD = [0, 1, 2, 0, 2, 3];
    // (a label out of its page's draw: the page's last label moves into its six indices; its old place let go, for another)
    function leave(i) {
      const l = L[i], at = l.at, P = at.P, k = l.k, last = --P.k;
      if (l.on) { l.on = false; P.on--; }
      if (k !== last) { const w = P.own[last]; P.own[k] = w; L[w].k = k; P.idx.array.copyWithin(6 * k, 6 * last, 6 * last + 6); mark(P.idx, 1, 6 * k, 6 * k + 6); }
      P.g.setDrawRange(0, 6 * P.k); P.mesh.visible = P.on > 0;
      free.push(at); l.at = null; l.k = -1; order = true;
    }
    // (label i's picture: its words painted on the scratch canvas, or its own canvas; its size on the page at most a row
    // high and the page wide (a larger canvas scaled down, its aspect kept); one object, reused)
    const PIC = { pic: null, w: 0, h: 0, sc: 1 };
    function picOf(i) {
      let pic = L[i].pic;
      if (!(pic && pic.getContext)) { scratch(); paint(cv, typeof pic === 'string' ? [pic, '', ''] : [pic[0] || '', pic[1] || '', pic[2] || '']); pic = cv; }
      let w = Math.max(1, pic.width), h = Math.max(1, pic.height);
      const sc = Math.min(1, ROW / h, L[i].mx / w);
      if (sc < 1) { w = Math.max(1, Math.floor(w * sc)); h = Math.max(1, Math.floor(h * sc)); }
      PIC.pic = pic; PIC.w = w; PIC.h = h; PIC.sc = sc;
      return PIC;
    }
    function one(i, R, pd) {
      const l = L[i];
      l.q = false;
      let pic = pd.pic;
      const w = pd.w, h = pd.h, sc = pd.sc;
      let at = l.at;
      if (!at || Math.max(w, l.min) > at.w) {
        if (at) leave(i);   // (too wide for its place now: out of its page's draw, into another place)
        at = place(Math.max(w, l.min));
        const P = at.P, k = P.k++;
        P.own[k] = i; l.k = k;
        for (let c = 0; c < 6; c++) P.idx.array[6 * k + c] = 4 * i + QUAD[c];
        mark(P.idx, 1, 6 * k, 6 * k + 6); P.g.setDrawRange(0, 6 * P.k); order = true;
        // (hidden until its page's smaller levels hold it: sampled far off before then it would be missing or black)
        l.ok = false;
        if (!l.f) { l.f = true; fresh.push(i); }
      }
      // (sent as wide as the picture, or as the one painted there before where that was wider, so none of it is left; the
      // rest of a place is still empty: a place kept wide for words that change (add's w) costs no more bytes a paint)
      const hh = Math.max(h, at.hh), cw = Math.min(at.w, Math.max(w, at.cw || 0));
      if (sc < 1 || cw > w || hh > h) { scratch(); cv2.width = cw; cv2.height = hh; cv2.getContext('2d').drawImage(pic, 0, 0, w, h); pic = cv2; }
      at.hh = hh; at.cw = w; l.at = at; l.w = w;
      // the corners: the picture's aspect, 0.35 of the height to the right of its point, as labelSprite's centre
      const asp = w / h, u0 = at.x / PW, u1 = (at.x + w) / PW, v0 = at.y / PH, v1 = (at.y + h) / PH;
      const C = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let c = 0; c < 4; c++) { cor[8 * i + 2 * c] = 0.35 + C[c][0] * asp; cor[8 * i + 2 * c + 1] = C[c][1] - 0.5; uv[8 * i + 2 * c] = C[c][0] ? u1 : u0; uv[8 * i + 2 * c + 1] = C[c][1] ? v0 : v1; }
      mark(A.aCorner, 2, 4 * i, 4 * i + 4); mark(A.uv, 2, 4 * i, 4 * i + 4); writeA(i);
      // its rectangle sent alone; the page's smaller levels made later, once for many pictures
      at.P.dirty = true;
      const tex = at.P.tex;
      // (r187: the page made on the card first, with its levels, while it still asks for them: a page made by finish or
      // made again after a lost context is otherwise made inside the copy below, without them, and r187's storage, made
      // once, would then hold its first level only. Made already: nothing sent. r128 makes a texture's levels again at
      // each generateMipmap, mips() below: made inside the copy there, as before)
      if (THREE.COMPAT && THREE.COMPAT.rev >= 150) R.initTexture(tex);
      tex.generateMipmaps = false;   // (copyTextureToTexture would make the page's levels again for every picture)
      SRC.image = pic;
      R.copyTextureToTexture(SRC, tex, null, V2.set(at.x, at.y), 0, 0);
      tex.generateMipmaps = true;
      SRC.image = null;
      sent += pic.width * pic.height * 4;
    }
    // (a lost graphics context, restored: three.js makes its textures again empty, so every label painted is hidden and
    // painted again. Seen without a listener (one on the shared canvas would outlive the story: the shell never takes
    // webglcontext* listeners off): three.js's restore makes the renderer's properties afresh, so a part that finds
    // another object there than at its last look has lost its pictures. Looked at by prep, sort and each page's draw)
    let props = null;
    function check(R) {
      if (!R || dead || R.properties === props) return;
      const was = props;
      props = R.properties;
      if (!was) return;
      for (let i = 0; i < cnt; i++) if (L[i].at) { L[i].ok = false; writeA(i); if (!L[i].f) { L[i].f = true; fresh.push(i); } queue(i); }
      for (const P of pages) P.dirty = false;
    }
    function prep(ms) {
      const R = r();
      check(R);
      if (dead || !wait.length) return true;
      if (!R) return false;
      const fin = ms === Infinity, until = fin ? Infinity : performance.now() + ms;
      let painted = 0;
      while (wait.length) {
        const i = wait[0], pd = picOf(i);
        // (a new page wanted: made in a slice of its own, the next if this one has painted already)
        if (!fin && wantsPage(i, pd.w)) { if (painted) break; R.initTexture(page().tex); return false; }
        wait.shift(); one(i, R, pd); painted++;
        if (performance.now() > until) break;
      }
      // (the smaller levels of each page drawn on: once every few slices (o.mipEvery, 8) and when nothing waits, not
      // after every slice; then the labels painted since are shown)
      if (!wait.length || ++slices >= mipEvery) {
        slices = 0;
        for (const P of pages) if (P.dirty) { P.dirty = false; mips(R, P.tex); mipsMade++; }
        for (const i of fresh) { const l = L[i]; l.f = false; if (l.at) { l.ok = true; writeA(i); } }
        fresh.length = 0;
      }
      return !wait.length;
    }
    function mips(R, tex) {
      const gl = R.getContext();
      R.initTexture(tex);
      const t = R.properties.get(tex).__webglTexture;
      if (!t) return;
      R.state.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
      R.state.unbindTexture();
    }
    // ---- the order on a page: the farthest first, as three.js sorts sprites, so a near label's plate lies over a far
    // one's; sorted again when the eye has moved more than step (a label's height) since the last sort, or a label was
    // placed, moved or let go since, so a still eye over still labels sorts nothing. An insertion sort in place (after
    // the first, a few moves: the order hardly changes between sorts), nothing made; only the indices that moved sent.
    // Pages are drawn in their own order (a label on a later page lies over an earlier one's)
    const E = new THREE.Vector3(), Mi = new THREE.Matrix4(), last = [NaN, NaN, NaN];
    let dist = null;
    function sort(camera, step) {
      if (!camera || dead) return false;
      check(r());
      group.updateWorldMatrix(true, false);
      const e = camera.matrixWorld.elements;
      E.set(e[12], e[13], e[14]).applyMatrix4(Mi.copy(group.matrixWorld).invert());
      const s = step === undefined ? U.uH.value : step;
      if (!order && Math.abs(E.x - last[0]) + Math.abs(E.y - last[1]) + Math.abs(E.z - last[2]) < s) return false;
      last[0] = E.x; last[1] = E.y; last[2] = E.z; order = false;
      if (!dist) dist = new Float32Array(n);
      for (let p = 0; p < pages.length; p++) {
        const P = pages[p], own = P.own, k = P.k;
        if (k < 2) continue;
        for (let q = 0; q < k; q++) { const i = own[q], x = pos[12 * i] - E.x, y = pos[12 * i + 1] - E.y, z = pos[12 * i + 2] - E.z; dist[i] = x * x + y * y + z * z; }
        let lo = k, hi = -1;
        for (let q = 1; q < k; q++) {
          const i = own[q], d = dist[i];
          let j = q - 1;
          while (j >= 0 && (dist[own[j]] < d || (dist[own[j]] === d && own[j] > i))) { own[j + 1] = own[j]; j--; }
          if (j + 1 !== q) { own[j + 1] = i; if (j + 1 < lo) lo = j + 1; hi = q; }
        }
        if (hi < 0) continue;
        for (let q = lo; q <= hi; q++) { const i = own[q]; L[i].k = q; for (let c = 0; c < 6; c++) P.idx.array[6 * q + c] = 4 * i + QUAD[c]; }
        mark(P.idx, 1, 6 * lo, 6 * hi + 6);
      }
      return true;
    }
    const showMs = o.showMs === undefined ? 4 : o.showMs;
    const idle = (dt, ms) => { if (ms === undefined) ms = 3; if (ms > 0) prep(ms); return wait.length > 0; };
    const show = dt => (wait.length ? prep(typeof K !== 'undefined' && K && K.showMs ? K.showMs(dt, showMs) : showMs) : true);
    const stats = () => {
      let painted = 0; for (let i = 0; i < cnt; i++) if (L[i].at) painted++;
      const used = pages.filter(P => P.k > 0 && P.on > 0);
      let shown = 0; for (let i = 0; i < cnt; i++) if (L[i].on) shown++;
      return { labels: cnt, painted, shown, waiting: wait.length, pages: pages.length, draws: used.length, bytes: pages.length * PW * PH * 4 * 4 / 3, sent, free: free.length, mips: mipsMade };
    };
    function over() {
      let on = 0; for (let i = 0; i < cnt; i++) if (L[i].at && L[i].a > 0.002) on++;
      return on > B.labelsBatch ? [`labelsBatch ${on} > ${B.labelsBatch}`] : [];
    }
    function dispose() {
      dead = true;
      for (const P of pages) { P.g.dispose(); P.mat.dispose(); P.tex.dispose(); }
      if (group.parent) group.parent.remove(group);
    }
    return { group, budget: B, add, text, move, alpha, height: h => { U.uH.value = h; }, near: v => { U.uNear.value = v > 0 ? v : 0; }, prep, idle, show, finish: () => prep(Infinity), sort,
      pending: () => wait.length, count: () => cnt, on: i => !!(L[i] && L[i].on), stats, over, dispose, objects: () => pages.map(P => P.mesh) };
  }
  return { make, DEF, paint };
})();
//#part DRAW
// ================================================================ BUDGET ==
// What a story or the studio may draw (docs/details-to-agree-2026-12-06.md, "DRAW"; tools/nets/SPEC.md, "The limits"):
// points, pictures and links drawn, links of a selection, and draws an eye. Advice only: nothing refuses a count. NETD
// reads it (a call overrides any field: NETD.make(P, { budget: { links: 30000 } })), and its over() names what is past
// it; bench.mjs budget --against shows the same on the headset. Links: the owner's starting limits of 6 December 2026
// (20,000 drawn by default, 60,000 at most); the rest the plan's (docs/details-to-agree-2026-12-06.md, 2 to 4): guesses
// until the bench measures them, and a story that uses the parts may set its own. Draws: 23, a draw a picture page (15 for
// 30,000 nodes at 64 px, NETK.pageFor), the nodes without a picture, the links, a selection's ribbons, its lit neighbours,
// the hover mark, the sharp pictures near the eye and two pages of labels (drawlab on a Quest 3 held 100 meshes of a draw
// each, 108 draws an eye; about 50 us of script a draw, both eyes: tools/packages/DRAWING.md). Step 17 (guesses until the
// bench measures them, DRAWING.md): sharp, the sharp pictures kept on the chip near the eye at once (sharpPx a side, their
// atlas 2,048 x 1,024 for 32 of 256 px, about 11 MB with its levels; 32, not 64: they draw over their thumbnails, and the
// meme set's near view already kept the Quest 3's GPU 96 to 97 % busy without them, bench job 20261207-125528-muzo);
// names, the nodes near the eye named at once. V3 (9 December 2026; the owner: "Real spheres"): netBalls, a network of at
// most so many nodes drawn as real spheres (NETV's choice, NETD's balls: 80 triangles a node past 500 nodes, 320 up to
// them; 2,000 at 80 triangles is 160,000, where drawlab held 10,000 such spheres on a Quest 3), netBallsMax, the most a
// story or a pack's hint (nodeBalls) may ask for (10,000: drawlab's spheres80; NETD's over() names a count past it).
// V5 (9 December 2026; the owner: a selected node's "links and its neighbours links, for use with networks where we cannot
// show all links all the time"): sel2, a selection's neighbours' own links drawn with it (the second-degree links), thinner
// and dimmer ribbons in the selection's own draw (no draw more), the strongest first: 2,000 since networks-v356 (4,000
// before; measured on both Quest 3s, jobs e6af on q3x and fra1 on q3u, a hub of 9,007 links near the eye: 4,000 cost about
// 1.1 ms a frame there, 2,000 half of it, nothing away from the head; tools/nets/SPEC.md, "The neighbours' links"; 0: none drawn).
const DRAW = { points: 100000, pictures: 100000, links: 20000, linksMax: 60000, sel: 4000, sel2: 2000, draws: 23, sharp: 32, sharpPx: 256, names: 24, netBalls: 2000, netBallsMax: 10000 };
//#part NETD
// ========================================================= NETWORK LOOK ==
// A network pack (NETK.load) drawn (tools/nets/SPEC.md, "NETD"): its nodes as pictures (opaque squares written to depth,
// no discard, as large as the chip's points go, their thumbnails on KTX2 picture pages transcoded in a worker of its own
// for the chip: ETC2, else ASTC, else BC1 on a laptop; a chip with none of them draws discs), as discs or as glow; its links
// additive, the strongest of each kind switched on sharing one draw range kept within DRAW; a selection lit (the nodes,
// their neighbours, and at most DRAW.sel of their links as ribbons, flat bands facing the eye in each link kind's colour;
// V5: and in the same draw at most DRAW.sel2 of the lit neighbours' own links, thinner and dimmer, beneath them);
// a hover mark; the nodes near the eye sharper (their 512-pixel pictures, fetched by the caller, cut to the thumbnail's
// middle square and kept at DRAW.sharpPx with their own smaller levels on an atlas of their own, at most DRAW.sharp at
// once) and named (LABELD, at most
// DRAW.names); labels of the caller's own on a layout (a time layout's years and lanes, a legend). In all at most 18 draws
// an eye for 100,000 nodes on 13 pages, 23 for 30,000 on 15 with the near pictures and two label pages.
// Nothing is thinned out, faded or hidden as a head comes near (the owner: "i want to see the networks up close"): only
// texture detail drops, apart from what points cannot do: a node stops growing at the chip's largest point (so very close
// it draws smaller than its size), and one whose middle leaves the view goes at once. Nodes are hidden only when the
// caller hides them (filter: a hub's kind, a layer switched off). Reads story globals only with typeof (GL, DRAW, LABELD),
// so the studio can take it too; needs NETK and DRAW (LABELD for names and labels).
// NETD.make(P, o) -> net; o: { renderer (GL.renderer), size (the layout's longest side, 1), node ([least, most] diameter
//   after the fit, [0.006, 0.02]), color (for nodes without one), look ('pictures' | 'discs' | 'glow'), pages (each page's address,
//   ArrayBuffer or a function i -> either), basis (the transcoder's folder, 'basis/'), layout (0), linkA (0.08), links
//   (DRAW.links), budget (fields over DRAW), order (renderOrder of the first page), kindColors (a '#rrggbb' a link kind, for
//   the ribbons), ribbon ([width, least pixels]: [0.004, 1.5], the width in the world's units, so metres in a headset),
//   ribbon2 (V5, the neighbours' links: [width, least pixels, alpha]: [half ribbon's width, 1, 0.35]; the selection's own 0.9),
//   sharp ({ get: i -> a Promise of node i's picture (a Blob) or null, n (DRAW.sharp), px (DRAW.sharpPx), min (48: drawn
//   pixels from which a near node asks for it), retry (10,000: ms after which one that could not be read is asked again) }), names (i -> node i's name: the near names), labels ({ h, near } in the
//   group's units: a label's height and the distance past which it grows, [0.012, 0.35]), balls (V3: true, its nodes drawn
//   as real spheres wherever they would be discs: no picture pages drawn and not the glow look; NETV says when) }
// net: { group (add it to the scene; NETD fits the layout inside it), update(now, camera) each frame, layout(l, now, secs),
//   links(k), filter({ on, sel, hide }), select(nodes), pick(origin, dir, r), hover(origin, dir, now, r), hoverAt(i),
//   sharp(on), names(on), axes(list), axesOn(on), labelSize(h, near), hidden(i), kinds(), stats(), brief() (a few counts for a signature read each
//   frame: { loaded, failed, pages, mode, hidden, links, sharpFailed }, one object kept), over(), mode(), ready (the pages
//   read, from the first update on), dispose(), look(l), size(i), gliding(), moved() (V1b: a count that grows whenever it
//   moves or adds something under its group, the fit's place in each frame of a glide and its last, the thick links made or
//   dropped, a labels' page made: a host whose walk of the scene must be told compares it each frame, as NETV does for the
//   studio's touch), V3's layoutAt(a, b, x), blending(), place(i, out) and fade(a) (below), V5's selMore() (below) }. P comes
//   from NETK.load; a pack fetched from elsewhere is loaded with { verify: true }.
// The neighbours' links (V5, 9 December 2026; tools/nets/SPEC.md, "The neighbours' links"): select(nodes) also draws the
//   lit neighbours' own links, the second-degree links: of the kinds the selection's switches keep (filter's sel), neither
//   end selected or hidden (filter's hide), no loop, the strongest first (NETK.ringSteps: the neighbours' rows merged, never
//   walked whole), at most DRAW.sel2, as thinner and dimmer ribbons (ribbon2) in the selection's own draw, beneath its own,
//   gliding and fading as they do. Only a selection draws them, never a hover (the owner, 9 December 2026: "When selected
//   only"). Chosen once a selection, never a frame: a selection of at most 512 own links takes the first 2,048 links off
//   the rows in select's own call (all a node of tens of links needs), the rest 2,048 a frame in update; past 512 own links
//   (a hub) select's call leaves them all to update (V5's review: the selecting frame holds only the own links), which
//   makes the choice in one frame and takes 2,048 a frame in the next. Drawn once all are chosen; selMore() is true
//   meanwhile, and select's answer says links2 (so far) and more. Nothing in a room: they follow from the selection on
//   every device. A bench job's switch net.sel2 (0 to DRAW.sel2; tools/bench/SPEC.md 23.2) sets their count, for an A/B.
// The balls (V3, 9 December 2026; tools/nets/SPEC.md, "The balls"): with o.balls, the nodes that would be discs are real
//   spheres, one instanced draw of an indexed icosphere (320 triangles up to 500 nodes, 80 past them), each at its node's
//   place (gliding as the points glide), its diameter its node's as a disc's (uNode by its size, through the fit; never
//   held to the chip's largest point, so the pick's capped ball is left out for them), its colour its node's, lit as
//   BALLD's balls (the same light), opaque and written to depth with no discard (a dithered twin only while fade is under
//   1). Hit, hover and select are the points': the same pick grid and ball, the same marks and ribbons; mode() 'balls'.
// layoutAt(a, b, x) (V3): layouts a and b blended at x (0 to 1), held, no glide: what a story's seekable network (netSet)
//   asks for at its time, the same whatever came before; the nodes drawn at the mix on the chip (uMix), b's places brought
//   into a's fit, so each node stands at the mix of where each layout's own fit draws it (the network keeps its size); only
//   a layout not already in place is sent again. At an end (x 0: a alone; x 1: b alone) it stands as
//   layout(l) leaves it once its glide ends: picked, named, its labels shown; between, it is moving as a glide is (no pick,
//   no hover, no names or labels: gliding() and blending() true). layout(l) after it glides from where it stands.
//   place(i, out): node i where it is drawn now, in the layout's units (a blend's: layout a's, b's brought into its fit; out a
//   Vector3). fade(a) (V3): the whole network
//   faded by a (a story's set coming and going): the links, ribbons, glows and marks by their brightness, the balls by a
//   dither, the points (pictures and discs) and the labels hidden below a half; -> a
// look(l) (NA, 8 December 2026; tools/nets/SPEC.md, "The look"): l's fields, each optional, changed in place (uniforms,
//   and only the thick links' own draw made or dropped), never a remake: node (the nodes' size, a factor on o.node), nodeB
//   (their brightness, a factor on their colour; the glow look's on its glow; a selection's marks keep theirs), pics (the
//   pictures' size, a factor on top of node, where pictures are drawn), linkW (the links' width in pixels: 1 the lines;
//   past 1 every drawn link a band facing the eye, one instanced draw, made then and dropped back at 1; its program
//   compiled ahead by prep), linkA (their brightness, a factor on o.linkA), names (the names' and the caller's labels'
//   height, a factor on labels.h); the pick's ball (no larger than the chip's largest point drawn near the eye), the near
//   query (the sharp pictures' threshold, the names) and the names' anchor follow the sizes -> the look now
//   (a new object: for a pane or a test, not each frame); size(i): node i's diameter as drawn, in the group's units
const NETD = (() => {
  const NONE = 0xffffffff;
  // the chip's picture formats and its largest point, once a renderer
  const CAPS = new WeakMap();
  function caps(r) {
    if (CAPS.has(r)) return CAPS.get(r);
    const gl = r.getContext(), has = n => !!gl.getExtension(n), pt = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
    const c = { etc2: has('WEBGL_compressed_texture_etc'), etc1: has('WEBGL_compressed_texture_etc1'), astc: has('WEBGL_compressed_texture_astc'),
      bc: has('WEBGL_compressed_texture_s3tc'), maxPt: pt && pt[1] ? pt[1] : 64 };
    CAPS.set(r, c);
    return c;
  }
  // the transcoder's format (Basis Universal's numbers) and three.js's for that chip, or null: discs. ETC first: a page
  // takes 4 bits a texel there (5.6 MB with its mips), 8 in ASTC
  const target = c => (c.etc2 ? { tf: 0, gl: 37492 } : c.etc1 ? { tf: 0, gl: 36196 } : c.astc ? { tf: 10, gl: 37808 } : c.bc ? { tf: 2, gl: 33776 } : null);
  // the transcoder (basis/basis_transcoder.js, three.js r133's) in a worker of its own: a page's KTX2 -> every level
  const SRC = `let M = null, ready = null;
onmessage = async e => {
  const d = e.data;
  if (d.init) { ready = new Promise((res, rej) => { try { importScripts(d.js); const m = { wasmBinary: d.wasm, onRuntimeInitialized: () => res(m) }; BASIS(m); } catch (err) { rej(err); } }).then(m => { m.initializeBasis(); M = m; }); ready.catch(() => {}); return; }
  try { await ready; } catch (err) { postMessage({ id: d.id, ok: false, fatal: true, err: 'the transcoder could not start: ' + ((err && err.message) || err) }); return; }
  const f = new M.KTX2File(new Uint8Array(d.bytes)), out = [];
  try {
    if (!f.isValid() || !f.startTranscoding()) throw new Error('not a picture page it can read');
    for (let L = 0; L < f.getLevels(); L++) {
      const li = f.getImageLevelInfo(L, 0, 0), dst = new Uint8Array(f.getImageTranscodedSizeInBytes(L, 0, 0, d.tf));
      if (!f.transcodeImage(dst, L, 0, 0, d.tf, 0, -1, -1)) throw new Error('its level ' + L + ' could not be transcoded');
      out.push({ width: li.origWidth, height: li.origHeight, data: dst });
    }
    postMessage({ id: d.id, ok: true, w: f.getWidth(), h: f.getHeight(), levels: out }, out.map(x => x.data.buffer));
  } catch (err) { postMessage({ id: d.id, ok: false, err: String((err && err.message) || err) }); } finally { f.close(); f.delete(); }
};`;
  // (a reader that could not start, or whose worker stopped, is broken: every page still to read fails at once, with one
  // reason; close() during the transcoder's fetch starts no worker)
  function reader(base) {
    let w = null, url = '', id = 0, ready = null, closed = false, broken = '';
    const wait = new Map(), fail = why => { for (const [, k] of wait) k.rej(new Error(why)); wait.clear(); };
    const stop = why => { broken = broken || why; if (w) w.terminate(); if (url) URL.revokeObjectURL(url); w = null; url = ''; fail(broken); };
    const start = () => fetch(base + 'basis_transcoder.wasm').then(r => { if (!r.ok) throw new Error('the transcoder could not be fetched (HTTP ' + r.status + ')'); return r.arrayBuffer(); }).then(wasm => {
      if (closed) throw new Error('closed');
      url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
      w = new Worker(url);
      w.onmessage = e => { const k = wait.get(e.data.id); wait.delete(e.data.id); if (e.data.fatal) stop(e.data.err); if (k) { if (e.data.ok) k.res(e.data); else k.rej(new Error(e.data.err)); } };
      w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); stop('the picture reader stopped'); };
      w.postMessage({ init: true, js: new URL(base + 'basis_transcoder.js', location.href).href, wasm }, [wasm]);
    }).catch(e => { stop(String((e && e.message) || e)); throw e; });
    return {
      run: (bytes, tf) => (broken ? Promise.reject(new Error(broken)) : (ready = ready || start()).then(() => new Promise((res, rej) => {
        if (!w) { rej(new Error(broken || 'closed')); return; }
        const i = ++id; wait.set(i, { res, rej }); w.postMessage({ id: i, bytes, tf }, [bytes]);
      }))),
      broken: () => broken,
      close() { closed = true; stop('closed'); },
    };
  }
  // ---- the shaders: positions glide from position to aTo (uMix); a node's diameter is uNode's (after the fit) by its size,
  // in pixels through the model-view's own scale, so a scaled scene or world draws it right; at least 1 px, at most the chip's.
  // A hidden node (filter: its size below 0) is put outside the view (OFF), so no point of it is drawn
  const OFF = 'if (aSize < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }';
  const HEAD = `
attribute vec3 aTo; attribute vec4 aCol; attribute float aSize, aPic;
uniform float uMix, uHalfH, uFit, uMaxPt, uK; uniform vec2 uNode; uniform vec3 uCol;
varying vec3 vC;
float netPx(vec4 mv) { return clamp(uK * mix(uNode.x, uNode.y, aSize) / uFit * length(modelViewMatrix[0].xyz) * uHalfH * projectionMatrix[1][1] / max(-mv.z, 1e-4), 1.0, uMaxPt); }
vec4 netMv() { vC = aCol.a > 0.5 ? aCol.rgb : uCol; return modelViewMatrix * vec4(mix(position, aTo, uMix), 1.0); }
`;
  // pictures: the thumbnail's cell on its page; the level never past uLodMax, where a thumbnail is one 4 x 4 block (the
  // levels past it mix thumbnails: tools/nets/SPEC.md, "Bleeding"), and the lookup kept half a texel of that level inside
  // its cell, so a neighbour never bleeds in
  const PIC_V = HEAD + `
uniform float uLodMax, uCellPx; uniform vec2 uGrid;
varying vec2 vCell; varying float vBias, vIn;
void main() {
  ${OFF}
  vec4 mv = netMv(); gl_Position = projectionMatrix * mv;
  float px = netPx(mv); gl_PointSize = px;
  vCell = vec2(mod(aPic, uGrid.x), floor(aPic / uGrid.x));
  float lod = log2(uCellPx / px);
  vBias = min(0.0, uLodMax - lod);
  vIn = 0.5 * exp2(clamp(ceil(lod), 0.0, uLodMax)) / uCellPx;
}`;
  // (uB: the nodes' brightness, look's nodeB, on pictures, discs and glow alike)
  const PIC_F = `uniform sampler2D uMap; uniform vec2 uGrid; uniform float uB; varying vec2 vCell; varying float vBias, vIn;
void main() { vec2 pc = clamp(gl_PointCoord, vec2(vIn), vec2(1.0 - vIn)); gl_FragColor = vec4(texture2D(uMap, (vCell + pc) / uGrid, vBias).rgb * uB, 1.0); }`;
  const DOT_V = HEAD + `void main() { ${OFF} vec4 mv = netMv(); gl_Position = projectionMatrix * mv; gl_PointSize = netPx(mv); }`;
  // the sharp pictures near the eye (step 17): drawn over their nodes' thumbnails at the very same place and size (the
  // depth test lets an equal depth through), each from its cell on the atlas (aSh; -1 none), only once a node is drawn at
  // least uMinPx (smaller, the thumbnail is as sharp); the levels past a cell of 8 texels never read and the lookup kept
  // half a texel inside its cell, as the pages' (Bleeding)
  const SH_V = HEAD + `
attribute float aSh; uniform float uMinPx, uCellPx, uLodMax; uniform vec2 uGrid;
varying vec2 vCell; varying float vBias, vIn;
void main() {
  ${OFF}
  vec4 mv = netMv(); float px = netPx(mv);
  if (aSh < 0.0 || px < uMinPx) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  gl_Position = projectionMatrix * mv; gl_PointSize = px;
  vCell = vec2(mod(aSh, uGrid.x), floor(aSh / uGrid.x));
  float lod = log2(uCellPx / px);
  vBias = min(0.0, uLodMax - lod);
  vIn = 0.5 * exp2(clamp(ceil(lod), 0.0, uLodMax)) / uCellPx;
}`;
  // the selection's links as ribbons (step 17: a line is one pixel wide in a headset): a band from one end to the other,
  // turned about its own line to face the eye (across both the line and the eye's ray to it), uW wide in the world's units
  // and at least uPx pixels, in its link kind's colour at uA; its ends glide with the nodes (aA to aAt, aB to aBt by uMix).
  // V5: a lit neighbour's own link (the second-degree links, the colour's fourth byte 0) in the same draw, uW2 wide, at
  // least uPx2 pixels, at uA2 (thinner and dimmer). position: x 0 or 1 (which end), y -1 or 1 (which side); one instance a link
  const RIB_V = `
attribute vec3 aA, aAt, aB, aBt; attribute vec4 aKc;
uniform float uMix, uHalfH, uW, uPx, uA, uW2, uPx2, uA2; varying vec4 vC;
void main() {
  vec4 a = modelViewMatrix * vec4(mix(aA, aAt, uMix), 1.0), b = modelViewMatrix * vec4(mix(aB, aBt, uMix), 1.0);
  vec4 p = position.x < 0.5 ? a : b;
  vec3 s = cross(b.xyz - a.xyz, p.xyz); float l = length(s);
  s = l > 1e-12 ? s / l : vec3(0.0, 1.0, 0.0);
  bool own = aKc.a > 0.5;
  float w = max(own ? uW : uW2, (own ? uPx : uPx2) * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  p.xyz += s * (position.y * 0.5 * w);
  vC = vec4(aKc.rgb, own ? uA : uA2); gl_Position = projectionMatrix * p;
}`;
  const RIB_F = `varying vec4 vC; void main() { gl_FragColor = vC; }`;
  // the link kinds' colours where the caller gives none (a kind its own, in the kinds' order)
  const KIND_COLS = ['#46d9ff', '#ffd166', '#ff6b8b', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
  const DISC_F = `uniform float uB; varying vec3 vC; void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vC * (1.0 - 0.9 * d) * uB, 1.0); }`;
  const GLOW_F = `uniform float uA, uB; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vC, vec3(1.0), 0.45), pow(max(0.0, 1.0 - d), 1.5) * uA * uB); }`;
  const LINE_V = HEAD + `void main() { gl_Position = projectionMatrix * netMv(); }`;
  const LINE_F = `uniform float uA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, uA); }`;
  // thick links (NA, look's linkW past one pixel): each drawn link a band facing the eye uPx pixels wide (the ribbons' way,
  // RIB_V), each end in its node's colour as a line's, gliding with its ends (aA to aAt, aB to aBt by uMix); additive with
  // the lines' own LINE_F, so a pixel of it is as bright as a line's. position: x 0 or 1 (which end), y -1 or 1 (which side)
  const THICK_V = `
attribute vec3 aA, aAt, aB, aBt; attribute vec4 aCa, aCb;
uniform float uMix, uHalfH, uPx; uniform vec3 uCol; varying vec3 vC;
void main() {
  vec4 a = modelViewMatrix * vec4(mix(aA, aAt, uMix), 1.0), b = modelViewMatrix * vec4(mix(aB, aBt, uMix), 1.0);
  bool e = position.x < 0.5; vec4 p = e ? a : b; vec4 c = e ? aCa : aCb;
  vec3 s = cross(b.xyz - a.xyz, p.xyz); float l = length(s);
  s = l > 1e-12 ? s / l : vec3(0.0, 1.0, 0.0);
  p.xyz += s * (position.y * 0.5 * uPx * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  vC = c.a > 0.5 ? c.rgb : uCol; gl_Position = projectionMatrix * p;
}`;
  // the balls (V3): an icosphere of radius 1 at each node (an instance a node: iPos gliding to iTo by uMix, iCol, iSize,
  // the twins of the points' own arrays), its diameter the node's as a disc's (uNode by its size, through the fit), a hidden
  // node (size below 0) put outside the view; lit as BALLD's balls (its light in the eye's frame, the same numbers), opaque.
  // Far away a sphere is drawn no smaller than 0.8 px in radius (its 80 or 320 triangles' outline still holds a pixel's
  // centre wherever it falls: no shimmer of a sub-pixel sphere), as a disc is drawn no smaller than 1 px; near, as large as
  // it is (no cap: a real sphere). FADE (the twin while the set fades, fade): a 4 x 4 dither shows that share of its pixels
  const BALL_V = `
attribute vec3 iPos, iTo; attribute vec4 iCol; attribute float iSize;
uniform float uMix, uFit, uHalfH; uniform vec2 uNode; uniform vec3 uCol;
varying vec3 vC, vN, vP;
void main() {
  if (iSize < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vC = iCol.a > 0.5 ? iCol.rgb : uCol;
  vec3 c = mix(iPos, iTo, uMix); float r = 0.5 * mix(uNode.x, uNode.y, iSize) / uFit;
  float px = r * length(modelViewMatrix[0].xyz) * uHalfH * projectionMatrix[1][1] / max(-(modelViewMatrix * vec4(c, 1.0)).z, 1e-4);
  vec4 mv = modelViewMatrix * vec4(c + position * (r * max(1.0, 0.8 / max(px, 1e-6))), 1.0);
  vN = normalMatrix * position; vP = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
  const BALL_F = `uniform float uB, uFade; varying vec3 vC, vN, vP;
float netB2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
vec3 balShade(vec3 c, vec3 n, float nv) {
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float diff = max(dot(n, L), 0.0), spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0), rim = pow(1.0 - nv, 2.0);
  return c * (0.42 + 0.62 * diff) * (0.78 + 0.22 * nv) + 0.22 * spec + 0.18 * rim * c;
}
void main() {
#ifdef FADE
  vec2 a = gl_FragCoord.xy; if (netB2(0.5 * a) * 0.25 + netB2(a) + 1.0 / 32.0 >= uFade) discard;
#endif
  vec3 n = normalize(vN); float nv = max(dot(n, normalize(-vP)), 0.0);
  gl_FragColor = vec4(balShade(vC, n, nv) * uB, 1.0);
}`;
  // (an indexed icosphere of radius 1, its normals its positions: BALLD's, detail 1 (42 corners, 80 triangles) or 2 (162, 320))
  const ICO = {};
  function ico(detail) {
    if (ICO[detail]) return ICO[detail];
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < detail; d++) {
      const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { const v = [0, 1, 2].map(i => V[a][i] + V[b][i]), l = Math.hypot(v[0], v[1], v[2]); V.push(v.map(x => x / l)); mid.set(k, V.length - 1); } return mid.get(k); };
      F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
    }
    return (ICO[detail] = { pos: new Float32Array([].concat(...V)), idx: new Uint16Array([].concat(...F)), tris: F.length, detail });
  }

  function make(P, o) {
    o = o || {};
    const T = THREE, n = P.n, r = o.renderer || (typeof GL !== 'undefined' && GL.renderer) || null;
    const B = Object.assign({}, typeof DRAW === 'object' ? DRAW : {}, o.budget || {});
    const cap = r ? caps(r) : { maxPt: 64 }, pics = P.pic && P.head.pics && P.head.pics.pages ? P.head.pics : null;
    const tgt = (o.look || 'pictures') === 'pictures' && pics && o.pages ? target(cap) : null;
    const ballsOn = !!o.balls && !tgt && o.look !== 'glow';   // (V3: the nodes that would be discs drawn as spheres)
    const lodMax = pics ? Math.max(0, Math.log2(pics.px / 4)) : 0;
    // the draw order: the nodes on each page together (page by page), then those without a picture
    const ord = new Uint32Array(n), at = new Uint32Array(n), pages = [];
    let k = 0;
    if (pics) {
      const cnt = new Uint32Array(pics.pages + 1), pg = i => (P.pic[i] === NONE ? pics.pages : Math.floor(P.pic[i] / pics.per));
      for (let i = 0; i < n; i++) cnt[pg(i)]++;
      const st = new Uint32Array(pics.pages + 2);
      for (let p = 0; p <= pics.pages; p++) st[p + 1] = st[p] + cnt[p];
      const fill = st.slice(0, pics.pages + 1);
      for (let i = 0; i < n; i++) { const s = fill[pg(i)]++; ord[s] = i; at[i] = s; }
      for (let p = 0; p < pics.pages; p++) pages.push({ p, start: st[p], count: cnt[p], c: new Float32Array(3), tex: null, ready: null, state: 0 });
      k = st[pics.pages];
    } else for (let i = 0; i < n; i++) { ord[i] = i; at[i] = i; }
    if (!tgt) { pages.length = 0; k = 0; }   // (discs or glow: every node in one draw)
    const rest = { start: k, count: n - k };
    // the shared attributes, in draw order
    const posA = new Float32Array(3 * n), toA = new Float32Array(3 * n), colA = new Uint8Array(4 * n), sizeA = new Float32Array(n), picA = new Float32Array(n);
    const lay = l => P.layout(Math.max(0, Math.min(P.layouts.length - 1, l | 0)));
    const put = (dst, l) => { const s = lay(l); for (let j = 0; j < n; j++) { const i = ord[j]; dst[3 * j] = s[3 * i]; dst[3 * j + 1] = s[3 * i + 1]; dst[3 * j + 2] = s[3 * i + 2]; } };
    let cur = Math.max(0, Math.min(P.layouts.length - 1, o.layout | 0));
    put(posA, cur); toA.set(posA);
    let posL = cur, toL = cur, toIn = -1;   // (V3: the layout each holds, -1 a glide's or a blend's mix; toIn the layout whose fit
    // toA's places were brought into for a blend, -1 its own; layoutAt sends only what changed)
    let bA = -1, bB = -1, bX = 0, FA = 1;   // (V3: a blend held, layoutAt's a, b and mix (bX 0: none); the fade, fade(a))
    for (let j = 0; j < n; j++) { const i = ord[j]; colA.set(P.col.subarray(4 * i, 4 * i + 4), 4 * j); sizeA[j] = P.size[i]; picA[j] = pics && P.pic[i] !== NONE ? P.pic[i] % pics.per : -1; }
    // (each node's own size kept: a hidden node's is -1 while hidden, filter; hid a byte a node, in the pack's order, which
    // the pick grid leaves out)
    const size0 = sizeA.slice(), hid = new Uint8Array(n);
    let hidAny = false, hidN = 0;
    const aPos = new T.BufferAttribute(posA, 3), aTo = new T.BufferAttribute(toA, 3), aCol = new T.BufferAttribute(colA, 4, true), aSize = new T.BufferAttribute(sizeA, 1), aPic = new T.BufferAttribute(picA, 1);
    const geo = (start, count, index) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', aPos); g.setAttribute('aTo', aTo); g.setAttribute('aCol', aCol); g.setAttribute('aSize', aSize); g.setAttribute('aPic', aPic);
      if (index) g.setIndex(new T.BufferAttribute(index, 1));
      g.setDrawRange(start, count);
      return g;
    };
    // the uniforms the materials share
    // (nodeD: the nodes' [least, most] diameter as drawn now, o.node by the look's node factor; the pick's ball, the near
    // query and the names' anchor read it live)
    const col = o.color ? new T.Color(o.color) : new T.Color(0.55, 0.72, 1.0), nodeD0 = (o.node || [0.006, 0.02]).slice(0, 2), nodeD = nodeD0.slice();
    const U = { uMix: { value: 0 }, uHalfH: { value: 400 }, uFit: { value: 1 }, uMaxPt: { value: cap.maxPt }, uNode: { value: new T.Vector2(nodeD[0], nodeD[1]) }, uCol: { value: col }, uB: { value: 1 } };
    // (the look, NA: each a factor on what make was given, but linkW, the links' width in pixels; look(l) sets them)
    const LK = { node: 1, nodeB: 1, pics: 1, linkW: 1, linkA: 1, names: 1 };
    const mat = (vs, fs, more, look) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, U, more), vertexShader: vs, fragmentShader: fs }, look || {}));
    const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
    const disc = mat(DOT_V, DISC_F, { uK: { value: 1 } });
    const linkA0 = o.linkA === undefined ? 0.08 : o.linkA, lineA = { value: linkA0 };
    const lineM = mat(LINE_V, LINE_F, { uK: { value: 1 }, uA: lineA }, add);
    // (a selection's lit neighbours and marks keep their own brightness, uB 1: they stay clear on a dimmed network)
    const glowM = mat(DOT_V, GLOW_F, { uK: { value: 2.4 }, uA: { value: 0.75 }, uB: { value: 1 } }, add), markM = mat(DOT_V, GLOW_F, { uK: { value: 3.6 }, uA: { value: 1 }, uB: { value: 1 } }, add);
    const PK = { value: 1 };   // (the pictures' size, the look's pics: the pages' and the sharp pictures' uK, one value they share)
    const group = new T.Group(), inner = new T.Group();
    group.name = o.name || 'net'; group.add(inner);
    // (V1b) what it moved or added under its group, counted: the fit's place (each frame of a glide and its last, where the
    // glide ends), the thick links made or dropped (a drop leaves nothing to place: one walk more, harmless), a labels' page
    // made; not prep's stand-in band (made and let go in one call). moved() gives it, for a host whose walk of the scene must be
    // told (the studio's touch: NETV). What else changes under the group after make (the ribbons, the lit neighbours, the
    // marks, the sharp pictures, the labels' order and places) changes visibility, draw ranges and attributes only, never a
    // node's place or a new node, which is all such a walk looks for
    let mvN = 0;
    const obj = (g, m, ro) => { const x = new T.Points(g, m); x.frustumCulled = false; x.renderOrder = ro || 0; inner.add(x); return x; };
    const base = o.order | 0;
    for (const pg of pages) { pg.obj = obj(geo(pg.start, pg.count), disc, base + pg.p); pg.mat = null; }
    const glowAll = o.look === 'glow' ? mat(DOT_V, GLOW_F, { uK: { value: 1.6 }, uA: { value: o.glowA === undefined ? 0.8 : o.glowA } }, add) : null;
    // (V3) the balls: their instanced attributes the twins of the points' (the same arrays, each sent with its twin: dirty),
    // one draw in the discs' place; a dithered twin of their material while the set fades (FA under 1), both compiled by prep
    const TW = new Map(), FADE = { value: 1 };
    const dirty = a => { a.needsUpdate = true; const t = TW.get(a); if (t) t.needsUpdate = true; };
    let ballM = null, ballFM = null, ballI = null;
    function ballObj() {
      const I = ballI = ico(n <= 500 ? 2 : 1), g = new T.InstancedBufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(I.pos, 3)); g.setIndex(new T.BufferAttribute(I.idx, 1));
      for (const [k, a] of [['iPos', aPos], ['iTo', aTo], ['iCol', aCol], ['iSize', aSize]]) { const x = new T.InstancedBufferAttribute(a.array, a.itemSize, a.normalized); g.setAttribute(k, x); TW.set(a, x); }
      g.instanceCount = n;
      ballM = mat(BALL_V, BALL_F, { uFade: FADE }); ballFM = mat(BALL_V, BALL_F, { uFade: FADE }, { defines: { FADE: '' } });
      const x = new T.Mesh(g, ballM); x.frustumCulled = false; x.renderOrder = base + pages.length; inner.add(x);
      return x;
    }
    const restObj = rest.count ? (ballsOn ? ballObj() : obj(geo(rest.start, rest.count), glowAll || disc, base + pages.length)) : null;
    // the links' kinds (step 17: the pack's k and kinds; a pack without them, one kind): each kind's links strongest first
    // (the pack's order kept: a counting sort), so the drawn ones are shared among the kinds switched on, the strongest of
    // each, and one kind's weights never crowd out another's
    const K = P.k && P.kinds ? P.kinds.length : 1, kOf = K > 1 || P.k ? P.k : null;
    const kAt = new Uint32Array(K + 1), byK = kOf ? new Uint32Array(P.m) : null;
    if (kOf) {
      for (let e = 0; e < P.m; e++) kAt[kOf[e] + 1]++;
      for (let q = 0; q < K; q++) kAt[q + 1] += kAt[q];
      const fill = kAt.slice(0, K);
      for (let e = 0; e < P.m; e++) byK[fill[kOf[e]]++] = e;
    } else kAt[1] = P.m;
    const kOn = new Uint8Array(K).fill(1), selOn = new Uint8Array(K).fill(1), kGive = new Uint32Array(K), kHas = new Uint32Array(K);
    const kCol = new Uint8Array(3 * K);
    for (let q = 0; q < K; q++) { const c = new T.Color((o.kindColors && o.kindColors[q]) || KIND_COLS[q % KIND_COLS.length]); kCol[3 * q] = Math.round(c.r * 255); kCol[3 * q + 1] = Math.round(c.g * 255); kCol[3 * q + 2] = Math.round(c.b * 255); }
    // the links drawn, in one range: at most linksMax, shared among the kinds on (each kind its even share of the count
    // asked, what a kind lacks given to the others), within a kind the strongest first, none with a hidden end
    const LM = Math.min(P.m, B.linksMax), li = new Uint32Array(2 * Math.max(1, LM));
    const linkG = geo(0, 0, li), linkO = new T.LineSegments(linkG, lineM);
    linkG.index.setUsage(T.DynamicDrawUsage); linkG.index.onUpload(() => { linkG.index.clearUpdateRanges(); });
    linkO.frustumCulled = false; inner.add(linkO);
    let drawn = 0, want = 0;
    const linkAt = (q, x) => (byK ? byK[kAt[q] + x] : x);
    const shown = e => !hid[P.e[2 * e]] && !hid[P.e[2 * e + 1]];
    // (each kind's strongest shown links, at most want, kept with the hidden nodes and the count they were found for: a
    // switch of the kinds alone only copies them (the meme set's every kind on, with 12,533 nodes hidden: a walk of up to
    // all 397,360 links twice, 4 to 7 ms a switch here before); a kind is walked again only once the hidden nodes or the
    // count changed, and only while it is on, once)
    const kList = [], kLen = new Uint32Array(K), kVer = new Float64Array(K).fill(-1);
    let hidVer = 0;
    function kindLinks(q) {
      const ver = hidVer * (LM + 1) + want;   // (want is at most LM)
      if (kVer[q] === ver) return kLen[q];
      const need = Math.max(1, Math.min(want, kAt[q + 1] - kAt[q])), L = kList[q] && kList[q].length >= need ? kList[q] : (kList[q] = new Uint32Array(need));
      let c = 0;
      for (let x = 0, len = kAt[q + 1] - kAt[q]; x < len && c < want; x++) { const e = linkAt(q, x); if (!hidAny || shown(e)) L[c++] = e; }
      kLen[q] = c; kVer[q] = ver;
      return c;
    }
    function relink() {
      let on = 0;
      for (let q = 0; q < K; q++) {
        kHas[q] = 0; kGive[q] = 0;
        if (!kOn[q]) continue;
        on++;
        kHas[q] = kindLinks(q);
      }
      // (the shares: the kinds that have fewest first, each the rest's even part, so what one lacks goes to the others)
      let left = Math.min(want, LM), rest = on;
      const done = new Uint8Array(K);
      for (let t = 0; t < on; t++) {
        let b = -1;
        for (let q = 0; q < K; q++) if (kOn[q] && !done[q] && (b < 0 || kHas[q] < kHas[b])) b = q;
        done[b] = 1;
        const g = Math.min(kHas[b], Math.ceil(left / rest));
        kGive[b] = g; left -= g; rest--;
      }
      let t = 0;
      for (let q = 0; q < K; q++) {
        const L = kList[q];
        for (let c = 0; c < kGive[q]; c++) { const e = L[c]; li[2 * t] = at[P.e[2 * e]]; li[2 * t + 1] = at[P.e[2 * e + 1]]; t++; }
      }
      drawn = t;
      linkG.index.clearUpdateRanges(); linkG.index.addUpdateRange(0, Math.max(1, 2 * t)); linkG.index.needsUpdate = true;
      linkG.setDrawRange(0, 2 * drawn); linkO.visible = drawn > 0 && !thick;
      thickFill(false);
      return drawn;
    }
    // ---- thick links (NA, the owner, 8 December 2026: "how thick they are and how bright they are"): the look's linkW past
    // one pixel, every drawn link a band that many pixels wide facing the eye (THICK_V), one instanced draw in the lines'
    // place, as bright a pixel as a line (the same uA). Made when the width first goes past one pixel (its arrays as many
    // links as are asked for, made again larger only when more are drawn), filled at each choice of links (relink), a new
    // layout and a glide's end (a pass over the links drawn then, never in a frame that changes nothing: no garbage a frame),
    // and dropped when the width comes back to one (its geometry freed; its material kept, so its program is not made again;
    // that program made ahead by prep, a stand-in band compiled on the loading card)
    let thick = null, thickM = null;
    function thickMake(cap) {
      const g = new T.InstancedBufferGeometry(), A = {};
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
      g.setIndex([0, 2, 1, 1, 2, 3]);
      for (const k of ['aA', 'aAt', 'aB', 'aBt']) g.setAttribute(k, A[k] = new T.InstancedBufferAttribute(new Float32Array(3 * cap), 3));
      for (const k of ['aCa', 'aCb']) g.setAttribute(k, A[k] = new T.InstancedBufferAttribute(new Uint8Array(4 * cap), 4, true));
      for (const k in A) A[k].setUsage(T.DynamicDrawUsage);
      g.instanceCount = 0;
      if (!thickM) thickM = new T.ShaderMaterial({ uniforms: { uMix: U.uMix, uHalfH: U.uHalfH, uCol: U.uCol, uPx: { value: LK.linkW }, uA: lineA }, vertexShader: THICK_V, fragmentShader: LINE_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      const x = new T.Mesh(g, thickM);
      x.frustumCulled = false; x.visible = false; x.renderOrder = linkO.renderOrder; inner.add(x); mvN++;
      return { g, A, o: x, cap };
    }
    const thickFree = x => { inner.remove(x.o); x.g.dispose(); mvN++; };
    function thickDrop() { if (!thick) return; thickFree(thick); thick = null; }
    // (ends: a glide's end, where each end's start is where it glided to: two copies; else every drawn link's ends and
    // colours from the nodes' places (where they are, where they glide to) and colours, in the lines' order)
    function thickFill(ends) {
      if (!thick) return;
      if (drawn > thick.cap) { thickDrop(); thick = thickMake(Math.max(drawn, want)); }
      const A = thick.A, m = drawn;
      if (ends) { A.aA.array.set(A.aAt.array.subarray(0, 3 * m)); A.aB.array.set(A.aBt.array.subarray(0, 3 * m)); }
      else {
        const a0 = A.aA.array, a1 = A.aAt.array, b0 = A.aB.array, b1 = A.aBt.array, ca = A.aCa.array, cb = A.aCb.array;
        for (let t = 0; t < m; t++) {
          const a = li[2 * t], b = li[2 * t + 1];
          for (let c = 0; c < 3; c++) { a0[3 * t + c] = posA[3 * a + c]; a1[3 * t + c] = toA[3 * a + c]; b0[3 * t + c] = posA[3 * b + c]; b1[3 * t + c] = toA[3 * b + c]; }
          for (let c = 0; c < 4; c++) { ca[4 * t + c] = colA[4 * a + c]; cb[4 * t + c] = colA[4 * b + c]; }
        }
      }
      for (const k of ends ? ['aA', 'aB'] : ['aA', 'aAt', 'aB', 'aBt', 'aCa', 'aCb']) { const x = A[k]; x.clearUpdateRanges(); x.addUpdateRange(0, Math.max(1, m * x.itemSize)); x.needsUpdate = true; }
      thick.g.instanceCount = m; thick.o.visible = m > 0;
    }
    const links = kk => { want = Math.max(0, Math.min(LM, kk === undefined ? B.links : kk | 0)); return relink(); };
    links(o.links);
    // the selection: its links (at most B.sel, of the kinds its own switches keep) as ribbons in a draw of their own, and in
    // the same draw (V5) its lit neighbours' own links, the second-degree links (at most B.sel2, dimmer and thinner, beneath
    // the selection's own); its nodes' neighbours glowing (one draw), the selected nodes and the hover mark glowing brighter
    // (a few points of their own, placed each frame)
    const SL = Math.max(0, B.sel | 0), ni = new Uint32Array(Math.max(1, SL)), selE = new Uint32Array(Math.max(1, SL));
    const SL2 = Math.max(0, (B.sel2 === undefined ? 4000 : B.sel2) | 0), RN = Math.max(1, SL + SL2);
    // (V5: the second-degree links chosen and the lit neighbours they hang from, by node; the heap the choice walks the
    // neighbours' rows with, ringSteps'; a byte a node, the selected ones 1: all made once here, so a selection makes only
    // the stepper)
    const sel2E = new Uint32Array(Math.max(1, SL2)), nbN = new Uint32Array(Math.max(1, SL)), selMk = new Uint8Array(n);
    const RK = { out: sel2E, hk: new Uint32Array(Math.max(1, SL)), hp: new Uint32Array(Math.max(1, SL)), hu: new Uint32Array(Math.max(1, SL)) };
    const ribG = new T.InstancedBufferGeometry(), RW = o.ribbon || [0.004, 1.5], RW2 = o.ribbon2 || [RW[0] / 2, 1, 0.35];
    ribG.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
    ribG.setIndex([0, 2, 1, 1, 2, 3]);
    const rib = {};
    for (const [k, a] of [['aA', 3], ['aAt', 3], ['aB', 3], ['aBt', 3]]) ribG.setAttribute(k, rib[k] = new T.InstancedBufferAttribute(new Float32Array(a * RN), a));
    ribG.setAttribute('aKc', rib.aKc = new T.InstancedBufferAttribute(new Uint8Array(4 * RN), 4, true));
    // (sent to the chip by ranges, ribSend: the first upload sends the whole arrays and leaves a range set before it in place,
    // so it is put back to the whole here, as the links' index does)
    for (const k in rib) { const x = rib[k]; x.setUsage(T.DynamicDrawUsage); x.onUpload(() => { x.clearUpdateRanges(); }); }
    ribG.instanceCount = 0;
    const ribM = new T.ShaderMaterial({ uniforms: { uMix: U.uMix, uHalfH: U.uHalfH, uW: { value: RW[0] }, uPx: { value: RW[1] }, uA: { value: 0.9 },
      uW2: { value: RW2[0] }, uPx2: { value: RW2[1] }, uA2: { value: RW2[2] } }, vertexShader: RIB_V, fragmentShader: RIB_F, transparent: true, depthWrite: false });
    const selO = new T.Mesh(ribG, ribM); selO.frustumCulled = false; selO.visible = false; selO.renderOrder = base + pages.length + 2; inner.add(selO);
    let selN = 0, selN2 = 0, ring = null, ringJ = 0;
    // (V5's review: the bench's switch net.sel2, tools/bench/SPEC.md 23.2: a job's count of neighbours' links, 0 to SL2, so
    // one A/B job compares none with the budget on a selection held still; outside a job that set it (and so outside bench
    // mode) always SL2, the shipped budget. Read at each selection and, while one is shown, each frame (a Map lookup): a
    // change chooses the selection's links again. K2: the count the selection on show was chosen with. Never in a room)
    const sel2Ab = () => (typeof HOST === 'object' && HOST && HOST.bench && typeof HOST.bench.ab === 'function' ? Math.max(0, Math.min(SL2, HOST.bench.ab('net.sel2', SL2) | 0)) : SL2);
    let K2 = SL2;
    // (one ribbon, instance q, link e: its ends where their nodes are now and where they glide to, its kind's colour, and in
    // the colour's fourth byte whose it is: 255 the selection's own, 0 a neighbour's)
    const rib1 = (q, e, own) => {
      const a = at[P.e[2 * e]], b = at[P.e[2 * e + 1]], kq = kOf ? kOf[e] : 0;
      for (let c = 0; c < 3; c++) { rib.aA.array[3 * q + c] = posA[3 * a + c]; rib.aAt.array[3 * q + c] = toA[3 * a + c]; rib.aB.array[3 * q + c] = posA[3 * b + c]; rib.aBt.array[3 * q + c] = toA[3 * b + c]; rib.aKc.array[4 * q + c] = kCol[3 * kq + c]; }
      rib.aKc.array[4 * q + 3] = own;
    };
    // (instances [0, m) sent to the chip: only those, added to the ranges not yet sent (r128: joined with them); three.js
    // clears its ranges once it has sent them)
    const ribSend = m => {
      for (const k in rib) {
        const x = rib[k];
        x.addUpdateRange(0, Math.max(1, m * x.itemSize)); x.needsUpdate = true;
      }
    };
    // (the ribbons where their nodes are now and where they glide to: at a selection, when its neighbours' links are chosen,
    // at a new layout and a glide's end. The neighbours' first, the selection's own after them, so drawn over them)
    const ribFill = () => {
      for (let q = 0; q < selN2; q++) rib1(q, sel2E[q], 0);
      for (let q = 0; q < selN; q++) rib1(selN2 + q, selE[q], 255);
      ribSend(selN2 + selN);
      ribG.instanceCount = selN2 + selN; selO.visible = selN2 + selN > 0;
    };
    // (V5's review: once the neighbours' links are chosen, the own ribbons, already there in [0, selN), moved up behind them
    // by a copy (a memmove an attribute) and only the neighbours' written in front: half ribFill's writes in that frame)
    const ribGrow = () => {
      if (selN2) for (const k in rib) { const x = rib[k], is = x.itemSize; x.array.copyWithin(selN2 * is, 0, selN * is); }
      for (let q = 0; q < selN2; q++) rib1(q, sel2E[q], 0);
      ribSend(selN2 + selN);
      ribG.instanceCount = selN2 + selN; selO.visible = selN2 + selN > 0;
    };
    // (V5) the second-degree links: a lit neighbour's link whose other end is neither selected nor hidden, of a kind the
    // selection's switches keep, no loop. Chosen RING_STEP links off the neighbours' rows a call. A selection of at most
    // RING_NOW own links (below) makes the choice and takes its first step in its own call (a node of tens of links: done
    // there); past them its own call leaves both to update (V5's review: so the selecting frame holds only the own links),
    // which makes the choice (the heap over the lit neighbours' rows, ringJ of them) in one frame and steps in the next ones
    // (the biggest hub of a 100,000-node pack, 26,556 links, its 4,000 lit neighbours, in Node: 5 frames of 0.3 to 0.45 ms,
    // the heap's, three steps' of 2,048 and the last's with the ribbons; at most about 1.5 ms before the JIT, the first
    // selections). o.ringStep: another count a call (a test's few, to see the steps)
    const RING_STEP = o.ringStep > 0 ? Math.ceil(o.ringStep) : 2048;
    const ringOk = (e, a, b) => a !== b && !selMk[b] && !hid[b] && !!selOn[kOf ? kOf[e] : 0];
    const ringMake = j => { ringJ = 0; ring = K2 && j && !dead ? NETK.ringSteps(P, nbN, j, K2, ringOk, null, RK) : null; };
    const ringStep = () => { if (ring.step(RING_STEP)) { selN2 = ring.n; ring = null; return true; } return false; };
    const ringBusy = () => !!ring || ringJ > 0;
    const nbG = new T.BufferGeometry(); nbG.setAttribute('position', aPos); nbG.setAttribute('aTo', aTo); nbG.setAttribute('aCol', aCol); nbG.setAttribute('aSize', aSize); nbG.setIndex(new T.BufferAttribute(ni, 1)); nbG.setDrawRange(0, 0);
    // (V5: the lit neighbours' glow and the marks drawn after the ribbons, over them: a neighbour of a hub has its own
    // hundred links' ribbons starting at it, which drawn over its glow hid it in the headless pictures; under the labels.
    // Their depth test stays on (glowM's, markM's default), so a node in front still hides them: only their order among the
    // see-through draws moved, and against the links, additive as they are, the order changes nothing)
    const nbO = obj(nbG, glowM, base + pages.length + 3); nbO.visible = false;
    const MK = 16, mp = new Float32Array(3 * MK), mc = new Uint8Array(4 * MK), ms = new Float32Array(MK), mk = new T.BufferGeometry();
    mk.setAttribute('position', new T.BufferAttribute(mp, 3)); mk.setAttribute('aTo', mk.attributes.position); mk.setAttribute('aCol', new T.BufferAttribute(mc, 4, true)); mk.setAttribute('aSize', new T.BufferAttribute(ms, 1));
    const mkO = obj(mk, markM, base + pages.length + 3); mkO.visible = false;
    let sel = [], hov = -1, hovT = -1, glide = null, dead = false;
    // the pick grid of each layout: built here and when a layout is chosen, never in a frame of pointing
    // (a layout's pick grid: built whole when first asked, or finished whole if prep had begun it a slice a call)
    const grids = [], gridB = [], gridOf = l => grids[l] || (grids[l] = gridB[l] ? gridB[l].step(Infinity) : NETK.grid(P.layout(l), n));
    gridOf(cur);
    // the fit: layout l's box centred, its longest side o.size
    const fit = l => { const b = P.head.layouts[l], e = Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1, s = (o.size || 1) / e; return { s, c: [0, 1, 2].map(a => (b.lo[a] + b.hi[a]) / 2) }; };
    const place = (f, g, x) => {   // (no closure made: it runs each frame of a glide)
      const s = f.s + (g.s - f.s) * x;
      inner.scale.setScalar(s); inner.position.set(-(f.c[0] + (g.c[0] - f.c[0]) * x) * s, -(f.c[1] + (g.c[1] - f.c[1]) * x) * s, -(f.c[2] + (g.c[2] - f.c[2]) * x) * s); U.uFit.value = s;
      mvN++;
    };
    const fits = [], fitOf = l => fits[l] || (fits[l] = fit(l));   // (V3: each layout's fit once, for a blend each frame)
    // (V3) layout b's places brought into layout a's fit, in draw order: drawn with a's fit they stand where b's own fit puts
    // them, so a blend mixes the places as each layout is drawn and the network keeps its size half way (a's 300-node ring is
    // 95 units across, its springs 15: mixing the raw places and the two fits drew it twice as large half way)
    const putIn = (dst, b, a) => { const s = lay(b), fb = fitOf(b), fa = fitOf(a), k = fb.s / fa.s; for (let j = 0; j < n; j++) { const i = ord[j]; for (let c = 0; c < 3; c++) dst[3 * j + c] = (s[3 * i + c] - fb.c[c]) * k + fa.c[c]; } };
    let F = fit(cur);
    place(F, F, 0);
    // (the marks placed where their nodes are now: the selected ones, at most MK - 1, then the hovered one; nothing made, as
    // it runs each frame of a glide)
    const mark1 = (i, j, x) => { const s = at[i]; for (let a = 0; a < 3; a++) mp[3 * j + a] = posA[3 * s + a] + (toA[3 * s + a] - posA[3 * s + a]) * x; for (let a = 0; a < 4; a++) mc[4 * j + a] = colA[4 * s + a]; ms[j] = size0[s]; };   // (its own size: a selected node hidden since is still marked)
    const marks = () => {
      const x = U.uMix.value;
      let j = 0;
      for (let q = 0; q < sel.length && j < MK - 1; q++) mark1(sel[q], j++, x);
      if (hov >= 0) mark1(hov, j++, x);
      mk.attributes.position.needsUpdate = true; mk.attributes.aCol.needsUpdate = true; mk.attributes.aSize.needsUpdate = true;
      mk.setDrawRange(0, j); mkO.visible = j > 0;
    };
    // (the selection's links: of the kinds its switches keep (filter's sel), each other end shown; a selected node hidden
    // since keeps its own: selMk 1)
    const selOk = e => { const a = P.e[2 * e], b = P.e[2 * e + 1]; return !!selOn[kOf ? kOf[e] : 0] && (!hid[a] || selMk[a] === 1) && (!hid[b] || selMk[b] === 1); };
    // (V5's review: past RING_NOW own links the neighbours' links are left to update whole, ringMake above, so the selecting
    // frame holds only the own links' choice, the lit neighbours and the own ribbons: the biggest hub of a 100,000-node pack
    // (26,556 links), 0.25 to 1 ms in Node by the machine's load (1.2 to 2.8 ms the first ones, before the JIT), from 1.6 to
    // 2.7 (4 to 12.5) before; a selection of fewer still gets its neighbours' links in its own call)
    const RING_NOW = o.ringNow >= 0 ? o.ringNow | 0 : 512;   // (o.ringNow: another, a test's 0 to see a hub's way on a small pack)
    // (-> { nodes (the selected and lit), links (the selection's own drawn), links2 (V5: its neighbours' links drawn so far),
    // more (true while those are still being chosen, a step a frame in update: selMore()) })
    function select(list) {
      for (let q = 0; q < sel.length; q++) selMk[sel[q]] = 0;
      sel = Array.from(list || []).filter(i => i >= 0 && i < n);
      for (let q = 0; q < sel.length; q++) selMk[sel[q]] = 1;
      const E = sel.length ? NETK.selLinks(P, sel, SL, null, selOk) : new Uint32Array(0);
      // (the lit neighbours, each once in the order the links name them: marked 2 in selMk while gathered, no Set, and the
      // marks taken off again before the choice below, which reads selMk as the selected nodes alone)
      let j = 0;
      const pe = P.e, nm = ni.length, mE = E.length;
      selE.set(E);
      for (let e = 0; e < mE; e++) {
        const x = 2 * E[e], a = pe[x], b = pe[x + 1];
        if (!selMk[a] && j < nm) { selMk[a] = 2; nbN[j++] = a; }
        if (!selMk[b] && j < nm) { selMk[b] = 2; nbN[j++] = b; }
      }
      for (let q = 0; q < j; q++) { const i = nbN[q]; selMk[i] = 0; ni[q] = at[i]; }
      selN = E.length; selN2 = 0; K2 = sel2Ab();
      if (E.length <= RING_NOW) { ringMake(j); if (ring) ringStep(); }
      else { ring = null; ringJ = K2 && !dead ? j : 0; }
      ribFill();
      nbG.index.needsUpdate = true; nbG.setDrawRange(0, j); nbO.visible = j > 0;
      marks();
      return { nodes: sel.length + j, links: E.length, links2: selN2, more: ringBusy() };
    }
    // what is drawn of the network (step 17): f.on, the link kinds drawn (a flag a kind, in P.kinds' order; null: all);
    // f.sel, the kinds a selection's ribbons show (null: as on); f.hide, a byte a node (the pack's order) whose nodes are
    // hidden, their links with them (null: none). The links drawn are chosen again, the selection lit again, the sizes sent
    // to the chip once (a few hundred KB for 100,000 nodes). -> the links drawn
    function filter(f) {
      f = f || {};
      for (let q = 0; q < K; q++) { kOn[q] = !f.on || f.on[q] ? 1 : 0; selOn[q] = f.sel ? (f.sel[q] ? 1 : 0) : kOn[q]; }
      const h = f.hide && f.hide.length === n ? f.hide : null;
      let cnt = 0, ch = false;
      for (let i = 0; i < n; i++) { const v = h && h[i] ? 1 : 0; if (v !== hid[i]) { hid[i] = v; ch = true; } cnt += v; }
      hidAny = cnt > 0; hidN = cnt;   // (counted here, once a filter: stats() and brief() only read it)
      if (ch) { hidVer++; for (let j = 0; j < n; j++) sizeA[j] = hid[ord[j]] ? -1 : size0[j]; dirty(aSize); if (hov >= 0 && hid[hov]) { hov = -1; } nearT = -1; }
      relink();
      select(sel);
      return drawn;
    }
    // the pick: a ray in world space -> the node whose ball it meets first, or -1; never while positions glide. r in world
    // units; by default three quarters of the largest node's diameter (o.node by the look's node, in the group's own units;
    // and its pics while pictures are drawn: every node a picture, by it; some without, at least as large as theirs): a ball
    // in the world, not the pixels drawn, so a far node drawn at 1 px is as small a target as it looks (pass r for a tolerance)
    // (pictures drawn, the look's pics: by it while every node is a picture; while some are discs at their own size, a page
    // not yet come or one that failed or a node without a picture, at least as large as theirs)
    const pickK = () => (mode() !== 'pictures' ? 1 : rest.count || loaded < pages.length ? Math.max(1, LK.pics) : LK.pics);
    const M4 = new T.Matrix4(), V1 = new T.Vector3(), V2 = new T.Vector3();
    // (the eye's pixels a unit of size at a unit's distance, half its height by its projection's vertical scale: update's,
    // from the camera it was given; 0 until then)
    let eyeK = 0;
    function pick(origin, dir, rr) {
      if (glide || bX > 0 || dead) return -1;
      inner.updateWorldMatrix(true, false);
      M4.copy(inner.matrixWorld).invert();
      V1.copy(origin).applyMatrix4(M4); V2.copy(origin).add(dir).applyMatrix4(M4).sub(V1);
      const k2 = V2.length() / (dir.length() || 1); V2.normalize();
      const G = gridOf(cur), sk = hidAny ? hid : null;   // (a hidden node is never picked)
      if (rr !== undefined) return G.ray(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, rr * k2, sk).i;
      let rad = nodeD[1] * 0.75 * pickK() / U.uFit.value, h = G.ray(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, rad, sk);
      // (NA's review: a node near the eye is drawn no larger than the chip's largest point (maxPt pixels), whatever its size
      // or the look's: its ball no larger than three quarters of that drawn at its distance from the eye (the eye of the last
      // update), so a ray beside a capped picture does not pick it; met outside that, the ray tried again with that smaller
      // ball (every node beyond it is drawn at least as large), at most three nodes tried; nothing made)
      // (V3: a ball is drawn as large as it is, however near: no such cap for the balls)
      for (let t = 0; h.i >= 0 && camL && eyeK > 0 && !ballsOn; t++) {
        const s = at[h.i], x = posA[3 * s], y = posA[3 * s + 1], z = posA[3 * s + 2];
        const rc = 0.75 * cap.maxPt * Math.hypot(x - camL.x, y - camL.y, z - camL.z) / eyeK;
        if (rc >= rad) break;   // (drawn as large as its ball there)
        const qx = x - V1.x, qy = y - V1.y, qz = z - V1.z, tp = qx * V2.x + qy * V2.y + qz * V2.z;
        if (qx * qx + qy * qy + qz * qz - tp * tp <= rc * rc) break;   // (the ray within its drawn ball)
        if (t === 2) return -1;
        rad = rc; h = G.ray(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, rad, sk);
      }
      return h.i;
    }
    function hover(origin, dir, now, rr) {
      if (glide || bX > 0) { if (hov >= 0) { hov = -1; marks(); } return -1; }
      if (hovT >= 0 && now - hovT < 0.1) return hov;
      hovT = now;
      const h = origin ? pick(origin, dir, rr) : -1;
      if (h !== hov) { hov = h; marks(); }
      return hov;
    }
    // (the hover mark on node i, or none (-1), from the caller's own pick: the studio's page pointer and two hands, each
    // picked at its own pace, mark one node; none while positions glide)
    function hoverAt(i) { const h = !glide && !(bX > 0) && !dead && Number.isInteger(i) && i >= 0 && i < n && !hid[i] ? i : -1; if (h !== hov) { hov = h; marks(); } return hov; }
    // another layout: glide to it over secs (on the graphics chip: position to aTo by uMix), then the new positions kept.
    // Chosen while gliding: it glides on from where the nodes are. Its pick grid is built now (once a layout)
    function layout(l, now, secs) {
      l = Math.max(0, Math.min(P.layouts.length - 1, l | 0));
      let from = F;
      // (from where the nodes are drawn: a glide's mix, or (V3) a blend's, layoutAt; the blend let go)
      if (glide || bX > 0) {
        const x = U.uMix.value, f0 = glide ? glide.from : fitOf(bA), f1 = glide ? glide.to : f0;   // (a blend's places all in a's fit)
        for (let j = 0; j < 3 * n; j++) posA[j] += (toA[j] - posA[j]) * x;
        dirty(aPos); posL = -1;
        from = { s: f0.s + (f1.s - f0.s) * x, c: [0, 1, 2].map(a => f0.c[a] + (f1.c[a] - f0.c[a]) * x) };
      }
      bA = bB = -1; bX = 0;
      put(toA, l); dirty(aTo); toL = l; toIn = -1; U.uMix.value = 0;
      const G = fit(l);
      gridOf(l);
      glide = { from, to: G, l, t0: now || 0, secs: secs === undefined ? 1.5 : secs };
      F = G; cur = l; hov = -1;
      marks();   // (the hover mark gone at once: nothing hovers while it glides)
      if (selN) ribFill();   // (the ribbons glide with their ends)
      thickFill(false);   // (and the thick links, NA)
      labelsOff();   // (no name or label while it glides: placed again at its end)
      if (!(glide.secs > 0)) step(glide.t0 + 1);
    }
    function step(now) {
      const g = glide, x = Math.min(1, Math.max(0, (now - g.t0) / g.secs)), e = x * x * (3 - 2 * x);
      U.uMix.value = e; place(g.from, g.to, e);
      if (x >= 1) { posA.set(toA); dirty(aPos); posL = toL; U.uMix.value = 0; glide = null; place(g.to, g.to, 0); if (selN) ribFill(); thickFill(true); nearT = -1; axesAt = -2; }
      if (sel.length || hov >= 0 || mkO.visible) marks();
    }
    // (V3) layouts a and b blended at x, held (no glide): the nodes drawn at the mix (uMix), b's places brought into a's fit
    // (putIn), so each node is drawn at the mix of where each layout's own fit puts it, and the network keeps its size;
    // a layout sent to the chip only when not already in its array (a story's scrub moves x alone: a uniform a frame). At x
    // 0 it stands as layout(a) leaves it at its glide's end, at 1 as layout(b) does; between, nothing is picked, hovered or
    // named. The same (a, b, x) again changes nothing
    function layoutAt(a, b, x) {
      if (dead) return;
      const L = P.layouts.length - 1, cl = l => Math.max(0, Math.min(L, l | 0));
      a = cl(a); b = cl(b); x = typeof x === 'number' && x > 0 ? Math.min(1, x) : 0;
      if (x >= 1) { a = b; x = 0; }
      if (a === b) x = 0;
      if (!glide && (x > 0 ? bX === x && bA === a && bB === b : !(bX > 0) && cur === a && posL === a)) return;
      const was = !!glide || bX > 0;
      let ch = false;
      glide = null;
      if (posL !== a) { put(posA, a); dirty(aPos); posL = a; ch = true; }
      if (x > 0 && (toL !== b || toIn !== a)) { putIn(toA, b, a); dirty(aTo); toL = b; toIn = a; ch = true; }
      gridOf(a);   // (its pick grid: built once a layout, ahead by prep)
      U.uMix.value = x; cur = a; F = fitOf(a);
      place(F, F, 0);
      if (x > 0) { bA = a; bB = b; bX = x; hov = -1; if (!was) labelsOff(); }
      else { bA = bB = -1; bX = 0; if (was) { nearT = -1; axesAt = -2; } }
      if (ch || !was !== !(x > 0)) { if (selN) ribFill(); thickFill(false); }
      if (sel.length || hov >= 0 || mkO.visible) marks();
    }
    // (V3) node i where it is drawn now, in the layout's units (a glide's or a blend's mix; a blend's in layout a's, b's
    // places brought into its fit), into out (a Vector3) -> out
    function nodePos(i, out) {
      out = out || new T.Vector3();
      if (!(i >= 0 && i < n)) return out.set(0, 0, 0);
      const s = at[i], x = U.uMix.value;
      return out.set(posA[3 * s] + (toA[3 * s] - posA[3 * s]) * x, posA[3 * s + 1] + (toA[3 * s + 1] - posA[3 * s + 1]) * x, posA[3 * s + 2] + (toA[3 * s + 2] - posA[3 * s + 2]) * x);
    }
    // (V3) the whole network faded by a (0 to 1; a story's set coming and going): the see-through parts by their alpha (the
    // links, thick links, the glow look, the lit neighbours (nbO) and marks, additive; the selection's ribbons (selO, ribM),
    // blended), the balls by a dither (their twin material), the points that cut (pictures, discs, the sharp pictures) and
    // the labels hidden below a half; the kit's setAlpha hides the set's whole group under 0.003. Nothing made -> a
    function fade(a) {
      a = typeof a === 'number' && Number.isFinite(a) ? Math.min(1, Math.max(0, a)) : 1;
      if (a === FA || dead) return FA;
      FA = a;
      lineA.value = linkA0 * LK.linkA * FA;
      ribM.uniforms.uA.value = 0.9 * FA; ribM.uniforms.uA2.value = RW2[2] * FA; glowM.uniforms.uA.value = 0.75 * FA; markM.uniforms.uA.value = FA;
      if (glowAll) glowAll.uniforms.uA.value = (o.glowA === undefined ? 0.8 : o.glowA) * FA;
      FADE.value = FA;
      const on = FA >= 0.5;
      if (ballsOn && restObj) restObj.material = FA < 1 ? ballFM : ballM;
      else if (restObj && !glowAll) restObj.visible = on;
      for (const pg of pages) pg.obj.visible = on;
      if (shO) shO.visible = on && nearOn && shO.geometry.drawRange.count > 0;
      if (LB) LB.group.visible = on;
      return FA;
    }
    // ---- near the eye (step 17): every NEAR_S s (and at once after a glide or a filter) the nodes nearest the eye from the
    // pick grid (NETK's nearest: no walk of every node; 16 times as many as are named or sharp, since only those within the
    // cone the eye looks along are kept: 512 nearest about 0.1 ms here), the shown ones, each one's size drawn in pixels worked out as the
    // shaders do; the largest drawn ask for their sharp pictures (at least SH.min px, at most SH.n) and the largest get
    // their names (at most NN). Per device: nothing here is in a room
    const NEAR_S = 0.2, SH = o.sharp && typeof o.sharp.get === 'function' && (o.look || 'pictures') === 'pictures' ? o.sharp : null;
    const NN = o.names && typeof LABELD === 'object' ? Math.max(0, (B.names === undefined ? 24 : B.names) | 0) : 0;
    const SN = SH ? Math.max(1, (SH.n || B.sharp || 32) | 0) : 0, SPX = SH ? Math.max(32, 1 << Math.round(Math.log2(SH.px || B.sharpPx || 256))) : 0, SMIN = SH ? (SH.min || 48) : 0;
    const KEEP = Math.max(SN, NN), CK = KEEP * 16, cand = new Uint32Array(Math.max(1, CK)), cd2 = new Float64Array(Math.max(1, CK)), cpx = new Float32Array(Math.max(1, CK)), crank = new Uint32Array(Math.max(1, CK));
    let nearT = -1, nearOn = !!SH, namesOn = NN > 0, nearCount = 0, nearPx = 0, nearP11 = 0;
    const camE = new T.Vector3();
    // the candidates: the nearest shown nodes to the eye (cam, in the layout's units) within the distance where the largest
    // node is still minPx drawn; each one's pixels; ranked largest first -> how many (crank holds their places)
    function nearQuery(cam, p11, minPx) {
      const kp = mode() === 'pictures' ? LK.pics : 1;   // (a pictured node is drawn by the look's pics on top of its size)
      const k = CK, D1 = nodeD[1] * Math.max(1, kp) / U.uFit.value, K1 = U.uHalfH.value * p11, R = D1 * K1 / Math.max(1, minPx), TC = 1.3 / Math.max(0.1, p11);
      const got = gridOf(cur).nearest(cam.x, cam.y, cam.z, k, R, cand, cd2, hidAny ? hid : null);
      let m = 0;
      for (let q = 0; q < got; q++) {
        const i = cand[q], d = Math.sqrt(cd2[q]), s = at[i], D = (nodeD[0] + (nodeD[1] - nodeD[0]) * size0[s]) / U.uFit.value * (picA[s] >= 0 ? kp : 1), px = Math.min(cap.maxPt, D * K1 / Math.max(d, 1e-6));
        if (px < minPx) continue;
        // (only those the eye looks at, within a cone a little wider than its view (tan 1.3 / p11: about 55 degrees in a
        // headset, 31 on a page): the nearest are often beside or behind it, and would take a name or a sharp picture
        // nobody sees)
        const al = (posA[3 * s] - cam.x) * fwdL.x + (posA[3 * s + 1] - cam.y) * fwdL.y + (posA[3 * s + 2] - cam.z) * fwdL.z;
        if (al <= 0 || d * d - al * al > (al * TC + D) ** 2) continue;
        // (the KEEP largest drawn, largest first: once full, a smaller one is left and a larger one takes the last place)
        if (m === KEEP && px <= cpx[crank[m - 1]]) continue;
        cpx[q] = px;
        let j = m < KEEP ? m++ : m - 1;
        while (j > 0 && cpx[crank[j - 1]] < px) { crank[j] = crank[j - 1]; j--; }
        crank[j] = q;
      }
      return m;
    }
    // -- the sharp pictures: an atlas of SN cells of SPX (2,048 x 1,024 for 32 of 256 px), made empty on the chip in a frame
    // of its own once one is wanted, with its levels; a picture asked of the caller (at most 3 at once), decoded and cut to
    // its middle square at SPX off the page's thread (createImageBitmap), with its own smaller levels down to 8 texels made
    // there too (each half the one before), all sent to its cell in one frame (texSubImage2D at each level: about 350 KB),
    // at most one picture a frame, and shown at once: the atlas's levels are never made again on the chip (a whole
    // 2,048 x 1,024 chain each time a picture came, while you walk through the cloud). A cell goes to the one wanted now,
    // taken from the one least lately wanted. One that could not be read is left out of the wanted (its place goes to the
    // next) and asked again after SRETRY ms (sharp.retry, 10 s). aSh: each node's cell (-1 none)
    const SC = SN ? 1 << Math.ceil(Math.log2(Math.ceil(Math.sqrt(SN)))) : 1, SR = SN ? 1 << Math.ceil(Math.log2(Math.ceil(SN / SC))) : 1;
    const SLV = SN ? Math.max(0, Math.round(Math.log2(SPX / 8))) : 0, SRETRY = SH && SH.retry > 0 ? +SH.retry : 10000;
    let SBYTES = 0; for (let L = 0; L <= SLV; L++) SBYTES += (SPX >> L) * (SPX >> L) * 4;
    const shA = new Float32Array(SN ? n : 1).fill(-1), aSh = new T.BufferAttribute(shA, 1);
    aSh.setUsage(T.DynamicDrawUsage); aSh.onUpload(() => { aSh.clearUpdateRanges(); });
    const shIdx = new Uint32Array(Math.max(1, SN)), shCell = new Int32Array(Math.max(1, SN)).fill(-1), shSt = new Map(), shWant = new Int32Array(Math.max(1, SN));
    let shTex = null, shM = null, shO = null, shW = 0, shAsk = 0, shUp = 0, shBytes = 0, shFail = 0, shMade = false, shTick = 0, shShown = 0;
    if (SN) {
      const g = geo(0, 0, shIdx); g.setAttribute('aSh', aSh);
      shM = mat(SH_V, PIC_F, { uK: PK, uMap: { value: null }, uMinPx: { value: SMIN }, uCellPx: { value: SPX }, uLodMax: { value: SLV }, uGrid: { value: new T.Vector2(SC, SR) } });
      shO = obj(g, shM, base + pages.length + 1); shO.visible = false;
    }
    const shSend = (i, c) => { const s = at[i]; shA[s] = c; aSh.addUpdateRange(s, 1); aSh.needsUpdate = true; };
    const shList = () => { let k = 0; for (let c = 0; c < SN; c++) { const i = shCell[c]; if (i >= 0 && (shSt.get(i) || {}).st === 'on') shIdx[k++] = at[i]; } shO.geometry.index.needsUpdate = true; shO.geometry.setDrawRange(0, k); shO.visible = k > 0 && nearOn && FA >= 0.5; shShown = k; return k; };
    const shClose = a => { if (a) { for (const m of a) if (m && m.close) m.close(); a.length = 0; } };
    function shGet(i) {
      const x = { st: 'ask', cell: -1, bmp: null, t: shTick, at: 0 }, lv = [];
      shSt.set(i, x); shAsk++;
      let p = null;
      try { p = SH.get(i); } catch (e) { p = null; }
      Promise.resolve(p).then(async b => {
        if (!b) throw new Error('none');
        const full = await createImageBitmap(b), w = full.width, h = full.height, s = Math.min(w, h);
        // (its middle square, as the thumbnail is, at SPX: so the sharp picture lies exactly over the thumbnail; then its levels)
        try { lv.push(await createImageBitmap(full, Math.floor((w - s) / 2), Math.floor((h - s) / 2), s, s, { resizeWidth: SPX, resizeHeight: SPX, resizeQuality: 'medium' })); } finally { if (full.close) full.close(); }
        for (let L = 1; L <= SLV; L++) lv.push(await createImageBitmap(lv[L - 1], { resizeWidth: SPX >> L, resizeHeight: SPX >> L, resizeQuality: 'medium' }));
        // (a browser that ignores the resize would send a picture past its cell: refused instead)
        for (let L = 0; L < lv.length; L++) if (lv[L].width !== SPX >> L || lv[L].height !== SPX >> L) throw new Error('not resized');
        return lv;
      }).then(bm => { shAsk--; if (dead || shSt.get(i) !== x) { shClose(bm); return; } x.bmp = bm; x.st = 'got'; }, () => { shAsk--; shClose(lv); if (shSt.get(i) === x) { x.st = 'none'; x.at = performance.now(); shFail++; } });
    }
    const SRC1 = { image: null }, V2c = new T.Vector2();
    // (the atlas made empty on the chip, with its levels: by prep at the caller's load, else in a frame of its own once a
    // picture waits for it)
    function shMake(R) {
      if (shMade || !SN || !R) return false;
      shTex = new T.DataTexture(null, SC * SPX, SR * SPX, T.RGBAFormat);
      shTex.flipY = false; shTex.generateMipmaps = true; shTex.minFilter = T.LinearMipmapLinearFilter; shTex.magFilter = T.LinearFilter; shTex.needsUpdate = true;
      if (shTex.source) shTex.source.dataReady = false;   // (never sent whole, its data null: as LABELD's pages, r187 makes its storage and sends no empty data; data to send whole one day sets it true first)
      shM.uniforms.uMap.value = shTex; R.initTexture(shTex); shMade = true;
      shTex.generateMipmaps = false;   // (its levels made once, here; copyTextureToTexture would make the whole chain again for every picture)
      // (WebGL 2: no level past the 8-texel one read, so those never written stay unseen)
      const gl = R.getContext(), tt = R.properties.get(shTex).__webglTexture;
      if (tt && R.capabilities.isWebGL2) { R.state.bindTexture(gl.TEXTURE_2D, tt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, SLV); R.state.unbindTexture(); }
      return true;
    }
    function sharpStep(R) {
      shTick++;
      // (asked: the wanted ones not yet asked, the largest first, at most 3 under way; every wanted one marked wanted now)
      for (let q = 0; q < shW && shAsk < 3; q++) if (!shSt.has(shWant[q])) shGet(shWant[q]);
      for (let q = 0; q < shW; q++) { const x = shSt.get(shWant[q]); if (x) x.t = shTick; }
      // (the atlas made empty on the chip in a frame of its own, with its levels, once a picture waits for it)
      let got = -1;
      for (let q = 0; q < shW && got < 0; q++) { const x = shSt.get(shWant[q]); if (x && x.st === 'got') got = shWant[q]; }
      if (got >= 0 && !shMade) { shMake(R); return; }
      // (one picture a frame to its cell, each of its levels to that cell's place in the level: a free cell, else the one
      // least lately wanted that is not wanted now; shown at once)
      if (got >= 0 && R) {
        const x = shSt.get(got);
        let c = -1;
        for (let k = 0; k < SN && c < 0; k++) if (shCell[k] < 0) c = k;
        if (c < 0) { let old = Infinity; for (let k = 0; k < SN; k++) { const y = shSt.get(shCell[k]); if (y && y.t < shTick && y.t < old) { old = y.t; c = k; } } }
        if (c >= 0) {
          const was = shCell[c], cx = (c % SC) * SPX, cy = Math.floor(c / SC) * SPX;
          if (was >= 0) { shSt.delete(was); shSend(was, -1); }
          for (let L = 0; L < x.bmp.length; L++) { SRC1.image = x.bmp[L]; R.copyTextureToTexture(SRC1, shTex, null, V2c.set(cx >> L, cy >> L), 0, L); }
          SRC1.image = null;
          shClose(x.bmp);
          x.bmp = null; x.st = 'on'; x.cell = c; shCell[c] = got; shUp++; shBytes += SBYTES;
          shSend(got, c); shList();
        }
      }
      // (pictures that came for a node no longer wanted: let go; one that could not be read: asked again once SRETRY passed;
      // a forEach with one function kept, so no pair is made for each entry each frame)
      shNow = performance.now(); shSt.forEach(shSweep);
    }
    let shNow = 0;
    function shSweep(y, i) {
      if (y.st === 'got' && y.t < shTick - 30) { shClose(y.bmp); y.bmp = null; shSt.delete(i); }
      else if (y.st === 'none' && shNow - y.at >= SRETRY) shSt.delete(i);
    }
    // -- labels (LABELD, one batch): the near names (NN places, each given to a near node and painted again for another),
    // then the caller's own (axes: a layout's years and lanes, a legend), shown on their layout once it stands
    const LO = o.labels || {};
    let LH0 = LO.h || 0.012, LH = LH0, LNEAR = LO.near || 0.35;   // (LH: LH0 by the look's names)
    // (NMW: a name's place on the labels' page 1,008 px wide, two a row, so a name painted again for another node fits the
    // place it has (the meme set's names painted: half under 338 px, 99 in 100 under 871, the longest 1,027): places only
    // as wide as each name were let go and new ones taken as names changed, and the meme set's first walk near made a
    // second page (a 2,048 x 1,024 texture and its levels in a frame of its own, and a draw more from then on). A name painted
    // wider than NMW (the meme set's longest few) is scaled down to it (LABELD's mx), so no name outgrows its place: the 24
    // places take 12 of the page's 16 rows, the rest the caller's labels'. Each paint still sends only its own width, or the
    // last one's there where that was wider: LABELD)
    const AX = 128, NMW = 1008, LB = (NN || o.axes !== false) && typeof LABELD === 'object' ? LABELD.make({ n: NN + AX, h: LH, near: LNEAR, page: [2048, 1024], order: base + pages.length + 8, renderer: r, name: group.name + ' labels', budget: o.budget }) : null;
    if (LB) inner.add(LB.group);
    let lbN = 0;   // (its pages so far: one more is an object added under the group, moved())
    // (each name place's node and its label in LB; each named node's place; each of the caller's labels' label in LB: a
    // label's number is what LB.add gave it, in the order they were first wanted, names and the caller's mixed)
    const nmOf = new Int32Array(Math.max(1, NN)).fill(-1), nmK = new Int32Array(Math.max(1, NN)).fill(-1), nmAt = new Map(), axK = [];
    let nmUsed = 0, axList = [], axUsed = 0, axesAt = -2, axesOn = true;
    const lpos = (i, out) => { const s = at[i], D = sizeAt(s) / U.uFit.value; out[0] = posA[3 * s]; out[1] = posA[3 * s + 1] + D * 0.6; out[2] = posA[3 * s + 2]; return out; };
    const LP = [0, 0, 0];
    function labelsOff() { if (!LB) return; for (let q = 0; q < nmUsed; q++) LB.alpha(nmK[q], 0); for (let q = 0; q < axUsed; q++) LB.alpha(axK[q], 0); nmAt.clear(); nmOf.fill(-1); axesAt = -2; }
    // (the names: the m largest drawn; a place keeps its node while it stays among them, a new one takes a free place)
    const nmKeep = new Set();   // (one, cleared each query)
    function namesTo(m) {
      if (!LB) return;
      nmKeep.clear();
      for (let q = 0; q < m; q++) nmKeep.add(cand[crank[q]]);
      for (let k = 0; k < nmUsed; k++) { const i = nmOf[k]; if (i >= 0 && !nmKeep.has(i)) { nmAt.delete(i); nmOf[k] = -1; LB.alpha(nmK[k], 0); } }
      for (let q = 0; q < m; q++) {
        const i = cand[crank[q]];
        if (nmAt.has(i)) continue;
        let k = -1;
        for (let x = 0; x < nmUsed && k < 0; x++) if (nmOf[x] < 0) k = x;
        if (k < 0) { if (nmUsed >= NN) continue; const id = LB.add('', 0, 0, 0, 0, NMW, NMW); if (id < 0) continue; nmK[nmUsed] = id; k = nmUsed++; }
        let t = '';
        try { t = String(o.names(i) || ''); } catch (e) { t = ''; }
        nmOf[k] = i; nmAt.set(i, k);
        const id = nmK[k];
        LB.text(id, [t.length > 48 ? t.slice(0, 47) + '…' : t, '', 'tip']); lpos(i, LP); LB.move(id, LP[0], LP[1], LP[2]); LB.alpha(id, 1);
      }
    }
    // the caller's own labels (step 17: a time layout's years and lanes, a legend): [{ pic (words, or [bold, rest, style],
    // or a canvas of its own), l (the layout it stands on; -1 any), p ([x, y, z] in that layout's units, or null: over
    // the layout's box, at its front left, clear of a time layout's years under it) }], at most 128; shown on their layout
    // once it stands (none while it glides)
    function axes(list) {
      if (!LB) return 0;
      axList = (Array.isArray(list) ? list : []).slice(0, AX);
      for (let q = 0; q < axList.length; q++) {
        if (q >= axUsed) { const id = LB.add('', 0, 0, 0, 0); if (id < 0) break; axK[axUsed++] = id; }
        LB.text(axK[q], axList[q].pic);
      }
      for (let q = axList.length; q < axUsed; q++) LB.alpha(axK[q], 0);
      axesAt = -2;
      return axList.length;
    }
    function axesShow() {
      axesAt = cur;
      const b = P.head.layouts[cur], e = Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
      for (let q = 0; q < axList.length && q < axUsed; q++) {
        const a = axList[q], on = axesOn && (a.l === cur || a.l < 0);
        if (on) { const p = a.p || [b.lo[0], b.hi[1] + 0.06 * e, b.hi[2]]; LB.move(axK[q], p[0], p[1], p[2]); }
        LB.alpha(axK[q], on ? 1 : 0);
      }
    }
    // the pages: fetched one at a time, nearest first, transcoded in the worker, each handed to the chip in its own frame
    const rd = tgt && typeof Worker === 'function' && typeof WebAssembly === 'object' ? reader(o.basis || 'basis/') : null;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    let camL = null, queue = [];
    const fwdL = new T.Vector3(0, 0, -1);
    const near = () => { let best = -1, bd = Infinity; for (const pg of pages) if (pg.state === 0) { const d = camL ? (pg.c[0] - camL.x) ** 2 + (pg.c[1] - camL.y) ** 2 + (pg.c[2] - camL.z) ** 2 : pg.p; if (d < bd) { bd = d; best = pg.p; } } return best < 0 ? null : pages[best]; };
    const src = i => (typeof o.pages === 'function' ? o.pages(i) : o.pages[i]);
    const bytesOf = s => Promise.resolve(s).then(v => (typeof v === 'string' ? fetch(v, { cache: 'no-cache', signal: ctl ? ctl.signal : undefined }).then(x => { if (!x.ok) throw new Error('HTTP ' + x.status); return x.arrayBuffer(); }) : v instanceof ArrayBuffer ? v.slice(0) : new Uint8Array(v).slice().buffer));
    // (ready: once every page has been read or has failed -> { read, failed, why }; each goes to the chip in a later frame.
    // The reading starts at the first update, which knows where the eye is, so even the first page is the nearest; a
    // broken reader fails every page left at once, said once)
    let loaded = 0, read = 0, failed = 0, why = '', held = 0, kick = null;
    const ready = !rd ? Promise.resolve({ read: 0, failed: 0, why: '' }) : new Promise(go => { kick = go; }).then(async () => {
      for (let pg; !dead && (pg = near());) {
        pg.state = 1;
        try { const m = await rd.run(await bytesOf(src(pg.p)), tgt.tf); if (!dead) { m.bytes = m.levels.reduce((a, L) => a + L.data.byteLength, 0); held += m.bytes; queue.push([pg, m]); read++; } }
        catch (e) {
          pg.state = 3; failed++; why = String((e && e.message) || e);
          const all = rd.broken();
          if (all) for (const q of pages) if (q.state === 0) { q.state = 3; failed++; }
          if (!dead) console.warn(all ? `network picture pages not loaded (${failed} of ${pages.length}): ${why}` : `network picture page ${pg.p} not loaded: ${why}`);
        }
      }
      rd.close();
      return { read, failed, why };
    });
    // the page centres in the layout (for nearest first), where the layout is now
    const centres = () => { for (const pg of pages) { pg.c.fill(0); for (let j = pg.start; j < pg.start + pg.count; j++) for (let a = 0; a < 3; a++) pg.c[a] += posA[3 * j + a]; for (let a = 0; a < 3; a++) pg.c[a] /= Math.max(1, pg.count); } };
    centres();
    const rank = new Int32Array(pages.length), dist = new Float64Array(pages.length), V0 = new T.Vector2();
    let lastL = cur;
    function update(now, camera) {
      if (dead) return;
      if (glide) step(now);
      // (V5: the neighbours' links of a large selection's chosen here, the heap made in one frame, then a step a frame; drawn
      // once all are chosen)
      if (ringJ) ringMake(ringJ);
      else if (ring && ringStep()) ribGrow();
      else if (SL2 && sel.length && sel2Ab() !== K2) select(sel);   // (the bench's net.sel2 changed: chosen again)
      if (lastL !== cur && !glide) { centres(); lastL = cur; }
      // (half the eye's height in pixels: the headset's frame buffer's, else the page's drawing buffer)
      const xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
      if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(V0).y);
      // (a page that came is given its texture and its picture look: one a frame, so no frame uploads two)
      const q = queue.shift();
      if (q) {
        const [pg, m] = q, tex = new T.CompressedTexture(m.levels, m.w, m.h, tgt.gl);
        tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
        // (once on the chip its levels are let go: 5.6 MB a page not kept twice; a lost context draws it black until made again)
        tex.onUpdate = () => { tex.mipmaps = []; tex.onUpdate = null; held -= m.bytes; };
        pg.tex = tex; pg.state = 2; loaded++;
        pg.mat = mat(PIC_V, PIC_F, { uK: PK, uMap: { value: tex }, uLodMax: { value: lodMax }, uCellPx: { value: pics.px }, uGrid: { value: new T.Vector2(pics.w / pics.px, pics.h / pics.px) } });
        pg.obj.material = pg.mat;
      }
      // (a selection's lit neighbours and marks round a picture as large as the look draws it: by pics while pictures are
      // drawn, set each frame, as every page failing draws discs from then on)
      const mg = mode() === 'pictures' ? LK.pics : 1;
      glowM.uniforms.uK.value = 2.4 * mg; markM.uniforms.uK.value = 3.6 * mg;
      if (camera) {
        inner.updateWorldMatrix(true, false);
        const e = camera.matrixWorld.elements;
        eyeK = U.uHalfH.value * (camera.projectionMatrix ? Math.abs(camera.projectionMatrix.elements[5]) || 1 : 1);
        camL = (camL || new T.Vector3()).set(e[12], e[13], e[14]).applyMatrix4(M4.copy(inner.matrixWorld).invert());
        fwdL.set(-e[8], -e[9], -e[10]).transformDirection(M4);   // (where the eye looks, in the layout's units: the near ones in front)
        if (pages.length) {
          for (let p = 0; p < pages.length; p++) { const c = pages[p].c; dist[p] = (c[0] - camL.x) ** 2 + (c[1] - camL.y) ** 2 + (c[2] - camL.z) ** 2; rank[p] = p; }
          for (let a = 1; a < pages.length; a++) { const v = rank[a]; let b = a - 1; while (b >= 0 && dist[rank[b]] > dist[v]) { rank[b + 1] = rank[b]; b--; } rank[b + 1] = v; }
          for (let p = 0; p < pages.length; p++) pages[rank[p]].obj.renderOrder = base + p;
        }
        // (near the eye: the sharp pictures and the names, from a query every NEAR_S s; none while it glides)
        if ((nearOn && SN && mode() === 'pictures') || (namesOn && NN)) {
          if (!glide && !(bX > 0) && (nearT < 0 || now - nearT >= NEAR_S)) {
            nearT = now;
            const p11 = camera.projectionMatrix ? Math.abs(camera.projectionMatrix.elements[5]) || 1 : 1;
            const m = nearQuery(camL, p11, Math.min(nearOn && SN ? SMIN : Infinity, namesOn && NN ? 16 : Infinity));
            nearCount = m;
            shW = 0; nearPx = m ? cpx[crank[0]] : 0; nearP11 = p11;
            // (the sharp pictures wanted: the largest drawn, at least SMIN px; one that could not be read leaves its place to the next)
            // (asked again here once SRETRY passed, so a view of nothing but such ones does not wait for ever)
            if (nearOn && SN) { const tn = performance.now(); for (let q = 0; q < m && shW < SN; q++) { if (cpx[crank[q]] < SMIN) continue; const i = cand[crank[q]], y = shSt.get(i); if (y && y.st === 'none') { if (tn - y.at < SRETRY) continue; shSt.delete(i); } shWant[shW++] = i; } }
            if (namesOn && NN) namesTo(Math.min(m, NN));
          }
        }
        if (SN && nearOn && r && shW) sharpStep(r);
        if (LB) {
          if (!glide && !(bX > 0) && axesAt !== cur && axList.length) axesShow();
          const s = U.uFit.value;
          LB.height(LH / s); if (LB.near) LB.near(LNEAR / s);
          if (LB.pending()) { LB.prep(1.2); if (LB.group.children.length !== lbN) { lbN = LB.group.children.length; mvN++; } }   // (a page made: V1b)
          LB.sort(camera, LH / s);
        }
      }
      if (kick) { const k = kick; kick = null; k(); }
    }
    // (per device: the sharp pictures near the eye, the names near it; a caller's own labels on or off; their sizes)
    // (switched on once prep is done (a device's setting changed after load): the atlas made in the switch's frame, not in
    // the first frame a picture waits for it in a walk near; its program was compiled by prep whether on or off)
    function sharpOn(on) { nearOn = !!on && !!SN; if (shO) shO.visible = nearOn && FA >= 0.5 && shO.geometry.drawRange.count > 0; if (!nearOn) shW = 0; if (nearOn && prepQ && !prepQ.length && mode() === 'pictures') shMake(r); nearT = -1; return nearOn; }
    function namesOnOff(on) { namesOn = !!on && NN > 0; if (!namesOn && LB) { for (let k = 0; k < nmUsed; k++) { nmOf[k] = -1; LB.alpha(nmK[k], 0); } nmAt.clear(); } nearT = -1; return namesOn; }
    function axesOnOff(on) { axesOn = !!on; axesAt = -2; return axesOn; }
    function labelSize(h, nr) { if (h > 0) { LH0 = h; LH = LH0 * LK.names; } if (nr > 0) LNEAR = nr; }
    // ---- the look (NA, 8 December 2026; the owner: "Network viewer in studio mode needs way more options like node
    // size/image size link size etc", and of the links "how thick they are and how bright they are, same for nodes"): sizes
    // and brightness changed in place, a uniform each (a remake of the network costs 16 to 21 ms on a Quest 3), so a step of
    // a pane's row draws the next frame as it is; the thick links' draw made or dropped (above). Each field optional; numbers
    // only, held within sane bounds (a pane keeps its own steps): node (0.05 to 16), nodeB (0 to 8), pics (0.05 to 16), linkW
    // (pixels, 1 to 16), linkA (0 to 16), names (0.1 to 10). The pick's ball (pickK), the near query (its pixels: the sharp
    // pictures' threshold and the names) and the names' anchor (sizeAt) read the sizes live; the names already shown are
    // placed again at once. -> the look now, a new object (for a pane or a test: never read it each frame)
    const lkNum = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 1);
    function look(l) {
      if (l && typeof l === 'object' && !dead) {
        if (l.node !== undefined) { LK.node = lkNum(l.node, 0.05, 16); nodeD[0] = nodeD0[0] * LK.node; nodeD[1] = nodeD0[1] * LK.node; U.uNode.value.set(nodeD[0], nodeD[1]); }
        if (l.nodeB !== undefined) U.uB.value = LK.nodeB = lkNum(l.nodeB, 0, 8);
        if (l.pics !== undefined) PK.value = LK.pics = lkNum(l.pics, 0.05, 16);   // (the marks follow in update, by the mode then)
        if (l.linkA !== undefined) { LK.linkA = lkNum(l.linkA, 0, 16); lineA.value = linkA0 * LK.linkA * FA; }
        if (l.linkW !== undefined) {
          LK.linkW = lkNum(l.linkW, 1, 16);
          if (LK.linkW > 1) { if (!thick) { thick = thickMake(Math.max(1, want, drawn)); thickFill(false); } thickM.uniforms.uPx.value = LK.linkW; }
          else thickDrop();
          linkO.visible = drawn > 0 && !thick;
          ribM.uniforms.uPx.value = Math.max(RW[1], LK.linkW); ribM.uniforms.uPx2.value = Math.max(RW2[1], LK.linkW);   // (a selection's ribbons, its neighbours' too, never thinner than the links round them)
        }
        if (l.names !== undefined) { LK.names = lkNum(l.names, 0.1, 10); LH = LH0 * LK.names; }
        if (l.node !== undefined || l.pics !== undefined) { nearT = -1; namesPlace(); }
      }
      return { node: LK.node, nodeB: LK.nodeB, pics: LK.pics, linkW: LK.linkW, linkA: LK.linkA, names: LK.names, thick: thick ? thick.g.instanceCount : 0, maxPt: cap.maxPt };
    }
    // (node s's diameter as drawn, in the group's units, s its place in the draw order: its size between least and most, by
    // the look's pics while it is drawn as a picture)
    function sizeAt(s) { return (nodeD[0] + (nodeD[1] - nodeD[0]) * size0[s]) * (picA[s] >= 0 && mode() === 'pictures' ? LK.pics : 1); }
    // (the names shown placed again over their nodes, the sizes changed)
    function namesPlace() { if (!LB) return; for (let k = 0; k < nmUsed; k++) { const i = nmOf[k]; if (i >= 0) { lpos(i, LP); LB.move(nmK[k], LP[0], LP[1], LP[2]); } } }
    // ---- made ready ahead (step 17's follow-up): what a first use would otherwise do in its own frame on the headset, one
    // piece a call, so the caller's load gives each a frame of its own: every other layout's pick grid, built PREP_MS a call
    // (else built in the frame that switches to it: 8 to 16 ms headless for 35,000 nodes, 48 ms for 100,000; one slice is a
    // box at least: the arrays and bounds a call, then the first box, a quickselect of every node, 7 ms in Node for 100,000), the sharp pictures' atlas (else
    // made in the first frame a picture waits for it; when sharp pictures are off at load, made when switched on), and the
    // shaders of what is drawn only later (a selection's ribbons, its lit neighbours and
    // marks, the sharp pictures, the labels' pages: else compiled in the frame they first show; the meme set's first walk
    // near on a Quest 3 had a frame of 117 ms, the one program made in it the sharp pictures'). warm(obj): the caller's
    // compile of one object with its scene's lights (the studio's warmModel); else a stand-in scene with GL.scene's lights.
    // A compile is one piece and cannot be cut: on a headset each may be long (the frame that made the sharp pictures'
    // program in the Quest's first walk was 117 ms; 105 ms headless), on the loading card now instead of in a walk. Nothing drawn changes. -> true while pieces are left
    // (a piece -> 0: nothing to do, the next taken in the same call; 1: done; 2: worked, more of it left for the next call)
    const PREP_MS = 4;
    let prepQ = null;
    const compileOne = (x, warm) => {
      if (warm) { warm(x); return true; }
      if (!r) return false;
      const sc = new T.Scene(), G = typeof GL !== 'undefined' ? GL : null;
      try { sc.children = (G && G.scene ? G.scene.children.filter(c => c.isLight) : []).concat(x); r.compile(sc, G && G.camera ? G.camera : new T.PerspectiveCamera()); } catch (e) { /* compiled when first drawn */ }
      sc.children = [];
      return true;
    };
    function prep(warm) {
      if (dead) return false;
      if (!prepQ) {
        prepQ = [];
        for (let l = 0; l < P.layouts.length; l++) prepQ.push(() => {
          if (grids[l]) return 0;
          const g = (gridB[l] || (gridB[l] = NETK.gridSteps(P.layout(l), n))).step(PREP_MS);
          if (!g) return 2;
          grids[l] = g; gridB[l] = null; return 1;
        });
        prepQ.push(() => (nearOn && mode() === 'pictures' && shMake(r) ? 1 : 0));
        for (const x of [selO, nbO, mkO, shO].concat(LB ? LB.objects() : [])) if (x) prepQ.push(() => (compileOne(x, warm) ? 1 : 0));
        // (the thick links' program, NA's review: compiled here whether the look has them or not, so the frame a width past
        // one pixel is first chosen does not make it; a stand-in band of one link compiled and let go, its material kept; made
        // and let go in this one call, never walked, so not counted in moved(): V1b's review)
        prepQ.push(() => { const m = mvN, x = thick || thickMake(1), ok = compileOne(x.o, warm); if (x !== thick) { thickFree(x); mvN = m; } return ok ? 1 : 0; });
        // (V3: the balls' dithered twin, drawn only while the set fades: compiled on the balls themselves, their material
        // lent for the one call)
        if (ballsOn && restObj) prepQ.push(() => { const m0 = restObj.material; restObj.material = ballFM; const ok = compileOne(restObj, warm); restObj.material = m0; return ok ? 1 : 0; });
      }
      while (prepQ.length) { const k = prepQ[0](); if (k !== 2) prepQ.shift(); if (k) break; }
      return prepQ.length > 0;
    }
    const draws = () => pages.filter(pg => pg.obj.visible).length + (restObj && restObj.visible ? 1 : 0) + (linkO.visible ? 1 : 0) + (thick && thick.o.visible ? 1 : 0) + (selO.visible ? 1 : 0) + (nbO.visible ? 1 : 0) + (mkO.visible ? 1 : 0) + (shO && shO.visible ? 1 : 0) + (LB ? LB.stats().draws : 0);
    // (pictures unless the chip takes no picture format or every page failed: then every node is a disc)
    // (V3: 'balls' where the discs are drawn as spheres)
    const mode = () => (tgt && !(pages.length && failed === pages.length) ? 'pictures' : glowAll ? 'glow' : ballsOn && restObj ? 'balls' : 'discs');
    const stats = () => {
      const hidden = hidN;
      let resident = 0, shown = 0; for (let k = 0; k < SN; k++) { const y = shCell[k] >= 0 ? shSt.get(shCell[k]) : null; if (y) { resident++; if (y.st === 'on') shown++; } }
      let named = 0, nmDrawn = 0; for (let k = 0; k < nmUsed; k++) { if (nmOf[k] >= 0) named++; if (LB.on(nmK[k])) nmDrawn++; }
      let axOn = 0, axDrawn = 0; if (axesAt === cur && axesOn) for (const a of axList) if (a.l === cur || a.l < 0) axOn++;
      for (let q = 0; q < axUsed && q < axList.length; q++) if (LB.on(axK[q])) axDrawn++;
      const kinds = []; for (let q = 0; q < K; q++) kinds.push({ on: kOn[q], sel: selOn[q], drawn: kGive[q] });
      return { nodes: n, pictures: mode() === 'pictures' ? n - rest.count : 0, pages: pages.length, loaded, failed, why, held, links: drawn, sel: selN, sel2: selN2, sel2More: ringBusy(), lit: nbG.drawRange.count, draws: draws(), mode: mode(), maxPt: cap.maxPt,
        hidden, kinds, near: nearCount, nearPx: Math.round(nearPx * 10) / 10, p11: nearP11, sharp: { on: nearOn, n: SN, px: SPX, want: shW, resident, shown, asking: shAsk, uploads: shUp, bytes: shBytes, failed: shFail, atlas: shMade ? SC * SPX * SR * SPX * 4 * 4 / 3 : 0 },
        names: { on: namesOn, n: NN, named, drawn: nmDrawn }, axes: { n: axList.length, shown: axOn, drawn: axDrawn }, labels: LB ? LB.stats() : null, look: look(), thick: thick ? thick.g.instanceCount : 0,
        balls: ballsOn && restObj ? { n, tris: n * ballI.tris, detail: ballI.detail } : null, fade: FA, blend: bX > 0 ? { a: bA, b: bB, x: bX } : null };
    };
    // (what a pane's signature reads each frame: a few fields, one object kept, nothing walked and nothing made; stats()
    // is for the tests, the bench and over())
    const BR = { loaded: 0, failed: 0, pages: pages.length, mode: '', hidden: 0, links: 0, sharpFailed: 0 };
    const brief = () => { BR.loaded = loaded; BR.failed = failed; BR.mode = mode(); BR.hidden = hidN; BR.links = drawn; BR.sharpFailed = shFail; return BR; };
    const over = () => { const s = stats(), out = []; if (s.nodes > B.points) out.push(`points ${s.nodes} > ${B.points}`); if (s.pictures > B.pictures) out.push(`pictures ${s.pictures} > ${B.pictures}`); if (s.links > B.links) out.push(`links ${s.links} > ${B.links}`); if (s.draws > B.draws) out.push(`draws ${s.draws} > ${B.draws}`); if (s.balls && s.balls.n > (B.netBallsMax || 10000)) out.push(`balls ${s.balls.n} > ${B.netBallsMax || 10000}`); if (LB) out.push(...LB.over()); return out; };
    function dispose() {
      dead = true; ring = null; ringJ = 0;
      if (ctl) ctl.abort();
      if (rd) rd.close();
      if (kick) { const k = kick; kick = null; k(); }   // (a reading never started ends at once)
      held = 0;
      inner.traverse(x => { if (x.geometry) x.geometry.dispose(); });
      for (const m of [disc, lineM, ribM, glowM, markM, glowAll, shM, thickM, ballM, ballFM]) if (m) m.dispose();
      if (shTex) shTex.dispose();
      for (const [, x] of shSt) shClose(x.bmp);
      shSt.clear();
      if (LB) LB.dispose();
      for (const pg of pages) { if (pg.tex) pg.tex.dispose(); if (pg.mat) pg.mat.dispose(); }
      queue = [];
      if (group.parent) group.parent.remove(group);
    }
    return { group, inner, P, update, layout, links, filter, select, pick, hover, hoverAt, stats, brief, over, ready, prep, dispose, mode, at: i => at[i], layoutNow: () => cur, gliding: () => !!glide || bX > 0, moved: () => mvN,
      layoutAt, blending: () => bX > 0, place: nodePos, fade, selMore: ringBusy,
      sharp: sharpOn, names: namesOnOff, axes, axesOn: axesOnOff, labelSize, hidden: i => !!hid[i], kinds: () => (P.kinds ? P.kinds.slice() : null), look, size: i => (i >= 0 && i < n ? sizeAt(at[i]) : 0) };
  }
  return { make, caps, target, NONE };
})();
//#part NETV
// ========================================================= NETWORK VIEWER ==
// The live network viewer on a NETK pack (V1, 8 December 2026; tools/engine/SPEC.md, "The network viewer"): the stages that
// read a pack (its fingerprint checked a slice a frame, read, its hints, NETD made, the map's own labels, made ready ahead),
// the view applied to NETD (NETVS: its layout gliding, the kinds, hubs and layers, the look, the links drawn), the map's
// labels (a time layout's years and lanes, the colours' legend), a node's 512-pixel picture by one byte-range request, the
// node card (its picture and its words on two canvases, beside the network, upright as it is turned, drawn again only when
// what it shows changes, never by a move), the pointed-at node's name over it, and pointing, pressing and the trigger's
// release. Moved here from the studio's Data network (tools/studio/engine/e6zp_dnet.js: dnLoad's pack stages, dnApply,
// dnYears ... dnLegend, dnMake, dnPicFor, dnBigBlob, dnCardDraw, dnCardWarm, dnCardPlace, the card and the tip of
// dnetsStep, dnNodeAt, dnetHit ... dnOpen), each the same as it was there; the studio its first user, a story next (V3).
// Nothing is allocated a frame; a pick every DN_HOV ms at most a hand; a host runs one loading stage a frame (load()).
// Reads GL and HOST only with typeof; needs NETVS, NETK, NETD and DRAW (and LABELD for names and labels: @netview-data and
// @netview, tools/engine/groups.mjs).
// NETV.make(o) -> v, a network's viewer. o (the hooks): {
//   id (the host's name for it: hits carry it), name (NETD's), renderer, basis ('basis/'), col (the card's band and the
//   tip's colour), view() (the view, NETVS's: the studio's record; read each frame, compared by reference: a new object
//   each change), scale() (metres a layout unit: the labels' height), sel: { get() (the selection, NETVS.sel's, or null),
//   set(W) (store it: a new object each time) }, now() (the clock a selection's at is read on: the room's),
//   src: { page(i) (picture page i: a Promise of its ArrayBuffer), get(name, init) (a Promise of a fetch Response),
//   bundle(b) (the name of big-NN.bin, or '' when the folder has none), image(s) (a node's own picture file: { name, bytes }
//   or null) }, frame: { mid (the Object3D NETD's group goes into), parent (the card's and the tip's: in the holder's
//   frame), holder (the network's pose: position, quaternion, scale.x), touch(o) and chk(o) (a pose changed, or may have:
//   the studio's world keys), fit(box) (the layout's fitted box changed) }, usable() (pointing and pressing allowed now),
//   tag() (an Object3D with userData.set(text, colour, height) and userData.drop(): the tip; none, no tip), warm(o)
//   (compile o with the scene's lights), dev ({ pics, names }: this device's switches, read when NETD is made),
//   fx: { act(name, point) (a sound effect), buzz(c, s, ms), link(url) (HOST.link's { ok, why, ended }), why(url) (the
//   gate's refusal, '' when it would open) }, note(i, what) (a press's outcome, for tests: never an address), changed()
//   (a pane may say otherwise now), and V2's (8 December 2026; tools/engine/SPEC.md, "The network viewer outside editing"):
//   card: { shared (true: the card stands in one shared place anyone may move, taken by its top band; absent: beside the
//   network, as before), move(pose) (store the card's place: NETVS.pose's { p, q, ts, h } in the parent's frame, written
//   ten times a second while a hand or a drag holds it (h: 1) and as it is let go; null: beside the network again, Back),
//   can() (moving it allowed now; none: whenever it may be used) }, gate: { grab() (a hand or a drag may carry the network
//   now: the host carries it), view() (its view may be changed now) } (none given: neither), own (false: no card of your
//   own from this viewer), title() (the network's name on the card of your own), and V3's (9 December 2026;
//   tools/engine/SPEC.md, "Network stories (V3)"): balls (true: its nodes drawn as spheres up to DRAW.netBallsMax nodes;
//   false: never; absent: up to DRAW.netBalls (2,000), or netBallsMax where the pack's hints say nodeBalls), card.hide
//   (true: no node card at all, a story that did not ask for one; a function: none while it says true, read each frame) }
// v: its state as fields (key, gen, state, why, P, H, show, net, ms, sel, selW, same, hov, cardK, draws, pic, said, armed,
//   box ...; the host reads them, and writes state, why and its own fields while it fetches), and reset(key) (another
//   source: the drawing let go, -> its gen), take(buf) (a pack's bytes: checked, read and drawn from the next load()),
//   load() (one stage: 'verify' ... 'prep', then 'ready', where a changed view is applied), step(now, cam, drawn, here, hv)
//   (each frame: NETD's frame when drawn, the selection when here, the card, hv the node pointed at or -1), restyle() (the
//   view's look at once), relabel() (names from another column), name(i), values(i), nodeAt(i, out), hit(rc), press(h, c,
//   shift), select(n), open(i), say(text, now), dev(k, on), picFor(i), bigBlob(i), usable(), dispose(); V2's canGrab(),
//   canView() (the gates as now), cardCan(), cardBack(), card.shared(pose|null, glide) (the host's stored place given: from
//   the room, glide: 250 ms there; ignored while this device holds it), card.own() (the card of your own when it is this
//   viewer's: { id, i, fp, ok, name, pic } or null), card.pose() (the place in effect, null: beside the network); V3's
//   balls (its nodes drawn as spheres: NETD's balls, chosen at make), blend(a, b, x) (layouts a and b held blended at x,
//   NETD's layoutAt, the view's layout left alone meanwhile, kept through a remake; blend(null): let go, the view's layout
//   glided to)
// NETV.hit(rc) (what a ray meets first of every viewer that may be used: { id, i, part ('node', 'link', 'close',
// 'card'), dist, point } or null), ray(rc, c) (a hand's pick, every DN_HOV ms at most: c.dnH, c.dnT), pressHand(c) (a
// hand's trigger: picked again along c.o, c.d), pagePoint(rc, other) (the page's pick when nearer than other: the hit or
// null), release(c) (the trigger up on a card's link asked for: opened, inside the press; the press keeps the viewer's
// id and the node, c.dnGo and c.dnGoI, so a viewer let go meanwhile is not held), of(id) (the viewer of that id,
// or null), all (the viewers made); V2: grip(c, h, M) (a hand's grip on a shared card, anywhere on it: carried with the hand,
// c.dnC; M the hand's matrix in the world; true when taken), carry(c, M) (each frame while held), letGo(c), pageGrab(h, rc)
// (a page's press on a card's band: dragged across the view), pageDrag(rc), pageUp(), own() (the card of your own: the node
// this device picked last, { id, i, fp, ok, name, pic } or null), ownEl() (its panel on a page)
// The card of your own (V2): the node this device picked last, whatever others pick since, on a page of the headset's menu
// (HOST.menuPage 'netcard', Card, while a viewer with one is made; a room's limited menu has it too) and on a page as a small
// panel in its lower left corner; per device only: never stored, sent, in a state() or Undo, let go with its viewer or
// another source (a scene changed)
const NETV = (() => {
  const T = THREE;
  const DN_PW = 512, DN_TW = 512, DN_TH = 256, DN_ARM = 8000, DN_SAY = 5000, DN_HOV = 100, DN_SLICE = 3, DN_BIG_MB = 32;
  // the labels' height and the distance past which they grow, in metres (the names near the eye, the map's own labels):
  // divided by the scale, as NETD takes them in the layout's fitted units (its longest side 1). 1.2 cm up to 0.35 m, NETD's
  // own: about 2 degrees from there on (2 cm up to 0.6 m covered the near pictures in step 17's headless pictures)
  const DN_LABEL_H = 0.012, DN_LABEL_NEAR = 0.35;
  const FONT = '"Segoe UI", Arial, sans-serif';
  const ALL = [];
  let armedV = null;   // (the one viewer whose card's link waits for its second press: a press on another's lets it go)
  const _v = new T.Vector3(), _ray = new T.Raycaster(), PLANE = new T.PlaneGeometry(1, 1);
  // (V2) the card's place: gliding to one from the room DN_GLIDE ms, written at most every DN_WRITE ms while held; the parts
  // of a card a hand's grip carries it by. MINE: the node this device picked last (the card of your own: { v, i, fp, name,
  // pic, rev }), mineRev its changes (the menu page's signature); PAGE the menu page's taking away; OWN its panel on a page;
  // PDR the viewer whose card a page drags
  const DN_GLIDE = 250, DN_WRITE = 100, CARD_PARTS = ['band', 'card', 'link', 'close', 'back'];
  let MINE = null, mineRev = 0, PAGE = null, OWN = null, ownXR = false, PDR = null;
  const _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(), _m = new T.Matrix4(), _m2 = new T.Matrix4(), _p2 = new T.Vector3(), _q2 = new T.Quaternion(),
    _pl = new T.Plane(), _e = new T.Euler(0, 0, 0, 'YXZ'), _Y = new T.Vector3(0, 1, 0);
  const pad = i => String(i).padStart(2, '0');
  const site = to => { try { return new URL(to).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const words = (s, n) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  // (one line at px, smaller down to min until it fits w; words into lines no wider than w: the studio's cvsFit and cvsWrap)
  function fit(x, s, px, wt, col, at, y, w, min) {
    let f = px;
    x.font = `${wt} ${f}px B612, ${FONT}`;
    while (x.measureText(s).width > w && f > (min || 18)) { f -= 2; x.font = `${wt} ${f}px B612, ${FONT}`; }
    x.fillStyle = col; x.fillText(s, at, y);
    return f;
  }
  function wrap(x, s, w) {
    const out = [];
    let cur = '';
    for (const word of s.split(' ')) { const t = cur ? cur + ' ' + word : word; if (cur && x.measureText(t).width > w) { out.push(cur); cur = word; } else cur = t; }
    if (cur) out.push(cur);
    return out;
  }
  // (a canvas's texture with mipmaps and some anisotropy: drawn much finer than a headset shows it, so it holds still)
  function tex(cv, R) {
    const t = new T.CanvasTexture(cv);
    t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
    try { t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); } catch (e) { /* none */ }
    return t;
  }
  const linkGo = url => (typeof HOST !== 'undefined' && HOST.link ? HOST.link(url) : { ok: false, why: 'refused' });
  const linkWhy = to => (typeof HOST !== 'undefined' && HOST.link && HOST.link.why ? HOST.link.why(to) : 'this version of the app cannot open links');
  const noop = () => {};
  // The map's own labels (from the pack's own columns), in four parts, one a frame (the stage 'marks'): the time layout's
  // years under its front edge (years: each year's median place along x, the first, the last and every fifth, none within
  // a tenth of the box of the one before: a label grows with distance past DN_LABEL_NEAR, so from a step back a year is
  // about that wide; the last kept in place of the one before it), its lanes beyond its left edge (lanes: each value of the
  // lane column among its 24 commonest: the median place across z of its nodes, labelled where they are at least 40 in 100
  // of the nodes within a 60th of the box, none within a twelfth of the box of another), both once a pack; and the
  // colours' legend over the box (legendOf, then legend: the colours as drawn, in up to 8 stretches of the legend's column;
  // only while they follow it), once a make. Each part a pass or two over the nodes into typed arrays sorted without a
  // comparator (35,000 nodes: about 1 to 3 ms a part here, where the first version, with a walk of every node for each
  // lane, took about 25 ms in one frame; the legend in one part was the longest, 9 ms here and, as marksMost, 17.1 ms on a
  // Quest 3, so its picture is a part of its own). -> NETD.axes' list, the three together
  const boxOf = b => Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
  const numCol = (P, c) => P[P.head.cols.find(y => y.name === c).a];
  const isYear = y => Number.isFinite(y) && Math.abs(y) < 1e6;
  function years(D) {
    const P = D.P, TM = D.H.time, out = [];
    if (!TM || !TM.x) return out;
    const n = P.n, l = TM.l, pos = P.layout(l), b = P.head.layouts[l], ext = boxOf(b), y0 = b.lo[1] - 0.04 * ext, v = numCol(P, TM.x);
    // (the years as whole numbers, counted, then each year's places along x together: a counting sort, no list a year)
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) if (isYear(v[i])) { const k = Math.round(v[i]); if (k < lo) lo = k; if (k > hi) hi = k; }
    if (!(hi >= lo) || hi - lo > 65535) return out;   // (no years, or whole values spanning more than any calendar: no ticks)
    const W = hi - lo + 1, st = new Uint32Array(W + 1);
    for (let i = 0; i < n; i++) if (isYear(v[i])) st[Math.round(v[i]) - lo + 1]++;
    for (let k = 0; k < W; k++) st[k + 1] += st[k];
    const xs = new Float32Array(st[W]), fill = st.slice(0, W);
    for (let i = 0; i < n; i++) if (isYear(v[i])) xs[fill[Math.round(v[i]) - lo]++] = pos[3 * i];
    const ys = []; for (let k = 0; k < W; k++) if (st[k + 1] - st[k] >= 3) ys.push(k + lo);
    const gap = ext / 10, med = y => { const a = xs.subarray(st[y - lo], st[y - lo + 1]).sort(); return a[a.length >> 1]; };
    let last = -Infinity, lastI = -1;
    for (const y of ys) {
      if (!(y % 5 === 0 || y === ys[0] || y === ys[ys.length - 1])) continue;
      const x = med(y);
      if (x - last < gap) { if (y === ys[ys.length - 1] && lastI >= 0) { out[lastI] = { pic: [String(y), '', ''], l, p: [x, y0, b.hi[2]] }; last = x; } continue; }
      last = x; lastI = out.length; out.push({ pic: [String(y), '', ''], l, p: [x, y0, b.hi[2]] });
    }
    return out;
  }
  function lanes(D) {
    const P = D.P, TM = D.H.time, out = [];
    if (!TM || !TM.z) return out;
    const n = P.n, l = TM.l, pos = P.layout(l), b = P.head.layouts[l], ext = boxOf(b), y0 = b.lo[1] - 0.04 * ext;
    const C = P.codes(TM.z), NC = C.names.length, cnt = new Uint32Array(NC), band = ext / 60, taken = [];
    for (let i = 0; i < n; i++) cnt[C.of[i]]++;
    const top = [];
    for (let c = 0; c < NC; c++) if (cnt[c] >= 5 && C.names[c].trim()) top.push(c);
    top.sort((a, c) => cnt[c] - cnt[a]); top.length = Math.min(top.length, 24);
    // (each lane's places across z together, and every node's sorted: a lane's share of a band is two binary searches)
    const slot = new Int32Array(NC).fill(-1), ls = new Uint32Array(top.length + 1);
    top.forEach((c, j) => { slot[c] = j; ls[j + 1] = ls[j] + cnt[c]; });
    const lz = new Float32Array(ls[top.length]), lf = ls.slice(0, top.length), zs = new Float32Array(n);
    for (let i = 0; i < n; i++) { const z = pos[3 * i + 2], j = slot[C.of[i]]; zs[i] = z; if (j >= 0) lz[lf[j]++] = z; }
    zs.sort();
    const within = (a, zm) => {   // (how many of a sorted list lie within band of zm: |z - zm| <= band)
      let lo = 0, hi = a.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (zm - a[m] > band) lo = m + 1; else hi = m; }
      const s0 = lo; hi = a.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] - zm <= band) lo = m + 1; else hi = m; }
      return lo - s0;
    };
    for (let j = 0; j < top.length; j++) {
      const a = lz.subarray(ls[j], ls[j + 1]).sort(), zm = a[a.length >> 1];
      if (within(a, zm) < within(zs, zm) * 0.4 || taken.some(z => Math.abs(z - zm) < ext / 12)) continue;
      taken.push(zm); out.push({ pic: [words(C.names[top[j]], 30), '', ''], l, p: [b.lo[0] - 0.1 * ext, y0, zm] });
    }
    return out;
  }
  // (in two parts, a frame each: the stretches and their colours, legendOf -> { lg, m, k0, st, sum } or null; then its
  // picture, legend)
  function legendOf(D, r) {
    const P = D.P, n = P.n, lg = D.H.legend, rc = r.color;
    if (!lg || (rc && rc !== lg)) return null;
    const v = numCol(P, lg), col = D.Q.col;
    let f = 0; for (let i = 0; i < n; i++) if (Number.isFinite(v[i])) f++;
    if (!f) return null;
    const fin = new Float32Array(f); f = 0;
    for (let i = 0; i < n; i++) if (Number.isFinite(v[i])) fin[f++] = v[i];
    fin.sort();
    const lo = fin[Math.floor(fin.length * 0.01)], hi = fin[Math.floor(fin.length * 0.99)], span = hi - lo || 1;
    const st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(x => span / x <= 8) || Math.pow(10, Math.ceil(Math.log10(span / 8)));
    const k0 = Math.floor(lo / st), k1 = Math.floor(hi / st), m = Math.min(8, k1 - k0 + 1), sum = new Float64Array(4 * m);
    for (let i = 0; i < n; i++) { const x = v[i]; if (!Number.isFinite(x)) continue; const k = Math.max(0, Math.min(m - 1, Math.floor(x / st) - k0)); for (let a = 0; a < 3; a++) sum[4 * k + a] += col[4 * i + a]; sum[4 * k + 3]++; }
    return { lg, m, k0, st, sum };
  }
  function legend(G) {
    const out = [];
    if (!G) return out;
    const { lg, m, k0, st, sum } = G, W = 76, cv = canvas(100 + m * W, 64), g = cv.getContext('2d');
    g.fillStyle = 'rgba(3,8,16,0.82)'; g.fillRect(0, 0, cv.width, 64);
    g.font = `700 22px B612, ${FONT}`; g.fillStyle = '#c9d6e8'; g.textBaseline = 'middle'; g.fillText(words(lg.replace(/_[nca]$|_norm$/, ''), 8), 10, 32);
    g.font = `400 20px B612, ${FONT}`;
    for (let k = 0; k < m; k++) {
      const c = sum[4 * k + 3] ? [0, 1, 2].map(a => Math.round(sum[4 * k + a] / sum[4 * k + 3])) : [40, 48, 60];
      g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(100 + k * W, 36, W - 4, 22);
      g.fillStyle = '#c9d6e8'; g.fillText(NETVS.num((k0 + k) * st), 100 + k * W, 18);
    }
    out.push({ pic: cv, l: -1, p: null });
    return out;
  }

  function make(o) {
    const R = o.renderer, F = o.frame, src = o.src, fx = o.fx || {}, dev = o.dev || { pics: true, names: true };
    const touch = F.touch || noop, chk = F.chk || noop, changed = o.changed || noop, note = o.note || noop, now = o.now || (() => performance.now());
    const act = fx.act || noop, buzz = fx.buzz || noop, link = fx.link || linkGo, why = fx.why || linkWhy;
    const CS = o.card || {}, shared = !!CS.shared, gate = o.gate || {}, hideCard = () => (typeof CS.hide === 'function' ? !!CS.hide() : !!CS.hide);   // (V3: hide, no card at all)
    const warm = x => {
      if (o.warm) { o.warm(x); return; }
      const sc = new T.Scene(), G = typeof GL !== 'undefined' ? GL : null;
      try { sc.children = (G && G.scene ? G.scene.children.filter(c => c.isLight) : []).concat(x); R.compile(sc, G && G.camera ? G.camera : new T.PerspectiveCamera()); } catch (e) { /* compiled when first drawn */ }
      sc.children = [];
    };
    // the card: a root of its own in the parent's frame (its picture above, its words below, each read the right way round
    // from behind too), and the pointed-at node's name, a tag of its own
    const card = new T.Group(), pcv = canvas(DN_PW, DN_PW), tcv = canvas(DN_TW, DN_TH), ptex = tex(pcv, R), ttex = tex(tcv, R);
    const pm = new T.MeshBasicMaterial({ map: ptex, toneMapped: false }), tm = new T.MeshBasicMaterial({ map: ttex, toneMapped: false });
    const cpic = new T.Mesh(PLANE, pm), cpicB = new T.Mesh(PLANE, pm), text = new T.Mesh(PLANE, tm), textB = new T.Mesh(PLANE, tm);
    cpic.position.y = cpicB.position.y = 0.25; text.position.y = textB.position.y = -0.5; text.scale.y = textB.scale.y = 0.5;
    cpicB.rotation.y = textB.rotation.y = Math.PI; cpicB.position.z = textB.position.z = -0.002;
    card.add(cpic, cpicB, text, textB); card.visible = false;
    const cardMeshes = [text, textB, cpic, cpicB];
    // (V2: the card in one shared place anyone moves, when the host asks: shared) its top band to take it by (a hand's grip
    // anywhere on the card, a page's drag of the band), its cross on the band's right end (the words' face then draws none)
    // and Back beside it once the card stands away from the network: each drawn once here, so a move, a place taken or Back
    // redraws no canvas
    let band = null, bandB = null, back = null, backB = null, bm = null, bkm = null, btex = null, bktex = null;
    const hitsBand = cardMeshes.slice(), hitsBack = cardMeshes.slice();
    if (shared) {
      const bcv = canvas(512, 48), bx = bcv.getContext('2d');
      bx.fillStyle = o.col || '#46d9ff'; bx.fillRect(0, 0, 512, 48);
      bx.fillStyle = 'rgba(4,19,28,0.62)';
      for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) { bx.beginPath(); bx.arc(196 + k * 12, 17 + j * 14, 3.2, 0, 7); bx.fill(); }
      bx.textAlign = 'center'; bx.textBaseline = 'middle'; fit(bx, '✕', 34, 700, '#04131c', 480, 25, 40, 20);
      btex = tex(bcv, R); bm = new T.MeshBasicMaterial({ map: btex, toneMapped: false });
      band = new T.Mesh(PLANE, bm); bandB = new T.Mesh(PLANE, bm);
      band.scale.y = bandB.scale.y = 48 / 512; band.position.y = bandB.position.y = 0.75 + 0.008 + 24 / 512;
      bandB.rotation.y = Math.PI; bandB.position.z = -0.002;
      const kcv = canvas(160, 48), kx = kcv.getContext('2d');
      kx.fillStyle = '#0a121e'; kx.fillRect(0, 0, 160, 48); kx.strokeStyle = '#04131c'; kx.lineWidth = 4; kx.strokeRect(2, 2, 156, 44);
      kx.textAlign = 'center'; kx.textBaseline = 'middle'; fit(kx, '↩ Back', 28, 700, '#f2f6fc', 80, 25, 144, 16);
      bktex = tex(kcv, R); bkm = new T.MeshBasicMaterial({ map: bktex, toneMapped: false });
      back = new T.Mesh(PLANE, bkm); backB = new T.Mesh(PLANE, bkm);
      back.scale.set(160 / 512, 48 / 512, 1); backB.scale.copy(back.scale);
      back.position.set(360 / 512 - 0.5, band.position.y, 0.003); backB.position.set(0.5 - 360 / 512, band.position.y, -0.005); backB.rotation.y = Math.PI;
      back.visible = backB.visible = false;
      card.add(band, bandB, back, backB);
      hitsBand.push(band, bandB); hitsBack.push(band, bandB, back, backB);
    }
    const tip = o.tag ? o.tag() : null;
    if (tip) tip.visible = false;
    // v: the viewer and its data's state (a host reads these; the studio's it.dn). States: 'wait' (the host's, before a
    // source), the host's own while it fetches ('fetch' ...), 'verify', 'read', 'hints', 'make', 'marks', 'prep', 'ready',
    // 'failed'. ms: the long stages' times, for the bench (read and make each one frame's work: a pack's arrays; NETD made
    // for 100,000 nodes; verify the hashing's sum and most, its frames; hints and marks their sums, marksMost the longest
    // part; prep its sum, prepMost the longest frame)
    const v = { id: o.id, key: '', gen: 0, state: 'wait', why: '', card, text, textB, cpic, cpicB, tip, pcv, tcv, box: [1, 1, 1], cardW: 0.5, said: null, armed: 0,
      // (V2: the card's place in effect, cp (null: beside the network), gliding from cpP and cpQ since cpG; cpH the place a hand
      // or a drag here moves (held: 1 meanwhile), written last at wrote; pd a page's drag; ownOn: this viewer gives a card of
      // your own)
      cp: null, cpG: 0, cpP: new T.Vector3(), cpQ: new T.Quaternion(), cpH: { p: [0, 0, 0], q: [0, 0, 0, 1] }, held: 0, wrote: 0, pd: null, ownOn: o.own !== false,
      title: typeof o.title === 'function' ? o.title : null,
      // (V3: balls, its nodes drawn as spheres (build); bl, a blend the host holds ([a, b, x]: blend), kept through a remake)
      balls: false, bl: null };
    const fresh = () => Object.assign(v, { P: null, H: null, Q: null, net: null, desc: '', ms: {}, buf: null, vf: null, cq: null, big: false, kc: null, mk: null, lay: 0, links: 0,
      selW: undefined, same: false, sel: [], hov: -1, tipI: -1, tipR: null, rec: null, cardK: '', fk: '', marksOn: true, lw: 0, lk: null, marksN: 0, ar: null,
      mkY: null, mkL: null, mkG: undefined, pw: 0, show: null, hide: null, hideK: '', draws: 0, pic: null, mvN: -1 });
    fresh();
    const dropPic = () => { const e = v.pic; if (e && e.url) URL.revokeObjectURL(e.url); v.pic = null; if (e && !e.from && v.picLeft) v.picLeft(e); };
    const unmake = () => { if (v.net) { v.net.dispose(); v.net = null; touch(F.holder); } };
    v.reset = key => {
      if (MINE && MINE.v === v) mineDrop();   // (and the card of your own from it, first: V2)
      unmake(); dropPic();
      const g = v.gen + 1;
      fresh();
      v.said = null; v.armed = 0; if (armedV === v) armedV = null;   // (the old pack's asked link and words go with it)
      Object.assign(v, { key, gen: g, state: 'fetch', why: '' });
      card.visible = false;
      return g;
    };
    v.take = buf => { v.buf = buf; v.vf = null; v.state = 'verify'; };
    v.usable = () => !!(v.net && o.usable());
    // (V2) the gates, the host's: a hand or a drag may carry the network now (grab: the host carries it), its view may be
    // changed now (view); none given: neither. The card's place may be moved while it may be used and the host's can()
    // allows (none: always)
    v.canGrab = () => !!(gate.grab && v.usable() && gate.grab());
    v.canView = () => !!(gate.view && gate.view());
    v.cardCan = () => shared && v.usable() && (!CS.can || !!CS.can());
    v.name = i => NETVS.name(v.P, o.view(), i);
    v.values = i => NETVS.values(v.P, o.view(), i);
    // the layout's box as NETD fits it (its longest side 1)
    function fitBox() {
      if (!v.P) return;
      const b = v.P.head.layouts[v.lay || 0], e = Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
      v.box = [0, 1, 2].map(a => Math.max(0.02, (b.hi[a] - b.lo[a]) / e) + 0.04);
      if (F.fit) F.fit(v.box);
    }
    // the view shown: its layout (gliding when glide), the kinds, hubs and layers (NETD's filter, only when they change), the
    // labels' size at its scale, the map's labels on or off, the look. Worked out again only when a field show() reads
    // changed (compared with the view shown last, item by item)
    function apply(glide) {
      const r = o.view(), net = v.net, sc = o.scale();
      if (sc !== v.lw) { v.lw = sc; net.labelSize(DN_LABEL_H / sc, DN_LABEL_NEAR / sc); }
      if (!NETVS.sameLook(v.lk, r)) { v.lk = r; net.look(NETVS.lookOf(r)); }   // (NA: sizes and brightness in place, the thick links made or dropped)
      if (NETVS.sameShow(v.ar, r)) return;
      v.ar = r;
      const S = v.show = NETVS.show(v, r);
      const fk = S.on.map(Number).join('') + '/' + S.sel.map(Number).join('') + '/' + S.hk;
      if (fk !== v.fk) { v.fk = fk; net.filter({ on: S.on.length ? S.on : null, sel: S.sel.length ? S.sel : null, hide: S.hide }); }
      if (S.lay !== v.lay && !v.bl) { v.lay = S.lay; net.layout(S.lay, performance.now() / 1000, glide ? 1.5 : 0); fitBox(); }   // (V3: not while a blend is held)
      const mk = r.marks !== false;
      if (mk !== v.marksOn) { v.marksOn = mk; net.axesOn(mk); }
    }
    // NETD made for the view: its pages from the source; pictures only where the chip takes a page that size
    function build() {
      const r = o.view(), P = v.P, pics = P.head.pics, sc = o.scale();
      const maxT = R && R.capabilities ? R.capabilities.maxTextureSize : 4096;
      v.big = !!(pics && Math.max(pics.w, pics.h) > maxT);
      const Q = v.Q = NETVS.view(P, r), H = v.H || (v.H = NETVS.hints(P)), S = NETVS.show(v, r);
      // (each link kind's colour: the hints', else the palette's; the ribbons and the pane's switches the same)
      v.kc = (P.kinds || []).map((k, q) => H.kindCols[q] || NETVS.PAL[q % NETVS.PAL.length]);
      // (V3: spheres for a small network: up to DRAW.netBalls nodes, or netBallsMax where the host or the pack's hints ask;
      // never where the host says false)
      const bc = o.balls === false ? -1 : o.balls === true || H.balls ? DRAW.netBallsMax || 10000 : DRAW.netBalls || 2000;
      v.balls = P.n <= bc;
      try {
        v.net = NETD.make(Q, { renderer: R, look: r.look, size: 1, layout: S.lay, balls: v.balls, links: r.links === undefined ? DRAW.links : r.links, name: o.name, basis: o.basis || 'basis/',
          pages: pics && !v.big ? i => src.page(i) : null, kindColors: v.kc,
          // (near the eye, per device: the 512-pixel pictures from the bundles, and the names as the card has them)
          sharp: P.big && !v.big ? { get: i => v.bigBlob(i) } : null, names: i => v.name(i), labels: { h: DN_LABEL_H / sc, near: DN_LABEL_NEAR / sc } });
      } catch (e) { v.state = 'failed'; v.why = String((e && e.message) || e); return; }
      v.mk = NETVS.mk(r); v.lay = v.net.layoutNow(); v.links = r.links === undefined ? DRAW.links : r.links; v.selW = undefined; v.hov = -1; v.tipI = -1; v.rec = r; v.cardK = '';
      v.fk = ''; v.marksOn = true; v.lw = sc; v.lk = null; v.marksN = 0; v.ar = null; v.mkG = undefined; v.pw = 0; v.mvN = -1; v.ms.marks = 0; v.ms.marksMost = 0; v.ms.prep = 0; v.ms.prepMost = 0;
      apply(false);
      if (v.bl) { v.net.layoutAt(v.bl[0], v.bl[1], v.bl[2]); v.lay = v.net.layoutNow(); }   // (V3: a blend held, kept)
      v.net.sharp(dev.pics); v.net.names(dev.names);
      F.mid.add(v.net.group);
      v.state = 'marks';
      fitBox();
      touch(F.holder);
    }
    // the card made ready at load, nothing shown (step 17's follow-up): its two canvases' contexts made and the card's fonts
    // measured once (the first card drawn took about 18 ms of script, later ones under 2), its textures sent as they are
    // (empty) and its material compiled with the scene's lights, so the first selection's frame does none of it
    function cardWarm() {
      try {
        const t = tcv.getContext('2d'), x = pcv.getContext('2d');
        for (const f of ['700 36px', '400 24px', '700 26px', '700 34px', '600 34px']) { t.font = x.font = `${f} B612, ${FONT}`; t.measureText('Warm 0123456789 · links ↗ ✕'); x.measureText('Loading its picture...'); }
        R.initTexture(ptex); R.initTexture(ttex);
        warm(card);
      } catch (e) { /* made at the first card instead */ }
    }
    // One stage a call, so no frame does two long things: the pack's fingerprint checked, about 3 ms of it a frame
    // (NETK.verifier: a pack of 100,000 nodes is about 25 MB, 15 to 35 ms to hash on the cloud machine); the pack read (its
    // arrays checked); its hints (a column a frame, then the hints); NETD made; the map's labels (a part a frame); made
    // ready ahead (a piece a frame). Unmeasured stages on a Quest past a frame are to be split into parts or put in a worker
    v.load = () => {
      const M = v.ms;
      if (v.state === 'verify') {
        const t0 = performance.now();
        if (!v.vf) v.vf = NETK.verifier(v.buf);
        let ok;
        for (;;) { ok = v.vf.step(1 << 16); if (ok !== undefined || performance.now() - t0 >= DN_SLICE) break; }   // (256 KB a step)
        const t = performance.now() - t0;
        M.verify = Math.round(((M.verify || 0) + t) * 10) / 10; M.verifyMost = Math.max(M.verifyMost || 0, Math.round(t * 10) / 10); M.verifyFrames = (M.verifyFrames || 0) + 1;
        if (ok === undefined) return;
        v.vf = null;
        if (ok) v.state = 'read'; else { v.state = 'failed'; v.why = 'a network pack whose fingerprint does not match its bytes'; v.buf = null; }
        changed();
        return;
      }
      if (v.state === 'read') {
        const t0 = performance.now();
        try { v.P = NETK.load(v.buf); v.state = 'hints'; } catch (e) { v.state = 'failed'; v.why = String((e && e.message) || e); }   // (its fingerprint checked: verify)
        M.read = Math.round(performance.now() - t0);
        v.buf = null;
        changed();
        return;
      }
      // (its hints read: first each text column they name decoded, one a frame (P.codes keeps it: the hubs', the layers',
      // the time layout's lanes), then the hints in a frame of their own; ms.hints their sum)
      if (v.state === 'hints') {
        const t0 = performance.now();
        if (!v.cq) v.cq = NETVS.hintCols(v.P);
        try { if (v.cq.length) v.P.codes(v.cq.shift()); else { v.H = NETVS.hints(v.P); v.state = 'make'; changed(); } } catch (e) { v.state = 'failed'; v.why = String((e && e.message) || e); changed(); }
        M.hints = Math.round(((M.hints || 0) + performance.now() - t0) * 10) / 10;
        return;
      }
      if (v.state === 'make') { const t0 = performance.now(); build(); M.make = Math.round(performance.now() - t0); changed(); return; }
      // (the map's own labels, from the pack's columns, one part a frame: a time layout's years, then its lanes (each once a
      // pack), then the colours' legend's stretches and then its picture (once a make: it follows the colours drawn), given
      // to NETD with it; ms.marks their sum, marksMost the longest frame)
      if (v.state === 'marks') {
        const t0 = performance.now();
        if (!v.mkY) v.mkY = years(v);
        else if (!v.mkL) v.mkL = lanes(v);
        else if (v.mkG === undefined) v.mkG = legendOf(v, o.view());
        else { v.marksN = v.net.axes(v.mkY.concat(v.mkL, legend(v.mkG))); v.mkG = undefined; v.state = 'prep'; changed(); }
        const t = performance.now() - t0;
        M.marks = Math.round(((M.marks || 0) + t) * 10) / 10; M.marksMost = Math.max(M.marksMost || 0, Math.round(t * 10) / 10);
        return;
      }
      // (made ready ahead, a piece a frame (NETD's prep): the other layouts' pick grids, the sharp pictures' atlas, the
      // shaders of what is drawn only later, each compiled with the scene's lights; then the card (cardWarm), so no switch,
      // first selection or first walk near does that work in its own frame on the headset; ms.prep their sum, prepMost the
      // longest frame)
      if (v.state === 'prep') {
        const t0 = performance.now();
        if (!v.pw) { let more = false; try { more = v.net.prep(warm); } catch (e) { more = false; } if (!more) v.pw = 1; }
        else { if (CS.hide !== true) cardWarm(); v.pw = 0; v.state = 'ready'; changed(); }
        const t = performance.now() - t0;
        M.prep = Math.round(((M.prep || 0) + t) * 10) / 10; M.prepMost = Math.max(M.prepMost || 0, Math.round(t * 10) / 10);
        return;
      }
      if (v.state === 'ready') {
        // (looked at again only when the view is another, a new one each change: no work and no garbage in a frame that
        // changes nothing; its look, size or colour column changed: made again from the same pack; its layout glides; its
        // links drawn anew)
        const r = o.view();
        if (v.rec === r) return;
        v.rec = r;
        if (NETVS.mkNot(r, v.mk)) { unmake(); v.state = 'make'; v.rec = null; return; }
        apply(true);   // (its layout glides; its kinds, hubs and layers drawn anew; its labels: only when one of them changed)
        const k = r.links === undefined ? DRAW.links : r.links;
        if (k !== v.links) { v.links = k; v.net.links(k); }
      }
    };
    // (the view's look at once, as the host takes a new view: in place, no remake; names from another column: the card
    // drawn again and the names near the eye painted again)
    v.restyle = () => { const r = o.view(); if (v.net && !NETVS.sameLook(v.lk, r)) { v.lk = r; v.net.look(NETVS.lookOf(r)); } };
    v.relabel = () => { v.cardK = ''; if (v.net) { v.net.names(false); v.net.names(dev.names); } };
    v.dev = (k, on) => { if (v.net) { if (k === 'pics') v.net.sharp(on); else v.net.names(on); } };
    // (V3) layouts a and b held blended at x (NETD's layoutAt: a story's seekable network sets it from its time each frame;
    // the same again changes nothing); null: let go, the view's own layout glided to at its next load()
    v.blend = (a, b, x) => {
      if (a === null || a === undefined) { if (v.bl) { v.bl = null; v.lay = -1; v.ar = null; v.rec = null; } return; }
      const B = v.bl || (v.bl = [0, 0, 0]);
      B[0] = a | 0; B[1] = b | 0; B[2] = +x || 0;
      if (v.net) { v.net.layoutAt(B[0], B[1], B[2]); const l = v.net.layoutNow(); if (l !== v.lay) { v.lay = l; fitBox(); } }
    };
    // ---- its picture
    // node i's 512-pixel picture: one byte-range request to its bundle; a server that sends the whole file is read only as
    // far as the picture's end (32 MB at most), then let go; a part (206) whose Content-Range names another range (a
    // proxy's) is refused, as is one of another length. As a Blob made into an image (never an address on the canvas).
    // Kept a node, by its pack's version (v.key): a bundle replaced beside the same pack is read again only when the pack
    // changes (a new pack names its bundles' places anew); one that failed is fetched again at the next selection
    v.picFor = i => {
      const key = v.key + '|' + i, g = v.gen;
      if (v.pic && v.pic.key === key) return v.pic;
      dropPic();
      // (V2: the same node's picture the card of your own holds or is fetching: taken from it, one request for both)
      const m = MINE && MINE.v === v && MINE.pic && MINE.pic.key === key && MINE.pic.state !== 'failed' && !MINE.pic.from ? MINE.pic : null;
      if (m) return (v.pic = { key, i, state: m.state, img: m.img, url: '', from: m });
      const e = v.pic = { key, i, state: 'loading', img: null, url: '' };
      const still = () => v.pic === e && v.gen === g;
      // (its picture's state changed: only the card's picture face drawn again and sent, cardK 'pic', unless the whole card
      // waits already; the card of your own's, taken from this one, too)
      picFetch(i, e, still, s => { if (still()) { e.state = s; if (v.cardK === 'drawn') v.cardK = 'pic'; changed(); ownFrom(e, s); } });
      return e;
    };
    // (V2) the card of your own's picture: fetched as the card's is, kept with it (MINE.pic), its panel and page drawn again
    // as it comes; the card's own of the same node taken instead while it holds one or fetches it (one request for both)
    v.ownPic = i => {
      const key = v.key + '|' + i, c = v.pic && v.pic.key === key && v.pic.state !== 'failed' && !v.pic.from ? v.pic : null;
      if (c) return { key, i, state: c.state, img: c.img, url: '', from: c };
      const e = { key, i, state: 'loading', img: null, url: '' }, g = v.gen;
      const still = () => !!MINE && MINE.pic === e && v.gen === g;
      picFetch(i, e, still, s => {
        if (!still()) return;
        e.state = s; ownDirty();
        if (v.pic && v.pic.from === e) { v.pic.state = s; v.pic.img = e.img; if (v.cardK === 'drawn') v.cardK = 'pic'; changed(); }   // (the card's, taken from this one)
      });
      return e;
    };
    // (the card's picture e came, state s: the card of your own's, taken from it, too)
    function ownFrom(e, s) { const m = MINE && MINE.v === v ? MINE.pic : null; if (m && m.from === e) { m.state = s; m.img = e.img; ownDirty(); } }
    // (the card's picture let go: the card of your own's, taken from it before it came, fetched by itself; a card's taken
    // from the card of your own's let go: drawn again, fetched by itself)
    v.picLeft = e => { const m = MINE && MINE.v === v ? MINE.pic : null; if (m && m.from === e && m.state === 'loading') { MINE.pic = null; MINE.pic = v.ownPic(MINE.i); ownDirty(); } };
    v.ownLeft = e => { if (v.pic && v.pic.from === e && v.pic.state === 'loading') { v.pic = null; v.cardK = ''; } };
    // (node i's picture into e: an image decoded off the page's thread first (decode), so the frame that draws it does not.
    // A decode refused leaves it to the draw only for an image that has its size (it loaded); one without is 'failed', never
    // drawn. done(state) once it is known; e.state 'none' at once where there is none)
    function picFetch(i, e, still, done) {
      const P = v.P, B = P.bigOf ? P.bigOf(i) : null;
      const decoded = im => { const fin = () => { if (!still()) return; if (im.naturalWidth > 0 && im.naturalHeight > 0) { e.img = im; done('ready'); } else done('failed'); }; if (im.decode) im.decode().then(fin, fin); else fin(); };
      const show = b => { if (!still()) return; if (!b) throw new Error('none'); e.url = URL.createObjectURL(b); const im = new Image(); im.onload = () => { if (still()) decoded(im); }; im.onerror = () => done('failed'); im.src = e.url; };
      if (!B) {
        // (no bundle, as in tables packed by the host: the image column's own file in the folder, if it is there and not too big)
        const f = src.image ? src.image(String(P.image ? P.image(i) : '').trim()) : null;
        if (!f || f.bytes > DN_BIG_MB * 1048576) { e.state = 'none'; return; }
        src.get(f.name).then(x => { if (!x.ok) throw new Error('HTTP ' + x.status); return x.blob(); }).then(show).catch(() => done('failed'));
        return;
      }
      if (!src.bundle(B.b)) { e.state = 'none'; return; }
      v.bigBlob(i).then(show).catch(() => done('failed'));
    }
    // node i's 512-pixel picture from its bundle, as a Blob of its type (one byte-range request: picFor's rules), or null when
    // it has none or its bundle is not in the folder; refused (rejected) when what came is not its picture. The card's
    // picture and the sharp pictures near the eye (NETD's sharp.get, step 17: at most three under way)
    v.bigBlob = i => {
      const P = v.P, B = P && P.bigOf ? P.bigOf(i) : null, name = B ? src.bundle(B.b) : '';
      if (!B || !name) return Promise.resolve(null);
      return src.get(name, { headers: { Range: `bytes=${B.off}-${B.off + B.len - 1}` } }).then(async x => {
        if (!x.ok) throw new Error('HTTP ' + x.status);
        if (x.status === 206) {
          const cr = /^bytes (\d+)-(\d+)\//.exec(x.headers.get('Content-Range') || '');   // (absent where a server keeps it unseen: the length still checked)
          if (cr && (+cr[1] !== B.off || +cr[2] !== B.off + B.len - 1)) { try { x.body && x.body.cancel(); } catch (er) { /* gone */ } throw new Error('another range'); }
          return x.blob();
        }
        if (B.off + B.len > DN_BIG_MB * 1048576) { try { x.body && x.body.cancel(); } catch (er) { /* gone */ } throw new Error('no byte ranges'); }
        // (a whole file sent: read up to the picture's end, the rest let go)
        const rd = x.body.getReader(), parts = [];
        let got = 0;
        while (got < B.off + B.len) { const s = await rd.read(); if (s.done) break; parts.push(s.value); got += s.value.length; }
        try { rd.cancel(); } catch (er) { /* done */ }
        const all = new Uint8Array(got); let p = 0; for (const q of parts) { all.set(q, p); p += q.length; }
        if (got < B.off + B.len) throw new Error('cut short');
        return new Blob([all.subarray(B.off, B.off + B.len)]);
      }).then(b => {
        if (b.size !== B.len) throw new Error('not its picture');
        return new Blob([b], { type: B.type });
      });
    };
    // ---- the card
    // its two faces drawn again only when what they show changes (the selection, its picture's state, the link's asking)
    function cardDraw(i, t, changedPack, picOnly) {
      const P = v.P, x = pcv.getContext('2d'), w = tcv.getContext('2d');
      const e = i >= 0 ? v.picFor(i) : null;
      // the picture (or what stands for it)
      x.fillStyle = '#0b1322'; x.fillRect(0, 0, DN_PW, DN_PW);
      if (e && e.img) {
        const iw = e.img.naturalWidth || DN_PW, ih = e.img.naturalHeight || DN_PW, k = Math.min(DN_PW / iw, DN_PW / ih);
        x.drawImage(e.img, (DN_PW - iw * k) / 2, (DN_PW - ih * k) / 2, iw * k, ih * k);
      } else {
        x.textAlign = 'center'; x.textBaseline = 'middle';
        fit(x, changedPack ? 'The network changed' : !e || e.state === 'none' ? 'No picture' : e.state === 'loading' ? 'Loading its picture...' : 'Its picture could not be read', 34, 600, '#8ea3bf', DN_PW / 2, DN_PW / 2, DN_PW - 40, 20);
      }
      ptex.needsUpdate = true;
      v.draws++;
      if (picOnly) return;
      // the words: its name, its id and links, three values, its address (the link) at the bottom, a cross to close
      w.fillStyle = '#0a121e'; w.fillRect(0, 0, DN_TW, DN_TH);
      w.fillStyle = o.col; w.fillRect(0, 0, DN_TW, 6);
      w.textAlign = 'left'; w.textBaseline = 'alphabetic';
      if (!shared) fit(w, '✕', 34, 700, '#8ea3bf', DN_TW - 44, 46, 40, 20);   // (a shared card's cross is on its band: V2)
      const nw = DN_TW - (shared ? 40 : 80);
      if (changedPack) {
        fit(w, 'The network changed', 36, 700, '#f2f6fc', 20, 52, nw, 20);
        w.font = `400 24px B612, ${FONT}`; w.fillStyle = '#c9d6e8';
        wrap(w, 'This device has another version of its data than the one the selection was made in.', DN_TW - 40).slice(0, 3).forEach((s, k) => w.fillText(s, 20, 98 + k * 32));
      } else {
        fit(w, v.name(i), 36, 700, '#f2f6fc', 20, 52, nw, 20);
        const deg = P.ro[i + 1] - P.ro[i];
        fit(w, `${P.id(i)} · ${deg} link${deg === 1 ? '' : 's'}`, 24, 400, '#8ea3bf', 20, 88, DN_TW - 40, 16);
        v.values(i).forEach(([k, val], j) => fit(w, `${k}: ${val}`, 24, 400, '#c9d6e8', 20, 124 + j * 30, DN_TW - 40, 16));
        const to = P.url(i), ok = to && !why(to), sd = v.said, armed = v.armed > t;
        w.fillStyle = ok ? 'rgba(70,217,255,0.14)' : 'rgba(255,255,255,0.05)'; w.fillRect(0, DN_TH - 56, DN_TW, 56);
        const foot = sd && t < sd.until ? sd.text : armed ? 'This leaves the headset view: press again' : ok ? '↗ ' + site(to) : to ? 'Its address is not one a card opens' : 'No address';
        fit(w, foot, 26, 700, ok ? '#46d9ff' : '#8ea3bf', 20, DN_TH - 19, DN_TW - 40, 16);
      }
      ttex.needsUpdate = true;
    }
    // where the card stands: beside the network's box, on its right, upright as the network is turned, its width a third of
    // the network's (0.35 to 0.7 m)
    // (V2: or where it was left, cp, in the parent's frame, as large as beside it; gliding DN_GLIDE ms to a place that came
    // from the room, or back beside the network; Back shown while it stands away)
    function cardPlace() {
      const h = F.holder, s = h.scale.x, cw = Math.min(0.7, Math.max(0.35, 0.3 * s));
      v.cardW = cw;
      if (v.cp) { card.position.fromArray(v.cp.p); card.quaternion.fromArray(v.cp.q); }
      else {
        card.position.copy(h.position).add(_v.set(v.box[0] * s / 2 + 0.06 + cw / 2, 0, 0).applyQuaternion(h.quaternion));
        card.quaternion.copy(h.quaternion);
      }
      if (v.cpG) {
        const k = (performance.now() - v.cpG) / DN_GLIDE;
        if (k >= 1) v.cpG = 0;
        else { const e = k * k * (3 - 2 * k); card.position.lerpVectors(v.cpP, card.position, e); _q.copy(card.quaternion); card.quaternion.copy(v.cpQ).slerp(_q, e); }
      }
      if (back && back.visible !== !!v.cp) back.visible = backB.visible = !!v.cp;
      card.scale.setScalar(cw);
      chk(card);
    }
    // (V2) the card's place given by the host (its store changed: a hand here, the room, Undo, a file): none, beside the
    // network; glide (it came from the room): from where it is drawn in DN_GLIDE ms. A place this device holds wins until it is
    // let go; the same place (p and q: ts and h left out) changes nothing
    card.shared = (p, glide) => {
      if (!shared) return false;
      const x = p ? NETVS.pose(p) : null;
      if (v.held || NETVS.samePose(v.cp, x)) return false;
      v.cpG = glide && card.visible ? performance.now() : 0;
      if (v.cpG) { v.cpP.copy(card.position); v.cpQ.copy(card.quaternion); }
      v.cp = x ? { p: x.p, q: x.q } : null;
      return true;
    };
    card.own = () => (MINE && MINE.v === v ? ownOf() : null);
    card.pose = () => v.cp;
    // (Back: beside the network again, for everyone: gliding there here at once, the host's place let go)
    v.cardBack = pt => {
      if (!shared || !v.cp || (CS.can && !CS.can())) return false;   // (from the card's Back while it may be used; a host's own row, editing too)
      if (card.visible) { v.cpG = performance.now(); v.cpP.copy(card.position); v.cpQ.copy(card.quaternion); }
      v.cp = null; v.held = 0; v.pd = null; if (PDR === v) PDR = null;
      if (CS.move) CS.move(null);
      act('click', pt || null); note(-1, 'back');
      return true;
    };
    // (the place a hand or a drag moves: taken from the card as it stands now, held, written ten times a second and as it is
    // let go)
    function cpHold() { card.position.toArray(v.cpH.p); card.quaternion.toArray(v.cpH.q); v.cp = v.cpH; v.cpG = 0; v.wrote = 0; v.held = 1; }
    function cardWrite(held) {
      if (!CS.move || !v.cp) return;
      const P = v.cp, x = { p: P.p.map(a => Math.round(a * 1000) / 1000), q: P.q.map(a => Math.round(a * 1e4) / 1e4), ts: Math.round(now()) };
      if (held) x.h = 1; else v.cp = { p: x.p, q: x.q };   // (let go: the place as written, so its echo changes nothing)
      CS.move(x);
    }
    function cardHeld() { const t = performance.now(); if (t - v.wrote >= DN_WRITE) { v.wrote = t; cardWrite(true); } }
    // a hand's grip (M: its matrix in the world): carried with the hand from where it stands, its offset from the hand kept,
    // upright (its turn about the parent's vertical); null when it may not be (or the other hand holds it)
    v.cardGrip = M => {
      if (!v.cardCan() || !card.visible || v.held) return null;
      card.updateMatrixWorld(true);
      const off = new T.Matrix4().copy(M).invert().multiply(card.matrixWorld);
      cpHold();
      return off;
    };
    v.cardCarry = (M, off) => {
      _m.multiplyMatrices(M, off).decompose(_p, _q, _s);
      F.parent.updateWorldMatrix(true, false); _m2.copy(F.parent.matrixWorld).invert().decompose(_p2, _q2, _s);
      _p.applyMatrix4(_m2); _q.premultiply(_q2);
      _e.setFromQuaternion(_q, 'YXZ'); _q.setFromAxisAngle(_Y, _e.y);
      _p.toArray(v.cpH.p); _q.toArray(v.cpH.q); v.cp = v.cpH;
      cardHeld();
    };
    v.cardLetGo = () => { if (!v.held) return; v.held = 0; v.pd = null; cardWrite(false); };
    // a page's press on the band (h: its hit, rc: the page's ray): dragged in the plane facing the view through where it was
    // taken, keeping its offset from the pointer and its turn
    v.cardPageGrab = (h, rc) => {
      if (!v.cardCan() || !card.visible || v.held) return false;
      card.updateMatrixWorld(true);
      v.pd = { n: rc.ray.direction.clone().negate(), pt: h.point.clone(), off: new T.Vector3().setFromMatrixPosition(card.matrixWorld).sub(h.point) };
      cpHold();
      return true;
    };
    v.cardPageDrag = rc => {
      if (!v.pd) return;
      _pl.setFromNormalAndCoplanarPoint(v.pd.n, v.pd.pt);
      if (!rc.ray.intersectPlane(_pl, _p) || _p.distanceTo(rc.ray.origin) > 60) return;
      _p.add(v.pd.off);
      F.parent.updateWorldMatrix(true, false); F.parent.worldToLocal(_p);
      _p.toArray(v.cpH.p); v.cp = v.cpH;
      cardHeld();
    };
    // node i where it is drawn now, in the world (its layout's place through NETD's fit)
    v.nodeAt = (i, out) => {
      if (v.net.blending()) { v.net.place(i, out); v.net.inner.updateWorldMatrix(true, false); return out.applyMatrix4(v.net.inner.matrixWorld); }   // (V3: where a blend draws it)
      const k = 3 * (v.net.layoutNow() * v.P.n + i), pos = v.P.pos;   // (the pack's places read in place: no view made a frame)
      v.net.inner.updateWorldMatrix(true, false);
      return out.set(pos[k], pos[k + 1], pos[k + 2]).applyMatrix4(v.net.inner.matrixWorld);
    };
    // ---- every frame
    // NETD's frame (its pages, a glide) while drawn; its selection as the host stores it; its card and the pointed-at node's
    // name. drawn: shown now (the frame and NETD's group seen); here: the selection may show (the host's own rules: a
    // circle's, a session's); hv: the node pointed at (-1: none; none while its nodes glide)
    v.step = (t, cam, drawn, here, hv) => {
      if (v.armed && t > v.armed) { v.armed = 0; v.cardK = ''; if (armedV === v) armedV = null; }
      if (v.said && t > v.said.until) { v.said = null; v.cardK = ''; }
      const net = v.net;
      if (net) {
        if (drawn) net.update(t / 1000, cam);
        // (whatever NETD moved or added under its group since the last frame, the host told: each frame of a glide and its
        // last one too, where update places the nodes where they glided to and ends the glide, so gliding() is already false
        // then (V1b: the studio's sweep found that move untouched, 'a move no mover touched', at every glide's end since the
        // glides came, as at the meme plan's hubs-off glide on v337); the thick links made or dropped; a labels' page made)
        const mv = net.moved();
        if (mv !== v.mvN) { v.mvN = mv; touch(F.holder); }
      }
      // the selection: the host's when its pack is this one; another pack's said on the card. Worked out again only when it
      // is another object (a new one each change)
      const W = net && here ? o.sel.get() : null;
      // (a new selection, anyone's: a picture that could not be read is fetched again)
      if (net && W !== v.selW) {
        v.selW = W; v.same = !!W && W.fp === v.P.fp; v.sel = v.same ? W.n.filter(i => i < v.P.n) : []; net.select(v.sel); v.cardK = '';
        if (v.pic && v.pic.state === 'failed') dropPic();
      }
      const same = !!net && v.same, sel = net ? v.sel : null;
      // (the card: this pack's selection of a node or more; another pack's, saying the network changed, only while it holds
      // a node: a clear, kept as an empty list so it reaches everyone, shows none here either)
      const showCard = !!net && !!W && (same ? sel.length > 0 : W.n.length > 0) && drawn && !hideCard();   // (V3: none where hidden)
      if (showCard !== card.visible) { card.visible = showCard; touch(card); }
      if (showCard) {
        if (!card.parent) F.parent.add(card);
        cardPlace();
        // (its faces drawn again only when cardK was let go: a new selection, the link's asking, a word said, each of their
        // ends; its picture's state alone ('pic'): only the picture's face, the words' unchanged (measured and sent again,
        // the whole card was about 16 ms of script in the frame a picture came))
        if (v.cardK !== 'drawn') { const k = v.cardK; v.cardK = 'drawn'; cardDraw(same ? sel[sel.length - 1] : -1, t, !same, k === 'pic'); }
      }
      // the pointed-at node's name, over it
      if (!net || !here || net.gliding()) hv = -1;
      if (net && hv !== v.hov) v.hov = net.hoverAt(hv);
      const tipOn = hv >= 0 && !!tip;
      if (tipOn) {
        if (!tip.parent) F.parent.add(tip);
        if (v.tipI !== hv || v.tipR !== o.view()) { v.tipI = hv; v.tipR = o.view(); tip.userData.set(v.name(hv), o.col, 0.06); }   // (its name read again only for another node or view)
        v.nodeAt(hv, _v); F.parent.worldToLocal(_v); tip.position.copy(_v).y += 0.03 + 0.5 * net.size(hv) * F.holder.scale.x; chk(tip);   // (over its node as large as the look draws it, NA)
      } else v.tipI = -1;
      if (tip && tipOn !== tip.visible) { tip.visible = tipOn; touch(tip); }
      ownStep();   // (the card of your own's panel on a page: hidden in a headset session, V2)
    };
    // ---- pointing and pressing
    // what a ray (a Raycaster in the world) meets first of this network, nearer than best (dist): a card's words (their link
    // or cross), its band and Back (V2) or a node; { id, i, part ('node', 'link', 'close', 'card', 'band', 'back'), dist,
    // point } or best (plain fields: a test may
    // read it whole; the viewer found again by its id, NETV.of). Never while its nodes
    // glide
    v.hit = (rc, best) => {
      const net = v.net;
      if (!net) return best || null;
      if (card.visible) {
        card.updateMatrixWorld(true);
        const h = rc.intersectObjects(!shared ? cardMeshes : v.cp ? hitsBack : hitsBand, false)[0];   // (V2: its band, and Back while it stands away)
        if (h && (!best || h.distance < best.dist)) {
          let part = 'card';
          if (h.object === back || h.object === backB) part = 'back';
          else if ((h.object === band || h.object === bandB) && h.uv) part = h.uv.x * 512 > 448 ? 'close' : 'band';
          else if ((h.object === text || h.object === textB) && h.uv) {
            const px = h.uv.x * DN_TW, py = (1 - h.uv.y) * DN_TH;   // (the back is the plane turned half round: its u reads the same way)
            part = py > DN_TH - 56 ? 'link' : !shared && px > DN_TW - 64 && py < 64 ? 'close' : 'card';
          }
          best = { id: v.id, i: -1, part, dist: h.distance, point: h.point.clone() };
        }
      }
      if (net.gliding()) return best || null;
      const i = net.pick(rc.ray.origin, rc.ray.direction);
      if (i < 0) return best || null;
      const p = v.nodeAt(i, new T.Vector3()), d = p.distanceTo(rc.ray.origin);
      return !best || d < best.dist ? { id: v.id, i, part: 'node', dist: d, point: p } : best;
    };
    v.select = n => { if (v.P) o.sel.set({ fp: v.P.fp, n: n.slice(0, NETVS.SEL), at: Math.round(now()) }); };
    v.say = (s, t) => { v.said = { text: s, until: t + DN_SAY }; v.cardK = ''; };
    v.open = i => {
      v.armed = 0; if (armedV === v) armedV = null;
      const res = link(v.P.url(i));
      note(i, res.ok ? (res.ended ? 'opened, session ended' : 'opened') : 'refused: ' + res.why);
      if (!res.ok) v.say(res.why === 'bench' ? 'Links open nothing on the bench' : res.why === 'address' ? 'This address is refused' : 'The browser did not open it', performance.now());
      v.cardK = '';
      return res;
    };
    // a press (h: a hit): a node selects it alone (shift: in or out of the selection, SEL at most; the same node alone
    // again: nothing selected); the card's cross clears; its link opens (no hand, a page: at once; a hand asks first, and
    // its second press within DN_ARM ms opens it as the trigger comes up, NETV.release)
    v.press = (h, c, shift) => {
      if (!v.usable()) return false;
      const W = o.sel.get(), cur = W && W.fp === v.P.fp ? W.n : [], t = performance.now();
      if (h.part === 'node') {
        let n;
        if (shift) n = cur.includes(h.i) ? cur.filter(j => j !== h.i) : cur.concat(h.i).slice(-NETVS.SEL);
        else n = cur.length === 1 && cur[0] === h.i ? [] : [h.i];
        v.select(n);
        if (v.ownOn && n.includes(h.i)) mineSet(v, h.i);   // (the card of your own: this device's last pick, V2)
        v.armed = 0; if (armedV === v) armedV = null; v.said = null;
        note(h.i, n.length ? 'selected' : 'cleared');
        act(n.length ? 'pick' : 'click', h.point);
        if (c) buzz(c, 0.3, 20);
        return true;
      }
      if (h.part === 'back') { v.cardBack(h.point); return true; }   // (V2: the card beside the network again)
      if (h.part === 'band') return true;   // (V2: the band is taken, not pressed)
      if (h.part === 'close') { v.select([]); note(-1, 'closed'); act('click', h.point); return true; }
      if (h.part !== 'link' || !(W && W.fp === v.P.fp && cur.length)) return true;
      const i = cur[cur.length - 1], to = v.P.url(i);
      if (!to || why(to)) { v.say(to ? 'Its address is not one a card opens' : 'No address', t); return true; }
      act('click', h.point);
      if (!c) { v.open(i); return true; }
      if (v.armed >= t) { c.dnGo = v.id; c.dnGoI = i; return true; }
      if (armedV && armedV !== v) { armedV.armed = 0; armedV.cardK = ''; }
      armedV = v; v.armed = t + DN_ARM; v.cardK = '';
      buzz(c, 0.3, 20);
      note(i, 'asked');
      return true;
    };
    v.dispose = () => {
      if (MINE && MINE.v === v) mineDrop();   // (the card of your own first: its picture not fetched again by itself)
      unmake(); dropPic();
      v.gen++;
      if (card.parent) card.parent.remove(card);
      if (tip && tip.parent) tip.parent.remove(tip);
      pm.dispose(); tm.dispose(); ptex.dispose(); ttex.dispose();
      if (bm) { bm.dispose(); bkm.dispose(); btex.dispose(); bktex.dispose(); }
      if (tip) tip.userData.drop();
      if (armedV === v) armedV = null;
      if (PDR === v) PDR = null;
      const k = ALL.indexOf(v);
      if (k >= 0) ALL.splice(k, 1);
      pageOn();
      if (!ALL.length && OWN) { OWN.el.remove(); OWN = null; }
    };
    ALL.push(v);
    pageOn();
    return v;
  }
  // ---- the card of your own (V2)
  // what it shows: the viewer's id, the node, its pack's fingerprint, whether that pack is still the one drawn (ok), the
  // node's name (from the view as it is now while ok), its picture's state
  const ownOf = () => {
    const M = MINE;
    if (!M) return null;
    const v = M.v, ok = !!v.P && v.P.fp === M.fp && M.i < v.P.n;
    return { id: v.id, i: M.i, fp: M.fp, ok, name: ok ? v.name(M.i) : M.name, pic: M.pic ? M.pic.state : '' };
  };
  function mineSet(v, i) {
    if (MINE && MINE.v === v && MINE.i === i && MINE.fp === v.P.fp) return;
    mineDrop(true);
    MINE = { v, i, fp: v.P.fp, name: v.name(i), pic: null };
    MINE.pic = v.ownPic(i);
    ownDirty();
  }
  function mineDrop(quiet) {
    if (!MINE) return;
    const e = MINE.pic, mv = MINE.v;
    if (e && e.url) URL.revokeObjectURL(e.url);
    MINE = null;
    if (e && !e.from) mv.ownLeft(e);   // (a card's picture taken from it before it came: fetched by itself)
    if (!quiet) ownDirty();
  }
  function ownDirty() { mineRev++; ownHtml(); }
  // the headset menu's page (HOST.menuPage, shared.js): while a viewer that gives a card of your own is made
  function pageOn() {
    const want = ALL.some(x => x.ownOn) && typeof HOST !== 'undefined' && typeof HOST.menuPage === 'function';
    if (want && !PAGE) PAGE = HOST.menuPage({ id: 'netcard', label: 'Card', draw: ownDraw, sig: ownSig, press: ownPress });
    else if (!want && PAGE) { PAGE(); PAGE = null; }
  }
  const ownSig = () => mineRev + '|' + (MINE ? (MINE.v.usable() ? 1 : 0) + (MINE.pic ? MINE.pic.state : '') : '');
  // (its picture into a square of side S at x, y of a 2D context; else what stands for it)
  function ownPicDraw(g, x, y, S, px) {
    const e = MINE && MINE.pic;
    g.fillStyle = '#0b1322'; g.fillRect(x, y, S, S);
    if (e && e.img) { const iw = e.img.naturalWidth || S, ih = e.img.naturalHeight || S, k = Math.min(S / iw, S / ih); g.drawImage(e.img, x + (S - iw * k) / 2, y + (S - ih * k) / 2, iw * k, ih * k); return; }
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, e && e.state === 'loading' ? 'Loading...' : 'No picture', px, 600, '#8ea3bf', x + S / 2, y + S / 2, S - 12, 10);
    g.restore();
  }
  // the page in the headset's menu: its picture, its name, its id and links, three values; Show it (selected for everyone
  // here, as a press on it) and Forget it. K: the shell's kit (shared.js, menuPageDraw)
  function ownDraw(K) {
    const g = K.ctx, M = MINE;
    let y = K.y;
    g.font = K.font(21); g.fillStyle = K.muted;
    if (!M) { y += K.wrap('Point at a node of a network and press the trigger: its card stays here, on this headset only, whatever others pick next.', K.x, y, K.w, 30, 4); return y; }
    const O = ownOf(), v = M.v, S = 240, tx = K.x + S + 20, tw = K.w - S - 20;
    ownPicDraw(g, K.x, y, S, 26);
    g.font = K.font(28, 700); g.fillStyle = K.ink; g.fillText(K.fit(O.name, tw), tx, y);
    let ty = y + 42;
    g.font = K.font(21); g.fillStyle = K.muted;
    if (O.ok) {
      const P = v.P, deg = P.ro[M.i + 1] - P.ro[M.i];
      g.fillText(K.fit(`${P.id(M.i)} · ${deg} link${deg === 1 ? '' : 's'}`, tw), tx, ty); ty += 32;
      g.fillStyle = '#c9d6e8';
      for (const [k, val] of v.values(M.i)) { g.fillText(K.fit(`${k}: ${val}`, tw), tx, ty); ty += 30; }
    } else ty += K.wrap('The network changed since: this device has another version of its data.', tx, ty, tw, 28, 3);
    if (o_title(v)) { g.fillStyle = K.faint; g.fillText(K.fit(o_title(v), tw), tx, Math.max(ty + 4, y + S - 26)); }
    y += S + 20;
    K.button('show', K.x, y, K.bw, 64, 'Show it here', { dis: !(O.ok && v.usable()) });
    K.button('forget', K.x + K.bw + 16, y, K.bw, 64, 'Forget it');
    y += 80;
    g.font = K.font(20); g.fillStyle = K.faint;
    y += K.wrap('Your card: the node you picked last, on this headset only. Show it here selects it again, for everyone at the network.', K.x, y, K.w, 28, 3);
    return y;
  }
  const o_title = v => (v.title ? String(v.title() || '') : '');
  function ownPress(id) {
    const M = MINE, O = ownOf();
    if (!M) return;
    if (id === 'forget') { mineDrop(); return; }
    if (id === 'show' && O.ok && M.v.usable()) { M.v.select([M.i]); M.v.cardK = ''; }
  }
  // its panel on a page (no headset session): the lower left corner, its picture, name, id and values, Show it and a cross
  // (Forget it); written only as it changes (mineRev), hidden in a headset session (ownStep: one read a frame)
  function ownStep() { const xr = typeof HOST !== 'undefined' && !!HOST.session; if (xr !== ownXR) { ownXR = xr; ownHtml(); } }
  function ownHtml() {
    if (typeof document === 'undefined' || !document.body) return;
    const M = MINE, on = !!M && !ownXR && M.v.ownOn;
    if (!on) { if (OWN) OWN.el.style.display = 'none'; return; }
    if (!OWN) {
      const el = document.createElement('div');
      el.className = 'netv-own';
      el.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:20;display:flex;gap:10px;align-items:flex-start;width:300px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 10px;border-radius:10px;background:rgba(10,18,30,0.92);color:#e7eef8;font:13px/1.35 B612,"Segoe UI",Arial,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,0.45)';
      const cv = canvas(128, 128); cv.style.cssText = 'width:64px;height:64px;border-radius:6px;flex:none';
      const body = document.createElement('div'); body.style.cssText = 'min-width:0;flex:1';
      const line = (css) => { const d = document.createElement('div'); d.style.cssText = css; body.appendChild(d); return d; };
      const t = line('font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'), sub = line('color:#95a6bd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'), vals = line('color:#c9d6e8'), foot = line('margin-top:4px;color:#6c7d94;font-size:11px');
      foot.textContent = 'Your card: the node you picked last, on this device only.';
      const btn = (label, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title; b.style.cssText = 'font:inherit;font-size:12px;color:#e7eef8;background:rgba(149,166,189,0.16);border:1px solid rgba(149,166,189,0.4);border-radius:6px;padding:2px 8px;cursor:pointer;margin-top:4px;margin-right:6px'; b.addEventListener('click', ev => { ev.stopPropagation(); fn(); }); return b; };
      const show = btn('Show it here', 'Select it again, for everyone at the network', () => ownPress('show'));
      body.appendChild(show);
      const x = btn('✕', 'Forget it', () => ownPress('forget')); x.style.cssText += ';margin:0;flex:none';
      el.append(cv, body, x);
      document.body.appendChild(el);
      OWN = { el, cv, t, sub, vals, show, rev: -1 };
    }
    if (OWN.rev !== mineRev) {
      OWN.rev = mineRev;
      const O = ownOf(), v = M.v;
      OWN.t.textContent = O.name;
      if (O.ok) { const P = v.P, deg = P.ro[M.i + 1] - P.ro[M.i]; OWN.sub.textContent = `${P.id(M.i)} · ${deg} link${deg === 1 ? '' : 's'}` + (o_title(v) ? ' · ' + o_title(v) : ''); OWN.vals.textContent = v.values(M.i).map(([k, val]) => `${k}: ${val}`).join(' · '); }
      else { OWN.sub.textContent = 'The network changed since.'; OWN.vals.textContent = ''; }
      OWN.show.disabled = !O.ok;
      ownPicDraw(OWN.cv.getContext('2d'), 0, 0, 128, 18);
    }
    OWN.el.style.display = 'flex';
  }
  // the viewer of a hit's id (null: none now)
  const of = id => { for (const v of ALL) if (v.id === id) return v; return null; };
  // what a ray meets first of every viewer that may be used now (a viewer made earlier first at an equal distance)
  function hit(rc) {
    let best = null;
    for (const v of ALL) if (v.usable()) best = v.hit(rc, best);
    return best;
  }
  // a hand's ray: picked every DN_HOV ms at most a hand, its last pick kept between (c.dnH, c.dnT)
  function ray(rc, c) {
    if (!ALL.length) { c.dnH = null; return null; }
    const t = performance.now();
    if (c.dnT && t - c.dnT < DN_HOV) return c.dnH;
    c.dnT = t;
    return (c.dnH = hit(rc));
  }
  // a hand's trigger: picked again along the hand's ray as it is now (c.o, c.d), never the last pick's node (kept up to
  // DN_HOV ms for the tip), so a press just after the ray left a node or the card's link presses what the ray is on;
  // nothing there now, nothing pressed. One pick a press
  function pressHand(c) {
    _ray.set(c.o, c.d);
    const h = ALL.length ? hit(_ray) : null;
    c.dnH = h; c.dnT = performance.now();
    const v = h ? of(h.id) : null;
    return v ? v.press(h, c, false) : false;
  }
  // the page's pointer (its own pick, at most ten a second), against what else it meets: the hit when a network is nearer
  function pagePoint(rc, other) {
    const h = ALL.length ? hit(rc) : null;
    return h && (!other || h.dist <= other.dist) ? h : null;
  }
  // the trigger up on a card's link asked for: opened, inside the press (c.dnGo the viewer's id: one let go or made anew
  // since opens nothing)
  function release(c) {
    if (!c || c.dnGo == null) return;
    const v = of(c.dnGo);
    c.dnGo = null;
    if (v && v.usable() && v.armed >= performance.now()) v.open(c.dnGoI);
  }
  // (V2) a hand's grip on a shared card (anywhere on it: its band, picture or words): carried (c.dnC: the viewer's id and the
  // hand's offset), each frame carry(c, M) while held, letGo(c) as the grip comes up (or it may be moved no more, or the
  // card is gone: let go there)
  function grip(c, h, M) {
    const v = h && CARD_PARTS.includes(h.part) ? of(h.id) : null, off = v ? v.cardGrip(M) : null;
    if (!off) return false;
    c.dnC = { id: v.id, off };
    return true;
  }
  function carry(c, M) {
    const C = c && c.dnC;
    if (!C) return;
    const v = of(C.id);
    if (!v || !v.cardCan() || !v.card.visible) { letGo(c); return; }
    v.cardCarry(M, C.off);
  }
  function letGo(c) { const C = c && c.dnC; if (!C) return; c.dnC = null; const v = of(C.id); if (v) v.cardLetGo(); }
  // a page's press on a card's band (h: pagePoint's hit, rc: its ray): dragged until pageUp
  function pageGrab(h, rc) { const v = h && h.part === 'band' ? of(h.id) : null; if (!v || !v.cardPageGrab(h, rc)) return false; PDR = v; return true; }
  function pageDrag(rc) { if (PDR && PDR.cardCan()) PDR.cardPageDrag(rc); }
  function pageUp() { const v = PDR; PDR = null; if (v) v.cardLetGo(); }
  return { make, hit, of, ray, pressHand, pagePoint, release, grip, carry, letGo, pageGrab, pageDrag, pageUp, own: ownOf, ownEl: () => (OWN ? OWN.el : null),
    all: ALL, LABEL_H: DN_LABEL_H, LABEL_NEAR: DN_LABEL_NEAR, HOV: DN_HOV, ARM: DN_ARM };
})();
//#part netSet
// ============================================================== A NETWORK SET ==
// (V3, 9 December 2026; tools/engine/SPEC.md, "Network stories (V3)") a network as a story's set, on the shared viewer
// (NETV): SETS.net = K => netSet(K, NET, 'net'), and SETS.net.prep = () => netPrep(NET), which makes the network and loads
// it in the load's steps (both as functions: a set's file is pasted before engine/e2_scene.js states NET). NET, the story's
// options (engine/e2_scene.js): { gen (netGen's options: the network made from a seed, the same on every device), scale
// (its longest side in the set's units: 2), look ('discs': its nodes as spheres up to DRAW.netBalls nodes, NETV's balls;
// 'glow'), links (at most so many drawn: DRAW.links), size, color, label (the columns its sizes, colours and names follow:
// NETVS's view), balls (NETV's: true, spheres up to DRAW.netBallsMax nodes; false, never), card (true: the node card beside
// the network while a node is selected, in the story and in explore mode, where the Network tab's switch may turn it off;
// an object: the same, with V2's shared place, NETV's o.card { shared, move(pose), can() }, the story keeping the place and
// giving it back with N.v.card.shared(pose); unsaid: no card at all), own (true: the card of your own, the headset menu's
// Card page and the page's panel; unsaid: none), gate (NETV's o.gate: { grab(), view() }; unsaid: neither), title (the
// card of your own's network name), anchors ({ <name>: a node's number }: label and sound anchors on nodes) }. The set (k its key):
// params <k>_la and <k>_lb (two layouts by number: step params), <k>_mix (0: la alone ... 1: lb alone, a blend between,
// NETD's layoutAt: ramp it and seeking finds the same picture), <k>_node, <k>_bright, <k>_links, <k>_linkw, <k>_names (the
// look: node size and brightness, link brightness, link width in pixels, name size; 1 each, as the view's nodeK, nodeB,
// linkB, linkW and nameK), <k>_sel (a node selected by the story, -1 none: a step param), <k>_view (1: explore mode's view,
// the Network tab's fields (@netview-pane): its look, layout (glided to), links, sizes, colours and names, and X's
// selection; explore(c) gives it); update(S, t) depends only on these and the time. Anchors: centre, hub (the node with
// the most links) and NET.anchors' names, each where its node is drawn now. cam: default and close. netv: the pane's hold
// on it ({ N, v(), hit(rc), hover(i), press(h), stats() }). The viewer's state is N.v (NETV's v), its log of presses N.log
// (the last 20: tests). Fades with the set: NETD's fade (the balls dithered, the points and labels hidden below a half).
// The viewer is read where it is used (vOf): a load's buildSet runs the prep until done before it makes the set, but a set
// made sooner (a harness of its own) takes the viewer, and its frame, once netPrep has made it, and netPrep then leaves the
// set's view and selection in place (N.held)
function netSet(K, N, name) {
  const { THREE } = K, k = name || 'net', set = K.newSet(k);
  N.key = k; N.held = true;
  let v = null;
  const vOf = () => { if (!v && N.v) { v = N.v; if (N.root && N.root.parent !== set.group) set.group.add(N.root); } return v; };
  vOf();
  const LKN = NETVS.LK;
  // (the view NETV draws: the story's own (NET) or explore mode's fields, with the look from the params; a new object only
  // when one of them changed: NETV compares it by reference, and a ramp of the look changes it at a hundredth's steps)
  // (IN the inputs of the view made last, IA the ones now: one array each, filled every frame)
  const IN = new Array(7).fill(undefined), IA = new Array(7), r2 = x => Math.round(x * 100) / 100;
  const lk = (S, p, f) => r2(clamp(S[k + p] === undefined ? 1 : S[k + p], LKN[f].lo, LKN[f].hi));
  let VW = null, ex = false;
  function viewOf(S, e) {
    const Xv = e && typeof netViewX === 'function' ? netViewX(k) : null;
    IA[0] = e; IA[1] = Xv; IA[2] = lk(S, '_node', 'nodeK'); IA[3] = lk(S, '_bright', 'nodeB'); IA[4] = lk(S, '_links', 'linkB'); IA[5] = lk(S, '_linkw', 'linkW'); IA[6] = lk(S, '_names', 'nameK');
    let same = !!VW;
    for (let j = 0; j < IA.length && same; j++) same = IN[j] === IA[j];
    if (same) return VW;
    for (let j = 0; j < IA.length; j++) IN[j] = IA[j];
    const r = netView0(N);
    if (Xv) for (const f in Xv) if (Xv[f] !== undefined) r[f] = Xv[f];
    r.nodeK = IA[2]; r.nodeB = IA[3]; r.linkB = IA[4]; r.linkW = IA[5]; r.nameK = IA[6];
    return (VW = r);
  }
  N.view = () => VW || (VW = netView0(N));
  // (the selection NETV shows: the story's <k>_sel, or explore mode's X; one object while it stays the same)
  let W = null, wKey;
  N.selGet = () => {
    if (!vOf() || !v.P) return null;
    const key = ex ? (typeof netSelX === 'function' ? netSelX(k) : null) : N.selS;
    if (key !== wKey || !W) { wKey = key; W = { fp: v.P.fp, n: Array.isArray(key) ? key.slice(0, NETVS.SEL) : Number.isInteger(key) && key >= 0 ? [key] : [], at: 0 }; }
    return W;
  };
  N.selSet = W2 => { if (ex && typeof netSelSetX === 'function') netSelSetX(k, W2.n); };
  N.cardOn = () => (ex && typeof netCardX === 'function' ? netCardX(k) : !!N.card);
  N.usable = () => typeof APP !== 'undefined' && APP.mode === 'explore' && set.group.visible;
  // (the eye NETD measures the nodes near it by: the page's camera, or the headset's head with an eye's projection; N.cam,
  // netPrep's, made with the viewer)
  const ONE = new THREE.Vector3(1, 1, 1);
  const eye = () => {
    const cam = N.cam;
    if (typeof XR !== 'undefined' && XR.on && GL.renderer.xr.isPresenting) { cam.matrixWorld.compose(XR.head, XR.headQ, ONE); cam.projectionMatrix.elements[5] = netEyeP11(); }
    else { GL.camera.updateMatrixWorld(); cam.matrixWorld.copy(GL.camera.matrixWorld); cam.projectionMatrix.copy(GL.camera.projectionMatrix); }
    return cam;
  };
  // (the fade: NETD's, with the set's)
  const sa = set.setAlpha;
  set.setAlpha = a => { sa(a); if (vOf() && v.net) v.net.fade(a); };
  // (an anchor on a node: where it is drawn now, one array an anchor, read at once by its callers (anchorOf); the hub read
  // each time, so it holds once netPrepRead has found it; the centre until then)
  const _a = new THREE.Vector3();
  const at = gi => { const o = [0, 0, 0]; return () => {
    const i = gi();
    if (!vOf() || !v.net || !(i >= 0)) { o[0] = o[1] = o[2] = 0; return o; }
    v.nodeAt(i, _a); set.group.updateWorldMatrix(true, false); set.group.worldToLocal(_a); o[0] = _a.x; o[1] = _a.y; o[2] = _a.z; return o;
  }; };
  const anchors = { centre: [0, 0, 0], hub: at(() => N.hub) };
  for (const [n, i] of Object.entries(N.anchors || {})) anchors[n] = at(() => i);
  const p = {};
  p[k + '_a'] = 0; p[k + '_la'] = 0; p[k + '_lb'] = 0; p[k + '_mix'] = 0; p[k + '_sel'] = -1; p[k + '_view'] = 0;
  for (const s of ['_node', '_bright', '_links', '_linkw', '_names']) p[k + s] = 1;
  return Object.assign(set, {
    params: p,
    update(S, t) {
      if (!vOf()) return;
      ex = S[k + '_view'] > 0.5;
      // the layouts: the story's blend (seekable), or explore mode's view (its layout glided to)
      if (ex) v.blend(null);
      else v.blend(Math.round(S[k + '_la']) || 0, Math.round(S[k + '_lb']) || 0, clamp(S[k + '_mix'] || 0, 0, 1));
      N.selS = Math.round(S[k + '_sel']);
      viewOf(S, ex);
      v.load();   // (a stage while it loads; once ready, a changed view applied)
      v.step(performance.now(), eye(), set.group.visible, true, ex ? N.hv : -1);
    },
    // (V5: also while a selection's neighbours' links are still being chosen, a step a drawn frame: a paused page at rest
    // draws on until they are, pageBusy)
    idle() { if (vOf() && v.state !== 'ready' && v.state !== 'failed' && v.state !== 'wait') { v.load(); return true; } return !!(v && v.net && set.group.visible && v.net.selMore()); },
    anchors, labels: [],
    keepClear: true,   // (drawn where its geometry is: a headset keeps it clear of your head)
    cam: { default: [20, 12, 3.4, 0, 0, 0], close: [30, 8, 2.2, 0, 0, 0] },
    explore() { return { [k + '_view']: 1 }; },
    netv: {
      N, v: vOf,
      hit: rc => (vOf() && v.net && N.usable() ? v.hit(rc) : null),
      hover: i => { N.hv = i; },
      press: h => (vOf() && h ? v.press(h, null, false) : false),
      stats: () => (vOf() && v.net ? v.net.stats() : null),
    },
  });
}
//#part netView0
// (V3) a network set's own view, from its options (NET): its look, links, and the columns its sizes, colours and names follow
function netView0(N) {
  const r = { look: N.look || 'discs' };
  if (N.links !== undefined) r.links = N.links;
  for (const f of ['size', 'color', 'label']) if (N[f]) r[f] = N[f];
  return r;
}
//#part netEyeP11
// (V3) a headset eye's projection, its vertical scale: the first eye camera the shell has locked (HOST.xrEyes: only its
// matrix read, never a pose asked of it; kept while the shell's set holds it, as the studio's dnEyeP11), else a Quest 3's
// (0.835)
const NET_EYE = { c: null };
function netEyeP11() {
  let c = NET_EYE.c;
  const E = typeof HOST !== 'undefined' ? HOST.xrEyes : null;
  if (c && !(E && E.has(c))) c = NET_EYE.c = null;
  if (!c && E && E.size) for (const x of E) if (x && !x.isArrayCamera && x.projectionMatrix) { c = NET_EYE.c = x; break; }
  const p = c ? Math.abs(c.projectionMatrix.elements[5]) : 0;
  return p > 0.2 && p < 20 ? p : 0.835;
}
//#part netPrep
// (V3) a step of a network set's making, in the load's steps (SETS.net.prep = () => netPrep(NET)): the network made
// (netGen's job, its force layout a few ms a step), packed (NETK.pack), its viewer made (NETV, into a frame of its own that
// netSet puts in its group), and loaded one stage a step (the pack's fingerprint checked, read, its hints, NETD made, made
// ready ahead); true once ready (or failed: said in the console, and the set shows nothing). A pack read: N.pack, its
// nodes' links N.deg, its hub N.hub
function netPrep(N) {
  try {
    if (!N.job) N.job = netGen.job(N.gen || {});
    if (!N.packed) {
      // (a step each: the force layout's rounds, 6 ms at a time; the texts; read as tables; packed)
      if (!N.job.step(6)) return false;
      if (!N.tables) { N.tables = NETK.tables(N.job.out); return false; }
      N.bytes = NETK.pack(N.tables, { pics: false });
      N.packed = true; N.tables = null;
      return false;
    }
    if (!N.v) {
      N.root = new THREE.Group(); N.holder = new THREE.Group(); N.root.add(N.holder);
      N.holder.scale.setScalar(N.scale || 2);
      N.cam = new THREE.PerspectiveCamera(); N.cam.matrixAutoUpdate = false;
      N.log = []; N.hv = -1; N.selS = -1;
      const u = N.bytes, noop = () => {};
      N.v = NETV.make({ id: 'net:' + (N.key || 'net'), name: 'net', renderer: GL.renderer, col: N.col || '#46d9ff', balls: N.balls,
        view: () => N.view(), scale: () => N.scale || 2, now: () => performance.now(),
        sel: { get: () => N.selGet(), set: W => N.selSet(W) },
        src: { page: () => Promise.reject(new Error('no pictures')), get: () => Promise.reject(new Error('no files')), bundle: () => '', image: () => null },
        frame: { mid: N.holder, parent: N.root, holder: N.holder, touch: noop, chk: noop },
        usable: () => !!N.usable && N.usable(),
        fx: { act: (n, p) => { if (typeof sfxAct === 'function') sfxAct(n, N.key || 'net', null); } },
        note: (i, what) => { N.log.push([i, what]); if (N.log.length > 20) N.log.shift(); },
        changed: () => { if (typeof APP !== 'undefined' && APP.mode === 'explore' && typeof renderAll === 'function') renderAll(); },
        // (the card only where the story asks for it, NET.card, and V2's shared place, the card of your own and the gates
        // passed on as the story gives them: none unsaid)
        card: N.card ? Object.assign({}, typeof N.card === 'object' ? N.card : {}, { hide: () => !(N.cardOn && N.cardOn()) }) : { hide: true },
        own: N.own === true, gate: N.gate && typeof N.gate === 'object' ? N.gate : undefined, title: typeof N.title === 'function' ? N.title : undefined });
      // (until netSet: its own view, nothing selected; the story's params then. A set made already (N.held) keeps its own)
      if (!N.held) { const V0 = netView0(N); N.view = () => V0; N.selGet = () => null; N.selSet = noop; }
      N.v.take(u.buffer.byteLength === u.length ? u.buffer : u.slice().buffer);
      N.bytes = null;
      return false;
    }
    const v = N.v;
    if (v.state === 'failed') { console.warn('network: ' + v.why); return true; }
    if (v.state !== 'ready') { v.load(); if (v.state === 'make' || v.state === 'marks' || v.state === 'prep' || v.state === 'ready') netPrepRead(N); return v.state === 'ready'; }
    return true;
  } catch (e) { console.warn('network: not made', e); return true; }
}
//#part netPrepRead
// (V3) once the pack is read: each node's links (N.deg) and the node with the most (N.hub), for the anchors and the words
function netPrepRead(N) {
  const P = N.v.P;
  if (!P || N.deg) return;
  const d = N.deg = new Uint32Array(P.n);
  for (let e = 0; e < 2 * P.m; e++) d[P.e[e]]++;
  let h = 0;
  for (let i = 1; i < P.n; i++) if (d[i] > d[h]) h = i;
  N.hub = h;
}
//#part GLOBE_LAND
// ================================================================= GLOBE ==
// The globe parts (tools/engine/SPEC.md, "The globe parts"; tools/packages/AUTHORING.md, "A globe story"): the Earth a
// story about places takes, its land, lakes, grid and glow (here), its camera ([lat, lon, height, tilt, heading]: globePose,
// applyCamera~2 and e3_story's @globecam), its labels on points (labelFade) and a headset's limits (e5_xr's globeXR).
// The land and the lakes: Natural Earth's coastlines (public domain) as rings of points packed as base64 (globeRings reads
// them); never edited by hand (the airports story's LAND_B64 and LAKES_B64 until 7 December 2026)
const GLOBE_LAND = "aQUAABIAAwAEAAMA5AEKABIAJgAhAAsACQAPAAoAFAATABIAEQAUAA8ADQAPAAkAGAALABwADwAdAAkADQAXAA8AHQAMAA0AHQANAAsACAAJAAcABwAWAA8AEQANABoACQAMAA8AFQALABUAEAAQAAoAKAAPABAABwAZABQAEAARABYABwAJAB4AEwAKAA0AEAAIACwAEgAMACQACgAVABEAFQAJABcAEgAfAA0AKAAVADoAFwAhACMALgAKABEAZgCBAEwAVQDEAHIAOgBfAKcARgA5AEIAOgCPABoAPAAPABkAHgBbAAMABgADAAwADwAoABwATgBJAEkALgB6ABgAFQAZABIALgA0ABoAuQBoAHUAhAAEAAQABAADAAQABAAEAAQAAwAEAAMABAADAAMABAAEAAQABAAEAAYABAAEAAQABAADAAQAAwADAAMABAAEAAMABAADAAMABAADAAQAAwAEAAQAAwADAAQABQAEAAQABAADAAMABAAEAAMABAAEAAMABAAEAAQABAADAAMAAwADAAQABAAFAAkABAAOAAYABAAHAAYABAAEAAQABAAEAAUABwAEAAQAAwAIAAQABQAFAAQAAwAEAAYACAAFAAYABAAGAAQABQAFAAcABAAFAAQAAwAEAAYABAAFAAgABQAFAAYACAAKAAUABgANAAUABAAEAAUABAAIAAMACAAEAAUABAAJAAMACAAEAAgAAwAEAAUACgADAAUABAAFAAUABgAIAAQACwAFAAMABQAGAAQACQAGAAUABAAEAAMABAAEAAYABAAGAAUABwAHAAYABAAEAAcABgAJABgACAAEAAMABwAEAAUABAAJAAQADAALAAMABAADAAUAAwADAAUABAAEAAcABAAMAAQAAwAKAAQACQAJAAMACAAEAAQABAAEAAYABgAHAAQABAADABUACQALAAMABwAFAAgABQAKAAQAEgAIAAQAAwADAAcABAADAAMAAwAEAAQABQAKAAMABAADAAoABQADAAMACAAEAAQABQADAAQABgAEAAQABAADAAQAAwAEAAYAAwADAAYABQAEAAQABwAFAAcABAAJAAQABAAEAAcABgALAAoABAAFAAUABAALAAMABwAFAAQABAAGAAQAAwAEAAMABAAEAA4AAwADAAcACAAEAAQABAAEAAMAAwAEAAQABAAEAAcAAwAMAAMAAwADAAgACgAEAAMAAwAEAAUAAwAEAAMABgAGAAgABAAPAAQAAwAEAAQACgAFAAMAAwAEAAQABAAEAAcABAAFAAgABAAIAAUABAAHAAYABAAEAAQABQAEAAQABAAEAAMACgAHAAMABQADAAMABAADAAMABAAEAAQAAwAKAAQAAwAEAAMABQAFAAYABQAHAAUABQAEAAYABwAEAAMACgAFAAUABAAEAAMABwAHAAQABAAQAAQABwAEAAMABAAEAA0ACAAMAAkABAAFAAQAAwAFAA8ACwAFAAYABQAEAAoAAwAPAAMABAAIAAMAAwAEAAQABAADAAMACgAGAAQABQADAAoABAAGAAYABAAHAAgACAAEAAUABAADAAQABAAFAAQAAwAIAAQABAADAAkAAwAEAAcABAAEAAUABQAEAAMABAAEAAQACAADAAQACAAHAAUACwADAAMABAAJAAUABAAEAAUACAAGAAMABgAEAAQABAAEAAwABQAEAAQABQAEAAQABgADAAwACwAEAAgABAAEAAQADAAEAAgACAAEAAQABgAFAAQABAADAAQACQAFAAQABQAFAAYABQAFAAQAAwADAAQABAADAAgABAAEAAYABQAIAAgAAwAIAAQACQAEAAQAAwAEAAYADQAEAAgABAAEAAkABQAFAAQADAAEAAUABAAFAAQABAAGAAQABAAIAAMAAwAEAAMABAAHAAQABAAEAAQABQADAAUABAAEAAQABgADAAcABQAFAAYABAAEAAMABAAEAAQAAwADAAQAAwAFAAMAAwAEAAUABAAEAAQABAAEAAQAAwAFAAMABQAEAAMABAAEAAMABQAEAAMAAwAUAAMABQADAAQAAwADAAQABAAEAAQAAwAFAAMABAAEAAQAAwADAAUAAwAEAAQABAADAAgABAADAAUADgAFAAkAAwAJAAYABAAEAAUABgAEAAcABwADAAMABwAFAAQABAAGAAQABAAEAAQABAALABEABAADAAQACgAEAAQACAAEAAYABgADAAQABAAFAAkABQADAAMABAAFAAQABAADAAUAAwADAAQAAwAEAAQAAwAEAAQAAwAHAA8AAwADAAUABAAIAAUABAAEAAMABgAEAAcABwAIAAQABwADAAMABQAEAAQABAADAAQABQAEAAUABQAEAAQABQAFAAMABgAFAAQABAAFAAgABwAEAAMABAAFAAMABwAGAAQABAAEAAQABQAEAAMABQAFAAMABAAHAAYABwAFAA4ABAAEAAYAAwAEAAcABAAEAAQABwAFAAQADwAEAA4ABAAEAAQABAAEAAQADAAFAAUACAAFAAoABAAEAAYAAwAEAAQABAAFAAMABwAEAAQABAAEAAQAAwAFAAQABQAEAAUABAAEAAQABgAEAAMABAADAAMABAADAAcAAwAJAAUABAAEAAcABAAEAAQABgAFAAUABAAFAAMABAAEAAQABgAEAAMACwAEAAMABAAEAAUABQAEAAUABAAFAAMAAwADAAMAAwAEAAMABQAEAAMAAwAFAAQABAADAAMABAADAAMAAwAEAAMACwADAAQABAAKAAQABAAHAAcACgAEAAcABQADAAQADwADAAMACAADAAQACAADAAMAAwADAAMABAAEAAQABQAJAAkAAwAEAAMABQAGAAMABAAEAAMABQAFAAQABgAEAAYABAAEAAQABAAEAAQABAADAAQABAAEAAMABAAEAAMAAwAGAAQABQAEAAkADQAFAAYABAAHAAUABAAEAAQABAAGAAUABQAFAAQABAAEAAQABgAIAAMAAwAEAAMABAAEAAMABAAFAAQABgAFAAgABQAGAAYABQAFAAQADwAFAAMABAAEAAQAAwAHAAQABAADAAUABQAFAAMAAwADAAMABAAEAAQABAADAAQABAADAAMABAAEAAMABAAFAAQAAwAMAAQAAwADAAQAAwAEAAQABAADAAMABAADAOABCAHlDQYABgAFAAsACQAJAAkACgAJAA8ADgAHAAsARAAtAA4AFQA4AC4AaQBoABYADwAyAGEAHwAeAIcAKgADAAQABAAEABIAAwAEAAQABAAEAAMAAwAGAAQABQAEAAQABAAHAAMABQAFAAYABAAGAAUABgAFAAsABwADAAQACAAGAAUABQANAAcABwADABAABAAIAAQABgAGAAUABAAHAAUABQAHAIcABAADAAQABAAFAAQACAAFAAUACQAGAAYABQAGAAQABAADAAQABAAFAAYABAAEAAUABQAGAAMABAAEAAQABAAEAAQABQAEAAQABAAEAAcABgAFAAcABwAJAAQADgAPABoADAAFAAUABAAGAAUACQAFAAgABwAFAAoABgC/AgMAAwADAAMAAwADAAQABAADAAMABAAEAAQABQADAAMAAwADAAMAAwAEAAMABAADAAQAAwADANUECAAJEYYABAADAAMABAADAAQAAwADAAMABAADAAQABAAoI9j86v/o/wAA+/8TAAsA///1/+f//f/7/wQA+v8AAPb/9//6/wEA9//7//v/CQD7/wEABAAIAAsA//8IAAgAFAAFAAoABwCgIqn8+//9/wUABgDhGCgA/P/+/wAABAADAAAAHvDSBP3//v/+/wYA9xuq/f3/7/8HAPv/BwD0/wkA2P/+//H/CwDi/woA+v8MAAgADgADAAgA8/8gAOr/AADl/wkA4//+/+//EQDo/wgA/v////j/CwDk//z/4P8JAPX/BgD9//7/8v8EAPn/EAD2/w8A/P8HAPn/DgABABAA7P8fAPH/DAD9/wgA+f8GAPb/+P8BAP7/+v8aAOX/BgDu/wcA+/8DAOr/CQDr/wYAAwAIAPf//v8NAAQABwAaAOz/AQAJAAMAAQAHAPX/BADU/xAA8P8RAPT/EQD7/w4A6P8RAPb/CgDs/w0A9P8AAPT/BQD2/wcA/P/8/+//BADe//7/9f8XAMz/AgDq////9//z/+r//f/i//T/3/8AAO//+//l//j/7//1//P//P/s//P/9P/8/wAAAQD8/+//+f/v/+r//v/3//n//f///+//+P/8/wYA///y//L//P/2//z/5v/7////AAD5//n//v/u/+H/9P/O/wEA6//+//P/+f////D/9P/D//3/7f/7/+j/8v/l/+r/4P/9/wYA9/8GAAMAAQD1//z//P/0/w4A+/8BAPr//f/5/wwA9v8AAPb/BgAHAAcA/f8IAPf/AAD7//n/9P/6//T/CAAKAAAACgAMAPX/CgDn//T/DQD9/+T/8//y//T/8v/6//D/BADa/xIA8v////P/BgD2/wAA+v/7//f/AQDs/w4A7P8DAPX/BgD3/w0A6v8UAP7/CQAGABQA+f8OAPP/EgDn/xYABQD//wYABAAFAPv/AgAKAP7/AgD8/wIA8P/2/+7/+//v/wEACwAPAAYADwD+/w0A7P8eAPj/8f/+//P/9//r/9f/+/8HABAAEwAAAAUAEAAAABYACAAPAA4ADgD8/xMABwAFAPz/EAD5/woAAQD0/+7/7f/2/+v/2P/s/+X/4P8DAPD/+P8GAPj//P/w/w8A9v8DAAUABQAIAPr/AwABAPX/HwDv/xEA+P8SAPr/AwDx/wIA9v8VAAYAAAABAAoA4/8RAOr/AQDp/wsA5f/+/+f/DwDj/woA7v/7/9//AQDF//r/1P/u/9v/9v+6//7/xv/j/+b/+f/t/+P/7v/w//n/AQD4//z/+f8EAPL/AADh//v/+/8GAN//AwDP//n/5P////X/+v/3//P/9f/7/+/////a/+f/8v/8//L//v/L/wYA5f8JAOv/EwDy/wYA+P/+//r/BAAAACUACQD6/wkAAAAIAAUACAARAP3/GwAEAAUAAQAIAP//IwDh/zkA+v8aAAAAHgD7/w8A9P8NAPz/EQDt/xcA+f8lANb/OgAHAP3/AgAIAAsA6P8IAP7/BQAFAAEACADy/wwA9/8TAAMABgANAPT/AADy/wIA/v8FAAcABwDx/wUA/P8GAAYAAAAVAOX/LADz/xsAAwAdAA4AFgACABkA+v8OABEAJgAFAAMA///u/wMA+f////j/DAAHABAAGgAmABAAHAAXACIAEwAWAAEADQD8/ygAEQAcAAYAEQANABgA/v8rAAoAHAAMABEADgAZACoAGQASAAEABAD6/wQA+/8VAAEACwAFAAkAFwASAAoAEQADAAAACADr/xUA3/8CABgADAD8/wIACgDt/xUABgAEAP//CgAGAAEABwD3/wkABgANAPr/GAD//+3/BQABAAgACAABAAMADAAAAAQA+f/3//r/CwADAA0ABgAAAAcABwAAAAQAEAD3/wIAAQABAAcA9/////3/CAAJAAQAAQAEABAA+v8BAAUA+f8EAP3/CwAFAAcADwAFAAIACwAEAP7//v/1/wQABAAEAP//BAD4/wYABgAFABMA/f8HAAYA//8EAPj/BwAHAAgA+f8LAAoAAAAJAAYAAgAcAPH/JQDc//r/8P////T/BQAFAAUA/P/8/w0ACwALAAkAAgAYAPv/BQD7/wMA9/8CAA4ACgD9/wkA9v8AAA4ACgACAPT/CQAFAAQA+/8AAPX/CAAEAAkADAAMAAcAFAAPAAcABgAHAPr/CAABAAkACAAEAAQACgALAAIAAAAKAAYAAQAGAPn/AQAKAAcAAQAAAAYACgACAAQABgACAPj/BQD9/xYAAgAJAP7/CgAFAAgA+v8FAAgACgABAPz/BAACABQA9v8HAO//AADw/woABwAGAAoA+f8FAAYABAD//xEA8v8JAAUABQAAAAsA8f8SAPr/EgD//xoA9f8QAAQADgD1/woA//8jABQA/P/5/wIA/v/3//b/AgD+/woABAADAP7/BAD1/wkA//8DAAcA/v8IAAgACQAFAAAAAwD3/wYA/P8JAP//AgD7/+z/6v8DAPX/+f/1//j/BADt//j/AwDm////+v/8//X/6P/i/wMA+P8lAOj/BQD3/w4A+v8GAAEAAAD4/wQA/f8LAAEAIwDu/wsA9P8QAPT/JgD3/wwA6/8oAO3/GAAEABAACgAGABQADQATAAoAHQACABcACAAbAPv/HQAEABAA+v8SAAgAGwD//xAACAAIAAcA//8AAAMA/f8IAPf/BAAAAAcACgATAAQA/P8KADgACAADAAcACQAHAP7//v/5/wsA9P8FAN3/BQD7/80invwVAO//AwDr/93/9//g/wkA/f8LAAgABgD//wUABQAFABAACAAKIA/8DgD6/wYAAQAbAOz/CwD8/xcA5/9AANb/AwD4/////f/2//3/8P8GAPL/CQD8/wYA2f8TAOz/DwDl/xsA9f8NAAAABwDzGCoABwAAAAQACgAKAAYAAAAIAAMABAAXAAkAAQDo/+z/9f/+//n/EgD2/wQA9/8KAPn/6f8JAOn/BAD7//f/BQDl/w4A5/8IAPj/+f8BAP7/BQD2/wQA+P8OAPf/CQAAABoA+f8KAP//BwADAAsA9/8PAAsAIwANAA8ABwADAPj/7v8HAPn/AADu//n/9//1//n////8/4MNafYVAAYAAgD5//b/AAD+//3/BwD8/wwAAQAbAAkACAD//wQA+v/3//T/9f8FAPT/AAD4//v/BQD7/wYA/v8JAAQABwD8//f/+v/Q/wkA+P/3//f/AAD//wUABAAIAPz/CgAEAAQA+v8FAAQACwAIAAkABAD//wMA9//7//j/AQD9/2EMww/V/wYAHgAHADEAAgALAAkADQABAB4A/f8KAPz/AAD7/wMA///T//f/UgumD+H/AgD4/wwA+P8DAEkAAAAnAPr/1f////r///////v/CPvaDQIA/P/9//3/BgD8//3//v/m//z/8f/6/+3/BQC4//z/BQAHAAsABQABAAkABAABADIA/v8oAAgANB8w/gsA+P8TAAEADQD4/woA8v/3//3/8P8FAOb/AwD3/w4AAAAIAAsXvAHa/+b/BgASABsAGgAMAAUALQAzAAoABgAFAAoA/f8IAAIABwAKABIAAwD///7/7v8IAOn/8P/3//j/8//r//n/AAD4/+//5//x//j/1RdTAh4A7/8LAAIABQD8//7//P8NAAUA/v/z//v/+P/1//r//v/3//T/+v/w//z/9P/3/wAAFgAFAAsAAgAbAP7/BAD4/wQAAQADAA0YxQH5/wAA+f8NAPH/CAD5/wsA//8GAAQABwAMAAIABwAEAP7/FQAHAAoAAQAJAA4ABgANAPz/AgD5/+z/0v////P/CQDw/0kYQQIPAPT/CQAFAAUA//8FAPj/AADq/wcA+f8FAO//+v///wAA+//4/wkAAgDw//T/BgD+/w4AAgARAPr/CQD1//7/dhhyAgQA9v8LAPr//P/0/wIA7v8FAPL////8/wYA/P8CAPr/+v8FAO3/AAD2/woA+v8LAAQACgD6/wEA9v8MAPT/BwD5/xQADQD+/x4AAwCEF6QCHQD+/wcA+/8EAAMAEADx//7/9v8DAPH/+f/v//j//P/6/wIA9v8NAPP/IAD4/wUA/v8HAPr/AQB2HrL+/v/6////AgD3//v/7f8HAPn/CgAAAAsA9/8FAPP/DQD+/xkAEwD3/xIA5v8SAPT/6R0m//T/6P/4/woA/P8ZAO3/HADs/wkA1/8dAPD/BAAEAAEAAAAHABQA8f8NAP3/EAD0/wwA/P8xANb/Gxtt/uj/7//g/wEACQAWAAwAEwALAAYAFwACAAoA9/8BAPr/Shl1/xkA9v8UAAAACQD4/wYA8/8FAP//BAD4//3/8v/Z/xMA9/8IAPD/AAAAAPr//f///+f/BwAAAAQA+/8AAPX/9v/6/wAA7f8OAPT/7////w4AEAASACgAAgAJAPr/xxhm/wgA/P8KAPT/AAD0/+X/9//p/wsA+P8JAP7/DAADAAQABwD+/xEABAD+F1T+7v/4/+3////q//j//P8EAPj/AAD7//v/8v///+j/BwDq/wEA9f/8//v/CAAEAA4ABAD//xQACQANAAEAKQDv/xoABgASAPj/BgABAAYACAAPAAcAAwAEAPj/AgAEAAQABAAAAAQA9f/3//j/bRcv/g4A9v8EAPn/BwAAAAYA/P8LAPT/AQD5/+7/9v/3/wMA3/8XAOb/BAD6/wkABAAEAA0ABAAZAP//GBdg/gUA/v8IAAQABgAAAAUA+f8BAAQACQACAAoA7v/6//z/+/8CAPj//v8FAPv/7v////z/AgD//wcA9v/4/8j/8//y/wUAAwAXABAACQAUAP3/DADx/wgAAAAMAAMAAgADAOv/DQD9/woACAADAAoA/v/MFl/+9v/o/wMA/f/v//7/7f8HAAAAAgALAAAA//8PABEADACMFmj+DQD0/+7/9f/2//X//v8BAAIABgD8/wYA9f8IAPX/AgD4/wsAAgACABYA/f8LAAYAsBS1/wwA7v8CAPD/CADy/xcA+v/6//z//P/0/wIA9//f/w0A+/8JAAIABwD4/xAA9f8FAPX//v/2/wQAAwAGAAkABQAAAAgABAAEAAYAAwAGAPX/AwAEAP7/BgBcBHELIAABABIA+f/2////7f/2/+7////1//P/+P//////AwAKAAgA8f8FAP//AgAGAAQA+v8GABQAAAA4BFoPFgD//w0A7v8iAAIAGAD6//H//f/+//z/HAD6/xwAAQAhAPn/2f/7/+3/9v/g//z/8f/7/+3/AgADAAIA/v8DAA8ABgD9/wEAqP/7//7/BQAQAAMABwAIABAABwDh/wcA8/8KAPP/AwACAAUA7/8DAAgMzQ8fAPv/+f/3/+z//v/h//j/2f8EAOD//f/x/wMA/f8EAAUABwARAAYAJgD+/0QJyw8yAP3/DAD8/wAA/P/g/wEA7/8FAOz/+P/h//7/+P/8/+3//v/3/wYA8P///9v/BADSCc4PGgAAAC0A9P/b//n/yP/+//v///8DAP3/9f/+/97////1//3/DgD+/wMA/f/+//7/7P8CAPb/+//1/wIA6//9//v/AgARAAUA7/8BAOD//f/u/wYAPwALABkAAgALAP3/FwABAAUAAgD+/wgABQAFANEJgw0BAPv//f/+//r/BADo//P/3f/6//P/AAD1/wMA+P8MAAIACwAFAAQAGwAIAA0AAQDPC6kN///1/9z////5/wIA/P8GAOX/AgDy/wgA9v8KABAACQAMAAEAHgDz//0NSw6x//n/+v8CAAUABwD//wcAEQAGACIAAQAfAPL/GhKQD+b/AADZ/wgA8/8DAP7/BAARAAMAJgAAAFEA+f/2//z/JRaIDvr/+v/o//f/3v8DAOL/CgATAAAACgAJAIsbdA7h//z/9f8EAPz/CQAKAAQAIAAAAAgA+/+pBPEGDwADAAIA/f/7//7/CAD+/wEA/P8EAP//EgADACYA+v8NAAIAAwD1/xIABQAIAAUA/P/y//z///+8//z/+/8HAPT/BADV/wUA/v8OAAYA//8DAAcAkwScBwUA+f8eAPf/CADr/w4A/P8BAPr//P/9//n/AwD5/wUA9/8NAO3/AwD+/wYA7v8MAO3/BAATAAgAwAb3BuH/7v/+//v/CAD1/+7////y//b/7v/8//3/+v/5/wUA6/8DAPr/DAD//wYABQD+/w0ABwALAAAAAwALACEA/v+6A0wL8//5////9f8FAPz/6//0//n/9//2//3/BwAIAPf/CgACAA4AFAAOAA0AAAAFAAQAcgLsCgEA8//1//z/+//6/wgA/P8CAPv/7//7////7v/2//7/+v8HAPz/DQDt/wEA+/8GAAAABwD9/wcA+f8GABEAAgAIAAkABwABAAQA/f8AAPf/BgD//wYACgD8/wMAEgAIABIA/f8UAtwKCQDy//7/9//4//z/4P8FAPr/CgAAAAgAFQAFAAsA/f+dAMYHDQD//wMA/P/1//D/+P/8//L/BAD7/wgA9v/9//r/BQAUAA4AEwAGAAIA+/906JjxDgD1/93/9//8//v/AwD9/8D//P/f/wUA//8DAAoAAQD6/wYADQAHAO3/BgDv/wAABQAFAAsAAwBU57DxHQD6/xgA8//k//3//v/9/ysA/v8XAAQAGQD5//r//f8SAPn//v/5/8L/AgDG/w4A9P8EAP//BgD8/wIA4P/9////BwD3/wMAAAAEAAgABwAT81zw9/8BAP3/BADo/wQA+/8FANz/CQD8/wQAWQD8/wcA+v8PAP7/BAD3/7T0ffMSAAUA/v/9/w4A/P8BAPr/9v/8/wYA/f/t/wAA//8DAPr/AAD8//r///8EAPH////8/wIADgAEAPr/AgAAAAUA8f///wgACgASAAYABwD9/6nzafP7//r/EgADAAQA/f/q//n/8v////f/+//l/wcABQAGABAABAD9/wIADAACAAAABAAKAAQADQD9//3//f+K8TjyGAD4/+D/9v/i//v/tv/6//T/BwAOAAcAOAAFAAgACAAIAP7/CwD4/wYABAAAAAcAAwAAAA4A/P8AAAQAW/Fi8ggA/v8TAPf/+f/9//v/+f/4//7/1P8EAPz/AwD//wMABwAFANfs9PH8//v/AQD7/wwAAAAFAAoADAACAAUA+v/7//v/BgD8/wYAAAANAAwACwAEABgAAQANAP3/9//5/97/9/8NAP7/NAAKAAQAAAAAAPr/AwD9//7/+P/n//3/AwD9//7//f/Q/wAA9P8DANP//v/P/wQAy/8KAKX/BQDx/wUACgAFAF8ABwAHAAAADwD2/wsABQAYAAAAFwAJABYA/f+B8b7x8f/0//n//v8PAPf/9f/4/77/DgD4/wQA/v8FAAoABQAUAP7/CwACAAIAAwDn/wYAEgADADQA+/+58tLy9v/8//b/AAD2//f/9P////L/CAD+/wQAAwAGACUAHgAfAAgAAgD9//P/+f////b/DgD7/+T/9P8MAP7/EN37DRoA/f8rAPH/8P/4/73/+v/W/wMAAAAbAH70/PUZAP7/AgD9//n//v8BAP3/CwD7/wEACAAOAAIACQD5//j//f8IAP3//v/9/9b/9P8BAPj/5f8EAAcA+P/y/////f/7//n/AwD7/wUABQAIAP7/AwAaAAwA/v8JAAsABwCz+HX1IgD6/wUA/P/+//z/CgD+/wYAAgAMAPH/CQAAAP//+P8GAP7/8v/7//f/BAD0/w0A9P8DAPn/BgDh/wkA+f8AAP7/BAADAAIA7P8CAJfxiffv////8/8GAAkAEgABAB8ABQAIAAIADwAaAPv/BQDx/////P/7//7/AwD5//H/+v8RAO7/+//5//b//P8s9Pj1FQD6/wsABQAKAP3/EQAEAAYA/f/f/+X/8P////n/9//x////8v8GACQADgD+/wMA9f/+//z/AgARAAQA8/8IAHTxZ/b+/+j/AwD8//n/8f/4////+v8PAAgADwD0//r/+//w/+j/AwABAAkACQAAAAIABgD4/wcABwAFAAwA/////wUA+v8CAA4ACQD+/wcABAAEABIA//+/8UH39P/8//f/BAD+/wcACAAIAAEABgAYAPn/8/OZCeb//f/X/wcA5v8JAPX/CgDd/w4AEQADAEAA9P80AOv/EfT5CAwAAgD3//v/AwD+//r/+/8CAP7/EAADAA4ACgDy/wAACAAFAAQABwAKAAYABAD6/xIA/v/8//n/BgD9/+T/8f/x//3/4v////j/BwD9/wsABQAMAAgABgASABkAFAAKAAQAAAD///z/BAD4//j/6P/8//v/g95uDB0A/v8WAAUAEAD8/wUA+v8XAPr/KgD9//n/+f/n/wAA8P/1//n/CADu/wQA7/8JAOr/BADk//r/8v8EAP//BQAEAAkABQABAHzfywsmAP3/AADz/wYA+f/n//z//v/8/87/DADx/woAHgABAAMABAAS4L0KBQD4/w8A+P/y/wQA9f/6/+f/AADm//X/9f8BAPz/BgAVABIACgAAABgABwAKAAEAyvCeAzEA+v8KAPn/EgD7/wYA9P/x//3/7/8GAPz/+f/3/wIA/P/4//j/BgDs/wIA8v8PAPP/AgD+/wMABgAIAOLynQNNAPr/AAD5/+7/8//S//7/8f8DAAEACwD8/wcAJeJPC/7/+f8OAAQACgD///3/+v8NAPr/9v/6/+b/AgD9//7/CwAAAAUA+v/i//r/6f/4/wUA/v8AAP3/7//3//v/AgAOAAgA8f8CAAMABQD2/wEA+f/+/wcA//8DAPz//P/8//z/AAD4/wYA9v8PAAEABQAHAAYAFQAFABYA7v/6/wcA/v8KAAcAAQD2/wcAAwADAAcAAQALAPn/BAADAAkAAAADAAYA/f8CAAMAAQA74mYLBQADAAoA/v8HAPz/AAD9//r//P/4/wUA/P/9/wIA/f/0//7//f8DAPz/+//0//3/6f8EABQACwAKAP///f8HAAsAAQBr5tYK+//1//v//f/0/wQA//8GAPD/9P/9/wMA//8KAAoACAABAA0AEgAGAA0A9P/q5QELEgD//wYA+v////v/GQD2/xUA6//v/wYA+v/6/wsAAAANAPj//v/7/wsA///+/+j/+P8BAPj/CAD2/wMA/P8JAPz/AAAAAPv//P8AAO//DgAIAAQA+v8FAAIABADz/wEA/f8EAPb/AQD6/wQABQADAAgA/v8JAAYA/v8FAPv/AQDu//z/CgAJAP3/BADb5SULJwD8/wYA+//+//P/8P8LAAgA9f////n/6/////z/EQDx/woApOU0CxEA4P///+v//v/8//r/AwD3/wwABQAIAPn////5/wMAAAAFAPf/AAABAAYABgAEAPn/AwD6/wgA9v/2//j//v8DAAUA/f8JAAoABAAJAAkAsuVcCxYA//8OAPP/BwDz//v/AwDz/xEA+v8BAAIA+P8QAPH//v/6/wQA+//l//H/+v8AAP3/BAAHABEA9/8IAPP/JAB95WALCAD7//7//P/8////BAD+/w4ABgATAPv////2/+7//f8SAP7/BQD5//3/+//h/wkA+f/0//X/AQD4/wwA6P8PAAIABgAKAAYACQD6/wIABQDk5lcKAwDr//f/9P/8/xAAAQAIAPj//P/y/xAABwAOABQA+P8X5pIKBQD9/w0AAgAHAPn////6/+3/+P8BAP//EgABAAMACQD//wkAGAAFAP7/+P/3//P//v/v//v/+v/n//3/9f8GAAIAAgAOAP//6/8IAPX/DgD+/wsAAwAIAD3mZgoMAPn/AQD3/+///v8aAPf/+f/6/wkA+P8IAAAA/f/6/wkAAAABAPz/+//9//b/BAD5/wgA4v8TAPv/CAAGAAMA7P8HAInzEwkHAAUAHAD5/zAAAwAHAP3/5//1////9/8DAP//8P////v/BAD6/wAABgADAPj/BQAEAAUA8f/6/wYA///9////7/8CAPf/BAD9/wQAAgACAO7/AQD//wkA9P8CAP//AwAUABIAAQD5//v/+f8JAPn/AgD9//7//P/i8QoI8f/0/xQABgAOAAEAv//s/93//P8FAAMA9f/9////AwAIAAgACwACAAQABAAwAAQArB0p/woABAAOAPr//v/o//v/+f/0//7//v/8/wgA8v/9//v/9f/7/+//AAD7//f/9v/3/9v/7//X//7/8v8LAPL//v/t/w0A8P8FAP3/BQAAAAYABQADABwAAAASAPv/GAADAAYABAAHABUABAD9//v/9f8FAPX/EQADAAsA/f8IAAQADAAQAAkACAASAAQA//8MAPr/EQADAAUACwD//90YW/7t//H/8//9//f/+f/K/+7/7P/y//7/+//l/+j/9P/+//D/+P/z/wMABgAKAPn/BgAGABEADgAMAB4ACwAPAAoADwAQAB8ABwApAAIAEQAHAFQcCfgMAAEAGwDz/xkA+f8UAAQABgD8/wEABQAGAAMAEQACAAcA/v8IAAgADQD+/wQABQANAPz/BAD8/wIAwP/+//7///8GAPv/BAADAAIA//8CAPb/8v/7/+z/AwDn//b//f/5/woABwABAAEABAD1/wQA/v/4//z//v/4/wwAAgD6//v/8f/9//7/9/8FAP///f8FAP3/9v/v//f/AQD4/wUA5//+//7/CAALAAEA//8CAPD/AQDs/xMA9f8TAP3/DwAJAPv/BAD4/wMABwD3/wsA+//9/wAACQDo/x8A+v8VAAQADwC2EuAPMADw/zYA+P8BAPv/2//8//v//P8NAPb/BwD///T//P99//r/3v/7/6z/CADk/wQA+v8FABMABgAiAAMADAAEABYACQDg/wEAFgAIAA8AAwBKAAUAEAAHABQTqA8RAPn/7P/4/////P8DAP//FAAHAA8A//8MAAkAIwD+/yAA9/8GAP3/8v/4//v/8f/g////GAD4/w8A/v8FAPn/6P/6/83//f/V/wIA2v8IAM7/AQDz/wUA7P/9/+//AgDj/xAAx/8FABAABwArAAkABAAGACAACAAPAP3/CwADABgUew/p/+v/GwALACoABAAPAPr/EQD9/wEA/P8JAP7/GQD//woA9f////v/4//4/6n//P/2//z/sP8BALz/9P/k/wQAJQAPAAwADAABAAUABwAEABsAAQD7/wYAAgAEAAcAAgABAAUABwAEABEAAwADAAUACwABAAkA+v8NAAAA/P8GAAsAAwAjAPn/WhvPDhEA//8IAPn/DgD//wYAAwD//wgAAwAFABkACQA7APL/GgD+/xkAAgBUAPD/7//9//H/+v8IAPv/6P/4/+3//f/W/wQA7v8HAPr/CQACAAUADAAFAP7/BADg////9f/+/wYA8/8VAPP/GQD4/+D/+P/n/wkAqv/4/+P/BgDu//L/9f///87/BwDr/woA6f8GAPL/CgARAAEA/f8LAAIACQAWAAEA9v8HAAMAAwAgAAgAJAAEAMUbbw46AO//BgD7/wIA9f/G/wEArP8KANv/+//0/wMAIwADACMAEwCsHLkOIwADAC8A//8DAP7////7/wYA/v9LAP//FgD6/w4AAwD0//T/2//6/9n////Q/wIA6P8HALb/DAAPABIAEAD+/8ghQfkQAOr/CAAHAAIA+/8fAPb/AgD4/wkAAwALAO///v/8/wQA+v/3////FADn//7/9v8DAPr/+//1/wkA/f8DAAIAEQD5/wQA9v8IAAAA/f8aAPv/BgAEAAQACwDz/wUAAAALAN3/BgD5//z///8DAP7/IgD0/xkA+v8OAAUACAAKAA4ABwAOAAAADQD5//n/8//5/+L/8v/4//3/8f8CAPr//f/7//r/BgDz/wIA6v/5//r/+f////b/CAD6//P/6P/V/8v/3v/s//z/AgD9/wgA8v8AAP//CgD7//v/+v8CABoAIQAFABEA+/8IAPj/CADL/xcA9/8JAAQACQAcAAkACgAJAAYAHAAGAAoA/v8GAAYABQD2/xIAAgAFAPf/DAAEAAEABAD5/wMABQAGAAIA+f8HAPf//v/6/wIA8f8WAAsA+/8DAAQA+/8HAAIABwD5/wQAAAD8//X/BgD6/wsAAAD6/wwA8f/9//z//v8CAOD/KQAKAAsA+v/+//r/+f/9/wMA9v8MAAQACQDn/xwAEQACANAh8PcGAAAAIwASAAMAAAD6//z/AgD8//r/9v8FAAIABgAIAP//BAAPAP//+//5//j//P8FAAAADAAHAP///P/x//T/BQD5//z/+v8EAAEABgD8//3/+v/e/9//8P/p/+L/8f8GAPz/9f/7/wkAAQAFAPf/DgD9/wEA+P/3//3/9/8EAPT///8EAAMA+/8DAPf/+f/z/wgABwD2/+b/9f/1/////P/6//r/AAAEAP7/9//h//n/AAAHAP3////9//f/9//0/+n/BAD6/wAA/P/q//r/3//k/+P//P/v/wQA7f/+//3/CAD5/wQA7/8AAPj/CAD5/wMA9//7/+b/AQD6/wQACgAJAPf/+//7/wEABAAIAPX//P8BAAcAGAAFAPb/AQAAAAMACgAFAPP/AAACAAcABwAAAP3/BAAPAPv//v8FAAYAAQD2/wQA//8FAAUAAwAHAP///P8EAAwACQACAPn/AQAJAA8ACQAGAP3//v8IABkAFQAPAAUABwD//w0ABwAGAP3///8HACIADAAAAAQAAwABAP7/AQATAA0ACAD///v/BAAIAAMACAD9//v/BQAHAAIABAD9/wAABQALAAoABAD5////CAAIAAoABwACAP3/AwALAB4ADQAEAAoACQAKAB4ABwAJABIADAAPAAAA9v////7/+v8DAPr/CwD9/5wY0gEKAP7/AAD4/wUA+P8BAPr/9//0/wsA+v8FAPL////u/wcA+P8AAOr/+f/1//T/+P8CAPr//f/q//n/GwD1/xkA+f/8//H/4/8KAPX/BQD0////9P/2//D/+v/9//v/CAAAAA8A9v/3//r/AADd/xIA+f8IAPv/HgALAA0AAAAHAPT/DQDx/wgA+P////v/7P/1/wYA/P8JAPr/+P/5/////v8KAPf/AgD5//r/7//d//7////5/wIA/f8GAAEABgAGAAgABQAXAAUABgAHAAUAGwAGAAQAAwADAAsADgAHAAUABgAMAPz/CAD3/wIA8//6//r/AgD//xQACQAKABMACwD8/wYAAgACABAABAAFAA4A+v8DAAgADwAAAAIABgD6/xoAAwAFABQA9P+nF6MDJQDw/woAAQAFAAgABgD//wMA+f/5//P////s/wQA9f8HAPn/AQD6/wYA/f/t/9H/7v/7//f/+f8AAPL/9v/v/w8A4//8//3/AAD7/wcA6/8IAPn/DwD8/wMAAwD8/wcADwAJAAYAAAAQAPn/BwD1/wEA9v8HAP//AwAFAP7/BwADAAQABgD7/xMA+v8CAP7//f/8//P//P8OAO3//v/5/xIA/P/8/+j/9/8GAAMADADw/wAA8f8GAP//CQD5/wsA8f8JAPP/DgD5////AgD1/wgA8/8BAPn//P/9//X/EADx/w0A8f8IAPL/+//4//b/9P8CAPP/CgD6/wEA/P/7////EwAPABAAAQAHAO7/DAAAAOz/+f////f/EQD3/wMA9/8xAPn/CAABAA0AAwADABAA8v8KAAMA/f8bAAUAEAABABUA/f8NAAwAKwALAAUAEhrc/xkA//8HAPv//v/4/wkA7v/4/+7/BQDj/w0A5f8BAA0ABAADAAMA//8EAOz/BwACAAIA8f8LAPn/EwAAABMAEQAIAA0ACwAIAAcADwAjAAkABQAEAP3/CQAZAA4ADwAEAF0A1f8TAP//BQD9/xIA//8GAPj/FgD//0QA4/8wAPT/HADu/xUA//8eAOb/DQD+/xUA6v///+P/IQD1/yAA8f8TAP7/EwDu/wMA9P/+//n/3f////j/+v8AAPz/DwDl/xcA6/8UAPX/BgDp/wsA+f8GAO7/CwD//xQAAgADAPn//f/1/wMA+/8mAPf/8//6/wYA9f8YAPj/GAD9//b/+//2/wIA///+/wMA/P8IAPv/+P/6//j////x/wQA8/8LAJz/DgD2/wgA+P8MAO3/DwD7/wcAAgAJAPv////1/wYA4v8sAPD/BgDb/wgA+v8IAO7/BAD9//r/8f/8//T/BAD0/wsADgDo//v/AAACAPz//v8AAPD/AQAFAPb/5v/6/+z/AgD3//7//P8AAPv/CAD5//7/BgAAAAgA+P8QAAEAEAD5/w0A8v////b/3P/u/+v/CADi//3/9f8DAPP//f/u/wwA8f8SAOj/FQAGAA4A9//3/+T//P/7/wQA/v8GAP7/+//z//f//P8GAAsAHADv/xAABgADAAoA//8GAAEA7/8DAPT/CgANAAQA6/8aAPn/FAAEAAUA9/8CAAcABgDz//////8MANr/FgD//wQA/P/9/+P/CQDg/w4A2f8EAOr/DQD8/wYAAQAGAAkAAQDh/wAA+v8HAPj////x/xEAAQAMAAcACQD5/////v/y//n//f8BAPv/+v/1////+P/4//j/8v/+//r/CAD8/wwABQAHAPv/DQDr/xAA8v8DAPz/BwANAAUAGAD7/xAADwAIAAIAFAD7/wUA/P8DAAgABwADAAAABQD7/wAABgAKAPb//P/a//v/3/8CAPL/DAD8/xYA4P8IAPf//f/6/wIAAgAHAAgABgADAA8AGwAIABAADAAOAAUAFwD9/2QYMgDp/+b/3//3/+f/AQDz/wkAxv/9//D/AwDn//3/6v8EAPT//P/5//f/9//p/wIA7v8JAPH/DgD3/wcA7/8TAP//BQADAAcACwAPAA8ACAD7/wsA//8QAAkAHgAAAP3/BQASAAQACgD9/wMA+f/9//X/+P8AAPf/BgD5////4P/f/+z/+f/2//b/8/8DAP7//v////3/DAD1/wkA/P8QAOf/CwD4/wUA8f/8//z//f/v/xAA8/8FAPb/CAABAAIA7//4/wMAAAD8//T/AADu//r//P/x/+n/BAD7/wkABwAYAPH/CQDr/xQACAASAAAAFAD3/wYA9f///+z/8v8JANr//P/t/wMA5f/5/+b/CADp//r/AwDu//7/9P/6//j/BAD3/woA//8FAAwAKAABABgA+f8QAP//CgD7/wMA7v/8//n/BwD+/wwAAgAMAPz/CgAQAAwABAARAAcACwD//xoACgAZAAsACwAGAPf/+v8nAAcABgD9/woABgAKABEAGwADAAAABQD5/wkAAQANABQACwADABAA/P8KAPf/KgD+/xQA9/8LAAUALAD8/x4AEwADAAgACQADAAgACwAJAAAABgD3//kU1P4OAPX/IgD9/wkA9v8IAPD/HwD9/woAAgAQAPz/HgD+/wgABwAGAA4ABwAFAAcA//8KAPT/EgACABsA8/8XAP//BQDx/wgA/P8AAPP/CwD7/xgA/f8dAAQAEAD4/wIA9v/9/+z/BQD2/wYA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AgD6/wYA+v////f/+f/w/+D/+v8FAPr/FgAKACIA/P8WAAsAFgD+/w4A8v8XAAgAEAAGABgAAQAhAPv/FQAHABIAAAALAPb/DwDy/wsABAACAPn/CAAAABEACgAaAP7/GwAHAAYACQACAAkA+/8KAAIAAwAFAPz/AgAJAAUA/v8DAAMACADu/xMACwAAABccnggOAP//EwD4/wwA//8gABQA9P/p/wEA9v8KAO7/BwD//woABQAIAAAA7//2//j/AADr//f/8v/9/+r/AgD0//v/5f/p//f/6//b/w0A4P8QAOn//v/r//b/8v8LAPX/AAD6//r//v/5/woA+P8LAP//FQDw//j//f/v/wQA7f/u//n//v/7/wMA/v8FAAUAEQD+/wcA9f8LAAEADwAdABMAAgAEAPz/BgAAAAcABAACABEA+f8QAP//CAABAAQABAABABIADAATAAEADAAFAAsAAQAMAPb/FgAEAAwADgAFAC8A1/+VGxUIDAABAP3/8f8CAO3/AQD7/xEA8P8KAOf////t//z/8f/0//n/+v/1//z/7v/u//3/+f/2//7/9v8GAOj//v/v//L/7f/5/+f/AgD3/w0A7//0//3/9//5//v/7//x//n/+f/5//z/AQD+/wIAAQARAA4ADgD6/wQA+f8AAPz/+P/6//v/BQD5//3/+v/2/wgA9P////v/+v/9//D/9P/1//z/BAACAA4ABQACAPf/BQD5//7/7P/o/+D/AwDo//z/CwAGAAAABAD0/////P8EAP//+v/9/wEAAQAPAPv/AQD7//z/+P/x/xEA9P////r/5f/5/+z/4f/1//z/9P8EAO//FgD//w4ACgAHAAYACgDt/wEA8f8GAOf//v/y//b/5v/8//H/+f/6/wEA7v/8//T/BgD7//7/9//o/+z/CwDn//r/+P8EAPj//v/+/w4ABgAHABIAAQAtAB4AFgAUAAsABQARAAIABgD7/x4AAgA8AAwABAD/////+v8EAPz/EgD//wsABQAKAAgA+/8MAAMABgAgAB8AAgALAP//DAAGAAkAGAAHAAEA/P/q//D/BQD7/wEA9/8LAPz/BQABAAkACQAoAA0AEAANAAwAEgAYAA0ACAAUAA4AEwAMABsAAQAKAP3/DADz/wMACAAFAAYADAD7/w4AAgAHABAACAADAAgA//8IAAMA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/v/8//r/AgD8/xAA/v8IAPP/IwDo/zUA5/8ZAPr/HAD///j/9v/5//7/6P8AAOT/+v/r/wYAwP8FANX//P/s/wIA9P8HAPD/+//0/wMA9f/+/9H/CQDp/wEA//8EAAYABAAKAP3/DAAFAA4A/v8OAAYABQD//wAA+f8TAP7/AQACAPT/CQD1/wMA+/8GAAAADAALAAMA/f8FAAgABQAIAO7/9P///wQA+f8PAPn/AAD9/wwA/v8NAAQAEwD5/wIA+f8OAAgA0f8QAPf/CwABAAYAAgACACUADAD+/wUA7v8CAOn//P/7/wIA+f8JAAMACQANAAQA9P8JAAoAAgAMAPv/FgAQAAQAAQD374gEGgD8/xAAAgAGAPv/GAACAA8A+P8bAP3//v/9/x0A6/8eAP7/NADk/wcA///8/wUABAAAABIA9P/+//7/9/8BAAUA+f8IAAUADQD3/////f8HAAEABAD8/xMA/f8JAPz/EgD//wYA+v/9//v/AwD9//n///8BAPv/KgD9/xIA8v8SAPz/AAD5//v//P/t////6P/4//7/BQD5//v/1f8EALL/+v8IAAsAFwAQAPr/DADT/wYA7f8PAPz/EgD5/wkA4P///9T/DwD0/wwA///9/+X/AQD5/wkA+//4//j/BADs/wIA9P8IABIABgABAAUA+f8EANP/AADg/+n/5v/+//n/9P/p//j/AAAIAO3//P8cAAsA/v8PABAADgAnAA8AFQSsDyAAAAAIAPz/HQD6/wgACAABAAoAGwAEABAA/f/2//T/HAABAA4ABQAWAAMACwD8/z0A+/8zAP//DgD7/wMA+P/E//L/7v/1/+f//f/t/wEA1//4/8z/AgD2/wQACAAFAJz////b/wQA6v8GACkAAgAOAAUAmf8BAOz/BQD9/wMAHgAGANH/BQArAAMAHAD8/woAAgD3/wEA+P8EAP//BAAdAPr/AwAFAPb/BwAGAAEAHwD8/0cDmw8WAAIAHwD5/wYA+//y//j/AwD9//z/+/8lAAsACQD//wwA+P////r/+v/+/xQA+/8iAP//BwD8/wsAAQACAAMAFwD+/wcA/v/z//z/LAD0//L//f+5//z/5v/1//f/+f8BAPj/5P/9//z/7//5//j/7f////X/+//p/+7/BAD8//P/+f8EAPj/7v/8/8b/DwDr/woA2v8IAPH/CAD9/wUABAADAA8AAQAQAP3/CwAIAGoABgD6/wUAcv/6//L/BAD6/wgADQADABIA/P/9/wQASQAHAP7/BAAGAAEAMgACABQAAwDp////8v8FABEACAD0/wAA4v/4/+b////4/wUABgAKAO7/+f/v/wQA9f/+/wMA+//8//z/CgD8/+b/+f/Q//7/5/8HAOz/CwDo/wYA//8FAAUAAQDn/wYACQABACUA/P8GAAMA6/8DAPz/BwAJAAUA+/8CAOz///8CAPz/+//+//D//v/p/xQABAAGAPn/BgAJAAIADwD8/wUAAwAWAAIAHQD7//3/BAAbAP//LwAEAAsA/v8AAP3/1P/8/+j/+v8nAAEAAgD7/x0A+f8FAAIA//8KABwACwAMAP7/CwD8/yMA5/8dAPb/6f8bAP3/CQAOAAkAAAAGAAcAAgAOAP//4gH8BwgA7f/4//T/AwD0//n/1f/n/wQA+//y//z//v/0/wAA9f8OAP//DgADAAwABAABAAAABQD5/wQABAATAPH/EgACAA0ABwD8/wsAAQAMAAQAFAAQABQA9P/9//z/2QFlCAAA8P8DAPv/AgDq//j/9v////T/9v/x/+3/CgAEAAYA+P8DAAEACAD6/wEABAAIAPr/AwD//wMABgADAPr/BAANAAwAEAAHAAkA//8CAA8ADgN5B+z/6P/5//D/AQD6/wYA+//9//7/BgD5//f/9f8AAPj/4f8GAPT/DADp/wUA1P8WAPL/AQD2/wsABQAMAAoABgAIAPn/DQAIAAcAAAAYAPX/JAADAA4ABgARAAAAEwAHALP1qQ0jAPn/BwD2//X/+v/f//r/z//7/+v/BwAaAAMA+P8EANL/BAD3/wUABwALABcAAADp/wYA/f8EAAcABgAQAAMANgD6/yjn5AlWAPD/GwDj/wUA9v8qAPD/CQD5/xAA5/8EAAYABwD0//j//v/5//v/uP8UAPr/BQAPAAoAAQAKAPv/9v/h//3/8v8HAAkABAD2/wUA+v/+/wEACADi/wEAAAAJABQABADt/wIA+P8IAPX/AwD1//3/+v8NAPv//P/6/wUA7P/+/wEACQD6/wIAAwAFAA0AAgAIAPz//v8HAAMAAgDx/wEAAQD9//D//v/y/woABQAGABAAAgDy8doDCwABAAkACAAQAP3/DgAEABAA+f8KAAAADAD5/wwAAgALAO3/FQABAAQA/v/8//z/8v8AAP///P8vAPX/DwD1/wEA+f/w//D/8/8JAO//AgDn/wAA9P/9//j/+v/x//7/+P8GAO3//f/8//b/7//q//b/BwD8/wsA7/8LANf//f/g/wQA9f/+//n/+P/2/wkA7f8JAAQACwAIAAIASAD1/wgABgAMAAEAAgAFAOj/FAAEAAMAAgAPAO7/CQDv/wIA/v8DAAYABwAWAAMAT/b1/xkAAwAkAPn/+//u//3///////X/8//w/wAA9//2//r/+f8FAP3/9//z/wQA/P/2//X//P/z/wUA6v/8//v/BAD4/xcAAgAGAAYA//8BAAIA+v8BAPv/CQAIAB8ACQAGAAsAAgBn/3QL/f/0//v//P/Z/+7//v/7/wkA/v/y//T/JQAGAEIAAAALAPz/BAD5//T/9f/0/+z/7//x/93/9v8VAAIACwD8/////f/e//T/6/8EAAkA/P8cAP3/FgADABcA+v8YAPD/FQDU/xwA9v8eAO3/+v/7/xAA6//s/wcA7f///xIA//8dAO7/BAD3//D/8/8MAPv/DgAIABkAAAAQAP3/DgD5/wQA8f/5/+//9//6//f///8CAPn/+//+//X/AAD2//z/BwD+/wAA+//o//r/BQABAAgA+/8KAP//GwAAAP//9//u//n//P/6//f/AQDj//f/7P8DAOP//f/g/wcABAD8//P//P/q////BAD7//z////s/wAA5P8GAOz//P/y/+z/+v///+z/CQDm//v/8v/5//r/+v/w/wMA9//+//7/BAAQAAUAFgAPABAADAADAAoACwACAAYACAA0AAEAIwAbANX/7//z/wEA7/8JAO///v8HAAUA8v8EAPX/AADx//r/8/8GAP7/BgD9/wEABAADADAAEQAMAA0A+/8DAAIABQD8/wYAAQAFAOP/+v8VABEAGQAIABYAAgALAPz//f8HAAUAAQAHAPr/CQABAPf/AgD5/wgABwALAPr/AgABAAYABgADAAMACQD//wIA8f/9/+z/EQD+/wUABwALAAoABgALAAMA5v///+z/+P/x/wMA8//8//H/BAD7//j/+v8EAPn/CwAGAAAAEwAaAPX/CgABAAkABAADAAsAAADz/wYAAgAFAPr/+f/x//n/AAAJAAsACQD8//7/7//2/wIA9f/3/+z/9//+////AwAEAAsACQAJAPr/AQABAAwACgAXAAsADADo//X/9v8BAPv/BgD3/wEAFAAIAPr/AgANAAoAAgAHAPT/BwAAAAQACwAEAPj/BgAHAAsAFgAAAPP/CQAEAAkAEQABAPv/BgAEAAkACwABAAQA/f8LAAIAAwD+/5f+wwoJAP//BQAFACkAAgAUAOz/AAD9//j/+v8PAAEABQD4/wAA/f/2/wUAAQD4/wUAAAD+//v/9f/+//b/9//2/wEAAwD9//f//v8KAOz////1/wcA6v/5//f//f/2//T/9v8HAPv/4//8//3/BAD+//z/5v/9//v/+//q//f/7/8DAAMA/P/9//z/0//1/+X///8QAAoA/f8AAOX//P8aAA4A6P/7//P/AQD+/wMAGAANAOf/AQACAAMACwAEABIA///6/wcADQAHACsABwD1/wQA9//6/+3/AQDu//v/FwANAAMABAD9/wIACAAIABIABQDj/wIA+/8FAPP/AAAEAAMA8f8BAAIAAwD9/wMAFAADAPf/AwAAAAMAEAAEAAAABADv////AwAMAPz////+/wUA+v///wIABQAZAAIADAAAAAkA+/8HAAQAFwD+//z/BQATAAgABQAHAPD//v/x/wQAEwAKAP//BwAGAAYAGgACAAAAAwAFAAEABQD5//v/+f8JAAMA/v8KAAsAAwD9/wMAAwAAABEA+v/1//v/2Nx5DTgA9f8RAPf/9f8EAAMA+v8eAPr/BAD7//7//f8NAAQA4/8LACsA8//6//3/AwD//w4AAABiAOX/BQD0//n//P8TAAQACAD7//v/9P8IAPf/AAD5//n/+P8VAPz/BQD2/xAABwADAPv//v/4/w4ACwDp/woACQACAAMABQD8/wgA6P8IACwAAgAaAPz/+P/7////+/8EAP//BAABAP//BwAiAP7/6P8FADwA+v8WAPP/LADu//r//P8PAAMABQD7//7//v8XAP//AwD8//r//f/w/wAA7f/5////9v/7//7/2P8JABQA8//7//7/2/8AAOX/CADv/wEAFQD3//3//f8JAAEA/f/3/+7//v8TAP7/AwD4/+3/+f/p//3/DQD+//r/+/8BAPz/FQD8/wUA+//u/////f8EAPv/AQD+////AQD5//T//P/1/wQABAAEAP//BQDy//f/+v8AANX/EgDp/wUA7P8AAOv/CgAAAAsA9P8MAND/BwDr//r/0f8AAPv/BQABAAcA8f8GAPn/CQAKAP//CAAJAAMACgDv//X/9P8DAP7/BwD2//v/AQD6//H//v/9/wMA+//y/wMA+/8SAPj/AAD6/+//7//x//r/9/zvDCIACAANAAAA8P/7//b/9/8VAPz/AQD6//n/+f8VAAEABAD7//j/+/8QAAMAGwD6//7/+v/5//7/CAD8//r//P8JAP3/AQD8//H//f8AAPn/9//6/+//AAAAAP3//P/+/wEA+//3//r/7P/6/9f/+v/Y//D/xf/5//r/9//w////AgD+/+r//P+z/wgA8f8GAAIAAwAFAAEA/f8CAPT//f/o/wcAAgADAO///P/D//7//P8KAAIAAwAJAPz/EQACABAABwAKAAgACgACAOL//f8IAAQA+/8BAAIABQASAAUA5//8//X/BAAEAAUA9f8EANT/AQDo//z/9v8GAD4ACQAsAAAABwAHAO///f/s/wQAIQAMAMv/BwDO//f/4/8GAAwABQATAPz/+P8EAPz/CAAYAPv/EQAEAOv/AQD5/wMAEAACAPP/BwACAAIADwD+//j/BAAHAAQAFAD7/wIA+/8SAAIAAgD4/wkAAgAAAAkA5/8HABcAAgD2/wQA6v8AAAwABQAXAAAAMwDr//r//f8LAP3//P/4//L///8PAPn//P/7/wsA/f8FAPj/CQAPAAcABAAGAAEACwD8/wUABwAAABAACAADACQA7/8FABAAGwAFABwA8f8HAPn/AgAFAPX/DQABAAMAFAD//xEA9/8UAAwAEAD8/xIABAADAAQA+v8IAA8ABAANAAAAVvOVA/z////7/wIABwABAOEiJAr9/////v8DAAUAAQDMAgkH/f8AAPz/AgAEAAEAugL1B/v//v8BAAMAWwIuB/r/AQAAAAIABAAAAD0BdAr5//7//v8AAAcAAgAoAXEK9/////z/AQALAAEA/wBpCvf//f///wAABgAEAAoBbQr6/wEAEwACAAvdffz9/wAA/v8CAAIAAQAW3XL8///9//3/AwAv3X78/v8AAP3/AgAEAAIAbOLB/P3///8AAAMAv+KW/Pv//P///wUAgeilBv3/AAD8/wEABAACAKzofQb7/wAA/v8DAAUAAADN8hb18/8BAAAAAQAQAAAAWfJvAvj/BAABAAQAAwD9/0PzIQL+////+P8DAAYAAgDI8asD///8//P/BQD2/wUAAAADAAsA//8d+zgH+f////7/AwAGAAEAQQNmCBYA/v8EAP7/8P///1wDbAjm/wAA8f8FAAcAAABNA3YI8v/9//b/AwABAAMAgf+rCQAA/P/7/wIAm/+eCQEA/f/0/wAAAQAEAHUcrAP///z//v8EAHUcMwP+//7///8CAF4cxQL///3//f8CAFP0lQjz//7//P8DABQAAgAN7XMFAgAGAAYABgABAP3/s+7nBfz/AAD9/wIAzO7pBfz////4/wAACwACALHzigMAAPv/+/8CAD/ziwPz//7///8CAMnzWAP8/wAAAAAEAAQA//9s85sD//8DAAUAAABf85YD/f/+//3/AQABAAIAZfOaA/n//v///wEAVPN5AwoA//8FAAAA8f/9/+nw5AT2//7/+/8CAAUAAgAv8NQE+P8AAAoAAgBQFlkE/v/9//3/BQAN8cUG/f8AAPz/AgADAAAAyt3e+wQAAgD8//n/9v8IAAIAAgBKCt8I/P8AAP7/AwAFAAIAXwniCP3/BAABAAQAAgD8/5b01/UAAPz/+/8EAAIAAQBTCAAD/P/+/wMABgDUByQDAgD7//r/AwA1B/UE7v8LAAAABAAVAPP/JgcGBf3/AQACAAYAAAD9/8oTmAD9//3/AwAEAFAauf79//////8EAAIAAQAkGKv/+v8BAAIACQAFAPr/vRi4BgUA+//8/wAA3B3eDvv//v/1/wMADAADACcNlA38//z/9P8CAAoABQAADccN/v////r/BQACAAgA1gquD/L//f/1/wIADQADAJkDhwv8/wAABwAEAKcDoQv4//3/AgACAADoPAkAAPv//v8EAKUU9v0AAPr/+v8CACfvNQPw//r//f8AAAoABgAHIGLx9f8CAP//BAAXAAYAMiDP8vn////9/wMAAgAMAAsA+P++IL3w8//7/+r/AQDf//z/+P8BAPv/CQAqAPv/IAAKAAUA///lH/Py/f/+//j/CAAIAAAAoiDm8BMA/P8yAAEAKQD8/wQA/f/W//j/yP8CAN7/9f/n/xEAFAAHAPb/BgAEAAQAGAAAAAYA+/8yIaTx8//7//X/BAAJAAYAAQAEAAUAAQDUHz7x9//5//f/AgAGAAMAuRMs8+r////z/wUABgAHAAoAAwAYAAAACQD6/8kQ7/Ly//z/8f8GAP7/BAABAAMAFwD9/xkSKPPw//7/+/8DAA0AAgDtEPjy8P/9//v/AgAHAAMAqhD98vf////8/wMABQADAKgN9PH6//r/+/8EAAUAAwBxDeXx6//8/w0ACgAJAP3/1BIY8xsAAQAEAPv/4f/9//v/AgAUDjby9P////f/BgD//wgACAAEAAQA+f8KAPr/wx8E8/v//v/1/wYAAQAHAJUTEfP6/wAA/f8CAAsAAwBTEwfz8v/+//3/BAAyFDjz9f////3/BwDv/wQA//8EAAcAAgAMAPz/AgD5/y3jCPH5////8v8EAAwAAACi4zbx8f8BAOH/BgAUAAMAEQD9/3Tj+fDS//3/AgAEAPz/AwAsAP//JuZ48ff/+//w/wIADwAEAALj9/DY/////f8EAM/iAvEoAAIAEQD9/9///f9n5m/x2f8CAPD/BgAUAAUAJwD7/wEA+/+n6Ibx7v8CAAwABQD5/wgAHQACAA0A//8EAPz/9//6/zPphPHn//7/+P8EADMADQALAP3/IOdt8eT/BAD3/wQA/v8HAC4A+/8EAP3/0+Lo8BcA+//m/wAA9f8EAFzgxO/M/wEA5v8GAPT/BwAyAP//OgD4/7DiA/Hj//7/9f8CACMAAgBZ4xzx9v///+r/BgD8/wMAGAD//1TjCPH7//z/6f8FAAsABAANAP//qeAR8HT/BQDd/wQABQAEACEAAgAlAP7/TAD5/6Li5fD6//7/zP8FABkAAwDv4V7wzv8EAPv/AwDc/wQABAADANri8PDD/wIA8P8FAC0ABQAs4frv9P/8/9P/EQDZ/jjy8//9//L/CAAXAAIAmAA28u/////6/wQAGQAIAAgA//////r/bP8X8u//AQD7/wcABwAAAEkATfLx//T/+P8IAP3/BgAYAAMAaP8y8i8A+f/z//X/6//6////CQD4/wIA/v8EAOP/CADiADzy7/8BAPr/CAAWAAIABgD7/4cJ9fLo////AAACAAMAAwAVAP7/MANc8vj/9P/l/wcA/f8EABEABwAkAP7/PwVB8uf//f/u/wMA/v8GAAEAAwAQAAYADwAAAA4A9P/s+WrwDgABAAMABwAGAPv/JwD8/w0A/P/Y//r/uv8JAPf/BQAQAAUAX/mC8Pv//v+A/wQAAgAEADMABQBc/zny9f8DABAACQATAAEABgD7//3/+v/++5rx+v/q/wsA+P8AAPr//f/9/+//AgD4/wwA9/8EANT/AgAuAAgADQANAAgAAwAGAAAA2/zO8fX////5/wIA/f8GAAgABACP/efx9f8AAPT/BgAJAAMAr/lw8PT/AQAKAAYAFgD//wf3LvQkAPr/AgD7//X/BQDk/wIAcPUH9Pr/AwAJAAUA///6/93ye/D3//7/yf8DAAYABQATAAYAMQD+//f//f/9//z/UvUQ9OH/+v/5/wcAJfWs8xUA/P8EAPr/2v8BAOX/+f/6/wUABgAFABEABAAe9Znz9P/8//L/BgATAAMA0vRk8/b/AQAAAAQAGwAGAPv/+v+C9NXz9f/+//n/AwAHAAIAivTk8y8ABAAFAPv/5//+//7/+v/y/wIA+//7//P/AwD3////6PN98/r///8MAAYA5PNi8vz/AAD5/wsA7/8QABAAAAAVAPb/AQD5//r///+p81vz8f/4//z/AAAFAAUA2/Nu8+z/+P/2/wIADgALAAEAAgD5/wUACAAFABQA+v/U87jz7//2/wcACABn9M7z+f////n/BQANAAAADfWu8/H//P/z/wYABwADABUA/v8p9MjzGAABAA8A/P/t//r/+P8GAOH//f/5/wIA//8DAAkA//8JAAYAvPSJ8x0A///0//7/EfRW8vb////7/wIABAAEAAgA//8n9JLy+P////b/BAAKAAEAMPQ08uv//v/8/wQAAgADABgAAAAs9B/y9f8BAPj/BAAQAAIABQD8/y/0tPP6/wAAAwD+//3////6/wQABQACACf0h/P6//7/9v8DAAgAAAABAAYABAADAAgA/v/6//v/sO3D8fb////4/wMABgACADLutfHu////AwAMAAUAAwDw/w4AEwAEABkA/P8BAPr/+v/8/wYA/v8AAPn/leu28e///v/3/wQA/P8GAAgAAwCP7dHx1f///yQACQD68UbyEgABAAUA/f/1//r/+v8AAPHxY/L1//7/4/8FAPf/BgAFAAQAFAD//5LxrPHz/wIADwAKAA8AAAAk8yTz9f/+//r/AwAHAAQA//8EAAUABAAQAAIA///6//j////+8hLz9f/6//7/AQADAAMAAQAGAAoAAgDZ8sTy7v8AAP7/BQAQAAMADgD9/93y8vLz//3//P8BAAkABwDh3Lr89//2/wAACQAHAAUA3NzH/Pz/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//8EAAkAEwALAAcAAADy//n/Z/NaCf7//f/5//3/AQAFAGjzXgn6//3/BQAGACbyKgn2//3/DwAHAA7zpwj+//7/BQAHAJnyogj8////AAADAAEAAQD28roI+f/9/wUACQADAAAAr/KpCPr///////z/+/8DAAYACAA8Fp3+9/////f/+//u/wAA7v8EAP7/AwAHAAkACgABAC4AAAAFAPz/DB9c9fr/8/8DAAwACN5f/Pz/+v/9/wMABQAEAHDitfz6/wAAAQAGAEXhXQAIAPr/9P8CAPj/BgACAAEABQD8/wQABQD5/wQAAwAAAAYA/f/Z5Bv+BwD+/wMAAADw//z///8CANfkD/78//3/AAAEAO3k9f39//z///8GANbii/wHAP7/AAD6//j/BgD0/wAA/f8JAAcAAwAGAP//pORC/vn/AAD//wYACQAAAKTkKf79/wMAAwACAAIA//9X3l/9CAD1//7/+v/w/wAA9P8OAA7do/z8//z/AAAIAOHgxAAEAPz////+//r/BACD3kL96f8CAPr/BwAJAAMADQD8/wcA+/+o3jL9+/8CAA0AAwD8////1t5G/Pv//f/+/wMABQAGAJjdZf3+/wIAAwAEAAEA/v/W3df7AAD4//3/BgBKGnEB/f//////CAAHAAoAfByLA/r//P8EAAYAeBz1Avz///8CAAUABQACAEUclwL7/wMAAAAFAAwACgADAP7/+P/4/3Ic8QL///n/AAAHAP8a3QH4//r/BgAJANwiS/z6//3//P8CAPr/+v/2/wAAEwAJALwgO/39//n/+/8BAP//BQAEAAMAtiBJ/fz/BgAEAAQABAD6/y8hD/z+//3/+v8CAAQAAwAbIS/8/f/7//v/AQD6/wcAAQAHAAUAAQABAPn/EyFN/Pv//v/z/wUAAgAMAAYAAADRINH7BgD/////9//4/////P8DAP3/CQAIAAMAjiAB/Pf/9P8EAA4AAgAAALIg3vvw/wgA/v8EAAcABgD6/wQABwACAAUA/f8AAPj/BwD4/7kglfv7////AAAFAAQA/v8+Hzr8/v8HAAIAAwABAPr/miC5/fr////9/wQABgABAHMg5v33/////f/8//v/BAAFAAUABgABAAcA/v9dH7L9+f////j/CADy/wQA//8EAAUAAABlH2D+DQDx//3/9/8LAPj/CgDf//j/CwDw/wwA+/8KAPr/EQADAAQA+v8IAJYf+f0TAPz/CQDw/wUA/v/z/wAA7/8FAPT/CAD9/woA9/8CAAAABgCNHx/+AQD5//j/BAD+/xAAFx84/vv/AQD+/wEABAAEAAUA//9IHz7+BQAAAAcA+f/6////9/8EADAfV/76/wEAAAAEAAQA///QHmT+BwDz//z/+v/0/wkA//8JAPb////9//3//P8EAA4ADwAFAP7/AwD1/+keSP77/wEAAgAFAOEeTv77//z//f8BAP3/BAABAAUABQADAAUA/v+9Hkz++P8IAAgABwACAP3//P/3/5oedP74/wsAAgAGAAwA+f+WHmf+/f8FAAIABgACAPn/sx5r/vn////8/wUAAwAIAAQAAAAEAPz/cR6g/vr//P/9/wIAAwAFANQfCwECAP3//P8CAOweVQH5/////v8HAAgAAQBBIvT4CQDz//X/BgD4IQX4+f/9/wIABgAHAAQAkSAV9////f/3/wEABwAEAJfddff2//r///8FAPr///8EAP7//f/+/wMA+/8FAP3/9//7//v/BAAFAAcA/v8CAPL/AgAOAAUAmt1b9/v//P8AAAUAAyG/9QsA/v/6//7/dSAY9gMA+v/1/wMA+f///woABgABAAcACAD//9cg2fb7//z/CgD+/wAA+//c//f/DgASAP//CgAJAAAAxxrr/P7//v/6/wUAAwAGALsa8/z//wQAAgACAAEA/P+uGvP8/P8AAAAABAAFAAAA5hnL/fr/DQAFAAQAAgD2/xwdCvz7/wAAAgAGABgdEfz8/wAABAAFAJIccPwDAPj//v/8//b/CwDKG+n9/P/9//3/BgADAAIAzRsC/v3//f/8/wMABQADAMQbBP79/wIAAgADAAMA//8/G8P8/f/8//L//P8AAAYABwAIAA4AAwAGAPr/Qxup/Pf/AAAFAAUAtBpO/QQA/v8CAAQAAwD///j/8f8CAPz/CQD///3/+v/k/wQABAAFAAAADQAMAAkAnhpO/fj///8FAAgAtRrQ/fX/9P8NABUAqBrB/fH/9/8PAAsAexm4/QYA/f8BAPz/5P8CAAIABQAGAAEA/v8JAAcABwCDGcf9FAACAAwACAAOAPP//P/5//z/AAD8//n/7//2/+r/DwD5/xUAdBgn/f3//f/+/wIAAwAHAFYYAP38//3/AAAIAIwW9/v9//b//f8AAA8WA/sLAOT/9v8QAP3/CwDIHIb3/f/7//n/AAD9/wMACQAIAPAcq/f5//3/AwAGAMwcjvf5/wQAAwAEAAIA/v9HHBr4/v/5////BQAcHCr4/P8LAAIACgAGAAYABQD9/wIA8P/4HCH4CAD5//z//v/8/wIA9f////z/BADlHD74EgDz//7/+v8DAPz/9f/8//b/DAD//wYA+v8BAPQcFvj9//z//f8EAAQAAQDgGgX5EAABAAoA+f/7//7/7/8AAPz/+v/4//3/9P8FAP3//f/t/wAA9f8HAAUACAAjAAcADAD//wMA/v9qHIL4+f/9//3/AQABAAQAXRx9+AcA+//0/wIA/R2k+vz/8v/+/wEAAQAPAPgdqvr8/wkABAAGAAEA///mHfj6/P8CAP//CAAEAA0A//8FAAkACgABAAQA+/8FAAYABQAFAO//gR1r+wkA/f8DAPb//f/9//b/DABnHaX7/P8AAAEABABIHbL7///3//7/AwDsFpsB/P///wAABgAEAP7/3haTAf3/8//9/wUAAgAIAHAXEQL2//r//v8FAAUABABpF0AC///5//r/AwAAAAIAdRdgAgYAAwAGAPn////9//H////4/woAAQAFAHIXSQL7/wAA/P8NAAkA/v/0FwwC+//9/wAACQAIAAcAAgD8/x8Y3wH4//j///8DAAMAGAARABoAEAAoAP7/1P/x//L/LBg0AgMA+v/8/wAA/v8EAFYY6QH0//n/9P/+//f/AQD6/woAEgAQAAgAAQAMAPn/YBjJAf///f/6/wMAAAAEAAQAAQAnGNABAgD5//z//v/6/wUAfRcHAf3/+//8/wMA+P/5//n///8AAAQAEQAKANkXQQH5/wAA+P8KAAIAAgALAAQADQD5/58Y6AH9/wQABAALAAUA8/+NGPAB9v8KAAEACQAHAAcAfhewAgAA/P/3/wUAAAADAM0XpgINAPv/AAD7//r/+P/3/wYA2xd5Avr/5P/7/wwABAANAOQXcgL9////AQAFAAAA///2F20C/P/5//f/CQAJAAIACBiQAhAA6//r/xIAAQACACUYegIIAPD/9v8OACIYbgIRAPL/BwD2/wAA9v/w/woAAQACAPP/CwDw//H/BQAYAP//CQBNGLYC+//w//n////5/wYABAAHAAAACQAFAAUA0hfHAgsA9f/1/wgA1hfuAv3/+/8CAPn//P/7//v/EwDTF7QD+P/6/wYACQCtF78DAQD4//3/BAC8F8gDAQD8//j/BAABAAIA1hf/A/r/+/8BAAUAzBcSBP//+f///wAA6Rzd/vT/CgABAAYADQD6/78c8P73/wcABwAFAAMA/f+HHBj/+//6//z/BQAGAAYA4ByQ/wAA+//7/wEApRyd/yYA//8BAP3/+/8AAPn/+v/p/wIA9v/9/wAABAADAAEAAAAEADQe8P77/xAABQAFAAQA9v/QHWj/AAD3//v/BgC1HW3//v/9//v/BgABAAIAsR10//z//v8AAAcAQB2y//z////5/wUAAgAGAAcA/P9iHXv/8v8AAPb/CQANAAUACgD7/4IdC/4JAAUAAgD+//3/9P/y/wUA9/8UAF0dJf79/wAA9/8HAAUACAAGAP3/Yh0s/gsA/f8GAAAABQD7/wEA+f/p/wIAAwAEAIQdW/4AAO3//P8EAAIACAD8/wIAyh0+/g8AAgAHAPr/AAD6//T/AgB5HfD9///8//v/AgABAAIAIh7I/f///f/5/wAA+/8EAAUA/////wIA7B3K/RwA8//2//3/9/8EAP//AwD8////AgACAAscWP71/wMA/v8DAA0A/v8EHFb+CAD4/+z/DQBxGt//GgD9/w0A8/8LAPr/9f/6//T/AgD8/wMA+/8PAPv//f/2/wYAdhqw/yQA/f8jAPn/3v/7/9v/DABcGsj/+/8AAP7/BwADAAIABgD7/z8alv/+/wEAAQAEAAMA/v8hG13+8f8AAP7/BAAMAAYAChoy/w8A9//y/wcAdhmr/wMA+//+//v/AgD8//f//f/u/wMA+f8GAJYZvv/4/wAA/f8DAPv/DwALAAMABwD//wIA/v+RGdn//f/8/+r//f8EAAQAhhnp//r//f/7/wIACAADAI0ZAAAXAPn/AwD4//r//P/1/wEA8P8OAP3/AAAHAPX/BwD+/wAA/P/5/////P8HAPr//f/9/wUA8/8DAAYABgBNGff/+P8GAPz/BQAMAPf/FxlnAPj////8/w0ABgAIAA0ABwAEAPr//f/z/+UYAAD9/wEAAgAGAAAA/P/kGCUA/f/7/wAABQDaGOf/+v///wAADAAJAAAA3RjZ//n/AQACAAcAAwAAAOoY8P8GAPn//P/4/wMA/f8HAP//BAD7//r//P/5/wYA+P/+/wAACAD4/wcAAQAIAAcA/f8IGa3/+//9/+f/AAD4/wQAAAADAAMABgAJAAYADQD7/1Ea4/7//+L//P/9//b/AQDy/w4AAAACAAcAAQACAAgA+f8HAAcA//8IAA4ABAABAEcavv7+//j/9//0//r//f/7/wMAAAASAAUAAQD8/wIAAAALAPkZ4f75//T/DwAhAP//8//wGdv+/f/8//3/AQD+/xAABQD9/yQZT/8AAP3/+/8BAP7/AwAcGU3/+P/9/wMABgAOGUj/8f/7//3/BAAFAAUADwAEAA8YHP8BAPP//P8FAP3////8/+z/CAD8/wIA+v/1//3/+f/y//f/AQD9/wkACQANAAUAHgAEAAkABwADAPQX+f78//r/+P8CAPv//v///wMABgANAP3/CwABAAQAEQAHAAMA8P/5//b/1hfw/v3////3/woABgAJAAYA/P8SGDL/+//6//3/AQD6/woAAwACAAoA//+fGIX//P8CAPr/EQADAAUABAD+/30YpP8wAAEA7f/7/+j///9ZGK7/GgD8/wEA/f8GAP7/AAD9//D//f/4/wIA6//7//v/BwAFAAoALRii/wQA+v/9/wAAERjF/wEA9v8FAAYABQABAAUA+/////v/+P/9//z/AwD7//f//f8DAAMAAwD//woA8//y//z/BwAEAA0ADhil//z//P8BAAYAzRfs/wEA+//1////BAAGAMUYygD7//////8DAAYACQD7/wQAAgAKAAUA/f8DAPf/wRjEAP///P/8/woAxxi/AP3//v///wMAixisAPn/AQD9/w4ABAD9/34YhQD+/wQAAgADAAIA/v+LF9b+/f/n//7/DgACABQAxBmd/gIA+P/2/wcAnxlp/uz/9v8MAAwAphlw/vb/AAABABAABgAKABMAEgAFAPz/+//9/wMA9//8//f/9P/0/1wZcv79//z//f8AAPr/BgAAAAYACwD//yIZmf79////+/8DAAUABAD3GGv+DgD+/wEA/v/7//z/9v8DAOYYh/76//v/AQAGAMQYgf4BAPz/9P/9//v/+P/q/wQA9P/7/wIACAAHAAgADAD+/xMABgCKGGn+/f/3//z/AgAEAAUAGxj9/fv//v8AAAQABwAGAAIA/f/7////Axjf/fr/AAABAAcACwADABAACwACAPf/zhfu/ff/AgAIAAYABwAAAFUYaf4BAP3/FwABAAMA//8BAPr/2v/7/wMADABHGGX++P/w//z////+/wYA+/8AAAUABgAFAP7/BgAIADQYYv75////9f/z//D/AQAMAAsA/P8CAAoA//8JAAUAFxhj/v7/+f/y/wAACgAIAFUXS/78/wAAAwAQAAYA+//6//j/Qhdk/v3/AgAEAAMAAgD9/5IWT/4BAPn/+/8EAJEWpf7w////AQAFAAkAAQAEFt3++v//////AgAGAAQACBfLAPf//f/6/wYAAgAHAAsA/P/7FqQA+/8CAP//BgAHAP7/vRZW//7/9P/9/wUAtxY///b/9v/+/wMAAQAJAP3/BgACAAwAAwAGAAcABABIFa//+v/+//7/BQAIAAAAbhXF//P/+/8BAA8ADQD9/0QVlgD+//n//f8BACgVuAD5/////P8CAAcABgD4/wIA/P8GAAAAAwAMAAkACAD0/8IUoQAAAPn//P8GAKgUjwD9/wEAAAAJAAcA/P/aE2oABwD3//3/+P/6//3/+/8BAPv/CAAAAAYAAhQ+AP3/8v/7/wYA//8QAAMUTAACAPf/6/8IAP3/BQAeFCsAAAD4/+f/CAAAAAsAAgADACYULAD8//7/7f8LAAEABQAOAPv/LBQbAPn/AAACAAgABgD8/zEUOQACAPn/+/8EADUUIQD6/wYAAgAEAAYA+f9HFCgA/P8BAAEABAACAP3/URQ7AAYA///8//f/+v8FAG0UPQAEAPf//P/2//j/BgABAAUA9//+/wAABAAFAAQAWxQsAP7//P/8/wcAchQDAPz/AgD7/wcAAgD//3cU9/8DAAIACAD5//z//v/1/wYA+f/+//r/AwAFAAoAaBTv/wYA+v/7//n//P8BAP3//P/7/woAAgAEAEMU7//5//7/+f8BAAQABwAJAP3/JxVz//n/8P/7//z//P8AAPr/BwD+//z/9v/+//3/DgAFABIACQABABMA+P//FHL/+//9/wEAAwDiFG3/+//8//z/BACPFLT+/f////z/AgAHAAUABBNNAB0A5P/6/+v/+f8CAPz/DAD2/wUA+/8MAPX/DAAIAAAA/hPu/vz/AAD4/wgABAACAAkA/P+fE2r/AADw//P/EQAAAAoAkhN6//3/+f/6/wAA/v8PAIATi//0/wQA/f8FAAIABwAFAP7/ZBOp//b//v/z/wkA9f8UAAQACwAJAAMABAD+/xAA3/8/E/P/+f/w//v/AgAGABAA+/8LAAUA//8BE24AAQD5//X/CADXEnYA3/8PAPz/CAAEAAUABQD+/xoA7v+gEiMB/P////3/BAAHAAAAwRV5AP3/AQABABAAAgD9/+cWaQH3//v///8HAAoABQAuBgoJGgD6/+L/BQD9/wYAfgR+C/j//f/8/wIA+//6//r////9/wIA/f8HAO7/BAAUAAIACQAFAAQA/f8JAP//jwRwC/z////2/wQABQADAAkA/v//BrsMAgD7//z/+//z/wkAWAgHDfT/AgD//wIACQAAAEAFXA/r/wQA/f8DAAkAAgAVAPr/kgVsDzsA/f/t//7/uP8AANQJqQ/v//r/6/8FABAABAAKCp0P0f///+7/AwAqAAYAEAD9/////v+OBqoPmP/7/2sABgBLC+0PJQD6/93//f8IAPv/5P/6/+D/BQDx//3/8P8CAOj//v/z/wcAIwD//y8ADACwCtgPJgD7/zIA//89APb/1P/5/9H//v/a/wcAy/8DAP//AwAQAAEAAwAEAPMJ1w/r//3/+P8EABIAAwBzC9QPEAD2//H//P/d/wIA9v8EAO//AgD3/wUAKQAFAHUM8g/T//7/2f8EACMAAgCYC/gPt//+/wwABQA/AAAAqQOvD/X//f/u/wIABwAEADMCWw8AAPz/HAD7/w8A9v/4////7f8IAOn/BADn/w8A/f8HABQA/f8KAPr//P/+/8QDiw73//v/8f8GABMAAgBhCuoNAwD8//j/+v8EAP3/+/////L/CwDn/wcAGwAEAJcOPQ7z/wAA7/8GAAUABAAKAAIAHAD8//X////7//z/zw5ZDuj///8LAAUAGQAAAP4OWA7m/wIA+P8CAAkAAgAqDx8O5/////P/AgAjABAAIwD8/wQA/P+HDzQO4f8CAPT/BQAaAAwAEwD3/ycQeQ78//7/8f8EAAoAAQBVEHgO9v/+/+L/AwAQAAMAlBCODvj/+v/v/wMA2RChDiUABQAGAP3/9v/7/wwQwA4DAPj/+P////z/+//o/wYACwAFAAoA/f8AAAUABQABAKES5g4+AP//8//+//3/+//P/wUADxP2Dvn/AAD6/wQAAwABAM4SCw/r//7/4/8CAD4ACQACAP7/fBETD/X/AAD4/wIABwAEABQA///bDo4PQQD8/wsA/f/R/wAAAAACAOj/AgCxD8sPwv/+//r/AQAMAAYAPAD+/+IR2Q/v//z/wv8DAPz/AwA8AAEACRVDD/X//P/L/wQANgACANgUSw/d//z/FgAGAAgVFw/r/wEACwADAPgV9w4JAPr/+v/+/+P/CAB9F0YO6f/+//j/BAAQAAIAWRhuDvH/AAD//wIAkRq8DuT//f8HAAoA//8GAAYABwAKAPn/DQD7//f//P8iHfkO2v///xAABQAiAAIAnRpzDvn/+//b/xMAIQD4//Ia9w30//z/8/8DAPb////2/wMAJgADAGQf1Q31/wAA/f8CAAAAAwAGAAAADCGXDdX/BADk/wkADgAHAA8AAgA1APj/AAD8//z///8WIH4L2P/v//7/AgAOAA0AAgALACkACgAEAPT//v/7/8ogrwoKAPf/4P8RAI0gtgr///n/6/8MAPX/DQD0/wUACQADABEA/v/+//j/kB7qCfj/+v/4/wUADwAGAH0e4Anx/+7/8v/9//r/+//4/wMA/v8IABgABwAKAA4ACwAFAB8ejQn3//j//v8CAAYABgBmHu0J/P8AAPv/BQAJAAAA5h1WCf//+//8/wEAvh01Cen/7v/7/wQABwAAADwd6gj0//7/CwAMAA8ACQATAAoACwD//xId3Ajj//n/7//1//P////p/+v/8f/4/xEAFwAgABIAAgAIAAcA+v8NAAEADwAKAAoAAgBpHYcL+/8CAAkABQADAP7/3xrICh8A+P/7//7/+f/1//T/+v/9/wAA9v8LAPX//P/LGsMK+v/3/+//AgAOAAcAsRyOCPH//f8BAAQACgACAIocsQgMAPz/CgABAOD/7//v//P////3//r/BAABAAcADgAKAEcYzQT9//X/+/////3/BQAHAAEAMhi+BPb/AAAAAAIABQAFAAgA/f+AGNUE9/8AAAEABwADAPz/DRk1Bez/9f8CAPr/+//9/wAA+//5//3/AwARAAsACAD+/wUACgD+/wgACwAEAP3/MhlqBfv/AAAAAAkAAwABAEkZhgX7//j/9v8GABoADgACAPz/Qhl9Bfz/AAD+/wUAAwD//4MZ6QX3/wAA/f8GAAYABAAHAPz/lBnwBfz///8AAAMACQATACEZZwYJAP//AwD7//b//f9uGVEG9v/5//7/AgADAAMA//8LAAgAAQB3GVUG/P8AAP3/AgALAAMADRoSB/n////+/wYABQACAA0bZwfy//z/BQAHAPz/AgAAAAQADQAMAP7/9P8GAP//QhtACPr/+P8AAAYAjRvgCP//9//9/woAmhvSCPf/AAAAAAIABgACAFIbdwb7////AAACAD0byAb9//7///8FAAIAAABbGrIG+v/8//z/AAD8/wUACQAJAAgAAwD7//n/NhlqBvz/BgAFAAkABAD5/0sZfQb6//7/BAAIAAUAAQBaGZcG+v8AAAIABgADAP7/QxmyBvr/9v/+/wMAAgAJAEoZvwb6//T/+/8EAAMACwAHAAQA4xmtBgAA+//8/wAA0hmhBgYA/v8GAAEA/P/8//j/AgAgF8oEAgD7//n/AQD//wIAFRfJBP7//f/9/wMAAQADACUZzAb7//3/+P8GAAwACAACGdAGAQD3//r/AwD9/////v8HAAQAAgD2GMMG/f8BAAIAAgDIGIMG4P/6//z/BQAJAAcAEgAEAAoA//8CAPz/rRi5Bvf//f/+/wQABgAGAAUA//+2GF8HAAD5//3/AQD7/wgAAwACAM0XJwb8//7/8/8EAPf/BQD6/wgADAD+/+MX2gXy/wMA/f8GABAA/P/dF8wF+f8DAAEAAgADAAAA6BfaBf7/+////wQAZxf5BPr///8BAAoABgD+/48VHwQHAP/////6//X/AgAEFSUE+f/6//3/AAAEAAgAAhUcBPv/+f/9/wAA6BQSBP7/+//8/wQA3xQRBPv/AgACAAMAAwD9/9UUswH7/wAABQADAFMUCAIBAPf//f/2//f/EgAHAAIAIBQ0Av7/AQACAAQAChRIAv//+//+/wIAARRXAvr/AAD//wkAAgD//1AURAD3//v/+P8DAAIABQAGAAEAWxSJAPv/AQADAAYAAgD7/5YTCQH8////AgAJAAUA/v+AE0MBBAD7//f/+//7/wgAdxNGAf3/BAADAAYAAgD5/4wT5QH9/wEA/v8EAAMAAACME98B///6//v//v///wcAQhOTAf//+f/9/wkAOhOUAf7/8//7//7//v8HAAMADAA0E8YB/f/+/wIABQBYEl0B+//0//j/DgABAAgABwADAE8ScAH7//v//v8DAAUABQAvEqEBBAD6//r/AwBAEooB/P8AAP//BgACAAEARRKTAf3//v8BAAoAAgAAACASywH8////AgAEABESEAL5////AAALAAgABwADAPb/GxI5Avv/AAACAAYAAwD+/ysSWgICAPn/+/8FAB0ShwL9//n/AgAIABwSQQL9/wAA+v8RAAcAEAAFAAEA/f8HAAAACQAHACkAAwAGAAcAAwABAPn//f/9/wIA+v/3//L/BAD8/wIA8P/5//v/AQD1//n/9f8DAPr/PxMkAv3/AQACAAUALBMlAgcA9v////7/+v8IAPz///8zE/cB9//3/wEABQAvEz4C//8EAAUACwD///f/QhNWAvr//f///wkAJRNRAgMA9f/9/wMAPhNOAgAA8//8/wEA/f8MACsTYAL7/wQAAgADAAIA//8nE2sC/f/7//3/AwADAAMANBN6AgcA+/8AAPv/+f/5/zQTjwL///j//v8NAA8TLQP7/wIA//8IAAQAAgADAPz/WhN8AQEA+v/9/wgAhBIXA/3/AAAEAAYAAQD+/3gSIQP5//f//v8IAAsACgBNEqYD+f8EAPz/BQANAAAAQxLjAwEA+f/7/woAKBLqAwMA9f/7/w0AThLSAwsA+f/+//z/+f////r/CQDyEUYE/v/6/wEACAD1ETME/P8CAAAACAAEAAEAzhFVBPr//P8CABUABQD0/+IRXwT7/wAA/v8FAAIABwCxEYAEBAD6//r/BQC7EVAE8////wgADQD+/wsA/P8EAP3/CwAFAAEADQDt/54P4gH9/////v8GAAEAAACZD8UBAgD8//j/BgBw/uANyf/3/yYADgARAAIAAQD9/5/huwP5//n/9v8GAP//DwD5/xIACwAOAPz/BwADAAYAIADy/wYA+v8BAPn/DQD1//P/9v/0//3/S+ElBA0A//8MAP7/+f/7/+r/AwBw4RcECgABAA8A9v/6//r/8f/+//z/CgD5/wEA/P8GAAYABQC+4EwE9v/2/wEABQAu4TEEBAAAAAQA+P/4//7/9/8GAAAA/f/5/wAA+P8NABAABgDj4FEE+P/1//n/AQD3/wcACgAJAAsAAABg4RIE9//8//z/CAAJAP//DSMJCvf/AADg/w0ADQD//xojIwr3/wAA/v8EAAYAAwAIAPz/sCIlCvL/+//9/wMADQAGAAIABQAFAP//7iE6Cvv/AgD1/wAAEwAFAMEhWwoOAP//EQD5/+f/+//4/wIA/f8EAPX/AwBD3s8LEgD9/wcA+//s/wEA6v8JAAIAAwAGAAIAxt4uC/n/+//6/wMAruDQCgEA+//3/wQAnuDOCgYAAwD///z/BQD6//D//v/+/woABgADAE3gtgr7/wIA/v8DAAkAAgABAP7/QOCgCvf/AAD8/wUACQD+/+DgvQr9/wAA/v8EAAMA///I4McK8P/0//3///8DAAYA//8EAA0ABwDY4MYK///7//v/AQADAAcA295SCv///v/y/wEACQADAK/eSQr1//r///8DAAcABQCj35EK7//9//3/BQAKAAMAst+WCvX//f/+/wYABQABADffbQrr//n/9f/2/+P/9v8OAAoABgAJAA8AAwD//wYABgAFAAoAAwANAP3/ct+MCgUA+f8EAAEABgAGAAcA/f/x//T/DAAAAOj/9f/W//X/9/8DACEACgAGAAkACgD9/wQABADv/wMA/v8FAAQAAwCK334K/f8CAAcABAD///3/WN44CvH//v8HAAUABN4uCiAA//8RAP//1//+/+LdKgrh////MgAKAAIAAgD3/wMADgAFAAcA/P/+//v/+v/+/wMA/f+g3R8K9v8BAAAAAgAGAP7/kt0eCv3//f/8/wUAAgABAILdIQoIAP7////8/+f/+f8EAAoABwACAAIABwAIAP7/od0pCvj////+/wMABQACAGfdGgrm//7///8BABUABQAHAAYAAwD//0LdFgr3/wIABAAEAPX/BgAMAAIAEAD7/2wOoPXt//3/9v8KAI4NcPb3//v//f8JAAoA//8gCu72+f8BAP7/AgAEAAMAZgfX9vP//v///wIABAAEAAUA//9wBQQH+v8CAAIABQD+/wYACgAIABAABQD3//D/AQD9//r///9SBe4G+//8//3/CgAHAAsA/f/2/3EFKAf///v//f8DAEgFOgf6//3//v8HAEMFLAcOAAkABwD+//b//P/9BDgH/P/+//v/CAAIAAYAAwD+//AEPQf8//3/+/8CAAcABQD6BBwH/v/9//3/AQABAAYA9gQsB/7//f/7/wUAPQVjBwsA/v8BAPz/9f/9//P/BAAmBVwH7f/4/wUABgAXBTUH8P/6/w0ACAArBSUH+v/9//3/AQAFAAUAwwRcB/v/+P8CAAgAyAROB/v//P///wUABAADAMsELgcAAPz/9f///wIABADdBFMHAgD6////AQDgBGcHAAD2//P/DQAFAAIA7wRYB/v//f/4/wcACwD+/9YENwf8/wEAAAADABwFewf4//n/+/8EAAUABgD4/wsACQABAAcA/f8lBbEHAwD7/wkA9/8AAP3/+/8CAAMA/P/t/wEA/f8DAAkABgD7/wAA+//7//T/BQADAAQACQABAAQABAClBKQH+v////3/BQCtBKgH+//9/wcABgDSBJQH+f///wEAAwD7/wIAAQAFAAQF5Qf7////+f8EAAYAAgD4BNIH/P/0//v/AQD//wQA/f/8//r/AgAAAAcACwD+/9cE7wf5//7/+v8FAAUABgAFAP//EwXXB/T//v/8/wIADQAFANr8KQL8/////v8EAAkABADP/OED+//z//7/BgCk/GsGDgD//wsA/P/5//r/9/8BAPb/BQDl/CoC/f///wEABwACAP7/z/yLBfz/9f/0//j/9P8RABEAAwAMAAgACgABAF79qgXx//j//P8BAAQACgAMAAQABAAFAAIA/v86/YAF+f/7//j/AgANAAYADAAYAAcAAgACAPj/+//w/479ewH///j/6/8IABEAAwD+/H8FAQDz//3//f/1//3/+f8GAAAABgAGAAgA8fw0Avr//P8DAAUA+vxCAvn///8HAAUAFvtPA/n/AAD+/wgADwAEAAMA/P8k+0kD+f////z/AgAIAAQApfx5Bfn/BQADAAQACAD8/+X8PQL6/wEAAwAGAAIA///f/FIC///6//r/BgCC/G4F+//4//f/BgAMAAUAhvssAwsA/P////r/+//9//n/AwBB++cC+f////3/BwAJAAIAhPyRBfj/DQAEAAQABgAAAAQA+v89+0IDEQD7//b/AQD8//v//P8GAIX7SgMBAPT//f8FAP//BQB8+/YC+f8BAAIABwAFAP3/bPvuAv3//P/2/wIA/P8GAAIADACwCKT9AgD5////+f/y/wkACAABAIYInP0LAPr/9v8BANMId/39/wAA/f8EAP//CgADAAIABgD7/30Irf30/wcABAATAAUA//////X/wgdx/vr/AgAPAA8A/P/z/wIIlP///wMACAACAP///v+tB+L+DgDf//v//P/x/w4AAQAMAEMLAPzy/////f8EAAUADAAIAAkABAABAAcA9P////v/5grV+/T////2/wQA+v8LAAQACAARAAAACQD0/3EJZP36//////8GAAUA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AAACAAcAvfEpBPn/8P/m/wAAAAAGAAgABQAOAP7/CQAIAI3xXgTx//f/EwARAPz/BgABAAQABgABAAAA9v8E8f4EEwD1/wsA9v/+/+f/+P8JAAUAAAADAA8A9v8KAPP/BgD4////OfGVBO3/BwABAAQADQD2/2LxeQT5/wgA9P8FAAQABQD3/xQADQDn/wsA+P858dIEEgDl//b/AAAFAAYA8P8VAMzwUwT2/wMAAgAFAPrvKwX7/////f8FAAQA/P/R8NMEAAD0//H/9//7/wsA+v////f/BwAFAAEAAQD+/wQAAwD9/wUABgAIAP7/DgADAAAACQD6/wAA/P8T8M8E+////wQABABM8G4FCwDi//P/IQDg7zcE7P/5//X/CAAGAP3/BAADAPv/CgAEAAcADgD+//bvNQUCAPj//P8KAIHwbQT3/wMA+/8EAAIAAACr8DgFHAABAAEA/v/X//b/9P8JAAkA+/8IAAQAAgAHAFPw8wTw/+3/CwARANjuiwP4//T/BwANANruagP6//b/BQANABnuqAP4//7/DgAEAO/v2AEBAPv//P8EABnwyQMOAP7/AgD+//H///8O7wUE9P/x////BQACAAUAxPNeA/b/BQABAAIABQD//xv0swL9//v/+/8DAP//BAAJAAwAH/TVAv7//P/2/wIA/v8DAAQABAD6/wMA/P8JAAUAAgAKAPr/FfT7Afj//f/c////FAAKAAEAEQD3/wYAJQAGAPr/9/8EAO//rfJkAv7/9v/7/w0ALfQzAvP//f8FAAQACQACANrzSAMCAPr//f8BAGH0jgL6/wEA//8KAAIAAQAJAPj/hfMuAgQA+P/7//r/6P8FAAkABQAKAPz/svOPA/j//v8HAAQA9/NbAvj//f8DAAkABgACAPHzbwP7/wEA//8FAAYA/v8M9BwD+v///wQABQDy81QD+f//////BAADAAMABwD9/wj0+gL7////+/8PAAEABgAJAPr/DfQtA+///v8AAAsAAgADAPnzIAP7//7//P8FAP7/DAADAAMACQD8/w30kgL7/wIAAQAEAAYABAC48WMEDgD8/wUA/f/+////+/8DAPL/AQCS8lsC9P8EAPj/CAAAAAQAAfJABPf/AgAAAAIACQAAAMLxMwT6//7///8DAAMAAgD28UQE/P8BAP3/BQAEAAAA3/FFBAYA/f8EAAAA9v/+/5LgcQv4/////f8FABUABwAj4ioL7P/4//z/AwAFAAYAVeLRC/j/+f8FAAcAOOJsC/j/AwAOAAQAAAD+/xLiTQv9//7/9f8HAAkA//+e4ecK+v////3/AQAHAAUA1uENC+//+f8IAAYA4uEKC/r/AwAKAAEAAAD9/2Dj0AsXAP3/5//4//v/BwCo48wL/v/8//r/AQDU47kL7f/2/wkABwAx47ML7f/8/xsAEgAIAAkACwD8/+7/9v8c470L+P/9//b/AQAKAAUAKePPC/z/9P/8//7//P8GAAUACAAb4+EL+v8AAP3/AQAEAAQADea5CgwAAAD8//X/8f8JAPP/EAD4/wIAAAAEAAYAAQAKAPv/zeUfCwsA+P8EAAAABQD6//r//P/8/+n/9P/+//3/BgACAAsABgACAPX/BgD8/wcAAAAGAPfl2QoBAP7/7f/0/wEACAD7/wQAVubJCggA8P/4/wAA/P8HAPr///8BAAsAHOYNC/D//f/9/wIABQAMADXm/Ar8//H/9f8AAPv/BgD2/wEA/v8GABAADwAY5gAL8//9//n/BQAHAAUADQD//8TlXwv5////9v8FAAcAAgDO5kkKAgD2//b/BwD7/woAbuakCgEACAAHAP//AAD+/2nmJgr8/wMAAAAHAAQA/f+Q5ooK+f/6//T/BQD+//v//v8EAA0ACACo5mYK9//9/+P/EgAGAAQAFwD3/wTnDgr3/wIA/v8GAAcAAwAEAPr/7uY8Cvz///8AABAABAAEAAYAAAC+5loK/P8BAPr/CAADAAAAxuZgCvj/AQAEAAoAAwD8/+Dklw30//7/9/8DAAgAAgAd9L8B9v/7/wAABQAHAAcAWfBr//n///8DAAwABwAFAAkA/f/2//r/6vW9//H/+v8NABMAAAALAAcACwAOAAUABQD6//r/7v+P8J0B/f/9/wEABQCX8D8A+/8CAAUAAwC+8H8A/P8BAAEABAACAAAAI/TMAfb/+/8CAAQAT/dt//v/+/8CAA0ABAADAHb4dv33//r/AAADAAYACQBn+GL9/P/6//7/BAA8977//P/8//3/AQACAAYAQvYPAAkA/P/1//T/6/8DAAMACgAt9mEA+P////7/CgAIAAEAG/b5//P/9//6/wUAAgAGAAgAAgAJAAAAWPb6//P////5/wIAEQAJAAYA/P8n9gcA///5//f/AwAAAAcACAAGAAIADAACAAIAAgDv/zr2GgD1//j///8IAAEAAwAKAAMAW+7Z//b/BQAAAAUADgAFAAQA/f////r/ie7S//r//v/9/wQACQAIAAcAAgABAP7/EPBvAfP/BgACAAcABQABAAEA9v8l7un/9v8BAP//CAAJAAEAAwD9/1fuvf/7/wIAAgAEAAUA/P8o7gYACQDv/woA9v8BAPf/CAD4//v/9//0//z/8v8BAPz/BwATAA8A9P8OAP3/DQD5/////v8CAAUABQBP7u//9f8BAP3/AgAEAAYACwD6/6vqtfr1//z/AgAGADPrOQT+//v//f8CAP7/BwBW6qkD/f////z/AwAEAAQAaOriBAEA+//6/wMA/v8GAI7quQT8/wEA//8HAObprQXv/wwA/P8GAAAACAAIAPv/AgD5/wkA/v+Z6TEG/P8CAAAAAgAEAP//gel7Bff/AgAGAA0ABQD3/yfqywQHAPb/8f8KAE3qGAUAAPv//v8BAPz/+P8CAAoAFuqqBfz/9P/0/wQABQASAAcAAgAd6ssE+v8JAPr/AwAHABkA/v/q/50gLfcCAPr/+v8DAEsYFAL7//7/AwAFAHYY+gECAPf/+f8LAP0XcwEGAP3/+f/+/5EYZQH///T//P8JAAIABQCbGOAB/f8BAAIABwACAPz/Vhg/Avr////6/wkACAABAGMYRAL///3//f8CAP7/BwBVGr7+//8CAAQABABOGq/+/f8BAAYABQD///7//xht//7//P/7/wEABQACAOoYXf8DAPv/+f8EADkY2f4BAPr//f8HACUY+P4AAPv//v8BAP7/BACXF5z++f8AAAAABQAHAP7/DhhY/vL/+/8HAAcA9hZe/v3/AQAAAAgACAACALINAA3y//z/7f8MAB8A//////v/6xLiDvr/AAAFAAcACwD+/5cTkA/t//z/AgAFAIwfeA37//3/AgAFAPD/BgABAAsA/P8DAAIAAwATAAkABgD+////+//0//n/AgDz/1YZLwb//wMABAADAAEA/v+sGCcHBAD2//3/AwBnGLwH+//7/wAAAwCvF3wF+v///wAABAADAAMAKRZ5BAUA+f/4/wcACBY4BPz/BQADAAQABAD//wAWOgT7//////8AAAYABQBEFlcE+v8AAP7/AQAKAAUA8BQKAvr/+/8AAAIALhQYAv7//v/9/wUArQGwCv7//v/5/wIABQACAFEBdwr7/wAACAACABfv3w0vAAcAGwAAAAUA///9//3/BAD+/wgA//8IABkA/v8GAOD/AwDj/w4AHgANADQA9v/k/w0ACwAEANz/AgDy/wkA//8GAAMABwAQAAUAMgD4/8j/DAD8/wMAFgAMAB4ABgAgAP7/+v8FABgABgAmAAQANQD//w0A+/8JAPL/HAD2/wAA9v8QAPn/0f/p/x4ABwDw//T/DAD6//X///8AAPf/JQAPAA8A///1/wgADQAFAA0A+v8NAAQAEAD6/wAA9P8VAPj/8v8LAAIACAAGAAUAOwD3/9r/CQD2/wYAAwAFACEABwArAAAAJAD5/xgAAAAUAPv/CwD4/wEA+//o//X/7f/y/xAACgAXAAcAFgACABYA/f8CAPv/+//7/9T/+f8ZAP//+v/7////9//2//j/AgD//wwABgAIAAwABgADAB8ABwAHAP3/6P/w/xgACQAbAPH/+f8KAAIAAwATAAcAPwD4/w8A+v8IAPr/8P/3/+r/AADd//P/EAAAABAACQANAAEAEgD9/woAAAASAAYABwD+/wIA+P/6//v/x//u/wkA/v8PAAgABwD9//n/7f8WABcALQAMACgA/v8nAPj/BwD7//r/+//Q//j/4f/1/w0AAAAQAAYAIwACAAMA/f/y//j/DQD+/xkACQD8/wMACgAHAA0A/v8ZAPT/CAD3/wAA+//X/wEA7v/5/+n////r//v/JQADAB8A+v8bAAEAHQD5/wUA/P8AAP3/+v/+/9j/AQDv/wMA3v/+/+v/+/8fAAQAIQD5/wAA+//6//j/uP8EADcA+P8OAPf/DgACAC8A+v/w//r/CgD7//z/+P8KAAMAAwD8/wMABAD+/wUAFQADAP3/9P/0//f/BgD//xcADAD+//r/BgD+/wgAAwAKAP///v/2/wcA/P///woAFgAIAAcA/f/3//z//f/8/wMA/v8TAAMAGAD1/wcAAgAIAPv/9f/9/wQA+P/d/wEABgD+/wsA/f8aAAAAAQADAAsAAwAcAPn/+v/9//v/+P/q//b/JQAGAB0A/v8NAAcACAD//yEA7f/1//z/7f8GAPX//v8XAPn/BAD8//L/+//d/wQACAD8//n/+/8bAPf/4f///wkA/P8DAPv/9P/6//7//P/n/wEA8f8KAAIA+P/0//7/EAD+////7P/0//H/8f8JAPP//v/3/wYABAALAPH/8v/l/xEA8f8PAAsACQAQAAQAFQAPAPX//v/v//b/6//8/+z/AAD8/wEAAgADAAoABgDs//3/6/8HAPH/DgD2/wMAAQD8//r////1/wIABQD6////+v/f/wcACQD2/xoA9f/3//r/6f8CAOD/DgDy//7/GgD6//7/+f8EAP3/EAD7//z/9f8TAAQAFgD2//X/+/8OAPv/BAD4/wcAAAAHAPP/AwAJABUA+f/8//z/BAD9/w4ACAAVAPf/BAABAAgA/P/0//n/EQAAAAUA/f/5//n/7v8AAAwA/f8KAPj////9/xgAAAAAAP3/+v/+/wsA//8IAPb/+f///wIA6//5////8v8SAPP/CAAKAOv//f/8/xMA7//3//7/8f8DAAYA9P/9//z/yP8YAAAA+//2/wEA9P8MAAEA9//9////8P8NAPT/AQDg/xQACQDw/9n/DwDu/wIA/f/9/ycA5v8XAPz//f/7/xMA/P8TAPX/EQD7/xIA8f8PAPv/+P/7/wQA9//z//7/yP8OAMT/BgDo/wcA6P8RAOD/AADV/wwACAAGAOz//f/f/xIAEwABAAwABwDp/wcA6f8AAAYACQDw//z/9/8KANn/EwAJAAkA4P8AAP7/+v/7//7//P8JAPD/AgD1/woA9P/8/w4A9v/9//3/7v/+/9//AwD+//r/yf/4/9H/BgDt/w0AAAAHAAYACwAjAAsA+/8IAAcABQAqAPv/IQD5/w8A+P/9//j/BgD9/wUACADq/w8AIAD//wkABQAYAAAAGgAHABUA/v/3/w4A5f8NAPn/BwA5ABoADAACAA0AEAAVAAUABwAGAOf/HADi/xYAAgAFAO7//f/3/wMA/f8DAAUACgD8/wQA8/8AAAcA+P/q/wIA9f8GAP3/BQD1/wEACQAFAPX/AgAMAAQA+f8BAO7/+P/x/wMA3P/0/+////8BAA8AHgACABAACQD5/wUA4f8GAPr/BAADAAUACwACAPL/AQD1//v/7/8DAP7/AQANAAYA+P8DAOP/AAD3/xQA5////9n/EwDv//b/EwD8/wsA+f////j/8v/7/+v//v/G/wkAz/8CACAA9v8JAPv//P/9/+D/CgDb//v/1v8IANz//v+x/wgA7//8/+X/BQD3/wsABQAFAPH//f/r/wEA/f///wYA/P/k/wAA8v/9/+f/CQDq/wQA7v8MAPP/DwBRAPr/IwAEANv/CQDE/wQA4f8HAPn/BAD3/xYAEgALAPb/BAACAAsAFwARAAcADwAXAAsAAwAEADEAEAAwAAYAKAABADAA/P8BAPz/3f/0/+z/9v/l/+3//v/6/xEA8f///+//BgD1/wkA+v8zAOv/7f/5/27yNxCZAPv/6//7/6//+P81AAAAVAAJABUA/v8JAAQACwABABQA+v8aAAIAGAD///n//P8cAPj/+P/7/yYAAwAnAP7/CwD//w4A+v/P//H/j//x/9n/AADo//v/0v////H/+f+o//f//v/+/wkA//+MAA0AMAAAAN3/9f9i/+L/0v/x/+P/AQDj/wcAGQDz//7//v+m//r/FgD+/ysAAgAKAP7/2P/4/wwA/P/z//z/y//9/57/CQDz//7/OwD8/w4A+P/z//v/mv/8/7r/BQBBAPL/OAD///3/+P/d////3v8EAHv//v8jAPn/UQADABcA+v8jAP//IQD5//v/+//v//z/s////z0A9v/u//v/7P/1/83//P/M/wEA/f/7/wAA8P/r//j/mP/+/8r/CgATAPj/2f/9/w8A+/8gAAMALQD6/yQAAwAIAP7/AwD8//7/+/8FAP7/FQD9/xoABQAOAPr/AQD7//H/9//C//P/wP/5//b/AgAIAAcA+f8GANv/AQDw/wYA6P8FAA0A+f8BAPr/rv8AAO//CwD9//D/y//+/9n/BgDv/wcA9f/2/97/AwD6/wcA///2/9P/AQD7/xMA+v/6/wQA9P/M/wQABAAQAC8ADQBXAAUA1f8NAOv/DgAEAAMAJwAGABgA/v8dAPr/HgDy/zcA+/8sAAQAIwAPAA8ADQDX/+3/7v/8/93/AQDt//3/6/8DAP//CgD0/wgALgAOABQA///v/wQA7v///wcADgD0//b/5P/1/+D///8PAA0Azv/1/+D/AwADAAwAIwASAFoABwBWAPn/DwADACkAAQAUAAYA3v/8/53/BQD5/wQADwACACIA/f/h/wgAy/8WANn/AwDt/wYA9v8OAAYABwAKAAMAgQD7/zQA9f8yAPD/PAD8/xIAAwDT/wIArf8YAPH/BwBkAAYAggARAEwABACj/wUABQAEABEABgBGAA4Ayf/7/9r/9//p//7/5P/y/8L/9/+i//z/IQAKAMX//f/X//f/0v///7b/BgASAAcAMwAKAGIACACD//v/s//t/+z/AADE/wcA7/8GACoABABhAAIATQAMAIv/9v+L//7/7v8EAAIAAwAlAAQA6P8DAA0AAwAoAAYAMwABANT/AgCl//j/8f8BACcACwDY/wEA3v/8/+3/AwAlAAkATgAFAEIACQAhAP7/EwD7/xQABQAxAPv/HgABALH/DABWAAsAQQD6/zAA9P8QAAEA6/8FAAoAAgCcAO3/3f8IAL3/CQDP/woACQADAB0AAwDq/wUAQgD+/+3/CAAIAAIAcgD7/8n/BwDw/wUADgABAHgA/f9KAO//FgADALL/FACHAAEAOQD0/x8A/f/j/wYA9v8FAB8ABwAmAAEAOAD2/+j/BgAbAAQALgABAJXtBA4YAAAABAD/////+/8kAPH/CADy////+f/8//3/HwD1/xAA8/8AAPz/DgABAAoA+f/x//7/6f8FAPb/+f8bAP3/0//t/xwAAQAUAPn/JAAFAAIAAADy//r/JwAAAAwA/f/z//7/9f/4//j/AwD3//7/GQD3/w0A9f/9//3/AQD5//3/9v8RAPX/EQAMAAEABgALABQAEwAMAAsAAAAzAOr/CwDt/wAA+f/3//3/9P8FAPv//f8BAPD/BgD2/yMA7P8HAPf/KAAPAAgAEAAWAA4ACwASAAMADAAJAAUAIAAAAPT/AwABAAMACAADAAMABgDm/wgA/v8PAPz/BgADAAYA/f8DADsAAAAhAPn/QAD9//r/+//z//7/FwD8/wQA9/8NAAIAHQD7/wMA/f/g//T/HQD//wYA+v////z/4P/2//H/AgDv//3/EQDx/woAAwD8//f/AgD7/yYA6/8AAPn/+P/x/+n//P/v//T/x//u//b/AADs/xEA8P8DAP7/AgAEAAEA8/8HAPH/AgDy//r/BQD//w4AAwAaAPP/FADs/wEA/v/9////6v8EAPf/+v/5/wEA6P8GAO//CwD4/wEAyf/+/wEA/f/9//7/AwD9/xwA+f8IAPv/yP/e/+3/+//n/wAA2f8RAM7/DQD2/wAABQD9//7///+z/wQAEwD6////BAAEAAEANQD5/y8A6v9iAPn/AAD5//P/9P/X/+D/3P/3/+3/BgADAPj/6P8EAPb/BwD1//7//v///wsA+P/x/wEABwD3//n/+v/2//3/9P8CAPX//P/J/wkA/f8DAO7//v/K/wwA8v8GAAUA+//9//v/BQD8/w4A///7/wUAPQD0//H/+f8fAAcAKwDz/w0A+f8BAPT//P/8/9//9//i/wMA8P/+/wMA+/8RAPz/AQD+//3//f/z/wIA8f/+//b/+P8MAPX/3v8KAA8A+f/4//z/AgD+//3//v/z//7/AwD9//3////0/wAADQD3/+L/8v8CAPn/9v/+/wEA+P/q/+X/8//7/wYA/P/5/+n/AADd//v/9//8////CQD+/wUA+f8UAPj//f/r/wsAFgAvAP//BAD0/yEAxv/3//L/9//6/xEABgAIAAAA/f/9/z4ADQAaAP//KAD0/zEA+P8lAO7/HgDq/1oA6/8XAPP/+f/z/w8ACgAbAP//HgADAC8A/P8dAPf/CQD0//b/4/8JAPb/BQD1//3/9v8CAO7/+f/1/yMA4v////r/9v/7/xIA//8oAOr/CwDt/+v/8/8TAAkAEwD//w0A+/8ZAOv/7f8SAAIACwAJAAsACgADAAIA/f8LAPv/BwDz/wIACQAGAAYA9P8OABsAGAD8/wMA/v8JAPf/CAABAAoA9/8JAPb/HwADAAgABQABAPn/BQAEAAMA9P8FAAUAAwD1/wUA9P8RAPr/BAA+ABEAIwAOAB8AEgAUABEACAAKAAQADwD9/yIA8P8dAPP/DQDs/wsA0f8UAAMADQAiABgA+/8FAAYABQABAAUAEwD7//n/BQAHAAYA/v8GAAUABQDx/wMABgADAPX/DgAJAAYA8f8FAAoACQDj/wAAFQARAAEADgALAAYA5/8OAPr/DQAAAAkADAAHABoACAAZAP3/PADy//v//f8WAAcAIwD2//7/AwACAAIALwANACkA7v8KAAAAAgD7//n/9/8OAAQADgD8/wkA+P/3//v/EgAFAAsA/f8BAP7/9P/5/wsA///7//z/EAD3/yMA+/8WAAAABgD+/wMA+f8FAP//DwADAAQABgAHAP//BAD3//T/+P/6//b/AQD5/wYA+f/9//r/8v/9/93/AAAuAPv/CAD0//r/9v8BAPn/EQD+//r/+v8CAPv/+v/1//v//v/5/wcA/P/7//H/+/8TAPz/GQAKAB0AAQAQAPj/CADz//n/8P/7//z/4//3/x8ACAAMABEACAAEAAcA9//3//j/DwANAAQA7P8GAAsAKgAOABIADwANAPn/BQD1/wQABwD6/wwACQABAP3/BAAEAAMABwAAAP//AgARAAIA9f8DAPv/BQAFAAAABAAHAAUA/v/9/wgAFgD7/+7/CAD8/wUAAgAHAAgAAgANAP7/+f8DAP//AwASABYAEAD8/wQA/P/v//j/GAACAAUA/P/+//T/CAAEAA8A8f/3//n/CAD+/wAA/f8MAAMABgD5//X/+v/v////JQAAAP3//v8EAPv//f/9/wsAAQAJAPb/5//1//j/+f8RAAcAAwD+/xsAAwD1//L/6v/3/ycABwAJAPf/EQD9/wMA/f/7//v/AwD7/////v/t//n/+P8AAB0A/f8EAP7/+f/5/xIA/f8OAPj//v/v/97/AQDw/wQABAADAPb//v8mAPL/8//9/wMA/v8aAP3/8v/8/////v8SAP//AwD3//n//v8NAP7/BQD7/xEABAAJAPX/BAAEAAcA///9//n/CgD4/+v/6/8UAAkAFwADAAQA+/8MAP//7P/u/x0AEwANAP3/CwDx/xMA/f8KAAQADAABAAIA+/8FAP3/FQD6//H/9f/p////8v/5//b/9//y/wAA4//2//D/AAD0//v//P/5//P/AwAPAPf/9v/8/wIA/f/9//z/CQACABAACgAZAAcAIQARACUABgDs/wEA/v8CAAMAAgAsAP7/DgDu/+3/9/8HAP3/AgD7/xkADgAQAAEACAD5/wwA/v8IAPv/CADz//v/9f8EAPr//f/5/wQA+//m//v/HQD9/wIA/f/8//3/9P8CABEA9v/v//L/0P/p/+j/AADh//n/6v///+D/5v/f/+7//f/7//b//f/c////0v/5//b/BwDY/wMA5v/9/+H/BADw//3/yv8DAOf//f/2/wIA+P/7/+3/AQDq//X/6v/f/9P/+f8DAP3/8P/8/+3/9P/p/+r/8f/3/73/DQAJAPv/EQAAABoA+P8KAPv/9f/u/+r/8P/z//L/5P/v/+H/+v/w//r/6P/y//H//P/n/+n/9P////D/9f/y/wIAEAD7/wEA+//c/+//LwAUAAoAAQAUAB4AFQAIACAAEwAqAAoAJQAOABcAEQAdAB0AIQAUAB0ADQBSABkANgAHACIA/f8OAPv/EQD1/wEA/P/w/wIADgD5////+f/8//n/8f/9//f/+P/q//f/9f8BAOr/BwD4//z/7v8BAPP/+/8RAAIAGgD5/wwA9P8eAAgA/v/+/xEA/P/4//j//f/2/+z/8/8GAP3/EgABAP3/9/8EAPf/BQD//wQA8P8FAPr/HwD8/wQA/f/1//z/EgD4/woAAQAKAPr/HgD///3/+/8OAP//GgAMAAkA9v8OAAEABwD7/wQA+f/3//z/EgD//wMA/v+P/9//8f8CAAMA+f/9//3/9f8CAPf/BgD7//j//f8FAPr////9//r/AwD7/+P/6P/1//n/+P8AAPz//f////r/+f////P/AgD5/wwA+/8BAP3//P/8/wQA/P8QAAUACwAMAAoA8v/6/wIAAwAJAAYADwADAAYABAD1//3/KQAVABcABwACAAIA/v8CAAUA/v////j/CwD6//7/BgAEAAQAJQAHAML/AwD5//v/+f8CAP7/AQAFAAUAGQASAPj//v/4/wcAAgD6//f/9//J/+v/9f8FAAQABQD4//z/BAD8//7//v/x//r//P8CAO7//P/+/wQA9v8BAAEA8v8GAP3/9f/5//j/AQDx//n/9/8BAP3/+v/4//z/+/8GAPX//f/8/wMA/P/0//L/BAAFAAUA/P8BAAIABgD2//n/+//v//j/+v/6/wEA9//7//7/BAD9//v//v8GAP3/+f/8/wMAAAD5//z/AgD7//7/AQAEAPX/+//8//z/AwD9/+X/5f/8//P/BAD4/wYAAQAAAP3/9f/9//b/9f8PAPr/BgD3//7//f8GAP7/AQD5/wUA/v8GAP7/DwAFAPr/CwD6/wMABwD//wYA+v8CAPL/6f/9//P//P/+/wkA6f/0//7/CAADAAUA+f/9//r/BgACAPv/+P/w/7r/+//f//P/7P/z/wUADwAAAAYA/P8DAAIA8P/v/+z/AQD9/wwAAAABAP3/+//h/wEACwD2/+3//P/8//3/AAD///j/+P/9//X/8P/6//3/AQAKAPT/AwDt/w8ABQAOAA0ABQAEAAUA7f/2//r/+f8AAPj/CAD2/wUA8P8MAPf/+//3/wUA//8CAPj//v/9//7/AgD+//n/9v/2//X/5//0//n/+v/z//3/BQABAAcAEAAcAPb/AQADAAUA+v8EAAMACgD2//z/9v8IAAAACAAMAAEA9v8HAPr//f8CAAYABwACAPz/BAD7//7/AQAFAAcAAAACAAQAAAACAPz//f///wcACAAIAAoAAQD6/wIABgAFAPv///8BAAQA+/////7/+v/6//3///8DAP7/+v/9/wQA/P/3//j/AgAIAPn//f/8//z/AQADAPr/AADs/wUA9//3/wQA+/8JAAEA/P8BAPz/DAD2/wMA9//r/wkA+/8HAP//+//6/wcA9P/+/wEABwAKAAwA//8FAAAA+//1//f//f/2/wQA/f8KAAEABwD4/xIA+/8OAPb//P/1//j/AADq/xUA9/8DAB0A5/8MAPz//f/+/wUA/v8AAPn/+f8BAAAA/P/9////8f8LABgA6v/6//3/9P8LAOH/BQAdAPn/CgDy/wwAAwAMAP7/DADd/wsA7P/3/w4A9f8cAP3/9/8JAO7/8P8IAP//+f/6/wIAAwD9//j/AQD3//r/+v8DAP3/BwABAPP/IQABAP//8v8EAAEAAQAJAAYAAwAFAPr////2/+z/8v/x/wIA+/8HAPj/+//x/wQAGgD0//v/9v/4//z/8f8IAAUA+f8MAPz/DgACAAUA/v/8//v/8f/5/+z/AAD4//v/+v8HAAIA9f/t//T/+P/v//7/CwD9//T/7f8AAOr/9v/x//D//f/4////CAD9//P/8f/5//7/+//3//r/+f8CAAIA+//+//3/6//4//L/AQAIAPv/+//5//3/BgD9//3/+/8FAAUA9f/5//v//P/3//b//f8DAPv/+f/8/wIA/P/7//z/BAAAAPr/+P/8////BQD7//z//P/8/wEA///8//3/8P8OAM7/EQDa/xMA5P/9//b/BgDt//j/DgABABEA+//3//7/BgADAAYA+P8JAAUA7f8fAL//AwDy//3/0P/+/wIA+f/z//3/8v/6//r/4P/8//7/BAABAAQACQD8/wEAAgD3/wUA9P8YAO7/BwD5/xcA+/8CAAcACgD1//r///8RAAIAAwD4////AAD7//r/AgDr/x8ABAABAAwAEAD0/wcA/v///wQA/P/9//j//P////v/BwAJACAAAAAUAPv/CQDl/xQA7P8XAO//CQDz//7//P/4/9H/9f/7/wQAAAAEAAUA/P/+/wYA8P8MAAMAAAD+/wMAAwAFAPn//v////z/3f8MABEAAAD5/wUA0f/4/wsABQD//wcA/P/8//v/AgD7//b/9v/+/wIABQD3//n/7f///woAAwD6/wcA+/8NAPr/7//k/wAA9v8DAOv//P/z//f/5f8KAPv/AQD6//v//P/5/wwA+v8WAAgABAD9//j/+v8JAPv/BwAIAAUA//8CAPX/9//+//f/+P8KAPb/EQD8/wgA+f/5//f//P8DAPn/+/8BAAUA/P8GAO7/BwD8/wYA8v8EAAUA+//8//H//P/+//z/CAD2/wIA8//4/+X/BwAHAAIA/P8MAPv//v/3/wIA+P8JAPn/AQD8/wQA9P/5/wMA+//3//7/6/8CAOf/CQDg//3//f8FAAYABwD8/wEA+//4/wIA+f/2/wAA3//x/wwACADz/wAAAgALAPv/AAD+//z/+f8BAAcA8P/z//X/+f/2/+P/8P/t//j/CwAIAO7/AQD9//3/9v8FAAYA9f8FAP//8//6//v/BAD9//X//f/+//7/AwD1//z/AQD8/wUAAgD+//r/+//7//P//v8IAPj/+P/u//z/AAD0/wcAAwD3/wsA/v/8//L/BgDo/wsA6/8EAP7////z/+//2//4/+D//P/h/wAA1//6//D/BQDm/wkA8f8NAPT//P/y/wEADgD1/woA+P8NAAYA6/8GAPr/EQDa/yQA1f8JAOb/GQDl//n/AQAPAPr/AgAAAPn/AwAbAP3/CAD6/wsA/f8NAO//BAD//w4AAgAfAAwAIgABAAgACAAOAAMAFwACAAUA/P/+//r/EwD9/w0ACAAAAAUA/P8EAAEABQD6//3/AQACABgADgALAAoAAgASAAoACwABAB8ABgAWABsADgAvAAcAFQAHABcAAgAlAPj/BAAFAPf/AgAQAAEACwD3/wIA8//+//j/+//1/+f/5f///+3/9P/1/wIA/P8LAAEA/f/5//f//P8AAPv/BQADAAMA/v/u/83/9v8NAAEAEAD4//r/+f/u/woAAAADAPn/9v/h/wQA/P/8//b//v/e//T/7//5//3/9//1////+v8PAPn/AwAEAP3/BgAXAPP/DQAJAAkAAgAEAP//BwD7/woAAgATAPz/GwABABUACQD+/wMAGQD6/xkABAAVAPf/BwABAPv/AwANAP3/GQDr//X/BgD5////AQD7/wkAAAAIAPf/CQACAAQA/v/5/wcADgD6/wMA+P8HAPz/+v/3//3/BAD8//z/BgD8/wYA7P/0/+///P/z//3/6/8CANP//P//////AwABAA0A+P/1/wUA9f////P//P8CAP3/9v8GAP7/AgD3//b/7/8BAPj/CwDz/w4A5P8cAN//FAD0/wIA9f8IAAAA/f/4/wgA+/8PAAEA+v8JABIA8P8JAP7/DwACABoADQAVAAYAGwAUABcA/f8JAPr/FgD//yEA7/8xAND//f/9/wEA+/8GAAAAAgADAP7/EAD5/w0AIAAUAA0AEwATAAUAAgAEAPz/CQAHABgA+P/9/wcACQAGAA8ACgAIABQAEAAZAPv/+P/9/////P8GAPv/DQAcACkA//8eABUAFgAIAAcADwAbAA0AEQD7/wYA8f/y//L/5f/2/wYA7v8KAPf/+////wcA7//9//X/8f/v//j/8v8HAPP/CwD1/wEA9v8GAPv/EwAGAAgACQABABIA6v8qAP7/DAAEAAMAAAAGAD0AFQAHAAcACwD8/wQAAgD//woA7f/9//z/DQAEAAsACgAEAAcA+v8FAO3/BgD2/xQAAgAVAPz/FQDy/wYA8v/+//z/AQD6/wgA9/8NAP//LQAHACUAAQAHAP3/AAD7/wwA9f8lAPf/DQABACIAEgARAP//BQADAPr/AwDt/////f8FACgAAAAoAAUAFwD+/xIAAgD+//3/8P/+//n/+//l/wAADADz/wEA/P/8//n/BwADAAAABQACAP//DADr/wUABQADAP3/AAAIAAQAAAAJAPr/CAD1////CQAHAAAAAgAEAA4A8/8OAPz/CwD2//7/+//3//v/9f/k/+3/AAAQAPf/GQAJABAA/f8HAAQACQAAAAkA/P8HAPj/CQD//xcA8v8TAO//EQDr/wAA8v/7//b/+//q/w0AFwAGAAEAEAD7/xYA6v8QAPj/AgDf/wYAFQAFAAMAJAD6/w8A/P8CAPv/AAAKAAQAAwAxAAEAGAD8/w8A+/8BAPb/+v/0/wkAEAAHAAUAEwD1/xwA+f8eAOj////4/wUABAAIAPn/BQD2//7/+P8GAA4AAwAAAAgA4/8GAA0ACwD7/wUA+v8HAOv/BADi/xAA1f/+//z/BgD+/wcA8v8OAP7/CwD6/wQA9P////P/7P/w/+n/4f/2//z/+f/3//f//v/6//D/8f/u////8//2//j//f/3//T/AADq//b/EQAAAAYA/P8NAAMANAAgAAMA+//8//z/DADm////+v8PAPP/FAAJAA4A/P8UAAkA8P/S/wkACAAMAB0ACwAFAA4AEQAGAAAABwD5/wEABQAFAAIA+v8EAAMACQD+/wQABwAFAP//BAAKAAsABAACAAQA/f8IAAUABgD9/wYAAwAHAPv//v8EAAMAAwAOAPr/DwD+/woA9v8UAP3/AAD9/wkAAAAUAPT/CQD//wcA7v8HAAsABQACABIA8v/9//3/BgADAAYA8P/6//j/+//+/wUA+v8EAAcABwAEAAMA9v/5//7//f/3//n/4f8OAA0ABwAUAAQAAwAGAP//+v/z/wEA/v8NAAsAGAAEAAQABgAWAPz/IwDv/wwAAAAGAAMAFAD3/zIABgAaAP3/LwDl/xEA8/8KAP3/FgDn/xUA7f8QAPr/BgD2/wsA//8SAPj/HwACABkA+/8MAOz/FAC3/wIA8//8/+n/AgD0//D/0P/3//H/6//p//n/AQADAPv//v/9/+b/4P/u//b/7//t//z/AAAAAPr/9//1/wIACQD+//7/+//s//X/6v/k/9v/+P/6//v/AAD//woA9/8HAP7/+v/6//3/BQD7//z/9P/2//X//v/1/wIAAQADAP3//f/r/wIA/f8DAAMA+v/h/wkAxP/w/77/AgDm//D/8f/3//P//P/t/wIA4P/8//H/9f/4/+z/1//t/+//9//v//z/8/8CAOf/3f/x//L/8v8CAPb/+//4/9L////6/wMAAQAGAPv/AwD8//z/AQD2/97/+//8/wIADwADAPf/BADy//v/5//+//7/+f8GAPz/7P/7/+7/9f/5//b/5v8AANT/6v/y//P/1v/l/wQA//////v/8v/z//7/AQADAAUA9f8BAPz/+P/4/wAA+/8EAAIA+f8PAPv/+f/1//r///8EAPv//v/0//r//P8EAPn////x/wYA5//8/+7/AQDm//f/7v8AAPn/6P/x/+n/6P/x/+r/8//h/+H/1v/I/9X///8OAAgA//8LAAQAFAAPAAUABwABAAsACQABAAIACgANAAoA/v8OAAcA//8BAAkA6f/7////BQD5/wIA+v8JAAEA9v8GAPr/+v/0/wAA+P/8/wQA+f/r/+j/8v/1/+f/BADy//X/8v/w/93/2v/g/+7/4v/t//H/2//z/9n/CADm//r/3/8LAPD/CwDg////4/8cAP7/CgAEABsABwADAAYACAD7/xgAAQDo//z/+v/4//7/+v/l/wcA5f/6//v/DADt/yUA7/8SAO//AQD5//b/9f////f/BgD0/wkA+P8SAPz/AwDu//3/9f/u/+j/8P/x//n/7//g/+7/rv/s/7//+P/c/wIA5/8IAP7//f8EAPr/AADz/wwA+f/6/wAABQD8//3/7v/5//z/+v/x/wAA8/8IAPX/+P/1/+T/9v/f//3/wv8RAAMAAwD9/wEA9v/9//z//P////X/BwDp//7/7P8EAPn/FgD4//7/+P8IAP//EAACAAIABwD2/wAAAgACABUABQAJAPj/AADr//z/+//v//z/+/8BAPf/DgD4/wMA5//5//7/+/8jAPb/5v/1/+v/7P/+//b/AwDz//3/+v8CAPr/+//2//L/9//9//n/BQD8//7/+v/k/wIA7f/1/+7//P/f/9j/BQDt/yQA5P8uAPj/BgD3//7/9f/7//n/7//6/w4AAAAGAPr/4//s/+D/8v/r/+//9f/y//v/4f/5//r/7//6//X/BgD3/wsAAAD3//D//f8TAAAACQD4/+b/9f/4//b//f/y//b/+P8IAAEABwDx/wAA9P/s//7/GQD7/xwA4f/+//3/2P8IAPb//f/3//b/xf/x//f/4f8CAPb//f/2//H/+//U/wwA9v8IAP7/BgAGAAUAEgABAAQA/v8CAPr//P/6/wUAAgADAAwAFwAKAAYACAD9/wMA+P8DANP/7f/1//j//v/4/+b/CwAHAAYAAgAMAAgABgANAP3/EQAJABAA/v8OAAQA3f8EAPX/+//9/wMA9f8BAPz/9//1//f/AAD6//v//f/1/wEA8f8LABQABwAIAAgA/v8DAP3/AAD9//n/+f8BAPb//P/q/wIA//8MAPr/AQD5/w0AFwD6/wcAAgABAAYABwD8/w4AAAAXAAsABQD+/wYA9f/5//j/BAD//wYABgD7/w0ABgAIAP7/BwD1/wYA7P8GABoA9P8DAP7////9//D//f/p//X/+f8CAPT/DAD1/wEA9f8FAAcABQAHAP7/AQAOAP7/BADU/woA8v8TABUAAQACAAIA+f8IAAcABQAOAPr/CwDv/xEA+v///wUABAAHAAYAAgD8/wQAAgAEAPD/8P/1/wsAAQAGAAsA/v/p/wgA9v8IAA4ACwATAP//7v8LAAEACQAKAAIADQD+//P/CQAEABAABAAEAPz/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/P/z/wEABQARAPn/+/////r/9v/9/+z/BwD6/wYAAwAEAAkA+P8MAAUA9/////r/BAD//wwABgAFAPv/BQD9/wAABAD7//r/9//4//v/8v////L/CQDu/xcACgALAAAADAD2/+7/6/////3/BwD7//f/6f8CAPH/AQD+/wMAGwAGAOH///8HAAgA+f8BAAAACgD6//n/6//9//H/BADv/wsAAQAJAA0ADQAkAAUA4P8AAPD/9f/2/woAAAAHAAcACQD5/wAAAwAKABIACAAKAAIAGgDv//X/DAD3/wQA/P8EAAEABAALAAkA/v8GAP3/9//p//H/8P/7//P/6P/7/wsA+P8IABAACAD//wcABgAEAO//9/8LABwA8f/7//v/AwD9/w0A+f8FAOv/BgD7/wkACAAIAAgAAAD+//n/EgD5/wkAAgALAP7/CwD5//L/CgDw/wAA+P8EAPz/CQALAAYA+P8DAPP//P/0//b//f/1//H/+P/z/wgA+/8HAOv/CAANAA0AAgAIABUABQDp//3/9f8FAPn/BwAEAAwABwAEABAAFQARAA8A+f////v/BgD+//T/9v/z//3/AgAGAA0A+v8RAAQACQD6//X/BQDu//f/9P8BAPr/7//2//H/AwD2/xIAAwAEAAwABAD6/wIA/f8TAPb/CwAEAAYA2//2//j/8P/3/wAA/P8KABIAFAAOAAIA8P8CAPn/BwD4/wIA9/8KAPr/AQAAAAYA8P8HAP//CADg/wYAAQAIAPb/DwAEAAMAFgD5/+v/DgABAAIAEAAAAO7/AgD4//z/8P8MAAAACgAIAAwA8P/y/+n/BwDy/w0A/v8GAPj/BAD1/x0A/f/7//3///8EAPv/+/8AAAYA+v8QANv//v/7//b/AQDy/wgA8P///wIACQD3/wwACwAEAPb////5/wgAAgD1//v//f/v/wkA6/8FAAIA+//6//3/FgD8/woA+//9//z/DQD//wgA+f////v/7f/+//n//P/R/xEA6P8SAOX/CQACAAIAwP8TAA4ACAD9/wcAAwAGAAkA/P8DAPP/AwAKAAwAAQDz/wMA9v8GAOj/9f/n//z/6/8BAOT/CAAGAAUA+v8GAP7/+//0//3/wf8HAMT//P8DAAMA+/8EAOn/AwDz/wYABAAKAAYABgDl//L/3/8FAAsACQDp/wAA+v8EAPD///8JAAUA9P8EAAIACAAQAAMA8f8AAPH/+v/w/wAA+P/8//b/BAD7//v/+f////b/AwAMAA4A8v/5//H////8//7/CwAAAPn/+P/1//7/DwD5//7/+//v//v/GgAFAAgA+//1//z////0//n//v/7//n/8P/+/+7/BQD5//7/+f8FAPb/8P/6/wcA/P/9/wEA+//1/wEAAgD8//T/+f/s/wAA/P/5//P/9//0/wMAAAD9/+T//f/2/wQABQAHABYABgASAA0A6//6//H/AgD7/wQABgAKABEADwAEAAkAAAAOACwADgAQAPz/GAABABwA/P/P/w8AEAAJABUABwDx////7v/2/+D/AQDP//D/9//6/wEA+//m//T////9/wIA/f/y//n/6P8CABIA9/8AAPr/+//8/+n//P8KAP7//P/7//P//v/9/wQA9P/7/wMA///4//r/8P/5//v/9v8mAPb/BQD8//r/+v/r//f/+P/8//3/+f/2//3/BAD///7/+v/a//n/+f/5/+n/+f/3//f/9f////3/+//3/wAA9v/8//7//v8EAPr/9f/2//j/AADu//f/8f////n/+P/y/wAA9f/8/wgA/v/n//z/+f/6/wkA//8FAPv/9v/6//r/BQD3//b/2//4//n/9v///woA+/8BAOL/9v/6//v/7P////L/+f/y/wAAAgAIAAsAAADw/wQA+f/9//z/+P/v//P/8f/8//z/AQACAAEA/P8FAPn/AgABAPb//f/+//f//v/z/wUA///5//b//P8DAA4AEwAEACUAGgAXAAkAGAAGAAEA/f8PAAIA+//6/woA+v8FAAYAFAD8//T/CgAMABAAGgAMABkABgASAAoAAQD9/wsA//8BAAwAEQANABgACwATAP//9P8JAAQAEwADAAQAEgADAPL/AwD+/wgADwALAAwABQD9/wIADAASAO//8//L//P/+/8BAPb/CwAEAAcAEQD//+//BQDz//j/+v8DAAEA/P/8//f/BADy//f//v/c/xoA9P/7/+r/DADp//f/6//8//r/+f/s//7/7f8BABUACAD9/wsABwAEAPP////8/wMA/v8HAAcABwADAAgA6/8eAPf/BQAOABEACgADAPb/AADl/+v/CAD9/wEA/P/8//n/4P/5/97//v/0/wUAAAAFAOb/DwDs/wYAAgAEAO//AgAcABIAGAD6/wMA/f/6//r/EwAIAA4A9/8PAAkA6P8FABAAAgD4/wMA8//7/8j/BAD9/wEAEAAIAPX////+/wUA/P/+//n/AgADAAQA+v/9/wEA+v/3/wAA+f8KAPj/AgD+/wMABQAFAP7/AgDz//7//f8IABIAAgDy/wUAFwADAPv/BQABAAcAGQATAAoAAwAMAP7//P8EAAgAAQAFAAUA9f/8//7/CQACAAYABgAFAA8AAQD5/wQABgAFABcAAQAQAPr/+v/7/wwABAALAP3/EQAEABAABwARAA0ACAABAAcA/P8YAAAADAACABEACAAHAAgA9v8WAPT/BwDy/wIABAAEABgAAwAFAAUA/v8GAPP/BgDw//r/8f8BAOP/9v/t//T//P8AAPz/BwDw/wcA+//9/wwA/P/8//v/4/8IAOP/AADe//r/xv8GAO//BwADAAoA5/8MABMAAAAEAAQAEQABAP7/AQDC/wcA4/8HAPv/BQAHAAQAAQD9/xoACQAQAAEAEQAJABEABAAnAAAAAwABAPL/BAABAAIAEwAGABMAAgAeAAcAJQACAAQA/v/z/wAABgD+//r/+P8AAPv/+f/9/xEA+f9YAP7/BgABABIACwAVAPv//P8IAOv/AwDy////+/8CAAIABADw/woA8/8CAPn/CAAMAAIAEQD4//7/+v8IAPv/DwD7/xYAAgAZAPr/FQACAP//CAD7/wIA8v////X/BADl//r/6f8HAP//BQANAAkA+/8CAN7/AAAAAAQA9//8/9D/BAD3/wUA7P8UAMH/FgDj/wYA8v8GAOX/BAAUAAMACgATAP//BABfAAMAJgAMABMACgADAAwABwAHADYAHQAGAPz/8P/7/zYABwAsAA8ACAD+//n//P8FAP7/+//7/woAAAACAP3/AgALABYAAQDu/wEA7/8FABQABwASAAUABgD///n//P8EAP7/RAAGAB0ACQAbAA4ADwAEAAQAAAD4//3/LgD4/wMA/f/1//r/7//8/wgA/P8UAAMAFQAKABgA+v/7//z/HQD7/zAABwAvAPv/AwD///b//P/+//z/DwD7/xUAAAD3//v/JAD+/xwABAATAP3/FAADAB8AAAAdAPz/CgD7/xEAAgAWAPn/XgD9/x8A+P8dAP//RgAHABoA/P8UAPf/HgD8/w8A+v9HAP7/KAD7/0IA6/85APX/HgAAACsA9v/3/wgA6f8EAP//BAARAAEA7/8FAAsACgAUAP//CAAIACIAAQD+/wUABQAFABoA9//x//T/MwAJABAACwAWAAAA+P8CAAQAAgAQAP7/JAALAA8A//8LAAgADQADACQA//8NAAUABwD7//v/+//E/+//yf/6/+z/9P/o//v/4v/u/wsA+/8DAAAA9v8FACAA//8IAAMA9v8CAP7/BQADAAMAKAALAAcABAAAAAMAFgAAAAEA/P8NAAUABAD7/wAA+P8XABIAFAAIADMACAAKAAQA/v/8//X//P8FAPv/CgADABgACgAFAAcAHgAIAPH/AgD9/wEAAwACAPb/AwADAAUABgADACcA8v8eAOT/HADy/xEA/P8RAP7/CgAEAPj/DAAGAAQAAQAEAAYAAAAQAAkA9P8BABYABwAGAP7//v/2/wQA+P8OAPz/7v/z/wcA/f8pAAEADwAIAAoADgBAAP//JwD5/ykA8v9AAPr/JgD1/ywA+v86APz/9/8HACgA/v8pAPb/IQDv//n/+f/f/wEA7v/5//3//f8BAP3/8v/6/w8A/P8+APr/RgD//0EABwAKAP//LgAKABYA8/8eAP7/CQDy/wcACAAFAAEADgD2/xIA+f8EAPv/+//9//X//v/y/wIAPgDd/+n/EQD//wsABgACABcA+v/3/wkAAwACAPL/CQD8/wwA8P8JAAAABgAKAAQAAgADAPz/BAAsAAQADQAFAAwA//8BAAYAFwAGAAkACAD3/wIA5v/6//n/+P/z/wEA6v/8//D/AgD6//3/AwD8//3////j////7P8HABMADwAtAAQAQAAMABgA+/8HAPv/CADx/w4A+v8WAP3/AAD7/wkA/P8dAP//FQAEACAA8/8aAPr/JgD+/0MABwA7APr/HwAEAPL/CAD//wQABAACACMA7v8RAPz/BwD//w8ABQABAAQA/f8DAO//BQDf//7/8f8KAAYAAQDy/wsAFgD+/xUAAwD5/wcABgABABgA/f8SAPX/EgAAAAkAAwDy//L/JQAKAPX/5v/4//X/CQD6/wIA+/8VAAIA/f/5/wsAAgAHAP3/AAD5/+///f/f/wUAGwDw/wUA+v8CAAQA8f8MACAAAAAHABAA9v8SAPb/BgAKAA4AJAADACkAFAAYAAcA9v8BAP7/DAD3/wYA9v/1/+v//v/6/wMAAgAGABgACgD3/wIAAAAIACAABQD2//j/BAD+/w8ACAD7/wAAAAAFAPv/AgDg//3/7v8JAPf//f/C/w0A6v8OAP7/CgAQAAsAEQAAAPv/BAAFAAQA8f/9//f/AgD3/wYAAwANAP7/AwAFAAMAAQAFABEABwAZAPz/CAAIAO3/AQD7/wMAIgAQACAABAAEAPn/O/BNCu7/AgDR/w0ACgAHACMAAQATAPL/qvE+Dcr/AAD2/wUA/f8GABIABAAvAPr/uPBmDBsA/v8IAPb/7P/6/+L/DwD870wMAgD5//j/+P/T/+n/7v8CAPD//P/9/wcA+P8GABsAGAAVAP//DQADAHfwMQwKAPr/AwD6//7/+P/v/+3/+P/+/+r/CwAAAA4ADAAMAJTrEQ/f/wIA1v8bABgAAQAPAPv/DgD5/wIA/P8VAPz/BAD7/1rtMg9fAP//FwD6//X//v/2//j/8f8AAJX/AQDx/wgABwAEALTsnw8BAPb/+P/9/+7/AwD1/wUA6P8AAPr/BgADAAUAEAACACQA//967hoP5//7/9n/BQD5/wMA/v8JAAQAAwANAAIAIQD9/xcA+P+77acOBAD4//r/9v/Q////2/8IAOP/AgDb/woACwAJAAoAAQADAAYACAAEADYACgAXAP7/GgD3/xQA8v9w6mIPLwD2/wUA/f8AAPn/+v/+/9H////b/wQA7v/7/+H/BADM//z/+v8DABYABgA6AAYAKQAIAOToww7n//3/4/8FACcADgArAAsADAD///v/+f9w6z4O2P8OAPv/BQDa/wsAEAAJADcAAwAUAP//GwD4/wEA+v/9//n/7f/y/3jscQ4qAPb/SwAHABsA/P8GAPn/4f/4/w0A//8GAP3//v/+/+b/+//j//T//f/8/ygAAwAQAPz//f/8/w8A+//+//n/HQAEAAUA+f/+//r/8P/6/woA+v/4//j/BwD8/wAA+v/Q//X/4v8CAPv/AwD+/wcA+f/8/wsA9f8CAPr/6f/5/+f/AwDj/xQA1f8UAO3/AwD1/wUA5v8AAPP/CADr/wYA8f8IAAcACwASAAUADgD//yAA7/8oAAMABAAKAA4A/P8BAAMA+f8HAPH/AgAAAAMACgADABoA/v/l/wcA5v/8/+D/CgAKAAUAEQABABcA+P/8/wcA8f8EAPz/BQAZAAQAGAD+/wQAAgDx/wIAau+/DBUACgAVAPT/HQD8/w8A9/86APD/DQD1/wUA9v8AAPz/9v/6/xsAAwAQAP7/CgACAA0A+f/7//7/FAD7/9n/7/+9/wwA/P8LAOP/BQABAAUA/v8CAPT////y//z/+f/0/+P/9P/v//L/2v/3//v/AQDz/xwA1//+/+//+//z/wIAAAAEAAwACwAiAAwA+v8VAAoAFwAFABoADQAPAA0ABAAQAPr/BwD3//n/+/8JAPz/OPFYDRoA/P8EAP3//v/1/wEA8P/7//f/4//3/9L//v/x/wEA9f8MAPz/CgAEAAgAGAATABMABAB38GMOPwAAADYA+P8KAPn/DAD+/woA+P8OAPz////8/wsA+v/w//3/oP8DAMX/+v/q/wUA9P8SAOL/BgD+/wQABAADAPz/AwD+/wcABQAEABEAAADr7O8O/v/6/woA+P8AAPz/+//6/wIA+v/x//v/GQD8/wMA8//w/wQA9f/8/wEA+P8KAPv/+f/+//P/BAAFAPn//v///5D//v/0/wkAEQADAOL/BQABAAMAFgADABoACQAcAAMAWf/3//P/BAAbAAkABgAFACwA+v8OAAIA8f////X/BwADAAQA8v8AAPj/BAAQAAgA4/8CABIACQAWAP7/CgD8/wQA+/88APD/CQACAOr/CAAdAAEA1P8FABYABADS/wgAEAAFABoAAwAUAP//GQD4/w0AAAD6/wgADwAEAM3rfg8ZAPz/DQD5//z/+f8HAP//AQD9/wgAAwABAAQAIwADACEA+f/8//n/IgABABUA+/8WAPj/8//6/wQA+f8fAPf/BwD6//j/+f/Y//3/4f8FAPf/BAD9/wUA8/8GAM//BADl//7/9/8DAAIABADE//r/4/8CAO7/BQD6/wYADgADADkA/v8FAAMA5f8CACAABQDY/wIADwAGAPL/BADb//f//f8DAAsACADY/wEA/v8EAAoACgD97d4PLwDt/x4A9/8CAPz/JwD7/x8AAQAFAPz//f/+/wMA/v/9//v/EQD7/yEA/v/3/wUA9P8CAP//BgAGAAIAKgD+/wMA9v/x//z/JAD9/wsA+f/4//T/+P/8/zAAAwAIAP7/CQD6/xIABwAeAO//oP/x//r/+v/l//f/8f8EAP7/CAAHAAYA9f/+//r//f8AAPb/+//9/w0A/f8BAPz/+P/9/+r/BgD4////BwD3//X/9f/y/wEA0f8UAP7//f8eAO7/z/8IAPb//v8RAPr/yv8AAND/BwDo/wcAMQAEALr/AwDt/wgAGAABANv/BQDz/wUAKwAIAB8AAgAHAAUAPgAFANH/AADj/wMAyP/5//j/AQAIAAMA9/8BAM//+v/g/wcABAAFADkABwAGAAQA0//8/+T/AQDi/wgA8P8PAGsA+/8DAAUAEAADAMf//f/0/wUA7f///+3/BQAOAAMAHQD//+H/CgABAAcACwABACMA/v8QAPv/MQD//97/BAD3/wYA2/8EAA0ACABlAAYA+P8EANj/AgD+/wQAAwABADkAAABI7Q0PZQD5/x4A+P8BAPv/7//1/xsACQBVAAMAJgD3/9X/AAD///7/awD4/wIA/f/4//3/0v///8r/AwAiAPn/FwD//xwA9v8VAP3/BAD9/+r/9/8SAAAAEgD7/wYAAgD9/wYACwACABYA+f8YAAMACQD7/w4ABwAWAPr/KwD7/wMAAgD4/wMASQAIACEACAAjAP3/NgAEAC0A/P8FAP/////8/wkA//8iAP//CgD9//n//P8eAP7/CAD3/9T/9f8MAP3/GAACAA0A+//l//z/7P8DAAoA+//5//X/0f///9z//P/O/wQA9/8HAAEABgDr/wQACQD5//b/9//U//z/4P8FAPz//P/x/wQA7v/7/9H/AwAEAPz/qP8BAPn/AwALAAsA9v8DAPD/+P/8/wUA8//+/wAA+//u//z/zv8DAOz/BQAEAAUA9P/8////+//u/wEA6f8HAPX/DQAFAAMA8f8HAP7/BwASAA0A+v8JANL/GgDk//z/r/////j/BQDi/wYAEwAFAPD////S/woAAQACABgAAADr/wYAAwADADbtVw8gAP//IAD6/wIA/f/q//r/EwD5//P/+v+n//j//P8DAAIAAgDs/wQA9P8GACQAAwDU/wQA9f8EAP//AwDz/wUADQAEAPL/CgAGAAIAKgD//y0A+v9t6kEPKgD+//j/+//K//r/IwD8/wIA+f/8//v/qP/3/+v/AQDZ/wkA/v8CAAQAAwD4/wkABQAFACwABAA+6SUPNAD0/9b/+P8ZAPb/6v/+/xAA9//y//v/2f/8//7/+P/2//v/8/8AAOf/BgACAAkACQAKAPv/AQDr//3/+P/2/+////8AAP3/CQD7/+3/9f/4////6/8KAP3//v8AAPr/+//+/wsA+v/s//n/6P/+//j/CQDy/wkA9//4//b//v/e/wMA5//7//T/AwAFAAQA/f8EAPH///8YAA0AKwADABcACgAfAAcACAAFAD0AFAA3AAQAHQD9/x0AAQAHAAIA7/8EANTq3A4bAP//BwD9//H/9v8YAAUAEAAAAAgA/f8HAPj/AQAFAAoAAQD4/wcACQAEAA4AAgAZAP3/DwD8/wYA9f/t/+f/9P/6/8v/+P/f/wQA3//9//L/AwAGAAEA9v8CAN//9//U//3/5P/3/7H/9f/O/wEA1f8MAAwABABBAAsAOgACACAACgD5/wIAzP/6/+3/BADu//r/2v/+//r/AwD//wcAFAAIAOv//v/5/wMA+f/2/+7/AgAIAPv/+//7/+T/+//s/wcA8f/4/9r/CwDm////5/8CAPv/BAARAAkAOwACAC8ACQDA//v/2/8DABIABwBaAAYAvf////D/BAAGAAMA/f8EABQABQBHAP//y/8GAA0ABwAdAAMAKAD+/wcA+P8MAPv/IAADABgA/f8qAPP/9v/7/xoA//8NAPb/CwD8/2MA/v8IAAQA//8GANX/CAD8/wMAFQAFAAEABADa/wkA+/8GADAAEgAZAAMAEwD8//j/+P8FAPn/EAD7/wQA+//N7XwOMAD3/zkAAQAkAPn/9v/3/+3/+P/x//X/8P/9/wcA/v/u//L/7//4//L//v/R/wQA1P/+/xYA+/8KAPv/AgD6/+//9//4//T/+////8v/AQACAAgA+/8QAO//EwD+/ykADQADACIA+//2/wMA9P8IAAEABQAHAAMA+OyaDQoAAgAvAO//GwDq/wkA/f8KAAMABgD8/8f/7//2////1P8EANr/CgD8/wUA6f////r/BgDu//z/9/8DAPr/BgAFAAUAGwABABUABwACAAMA+/8FAAYAAQD7/wUAGQD6//P/CgADAAYACAADABMAAAAOAPv/oukuDi8AAwAEAAIAAwAIABIABwA0APr/JwD4//v/+f/l//X/CwD9/xIACAADAP//AAD8/wYAAAASAAkAHQAGAAAABQDu/wUA+v8EAAEAAwAhAP//LADz/wgA/f/+//3/DAD+/x0A1v8SAPv/GAAKAP7/AwAEAAEA7P8MAOX/MgAPAAQA+f8DAAMAAwAtAPn/CAAEABgA/P8hAPf/FAD0/wkA7v8SAOr/GQDs/wEA9v/2//T/AgD8/y8A6/8ZAPn/BAACAPz/BAACAAIANQDt/w8AAAAGAPn/FwAAAAYA+v8EAPb//v/7//v//f/x/wMA+f8HAPj/+P/i/wcA7v/6/wMA+//8//3/1/8FAAEA/v8TAPn//P/y/yIADgAOAAAACQD9//z//P8BAPz/DQD8//z/+P/M//b/5P///9P/BgD1//7/5v8CAP3/AgAHAAYAyP8EAPb/AwD//wgA/f8CAPT/AQDt//P/7P/3/9L//f/I//P/T//2//X/AwDw/wsA+f8WAOH/AwC//wEA0/8HAOP/EwD7/w0AIAAGAGIABwBiAPv/MgAEAOj/BwCu/w0AkP/6/7H/AgDY/xEAHAAKAGAACwD5/wIAAwACACIAAgDy/wIAiv/5//L/AwARAAUABwAFANb////y/wIA+v8EAAIACwASAAkAEgAFAPP/CAAFAAYAKQAPADEACwBhABAAFgD8/wcA9f////f/neh6Dg0ABAAOAAAABAD3/x0ACwAzAAAAXgDj/wwA+P/6//z/VP/b/+T/7f/f//z/8//j//f/+f/V//r/8/8DAOv/9//e//j/8/8AAPX/AwDu/xEA8P8JAL//DwDl/wAABAAIAAkAAgD+/wQAIAAQAP3/AwAEAAoAFAAFAP//AwD0/wMAAQADABMADwAPAAUABAAGAAwABgDs/wcA5/8WAKAACgBhAPH/CPUlCf///f/9/wAAle3NDun////5/wkAFAADAH/wJgr5/wAA+v8DABIAAwCi8P0K9P/6/wYADAAHAAMAlfD9CvT/7f/7/wIABwALAP7/BADw/+//8//8/w0ADwD+/wEA7v/0//v/AgAYABQAAwALAAEA+//7//P/BwAFAAYAEAAQAPf/afAaC/r//f8CAAQAbvA8C/z//P/+/wIABQAGAHDwAAvs//v/AQADABgACQBS8KUL//8DAAcAAQD/////Y/BpCv3////8/wMABQABAGXwsQvz//v/BgAGAHnwFQv8//v/AAAIAB7tQA7z//7/+P8EAAIABwAKAAIADQD7///skQ7u//r/+/8DABEABQDO7G0O3f/+/+r/BABEAAoAFAD//2Lujw0BAP3/+v/7//b/BQBT7oUN/P////f/BwAIAAEAjPE7DPP/AADu/wUAGgD+/2DxWQ3q/wcA/P8CAAAAAwAGAAUADwD+/wkA9/+48OEL6//7/wIAAwCT8FIN9v8CAAEABQAKAAEABwD7/wbxYgz0/wAA6v8JAAsABQAYAPf/V/M4DA8AAAAFAPz/9P/7//H/BAAHAAIAwvMZDfb/AAANAAYACwAAALzyyQvq//z/AAADAAsADAAIAAEACAD5/0fyOQzn/wEA9f8JAPT/BQAnAPn/VvP8C+T/CgD+/wQAIQABAAYA/f/+//r/vPKVDfL/AgD//wIAEAADAAcA/v988KENBAD9//b//P/o/wAAAwD5/9f/CQAEAAMADQAAAAIAAwAKAAAABQD9/8Pwng0DAPz//P/+/9j/+v8NAAgADgABAAUABADa8IEM+P/8//T/AwC+7/UMDwD9/wAA///6//3/mfB2Def//f/+/wMACAAGAB0ACwAAAAUAEAABAAYA/P/28IEN8P8DAP3/BAACAAYADAACABYA/P9I8xkMCAD9/wYA+v/w/wIA/P8FAP3usw0YAP7/BQD8/+b////y/wQApO/cDBoA+f/5//z/9f8EAPf//v8EAAUA+v8BAPH/AAD//wcA8P8IAAMAAwAfAPf/BAD+/xbvOw3x/wUAAwAJAPr/BAANAAoADgD6/wEA8f92788M+/8AAPD/CQD+/w0ACgD//wkA+f8IAPb/1u0WDPz//v/6/wQA++vdDhkA+P/r//z/+P/8/9v///8OAAgA+P8CAOT//f/1/wIACQAFAOr/AAD4/wMAAgAEABEAAgBBAAQABwD//zvs9Q7s/wEAJQAHAB8AAACv6/UODwABACIA+P/q//r/1P8BAPT/DAAUAAQADAD//+3rRw/v//v/+P8CAA8ABQBG7C8Pu/////z/AwD//wUAKgABABYA/P967vEO6v8BAOz/DAAfAAQADAD7//r/+/9C7cIO5//9/+z/+f/4/wUAIQAKAGTtjw7n/wEA/P8BABEAAwDE6TAP6v/+//D/AgDr/woAIgAGAAMA/P8hAPj/YujPDvD//f8LAAQA//8DAAgAAQDW6f8O9P/9/8j/BAAvAAUAEwD8/7nrqg7X////9P8EAAwACgAPAAQAGAD+/wsA9v8r9REK+v/4/+n//f8CAPr/CQAAAAEA+P/f/9/////7//P/8v/7//T/AQD5/yAAGQADAP3//v/6/wwABAAIAP3/DQABAOD/7v8OAAMA/v/7//f/+v8NAAMABwD8/w8AAgACAPv/AwACAAAABQADAP//AQD7//j/8P8JAAgACAADAAIA/v8YAA0AAwD2/wYABQASAAEAEQD6/wIA9//w//P/8//7/w8AAgD7//r/DQD+//v/+f/w//r/NwAMAP//+v/7//r/6f/2/wIA+v/x//3/CwAAAPX/9P8FAPr/BAD//wkABQALAA0AEgAHAAMA///x/+3/AAD1/wIA/f8JAAUACAAKAAMA//8DAPb/8//q/wIA+v/3//H/+//+//j/BADz//z///8ZAOz/8f/3/wIAEQAcAPn/EAD1/wUA8v/p//z///8EAAgA9//5//b////p/+j/6f/+//j/AwABAAUAFQAHAA8ADgARAAcABAAEAPj//v/r/wIA/P/4//n//v/y/wQA8//+/w0ABQAAAAsA8//+//n/+v/m//v/sv8GAAAAAwDi//j/8P8DAPz/DwAlABgADQAFANf/AgAQAAkA/f/8/wkA/f8QABgAFAD7//v/BQAGAAcA9f8CAP//BgAKAAgACwD9//r/CwAYACgABQAFAAgAAQD6/wQADAAIAAEACAALAAUABwALACEACwAQAPz/AgAFAAcAAQAn9egJ+/8BAAkAAwD/////WPWyCfX/+f/8/wQAMPUiCv7/AwAGAAMA///8/2/1twkGAPz/8f/9/wAABgAD9SYJ+v///wIABQD//wkABAD//2n1RAn7//7/CgAMAP///f9t7HAN9//8//v/BAD7//7///8MAAUAAgAKAP7/BwD7/3jsew3///3/+v8AAPv/BQAEAAMAaezFDfD/AgD9/wUABwABAA0A/f9G7ZgNGQD7//r/+f/0////BAAFAPv/BgD5//b//P8CAAAABQBG7JEN8//9////AgAEAAIA+P8EAA0A//8h7GkN+f/8/+v/BQAOAAcACgD//wUA/P+V61wN8P8DAPb/BQAXAAAACAD8/+3qKg39//z/9v8FAAIACgAGAAAAAQD7/67qRw0JAAAABQD8//X/AQDj6hYNBwAAAAgAAAD5//n/n+pNDQUA+v/5/wMAGPT1Cv///P/1/wIABgAEAOPzPQsSAP//AQD7//j/AAB+8ogL/f/8//n/AAADAAkABQAAAFUEywsMAPz/+//+/wIA+//7/wAA9/8GADEE0gv4//7//P8GAAIAAgBFBMIL+v/7//7/AQADAAQAbPPKC/7//f/x/wQA+/8GAAoAAQClGMkG/f////r/BwAEAAMABAD7/ykOj/78//3//P8JAAQA/v8BAPv/AAAJAMHkQ/76//7/AAADAMoeSv79////+v8EAAYAAAAHBLoL+/////r/AQAFAAIAOQS9C/z/AAD9/wEACAACAOIEtAzr//3/AAADAAoAAgDfBaQN8f/8////AgAFAAUA+ADuC/j/AAABAAUABQABAJUBXwz1/wEA/P8DAA4AAwADAP7/twFxDOf///8XAAYAAwD//3EC3wz9/wIABQADAAwAAAB1AugM8//+/wcABwAIAAAA1AO5DRAA/f8IAPv/8f///5QE1Q3t//X/9P/9/+n////u/wcAMAADAAwABQAPBLAN+f////T/AwAFAAQACAACAAgA/v//BOUNEgD+/woA/f/t//z/6v8EAJkEyw0FAPj/7v/4//f/AAAAAAQA9/8AAAUABQCxBMgN9v/+//n/BAD//wQABgADAAkA/v8GAP7/pQJUDR0AAADv//n/7v///////f/3//////8EAAUABAAGAAAAjwJGDfL/+f8HAAoACAABAGsDmA0ZAPv/BAD7//n//P8BAPr/6P8AAOz/9//z/wMACAADAAEACwASAAEAAQADAPj/AgAMAAMAwwOvDQQA/v8NAAAA8//2/+///f/1//f/5//+//X/AwAIAAIABgAGABEAAQAAAAYAEwAHAAQACgAEAAAAFANkDQ8ABgAFAAgABgABAAcA//8GAPr////8/+X/9P/1/wAA8P/8//j/AwDf//f/7v8AAAAAAwAQAAcAGgACABAACQAHAA0A+v8CAAIABgAVAAwACwAAAPr/+P/3//v/BAD6/wEA+P/wAnoNEgD1//3/+//6//3/8P8AAPj/AwD1//7/+f8EAAkABQAMAP//BAAGAAgA//8yAqsM/f///+r/AgAOAAUABgAAAP4AxwsAAPr//P8BAP3/BAABAAgAWALUDPv//P/5/wIABgADAI/w1w4AAPr/8f///+//AgAjAA0ACAD+/wzyHg/j//z/6P8DAAMAAwASAAEAPfcIEPb///+r/w4A5f8KAP3/AwAEAAMALAACAEoA9f8JAPz/W/z8D+3////k/wkA//8EAA8AAgCa/J0P4P/1/+H/AADt/wMA+/8EAAcABAAXAAQANQAAAEr8Ow/6//7/9/8MAP//CAATAAQA///2/wQA+/9f/NoO+v///+3/FQABAA0AEAD9/3z8ug4GAPb/BgD9/w0AAQAFAPr/wP/+//X/BAACAAwACwADAAkA/f9+/CoP8/8BABAACgALAAAAAgD8//z//P8m+lIQ0ADx/8r+9//+//v/aAAHAJQA/f9eAAUAIADy/2IA+/8pAPv/CQD8/+j/+f/I//n/vf74//H/+/8DAPv/DgD//1UABQCHAP7/HAD6/w4A9/8oAAQAEAAKAAwAAwBQAAEACgD6/wAA9P/u//P/sf/m//r//P8AAP3/BAAAAA8ABwBhABIAPwASABQAAAADAPr/VQD6/0MAEwAhAAMAPQD//1oA+f8zAPb/q//s/73//P/+////DgD7//L/+v+P//f/KQD4/+X/+P+w//z/vf8EANv/9P////j/BgD8/yMA/v8EAP3/+f/v/w0A//8HAP3/AQD8/9z/+v/v//X/5P/+/+b/+f8JAPv/9P/3//b/8f/v//L/AQD7/wcA/v8KAAIADAAHAA4ABABEAPb/CgD5//X/AADg/wUA5v/9/wsA9/8LAPz/LwD5/xQAAwAXAP//BwD6//7/9f/z//j/wf8IAOH/AADp//7/3v/2/9z/BgDz//r/JAD7/wYA9/8OAPr/HgABACcA/P8MAPv/+//6/xcA9P8FAPP/AQD2//n/+v/y////7P8HAPL/AQDr//j/2//5/+L/BQAbAPj/JAAGAAoA9/////v/9P/5/wkA//8MAAQACgANAAoAAgAMAP7/FgDu/w0A/P8DAP3//f/5/+7//P/h/wEAAQD8/9T//P/W/wYACgAMAPX/BAADAPr//f/+/+7/+v8HAPz/+f/5/woA/f84AP3/IQD7//n/7//5//7/0////9j/9//T/wcA5v8HAOz/CwDx//n/9f///9b/DQAlAPD/1P/0/+z//v/D/wkAJQD2//f//f/W//7/CwD8/wgABAAVAP//RAAIABEABgAuAAAADAAAAC0A9f8HAPv/KQD4/wIA8v/8//T/9v/9/wIA+v/9//v/qP8TAPH/CQDz/xIAmv/w/w0A/v9PAAsACQDw//3//P/n//v/BAD9/xsABABoAOf/BgD4/xUA///l//T/AQD6/wMA+f8GAAoAEQADAAoA//8EAPL/AADv/wgA7//r//z/6v8BAP3/FAD8//3//P/x//v//f/h/wEA3/8JAPT/DgD+/wYA8f8JAL7/EgDE/wIA/P///wMA/f8/AP3/BwD6/wIA+//u//j/3f/5/6z/AgAUAPv/AQD9//j/9//R//X/GwACAC8A/P8rAAQADAD8/9f/9//0//v//f/7/wwA//8SAAoAKwACACAABgBdAPX/SQD+//T/+v/g//v/AgD8/9f//f8IAPr//v/+/+T/AAAEAPv//P/+/9T/9/8EAPv/6v/6//j/+P/Z//b/dv/t/+H/AQDv//r/5v8DAAUA+f/u//3/6v8DANP/EAAHAPf/9//+/woA+P8AAP3/0f/v/+z/8v////r/4//l//j/+//4/wEA9f/2/+X/9//0/wAA6v8JAAsA8f/b//H/AAAGAPn/AgD5//b/8v////r/BQDz//z/+//5/+///f/2/wIA/v8DAAoACAABAAYAGQAQANT/BAAUAPr/9v/6//f/9P/t/wUADwD4/wEA+v/q//v/s//9/x4A9f/u//b/8P/7/+z/AwDr/wAAAAD9/wYA9/8PAAMAGADq//H/+f/1////AQD9//v//v/Y/wQAGwD3/xUAAQD+//X/BQD2//X/+/8AAPz/8///////+//7//z/AwD9//L/9f/p/wEA7/8GAAQA/P8XAPn/8//0//j//v/U/wEAJwD4//z/+/8CAP3/+v/0/wkA+f8BAPj/+v/8/+///f8NAP7/8P/h//z/8f/w//T/1P8EAAQA/P8fAPr/BQDv//b/+f/g/wUADwD4//T//v/1/wEAAwAEAO7/AAD+/wUACwAIAAMAAwD+/wIA7P/z/9r/CQABAAkAEwAEAAsACgDw//j/8f/9/9//CQD7/wgADQAQAAAABgD5//r/5P/5//H/+f/S/wAABAD7//v/AADu/wIA/f8CAAIAAwAVAAcA4v8AAP7/CQDn/wUA+v8MAPT/AwAEAAUA+v8DAP3/CAAcAAkA8f8CAPX/+//y/////v8IAAUABADa/wwAAwAFAP7/BwAZABAA8f/9//H/+P/L/ykA/P8GAAQABwD8/wUAQAALAPX///8CAAYAyf/1//j/BQAXABIAFAAAAAAABAAIAAIAEAAAAAoA9v8IAP7/+v8NAPf/BAD1////6v8WAAwA7P/3//v/8P/8/wQACAD6////5//o//j//f/3/woAAQANAPf/GAD3/wIA+/8GAC4AFAAaAAMA4f/9/+H/8//1/wAA9v8HAOr/AAD+/wkABwAKAPH/AwBDABcAKgATAKX/3v/j//7///8NAAsACwATAAkAIQADAMv/AgD0/wMA9v8IAAQADgAqAA0AFgAEAF8A9P/k/wkADwAEAPz/AQDY//3/4/8FAOD//P/q//f/8P/+/wgADwALAAcACgALAE4A+f8WABAA8f8BAPf/+v/k//3/4/8EAOL/AAARABAAFgAEAA8AAAAiAPj/GAADABEACgDq//3/CAATACcAAwD0/wMA5f/+/wkACwAFAAwAFwAHAPj/BwAJAAQA6P////H/AwDs//z/2v8EANr/DADO/wYA5v8OABMABgBEAP3/QADw/x0A/P8NAAIA4P8JAP//BQAEAAkA5v8IACYA///u/wYAr/8DAPr/BwATAAkAJwAFAAkABADr//3/6f8DAOf/+f/y/wIA/v8DABEACAD2/////P8LAO3/DwAHAAMA8//+/wYA9/8RAPT/8P/1//T///8FAPn//v/9/9z/+//f/wMA8/8HAP3/BwAGAAMACwASABgADAD9/wIA6//2//P////8/wIAAQAEABEAAwDx/wUAIgAGAAkABgAAAAkA7/8HAPb//P/t/wMA/v8GABEABAAEAAYA+P8HAPH//P/5/wYA9f8DAAcACgAGAAAA7f8SAPL/AwDb//3/GwAFAAMAAwD8/wcAFwAFAOH/CQDw/woA4f8HAOr/DADx/wQA/v8BABIABgDy/wkAe/8YALL/BQDk/wUA5f/5/+n/BQDL//f/4v8FAOf/+//r/wQA9v///xQA9f/5////tf8HAMb/DwAfAAgAJQAFAMf/AQDr/wMA9v8EAAkACADb//f/9/8BAPf/AgADAAMA6/8IABwABgBRAAAAEwAHABcAAgA8AP//HAD8//z/BgAKAAYA9/8FAO3/AwDV//j/0f8EAO7/+//t//7/4f8EAPn/AgAAAAMA6v8EABYABgDG////1P8HAN//DAAMAAQA+f8EAAwABgApAAcAJgABAF8ACwAEAAEA+v8DACEABQAzAAQAQAAAAA0AAwAbAA0AGAAcAB8ABQDz/wIAu//6/83/AwDx/wQA/f8GAAoABwATAAUAMQAIADgAEAAoAAMAIQD3//f/CgABAAMACwADAE4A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BQDy/ggA8v8GAAIACQD5/wcA3/8CAJv/+/+C/w4A3P8IAP//CAAEAAgAIgAVABUACgAaAAYAGAAPAEkADgAcAP//nAAnAFoACwA2AAoAWgAKAFoABQAzAP//IQAEAA8ABQAxAP7/PAAFAPX/AwD1/wcACwAJAA8ABAAnAB4AMwADACUA/P83ABcA/v8EAMj//P/o/wEA/f8DABEABQDj/wYABAALACoAEAAeAAMAIgD8/xAABgDx/w0ANwD+/xcACAA+AAoAGwAaAP7/BwDv////2P8IAPX/DAAWAAUAMADy/wcAAAAPAA0AGAAIAPH/BgD//wIABAACAAkAAQArAPP/HgDn/yQAAgAKAAUABgAQAP//BQDz/wkABgAFABMAAwAbAP3/LQAGAAwA//8GAPr/5//x//7/+P94AP3/NwADAB4A+v8hAAMABwAFAAgAAQAIAPz/BwDx/wsA/P82ABYARAAOAKEAEQByAAgADgAHACoA+v8PAAQAEAALABgA/P8eAPT/JQD3/yUA/P8mABMAFwAIAPD/BQABAAMAFgAAAAwA+P8aAPr/YwABAAsABgASAAMACgD9/wYA9v9HAPn/BgABAAoADAAcAAMACgD8//f/7f8MAPX/BwD//1QABAANABEAEgAMAA0A/v8UAPf/AgD8//j//P8CAP3/IwD6/xUABQANAAcABwAJAAsA//8SAPr/AAD4/xMA9v89APn/GgABAHkAFgA2AA4ARQAEAD4ACwAJAAUACQAOAPz/DADv/w8ABAALABgACQARAAAAJQD//wEA+//q//X/AgD8/ycAAAAbAO3/BAD4/wcA/v89AAIAGwD3/yEABQASAPv/EgD0/xMA+v///wkAKgAdAAgAFwASAAgAHgAEABsACgA0AAgAHAANAEcABwApAAsAEgAAACoABgACAAQA+v8DAAAABAAMAAcAKAD7/wIA/v/y//f/EgD5/xgAAwAMAP7/BgD8/wMA9v8JAAMABAAGAAAADgAdAA8A5/8AAPP/CQATAAUAFAAAACYA9P8cAP//AgACAPv/CwABAAYA9f8DAP3/CAAFAAgATQAVAFoACABRAPv/NQDr/xkA/v8QAPb/7v/7/+b/BgD4////EAD4/wEA/P/8//r/4v/1/xIA/f8eAAkAKwADADgA9v8aAPP/PQAFACkA+P9FAPv/HAAGABcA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//8EAAsA+/8GAAgABwAWAAEA/P8GAA0AAwATAPz/BQADAPn/BQABAAYACAD+/wQABAD+/wMAHwAFAAEAAwDz/wMA//8HAAIABQAOAAcAIwD7/wEAAwD8/wcAHgAFAP3/BAAEAAUABQABAAgA+/8eAAcADAAJABAABQALAAwAQwANABgABwAIAAYAIQAFACoADAAWI9kN1v/8//j/CQACAAUACwAHACAACgAXAAUAAADl/4MDlgsaAAQABgD8//b////5//b/v//q/9r///8cAP3/BwD8//P//f8FAPX//f/9/wAA9P/7/wAA/v/7/wUA8P/3//T/AgD2/+b/1v/3//v/9v8DANP//v8CAPv/9v8AAO//9v////r/BwD2//j/+v/t/wEA6P/8/+r/BAAFABAA5/8cABAA/v/5/wkACgABAAMAAwD+/wUA+P8CAPH/DADz/xAA+/8LAPv////8/w0A+f8CAP7/DQD4/wEA+/8GAAAACwD2/wEA/v8ZAP3/BgADAAUACQD//+X/BgD2/woA/v8TAP3//f8BAPr/+P/9/wIA9P/z//L/7//+//b/CAD8/wAABwD6//7////u//r/BQD9/8L/3//d//r/6f8AAPr/BwD5//v/9/8DAAcABQD+/wIA8v8AAPD/BgDo/wwA/f8KAAUACgAYAPn/DQAGAPP//v/1/wcABAAEAAAABgAXAAwA1f/0//b/+f/3/wAA/v8DAAUAEQAMAAgADwD9/xYACADt////+/8DAB4AGQAJAAIAAwD+//3/9v8KAA0ADgAFANb/9//y//P/2//q//7/BQAGAAwA//8FABgAAgDs/wQA+f8MABkADADs//r/+v8EAPz/AwD+/xEAWQAFAAoA/P8DAPv/AAAHABwABgD2/wAA/f8EAAUABwD7//3//f/2/+/////y/wIA/f8EAPv/+v/6////8f8BANr//f/x/wgA/v8GAAEAAwARAAIA7/8IAPz/CAADAAUAGAAAABwA+v8kAAQA4v8AANT/BAD4/wQAAgAHAAsAAAAJAAgACQADAAkAAgAPAP3/GQAFAOT//f///wIADAAJAB4AAAAfAPz/BgACAPf/AgABAAMAHAADALz///8KAAsAIAAIABoAAAAaAPP/6f8QAAYABgASAAMA/v8EAPX/AQD//wMACwAFAA0AAgAPAP7//f/7/wQA/v8IAAYAEwACABAA9f8QAAMAFQAAAPz/BQACAAMAIQAJAPb/BQAOAAUA+P8CAO3/+v8GAPz/+//9/9T/8//5/wAA+P8JAPb/AAAWABMAHAARADYAFADv//3/AgAHAAcABAAiAAoABwD7/woAAQAVAAwA5//4//L/BQD//wQACAAKABQAEQASAAMA8/8HAC0ABAASAAYA0v/9//3/CgACAAUABQAAAAEABQAUAAgAEQAAAPH/BQALAAMACwAIAEIABAABAAIAzv8CABoADwAWAPv/CgD5////BQAGAAQA9f8AAPT/BAD//wMABgAEAP7/AQDm//z/AQAGABEACQAYAP7/8P8FACMACQAGAPb/CgD5//3/BgAHAAUA+f8CAP3/CQAJAAMAHQD//x4AAwD5/wMA1v////3/BAAHAAQAGAAEAA0ABQAPAA8AFAADAP//CAAJAAgAEwD4/wsAAAADAAEA8f8FAAAAAwATAAMAAgAFAAgABAAYAAMA/v/t/xAAFAASAAYAAwD8//7/9P/x//P/AwD//xMACgANAP//9v8JAAAACAAEAAMAGwD+/wUABgAJAAEAGwD3//f/CwDq/wkAFQD//xYABAAFAP7/BQAEAA0AAgANAPz/BQD2/xAA+v8CAAIA+v8EAAUABwAOAAgAEwAEABMACwD4/wYAGQAJABkA+P8JAAQAEQD7/+f/8//5//T/+f/7/////P8DAP7/EwAHAAMABQAzAB0ACAABAAQA/P/3//b/BAD///3/9f8UAAUACgALAAYAAwAMAAAA8f8HAAUAAwANAAUAGwD9/w0A/f////r/6P/3/xMA///8//z/AADv/xQAGgAMAAUADQAAACAA9f8QAAMACQD8/////P8TAP//EgD3/////f/e//j/tv8BAAEA/v8oAPr/AgD2/wMA/v8TAP//CAAHAAUA//8EAPr/AwAEAAwAAAApAPv/DAAGAAsA/////wgAMwD0/wAA+//8////2/8EAPz//v8MAPz/AgD8/x8AAAD///r/GAADAPn/8//3//v/DwAEAAwACQBCAPv/DgADAB0A/P9eAOf/IwDv/xQA/v8kAPT/DQD///z/BQADAAAAHQDw/x0A+v8JAO//AAD6/wsA/f/8//L/+//7/9//7f/r//n/uP/0/9r/AgDS/wkAt/8GAN3/CwDv//3//P8DAAMAAgC//wkA8P8JAAUAAwDM/wQAHgD4//7//P8UAPb/EAD+/wIA+f8WAPv/8f/6/yYA+/8dAPP/BAD7/wAA+//4//P/9f/7/xQA6/8CAPf/BgD+//v//f8AAPn/CQD6/xQA+/8KAAIAGQD2/wsA9/82APf/GgAGAAYABAD//wQA+/8LAPX/BADk/wAA4v8UAP7/BwAMAAIABQAKAA0AAQATAPv/GAD1/xUA//85APL/CgAAAAQABgALAAQAEwAAAPj/CwDo/xEA/f8FAAQACAAZAAgAEwAKACcACAAlABQAEwD7/yAAAAAVAPj/+v/5/w8AAQANAPn/AgAGAP7/BgATABYA/f8NAPr/CADq/wQA/P8EABYAJQD//w0A/v8DANf/EgAjAPn/NAACACkA+/8nAOf/AQD5/8X//P/h/+//AgD9/x8A9/8QAPL/HwD7/zoACQAFAA8ABwAJAP//BgAwAAUAAgADAPf/BwADAAEAFAD//00AFgBBAAsADgD8//v//P8LAP//EAAGAPj/BgD1/wAASQAUACMAAADd//v/CQD9//X/9v8IAPv/AQD7/+L/+//8//z/IwD+/xoABAAMAPr/BwABAAMACQAZAAkAHwAEADYA/P81ABAAAwD+/wYABAAjAAQAAwD7/w0A+P/z//r////3/x8A/P8KAAYA/f8GAAIABQAdAAEAFwANAPz/CAD2////6P8YACQADAB7APj/KgD5/yQA9f////z/BwABAEUA8P8dAP3/BwD6/x4A9P8gAPb/BgABABAACwAQABQA7f/+//X/AgDr/w4A+v8MAO3/BQDk/wYA+P/5//v/CQAGAA4ABwD//wkABQD7/wYABwAaAPn/BQDq/////v8EAAkACAD2/wEADgAKAB8ABwAkAA0AEQARABYAIAASAA8ADwABAP3//P8FAP//XgABADwA9v/9/+7/9//w//H/8P/u//j//f/8/wsA+P8ZAPn/BgD2/wAA5//0//f/BwDo/wEA8P/7//D/AwD2/wwA+f8kAPT/AwD7/+n/8f8CAPb/+v/1/+n/9//a/+P/9//9//H/AQAKAPb////8//b/AADh//j/7/8EABAABwDr//3/7P8IANX//f8JAPb/JwD3/xIA/f8zAAEAIwD7/w0ABAAFAAsANwAPAA4ABwAOABUAIgARAP//EADv/xEABAAMAAUABQAbAAUAQwAGACcA5v8AAOb//f/4/x4A9v85AAAAvf8JAP7/DAAGAAoAEQADAO//IACt/xEA4/8AAOL/+f/p/wIA7f////b/BAAGAAsA7/8OAAEABQANABMAGQAUANr/IADn/wsAHgAUAEIADwAEAAYA//8OAPL/DgATAAIACgD9/wwA9f8AAPr/BwD4/+//8P/6/////v/5/w0A+P/+//r/9//7/wMA+/8UAPz/MgD9/wkA/P8EAAMAHQD//yUA9f8jAAEAAwACAO7////1/wIA8v8MANv/AwDM/wwA+v8CAPL/EAAqAAYAIgD2/x8AAwADAAMA9f8HAOL/AAADAAUAGAAGABoABAAvAP//GwD4/ygA+f8FAPv/KADz/zcAAgARAP7/BwD9//P/9v/f//b//P/z/wUA9v/3//b/AwD2/wIABwARABEADQAEAAgA/f8BAPD/+v/3//T/9/8JAPr/CwAAAAMAAwD9/wYAFQADAAgABAAEAAYA+P8LAOv/EQAUABYA//8HAO//CgDk/wIA8P8IAPX/CQDO/wYA8v8FAPj/DAAJAAsA7/8HAPz/CAD//wYACgAGAP//BAA+AAUAVgAAADwABQAXAP7/DAABAAkABABAAAMABgD9/9L/9P/x//n/AQD6/ysA9f8CAAEA2P8OAAkABgAzAAUAFwAKAO3/AwDh/xIA4/8EAAkABQALAAIAGQD5/xAAAgDY/wsA4f8DAAQABQAJAP//BwAFABcA+f8KAAIAHAALAAIABADm/wIAAwAFACIA/v81AAwAHQAGAA4A//8dAAcAQQACAIYAEADj/wAA9//9//X/AwD2//3//P8AAP7/BAAGAAUABgD9/wgABAATAP7/LwAFADIA//8ZAP3/6//3/y8ABAD7//z/KwAHAAcA/f8IAAUAMgAIADgA9f/3//j/+P/9/wUAAAAQAAcA/v8KAM3/EQBmAAIAJgD8/wQAAgDa/wQACQAHAPf/BgD//wQABAAFABsACgA3AA8ARgAMAFUA9f8RAPr/3v/4/8X/+f9IAAAABAD7/wUAAAA4AAIAGAD6/9n/7//z/wAAAgD9/0EAAAAJAAIABgAIAAgAAQCTAP//IQD6/xAA+v/4//v/EgADABAA/f8DAPj/BgD7//n//f8ZAAYA9/8DAA8AAQAOAO7/DwABAAEA/f/5//j/9//5//z/AAACAAMA+v8DANH/CAAZAPP/DgACABgA+P/7//j/3f/y/2b/3f8EAP3/+//7/9v/+v/U/+//0v/8/+L/8v/n//7/5//v/+X/9/8cAAMAJwAPAEAAAgAeAAcAJAADAA0ABQAaAAAAMgANAPn/AgDQ//3/+/8EAAoABwAUAAQAKAD8/wQABgAVAP7/7//9/wkA+f8lAPr/IQACAAcABQD7/wYACgD+/xMA8v/z//f/EQD6////8f/u//b/CgD3/xEA//8DAAEA5/8HABAADQABAAkAEAAFAO//BQD//wMAGwAEACYAAQAaAAUAnAD6/xUA/v8DAP3/6P////z/+/8DAPr/QgDz/2MA//8oAPz/CwABAPP/BAABAAIAIAD9/xcADADx/wwA//8FAAYABQATAP//CwAFABoAAgA2APT////8/yEABQAEAP7//P/8/wIA//8NAP3/GAAKACMA/f8bAPn////8/xAAAAAPAP3/AgD8/wkAAAD+//z/6f/5/xUA//8KAPv/AgD8/9b/+P8rAPv/BwD6/wAA+P/5//3/7////8f/EgD8////PADf/woAAwAAAAcABQD+/wwA9//h//z/BAD9/wsAAAAfAOj/JwD1/wYA//8FAAQADQD1/wwAAQAPAAcAEQAPAAcAAgD+/wYACwAOABYADgAHAPj/EQD4/xsA+P8zAP3/EAAHABsABQAbAAAAMwD2/ykA8v8DAAAA+P8EABgABQDs/wMABgAHAAoABAAOAP7/DQADABUA9/8nAAMA8v8KAAEACQDu/wQADgACAAoABwARAAMA5P8BAOr//f/+/wgAFwAJACsAAAAfAAQA+/8DAAAABADw/wYABwADAD8A9/9JAP//iQDz////+/+9/wMA2//5/xAA/P8cAAQAWgACAPT/9//o//f/+v8AAAwACgDo/wQA+//4/wUA/v8AAPz/7v/+/+//AQABAPz/+//8/woA/f8tAAUAOwAaADkAAAA3APj/FwD4/wMA+//P//v/+v/8/y8A+v8KAPz/GwAAAAMA/f/k//T/KwAIAB8A+/8aAPP/7//+/yUA+f9BAAIAaQALAE0A//8/APn/IQD5/xIA+P8KAPn/BAD2//L/6/8GAPv/NgD3/wYA5/8NAPr/AgD8//X/9P/z//r/DAABAA0ADQAKAAQAAAAIAPz/BwADAAkAHwAMADQABQAlAAEAHQD5/3MA+/8oAAwADAD//w8A+f8HAPH/MwD2/wUA+P8JAPn/LwACABcACwAAAAUA6/8WAOv/AgARAAwA//8MAGgA+f8kAPn/CAAGAEMA/P85AAIAMgDz/2AA8/8GAPz/EAD+/yQA8v8AADz/5P/0/9L/9f/Z/wYA5P8PAPH/AwDl//7/IwD+/wkA+f/4//z/4P8EAO7/BQDy//r/wv/4/zkABQATAAYACQD9/wYA+f/1//r/EgAFABEA/v8bAAcABAD+////8f8MAPn/EgD8/wUAAQAEAAYADQD0////+/8KAP3/AgD6/wIA9//x//3/AQD//woA//8CAP7////6/wMAAAADAAcABgD2/xUA+f8DAPr/+f/8/xAA9f8AAPv/+//9//H/+P/9//n/yf8LANz/AwACAAkA8P8AAP3/+v8LAP3////+/+n//f/t//j/sP/s//b/+v/t////8P/6//b/AgDo//D/8v8DAP3///8FAPr/+P8AAPj/+v/3//7/AAD7/6b/4f/0/+j/7f8FAO7/EwDs/wgAyv///9L/9//z//v/3v/q//v////+/wcACwAZAPf/AADJ/+3/AAD4//r/+//3/wIA8/8JAPn/AADz//j/AQAEAOz/AgDt//T/+//z/wEA9f/2//j/+f///wMA+//+//7/5//y//D/8//3/+7/BAD4/xMA+f////3/BgAJAAcAAgAcAPn//v/4/+z/8v////r/AgDr/wYA+/8RAP7/BADq//H/9v/2/wEA9f8JABUADgDu////9v/7/wIA+f/q//f/7v/j/wMA8f8PAPD/AQD6/+j/9P/w/wAA9/8EAO///f/d/+7/+P/3//z/9f8GAPX//f/3/wUA+/8BAPj/6v8GAOH/9v/1//n/9/8HAPz/AAD+//z/CAD8//r/8/8BAPT/7P/j/7z/1v/9/w0A+P8IAP7/GwD6/x0A+f8GAPv/DAD4/ywA7P9JAAgALAANAB8AJQAXAAYABwAHAAgA/v8IAPn/BgABAAIACAADABgA/v8KAAsAHwD//wgACAAnABIAEwAOAAwAEABgADQADwAPAC4AEAATAAEAEQAGAPn/BQAWABAA//8EAPf/AgAEAAkABwAEAAMAEAAGAA0AFAAJAB4A+/8BAAMACgAAAP//AwDi/wQA7f8GAMr/+f/7//v/AwD8//n/+v////X/+v/5////+/8NAPv/9//6//z//v/5/wgA6f/+/7z/3f/y//b/8v////H/+/8CAAoACAAJAPb/AQDt//z/BwAIAP3/CQASABEAAwANANv/9//t/woAyf/4/+H/AgDt//r/7P/2//3/9v/k//L/7//w/9v/8f/s//L/+f/1//n//v/+//f/+v/5/wcA/v8PAAMAFAD7/wkA/P8AAPj/6f/9//T/BADq//n/8P8HAO//AAD8//r/9v////P/+P/n/wYA+P/+//z//P/a//7/9v8KADkABwDp/wUA6f8MAPH/AQD1//r/7/8CAAkAAwDN/wsA9f///+7/+v8HAPj/8v8AAPr/AwD7//v/AgD9/wsA///+//z/9v////X/AAD0/wgA7f/+/+7/+v/P/woA+/////j/9f/0//7/+/8BAPf/CQD2/wIAq/8AAO///P/w/wIA4f/5/+T/9P/r/+7/2P/v/+7/6P/q//n/9v/4/+H/8//1//f/8f/6/9D/1/+G/8T//v/7/wIA+/8eAPj/LwACAAEA+P/5/+b/AgD5/xYAAQAFAAoA+P8FAAIAAwAMAAUADgAAAPD/9/8OAPr/CwD+//b//P/6//j/8f/6/wIA/v8jAAMADwAGAAYACQAHAAMAAgD5//D/8f8LAAEACgAKAAMADwD9/w0AAgABAB8A+v8YAAMAEwD2/wgA9P8RAPX/IwDx/wEA+v/1//j/7/8DABUA9P////L/+//6/xEA8//7//r////5/+v/8f/z/+3/AAD3//j/8//+//P/AwDs/wQA/f/4//j/AwDw//X/5f8EAPv/+P/3//v/7v/b/+X/7f/n/+v/8P/0/+b/+v/8//r/9v/r/+r/1P/g/+X/5v/6//f/8//7/+z/5f/v//D/yP/j/9X/9P/4/wUA+f8AAPj/BADs/wAAAAAWAO7/9f/8/wAACAAJAPX////g/+D/6f8CAAcA+f/6//b//P/+//f/AQD1//r/6P/p//z/+v8EAPH//f/q/+7/+f/0//X/7P/3//f/9//1//v/7//+//v/+//x//r////w/////P/7/wAA///3/xMA+v8bAOz/DwDn/yQA0/8EAPX/AwDw//z/3v8DAP3/BgADAP//+v/5/+r/9v/w//T//P/p/wAA+//8/wEA+f/v/wMA/f8EAPD//f/8//z/BQD7/////f/8////+v8HAPr///////z/BQD6//j/+P/5/wQABAAGAP//BQDv//D/+f8EAPX/9v/9/wkA9f8JAAIAAgALAP///v8DAAYAAwD3/wAA+v8RAAoAEQAGAAQA+f8DAAwABgACAAYA+v8CAAMABQD4/wcA/f8bAPv//v/2/wIA//8EAAMABQANAAYADwD9/wUA+v8FAAYA+v8CAPr/CwADAAUA+f8HAPv/DgAEAAMA8v8FAPT/+f/9/wYA8f8GAPD/9P/8/////v8GAO//BQANAAYA/v8BAOf/AgAJAAYAAAAFAAkACwAMAAUADQABAOz/BgAMABgA/v8MAOP/DAD+//v/+//+//z/CQD1/wUAAQAGAPP/9//v////+/8DAPz/+//b//f/5//0/+7/8f/x//3//v/5/+j/+v/9/wkAHQAJAP3/BgAKAAgA5f8AAP//CAANAAUA/v8GAAIABAAOAAYAFwAbAPr/CQDy/wgA//8HAPr/+f/l/wMA7P/w//H/7//U/+//9v/5//f/7v/0//X/7v8AAPD/+v/z/wgA8//8//X/6v8FAPL/EgD0/xoA/P8NAAEABwD8/wcA7//8//3//v/x/xAA9v8YAAEABgAFAAAABQAWAA0A/f8DABkACAAsAO3/EAD//wUABAAOAPr/EAAAAPz//P8AAPn/+f/6/wQA+v/3//v/+/8AAPz/BgD1/wAA1P/v//T/AQAEAPb/9/////z/8f/0//3//P8IAPn////8//z/CQD5//X/+v/g/+T/8//p/wIA+/8IAAAACwD4/yIA8f8MAOD/EwDh////7v8YAPT/AwD+/wAA9/8SAPb/BQD3/wAA+v/3/wEA8P8HAO3/AAD3/wkA8v8DAOj/+P8IAP7/DwAGAAsA/v8DAPj/DgD7/x4A7P8LAOz/6f/5/+v/9f/3//b/7f8BAPT/+f8PAAMABwD4/w0AAQASAAcACQD8/wwA9P8UAPv/4//s/xMABwAEAPr//v/u//b/BgD3////+//7/wwA9//5////BgD8//f/9f8GAO//+/8BAPX/+//9/wYA/P////f/8v/1//7/BQD7//P/8P8BAPj/8P/w//n/9f/9//b/+v/7//z/AgD9/wsA+//6//n/AwADAPj/BwD8/wUA9v/r//L/8P8DAAoA9/8OAAMAAQD8//v/8P8EAPb/9v8DAPT///////z/BgD6//H//v/9//z/AgD6//3//P/z//z/BAD7//3/+v/u//7/9f8CAPz/+f/4/wAAAgD8/wcA//8CAPn/9f/1//v/AAD6//f/+P8AAPv/8//9/wcA9f/5//j/AwD9//f/9P/7/wQA/P/4//v//f/0//X/AgD7//v/8f/8//X/AwD5//n/8f8FAO//9v/7/wAA+/8HAPr/+f8BAPv/9f8EAPz//f8EAPn//P/7/+7/BQAGAAYA9v8EAPb/DQAAAA0A+/////z//v8AAPr/+////wsA8P///+3/7P/5//3/BgD6//H/+P8CAPX/+P/1/woAAQD3//z//f/u/wUA/f/6//v/AAD3//j/8v/8//H/AgD///z/9f/9//X/+P/7/wEA/v8FAP7/+P/1//T/AQD8/wkA///+//j/CgD4//z/+P/7//3/7P8AAP3/BgAFAP////8CAPv/BAD2/xQAAQALAAUACgAHAAIAAQAFAPf/BAD8//7/+P8JAAEA+P/2//z/8////wEACADw/wIA+P8HAP//BgD6/wAAAQDz//3//v/6/wUA/P/5/+r//f/s//X//v/1//b/+v/8/wMA9v/+//b/AgAEAPP/9v/1/wEA+v/9//r/7v/y//f//f/4/+7////y//f/7/8NAOn/HwDk////9f/7/wEAJQDe/wMA+P8SAPP/DwDw/wkAAQAJAPT/AwD//xAA5/8MAPb/DQDf/wsA1f////v//v8FAAIA4/8HAPD/AQDu//v/CAD6//r/BAD0//v/AQADAOn////9//7/BQD+//j/AgD6//3/+v/7/wAA/f/z//j////l/+3/9//+//v/9//4////4//x//f/BQD8/wgA/f/z//r/AgD7/wUA+v/8/wcA//8BAPn/8f8AABAA9//3//P/6f8SABIA7P8EAPf/9v/8/+X/FgAQAOz/AgD7//7/+//f//H/9//x//b/9//v////BgAHAPz/AwABACgAAwALAAoABAD8/wgA9f8HAPn//v/s/xMA8P8CAP3/BAD+//z/9//8//z/AwD+/wUABwAFAAIABwD9/wgA+v8EAPf/9f/2/wAA/f8PAAEADAD7/wYA//8HAP3/AwD///z/8P8ZAP3/+//y/w8A/v/9//f/CgDw/wcA8v/9/+X/AgADACcA7v8GAO7//P/1//r////6/wQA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+f8CAPf/BgD5/xEA/P8NAPb/EwD6/xgA4P8dAOz/CADu/wYAAAALAPb/AwD4/wgA/f8CAAUABAD8/wMA+P8LAPH/AgD3//3/+P/l//L/+P/3//r/AQABAPz/EwAEAAwA//8OAPX/FQDk/xUA8f8hAP7/LAAUACUA+/8qABYAEAD9/w8AAQAcAAkAGAD+/zUADAARAAoACQALAAgAAgAXAPn/9//n/wMA3v/7//X/BwACAAEABAAIAPz/AQD7//f/AwDz//v/+v/S/+z/4//w/+D/9P/0//f/5//q/97/9v/i/8v/rP/J/8P/1//Y/8f/3//E/9D/qf+k//T/6f/u/+v/8v/6//v/AQD+//v//P8CAAIA9//7//b/9//5//T////6//3/+//2/wEA9v/8//T/8//w//7/9v/w/93/+v/5//j//v/s/8P////2/wQA8/8MAPX/CADz/woA/f8DAPn/8//n/wAA8/8DAAIABAD8/wEA9v/5/+v/BADy/wUA+f////z/CQDz////9v8IAOb//f/8/wcA//8GAPn/BQAAAA8A9v8MAPH/+f/7/wYA/P/2/+f/BwDf//3/5/8FAPn////3//r/+P8GAAAAAgDH/wYA+//8//D/BAAGAAUA/v8BAO//9f/w/wIA+f/7//X/6f/n//r/9P/3//z/AgD5/+L/7v/4//f/6//8/+b/9//h/+//4//r//7/+v/u/+z/+f/0//z//v/9/wQA///5//r/AQDz//j/5//n/+v/8P/8/wAA9f8GAAYA+v/9/9//DgDw/wcA4v8HAPP/AwDb/wMA/f8EABEABAD3//7/7v8EAPH/9v/W/wgA///7/+7/8v/u//j/+v+t/+L/5f/t//b/7v8MAPP/BgAJAPz/2v/v/7z/+P/x/+7/7//0//v/6v/q/9X/vf/n/+L/5//u/+H/4f/O/9r/2f/p/+n/9//2//3/4f8BAPn/+/////f//f///+P/AwD3//f/9f///9P/CQDq//z/3f8DAPD//v/p//D/2P8BAOn/+//n//D/7f8BAPT/CAD7////AgAGAPT/BwDz/wAA/v8NAP7/AQDz/////v/0//v/CAAAAAwABQADAP//CAD3/w8A8/8NAPn/EQAFAAYABAD8/wQAAgAKAAwAAAATAPv/EwDl/yQA7/8dAO3/NAD1/xQA8/8SANr/IgDt/x0A9v8eAAAADgD3/wkA+v8eAAAAIgDv/yoA//8uAPz/EAACAAQAAwD+/wEABgD9/xIAzv9MAPH/JQDd/z8A6/8WAPP/GAD9/xsABQAwAP3/IQAHAAYABgAKABsAaAARABUABAAMABYADQANABQABQAPAAMAJgD6/xUA9/8LAPb/FQDv/zAAAgAGAAMAAQD+//v/DwAQAAEAEADm/zgA/v8OAPH/EgD0/xgAGgAGAA0ABwD2/wAA7P/5//X/CgD8/wgAAQAQAO7/HAD+/woA2/8lAPv/CADx/w0A8f8TAOH/HAAOAPr/AwACAOr/CQD8/woA9P8NAAkA/f8AAAMA9f8EAPX/GgAOAO//CgACAP//AgD2/wIAAgAKAPn//f/5/wQA7v8jAAYA+/8GAAEACgAFAAgACwACAA8A/v8RAAMAAwAFAPf/EQD6/wEABAAJAAQA9f8AAPT/BQD1/w0AAAADAAkAAgAGAPz///8YAPX/BAAGAA8ABwAGAAgAEgABAB8ABgAbAP3/CwD2/wwABAAEAPr/AAD8/wkAAwAEAAYA///7/wUAAgAFAPb/AAABAP3//P/8/+v/CQD8/xcA+P8BAPv/BQABAPr/+//+//7/BAACAAgA+f////f/CQADAPP////7/9///v/7/wcA/P/7//f////2/wkABAD7/wAA+//0//r/+P8QAAIA8/8DAPz/9f/+//3/BwD///n/8f/+/wEABwD8//n/+v8AAOf/EQD8/woA+v8OAAUAAgD7/wIA//8HAAcAAgACAAUA+P/8//f/BwANAAQA+/8AAP7/BAD5//v//f8CAP//BgD0/w0A6/8QAM//BAANAAkA8v/8//v/+v/L//z/0P/3//X//P/4//T/3v/9/+L/8//p//L/3f/3/+f/8v/s/wgA1v8KAAsAAQD5/wMAAAAHAP7/AQD5//X/2f8IAOj//f8cAAAA1f/7//r/AwDz/wEA/P/9/w8A///V//r/r//f/9z/CwDU/xgAx/8zAOf/DAD9/wcA6f8LAOr/FADb/w8AAgAIAPz/BgACAAUA9f/+//j/BQD7/xAA9/8EAPn/CgABAAMACQD9/wkACgDy//7///8NAAcAAgD1/wUAAQAKAPf/DAD6/wYA+f8AAAEAEwD5//7/+f8EAPz/CQD5////9P8GAPf/DwAAAAsA/P/8//v/DQD7/wEA+f/4//z/CwACAAYA+P/7/wAABgD3/wMAAwAIAPn/AgADAAQAEQAFAPj/BAD3//3//P8IAAQABQAKAAAABwAEAO7////t//f/+v8BAAEACAD1////9/8HAAQACQD2//7/8v8IAP3/BgAFAAQADAACAPj/BgD7//r//f8BAP3/JAADAAQABQADAAUA9/8HAP7/DAABAAEABQAlAAQA3P////H//P/7/wUA/v8LAPf/CwAHAAcA9//+//f/FAD3/wwA9/8EAPz/AAD///3/+/8FABQACAAcACkABgArABMALwACABEA/v8gAPn/GADx/xIABwADAAQABQD5//7/CAAPAAMAFgD2/xYA+v8CAP//+//9/wIA8/8WAP7/AgD8//z//v/0//3/AwAIADQABwANAA4ACQAIAA0AAwAMAAcACgD9/wMAFgAjAP//AgD3//j/BAAIADIALAAFACIADgAaAAIADAAQAA0AHQAQABQALgAMAA0AMAAKABUACgAYABQAHgARAA4AEAAbACQAAAARAPX/DgAEACMABgAPABEAEgAFABkAJAAiAFEAIwAbACkAFgAyABoABwAGAP///f/4/wQA+v8VAO//CwD8/w8A/v8fAAYADwD9/woAAQALAAgABwDy/y4A//8dAA0AFQAPABkACgATAP//EgAQAC8AEgBDAAQAEwAJABsAAQANAAUAMQAAABsA8/8mAAsAFQALAAUA/P8RAPz/EAACAP7/BwAMAP7/GAD2/y0ABwAQAAoAGwAHAAgA/v/9//z/AwD8/wMAAgD//wQAEAD9////+P8IAPf//v/8/wYA/v8IAAcAEwAJAAUAAQADAPb/8P/t//D/9P8BAPX/BQD4/xQA9P8CAPH/BAD7/+v/5P/g/+n////4/wYA9v8HAPn/CAD9/w0AAQAAAPj/CQABAAMABAAGAP3/BAD2/wUA/f/9//3/HwD5/xcA9P8YAP3/GgAGACwA9f8SAPf/IQD6/wkA9P8AAPf/BwDw/woA9P8VAPj/IQD+/zUA8f8SAPn/FwDu/w4A+v8SAP//DgAHABYAEwAHAA4A//8GAPf/EgD+/w0ACgAUABkAEgAWAAoAEgABAAsABwAbAP//LgDx/wAA8v8JAPr/GgD9/xAA+P8mAP//BwD7/woA7/8IAP//GgAFACsA+f8YAPv/DwD4/w4A//8HAPv/HAD+/xwA9f8RAAQAGQAPAA8AAgAJAAoAGgAFAO7/+f8WAAIABAAHABYA+f8SAAQADQD2//T/BwD6//f/CwD8/wUA+v8JAAUA//8FABEA9P8aAAUABAD8/yMABQAOAAYADwAPAAoADwAVADsAGgAwAAEACgARAA8A+/8UAAMADgD+/woA+f8IAAQADQAGAAgA+f8PABIAEgAAAAcA+f8GAO3/9v/6//r/+f///93/DADs//X/7//x//P/+v/T//n/6/8HAO7/EgDZ/w4A4v8CAPb/4v/2/wIA5P/5/+n/CAD3/xMA/P8BAPn//v/m/wcA9//3//v/AAADAAYA5f/8//z/AwAbAAUADAAJAM///v8CAAcADAACAP//BADx/wcA/P8LAPz/AwAIAAMAAQANAO7/BAD2/wcA+//9//L/BwACAAUABAD///7/DQADAAEABwD8/wEA+f8EAPz/AgAEAAcA/v8OAAQA9P8BAPn/CwANAAkA9v8EAAIACAD3/wkACwAMANn//P8DABsABwABABUAEwAbAAMACgD5/wwAAAAGAAMA+/8FAAcAAgAFAP7////6/zQAAQADAAIA8v8GAAkABQAsAAYA6P8CAPT/BwD8/wMABQALACcA/f8VAAIAGAD6/xYAAQAKAAsAKgAUADYADwBFAP3/DAAFAAgA/v/+//r/CQD3/w0A/P8SAAQABwD+/wYA8/8LAPn/EwAEAA4A9/9CAPP/NAAJABMA+v8XAP//OgAXAA4ADgADAA4A7/8mAPH/BADy/wwA7f8EAOP/EQDG/ygA5f8HAPD/DgDu/wAA8f8OAOP/CQAQAAYA9f8FAAcAAgASAPn/FQAFAAIABQD8/wEAAQADAAsADAAFAAoABAACAAMA+/8FAAgAEAAAAOv/DwD4/wAA+P8MAAoA//8NAAQADgD+//3/CAAqAAsAAQADAPv/CAD3/wEA+//7//P//v/7/wEACgAFAPf////s//j/4P8AAPb/+P/x//7/9P/4//T/AgDy//v/6f/+/+v/9P/2//X/9//9/w0ACQD+/wgA9//3//X//P8BAPb/CADy/xYA7f8TAAQACQD//wgABAAUAP3/9//v/+b//f/2/wUA9v8AAOz/8f/u/wAA8//8//f/9//t//j/9P8DAPb/BgAIABEA/f8KAPj/BAD1/wEA8/8HAPH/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BgD5/wMAy//1//P/BADf//r/AQAKAPf/9v/r/wMABAD5//L//P/7/wQAy//1//j/+//P//7/6v/4//3/AAAMAAoA9v8EAPz/BQD3//n/8v/+////BwAHAAMA/f8DAAMABQDc/wYA/f8FAPf//f/3/wMA/P8SAAgAEAD//woAAwAAAP3/BAAFAAIA9f8QAPr/AwAEAA8A9/8HAP3/CgACAAYAEAALAAEABAAJAAAA+v8IABIAAQAVAAUA/P8GAAUAAAD//wMABAAAAAYABAABAAMACwACACoAEgADAAUAHwATAA4ADgATAAQAEQD///3/BQAIAAIA+v8HAAQAEQDf/woA+/8EAAIABQD1//z/3f8CAOL//P/u/wcA9v/8//n/AwD6//v////4//f/AQADAP3/9f///wIA/f/8//3/8P////7//v8EAPv/9/8DAAgA9v/q//D/EwDv//3//P/q//b/8//w/9b/9P/2//j/9f8CAAAA/P/5/wMA8P/0//X/AQACAP3/8/////3/+v/1//3/CQD///7//P/y//r/8f8FAAUA+P/8//3/BwD9/+z/+f/1/wIA/v/+/wIA+v8LAPv/+v/8//n/8f8EAPf/8/8CAAEA/f/8//z/AwDh/wQA+f////r/EQD8/wMA/P8PAAIACgD3/xQA+f////v/DAD8/wsA8/////3//wk0Cdr/9P/l//L/5f/8/wEA+//4//7/AgD8/+T/9f8CAPf/9P8CAPD/9v/p//3//f/7//f/BQADAPn/+//6//3/9v/y/+z//P8DAPT/9f/+//b/DwD6/w4A9P8IAOX/BQAOAAQAAgD5/+3//v/p/wwA9f8BAPn/EgDw/w8A7P8WAO//DgDw/wYA8v8MAPX/EAD1/xQA/P8JAPX/6v8CAO7/+v/0/+L/AgDz//v//f/7//T//v/+/wAABAD7/wMA/f/9//v/8/8BAOv/BADn/wYA9P8PAPn/JgD6/woA8/8dAPD/KgD2/xYAAABOABAACAAAAPT//P8PAP7/AgAHAPb/MAACADMA+f8IAP//BQDu/wcA9//8//7/CQAGAAgABwD9/wsAAAD6/wYAAAAMAOf/BAD///z/BAD6//T/DgD9/xEACgAgAAoA9f8YAAAABwD4/wYA//8QAAQACQD///3/BwASAAIAAQAKAOL/FgDz/x0A/P8BAOL////3//r/+P/z/wMA/f///+n/8/8QAPn/EgAAAAsACQAXAP7/CgD7/wMA4v8CAPL/DwDw/wEAAAAPAPT/DgD1/xYA5/8GAPz/BAACAAkABQACABcAAAAQAPr/EgACAPX/BADz/woA/f8FABUAFgAyAAIAJwD9/+v/DAASAB8A/P8OAAYACQD6/woA+f8FAOr/AgDv//f/7P8GAPr/BADN4Nr7+/8AAAAAAQAEAAIAvOE2//7//v///wIA39xN/AMA///9//7/nvBv+fX//v8AAAAABQAEADX9c/76/wAAAgADAFcOogD+/wIAAgAAAAEAAABcDtQA/v/9/wIAAwCdHXIBAQD9//z/AACYIpD9/v/+//z/AQDx5jz7/v8BAAAAAwACAP//nd/0DPD/+/8QAAUAowrGBP7////8/wMAAwABAF0Yawf+//3//P8BAAEAAgA=";
const GLOBE_LAKES = "QAAAACAAIQADAAMAIgAEAAQASQAGAAgABgAFAC8ABwA/AAQABABIAAgAJAADAAMABAAEAEAAMgAEADoABAAEAAQABwA+AAMAAwADAAQABAAEAAwAAwAEAEsABAAFAAQABAAEAAQAEwADAAQAGgAiABMAIgBDACoAWQAEAAUABgAIAAgA1AX1CwMABAAJAP3/BgAEAAIACgALAP7/BwADAAAAAwANAAkACAD9/wQA+/8NAAAADAD2/wIAAgAsAO//FQDo//r/+P/1/wMABAD5//z//v////j/9f/9/9//BQD7//z/+//0/+z/AAD9/wIABQACAP7/BwDt/xUA9/8EAP7/CgDF70IIAAD2/w0A/P8KAAIABgD7/wUACAAbAAsAAQD9/wcACQAQAAkAEgACAC8A+v/u/wQAEgAJADQAAwAHAAMA+v8FAP//BAAIAP7/AQDz//D/9P/H/+b/1P/z/+f/8//s////7v/7//j/AwDt/wAAEAADAPn/AwD6//7/5/8KAA4ADwCR8GkIAwD8/wIABADa7ycIAwACAP7/AgDjBjb9///6/+7/EwD9//b/+v/+//j/CwADABMA9v8HAPz/BwAAABYA+v8PAP//CwD7/wMA/v8IAAEACAANABMA+f82AAQABwD0/xEA+v8PAAUADwAQAPT/CgDx/wcA3v/9/+7/CQDz/wgA+v8AAOv/9P/w/wAA9f8FAPX////w/wQA2/8KAP7/wwal/QAABAD9/wAA///+/8UGo/0DAP//AgAEAPz/AgDIBvv/BAD2//D//f////n/9P8DAPn/+f////n/BQD4//P/7v8CAPv/+v///wUA+P/0/wIA/P/y//T//f/9//v/CAAAAAMA/P/y//z/DgD8/w4AAgD+//r/8P/1/////P/o/wYA/f/0/wQA9//2//n/AAAGAAUABQD+/wwA9/8EAPv//f/z/wsA9//6/wMA+v/3////AQD1//z/BAD6//r/AQAJAPz/BQACAAQA+/8IAP//EQAKACoA+f8PAA4AGAD+/wkADAAHAAgAAQADAAMABgD//wUACgAEAPz//v/9/woAAgAEAP3/CQAIAAIACAAJAAMA///6/wcA/v/+//7/AgD9/woABQADAPr/DAABAAEA9P8GAPz/AAD9/wgA9v8HAAgAQwaM////BAD5//7//P8EAP///v8CAPX/Tgbo/wIABwD9/wIA/f/+////BQD6////BwD7//3/+P97BpT//P8KAPr////+/wQA+v/+/wIA+v+CBgkAAwAFAPj/AAD+//r/CAD8/3oV4Ar2/+f/AAD5//T/6P8BAOr/8P/x//7/9//5/wAAAQAKAPr/AQDs/+//EwACAAMA+//+//r/8v/+//P/+f/7//3/AgD9//3//f/v//b/1v/0//j//f/5//j/8f8DAPf//f/5/+7/7f/z/8f/9f/n/wMA6v8IAEgACgAUAAoAGQAVABgACQARAA4AAAACAPv/AAAEAAQAIgARAAQACQAeABIAHAAjAAcADgANAAwAAwATABEACgAJAAAADBVnCgIABwD9/wAA+P/6/+P/9//+//z/GAAEAC3t6AkEAPv/9P8FAP3/+P8BAPv/+//9//P/AwD+/wsAAgATABAADQD7/wIA8//4/wwAEgD8/wgA8v/8//7/+f/6//3/AQAVAPr/CQD1//r///8DAAUACAD0/wAA/f/1//j/AAD1/xIA9P8FAP7/BQDv/wwA+/8HAAAAAwAWAAYA5f8AAPX/BwABAAkACAAKAAYADwAfAP//FAD5/+7/CwD+/wUADgATAAQA///+//3/CAD///P/+//5//f/CAD8/wMAAwANAAQA///9//X//f8IAPD/FwDh//3//f8BAPz/CgD2/xIA1/8HAP7//f/9/wIA/f8VAOr/+//3/9/sOAoDAAIA+v8JAP7/+f8e7fgJBAAHAPv/AQD5//f/gepMDDkA9//8//v/8//8//7/BgD7/wEA1P8EAO3/AADi//j////+/ysAAwAiAP7/7v/8/9////8GAP3//f/8//P/AADv//r/8v/4//3//f8HAP//+v/8/+n/9f/6//r/2v/1//n/BADz//7/8P/5//7/+v8EAPz/9v/7/+//AADG//j/5f8AAOX/BgD7/wMA3f8DAOr/CwAeAPj/EAAEAP//BQApAPn//v8DAAYAAwD3/wQAEAADAP//BAAJAAsAJAABAAoABQD//wQA7f8IAAAABAD6/wMA+v8AAAAADADr/wAA8f8KAAAABAAMAP7/AgD9/xYA/f8cAPX/FgACAAMA+/8KAP3/FgD0/w4A//8yAAcAGgALABMAEgAkAAoAK+ocDAYABgD4/wAA6P/2/9z/+v8NAP7/BAD4/wsAAAAz8bAI/f/8/+b/8f8DAP3/BgACAP///P8GAAAA+v/6//z///8EAPL/2v/w/+T/AADf/wcA5//+/9//+P/q/wUACwAOABkADQBFAAoACQD8/w8A//8AAP3/BwAAAAkAAwD4/wEACQAHAPT//f///wcA9//8//7/AwD0//3/EAAEABIAAAD4//z/AwD//xAABwAD8Z4IBQAEAPj//f8b8ZkIAAD//wEAAQAc8aQI9v////7/+/8DAAAAJPGnCP7/AAD+////AQD///zo+QwQAAIA+P/6/wAA/P/x//j/AwD9//j/AAD6//n/AgD9/xAAAAD7//r/4f/8/+3/BwDe/wAA7v/2/xgA9f/t//7/8v/5/8r/7v/6/wEA+v8FABQAAwAaAA4ACAAHAAEABwDy/wIA3f/4//f//P/8//P/6//5/7j/CgAfAAYABQAGAPr/BAAZAAkACwAIAO3/CAA1AP//CQACAAEABQDW/wcA0/8BAAEA/P/6//r/8v8EAMn/AQD7//3/AAD8//n/AQD8//v/8v8LAAIABACaABQAJQAKAEQACQAnAPr/6f/4/+b//P/s//T/JgD7/zAAAQAVAAMAEQAKAA8AAwAdB/4L/f/0/+j/9f8BAP7//v////H/AwD4/wUA8//+//b/BAD7//3//v8FAAQABAAOAAAABAD+//f//v8XAPv/BQAGAPj/CwDK/xYA/f8DAAsA/v8CAAYA8P8LAAAABQD7/wQA9/8DAP7/BQAGAAAADgDx/w8A+//+/wwABQABAPn/CQAOAPX/AwD5/wsA+v8CAAIA+v8GABEA/f8JAAQA//8GAPf/CADr/wYA+//+//v/AQDz/w4APwDt/wQA+P/5//D/FQDr/+YGGQwBAAUA/P8CAPv/9f9y7/II9f/+//v/+P8AAPv/CAD8/+n/+f8AAPT/+P/z/wIACwD7//f//v8BAAQAEgDx//T/9v/+//3/9//5//7//v/u//X/8v8EAPT/+//3/xAA2//+/+7/+f/w//T/8f/4//n/7v/5//b/AAD4/wQA8v8ZAAEAGwD7/w0A//8LAAoAGAAAAA0ACAAKAAEACgAJABQA/P8EAPf////u//L//f8DAAMABwAGAAkACwAFAAEABwAYABoABwALAAIA9f8JAAgACgABAAAA/P/5//v/BAD8/xEAEAASAAAAGwAIABQA+v8LAPr/Te/wCPz////+//n/BgABADHv0ggBAP3/AwD//wAAAwAG798I///8/wQAAQAAAAIAAO/ZCO7/7/8CAPr/BAAAAAsADQD//wMABQAGAH/vFAkIAAMA9//7/+b/AwAEAA4A/f8AAOL//P/m////5//1/+z/BADw////8v8PAPn/AwDq/wQA9f/4////CwD3/wcA//8EAN3/7v/v//7/2v/z//L/BQD2//3/CQAOAPz/AwDO//P/8/8DAD8AKQAzABAAGAALAAcAEQAVAAYA+P/0/woAAgAMABcABQAAAAQA+//0//X/AAD8/wYABgAKAAIABwAJAPj/CgAKAAEAKgD1/xoAAQANAP7/CAD4/wkA7f8JAPb/DwD8/yYAAAD4//H/FQDw//f/8P8IAPz/DAD//wAA/v/3//3/AQD7/wUAAQD6//f/R+4sCf////8DAP//SO4jCQYABAD2//z/S+4qCQYAAgD6////V+4wCf//AQD+//7/AQAAAM3uigkAAPr/DAACAAMABACU7lkJHQAJAAcABgDf//b/z+5CCQ4AAgD5/wIA6v/9//T/+f/9//v/CQD9/wEABAABAP3//f/7/wMA//8VABEA3e6GCQYAAQD6/wMASO9TCfj/AwD2//3/BQD//4fvFwkJAAEABAD9////+f8gAPr/NwD+/x4A+/8AAP7/BwADAAQA/v/7//7/AgD8/xUAAwAEAPz/DgABAA8A7f8FAAIABAD1/wgA/f8AAAMABgD///3/+P8GAP3//P/9/w0A+P8CAPr/BAADAAEA+v/5/wAA+/8FAPf//f8FAPn//P/3/+3/BQD1/wcA9f/7/wAACAD0////CAAKAPj//v/6/wUA//8LAOv/AQARAPL/BADv/+v/5////9///f/4/+z/9P/0//3/9P8qAPX/CQD6/wEA7f/5/wEA/v/7//n/9v/6//L/BgADAAsADQAFAAUACwAJAAUAAgAUAPj/CwACAAMABwD///b/DwDA/xcAAgAIAAQABQAGAP3/HwD///j/CQD3/wIAAgAEAL3v+Qj3/wEA/v/9/wcA//+x7/wI9/8FAP7//f/4//7/DwD9/6HvAwkAAAYA8v8BAAYA9/+Q7wwJ///+/wMA/v8AAAIAke8NCQAACgD8/wAA/f/9/4Xv8Aj3/wMAAAD//wcA/f+/7/kILQDz/w0A+v8PAAcA9f/5/wUA//8GAAMACAAKAPz/AAD//wUA+//4//n/DAD2//r/9v8GAPf//v/9//7/AgD7//X/AwD8/wcAB/DhCAIABAD7//3/V/DACAAAAwD9/wAAAQD+/6rqjAvW//f/8P/3//7//v8DAPz/7v////z/+//8/wYA9//5////BgD2/wcADgAAABsAEgAeAAwADQAJAAsAAwALAP//BwD8/wwAAAD9//r/IAAFAG4A9v+y/wEA+v8CAPn/+v/t//3/HexMCw4ABAAAAPv/5P/s/wAA/f8NAPz/9v/8/wAA/P8EAPv/9f/4//n////5//T/6//6//v/+v/4/wMA+f/5////DQAFAAEABQAPAAIA8f8EAAAAFQAOAP//CgD4/wMAAgAFAPX/BQD//wMADAAKAAAABgAZAA0ABwAIAAMA//8BAPr/CAAFAAzyAg0MAA0A//8HAAsAAQAJAP//EgD0/zEA9/8BAP7/9//7/xMAAQACAP3/7v/2/+z/AwDs//3/9P8EAOL/8P/7/wEABwAFAAMADQDWE24O4f8BAAgABQD2/w0Auv8HACIAAgAQAAcA/f8HAO//BwASAAcA6/8FAAAAAgAZAP3/BAD+//z/+/8CAPr/GAD5/24AAAAxAAcA7v8FAA0ACgAGAAAANgDx/6f/9f+0//v//f/8/wkA9//b/wYA+/8CAAIABADn////DAD8/wMA+f8OAPb/bg8hCQYAAwAGAPj/+f/9//z/+f/5//z/6/8CAP//+//6/wIA9P////X/BQD2/wAA9P8EAPD//v/V/wUA4f/9//r/BQADAAQA+/8AAP3//P8CAPv//v////v/AgD8//v/+v8CAPf//f/5//H/9P/7//P/AAABAPX//f///wQA/P/0//f/AAD5/wQA/P/9//H//P8CAP//CADk/xUABQAHAPv/AwAGAAEACQAKAPz/AgABAAYAEQABAPz/BAAIAAcADgAFAAwADAAQAAMAFAD7/xgABQATAP7/DQD5/woAAgAVAP3/BQD9/wQAAwAeAAEADgD+/wgA+f8FAAoABAD+/wUABQAJAAAAAwAEAA8GSf7v/w4A+f/8/wEAAwD7/wEAAAAGAAYABgD//wcA8v8OAPn/GwDi/xsA/f8MAPL/GAD//wYABwAGAAMACQDy/xwAAQAYAAQAAwADABUA/v8BAPz/8//8/wEABAAuAAMAAwAHAP7/AQDo/w8A5P/9/+j/CgD5//7/6/8KAOz/9f/3////9v8LAPP/CwABABIA6v8EAOH/EgDj/wAA+v8JAPX/AgDz/8QFIgz///z/CQD+/wUA+v/e//H/7v8FAPr//v8IAP3/+////wEA/P/u//n/EwABAAcA+v/8//7/6P/6/+7////9/wUAEAAAAPr/BADk////9P8FAAAAEQACAAIAAgD4/wUA//8BAAUABgD+/wgABAD5/wcADAD7/woA9/8GAAEABAAKAB0ABgDq/woA6P8EAPr/DgDz/wAA7v8HAAgA/v8DAAMADQD9//3/BAAEABAA9//9//D/CwADAA0A+/8IAPT/BAAOAP3/AgD7/wcA+//7//f/CQD6/xAA/P8AAAgABgD8/xgAAQD2//v////5/wYA+f8gAPP/9P8BAPH/CADz//n/AgAFAPz/CAD1/wEA/P/+/wAA+/8IAPn/BgD+//3/+f8RAAEADAD9/wcABQD+/wMACwD5//v//f8CAP7/GgABAP3/FgARAPf//v8EAAMABQAHAP//BwD5//D/9/8TAPr/cAVMDAIA+v8LAPz//v8LAGYF+AsCAAIA/f8DAPb/AwD7//7/dgUCDP//AgD2/wEA/v/9//f/AAALAPz/kQUCDP3/AgAFAAUA//8EAPT/AAABAPr//f/+/wAA+f/CBRoM+P8IAOH//v8AAP7/DgD0/wgA//8GAAEABAAJAA==";
//#part globeOptions
// a globe story's options, the airports story's look unsaid (a story writes const GLOBE = globeOptions({ ... }) in its
// engine/e2_scene.js before it takes @globe; colours [r, g, b] from 0 to 1; heights in the globe's radii)
function globeOptions(o) {
  return Object.assign({
    r: 1,                                      // the globe's radius in the scene's units
    land: true, lakes: true, grid: true,       // the land (else all sea), its lakes, the lines every 30 degrees
    atmosphere: true,                          // the glow round its edge
    ocean: [0.020, 0.058, 0.115], ground: [0.110, 0.170, 0.230], coast: [0.16, 0.55, 0.75], lines: [0.30, 0.55, 0.85],
    rim: [0.20, 0.45, 1.0], glow: [0.24, 0.52, 1.0], glowA: 0.55,
    sun: [-0.55, 0.42, 1.0],                   // where the light comes from, in the view's frame: over your left shoulder
    near: 0.9, far: 5, dragLat: true,          // a headset's zoom (heights above the surface) and its grip's east-west drag
    zoom: [0.35, 5],                           // a page's wheel and pinch, and a view from the room: the heights allowed
    explore: [26, -55, 3.5, 0, 0],             // explore mode's first view, [lat, lon, height, tilt, heading]
    views: {},                                 // named views the timeline's globe events give by name
    places: {},                                // named points [lat, lon, height] a globe set offers as anchors
    placeH: 0.004,                             // a place's or a point's height above the surface where it gives none
    flyLat: [0.85, -70, 75],                   // explore's flyTo: the latitude times [0], within [1] and [2] (the place a
                                               // little above the view's middle)
    dragSpeed: [0.2, 0.35, 3.4], maxLat: 80,   // a page's drag (orbitDrag): degrees a pixel [0] * (height + [1]) / [2], the
                                               // latitude within +-maxLat (the headset's drag is the shared dragGlobe's)
  }, o || {});
}
//#part globeBytes
// base64 to bytes
function globeBytes(b64) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
//#part globeRings
// rings of [lon, lat, lon, lat ...] (degrees) from GLOBE_LAND or GLOBE_LAKES: a count, each ring's length, then each point
// as a step from the one before, in 1/50 degree
function globeRings(b64) {
  const u8 = globeBytes(b64), dv = new DataView(u8.buffer);
  const n = dv.getUint32(0, true);
  let o = 4;
  const lens = [];
  for (let i = 0; i < n; i++, o += 2) lens.push(dv.getUint16(o, true));
  return lens.map(L => {
    const r = new Float32Array(2 * L);
    let x = 0, y = 0;
    for (let k = 0; k < L; k++, o += 4) {
      x += dv.getInt16(o, true); y += dv.getInt16(o + 2, true);
      r[2 * k] = x / 50; r[2 * k + 1] = y / 50;
    }
    return r;
  });
}
//#part globeW
// how wide the land's picture is: 4096 where the graphics card takes 8192 and the screen is big, 2048 in a headset's
// browser (v137: one channel, 8.4 MB at 4096 against 43 with its mipmaps as RGBA)
const globeW = caps => (caps && caps.maxTextureSize >= 8192 && Math.min(screen.width, screen.height) > 700 && !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent) ? 4096 : 2048);
//#part globeMask
// the land as a picture, W x W/2 (equirectangular), a byte a pixel (255 land, 0 sea; rows from the bottom as a texture has
// them), made a step at a time (a load step never runs long): step() draws the land, then cuts the lakes out, then reads the
// picture back 256 rows a step, and is true once M.mask is done; all() makes it at once. o: the globe's options (land,
// lakes); cpu: a canvas kept on the CPU (willReadFrequently: its read-back is a copy)
function globeMask(W, o, cpu) {
  const M = { W, mask: null, stage: 0, row: 0, cv: null, ctx: null };
  const draw = (rings, color) => {
    const ctx = M.ctx;
    ctx.fillStyle = color; ctx.beginPath();
    for (const r of rings) {
      for (let k = 0; k < r.length; k += 2) { const x = (r[k] + 180) / 360 * W, y = (90 - r[k + 1]) / 180 * (W / 2); if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath();
    }
    ctx.fill('evenodd');
  };
  M.step = () => {
    if (M.stage === 'done') return true;
    if (M.stage === 0) {
      M.cv = document.createElement('canvas'); M.cv.width = W; M.cv.height = W / 2;
      M.ctx = cpu ? M.cv.getContext('2d', { willReadFrequently: true }) : M.cv.getContext('2d');
      M.ctx.fillStyle = '#000'; M.ctx.fillRect(0, 0, W, W / 2);
      M.stage = 1; return false;
    }
    if (M.stage === 1) { if (!o || o.land !== false) draw(globeRings(GLOBE_LAND), '#fff'); M.stage = 2; return false; }
    if (M.stage === 2) { if (!o || (o.land !== false && o.lakes !== false)) draw(globeRings(GLOBE_LAKES), '#000'); M.mask = new Uint8Array(W * W / 2); M.row = 0; M.stage = 3; return false; }
    const H = W / 2, y0 = M.row, y1 = Math.min(H, y0 + 256), px = M.ctx.getImageData(0, y0, W, y1 - y0).data, mask = M.mask;
    for (let y = y0; y < y1; y++) { const r = (H - 1 - y) * W, i = (y - y0) * W * 4; for (let x = 0; x < W; x++) mask[r + x] = px[i + x * 4]; }
    M.row = y1;
    if (y1 < H) return false;
    M.cv.width = M.cv.height = 0; M.cv = M.ctx = null;
    M.stage = 'done'; return true;
  };
  M.all = () => { while (!M.step()); return M; };
  return M;
}
//#part globeTexture
// the land's picture sent to the graphics card as one channel, with its mipmaps (caps: the renderer's capabilities, for
// WebGL 2's red format and the anisotropy; aniso: a fixed anisotropy)
function globeTexture(mask, W, caps, aniso) {
  const tex = new THREE.DataTexture(mask, W, W / 2, caps && caps.isWebGL2 ? THREE.RedFormat : THREE.LuminanceFormat, THREE.UnsignedByteType);
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = aniso || Math.min(8, caps ? caps.getMaxAnisotropy() : 4);
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
//#part globeGLSL
// a colour or a number as GLSL writes it (1 as 1.0)
const globeGLSL = x => (Array.isArray(x) ? 'vec3(' + x.map(globeGLSL).join(', ') + ')' : Number.isInteger(x) ? x.toFixed(1) : String(x));
//#part globeMaterial
// the globe's surface: sea and land from the mask (tex), a soft coast, the sun (uL, set each frame: globeLight), a glint on
// the sea, the grid every 30 degrees fading towards the poles, a blue rim; o: the globe's options (globeOptions)
function globeMaterial(tex, o) {
  o = o || globeOptions();
  const g = globeGLSL;
  return new THREE.ShaderMaterial({
    uniforms: { uMask: { value: tex }, uL: { value: new THREE.Vector3(0, 0, 1) } },
    extensions: { derivatives: true },
    vertexShader: `
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  vUv = uv; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform sampler2D uMask; uniform vec3 uL;
varying vec2 vUv; varying vec3 vN, vW;
float grid(float x, float stp) {
  float f = abs(fract(x / stp + 0.5) - 0.5) * stp;
  return 1.0 - smoothstep(0.0, fwidth(x) * 1.2 + 0.04, f);
}
void main() {
  float m = texture2D(uMask, vUv).r;
  float mb = texture2D(uMask, vUv, 2.5).r;
  float land = smoothstep(0.3, 0.7, m);
  float coast = 1.0 - smoothstep(0.0, 0.26, abs(mb - 0.5));
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float dif = max(dot(n, uL), 0.0);
  float spec = pow(max(dot(n, normalize(uL + v)), 0.0), 70.0) * (1.0 - land) * 0.22;
  vec3 base = mix(${g(o.ocean)}, ${g(o.ground)}, land);
  float lon = vUv.x * 360.0, lat = vUv.y * 180.0 - 90.0;
  float g = max(grid(lon, 30.0) * (1.0 - smoothstep(70.0, 86.0, abs(lat))), grid(lat, 30.0));
  vec3 col = base * (0.30 + 0.95 * dif) + vec3(spec) + ${g(o.coast)} * coast * 0.42 * (0.45 + 0.55 * dif);
  col += ${g(o.lines)} * g * ${o.grid === false ? '0.0' : '0.07'};
  col += ${g(o.rim)} * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`,
  });
}
//#part atmosphereMaterial
// the globe's glow; o: the globe's options (glow, glowA)
function atmosphereMaterial(o) {
  o = o || globeOptions();
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uCenter: { value: new THREE.Vector3() }, uRadius: { value: 1 } },
    // One mesh holds two shapes (v137): a ring turned to the viewer, which covers only the glow's band of the view (the sphere
    // covered the whole disc of the globe for nothing: a headset's fill rate), and, for a viewer within 1.12 radii of the
    // globe's middle, where a ring cannot be worked out, the sphere as before. The shape not wanted is thrown out of the
    // view in the vertex shader (no fragments). A ring vertex (aRing.w 1) is at angle (aRing.x, aRing.y) round the globe's
    // middle in the plane across the view, at the distance that makes the view ray through it pass the middle at aRing.z
    // radii (the impact parameter the fragment shader reads); wound the other way round, so BackSide draws it as the sphere.
    vertexShader: `attribute vec4 aRing; uniform vec3 uCenter; uniform float uRadius; varying vec3 vW;
void main() {
  vec3 toC = uCenter - cameraPosition; float D = length(toC);
  bool ring = aRing.w > 0.5, near = D < 1.12 * uRadius;
  if (ring == near) { vW = vec3(0.0); gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 w;
  if (ring) {
    vec3 f = toC / D, r = normalize(cross(f, abs(f.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), u = cross(r, f);
    float b = aRing.z * uRadius, rr = b * D / sqrt(max(D * D - b * b, 1e-6));
    w = vec4(uCenter + rr * (aRing.x * r + aRing.y * u), 1.0);
  } else w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`,
    // globe centre and radius are uniforms so the glow still fits when the globe is moved and scaled;
    // the glow goes in alpha (same additive result) so passthrough AR is not covered by black
    fragmentShader: `
uniform vec3 uCenter; uniform float uRadius;
varying vec3 vW;
void main() {
  vec3 d = normalize(vW - cameraPosition);
  float b = length(cross(cameraPosition - uCenter, d)) / uRadius;
  float glow = pow(smoothstep(0.955, 1.0, b) * (1.0 - smoothstep(1.0, 1.045, b)), 2.0);
  gl_FragColor = vec4(${globeGLSL(o.glow)}, glow * ${globeGLSL(o.glowA)});
}`,
  });
}
//#part globeSphere
// the globe's sphere (radius 1: its group scales it) with its surface (mat: globeMaterial)
const globeSphere = mat => new THREE.Mesh(new THREE.SphereGeometry(1, 160, 100), mat);
//#part globeAtmosphere
// the glow's mesh (mat: atmosphereMaterial): a sphere, and a ring turned to the viewer (see atmosphereMaterial), drawn
// after the globe (order: its renderOrder), never culled
function globeAtmosphere(mat, order) {
  const atmG = new THREE.SphereGeometry(1.055, 96, 64), nv0 = atmG.attributes.position.count, RS = 128;
  const ap = new Float32Array((nv0 + 2 * RS) * 3), ar = new Float32Array((nv0 + 2 * RS) * 4), ai = Array.from(atmG.index.array);
  ap.set(atmG.attributes.position.array);
  for (let i = 0; i < RS; i++) {
    const a = i / RS * Math.PI * 2, v = nv0 + 2 * i, w = nv0 + 2 * ((i + 1) % RS);   // (inner and outer vertex of each step round the ring)
    ar.set([Math.cos(a), Math.sin(a), 0.94, 1], 4 * v); ar.set([Math.cos(a), Math.sin(a), 1.06, 1], 4 * (v + 1));
    ai.push(v, w, v + 1, w, w + 1, v + 1);
  }
  atmG.setAttribute('position', new THREE.BufferAttribute(ap, 3)); atmG.setAttribute('aRing', new THREE.BufferAttribute(ar, 4)); atmG.setIndex(ai);
  const atm = new THREE.Mesh(atmG, mat);
  atm.renderOrder = order === undefined ? 5 : order; atm.frustumCulled = false;
  return atm;
}
//#part globeLight
// a globe lit for the eye that draws it (a draw hook's, run just before the globe is drawn: the camera read from its
// matrixWorld, never recomposed, v228): the glow's middle and size from the globe's matrixWorld (mw), the sun from over
// your left shoulder (sun: [x, y, z] in the view's frame; turning with the camera on a screen, fixed in the room in a
// headset: the rig's turn); gm, am: the surface's and the glow's materials (either may be null)
const _glq = new THREE.Quaternion(), _gls = new THREE.Vector3(), _glL = new THREE.Vector3();
function globeLight(renderer, cam, mw, rig, gm, am, sun) {
  if (am) { am.uniforms.uCenter.value.setFromMatrixPosition(mw); am.uniforms.uRadius.value = _gls.setFromMatrixScale(mw).x; }
  if (renderer.xr && renderer.xr.isPresenting && rig) rig.getWorldQuaternion(_glq); else _glq.setFromRotationMatrix(cam.matrixWorld);
  const s = sun || [-0.55, 0.42, 1.0];
  _glL.set(s[0], s[1], s[2]).normalize().applyQuaternion(_glq);
  if (gm) gm.uniforms.uL.value.copy(_glL);
}
//#part globeShows
// how far point p on (or over) a globe of radius r at the middle shows from a camera at c (both in the globe's frame): 1 in
// front, fading out over 3% of the radius as it slips behind the globe's edge (labelFade asks a set's shows)
function globeShows(p, c, r) {
  r = r || 1;
  const dx = p[0] - c.x, dy = p[1] - c.y, dz = p[2] - c.z, d = Math.hypot(dx, dy, dz);
  const ux = dx / d, uy = dy / d, uz = dz / d, s = -(c.x * ux + c.y * uy + c.z * uz);
  return s < d ? clamp((Math.hypot(c.x + ux * s, c.y + uy * s, c.z + uz * s) - r) / (0.03 * r), 0, 1) : 1;
}
//#part globeXYZ
// a place [lat, lon] at height h above the surface of a globe of radius r, as [x, y, z] (y up, lon 0 towards +x, 90 E
// towards -z, the airports story's frame); into o where given
function globeXYZ(lat, lon, h, r, o) {
  const la = lat * D2R, lo = lon * D2R, R = (r || 1) * (1 + (h || 0));
  o = o || [0, 0, 0];
  o[0] = R * Math.cos(la) * Math.cos(lo); o[1] = R * Math.sin(la); o[2] = -R * Math.cos(la) * Math.sin(lo);
  return o;
}
//#part globeLL
// a direction [x, y, z] as [lat, lon] (degrees)
const globeLL = v => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [Math.asin(clamp(v[1] / n, -1, 1)) / D2R, Math.atan2(-v[2], v[0]) / D2R]; };
//#part globeKm
// the great-circle distance between [lat, lon] a and b, in km on the Earth (6371 km)
function globeKm(la1, lo1, la2, lo2) {
  const a = la1 * D2R, b = la2 * D2R, c = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos((lo2 - lo1) * D2R);
  return 6371 * Math.acos(clamp(c, -1, 1));
}
//#part globeSet
// a globe as a set, for a story whose globe is just the Earth (the airports story makes its own, with its airports and
// routes on it, from the same parts): SETS.earth = K => globeSet(K, GLOBE, 'earth'), and SETS.earth.prep = () =>
// globePrep(GLOBE) to draw its land in the load's steps (name: the set's key, 'globe' unsaid; both as functions: a set's file
// is pasted before engine/e2_scene.js states GLOBE). The sphere with its land, lakes and grid, its
// glow, lit from over your shoulder, every shader faded with the set; its radius o.r; anchors centre and each of o.places
// ({ name: [lat, lon, height] }); shows (its labels fade as their point slips behind it: labelFade); point(at): a place
// [lat, lon] written 'lat_lon' (48.2_16.4), for a label or a sound; its views (the engine's, for cam and explore mode's
// scenes): default, explore's first view (o.explore), and each of o.views ({ name: [lat, lon, height] }). Its group's
// children: o.order sets the sphere's and the glow's draw order (0 and 5 unsaid)
function globeSet(K, o, name) {
  const { THREE } = K;
  o = o || globeOptions();
  const set = K.newSet(name || 'globe'), G = new THREE.Group(), r = o.r || 1;
  G.scale.setScalar(r);
  set.group.add(G);
  const M = o.mask && o.mask.stage === 'done' ? o.mask : globeMask(globeW(GL.renderer && GL.renderer.capabilities), o, true).all();
  const W = M.W, tex = globeTexture(M.mask || new Uint8Array(W * W / 2), W, GL.renderer && GL.renderer.capabilities);
  const fade = m => {
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
    m.transparent = true;
    set.mats.push(m);
    return m;
  };
  const gm = fade(globeMaterial(tex, o)), sphere = globeSphere(gm);
  sphere.renderOrder = o.order ? o.order[0] : 0;
  G.add(sphere);
  const am = o.atmosphere === false ? null : fade(atmosphereMaterial(o));
  if (am) G.add(globeAtmosphere(am, o.order ? o.order[1] : 5));
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => globeLight(renderer, cam, G.matrixWorld, set.group.parent && set.group.parent.parent, gm, am, o.sun);
  set.group.add(probe);
  const anchors = { centre: [0, 0, 0] };
  const ph = o.placeH !== undefined ? o.placeH : 0.004;
  for (const [n, p] of Object.entries(o.places || {})) anchors[n] = globeXYZ(p[0], p[1], p.length > 2 ? p[2] : ph, r);
  const ll = /^(-?\d+(?:\.\d+)?)_(-?\d+(?:\.\d+)?)$/;
  return Object.assign(set, {
    params: {}, update() {}, anchors, labels: [],
    keepClear: true,   // the globe is drawn where its geometry is: a headset keeps it clear of your head
    cam: Object.assign({ default: globeToView(o.explore) }, ...Object.entries(o.views || {}).map(([n, c]) => ({ [n]: globeToView(c) }))),
    shows: (p, c) => globeShows(p, c, r),
    point: at => { const m = ll.exec(at); return m ? globeXYZ(+m[1], +m[2], ph, r) : null; },
    globe: { group: G, sphere, globeMat: gm, atmMat: am },
  });
}
//#part globePrep
// a step of a globe set's land, drawn in the load's steps (SETS.earth.prep = () => globePrep(GLOBE)): true once done; the
// mask kept on the options (o.mask), which globeSet takes
const globePrep = o => { try { if (!o.mask) o.mask = globeMask(globeW(GL.renderer && GL.renderer.capabilities), o, true); return o.mask.step(); } catch (e) { console.warn('globe: no land', e); return true; } };
//#part globePose
// ---------------------------------------------------------- the globe's camera --
// A globe view is [lat, lon, height, tilt, heading]: the camera looks at the point of the surface at [lat, lon] from height
// above it (in the globe's radii, GLOBE.r), leaning back by tilt degrees (towards the south at heading 0) and turned by
// heading. globePose gives its place C, the point it looks at T and its up; the engine's views hold it as [lon + 90, lat,
// distance from the middle, 0, 0, 0 ...] (globeToView: e3_story's @globecam), the story's views carry it whole in v[12] to
// v[16] (storyCam~3), explore mode's its tilt and heading in orbit.cur[6] and [7] (EXV is drawn from them): with them 0 it
// is the engine's own picture of the globe's middle (the headset's xrPlace turns and sizes the globe from v[0] to v[2] alone)
// (its vectors and the answer kept: it runs every frame; the callers copy what they need at once)
const _cpU = new THREE.Vector3(), _cpN = new THREE.Vector3(), _cpE = new THREE.Vector3(), _cpF = new THREE.Vector3(), _cpP = { C: new THREE.Vector3(), T: new THREE.Vector3(), up: new THREE.Vector3() };
function globePose(lat, lon, dist, tilt, heading) {
  const la = lat * D2R, lo = lon * D2R, ti = tilt * D2R, he = heading * D2R, r = GLOBE.r;
  const U = _cpU.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
  const Nn = _cpN.set(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo));
  const E = _cpE.set(-Math.sin(lo), 0, -Math.cos(lo));
  const hint = Nn.multiplyScalar(Math.cos(he)).add(E.multiplyScalar(Math.sin(he)));
  const T = _cpP.T.copy(U).multiplyScalar(r);
  const Cp = _cpP.C.copy(T).addScaledVector(U, Math.cos(ti) * dist * r).addScaledVector(hint, -Math.sin(ti) * dist * r);
  const F = _cpF.copy(T).sub(Cp).normalize();
  _cpP.up.copy(hint).addScaledVector(F, -hint.dot(F)).normalize();
  return _cpP;
}
//#part applyCamera~2
// the globe's camera on a page: a story's view carries its globe view whole (v[12] to v[16]); explore's (EXV) is the
// engine's [az, el, distance] with orbit.cur[6] and [7] its tilt and heading. GL.fit stands back from the globe's middle
// (no narrow factor, FIT or LOW for a globe: GL.fit alone)
const _acC = [0, 0, 0, 0, 0];   // (kept: no array a frame)
function applyCamera(v) {
  const c = _acC;
  if (v.length > 16 && v !== EXV) for (let k = 0; k < 5; k++) c[k] = v[12 + k];
  else { c[0] = v[1]; c[1] = v[0] - 90; c[2] = v[2] / GLOBE.r - 1; c[3] = v === EXV ? orbit.cur[6] || 0 : 0; c[4] = v === EXV ? orbit.cur[7] || 0 : 0; }
  const { C, T, up } = globePose(c[0], c[1], (c[2] + 1) * (GL.fit || 1) - 1, c[3], c[4]);
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
//#part CELLD
// ============================================================ A CELL DRAWN ==
// (S1, 9 December 2026; tools/engine/SPEC.md, "The cell (S1)") the cell's skins, drawn once from CELLK's model: the shader
// both cells drew them with (ppicell's and spatial's shellMaterial: a lit rim, see-through, no depth written; the ER's
// sheets perforated by CELLK's erMask, the mitochondria's cristae), the copies of each organelle merged into one geometry
// (mergeCopies), so a skin is one draw: the plasma membrane, the nucleus, its pores, the nucleolus, the ER, the Golgi, the
// mitochondria (an outer and an inner membrane), the lysosomes, endosomes and peroxisomes, the centrosome, and the
// cytoskeleton (one LineSegments: microtubules and an actin web under the membrane). 12 draws; at the default detail 0.5
// (the exposome's halved spheres) 28,024 triangles, at 1 (the segments the two cells use) 115,584 (CELLK.tris). Small skins and the ER
// draw their front faces only (spatial's: headsets are short of fill), the membrane, the nucleus and the Golgi both.
// CELLD.skins(K, set, C, o) -> { group, orgs (by CELLK.ORGS' key: the materials of that organelle), objs (by key: its
//   meshes and lines), mats, alpha(key, a) (an organelle's strength, 0 to 1: its materials' uK; at 0 its draws hidden, no
//   call spent on what is not yet shown), tris }; o: { detail (0.5), pores (true), cytosk (true) }. The materials take the
//   set's fade (set.uA) and go into set.mats
const CELLD = (() => {
  // (the shell material: rgb as a GLSL vec3's text, its alpha at the middle and the rim; kind 'er' or 'mito')
  function shell(set, rgb, a0, a1, kind, front) {
    const defs = kind === 'er' ? '#define ER\n' : kind === 'mito' ? '#define MITO\n' : '', own = !!kind;
    const m = new THREE.ShaderMaterial({
      uniforms: { uL: { value: new THREE.Vector3(0, 0, 1) }, uA: set.uA, uK: { value: 1 }, uG: { value: new THREE.Vector3(0, 1, 0) } },
      transparent: true, depthWrite: false, side: front ? THREE.FrontSide : THREE.DoubleSide,
      vertexShader: (own ? 'attribute vec3 aO; attribute float aP; varying float vP;\n' : '') + `varying vec3 vN, vW, vO;
void main() { vO = ${own ? 'aO' : 'position'};${own ? ' vP = aP;' : ''} vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: defs + (own ? 'varying float vP;\n' : '') + `uniform vec3 uL, uG; uniform float uA, uK; varying vec3 vN, vW, vO;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 2.5);
  float lit = 0.75 + 0.25 * max(dot(n, uL), 0.0);
  float a = ${a0} + ${a1} * rim;
  vec3 col = vec3(${rgb}) * lit;
#ifdef ER
  vec3 d = normalize(vO);
  float k = vP;
  float m = sin(5.3 * d.x + 1.7 * k + 0.3) * sin(4.1 * d.y - 0.9 * k + 1.1) * sin(4.7 * d.z + 2.3 * k + 0.5)
    + 0.45 * sin(9.1 * d.x - 6.3 * d.z + 3.1 * k) * sin(7.7 * d.y + 5.2 * d.x - 1.3 * k) + 0.18 - max(0.0, dot(d, uG) - 0.72) * 6.0;
  float sheet = smoothstep(0.0, 0.06, m);
  if (sheet < 0.01) discard;
  float edge = 1.0 - smoothstep(0.06, 0.24, m);
  a = (a + 0.07 * edge) * sheet;
  col += vec3(0.2, 0.45, 0.3) * edge * 0.35;
#endif
#ifdef MITO
  float x = vO.x / vP;
  float crista = 1.0 - smoothstep(0.0, 0.16, abs(fract(x * 4.5 + 0.5) - 0.5) * 2.0);
  a += 0.16 * crista * (1.0 - abs(x));
  col += vec3(0.4, 0.15, 0.1) * crista;
#endif
  gl_FragColor = vec4(col, a * uA * uK);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // copies of geometries merged into one, each vertex keeping its own coordinates (aO: scaled, not turned or moved, as the
  // two cells scaled their geometry first: a mitochondrion's x over its length aP runs -1 to 1, its cristae's) and its
  // copy's number (aP: the ER's sheet, a mitochondrion's length) where own; { geo, pos, quat, scale, k }
  function merge(list, own) {
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geo.attributes.position.count; ni += o.geo.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), O = own ? new Float32Array(nv * 3) : null, A = own ? new Float32Array(nv) : null, I = new Uint32Array(ni);
    const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1);
    let ov = 0, oi = 0;
    for (const o of list) {
      const g = o.geo, gp = g.attributes.position, gn = g.attributes.normal, sc = o.scale || s1;
      m.compose(o.pos ? p0.set(o.pos[0], o.pos[1], o.pos[2]) : p0.set(0, 0, 0), o.quat || q0, o.scale || s1);
      nm.getNormalMatrix(m);
      for (let i = 0; i < gp.count; i++) {
        const j = 3 * (ov + i);
        v.fromBufferAttribute(gp, i); if (O) { O[j] = v.x * sc.x; O[j + 1] = v.y * sc.y; O[j + 2] = v.z * sc.z; A[ov + i] = o.k || 0; }
        v.applyMatrix4(m); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z;
        v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z;
      }
      for (let i = 0; i < g.index.count; i++) I[oi + i] = g.index.array[i] + ov;
      ov += gp.count; oi += g.index.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    if (own) { g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aP', new THREE.BufferAttribute(A, 1)); }
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  }
  function skins(K, set, C, o) {
    o = o || {};
    const S = CELLK.SEG(o.detail), group = new THREE.Group(), orgs = {}, objs = {}, all = [], MITO_IN = 0.72;
    for (const [k] of CELLK.ORGS) { orgs[k] = []; objs[k] = []; }
    let tris = 0;
    const add = (g, mat, org, order) => {
      const m = new THREE.Mesh(g, mat);
      m.renderOrder = order; m.matrixAutoUpdate = false; m.updateMatrix();
      group.add(m); orgs[org].push(mat); objs[org].push(m); if (!all.includes(mat)) all.push(mat);
      tris += g.index ? g.index.count / 3 : 0;
      return m;
    };
    const V = (a, b, c) => new THREE.Vector3(a, b, c), sphere = (r, [w, h], t0, tl) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, t0 || 0, tl === undefined ? Math.PI : tl);
    const pmG = sphere(1, S.pm); pmG.scale(C.pm[0], C.pm[1], C.pm[2]); pmG.computeVertexNormals();
    add(pmG, shell(set, '0.35, 0.75, 0.95', 0.02, 0.40), 'pm', 1);
    add(merge([{ geo: sphere(C.nuc.r, S.nuc), pos: C.nuc.c }]), shell(set, '0.66, 0.54, 1.0', 0.045, 0.5), 'nuc', 1);
    if (o.pores !== false && C.pores.length) {
      const tor = new THREE.TorusGeometry(0.0125, 0.0035, S.pore[0], S.pore[1]), z = V(0, 0, 1);
      add(merge(C.pores.map(d => ({ geo: tor, pos: [C.nuc.c[0] + d[0] * C.nuc.r, C.nuc.c[1] + d[1] * C.nuc.r, C.nuc.c[2] + d[2] * C.nuc.r], quat: new THREE.Quaternion().setFromUnitVectors(z, V(d[0], d[1], d[2])) }))),
        shell(set, '0.55, 0.68, 1.0', 0.35, 0.4, '', true), 'nuc', 2);
    }
    add(merge([{ geo: sphere(C.nucl.r, S.nucl), pos: C.nucl.c }]), shell(set, '0.95, 0.6, 1.0', 0.12, 0.45, '', true), 'nucl', 2);
    const erM = shell(set, '0.3, 0.9, 0.6', 0.04, 0.27, 'er', true);
    erM.uniforms.uG.value.set(C.gdir[0], C.gdir[1], C.gdir[2]);
    add(merge(C.er.r.map((r, k) => ({ geo: sphere(r, S.er), pos: C.nuc.c, k })), true), erM, 'er', 3);
    const gq = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(C.gdir[0], C.gdir[1], C.gdir[2]));
    add(merge(C.golgi.r.map((r, k) => ({ geo: sphere(r, S.golgi, 0, C.golgi.ang[k]), pos: C.nuc.c, quat: gq }))), shell(set, '1.0, 0.64, 0.25', 0.12, 0.48), 'golgi', 4);
    // (each mitochondrion's two membranes: the outer skin and an inner one, MITO_IN of its size)
    const mg = sphere(1, S.mito);
    add(merge(C.mitos.flatMap(m => [1, MITO_IN].map(f => ({ geo: mg, pos: m.c, scale: V(m.a * f, m.b * f, m.b * f), quat: new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(m.axis[0], m.axis[1], m.axis[2])), k: m.a * f }))), true),
      shell(set, '1.0, 0.42, 0.36', 0.07, 0.5, 'mito', true), 'mito', 5);
    const ball = sphere(1, S.ball);
    const balls = (list, rgb, a0, a1, org, order) => add(merge(list.map(b => ({ geo: ball, pos: b.c, scale: V(b.r, b.r, b.r) }))), shell(set, rgb, a0, a1, '', true), org, order);
    balls(C.lysos, '1.0, 0.4, 0.78', 0.14, 0.5, 'lyso', 6);
    balls(C.endos, '0.2, 0.88, 0.82', 0.08, 0.5, 'endo', 7);
    balls(C.peroxs, '0.78, 0.95, 0.3', 0.16, 0.5, 'perox', 8);
    // (the centrosome: two centrioles at right angles; the cytoskeleton: microtubules from it, an actin web under the membrane)
    const cg = new THREE.CylinderGeometry(0.007, 0.007, 0.03, S.centro[0], 1), c = C.centro;
    add(merge([{ geo: cg, pos: c }, { geo: cg, pos: [c[0] + 0.012, c[1], c[2] + 0.01], quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.4)) }]),
      shell(set, '0.85, 0.9, 1.0', 0.35, 0.4, '', true), 'cytosk', 9);
    if (o.cytosk !== false) {
      const seg = [], ar = CELLK.rng(41), v3 = K.v3;
      for (const m of C.mts) for (let k = 0; k < m.length - 1; k++) seg.push(...m[k], ...m[k + 1]);
      for (let i = 0; i < 520; i++) {
        const z = ar() * 2 - 1, t = ar() * Math.PI * 2, s = Math.sqrt(1 - z * z), p = [s * Math.cos(t), z, s * Math.sin(t)];
        const q = v3.mul(p, (0.935 + 0.02 * ar()) / C.eScale(p)), n = v3.norm(q), d = v3.norm(Math.abs(n[0]) < 0.9 ? v3.cross(n, [1, 0, 0]) : v3.cross(n, [0, 1, 0])), b2 = v3.cross(n, d), a = ar() * Math.PI, L = 0.03 + 0.05 * ar();
        const w = v3.add(v3.mul(d, Math.cos(a)), v3.mul(b2, Math.sin(a)));
        seg.push(...v3.sub(q, v3.mul(w, L / 2)), ...v3.add(q, v3.mul(w, L / 2)));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
      const mat = new THREE.ShaderMaterial({ uniforms: { uA: set.uA, uK: { value: 1 } }, transparent: true, depthWrite: false,
        vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uA, uK; void main() { gl_FragColor = vec4(0.75, 0.82, 0.9, 0.16 * uA * uK); }' });
      set.mats.push(mat);
      const ls = new THREE.LineSegments(g, mat);
      ls.renderOrder = 3; ls.matrixAutoUpdate = false; ls.updateMatrix();
      group.add(ls); orgs.cytosk.push(mat); objs.cytosk.push(ls); all.push(mat);
    }
    const alpha = (k, a) => { const M = orgs[k], J = objs[k]; for (let i = 0; i < M.length; i++) M[i].uniforms.uK.value = a; for (let i = 0; i < J.length; i++) J[i].visible = a > 0; };
    return { group, orgs, objs, mats: all, alpha, tris };
  }
  return { shell, merge, skins };
})();
//#part cellSet
// (S1) the cell as a story's set: SETS.cell = K => cellSet(K, { proteins: YOURKEY_DATA.proteins, per: 6, moves: [...] },
// 'cell'). Its options: proteins (CELLK.parse's lines, or its list), per (balls a protein in each of its places: 6), size
// (a ball's radius: 0.013, the cell's radius 1), seed (the spots' salt: 1), moves (CELLK.moves' list: [{ sym, from, to, at }]),
// detail (the skins': 0.5), pores, cytosk (false: none), cell (CELLK.model's options), way (the balls' BALLD way: 'ico80', real
// spheres, up to spheres balls, else 'imp'), spheres (that count: DRAW.spheres80, 10,000, measured for balls alone; a
// story or a bench A/B lowers it should the skins and the balls together go over the frame). The proteins are one draw (BALLD), coloured by their place. The set (k
// its key): params <k>_shell (the skins' strength, 0 to 1), <k>_org (the organelles revealed in CELLK.ORGS' order, 0 to
// 10, each easing in over one: 1 the membrane alone), <k>_prot (the proteins revealed, 0 to 1, each at its turn), <k>_iso
// (a place's number, CELLK.ix: its proteins and its organelle bright, the rest dim; -1 none: a step param), <k>_sel (a
// protein's number in the list: its balls larger and bright, the rest dim; -1 none: a step param) and <k>_move (0 to 1: the
// moves, each over its own stretch of it, seekable); update(S, t) depends only on these. Anchors: centre, each organelle
// (pm, nuc, nucl, ne, er, golgi, mito, lyso, endo, perox, cytosk, centro), sel (the selected protein's first ball, where
// it is now) and mover (the first move's first traveller, where it is now). Views: default (the whole cell), close and
// nucleus. keepClear (the skins, not the balls: inside the membrane). cellv: the Cell tab's hold on it (@cell-pane:
// { key, P, L, C, used, hit(rc) -> { i, p, t } or null, pos(i) -> [x, y, z] in the set's frame }). A set's controls: its view
function cellSet(K, O, name) {
  const { clamp } = K, k = name || 'cell', set = K.newSet(k);
  O = O || {};
  const C = CELLK.model(O.cell || {}), P = typeof O.proteins === 'string' ? CELLK.parse(O.proteins) : O.proteins || [];
  const L = CELLK.layout(C, P, { per: O.per, size: O.size, seed: O.seed }), M = CELLK.moves(C, L, P, O.moves || []), A = CELLK.anchors(C);
  const sk = CELLD.skins(K, set, C, { detail: O.detail, pores: O.pores, cytosk: O.cytosk });
  set.group.add(sk.group);
  // the proteins: one draw, real spheres while few
  const lim = O.spheres !== undefined ? O.spheres : (typeof DRAW === 'object' && DRAW && DRAW.spheres80) || BALLD.DEF.spheres80, NORG = CELLK.ORGS.length;
  const B = BALLD.make({ n: Math.max(1, L.n), count: L.n, ball: L.ball.slice(), way: O.way || (L.n <= lim ? 'ico80' : 'imp'), set, name: k + ':proteins' });
  set.group.add(B.group);
  // (each ball's travel: -1 none, else its move; the balls a move ends on, hidden while it moves)
  const mvOf = new Int16Array(L.n).fill(-1), endOf = new Int16Array(L.n).fill(-1);
  M.forEach((m, j) => { for (let i = 0; i < m.count; i++) mvOf[m.first + i] = j; for (let i = 0; i < m.toN; i++) endOf[m.to0 + i] = j; });
  const COL = CELLK.PLACES.map(p => p[3]), toIx = M.map(m => CELLK.ix(m.to));
  const byte = s => (s >= 1 ? 255 : s <= 0 ? 0 : Math.max(1, Math.round(s * 127)));
  // (what was drawn last: the colours and sizes are written again only when one of these changed)
  const last = [NaN, NaN, NaN, NaN];
  let mvU = -1;
  function paint(pr, iso, sel, u) {
    for (let i = 0; i < L.n; i++) {
      let q = L.place[i], c = COL[q], s = clamp((pr * 1.15 - L.rand[i]) / 0.15, 0, 1), r = c[0], g = c[1], b = c[2];
      const j = mvOf[i];
      if (j >= 0) {   // (a traveller: its colour turns to its new place's as it passes the middle of its way; no new array)
        const w = CELLK.moveU(M[j], u, L.rand[i]), q2 = toIx[j], c2 = COL[q2];
        if (w >= 0.6) q = q2;
        if (w > 0 && w < 1) { const f = clamp((w - 0.3) / 0.4, 0, 1); r += (c2[0] - r) * f; g += (c2[1] - g) * f; b += (c2[2] - b) * f; } else if (w >= 1) { r = c2[0]; g = c2[1]; b = c2[2]; }
      } else if (endOf[i] >= 0) s = 0;
      let k2 = 1;
      if (iso >= 0 && q !== iso) { k2 = 0.25; s *= 0.35; }
      const mine = sel >= 0 && L.prot[i] === sel;
      if (sel >= 0 && !mine) k2 *= 0.4;
      const lift = mine ? 0.35 : 0;
      B.color(i, Math.min(1, r * k2 + lift), Math.min(1, g * k2 + lift), Math.min(1, b * k2 + lift));
      B.show(i, byte(s));
      B.ball[4 * i + 3] = L.size * (mine ? 1.6 : 1);
    }
    B.tinted(); B.moved();
  }
  let selNow = -1, uNow = 0;
  // (each anchor its own array, written in place: one caller holding sel and mover sees both)
  const _s = [0, 0, 0], _m = [0, 0, 0];
  const ballAt = (i, a) => { a[0] = B.ball[4 * i]; a[1] = B.ball[4 * i + 1]; a[2] = B.ball[4 * i + 2]; return a; };
  const anchors = Object.assign({}, A, {
    sel: () => (selNow >= 0 && L.of[selNow] && L.of[selNow][1] ? ballAt(L.of[selNow][0], _s) : A.centre),
    mover: () => (M.length && M[0].count ? ballAt(M[0].first, _m) : A.centre),
  });
  const p = {};
  p[k + '_a'] = 0; p[k + '_shell'] = 1; p[k + '_org'] = CELLK.ORGS.length; p[k + '_prot'] = 1; p[k + '_iso'] = -1; p[k + '_sel'] = -1; p[k + '_move'] = 0;
  const views = { default: [20, 12, 3.4, 0, 0, 0], close: [30, 8, 2.3, 0, 0, 0], nucleus: [25, 10, 1.5, C.nuc.c[0], C.nuc.c[1], C.nuc.c[2]] };
  return Object.assign(set, {
    params: p,
    update(S) {
      const sh = clamp(S[k + '_shell'], 0, 1), org = S[k + '_org'], iso = Math.round(S[k + '_iso']), io = iso >= 0 && iso < CELLK.PLACES.length ? CELLK.org(CELLK.PLACES[iso][0]) : -1;
      for (let j = 0; j < NORG; j++) sk.alpha(CELLK.ORGS[j][0], sh * clamp(org - j, 0, 1) * (iso >= 0 && j !== io ? 0.3 : 1));
      const pr = clamp(S[k + '_prot'], 0, 1), sel = Math.round(S[k + '_sel']), u = clamp(S[k + '_move'] || 0, 0, 1);
      selNow = sel >= 0 && sel < P.length ? sel : -1; uNow = u;
      if (u !== mvU) { for (let j = 0; j < M.length; j++) { const m = M[j]; CELLK.moveAt(C, L, m, u, B.ball); B.moved(m.first, m.count); } mvU = u; }
      if (pr !== last[0] || iso !== last[1] || selNow !== last[2] || u !== last[3]) { last[0] = pr; last[1] = iso; last[2] = selNow; last[3] = u; paint(pr, iso, selNow, u); }
      B.group.visible = pr > 0;
    },
    anchors, labels: [],
    // (the skins kept clear of your head; the balls, inside the membrane, not sampled)
    keepClear: o => (B.objects().includes(o) ? () => false : null),
    cam: views,
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Close'], ['nucleus', 'Nucleus']] }],
    explore() { return { [k + '_org']: CELLK.ORGS.length, [k + '_prot']: 1 }; },
    cellv: {
      key: k, P, L, C, M, used: L.used, balls: B, tris: () => sk.tris + B.stats().tris,
      hit: rc => { if (!set.group.visible || !B.group.visible) return null; const h = B.pick(rc.ray.origin, rc.ray.direction); return h.i >= 0 ? { i: h.i, p: L.prot[h.i], t: h.t } : null; },
      pos: i => ballAt(i, [0, 0, 0]),
    },
  });
}
//#part protPrep
// ============================================================== PROTEINS ==
// (S2, 9 December 2026; tools/engine/SPEC.md, "Proteins (S2)") a step of a protein set's making, in the load's steps
// (SETS.prot.prep = ms => protPrep(PROT, ms)): the story's proteins read (PROTK.parse), their structure files fetched from
// the story's own models/ folder (O.urlOf, unsaid f => pkgUrl('models/' + f); molReady: a file that cannot be had leaves its
// protein out, said in the console), each one's coarse balls (molCoarse: the file's own list, else fitted once), then the
// crowd packed a slice a step (PROTK.packer, ms milliseconds); true once done. What it made is kept on the options (O.made:
// { P, coarse, A (PROTK's arrays, the crowd's middles in angstroms), side, hole }), so the set is made at once from it; a
// set made without its prep (a test, the set harness) does it all in one go
function protPrep(O, ms) {
  const st = O.made || (O.made = { P: null, coarse: null, job: null, A: null, done: false });
  if (st.done) return true;
  if (!st.P) st.P = typeof O.proteins === 'string' ? PROTK.parse(O.proteins) : (O.proteins || []);
  const urlOf = O.urlOf || (f => pkgUrl('models/' + f));
  if (!molReady(urlOf, st.P.map(p => p.key))) return false;
  if (!st.coarse) {
    // (a protein whose file did not come, or has no surface, has no balls: neither drawn nor packed)
    st.coarse = st.P.map(p => { const m = MOLS.m[p.key]; return m && m.res && !m.err ? molCoarse(m) : []; });
    const C = O.crowd === false ? null : Object.assign({ side: 550, want: 600, tol: 0.9, seed: 23, misses: 400 }, O.crowd || {});
    st.side = C ? C.side : 0;
    // (the hero's room in the crowd's middle: the largest protein's reach, so the one shown alone shrinks into a gap of its
    // own, <k>_fit; o.hole false: none)
    st.hole = C && O.hole !== false ? Math.max(0, ...st.P.map((p, i) => { const m = MOLS.m[p.key]; return Math.max(PROTK.reach(st.coarse[i]), m && m.head && !m.err ? m.head.radius : 0); })) : 0;
    if (C) st.job = PROTK.packer({ kinds: st.P.map((p, i) => ({ balls: st.coarse[i], share: p.share })), side: C.side, want: C.want, tol: C.tol, seed: C.seed, misses: C.misses,
      obst: st.hole ? [{ p: [0, 0, 0], r: st.hole }] : [] });
    if (ms !== Infinity) return false;
  }
  if (st.job && !st.job.step(ms === undefined ? 25 : ms)) return false;
  st.A = st.job ? st.job.arrays() : { n: 0, kind: new Uint8Array(0), pos: new Float32Array(0), quat: new Float32Array(0), ph: new Float32Array(0), count: st.P.map(() => 0) };
  st.job = null; st.done = true;
  return true;
}
//#part protSet
// (S2) proteins as a story's set: one protein at three distances (the hero) and a crowd of them at three distances (MOLC),
// SETS.prot = K => protSet(K, PROT, 'prot'), its prep protPrep (above). Options (O): proteins (PROTK.parse's lines, or its
// list), urlOf (where the structure files are), crowd ({ side (the cube's side in angstroms, 550: 55 nm), want (molecules,
// 600), tol (0.9), seed (23), misses (400) }; false: none), size (the cube's side in the set's units, 1.2), hole (false: no
// room kept in the crowd's middle), heroR (the hero's radius in the set's units, 0.32: every protein shown alone at that
// size), colours ([[r, g, b], ...]: the proteins' colours, PROTK.PAL unsaid), px, fade, budget (MOLC's: its levels' pixels,
// its fade, its budgets over DRAW's). The set (k its key): params <k>_one (the hero shown, 0 to 1, a dither fade), <k>_look
// (the hero's look, 0 far: its few coarse balls; 1 middle: its surface; 2 near: each residue a ball, coloured by its chain;
// between, a dithered cross-fade over 0.4 about 0.5 and 1.5), <k>_hero (which protein, by number: a step param), <k>_chain (a
// chain of the hero lit, the others dim and its surface glowing there; -1 none: a step param), <k>_open (the crowd, from a
// dot to the cube: 0 hidden), <k>_fit (the hero's size, 0 its own, 1 the crowd's scale in the gap at its middle: one
// protein shrinking into the crowd it is one of), <k>_kind (a protein of the crowd lit, the others dim; -1 none: a step
// param), <k>_sel (a molecule of the crowd selected, by number: its kind lit and its far balls bright; -1 none: a step
// param) and <k>_turn (the hero and the crowd turned about the vertical, degrees). update(S, t) reads only these; the crowd's
// levels follow the camera (MOLC: by each molecule's size on screen) and are settled again at a seek (a jump of t or of
// <k>_open past 0.25), so a crowd jumped to has the levels a crowd made there would have. The crowd's places and turns are
// PROTK.packer's, from its seed: the same on every device and at every seek. Anchors: centre, hero (the hero's top), chain0,
// chain1 ... (the hero's chains' middles), corner (the cube's), sel (the selected molecule) and each protein's key (the
// molecule of that protein nearest the cube's middle), each where it is now, its own array. Views: far, default, near
// (the hero), cube and inside (the crowd). keepClear: the hero (sampled); the crowd, which a view may stand inside, not.
// protv, the Protein tab's hold (@prot-pane): { key, P, n (molecules), kind (each one's protein), hex(i), info(i) (a
// protein's residues, chains and size in angstroms), hit(raycaster) -> { m (a molecule's number, -1 the hero), k (its
// protein) } or null, pos(m) -> [x, y, z] in the set's frame, stats() { hero, crowd, over }, crowd (its MOLC) }
function protSet(K, O, name) {
  const { clamp, smooth } = K, k = name || 'prot', set = K.newSet(k), T = THREE;
  O = O || {};
  protPrep(O, Infinity);
  const st = O.made, P = st.P, A = st.A, nK = P.length, D2 = Math.PI / 180;
  const PAL = O.colours || PROTK.PAL, col = P.map((p, i) => PAL[i % PAL.length]), fcOf = c => { const m = Math.max(c[0], c[1], c[2]) || 1; return [c[0] / m, c[1] / m, c[2] / m]; };
  const fc = col.map(fcOf), hex = i => '#' + col[i].map(v => Math.round(255 * clamp(v, 0, 1)).toString(16).padStart(2, '0')).join('');
  const models = P.map(p => { const m = MOLS.m[p.key]; return m && m.head && m.res && !m.err ? m : null; });
  const lim = (typeof DRAW === 'object' && DRAW && DRAW.spheres80) || BALLD.DEF.spheres80;
  // ---- the hero: each protein alone, at three distances, in a frame of its own (hg: scaled to angstroms, turned)
  const hg = new T.Group(); hg.name = k + ':hero'; set.group.add(hg);
  const heroR = O.heroR || 0.32, lo = s => (s >= 0.999 ? 255 : s <= 0.001 ? 0 : Math.max(1, Math.min(127, Math.round(128 * s))));
  const up = s => (s >= 0.999 ? 255 : s <= 0.001 ? 0 : Math.max(128, Math.min(254, 255 - Math.round(128 * (1 - s)))));
  const heroes = P.map((p, i) => {
    const m = models[i];
    if (!m) return null;
    const H = m.head, R = m.res, cen = H.centre, cb = st.coarse[i], nF = cb.length, nN = R.n, nCh = Math.max(1, H.chains.length);
    // far (its coarse balls) and near (each residue a ball, as molMesh's balls size them) in one draw, real spheres while few
    const B = BALLD.make({ n: Math.max(1, nF + nN), count: nF + nN, way: nF + nN <= lim ? 'ico80' : 'imp', set, name: k + ':hero:' + p.key });
    cb.forEach((b, j) => B.set(j, b[0], b[1], b[2], b[3]));
    const chFirst = new Int32Array(nCh).fill(-1), chLast = new Int32Array(nCh).fill(-1), chMid = Array.from({ length: nCh }, () => [0, 0, 0, 0]);
    for (let j = 0; j < nN; j++) {
      const x = R.pos[3 * j] - cen[0], y = R.pos[3 * j + 1] - cen[1], z = R.pos[3 * j + 2] - cen[2], c = R.chain[j] % nCh;
      B.set(nF + j, x, y, z, R.kind[j] === 1 ? 3.0 : R.kind[j] === 2 ? 1.8 : 2.3);
      if (chFirst[c] < 0) chFirst[c] = j; chLast[c] = j;
      const q = chMid[c]; q[0] += x; q[1] += y; q[2] += z; q[3]++;
    }
    for (const q of chMid) if (q[3]) { q[0] /= q[3]; q[1] /= q[3]; q[2] /= q[3]; }
    B.moved(); B.group.visible = false; hg.add(B.group);
    // middle: its full surface (level 0) as one copy, tinted (an instanced mesh of one, as molInstanced draws: its tint is the
    // instance colour); whole by molMaterial's own program, dithered (a discard) only while it fades, the highlight shared
    const whole = molMaterial(set), dith = molMaterial(set);
    for (const u of ['uHi', 'uHiC', 'uHiK']) dith.uniforms[u] = whole.uniforms[u];
    dith.uniforms.uV = { value: 255 };
    dith.fragmentShader = 'uniform float uV;\n' + BALLD.DITHER + dith.fragmentShader.replace('\nvoid main() {\n', '\nvoid main() {\n  if (balHide(uV)) discard;\n');
    let surf = null;
    if (H.looks && H.looks.surface) {
      surf = new T.InstancedMesh(molGeo(m, 'surface', 0), whole, 1);
      surf.setMatrixAt(0, new T.Matrix4().makeScale(H.q.scale, H.q.scale, H.q.scale).setPosition(H.q.off[0] - cen[0], H.q.off[1] - cen[1], H.q.off[2] - cen[2]));
      surf.instanceColor = new T.InstancedBufferAttribute(new Float32Array(fc[i]), 3);
      surf.frustumCulled = false; surf.visible = false; surf.name = k + ':hero:' + p.key + ':surface';
      surf.userData.alt = [dith];   // (the other material it draws with, compiled with it: LOAD's warm, PRIME.warm)
      hg.add(surf);
    }
    return { i, m, B, nF, nN, nCh, chFirst, chLast, chMid, surf, whole, dith, s0: heroR / H.radius, tris: surf ? H.looks.surface[0].t : 0, lc: -2, lf: -1, ln: -1 };
  });
  // (the hero's balls painted, when its lit chain changes: far its colour, near each chain's (one chain: the protein's own),
  // a chain lit; the alpha bytes kept, heroShow's)
  function paintHero(h, ch) {
    const B = h.B, c = fc[h.i];
    for (let j = 0; j < h.nF; j++) B.color(j, c[0], c[1], c[2]);
    for (let j = 0; j < h.nN; j++) {
      const cc = h.m.res.chain[j] % h.nCh, q = h.nCh > 1 ? PROTK.CHAINS[cc % PROTK.CHAINS.length] : c, f = ch >= 0 && cc !== ch ? 0.3 : 1;
      B.color(h.nF + j, q[0] * f, q[1] * f, q[2] * f);
    }
    B.tinted();
    const U = h.whole.uniforms;
    if (ch >= 0 && ch < h.nCh && h.chFirst[ch] >= 0) { U.uHi.value.set(h.chFirst[ch], h.chLast[ch]); U.uHiC.value.setRGB(...PROTK.CHAINS[ch % PROTK.CHAINS.length]); U.uHiK.value = 1; } else U.uHiK.value = 0;
  }
  // (the hero's looks shown by their alpha bytes, each span sent only when its byte changes: a fade between far and middle
  // sends the few far balls, not the residues)
  function heroShow(h, bF, bN) {
    const B = h.B;
    if (bF !== h.lf) { h.lf = bF; for (let j = 0; j < h.nF; j++) B.show(j, bF); B.tinted(0, h.nF); }
    if (bN !== h.ln) { h.ln = bN; for (let j = 0; j < h.nN; j++) B.show(h.nF + j, bN); B.tinted(h.nF, h.nN); }
  }
  // ---- the crowd (MOLC): its middles from angstroms into the set's units (per), in a frame of its own (cg: opened, turned)
  const per = st.side ? (O.size || 1.2) / st.side : 1, n = A.n, cg = new T.Group();
  cg.name = k + ':crowd'; set.group.add(cg);
  // (each protein's pick radius in the crowd's frame, once: 0.8 its reach)
  const pickR = st.coarse.map(b => 0.8 * PROTK.reach(b) * per);
  const pos = new Float32Array(3 * n);
  for (let j = 0; j < 3 * n; j++) pos[j] = A.pos[j] * per;
  const crowd = n ? MOLC.make(set, { kinds: P.map((p, i) => ({ name: p.key, c: col[i], balls: st.coarse[i] })), n, kind: A.kind, pos, quat: A.quat, scale: per,
    px: O.px, fade: O.fade, budget: O.budget, name: k + ':crowd' }) : null;
  if (crowd) { crowd.prep(Infinity); cg.add(crowd.group); }
  cg.visible = false;
  // (each molecule's first far ball, as MOLC keeps them: its kind's coarse balls, in order)
  const first = new Uint32Array(n + 1);
  for (let j = 0; j < n; j++) first[j + 1] = first[j] + st.coarse[A.kind[j]].length;
  // (the selected molecule's ring: its middle and near surfaces keep their kind's tint, so a ring about it, level, in the
  // crowd's frame, opaque and drawn over the molecules in front (no depth test, last), shows which one it is, deep in the
  // crowd too; 480 triangles, one draw only while a molecule is selected)
  const ring = new T.Mesh(new T.TorusGeometry(1, 0.045, 6, 40), K.fade(set, new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false })));
  ring.rotation.x = Math.PI / 2; ring.visible = false; ring.renderOrder = 10; ring.name = k + ':crowd:sel'; cg.add(ring);
  // (each protein's molecule nearest the middle: its anchor)
  const nearest = P.map((p, i) => { let b = -1, bd = Infinity; for (let j = 0; j < n; j++) if (A.kind[j] === i) { const d = Math.hypot(pos[3 * j], pos[3 * j + 1], pos[3 * j + 2]); if (d < bd) { bd = d; b = j; } } return b; });
  const meshKind = crowd ? crowd.meshes().map(me => { const r = me.name.slice((k + ':crowd:').length); return P.findIndex(p => r.startsWith(p.key + ':')); }) : [];
  function paintCrowd(lit, sel) {
    if (!crowd) return;
    for (let j = 0; j < n; j++) {
      const kk = A.kind[j], f = lit < 0 || kk === lit ? 1 : 0.3, l = j === sel ? 0.35 : 0, c = fc[kk];
      for (let b = first[j]; b < first[j + 1]; b++) crowd.balls.color(b, Math.min(1, c[0] * f + l), Math.min(1, c[1] * f + l), Math.min(1, c[2] * f + l));
    }
    crowd.balls.tinted();
    crowd.meshes().forEach((me, q) => {
      const kk = meshKind[q], a = me.instanceColor && me.instanceColor.array;
      if (kk < 0 || !a) return;
      const f = lit < 0 || kk === lit ? 1 : 0.3, c = fc[kk];
      for (let j = 0; j < a.length; j += 3) { a[j] = c[0] * f; a[j + 1] = c[1] * f; a[j + 2] = c[2] * f; }
      me.instanceColor.needsUpdate = true;
    });
  }
  // ---- what is shown now, for the anchors, the pick and the Protein tab
  const now = { hero: -1, s: 1, open: 0, os: 0.02, turn: 0, sel: -1, one: 0, lit: -1 };
  const lastC = [NaN, NaN];
  let lastT = NaN, lastO = NaN, settled = false;
  const cam = () => (typeof GL !== 'undefined' && GL && GL.camera) || null;
  const rotY = (x, y, z, out) => { const c = Math.cos(now.turn * D2), s = Math.sin(now.turn * D2); out[0] = x * c + z * s; out[1] = y; out[2] = -x * s + z * c; return out; };
  const molAt = (j, out) => rotY(pos[3 * j] * now.os, pos[3 * j + 1] * now.os, pos[3 * j + 2] * now.os, out);
  const _h = [0, 0, 0], _c = [0, 0, 0], _s = [0, 0, 0], _ch = [];
  const anchors = { centre: [0, 0, 0],
    hero: () => { const h = heroes[now.hero]; _h[0] = 0; _h[1] = h ? now.s * h.m.head.radius * 1.05 : 0; _h[2] = 0; return _h; },
    corner: () => { const e = (O.size || 1.2) / 2 * now.os; return rotY(e, e, e, _c); },
    sel: () => (now.sel >= 0 && now.sel < n ? molAt(now.sel, _s) : anchors.centre) };
  for (let c = 0; c < 8; c++) { _ch.push([0, 0, 0]); anchors['chain' + c] = () => { const h = heroes[now.hero], q = h && h.chMid[c]; return q && q[3] ? rotY(q[0] * now.s, q[1] * now.s, q[2] * now.s, _ch[c]) : anchors.centre; }; }
  P.forEach((p, i) => { const a = [0, 0, 0]; anchors[p.key] = () => (nearest[i] >= 0 ? molAt(nearest[i], a) : anchors.centre); });
  const p0 = {};
  for (const [q, v] of [['a', 0], ['one', 1], ['look', 1], ['hero', 0], ['chain', -1], ['open', 0], ['fit', 0], ['kind', -1], ['sel', -1], ['turn', 0]]) p0[k + '_' + q] = v;
  const R3 = new T.Matrix4(), O3 = new T.Vector3(), D3 = new T.Vector3(), V3 = new T.Vector3();
  return Object.assign(set, {
    params: p0,
    update(S, t) {
      const one = clamp(S[k + '_one'], 0, 1), L = clamp(S[k + '_look'], 0, 2), hi = clamp(Math.round(S[k + '_hero']), 0, Math.max(0, nK - 1)), ch = Math.round(S[k + '_chain']);
      const o = clamp(S[k + '_open'], 0, 1), fit = clamp(S[k + '_fit'], 0, 1), turn = S[k + '_turn'] || 0;
      const lit0 = Math.round(S[k + '_kind']), sel = Math.round(S[k + '_sel']), selN = sel >= 0 && sel < n ? sel : -1;
      const lit = lit0 >= 0 && lit0 < nK ? lit0 : selN >= 0 ? A.kind[selN] : -1;
      now.open = o; now.os = Math.max(0.02, o * o); now.turn = turn; now.sel = selN; now.one = one; now.lit = lit;
      // the hero: its size (its own, or the crowd's in its gap), its looks' bytes (a dithered cross-fade), its chain lit
      const h = heroes[hi];
      for (let q = 0; q < nK; q++) { const x = heroes[q]; if (x && x !== h) { x.B.group.visible = false; if (x.surf) x.surf.visible = false; } }
      now.hero = h ? hi : -1;
      if (h) {
        const s1 = per * now.os, s = Math.exp(Math.log(h.s0) + (Math.log(Math.max(1e-9, s1)) - Math.log(h.s0)) * fit);
        now.s = s; hg.scale.setScalar(s); hg.rotation.y = turn * D2;
        const f1 = smooth((L - 0.3) / 0.4), f2 = smooth((L - 1.3) / 0.4);
        const bF = L < 1 ? lo((1 - f1) * one) : 0, bM = L < 1 ? up(f1 * one) : lo((1 - f2) * one), bN = L < 1 ? 0 : up(f2 * one), c = ch >= 0 && ch < h.nCh ? ch : -1;
        if (c !== h.lc) { h.lc = c; paintHero(h, c); }
        heroShow(h, bF, bN);
        // (the near balls counted only while they show: the far ones come first, so a far look draws its few alone)
        h.B.group.visible = bF > 0 || bN > 0; h.B.count(bN > 0 ? h.nF + h.nN : h.nF);
        if (h.surf) { h.surf.visible = bM > 0; h.surf.material = bM >= 255 ? h.whole : h.dith; h.dith.uniforms.uV.value = bM; }
      }
      // the crowd: opened from a dot, turned, its kinds lit, its levels by the camera (settled again at a seek)
      cg.visible = !!crowd && o > 0.003;
      cg.scale.setScalar(now.os); cg.rotation.y = turn * D2;
      if (lit !== lastC[0] || selN !== lastC[1]) {
        lastC[0] = lit; lastC[1] = selN; paintCrowd(lit, selN);
        ring.visible = selN >= 0;
        if (selN >= 0) { ring.position.set(pos[3 * selN], pos[3 * selN + 1], pos[3 * selN + 2]); ring.scale.setScalar(1.5 * pickR[A.kind[selN]]); }
      }
      if (cg.visible) {
        const c = cam(), jump = !settled || !(Math.abs(t - lastT) <= 0.25) || !(Math.abs(o - lastO) <= 0.25);
        if (jump) { crowd.settle(c); settled = true; } else crowd.update(performance.now() / 1000, c);
      } else settled = false;
      lastT = t; lastO = o;
    },
    anchors, labels: [],
    // (the hero kept clear of your head; the crowd, which a view may stand inside, not sampled)
    keepClear: ob => { for (let q = ob; q; q = q.parent) if (q === cg) return () => false; return null; },
    cam: { far: [20, 12, 7, 0, 0, 0], default: [20, 12, 2.4, 0, 0, 0], near: [28, 8, 1.15, 0, 0, 0], cube: [25, 15, 3.4, 0, 0, 0], inside: [35, 6, 0.55, 0, 0, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Protein'], ['near', 'Near'], ['cube', 'Crowd'], ['inside', 'Inside']] }],
    explore() { return { [k + '_open']: 1, [k + '_one']: 0, [k + '_fit']: 0, [k + '_look']: 1, [k + '_turn']: 0 }; },
    dispose() { if (crowd) crowd.dispose(); for (const h of heroes) if (h) h.B.dispose(); },
    protv: {
      key: k, P, n, kind: A.kind, crowd, hex, count: A.count,
      info: i => { const m = models[i]; return m ? { residues: m.res.n, chains: m.head.chains.slice(), size: m.head.size.slice(), radius: m.head.radius } : null; },
      // (a ray: the hero while it is shown alone, else the molecule of the crowd it meets first, each a sphere of 0.8 its reach)
      hit(rc) {
        if (!set.group.visible) return null;
        if (now.one >= 0.5 && now.hero >= 0) {
          const h = heroes[now.hero]; hg.updateWorldMatrix(true, false);
          V3.setFromMatrixPosition(hg.matrixWorld);
          return rc.ray.distanceSqToPoint(V3) < Math.pow(0.8 * h.m.head.radius * hg.matrixWorld.getMaxScaleOnAxis(), 2) ? { m: -1, k: now.hero } : null;
        }
        if (!cg.visible || !n) return null;
        cg.updateWorldMatrix(true, false); R3.copy(cg.matrixWorld).invert();
        O3.copy(rc.ray.origin).applyMatrix4(R3); D3.copy(rc.ray.direction).transformDirection(R3);
        let best = -1, bt = Infinity;
        for (let j = 0; j < n; j++) {
          const rr = pickR[A.kind[j]], x = pos[3 * j] - O3.x, y = pos[3 * j + 1] - O3.y, z = pos[3 * j + 2] - O3.z, tc = x * D3.x + y * D3.y + z * D3.z;
          if (tc < 0) continue;
          const d2 = x * x + y * y + z * z - tc * tc;
          if (d2 < rr * rr) { const tt = tc - Math.sqrt(rr * rr - d2); if (tt < bt) { bt = tt; best = j; } }
        }
        return best >= 0 ? { m: best, k: A.kind[best] } : null;
      },
      // (what hit reads beyond the ray and the set's matrix, for the story's pickSig: an unmoved ray over an unchanged set is
      // not tested again, pickMemo)
      sig(out) { out.push(set.group.visible ? 1 : 0, now.one >= 0.5 ? 1 : 0, now.hero, now.s, cg.visible ? 1 : 0, now.os, now.turn); },
      pos: m => (m >= 0 && m < n ? molAt(m, [0, 0, 0]) : [0, 0, 0]),
      stats() {
        const h = heroes[now.hero], hb = h && h.B.group.visible ? h.B.stats() : null, ht = h && h.surf && h.surf.visible ? h.tris : 0;
        return { hero: { protein: h ? P[h.i].key : null, draws: (hb ? hb.draws : 0) + (ht ? 1 : 0), balls: hb ? hb.balls : 0, tris: (hb ? hb.tris : 0) + ht },
          crowd: crowd && cg.visible ? crowd.stats() : null, over: crowd ? crowd.over() : [] };
      },
    },
  });
}
//#part bodyCloud
// =================================================================== THE BODY ==
// (S3, 9 December 2026; tools/engine/SPEC.md, "The body (S3)") the body's points, a part of the group @body: lbi's standing
// figure as a total-body PET scan (packages/lbi/src/sets/body.js, its points to the letter: soft tissue, the skeleton, the
// organs' uptake and the blood vessels, about 52,000 points, each with its steady intensity, its uptake window, its blood
// transient, its size and its response), made as a generator so the load makes it a slice a step (bodyPrep): a yield after
// each row of its grid, every 250 points of tissue, every 300 points of each fill (ellFill, tubeFill and the vessels'
// flow are generators, taken with yield*), each few vertebrae, each rib, side and organ: never more than about 1 ms of
// Node's work between two, and none of them draws a random number, so the figure is the same however it is sliced. Its result: { n, pos (x
// slimmed), aI, aU, aB, aSz, aK }, the arrays lbi's scan draws, the same on every device (its seeds lbi's: 34, and 5 for the
// bowel). K: the kit (its rng, unit, smooth, clamp, v3 and THREE's centripetal Catmull-Rom curve, as lbi's)
function* bodyCloud(K) {
  const { THREE, clamp, rng, v3 } = K;
  const R = rng(34);
  const PI = Math.PI;
  // ------------------------------------------------------------ helpers --
  // smooth value noise (deterministic) for tissue texture
  const hash = (i, j, k) => {
    let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const fade3 = x => x * x * (3 - 2 * x);
  function noise(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const u = fade3(x - i), v = fade3(y - j), w = fade3(z - k);
    const a = (di, dj) => hash(i + di, j + dj, k) * (1 - w) + hash(i + di, j + dj, k + 1) * w;
    return (a(0, 0) * (1 - v) + a(0, 1) * v) * (1 - u) + (a(1, 0) * (1 - v) + a(1, 1) * v) * u;
  }
  // organ edges fall off smoothly (white core, yellow and orange rim), as the scanner's blur does
  const soft = (fn, k) => (p, q, a) => fn(p, q, a) * (1 - k * K.smooth((q - 0.78) / 0.22));
  // smooth union of two distances
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  // distance to a tapered capsule from a to b (radii ra, rb)
  function cone(x, y, z, c) {
    const px = x - c[0], py = y - c[1], pz = z - c[2];
    let h = (px * c[3] + py * c[4] + pz * c[5]) * c[6];
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - c[3] * h, dy = py - c[4] * h, dz = pz - c[5] * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (c[7] + (c[8] - c[7]) * h);
  }
  const mkCone = (a, b, ra, rb) => { const d = v3.sub(b, a); return [a[0], a[1], a[2], d[0], d[1], d[2], 1 / v3.dot(d, d), ra, rb]; };
  // approximate distance to an ellipsoid
  function ell(x, y, z, c, r) {
    const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2];
    return (Math.sqrt(a * a + b * b + d * d) - 1) * Math.min(r[0], r[1], r[2]);
  }

  // ------------------------------------------------------ the body shape --
  // y up, the figure faces +z, the person's left is +x; feet at y -0.95, hands at about +0.95
  const SIDES = [1, -1];
  const torsoRings = [   // y, half width, half depth, z centre
    [-0.135, 0.145, 0.092, -0.012], [-0.08, 0.158, 0.104, -0.012], [-0.01, 0.160, 0.102, -0.002], [0.08, 0.142, 0.097, 0.008],
    [0.18, 0.140, 0.100, 0.010], [0.30, 0.153, 0.108, 0.006], [0.40, 0.160, 0.104, 0.0], [0.47, 0.150, 0.088, -0.010],
    [0.53, 0.090, 0.060, -0.016],
  ];
  function torso(x, y, z) {
    const T = torsoRings, y0 = T[0][0], y1 = T[T.length - 1][0], yy = clamp(y, y0, y1);
    let i = 0;
    while (i < T.length - 2 && yy > T[i + 1][0]) i++;
    const f = fade3((yy - T[i][0]) / (T[i + 1][0] - T[i][0]));
    const at = c => T[i][c] + (T[i + 1][c] - T[i][c]) * f, w = at(1), d = at(2), zc = at(3);
    const q = Math.hypot(x / w, (z - zc) / d), e = (q - 1) * Math.min(w, d);
    const dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
    return dy > 0 ? Math.hypot(Math.max(e, 0), dy) : e;
  }
  // joints of the pose (left side; the right side mirrors x)
  const J = {
    shoulder: [0.172, 0.468, -0.012], elbow: [0.33, 0.79, -0.002],
    hip: [0.086, -0.07, 0.0], knee: [0.094, -0.47, 0.012], ankle: [0.100, -0.872, -0.014],
    heel: [0.100, -0.918, -0.036], toe: [0.126, -0.93, 0.165],
  };
  const mir = (p, s) => [p[0] * s, p[1], p[2]];
  // hands rest crossed above the head: the left hand a little in front of the right
  const tips = { 1: [-0.045, 0.93, 0.038], [-1]: [0.045, 0.925, 0.004] };
  const wrists = { 1: [0.108, 0.902, 0.026], [-1]: [-0.108, 0.898, 0.006] };
  // limbs: [cone, blend radius, bounding sphere x, y, z, r]
  const limbs = [];
  const limb = (a, b, ra, rb, k) => {
    const m = v3.lerp(a, b, 0.5);
    limbs.push([mkCone(a, b, ra, rb), k, m[0], m[1], m[2], v3.dist(a, b) / 2 + Math.max(ra, rb)]);
  };
  for (const s of SIDES) {
    limb(mir(J.shoulder, s), mir(J.elbow, s), 0.048, 0.037, 0.05);
    limb(mir(J.elbow, s), wrists[s], 0.035, 0.024, 0.025);
    limb(wrists[s], v3.lerp(wrists[s], tips[s], 0.82), 0.024, 0.02, 0.012);
    limb(mir(J.hip, s), mir(J.knee, s), 0.084, 0.049, 0.06);
    limb(mir(J.knee, s), mir(J.ankle, s), 0.047, 0.027, 0.025);
    limb(mir(J.heel, s), mir(J.toe, s), 0.032, 0.022, 0.025);
  }
  const neck = mkCone([0, 0.49, -0.014], [0, 0.645, -0.004], 0.05, 0.046);
  function bodySDF(x, y, z) {
    let d = torso(x, y, z);
    if (y > 0.4) {
      d = smin(d, cone(x, y, z, neck), 0.04);
      d = smin(d, ell(x, y, z, [0, 0.712, 0.002], [0.077, 0.112, 0.097]), 0.03);
      d = smin(d, ell(x, y, z, [0, 0.632, 0.03], [0.058, 0.045, 0.066]), 0.02);
    }
    for (let i = 0; i < limbs.length; i++) {
      // skip a limb when even its bounding sphere is too far to change the blend
      const L = limbs[i], dx = x - L[2], dy = y - L[3], dz = z - L[4], m = Math.max(0, d + L[1] + L[5]);
      if (dx * dx + dy * dy + dz * dz > m * m) continue;
      d = smin(d, cone(x, y, z, L[0]), L[1]);
    }
    if (y < -0.4) d = smin(d, ell(Math.abs(x), y, z, [0.097, -0.59, -0.022], [0.046, 0.11, 0.05]), 0.03);   // calves
    return d;
  }

  // ------------------------------------------------------ point storage --
  // every point: position, steady intensity aI, uptake window aU (tracer progress), blood transient aB
  // (amplitude, arrival), size, and its response aK (see RESP)
  const MAX = 60000, XS = 0.9;   // XS: the figure is modelled a little broad, then slimmed across
  // (the staging arrays, 2.9 MB, go with the generator: only the slices it returns are kept)
  let P = new Float32Array(MAX * 3), AI = new Float32Array(MAX), AU = new Float32Array(MAX * 2);
  let AB = new Float32Array(MAX * 2), AS = new Float32Array(MAX), AK = new Float32Array(MAX * 3);
  let N = 0, resp = [0, 0, 0];
  function put(p, I, up, size, bAmp, bArr) {
    if (N >= MAX) return;
    P[3 * N] = p[0] * XS; P[3 * N + 1] = p[1]; P[3 * N + 2] = p[2];
    AI[N] = I; AU[2 * N] = up[0]; AU[2 * N + 1] = up[1];
    AB[2 * N] = bAmp || 0; AB[2 * N + 1] = bArr || 0; AS[N] = size;
    AK.set(resp, 3 * N);
    N++;
  }
  // how a kind of tissue responds: [early floor (soft tissue shows faintly from the first seconds, while the
  // blood spreads the tracer), relative change in disease, extra uptake in disease]. The disease scan (slide 35)
  // has more diffuse uptake in tissue and muscle and less in the heart and the urinary tract.
  const RESP = { none: [0, 0, 0], heart: [0, -0.45, 0], urine: [0, -0.18, 0] };
  const tissueResp = m => [0.25, 0, 0.02 + 0.08 * m];
  // when the tracer reaches each kind of tissue: [start, end] of uptake in body_pet units (0 injection, 1 steady scan)
  const UP = {
    tissue: [0.14, 0.6], bone: [0.2, 0.7], brain: [0.16, 0.72], heart: [0.12, 0.5], liver: [0.08, 0.32], spleen: [0.1, 0.38],
    kidney: [0.1, 0.3], pelvis: [0.26, 0.55], ureter: [0.42, 0.8], bladder: [0.5, 0.96], gut: [0.24, 0.78], gland: [0.18, 0.66],
  };
  const jit = a => 1 + (R() * 2 - 1) * a;
  // (S3) the fills are generators, a yield every SL points (bodyPrep's slices; taken with yield*), the points as lbi's
  const SL = 300;
  // n points uniformly inside an ellipsoid (optionally on rotated axes); fn(p, q, a) gives the intensity (q radius 0..1)
  function* ellFill(c, r, n, fn, up, size, axes, bA, bT) {
    for (let k = 0, guard = 0; k < n && guard < n * 4; guard++) {
      const a = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], q = Math.hypot(a[0], a[1], a[2]);
      if (q > 1) continue;
      let o = [a[0] * r[0], a[1] * r[1], a[2] * r[2]];
      if (axes) o = v3.add(v3.add(v3.mul(axes[0], o[0]), v3.mul(axes[1], o[1])), v3.mul(axes[2], o[2]));
      const p = v3.add(c, o), I = fn(p, q, a);
      if (I <= 0) continue;
      put(p, I, up, size, bA, bT);
      k++;
      if (k % SL === 0) yield;
    }
  }
  // an orthonormal frame whose first axis points along d
  function frame(d) {
    const u = v3.norm(d), ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const w = v3.norm(v3.cross(u, ref)), v = v3.cross(w, u);
    return [u, v, w];
  }
  // axes for an ellipsoid whose second (y) radius lies along d
  const along = d => { const f = frame(d); return [f[1], f[0], f[2]]; };
  // a smooth curve through points; returns { at(s), len }
  function curve(pts) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
    const len = c.getLength(), tmp = new THREE.Vector3();
    return { len, at: s => { c.getPointAt(clamp(s, 0, 1), tmp); return [tmp.x, tmp.y, tmp.z]; } };
  }
  // n points inside a tube of radius rad(s) along a curve; fn(s, p) gives the intensity
  function* tubeFill(pts, rad, n, fn, up, size) {
    const c = curve(pts);
    for (let k = 0; k < n; k++) {
      const s = R(), u = K.unit(R), rr = (typeof rad === 'function' ? rad(s) : rad) * Math.cbrt(R());
      const p = v3.add(c.at(s), v3.mul(u, rr)), I = fn(s, p);
      if (I > 0) put(p, I, up, size);
      if ((k + 1) % SL === 0) yield;
    }
  }

  // ------------------------------------------------------ soft tissue --
  // uniform fill of the body: sample cells of a coarse grid that touch the body, keep points inside
  const lungs = [[-0.088, 0.365, -0.01, 0.068, 0.135, 0.088], [0.09, 0.375, -0.016, 0.058, 0.125, 0.083]];
  const inLung = p => lungs.some(L => ell(p[0], p[1], p[2], L, [L[3], L[4], L[5]]) < 0);
  // the body part a point belongs to: [muscle pattern 0..1, thickness of the part]. The pattern is low-frequency
  // and drawn out along the limb (or the trunk), so muscles show as long faint bundles.
  function part(p) {
    let best = torso(p[0], p[1], p[2]), ax = [0, 1, 0], th = 0.2;
    if (p[1] > 0.5 && Math.abs(p[0]) < 0.1) th = 0.17;   // neck and head
    for (const L of limbs) {
      const d = cone(p[0], p[1], p[2], L[0]);
      if (d < best) { best = d; ax = [L[0][3], L[0][4], L[0][5]]; th = L[0][7] + L[0][8]; }
    }
    const u = v3.norm(ax), a = v3.dot(p, u), q = v3.sub(p, v3.mul(u, a));
    return [noise(a * 5 + 11, (q[0] + 0.6 * q[2]) * 22, (q[1] - 0.6 * q[2] + 0.3 * q[0]) * 22 + 5), th];
  }
  {
    const G = 0.05, X0 = -0.425, Y0 = -0.975, Z0 = -0.175, NX = 17, NY = 39, NZ = 8, cells = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
      const dc = bodySDF(X0 + (i + 0.5) * G, Y0 + (j + 0.5) * G, Z0 + (k + 0.5) * G);
      // cells wholly inside need no test per point (their centre's depth stands in for the depth term)
      if (dc < G * 0.9) cells.push([X0 + i * G, Y0 + j * G, Z0 + k * G, dc < -G * 0.88 ? dc : 0]);
      if (k === NZ - 1 && j === NY - 1) yield;
    }
    const NT = 24000;
    for (let k = 0, guard = 0; k < NT && guard < NT * 8; guard++) {
      const c = cells[Math.floor(R() * cells.length)], p = [c[0] + R() * G, c[1] + R() * G, c[2] + R() * G];
      const d = c[3] || bodySDF(p[0], p[1], p[2]);
      if (d > 0) continue;
      // Under max blending, tissue deeper than 0.045 adds little that shallower tissue does not (it is no brighter):
      // keep a third of it. That thins the thick trunk, so the limbs get relatively more points and every part
      // ends up with a similar number of points along a ray (smooth projection at a low fill cost).
      if (d < -0.045 && R() < 0.67) continue;
      k++;
      if (k % 250 === 0) yield;
      // deeper tissue (muscle) takes up a little more than skin and fat; the chest is darker (air in the lungs)
      const [m, th] = part(p);
      let I = 0.13 + 0.045 * K.smooth(-d / 0.03) + 0.04 * (noise(p[0] * 14, p[1] * 14, p[2] * 14) - 0.5) + 0.06 * (m - 0.5);
      if (inLung(p)) I *= 0.6;
      else if (p[1] > -0.12 && p[1] < 0.2 && Math.abs(p[0]) < 0.12) I += 0.015;
      resp = tissueResp(m);
      // thin parts (forearms, hands, feet) have fewer points along each ray: larger sprites keep them as smooth as the trunk
      put(p, I, UP.tissue, 0.021 * clamp(Math.sqrt(0.09 / th), 0.9, 1.4));
      // a soft glow just under the skin, so the outline fades like a real scan rather than ending in dots
      if (d > -0.008 && R() < 0.5) put(p, 0.05 * jit(0.05), UP.tissue, 0.03);
    }
    resp = RESP.none;
  }

  // ------------------------------------------------------------ skeleton --
  const BONE = 0.22, LONG = 0.26, MARROW = 0.26, bs = 0.013;   // LONG: the long bones of the limbs read as faint lines
  const bone = (I, j) => () => I * jit(j || 0.08);
  // spine: vertebral bodies with discs between them (marrow lights them up), and spinous processes behind
  const spine = curve([[0, 0.63, -0.026], [0, 0.55, -0.026], [0, 0.48, -0.046], [0, 0.38, -0.066], [0, 0.27, -0.066],
    [0, 0.18, -0.052], [0, 0.08, -0.034], [0, 0.0, -0.04]]);
  for (let v = 0; v < 24; v++) {
    const s = (v + 0.5) / 24, c = spine.at(s), r = 0.011 + 0.012 * s;
    yield* ellFill(c, [r * 1.15, 0.0085 + 0.006 * s, r], 34 + Math.round(30 * s), bone(MARROW), UP.bone, bs);
    yield* ellFill(v3.add(c, [0, -0.004, -0.03 - 0.008 * s]), [0.005, 0.006, 0.014], 8, bone(BONE), UP.bone, bs);
    if (v % 6 === 5) yield;
  }
  // sacrum and pelvis (iliac wings as curved plates, pubic and ischial rami)
  yield* tubeFill([[0, -0.01, -0.05], [0, -0.06, -0.072], [0, -0.11, -0.082], [0, -0.135, -0.07]], s => 0.03 * (1 - s) + 0.008, 260,
    bone(MARROW), UP.bone, bs);
  for (const s of SIDES) {
    const c = [0.072 * s, -0.012, -0.02];
    for (let k = 0, g = 0; k < 420 && g < 4000; g++) {
      const u = K.unit(R);
      if (u[1] < -0.15 || u[0] * s < -0.25 || u[2] > 0.75) continue;
      const p = v3.add(c, [u[0] * 0.07, u[1] * 0.07, u[2] * 0.055]);
      put(p, (p[1] > 0.035 ? MARROW + 0.03 : MARROW) * jit(0.15), UP.bone, bs);
      k++;
    }
    yield* tubeFill([[0.02 * s, -0.095, 0.055], [0.06 * s, -0.09, 0.035], [0.088 * s, -0.068, 0.006]], 0.008, 70, bone(BONE), UP.bone, bs);
    yield* tubeFill([[0.025 * s, -0.11, 0.045], [0.06 * s, -0.13, 0.0], [0.09 * s, -0.08, -0.01]], 0.009, 70, bone(BONE), UP.bone, bs);
    yield;
  }
  // ribs: 12 pairs curving forward and down from the spine; the upper seven reach the sternum
  for (let i = 0; i < 12; i++) {
    const yb = 0.488 - i * 0.0245, f = Math.min(1, (i + 1) / 8);
    const W = 0.07 + 0.075 * Math.sin(f * PI / 2) - (i > 8 ? 0.012 * (i - 8) : 0);
    const D = 0.07 + 0.03 * f, tmax = i < 7 ? 0.9 : i < 10 ? 0.82 - 0.04 * (i - 7) : 0.5 - 0.1 * (i - 10);
    for (const s of SIDES) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const th = 0.12 + (tmax * PI - 0.12) * k / 8;
        pts.push([s * (0.018 + W * Math.sin(th)), yb - 0.085 * (th / PI) - 0.02 * Math.sin(th), 0.004 - D * Math.cos(th)]);
      }
      yield* tubeFill(pts, 0.0045, 140, bone(BONE + 0.02, 0.08), UP.bone, bs);
    }
    yield;
  }
  yield* tubeFill([[0, 0.475, 0.092], [0, 0.4, 0.103], [0, 0.31, 0.104]], 0.011, 160, bone(MARROW), UP.bone, bs);   // sternum
  for (const s of SIDES) {
    // clavicle
    yield* tubeFill([[0.016 * s, 0.488, 0.075], [0.09 * s, 0.505, 0.058], [0.16 * s, 0.52, -0.002]], 0.0065, 80, bone(BONE), UP.bone, bs);
    // scapula: a thin triangle on the back, turned up with the raised arm
    const A = [0.055 * s, 0.45, -0.095], B = [0.155 * s, 0.505, -0.06], C = [0.125 * s, 0.32, -0.088];
    for (let k = 0; k < 200; k++) {
      let a = R(), b = R();
      if (a + b > 1) { a = 1 - a; b = 1 - b; }
      put(v3.add(A, v3.add(v3.mul(v3.sub(B, A), a), v3.mul(v3.sub(C, A), b))), BONE * 0.9 * jit(0.15), UP.bone, bs);
    }
    yield;
    // arm: humerus, radius and ulna, and the bones of the hand fanning out to the fingers
    const sh = mir(J.shoulder, s), el = mir(J.elbow, s), wr = wrists[s], tp = tips[s];
    yield* ellFill(sh, [0.02, 0.02, 0.02], 40, bone(MARROW), UP.bone, bs);
    yield* tubeFill([sh, el], 0.0095, 210, bone(LONG), UP.bone, bs);
    const fw = frame(v3.sub(wr, el));
    for (const o of [-0.008, 0.008]) {
      yield* tubeFill([v3.add(el, v3.mul(fw[2], o)), v3.add(wr, v3.mul(fw[2], o * 1.4))], 0.0055, 90, bone(BONE), UP.bone, bs);
    }
    const fh = frame(v3.sub(tp, wr));
    for (let f = 0; f < 5; f++) {
      const o = (f - 2) * 0.016, a = v3.add(wr, v3.mul(fh[2], o * 0.4));
      const b = v3.add(tp, v3.add(v3.mul(fh[2], o), v3.mul(fh[0], f === 2 ? 0.012 : -Math.abs(f - 2) * 0.01)));
      yield* tubeFill([a, b], 0.0035, 28, bone(BONE), UP.bone, 0.012);
    }
    yield;
    // leg: femoral head and neck, femur, knee, patella, tibia, fibula, foot
    const hp = mir(J.hip, s), kn = mir(J.knee, s), an = mir(J.ankle, s);
    yield* ellFill(v3.add(hp, [0.002 * s, 0.002, 0]), [0.022, 0.022, 0.022], 50, bone(MARROW), UP.bone, bs);
    yield* tubeFill([hp, [0.135 * s, -0.09, -0.004], [0.13 * s, -0.12, 0.0]], 0.012, 70, bone(MARROW), UP.bone, bs);
    yield* tubeFill([[0.13 * s, -0.11, 0.0], [0.115 * s, -0.3, 0.008], kn], 0.011, 360, bone(LONG), UP.bone, bs);
    // the knee joint: a soft glow (the joint takes up a little more than the shafts), not a cluster of beads
    yield* ellFill(v3.add(kn, [0, 0.002, -0.004]), [0.038, 0.024, 0.032], 110, soft(() => 0.27 * jit(0.06), 0.4), UP.bone, 0.018);
    yield* ellFill(v3.add(kn, [0, 0.008, 0.045]), [0.016, 0.02, 0.008], 30, bone(BONE + 0.04), UP.bone, bs);
    yield;
    yield* tubeFill([v3.add(kn, [0, -0.02, 0.0]), v3.add(an, [0, 0.01, 0.004])], s2 => 0.013 - 0.004 * s2, 320, bone(LONG), UP.bone, bs);
    yield* tubeFill([v3.add(kn, [0.032 * s, -0.03, -0.018]), v3.add(an, [0.024 * s, 0.0, -0.01])], 0.0055, 110, bone(BONE * 0.95), UP.bone,
      bs);
    yield* ellFill(v3.add(an, [0, -0.02, -0.004]), [0.022, 0.016, 0.026], 50, bone(BONE + 0.04), UP.bone, bs);
    const hl = mir(J.heel, s), to = mir(J.toe, s);
    for (let f = 0; f < 5; f++) {
      const a = v3.add(hl, [0.004 * s * (f - 2), 0.012, 0.03]), b = v3.add(to, [0.011 * s * (f - 2), 0.002, -0.004 * Math.abs(f - 2)]);
      yield* tubeFill([a, b], 0.004, 30, bone(BONE), UP.bone, 0.012);
    }
    yield;
  }
  // skull (faint behind the bright brain) and jaw
  yield* ellFill([0, 0.722, -0.004], [0.074, 0.105, 0.094], 450, (p, q) => (q > 0.88 ? 0.24 * jit(0.15) : 0), UP.bone, bs);
  yield* tubeFill([[-0.055, 0.66, -0.01], [-0.045, 0.6, 0.04], [0, 0.585, 0.075], [0.045, 0.6, 0.04], [0.055, 0.66, -0.01]], 0.006, 140,
    bone(0.26), UP.bone, bs);

  yield;
  // -------------------------------------------------------------- organs --
  const os = 0.021;
  // brain: grey matter (cortex, deep nuclei) brightest of all; cerebellum just below
  yield* ellFill([0, 0.738, -0.008], [0.066, 0.06, 0.084], 1500, soft((p, q) => {
    const folds = noise(p[0] * 70, p[1] * 70, p[2] * 70);
    if (q > 0.72) return 1.0 + 0.12 * folds;
    return Math.hypot(Math.abs(p[0]) - 0.02, p[1] - 0.728, p[2] + 0.004) < 0.02 ? 0.95 : 0.62 + 0.1 * folds;
  }, 0.4), UP.brain, 0.02);
  yield* ellFill([0, 0.668, -0.058], [0.05, 0.027, 0.032], 260, soft(() => 0.8, 0.3), UP.brain, 0.02);
  // glands and muscles of the head and neck: eyes' muscles, tonsils, salivary glands, larynx, thyroid
  for (const s of SIDES) {
    yield* ellFill([0.03 * s, 0.705, 0.072], [0.011, 0.009, 0.012], 24, soft(() => 0.42, 0.5), UP.gland, 0.014);
    yield* ellFill([0.017 * s, 0.618, 0.02], [0.01, 0.012, 0.01], 30, soft(() => 0.62, 0.5), UP.gland, 0.014);
    yield* ellFill([0.06 * s, 0.645, -0.002], [0.012, 0.024, 0.018], 40, soft(() => 0.38, 0.5), UP.gland, 0.014);
    yield* ellFill([0.035 * s, 0.6, 0.03], [0.011, 0.01, 0.011], 24, soft(() => 0.45, 0.5), UP.gland, 0.014);
    yield* ellFill([0.017 * s, 0.548, 0.042], [0.009, 0.019, 0.009], 40, soft(() => 0.42, 0.5), UP.gland, 0.014);
  }
  yield* ellFill([0, 0.57, 0.04], [0.012, 0.012, 0.01], 24, soft(() => 0.48, 0.5), UP.gland, 0.014);
  yield;
  // heart: the left ventricle's thick wall burns white-hot, the right ventricle less; blood in the chambers flashes early
  const lvAxes = frame([0.646, -0.57, 0.494]), rvAxes = frame([0.5, -0.6, 0.62]);
  resp = RESP.heart;
  yield* ellFill([0.042, 0.293, 0.052], [0.062, 0.041, 0.041], 750, soft((p, q) => (q > 0.6 ? 1.05 : 0.3), 0.4), UP.heart, os, lvAxes);
  yield* ellFill([-0.004, 0.285, 0.074], [0.05, 0.036, 0.022], 260, (p, q) => (q > 0.72 ? 0.55 : 0), UP.heart, os, rvAxes);
  resp = RESP.none;
  yield* ellFill([0.042, 0.293, 0.052], [0.04, 0.024, 0.024], 220, () => 0.26, [0.08, 0.14], os, lvAxes, 0.85, 0.08);
  yield* ellFill([-0.004, 0.285, 0.074], [0.04, 0.028, 0.016], 160, () => 0.24, [0.05, 0.1], os, rvAxes, 0.95, 0.04);
  yield* ellFill([-0.036, 0.315, 0.03], [0.026, 0.03, 0.024], 140, () => 0.22, [0.04, 0.1], os, null, 0.95, 0.03);   // right atrium
  yield* ellFill([0.018, 0.335, -0.002], [0.026, 0.022, 0.02], 120, () => 0.22, [0.08, 0.14], os, null, 0.8, 0.075);   // left atrium
  // lungs: little uptake, but the blood passes through them early
  for (const L of lungs) yield* ellFill(L, [L[3], L[4], L[5]], 480, () => 0.05, [0.06, 0.12], 0.022, null, 0.36, 0.055);
  // liver: a big wedge under the right diaphragm, medium (orange); spleen beside the stomach
  const liverI = p => 0.44 + 0.08 * (noise(p[0] * 30, p[1] * 30, p[2] * 30) - 0.5);
  yield* ellFill([-0.082, 0.205, 0.012], [0.082, 0.088, 0.085], 1050, (p, q, a) => (a[1] < -0.55 + 0.5 * a[0] ? 0 : liverI(p)), UP.liver,
    0.022, null, 0.22, 0.12);
  yield* ellFill([0.005, 0.232, 0.035], [0.075, 0.042, 0.055], 430, (p, q, a) => (a[1] < -0.3 - 0.5 * a[0] ? 0 : liverI(p)), UP.liver,
    0.022, null, 0.22, 0.12);
  const n40 = p => noise(p[0] * 40, p[1] * 40, p[2] * 40);
  yield* ellFill([0.12, 0.2, -0.056], [0.03, 0.056, 0.03], 300, soft(p => 0.46 + 0.04 * n40(p), 0.15), UP.spleen, os, along([0.35, 1, -0.2]));
  // stomach (with the gullet) and pancreas
  yield* tubeFill([[0.004, 0.56, 0.0], [0.006, 0.42, -0.035], [0.02, 0.33, -0.03], [0.055, 0.29, -0.005]], 0.006, 140, () => 0.3 * jit(0.1),
    UP.gut, 0.016);
  yield* tubeFill([[0.06, 0.29, -0.004], [0.104, 0.24, 0.02], [0.1, 0.17, 0.05], [0.05, 0.13, 0.07], [0.0, 0.142, 0.062],
    [-0.026, 0.162, 0.046]], s => 0.034 - 0.018 * s, 460, (s, p) => 0.27 + 0.06 * n40(p), UP.gut, os);
  yield* tubeFill([[-0.036, 0.116, 0.02], [0.02, 0.135, -0.006], [0.07, 0.15, -0.026], [0.106, 0.166, -0.04]], s => 0.016 - 0.006 * s, 240,
    (s, p) => 0.3 + 0.06 * n40(p), UP.liver, os);
  yield;
  // kidneys (bright cortex, white-hot collecting system as the tracer is cleared into the urine), ureters, bladder
  resp = RESP.urine;
  for (const s of SIDES) {
    const c = [0.072 * s, s > 0 ? 0.115 : 0.098, -0.066], ax = along([-0.24 * s, 1, 0.12]);
    yield* ellFill(c, [0.026, 0.052, 0.022], 400, soft(p => 0.72 + 0.18 * noise(p[0] * 110, p[1] * 110, p[2] * 110), 0.3), UP.kidney, os, ax,
      0.3, 0.12);
    // calyces collecting the urine, and the renal pelvis
    for (let k = 0; k < 5; k++) {
      const u = (k - 2) / 2.2, cc = v3.add(c, [(-0.004 - 0.006 * (1 - u * u)) * s, u * 0.034, 0.003]);
      yield* ellFill(cc, [0.007, 0.007, 0.006], 26, () => 0.98, UP.pelvis, 0.014);
    }
    yield* ellFill(v3.add(c, [-0.016 * s, -0.004, 0.003]), [0.007, 0.012, 0.006], 40, () => 1.0, UP.pelvis, 0.015);
    const ureter = [[0.06 * s, c[1] - 0.008, -0.058], [0.05 * s, 0.03, -0.046], [0.056 * s, -0.04, -0.03], [0.046 * s, -0.094, 0.0],
      [0.024 * s, -0.11, 0.03]];
    // urine moves down the ureters in waves (peristalsis), so they show in segments
    yield* tubeFill(ureter, 0.0045, 170, u => 0.82 * (0.45 + 0.55 * Math.pow(Math.sin(u * 9 + s), 2)), UP.ureter, 0.015);
  }
  yield* ellFill([0, -0.112, 0.045], [0.048, 0.036, 0.04], 400, soft(() => 1.0, 0.4), UP.bladder, 0.022);
  resp = RESP.none;
  yield;
  // bowel: small intestine coiled in the middle, the colon framing it; uptake patchy
  {
    const pts = [], r = rng(5);
    let p = [0, 0.03, 0.03], dir = [1, 0, 0];
    for (let k = 0; k < 46; k++) {
      dir = v3.norm(v3.add(v3.mul(dir, 0.55), v3.add(K.unit(r), v3.mul(v3.sub([0, 0.02, 0.035], p), 6))));
      p = v3.add(p, v3.mul(dir, 0.026));
      pts.push([clamp(p[0], -0.085, 0.085), clamp(p[1], -0.05, 0.1), clamp(p[2], -0.02, 0.08)]);
    }
    yield* tubeFill(pts, 0.011, 1050, (s, q) => 0.22 + 0.14 * Math.pow(noise(q[0] * 30, q[1] * 30, q[2] * 30), 2), UP.gut, 0.018);
    const colon = [[-0.104, -0.065, 0.024], [-0.11, 0.04, 0.004], [-0.098, 0.13, 0.02], [-0.03, 0.104, 0.074],
      [0.04, 0.104, 0.074], [0.11, 0.152, 0.004], [0.116, 0.05, -0.012], [0.104, -0.04, 0.004], [0.06, -0.085, 0.034],
      [0.0, -0.08, -0.03], [0.0, -0.13, -0.064]];
    yield* tubeFill(colon, 0.019, 820, (s, q) => 0.24 + 0.5 * Math.pow(noise(q[0] * 18 + 3, q[1] * 18, q[2] * 18), 3), UP.gut, 0.02);
  }

  yield;
  // ------------------------------------------------------- blood vessels --
  // the tracer is injected into a vein of the right arm, passes the right heart and the lungs, then the arteries
  const BLOOD = 0.23, vs = 0.014;
  // the tracer shows in a vessel once the bolus arrives (a bright flash), then settles to the blood level
  function* flow(pts, rad, n, arrive, amp) {
    const c = curve(pts);
    for (let k = 0; k < n; k++) {
      const s = R(), p = v3.add(c.at(s), v3.mul(K.unit(R), rad * Math.cbrt(R()))), arr = Math.min(0.62, arrive(s, c.len));
      put(p, BLOOD * jit(0.1), [arr, arr + 0.06], vs, amp, arr);
      if ((k + 1) % SL === 0) yield;
    }
    return c.len;
  }
  const vessel = (pts, rad, n, a0, amp, speed) => flow(pts, rad, n, (s, len) => a0 + s * len * speed, amp);
  const vein = (pts, rad, n, a0, a1) => flow(pts, rad, n, s => a0 + (a1 - a0) * s, 1.0);
  const INJ = [-0.21, 0.83, 0.03];   // the injection site, in a vein of the right forearm
  yield* vein([INJ, mir(J.elbow, -1), [-0.24, 0.62, 0.01], [-0.17, 0.48, 0.0], [-0.08, 0.465, 0.03], [-0.026, 0.42, 0.024],
    [-0.034, 0.33, 0.03]], 0.006, 600, 0.0, 0.045);
  yield* vein([[-0.026, -0.02, -0.02], [-0.024, 0.15, -0.02], [-0.03, 0.29, 0.02]], 0.008, 160, 0.28, 0.32);
  const sp = 0.22;
  const aorta = [[0.03, 0.31, 0.04], [0.015, 0.4, 0.035], [0.0, 0.43, 0.0], [0.016, 0.4, -0.04], [0.016, 0.25, -0.04],
    [0.01, 0.1, -0.022], [0.0, -0.01, -0.016]];
  const aLen = yield* vessel(aorta, 0.009, 420, 0.09, 0.9, sp);
  for (const s of SIDES) {
    const kn = mir(J.knee, s), an = mir(J.ankle, s), el = mir(J.elbow, s), sh = mir(J.shoulder, s);
    // leg, neck and arm arteries
    yield* vessel([[0.004 * s, -0.01, -0.016], [0.045 * s, -0.07, 0.01], [0.08 * s, -0.12, 0.04], [0.088 * s, -0.3, 0.02],
      v3.add(kn, [0, 0, -0.03]), v3.add(an, [0, 0.03, -0.005]), mir(J.toe, s)], 0.005, 520, 0.09 + aLen * sp, 0.75, sp);
    yield* vessel([[0.008 * s, 0.43, 0.0], [0.025 * s, 0.55, 0.022], [0.03 * s, 0.66, 0.0], [0.03 * s, 0.72, -0.02]], 0.0042, 120,
      0.11, 0.8, sp);
    yield* vessel([[0.01 * s, 0.43, 0.0], [0.09 * s, 0.48, 0.0], v3.add(sh, [0, 0.01, 0.01]), v3.add(el, [-0.012 * s, -0.01, 0.012]),
      v3.add(wrists[s], [0, -0.006, 0])], 0.0042, 380, 0.11, 0.75, sp);
    yield* vessel([[0.01 * s, 0.11, -0.022], [0.06 * s, 0.1, -0.05]], 0.004, 40, 0.13, 0.7, sp);   // renal arteries
    yield;
  }
  const NB = N;
  return { n: NB, pos: P.slice(0, 3 * NB), aI: AI.slice(0, NB), aU: AU.slice(0, 2 * NB), aB: AB.slice(0, 2 * NB), aSz: AS.slice(0, NB), aK: AK.slice(0, 3 * NB) };
}
//#part bodyPrep
// (S3) a step of a body set's making, in the load's steps (SETS.body.prep = ms => bodyPrep(BODY, ms)): the story's organs
// read (BODYK.parse), the figure's points made a slice at a time (bodyCloud; O.scan false: none), then the organs' models
// built (ORGANK.build, micro's slices) and each model's pick spheres (BODYK.blobs, a model at a time), in ms milliseconds a
// step (25 unsaid), the clock looked at between slices and models; true once done.
// What it made is kept on the options (O.made: { L (the organs), C (the points), blobs (by model) }), so the set is made at
// once from it; a set made without its prep (a test, the set harness) does it all in one go
function bodyPrep(O, ms) {
  const st = O.made || (O.made = { L: null, C: null, job: null, blobs: null, done: false });
  if (st.done) return true;
  const until = performance.now() + (ms === undefined ? 25 : ms);
  if (!st.L) st.L = typeof O.organs === 'string' ? BODYK.parse(O.organs) : (O.organs || []);
  let did = false;   // (made something in this step: a step makes at least one slice or model, so even ms 0 ends)
  if (!st.C && O.scan !== false) {
    const g = st.job || (st.job = bodyCloud(K));
    did = true;
    for (;;) { const r = g.next(); if (r.done) { st.C = r.value; st.job = null; break; } if (performance.now() > until) return false; }
  }
  const ids = [...new Set(st.L.map(o => o.model))];
  if (ids.some(m => !ORGANK.has(m))) did = true;
  if (!ORGANK.build(ids, Math.max(0, until - performance.now()))) return false;
  // each model's pick spheres, a model at a time, the clock looked at before each (the brain's take the longest: about
  // 1 ms in Node, a few on a Quest), so a step stays within its ms whatever the list
  const B = st.blobs || (st.blobs = {});
  for (const m of ids) if (!B[m]) { if (did && performance.now() > until) return false; B[m] = BODYK.blobs(ORGANK.geo(m).pos); did = true; }
  st.done = true;
  return true;
}
//#part bodySet
// (S3) the body as a story's set: lbi's figure as a total-body PET scan (bodyCloud's points, lbi's material to the letter:
// the hot-iron map, kept to the brightest along each ray) with micro's organ models inside it, each where it lies (BODYK),
// SETS.body = K => bodySet(K, BODY, 'body'), its prep bodyPrep (above). Options (O): organs (BODYK.parse's lines, or its
// list), scan (false: no points, the organs alone), spot (where an organ brought out stands, [0, 0.25, 0.42]: in front of
// the chest), focusR (its radius there, 0.22), ghost (a ghost organ's alpha, 0.2). The set (k its key): params <k>_pet (the
// tracer, lbi's body_pet: 0 just injected, 1 the steady scan), <k>_scan (the scan's strength, 0 none to 1; it cools and dims
// by itself as the organs come), <k>_org (the organs shown, in the list's order: each eases in over one, so 0 none and the
// list's length all), <k>_names (their names, 0 to 1), <k>_sys (one body system alone, BODYK.SYSTEMS' number: the others'
// organs ghosts; -1 none: a step param), <k>_sel (an organ selected, its number in the list: it glows and stays lit; -1
// none: a step param), <k>_focus (0 to 1: the selected organ brought out of the body to the spot, grown to focusR, the rest
// ghosts and the scan dimmed) and <k>_turn (the organ brought out turned about the vertical, degrees). update(S, t) reads
// only these: seekable. A pair (the kidneys, the ovaries ...) is two copies, the first on the person's left (+x) for every
// pair and the second its mirror image at -x (a right model, BODYK's pair -1: the first the mirror image); one selected
// brings out its first. Anchors: centre, head, feet, chest, belly, injection, aorta (lbi's, kept),
// spot, sel (the selected organ) and each organ as organ:<key> (its first copy) and as its key where that is free (all but
// the aorta, whose key stays lbi's point on the arch), each where it is now, its own array. Views: default
// and side (lbi's, the whole figure), torso and organ (the spot). keepClear: the points and the organ brought out (sampled);
// the organs drawn by their slots (placed in the shader, their raw vertices a unit sphere), not.
// bodyv, the Body tab's hold (@body-pane): { key, L (the organs), n, systems() (those the organs belong to: { key, name, hex,
// i }), hex(i) (an organ's system's colour), sysName(i), hit(raycaster) -> { i (an organ), c (its copy) } or null, sig(out),
// pos(i) -> [x, y, z] in the set's frame, stats() { points, tris, draws } }
function bodySet(K, O, name) {
  const { clamp, smooth } = K, k = name || 'body', set = K.newSet(k), T = THREE, D2 = Math.PI / 180;
  O = O || {};
  bodyPrep(O, Infinity);
  const st = O.made, L = st.L, nO = L.length, C = st.C, SYS = BODYK.SYSTEMS;
  const spot = O.spot || [0, 0.25, 0.42], focusR = O.focusR || 0.22, GH = O.ghost === undefined ? 0.2 : O.ghost;
  // ---- the scan: lbi's points and material (the hot-iron map, kept to the brightest along each ray: MaxEquation)
  let scan = null, scanMat = null;
  if (C) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(C.pos, 3));
    geo.setAttribute('aI', new T.BufferAttribute(C.aI, 1));
    geo.setAttribute('aU', new T.BufferAttribute(C.aU, 2));
    geo.setAttribute('aB', new T.BufferAttribute(C.aB, 2));
    geo.setAttribute('aSz', new T.BufferAttribute(C.aSz, 1));
    geo.setAttribute('aK', new T.BufferAttribute(C.aK, 3));
    scanMat = new T.ShaderMaterial({
      uniforms: { uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime, uP: { value: 1 }, uS: { value: 0 }, uK: { value: 1 }, uDim: { value: 1 } },
      transparent: true, depthWrite: false, depthTest: true,
      blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
      vertexShader: K.GLSL + `
attribute float aI, aSz; attribute vec2 aU, aB; attribute vec3 aK;
uniform float uA, uP, uS;
varying float vI, vSoft;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float up = max(smoothstep(aU.x, aU.y, uP), aK.x * smoothstep(0.0, 0.05, uP));
  float I = (aI * (1.0 + aK.y * uS) + aK.z * uS) * up
    + aB.x * smoothstep(aB.y, aB.y + 0.04, uP) * (1.0 - smoothstep(aB.y + 0.06, aB.y + 0.38, uP));
  vI = I;
  float sc = length(modelViewMatrix[0].xyz), dl = -mv.z / sc;
  gl_PointSize = min(pointPx(aSz * clamp(dl / 1.6, 0.5, 1.0), mv), 0.025 * uPx * projectionMatrix[1][1] / sc);
  vSoft = smoothstep(7.0, 15.0, gl_PointSize);
  if (I < 0.01 || uA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `
uniform float uA, uK, uDim;
varying float vI, vSoft;
vec3 hot(float x) {
  return vec3(pow(clamp(x * 2.0, 0.0, 1.0), 0.9), pow(clamp((x - 0.15) / 0.8, 0.0, 1.0), 1.5),
    clamp((x - 0.76) * 4.2, 0.0, 1.0) * 0.95);
}
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float f = 1.0 - smoothstep(mix(0.45, 0.15, vSoft), 1.0, d);
  vec3 c = hot(vI * f * uK) * uA * uDim;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`,
    });
    set.mats.push(scanMat);
    scan = new T.Points(geo, scanMat);
    // (drawn after the organs, so its glow is kept over them where it lies in front: the brightest of the two)
    scan.frustumCulled = false; scan.renderOrder = 4; scan.name = k + ':scan';
    set.group.add(scan);
  }
  // ---- the organs: each copy (a pair's two) a slot of one merged geometry (ORGANK.merged), placed, turned and lit by its
  // slot's uniforms (ORGANK.shader); drawn twice, solid (depth written) and as ghosts (not, a cool tint), each slot shown in
  // one or the other, so a ghost never hides an organ behind it
  const slots = [], first = new Int32Array(nO);
  L.forEach(o => {
    first[o.i] = slots.length;
    slots.push({ o: o.i, c: 0, at: o.at.slice(), turn: o.flip ? -o.turn : o.turn, mir: !!o.flip });
    if (o.pair) slots.push({ o: o.i, c: 1, at: [-o.at[0], o.at[1], o.at[2]], turn: o.flip ? o.turn : -o.turn, mir: !o.flip });
  });
  const nS = slots.length, M = ORGANK.merged(slots.map(q => L[q.o].model)), g = new T.BufferGeometry();
  // (a pair's mirrored copy, not turned: its model's x negated, its normals' too, its triangles wound the other way, and its
  // turn negated, so a left breast faces forward as the right does: the second copy, or a right model's first)
  for (let s = 0, v0 = 0, i0 = 0; s < nS; s++) {
    const G = ORGANK.geo(L[slots[s].o].model), nv = G.pos.length / 3, ni = G.idx.length;
    if (slots[s].mir) {
      for (let v = v0; v < v0 + nv; v++) { M.pos[3 * v] = -M.pos[3 * v]; M.nrm[3 * v] = -M.nrm[3 * v]; }
      for (let i = i0; i < i0 + ni; i += 3) { const x = M.idx[i + 1]; M.idx[i + 1] = M.idx[i + 2]; M.idx[i + 2] = x; }
    }
    v0 += nv; i0 += ni;
  }
  g.setAttribute('position', new T.BufferAttribute(M.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(M.nrm, 3));
  g.setAttribute('aCol', new T.BufferAttribute(M.col, 3)); g.setAttribute('aSlot', new T.BufferAttribute(M.slot, 1)); g.setIndex(new T.BufferAttribute(M.idx, 1));
  const sh = ORGANK.shader(Math.max(1, nS)), sh1 = ORGANK.shader(1);
  const uP = slots.map(q => new T.Vector4(q.at[0], q.at[1], q.at[2], L[q.o].r)), uQs = slots.map(q => new T.Vector4(0, 0, q.turn, 0)), uQg = slots.map(q => new T.Vector4(0, 0, q.turn, 0.55));
  const mat = (P, Q, ghost, s) => new T.ShaderMaterial({ uniforms: { uA: set.uA, uP: { value: P }, uQ: { value: Q }, uTint: { value: new T.Color(0.62, 0.72, 0.85) } },
    vertexShader: s.vertex, fragmentShader: s.fragment, transparent: true, depthWrite: !ghost });
  const solidMat = mat(uP, uQs, false, sh), ghostMat = mat(uP, uQg, true, sh);
  const solid = new T.Mesh(g, solidMat), ghost = new T.Mesh(g, ghostMat);
  solid.frustumCulled = ghost.frustumCulled = false; solid.renderOrder = 1; ghost.renderOrder = 2;
  solid.name = k + ':organs'; ghost.name = k + ':ghosts';
  set.group.add(solid); set.group.add(ghost);
  // the organ brought out: its model alone (a geometry of its own, made at its first selection), placed by its matrix, so the
  // fit of a close view samples it where it is
  const outQ = [new T.Vector4(0, 0.8, 0, 0)], outMat = mat([new T.Vector4(0, 0, 0, 1)], outQ, false, sh1), outGeo = {};
  set.mats.push(solidMat, ghostMat, outMat);
  // (a right model's first copy brought out is its mirror image, as in the slots)
  const geoOf = (m, mi) => {
    const key = mi ? m + ':mirror' : m;
    if (outGeo[key]) return outGeo[key];
    const G = ORGANK.geo(m), q = new T.BufferGeometry();
    let pos = G.pos, nrm = G.nrm, idx = G.idx;
    if (mi) {
      pos = pos.slice(); nrm = nrm.slice(); idx = idx.slice();
      for (let v = 0; v < pos.length; v += 3) { pos[v] = -pos[v]; nrm[v] = -nrm[v]; }
      for (let i = 0; i < idx.length; i += 3) { const x = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = x; }
    }
    q.setAttribute('position', new T.BufferAttribute(pos, 3)); q.setAttribute('normal', new T.BufferAttribute(nrm, 3));
    q.setAttribute('aCol', new T.BufferAttribute(G.col, 3)); q.setAttribute('aSlot', new T.BufferAttribute(new Float32Array(G.pos.length / 3), 1)); q.setIndex(new T.BufferAttribute(idx, 1));
    return (outGeo[key] = q);
  };
  const out = new T.Mesh(nO ? geoOf(L[0].model) : new T.BufferGeometry(), outMat);
  out.frustumCulled = false; out.visible = false; out.renderOrder = 1; out.name = k + ':out';
  set.group.add(out);
  // ---- where each slot is now (for the pick and the anchors): its middle, size and turn, its pick spheres in the set's frame
  const B = slots.map(q => st.blobs[L[q.o].model] || []), bw = B.map(b => new Float32Array(4 * b.length)), last = new Float64Array(5 * nS).fill(NaN), pk = new Uint8Array(nS);
  function placeSlot(s, x, y, z, r, tr) {
    const j = 5 * s;
    if (last[j] === x && last[j + 1] === y && last[j + 2] === z && last[j + 3] === r && last[j + 4] === tr) return;
    last[j] = x; last[j + 1] = y; last[j + 2] = z; last[j + 3] = r; last[j + 4] = tr;
    const c = Math.cos(tr), sn = Math.sin(tr), b = B[s], w = bw[s], mx = slots[s].mir ? -1 : 1;
    for (let i = 0; i < b.length; i++) {
      const q = b[i], qx = q[0] * mx;
      w[4 * i] = x + (qx * c + q[2] * sn) * r; w[4 * i + 1] = y + q[1] * r; w[4 * i + 2] = z + (-qx * sn + q[2] * c) * r; w[4 * i + 3] = q[3] * r;
    }
  }
  const cur = L.map(o => o.at.slice()), now = { org: 0, sys: -1, sel: -1, ef: 0, turn: 0, outM: '' };
  const anchors = { centre: [0, 0, 0], spot: spot.slice(), sel: () => (now.sel >= 0 ? cur[now.sel] : anchors.centre) };
  for (const a in BODYK.ANCHORS) anchors[a] = BODYK.ANCHORS[a].slice();
  // each organ where it is now: 'organ:<key>' always, and its key too unless the set already names it (the organ aorta:
  // 'aorta' stays lbi's point on the arch, which the template's sound cue takes), never centre, spot or sel
  L.forEach(o => { const f = () => cur[o.i]; anchors['organ:' + o.key] = f; if (!Object.prototype.hasOwnProperty.call(anchors, o.key)) anchors[o.key] = f; });
  const lerp = (a, b, f) => a + (b - a) * f;
  const sysUsed = SYS.map((s, i) => i).filter(i => L.some(o => o.sx === i));
  // (the system shown alone, by number: one none of the organs belongs to is none, as the Body tab reads it)
  const sysAt = S => { const y = Math.round(S[k + '_sys']); return sysUsed.includes(y) ? y : -1; };
  const p0 = {};
  for (const [q, v] of [['a', 0], ['pet', 1], ['scan', 1], ['org', 0], ['names', 0], ['sys', -1], ['sel', -1], ['focus', 0], ['turn', 0]]) p0[k + '_' + q] = v;
  const R3 = new T.Matrix4(), O3 = new T.Vector3(), D3 = new T.Vector3();
  return Object.assign(set, {
    params: p0,
    update(S, t) {
      const pet = clamp(S[k + '_pet'], 0, 1), sc = clamp(S[k + '_scan'], 0, 1), org = clamp(S[k + '_org'], 0, nO);
      const sys = sysAt(S), se = Math.round(S[k + '_sel']), sel = se >= 0 && se < nO ? se : -1;
      const ef = sel >= 0 ? smooth(clamp(S[k + '_focus'], 0, 1)) : 0, turn = (S[k + '_turn'] || 0) * D2, g0 = smooth(clamp(org, 0, 1));
      now.org = org; now.sys = sys; now.sel = sel; now.ef = ef; now.turn = turn;
      // the scan: lbi's tracer; it cools and dims to a ghost as the first organ comes (as lbi's does for its network), more
      // while an organ is brought out
      if (scan) {
        scanMat.uniforms.uP.value = pet;
        scanMat.uniforms.uK.value = 1 - 0.42 * g0;
        scanMat.uniforms.uDim.value = sc * (1 - 0.5 * g0) * (1 - 0.6 * ef);
        scan.visible = sc > 0.003;
      }
      // the organs: each eased in over one unit of <k>_org (its alpha, and its size from six tenths); an organ outside the
      // system shown, or any but the selected while one is brought out, a ghost; the selected one glowing
      let anyS = false, anyG = false;
      for (let s = 0; s < nS; s++) {
        const q = slots[s], o = L[q.o], e = smooth(clamp(org - q.o, 0, 1)), isSel = q.o === sel, isOut = isSel && q.c === 0;
        const gh = isSel ? 0 : Math.max(sys < 0 || o.sx === sys ? 0 : 1, ef), r = o.r * (0.6 + 0.4 * e);
        const aS = isOut ? 0 : e * (1 - gh), aG = isOut ? 0 : e * gh * GH;
        uP[s].set(q.at[0], q.at[1], q.at[2], r);
        uQs[s].set(aS, isSel ? 0.8 : 0, q.turn, 0); uQg[s].set(aG, 0, q.turn, 0.55);
        anyS = anyS || aS > 0.004; anyG = anyG || aG > 0.004;
        pk[s] = aS > 0.4 ? 1 : 0;
        if (!isOut) placeSlot(s, q.at[0], q.at[1], q.at[2], r, q.turn);
        if (q.c === 0 && !isOut) { const p = cur[q.o]; p[0] = q.at[0]; p[1] = q.at[1]; p[2] = q.at[2]; }
      }
      solid.visible = anyS; ghost.visible = anyG;
      // the selected organ's first copy, drawn alone: from its place to the spot, from its size to focusR, turned by <k>_turn
      if (sel >= 0) {
        const o = L[sel], s = first[sel], q = slots[s], oe = Math.max(smooth(clamp(org - sel, 0, 1)), ef);
        const om = o.model + (q.mir ? ':mirror' : '');
        if (now.outM !== om) { out.geometry = geoOf(o.model, q.mir); now.outM = om; }
        const x = lerp(q.at[0], spot[0], ef), y = lerp(q.at[1], spot[1], ef), z = lerp(q.at[2], spot[2], ef);
        const r = Math.exp(lerp(Math.log(o.r), Math.log(focusR), ef)) * (0.6 + 0.4 * oe), tr = q.turn + turn * ef;
        out.position.set(x, y, z); out.scale.setScalar(r); out.rotation.set(0, tr, 0);
        out.visible = oe > 0.004; outQ[0].set(oe, 0.8, 0, 0);
        pk[s] = oe > 0.4 ? 1 : 0;
        placeSlot(s, x, y, z, r, tr);
        const p = cur[sel]; p[0] = x; p[1] = y; p[2] = z;
      } else out.visible = false;
    },
    anchors,
    // (each organ's name on its first copy, while shown and named; dim outside the system shown, gone but the selected's
    // while one is brought out)
    labels: L.map(o => ({ text: [o.name, ''], at: 'organ:' + o.key, cls: '', alpha: S => {
      const sy = sysAt(S), se = Math.round(S[k + '_sel']), lit = sy < 0 || o.sx === sy || o.i === se;
      return clamp(S[k + '_org'] - o.i, 0, 1) * clamp(S[k + '_names'] || 0, 0, 1) * (lit ? 1 : 0.25) * (o.i === se ? 1 : 1 - clamp(S[k + '_focus'] || 0, 0, 1));
    } })),
    // (the points and the organ brought out kept clear of your head; the slots' meshes, whose raw vertices are unit spheres
    // placed only in the shader, not sampled)
    keepClear: ob => (ob === solid || ob === ghost ? () => false : null),
    cam: { default: [0, 4, 3.75, 0, 0, 0], side: [90, 4, 3.75, 0, 0, 0], torso: [0, 6, 1.75, 0, 0.22, 0], organ: [12, 6, 1.25, spot[0], spot[1], spot[2]] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Body'], ['torso', 'Torso'], ['side', 'Side'], ['organ', 'Organ']] }],
    explore(c) { return { [k + '_org']: nO, [k + '_names']: 0, [k + '_pet']: 1, [k + '_turn']: (c.t || 0) * 15 }; },
    tris: M.tris,
    dispose() { for (const m in outGeo) outGeo[m].dispose(); },
    bodyv: {
      key: k, L, n: nO,
      systems: () => sysUsed.map(i => ({ key: SYS[i][0], name: SYS[i][1], hex: SYS[i][2], i })),
      hex: i => (L[i] && SYS[L[i].sx] ? SYS[L[i].sx][2] : '#cccccc'),
      sysName: i => (L[i] && SYS[L[i].sx] ? SYS[L[i].sx][1] : ''),
      // (a ray: the organs shown solid and the one brought out, each its pick spheres; the nearest it enters)
      hit(rc) {
        if (!set.group.visible) return null;
        set.group.updateWorldMatrix(true, false); R3.copy(set.group.matrixWorld).invert();
        O3.copy(rc.ray.origin).applyMatrix4(R3); D3.copy(rc.ray.direction).transformDirection(R3);
        let best = -1, bc = 0, bt = Infinity;
        for (let s = 0; s < nS; s++) {
          if (!pk[s]) continue;
          const w = bw[s];
          for (let j = 0; j < w.length; j += 4) {
            const x = w[j] - O3.x, y = w[j + 1] - O3.y, z = w[j + 2] - O3.z, rr = w[j + 3], tc = x * D3.x + y * D3.y + z * D3.z, d2 = x * x + y * y + z * z - tc * tc;
            if (d2 >= rr * rr) continue;
            const h = Math.sqrt(rr * rr - d2);
            if (tc + h < 0) continue;
            const tt = Math.max(0, tc - h);
            if (tt < bt) { bt = tt; best = slots[s].o; bc = slots[s].c; }
          }
        }
        return best >= 0 ? { i: best, c: bc } : null;
      },
      // (what hit reads beyond the ray and the set's matrix, for the story's pickSig: an unmoved ray over an unchanged body is
      // not tested again, pickMemo)
      sig(out) { out.push(set.group.visible ? 1 : 0, now.org, now.sys, now.sel, now.ef, now.turn); },
      pos: i => (i >= 0 && i < nO ? cur[i].slice() : [0, 0, 0]),
      stats() {
        return { points: scan && scan.visible ? C.n : 0, tris: (solid.visible ? M.tris : 0) + (ghost.visible ? M.tris : 0) + (out.visible ? out.geometry.index.count / 3 : 0),
          draws: (scan && scan.visible ? 1 : 0) + (solid.visible ? 1 : 0) + (ghost.visible ? 1 : 0) + (out.visible ? 1 : 0) };
      },
    },
  });
}
//#part zoomKit
// ======================================================= THE ZOOM (S4) ==
// (S4, 9 December 2026; tools/engine/SPEC.md, "The zoom across scales (S4)") a level's own kit: the kit made again (makeKit,
// pasted in every story), its clock the story's (K.U.uTime) and its point scale its own (U.uPx: the story's times the
// level's scale, written each frame by zoomSet), so a level's points keep their size in its own units however far it is
// scaled; the story's kit itself where there is no makeKit (a test's)
const zoomKit = () => { if (typeof makeKit !== 'function') return K; const k = makeKit(THREE); k.U.uTime = K.U.uTime; return k; };
//#part zoomDraw
// (S4) what the zoom draws of its own, each one draw: the canvas (Scale Trotter's flat context: a level that has grown past
// the view leaves the colour of its stuff all round it, a pattern that grows a decade a turn of Z, until the next level is
// whole; a sphere about the focus seen from inside, drawn first and writing no depth, so everything else draws over it; each
// of its three octaves faded to its mean brightness where a pixel cannot hold it, fwidth of the direction, so it neither
// shows a moire nor shimmers as Z moves) and the scale bar (a round length, 1, 2 or 5 of a power of ten, and its words, km to
// nm, under the focus and facing the eye: the bar as long as that length is at the focus; its labels a canvas made once, 54
// slots, so a frame writes uniforms only; drop() frees it on the card, the zoom set's dispose)
const zoomDraw = (() => {
  const QW = 1.3, QH = 0.22, COLS = 4, SW = 256, SH = 48, AW = 1024;
  let atlas = null;
  // (the labels, made once a page: B612 where it has come, else the page's sans-serif)
  function labels() {
    if (atlas !== null) return atlas;
    if (typeof document === 'undefined') return (atlas = false);
    const cv = document.createElement('canvas');
    cv.width = AW; cv.height = AW;
    const g = cv.getContext('2d');
    if (!g) return (atlas = false);
    g.font = '600 32px B612, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    ZOOMK.LABELS.forEach((m, i) => g.fillText(ZOOMK.words(m), (i % COLS) * SW + SW / 2, Math.floor(i / COLS) * SH + SH / 2 + 1));
    const t = new THREE.CanvasTexture(cv);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return (atlas = t);
  }
  // (the labels' texture freed on the card and forgotten: a story's next load, or a later ruler, makes it again)
  function drop() { if (atlas) atlas.dispose(); atlas = null; }
  function canvas() {
    const m = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(0x203040) }, uA: { value: 0 }, uU: { value: 0 } },
      vertexShader: 'varying vec3 vP;\nvoid main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uCol; uniform float uA, uU;
varying vec3 vP;
float cells(vec3 p) { vec3 s = sin(p); return smoothstep(0.02, 0.45, abs(s.x * s.y * s.z)); }
void main() {
  vec3 d = normalize(vP);
  float px = length(fwidth(d)), sum = 0.0, ws = 0.0;
  for (int j = 0; j < 3; j++) {
    float e = uU + float(j), w = sin(3.14159265 * e / 3.0), f = 4.0 * pow(10.0, e);
    w *= w;
    sum += w * mix(0.45, cells(d * f + vec3(e * 1.7)), 1.0 - smoothstep(0.15, 0.6, f * px));
    ws += w;
  }
  float g = sum / max(ws, 1e-3);
  gl_FragColor = vec4(uCol * (0.5 + 0.65 * g), uA);
}`,
      extensions: { derivatives: true },
      side: THREE.BackSide, depthWrite: false, depthTest: false, transparent: false,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const o = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), m);
    o.renderOrder = -1000; o.frustumCulled = false; o.visible = false; o.name = 'zoom:canvas';
    return o;
  }
  const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
  function ruler(set) {
    const t = labels();
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 }, uBar: { value: 0.3 }, uHas: { value: t ? 1 : 0 }, uUV: { value: new THREE.Vector4(0, 0, 0.25, SH / AW) }, uMap: { value: t || null } },
      vertexShader: 'varying vec2 vQ;\nvoid main() { vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uA, uBar, uHas; uniform vec4 uUV; uniform sampler2D uMap;
varying vec2 vQ;
void main() {
  vec2 p = vQ * vec2(${QW.toFixed(2)}, ${QH.toFixed(2)});
  float hw = max(uBar + 0.09, 0.25), hh = 0.1;
  vec2 d = abs(p) - vec2(hw, hh) + 0.03;
  float plate = 1.0 - smoothstep(0.0, 0.006, length(max(d, 0.0)) - 0.03);
  float by = -0.045, th = 0.006, aa = 0.003;
  float bar = smoothstep(th + aa, th, abs(p.y - by)) * smoothstep(uBar + aa, uBar, abs(p.x));
  float tick = smoothstep(th + aa, th, abs(abs(p.x) - uBar)) * step(by - th, p.y) * step(p.y, by + 0.035);
  float ink = max(bar, tick);
  vec2 lb = (p - vec2(0.0, 0.035)) / vec2(${(0.07 * SW / SH).toFixed(4)}, 0.07) + 0.5;
  if (uHas > 0.5 && lb.x > 0.0 && lb.x < 1.0 && lb.y > 0.0 && lb.y < 1.0) ink = max(ink, texture2D(uMap, uUV.xy + lb * uUV.zw).a);
  float a = max(0.62 * plate, ink) * uA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vec3(0.03, 0.05, 0.08), vec3(1.0), ink), a);
}`,
      transparent: true, depthWrite: false, depthTest: false,
    });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    o.renderOrder = 999; o.frustumCulled = false; o.visible = false; o.name = 'zoom:ruler';
    // (where it stands, a draw at a time: under the focus (the set's middle) by 0.8 of the root's units, facing the eye drawing
    // it, the root's size in the world from the set's matrix; the camera's matrixWorld read, never asked: v228's rule)
    o.onBeforeRender = (r, sc, cam) => {
      const g = set.group.matrixWorld.elements, e = cam.matrixWorld.elements, s = Math.hypot(g[0], g[1], g[2]);
      _m.extractRotation(cam.matrixWorld); _q.setFromRotationMatrix(_m);
      const ul = Math.hypot(e[4], e[5], e[6]) || 1;
      _p.set(g[12] - 0.8 * s * e[4] / ul, g[13] - 0.8 * s * e[5] / ul, g[14] - 0.8 * s * e[6] / ul);
      o.matrixWorld.compose(_p, _q, _s.set(QW * s, QH * s, 1));
    };
    return o;
  }
  // (the bar's slot: its label's place in the labels' canvas, into the uniform)
  function slot(u, i) { u.set((i % COLS) * SW / AW, 1 - (Math.floor(i / COLS) + 1) * SH / AW, SW / AW, SH / AW); }
  return { canvas, ruler, slot, drop, QW, QH };
})();
//#part zoomPrep
// (S4) a step of a zoom set's making, in the load's steps (SETS.zoom.prep = ms => zoomPrep(ZOOM, ms)): each level's own prep
// in its turn (a globe's land, a body's points and models, the proteins' files and crowd, each a slice of ms at a time),
// then that level's set made in a step of its own with a kit of its own (zoomKit), so every level is made before the story
// starts and none in a frame at a hand-over; true once every level is made. Kept on the options (O.made: { sets }); a set
// made without its prep (a test, the set harness) makes each level at once, as each level's own set does
function zoomPrep(O, ms) {
  const st = O.made || (O.made = { i: 0, pre: false, sets: [], done: false });
  if (st.done) return true;
  const d = O.levels[st.i];
  if (d.prep && !st.pre) { if (d.prep(ms === undefined ? 25 : ms)) st.pre = true; return false; }
  st.sets[st.i] = zoomMake(d);
  st.i++; st.pre = false;
  return (st.done = st.i >= O.levels.length);
}
//#part zoomMake
// (S4) a level's set, made with its own kit (kept on it, s.kit)
function zoomMake(d) { const k = zoomKit(), s = d.make(k); s.kit = k; return s; }
//#part zoomSet
// (S4) one zoom across scales as a story's set: SETS.zoom = K => zoomSet(K, ZOOM, 'zoom'), its prep zoomPrep (above). ZOOM:
// { levels: [...], tilt, above, below, canvas (false: none), ruler (false: none), warm (decades, 2: the warm, in update) };
// each level is ZOOMK.chain's (key, size, unit, globe, place, at, origin, turn, focus, canvas, in, out, outXR, name)
// with make (K => a set: globeSet, bodySet, cellSet, protSet or a story's own, its key the level's), prep (its prep, if
// it has one) and explore (params of its own set's that explore mode sets after the set's own explore: a protein shown
// alone keeps its hero, { mol_one: 1 }); at and
// focus may name an anchor of the level before (at) or of the level itself (focus), and unit may be a function of the
// level's made set (s => metres: a hero at its true size, its radius read off its file), each read once the sets are made
// (size stays a number: the slider's ends are read off the sizes before any set is made). The set (k its key): params <k>_z
// (the view's size, log10 of the metres across it: the one value the timeline moves), <k>_ruler (the scale bar, 0 to 1),
// <k>_canvas (the canvas's strength, 0 to 1) and <k>_glide (explore mode's: 1 glides to <k>_z at a scale's pace, ZOOMK.glide;
// 0, the story's, is <k>_z exactly), and every level's own params but its fade (<level>_a: the zoom fades its levels),
// which the timeline moves as it would the level alone (body_org, prot_one ...); update(S, t, dt) depends only on these in
// the story: seekable. Each level hangs in a holder of its own under the root (the root turned by the tilt), scaled and
// placed by ZOOMK.frames so the focus stays at the middle; at most two levels drawn (ZOOMK.weights), each faded by its
// weight, the others hidden: a hidden level is sent to the card once, the first frame it is hidden (primeCheck; the story's
// updateSets~3 sends one thing a frame, primeStep), and one that builds in slices (a story's own, with idle(): the shared
// sets are made whole in the load's steps) builds by turns, one slice a frame between them and never beside another set of
// the story that still builds (idle(dt, ms) serves updateSets' turn while the zoom itself is hidden; pageBusy asks it too).
// Anchors: centre and focus (the middle), and each level's as
// <level>.<anchor> (body.liver, cell.nuc, prot.hero ...), where it is now, its own array. Labels: each level's, faded with
// it. Views: default, side and top, about the focus. No keepClear: a level is faded by Z alone, never for a head; in a
// headset each level goes sooner (ZOOMK.TIER.outXR), before it reaches the wearer. zoomv, the Zoom tab's hold
// (@zoom-pane): { key, F (the chain), sets, levels ([{ key, name }]), now() (the view's Z), top() (the largest level on show),
// home(i), words(), moving() (explore mode's glide under way), hit(rc) -> { lv, it, c } or null (the largest level on show,
// if it is a body, a cell, proteins or a set with a pickv of its own), text(lv, it, c) (c -1: the thing's own, a molecule's
// kind read off the crowd), pos(lv, it, c) -> [x, y, z] in the set's frame, sel(lv) (the level's selection param or null,
// made once), canSel(lv, it), sig(out), stats() }
function zoomSet(K, O, name) {
  const { clamp } = K, T = THREE, k = name || 'zoom', set = K.newSet(k);
  const st = O.made || (O.made = { i: 0, pre: false, sets: [], done: false }), LV = O.levels;
  for (let i = 0; i < LV.length; i++) if (!st.sets[i]) { if (LV[i].prep) LV[i].prep(Infinity); st.sets[i] = zoomMake(LV[i]); }
  const S_ = st.sets.slice(0, LV.length), n = LV.length;
  // (an anchor's point, read once: an array, or a function's answer copied)
  const pt = (s, a) => { let p = typeof a === 'string' ? s && s.anchors && s.anchors[a] : a; if (typeof p === 'function') p = p(); return Array.isArray(p) ? [p[0], p[1], p[2]] : null; };
  const spec = LV.map((d, i) => {
    const o = Object.assign({}, d, { key: S_[i].key });
    if (typeof d.unit === 'function') o.unit = d.unit(S_[i]);
    if (d.globe) o.globe = { r: d.globe.r || (S_[i].globe ? S_[i].globe.group.scale.x : 1) };
    if (i && typeof d.at === 'string') { o.at = pt(S_[i - 1], d.at); if (!o.at) throw new Error(`zoom: ${o.key}: ${S_[i - 1].key} has no anchor ${d.at}`); }
    if (typeof d.focus === 'string') { o.focus = pt(S_[i], d.focus); if (!o.focus) throw new Error(`zoom: ${o.key}: no anchor ${d.focus} for its focus`); }
    return o;
  });
  const F = ZOOMK.chain(spec, O);
  if (F.err.length) throw new Error('zoom: ' + F.err.join('; '));
  const kz = k + '_z', kr = k + '_ruler', kg = k + '_glide', kc = k + '_canvas';
  // the root (turned by the tilt) and each level's holder
  const root = new T.Group(), hold = [], _M = new T.Matrix4();
  root.name = k + ':root';
  set.group.add(root);
  for (let i = 0; i < n; i++) {
    const h = new T.Group(), R = F.L[i].R;
    h.name = k + ':' + F.L[i].key;
    _M.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1);
    h.quaternion.setFromRotationMatrix(_M);
    h.add(S_[i].group); root.add(h); hold.push(h);
    S_[i].setAlpha(0);
  }
  const cv = O.canvas === false ? null : zoomDraw.canvas(), rl = O.ruler === false ? null : zoomDraw.ruler(set);
  if (cv) set.group.add(cv);
  if (rl) set.group.add(rl);
  const COL = F.L.map(o => (o.canvas ? new T.Color(o.canvas) : null));
  // the params: the zoom's, then each level's but its fade
  const p = {};
  p[kz] = ZOOMK.home(F, 0); p[kr] = 1; p[kc] = 1; p[kg] = 0;
  for (const s of S_) for (const q in s.params || {}) if (q !== s.key + '_a') p[q] = s.params[q];
  // what a level offers the tab: its pick, its words, a pick's place, the pick's memo key, a selection (adapters of the
  // shared sets' holds; a story's own set may carry a pickv of this form)
  const AD = S_.map(s => {
    if (s.pickv) return s.pickv;
    if (s.bodyv) { const b = s.bodyv; return { hit: rc => { const h = b.hit(rc); return h && { it: h.i, c: h.c }; },
      text: it => (b.L[it] ? [b.L[it].name, `${b.L[it].what} · ${b.sysName(it)}`] : ['', '']), pos: it => b.pos(it), sig: out => b.sig(out), sel: it => it >= 0 }; }
    if (s.cellv) { const c = s.cellv; return { hit: rc => { const h = c.hit(rc); return h && { it: h.p, c: h.i }; },
      text: it => (c.P[it] ? [c.P[it].sym, `${c.P[it].name}: ${c.P[it].what}`] : ['', '']),
      pos: (it, b) => c.pos(b >= 0 ? b : c.L.of[it] ? c.L.of[it][0] : 0), sig: null, sel: it => it >= 0 }; }
    // (a molecule's words by its kind: the pick's, else read off the crowd, as the tab asks with c -1 for the thing selected)
    if (s.protv) { const v = s.protv; return { hit: rc => { const h = v.hit(rc); return h && { it: h.m, c: h.k }; },
      text: (it, c) => { const q = v.P[c >= 0 ? c : it >= 0 && it < v.n ? v.kind[it] : -1]; return q ? [q.name, `${q.what} · ${q.credit}`] : ['', '']; },
      pos: it => v.pos(it), sig: out => v.sig(out), sel: it => it >= 0 }; }
    return null;
  });
  // (each level's selection param, made once: <level>_sel where its set has one and the tab can select on it, else null)
  const SK = S_.map((s, i) => (AD[i] && AD[i].sel && (s.key + '_sel') in p ? s.key + '_sel' : null));
  // the view now (explore mode's glide, else the param exactly) and the tilt; the hidden levels that build in slices (kept
  // list: no array a frame), all that do (idl), the bar's answer and explore()'s (kept)
  const G = { z: p[kz], v: 0 }, now = { tl: 0, glided: false, z: NaN, bi: 0 }, jobs = [], idl = S_.filter(s => s.idle), BR = {}, EX = {};
  // (levels that build in slices, by turns as buildTurn hands them: one given ms, the others only asked whether they still
  // have work, idle(dt, 0); true while any has)
  function turn(list, dt, ms) {
    let pend = 0, any = false;
    for (let i = 0; i < list.length; i++) if (list[i].buildPend !== false) pend++;
    let go = pend ? now.bi++ % pend : -1;
    for (let i = 0; i < list.length; i++) {
      const j = list[i], mine = j.buildPend !== false && go-- === 0;
      j.buildPend = j.idle(dt, mine ? ms : 0) !== false;
      if (j.buildPend) any = true;
    }
    return any;
  }
  // (another set of the story still building: updateSets' buildTurn gives this frame's slice to it)
  const others = () => {
    if (typeof SET_ORDER === 'undefined' || typeof GL === 'undefined' || !GL.sets) return false;
    for (let i = 0; i < SET_ORDER.length; i++) { const o = GL.sets[SET_ORDER[i]]; if (o && o !== set && o.idle && o.buildPend) return true; }
    return false;
  };
  const tiltOf = (a, out) => { const c = Math.cos(now.tl * D2R), s = Math.sin(now.tl * D2R), y = a[1], z = a[2]; out[0] = a[0]; out[1] = c * y - s * z; out[2] = s * y + c * z; return out; };
  // each level's anchors as <level>.<anchor>, in the set's frame where the level is now (each its own array)
  const anchors = { centre: [0, 0, 0], focus: [0, 0, 0] };
  S_.forEach((s, i) => {
    for (const a of Object.keys(s.anchors || {})) {
      const o = [0, 0, 0];
      anchors[s.key + '.' + a] = () => { let q = s.anchors[a]; if (typeof q === 'function') q = q(); return tiltOf(ZOOMK.toRoot(F, i, q || anchors.centre, o), o); };
    }
  });
  // each level's labels, faded with it
  const labels = [];
  S_.forEach((s, i) => { for (const L of s.labels || []) if (typeof L.at === 'string') labels.push(Object.assign({}, L, { at: s.key + '.' + L.at, alpha: S => F.w[i] * (L.alpha ? L.alpha(S) : 1), warm: () => NR[i] === 1 })); });
  const xrOn = () => !!(typeof GL !== 'undefined' && GL.renderer && GL.renderer.xr && GL.renderer.xr.isPresenting);
  // (S4's warm) a level within ZW decades of Z of coming in, either way, or on show (NR); each level sent to the card whole
  // once (WM), the first frame it is near
  const ZW = O.warm === undefined ? 2 : Math.max(0, +O.warm || 0), NR = new Uint8Array(n), WM = new Uint8Array(n);
  function place(Z) {
    ZOOMK.weights(Z, xrOn(), F); ZOOMK.frames(Z, F);
    now.tl = ZOOMK.tilt(Z, F.tilt); now.z = Z;
    root.rotation.x = now.tl * D2R;
    for (let i = 0; i < n; i++) { hold[i].scale.setScalar(F.s[i]); hold[i].position.set(F.pos[3 * i], F.pos[3 * i + 1], F.pos[3 * i + 2]); }
  }
  place(G.z);
  return Object.assign(set, {
    params: p, log: [].concat(...S_.map(s => s.log || [])),
    update(S, t, dt) {
      const zt = clamp(S[kz], F.zMin, F.zMax);
      if ((S[kg] || 0) > 0.5 && now.glided) ZOOMK.glide(G, zt, dt || 0); else { G.z = zt; G.v = 0; }
      now.glided = (S[kg] || 0) > 0.5;
      place(G.z);
      const A = set.uA.value;
      jobs.length = 0;
      for (let i = 0; i < n; i++) {
        const s = S_[i], w = F.w[i];
        s.setAlpha(A * w);
        if (w > 0.003) {
          if (s.kit && s.kit !== K) s.kit.U.uPx.value = K.U.uPx.value * F.s[i];
          s.update(S, t, dt);
        } else {
          if (s.idle) jobs.push(s);
          // (to the card once, however far from the view: a seek or a chip may jump past it; a zoom sent whole while it was
          // hidden, updateSets~3's primeCheck, sent its levels with it)
          if (typeof primeCheck === 'function') { if (set.primed) s.primed = true; primeCheck(s); }
        }
      }
      // (one build slice a frame between the hidden levels, the frame's (buildMs), never beside another set still building;
      // GL.jobPend is updateSets' own: pageBusy asks the zoom's idle; the story's updateSets~3 sends things to the card)
      if (jobs.length && !others()) turn(jobs, dt, typeof buildMs === 'function' ? buildMs(dt) : 2);
      // (S4's warm, 9 December 2026) a level a few decades from coming in, either way (ZW of Z: the view at a scale's pace
      // takes seconds over them), or first on show (the load, a seek): PRIME.warm queues each material and alternate
      // (userData.alt) still without a program, compiled with the scene's lights, and each texture not yet sent, whatever its
      // size, sent one a frame by the story's primeStep (updateSets~3); one level a frame, each once (its large meshes went
      // at the load, primeCheck). Its labels are made ahead in a headset meanwhile (warm: NR; the story's timed labels on the
      // zoom from its start, labelsAhead; xrUpdate), and the zoom's own canvas and bar queued at its first frame. A level's
      // first frame on show then links nothing and sends no picture: at v357 the starter's swap from the crowd to its one
      // protein linked the dithered surface and sent the protein's label there, its body the organs' seven labels, in one
      // frame each on both Quest 3s
      if (ZW > 0) {
        const xr = xrOn();
        for (let i = 0; i < n; i++) {
          const o = F.L[i], wo = xr ? o.outXR : o.out, hi = i ? o.L - o.in[0] : Infinity, lo = i < n - 1 ? o.L - wo[1] : -Infinity;
          NR[i] = F.w[i] > 0.003 || (G.z > hi ? G.z - hi : G.z < lo ? lo - G.z : 0) < ZW ? 1 : 0;
        }
        if (typeof PRIME !== 'undefined' && PRIME.warm && typeof GL !== 'undefined' && GL.renderer) {
          if (!now.cw) { now.cw = true; if (cv) PRIME.warm(cv); if (rl) PRIME.warm(rl); }
          for (let i = 0; i < n; i++) {
            const s = S_[i];
            if (!NR[i] || WM[i] || (s.idle && s.buildPend !== false && F.w[i] <= 0.003)) continue;   // (one still building: once it is whole)
            WM[i] = 1; PRIME.warm(s.group);
            break;
          }
        }
      }
      // the canvas: the one transition under way, its level's colour; the pattern a decade a turn of Z
      if (cv) {
        let c = 0, j = -1;
        for (let i = 0; i < n; i++) if (F.c[i] > c) { c = F.c[i]; j = i; }
        const a = A * c * clamp(S[kc] === undefined ? 1 : S[kc], 0, 1);
        cv.visible = a > 0.003 && j >= 0;
        if (cv.visible) { const u = cv.material.uniforms; u.uA.value = a; u.uU.value = G.z - Math.floor(G.z); u.uCol.value.copy(COL[j]); }
      }
      if (rl) {
        const a = A * clamp(S[kr] === undefined ? 1 : S[kr], 0, 1);
        rl.visible = a > 0.003;
        if (rl.visible) {
          ZOOMK.bar(Math.pow(10, G.z), ZOOMK.BARF, BR);
          const u = rl.material.uniforms;
          u.uA.value = a; u.uBar.value = BR.k * F.V / 2;
          if (now.slot !== BR.slot) { zoomDraw.slot(u.uUV.value, BR.slot); now.slot = BR.slot; }
        }
      }
    },
    anchors, labels,
    labelsAhead: ZW > 0,   // (S4's warm: the story's timed labels on the zoom made in a headset from its start, one a frame, xrUpdate)
    cam: { default: [0, 8, 3.5, 0, 0, 0], side: [70, 6, 3.5, 0, 0, 0], top: [0, 75, 3.5, 0, 0, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Front'], ['side', 'Side'], ['top', 'Above']] }],
    // (one answer kept, filled by an indexed loop: each frame of explore mode reads it at once; each level's explore gives
    // the same keys each time, as every set's does)
    explore(c) {
      EX[kg] = 1;
      for (let i = 0; i < n; i++) { const s = S_[i]; if (s.explore) Object.assign(EX, s.explore(c)); if (LV[i].explore) Object.assign(EX, LV[i].explore); }
      return EX;
    },
    // (the zoom hidden: its levels that build in slices take updateSets' turn between them, ms or each one's own default)
    idle(dt, ms) { return idl.length ? turn(idl, dt, ms) : false; },
    finish() { for (const s of S_) if (s.finish) s.finish(); },
    dispose() {
      for (const s of S_) if (s.dispose) s.dispose();
      if (cv) { cv.geometry.dispose(); cv.material.dispose(); }
      if (rl) { rl.geometry.dispose(); rl.material.dispose(); zoomDraw.drop(); }
    },
    zoomv: {
      key: k, F, sets: S_, n, levels: F.L.map(o => ({ key: o.key, name: o.name })),
      now: () => G.z, top: () => F.top, home: i => ZOOMK.home(F, i), words: () => ZOOMK.words(Math.pow(10, G.z)), moving: () => G.v !== 0,
      hit(rc) {
        const i = F.top;
        if (i < 0 || F.w[i] < 0.5 || !set.group.visible || !AD[i]) return null;
        const h = AD[i].hit(rc);
        return h ? { lv: i, it: h.it, c: h.c } : null;
      },
      text: (lv, it, c) => (AD[lv] ? AD[lv].text(it, c) : ['', '']),
      pos(lv, it, c) {
        const a = AD[lv], q = a ? a.pos(it, c) : null;
        return q ? tiltOf(ZOOMK.toRoot(F, lv, q, [0, 0, 0]), [0, 0, 0]) : null;
      },
      sel: lv => (lv >= 0 && lv < n ? SK[lv] : null),
      canSel: (lv, it) => !!(AD[lv] && AD[lv].sel && AD[lv].sel(it)),
      // (the pick's memo key: the view and the largest level, then that level's own; a level with none: test the ray)
      sig(out) { out.push(G.z, F.top); const a = AD[F.top]; if (!a || !a.sig) return false; a.sig(out); },
      stats() { return { z: G.z, w: Array.from(F.w), top: F.top, canvas: !!(cv && cv.visible), ruler: !!(rl && rl.visible) }; },
    },
  });
}
//#part dataSpots
// ============================================== DATA AND SOURCES (S5) ==
// (S5, 9 December 2026; tools/engine/SPEC.md, "Data and sources (S5)") the numbers a data set shows, made pickable: a set
// that draws its data's numbers (a column a station, a bar a sample) gives each a spot, a sphere in its own frame that says
// which number it is (field, item, column), and keeps it where the number is drawn; the Sources tab's pick parts
// (@data-pane: pickWith~7 ...) ask it what a ray meets. set.datav = dataSpots(set, '<set>', n): { key, n, put(k, f, i, j,
// x, y, z, r) (spot k: field f, item i, column j (-1 none), its middle and radius; r 0, or any of the four not a number,
// takes it out), hit(rc) (the nearest spot a THREE.Raycaster in world coordinates meets: { f, i, j, k, t } or null; none
// while the set is hidden), pos(f, i, j)
// ([x, y, z] of that number's spot, j -1 any of the item's, or null), sig(out) (what a pick reads beyond the ray: the
// spots' version, bumped by a put that moves one, and the set's visibility) }. Nothing a frame beyond the puts, and those
// only where a spot moved
function dataSpots(set, key, n) {
  const P = new Float32Array(4 * n), F = new Array(n).fill(''), I = new Int32Array(n).fill(-1), J = new Int32Array(n).fill(-1);
  const inv = new THREE.Matrix4(), ray = new THREE.Ray();
  let ver = 0;
  return {
    key, n,
    put(k, f, i, j, x, y, z, r) {
      if (k < 0 || k >= n) return;
      // (a spot not a number, NaN from a number missing in the data, is taken out, and stays out unmoved: NaN equals nothing)
      if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && Number.isFinite(r))) x = y = z = r = 0;
      const q = 4 * k, fr = Math.fround;   // (compared as the floats they are kept as: an unmoved spot is no move)
      if (F[k] === f && I[k] === i && J[k] === j && P[q] === fr(x) && P[q + 1] === fr(y) && P[q + 2] === fr(z) && P[q + 3] === fr(r)) return;
      F[k] = f; I[k] = i; J[k] = j; P[q] = x; P[q + 1] = y; P[q + 2] = z; P[q + 3] = r;
      ver++;
    },
    hit(rc) {
      if (!set.group.visible) return null;
      set.group.updateWorldMatrix(true, false);
      inv.copy(set.group.matrixWorld).invert();
      ray.copy(rc.ray).applyMatrix4(inv);
      const o = ray.origin, d = ray.direction;
      let best = null;
      for (let k = 0; k < n; k++) {
        const q = 4 * k, r = P[q + 3];
        if (!(r > 0) || !F[k]) continue;
        const cx = P[q] - o.x, cy = P[q + 1] - o.y, cz = P[q + 2] - o.z, t = cx * d.x + cy * d.y + cz * d.z;
        if (t < 0 || cx * cx + cy * cy + cz * cz - t * t > r * r || (best && t >= best.t)) continue;
        best = { f: F[k], i: I[k], j: J[k], k, t };
      }
      return best;
    },
    pos(f, i, j) { for (let k = 0; k < n; k++) if (F[k] === f && I[k] === i && (j === undefined || j < 0 || J[k] === j) && P[4 * k + 3] > 0) return [P[4 * k], P[4 * k + 1], P[4 * k + 2]]; return null; },
    sig(out) { out.push(ver, set.group.visible); },
  };
}
//#part pageCard
// The page's own look, a film's (25 December 2026; from The living network, packages/airports3d): dark glass and light
// words whichever of the shell's looks the device has, soft shades along the picture's foot and top, a card beside the
// scene as tall as what its chapter has said so far, and the chapters' names under the timeline, none over another. A
// story takes this part and states what it makes, both in its engine/e2_scene.js:
//   //#use pageCard
//   const PAGECARD = pageCard({ back: 0x030309 });
// The engine reads PAGECARD alone: PAGECARD.look() puts the look on the page (init), .fit(t, xr) fits the card and the
// names (frame), .back is the darkness behind the picture (applyTheme). What a story says of its own:
//   back    the colour behind the picture, the shades' too (a number, 0x030309)
//   shade   how strong the shades are: at the foot, 44 px up, 92 px up; at the top, 40 px down ([.86, .7, .28, .6, .32])
//   css     its own rules, after the shared ones
//   low     what a window too low for the card does: 'all' (unstated): it scrolls as the shell's card does, once the whole
//           chapter would not fit; 'said': only once what has been said does not; 'roll': it stays as tall as it may be
//           and its text moves up, the newest line in view (#panel's data-card is then 'low')
//   words   a function (it, t), each frame of the story before the card is measured, on every page and in a headset too:
//           what a story does to a chapter's own lines (paragraphs that go again); true when that changed the card
function pageCard(o) {
  const C = { back: o.back, on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 }, N = { k: '', at: '', els: null, w: null };
  const low = o.low || 'all', A = o.shade || [0.86, 0.7, 0.28, 0.6, 0.32];
  // (the card is half a second ahead of the voice: it has made room by the time a line comes in)
  const due = (e, t) => e.o > 0 || (t > e.at - 0.5 && t < e.at), end = el => { const b = el.closest('ul') || el; return b.offsetTop + b.offsetHeight; };
  const off = () => { const p = $('#panel'); C.on = false; C.n = -1; delete p.dataset.card; p.style.height = p.style.opacity = ''; if (low === 'roll') $('#story').style.height = ''; };
  // the card: its height the last line's foot, a moment before the voice gets there. Every line has its place from the
  // start, so nothing on show moves; measured and set only when a line comes or goes, or the chapter, the window or the
  // slideshow's row changes
  function card(it, t) {
    if (o.words && o.words(it, t)) C.n = -1;
    if (!GL.wide || GL.bare || document.body.classList.contains('arr-ed')) { if (C.on) off(); return; }
    const leap = Math.abs(t - C.t) > 0.6; C.t = t;   // (a jump along the timeline: the new card stands at once)
    let n = 0;
    for (const e of it.els) if (due(e, t)) n++;
    const row = $('#slides'), s = (row && row.dataset.s) || '', w = window.innerWidth, h = window.innerHeight;
    if (C.on && C.ch === it && C.n === n && C.w === w && C.h === h && C.s === s) return;
    const first = !C.on || leap; Object.assign(C, { on: true, ch: it, n, w, h, s });
    const p = $('#panel'); p.dataset.card = '';
    const cs = getComputedStyle(p), most = parseFloat(cs.maxHeight) || 1e9, foot = parseFloat(cs.paddingBottom) + (row && !row.hidden ? row.offsetHeight + 10 : 0);
    let to = 0, all = 0;
    for (const e of it.els) { const y = end(e.el); all = Math.max(all, y); if (due(e, t)) to = Math.max(to, y); }
    let tall = to + foot;
    if (low === 'roll') {
      const box = $('#story'), over = Math.max(0, Math.ceil(tall - most)); p.dataset.card = over ? 'low' : ''; box.style.height = over ? Math.floor(most - foot - parseFloat(cs.paddingTop)) + 'px' : '';
      if (over) box.scrollTo({ top: over, behavior: first ? 'instant' : 'smooth' }); else box.scrollTop = 0;   // (it can be scrolled back)
    } else if ((low === 'said' ? to : all) + foot > most + 1) { delete p.dataset.card; tall = all + foot + 40; }   // (too low a window: it scrolls)
    if (first) p.style.transition = 'none';
    if (to) p.style.height = Math.round(Math.min(tall, most)) + 'px';
    p.style.opacity = to ? 1 : 0;
    if (first) { void p.offsetHeight; p.style.transition = ''; }
  }
  // the chapters' names: each at its tick, moved left where the next one's needs the room, and left out where there is
  // still none (the chapter on show keeps its name)
  function names() {
    const tr = $('#track'), W = tr.clientWidth, cur = (CH.find(c => APP.t >= c.na && APP.t < c.nb) || CH[CH.length - 1]).key;
    if (!W || CH.length < 2) return;
    if (cur === N.k && N.at === W + LANG && N.els && N.els[0].isConnected) return;
    if (N.at !== W + LANG || !N.els || !N.els[0].isConnected) { N.els = [...tr.querySelectorAll('.name')]; N.w = N.els.map(e => e.offsetWidth * 1.06 + 2); }   // (the one on show is bold, a little wider)
    N.k = cur; N.at = W + LANG;
    const E = N.els, w = N.w, x = E.map(e => parseFloat(e.style.left) / 100 * W), at = x.map(v => v + 4), on = E.map(() => true), gap = 9;
    for (let i = E.length - 1, end = W; i >= 0; i--) { at[i] = Math.max(x[i] - w[i] * 0.72, Math.min(at[i], end - w[i])); end = at[i] - gap; }
    const now = E.findIndex(e => e.dataset.k === cur);
    for (let i = 0, end = -1e9; i < E.length; i++) { on[i] = i === now || (at[i] >= end - 1 && !(now > i && at[i] + w[i] + gap > at[now] + 1)); if (on[i]) end = at[i] + w[i] + gap; }
    E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i]).toFixed(1)}px)`; e.style.opacity = on[i] ? '' : 0; });
  }
  // a frame: the story's card and names (a headset's page is behind the headset: its names wait); in explore mode the
  // shell's own card is back
  C.fit = (t, xr) => {
    if (APP.mode !== 'story') { if (C.on) off(); return; }
    let i = 0; while (i < ST.items.length - 1 && ST.items[i].ch !== curCh) i++;
    card(ST.items[i], t); if (!xr) names();
  };
  // the look: rules and shades in #labels, which the shell empties when the story goes; both measured again once the
  // app's font is in
  C.look = () => {
    const el = document.createElement('div'), st = document.createElement('style'), c = `rgba(${o.back >> 16}, ${o.back >> 8 & 255}, ${o.back & 255}, `; st.textContent = `
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; overflow: clip; }   /* (clip: nothing can scroll it; hidden for an old browser) */
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story .credits { font-size: 12px; margin: 0; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#track .name { transform: none; transition: opacity 0.25s; }
` + (o.css || '');
    el.style.cssText = `position: absolute; inset: 0; background: linear-gradient(to top, ${c}${A[0]}), ${c}${A[1]}) 44px, ${c}${A[2]}) 92px, ${c}0) 150px), linear-gradient(to bottom, ${c}${A[3]}), ${c}${A[4]}) 40px, ${c}0) 90px)`;
    $('#labels').prepend(st, el); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { N.at = ''; C.n = -1; PAGE.wake = 1; });
  };
  return C;
}
//#part LOOK
// ---- what a frame does with the film story's light and lens (the film layer, tools/engine/SPEC.md): frameDraw and the film's load call these ----
// once, with the scene made: the light's backdrop in place of the stars; the story gone, the lens lets go of its targets and the model files of their memory
// (the shared dispose frees what hangs in the scene, so the backdrop's geometry says when). A set trip, the way's ruler, is drawn after the lens
const LOOK = { on: false, eye: new THREE.Vector3(), o: { t: 0, ar: false, linear: false, eye: null, at: null } };
function lookStage() {
  LOOK.on = true; if (GL.sets.trip) LENS.after = [GL.sets.trip.group]; LOOK.o.eye = LOOK.eye; LOOK.o.at = LENS.at;
  FX.stage(GL.scene).geometry.addEventListener('dispose', () => { LENS.dispose(); MODELS.dispose(); });
}
// a frame, the sets being up to date: the backdrop's colours from the sets on show, where the pool of light lies (behind the subject as you see it; in a headset as seen from the seat, so that it
// stays put when your head moves), the focus. A set may say what the lens is set to, focus(eye, at) moves at, and how far it is stopped down, stop, 0 to 1. lookMore(o, xr), where a story states
// one, changes what the light is told (FX.frame's o: back, how much further off than the view was made for we stand)
function lookFrame(t, xr) {
  if (!LOOK.on) lookStage();
  GL.stars.visible = false;
  if (xr) { LOOK.eye.copy(GL.rig.position); LENS.at.set(0, 0, 0); GL.world.localToWorld(LENS.at); } else { LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld); LENS.at.copy(_vt); for (const k in GL.sets) { const g = GL.sets[k]; if (g.focus && g.group.visible) g.focus(LOOK.eye, LENS.at); } }
  LENS.aperture = 0.25; if (!xr) for (const k in GL.sets) { const g = GL.sets[k]; if (g.stop && g.group.visible) LENS.aperture *= 1 + (g.stop - 1) * g.uA.value; }
  const o = LOOK.o; o.t = t; o.back = xr ? 1 : narrowK() * Math.max(1, GL.fit || 1); o.ar = !!xr && !XR.clear; o.hs = !!xr; o.linear = !xr && LENS.step > 0;   // (hs, in full VR too: a headset draws the coarser of two shapes)
  if (typeof lookMore === 'function') lookMore(o, xr);
  FX.mix(GL.sets); FX.frame(o);
}
