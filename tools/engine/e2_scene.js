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
//#part DRAW
// ================================================================ BUDGET ==
// What a story or the studio may draw (docs/details-to-agree-2026-12-06.md, "DRAW"; tools/nets/SPEC.md, "The limits"):
// points, pictures and links drawn, links of a selection, and draws an eye. Advice only: nothing refuses a count. NETD
// reads it (a call overrides any field: NETD.make(P, { budget: { links: 30000 } })), and its over() names what is past
// it; bench.mjs budget --against shows the same on the headset. Links: the owner's starting limits of 6 December 2026
// (20,000 drawn by default, 60,000 at most); the rest the plan's (docs/details-to-agree-2026-12-06.md, 2 to 4): guesses
// until the bench measures them, and a story that uses the parts may set its own. Draws: 20, a draw a picture page (15 for
// 30,000 nodes at 64 px, NETK.pageFor), the nodes without a picture, the links, a selection's links, its lit neighbours
// and the hover mark (drawlab on a Quest 3 held 100 meshes of a draw each, 108 draws an eye; about 50 us of script a draw,
// both eyes: tools/packages/DRAWING.md).
const DRAW = { points: 100000, pictures: 100000, links: 20000, linksMax: 60000, sel: 4000, draws: 20 };
//#part NETD
// ========================================================= NETWORK LOOK ==
// A network pack (NETK.load) drawn (tools/nets/SPEC.md, "NETD"): its nodes as pictures (opaque squares written to depth,
// no discard, as large as the chip's points go, their thumbnails on KTX2 picture pages transcoded in a worker of its own
// for the chip: ETC2, else ASTC, else BC1 on a laptop; a chip with none of them draws discs), as discs or as glow; its links
// additive, strongest first, in one draw range kept within DRAW; a selection lit (the nodes, their neighbours and at most
// DRAW.sel of their links in a second draw); a hover mark. In all at most 18 draws an eye for 100,000 nodes on 13 pages, 20
// for 30,000 on 15.
// Nothing is thinned out, faded or hidden as a head comes near (the owner: "i want to see the networks up close"): only
// texture detail drops, apart from what points cannot do: a node stops growing at the chip's largest point (so very close
// it draws smaller than its size), and one whose middle leaves the view goes at once. Reads story globals only with typeof
// (GL, DRAW), so the studio can take it too; needs NETK and DRAW.
// NETD.make(P, o) -> net; o: { renderer (GL.renderer), size (the layout's longest side, 1), node ([least, most] diameter
//   after the fit, [0.006, 0.02]), color (for nodes without one), look ('pictures' | 'discs' | 'glow'), pages (each page's address,
//   ArrayBuffer or a function i -> either), basis (the transcoder's folder, 'basis/'), layout (0), linkA (0.08), links
//   (DRAW.links), budget (fields over DRAW), order (renderOrder of the first page) }
// net: { group (add it to the scene; NETD fits the layout inside it), update(now, camera) each frame, layout(l, now, secs),
//   links(k), select(nodes), pick(origin, dir, r), hover(origin, dir, now, r), hoverAt(i), stats(), over(), mode(), ready (the pages
//   read, from the first update on), dispose() }. P comes from NETK.load; a pack fetched from elsewhere is loaded with
//   { verify: true }.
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
  // in pixels through the model-view's own scale, so a scaled scene or world draws it right; at least 1 px, at most the chip's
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
  vec4 mv = netMv(); gl_Position = projectionMatrix * mv;
  float px = netPx(mv); gl_PointSize = px;
  vCell = vec2(mod(aPic, uGrid.x), floor(aPic / uGrid.x));
  float lod = log2(uCellPx / px);
  vBias = min(0.0, uLodMax - lod);
  vIn = 0.5 * exp2(clamp(ceil(lod), 0.0, uLodMax)) / uCellPx;
}`;
  const PIC_F = `uniform sampler2D uMap; uniform vec2 uGrid; varying vec2 vCell; varying float vBias, vIn;
