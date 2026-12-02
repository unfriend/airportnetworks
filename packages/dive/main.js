// All the way in (the dive story, a story package: tools/packages/SPEC.md): one continuous zoom from the whole Earth down
// through a river in Europe, a city, a park and one person, through the skin into the liver, its lobules and cells, one
// cell's nucleus, chromatin and the double helix, with a scale always on screen. One number falls smoothly for four
// minutes (Z, log10 of the view's width in metres: src/sets/dive.js); every level sits inside the one before at its true
// place and size about one fixed point, a base pair of the albumin gene. Every number from src/sets/facts.js (FACTS) or
// computed from data at load. Made by the app's authors. Runs inside index.html, which owns the page, the renderer and
// the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('dive', function (HOST) {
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
const KEY = 'dive';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one level of the dive (or the scale), built about the focus; the contract is src/SPEC.md (sections 3 to
// 5) and each set's interface README.md, "The sets".
const SETS = {};
// ================================================================= REUSE ==
// Other stories' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked
// for (src/SPEC.md, section 5): never edit them here.
const dOnce = f => { let v; return () => v || (v = f()); };
// Generated at build time from packages/lbi/src/sets/web.js, unchanged: never edit it here.
const DUSE_LBI_WEB = dOnce(function () {
const SETS = {};
// ---- packages/lbi/src/sets/web.js
// web: networks are everywhere (slides 6-7). Two looks in one set:
// 1. the internet: a glowing, tree-like network grown from a few giant hubs (after the Opte Project maps),
// 2. a dark globe of city lights joined by friendship ties (after Paul Butler's Facebook map, December 2010);
//    the bright lights sit at the 3,214 airports of the airports story; the faint lights and the ties are illustrative.
SETS.web = function (K) {
  const { THREE } = K, V = K.v3, TAU = Math.PI * 2, D2R = Math.PI / 180;
  const set = K.newSet('web');
  const live = { spin: 0, scale: 1 };   // the globe's turn and size as last drawn, for the anchors and labels
  // GLSL: 0 where a sphere of radius r (model units) round the model's origin hides p from the camera, else 1.
  // The globe hides its far side with this rather than with depth alone, so it stays hidden at any fade.
  // Soft at the horizon; nothing is hidden while the camera is inside the sphere.
  const HORIZON = `
float horizon(vec3 p, float r) {
  vec3 w = (modelMatrix * vec4(p, 1.0)).xyz, c = modelMatrix[3].xyz, d = w - cameraPosition;
  float R = r * length(modelMatrix[0].xyz), s = clamp(dot(c - cameraPosition, d) / max(dot(d, d), 1e-8), 0.0, 1.0);
  return max(smoothstep(R * 0.985, R, length(cameraPosition + d * s - c)), step(length(cameraPosition - c), R));
}`;

  // ================================================================ the internet
  // A seeded branching process in which every branch carries a share of the nodes still to place (its mass).
  // Hubs split their mass over many spokes, heavy-tailed: most spokes end in a few leaves close by (the starburst),
  // a few carry hundreds of nodes far out. Each branch hops out (further the more it carries; big ones sometimes as
  // a long, gently curving filament bent by a smooth flow field, so neighbours curve together) and splits again into
  // forks, stars, dandelion tufts and brushes of leaves. Colour follows how much of the tree hangs below a node.
  const NET = (() => {
    // (SETS.web.netMax: a story that shows only the globe, soil, grows a small tree instead of the 17,000 nodes it never
    // draws: v225; the globe has random streams of its own, so it is the same either way)
    const r = K.rng(1969), MAX = SETS.web.netMax || 17000;
    const P = new Float32Array(MAX * 3), par = new Int32Array(MAX).fill(-1);
    const hue = new Float32Array(MAX), boost = new Float32Array(MAX);
    const E = [];   // node pairs; tree edges [parent, child], then backbone ends and cross links
    let n = 0, cross0 = 0;
    const at = i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
    function add3(x, y, z, from, h) {
      if (n >= MAX) return -1;
      P[3 * n] = x; P[3 * n + 1] = y; P[3 * n + 2] = z;
      par[n] = from; hue[n] = h;
      if (from >= 0) E.push(from, n);
      return n++;
    }
    const add = (p, from, h) => add3(p[0], p[1], p[2], from, h);
    const norm = (x, y, z) => { const l = Math.sqrt(x * x + y * y + z * z) || 1; return [x / l, y / l, z / l]; };
    // an irregular, lobed envelope keeps it inside radius ~1.1 without a hard spherical crust
    const lobes = new Float32Array(36);   // 9 x [direction, strength]
    for (let i = 0; i < 9; i++) { lobes.set(K.unit(r), 4 * i); lobes[4 * i + 3] = 0.08 + 0.24 * r(); }
    function inside(x, y, z) {
      const l = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      let R = 0.74;
      for (let i = 0; i < 36; i += 4) {
        const c = (x * lobes[i] + y * lobes[i + 1] + z * lobes[i + 2]) / l;
        if (c > 0) R += lobes[i + 3] * c * c * c;
      }
      return Math.sqrt(x * x + y * y / 0.6724 + z * z / 0.81) < Math.min(R, 1.06);
    }
    const flow = p => [Math.sin(3.1 * p[1] + 2.3 * p[2] + 1.3), Math.sin(2.7 * p[2] + 1.7 * p[0] + 2.1),
      Math.sin(2.9 * p[0] + 2.2 * p[1] + 0.7)];
    const steer = (d, p, k, j) => {
      const f = flow(p);
      return norm(d[0] + k * f[0] + j * K.gauss(r), d[1] + k * f[1] + j * K.gauss(r), d[2] + k * f[2] + j * K.gauss(r));
    };
    // a direction at angle a from the unit vector d (random azimuth)
    function turn(d, a) {
      // u, w: two unit vectors at right angles to d
      const up = Math.abs(d[1]) < 0.9, ux0 = up ? -d[2] : 0, uy0 = up ? 0 : d[2], uz0 = up ? d[0] : -d[1];
      const ul = Math.sqrt(ux0 * ux0 + uy0 * uy0 + uz0 * uz0) || 1, ux = ux0 / ul, uy = uy0 / ul, uz = uz0 / ul;
      const wx = d[1] * uz - d[2] * uy, wy = d[2] * ux - d[0] * uz, wz = d[0] * uy - d[1] * ux;
      const f = r() * TAU, c = Math.cos(a), s = Math.sin(a), cf = Math.cos(f) * s, sf = Math.sin(f) * s;
      return norm(d[0] * c + ux * cf + wx * sf, d[1] * c + uy * cf + wy * sf, d[2] * c + uz * cf + wz * sf);
    }
    // a point len along d from p, shortened at the edge of the envelope (null if even a short hop leaves it)
    function reach(p, d, len) {
      for (let s = len; s > 0.12 * len; s *= 0.72) {
        const x = p[0] + d[0] * s, y = p[1] + d[1] * s, z = p[2] + d[2] * s;
        if (inside(x, y, z)) return [x, y, z];
      }
      return null;
    }
    // split m over k children, heavy-tailed (a few take most)
    function share(m, k, ex) {
      const w = [];
      let sum = 0;
      for (let i = 0; i < k; i++) { const x = Math.pow(r(), ex) + 0.002; w.push(x); sum += x; }
      const out = w.map(x => Math.floor(m * x / sum));
      let left = m - out.reduce((a, b) => a + b, 0);
      for (let i = 0; left > 0; i = (i + 1) % k, left--) out[i]++;
      return out.filter(x => x > 0);
    }
    // the hop length for a branch carrying m nodes
    const hop = m => (0.012 + 0.034 * Math.pow(m, 0.42)) * (0.6 + 0.8 * r());
    const Q = [];
    const grow = (from, d, m, h) => Q.push([from, d, m, h]);
    // m leaves round node 'from', within 'spread' radians of d, l0..l1 long
    function fan(from, d, h, m, spread, l0, l1) {
      const p = at(from);
      for (let k = 0; k < m; k++) {
        const u = turn(d, spread * Math.sqrt(r())), l = l0 + (l1 - l0) * r();
        const x = p[0] + u[0] * l, y = p[1] + u[1] * l, z = p[2] + u[2] * l;
        if (inside(x, y, z)) add3(x, y, z, from, h);
      }
    }
    // the hubs: two giants, four big ones and four smaller ones [x, y, z, mass, spokes]
    const HUBS = [
      [0.36, -0.02, 0.1, 5000, 270], [-0.46, 0.16, -0.08, 3600, 200], [-0.1, -0.44, 0.4, 1400, 74],
      [0.12, 0.46, -0.4, 1300, 66], [-0.34, -0.3, -0.48, 1000, 52], [0.66, 0.32, -0.26, 900, 46],
      [0.04, 0.3, 0.6, 800, 42], [0.5, -0.4, -0.42, 750, 38], [-0.8, -0.06, 0.3, 700, 36], [-0.14, 0.58, 0.12, 650, 32]];
    const hub = HUBS.map(([x, y, z]) => add3(x, y, z, -1, 0));
    hub.forEach(i => { boost[i] = 1; });
    // backbone between hubs: bundles of gently bowed strands [hub, hub, strands]
    const BACK = [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 3, 1], [1, 4, 1], [0, 5, 1], [6, 0, 1], [7, 0, 1], [8, 1, 1], [9, 1, 1]];
    for (const [a, b, m] of BACK) {
      const A = at(hub[a]), B = at(hub[b]), dir = V.norm(V.sub(B, A)), L = V.dist(A, B), steps = Math.max(3, Math.round(L / 0.09));
      for (let s = 0; s < m; s++) {
        const bow = V.mul(turn(dir, Math.PI / 2), (0.03 + 0.12 * r()) * L), h = (r() - 0.5) * 0.2;
        let last = hub[a];
        for (let k = 1; k < steps; k++) {
          const f = k / steps, q = V.add(V.lerp(A, B, f), V.mul(bow, Math.sin(Math.PI * f)));
          last = add3(q[0] + 0.008 * K.gauss(r), q[1] + 0.008 * K.gauss(r), q[2] + 0.008 * K.gauss(r), last, h);
          boost[last] = 0.5;
          if (r() < 0.3) grow(last, turn(dir, 1.1 + 0.5 * r()), 4 + Math.floor(Math.pow(r(), 3) * 60), h);
        }
        E.push(last, hub[b]);
      }
    }
    // spokes from every hub, mostly outwards; each hub's region has its own tint (the first giant burns yellow-white)
    const TINT = [0.12, 0.03, -0.05, -0.08, -0.1, -0.03, -0.1, -0.06, -0.12, -0.07];
    HUBS.forEach(([x, y, z, mass, k], hi) => {
      const out = V.norm([x, y, z]), o = 0.25 + 0.1 * hi;
      for (const m of share(mass, k, 3.2)) {
        const u = K.unit(r);
        grow(hub[hi], norm(u[0] + out[0] * o, u[1] + out[1] * o, u[2] + out[2] * o), m, TINT[hi] + (r() - 0.5) * 0.26);
      }
    });
    let tuftAt = -1, tuftN = 0;
    for (let qi = 0; qi < Q.length && n < MAX; qi++) {
      const [from, d0, m0, h] = Q[qi];
      let p = at(from), d = d0, last = from, m = m0;
      // the hop: one straight link, or for big branches now and then a long curving filament of several nodes
      const fil = m > 14 && r() < 0.4 ? 2 + Math.floor(r() * 5) : 1, sl = hop(m) * (fil > 1 ? 1.8 : 1) / fil;
      for (let s = 0; s < fil && m > 0; s++) {
        if (fil > 1) d = steer(d, p, 0.3, 0.08);
        let q = reach(p, d, sl);
        if (!q) {   // bend back in at the edge
          const o = norm(p[0], p[1], p[2]);
          d = norm(d[0] - 1.3 * o[0], d[1] - 1.3 * o[1], d[2] - 1.3 * o[2]);
          q = reach(p, d, sl);
        }
        if (!q) break;
        const j = add(q, last, h);
        if (j < 0) break;
        last = j; p = q; m--;
        // side branches along a filament (feathers)
        if (s < fil - 1 && m > 8 && r() < 0.6) {
          const k = Math.min(m - 4, 1 + Math.floor(r() * r() * m * 0.3));
          grow(last, turn(d, 0.9 + 0.5 * r()), k, h + (r() - 0.5) * 0.05);
          m -= k;
        }
      }
      if (last === from || m <= 0) continue;
      if (m <= 8) fan(last, d, h, m, 1.25, 0.008, 0.026);   // a brush of leaves
      else if (m < 110 && r() < 0.15) {
        // a dandelion: a tight ball of short spokes
        const c = at(last);
        for (let k = 0; k < m; k++) {
          const u = K.unit(r), v = norm(u[0] + 0.3 * d[0], u[1] + 0.3 * d[1], u[2] + 0.3 * d[2]), l = 0.012 + 0.03 * Math.sqrt(r());
          const x = c[0] + v[0] * l, y = c[1] + v[1] * l, z = c[2] + v[2] * l;
          if (inside(x, y, z)) add3(x, y, z, last, h + 0.04);
        }
        if (m > tuftN) { tuftN = m; tuftAt = last; }
      } else {
        // a fork or, now and then, a star
        const k = Math.min(m, 2 + Math.floor(Math.pow(r(), 3) * 18)), spread = 0.22 + 0.035 * k;
        for (const mi of share(m, k, 2.2)) grow(last, turn(d, spread * Math.sqrt(r())), mi, h + (r() - 0.5) * 0.05);
        if (k > 9) boost[last] = 0.6;
      }
    }
    // a few long cross links between routers in different branches (the internet is not quite a tree)
    cross0 = E.length / 2;
    for (let k = 0, tries = 0; k < 420 && tries < 20000; tries++) {
      const a = Math.floor(r() * n), b = Math.floor(r() * n);
      if (a === b || par[a] < 0 || par[b] < 0) continue;
      const L = V.dist(at(a), at(b));
      if (L < 0.18 || L > 0.95) continue;
      E.push(a, b); k++;
    }
    // how much hangs below each node (children are always created after their parent)
    const w = new Float32Array(n).fill(1);
    for (let i = n - 1; i >= 0; i--) if (par[i] >= 0) w[par[i]] += w[i];
    // growth time: distance from the node's hub along the tree (parents always come first; the giant starts first)
    const tau = new Float32Array(n);
    let tmax = 0;
    hub.forEach((i, k) => { tau[i] = k * 0.05; });
    for (let i = 0; i < n; i++) {
      const j = par[i];
      if (j >= 0) {
        const dx = P[3 * i] - P[3 * j], dy = P[3 * i + 1] - P[3 * j + 1], dz = P[3 * i + 2] - P[3 * j + 2];
        tau[i] = tau[j] + Math.sqrt(dx * dx + dy * dy + dz * dz);
      }
      if (tau[i] > tmax) tmax = tau[i];
    }
    return { n, P, E, cross0, par, hue, boost, w, tau, tmax, hub, tuftAt, at };
  })();

  // --------------------------------------------------------- internet: drawing
  const HOT = [[0, K.rgb('#6e0d06')], [0.14, K.rgb('#b8170a')], [0.32, K.rgb('#ff3812')], [0.52, K.rgb('#ff7a18')],
    [0.72, K.rgb('#ffbf35')], [0.88, K.rgb('#fff09a')], [1, [1, 1, 0.94]]];
  const LUT = new Float32Array(256 * 3);   // the colour ramp, tabulated
  for (let k = 0; k < 256; k++) LUT.set(K.ramp(HOT, k / 255), 3 * k);
  const hot = (out, o, x) => {
    const k = 3 * Math.round(K.clamp(x, 0, 1) * 255);
    out[o] = LUT[k]; out[o + 1] = LUT[k + 1]; out[o + 2] = LUT[k + 2];
  };
  const N = NET.n, NP = NET.P, netX = new Float32Array(N), netW = new Float32Array(N);   // 0 leaf .. 1 hub
  for (let i = 0; i < N; i++) {
    netW[i] = K.clamp(Math.log(NET.w[i]) / Math.log(1800), 0, 1);
    netX[i] = Math.max(NET.boost[i], K.clamp(netW[i] + NET.hue[i], 0, 1));
  }
  // growth time 0..1: part distance, part rank (so the amount on show grows evenly with web_net); rank by counting sort
  const netT = new Float32Array(N), bins = new Int32Array(4097), tq = 4095 / NET.tmax;
  for (let i = 0; i < N; i++) bins[1 + Math.floor(NET.tau[i] * tq)]++;
  for (let k = 1; k <= 4096; k++) bins[k] += bins[k - 1];
  for (let i = 0; i < N; i++) netT[i] = 0.4 * NET.tau[i] / NET.tmax + 0.6 * bins[Math.floor(NET.tau[i] * tq)] / N;
  // growth front; fade as the globe comes in; the globe's radius and how much of the network it hides
  const netU = { uF: { value: 1.06 }, uN: { value: 1 }, uR: { value: 0.1 }, uH: { value: 0 } };
  const ng = K.pointsGeo(N);
  {
    const rr = K.rng(5), col = ng.attributes.aCol.array, sz = ng.attributes.aSize.array, al = ng.attributes.aA.array;
    ng.attributes.position.array.set(NP.subarray(0, 3 * N));
    for (let i = 0; i < N; i++) {
      hot(col, 3 * i, netX[i] + (rr() - 0.5) * 0.06);
      sz[i] = 0.011 + 0.02 * Math.pow(netW[i], 2.6);
      al[i] = 0.6 + 0.35 * netX[i];
    }
    const HS = [0.13, 0.11, 0.05, 0.045, 0.04, 0.04, 0.035, 0.035, 0.03, 0.03];
    NET.hub.forEach((i, k) => { sz[i] = HS[k]; if (k < 2) col.set([1, 0.98, 0.9], 3 * i); else hot(col, 3 * i, 0.84); });
    ng.setAttribute('aT', new THREE.BufferAttribute(netT, 1));
  }
  const netPts = new THREE.Points(ng, K.points(set, {
    uniforms: netU, head: 'attribute float aT; uniform float uF, uN, uR, uH;' + HORIZON,
    vertex: `float on = step(aT, uF), fl = (1.0 - smoothstep(0.0, 0.06, uF - aT)) * on;
  vA *= on * uN; gl_PointSize *= 1.0 + 1.6 * fl; vC = mix(vC, vec3(1.0, 0.96, 0.85), fl * 0.8);
  if (uH > 0.001) vA *= 1.0 - uH * (1.0 - horizon(pos, uR));`,
  }));
  // links grow out from the end that is reached first; trunks carry slow pulses of traffic.
  // A cross link has the same time at both ends: it fades in whole once both of its routers are there.
  const NE = NET.E.length / 2, lg = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(NE * 6), oth = new Float32Array(NE * 6), col = new Float32Array(NE * 6);
    const al = new Float32Array(NE * 2), tt = new Float32Array(NE * 2), to = new Float32Array(NE * 2);
    const dd = new Float32Array(NE * 2), pu = new Float32Array(NE * 2);
    for (let k = 0; k < NE; k++) {
      const a = NET.E[2 * k], b = NET.E[2 * k + 1], cross = k >= NET.cross0, x = cross ? 0.4 * (netX[a] + netX[b]) : netX[b];
      for (let j = 0; j < 3; j++) { pos[6 * k + j] = oth[6 * k + 3 + j] = NP[3 * a + j]; pos[6 * k + 3 + j] = oth[6 * k + j] = NP[3 * b + j]; }
      hot(col, 6 * k, x); hot(col, 6 * k + 3, x);
      al[2 * k] = al[2 * k + 1] = cross ? 0.14 : 0.45 + 0.45 * x;
      if (cross) tt[2 * k] = tt[2 * k + 1] = to[2 * k] = to[2 * k + 1] = Math.max(netT[a], netT[b]);
      else { tt[2 * k] = netT[a]; tt[2 * k + 1] = netT[b]; to[2 * k] = netT[b]; to[2 * k + 1] = netT[a]; }
      dd[2 * k] = NET.tau[a]; dd[2 * k + 1] = NET.tau[b];
      pu[2 * k] = pu[2 * k + 1] = cross ? 0 : K.clamp((x - 0.42) / 0.4, 0, 1);
    }
    lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('aO', new THREE.BufferAttribute(oth, 3));
    lg.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); lg.setAttribute('aA', new THREE.BufferAttribute(al, 1));
    lg.setAttribute('aT', new THREE.BufferAttribute(tt, 1)); lg.setAttribute('aTO', new THREE.BufferAttribute(to, 1));
    lg.setAttribute('aD', new THREE.BufferAttribute(dd, 1)); lg.setAttribute('aP', new THREE.BufferAttribute(pu, 1));
  }
  const netLineMat = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uA: set.uA, uTime: K.U.uTime }, netU),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
attribute vec3 aCol, aO; attribute float aA, aT, aTO, aD, aP;
uniform float uA, uF, uN, uR, uH;
varying vec3 vC; varying float vA, vD, vP;
${HORIZON}
void main() {
  float t0 = min(aT, aTO), t1 = max(aT, aTO), far = step(aTO, aT - 1e-6), whole = 1.0 - step(1e-6, t1 - t0);
  float f = clamp((uF - t0) / max(t1 - t0, 1e-4), 0.0, 1.0), tip = far * (1.0 - smoothstep(0.0, 0.05, uF - t1));
  vec3 pos = mix(position, mix(aO, position, f), far);
  vC = mix(aCol, vec3(1.0, 0.95, 0.8), tip * 0.7);
  vA = aA * uA * uN * step(t0, uF) * (1.0 + tip) * mix(1.0, smoothstep(t0, t0 + 0.03, uF), whole);
  if (uH > 0.001) vA *= 1.0 - uH * (1.0 - horizon(pos, uR));
  vD = aD; vP = aP;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`,
    fragmentShader: `
uniform float uTime;
varying vec3 vC; varying float vA, vD, vP;
void main() {
  if (vA < 0.004) discard;
  float pu = smoothstep(0.93, 1.0, fract(vD * 3.0 - uTime * 0.22)) * vP;
  gl_FragColor = vec4(vC + vec3(0.9, 0.75, 0.45) * pu, vA * (1.0 + 1.5 * pu));
}`,
  });
  set.mats.push(netLineMat);
  const netLines = new THREE.LineSegments(lg, netLineMat);
  const netGroup = new THREE.Group();
  netGroup.add(netLines, netPts);
  set.group.add(netGroup);

  // ================================================================ the globe
  const L0 = -12;   // the longitude that faces +z (the default camera) at spin 0
  const AIR = (s => {
    const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', v = k => AL.indexOf(s[k]) * 64 + AL.indexOf(s[k + 1]);
    const n = s.length / 4, lat = new Float32Array(n), lon = new Float32Array(n);
    for (let i = 0; i < n; i++) { lat[i] = (v(4 * i) - 900) / 10; lon[i] = (v(4 * i + 2) - 1800) / 10; }
    return { n, lat, lon };
  })(airports());
  const ll = (lat, lon) => {
    const a = lat * D2R, b = (lon - L0) * D2R;
    return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
  };
  const NC = AIR.n, U3 = new Float32Array(NC * 3);
  for (let i = 0; i < NC; i++) U3.set(ll(AIR.lat[i], AIR.lon[i]), 3 * i);
  // airports are sorted by number of routes: rank -> routes, by interpolating a few quantiles of the data
  const QR = [[0, 248], [3, 233], [10, 185], [20, 153], [40, 127], [70, 94], [100, 79], [150, 58], [200, 47], [300, 33], [450, 20],
    [600, 13], [800, 9], [1000, 6], [1300, 4], [1600, 3], [2000, 2], [2800, 1], [3213, 1]];
  const size = new Float32Array(NC);
  for (let i = 0, q = 1; i < NC; i++) {
    while (QR[q][0] < i) q++;
    const [r0, d0] = QR[q - 1], [r1, d1] = QR[q];
    size[i] = d0 + (d1 - d0) * (i - r0) / (r1 - r0);
  }
  // ties: everyone knows their nearest neighbours; bigger cities have more and longer ties; a few big pairs far apart
  // (kept in flat arrays: ends ta, tb, kind tk 0 local / 1 regional / 2 long, angle th in radians)
  const TIES = (() => {
    const r = K.rng(2010), CAP = 16000, ta = new Int32Array(CAP), tb = new Int32Array(CAP), tk = new Uint8Array(CAP), th = new Float32Array(CAP);
    let n = 0;
    const dot = (a, b) => U3[3 * a] * U3[3 * b] + U3[3 * a + 1] * U3[3 * b + 1] + U3[3 * a + 2] * U3[3 * b + 2];
    // the pairs already tied, in an open-addressing hash (key a * 4096 + b + 1 with a < b; 0 is empty)
    const HS = 1 << 15, hk = new Int32Array(HS);
    const tie = (a, b, kind) => {
      if (a === b || n >= CAP) return false;
      const key = (a < b ? a * 4096 + b : b * 4096 + a) + 1;
      let h = Math.imul(key, 0x9E3779B1) >>> 17;
      while (hk[h] !== 0) { if (hk[h] === key) return false; h = (h + 1) & (HS - 1); }
      hk[h] = key; ta[n] = a; tb[n] = b; tk[n] = kind; th[n] = Math.acos(K.clamp(dot(a, b), -1, 1)); n++;
      return true;
    };
    // nearest neighbours, found through a grid of cells over the unit sphere's bounding cube
    const G = 0.07, GN = 30, cx = v => Math.min(GN - 1, Math.floor((v + 1.05) / G));
    const head = new Int32Array(GN * GN * GN).fill(-1), next = new Int32Array(NC);
    for (let i = 0; i < NC; i++) {
      const c = (cx(U3[3 * i]) * GN + cx(U3[3 * i + 1])) * GN + cx(U3[3 * i + 2]);
      next[i] = head[c]; head[c] = i;
    }
    // the k best so far (largest dot products first)
    const bd = new Float32Array(8), bi = new Int32Array(8);
    const offer = (j, d, k) => {
      if (d <= bd[k - 1]) return;
      let m = k - 1;
      while (m > 0 && bd[m - 1] < d) { bd[m] = bd[m - 1]; bi[m] = bi[m - 1]; m--; }
      bd[m] = d; bi[m] = j;
    };
    const cos = x => Math.cos(x * D2R), c12 = cos(12), c25 = cos(25);
    for (let i = 0; i < NC; i++) {
      const k = i < 300 ? 7 : i < 1200 ? 5 : 4, x = U3[3 * i], y = U3[3 * i + 1], z = U3[3 * i + 2];
      const X = cx(x), Y = cx(y), Z = cx(z);
      // widen the search box until it holds the k nearest (a box of R cells holds everything within R * G)
      for (let R = 1; R <= 3; R++) {
        bd.fill(-2); bi.fill(-1);
        const a1 = Math.min(GN - 1, X + R), b1 = Math.min(GN - 1, Y + R), c1 = Math.min(GN - 1, Z + R);
        for (let a = Math.max(0, X - R); a <= a1; a++) {
          for (let b = Math.max(0, Y - R); b <= b1; b++) {
            for (let c = Math.max(0, Z - R); c <= c1; c++) {
              for (let j = head[(a * GN + b) * GN + c]; j >= 0; j = next[j]) {
                const d = x * U3[3 * j] + y * U3[3 * j + 1] + z * U3[3 * j + 2];
                if (d > bd[k - 1] && j !== i) offer(j, d, k);
              }
            }
          }
        }
        if (bd[k - 1] >= 1 - (R * G) * (R * G) / 2) break;
      }
      // a lonely city still gets a tie to its nearest neighbour, up to 25 degrees away
      if (bi[0] < 0) for (let j = 0; j < NC; j++) if (j !== i) offer(j, x * U3[3 * j] + y * U3[3 * j + 1] + z * U3[3 * j + 2], 1);
      for (let m = 0; m < k; m++) if (bi[m] >= 0 && bd[m] > (m === 0 ? c25 : c12)) tie(i, bi[m], 0);
    }
    // regional ties: bigger cities to others a few hundred to a few thousand kilometres away
    const c4 = cos(4), c26 = cos(26);
    for (let i = 0; i < 1400; i++) {
      const m = i < 150 ? 4 : i < 500 ? 2 : 1;
      for (let c = 0, tries = 0; c < m && tries < 40; tries++) {
        const j = Math.floor(Math.pow(r(), 1.6) * 2200), d = dot(i, j);
        if (d < c4 && d > c26 && tie(i, j, 1)) c++;
      }
    }
    // long ties between big cities, across oceans
    for (let c = 0, tries = 0; c < 650 && tries < 30000; tries++) {
      const a = Math.floor(Math.pow(r(), 2.2) * 700), b = Math.floor(Math.pow(r(), 2.2) * 700);
      if (dot(a, b) < c26 && tie(a, b, 2)) c++;
    }
    return { n, ta, tb, tk, th };
  })();
  // vertices of every tie: arcs above the surface, higher the longer they are; one shared vertex between segments
  const GT = (() => {
    const r = K.rng(77), NT = TIES.n, { ta, tb, tk, th } = TIES, plan = new Uint8Array(NT);
    let segs = 0;
    for (let k = 0; k < NT; k++) { plan[k] = K.clamp(Math.ceil(th[k] / (3.5 * D2R)), 1, 20); segs += plan[k]; }
    const nv = segs + NT, pos = new Float32Array(nv * 3), tt = new Float32Array(nv), ff = new Float32Array(nv), kk = new Float32Array(nv);
    const idx = new Uint32Array(segs * 2);
    let v = 0, o = 0, tmax = 0;
    for (let k = 0; k < NT; k++) {
      const m = plan[k], a = 3 * ta[k], b = 3 * tb[k], T = th[k], sn = Math.sin(T) || 1e-6, h = 0.004 + 0.2 * Math.pow(T / Math.PI, 1.1);
      // when it starts (regional ties after all the local ones, long ties last), how long it takes to draw out,
      // the glint's phase, which end it starts from
      const s0 = 0.72 * Math.pow(T / Math.PI, 0.55) + 0.1 * r() + (tk[k] === 1 ? 0.18 : 0);
      const dur = 0.05 + 0.3 * T / Math.PI, ph = r() * 10, rev = r() < 0.5;
      for (let s = 0; s <= m; s++, v++) {
        // along the great circle (slerp), lifted into an arc
        const f = s / m, R = 1.003 + h * Math.sin(Math.PI * f), g = rev ? 1 - f : f;
        const u = T < 1e-4 ? 1 - f : Math.sin((1 - f) * T) / sn * R, w = T < 1e-4 ? f : Math.sin(f * T) / sn * R;
        pos[3 * v] = U3[a] * u + U3[b] * w; pos[3 * v + 1] = U3[a + 1] * u + U3[b + 1] * w; pos[3 * v + 2] = U3[a + 2] * u + U3[b + 2] * w;
        tt[v] = s0 + dur * g; ff[v] = g * T * 2 + ph; kk[v] = tk[k];
        if (tt[v] > tmax) tmax = tt[v];
        if (s < m) { idx[o++] = v; idx[o++] = v + 1; }
      }
    }
    for (let i = 0; i < nv; i++) tt[i] /= tmax;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tt, 1));
    g.setAttribute('aF', new THREE.BufferAttribute(ff, 1)); g.setAttribute('aK', new THREE.BufferAttribute(kk, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return { g, segs };
  })();
  // city lights: the airports (bright, real positions), and faint illustrative lights round them:
  // suburbs round the big cities and towns along the shortest ties
  const LIGHTS = (() => {
    const r = K.rng(31), MAXL = 26000, g = K.pointsGeo(MAXL), T = new Float32Array(MAXL), H = new Float32Array(MAXL);
    const P = g.attributes.position.array, C = g.attributes.aCol.array, Sz = g.attributes.aSize.array, A = g.attributes.aA.array;
    let n = 0;
    // a light at (x, y, z) pushed out to radius R: colour c0..c2, size s, alpha a, switch-on time t, h 1 for the glow
    const put = (x, y, z, R, c0, c1, c2, s, a, t, h) => {
      if (n >= MAXL) return;
      const l = R / Math.sqrt(x * x + y * y + z * z);
      P[3 * n] = x * l; P[3 * n + 1] = y * l; P[3 * n + 2] = z * l;
      C[3 * n] = c0; C[3 * n + 1] = c1; C[3 * n + 2] = c2;
      Sz[n] = s; A[n] = a; T[n] = t; H[n] = h; n++;
    };
    for (let i = 0; i < NC; i++) {
      const s = size[i], x = Math.min(1, Math.log(1 + s) / Math.log(250)), ux = U3[3 * i], uy = U3[3 * i + 1], uz = U3[3 * i + 2];
      // the city: bigger, brighter and earlier the more routes it has
      const t0 = 0.25 + 0.45 * (1 - x) * r() + 0.15 * (1 - x);
      put(ux, uy, uz, 1.004, 0.55 + 0.45 * x, 0.7 + 0.3 * x, 1, 0.007 + 0.015 * x * x, 0.55 + 0.45 * x, t0, 0);
      // a faint blue glow that comes up with the ties: where friendships are dense, the map glows
      put(ux, uy, uz, 1.006, 0.14, 0.3, 1, 0.04 + 0.045 * x, 0.11 + 0.15 * x, 0.3 * r(), 1);
      // suburbs, within some tens of kilometres
      const m = Math.round(Math.pow(s, 0.75) * 0.65);
      for (let k = 0; k < m; k++) {
        const sd = (0.0022 + 0.00045 * Math.sqrt(s)) * (0.4 + r());
        const px = ux + sd * K.gauss(r), py = uy + sd * K.gauss(r), pz = uz + sd * K.gauss(r);
        put(px, py, pz, 1.004, 0.62, 0.75, 1, 0.005 + 0.004 * r(), 0.35 + 0.3 * r(), 0.35 + 0.55 * r(), 0);
      }
    }
    // towns along the shortest ties (up to 3 degrees), close to the line between the two cities
    for (let t = 0; t < TIES.n; t++) {
      const a = 3 * TIES.ta[t], b = 3 * TIES.tb[t], th = TIES.th[t];
      if (TIES.tk[t] !== 0 || th > 3 * D2R) continue;
      const m = Math.floor(th / (0.5 * D2R) * r()), sd = th * 0.04;
      for (let k = 0; k < m; k++) {
        const f = r(), e = 1 - f;
        const px = U3[a] * e + U3[b] * f + sd * K.gauss(r), py = U3[a + 1] * e + U3[b + 1] * f + sd * K.gauss(r);
        const pz = U3[a + 2] * e + U3[b + 2] * f + sd * K.gauss(r);
        put(px, py, pz, 1.004, 0.5, 0.65, 1, 0.0045 + 0.003 * r(), 0.3 + 0.3 * r(), 0.45 + 0.5 * r(), 0);
      }
    }
    g.setAttribute('aT', new THREE.BufferAttribute(T, 1)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1));
    g.setDrawRange(0, n);
    return g;
  })();
  const globeU = { uG: { value: 1 }, uL: { value: 1 }, uF: { value: 1 } };
  const globe = new THREE.Group();
  set.group.add(globe);
  // the dark sea: drawn first; it writes depth only when nearly opaque, to hide other sets behind the globe
  // (its own far side and the network inside are hidden by horizon() in their shaders)
  const seaMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uG: globeU.uG },
    transparent: true, depthWrite: true,
    vertexShader: `varying vec3 vN, vW;
void main() {
  vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `uniform float uA, uG; varying vec3 vN, vW;
void main() {
  float f = 1.0 - max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0);
  gl_FragColor = vec4(mix(vec3(0.008, 0.016, 0.04), vec3(0.035, 0.075, 0.22), pow(f, 3.0)), uA * uG);
}`,
  });
  set.mats.push(seaMat);
  const sea = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), seaMat);
  sea.renderOrder = -2;
  // the atmosphere: front faces only, so nothing changes when the sea starts or stops writing depth
  const haloMat = K.rim(set, { color: '#3d6dff', a0: 0, a1: 0.34 });
  haloMat.side = THREE.FrontSide;
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.03, 72, 48), haloMat);
  halo.renderOrder = -1;
  // the lights skip the depth test: horizon() hides the far side, and glow sprites are not cut by the curved sea
  const lightMat = K.points(set, {
    uniforms: globeU, head: 'attribute float aT, aH; uniform float uL, uF;' + HORIZON,
    vertex: `float on = mix(smoothstep(aT, aT + 0.08, uL), smoothstep(aT, aT + 0.3, uF) * smoothstep(0.25, 0.4, uL), aH);
  vA *= on * (0.85 + 0.15 * sin(uTime * 1.7 + aT * 517.0) * (1.0 - aH)) * horizon(pos, 1.0); gl_PointSize *= 0.5 + 0.5 * on;`,
  });
  lightMat.depthTest = false;
  const lights = new THREE.Points(LIGHTS, lightMat);
  const tieMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uTime: K.U.uTime, uF: globeU.uF, uG: globeU.uG },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
