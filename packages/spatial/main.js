// Spatial interactome, where proteins meet in a cell: the cell map story, a story package (tools/packages/SPEC.md). A
// curated, illustrative set of well-studied human proteins in the compartments of a model cell, where Human Protein Atlas
// and UniProt place them, and their documented interactions (sets/model.js); every number shown is computed from them as
// the page runs. Made by the app's authors; narrated by a synthetic voice (Kokoro, audio/narration.mp3).
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('spatial', function (HOST) {
'use strict';
const D2R = Math.PI / 180;
const $ = s => document.querySelector(s);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// =================================================================== KIT ==
// Shared helpers for the 3D sets (the tour's kit): makeKit(THREE) returns K.
function makeKit(THREE) {
  const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, x) => a + (b - a) * x;
  // 0..1 progress of x through [a, b], smoothed
  const prog = (x, a, b) => smooth((x - a) / (b - a));
  // seeded random numbers: const r = rng(7); r() -> [0, 1)
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // normally distributed numbers from a seeded rng
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  // small vector helpers on plain arrays
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]),
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  };
  // a random unit vector
  const unit = r => { const z = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  // '#ff8800' or [r, g, b] (0..1) -> [r, g, b]
  const rgb = c => (Array.isArray(c) ? c : (n => [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255])(parseInt(String(c).replace('#', ''), 16)));
  // colour ramp through stops [[t, [r,g,b]], ...]
  const ramp = (stops, t) => {
    if (t <= stops[0][0]) return stops[0][1].slice();
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return v3.lerp(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
    return stops[stops.length - 1][1].slice();
  };

  // Uniforms shared by every set material. The story engine keeps them current:
  // uPx = half the drawing-buffer height in pixels times the world scale (so point sizes are in local units),
  // uTime = the clock in seconds (story time while the story plays).
  const U = { uPx: { value: 400 }, uTime: { value: 0 } };
  const GLSL = `
uniform float uPx, uTime;
// point size in pixels for a point 'size' local units across (never vanishes)
float pointPx(float size, vec4 mv) { return clamp(size * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01), 1.5, 160.0); }
`;
  // every ShaderMaterial of a set gets the set's own fade uniform uA (0..1)
  // Glowing round points. Geometry attributes: position, aCol (vec3), aSize (float, local units), aA (float alpha)
  // opts: additive (default true), uniforms (extra), vertex (extra GLSL run at the end of main, may change
  // gl_PointSize, vC, vA, or gl_Position), head (extra declarations), hard (crisp discs instead of glow)
  function points(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: U.uPx, uTime: U.uTime }, opts.uniforms || {}),
      transparent: true, depthWrite: false, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: GLSL + `
attribute vec3 aCol; attribute float aSize, aA;
uniform float uA;
varying vec3 vC; varying float vA;
${opts.head || ''}
void main() {
  vec3 pos = position;
  vC = aCol; vA = aA * uA;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointPx(aSize, mv);
  ${opts.vertex || ''}
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `
varying vec3 vC; varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  ${opts.hard ? 'float a = smoothstep(0.5, 0.42, d); vec3 col = vC;'
    : 'float core = smoothstep(0.5, 0.18, d), glow = pow(1.0 - d * 2.0, 1.6); float a = max(core * 0.85, glow * 0.6); vec3 col = mix(vC, vec3(1.0), smoothstep(0.22, 0.0, d) * 0.35);'}
  gl_FragColor = vec4(col, vA * a);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // Lines (THREE.LineSegments). Attributes: position, aCol (vec3), aA (float alpha), aT (float 0..1, for reveals)
  // uniforms: uReveal (segments with aT > uReveal are hidden), plus opts.uniforms; opts.vertex as for points
  function lines(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uA: set.uA, uPx: U.uPx, uTime: U.uTime, uReveal: { value: 1 } }, opts.uniforms || {}),
      transparent: true, depthWrite: false, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: GLSL + `
attribute vec3 aCol; attribute float aA, aT;
uniform float uA, uReveal;
varying vec3 vC; varying float vA;
${opts.head || ''}
void main() {
  vec3 pos = position;
  vC = aCol; vA = aA * uA * step(aT, uReveal + 0.0001);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  ${opts.vertex || ''}
}`,
      fragmentShader: `
varying vec3 vC; varying float vA;
void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }`,
    });
    set.mats.push(m);
    return m;
  }
  // Lit surfaces: any built-in material (MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial ...).
  // The set's fade multiplies its opacity; base is the opacity at full fade-in.
  function fade(set, mat, base = 1) {
    // see-through is decided when the frame is drawn, from the opacity the material has then (sets may lower it again in
    // update()); non-normal blending (additive glows) always stays see-through. `transparent` is no program parameter in r128.
    Object.defineProperty(mat, 'transparent', { configurable: true, get: () => mat.opacity < 0.999 || mat.blending !== THREE.NormalBlending, set() {} });
    mat.userData.base = base;
    mat.opacity = base;
    set.fades.push(mat);
    return mat;
  }
  // A ShaderMaterial whose fragment alpha is uA times the named uniforms (and nothing per vertex or instance): it counts as
  // see-through only while that product is under 1, so solid models at full fade draw in the opaque pass, front to back.
  // `transparent` is not a program parameter in r128, so reading it live costs no recompile.
  function solid(mat, ...names) {
    const U = mat.uniforms;
    Object.defineProperty(mat, 'transparent', { configurable: true, get: () => { let a = U.uA.value; for (const n of names) a *= U[n].value; return a < 0.999; }, set() {} });
    return mat;
  }
  // a glassy bubble that glows at its rim (spheres, domes). opts: color, a0 (face-on alpha), a1 (rim alpha)
  function rim(set, opts = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: { uA: set.uA, uC: { value: new THREE.Color(...rgb(opts.color || [0.4, 0.8, 1.0])) }, uK: { value: 1 },
        uA0: { value: opts.a0 === undefined ? 0.06 : opts.a0 }, uA1: { value: opts.a1 === undefined ? 0.7 : opts.a1 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: opts.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN, vW;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vN = normalize((modelMatrix * vec4(n, 0.0)).xyz); vec4 w = modelMatrix * p; vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: `uniform float uA, uA0, uA1, uK; uniform vec3 uC; varying vec3 vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float r = pow(1.0 - abs(dot(n, v)), 2.5);
  gl_FragColor = vec4(uC * (0.6 + 0.6 * r), (uA0 + uA1 * r) * uA * uK);
}`,
    });
    set.mats.push(m);
    return m;
  }
  // A new set: call at the start of makeSetXxx(K). Returns { group, uA, mats, fades, setAlpha(a) }
  function newSet(key) {
    const set = { key, group: new THREE.Group(), uA: { value: 1 }, mats: [], fades: [] };
    set.group.name = key;
    set.setAlpha = a => {
      set.uA.value = a;
      for (const m of set.fades) {
        const o = m.userData.base * a;
        m.opacity = o;
        m.depthWrite = o > 0.97 && m.userData.base > 0.97 && m.blending === THREE.NormalBlending;
      }
      set.group.visible = a > 0.003;
    };
    return set;
  }
  // geometry for points: n points with position, aCol, aSize, aA (all zero; fill the arrays yourself)
  function pointsGeo(n) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    return g;
  }
  // geometry for n line segments (2n vertices): position, aCol, aA (1), aT (0)
  function linesGeo(n) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n * 2).fill(1), 1));
    g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
    return g;
  }
  // a smooth tube through points [[x,y,z], ...]
  function tube(pts, radius, tubular, radial, closed) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), !!closed);
    return new THREE.TubeGeometry(curve, tubular || pts.length * 4, radius, radial || 6, !!closed);
  }
  // merge geometries that share the same attributes (indexed or not) into one
  function merge(list) {
    const geos = list.map(g => (g.index ? g.toNonIndexed() : g));
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(geos[0].attributes)) {
      const size = geos[0].attributes[name].itemSize;
      const arr = new Float32Array(geos.reduce((s, g) => s + g.attributes[name].count * size, 0));
      let o = 0;
      for (const g of geos) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
      out.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    return out;
  }
  // give a geometry a constant vertex colour (for merged, vertexColors materials)
  function paint(geo, c) {
    const n = geo.attributes.position.count, a = new Float32Array(n * 3), col = rgb(c);
    for (let i = 0; i < n; i++) a.set(col, 3 * i);
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return geo;
  }
  // Sends a Float32 attribute's used part (n items) to the graphics card only where it changed since it last went (the
  // topo story's v136 `upload`, here for every set that rewrites buffers each frame): the 32-bit words of the range against
  // a copy of what last went, the stretch from the first change to the last as the update range; nothing when it is the
  // same. A range set before and not sent yet is kept (three.js sets its count back to -1 once it has gone).
  function upload(attr, n) {
    const k = attr.itemSize, len = n * k, a = attr.array, R = attr.updateRange;
    if (!len) return;
    const w = attr.words || (attr.words = new Uint32Array(a.buffer, a.byteOffset, a.length)), s = attr.sent || (attr.sent = new Uint32Array(a.length));
    let i = 0, j = len - 1;
    if (attr.sentN === len) {
      while (i < len && w[i] === s[i]) i++;
      if (i === len) return;
      while (w[j] === s[j]) j--;
    }
    let o = i - i % k, e = j - j % k + k;
    s.set(w.subarray(o, e), o); attr.sentN = len;
    if (R.count !== -1) { e = Math.max(e, R.offset + R.count); o = Math.min(o, R.offset); }
    R.offset = o; R.count = e - o; attr.needsUpdate = true;
  }
  // ms a set on show may build in one frame when it is not built yet (the engine's budget, buildMs: about 1 ms in a headset,
  // so never under 2 here: a set wanted now must not take a minute; on a page the whole `ms`, buildMs being only 2 to 8 ms there)
  const showMs = (dt, ms) => (typeof buildMs === 'function' && typeof GL !== 'undefined' && GL.renderer && GL.renderer.xr && GL.renderer.xr.isPresenting ? Math.min(ms, Math.max(2, buildMs(dt))) : ms);
  // free GPU memory of a set (the engine calls this on dispose)
  function dispose(set) {
    set.group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }
  return { THREE, smooth, clamp, lerp, prog, rng, gauss, v3, unit, rgb, ramp, U, GLSL, points, lines, fade, rim, solid, newSet,
    pointsGeo, linesGeo, tube, merge, paint, upload, showMs, dispose };
}
const K = makeKit(THREE);
const { smooth, clamp } = K;

// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'spatial';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The cell map's model cell: sets/model.js from its line '// Spatial interactome data' on, unchanged (src/build.mjs)
const SPATIAL_CELL = function (HOST) {
// Spatial interactome data: a curated, illustrative set of well-documented human
// proteins, where in the cell they work, and how they bind. Edit the lists below
// to change the cell, then run node packages/spatial/src/layout.mjs to store the new
// positions (until then the page works them out as it loads).

// Compartments: key, name, short name (used in sentences), colour
const PLACES = [
  ['ext', 'Outside the cell', 'outside the cell', [0.86, 0.90, 0.97]],
  ['pm', 'Plasma membrane', 'membrane', [0.30, 0.78, 1.00]],
  ['cyto', 'Cytoplasm', 'cytoplasm', [1.00, 0.82, 0.30]],
  ['cytosk', 'Cytoskeleton', 'cytoskeleton', [0.70, 0.76, 0.86]],
  ['nuc', 'Nucleus', 'nucleus', [0.64, 0.52, 1.00]],
  ['nucl', 'Nucleolus', 'nucleolus', [0.96, 0.62, 1.00]],
  ['ne', 'Nuclear envelope', 'nuclear envelope', [0.44, 0.60, 1.00]],
  ['er', 'Endoplasmic reticulum', 'ER', [0.26, 0.88, 0.56]],
  ['golgi', 'Golgi apparatus', 'Golgi', [1.00, 0.62, 0.22]],
  ['mito', 'Mitochondria', 'mitochondria', [1.00, 0.36, 0.33]],
  ['lyso', 'Lysosomes', 'lysosome', [1.00, 0.36, 0.76]],
  ['endo', 'Endosomes and vesicles', 'vesicles', [0.16, 0.86, 0.80]],
  ['perox', 'Peroxisomes', 'peroxisome', [0.76, 0.93, 0.26]],
];
// Places that touch, so proteins in them can bind across the boundary
// (a receptor and the protein waiting under the membrane, the two faces of a pore ...)
const CONTACTS = 'ext-pm pm-cyto pm-cytosk pm-endo cyto-cytosk cyto-ne cytosk-ne ne-nuc nuc-nucl cyto-er cyto-golgi ' +
  'cyto-mito cyto-lyso cyto-endo cyto-perox cytosk-endo er-mito er-golgi er-ne';

// Proteins: symbol | name | what it does | where it is found (first = its usual place).
// A place can carry a hint: in = inside the organelle, out = outer face, pore = in a nuclear pore,
// mt / actin = on microtubules / on actin filaments.
const PROTEINS = `
EGF|Epidermal growth factor|growth signal|ext
TNF|Tumour necrosis factor|inflammation signal|ext
INS|Insulin|hormone that lowers blood sugar|ext
TF|Transferrin|carries iron|ext endo:in
APOB|Apolipoprotein B|carries LDL cholesterol|ext
PCSK9|PCSK9|sends LDL receptors to be destroyed|ext endo:in
FN1|Fibronectin|matrix the cell grips|ext
EGFR|EGF receptor|growth-factor receptor|pm endo
ERBB2|HER2|growth-factor receptor|pm
INSR|Insulin receptor|senses insulin|pm
TNFRSF1A|TNF receptor 1|senses TNF|pm
CDH1|E-cadherin|glues cells together|pm
CTNNB1|beta-catenin|cell glue and Wnt gene switch|pm cyto nuc
CTNNA1|alpha-catenin|links cell junctions to actin|pm
CTNND1|p120 catenin|keeps E-cadherin at the surface|pm
ITGA5|Integrin alpha-5|fibronectin receptor|pm
ITGB1|Integrin beta-1|grips the matrix|pm
TLN1|Talin|links integrins to actin|pm
VCL|Vinculin|strengthens the grip|pm
PTK2|Focal adhesion kinase|signals from the grip|pm
PXN|Paxillin|focal adhesion scaffold|pm
ATP1A1|Sodium pump alpha|pumps sodium out|pm
ATP1B1|Sodium pump beta|partner of the sodium pump|pm
CFTR|CFTR|chloride channel|pm er
NHERF1|NHERF1|scaffold under the membrane|pm
EZR|Ezrin|links membrane to actin|pm
KRAS|KRAS|growth signal switch|pm
CAV1|Caveolin-1|shapes caveolae|pm
CAVIN1|Cavin-1|coats caveolae|pm
STX4|Syntaxin 4|lets vesicles fuse|pm
SNAP23|SNAP23|vesicle fusion partner|pm
TFRC|Transferrin receptor|brings in iron|pm endo
LDLR|LDL receptor|takes up cholesterol|pm endo
AP2B1|AP-2 beta|links cargo to clathrin|pm
AP2M1|AP-2 mu|picks cargo for clathrin pits|pm
CLTC|Clathrin|coats budding vesicles|pm
DNM2|Dynamin-2|pinches vesicles off|pm
GRB2|GRB2|links receptors to RAS|cyto
SOS1|SOS1|switches RAS on|cyto
RAF1|RAF1|relays RAS signals|cyto
MAP2K1|MEK1|relays to ERK|cyto
MAPK1|ERK2|growth signal kinase|cyto nuc
CBL|CBL|tags receptors for removal|cyto
HSP90AA1|HSP90|chaperone for signalling proteins|cyto
CDC37|CDC37|HSP90 partner for kinases|cyto
STIP1|HOP|links HSP70 and HSP90|cyto
HSPA8|HSC70|everyday protein chaperone|cyto
STUB1|CHIP|tags misfolded proteins|cyto
IRS1|IRS1|relays insulin signals|cyto
PIK3R1|PI3K p85|docks PI3K on receptors|cyto
PIK3CA|PI3K p110|makes the PIP3 signal|cyto
PDPK1|PDK1|switches AKT on|cyto
AKT1|AKT1|growth and survival kinase|cyto
AKT2|AKT2|insulin signal kinase|cyto
TBC1D4|AS160|holds GLUT4 vesicles back|cyto
ASPSCR1|TUG|tethers GLUT4 vesicles|cyto
TSC1|Hamartin|brake on mTOR|cyto
TSC2|Tuberin|brake on mTOR|cyto
TRADD|TRADD|TNF receptor adaptor|cyto
TRAF2|TRAF2|TNF signal adaptor|cyto
RIPK1|RIPK1|TNF signal kinase|cyto
IKBKG|NEMO|IKK regulator|cyto
IKBKB|IKK-beta|frees NF-κB|cyto
CHUK|IKK-alpha|frees NF-κB|cyto
NFKBIA|IκB-alpha|holds NF-κB in the cytoplasm|cyto
RELA|NF-κB p65|inflammation gene switch|cyto nuc
NFKB1|NF-κB p50|inflammation gene switch|cyto nuc
BTRC|beta-TrCP|marks proteins for destruction|cyto
SKP1|SKP1|ubiquitin ligase adaptor|cyto
CUL1|Cullin 1|ubiquitin ligase scaffold|cyto
RBX1|RBX1|ubiquitin ligase core|cyto
KEAP1|KEAP1|oxidant sensor|cyto
CUL3|Cullin 3|ubiquitin ligase scaffold|cyto
NFE2L2|NRF2|antioxidant gene switch|cyto nuc
AXIN1|Axin 1|scaffold that destroys beta-catenin|cyto
APC|APC|destroys beta-catenin|cyto
GSK3B|GSK3-beta|tags beta-catenin|cyto
CSNK1A1|Casein kinase 1|primes beta-catenin|cyto
APAF1|APAF1|builds the apoptosome|cyto
CASP9|Caspase 9|starts cell death|cyto
CASP3|Caspase 3|executes cell death|cyto
XIAP|XIAP|blocks caspases|cyto
BAX|BAX|punches holes in mitochondria|cyto mito
PRKN|Parkin|clears damaged mitochondria|cyto
DNM1L|DRP1|divides mitochondria|cyto
VCP|p97|extracts proteins for destruction|cyto
UFD1|UFD1|p97 partner|cyto
NPLOC4|NPL4|p97 partner|cyto
SRP54|SRP54|steers new proteins to the ER|cyto
PEX5|PEX5|carries cargo into peroxisomes|cyto perox
PEX7|PEX7|peroxisome cargo receptor|cyto
PEX19|PEX19|delivers peroxisome membrane proteins|cyto
SQSTM1|p62|collects proteins for recycling|cyto
UBQLN1|Ubiquilin-1|shuttles proteins to the proteasome|cyto
PSMD4|Proteasome S5a|proteasome ubiquitin receptor|cyto
TIA1|TIA1|forms stress granules|cyto
RAN|Ran|sets the direction of nuclear transport|nuc cyto
KPNB1|Importin beta|carries cargo into the nucleus|cyto ne:pore nuc
KPNA2|Importin alpha|reads nuclear import signals|cyto nuc
TP53|p53|guardian of the genome|nuc mito
MDM2|MDM2|keeps p53 in check|nuc nucl
EP300|p300|switches genes on|nuc
CREBBP|CBP|switches genes on|nuc
ELK1|ELK1|growth gene switch|nuc
SRF|SRF|serum response factor|nuc
FOS|FOS|early growth gene switch|nuc
JUN|JUN|partner of FOS|nuc
TCF7L2|TCF4|Wnt gene switch|nuc
MAFG|MafG|partner of NRF2 on DNA|nuc
SREBF2|SREBP2|cholesterol gene switch|er golgi nuc
TFEB|TFEB|lysosome gene switch|lyso nuc
TARDBP|TDP-43|RNA splicing regulator|nuc cyto
HNRNPA1|hnRNP A1|RNA-binding protein|nuc
HNRNPA2B1|hnRNP A2/B1|RNA-binding protein|nuc
PARP1|PARP1|spots DNA breaks|nuc
XRCC1|XRCC1|DNA repair scaffold|nuc
LIG3|DNA ligase 3|seals DNA|nuc
BRCA1|BRCA1|repairs broken DNA|nuc
BARD1|BARD1|partner of BRCA1|nuc
PALB2|PALB2|links BRCA1 and BRCA2|nuc
BRCA2|BRCA2|loads RAD51 onto DNA|nuc
RAD51|RAD51|repairs DNA by copying|nuc
RCC1|RCC1|loads Ran on chromatin|nuc
XPO1|Exportin 1|carries cargo out of the nucleus|nuc ne:pore
CSE1L|CAS|returns importin alpha|nuc
NPM1|Nucleophosmin|builds ribosomes|nucl
NCL|Nucleolin|organises ribosomal RNA|nucl
FBL|Fibrillarin|modifies ribosomal RNA|nucl
NOP56|NOP56|snoRNA protein|nucl
NOP58|NOP58|snoRNA protein|nucl
CDKN2A|ARF|holds MDM2 in the nucleolus|nucl
NUP62|Nup62|lines the nuclear pore|ne:pore
NUP98|Nup98|lines the nuclear pore|ne:pore
NUP153|Nup153|basket of the nuclear pore|ne:pore-in
NUP214|Nup214|cytoplasmic face of the pore|ne:pore-out
TPR|TPR|filament of the pore basket|ne:pore-in
RANBP2|RanBP2|pore filament facing the cytoplasm|ne:pore-out
RANGAP1|RanGAP1|switches Ran off|ne:pore-out
LMNA|Lamin A|supports the nucleus|ne:in
LMNB1|Lamin B1|supports the nucleus|ne:in
LBR|Lamin B receptor|anchors the lamina|ne
EMD|Emerin|inner nuclear membrane protein|ne
SUN1|SUN1|links nucleus to cytoskeleton|ne
SYNE1|Nesprin-1|links nucleus to actin|ne:out
SEC61A1|Sec61 alpha|channel into the ER|er
SEC61B|Sec61 beta|channel subunit|er
SEC61G|Sec61 gamma|channel subunit|er
SRPRA|SRP receptor alpha|docks SRP at the ER|er
SRPRB|SRP receptor beta|anchors SRP receptor|er
HSPA5|BiP|folds proteins inside the ER|er
CANX|Calnexin|checks protein folding|er
CALR|Calreticulin|checks protein folding|er
PDIA3|ERp57|forms disulfide bonds|er
ERN1|IRE1|senses unfolded proteins|er
EIF2AK3|PERK|senses unfolded proteins|er
ATF6|ATF6|senses unfolded proteins|er
HMGCR|HMG-CoA reductase|makes cholesterol, statin target|er
INSIG1|INSIG1|holds SCAP in the ER|er
SCAP|SCAP|escorts SREBP to the Golgi|er golgi
SYVN1|HRD1|ER quality-control ligase|er
SEL1L|SEL1L|HRD1 partner|er
DERL1|Derlin-1|exit route for misfolded proteins|er
RNF5|RNF5|tags misfolded CFTR|er
SEC23A|Sec23|COPII vesicle coat|er
SEC24A|Sec24|picks COPII cargo|er
SEC13|Sec13|COPII outer coat|er
SEC31A|Sec31|COPII outer coat|er
SAR1A|SAR1|starts COPII budding|er
PREB|SEC12|switches SAR1 on|er
ITPR1|IP3 receptor|releases calcium|er
GOLGA2|GM130|Golgi tether|golgi
GORASP1|GRASP65|stacks Golgi cisternae|golgi
GOLGB1|Giantin|Golgi tether|golgi
USO1|p115|vesicle tether|golgi
RAB1A|RAB1A|ER-to-Golgi traffic switch|golgi
ARF1|ARF1|starts COPI budding|golgi
GBF1|GBF1|switches ARF1 on|golgi
COPA|alpha-COP|COPI coat|golgi
COPB1|beta-COP|COPI coat|golgi
MBTPS1|Site-1 protease|cuts SREBP|golgi
MBTPS2|Site-2 protease|releases active SREBP|golgi
TOMM20|TOM20|import receptor|mito
TOMM22|TOM22|import receptor|mito
TOMM40|TOM40|import channel|mito
TIMM50|TIM50|inner membrane import|mito:in
TIMM23|TIM23|inner membrane channel|mito:in
TIMM17A|TIM17A|channel subunit|mito:in
TIMM44|TIM44|import motor anchor|mito:in
HSPA9|Mortalin|pulls proteins into the matrix|mito:in
HSPD1|HSP60|folds proteins in the matrix|mito:in
HSPE1|HSP10|lid of HSP60|mito:in
TFAM|TFAM|packs mitochondrial DNA|mito:in
POLRMT|Mito RNA polymerase|reads mitochondrial genes|mito:in
TFB2M|TFB2M|starts mitochondrial transcription|mito:in
UQCRC1|UQCRC1|complex III core|mito:in
CYC1|Cytochrome c1|complex III, passes electrons|mito:in
MT-CO1|COX1|complex IV, made in mitochondria|mito:in
MT-CO2|COX2|complex IV, made in mitochondria|mito:in
COX4I1|COX4|complex IV subunit|mito:in
CYCS|Cytochrome c|carries electrons|mito:in cyto
DIABLO|SMAC|releases the caspase brake|mito:in cyto
VDAC1|VDAC1|outer membrane pore|mito
VDAC2|VDAC2|outer membrane pore|mito
HK1|Hexokinase 1|first step of glycolysis|mito
BAK1|BAK|punches holes in mitochondria|mito
BCL2L1|BCL-XL|blocks cell death|mito
BCL2|BCL-2|blocks cell death|mito er
MFN1|Mitofusin 1|fuses mitochondria|mito
MFN2|Mitofusin 2|fuses and tethers mitochondria|mito er
MFF|MFF|recruits DRP1|mito
PINK1|PINK1|flags damaged mitochondria|mito
LAMP2|LAMP2|imports chaperoned proteins|lyso
ATP6V1A|V-ATPase|acidifies the lysosome|lyso
LAMTOR1|LAMTOR1|anchors Ragulator|lyso
LAMTOR2|LAMTOR2|Ragulator subunit|lyso
RRAGA|RagA|senses amino acids|lyso
RRAGC|RagC|senses amino acids|lyso
RPTOR|Raptor|mTORC1 subunit|lyso cyto
MTOR|mTOR|growth controller|lyso cyto
RHEB|RHEB|switches mTOR on|lyso
NPC1|NPC1|exports cholesterol|lyso
NPC2|NPC2|hands cholesterol to NPC1|lyso:in
RAB5A|RAB5A|early endosome switch|endo
EEA1|EEA1|tethers early endosomes|endo
RABEP1|Rabaptin-5|RAB5 partner|endo
RABGEF1|Rabex-5|switches RAB5 on|endo
RAB7A|RAB7A|late endosome switch|endo
RILP|RILP|hooks endosomes to dynein|endo
HGS|HRS|sorts tagged receptors|endo
STAM|STAM|HRS partner|endo
TSG101|TSG101|sorts receptors for destruction|endo
SLC2A4|GLUT4|lets glucose in|endo pm
VAMP2|VAMP2|vesicle fusion protein|endo
LNPEP|IRAP|GLUT4 vesicle protein|endo
RAB10|RAB10|moves GLUT4 vesicles|endo
PEX14|PEX14|docks cargo receptors|perox
PEX13|PEX13|import pore|perox
PEX3|PEX3|receives membrane proteins|perox
CAT|Catalase|breaks down hydrogen peroxide|perox:in
ACOX1|ACOX1|burns long fatty acids|perox:in
TUBA1B|alpha-tubulin|microtubule building block|cytosk:mt
TUBB|beta-tubulin|microtubule building block|cytosk:mt
KIF5B|Kinesin-1|walks cargo outwards|cytosk:mt
KLC1|Kinesin light chain|grips kinesin cargo|cytosk:mt
DYNC1H1|Dynein|walks cargo inwards|cytosk:mt
DCTN1|Dynactin|activates dynein|cytosk:mt
ACTB|Actin|filaments under the membrane|cytosk:actin
PFN1|Profilin|feeds actin growth|cytosk:actin
CFL1|Cofilin|cuts actin filaments|cytosk:actin
`;

// Interactions: two proteins that bind. Where they could meet in more than one
// place, the place is given (SYMBOL@place); a trailing @place applies to both.
const LINKS = `
EGF EGFR@pm
EGFR@pm ERBB2
EGFR@pm GRB2
EGFR@pm CBL
EGFR@pm CAV1
EGFR@endo HGS
CBL GRB2
GRB2 SOS1
GRB2 DNM2
IRS1 GRB2
SOS1 KRAS
KRAS RAF1
RAF1 MAP2K1
CDC37 RAF1
MAP2K1 MAPK1@cyto
MAPK1@nuc ELK1
MAPK1@nuc FOS
ELK1 SRF
FOS JUN
JUN CREBBP
HSP90AA1 ERBB2
HSP90AA1 CDC37
HSP90AA1 STIP1
STIP1 HSPA8
HSPA8 STUB1
HSP90AA1 STUB1
INS INSR
INSR IRS1
IRS1 PIK3R1
PIK3R1 PIK3CA
PDPK1 AKT1
PDPK1 AKT2
AKT2 TBC1D4
TBC1D4 RAB10
TBC1D4 LNPEP
ASPSCR1 SLC2A4@endo
VAMP2 STX4
STX4 SNAP23
AKT1 TSC2
TSC1 TSC2
TSC2 RHEB
TNF TNFRSF1A
TNFRSF1A TRADD
TRADD TRAF2
TRADD RIPK1
RIPK1 IKBKG
IKBKG IKBKB
IKBKG CHUK
IKBKB CHUK
IKBKB NFKBIA
NFKBIA RELA@cyto
NFKBIA NFKB1@cyto
RELA NFKB1 @cyto
RELA NFKB1 @nuc
RELA@nuc EP300
RELA@nuc CREBBP
BTRC NFKBIA
BTRC CTNNB1@cyto
BTRC SKP1
SKP1 CUL1
CUL1 RBX1
CDH1 CTNNB1@pm
CTNNB1@pm CTNNA1
CDH1 CTNND1
CTNNA1 ACTB
CTNNB1@cyto AXIN1
CTNNB1@cyto APC
AXIN1 APC
AXIN1 GSK3B
AXIN1 CSNK1A1
CTNNB1@nuc TCF7L2
CTNNB1@nuc EP300
KEAP1 NFE2L2@cyto
KEAP1 CUL3
CUL3 RBX1
SQSTM1 KEAP1
NFE2L2@nuc MAFG
NFE2L2@nuc CREBBP
TP53 MDM2 @nuc
TP53@nuc EP300
TP53@mito BCL2L1
TP53@mito BAK1
MDM2@nucl CDKN2A
NPM1 CDKN2A
NPM1 NCL
FBL NOP56
NOP56 NOP58
PARP1 XRCC1
XRCC1 LIG3
BRCA1 BARD1
BRCA1 PALB2
PALB2 BRCA2
BRCA2 RAD51
TARDBP@nuc HNRNPA1
TARDBP@nuc HNRNPA2B1
HNRNPA1 HNRNPA2B1
TARDBP@cyto TIA1
TARDBP@cyto SQSTM1
TARDBP@cyto UBQLN1
UBQLN1 PSMD4
KPNA2 KPNB1 @cyto
KPNB1@ne NUP62
KPNB1@ne NUP153
KPNB1@ne NUP98
KPNB1@ne RANBP2
KPNB1 RAN @nuc
RAN@nuc RCC1
RAN XPO1 @nuc
RAN@nuc CSE1L
KPNA2@nuc CSE1L
XPO1@ne NUP214
RAN@cyto RANGAP1
RAN@cyto RANBP2
RANBP2 RANGAP1
NUP62 NUP214
NUP153 TPR
LMNA EMD
LMNB1 LBR
LMNA SUN1
SUN1 SYNE1
SYNE1 ACTB
SRP54 SRPRA
SRPRA SRPRB
SEC61A1 SEC61B
SEC61A1 SEC61G
HSPA5 SEC61A1
HSPA5 ERN1
HSPA5 EIF2AK3
HSPA5 ATF6
CANX PDIA3
CALR PDIA3
HMGCR INSIG1
SCAP@er INSIG1
SCAP SREBF2 @er
SCAP SREBF2 @golgi
SCAP@er SEC24A
SEC23A SEC24A
SEC13 SEC31A
SEC23A SEC31A
SAR1A SEC23A
PREB SAR1A
SYVN1 SEL1L
SYVN1 DERL1
RNF5 DERL1
VCP DERL1
VCP UFD1
UFD1 NPLOC4
CFTR@er CANX
CFTR@er HSPA8
CFTR@er HSP90AA1
CFTR@er STUB1
CFTR@er RNF5
CFTR@pm NHERF1
NHERF1 EZR
EZR ACTB
BCL2@er ITPR1
MFN2@er MFN1
MFN1 MFN2@mito
GOLGA2 GORASP1
GOLGA2 USO1
GOLGB1 USO1
GOLGA2 RAB1A
USO1 RAB1A
ARF1 GBF1
ARF1 COPB1
COPA COPB1
SREBF2@golgi MBTPS1
SREBF2@golgi MBTPS2
SREBF2@nuc CREBBP
TOMM20 TOMM40
TOMM22 TOMM40
TOMM22 TIMM50
TIMM23 TIMM50
TIMM23 TIMM17A
TIMM44 TIMM23
HSPA9 TIMM44
HSPA9 HSPD1
HSPD1 HSPE1
TFAM POLRMT
POLRMT TFB2M
UQCRC1 CYC1
CYCS@mito CYC1
CYCS@mito MT-CO2
MT-CO2 MT-CO1
MT-CO1 COX4I1
VDAC1 HK1
VDAC2 BAK1
BAK1 BCL2L1
BAX BCL2 @mito
BAX@mito BCL2L1
MFF DNM1L
PINK1 PRKN
PRKN MFN2@mito
PRKN VDAC1
CYCS@cyto APAF1
APAF1 CASP9
CASP9 CASP3
XIAP CASP9
XIAP CASP3
DIABLO@cyto XIAP
LAMTOR1 LAMTOR2
LAMTOR1 RRAGA
LAMTOR1 RRAGC
RRAGA RRAGC
RRAGA RPTOR@lyso
RRAGC RPTOR@lyso
RPTOR MTOR @lyso
RPTOR MTOR @cyto
MTOR@lyso RHEB
ATP6V1A LAMTOR1
RRAGC TFEB@lyso
MTOR TFEB @lyso
LAMP2 HSPA8
NPC1 NPC2
RAB5A EEA1
RAB5A RABEP1
RABEP1 RABGEF1
RAB7A RILP
RILP DCTN1
HGS STAM
HGS TSG101
TF TFRC @endo
TF@ext TFRC@pm
AP2M1 TFRC@pm
AP2M1 AP2B1
AP2B1 CLTC
LDLR@pm APOB
LDLR@pm PCSK9@ext
LDLR PCSK9 @endo
PEX5@perox PEX14
PEX14 PEX13
PEX5@perox CAT
PEX5@perox ACOX1
PEX5@cyto PEX7
PEX19 PEX3
TUBA1B TUBB
KIF5B KLC1
KIF5B TUBB
DYNC1H1 DCTN1
DCTN1 TUBB
ACTB PFN1
ACTB CFL1
FN1 ITGA5
ITGA5 ITGB1
ITGB1 TLN1
ITGB1 PTK2
TLN1 VCL
VCL ACTB
PTK2 PXN
PXN VCL
ATP1A1 ATP1B1
CAV1 CAVIN1
`;

// Proteins that share one organelle (one mitochondrion, one vesicle ...) in the model
const TOGETHER = [
  'CYCS@mito BAK1 DIABLO@mito VDAC2',
  'PINK1 VDAC1 MFN2@mito MFN1 MFF',
  'SLC2A4@endo VAMP2 LNPEP RAB10',
  'EGFR@endo HGS RAB5A',
  'PEX3 PEX14',
  'TFRC@endo LDLR@endo',
];

// Moves: proteins change place, and the network rewires. rest = copies present
// in a resting cell only, on = copies present once the move has happened, gone =
// destroyed on the way, travel = who moves where, cue = the signal that starts it.
const MOVES = [
  { key: 'nfkb', name: 'Inflammation', title: 'TNF sends NF-κB into the nucleus',
    rest: 'RELA@cyto NFKB1@cyto NFKBIA', on: 'RELA@nuc NFKB1@nuc', gone: 'NFKBIA',
    travel: 'RELA@cyto>RELA@nuc NFKB1@cyto>NFKB1@nuc', cue: 'TNF TNFRSF1A TRADD RIPK1 IKBKG IKBKB NFKBIA',
    text: 'TNF outside the cell starts a relay to the IKK kinases, which mark IκBα for destruction. Freed, NF-κB moves into the nucleus and switches on inflammation genes.' },
  { key: 'apop', name: 'Cell death', title: 'Mitochondria release death signals',
    rest: 'BAX@cyto CYCS@mito DIABLO@mito', on: 'BAX@mito CYCS@cyto DIABLO@cyto',
    travel: 'BAX@cyto>BAX@mito CYCS@mito>CYCS@cyto DIABLO@mito>DIABLO@cyto', cue: '',
    text: 'BAX moves onto mitochondria and, with BAK, opens holes in their outer membrane. Cytochrome c and SMAC escape: cytochrome c builds the apoptosome with APAF1, SMAC disarms XIAP, and caspases take the cell apart.' },
  { key: 'tfeb', name: 'Starvation', title: 'TFEB leaves the lysosome',
    rest: 'TFEB@lyso MTOR@lyso RPTOR@lyso', on: 'TFEB@nuc MTOR@cyto RPTOR@cyto',
    travel: 'TFEB@lyso>TFEB@nuc MTOR@lyso>MTOR@cyto RPTOR@lyso>RPTOR@cyto', cue: '',
    text: 'With nutrients around, mTORC1 sits on lysosomes and keeps TFEB out of the nucleus. When food runs out, mTORC1 lets go and TFEB moves into the nucleus to switch on genes for new lysosomes and recycling.' },
  { key: 'glut4', name: 'Insulin', title: 'GLUT4 goes to the surface',
    rest: 'SLC2A4@endo', on: 'SLC2A4@pm', travel: 'SLC2A4@endo>SLC2A4@pm', cue: 'INS INSR IRS1 PIK3R1 PIK3CA',
    text: 'Insulin switches on AKT2, which releases the brake AS160. Vesicles carrying the glucose channel GLUT4 fuse with the membrane, and muscle and fat cells take up sugar from the blood.' },
  { key: 'nrf2', name: 'Oxidative stress', title: 'NRF2 escapes KEAP1',
    rest: 'NFE2L2@cyto', on: 'NFE2L2@nuc', travel: 'NFE2L2@cyto>NFE2L2@nuc', cue: '',
    text: 'KEAP1 normally hands NRF2 over for destruction. Oxidants switch KEAP1 off, so NRF2 builds up, moves into the nucleus and with MafG switches on antioxidant genes.' },
  { key: 'als', name: 'ALS', title: 'TDP-43 leaves the nucleus', disease: true,
    rest: 'TARDBP@nuc', on: 'TARDBP@cyto', travel: 'TARDBP@nuc>TARDBP@cyto', cue: '',
    text: 'In nearly all people with ALS, TDP-43 disappears from the nucleus of motor neurons and clumps in the cytoplasm. Its splicing partners lose it, while p62, ubiquilin and stress-granule proteins gain it.' },
  { key: 'cf', name: 'Cystic fibrosis', title: 'CFTR is stuck in the ER', disease: true,
    rest: 'CFTR@pm', on: '', fail: 'CFTR@er>CFTR@pm', cue: '',
    text: 'The most common cystic fibrosis mutation, F508del, makes CFTR fold badly. Quality control in the ER (calnexin, HSC70, CHIP, RNF5) catches it and sends it for destruction, so it never reaches the membrane.' },
];

const D2R = Math.PI / 180;
const $ = s => document.querySelector(s);
const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// small vector helpers on plain arrays
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// any unit vector perpendicular to d
const perp = d => v3.norm(v3.cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));

// ------------------------------------------------------------------ network --
// Every protein gets one "copy" per place it is found in. Interactions join copies
// that meet; dotted identity links join the copies of the same protein.
const NET = (() => {
  const PK = PLACES.map(p => p[0]), placeIdx = new Map(PK.map((k, i) => [k, i]));
  const contact = new Set();
  PK.forEach((_, i) => contact.add(i + '-' + i));
  CONTACTS.split(/\s+/).filter(Boolean).forEach(s => {
    const [a, b] = s.split('-').map(k => placeIdx.get(k));
    contact.add(a + '-' + b); contact.add(b + '-' + a);
  });
  const sym = [], name = [], role = [], pPlaces = [], pCopies = [], index = new Map();
  const cProt = [], cPlace = [], cHint = [];
  const copyOf = new Map(); // 'SYM@place' -> copy
  PROTEINS.trim().split('\n').forEach(line => {
    const [s, n, r, pl] = line.split('|');
    if (index.has(s)) console.warn('duplicate protein', s);
    const p = sym.length;
    index.set(s, p); sym.push(s); name.push(n); role.push(r); pPlaces.push([]); pCopies.push([]);
    pl.trim().split(/\s+/).forEach(tok => {
      const [k, h] = tok.split(':'), pi = placeIdx.get(k);
      if (pi === undefined) console.warn('unknown place', s, k);
      const c = cProt.length;
      cProt.push(p); cPlace.push(pi); cHint.push(h || '');
      pPlaces[p].push(pi); pCopies[p].push(c);
      copyOf.set(s + '@' + k, c);
    });
  });
  const P = sym.length, NC = cProt.length;
  // "SYM" or "SYM@place" -> copy (the protein's usual place when not given)
  const resolve = t => {
    if (t.includes('@')) { const c = copyOf.get(t); if (c === undefined) console.warn('no such copy', t); return c; }
    const p = index.get(t);
    if (p === undefined) { console.warn('no such protein', t); return undefined; }
    return pCopies[p][0];
  };
  // interactions
  const eu = [], ev = [], seen = new Set();
  LINKS.trim().split('\n').forEach(line => {
    const tk = line.trim().split(/\s+/);
    let both = null;
    if (tk.length === 3 && tk[2][0] === '@') both = tk[2].slice(1);
    const ends = tk.slice(0, 2).map(t => (both && !t.includes('@') ? t + '@' + both : t));
    const opts = [];
    const cand = ends.map(t => {
      if (t.includes('@')) { const c = copyOf.get(t); if (c === undefined) console.warn('no such copy in', line, t); return [c]; }
      const p = index.get(t);
      if (p === undefined) { console.warn('no such protein in', line, t); return []; }
      return pCopies[p];
    });
    for (const a of cand[0]) for (const b of cand[1]) {
      if (a === undefined || b === undefined) continue;
      const pa = cPlace[a], pb = cPlace[b];
      if (pa === pb) opts.push([0, a, b]); else if (contact.has(pa + '-' + pb)) opts.push([1, a, b]);
    }
    if (!opts.length) { console.warn('these proteins never meet:', line); return; }
    opts.sort((x, y) => x[0] - y[0]);
    if (opts.length > 1 && opts[1][0] === opts[0][0]) console.warn('ambiguous place for', line, opts.map(o => PK[cPlace[o[1]]] + '/' + PK[cPlace[o[2]]]).join(' '));
    const [, a, b] = opts[0], key = Math.min(a, b) + '-' + Math.max(a, b);
    if (seen.has(key)) { console.warn('duplicate interaction', line); return; }
    if (cProt[a] === cProt[b]) { console.warn('self interaction', line); return; }
    seen.add(key); eu.push(a); ev.push(b);
  });
  const E = eu.length;
  // identity links: every extra copy joins the protein's usual copy (or the nearest one in the chain)
  const iu = [], iv = [];
  for (let p = 0; p < P; p++) {
    const cs = pCopies[p];
    for (let k = 1; k < cs.length; k++) { iu.push(cs[k === 1 ? 0 : k - 1]); iv.push(cs[k]); }
  }
  const I = iu.length;
  // moves
  const cScen = new Int8Array(NC), cMode = new Int8Array(NC); // mode 1 rest only, 2 after the move only, 3 destroyed
  const list = s => (s || '').trim().split(/\s+/).filter(Boolean);
  MOVES.forEach((m, k) => {
    const mark = (s, mode) => list(s).forEach(t => {
      const c = resolve(t);
      if (c === undefined) return;
      if (cScen[c] && cScen[c] !== k + 1) console.warn('copy in two moves', t);
      cScen[c] = k + 1; cMode[c] = mode;
    });
    mark(m.rest, 1); mark(m.on, 2); mark(m.gone, 3);
    m.travelers = list(m.travel).map(s => s.split('>').map(resolve));
    m.fails = list(m.fail).map(s => s.split('>').map(resolve));
    m.cueCopies = list(m.cue).map(resolve);
  });
  // adjacency over copies: interactions (type 0) and identity links (type 1)
  const cnt = new Int32Array(NC + 1);
  const all = [];
  for (let e = 0; e < E; e++) all.push([eu[e], ev[e], 0]);
  for (let e = 0; e < I; e++) all.push([iu[e], iv[e], 1]);
  for (const [a, b] of all) { cnt[a + 1]++; cnt[b + 1]++; }
  for (let i = 0; i < NC; i++) cnt[i + 1] += cnt[i];
  const adjS = cnt.slice(), adj = new Int32Array(2 * all.length), adjT = new Int8Array(2 * all.length), fill = cnt.slice(0, NC);
  for (const [a, b, t] of all) { adj[fill[a]] = b; adjT[fill[a]++] = t; adj[fill[b]] = a; adjT[fill[b]++] = t; }
  const cDeg = new Int32Array(NC);
  for (let e = 0; e < E; e++) { cDeg[eu[e]]++; cDeg[ev[e]]++; }
  const partners = Array.from({ length: P }, () => new Set());
  for (let e = 0; e < E; e++) { partners[cProt[eu[e]]].add(cProt[ev[e]]); partners[cProt[ev[e]]].add(cProt[eu[e]]); }
  const pDeg = new Int32Array(P);
  partners.forEach((s, p) => { pDeg[p] = s.size; });
  const pOrd = Array.from({ length: P }, (_, i) => i).sort((a, b) => pDeg[b] - pDeg[a] || a - b);
  const maxDeg = Math.max(...pDeg), maxCDeg = Math.max(...cDeg);
  return { PK, placeIdx, contact, P, NC, E, I, sym, name, role, pPlaces, pCopies, index, cProt, cPlace, cHint, copyOf,
    resolve, eu, ev, iu, iv, cScen, cMode, adjS, adj, adjT, cDeg, partners, pDeg, pOrd, maxDeg, maxCDeg };
})();
const A = s => NET.index.get(s);   // protein index from its symbol
const CP = s => NET.resolve(s);    // copy index from 'SYM' or 'SYM@place'

// ---------------------------------------------------------------- the cell --
// An illustrative human cell, about 20 micrometres across, scaled to radius 1.
const CELL = (() => {
  const rng = mulberry(17);
  const pm = [1.0, 0.8, 0.94];                         // plasma membrane: a slightly flattened ellipsoid
  const nuc = { c: [-0.12, 0.0, -0.05], r: 0.34 };     // nucleus
  const nucl = { c: [-0.035, 0.075, 0.025], r: 0.095 }; // nucleolus, inside it
  const gdir = v3.norm([0.55, 0.3, 0.62]);             // the Golgi sits on this side of the nucleus
  const er = { r: [0.41, 0.455, 0.5] };                // ER sheets wrapped around the nucleus
  const golgi = { r: [0.575, 0.605, 0.635, 0.665, 0.695], ang: [0.36, 0.34, 0.31, 0.28, 0.24] };
  const centro = v3.add(nuc.c, v3.mul(gdir, 0.53));   // centrosome, where microtubules start
  const eScale = p => Math.sqrt((p[0] / pm[0]) ** 2 + (p[1] / pm[1]) ** 2 + (p[2] / pm[2]) ** 2);
  // ER sheet pattern: the same formula is used in the ER shader
  const erMask = (d, k) => {
    const a = Math.sin(5.3 * d[0] + 1.7 * k + 0.3) * Math.sin(4.1 * d[1] - 0.9 * k + 1.1) * Math.sin(4.7 * d[2] + 2.3 * k + 0.5);
    const b = Math.sin(9.1 * d[0] - 6.3 * d[2] + 3.1 * k) * Math.sin(7.7 * d[1] + 5.2 * d[0] - 1.3 * k);
    const g = v3.dot(d, gdir);
    return a + 0.45 * b + 0.18 - Math.max(0, g - 0.72) * 6;
  };
  // free spots in the cytoplasm for organelles
  const spots = [];
  const okSpot = (p, r) => {
    const e = eScale(p);
    if (e > 0.9 - r * 1.2) return false;
    const dn = v3.len(v3.sub(p, nuc.c));
    if (dn < 0.56 + r) return false;
    const dg = v3.sub(p, nuc.c), ang = Math.acos(clamp(v3.dot(v3.norm(dg), gdir), -1, 1));
    if (ang < 0.5 && dn < 0.8) return false;
    return spots.every(s => v3.len(v3.sub(s.c, p)) > s.r + r + 0.05);
  };
  const place = (n, r, rmin, rmax, tries) => {
    const out = [];
    for (let t = 0; t < tries && out.length < n; t++) {
      const z = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - z * z);
      const rr = rmin + (rmax - rmin) * rng();
      const p = [s * Math.cos(th) * rr * pm[0], z * rr * pm[1], s * Math.sin(th) * rr * pm[2]];
      if (!okSpot(p, r)) continue;
      const o = { c: p, r };
      spots.push(o); out.push(o);
    }
    return out;
  };
  // mitochondria: elongated, lying across the radial direction
  const mitos = place(7, 0.12, 0.55, 0.86, 4000).map(o => {
    const radial = v3.norm(o.c), t = perp(radial), b = v3.cross(radial, t), a = rng() * Math.PI;
    const axis = v3.norm(v3.add(v3.mul(t, Math.cos(a)), v3.mul(b, Math.sin(a))));
    return { c: o.c, axis, a: 0.115 + 0.03 * rng(), b: 0.036 };
  });
  const lysos = place(7, 0.05, 0.5, 0.78, 4000).map(o => ({ c: o.c, r: 0.044 + 0.01 * rng() }));
  const endos = place(8, 0.045, 0.62, 0.92, 4000).map(o => ({ c: o.c, r: 0.038 + 0.01 * rng() }));
  const peroxs = place(5, 0.035, 0.5, 0.88, 4000).map(o => ({ c: o.c, r: 0.03 }));
  // nuclear pores: evenly spread over the envelope
  const pores = [];
  const NP = 44, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < NP; i++) {
    const y = 1 - 2 * (i + 0.5) / NP, s = Math.sqrt(1 - y * y), th = ga * i + 0.4;
    pores.push(v3.norm([Math.cos(th) * s, y, Math.sin(th) * s]));
  }
  // microtubules: from the centrosome out to the cell edge, bending around the nucleus
  const mts = [];
  for (let i = 0; i < 34; i++) {
    const z = 1 - 2 * (i + 0.5) / 34, s = Math.sqrt(1 - z * z), th = ga * i * 1.3 + 1.1;
    const d = v3.norm([Math.cos(th) * s, z * 0.8, Math.sin(th) * s]);
    if (v3.dot(d, v3.norm(v3.sub(nuc.c, centro))) > 0.55) continue;
    const pts = [centro.slice()];
    let p = centro.slice(), dir = d;
    for (let k = 0; k < 40; k++) {
      p = v3.add(p, v3.mul(dir, 0.045));
      const off = v3.sub(p, nuc.c), dn = v3.len(off);
      if (dn < 0.53) p = v3.add(nuc.c, v3.mul(off, 0.53 / dn)); // slide around the nucleus and its ER
      dir = v3.norm(v3.add(dir, v3.mul(v3.norm(v3.sub(p, nuc.c)), 0.12)));
      pts.push(p.slice());
      if (eScale(p) > 0.93) break;
    }
    if (pts.length > 4) mts.push(pts);
  }
  return { pm, nuc, nucl, gdir, er, golgi, centro, erMask, eScale, mitos, lysos, endos, peroxs, pores, mts };
})();

// ------------------------------------------------------------------ layout --
// Places every copy where it belongs (on a membrane, inside an organelle, in the
// cytoplasm), with interacting proteins pulled together. Seeded, so the cell
// looks the same on every visit. It takes about 0.1 s on a desktop (measured headless;
// a headset is likely slower, not measured; before any loading card), so its result is stored below in
// LAYOUT_DATA by node packages/spatial/src/layout.mjs, which runs this same code;
// the page solves it again only when the lists or the cell no longer match.
function solveLayout() {
  const { NC, cPlace, cHint, cProt, eu, ev, iu, iv, PK } = NET;
  const K = PK.reduce((o, k, i) => (o[k] = i, o), {});
  const rng = mulberry(5);
  const pos = new Float32Array(NC * 3);
  const inst = new Int32Array(NC).fill(-1); // which mitochondrion / lysosome / vesicle / peroxisome
  const multi = { [K.mito]: CELL.mitos, [K.lyso]: CELL.lysos, [K.endo]: CELL.endos, [K.perox]: CELL.peroxs };
  const randDir = () => { const z = rng() * 2 - 1, t = rng() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  const { nuc, nucl, er, golgi, gdir, pm } = CELL;
  const toEll = (p, s) => { const e = CELL.eScale(p) || 1; return v3.mul(p, s / e); };
  // keeps p inside the cytoplasm: inside the membrane, outside the nucleus and its ER
  const cytoClamp = p => {
    let q = p;
    if (CELL.eScale(q) > 0.92) q = toEll(q, 0.92);
    const off = v3.sub(q, nuc.c), d = v3.len(off);
    if (d < 0.56) q = v3.add(nuc.c, v3.mul(off, 0.56 / (d || 1)));
    return q;
  };
  // all microtubule segments in one flat array: ax ay az bx by bz
  const SEG = [];
  CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) SEG.push(...m[k], ...m[k + 1]); });
  const nearestOnMT = p => {
    let bx = 0, by = 0, bz = 0, bd = Infinity;
    for (let o = 0; o < SEG.length; o += 6) {
      const ax = SEG[o], ay = SEG[o + 1], az = SEG[o + 2], ux = SEG[o + 3] - ax, uy = SEG[o + 4] - ay, uz = SEG[o + 5] - az;
      const t = clamp(((p[0] - ax) * ux + (p[1] - ay) * uy + (p[2] - az) * uz) / (ux * ux + uy * uy + uz * uz || 1), 0, 1);
      const qx = ax + ux * t, qy = ay + uy * t, qz = az + uz * t, d = (p[0] - qx) ** 2 + (p[1] - qy) ** 2 + (p[2] - qz) ** 2;
      if (d < bd) { bd = d; bx = qx; by = qy; bz = qz; }
    }
    return [bx, by, bz];
  };
  // project a copy onto its place; free = before organelles are assigned
  const project = (c, p, free) => {
    const pl = cPlace[c], h = cHint[c];
    if (pl === K.ext) return toEll(p, 1.075);
    if (pl === K.pm) return toEll(p, 1.0);
    if (pl === K.cyto) return cytoClamp(p);
    if (pl === K.cytosk) {
      if (h === 'actin') return toEll(p, 0.945);
      return nearestOnMT(p);
    }
    if (pl === K.nuc) {
      let off = v3.sub(p, nuc.c), d = v3.len(off);
      let q = d > 0.3 ? v3.add(nuc.c, v3.mul(off, 0.3 / d)) : p;
      const o2 = v3.sub(q, nucl.c), d2 = v3.len(o2);
      if (d2 < nucl.r + 0.025) q = v3.add(nucl.c, v3.mul(o2, (nucl.r + 0.025) / (d2 || 1)));
      return q;
    }
    if (pl === K.nucl) {
      const off = v3.sub(p, nucl.c), d = v3.len(off);
      return d > nucl.r * 0.78 ? v3.add(nucl.c, v3.mul(off, nucl.r * 0.78 / d)) : p;
    }
    if (pl === K.ne) {
      const r = nuc.r + (h === 'in' ? -0.016 : h === 'out' ? 0.016 : 0);
      return v3.add(nuc.c, v3.mul(v3.norm(v3.sub(p, nuc.c)), r));
    }
    if (pl === K.er) {
      const off = v3.sub(p, nuc.c), d = v3.len(off), dir = v3.norm(off);
      let k = 0;
      for (let j = 1; j < er.r.length; j++) if (Math.abs(er.r[j] - d) < Math.abs(er.r[k] - d)) k = j;
      return v3.add(nuc.c, v3.mul(dir, er.r[k]));
    }
    if (pl === K.golgi) {
      const off = v3.sub(p, nuc.c), d = v3.len(off);
      let k = 0;
      for (let j = 1; j < golgi.r.length; j++) if (Math.abs(golgi.r[j] - d) < Math.abs(golgi.r[k] - d)) k = j;
      let dir = v3.norm(off);
      const ang = Math.acos(clamp(v3.dot(dir, gdir), -1, 1)), lim = golgi.ang[k] * 0.85;
      if (ang > lim) {
        const side = v3.norm(v3.sub(dir, v3.mul(gdir, v3.dot(dir, gdir))));
        dir = v3.add(v3.mul(gdir, Math.cos(lim)), v3.mul(side, Math.sin(lim)));
      }
      return v3.add(nuc.c, v3.mul(dir, golgi.r[k]));
    }
    const list = multi[pl];
    if (list) {
      if (free || inst[c] < 0) return cytoClamp(p);
      const o = list[inst[c]], inside = h === 'in';
      if (pl === K.mito) {
        // ellipsoid along o.axis
        const off = v3.sub(p, o.c), ax = v3.dot(off, o.axis), rad = v3.sub(off, v3.mul(o.axis, ax));
        let rl = v3.len(rad), rd = rl > 1e-6 ? v3.mul(rad, 1 / rl) : perp(o.axis);
        const s = inside ? 0.55 : 1.0;
        // point on the ellipsoid in the same "direction" in scaled coordinates
        let u = ax / o.a, w = rl / o.b;
        const n = Math.hypot(u, w) || 1;
        u = u / n * s; w = w / n * s;
        if (inside) { u = clamp(ax / o.a, -0.75, 0.75); w = Math.min(rl / o.b, 0.5); }
        return v3.add(o.c, v3.add(v3.mul(o.axis, u * o.a), v3.mul(rd, w * o.b)));
      }
      const off = v3.sub(p, o.c), d = v3.len(off) || 1;
      const r = inside ? o.r * 0.45 : o.r;
      if (inside && d < r) return p;
      return v3.add(o.c, v3.mul(off, r / d));
    }
    return p;
  };
  // starting points
  const P = [];
  for (let c = 0; c < NC; c++) {
    const pl = cPlace[c];
    let p;
    if (pl === K.nuc || pl === K.nucl || pl === K.ne || pl === K.er || pl === K.golgi) p = v3.add(nuc.c, v3.mul(randDir(), 0.2 + 0.3 * rng()));
    else p = v3.mul(randDir(), 0.6 + 0.3 * rng());
    if (pl === K.golgi) p = v3.add(nuc.c, v3.mul(v3.norm(v3.add(gdir, v3.mul(randDir(), 0.25))), 0.63));
    if (pl === K.er) {
      let d = randDir(), k = Math.floor(rng() * 3);
      for (let t = 0; t < 200 && CELL.erMask(d, k) < 0.25; t++) d = randDir();
      p = v3.add(nuc.c, v3.mul(d, er.r[k]));
    }
    P.push(project(c, p, true));
  }
  const edges = [];
  for (let e = 0; e < eu.length; e++) edges.push([eu[e], ev[e], cPlace[eu[e]] === cPlace[ev[e]] ? 0.05 : 0.065, 1]);
  for (let e = 0; e < iu.length; e++) edges.push([iu[e], iv[e], 0.18, 0.04]);
  const X = new Float64Array(NC * 3), F = new Float64Array(NC * 3);
  const sync = () => { for (let c = 0; c < NC; c++) { X[3 * c] = P[c][0]; X[3 * c + 1] = P[c][1]; X[3 * c + 2] = P[c][2]; } };
  const relax = (iters, free, step0) => {
    sync();
    const R = 0.075, R2 = R * R;
    for (let it = 0; it < iters; it++) {
      const step = step0 * (1 - it / iters) + 0.004;
      F.fill(0);
      for (const [a, b, L, k] of edges) {
        const dx = X[3 * b] - X[3 * a], dy = X[3 * b + 1] - X[3 * a + 1], dz = X[3 * b + 2] - X[3 * a + 2];
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = k * (l - L) / l;
        F[3 * a] += dx * f; F[3 * a + 1] += dy * f; F[3 * a + 2] += dz * f;
        F[3 * b] -= dx * f; F[3 * b + 1] -= dy * f; F[3 * b + 2] -= dz * f;
      }
      for (let a = 0; a < NC; a++) {
        const ax = X[3 * a], ay = X[3 * a + 1], az = X[3 * a + 2];
        for (let b = a + 1; b < NC; b++) {
          const dx = X[3 * b] - ax, dy = X[3 * b + 1] - ay, dz = X[3 * b + 2] - az;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > R2) continue;
          const d = Math.sqrt(d2) || 1e-4, f = 0.6 * (R - d) / d;
          F[3 * a] -= dx * f; F[3 * a + 1] -= dy * f; F[3 * a + 2] -= dz * f;
          F[3 * b] += dx * f; F[3 * b + 1] += dy * f; F[3 * b + 2] += dz * f;
        }
      }
      for (let c = 0; c < NC; c++) {
        const fx = F[3 * c], fy = F[3 * c + 1], fz = F[3 * c + 2], l = Math.sqrt(fx * fx + fy * fy + fz * fz), s = l > step ? step / l : 1;
        const q = project(c, [X[3 * c] + fx * s, X[3 * c + 1] + fy * s, X[3 * c + 2] + fz * s], free);
        X[3 * c] = q[0]; X[3 * c + 1] = q[1]; X[3 * c + 2] = q[2];
      }
    }
    for (let c = 0; c < NC; c++) P[c] = [X[3 * c], X[3 * c + 1], X[3 * c + 2]];
  };
  relax(160, true, 0.05);
  // give each group of copies in a multi-organelle place its own organelle
  const together = new Map();
  TOGETHER.forEach((g, gi) => g.split(/\s+/).forEach(t => { const c = CP(t); if (c !== undefined) together.set(c, gi); }));
  for (const pl of Object.keys(multi).map(Number)) {
    const cs = [];
    for (let c = 0; c < NC; c++) if (cPlace[c] === pl) cs.push(c);
    const par = new Map(cs.map(c => [c, c]));
    const find = x => { while (par.get(x) !== x) x = par.get(x); return x; };
    const join = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) par.set(ra, rb); };
    for (let e = 0; e < eu.length; e++) if (cPlace[eu[e]] === pl && cPlace[ev[e]] === pl) join(eu[e], ev[e]);
    const byG = new Map();
    for (const c of cs) if (together.has(c)) { const g = together.get(c); if (byG.has(g)) join(byG.get(g), c); else byG.set(g, c); }
    const groups = new Map();
    for (const c of cs) { const r = find(c); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(c); }
    const gl = [...groups.values()].sort((x, y) => y.length - x.length);
    const used = new Set(), list = multi[pl];
    for (const g of gl) {
      const cen = v3.mul(g.reduce((s, c) => v3.add(s, P[c]), [0, 0, 0]), 1 / g.length);
      let best = -1, bd = Infinity;
      list.forEach((o, i) => { const d = v3.len(v3.sub(o.c, cen)) + (used.has(i) ? 10 : 0); if (d < bd) { bd = d; best = i; } });
      used.add(best);
      g.forEach(c => { inst[c] = best; P[c] = v3.add(list[best].c, v3.mul(randDir(), 0.02)); });
    }
  }
  relax(220, false, 0.03);
  // ER proteins sit on the sheets, not in the holes between them: move each to the nearest sheet point
  for (let c = 0; c < NC; c++) {
    if (cPlace[c] !== K.er) continue;
    const dir0 = v3.norm(v3.sub(P[c], nuc.c));
    let best = null, bd = Infinity;
    for (let k = 0; k < er.r.length; k++) {
      for (let t = 0; t < 160; t++) {
        const jit = t ? v3.norm(v3.add(dir0, v3.mul(randDir(), 0.02 + 0.004 * t))) : dir0;
        if (CELL.erMask(jit, k) < 0.3) continue;
        const q = v3.add(nuc.c, v3.mul(jit, er.r[k])), dd = v3.len(v3.sub(q, P[c]));
        if (dd < bd) { bd = dd; best = q; }
        break;
      }
    }
    if (best) P[c] = best;
  }
  // nuclear pore proteins sit in two neighbouring pores, each at its depth
  const poreCs = [];
  for (let c = 0; c < NC; c++) if (cPlace[c] === K.ne && cHint[c].startsWith('pore')) poreCs.push(c);
  let usePores = [];
  if (poreCs.length) {
    const cen = v3.norm(poreCs.reduce((s, c) => v3.add(s, v3.sub(P[c], nuc.c)), [0, 0, 0]));
    const ord = CELL.pores.map((d, i) => [v3.dot(d, cen), i]).sort((x, y) => y[0] - x[0]);
    usePores = [ord[0][1], ord[1][1]];
    poreCs.forEach((c, k) => {
      const d = CELL.pores[usePores[k % 2]], t = perp(d), b = v3.cross(d, t), a = (k >> 1) * 2.1 + (k % 2) * 0.7;
      const depth = cHint[c] === 'pore-in' ? -0.02 : cHint[c] === 'pore-out' ? 0.02 : 0;
      P[c] = v3.add(v3.add(nuc.c, v3.mul(d, nuc.r + depth)), v3.add(v3.mul(t, 0.013 * Math.cos(a)), v3.mul(b, 0.013 * Math.sin(a))));
    });
  }
  for (let c = 0; c < NC; c++) { pos[3 * c] = P[c][0]; pos[3 * c + 1] = P[c][1]; pos[3 * c + 2] = P[c][2]; }
  return { pos, inst, pores: usePores };
}
// what the layout depends on: the copies, their places and hints, the links, the groups and the cell's organelles
// (fractions rounded to 5 places: browsers' sin and cos may differ in the last digit, and that must not count as a change)
function layoutSig() {
  const { NC, cPlace, cHint, eu, ev, iu, iv } = NET, txt = JSON.stringify([NC, cPlace, cHint, eu, ev, iu, iv, TOGETHER,
    CELL.mitos, CELL.lysos, CELL.endos, CELL.peroxs, CELL.pores, CELL.mts].map(a => (a && a.length !== undefined ? Array.from(a) : a)),
    (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(5) : v));
  let h = 0x811c9dc5;
  for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16) + ':' + txt.length;
}
// written by node packages/spatial/src/layout.mjs (never by hand): positions as Float32, organelle per copy as Int32, little-endian base64
const LAYOUT_DATA = {"sig":"4c408f15:13025","by":"Chromium 158.0.8127.36","pos":"AjTwuk/jfT4stHe/sykGv+etq74DGEo/rnCsvTw/Bj5D3H6/zeOyvpHkO7+/zNK+vlKYPnfo0L7JlYS+tNVMP3RzC79HAFu+2nJAPzQ1E78dx4K+nkypPosV274DE4a+yZ0pvg9XVD+NA16+W7aMO8X1aT51nWa/A/7JvGQ1wj7m5CO/0aQtPfbFiT6TY2K/SB6gva43AT6t4Wy/IGPzvkDDnr73Dj4/9goKv/n0Kz9/6nq9B4n4vs1nMj/U+o6991cHPY84HL1Ig/k+D7tDPXgZer3Vurg9Hwb2vp0IMT/jYA6+d+kJv36ILD+Rdvi7mVxAvutIQz8QtmK+f4x9vpBHQD85Qma+inmhvq/MOz8+Hmu+/ozCvmHgNz/kK1a+UN6LvtJ+QT/AHi6+dearvglhPT9Suyy+iU85v3MckT5tdw4/x6Q5v7sfcD4c7xU/tlbSvmTSJj8yGsW+Xj6VPDtc/j0kP+6+rm7gvsgJKj9wr6W+qPjrvrUGLD8D2Ym+KR/TPGqLJj5riGu/c6uMPa5nXD43LWe/VIfkPZ5yfT6oQGO/x5iVvnpwob6zr1G/WVeDviGkuL72vU2/Cl67vsH2LL+rI7y+oYuNPlJx5L6Is3y+CJQ5Pz4PBb9VTVy+p82xPriI075aEWC++0r6vqo4JL9bWqW+49vdvv5xKL8eU7G+R/wHv3vWIr/E14y+xHFJvd8pQj6/e2m/UgHgvAM5OD57kla/0/O7O5owBj7S2Fm/+t0RPQhJJD6sNE+/UT3TPHR/BD6DBjy/uuKuPFBS7D2vMiu/AIRyvNn+brw668y9mZO0O/qTZj7exFK/AS9APU9IQT7kXC+/+mA+PSLLRD7GoD6/Tm6/PTL+Ej4ekCa/I8T6PXg11D1H1xi/zFB8PeilFz5LSxm/e7KHvfGTBz5UMVm/74CNvRkmqD1K8VC/Od69vdHjWD1T2lq/yYErvy9t0L0iR6C9mggivw1NzruhzDI+c9YTv4izL77or6W+627Ivt3kUr7+6gO/cYuIvnpLS76A4T+/JpXkviupVj3B/dE+HkHyvnLxvj3wvL8+vMTQvs5kjL6yHi0/KurevsyPir5XOyA/tG6svkwweL6bdSE/LsWIvvFzV751thY/50dEvn2mN76drwk/KpZzvnroXb6a5wg/VbTGvRuoE772tQM/SHRZvQFRJ77ifvY+izB0O+Z1lL3R/xU+9JXPvS92Qr4q9vM+S5pNvG6W373zB0A+ROipvNHkxL3tBAI/4n4uPR8KtL1GmAk//vS8PSvtgL3Tag4/07YTPq/1Qb1JuwY/ET2aPQ/CLjwoggc/a4AKPnq55jvTqQs/6pJ1PX4KHD0UNvU+P0yxvE5TYbzrfC4+e2HKPd1zo7yZIO4+b96bPaXroL2yEvA+ScsJPuojpzzNkeU+ZhgUPtnvVL1XQec+o4OpPrL5Vz7AWYM+BqO9PnxSaz42jFU+mhe0PlbHYz7SbCA+uX+zPvpFNT5WUkk+tzGHvlC7q746iu4+6dZCvvk1ab6xBxc/L1xsPvPVer5I+Q8/tR+sPpemrb65/Qo/tX4qPnZKiT5wJ+a+bo5CPq6TnD4S4c2+3p80PiDHsj67q76+/8WOvvgggL5BbQe/EKqsPdmc/b5XDg4+LoSdvUXbAL/XrPs+eJThPaIC/b4ylag95b0wvWOy2L7UsAA/SqSFPI86iTxtGwg/kMaavRbS/rxNoAQ/xqyevb/Qr72mfw0/OX1mvGHgMb3+Lg8/rqx7vsh9N74WTnS+gbusvluYML4yUwm/UEPuvqJQ2b4YHy2+BlKAviP+Nb7XPp6+LFhSvlXYIb48Xke+AwTivqi5576qe/29JIeCvnRNdb41Gy6++jhxvT+rz701CQc+QHhKvqufN76pmRk/hCGsvUXzs73HlqU95KzevDf3sD2ByWI9991HvJ05xL0ToMI9vwQwvAuy0LyiB9E9l1WGvZBuGb3o8t69x2CzvWrA9LzAIUi95FlsvDA62bxOaRe9VOUevFK0Kr25/Bc9zKJePahCSLzh8Hg960rdvNy5PL3bX2A+br+oPstyVT2jSVe7lvesPgdVDT5QKqQ+kBMvPbgfhLowYQg+DYV3vvWvYz487AA/x485vm+/3j1zJ2Q+Bs1aPZ67Rb3MAC69v5S4vK1UpryxRgA/UDktPev2n71knsm97yqGPbELm7wdv8m9iP9Pvh3asz0Rb6w7EqIrvsMzBT7xSaC70oAivuNn9D3MoGY9GUyovrkBv710aRG+/CyovsHWHL0YHwS++n61vgwSlL3gVES+A2OfvmfIbr1PgGa+j2SIvsuwvL3ki4G+L1ORvpa6FL5lvk++vyZbvmMwEr7psIi+HxO8vjtsf72L5Iy+9/phvmlUa75HnFu+7Y3AvbhDxz1nRU65KP3JvRUCiD2hcjQ9hkCvvN2snz2uoSi91x9cvVbCCD207SC8b+dSu8we9DzlsVE8oLFZvZPHCT5rGqY8CJWHvvHJP76quJa+KbjDvqkqb70Be4S+nC2Gvm5lIb6Ya5S+/4/HvhXxNr0rrJG+vwh4vmR6K75GlZa+TMnDvjqQhr3NaJO+xfSLvoZlSr6xT56+hj+cvkuAhz5ngZq93rAwPiu8bL0X7jS+GutHPvGIub0Q6Q6+HBG1vs7WfD5ixme99DqgvsHsiD7o9Ae+kJ2Nvs5tnz5i2vq9eVm2vs6mtj6N0FG+E8aevk7uxT60IUm+ihO/vrV9nz6Amgi+XnCDvgtPOr4SU+O+aZJivt0rQr7J6+a+GD/CvoPWoD57WYG+pzx/O+W1Iz77Ruq+ely4vdg5JD7gLtq+rOvju74NST5soOO+t/qovm7lpz6hFZK+aTzLvtS1iD7dZUS+uLjBvnOAjz4nzJi+HJ+oPosn8zuwYq08nBCpPsz8HDxWwXg8+HCpPm8UWjwnOBY8Sea7PnY9xT1GdZc+7wbGPQP8Sj60iMu+KijOPcFxcD4VZ5u+w+UTPnA7WD4bD9a+GQBpPekYJT7zud++on2RPhGSSr1yx8i96C+rPoGiery/xv68uwOJPh2spr3gwB++FsyPPikxz7yrfge+hCuLPoDu9r0jcWe9I3KIPoHsCb7csJe9r2+vvpXWOT0PIpU+o8F4PtgHvD7E+bw+8UqKPkflrD6ZzdQ+qrOOPubcrT4CQJ4+Hn2EPscVoD7tebQ+XVhVPpvOpD6wocY+EfOMPnRCOj4EMNM+bmxuPgYMOD6IkOQ+PryIPgIb9z11SPQ+Zg6dPg52Dj4Yn+E+CqmfPveczD3cOrk+lLGaPj+uLz4eK7I+bzjaPtQhnT5jQG2+a736PkIdrT6IW3e+KvDxPrfumj6hcVO+Qn3tPmgkmz64Y4m+boHjPnVmuD6gGmm+59PUPoynzj6EwT++bNTiPrZ/0j7GSzy+Z5XrPj1huj4QKEm+pSncPiwCyD4P2SW+R/PcPguFsz56Sku+nNnvPiwsd75No+Y+m20DP61adb5s2ts+LQrzPgD+k77PX+Y+w5Qavn1Vob4lcxI/evoXviv2gb6asxQ/fWgGvve0or74URk/gLUKvihRg75YoBs/uMAkvmdLjr4omxo/PiQavmTuQ74nNBw/THWTPlTGNj7mO5Q+V1z6vQuBnb7deRI/xpeqPqS2Cz7KUn8+ydx9Ptwwnr6thww/2VwQvnUvYL7q0CM/n2VmPt+Lub7ImRA/+Wo4vsLqOL5qkyc/j+E+vkh2ab7OOSI/c7sVvn1zUr56YxQ/6IabvlUF6DvgBKI+EEY+PrV+mr7s0Ag/IlkqPkKGh77WYRE/JVooPdzXUr6REKU+gB+QPvhyw77RVgQ/j0ZZPqDUmL6srRk/ChGGPoZQhzxjJyK/1YqAvnQEST5hgg8/9WFOvlvrRj4S8BI/RINWvu1bGz7lQAs/1qkuvgKmSj5VXAg/k1ZVvmr8cz6iQQs/CkNLvqyUXj4cM/0+SnQEvw6Qtz11Ias+G5RZvpDXLT5bGvw+6DcAvxrRHz1iprc+dTeCvm2/Nz4IiwI/ADNMvkw0OT0D7Sk/AvBZvmOizT3KWi4/WzKvvPqusD43tRi/7XqBvQ3YwD4HLxW/mH4jvMZuvz4bjw2/M6ODvOmE2T5BvA+/lznOPmdJbD5a4gI/ed27PszCiz6A3Po+qK1hurCu2T6xUh+/x/lWvatA2T6QlRu/KxHWPBPfxT7lOxm/+phsvkg4S77JrS+/u0+jvuq2w77/9kS/04GCvsxigr74TjO/1bKIvn/zYr509SG/DLqOvo4ib75RUSS/kjTjvTFDBr8RawM/17yDvbYXBb8RnAY/uaWpvUN7875+5wU/eivPvac4/74IKAU/XWm2vfD4Ab+GMwg/cydvPli1Sj7T2bQ++ll0PkvNfj77rr0+LtdOPknQaj5siZs+XMpGPoZUkj7Yq5E+TMynPl52Yz4FPug+WSaUPuLHhT7NFt4+6Jbkvl7gJD/se02+9djMvm+ZJz9fEXK+PxnTvhC4Kj8diCG+","inst":"/////////////////////wUAAAD//////////wUAAAD//////////wMAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////wUAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8FAAAA/////////////////////////////////////wIAAAD//////////////////////////////////////////////////////////////////////////wUAAAD/////////////////////////////////////////////////////////////////////BgAAAP//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgAAAAYAAAAGAAAABgAAAAUAAAAFAAAABQAAAAUAAAAFAAAABQAAAP////8FAAAA/////wAAAAAFAAAAAAAAAAUAAAAFAAAABQAAAP////8AAAAAAAAAAP////8AAAAAAAAAAAIAAAAGAAAABgAAAAYAAAAGAAAABgAAAAYAAAD/////BgAAAP////8GAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAAAAAAAAAAADAAAAAwAAAAMAAAAEAAAA/////wQAAAAEAAAABAAAAAIAAAACAAAAAgAAAAIAAAACAAAA////////////////////////////////////////////////","pores":[33,25]};
const LAYOUT = (() => {
  const D = LAYOUT_DATA, bin = (b64, T) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new T(u.buffer); };
  if (D && D.sig === layoutSig()) {
    const pos = bin(D.pos, Float32Array), inst = bin(D.inst, Int32Array);
    if (pos.length === NET.NC * 3 && inst.length === NET.NC) return { pos, inst, pores: D.pores.slice() };
  }
  return solveLayout();
})();

// positions of the copies, plus their direction and distance from the cell centre
const POS = LAYOUT.pos;
NET.D = new Float32Array(NET.NC * 3); NET.R = new Float32Array(NET.NC);
for (let c = 0; c < NET.NC; c++) {
  const x = POS[3 * c], y = POS[3 * c + 1], z = POS[3 * c + 2], r = Math.hypot(x, y, z) || 1;
  NET.R[c] = r; NET.D[3 * c] = x / r; NET.D[3 * c + 1] = y / r; NET.D[3 * c + 2] = z / r;
}
const cpos = c => [POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]];
function nodePos(c, h, out) { return out.set(POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]); }
const latLonOf = p => { const r = v3.len(p) || 1; return [Math.asin(clamp(p[1] / r, -1, 1)) / D2R, Math.atan2(-p[2] / r, p[0] / r) / D2R]; };
const PLACE_COL = PLACES.map(p => p[3]);
const placeCss = k => 'rgb(' + PLACE_COL[k].map(v => Math.round(v * 255)).join(',') + ')';

// -------------------------------------------------------------- curves --
// the centre of the shape a copy sits on, so lines along a membrane bulge with it
function shapeCentre(c) {
  const pl = NET.PK[NET.cPlace[c]], i = LAYOUT.inst[c];
  if (pl === 'nuc' || pl === 'nucl' || pl === 'ne' || pl === 'er' || pl === 'golgi') return CELL.nuc.c;
  if (pl === 'mito') return CELL.mitos[i].c;
  if (pl === 'lyso') return CELL.lysos[i].c;
  if (pl === 'endo') return CELL.endos[i].c;
  if (pl === 'perox') return CELL.peroxs[i].c;
  if (pl === 'pm' || pl === 'ext' || pl === 'cytosk') return [0, 0, 0];
  return null;
}
function bezier(p0, p1, p2, n) {
  const out = new Float32Array((n + 1) * 3);
  for (let k = 0; k <= n; k++) {
    const t = k / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    for (let j = 0; j < 3; j++) out[3 * k + j] = a * p0[j] + b * p1[j] + c * p2[j];
  }
  return out;
}
// Catmull-Rom through a few points
function spline(pts, n) {
  const out = new Float32Array((n + 1) * 3), m = pts.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = k / n * m, i = Math.min(m - 1, Math.floor(u)), t = u - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(m, i + 2)];
    for (let j = 0; j < 3; j++) {
      out[3 * k + j] = 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t);
    }
  }
  return out;
}
const inNucleus = c => { const k = NET.PK[NET.cPlace[c]]; return k === 'nuc' || k === 'nucl'; };
// an interaction: a gentle curve that follows the membrane both proteins sit on
function edgeCurve(a, b, n) {
  const pa = cpos(a), pb = cpos(b), mid = v3.lerp(pa, pb, 0.5), L = v3.len(v3.sub(pb, pa));
  const ca = shapeCentre(a), cb = shapeCentre(b);
  let ctr = null;
  if (ca && cb && ca === cb) ctr = ca;
  else if (NET.cPlace[a] === NET.cPlace[b] && ca) ctr = ca;
  if (!ctr) return bezier(pa, mid, pb, n);
  let off = v3.sub(mid, ctr);
  if (v3.len(off) < 1e-4) off = perp(v3.norm(v3.sub(pb, pa)));
  return bezier(pa, v3.add(mid, v3.mul(v3.norm(off), L * 0.2)), pb, n);
}
// the nuclear pore nearest to a trip into or out of the nucleus
function poreFor(outside, inside) {
  const nc = CELL.nuc.c;
  let best = 0, bd = Infinity;
  CELL.pores.forEach((d, i) => {
    const p = v3.add(nc, v3.mul(d, CELL.nuc.r)), s = v3.len(v3.sub(p, outside)) + v3.len(v3.sub(p, inside));
    if (s < bd) { bd = s; best = i; }
  });
  return CELL.pores[best];
}
// the way a protein travels between two of its places: through a nuclear pore
// when it enters or leaves the nucleus, otherwise a simple arc
function travelCurve(a, b, n) {
  const pa = cpos(a), pb = cpos(b), ia = inNucleus(a), ib = inNucleus(b);
  const ka = NET.PK[NET.cPlace[a]], kb = NET.PK[NET.cPlace[b]];
  if (ia !== ib && ka !== 'ne' && kb !== 'ne') {
    const out = ia ? pb : pa, inn = ia ? pa : pb, d = poreFor(out, inn), nc = CELL.nuc.c, r = CELL.nuc.r;
    const po = v3.add(nc, v3.mul(d, r + 0.06)), pi = v3.add(nc, v3.mul(d, r - 0.05));
    return spline(ia ? [pa, pi, po, pb] : [pa, po, pi, pb], n);
  }
  const mid = v3.lerp(pa, pb, 0.5), L = v3.len(v3.sub(pb, pa));
  let off = mid;
  if (v3.len(off) < 1e-3) off = perp(v3.norm(v3.sub(pb, pa)));
  return bezier(pa, v3.add(mid, v3.mul(v3.norm(off), L * 0.18)), pb, n);
}
const linkCurve = (a, b, n) => (NET.cProt[a] === NET.cProt[b] ? travelCurve(a, b, n) : edgeCurve(a, b, n));
const isIdentity = (a, b) => NET.cProt[a] === NET.cProt[b];

// tubes along curves, for highlighted paths and partners
function tubeGeometry(pairs, radius, hops, seed) {
  const sides = 8, rng = mulberry(seed || 1);
  const curves = pairs.map(([u, v]) => linkCurve(u, v, isIdentity(u, v) ? 40 : 18));
  const SJ = 10, SK = 6, joints = [];
  if (hops) {
    joints.push([pairs[0][0], hops[0], 0]);
    pairs.forEach(([, v], e) => joints.push([v, hops[e], 1]));
  }
  let nv = 0, ni = 0;
  for (const a of curves) { const m = a.length / 3; nv += m * sides; ni += (m - 1) * sides * 6; }
  nv += joints.length * (SK + 1) * (SJ + 1); ni += joints.length * SK * SJ * 6;
  const pos = new Float32Array(nv * 3), aT = new Float32Array(nv), aHop = new Float32Array(nv), aRv = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), tmp = new THREE.Vector3();
  curves.forEach((a, e) => {
    const m = a.length / 3, rv = rng(), hop = hops ? hops[e] : 1, base = vo;
    N.set(0, 0, 0);
    for (let k = 0; k < m; k++) {
      const k0 = Math.max(0, k - 1), k1 = Math.min(m - 1, k + 1);
      T.set(a[3 * k1] - a[3 * k0], a[3 * k1 + 1] - a[3 * k0 + 1], a[3 * k1 + 2] - a[3 * k0 + 2]).normalize();
      if (N.lengthSq() < 0.5) { tmp.set(Math.abs(T.y) < 0.9 ? 0 : 1, Math.abs(T.y) < 0.9 ? 1 : 0, 0); N.crossVectors(T, tmp).normalize(); }
      else { N.addScaledVector(T, -N.dot(T)).normalize(); }  // carried along the curve, so the tube does not twist
      B.crossVectors(T, N);
      for (let j = 0; j < sides; j++) {
        const ang = 2 * Math.PI * j / sides, c = Math.cos(ang) * radius, s = Math.sin(ang) * radius;
        pos[3 * vo] = a[3 * k] + c * N.x + s * B.x; pos[3 * vo + 1] = a[3 * k + 1] + c * N.y + s * B.y; pos[3 * vo + 2] = a[3 * k + 2] + c * N.z + s * B.z;
        aT[vo] = k / (m - 1); aHop[vo] = hop; aRv[vo] = rv; vo++;
      }
    }
    for (let k = 0; k < m - 1; k++) for (let j = 0; j < sides; j++) {
      const a0 = base + k * sides + j, a1 = base + k * sides + (j + 1) % sides;
      idx[io++] = a0; idx[io++] = a1; idx[io++] = a1 + sides; idx[io++] = a0; idx[io++] = a1 + sides; idx[io++] = a0 + sides;
    }
  });
  const jr = radius * 1.15;
  for (const [i, hop, t] of joints) {
    const cx = POS[3 * i], cy = POS[3 * i + 1], cz = POS[3 * i + 2], base = vo;
    for (let a = 0; a <= SK; a++) {
      const th = Math.PI * a / SK;
      for (let b = 0; b <= SJ; b++) {
        const ph = 2 * Math.PI * b / SJ;
        pos[3 * vo] = cx + jr * Math.sin(th) * Math.cos(ph); pos[3 * vo + 1] = cy + jr * Math.cos(th); pos[3 * vo + 2] = cz + jr * Math.sin(th) * Math.sin(ph);
        aT[vo] = t; aHop[vo] = hop; aRv[vo] = 0; vo++;
      }
    }
    for (let a = 0; a < SK; a++) for (let b = 0; b < SJ; b++) {
      const q0 = base + a * (SJ + 1) + b, q1 = q0 + SJ + 1;
      idx[io++] = q0; idx[io++] = q1; idx[io++] = q0 + 1; idx[io++] = q0 + 1; idx[io++] = q1; idx[io++] = q1 + 1;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  g.setAttribute('aHop', new THREE.BufferAttribute(aHop, 1));
  g.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

// ----------------------------------------------------------------- shaders --
// presence of a copy while moves are under way: rest-only copies fade out,
// copies that only exist after a move fade in
const GLSL_COMMON = `
uniform float uScen[8];
float presence(float sc, float md) {
  if (sc < 0.5) return 1.0;
  float s = uScen[int(sc - 0.5)];
  return (md > 1.5 && md < 2.5) ? s : 1.0 - s;
}
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  if (x < 0.78) return mix(c1, c2, (x - 0.45) / 0.33);
  return mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 multiCol(float m) {
  return m < 1.5 ? vec3(0.42, 0.50, 0.62) : m < 2.5 ? vec3(1.0, 0.74, 0.22) : vec3(0.22, 0.90, 0.78);
}`;
function nodeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + `
attribute float aIdx, aProt, aRand, aPlace, aDeg, aMulti, aScen, aMode, aFocus, aSize;
uniform float uReveal, uWPlace, uWDeg, uWMulti, uFocus, uPathProg, uIso, uSel, uAlpha, uScale, uPx, uProxOn;
uniform vec4 uProx;
uniform vec3 uPal[13];
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vec3 col = vec3(0.86, 0.92, 1.0);
  col = mix(col, uPal[int(aPlace + 0.5)], uWPlace);
  col = mix(col, degRamp(aDeg), uWDeg);
  col = mix(col, multiCol(aMulti), uWMulti);
  float pres = presence(aScen, aMode);
  float gone = step(2.5, aMode) * (1.0 - pres);
  col = mix(col, vec3(1.0, 0.25, 0.18), clamp(gone * 4.0, 0.0, 1.0));
  float onPath = step(0.5, aFocus);
  float reached = onPath * clamp((uPathProg - aFocus + 1.35) / 0.35, 0.0, 1.0);
  float bright = mix(1.0, 0.24 + reached * 1.4, uFocus);
  float inProx = 1.0 - smoothstep(uProx.w * 0.94, uProx.w, distance(position, uProx.xyz));
  bright *= mix(1.0, 0.22 + 1.3 * inProx, uProxOn);
  float iso = uIso < -0.5 ? 1.0 : (abs(aPlace - uIso) < 0.5 ? 1.0 : 0.12);
  float sel = 1.0 - step(0.5, abs(aProt - uSel));
  float reveal = clamp((uReveal * 1.12 - aRand) / 0.12, 0.0, 1.0);
  vCol = col * bright; vRing = sel;
  vA = reveal * iso * uAlpha * clamp(pres + gone, 0.0, 1.0) * smoothstep(0.0, 0.15, pres);
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = max(aSize * uScale * att * (1.0 + sel * 1.2) * (1.0 + 0.6 * uFocus * reached) * (1.0 + 0.5 * uProxOn * inProx), uPx > 0.0 ? 1.6 : 0.0);
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA, vRing;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.30, d);
  float ring = vRing * smoothstep(0.5, 0.44, d) * (1.0 - smoothstep(0.38, 0.30, d));
  gl_FragColor = vec4(vCol + vec3(0.5, 0.9, 1.0) * ring * 1.5, vA * max(core, ring));
}`,
  });
}
// interactions: lines coloured by the place where they happen, white across a boundary
function routeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_COMMON + `
attribute float aT, aRv, aPlA, aPlB, aScA, aMdA, aScB, aMdB;
attribute vec3 aCol;
uniform float uReveal, uAlpha, uWPlace, uIso, uFocus, uProxOn;
uniform vec3 uBase;
varying vec3 vCol; varying float vA;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float g = clamp((uReveal - aRv * 0.75) / 0.25, 0.0, 1.0);
  float vis = step(0.0001, g) * step(aT, g + 0.0005);
  vec3 col = mix(uBase, aCol, uWPlace);
  float pa = presence(aScA, aMdA), pb = presence(aScB, aMdB);
  // a lost interaction flashes red as it fades
  float restA = (aScA > 0.5 && (aMdA < 1.5 || aMdA > 2.5)) ? 1.0 - pa : 0.0;
  float restB = (aScB > 0.5 && (aMdB < 1.5 || aMdB > 2.5)) ? 1.0 - pb : 0.0;
  col = mix(col, vec3(1.0, 0.2, 0.14), clamp(max(restA, restB) * 3.0, 0.0, 1.0));
  float iso = uIso < -0.5 ? 1.0 : ((abs(aPlA - uIso) < 0.5 || abs(aPlB - uIso) < 0.5) ? 1.0 : 0.05);
  vCol = col;
  vA = vis * uAlpha * pa * pb * iso * (1.0 - 0.75 * uFocus) * (1.0 - 0.6 * uProxOn);
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA;
void main() { gl_FragColor = vec4(vCol, vA); }`,
  });
}
// identity links: dotted lines between the copies of one protein
function idMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + `
attribute float aT, aLen, aPlA, aPlB, aScA, aMdA, aScB, aMdB, aProt;
uniform float uReveal, uAlpha, uIso, uSel, uFocus;
varying float vA, vD;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  float vis = step(aT, uReveal + 0.0005) * step(0.0001, uReveal);
  float iso = uIso < -0.5 ? 1.0 : ((abs(aPlA - uIso) < 0.5 || abs(aPlB - uIso) < 0.5) ? 1.0 : 0.08);
  float sel = 1.0 - step(0.5, abs(aProt - uSel));
  vD = aT * aLen * 70.0;
  vA = vis * uAlpha * presence(aScA, aMdA) * presence(aScB, aMdB) * iso * (1.0 - 0.7 * uFocus) * (1.0 + sel);
}`,
    fragmentShader: `
varying float vA, vD;
void main() {
  if (fract(vD) > 0.55) discard;
  gl_FragColor = vec4(1.0, 0.88, 0.62, min(vA, 1.0));
}`,
  });
}
// signals and paths: teal, and see-through (fade) so the cell shows through them
const SIG = [0.22, 0.90, 0.78], SIG_A = 0.6, SIG_DOT = [0.36, 1.0, 0.88];
function highlightMaterial(color, stepped, spread, fade) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uProg: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(...color) },
      uStepped: { value: stepped ? 1 : 0 }, uSpread: { value: spread || 0 }, uK: { value: fade || 1 } },
    transparent: true, depthWrite: false,
    vertexShader: `
attribute float aT, aHop, aRv;
uniform float uProg, uStepped, uSpread;
varying float vT, vG;
void main() {
  vT = aT;
  vG = uStepped > 0.5 ? clamp(uProg - aHop + 1.0, 0.0, 1.0) : clamp((uProg - aRv * uSpread) / (1.0 - uSpread), 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
uniform float uAlpha, uK; uniform vec3 uColor;
varying float vT, vG;
void main() {
  if (vT > vG + 0.0005) discard;
  float head = (1.0 - smoothstep(0.0, 0.05, vG - vT)) * step(vG, 0.999);
  gl_FragColor = vec4(uColor * (1.0 + head * 1.4), uAlpha * mix(uK, 1.0, head));
}`,
  });
}
// translucent organelle skins, lit from the viewer's side with a bright rim
// kind 'er' and 'mito' draw all their copies as one mesh (v137): each vertex carries its geometry's own coordinates (aO) and its
// copy's number (aP: the ER sheet's k, the mitochondrion's length), which the uniforms uK and uLen held for one copy each
function shellMaterial(rgb, a0, a1, kind) {
  const defs = kind === 'er' ? '#define ER\n' : kind === 'mito' ? '#define MITO\n' : '', own = !!kind;
  return new THREE.ShaderMaterial({
    uniforms: { uL: { value: new THREE.Vector3(0, 0, 1) }, uA: { value: 1 }, uK: { value: 0 }, uLen: { value: 1 },
      uG: { value: new THREE.Vector3(...CELL.gdir) } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: (own ? 'attribute vec3 aO; attribute float aP; varying float vP;\n' : '') + `varying vec3 vN, vW, vO;
void main() { vO = ${own ? 'aO' : 'position'};${own ? ' vP = aP;' : ''} vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: defs + (own ? 'varying float vP;\n' : '') + `uniform vec3 uL, uG; uniform float uA, uK, uLen; varying vec3 vN, vW, vO;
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
  gl_FragColor = vec4(col, a * uA);
}`,
  });
}
function actorMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 1 }, uPx: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec3 aCol; attribute float aA;
uniform float uScale, uPx; varying vec3 vCol; varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vCol = aCol; vA = aA;
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = 13.0 * uScale * att;
}`,
    fragmentShader: `varying vec3 vCol; varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.30, 0.18, d), glow = pow(1.0 - d * 2.0, 2.0);
  gl_FragColor = vec4(mix(vCol, vec3(1.0), core * 0.6), vA * max(core, glow * 0.7));
}`,
  });
}
function bubbleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN, vW; void main() { vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uA; varying vec3 vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(n, v)), 3.0);
  gl_FragColor = vec4(vec3(0.35, 1.0, 0.75) * (0.10 + 0.9 * rim), uA);
}`,
  });
}

// ------------------------------------------------------------------- scene --
const GL = {};
// organelles appear in this order in the story; each copy's place belongs to one of them
const ORGS = ['Plasma membrane', 'Nucleus', 'Nucleolus', 'Endoplasmic reticulum', 'Golgi apparatus', 'Mitochondria', 'Lysosomes', 'Endosomes and vesicles', 'Peroxisomes', 'Cytoskeleton'];
const ORG_OF_PLACE = { ext: 0, pm: 0, cyto: -1, cytosk: 9, nuc: 1, nucl: 2, ne: 1, er: 3, golgi: 4, mito: 5, lyso: 6, endo: 7, perox: 8 };
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
  Object.assign(GL, { renderer, scene, camera, canvas });
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  GL.orgMats = ORGS.map(() => []);
  GL.orgAnchor = [];
  const statics = [];   // (meshes that never move: their matrices made once, not walked every frame)
  const addMesh = (geo, mat, org, order) => {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order || 1;
    GL.world.add(m);
    GL.orgMats[org].push(mat);
    statics.push(m);
    return m;
  };
  const Q = new THREE.Quaternion(), V = new THREE.Vector3(), Q0 = new THREE.Quaternion(), V1 = new THREE.Vector3(1, 1, 1);
  // the copies of one organelle as one geometry (v137: 148 draws became about a dozen): each copy's geometry carried to its place,
  // its normals turned with it; `own`: also the geometry's own coordinates (aO) and the copy's number k (aP) for the ER and the
  // mitochondria shaders. Copies overlap in a fixed order (they are see-through and write no depth, so it hardly shows)
  const mergeCopies = (list, own) => {
    let nv = 0, ni = 0;
    for (const c of list) { nv += c.geo.attributes.position.count; ni += c.geo.index ? c.geo.index.count : c.geo.attributes.position.count; }
    const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), O = own ? new Float32Array(nv * 3) : null, K = own ? new Float32Array(nv) : null;
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), mtx = new THREE.Matrix4(), nmx = new THREE.Matrix3(), v = new THREE.Vector3();
    let vo = 0, io = 0;
    for (const c of list) {
      const pa = c.geo.attributes.position, na = c.geo.attributes.normal;
      mtx.compose(c.pos, c.quat || Q0, c.scale || V1); nmx.getNormalMatrix(mtx);
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i);
        if (O) { O[3 * (vo + i)] = v.x; O[3 * (vo + i) + 1] = v.y; O[3 * (vo + i) + 2] = v.z; K[vo + i] = c.k; }
        v.applyMatrix4(mtx); P[3 * (vo + i)] = v.x; P[3 * (vo + i) + 1] = v.y; P[3 * (vo + i) + 2] = v.z;
        v.fromBufferAttribute(na, i).applyMatrix3(nmx).normalize(); Nn[3 * (vo + i)] = v.x; Nn[3 * (vo + i) + 1] = v.y; Nn[3 * (vo + i) + 2] = v.z;
      }
      if (c.geo.index) for (let i = 0; i < c.geo.index.count; i++) I[io++] = c.geo.index.getX(i) + vo;
      else for (let i = 0; i < pa.count; i++) I[io++] = vo + i;
      vo += pa.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    if (own) { g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aP', new THREE.BufferAttribute(K, 1)); }
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  };
  const nucP = new THREE.Vector3(...CELL.nuc.c);
  const { nuc, nucl, gdir, er, golgi } = CELL;
  // plasma membrane
  const pmGeo = new THREE.SphereGeometry(1, 128, 80);
  pmGeo.scale(...CELL.pm); pmGeo.computeVertexNormals();
  GL.globeMat = shellMaterial('0.35, 0.75, 0.95', 0.02, 0.40);
  addMesh(pmGeo, GL.globeMat, 0);
  GL.orgAnchor[0] = [0.52, 0.72, 0.36];
  // nucleus, with pores in its envelope
  const nm = addMesh(new THREE.SphereGeometry(nuc.r, 96, 64), shellMaterial('0.66, 0.54, 1.0', 0.045, 0.5), 1);
  nm.position.set(...nuc.c);
  {
    const tor = new THREE.TorusGeometry(0.0125, 0.0035, 6, 14), np = tor.attributes.position.count;
    const P = new Float32Array(np * 3 * CELL.pores.length), Nn = new Float32Array(np * 3 * CELL.pores.length), I = [];
    const ti = tor.index.array, mtx = new THREE.Matrix4(), nmx = new THREE.Matrix3();
    CELL.pores.forEach((d, k) => {
      Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V.set(...d));
      mtx.compose(new THREE.Vector3(...v3.add(nuc.c, v3.mul(d, nuc.r))), Q, new THREE.Vector3(1, 1, 1));
      nmx.getNormalMatrix(mtx);
      const pv = new THREE.Vector3();
      for (let i = 0; i < np; i++) {
        pv.fromBufferAttribute(tor.attributes.position, i).applyMatrix4(mtx); P.set([pv.x, pv.y, pv.z], 3 * (k * np + i));
        pv.fromBufferAttribute(tor.attributes.normal, i).applyMatrix3(nmx).normalize(); Nn.set([pv.x, pv.y, pv.z], 3 * (k * np + i));
      }
      for (let i = 0; i < ti.length; i++) I.push(ti[i] + k * np);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    g.setIndex(I);
    addMesh(g, shellMaterial('0.55, 0.68, 1.0', 0.35, 0.4), 1, 2);
  }
  GL.orgAnchor[1] = v3.add(nuc.c, [0.05, nuc.r * 0.95, 0.1]);
  const front = m => { m.side = THREE.FrontSide; return m; };   // (small shells: only their front faces, headsets are short of fill rate)
  const nl = addMesh(new THREE.SphereGeometry(nucl.r, 48, 32), front(shellMaterial('0.95, 0.6, 1.0', 0.12, 0.45)), 2);
  nl.position.set(...nucl.c);
  GL.orgAnchor[2] = nucl.c;
  // ER: perforated sheets around the nucleus
  {
    const mat = shellMaterial('0.3, 0.9, 0.6', 0.03, 0.24, 'er');
    mat.side = THREE.FrontSide; // the far side hides behind the nucleus anyway, and headsets are short of fill rate
    addMesh(mergeCopies(er.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 80, 56), pos: nucP, k })), true), mat, 3);
  }
  {
    // the anchor for the ER label: a point on the outer sheet, away from the Golgi
    let best = null;
    for (let i = 0; i < 400 && !best; i++) { const d = v3.norm([Math.cos(i), 0.35 + 0.3 * Math.sin(i * 1.7), Math.sin(i)]); if (CELL.erMask(d, 2) > 0.4 && v3.dot(d, gdir) < 0) best = d; }
    GL.orgAnchor[3] = v3.add(nuc.c, v3.mul(best || [-1, 0, 0], er.r[2]));
  }
  // Golgi: a stack of curved cisternae facing the nucleus
  {
    const gq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.set(...gdir));
    addMesh(mergeCopies(golgi.r.map((r, k) => ({ geo: new THREE.SphereGeometry(r, 64, 10, 0, Math.PI * 2, 0, golgi.ang[k]), pos: nucP, quat: gq })), false),
      shellMaterial('1.0, 0.64, 0.25', 0.10, 0.5), 4);
  }
  {
    const vg = new THREE.SphereGeometry(0.011, 12, 8), vr = mulberry(31), vmat = front(shellMaterial('1.0, 0.64, 0.25', 0.2, 0.5)), vl = [];
    for (let i = 0; i < 14; i++) {
      const k = Math.floor(vr() * golgi.r.length), side = perp(gdir), b = v3.cross(gdir, side), a = vr() * Math.PI * 2;
      const ang = golgi.ang[k] * (1.0 + 0.15 * vr()), dir = v3.add(v3.mul(gdir, Math.cos(ang)), v3.mul(v3.add(v3.mul(side, Math.cos(a)), v3.mul(b, Math.sin(a))), Math.sin(ang)));
      vl.push({ geo: vg, pos: new THREE.Vector3(...v3.add(nuc.c, v3.mul(dir, golgi.r[k] + 0.01 * (vr() - 0.5)))) });
    }
    addMesh(mergeCopies(vl, false), vmat, 4);
    GL.orgAnchor[4] = v3.add(nuc.c, v3.mul(gdir, golgi.r[4] + 0.02));
  }
  // centrosome: two small centrioles at right angles
  {
    const cg = new THREE.CylinderGeometry(0.007, 0.007, 0.03, 12, 1), cm = front(shellMaterial('0.85, 0.9, 1.0', 0.35, 0.4));
    addMesh(mergeCopies([{ geo: cg, pos: new THREE.Vector3(...CELL.centro) },
      { geo: cg, pos: new THREE.Vector3(...v3.add(CELL.centro, [0.012, 0.0, 0.01])), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.4)) }], false), cm, 9);
  }
  // mitochondria with cristae
  {
    const mat = front(shellMaterial('1.0, 0.42, 0.36', 0.07, 0.5, 'mito'));
    addMesh(mergeCopies(CELL.mitos.map(o => {
      const g = new THREE.SphereGeometry(1, 40, 20);
      g.scale(o.a, o.b, o.b); g.computeVertexNormals();
      return { geo: g, pos: new THREE.Vector3(...o.c), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), V.set(...o.axis)), k: o.a };
    }), true), mat, 5);
  }
  GL.orgAnchor[5] = CELL.mitos[0].c;
  // lysosomes, endosomes and vesicles, peroxisomes
  const ball = new THREE.SphereGeometry(1, 28, 18);
  const balls = (list, rgb, a0, a1, org) => {
    const mat = front(shellMaterial(rgb, a0, a1));
    addMesh(mergeCopies(list.map(o => ({ geo: ball, pos: new THREE.Vector3(...o.c), scale: new THREE.Vector3(o.r, o.r, o.r) })), false), mat, org);
    GL.orgAnchor[org] = list[0].c;
  };
  balls(CELL.lysos, '1.0, 0.4, 0.78', 0.14, 0.5, 6);
  balls(CELL.endos, '0.2, 0.88, 0.82', 0.08, 0.5, 7);
  balls(CELL.peroxs, '0.78, 0.95, 0.3', 0.16, 0.5, 8);
  // cytoskeleton: microtubules from the centrosome, an actin web under the membrane
  {
    const seg = [];
    CELL.mts.forEach(m => { for (let k = 0; k < m.length - 1; k++) seg.push(...m[k], ...m[k + 1]); });
    const ar = mulberry(41);
    for (let i = 0; i < 520; i++) {
      const z = ar() * 2 - 1, t = ar() * Math.PI * 2, s = Math.sqrt(1 - z * z), d = [s * Math.cos(t), z, s * Math.sin(t)];
      const p = v3.mul(d, 1), e = CELL.eScale(p), q = v3.mul(p, (0.935 + 0.02 * ar()) / e);
      const dir = perp(v3.norm(q)), b2 = v3.cross(v3.norm(q), dir), a = ar() * Math.PI, L = 0.03 + 0.05 * ar();
      const w = v3.add(v3.mul(dir, Math.cos(a)), v3.mul(b2, Math.sin(a)));
      seg.push(...v3.sub(q, v3.mul(w, L / 2)), ...v3.add(q, v3.mul(w, L / 2)));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xbfd0e6, transparent: true, opacity: 0.16, depthWrite: false });
    mat.userData.base = 0.16;
    const ls = new THREE.LineSegments(g, mat);
    ls.renderOrder = 1;
    GL.world.add(ls);
    GL.orgMats[9].push(mat);
    GL.orgAnchor[9] = CELL.mts[Math.floor(CELL.mts.length / 2)][6];
  }
  for (const m of statics) { m.updateMatrix(); m.matrixAutoUpdate = false; }
  // stars
  const sr = mulberry(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([60 * r * Math.cos(t), 60 * z, 60 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  GL.stars.updateMatrix(); GL.stars.matrixAutoUpdate = false;
  scene.add(GL.stars);

  // ------------------------------------------------ proteins
  const { NC, cProt, cPlace, cDeg, maxCDeg, cScen, cMode, pPlaces } = NET;
  const pal = PLACE_COL.map(c => new THREE.Vector3(...c));
  const scen = new Array(8).fill(0);
  const U = {
    uReveal: { value: 0 }, uWPlace: { value: 1 }, uWDeg: { value: 0 }, uWMulti: { value: 0 }, uFocus: { value: 0 }, uPathProg: { value: 0 },
    uIso: { value: -1 }, uSel: { value: -1 }, uAlpha: { value: 1 }, uScale: { value: 1 }, uPx: { value: 0 }, uProxOn: { value: 0 },
    uProx: { value: new THREE.Vector4(0, 0, 0, 0) }, uPal: { value: pal }, uScen: { value: scen },
  };
  GL.U = U;
  const rng = mulberry(1);
  const at = {
    aIdx: new Float32Array(NC), aProt: new Float32Array(NC), aRand: new Float32Array(NC), aPlace: new Float32Array(NC),
    aDeg: new Float32Array(NC), aMulti: new Float32Array(NC), aScen: new Float32Array(NC), aMode: new Float32Array(NC),
    aFocus: new Float32Array(NC), aSize: new Float32Array(NC),
  };
  const lmax = Math.log1p(NET.maxDeg);
  for (let c = 0; c < NC; c++) {
    const p = cProt[c];
    at.aIdx[c] = c; at.aProt[c] = p; at.aRand[c] = rng(); at.aPlace[c] = cPlace[c];
    at.aDeg[c] = Math.log1p(NET.pDeg[p]) / lmax; at.aMulti[c] = pPlaces[p].length;
    at.aScen[c] = cScen[c]; at.aMode[c] = cMode[c];
    at.aSize[c] = 3.0 + 5.0 * Math.sqrt(cDeg[c] / maxCDeg);
  }
  GL.attr = at;
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(POS, 3));
  for (const [k, v] of Object.entries(at)) pg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  GL.dots = new THREE.Points(pg, nodeMaterial(U));
  GL.dots.renderOrder = 5;
  GL.world.add(GL.dots);

  // ------------------------------------------------ interactions
  const SEGS = 14;
  const lines = [];
  for (let e = 0; e < NET.E; e++) lines.push(edgeCurve(NET.eu[e], NET.ev[e], SEGS));
  const tot = lines.reduce((s, a) => s + a.length / 3, 0);
  const rp = new Float32Array(tot * 3), aT = new Float32Array(tot), aRv = new Float32Array(tot), aCol = new Float32Array(tot * 3);
  const f6 = () => new Float32Array(tot);
  const ea = { aPlA: f6(), aPlB: f6(), aScA: f6(), aMdA: f6(), aScB: f6(), aMdB: f6() };
  const ri = [], er2 = mulberry(3);
  let o = 0;
  for (let e = 0; e < NET.E; e++) {
    const a = lines[e], m = a.length / 3, u = NET.eu[e], v = NET.ev[e], rv = er2();
    const same = cPlace[u] === cPlace[v], col = same ? PLACE_COL[cPlace[u]] : [0.86, 0.9, 1.0];
    rp.set(a, o * 3);
    for (let k = 0; k < m; k++) {
      aT[o + k] = k / (m - 1); aRv[o + k] = rv; aCol.set(col, 3 * (o + k));
      ea.aPlA[o + k] = cPlace[u]; ea.aPlB[o + k] = cPlace[v];
      ea.aScA[o + k] = cScen[u]; ea.aMdA[o + k] = cMode[u]; ea.aScB[o + k] = cScen[v]; ea.aMdB[o + k] = cMode[v];
      if (k < m - 1) ri.push(o + k, o + k + 1);
    }
    o += m;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rg.setAttribute('aT', new THREE.BufferAttribute(aT, 1)); rg.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  rg.setAttribute('aCol', new THREE.BufferAttribute(aCol, 3));
  for (const [k, v] of Object.entries(ea)) rg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  rg.setIndex(ri);
  GL.RU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uWPlace: { value: 1 }, uIso: { value: -1 }, uFocus: { value: 0 }, uProxOn: { value: 0 },
    uBase: { value: new THREE.Vector3(0.45, 0.7, 1.0) }, uScen: { value: scen } };
  GL.routes = new THREE.LineSegments(rg, routeMaterial(GL.RU));
  GL.routes.renderOrder = 4;
  GL.world.add(GL.routes);

  // ------------------------------------------------ identity links
  {
    const IS = 40, curves = [];
    for (let e = 0; e < NET.I; e++) curves.push(travelCurve(NET.iu[e], NET.iv[e], IS));
    const n = curves.length * (IS + 1);
    const p = new Float32Array(n * 3), t = new Float32Array(n), len = new Float32Array(n), idx = [];
    const b = { aPlA: new Float32Array(n), aPlB: new Float32Array(n), aScA: new Float32Array(n), aMdA: new Float32Array(n), aScB: new Float32Array(n), aMdB: new Float32Array(n), aProt: new Float32Array(n) };
    curves.forEach((a, e) => {
      const u = NET.iu[e], v = NET.iv[e], base = e * (IS + 1);
      let L = 0;
      for (let k = 1; k <= IS; k++) L += Math.hypot(a[3 * k] - a[3 * k - 3], a[3 * k + 1] - a[3 * k - 2], a[3 * k + 2] - a[3 * k - 1]);
      p.set(a, base * 3);
      for (let k = 0; k <= IS; k++) {
        const i = base + k;
        t[i] = k / IS; len[i] = L;
        b.aPlA[i] = cPlace[u]; b.aPlB[i] = cPlace[v]; b.aScA[i] = cScen[u]; b.aMdA[i] = cMode[u]; b.aScB[i] = cScen[v]; b.aMdB[i] = cMode[v];
        b.aProt[i] = cProt[u];
        if (k < IS) idx.push(i, i + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
    g.setAttribute('aLen', new THREE.BufferAttribute(len, 1));
    for (const [k, v] of Object.entries(b)) g.setAttribute(k, new THREE.BufferAttribute(v, 1));
    g.setIndex(idx);
    GL.IU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uIso: { value: -1 }, uSel: { value: -1 }, uFocus: { value: 0 }, uScen: { value: scen } };
    GL.ids = new THREE.LineSegments(g, idMaterial(GL.IU));
    GL.ids.renderOrder = 4;
    GL.world.add(GL.ids);
  }

  // ------------------------------------------------ travelling proteins and the proximity bubble
  {
    const n = 8, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n), 1));
    GL.actorMat = actorMaterial();
    GL.actors = new THREE.Points(g, GL.actorMat);
    GL.actors.frustumCulled = false;
    GL.actors.renderOrder = 9;
    GL.world.add(GL.actors);
  }
  GL.bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), bubbleMaterial());
  GL.bubble.renderOrder = 7; GL.bubble.visible = false;
  GL.world.add(GL.bubble);
  GL.highlights = {};
}
// a bright overlay along interactions (an example, a path, a protein's partners)
function setHighlight(key, pairs, color, opts = {}) {
  const old = GL.highlights[key];
  if (old) { GL.world.remove(old); old.geometry.dispose(); old.material.dispose(); delete GL.highlights[key]; }
  if (!pairs || !pairs.length) return null;
  const mesh = new THREE.Mesh(tubeGeometry(pairs, (opts.radius || 0.002) * (GL.hlScale || 1), opts.hops, opts.seed),
    highlightMaterial(color, !!opts.hops, opts.spread, opts.fade));
  mesh.renderOrder = 6;
  mesh.userData.args = [pairs, color, opts];
  GL.world.add(mesh);
  GL.highlights[key] = mesh;
  return mesh;
}
// lights up proteins along a path (step numbers) or a whole set at once
function setFocus(list, stepped) {
  const a = GL.attr.aFocus;
  a.fill(0);
  if (list) list.forEach((c, k) => { if (c >= 0) a[c] = stepped ? k + 1 : 1; });
  GL.dots.geometry.attributes.aFocus.needsUpdate = true;
}
function present(c, scen) {
  const k = NET.cScen[c];
  if (!k) return true;
  const s = scen[k - 1];
  return NET.cMode[c] === 2 ? s >= 0.5 : s < 0.5;
}
function proteinReach(useCopy) {
  const { NC, P, cProt, adjS, adj } = NET;
  const comp = new Int32Array(NC).fill(-1);
  let nc = 0;
  for (let s = 0; s < NC; s++) {
    if (comp[s] >= 0 || !useCopy(s)) continue;
    const st = [s]; comp[s] = nc;
    while (st.length) { const u = st.pop(); for (let k = adjS[u]; k < adjS[u + 1]; k++) { const v = adj[k]; if (comp[v] < 0 && useCopy(v)) { comp[v] = nc; st.push(v); } } }
    nc++;
  }
  // proteins in the same component reach each other
  const sets = Array.from({ length: P }, () => new Set());
  for (let c = 0; c < NC; c++) if (comp[c] >= 0) sets[cProt[c]].add(comp[c]);
  return { sets, reach: (a, b) => { for (const x of sets[a]) if (sets[b].has(x)) return true; return false; } };
}
function placeStats() {
  const { E, eu, ev, cPlace, P, pPlaces } = NET;
  let same = 0;
  for (let e = 0; e < E; e++) if (cPlace[eu[e]] === cPlace[ev[e]]) same++;
  let share = 0, pairs = 0;
  for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) { pairs++; if (pPlaces[a].some(x => pPlaces[b].includes(x))) share++; }
  return { same: same / E, rnd: share / pairs };
}
const TRV = { curves: new Map() };
function travelPoint(from, to, x, out) {
  const k = from + '>' + to;
  let cv = TRV.curves.get(k);
  if (!cv) { cv = travelCurve(from, to, 60); TRV.curves.set(k, cv); }
  const u = clamp(x, 0, 1) * 60, i = Math.min(59, Math.floor(u)), f = u - i;
  for (let j = 0; j < 3; j++) out[j] = cv[3 * i + j] * (1 - f) + cv[3 * i + 3 + j] * f;
  return out;
}
const _tp = [0, 0, 0];
function setActors(list) {
  const g = GL.actors.geometry, p = g.attributes.position, c = g.attributes.aCol, al = g.attributes.aA;
  for (let k = 0; k < 8; k++) {
    const it = list[k];
    if (!it || it.a <= 0.001) { al.array[k] = 0; continue; }
    const x = it.fail ? Math.min(it.x, 0.35) : it.x;
    travelPoint(it.from, it.to, x, _tp);
    p.array.set(_tp, 3 * k);
    const red = it.fail ? smooth((it.x - 0.3) / 0.25) : 0;
    c.array.set([it.col[0], it.col[1] * (1 - red) + 0.25 * red, it.col[2] * (1 - red) + 0.18 * red], 3 * k);
    al.array[k] = it.a * (it.fail ? 1 - smooth((it.x - 0.55) / 0.35) : 1);
  }
  p.needsUpdate = true; c.needsUpdate = true; al.needsUpdate = true;
}
function bestPath(s, t) {
  const { NC, adjS, adj, cProt, pDeg, pCopies } = NET;
  const dist = new Int16Array(NC).fill(-1), order = [], score = new Float64Array(NC).fill(-Infinity), prev = new Int32Array(NC).fill(-1), sigma = new Float64Array(NC);
  for (const c of pCopies[s]) if (isThere(c)) { dist[c] = 0; order.push(c); score[c] = 0; sigma[c] = 1; }
  let h = 0, found = -1;
  while (h < order.length) {
    const u = order[h++];
    if (found >= 0 && dist[u] >= dist[found]) break;
    for (let k = adjS[u]; k < adjS[u + 1]; k++) {
      const v = adj[k];
      if (!isThere(v)) continue;
      if (dist[v] < 0) { dist[v] = dist[u] + 1; order.push(v); if (cProt[v] === t && found < 0) found = v; }
      if (dist[v] === dist[u] + 1) {
        sigma[v] += sigma[u];
        const sc = score[u] - Math.hypot(POS[3 * v] - POS[3 * u], POS[3 * v + 1] - POS[3 * u + 1], POS[3 * v + 2] - POS[3 * u + 2]);
        if (sc > score[v]) { score[v] = sc; prev[v] = u; }
      }
    }
  }
  if (found < 0) return null;
  // the best-scoring copy of the target at that distance
  let end = found;
  for (const c of pCopies[t]) if (dist[c] === dist[found] && score[c] > score[end]) end = c;
  const path = [end];
  while (dist[path[path.length - 1]] > 0) path.push(prev[path[path.length - 1]]);
  let count = 0;
  for (const c of pCopies[t]) if (dist[c] === dist[found]) count += sigma[c];
  return { path: path.reverse(), count };
}
function reachInfo(p) {
  const { NC, adjS, adj, cProt, pCopies } = NET;
  const dist = new Int16Array(NC).fill(-1), q = [];
  for (const c of pCopies[p]) if (isThere(c)) { dist[c] = 0; q.push(c); }
  const best = new Map();
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    for (let k = adjS[u]; k < adjS[u + 1]; k++) { const v = adj[k]; if (dist[v] < 0 && isThere(v)) { dist[v] = dist[u] + 1; q.push(v); } }
  }
  for (const c of q) { const pp = cProt[c]; if (pp !== p && (!best.has(pp) || dist[c] < best.get(pp))) best.set(pp, dist[c]); }
  let sum = 0, far = -1, fd = -1;
  best.forEach((d, pp) => { sum += d; if (d > fd || (d === fd && NET.pDeg[pp] > NET.pDeg[far])) { fd = d; far = pp; } });
  return { n: best.size, avg: best.size ? sum / best.size : 0, far, fd };
}
function partnersByPlace(p) {
  const { pCopies, adjS, adj, adjT, cProt, cPlace } = NET, out = new Map();
  for (const c of pCopies[p]) {
    for (let k = adjS[c]; k < adjS[c + 1]; k++) {
      if (adjT[k] !== 0) continue;
      const v = adj[k], pl = cPlace[c] === cPlace[v] ? cPlace[c] : cPlace[c];
      if (!out.has(pl)) out.set(pl, []);
      out.get(pl).push({ p: cProt[v], c: v, here: isThere(c) && isThere(v), across: cPlace[c] !== cPlace[v] ? cPlace[v] : -1 });
    }
  }
  return out;
}
const placeName = k => PLACES[k][1];
const placeShort = k => PLACES[k][2];
function matches(q, limit) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const res = [];
  for (const i of NET.pOrd) {
    const c = NET.sym[i].toLowerCase(), nm = NET.name[i].toLowerCase(), r = NET.role[i].toLowerCase();
    let s = -1;
    if (c === q) s = 0; else if (c.startsWith(q)) s = 1; else if (nm.startsWith(q)) s = 2;
    else if (nm.includes(q) || r.includes(q) || NET.pPlaces[i].some(k => placeName(k).toLowerCase().startsWith(q))) s = 3;
    if (s >= 0) res.push([s, i]);
  }
  return res.sort((a, b) => a[0] - b[0]).slice(0, limit || 8).map(r => r[1]);
}
const findProtein = s => { const m = matches(s, 1); return m.length ? m[0] : -1; };
const wherePlaces = p => NET.pPlaces[p].map(placeShort).join(', ');
// ---- glue (src/build.mjs): how far each move has gone, as the story last set it (isThere: is a copy there now?)
const SCEN = new Array(8).fill(0);
const isThere = c => present(c, SCEN);
return { PLACES, MOVES, NET, A, CP, CELL, LAYOUT, POS, cpos, nodePos, latLonOf, PLACE_COL, placeCss, travelCurve, linkCurve, GL, ORGS, ORG_OF_PLACE, buildScene, setHighlight, setFocus, SIG, SIG_A, SIG_DOT, TRV, travelPoint, setActors, present, proteinReach, placeStats, bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, SCEN, isThere, mulberry, v3 };
};

// The story's one set: the cell map's model cell (sets/model.js, made once as the story starts: CM in e2_scene.js), built
// by its own buildScene as the hand-written story built it, behind the set contract (packages/lbi/src/SPEC.md, "What a
// set exports"). What that story's frame did to the cell (applyUniforms, the travelling proteins of the story and of
// explore mode, updateLight) is done here from this set's params, in its own words where it can be:
//   cell_org (the organelles shown so far, one by one), cell_org_base (all of them faintly), cell_shell (the organelles'
//   brightness: the hand-written story's cell_a; this set's own fade is cell_a, the engine's), cell_nodes, cell_routes and
//   cell_ids (the proteins, their links and the dotted links between copies, revealed), cell_route_a and cell_id_a (their
//   brightness), cell_wplace, cell_wmulti, cell_wdeg (colour by place, by number of places, by partners), cell_focus,
//   cell_path and cell_path_a (the growth signal's path, or explore's path), cell_ex and cell_ex_a (EGF meets its
//   receptor), cell_cue and cell_cue_a (the TNF relay, or explore's cue of a move), cell_prox and cell_prox_r (the
//   proximity bubble), cell_s0 ... cell_s6 (how far each move has gone); and explore mode's own (never keyed in the
//   story): cell_x (1 in explore mode), cell_iso (the place shown alone), cell_sel (the protein picked), cell_selp (its
//   links' glow), cell_bait (the proximity bait's copy).
// Radius 1 (a cell about 20 micrometres across), centred on the origin.
SETS.cell = function (K) {
  const { THREE, clamp, smooth } = K;
  const set = K.newSet('cell');
  const O = CM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET, MOVES = O.MOVES, POS = O.POS;
  set.group.add(G.world);
  // every shader of the model fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled); the cytoskeleton's lines fade by their opacity (update)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay along links (the model's setHighlight), faded with the set; in a headset the tubes are thicker
  // (hlScale: the hand-written story's 1.4 there)
  const highlight = (key, pairs, color, opts) => { const m = O.setHighlight(key, pairs, color, opts); if (m) fadeMat(m.material); return m; };
  function hlScale(scale) {
    if ((G.hlScale || 1) === scale) return;
    G.hlScale = scale;
    for (const k of Object.keys(G.highlights)) {
      const m = G.highlights[k], [pairs, color, opts] = m.userData.args, u = m.material.uniforms;
      const prog = u.uProg.value, alpha = u.uAlpha.value, vis = m.visible;
      const n = highlight(k, pairs, color, opts);
      if (n) { n.material.uniforms.uProg.value = prog; n.material.uniforms.uAlpha.value = alpha; n.visible = vis; }
    }
  }

  // the model's updateLight, for this set: the organelles lit from over the viewer's left shoulder (turning with the
  // camera on a screen, fixed in the room in a headset), and the proteins' size (on a screen it follows the camera's
  // distance; in a headset they keep their size in the cell). Run just before the set is drawn (the camera read from
  // its matrixWorld: a draw hook never recomposes the camera it is handed, v228)
  const LV = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), rig = set.group.parent && set.group.parent.parent;
    if (xr && rig) rig.getWorldQuaternion(_q); else _q.setFromRotationMatrix(cam.matrixWorld);
    LV.set(-0.55, 0.42, 1.0).normalize().applyQuaternion(_q);
    for (const mats of G.orgMats) for (const m of mats) if (m.uniforms) m.uniforms.uL.value.copy(LV);
    const U = G.U, AU = G.actorMat.uniforms;
    if (xr) { U.uScale.value = AU.uScale.value = 1; U.uPx.value = AU.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    U.uPx.value = AU.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(G.world.matrixWorld).invert());
    U.uScale.value = AU.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  // what the story tells the set once it is written (story): its travelling proteins ({ from, to, t0, t1, a, col, fail }),
  // the proximity bait and radius it shows, and the relay's length in hops (the cue's progress is keyed 0 to 1)
  const STO = { travel: [], bait: -1, r: 1, cueLen: 1 };
  const MK = MOVES.map((_, k) => 'cell_s' + k);
  const params = { cell_a: 1, cell_org: 0, cell_org_base: 0, cell_shell: 1, cell_nodes: 0, cell_routes: 0, cell_route_a: 1, cell_ids: 0, cell_id_a: 1,
    cell_wplace: 1, cell_wmulti: 0, cell_wdeg: 0, cell_focus: 0, cell_path: 0, cell_path_a: 1, cell_ex: 0, cell_ex_a: 1, cell_cue: 0, cell_cue_a: 1,
    cell_prox: 0, cell_prox_r: 0, cell_x: 0, cell_iso: -1, cell_sel: -1, cell_selp: 0, cell_bait: -1 };
  for (const n of MK) params[n] = 0;
  const list = [];
  function update(S, t) {
    const U = G.U, RU = G.RU, IU = G.IU, explore = S.cell_x > 0.5;
    U.uReveal.value = S.cell_nodes; U.uWPlace.value = S.cell_wplace; U.uWMulti.value = S.cell_wmulti; U.uWDeg.value = S.cell_wdeg || 0;
    U.uFocus.value = S.cell_focus; U.uPathProg.value = S.cell_path;
    for (let k = 0; k < MOVES.length; k++) U.uScen.value[k] = S[MK[k]];
    U.uIso.value = explore ? S.cell_iso : -1; U.uSel.value = explore ? S.cell_sel : -1;
    const bait = explore ? S.cell_bait : STO.bait, pr = Math.max(1e-4, S.cell_prox_r * (explore ? 1 : STO.r));
    if (bait >= 0) U.uProx.value.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2], pr);
    U.uProxOn.value = S.cell_prox;
    RU.uReveal.value = S.cell_routes; RU.uAlpha.value = 0.55 * S.cell_route_a; RU.uWPlace.value = S.cell_wplace;
    RU.uIso.value = U.uIso.value; RU.uFocus.value = S.cell_focus; RU.uProxOn.value = S.cell_prox;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    IU.uReveal.value = S.cell_ids; IU.uAlpha.value = 0.75 * S.cell_id_a; IU.uIso.value = U.uIso.value; IU.uSel.value = U.uSel.value; IU.uFocus.value = S.cell_focus * 0.6;
    // organelles: revealed one by one in the story, dimmed when one place is shown alone
    const isoOrg = explore && S.cell_iso >= 0 ? O.ORG_OF_PLACE[NET.PK[S.cell_iso]] : -2;
    G.orgMats.forEach((mats, k) => {
      let a = Math.max(clamp(S.cell_org - k, 0, 1), S.cell_org_base || 0) * S.cell_shell;
      if (isoOrg > -2) a *= k === isoOrg || k === 0 ? 1 : 0.25;
      for (const m of mats) {
        if (m.uniforms) m.uniforms.uA.value = a;
        else { m.opacity = m.userData.base * a * set.uA.value; m.visible = a * set.uA.value > 0.01; }
      }
    });
    const pb = G.bubble;
    pb.visible = S.cell_prox > 0.01 && bait >= 0;
    if (pb.visible) { pb.position.set(POS[3 * bait], POS[3 * bait + 1], POS[3 * bait + 2]); pb.scale.setScalar(pr); pb.material.uniforms.uA.value = 0.6 * S.cell_prox; }
    const H = G.highlights;
    const hl = (k, p, a) => { const m = H[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.cell_ex, explore ? 0 : S.cell_ex_a);
    hl('cue', S.cell_cue * STO.cueLen, explore ? 0 : S.cell_cue_a);
    hl('path', S.cell_path, explore ? 0 : S.cell_path_a);
    hl('xcue', S.cell_cue, explore ? S.cell_cue_a : 0);
    hl('sel', S.cell_selp, explore ? 0.9 : 0);
    hl('xpath', S.cell_path, explore ? 1 : 0);
    // travelling proteins: in the story the ones it lists, at story time t; in explore mode those of a move under way
    // (a failing one, CFTR, turns red and stops)
    list.length = 0;
    if (!explore) {
      for (const tr of STO.travel) {
        if (t < tr.t0 - 0.2 || t > tr.a + 0.5) continue;
        const x = smooth((t - tr.t0) / (tr.t1 - tr.t0));
        const a = Math.min(smooth((t - tr.t0 + 0.2) / 0.4), 1 - smooth((t - tr.t1) / 0.6));
        list.push({ from: tr.from, to: tr.to, x, a, col: tr.col, fail: tr.fail });
      }
    } else {
      MOVES.forEach((m, j) => {
        const s = S[MK[j]];
        if (s <= 0.002 || s >= 0.998) return;
        const a = Math.min(smooth(s / 0.08), smooth((1 - s) / 0.08));
        m.travelers.forEach(([f, to]) => list.push({ from: f, to, x: s, a, col: [1.0, 0.82, 0.3] }));
        m.fails.forEach(([f, to]) => list.push({ from: f, to, x: s, a: 1, col: [1.0, 0.82, 0.3], fail: true }));
      });
    }
    O.setActors(list);
  }

  // the copy nearest a ray (a THREE.Raycaster, world coordinates; the model's pickCopyWith, in this frame): proteins not
  // there now are skipped, and those outside the place shown alone (iso); big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray, iso) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { NC, cDeg, maxCDeg } = NET;
    let best = -1, bs = Infinity;
    for (let c = 0; c < NC; c++) {
      if (!O.isThere(c) || (iso >= 0 && NET.cPlace[c] !== iso)) continue;
      const vx = POS[3 * c] - o.x, vy = POS[3 * c + 1] - o.y, vz = POS[3 * c + 2] - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(cDeg[c] / maxCDeg) + t * 0.004;
      if (sc < bs) { bs = sc; best = c; }
    }
    return best;
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0], nucleus: O.CELL.nuc.c },
    labels: [],
    // the explore view the hand-written story opened on ([lat 18, lon 40, 3.4 above the surface]), as a view
    cam: { default: [130, 18, 4.4, 0, 0, 0] },
    highlight, hlScale, pick,
    story: o => Object.assign(STO, o),
    model: O,
  });
};


// ================================================================= SCENE ==
const GL = {};
// the cell map's model cell, made once as the story starts (sets/model.js, wrapped by build.mjs as SPATIAL_CELL): its
// lists, network and layout now, its scene when the set is built (sets/cell.js). Its own renderer is never made: the
// engine's is the one (buildScene, below), and the model's scene goes into the set's group
const CM = SPATIAL_CELL({ makeRenderer: () => ({ xr: {}, setPixelRatio() {} }) });
// the model's names the story and its panes use, as the hand-written story had them
const { PLACES, MOVES, NET, A, CP, CELL, POS, cpos, latLonOf, placeCss, travelCurve, ORGS, SIG, SIG_A, SIG_DOT, present, proteinReach,
  placeStats, bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, isThere, v3 } = CM;
const MV = Object.fromEntries(MOVES.map((m, k) => [m.key, k]));
// a bright overlay along links (the set fades it with itself), and the proteins along a path or a set lit up
const setHighlight = (key, pairs, color, opts) => GL.sets.cell.highlight(key, pairs, color, opts);
const setFocus = (list, stepped) => CM.setFocus(list, stepped);
// the sets, in the order they appear in the story: the cell alone
const SET_ORDER = ['cell'];
// (no set is drawn in another's frame here; the engine's shared lines keep the hook)
const FRAME = {};
const frameOf = k => FRAME[k] || k;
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
// one set, built as a step of the load (LOAD) and hidden until the story fades it in; what a set needs built first (the
// PET scanner's vision row: its 3D organs) is built a slice a step until done (prep; the step runs again while it says no)
function buildSet(k) {
  if (SETS[k].prep && !SETS[k].prep(25)) return true;
  const s = SETS[k](K);
  GL.sets[k] = s;
  GL.world.add(s.group);
  s.setAlpha(0);
}
// once every set is built (a step of the load): what joins them (nothing here)
function sceneJoin() {}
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

// ---------------------------------------------------------------- camera --
// A view is [az, el, dist, tx, ty, tz]: look at the target (tx, ty, tz) from the
// direction az (around the vertical, degrees) and el (up, degrees), dist away.
const _vd = new THREE.Vector3(), _vt = new THREE.Vector3();
function viewDir(v, out) {
  const A = v[0] * D2R, E = clamp(v[1], -85, 85) * D2R;
  return out.set(Math.cos(E) * Math.sin(A), Math.sin(E), Math.cos(E) * Math.cos(A));
}
// on a screen narrower than square (a phone held upright) a wide view stands further back: GL.nf is the view's own
// factor (NARROW in the story; 1 for most views), taken in full at half as wide as tall
GL.nf = 1;
const narrowK = () => ((GL.wide && !GL.bare) || !(GL.nf > 1) ? 1 : 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1));
// on a screen held sideways without the side panel (the panel below, the scene in a strip above it) a view may come
// closer and aim lower: v[10] and v[11] (LOW in the story), taken in full from 1.2 : 1 on (as GL.fit's strip)
const lowK = () => (GL.wide || GL.bare ? 0 : clamp(((GL.aspect || 1) - 0.6) / 0.6, 0, 1));
// (v[7..9]: the target's shift clear of the side panel, FIT in the story; on a screen without a side panel it goes back)
function applyCamera(v) {
  const u = GL.wide && !GL.bare ? 0 : 1, L = lowK(), lk = 1 + ((v[10] || 1) - 1) * L;
  viewDir(v, _vd); _vt.set(v[3] - u * (v[7] || 0), v[4] - u * (v[8] || 0) + L * (v[11] || 0), v[5] - u * (v[9] || 0));
  GL.camera.position.copy(_vt).addScaledVector(_vd, v[2] * (GL.fit || 1) * narrowK() * lk);
  GL.camera.up.set(0, 1, 0); GL.camera.lookAt(_vt);
}
// sets on show may keep the camera out of their solid parts (as the muscle story's supercomputer does): keepOut takes the camera's
// position in the set's own frame (t: story time, for the set's turn; null in explore mode) and returns it, moved if
// need be; still(p) says explore mode should stop swaying the view (GL.still, read next frame)
const _yA = new THREE.Vector3(0, 1, 0), _kp = new THREE.Vector3();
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
// the engine's resize with the hand-written story's framing: no strip fit on a small screen held sideways, and in focus
// mode the cell's own fit (it reaches 1.3 to the sides at fit 1: the engine's scenes reach 1)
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
  GL.fit = wide ? Math.max(1, 1.55 / (w / h)) : Math.max(1.15, 1.5 / (w / h) * 0.62);
  // (focus mode: the page between the top bar, 48 px, and the bar and subtitles below, 126 px, about the scene's
  // middle at 0.45 h; at fit 1 the cell reaches about 0.95 of the screen's half height up and down, 1.3 to the sides)
  if (GL.bare) GL.fit = Math.max(1, 0.95 / Math.max(0.25, Math.min(0.45 * h - 48, 0.55 * h - 126) / (0.5 * h)), 1.3 * h / w);
  camera.updateProjectionMatrix();
}
// the sun comes from over the viewer's left shoulder; point sizes follow the screen (and the world's scale in a headset)
const LV = new THREE.Vector3(), _v2 = new THREE.Vector2();
function updateLight(xr) {
  LV.set(-0.5, 0.6, 1.0).normalize().applyQuaternion(xr ? XR.headQ : GL.camera.quaternion);
  GL.sun.position.copy(LV); GL.sun.target.position.set(0, 0, 0);
  if (xr) K.U.uPx.value = XR.viewH * 0.5 * XR.R;
  else K.U.uPx.value = GL.renderer.getDrawingBufferSize(_v2).y * 0.5;
}


// ================================================================== STORY ==
// Narration timing: [time in the recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands on
// the matching sentence. The story is narrated by a synthetic voice
// (packages/spatial/audio/narration.mp3, Kokoro's af_heart): node
// tools/voice/narrate.mjs spatial writes this table and NARRATION_ENDS from the
// recording it makes (each stretch lasts the longer of 1.1 times its story time
// and its line's audio plus a pause); run it again after the text changes (see
// tools/voice/README.md).
const NARRATION_SYNC = [
  [0, 0], [1.32, 1.2], [6.31, 3.6], [20.98, 11.3],    // Intro
  [21.75, 12], [22.72, 12.88], [24.89, 12.9], [25.19, 13.18], [26.86, 13.2], [27.28, 13.58],
  [34.23, 13.6], [38.63, 17.6], [41.09, 19.6], [47.69, 25.6], [50.14, 27.6], [56.08, 33],
  [59.19, 35.3],                                      // Compartments
  [59.96, 36], [61.26, 37.18], [63.58, 37.2], [72.53, 43], [83.44, 49],  // Addresses
  [91.14, 56], [92.44, 57.18], [94.68, 57.2], [103.61, 63], [106.91, 66], [122.19, 73],
  [129.4, 79.3],                                      // Meeting
  [130.17, 80], [131.47, 81.18], [134.14, 81.2], [145.05, 87], [153.34, 93],  // Many places
  [165.44, 104], [166.73, 105.18], [168.78, 105.2], [188.36, 123], [204.83, 131.3],  // Signals
  [205.6, 132], [206.9, 133.18], [209.22, 133.2], [218.09, 139], [224.69, 145], [236.62, 151],  // Moving
  [244.32, 158], [245.62, 159.18], [247.73, 159.2], [259.58, 165], [262.88, 168], [272.75, 173],  // Proximity
  [280.45, 180], [281.75, 181.18], [283.9, 181.2], [289.69, 184], [303.64, 192],  // Wrong place
  [319.04, 206], [320.36, 207.2], [322.43, 207.4], [323.09, 208], [328.58, 208.6], [341.12, 220],  // Recap
];
// where each chapter's words end in the recording (seconds by chapter key): the slideshow lets the voice finish there
const NARRATION_ENDS = { title: 20.75, rooms: 58.95, address: 90.05, local: 129.15, multi: 163.75, signal: 204.6, move: 239.95, prox: 277.1, disease: 316.1, outro: 336.85 };
// recording time -> original story time
function storyT(t) {
  const W = NARRATION_SYNC;
  if (t <= 0) return 0;
  for (let i = 1; i < W.length; i++) {
    if (t <= W[i][0]) { const [n0, o0] = W[i - 1], [n1, o1] = W[i]; return o0 + (o1 - o0) * (t - n0) / (n1 - n0); }
  }
  return W[W.length - 1][1] + (t - W[W.length - 1][0]);
}
// original story time -> recording time
function narrT(o) {
  const W = NARRATION_SYNC;
  for (let i = 1; i < W.length; i++) {
    if (o <= W[i][1]) { const [n0, o0] = W[i - 1], [n1, o1] = W[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); }
  }
  return W[W.length - 1][0] + (o - W[W.length - 1][1]);
}
let T_END = NARRATION_SYNC[NARRATION_SYNC.length - 1][0];
const CH = [
  { key: 'title', name: 'Intro', a: 0, b: 12 },
  { key: 'rooms', name: 'Compartments', a: 12, b: 36 },
  { key: 'address', name: 'Addresses', a: 36, b: 56 },
  { key: 'local', name: 'Meeting', a: 56, b: 80 },
  { key: 'multi', name: 'Many places', a: 80, b: 104 },
  { key: 'signal', name: 'Signals', a: 104, b: 132 },
  { key: 'move', name: 'Moving', a: 132, b: 158 },
  { key: 'prox', name: 'Proximity', a: 158, b: 180 },
  { key: 'disease', name: 'Wrong place', a: 180, b: 206 },
  { key: 'outro', name: 'Recap', a: 206, b: 220 },
];
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own params beside the set's (DEF): none; none keyed at an even pace or on a log scale (evalTrack)
const DEF_MORE = {}, LIN = new Set(), LOG = new Set();
const C = Object.fromEntries(CH.map(c => [c.key, c]));

// every param of every set, at rest; the sets themselves start hidden
const DEF = {};
// (DEF_MORE: params of the engine's own beside the sets'; LOG: params tweened on a log scale, the story's and the sets')
function buildDefaults() {
  for (const k of SET_ORDER) Object.assign(DEF, GL.sets[k].params);
  for (const k of SET_ORDER) DEF[k + '_a'] = 0;
  Object.assign(DEF, DEF_MORE);
  for (const k of SET_ORDER) for (const n of GL.sets[k].log || []) LOG.add(n);
}
const TR = {};
const key = (n, t, v) => { (TR[n] = TR[n] || []).push([t, v]); };
const ramp = (n, t0, t1, v0, v1) => { key(n, t0, v0); key(n, t1, v1); };
// a param at story time t, eased between its keys; LIN's run at an even pace, LOG's on a log scale (the story's logMix)
function evalTrack(n, t) {
  const ks = TR[n];
  if (!ks) return DEF[n];
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const [t0, v0] = ks[i - 1], [t1, v1] = ks[i], x = (t - t0) / (t1 - t0);
      if (t1 <= t0) return v1;
      return LOG.has(n) ? logMix(v0, v1, smooth(x)) : v0 + (v1 - v0) * (LIN.has(n) ? x : smooth(x));
    }
  }
  return ks[ks.length - 1][1];
}
function storyState(t) {
  const s = {};
  for (const n in DEF) s[n] = evalTrack(n, t);
  return s;
}
const fadeVal = (t, a, b, d) => (t <= a || t >= b ? 0 : Math.min(smooth((t - a) / d), smooth((b - t) / d)));

const ST = { labels: [], items: [], stand: [] };   // (stand: the headset's stand views, see standView)
// a set's camera view by name (falls back to its default view)
// (with the story's own framing on top: FIT)
const view = (k, name) => {
  const c = GL.sets[k].cam, v = (c[name] || c.default).slice(), f = c[name] && FIT[k] && FIT[k][name];
  if (f) for (let i = 0; i < f.length; i++) v[i] += f[i];
  return v;
};
// the part of a view's FIT that moves its target clear of the side panel: on a screen without one (a phone, a narrow
// window) applyCamera takes it back, so the view stays centred there
const fitShift = (k, name) => { const f = GL.sets[k].cam[name] && FIT[k] && FIT[k][name]; return f ? [f[3] || 0, f[4] || 0, f[5] || 0] : [0, 0, 0]; };
// (the story's own lists beside the engine's: the growth signal's hand-overs and the travelling proteins)
Object.assign(ST, { hopEnds: [], travel: [] });
// no view is nudged clear of the side panel (FIT), none stands further back on a phone held upright (NARROW)
const FIT = {}, NARROW = {};
const narrowOf = (k, name) => (NARROW[k] && NARROW[k][name]) || 1;
// a set's anchor point, in the set's own coordinates
function anchorOf(k, at) {
  const s = GL.sets[k];
  let p = typeof at === 'string' ? s.anchors[at] : at;
  if (typeof p === 'function') p = p();
  return p || [0, 0, 0];
}


function buildStory() {
  const { P, NC, E, sym, cProt, pPlaces } = NET;
  const rest = new Array(8).fill(0);
  const ps = placeStats();
  const multi = [];
  for (let p = 0; p < P; p++) if (pPlaces[p].length > 1) multi.push(p);
  // if every protein had only its usual place, how many connected pairs would be cut?
  const full = proteinReach(c => present(c, rest));
  const one = proteinReach(c => present(c, rest) && NET.pCopies[cProt[c]][0] === c);
  let both = 0, lost = 0;
  for (let a = 0; a < P; a++) for (let b = a + 1; b < P; b++) if (full.reach(a, b)) { both++; if (!one.reach(a, b)) lost++; }
  const lostPct = Math.round(100 * lost / Math.max(1, both));
  ST.stats = { ps, multi, lostPct };
  // the growth signal, from EGF outside to SRF in the nucleus
  const path = ['EGF', 'EGFR@pm', 'GRB2', 'SOS1', 'KRAS', 'RAF1', 'MAP2K1', 'MAPK1@cyto', 'MAPK1@nuc', 'ELK1', 'SRF'].map(CP);
  ST.path = path;
  const L = path.length - 1;
  // NF-kB: partners before and after the move
  const partnersOf = (p, scenState) => {
    const out = new Set();
    for (const c of NET.pCopies[p]) {
      if (!present(c, scenState)) continue;
      for (let k = NET.adjS[c]; k < NET.adjS[c + 1]; k++) if (NET.adjT[k] === 0 && present(NET.adj[k], scenState)) out.add(cProt[NET.adj[k]]);
    }
    return out;
  };
  const delta = (p, mk) => {
    const on = rest.slice(); on[mk] = 1;
    const a = partnersOf(p, rest), b = partnersOf(p, on);
    return { lost: [...a].filter(x => !b.has(x)), gained: [...b].filter(x => !a.has(x)) };
  };
  ST.delta = delta;
  const nf = delta(A('RELA'), MV.nfkb), tdp = delta(A('TARDBP'), MV.als);
  const names = l => l.map(p => NET.name[p]).join(' and ').replace(/ and (?=.* and )/g, ', ');
  // proximity labelling around a lysosome protein
  const bait = CP('LAMTOR1'), BR = 0.09;
  const tagged = [];
  for (let c = 0; c < NC; c++) if (c !== bait && present(c, rest) && v3.len(v3.sub(cpos(c), cpos(bait))) < BR) tagged.push(c);
  const bp = NET.partners[cProt[bait]];
  const direct = tagged.filter(c => bp.has(cProt[c])).length;
  ST.prox = { bait, r: BR, tagged };

  // ------------------------------------------------------------ panel copy
  const pct = x => Math.round(x * 100);
  const legend = ORGS.map((n, k) => `<li data-at="${k ? 1.6 + 2 * (k - 1) : 0.9}"><span class="sw" style="background:${placeCss([1, 4, 5, 7, 8, 9, 10, 11, 12, 3][k])}"></span>${n}</li>`).join('');
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--teal)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--teal)"/><circle cx="352" cy="36" r="4.5" fill="var(--teal)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Spatial interactome</h1>
      <p class="lede" data-at="2.4">where proteins meet inside a human cell</p>
      <p data-at="3.6">Here are ${fmt(P)} proteins in the compartments of a model cell, and the ${fmt(E)} interactions between them. First come eight ideas about how location shapes the protein network, then the cell is yours to explore.</p>`,
    rooms: `<h2 data-at="0.6">A cell has rooms</h2>
      <p data-at="1.2">Membranes divide a human cell into compartments, each with its own chemistry and its own set of proteins.</p>
      <ul class="legend">${legend}</ul>
      <p class="note" data-at="21">The cytoplasm fills the space between them.</p>`,
    address: `<h2 data-at="0.6">Every protein has an address</h2>
      <p data-at="1.2">Each dot is a protein, coloured by the compartment it works in. This model holds ${fmt(P)} well-studied human proteins.</p>
      <p data-at="7">The address is written into the protein itself: short signals in its sequence send it into the nucleus, into the endoplasmic reticulum or into mitochondria.</p>
      <p class="note" data-at="13">The Human Protein Atlas has located more than 12,000 human proteins by staining them in cells.</p>`,
    local: `<h2 data-at="0.6">Proteins bind where they meet</h2>
      <p data-at="1.2">Two proteins can only bind if they are in the same place at the same time. These are the ${fmt(E)} interactions in this cell.</p>
      <div class="big cyan" data-at="7">${pct(ps.same)}%<small>in one compartment</small></div>
      <p data-at="10">The rest reach across a boundary: EGF outside the cell binds its receptor in the membrane, and the receptor binds GRB2 just inside. Of random pairs of proteins, only ${pct(ps.rnd)} per cent share a compartment.</p>
      <p class="note" data-at="17">Spatial maps help weed out interactions measured in a test tube between proteins that never meet in a living cell.</p>`,
    multi: `<h2 data-at="0.6">One protein, several places</h2>
      <p data-at="1.2">About half of human proteins are found in more than one place. Dotted lines join the copies of the ${multi.length} proteins here that live or work in two or three.</p>
      <p data-at="7">Beta-catenin glues cells together at the membrane, is destroyed in the cytoplasm and switches on genes in the nucleus.</p>
      <div class="big amber" data-at="13">${lostPct}%<small>of linked protein pairs</small></div>
      <p data-at="14.5">would lose touch if every protein stayed in its usual place. Proteins with several addresses tie the compartments together.</p>`,
    signal: `<h2 data-at="0.6">Signals cross the cell</h2>
      <p data-at="1.2">A growth signal outside the cell reaches the genes in the nucleus by passing from protein to protein.</p>
      <div class="big teal" data-at="5" data-say=""><span id="steps">0</span><small id="stepsWord">steps</small></div>
      <p data-at="19">The EGF receptor carries the signal across the membrane, the RAS relay passes it through the cytoplasm, and ERK itself travels through a nuclear pore to switch on ELK1 and SRF. That makes ${L} steps, one of them a move.</p>`,
    move: `<h2 data-at="0.6">Moving rewires the network</h2>
      <p data-at="1.2">In a resting cell the inflammation switch NF-κB waits in the cytoplasm, held by its inhibitor IκBα.</p>
      <p data-at="7">TNF outside the cell sets off a relay that marks IκBα for destruction.</p>
      <p data-at="13">Freed, NF-κB moves into the nucleus. It leaves ${nf.lost.length === 1 ? NET.name[nf.lost[0]] : nf.lost.length + ' partners'} behind and gains ${nf.gained.length === 1 ? 'a new partner' : nf.gained.length + ' new partners'}, ${names(nf.gained)}, which switch on inflammation genes.</p>
      <p data-at="19" class="amber">Same protein, new place, new partners, new job.</p>`,
    prox: `<h2 data-at="0.6">Mapping by proximity</h2>
      <p data-at="1.2">How are such maps made? Microscopes show where proteins sit. Proximity labelling fuses an enzyme to a bait protein, and it tags every protein within about ten nanometres.</p>
      <div class="big green" data-at="7">${tagged.length}<small>proteins tagged around ${sym[cProt[bait]]}</small></div>
      <p data-at="10">${direct === tagged.length ? `All of them bind ${sym[cProt[bait]]} directly.` : `${direct} of them bind ${sym[cProt[bait]]} directly; the others are neighbours on the same lysosome.`} Hundreds of baits together chart the neighbourhoods of a whole cell.</p>
      <p class="note" data-at="15">In this model the bubble is drawn far larger than ten nanometres.</p>`,
    disease: `<h2 data-at="0.6">Proteins in the wrong place</h2>
      <p data-at="1.2">Many disease mutations leave a protein able to work, but send it to the wrong place.</p>
      <p data-at="4">In cystic fibrosis, the F508del mutation makes the chloride channel CFTR fold badly. Quality control in the endoplasmic reticulum catches it, and it never reaches the membrane.</p>
      <p data-at="12">In nearly all patients with ALS, TDP-43 leaves the nucleus of motor neurons and clumps in the cytoplasm. It loses ${tdp.lost.length} splicing partners and gains ${tdp.gained.length} new ones there.</p>`,
    outro: `<h2 data-at="0.6">Spatial interactome</h2>
      <ul class="concepts" data-at="1.4">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-at="2.6">Now it's your turn. Search any protein, trace signals between compartments, set proteins moving, or tag a protein's neighbours.</p>
      <p data-at="3.4"><button class="btn primary" id="btnGoExplore" type="button">Explore the cell</button></p>
      <p class="credits" data-at="4.2">An illustrative, curated set of ${fmt(P)} well-studied human proteins and ${fmt(E)} documented interactions, placed in a model cell; a real cell makes about 20,000 kinds of protein. Places follow the Human Protein Atlas and UniProt. Ideas: Thul et al. 2017 (subcellular map of the human proteome); Go et al. 2021 (Human Cell Map); Cho et al. 2022 (OpenCell); Qin et al. 2021 (MuSIC); Lundberg &amp; Borner 2019. Narration: a synthetic voice (Kokoro).</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c.b - 0.05, o: -1 })),
      grow: Array.from(sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: c.a + parseFloat(el.dataset.grow), s: -1 })) });
  });

  buildCamera(path, bait);
  // ------------------------------------------------------------ timeline keys
  let a, b;
  key('cell_a', 0, 1);   // (the cell is on show throughout: its fade, the engine's, at 1 from the start)
  ramp('cell_org', 0.5, 3, 0, 1); ramp('cell_org_base', 1.5, 6, 0, 0.3);
  a = C.rooms.a; b = C.rooms.b;
  const used = [];
  for (let k = 1; k < ORGS.length; k++) {
    const t = a + 1.7 + 2 * (k - 1);
    ramp('cell_org', a + 1.5 + 2 * (k - 1), a + 2.8 + 2 * (k - 1), k, k + 1);
    const p = orgAnchor(k, t, used);
    used.push(p);
    labelAt(p, `<b>${ORGS[k]}</b>`, t, b - 0.6, 'cyn');
    // (sound effects: each compartment pops in, a step up a pentatonic scale)
    sfxCue(a + 1.5 + 2 * (k - 1), 'bubble', null, p, { pitch: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][k - 1] / 12), gain: 0.25, seq: true });
  }
  ramp('cell_shell', b - 1, b + 2, 1, 0.75);
  a = C.address.a; b = C.address.b;
  ramp('cell_nodes', a + 2, a + 9, 0, 1);
  [['EGFR@pm', 'on the cell surface'], ['HSPA5', 'inside the ER'], ['TOMM40', 'gate into mitochondria'], ['NPM1', 'in the nucleolus'], ['CAT', 'in a peroxisome'], ['GOLGA2', 'on the Golgi']]
    .forEach(([s, t], k) => label(CP(s), `<b>${sym[cProt[CP(s)]]}</b>${t}`, a + 7.5 + 0.8 * k, b - 0.6, ''));
  a = C.local.a; b = C.local.b;
  ramp('cell_routes', a + 3, a + 12, 0, 1);
  ramp('cell_ex', a + 10.5, a + 13, 0, 1); ramp('cell_ex_a', b - 2, b, 1, 0);
  label(CP('EGF'), '<b>EGF</b>outside', a + 10.5, b - 0.6, 'tl');
  label(CP('EGFR@pm'), '<b>EGFR</b>in the membrane', a + 11.2, b - 0.6, 'tl');
  label(CP('GRB2'), '<b>GRB2</b>just inside', a + 11.9, b - 0.6, 'tl');
  a = C.multi.a; b = C.multi.b;
  ramp('cell_ids', a + 2, a + 6, 0, 1);
  ramp('cell_focus', a + 7, a + 8.5, 0, 1); ramp('cell_focus', a + 12.5, a + 14, 1, 0);
  NET.pCopies[A('CTNNB1')].forEach((c, k) => label(c, `<b>CTNNB1</b>${['at the membrane', 'in the cytoplasm', 'in the nucleus'][k]}`, a + 7.4 + 0.6 * k, a + 13, 'amb'));
  ramp('cell_wmulti', a + 13, a + 15, 0, 1); ramp('cell_wmulti', b - 1.5, b + 0.5, 1, 0);
  a = C.signal.a; b = C.signal.b;
  ramp('cell_focus', a + 1, a + 3, 0, 1); ramp('cell_focus', b - 2, b, 1, 0); ramp('cell_path_a', b - 2, b, 1, 0);
  {
    const dur = 11.5 / L, pause = 0.25;
    let t = a + 5.5;
    key('cell_path', t, 0);
    label(path[0], `<b>EGF</b>growth signal`, a + 5, b - 1.2, 'tl');
    for (let k = 0; k < L; k++) {
      key('cell_path', t + dur - pause, k + 1);
      ST.hopEnds.push(t + dur - pause);
      const c = path[k + 1], moveStep = cProt[c] === cProt[path[k]];
      const tag = { 1: 'receptor', 4: 'RAS switch', 7: 'ERK', 8: 'ERK in the nucleus', 10: 'gene switch' }[k + 1];
      if (tag) label(c, `<b>${sym[cProt[c]]}</b>${tag}`, t + dur - pause - 0.2, b - 1.2, 'tl');
      if (moveStep) ST.travel.push({ from: path[k], to: c, t0: t, t1: t + dur - pause, a: b - 1.5, col: SIG_DOT });
      t += dur;
    }
  }
  a = C.move.a; b = C.move.b;
  const nfk = MOVES[MV.nfkb];
  ramp('cell_cue', a + 7, a + 11, 0, 1); ramp('cell_cue_a', a + 15, a + 17, 1, 0);
  ramp('cell_s' + MV.nfkb, a + 13, a + 17, 0, 1); ramp('cell_s' + MV.nfkb, b - 1.5, b, 1, 0);
  nfk.travelers.forEach(([f, to], k) => ST.travel.push({ from: f, to, t0: a + 13 + 0.3 * k, t1: a + 17 + 0.3 * k, a: b - 2, col: [1.0, 0.82, 0.3] }));
  label(CP('RELA@cyto'), '<b>RELA</b>NF-κB, waiting', a + 1.6, a + 13.5, 'amb');
  label(CP('NFKBIA'), '<b>IκBα</b>its inhibitor', a + 2.2, a + 15, 'amb');
  label(CP('TNF'), '<b>TNF</b>inflammation signal', a + 7, a + 12, 'tl');
  label(CP('RELA@nuc'), '<b>RELA</b>in the nucleus', a + 17, b - 1.5, 'amb');
  nf.gained.forEach((p, k) => label(NET.pCopies[p][0], `<b>${sym[p]}</b>new partner`, a + 17.6 + 0.5 * k, b - 1.5, 'grn'));
  a = C.prox.a; b = C.prox.b;
  ramp('cell_prox', a + 4, a + 6, 0, 1); ramp('cell_prox', b - 2, b, 1, 0);
  ramp('cell_prox_r', a + 4, a + 8, 0, 1);
  label(bait, `<b>${sym[cProt[bait]]}</b>bait`, a + 4, b - 1, 'grn');
  a = C.disease.a; b = C.disease.b;
  ramp('cell_s' + MV.cf, a + 5, a + 8, 0, 1); ramp('cell_s' + MV.cf, b - 1, b + 1, 1, 0);
  MOVES[MV.cf].fails.forEach(([f, to]) => ST.travel.push({ from: f, to, t0: a + 5, t1: a + 9, a: a + 9, fail: true, col: [1.0, 0.82, 0.3] }));
  label(CP('CFTR@er'), '<b>CFTR</b>caught in the ER', a + 5, b - 1, 'amb');
  label(CP('CFTR@pm'), '<b>CFTR</b>never arrives', a + 6, a + 11, 'amb');
  ramp('cell_s' + MV.als, a + 13, a + 17, 0, 1); ramp('cell_s' + MV.als, b - 1, b + 1, 1, 0);
  MOVES[MV.als].travelers.forEach(([f, to]) => ST.travel.push({ from: f, to, t0: a + 13, t1: a + 17, a: b - 1.5, col: [1.0, 0.82, 0.3] }));
  label(CP('TARDBP@nuc'), '<b>TDP-43</b>leaves the nucleus', a + 12.5, a + 16, 'amb');
  label(CP('TARDBP@cyto'), '<b>TDP-43</b>clumps in the cytoplasm', a + 16.5, b - 1, 'amb');
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);

  // ------------------------------------------------------------ sound effects
  // (sfxCue: story time, a sound, where it comes from: a protein's copy by index or 'SYM@place', an organelle as
  // { org: k }, [x, y, z] in the cell, none the cell's middle; its options; the compartments' bubbles are above)
  sfxCue(C.title.a + 0.4, 'rise', null, null, { dur: 2.5, gain: 0.5 });                      // the organelles appear
  sfxCue(C.address.a + 1.8, 'grow', null, null, { dur: 7, gain: 0.4 });                      // proteins arrive at their addresses
  sfxCue(C.local.a + 2.8, 'grow', null, null, { dur: 9, pitch: 0.85, gain: 0.35 });           // links only where proteins meet
  sfxCue(C.local.a + 10.3, 'link', null, 'EGFR@pm');                                         // EGF meets its receptor
  sfxCue(C.multi.a + 6.8, 'pulse', null, 'CTNNB1');                                          // beta-catenin's three copies glow
  sfxCue(C.signal.a + 5.3, 'spark', null, path[0]);                                          // the growth signal starts
  ST.hopEnds.forEach((t, k) => cProt[path[k + 1]] === cProt[path[k]]
    ? sfxCue(t - 0.7, 'whoosh', null, path[k + 1], { dur: 0.8, pitch: 1.1, seq: true })      // ERK moves into the nucleus
    : sfxCue(t, 'step', null, path[k + 1], { pitch: Math.pow(2, 2 * k / 12), gain: 0.35, seq: true }));   // each hand-over, a tone higher
  sfxCue(C.move.a + 7, 'spark', null, 'TNF', { pitch: 0.8 });                                 // the inflammation signal arrives
  sfxCue(C.move.a + 13, 'whoosh', null, 'RELA@nuc', { dur: 4, pitch: 0.9 });                  // NF-kB travels into the nucleus
  sfxCue(C.move.a + 17.4, 'ping', null, 'RELA@nuc');                                         // new partners there
  sfxCue(C.prox.a + 4, 'pulse', null, bait, { pitch: 0.8 });                                  // the labelling bubble spreads
  sfxCue(C.disease.a + 5, 'snap', null, 'CFTR@er');                                          // CFTR caught in the ER
  sfxCue(C.disease.a + 13, 'whoosh', null, 'TARDBP@nuc', { dur: 4, pitch: 0.8 });             // TDP-43 leaves the nucleus
  sfxCue(C.disease.a + 16.8, 'knock', null, 'TARDBP@cyto', { pitch: 1.3, gain: 0.5 });        // and clumps
  sfxCue(C.outro.a + 0.6, 'rise', null, null, { gain: 0.5 });                                // the recap

  // which proteins glow when the story focuses on a set
  ST.focusSets = { multi: NET.pCopies[A('CTNNB1')], signal: path };

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[CP('EGF'), CP('EGFR@pm')], [CP('EGFR@pm'), CP('GRB2')]], SIG, { radius: 0.0045, fade: SIG_A });
  const cue = nfk.cueCopies;
  setHighlight('cue', cue.slice(0, -1).map((c, k) => [c, cue[k + 1]]), SIG, { radius: 0.004, fade: SIG_A, hops: cue.slice(0, -1).map((_, k) => k + 1) });
  setHighlight('path', path.slice(0, -1).map((c, k) => [c, path[k + 1]]), SIG, { radius: 0.0055, fade: SIG_A, hops: path.slice(0, -1).map((_, k) => k + 1) });
  ST.cueLen = cue.length - 1;
  // (what the set draws from the story's own lists: its travelling proteins, the bait, the relay's length)
  GL.sets.cell.story({ travel: ST.travel, bait: ST.prox.bait, r: ST.prox.r, cueLen: ST.cueLen });

}

// ------------------------------------------------------------ camera: orbit the cell, lean in on the action
function buildCamera(path, bait) {
  const dirOf = list => latLonOf(v3.norm(list.reduce((s, c) => v3.add(s, v3.norm(cpos(c))), [0, 0, 0])));
  const at = (t, list, d, tilt, ease) => { const [la, lo] = dirOf(list); return [t, clamp(la, -60, 60), lo, d, tilt || 0, 0, ease ? 'east' : undefined, ease]; };
  const spinAround = (w, dLon, ease) => [w[0], w[1], w[2] + dLon, w[3], w[4], w[5], ease && 'east', ease];
  const nfAll = [...NET.pCopies[A('RELA')], CP('NFKBIA'), CP('TNF')];
  const cf = NET.pCopies[A('CFTR')], tdpC = NET.pCopies[A('TARDBP')];
  const wp = [[0, 16, 30, 3.5, 0, 0], [C.rooms.a, 14, 70, 3.2, 0, 0, 'east', 'spin'],
    [C.rooms.b - 2, 12, 250, 3.0, 0, 0, 'east', 'spin'],
    [C.address.a + 2, 18, 260, 3.0, 0, 0], [C.address.b, 12, 360, 3.0, 0, 0, 'east', 'spin'],
    at(C.local.a + 8, [CP('EGF'), CP('EGFR@pm'), CP('GRB2')], 1.9), spinAround(at(C.local.b - 1, [CP('EGF'), CP('EGFR@pm'), CP('GRB2')], 2.1), 18, 'spin'),
    spinAround(at(C.multi.a + 4, NET.pCopies[A('CTNNB1')], 2.6), -25), spinAround(at(C.multi.b - 1, NET.pCopies[A('CTNNB1')], 2.9), 25, 'spin'),
    at(C.signal.a + 4, path, 2.5), spinAround(at(C.signal.b - 2, path, 2.6), 30, 'spin'),
    at(C.move.a + 4, nfAll, 2.3), spinAround(at(C.move.b - 1, nfAll, 2.3), 25, 'spin'),
    at(C.prox.a + 4, [bait], 1.25), spinAround(at(C.prox.b - 1, [bait], 1.35), 30, 'spin'),
    at(C.disease.a + 4, cf, 2.4), at(C.disease.a + 11, cf, 2.4, 0),
    at(C.disease.a + 14, tdpC, 2.2), spinAround(at(C.disease.b - 1, tdpC, 2.3), 30, 'spin'),
    [C.outro.b, 18, 200, 3.4, 0, 0]];
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5], w[7]];
  });
}
// where to pin an organelle's label at time t: an instance on the side facing the camera,
// away from the labels already placed
function orgAnchor(k, t, used) {
  const cd = camDir(camAt(t));
  const score = p => v3.dot(v3.norm(p), cd) * 0.6 + Math.min(...used.map(u => v3.len(v3.sub(u, p))), 0.6);
  const pick = list => list.reduce((b, p) => (score(p) > score(b) ? p : b));
  const { nuc, nucl } = CELL;
  if (k === 1) return v3.add(nuc.c, v3.mul(v3.norm(v3.add(cd, [0, 0.9, 0])), nuc.r));
  if (k === 2) return nucl.c;
  if (k === 3) {
    const cands = [];
    for (let i = 0; i < 300; i++) {
      const d = v3.norm([Math.cos(i * 2.39), Math.sin(i * 0.7) * 0.8, Math.sin(i * 2.39)]);
      if (CELL.erMask(d, 2) > 0.4 && v3.dot(d, cd) > 0.3) cands.push(v3.add(nuc.c, v3.mul(d, CELL.er.r[2])));
    }
    return cands.length ? pick(cands) : CM.GL.orgAnchor[3];
  }
  if (k === 4) return CM.GL.orgAnchor[4];
  if (k === 5) return pick(CELL.mitos.map(o => o.c));
  if (k === 6) return pick(CELL.lysos.map(o => o.c));
  if (k === 7) return pick(CELL.endos.map(o => o.c));
  if (k === 8) return pick(CELL.peroxs.map(o => o.c));
  return pick(CELL.mts.map(m => m[Math.min(m.length - 1, 7)]));
}
// 0..1 progress over a segment of length D: smoothstep, or for 'spin' segments a steady
// slow turn with short eased starts and stops (trapezoidal speed profile)
const smoothSeg = (t, D) => smooth(t / D);
function spinEase(t, D) {
  const r = Math.min(2.5, D / 3);
  if (t <= 0) return 0;
  if (t >= D) return 1;
  const v = 1 / (D - r); // cruise speed so the ramps plus cruise cover 0..1
  if (t < r) return v * t * t / (2 * r);
  if (t > D - r) return 1 - v * (D - t) * (D - t) / (2 * r);
  return v * (t - r / 2);
}
// the waypoints' camera at time t, [lat, lon, dist above the surface, tilt, heading], into o where given (storyCam's, kept:
// no new array a frame) or a new array
function camAt(t, o) {
  const wp = ST.wp;
  o = o || [0, 0, 0, 0, 0];
  if (t <= wp[0][0]) return camPut(o, wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = (b[6] === 'spin' ? spinEase : smoothSeg)(t - a[0], b[0] - a[0]);
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return camPut(o, wp[wp.length - 1]);
}
function camPut(o, w) { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; }

// the camera's direction from the cell's middle at [lat, lon] (degrees): the hand-written story's camera looked at the
// point of the cell's surface there, from further out along the same line (its tilt and heading are 0 throughout)
function camDir(c) {
  const la = c[0] * D2R, lo = c[1] * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
}
// [lat, lon, dist above the surface] as the engine's view [az, el, dist, tx, ty, tz], looking at the cell's middle along
// that line (the same picture: the surface point is on it), and back
// (into o where given, storyCam's kept array)
const toView = (c, o) => { o = o || new Array(6); o[0] = c[1] + 90; o[1] = c[0]; o[2] = c[2] + 1; o[3] = o[4] = o[5] = 0; return o; };
const fromView = v => [v[1], v[0] - 90, v[2] - 1, 0, 0];
// the story's view at time t (frame, enterExplore, the headset's xrPlace), then the narrow factor (1) and FIT's shift (none)
// (one kept array, written every frame: its users read it at once or copy it)
const _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
function storyCam(t) { return toView(camAt(t, _camC), _camV); }
// the cell never turns to meet the camera (it is the only set)
const setYaw = () => 0;

// ---------------------------------------------------------------- labels --
// Story labels are pinned to a set's anchor for a stretch of story time; each
// set also brings its own labels, shown whenever its params call for them.
const LBL = { story: ST.labels, sets: [], extra: [] };
function labelEl(html, cls) {
  const el = document.createElement('div');
  el.className = 'lbl ' + (cls || '');
  el.innerHTML = html;
  el.style.opacity = 0;
  $('#labels').appendChild(el);
  return el;
}
// a label's rest after its bold part; a long one (more than a mark such as ' · hub' or ' · 1.2×') gives way on narrow
// screens (placeLabels)
const sfxSpan = r => (!r ? '' : String(r).length > 8 ? `<span class="sx">${esc(r)}</span>` : esc(r));
function buildSetLabels() {
  for (const k of SET_ORDER) for (const L of GL.sets[k].labels || []) {
    // (a label's text may be a function: it follows what the set shows, and the pass story's language, see labelText)
    const fn = typeof L.text === 'function' ? L.text : null, [b, r] = fn ? fn() : L.text;
    LBL.sets.push({ kind: 'set', el: labelEl(`<b>${esc(b)}</b>${sfxSpan(r)}`, L.cls), set: k, at: L.at, alpha: L.alpha, minor: !!L.minor, o: -1,
      fn, tx: fn ? b + '|' + r : '', none: !b && !r, cls: L.cls });
  }
}
// a story label on a protein's copy i (or at a point p: labelAt), shown from tIn to tOut; its words kept for the headset's
// sprite (txt: the bold name, the rest and its colour, teal among them)
function label(i, html, tIn, tOut, cls) {
  const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
  ST.labels.push({ kind: 'story', el, set: 'cell', at: i >= 0 ? cpos(i) : [0, 0, 0], tIn, tOut, o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls || ''] });
}
function labelAt(p, html, tIn, tOut, cls) {
  label(-1, html, tIn, tOut, cls);
  ST.labels[ST.labels.length - 1].at = p;
}
// a set label shows as far as its set is in and its own rule allows
// (labels a set marks as minor give way on narrow screens)
const setLabelAlpha = (L, S) => {
  const a = S[L.set + '_a'] || 0;
  if (a < 0.5 || (L.minor && !GL.wide && !XR.on)) return 0;
  const v = (2 * a - 1) * clamp(L.alpha ? L.alpha(S) : 1, 0, 1);
  if (v > 0) labelText(L);
  return L.none ? 0 : v;
};
// where a label points, in the world's own coordinates (a life-size set through its holder, GL.life: the pass story's fish)
const _v = new THREE.Vector3();
function labelPos(L, out) {
  const p = anchorOf(L.set, L.at), g = GL.sets[L.set].group;
  out.set(p[0], p[1], p[2]).applyMatrix4(g.matrix);
  return g.parent === GL.life ? out.applyMatrix4(GL.life.matrix) : out;
}
// labels on screen: pinned next to their point, nudged down where they would overlap, and
// kept clear of the side panel, the timeline and the edge of the screen
const _placed = [];
// (v224) where the side panel and the timeline are, read at the start of a page's frame (labelRead, frame), before the
// frame writes anything, so the read finds the layout done and forces none; placeLabels reads them itself in a frame
// that did not (the stories with frames of their own)
const LRECT = { f: -1, pr: null, bar: 0 };
function labelRead() {
  LRECT.f = window.__frames || 0;
  LRECT.pr = $('#panel').getBoundingClientRect(); LRECT.bar = $('#bar').getBoundingClientRect().top || window.innerHeight;
}
// A story may fade labels itself (the airports: behind the globe): labelFade(null) once a frame gives what it needs (fc),
// labelFade(L, fc) a label's factor; without it every label is as alphaOf says. The rows are kept (no arrays a frame)
const _lvis = [], _lrow = [], _lbox = [], _lvisBy = (p, q) => p[2] - q[2];
function placeLabels(list, alphaOf) {
  _placed.length = 0; _lvis.length = 0;
  const W = window.innerWidth, H = window.innerHeight, fade = typeof labelFade === 'function', fc = fade ? labelFade(null) : null;
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  const pr = LRECT.pr, barTop = LRECT.bar;
  for (const L of list) {
    let o = alphaOf(L), x = 0, y = 0;
    if (fade && o > 0.001) o *= labelFade(L, fc);
    o = Math.round(o * 100) / 100;
    if (o > 0) {
      labelPos(L, _v).applyMatrix4(GL.world.matrixWorld).project(GL.camera);
      if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) o = 0;
    }
    if (o > 0) {
      // (on a narrow screen a label's long rest is left out: the panel says it, and the scene there is small)
      if (L.nar !== !GL.wide) { L.nar = !GL.wide; const sx = L.el.querySelector('.sx'); if (sx) sx.style.display = L.nar ? 'none' : ''; L.w = 0; }
      if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
      const sx = (_v.x * 0.5 + 0.5) * W;
      x = sx + 9; y = (-_v.y * 0.5 + 0.5) * H - 11;
      if (pr.width && y + L.h > pr.top && y < pr.bottom && x < pr.right + 6) {
        // a point just beside the panel keeps its label next to the panel; one behind it shows none
        if (GL.wide && sx > pr.right - 40) x = pr.right + 6; else o = 0;
      }
      if (y + L.h > barTop - 4 || y < 50) o = 0;
      x = Math.max(6, Math.min(x, W - L.w - 6));
    }
    if (o !== L.o) { L.el.style.opacity = o; L.o = o; }
    if (o <= 0) continue;
    const r = _lrow[_lvis.length] || (_lrow[_lvis.length] = [null, 0, 0]);
    r[0] = L; r[1] = x; r[2] = y; _lvis.push(r);
  }
  _lvis.sort(_lvisBy);
  for (const r of _lvis) {
    const L = r[0], x = r[1];
    let y = r[2];
    for (let pass = 0; pass < 6; pass++) {
      let hit = null;
      for (const b of _placed) if (x < b[0] + b[2] && b[0] < x + L.w && y < b[1] + b[3] && b[1] < y + L.h) { hit = b; break; }
      if (!hit) break;
      y = hit[1] + hit[3] + 2;
    }
    const b = _lbox[_placed.length] || (_lbox[_placed.length] = [0, 0, 0, 0]);
    b[0] = x; b[1] = y; b[2] = L.w; b[3] = L.h; _placed.push(b);
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    r[0] = null;
  }
}


// ------------------------------------------------------------ panel update --
let curCh = null;
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    // which proteins glow while a chapter shows a set of them (beta-catenin's copies, the growth signal's path)
    const fs = ST.focusSets && ST.focusSets[c.key];
    setFocus(fs || null, c.key === 'signal');
    ST.items.forEach(it => it.sec.classList.toggle('on', it.ch === c));
    curCh = c;
    $('#panel').scrollTop = 0;
  }
  const it = ST.items.find(x => x.ch === c);
  let fresh = null;
  for (const e of it.els) {
    const o = Math.round(fadeVal(t, e.at, e.out, 0.6) * 100) / 100;
    if (o !== e.o) {
      if (e.o <= 0 && o > 0 && !e.el.classList.contains('credits')) fresh = e.el;
      e.el.style.opacity = o; e.o = o; e.el.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
  }
  // on a short (phone) panel, scroll just far enough that a line that has just appeared is not below the fold
  if (fresh) {
    const p = $('#panel'), over = fresh.getBoundingClientRect().bottom - (p.getBoundingClientRect().bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) p.scrollTo({ top: p.scrollTop + over, behavior: 'smooth' });
  }
  if (c.key === 'title') {
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
  // the growth signal's steps, counted as they are taken
  if (c.key === 'signal') {
    const n = ST.hopEnds.filter(x => t >= x).length;
    $('#steps').textContent = n;
    $('#stepsWord').textContent = n === 1 ? 'step' : 'steps';
  }
}
// ------------------------------------------------------------- timeline UI --
function trackHTML() {
  const tr = $('#track');
  tr.innerHTML = '<div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%">${c.name}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
}
// (the track's ticks and names: trackHTML, the story's own where it makes them again)
function buildTimeline() {
  const tr = $('#track');
  trackHTML();
  const seekAt = ev => {
    const r = tr.getBoundingClientRect();
    APP.seek(clamp((ev.clientX - r.left) / r.width, 0, 1) * T_END);
  };
  let drag = false;
  tr.addEventListener('pointerdown', ev => { drag = true; tr.setPointerCapture(ev.pointerId); seekAt(ev); });
  tr.addEventListener('pointermove', ev => { if (drag) seekAt(ev); });
  tr.addEventListener('pointerup', () => { drag = false; });
  tr.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') { APP.seek(APP.t + 5); ev.preventDefault(); }
    if (ev.key === 'ArrowLeft') { APP.seek(APP.t - 5); ev.preventDefault(); }
  });
  $('#play').addEventListener('click', () => APP.togglePlay());
  // slideshow: Next and this story's switch, in the shell's row at the foot of the panel (an older shell has none)
  if ($('#slides')) { $('#btnNext').addEventListener('click', slideNext); $('#btnSlides').addEventListener('click', slideToggle); }
  if ($('#btnNextBar')) $('#btnNextBar').addEventListener('click', slideNext);   // Next beside Play (phones)
}
const ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 16 16"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';
let lastTick = -1;
function updateTimeline(t, playing) {
  const p = (100 * t / T_END).toFixed(2);
  if (p !== lastTick) {
    $('#track .done').style.width = p + '%';
    $('#track .knob').style.left = p + '%';
    $('#track').setAttribute('aria-valuenow', Math.round(t));
    const m = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    $('#clock').textContent = m(t) + ' / ' + m(T_END);
    const c = CH.find(c => t >= c.na && t < c.nb) || CH[CH.length - 1];
    document.querySelectorAll('#track .name').forEach(n => n.classList.toggle('cur', n.dataset.k === c.key));
    lastTick = p;
  }
  const want = playing ? 'pause' : 'play';
  const btn = $('#play');
  if (btn.dataset.s !== want) { btn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; btn.dataset.s = want; btn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
  slideDOM();
}

// ================================================================ EXPLORE ==
// Explore mode: the cell and five tabs (Protein, Paths, Places, Moves, Proximity), the hand-written story's panes and their
// headset twins (draw*Pane, e6_panels.js); what the panes pick reaches the cell through its params (exploreStep)
const X = { scene: 'cell', ctl: {}, t0: 0, color: 'place', cell: 'on', routes: 0.7, sel: -1, selCopy: -1, path: null, count: 0, iso: -1, tab: 'protein',
  scen: new Array(MOVES.length).fill(0), moveT: new Array(MOVES.length).fill(-1), bait: -1, proxR: 0.09 };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
const XS = {};
// the explore camera, a view [az, el, dist, tx, ty, tz] (the engine's): about the cell's middle (toView, e3_story.js)
const orbit = { cur: [130, 18, 4.4, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.4 };
const CUE_S = 1.6, MOVE_S = 3.2;
// the cell has no controls of its own (the panes and the bar below are the story's): the engine's frame asks for its view
// by them all the same (viewCam: none, so its default)
const ctlsOf = k => GL.sets[k].controls || [];
const ctlValue = (k, c) => (X.ctl[k] && X.ctl[k][c.key] !== undefined ? X.ctl[k][c.key] : c.options[0][0]);
const ctlOf = (k, key) => ctlsOf(k).find(c => c.key === key);
const CAM_ALIAS = {}, API = {};
function camFor(k, v) {
  const c = GL.sets[k].cam || {}, al = CAM_ALIAS[k] || {};
  for (const x of [al[v], v]) if (x && c[x]) return x;
  return null;
}
const viewCam = k => { const c = ctlOf(k, 'view'); return c ? camFor(k, ctlValue(k, c)) : null; };
const api = k => API[k] || (API[k] = (GL.sets[k] && GL.sets[k].api ? GL.sets[k].api() : null) || {});
// work for the next frame, once the sets have drawn what was just picked (their anchors follow their params)
const NEXT = [];

const scenNow = () => MOVES.map((_, k) => XS['cell_s' + k]);
// which copies are there (isThere, the model's) follows how far each move has gone in explore mode
const syncScen = () => { for (let k = 0; k < MOVES.length; k++) CM.SCEN[k] = XS['cell_s' + k]; };

function exploreStep(dt, now) {
  const k = 1 - Math.exp(-dt * 5);
  const pathOn = X.path && X.tab === 'path';
  const tg = { cell_wplace: X.color === 'place' ? 1 : 0, cell_wmulti: X.color === 'multi' ? 1 : 0, cell_wdeg: X.color === 'deg' ? 1 : 0,
    cell_shell: X.cell === 'on' ? 1 : X.cell === 'faint' ? 0.35 : 0,
    cell_route_a: X.routes * (pathOn ? 0.3 : 1), cell_focus: pathOn ? 1 : 0,
    cell_prox: X.tab === 'prox' && X.bait >= 0 ? 1 : 0, cell_prox_r: X.proxR };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.cell_path = Math.min(X.path.length - 1, XS.cell_path + dt * 1.6);
  XS.cell_selp = Math.min(1, XS.cell_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.cell_a = 1; XS.cell_x = 1; XS.cell_iso = X.iso; XS.cell_sel = X.sel; XS.cell_bait = X.bait;
  // moves: an optional cue (the signal), then the proteins travel
  let cue = -1;
  MOVES.forEach((m, j) => {
    const n = 'cell_s' + j, want = X.scen[j];
    if (want && X.moveT[j] >= 0) {
      const el = (now - X.moveT[j]) / 1000, hasCue = m.cueCopies.length > 1, start = hasCue ? CUE_S : 0;
      if (hasCue && el < CUE_S + 1.2) cue = j;
      if (el > start) XS[n] = Math.min(1, XS[n] + dt / MOVE_S);
    } else if (!want) XS[n] = Math.max(0, XS[n] - dt / (MOVE_S * 0.7));
  });
  if (cue !== X.cueOn) {
    X.cueOn = cue;
    const cc = cue >= 0 ? MOVES[cue].cueCopies : null;
    setHighlight('xcue', cc ? cc.slice(0, -1).map((c, i) => [c, cc[i + 1]]) : null, SIG, { radius: 0.004, fade: SIG_A, hops: cc ? cc.slice(0, -1).map((_, i) => i + 1) : null });
  }
  if (cue >= 0) {
    const el = (now - X.moveT[cue]) / 1000;
    XS.cell_cue = (MOVES[cue].cueCopies.length - 1) * clamp(el / CUE_S, 0, 1);
    XS.cell_cue_a = 1 - smooth((el - CUE_S - 0.4) / 0.8);
  }
  // (the travelling proteins of a move under way: the set draws them from cell_s0 ... cell_s6)
  syncScen();
  return XS;
}
function setMove(j, on) {
  if (!!X.scen[j] === !!on) return;
  X.scen[j] = on ? 1 : 0;
  // (sound effects: a move starts: a whoosh where its protein goes, a snap where a failing one is caught; undone: a swell)
  const mv = MOVES[j], tr = mv.travelers[0], fl = mv.fails[0];
  if (!on) sfxAct('rise', null, null, { dur: 1 });
  else if (tr) sfxAct('whoosh', null, tr[1], { dur: 1.6 });
  else if (fl) sfxAct('snap', null, fl[0]);
  X.moveT[j] = on ? performance.now() : -1;
  renderMoves();
  // paths and the selected protein may change once the proteins have moved
  clearTimeout(setMove.t);
  setMove.t = setTimeout(() => { if (X.sel >= 0) renderProtein(X.sel); if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false); renderProx(); }, (CUE_S + MOVE_S) * 1000 + 200);
}
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = /\s(to|-|–|>)\s/i.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(NET.sym[i])}</b><span>${esc(NET.name[i])}, ${esc(NET.role[i])}</span><em>${esc(wherePlaces(i))}</em></li>`).join('');
    list.classList.add('on'); input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => { hi = -1; render(); });
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (!items.length) return;
      hi = (hi + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; render(); ev.preventDefault();
    } else if (ev.key === 'Enter') {
      const pick = hi >= 0 ? items[hi] : null;
      close(); onPick(pick, input.value); ev.preventDefault();
    } else if (ev.key === 'Escape') close();
  });
  list.addEventListener('mousedown', ev => {
    const li = ev.target.closest('li');
    if (li) { ev.preventDefault(); close(); onPick(+li.dataset.i, input.value); }
  });
}
function runQuery(q) {
  const parts = q.split(/\s+(?:to|->|-|–|—|>)\s+/i);
  if (parts.length === 2) {
    const s = findProtein(parts[0]), t = findProtein(parts[1]);
    showTab('path');
    $('#pf').value = s >= 0 ? NET.sym[s] : parts[0]; $('#pt').value = t >= 0 ? NET.sym[t] : parts[1];
    runPath(s, t);
  } else {
    const i = findProtein(q);
    if (i >= 0) { showTab('protein'); selectProtein(i); } else renderProtein(-2, q);
  }
}

// ------------------------------------------------------------------ panes --
const TABS = [['protein', 'Protein'], ['path', 'Paths'], ['places', 'Places'], ['moves', 'Moves'], ['prox', 'Proximity']];
const PATH_PRESETS = [['EGF', 'SRF', 'EGF to SRF'], ['TNF', 'RELA', 'TNF to NF-κB'], ['SCAP', 'CREBBP', 'SCAP to CBP']];
const PROX_PRESETS = ['LAMTOR1', 'SEC61B', 'NUP153', 'TOMM20', 'EGFR'];
const QUICK = ['CTNNB1', 'RELA', 'TP53', 'KPNB1', 'CFTR', 'TARDBP'];
function buildExplore() {
  $('#explore').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Search a protein, or type EGF to SRF" autocomplete="off" spellcheck="false" aria-label="Search proteins or a path" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === 'protein'}">${n}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div class="pane${k === 'protein' ? ' on' : ''}" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  attachSuggest($('#q'), $('#qs'), (i, text) => {
    if (i !== null && i !== undefined) { $('#q').value = NET.sym[i]; showTab('protein'); selectProtein(i); } else runQuery(text);
  });
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#pane-path').innerHTML = `
    <h3>Shortest paths</h3><p class="sub">Fewest steps between two proteins. A step is a binding, or a move from one place to another.</p>
    <div class="row"><div class="field"><label for="pf">From</label><input id="pf" autocomplete="off" spellcheck="false"><ul class="sugg" id="pfs"></ul></div>
    <div class="field"><label for="pt">To</label><input id="pt" autocomplete="off" spellcheck="false"><ul class="sugg" id="pts"></ul></div></div>
    <div class="actions"><button class="btn primary" type="button" id="pgo">Find shortest path</button>
    ${PATH_PRESETS.map(([s, t, n]) => `<button class="btn" type="button" data-pre="${s} ${t}">${n}</button>`).join('')}
    <button class="btn" type="button" id="prand">Random pair</button></div><div id="presult"></div>`;
  const pickField = id => (i, text) => { const v = i !== null && i !== undefined ? i : findProtein(text); if (v >= 0) $(id).value = NET.sym[v]; };
  attachSuggest($('#pf'), $('#pfs'), pickField('#pf'));
  attachSuggest($('#pt'), $('#pts'), pickField('#pt'));
  $('#pgo').addEventListener('click', () => runPath(findProtein($('#pf').value), findProtein($('#pt').value)));
  $('#pane-path').querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    const [s, t] = b.dataset.pre.split(' ');
    $('#pf').value = s; $('#pt').value = t; runPath(A(s), A(t));
  }));
  $('#prand').addEventListener('click', () => {
    const r = Math.random, s = Math.floor(r() * NET.P), t = Math.floor(r() * NET.P);
    $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t]; runPath(s, t);
  });
  renderProtein(-1); renderPlaces(); renderMoves(); renderProx(); renderPathResult();

  // view controls in the bottom bar
  const seg = (name, opts) => `<div class="seg" data-ctl="${name}" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X[name] === v}">${n}</button>`).join('')}</div>`;
  $('#viewctl').innerHTML = `
    <div class="grp"><span>Color</span>${seg('color', [['place', 'Place'], ['multi', 'Addresses'], ['deg', 'Partners'], ['plain', 'Plain']])}</div>
    <div class="grp"><span>Organelles</span>${seg('cell', [['on', 'On'], ['faint', 'Faint'], ['off', 'Off']])}</div>
    <div class="grp opt"><span>Interaction lines</span><input type="range" id="rta" min="0" max="1.6" step="0.05" value="${X.routes}" aria-label="Interaction line brightness"></div>`;
  $('#viewctl [data-v="multi"]').title = 'Number of places a protein is found in: grey one, amber two, teal three';
  $('#viewctl').addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]');
    if (!b) return;
    setView(b.parentElement.dataset.ctl, b.dataset.v);
  });
  $('#rta').addEventListener('input', ev => { X.routes = +ev.target.value; });
}
function setView(name, v) {
  X[name] = v;
  document.querySelectorAll(`[data-ctl="${name}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  updateExtraLabels();
}
function showTab(k) {
  X.tab = k;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
  // (five tabs overflow a phone's panel: the row scrolls so the chosen one shows)
  const tb = $('#explore .tabs'), on = tb && tb.querySelector(`[data-tab="${k}"]`);
  if (on) { const r = on.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.width && (r.left < q.left || r.right > q.right)) tb.scrollLeft += r.left - q.left - 8; }
  document.querySelectorAll('#explore .pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k));
  if (k !== 'places' && X.iso >= 0) { X.iso = -1; renderPlaces(); }
  if (k === 'prox' && X.bait < 0) setBait(X.selCopy >= 0 ? X.selCopy : CP('LAMTOR1'), false);
  if (k === 'prox') renderProx();
  updateExtraLabels();
}
const chip = (p, c) => `<button type="button" data-i="${p}" title="${esc(NET.name[p])}, ${esc(NET.role[p])}">${c !== undefined ? `<span class="sw" style="background:${placeCss(c)}"></span>` : ''}${esc(NET.sym[p])}</button>`;
function renderProtein(i, q) {
  const pane = $('#pane-protein');
  if (i < 0) {
    pane.innerHTML = `${i === -2 ? `<p class="empty">No protein matches “${esc(q)}”. Try a gene symbol like TP53, or a name like insulin.</p>` : '<p class="empty">Search above, or click any protein in the cell, to see where it works and whom it meets there.</p>'}
      <div class="quick">${QUICK.map(c => `<button type="button" data-c="${c}">${c} ${esc(NET.name[A(c)])}</button>`).join('')}</div>`;
    pane.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => selectProtein(A(b.dataset.c))));
    return;
  }
  const { sym, name, role, pPlaces, pCopies, pDeg } = NET;
  const info = reachInfo(i), groups = partnersByPlace(i);
  const moves = MOVES.filter(m => [m.rest, m.on, m.gone, m.fail].join(' ').split(/\s+/).some(t => t.split('@')[0] === sym[i]));
  const where = pCopies[i].map(c => `<li><span class="sw" style="background:${placeCss(NET.cPlace[c])}"></span>${esc(placeName(NET.cPlace[c]))}${isThere(c) ? '' : ' <small>(not now)</small>'}</li>`).join('');
  pane.innerHTML = `<h3>${esc(sym[i])} ${esc(name[i])}</h3><p class="sub">${esc(role[i])}</p>
    <dl class="stats">
      <dt>Found in</dt><dd><ul class="wherelist">${where}</ul></dd>
      <dt>Partners</dt><dd>${pDeg[i]}<small>${pDeg[i] === 1 ? 'protein binds it' : 'proteins bind it'}</small></dd>
      <dt>Reach</dt><dd>${info.n ? `${info.avg.toFixed(2)} steps on average to ${fmt(info.n)} proteins<small>farthest: ${info.fd} steps, to ${esc(sym[info.far])}</small>` : 'No connections right now'}</dd>
      ${moves.length ? `<dt>Moves</dt><dd>${moves.map(m => `<button class="btn" type="button" data-mv="${m.key}" style="padding:3px 9px;font-size:13px;margin:0 6px 4px 0">${esc(m.name)}</button>`).join('')}</dd>` : ''}
    </dl>
    <div class="actions"><button class="btn" type="button" id="aPath">Find a path from here</button><button class="btn" type="button" id="aProx">Tag its neighbours</button></div>
    ${[...groups.entries()].map(([pl, l]) => `<p class="grp-h"><span class="sw" style="background:${placeCss(pl)}"></span>${l.length} in the ${esc(placeShort(pl))}${pPlaces[i].length > 1 || l.some(x => x.across >= 0) ? '' : ''}</p>
      <div class="chips">${l.map(x => chip(x.p, x.across >= 0 ? x.across : undefined)).join('')}</div>`).join('') || '<p class="empty">No interactions in this map.</p>'}`;
  pane.querySelectorAll('.chips').forEach(el => el.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectProtein(+b.dataset.i); }));
  pane.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => { showTab('moves'); setMove(MV[b.dataset.mv], !X.scen[MV[b.dataset.mv]]); }));
  $('#aPath').addEventListener('click', () => { $('#pf').value = sym[i]; $('#pt').value = ''; showTab('path'); $('#pt').focus(); });
  $('#aProx').addEventListener('click', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
}
function selectProtein(i, fly = true, copy) {
  X.sel = i;
  if (i >= 0) {
    const cs = NET.pCopies[i];
    X.selCopy = copy !== undefined ? copy : cs.find(isThere) ?? cs[0];
    if (fly) sfxAct('pick', null, X.selCopy);   // (sound effects: a protein picked)
    const pairs = [];
    for (const c of cs) for (let k = NET.adjS[c]; k < NET.adjS[c + 1]; k++) if (NET.adjT[k] === 0) pairs.push([c, NET.adj[k]]);
    setHighlight('sel', pairs, [0.30, 0.88, 1.0], { radius: 0.0016, spread: 0.5, seed: i + 1 });
    XS.cell_selp = 0;
    if (fly) {
      const cen = cs.reduce((s, c) => v3.add(s, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      const spread = cs.length > 1 ? Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), v3.mul(cen, 1 / cs.length))))) : 0;
      flyTo(la, lo, clamp(1.3 + 2.4 * spread, 1.3, 2.8));
    }
    if (fly && X.tab !== 'protein' && X.tab !== 'path') showTab('protein');
  } else { X.selCopy = -1; setHighlight('sel', null); }
  renderProtein(i);
  updateExtraLabels();
}
function runPath(s, t, fly = true) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two proteins from the suggestions, for example EGF and SRF.';
  else if (s === t) X.pathErr = 'Pick two different proteins.';
  const res = X.pathErr ? null : bestPath(s, t);
  if (!X.pathErr && !res) X.pathErr = 'No path connects these proteins in this cell right now. Some paths open up once proteins move: try the Moves tab.';
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XS.cell_path = 0;
  setFocus(X.path, true);
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, SIG,
    { radius: 0.0042, fade: SIG_A, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  renderPathResult(); updateExtraLabels();
  // (sound effects: a new path found: its steps one after another, a tone higher each, then a chime at its end)
  if (X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', null, X.path[k + 1], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', null, X.path[L], { delay: 0.14 * L + 0.05 });
  }
  if (X.path && fly) {
    const cen = X.path.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), n = X.path.length, m = v3.mul(cen, 1 / n);
    const spread = Math.max(...X.path.map(c => v3.len(v3.sub(cpos(c), m))));
    const [la, lo] = latLonOf(cen);
    flyTo(la, lo, clamp(1.2 + 3.0 * spread, 1.4, 3.6));
  }
}
function pathSteps(p) {
  const { sym, cProt, cPlace } = NET;
  return p.slice(0, -1).map((a, k) => {
    const b = p[k + 1];
    if (cProt[a] === cProt[b]) return { move: true, text: `<b>${esc(sym[cProt[a]])}</b> moves into the ${esc(placeShort(cPlace[b]))}`, sub: `${placeName(cPlace[a])} → ${placeName(cPlace[b])}`, a, b };
    const where = cPlace[a] === cPlace[b] ? `in the ${placeShort(cPlace[a])}` : `across ${placeShort(cPlace[a])} and ${placeShort(cPlace[b])}`;
    return { move: false, text: `<b>${esc(sym[cProt[a]])}</b> binds <b>${esc(sym[cProt[b]])}</b>`, sub: where, a, b };
  });
}
function renderPathResult() {
  const el = $('#presult');
  if (!el) return;
  if (X.pathErr) { el.innerHTML = `<p class="empty">${esc(X.pathErr)}</p>`; return; }
  if (!X.path) { el.innerHTML = '<p class="empty">Choose two proteins, or try one of the examples.</p>'; return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  const places = new Set(p.map(c => NET.cPlace[c]));
  el.innerHTML = `<div class="result teal">${L} ${L === 1 ? 'step' : 'steps'}</div>
    <p class="sub">${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}The path visits ${places.size} ${places.size === 1 ? 'place' : 'places'}.
    ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short paths.` : 'It is the only path this short.'}</p>
    <ol class="hops teal">${steps.map(s => `<li><div>${s.text}<br><span>${esc(s.sub)}</span></div><span></span></li>`).join('')}</ol>`;
}
function placeCounts() {
  if (X.pc) return X.pc;
  const { NC, E, eu, ev, cPlace } = NET, rest = new Array(8).fill(0);
  const s = PLACES.map(() => ({ n: 0, inside: 0, across: 0, top: [] }));
  for (let c = 0; c < NC; c++) if (present(c, rest)) s[cPlace[c]].n++;
  for (let e = 0; e < E; e++) { const a = cPlace[eu[e]], b = cPlace[ev[e]]; if (a === b) s[a].inside++; else { s[a].across++; s[b].across++; } }
  const ord = Array.from({ length: NC }, (_, c) => c).sort((x, y) => NET.cDeg[y] - NET.cDeg[x]);
  for (const c of ord) { const t = s[cPlace[c]].top, sy = NET.sym[NET.cProt[c]]; if (t.length < 3 && !t.includes(sy)) t.push(sy); }
  return (X.pc = s);
}
function renderPlaces() {
  const s = placeCounts();
  $('#pane-places').innerHTML = `<h3>Places</h3>
    <p class="sub">The compartments of the model cell. Select one to isolate it and its interactions.</p>
    <ul class="legend places">${PLACES.map((pl, k) => `<li data-k="${k}" tabindex="0" role="button" aria-pressed="${X.iso === k}"><span class="sw" style="background:${placeCss(k)}"></span>${esc(pl[1])}<em>${fmt(s[k].n)} proteins</em>
      <small>${s[k].top.length ? `Hubs ${s[k].top.join(', ')}. ` : ''}${s[k].inside} interactions inside, ${s[k].across} across its boundary.</small></li>`).join('')}</ul>`;
  const toggle = li => {
    const k = +li.dataset.k;
    X.iso = X.iso === k ? -1 : k;
    if (X.iso >= 0) {
      setView('color', 'place');
      const cs = [];
      for (let c = 0; c < NET.NC; c++) if (NET.cPlace[c] === k) cs.push(c);
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen), m = v3.mul(cen, 1 / cs.length);
      const spread = Math.max(...cs.map(c => v3.len(v3.sub(cpos(c), m))));
      flyTo(la, lo, clamp(1.2 + 2.6 * spread, 1.3, 3.6));
    }
    renderPlaces();
  };
  $('#pane-places').querySelectorAll('[data-k]').forEach(li => {
    li.addEventListener('click', () => toggle(li));
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(li); } });
  });
}
function moveDelta(m) {
  const k = MV[m.key], prots = [...new Set([...m.travelers, ...m.fails].map(([f]) => NET.cProt[f]))];
  return prots.map(p => ({ p, ...ST.delta(p, k) }));
}
function renderMoves() {
  const pane = $('#pane-moves');
  if (!pane) return;
  pane.innerHTML = `<h3>Moves</h3><p class="sub">Proteins change place when the cell gets a signal, and in disease. Start a move and watch the network rewire.</p>
    <ul class="moves">${MOVES.map((m, k) => {
      const on = !!X.scen[k], d = moveDelta(m);
      return `<li class="${on ? 'on' : ''}"><div class="mh"><div><b>${esc(m.name)}</b>${m.disease ? '<span class="tag">disease</span>' : ''}<small>${esc(m.title)}</small></div>
        <button class="btn" type="button" data-k="${k}" aria-pressed="${on}">${on ? 'Undo' : m.disease ? 'Show' : 'Start'}</button></div>
        ${on ? `<p>${esc(m.text)}</p>${d.map(x => `<div class="delta"><b>${esc(NET.sym[x.p])}</b>${x.lost.length ? ` loses <span class="red">${x.lost.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${x.lost.length && x.gained.length ? ',' : ''}${x.gained.length ? ` gains <span class="green">${x.gained.map(q => esc(NET.sym[q])).join(', ')}</span>` : ''}${!x.lost.length && !x.gained.length ? ' keeps its partners' : ''}</div>`).join('')}` : ''}</li>`;
    }).join('')}</ul>
    <div class="actions"><button class="btn" type="button" id="mvReset">Back to a resting cell</button></div>`;
  pane.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.k;
    setMove(k, !X.scen[k]);
    if (X.scen[k]) {
      const m = MOVES[k], cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies];
      const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen);
      flyTo(la, lo, 2.3);
    }
  }));
  $('#mvReset').addEventListener('click', () => MOVES.forEach((_, k) => setMove(k, false)));
}
function setBait(c, render = true) {
  X.bait = c;
  if (c >= 0) sfxAct('pulse', null, c, { pitch: 0.8 });   // (sound effects: the labelling bubble round a new bait)
  if (render) renderProx();
  updateExtraLabels();
  if (c >= 0) { const [la, lo] = latLonOf(cpos(c)); flyTo(la, lo, 1.25); }
}
// shared rooms: what everyone at the station sees alike: the tab, the view controls, the selected protein (and
// which copy), the path's two ends, the isolated place, the moves, the bait and its radius (the camera, the search
// box and the headset keyboard stay each person's own)
// shared rooms: the cell's view in a headset at a station (explore mode), which turns and sizes it in the room:
// shared (HOST.collab), so everyone there sees it alike; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = fromView(orbit.cur), r = (x, k) => Math.round(x * k) / k;
  return [r(c[0], 10), r((((c[1] + 180) % 360) + 360) % 360 - 180, 10), r(c[2], 100), r(c[3], 10), r(c[4], 10)];
}
// (the shape the hand-written story shared: [lat, lon, dist above the surface, tilt, heading]; the camera is a view here)
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 5 || !v.every(Number.isFinite)) return;
  if (v[2] < 0.35 || v[2] > 5) v = [v[0], v[1], clamp(v[2], 0.35, 5), v[3], v[4]];   // (the distance above the surface within the hand-written story's range)
  const c = orbit.cur, to = toView(v);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
function collabState() {
  return { tab: X.tab, color: X.color, cell: X.cell, routes: X.routes, sel: X.sel, copy: X.selCopy,
    path: (X.path || X.pathErr) && X.pathEnds ? X.pathEnds.slice() : null, iso: X.iso, moves: X.scen.join(''), bait: X.bait, r: X.proxR };
}
// shows a shared state with the story's own setters (no camera flights), dependencies first; ignores what is not valid
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x < hi, num = (x, lo, hi) => typeof x === 'number' && x >= lo && x <= hi;
  if (['place', 'multi', 'deg', 'plain'].includes(v.color) && X.color !== v.color) setView('color', v.color);
  if (['on', 'faint', 'off'].includes(v.cell) && X.cell !== v.cell) setView('cell', v.cell);
  if (num(v.routes, 0, 1.6) && X.routes !== v.routes) { X.routes = v.routes; $('#rta').value = v.routes; }
  if (num(v.r, 0.03, 0.16) && X.proxR !== v.r) { X.proxR = v.r; $('#pxr').value = v.r; renderProx(); }
  if (typeof v.moves === 'string' && /^[01]*$/.test(v.moves) && v.moves.length === MOVES.length)
    MOVES.forEach((_, j) => { const on = v.moves[j] === '1'; if (!!X.scen[j] !== on) setMove(j, on); });
  if (int(v.sel, -1, NET.P) && (v.sel < 0 || NET.pCopies[v.sel].includes(v.copy)) && (X.sel !== v.sel || (v.sel >= 0 && X.selCopy !== v.copy))) {
    selectProtein(v.sel, false, v.sel >= 0 ? v.copy : undefined);
    if (v.sel >= 0 && document.activeElement !== $('#q')) $('#q').value = NET.sym[v.sel];
  }
  const pe = v.path, cur = collabState().path;
  if (pe === null && cur) xrClearPath();
  else if (Array.isArray(pe) && pe.length === 2 && pe.every(x => int(x, -1, NET.P)) && !(cur && cur[0] === pe[0] && cur[1] === pe[1])) {
    XR.pf = pe[0]; XR.pt = pe[1]; XR.pick = 'to';
    if (pe[0] >= 0) $('#pf').value = NET.sym[pe[0]];
    if (pe[1] >= 0) $('#pt').value = NET.sym[pe[1]];
    runPath(pe[0], pe[1], false);
  }
  // the bait before the tab: opening Proximity without one picks one (and flies there)
  if (int(v.bait, -1, NET.NC) && X.bait !== v.bait) { X.bait = v.bait; renderProx(); updateExtraLabels(); }
  if (TABS.some(([k]) => k === v.tab) && X.tab !== v.tab) showTab(v.tab);
  if (int(v.iso, -1, PLACES.length) && X.iso !== v.iso) { X.iso = v.iso; renderPlaces(); }
}
function proxTagged() {
  const b = X.bait, out = [];
  if (b < 0) return out;
  const bp = NET.partners[NET.cProt[b]];
  for (let c = 0; c < NET.NC; c++) {
    if (c === b || !isThere(c)) continue;
    const d = v3.len(v3.sub(cpos(c), cpos(b)));
    if (d < X.proxR) out.push({ c, d, partner: bp.has(NET.cProt[c]), same: NET.cProt[c] === NET.cProt[b] });
  }
  return out.sort((x, y) => x.d - y.d);
}
function renderProx() {
  const pane = $('#pane-prox');
  if (!pane) return;
  if (!pane.dataset.built) {
    pane.dataset.built = 1;
    pane.innerHTML = `<h3>Proximity labelling</h3>
      <p class="sub">An enzyme fused to a bait protein tags every protein nearby. Pick a bait, then change how far the tags reach.</p>
      <div class="quick" id="pxq">${PROX_PRESETS.map(s => `<button type="button" data-c="${s}">${s} ${esc(placeShort(NET.cPlace[CP(s)]))}</button>`).join('')}</div>
      <label for="pxr" class="caption" style="display:block;margin-top:14px">Labelling radius</label>
      <input type="range" id="pxr" min="0.03" max="0.16" step="0.005" value="${X.proxR}" style="accent-color:var(--green)">
      <div id="pxres"></div>
      <p class="caption" style="margin-top:12px">Real labelling reaches about ten nanometres; the model draws it far larger.</p>`;
    $('#pxq').addEventListener('click', ev => { const b = ev.target.closest('[data-c]'); if (b) setBait(CP(b.dataset.c)); });
    $('#pxr').addEventListener('input', ev => { X.proxR = +ev.target.value; renderProx(); });
  }
  const el = $('#pxres');
  if (X.bait < 0) { el.innerHTML = '<p class="empty">Pick a bait above, or select a protein and press Tag its neighbours.</p>'; return; }
  const b = X.bait, t = proxTagged(), part = t.filter(x => x.partner).length;
  el.innerHTML = `<div class="result green">${t.length}</div><p class="sub">proteins tagged around <b>${esc(NET.sym[NET.cProt[b]])}</b> in the ${esc(placeShort(NET.cPlace[b]))}. ${!t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly.' : 'All of them bind it directly.') : part ? `${part} of them bind it directly; the others are neighbours.` : 'None of them binds it directly: they are neighbours.'}</p>
    <ul class="prox-list">${t.slice(0, 40).map(x => `<li class="${x.partner ? 'pt' : ''}"><b>${esc(NET.sym[NET.cProt[x.c]])}</b><span>${esc(placeShort(NET.cPlace[x.c]))}</span></li>`).join('')}</ul>
    ${t.length > 40 ? `<p class="caption">and ${t.length - 40} more</p>` : ''}<p class="caption"><span class="teal">Teal</span>: direct partners of the bait.</p>`;
}
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
    LBL.extra.push({ kind: 'extra', el, set: 'cell', at: cpos(i), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { sym, cProt, cPlace } = NET;
  if (X.path && X.tab === 'path') X.path.forEach((c, k) => { if (k === 0 || cProt[c] !== cProt[X.path[k - 1]]) add(c, `<b>${sym[cProt[c]]}</b>${esc(placeShort(cPlace[c]))}`, 'tl'); });
  if (X.tab === 'prox' && X.bait >= 0) add(X.bait, `<b>${sym[cProt[X.bait]]}</b>bait`, 'grn');
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.some(c => cProt[c] === X.sel)))
    NET.pCopies[X.sel].forEach(c => { if (isThere(c)) add(c, `<b>${sym[X.sel]}</b>${esc(placeShort(cPlace[c]))}`, 'cyn'); });
}
// a tab picked by hand (the headset's keyboard closes)
function pickTab(k) { XR.kbd.open = false; showTab(k); }

// ------------------------------------------------------- cell interaction --
const M4 = new THREE.Matrix4();
function pickCopy(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let c = 0; c < NET.NC; c++) {
    if (!isThere(c) || (X.iso >= 0 && NET.cPlace[c] !== X.iso)) continue;
    const x = POS[3 * c], y = POS[3 * c + 1], z = POS[3 * c + 2];
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    if (W <= 0) continue;
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 40 * Math.sqrt(NET.cDeg[c] / NET.maxCDeg) - W * 2;
    if (d2 < bd) { bd = d2; best = c; }
  }
  return best;
}
function clickCopy(c) {
  if (X.tab === 'prox') { setBait(c); return; }
  $('#q').value = NET.sym[NET.cProt[c]];
  selectProtein(NET.cProt[c], true, c);
}
// fly the explore camera to look at [lat, lon] from dist above the cell's surface
function flyTo(lat, lon, dist) {
  const c = orbit.cur, to = toView([clamp(lat * 0.85, -70, 75), lon, dist]);
  orbit.from = c.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  orbit.to = to;
  orbit.t0 = performance.now(); orbit.fast = false;
}
// (the distance above the surface eases on a log scale, the rest evenly)
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? 1 + Math.exp(Math.log(Math.max(v - 1, 1e-3)) + (Math.log(Math.max(t[k] - 1, 1e-3)) - Math.log(Math.max(v - 1, 1e-3))) * x) : v + (t[k] - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
// the explore camera's distance above the cell's surface, times f (within 0.35 and 5, as the hand-written story's)
const orbitZoom = f => { orbit.cur[2] = 1 + clamp((orbit.cur[2] - 1) * f, 0.35, 5); };
function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map();
  let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    orbit.held = true;
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    cv.setPointerCapture(ev.pointerId);
    down = { x: ev.clientX, y: ev.clientY, moved: false };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    const explore = APP.mode === 'explore';
    if (pts.has(ev.pointerId) && explore) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch > 0) orbitZoom(pinch / d);
        pinch = d; down.moved = true; return;
      }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
      if (down && down.moved) {
        const k = 0.2 * (orbit.cur[2] - 1 + 0.35) / 3.4;
        orbit.to = null;
        orbit.cur[0] -= dx * k; orbit.cur[1] = clamp(orbit.cur[1] + dy * k, -80, 80);
      }
      tip.style.opacity = 0;
      return;
    }
    if (!explore || ev.pointerType === 'touch') { tip.style.opacity = 0; return; }
    const c = pickCopy(ev.clientX, ev.clientY);
    cv.style.cursor = c >= 0 ? 'pointer' : 'grab';
    if (c >= 0) {
      const p = NET.cProt[c];
      tip.innerHTML = `<b>${esc(NET.sym[p])}</b>${esc(NET.role[p])}, ${esc(placeShort(NET.cPlace[c]))}`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const c = pickCopy(ev.clientX, ev.clientY);
      if (c >= 0) clickCopy(c);
    }
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    orbit.to = null;
    orbitZoom(Math.exp(ev.deltaY * 0.0012));
  }, { passive: false });
}
// ---------------------------------------------------------- explore glue --
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): a protein's copy, as { copy }, or null;
// where it is in the set's frame (pickPos); its tip (pickText); and a press on it (choosePick: in the Paths tab it
// fills the highlighted end, From then To; elsewhere it picks the protein, or the bait in the Proximity tab)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const c = GL.sets.cell.pick(rc, X.iso);
  return c >= 0 ? { copy: c } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? (_pickP[0] = POS[3 * p.copy], _pickP[1] = POS[3 * p.copy + 1], _pickP[2] = POS[3 * p.copy + 2], _pickP) : null);   // (one kept array: read at once)
const pickText = p => { const q = NET.cProt[p.copy]; return [NET.sym[q], `${NET.role[q]}, ${placeShort(NET.cPlace[p.copy])}`]; };
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(NET.cProt[p.copy]); return; }
  clickCopy(p.copy);
}
// what a pick reads besides the ray: the place shown alone and the moves (which copies are there: pickMemo)
function pickSig(out) { out.push(X.iso); for (let k = 0; k < MOVES.length; k++) out.push(XS['cell_s' + k]); }
// in the Paths tab, clicks in the cell fill the highlighted end (From, then To)
function xrSetPathEnd(p) {
  if (XR.pick === 'to') { XR.pt = p; $('#pt').value = NET.sym[p]; }
  else { XR.pf = p; $('#pf').value = NET.sym[p]; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = NET.sym[s]; $('#pt').value = NET.sym[t];
  runPath(s, t);
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0;
  setFocus(null); setHighlight('xpath', null);
  renderPathResult(); updateExtraLabels();
}
function xrPickSuggestion(p) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (X.tab === 'path') xrSetPathEnd(p);
  else { $('#q').value = NET.sym[p]; showTab('protein'); selectProtein(p); }
}
function proteinInfo(p) {
  const k = p + '|' + scenNow().map(v => (v > 0.5 ? 1 : 0)).join('');
  if (XR.aiKey === k) return XR.ai;
  XR.aiKey = k; XR.ai = { reach: reachInfo(p), groups: partnersByPlace(p) };
  return XR.ai;
}
// ================================================================= WEBXR ==
// Headset mode (built for Meta Quest, works in any WebXR browser). Each scene
// floats in front of you as an object: the story's camera moves become
// rotations and scaling of the scene, the side panel is redrawn on a canvas you
// point at, and labels become sprites on top or signs in the scene. Controllers: point and pull the trigger
// to click, drag the scene with the trigger or grip, thumbstick spins and zooms,
// A and X do nothing (play and pause are on the panel). Hand tracking: point and pinch.
// (a story with headset state of its own adds it to XR in its own e5_xr.js, after this)
const XR = {
  on: false, mode: null, session: null, needRecenter: false, fov: false, fontOK: 0, clear: true,
  head: new THREE.Vector3(), headQ: new THREE.Quaternion(), globeOff: new THREE.Vector3(), size: 1, globeBase: new THREE.Vector3(), camLocal: new THREE.Vector3(0, 0, 5),
  rot: new THREE.Quaternion(), free: false, lm: 'face', signL: new THREE.Quaternion(), signH: new THREE.Vector3(),
  pSpin: 0, pYaw: 0,   // (the carried panel's spin by the sticks with Free moving off, kept for its next carry, and its yaw then: carry, v270)
  baseR: 0.36, R: 0.36, viewH: 1600, hitR: 1, target: new THREE.Vector3(),
  ctrls: [], panels: [], main: null, foot: null, tip: null, tipI: -1, tipT: 0, elInfo: null,
  kbd: { open: false, q: '' },
};
// the Paths tab's two ends picked in the cell (pf, pt; pick: the one the next press fills) and a protein's partners and
// reach, worked out once for the pane while the moves stay as they are (aiKey, ai)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null });
const _xd = new THREE.Vector3(), _xp = new THREE.Vector3(), _xq = new THREE.Quaternion();
const _xq2 = new THREE.Quaternion(), _xm = new THREE.Matrix4(), _xinv = new THREE.Matrix4();
const _xa = new THREE.Vector3(), _xb = new THREE.Vector3(), _xc = new THREE.Vector3(), _xz = new THREE.Vector3(0, 0, 1);

// ------------------------------------------------------------ scene pose --
// Turn a story/orbit view [az, el, dist, tx, ty, tz] into a pose for the
// floating scene: the side the camera looks from faces you, "up" stays up, the
// target sits in front of you, and closer views make the scene bigger.
const _xX = new THREE.Vector3(1, 0, 0), _xY = new THREE.Vector3(0, 1, 0);
function xrPlace(v, dt) {
  if (xrPlaceLife(v)) return;   // (life size round you: the story's own placing)
  // (explore mode's view no nearer than a story's stated XR_NEAREST where it states one: a view shared from a page may
  // come closer than the headset's own zoom; only the placing, the view and what it publishes stay as they are)
  const d = Math.max(v[2], typeof XR_NEAREST === 'number' && typeof orbit !== 'undefined' && v === orbit.cur ? XR_NEAREST : 0.05);
  _xq.setFromAxisAngle(_xX, clamp(v[1], -85, 85) * D2R).multiply(_xq2.setFromAxisAngle(_xY, -v[0] * D2R));
  const R0 = XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10) * XR.size;   // (times the size your hands or the room gave it)
  XR.hitR = 1.15 * d / 3.6;
  XR.target.set(v[3], v[4], v[5]);
  // a little right of centre and below eye level, leaving room for the panel on the left
  const dc = 1.2, cx = 0.3, cy = -0.2;
  // plus wherever you have moved it with the grip; the story's focus side keeps facing you (moving freely, it keeps
  // the turn its home place gives it, times the turn you gave it, XR.rot)
  const gx = cx + XR.globeOff.x, gy = cy + XR.globeOff.y, gz = -dc + XR.globeOff.z;
  XR.globeBase.set(cx, cy, -dc);
  xrFace(_xq2, gx, gy, gz);
  GL.world.quaternion.copy(_xq2).multiply(_xq);
  XR.R = xrCap(R0, gx, gy, gz, dt);
  GL.world.scale.setScalar(XR.R);
  // the target lands on the placement point
  _xb.copy(XR.target).applyQuaternion(GL.world.quaternion).multiplyScalar(XR.R);
  GL.world.position.set(gx - _xb.x, gy - _xb.y, gz - _xb.z);
}
// a story shown life size round you places it itself here and says true; the others float in front of you
function xrPlaceLife() { return false; }
// the scene's scale, R0 as the view asks (a story that keeps its scene clear of your head caps it here)
function xrCap(R0) { return R0; }
// Recenter (the panel's button and the shell's menu, through recenter in the object the story returns): you in front of
// it again (anchored: Place again); at a station in a shared room the station's scene and panel go back where the story
// puts them instead, for everyone at its circle (the shell's HOST.room.recenter, refused while its story is locked)
function xrRecenterAsk() {
  if (HOST.room && HOST.room.recenter && HOST.room.placing && HOST.room.placing()) return HOST.room.recenter();
  if (HOST.anchor.on) HOST.anchor.again();
  XR.needRecenter = true;
  return true;
}
function xrRecenter() {
  XR.globeOff.set(0, 0, 0); XR.size = 1; XR.rot.identity(); XR.pSpin = 0; xrLifeHome();
  if (XR.panelGroup) xrPanelPose(XR.panelHome.p, XR.panelHome.yaw);
  // anchored: the scene and the panel go back where they were saved with the place
  const s = HOST.anchor.saved();
  if (s) { XR.globeOff.fromArray(s.off); XR.size = s.s || 1; xrSceneRot(s.q); if (XR.panelGroup) xrPanelPose(s.pp, s.pr, s.pq); }
  const yaw = new THREE.Euler().setFromQuaternion(XR.headQ, 'YXZ').y;
  GL.rig.position.copy(XR.head);
  GL.rig.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
}
// what a story keeps life size round you goes home too (Recenter, a new wearer)
function xrLifeHome() {}

// ------------------------------------------------- labels and free moving --
// The shell's headset settings, the same for everyone in a shared room (HOST.xr; read every frame, and a shell
// without them means labels on top and nothing free): the scene's small labels 'face' (on top: sprites turned to you,
// over everything), 'fixed' (in 3D: upright signs in the scene, turned to you) or 'hidden'; the cards (the story panels
// here, the station cards and name tags in the shell) the same three ways, independent of the labels (a shell without
// them: as the labels); free moving holds what the grip takes like a real object.
const xrLabelMode = () => (HOST.xr && HOST.xr.labels ? HOST.xr.labels() : 'face');
const xrCardMode = () => (HOST.xr && HOST.xr.cards ? HOST.xr.cards() : xrLabelMode());
const xrFreeOn = () => !!(HOST.xr && HOST.xr.free && HOST.xr.free());
const xrSig = () => (HOST.xr && HOST.xr.sig ? HOST.xr.sig() : '') + (HOST.panels && HOST.panels.sig ? HOST.panels.sig(XR_HERE) : '') + (xrAllHere() ? 'A' : '');
// the shell moving this headset with the sticks in VR (HOST.xr.walking): the story's own stick use waits meanwhile
const xrWalking = () => !!(HOST.xr && HOST.xr.walking && HOST.xr.walking());
// this story's panels in a headset (the shell's HOST.panels, each story its own; at a station in a shared room the
// station's, for everyone at that circle): 'shown', 'controls' (only the foot bar) or 'hidden' (neither: play and pause
// on the menu's Story tab); a shell without it: shown
const xrPanels = () => (HOST.panels && HOST.panels.get ? HOST.panels.get(XR_HERE) : 'shown');
// a headset in a shared room (the shell's HOST.room): no Stories screen there, a story runs only at its station (reached
// by walking into its circle), and away from one it is hidden, not pointable, paused and silent. A shell without
// HOST.room.away: as before (only at a station is the story the station's)
const xrRoomOnly = () => !!(HOST.room && HOST.room.away && HOST.room.inRoom());
const xrAway = () => !!(HOST.room && HOST.room.away && HOST.room.away());
// away a second from every station (v136): the story is hidden, paused and silent (xrUpdate hid it, its fades done), so
// the frame works nothing of it out, no sets, labels or panels, but xrBegin (the rays at the shell's things), the quiet
// narration and the render, and three.js leaves the hidden GL.world's matrices alone until the first frame back (a live
// simulation goes on from where it was); called after xrBegin in frame, every frame
const _xrNoWalk = () => {};
function xrIdle(xr, dt) {
  const away = xr && xrAway(), cards = xr && !away && !!XR.stories, kind = away ? 'a' : cards ? 'c' : '';
  if (kind !== XR.idleK) { XR.idleK = kind; XR.awayT = 0; }   // (away, then behind the cards: a second of full frames between)
  XR.awayT = kind ? (XR.awayT || 0) + dt : 0;
  const idle = XR.awayT > 1;
  if (idle !== (GL.world.updateMatrixWorld === _xrNoWalk)) {
    if (idle) { GL.world.updateMatrixWorld = _xrNoWalk; if (XR.onIdle) XR.onIdle(); } else { delete GL.world.updateMatrixWorld; if (XR.onWake) XR.onWake(); }
  }
  if (!idle) return false;
  // behind the Stories screen the story's own panels go on (the shell's menu shows its main panel); the cards are the
  // shell's (HOST.home, v270: xrHome, at the end of xrBegin, which runs before this); away, nothing
  if (cards) { const now = performance.now(); for (const P of XR.panels) panelTick(P, now); }
  audioSync(); GL.renderer.render(GL.scene, GL.camera); window.__frames = (window.__frames || 0) + 1;
  return true;
}
// (v224) something made after the load (a label's sprite or sign, a set's late mesh), compiled at once with the scene's
// lights and its textures sent to the card, not on the frame that first shows it: three.js r128 keys every program by
// the scene's light counts, an unlit material's too, so one compiled in a scene without lights was linked again there.
// Returns o
function compileLate(o) {
  const r = GL.renderer;
  if (!r || !o || !GL.scene) return o;
  const sc = compileLate.sc || (compileLate.sc = new THREE.Scene());
  try {
    sc.children = GL.scene.children.filter(x => x.isLight).concat({ traverse: f => o.traverse(f), traverseVisible() {} });
    r.compile(sc, GL.camera);
    const tex = t => { if (t && t.isTexture && t.image) r.initTexture(t); };   // (a map, or a shader's texture: ovary's stain)
    o.traverse(x => { for (const m of [].concat(x.material || [])) { tex(m.map); for (const k in m.uniforms || {}) tex(m.uniforms[k].value); } });
  } catch (e) { /* compiled on first use instead */ }
  sc.children = [];
  return o;
}
// the headset's own materials compiled in the load, not in the frame that first shows one (v137): a label's sprite, a 3D
// sign or panel, a panel on top, a controller's dot and ray, with the scene's lights (compileLate, v224). Kept (never
// disposed: a compiled program goes when the last material that uses it does), a handful of objects
function xrWarm() {
  try {
    const sc = new THREE.Group(), t = new THREE.Texture(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
    sc.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.1 })),
      new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false })),
      new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, depthTest: false, depthWrite: false })));
    compileLate(sc);
    XR.warmed = sc;
  } catch (e) { /* compiled on first use instead */ }
}
// an All stories circle in a shared room (the shell's HOST.room: cards, its live station shows its cards; allHere, it is
// one, its cards or a story picked there): the single-player Stories screen there, a card picking for everyone at the
// circle, and the story panel's Stories button back to the cards for them. A shell without them: as before
const xrCards = () => !!(HOST.room && HOST.room.cards && HOST.room.cards());
const xrAllHere = () => !!(HOST.room && HOST.room.allHere && HOST.room.allHere());
// the line on show, for the shell's subtitles in a headset (HOST.xr.subs, drawn by shared.js): the chapter on show's cues
// (ST.items: els with at and out), the story time now, the chapter's end and narrT (to the clock's time); null in
// explore mode, on the Stories screen and away from a station
const xrCaption = () => {
  if (APP.mode !== 'story' || XR.stories || xrAway()) return null;
  const s = storyT(APP.t), c = CH.find(x => s >= x.a && s < x.b) || CH[CH.length - 1], it = ST.items.find(x => x.ch === c);
  return it ? { s, end: c.b, els: it.els, narrT } : null;
};
const _fq = new THREE.Quaternion(), _fv = new THREE.Vector3();
// the yaw of a turn: where its front (+z) points along the floor (def when it points straight up or down)
function yawOf(q, def) { _fv.set(0, 0, 1).applyQuaternion(q); return Math.hypot(_fv.x, _fv.z) < 1e-4 ? +def || 0 : Math.atan2(_fv.x, _fv.z); }
// a turn from the shell or the room ([x, y, z, w] or a quaternion) into q; false when there is none
function xrQ(v, q) {
  if (v && v.isQuaternion) { q.copy(v); return true; }
  if (!Array.isArray(v) || v.length !== 4 || !v.every(Number.isFinite) || !v.some(x => x)) return false;
  q.fromArray(v).normalize();
  return true;
}
// the scene's own turn: moving freely, all of it; otherwise it faces you, turned only by a yaw (the spin the sticks gave
// it about its own upright while carried, v270: xrFace), the turn's twist about the vertical, none without one
function xrSceneRot(q) {
  if (!xrQ(q, XR.rot)) { XR.rot.identity(); return; }
  if (xrFreeOn()) return;
  XR.rot.x = XR.rot.z = 0;
  if (Math.abs(XR.rot.y) + Math.abs(XR.rot.w) < 1e-9) XR.rot.identity(); else XR.rot.normalize();
}
// the story panel at p in the rig, upright at yaw, or (free moving) held at the turn q
function xrPanelPose(p, yaw, q) {
  const g = XR.panelGroup;
  if (p && p.isVector3) g.position.copy(p); else if (p) g.position.fromArray(p);
  if (xrFreeOn() && xrQ(q, g.quaternion)) return;
  // (turned elsewhere, by the room or the anchor, the sticks' spin kept from the last carry goes; the room's own echo of that
  // carry's last yaw, rounded, keeps it: v270 review)
  const y = +yaw || 0, d = y - XR.pYaw;
  if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > 0.01) XR.pSpin = 0;
  g.rotation.set(0, y, 0);
}
// a turn of the hand (in the room) as a turn in the rig's frame, where the scene and the panel hang
function xrRigTurn(q, out) { return out.copy(GL.rig.quaternion).invert().multiply(q).multiply(_fq.copy(GL.rig.quaternion)); }
// the scene's facing, into q: from its placement point (gx, gy, gz) towards you; moving freely, from its home place,
// then turned by XR.rot; otherwise turned on its own by XR.rot, a yaw (the sticks' spin, v270: about its own upright as
// it faces you, so its pole leans no more than its facing does)
function xrFace(q, gx, gy, gz) {
  if (XR.free) _fv.copy(XR.globeBase).negate(); else _fv.set(-gx, -gy, -gz);
  q.setFromUnitVectors(_xz, _fv.normalize());
  if (XR.free) q.premultiply(XR.rot); else q.multiply(XR.rot);
  return q;
}
// once a frame: the settings as they are now; free moving turned off gives the scene back its facing and stands the
// panel up again (its yaw kept), and turned on it keeps the scene's facing as it is, with the spin the sticks gave it
// (no jump: its facing from where it stands, then its yaw, as seen from its home place's facing); either way the panel's
// spin starts afresh (XR.pSpin)
function xrSettings() {
  XR.lm = xrLabelMode(); XR.cm = xrCardMode();
  const free = xrFreeOn();
  if (free === XR.free) return;
  XR.pSpin = 0;
  if (!free) { XR.rot.identity(); XR.panelGroup.rotation.set(0, yawOf(XR.panelGroup.quaternion, 0), 0); }
  else {
    _fv.copy(XR.globeBase).add(XR.globeOff).negate().normalize();
    XR.rot.premultiply(_fq.setFromUnitVectors(_xz, _fv)).multiply(_fq.setFromUnitVectors(_xz, _fv.copy(XR.globeBase).negate().normalize()).invert());
  }
  XR.free = free;
}

// ---------------------------------------------------------------- labels --
const LBL_STYLE = { '': ['#f2f6fc', null], mag: ['#ffd2f4', '#ff5ad9'], vio: ['#e6e1ff', '#b3a4ff'], amb: ['#ffe2b0', '#ffb43b'],
  grn: ['#c9ffe3', '#3ee08f'], cyn: ['#d2f6ff', '#46d9ff'], tl: ['#cbfff3', '#38e6c7'], tip: ['#e7eef8', '#46d9ff'] };   // (tl: teal, the pass story's cell map signals; vio: violet, the airports' shortest paths)
// a label's picture, shared by its sprite and its sign. One whose words change (a function's) keeps its canvas, texture,
// sprite and sign, and is drawn again in place (labelRedraw); its canvas has room for longer words, and a label too long
// for it is made again, wider
function labelWords(L) {
  if (L.txt) return L.txt;
  const b = L.el.querySelector('b'), bold = b ? b.textContent : '';
  return [bold, L.el.textContent.slice(bold.length).trim(), ['mag', 'vio', 'amb', 'grn', 'cyn'].find(k => L.el.classList.contains(k)) || ''];
}
// the label drawn on cv at its left, its plate as wide as its words; fresh: cv sized for it (a function's label with room
// to spare), else cleared and drawn again, or false when its words no longer fit
function labelPaint(L, cv, fresh) {
  const [bold, rest, cls] = labelWords(L), ctx = cv.getContext('2d'), px = 34, H = 56, pad = 16, gap = bold && rest ? 10 : 0;
  ctx.font = vfont(px, 700); const wb = bold ? ctx.measureText(bold).width : 0;
  ctx.font = vfont(px); const wr = rest ? ctx.measureText(rest).width : 0;
  const w = Math.ceil(pad * 2 + wb + gap + wr);
  if (fresh) { cv.width = L.fn ? Math.ceil(w * 1.3 + 40) : w; cv.height = H; }
  else if (w > cv.width) return false;
  else ctx.clearRect(0, 0, cv.width, H);
  const [col, acc] = LBL_STYLE[cls] || LBL_STYLE[''];
  ctx.save(); rr(ctx, 0, 0, w, H, 8); ctx.clip();
  ctx.fillStyle = cls === 'tip' ? 'rgba(10,19,34,0.97)' : 'rgba(3,8,16,0.82)'; ctx.fillRect(0, 0, w, H);
  if (acc) { ctx.fillStyle = acc; ctx.fillRect(0, 0, 5, H); }
  ctx.restore();
  ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  ctx.font = vfont(px, 700); ctx.fillText(bold, pad, H / 2 + 1);
  ctx.font = vfont(px); ctx.fillText(rest, pad + wb + gap, H / 2 + 1);
  return { cls };
}
function labelTex(L) {
  if (L.ltex) return L.ltex;
  // (v235) drawn on the CPU (willReadFrequently): its upload to the card is then a plain copy; a canvas drawn on the
  // GPU stalled a headset's GPU on each upload (labelPaint's getContext gets this same context)
  const cv = document.createElement('canvas');
  cv.getContext('2d', { willReadFrequently: true });
  const p = labelPaint(L, cv, true), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  return (L.ltex = { tex, cv, aspect: cv.width / cv.height, tip: p.cls === 'tip' });
}
// a label whose words changed (labelText): its picture drawn again in place; too long for its canvas, dropped and made again
function labelRedraw(L) {
  const o = L.ltex;
  if (!o) return;
  if (labelPaint(L, o.cv, false)) o.tex.needsUpdate = true; else dropSprite(L);
}
// labels on top: a sprite turned to you, drawn over everything, beside its point
function labelSprite(L) {
  if (L.sprite) return L.sprite;
  const t = labelTex(L);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.renderOrder = t.tip ? 11 : 10;
  sp.userData.aspect = t.aspect;
  sp.center.set(-0.35 / sp.userData.aspect, 0.5);
  GL.world.add(compileLate(sp));
  return (L.sprite = sp);
}
// labels in 3D: a flat sign at the sprite's place and size, turned to you each frame, readable from both sides (a quad facing +z and one facing
// -z with its picture flipped, so its text never reads mirrored), in the scene's depth: what stands in front of it
// hides it, and it hides what is behind it (drawn first of the see-through things; its clear corners cut away)
function labelSign(L) {
  if (L.sign) return L.sign;
  const t = labelTex(L), a = 0.35 / t.aspect, b = a + 1;   // (in its width, as the sprite's centre)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, -0.5, 0, b, -0.5, 0, b, 0.5, 0, a, 0.5, 0, a, -0.5, 0, b, -0.5, 0, b, 0.5, 0, a, 0.5, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  const sg = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, alphaTest: 0.1 }));
  sg.renderOrder = -1;
  sg.userData.aspect = t.aspect;
  GL.world.add(compileLate(sg));
  return (L.sign = sg);
}
function dropSprite(L) {
  if (!L) return;
  for (const k of ['sprite', 'sign']) {
    const o = L[k];
    if (!o) continue;
    if (o.parent) o.parent.remove(o);
    if (k === 'sign') o.geometry.dispose();
    o.material.dispose();
    L[k] = null;
  }
  if (L.ltex) { L.ltex.tex.dispose(); L.ltex = null; }
}
function hideLabelXR(L) { if (L.sprite) L.sprite.visible = false; if (L.sign) L.sign.visible = false; }
function placeLabelXR(L, alpha, S) {
  // on top (a sprite), in 3D (a sign) or hidden, as the shell's setting says; the pointer's tip is always a sprite
  const m = L === XR.tip ? 'face' : XR.lm, fixed = m === 'fixed';
  if (alpha <= 0.001 || m === 'hidden') { hideLabelXR(L); return; }
  if (fixed ? L.sprite : L.sign) (fixed ? L.sprite : L.sign).visible = false;
  // (a story's labelFade, where it has one, fades a label too, not the pointer's tip: XR.camLocal is your head in the scene's frame)
  const sp = fixed ? labelSign(L) : labelSprite(L), o = L !== XR.tip && typeof labelFade === 'function' ? alpha * labelFade(L, XR.camLocal) : alpha;
  sp.visible = o > 0.01;
  sp.material.opacity = o;
  labelPos(L, sp.position);
  const hm = xrLabelH(sp);
  sp.scale.set(hm * sp.userData.aspect, hm, 1);
  if (fixed) {
    // upright and turned to you, about the vertical only (the rig's frame): a sign in the scene, not a sprite on top
    _fv.copy(sp.position).applyMatrix4(GL.world.matrix);
    sp.quaternion.copy(XR.signL).multiply(_fq.setFromAxisAngle(_xY, Math.atan2(XR.signH.x - _fv.x, XR.signH.z - _fv.z)));
  }
}
// a label's height in the world's units: 2.1 cm (at arm's length)
function xrLabelH() { return 0.021 / XR.R; }
// what a controller points at in explore mode (its pick: pickText), labelled where the ray meets it. (v235) One tip
// is kept for the session (a label with room to spare, fn) and its words drawn again in place when the pick changes:
// a new canvas and texture at every change stalled a headset's GPU; pointing at nothing hides it
function xrTip(S) {
  let h = null;
  if (APP.mode === 'explore') for (const c of XR.ctrls) if (c.hover && c.hover.kind === 'globe' && c.hover.pk) { h = c.hover; break; }
  const id = h ? JSON.stringify(h.pk) + X.scene : '', now = performance.now();
  // (v236) new words at most every 100 ms (XR.tipT): a fast sweep changed them about 45 times a second, each a redraw and
  // upload of the tip's canvas and a missed frame; held, the tip keeps its last words (a hidden one stays hidden) and
  // takes the pointer's once the time is up
  if (id !== XR.tipI && (!h || now - XR.tipT >= 100)) {
    XR.tipI = id;
    if (h) XR.tipT = now;
    if (!h) { if (XR.tip) hideLabelXR(XR.tip); }
    else if (!XR.tip) XR.tip = { set: X.scene, at: [0, 0, 0], txt: [...pickText(h.pk), 'tip'], fn: true };
    else { XR.tip.set = X.scene; XR.tip.txt = [...pickText(h.pk), 'tip']; labelRedraw(XR.tip); }
  }
  if (h && XR.tip && XR.tipI) { GL.sets[XR.tip.set].group.worldToLocal(_xp.copy(h.point)); XR.tip.at = [_xp.x, _xp.y, _xp.z]; placeLabelXR(XR.tip, 1, S); }
}

// ------------------------------------------------------------- picking --
// What a ray points at in explore mode (the story's pickWith), or null
const _prc = new THREE.Raycaster();
// (v224) a headset points each controller every frame: a ray that has not moved, over a scene that has not moved or
// changed, is not tested again (pickRay; fn(a, b) tests it). Its key: the ray, the world's and every set's matrices and
// what the story's pickSig(out) adds (what can be picked; false: test this ray); a story without pickSig tests every
// ray, as before. Two keys are kept, one a controller (a miss takes the place of the one used longer ago)
const PKM = { k: [[], []], r: [null, null], u: [0, 0], t: [], n: 0 };
function pickMemo(o, d, fn, a, b) {
  const K = PKM.t;
  K.length = 0;
  if (typeof pickSig !== 'function' || pickSig(K) === false) return fn(a, b);
  K.push(o.x, o.y, o.z, d.x, d.y, d.z);
  for (const e of GL.world.matrixWorld.elements) K.push(e);
  for (const k of SET_ORDER) for (const e of GL.sets[k].group.matrixWorld.elements) K.push(e);
  for (let j = 0; j < 2; j++) {
    const P = PKM.k[j];
    if (P.length !== K.length) continue;
    let same = true;
    for (let i = 0; i < K.length && same; i++) same = P[i] === K[i];
    if (same) { PKM.u[j] = ++PKM.n; return PKM.r[j]; }
  }
  const j = PKM.u[0] <= PKM.u[1] ? 0 : 1, r = fn(a, b);
  PKM.t = PKM.k[j]; PKM.k[j] = K; PKM.r[j] = r; PKM.u[j] = ++PKM.n;
  return r;
}
function pickRay(o, d) {
  if (APP.mode !== 'explore') return null;
  _prc.set(o, d);
  return pickMemo(o, d, pickWith, _prc);
}

// ----------------------------------------------------------- controllers --
function xrController(i) {
  const g = GL.renderer.xr.getController(i);
  const c = { i, g, src: null, hover: null, press: null, grab: null, wantPress: false, o: new THREE.Vector3(), d: new THREE.Vector3() };
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
  c.ray = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }));
  c.ray.renderOrder = 60;
  g.add(c.ray);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9fe8ff }));
  g.add(tip);
  c.dot = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
  c.dot.renderOrder = 61; c.dot.visible = false;
  GL.scene.add(c.dot);
  g.visible = false;
  g.addEventListener('connected', e => { c.src = e.data; c.ray.visible = e.data.targetRayMode !== 'screen'; });
  g.addEventListener('disconnected', () => { c.src = null; c.press = null; xrLetGo(c); c.hover = null; c.wantPress = false; c.dot.visible = false; });
  // presses are handled on the next frame, once the ray has its fresh pose; the trigger of a controller carrying the scene
  // or the panel presses nothing (it swaps the sticks: trigOnly, v270)
  g.addEventListener('selectstart', () => { c.wantPress = !trigOnly(c); });
  g.addEventListener('selectend', () => { if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); } xrRelease(c); });
  g.addEventListener('squeezestart', () => xrGrab(c, true));
  g.addEventListener('squeezeend', () => xrGrab(c, false));
  GL.scene.add(g);
  XR.ctrls.push(c);
}
// a hand lets go of what it holds (the grip up, the controller gone, locked meanwhile, the session over); a panel keeps
// the spin the sticks gave it with Free moving off for its next carry (XR.pSpin, v270)
function xrLetGo(c) { if (c.grab && c.grab.target === 'panel' && Number.isFinite(c.grab.ps)) { XR.pSpin = c.grab.ps; XR.pYaw = yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y); } c.grab = null; }
function buzz(c, s, ms) {
  try {
    const a = c.src && c.src.gamepad && c.src.gamepad.hapticActuators;
    if (a && a[0] && a[0].pulse) a[0].pulse(s || 0.3, ms || 18);
  } catch (e) { /* no haptics */ }
}
function rayAngles(c) {
  _xd.copy(c.d).applyQuaternion(_xq.copy(GL.rig.quaternion).invert());
  return [Math.atan2(_xd.x, -_xd.z), Math.asin(clamp(_xd.y, -1, 1))];
}
function startDrag(c) {
  const [az, el] = rayAngles(c), centre = _xp.setFromMatrixPosition(GL.world.matrixWorld);
  return { az, el, az0: az, el0: el, moved: false, k: Math.max(0.6, (c.o.distanceTo(centre) - XR.R) / XR.R) };
}
// dragging moves the globe surface along with the ray (explore mode only). A story that says XR_DRAG_LAT = true turns
// east-west by the ray's angle over max(0.3, cos(latitude)), as the three once hand-written stories did, so the surface
// point stays under the ray near the poles too; without it the turn is the ray's angle (every other story)
function dragGlobe(c, st) {
  const [az, el] = rayAngles(c);
  if (!st.moved) {
    if (Math.hypot(az - st.az0, el - st.el0) < 0.025) return;
    st.moved = true;
  }
  let da = az - st.az;
  da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI;
  const de = el - st.el;
  st.az = az; st.el = el;
  if (APP.mode !== 'explore') return;
  orbit.to = null;
  const kd = st.k / D2R;
  orbit.cur[0] -= da * kd / (typeof XR_DRAG_LAT !== 'undefined' && XR_DRAG_LAT ? Math.max(0.3, Math.cos(orbit.cur[1] * D2R)) : 1);
  orbit.cur[1] = clamp(orbit.cur[1] - de * kd, -80, 80);
}
function xrPress(c) {
  const h = c.hover;
  c.press = null;
  if (!h) return;
  if (h.kind === 'shell') { HOST.collab.press(c.i); return; }   // the shared room's panel, previews, calibration
  if (h.kind === 'panel') {
    const r = h.P.at(h.x, h.y);
    if (!r) return;
    c.press = { kind: 'panel', P: h.P, id: r.id, r };
    if (r.drag) { r.drag(h.x, h.y); buzz(c, 0.2, 12); }
  } else xrPressScene(c, h);
}
// the trigger on the scene: dragging it turns it (explore mode); let go unmoved, it clicks what it was on
function xrPressScene(c, h) { c.press = Object.assign(startDrag(c), { kind: 'globe', i: h.i, pk: h.pk }); orbit.held = true; }
function xrRelease(c) {
  const p = c.press;
  c.press = null;
  if (!p) return;
  if (p.kind === 'panel') {
    if (p.r.drag) return;
    const h = c.hover;
    if (h && h.kind === 'panel' && h.P === p.P) {
      const r = h.P.at(h.x, h.y);
      // (a soft click at the button, unless the press made a sound of its own: the shell's rule for page buttons)
      if (r && r.id === p.id && r.fn) { buzz(c); const n = sfxN(); r.fn(); if (sfxN() === n) sfxPlay('click', 'world', h.point); }
    }
  } else xrReleaseScene(c, p);
}
function xrReleaseScene(c, p) {
  if (p.kind === 'globe') orbit.held = false;
  if (!p.moved && p.pk) { buzz(c); xrClickPick(p.pk); }
}
function xrGrab(c, on) {
  xrLetGo(c);
  const h = c.hover;
  if (!on || !h) return;
  if (XR.stories || h.menu || HOST.anchor.locked(h.kind)) return; // the Stories screen stays put, and so does an anchored place (in a shared room: only at its station, unless locked)
  if (h.kind !== 'panel' && xrGrabScene(c, h)) return;   // (the story's own: refused, or taken)
  // the scene is held by its placement point (where the view's target sits), so a still hand moves nothing; the sticks'
  // state from here (holdInit), Free moving as it is (a switch meanwhile takes it afresh: carry), the home place's facing
  // (qf: the scene's own axes, moving freely) and the panel's spin so far; this hand's trigger only swaps the sticks now
  const p0 = h.kind === 'panel' ? XR.panelGroup.getWorldPosition(new THREE.Vector3()) : GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff));
  c.grab = holdInit({ target: h.kind === 'panel' ? 'panel' : 'globe', q0: new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert(),
    o0: c.o.clone(), p0, reach: 1, r0: (h.kind === 'panel' ? XR.panelGroup.quaternion : XR.rot).clone(), free: XR.free, ps: +XR.pSpin || 0,
    qf: new THREE.Quaternion().setFromUnitVectors(_xz, _gh.copy(XR.globeBase).negate().normalize()) });
  trigFree(c);
  buzz(c, 0.4, 25);
}
// the grip on the scene: the story may refuse it or take it (true), else the scene is carried
function xrGrabScene() { return false; }
const _gq = new THREE.Quaternion(), _gv = new THREE.Vector3(), _gh = new THREE.Vector3(), _gr = new THREE.Quaternion();
// the grabbed object keeps its offset from the controller, so moving or turning your hand carries it (moving freely,
// it also turns with your hand, about it: what you hold stays in your hand). One hand carrying it, the sticks steer it
// (v270, as the studio's items: holdSticks; the owner, 3 December 2026): the size stick's up and down size the scene
// (XR.size, a quarter to four times as both grips allow, about its middle: xrPlace scales about the placement point), its
// left and right tilt it about its own axis that faces you; the push stick's up pushes it away along the carrying ray and
// its down pulls it in, its left and right spin it about its own upright axis. Its own axes are the scene's frame as
// placed (XR.rot times its home place's facing: not explore's view inside it, which is the content's own turn), its middle
// the placement point, where the hand holds it, and no turn or size moves it. The turn the sticks gave is G.sq, on the
// right of what the hand gives, so the hand's turning, the sticks, the size and the reach compose with no drift. Free
// moving off, both sticks' left and right spin it about its upright: a yaw in XR.rot (xrFace turns its facing by it), kept
// when it is let go and shared with the room as the station's turn. A panel: away, nearer and the spin, never a size or a
// tilt (with Free moving off its spin is G.ps, kept in XR.pSpin for the next carry)
function carry(c, dt) {
  const G = c.grab;
  if (HOST.anchor.locked(G.target === 'panel' ? 'panel' : 'globe')) { xrLetGo(c); return; }   // locked meanwhile (a shared room's story lock: Lock this story)
  if (xrCarryScene(c, G, dt)) return;   // (something of the story's own in the hand)
  // both hands on the scene resize it (xrResize, once a frame); when one lets go, the other carries on from there
  if (G.target === 'globe') for (let i = 0; i < XR.ctrls.length; i++) { const o = XR.ctrls[i]; if (o !== c && o.grab && o.grab.target === 'globe' && o.src && o.g.visible) { if (c.i > o.i) xrResize(o, c); return; } }
  // taken afresh from what is shown now (no jump): after both hands, or Free moving switched during the carry
  if (G.two || G.free !== XR.free) {
    G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.reach = 1;
    if (G.target === 'globe') { G.p0.copy(GL.rig.localToWorld(_kv.copy(XR.globeBase).add(XR.globeOff))); G.r0.copy(XR.rot); }
    else { XR.panelGroup.getWorldPosition(G.p0); G.r0.copy(XR.panelGroup.quaternion); }
    G.free = XR.free; G.ps = +XR.pSpin || 0; G.qf.setFromUnitVectors(_xz, _kv.copy(XR.globeBase).negate().normalize());
    // (a panel switched to Free moving off keeps the yaw it shows, as the spin from facing you: v270 review)
    if (G.target !== 'globe' && !XR.free) { const p = XR.panelGroup.position; GL.rig.worldToLocal(_gh.copy(XR.head)); G.ps = yawOf(XR.panelGroup.quaternion, 0) - Math.atan2(_gh.x - p.x, _gh.z - p.z); }
    holdInit(G);
  }
  holdSticks(c);
  const globe = G.target === 'globe', sx = HS.sx, px = HS.px;
  // (the reach no further than the 4 m it may lie from the hand: a stick held on does not wind it up past that)
  if (HS.py) G.reach = clamp(G.reach * Math.exp(-HS.py * HOLD.push * dt), 0.15, Math.min(6, 4 / Math.max(1e-3, _gv.copy(G.p0).sub(G.o0).length())));
  if (globe && HS.sy) XR.size = clamp(XR.size * Math.exp(-HS.sy * HOLD.grow * dt), 0.25, 4);   // (the axes are negative up: up grows)
  _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);
  _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
  const lenMax = 4;
  if (_gv.length() > lenMax) _gv.setLength(lenMax);
  _gv.applyQuaternion(_gq).add(c.o);
  GL.rig.worldToLocal(_gv);
  if (globe) {
    XR.globeOff.copy(_gv).sub(XR.globeBase);
    if (!XR.free) { const a = (px + sx) * HOLD.turn * dt; if (a) XR.rot.multiply(_kq.setFromAxisAngle(_xY, a)).normalize(); return; }   // (pushed right: its near side goes right)
    const Hr = xrRigTurn(_gq, _gr);
    if (!px) G.spOn = false;
    if (!sx) G.tlOn = false;
    if (px || sx) {
      _kq.copy(Hr).multiply(G.r0).multiply(G.qf).multiply(G.sq);   // (its own axes as shown, in the rig's frame)
      // (each axis chosen as its stick leaves the dead zone, leaving out the one the other stick turns it about)
      if (px && !G.spOn) { ownUp(_kq, G.spA, sx && G.tlOn ? ownIdx(G.tlA) : -1); G.spOn = true; }
      if (sx && !G.tlOn) { ownFacing(_kq, _kv.copy(XR.globeBase).add(XR.globeOff), GL.rig.worldToLocal(_kh.copy(XR.head)), G.tlA, px && G.spOn ? ownIdx(G.spA) : -1); G.tlOn = true; }
      if (px) ownTurn(G.sq, G.spA, px * HOLD.turn * dt);   // (pushed right: its near side goes right)
      if (sx) ownTurn(G.sq, G.tlA, -sx * HOLD.turn * dt);   // (pushed right: clockwise seen from you)
    }
    XR.rot.copy(Hr).multiply(G.r0).multiply(G.qf).multiply(G.sq).multiply(_kq.copy(G.qf).invert());
    return;
  }
  XR.panelGroup.position.copy(_gv);
  const a = (px + sx) * HOLD.turn * dt;   // (a panel never tilts: both sticks' left and right spin it)
  if (XR.free) {   // held as it is: it may tilt
    const Hr = xrRigTurn(_gq, _gr);
    if (!a) G.spOn = false;
    else { if (!G.spOn) { ownUp(_kq.copy(Hr).multiply(G.r0).multiply(G.sq), G.spA, -1); G.spOn = true; } ownTurn(G.sq, G.spA, a); }
    XR.panelGroup.quaternion.copy(Hr).multiply(G.r0).multiply(G.sq);
    return;
  }
  G.ps += a;
  GL.rig.worldToLocal(_gh.copy(XR.head));
  XR.panelGroup.rotation.set(0, Math.atan2(_gh.x - _gv.x, _gh.z - _gv.z) + G.ps, 0); // keep it upright, facing you (turned by the sticks' spin)
}
// a grab of the story's own (xrGrabScene) carried: true when it was one
function xrCarryScene() { return false; }
// both hands on the scene: it grows and shrinks with the distance between them (a quarter to four times the
// story's own size) and moves with their middle; moving freely, the line between them turns it about their middle
function xrResize(a, b) {
  const d = a.o.distanceTo(b.o);
  _gv.copy(a.o).add(b.o).multiplyScalar(0.5);
  GL.rig.worldToLocal(_gv);
  _gh.copy(b.o).sub(a.o).applyQuaternion(_gr.copy(GL.rig.quaternion).invert()).normalize();   // (in the rig's frame)
  const T = a.grab.two || (a.grab.two = b.grab.two = { d0: Math.max(0.05, d), s0: XR.size, m0: _gv.clone(), off0: XR.globeOff.clone(), l0: _gh.clone(), r0: XR.rot.clone() });
  XR.size = clamp(T.s0 * d / T.d0, 0.25, 4);
  XR.globeOff.copy(T.off0).add(_gv).sub(T.m0);
  if (!XR.free) return;
  _gq.setFromUnitVectors(T.l0, _gh);
  XR.rot.copy(_gq).multiply(T.r0);
  XR.globeOff.copy(XR.globeBase).add(T.off0).sub(T.m0).applyQuaternion(_gq).add(_gv).sub(XR.globeBase);
}
function xrPoint(c, dt) {
  const g = c.g;
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; xrLetGo(c); return; }   // (a controller gone lets go)
  c.o.setFromMatrixPosition(g.matrix);
  c.d.set(0, 0, -1).transformDirection(g.matrix);
  let hit = null, dist = 2.5;
  // panels first: they are drawn on top of everything
  XR.raycaster.set(c.o, c.d);
  // (the panels on show gathered into one kept array and their hits into another, each frame: no new arrays or closures)
  const pv = XR.pvis || (XR.pvis = []), hs = XR.phits || (XR.phits = []);
  pv.length = 0; hs.length = 0;
  for (const m of XR.panelMeshes) if (m.visible) pv.push(m);
  XR.raycaster.intersectObjects(pv, false, hs);
  // then the shared room's own things (its panel, the other stations, a calibration), if nearer than a panel
  const sh = HOST.collab.ray(c.i, c.o, c.d, hs.length ? hs[0].distance : Infinity);
  if (sh && sh.panel && XR[sh.panel]) { const P = XR[sh.panel]; hit = { kind: 'panel', P, x: sh.u * P.w, y: (1 - sh.v) * P.h, point: sh.point, menu: true }; dist = sh.dist; }   // (this panel in the shell's menu, its Story tab)
  else if (sh) { hit = sh; dist = sh.dist; }
  else if (xrAway()) hit = null;   // away from its station in a shared room: nothing of the story to point at
  else if (hs.length) {
    const h = hs[0];
    let P = null;
    for (const q of XR.panels) if (q.mesh === h.object) { P = q; break; }
    hit = { kind: 'panel', P, x: h.uv.x * P.w, y: (1 - h.uv.y) * P.h, point: h.point };
    dist = h.distance;
  } else if (!XR.stories) {
    hit = xrSceneHit(c);   // (the story's scene, or nothing)
    if (hit) dist = c.o.distanceTo(hit.point);
  }
  c.hover = hit;
  // a soft tick as the ray comes onto a button of the story's panels (as on the shell's menu)
  const hr = hit && hit.kind === 'panel' && hit.P.at(hit.x, hit.y), hk = hr && hr.fn ? XR.panels.indexOf(hit.P) + '.' + hr.id : '';
  if (hk && hk !== c.hk) sfxPlay('hover', 'world', hit.point);
  c.hk = hk;
  if (c.wantPress && !trigOnly(c)) { c.wantPress = false; xrPress(c); }   // (a carrying controller's trigger presses nothing: trigOnly)
  xrDrag(c);
  if (c.grab) carry(c, dt);
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  // thumbstick: spin and zoom the globe, out to XR_FARTHEST from its middle where a story states one, else 40 (not while the
  // sticks move you: the shell's, xrWalking; nor the right stick while
  // a spaceship flies: that controller is the ship's, HOST.ships; nor while a controller carries the scene or the panel:
  // the sticks steer that, carry)
  const gp = c.src.gamepad;
  if (gp) {
    const ga = gp.axes, ax = ga.length >= 4 ? ga[2] : 0, ay = ga.length >= 4 ? ga[3] : 0;   // (the axes read once)
    if (APP.mode === 'explore' && !c.press && !c.grab && !xrWalking() && !(HOST.ships && HOST.ships.claims(c.src)) && xrSticks() && !XR.ctrls.some(stkCarry)) {
      if (Math.abs(ay) > 0.2) { orbit.to = null; orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ay * dt * 1.5), xrMinD(), typeof XR_FARTHEST === 'number' ? XR_FARTHEST : 40); }
      if (Math.abs(ax) > 0.2) { orbit.to = null; orbit.cur[0] -= ax * dt * 60; }
    }
  }
  c.ray.scale.z = dist;
  if (hit) {
    c.dot.visible = true;
    c.dot.position.copy(hit.point);
    c.dot.lookAt(XR.head);
    c.dot.scale.setScalar(0.005 * Math.max(0.3, c.dot.position.distanceTo(XR.head)));
  } else c.dot.visible = false;
}

// the scene counts as a ball around the view's target; a pick counts if the ray passes close (pickRay): a pick with a
// point of its own is marked there, else the ball's surface
function xrBallHit(c) {
  const oL = _xa.copy(c.o).applyMatrix4(_xinv), dL = _xb.copy(c.d).transformDirection(_xinv);
  _xc.copy(oL).sub(XR.target);
  const b = _xc.dot(dL), disc = b * b - (_xc.lengthSq() - XR.hitR * XR.hitR);
  const t = disc > 0 ? -b - Math.sqrt(disc) : -1;
  const pk = pickRay(c.o, c.d);
  if (!(t > 0 || pk)) return null;
  const q = pk ? pickPos(pk) : null;
  if (q) _xp.set(q[0], q[1], q[2]).applyMatrix4(GL.sets[X.scene].group.matrixWorld);
  else _xp.copy(dL).multiplyScalar(t > 0 ? t : Math.max(0, _xc.copy(XR.target).sub(oL).dot(dL))).add(oL).applyMatrix4(GL.world.matrixWorld);
  return { kind: 'globe', i: -1, pk, point: _xp.clone() };
}
// what of the scene a controller points at (xrPoint, once no panel is nearer), or null
function xrSceneHit(c) { return xrBallHit(c); }
// a press on the scene held: dragging turns it
function xrDrag(c) { if (c.press && c.press.kind === 'globe') dragGlobe(c, c.press); }
// whether the thumbstick spins and zooms the scene now (explore mode, nothing held)
function xrSticks() { return true; }
// ---------------------------------------------------------------- frames --
const _xUp = new THREE.Vector3(0, 1, 0);
function xrBegin(frame, dt) {
  xrSettings();
  const ref = GL.renderer.xr.getReferenceSpace();
  const pose = frame && ref ? frame.getViewerPose(ref) : null;
  if (pose) {
    const p = pose.transform.position, q = pose.transform.orientation;
    XR.head.set(p.x, p.y, p.z); XR.headQ.set(q.x, q.y, q.z, q.w);
    if (XR.needRecenter) { if (!HOST.anchor.held()) xrRecenter(); XR.needRecenter = false; } // an anchored place stays put
    // anchored: the spot in the room carries the frame that holds the panels, the Stories screen and the scene
    // (asked only once the headset has a pose, so a new anchor goes where things really are)
    const A = HOST.anchor.frame(frame, ref);
    if (A) { GL.rig.position.fromArray(A.p); GL.rig.quaternion.setFromAxisAngle(_xUp, A.yaw); }
    // in a shared room no Stories screen: a story is reached by walking into its station's circle, and at its station it
    // is the station's (a shell without HOST.room.away: only there); leaving the room brings it back, as for a new wearer
    const roomOnly = xrRoomOnly();
    if (XR.inRoom && !roomOnly) xrFreshStart();
    XR.inRoom = roomOnly;
    // (at an All stories circle its cards are the Stories screen, opened as the panel's Stories button opens it, and they
    // close once a story is picked there or the headset walks into another circle; a shell whose home cannot host them:
    // no cards, the story shows)
    if (xrCards() && !XR.stories && xrHomeOK()) { XR.stories = true; XR.inStory = false; XR.kbd.open = false; APP.playing = false; }
    if (XR.stories && !xrCards() && (roomOnly || (HOST.collab.mine() && HOST.room.placing()))) xrLandingClose();
  }
  xrPosed(frame, ref, pose);
  const bl = XR.session && XR.session.renderState.baseLayer;
  if (bl) {
    if (bl.framebufferHeight) XR.viewH = bl.framebufferHeight;
    if (!XR.fov) {
      XR.fov = true;
      try { if ('fixedFoveation' in bl) bl.fixedFoveation = 0.5; } catch (e) { /* not supported */ }
    }
  }
  GL.rig.updateMatrixWorld(true);
  _xinv.copy(GL.world.matrixWorld).invert();
  for (const c of XR.ctrls) xrPoint(c, dt);
  // away from its station in a shared room the story waits, silent (hidden in xrUpdate, not pointable in xrPoint); a
  // pause made here is not the room's (the shell takes no clock or state from a headset that is not at a station)
  if (xrAway() || xrCards()) { APP.playing = false; SLIDE.tail = null; }
  xrPointed(frame, ref);
  for (const P of XR.panels) {
    let hv = null;
    for (const c of XR.ctrls) {
      if (c.hover && c.hover.kind === 'panel' && c.hover.P === P) { const r = P.at(c.hover.x, c.hover.y); if (r) hv = r.id; }
    }
    P.hover = hv;
  }
  xrHome();   // (last: the shell's Stories screen hangs its cards on the rig, lights what the rays point at, shows or hides them)
}
// once the head's pose is read (pose: null without one), before the panels are drawn: a story's own room or place
function xrPosed() {}
// once the controllers have pointed (xrPoint): what a story's own pointing lights up
function xrPointed() {}
function xrUpdate(S) {
  // the Stories screen (the shell's cards: xrHome, v270) replaces the story's panels and hides the story
  const land = !!XR.stories, away = xrAway();   // (away from its station in a shared room: the story hidden, only the shell's things)
  // cards hidden: no story panel at all, in story and explore mode (the Stories screen, the shell's menu and its
  // clock stay, and its Story tab plays); cards in 3D: the panels stand in the scene, as the labels' signs do (the
  // labels have their own setting). And this story's panels (xrPanels): controls only keeps just the foot bar, hidden
  // neither
  const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden';
  XR.main.want = XR.main.mesh.visible = pv && pm === 'shown';   // (want: what xrUpdate shows; a panel it does not show is not drawn, panelTick)
  XR.foot.want = XR.foot.mesh.visible = pv && pm !== 'hidden';
  panelDepth(XR.main, XR.cm === 'fixed'); panelDepth(XR.foot, XR.cm === 'fixed');
  GL.world.visible = !land && !away;
  if (land !== XR.landShown) { XR.landShown = land; HOST.setUrl(land); }
  GL.rig.updateMatrixWorld(true);
  XR.camLocal.copy(XR.head);
  GL.world.worldToLocal(XR.camLocal);
  // labels in 3D: each sign turns to you (placeLabelXR) from the world's frame back to the rig's, where your head is
  XR.signL.copy(GL.world.quaternion).invert();
  GL.rig.worldToLocal(XR.signH.copy(XR.head));
  const story = APP.mode === 'story';
  for (const L of ST.labels) {
    if (story) placeLabelXR(L, fadeVal(storyT(APP.t), L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0), S);
    else hideLabelXR(L);
  }
  for (const L of LBL.sets) placeLabelXR(L, setLabelAlpha(L, S), S);
  for (const L of LBL.extra) {
    if (!story) placeLabelXR(L, xrExtraAlpha(L), S);
    else hideLabelXR(L);
  }
  xrTip(S);
  const now = performance.now();
  XR.landN = 0;   // (the Stories screen's cards drawn for the first time this frame: panelTick)
  // (a panel kept hidden, P.want false, returns at once in panelTick but for the story's two: only those are called)
  for (const P of XR.panels) if (P.want !== false || P === XR.main || P === XR.foot) panelTick(P, now);
}
// how much an explore label of the story's own (LBL.extra) shows in the headset
function xrExtraAlpha() { return 1; }

// ---------------------------------------------------------- explore glue --
function xrClickPick(pk) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  choosePick(pk);
}
// what this story states to the shared headset parts instead of replacing them (docs/agents/shell.md, "What a story
// states and what it hears"): the cell's middle comes no nearer than 1.9 (0.9 above its surface) and goes no farther than
// 6 (5 above it), for the thumbstick, the footer's Zoom and where explore mode's view is placed (a view shared from a page
// may be closer: the cell would come to your face); and a drag turns east-west over cos(latitude), as on a globe
const XR_NEAREST = 1.9, XR_FARTHEST = 6, XR_DRAG_LAT = true;
// how close the headset may zoom (the scene's middle, in the view's units): a story's stated XR_NEAREST where it states
// one, else as close as the scene's own closest view, else 0.9 (closer, the scene would surround your head)
const xrMinD = () => (typeof XR_NEAREST === 'number' ? XR_NEAREST : Math.min(0.9, ...Object.values(GL.sets[X.scene].cam || {}).map(v => +v[2] || 9)));
// the footer's Zoom: the distance from the scene's middle times f, from xrMinD out to a story's stated XR_FARTHEST, else
// 40 (as the thumbstick, xrSticks)
function xrZoom(f) {
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = c.slice(); orbit.to[2] = clamp(c[2] * f, xrMinD(), typeof XR_FARTHEST === 'number' ? XR_FARTHEST : 40);
  orbit.t0 = performance.now();
}

// what a story hears of the headset, instead of replacing a part: xrOn(name, fn) calls fn at each 'enter' (a session
// begins, after xrEnterScene's own lines: xrOnEnter) and 'end' (it is over, after xrEnded's: xrOnEnd), in the order given.
// More names may follow; a name nobody fires is kept and never called. The listeners live on this story's XR, so a
// story change takes them with it
function xrOn(name, fn) { const L = XR.ons || (XR.ons = {}); (L[name] || (L[name] = [])).push(fn); }
// --------------------------------------------------------------- session --
function xrMsg(text) {
  const el = $('#xrmsg');
  el.textContent = text; el.style.display = 'block';
  clearTimeout(xrMsg.t);
  xrMsg.t = setTimeout(() => { el.style.display = 'none'; }, 6000);
}
async function xrStart(mode) {
  if (XR.session || !navigator.xr) return;
  let session;
  try {
    session = await (HOST.xr.request ? HOST.xr.request(mode) : navigator.xr.requestSession(mode, { optionalFeatures: HOST.xr.features(mode) }));
  } catch (err) {
    HOST.landingVR = false;
    xrMsg(`Could not start ${mode === 'immersive-ar' ? 'AR' : 'VR'}: ${err && err.message ? err.message : err}`);
    return;
  }
  XR.session = session; XR.mode = mode;
  HOST.session = session; HOST.mode = mode;
  session.addEventListener('visibilitychange', xrVisibility);
  xrEnterScene();
  try {
    GL.renderer.xr.setReferenceSpaceType('local');
    await GL.renderer.xr.setSession(session);
    const ref = GL.renderer.xr.getReferenceSpace();
    if (ref && ref.addEventListener) ref.addEventListener('reset', xrOnReset);
  } catch (err) {
    console.error(err);
    xrMsg('Could not start the headset view: ' + (err && err.message ? err.message : err));
    try { await session.end(); } catch (e) { /* already ended */ }
    if (XR.on) xrEnded();
  }
}
// the reference space was reset (the headset recentred): the scene comes in front of you again
function xrOnReset() { XR.needRecenter = true; }
function xrEnterScene() {
  XR.stories = false;
  XR.on = true; XR.needRecenter = true; XR.fov = false; XR.tipI = -1;
  XR.free = xrFreeOn(); XR.lm = xrLabelMode(); XR.cm = xrCardMode();   // (as the shell has them: nothing to turn off or on at the first frame)
  document.body.classList.add('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  XR.clear = !(XR.session.environmentBlendMode && XR.session.environmentBlendMode !== 'opaque') && XR.mode !== 'immersive-ar';
  applyTheme();
  xrStars(true);
  for (const P of XR.panels) { P.mesh.visible = true; P.last = ''; }
  XR.kbd.open = false;
  xrOnEnter();
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.o = -1;
  // every headset session starts the story from the top; entered from the start screen, it shows the Stories menu first
  // (not in a shared room: there a story is reached by walking into its station's circle)
  XR.inRoom = xrRoomOnly();
  const fromStart = (HOST.picking || HOST.landingVR) && !XR.inRoom;
  HOST.landingVR = false;
  HOST.closePicker();
  // (a shell whose home cannot host the Stories screen: the story opens at its start and plays)
  if (fromStart && xrHomeOK()) { APP.enterStory(0); APP.playing = false; XR.stories = true; XR.inStory = false; audioSync(); }
  else if (fromStart) { APP.enterStory(0); XR.inStory = true; APP.playing = APP.mode === 'story'; audioSync(); }
  else { XR.inStory = true; if (APP.mode === 'story') APP.playing = true; } // already in a story: carry on where you were
  $('#tip').style.opacity = 0;
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) L.el.style.opacity = 0;
  if (document.fonts && !XR.fontOK) {
    Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => {
      XR.fontOK = 1;
      [...ST.labels, ...LBL.sets, ...LBL.extra].forEach(dropSprite);
    }).catch(() => {});
  }
}
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker; it is over: the
// tubes as thin as the page has them
xrOn('enter', () => {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.cell.hlScale(1.4);
});
xrOn('end', () => GL.sets.cell.hlScale(1));
// a headset session begins (xrEnterScene): what a story asked to hear with xrOn('enter', fn) (its own headset state from
// the page's)
function xrOnEnter() { for (const f of (XR.ons && XR.ons.enter) || []) f(); }
// the stars in the headset (on) and back on the page: in a headset bigger, and only in VR
function xrStars(on) {
  if (on) { GL.stars.visible = XR.clear; GL.stars.material.size = 2.2; }
  else { GL.stars.visible = true; GL.stars.material.size = 1.3; }
}
// Headset taken off (or put to sleep) for more than a few seconds: treat the next
// wearer as a new visitor. Restart the story and place everything in front of them
// (when anchored, everything stays at its spot in the room).
const XR_AWAY_MS = 3000;
function xrVisibility() {
  const v = XR.session && XR.session.visibilityState;
  if (v === 'hidden') { if (!XR.hiddenAt) XR.hiddenAt = performance.now(); }
  else if (v === 'visible' && XR.hiddenAt) {
    const away = performance.now() - XR.hiddenAt;
    XR.hiddenAt = 0;
    if (away > XR_AWAY_MS) xrFreshStart();
  }
  audioSync();
}
function xrFreshStart() {
  XR.kbd.open = false; XR.kbd.q = '';
  for (const c of XR.ctrls) { c.press = null; xrLetGo(c); c.wantPress = false; }
  XR.pSpin = 0;   // (a new wearer's panel carry starts with no spin of the last wearer's, in a room too: v270 review)
  xrLifeHome();
  // in a shared room the story and its place stay (at its station the room's clock and state go on applying; away from
  // one a new wearer walks up to a station: no Stories screen in a room)
  if (HOST.collab.mine() || xrRoomOnly()) { lastNow = 0; return; }
  APP.enterStory(0);
  // a new wearer lands in the Stories screen (a shell whose home cannot host it: the story from its start, playing)
  if (xrHomeOK()) { APP.playing = false; XR.stories = true; XR.inStory = false; } else { XR.inStory = true; APP.playing = APP.mode === 'story'; }
  audioSync();
  XR.needRecenter = true; // uses the new wearer's head position and direction on the next frame
  lastNow = 0;
}
// a story picked inside the headset takes over the running session
function xrAdopt() {
  XR.session = HOST.session; XR.mode = HOST.mode;
  XR.session.addEventListener('visibilitychange', xrVisibility);
  XR.ctrls.forEach((c, i) => { const s = HOST.inputs[i]; if (s) { c.src = s; c.ray.visible = s.targetRayMode !== 'screen'; } });
  xrEnterScene();
  // keep the scene and the panel where they were in the story before
  const p = HOST.xrPose;
  if (p) {
    XR.needRecenter = false;
    GL.rig.position.copy(p.rp); GL.rig.quaternion.copy(p.rq);
    XR.globeOff.copy(p.off); XR.size = p.s || 1; xrSceneRot(p.rot || p.q);
    xrPanelPose(p.pp, p.pr, p.pq);
  }
  const ref = GL.renderer.xr.getReferenceSpace();
  if (ref && ref.addEventListener) ref.addEventListener('reset', xrOnReset);
}
function xrEnded() {
  if (!XR.on) return;
  const away = xrAway();   // (asked while the session is still the shell's)
  XR.on = false; XR.session = null; XR.mode = null; XR.hiddenAt = 0;
  HOST.session = null;
  document.body.classList.remove('xr');
  GL.rig.position.set(0, 0, 0); GL.rig.quaternion.identity();
  GL.world.position.set(0, 0, 0); GL.world.quaternion.identity(); GL.world.scale.setScalar(1);
  for (const P of XR.panels) P.mesh.visible = false;
  for (const c of XR.ctrls) { c.g.visible = false; c.dot.visible = false; c.press = null; xrLetGo(c); c.hover = null; c.src = null; }
  for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) { hideLabelXR(L); L.o = -1; }
  if (XR.tip) dropSprite(XR.tip);
  XR.tip = null; XR.tipI = -1;
  XR.clear = true;
  xrStars(false);
  GL.world.visible = true;
  xrOnEnd();
  if (xrHomeOK()) try { HOST.home.detach(GL.rig); } catch (e) { /* the shell's */ }   // (the shell's Stories cards off this story's rig)
  // left the headset from the Stories screen, or away from a station in a shared room (its story hidden and paused
  // there): back to the Stories screen on the page
  if (XR.stories || away) { XR.stories = false; HOST.openPicker(); }
  applyTheme();
  resize();
}
// the headset session is over (xrEnded): what a story asked to hear with xrOn('end', fn) (its own headset state put back
// for the page)
function xrOnEnd() { for (const f of (XR.ons && XR.ons.end) || []) f(); }
function xrSetup() {
  XR.raycaster = new THREE.Raycaster();
  // panel 0.62 m wide, about 40 degrees to the left and facing you
  const mw = 0.62, px = -0.56, py = 0.04, pz = -0.86, yaw = Math.atan2(-px, -pz);
  XR.main = makePanel(1024, 1200, mw, drawMain, sigMain);
  XR.foot = makePanel(1024, 176, mw, drawFoot, sigFoot);
  // (v236) what changes each second in a story (sigFoot after \u0001: the clock, the track, its knob, the chapter's name) is
  // in this band, so the second's tick sends only it (panelSend), not the whole footer
  XR.foot.tick = [316, 30, 708, 104];
  XR.panelGroup = new THREE.Group();
  XR.panelHome = { p: new THREE.Vector3(px, py, pz), yaw };
  XR.panelGroup.position.copy(XR.panelHome.p); XR.panelGroup.rotation.y = yaw;
  GL.rig.add(XR.panelGroup);
  XR.foot.mesh.position.set(0, -(mw * 1200 / 1024) / 2 - 0.012 - (mw * 176 / 1024) / 2, 0);
  for (const P of [XR.main, XR.foot]) { XR.panelGroup.add(P.mesh); XR.panels.push(P); }
  XR.panelMeshes = XR.panels.map(P => P.mesh);
  for (let i = 0; i < 2; i++) xrController(i);
  GL.renderer.xr.addEventListener('sessionend', xrEnded);
  $('#btnVR').addEventListener('click', () => xrStart('immersive-vr'));
  $('#btnAR').addEventListener('click', () => xrStart('immersive-ar'));
  if (!navigator.xr) {
    if (/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) xrMsg('Open this page over https:// to view it in VR.');
    return;
  }
  navigator.xr.isSessionSupported('immersive-vr').then(vr => {
    if (vr) $('#btnVR').hidden = false;
    // headsets support both; phones only AR, which this layout is not made for
    return navigator.xr.isSessionSupported('immersive-ar').then(ar => { if (ar && vr) $('#btnAR').hidden = false; });
  }).catch(() => {});
}

// the shell's Stories screen and the sticks on a carried scene or panel (v270)
// --------------------------------------------------- the Stories screen --
// The Stories screen is the shell's (HOST.home api 2, its hosted mode, v270): pressing Stories in a story shows the same
// cards as the start page's headset screen. The story calls the home once a frame, as the last thing of xrBegin (its rays
// have asked the shell's first: homeRay), with these hooks: whether the screen is open here (XR.stories), whether the
// story has run (Resume or Start), the frame the cards hang on (GL.rig), Back (xrLandingClose) and what each hand points
// at (the very point the shell's ray gave it: the card it lights)
const XR_HOME = { open: () => XR.on && !!XR.stories, inStory: () => !!XR.inStory, rig: () => GL.rig,
  back: () => xrLandingClose(), hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.hover.point : null; } };
// a shell whose home hosts the Stories screen; without one (only a broken cache: index.html pins home.js) a story in a
// headset shows no Stories button and no cards at an All stories circle, and opens at its start and plays
const xrHomeOK = () => !!(HOST.home && HOST.home.api >= 2 && typeof HOST.home.hosted === 'function');
function xrHome() { if (xrHomeOK()) try { HOST.home.hosted(XR_HOME); } catch (e) { /* the shell's: never the story's frame */ } }
// The stories' own parts of the sticks (v270): steers to holdSticks. The studio has its own of the same names (its items,
// groups and paint mode: tools/studio/engine/e8_xr.js) and pastes none of these.
// What a hand carries that the sticks steer: the scene or the panel (not something of the story's own: the pass story's sea)
const steers = c => !!(c.grab && (c.grab.target === 'globe' || c.grab.target === 'panel'));
// a controller (a tracked hand has no stick) carrying what the sticks steer: explore mode's stick and the dive's zoom wait
// meanwhile, on the other hand too (XR.ctrls.some(stkCarry): the function itself, no closure a frame)
const stkCarry = c => steers(c) && !!c.src && !c.src.hand && !!c.src.gamepad;
// the carrying controller's trigger is only a modifier (it swaps the sticks): it presses, drags and picks nothing then
// (xrController, xrPoint). A tracked hand's pinch works as before
const trigOnly = c => stkCarry(c);
// as a carry begins: what this controller's trigger had begun is dropped, so nothing fires when it comes up (an explore
// drag ends as if moved: no click or pick; a press on the panel, a slider's drag too, is let go of)
function trigFree(c) {
  if (!c.src || c.src.hand || !c.src.gamepad) return;
  const p = c.press;
  c.press = null; c.wantPress = false;
  if (p && p.kind !== 'panel') { p.moved = true; xrReleaseScene(c, p); }
}
// the stick of the controller in that hand (src.handedness: 'left', 'right') into out ({ x, y }, past the dead zone), for
// the carry of hand c: zero when there is none, it is a tracked hand or has no gamepad, a spaceship flies with it
// (HOST.ships), or it carries something else itself (both hands on the scene never come here: xrResize)
function holdStick(c, side, out) {
  out.x = out.y = 0;
  let k = null;
  for (let i = 0; i < XR.ctrls.length; i++) { const x = XR.ctrls[i]; if (x.src && x.g.visible && x.src.handedness === side) { k = x; break; } }
  const gp = k && !k.src.hand && k.src.gamepad;
  if (!gp || !gp.axes || gp.axes.length < 4 || (HOST.ships && HOST.ships.claims(k.src)) || (k !== c && k.grab && k.grab.target !== c.grab.target)) return out;
  out.x = holdDz(gp.axes[2]); out.y = holdDz(gp.axes[3]);
  return out;
}
// what the sticks give this frame (holdSticks): the size stick's left-right and up-down, the push stick's (sx, sy, px,
// py), and the scratch the carry works with (no garbage a frame)
const HS = { sx: 0, sy: 0, px: 0, py: 0 }, _hsL = { x: 0, y: 0 }, _hsR = { x: 0, y: 0 }, _kq = new THREE.Quaternion(), _kv = new THREE.Vector3(), _kh = new THREE.Vector3();
// once a frame, by the carrying hand (carry): the two sticks into HS, the roles swapped while its trigger is held (each
// turn's axis then chosen afresh). Nothing for a tracked hand, nor while both hands hold the scene. While the sticks move
// you (the shell's, xrWalking) the shell leaves only the carrying controller's own stick to the story: only that one
// counts then, in its side's role (the left sizes and tilts, the right pushes and spins), swapped by its trigger, and the
// other one goes on moving you
function holdSticks(c) {
  HS.sx = HS.sy = HS.px = HS.py = 0;
  const G = c.grab;
  if (!G || !c.src || c.src.hand || !c.src.gamepad || G.two) return HS;
  const sw = holdTrig(c);
  if (sw !== !!G.sw) { G.sw = sw; G.spOn = G.tlOn = false; }
  if (xrWalking()) {
    const left = c.src.handedness === 'left', k = holdStick(c, c.src.handedness, left ? _hsL : _hsR);
    if (left !== sw) { HS.sx = k.x; HS.sy = k.y; } else { HS.px = k.x; HS.py = k.y; }
    return HS;
  }
  const L = holdStick(c, 'left', _hsL), R = holdStick(c, 'right', _hsR), S = sw ? R : L, P = sw ? L : R;
  HS.sx = S.x; HS.sy = S.y; HS.px = P.x; HS.py = P.y;
  return HS;
}
// ------------------------------------------------------------ the sticks --
// The sticks while one hand carries something, the studio's items since v269 and every story's scene and panel since v270
// (carry; the owner, 6 November and 3 December 2026): the SIZE stick (the left one) up sizes it up and down down, its left
// and right TILT it about its own axis that faces you; the PUSH stick (the right one) up pushes it away along the carrying
// ray and down pulls it in, its left and right SPIN it about its own upright axis; the carrying hand's trigger, held,
// swaps the two sticks' whole roles (and is then only that). A dead zone of 0.2, then the rate rises with the square of
// the push (holdDz): twice the size in 1.5 s, 90 degrees a second, the reach e^1.5 times a second. The parts HOLD to
// ownIdx are the studio's too (tools/studio/build.mjs pastes them into stories/studio.js): the same text in both
const HOLD = { dz: 0.2, grow: Math.LN2 / 1.5, turn: Math.PI / 2, push: 1.5 };
// a stick's value past the dead zone (-1 to 1, the square of the push past it)
const holdDz = v => { const m = (Math.abs(v) - HOLD.dz) / (1 - HOLD.dz); return m > 0 ? Math.sign(v) * m * m : 0; };
// a hand's trigger held: a controller's (a tracked hand's pinch never swaps the sticks)
function holdTrig(c) {
  if (!c.src || c.src.hand) return false;
  const gp = c.src.gamepad, b = gp && gp.buttons && gp.buttons[0];
  return !!b && (!!b.pressed || b.value > 0.5);
}
// the sticks' own state on a carry, made as it is taken (no garbage a frame): the turn they gave so far (sq, in its own
// frame), the axes the spin and the tilt turn about (each chosen as its stick leaves the dead zone: spOn, tlOn), and
// whether the roles are swapped (sw)
function holdInit(G) { G.sq = new THREE.Quaternion(); G.spA = new THREE.Vector3(0, 1, 0); G.tlA = new THREE.Vector3(0, 0, 1); G.spOn = G.tlOn = false; G.sw = false; return G; }
// The turns about a thing's own axes, as small parts that read nothing of the studio's or a story's own state (a turn
// and places in, an axis out).
// ownNear: of a thing's three own axes (x, y, z turned by q, its turn in the room), leaving out the one numbered skip
// (0 x, 1 y, 2 z; -1 none), the one nearest the room direction d (unit), signed to point along it; into out (an axis in
// its own frame, +-1 on one of x, y, z); returns its number. Ties go to y, then z, then x (a later one must beat by 1e-9)
const OWN_ORDER = [1, 2, 0], _ow = new THREE.Vector3(), _oh = new THREE.Vector3(), _ou = new THREE.Vector3(), _oq = new THREE.Quaternion();
function ownNear(q, d, skip, out) {
  let best = 1, bd = -1, sg = 1;
  for (let n = 0; n < 3; n++) {
    const i = OWN_ORDER[n];
    if (i === skip) continue;
    const v = _ow.set(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(q).dot(d), m = Math.abs(v);
    if (m > bd + 1e-9) { bd = m; best = i; sg = v < 0 ? -1 : 1; }
  }
  out.set(best === 0 ? sg : 0, best === 1 ? sg : 0, best === 2 ? sg : 0);
  return best;
}
// SPIN's axis: its own upright one (nearest the room's vertical, pointing up); skip: an own axis left out (the one the
// other stick is turning it about, so the two never turn one axis), -1 none
const ownUp = (q, out, skip) => ownNear(q, _xY, skip === undefined ? -1 : skip, out);
// TILT's axis: of the two others, the one nearest the line from its middle (mid) to the head (in the room), pointing at
// the head (the head at its very middle: as if along its own z); the others: all but its upright one, or but skip (the
// axis the other stick is spinning it about) when given
function ownFacing(q, mid, head, out, skip) {
  const up = skip >= 0 ? skip : ownNear(q, _xY, -1, _ou);
  _oh.copy(head).sub(mid);
  if (_oh.lengthSq() < 1e-12) _oh.set(0, 0, 1).applyQuaternion(q);
  return ownNear(q, _oh.normalize(), up, out);
}
// a turn by a (radians) about an own axis, on the right of sq (the turn so far, in its own frame): that axis keeps its
// direction in the room
const ownTurn = (sq, axis, a) => (a ? sq.multiply(_oq.setFromAxisAngle(axis, a)) : sq);
// an own axis's number (0 x, 1 y, 2 z)
const ownIdx = v => (v.x ? 0 : v.y ? 1 : 2);

// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', violet: '#b3a4ff', teal: '#38e6c7', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
const vfont = (px, w) => `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
const cssColor = s => { const m = /var\(--(\w+)\)/.exec(s || ''); return m ? VC[m[1]] || VC.ink : s || VC.ink; };
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function wrapLines(ctx, text, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
// draws wrapped text (textBaseline top), returns its height
function textBlock(ctx, text, x, y, maxW, px, lh, color, weight, maxLines) {
  ctx.font = vfont(px, weight);
  ctx.fillStyle = color || VC.ink;
  let L = wrapLines(ctx, text, maxW);
  if (maxLines && L.length > maxLines) { L = L.slice(0, maxLines); L[maxLines - 1] += '…'; }
  L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
  return L.length * lh;
}
function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
// a title (textBaseline top): its own size when it fits, else smaller to fit, down to min, on the same baseline;
// below that, with two, on two lines split where they are most even (as large as fits); else cut short at min.
// Returns its height: lh for one line, lh plus a line for two.
function fitTitle(ctx, text, x, y, maxW, px, lh, color, weight, min, two) {
  text = String(text); ctx.fillStyle = color || VC.ink;
  const size = L => {   // the largest size from px down to min at which every line fits, else 0
    ctx.font = vfont(px, weight);
    let s = Math.min(px, Math.floor(px * maxW / Math.max(...L.map(l => ctx.measureText(l).width))));
    for (; s >= min; s--) { ctx.font = vfont(s, weight); if (L.every(l => ctx.measureText(l).width <= maxW)) return s; }
    return 0;
  };
  let s = size([text]);
  if (!s && two) {
    const wd = text.split(' ');
    let L = null, m = Infinity;
    ctx.font = vfont(px, weight);
    for (let k = 1; k < wd.length; k++) {
      const p = [wd.slice(0, k).join(' '), wd.slice(k).join(' ')], v = Math.max(...p.map(l => ctx.measureText(l).width));
      if (v < m) { m = v; L = p; }
    }
    if (L && (s = size(L))) {
      const y0 = y + Math.round((px - s) * 0.8), l2 = Math.round(lh * s / px);
      L.forEach((l, k) => ctx.fillText(l, x, y0 + k * l2));
      return lh + l2;
    }
  }
  s = s || min; ctx.font = vfont(s, weight);
  ctx.fillText(fitText(ctx, text, maxW), x, y + Math.round((px - s) * 0.8));   // (B612's baseline is 0.8 of its size down)
  return lh;
}
function vButton(ctx, P, id, x, y, w, h, label, fn, o = {}) {
  const hov = P.hover === id;
  rr(ctx, x, y, w, h, o.r !== undefined ? o.r : 10);
  ctx.fillStyle = o.primary ? (hov ? '#8ce9ff' : VC.cyan) : o.on ? VC.on : hov ? VC.chipHi : VC.chip;
  ctx.fill();
  if (o.on || (hov && !o.primary)) { ctx.lineWidth = 2; ctx.strokeStyle = o.on ? VC.cyan : 'rgba(149,166,189,0.55)'; ctx.stroke(); }
  if (label) {
    ctx.font = vfont(o.px || 25, o.bold || o.on || o.primary ? 700 : 400);
    ctx.fillStyle = o.primary ? '#04131c' : o.color || VC.ink;
    ctx.textBaseline = 'middle';
    if (o.left) ctx.fillText(fitText(ctx, label, w - 28), x + 16, y + h / 2 + 1);
    else { ctx.textAlign = 'center'; ctx.fillText(fitText(ctx, label, w - 16), x + w / 2, y + h / 2 + 1); ctx.textAlign = 'left'; }
    ctx.textBaseline = 'top';
  }
  if (fn) P.regions.push({ id, x, y, w, h, fn });
}
function swatch(ctx, x, y, s, color) { rr(ctx, x, y, s, s, 4); ctx.fillStyle = color; ctx.fill(); }
function makePanel(w, h, mw, draw, sig) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = Math.min(8, GL.renderer.capabilities.getMaxAnisotropy());
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  mesh.renderOrder = 50;
  mesh.visible = false;
  // (its 2D context, and with it the canvas's memory, only at the first draw: a page that never enters a headset makes none, v226)
  const P = { w, h, cv, cx: null, get ctx() { return this.cx || (this.cx = cv.getContext('2d')); }, tex, mesh, draw, sig, regions: [], hover: null, last: '', t: 0, inScene: false };
  P.at = (x, y) => {
    for (let k = P.regions.length - 1; k >= 0; k--) {
      const r = P.regions[k];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  };
  return P;
}
// a story panel in the scene or on top, as the cards setting says: in 3D, it stands in the scene as the labels' signs do
// (depth-tested and writing depth, drawn first of the see-through things, its clear corners cut away), so what stands
// in front of it hides it and it hides what is behind it; otherwise it is drawn over everything. Set only when that
// changes (a new alphaTest needs the material built again)
function panelDepth(P, inScene) {
  if (P.inScene === inScene) return;
  const m = P.mesh.material;
  P.inScene = m.depthTest = m.depthWrite = inScene;
  m.alphaTest = inScene ? 0.1 : 0; m.needsUpdate = true;
  P.mesh.renderOrder = inScene ? -1 : 50;
}
// redraw only when what the panel shows has changed (texture uploads are not free). Not while xrUpdate keeps it hidden (P.want false; v137;
// the menu's Story tab shows the story's two panels, so those go on while it does: HOST.collab.mirroring, and a shell
// without it keeps them going); a card of the Stories screen not drawn yet waits its turn, two first draws a frame at
// most (XR.landN, counted from xrUpdate), so opening the screen is not sixteen cards and 35 MB in one frame; and a text
// fade alone sends only the rows that moved (panelFade, panelSend); (v273) on a panel with P.hb (a Stories card: the bands
// its light, the outline, is drawn in), a change of what is pointed at alone is painted whole (a clipped stroke comes out a
// shade different) but sends only those bands, the rest being as it was: a card lit as the screen opened was a whole card
// sent in that frame, a missed frame on the Quest 3 with two of them
function panelTick(P, now, force) {
  if (!force && P.want === false && !((P === XR.main || P === XR.foot) && (!HOST.collab.mirroring || HOST.collab.mirroring()))) return;
  if (!force && now - P.t < 60) return;   // (the throttle before the signature: P.sig() builds a string each call)
  const sg = P.sig(), k = sg.indexOf('\u0001'), base = (k < 0 ? sg : sg.slice(0, k)) + '|' + P.hover + '|' + XR.fontOK, s = k < 0 ? base : base + sg.slice(k);
  if (s === P.last) { P.t = now; return; }   // (v236: the throttle counts from this look too, or an unchanged panel built its signature every frame)
  if (P.cap && !P.nd && !force && XR.landN >= 2) return;
  P.t = now;
  const lit = !!(P.hb && P.nd && P.last && sg === P.sg && XR.fontOK === P.fo && P.hover !== P.hv);   // (the light alone changed)
  const R = lit ? P.hb : P.last && base === P.base ? (P.fb ? panelFade(P) : P.tick ? [P.tick] : null) : null, clip = R && P.fb;   // (P.tick: the foot's clock, v236)
  P.last = s; P.base = base; P.fb = null; P.sg = sg; P.fo = XR.fontOK; P.hv = P.hover;
  const ctx = P.ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // (v236) a fade alone is painted only inside its bands too (clipped; the drawing calls all run, so P.regions and P.fb
  // come out whole): painting the whole 1.2 MP card for a fade was most of its cost in a headset. The foot's tick is
  // painted whole (small; a shape a clip cuts through is smoothed a little differently) and only its band sent
  if (clip) { ctx.save(); ctx.beginPath(); for (const r of R) ctx.rect(r[0], r[1], r[2], r[3]); ctx.clip(); }
  ctx.clearRect(0, 0, P.w, P.h);
  ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  P.regions = [];
  panelPaint(ctx, P);
  if (clip) ctx.restore();
  P.nd = (P.nd || 0) + 1;
  if (P.cap && P.nd === 1) XR.landN++;
  if (!R) P.tex.needsUpdate = true; else if (R.length) panelSend(P, R);
}
function panelPaint(ctx, P) {
  rr(ctx, 0, 0, P.w, P.h, 26);
  ctx.fillStyle = XR.clear ? VC.bg : 'rgba(8,15,28,0.97)';
  ctx.fill();
  P.draw(ctx, P);
}
// text fades alone (v137; the part of a signature after \u0001, see sigMain): drawStoryPane keeps each element's band of
// rows and the fades it follows (P.fb). Only the rows of the elements whose fade moved are painted again (clipped to
// them: what a full redraw makes there, but for a few edge pixels of a shape the clip cuts through; v236) and sent to the texture (panelSend, texSubImage2D and
// the mipmaps), not the whole card (1.2 MP for every step of every line's fade). Null: paint and send it whole (most of it moved)
const FADE = { pad: 8, most: 0.85 };
let FADECV = null;
function panelFade(P) {
  const R = [];
  for (const b of P.fb) {
    let moved = false;
    for (const d of b.d) if (storyOpacity(d.el) !== d.q) moved = true;
    if (!moved) continue;
    // (v236: clear of the card's rounded corners, 26 rows, whose edge a clipped paint smooths a little differently)
    const y0 = Math.max(26, Math.floor(b.y0 - FADE.pad)), y1 = Math.min(P.h - 26, Math.ceil(b.y1 + FADE.pad)), last = R[R.length - 1];
    if (y1 <= y0) continue;
    if (last && y0 <= last[1] + last[3]) last[3] = Math.max(last[3], y1 - last[1]); else R.push([0, y0, P.w, y1 - y0]);
  }
  return R.reduce((n, r) => n + r[3], 0) > FADE.most * P.h ? null : R;
}
// the rows panelFade found, copied from the card's canvas to a small one and sent as they are
function panelSend(P, R) {
  const cv = FADECV = FADECV || document.createElement('canvas');
  R.forEach((r, k) => {
    if (cv.width !== r[2] || cv.height !== r[3]) { cv.width = r[2]; cv.height = r[3]; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, r[2], r[3]); c.drawImage(P.cv, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    panelPatch(P, cv, r[0], r[1], k < R.length - 1);   // (its mipmaps made once, after the last)
  });
  P.faded = (P.faded || 0) + 1;
}
// a part of a panel (a canvas of its size, drawn at x, y on the panel's) sent to its texture on its own (texSubImage2D,
// then its mipmaps), not the whole card. A texture not on the GPU yet, or with the whole card still to go there, takes
// it as it goes; one without WebGL2 (a mipmapped texture of any size) is sent whole
function panelPatch(P, cv, x, y, noMip) {
  const R = GL.renderer, T = P.tex;
  try {
    const gl = R.getContext(), pr = R.properties.get(T), wt = pr && pr.__webglTexture;
    if (!wt || pr.__version !== T.version) return;   // (its upload to come carries the card as it is now)
    if (!R.capabilities.isWebGL2) { T.needsUpdate = true; return; }
    R.state.bindTexture(gl.TEXTURE_2D, wt);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, T.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, T.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, T.flipY ? P.h - y - cv.height : y, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    if (!noMip && T.generateMipmaps && T.minFilter !== THREE.NearestFilter && T.minFilter !== THREE.LinearFilter) gl.generateMipmap(gl.TEXTURE_2D);
    P.patched = (P.patched || 0) + 1;
    P.patchPx = (P.patchPx || 0) + cv.width * cv.height;
  } catch (e) { T.needsUpdate = true; }
}

// (the title arc in teal, as the hand-written story drew it; the step counter's class teal and the path pane's steps in
// VC.teal, the shared colour list's since v264)
const XR_ARC_COL = 'teal';
// ------------------------------------------------------------ main panel --
// what the main panel shows, so it is drawn again only when that changes: the story (and what the story's own
// sigMainS() adds: '' for most), or explore mode (the story's sigMainX())
function sigMain() {
  if (XR.stories) return 'stories' + audioLabel();
  if (APP.mode !== 'story') return sigMainX();
  const it = ST.items.find(x => x.ch === curCh);
  let s = 's' + audioLabel() + xrSig() + (HOST.room && HOST.room.inRoom() ? 'r' + HOST.room.gripHint : '') + (curCh ? curCh.key : '') + sigMainS();
  if (it) {
    for (const g of it.grow) s += Math.round(Math.max(0, g.s) * 6);
    // (the title's route arc as it grows, in the chapter that has it)
    const arc = it.sec.querySelector('#titleArc'), dot = it.sec.querySelector('#titleDot');
    if (arc && dot) s += arc.getAttribute('stroke-dashoffset').slice(0, 3) + dot.getAttribute('opacity').slice(0, 3);
    s += '\u0001';   // what follows is the text fades alone: panelFade draws only the bands that moved
    for (const e of it.els) s += Math.round(Math.max(0, e.o) * 3);
  }
  return s;
}
// the story's own part of the main panel's signature (sigMain): the growth signal's steps as they are counted
const sigMainS = () => (curCh && curCh.key === 'signal' ? $('#steps').textContent : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.sel, X.selCopy, X.path ? X.path.join(',') : '', X.pathErr || '', X.color, X.cell, X.iso, X.scen.join(''),
    scenNow().map(v => Math.round(v * 4)).join(''), X.bait, X.proxR, XR.kbd.open, XR.kbd.q, XR.pf, XR.pt, XR.pick].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Spatial interactome';
// the story's points (ul.steps) on the headset's panel (drawStoryEl): none in this story
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
// leave the Stories screen: back into this story (resumed, or started if it never ran)
function xrLandingClose() {
  XR.stories = false;
  // at a shared room's station the story goes on as the room has it: a restart here would restart it for everyone (in
  // a room a story runs only at its station, on the station's clock)
  if (!XR.inStory && !HOST.collab.mine() && !xrRoomOnly()) APP.enterStory(0);
  XR.inStory = true;
  if (APP.mode === 'story' && !xrRoomOnly()) APP.playing = true;
}
// the main panel while the Stories screen is open (its cards are the shell's, in front of you: HOST.home, v270; this pane
// shows in the shell's menu, its Story tab): what to do, and Back
function drawStoriesPane(ctx, P, x, y, W) {
  y += textBlock(ctx, 'Choose a story', x, y, W, 46, 54, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Point at a card in front of you.', x, y, W, 25, 35, VC.muted) + 22;
  if (!xrCards()) vButton(ctx, P, 'story:close', x, y + 4, 220, 60, 'Back', () => { XR.stories = false; }, { px: 25 });
}
// under the story: what the trigger and the grip do (the cell, in the hand-written story's words)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: carry the cell. Sticks: size and ' + (XR.free ? 'tilt' : 'spin') + ', push and spin; trigger swaps them.');   // (the sticks while it is carried: carry, v270)
// the main panel: the buttons and the story's name (XR_TITLE) on top; under them the Stories screen, the story (with
// the story's xrHint() at its foot) or explore mode
function drawMain(ctx, P) {
  const story = APP.mode === 'story';
  let x = P.w - 36;
  const hb = (id, label, fn, w, o) => { x -= w; vButton(ctx, P, id, x, 26, w, 54, label, fn, o); x -= 12; };
  // (Exit is on the shell's Shared panel, at hand on the left controller)
  if (AUD && AUD.state !== 'none') hb('sound', audioLabel(), () => audioToggle(), 180, { on: AUD.on(), px: 23 });
  if (!HOST.anchor.on) hb('recenter', 'Recenter', xrRecenterAsk, 140); // anchored: nothing moves
  // in a shared room no Stories button: each station keeps its story, and another story is another station (walk into
  // its circle); none either where the shell's home cannot show the Stories screen (xrHomeOK, v270)
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) { if (xrHomeOK()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }, 130); }
  else if (xrAllHere() && !XR.stories && xrHomeOK()) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (an All stories circle: back to its cards, for everyone there)
  if (!XR.stories) hb('mode', story ? 'Explore now' : 'Replay story', () => (story ? APP.enterExplore() : APP.enterStory(0)), 186, { primary: story });
  // the story's name, smaller when the buttons leave it less room
  fitTitle(ctx, XR_TITLE, 40, 36, x - 40, 30, 36, VC.ink, 700, 24);
  ctx.fillStyle = VC.line; ctx.fillRect(36, 104, P.w - 72, 2);
  if (XR.stories) drawStoriesPane(ctx, P, 44, 136, P.w - 88);
  else if (story) {
    drawStoryPane(ctx, P, 44, 136, P.w - 88);
    ctx.fillStyle = VC.line; ctx.fillRect(36, P.h - 96, P.w - 72, 2);
    textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, P.w - 88, 22, 30, VC.faint);
  } else drawExplorePane(ctx, P, 40, 120, P.w - 80);
}

// story: draw the current chapter straight from its HTML, with the same timing
const STY = {
  H1: { px: 84, lh: 90, w: 700, mb: 22 }, H2: { px: 62, lh: 70, w: 700, mb: 24 },
  p: { px: 35, lh: 50, mb: 20, c: 'ink' }, lede: { px: 39, lh: 52, mb: 24, c: 'muted' }, note: { px: 29, lh: 41, mb: 16, c: 'muted' },
  caption: { px: 25, lh: 34, mb: 12, c: 'muted' }, credits: { px: 24, lh: 34, mb: 12, c: 'muted' }, step: { px: 25, lh: 34, mb: 8, c: 'faint' },
};
function storyOpacity(el) {
  if (!XR.elInfo) { XR.elInfo = new Map(); ST.items.forEach(it => it.els.forEach(e => XR.elInfo.set(e.el, e))); }
  const e = XR.elInfo.get(el), q = e ? Math.round(Math.max(0, e.o) * 3) / 3 : 1;
  if (FADEB && e) FADEB.d.push({ el, q });   // (drawStoryPane: the fades this element's band follows, panelFade)
  return q;
}
let FADEB = null;
function drawStoryPane(ctx, P, x, y, W) {
  const it = ST.items.find(i => i.ch === curCh) || ST.items[0];
  P.fb = [];   // (each element's band of rows and the fades it follows: panelFade)
  for (const el of it.sec.children) { const b = FADEB = { y0: y, y1: y, d: [] }; y = drawStoryEl(ctx, P, el, x, y, W, 1); b.y1 = y; P.fb.push(b); }
  FADEB = null;
  ctx.globalAlpha = 1;
}
// one element of the story's HTML on the headset's panel. Each story says how its points (ul.steps) look there:
// XR_STEP_LINES, a point's lines of text at most, and XR_STEP_COL, the colour of a point without one of its own (a CSS
// colour; '' is ink). A paragraph's data-xr, where it has one, is its text in a headset (the robots' room). A story may
// name the title arc's colour, XR_ARC_COL (a key of VC, such as 'teal', or a CSS colour); without one it is amber.
function drawStoryEl(ctx, P, el, x, y, W, pa) {
  const a = pa * storyOpacity(el), tag = el.tagName.toUpperCase(), cl = el.classList;
  ctx.globalAlpha = a;
  let h = 0;
  if (tag === 'SVG') {
    // the title's route arc, drawn as it grows
    const k = 1.5, arc = el.querySelector('#titleArc'), dot = el.querySelector('#titleDot');
    const prog = arc ? clamp(1 - parseFloat(arc.getAttribute('stroke-dashoffset') || '1'), 0, 1) : 1;
    const dA = dot ? parseFloat(dot.getAttribute('opacity') || '0') : 1;
    const p0 = [x + 8 * k, y + 36 * k], c1 = [x + 180 * k, y - 16 * k], p1 = [x + 352 * k, y + 36 * k];
    const bz = (s, j) => (1 - s) * (1 - s) * p0[j] + 2 * (1 - s) * s * c1[j] + s * s * p1[j];
    const ac = typeof XR_ARC_COL === 'string' ? VC[XR_ARC_COL] || XR_ARC_COL : VC.amber;
    ctx.strokeStyle = ac; ctx.lineWidth = 3.3; ctx.lineCap = 'round';
    if (prog > 0.002) {
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
      for (let n = 1; n <= 48; n++) { const s = prog * n / 48; ctx.lineTo(bz(s, 0), bz(s, 1)); }
      ctx.stroke();
    }
    ctx.fillStyle = ac;
    ctx.beginPath(); ctx.arc(p0[0], p0[1], 4.5 * k, 0, 7); ctx.fill();
    ctx.globalAlpha = a * Math.round(dA * 4) / 4;
    ctx.beginPath(); ctx.arc(p1[0], p1[1], 4.5 * k, 0, 7); ctx.fill();
    h = 44 * k + 8;
  } else if (tag === 'H1' || tag === 'H2') {
    const s = STY[tag];
    h = textBlock(ctx, el.textContent, x, y, W, s.px, s.lh, VC.ink, s.w) + s.mb;
  } else if (tag === 'P') {
    const btn = el.querySelector('button');
    if (btn) {
      if (a > 0.3) vButton(ctx, P, 'goExplore', x, y, 380, 68, btn.textContent, () => APP.enterExplore(), { primary: true, px: 27 });
      h = 68 + 22;
    } else {
      const s = cl.contains('lede') ? STY.lede : cl.contains('note') ? STY.note : cl.contains('caption') ? STY.caption
        : cl.contains('credits') ? STY.credits : cl.contains('step') ? STY.step : STY.p;
      const col = ['amber', 'magenta', 'violet', 'teal', 'green', 'red', 'cyan'].find(c => cl.contains(c));
      h = textBlock(ctx, el.dataset.xr || el.textContent, x, y, W, s.px, s.lh, col ? VC[col] : VC[s.c], s.w) + s.mb;
    }
  } else if (cl.contains('big')) {
    const col = ['magenta', 'violet', 'teal', 'cyan', 'green', 'amber', 'red'].find(c => cl.contains(c));
    const small = el.querySelector('small'), all = el.textContent;
    const main = (small ? all.slice(0, all.length - small.textContent.length) : all).trim();
    ctx.font = vfont(96, 700); ctx.fillStyle = col ? VC[col] : VC.ink;
    ctx.fillText(main, x, y + 2);
    if (small) { const w = ctx.measureText(main).width; ctx.font = vfont(32); ctx.fillStyle = VC.muted; ctx.fillText(small.textContent, x + w + 16, y + 52); }
    h = 112;
  } else if (cl.contains('bars')) {
    const bars = [...el.children], n = bars.length, gap = 8, bw = (W - gap * (n - 1)) / n, top = y + 28, bh = 150;
    bars.forEach((b, k) => {
      const v = b.querySelector('.v'), f = b.querySelector('.fill'), kk = b.querySelector('.k');
      const hp = parseFloat(f.style.height) || 0, m = /scaleY\(([\d.]+)\)/.exec(f.style.transform || '');
      const s = m ? Math.round(parseFloat(m[1]) * 6) / 6 : 1, full = bh * hp / 100, bx = x + k * (bw + gap);
      ctx.fillStyle = cssColor(f.style.background || f.style.backgroundColor);
      if (s > 0) ctx.fillRect(bx, top + bh - full * s, bw, full * s);
      ctx.font = vfont(21); ctx.textAlign = 'center';
      ctx.fillStyle = VC.ink;
      if (v && v.textContent) ctx.fillText(v.textContent, bx + bw / 2, top + bh - full - 24);
      ctx.fillStyle = b.classList.contains('hl') ? VC.ink : VC.muted;
      if (kk) ctx.fillText(kk.textContent, bx + bw / 2, top + bh + 8);
      ctx.textAlign = 'left';
    });
    h = 28 + bh + 44;
  } else if (tag === 'UL' && cl.contains('legend')) {
    let yy = y;
    for (const li of el.children) {
      ctx.globalAlpha = a * storyOpacity(li);
      const sw = li.querySelector('.sw');
      swatch(ctx, x, yy + 10, 24, sw ? cssColor(sw.style.background) : VC.ink);
      ctx.font = vfont(30); ctx.fillStyle = VC.ink;
      ctx.fillText(li.textContent.trim(), x + 40, yy + 5);
      yy += 46;
    }
    h = yy - y + 12;
  } else if (cl.contains('facts')) {
    // a row of big numbers, each fading in on its own
    const cells = [...el.children], cw = W / cells.length;
    cells.forEach((c, k) => {
      ctx.globalAlpha = a * storyOpacity(c);
      const b = c.querySelector('b'), sm = c.querySelector('small');
      ctx.font = vfont(50, 700); ctx.fillStyle = b && b.dataset.col ? b.dataset.col : b && b.style.color && !/\(/.test(b.style.color) ? b.style.color : VC.amber; ctx.fillText(fitText(ctx, b ? b.textContent : '', cw - 16), x + k * cw, y);
      if (sm) textBlock(ctx, sm.textContent, x + k * cw, y + 68, cw - 16, 25, 32, VC.muted, 400, 2);
    });
    h = 68 + 64 + 18;
  } else if (tag === 'UL' && cl.contains('steps')) {
    // points with a bold name over a line of text, each fading in on its own
    let yy = y;
    for (const li of el.children) {
      ctx.globalAlpha = a * storyOpacity(li);
      const b = li.querySelector('b'), bold = b ? b.textContent : '', rest = li.textContent.slice(bold.length).trim();
      const col = li.dataset.col || cssColor(li.style.borderLeftColor || XR_STEP_COL);   // a point in its own colour (the HTML's is mixed for a light panel)
      const hh = 36 + textBlock(ctx, rest, x + 22, yy + 40, W - 22, 28, 38, VC.ink, 400, XR_STEP_LINES);
      ctx.fillStyle = col; ctx.fillRect(x, yy + 4, 5, hh);
      ctx.font = vfont(30, 700); ctx.fillStyle = col; ctx.fillText(bold, x + 22, yy);
      yy += hh + 16;
    }
    h = yy - y + 8;
  } else if (tag === 'UL' && cl.contains('concepts')) {
    let cx = x, cy = y;
    ctx.font = vfont(27);
    for (const li of el.children) {
      const t = li.textContent, w = ctx.measureText(t).width + 28;
      if (cx + w > x + W) { cx = x; cy += 54; }
      rr(ctx, cx, cy, w, 46, 6); ctx.fillStyle = VC.chip; ctx.fill();
      ctx.fillStyle = VC.ink; ctx.fillText(t, cx + 14, cy + 9);
      cx += w + 9;
    }
    h = cy - y + 46 + 26;
  } else if (tag === 'DIV' && el.style.display === 'grid') {
    // a grid of overlapping parts (one fades out as the next fades in)
    let mh = 0;
    for (const c of el.children) mh = Math.max(mh, drawStoryEl(ctx, P, c, x, y, W, a) - y);
    h = mh;
  } else if (tag === 'DIV') {
    // one part of such a grid: its paragraphs one under another
    let yy = y;
    for (const c of el.children) yy = drawStoryEl(ctx, P, c, x, yy, W, a);
    h = yy - y;
  } else if (el.textContent.trim()) {
    h = textBlock(ctx, el.textContent, x, y, W, 26, 38, VC.ink) + 14;
  }
  ctx.globalAlpha = 1;
  return y + h;
}


// explore: tabs and panes mirroring the HTML ones (a tab picked with the story's pickTab; its pane drawn by the
// story's drawTabPane)
function drawExplorePane(ctx, P, x, y, W) {
  const tw = W / TABS.length;
  TABS.forEach(([k, n], j) => {
    const on = X.tab === k, tx = x + j * tw, hov = P.hover === 'tab:' + k;
    if (hov && !on) { rr(ctx, tx + 4, y, tw - 8, 62, 8); ctx.fillStyle = VC.chip; ctx.fill(); }
    ctx.font = vfont(24, on ? 700 : 400); ctx.fillStyle = on ? VC.ink : VC.muted;
    ctx.textAlign = 'center'; ctx.fillText(n, tx + tw / 2, y + 18); ctx.textAlign = 'left';
    if (on) { ctx.fillStyle = VC.cyan; ctx.fillRect(tx + 10, y + 58, tw - 20, 4); }
    P.regions.push({ id: 'tab:' + k, x: tx, y, w: tw, h: 64, fn: () => pickTab(k) });
  });
  ctx.fillStyle = VC.line; ctx.fillRect(x, y + 62, W, 2);
  y += 88;
  drawTabPane(ctx, P, x, y, W, P.h - 34);
}
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js; the keyboard
// in the place of the Protein and Paths panes while it is open
function drawTabPane(ctx, P, x, y, W, bottom) {
  y += 4;
  if (XR.kbd.open && (X.tab === 'protein' || X.tab === 'path')) return drawKeyboard(ctx, P, x, y, W);
  if (X.tab === 'protein') drawProteinPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'path') drawPathPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'places') drawPlacesPane(ctx, P, x, y, W);
  else if (X.tab === 'moves') drawMovesPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'prox') drawProxPane(ctx, P, x, y, W, bottom);
}
function searchField(ctx, P, x, y, W, text) {
  vButton(ctx, P, 'search', x, y, W, 66, '', () => { XR.kbd.open = true; XR.kbd.q = ''; }, { r: 10 });
  ctx.strokeStyle = VC.muted; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 32, y + 30, 11, 0, 7); ctx.moveTo(x + 40, y + 38); ctx.lineTo(x + 49, y + 47); ctx.stroke();
  ctx.font = vfont(25); ctx.fillStyle = VC.faint; ctx.fillText(text, x + 66, y + 20);
}
// buttons that wrap like the HTML chips, labelled by label(item), a swatch by colorOf(item); { h: rows' height, shown }
function chipFlow(ctx, P, items, x, y, W, maxY, label, fn, idp, colorOf) {
  let cx = x, cy = y, shown = 0;
  ctx.font = vfont(23);
  for (const it of items) {
    const t = label(it), col = colorOf ? colorOf(it) : null, sw = col ? 22 : 0, w = ctx.measureText(t).width + 26 + sw;
    if (cx + w > x + W) { cx = x; cy += 50; }
    if (cy + 42 > maxY) break;
    vButton(ctx, P, idp + it, cx, cy, w, 42, '', () => fn(it), { r: 6 });
    if (col) swatch(ctx, cx + 12, cy + 14, 14, col);
    ctx.font = vfont(23); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle';
    ctx.fillText(t, cx + 13 + sw, cy + 22); ctx.textBaseline = 'top';
    cx += w + 8; shown++;
  }
  return { h: cy - y + 42, shown };
}
function drawProteinPane(ctx, P, x, y, W, bottom) {
  searchField(ctx, P, x, y, W, 'Search a protein');
  y += 92;
  const i = X.sel, { sym, name, role, pCopies, pDeg } = NET;
  if (i < 0) {
    y += textBlock(ctx, 'Point at any protein in the cell and pull the trigger (or pinch) to see where it works and whom it meets there. Drag the cell to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).', x, y, W, 28, 41, VC.muted) + 22;
    chipFlow(ctx, P, QUICK, x, y, W, bottom, c => `${c} ${NET.name[A(c)]}`, c => selectProtein(A(c)), 'quick:');
    return;
  }
  const info = proteinInfo(i);
  y += textBlock(ctx, `${sym[i]} ${name[i]}`, x, y, W, 38, 46, VC.ink, 700, 2) + 4;
  y += textBlock(ctx, role[i], x, y, W, 25, 34, VC.muted, 400, 1) + 18;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Found in', x, y + 3);
  pCopies[i].forEach((c, k) => {
    const yy = y + k * 40;
    swatch(ctx, x + 190, yy + 6, 22, placeCss(NET.cPlace[c]));
    ctx.font = vfont(27); ctx.fillStyle = isThere(c) ? VC.ink : VC.faint;
    ctx.fillText(placeName(NET.cPlace[c]) + (isThere(c) ? '' : ' (not now)'), x + 224, yy);
  });
  y += pCopies[i].length * 40 + 10;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Partners', x, y + 3);
  ctx.font = vfont(27); ctx.fillStyle = VC.ink; ctx.fillText(String(pDeg[i]), x + 190, y);
  y += 44;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Reach', x, y + 3);
  const r = info.reach;
  y += textBlock(ctx, r.n ? `${r.avg.toFixed(2)} steps on average to ${fmt(r.n)} proteins, farthest ${sym[r.far]}` : 'No connections right now', x + 190, y, W - 190, 25, 34, VC.ink, 400, 2) + 16;
  vButton(ctx, P, 'apath', x, y, 330, 60, 'Find a path from here', () => {
    xrClearPath();
    XR.pf = i; XR.pt = -1; XR.pick = 'to';
    $('#pf').value = sym[i]; $('#pt').value = '';
    showTab('path');
  });
  vButton(ctx, P, 'aprox', x + 342, y, 330, 60, 'Tag its neighbours', () => { setBait(X.selCopy >= 0 ? X.selCopy : pCopies[i][0]); showTab('prox'); });
  y += 80;
  for (const [pl, l] of info.groups) {
    if (y + 90 > bottom) break;
    swatch(ctx, x, y + 4, 18, placeCss(pl));
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(`${l.length} in the ${placeShort(pl)}`, x + 28, y);
    y += 34;
    const rr2 = chipFlow(ctx, P, l.map((o, k) => k), x, y, W, bottom, k => sym[l[k].p], k => selectProtein(l[k].p), 'nb:' + pl + ':',
      k => (l[k].across >= 0 ? placeCss(l[k].across) : null));
    y += rr2.h + 14;
  }
}
function drawPathPane(ctx, P, x, y, W, bottom) {
  const { sym } = NET;
  y += textBlock(ctx, 'Shortest paths', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Fewest steps between two proteins. A step is a binding, or a move from one place to another.', x, y, W, 24, 34, VC.muted) + 18;
  const bw = (W - 16) / 2;
  [['from', 'From', XR.pf], ['to', 'To', XR.pt]].forEach(([k, lab, i], j) => {
    const bx = x + j * (bw + 16), on = XR.pick === k;
    vButton(ctx, P, 'end:' + k, bx, y, bw, 98, '', () => { XR.pick = k; }, { on });
    ctx.font = vfont(21); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on ? lab + ' (pick in the cell)' : lab, bx + 16, y + 14);
    ctx.font = vfont(28, 700); ctx.fillStyle = i >= 0 ? VC.ink : VC.faint;
    ctx.fillText(fitText(ctx, i >= 0 ? `${sym[i]}  ${NET.name[i]}` : '—', bw - 32), bx + 16, y + 50);
  });
  y += 116;
  const btns = [['psearch', 'Search', () => { XR.kbd.open = true; XR.kbd.q = ''; }, 130],
    ...PATH_PRESETS.map(([s, t, n], k) => ['pre' + k, n, () => xrPathPreset(A(s), A(t)), Math.max(150, 16 * n.length + 30)]),
    ['prand', 'Random', () => xrPathPreset(Math.floor(Math.random() * NET.P), Math.floor(Math.random() * NET.P)), 140]];
  let bx = x, by = y;
  for (const [id, lab, fn, w] of btns) {
    if (bx + w > x + W) { bx = x; by += 68; }
    vButton(ctx, P, id, bx, by, w, 58, lab, fn, { px: 23 }); bx += w + 10;
  }
  y = by + 84;
  if (X.pathErr) { textBlock(ctx, X.pathErr, x, y, W, 26, 38, VC.muted); return; }
  if (!X.path) { textBlock(ctx, 'Point at two proteins in the cell, or try one of the examples.', x, y, W, 26, 38, VC.muted); return; }
  const p = X.path, L = p.length - 1, steps = pathSteps(p), moves = steps.filter(s => s.move).length;
  ctx.font = vfont(64, 700); ctx.fillStyle = VC.teal;
  ctx.fillText(`${L} ${L === 1 ? 'step' : 'steps'}`, x, y);
  y += 82;
  y += textBlock(ctx, `${moves ? `${moves} of them ${moves === 1 ? 'a move' : 'moves'} between places. ` : ''}${X.count > 1 ? `One of ${fmt(X.count)} equally short paths.` : 'The only path this short.'}`, x, y, W, 23, 33, VC.muted) + 14;
  const strip = s => s.replace(/<[^>]+>/g, '');
  for (let k = 0; k < L; k++) {
    if (y + 50 > bottom - (k < L - 1 ? 40 : 0)) {
      ctx.font = vfont(21); ctx.fillStyle = VC.muted;
      ctx.fillText(`and ${L - k} more ${L - k === 1 ? 'step' : 'steps'}`, x + 44, y + 10);
      break;
    }
    const st = steps[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    ctx.font = vfont(24, 700); ctx.fillStyle = st.move ? VC.amber : VC.teal; ctx.fillText(String(k + 1), x, y + 12);
    ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, strip(st.text), 380), x + 44, y + 12);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted;
    ctx.fillText(fitText(ctx, st.sub, W - 450), x + 440, y + 15);
    y += 52;
  }
}
function drawPlacesPane(ctx, P, x, y, W) {
  const s = placeCounts();
  y += textBlock(ctx, 'Places', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'The compartments of the model cell. Select one to isolate it.', x, y, W, 24, 34, VC.muted) + 12;
  PLACES.forEach((pl, k) => {
    const id = 'pl:' + k, on = X.iso === k, hov = P.hover === id;
    if (on || hov) { rr(ctx, x - 8, y, W + 16, 62, 8); ctx.fillStyle = on ? VC.on : VC.chip; ctx.fill(); }
    swatch(ctx, x + 2, y + 10, 22, placeCss(k));
    ctx.font = vfont(25); ctx.fillStyle = VC.ink; ctx.fillText(pl[1], x + 38, y + 6);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.textAlign = 'right';
    ctx.fillText(`${fmt(s[k].n)} proteins`, x + W, y + 9); ctx.textAlign = 'left';
    ctx.fillStyle = VC.faint;
    ctx.fillText(`${s[k].inside} interactions inside, ${s[k].across} across its boundary`, x + 38, y + 35);
    P.regions.push({ id, x, y, w: W, h: 62, fn: () => { const li = document.querySelector(`#pane-places [data-k="${k}"]`); if (li) li.click(); } });
    y += 64;
  });
}
function drawMovesPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Moves', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Proteins change place after a signal, and in disease. Start a move and watch the network rewire.', x, y, W, 24, 34, VC.muted) + 14;
  const open = MOVES.findIndex((m, k) => X.scen[k]);
  MOVES.forEach((m, k) => {
    const on = !!X.scen[k];
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    y += 12;
    ctx.font = vfont(27, 700); ctx.fillStyle = VC.ink; ctx.fillText(m.name, x, y);
    if (m.disease) { const w = ctx.measureText(m.name).width; ctx.font = vfont(18, 700); ctx.fillStyle = VC.red; ctx.fillText('DISEASE', x + w + 14, y + 7); }
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(m.title, x, y + 36);
    vButton(ctx, P, 'mv:' + k, x + W - 150, y + 2, 150, 56, on ? 'Undo' : m.disease ? 'Show' : 'Start', () => {
      setMove(k, !X.scen[k]);
      if (X.scen[k]) { const cs = [...m.travelers.flat(), ...m.fails.flat(), ...m.cueCopies]; const cen = cs.reduce((a, c) => v3.add(a, cpos(c)), [0, 0, 0]), [la, lo] = latLonOf(cen); flyTo(la, lo, 2.3); }
    }, { on, px: 23 });
    y += 72;
    if (on && k === open) {
      y += textBlock(ctx, m.text, x, y, W, 22, 31, VC.muted, 400, 5) + 6;
      for (const d of moveDelta(m)) {
        const t = `${NET.sym[d.p]}${d.lost.length ? ' loses ' + d.lost.map(q => NET.sym[q]).join(', ') : ''}${d.gained.length ? (d.lost.length ? ', gains ' : ' gains ') + d.gained.map(q => NET.sym[q]).join(', ') : ''}`;
        y += textBlock(ctx, t, x, y, W, 22, 31, VC.ink, 400, 2) + 4;
      }
      y += 8;
    }
  });
  if (y + 60 < bottom) vButton(ctx, P, 'mvreset', x, y + 6, 330, 56, 'Back to a resting cell', () => MOVES.forEach((_, k) => setMove(k, false)), { px: 23 });
}
function drawProxPane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Proximity labelling', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'An enzyme fused to a bait protein tags every protein nearby. Pick a bait in the cell or below.', x, y, W, 24, 34, VC.muted) + 14;
  const r = chipFlow(ctx, P, PROX_PRESETS, x, y, W, bottom, s => `${s} ${placeShort(NET.cPlace[CP(s)])}`, s => setBait(CP(s)), 'px:');
  y += r.h + 22;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('Labelling radius', x, y);
  y += 36;
  const sw = W - 2 * 92, sx = x + 92, frac = (X.proxR - 0.03) / 0.13;
  const setR = v => { X.proxR = clamp(Math.round(v * 200) / 200, 0.03, 0.16); $('#pxr').value = X.proxR; renderProx(); };
  vButton(ctx, P, 'pr-', x, y, 76, 56, '−', () => setR(X.proxR - 0.01), { px: 28 });
  vButton(ctx, P, 'pr+', sx + sw + 16, y, 76, 56, '+', () => setR(X.proxR + 0.01), { px: 28 });
  rr(ctx, sx, y + 25, sw, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, sx, y + 25, sw * frac, 6, 3); ctx.fillStyle = VC.green; ctx.fill();
  ctx.beginPath(); ctx.arc(sx + sw * frac, y + 28, P.hover === 'pxslider' ? 17 : 14, 0, 7); ctx.fillStyle = VC.green; ctx.fill();
  P.regions.push({ id: 'pxslider', x: sx - 16, y, w: sw + 32, h: 56, drag: px => setR(0.03 + 0.13 * (px - sx) / sw) });
  y += 84;
  if (X.bait < 0) { textBlock(ctx, 'No bait yet.', x, y, W, 26, 38, VC.muted); return; }
  const t = proxTagged(), part = t.filter(o => o.partner).length, b = X.bait;
  ctx.font = vfont(68, 700); ctx.fillStyle = VC.green; ctx.fillText(String(t.length), x, y);
  y += 80;
  const how = !t.length ? 'Make the radius larger.' : part === t.length ? (part === 1 ? 'It binds the bait directly (teal).' : 'All of them bind it directly (teal).') : part ? `${part} of them bind it directly (teal); the others are neighbours.` : 'None of them binds it directly: they are neighbours.';
  y += textBlock(ctx, `proteins tagged around ${NET.sym[NET.cProt[b]]} in the ${placeShort(NET.cPlace[b])}. ${how}`, x, y, W, 23, 33, VC.muted) + 12;
  chipFlow(ctx, P, t.map(o => o.c), x, y, W, bottom, c => NET.sym[NET.cProt[c]], c => selectProtein(NET.cProt[c], false, c), 'pt:',
    c => (NET.partners[NET.cProt[b]].has(NET.cProt[c]) ? VC.teal : placeCss(NET.cPlace[c])));
}
// on-panel keyboard for searching proteins
// on-panel keyboard for searching genes
const KROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, forPath = X.tab === 'path';
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(forPath ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} protein` : 'Search a protein by gene symbol or name', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  const shown = kb.q || 'Type with the keys below';
  ctx.fillText(shown, x + 20, y + 18);
  if (kb.q) { const w = ctx.measureText(kb.q).width; ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = /\s(to|-|>)\s/i.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, 'Press Find path for the shortest path between these two proteins.', x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, `No protein matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q) textBlock(ctx, 'Tip: type two symbols with TO between them, like EGF TO SRF, to find a path.', x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const id = 'sug:' + i, yy = y + k * 60;
    vButton(ctx, P, id, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(NET.sym[i], x + 16, yy + 14);
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, `${NET.name[i]}, ${NET.role[i]}`, W - 360), x + 136, yy + 15);
    ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(fitText(ctx, wherePlaces(i), 200), x + W - 16, yy + 15); ctx.textAlign = 'left';
  });
  const kw = 84, kh = 70, g = 9, ky0 = P.h - 34 - 4 * kh - 3 * g;
  KROWS.forEach((row, r) => {
    const rw = row.length * kw + (row.length - 1) * g, rx = x + (W - rw) / 2 - (r === 2 ? 50 : 0);
    [...row].forEach((ch, k) => vButton(ctx, P, 'key:' + ch, rx + k * (kw + g), ky0 + r * (kh + g), kw, kh, ch,
      () => { kb.q = (kb.q + ch).slice(0, 24); }, { px: 28 }));
    if (r === 2) vButton(ctx, P, 'key:back', rx + rw + g, ky0 + r * (kh + g), 2 * kw, kh, '⌫ Delete', () => { kb.q = kb.q.slice(0, -1); }, { px: 24 });
  });
  const by = ky0 + 3 * (kh + g);
  vButton(ctx, P, 'key:space', x + 40, by, 380, kh, 'Space', () => { if (kb.q && !kb.q.endsWith(' ')) kb.q += ' '; }, { px: 24 });
  vButton(ctx, P, 'key:clear', x + 432, by, 170, kh, 'Clear', () => { kb.q = ''; }, { px: 24 });
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? 'Find path' : sug.length ? 'Choose ' + NET.sym[sug[0]] : 'Close', () => {
    if (route) {
      kb.open = false; runQuery(kb.q.trim()); kb.q = '';
      if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; XR.pick = 'to'; }
    } else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}


// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t)
    : 'x' + X.color + X.cell + X.routes.toFixed(2);
}
function drawFoot(ctx, P) {
  if (APP.mode === 'story') {
    const playing = APP.playing, bx = 28, by = 40;
    vButton(ctx, P, 'play', bx, by, 96, 96, '', () => APP.togglePlay(), { r: 48 });
    ctx.fillStyle = VC.ink;
    if (playing) { ctx.fillRect(bx + 34, by + 30, 10, 36); ctx.fillRect(bx + 52, by + 30, 10, 36); }
    else { ctx.beginPath(); ctx.moveTo(bx + 38, by + 26); ctx.lineTo(bx + 38, by + 70); ctx.lineTo(bx + 72, by + 48); ctx.closePath(); ctx.fill(); }
    const t = APP.t, ci = Math.max(0, CH.findIndex(c => t >= c.na && t < c.nb));
    const tri = (cx, cy, dir) => { ctx.beginPath(); ctx.moveTo(cx - 9 * dir, cy - 13); ctx.lineTo(cx - 9 * dir, cy + 13); ctx.lineTo(cx + 9 * dir, cy); ctx.closePath(); ctx.fill(); };
    vButton(ctx, P, 'prev', 140, 52, 78, 72, '', () => APP.seek(t > CH[ci].na + 2 || ci === 0 ? CH[ci].na : CH[ci - 1].na));
    ctx.fillStyle = VC.ink; tri(171, 88, -1); ctx.fillRect(184, 75, 5, 26);
    vButton(ctx, P, 'next', 228, 52, 78, 72, '', () => APP.seek(ci < CH.length - 1 ? CH[ci + 1].na : T_END - 0.01));
    ctx.fillStyle = VC.ink; tri(262, 88, 1); ctx.fillRect(271, 75, 5, 26);
    const x0 = 344, x1 = P.w - 40, ty = 100;
    const m = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.textAlign = 'right'; ctx.fillText(m(t) + ' / ' + m(T_END), x1, 44); ctx.textAlign = 'left';
    // this story's Slideshow switch, left of the clock (placed for the longest clock, so it never shifts)
    const sx = x1 - ctx.measureText(m(T_END) + ' / ' + m(T_END)).width - 220;
    if (HOST.slides) vButton(ctx, P, 'slides', sx, 26, 198, 42, 'Slideshow: ' + (slidesOn() ? 'on' : 'off'), slideToggle, { on: slidesOn(), px: 20 });
    // slideshow: waiting at the end of a chapter, Next in the place of the chapter's name (the panel above has it)
    if (SLIDE.at >= 0) vButton(ctx, P, 'slideNext', x0, 16, 180, 48, 'Next', slideNext, { primary: true, px: 28 });
    else { ctx.font = vfont(27, 700); ctx.fillStyle = VC.ink; ctx.fillText(fitText(ctx, CH[ci].name, (HOST.slides ? sx : x1 - 160) - 16 - x0), x0, 40); }
    rr(ctx, x0, ty, x1 - x0, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.28)'; ctx.fill();
    rr(ctx, x0, ty, (x1 - x0) * t / T_END, 6, 3); ctx.fillStyle = VC.cyan; ctx.fill();
    ctx.fillStyle = 'rgba(160,178,202,0.6)';
    for (const c of CH.slice(1)) ctx.fillRect(x0 + (x1 - x0) * c.na / T_END - 1, ty - 8, 2, 22);
    arrFoot(ctx, x0, x1, ty);   // (an arrangement's skipped chapters, greyed)
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * t / T_END, ty + 3, P.hover === 'track' ? 16 : 13, 0, 7); ctx.fillStyle = VC.cyan; ctx.fill();
    P.regions.push({ id: 'track', x: x0 - 10, y: 66, w: x1 - x0 + 20, h: 80, drag: px => APP.seek(clamp((px - x0) / (x1 - x0), 0, 1) * T_END) });
    return;
  }
  drawFootX(ctx, P);   // (explore mode: the story's own footer)
}
// explore mode's footer: colour, organelles, the links' brightness and zoom (the bar below the page's panel)
function drawFootX(ctx, P) {
  const seg = (y, label, name, opts) => {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(label, 28, y + 18);
    let x = 122;
    for (const [v, n, w] of opts) { vButton(ctx, P, name + ':' + v, x, y, w, 56, n, () => setView(name, v), { on: X[name] === v, px: 22 }); x += w + 8; }
    return x;
  };
  seg(22, 'Color', 'color', [['place', 'Place', 110], ['multi', 'Addresses', 150], ['deg', 'Partners', 124], ['plain', 'Plain', 100]]);
  let x = seg(96, 'Cell', 'cell', [['on', 'On', 80], ['faint', 'Faint', 100], ['off', 'Off', 80]]) + 22;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Lines', x, 114); x += 64;
  const setRoutes = v => { X.routes = clamp(Math.round(v * 20) / 20, 0, 1.6); $('#rta').value = X.routes; };
  vButton(ctx, P, 'rt-', x, 96, 56, 56, '−', () => setRoutes(X.routes - 0.15), { px: 28 });
  vButton(ctx, P, 'rt+', x + 62, 96, 56, 56, '+', () => setRoutes(X.routes + 0.15), { px: 28 }); x += 140;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Zoom', x, 114); x += 66;
  vButton(ctx, P, 'z-', x, 96, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', x + 62, 96, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
}
// ------------------------------------------------------------- narration --
// Optional voice-over: put an MP3 where the story's narrationFile() says (packages/<key>/audio/narration.mp3).
// Second 0 of the recording plays at second 0 of the story; the story clock
// follows the audio, so seeking, pausing and chapter jumps stay in sync.
// Without the file the story runs silently. The sound engine is the shell's
// (HOST.audio): one engine for the whole app, unlocked by the first tap or click
// and kept running across stories and headset sessions.
let AUD = null;
const AUD_HOOKS = {
  // a recording longer than the story stretches the timeline
  ready(d) {
    ARR.d = d; d = arrTl(d);   // (on the timeline: an arrangement's chapters may be longer or shorter)
    if (d + 1 <= T_END) return;
    T_END = d + 1;
    document.querySelectorAll('#track .tick, #track .name').forEach(el => {
      const c = C[el.dataset.k]; if (c) el.style.left = (100 * c.na / T_END).toFixed(2) + '%';
    });
    $('#track').setAttribute('aria-valuemax', Math.round(T_END)); lastTick = -1; arrTrack();
  },
  error() { xrMsg('The narration file could not be played. Export it as a standard MP3 and upload it again.'); },
};
// ------------------------------------------------------------- narration --
// The story's recording, audio/narration.mp3 (a synthetic voice: Kokoro, tools/voice/; NARRATION_SYNC in e3_story.js
// matches it), played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
const narrationFile = () => pkgUrl('audio/narration.mp3');
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
// (the shared audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it
// do nothing, as in the design room)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
// the narration plays while the story plays (at a slideshow stop, a voice may finish its chapter: slideSound)
// (an arrangement whose chapters are longer or shorter plays each line from its cue: arrSync)
function audioSync() { if (AUD) { const [w, t] = slideSound(); if (ARR.R) arrSync(w, t); else AUD.sync(w, t); } }
// while it plays, the narration is the clock: the story follows it
function audioFollow() { if (AUD && !SLIDE.tail) APP.t = ARR.R ? arrFollow(APP.t) : AUD.follow(APP.t); }
function audioLabel() { return AUD ? AUD.label() : ''; }
function audioToggle() { HOST.audio.toggle(); }

// ------------------------------------------------------------- slideshow --
// Slideshow (HOST.slides: on for this story, or for all): the story waits at the end of each chapter, all its text
// shown, until Next (or Play) goes on. The stop is a pause and a seek, Next a play, so in a shared room they reach
// the station's clock like a pause and a play by hand, at the same t on every device.
const SLIDE = { at: -1, go: -1, last: 0, lt: 0, lp: false, tail: null, from: 0 };
const slidesOn = () => !!(HOST.slides && HOST.slides.on(XR_HERE));
// where chapter i waits: just before its text starts to fade out (0.65 s before its end in story time), on the
// recording's clock; the same on every device
const slideStop = i => narrT(CH[i].b - 0.7);
// a chapter's last words can run on past that point (the airports' by up to 2.4 s): a story with a recording says
// where each chapter's voice ends in it (NARRATION_ENDS, seconds by chapter key), and the voice finishes there while
// the story waits (slideSound); a story without one pauses the narration with the clock
const slideVoice = i => (typeof NARRATION_ENDS === 'object' && +NARRATION_ENDS[CH[i].key]) || 0;
// every frame, once the clock has moved on from t0: crossing a stop while playing stops there, and a story paused just
// now, while playing up to 0.25 s before a stop (a room's pause lands that close), waits at it too (SLIDE.at, which
// shows Next); a clock put near a stop while paused (a scrub) stays where it was put, unless right on it. In a shared
// room the station's clock also moves a playing story on between frames (catching up): a step since the last frame
// no longer than the time that passed (and the room's 0.25 s drift) counts as playing on too; a jump does not
function slideStep(t0) {
  const was = SLIDE.at, now = performance.now(), st = HOST.collab && HOST.collab.live && HOST.collab.live();
  const from = st && st.story === XR_HERE && SLIDE.lp && APP.t >= SLIDE.last && APP.t - SLIDE.last < (now - SLIDE.lt) / 1000 + 0.35 ? SLIDE.last : t0;
  SLIDE.from = from;   // (the sound effects' cues cross by the same rule: sfxStep)
  SLIDE.at = -1;
  if (slidesOn() && APP.mode === 'story') {
    for (let i = 0; i < CH.length; i++) {
      if (ARR.sk && ARR.sk.has(i)) continue;   // (a chapter an arrangement skips has no stop)
      const s = slideStop(i);
      if (APP.playing && i !== SLIDE.go && from < s && APP.t >= s) { slideTail(i, APP.t); APP.playing = false; APP.seek(s); }
      else if (!APP.playing && SLIDE.lp && APP.t >= s - 0.25 && APP.t < s) slideTail(i, APP.t);
      else if (APP.playing || Math.abs(APP.t - s) > 0.002) continue;
      APP.t = s; SLIDE.at = i; break;
    }
    // gone on from a stop: it stays passed while the clock is near it (the narration may pull the clock back a hair)
    if (was >= 0 && APP.playing) SLIDE.go = was;
    else if (SLIDE.go >= 0 && Math.abs(APP.t - slideStop(SLIDE.go)) > 1) SLIDE.go = -1;
  } else SLIDE.go = -1;
  // a voice finishing its chapter: done once the story is back where the voice ended, or elsewhere
  const T = SLIDE.tail;
  if (T && (APP.mode !== 'story' || HOST.picking || APP.t < T.s - 0.01 || APP.t >= T.v)) SLIDE.tail = null;
  SLIDE.last = APP.t; SLIDE.lt = now; SLIDE.lp = APP.mode === 'story' && APP.playing;
}
// at the stop of chapter i the voice plays on from where the sound is (the story's clock, t, can lag it) to where the
// chapter's words end; a sound already past them stops there, and keeps quiet until the story is back there
function slideTail(i, t) {
  const p = AUD && AUD.pos ? arrTl(AUD.pos()) : null, e = slideVoice(i);
  // (only a sound that is with the story: right after a jump it still says where it was before)
  const near = p !== null && Math.abs(p - t) < 1.5;
  if (near) t = p;
  SLIDE.tail = e > t || near ? { s: slideStop(i), v: Math.max(e, t), t, at: performance.now() } : null;
}
// what the narration plays (audioSync): the story's clock while it plays; while a voice finishes its chapter, its own
// clock up to the chapter's voice end, then nothing until the story, gone on from the stop, is back there. So nothing
// is cut or said twice, and the story does not follow the voice meanwhile (audioFollow)
function slideSound() {
  const T = SLIDE.tail, v = T ? T.t + (performance.now() - T.at) / 1000 : 0;
  return T ? [APP.mode === 'story' && v < T.v, Math.min(v, T.v)] : [APP.mode === 'story' && APP.playing, APP.t];
}
function slideNext() { if (SLIDE.at >= 0) APP.togglePlay(); }
function slideToggle() { if (HOST.slides) HOST.slides.set(XR_HERE, !slidesOn()); }
const slideSig = () => (HOST.slides ? HOST.slides.sig() : '') + SLIDE.at;
// the page: Next while the story waits (index.html's row at the foot of the panel, brought into sight as far as the
// chapter's top allows; on a phone, beside Play in the bar instead) and the switch
function slideDOM() {
  const row = $('#slides');
  if (!row || !HOST.slides) return;
  const on = slidesOn(), s = SLIDE.at + '' + on, nb = $('#btnNext'), bar = $('#btnNextBar');
  if (row.dataset.s === s) return;
  row.dataset.s = s; row.hidden = false;
  nb.hidden = SLIDE.at < 0;
  if (bar) bar.hidden = SLIDE.at < 0;
  const b = $('#btnSlides');
  b.textContent = 'Slideshow: ' + (on ? 'on' : 'off'); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (SLIDE.at < 0 || !nb.offsetParent) return;
  const p = $('#panel'), r = p.getBoundingClientRect(), cs = getComputedStyle(p), sec = $('#story .ch.on');
  const over = Math.min(row.getBoundingClientRect().bottom - (r.bottom - parseFloat(cs.paddingBottom)), sec ? sec.getBoundingClientRect().top - r.top - parseFloat(cs.paddingTop) : 0);
  if (over > 0) p.scrollTo({ top: p.scrollTop + over, behavior: 'smooth' });
}

// ---------------------------------------------------------- sound effects --
// Sounds inside the story (the shell's HOST.sfx, sfx.js; phase 2). Cues are set beside the keys in buildStory, in story
// time (sfxCue), and play as the clock crosses them while the story plays, by the slideshow's crossing rule
// (SLIDE.from): the same cues at the same moment on every device at a station, none on a jump, a scrub, a slideshow
// stop's seek or a late joiner's start. A span (sfxHold) keeps a continuous sound while the clock is inside it and
// playing. Explore and headset actions call sfxAct (explore mode only) or sfxPlay where the story already handles them.
// A sound comes from a place (a set's anchor, sfxPos): in a headset through an HRTF panner, on a screen panned by where
// it shows. An older shell (no HOST.sfx, or a sound it does not know) plays nothing. Never in collab.state(): each
// device plays its own. SFXQ.log keeps what was asked for (also when nothing can play: before a tap), for the tests
const SFXQ = { cues: [], spans: [], hi: -1, t: 0, n: 0, log: [], quiet: 0 };   // quiet: a room's state being applied (silent)
const sfxCue = (t, name, set, at, o) => { SFXQ.cues.push({ t, n: Math.max(0.05, narrT(t)), name, set, at, o: o || {} }); };
const sfxHold = (t0, t1, name, set, at, o) => { SFXQ.spans.push({ id: XR_HERE + '.' + SFXQ.spans.length, t0, t1, n0: narrT(t0), n1: narrT(t1), name, set, at, o: o || {} }); };
const sfxN = () => SFXQ.n + (HOST.sfx && HOST.sfx.count ? HOST.sfx.count() : 0);
const _sfv = new THREE.Vector3();
// where a sound comes from: [x, y, z] in the scene's (the reference space's) coordinates and, on a screen, a pan
function sfxWhere(set, at) {
  if (set === 'world') { if (!at) return {}; if (Array.isArray(at)) _sfv.fromArray(at); else _sfv.copy(at); }   // a point already in the scene's coordinates (a ray's hit)
  else if (!sfxPos(set, at, _sfv)) return {};
  const o = { at: [_sfv.x, _sfv.y, _sfv.z] };
  if (!(XR.on && GL.renderer.xr.isPresenting)) { _sfv.project(GL.camera); o.pan = clamp(_sfv.x, -1, 1) * 0.6 * (_sfv.z > 1 ? -1 : 1); }
  return o;
}
function sfxPlay(name, set, at, o) {
  SFXQ.n++;
  if (name !== 'hover') { SFXQ.log.push([name, Math.round(APP.t * 100) / 100, APP.mode]); if (SFXQ.log.length > 64) SFXQ.log.shift(); }
  if (!HOST.sfx || !HOST.sfx.play) return null;
  try { return HOST.sfx.play(name, Object.assign(sfxWhere(set, at), o)); } catch (e) { return null; }
}
// nothing of the story sounds while it is hidden: behind a Stories screen (page or headset), or a headset away from its station
const sfxHidden = () => !!(HOST.picking || XR.stories || xrAway());
// an explore action's sound (a pick, a result, a knockout): only in explore mode (a room's state applied while the story
// plays is silent)
const sfxAct = (name, set, at, o) => (APP.mode === 'explore' && !SFXQ.quiet && !sfxHidden() ? sfxPlay(name, set, at, o) : null);
// every frame, right after slideStep (`was`: the story was playing as the frame began): the cues crossed since the
// slideshow's `from` (at most 1.5 s back: the narration's clock can leap ahead as it starts after a jump, and its cues
// then play a moment late, not a burst of old ones; never twice: the narration or a room's clock may pull the clock back
// a hair, SFXQ.hi, forgotten once the clock is put back further), the spans the clock is in, and the live parts
// (sfxLive, where a story has them)
function sfxStep(was, dt) {
  const t = APP.t, from = SLIDE.from, quiet = APP.mode !== 'story' || sfxHidden();
  if (from < SFXQ.t - 0.5 || t < SFXQ.hi - 0.5) SFXQ.hi = -1;   // back to earlier: Replay, Repeat, a jump back
  if (was && !quiet && t > from) {
    const hi = SFXQ.hi;
    for (const c of SFXQ.cues) if (c.n > from && c.n <= t && c.n > hi && t - c.n < 1.5) { SFXQ.hi = Math.max(SFXQ.hi, c.n); sfxPlay(c.name, c.set, c.at, c.o); }
  }
  if (APP.playing && !quiet && HOST.sfx && HOST.sfx.drone) {
    for (const s of SFXQ.spans) if (t >= s.n0 && t < s.n1) { try { HOST.sfx.drone(s.id, s.name, Object.assign(sfxWhere(s.set, s.at), s.o)); } catch (e) { /* an older shell */ } }
  }
  if (typeof sfxLive === 'function' && !sfxHidden()) sfxLive(dt);
  SFXQ.t = t;
}
// a sound's place (sound effects): a protein's copy (its index, or 'SYM' or 'SYM@place') or an organelle ({ org: k }: its
// anchor) in the cell, or [x, y, z] in the cell's frame; none: the cell's middle. The story's own, as before the rebuild
// (the shared sfxPos knows only a set's anchors, and this story's cues name a protein or an organelle, never a set). The
// cell's frame is the model's own world (CM.GL.world, inside the cell set's group), its anchors the model's (CM.GL)
function sfxPos(set, at, out) {
  const c = typeof at === 'string' ? CP(at) : at, M = CM.GL;
  if (Number.isInteger(c) && c >= 0 && c < NET.NC) out.set(POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]);
  else if (at && at.org !== undefined && M.orgAnchor && M.orgAnchor[at.org]) out.fromArray(M.orgAnchor[at.org]);
  else if (Array.isArray(at)) out.fromArray(at);
  else out.set(0, 0, 0);
  out.applyMatrix4((M.world || GL.world).matrixWorld);
  return isFinite(out.x + out.y + out.z);
}
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from the story's camera and look: every organelle, protein and link shown, the story's highlights gone
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { cell_org: ORGS.length, cell_nodes: 1, cell_routes: 1, cell_ids: 1, cell_id_a: 1, cell_focus: 0, cell_path: 0, cell_selp: 0, cell_prox: 0,
      cell_ex_a: 0, cell_cue_a: 0, cell_path_a: 1, cell_x: 1, cell_a: 1 });
    // a move that was under way in the story finishes; the explore cell starts at rest otherwise
    MOVES.forEach((m, k) => { X.scen[k] = XS['cell_s' + k] > 0.5 ? 1 : 0; X.moveT[k] = -1; XS['cell_s' + k] = X.scen[k]; });
    syncScen();
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    setFocus(X.path, true);
    renderMoves();
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    setFocus(null);
    LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

let lastNow = 0;
const EXV = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0];   // explore's view for applyCamera: orbit.cur, then FIT's eased shift
const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};   // (frame: nothing life size, low or on a floor)
// (v224) a page at rest draws nothing, as a headset away from its station does (xrIdle): a paused story, its frame
// once drawn (a set's look depends only on its params and the time), is not worked out or drawn again until something
// changes: the story's time, mode or play, the window's size, the page's classes, theme or clear colour (focus mode,
// the panels, the look), any input on the page (pointer, wheel, keys, a control), a load step, a set still building, a
// model still loading; and at least once a second (a file that came meanwhile). Sets on their way to the card (PRIME) go
// on in the quiet frames, off screen. The clock, the slideshow, the sound effects and the narration go on every frame;
// explore mode and a headset draw every frame, as before. After any change, input or build it draws on for 2 s of frame
// time (PAGE.hold, the sum of the drawn frames' dt, not the clock: a slow page's dt is capped at 0.1): some sets ease on
// the frame's dt (mutation's letters, qubits' cube, micro's crossfades) and settle only on drawn frames
const PAGE = { v: [], at: 0, wake: 1, on: false, hold: 0 };
const pageWake = () => { PAGE.wake = 1; };
const pageBusy = () => (typeof molWait === 'function' && molWait()) || !!GL.jobPend ||
  SET_ORDER.some(k => { const s = GL.sets[k]; return !!(s && s.idle && s.buildPend !== false && (s.buildPend = s.idle(0, 0) !== false)); });
function pageIdle(now, dt) {
  if (!PAGE.on) { PAGE.on = true; for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'keyup', 'input', 'change', 'resize', 'focus', 'touchstart']) window.addEventListener(e, pageWake, { capture: true, passive: true }); }
  const V = PAGE.v, b = document.body, h = document.documentElement, cc = GL.renderer.getClearColor(_pgc).getHex() + GL.renderer.getClearAlpha();
  const same = V[0] === APP.t && V[1] === APP.mode && V[2] === APP.playing && V[3] === window.innerWidth && V[4] === window.innerHeight &&
    V[5] === window.devicePixelRatio && V[6] === b.className && V[7] === h.className && V[8] === h.getAttribute('data-theme') && V[9] === cc;
  let busy = false;
  if (same && !PAGE.wake && APP.mode === 'story' && !APP.playing && LOAD.done && now - PAGE.at < 1000 && PAGE.hold <= 0 && !(busy = pageBusy())) {
    if (typeof PRIME !== 'undefined' && PRIME.q.length && typeof primeStep === 'function') primeStep(dt);   // (the quiet frames send the sets to the card meanwhile: off screen)
    if (navigator.xr && typeof xrPrep === 'function') xrPrep(1);   // (and the headset's keep-clear sample goes on: it returns at once when done)
    return true;
  }
  PAGE.hold = !same || PAGE.wake || busy ? 2 : PAGE.hold - dt;   // (also after a build ends: a fade on the clock, pet's shells; not the once-a-second frame alone, or it would never rest)
  V[0] = APP.t; V[1] = APP.mode; V[2] = APP.playing; V[3] = window.innerWidth; V[4] = window.innerHeight;
  V[5] = window.devicePixelRatio; V[6] = b.className; V[7] = h.className; V[8] = h.getAttribute('data-theme'); V[9] = cc;
  PAGE.at = now; PAGE.wake = 0;
  return false;
}
const _pgc = new THREE.Color();
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts); tSet = ts;
    const v = storyCam(ts);
    GL.nf = v[6];
    if (xr) xrPlace(v); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0); // passthrough AR shows the room
  else GL.renderer.setClearColor(new THREE.Color(css('--scene') || '#040912'), 1);
}
// The story builds in steps, each a task of its own (LOAD): the scene, then each set (built, then its shaders compiled
// a slice at a time: warm), what joins the sets, the story, explore mode and the panels. Between the steps the page
// shows how far it is and a headset draws the shell's loading scene (HOST.progress); the next step runs from a timer,
// not an animation frame (the window's frames stop in a headset). A step that returns true runs again. The shared-room
// hooks see the scene only once all of it is built (collab.scene). A failure while the scene is built says that WebGL
// is missing, as before.
const LOAD = { steps: [], i: 0, t: 0, gone: false, done: false, warm: null, seen: new Set(), ms: [] };
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// (short steps run on in one task, as each yield costs a frame; a step left half done, or 40 ms gone, yields)
function loadStep() {
  LOAD.t = 0;
  const t0 = performance.now();
  while (!LOAD.gone && LOAD.i < LOAD.steps.length) {
    const [label, fn, scene] = LOAD.steps[LOAD.i], t1 = performance.now();
    let more = false;
    try { more = fn() === true; } catch (err) {
      if (!scene) throw err;
      console.error(err);
      $('#nogl').style.display = 'grid';
      $('#loading').classList.add('gone');
      return;
    }
    LOAD.ms.push([label, Math.round(performance.now() - t1)]);
    if (!more) LOAD.i++;
    const n = LOAD.steps.length, next = LOAD.steps[LOAD.i];
    if (HOST.progress) HOST.progress(LOAD.i + (LOAD.warm ? LOAD.warm.i / LOAD.warm.list.length : 0), n, next ? next[0] : '');
    if (more || performance.now() - t0 > 40) break;
  }
  if (!LOAD.gone && LOAD.i < LOAD.steps.length) LOAD.t = setTimeout(loadStep, 0);
}
// shaders compiled now, so a set's first appearance does not stall the story: each material once (LOAD.seen), with
// the scene's lights as when it is drawn (renderer.compile on a stand-in scene that holds the lights and one object,
// not its children), until a slice has taken 50 ms; true while some are left
function warm(root) {
  const t0 = performance.now();
  if (!LOAD.warm) {
    const list = [];
    root.traverse(o => {
      const id = o.material && [].concat(o.material).map(m => m.uuid).join() + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '');
      if (id && !LOAD.seen.has(id)) { LOAD.seen.add(id); list.push(o); }
    });
    LOAD.warm = { list, i: 0, sc: new THREE.Scene() };
  }
  const W = LOAD.warm, lights = GL.scene.children.filter(o => o.isLight);
  try {
    while (W.i < W.list.length && performance.now() - t0 < 50) {
      const o = W.list[W.i++];
      W.sc.children = lights.concat({ traverse: f => f(o), traverseVisible() {} });
      GL.renderer.compile(W.sc, GL.camera);
    }
  } catch (e) { W.i = W.list.length; /* compiled on first use instead */ }
  W.sc.children = [];
  if (W.i < W.list.length) return true;
  LOAD.warm = null;
  return false;
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  setFocus(null);
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
    if (ev.key === '/' && APP.mode === 'explore') { $('#q').focus(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    // #spatial&explore&tab=<tab>&color=<place|multi|deg|plain>&cell=<on|faint|off>&iso=<place>&q=<a protein, or A to B>
    // &move=<key,key>&bait=<SYM or SYM@place>, &now (moves done at once), &nofly (no flight to a pick)
    APP.enterExplore();
    if (hp.get('color')) setView('color', hp.get('color'));
    if (hp.get('cell')) setView('cell', hp.get('cell'));
    if (hp.get('tab')) showTab(hp.get('tab'));
    if (hp.get('iso')) { X.iso = +hp.get('iso'); renderPlaces(); }
    if (hp.get('q')) { $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
    if (hp.get('move')) hp.get('move').split(',').forEach(m => { if (MV[m] !== undefined) { setMove(MV[m], true); if (hp.has('now')) { X.moveT[MV[m]] = -1e9; XS['cell_s' + MV[m]] = 1; syncScen(); } } });
    if (hp.get('bait')) setBait(CP(hp.get('bait')));
    if (hp.get('nofly')) { orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

// ---------------------------------------------------------- arrangements --
// An arrangement (tools/engine/SPEC.md): plain data laid over the story's own timeline, retimed and rearranged, never
// code. arrModel() is the story's own timeline as data; arrApply(A) lays A over it by writing again, from a copy of the
// story's own taken the first time (arrSnap), what buildStory built: TR's keys, the camera's waypoints and the sets'
// turns (ST.wp, ST.yaw, ST.stand), the panel's points and their words (ST.items), the labels (ST.labels), the sound
// cues (SFXQ), CH, NARRATION_SYNC, NARRATION_ENDS and T_END. The rest of the engine reads those as ever, and
// arrApply(null) puts the story's own back exactly. Without an arrangement the frame's hooks (arrSkip, arrPlace) and the
// narration's (arrSync, arrFollow, arrTl) do nothing. Three clocks: story time; the timeline's (APP.t: the recording's,
// until an arrangement makes a chapter longer or shorter); and the recording's (ARR.R maps the timeline onto it).
const ARR = { o: null, A: null, built: false, pend: undefined, name: '', M: null, R: null, sk: null, pl: null, tx: [], seg: -1, d: 0, url: '', want: '', vk: 0, tk: false, dropped: [] };
const ARR_NUM = /\d+(?:[.,]\d+)*/g;
// a piecewise linear map through the points (xs, ys), at slope 1 beyond them
function arrPw(xs, ys, x) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < n; i++) if (x <= xs[i]) return xs[i] > xs[i - 1] ? ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]) : ys[i];
  return ys[n - 1] + (x - xs[n - 1]);
}
// story time, the story's own -> arranged (the chapters' lengths), and back
const arrM = s => (ARR.M ? arrPw(ARR.M[0], ARR.M[1], s) : s);
const arrUnM = s => (ARR.M ? arrPw(ARR.M[1], ARR.M[0], s) : s);
// narrT on a table W of [recording, story] pairs
function arrNarrT(W, o) {
  for (let i = 1; i < W.length; i++) if (o <= W[i][1]) { const [n0, o0] = W[i - 1], [n1, o1] = W[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); }
  return W[W.length - 1][0] + (o - W[W.length - 1][1]);
}
// an element's words as plain text: its text nodes (on the panel, none inside another of its points), a space between
// two in different elements that would otherwise run together ('<b>Nuclei</b>purple-blue': 'Nuclei purple-blue')
function arrText(el, own) {
  const nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim() && (!own || n.parentElement.closest('[data-at]') === el)) nodes.push(n);
  const parts = nodes.map(n => n.data), seps = nodes.map((n, i) => (i && n.parentNode !== nodes[i - 1].parentNode && !/\s$/.test(parts[i - 1]) && !/^\s/.test(parts[i]) ? ' ' : ''));
  return { el, nodes, parts, seps, text: parts.map((p, i) => seps[i] + p).join(''), xr: el.dataset ? el.dataset.xr : undefined, L: null, added: null };
}
// new words for it (null: its own back): only what changed is written, into the text node where the change starts, so
// the bold and the colours stay where they were
function arrSetText(T, s) {
  if (T.L) { T.L.w = 0; T.L.nar = undefined; if (typeof dropSprite === 'function') dropSprite(T.L); }   // (measured and drawn again)
  if (s === null) {
    T.nodes.forEach((n, i) => { n.data = T.parts[i]; });
    if (T.added) T.added.data = '';
    if (T.xr !== undefined) T.el.dataset.xr = T.xr;
    return;
  }
  if (T.xr !== undefined) delete T.el.dataset.xr;   // (the headset shows the new words too, not its own version of the old)
  if (!T.nodes.length) { if (!T.added) T.added = T.el.appendChild(document.createTextNode('')); T.added.data = s; return; }
  const old = T.text;
  let p = 0, q = 0;
  while (p < old.length && p < s.length && old[p] === s[p]) p++;
  while (q < old.length - p && q < s.length - p && old[old.length - 1 - q] === s[s.length - 1 - q]) q++;
  const e = old.length - q, mid = s.slice(p, s.length - q);
  let pos = 0, put = false;
  T.nodes.forEach((n, i) => {
    pos += T.seps[i].length;
    const a = pos, part = T.parts[i], b = (pos += part.length);
    let d = part.slice(0, clamp(p - a, 0, part.length));
    if (!put && b >= p) { d += mid; put = true; }
    n.data = d + part.slice(clamp(e - a, 0, part.length));
  });
}
const arrNums = s => s.match(ARR_NUM) || [];
// {1}, {2} ... in an arrangement's words: the story's own numbers, as it has them now
const arrFill = (s, own) => { const nums = arrNums(own); return s.replace(/\{(\d+)\}/g, (m, k) => (nums[k - 1] !== undefined ? nums[k - 1] : m)); };
// words compared with their numbers left out: the story's numbers come from its data and may change
const arrShape = s => String(s).replace(ARR_NUM, '#').replace(/\s+/g, ' ').trim();
function arrSnapItems(o) {
  o.items = ST.items.map(it => it.els.map(e => ({ at: e.at, out: e.out, end: e.out === it.ch.b - 0.05, T: arrText(e.el, true) })));
}
// the story's own, as buildStory made it, taken once (before anything is moved)
function arrSnap() {
  if (ARR.o) return ARR.o;
  const o = ARR.o = { sync: NARRATION_SYNC.map(p => p.slice()), ends: typeof NARRATION_ENDS === 'object' && NARRATION_ENDS ? Object.assign({}, NARRATION_ENDS) : null,
    ch: CH.map(c => [c.a, c.b]), tr: {}, wp: ST.wp.map(w => w[0]), yaw: [], stand: (ST.stand || []).map(s => s.slice()),
    labels: ST.labels.map(L => ({ t0: L.tIn, t1: L.tOut, T: Object.assign(arrText(L.el), { L }) })), cues: SFXQ.cues.map(c => c.t), spans: SFXQ.spans.map(s => [s.t0, s.t1]) };
  for (const n in TR) o.tr[n] = TR[n].map(k => k[0]);
  arrSnapItems(o);
  // each set's turn (buildCamera) starts with a waypoint, and moves with it
  let j = 0;
  for (const y of ST.yaw || []) {
    while (j < o.wp.length && o.wp[j] < y.t0) j++;
    o.yaw.push([y.t0, j < o.wp.length && o.wp[j] === y.t0 ? j++ : -1]);
  }
  return o;
}
const arrShow = n => n.endsWith('_a') && !!GL.sets[n.slice(0, -2)];
const arrSetOf = n => (arrShow(n) ? n.slice(0, -2) : SET_ORDER.find(k => n in (GL.sets[k].params || {})) || null);
// the story's own timeline as data (tools/engine/SPEC.md, "The model"), or null before the story is built
function arrModel() {
  if (!ARR.built) return null;
  const o = arrSnap(), yaw = ST.yaw || [];
  const camLabel = i => { let k = ''; yaw.forEach((y, n) => { if (o.yaw[n][1] >= 0 && o.yaw[n][1] <= i) k = y.k; }); return k + (ST.wp[i].includes('spin') ? ' (turning)' : ''); };
  return { v: 1, key: XR_HERE, len: o.ch[o.ch.length - 1][1],
    chapters: CH.map((c, i) => ({ key: c.key, name: c.name, a: o.ch[i][0], b: o.ch[i][1] })),
    sync: o.sync.map(p => p.slice()),
    narration: typeof narrationFile === 'function' && !(typeof hasNarration === 'function' && !hasNarration()) ? narrationFile() : null,
    tracks: Object.keys(o.tr).map(n => ({ id: 'p:' + n, name: n, set: arrSetOf(n), kind: arrShow(n) ? 'show' : typeof STEP !== 'undefined' && STEP.has(n) ? 'step' : 'param',
      keys: o.tr[n].map((t, i) => ({ i, t, v: TR[n][i][1] })) })),
    camera: o.wp.map((t, i) => ({ i, t, label: camLabel(i) })),
    captions: ST.items.flatMap((it, ci) => it.els.map((e, i) => { const q = o.items[ci][i]; return { id: it.ch.key + ':' + i, ch: it.ch.key, i, at: q.at, text: q.T.text, tokens: arrNums(q.T.text) }; })),
    labels: o.labels.map((L, i) => ({ id: 'l' + i, t0: L.t0, t1: L.t1, text: L.T.text })),
    cues: o.cues.map((t, i) => ({ i, t, name: SFXQ.cues[i].name })),
    sets: SET_ORDER.map(k => ({ key: k, name: (typeof SCENES !== 'undefined' && (SCENES.find(s => s[0] === k) || [])[1]) || k })) };
}
// a run of times (a track's keys, the waypoints: [t, ...] each) with some moved, in order, each clamped between its
// neighbours
function arrMove(list, mv) {
  for (const i of Object.keys(mv).map(Number).sort((x, y) => x - y)) {
    const lo = i > 0 ? list[i - 1][0] : -Infinity, hi = i < list.length - 1 ? list[i + 1][0] : Infinity;
    list[i][0] = clamp(mv[i], lo, hi);
  }
}
const arrSyncOk = W => Array.isArray(W) && W.length >= 2 && W.every((p, i) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] >= 0 && p[1] >= 0
  && (!i || (p[0] > W[i - 1][0] && p[1] > W[i - 1][1])));
// lay arrangement A over the story (null: back to its own); returns { dropped: [ids] }: the edits not applied, as
// '<field>:<id>' ('keys:p:atlas_a#3', 'captions:atlas:2', 'chapters:slide', 'place:hier', 'camera:4', 'cues:2', 'labels:l0'),
// 'sync', 'narration', or 'key' (another story's arrangement: nothing applied). name: the copy's, for its recording
// (HOST.arrange.url); at the load HOST.arrange.current gives it
function arrApply(A, name) {
  if (!ARR.built) { ARR.pend = A || null; if (name) ARR.name = name; return { dropped: [] }; }
  if (name) ARR.name = name;
  if (!A && !ARR.A) { ARR.dropped = []; return { dropped: [] }; }
  const o = arrSnap(), drop = [], s0 = arrUnM(storyT(APP.t)), t0 = APP.t;   // (where the story is, in its own time)
  // 1. the story's own
  CH.forEach((c, i) => { c.a = o.ch[i][0]; c.b = o.ch[i][1]; });
  for (const n in o.tr) o.tr[n].forEach((t, i) => { TR[n][i][0] = t; });
  ST.wp.forEach((w, i) => { w[0] = o.wp[i]; });
  (ST.stand || []).forEach((s, i) => { for (let k = 0; k < 4; k++) s[k] = o.stand[i][k]; });
  ST.items.forEach((it, ci) => it.els.forEach((e, i) => { const q = o.items[ci][i]; e.at = q.at; e.out = q.out; }));
  ST.labels.forEach((L, i) => { L.tIn = o.labels[i].t0; L.tOut = o.labels[i].t1; });
  SFXQ.cues.forEach((c, i) => { c.t = o.cues[i]; });
  SFXQ.spans.forEach((s, i) => { s.t0 = o.spans[i][0]; s.t1 = o.spans[i][1]; });
  for (const T of ARR.tx) arrSetText(T, null);
  ARR.tx = []; ARR.M = ARR.R = ARR.sk = null; ARR.seg = -1;
  let sync = o.sync, want = '', place = null;
  if (A && (typeof A !== 'object' || (A.key && A.key !== XR_HERE))) { drop.push('key'); A = null; }
  if (A) {
    const num = v => typeof v === 'number' && Number.isFinite(v), same = (v, t) => num(v) && Math.abs(v - t) < 1e-3;
    const ent = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x) : []), ok = e => !!e && typeof e === 'object';
    // 2. keyframes, waypoints, cues, the panel's points and the labels moved or rewritten (story time); each names
    // what it changed from (was): one that no longer matches the story's own is dropped
    const mv = {};
    for (const [id, e] of ent(A.keys)) {
      const m = /^p:(.+)#(\d+)$/.exec(id), n = m && m[1], i = m ? +m[2] : -1;
      if (!n || !o.tr[n] || i >= o.tr[n].length || !ok(e) || !num(e.t) || !same(e.was, o.tr[n][i])) { drop.push('keys:' + id); continue; }
      (mv[n] = mv[n] || {})[i] = e.t;
    }
    for (const n in mv) arrMove(TR[n], mv[n]);
    const mc = {};
    for (const [i, e] of ent(A.camera)) {
      if (!/^\d+$/.test(i) || +i >= o.wp.length || !ok(e) || !num(e.t) || !same(e.was, o.wp[+i])) { drop.push('camera:' + i); continue; }
      mc[+i] = e.t;
    }
    arrMove(ST.wp, mc);
    for (const [i, e] of ent(A.cues)) {
      if (!/^\d+$/.test(i) || +i >= o.cues.length || !ok(e) || !num(e.t) || !same(e.was, o.cues[+i])) { drop.push('cues:' + i); continue; }
      SFXQ.cues[+i].t = Math.max(0, e.t);
    }
    for (const [id, e] of ent(A.captions)) {
      const m = /^(.+):(\d+)$/.exec(id), ci = m ? CH.findIndex(c => c.key === m[1]) : -1, q = ci >= 0 && o.items[ci] ? o.items[ci][+m[2]] : null;
      let bad = !q || !ok(e) || (e.text === undefined && e.at === undefined);
      if (!bad && e.text !== undefined) {
        if (typeof e.text === 'string' && typeof e.was === 'string' && arrShape(e.was) === arrShape(q.T.text)) { arrSetText(q.T, arrFill(e.text, q.T.text)); ARR.tx.push(q.T); }
        else bad = true;
      }
      if (!bad && e.at !== undefined) {
        // (its time stays in its chapter, before its own end)
        if (num(e.at) && same(e.wasAt, q.at)) ST.items[ci].els[+m[2]].at = clamp(e.at, o.ch[ci][0], Math.max(o.ch[ci][0], q.out - 0.1)); else bad = true;
      }
      if (bad) drop.push('captions:' + id);
    }
    for (const [id, e] of ent(A.labels)) {
      const m = /^l(\d+)$/.exec(id), L = m && o.labels[+m[1]];
      if (!L || !ok(e) || typeof e.text !== 'string' || typeof e.was !== 'string' || arrShape(e.was) !== arrShape(L.T.text)) { drop.push('labels:' + id); continue; }
      arrSetText(L.T, arrFill(e.text, L.T.text)); ARR.tx.push(L.T);
    }
    // 3, 4. chapters stretched or squeezed to a new length (story time), or skipped
    const lens = o.ch.map(([a, b]) => b - a), sk = new Set();
    const tidy = o.ch.every(([a, b], i) => b > a && (!i || a >= o.ch[i - 1][1] - 1e-9));
    let stretch = false;
    for (const [k, e] of ent(A.chapters)) {
      const i = CH.findIndex(c => c.key === k);
      if (i < 0 || !ok(e)) { drop.push('chapters:' + k); continue; }
      if (e.len !== undefined) {
        if (num(e.len) && e.len >= 0.1 && e.len <= 36000 && tidy) { if (Math.abs(e.len - lens[i]) > 1e-6) { lens[i] = e.len; stretch = true; } } else drop.push('chapters:' + k);
      }
      if (e.skip === true) sk.add(i);
    }
    ARR.sk = sk.size ? sk : null;
    // 5. the narration's timing replaced (story time, before the chapters' lengths), and its recording
    if (A.sync !== undefined) { if (arrSyncOk(A.sync)) sync = A.sync.map(p => [p[0], p[1]]); else drop.push('sync'); }
    if (A.narration !== undefined) {
      if (typeof A.narration === 'string' && A.narration && !/\.\.|^\/|\\|:/.test(A.narration) && HOST.arrange && HOST.arrange.url && ARR.name) want = A.narration;
      else drop.push('narration');
    }
    if (stretch) {
      // every time inside a chapter scaled with it and everything after it moved on (M, story time); on the timeline
      // each chapter's span of the recording scaled alike (Q), so it plays longer or shorter as the timeline shows
      const map = (bnd, len) => {
        const xs = [], ys = [];
        bnd.forEach(([a, b], i) => {
          if (!xs.length) { xs.push(a); ys.push(a); } else if (a > xs[xs.length - 1]) { ys.push(ys[ys.length - 1] + a - xs[xs.length - 1]); xs.push(a); }
          ys.push(ys[ys.length - 1] + len(i, a, b)); xs.push(b);
        });
        return [xs, ys];
      };
      ARR.M = map(o.ch, i => lens[i]);
      // (the narration's timing gets a point at each chapter's ends, so no line spans two chapters' scales)
      const base = sync.slice();
      for (const [a, b] of o.ch) for (const s of [a, b]) if (!base.some(p => Math.abs(p[1] - s) < 1e-9)) base.push([arrNarrT(sync, s), s]);
      base.sort((p, r) => p[1] - r[1]);
      const Q = map(o.ch.map(([a, b]) => [arrNarrT(base, a), arrNarrT(base, b)]), (i, a, b) => (b - a) * lens[i] / (o.ch[i][1] - o.ch[i][0]));
      sync = base.map(([r, s]) => [arrPw(Q[0], Q[1], r), arrM(s)]);
      ARR.R = { rho: sync.map(p => p[0]), rec: base.map(p => p[0]) };
    }
    // 6. places: each set moved, turned and scaled on top of what the story does with it (arrPlace, every frame)
    for (const [k, p] of ent(A.place)) {
      if (!GL.sets[k] || !Array.isArray(p) || p.length < 5 || !p.slice(0, 5).every(num) || p[4] <= 0) { drop.push('place:' + k); continue; }
      (place = place || {})[k] = p.slice(0, 5);
    }
  }
  // the times: the chapters' map over everything, then the narration's table and what follows it on the timeline
  if (ARR.M) {
    for (const n in TR) for (const k of TR[n]) k[0] = arrM(k[0]);
    for (const w of ST.wp) w[0] = arrM(w[0]);
    for (const s of ST.stand || []) for (let k = 0; k < 4; k++) s[k] = arrM(s[k]);
    ST.items.forEach((it, ci) => it.els.forEach((e, i) => { e.at = arrM(e.at); e.out = o.items[ci][i].end ? arrM(o.ch[ci][1]) - 0.05 : arrM(e.out); }));
    for (const L of ST.labels) { L.tIn = arrM(L.tIn); L.tOut = arrM(L.tOut); }
    for (const c of SFXQ.cues) c.t = arrM(c.t);
    for (const s of SFXQ.spans) { s.t0 = arrM(s.t0); s.t1 = arrM(s.t1); }
    CH.forEach((c, i) => { c.a = arrM(o.ch[i][0]); c.b = arrM(o.ch[i][1]); });
  }
  (ST.yaw || []).forEach((y, i) => { const [t, j] = o.yaw[i]; y.t0 = j >= 0 ? ST.wp[j][0] : arrM(t); });
  NARRATION_SYNC.length = 0;
  for (const p of sync) NARRATION_SYNC.push(p.slice());
  if (o.ends) for (const k in o.ends) NARRATION_ENDS[k] = want ? 0 : arrTl(o.ends[k]);   // (a recording of the copy's own: where its lines end is not known)
  CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); });
  for (const c of SFXQ.cues) c.n = Math.max(0.05, narrT(c.t));
  for (const s of SFXQ.spans) { s.n0 = narrT(s.t0); s.n1 = narrT(s.t1); }
  ARR.A = A || null;
  arrPlaces(place);
  arrEnd();
  // the story keeps its place: the same moment of the story, on the new timeline
  const t = clamp(narrT(arrM(s0)), 0, Math.max(0, T_END - 0.01));
  if (Math.abs(t - t0) > 1e-6) { APP.t = t; if (AUD) AUD.seeked(); }
  // the recording: the copy's (fetched from the relay with the password: HOST.arrange.url), or the story's own
  if (want !== ARR.want || !want) {
    const vk = ++ARR.vk;
    ARR.want = want; ARR.url = '';
    if (want) Promise.resolve(HOST.arrange.url(ARR.name, want)).then(u => { if (vk === ARR.vk && typeof u === 'string' && u) { ARR.url = u; arrVoiceSwap(); } }, () => {});
    arrVoiceSwap();
  }
  if (XR.main) XR.main.last = '';   // (the headset's panels drawn again: their words or chapters may have changed)
  if (XR.foot) XR.foot.last = '';
  ARR.dropped = drop.slice();   // (kept: whoever asked for the apply, the shell's editor reads it, arrange.dropped)
  return { dropped: drop };
}
// the timeline's end: the narration's last point, or the recording's end if that is later (AUD_HOOKS.ready); its marks
function arrEnd() {
  const W = NARRATION_SYNC;
  T_END = W[W.length - 1][0];
  if (ARR.d && arrTl(ARR.d) + 1 > T_END) T_END = arrTl(ARR.d) + 1;
  if (typeof trackHTML === 'function' && $('#track')) trackHTML();
  lastTick = -1;
  arrTrack();
}
// the timeline's skipped chapters, greyed (and their names struck through)
function arrTrack() {
  const tr = $('#track');
  if (!tr || (!ARR.sk && !ARR.tk)) return;
  tr.querySelectorAll('.arrskip').forEach(e => e.remove());
  tr.querySelectorAll('.name').forEach(n => { n.style.opacity = ''; n.style.textDecoration = ''; });
  ARR.tk = !!ARR.sk;
  if (!ARR.sk) return;
  const knob = tr.querySelector('.knob');
  for (const i of ARR.sk) {
    const c = CH[i], d = document.createElement('div'), n = tr.querySelector(`.name[data-k="${c.key}"]`);
    d.className = 'rail arrskip';
    d.style.cssText = `left:${(100 * c.na / T_END).toFixed(2)}%;right:auto;width:${(100 * Math.max(0, c.nb - c.na) / T_END).toFixed(2)}%;`
      + 'background:repeating-linear-gradient(135deg,rgba(8,12,20,0.9) 0 3px,rgba(160,178,202,0.35) 3px 6px);pointer-events:none';
    tr.insertBefore(d, knob);
    if (n) { n.style.opacity = '0.45'; n.style.textDecoration = 'line-through'; }
  }
}
// the headset's timeline (drawFoot): the skipped chapters greyed over its rail
function arrFoot(ctx, x0, x1, ty) {
  if (!ARR.sk) return;
  ctx.fillStyle = 'rgba(8,15,28,0.8)';
  for (const i of ARR.sk) { const c = CH[i]; ctx.fillRect(x0 + (x1 - x0) * c.na / T_END, ty - 3, (x1 - x0) * Math.max(0, c.nb - c.na) / T_END, 12); }
}
// playing on into a skipped chapter jumps to the next one not skipped (the narration with it: APP.seek), and plays none
// of the sound cues it passes
function arrSkip() {
  const K = ARR.sk;
  if (!K || APP.mode !== 'story' || !APP.playing) return;
  const t = APP.t, i = CH.findIndex(c => t >= c.na && t < c.nb);
  if (i < 0 || !K.has(i)) return;
  let j = i;
  while (j < CH.length && K.has(j)) j++;
  APP.seek(j < CH.length ? CH[j].na + 0.02 : T_END);
  SFXQ.hi = APP.t;
}
// places: [dx, dy, dz, turn (degrees about up), scale] on a set's group, on top of where the story puts it. Each number
// of its position, turn and size the story wrote since the last frame is that number's base; one left as this wrote it
// keeps its base (the pass story's sea writes its height alone, and a set's turn is written every frame)
const _aq = new THREE.Quaternion(), _ay = new THREE.Vector3(0, 1, 0), _ae = new THREE.Euler();
const arrNow = g => [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z, g.scale.x, g.scale.y, g.scale.z];
function arrPlaces(place) {
  const P = ARR.pl || {};
  for (const k in P) P[k].v = null;   // (back where the story puts it, at the next frame)
  for (const k in place || {}) { P[k] = P[k] || { b: null, w: null }; P[k].v = place[k]; }
  ARR.pl = Object.keys(P).length ? P : null;
}
function arrPlace() {
  const P = ARR.pl;
  if (!P) return;
  for (const k in P) {
    const p = P[k], g = GL.sets[k].group, c = arrNow(g);
    p.b = c.map((x, i) => (p.w && x === p.w[i] ? p.b[i] : x));
    const v = p.v, b = p.b;
    if (!v) { g.position.set(b[0], b[1], b[2]); g.rotation.set(b[3], b[4], b[5]); g.scale.set(b[6], b[7], b[8]); delete P[k]; continue; }
    g.position.set(b[0] + v[0], b[1] + v[1], b[2] + v[2]);
    // (a set the story turns only about up, as most do, keeps a plain turn; else the turn is laid on its own)
    if (!b[3] && !b[5]) g.rotation.set(0, b[4] + v[3] * D2R, 0);
    else g.quaternion.setFromEuler(_ae.set(b[3], b[4], b[5], g.rotation.order)).premultiply(_aq.setFromAxisAngle(_ay, v[3] * D2R));
    g.scale.set(b[6] * v[4], b[7] * v[4], b[8] * v[4]);
    p.w = arrNow(g);
  }
  if (!Object.keys(P).length) ARR.pl = null;
}
// the narration on a timeline whose chapters are longer or shorter (ARR.R): each line of the recording (a stretch
// between two points of the narration's timing) plays from its cue at its own pace; a longer stretch waits quietly after
// it, a shorter one cuts it. arrRec: the line at the timeline's t and the recording's second there (-1: quiet)
function arrRec(t) {
  const P = ARR.R.rho, Q = ARR.R.rec, n = P.length;
  if (t < P[0]) return { j: -1, r: Q[0] + t - P[0] };
  for (let j = 0; j < n - 1; j++) if (t < P[j + 1]) { const d = t - P[j]; return { j, r: d < Q[j + 1] - Q[j] ? Q[j] + d : -1 }; }
  return { j: n - 1, r: Q[n - 1] + t - P[n - 1] };
}
// a second of the recording on the timeline (the same second without an arrangement that changes it)
function arrTl(r) {
  const R = ARR.R;
  if (!R || r === null) return r;
  const P = R.rho, Q = R.rec, n = Q.length;
  if (r < Q[0]) return P[0] + r - Q[0];
  for (let j = 0; j < n - 1; j++) if (r < Q[j + 1]) return P[j] + Math.min(r - Q[j], P[j + 1] - P[j]);
  return P[n - 1] + r - Q[n - 1];
}
function arrSync(want, t) {
  const q = arrRec(t);
  if (q.j !== ARR.seg) { ARR.seg = q.j; AUD.seeked(); }   // (a new line: the sound goes to where it starts)
  AUD.sync(want && q.r >= 0, Math.max(0, q.r));
}
function arrFollow(t) {
  const q = arrRec(t);
  if (q.r < 0 || q.j !== ARR.seg) return t;   // (quiet, or a line the sound has not gone to yet: the story's own clock)
  const r = AUD.follow(q.r);
  return Math.abs(r - q.r) < 0.6 ? t + r - q.r : arrTl(r);
}
// the recording: the copy's (once its address is known), or the story's own (narrationFile)
// (a package without a recording of its own has none: hasNarration)
const arrVoice = () => ARR.url || (typeof narrationFile === 'function' && !(typeof hasNarration === 'function' && !hasNarration()) ? narrationFile() : '');
function arrVoiceSwap() {
  if (!LOAD.done || typeof AUD_HOOKS === 'undefined') return;   // (while loading, audioInit takes arrVoice(); the design room has no recording)
  const url = arrVoice();
  if (!url && AUD) { AUD.sync(false, 0); AUD = null; ARR.d = 0; arrEnd(); }   // (a copy's recording gone from a package without one: quiet again)
  if (!url || (AUD && AUD.url === url)) return;
  if (!AUD) for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {   // (a package without a recording of its own: audioInit's lines)
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };
  }
  AUD = HOST.audio.narration(url, AUD_HOOKS);
  ARR.d = 0; ARR.seg = -1;
  arrEnd();
  AUD.seeked(); audioSync();
}
// at the load, once the story is written: the arrangement given before then, or the one the shell holds for this story
// (HOST.arrange.current); one that fails leaves the story as its own
function arrLoad() {
  ARR.built = true;
  try {
    const cur = HOST.arrange && HOST.arrange.current ? HOST.arrange.current(XR_HERE) : null;
    if (cur && cur.name && !ARR.name) ARR.name = cur.name;
    const A = ARR.pend !== undefined ? ARR.pend : cur && cur.A;
    ARR.pend = undefined;
    if (A) arrApply(A);
  } catch (e) { console.warn('arrangement not applied', e); }
}
// the story's side of an arrangement: arrange in the object the story returns
// (dropped: the edits the last apply left out, whoever asked for it: the load's, the pass story's change of language)
const ARR_API = { model: arrModel, apply: arrApply, get: () => ARR.A, dropped: () => ARR.dropped.slice() };

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore tabs and controls (no one-shot effects)
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.P')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t); clearTimeout(setMove.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