void main() { vec2 pc = clamp(gl_PointCoord, vec2(vIn), vec2(1.0 - vIn)); gl_FragColor = vec4(texture2D(uMap, (vCell + pc) / uGrid, vBias).rgb, 1.0); }`;
  const DOT_V = HEAD + `void main() { vec4 mv = netMv(); gl_Position = projectionMatrix * mv; gl_PointSize = netPx(mv); }`;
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
    const lineM = mat(LINE_V, LINE_F, { uK: { value: 1 }, uA: lineA }, add), selM = mat(LINE_V, LINE_F, { uK: { value: 1 }, uA: { value: 0.6 } }, add);
    const glowM = mat(DOT_V, GLOW_F, { uK: { value: 2.4 }, uA: { value: 0.75 } }, add), markM = mat(DOT_V, GLOW_F, { uK: { value: 3.6 }, uA: { value: 1 } }, add);
    const group = new T.Group(), inner = new T.Group();
    group.name = o.name || 'net'; group.add(inner);
    const obj = (g, m, ro) => { const x = new T.Points(g, m); x.frustumCulled = false; x.renderOrder = ro || 0; inner.add(x); return x; };
    const base = o.order | 0;
    for (const pg of pages) { pg.obj = obj(geo(pg.start, pg.count), disc, base + pg.p); pg.mat = null; }
    const glowAll = o.look === 'glow' ? mat(DOT_V, GLOW_F, { uK: { value: 1.6 }, uA: { value: o.glowA === undefined ? 0.8 : o.glowA } }, add) : null;
    const restObj = rest.count ? obj(geo(rest.start, rest.count), glowAll || disc, base + pages.length) : null;
    // the links, strongest first: the first linksMax of the pack's (already strongest first), drawn in one range
    const LM = Math.min(P.m, B.linksMax), li = new Uint32Array(2 * LM);
    for (let e = 0; e < LM; e++) { li[2 * e] = at[P.e[2 * e]]; li[2 * e + 1] = at[P.e[2 * e + 1]]; }
    const linkG = geo(0, 0, li), linkO = new T.LineSegments(linkG, lineM);
    linkO.frustumCulled = false; inner.add(linkO);
    let drawn = 0;
    const links = kk => { drawn = Math.max(0, Math.min(LM, kk === undefined ? B.links : kk | 0)); linkG.setDrawRange(0, 2 * drawn); linkO.visible = drawn > 0; return drawn; };
    links(o.links);
    // the selection: its links (at most B.sel) in a second draw, its nodes' neighbours glowing (one draw), the selected
    // nodes and the hover mark glowing brighter (a few points of their own, placed each frame)
    const SL = Math.max(0, B.sel | 0), si = new Uint32Array(2 * SL), ni = new Uint32Array(Math.max(1, SL));
    const selG = geo(0, 0, si), selO = new T.LineSegments(selG, selM); selO.frustumCulled = false; selO.visible = false; inner.add(selO);
    const nbG = new T.BufferGeometry(); nbG.setAttribute('position', aPos); nbG.setAttribute('aTo', aTo); nbG.setAttribute('aCol', aCol); nbG.setAttribute('aSize', aSize); nbG.setIndex(new T.BufferAttribute(ni, 1)); nbG.setDrawRange(0, 0);
    const nbO = obj(nbG, glowM, 0); nbO.visible = false;
    const MK = 16, mp = new Float32Array(3 * MK), mc = new Uint8Array(4 * MK), ms = new Float32Array(MK), mk = new T.BufferGeometry();
    mk.setAttribute('position', new T.BufferAttribute(mp, 3)); mk.setAttribute('aTo', mk.attributes.position); mk.setAttribute('aCol', new T.BufferAttribute(mc, 4, true)); mk.setAttribute('aSize', new T.BufferAttribute(ms, 1));
    const mkO = obj(mk, markM, 0); mkO.visible = false;
    let sel = [], hov = -1, hovT = -1, glide = null, dead = false;
    // the pick grid of each layout: built here and when a layout is chosen, never in a frame of pointing
    const grids = [], gridOf = l => grids[l] || (grids[l] = NETK.grid(P.layout(l), n));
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
    const mark1 = (i, j, x) => { const s = at[i]; for (let a = 0; a < 3; a++) mp[3 * j + a] = posA[3 * s + a] + (toA[3 * s + a] - posA[3 * s + a]) * x; for (let a = 0; a < 4; a++) mc[4 * j + a] = colA[4 * s + a]; ms[j] = sizeA[s]; };
    const marks = () => {
      const x = U.uMix.value;
      let j = 0;
      for (let q = 0; q < sel.length && j < MK - 1; q++) mark1(sel[q], j++, x);
      if (hov >= 0) mark1(hov, j++, x);
      mk.attributes.position.needsUpdate = true; mk.attributes.aCol.needsUpdate = true; mk.attributes.aSize.needsUpdate = true;
      mk.setDrawRange(0, j); mkO.visible = j > 0;
    };
    function select(list) {
      sel = Array.from(list || []).filter(i => i >= 0 && i < n);
      const E = sel.length ? NETK.selLinks(P, sel, SL) : new Uint32Array(0), lit = new Set(), mine = new Set(sel);
      for (let e = 0; e < E.length; e++) {
        const a = P.e[2 * E[e]], b = P.e[2 * E[e] + 1];
        si[2 * e] = at[a]; si[2 * e + 1] = at[b];
        if (!mine.has(a)) lit.add(a); if (!mine.has(b)) lit.add(b);
      }
      let j = 0; for (const i of lit) { if (j >= ni.length) break; ni[j++] = at[i]; }
      selG.index.needsUpdate = true; selG.setDrawRange(0, 2 * E.length); selO.visible = E.length > 0;
      nbG.index.needsUpdate = true; nbG.setDrawRange(0, j); nbO.visible = j > 0;
      marks();
      return { nodes: sel.length + j, links: E.length };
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
      return gridOf(cur).ray(V1.x, V1.y, V1.z, V2.x, V2.y, V2.z, rr === undefined ? nodeD[1] * 0.75 / U.uFit.value : rr * k2).i;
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
    function hoverAt(i) { const h = !glide && !dead && Number.isInteger(i) && i >= 0 && i < n ? i : -1; if (h !== hov) { hov = h; marks(); } return hov; }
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
      if (!(glide.secs > 0)) step(glide.t0 + 1);
    }
    function step(now) {
      const g = glide, x = Math.min(1, Math.max(0, (now - g.t0) / g.secs)), e = x * x * (3 - 2 * x);
      U.uMix.value = e; place(g.from, g.to, e);
      if (x >= 1) { posA.set(toA); aPos.needsUpdate = true; U.uMix.value = 0; glide = null; place(g.to, g.to, 0); }
      if (sel.length || hov >= 0 || mkO.visible) marks();
    }
    // the pages: fetched one at a time, nearest first, transcoded in the worker, each handed to the chip in its own frame
    const rd = tgt && typeof Worker === 'function' && typeof WebAssembly === 'object' ? reader(o.basis || 'basis/') : null;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    let camL = null, queue = [];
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
      if (camera && pages.length) {
        inner.updateWorldMatrix(true, false);
        const e = camera.matrixWorld.elements;
        camL = (camL || new T.Vector3()).set(e[12], e[13], e[14]).applyMatrix4(M4.copy(inner.matrixWorld).invert());
        for (let p = 0; p < pages.length; p++) { const c = pages[p].c; dist[p] = (c[0] - camL.x) ** 2 + (c[1] - camL.y) ** 2 + (c[2] - camL.z) ** 2; rank[p] = p; }
        for (let a = 1; a < pages.length; a++) { const v = rank[a]; let b = a - 1; while (b >= 0 && dist[rank[b]] > dist[v]) { rank[b + 1] = rank[b]; b--; } rank[b + 1] = v; }
        for (let p = 0; p < pages.length; p++) pages[rank[p]].obj.renderOrder = base + p;
      }
      if (kick) { const k = kick; kick = null; k(); }
    }
    const draws = () => pages.length + (restObj ? 1 : 0) + (linkO.visible ? 1 : 0) + (selO.visible ? 1 : 0) + (nbO.visible ? 1 : 0) + (mkO.visible ? 1 : 0);
    // (pictures unless the chip takes no picture format or every page failed: then every node is a disc)
    const mode = () => (tgt && !(pages.length && failed === pages.length) ? 'pictures' : glowAll ? 'glow' : 'discs');
    const stats = () => ({ nodes: n, pictures: mode() === 'pictures' ? n - rest.count : 0, pages: pages.length, loaded, failed, why, held, links: drawn, sel: selG.drawRange.count / 2, lit: nbG.drawRange.count, draws: draws(), mode: mode(), maxPt: cap.maxPt });
    const over = () => { const s = stats(), out = []; if (s.nodes > B.points) out.push(`points ${s.nodes} > ${B.points}`); if (s.pictures > B.pictures) out.push(`pictures ${s.pictures} > ${B.pictures}`); if (s.links > B.links) out.push(`links ${s.links} > ${B.links}`); if (s.draws > B.draws) out.push(`draws ${s.draws} > ${B.draws}`); return out; };
    function dispose() {
      dead = true;
      if (ctl) ctl.abort();
      if (rd) rd.close();
      if (kick) { const k = kick; kick = null; k(); }   // (a reading never started ends at once)
      held = 0;
      inner.traverse(x => { if (x.geometry) x.geometry.dispose(); });
      for (const m of [disc, lineM, selM, glowM, markM, glowAll]) if (m) m.dispose();
      for (const pg of pages) { if (pg.tex) pg.tex.dispose(); if (pg.mat) pg.mat.dispose(); }
      queue = [];
      if (group.parent) group.parent.remove(group);
    }
    return { group, inner, P, update, layout, links, select, pick, hover, hoverAt, stats, over, ready, dispose, mode, at: i => at[i], layoutNow: () => cur, gliding: () => !!glide };
  }
  return { make, caps, target, NONE };
})();