attribute float aT, aF, aK;
uniform float uA, uF, uG;
varying vec3 vC; varying float vA, vF, vP;
${HORIZON}
void main() {
  // kinds: 0 local, 1 regional, 2 long (these carry travelling glints)
  vC = aK < 0.5 ? vec3(0.3, 0.5, 1.0) : aK < 1.5 ? vec3(0.26, 0.45, 1.0) : vec3(0.24, 0.42, 1.0);
  vF = aF; vP = step(1.5, aK);
  vA = (aK < 0.5 ? 0.42 : aK < 1.5 ? 0.26 : 0.17) * uA * uG * smoothstep(aT - 0.03, aT, uF) * horizon(position, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
uniform float uTime;
varying vec3 vC; varying float vA, vF, vP;
void main() {
  if (vA < 0.004) discard;
  float pu = smoothstep(0.96, 1.0, fract(vF - uTime * 0.12)) * vP;
  gl_FragColor = vec4(vC + vec3(0.6, 0.7, 0.8) * pu, vA * (1.0 + 2.0 * pu));
}`,
  });
  set.mats.push(tieMat);
  const ties = new THREE.LineSegments(GT.g, tieMat);
  globe.add(sea, halo, ties, lights);
  // where the camera is, in the set's own coordinates (for labels on the far side of the globe)
  const camL = new THREE.Vector3(0, 0, 10);
  sea.onBeforeRender = (rd, sc, cam) => { camL.setFromMatrixPosition(cam.matrixWorld); set.group.worldToLocal(camL); };

  // ================================================================ anchors, views, controls
  // a point on the full-size globe, turned with it (the anchors ignore the brief growth, so camera targets stay put)
  const spun = p => { const a = live.spin * TAU, c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const onGlobe = (lat, lon, h = 0.01) => () => spun(V.mul(ll(lat, lon), 1 + h));
  // 0 behind the globe's horizon as seen from the camera, 1 well in front of it
  const facing = p => {
    const l = camL.length() || 1, pl = Math.hypot(p[0], p[1], p[2]) || 1;
    return K.prog((p[0] * camL.x + p[1] * camL.y + p[2] * camL.z) / (l * pl) - live.scale / l, 0.02, 0.2);
  };
  const PLACES = { europe: [50, 10], americas: [39, -90], asia: [33, 108] };
  const anchors = {
    hub: NET.at(NET.hub[0]), hub2: NET.at(NET.hub[1]), tuft: NET.at(Math.max(0, NET.tuftAt)),   // the giants and the biggest dandelion
    globe: [0, 0, 0], europe: onGlobe(...PLACES.europe), americas: onGlobe(...PLACES.americas), asia: onGlobe(...PLACES.asia),
    // the top of a tie across the North Atlantic (London to New York)
    atlantic: () => spun(V.mul(V.norm(V.add(ll(51.5, -0.1), ll(40.7, -74))), 1.06)),
  };
  const place = (k, cls) => ({ text: [k[0].toUpperCase() + k.slice(1), ''], at: k, cls,
    alpha: S => K.prog(S.web_globe, 0.6, 1) * K.prog(S.web_ties, 0.1, 0.22) * facing(anchors[k]()) });
  let local = 0;
  for (let t = 0; t < TIES.n; t++) if (TIES.th[t] < 1000 / 6371) local++;
  // explore: c.t restarts whenever a control changes. A change of Ties alone keeps the view up and only moves the
  // ties (Local only: back to the local ones; All: on from there); a change of View, or reopening, replays the growth.
  let xView = '', xTies = '', xT = 0, xKeep = false;

  return Object.assign(set, {
    params: { web_a: 1, web_net: 1, web_globe: 0, web_ties: 0, web_spin: 0 },
    update(S, t) {
      // the dark globe grows out of the internet's core and swallows what is left of it, turns opaque early,
      // lights up city by city, then the ties spread from the local ones to the long arcs
      const g = S.web_globe, ga = K.prog(g, 0, 0.2), gs = 0.1 + 0.9 * K.prog(g, 0, 0.6);
      netU.uF.value = S.web_net * 1.08 - 0.02;
      netU.uN.value = 1 - K.smooth(Math.min(1, g * 1.4));
      netU.uR.value = gs; netU.uH.value = g > 0.002 ? ga : 0;
      netGroup.visible = S.web_net > 0.001 && netU.uN.value > 0.003;
      globe.visible = g > 0.002;
      globeU.uG.value = ga; globeU.uL.value = g * 1.1 - 0.02; globeU.uF.value = S.web_ties * 1.06 - 0.03;
      seaMat.depthWrite = ga * set.uA.value > 0.97;
      haloMat.uniforms.uK.value = ga;
      live.spin = S.web_spin; live.scale = gs;
      globe.rotation.y = S.web_spin * TAU;
      globe.scale.setScalar(live.scale);
    },
    anchors,
    labels: [place('europe', 'cyn'), place('americas', 'cyn'), place('asia', 'cyn')],
    cam: {
      default: [-18, 12, 3.4, 0, 0, 0], net: [-18, 12, 3.4, 0, 0, 0],
      hub: [-30, 14, 1.5, ...NET.at(NET.hub[0]).map(x => Math.round(x * 1000) / 1000)],
      globe: [0, 24, 4.1, 0, 0, 0],
      europe: [(10 - L0) + 4, 38, 1.9, ...V.mul(ll(46, 10), 0.7)],
    },
    controls: [
      { key: 'view', label: 'View', options: [['net', 'Internet'], ['globe', 'Friendships']] },
      { key: 'ties', label: 'Ties', options: [['all', 'All'], ['local', 'Local only']] },
    ],
    explore(c) {
      if (c.view !== xView) xKeep = false;
      else if (c.t < xT) xKeep = c.ties !== xTies;
      xView = c.view; xTies = c.ties; xT = c.t;
      if (c.view !== 'globe') return { web_net: xKeep ? 1 : K.prog(c.t, 0, 6), web_globe: 0, web_ties: 0, web_spin: 0 };
      // local ties are drawn first: stopping at 0.24 shows them alone (and that most ties are local)
      const ties = c.ties === 'local' ? (xKeep ? 0.24 : Math.min(0.24, K.prog(c.t, 1, 7)))
        : xKeep ? 0.24 + 0.76 * K.prog(c.t, 0, 4) : K.prog(c.t, 1, 7);
      return { web_net: 0, web_globe: xKeep ? 1 : K.prog(c.t, 0, 1.5), web_ties: ties, web_spin: 0 };
    },
    // numbers for the story text
    netNodes: NET.n, netLinks: NET.E.length / 2, cities: NC, tieCount: TIES.n, localShare: local / TIES.n,
  });

  // lat/lon of the 3,214 airports, 4 characters each (see airports_decoder.js), in the airports story's order
  function airports() {
    return 'WPc4V4deVuciUegoTUO8UoOZUVuWVod+TNM+WuiDSBkyWHcDUTLxSwNPWEcGUhcdUmeCUaQmUZbkWBc1UbQiWLcKS7vKTXJoWabxWFdMU5PsRut1WabJW0h+TkPfVleuSGPlVfdeUqPHRjt7TtKJT7v5VFNkUJQBUQcjXZe7OSsYUTQYWweHVrcgQNr4TzbbSBkMVMdfXag3OgsBWSeNRdiQS2sYT8JAT/f3TqyEXdd3UsRCUIatSgPbR/vEVSdFUdgtSioLSJPnUDcCVLQnR/sNRGMpV5eXWBdPVfJBTSa8KaU3UcKoUJQGTSKoR4krW0bmXfgCU5dQStsyWcdsWLcEIxzwScZiTdtIRDnhU2c8Rmt6V9c1SbZuWRb3SxhCRWOjJ/gjVrdkVNdpR+jbSBkzTEhlQVvCWOfaVefJVNc7TreZVwI4UmObPeiMOzQjTox+WGbtVLeEWwh9UMQJSyu8PfPuSet0UcQlR5ulWQePScPPVCgNW9f4S8vFN3h5VgdTW7loT1g8U5dwS4t+TzcoVBd5NHszT2a4WHc+WzbcTlgEV8g9UhaxUkvbUIOAJy0DT1duWDKUVzcdUJcWVMv3VMI+SmaAUKvHWUb7TcxQSojoTLJ0Uhm9UPcDTBhwUiPWMMQFV0dGVcb4Tdt6ShZ9ThhYILywUZfuU7pzRwlPTButTvu8PwszRZDdV5fOWqpDVEfTWRdpWfb3UdeXTwghULueKeUxIS3cUmeGT7efKgVYUnckSkPcVEcBStNPWqb3TAa4Q8R0Xfc8QPr2SNs0WZbsQ+RcTtOlULO5SNj6SHu1WkfBV4dRU4cWPuRqRYsqT+tuWmgFUDgYU2oKTWhrLlUpIqTAUVhSTmkIRmtCWXdgPGcpUNNVR6iVThxgSyM3Uue/MtuISLkCUfewPMonR9kwIoS/RRL/SAtUWfggI2REUvfyQ7tOT1ucQIoRUSuUWxdkUQfPTnf6UZj9TulcSwOBUCeLTrP0UNdjRLtZSluPMreMQGoqRit4R+QBSuvHWIdFTUnjJFuQPoO+T6bNVNeCWZKYUdtmRmu8R9moUZPmU3erXRdARnp9UwyRTUwhWHcJTkwRU1brLAVQTCudUROpVGiQT9JCXWd0SrMvXoEsRyqQYEYmS/nwUDuDQ4SRTpkJWCnTTTv5UUPLUWjERqPQTxsUVLdlUddnSNPWSbvBVFSNTRKsQXZZXFeDPVrfV+cnTiOESGMfVzd3MmzIQKONTJJ2UadbUFm4SZpeXQexSKwFSbPNX/d1WDexO8cGO/uRLby6TLZgVwbyT0gXUyOZWKazLVEwWMc0Q8RPT6JFMDWJXUdvUFssRgt2XAbyWnbKPrvgU8vxTzgoWHdUW2qlQ9P9QtrJUHJIVIdVWGeCSPrzOunnTtdwJYUIXWgAT/eFVNepV9fHK4lJInxxUndgUnQxKYU1RArmU6d4SUhaWPscS1PXUTcyWTavM6twVpdUWRfXVJQTQBRMVZgpTfhNQfjCUljKODP4KFUcTNNATXd0LS32RwuVSrkWTLeMU9eiTiLePedRQvSeUudnQghOTVPzTocCSPPnR3u+UCOvWCb6NRu0VKd1T6vGV3M8SzaqXkC2IwfCM/iQUznxTgxSVSeZTmM4VfiXUxa0RsK/UofgTVJtUJeqO5bhT5gdHR3FPqoEWGbnOsdpVkduQWN/Wwj1RVDsWvbaReQ1PuSjRTLsVieKLIjjLT2bHn3cTUOlUxP1TNPoPEcgQktCMIwlTujANYeiUxOxThPSS5gxV8g5VpxQWbj+U4cwOvt8UhNJO5rzQKsWY9fFXxwaVYQ+UwQmUbe8QHS1P+RWUPtTOEhMV/bmRFPaXGd/QLywNuPpMm1JQ3QIWqf5UWnBT1QOWQewUlQ+T7QDSchgQ7R+XAmVR/vIWmk3S/u8TxsEQEjKU3iYN2UjWmbNVme0PzoALoTXVYf1OnQMTDu2WDeSYMFBVsdZNeWHR8uqLrglNmSwPCQWSRPUMzWrUzP/KfVYUifNTuNJStunTZugTjteV5NxX1KQRrneUatUWAb2OPsZUjNfVAdgNwg1TfNuLfReT+cAT9YHTYnTUufaTWJ7U7kHU2biShZlPZoJTqPAQBa5U4J+UTO+TXbWUfQnOJdmPCcVV2f4S+sfU+i3RKRGUgcUQrYjUzQPTFKzQ4sKTzbLRbtNXWe7YleYQzOVVybuW2i+TMkPTem8T0bwPuOxSpqVKBhOWfawYJCSWqnlTZJwQAb5P4sgQZYdQfOZUByJU2wyS9jwN3uZO1uFWtlvTtPpLRg/TjuoUxQ+PxSIVFeTUPJaWIcPUXQcVis0TvNZS2tjSpu4W/drTRjCU3b5QlYjJcg/TCLgT8v8SnKyP4i4M2tYOTtYUAO6TeutR2tOJq0HUangYhCuQ+Q1QnShKzkzTFPcU6e/Kje3VoOLTKu1U4PuVgT5RYtYT+fZSYs2VOLLSUk8VZdTTaJoNaehVliBSntYVhdnJvUjPaaESJqcTWuvT9M6OUsVXMHGTWJrUWQIWveOIoTYP9eeTibqOpd8VUg7K+VRQ+nrU5RJKxUqXpnmLQ4COjsAUsfJTpbNVOfdQNSnLUSRTSu6Q6izUAlQTFfTVpbcUugbUdPaRjqeUnNzTvtzUtdgJLSGUILxTvdKT0JbQWSmWNdVQenqVaeiLeUcXDbgUcQtT6gGNih7TwgHRJDwXSbrTCwjRgDPSlsmOUvpUzOLWBdCTNwbY5pxS1OgV5fkUBjWQROgVOePRqPaN3h4V4JeX4NvWVRrWZSsT2hpX2dFNfwJU4eOKITJRWMRVBQtTXPdU0cfK3TlUqutSjLkMEjNSLi+VZNASOP1UeO0VgJxXWc8WhbaQGn1WpfWUAx3SHuEVPcUMsuTTqd0UjN/NKWmYZoFV0udU4bMUbOHQnOnLp2QQby5RFMkXqf0LEzEPkrxWKs6VsjEYCRaXJRcV6RxUbQWUPQeQdiNM/s8VsI/WebqU1cqUsm/UEPYRROjNqyFVohnQgSjPLvxVEcNV+h2U9I4UjdjU4NBTNuNKl2JZHf1NKyrTcw5Vwu2RUQNV3hzTeOkWMt1K1x7THODRgr4TluUTwxcUqixNCzDSQoxQ9RXTftsNciUULgSRsLhQLceXmoFTEjEQ7ZoUenUKo2GTgb1NUd/UseWUJfYKwDKTZbFQXj2Vlb3T5PoUlOpNVkzT5NiTJnwM+tYOqdfRbidLHUmVZybU0geRENGK5V1SZukTGtrV8LxWDNeWOLdNGiQW3dyQCPXMWWVXPDqZAfyXsDNKWxDTmPPTISBLRvOUZOPRlP5SltkTiO0T2eaPkaAQcu+PsQVWbb+TkhXPCQUR6PWUyPDKOgLP8SeYGUDWXdKPjjBXmm7TwhzPwvRTojNSQn+SpucO1hEP9ddSNkkP5vQT3fkXKdZTVMOV+c+VmeWVSb8NOUdPuQ7RdrII8RYP9OqKZUAOYjNRVOHSynSTWw3RXofWTcVTgxDWIdeNnsfVTJhT5j4VIeaYemiNqVOT9gVRGRGUIX5U4vOSzmlTexQZBgyQ4NoQ1pIS4tEWtP+R1iFWfI9VrI2Ulb+T0dWRdMJLtiRS2ubVTjoU/OTPsjJNiuESVsnQJZiLgEbHpRAZNDoS2jlVOKxLWRyXViEPyoKR8LVUVt3UBfVYxevMQgbPFTCVfKuVbkOWpdbMRi5SKM4SvvQSivGVcgcKETnLwWCR4viVYwhPCsHTDwrX7dWWuHjQhOkKbUJL6haRLsGSFhPTDMKNQy6MlWiUsI7RLMWVZKTWwkRMCgnTOtuYTnfO7TgOJr+NZz8U9MBHUR7PCagRYo5Q3SURMQSYiUNQQSmSiZWWcedLwR/XhfnS0O9Sgh2UeiWUklmUEtQTzuvSksdYvHRW7KwVRSBSrlpVwdSUhRLTkMPKaRIYKifTBn0UhQTSacGPxQcROpiK+hlVERYPpSBYTeCP9RdLgWBIjzcVOcoUBP4TALgG6RlT7usWCd2UYnWYLDnRwQRULLLTvhLTxuAUmyITBdFUwqxPDozRnn+URQUVdd5SrtIM9WrPVrmV1nlWOapY9gzTMwlMevdK1uYUwO6R1K4U1a0SZkoWEfrVBwYZKgeSNQFX1t8X3dRTyJGK8fyS4suQwSWTlxhTDc+PePsREMwK4uqNptlMCidPXSUU/JNLvFDGARTPOxJTcJaObtoXtkFK0UaQxSVURmmQuklRjMXRlPpN7wpSWPPNsTkTYn0QNjBTaxELjhYNRVcUsfDLPj2TzxkSEL+SIl+YCfTPqRhSDpFWKiQLaelQsYNW9ebTnw8WHP0UxwXWKNcVWPgWyM1VqPaVqReSClkHC2fQsMjR/siUbyHL6BQLhQ8UIhrSTg+UQyCTDknRFRPTmJhVYMZZGgxLnhmV8wCOjtyUkioVGcXZJgqVCdUL9Q5S7s6MJj1SartUwduS0OuMu0zQ8SDUqQHVudHVnKRXsc6T1koVkM8TubTStPRT4biMz0pT2h/SWipWfeWPJr0VWKoSLhFUFXpYVDtUzPzTuyETbP9R8qzNNUtK3RKSPp7Y4UJM8V/UDgNS3uhTNsVUlplUdf+UbjXU0cIWqbAPDrtYTflSFLFXbb7HlzILSgKNvzKSKMyYWeMN7xFKwzcY0hQS3OWYceXMx0tOut/Tiv4R4uRX8n5V8bWI8z2Lj2SJ3UiQuNBTTwtXpmEP7ZsSEpbVDQpSWqGXHk4UzeFUvclSWkXT3QLVWcLQbsqHmQtHx3kMmVyPlusFyRERSMeWKkzSIMyUqONLdEdWfeDI7SoPYvmWIjVZCE7TJNeVHhcSZm4YYeFQ1SAQISlUjQjXKbJP0SoLB2kRjM1SbtNNiSBQqNmKsSBRoc/OlugVecPOvulXoVCV4pBYDDALPgKUqayQ/spUMfsS1OnOViZVnRCVwTKWeOFVlR5VlP+W2JRUyPdXjHBRpMFQ0MRWXNjWdqaV7lEY5epTmgYLNRJMiGaQ6SRUqOxPwvWOwfBUSmNJEyPSqnVTzc7NjgtTxNkTqdHQDtBQ9RpW4sBS1N5SlkEO0T8IUQtLh2XWsCtSWK+VwcEKjRXTzwDNHUUSaM5J8y/P8tMRcPZR1LzSXq+T/iaVYNuSFrzUxnRUWq8G52uVLczSDQJI6geTytQHXRBUAOdYBmjUGiRXxa/TiPzNnwzUPXRU6c0UMvxYeFcXbzrYjfYTIcuQtiyNHy2PIjjT7iNNzgsS0ONVBOXQkjwTIspW7eITal2RUrQVSvMIJ3hUOyLQYi2XydFK4zaUEPOLdEiR0vIWccFU3KnNeQrTLn0RtpdP4qnUTrfUFsISruOXjU8J+UgTkgNVJwoS/mbSzlCUPoATvfuYNC9VWeXR4uoVrfcYNDfVDmYWedzP8iOKayrJZRAR4rhVUJ2UTgEPL25U3O/X6D0UwjlTlbqVnMTLVEuIuyVT4ieKGg/WaNyUiRGNshRRwu0TzmoOtuEUpwEVcvfMsGOL/jrXWbwHn3MVLfEO0QTJqT9NustWY05N7u3IwgIVEdvODtOU2cEMtSJYctoRGh8Tuc9VAchUBelYFYtUds9SEhiXuC7UdP+VwdPO/ulX1e2TfdzUUu1YyeeKLR5M5tcXodPUSOHLGR7TykcUFI8TrwPKwAxR9rhO6sPVVf8RRrvUAnCTib6TXdZW4pcUkPCTxPQPwobJxz3K+UoYAkiNHyNFgRdQysMUFi5XFfALvVvOuQoYUB3Lqj5USs0NgylJ1T5WgN6VVO7WfOIVvReYHNHY3LtVPRvV2NpU0PpVLQqSat/WoRsWePzUhPhXNP7XdQDV1InXcKoYRIUXPNbYGPGPJvNRDLyR1QfR+qfVGh+S0jqYjDdRPioUeIvXGETRxs2YeESS9NrIqRcSUoUTSPUL0FRRyqmU5yZLuj/R0hQNkT+L/yRM8UmSLsrKIwmR4kpUbnbT/ijG5Q7LSgEVfJBJhgPPLQsUqQQHl3TRMiyIBSaRtoNNtgoJk0IVFe1PhPSPoRSTgdBO7rCYhEdNO0TK8gmOUg2Hqy5WXe8KKTxKrVrRMrvKfVjMWRYUNPmRaP+K1yFVluDUxLfM7WhPTQzL6yfVEOHJgUIRJPpMpygU4cfUUvjSwnJMvvvPkirR3dnVac+P6tELRx0VqbzKmTjPavZT4LTWfCHQ0jEOIhoTQNoYKCxX4CbPFdUURiTUpPmJvT9KiezUUikOOPsSshmSUaEUlRCOJgFTzLOVYTWGNQ4TXdtTcdgUEyEN9nkVALpRaRBJpTqPBvrSBQNKVzwYKCqPheOMJxgUCfeUeMxIwfoS7M2L4xdMdznSAl3HYzLNNzoSBj3LPGHXrCLTQwfYYEBZKgMUlRJKDTnW8kfKVhqN/2NSVchLH2lLBVfTqs8Mc1bMEyhV3bJUtQLRJD6RzqYS3oITZoQR9qqJ0UFYzT4V8vhYiTvPhi1T9gQT2gVUfvDKmUeLpRKSmutYHDVT7h6TUxBNJfpM70wJQvHXrDFV6eJNgxBLmwPXbCgTcjgXxCnWYmEUImbUai3YRCHOqsQUyyqNqzsXNj2Pb2VXbCoXaC2UAhOUXPuO5uJJJ0/SyNwK02QZBgCYueQSLtkTneGLl2aUdNARUDnXmghSXMlT4gUP6RLUEiHULO8O1uKLgEWOEe/KlVmTHOoXdfPITzjRYDlTJNwU7yqR8vtMLxGUIipL72VNEygTKKINkiZSCrWNixTUtlcRVZeXVbuJi2XYokbMEemH53xH+3WH/ReYLDbUVmUXxmYODh6RYq9TgQAYhDnWVvQNAUKT9jLLdx4XhCVX8eZV1e9YJd8YNgGRoaLRSM5MwQeT1KuVAMdUGXsW0fbV8oqMdUkPK02T0eAMszTXrfiXWbrPqsYJK0BOJQLUWKrWOoLQQtAMhRhMy0wYLD1JbTvUkLFKazpIH3rU7NrKkEeYMd4SgnHToLjTkJSVOf5JzRIXvCQLveQYKfbYhDkYIC8L62TLZj6Y+faLxe5Xac9LSSQVHitL1j+YuebLc4JNPyMLtE+NXxhNKyeNQskLzFeKai9UzdGOIdLTDf3L/2KNDQMIL3qOS3MOMwCKaExVDOwLdABMrGVMnGPLRh5O9QKLh2bWEkLXdmQPfrnWmkYNpyNXrCQM407USh5ZEg+PpspSaZVRxZpKohpXYeuN7r0MAAmWVOLRvthKeebScsGU7uQL0FTPiO/VrNiWGTXV4IjWGTMYqKJX+N9XnNbW0ObWIOZWnMPWcP/VeSeY6PWZIJuYyNKWNNZV9S0XkKCWES9V/JUXcRMWrS4WFPiV2QfV6SeWRNmXVRQWgMVWOKVUrPKV2NYVtTmVJR1W5PwWpSyW5QLYdOqVmP0WTNbWWOeV0KCXyNqWlICWoIQXQI+VTSRY8NgH4QtL22UWVN3QqsgR3k0LAUyIbzGVfdoV1byT9iJUDjsU+cOW3eJKGTkTkbiUpMEZGDILIDKK8DbSuiZURi2R2fxYtEbUhorXkP7RNqpInuiT6LlPAiAUfvVUXP5PCr0VHPEPSQJSfjVSshmNih2U8QQKxUQUMLbSgwZPohiZFDiVFM9U7c5LE2oUdgMOxQSRkQkLsFOQSiMWapLOpuLKYy1SNksRjnkXDa+KRx7UmP2UJieI2zhN4xZP4h9UJbEYYC9KQy2NdsHT+PdXgejMvurK/1tOCfZOKgvPDdAP0bdS2rTIzuKKfx/MLVGVUNbUcN5SHM6P1j0OXdqZBFsLTx7KBx6PevvKoSMVSr3NMeCRJQ2O2dcMHePJlUaMxUbUwMBXhFZUmIuWYbqYUFgJ4ULWqa1JV0DUju8PjPPNB0kYeFrTrnWS2NERFL8LTUiJsy4Q/NyUUOVVBLGUINuU/f3RoQiQAZhW1jiNnPyURXROYDjXeCdWNIHUgLwWtI5SoPdPYPQSlmMJCzWT+MgVffgUSOPSyoWPhvZVYMERTnNN0sUXSDXLI2iSHqyT+gxVYvrYZCsO4njTDnNUgPzYL35VhmtU2b2WvdeLvyQXeC0XKDiS2clMsvJXUbsIzvKU2tpVrI7S+anXxeYTjQGLkFXNeXEUiPpT4yEHzzQPtO6VpI6Mz1EQtOFKwgbTlNYLB2uKKjeTLwQYCBTQBh+Iuy9IB38PUovOLnmPbPIPVhiKdHDL2VdTwq8MPUdXMG7OKvVTgsKZFflPHnkQen3XyDKKQg/V6wBTMhmXceQURP/TGPhTjwJSWtRR8onKBgfXJG+XUG9TdNlRUszTNcpTvNlQos9QiNFKH0BSLtMSddoYiDEOwQZRWQnUUi/VOOXVqNiJ0LCTMKEYWFnOggcVmL8G02bYygaSCo5PmoVRLn6KtVYU4K1Q+RMK1yRSLnjXwUXRWDpUqPvPRh4XGeVRsopXdVEXlU7ZHT5UXP0YST3TygQKQR9ZcTXX0gJMeg/NbvQOJniOXnnLF3+WtplYWf+RZrsWWNoWWOFJkgAODhjQpsMXcCrLnFLXDEEW7erNngLH1ynK31zYBfvNOgWX6ClWZnATswWX7e6YqfTWvmWO61mXWeNWGdmTmgVTWJsNytUYpgBPJuYYpCaTjv8LpySTMfkNuihL/VWMvu3T2MWLf4JSxNkUSPLViwSU4Q1NaRNOmuIQIvdOluEUIjwXhVAUqJHLe2aLr2YNcPuOjhsXMelLf2WVibmU7N3N7P2J5egVQdhI3RwNLw3T/PkRJPnYKfDaTejSpq3TLPEJ60DIJTIILyxMlerILyIUQPpQAriULNBKmUVMZ0ASVmxNHf0LnjYToOPOhtpLeFrSdPiM1tvXvC0PDacWlb6TuxrUcQgLdVSMuvOK5jDKnzRLUf6P7vMF+TAWalUL9UmVUOePsOuN2hmS2j0UbyOPcQSPmSRTkcKORRKPteXLvE5XmeZIdzlRkQuXgCJUchrUMjPaLRSUIhhLQfNPOeQTFopXhCZMY1hRAr4PoOwWeptIpzBTzkLLTyLZCEiRIrKN/QGOsuHR5jEJmetUjhJMNTcXUeeUrQ5YgC+NzTaWEclU2IuT9OgPWveVjhpS5bDXqExPSvbRdnBLg2bPtRfPCRlOrRhInThUpgBV4elMGRUQdPCVIcQO2dOQsrzYlfvPZPHXjC2I5zSNut7PePFLJU3KmUGWom8K3zWHr3eQ4RuW8HXOSQDVXJ1S+m/SNsCIAQyWQIWO6dQO8dCS5ijL0RlM0UUO+sOYneBFqRjVMOJR4p+J7zYU8eGKiEQMh1cW3ehQSy0IWSFTgwEPKQ5Iyu6KVFDT1kDQ1SQUDQVXudFTFhkQ5SSJszWT2KZXXG/U4yyUDPzYbCLQzjfW/G+KcU9UHXuUKf9WhjMSEMXT2YMPzQiThJTQqYVXABiQ9q3TbK8XUbuSGqBQ3OYJtTnS7euVMNbPQQ4W6BnRXnfPmvvWTOTYBBfOaQcMIeyLf2TM0wpMQUNNHeEP0vqQYNsQHtNLQRJKx2WTlcXNps+PPz2YQCJMmuwPFQ6T5mpPlO2YUB5N5QARaLwJFz9NEfYTbwVTobTIB3pTbOQNeUXQRreXeeKTINOJIRcOJh/TXwpQdshR6nrQQtKVDhYSNiFXjuEJ6yrWjjqRGMMS+h9YYlGTowWP9u5JofdQDr6K22KX7fiQetHPbsyQzsyHrSSYiFQMjfUYKewPaQ7Q9SEYnmIUlbYQ5R6L/hpWObBIkzLXNbpKkyfVKySYLCmXjC0KGybIe3YW5HcXWbrXPDmYoCqTNlZMcspVscyWbOSNtP7R3kWRbQ9WRIjZeO2WJNyXXGTPjxtWVPQVvIxVxJwVkRxZFRbWxJWWOPXYaICVsSDV7SMW4NVWvSuX0P9U8o1ZbP8VpS/U3PkWOOZWWP0WJQPXOJ0XNJeWHOCV2SFXQKxXnRQWsJjVSSwWWI/ZvNSWiS/ZUIkYGQLXPRMTLKOY0PcXsQ5YQI2WOJEYZR3VuJAVUPuVyPPXyQTV/IOSVsWVgR3WOP3YNIgT8skQCZlWPPXWAS6HuQtWfNuV/S2WcSHVip5QmkSTIMjMXyZVLMwRkhES/O+N+Q0TAM8S7lvWLAiYVZTMhTXTulIVod1XDHGPwnaTYPHYUfJWOA6W9ECUuNsVRJpVNcKWEc1L7QrX3DGUSg5SKPWKqUnYtFYJTz0VSfdNqh9MnQAR6QTMr1SPLRFU/ROX3CZVFcgK62qIIytQWjcMBQiVhfzN6STKLz7SOp5Y3fBOaueUnL8QcsRVBRcRtnBSZpURenaSFPvSNpxT7lFVfNTOsuMN3hGUGOGRacRPaRKVFo/SwNcS9PZVwevW+a+PCQCR/roRRvMVQKjOqQGNNvSOgSpMFSvN0UQSXpKU1evNrw+SnlRKwTURoqPVVd5PgskPCSUWubPTBbxPMviMKrQT9KdJDxBT5LKT4OIPhvnXsDQUSJFL8hOVTO7NAPqNbSRM9P3PvrqZGzPUVgQTPJzVlI1LGTHMnURNIyyVcOTVAglTHL1ZHYmUIK/HzRBJixLRKN/Q7R7QBvmTJO3YOhtJmR3Q9OVPtSHRxMqRbqgVxI5P9vlVRRFYz1VQtvKP2RPM4QwPhQXUsN9LUveSprxSkouTGoDS9OyVdc7RasOU4scW5bqVycKHozAPbPELZ2bVeJWVFN1UQgWUQLbQLfpYRZ4PKQmSKh1UcKCMMxUQMgFTTdMXKG1KYzSXiEgSztPNCRNVNOhVUjDNiPoQzSSO5Q0R/k7OUQUTjKrTaPrJ+TCNJgtUKNLMv4IRrtzL1ATRNQYUcjlT/MZTsKnO/i8VbLwVCiEJkuDJa0CTINVVmLeSAdtTrnvQpOtTTN6WLbyOkfOScZcSPpLKGUFOeP9OAOBULXwTTOSUFLbLHVkSLoWMYR7TPx+ThjuUZLYRFrcVeNoMayXHZ22YWefRUDwTLMAXZEdVAMyMrhXT2onOahEMhQOVkqcUhQvVpK+WsHYYmpqPnv0XEiaPOcwLTAHYZYhVtf/XVDxTUjYTWwaWVBwZRwRUlcNXaD7Ki2TPYc1WxbJURfYOyr7ONP/UgQHJeRsUVNrOAR+T/g4NaTYLFBlTfwuTZwyQjnyTmw5RHNATqN+RlnET4NXT3gGX3gwPBvCPkdhMXSePPP6UMfzRsqET6gCPvdRYHgdYYgsIl3NPprhOQwHUlpFPAorTln7Sdo5WpCmUhhaIfxnXynxSysBTSjrSKk6WzeVIj3TTXwmWwHVNrgpPHb4Ky14QysePusUWzDQWhCOW3djVLpaUZfdOxsSOOhmXlCvX6geTDoMTrv6WrCxYnhYXkC6XEEARGqvWJq4UXfiULg1TtgwVsblTrLhQ6u9UhLnTeMwUfMZSFuYO2unKmt9MHVrVzcJUubPV5bPPWQ1RsQZNifzLOAMOuhgO0uGRxrwUVQNQysBN3RQQ7rrVHcuOCQcJk0FSydpVUrKSIKvS5oAMOfPY1CLN6vUUci/RWr+T5PwS+niQ4MKSGM5QrriQ7RpU/yiU/OqQAvcT5JTUWMaOFUJLgxZNHylN7PhKt2YTHORL/hHJPg3KpDdMLxNHdQnVzddU0OqMvyETzf9YOEmT8JkQcYgOsv7T8JPK+DfXxCjQLiTPaRAJdzjTgOcVFQcJdgcQhiSLreCUFLRWrHkJ7hBQ5NWRMDzK7DjT+OOLu2ZV1rxP+oHMdiaO2QVOpvvPFsBX6EASWMkW0C8U2pKUohnO9QDXOerPZrvT5xiOrtEOiQXYwe2PObxI2zbMRSiUvygZFYsXHt+RTsEX+fGUgKoPITDVDQVU0jGTgx6NTyGYBdoNhRXVlLoJTxhU1e7VafjLReoUWyEWDlST3OQYDE2T2gDMmWKKcuiSVrWSiMbVNJkXvheJHT9WXjKUQjnToQCKVhAS/OLUxKiNpTQXEDgNQPiY9CqSSmJUOPaSepQVMO4IqxXHYR9Uwb4N9dgLBR3L1BdOdQKVXRgJGSrTfKkQ5ryNZk1N2u/UzREJyTYKWgvW+DWIFyPXSC2UDLzPbQCI/xpQKPaUpRKY+2yQjM9TPZlO8RkRGrgJcg4O1dZSsi7RjnMJlhJP3QvK1yfUZJBJyS5WMpiUsbkJxR/MWR0UzLLUtbxU9RVMR1JWrecQlsWLeTlTRLzK+mCX2d5R9QOMH3zOjg9Mh1QU3QvLSUKYegKP4vUT/JMQCkjN7OIMZ2CJuSFTljeWtDDVhL2QZYTJHSoWqdqSFqgTVxSVELaX3DMOeQyQAvDODRqS+MbXUdoQFc8VAQiUebRUIM4XtDkRZRAX/CzRwQXQwsZOySlPeSHTYMvLp2aNFeXMbUPVhftUsNEXvgqPSQ0NCUBRor6UIx+PoO/PlvfXLgTT9NvNhPkNZRNWUinSQQCVXpJOWP1P/sHUdQjTmdZUfgfLb2eMpQRTPdFXLeEQwruaBRZHJ24O1b2LxFcTZxKX5DwSVpwPkb/N1TUJNztONsdRqu6XTDEK019YNoSW5bDPZo0MzPxPPrsShaYTnxGPsPERovDOMP/J4R9Q0vJTBiLVlNGUtKPTTNcVqfnSMv7QlOjUTN4VkbeNZiUW9spVuqLV5qfZHT/PmriXKfpJaTOU1jSWKhzSwPbJJgnP9gCK4RsLXAKSlM/SvhlXmdlXnFSUYLBQpowOOQKSMosVwgmTvJePosjS4PHLc2aPhRGWZbbLFhWQMviPsQsXkjXH03eNMynYcFGMFyTMju7IJ3xT6wILq2VYeDILij6Nbx2QMvZU8LRHj28I5xnWbdqXPR0RHsQJsymV3MhW6SfS3kMYGKTXuJMU+QKaAPLVdu3VWJTX5RNX7J0WZK7UBwPWJOtPheEY6IvWqOyWjHwV2IrV0KgYFJzY6HWTMrSYoSIVoI2IazbV4K1VzJcWZHiUyPRVvJwYmHDV6SjWgHfKau2UbuFKvky';
  }
};
return SETS;
});
// Generated at build time from packages/lbi/src/sets/body.js, unchanged: never edit it here.
const DUSE_LBI_BODY = dOnce(function () {
const SETS = {};
// ---- packages/lbi/src/sets/body.js
// Whole-body networks (slides 34-35): a standing figure, arms raised, as a total-body PET scan (a dense point
// cloud drawn as a maximum-intensity projection in the 'hot iron' colour map), the tracer sugar arriving through
// the blood and settling in the organs, then a network of 12 organs whose links rewire in disease.
SETS.body = function (K) {
  const { THREE, clamp, rng, v3 } = K;
  const set = K.newSet('body');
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
  // (let: the staging arrays, 2.9 MB, are let go once the scan's geometry holds its copies: v225)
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
  // n points uniformly inside an ellipsoid (optionally on rotated axes); fn(p, q, a) gives the intensity (q radius 0..1)
  function ellFill(c, r, n, fn, up, size, axes, bA, bT) {
    for (let k = 0, guard = 0; k < n && guard < n * 4; guard++) {
      const a = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], q = Math.hypot(a[0], a[1], a[2]);
      if (q > 1) continue;
      let o = [a[0] * r[0], a[1] * r[1], a[2] * r[2]];
      if (axes) o = v3.add(v3.add(v3.mul(axes[0], o[0]), v3.mul(axes[1], o[1])), v3.mul(axes[2], o[2]));
      const p = v3.add(c, o), I = fn(p, q, a);
      if (I <= 0) continue;
      put(p, I, up, size, bA, bT);
      k++;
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
  function tubeFill(pts, rad, n, fn, up, size) {
    const c = curve(pts);
    for (let k = 0; k < n; k++) {
      const s = R(), u = K.unit(R), rr = (typeof rad === 'function' ? rad(s) : rad) * Math.cbrt(R());
      const p = v3.add(c.at(s), v3.mul(u, rr)), I = fn(s, p);
      if (I > 0) put(p, I, up, size);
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
    ellFill(c, [r * 1.15, 0.0085 + 0.006 * s, r], 34 + Math.round(30 * s), bone(MARROW), UP.bone, bs);
    ellFill(v3.add(c, [0, -0.004, -0.03 - 0.008 * s]), [0.005, 0.006, 0.014], 8, bone(BONE), UP.bone, bs);
  }
  // sacrum and pelvis (iliac wings as curved plates, pubic and ischial rami)
  tubeFill([[0, -0.01, -0.05], [0, -0.06, -0.072], [0, -0.11, -0.082], [0, -0.135, -0.07]], s => 0.03 * (1 - s) + 0.008, 260,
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
    tubeFill([[0.02 * s, -0.095, 0.055], [0.06 * s, -0.09, 0.035], [0.088 * s, -0.068, 0.006]], 0.008, 70, bone(BONE), UP.bone, bs);
    tubeFill([[0.025 * s, -0.11, 0.045], [0.06 * s, -0.13, 0.0], [0.09 * s, -0.08, -0.01]], 0.009, 70, bone(BONE), UP.bone, bs);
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
      tubeFill(pts, 0.0045, 140, bone(BONE + 0.02, 0.08), UP.bone, bs);
    }
  }
  tubeFill([[0, 0.475, 0.092], [0, 0.4, 0.103], [0, 0.31, 0.104]], 0.011, 160, bone(MARROW), UP.bone, bs);   // sternum
  for (const s of SIDES) {
    // clavicle
    tubeFill([[0.016 * s, 0.488, 0.075], [0.09 * s, 0.505, 0.058], [0.16 * s, 0.52, -0.002]], 0.0065, 80, bone(BONE), UP.bone, bs);
    // scapula: a thin triangle on the back, turned up with the raised arm
    const A = [0.055 * s, 0.45, -0.095], B = [0.155 * s, 0.505, -0.06], C = [0.125 * s, 0.32, -0.088];
    for (let k = 0; k < 200; k++) {
      let a = R(), b = R();
      if (a + b > 1) { a = 1 - a; b = 1 - b; }
      put(v3.add(A, v3.add(v3.mul(v3.sub(B, A), a), v3.mul(v3.sub(C, A), b))), BONE * 0.9 * jit(0.15), UP.bone, bs);
    }
    // arm: humerus, radius and ulna, and the bones of the hand fanning out to the fingers
    const sh = mir(J.shoulder, s), el = mir(J.elbow, s), wr = wrists[s], tp = tips[s];
    ellFill(sh, [0.02, 0.02, 0.02], 40, bone(MARROW), UP.bone, bs);
    tubeFill([sh, el], 0.0095, 210, bone(LONG), UP.bone, bs);
    const fw = frame(v3.sub(wr, el));
    for (const o of [-0.008, 0.008]) {
      tubeFill([v3.add(el, v3.mul(fw[2], o)), v3.add(wr, v3.mul(fw[2], o * 1.4))], 0.0055, 90, bone(BONE), UP.bone, bs);
    }
    const fh = frame(v3.sub(tp, wr));
    for (let f = 0; f < 5; f++) {
      const o = (f - 2) * 0.016, a = v3.add(wr, v3.mul(fh[2], o * 0.4));
      const b = v3.add(tp, v3.add(v3.mul(fh[2], o), v3.mul(fh[0], f === 2 ? 0.012 : -Math.abs(f - 2) * 0.01)));
      tubeFill([a, b], 0.0035, 28, bone(BONE), UP.bone, 0.012);
    }
    // leg: femoral head and neck, femur, knee, patella, tibia, fibula, foot
    const hp = mir(J.hip, s), kn = mir(J.knee, s), an = mir(J.ankle, s);
    ellFill(v3.add(hp, [0.002 * s, 0.002, 0]), [0.022, 0.022, 0.022], 50, bone(MARROW), UP.bone, bs);
    tubeFill([hp, [0.135 * s, -0.09, -0.004], [0.13 * s, -0.12, 0.0]], 0.012, 70, bone(MARROW), UP.bone, bs);
    tubeFill([[0.13 * s, -0.11, 0.0], [0.115 * s, -0.3, 0.008], kn], 0.011, 360, bone(LONG), UP.bone, bs);
    // the knee joint: a soft glow (the joint takes up a little more than the shafts), not a cluster of beads
    ellFill(v3.add(kn, [0, 0.002, -0.004]), [0.038, 0.024, 0.032], 110, soft(() => 0.27 * jit(0.06), 0.4), UP.bone, 0.018);
    ellFill(v3.add(kn, [0, 0.008, 0.045]), [0.016, 0.02, 0.008], 30, bone(BONE + 0.04), UP.bone, bs);
    tubeFill([v3.add(kn, [0, -0.02, 0.0]), v3.add(an, [0, 0.01, 0.004])], s2 => 0.013 - 0.004 * s2, 320, bone(LONG), UP.bone, bs);
    tubeFill([v3.add(kn, [0.032 * s, -0.03, -0.018]), v3.add(an, [0.024 * s, 0.0, -0.01])], 0.0055, 110, bone(BONE * 0.95), UP.bone,
      bs);
    ellFill(v3.add(an, [0, -0.02, -0.004]), [0.022, 0.016, 0.026], 50, bone(BONE + 0.04), UP.bone, bs);
    const hl = mir(J.heel, s), to = mir(J.toe, s);
    for (let f = 0; f < 5; f++) {
      const a = v3.add(hl, [0.004 * s * (f - 2), 0.012, 0.03]), b = v3.add(to, [0.011 * s * (f - 2), 0.002, -0.004 * Math.abs(f - 2)]);
      tubeFill([a, b], 0.004, 30, bone(BONE), UP.bone, 0.012);
    }
  }
  // skull (faint behind the bright brain) and jaw
  ellFill([0, 0.722, -0.004], [0.074, 0.105, 0.094], 450, (p, q) => (q > 0.88 ? 0.24 * jit(0.15) : 0), UP.bone, bs);
  tubeFill([[-0.055, 0.66, -0.01], [-0.045, 0.6, 0.04], [0, 0.585, 0.075], [0.045, 0.6, 0.04], [0.055, 0.66, -0.01]], 0.006, 140,
    bone(0.26), UP.bone, bs);

  // -------------------------------------------------------------- organs --
  const os = 0.021;
  // brain: grey matter (cortex, deep nuclei) brightest of all; cerebellum just below
  ellFill([0, 0.738, -0.008], [0.066, 0.06, 0.084], 1500, soft((p, q) => {
    const folds = noise(p[0] * 70, p[1] * 70, p[2] * 70);
    if (q > 0.72) return 1.0 + 0.12 * folds;
    return Math.hypot(Math.abs(p[0]) - 0.02, p[1] - 0.728, p[2] + 0.004) < 0.02 ? 0.95 : 0.62 + 0.1 * folds;
  }, 0.4), UP.brain, 0.02);
  ellFill([0, 0.668, -0.058], [0.05, 0.027, 0.032], 260, soft(() => 0.8, 0.3), UP.brain, 0.02);
  // glands and muscles of the head and neck: eyes' muscles, tonsils, salivary glands, larynx, thyroid
  for (const s of SIDES) {
    ellFill([0.03 * s, 0.705, 0.072], [0.011, 0.009, 0.012], 24, soft(() => 0.42, 0.5), UP.gland, 0.014);
    ellFill([0.017 * s, 0.618, 0.02], [0.01, 0.012, 0.01], 30, soft(() => 0.62, 0.5), UP.gland, 0.014);
    ellFill([0.06 * s, 0.645, -0.002], [0.012, 0.024, 0.018], 40, soft(() => 0.38, 0.5), UP.gland, 0.014);
    ellFill([0.035 * s, 0.6, 0.03], [0.011, 0.01, 0.011], 24, soft(() => 0.45, 0.5), UP.gland, 0.014);
    ellFill([0.017 * s, 0.548, 0.042], [0.009, 0.019, 0.009], 40, soft(() => 0.42, 0.5), UP.gland, 0.014);
  }
  ellFill([0, 0.57, 0.04], [0.012, 0.012, 0.01], 24, soft(() => 0.48, 0.5), UP.gland, 0.014);
  // heart: the left ventricle's thick wall burns white-hot, the right ventricle less; blood in the chambers flashes early
  const lvAxes = frame([0.646, -0.57, 0.494]), rvAxes = frame([0.5, -0.6, 0.62]);
  resp = RESP.heart;
  ellFill([0.042, 0.293, 0.052], [0.062, 0.041, 0.041], 750, soft((p, q) => (q > 0.6 ? 1.05 : 0.3), 0.4), UP.heart, os, lvAxes);
  ellFill([-0.004, 0.285, 0.074], [0.05, 0.036, 0.022], 260, (p, q) => (q > 0.72 ? 0.55 : 0), UP.heart, os, rvAxes);
  resp = RESP.none;
  ellFill([0.042, 0.293, 0.052], [0.04, 0.024, 0.024], 220, () => 0.26, [0.08, 0.14], os, lvAxes, 0.85, 0.08);
  ellFill([-0.004, 0.285, 0.074], [0.04, 0.028, 0.016], 160, () => 0.24, [0.05, 0.1], os, rvAxes, 0.95, 0.04);
  ellFill([-0.036, 0.315, 0.03], [0.026, 0.03, 0.024], 140, () => 0.22, [0.04, 0.1], os, null, 0.95, 0.03);   // right atrium
  ellFill([0.018, 0.335, -0.002], [0.026, 0.022, 0.02], 120, () => 0.22, [0.08, 0.14], os, null, 0.8, 0.075);   // left atrium
  // lungs: little uptake, but the blood passes through them early
  for (const L of lungs) ellFill(L, [L[3], L[4], L[5]], 480, () => 0.05, [0.06, 0.12], 0.022, null, 0.36, 0.055);
  // liver: a big wedge under the right diaphragm, medium (orange); spleen beside the stomach
  const liverI = p => 0.44 + 0.08 * (noise(p[0] * 30, p[1] * 30, p[2] * 30) - 0.5);
  ellFill([-0.082, 0.205, 0.012], [0.082, 0.088, 0.085], 1050, (p, q, a) => (a[1] < -0.55 + 0.5 * a[0] ? 0 : liverI(p)), UP.liver,
    0.022, null, 0.22, 0.12);
  ellFill([0.005, 0.232, 0.035], [0.075, 0.042, 0.055], 430, (p, q, a) => (a[1] < -0.3 - 0.5 * a[0] ? 0 : liverI(p)), UP.liver,
    0.022, null, 0.22, 0.12);
  const n40 = p => noise(p[0] * 40, p[1] * 40, p[2] * 40);
  ellFill([0.12, 0.2, -0.056], [0.03, 0.056, 0.03], 300, soft(p => 0.46 + 0.04 * n40(p), 0.15), UP.spleen, os, along([0.35, 1, -0.2]));
  // stomach (with the gullet) and pancreas
  tubeFill([[0.004, 0.56, 0.0], [0.006, 0.42, -0.035], [0.02, 0.33, -0.03], [0.055, 0.29, -0.005]], 0.006, 140, () => 0.3 * jit(0.1),
    UP.gut, 0.016);
  tubeFill([[0.06, 0.29, -0.004], [0.104, 0.24, 0.02], [0.1, 0.17, 0.05], [0.05, 0.13, 0.07], [0.0, 0.142, 0.062],
    [-0.026, 0.162, 0.046]], s => 0.034 - 0.018 * s, 460, (s, p) => 0.27 + 0.06 * n40(p), UP.gut, os);
  tubeFill([[-0.036, 0.116, 0.02], [0.02, 0.135, -0.006], [0.07, 0.15, -0.026], [0.106, 0.166, -0.04]], s => 0.016 - 0.006 * s, 240,
    (s, p) => 0.3 + 0.06 * n40(p), UP.liver, os);
  // kidneys (bright cortex, white-hot collecting system as the tracer is cleared into the urine), ureters, bladder
  resp = RESP.urine;
  for (const s of SIDES) {
    const c = [0.072 * s, s > 0 ? 0.115 : 0.098, -0.066], ax = along([-0.24 * s, 1, 0.12]);
    ellFill(c, [0.026, 0.052, 0.022], 400, soft(p => 0.72 + 0.18 * noise(p[0] * 110, p[1] * 110, p[2] * 110), 0.3), UP.kidney, os, ax,
      0.3, 0.12);
    // calyces collecting the urine, and the renal pelvis
    for (let k = 0; k < 5; k++) {
      const u = (k - 2) / 2.2, cc = v3.add(c, [(-0.004 - 0.006 * (1 - u * u)) * s, u * 0.034, 0.003]);
      ellFill(cc, [0.007, 0.007, 0.006], 26, () => 0.98, UP.pelvis, 0.014);
    }
    ellFill(v3.add(c, [-0.016 * s, -0.004, 0.003]), [0.007, 0.012, 0.006], 40, () => 1.0, UP.pelvis, 0.015);
    const ureter = [[0.06 * s, c[1] - 0.008, -0.058], [0.05 * s, 0.03, -0.046], [0.056 * s, -0.04, -0.03], [0.046 * s, -0.094, 0.0],
      [0.024 * s, -0.11, 0.03]];
    // urine moves down the ureters in waves (peristalsis), so they show in segments
    tubeFill(ureter, 0.0045, 170, u => 0.82 * (0.45 + 0.55 * Math.pow(Math.sin(u * 9 + s), 2)), UP.ureter, 0.015);
  }
  ellFill([0, -0.112, 0.045], [0.048, 0.036, 0.04], 400, soft(() => 1.0, 0.4), UP.bladder, 0.022);
  resp = RESP.none;
  // bowel: small intestine coiled in the middle, the colon framing it; uptake patchy
  {
    const pts = [], r = rng(5);
    let p = [0, 0.03, 0.03], dir = [1, 0, 0];
    for (let k = 0; k < 46; k++) {
      dir = v3.norm(v3.add(v3.mul(dir, 0.55), v3.add(K.unit(r), v3.mul(v3.sub([0, 0.02, 0.035], p), 6))));
      p = v3.add(p, v3.mul(dir, 0.026));
      pts.push([clamp(p[0], -0.085, 0.085), clamp(p[1], -0.05, 0.1), clamp(p[2], -0.02, 0.08)]);
    }
    tubeFill(pts, 0.011, 1050, (s, q) => 0.22 + 0.14 * Math.pow(noise(q[0] * 30, q[1] * 30, q[2] * 30), 2), UP.gut, 0.018);
    const colon = [[-0.104, -0.065, 0.024], [-0.11, 0.04, 0.004], [-0.098, 0.13, 0.02], [-0.03, 0.104, 0.074],
      [0.04, 0.104, 0.074], [0.11, 0.152, 0.004], [0.116, 0.05, -0.012], [0.104, -0.04, 0.004], [0.06, -0.085, 0.034],
      [0.0, -0.08, -0.03], [0.0, -0.13, -0.064]];
    tubeFill(colon, 0.019, 820, (s, q) => 0.24 + 0.5 * Math.pow(noise(q[0] * 18 + 3, q[1] * 18, q[2] * 18), 3), UP.gut, 0.02);
  }

  // ------------------------------------------------------- blood vessels --
  // the tracer is injected into a vein of the right arm, passes the right heart and the lungs, then the arteries
  const BLOOD = 0.23, vs = 0.014;
  // the tracer shows in a vessel once the bolus arrives (a bright flash), then settles to the blood level
  const flow = (pts, rad, n, arrive, amp) => {
    const c = curve(pts);
    for (let k = 0; k < n; k++) {
      const s = R(), p = v3.add(c.at(s), v3.mul(K.unit(R), rad * Math.cbrt(R()))), arr = Math.min(0.62, arrive(s, c.len));
      put(p, BLOOD * jit(0.1), [arr, arr + 0.06], vs, amp, arr);
    }
    return c.len;
  };
  const vessel = (pts, rad, n, a0, amp, speed) => flow(pts, rad, n, (s, len) => a0 + s * len * speed, amp);
  const vein = (pts, rad, n, a0, a1) => flow(pts, rad, n, s => a0 + (a1 - a0) * s, 1.0);
  const INJ = [-0.21, 0.83, 0.03];   // the injection site, in a vein of the right forearm
  vein([INJ, mir(J.elbow, -1), [-0.24, 0.62, 0.01], [-0.17, 0.48, 0.0], [-0.08, 0.465, 0.03], [-0.026, 0.42, 0.024],
    [-0.034, 0.33, 0.03]], 0.006, 600, 0.0, 0.045);
  vein([[-0.026, -0.02, -0.02], [-0.024, 0.15, -0.02], [-0.03, 0.29, 0.02]], 0.008, 160, 0.28, 0.32);
  const sp = 0.22;
  const aorta = [[0.03, 0.31, 0.04], [0.015, 0.4, 0.035], [0.0, 0.43, 0.0], [0.016, 0.4, -0.04], [0.016, 0.25, -0.04],
    [0.01, 0.1, -0.022], [0.0, -0.01, -0.016]];
  const aLen = vessel(aorta, 0.009, 420, 0.09, 0.9, sp);
  for (const s of SIDES) {
    const kn = mir(J.knee, s), an = mir(J.ankle, s), el = mir(J.elbow, s), sh = mir(J.shoulder, s);
    // leg, neck and arm arteries
    vessel([[0.004 * s, -0.01, -0.016], [0.045 * s, -0.07, 0.01], [0.08 * s, -0.12, 0.04], [0.088 * s, -0.3, 0.02],
      v3.add(kn, [0, 0, -0.03]), v3.add(an, [0, 0.03, -0.005]), mir(J.toe, s)], 0.005, 520, 0.09 + aLen * sp, 0.75, sp);
    vessel([[0.008 * s, 0.43, 0.0], [0.025 * s, 0.55, 0.022], [0.03 * s, 0.66, 0.0], [0.03 * s, 0.72, -0.02]], 0.0042, 120,
      0.11, 0.8, sp);
    vessel([[0.01 * s, 0.43, 0.0], [0.09 * s, 0.48, 0.0], v3.add(sh, [0, 0.01, 0.01]), v3.add(el, [-0.012 * s, -0.01, 0.012]),
      v3.add(wrists[s], [0, -0.006, 0])], 0.0042, 380, 0.11, 0.75, sp);
    vessel([[0.01 * s, 0.11, -0.022], [0.06 * s, 0.1, -0.05]], 0.004, 40, 0.13, 0.7, sp);   // renal arteries
  }
  const NB = N;

  // ----------------------------------------------- the scan, as a MIP --
  // Each point glows in the hot-iron map; blending keeps the maximum (not the sum) of what lies along each ray,
  // which is exactly how PET scans are shown as maximum-intensity projections.
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P.slice(0, 3 * NB), 3));
  geo.setAttribute('aI', new THREE.BufferAttribute(AI.slice(0, NB), 1));
  geo.setAttribute('aU', new THREE.BufferAttribute(AU.slice(0, 2 * NB), 2));
  geo.setAttribute('aB', new THREE.BufferAttribute(AB.slice(0, 2 * NB), 2));
  geo.setAttribute('aSz', new THREE.BufferAttribute(AS.slice(0, NB), 1));
  geo.setAttribute('aK', new THREE.BufferAttribute(AK.slice(0, 3 * NB), 3));
  P = AI = AU = AB = AS = AK = null;
  const scanMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uPx: K.U.uPx, uTime: K.U.uTime, uP: { value: 1 }, uS: { value: 0 }, uK: { value: 1 },
      uDim: { value: 1 } },
    transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: K.GLSL + `
attribute float aI, aSz; attribute vec2 aU, aB; attribute vec3 aK;
uniform float uA, uP, uS;
varying float vI, vSoft;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // steady uptake rises over the tissue's window (soft tissue shows faintly from the start); in disease some
  // organs take up less and tissue more; blood glows as the bolus passes, then settles
  float up = max(smoothstep(aU.x, aU.y, uP), aK.x * smoothstep(0.0, 0.05, uP));
  float I = (aI * (1.0 + aK.y * uS) + aK.z * uS) * up
    + aB.x * smoothstep(aB.y, aB.y + 0.04, uP) * (1.0 - smoothstep(aB.y + 0.06, aB.y + 0.38, uP));
  vI = I;
  // Fill rate: sprites are sized in local units, so up close (as in a headset) they would grow into huge
  // overlapping discs. Below 1.6 units they shrink with distance (down to half their size), and never
  // exceed about 1.4 degrees on screen.
  float sc = length(modelViewMatrix[0].xyz), dl = -mv.z / sc;
  gl_PointSize = min(pointPx(aSz * clamp(dl / 1.6, 0.5, 1.0), mv), 0.025 * uPx * projectionMatrix[1][1] / sc);
  // big sprites (seen up close) get a soft, peaked footprint, so they merge into a mottled glow, not discs
  vSoft = smoothstep(7.0, 15.0, gl_PointSize);
  if (I < 0.01 || uA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `
uniform float uA, uK, uDim;
varying float vI, vSoft;
// hot iron: black, dark red, red, orange, yellow, white
// (each channel rises with intensity, so the max blend stays on the map)
vec3 hot(float x) {
  return vec3(pow(clamp(x * 2.0, 0.0, 1.0), 0.9), pow(clamp((x - 0.15) / 0.8, 0.0, 1.0), 1.5),
    clamp((x - 0.76) * 4.2, 0.0, 1.0) * 0.95);
}
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  // small sprites: a flat top and a soft edge, so overlapping points of similar intensity merge into smooth
  // regions; big ones (up close) fade from the middle, so they read as soft grains rather than flat discs
  float f = 1.0 - smoothstep(mix(0.45, 0.15, vSoft), 1.0, d);
  vec3 c = hot(vI * f * uK) * uA * uDim;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`,
  });
  set.mats.push(scanMat);
  const scan = new THREE.Points(geo, scanMat);
  scan.frustumCulled = false;
  set.group.add(scan);

  // ------------------------------------------------------ organ network --
  // Each organ's node rises out of the organ (a thin tether stays) onto a cage around the body near the organ's
  // side and height, so all 12 stay apart and readable from any side; bands wind around the body between them.
  // Angles, heights and radii come from a search (tools/body_cage.cjs) that projects the label boxes from the
  // story's usual views (front half, both sides, back) so no label covers another or another node.
  // [key, label, organ position, angle around the body (degrees, 0 = front, +90 = the person's left),
  //  cage height, cage radius]
  const ORG = [
    ['brain', 'Brain', [0, 0.745, 0.0], 0, 0.8, 0.3], ['thyroid', 'Thyroid', [0, 0.548, 0.045], -36, 0.68, 0.42],
    ['lungs', 'Lungs', [-0.09, 0.375, -0.005], -60, 0.43, 0.42], ['heart', 'Heart', [0.045, 0.29, 0.06], 38, 0.55, 0.34],
    ['liver', 'Liver', [-0.085, 0.215, 0.025], -60, 0.34, 0.46], ['stomach', 'Stomach', [0.085, 0.2, 0.05], 110, 0.26, 0.4],
    ['spleen', 'Spleen', [0.12, 0.2, -0.056], 120, -0.08, 0.46], ['pancreas', 'Pancreas', [0.03, 0.14, -0.008], -10, 0.2, 0.46],
    ['kidneys', 'Kidneys', [-0.072, 0.098, -0.066], -129, -0.07, 0.46],
    ['intestine', 'Intestine', [-0.01, 0.02, 0.05], -39, -0.09, 0.46],
    ['marrow', 'Bone marrow', [0.09, -0.005, -0.045], 99, -0.42, 0.45], ['bladder', 'Bladder', [0, -0.112, 0.045], 2, -0.38, 0.46],
  ];
  const NO = ORG.length, oi = {};
  const cageAt = (th, y, r) => [r * Math.sin(th), y, r * Math.cos(th)];
  const CAGE = ORG.map(o => cageAt(o[3] * PI / 180, o[4], o[5]));
  ORG.forEach((o, i) => { oi[o[0]] = i; o[2][0] *= XS; });
  // links: [a, b, healthy strength, disease strength]
  // (illustrative, after slide 35: the disease network is sparser and rewired)
  const LINKS = [
    ['thyroid', 'heart', 0.85, 0], ['heart', 'lungs', 0.6, 0.25], ['thyroid', 'brain', 0.4, 0], ['brain', 'heart', 0.45, 0],
    ['liver', 'pancreas', 0.95, 0], ['stomach', 'pancreas', 0.55, 0], ['kidneys', 'intestine', 0.8, 0], ['kidneys', 'liver', 0.55, 0],
    ['thyroid', 'pancreas', 0.5, 0], ['heart', 'liver', 0.5, 0], ['marrow', 'spleen', 0.4, 0.75], ['kidneys', 'bladder', 0.7, 0.35],
    ['stomach', 'intestine', 0.5, 0], ['pancreas', 'marrow', 0.3, 0],
    ['pancreas', 'intestine', 0, 1.0], ['brain', 'marrow', 0, 0.5], ['spleen', 'kidneys', 0, 0.3], ['kidneys', 'marrow', 0, 0.65],
    ['liver', 'lungs', 0, 0.4],
  ].map(([a, b, h, d]) => [oi[a], oi[b], h, d]);
  // bands: glowing tubes that wind around the body (angle, height and radius interpolated, bulging outwards),
  // built with unit radius; the shader scales them by the link's strength in the current state
  const SEG = 40, RAD = 8, vpb = (SEG + 1) * (RAD + 1), NL = LINKS.length;
  const bp = new Float32Array(NL * vpb * 3), bc = new Float32Array(NL * vpb * 3), bn = new Float32Array(NL * vpb * 3);
  const bS = new Float32Array(NL * vpb), bE = new Float32Array(NL * vpb * 4), bIdx = [];
  LINKS.forEach(([a, b, h, d], e) => {
    const A = ORG[a], B = ORG[b], ta = A[3] * PI / 180;
    let dt = (B[3] - A[3]) * PI / 180;
    if (dt > PI) dt -= 2 * PI;
    if (dt < -PI) dt += 2 * PI;
    const bulge = 0.03 + 0.06 * Math.abs(dt) / PI + 0.08 * Math.abs(B[4] - A[4]);
    const at = u => cageAt(ta + dt * u, K.lerp(A[4], B[4], u), K.lerp(A[5], B[5], u) + bulge * Math.sin(PI * u));
    const seed = R();
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, c = at(u), F = frame(v3.sub(at(Math.min(1, u + 0.01)), at(Math.max(0, u - 0.01))));
      for (let j = 0; j <= RAD; j++) {
        const th = j / RAD * 2 * PI, k = e * vpb + i * (RAD + 1) + j;
        const n = v3.add(v3.mul(F[1], Math.cos(th)), v3.mul(F[2], Math.sin(th)));
        bp.set(v3.add(c, n), 3 * k); bc.set(c, 3 * k); bn.set(n, 3 * k);
        bS[k] = u; bE.set([h, d, e / NL, seed], 4 * k);
      }
    }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) {
      const k = e * vpb + i * (RAD + 1) + j;
      bIdx.push(k, k + RAD + 1, k + 1, k + 1, k + RAD + 1, k + RAD + 2);
    }
  });
  const bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bgeo.setAttribute('aC', new THREE.BufferAttribute(bc, 3));
  bgeo.setAttribute('normal', new THREE.BufferAttribute(bn, 3));
  bgeo.setAttribute('aS', new THREE.BufferAttribute(bS, 1));
  bgeo.setAttribute('aE', new THREE.BufferAttribute(bE, 4));
  bgeo.setIndex(bIdx);
  const bandMat = new THREE.ShaderMaterial({
    uniforms: { uA: set.uA, uTime: K.U.uTime, uNet: { value: 0 }, uState: { value: 0 } },
    // premultiplied additive (One, One): the fragment's brightness is exactly its alpha times its colour
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `
attribute vec3 aC; attribute float aS; attribute vec4 aE;
uniform float uNet, uState, uTime;
varying float vS, vG, vW, vK, w; varying vec3 vN, vV, vCol;
void main() {
  w = mix(aE.x, aE.y, uState);
  // links that exist in only one state draw on (or retract) along their length as the state changes
  float ext = aE.x > 0.0 && aE.y > 0.0 ? 1.0
    : aE.x > 0.0 ? 1.0 - smoothstep(0.0, 0.85, uState) : smoothstep(0.15, 1.0, uState);
  vG = min(clamp((uNet - 0.42) * 2.7 - aE.z * 0.55, 0.0, 1.0), ext);
  vW = smoothstep(0.0, 0.12, w);
  float r = (0.0014 + 0.0105 * w * w) * vW;
  vec3 p = aC + (position - aC) * r;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - wp.xyz;
  vS = aS;
  // bright pulses travel along each band
  vK = pow(0.5 + 0.5 * cos(6.2832 * (aS * 2.0 - uTime * 0.3 + aE.w)), 12.0);
  vCol = mix(vec3(1.0, 0.95, 0.88), vec3(1.0, 0.7, 0.36), aE.x == 0.0 ? 0.75 * uState : 0.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,
    fragmentShader: `
uniform float uA;
varying float vS, vG, vW, vK, w; varying vec3 vN, vV, vCol;
void main() {
  if (vS > vG || vW < 0.01) discard;
  float f = abs(dot(normalize(vN), normalize(vV)));
  // bright along the axis, faint at the silhouette (a glowing tube); pulses, strength and the drawing front scale it
  float a = (0.06 + 0.42 * pow(f, 1.5)) * (0.75 + 0.9 * vK) * (0.5 + 0.5 * w) * vW * smoothstep(vG, vG - 0.03, vS) * uA;
  gl_FragColor = vec4(vCol * a, a);
}`,
  });
  set.mats.push(bandMat);
  const bands = new THREE.Mesh(bgeo, bandMat);
  bands.renderOrder = 2; bands.frustumCulled = false;
  set.group.add(bands);
  // nodes: a warm halo and a white-hot core per organ; tethers back to the organ
  const ng = K.pointsGeo(NO * 2);
  for (let i = 0; i < NO; i++) {
    ng.attributes.aCol.array.set([1, 0.5, 0.16], 6 * i);
    ng.attributes.aCol.array.set([1, 0.97, 0.9], 6 * i + 3);
  }
  const nodes = new THREE.Points(ng, K.points(set));
  nodes.renderOrder = 3; nodes.frustumCulled = false;
  set.group.add(nodes);
  const tg = K.linesGeo(NO);
  for (let i = 0; i < NO; i++) {
    tg.attributes.aCol.array.set([1, 0.62, 0.3, 1, 0.85, 0.65], 6 * i);
    tg.attributes.aA.array.set([0.25, 0.5], 2 * i);
  }
  const tethers = new THREE.LineSegments(tg, K.lines(set));
  tethers.renderOrder = 2; tethers.frustumCulled = false;
  set.group.add(tethers);
  // weighted degree of each organ in each state (node size)
  const deg = ORG.map(() => [0, 0]);
  for (const [a, b, h, d] of LINKS) { deg[a][0] += h; deg[b][0] += h; deg[a][1] += d; deg[b][1] += d; }
  // where node i is when the network is at net (the anchors follow it)
  const lift = (i, net) => K.prog(net, 0.02 * i, 0.2 + 0.02 * i);
  const nodePos = (i, net) => v3.lerp(ORG[i][2], CAGE[i], lift(i, net));
  let netNow = 0;

  // ------------------------------------------------------------- update --
  const sizeA = ng.attributes.aSize, alphaA = ng.attributes.aA, posA = ng.attributes.position;
  const tpos = tg.attributes.position, ta = tg.attributes.aA;
  function update(S, t) {
    const net = clamp(S.body_net, 0, 1), st = clamp(S.body_state, 0, 1), sn = K.smooth(net);
    netNow = net;
    scanMat.uniforms.uP.value = clamp(S.body_pet, 0, 1);
    scanMat.uniforms.uS.value = K.smooth(st);
    // the scan cools and dims to a ghost while the network is up
    scanMat.uniforms.uK.value = 1 - 0.42 * sn;
    scanMat.uniforms.uDim.value = (1 - 0.25 * sn) * (1 - clamp(S.body_blank || 0, 0, 1));
    bandMat.uniforms.uNet.value = net; bandMat.uniforms.uState.value = st;
    const on = net > 0.001;
    bands.visible = on; nodes.visible = on; tethers.visible = on;
    if (!on) return;
    for (let i = 0; i < NO; i++) {
      const pop = K.prog(net, 0.02 * i, 0.08 + 0.02 * i), w = K.lerp(deg[i][0], deg[i][1], st), p = nodePos(i, net);
      const beat = 1 + 0.07 * Math.sin(t * 2.2 + i * 1.7);
      posA.array.set(p, 6 * i); posA.array.set(p, 6 * i + 3);
      sizeA.array[2 * i] = (0.06 + 0.035 * Math.sqrt(w)) * pop * beat;
      sizeA.array[2 * i + 1] = (0.02 + 0.01 * Math.sqrt(w)) * pop;
      alphaA.array[2 * i] = 0.4 * (0.45 + 0.55 * Math.min(1, w)) * pop;
      alphaA.array[2 * i + 1] = (0.6 + 0.4 * Math.min(1, w)) * pop;
      tpos.array.set(ORG[i][2], 6 * i); tpos.array.set(p, 6 * i + 3);
      ta.array[2 * i] = 0.3 * pop; ta.array[2 * i + 1] = 0.55 * pop;
    }
    posA.needsUpdate = true; sizeA.needsUpdate = true; alphaA.needsUpdate = true; tpos.needsUpdate = true; ta.needsUpdate = true;
  }

  // ------------------------------------------------------------ exports --
  // organ anchors sit on the organ during the scan and follow the node once the network is up
  // injection: where the tracer goes in (right forearm); aorta: its arch above the heart (arteries light up from here)
  const anchors = { head: [0, 0.745, 0.04], feet: [0, -0.93, 0.05], injection: [INJ[0] * XS, INJ[1], INJ[2]], aorta: [0, 0.43, 0] };
  ORG.forEach((o, i) => { anchors[o[0]] = () => nodePos(i, netNow); });
  const labels = ORG.map(o => ({ text: [o[1], ''], at: o[0], cls: '', alpha: S => K.prog(S.body_net, 0.5, 0.8) }));
  return Object.assign(set, {
    params: { body_a: 1, body_pet: 1, body_net: 0, body_state: 0, body_blank: 0 },
    update,
    anchors,
    labels,
    organs: ORG.map(o => ({ key: o[0], name: o[1] })),
    // the cage with its labels is about 1.3 units wide: netTall frames it on a portrait screen (phone)
    cam: { default: [0, 4, 3.75, 0, 0, 0], front: [0, 4, 3.75, 0, 0, 0], side: [90, 4, 3.75, 0, 0, 0],
      net: [14, 6, 3.0, 0, 0.17, 0], netTall: [14, 6, 5.8, 0.1, 0.17, 0] },
    controls: [
      { key: 'view', label: 'View', options: [['scan', 'Scan'], ['net', 'Network']] },
      { key: 'state', label: 'State', options: [['healthy', 'Healthy'], ['disease', 'Disease']] },
      { key: 'tracer', label: 'Tracer', options: [['up', 'Taken up'], ['live', 'Arriving']] },
    ],
    // Arriving loops every 12 s: 7 s of arrival, a hold on the steady scan, then the scan blanks out while the
    // tracer clock rewinds (the engine eases the jump back, which would otherwise play the arrival backwards)
    explore(c) {
      const u = (c.t || 0) % 12, live = c.tracer === 'live';
      return {
        body_pet: live ? clamp((u - 1) / 7, 0, 1) : 1, body_blank: live && (u < 1 || u > 11.2) ? 1 : 0,
        body_net: c.view === 'net' ? 1 : 0, body_state: c.state === 'disease' ? 1 : 0,
      };
    },
  });
};
return SETS;
});
// Generated at build time from packages/micro/src/sets/organs.js, unchanged: never edit it here.
const DUSE_MICRO_ORGANS = dOnce(function () {
const SETS = {};
// ---- packages/micro/src/sets/organs.js
// Small 3D organ models for the microanatomy story: one lit procedural mesh for each of MICRO_DATA's 29 organs (the
// heart, brain, lungs ... and the vagina), each a signed distance field (spheres, ellipsoids, round cones and tubes
// blended softly, as the muscle story's heart is) polygonised by surface nets on a small grid. They stand in for the
// PET story's flat line icons: as real meshes in the scenes (the network's organ ring), and as small pictures in the
// HTML chips and the headset's canvas panels (each model drawn once onto a 2D canvas, lazily, by a tiny painter's
// renderer, so no WebGL context or render target is needed, also inside a headset session). The PET story's vision row
// uses them too (its network of organs), with one more model of its own, the bone marrow (in extra, not in ids).
// ORGAN3D: ids, extra (models beyond the 29: the marrow), idOf(name), geo(id) (the mesh, built on first use), lite(id) (a lighter copy, for small on screen),
// merged(ids, opts) (one BufferGeometry, aSlot per model; opts.lite: the lighter copies), shader(n, o) (a lit material's GLSL with per-model place and look; o.tints: a colour per model), canvas(id, px), url(id), step(ms) (build
// models and pictures ahead between frames, one organ after another), build(list, ms) (only those models, a slice at a time), want(id) (that one next), mesh(id), pic(id) and
// picUrl(id) (without waiting: null until built), version(), ready(). Manifest: organs.md. SETS.organs is the
// harness's gallery (not part of the story).
const ORGAN3D = (() => {
  const PI = Math.PI, hyp = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z), clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
  // ------------------------------------------------------------ distance primitives (after Inigo Quilez)
  const sph = (cx, cy, cz, r) => (x, y, z) => hyp(x - cx, y - cy, z - cz) - r;
  // an ellipsoid (a close bound), turned by rz about z and then ry about y
  const ell = (cx, cy, cz, rx, ry, rz, rotZ = 0, rotY = 0) => {
    const cz0 = Math.cos(rotZ), sz0 = Math.sin(rotZ), cy0 = Math.cos(rotY), sy0 = Math.sin(rotY);
    return (x, y, z) => {
      let px = x - cx, py = y - cy, pz = z - cz;
      const qx = px * cy0 - pz * sy0, qz = px * sy0 + pz * cy0; px = qx; pz = qz;
      const ux = px * cz0 + py * sz0, uy = -px * sz0 + py * cz0;
      const a = ux / rx, b = uy / ry, c = pz / rz, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry) + c * c / (rz * rz));
      return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz);
    };
  };
  // a cone with round ends from a (radius r1) to b (radius r2)
  const cone = (a, b, r1, r2) => {
    const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2], rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * ba[0] + py * ba[1] + pz * ba[2], zz = yy - l2;
      const qx = px * l2 - ba[0] * yy, qy = py * l2 - ba[1] * yy, qz = pz * l2 - ba[2] * yy, x2 = qx * qx + qy * qy + qz * qz;
      const kk = Math.sign(rr) * rr * rr * x2;
      if (Math.sign(zz) * a2 * zz * zz > kk) return Math.sqrt(x2 + zz * zz * l2) * il2 - r2;
      if (Math.sign(yy) * a2 * yy * yy < kk) return Math.sqrt(x2 + yy * yy * l2) * il2 - r1;
      return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
    };
  };
  const cap = (a, b, r) => cone(a, b, r, r);
  // a tube through points [x, y, z, r] (smoothed: a Catmull-Rom curve sampled into round cones)
  const tube = (pts, sub = 3) => {
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < sub; s++) {
        const t = s / sub, t2 = t * t, t3 = t2 * t;
        P.push([0, 1, 2, 3].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    P.push(pts[pts.length - 1]);
    // (each piece with a bounding sphere: a piece that cannot be nearer than the best so far is skipped)
    const C = [], B = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1];
      C.push(cone(a, b, a[3], b[3]));
      B.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) / 2 + Math.max(a[3], b[3])]);
    }
    return (x, y, z) => {
      let d = 1e9;
      for (let i = 0; i < C.length; i++) {
        const q = B[i], dx = x - q[0], dy = y - q[1], dz = z - q[2];
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) - q[3] >= d) continue;
        const v = C[i](x, y, z); if (v < d) d = v;
      }
      return d;
    };
  };
  // a rounded box (half sizes)
  const box = (cx, cy, cz, hx, hy, hz, r) => (x, y, z) => {
    const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r;
    return hyp(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const mirror = f => (x, y, z) => f(Math.abs(x), y, z);
  const scaleZ = (f, k) => (x, y, z) => f(x, y, z * k) / Math.max(1, k);
  // the bone marrow's frame (its bone built along y, then leant: its top to the right by 0.6 rad, then towards you by
  // 0.75): a point of the model's frame in the bone's, and a field written in the bone's frame read in the model's
  const BONE = (() => {
    const ca = Math.cos(0.6), sa = Math.sin(0.6), cb = Math.cos(0.75), sb = Math.sin(0.75);
    return (x, y, z) => { const y1 = y * cb + z * sb, z1 = -y * sb + z * cb; return [x * ca - y1 * sa, x * sa + y1 * ca, z1]; };
  })();
  const inBone = f => (x, y, z) => { const p = BONE(x, y, z); return f(p[0], p[1], p[2]); };

  // ------------------------------------------------------------ the organs
  // Each: parts [distance, colour, blend], optional cut (subtracted, with its blend), disp (a small displacement:
  // gyri, lobules, folds) and paint (stripes, layers). Local frame: x to the viewer's right, y up, z towards the
  // viewer; about [-1, 1]. Colours are natural (fresh tissue), a little brightened to read on the dark scene.
  const C = {
    flesh: '#c23a44', red: '#d4474f', vein: '#5b6bd2', pale: '#efe2d2', ureter: '#e8d2ad', yellow: '#f2d47e',
  };
  const ORG = {
    brain: { parts: [[ell(0.04, 0.16, 0, 0.92, 0.6, 0.7), '#e8b2b7'], [ell(0.22, -0.2, 0.05, 0.56, 0.3, 0.6), '#e8b2b7', 0.12],
      [ell(-0.62, -0.42, 0, 0.36, 0.24, 0.52), '#d49ba3', 0.06], [cone([-0.24, -0.34, 0], [-0.32, -0.92, 0], 0.12, 0.08), '#e6c2b6', 0.06]],
      cut: [[box(0, 0.5, 0, 1.2, 0.5, 0.022, 0.01), 0.04]],
      disp: (x, y, z) => (x > -0.4 || y > -0.1 ? 0.034 * Math.sin(8 * x + 2.2 * Math.sin(7 * y)) * Math.sin(8.5 * y + 2 * Math.sin(7 * z)) * Math.sin(7 * z + 1.7 * Math.sin(6 * x)) : 0.012 * Math.sin(40 * y)),
      view: [-15, 8], res: 28 },
    thyroid: { parts: [[ell(-0.42, 0.05, 0.12, 0.27, 0.6, 0.24, -0.25), '#b8424f'], [ell(0.42, 0.05, 0.12, 0.27, 0.6, 0.24, 0.25), '#b8424f'],
      [cap([-0.35, -0.22, 0.2], [0.35, -0.22, 0.2], 0.13), '#b8424f', 0.1], [cap([0, -1.0, -0.22], [0, 1.0, -0.22], 0.27), '#eadccf', 0.02]],
      paint: (x, y, z, c, part) => (part === 3 && Math.sin(y * 26) > 0.55 ? c.map(v => v * 0.8) : c), view: [-20, 10] },
    lungs: { parts: [[cone([-0.46, -0.48, 0], [-0.36, 0.56, 0], 0.44, 0.2), '#f19aa7', 0.25], [cone([0.46, -0.5, 0], [0.36, 0.52, 0], 0.42, 0.19), '#f19aa7', 0.25],
      [cap([0, 0.98, 0], [0, 0.28, 0], 0.1), C.pale, 0.05], [cap([0, 0.3, 0], [-0.3, 0.02, 0], 0.08), C.pale, 0.05], [cap([0, 0.3, 0], [0.3, 0.02, 0], 0.08), C.pale, 0.05]],
      cut: [[sph(0.18, -0.38, 0.25, 0.3), 0.1], [box(0, -0.1, 0, 0.1, 0.6, 0.6, 0.05), 0.12]],
      disp: (x, y, z) => 0.008 * Math.sin(30 * x) * Math.sin(30 * y), view: [-12, 6] },
    heart: { parts: [[ell(0.04, -0.14, 0.05, 0.5, 0.7, 0.48, 0.6), C.flesh], [cone([-0.12, 0.12, 0.08], [0.42, -0.68, 0.12], 0.46, 0.1), C.flesh, 0.18],
      [sph(-0.4, 0.34, -0.06, 0.31), '#b33748', 0.12], [sph(0.26, 0.42, -0.2, 0.28), '#b33748', 0.12],
      [tube([[-0.02, 0.3, -0.05, 0.17], [-0.02, 0.74, 0, 0.16], [0.2, 0.93, -0.02, 0.15], [0.42, 0.82, -0.12, 0.14], [0.5, 0.42, -0.28, 0.13]]), '#dd5a61', 0.06],
      [tube([[0.16, 0.24, 0.26, 0.15], [0.22, 0.6, 0.2, 0.14], [0.36, 0.74, 0.05, 0.12]]), '#6d77d6', 0.06],
      [cap([-0.38, 0.5, -0.08], [-0.38, 0.98, -0.08], 0.12), C.vein, 0.05]],
      view: [-10, 6] },
    liver: { parts: [[ell(-0.22, 0.04, 0, 0.88, 0.5, 0.56, -0.1), '#8e3b2d'], [ell(0.52, 0.12, 0.08, 0.5, 0.26, 0.4, 0.15), '#8e3b2d', 0.25],
      [ell(-0.12, -0.36, 0.38, 0.12, 0.2, 0.12, 0.4), '#6c9a46', 0.04]],
      cut: [[(x, y, z) => y + 0.3 - 0.22 * x, 0.18]], view: [-20, 18] },
    spleen: { parts: [[scaleZ(tube([[-0.55, -0.55, 0, 0.16], [-0.62, 0, 0, 0.3], [-0.3, 0.5, 0, 0.32], [0.2, 0.62, 0, 0.26], [0.6, 0.38, 0, 0.15]]), 1.6), '#7d3559']],
      disp: (x, y, z) => 0.012 * Math.sin(12 * x + 4 * y), view: [-15, 8] },
    pancreas: { parts: [[tube([[-0.8, -0.2, 0.05, 0.27], [-0.4, -0.06, 0, 0.22], [0.08, 0.04, 0, 0.19], [0.5, 0.18, -0.04, 0.16], [0.86, 0.34, -0.06, 0.12]]), '#e9b47c'],
      [tube([[-0.6, 0.38, 0.1, 0.12], [-1.0, 0.1, 0.12, 0.13], [-0.98, -0.42, 0.12, 0.13], [-0.5, -0.56, 0.12, 0.12], [-0.1, -0.42, 0.1, 0.11]]), '#e39790', 0.04]],
      disp: (x, y, z) => 0.032 * Math.sin(24 * x) * Math.sin(21 * y + 1) * Math.sin(23 * z + 2), view: [-10, 14] },
    kidney: { parts: [[(e => (h => (x, y, z) => smax(e(x, y, z), -h(x, y, z), 0.16))(sph(0.42, 0, 0, 0.27)))(ell(-0.1, 0, 0, 0.44, 0.72, 0.32)), '#9d3b37'], [tube([[0.22, 0, 0, 0.11], [0.4, -0.22, 0, 0.08], [0.36, -0.98, 0.02, 0.055]]), C.ureter, 0.06],
      [cap([0.2, 0.14, 0.02], [0.8, 0.18, 0.02], 0.065), C.red, 0.04], [cap([0.2, 0.04, 0.09], [0.8, 0.02, 0.12], 0.075), C.vein, 0.04]],
      view: [-10, 6] },
    adrenal: { parts: [[ell(0, 0.32, 0, 0.52, 0.36, 0.15), '#e8a63b'], [ell(-0.34, 0.06, 0, 0.3, 0.3, 0.15), '#e8a63b', 0.12], [ell(0.34, 0.06, 0, 0.3, 0.3, 0.15), '#e8a63b', 0.12],
      [ell(0, -0.6, -0.08, 0.52, 0.48, 0.32), '#9d3b37', 0.03]],
      disp: (x, y, z) => (y > -0.15 ? 0.018 * Math.sin(20 * x + 3) * Math.sin(18 * y) : 0), view: [-22, 14] },
    smallint: { parts: [[tube([[-0.7, 0.62, -0.1, 0.12], [-0.2, 0.74, 0.1, 0.12], [0.3, 0.56, 0.22, 0.12], [0.66, 0.66, -0.05, 0.12], [0.74, 0.3, 0.12, 0.12], [0.36, 0.24, -0.22, 0.12],
      [-0.08, 0.38, -0.1, 0.12], [-0.5, 0.26, 0.24, 0.12], [-0.78, 0.0, -0.06, 0.12], [-0.42, -0.14, -0.26, 0.12], [0.0, 0.0, 0.2, 0.12], [0.46, -0.08, 0.24, 0.12],
      [0.78, -0.32, -0.08, 0.12], [0.36, -0.46, -0.24, 0.12], [-0.06, -0.36, 0.1, 0.12], [-0.5, -0.5, 0.22, 0.12], [-0.7, -0.76, -0.1, 0.12], [-0.2, -0.84, 0.06, 0.12],
      [0.3, -0.78, 0.18, 0.12], [0.62, -0.66, 0.0, 0.12]], 3), '#ea9fa1']],
      disp: (x, y, z) => 0.006 * Math.sin(40 * x + 30 * y), view: [-14, 16] },
    colon: { parts: [[tube([[-0.62, -0.62, 0.05, 0.2], [-0.66, -0.1, 0, 0.19], [-0.6, 0.5, 0, 0.19], [-0.3, 0.68, 0.06, 0.18], [0.1, 0.6, 0.12, 0.18], [0.5, 0.66, 0.02, 0.17],
      [0.68, 0.4, 0, 0.16], [0.68, -0.2, 0, 0.16], [0.56, -0.62, 0.08, 0.15], [0.2, -0.56, 0.16, 0.14], [0.02, -0.74, 0.08, 0.13], [0, -1.0, 0, 0.12]], 5), '#d88a83'],
      [sph(-0.6, -0.78, 0.08, 0.17), '#d88a83', 0.1]],
      disp: (x, y, z) => 0.03 * Math.pow(Math.max(0, Math.sin((Math.abs(x) * 1.5 + y) * 15)), 2) - 0.012, view: [-10, 8] },
    muscle: { parts: [[cone([0, 0, 0], [0.05, 0.72, 0], 0.37, 0.11), '#c03b42', 0.25], [cone([0, 0, 0], [-0.05, -0.72, 0], 0.37, 0.11), '#c03b42', 0.25],
      [cap([0.05, 0.66, 0], [0.08, 1.0, 0], 0.07), C.pale, 0.05], [cap([-0.05, -0.66, 0], [-0.08, -1.0, 0], 0.07), C.pale, 0.05]],
      disp: (x, y, z) => (Math.abs(y) < 0.75 ? 0.014 * Math.sin(16 * Math.atan2(z, x)) : 0),
      paint: (x, y, z, c, part) => (part < 2 && Math.sin(16 * Math.atan2(z, x)) > 0.7 ? c.map(v => v * 0.82) : c), view: [-10, 6] },
    adipose: { parts: [[sph(0, 0, 0, 0.32), '#f5d98a'], [sph(0.42, 0.18, 0.05, 0.27), '#f5d98a', 0.07], [sph(-0.4, 0.2, -0.05, 0.28), '#f5d98a', 0.07], [sph(0.1, 0.5, 0.05, 0.25), '#f5d98a', 0.07],
      [sph(-0.2, -0.42, 0.1, 0.27), '#f5d98a', 0.07], [sph(0.36, -0.36, -0.05, 0.26), '#f5d98a', 0.07], [sph(-0.62, -0.18, 0.08, 0.22), '#f5d98a', 0.07], [sph(0.68, -0.08, 0.1, 0.21), '#f5d98a', 0.07],
      [sph(-0.28, 0.6, 0.0, 0.2), '#f5d98a', 0.07], [sph(0.15, 0.05, 0.38, 0.22), '#f5d98a', 0.07], [sph(-0.1, -0.1, -0.38, 0.25), '#f5d98a', 0.07],
      [tube([[-0.9, 0.7, 0.3, 0.035], [-0.4, 0.42, 0.35, 0.035], [0.1, 0.36, 0.42, 0.03], [0.5, 0.3, 0.32, 0.03]]), C.red, 0.02]], view: [-15, 10] },
    artery: { parts: [[tube([[-0.46, -0.95, 0.1, 0.19], [-0.46, 0.1, 0.1, 0.19], [-0.22, 0.58, 0, 0.18], [0.22, 0.58, -0.06, 0.17], [0.46, 0.15, -0.1, 0.16], [0.46, -0.95, -0.1, 0.15]]), '#d84a52'],
      [cap([-0.2, 0.6, 0], [-0.26, 1.0, 0], 0.075), '#d84a52', 0.06], [cap([0.0, 0.66, -0.03], [0.0, 1.0, -0.03], 0.065), '#d84a52', 0.06], [cap([0.18, 0.62, -0.05], [0.26, 1.0, -0.05], 0.065), '#d84a52', 0.06]],
      cut: [[(x, y, z) => y + 0.9, 0.02], [(x, y, z) => Math.max(hyp(x + 0.46, z - 0.1) - 0.1, y + 0.75), 0.02], [(x, y, z) => Math.max(hyp(x - 0.46, z + 0.1) - 0.08, y + 0.75), 0.02]],
      paint: (x, y, z, c) => (y < -0.86 ? hex('#f3d08a') : c), view: [-10, 14] },
    bladder: { parts: [[ell(0, 0.05, 0, 0.62, 0.55, 0.55), '#e6ad9c'], [cone([0, -0.42, 0], [0, -0.92, 0], 0.18, 0.07), '#e6ad9c', 0.12],
      [tube([[-0.42, 0.22, -0.22, 0.06], [-0.7, 0.6, -0.26, 0.055], [-0.74, 1.0, -0.26, 0.05]]), C.ureter, 0.05], [tube([[0.42, 0.22, -0.22, 0.06], [0.7, 0.6, -0.26, 0.055], [0.74, 1.0, -0.26, 0.05]]), C.ureter, 0.05]],
      cut: [[sph(0, 0.85, 0.1, 0.42), 0.25]], view: [-12, 12] },
    breast: { parts: [[ell(0, 0, 0, 0.74, 0.68, 0.5), '#f0c2aa'], [sph(0, -0.06, 0.49, 0.075), '#b8775f', 0.05], [box(0, 0, -0.12, 0.92, 0.88, 0.09, 0.04), '#e6b49c', 0.06]],
      cut: [[(x, y, z) => z + 0.05, 0.08]], paint: (x, y, z, c) => (z > 0.2 && hyp(x, y + 0.06) < 0.2 ? hex('#c98a70') : c), view: [-55, 10] },
    cervix: { parts: [[cap([0, 0.02, -0.45], [0, 0, 0.45], 0.5), '#e5a2ad'], [cone([0, 0.2, -0.55], [0, 0.42, -0.7], 0.5, 0.36), '#df8f9e', 0.15]],
      cut: [[ell(0, 0, 0.94, 0.16, 0.07, 0.16), 0.05]], paint: (x, y, z, c) => (z > 0.8 && hyp(x, y) < 0.24 ? hex('#cf7f8f') : c), view: [-25, 18] },
    esophagus: { parts: [[tube([[0, 1.0, 0, 0.21], [0.06, 0.4, 0.05, 0.21], [-0.04, -0.3, 0.02, 0.2], [0.08, -0.85, 0.06, 0.22], [0.25, -1.0, 0.1, 0.28]]), '#dc8a8c']],
      cut: [[(x, y, z) => 0.95 - y, 0.02], [(x, y, z) => Math.max(hyp(x, z) - 0.09 - 0.03 * Math.cos(6 * Math.atan2(z, x)), 0.82 - y), 0.02]],
      disp: (x, y, z) => 0.01 * Math.sin(30 * y), paint: (x, y, z, c) => (y > 0.9 && hyp(x, z) < 0.18 ? hex('#f0b8b8') : c), view: [-10, 28] },
    fallopian: { parts: [[tube([[-0.95, -0.38, 0, 0.09], [-0.45, 0.12, 0.05, 0.09], [0.1, 0.38, 0.05, 0.1], [0.55, 0.28, 0, 0.13]]), '#e8a3b7'],
      [cone([0.55, 0.28, 0], [0.82, -0.04, 0.05], 0.13, 0.28), '#e8a3b7', 0.08],
      ...[0, 1, 2, 3, 4, 5].map(k => { const a = -1.9 + k * 0.55; return [cap([0.86 + 0.18 * Math.cos(a), -0.08 + 0.18 * Math.sin(a), 0.05], [0.86 + 0.42 * Math.cos(a), -0.08 + 0.42 * Math.sin(a), 0.05 + 0.04 * Math.sin(3 * k)], 0.045), '#eab0c2', 0.04]; }),
      [ell(0.32, -0.42, 0.12, 0.24, 0.15, 0.15, 0.3), '#f1cbc3', 0.02]],
      cut: [[sph(0.92, -0.12, 0.12, 0.16), 0.05]], view: [-12, 10] },
    salivary: { parts: [[tube([[0, 0.95, 0, 0.06], [0, 0.45, 0, 0.055], [-0.1, 0.1, 0, 0.045]]), C.pale],
      ...[[-0.35, 0.3, 0.05], [0.3, 0.32, 0], [-0.1, 0.05, 0.25], [0.18, 0.02, -0.2], [-0.45, -0.1, -0.1], [0.45, -0.08, 0.12], [-0.2, -0.38, 0.12], [0.2, -0.4, -0.05],
        [0, -0.68, 0.06], [-0.5, -0.5, 0.0], [0.52, -0.46, 0.0], [0.05, 0.38, 0.22], [-0.08, -0.12, -0.32]].map(p => [sph(p[0], p[1], p[2], 0.21), '#e6b08c', 0.05])],
      disp: (x, y, z) => 0.012 * Math.sin(28 * x) * Math.sin(26 * y) * Math.sin(27 * z), view: [-15, 10] },
    nerve: { parts: [[(c => (x, y, z) => smax(c(x, y, z), x - 0.5, 0.03))(cap([-0.8, 0, 0], [0.7, 0, 0], 0.34)), '#e9cf86'],
      ...[[0, 0], [0.17, 0.05], [-0.15, 0.1], [0.05, -0.17], [-0.12, -0.12], [0.16, -0.12], [0.02, 0.18]].map(([py, pz]) => [cap([0.2, py, pz], [0.84, py * 1.1, pz * 1.1], 0.085), '#f6ebbe', 0.01])],
      view: [-34, 12] },
    ovary: { parts: [[ell(0, 0, 0, 0.78, 0.48, 0.44, 0.15), '#f0c2bc'], ...[[0.35, 0.3, 0.2, 0.15], [-0.4, 0.26, 0.18, 0.12], [0.05, 0.36, 0.28, 0.1], [-0.15, -0.18, 0.4, 0.13], [0.5, -0.12, 0.3, 0.11], [-0.6, -0.02, 0.22, 0.09]]
      .map(p => [sph(p[0], p[1], p[2], p[3]), '#f8d9cf', 0.06])], paint: (x, y, z, c) => (hyp(x + 0.3, y + 0.25, z - 0.25) < 0.16 ? hex('#fbf0e4') : c), view: [-15, 12] },
    pituitary: { parts: [[sph(0, -0.3, 0.16, 0.42), '#d8858d'], [sph(0, -0.22, -0.26, 0.3), '#ead0b6', 0.1], [cone([0, 0.04, -0.18], [0, 0.98, -0.08], 0.13, 0.08), '#ead0b6', 0.1]],
      view: [-55, 12] },
    prostate: { parts: [[cone([0, 0.3, 0], [0, -0.55, 0.05], 0.62, 0.24), '#cf8e7e', 0.15], [cap([0, 1.0, 0], [0, -1.0, 0.06], 0.09), C.pale, 0.04],
      [ell(-0.46, 0.56, -0.32, 0.33, 0.14, 0.14, 0.5), '#e0b48f', 0.05], [ell(0.46, 0.56, -0.32, 0.33, 0.14, 0.14, -0.5), '#e0b48f', 0.05]],
      disp: (x, y, z) => 0.015 * Math.sin(12 * x) * Math.sin(14 * y), view: [-14, 12] },
    skin: { parts: [[box(0, -0.18, 0, 0.86, 0.52, 0.6, 0.06), '#f2aba2'],
      ...[[-0.5, 0.1], [-0.1, -0.25], [0.25, 0.2], [0.55, -0.2]].map(([px, pz]) => [cap([px, -0.05, pz], [px + 0.2, 0.7, pz + 0.12], 0.022), '#4a3a32', 0.005])],
      disp: (x, y, z) => (y > 0.2 ? 0.03 * Math.sin(9 * x) * Math.sin(7 * z) : 0),
      paint: (x, y, z, c, part) => (part > 0 ? c : y > 0.26 ? hex('#e9be97') : y < -0.32 ? (Math.sin(20 * x) * Math.sin(20 * z) > 0.2 ? hex('#f6dd8c') : hex('#efcf78')) : c), view: [-25, 22] },
    stomach: { parts: [[tube([[-0.18, 1.0, 0, 0.1], [-0.08, 0.72, 0, 0.17], [0.25, 0.64, 0, 0.42], [0.22, 0.12, 0, 0.46], [0.04, -0.36, 0, 0.38], [-0.36, -0.56, 0, 0.27], [-0.7, -0.42, 0, 0.14], [-0.92, -0.2, 0, 0.12]]), '#e39498']],
      disp: (x, y, z) => 0.006 * Math.sin(30 * x + 20 * y), view: [-10, 6] },
    testis: { parts: [[ell(0, 0, 0, 0.42, 0.62, 0.45, -0.15), '#f0d4c6'], [tube([[0.32, 0.62, -0.08, 0.14], [0.46, 0.2, -0.26, 0.11], [0.4, -0.36, -0.26, 0.1], [0.24, -0.66, -0.14, 0.08]]), '#d79a95', 0.06],
      [tube([[0.24, -0.66, -0.14, 0.05], [0.4, -0.5, -0.36, 0.05], [0.42, 0.2, -0.45, 0.05], [0.32, 1.0, -0.4, 0.05]]), '#e8cfae', 0.03]], view: [-40, 8] },
    uterus: { parts: [[scaleZ(cone([0, 0.32, 0], [0, -0.52, 0], 0.5, 0.22), 1.35), '#e38e9c', 0.2], [cap([0, -0.5, 0], [0, -0.86, 0], 0.18), '#e7a2ad', 0.08],
      [tube([[-0.4, 0.5, 0, 0.07], [-0.72, 0.6, 0, 0.06], [-0.95, 0.38, 0.02, 0.06], [-0.92, 0.14, 0.04, 0.1]]), '#ecaabd', 0.05],
      [tube([[0.4, 0.5, 0, 0.07], [0.72, 0.6, 0, 0.06], [0.95, 0.38, 0.02, 0.06], [0.92, 0.14, 0.04, 0.1]]), '#ecaabd', 0.05],
      [ell(-0.66, 0.16, 0.06, 0.18, 0.12, 0.12, 0.4), '#f2cdc4', 0.02], [ell(0.66, 0.16, 0.06, 0.18, 0.12, 0.12, -0.4), '#f2cdc4', 0.02]], view: [-12, 10] },
    vagina: { parts: [[scaleZ(cone([0, 0.62, 0], [0, -0.86, 0], 0.3, 0.36), 1.3), '#e39aa5', 0.1], [sph(0, 0.72, 0, 0.3), '#e5a2ad', 0.1]],
      cut: [[(x, y, z) => y + 0.95, 0.02], [(x, y, z) => Math.max(hyp(x, z * 1.8) - 0.16, y + 0.7), 0.04]],
      disp: (x, y, z) => 0.014 * Math.sin(34 * y), paint: (x, y, z, c, part) => (part === 1 && y > 0.85 && hyp(x, z) < 0.08 ? hex('#c9737f') : c), view: [-20, 22] },
    // (extra: not one of MICRO_DATA's organs, so not in ids, the queue or the gallery's count: built only when asked for)
    // the bone marrow, for the PET story's network: a short piece of a long bone (its knee end whole, two knuckles
    // capped with cartilage), cut through at the other end, where the red marrow shows inside a ring of hard bone,
    // sunk a little; built along the bone's axis (BONE: the room's frame into the bone's), then leant to show the cut
    marrow: { extra: true, parts: [[inBone(cone([0, -0.25, 0], [0, 0.2, 0], 0.17, 0.13)), '#e6d9bf'], [inBone(cone([0, 0.2, 0], [0, 0.74, 0], 0.13, 0.17)), '#e6d9bf', 0.12],
      [inBone(ell(-0.16, -0.46, 0.04, 0.17, 0.16, 0.2)), '#ecdfc6', 0.12], [inBone(ell(0.16, -0.46, 0.04, 0.17, 0.16, 0.2)), '#ecdfc6', 0.12]],
      cut: [[inBone((x, y, z) => 0.62 - y), 0.04]],
      // (the marrow sunk a little into the cut: a shallow dish, smooth, so no wall thinner than the grid)
      disp: inBone((x, y, z) => (y > 0.42 ? 0.045 * Math.max(0, 1 - (x * x + z * z) / 0.011) * clamp((y - 0.42) / 0.16, 0, 1) : 0)),
      paint: (x, y, z, c) => {
        const [bx, by, bz] = BONE(x, y, z), r = hyp(bx, bz);
        // the marrow: red, with the pale lace of spongy bone through it; the cut ring and the cartilage paler than the shaft
        if (by > 0.48 && r < 0.104) return Math.sin(52 * bx + 5 * Math.sin(31 * bz)) * Math.sin(49 * bz + 4 * Math.sin(29 * bx)) > 0.45 ? hex('#e7b49c') : hex(r < 0.07 ? '#a5212f' : '#c22f3e');
        if (by > 0.575) return hex('#f6eedc');
        if (by < -0.52) return hex('#e9eef0');
        return c;
      }, view: [-15, 10], res: 34 },
  };
  // MICRO_DATA's organs by name -> model
  const BYNAME = { 'adipose': 'adipose', 'adrenal gland': 'adrenal', 'artery': 'artery', 'bladder': 'bladder', 'brain': 'brain', 'breast': 'breast', 'cervix': 'cervix',
    'colon': 'colon', 'esophagus': 'esophagus', 'fallopian tube': 'fallopian', 'heart': 'heart', 'kidney': 'kidney', 'liver': 'liver', 'lung': 'lungs',
    'minor salivary gland': 'salivary', 'muscle': 'muscle', 'nerve': 'nerve', 'ovary': 'ovary', 'pancreas': 'pancreas', 'pituitary': 'pituitary',
    'prostate': 'prostate', 'skin': 'skin', 'small intestine': 'smallint', 'spleen': 'spleen', 'stomach': 'stomach', 'testis': 'testis', 'thyroid': 'thyroid',
    'uterus': 'uterus', 'vagina': 'vagina' };
  const ids = Object.keys(ORG).filter(id => !ORG[id].extra), extra = Object.keys(ORG).filter(id => ORG[id].extra);
  const idOf = name => BYNAME[String(name || '').trim().toLowerCase()] || null;
  for (const id in ORG) { const o = ORG[id]; o.parts = o.parts.map(p => ({ f: p[0], c: hex(p[1]), k: p[2] || 0.06 })); o.cut = (o.cut || []).map(c => ({ f: c[0], k: c[1] })); }

  // the field, and the colour where a point lies (the nearest part's, blended softly near seams)
  const dv = new Float64Array(24);
  function field(o, x, y, z) {
    const P = o.parts;
    let d = 1e9;
    for (let i = 0; i < P.length; i++) { const v = P[i].f(x, y, z); dv[i] = v; d = i ? smin(d, v, P[i].k) : v; }
    for (const c of o.cut) d = smax(d, -c.f(x, y, z), c.k);
    return o.disp ? d + o.disp(x, y, z) : d;
  }
  let fieldLast = 0;
  function colourAt(o, x, y, z) {
    fieldLast = field(o, x, y, z);
    const P = o.parts;
    let m = 1e9, mi = 0;
    for (let i = 0; i < P.length; i++) if (dv[i] < m) { m = dv[i]; mi = i; }
    const c = [0, 0, 0];
    let ws = 0;
    for (let i = 0; i < P.length; i++) { const w = Math.exp(-(dv[i] - m) / 0.025); ws += w; for (let q = 0; q < 3; q++) c[q] += P[i].c[q] * w; }
    let col = c.map(v => v / ws);
    if (o.paint) col = o.paint(x, y, z, col, mi);
    return col;
  }

  // ------------------------------------------------------------ surface nets
  // a coarse pass finds the box the organ fills; then a grid of about RES cells along its longest side is sampled,
  // each cell the surface crosses gets a vertex (the mean of the crossings, pulled onto the surface), and a quad joins
  // the four cells round every crossed grid edge. Normals from the field's gradient; colours darkened in creases (how
  // far the field stays below the distance a little way out along the normal)
  const MESH = {};
  function* polygonise(id, RES = ORG[id].res || 24) {
    const o = ORG[id], f = (x, y, z) => field(o, x, y, z);
    // (the coarse grid's values also spare the fine grid: a fine point in a coarse cell far from the surface takes its sign)
    const cg = 16, ch = 2.4 / cg, c1 = cg + 1, CF = new Float32Array(c1 * c1 * c1), lo = [9, 9, 9], hi = [-9, -9, -9];
    for (let i = 0; i <= cg; i++) for (let j = 0; j <= cg; j++) for (let k = 0; k <= cg; k++) {
      const x = -1.2 + i * ch, y = -1.2 + j * ch, z = -1.2 + k * ch, d = CF[(i * c1 + j) * c1 + k] = f(x, y, z);
      if (d < ch) { const p = [x, y, z]; for (let q = 0; q < 3; q++) { lo[q] = Math.min(lo[q], p[q] - ch); hi[q] = Math.max(hi[q], p[q] + ch); } }
      if (k === cg) yield;   // (a row at a time: a whole pass of an intricate organ took up to 0.1 s)
    }
    const far = new Int8Array(cg * cg * cg), M = 1.9 * ch;
    for (let i = 0; i < cg; i++) for (let j = 0; j < cg; j++) for (let k = 0; k < cg; k++) {
      let s = 0;
      for (let c = 0; c < 8; c++) { const v = CF[((i + (c & 1)) * c1 + j + (c >> 1 & 1)) * c1 + k + (c >> 2 & 1)]; s += v > M ? 1 : v < -M ? -1 : 0; }
      far[(i * cg + j) * cg + k] = s === 8 ? 1 : s === -8 ? -1 : 0;
    }
    const h = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / RES;
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2;
    for (let q = 0; q < 3; q++) lo[q] -= h * 0.5;
    const F = new Float32Array(nx * ny * nz), id3 = (i, j, k) => (i * ny + j) * nz + k, cc = v => Math.min(cg - 1, Math.max(0, Math.floor((v + 1.2) / ch)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
      const x = lo[0] + i * h, y = lo[1] + j * h, z = lo[2] + k * h, fr = far[(cc(x) * cg + cc(y)) * cg + cc(z)];
      F[id3(i, j, k)] = fr ? fr * M : f(x, y, z);
      if (k === nz - 1) yield;   // (a row at a time, so a slice of 3 ms stays near 3 ms)
    }
    const VI = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], Cl = [];
    const EG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv = new Float64Array(8), e = 0.004;
    for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) for (let k = 0; k < nz - 1; k++) {
      let neg = 0;
      for (let c = 0; c < 8; c++) { cv[c] = F[id3(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]; if (cv[c] < 0) neg++; }
      if (neg === 0 || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, ne = 0;
      for (const [a, b] of EG) {
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        const t = cv[a] / (cv[a] - cv[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; ne++;
      }
      let x = lo[0] + (i + sx / ne) * h, y = lo[1] + (j + sy / ne) * h, z = lo[2] + (k + sz / ne) * h;
      // (the gradient from four samples on a tetrahedron; the colour from the value's own evaluation; one look outwards
      // for the creases)
      const col = colourAt(o, x, y, z), d = fieldLast;
      const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), w = f(x + e, y + e, z + e);
      const gx = a - b - c + w, gy = -a - b + c + w, gz = -a + b - c + w, gl = hyp(gx, gy, gz) || 1;
      const nxv = gx / gl, nyv = gy / gl, nzv = gz / gl, pull = clamp(d, -h * 0.5, h * 0.5);
      x -= nxv * pull; y -= nyv * pull; z -= nzv * pull;
      const oc = Math.max(0, 0.14 - f(x + nxv * 0.14, y + nyv * 0.14, z + nzv * 0.14));
      const ko = clamp(1 - 4.6 * oc, 0.42, 1);
      VI[id3(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(nxv, nyv, nzv); Cl.push(col[0] * ko, col[1] * ko, col[2] * ko);
      if (P.length % 60 === 0) yield;
    }
    const I = [];
    const quad = (a, b, c, d, dir, axis) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      // wound to face out: compare the quad's normal with the crossing's direction
      const ux = P[3 * c] - P[3 * a], uy = P[3 * c + 1] - P[3 * a + 1], uz = P[3 * c + 2] - P[3 * a + 2], vx = P[3 * d] - P[3 * b], vy = P[3 * d + 1] - P[3 * b + 1], vz = P[3 * d + 2] - P[3 * b + 2];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx][axis];
      if (n * dir >= 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
    };
    for (let i = 1; i < nx - 1; i++) for (let j = 1; j < ny - 1; j++) for (let k = 1; k < nz - 1; k++) {
      if (k === 1 && j === 1) yield;   // (a plane at a time: v136, the quads went in one go, 1 to 2 ms)
      const v0 = F[id3(i, j, k)];
      if (i < nx - 1 && (v0 < 0) !== (F[id3(i + 1, j, k)] < 0)) quad(VI[id3(i, j - 1, k - 1)], VI[id3(i, j, k - 1)], VI[id3(i, j, k)], VI[id3(i, j - 1, k)], v0 < 0 ? 1 : -1, 0);
      if (j < ny - 1 && (v0 < 0) !== (F[id3(i, j + 1, k)] < 0)) quad(VI[id3(i - 1, j, k - 1)], VI[id3(i - 1, j, k)], VI[id3(i, j, k)], VI[id3(i, j, k - 1)], v0 < 0 ? 1 : -1, 1);
      if (k < nz - 1 && (v0 < 0) !== (F[id3(i, j, k + 1)] < 0)) quad(VI[id3(i - 1, j - 1, k)], VI[id3(i, j - 1, k)], VI[id3(i, j, k)], VI[id3(i - 1, j, k)], v0 < 0 ? 1 : -1, 2);
    }
    // centred and scaled to fit a unit sphere
    let cx = 0, cy = 0, cz = 0, r = 0;
    const nv = P.length / 3;
    for (let v = 0; v < nv; v++) { cx += P[3 * v]; cy += P[3 * v + 1]; cz += P[3 * v + 2]; }
    cx /= nv || 1; cy /= nv || 1; cz /= nv || 1;
    for (let v = 0; v < nv; v++) r = Math.max(r, hyp(P[3 * v] - cx, P[3 * v + 1] - cy, P[3 * v + 2] - cz));
    const pos = new Float32Array(P.length);
    for (let v = 0; v < nv; v++) { pos[3 * v] = (P[3 * v] - cx) / r; pos[3 * v + 1] = (P[3 * v + 1] - cy) / r; pos[3 * v + 2] = (P[3 * v + 2] - cz) / r; }
    return { pos, nrm: new Float32Array(N), col: new Float32Array(Cl), idx: I.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), view: o.view || [-15, 10] };
  }
  // a model now (finishing one under way), or built ahead between frames, in slices of at most ms milliseconds
  const JOB = {};
  const run = (id, until) => {
    const g = JOB[id] || (JOB[id] = polygonise(id));
    for (;;) { const r = g.next(); if (r.done) { MESH[id] = r.value; delete JOB[id]; return true; } if (performance.now() > until) return false; }
  };
  const geo = id => (!ORG[id] ? null : MESH[id] || (run(id, Infinity), MESH[id]));
  // the queue: each organ's model and then its picture, one organ after another, so pictures come one by one from the
  // start (not all at the end); want(id) puts an organ at the front (the one a pane or the body shows now)
  const QUEUE = ids.slice();
  let ver = 0;
  const want = id => { const i = QUEUE.indexOf(id); if (i > 0) { QUEUE.splice(i, 1); QUEUE.unshift(id); } };
  function step(ms) {
    const until = performance.now() + ms;
    while (QUEUE.length) {
      const id = QUEUE[0];
      if (!MESH[id]) { if (!run(id, until)) return false; ver++; }
      if (!drawPic(id, 64, until)) return false;
      QUEUE.shift(); ver++;
      if (performance.now() > until) break;
    }
    return !QUEUE.length;
  }
  // another story's own list (the PET story's network, the marrow among them): those not built yet, in slices of at most
  // ms milliseconds, without the queue or the pictures; true once all are
  function build(list, ms) {
    const until = performance.now() + ms;
    for (const id of list) if (ORG[id] && !MESH[id]) { if (!run(id, until)) return false; ver++; }
    return true;
  }
  const ready = () => ids.every(id => MESH[id]);
  const built = () => ids.filter(id => MESH[id]).length;

  // ------------------------------------------------------------ a lighter copy, for where a model is small on screen
  // (the atlas's 40 plates): its vertices merged on a grid twice as coarse as it was built on (vertex clustering: the
  // mean place, colour and normal of each cell's vertices; triangles that collapse are dropped), about a third of its
  // triangles. Made once, on first use, from the built model (no new field evaluations)
  const LITE = {};
  function lite(id) {
    if (LITE[id]) return LITE[id];
    const g = geo(id);
    if (!g) return null;
    const cs = 4 / ((ORG[id] && ORG[id].res) || 24), nv = g.pos.length / 3, to = new Int32Array(nv), cell = new Map(), P = [], N = [], C = [], W = [];
    const ix = v => Math.floor((v + 1.5) / cs);
    for (let v = 0; v < nv; v++) {
      const k = ix(g.pos[3 * v]) + 64 * (ix(g.pos[3 * v + 1]) + 64 * ix(g.pos[3 * v + 2]));
      let j = cell.get(k);
      if (j === undefined) { j = W.length; cell.set(k, j); P.push(0, 0, 0); N.push(0, 0, 0); C.push(0, 0, 0); W.push(0); }
      for (let q = 0; q < 3; q++) { P[3 * j + q] += g.pos[3 * v + q]; N[3 * j + q] += g.nrm[3 * v + q]; C[3 * j + q] += g.col[3 * v + q]; }
      W[j]++; to[v] = j;
    }
    for (let j = 0; j < W.length; j++) {
      const nl = hyp(N[3 * j], N[3 * j + 1], N[3 * j + 2]) || 1;
      for (let q = 0; q < 3; q++) { P[3 * j + q] /= W[j]; C[3 * j + q] /= W[j]; N[3 * j + q] /= nl; }
    }
    const I = [], seen = new Set();
    for (let i = 0; i < g.idx.length; i += 3) {
      const a = to[g.idx[i]], b = to[g.idx[i + 1]], c = to[g.idx[i + 2]];
      if (a === b || b === c || a === c) continue;
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = (lo * W.length + (a + b + c - lo - hi)) * W.length + hi;   // (a number, not a sorted string: 3 times quicker)
      if (seen.has(key)) continue;
      seen.add(key); I.push(a, b, c);
    }
    return (LITE[id] = { pos: new Float32Array(P), nrm: new Float32Array(N), col: new Float32Array(C), idx: W.length > 65535 ? new Uint32Array(I) : new Uint16Array(I), view: g.view });
  }

  // ------------------------------------------------------------ one geometry for several models
  // aSlot: which model (its index in the list); the material places, turns and lights each (shader(n)); opts.lite: the
  // lighter copies
  function merged(list, opts = {}) {
    const one = opts.lite ? lite : geo;
    const G = list.map(id => one(id) || one('stomach'));
    const nv = G.reduce((s, g) => s + g.pos.length / 3, 0), ni = G.reduce((s, g) => s + g.idx.length, 0);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), slot = new Float32Array(nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v0 = 0, i0 = 0;
    G.forEach((g, s) => {
      pos.set(g.pos, 3 * v0); nrm.set(g.nrm, 3 * v0); col.set(g.col, 3 * v0); slot.fill(s, v0, v0 + g.pos.length / 3);
      for (let i = 0; i < g.idx.length; i++) idx[i0 + i] = g.idx[i] + v0;
      v0 += g.pos.length / 3; i0 += g.idx.length;
    });
    return { pos, nrm, col, slot, idx, tris: ni / 3 };
  }
  // GLSL for a lit material over a merged geometry: uP[n] place (xyz) and size (w), uQ[n] alpha (x), glow (y), turn (z,
  // radians about y), and how far the model takes its level colour uTint (w). Light from over the viewer's left shoulder.
  // o.tints: a colour per model instead (uT[n], the PET story's network: each organ in its own colour)
  function shader(n, o = {}) {
    const tint = o.tints ? 'uT[s]' : 'uTint';
    return {
      vertex: `
attribute vec3 aCol; attribute float aSlot;
uniform vec4 uP[${n}], uQ[${n}]; uniform vec3 ${o.tints ? `uT[${n}]` : 'uTint'};
varying vec3 vC, vN, vV; varying float vA, vG;
void main() {
  int s = int(aSlot + 0.5);
  vec4 P = uP[s], Q = uQ[s];
  float c = cos(Q.z), sn = sin(Q.z);
  vec3 p = vec3(position.x * c + position.z * sn, position.y, -position.x * sn + position.z * c);
  vec3 nr = vec3(normal.x * c + normal.z * sn, normal.y, -normal.x * sn + normal.z * c);
  vec4 mv = modelViewMatrix * vec4(P.xyz + p * P.w, 1.0);
  vN = normalize(normalMatrix * nr); vV = -mv.xyz;
  vC = mix(aCol, ${tint} * (0.55 + 0.45 * dot(aCol, vec3(0.33))), Q.w); vA = Q.x; vG = Q.y;
  gl_Position = projectionMatrix * mv;
  if (Q.x < 0.004 || P.w < 1e-4) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragment: `
uniform float uA;
varying vec3 vC, vN, vV; varying float vA, vG;
void main() {
  float a = vA * uA;
  if (a < 0.01) discard;
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.4), sp = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);
  vec3 col = vC * (0.26 + 0.24 * hemi + 0.72 * df) + mix(vC, vec3(1.0), 0.6) * fr * (0.35 + 0.6 * vG) + vec3(sp * 0.28) + vC * vG * 0.35;
  gl_FragColor = vec4(col, a);
}`,
    };
  }

  // ------------------------------------------------------------ pictures (a painter's renderer on a 2D canvas)
  // (a resumable job, so drawing ahead between frames stays within its slice: a few hundred triangles at a time)
  const PIC = {}, URL = {}, PJOB = {};
  function* picture(id, px) {
    const g = geo(id);
    if (!g || typeof document === 'undefined') return null;
    const S = 2, W = px * S, cv = document.createElement('canvas');
    cv.width = cv.height = W;
    // (both canvases in memory, not on the GPU: a picture's data URL (toDataURL) then needs no read back from the GPU,
    // which waited for the frame being drawn, up to seconds where the GPU is slow, and stalls a headset)
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const [yaw, pitch] = g.view, cyw = Math.cos(yaw * PI / 180), syw = Math.sin(yaw * PI / 180), cp = Math.cos(pitch * PI / 180), sp = Math.sin(pitch * PI / 180);
    const nv = g.pos.length / 3, X = new Float32Array(nv), Y = new Float32Array(nv), Z = new Float32Array(nv), NX = new Float32Array(nv), NY = new Float32Array(nv), NZ = new Float32Array(nv);
    const rot = (x, y, z, o, k) => { const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; o[0][k] = x1; o[1][k] = y2; o[2][k] = z2; };
    for (let v = 0; v < nv; v++) { rot(g.pos[3 * v], g.pos[3 * v + 1], g.pos[3 * v + 2], [X, Y, Z], v); rot(g.nrm[3 * v], g.nrm[3 * v + 1], g.nrm[3 * v + 2], [NX, NY, NZ], v); }
    const sc = W * 0.46, ox = W / 2, oy = W / 2;
    const nt = g.idx.length / 3, ord = new Uint32Array(nt), dep = new Float32Array(nt);
    for (let t = 0; t < nt; t++) { ord[t] = t; dep[t] = Z[g.idx[3 * t]] + Z[g.idx[3 * t + 1]] + Z[g.idx[3 * t + 2]]; }
    ord.sort((a, b) => dep[a] - dep[b]);
    const L = [-0.45, 0.6, 0.65], ll = hyp(...L), Lx = L[0] / ll, Ly = L[1] / ll, Lz = L[2] / ll;
    for (let q = 0; q < nt; q++) {
      const t = ord[q], a = g.idx[3 * t], b = g.idx[3 * t + 1], c = g.idx[3 * t + 2];
      let nx = NX[a] + NX[b] + NX[c], ny = NY[a] + NY[b] + NY[c], nz = NZ[a] + NZ[b] + NZ[c];
      const nl = hyp(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (nz < -0.05) continue;   // facing away
      const df = Math.max(0, nx * Lx + ny * Ly + nz * Lz), hemi = 0.5 + 0.5 * ny, fr = Math.pow(1 - Math.max(0, nz), 2.4);
      const rz = 2 * (nx * Lx + ny * Ly + nz * Lz) * nz - Lz, spc = Math.pow(Math.max(0, rz), 28);
      const col = [0, 1, 2].map(k => { const v = (g.col[3 * a + k] + g.col[3 * b + k] + g.col[3 * c + k]) / 3; return clamp(v * (0.3 + 0.24 * hemi + 0.72 * df) + (v * 0.4 + 0.6) * fr * 0.3 + spc * 0.28, 0, 1); });
      const st = `rgb(${Math.round(col[0] * 255)},${Math.round(col[1] * 255)},${Math.round(col[2] * 255)})`;
      ctx.beginPath();
      ctx.moveTo(ox + X[a] * sc, oy - Y[a] * sc); ctx.lineTo(ox + X[b] * sc, oy - Y[b] * sc); ctx.lineTo(ox + X[c] * sc, oy - Y[c] * sc); ctx.closePath();
      ctx.fillStyle = st; ctx.strokeStyle = st; ctx.lineWidth = 0.7; ctx.fill(); ctx.stroke();
      if (q % 25 === 24) yield;   // (v136: a hundred of them, 2 to 5 ms in a software canvas, now a quarter)
    }
    const out = document.createElement('canvas');
    out.width = out.height = px;
    const o2 = out.getContext('2d', { willReadFrequently: true });
    o2.imageSmoothingEnabled = true; o2.imageSmoothingQuality = 'high';
    o2.drawImage(cv, 0, 0, px, px);
    return out;
  }
  // a picture now (finishing one under way), or drawn ahead until a time
  function drawPic(id, px, until) {
    const key = id + '@' + px;
    if (PIC[key] !== undefined) return true;
    const j = PJOB[key] || (PJOB[key] = picture(id, px));
    for (;;) { const r = j.next(); if (r.done) { PIC[key] = r.value; delete PJOB[key]; return true; } if (performance.now() > until) return false; }
  }
  function canvas(id, px = 64) { drawPic(id, px, Infinity); return PIC[id + '@' + px]; }
  function url(id, px = 64) {
    const key = id + '@' + px;
    if (URL[key] === undefined) { const c = canvas(id, px); try { URL[key] = c ? c.toDataURL() : ''; } catch (e) { URL[key] = ''; } }
    return URL[key];
  }
  // without waiting: the 64 px picture (a canvas, or its data URL) if it is drawn, else null ('') and the organ is
  // wanted next; a model (its mesh) likewise
  const pic = id => { const c = PIC[id + '@64']; if (c === undefined) { want(id); return null; } return c; };
  const picUrl = id => (pic(id) ? url(id, 64) : '');
  const mesh = id => (MESH[id] || (want(id), null));
  // version(): goes up as each model and picture is done (the panes redraw on it); driven: the engine steps the queue
  // itself every frame (the sets then leave it alone; in the harness they step it)
  return { ids, extra, idOf, geo, lite, merged, shader, canvas, url, pic, picUrl, mesh, want, step, build, ready, built, has: id => !!MESH[id], version: () => ver,
    driven: false, names: BYNAME };
})();
return ORGAN3D;
});
// Generated at build time from packages/zoom/src/sets/nucleus.js, unchanged: never edit it here.
const DUSE_ZOOM_NUCLEUS = dOnce(function () {
const SETS = {};
// ---- packages/zoom/src/sets/nucleus.js
// The nucleus (chapter 9; src/SPEC.md; notes in sets/nucleus.md). DRAWN, not data: the double envelope (two skins, the
// cell's nuclear colour) pierced by FACTS n_pores pores (instanced eight-sided rings, the pore complex's eightfold
// symmetry, its size from ZN_DIM), a nucleolus or two (ppicell's place for the big one, so the cell's hand-over meets),
// and 46 chromosome TERRITORIES, not X shapes: each chromosome a soft cloud of points along a seeded, confined random
// walk (one long molecule), its volume in proportion to its length (ZN_MB: GRCh38, Ensembl 116), two copies of 1 to 22,
// X and Y (a man's cell), each chromosome its own colour (both copies alike, as a spectral karyotype paints them).
// Where each sits is a TENDENCY, drawn: gene-poor ones (18 among them) nearer the edge, gene-rich ones (19 among them)
// nearer the middle (Croft et al. 1999, J Cell Biol 145:1119; Boyle et al. 2001 for the others by gene density), and
// the five that carry the ribosomal genes (13, 14, 15, 21, 22) round the nucleolus. One copy of chromosome 18 lit (the
// thread's node, anchor `chr18`; its walk drawn as one thread): near the edge, on the side the story's camera looks
// from in chapter 9 (thread view, az about 212). The network: territories that touch (illustrative, dashed: who sits
// next to whom, drawn). An inset, off to one side, for a moment (nucleus_x): the condensed X form of chromosome 18 that
// appears only in division (drawn).
// Params besides the zoom's: nucleus_web (0 the clouds, the network faint; 1 the network, the clouds dimmed),
// nucleus_x (0..1: the X-form inset, for the story to key while the narration says "Those only appear when a cell
// divides"). Draws: at most 8 (two skins, the pores, the clouds with nucleoli and nodes, chromosome 18's thread, the
// links, the inset).

// GRCh38 chromosome lengths, million letters (Ensembl 116 via the facts checker): 1 to 22, X, Y. Derived numbers: the
// territories' sizes and point counts follow them (no number shown is typed here: FACTS gives those)
const ZN_MB = [249.0, 242.2, 198.3, 190.2, 181.5, 170.8, 159.3, 145.1, 138.4, 133.8, 135.1, 133.3, 114.4, 107.0, 102.0, 90.3,
  83.3, 80.4, 58.6, 64.4, 46.7, 50.8, 156.0, 57.2];
const ZN_NAME = i => (i < 22 ? String(i + 1) : i === 22 ? 'X' : 'Y');
// where each tends to sit (a drawn tendency, not measured places): -1 nearer the edge (gene-poor), 1 nearer the middle
// (gene-rich), 0 between; the ribosomal-gene carriers (acrocentric) sit at the nucleolus
const ZN_RADIAL = { 1: 1, 16: 1, 17: 1, 19: 1, 22: 1, 20: 0.5, 4: -1, 5: -0.5, 13: -1, 18: -1, X: -0.5, Y: -0.5 };
const ZN_NOR = new Set(['13', '14', '15', '21', '22']);
// drawing dimensions (metres; drawn after textbook figures, from memory, not FACTS numbers shown): a pore complex about
// 120 nm across with a central channel about 40 nm; the two membranes about 40 nm apart
const ZN_DIM = { pore: 1.2e-7, channel: 4.0e-8, gap: 4.0e-8 };
// chromosome 18's colour (the chromatin stop paints its loops in it too) and the others' (hues kept off its orange)
const ZN_COL18 = '#ffab52';
function znCol(K, i) {
  if (i === 17) return K.rgb(ZN_COL18);
  const h = (0.16 + ((i * 0.6180339) % 1) * 0.86) % 1, s = 0.5, l = i % 2 ? 0.66 : 0.58;
  const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
// a lit, solid surface for this stop and chromatin's (instanced or not; colour: instanceColor, a vertex aCol with
// opts.acol, or opts.color); its fade is uA times uK (K.solid: it draws see-through only below 1)
function znLit(K, set, opts = {}) {
  const { THREE } = K;
  const m = new THREE.ShaderMaterial({
    side: opts.side || THREE.FrontSide,
    uniforms: { uA: set.uA, uK: { value: 1 }, uC: { value: new THREE.Color(...K.rgb(opts.color || '#ffffff')) }, uE: { value: opts.emit || 0 } },
    vertexShader: (opts.acol ? '#define ACOL\nattribute vec3 aCol;\n' : '') + `uniform vec3 uC; varying vec3 vC, vN, vV;
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uC;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
#ifdef ACOL
  vC = aCol;
#endif
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uA, uK, uE; varying vec3 vC, vN, vV;
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec3 col = vC * (0.34 + 0.72 * df + uE) + mix(vC, vec3(1.0), 0.5) * fr * 0.35;
  gl_FragColor = vec4(col, uA * uK);
}`,
  });
  K.solid(m, 'uK');
  set.mats.push(m);
  return m;
}
// a set's solid materials write depth only at full fade (nothing written to depth while fading)
const znDepth = (ms, a) => { for (const m of ms) m.depthWrite = a * m.uniforms.uK.value >= 0.999; };

SETS.nucleus = function (K) {
  const { THREE, clamp, v3 } = K;
  const set = K.newSet('nucleus');
  const L = ZB.nucleus.L, UM = 2 / Math.pow(10, L);   // one metre in this set's units (its radius-1 ball is 10^L m across)
  const R = K.rng(1809);
  const NCH = ZN_MB.length;
  if (2 * (NCH - 2) + 2 !== ZF('n_chromosomes')) console.warn('zoom nucleus: the chromosome table does not give FACTS n_chromosomes');

  // ------------------------------------------------------------------ the nucleoli (ppicell's place for the big one) --
  // ppicell's cell: nucleus at [-0.12, 0, -0.05] r 0.34, nucleolus at [-0.035, 0.075, 0.025] r 0.095: here in the
  // nucleus's own units, so the cell's nucleolus and this one meet at the hand-over
  const NUCL = [{ c: [0.25, 0.22, 0.22], r: 0.28 }, { c: [0.1, -0.42, -0.3], r: 0.12 }];

  // ------------------------------------------------------------------ the territories --
  // the copies: 1 to 22 twice, X, Y; radius by volume in proportion to length (they fill about half the nucleus)
  const CH = [];
  for (let i = 0; i < NCH; i++) for (let c = 0; c < (i < 22 ? 2 : 1); c++) CH.push({ i, name: ZN_NAME(i), mb: ZN_MB[i], copy: c });
  const MBT = CH.reduce((s, c) => s + c.mb, 0), FILL = 0.5;
  for (const c of CH) {
    c.r = Math.cbrt(FILL * c.mb / MBT) * 0.97;
    const t = ZN_RADIAL[c.name] || 0;
    c.tr = clamp(0.47 - 0.24 * t, 0.15, 0.95 - c.r);   // the radius it tends to sit at
    c.nor = ZN_NOR.has(c.name);
    c.p = v3.mul(K.unit(R), 0.3 + 0.4 * R());
  }
  // chromosome 18's lit copy: fixed near the edge, at the upper left as the story's camera sees it in chapter 9 (az 212,
  // el 12: the thread's view then), a little towards it
  const lit = CH.find(c => c.name === '18' && c.copy === 0), D18 = v3.norm([0.4, 0.82, -0.42]);
  lit.p = v3.mul(D18, 0.96 - lit.r * 0.95); lit.fixed = true;
  // relax: push apart where they overlap, out of the nucleoli, towards their own radius (or the nucleolus's skin)
  for (let it = 0; it < 260; it++) {
    for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) {
      const A = CH[a], B = CH[b], d = v3.sub(B.p, A.p), l = v3.len(d) || 1e-6, m = 0.92 * (A.r + B.r);
      if (l >= m) continue;
      const push = (m - l) * 0.5, wa = A.fixed ? 0 : B.fixed ? 1 : 0.5, wb = 1 - wa;
      A.p = v3.sub(A.p, v3.mul(d, push * 2 * wa / l)); B.p = v3.add(B.p, v3.mul(d, push * 2 * wb / l));
    }
    for (const c of CH) {
      if (c.fixed) continue;
      for (const n of NUCL) {
        const d = v3.sub(c.p, n.c), l = v3.len(d) || 1e-6, m = n.r + 0.55 * c.r;
        if (l < m) c.p = v3.add(n.c, v3.mul(d, m / l));
        else if (c.nor && n === NUCL[0]) c.p = v3.add(c.p, v3.mul(d, -0.06 * (l - m) / l));   // drawn to the nucleolus
      }
      const l = v3.len(c.p) || 1e-6;
      if (!c.nor) c.p = v3.mul(c.p, 1 + 0.05 * (c.tr - l) / l);
      const lm = 0.97 - 0.8 * c.r;
      if (v3.len(c.p) > lm) c.p = v3.mul(c.p, lm / v3.len(c.p));
    }
  }

  // ------------------------------------------------------------------ the clouds: a confined walk each --
  // about four points a million letters (ten filled the headset's view about five times over, chapter 9 at 71 % GPU busy,
  // v258: now fewer, a little bigger, about two thirds of the fill); a walk with some persistence, steered back into its
  // own tilted ellipsoid (an irregular cloud) and into the nucleus
  const PPM = 4, SZ = 0.028;
  const NP = Math.round(CH.reduce((s, c) => s + c.mb * PPM, 0)), NN = [2200, 500], NNODE = CH.length;
  const NTOT = NP + NN[0] + NN[1] + NNODE;
  const pg = K.pointsGeo(NTOT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
  const KIND = new Float32Array(NTOT);   // 0 a cloud's point, 1 a nucleolus's, 2 a network node, 3 chromosome 18's lit copy
  const litWalk = [];
  let o = 0;
  for (const c of CH) {
    const n = Math.round(c.mb * PPM), col = znCol(K, c.i), isLit = c === lit;
    const e1 = K.unit(R), e2 = v3.norm(v3.cross(e1, K.unit(R))), e3 = v3.cross(e1, e2);
    const sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
    const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, Math.max(0.7, Math.min(1.4, sc)) * c.r]];
    const step = c.r * 0.085 * Math.sqrt(10 / PPM) * 0.85;   // (the walk as long as with ten a million letters, or nearly)
    let p = v3.add(c.p, v3.mul(K.unit(R), 0.3 * c.r)), d = K.unit(R);
    for (let k = 0; k < n; k++, o++) {
      const u = K.unit(R), q = v3.sub(p, c.p);
      let e = 0;
      for (const [ev, s] of ax) { const x = v3.dot(q, ev) / s; e += x * x; }
      e = Math.sqrt(e);
      d = v3.norm(v3.add(v3.mul(d, 0.8), v3.mul(u, 0.6)));
      if (e > 0.8) d = v3.norm(v3.sub(d, v3.mul(v3.norm(q), 2.5 * (e - 0.8))));
      const lp = v3.len(p);
      if (lp > 0.94) d = v3.norm(v3.sub(d, v3.mul(p, 3 * (lp - 0.94) / lp)));
      p = v3.add(p, v3.mul(d, step));
      PP[3 * o] = p[0]; PP[3 * o + 1] = p[1]; PP[3 * o + 2] = p[2];
      const b = 0.82 + 0.3 * R();
      PC[3 * o] = col[0] * b; PC[3 * o + 1] = col[1] * b; PC[3 * o + 2] = col[2] * b;
      PS[o] = SZ * (0.8 + 0.4 * R()) * (isLit ? 1.25 : 1);
      PA[o] = isLit ? 1 : 0.5;
      KIND[o] = isLit ? 3 : 0;
      if (isLit) litWalk.push(p);
    }
  }
  // the nucleoli: granular, dense (pale)
  NUCL.forEach((nu, j) => {
    for (let k = 0; k < NN[j]; k++, o++) {
      const p = v3.add(nu.c, v3.mul(K.unit(R), nu.r * Math.cbrt(R())));
      PP.set(p, 3 * o); PC.set(v3.mul([0.86, 0.72, 0.98], 0.8 + 0.3 * R()), 3 * o);
      PS[o] = 0.016 + 0.01 * R(); PA[o] = 0.4; KIND[o] = 1;
    }
  });
  // the network's nodes: each territory's middle (chromosome 18's lit copy: the thread's node)
  const cIl = K.rgb(ZCOL.illustrative), cNode = K.rgb(ZCOL.node);
  const o0 = o;
  for (const c of CH) { PP.set(c.p, 3 * o); PC.set(c === lit ? cNode : cIl, 3 * o); PS[o] = c === lit ? 0.07 : 0.04; PA[o] = c === lit ? 1 : 0.8; KIND[o] = 2; o++; }
  pg.setAttribute('aKind', new THREE.BufferAttribute(KIND, 1));
  // the cloud's points: dimmed for the network (uCloud), its nodes shown with it (uNode); going in, the others thin away
  // round chromosome 18's lit copy (uKr: the radius they keep to)
  const ptMat = K.points(set, {
    additive: false,
    uniforms: { uCloud: { value: 1 }, uNode: { value: 0.3 }, uLit: { value: 1 }, uKr: { value: 9 }, uFoc: { value: new THREE.Vector3(...lit.p) } },
    head: 'attribute float aKind; uniform float uCloud, uNode, uLit, uKr; uniform vec3 uFoc;',
    vertex: 'vA *= aKind < 1.5 ? uCloud : aKind < 2.5 ? uNode : uLit; vA *= 1.0 - smoothstep(uKr, uKr + 0.25, distance(position, uFoc));',
  });
  const clouds = new THREE.Points(pg, ptMat);
  set.group.add(clouds);
  // chromosome 18's lit copy: one long molecule, its walk drawn as a thread
  const NW = litWalk.length - 1, wg = K.linesGeo(NW), WP = wg.attributes.position.array, WC = wg.attributes.aCol.array, WA = wg.attributes.aA.array;
  const c18 = K.rgb(ZN_COL18), cTh = K.rgb(ZCOL.thread);
  for (let k = 0; k < NW; k++) {
    WP.set(litWalk[k], 6 * k); WP.set(litWalk[k + 1], 6 * k + 3);
    const cc = v3.lerp(c18, cTh, 0.5); WC.set(cc, 6 * k); WC.set(cc, 6 * k + 3); WA[2 * k] = WA[2 * k + 1] = 0.55;
  }
  const walkMat = K.lines(set, { uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const walk = new THREE.LineSegments(wg, walkMat);
  set.group.add(walk);

  // ------------------------------------------------------------------ the network: who sits next to whom (drawn) --
  const LK = [];
  for (let a = 0; a < CH.length; a++) for (let b = a + 1; b < CH.length; b++) if (v3.dist(CH[a].p, CH[b].p) < 1.12 * (CH[a].r + CH[b].r)) LK.push([a, b]);
  const lg = K.linesGeo(LK.length), LP = lg.attributes.position.array, LC = lg.attributes.aCol.array, LA = lg.attributes.aA.array;
  let litLinks = 0;
  LK.forEach(([a, b], k) => {
    LP.set(CH[a].p, 6 * k); LP.set(CH[b].p, 6 * k + 3);
    const own = CH[a] === lit || CH[b] === lit;
    if (own) litLinks++;
    LC.set(own ? cNode : cIl, 6 * k); LC.set(own ? cNode : cIl, 6 * k + 3);
    LA[2 * k] = LA[2 * k + 1] = own ? 0.9 : ZCOL.aIllus;
  });
  zDashL(lg);
  const netMat = zLinkMat(K, set, 'illustrative', { dashLen: 0.035, uniforms: { uW: { value: 1 } }, head: 'uniform float uW;', vertex: 'vA *= uW;' });
  const net = new THREE.LineSegments(lg, netMat);
  set.group.add(net);

  // ------------------------------------------------------------------ the envelope: two skins --
  const envO = K.rim(set, { color: [0.66, 0.54, 1.0], a0: 0.025, a1: 0.42 }), envI = K.rim(set, { color: [0.6, 0.5, 0.95], a0: 0.0, a1: 0.18 });
  const GAP = ZN_DIM.gap * UM;
  const skinO = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), envO), skinI = new THREE.Mesh(new THREE.SphereGeometry(1 - GAP, 48, 30), envI);
  set.group.add(skinO, skinI);

  // ------------------------------------------------------------------ the pores: instanced eight-sided rings --
  const NPORE = Math.round(ZF('n_pores')), RO = ZN_DIM.pore * UM / 2, RI = ZN_DIM.channel * UM / 2;
  const ring = new THREE.RingGeometry(RI, RO, 8, 1);
  ring.deleteAttribute('uv');
  const poreMat = znLit(K, set, { side: THREE.DoubleSide, color: '#7a70a8' });
  const pores = new THREE.InstancedMesh(ring, poreMat, NPORE);
  const PDIR = new Float32Array(3 * NPORE), mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), vz = new THREE.Vector3(0, 0, 1), vd = new THREE.Vector3(), vs = new THREE.Vector3(1, 1, 1), vp = new THREE.Vector3();
  const cPore = new THREE.Color(...K.rgb('#7a70a8')), cPoreLit = new THREE.Color(...K.rgb(ZCOL.node));
  const GA = Math.PI * (3 - Math.sqrt(5)), RP = 1 - GAP / 2;
  // (the instances in a shuffled order, so drawing only the first n of them thins the pores evenly: while the cell is
  // still drawn in a hand-over, only a few are, so the two stops together keep near the budget)
  const SLOT = Array.from({ length: NPORE }, (_, i) => i), RS = K.rng(4207);
  for (let i = NPORE - 1; i > 0; i--) { const j = Math.floor(RS() * (i + 1)), t = SLOT[i]; SLOT[i] = SLOT[j]; SLOT[j] = t; }
  for (let f = 0; f < NPORE; f++) {   // spread evenly (a jittered Fibonacci sphere)
    const y = 1 - 2 * (f + 0.5) / NPORE, s = Math.sqrt(1 - y * y), th = f * GA + 0.35 * (R() - 0.5), k = SLOT[f];
    vd.set(s * Math.cos(th), y, s * Math.sin(th)).normalize();
    PDIR[3 * k] = vd.x; PDIR[3 * k + 1] = vd.y; PDIR[3 * k + 2] = vd.z;
    pores.setMatrixAt(k, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs));
    pores.setColorAt(k, cPore);
  }
  set.group.add(pores);
  // the lit pore (anchor `pore`): the one facing the cell's (where the message leaves: the cell set's pore, seen from its
  // nucleus), found once the cell set is there; until then the one facing the cell's mitochondrion as its stub had it
  let litPore = -1, poreFromCell = false;
  const poreP = [0, 0, 0];
  function lightPore(dir) {
    let best = 0, bd = -2;
    for (let k = 0; k < NPORE; k++) { const d = PDIR[3 * k] * dir[0] + PDIR[3 * k + 1] * dir[1] + PDIR[3 * k + 2] * dir[2]; if (d > bd) { bd = d; best = k; } }
    if (litPore >= 0) { vd.fromArray(PDIR, 3 * litPore); pores.setMatrixAt(litPore, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(litPore, cPore); }
    if (best !== 0) {   // (the lit pore first, so it is drawn however few are)
      for (let c = 0; c < 3; c++) { const t = PDIR[c]; PDIR[c] = PDIR[3 * best + c]; PDIR[3 * best + c] = t; }
      vd.fromArray(PDIR, 3 * best); pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1, 1, 1))); pores.setColorAt(best, cPore);
      best = 0;
    }
    litPore = best; vd.fromArray(PDIR, 3 * best);
    pores.setMatrixAt(best, mtx.compose(vp.copy(vd).multiplyScalar(RP), qq.setFromUnitVectors(vz, vd), vs.set(1.7, 1.7, 1.7)));
    pores.setColorAt(best, cPoreLit);
    vs.set(1, 1, 1);
    pores.instanceMatrix.needsUpdate = true; pores.instanceColor.needsUpdate = true;
    poreP[0] = vd.x; poreP[1] = vd.y; poreP[2] = vd.z;
  }
  lightPore(v3.norm([0.67, -0.2, 0.35]));
  const ancOf = a => (typeof a === 'function' ? a() : a);
  function poreCell() {
    if (poreFromCell) return;
    const c = typeof GL !== 'undefined' && GL.sets ? GL.sets.cell : null;
    if (!c || !c.anchors || !c.anchors.pore || !c.anchors.nucleus) return;
    poreFromCell = true;
    lightPore(v3.norm(v3.sub(ancOf(c.anchors.pore), ancOf(c.anchors.nucleus))));
  }
  poreCell();

  // ------------------------------------------------------------------ the inset: the X form, only in division (drawn) --
  // chromosome 18 condensed for division: two sister chromatids joined at the centromere (about a quarter of the way
  // along: its short arm, GRCh38's centromere at about 15 to 21 of its 80 million letters, from memory), about 2.5 µm long
  // (drawn); off to the view's left in chapter 9's camera, a little towards it
  const xg = new THREE.Group();
  {
    const LEN = 2.5e-6 * UM, RW = 0.12 * LEN, CEN = 0.23, parts = [];
    for (const j of [-1, 1]) {
      const cen = [j * RW * 0.9, 0, 0];
      const arm = (len, sgn) => { const tip = [j * (RW * 1.1 + 0.3 * len), sgn * len, 0], mid = [j * (RW * 1.0 + 0.12 * len), sgn * len * 0.5, 0]; return [cen, mid, tip]; };
      for (const [len, sgn] of [[LEN * CEN, 1], [LEN * (1 - CEN), -1]]) {
        const pts = arm(len, sgn);
        parts.push(K.tube(pts, RW, 14, 10, false));
        const cap = new THREE.SphereGeometry(RW, 10, 8); cap.translate(...pts[2]); parts.push(cap);
      }
      const cc = new THREE.SphereGeometry(RW * 0.92, 10, 8); cc.translate(...cen); parts.push(cc);
    }
    for (const g of parts) g.deleteAttribute('uv');
    const xgeo = K.merge(parts);
    for (const g of parts) g.dispose();
    const xm = new THREE.Mesh(xgeo, znLit(K, set, { color: ZN_COL18 }));
    xm.position.y = -LEN * 0.27;
    xg.add(xm);
  }
  const XAT = [0.64, 0.41, -0.96];
  xg.position.set(...XAT);
  set.group.add(xg);
  const xMat = xg.children[0].material;

  // ------------------------------------------------------------------ update --
  const solids = [poreMat, xMat];
  const zOf = S => (isFinite(S.zoom) ? S.zoom : L);
  function update(S, t) {
    poreCell();
    const x = L - zOf(S), web = clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1), uA = set.uA.value;
    // going in to chromosome 18: the skins and pores leave first (they would pass the eye), the others thin away round it
    const deep = K.prog(x, 0.02, 0.4), skin = 1 - K.prog(x, 0.08, 0.4);
    envO.uniforms.uK.value = skin; envI.uniforms.uK.value = skin;
    // (the inner skin, 40 nm inside, is one with the outer from any distance the story keeps: drawn only going in, when
    // the edge comes near; at rest it was two more see-through layers over the whole nucleus)
    skinO.visible = skin > 0.003; skinI.visible = skinO.visible && deep > 0.003;
    poreMat.uniforms.uK.value = skin; pores.visible = skin > 0.003;
    const cb = ZOOM.now.by.cell, pk = 1 - K.prog(cb && cb.on ? cb.a : 0, 0.1, 0.9);
    pores.count = Math.max(1, Math.round(NPORE * pk * pk));
    const U = ptMat.uniforms;
    U.uCloud.value = (1 - 0.7 * web) * (1 - 0.5 * deep); U.uNode.value = (0.25 + 0.75 * web) * (1 - deep); U.uKr.value = 0.22 + 4 * (1 - deep);
    walkMat.uniforms.uW.value = 0.35 + 0.65 * web;
    netMat.uniforms.uW.value = (0.35 + 0.65 * web) * (1 - deep);
    net.visible = netMat.uniforms.uW.value > 0.003;
    // the inset: in, a slow turn, out (and never while going in)
    const xa = clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1) * (1 - K.prog(x, 0.02, 0.15)) * (1 - K.prog(-x, 0.05, 0.3));
    xMat.uniforms.uK.value = xa; xg.visible = xa > 0.003;
    xg.rotation.y = 0.35 * t;
    xg.scale.setScalar(0.6 + 0.4 * K.smooth(xa));
    znDepth(solids, uA);
  }

  // ------------------------------------------------------------------ anchors, labels, views --
  const nucTop = v3.add(NUCL[0].c, [0, NUCL[0].r * 1.05, 0]);
  const c19 = CH.find(c => c.name === '19');
  const anchors = {
    chr18: lit.p.slice(),
    pore: () => poreP,
    chr18Top: v3.add(lit.p, [0, lit.r * 1.15, 0]),
    nucleolus: nucTop,
    chr19: v3.add(c19.p, [0, -c19.r * 0.5, 0]),
    envelope: v3.norm([0.43, -0.49, -0.76]),
    xform: [XAT[0], XAT[1] - 0.5, XAT[2]],
    net: v3.mul(v3.norm([0.62, -0.35, -0.7]), 0.7),
  };
  const shown = (S, k) => { const dz = zOf(S) - L; return k * (1 - K.prog(-dz, 0.04, 0.2)) * (1 - K.prog(dz, 0.05, 0.2)); };
  const webOf = S => clamp(S.nucleus_web === undefined ? 0 : S.nucleus_web, 0, 1);
  const xOf = S => clamp(S.nucleus_x === undefined ? 0 : S.nucleus_x, 0, 1);
  set.counts = { territories: CH.length, points: NP, links: LK.length, litLinks, pores: NPORE };   // (computed, for the panel or a check)
  const deg = r => r * 180 / Math.PI, d18 = v3.norm(lit.p);
  return Object.assign(set, {
    params: { nucleus_a: 1, nucleus_in: 1, nucleus_out: 0, nucleus_web: 0, nucleus_x: 0 },
    update,
    anchors,
    labels: [
      { text: ['Chromosome 18', ' · ours, near the edge'], at: 'chr18Top', cls: 'amb', alpha: S => shown(S, 1) },
      { text: ['Nuclear pores', ` · ${FACTS.n_pores ? FACTS.n_pores.text : ''}`], at: 'pore', cls: '', alpha: S => shown(S, 0.9) },
      { text: ['Nucleolus', ''], at: 'nucleolus', cls: 'mag', alpha: S => shown(S, 0.8 * (1 - webOf(S))), minor: true },
      { text: ['Chromosome 19', ' · gene-rich, inner'], at: 'chr19', cls: '', alpha: S => shown(S, 0.75 * (1 - webOf(S))), minor: true },
      { text: ['Double envelope', ' · 46 territories, placed by a tendency (drawn)'], at: 'envelope', cls: 'cyn', alpha: S => shown(S, 0.8), minor: true },
      { text: ['Neighbours', ' · drawn, not data'], at: 'net', cls: '', alpha: S => shown(S, webOf(S)) },
      { text: ['Only in division', ' · condensed, X-shaped (drawn)'], at: 'xform', cls: 'amb', alpha: S => shown(S, xOf(S)) },
    ],
    // at rest: the whole nucleus from the side chromosome 18 faces; close to chromosome 18
    cam: { default: [212, 12, 3.6, 0, 0, 0], edge: [deg(Math.atan2(d18[0], d18[2])) + 18, 16, 1.25, ...lit.p] },
    controls: [
      { key: 'show', label: 'Show', options: [['all', 'Territories'], ['web', 'Neighbours']] },
      { key: 'x', label: 'In division', options: [['0', 'Hidden'], ['1', 'X form']] },
      { key: 'view', label: 'View', options: [['default', 'Whole'], ['edge', 'Chromosome 18']] },
    ],
    explore(c) { return { nucleus_web: c.show === 'web' ? 1 : 0, nucleus_x: c.x === '1' ? 1 : 0 }; },
  });
};
return { ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME };
});

