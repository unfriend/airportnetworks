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
  // lit sets share one sky light and a light from over your shoulder
  scene.add(new THREE.HemisphereLight(0xdde8ff, 0x1a2233, 0.85));
  GL.sun = new THREE.DirectionalLight(0xffffff, 0.85);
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
const PRIME = { q: [], sc: null, cam: null, off: false };
//#part primeCheck
function primeCheck(s) {
  if (PRIME.off || s.primed || (s.idle && s.buildPend !== false) || !GL.renderer) return;
  s.primed = true;
  const seen = new Set(), tex = t => { if (t && t.isTexture && !seen.has(t) && (t.isDataTexture || (t.image && t.image.width >= 256))) { seen.add(t); PRIME.q.push(t); } };
  s.group.traverse(o => {
    if (!o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { tex(m.map); for (const k in m.uniforms || {}) tex(m.uniforms[k].value); }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (a lit built-in would link a program for this scene's lack of lights)
    const p = o.geometry.attributes.position;
    if (o.isInstancedMesh || (p && p.count > 3000)) PRIME.q.push(o);
  });
}
//#part primeStep
function primeStep(dt) {
  const r = GL.renderer;
  if (PRIME.off || !PRIME.q.length || !r || dt > 0.02) return;   // (only while frames come at 50 a second or better)
  const o = PRIME.q.shift();
  try {
    if (o.isTexture) { r.initTexture(o); return; }
    const par = o.parent;
    if (!par || [].concat(o.material).some(m => !(r.properties.get(m).currentProgram))) return;   // (no program yet: drawing it would link one here)
    const rt = r.primeRT || (r.primeRT = new THREE.WebGLRenderTarget(1, 1)), sc = PRIME.sc || (PRIME.sc = new THREE.Scene());
    let cam = PRIME.cam;
    if (!cam) { cam = PRIME.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 10); cam.position.set(0, 1e5, 0); cam.lookAt(0, 2e5, 0); cam.updateMatrixWorld(); }   // (looking away from everything: all clipped, nothing shaded)
    const vis = o.visible, cull = o.frustumCulled, mw = o.matrixWorld.clone(), was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
    rt.texture.encoding = r.outputEncoding;   // (the same program as the real frame's)
    sc.add(o); o.visible = true; o.frustumCulled = false; r.xr.enabled = false; r.autoClear = false;
    try { r.setRenderTarget(rt); r.render(sc, cam); } finally {
      r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar;
      sc.remove(o); par.add(o); o.visible = vis; o.frustumCulled = cull; o.matrixWorld.copy(mw);
    }
  } catch (e) { PRIME.off = true; PRIME.q.length = 0; console.warn('prime: stopped', e); }
}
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
  for (const k of SET_ORDER) {
    const s = GL.sets[k], a = S[k + '_a'] || 0;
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
  for (const k of SET_ORDER) {
    const s = GL.sets[k], a = S[k + '_a'] || 0;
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
  for (const k of SET_ORDER) {
    const s = GL.sets[k], a = S[k + '_a'] || 0;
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
      // (the first upload is of the whole buffer, whatever range was asked before it: the range starts afresh after it)
      ib.onUpload(() => { ib.updateRange.count = -1; }); ca.onUpload(() => { ca.updateRange.count = -1; });
      obj.frustumCulled = false; obj.renderOrder = o.order | 0; obj.name = group.name + ':' + w; obj.visible = false;
      const W = ways[w] = { w, obj, geo, ib, ca, mat, imp, tris: obj.userData.tris || 0 };
      // (the points' scale before each draw, from the renderer's size: never the camera's pose)
      if (imp) obj.onBeforeRender = rr => { mat.uniforms.uHalf.value = halfH(rr); mat.uniforms.uMaxPt.value = maxPt(rr); };
      group.add(obj);
      return W;
    }
    // (a range changed, told to a way's buffer at once: three.js hands a buffer over as it walks the scene, before any
    // object's onBeforeRender, and sets the range's count back to -1 once it has; two ranges before then are joined)
    const mark = (buf, a, b) => {
      const u = buf.updateRange;
      if (u.count < 0) { u.offset = 4 * a; u.count = 4 * (b - a); }
      else { const e = Math.max(u.offset + u.count, 4 * b); u.offset = Math.min(u.offset, 4 * a); u.count = e - u.offset; }
      buf.needsUpdate = true;
    };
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
// threshold rises (by 15 % a sweep) until the molecules in it fit, falling back (by 10 % a sweep) once there is room, so
// the nearest stay.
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
    // (used: a level's slots taken, fading too; tris: the triangles of every slot taken, both levels)
    const LOD = [null, 2, 0], CAP = [0, B.molMid, B.molNear], used = [0, 0, 0];
    let tris = 0;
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
        for (const u of [mesh.instanceMatrix, aV]) if (u) u.onUpload(() => { u.updateRange.count = -1; });   // (as BALLD's)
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
        S.used++; used[L]++; tris += S.tris;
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
      S.used--; used[L]--; tris -= S.tris;
      slotOf[L][i] = -1;
    }
    // (the slots changed this frame told to their buffers, joined to a range not yet handed over: see BALLD's mark; these
    // buffers are small, a slot a level's budget: a joined range costs little)
    const tell = (buf, w, a, b) => {
      const u = buf.updateRange;
      if (u.count < 0) { u.offset = w * a; u.count = w * (b - a); }
      else { const e = Math.max(u.offset + u.count, w * b); u.offset = Math.min(u.offset, w * a); u.count = e - u.offset; }
      buf.needsUpdate = true;
    };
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
      used.fill(0); tris = 0;
      slotOf[1].fill(-1); slotOf[2].fill(-1); at.fill(-1); flip.fill(0); fq.fill(0);
      nf = 0; nq = 0; kN = 1; kM = 1; inLvl.fill(0);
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
        let kept = 0, cut = -1;
        for (let q = 0; q < m; q++) {
          const i = w2[q], S = meshes[lv][kind[i]];
          if (!S) { L[i] = lv - 1; continue; }
          if (kept < keep && per[kind[i]] > 0 && tsum + S.tris <= B.molTris) { per[kind[i]]--; kept++; tsum += S.tris; } else { L[i] = lv - 1; if (cut < 0) cut = p[i]; }
        }
        // (a threshold of 0 or none (a forced level, or a px of 0 or Infinity) is left as it is)
        const t = PX[lv === 2 ? 0 : 1];
        if (cut >= 0 && FORCED < 0 && t > 0 && isFinite(t)) { const kk = cut / t * 1.001; if (lv === 2) kN = Math.max(1, kk); else kM = Math.max(1, kk); }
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
        // (a level up only with room, and its triangles within molTris: a slot it holds still (a fade turned back) counted already)
        if (w > lvl[i]) {
          while (w > lvl[i] && (!room(w, i) || (slotOf[w][i] < 0 && tris + trisAt(w, i) - trisAt(lvl[i], i) > B.molTris))) w--;
          if (w <= lvl[i]) continue;
        }
        if (!go(i, w, now) && w > 0 && w < lvl[i]) go(i, 0, now);   // (no room a level down: to the far balls)
      }
      swept += m;
      sendFar();
      fadeSurfaces(now);
      // once a sweep: a full level's threshold rises, one with room falls back toward its own
      if (swept >= cnt) {
        swept = 0;
        if (used[2] >= CAP[2]) kN *= 1.15; else if (used[2] < 0.8 * CAP[2] && kN > 1) kN = Math.max(1, kN / 1.1);
        const fullM = used[1] >= CAP[1] || tris >= 0.98 * B.molTris;
        if (fullM) kM *= 1.15; else if (used[1] < 0.8 * CAP[1] && tris < 0.8 * B.molTris && kM > 1) kM = Math.max(1, kM / 1.1);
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
  #include <encodings_fragment>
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
    for (const k in A) { const a = A[k]; a.setUsage(THREE.DynamicDrawUsage); a.onUpload(() => { a.updateRange.count = -1; }); }
    const mark = (a, w, i0, i1) => {
      const u = a.updateRange;
      if (u.count < 0) { u.offset = w * i0; u.count = w * (i1 - i0); }
      else { const e = Math.max(u.offset + u.count, w * i1); u.offset = Math.min(u.offset, w * i0); u.count = e - u.offset; }
      a.needsUpdate = true;
    };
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
      const g = new THREE.BufferGeometry();
      for (const k in A) g.setAttribute(k, A[k]);
      const idx = new THREE.BufferAttribute(4 * n > 65535 ? new Uint32Array(6 * n) : new Uint16Array(6 * n), 1);
      idx.setUsage(THREE.DynamicDrawUsage); idx.onUpload(() => { idx.updateRange.count = -1; });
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
      tex.generateMipmaps = false;   // (copyTextureToTexture would make the page's levels again for every picture)
      SRC.image = pic;
      R.copyTextureToTexture(V2.set(at.x, at.y), SRC, tex);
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
// names, the nodes near the eye named at once.
const DRAW = { points: 100000, pictures: 100000, links: 20000, linksMax: 60000, sel: 4000, draws: 23, sharp: 32, sharpPx: 256, names: 24 };
//#part NETD
// ========================================================= NETWORK LOOK ==
// A network pack (NETK.load) drawn (tools/nets/SPEC.md, "NETD"): its nodes as pictures (opaque squares written to depth,
// no discard, as large as the chip's points go, their thumbnails on KTX2 picture pages transcoded in a worker of its own
// for the chip: ETC2, else ASTC, else BC1 on a laptop; a chip with none of them draws discs), as discs or as glow; its links
// additive, the strongest of each kind switched on sharing one draw range kept within DRAW; a selection lit (the nodes,
// their neighbours, and at most DRAW.sel of their links as ribbons, flat bands facing the eye in each link kind's colour);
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
//   sharp ({ get: i -> a Promise of node i's picture (a Blob) or null, n (DRAW.sharp), px (DRAW.sharpPx), min (48: drawn
//   pixels from which a near node asks for it), retry (10,000: ms after which one that could not be read is asked again) }), names (i -> node i's name: the near names), labels ({ h, near } in the
//   group's units: a label's height and the distance past which it grows, [0.012, 0.35]) }
// net: { group (add it to the scene; NETD fits the layout inside it), update(now, camera) each frame, layout(l, now, secs),
//   links(k), filter({ on, sel, hide }), select(nodes), pick(origin, dir, r), hover(origin, dir, now, r), hoverAt(i),
//   sharp(on), names(on), axes(list), axesOn(on), labelSize(h, near), hidden(i), kinds(), stats(), brief() (a few counts for a signature read each
//   frame: { loaded, failed, pages, mode, hidden, links, sharpFailed }, one object kept), over(), mode(), ready (the pages
//   read, from the first update on), dispose() }. P comes from NETK.load; a pack fetched from elsewhere is loaded with { verify: true }.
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
  const PIC_F = `uniform sampler2D uMap; uniform vec2 uGrid; varying vec2 vCell; varying float vBias, vIn;
void main() { vec2 pc = clamp(gl_PointCoord, vec2(vIn), vec2(1.0 - vIn)); gl_FragColor = vec4(texture2D(uMap, (vCell + pc) / uGrid, vBias).rgb, 1.0); }`;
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
  // and at least uPx pixels, in its link kind's colour; its ends glide with the nodes (aA to aAt, aB to aBt by uMix).
  // position: x 0 or 1 (which end), y -1 or 1 (which side); one instance a link
  const RIB_V = `
attribute vec3 aA, aAt, aB, aBt, aKc;
uniform float uMix, uHalfH, uW, uPx; varying vec3 vC;
void main() {
  vec4 a = modelViewMatrix * vec4(mix(aA, aAt, uMix), 1.0), b = modelViewMatrix * vec4(mix(aB, aBt, uMix), 1.0);
  vec4 p = position.x < 0.5 ? a : b;
  vec3 s = cross(b.xyz - a.xyz, p.xyz); float l = length(s);
  s = l > 1e-12 ? s / l : vec3(0.0, 1.0, 0.0);
  float w = max(uW, uPx * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  p.xyz += s * (position.y * 0.5 * w);
  vC = aKc; gl_Position = projectionMatrix * p;
}`;
  const RIB_F = `uniform float uA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, uA); }`;
  // the link kinds' colours where the caller gives none (a kind its own, in the kinds' order)
  const KIND_COLS = ['#46d9ff', '#ffd166', '#ff6b8b', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
  const DISC_F = `varying vec3 vC; void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vC * (1.0 - 0.9 * d), 1.0); }`;
  const GLOW_F = `uniform float uA; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vC, vec3(1.0), 0.45), pow(max(0.0, 1.0 - d), 1.5) * uA); }`;
  const LINE_V = HEAD + `void main() { gl_Position = projectionMatrix * netMv(); }`;
  const LINE_F = `uniform float uA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, uA); }`;

  function make(P, o) {
    o = o || {};
    const T = THREE, n = P.n, r = o.renderer || (typeof GL !== 'undefined' && GL.renderer) || null;
    const B = Object.assign({}, typeof DRAW === 'object' ? DRAW : {}, o.budget || {});
    const cap = r ? caps(r) : { maxPt: 64 }, pics = P.pic && P.head.pics && P.head.pics.pages ? P.head.pics : null;
    const tgt = (o.look || 'pictures') === 'pictures' && pics && o.pages ? target(cap) : null;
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
    const col = o.color ? new T.Color(o.color) : new T.Color(0.55, 0.72, 1.0), nodeD = o.node || [0.006, 0.02];
    const U = { uMix: { value: 0 }, uHalfH: { value: 400 }, uFit: { value: 1 }, uMaxPt: { value: cap.maxPt }, uNode: { value: new T.Vector2(nodeD[0], nodeD[1]) }, uCol: { value: col } };
    const mat = (vs, fs, more, look) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, U, more), vertexShader: vs, fragmentShader: fs }, look || {}));
    const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
    const disc = mat(DOT_V, DISC_F, { uK: { value: 1 } });
    const lineA = { value: o.linkA === undefined ? 0.08 : o.linkA };
    const lineM = mat(LINE_V, LINE_F, { uK: { value: 1 }, uA: lineA }, add);
    const glowM = mat(DOT_V, GLOW_F, { uK: { value: 2.4 }, uA: { value: 0.75 } }, add), markM = mat(DOT_V, GLOW_F, { uK: { value: 3.6 }, uA: { value: 1 } }, add);
    const group = new T.Group(), inner = new T.Group();
    group.name = o.name || 'net'; group.add(inner);
    const obj = (g, m, ro) => { const x = new T.Points(g, m); x.frustumCulled = false; x.renderOrder = ro || 0; inner.add(x); return x; };
    const base = o.order | 0;
    for (const pg of pages) { pg.obj = obj(geo(pg.start, pg.count), disc, base + pg.p); pg.mat = null; }
    const glowAll = o.look === 'glow' ? mat(DOT_V, GLOW_F, { uK: { value: 1.6 }, uA: { value: o.glowA === undefined ? 0.8 : o.glowA } }, add) : null;
    const restObj = rest.count ? obj(geo(rest.start, rest.count), glowAll || disc, base + pages.length) : null;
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
    linkG.index.setUsage(T.DynamicDrawUsage); linkG.index.onUpload(() => { linkG.index.updateRange.count = -1; });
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
      const u = linkG.index.updateRange; u.offset = 0; u.count = Math.max(1, 2 * t); linkG.index.needsUpdate = true;
      linkG.setDrawRange(0, 2 * drawn); linkO.visible = drawn > 0;
      return drawn;
    }
    const links = kk => { want = Math.max(0, Math.min(LM, kk === undefined ? B.links : kk | 0)); return relink(); };
    links(o.links);
    // the selection: its links (at most B.sel, of the kinds its own switches keep) as ribbons in a draw of their own, its
    // nodes' neighbours glowing (one draw), the selected nodes and the hover mark glowing brighter (a few points of their
    // own, placed each frame)
    const SL = Math.max(0, B.sel | 0), ni = new Uint32Array(Math.max(1, SL)), selE = new Uint32Array(Math.max(1, SL));
    const ribG = new T.InstancedBufferGeometry(), RW = o.ribbon || [0.004, 1.5];
    ribG.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
    ribG.setIndex([0, 2, 1, 1, 2, 3]);
    const rib = {};
    for (const [k, a] of [['aA', 3], ['aAt', 3], ['aB', 3], ['aBt', 3]]) ribG.setAttribute(k, rib[k] = new T.InstancedBufferAttribute(new Float32Array(a * Math.max(1, SL)), a));
    ribG.setAttribute('aKc', rib.aKc = new T.InstancedBufferAttribute(new Uint8Array(3 * Math.max(1, SL)), 3, true));
    ribG.instanceCount = 0;
    const ribM = new T.ShaderMaterial({ uniforms: { uMix: U.uMix, uHalfH: U.uHalfH, uW: { value: RW[0] }, uPx: { value: RW[1] }, uA: { value: 0.9 } }, vertexShader: RIB_V, fragmentShader: RIB_F, transparent: true, depthWrite: false });
    const selO = new T.Mesh(ribG, ribM); selO.frustumCulled = false; selO.visible = false; selO.renderOrder = base + pages.length + 2; inner.add(selO);
    let selN = 0;
    // (the ribbons' ends where their nodes are now and where they glide to: at a selection, a new layout and a glide's end)
    const ribFill = () => {
      for (let q = 0; q < selN; q++) {
        const e = selE[q], a = at[P.e[2 * e]], b = at[P.e[2 * e + 1]], kq = kOf ? kOf[e] : 0;
        for (let c = 0; c < 3; c++) { rib.aA.array[3 * q + c] = posA[3 * a + c]; rib.aAt.array[3 * q + c] = toA[3 * a + c]; rib.aB.array[3 * q + c] = posA[3 * b + c]; rib.aBt.array[3 * q + c] = toA[3 * b + c]; rib.aKc.array[3 * q + c] = kCol[3 * kq + c]; }
      }
      for (const k in rib) rib[k].needsUpdate = true;
      ribG.instanceCount = selN; selO.visible = selN > 0;
    };
    const nbG = new T.BufferGeometry(); nbG.setAttribute('position', aPos); nbG.setAttribute('aTo', aTo); nbG.setAttribute('aCol', aCol); nbG.setAttribute('aSize', aSize); nbG.setIndex(new T.BufferAttribute(ni, 1)); nbG.setDrawRange(0, 0);
    const nbO = obj(nbG, glowM, 0); nbO.visible = false;
    const MK = 16, mp = new Float32Array(3 * MK), mc = new Uint8Array(4 * MK), ms = new Float32Array(MK), mk = new T.BufferGeometry();
    mk.setAttribute('position', new T.BufferAttribute(mp, 3)); mk.setAttribute('aTo', mk.attributes.position); mk.setAttribute('aCol', new T.BufferAttribute(mc, 4, true)); mk.setAttribute('aSize', new T.BufferAttribute(ms, 1));
    const mkO = obj(mk, markM, 0); mkO.visible = false;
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
    };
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
    // since keeps its own)
    let mine = new Set();
    const selOk = e => { const a = P.e[2 * e], b = P.e[2 * e + 1]; return !!selOn[kOf ? kOf[e] : 0] && (!hid[a] || mine.has(a)) && (!hid[b] || mine.has(b)); };
    function select(list) {
      sel = Array.from(list || []).filter(i => i >= 0 && i < n);
      mine = new Set(sel);
      const E = sel.length ? NETK.selLinks(P, sel, SL, null, selOk) : new Uint32Array(0), lit = new Set();
      for (let e = 0; e < E.length; e++) {
        const a = P.e[2 * E[e]], b = P.e[2 * E[e] + 1];
        selE[e] = E[e];
        if (!mine.has(a)) lit.add(a); if (!mine.has(b)) lit.add(b);
      }
      selN = E.length; ribFill();
      let j = 0; for (const i of lit) { if (j >= ni.length) break; ni[j++] = at[i]; }
      nbG.index.needsUpdate = true; nbG.setDrawRange(0, j); nbO.visible = j > 0;
      marks();
      return { nodes: sel.length + j, links: E.length };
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
      if (ch) { hidVer++; for (let j = 0; j < n; j++) sizeA[j] = hid[ord[j]] ? -1 : size0[j]; aSize.needsUpdate = true; if (hov >= 0 && hid[hov]) { hov = -1; } nearT = -1; }
      relink();
      select(sel);
      return drawn;
    }
    // the pick: a ray in world space -> the node whose ball it meets first, or -1; never while positions glide. r in world
    // units; by default three quarters of the largest node's diameter (o.node, in the group's own units): a ball in the
    // world, not the pixels drawn, so a far node drawn at 1 px is as small a target as it looks (pass r for a tolerance)
    const M4 = new T.Matrix4(), V1 = new T.Vector3(), V2 = new T.Vector3();
    function pick(origin, dir, rr) {
      if (glide || dead) return -1;
      inner.updateWorldMatrix(true, false);
      M4.copy(inner.matrixWorld).invert();
      V1.copy(origin).applyMatrix4(M4); V2.copy(origin).add(dir).applyMatrix4(M4).sub(V1);
      const k2 = V2.length() / (dir.length() || 1); V2.normalize();
      return gridOf(cur).ray(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, rr === undefined ? nodeD[1] * 0.75 / U.uFit.value : rr * k2, hidAny ? hid : null).i;   // (a hidden node is never picked)
    }
    function hover(origin, dir, now, rr) {
      if (glide) { if (hov >= 0) { hov = -1; marks(); } return -1; }
      if (hovT >= 0 && now - hovT < 0.1) return hov;
      hovT = now;
      const h = origin ? pick(origin, dir, rr) : -1;
      if (h !== hov) { hov = h; marks(); }
      return hov;
    }
    // (the hover mark on node i, or none (-1), from the caller's own pick: the studio's page pointer and two hands, each
    // picked at its own pace, mark one node; none while positions glide)
    function hoverAt(i) { const h = !glide && !dead && Number.isInteger(i) && i >= 0 && i < n && !hid[i] ? i : -1; if (h !== hov) { hov = h; marks(); } return hov; }
    // another layout: glide to it over secs (on the graphics chip: position to aTo by uMix), then the new positions kept.
    // Chosen while gliding: it glides on from where the nodes are. Its pick grid is built now (once a layout)
    function layout(l, now, secs) {
      l = Math.max(0, Math.min(P.layouts.length - 1, l | 0));
      let from = F;
      if (glide) {
        const x = U.uMix.value, g = glide;
        for (let j = 0; j < 3 * n; j++) posA[j] += (toA[j] - posA[j]) * x;
        aPos.needsUpdate = true;
        from = { s: g.from.s + (g.to.s - g.from.s) * x, c: [0, 1, 2].map(a => g.from.c[a] + (g.to.c[a] - g.from.c[a]) * x) };
      }
      put(toA, l); aTo.needsUpdate = true; U.uMix.value = 0;
      const G = fit(l);
      gridOf(l);
      glide = { from, to: G, l, t0: now || 0, secs: secs === undefined ? 1.5 : secs };
      F = G; cur = l; hov = -1;
      marks();   // (the hover mark gone at once: nothing hovers while it glides)
      if (selN) ribFill();   // (the ribbons glide with their ends)
      labelsOff();   // (no name or label while it glides: placed again at its end)
      if (!(glide.secs > 0)) step(glide.t0 + 1);
    }
    function step(now) {
      const g = glide, x = Math.min(1, Math.max(0, (now - g.t0) / g.secs)), e = x * x * (3 - 2 * x);
      U.uMix.value = e; place(g.from, g.to, e);
      if (x >= 1) { posA.set(toA); aPos.needsUpdate = true; U.uMix.value = 0; glide = null; place(g.to, g.to, 0); if (selN) ribFill(); nearT = -1; axesAt = -2; }
      if (sel.length || hov >= 0 || mkO.visible) marks();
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
      const k = CK, D1 = nodeD[1] / U.uFit.value, K1 = U.uHalfH.value * p11, R = D1 * K1 / Math.max(1, minPx), TC = 1.3 / Math.max(0.1, p11);
      const got = gridOf(cur).nearest(cam.x, cam.y, cam.z, k, R, cand, cd2, hidAny ? hid : null);
      let m = 0;
      for (let q = 0; q < got; q++) {
        const i = cand[q], d = Math.sqrt(cd2[q]), s = at[i], D = (nodeD[0] + (nodeD[1] - nodeD[0]) * size0[s]) / U.uFit.value, px = Math.min(cap.maxPt, D * K1 / Math.max(d, 1e-6));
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
    aSh.setUsage(T.DynamicDrawUsage); aSh.onUpload(() => { aSh.updateRange.count = -1; });
    const shIdx = new Uint32Array(Math.max(1, SN)), shCell = new Int32Array(Math.max(1, SN)).fill(-1), shSt = new Map(), shWant = new Int32Array(Math.max(1, SN));
    let shTex = null, shM = null, shO = null, shW = 0, shAsk = 0, shUp = 0, shBytes = 0, shFail = 0, shMade = false, shTick = 0, shShown = 0;
    if (SN) {
      const g = geo(0, 0, shIdx); g.setAttribute('aSh', aSh);
      shM = mat(SH_V, PIC_F, { uK: { value: 1 }, uMap: { value: null }, uMinPx: { value: SMIN }, uCellPx: { value: SPX }, uLodMax: { value: SLV }, uGrid: { value: new T.Vector2(SC, SR) } });
      shO = obj(g, shM, base + pages.length + 1); shO.visible = false;
    }
    const shSend = (i, c) => { const s = at[i]; shA[s] = c; const u = aSh.updateRange; if (u.count < 0) { u.offset = s; u.count = 1; } else { const e = Math.max(u.offset + u.count, s + 1); u.offset = Math.min(u.offset, s); u.count = e - u.offset; } aSh.needsUpdate = true; };
    const shList = () => { let k = 0; for (let c = 0; c < SN; c++) { const i = shCell[c]; if (i >= 0 && (shSt.get(i) || {}).st === 'on') shIdx[k++] = at[i]; } shO.geometry.index.needsUpdate = true; shO.geometry.setDrawRange(0, k); shO.visible = k > 0 && nearOn; shShown = k; return k; };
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
          for (let L = 0; L < x.bmp.length; L++) { SRC1.image = x.bmp[L]; R.copyTextureToTexture(V2c.set(cx >> L, cy >> L), SRC1, shTex, L); }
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
    let LH = LO.h || 0.012, LNEAR = LO.near || 0.35;
    // (NMW: a name's place on the labels' page 1,008 px wide, two a row, so a name painted again for another node fits the
    // place it has (the meme set's names painted: half under 338 px, 99 in 100 under 871, the longest 1,027): places only
    // as wide as each name were let go and new ones taken as names changed, and the meme set's first walk near made a
    // second page (a 2,048 x 1,024 texture and its levels in a frame of its own, and a draw more from then on). A name painted
    // wider than NMW (the meme set's longest few) is scaled down to it (LABELD's mx), so no name outgrows its place: the 24
    // places take 12 of the page's 16 rows, the rest the caller's labels'. Each paint still sends only its own width, or the
    // last one's there where that was wider: LABELD)
    const AX = 128, NMW = 1008, LB = (NN || o.axes !== false) && typeof LABELD === 'object' ? LABELD.make({ n: NN + AX, h: LH, near: LNEAR, page: [2048, 1024], order: base + pages.length + 8, renderer: r, name: group.name + ' labels', budget: o.budget }) : null;
    if (LB) inner.add(LB.group);
    // (each name place's node and its label in LB; each named node's place; each of the caller's labels' label in LB: a
    // label's number is what LB.add gave it, in the order they were first wanted, names and the caller's mixed)
    const nmOf = new Int32Array(Math.max(1, NN)).fill(-1), nmK = new Int32Array(Math.max(1, NN)).fill(-1), nmAt = new Map(), axK = [];
    let nmUsed = 0, axList = [], axUsed = 0, axesAt = -2, axesOn = true;
    const lpos = (i, out) => { const s = at[i], D = (nodeD[0] + (nodeD[1] - nodeD[0]) * size0[s]) / U.uFit.value; out[0] = posA[3 * s]; out[1] = posA[3 * s + 1] + D * 0.6; out[2] = posA[3 * s + 2]; return out; };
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
    const centres = () => { for (const pg of pages) { pg.c.fill(0); for (let j = pg.start; j < pg.start + pg.count; j++) for (let a = 0; a < 3; a++) pg.c[a] += toA[3 * j + a]; for (let a = 0; a < 3; a++) pg.c[a] /= Math.max(1, pg.count); } };
    centres();
    const rank = new Int32Array(pages.length), dist = new Float64Array(pages.length), V0 = new T.Vector2();
    let lastL = cur;
    function update(now, camera) {
      if (dead) return;
      if (glide) step(now);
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
        pg.mat = mat(PIC_V, PIC_F, { uK: { value: 1 }, uMap: { value: tex }, uLodMax: { value: lodMax }, uCellPx: { value: pics.px }, uGrid: { value: new T.Vector2(pics.w / pics.px, pics.h / pics.px) } });
        pg.obj.material = pg.mat;
      }
      if (camera) {
        inner.updateWorldMatrix(true, false);
        const e = camera.matrixWorld.elements;
        camL = (camL || new T.Vector3()).set(e[12], e[13], e[14]).applyMatrix4(M4.copy(inner.matrixWorld).invert());
        fwdL.set(-e[8], -e[9], -e[10]).transformDirection(M4);   // (where the eye looks, in the layout's units: the near ones in front)
        if (pages.length) {
          for (let p = 0; p < pages.length; p++) { const c = pages[p].c; dist[p] = (c[0] - camL.x) ** 2 + (c[1] - camL.y) ** 2 + (c[2] - camL.z) ** 2; rank[p] = p; }
          for (let a = 1; a < pages.length; a++) { const v = rank[a]; let b = a - 1; while (b >= 0 && dist[rank[b]] > dist[v]) { rank[b + 1] = rank[b]; b--; } rank[b + 1] = v; }
          for (let p = 0; p < pages.length; p++) pages[rank[p]].obj.renderOrder = base + p;
        }
        // (near the eye: the sharp pictures and the names, from a query every NEAR_S s; none while it glides)
        if ((nearOn && SN && mode() === 'pictures') || (namesOn && NN)) {
          if (!glide && (nearT < 0 || now - nearT >= NEAR_S)) {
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
          if (!glide && axesAt !== cur && axList.length) axesShow();
          const s = U.uFit.value;
          LB.height(LH / s); if (LB.near) LB.near(LNEAR / s);
          if (LB.pending()) LB.prep(1.2);
          LB.sort(camera, LH / s);
        }
      }
      if (kick) { const k = kick; kick = null; k(); }
    }
    // (per device: the sharp pictures near the eye, the names near it; a caller's own labels on or off; their sizes)
    // (switched on once prep is done (a device's setting changed after load): the atlas made in the switch's frame, not in
    // the first frame a picture waits for it in a walk near; its program was compiled by prep whether on or off)
    function sharpOn(on) { nearOn = !!on && !!SN; if (shO) shO.visible = nearOn && shO.geometry.drawRange.count > 0; if (!nearOn) shW = 0; if (nearOn && prepQ && !prepQ.length && mode() === 'pictures') shMake(r); nearT = -1; return nearOn; }
    function namesOnOff(on) { namesOn = !!on && NN > 0; if (!namesOn && LB) { for (let k = 0; k < nmUsed; k++) { nmOf[k] = -1; LB.alpha(nmK[k], 0); } nmAt.clear(); } nearT = -1; return namesOn; }
    function axesOnOff(on) { axesOn = !!on; axesAt = -2; return axesOn; }
    function labelSize(h, nr) { if (h > 0) LH = h; if (nr > 0) LNEAR = nr; }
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
      }
      while (prepQ.length) { const k = prepQ[0](); if (k !== 2) prepQ.shift(); if (k) break; }
      return prepQ.length > 0;
    }
    const draws = () => pages.length + (restObj ? 1 : 0) + (linkO.visible ? 1 : 0) + (selO.visible ? 1 : 0) + (nbO.visible ? 1 : 0) + (mkO.visible ? 1 : 0) + (shO && shO.visible ? 1 : 0) + (LB ? LB.stats().draws : 0);
    // (pictures unless the chip takes no picture format or every page failed: then every node is a disc)
    const mode = () => (tgt && !(pages.length && failed === pages.length) ? 'pictures' : glowAll ? 'glow' : 'discs');
    const stats = () => {
      const hidden = hidN;
      let resident = 0, shown = 0; for (let k = 0; k < SN; k++) { const y = shCell[k] >= 0 ? shSt.get(shCell[k]) : null; if (y) { resident++; if (y.st === 'on') shown++; } }
      let named = 0, nmDrawn = 0; for (let k = 0; k < nmUsed; k++) { if (nmOf[k] >= 0) named++; if (LB.on(nmK[k])) nmDrawn++; }
      let axOn = 0, axDrawn = 0; if (axesAt === cur && axesOn) for (const a of axList) if (a.l === cur || a.l < 0) axOn++;
      for (let q = 0; q < axUsed && q < axList.length; q++) if (LB.on(axK[q])) axDrawn++;
      const kinds = []; for (let q = 0; q < K; q++) kinds.push({ on: kOn[q], sel: selOn[q], drawn: kGive[q] });
      return { nodes: n, pictures: mode() === 'pictures' ? n - rest.count : 0, pages: pages.length, loaded, failed, why, held, links: drawn, sel: selN, lit: nbG.drawRange.count, draws: draws(), mode: mode(), maxPt: cap.maxPt,
        hidden, kinds, near: nearCount, nearPx: Math.round(nearPx * 10) / 10, p11: nearP11, sharp: { on: nearOn, n: SN, px: SPX, want: shW, resident, shown, asking: shAsk, uploads: shUp, bytes: shBytes, failed: shFail, atlas: shMade ? SC * SPX * SR * SPX * 4 * 4 / 3 : 0 },
        names: { on: namesOn, n: NN, named, drawn: nmDrawn }, axes: { n: axList.length, shown: axOn, drawn: axDrawn }, labels: LB ? LB.stats() : null };
    };
    // (what a pane's signature reads each frame: a few fields, one object kept, nothing walked and nothing made; stats()
    // is for the tests, the bench and over())
    const BR = { loaded: 0, failed: 0, pages: pages.length, mode: '', hidden: 0, links: 0, sharpFailed: 0 };
    const brief = () => { BR.loaded = loaded; BR.failed = failed; BR.mode = mode(); BR.hidden = hidN; BR.links = drawn; BR.sharpFailed = shFail; return BR; };
    const over = () => { const s = stats(), out = []; if (s.nodes > B.points) out.push(`points ${s.nodes} > ${B.points}`); if (s.pictures > B.pictures) out.push(`pictures ${s.pictures} > ${B.pictures}`); if (s.links > B.links) out.push(`links ${s.links} > ${B.links}`); if (s.draws > B.draws) out.push(`draws ${s.draws} > ${B.draws}`); if (LB) out.push(...LB.over()); return out; };
    function dispose() {
      dead = true;
      if (ctl) ctl.abort();
      if (rd) rd.close();
      if (kick) { const k = kick; kick = null; k(); }   // (a reading never started ends at once)
      held = 0;
      inner.traverse(x => { if (x.geometry) x.geometry.dispose(); });
      for (const m of [disc, lineM, ribM, glowM, markM, glowAll, shM]) if (m) m.dispose();
      if (shTex) shTex.dispose();
      for (const [, x] of shSt) shClose(x.bmp);
      shSt.clear();
      if (LB) LB.dispose();
      for (const pg of pages) { if (pg.tex) pg.tex.dispose(); if (pg.mat) pg.mat.dispose(); }
      queue = [];
      if (group.parent) group.parent.remove(group);
    }
    return { group, inner, P, update, layout, links, filter, select, pick, hover, hoverAt, stats, brief, over, ready, prep, dispose, mode, at: i => at[i], layoutNow: () => cur, gliding: () => !!glide,
      sharp: sharpOn, names: namesOnOff, axes, axesOn: axesOnOff, labelSize, hidden: i => !!hid[i], kinds: () => (P.kinds ? P.kinds.slice() : null) };
  }
  return { make, caps, target, NONE };
})();