// STUB (WP0): a copy of zoom's facts.js (packages/zoom/src/sets/facts.js, 2 December 2026) with the dive's frame sizes and
// ALB_EXONS added; the facts builder (WP2) corrects and extends it from src/SPEC.md, section 9. Until then the zoom's
// ATP5F1A table stays (its FACTS entries are computed from it).
// Every number the story speaks or shows (src/SPEC.md, "Numbers"): FACTS[key] = { n, text, say, src, illustrative,
// memory }. n is the number itself (sizes in metres, counts as counts); text is how the panel and the read-out show it
// (a short phrase: the panel puts it inside its sentences); say is how the voice says it, where that differs; src is
// where it comes from; illustrative is true for a number that is a rough guide or a convention, not a measurement;
// memory is true where the facts checker (1 December 2026) gave it from memory or a search summary without fetching the
// source. No set types a number of its own: it reads FACTS[key].n or .text.
// The checked table (1 December 2026): the gene (ATP5F1A_EXONS below), the other ATP synthase genes and the chromosome
// lengths were fetched live from Ensembl's REST service (release 116, GRCh38); UniProt P25705's transit peptide was
// fetched; the papers named with a PMID or DOI were confirmed by search. The sizes of the Earth, the city, a person, the
// liver, a mitochondrion, a nucleus and the two drawn sizes (chromatin, the gene's coil) were not in the checker's table:
// they are marked memory.
// ATP5F1A's exons, from public annotation: Ensembl REST, release 116, GRCh38 (fetched 1 December 2026). The gene is on
// the minus strand of chromosome 18, so its first exon has the highest coordinates: exons in reading order (exon 1
// first), each [start, end] in 1-based genomic coordinates. tss: where the transcript starts (its exon 1's end); cds:
// the coding part, genomic [low, high] (the ATG at the high end); aa: the precursor's length; mts: its targeting tag
// (UniProt P25705, transit peptide 1 to 43). seq: the gene's own strand from 40 letters before the start to 100 after
// (Ensembl REST, 18:46098197..46098336:-1), for the close view's coloured rungs: letter i is at tss - 40 + i in the
// transcript's direction; its ATG is letters 105 to 107.
const ATP5F1A_EXONS = {
  gene: 'ATP5F1A', gene_id: 'ENSG00000152234', assembly: 'GRCh38', release: 116, chrom: '18', band: 'q21.1', strand: -1,
  start: 46080248, end: 46104334, transcript: 'ENST00000398752.11', tss: 46098296,
  exons: [[46098172, 46098296], [46095053, 46095131], [46091682, 46091851], [46089823, 46089996], [46089566, 46089732],
    [46088109, 46088257], [46087341, 46087492], [46087008, 46087232], [46086387, 46086494], [46086113, 46086257],
    [46084504, 46084654], [46080248, 46084363]],
  cds: [46084282, 46098231], aa: 553, mts: 43,
  seq: { from: -40, s: 'TCAGGTGGGCCGGCTGTCTTGACCTTCTTTGCGGCTCGGCCATTTTGTCCCAGTCAGTCCGGAGGCTGCGGCTGCAGAAGTACCGCCTGCGGAGTAACTGCAAAGATGCTGTCCGTGCGCGTTGCTGCGGCCGTGGTCCG' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000398752 and sequence 18:46098197..46098336:-1',
};
// ALB, the albumin gene (src/SPEC.md, section 9): Ensembl REST release 116, GRCh38, fetched 2 December 2026 (the facts
// builder re-fetches it once to confirm). Plus strand of chromosome 4 (q13.3); exons [start, end] in 1-based genomic
// coordinates; seq: 4:73404247..73404406, letter 40 the transcript's start (the dive's focus), "TATATTA" at 10 to 16,
// the ATG at 81 to 83. Reference genome only: no variant or patient sequence.
const ALB_EXONS = {
  gene: 'ALB', gene_id: 'ENSG00000163631', assembly: 'GRCh38', release: 116, chrom: '4', band: 'q13.3', strand: 1,
  start: 73404287, end: 73421482, transcript: 'ENST00000295897.9', tss: 73404287, atg: 73404328,
  exons: [[73404287, 73404406], [73405116, 73405173], [73406629, 73406761], [73408594, 73408805], [73409355, 73409487],
    [73410312, 73410409], [73411996, 73412125], [73413420, 73413634], [73415035, 73415167], [73416256, 73416353],
    [73417531, 73417669], [73418088, 73418311], [73419507, 73419639], [73420254, 73420321], [73421092, 73421482]],
  seq: { from: -40, focus: 40, tata: [10, 16], atg: [81, 83], s: 'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 and sequence 4:73404247..73404406:1',
};
// GRCh38 chromosome lengths in letters (Ensembl 116), 1 to 22, X, Y: for any set that sizes chromosomes from data
const CHROM_BP = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422,
  135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468,
  156040895, 57227415];
const FACTS = (() => {
  const M = true;   // (memory: not fetched)
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  // ATP5F1A, from the exon table below (computed, not typed)
  const G = ATP5F1A_EXONS, ex = G.exons, txLen = ex[0][1] - ex[ex.length - 1][0] + 1, geneLen = G.end - G.start + 1;
  const exonic = ex.reduce((s, e) => s + e[1] - e[0] + 1, 0);
  const coding = ex.reduce((s, e) => s + Math.max(0, Math.min(e[1], G.cds[1]) - Math.max(e[0], G.cds[0]) + 1), 0);
  return {
    // ---- sizes (metres across: the ladder's L is log10 of these, src/sets/zoom.js)
    size_earth: { n: 1.2742e7, text: '12,742 km', say: 'twelve thousand kilometres', src: 'mean diameter of the Earth (IUGG mean radius 6,371 km)', memory: M },
    size_city: { n: 3.0e4, text: 'about 30 km', src: 'Vienna, about 415 km² (Statistik Austria): roughly 30 km across', memory: M },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', memory: M },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', memory: M },
    size_lobule: { n: 1.0e-3, text: 'about 1 mm', say: 'about a millimetre', src: 'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)' },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'a fortieth of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', memory: M },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', memory: M },
    size_atp: { n: 2.0e-8, text: 'about 20 nm', say: 'twenty millionths of a millimetre', src: 'ATP synthase, about 20 nm tall with its stalk (cryo-EM structures; Walker and colleagues, eLife 2015, doi 10.7554/eLife.10180)', memory: M },
    size_nucleus: { n: 8.5e-6, text: 'about 8 µm', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', memory: M },
    size_chromatin: { n: 1.0e-6, text: 'about 1 µm', src: 'a stretch of a chromosome territory (drawn: a sketch)', illustrative: true, memory: M },
    size_helix: { n: 2.0e-9, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; structures in the PDB)' },
    size_gene: { n: 5.0e-7, text: 'about 0.5 µm, coiled', src: 'the gene\'s DNA (about 6 µm long stretched out) laid in a loose coil for the picture (drawn)', illustrative: true },
    // ---- the dive's frame sizes (src/SPEC.md, sections 3 and 5): each level's unit ball, log10 of it its L (drawing
    // sizes, not numbers shown; the facts builder may give them better sources)
    size_region: { n: 1.26e6, text: 'about 1,300 km', src: 'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)', illustrative: true, unchecked: true },
    size_park: { n: 1.0e3, text: 'about 1 km', src: 'the stretch of park about the meadow drawn as one level', illustrative: true, unchecked: true },
    size_picnic: { n: 10, text: 'about 10 m', src: 'the blanket and the people about it drawn as one level', illustrative: true, unchecked: true },
    size_chromatin_view: { n: 2.5e-7, text: 'about 250 nm', src: 'the stretch of chromatin drawn as one level (a sketch)', illustrative: true, unchecked: true },
    size_helix_view: { n: 1.26e-8, text: 'about 13 nm', src: 'the stretch of DNA drawn as one level: a nucleosome and the bare promoter', illustrative: true, unchecked: true },
    // ---- the Earth and the city
    n_people: { n: 8.3e9, text: 'over 8 billion people', say: 'more than eight billion', src: 'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026', memory: M },
    n_friends: { n: 150, text: '150 (roughly 100 to 250)', say: 'about a hundred and fifty', src: 'Dunbar\'s number, stable relationships (Dunbar 1992, J Hum Evol 22:469): a rough guide', illustrative: true },
    n_close: { n: 5, text: 'about 5', say: 'five', src: 'the innermost circle of close ties (Dunbar\'s circles)', illustrative: true, memory: M },
    n_handshakes: { n: 4.57, text: 'about 4.6 (3.6 people in between)', say: 'a handful', src: 'Facebook 2016 (Edunov, Diuk, Filiz, Bhagat and Burke, research blog; 1.59 billion users): 4.57 steps on average, 3.57 people in between; Travers and Milgram 1969 (Sociometry 32:425): about 5 to 6 in the chains that arrived. "Six degrees" is the popular version', illustrative: true },
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'about two million', src: 'Statistik Austria: about 2.0 million in 2024', memory: M },
    // ---- the person
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023 (doi 10.1073/pnas.2303077120): about 36 trillion (man), 28 (woman), 17 (child)' },
    n_bacteria: { n: 3.8e13, text: 'about 38 trillion bacteria', say: 'roughly as many', src: 'Sender, Fuchs and Milo, PLoS Biol 2016: about 1.3 bacteria to each human cell' },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)', memory: M },
    n_organs: { n: 80, text: 'about 80', say: 'some eighty', src: 'a common count of named organs (78 in some lists): a convention that depends on who counts', illustrative: true, memory: M },
    // ---- the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'about a kilo and a half', src: 'adult liver mass (anatomy texts)' },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood the heart pumps', say: 'a quarter of the blood your heart pumps', src: 'hepatic blood flow, about 1.5 of the heart\'s 5 litres a minute: 25 to 30 % of cardiac output (physiology texts)', memory: M },
    n_lobules: { n: 1.0e6, text: 'roughly a million', say: 'about a million, depending on how you count', src: 'lobules in a human liver: older texts give 50,000 to 100,000, others about a million; in people the lobule\'s edges are a convention (not confirmed by a source here)', illustrative: true, memory: M },
    n_hepatocytes: { n: 2.0e11, text: 'about 200 billion', say: 'around two hundred billion', src: 'hepatocytes in an adult liver (an estimate; not sourced here)', illustrative: true, memory: M },
    // ---- the cell
    n_protein_molecules: { n: 1.0e9, text: 'billions', say: 'billions', src: 'protein molecules in a typical mammalian cell, about 10⁹ (Milo and Phillips, Cell Biology by the Numbers)', memory: M },
    n_protein_kinds: { n: 1.0e4, text: 'about 10,000 kinds', say: 'about ten thousand', src: 'proteins expressed in one cell type (proteomics: Beck 2011, Schwanhäusser 2011)', memory: M },
    n_mito: { n: 1500, text: 'about 1,000 to 2,000', say: 'a thousand or two', src: 'mitochondria in a hepatocyte (widely cited; 500 to 4,000 in other counts)', memory: M },
    // ---- the mitochondrion and the machine
    mtdna_bp: { n: 16569, text: '16,569 letters', src: 'the human mitochondrial genome (Anderson 1981; Andrews 1999, the revised Cambridge Reference Sequence; length as in Ensembl)' },
    mtdna_genes: { n: 37, text: '37 genes (13 proteins, 22 tRNAs, 2 rRNAs)', src: 'the human mitochondrial genome (Anderson 1981; Andrews 1999)' },
    n_atp_per_mito: { n: 3000, text: 'thousands (a rough estimate)', say: 'thousands', src: 'ATP synthases in one mitochondrion: no sourced number found; a rough guide only', illustrative: true },
    atp_rate: { n: 100, text: 'up to about 100 turns a second', say: 'up to about a hundred times a second', src: 'the central stalk\'s rotation, about 100 a second (Walker and colleagues, eLife 2015, doi 10.7554/eLife.10180): a laboratory maximum' },
    atp_per_turn: { n: 3, text: '3 ATP a turn', say: 'three', src: 'one ATP at each of the three catalytic sites per turn (Boyer)' },
    atp_protons_turn: { n: 8, text: '8 protons a turn', say: 'eight', src: 'the mammalian c-ring has 8 subunits (Walker and colleagues, eLife 2015)' },
    atp_daily: { n: 1, text: 'about your own body weight a day', say: 'about your own body weight', src: 'ATP turned over each day, roughly 50 to 70 kg (Rich 2003, Nature)', memory: M },
    n_atp_chains: { n: 29, text: 'about 29 to 31 chains', say: 'about thirty', src: 'mammalian ATP synthase: about 29 to 31 chains of 17 to 18 kinds (cryo-EM structures; the count was not confirmed here); F1 is alpha3 beta3 gamma delta epsilon', memory: M },
    n_atp_mt_genes: { n: 2, text: '2 (MT-ATP6, MT-ATP8)', say: 'two', src: 'subunits a (MT-ATP6) and A6L (MT-ATP8), coded by mitochondrial DNA (mtDNA 8,527 to 9,207 and 8,366 to 8,572, overlapping; Ensembl)' },
    // ---- the nucleus and the DNA
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)' },
    dna_length: { n: 2, text: 'about 2 m', say: 'two metres', src: 'the DNA of one diploid nucleus laid end to end (6.4 billion letters at 0.34 nm each)' },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype' },
    chr18_mb: { n: 80.4, text: '80 million letters', src: 'chromosome 18: 80,373,285 letters (GRCh38, Ensembl); 17th of 24 by size, gene-poor' },
    chr18_edge: { n: 1, text: 'usually near the edge (a tendency)', src: 'Croft and colleagues 1999, J Cell Biol 145:1119 (PMC2133153): chromosome 18 tends to the nuclear edge, 19 to the middle' },
    n_nucleosomes: { n: 3.0e7, text: 'about 30 million', say: 'about thirty million', src: 'nucleosomes in a diploid nucleus: 6.4 billion letters at one per about 200 (an estimate)', illustrative: true },
    nuc_turns: { n: 1.65, text: '1.65 turns', src: 'DNA wrapped round one nucleosome: 147 letters in about 1.65 left-handed turns (Luger and colleagues, Nature 1997)', memory: M },
    dna_rise: { n: 3.4e-10, text: '0.34 nm a letter', src: 'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)', memory: M },
    dna_bp_turn: { n: 10.5, text: '10.5 letters a turn', src: 'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979)', memory: M },
    n_bp_diploid: { n: 6.4e9, text: 'about 6.4 billion letters', say: 'six billion', src: 'base pairs in a diploid human nucleus, 6.2 to 6.4 billion' },
    // ---- the gene (computed from ATP5F1A_EXONS)
    atp5f1a_len: { n: txLen, text: `${fmt(txLen)} letters`, say: 'about eighteen thousand', src: `ATP5F1A's main transcript, ${G.transcript} (Ensembl ${G.release}, ${G.assembly}); the gene with every variant spans ${fmt(geneLen)}` },
    atp5f1a_gene_len: { n: geneLen, text: `${fmt(geneLen)} letters`, src: `ATP5F1A (${G.gene_id}), every transcript (Ensembl ${G.release})` },
    atp5f1a_exons: { n: ex.length, text: `${ex.length} exons`, say: 'twelve', src: `${G.transcript}, Ensembl's canonical transcript (MANE Select, NM_004046: from memory); the variant ENST00000282050 has one more, in the part before the recipe` },
    atp5f1a_mrna: { n: exonic, text: `${fmt(exonic)} letters`, src: `the exons of ${G.transcript} joined (Ensembl ${G.release})` },
    atp5f1a_coding: { n: coding, text: `${fmt(coding)} letters`, src: `the coding part of ${G.transcript}: ${G.aa} amino acids and a stop, 3 letters each` },
    atp5f1a_aa: { n: G.aa, text: `${G.aa} amino acids`, say: 'about five hundred and fifty', src: 'UniProt P25705 (ATPA_HUMAN), the precursor' },
    atp5f1a_mts: { n: G.mts, text: `the first ${G.mts}`, say: 'the first forty-three', src: 'UniProt P25705: transit peptide 1 to 43, the delivery tag cut off in the mitochondrion' },
    atp5f1a_mature: { n: G.aa - G.mts, text: `${G.aa - G.mts} amino acids`, src: 'UniProt P25705: the chain after its tag is cut off' },
    n_coding_genes: { n: 19442, text: 'about 19,400', say: 'nearly twenty thousand', src: 'protein-coding genes, GENCODE release 50 (48: 19,435)' },
    coding_share: { n: 0.012, text: 'about 1.2 %', say: 'just over one per cent', src: 'share of the genome in protein-coding exons, about 1.2 to 1.5 %', memory: M },
    n_ribosomes: { n: 1.0e7, text: 'about 10 million', say: 'ten million', src: 'ribosomes in a HeLa cell, about 9.5 million (BioNumbers, 1977); a rough guide for a liver cell', illustrative: true },
    // ---- the model of the machine (lbi's atp.js: its parts are counted from the set at load, not here)
  };
})();

// The dive (src/SPEC.md): one unbroken zoom from the whole Earth to the double helix. Helpers, not a set: pasted after
// facts.js and before every set (src/build.mjs), so each set file may use them; the engine (engine/e2_scene.js) calls
// diveApply once a frame, and so do src/harness.html and src/test-dive.mjs.
//   One number: Z = log10 W, W the view's width in metres (2 view units: on a page the camera stands 3.5 units from the
//   focus with a 32 degree view; in a headset the view ball's diameter). Z is a pure function of story time (diveZ),
//   built from its rate (diveClock, section 1), and explore's walk is the same path with another Z.
//   One fixed point: the focus, one base pair of the albumin gene, is the origin of every level's frame as drawn: each set
//   stores x - F (F: the focus in its frame, diveFrames, float64) and its group sits at 0 with scale 10^(L - Z).
//   The levels (DIVE_CHAIN) hang inside one group, DIVE.root, turned about the focus by the view's tilt (diveTilt) and,
//   on a page, a slow turn about up (diveAz). The scale (sets/scale.js) hangs in GL.world beside it, in view units.

// ------------------------------------------------------------------------------------------------- the bands --
// The bands (section 2): Z from z0 to z1 over story seconds t0 to t1 (defaults: 240 s in all, until the narration's
// sentence marks move them; diveCheck must still pass). key: the chapter's key; name: the chapter's name (the timeline,
// the scale's read-out); set: the level in detail.
const DIVE_BANDS = [
  { key: 'earth', name: 'The Earth', z0: 7.3, z1: 6.0, t0: 0, t1: 22, set: 'globe' },
  { key: 'river', name: 'A river in Europe', z0: 6.0, z1: 4.6, t0: 22, t1: 38, set: 'region' },
  { key: 'city', name: 'The city', z0: 4.6, z1: 3.0, t0: 38, t1: 58, set: 'city' },
  { key: 'park', name: 'A park, one person', z0: 3.0, z1: 0.3, t0: 58, t1: 82, set: 'park' },
  { key: 'skin', name: 'Through the skin', z0: 0.3, z1: -1.0, t0: 82, t1: 106, set: 'body' },
  { key: 'liver', name: 'The liver', z0: -1.0, z1: -2.0, t0: 106, t1: 122, set: 'liver' },
  { key: 'lobules', name: 'Lobules', z0: -2.0, z1: -3.4, t0: 122, t1: 142, set: 'lobule' },
  { key: 'cells', name: 'Among the cells', z0: -3.4, z1: -4.5, t0: 142, t1: 160, set: 'lobule' },
  { key: 'cell', name: 'Inside one cell', z0: -4.5, z1: -5.3, t0: 160, t1: 178, set: 'cell' },
  { key: 'nucleus', name: 'The nucleus', z0: -5.3, z1: -6.6, t0: 178, t1: 200, set: 'nucleus' },
  { key: 'chromatin', name: 'Chromatin', z0: -6.6, z1: -7.7, t0: 200, t1: 222, set: 'chromatin' },
  { key: 'helix', name: 'The double helix', z0: -7.7, z1: -8.4, t0: 222, t1: 240, set: 'helix' },
];
// the comfort band (section 1): decades a second, decades a second squared; the end ramps' length (s)
const DIVE_RATE = { min: 0.03, max: 0.15, acc: 0.02, accEnd: 0.04, end: 3, slope: 0.08 };
// the levels, outermost first: each the child of the one before (section 3, "The chain"); the frame whose +y is the
// content's up (Vienna's local vertical): the first level below the globe
const DIVE_CHAIN = ['globe', 'region', 'city', 'park', 'picnic', 'body', 'liver', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix'];
const DIVE_REF = 'region';
// each level's size key in FACTS: L = log10 FACTS[key].n (the set declares L and Lkey; test D checks they agree)
const DIVE_LKEY = { globe: 'size_earth', region: 'size_region', city: 'size_city', park: 'size_park', picnic: 'size_picnic',
  body: 'size_person', liver: 'size_liver', lobule: 'size_lobule', cell: 'size_hepatocyte', nucleus: 'size_nucleus',
  chromatin: 'size_chromatin_view', helix: 'size_helix_view' };
// screen-fraction tiers (section 4), log10 f: nothing below FMIN (the immediate child keeps a speck), culled above FMAX
const DIVE_TIER = { min: -3, speck: [-3, -1.5], shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5], max: 2.5, blend: 0.3 };
// colours (ours: below the limit of light nothing has colour, section 9)
const DCOL = { globe: '#2f6db0', region: '#4f8f68', city: '#c9a86a', park: '#6aa84f', picnic: '#d9b38c', body: '#e8a090',
  liver: '#a8443a', lobule: '#c8665e', cell: '#dc937f', nucleus: '#8a78d8', chromatin: '#b39af0', helix: '#ffd27a',
  scale: '#e8f1ff', faint: '#8fa3bd', lit: '#ffd27a' };
// the numbers: FACTS[key].n (1 if missing), its log10
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

// ------------------------------------------------------------------------------------------------- the clock --
// Built from the rate (section 1): each band a constant rate r_i; at each boundary r changes along a symmetric cosine
// ramp of half-width h = max(2, |dr| pi / slope) seconds centred on it; the first band starts with a cosine ramp from 0
// over 3 s and the last ends with one to 0. The rates are solved (a tridiagonal system, h refined until it settles) so
// every band's integral is its decades: every anchor (t_i, Z_i) is hit. The result is a table of pieces, each a cosine
// ramp from r0 to r1 over w seconds (a constant piece has r0 = r1), with Z at its start: diveZ and diveRate are closed
// forms. Pure: no state, nothing integrated over frames.
function diveClock(B) {
  const n = B.length, D = B.map(b => b.t1 - b.t0), d = B.map(b => b.z0 - b.z1), c = 0.5 - 1 / Math.PI, E = DIVE_RATE.end;
  let h = new Array(Math.max(0, n - 1)).fill(2), r = d.map((x, i) => x / D[i]);
  for (let it = 0; it < 60; it++) {
    const a = [], b = [], cc = [];
    for (let i = 0; i < n; i++) {
      const hL = i > 0 ? h[i - 1] : 0, hR = i < n - 1 ? h[i] : 0;
      a[i] = c * hL; cc[i] = c * hR;
      b[i] = D[i] - c * hL - c * hR - (i === 0 ? E / 2 : 0) - (i === n - 1 ? E / 2 : 0);
    }
    // (Thomas: a r_{i-1} + b r_i + cc r_{i+1} = d)
    const cp = [], dp = [];
    for (let i = 0; i < n; i++) {
      const m = b[i] - (i ? a[i] * cp[i - 1] : 0);
      cp[i] = cc[i] / m; dp[i] = (d[i] - (i ? a[i] * dp[i - 1] : 0)) / m;
    }
    const nr = new Array(n);
    for (let i = n - 1; i >= 0; i--) nr[i] = dp[i] - (i < n - 1 ? cp[i] * nr[i + 1] : 0);
    const nh = h.map((_, i) => Math.max(2, Math.abs(nr[i + 1] - nr[i]) * Math.PI / DIVE_RATE.slope));
    const moved = nh.reduce((m, x, i) => Math.max(m, Math.abs(x - h[i])), 0);
    r = nr; h = nh;
    if (moved < 1e-13) break;
  }
  // the pieces, in time order
  const P = [], T = B[n - 1].t1;
  const piece = (t0, w, r0, r1) => { if (w > 0) P.push({ t0, w, r0, r1, z0: 0 }); };
  let t = B[0].t0;
  piece(t, E, 0, r[0]); t += E;
  for (let i = 0; i < n; i++) {
    const end = i < n - 1 ? B[i].t1 - h[i] : T - E;
    piece(t, end - t, r[i], r[i]); t = end;
    if (i < n - 1) { piece(t, 2 * h[i], r[i], r[i + 1]); t += 2 * h[i]; }
  }
  piece(t, E, r[n - 1], 0);
  let z = B[0].z0;
  for (const p of P) { p.z0 = z; z -= diveInt(p, p.w); }
  return { P, T, r, h, z0: B[0].z0, z1: z, bands: B };
}
// the integral of a piece's rate over its first s seconds, its rate there, and the rate's slope there
const diveInt = (p, s) => p.r0 * s + (p.r1 - p.r0) * (s / 2 - p.w / (2 * Math.PI) * Math.sin(Math.PI * s / p.w));
const diveR = (p, s) => p.r0 + (p.r1 - p.r0) * (1 - Math.cos(Math.PI * s / p.w)) / 2;
const diveA = (p, s) => (p.r1 - p.r0) * Math.PI / (2 * p.w) * Math.sin(Math.PI * s / p.w);
function divePiece(C, t) {
  const P = C.P;
  let lo = 0, hi = P.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P[m].t0 <= t) lo = m; else hi = m - 1; }
  return P[lo];
}
let DIVE_CLOCK = diveClock(DIVE_BANDS);
// Z at story time t (clamped to the story), its rate r = -dZ/dt, and dr/dt
function diveZ(t, C = DIVE_CLOCK) {
  if (!(t > 0)) return C.z0;
  if (t >= C.T) return C.z1;
  const p = divePiece(C, t);
  return p.z0 - diveInt(p, Math.min(t - p.t0, p.w));
}
function diveRate(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveR(p, Math.min(t - p.t0, p.w));
}
function diveAccel(t, C = DIVE_CLOCK) {
  if (!(t > 0) || t >= C.T) return 0;
  const p = divePiece(C, t);
  return diveA(p, Math.min(t - p.t0, p.w));
}
// the story time at which Z passes z (the inverse: bisection on the falling Z), for jumps and pictures
function diveTAt(z, C = DIVE_CLOCK) {
  let a = 0, b = C.T;
  if (z >= C.z0) return 0;
  if (z <= C.z1) return C.T;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (diveZ(m, C) > z) a = m; else b = m; }
  return (a + b) / 2;
}
// the band at Z (the last whose z1 is below it), and the band at story time t
const diveBandAtZ = z => DIVE_BANDS.find(b => z > b.z1) || DIVE_BANDS[DIVE_BANDS.length - 1];
const diveBandAtT = t => DIVE_BANDS.find(b => t < b.t1) || DIVE_BANDS[DIVE_BANDS.length - 1];
// The comfort band, asserted at load (a console warning, as zoom's zoomCheck) and by test A: sampled every dt seconds.
// Returns { ok, msgs, rMin, rMax, aMax, aEnd, anchors (worst miss) }.
function diveCheck(C = DIVE_CLOCK, dt = 0.01, warn = true) {
  const R = DIVE_RATE, E = R.end, msgs = [], T = C.T;
  let rMin = Infinity, rMax = 0, aMax = 0, aEnd = 0, pos = true;
  for (let t = dt; t < T; t += dt) {
    const r = diveRate(t, C), a = Math.abs(diveAccel(t, C));
    if (!(r > 0)) pos = false;
    if (t >= E && t <= T - E) { rMin = Math.min(rMin, r); rMax = Math.max(rMax, r); aMax = Math.max(aMax, a); } else aEnd = Math.max(aEnd, a);
  }
  let miss = 0;
  for (const b of C.bands) miss = Math.max(miss, Math.abs(diveZ(b.t0, C) - b.z0), Math.abs(diveZ(b.t1, C) - b.z1));
  if (!pos) msgs.push('the rate is not positive everywhere on (0, T)');
  if (rMin < R.min - 1e-9) msgs.push(`the rate falls to ${rMin.toFixed(4)} decades a second (at least ${R.min})`);
  if (rMax > R.max + 1e-9) msgs.push(`the rate reaches ${rMax.toFixed(4)} decades a second (at most ${R.max})`);
  if (aMax > R.acc + 1e-9) msgs.push(`the rate changes at ${aMax.toFixed(4)} decades/s² (at most ${R.acc})`);
  if (aEnd > R.accEnd + 1e-9) msgs.push(`the end ramps change the rate at ${aEnd.toFixed(4)} decades/s² (at most ${R.accEnd})`);
  if (miss > 1e-9) msgs.push(`an anchor is missed by ${miss.toExponential(2)} decades`);
  if (Math.abs(diveZ(0, C) - 7.3) > 1e-9 || Math.abs(diveZ(T, C) + 8.4) > 1e-9) msgs.push('Z does not run from 7.3 to -8.4');
  if (warn && msgs.length && typeof console !== 'undefined') console.warn('dive: ' + msgs.join('; '));
  return { ok: !msgs.length, msgs, rMin, rMax, aMax, aEnd, miss };
}

// --------------------------------------------------------------------------------------------- tilt and turn --
// E(Z), the view's elevation over the content's ground, degrees (section 3): 90 (straight down) for Z >= 6, easing
// (smootherstep in Z) to 55 at Z = 4, then 55 to the end
function diveTilt(Z) {
  if (Z >= 6) return 90;
  if (Z <= 4) return 55;
  const x = (6 - Z) / 2, s = x * x * x * (x * (6 * x - 15) + 10);
  return 90 - 35 * s;
}
// the page's slow turn about the content's up, degrees (at most 0.15 decades a second x 8 = 1.2 degrees a second; none
// in a headset): a function of Z, so explore turns the same way
const diveAz = Z => 8 * (7.3 - Z);

// ------------------------------------------------------------------------------------------------- frames --
// small quaternion helpers on [x, y, z, w] (float64)
const dqMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const dqInv = q => { const n = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]; return [-q[0] / n, -q[1] / n, -q[2] / n, q[3] / n]; };
function dqRot(q, v) {
  const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
}
// a quaternion from an orthonormal basis (the columns X, Y, Z: where the frame's axes point in its parent)
function dqBasis(X, Y, Z) {
  const m00 = X[0], m01 = Y[0], m02 = Z[0], m10 = X[1], m11 = Y[1], m12 = Z[1], m20 = X[2], m21 = Y[2], m22 = Z[2], tr = m00 + m11 + m22;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); return [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s]; }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s];
}
// Compose the chain (section 3, "Contract for composing"), float64: each set gives L (log10 of its unit ball's width in
// metres) and child { at, q }: where its child's origin sits in its own units, and how the child's frame is turned (the
// leaf's child.at is the focus itself). F[k]: the focus in level k's own units; Q[k]: level k's turn in the content
// frame (DIVE_REF's frame: +y is up). Returns { F, Q }.
function diveFrames(S) {
  const C = DIVE_CHAIN, n = C.length, F = {}, Qg = {}, Q = {};
  let f = S[C[n - 1]].child.at.slice();
  F[C[n - 1]] = f;
  for (let i = n - 2; i >= 0; i--) {
    const p = S[C[i]], ch = p.child, k = Math.pow(10, S[C[i + 1]].L - p.L), v = dqRot(ch.q || [0, 0, 0, 1], f);
    f = [ch.at[0] + k * v[0], ch.at[1] + k * v[1], ch.at[2] + k * v[2]];
    F[C[i]] = f;
  }
  Qg[C[0]] = [0, 0, 0, 1];
  for (let i = 1; i < n; i++) Qg[C[i]] = dqMul(Qg[C[i - 1]], S[C[i - 1]].child.q || [0, 0, 0, 1]);
  const ri = dqInv(Qg[DIVE_REF] || Qg[C[0]]);
  for (const k of C) Q[k] = dqMul(ri, Qg[k]);
  return { F, Q };
}

// ---------------------------------------------------------------------------------------- drawing by size --
// a tier's weight (section 4) at screen fraction f, for a tier from log10 f = lo to hi (null: open), each end a blend over
// DIVE_TIER.blend decades (in from lo, out to hi): 0..1
function diveTier(f, lo, hi) {
  const lf = Math.log10(f), b = DIVE_TIER.blend, s = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  return (lo === null || lo === undefined ? 1 : s((lf - lo) / b)) * (hi === null || hi === undefined ? 1 : s((hi - lf) / b));
}
// Focus rings (section 4): elements sorted by distance from the focus F (natural units) into rings r0, 3 r0, 9 r0 ...
// points: a flat [x, y, z, ...] array of element centres. Returns { order: element indices nearest first, rings:
// [{ r: inner radius, start, n }] }: draw the first diveRingCount(R, s, lim) elements.
function diveRings(points, F, r0 = 0.01) {
  const n = points.length / 3, d = new Float64Array(n), order = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < n; i++) d[i] = Math.hypot(points[3 * i] - F[0], points[3 * i + 1] - F[1], points[3 * i + 2] - F[2]);
  order.sort((a, b) => d[a] - d[b]);
  const rings = [];
  let j = 0, r = 0, next = r0;
  while (j < n) {
    const start = j;
    while (j < n && d[order[j]] < next) j++;
    if (j > start) rings.push({ r, start, n: j - start });
    r = next; next *= 3;
  }
  return { order: Uint32Array.from(order), rings };
}
// how many of the sorted elements draw at scale s (view units a unit): rings whose inner radius is inside lim view units
// (DIVE.lim: the view on a page, the core in a headset)
function diveRingCount(R, s, lim = DIVE.lim) {
  let n = 0;
  for (const g of R.rings) { if (g.r * s >= lim) break; n = g.start + g.n; }
  return n;
}
// a set's point sizes follow its scale: its materials' uPx (the kit's shared one) becomes the set's own, uPx times s
// (as zoom's zPx); s.dpx is that uniform, for a set's own materials too
function divePx(set, s) {
  if (!set.dpx) { set.dpx = { value: K_PX().value }; set.dpxN = -1; }
  if (set.dpxN !== set.mats.length) { for (const m of set.mats) if (m.uniforms && m.uniforms.uPx === K_PX()) m.uniforms.uPx = set.dpx; set.dpxN = set.mats.length; }
  set.dpx.value = K_PX().value * s;
}
// (the kit's shared point-size uniform: the one K made, wherever K lives)
let DIVE_K = null;
const K_PX = () => DIVE_K.U.uPx;

// ----------------------------------------------------------------------------------- the section plane, the core --
// The shared uniforms (section 4): uPlane, the section plane's height over the focus in view units (content frame);
// uCoreR and uCoreB, the core's radius and floor (a headset's; a page's are infinite); uCI, the content frame from the
// scene's (DIVE.root's inverse world matrix, written each frame), uRootW the other way (for a cut face drawn in the
// content frame); uZ, the zoom.
const DIVE = {
  u: { uPlane: { value: 0.4 }, uCoreR: { value: 1e9 }, uCoreB: { value: -1e9 }, uCI: { value: new THREE.Matrix4() }, uRootW: { value: new THREE.Matrix4() }, uZ: { value: 7.3 } },
  core: { r: 1.5, b: -1.5 }, lim: 3, z: 7.3, root: null, sets: null, F: null, Q: null, E: 90, az: 0, eye: [0, 0, 1], xr: false,
};
const DIVE_CLIP_V = `
uniform float uPlane, uCoreR, uCoreB;
uniform mat4 uCI;
varying vec3 vDiveP;
vec3 diveCP(vec3 p) { return (uCI * (modelMatrix * vec4(p, 1.0))).xyz; }
bool diveOut(vec3 c) { return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR; }
`;
const DIVE_CLIP_F = `
uniform float uPlane, uCoreR, uCoreB;
varying vec3 vDiveP;
`;
const DIVE_CLIP_DISCARD = 'if (vDiveP.y > uPlane || vDiveP.y < uCoreB || dot(vDiveP.xz, vDiveP.xz) > uCoreR * uCoreR) discard;';
// Clip a material by the section plane and the core (one chunk for all, section 4): points and lines are moved outside
// clip space in the vertex shader (no discard, no fill); a shell ({ shell: true }: skin, capsule, membranes, envelope)
// discards in the fragment shader. A ShaderMaterial's shaders are edited (the vertex code goes at the end of main, its
// position from opts.pos, default 'position'; for an InstancedMesh pass '(instanceMatrix * vec4(position, 1.0)).xyz');
// a built-in material gets an onBeforeCompile. Returns mat.
function diveClip(mat, opts = {}) {
  const shell = !!opts.shell, pos = opts.pos || 'position';
  const tail = `vDiveP = diveCP(${pos});${shell ? '' : ' if (diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'}`;
  if (mat.isShaderMaterial) {
    mat.uniforms = Object.assign(mat.uniforms || {}, DIVE.u);
    const i = mat.vertexShader.lastIndexOf('}');
    mat.vertexShader = DIVE_CLIP_V + mat.vertexShader.slice(0, i) + '  ' + tail + '\n' + mat.vertexShader.slice(i);
    if (shell) mat.fragmentShader = DIVE_CLIP_F + mat.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, m => m + '\n  ' + DIVE_CLIP_DISCARD);
  } else {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, DIVE.u);
      const p = '(\n#ifdef USE_INSTANCING\ninstanceMatrix * vec4(transformed, 1.0)\n#else\nvec4(transformed, 1.0)\n#endif\n).xyz';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DIVE_CLIP_V)
        .replace('#include <project_vertex>', `#include <project_vertex>\nvDiveP = diveCP(${p});${shell ? '' : ' if (diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'}`);
      if (shell) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DIVE_CLIP_F)
        .replace(/void\s+main\s*\(\s*\)\s*\{/, m => m + '\n  ' + DIVE_CLIP_DISCARD);
    };
    mat.customProgramCacheKey = () => 'diveClip' + (shell ? 's' : 'p') + (prev ? String(prev) : '');
  }
  mat.userData.diveClip = shell ? 'shell' : 'clip';
  return mat;
}
// Solid textures (section 4): value noise in octaves, each weighted by its wavelength on screen (from 4 px in, out by
// about 1,000 px), so nothing shimmers and nothing pops. Its input is x' / lambda per octave (x': the position less the
// focus, never absolute coordinates). In GLSL: diveOctave(xp, lam0, pxu): xp the position (focus at 0, set units), lam0
// the coarsest wavelength (set units), pxu the pixels a set unit spans at the focus (divePxu below, as a uniform).
const DIVE_OCTAVE = `
float diveHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float diveNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(diveHash(i), diveHash(i + vec3(1, 0, 0)), f.x), mix(diveHash(i + vec3(0, 1, 0)), diveHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(diveHash(i + vec3(0, 0, 1)), diveHash(i + vec3(1, 0, 1)), f.x), mix(diveHash(i + vec3(0, 1, 1)), diveHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float diveOctave(vec3 xp, float lam0, float pxu) {
  float s = 0.0, w = 0.0, lam = lam0;
  for (int i = 0; i < 10; i++) {
    float px = lam * pxu, a = smoothstep(4.0, 8.0, px) * (1.0 - smoothstep(500.0, 1000.0, px));
    s += a * diveNoise(xp / lam + float(i) * 7.31); w += a; lam *= 0.5;
  }
  return w > 0.0 ? s / w : 0.5;
}
`;
// the pixels one set unit spans at the focus, at scale s (view units a unit): the view's 2 units fill the screen's height
const divePxu = s => s * K_PX().value;

// ------------------------------------------------------------------------------------------- the backdrop --
// a headset's backdrop in VR (section 7), a smooth function of Z only: space black, dusk over the city, dark warm red in
// the body, deep teal in tissue and cell, violet-grey in the nucleus; [r, g, b] 0..1
const DIVE_SKY = [[7.3, [0.01, 0.015, 0.03]], [5.0, [0.03, 0.04, 0.08]], [3.5, [0.10, 0.08, 0.12]], [1.0, [0.08, 0.06, 0.08]],
  [-0.5, [0.16, 0.04, 0.04]], [-2.5, [0.05, 0.12, 0.13]], [-4.5, [0.04, 0.10, 0.12]], [-5.5, [0.10, 0.09, 0.14]], [-8.4, [0.08, 0.08, 0.11]]];
function diveSky(Z) {
  const S = DIVE_SKY;
  if (Z >= S[0][0]) return S[0][1].slice();
  for (let i = 1; i < S.length; i++) {
    if (Z < S[i][0]) continue;
    const x = (S[i - 1][0] - Z) / (S[i - 1][0] - S[i][0]), s = x * x * (3 - 2 * x);
    return [0, 1, 2].map(j => S[i - 1][1][j] + (S[i][1][j] - S[i - 1][1][j]) * s);
  }
  return S[S.length - 1][1].slice();
}

// --------------------------------------------------------------------------------------------- the atlas --
// The ruler's labels (section 6): 10^n metres, n from 7 to -10
const DIVE_RULER = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
// The label atlas (section 5): one 1024 x 1024 canvas of every label the scene draws (the ruler's values, the band
// names, and what any set lists in its `atlas`), made in a load step and uploaded once. Each text gets a cell of
// 256 x 48 px; DIVE_ATLAS.at[text] = [u0, v0, u1, v1, aspect] (its inked part). Without a page (node tests) the cells are
// laid out the same, the texture a 1 x 1 stand-in.
let DIVE_ATLAS = null;
function diveAtlas(texts) {
  const list = [...new Set(DIVE_RULER.concat(DIVE_BANDS.map(b => b.name), texts || []))], N = 1024, cw = 256, ch = 48, cols = N / cw;
  const at = {}, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  let cv = null, ctx = null;
  if (doc) { cv = doc.createElement('canvas'); cv.width = cv.height = N; ctx = cv.getContext('2d'); }
  if (ctx) { ctx.font = '600 30px B612, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; }
  list.forEach((s, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    if (y + ch > N) return;
    const w = Math.min(cw - 8, ctx ? Math.ceil(ctx.measureText(s).width) : s.length * 15);
    if (ctx) ctx.fillText(s, x + 4, y + ch / 2, cw - 8);
    at[s] = [x / N, 1 - (y + ch) / N, (x + 8 + w) / N, 1 - y / N, (8 + w) / ch];
  });
  const tex = cv ? new THREE.CanvasTexture(cv) : new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  DIVE_ATLAS = { tex, at, canvas: cv, list };
  return DIVE_ATLAS;
}

// ------------------------------------------------------------------------------------------------ the frame --
// Set up (once, at load, before any set builds): sets is { key: set } for every level of DIVE_CHAIN (made by SETS[k](K),
// cheap); root the group they hang in. Composes the frames and gives each set DIVE.F[k] (diveBuild builds them after).
function diveSetup(K, sets, root) {
  DIVE_K = K;
  DIVE.sets = sets; DIVE.root = root;
  const fr = diveFrames(sets);
  DIVE.F = fr.F; DIVE.Q = fr.Q;
  for (const k of DIVE_CHAIN) { const s = sets[k]; s.F = fr.F[k]; s.group.position.set(0, 0, 0); s.group.quaternion.set(...fr.Q[k]); }
  return fr;
}
// one level's geometry (a load step: each under 100 ms; a set may build in parts: build returns true while it has more)
function diveBuild(K, k) { const s = DIVE.sets[k]; return s.build ? s.build(K, DIVE.F[k]) === true : false; }
const _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0);
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset:
// the core on, no page turn), eye ([x, y, z]: towards the eye from the focus, in the root's parent's frame; default
// [0, 0, 1]), az (degrees more about the content's up), dE (degrees more tilt) }. Turns the root about the focus, writes
// the shared uniforms, and for each level its scale 10^(L - Z), its turn, whether it draws (f from 10^-3 to 10^2.5, or
// the set's own drawn(Z)) and, when it draws, its update. Pure in Z (and t for idle motion): seeking gives the same.
function diveApply(Z, t, S, o = {}) {
  const sets = DIVE.sets, root = DIVE.root;
  DIVE.z = Z; DIVE.u.uZ.value = Z; S.dz = Z; DIVE.xr = !!o.xr;
  const E = Math.max(5, Math.min(90, diveTilt(Z) + (o.dE || 0))) * Math.PI / 180, az = ((o.xr ? 0 : diveAz(Z)) + (o.az || 0)) * Math.PI / 180;
  DIVE.E = E * 180 / Math.PI; DIVE.az = az * 180 / Math.PI;
  // the content's frame: up leans from the screen's up towards the eye by E; north is screen-up at E = 90
  const d = o.eye || DIVE.eye;
  _dvz.set(d[0], d[1], d[2]).normalize();
  _dvy.set(0, 1, 0).addScaledVector(_dvz, -_dvz.y);
  if (_dvy.lengthSq() < 1e-8) _dvy.set(0, 0, -1);
  _dvy.normalize();
  const up = _dvx.copy(_dvz).multiplyScalar(Math.sin(E)).addScaledVector(_dvy, Math.cos(E));
  const south = _dvy.multiplyScalar(-Math.sin(E)).addScaledVector(_dvz, Math.cos(E));   // (-(north): north = up_s sinE - d cosE)
  const east = _dve.crossVectors(up, south);
  _dvm.makeBasis(east, up, south);
  root.quaternion.setFromRotationMatrix(_dvm).multiply(_dvq.setFromAxisAngle(_dva, az));
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  DIVE.u.uRootW.value.copy(root.matrixWorld); DIVE.u.uCI.value.copy(root.matrixWorld).invert();
  DIVE.u.uCoreR.value = o.xr ? DIVE.core.r : 1e9; DIVE.u.uCoreB.value = o.xr ? DIVE.core.b : -1e9;
  DIVE.lim = o.xr ? DIVE.core.r : 3;
  for (const k of DIVE_CHAIN) {
    const s = sets[k], sc = Math.pow(10, s.L - Z), lf = s.L - Z;
    const on = s.drawn ? !!s.drawn(Z) : lf >= DIVE_TIER.min && lf <= DIVE_TIER.max;
    s.group.visible = on;
    s.group.scale.setScalar(sc);
    S[k + '_a'] = on ? 1 : 0;
    s.f = sc;
    if (s.mats) divePx(s, sc);
    if (on) s.update(S, t);
  }
}
// the levels drawn at Z, outermost first
const diveDrawn = Z => DIVE_CHAIN.filter(k => { const s = DIVE.sets[k], lf = s.L - Z; return s.drawn ? s.drawn(Z) : lf >= DIVE_TIER.min && lf <= DIVE_TIER.max; });
// the view's width in words, on a 1-2-5 ladder ("about 3 km"), for the read-outs
function diveSize(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  let u = U[U.length - 1];
  for (const x of U) if (m >= x[0] * 0.95) { u = x; break; }
  const v = m / u[0], e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e), g = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  const n = g * Math.pow(10, e);
  return `about ${n >= 1 ? Math.round(n).toLocaleString('en-GB') : String(+n.toPrecision(1))} ${u[1]}`;
}

// ------------------------------------------------------------------------------------------------- the stub --
// A placeholder level (WP0, until each set's builder replaces it): a ball of the level's true size (its unit ball, radius
// 1 in its own units) at its true place, cut by the section plane, and its speck while it is small. Every set file
// starts as `SETS.<key> = function (K) { return diveStub(K, '<key>'); };`. The focus sits 0.8 of the way up each ball
// (its child's ball inside it, below the plane until it fills the view; test D); the globe's child sits under Vienna.
function diveStub(K, key, opts = {}) {
  const { THREE } = K, set = K.newSet(key), i = DIVE_CHAIN.indexOf(key), ck = DIVE_CHAIN[i + 1] || null;
  const Lkey = DIVE_LKEY[key], L = ZL(Lkey), R = opts.r || 1, Fy = 0.8, col = K.rgb(DCOL[key] || '#ffffff');
  const rc = ck ? Math.pow(10, ZL(DIVE_LKEY[ck]) - L) : 0;
  let child = ck ? { at: [0, Fy * (1 - rc), 0], q: [0, 0, 0, 1] } : { at: [0, Fy, 0], q: [0, 0, 0, 1] };
  if (key === 'globe') {
    // Vienna (48.21 N, 16.37 E) on the unit sphere (+y the north pole, +z longitude 0): its region's +y the local up,
    // its -z north
    const la = 48.2082 * Math.PI / 180, lo = 16.3738 * Math.PI / 180, V = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    const P = [0, 1, 0], dp = V[1], N = [P[0] - V[0] * dp, P[1] - V[1] * dp, P[2] - V[2] * dp], nl = Math.hypot(...N), Nn = N.map(x => x / nl);
    const Zs = Nn.map(x => -x), X = [V[1] * Zs[2] - V[2] * Zs[1], V[2] * Zs[0] - V[0] * Zs[2], V[0] * Zs[1] - V[1] * Zs[0]];
    child = { at: V.map(x => x * (1 - Fy * rc)), q: dqBasis(X, V, Zs) };
  }
  // the shape: a ball, shaded by its normal, its inside darker (seen once the plane has cut it open)
  const geo = new THREE.SphereGeometry(R, 48, 32);
  const sh = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying vec3 vN; varying vec3 vV;
void main() { vec3 n = normalize(vN); float l = gl_FrontFacing ? 0.45 + 0.55 * max(0.0, dot(n, normalize(vec3(-0.4, 0.6, 0.7)))) : 0.32 + 0.18 * abs(n.z);
  float rim = pow(1.0 - abs(dot(n, normalize(vV))), 3.0); gl_FragColor = vec4(uCol * l + rim * 0.15, uW); }`,
    side: THREE.DoubleSide,
  });
  diveClip(sh, { shell: true });
  const F0 = () => set.F || [0, 0, 0];
  const mesh = new THREE.Mesh(geo, sh);
  // the cut face (section 4): a quad at the section plane in the content frame (12 view units square about the focus),
  // drawn only inside the ball (its centre uC and radius uR in view units, written each frame) with a solid texture
  // (diveOctave); it writes no depth and draws before the deeper levels, so a child below it still shows
  const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
  const fm = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0] * 0.8, col[1] * 0.8, col[2] * 0.8) }, uC: { value: new THREE.Vector3() }, uR: { value: 1 }, uS: { value: 1 }, uPxu: { value: 1 } },
    vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
void main() { vP = vec3(position.x, uPlane, position.z); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
    fragmentShader: `uniform vec3 uCol, uC; uniform float uR, uS, uPxu; varying vec3 vP;
${DIVE_OCTAVE}
void main() { vec3 d = vP - uC; if (dot(d, d) > uR * uR) discard; float n = diveOctave(vP / uS, ${(R * 0.5).toFixed(3)}, uPxu);
  float rim = smoothstep(0.92, 1.0, length(d) / uR); gl_FragColor = vec4(uCol * (0.75 + 0.5 * n) * (1.0 - 0.35 * rim), 1.0); }`,
    side: THREE.DoubleSide, depthWrite: false,
  });
  Object.assign(fm.uniforms, DIVE.u);
  const face = new THREE.Mesh(fg, fm);
  face.frustumCulled = false;
  // the speck: one point at the ball's centre, its area following f^2, under a pixel its alpha the area it covers
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  const pm = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 2 * R }, uPx: K.U.uPx },
    vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(pm);
  set.mats.push(sh, pm, fm);
  const speck = new THREE.Points(pg, pm);
  mesh.visible = speck.visible = face.visible = false;
  // (outer levels first: a deeper level draws over its parent's cut face)
  mesh.renderOrder = 10 + 3 * i; face.renderOrder = 11 + 3 * i; speck.renderOrder = 12 + 3 * i;
  set.group.add(mesh, face, speck);
  const triN = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
  return Object.assign(set, {
    L, Lkey, child, childKey: ck, stub: true, params: {}, labels: [], anchors: { focus: [0, 0, 0] },
    tiers: { speck: DIVE_TIER.speck, shape: [DIVE_TIER.shape[0], DIVE_TIER.max] },
    // the geometry, made once the frames are known: every position less the focus (float32 near the focus)
    build(K2, F) {
      set.F = F;
      geo.translate(-F[0], -F[1], -F[2]);
      const pp = pg.attributes.position.array; pp[0] = -F[0]; pp[1] = -F[1]; pp[2] = -F[2];
      geo.computeBoundingSphere(); pg.computeBoundingSphere();
      set.prime = [geo, pg, fg];
      return false;
    },
    prime: [geo, pg, fg],
    update(S) {
      const f = Math.pow(10, L - S.dz), wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, DIVE_TIER.shape[0], null);
      speck.visible = wS > 0.003; pm.uniforms.uW.value = wS;
      mesh.visible = wB > 0.003; sh.uniforms.uW.value = wB;
      const see = wB < 0.999;
      sh.transparent = see; sh.depthWrite = !see;
      // the cut face, where the plane crosses the ball: its centre (from the focus, content frame) and radius in view units
      const sc = f, c = dqRot(DIVE.Q[key], F0().map(x => -x)), u = fm.uniforms;
      u.uC.value.set(c[0] * sc, c[1] * sc, c[2] * sc); u.uR.value = R * sc; u.uS.value = sc; u.uPxu.value = divePxu(sc);
      const pl = DIVE.u.uPlane.value - c[1] * sc;
      face.visible = mesh.visible && Math.abs(pl) < R * sc;
    },
    // the fraction of the view's disc (radius 1 view unit) the ball covers, seen along the eye's line: its centre is F
    // from the focus (radius-1 disc, ball radius 10^(L - Z) R)
    cover(Z, view = 1) {
      const s = Math.pow(10, L - Z), rho = R * s, F = F0(), c = Math.hypot(F[0], F[2]) * s;
      return diveDiscCover(c, rho, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - R * (key === 'globe' ? 1.025 : 1),   // (the globe's: with its air)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const f = Math.pow(10, L - Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > DIVE_TIER.max) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, DIVE_TIER.shape[0], null);
      return { draws: (wS > 0.003 ? 1 : 0) + (wB > 0.003 ? 2 : 0), tris: wB > 0.003 ? triN + 2 : 0, points: wS > 0.003 ? 1 : 0, segs: 0 };
    },
  });
}
// the area of a disc of radius rho whose centre is c from the centre of a disc of radius v, inside it, as a fraction of
// the second disc's area
function diveDiscCover(c, rho, v = 1) {
  if (rho <= 0) return 0;
  if (c + v <= rho) return 1;
  if (c + rho <= v) return (rho * rho) / (v * v);
  if (c >= rho + v) return 0;
  const a = rho * rho * Math.acos(clampD((c * c + rho * rho - v * v) / (2 * c * rho))) + v * v * Math.acos(clampD((c * c + v * v - rho * rho) / (2 * c * v)))
    - 0.5 * Math.sqrt(Math.max(0, (-c + rho + v) * (c + rho - v) * (c - rho + v) * (c + rho + v)));
  return a / (Math.PI * v * v);
}
const clampD = x => (x < -1 ? -1 : x > 1 ? 1 : x);

// STUB (WP0): the scale (src/SPEC.md, section 6), always on screen, until its builder (WP1) replaces this file: the
// sliding tick ruler (one LineSegments, its ticks placed in the shader from one uniform, uLogL) and the ladder of powers
// of ten with its bead (one Points). No labels yet (WP1: the atlas's ruler values and landmark names, the label meshes,
// the AR plate). Drawn in view units in GL.world (not in DIVE.root: it never tilts), facing you by yaw, over everything.
// scaleReadout(Z) gives the HTML and canvas twins their words (engine/e2_scene.js, divePanel; e5_xr.js, xrHint).
const SCALE = { win: 0.8, y: -0.74, x0: -0.8, x1: 0.8, ladX: 1.05, ladTop: 0.8, ladBot: -0.7, nTop: 7, nBot: -9 };   // (view units: inside the page's 3D area beside the side panel and above the timeline; WP1 places them for good)
// the ladder's height of a power of ten (view units)
const scaleLadY = n => SCALE.ladTop - (SCALE.nTop - n) * (SCALE.ladTop - SCALE.ladBot) / (SCALE.nTop - SCALE.nBot);
// the read-out: [the band's name, 'the view: about 3 km'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, 'the view: ' + diveSize(Math.pow(10, Z)) + ' across'];
SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale);
  const uLogL = { value: 7.3 + Math.log10(SCALE.win) }, uZ = DIVE.u.uZ;
  // the ruler: 18 decades x 9 ticks (n 7 to -10, k 1 to 9), each a segment, and the base
  const ND = 18, nSeg = ND * 9 + 1, pos = new Float32Array(nSeg * 6), nk = new Float32Array(nSeg * 4);
  let s = 0;
  for (let i = 0; i < ND; i++) for (let k = 1; k <= 9; k++, s++) {
    const h = k === 1 ? 0.07 : k === 5 ? 0.05 : 0.035;
    pos.set([0, SCALE.y, 0, 0, SCALE.y + h, 0], 6 * s);
    nk.set([7 - i, k, 7 - i, k], 4 * s);
  }
  pos.set([SCALE.x0, SCALE.y, 0, SCALE.x1, SCALE.y, 0], 6 * s); nk.set([-99, 0, -99, 0], 4 * s);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rg.setAttribute('aNK', new THREE.BufferAttribute(nk, 2));
  const rm = new THREE.ShaderMaterial({
    uniforms: { uLogL, uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uA: set.uA },
    vertexShader: `attribute vec2 aNK; uniform float uLogL; varying float vA;
void main() {
  vec3 p = position; vA = 1.0;
  if (aNK.x > -50.0) {
    float u = pow(10.0, aNK.x - uLogL), x = aNK.y * u;
    vA = smoothstep(0.015, 0.04, u) * (aNK.y > 1.5 ? 0.6 : 1.0);
    p.x = ${SCALE.x0.toFixed(3)} + ${(SCALE.x1 - SCALE.x0).toFixed(3)} * x;
    if (x > 1.0 || vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: `uniform vec3 uCol; uniform float uA; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uA); }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  const ruler = new THREE.LineSegments(rg, rm);
  // the ladder: a tick a power of ten (n 7 to -9) and the bead at Z (aNK.x 99: placed by uZ)
  const NL = SCALE.nTop - SCALE.nBot + 1, lp = new Float32Array((NL + 1) * 3), la = new Float32Array(NL + 1);
  for (let i = 0; i < NL; i++) { lp.set([SCALE.ladX, scaleLadY(SCALE.nTop - i), 0], 3 * i); la[i] = SCALE.nTop - i; }
  lp.set([SCALE.ladX, 0, 0], 3 * NL); la[NL] = 99;
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  lg.setAttribute('aN', new THREE.BufferAttribute(la, 1));
  const lm = new THREE.ShaderMaterial({
    uniforms: { uZ, uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uLit: { value: new THREE.Color(DCOL.lit) }, uA: set.uA, uPx: K.U.uPx },
    vertexShader: `attribute float aN; uniform float uZ, uPx; varying float vA; varying float vB;
void main() {
  vec3 p = position; vB = aN > 50.0 ? 1.0 : 0.0;
  if (vB > 0.5) p.y = ${SCALE.ladTop.toFixed(4)} - (${SCALE.nTop.toFixed(1)} - uZ) * ${((SCALE.ladTop - SCALE.ladBot) / (SCALE.nTop - SCALE.nBot)).toFixed(5)};
  vA = vB > 0.5 ? 1.0 : (aN >= uZ ? 0.85 : 0.4);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = (vB > 0.5 ? 0.05 : 0.022) * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01);
}`,
    fragmentShader: `uniform vec3 uCol, uLit; uniform float uA; varying float vA; varying float vB;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(mix(uCol, uLit, vB), vA * uA); }`,
    transparent: true, depthTest: false, depthWrite: false,
  });
  const ladder = new THREE.Points(lg, lm);
  // the line of the ladder itself
  const sp = new THREE.BufferGeometry();
  sp.setAttribute('position', new THREE.BufferAttribute(new Float32Array([SCALE.ladX, SCALE.ladTop, 0, SCALE.ladX, SCALE.ladBot, 0]), 3));
  sp.setAttribute('aNK', new THREE.BufferAttribute(new Float32Array([-99, 0, -99, 0]), 2));
  const spine = new THREE.LineSegments(sp, rm);
  ruler.renderOrder = spine.renderOrder = ladder.renderOrder = 20;
  ruler.frustumCulled = spine.frustumCulled = ladder.frustumCulled = false;
  set.mats.push(rm, lm);
  set.group.add(ruler, spine, ladder);
  return Object.assign(set, {
    stub: true, params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [rg, lg, sp],
    update(S) { uLogL.value = S.dz + Math.log10(SCALE.win); },
    counts() { return { draws: 3, tris: 0, points: NL + 1, segs: nSeg + 1 }; },
  });
};

// STUB (WP0): the map data (src/SPEC.md, section 9, "Map data"), written by src/data/gen_geo.mjs (WP2) from Natural Earth
// (public domain): derived numbers only. Until then empty: the globe and region sets draw stylised land without it.
const GEO = { land: null, patch: null, danube: null, neusiedl: null, credit: 'Natural Earth (public domain)' };

// STUB (WP0): the globe level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP3, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.globe = function (K) { return diveStub(K, 'globe'); };

// STUB (WP0): the region level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP3, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.region = function (K) { return diveStub(K, 'region'); };

// STUB (WP0): the city level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP4, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.city = function (K) { return diveStub(K, 'city'); };

// STUB (WP0): the park level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP4, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.park = function (K) { return diveStub(K, 'park'); };

// STUB (WP0): the picnic level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP4, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.picnic = function (K) { return diveStub(K, 'picnic'); };

// STUB (WP0): the body level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP5, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.body = function (K) { return diveStub(K, 'body'); };

// STUB (WP0): the liver level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP5, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.liver = function (K) { return diveStub(K, 'liver'); };

// STUB (WP0): the lobule level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP6, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.lobule = function (K) { return diveStub(K, 'lobule'); };

// STUB (WP0): the cell level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP6, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.cell = function (K) { return diveStub(K, 'cell'); };

// STUB (WP0): the nucleus level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP7, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.nucleus = function (K) { return diveStub(K, 'nucleus'); };

// STUB (WP0): the chromatin level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP7, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.chromatin = function (K) { return diveStub(K, 'chromatin'); };

// STUB (WP0): the helix level as a placeholder, a ball of its true size at its true place (sets/dive.js, diveStub), until its
// builder (WP7, src/SPEC.md section 12) replaces this file. Its interface: README.md, "The sets".
SETS.helix = function (K) { return diveStub(K, 'helix'); };


// ================================================================= SCENE ==
const GL = {};
// the sets: the scale (drawn always, in the view's own units, in GL.world) and the levels from the Earth down
// (src/sets/dive.js, DIVE_CHAIN), which hang in DIVE.root, turned about the focus
const SET_ORDER = ['scale'].concat(DIVE_CHAIN);
// every set in the scale's frame: the story never turns one set to meet the camera (setYaw stays 0), the dive places
// them all (updateSets)
const FRAME = Object.fromEntries(SET_ORDER.map(k => [k, 'scale']));
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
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
// what the sets still building may take of a frame, all of them together (v136; each hidden one took 3 or 4 ms a frame
// before, two at a time in some stories: 5 to 10 ms a frame in a story's first seconds): in a headset about 1 ms, on a
// page an eighth of the frame, 2 to 8 ms (more where frames are slow anyway). The hidden ones take it by turns, one a
// frame (buildTurn; each of the others is only asked whether it still has work: idle(dt, 0) builds nothing, and returns
// false once it has none); a set on show builds on demand in its update, and finish() at once, as before
const BUILD = { i: 0 };
const buildMs = dt => (GL.renderer && GL.renderer.xr.isPresenting ? 1 : clamp((dt || 0) * 125, 2, 8));
function buildTurn(jobs, dt) {
  const want = jobs.filter(j => j.buildPend !== false), go = want.length ? want[BUILD.i++ % want.length] : null, ms = buildMs(dt);
  for (const j of jobs) j.buildPend = j.idle(dt, j === go ? ms : 0) !== false;
  GL.jobPend = jobs.some(j => j.buildPend);   // (a paused page at rest waits for these too: pageBusy)
}
// A set that has finished building sends its textures and buffers to the graphics card before it is shown, one thing a
// frame (v137): its first frame on show otherwise uploads some 5 MB of textures and 20 MB of buffers at once. Each mesh
// is drawn once, unseen, into a 1 x 1 target by a camera looking away from everything (frustum culling and the headset's view off for that draw), put back where
// it was; a texture goes through renderer.initTexture. Any failure stops it for good; nothing else depends on it.
const PRIME = { q: [], sc: null, cam: null, off: false };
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
// the sun comes from over the viewer's left shoulder; point sizes follow the screen (and the world's scale in a headset)
const LV = new THREE.Vector3(), _v2 = new THREE.Vector2();
function updateLight(xr) {
  LV.set(-0.5, 0.6, 1.0).normalize().applyQuaternion(xr ? XR.headQ : GL.camera.quaternion);
  GL.sun.position.copy(LV); GL.sun.target.position.set(0, 0, 0);
  if (xr) K.U.uPx.value = XR.viewH * 0.5 * XR.R;
  else K.U.uPx.value = GL.renderer.getDrawingBufferSize(_v2).y * 0.5;
}


// ---------------------------------------------------------------------------------------------------- dive --
// The load (e7_app.js, init): every set made at once (cheap: each level's L and child, no geometry), the chain's frames
// composed (diveSetup: F, the focus in each level's frame, float64) and the label atlas drawn (diveAtlas: the ruler's
// values, the band names, what each set lists in its atlas); then each level builds its geometry about its F as a load
// step of its own (buildSet), its shaders compiled (warm). The levels hang in DIVE.root (turned about the focus each
// frame), the scale in GL.world. Page camera: fov 32, the focus 3.5 units away, near 0.05, far 50 (src/SPEC.md, section 3).
function diveMake() {
  for (const k of SET_ORDER) { const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
  diveAtlas([].concat(...SET_ORDER.map(k => GL.sets[k].atlas || [])));
  GL.camera.near = 0.05; GL.camera.far = 50; GL.camera.updateProjectionMatrix();
  GL.stars.scale.setScalar(0.3);   // (inside the far plane)
  GL.stars.material.transparent = true;
}
// one level's geometry, a load step (true: it has more to build, the step runs again)
function buildSet(k) { return k === 'scale' ? false : diveBuild(K, k); }
// once every set is built: the clock's comfort band checked (a console warning if not: diveCheck)
function sceneJoin() { DIVE.check = diveCheck(); }

// Each frame: Z (the story's diveZ of story time, or explore's walk, X.z) places every level (diveApply: the root turned
// by the tilt about the focus, each level's scale 10^(L - Z), its tiers); the scale follows Z; the stars fade out as the
// city comes; in a headset's VR the backdrop follows Z (diveSky). Hidden sets go to the graphics card meanwhile (PRIME),
// all of them during the first band. GL.rig is never moved: in a headset the world is placed in front of you as in any
// story (xrPlace) and the dive scales the levels inside it, about the focus.
const DIVE_XR_EYE = [0, 0.17, 0.985], _dEye = [0, 0, 1], _dSky = new THREE.Color();
function updateSets(S, t, dt, story) {
  const xr = GL.renderer.xr.isPresenting, Z = story ? diveZ(t) : X.z;
  diveFacing();
  if (!xr) { const p = GL.camera.position; _dEye[0] = p.x; _dEye[1] = p.y; _dEye[2] = p.z; }
  diveApply(Z, t, S, { xr, eye: xr ? DIVE_XR_EYE : _dEye, az: story ? 0 : X.az, dE: story ? 0 : X.dE });
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  GL.stars.material.opacity = clamp((Z - 4.6) / 0.6, 0, 1);
  GL.stars.visible = Z > 4.6;
  if (xr && !XR.clear) { const c = diveSky(Z); GL.renderer.setClearColor(_dSky.setRGB(c[0], c[1], c[2]), 1); }
  for (const k of SET_ORDER) { const s = GL.sets[k]; if (!s.primed) { primeCheck(s); if (s.primed) primeSmall(s); } }
  primeStep(dt);
  divePanel();
}
// the rest of a set to the card too, one thing a frame (primeStep): primeCheck sends only its big buffers, the small ones
// go here (zoom's primeSmall: a first showing never uploads)
function primeSmall(s) {
  if (PRIME.off) return;
  const q = new Set(PRIME.q);
  s.group.traverse(o => {
    if (q.has(o) || !o.material || !o.geometry || !(o.isMesh || o.isPoints || o.isLine)) return;
    const ms = [].concat(o.material);
    for (const m of ms) { if (m.map && m.map.isTexture && m.map.image && !q.has(m.map)) { q.add(m.map); PRIME.q.push(m.map); } }
    if (ms.some(m => m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial)) return;   // (as primeCheck)
    q.add(o); PRIME.q.push(o);
  });
}
// the scale's turn about up (DIVE.face, degrees: it faces you): from the camera on a page (GL.world is not moved there),
// from your head in a headset (taken into GL.world's frame; the camera's own pose is never asked for)
const _zm = new THREE.Matrix4(), _zv = new THREE.Vector3();
function diveFacing() {
  if (GL.renderer.xr.isPresenting) { _zm.compose(GL.world.position, GL.world.quaternion, GL.world.scale).premultiply(GL.rig.matrixWorld).invert(); _zv.copy(XR.head).applyMatrix4(_zm); }
  else _zv.copy(GL.camera.position);
  DIVE.face = Math.atan2(_zv.x, _zv.z) / D2R;
}
// the scale's HTML twin (src/SPEC.md, section 6): a sticky strip at the panel's top, above the story and explore mode
// (the headset's: the panel's foot, xrHint): the band's name and the view's width on a 1-2-5 ladder (scaleReadout), and
// a small CSS ruler bar
// (not in a headset, where it is not shown; on a page at most every 100 ms: the view's size changes every frame)
const ZPANEL = { el: null, s: '', at: 0 };
function divePanel() {
  if (GL.renderer.xr.isPresenting) return;
  const now = performance.now();
  if (now - ZPANEL.at < 100 && now >= ZPANEL.at) return;
  ZPANEL.at = now;
  if (!ZPANEL.el) {
    const p = $('#panel'), st = $('#story');
    if (!p || !st) return;
    ZPANEL.el = document.createElement('div');
    ZPANEL.el.id = 'dscale';
    ZPANEL.el.setAttribute('aria-live', 'off');
    // (held at the panel's top while the story scrolls under it: always on screen)
    ZPANEL.el.style.cssText = 'position:sticky;top:0;z-index:3;font-size:15px;line-height:1.35;color:var(--muted);margin:-12px 0 10px;padding:6px 10px;border-left:3px solid ' + DCOL.scale + ';background:linear-gradient(rgba(143,211,255,0.09),rgba(143,211,255,0.09)),var(--panel-solid,#f3f6fb);border-radius:4px;box-shadow:0 6px 10px -6px rgba(0,0,0,0.35)';
    p.insertBefore(ZPANEL.el, st);
    ZPANEL.txt = document.createElement('div'); ZPANEL.el.appendChild(ZPANEL.txt);
    const rb = document.createElement('div');
    rb.style.cssText = 'height:3px;margin-top:4px;background:rgba(127,140,160,0.25);border-radius:2px;overflow:hidden';
    ZPANEL.bar = document.createElement('div');
    ZPANEL.bar.style.cssText = 'height:100%;background:' + DCOL.lit + ';transform-origin:0 50%';
    rb.appendChild(ZPANEL.bar); ZPANEL.el.appendChild(rb);
  }
  // (held flush with the panel's top edge, whatever its padding in this layout: no strip of text above it)
  const top = -parseFloat(getComputedStyle(ZPANEL.el.parentNode).paddingTop) + 'px';
  if (ZPANEL.el.style.top !== top) ZPANEL.el.style.top = top;
  const r = scaleReadout(DIVE.z), lg = DIVE.z + Math.log10(SCALE.win), bar = Math.pow(10, Math.floor(lg) - lg);   // (the largest power of ten the ruler's window holds, as a share of it)
  const s = `<b style="color:var(--ink)">${esc(r[0])}</b> · <span style="opacity:0.8">${esc(r[1])}</span>`;
  if (ZPANEL.bar) ZPANEL.bar.style.transform = `scaleX(${bar.toFixed(3)})`;
  if (s !== ZPANEL.s) {
    const h0 = ZPANEL.el.offsetHeight;
    ZPANEL.s = s; ZPANEL.txt.innerHTML = s;
    if (ZPANEL.el.offsetHeight !== h0) diveHeadClear();   // (a read-out that wraps to one more line, or one fewer)
  }
}
// the panel's line below which nothing is under the read-out once it is held at the top (its foot then: sticky's top is
// taken from the panel's padding edge); the panel's own top without it
function diveClearTop(p, pr) {
  pr = pr || p.getBoundingClientRect();
  const el = ZPANEL.el, top = pr.top + p.clientTop;
  if (!el || !el.offsetParent) return top;
  return top + parseFloat(getComputedStyle(p).paddingTop) + (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight;
}
// scroll the panel to `top`, giving the chapter room at its foot when the panel cannot go that far (the last line of a
// chapter, with a heading to take out of sight under the read-out); the room goes when the chapter changes
function diveScroll(p, sec, top, smooth) {
  const short = top - (p.scrollHeight - p.clientHeight);
  if (short > 0 && sec) sec.style.paddingBottom = Math.ceil((parseFloat(sec.style.paddingBottom) || 0) + short) + 'px';
  if (smooth) p.scrollTo({ top, behavior: 'smooth' }); else p.scrollTop = top;
}
// a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half (after the
// read-out changes height while it is held at the top)
function diveHeadClear() {
  const p = $('#panel'), sec = $('#story .ch.on'), h = sec && sec.querySelector('h1, h2');
  if (!p || !h || document.body.classList.contains('exploring')) return;
  const hr = h.getBoundingClientRect(), edge = diveClearTop(p);
  if (hr.top < edge && hr.bottom > edge) diveScroll(p, sec, p.scrollTop + hr.bottom - edge + 4, false);
}

// ================================================================== STORY ==
// The chapters, on story time (seconds): one a band (src/sets/dive.js, DIVE_BANDS), named as its band, from its t0. They
// are markers for jumping only: a jump seeks t, nothing waits there, nothing is keyed at them (src/SPEC.md, section 2).
const CH = DIVE_BANDS.map(b => ({ key: b.key, name: b.name, a: b.t0, b: b.t1 }));
// Narration timing: [time in the recording, story time] pairs. No recording yet: the story keeps its own clock. When the
// voice exists the bands' t0/t1 move onto its sentence marks (DIVE_BANDS) and these pairs stay the identity, so story
// time never holds while the narration lags (src/SPEC.md, section 1).
const NARRATION_SYNC = [[0, 0], [DIVE_CLOCK.T, DIVE_CLOCK.T]];
// where each chapter's words end in the recording (seconds by chapter key): none yet
const NARRATION_ENDS = {};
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
CH.forEach(c => { c.na = narrT(c.a); c.nb = narrT(c.b); }); // chapter times on the recording's clock
// the engine's own param beside the sets': dz, the zoom (log10 of the view's width in metres), written each frame from
// diveZ (story) or explore's walk, never keyed
const DEF_MORE = { dz: DIVE_BANDS[0].z0 }, LIN = new Set(), LOG = new Set();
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
// each set's views nudged so they fit beside the side panel on a wide screen (none here) and how much further back a
// view stands on a phone held upright (none: the view's width is the scale's truth)
const FIT = {}, NARROW = {};
const narrowOf = (k, name) => (NARROW[k] && NARROW[k][name]) || 1;
// a set's anchor point, in the set's own coordinates
function anchorOf(k, at) {
  const s = GL.sets[k];
  let p = typeof at === 'string' ? s.anchors[at] : at;
  if (typeof p === 'function') p = p();
  return p || [0, 0, 0];
}

const f2 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
const word = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n);
const listOf = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
// colours as text on the HTML panel, which is light in the light theme: a colour mixed with the panel's ink (darker on
// a light panel, lighter on a dark one). The headset's panel is dark: its canvas twin takes the colour itself (data-col).
const inkCol = c => `color-mix(in srgb, ${c} 55%, var(--ink))`;
const swCol = c => c;   // a swatch or a bar in the same colour
// a fact's words for the panel (FACTS[key].text), escaped
const FT = k => esc(FACTS[k] ? FACTS[k].text : '?');

function buildStory() {
  // ------------------------------------------------------------ panel copy
  // Placeholders (WP0): one short section a band, its name and what is on screen; the panel's points, FACTS numbers and
  // the hedges are the integrator's (WP9), the spoken words the main conversation's (data-say). Nothing is spoken yet.
  const mute = ' data-say=""';
  const ON = {
    earth: 'The night Earth; Europe at dusk; Vienna\'s light at the centre.',
    river: 'The Alps ending at Vienna, the Danube, Lake Neusiedl.',
    city: 'A city drawn after Vienna\'s shape; the view tilts.',
    park: 'A park, a few dozen people; one lying on a blanket.',
    skin: 'The person whole; the skin turns to glass; the liver.',
    liver: 'Through the body wall to the liver\'s capsule and its honeycomb.',
    lobules: 'Lobules about 1 mm: the central vein, plates of cells.',
    cells: 'Plates one cell thick, sinusoids, red blood cells.',
    cell: 'Inside one cell: mitochondria, the nucleus ahead.',
    nucleus: 'The nucleus: pores, the nucleolus, 46 territories.',
    chromatin: 'Chromatin: a tangle, then beads on a string.',
    helix: 'The albumin gene\'s start: the double helix.',
  };
  const html = {};
  CH.forEach((c, i) => {
    html[c.key] = `<${i ? 'h2' : 'h1'} data-at="0.4"${mute}>${esc(i ? c.name : XR_TITLE)}</${i ? 'h2' : 'h1'}>
      ${i ? '' : `<p class="lede" data-at="1"${mute}>From the planet to DNA in one zoom</p>`}
      <p data-at="1.5"${mute}>${esc(ON[c.key] || '')} <span style="color:var(--muted)">(placeholder)</span></p>
      ${i === CH.length - 1 ? `<p data-at="10"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>` : ''}`;
  });
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c === CH[CH.length - 1] ? Infinity : c.b - 0.05, o: -1 })),
      grow: [] });
  });
  // ------------------------------------------------------------ timeline keys
  // No keys: Z is diveZ of story time (src/sets/dive.js), the tilt and the frames functions of Z. The camera stands still
  // (the scale's view: the focus 3.5 units ahead), the content turns about the focus (diveApply).
  const v = view('scale', 'default'), wp = [0, T_END].map(t => [t, ...v, undefined, frameOf('scale'), 1, [0, 0, 0]]);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);
  buildCamera(wp);
}
// no set turns into another at a hand-over (buildCamera's MORPH)
const MORPH = {};
// camera waypoints: [t, az, el, dist, tx, ty, tz, ease, set, narrow factor, FIT's target shift (, LOW's two)]; 'spin'
// segments turn at a steady pace.
// When the story hands over from one set to another, the new set is turned about its
// vertical axis so that its first view starts where the camera already is: a crossfade
// never swings the camera round. The set keeps that turn while it is on show (setYaw).
function buildCamera(wp) {
  wp.sort((x, y) => x[0] - y[0]);
  const turn = (w, deg) => {
    const r = deg * D2R, x = w[4], z = w[6], f = w[10], fx = f[0], fz = f[2];
    w[1] += deg; w[4] = x * Math.cos(r) + z * Math.sin(r); w[6] = -x * Math.sin(r) + z * Math.cos(r);
    f[0] = fx * Math.cos(r) + fz * Math.sin(r); f[2] = -fx * Math.sin(r) + fz * Math.cos(r);   // (the shift turns with it)
  };
  ST.yaw = [];
  let cur = null, prevAz = null;
  for (const w of wp) {
    if (!cur || w[8] !== cur.k) {
      const d = prevAz === null ? 0 : ((prevAz - w[1]) % 360 + 540) % 360 - 180;
      // (a set that the one before turns into, MORPH, takes its turn: the things of the one fly to the other's places)
      cur = { k: w[8], t0: w[0], c: cur && MORPH[w[8]] === cur.k ? cur.c : Math.abs(d) > 40 ? d : 0 };
      ST.yaw.push(cur);
    }
    turn(w, cur.c);
    prevAz = w[1];
  }
  // keep turning the short way round between views
  let prev = null;
  ST.wp = wp.map(w => {
    let az = w[1];
    if (prev !== null) az += 360 * Math.round((prev - az) / 360);
    prev = az;
    return [w[0], az, w[2], w[3], w[4], w[5], w[6], w[7], w[9] || 1, ...w.slice(10)];
  });
}
// the turn a set has at story time t: that of its latest stay on show (it starts fading in a little before its first view)
// (sets in one frame share one turn: FRAME)
function setYaw(k, t) {
  let c = 0;
  const f = frameOf(k);
  for (const y of ST.yaw) if (y.k === f && y.t0 - 6 <= t) c = y.c;
  return c;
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
// the story's view at time t: [az, el, dist, tx, ty, tz, narrow factor, and FIT's target shift x, y, z]
function storyCam(t) {
  const wp = ST.wp, end = w => [w[1], w[2], w[3], w[4], w[5], w[6], w[8], ...w[9]];
  if (t <= wp[0][0]) return end(wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const p = wp[i - 1], q = wp[i], x = q[0] > p[0] ? (q[7] === 'spin' ? spinEase : smoothSeg)(t - p[0], q[0] - p[0]) : 1, f = p[9], g = q[9];
      return [p[1] + (q[1] - p[1]) * x, p[2] + (q[2] - p[2]) * x, Math.exp(Math.log(p[3]) + (Math.log(q[3]) - Math.log(p[3])) * x),
        p[4] + (q[4] - p[4]) * x, p[5] + (q[5] - p[5]) * x, p[6] + (q[6] - p[6]) * x, p[8] + (q[8] - p[8]) * x,
        f[0] + (g[0] - f[0]) * x, f[1] + (g[1] - f[1]) * x, f[2] + (g[2] - f[2]) * x];
    }
  }
  return end(wp[wp.length - 1]);
}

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
function label(set, at, html, tIn, tOut, cls) {
  if (typeof at === 'string' && (GL.sets[set].labels || []).some(L => L.at === at)) return; // the set labels this point itself
  ST.labels.push({ kind: 'story', el: labelEl(html, cls), set, at, tIn, tOut, o: -1 });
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
// a label whose text is a function (a count, an age, a pick, a share, an angle ...) is read again while it shows and
// redrawn when it changes: the HTML label, and the headset's sprite (dropped, so it is made again)
function labelText(L) {
  if (!L.fn) return;
  const now = performance.now();
  if (L.tx && now - (L.tt || 0) < 100) return;   // (read at most ten times a second)
  L.tt = now;
  const [b, r] = L.fn(), s = b + '|' + r;
  if (s === L.tx) return;
  L.tx = s; L.none = !b && !r;
  L.el.innerHTML = `<b>${esc(b)}</b>${sfxSpan(r)}`;
  L.w = 0; L.nar = undefined; labelRedraw(L);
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
function placeLabels(list, alphaOf) {
  _placed.length = 0;
  const vis = [], W = window.innerWidth, H = window.innerHeight;
  if (LRECT.f !== (window.__frames || 0)) labelRead();
  const pr = LRECT.pr, barTop = LRECT.bar;
  for (const L of list) {
    let o = Math.round(alphaOf(L) * 100) / 100, x = 0, y = 0;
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
    vis.push([L, x, y]);
  }
  vis.sort((p, q) => p[2] - q[2]);
  for (const [L, x, y0] of vis) {
    let y = y0;
    for (let pass = 0; pass < 6; pass++) {
      const hit = _placed.find(r => x < r[0] + r[2] && r[0] < x + L.w && y < r[1] + r[3] && r[1] < y + L.h);
      if (!hit) break;
      y = hit[1] + hit[3] + 2;
    }
    _placed.push([x, y, L.w, L.h]);
    L.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }
}

// ------------------------------------------------------------ panel update --
let curCh = null;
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

// the engine's updateStoryDOM, with the panel's top taken as the read-out's foot (diveClearTop): the read-out is held at
// the panel's top, so a chapter's heading scrolled to the panel's edge would sit half under it
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
    ST.items.forEach(it => { it.sec.classList.toggle('on', it.ch === c); it.sec.style.paddingBottom = ''; });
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
    const p = $('#panel'), pr = p.getBoundingClientRect(), over = fresh.getBoundingClientRect().bottom - (pr.bottom - parseFloat(getComputedStyle(p).paddingBottom));
    if (over > 0) {
      // (a chapter's heading is shown whole below the read-out or scrolled out of sight under it, never cut in half)
      const h = it.sec.querySelector('h1, h2'), hr = h && h.getBoundingClientRect(), edge = diveClearTop(p, pr) + over;
      diveScroll(p, it.sec, p.scrollTop + over + (hr && hr.top < edge && hr.bottom > edge ? hr.bottom - edge + 4 : 0), true);
    }
  }
  if (c === CH[0]) {   // (the first chapter's title arc, where it has one)
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
}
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
const SCENE_SHORT = {};
const ctlsOf = k => GL.sets[k].controls || [];
// a control the panes offer now: a set may say when one applies (when(values)), so none sits there doing nothing; the
// shared state keeps every control (ctlsOf) all the same
const ctlShown = (k, c) => !c.when || c.when(Object.fromEntries(ctlsOf(k).map(x => [x.key, ctlValue(k, x)])));
// z: the Z shown, ze: the target, v: the walk's speed; az, dE: the turn and the tilt added by hand (a page's own)
const X = { tab: 'zoom', scene: 'scale', ctl: {}, t0: 0, turn: 'off', z: Z_BOT, ze: Z_BOT, v: 0, az: 0, dE: 0, zt: 0 };
const XS = {};
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set();
const orbit = { cur: [0, 12, 3.6, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.6 };
const ctlValue = (k, c) => (X.ctl[k] && X.ctl[k][c.key] !== undefined ? X.ctl[k][c.key] : c.options[0][0]);
const ctlOf = (k, key) => ctlsOf(k).find(c => c.key === key);
// a view option's camera: the cam view of the same name, or the one it stands for ({ set: { option: view } })
const CAM_ALIAS = {};
function camFor(k, v) {
  const c = GL.sets[k].cam || {}, al = CAM_ALIAS[k] || {};
  for (const x of [al[v], v]) if (x && c[x]) return x;
  return null;
}
const viewCam = k => { const c = ctlOf(k, 'view'); return c ? camFor(k, ctlValue(k, c)) : null; };
// the view on show in a set
const viewIs = (k, v) => { const c = ctlOf(k, 'view'); return !!c && ctlValue(k, c) === v; };
const api = k => API[k] || (API[k] = (GL.sets[k] && GL.sets[k].api ? GL.sets[k].api() : null) || {});
// work for the next frame, once the sets have drawn what was just picked (their anchors follow their params)
const NEXT = [];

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
function exploreStep(dt, now) {
  const tg = exploreTargets(now), k = 1 - Math.exp(-dt * 3.5);
  // (LOG's params ease on their log scale, as in the story: logMix)
  for (const n in DEF) XS[n] = STEP.has(n) ? tg[n] : LOG.has(n) ? logMix(XS[n], tg[n], k) : Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: a value still shrinking would change the picks' key every frame, pickMemo)
  // a gently swaying scene, unless you are steering it or a set asks for stillness
  if (X.turn === 'on' && !orbit.to && !orbit.held && !GL.still && !HOST.room.placing()) { X.sway = (X.sway || 0) + dt; orbit.cur[0] += dt * 6 * Math.cos(X.sway * 0.25); }
  return XS;
}
// what the panes pick reaches the sets through their params (exploreTargets); here only the labels follow
function pushState() { updateExtraLabels(); }
function openScene(k) { renderAll(); }
function setCtl(k, key, v) {
  const c = ctlOf(k, key);
  if (!c || !c.options.some(o => o[0] === v)) return;
  if (ctlValue(k, c) !== v) ctlSound(k, key, v);
  (X.ctl[k] = X.ctl[k] || {})[key] = v;
  X.t0 = performance.now();
  // a view has its own best camera
  if (key === 'view' && k === X.scene) { const n = camFor(k, v); flyTo(view(k, n || 'default')); }
  renderAll();
}
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
// a view of a set, its scene brought up
function showView(k, v) { if (X.scene !== k) openScene(k); if (!viewIs(k, v)) setCtl(k, 'view', v); }
// fly the explore camera to view v (over dur seconds, orbit.dur unless given); any flight but the PET story's hand-over
// (hand) takes the camera from that hand-over (X.hand)
function flyTo(v, dur, hand) {
  if (X.hand && !hand) X.hand.flew = true;   // (another flight takes the camera: the hand-over leaves it be)
  orbit.d = dur || 0;
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = v.slice();
  orbit.to[0] = v[0] + 360 * Math.round((c[0] - v[0]) / 360);
  orbit.t0 = performance.now(); orbit.fast = false;
}
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.d || orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? Math.exp(Math.log(v) + (Math.log(t[k]) - Math.log(v)) * x) : v + (t[k] - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
// fly to a point of the scene on show, keeping the direction you look from
function flyNear(p, d) { if (p) flyTo([orbit.cur[0], orbit.cur[1], d, p[0], p[1], p[2]]); }

// a control of a scene picked from a tab: its scene brought up
function sceneCtl(k, key, v) {
  if (X.scene !== k) openScene(k);
  setCtl(k, key, v);
}


// ------------------------------------------------------- shared rooms --
// What everyone at a station sees alike in explore mode: the target (3 decimals), an outcome of a move by hand; followers
// glide there at the cap, never jump. The walk, the camera, the turn and tilt by hand are each person's own. v: the shape
// of this state. (WP9: the write's ts and h: 1 while dragging, src/SPEC.md section 8.)
const COLLAB_V = 1;
// shared rooms: the scene's view in a headset at a station (explore mode), which turns and sizes it in the room:
// shared (HOST.collab), so everyone there sees it alike; null while it flies somewhere (a pick, a view arriving)
function collabView() {
  if (APP.mode !== 'explore' || orbit.to) return null;
  const c = orbit.cur, r = (x, k) => Math.round(x * k) / k;
  return [r((((c[0] + 180) % 360) + 360) % 360 - 180, 10), r(c[1], 10), r(c[2], 100), r(c[3], 100), r(c[4], 100), r(c[5], 100)];
}
function collabSetView(v, now) {
  if (APP.mode !== 'explore' || !Array.isArray(v) || v.length !== 6 || !v.every(Number.isFinite)) return;
  const c = orbit.cur, to = v.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
function collabState() { return { v: COLLAB_V, z: Math.round(X.ze * 1000) / 1000 }; }
// every field is checked; unknown ones are ignored; only the target is set; nothing is published
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (typeof v.z !== 'number' || !isFinite(v.z) || v.z < Z_BOT - 1e-9 || v.z > Z_TOP + 1e-9) return;
  if (Math.abs(v.z - X.ze) < 5e-4) return;
  diveTarget(v.z);
  renderAll();
}

// ------------------------------------------------------------------ panes --
// (a lit chip as the shell's primary button: its text in the panel's colour, readable in either theme)
const chip = (attrs, label, on, col) => `<button type="button" ${attrs} aria-pressed="${!!on}"${on ? ' style="background:var(--cyan);color:var(--panel-solid)"' : ''}>${col ? `<span class="sw" style="background:${swCol(col)}"></span>` : ''}${label}</button>`;
const cap = s => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');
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
function setTurn(v) {
  X.turn = v;
  document.querySelectorAll('[data-ctl="turn"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
function showTab(k) {
  X.tab = k;
  document.querySelectorAll('#explore .tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k));
  // (five tabs overflow a phone's panel: the row scrolls so the chosen one shows)
  const tb = $('#explore .tabs'), on = tb && tb.querySelector(`[data-tab="${k}"]`);
  if (on) { const r = on.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.width && (r.left < q.left || r.right > q.right)) tb.scrollLeft += r.left - q.left - 8; }
  document.querySelectorAll('#explore .pane').forEach(p => p.classList.toggle('on', p.id === 'pane-' + k));
  updateExtraLabels();
}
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
// labels the panes add (none: the sets label their own picks)
function updateExtraLabels() {}


// ----------------------------------------------------------- canvas input --
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2();
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene, or null: nothing to pick yet (WP9: the
// ladder's landmarks)
function pickWith(rc) { return null; }
// what is under the mouse, in explore mode
function pickAt(mx, my) {
  _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1);
  _rc.setFromCamera(_m2, GL.camera);
  return pickWith(_rc);
}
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
  baseR: 0.36, R: 0.36, viewH: 1600, hitR: 1, target: new THREE.Vector3(),
  ctrls: [], panels: [], main: null, foot: null, tip: null, tipI: -1, tipT: 0, elInfo: null,
  kbd: { open: false, q: '' },
};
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
  const d = Math.max(v[2], 0.05);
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
  XR.globeOff.set(0, 0, 0); XR.size = 1; XR.rot.identity(); xrLifeHome();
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
  // behind the Stories screen only its cards go on (they hover and draw: the part of xrUpdate that is theirs); away, nothing
  if (cards) { if (XR.landRev !== HOST.listRev) xrLandingCards(); XR.landN = 0; const now = performance.now(); for (const P of XR.panels) panelTick(P, now); for (const P of XR.land) { P.want = true; P.mesh.visible = !P.cap || P.nd > 0; } }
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
// the scene's own turn (free moving only: otherwise it faces you)
function xrSceneRot(q) { if (!(xrFreeOn() && xrQ(q, XR.rot))) XR.rot.identity(); }
// the story panel at p in the rig, upright at yaw, or (free moving) held at the turn q
function xrPanelPose(p, yaw, q) {
  const g = XR.panelGroup;
  if (p && p.isVector3) g.position.copy(p); else if (p) g.position.fromArray(p);
  if (!(xrFreeOn() && xrQ(q, g.quaternion))) g.rotation.set(0, +yaw || 0, 0);
}
// a turn of the hand (in the room) as a turn in the rig's frame, where the scene and the panel hang
function xrRigTurn(q, out) { return out.copy(GL.rig.quaternion).invert().multiply(q).multiply(_fq.copy(GL.rig.quaternion)); }
// the scene's facing, into q: from its placement point (gx, gy, gz) towards you; moving freely, from its home place,
// then turned by XR.rot
function xrFace(q, gx, gy, gz) {
  if (XR.free) _fv.copy(XR.globeBase).negate(); else _fv.set(-gx, -gy, -gz);
  q.setFromUnitVectors(_xz, _fv.normalize());
  if (XR.free) q.premultiply(XR.rot);
  return q;
}
// once a frame: the settings as they are now; free moving turned off gives the scene back its facing and stands the
// panel up again (its yaw kept), and turned on it keeps the scene's facing as it is (no jump)
function xrSettings() {
  XR.lm = xrLabelMode(); XR.cm = xrCardMode();
  const free = xrFreeOn();
  if (free === XR.free) return;
  if (!free) { XR.rot.identity(); XR.panelGroup.rotation.set(0, yawOf(XR.panelGroup.quaternion, 0), 0); }
  else if (XR.globeOff.lengthSq() > 1e-8) {
    _fv.copy(XR.globeBase).add(XR.globeOff).negate().normalize();
    XR.rot.setFromUnitVectors(_xz, _fv).multiply(_fq.setFromUnitVectors(_xz, _fv.copy(XR.globeBase).negate().normalize()).invert());
  } else XR.rot.identity();
  XR.free = free;
}

// ---------------------------------------------------------------- labels --
const LBL_STYLE = { '': ['#f2f6fc', null], mag: ['#ffd2f4', '#ff5ad9'], amb: ['#ffe2b0', '#ffb43b'],
  grn: ['#c9ffe3', '#3ee08f'], cyn: ['#d2f6ff', '#46d9ff'], tl: ['#cbfff3', '#38e6c7'], tip: ['#e7eef8', '#46d9ff'] };   // (tl: teal, the pass story's cell map signals)
// a label's picture, shared by its sprite and its sign. One whose words change (a function's) keeps its canvas, texture,
// sprite and sign, and is drawn again in place (labelRedraw); its canvas has room for longer words, and a label too long
// for it is made again, wider
function labelWords(L) {
  if (L.txt) return L.txt;
  const b = L.el.querySelector('b'), bold = b ? b.textContent : '';
  return [bold, L.el.textContent.slice(bold.length).trim(), ['mag', 'amb', 'grn', 'cyn'].find(k => L.el.classList.contains(k)) || ''];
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
  const sp = fixed ? labelSign(L) : labelSprite(L), o = alpha;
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
  // presses are handled on the next frame, once the ray has its fresh pose
  g.addEventListener('selectstart', () => { c.wantPress = true; });
  g.addEventListener('selectend', () => { if (c.wantPress) { c.wantPress = false; xrPress(c); } xrRelease(c); });
  g.addEventListener('squeezestart', () => xrGrab(c, true));
  g.addEventListener('squeezeend', () => xrGrab(c, false));
  GL.scene.add(g);
  XR.ctrls.push(c);
}
// a hand lets go of what it holds (the grip up, the controller gone, locked meanwhile, the session over)
function xrLetGo(c) { c.grab = null; }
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
// dragging moves the globe surface along with the ray (explore mode only)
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
  orbit.cur[0] -= da * kd;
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
  // the scene is held by its placement point (where the view's target sits), so a still hand moves nothing
  const p0 = h.kind === 'panel' ? XR.panelGroup.getWorldPosition(new THREE.Vector3()) : GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff));
  c.grab = { target: h.kind === 'panel' ? 'panel' : 'globe', q0: new THREE.Quaternion().setFromRotationMatrix(c.g.matrix).invert(),
    o0: c.o.clone(), p0, reach: 1, r0: (h.kind === 'panel' ? XR.panelGroup.quaternion : XR.rot).clone() };
  buzz(c, 0.4, 25);
}
// the grip on the scene: the story may refuse it or take it (true), else the scene is carried
function xrGrabScene() { return false; }
const _gq = new THREE.Quaternion(), _gv = new THREE.Vector3(), _gh = new THREE.Vector3(), _gr = new THREE.Quaternion();
// the grabbed object keeps its offset from the controller, so moving or turning your hand carries it (moving freely,
// it also turns with your hand, about it: what you hold stays in your hand)
function carry(c, dt) {
  const G = c.grab, gp = c.src.gamepad;
  // both hands on the scene resize it (xrResize, once a frame); when one lets go, the other carries on from there
  if (HOST.anchor.locked(G.target === 'panel' ? 'panel' : 'globe')) { xrLetGo(c); return; }   // locked meanwhile (a shared room's story lock: Lock this story)
  if (xrCarryScene(c, G, dt)) return;   // (something of the story's own in the hand)
  const o = G.target === 'globe' ? XR.ctrls.find(k => k !== c && k.grab && k.grab.target === 'globe' && k.src && k.g.visible) : null;
  if (o) { if (c.i > o.i) xrResize(o, c); return; }
  if (G.two) { G.two = null; G.q0.setFromRotationMatrix(c.g.matrix).invert(); G.o0.copy(c.o); G.p0.copy(GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff))); G.reach = 1; G.r0.copy(XR.rot); }
  if (gp && gp.axes.length >= 4 && Math.abs(gp.axes[3]) > 0.2) G.reach = clamp(G.reach * Math.exp(gp.axes[3] * dt * 1.5), 0.15, 6);
  _gq.setFromRotationMatrix(c.g.matrix).multiply(G.q0);
  _gv.copy(G.p0).sub(G.o0).multiplyScalar(G.reach);
  const lenMax = 4;
  if (_gv.length() > lenMax) _gv.setLength(lenMax);
  _gv.applyQuaternion(_gq).add(c.o);
  GL.rig.worldToLocal(_gv);
  if (G.target === 'globe') {
    XR.globeOff.copy(_gv).sub(XR.globeBase);
    if (XR.free) XR.rot.copy(xrRigTurn(_gq, _gr)).multiply(G.r0);
  } else {
    XR.panelGroup.position.copy(_gv);
    if (XR.free) { XR.panelGroup.quaternion.copy(xrRigTurn(_gq, _gr)).multiply(G.r0); return; }   // held as it is: it may tilt
    GL.rig.worldToLocal(_gh.copy(XR.head));
    XR.panelGroup.rotation.set(0, Math.atan2(_gh.x - _gv.x, _gh.z - _gv.z), 0); // keep it upright, facing you
  }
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
  if (!c.src || !g.visible) { c.hover = null; c.dot.visible = false; c.grab = null; return; }   // (a controller gone lets go)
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
  if (c.wantPress) { c.wantPress = false; xrPress(c); }
  xrDrag(c);
  if (c.grab) carry(c, dt);
  if (c.press && c.press.kind === 'panel' && c.press.r.drag && hit && hit.kind === 'panel' && hit.P === c.press.P) c.press.r.drag(hit.x, hit.y);
  // thumbstick: spin and zoom the globe (not while the sticks move you: the shell's, xrWalking; nor the right stick while
  // a spaceship flies: that controller is the ship's, HOST.ships)
  const gp = c.src.gamepad;
  if (gp) {
    const ga = gp.axes, ax = ga.length >= 4 ? ga[2] : 0, ay = ga.length >= 4 ? ga[3] : 0;   // (the axes read once)
    if (APP.mode === 'explore' && !c.press && !c.grab && !xrWalking() && !(HOST.ships && HOST.ships.claims(c.src)) && xrSticks()) {
      if (Math.abs(ay) > 0.2) { orbit.to = null; orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ay * dt * 1.5), xrMinD(), 40); }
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
    // close once a story is picked there or the headset walks into another circle)
    if (xrCards() && !XR.stories) { XR.stories = true; XR.inStory = false; XR.kbd.open = false; APP.playing = false; }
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
}
// once the head's pose is read (pose: null without one), before the panels are drawn: a story's own room or place
function xrPosed() {}
// once the controllers have pointed (xrPoint): what a story's own pointing lights up
function xrPointed() {}
function xrUpdate(S) {
  // the Stories screen replaces the story's panels and hides the story
  const land = !!XR.stories, away = xrAway();   // (away from its station in a shared room: the story hidden, only the shell's things)
  if (XR.land) {
    if (XR.landRev !== HOST.listRev) xrLandingCards();   // a story added while the app runs: its card joins the rows
    for (const P of XR.land) { P.want = land; P.mesh.visible = land && (!P.cap || P.nd > 0); }   // (a card not drawn yet waits: panelTick)
    // cards hidden: no story panel at all, in story and explore mode (the Stories screen, the shell's menu and its
    // clock stay, and its Story tab plays); cards in 3D: the panels stand in the scene, as the labels' signs do (the
    // labels have their own setting). And this story's panels (xrPanels): controls only keeps just the foot bar, hidden
    // neither
    const pm = xrPanels(), pv = !land && !away && XR.cm !== 'hidden';
    XR.main.want = XR.main.mesh.visible = pv && pm === 'shown';   // (want: what xrUpdate shows; a panel it does not show is not drawn, panelTick)
    XR.foot.want = XR.foot.mesh.visible = pv && pm !== 'hidden';
    panelDepth(XR.main, XR.cm === 'fixed'); panelDepth(XR.foot, XR.cm === 'fixed');
  }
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
// how close the headset may zoom: as close as the scene's own closest view, else 0.9 (closer, the scene would surround your head)
const xrMinD = () => Math.min(0.9, ...Object.values(GL.sets[X.scene].cam || {}).map(v => +v[2] || 9));
function xrZoom(f) {
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = c.slice(); orbit.to[2] = clamp(c[2] * f, xrMinD(), 40);
  orbit.t0 = performance.now();
}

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
  if (fromStart) { APP.enterStory(0); APP.playing = false; XR.stories = true; XR.inStory = false; audioSync(); }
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
// a headset session begins (xrEnterScene): a story's own headset state from the page's
function xrOnEnter() {}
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
  xrLifeHome();
  // in a shared room the story and its place stay (at its station the room's clock and state go on applying; away from
  // one a new wearer walks up to a station: no Stories screen in a room)
  if (HOST.collab.mine() || xrRoomOnly()) { lastNow = 0; return; }
  APP.enterStory(0); APP.playing = false; audioSync();
  XR.stories = true; XR.inStory = false; // a new wearer lands in the Stories screen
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
  for (const P of XR.land || []) P.mesh.visible = false;
  // left the headset from the Stories screen, or away from a station in a shared room (its story hidden and paused
  // there): back to the Stories screen on the page
  if (XR.stories || away) { XR.stories = false; HOST.openPicker(); }
  applyTheme();
  resize();
}
// the headset session is over (xrEnded): a story's own headset state put back for the page
function xrOnEnd() {}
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
  xrLandingSetup();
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


// the dive's cap on the scene's size (src/SPEC.md, section 7): its sets keep no keepClear (a sampled cap would fight the
// zoom: a level growing past you would shrink the world), so the world's scale is capped here instead: nothing within
// ZXR.reach units of the focus (the core, radius 1.5 view units, and the scale) comes nearer your eyes than 0.35 m.
const ZXR = { near: 0.35, reach: 1.5, h: new THREE.Vector3() };
function xrCap(R0, gx, gy, gz) {
  ZXR.h.copy(XR.head); GL.rig.worldToLocal(ZXR.h);
  const d = Math.hypot(gx - ZXR.h.x, gy - ZXR.h.y, gz - ZXR.h.z);
  return Math.max(0.02, Math.min(R0, (d - ZXR.near) / ZXR.reach));
}

// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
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
// fade alone sends only the rows that moved (panelFade, panelSend)
function panelTick(P, now, force) {
  if (!force && P.want === false && !((P === XR.main || P === XR.foot) && (!HOST.collab.mirroring || HOST.collab.mirroring()))) return;
  if (!force && now - P.t < 60) return;   // (the throttle before the signature: P.sig() builds a string each call)
  const sg = P.sig(), k = sg.indexOf('\u0001'), base = (k < 0 ? sg : sg.slice(0, k)) + '|' + P.hover + '|' + XR.fontOK, s = k < 0 ? base : base + sg.slice(k);
  if (s === P.last) { P.t = now; return; }   // (v236: the throttle counts from this look too, or an unchanged panel built its signature every frame)
  if (P.cap && !P.nd && !force && XR.landN >= 2) return;
  P.t = now;
  const R = P.last && base === P.base ? (P.fb ? panelFade(P) : P.tick ? [P.tick] : null) : null, clip = R && P.fb;   // (P.tick: the foot's clock, v236)
  P.last = s; P.base = base; P.fb = null;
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
// the story's own part of the main panel's signature (sigMain): the band's name and size at its foot (xrHint: it
// changes about 12 times a story, never each frame)
const sigMainS = () => xrHint();
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, diveBandAtZ(X.ze).key, xrHint()].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
const XR_STEP_LINES = 4, XR_STEP_COL = 'var(--amber)';
const FLOW_BOLD = true;
const XR_STORIES = HOST.list;
// ------------------------------------------------------- headset landing --
// The Stories screen in the headset: a title panel and one card per story,
// in two rows on an arc in front of you while the story itself is hidden.
// Its heights over your eyes (the rig): the header's middle, and the middles of the cards' two rows (0.461 m tall,
// 0.05 m apart, the upper one's top 0.03 m under the header), so it reaches from 0.56 m above your eyes to 0.61 m below
const XR_LAND = { head: 0.475, rows: [0.13, -0.38] };
function xrLandingSetup() {
  XR.land = [];
  XR.landGroup = new THREE.Group();
  GL.rig.add(XR.landGroup);
  // the header: the title, a hint and Back to the story (the sound, Sound check, Anchor, Exit, Recenter and Repeat are
  // in the shell's menu, which a stick's click opens)
  const head = makePanel(1400, 236, 1.02, drawLandHead, () => 'h' + XR.inStory + xrCards() + HOST.anchor.status() + HOST.list.length + xrLandTitle());
  head.mesh.position.set(0, XR_LAND.head, -1.22);
  XR.landGroup.add(head.mesh); XR.land.push(head); XR.panels.push(head);
  xrLandingCards();
}
// One card per story, 0.36 m wide, in two rows on one arc, as the All stories circle's icon has them: the first half of
// the stories (rounded up) in the upper row, in the list's order, the rest under them, a shorter row centred. In a row
// neighbours stand 0.381 m apart and the outer ones at most 62° to the side (eight: 0.306 rad apart at 1.25 m), never
// nearer than 1.25 m (a few stories stand closer together in angle). Built again when the shell's list of stories
// changes while the app runs (HOST.listRev: a story added in a release gets its card, and the shell's other set of cards,
// HOST.menu, v188: Experiments and back). The cards are the shell's set on show (a shell without HOST.menu: HOST.list)
const xrLandList = () => (HOST.menu ? HOST.menu.cards() : HOST.list);
// the Stories screen's title: the set on show, no count of stories (v188)
const xrLandTitle = () => (HOST.menu ? HOST.menu.title() : 'Network stories');
function xrLandingCards() {
  for (const P of XR.land.splice(1)) {
    XR.landGroup.remove(P.mesh); XR.panels.splice(XR.panels.indexOf(P), 1);
    P.tex.dispose(); P.mesh.geometry.dispose(); P.mesh.material.dispose();
  }
  const L = xrLandList(), n = L.length, per = Math.ceil(n / 2), d = Math.max(1.25, per > 1 ? 0.1905 / Math.sin(1.085 / (per - 1)) : 0), step = 2 * Math.asin(0.1905 / d);
  XR.landRev = HOST.listRev;
  L.forEach((s, k) => {
    const row = k < per ? 0 : 1, m = row ? n - per : per, a = (k - row * per - (m - 1) / 2) * step;
    const P = makePanel(640, 820, 0.36, (ctx, P) => drawLandCard(ctx, P, s), () => 'c' + (s.key === XR_HERE ? XR.inStory : '') + s.key);
    P.cap = true;   // (a card: shown once drawn, its first draw at most two a frame; panelTick)
    P.mesh.position.set(Math.sin(a) * d, XR_LAND.rows[row], -Math.cos(a) * d);
    P.mesh.rotation.y = -a;
    XR.landGroup.add(P.mesh); XR.land.push(P); XR.panels.push(P);
  });
  XR.panelMeshes = XR.panels.map(P => P.mesh);
}
// leave the Stories screen: back into this story (resumed, or started if it never ran)
function xrLandingClose() {
  XR.stories = false;
  // at a shared room's station the story goes on as the room has it: a restart here would restart it for everyone (in
  // a room a story runs only at its station, on the station's clock)
  if (!XR.inStory && !HOST.collab.mine() && !xrRoomOnly()) APP.enterStory(0);
  XR.inStory = true;
  if (APP.mode === 'story' && !xrRoomOnly()) APP.playing = true;
}
function drawLandHead(ctx, P) {
  ctx.font = vfont(58, 700); ctx.fillStyle = VC.ink; ctx.fillText(xrLandTitle(), 48, 44);
  // anchored: where the place stands, in place of the hint
  const an = HOST.anchor.status();
  textBlock(ctx, an || 'The same ideas, very different networks. Point at a story and pull the trigger (or pinch).', 48, 128, 860, 27, 38, an ? VC.ink : VC.muted, 400, 2);
  // (the sound, Sound check, Anchor, Exit, Recenter or Place again, and Repeat are the shell's menu's, for every story)
  if (XR.inStory && !xrCards()) vButton(ctx, P, 'back', P.w - 44 - 294, 128, 294, 64, 'Back to the story', xrLandingClose, { px: 26 });
}
function drawLandCard(ctx, P, s) {
  const here = s.key === XR_HERE, id = 'card', hov = P.hover === id;
  // (v202: the colour bar clipped to the outline, its top corners rounded as the card's: square, it poked past them)
  rr(ctx, 8, 8, P.w - 16, P.h - 16, 22);
  ctx.lineWidth = 4; ctx.strokeStyle = hov ? s.col : here && XR.inStory ? 'rgba(70,217,255,0.6)' : 'rgba(140,170,210,0.3)'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = s.col; ctx.fillRect(8, 8, P.w - 16, 10); ctx.restore();
  fitTitle(ctx, s.kick.toUpperCase(), 48, 64, P.w - 96, 28, 34, s.col, 700, 22);
  // a long title shrinks a little, else takes two lines and the description moves down (ending above the length)
  const dy = 112 + fitTitle(ctx, s.title, 46, 112, P.w - 94, 72, 78, VC.ink, 700, 58, true) + 32;
  textBlock(ctx, s.desc, 48, dy, P.w - 96, 31, 45, VC.muted, 400, Math.min(7, Math.floor((P.h - 243 - dy) / 45) + 1));
  ctx.font = vfont(26); ctx.fillStyle = VC.faint; ctx.fillText(fitText(ctx, s.len, P.w - 96), 48, P.h - 196);
  const label = s.menu ? 'Open' : here && XR.inStory ? 'Resume' : 'Start';   // (a card of the shell's other set: HOST.go opens it)
  vButton(ctx, P, 'go', 48, P.h - 140, P.w - 96, 92, label, null, { primary: true, px: 34 });
  P.regions.push({ id, x: 0, y: 0, w: P.w, h: P.h, fn: () => (here && !xrCards() ? xrLandingClose() : HOST.go(s.key)) });
}
function drawStoriesPane(ctx, P, x, y, W) {
  y += textBlock(ctx, 'Choose a story', x, y, W, 46, 54, VC.ink, 700) + 6;
  y += textBlock(ctx, 'The same ideas, very different networks. Pick one; you stay in the headset view.', x, y, W, 25, 35, VC.muted) + 22;
  // fit the cards above the Back button (the list grew to four)
  const L = xrLandList(), h = Math.min(210, Math.floor((P.h - 96 - y) / L.length) - 18);
  for (const { key: k, kick, title, desc, col } of L) {
    const here = k === XR_HERE;
    vButton(ctx, P, 'story:' + k, x, y, W, h, '', () => { if (here && !xrCards()) XR.stories = false; else HOST.go(k); }, { on: here, r: 14 });
    let yw = 0;   // the kicker stops short of 'You are here' beside it
    if (here) { ctx.font = vfont(22); ctx.fillStyle = VC.cyan; ctx.textAlign = 'right'; ctx.fillText('You are here', x + W - 26, y + 26); ctx.textAlign = 'left'; yw = ctx.measureText('You are here').width + 20; }
    fitTitle(ctx, kick.toUpperCase(), x + 26, y + 22, W - 52 - yw, 21, 26, col, 700, 17);
    fitTitle(ctx, title, x + 26, y + 54, W - 52, 38, 44, VC.ink, 700, 30);
    textBlock(ctx, desc, x + 26, y + 100, W - 52, 24, 33, VC.muted, 400, 2);
    y += h + 18;
  }
  if (!xrCards()) vButton(ctx, P, 'story:close', x, y + 4, 220, 60, 'Back', () => { XR.stories = false; }, { px: 25 });
}
// under the story, the band that leads and its size (src/SPEC.md, section 6, "Canvas twin"): nothing that changes each
// frame or second is on any card (in a shared room the room's own hint takes its place there: drawMain)
const ZHINT = {}, xrHint = () => { const b = diveBandAtZ(DIVE.z); return ZHINT[b.key] || (ZHINT[b.key] = `${b.name}: ${diveSize(Math.pow(10, (b.z0 + b.z1) / 2))} across`); };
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
  // its circle)
  if (!(HOST.room && HOST.room.placing()) && !xrRoomOnly()) hb('stories', 'Stories', () => { XR.stories = true; XR.kbd.open = false; APP.playing = false; }, 130);
  else if (xrAllHere() && !XR.stories) hb('stories', 'Stories', () => HOST.room.allBack(), 130);   // (an All stories circle: back to its cards, for everyone there)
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
// colour; '' is ink). A paragraph's data-xr, where it has one, is its text in a headset (the robots' room).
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
    ctx.strokeStyle = VC.amber; ctx.lineWidth = 3.3; ctx.lineCap = 'round';
    if (prog > 0.002) {
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]);
      for (let n = 1; n <= 48; n++) { const s = prog * n / 48; ctx.lineTo(bz(s, 0), bz(s, 1)); }
      ctx.stroke();
    }
    ctx.fillStyle = VC.amber;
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
      const col = ['amber', 'magenta', 'green', 'red', 'cyan'].find(c => cl.contains(c));
      h = textBlock(ctx, el.dataset.xr || el.textContent, x, y, W, s.px, s.lh, col ? VC[col] : VC[s.c], s.w) + s.mb;
    }
  } else if (cl.contains('big')) {
    const col = ['magenta', 'cyan', 'green', 'amber', 'red'].find(c => cl.contains(c));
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
// explore mode's pane for each tab (drawExplorePane): the headset's twin of each render* in e4_explore.js
function drawTabPane(ctx, P, x, y, W, bottom) {
  ({ scenes: drawScenesPane }[X.tab] || drawScenesPane)(ctx, P, x, y, W, bottom);
}
// buttons that wrap like the HTML chips: items -> { id, label, on, col, ink, icon, fn } (no fn: a plain chip; an icon is
// drawn by the story's flowIcon(ctx, it, x, y, h): the PET story's organs, the microanatomy story's organ models). Where
// a story's FLOW_BOLD is false (the muscle story's), a chip is measured in the font the one before it was drawn in.
function flow(ctx, P, items, x, y, W, maxY, o = {}) {
  const px = o.px || 22, h = o.h || 44, gap = 8;
  let cx = x, cy = y;
  ctx.font = vfont(px);
  for (const it of items) {
    if (FLOW_BOLD) ctx.font = vfont(px, it.on ? 700 : 400);   // (a lit chip's bold label is wider)
    const sw = it.icon ? h - 10 : it.col ? 22 : 0, w = Math.min(W, ctx.measureText(it.label).width + 26 + sw);
    if (cx + w > x + W) { cx = x; cy += h + gap; }
    if (cy + h > maxY) break;
    vButton(ctx, P, it.id, cx, cy, w, h, '', it.fn, { r: 6, on: it.on });
    if (it.icon) flowIcon(ctx, it, cx, cy, h);
    else if (it.col) swatch(ctx, cx + 12, cy + h / 2 - 7, 14, it.col);
    ctx.font = vfont(px, it.on ? 700 : 400); ctx.fillStyle = it.ink || VC.ink; ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, it.label, w - 26 - sw), cx + 13 + sw, cy + h / 2 + 1); ctx.textBaseline = 'top';
    cx += w + gap;
  }
  return cy + h - y;
}
const head = (ctx, x, y, t) => { ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(t, x, y); return 34; };
// a slider: a track from lo to hi, its knob at v; dragging it calls set(value)
function vSlider(ctx, P, id, x, y, w, v, lo, hi, col, set) {
  const f = clamp((v - lo) / (hi - lo), 0, 1);
  rr(ctx, x, y + 21, w, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, x, y + 21, w * f, 6, 3); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(x + w * f, y + 24, P.hover === id ? 16 : 13, 0, 7); ctx.fillStyle = col; ctx.fill();
  P.regions.push({ id, x: x - 16, y, w: w + 32, h: 48, drag: px => set(lo + clamp((px - x) / w, 0, 1) * (hi - lo)) });
}
// rows of a name (muted) and its value (ink), as the HTML's dl.stats
function stats(ctx, x, y, W, rows) {
  let yy = y;
  for (const [k, v, more] of rows) {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(k, x, yy + 3);
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(v, x + 220, yy);
    if (more) { const w = ctx.measureText(v).width; ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, more, W - 240 - w), x + 236 + w, yy + 4); }
    yy += 38;
  }
  return yy - y;
}
// out and in, a button a band (renderZoom's twin; the slider is the page's: in a headset, the ladder's bead, WP9)
function drawScenesPane(ctx, P, x, y, W, bottom) {
  const bw = (W - 12) / 2, b = diveBandAtZ(X.ze);
  vButton(ctx, P, 'z:out', x, y, bw, 52, '↑ Out to the Earth', () => { diveTarget(Z_TOP); renderAll(); }, { px: 22 });
  vButton(ctx, P, 'z:in', x + bw + 12, y, bw, 52, '↓ In to the helix', () => { diveTarget(Z_BOT); renderAll(); }, { px: 22 });
  y += 68;
  y += flow(ctx, P, DIVE_BANDS.map(c => ({ id: 'band:' + c.key, label: c.name, on: c === b, fn: () => { diveTarget((c.z0 + c.z1) / 2); renderAll(); } })), x, y, W, bottom, { px: 21, h: 50 }) + 16;
  if (y + 40 < bottom) textBlock(ctx, xrHint(), x, Math.max(y, bottom - 40), W, 22, 30, VC.faint, 400, 1);
}

// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t) : 'x' + X.turn;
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
// explore mode's footer: turn, zoom and the whole scene
function drawFootX(ctx, P) {
  ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText('Turn', 28, 58);
  vButton(ctx, P, 'turn:on', 100, 40, 90, 56, 'On', () => setTurn('on'), { on: X.turn === 'on', px: 22 });
  vButton(ctx, P, 'turn:off', 198, 40, 90, 56, 'Off', () => setTurn('off'), { on: X.turn === 'off', px: 22 });
  ctx.fillText('Zoom', 330, 58);
  vButton(ctx, P, 'z-', 404, 40, 56, 56, '−', () => xrZoom(1.3), { px: 28 });
  vButton(ctx, P, 'z+', 466, 40, 56, 56, '+', () => xrZoom(1 / 1.3), { px: 28 });
  vButton(ctx, P, 'home', 560, 40, 230, 56, 'Whole scene', () => flyTo(view(X.scene, 'default')), { px: 22 });
}
// ------------------------------------------------------------- narration --
// Optional voice-over: put an MP3 where the story's narrationFile() says (audio/narration-<key>.mp3).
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
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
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
// a sound's place (sound effects): a set's anchor (a name, a function, or [x, y, z] in its frame) in the scene's
// coordinates; no set: GL.world's origin. Sets may hang under a life-size holder: each group's own world matrix
function sfxPos(set, at, out) {
  const s = set && GL.sets[set];
  if (!s) out.set(0, 0, 0).applyMatrix4(GL.world.matrixWorld);
  else { const p = anchorOf(set, at); out.set(p[0], p[1], p[2]).applyMatrix4(s.group.matrixWorld); }
  return isFinite(out.x + out.y + out.z);
}

// the engine's slideDOM, with the chapter's top kept below the read-out held at the panel's top (diveClearTop), not
// under it: Next while the story waits (index.html's row at the foot of the panel, brought into sight as far as the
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
  const over = Math.min(row.getBoundingClientRect().bottom - (r.bottom - parseFloat(cs.paddingBottom)), sec ? sec.getBoundingClientRect().top - diveClearTop(p, r) - 6 : 0);
  if (over > 0) p.scrollTo({ top: p.scrollTop + over, behavior: 'smooth' });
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
    // carry on from where the story is: the target and the shown Z both the story's Z now (src/SPEC.md, section 8)
    const z = diveZ(storyT(this.t));
    X.z = z; X.v = 0; X.zt = 0; X.az = 0; X.dE = 0; diveTarget(z);
    X.t0 = performance.now();
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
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
// The load (as the engine's init, src/SPEC.md section 7): the scene; every set made and the frames composed (diveMake);
// each level's geometry a step of its own (each under 100 ms; a level that builds in parts runs its step again), its
// shaders compiled (warm); then the story, explore mode and the panels. Seeking never builds.
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true], ['Setting up the scene', diveMake, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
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
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&z=<Z> (the target: log10 of the view's width in metres), &now (no walk: there at once)
    if (hp.has('z')) diveTarget(parseFloat(hp.get('z')));
    if (hp.has('now')) { X.z = X.ze; X.v = 0; }
    renderAll();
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
  // shared rooms (shared.js): the clock is APP's, the shared state explore's target, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('APP.t')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (ZPANEL.el) ZPANEL.el.remove();   // (the read-out added to the shell's panel)
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
