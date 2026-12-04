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

// Every number the dive speaks or shows (src/SPEC.md, section 9): FACTS[key] = { n, text, say, src, illustrative,
// unchecked }. n is the number itself (sizes in metres across, counts as counts); text is how the panel and the read-outs
// show it (a short phrase the panel puts inside its sentences); say is how the voice says it, where that differs (the
// main conversation's script, 2 December 2026); src is where it comes from; illustrative is true for a rough guide, a
// convention or a drawing size, not a measurement; unchecked is true where the facts builder (WP2, 2 December 2026) gave
// it from a textbook or memory without fetching the source. No set types a number of its own: it reads ZF(key) or
// FACTS[key].text. Computed entries (dna_length, n_bp_diploid, n_nucleosomes, thread_ball, vie_bts, decades) follow
// from the tables below at load.
// Started from a copy of zoom's facts.js (packages/zoom/src/sets/facts.js, 2 December 2026); its ATP synthase entries
// and the ATP5F1A table are left out (the dive does not show them).
// Fetched live on 2 December 2026 (Ensembl REST, release 116, GRCh38): ALB_EXONS (lookup ENST00000295897 with its exons
// and translation; sequence 4:73404247..73404406:1, letter for letter as below) and CHROM_BP (info/assembly).
// ALB, the albumin gene: plus strand of chromosome 4 (q13.3); exons [start, end] in 1-based genomic coordinates; tss
// the transcript's start; atg the coding start; cds [atg, the stop's last letter]; aa the preproalbumin's length.
// seq: 4:73404247..73404406, letter 40 the transcript's start (the dive's focus), "TATATTA" at 10 to 16, the ATG at 81
// to 83. Reference genome only: no variant or patient sequence.
const ALB_EXONS = {
  gene: 'ALB', gene_id: 'ENSG00000163631', assembly: 'GRCh38', release: 116, chrom: '4', band: 'q13.3', strand: 1,
  start: 73404287, end: 73421482, transcript: 'ENST00000295897.9', tss: 73404287, atg: 73404328, cds: [73404328, 73420298], aa: 609,
  exons: [[73404287, 73404406], [73405116, 73405173], [73406629, 73406761], [73408594, 73408805], [73409355, 73409487],
    [73410312, 73410409], [73411996, 73412125], [73413420, 73413634], [73415035, 73415167], [73416256, 73416353],
    [73417531, 73417669], [73418088, 73418311], [73419507, 73419639], [73420254, 73420321], [73421092, 73421482]],
  seq: { from: -40, focus: 40, tata: [10, 16], atg: [81, 83], s: 'GTTAAAGAAGTATATTAGTGCTAATTTCCCTCCGTTTGTCCTAGCTTTTCTCTTCTGTCAACCCCACACGCCTTTGGCACAATGAAGTGGGTAACCTTTATTTCCCTTCTTTTTCTCTTTAGCTCGGCTTATTCCAGGGGTGTGTTTCGTCGAGATGCAC' },
  src: 'Ensembl REST release 116 (GRCh38): lookup ENST00000295897 (expand) and sequence 4:73404247..73404406:1, fetched 2 December 2026',
};
// GRCh38 chromosome lengths in letters (Ensembl 116, info/assembly, fetched 2 December 2026), 1 to 22, X, Y
const CHROM_BP = [248956422, 242193529, 198295559, 190214555, 181538259, 170805979, 159345973, 145138636, 138394717, 133797422,
  135086622, 133275309, 114364328, 107043718, 101991189, 90338345, 83257441, 80373285, 58617616, 64444167, 46709983, 50818468,
  156040895, 57227415];
// two city points for the distance between them (Natural Earth's populated places, public domain: the same values
// src/data/gen_geo.mjs writes into GEO.places; it warns when they differ), [lat, lon] in degrees
const DIVE_PLACES = { Vienna: [48.202, 16.3647], Bratislava: [48.15, 17.117] };
const FACTS = (() => {
  const U = true;   // (unchecked: from a textbook or memory, the source not fetched)
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  // computed from the tables above
  const auto = CHROM_BP.slice(0, 22).reduce((s, n) => s + n, 0), X = CHROM_BP[22], Y = CHROM_BP[23];
  const bp2 = 2 * auto + X + Y;   // a man's diploid nucleus as the reference genome counts it (a woman's: 2 X, about 1.6 % more)
  const RISE = 3.4e-10, NUC_REPEAT = 200, EARTH = 1.2742e7, HELIX = 2.0e-9, NUCLEUS = 8.0e-6, BALL = 0.067;
  const dnaLen = bp2 * RISE, nNuc = bp2 / NUC_REPEAT, thread = dnaLen * BALL / NUCLEUS;
  const hav = (a, b) => { const d = Math.PI / 180, s1 = Math.sin((b[0] - a[0]) * d / 2), s2 = Math.sin((b[1] - a[1]) * d / 2); return EARTH * Math.asin(Math.sqrt(s1 * s1 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * s2 * s2)); };
  const vieBts = hav(DIVE_PLACES.Vienna, DIVE_PLACES.Bratislava);
  const exonic = ALB_EXONS.exons.reduce((s, e) => s + e[1] - e[0] + 1, 0);
  return {
    // ---- sizes (metres across: a level's L is log10 of its size key, DIVE_LKEY in src/sets/dive.js)
    size_earth: { n: EARTH, text: '12,742 km', say: 'twelve thousand seven hundred kilometres', src: 'mean diameter of the Earth (IUGG mean radius 6,371.0 km; NASA Earth fact sheet)', unchecked: U },
    size_city: { n: 3.0e4, text: 'about 30 km', say: 'thirty kilometres', src: 'Vienna, 415 km² (Statistik Austria): about 30 km at its widest, east to west', unchecked: U },
    size_person: { n: 1.7, text: '1.7 m', src: 'an adult\'s height, rounded', unchecked: U },
    size_liver: { n: 0.2, text: 'about 20 cm', src: 'an adult liver, about 15 to 20 cm across (anatomy texts)', unchecked: U },
    size_lobule: { n: 1.0e-3, text: 'about 1 mm', say: 'about a millimetre', src: 'a classic liver lobule, about 1 to 1.5 mm across (Britannica; Sci Rep 2021, doi 10.1038/s41598-021-88699-2: median 1.3 mm, mean area 0.89 mm²)' },
    size_hepatocyte: { n: 2.5e-5, text: '25 µm', say: 'twenty-five thousandths of a millimetre', src: 'a hepatocyte, 20 to 30 µm across (histology texts)', unchecked: U },
    size_mito: { n: 1.0e-6, text: '1 µm', src: 'a mitochondrion, about 0.5 by 1 to 2 µm (cell biology texts)', unchecked: U },
    size_nucleus: { n: NUCLEUS, text: 'about 8 µm', say: 'less than a hundredth of a millimetre', src: 'a hepatocyte nucleus, about 7 to 10 µm (histology texts)', unchecked: U },
    size_helix: { n: HELIX, text: '2 nm', say: 'two millionths of a millimetre', src: 'B-DNA, about 2 nm wide (Watson and Crick 1953; Drew and Dickerson 1981, PDB 1BNA)' },
    // ---- the dive's frame sizes (src/SPEC.md, sections 3 and 5): each level's unit ball; drawing sizes, never shown
    size_region: { n: 1.26e6, text: 'about 1,300 km', src: 'the region about Vienna drawn as one level (the Alps\' arc is about 1,200 km)', illustrative: true },
    size_park: { n: 1.0e3, text: 'about 1 km', src: 'the stretch of park about the meadow drawn as one level', illustrative: true },
    size_picnic: { n: 10, text: 'about 10 m', src: 'the blanket and the people about it drawn as one level', illustrative: true },
    size_chromatin_view: { n: 2.5e-7, text: 'about 250 nm', src: 'the stretch of chromatin drawn as one level (a sketch)', illustrative: true },
    size_helix_view: { n: 1.26e-8, text: 'about 13 nm', src: 'the stretch of DNA drawn as one level: a nucleosome and the bare promoter', illustrative: true },
    decades: { n: Math.log10(EARTH / HELIX), text: `about ${Math.round(Math.log10(EARTH / HELIX))} powers of ten`, say: 'sixteen powers of ten', src: 'computed: log10 of the Earth\'s width over the double helix\'s (size_earth / size_helix)' },
    // ---- 1 the Earth
    n_people: { n: 8.3e9, text: 'over 8 billion people', say: 'more than eight billion', src: 'UN World Population Prospects 2024: about 8.2 to 8.3 billion at the end of 2026', unchecked: U },
    // ---- 2 a river in Europe
    danube_len: { n: 2.85e6, text: 'about 2,850 km', src: 'the Danube, 2,857 km (ICPDR, the International Commission for the Protection of the Danube River)', unchecked: U },
    danube_countries: { n: 10, text: '10 countries', say: 'ten countries', src: 'Germany, Austria, Slovakia, Hungary, Croatia, Serbia, Romania, Bulgaria, Moldova, Ukraine (ICPDR: more than any other river)', unchecked: U },
    alps_arc: { n: 1.2e6, text: 'about 1,200 km', src: 'the Alps\' arc from Nice to Vienna, about 1,200 km (Britannica)', unchecked: U },
    vie_bts: { n: vieBts, text: `about ${Math.round(vieBts / 5e3) * 5} km`, src: 'computed: the great circle between Vienna\'s and Bratislava\'s centres (Natural Earth\'s populated places)' },
    // ---- 3 the city
    n_vienna: { n: 2.0e6, text: 'about 2 million people', say: 'two million', src: 'Statistik Austria: about 2.0 million (2,028,399 on 1 January 2025)', unchecked: U },
    size_city_area: { n: 4.15e8, text: 'about 415 km²', src: 'Vienna\'s area, 414.9 km² (Statistik Austria)', unchecked: U },
    ring_len: { n: 5.3e3, text: 'about 5 km', src: 'the Ringstrasse round the old town, about 5.3 km (wien.gv.at)', unchecked: U },
    // ---- 4 a park, one person
    wheel_h: { n: 65, text: 'about 65 m', say: 'sixty-five metres', src: 'the Giant Ferris Wheel in the Prater (1897), 64.75 m (wien.gv.at; Wiener Riesenrad)', unchecked: U },
    park_area: { n: 6.0e6, text: 'about 6 km²', src: 'the Prater, about 6 km² (to be checked: wien.gv.at gives the green Prater as about 6 km²)', unchecked: U },
    n_cells_body: { n: 3.0e13, text: 'about 30 trillion cells', say: 'about thirty trillion', src: 'Sender, Fuchs and Milo, PLoS Biol 2016, 14:e1002533 (PMID 27541692): 3.0 × 10¹³ for a 70 kg man; Hatton and colleagues, PNAS 2023: about 36 trillion (man), 28 (woman)' },
    share_rbc: { n: 0.84, text: 'about 84 %', src: 'red blood cells among the body\'s cells by number (Sender et al. 2016: about 2.5 × 10¹³)', unchecked: U },
    n_organs: { n: 80, text: 'about 80', src: 'a common count of named organs (78 in some lists): a convention that depends on who counts; never spoken', illustrative: true, unchecked: U },
    // ---- 5 through the skin
    skin_area: { n: 1.8, text: 'about 1.8 m²', say: 'nearly two square metres', src: 'an adult\'s skin, 1.5 to 2 m² (physiology texts)', unchecked: U },
    skin_mass: { n: 4, text: 'about 4 kg', src: 'an adult\'s skin without the fat under it, 3.5 to 5 kg (textbooks vary)', illustrative: true, unchecked: U },
    epidermis: { n: 1.0e-4, text: 'about 0.1 mm', src: 'the epidermis, 0.05 to 1.5 mm, about 0.1 mm over the belly (histology texts)', unchecked: U },
    dermis: { n: 2.0e-3, text: 'about 2 mm', src: 'the dermis, 1 to 4 mm (histology texts)', unchecked: U },
    wall_depth: { n: 0.06, text: 'about 6 cm', src: 'skin to liver under the right ribs in a lean adult (drawn; it varies widely)', illustrative: true, unchecked: U },
    // ---- 6 the liver
    liver_mass: { n: 1.5, text: 'about 1.5 kg', say: 'a kilo and a half', src: 'adult liver mass (anatomy texts)', unchecked: U },
    liver_lpm: { n: 1.5, text: 'about 1.5 litres a minute', say: 'a litre and a half', src: 'hepatic blood flow, about 1.5 l a minute (Guyton and Hall, Textbook of Medical Physiology)', unchecked: U },
    liver_flow: { n: 0.25, text: 'about a quarter of the blood the heart pumps', say: 'a quarter of the blood your heart pumps', src: 'hepatic blood flow, 25 to 30 % of cardiac output (physiology texts)', unchecked: U },
    // ---- 7 lobules (no count is said: Guyton and Hall give 50,000 to 100,000, counts by volume near a million)
    n_lobules: { n: 1.0e5, text: 'tens of thousands or more (no agreed count)', src: 'lobules in a human liver: 50,000 to 100,000 (Guyton and Hall), near a million by volume; in people the lobule\'s edges are a convention: never spoken', illustrative: true, unchecked: U },
    // ---- 8 among the cells
    n_hepatocytes: { n: 2.4e11, text: 'about 240 billion', say: 'around a quarter of a trillion', src: 'hepatocytes in an adult liver (Sender, Fuchs and Milo 2016, the table of cell counts)', unchecked: U },
    hair: { n: 7.0e-5, text: 'about 0.07 mm', src: 'a human hair, 0.02 to 0.18 mm, about 0.07 mm typical', unchecked: U },
    eye_limit: { n: 1.0e-4, text: 'about 0.1 mm', say: 'a tenth of a millimetre', src: 'the smallest thing the naked eye can make out at reading distance (about one minute of arc at 25 cm: 0.07 to 0.1 mm)', unchecked: U },
    rbc: { n: 8.0e-6, text: 'about 8 µm (2 µm thick)', src: 'a red blood cell, a disc 7 to 8 µm across and about 2 µm thick (haematology texts)', unchecked: U },
    sinusoid: { n: 1.0e-5, text: 'about 10 µm', src: 'a liver sinusoid, 7 to 15 µm wide (histology texts)', unchecked: U },
    // ---- 9 inside one cell
    n_mito: { n: 1700, text: 'about 1,000 to 2,000', say: 'well over a thousand', src: 'mitochondria in a hepatocyte: about 1,700 (Alberts, Molecular Biology of the Cell, the liver cell\'s table)', unchecked: U },
    mito_share: { n: 0.22, text: 'about a fifth of the cell', src: 'mitochondria\'s share of a liver cell\'s volume, 22 % (Alberts, the liver cell\'s table)', unchecked: U },
    nucleus_share: { n: 0.06, text: 'about 6 % of the cell', src: 'the nucleus\'s share of a liver cell\'s volume, 6 % (Alberts, the liver cell\'s table)', unchecked: U },
    n_protein_molecules: { n: 1.0e10, text: 'about ten billion', say: 'billions', src: 'protein molecules in a liver cell: about 2 to 4 million per cubic micrometre (Milo 2013, BioEssays 35:1050) times a liver cell\'s volume (illustrative)', illustrative: true, unchecked: U },
    // ---- 10 the nucleus
    n_pores: { n: 3000, text: 'a few thousand', say: 'a few thousand', src: 'nuclear pores in a human nucleus, about 2,000 to 5,000 (BioNumbers: 3,934 in one cervical cell line)', unchecked: U },
    pore_w: { n: 1.2e-7, text: 'about 120 nm', src: 'a nuclear pore complex, about 120 nm across (Alberts; Mosalaganti et al. 2022, Science 376:eabm9506)', unchecked: U },
    pore_kinds: { n: 30, text: 'about 30 kinds of protein', src: 'nucleoporins, about 30 kinds (Alberts; Mosalaganti et al. 2022)', unchecked: U },
    envelope_gap: { n: 4.0e-8, text: 'about 40 nm', src: 'the space between the envelope\'s two membranes, 20 to 40 nm (cell biology texts)', unchecked: U },
    light_limit: { n: 2.0e-7, text: 'about 200 nm', src: 'the limit of a light microscope, d = λ / 2NA (Abbe 1873): about 200 nm for visible light', unchecked: U },
    n_chromosomes: { n: 46, text: '46', say: 'forty-six', src: 'the human karyotype' },
    chr4_edge: { n: 1, text: 'usually near the edge (a tendency)', src: 'gene-poor chromosomes tend to the nuclear edge (Croft et al. 1999, J Cell Biol 145:1119; Cremer and Cremer 2001, Nat Rev Genet 2:292); gene-poor chromosomes in general toward the periphery in lymphoblasts and fibroblasts (Boyle et al. 2001, Hum Mol Genet 10:211); chromosome 4, gene-poor, by inference', illustrative: true, unchecked: U },
    chr4_bp: { n: CHROM_BP[3], text: `${fmt(CHROM_BP[3] / 1e6)} million letters`, src: `chromosome 4: ${fmt(CHROM_BP[3])} letters (GRCh38, Ensembl 116)` },
    n_bp_diploid: { n: bp2, text: `about ${(bp2 / 1e9).toFixed(1)} billion letters`, say: 'six billion', src: 'computed: the reference genome\'s chromosomes 1 to 22 twice, X and Y once (GRCh38, Ensembl 116)' },
    dna_length: { n: dnaLen, text: `about ${Math.round(dnaLen)} m`, say: 'two metres', src: 'computed: n_bp_diploid letters at 0.34 nm each (dna_rise)' },
    tennis_ball: { n: BALL, text: 'about 6.7 cm', src: 'a tennis ball, 6.54 to 6.86 cm (ITF Rules of Tennis, appendix I)', unchecked: U },
    thread_ball: { n: thread, text: `about ${Math.round(thread / 1e3)} km of thread in a tennis ball`, say: 'well over ten kilometres of fine thread', src: 'computed: dna_length scaled by a tennis ball over the nucleus (tennis_ball / size_nucleus); Alberts\' image, with its own sizes, says about 40 km', illustrative: true },
    // ---- 11 chromatin
    loops_n: { n: 1.0e4, text: 'about 10,000 loops', say: 'about ten thousand', src: 'loops anchored by CTCF in a human cell, about 10,000 (Rao et al. 2014, Cell 159:1665)', unchecked: U },
    loop_bp: { n: 1.85e5, text: 'about 185,000 letters', src: 'a loop\'s median length, 185 kb (Rao et al. 2014)', unchecked: U },
    tad_bp: { n: 1.0e6, text: '100,000 to a million letters', src: 'a topologically associating domain, 100 kb to 1 Mb (Dixon et al. 2012, Nature 485:376)', unchecked: U },
    n_nucleosomes: { n: nNuc, text: `about ${Math.round(nNuc / 1e6)} million`, say: 'about thirty million', src: 'computed: n_bp_diploid letters at one nucleosome per about 200 (a repeat of 147 wrapped and about 50 of linker)', illustrative: true },
    nuc_bp: { n: 147, text: '147 letters', src: 'DNA wrapped round one nucleosome (Luger et al. 1997, Nature 389:251, PDB 1AOI)' },
    nuc_turns: { n: 1.65, text: '1.65 turns', say: 'not quite twice', src: 'DNA round one nucleosome: about 1.65 left-handed turns (Luger et al. 1997)' },
    nuc_w: { n: 1.1e-8, text: 'about 11 nm', src: 'a nucleosome, about 11 nm across (Luger et al. 1997)' },
    nuc_h: { n: 5.7e-9, text: 'about 6 nm', src: 'a nucleosome, about 5.7 nm high (Luger et al. 1997)' },
    // ---- 12 the double helix
    dna_rise: { n: RISE, text: '0.34 nm a letter', src: 'B-DNA\'s rise per base pair (Watson and Crick 1953; fibre and crystal structures)', unchecked: U },
    dna_bp_turn: { n: 10.5, text: '10.5 letters a turn', src: 'B-DNA in solution, about 10.5 base pairs a turn (Wang 1979, PNAS 76:200)' },
    groove_major: { n: 2.2e-9, text: 'about 2.2 nm', src: 'B-DNA\'s major groove, about 2.2 nm wide (structure texts)', unchecked: U },
    groove_minor: { n: 1.2e-9, text: 'about 1.2 nm', src: 'B-DNA\'s minor groove, about 1.2 nm wide (structure texts)', unchecked: U },
    alb_plasma: { n: 0.5, text: 'about half the protein in blood plasma', src: 'albumin, about 35 to 50 g/l, about half of plasma protein (Levitt and Levitt 2016, Int J Gen Med 9:229)', unchecked: U },
    alb_daily: { n: 12.5, text: '10 to 15 g a day', src: 'albumin made by the liver each day (Levitt and Levitt 2016)', unchecked: U },
    alb_exons: { n: ALB_EXONS.exons.length, text: `${ALB_EXONS.exons.length} exons`, src: `ALB's canonical transcript ${ALB_EXONS.transcript} (Ensembl ${ALB_EXONS.release}, ${ALB_EXONS.assembly})` },
    alb_mrna: { n: exonic, text: `${fmt(exonic)} letters`, src: `the exons of ${ALB_EXONS.transcript} joined (Ensembl ${ALB_EXONS.release})` },
    alb_aa: { n: ALB_EXONS.aa, text: `${ALB_EXONS.aa} amino acids`, src: `preproalbumin, ${ALB_EXONS.transcript}'s protein (Ensembl ${ALB_EXONS.release}); the mature albumin is 585` },
    alb_gene_len: { n: ALB_EXONS.end - ALB_EXONS.start + 1, text: `${fmt(ALB_EXONS.end - ALB_EXONS.start + 1)} letters`, src: `ALB from its start to its end (${ALB_EXONS.transcript}, Ensembl ${ALB_EXONS.release})` },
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
// The bands (section 2): Z from z0 to z1 over story seconds t0 to t1. The times are the narration's (WP9): each band as
// long as its spoken lines need at narrate.mjs's even pace (engine/e3_story.js, DIVE_SAY and DIVE_CUES), plus a little
// quiet (2.5 s more for the Earth, so the first ramp stays gentle; 2 s for the park; 0.5 s for the helix); the chromatin
// and helix bands meet at -7.6, not -7.7 (an anchor moved by 0.1, never the words), so the helix band's rate stays above
// 0.033 a second (0.03 on the recording's clock). diveCheck must still pass. key: the chapter's key; name: the chapter's name (the timeline,
// the scale's read-out); set: the level in detail.
const DIVE_BANDS = [
  { key: 'earth', name: 'The Earth', z0: 7.3, z1: 6.0, t0: 0, t1: 20, set: 'globe' },
  { key: 'river', name: 'A river in Europe', z0: 6.0, z1: 4.6, t0: 20, t1: 33.5, set: 'region' },
  { key: 'city', name: 'The city', z0: 4.6, z1: 3.0, t0: 33.5, t1: 51, set: 'city' },
  { key: 'park', name: 'A park, one person', z0: 3.0, z1: 0.3, t0: 51, t1: 73.5, set: 'park' },
  { key: 'skin', name: 'Through the skin', z0: 0.3, z1: -1.0, t0: 73.5, t1: 93, set: 'body' },
  { key: 'liver', name: 'The liver', z0: -1.0, z1: -2.0, t0: 93, t1: 109.5, set: 'liver' },
  { key: 'lobules', name: 'Lobules', z0: -2.0, z1: -3.4, t0: 109.5, t1: 128.5, set: 'lobule' },
  { key: 'cells', name: 'Among the cells', z0: -3.4, z1: -4.5, t0: 128.5, t1: 145.5, set: 'lobule' },
  { key: 'cell', name: 'Inside one cell', z0: -4.5, z1: -5.3, t0: 145.5, t1: 163.5, set: 'cell' },
  { key: 'nucleus', name: 'The nucleus', z0: -5.3, z1: -6.6, t0: 163.5, t1: 188, set: 'nucleus' },
  { key: 'chromatin', name: 'Chromatin', z0: -6.6, z1: -7.6, t0: 188, t1: 208, set: 'chromatin' },
  { key: 'helix', name: 'The double helix', z0: -7.6, z1: -8.4, t0: 208, t1: 232.5, set: 'helix' },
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
// One palette for the thread and the stage (src/README.md, "Shared look chunks"; ours, as DCOL): read by the sets that opt
// in, nothing reads it by itself. dna: DNA from the grain to the helix (one cream thread); dnaWarm: chromosome 4's
// territory light (nucleus.js's DNUC.lit amber: the paler #ffcf8a read khaki under DIVE_BALL's cool rim); core: a nucleosome's protein; rim and rimWarm: DIVE_LIT's rim colours (cool on warm things, warm on
// the cool violet stage); mito/mitoIn: the mitochondria and their cristae (amber, as now), mitoSea/mitoSeaIn the owner's
// alternative (sea green, the pink cytoplasm's complement: show both before choosing); the stage: nucleoplasm and
// cytoplasm as they are drawn now, and tissue {}, the re-keyed inside of the body (the art review's top 1: dark cells,
// luminous blood, violet nuclei; DIVE.medKey turns the medium to match); let: calmer base letters (equal lightness).
// Colours as [r, g, b] 0..1 or '#rrggbb'; dpalV3(c) writes either as a GLSL vec3 literal.
const DPAL = {
  dna: '#f2dca8', dnaWarm: '#ffb25e', core: '#b7a8dc', rim: [0.62, 0.80, 1.0], rimWarm: [1.0, 0.86, 0.62],
  mito: [0.86, 0.50, 0.30], mitoIn: [1.0, 0.80, 0.58], mitoSea: [0.30, 0.62, 0.52], mitoSeaIn: [0.78, 0.93, 0.80],
  nucleoplasm: [0.20, 0.16, 0.30], cytoplasm: [0.40, 0.20, 0.22],
  tissue: { cyto: [0.48, 0.21, 0.25], membrane: [0.78, 0.50, 0.52], nucleus: [0.60, 0.48, 0.86], blood: [0.86, 0.16, 0.14] },
  let: { A: [0.30, 0.74, 0.60], T: [0.94, 0.42, 0.52], G: [0.98, 0.72, 0.30], C: [0.44, 0.56, 1.0], N: [0.62, 0.60, 0.66] },   // (more chroma at the same lightness: four letters that read as four)
};
const dpalRGB = c => (Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(String(c).slice(i, i + 2), 16) / 255));
const dpalV3 = c => 'vec3(' + dpalRGB(c).map(x => x.toFixed(4)).join(', ') + ')';
// the numbers: FACTS[key].n (1 if missing), its log10
const ZF = k => { const f = FACTS[k]; return f && isFinite(f.n) && f.n > 0 ? f.n : 1; };
const ZL = k => Math.log10(ZF(k));

// ------------------------------------------------------------------------------ the bench's look switches --
// (3 December 2026, the dive's frame time: the headset measured the look round at +0.7 ms a frame, all of it the GPU's,
// and the owner asked for one switch at a time on the headset.) Each DX_ constant of the look round, and three of its
// changes that had none (lights: the city's new pattern of lights; relief: the Alps' relief in the ground shader the
// globe, the region and the city share; stage: the picnic's dimming), is read through dxAb('<name>', <its value>) where
// it takes effect: every frame, or as a material's shader text (dxReg, applied each frame of a bench page by diveDx), so
// one bench `ab` job (tools/bench/SPEC.md section 23) compares it on and off in one session. Outside a bench job that set
// it HOST.bench.ab gives the default (bench mode needs developer mode), and with no HOST.bench (any other page, the
// harness, the tests) dxAb gives the default and diveDx never runs: the story is exactly as before. This device's only,
// in memory; never in state() or collab.state(). 'dive.dx': a comma list of these names, each at its earlier way
// (DX_OLD), so one switch turns a band's whole look round off (the ceiling). README.md, "Switches for the bench".
const DX_OLD = { ramps: false, blocklight: false, lights: false, relief: false, cloud: false, shadows: false, stage: 0, veil: false, dome: false, fat: false, mito: 0, spool: false, mito22: false, warp0: false, octbrk: false, mitoin: 1 };
function dxAb(name, dflt) {
  if (typeof HOST === 'undefined' || !HOST.bench || !HOST.bench.ab) return dflt;
  const all = HOST.bench.ab('dive.dx', '');
  return HOST.bench.ab('dive.' + name, all && name in DX_OLD && (',' + all + ',').indexOf(',' + name + ',') >= 0 ? DX_OLD[name] : dflt);
}
// a material whose fragment shader holds switchable text: swaps() gives [[on, from, to], ...] at the moment; while on,
// each `from` of the text as built is replaced by its `to`. three keeps each material's compiled programs, so each
// variant compiles once (in the ab step's settle) and the built text comes back exactly. DIVE_DX.n counts the changes and
// DIVE_DX.on names the swaps in force (for the bench's proof that a switch took effect: HOST.cur.peek('DIVE_DX'))
const DX_MATS = [], DIVE_DX = { n: 0, on: '' }, DX_NONE = [];
function dxReg(m, swaps) { if (m && !DX_MATS.some(e => e.m === m)) DX_MATS.push({ m, swaps, k: -1, on: '' }); return m; }
// (the lobules' round, 4 December 2026: a text swap that holds in every material whose built text has it, wherever it was
// made (a chunk pasted by many sets, DIVE_OCTAVE, DLOB_GLSL, DLIVER_HEX): [name, to() (the text while on, '' while off),
// from]; such a material is found by its text (dxScan) whenever one of these changes, and after a build step while one is
// on (DX_NEW, set by diveBuild: a level built after the switch was set takes it too)
const DX_TXT = [], DX_TON = [];
let DX_NEW = false;
function dxTxt(name, from, to) { DX_TXT.push([name, to, from]); DX_TON.push(''); }
function dxScan() {
  const add = m => {
    if (!m || !m.isShaderMaterial || DX_MATS.some(e => e.m === m)) return;
    const f = m.userData.dxF0 || m.fragmentShader;
    if (DX_TXT.some(s => f.indexOf(s[2]) >= 0)) DX_MATS.push({ m, swaps: () => DX_NONE, k: -1, on: '' });
  };
  if (DIVE.root) DIVE.root.traverse(o => { if (Array.isArray(o.material)) o.material.forEach(add); else add(o.material); });
  for (const k in DIVE.sets || {}) for (const m of DIVE.sets[k].mats || []) add(m);
}
// (each material's text is made again only when its swaps change: a bench page's frame does no string work otherwise)
function diveDx() {
  let g = false, ch = false;
  for (let i = 0; i < DX_TXT.length; i++) { const s = DX_TXT[i][1]() || ''; if (s !== DX_TON[i]) { DX_TON[i] = s; g = true; } }
  if (g || (DX_NEW && DX_TON.some(Boolean))) dxScan();
  DX_NEW = false;
  for (const e of DX_MATS) {
    const sw = e.swaps();
    let k = 0;
    for (let i = 0; i < sw.length; i++) if (sw[i][0]) k |= 1 << i;
    if (k === e.k && !g) continue;
    const m = e.m, f0 = m.userData.dxF0 || (m.userData.dxF0 = m.fragmentShader);
    let f = f0, on = '';
    for (const s of sw) if (s[0] && f.indexOf(s[1]) >= 0) { f = f.split(s[1]).join(s[2]); on += (on ? ',' : '') + s[3]; }
    for (let i = 0; i < DX_TXT.length; i++) if (DX_TON[i] && f.indexOf(DX_TXT[i][2]) >= 0) { f = f.split(DX_TXT[i][2]).join(DX_TON[i]); on += (on ? ',' : '') + DX_TXT[i][0]; }
    e.k = k; e.on = on; ch = true;
    if (f !== m.fragmentShader) { m.fragmentShader = f; m.needsUpdate = true; DIVE_DX.n++; }
  }
  if (ch) DIVE_DX.on = DX_MATS.map(e => e.on).filter(Boolean).join(',');
}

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
    if (!(r > 0) && t < T - dt / 2) pos = false;   // (the sampling's own sum can land on T itself, where r is 0)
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
// Around you (a headset's default, src/SPEC.md, "Surround"): uDSur 1; the core's radius uCoreR is then the chamber's (a
// clear room over the plane holding your head: a half ellipsoid about the focus's vertical, uCoreR across, its top at
// uDCeil; inside it nothing draws), uDHead your head (content frame, view units; w the clear ball's radius: nothing
// draws in it either, wherever you lean), uDFar the far sphere about the focus (surfaces are pulled in onto a dome just
// inside it, elements fade to uDFog, the backdrop's colour, over its last fifth), uDEye your eyes for detail by
// distance, uDFaceK how far the cut faces' quads reach (their 12 units times uDFaceK).
const DIVE = {
  u: { uPlane: { value: 0.4 }, uCoreR: { value: 1e9 }, uCoreB: { value: -1e9 }, uCI: { value: new THREE.Matrix4() }, uRootW: { value: new THREE.Matrix4() }, uZ: { value: 7.3 },
    uDSur: { value: 0 }, uDCeil: { value: 1e9 }, uDFar: { value: 1e9 }, uDEye: { value: new THREE.Vector3(0, 0, 3.5) }, uDFaceK: { value: 1 },
    uDHead: { value: new THREE.Vector4(0, 0, 3.5, 0) }, uDFog: { value: new THREE.Color(0, 0, 0) }, uDFade: { value: new THREE.Vector2(0, 0) }, uDOctHi: { value: 0 }, uDLod: { value: new THREE.Vector2(0, 0) },
    // (the shared look chunks' own: uDMed, the medium's colour diveMed(Z) on every device, a page too (uDFog is only around
    // you); uDHz, the eye in the content frame (xyz, view units) for DIVE_HAZE)
    uDMed: { value: new THREE.Color(0, 0, 0) }, uDHz: { value: new THREE.Vector3(0, 0, 3.5) } },
  core: { r: 1.5, b: -1.5 }, lim: 3, cut: 3, z: 7.3, medKey: false, root: null, sets: null, F: null, Q: null, E: 90, az: 0, eye: [0, 0, 1], xr: false,
  // the surround's room (metres, src/SPEC.md "Surround"): the focus 1.2 m ahead and 0.7 m under your eyes; the chamber a
  // half ellipsoid over the plane, 2.4 m about the focus's vertical and 1.8 m high, its crown a cone (cone: its radius at
  // most 1.6 x 2.4 m x the share of the height left): its wall about 1.1 m behind your eyes at their height, 0.68 m over
  // your head, at least 0.61 m from the eyes everywhere (the floor 0.56 m under them); the clear ball about the
  // head 0.42 m (the 0.35 m rule, wherever you lean, crouch or step); the far sphere 8 m, surfaces pulled in onto a
  // dome at about 0.86 of it (dome), elements faded over its last fade; m: metres a view unit (XR.baseR)
  sur: { on: false, ahead: 1.2, below: 0.7, chamber: 2.4, high: 1.8, cone: 1.6, head: 0.42, far: 8, dome: 0.86, fade: 0.2, m: 0.36, tmax: 0.3, octHi: 40, lod: 0.12 },
};
// Around you, the clear room (content frame, view units; needs uPlane, uCoreR, uDCeil declared): diveCh(c), whether c
// is in it (the half ellipsoid over the plane, or the ball about your head); diveChD(c), about how far c lies outside it
// (negative inside). The room's top is a dome, not a flat ceiling, so a level face that rises through it (a cell's top,
// a layer of mitochondria) is opened as a shrinking disc, never revealed whole in one frame; and its crown is a cone
// (radius at most sur.cone times uCoreR times the height left), so that disc shrinks at a steady rate to its last
// point, not at the square-root rate of a round top (the skin, the envelope passing over you).
const DIVE_CH = `
uniform vec4 uDHead;
bool diveCh(vec3 c) {
  vec3 h = c - uDHead.xyz;
  if (dot(h, h) < uDHead.w * uDHead.w) return true;
  if (c.y <= uPlane) return false;
  float y = (c.y - uPlane) / (uDCeil - uPlane), r = length(c.xz) / uCoreR;
  return r * r + y * y < 1.0 && r < ${DIVE.sur.cone.toFixed(2)} * (1.0 - y);
}
bool diveHd(vec3 c) { vec3 h = c - uDHead.xyz; return dot(h, h) < uDHead.w * uDHead.w; }
float diveChD(vec3 c) {
  float a = uCoreR, b = uDCeil - uPlane, y = max(c.y - uPlane, 0.0), q = length(c.xz), k = ${DIVE.sur.cone.toFixed(2)} * a / b;
  float e = max(max((sqrt(q * q / (a * a) + y * y / (b * b)) - 1.0) * min(a, b), (q - k * (b - y)) / sqrt(1.0 + k * k)), uPlane - c.y);
  return min(e, length(c - uDHead.xyz) - uDHead.w);
}`;
// whether a point (content frame, view units) is cut away: above the plane in the core (ball, page) or in the clear room
// (around you), outside the core, under its floor, or beyond the far sphere
const DIVE_OUT = `${DIVE_CH}
bool diveOut(vec3 c) {
  if (uDSur > 0.5) return diveCh(c) || dot(c, c) > uDFar * uDFar;
  return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR;
}`;
// (diveClip's { plane: false }: the same cut without the section plane and, around you, without the clear room: only the
// clear ball about your head and the far sphere there; the core's radius and floor in a ball. For the leaf, the helix,
// which nothing lies under for the plane to reveal; it replaces diveOut's body in that material's shaders)
const DIVE_OUT_NP = `bool diveOut(vec3 c) {
  if (uDSur > 0.5) return diveHd(c) || dot(c, c) > uDFar * uDFar;
  return c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR;
}`;
const DIVE_OUT_RE = /bool diveOut\(vec3 c\) \{[^}]*\}/g;
// around you a surface's far part is pulled in onto a dome just inside the far sphere (each level a little nearer than the
// one it lies in, by its scale: no two fight), so the ground runs to the horizon and a membrane or the envelope closes
// round you whole, never cut off at the far sphere; an element fades to the backdrop's colour over the sphere's last fifth
const DIVE_FAR = `
float diveDomeR() { return uDFar * clamp(${DIVE.sur.dome.toFixed(3)} + 0.004 * log2(max(length(modelMatrix[0].xyz), 1e-30)), 0.7, 0.95); }`;
const DIVE_CLIP_V = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
uniform mat4 uCI, uRootW;
varying vec3 vDiveP;
vec3 diveCP(vec3 p) { return (uCI * (modelMatrix * vec4(p, 1.0))).xyz; }
${DIVE_OUT}
${DIVE_FAR}
`;
const DIVE_CLIP_F = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
varying vec3 vDiveP;
${DIVE_OUT}
`;
// (the fade's own names, uDFade: from, to (0 to 0: none), so no set's own uniforms collide with it)
const DIVE_FADE_F = `
uniform vec3 uDFog;
uniform vec2 uDFade;
float diveFade() { return uDFade.y > 0.0 ? smoothstep(uDFade.x, uDFade.y, length(vDiveP)) : 0.0; }
`;
const DIVE_CLIP_DISCARD = 'if (diveOut(vDiveP)) discard;';
// (around you every element drawn of triangles or lines is cut by the fragment, never by the vertex: an element larger
// than the room's margin (a pore ring, a nucleosome, a linker's cylinder, the helix's tube, a line) had its vertices in
// the room thrown out of clip space one by one, and the triangle left drew a sliver to the corner of the view, the
// owner's "edges stretching into infinity" (the glitch hunt of e24186a); in a ball and on a page the vertex cut stays)
const DIVE_CLIP_BIG = 'if (uDSur > 0.5 && diveOut(vDiveP)) discard;';
// a cut face's quad (12 view units square at the plane) reaching out to the far sphere around you, and its fragments
// cut to the chamber's floor ... the far sphere (uDSur) or the core (a ball): DIVE_FACE_V in its vertex shader
// (vP = diveFaceP(position)), DIVE_FACE_F's diveFaceCut(vP) first in its fragment shader
const DIVE_FACE_V = `uniform float uDFaceK;
vec3 diveFaceP(vec3 p) { return vec3(p.x * uDFaceK, uPlane, p.z * uDFaceK); }`;
const DIVE_FACE_F = `uniform float uDSur, uDFar, uCoreR;
uniform vec3 uDEye, uDFog;
uniform vec4 uDHead;
// (a ball: each face's own cut, unchanged; around you also the clear ball about your head)
bool diveFaceCut(vec3 p) { vec3 h = p - uDHead.xyz; return uDSur > 0.5 && (dot(p.xz, p.xz) > uDFar * uDFar || dot(h, h) < uDHead.w * uDHead.w); }
// around you a face's colour fades to the backdrop's over the far sphere's last fifth (no rim at the far sphere)
vec3 diveFaceFog(vec3 c, vec3 p) { return uDSur > 0.5 ? mix(c, uDFog, smoothstep(uDFar * ${(1 - DIVE.sur.fade).toFixed(3)}, uDFar, length(p))) : c; }
uniform vec2 uDLod;
float diveLodAt(vec3 p) { return uDSur > 0.5 ? smoothstep(uDLod.x, uDLod.y, length(p.xz)) : 0.0; }
// (the floor away from the focus, around you: a flat colour, the level's own mean, from uDLod.y to 1.35 times it (about
// 1 m to 1.4 m from the focus): the bench's A/B among the cells had the floor at 6 to 7 ms with its lattice; a room's
// dome keeps its lattice, without grain)
#ifdef DIVE_ROOM
// (a room keeps its lattice, without grain: the tissue round and over you; but a face's lattice is painted in the plane,
// so on the dome's steep foot, wall steeper than about 60 degrees, it ran up the wall in streaks (the glitch hunt of
// e24186a): there the room takes the level's flat mean, the floor's colour at its rim, so wall and floor meet unseen)
varying float vDRoomNy;
float diveFlatAt(vec3 p) { return 1.0 - smoothstep(0.08, 0.3, vDRoomNy); }
#else
float diveFlatAt(vec3 p) { return uDSur > 0.5 ? smoothstep(uDLod.y, 1.35 * uDLod.y, length(p.xz)) : 0.0; }
#endif
float diveFaceFade(vec3 p) { return uDSur > 0.5 ? smoothstep(uDFar * ${(1 - DIVE.sur.fade).toFixed(3)}, uDFar, length(p)) : 0.0; }
// detail by distance around you: the octaves' pixels shrink with the eye's distance (1 at the focus's)
float diveFarK(vec3 p) { return uDSur > 0.5 ? clamp(length(uDEye) / max(length(uDEye - p), 1e-3), 0.05, 4.0) : 1.0; }`;
// Clip a material by the section plane and the core (one chunk for all, section 4): points (and, in a ball and on a page,
// lines and triangles) are moved outside clip space in the vertex shader (no discard, no fill); around you lines and
// triangles discard in the fragment shader (DIVE_CLIP_BIG); a shell ({ shell: true }: skin, capsule, membranes, envelope)
// discards in the fragment shader. A ShaderMaterial's shaders are edited (the vertex code goes at the end of main, its
// position from opts.pos, default 'position'; for an InstancedMesh pass '(instanceMatrix * vec4(position, 1.0)).xyz');
// a built-in material gets an onBeforeCompile. Returns mat.
// Around you a shell's vertices beyond the dome are pulled in onto it (a whole surface, no rim: DIVE_FAR), and every other
// material fades to the backdrop's colour over the far sphere's last fifth (an additive one to nothing, a blended one by
// alpha): what crosses the far sphere is gone by then, never cut off. (An instanced shell, opts.pos given, is a crowd of
// elements, not one surface: it fades.)
function diveClip(mat, opts = {}) {
  // (points: one vertex is the whole element, so the vertex cut is exact and stays everywhere; opts.points overrides the
  // guess from the material)
  const pts = opts.points !== undefined ? !!opts.points : !!(mat.isPointsMaterial || (mat.isShaderMaterial && /gl_PointSize/.test(mat.vertexShader)));
  const shell = !!opts.shell, pos = opts.pos || 'position', big = !shell && !pts, fd = shell ? DIVE_CLIP_DISCARD : DIVE_CLIP_BIG;
  const dome = shell && !opts.pos;
  // (around you an instance whose centre is past the far sphere is dropped whole by the vertex: it is faded out by then)
  const inst = /instanceMatrix/.test(pos) ? 'instanceMatrix[3].xyz' : null;
  const vcut = shell ? '' : pts ? ' if (diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'
    : ' if (uDSur < 0.5 && diveOut(vDiveP)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'
      + (inst ? ` if (uDSur > 0.5) { vec3 dc0 = diveCP(${inst}); if (dot(dc0, dc0) > uDFar * uDFar) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }` : '');
  // (a pulled-in surface fades to the medium as its true distance goes from 1.2 to 2 far spheres: a level is dropped
  // only once its child's ball is past 2 (diveTMax), so nothing of it is left to vanish then; the ground hazes to the sky)
  const tail = `vDiveP = diveCP(${pos});${vcut}`
    + (dome ? ' vDiveK = 0.0; if (uDSur > 0.5) { float dl = length(vDiveP), dr = diveDomeR(); vDiveK = smoothstep(1.2 * uDFar, 2.0 * uDFar, dl); if (dl > dr) { vDiveP *= dr / dl; gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vDiveP, 1.0); } }' : '');
  // (opts.plane === false: no section plane, no clear room, DIVE_OUT_NP; mat.userData.diveAdd: an additive material drawn
  // with CustomBlending (alpha only as much as it glows, the AR lesson, S5) fades as an additive one)
  const np = opts.plane === false, npf = s => (np ? s.replace(DIVE_OUT_RE, DIVE_OUT_NP) : s);
  const fade = dome ? 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uDFog, vDiveK);' : mat.blending === THREE.AdditiveBlending || mat.userData.diveAdd ? 'gl_FragColor.rgb *= 1.0 - diveFade();'
    : mat.transparent ? 'gl_FragColor.a *= 1.0 - diveFade();' : 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uDFog, diveFade());';
  const pre = shell || big ? m => m + '\n  ' + fd : m => m;
  if (mat.isShaderMaterial) {
    mat.uniforms = Object.assign(mat.uniforms || {}, DIVE.u);
    const i = mat.vertexShader.lastIndexOf('}');
    mat.vertexShader = DIVE_CLIP_V + (dome ? 'varying float vDiveK;\n' : '') + mat.vertexShader.slice(0, i) + '  ' + tail + '\n' + mat.vertexShader.slice(i);
    // (the fade at the end of main: every set's fragment shader ends with its main)
    let f = mat.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, pre);
    if (fade) { const j = f.lastIndexOf('}'); f = f.slice(0, j) + '  ' + fade + '\n' + f.slice(j); }
    mat.fragmentShader = (shell || big ? DIVE_CLIP_F : 'varying vec3 vDiveP;\n') + (dome ? 'varying float vDiveK;\n' : '') + (fade ? DIVE_FADE_F : '') + f;
    if (np) { mat.vertexShader = npf(mat.vertexShader); mat.fragmentShader = npf(mat.fragmentShader); }
  } else {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, DIVE.u);
      const p = '(\n#ifdef USE_INSTANCING\ninstanceMatrix * vec4(transformed, 1.0)\n#else\nvec4(transformed, 1.0)\n#endif\n).xyz';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DIVE_CLIP_V + (dome ? 'varying float vDiveK;\n' : ''))
        .replace('#include <project_vertex>', `#include <project_vertex>\n${tail.replace(`diveCP(${pos})`, `diveCP(${p})`)}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (shell || big ? DIVE_CLIP_F : 'varying vec3 vDiveP;\n') + (dome ? 'varying float vDiveK;\n' : '') + (fade ? DIVE_FADE_F : ''))
        .replace(/void\s+main\s*\(\s*\)\s*\{/, pre).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + fade);
      if (np) { sh.vertexShader = npf(sh.vertexShader); sh.fragmentShader = npf(sh.fragmentShader); }
    };
    mat.customProgramCacheKey = () => 'diveClip' + (shell ? 's' : big ? 'b' : 'p') + (dome ? 'd' : '') + (np ? 'n' : '') + fade.length + (prev ? String(prev) : '');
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
float diveOctK = 1.0;   // (around you: a cut face's diveFarK, set first in its main)
// (uDOctHi: the longest wavelength on screen an octave keeps, px; 0, unset: 1,000. Around you the tissue fills the whole
// view, not the ball's 40 degrees: the headset's first whole run around you had the liver to the cell at 23 to 26 ms,
// GPU 99 %, with eight octaves a call; around you only those up to about 40 px are computed, three or four)
uniform float uDOctHi;
// (diveLodW, 0..1, set first in a main: around you the far detail, away from the focus: a room's dome and the floor past
// most of the clear room's radius keep only the octaves under 12 px and none of the painted mitochondria; the second
// whole run had the lobules to the cell at 21 to 27 ms with every pixel of the view shaded in full)
float diveLodW = 0.0;
float diveOctave(vec3 xp, float lam0, float pxu) {
  // (wholly far detail, diveLodW 1: no grain at all, the level's mean; the bench: the lobule's room cost 10.7 ms and its
  // floor 6 ms among the cells with every octave computed)
  if (diveLodW >= 1.0) return 0.5;
  float s = 0.0, w = 0.0, lam = lam0, hi = uDOctHi > 0.0 ? mix(uDOctHi, 12.0, diveLodW) : 1000.0;
  pxu *= diveOctK;
  // (around you the loop starts at the first octave under the cap, i0 halvings in: near your eyes a texture's coarsest
  // octave can be tens of thousands of pixels, and ten halvings from it never reached the cap: a plain floor)
  float i0 = uDOctHi > 0.0 ? max(0.0, floor(log2(max(lam0 * pxu, 1e-6) / hi))) : 0.0;
  lam = lam0 * exp2(-i0);
  for (int i = 0; i < 10; i++) {
    // (the loop ends at the first octave under 4 px: lam only halves, so every later one is of weight 0. The lobules'
    // round, 4 December 2026: on the Quest -1.5 ms at s 139 on top of the mitochondria's and the warp's savings, -1.25 ms
    // in the nucleus, -1.1 ms in the chromatin, -0.5 ms in the cell, nothing at s 150 (jobs 20261204-044719-sitk,
    // 20261204-050044-1id3). A return before the loop when its first octave is already under 4 px cost 1.7 ms at s 150)
    float px = lam * pxu; if (px < 4.0) break; float a = smoothstep(4.0, 8.0, px) * (1.0 - smoothstep(0.5 * hi, hi, px));
    // (pxu is a uniform: the same octaves are off for every pixel, so skipping them is no divergent branch; the headset's
    // fill, WP9's whole run: two to four of the ten were computed for nothing)
    if (a > 0.0) { s += a * diveNoise(xp / lam + (float(i) + i0) * 7.31); w += a; }
    lam *= 0.5;
  }
  return w > 0.0 ? s / w : 0.5;
}
`;
// (the bench's dive.octbrk, dxAb: false runs all ten steps again, as before)
dxTxt('octbrk', 'float px = lam * pxu; if (px < 4.0) break; float a = smoothstep(4.0, 8.0, px)', () => (dxAb('octbrk', true) === false ? 'float px = lam * pxu, a = smoothstep(4.0, 8.0, px)' : ''));
// the pixels one set unit spans at the focus, at scale s (view units a unit): the view's 2 units fill the screen's height
const divePxu = s => s * K_PX().value;

// ------------------------------------------------------------------------------------- the shared look chunks --
// (src/README.md, "Shared look chunks": the synapse's lit(), sprites as lit balls, depth haze; a set opts in by pasting
// the chunk into its fragment shader before main; nothing uses them by itself. The material must go through diveClip,
// which gives it DIVE.u's uniforms (uDMed, uDHz) and vDiveP.)
// S1 diveLit: nothing black (the ambient leans to the medium, a hemisphere, a wrap), a coloured rim, a self term, a
// highlight. n, v unit vectors in the light's frame (view space, as dnucLit: the one light (-0.45, 0.6, 0.65)).
const DIVE_LIT = `
uniform vec3 uDMed;
vec3 diveLitG(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self, float gloss, float shine) {
  vec3 l = normalize(vec3(-0.45, 0.6, 0.65));
  float nl = dot(n, l), df = max(nl, 0.0), wrap = 0.5 + 0.5 * nl, hemi = 0.5 + 0.5 * n.y;
  float fr = pow(1.0 - max(dot(n, v), 0.0), 2.5), sp = pow(max(dot(reflect(-l, n), v), 0.0), shine);
  vec3 amb = mix(vec3(0.30), 2.0 * uDMed, 0.35) * (0.7 + 0.6 * hemi);
  return base * (amb + 0.60 * df + 0.14 * wrap * wrap + self) + rimC * (rimK * fr) + vec3(gloss * sp);
}
vec3 diveLit(vec3 base, vec3 n, vec3 v, vec3 rimC, float rimK, float self) { return diveLitG(base, n, v, rimC, rimK, self, 0.16, 28.0); }
`;
// S3 diveHaze(p): aerial perspective, 0 at the focus's distance from the eye, rising from 1.05 to 2.2 times it (p: the
// content frame, vDiveP). The caller mixes towards its medium by its own strength.
const DIVE_HAZE = `
uniform vec3 uDHz;
float diveHaze(vec3 p) { float e = length(uDHz); return e > 0.0 ? smoothstep(1.05, 2.2, length(p - uDHz) / e) : 0.0; }
`;
// S2 diveBall(c, r2, base, px, med, haze, p): a point sprite as a lit ball. c = (gl_PointCoord - 0.5) * 2.0, r2 = dot(c, c)
// (discard r2 > 1 first), px the sprite's size in pixels (pass it as a varying), med the medium's colour, haze the
// strength of diveHaze(p) (0: none, the park's crowns). The limb is softened by COLOUR towards med over its last 2.5 px,
// not by alpha: these sprites write depth. Needs DIVE_HAZE pasted before it.
const DIVE_BALL = `
vec3 diveBall(vec2 c, float r2, vec3 base, float px, vec3 med, float haze, vec3 p) {
  float z = sqrt(max(1.0 - r2, 0.0)), r = sqrt(r2);
  vec3 n = vec3(c.x, -c.y, z), l = normalize(vec3(-0.45, 0.6, 0.65));
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - z, 2.5), sp = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);
  vec3 col = base * (0.30 + 0.74 * df) * (0.78 + 0.22 * smoothstep(-0.8, 0.4, n.y)) + vec3(0.62, 0.80, 1.0) * 0.26 * fr + vec3(0.12 * sp);
  if (haze > 0.0) col = mix(col, med, haze * diveHaze(p));
  return mix(col, med, 0.6 * smoothstep(1.0 - 2.5 / max(px, 3.0), 1.0, r));
}
`;

// ------------------------------------------------------------------------------------------- the backdrop --
// a headset's backdrop in VR (section 7), a smooth function of Z only: space black, a dusk blue-rose over the city, a light
// evening sky over the park (the lawn in the sun, the zoom review: no longer floodlit at night), held until the eyes near
// the skin, then the body's dark warm red (from Z -0.5 to -1.1; the eyes pass the skin near -1.65), deep teal in tissue and cell,
// violet-grey in the nucleus; [r, g, b] 0..1. Around you the ground hazes to it at the far sphere (uDFog).
const DIVE_SKY = [[7.3, [0.01, 0.015, 0.03]], [5.0, [0.03, 0.04, 0.08]], [3.5, [0.30, 0.27, 0.38]], [1.0, [0.42, 0.44, 0.55]],
  [-0.5, [0.42, 0.44, 0.55]], [-1.1, [0.16, 0.04, 0.04]], [-2.5, [0.05, 0.12, 0.13]], [-4.5, [0.04, 0.10, 0.12]], [-5.5, [0.10, 0.09, 0.14]], [-8.4, [0.08, 0.08, 0.11]]];
// around you, a sky over your head from Z 5 to -1.2 (the zoom review: something overhead before the body): the backdrop's
// ball shaded as a gradient of DIVE_SKY's colour, a warm glow at the horizon to a darker zenith (the engine's stars are
// there above Z 4.6). Off: it adds a shaded layer over the half of the view the ground leaves (bench A/B first). The switch
// is the added gradient only: DIVE_SKY's lighter evening table above is the new look either way (the backdrop's colour).
const DX_SKY = false;
const diveSkyK = Z => (DX_SKY ? Math.max(0, Math.min(1, (Z + 1.2) / 0.4)) * Math.max(0, Math.min(1, (5.0 - Z) / 0.5)) : 0);
// (out: an array to write into, kept by the caller, so a headset's frame allocates nothing)
function diveSky(Z, out = [0, 0, 0]) {
  const S = DIVE_SKY;
  let a = S[S.length - 1][1], b = a, s = 0;
  if (Z >= S[0][0]) a = b = S[0][1];
  else for (let i = 1; i < S.length; i++) {
    if (Z < S[i][0]) continue;
    const x = (S[i - 1][0] - Z) / (S[i - 1][0] - S[i][0]);
    a = S[i - 1][1]; b = S[i][1]; s = x * x * (3 - 2 * x); break;
  }
  for (let j = 0; j < 3; j++) out[j] = a[j] + (b[j] - a[j]) * s;
  return out;
}

// Around you, inside the body the backdrop is the medium we are in, not a sky (src/SPEC.md, "Surround"): tissue, then the
// cytoplasm, then the nucleoplasm, dimmer than what floats in it; above Z -1.5 (your eyes still outside the skin, which
// they pass near -1.65) the sky itself.
// diveMed(Z) is its colour (the clear colour and what elements fade to); DIVE.bg, a ball just inside the far sphere with
// a soft grain of that colour (two noise samples, fixed in the room: a still backdrop), so no view inside the body is one
// flat colour. It draws last of the opaque things, depth tested, writing none: shaded only where nothing nearer stands
// (no full-view pass under everything), and before the see-through things, which blend over it.
const DIVE_MED = [[-1.5, null], [-1.9, [0.17, 0.06, 0.05]], [-2.6, [0.20, 0.08, 0.07]], [-4.3, [0.22, 0.11, 0.10]], [-4.8, [0.28, 0.16, 0.16]],
  [-6.45, [0.27, 0.16, 0.17]], [-6.85, [0.15, 0.12, 0.22]], [-8.4, [0.13, 0.11, 0.20]]];   // (the eyes pass the envelope near -6.7)
// the inside of the body re-keyed (the art review's top 1: dark cells, luminous blood): the tissue and the cytoplasm a
// deep wine, darker than the re-keyed cells (DPAL.tissue) that float in it; the body's and the nucleus's rows as above.
// Used while DIVE.medKey is true: the sets that re-key their colours (lobule, liver, cell) set it at their build, one
// switch for all, so no hand-over shows a medium of the other key.
const DIVE_MED_KEY = [[-1.5, null], [-1.9, [0.17, 0.06, 0.05]], [-2.6, [0.15, 0.05, 0.07]], [-4.3, [0.16, 0.06, 0.09]], [-4.8, [0.19, 0.08, 0.11]],
  [-6.45, [0.19, 0.09, 0.13]], [-6.85, [0.15, 0.12, 0.22]], [-8.4, [0.13, 0.11, 0.20]]];
function diveMed(Z, out = [0, 0, 0]) {
  const M = DIVE.medKey ? DIVE_MED_KEY : DIVE_MED;
  if (Z >= M[0][0]) return diveSky(Z, out);
  let a, b, x = 0;
  if (Z <= M[M.length - 1][0]) { a = b = M[M.length - 1][1]; }
  else for (let i = 1; i < M.length; i++) {
    if (Z < M[i][0]) continue;
    x = (M[i - 1][0] - Z) / (M[i - 1][0] - M[i][0]); x = x * x * (3 - 2 * x);
    a = M[i - 1][1] || diveSky(M[0][0], [0, 0, 0]); b = M[i][1]; break;
  }
  for (let j = 0; j < 3; j++) out[j] = a[j] + (b[j] - a[j]) * x;
  return out;
}
// the grain's strength: none above Z -1.5, whole from -1.9; twice that inside the nucleus (from Z -6.7 to -7.2: the
// nucleoplasm crowded with chromatin we do not draw, blotches of it round and over the chain)
const diveMedK = Z => (Z >= -1.5 ? 0 : Z <= -1.9 ? 1 + Math.min(1, Math.max(0, (-6.7 - Z) / 0.5)) : (-1.5 - Z) / 0.4);
function diveBackdrop(K, root) {
  const { THREE } = K;
  const m = new THREE.ShaderMaterial({
    uniforms: { uDFog: DIVE.u.uDFog, uK: { value: 0 }, uSky: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uDFog; uniform float uK, uSky; varying vec3 vD;
${DIVE_OCTAVE}
void main() { vec3 d = normalize(vD);
  if (uSky > 0.0) { float up = smoothstep(-0.05, 0.75, d.y); gl_FragColor = vec4(mix(uDFog * (1.0 + 0.25 * uSky) + vec3(0.05, 0.025, 0.0) * uSky, uDFog * (1.0 - 0.4 * uSky), up), 1.0); return; } float n = 0.65 * diveNoise(d * 7.0) + 0.35 * diveNoise(d * 23.0 + 5.1); gl_FragColor = vec4(uDFog * (1.0 + uK * (0.5 * n - 0.25)), 1.0); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const g = new THREE.SphereGeometry(1, 32, 16);
  DIVE.bg = new THREE.Mesh(g, m);
  DIVE.bg.renderOrder = 1000; DIVE.bg.frustumCulled = false; DIVE.bg.visible = false;
  root.add(DIVE.bg);
}

// --------------------------------------------------------------------------------------------- the atlas --
// The ruler's labels (section 6): 10^n metres, n from 7 to -10
const DIVE_RULER = ['10,000 km', '1,000 km', '100 km', '10 km', '1 km', '100 m', '10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
// (The label atlas of section 5 is scale.js's own: it draws the only labels the scene has; review of the code.)

// ------------------------------------------------------------------------------------------------ the frame --
// Set up (once, at load, before any set builds): sets is { key: set } for every level of DIVE_CHAIN (made by SETS[k](K),
// cheap); root the group they hang in. Composes the frames and gives each set DIVE.F[k] (diveBuild builds them after).
function diveSetup(K, sets, root) {
  DIVE_K = K;
  DIVE.sets = sets; DIVE.root = root;
  if (!DIVE.bg && root) diveBackdrop(K, root);
  const fr = diveFrames(sets);
  DIVE.F = fr.F; DIVE.Q = fr.Q;
  for (const k of DIVE_CHAIN) { const s = sets[k]; s.F = fr.F[k]; s.group.position.set(0, 0, 0); s.group.quaternion.set(...fr.Q[k]); }
  return fr;
}
// one level's geometry (a load step: each under 100 ms; a set may build in parts: build returns true while it has more)
function diveBuild(K, k) { const s = DIVE.sets[k]; DX_NEW = true; return s.build ? s.build(K, DIVE.F[k]) === true : false; }
const _dvh = new THREE.Vector3(), _dvc = [0, 0, 0], _dvd = [0, 0, 0], _dvm = new THREE.Matrix4(), _dvx = new THREE.Vector3(), _dvy = new THREE.Vector3(), _dvz = new THREE.Vector3(), _dvq = new THREE.Quaternion(), _dve = new THREE.Vector3(), _dva = new THREE.Vector3(0, 1, 0);
// Each frame: the zoom Z (and story time t, for idle motion), S the params (S.dz is written here); o: { xr (a headset:
// the core on, no page turn), sur (around you), head (around you: your head in the scene's world frame, a Vector3; default
// your eyes where the room places them), eye ([x, y, z]: towards the eye from the focus, in the root's parent's frame;
// default [0, 0, 1]), az (degrees more about the content's up), dE (degrees more tilt) }. Turns the root about the focus, writes
// the shared uniforms, and for each level its scale 10^(L - Z), its turn, whether it draws (f from 10^-3 to 10^2.5, or
// the set's own drawn(Z)) and, when it draws, its update. Pure in Z (and t for idle motion): seeking gives the same.
const DIVE_AKEY = DIVE_CHAIN.map(k => k + '_a');
function diveApply(Z, t, S, o = {}) {
  const sets = DIVE.sets, root = DIVE.root, sur = !!(o.xr && o.sur), U = DIVE.u, R = DIVE.sur;
  DIVE.z = Z; U.uZ.value = Z; S.dz = Z; DIVE.xr = !!o.xr; R.on = sur;
  if (sur) {
    // around you: the content stands level in the room (its up the room's up, its south towards you), whatever Z: the
    // only motion is the growth about the focus; the eye's elevation over the focus is the tilt's value
    const hy = R.below / R.m, hz = R.ahead / R.m;
    DIVE.E = Math.atan2(hy, hz) * 180 / Math.PI; DIVE.az = 0;
    root.quaternion.identity();
  } else {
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
    U.uDEye.value.set(0, 0, 3.5);
  }
  root.position.set(0, 0, 0);
  if (DIVE.bg) { const k = sur ? diveMedK(Z) : 0, sk = sur ? diveSkyK(Z) : 0; DIVE.bg.visible = k > 0 || sk > 0; DIVE.bg.material.uniforms.uK.value = k; DIVE.bg.material.uniforms.uSky.value = sk; DIVE.bg.scale.setScalar(0.97 * R.far / R.m); }
  root.updateMatrixWorld(true);
  U.uRootW.value.copy(root.matrixWorld); U.uCI.value.copy(root.matrixWorld).invert();
  // the core (a ball in a headset), the chamber and the far sphere (around you), nothing on a page; DIVE.lim: how far
  // the rings of elements reach (view units), DIVE.cut: the radius the cut faces cover
  U.uDSur.value = sur ? 1 : 0;
  if (sur) {
    const fr = R.far / R.m;
    U.uCoreR.value = R.chamber / R.m; U.uCoreB.value = -fr; U.uDCeil.value = U.uPlane.value + R.high / R.m; U.uDFar.value = fr;
    U.uDFaceK.value = fr / 6; DIVE.lim = fr; DIVE.cut = R.chamber / R.m;
    U.uDFade.value.set(fr * (1 - R.fade), fr); U.uDOctHi.value = R.octHi; U.uDLod.value.set(R.lod * U.uCoreR.value, (R.lod + 0.3) * U.uCoreR.value);
    // your head (the clear ball about it, detail by distance from it): where the headset says, else where the room
    // places your eyes
    if (o.head) _dvh.copy(o.head).applyMatrix4(U.uCI.value); else _dvh.set(0, R.below / R.m, R.ahead / R.m);
    U.uDHead.value.set(_dvh.x, _dvh.y, _dvh.z, R.head / R.m); U.uDEye.value.copy(_dvh);
    // (your head near the floor: a floor without the clear ball's discard is not enough then, lobule.js)
    DIVE.headLow = _dvh.y - U.uPlane.value < 1.2 * R.head / R.m;
    const c = diveMed(Z, _dvc); U.uDFog.value.setRGB(c[0], c[1], c[2]);
  } else {
    U.uCoreR.value = o.xr ? DIVE.core.r : 1e9; U.uCoreB.value = o.xr ? DIVE.core.b : -1e9; U.uDCeil.value = 1e9; U.uDFar.value = 1e9; U.uDFaceK.value = 1;
    U.uDFade.value.set(0, 0); U.uDHead.value.w = 0; U.uDOctHi.value = 0; DIVE.headLow = false;
    DIVE.lim = DIVE.cut = o.xr ? DIVE.core.r : 3;
    // (the eye for DIVE_HAZE: 3.5 view units towards the eye from the focus, as a page's camera, in the content frame)
    const d = o.eye || DIVE.eye, dl = Math.hypot(d[0], d[1], d[2]) || 1;
    U.uDHz.value.set(3.5 * d[0] / dl, 3.5 * d[1] / dl, 3.5 * d[2] / dl).applyMatrix4(U.uCI.value);
  }
  if (sur) U.uDHz.value.copy(U.uDEye.value);
  { const c = diveMed(Z, _dvd); U.uDMed.value.setRGB(c[0], c[1], c[2]); }
  let rooms = false;
  for (let i = 0; i < DIVE_CHAIN.length; i++) {
    const k = DIVE_CHAIN[i], s = sets[k], sc = Math.pow(10, s.L - Z), lf = s.L - Z;
    const on = s.drawn ? !!s.drawn(Z) : lf >= DIVE_TIER.min && (lf <= diveTMax(i) || (sur && !!s.surKeep && s.surKeep(Z)));
    s.group.visible = on;
    s.group.scale.setScalar(sc);
    S[DIVE_AKEY[i]] = on ? 1 : 0;   // (keys made once: no string a frame)
    s.f = sc;
    if (s.mats) divePx(s, sc);
    if (on) s.update(S, t);
    if (s.rooms) for (const r of s.rooms) {
      r.room.visible = sur && on && r.face.visible;
      if (r.room.visible) {
        rooms = true;
        const u = r.room.material.uniforms, b = r.cut && r.cut.s ? r.cut.s(Z) : null;
        u.uDRoomB.value.set(U.uPlane.value, r.cut ? r.cut.r(Z) : 0, r.cut ? r.cut.side : 0);
        if (b) u.uDRoomS.value.set(b[0], b[1], b[2], b[3]); else u.uDRoomS.value.w = 0;
      }
    }
  }
  // (where a room stands, the floor past its rim is behind its dome: the cut faces reach only a little past the rim then,
  // so their discarding shaders are not run over the whole far floor for nothing)
  if (sur && rooms) U.uDFaceK.value = 1.1 * R.chamber / R.m / 6;
}
// the levels drawn at Z, outermost first
const diveDrawn = Z => DIVE_CHAIN.filter((k, i) => { const s = DIVE.sets[k], lf = s.L - Z; return s.drawn ? s.drawn(Z) : lf >= DIVE_TIER.min && (lf <= diveTMax(i) || (DIVE.sur.on && !!s.surKeep && s.surKeep(Z))); });
// the largest log10 f a level draws at: 2.5 (a ball, a page); around you, while its child's ball has not yet passed the
// far sphere (its own content beyond the child's still shows there), plus sur.tmax. (A level whose child's boundary
// lies just over the focus, though the child's ball is far larger than the far sphere, keeps drawing by its own
// surKeep(Z) while that boundary is under one and a half times the clear room's top: the body's wall over the liver's
// capsule, the cytoplasm over the nuclear envelope; past that the child's room or surface closes over you, so the level
// goes unseen.)
function diveTMax(i) {
  const R = DIVE.sur;
  if (!R.on || i >= DIVE_CHAIN.length - 1 || !DIVE.sets) return DIVE_TIER.max;
  const a = DIVE.sets[DIVE_CHAIN[i]], b = DIVE.sets[DIVE_CHAIN[i + 1]];
  return Math.max(DIVE_TIER.max, Math.log10(R.far / R.m) + a.L - b.L + R.tmax);
}
// the view's width in words, on a 1-2-5 ladder ("about 3 km"), for the read-outs
function diveSize(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  let u = U[U.length - 1];
  for (const x of U) if (m >= x[0] * 0.95) { u = x; break; }
  const v = m / u[0], e = Math.floor(Math.log10(v)), f = v / Math.pow(10, e), g = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  const n = g * Math.pow(10, e);
  return `about ${n >= 1 ? Math.round(n).toLocaleString('en-GB') : String(+n.toPrecision(1))} ${u[1]}`;
}

// ------------------------------------------------------------------------------------------- the room --
// Around you, a solid level's cut is a room (src/SPEC.md, "Surround"): the clear room's dome (a half ellipsoid over the
// plane), drawn with the level's own cut face's material (a clone sharing its uniforms, so its update drives both), the
// solid texture taken at each point's own place. Standing in the body's wall, the liver or the lobules, the tissue rises
// round you and closes over you; where the face leaves its level out (outside the liver, in the body's cavity) the wall
// is open. A room draws first (renderOrder 1 + its level / 100, before every level's own things at 10 and on) and, as its
// face, writes depth where the face does: the nearest surface first, so what lies beyond it in the solid is rejected by
// depth before it is shaded (the saving around you); the rooms of one place never overlap (cut), so none is shaded twice.
// cut: { side, r(Z), s(Z) }, where this room leaves the dome to another level's: a ball of radius r(Z) about the focus
// on the plane, the room kept outside it (side -1: the liver's) or inside it (side 1: the lobule's), so the hand-over
// is a sphere growing about the focus, as on the floor, never a swap; s(Z), [x, y, z, r] (view units from the focus) or
// null, a ball the room is kept inside (the lobule's: the liver's dome); besides the clear ball about your head.
// diveApply shows a room only around you and while its face shows, and writes its balls (uDRoomB, uDRoomS). Returns
// the room.
// (the hand-over ball: the lobule's face's radius about the focus)
const diveLobR = Z => (DIVE.sets && DIVE.sets.lobule && DIVE.sets.lobule.faceR ? DIVE.sets.lobule.faceR(Z) : 0);
// (the lobule's room also stays inside the liver's dome, liver.js's domeV: over the capsule the body's wall is the room)
const diveLivS = Z => (DIVE.sets && DIVE.sets.liver && DIVE.sets.liver.domeV ? DIVE.sets.liver.domeV(Z) : null);
const DIVE_ROOM_UNDER = { side: -1, r: diveLobR }, DIVE_ROOM_OVER = { side: 1, r: diveLobR, s: diveLivS };
function diveRoom(K, set, face, cut = null) {
  const { THREE } = K;
  if (!DIVE.roomG) {
    const n = 96, rows = 16, P = [], I = [];
    for (let j = 0; j <= rows; j++) {
      // (the clear room's shape, diveCh: the half ellipsoid, its crown a cone)
      const y = Math.sin(j / rows * Math.PI / 2), r = Math.min(Math.sqrt(Math.max(0, 1 - y * y)), DIVE.sur.cone * (1 - y));
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    DIVE.roomG = new THREE.BufferGeometry();
    DIVE.roomG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
    DIVE.roomG.setIndex(I);
  }
  const m = face.material.clone();
  m.uniforms = Object.assign({}, face.material.uniforms, { uDRoomB: { value: new THREE.Vector3(0, 0, 0) }, uDRoomS: { value: new THREE.Vector4(0, 0, 0, 0) } });   // (the face's own uniform objects)
  // (vDRoomNy: how level the dome is there, the up part of the half ellipsoid's normal: 0 at its foot, 1 at its top)
  m.vertexShader = `uniform mat4 uRootW; uniform float uPlane, uCoreR, uDCeil; varying vec3 vP; varying float vDRoomNy;
void main() { vP = vec3(position.x * uCoreR, mix(uPlane, uDCeil, position.y), position.z * uCoreR);
  vec2 g = vec2(length(position.xz) / uCoreR, position.y / max(uDCeil - uPlane, 1e-9)); vDRoomNy = g.y / max(length(g), 1e-9);
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`;
  // (uDRoomB: the plane's height, the ball's radius, its side: its own name, so no face's uniforms collide)
  // (and a room is far detail throughout, diveLodW 1, the face's own diveLodAt left out: its rim meets the floor's, 1 there.
  // That takes out the grain and the painted mitochondria only: the room still paints the lattice, the cells, their nuclei,
  // the red cells and the triads, so the lobule's room cost about 3.4 ms of GPU at s 139 on the Quest, not 1.4 (the
  // lobules' diagnosis, 3 December 2026); after the round of 4 December its warp's noise is gone where it is of weight 0)
  m.fragmentShader = '#define DIVE_ROOM\nuniform vec3 uDRoomB; uniform vec4 uDRoomS;\n' + m.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, x => x + `
  { vec3 dh = vP - uDHead.xyz, ds = vP - uDRoomS.xyz; float rb = dot(vP.xz, vP.xz) + pow(max(vP.y - uDRoomB.x, 0.0), 2.0) - uDRoomB.y * uDRoomB.y;
    if (dot(dh, dh) < uDHead.w * uDHead.w || rb * uDRoomB.z > 0.0 || (uDRoomS.w > 0.0 && dot(ds, ds) > uDRoomS.w * uDRoomS.w)) discard; }
  diveLodW = 1.0;`).replace(/diveLodW = diveLodAt\(vP\);/, '');
  m.side = THREE.DoubleSide; m.polygonOffset = false;
  const r = new THREE.Mesh(DIVE.roomG, m);
  r.frustumCulled = false; r.visible = false; r.renderOrder = 1 + DIVE_CHAIN.indexOf(set.key || '') / 100;
  set.group.add(r);
  (set.rooms = set.rooms || []).push({ room: r, face, cut });
  return r;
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
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
    fragmentShader: `uniform vec3 uCol, uC; uniform float uR, uS, uPxu; varying vec3 vP;
${DIVE_OCTAVE}
${DIVE_FACE_F}
void main() { vec3 d = vP - uC; if (dot(d, d) > uR * uR || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); float n = diveOctave(vP / uS, ${(R * 0.5).toFixed(3)}, uPxu);
  float rim = smoothstep(0.92, 1.0, length(d) / uR); gl_FragColor = vec4(diveFaceFog(uCol * (0.75 + 0.5 * n) * (1.0 - 0.35 * rim), vP), 1.0); }`,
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

// The scale (src/SPEC.md, section 6), always on screen, in the scene: children of GL.world (not of DIVE.root: it never
// tilts), in view units, facing you by yaw (the engine turns its group, diveFacing), over everything. Three draws (a
// fourth, the dark plate, only in AR), no uploads after the load, nothing allocated a frame:
//   1. one LineSegments: the sliding tick ruler (18 decades x 9 ticks, 10^7 to 10^-10 m, placed in the shader from one
//      number, uLogL = log10 of the metres the ruler's window spans), its base, the ladder's spine and its 17 ticks;
//   2. one Points: the ladder's landmarks at their true log10 size and the bead at Z;
//   3. one Mesh of quads from the scale's own label texture (made once at load): the ruler's 18 values (at most two
//      shown, one decade apart), the ladder's 10^n m and the landmarks' names with their round sizes.
// Everything is placed in the vertex shaders from a handful of uniforms (the layout and Z): a page's layout follows its
// camera (the right edge of the view at the focus's depth, so a phone keeps the ladder on screen), a headset's is fixed.
// The ruler is true at any layout: its window is uLen view units long and uLogL = Z + log10(uLen / 2) (2 view units are
// 10^Z metres). Labels are text drawn once in a canvas; the shell's labels setting 'hidden' (a headset) hides the
// landmarks' names only. scaleReadout(Z) gives the HTML and canvas twins their words (engine/e2_scene.js, divePanel;
// e4_explore.js; e6_panels.js, xrHint).
//   SCALE: the nominal layout (view units); SCALE.lay the one drawn now ({ len, ry, lx, top, per, phone }, written each
//   frame by update). SCALE_MARKS: the landmarks ({ name, key, L, size, grey, off }), from FACTS (a key FACTS lacks is
//   left out, with a console warning). scaleLadY(L) and scaleLadZ(y): the ladder's height of a log10 size in the current
//   layout, and back (explore's bead drag and landmark clicks: WP9).
const SCALE = {
  win: 0.8, y: -0.74, nTop: 7, nBot: -9, top: 0.82, bot: -0.52,   // (the nominal page: ruler 0.8 of the view's 2 units, under the focus)
  xr: { len: 1.6, ry: -0.74, lx: 1.75, top: 0.85, bot: -0.75, ts: 1.3, rs: 1.5 },   // (a headset: the ladder beside the core, radius 1.5; rs: the ruler's values larger again, barely readable at 1.3)
  rulerH: 0.06, powH: 0.04, nameH: 0.045, gap: 0.5,  // (label heights, view units; gap: the names' least spacing, decades)
  calm: [1.5, 3],   // (the ladder's text by its distance from the bead, decades: full within calm[0], down to ticks only past calm[1]; a headset's)
  calmPage: [0.9, 2.0],   // (a page's: three or four names at full strength, the rest ticks; the art review's calmer ladder)
  // the soft shadow behind each name and value wherever the scene is light (the zoom review's dark plate, the art
  // review's soft ground, the craft review's scrim S6; made a shadow about each line of text, not one cloud, after the
  // first plate read as a dark smear): its strength by Z alone, in from Z 3.6 to 3.2 (the city's lights to the park),
  // out from -6.5 to -6.8 (the dark nucleoplasm; the Earth above and the nucleus's violet below are dark already: none
  // there), in again from -8.1 to -8.25 (the helix behind the ladder); a page's peak alpha. Drawn in each label's own
  // quad (no draw more, no quad more); dark on the dark wine of the re-keyed cells it barely shows, as meant.
  plate: { in: [3.6, 3.2], out: [-6.5, -6.8], end: [-8.1, -8.25], a: 0.3 },
  lay: { len: 1.6, ry: -0.74, lx: 1.05, top: 0.82, per: 1.54 / 16, phone: 0, ts: 1, rs: 1 },
};
// the landmarks (section 6): name, FACTS key, grey (a mark off the path)
const SCALE_MARK_KEYS = [['the Earth', 'size_earth'], ['the Alps’ arc', 'alps_arc'], ['Vienna', 'size_city'],
  ['the ring road', 'ring_len'], ['the Ferris wheel', 'wheel_h'], ['a person', 'size_person'], ['the liver', 'size_liver'],
  ['a lobule', 'size_lobule'], ['a hair', 'hair', 1], ['the eye’s limit', 'eye_limit', 1], ['a liver cell', 'size_hepatocyte'],
  ['a red blood cell', 'rbc'], ['the nucleus', 'size_nucleus'], ['a mitochondrion', 'size_mito'],
  ['the limit of light', 'light_limit', 1], ['a nuclear pore', 'pore_w'], ['a nucleosome', 'nuc_w'], ['the double helix', 'size_helix']];
// a length in round words for the ladder: 2 significant figures (3 from 1,000 on), in the unit that keeps it >= 1
function scaleRound(m) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
  const u = U.find(x => m >= x[0] * 0.999) || U[U.length - 1], v = m / u[0], r = +v.toPrecision(v >= 1000 ? 3 : 2);
  return r.toLocaleString('en-GB') + ' ' + u[1];
}
// the names spread apart so none overlaps (at least gap decades between neighbours), each moved as little as it can;
// the dots stay at their true sizes. o: the offsets (decades), written into the given array (no allocation: a page
// re-spreads them on a resize, when its letters take more or fewer decades of the ladder)
function scaleSpread(M, gap, o) {
  const n = M.length, ord = scaleSpread.ord && scaleSpread.ord.length === n ? scaleSpread.ord : (scaleSpread.ord = M.map((m, i) => i).sort((a, b) => M[b].L - M[a].L));
  const p = scaleSpread.p && scaleSpread.p.length === n ? scaleSpread.p : (scaleSpread.p = new Float64Array(n));
  for (let j = 0; j < n; j++) p[j] = M[ord[j]].L;
  for (let it = 0; it < 2000; it++) {
    let moved = 0;
    for (let j = 0; j + 1 < n; j++) {
      const d = gap - (p[j] - p[j + 1]);
      if (d > 1e-9) { p[j] += d / 2; p[j + 1] -= d / 2; moved = 1; }
    }
    if (n && p[n - 1] < SCALE.nBot - 0.2) { p[n - 1] = SCALE.nBot - 0.2; moved = 1; }   // (none below the ladder's foot: over the ruler's values)
    if (!moved) break;
  }
  for (let j = 0; j < n; j++) o[ord[j]] = p[j] - M[ord[j]].L;
  scaleSpread.o = o;
  return o;
}
const SCALE_MARKS = (() => {
  const out = [];
  for (const [name, key, grey] of SCALE_MARK_KEYS) {
    const f = FACTS[key];
    if (!f || !(f.n > 0)) { if (typeof console !== 'undefined') console.warn('dive scale: no FACTS.' + key + ' (' + name + ' left off the ladder)'); continue; }
    out.push({ name, key, L: Math.log10(f.n), size: scaleRound(f.n), grey: grey ? 1 : 0, off: 0 });
  }
  scaleSpread(out, SCALE.gap, out.map(() => 0));
  out.forEach((m, i) => { m.off = scaleSpread.o[i]; });
  return out;
})();
// the ladder's height (view units) of a log10 size, and back, in the layout drawn now
const scaleLadY = L => SCALE.lay.top - (SCALE.nTop - L) * SCALE.lay.per;
const scaleLadZ = y => SCALE.nTop - (SCALE.lay.top - y) / SCALE.lay.per;
// the read-out: [the band's name, 'the view: about 3 km across'] (at most 10 Hz on a page: the engine asks)
const scaleReadout = Z => [diveBandAtZ(Z).name, 'the view: ' + diveSize(Math.pow(10, Z)) + ' across'];

// the soft shadow behind the labels on a page (on), and in a headset's VR ball (off until a bench A/B: more blended pixels
// in the labels' draw; around you the ladder is hidden while the story plays, in AR the opaque plate stands as before).
// The switches are the shadow only: the calmer page ladder (calmPage) and the labels' draw order stay either way
const DX_PLATE_PAGE = true, DX_PLATE_VR = false;
SETS.scale = function (K) {
  const { THREE } = K, set = K.newSet('scale'), col = K.rgb(DCOL.scale), lit = K.rgb(DCOL.lit), faint = K.rgb(DCOL.faint);
  const NT = SCALE.nTop, ND = 18, NP = SCALE.nTop - SCALE.nBot + 1, MK = SCALE_MARKS;
  // the layout and Z: every shader reads these (written by update; nothing else changes a frame)
  const U = {
    uLogL: { value: 7.3 + Math.log10(0.8) }, uZ: DIVE.u.uZ, uLen: { value: 1.6 }, uRY: { value: SCALE.y }, uLX: { value: 1.05 },
    uTop: { value: SCALE.top }, uPer: { value: (SCALE.top - SCALE.bot) / 16 }, uD3: { value: 9 }, uNames: { value: 1 }, uPhone: { value: 0 }, uTS: { value: 1 }, uRS: { value: 1 }, uOpq: { value: 0 }, uCalm: { value: new THREE.Vector2(SCALE.calm[0], SCALE.calm[1]) }, uPlA: { value: 0 }, uOff: { value: new Float32Array(Math.max(1, MK.length)) },
    uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uLit: { value: new THREE.Color(lit[0], lit[1], lit[2]) },
    uGrey: { value: new THREE.Color(faint[0], faint[1], faint[2]) }, uA: set.uA, uPx: K.U.uPx,
  };
  const LAD = `uniform float uLogL, uZ, uLen, uRY, uLX, uTop, uPer, uD3, uNames, uPhone, uTS, uRS, uOpq, uPlA; uniform vec2 uCalm;
uniform float uOff[${Math.max(1, MK.length)}];
float ladY(float L) { return uTop - (${NT.toFixed(1)} - L) * uPer; }
// (calm: 1 within uCalm.x decades of the bead, down to 0 past uCalm.y (SCALE.calm a headset's, calmPage a page's): by Z,
// never by time)
float calm(float L) { return 1.0 - smoothstep(uCalm.x, uCalm.y, abs(uZ - L)); }
const vec3 PLATE = vec3(0.035, 0.045, 0.065);   // (the AR plate's colour, as its fragment shader's)
const vec4 OUT = vec4(2.0, 2.0, 2.0, 1.0);
`;
  const mat = (vs, fs, extra) => new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: LAD + vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false }, extra || {}));

  // ---- 1. the lines: aA = (kind, a, b); position.y the tick's height (ruler ticks)
  //   kind 0 a ruler tick: a = n, b = k (k x 10^n m); 1 the ruler's base: a = 0 or 1 (its ends); 2 the ladder's spine:
  //   a = its end's log10 size; 3 a ladder tick: a = n, b = 0 or 1 (its ends)
  const nSeg = ND * 9 + 1 + 1 + NP, lpos = new Float32Array(nSeg * 6), la = new Float32Array(nSeg * 6);
  let s = 0;
  const seg = (y0, y1, a0, a1) => { lpos.set([0, y0, 0, 0, y1, 0], 6 * s); la.set(a0.concat(a1), 6 * s); s++; };
  for (let i = 0; i < ND; i++) for (let k = 1; k <= 9; k++) seg(0, k === 1 ? 0.07 : k === 5 ? 0.05 : 0.035, [0, NT - i, k], [0, NT - i, k]);
  seg(0, 0, [1, 0, 0], [1, 1, 0]);
  seg(0, 0, [2, NT + 0.5, 0], [2, SCALE.nBot - 0.2, 0]);
  for (let i = 0; i < NP; i++) seg(0, 0, [3, NT - i, 0], [3, NT - i, 1]);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lg.setAttribute('aA', new THREE.BufferAttribute(la, 3));
  const lm = mat(`attribute vec3 aA; varying float vA;
void main() {
  vec3 p = vec3(0.0); vA = 1.0;
  if (aA.x < 0.5) {
    // (10^n m sits at u = 10^(n - uLogL) of the window; k x 10^n at k u: born at the zero end, sliding right)
    float u = pow(10.0, aA.y - uLogL), x = aA.z * u;
    vA = aA.z > 1.5 ? 0.6 * smoothstep(0.015, 0.04, u) : smoothstep(0.003, 0.012, u);
    if (x > 1.0 || vA < 0.002) { gl_Position = OUT; return; }
    p = vec3(-0.5 * uLen + uLen * x, uRY + position.y, 0.0);
  } else if (aA.x < 1.5) { p = vec3(-0.5 * uLen + uLen * aA.y, uRY, 0.0); vA = 0.9; }
  else if (aA.x < 2.5) { p = vec3(uLX, ladY(aA.y), 0.0); vA = 0.45; }
  else { p = vec3(uLX + 0.024 * aA.z, ladY(aA.y), 0.0); vA = 0.7; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform vec3 uCol; uniform float uA; varying float vA; void main() { gl_FragColor = vec4(uCol, vA * uA); }`);
  const lines = new THREE.LineSegments(lg, lm);

  // ---- 2. the points: aP = (kind, L, grey): kind 0 a landmark at its L, 1 the bead at Z
  const NPt = MK.length + 1, ppos = new Float32Array(NPt * 3), pa = new Float32Array(NPt * 3);
  MK.forEach((m, i) => pa.set([0, m.L, m.grey], 3 * i));
  pa.set([1, 0, 0], 3 * MK.length);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  pg.setAttribute('aP', new THREE.BufferAttribute(pa, 3));
  const pm = mat(`attribute vec3 aP; uniform float uPx; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  float bead = aP.x, L = bead > 0.5 ? uZ : aP.y, d = abs(uZ - aP.y), near = bead > 0.5 ? 1.0 : exp(-d * d / 0.12);
  float a = aP.z > 0.5 ? 0.6 : (aP.y > uZ ? 0.9 : 0.45);   // (passed ones stay lit, coming ones dim; grey marks off the path)
  vec3 c = aP.z > 0.5 ? uGrey : mix(uCol, uLit, near);
  // (far from the bead a landmark's dot is a faint tick: dimmed by colour on AR's opaque plate, by alpha elsewhere)
  float f = mix(0.4, 1.0, calm(aP.y)); a = max(a, near);
  if (uOpq > 0.5) c = mix(PLATE, c, f); else a *= f;
  vC = vec4(bead > 0.5 ? uLit : c, bead > 0.5 ? 1.0 : a);
  vec4 mv = modelViewMatrix * vec4(uLX, ladY(L), 0.0, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = (bead > 0.5 ? 0.045 : 0.017 + 0.012 * near) * uPx * projectionMatrix[1][1] / max(-mv.z, 0.01);
}`, `uniform float uA; varying vec4 vC;
void main() { vec2 c = gl_PointCoord - 0.5; float r = dot(c, c); if (r > 0.25) discard; gl_FragColor = vec4(r > 0.13 ? vC.rgb * 0.25 : vC.rgb, vC.a * uA); }`);
  const points = new THREE.Points(pg, pm);

  // ---- 3. the labels: one texture of every text (drawn once here), one quad each
  //   aL = (kind, n or L, a landmark's index into uOff (its name's offset, decades), grey); kind 0 a ruler value, 1 a
  //   ladder 10^n m, 2 a landmark
  const texts = [];
  DIVE_RULER.forEach((t, i) => texts.push({ t, kind: 0, n: NT - i, h: SCALE.rulerH }));
  for (let i = 0; i < NP; i++) texts.push({ pow: NT - i, kind: 1, n: NT - i, h: SCALE.powH });
  MK.forEach((m, i) => texts.push({ t: m.name + ' · ' + m.size, kind: 2, n: m.L, off: i, grey: m.grey, h: SCALE.nameH }));
  const TW = 1024, TH = 512, RH = 40, PAD = 8, doc = typeof document !== 'undefined' && document.createElement ? document : null;
  let cv = null, cx = null;
  if (doc) { cv = doc.createElement('canvas'); cv.width = TW; cv.height = TH; cx = cv.getContext('2d'); }
  const FONT = (px, w) => `${w || 600} ${px}px B612, system-ui, sans-serif`;
  const SUP = String.fromCharCode(8315), measure = (str, px) => (cx ? (cx.font = FONT(px), cx.measureText(str).width) : str.length * px * 0.55);
  const ink = (str, x, y, px) => { cx.font = FONT(px); cx.strokeText(str, x, y); cx.fillText(str, x, y); };
  if (cx) { cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(0,0,0,0.75)'; cx.fillStyle = '#ffffff'; }
  let x = 0, y = 0;
  for (const L of texts) {
    // (10^n m: the exponent drawn small and raised, a real minus)
    const ex = L.pow !== undefined ? (L.pow < 0 ? SUP : '') + Math.abs(L.pow) : '';
    const w = Math.ceil(L.pow !== undefined ? measure('10', 28) + measure(ex, 19) + measure(' m', 28) + 2 : measure(L.t, 28)) + 2 * PAD;
    if (x + w > TW) { x = 0; y += RH; }
    if (cx) {
      if (L.pow !== undefined) {
        const w10 = measure('10', 28), we = measure(ex, 19);
        ink('10', x + PAD, y + RH / 2 + 2, 28); ink(ex, x + PAD + w10 + 1, y + RH / 2 - 7, 19); ink(' m', x + PAD + w10 + we + 2, y + RH / 2 + 2, 28);
      } else ink(L.t, x + PAD, y + RH / 2 + 1, 28);
    }
    L.uv = [x / TW, 1 - (y + RH) / TH, (x + w) / TW, 1 - y / TH]; L.asp = w / RH;
    x += w;
  }
  if (y + RH > TH && typeof console !== 'undefined') console.warn('dive scale: the label texture is too small');
  const tex = cv ? new THREE.CanvasTexture(cv) : new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.generateMipmaps = !!cv; tex.minFilter = cv ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; tex.needsUpdate = true;
  U.uMap = { value: tex };
  const NQ = texts.length, qpos = new Float32Array(NQ * 12), quv = new Float32Array(NQ * 8), qa = new Float32Array(NQ * 16), qw = new Float32Array(NQ * 8), qi = [];
  texts.forEach((L, i) => {
    const [u0, v0, u1, v1] = L.uv;
    qpos.set([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 12 * i);
    quv.set([u0, v0, u1, v0, u1, v1, u0, v1], 8 * i);
    for (let j = 0; j < 4; j++) { qa.set([L.kind, L.n, L.off || 0, L.grey || 0], 16 * i + 4 * j); qw.set([L.asp, L.h], 8 * i + 2 * j); }
    qi.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const qg = new THREE.BufferGeometry();
  qg.setAttribute('position', new THREE.BufferAttribute(qpos, 3));
  qg.setAttribute('uv', new THREE.BufferAttribute(quv, 2));
  qg.setAttribute('aL', new THREE.BufferAttribute(qa, 4));
  qg.setAttribute('aW', new THREE.BufferAttribute(qw, 2));
  qg.setIndex(qi);
  const qm = mat(`attribute vec4 aL; attribute vec2 aW; varying vec2 vUv, vQ; varying vec4 vC; uniform vec3 uCol, uLit, uGrey;
void main() {
  vUv = uv; vQ = position.xy; float h = aW.y * uTS, w = aW.x * h, a = 1.0; vec3 c = uCol, p;
  if (aL.x < 0.5) {
    // (a ruler value over its tick: in while the tick is 0.08 to 0.1 along, out from 0.8 to its end: the next value,
    // a decade down, is at a tenth of the way, so the two ramps are one and the same and their alphas sum to 1: a value
    // is always on the ruler at full strength, never a dip at the relabel)
    float u = pow(10.0, aL.y - uLogL);
    a = smoothstep(0.08, 0.1, u) * (1.0 - smoothstep(0.8, 1.0, u));
    h *= uRS; w *= uRS;   // (a headset's ruler values larger again)
    p = vec3(-0.5 * uLen + uLen * u + (position.x - 0.5) * w, uRY + 0.075 + 0.007 * uTS + position.y * h, 0.0);
  } else if (aL.x < 1.5) {
    // (10^n m: full near the bead, faint far from it)
    float f = mix(0.25, 1.0, calm(aL.y)); a = 0.6; c = uGrey;
    if (uOpq > 0.5) c = mix(PLATE, c, f); else a *= f;
    p = vec3(uLX + 0.03 * uTS + position.x * w, ladY(aL.y) + (position.y - 0.5) * h, 0.0);
  } else {
    // (a landmark's name: the nearest brightest, passed ones lit, coming ones dim; full only near the bead, gone past
    // calm[1] decades (the ladder calm: ticks and the bead only far off); on a phone the two nearest only. On AR's opaque
    // plate the fade is by colour, into the plate's, and only the gone ones are left out)
    float d = abs(uZ - aL.y), near = exp(-d * d / 0.12), f = calm(aL.y);
    a = max(aL.w > 0.5 ? 0.6 : (aL.y > uZ ? 0.85 : 0.42), near) * uNames;
    a *= mix(1.0, clamp((uD3 - d) / 0.15, 0.0, 1.0), uPhone);
    c = aL.w > 0.5 ? uGrey : mix(uCol, uLit, near);
    if (uOpq > 0.5) { c = mix(PLATE, c, f); if (f < 0.002) a = 0.0; } else a *= f;
    p = vec3(uLX - 0.03 * uTS - w + position.x * w, ladY(aL.y + uOff[int(aL.z + 0.5)]) + (position.y - 0.5) * h, 0.0);
  }
  if (a < 0.002) { gl_Position = OUT; return; }
  vC = vec4(c, a);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`, `uniform sampler2D uMap; uniform float uA, uPlA; varying vec2 vUv, vQ; varying vec4 vC;
const vec3 PLATE = vec3(0.035, 0.045, 0.065);
void main() {
  vec4 t = texture2D(uMap, vUv); float l = max(t.r, max(t.g, t.b)), ta = t.a * vC.a;
  // (the soft shadow (SCALE.plate): a dark lozenge in the label's own cell, soft to nothing at its edges, as strong as the
  // label squared, so faint names and ticks carry next to none; the text over it)
  vec2 q = vQ; float hA = uPlA * vC.a * vC.a * smoothstep(0.0, 0.22, q.x) * smoothstep(1.0, 0.78, q.x) * smoothstep(0.0, 0.4, q.y) * smoothstep(1.0, 0.6, q.y);
  if (t.a < 0.02 && hA < 0.004) discard;
  float oa = ta + hA * (1.0 - ta);
  gl_FragColor = vec4((vC.rgb * l * ta + PLATE * hA * (1.0 - ta)) / oa, oa * uA); }`);
  const labels = new THREE.Mesh(qg, qm);

  // ---- the AR plate: two dark rectangles behind the ruler and the ladder (aR = (which, corner x, corner y)), only in AR
  const ra = new Float32Array([0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1]);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3));
  rg.setAttribute('aR', new THREE.BufferAttribute(ra, 3));
  rg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const rm = mat(`attribute vec3 aR;
void main() {
  vec2 lo = aR.x < 0.5 ? vec2(-0.5 * uLen - 0.06, uRY - 0.05) : vec2(uLX - 0.55 * uTS, ladY(${SCALE.nBot.toFixed(1)}) - 0.06);
  vec2 hi = aR.x < 0.5 ? vec2(0.5 * uLen + 0.06, uRY + 0.1 + ${SCALE.rulerH.toFixed(3)} * uTS * uRS) : vec2(uLX + 0.18 * uTS, ladY(${(SCALE.nTop + 0.5).toFixed(1)}) + 0.04);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(lo, hi, aR.yz), 0.0, 1.0);
}`, `uniform float uA; void main() { gl_FragColor = vec4(0.035, 0.045, 0.065, uA); }`, { transparent: false });
  const plate = new THREE.Mesh(rg, rm);
  plate.visible = false;

  // (the labels' draw holds the soft shadows, so it goes first; its text meets the lines and dots nowhere)
  plate.renderOrder = 100; labels.renderOrder = 100.5; lines.renderOrder = 101; points.renderOrder = 102;
  for (const o of [plate, lines, points, labels]) o.frustumCulled = false;
  set.mats.push(lm, pm, qm, rm);
  set.group.add(plate, lines, points, labels);
  const dist = new Float64Array(MK.length);
  let lastGap = -1;
  const _sm = new THREE.Matrix4(), _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
  // the layout: a headset's is fixed; a page's follows its camera (the view's right edge at the focus's depth, so the
  // ladder stays on screen beside the panel or on a phone; a narrow view shortens the ruler, which stays true)
  function layout() {
    const Ly = SCALE.lay, c = typeof GL !== 'undefined' && GL.camera, xr = DIVE.xr;
    if (xr || !c || !c.projectionMatrix) {
      const X = SCALE.xr;
      Ly.len = X.len; Ly.ry = X.ry; Ly.lx = xr ? X.lx : 1.05; Ly.top = xr ? X.top : SCALE.top; Ly.per = ((xr ? X.top - X.bot : SCALE.top - SCALE.bot)) / (NT - SCALE.nBot); Ly.phone = 0; Ly.ts = xr ? X.ts : 1; Ly.rs = xr ? X.rs : 1;
      return;
    }
    // (the view's edges at the focus's depth, in the scale's own units: the focus and a unit right and up projected, with
    // this frame's matrices: the engine has updated the page camera's matrixWorld; a page at rest draws nothing more, so
    // last frame's would leave a resize half done; nothing asked of a headset's eyes: this is the page's branch)
    set.group.updateWorldMatrix(true, false);
    _sm.copy(c.matrixWorld).invert().premultiply(c.projectionMatrix).multiply(set.group.matrixWorld);
    _s0.set(0, 0, 0).applyMatrix4(_sm); _s1.set(1, 0, 0).applyMatrix4(_sm); _s2.set(0, 1, 0).applyMatrix4(_sm);
    const bx = _s1.x - _s0.x, by = _s2.y - _s0.y;
    if (!(bx > 1e-6 && by > 1e-6)) return;
    const xR = (1 - _s0.x) / bx, yT = (1 - _s0.y) / by;
    // (a name's cell at least 20 px tall, its letters about half that: a phone's view units are few pixels; a phone shows only the two nearest names)
    const hpx = typeof innerHeight === 'number' ? innerHeight : 800, pxu = by * hpx / 2;
    const ts = Math.max(1, Math.min(2.4, 20 / (SCALE.nameH * pxu))), phone = typeof innerWidth === 'number' && innerWidth < 640 ? 1 : 0;
    const lx = Math.min(1.05, xR - 0.2 * ts);
    Ly.lx = lx; Ly.phone = phone; Ly.ry = SCALE.y; Ly.ts = ts; Ly.rs = 1;
    Ly.len = Math.max(0.6, Math.min(2 * SCALE.win, 2 * (lx - 0.12)));
    Ly.top = phone ? yT - 72 / pxu : Math.min(SCALE.top, yT - 0.14);   // (a phone: the ladder as tall as the strip under the top bar lets it)
    const bot = SCALE.y + 0.14 + (SCALE.rulerH + SCALE.nameH / 2) * ts;   // (the ladder's foot and its names above the ruler's values)
    Ly.per = Math.max(0.02, (Ly.top - bot) / (NT - SCALE.nBot));
  }
  return Object.assign(set, {
    params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    cam: { default: [0, 0, 3.5, 0, 0, 0] },
    prime: [lg, pg, qg, rg, tex],
    update(S) {
      const Z = S.dz, Ly = SCALE.lay;
      layout();
      U.uLen.value = Ly.len; U.uLogL.value = Z + Math.log10(Ly.len / 2);   // (2 view units are 10^Z m: the window spans len / 2 of that)
      U.uRY.value = Ly.ry; U.uLX.value = Ly.lx; U.uTS.value = Ly.ts; U.uRS.value = Ly.rs;
      // (the names' least spacing: their letters' height in decades of the ladder drawn now, never under SCALE.gap)
      const gap = Math.max(SCALE.gap, 0.62 * SCALE.nameH * Ly.ts / Ly.per);
      if (Math.abs(gap - lastGap) > 0.005) { lastGap = gap; scaleSpread(MK, gap, U.uOff.value); }
      U.uTop.value = Ly.top; U.uPer.value = Ly.per; U.uPhone.value = Ly.phone;
      // (the third-nearest landmark's distance in decades: a phone shows the names nearer than it, fading as it passes)
      for (let i = 0; i < MK.length; i++) dist[i] = Math.abs(Z - MK[i].L);
      let a = 1e9, b = 1e9, c3 = 1e9;
      for (let i = 0; i < MK.length; i++) { const d = dist[i]; if (d < a) { c3 = b; b = a; a = d; } else if (d < b) { c3 = b; b = d; } else if (d < c3) c3 = d; }
      U.uD3.value = Math.min(c3, 9);
      const lm2 = typeof XR !== 'undefined' && XR && XR.lm;
      U.uNames.value = DIVE.xr && lm2 === 'hidden' ? 0 : 1;
      plate.visible = !!(DIVE.xr && !DIVE.sur.on && typeof XR !== 'undefined' && XR && !XR.clear);   // (AR: XR.clear is false there, the room shows; around you it is hidden)
      U.uOpq.value = plate.visible ? 1 : 0;
      // (the soft shadow: on a page; in a headset's VR ball only with DX_PLATE_VR (more blended area: bench A/B first))
      const P = SCALE.plate, ss = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
      const pk = ss(Z, P.in[0], P.in[1]) * (1 - ss(Z, P.out[0], P.out[1])) + ss(Z, P.end[0], P.end[1]);
      const pOn = DIVE.xr ? DX_PLATE_VR && !DIVE.sur.on && !plate.visible : DX_PLATE_PAGE;
      U.uPlA.value = pOn ? P.a * pk : 0;
      const cm = DIVE.xr ? SCALE.calm : SCALE.calmPage; U.uCalm.value.set(cm[0], cm[1]);
    },
    counts() { return { draws: plate.visible ? 4 : 3, tris: 2 * NQ + (plate.visible ? 4 : 0), points: NPt, segs: nSeg }; },
  });
};

// GENERATED by src/data/gen_geo.mjs from Natural Earth (public domain, naturalearthdata.com): do not edit by hand.
// Derived numbers only (src/SPEC.md, section 9, "Map data"); what each field is: the generator's header.
// Frames: geoUnit(lat, lon) is the globe's (+y the north pole, +z longitude 0, +x 90 E), radius 1; geoLocal(lat, lon) is
// the azimuthal equidistant plane about GEO.ref, [east, north] in km (the region's frame: +x east, -z north, +y up);
// geoMask(m) decodes a mask (land, patch) to a Uint8Array of m.w x m.h, row 0 at the north.
const GEO = {
  credit: 'Natural Earth (public domain)',
  ref: [48.202,16.3647],
  places: {"Ljubljana":[46.0553,14.515],"Bratislava":[48.15,17.117],"Zagreb":[45.8,16],"Budapest":[47.502,19.0814],"Munich":[48.1319,11.573],"Prague":[50.0853,14.464],"Vienna":[48.202,16.3647]},
  land: { w: 1024, h: 512, proj: 'equirect', rle: 'gCCAIIAggCCAIIAggCCAIIAggCCAIIAggCCAIIAggCCAIIAg4AxZyBKIDB0IHQhZOAWcEvQIIQghBEUMEQQJ+AHdAYASuAgFHO0BeBEcGQj9AfwRlAgFGCUEDQjVASQ9BBEQKRipAXQF3BHwB6kCBAkkHQiBAwgdOCWoBgnkCogIiQEEaQwVLDEEjQMQZYQGGQQF4ArIByUYBSAJDD0IiQEgBQTNAwhlhAYJGBEQESANwAIltAe8BwkILRwNCCEMFRB9IL0EuAUVCAUIHSwRHCHcAjmoB7gHUQgNNJEBJMUEiAMFDA0UCQwF/AEZLAkcDQQR9AJFrAeMBxEYbQgtCH1I/QMQDYADBRhhhAIRWAnkAhUUJQgNlAfIB1kECQwtDFFciQTYAhUQDQgZFEm4BAnAAU2MB9AGHXhVCGF4kQTUAgkEKQgdMBGcBjkcBQQJ7AbYBgUEEQQRTEUEDSwJBEVQrQToAgUEYVgFiAYhDCncBogGHUQtEBUwMQiNASDFBOwCBQwZCA0EJRAN+AY90AbsBgUMGRQdKBEMCQwNBA0IZSDJBBgFiAMpFB3kBikkBcQG5AURBB1gCQwRGAlkCRAdBDVMtQQICYQDIQQRJCHsDdAFBSQhNAloHRwNGBkIBRA9YAkcjQSIAzEcEQgNgAclzAawBSWAAQnEAU0ECWDZBPgCHYQHBTgl2AakBTUQDcQBISQFBIUBVAUErQQYCYQDDbQEHewCSbwGmAUhCA0UDTARMBEYFQQNFDUcHQQVBBUQGWydBCAFuAcp2AIdBHmEBowFFQQJKC0kDSwVCBEEITQZhAEFdBFI0QOcB0WwAgUEERgRBJUBBAWYAg0YBXwFtAKcBQUUDRA9GC0kNSQFGCE8CQQV/AHBA/wGRbwC5QEEDYwCIQglmAPIBYUBEAUoIQgFCBkQSQRJ8AG9A+wGMeABCUyZAvgBCQw5CBkQBQgN6ALYBQUECSQdBB0QCSwZECUQiQH8AZkDBAUcEcQGOawCqQKUAkEIBSAtzALsBSm0AREUHQg9BCGIApkDBA3cBi2oAgkEnQK0AgXQA/gELdgFiQMEHdAGKbgCCQSFAhAV+AX4BFnMAQ0gHQQNkAOBA+wGIcwC/QEMBQgFlAIFMAm8A/wEYWQZLC0QOSAhFBUIEQgJ/AHpAgQpzAYtkAI5CO0BHCUQFUwVsAEdpAP4BGEMCUgFEBEsBQQdGDEcIQwtBDH0AcUCBAkEFQwF6AYNCAWYARVkPQTlARh1ODmYARWgA/gETQglCAkUCRQdBAUcDQwlBAUMLRwhDAUEMQQt9AHRAggd3AYhlAEFNAUwCRCdAgRRBFUECQhFyATwBEUMKQQhDBEMHSRFDBUsJQw5GBn0AdkCBBnUBiGYAS0YCRQJIKUEiAEtkAPsBEEUbQghMDEQESwpFC0IDQQJBCHcAekCDAnQBiWYAS0cBRgZHIkEBA1wOQgx4ALwBDkQeQwdNCkQCTQtBIUB1AH5AsgGMZQBLRARCBEIJRSJBAQFdEUILdQCEfAEJRydATgRGB0oNQhxBA0EEbgBFQQFCKECECXMBjGIATEMHQxJCIUEJA0YDQgJBAkMddQCHegBEfACCTyVAVwpOBkMmQHIAQUEBQSxAgwh0AYFCB14QQwlFC0MkQQY5QG0Ag3oAQUIHQQRBBWEA6EBVC0ovQEEFdwBiQIEHQwdkAEF+AIRCAUIDQQFlAItbEUQXQQFCJkECPEBBEkMBdwB4AFhDAUEDewBCawBcUgxKGkIVQQhoAEdCP0BCAkMBRwZ/AMFBBEEDQQNBBmgA0EQZQjlBuQByAG9AcgBERgFWLEBOC1IVQxZBAkICZABFQidAgQp5AMFBAUEBQgpBDnEAg1UPRDVB+QBxAHxAXARCAkEGRAJEBE0qQEEBQQFIAkQKVARIAUEBQQFHHGMASEIBQi1AtwDBQxtDAUIDbACDQQJPEUI2QdcEQxFKMABlQIoEQgNBAUIOQgJDCUsmQEECSgVDAUUITwhPAUIaZQBFRCxAtgDCQgRBJEBsAENfDEoMRDlBwRNGF0QuAGpAhghBKUBNEkYJRwpFCkMDSwlHAUgXcABpQLQAwUMBQSxAQQhiAEVfDkcMTDFBwRZEGUEDZABzQQMNRQVJAkMBRgdGCUIFRwxNAUUScQBmQLQAxEEBQjpAawBDSwVDE0UMRAdCI0JGYAB2QQ8GQQJWAkgLQQZGCVkTZwB8QEEJewDEQgFBPEBQBk8CQQNEDUEYQQ5DCEIiQkpgAG5BFQ1NCEEVRAFBC08FQQNCE2UAfUBnASZAjAdJIkCFB0EjQk1gAH1BAx1BA0IVRQ5MBkgXXgVDM0BoAStAiARJJUCFCEIiQk9fPkECIEBDFkIQTARJFkMBWzpAaAEsQIgDSCZAhC5CT0IDQQFeOEEDH0EBQR1CB1obQwFXOUBoATRAQhdJBEYkQIYuQk5CCVsCQT5BmhJBDUIBVjZAaAE4QEQSSidAgQFBAkUxQkJBGUwGSDVBhAFBAUEBWRJEC1kuQEEEQQFkAEFQAkIBbwCCQThASQlFBUIuQIEzQkFCGEo3QYMBQQpDAUIBWxFICFswQGQARkMCQQ1tAKBAkSxDAkIEQQxBA0kgQcIFQgNhAFFHBV4lQEcBZABIQRVqAJxJG04vQwFLClAiQcMGUwRBGEcEXyRAcQBZagCaSxpQLkMNB1MOQTJBgwlOI0BnAGFAbwBdZgCdSxxFBEciQwECQQZBEQVTAkQBQQFDMUGEDUsHQQJBAUEXZgBBQQNBHHQAVWgAnkgeRjBDBzYAakGBBEYNWBZnAEJBG3cAUWoAn0ckQEUwQwQ3AGFBgQFBBUgKRAZXFWUAYEB4AEpsAIRBG0Y7Q0QXBlUBQSlBjwRRAkIBTglDB0EBZQBdfgBDbACEQRpJPENEHQFOA0EuQbcASkQEaABZQQFsAR9IIUOCKwBuQZkFXwFDB0UBagBYagEDQRxJO0NBB0EqAG5BmQRIAUQFRwFNB24AV2sBHks0QwQiQEYCQikAbkGlAEJED1ADbwBBQRNjAMJiAGNASzNDAx9OKABuQaYAQkUQYQCTZwEkQEsiQwkIQh1RKABtQa4AUWEAkmcBI0BMIUMJBUcZVCoAZ0BFBEECQjVBLgBWYACEQQpnASNATD9CzAJHGVYqAERBIEBCCUgxQTAAV2MAiWkBIkBMPkLUGFkmAENDBUEcQwlBAUEBRi9BMABXTQF3AEZ2AMJSAkEjQEoKSSZC1QpCAkgCWyUAREQEQhtCB0UBUQVBPkDyAFVOAnkAQUEBagEBQSVAXQJBIULUBkQBagB0AFdHA14/QPEAV0wEZQGmQFQBRjhChAtSB3AAcwBXRgFkAH1A8ABZSgdsAUFWAUENQRVPM0KJAVEITglwAHQAQ0IDQQRBCmwAQkIBQQFBM0DuAFhCAkgHagFBWQtFEk4BQjFCmgJWCUMCbAB7AEFECm8AREE5QOoAXUQKZgFBQQNZCUcQTwNBL0KzAElyAGEAiEMDbgBBQgFCNUDsAFtBDX8BAkMFXQRKD1YqQrMASnMAYACGRAFBAW8AREEBQjRA7QBrQHwBAUMFbABORgFPK0KwAE1BAnAAfwBFRAJBAkEBbgBBQwJBNUDtAGlAQQF8AQJBC2EAQkQNRQFJA0QoQrIAUXAAfQBGRQFBAUEBcgBDQzRAwgRnAGtAfwEKXwVFDE4FQyZCswBRcQB7AEVgAIFBAUECQT1A4gBoQEECfgEKXwFBA0cMTC5CsgBTcQB5AERjAIFBAUMgQRcCRypAfgECQQZgAEhFCk4tQrIAU0EBcAB3AEZnAIJBAUE+QNYBSC1AfAEIYABGRQhSK0K0AFJCAXAAcwBGawCDQQFBAUE/QNovQHoBAUEBQQlcBUMCQQJBA1QpQrYAUXQAcQBDcgCCQQJBIUEWMUB+AQpdAkEDQQNCAVYnQrcAUnQAbgBBQQFHAUEBagCBQQJBLEELNUBBAXABAkEEQwpdAkYBWAFBJUKEAUECcgBScwBrAER+AKlBBz9AawEIRwdcBEMBUAREKUK5AFJQAWIAbQEpQQg9QG0BCEMBQglaBkQCSTdChQFwAE14AGUAQX8AhEMqQQk5QEEEZgELSgdaB0EGQjxCgQJDBEcBZABMeQBlAEFgAMNFAkIkQQk1QEMFQgJkAQpJCVQDQS5CwgFBBkUCZQBLeQBgAEJlAMFGAUEBQSRBCSJApAEKRAFBDE8iQwEEZQBLeQBfAWgAwUgBQSNBAgJGIUCkAQpEDUEDSSRDAwRkAEdoAEJTKQEBSSVBCCBApQEJRhFIJUMBBWUARn0AUAF5AMFIAUEjQQkhQKEBC0YRRyZDAQRmAEZ9AEUBQwFqASZBBiBAogECQQNJE0cnQwEEZgBFfgB1ASZBAwFBPkBCAWMBAk8CQQlJAUElQwMEZQBDfQBBQjUBJEGFA3MBEEQoQwUDZgBBYQCzAQJDIEGGA3IBCUECQQFEK0MEBWMAQWMAtAEFQzpBRwNyAQROLEMEBWIAQWQAtgEsQVoDcgEBUixDBAVnAPcBB0IhQUgETgNBAmABb0MEBmYA+QEFQyBBSgRLCUEDdAECQzBDBAZmAPoBBkM6QQUHUQ11ATNDBQNpAP0BBEE5QQQKUA5tAQREM0MFAkUBZAD9AQFCAUM2QQIMUQ9sATpDBgJqAP0BPEECCUQBThBBAWoBOkMHAmoA/gEEQSVBTwJDBEEBQQJCAm4BNUMIAmoA/wEDQTRBAQ9cAUMDbwEBQTBDCQNpAOABdkEBEEIBSQFNAkMBQQJwATBAxSFAQwJCM0HKA2kA4AFoQUoCZwF9QIUJRSNASTNByQJCAWgA4QFoQUIBQQFEA2gBekCDCUofSzJBywFrAP8BMEEBG0YBQgFnAXpAiQRJHk0xQeIAQXUAvwEoQUELawFlQEQtQEkHRxxPMUH5AP8BLUEBFkUBQQdsAWZARC1ASyhASzNBzAFBAk8CegC/ASJBRQhvAWZARyhAQQFMBEYcSzNBzwNNAXwAvwEgQUUFcwFnQEcoQE4BSxlKNEHQBGkA/wE9QQgEdAFcRAhGKEBdGEoxQdEGZwD/ATlBDQJ1AVlICEgkQF8XSjBB0QtEAX4AvgE6QTABS0EDRBBCBksJSSBAYgBVSy5B0gtjAP4BOUEvAWNAVQlKHmUAU0wjQcIGUg1jAP4BOUEvAWNAUQFECUscZwBSTj9BmQtnAP4BOEExAWJATwNGCEwaZwBTTT5BmgFGA2gA/wE4QTABYkBQAkcJSxpTAVMTSwJCOUGcA28A/wE5QS8BYUBRAkgKSxhMC08VSgFEN0GdAnAA/wE0QTQBX18KSBtHDkEBTBdPNkGgAEFuAP8BL0ECA3QBXFYCTQlGEEEGRRpBHlA+QUEWXgFwAP4BMUE4AVtVBU4JRA1IAUU7QEkiQYQUXgRuAP4BMEE5AVpXA08GQwFDCUICSCFAiSFBhBNgAEVtAOABbUE6AVlIAU8EUQJKCEYBQiNAiQFBPEFGB0EKYgBGbADgAW1BOQFZSQJOA1IDSAlJIkCLPEFGBEcHYwBGbADgAWZBAQNBAXkBWlkDUwNJB0kBQSBAjTZBQQJIAUoFZABGbADgAWZBAQN7AVtuAEFMBkEBSj5ATjZBSgFKCGIARW0A4gFkQQEEZAEBdwBYbgBCTQlGIECONkFVCWAARm0A4gFkQQICfQFXZwBBRARMAUIDQgJBAUY/QE43QVMLWwFDBG8A5AFjQTABAW8AV2UASFEGSz5ATjpBRAFQB1wGbwDkAWNBIAGVagBFUwNBAUIBRyFAizlBQwdMCFYBQwdvAOQBY0E/AUFBAkMOWQFEBEsDUgRGAkUhQIsiQY0HWAlvAOYBYkEmAYZCAVEHQQ9LAVYBTAFCBkMIQQNBKkBFI0GOCVULcADlAWNBJgGDURx1AERFBUUxQdEIVAxwAOYBYEE6AZ5KAWYAQVYwQdIJUg1wAOcBYUEnAYJNIUBnAK9B0whQAUINcADoAX5A6QGDRQFEI0BkAEVWA0UuQdQISRRBAXEA6QF8QMEBZwGxQGcAQlQFRS1B1AZLEkEBdADpAXtA6gGwQGgArkHTAkECSgdEA3wA7QF2QOoBsEBoALFB3gRBAUMBQQZ7AOoBQUQzQOoBsUBoALFB4QBBQgVBA30A8QFuQOsBtEBnALJB2wNBAUIFQwJ9APIBbUDpAbhAZACzQdoGQgJlATIBa0DqAbxAQgFXA2QAdEHbBEIBZgEzAWlA6gGjQJEIYQB2QdoEaQEzAWdA7AGmQI0KYAB2QdoDagE0AUVBP0CsAadAjQ5bNkHBAlcEagE0AUVEPECrAalAjBNMA0c3QdsCagE1AURFOkCsAa1AiBZGBkIBQTtB5gF2AUREOkCsAbBAhSBCZwF2AURFJkCBEm0BsECDM0CBLEGcAWsBNwFDRSBAgQFMA0EIawGnQUQrQYEBZAF3AURFMkBBAkMCQQZMAUQHawG4QMEtQEUsQaUBeQFDQQFCMkBLA0EBUQZqAaZBRytBpQFvAUFKA0MxQGQARX8BQUg7QMErQEgpQaYBewFDRC1AZgBGcgFBSgFHPUDBBEEnQEcpQaYBfAFDRCtAZwBFdgFBTj9AwQNBJ0BIJkGBAWYBewFERShAaABHeAFBRyRBAQJCJ0BHJkGoAXoBRkUmQGoAR34BZUEGJkBKIkGpAXoBR0UlQGoAR34BZkEGJkBKIUGpAXwBRkUkQGwARX4BZkEGKEBKBkEBQjRBagF/AURGIkBrAEZEAUMBdAFoQQYnQE0BRjNBawFgAYNGI0BrAEV7AWpBBydAVDFBVwF0ASEBgkYjQGwARHsBa0EGJ0BCAkwBQzFBbAFhAYNHIEBuAEN6AW1BBiZAQQJMAkgtQWsBYQGERx9uAEF8AW1BBylASgNOAU80QQcBZgFhAYRIHXcAQnMBbkEGKEBKBV4zQQYDSQF7ASMBgkkceABBcgFvQQcnQEkGXjBBCANmAWQBg0gbeABBcQFxQQcnQEIDQQleL0EHBGYBZQGDSBppAfJBCDhAXSxBCARmAWcBgkgZaAHzQQk5QFw+QEEqQIoDZwFnAYFKGGoAR3cBc0EJOkBcBEE4QEEpQIsDZwFzAZdnAERCB3QBdUEIOkBfOUBBIUCBA08CaAFzAZdmAENECXEBd0EHO0BaPkBDPkBUAWgBeABBQQF5ARZlAEJKB24BeUEGO0BbCEEsQEEEQQFEPEBWAWgBfgBBdQEWagBBSQdrAXlBBjpAXQhBKkBDAUgwQEEIYgG1AZZVCVgGaQF6QQU5QF8GQihATyxARgNlAaEAg3ABF1QKWAhmAXtBBjdAYQBDRChATylASQFnAbUBl1MJXAdmAXlBBzRAQQJnAGhAUChASQJmAbQBmVIIXQllAXhBCDNAagBnQFMmQHEBpACDbQEaUAlcAUwCQgFBAXoBOUEJMUBrAGZAUwFBI0BKBWQBpACEbQEZUAlqAEh4ATlBCjBAawBjQFgjQEkFZQGlAIFwARlOCmoASXgBOEELL0BrAGJAWSNASAZlAbgBmEwJQQFpAEFBC3UBOUEKLUBtAGJAWQFBIUBIBWYBuQGZRgNBCV0CSBFEA24BOkEKK0BuAGFAXCFASQNeAkIBZAF8AalAXQVNAksEbQE8QQgrQG8AXl8iQGgARWQBfwGmQG8AQVIBagE8QQknQHIAXWAAYkBnAEVlAWAB5UBtAb1BCSVAcwBcYQBjQGcARWQBYgHjQGsAgWcAwVk9QQokQHMAWmMAZEBmAEVkAWUB4EBsAb5BCAFBHnoAWWIAR0IdZABGZAFoAdxtAIF/AP9BCht8AFZBAWMARUQeYwBGZAFqAcdEDm0AgWABP0EKGn0AVmUAREYeYQBFZgF2AdtgAb9BAgFHGn4AUnIAX2AARWYBdwHcfgBBagDBUyJBRxlgAJJyAGBAXwRnAXkB2mcBQVQkQUcVZACRcgBgQF8FZgF5Adp/AEF8AOZBRRJnAJFzAF9gAEFBAmYBewHYfQFmQUUQaQCQcwBgQGAAQ0ICYgF/AdR/AEF9AOdBRA1sAJBzAGBAYQBCQQFBAUEBQQF+ASECEX8BZ0FDC24AkHQAX2UAQUECYAFlAgFBC2QAgXkA6UFCBnQAj2QAQU4GQhhgAEJGAWABZwILfgFrQUEEdQCPdQBDQxhhAEJGAX8BKAIKfgFrQV0DegBPdQBDRhVhAEFDAUUCfAEpAglhAENCAVcBYQEpQXsAjXYAQ0gTXgFIAUEBQQN7ASoCCGAAQ0MBewEmQVYCZQCMZABBUQNJEl4BRQFHAnsBKwIHXgNFBHgBJ0FSBGYAjGQAQVECShFlAENFAnsBLAIGWwdCCHcBJ0FKC2cAi3YAQkoBQQ5mAENEAnwBLAIGWApBCU8BQwJjASdBRBBnAIt1AENMDGAAQUcCQQFBAUIBfAEsAgdWC0EPRQVDAWUBOkFnAIt1AEJPB2MAQUkCQQFCAXwBLAICQQVVCkIZagE5QWgAiHYAQUEBUQNkAEFKA0EBQwF6AS8CBlQKQxxnAThBaACIQwFzAEJQBWIAQUoCQgJ+ATECBUYFRwxCHWcBNkFpAIhDAnIAQlADYwBBTAJGAXoBMgIEQQFCBEEERCxAZwE2QWoAhUQDcgBETgJiAEJUA3kBMgILRANBLUBCAWUBNUFrAIRFBHAARU4BdABBQwR5ATYCBUQBQQRBMUBkATRBbACDRQVxAERhAIJBB3gBOAIERTdAYwEzQXUAhXIAQ38ATHgBNwIBQgJGN0BiAQFBMEF2AIZxAER9AEFBAkIHeAEiAnhAZAEvQXYAhnIAQ28AQU0BRQRBAngBIwJ2QGYBLUF3AIZzAEVsAEFTBHsBJAJ4QGUBK0F3AIV1AEVpAERMAUUEewEkAnlAZQEiQEk+QPkAg3YARmcARVMDewEkAnlAQQh+AN9LPUDyAQdmAEdTAXsBJAJlQLwA2lA7QOUBAk0HYwBKbgFkAmdAuwDKRwVTO0DlAQdICGMASm0BZAJoQLwAxWMAeUDnAQdHCGAASnABZAJpQL0AwWYAQkEBRC9A6QEGRwheDVcBdwEkAmpArAFBQStA6wEGRwdNAVAKWgF3ASQCa0CsAWtA7QEGRgddDHEBZAJrQKkBQUMpQO8BB0UGXA1xAWMCbECtAWhA8QEHRAZaD3EBYgJtQK0BZ0DuAQFEB0QGVhJxAWACcECsAWZA9AEIRAZUFF0BcgEhAnBAqwFkQPgBCUMETwFEE1wBdAE/AjNAqQFkQPoBCkMDTQVBFFMBRwF0ASACckCpAWNA9wEBQwpTHEYBSQJGAkEBcgE9AjRAqgFhQPkBAUQLRAFMHEUGQQJBAkkBcwE8AjRAgQFpAWBA/wELURlGDUkDcgE8AjNAgQN/AQFJPkChAUxPGEcBVQF0ATwBwV8yQIEDQgFmAX5AowFKQwFMGF0BRwJrATsCMkCDBmQBf0CkAUlRF1wBSAFEA2UBPAHCQwFZM0CCBkEEfgE/QKUBSlAXRgJFBFQBQQhFAX0A+gIyQIECQQVBCHwBPUCiAUFEC04BQRNIA0IEQQFVCmIBOgIxQIEHQgt7ATtAowFBRAtEAUsSSAlCAkoCSwdJAncA+gI2QIEQegE6QKoBSkIDSxJIBkkCTQJEB0gFdQD6AjlAgQ55ATlAqwFLQwFLE0cHYwBBRglXAXsAuwIBQSRAwgR1ATdAqQFBQxBCAkUSRwlfBEUPWQF0AL0CMkDuATVAqwFBQwxFAkcBQgNBCEgEQgRQB0YHQhJaAXEAvAI1QO0BNECvAUxRAUEBQgFBBkcEQgRKBEMBQQFBA0YGQRZZAW8AugI4QO0BMkCyAUpZA0EBSQNBBEsCSgFGAkEcWAFuALkCOkDtATFAsgFKWQFNAkQDQQFbAUQdVgFtALkCO0DtAS9AtAFJZwBCRANjAF1SAkECbAC5Aj1A7AEuQLYBR2cAQkQBQQJmAFpRAm8AuQIhQSgBLUC4AUZnAEJGAmkAWE8CcAC6AiJBJwEsQLkBRWcAQkcBawBWTgRvALoCIkEnAStAuwFBQgFTAXgAQUQBShlECUkBZwC6AiJBJwErQIEBfQFFbACBSxpFBEwBZgC7AiJBJgEsQL0BSUYBYQCCSxtUAmUAvQIgQScBLEC9AUtCBWwAl34AvQIgQSgBK0C/AVFBAnMAQVUWXAFhAL4CP0DoAStAogGPaQBBSgFTAkEXfQC+Aj9A6AErQKkBjWEAQU0BUhFFBmAAQXsAfwI+QOkBKkCtAYhBA0IBQgJGAUcBQgNkAENDCkgFWgJEAXoAYAJ8QOoBKkC1AYFBAUIFQQNCCEcFZwBISQVZAUEBRwF2AGACfEDpAStAvAGDVARpAEhJBmIAQXYAYQJ6QOoBLECwAcR9AEZDAVoBQwF1AGECeUDsAStAogHESQNgAIhbA0IBdABiAnhA7AErQKQBw0gCYgCGQwFyAKICd0DtAS1AtwJCXwF0AGMCdEDwASxAqwHBdQBCdgBCSgFnAGMCc0DxASxAoQJCagDkAnJA8QEsQL8BxEIBWwJqAOQCcUDyASxAiAF2AcFBAUQDWAJyAEF3AGUCcEDyASxAiwF2AcFDB0EBQgFOBGkA5gJuQPIBLUCYAmcB0U4FaADmAm1A8gEuQI0BSgNlAdFPBWgA5wJqQPMBL0CYA2QB0VAFaADVAXECKkDzAS9AlwRjAdJQBWgA1wFvAipA8gEwQJUHegGBRxJBAU0GaADnAmpA8gExQJQHeAGERRJCAk0GYwCBYwBoAmlA8gExQJQHdQGIRRFRCWQA6QJoQPIBMUCSCXUBiEECQhBSCmMA6gJnQPEBMkCRC3MBoEBQCn0AQWUAbAJlQPEBMUCRCUEBcwGiQE4LfgBBZABtAmRA8QEwQI4NdQGkQEwMYgDvAmJA8QEvQI0QcgGBQiVASgx+AEFhAEFBMgJ/QLEBLkCOD3ABgUIpQEkMYACBXQRzAn5AsAEtQJAPbwGDQSxARQ5hAPUCe0CxAStAkRBuAbJARA57AIFFNwCBVwFlAbxAsAEpQJMQbwGkQLkAg0Q3AnhAswEnQJQQbwGjQLkAhEQ4AndAswEmQJUPbwGlQKAA+AJ3QLQBJECXDm4BpkCgAPgCd0C1ASFAmQ5tAahAvwC4AndAtQEhQJkNbgGrQL0AQV44AnZAtwE+QFsNawGvQLsAuAJ2QLcBPkBbDVgBbgF1QLkAuAJ1QLkBPUBaDWUBuECsAEJrAHgCdEC6AT5AWQ1TAW0BfUCsAEJFAWQAeQJyQLwBPUBYDlMCagFgQOwAQmkAeQJyQL0BPEBYDX8BYUDuAEJnAHgCc0C9ATxAVw57AUFBI0DvAEJmAHgCcUCgAXtAVw18AWZA8ABBZQB4AnFAoAF8QFYNewFqQPMAuAJpQKgBfEBXDHwBaUDzALcCaUCpAXxAVwx8AWlA8wC4AmdAqgF8QFcLfAFrQPIAtwJlQK0BfEBXC3wBbUDwALcCY0CvAXtAWAt8AW1A8AC3AmJAsQF5QFoJfQFvQO4AuAJgQLIBdkBeB38BbkDuALcCfkB1AXRAYgBCYgGwQOwAtwJ/QHQBc0BkAcFDLkDtALcCf0B1AXJAZQHCQS9A7AC3An9AdQFzQGYB8EDsALcCf0B1AXNAZgHwQOwAtgJgQLUBckBnAfBA7AC2AmBAtgFxQGgB8EDrALYCYEC3AXBAaAHvQOwAtgJgQLgBbkBpAfBA6wC1AmBAugFtQGoB70DrALUCfkB9AWpAbAHvQOsAtQJ+QH0BaUBuAe1A7AC1An1AfwFoQG4B7UDsALUCfEBgAadAbwHtQOwAtAJ6QEIBYAGmQHAB7EDtALQCekBkAaVAcQHrQO0AtAJ5QEECYgGkQHIB60DtALQCeEBCAWQBokB0AepA7QC1AndAaAGfdgHlQEk8QG0AtQJ3QGgBnncB4kBQN0BuALUCZUBBEGkBnXgB3FkzQG8AtAJ3QGgBnXkB2lsyQHAAtAJ2QGkBm3sB2F4IQSdAcQC0AnVAawGZewHYYABGQiZAcgC0AnRAbAGVfgHQRAJBAWIAREInQHIAswJnQEEMbQGBQQhpAg1tAENDJkBzALMCZ0BECHEBg28CCW8AQkQBQiNAcwCzAmlAbwPFdgBCQiNAYACBUjICa0BtBGJAYQCDUDECbEBpBEFEIEBjAIJQMQJsQGgEQUceYwCDTzECbkBuBF5lAIFPMAJvQG8EXWUAgUIBTDACbkBvBF5mAINMLwJvQHAEXWYAhEsvAm5AcgRYQQFpAIRDA0QvAm1AdgRJQgdtAIpFLwJrQHwEREQEbwCKRS8CZ0BqBIFwAIlGMAJffwUKSC8CYEBgBUhJLwJgQGoEgUoBbQCFSS4CYEBkBUVJLgJhQGMFREouAllCBW0EhEUCZACCRgNLLgJZdQSKYwCHQQNMLgJCQRZ1BIpjAIZRLQJCQxV2BIhjAIdRLQJCQhdCAXIEiGIAh1ItAkFDFkICcgSIYQCHUy0CQkIYdQSFQQFgAIdUMAJXeASDYQCIVQkCZQJWewUIQgFUMAJWeQUJWCwCQkIWeAUJWSoCQUEEQRR3BQtZLQJBQRR4BQtaLAJVeQUMWioCREERegUMWioCQkETewUBQQdcKQJBQRV/BQNeLQJVaQJBcQLBYgBtAlh7BW0CWHsFagJBRBV8BWkCWn0FaQJBQhVjAwF7AmkCREESZQMBegJpAldkAwN5AmkCQ0ESYQWqAkFBEWMFqwJBQQ9kBasCUH0FAWcAbAJPZQWuAk5YA0EEZAVqAkFBAUICQQpWAUECQQNmBWsCQUEQYwWtAkRDBUEBZQWvAkFBA0IBQQZiBa8CR0IFYwWvAkNBA0QFYQWxAkFBAkECQQdgBbUCQUEBQQFBB3UAgmcE9QJScgCBZgT2AkJBBEEDfwV6AkFBAmIFoAKBfwVgCCAIIAggCCAIIAggCCAIIAggCCAIIAggCD4CwWEFIAggCCAIOQKCZQV2AoFpBWAIPwKBYAV6AoRCAX8FNwKDQQJjBW4CgUQGQgJjBWoCgkUEQQFBAUQBYgVrAoFBBm0FagKHcwOBewGkAoFFBm0Dg2AB6AKHaAKFZwECWQV9AWUChkECQgFBAX4CT38AzU8KbgBLQgN9AOMCgUEFQwFhApRvAIFQB0IEQQhCF0gOWAFDBUgccwD9AkJEBWMCgUQQdwCxQJMPRiVAQgJnAPwCQkIHfQJCRhxmALZAgwtCJ0C5AEFrAHwCQUICQQR8AkVBAUEwQHAAcEFCBGAA4QKFdgJqQJ0/QX4AogKFcQJvQJkkQYkBRwFqAKECh0IBcwIDUzJAmS9BgQNDA2gAswJGSAtxAgNRNUCXP0GkALECQUIGQxFBAW4CBk0zQJYrQfsAagJBSQdCEX8Bgm8AS0ECRDVAjQFEMEH5AGoCQkkHQhJzAUFgAEFlAEJPE0ExQI86QfcAdgJHQhF+AQFHAlABQwFICEYPQgJHA0QBTjJAxwFBPEHDA3AAaAJGSgVDEHoBAkEDRwNQLUBFCkg2QMg/QcIQYwBwAk5CEnEBA0QFVCBBiDRCIQBsAlJCEWwBCkMUQiFBijhCAQFbIQHCQwNDA3sAREIBRQhEDnEBP0GJPUIaIQHLQQNkAIJCBUURbQE/QYQBQj5CHDEBwkgDdABHSBF/AMFKI0HDP0IfOgGDXwJCBWQARFEWZAEmQcM4QgEJXTYBA2MAkkEOQQpCA0wBQQRJBEEBRxtCAX8A6kQkAHYBBmAAgkctQEcMRQFDJUByAMFLJEQBAmgAegEFRAdCAUYCRANiAHJA8wDCUT9D6wBpAQFKAU4EUgNGBFozQPIAwUkDQiJEKgB/AMJVAVITRgRdKUDBA30A4kQDAW0AfADoQKIAZkD/AONEMgBxAO9AwStA4AEhRDMAZQDiQfQA80QyAHoAgUIBQiBB9AD6RDIAeACDQzxBswDiRHEAdwCCSSJBpQEmRHEAfgBCQwZQAUgkQb0A7kRvAH4AVEg0QbAA80RICV49AHtBhxFoAIZeN0RtAGgAqkGCC3UAj1c4REMCQQRkAGQArkGFDVgFcABSVjJEQQxBAmUAbgBGUi9BogBHcwBTVzFEdABtAEtYKUGDAVcHQwNvAFVTB0s/RDcAcgBJXDFBjQRGBWwAVl0CSDpEOQBoAIJQK0GeAk0EVxdlAEFSLUQ3AHQAtEGaAk0FURhpAHtEPQB4ALJBiwJRAkMJTw5oAG5EdwBvAK9B8QCHQTJEdwBuAEZPIUImAKBEtgBqALtB4gCnRLIAfgBBSjxB5wBRSCxErwBtAKNCExlEK0SGBWoAaACnQg89ROUAVwhhAHJCCCVFIQBfE0QDQytHWSwAZkeOLAByR4IYWDBHsUBQP0dgSCBIIEggSCBIIEggSCBIIEggSCBIIEggSCBIA==' },
  patch: { w: 512, h: 512, km: 3, proj: 'aeqd', rle: 'zAIFHFEIIRAFKA1UHQgFzAEl0AMFMPkBCuUCzAIFHFEEDQQFCAkQCSQJOAkYBQQRDBXAASHMAwU44QTMAgUcSQwNDAUECRAJHA0UFSQFBAkYIcQBFcwDBTz9AQbhAvACQQgFDAUwCQQFFAkQHSANBAUQEQwJzAENoAMFIA0MDSDlBNgCDQxZOA0MDRQdGAUEGQwNjAVVCPUE0AIZCF1IERghECkECZAF8QQGXcwCBQwJEF0IBTwJICEIDQQhmAXlBA5hzAIFKGU8CRRlmAXRBdACBSRlPAkURQQZoAXNBfwCYWQ9BBGUBAWMAc0F+AJpaDUEDfQDMYQBzQWAA2FsLQgJ7AM9BAV8zQXkAgkUYXAtBAnYA1GAAQkGxQXkAgkQBQRddA0MGcwDBRJNEAVsBQoJGqUF+AIJCFmgAQV4CcQCCRJVFAVkBQoFFq0F+AIFDFWkAQlsDcACdRgFXAkesQWAA1mgAgm4AgUKcRwFWAUauQXkAgUECQhVDA1QCagBBQgJuAKFARgFVAUavQXoAoUBSBGwAQUMFZgCjQFsEskF5AKJAQgFOBmcAQUECQQFDBGQApUBaAUOzQXgAqEBOBGkARUMDfgBrQFkBRLNBeACHQRpBBk0CQQJqAERBA34AbEBYAUSyQIGhQP8ApEBpAEdJBkGBfgBuQFYBQ7RAgaFA/QCnQEUFXgNDA0IBQwdBgX0Ab0BVBKZBQo99AKJAQoRDBl4DQQFEA0QIfABwQFQFpkFBkHwAskBcAUIGQgRECXoAckBQAUW4QXwAskBbAUINQQ14AHVASQVEukF9ALFAXQ5BB0UCdgBgQIa8QWAA7kBaGEYBdgBiQIS9QWAA7UBYBUEQQQNHAXYAY0CCvkF4AIFHHUKNWRdCAn0AZECBsUBBrEE8AIJCHkGMWRl7AEJBOEDBrEE8AKJAQYtQCUEadQB/QMScQa1A/QCqQFIlQEEBcQBgQQKfQa1A/QCpQFEBQSdARQFBAmUAZkEBq0E+AKhAUihAQQhhAGpBAatBNwCBRilATytAQQhdLkECqUE2AINKJUBCBUQ5QFgyQQGpQT0AQkMDQgFNBUcDQStARTJAQQFBAUEBVDRBAapBNgBEQwFXM0BBikIzQEEBQwFPI0J0AJJCHkGNQTRAQQFDAUw1QQGDQatBNwBSQgFIEkIhQMECQQNJN0EBr0ErAEJJE0oUQSJAwQZGOkEBrkEmAEFNFUoUQSJAwQlBPEEBrkEPA0IGRQRRFkkVQj9AgQtBIUFCp0EJBmYAVUkWQSlAgZRBA0UEQjxBBKlBCQFpAFhDAkQVQSpAQZ1ClUkCRTlBAYFDqUEaBEkFRhlCBEMgQIG2QE8sQMKrQEGBQapBBAFSCEGORBlCBkEWQSlAQbdATixAwq5AQYFDpUEDAVAKQo9DF0YcQSJAwwFHLkDBsEBBp0ECAU4eQxdGHkEaQYtBvkBFKEJPIEBDGUMEQRxBGEGKQrxAQQJEL0DBuEFCTCJAQhpCOkBBrUCCKEJCTCNARiFBQixAwblBQUwlQEQCQT9BASdCQUwlQEQlQYGkQgFLKEBBMUDBhUGvQIGjQgo8QQKEQYFBsUKIAUO6QQGGQqtAQaVCRwFEoUFDqkBBpUJFAUahQUSpQEGlQkICSKNBQqhAQqVCREiCQr9BAbBChUaCQbJDxUaJQatDxUaIQqpBgbtCAYRFSYJBrkGBrUIBkkVMrkGBrUIBkkVBgUmvQYG5QgGGSEewQYGgQkhHsUPHSLFDwkGDSbZDArlAgk2xQ8JNsUPCTadDgqhAQkuEQ6JDgqhAQkmIQaxDwki2Q8JGuEPCRI1BqkNBoUCDu0NDv0BDvkNBvkBCQYtDr0PDQodCskPGQYVBs0PHQYNBtEPIQ7VD4EPBn2FAwb1BgaBBQZ9gQMK/QYS7QWZCgblBbEJBm0G3QWxCQbNBrUJBskG4QUG0QMGyQaBENkFBi0G9QmdBQYpBrUKyQUGtQrNBQaxCoEQgRCBEIEQgRCBEIEQgRCBEIEQvQYGwQmBELkGBsUJgRCBEIEQgRCBENUJBqkG1QkGqQbVCQapBtEJBq0G0QkGrQaxDQbNAq0NCs0CgRCBEMkGBrUJgRCBEIEQgRDJCga1BYEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEMEPCjnFDwY5gRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQ7QkKjQaBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCtBgbRCa0GBtEJrQYG0QmtBgaZBga1A60GBpkGBrUDrQYG0QmtCg7JBYEQgRCBEIEQgRCBEIEQgRCBEIEQsQoGzQWBEIEQgRCBEIEQgRCBEKUMCtUDoQwK2QORCAYJCt0HgRCBEJkGBuUJmQYG5QmdBgbhCZ0GCt0JoQYK2QmpBgbVCYEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRCBEIEQgRD5AwaFDIEQ+QMGhQz5AwYRBvEL+QMGEQbxC4kEBvULqQIK2QEG9QuxAgbVAQZxBoELnQIKEQbRAQZtDmUGlQqhAg4JBtEBBmkSZQaVCqECDgkOtQIKaQYZBqUCCtEHtQIWnQMGGQahAg7RB7kCGpUDBr0CCtUHvQIajQMGwQIK1QfFAhLRBQbZB8kCFsUFCtkHyQIenQ3NAh65BQbdB9ECBgUGBQbBBQr9AgrRBKkLBtUEqQsG1QSBEPEBBo0O8QEGjQ71AQaJDvkBCoEOZQaVAQ75DV0KgQEGIQq9DQYxWQqFAQbpDQYtTQaVAQaZDkUSkQEG7Q0GKUES3QEOyQ09EgkKfQqhDjUSkQESnQ4xEqEBCgUGkQ4tDskPKQbVD4EQgRCBEIEQgRCNAQYdCvUHCtEGkQEGEQr9BxLJBpUBCokIEs0GnQkazQYVBoEJGtEGDR7tCAYFCt0GMt0IEuUGOs0IFukGEhEexQgS8QYFCikKvQgS+QbpCBqBB90IHokH3QgajQeBEIEQmQYS2QmBEIEQgRCBEIEQgRCBEIEQ9QEKhQ7xAQo5Bs0N7QEKNQbVDe0BBjkG1Q3tAQY5BtUN6QEKJQYNCtUN5QEOFQoZBtkN4QEKHQYZCtkN2QEOIQYRCuEN2QEKoQ7dAQZJBtUN3QEGNQYVBtEN3QEGMQbtDdkBBlUGzQ2BEN0BBuUBBrkM9QIGTQa5DPUCBkkKuQz1AgZFCr0M9QIGRQbBDO0CDkEGxQy1AwrFDLEDCv0BCCEInQqtAwr9ARQZDJkKpQMS+QEkCRSVCqUDEv0BIAUckQqpAw75AUSRCqUDFuUBVJEKoQMa4QFcjQqlAwYFCrkBBCFclQqxAwa1AQwVaJEK3QQIBQQVXKUK2QQQDWyhCtUECAUEBXCpCtUEhAGpCtUECAV4qQrVBIQBqQrRBIwBpQrJBJABqQrJBAQFkAFJDM0J0QSMAU0UxQnRBIwBSRzBCdEEBAWIAUUgvQnZBIgBRSS5CdkEiAFFHAkEtQnZBIgBRRwJCLEJ2QSUATUICRARBK0J3QSEAT0IDQgZDKUJ3QQEBXw9DAkEGRShCeUEgAE1FAUIGRSdCe0EfDEUBQwZEJ0J8QR8IQQJGAUUEQydCe0EhAEpGAkQFQyZCekEiAEdKAUUDRCZCeEEBAWEAQUEGRwFBAkwmQnpBIQBBQQRJBEgBQyZCdEECAmUARUgESydCdEEDAWYAQ0kESydCdEEsAEJJA0YBRCdCdEE3AENGAkMnQnRBNwBDRgNCJ0J0QTgAQkgCQSdCcEEDgXgAQkkBQSdCcEEDgXcAQ0snQnVARDdAg4F0AEFCAUECRgFEJkJzQEk0QIKCdwBBQgJGAUMmQnFATTZApwClQm9AUTRAtwBCTAFCJEJuQFMCQTBAuQBBSwJCI0JuQFcvQLkAQUsBQQFCIkJtQFkuQLUAQUQBSwFBAUIhQm1AWi1ApgCCQyFCbEBcLUCmAINCIEJpQGEAa0CkAIFCA0I/QihAYwBqQL4AQUIBRgNCPkIoQGQAaUCgAIJIAkI9QidAZgBoQKEAgUgDQjxCJkBpAGdAvABBTQFFOkIlQGsAZkCnAIJFAUI5QiVAbABBQiNAvgBBSQFBBkM2QiRAcQBjQKgAoEJjQHUAYECoAKBCYUB4AGBApwCgQl19AGBAvgBBSD9CEkUDYQCgQL4AQUQBQj9CEWoAoUC9AEFEAkI+QYK+QE9tAKFAvQBCQwJCPUILcQCiQKAAgUECQjxCCXMAo0C9AEFIO0IIdQClQLsAQUUBQjpCCHUApkC6AEJFAUE6QgRBAXcAqEC5AEJEAkE5QgN6AKlAugBBRAJBAUK1QgN6AKpAowCBQbRCAnsAq0CiALZCPQCsQKMAtEI9AK1AugBBRgJBBEGtQj0ArkChAIFBMkI9AK9AowCDQa1CPQCwQKUArkI9ALJApACtQj0As0C+AEFDAUEcQ61B/QC1QIEBYQCcQq1B/gC3QL8AbEI/ALdAvgBsQiAA9kC+AGxCIAD2QL8ASkM+QeEA9kC/AENJPkHhAPZAoACEQQRFO0HiAPVArwC6QeIA9kChAIJON0HiAPZApACBTzRB4gD2QKQAg0MBTDFB4gD3QKUAgkIJRTBB4gD3QKkAi0QvQeMA9kCpAIxDL0HiAOlAQq1AagCJRi1B7gCCUilARKtAeQCtQeIAgkoBUylAQ6xAagCCTixB4gCDXSpAQ6xAZQCFQQJNK0HiAINcOkCnAIdOKUHhAIRbPECpAJBEJ0HhAIRcO0C+AKZB4QCEXAFENkCsAIJRJUHgAIVjAHRAvABFYABjQeEAhGMAdEC8AERWAUwhQeEAhFgCSTRAtgCHRSJB4QCDUgNBAkECSTVAuQBBUANHAkQFQyFB+gBEQgRSCUg2QKwAjEQERD9BuQBGQQRSA0EBQQFMNECsAIdCBUQDQz9BtwBNWQFNMkCgAMVBPUGzAFBqAHFAoADZQahBsgBSaQBxQKMA10GnQa8AVWoAcECmAMFBAUE4Qa4AVlABWTFAuwCCTRBBpkGtAFhPAVsvQKUAgUgDSwFBBEk2Qa4AV2sAb0CtAIFBAVIDRQFCOEEBu0BtAFhrAHBApQDBRzhBAbpAbABZbQBuQK8A8UGqAFttAG9ArwDwQaoAQUEZbQBVQblAcgDtQasAWm0AcECxAO1BrABZbQBxQLAA7UGtAFhqAHVAsQDrQakAXGsAQ0MuQLIA6kGqAFtkAEJGAUcsQLMAx0EgQaoAW2UAQU8sQLMAwkUgQaoAW3cAa0CzAMFBA0EgQasAWngAbEC0AONBrABZagBBTytAtgDgQa0AWHoAa0C2ANNBrEFuAFd7AGtAtgD/QW0AV3wAbEC2AMFCBkKBQYJCrUFsAFd+AGxAuQDGR5VCrUDBqEBrAFd/AG1AuADIRZdCq0DBqEBqAFdgAIxDv0B4AMdGmEGzQSoAQ0ISYQCLQ6JAtgDHRpdBs0EvAFFiALFAtwDGRpdDsEEvAFFjALBAuADHRJhBsUEuAFJmAK1AuADJQoRBk0GxQS4AUWgArUC4AM5BpUFtAFJpAK1AuADzQWwAU2oAr0C1APBBQYJsAEFBEWsAsUCyAOdBAatAbgBRbQCvQLIA6EEBqkByAE1tALFAsgDoQQGoQHEATm4AtkCIAUYHeQCuQW4AUG8Au0CBhEOKeQCBQipBbgBQbwC2QIKBQYZEin0AqEFuAE5xAKJAwYt/AKZBbgBPcQCtQP4Ap0FvAE5yAKxA/gCnQXEASnYAqkD+AKdBcwBIdwCnQOAA50F1AEZ4AKVA4QDnQXYAQ3sAo0DiAOdBdgBDfACgQOQA50F4AEJ7AL9ApQDnQXYBPUCjAOpBdwE8QKUA6EF3ATxApQDoQXkBOkCkAOlBeABBYgD5QKIA6kF3AENDAn8AtkCiAOZAwqJAtwBDQwFBAWAA9kC/AL1AgYlDtUBBi3cARmQA9ECCgX0AvECCi0K0QEKKXgJVCWMA9UCCgXwAvUCBrUCyAExBAmEA+UC6AL5BAwpcAVQNQQNhAMZCM0C6ALtBAwpcAVMSYQDDRzNAuAC6QQYCQgR' },
  danube: [48.0935,8.1792,47.9342,8.4553,47.9491,8.5309,47.9171,8.6143,47.9382,8.7644,48.0406,8.8948,48.0126,8.9146,48.0233,8.9568,48.0909,9.0501,48.0731,9.3771,48.2454,9.5527,48.2396,9.6967,48.3279,9.9158,48.4378,10.0462,48.4982,10.3701,48.5704,10.4296,48.6009,10.5708,48.7158,10.8056,48.7474,11.3803,48.7742,11.4406,48.782,11.6482,48.8347,11.7494,48.8966,11.7935,48.9344,12.0213,48.9598,11.9982,48.994,12.0396,49.0275,12.033,49.0064,12.1906,49.0218,12.2651,49.0002,12.3489,48.9722,12.3285,48.9654,12.465,48.9449,12.527,48.9197,12.5134,48.9177,12.5537,48.904,12.5408,48.8902,12.5754,48.9091,12.6543,48.8799,12.7482,48.8357,12.7702,48.8282,12.8213,48.8494,12.8622,48.8357,12.955,48.7674,13.0274,48.7249,13.0107,48.7192,13.0833,48.6743,13.1155,48.6092,13.2595,48.5656,13.6238,48.5091,13.7461,48.4679,13.8012,48.4588,13.8716,48.4274,13.9413,48.4217,13.9999,48.3385,14.0375,48.3248,14.0624,48.3229,14.1167,48.3354,14.1682,48.3115,14.278,48.3279,14.3078,48.2938,14.3427,48.2663,14.3959,48.2454,14.4592,48.2401,14.582,48.197,14.6374,48.1823,14.6753,48.2055,14.8185,48.2369,14.8618,48.2438,14.9294,48.2369,14.9526,48.2091,14.9878,48.2,15.0512,48.1831,15.0877,48.1868,15.1043,48.212,15.1337,48.2181,15.155,48.2255,15.2407,48.244,15.3237,48.2585,15.3565,48.2808,15.384,48.3067,15.3979,48.3662,15.4121,48.388,15.4292,48.4234,15.4894,48.4244,15.5087,48.414,15.5247,48.4272,15.6084,48.4178,15.7101,48.4029,15.7631,48.409,15.8112,48.4044,15.8564,48.3724,15.9118,48.3634,15.9457,48.3593,16.0942,48.3698,16.2089,48.3837,16.2549,48.386,16.283,48.385,16.2974,48.3817,16.3107,48.3749,16.3211,48.3296,16.3521,48.2808,16.3716,48.2508,16.3933,48.2273,16.4187,48.1846,16.4871,48.1551,16.5496,48.1433,16.5864,48.129,16.7497,48.1369,16.8647,48.1553,16.9141,48.1567,16.947,48.1772,16.9607,48.1774,16.9876,48.1526,17.032,48.1436,17.0563,48.1448,17.1327,48.1362,17.1519,48.108,17.1462,48.0857,17.1579,48.0699,17.1802,48.0413,17.2429,48.0281,17.2565,48.0093,17.2617,47.999,17.3374,47.9815,17.3691,47.8829,17.4815,47.8724,17.5261,47.8298,17.572,47.8345,17.6038,47.8295,17.6186,47.7894,17.676,47.7657,17.7415,47.7503,17.8252,47.7627,18.1122,47.7542,18.2354,47.777,18.3473,47.7932,18.552,47.7782,18.6924,47.8266,18.7898,47.8238,18.8981,47.8028,18.9279,47.829,19.0138,47.8265,19.0632,47.8028,19.1069,47.7364,19.1283,47.6541,19.112,47.5404,19.0545,47.4685,19.0623,47.4125,19.0364,47.3795,18.9744,47.3285,18.935,47.169,18.8789,47.0903,18.8969,47.0332,18.968,47.0053,18.9544,46.9173,18.9666,46.8772,18.9309,46.8353,18.926,46.7757,18.9848,46.7085,19.0017,46.6562,18.9529,46.6149,18.8582,46.4988,18.9202,46.3784,18.8923,46.1953,18.915,46.173,18.9036,46.1835,18.8723,46.0185,18.6917,45.8955,18.8315,45.8098,18.8482,45.7652,18.8997,45.7069,18.9168,45.6833,18.9621,45.5733,18.9031,45.5393,18.9413,45.5676,19.0176,45.5119,19.1057,45.4919,19.0766,45.4989,19.009,45.4556,19.0025,45.4226,19.0368,45.3952,18.9754,45.3795,18.9883,45.3503,19.0913,45.2984,19.1243,45.2485,19.3627,45.2669,19.5296,45.2279,19.5986,45.2467,19.6985,45.2279,19.8108,45.2823,19.8809,45.1898,19.9856,45.1755,20.2224,45.0731,20.3459,45.0345,20.3569,44.9775,20.2907,44.9344,20.3189,44.8403,20.4551,44.8494,20.6364,44.7652,20.6333,44.6684,20.7637,44.6727,20.8832,44.8267,21.3601,44.7851,21.4116,44.7779,21.5776,44.6879,21.6557,44.6988,21.855,44.6588,21.9938,44.522,22.0864,44.5012,22.1477,44.6776,22.3045,44.7304,22.4684,44.5831,22.7648,44.5421,22.6995,44.5657,22.5798,44.512,22.5479,44.5,22.4836,44.3753,22.5222,44.3055,22.6811,44.2292,22.6901,44.0933,23.0305,44.0318,23.0225,43.9947,22.8854,43.8972,22.85,43.8398,22.8882,43.8808,23.4841,43.7532,24.1589,43.8027,24.4657,43.744,24.7051,43.7121,25.2107,43.6503,25.4026,43.7322,25.7805,43.9991,26.1157,44.0528,26.31,44.1773,27.0269,44.1209,27.2262,44.134,27.4448,44.2804,27.9673,44.4577,28.1088,44.5318,28.0069,44.6369,28.0305,44.8128,27.8147,45.402,28.0344,45.4523,28.2371,45.3127,28.3526,45.2307,28.747],
  neusiedl: [47.8403,16.8001,47.8045,16.7688,47.7808,16.7525,47.7698,16.7461,47.7388,16.7372,47.7114,16.7412,47.712,16.7619,47.7181,16.7819,47.7042,16.8008,47.6884,16.8062,47.6784,16.8004,47.6737,16.7937,47.682,16.7807,47.6841,16.7676,47.6904,16.7444,47.7154,16.7295,47.7382,16.7178,47.7418,16.705,47.7248,16.7068,47.713,16.7011,47.7251,16.6904,47.7434,16.695,47.7501,16.7074,47.7571,16.7111,47.7643,16.7031,47.7886,16.7022,47.8175,16.7135,47.8367,16.7241,47.8665,16.7286,47.8838,16.7335,47.9023,16.747,47.9221,16.7725,47.9318,16.8071,47.9367,16.8372,47.9293,16.8511,47.9078,16.8496,47.8804,16.8394,47.861,16.8237,47.8525,16.815,47.8403,16.8001],
  alps: [46.4316,15.3148,46.3059,14.9011,46.4153,14.0529,46.4072,13.7157,46.3416,13.3997,45.864,11.6028,45.5621,11.2129,45.9152,9.3219,45.93,8.7683,45.8074,8.3152,45.4186,7.6541,45.1949,7.4683,44.9049,7.4118,44.3089,7.5374,44.0794,7.5103,43.9058,7.2966,43.7248,6.778,43.6658,6.4005,43.6701,6.0553,43.7643,5.7241,43.975,5.3884,44.3085,5.1727,44.6982,5.157,45.3156,5.3884,45.7943,5.7903,46.4177,6.5155,47.0089,7.4346,47.2675,8.0111,47.5837,9.0776,47.968,11.1181,48.0898,15.1152,48.1549,15.8263,48.0038,16.146,47.8495,16.1618,47.5595,16.0123,47.1279,15.3264,46.6469,15.3733,46.4316,15.3148],
};
// a mask's values, row by row from the north (decoded once per call: keep the result)
function geoMask(m) {
  const b = atob(m.rle), out = new Uint8Array(m.w * m.h);
  let o = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length; i++) {
    const c = b.charCodeAt(i);
    v += (c & 127) * sh;
    if (c & 128) { sh *= 128; continue; }
    const n = Math.floor(v / 4), x = v % 4;
    if (x) out.fill(x, o, o + n);
    o += n; v = 0; sh = 1;
  }
  return out;
}
// a point on the unit sphere in the globe's frame
function geoUnit(lat, lon) {
  const p = lat * Math.PI / 180, l = lon * Math.PI / 180;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
}
// [east, north] km on the plane about GEO.ref (azimuthal equidistant, the Earth's radius from FACTS size_earth)
function geoLocal(lat, lon) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, p = lat * d, dl = (lon - GEO.ref[1]) * d;
  const c = Math.acos(Math.max(-1, Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl))));
  const k = c < 1e-12 ? 1 : c / Math.sin(c);
  return [Rk * k * Math.cos(p) * Math.sin(dl), Rk * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl))];
}
// the inverse: lat, lon of a point [east, north] km on that plane
function geoLatLon(e, n) {
  const Rk = ZF('size_earth') / 2000, d = Math.PI / 180, p0 = GEO.ref[0] * d, c = Math.hypot(e, n) / Rk;
  if (c < 1e-12) return [GEO.ref[0], GEO.ref[1]];
  const p = Math.asin(Math.cos(c) * Math.sin(p0) + n * Math.sin(c) * Math.cos(p0) / (c * Rk));
  const l = Math.atan2(e * Math.sin(c), c * Rk * Math.cos(p0) * Math.cos(c) - n * Math.sin(p0) * Math.sin(c));
  return [p / d, GEO.ref[1] + l / d];
}

// The Earth (WP3; src/SPEC.md sections 2 to 5): the whole night Earth with Europe at dusk, seen straight down on Vienna.
// Its frame is geodata.js's: Earth-centred, one unit the Earth's radius (L = log10 size_earth: the unit ball's width),
// +y the north pole, +z longitude 0, +x 90 E. Its child, the region, sits under Vienna (GEO.ref): the region's +y is the
// local up there, -z north, +x east, and the region's ground lies DGEO.gy of its units over the region's origin.
// What it draws (each focus-relative, float32; only the ground writes depth, pushed back: DGEO_OFFSET):
//   the atmosphere  a thin blue rim, gold along the dusk line (only while the whole Earth is in view, Z >= 6.3)
//   the ground      a sphere as a polar grid about Vienna (rings finer towards it), coloured by one shader shared with the
//                   region's ground (dgeoGroundMat): ocean, land from Natural Earth's mask, the Alps lit last, the night
//                   side dark; a slow noise in km about the focus, each octave weighted by its size on screen
//   the lights      every airport of the airports story (lbi's web.js) and the named places as glowing discs of a true
//                   size on the ground (illustrative), lit only on the night side; under 1.5 px a disc keeps 1.5 px and
//                   its light is spread over it (a city's light is far brighter than the ground: under a pixel it
//                   is drawn up to 11 times the glow of a large one; never a pop)
// The region (region.js) draws the same ground and lights, finer, from Z 5.95 in: the same shader, the same data and the
// same colours, so the swap is not seen (test J). The globe stops drawing below Z 5.9.
// Shared with region.js (pasted right after this file): DGEO, the dgeo* helpers and the shaders.

const DGEO = {
  gy: 0.8,        // the region's ground over the region's origin (region units: its ball's centre lies under Vienna, test D)
  cityGy: 0.8,    // the city's ground over the city's origin (city units): region.js puts the city's origin that far under
                  // GEO.ref's ground, the city's axes the region's (x east, y up, -z north); dgeoCity gives a place there
  sunEl: 1.5, sunAz: 240,   // the sun seen from GEO.ref: degrees over the horizon, its azimuth from north (ours: dusk, the
                            // last sun on the park while the lights come on to the east)
  swap: 5.95,     // Z where the region's ground and lights take over from the globe's (the same pixels within 1 px)
  globeMin: 5.9,  // the globe draws for Z >= this (its ground under the region's for 0.05 decades: no seam)
  atmMin: 6.3,    // the atmosphere's rim, only while the Earth's edge can be in view
  vieFade: [-0.3, 0],   // Vienna's own glow hands over to the city's lights: out from f_city 10^-0.3 to 10^0 (Z 4.78 to 4.48)
  // drawing constants (illustrative, not facts of the world: nothing here is read out)
  lightR: [3, 20, 150],   // an airport's glow radius, km: a + b exp(-rank / c) (the airports story's list is by routes)
  placeNear: 50,          // km: an airport this near a named place is drawn as that place's light
  riverGlow: 1.5,         // km: half the width of the river's lit band (its water: half its true width, river_half)
  riverHalf: 0.175,       // km: half the Danube's width at Vienna (about 350 m; drawn, unchecked)
  tex: null, lightList: null,
};

// (geodata.js's geoMask needs atob; the node tests run the sets in a vm without one: this stand-in is used only there)
if (typeof atob !== 'function') {
  globalThis.atob = s => {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let o = '', b = 0, n = 0;
    for (const c of s.replace(/=+$/, '')) { b = (b << 6) | A.indexOf(c); n += 6; if (n >= 8) { n -= 8; o += String.fromCharCode((b >> n) & 255); } }
    return o;
  };
}

// ------------------------------------------------------------------------------------------------- the frame --
// GEO.ref's local axes in the globe's frame (unit vectors): V up, E east, N north
const dgeoAxes = (() => { let a = null; return () => {
  if (a) return a;
  const V = geoUnit(GEO.ref[0], GEO.ref[1]), d = Math.PI / 180, lo = GEO.ref[1] * d, la = GEO.ref[0] * d;
  const E = [Math.cos(lo), 0, -Math.sin(lo)], N = [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)];
  return (a = { V, E, N });
}; })();
const dgeoDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// a unit direction (globe frame) at angle th from GEO.ref, towards azimuth ph (radians from east, counter-clockwise: north
// is pi / 2); with its [east, north] km on geodata's azimuthal equidistant plane (exact on this grid)
function dgeoPolar(th, ph) {
  const { V, E, N } = dgeoAxes(), c = Math.cos(th), s = Math.sin(th), h = [Math.cos(ph), Math.sin(ph)];
  const d = [0, 1, 2].map(i => c * V[i] + s * (h[0] * E[i] + h[1] * N[i]));
  const Rk = ZF('size_earth') / 2000;
  return { d, en: [th * Rk * h[0], th * Rk * h[1]] };
}
// a globe-frame direction in the region's axes (x east, y up, z south)
const dgeoLocal = d => { const { V, E, N } = dgeoAxes(); return [dgeoDot(d, E), dgeoDot(d, V), -dgeoDot(d, N)]; };
// the Earth's radius in region units, and a point on the ground (globe-frame direction d) in the region's frame
const dgeoRe = () => Math.pow(10, ZL('size_earth') - ZL('size_region'));
function dgeoRegion(d) { const l = dgeoLocal(d), Re = dgeoRe(); return [Re * l[0], DGEO.gy - Re + Re * l[1], Re * l[2]]; }
// for the city's builder: a place's [x, y, z] in the city's frame (units of size_city / 2; the ground y = DGEO.cityGy, a
// plane tangent at GEO.ref; x east, -z north), from geodata's local plane
function dgeoCity(lat, lon) { const en = geoLocal(lat, lon), u = ZF('size_city') / 2000; return [en[0] / u, DGEO.cityGy, -en[1] / u]; }
// the sun (globe frame): DGEO.sunEl over GEO.ref's horizon at azimuth DGEO.sunAz
function dgeoSun() {
  const { V, E, N } = dgeoAxes(), d = Math.PI / 180, el = DGEO.sunEl * d, az = DGEO.sunAz * d;
  return [0, 1, 2].map(i => Math.sin(el) * V[i] + Math.cos(el) * (Math.cos(az) * N[i] + Math.sin(az) * E[i]));
}
// km in the content frame from a set's focus-relative units: a mat3 (the set's turn DIVE.Q[key], times its unit in km)
function dgeoKm(THREE, key, unitKm) {
  const q = DIVE.Q[key], m4 = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(q[0], q[1], q[2], q[3]));
  return new THREE.Matrix3().setFromMatrix4(m4).multiplyScalar(unitKm);
}

// ----------------------------------------------------------------------------------------------- the masks --
// The textures (once, shared with the region): the whole Earth (1024 x 512 equirectangular: r land, g the Alps, softened)
// and the patch about Vienna (512 x 512 at 3 km a pixel on the local plane: r land, g lake, b the Alps). Linear filtered,
// no mipmaps; the shader draws the coast where a mask crosses one half.
function dgeoPip(px, py, P) {   // point in polygon (P: [x, y, ...])
  let c = false;
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
    const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function dgeoBlur(a, w, h, ch, r, x0, y0, x1, y1) {   // a box blur of channel ch (stride 4) over a window, twice
  const t = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += a[4 * (y * w + xx) + ch]; n++; } }
      t[y * w + x] = s / n;
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += t[yy * w + x]; n++; } }
      a[4 * (y * w + x) + ch] = Math.round(s / n);
    }
  }
}
function dgeoTexMake(THREE, data, w, h) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}
// in two parts (each a load step of its own): part 0 the whole Earth, part 1 the patch; dgeoTex(THREE) gives both
function dgeoTex(THREE, part) {
  const T = DGEO.tex || (DGEO.tex = { land: null, patch: null, patchKm: GEO.patch.w * GEO.patch.km, landKm: 2 * Math.PI * ZF('size_earth') / 2000 / GEO.land.w });
  const A = GEO.alps;
  if (!T.land && !T.g0 && (part === 0 || part === undefined)) {
    // the whole Earth (in two load steps: the mask and the Alps, then the blur; each under 100 ms, review of the code)
    const L = GEO.land, lm = geoMask(L), W = L.w, H = L.h, g = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) { g[4 * i] = lm[i] ? 255 : 0; g[4 * i + 3] = 255; }
    // the Alps in the equirectangular frame: inside the outline, softened (a few pixels: about 100 km)
    const AP = [];
    for (let i = 0; i < A.length; i += 2) AP.push((A[i + 1] + 180) / 360 * W, (90 - A[i]) / 180 * H);
    let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    for (let i = 0; i < AP.length; i += 2) { bx0 = Math.min(bx0, AP[i]); bx1 = Math.max(bx1, AP[i]); by0 = Math.min(by0, AP[i + 1]); by1 = Math.max(by1, AP[i + 1]); }
    const X0 = Math.max(0, Math.floor(bx0) - 6), X1 = Math.min(W, Math.ceil(bx1) + 6), Y0 = Math.max(0, Math.floor(by0) - 6), Y1 = Math.min(H, Math.ceil(by1) + 6);
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (dgeoPip(x + 0.5, y + 0.5, AP)) g[4 * (y * W + x) + 1] = 255;
    T.g0 = { g, W, H, X0, Y0, X1, Y1 };
    if (part === 0) return T;
  }
  if (!T.land && T.g0 && (part === 0 || part === undefined)) {
    const { g, W, H, X0, Y0, X1, Y1 } = T.g0;
    T.g0 = null;
    dgeoBlur(g, W, H, 1, 1, X0, Y0, X1, Y1);
    dgeoBlur(g, W, H, 0, 1, 0, 0, W, H);   // (the coast softened a pixel: its half-line then runs smooth, not in steps)
    T.land = dgeoTexMake(THREE, g, W, H);
  }
  if (!T.patch && (part === 1 || part === undefined)) {
    // the patch: land, lakes, the Alps at 3 km a pixel (softened over about 15 km)
    const P = GEO.patch, pm = geoMask(P), PW = P.w, PH = P.h, p = new Uint8Array(PW * PH * 4), half = PW * P.km / 2;
    for (let i = 0; i < PW * PH; i++) { p[4 * i] = pm[i] >= 1 ? 255 : 0; p[4 * i + 1] = pm[i] === 2 ? 255 : 0; p[4 * i + 3] = 255; }
    const AQ = [];
    for (let i = 0; i < A.length; i += 2) { const en = geoLocal(A[i], A[i + 1]); AQ.push((en[0] + half) / P.km, (half - en[1]) / P.km); }
    let qx0 = PW, qy0 = PH, qx1 = 0, qy1 = 0;
    for (let i = 0; i < AQ.length; i += 2) { qx0 = Math.min(qx0, AQ[i]); qx1 = Math.max(qx1, AQ[i]); qy0 = Math.min(qy0, AQ[i + 1]); qy1 = Math.max(qy1, AQ[i + 1]); }
    for (let y = Math.max(0, Math.floor(qy0)); y < Math.min(PH, Math.ceil(qy1)); y++) for (let x = Math.max(0, Math.floor(qx0)); x < Math.min(PW, Math.ceil(qx1)); x++) if (dgeoPip(x + 0.5, y + 0.5, AQ)) p[4 * (y * PW + x) + 2] = 255;
    dgeoBlur(p, PW, PH, 0, 1, 0, 0, PW, PH); dgeoBlur(p, PW, PH, 1, 1, 0, 0, PW, PH);
    dgeoBlur(p, PW, PH, 2, 3, Math.max(0, Math.floor(qx0) - 8), Math.max(0, Math.floor(qy0) - 8), Math.min(PW, Math.ceil(qx1) + 8), Math.min(PH, Math.ceil(qy1) + 8));
    T.patch = dgeoTexMake(THREE, p, PW, PH);
  }
  return T;
}

// ----------------------------------------------------------------------------------------------- the lights --
// The lights (once, shared): every airport of the airports story (lbi's web.js, its own list: read from its source text,
// nothing of it is run) as a glow about its city, ranked by routes (the list's order), less those within placeNear km of a
// named place (GEO.places), which glow instead; Vienna's from the city's size (size_city), the others from their largest
// airport's. Each: { d (globe direction), r (km), vie (Vienna's) }, sorted by distance from GEO.ref.
function dgeoLights() {
  if (DGEO.lightList) return DGEO.lightList;
  const src = String(DUSE_LBI_WEB().web), m = /function airports\(\)\s*\{\s*return '([A-Za-z0-9+\/]+)'/.exec(src);
  const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', s = m ? m[1] : '';
  const v = k => AL.indexOf(s[k]) * 64 + AL.indexOf(s[k + 1]), n = s.length / 4, Rk = ZF('size_earth') / 2000;
  const [a, b, c] = DGEO.lightR, names = Object.keys(GEO.places), pd = names.map(k => geoUnit(...GEO.places[k])), pr = names.map(() => a);
  const out = [];
  for (let i = 0; i < n; i++) {
    const la = (v(4 * i) - 900) / 10, lo = (v(4 * i + 2) - 1800) / 10, d = geoUnit(la, lo), r = a + b * Math.exp(-i / c);
    let near = -1;
    pd.forEach((q, j) => { if (Math.acos(Math.min(1, dgeoDot(q, d))) * Rk < DGEO.placeNear) near = j; });
    if (near >= 0) { pr[near] = Math.max(pr[near], r); continue; }
    out.push({ d, r, vie: 0 });
  }
  names.forEach((k, j) => out.push({ d: pd[j], r: k === 'Vienna' ? ZF('size_city') / 2000 : pr[j], vie: k === 'Vienna' ? 1 : 0 }));
  const V = dgeoAxes().V;
  for (const o of out) o.th = Math.acos(Math.max(-1, Math.min(1, dgeoDot(o.d, V))));
  out.sort((x, y) => x.th - y.th);
  DGEO.lightList = out;
  return out;
}

// ----------------------------------------------------------------------------------------------- the shaders --
// The grounds write depth, pushed back (src/SPEC.md, section 3: coplanar things use polygonOffset): the lights and the
// river, at their true depth, draw over them, and the atmosphere's far side is hidden. A deeper level's ground at the
// same height draws over the region's ground too; over its river and lights only if it is pulled forward a little.
const DGEO_OFFSET = { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 };
// octaves of value noise (sets/dive.js's diveNoise) about the focus, in km of the content frame, each weighted by its
// wavelength on screen (lo to hi px): the same picture from either set at the same Z. n: the octaves that can weigh,
// log2(hi / lo) + 1 (fewer octaves, less fill: the headset's GPU ran at 90 % on the ground)
const DGEO_OCT = `
float dgOct(vec3 x, float pxkm, float lo, float hi, int n) {
  hi = uDOctHi > 0.0 ? min(hi, uDOctHi) : hi;   // (around you the ground fills the view: its octaves up to dive.js's cap only)
  float k0 = floor(log2(hi / max(pxkm, 1e-9))), s = 0.0, w = 0.0;
  for (int i = 0; i < 9; i++) {
    if (i >= n) break;
    float k = k0 - float(i), lam = exp2(k), px = lam * pxkm;
    float a = smoothstep(lo, 2.0 * lo, px) * (1.0 - smoothstep(0.5 * hi, hi, px));
    // (an octave of weight 0 is not computed: pxkm is a uniform, so the same ones are out for every pixel, no divergent
    // branch, and the picture is the same to the bit. Around you uDOctHi caps hi at 40 px, so three of the region's seven
    // octaves, two of the city's six and one of the lights' five weighed 0 and were computed anyway: the headset's city
    // 1.9 ms a frame faster, the river 0.7 ms (the frame-time round, 3 December 2026, docs/dive-look/README.md))
    if (a > 0.0) { s += a * diveNoise(x / lam + k * 7.31); w += a; }
  }
  return w > 0.0 ? s / w : 0.5;
}
`;
// The ground: ocean, land, lakes, the Alps; day, dusk and night from the sun. aDir: the globe-frame direction (lat, lon,
// light), aEN: km on the local plane (the patch). uWater 1: all water (the lake's own mesh).
const DGEO_GROUND_V = `
attribute vec3 aDir; attribute vec2 aEN;
uniform mat3 uKm; uniform vec3 uSun;
varying vec3 vDir, vKm, vWN, vWV, vWS; varying vec2 vEN;
void main() {
  vDir = aDir; vEN = aEN; vKm = uKm * position;
  // (the limb and the glint, the globe's only, uLimb: the ground's normal, the eye and the sun in the world, so the
  // Earth's edge is where the eye grazes the ground, in either eye)
  vWN = mat3(modelMatrix) * aDir; vWV = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; vWS = mat3(modelMatrix) * uSun;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
// (the Alps' relief, its own text so the bench's switch dive.relief (dive.js dxAb; city.js dgrSw, the grounds that paste
// this shader) can swap it for the earlier way, DGEO_RELIEF_OLD: a patch of rock and snow, no slope on screen; 3 December 2026)
const DGEO_RELIEF = `  // the Alps as relief, not a patch: the mask's edge broken by the same noise, snow only on the highest of it, rock
  // elsewhere, each ridge lit on one side and blue-dark on the other by the noise's slope on screen (no new taps)
  float h = n * 0.45 + fine * 0.55, peak = smoothstep(0.42, 0.72, h), relief = smoothstep(0.25, 0.75, alps + (h - 0.5) * 0.6);
  float rg = clamp(dot(vec2(dFdx(h), dFdy(h)), vec2(-0.6, 0.8)) * 14.0, -1.0, 1.0);
  vec3 rock = mix(vec3(0.07, 0.075, 0.09), vec3(0.30, 0.28, 0.27), dayA), snow = mix(vec3(0.12, 0.11, 0.14), vec3(0.86, 0.80, 0.82), dayA);
  // (valleys keep the land's own colour, ridges rock, the highest snow)
  vec3 alp = mix(mix(landN, landD, day) * 0.85, mix(rock, snow, smoothstep(0.58, 0.8, h)), smoothstep(0.3, 0.6, h)) * mix(vec3(0.6, 0.68, 0.95), vec3(1.2, 1.06, 0.9), 0.5 + 0.5 * rg)
    + vec3(1.0, 0.5, 0.42) * dusk * 0.25 * peak * (0.6 + 0.6 * max(rg, 0.0));
  vec3 col = mix(mix(seaN, seaD, day), mix(landN, landD, day), land);
  col = mix(col, alp, relief * land * 0.9);`;
const DGEO_RELIEF_OLD = `  float peak = smoothstep(0.42, 0.72, n * 0.45 + fine * 0.55), relief = smoothstep(0.2, 0.8, alps);
  vec3 rock = mix(vec3(0.09, 0.085, 0.09), vec3(0.36, 0.33, 0.34), dayA), snow = mix(vec3(0.12, 0.11, 0.14), vec3(0.86, 0.74, 0.76), dayA);
  vec3 col = mix(mix(seaN, seaD, day), mix(landN, landD, day), land);
  col = mix(col, mix(rock, snow, peak * relief) + vec3(1.0, 0.5, 0.42) * dusk * 0.25 * peak, relief * land * 0.9);`;
const DGEO_GROUND_F = `
uniform sampler2D uLand, uPatch;
uniform vec3 uSun;
uniform float uPxKm, uPatchKm, uLandKm, uWater, uLimb;
uniform vec3 uHole;
varying vec3 vDir, vKm, vWN, vWV, vWS; varying vec2 vEN;
${DIVE_OCTAVE}
${DGEO_OCT}
void main() {
  // (the region's cap under the city's ground, opaque and drawn over it: left out, the first thing done, so it costs no
  // fill; uHole: its middle, metres on the plane about Vienna, and half its side, 0 none. The city's copy of this shader
  // has no such uniform: 0, never. The headset's fill, WP9's whole run: the city's start at GPU 97 %)
  if (uHole.z > 0.0 && max(abs(vEN.x * 1000.0 - uHole.x), abs(vEN.y * 1000.0 - uHole.y)) < uHole.z) discard;
  vec3 d = normalize(vDir);
  float lat = asin(clamp(d.y, -1.0, 1.0)), lon = atan(d.x, d.z);
  vec4 g = texture2D(uLand, vec2(lon / 6.2831853 + 0.5, 0.5 - lat / 3.1415927));
  vec2 pu = vec2(0.5 + vEN.x / uPatchKm, 0.5 - vEN.y / uPatchKm);
  float inP = 1.0 - smoothstep(0.44, 0.49, max(abs(pu.x - 0.5), abs(pu.y - 0.5)));
  vec4 p = texture2D(uPatch, clamp(pu, 0.0, 1.0));
  float n = dgOct(vKm, uPxKm, 4.0, 256.0, 7), fine = dgOct(vKm * 1.7 + 3.1, uPxKm, 3.0, 48.0, 5);
  // the coast: the mask's half, softened by its texel on screen, roughened once a texel is several pixels
  float tpx = mix(uLandKm, 3.0, inP) * uPxKm, e = clamp(0.6 / max(tpx, 1e-3), 0.03, 0.5);
  float rough = (n - 0.5) * 0.7 * smoothstep(2.0, 8.0, tpx);
  float land = smoothstep(0.5 - e, 0.5 + e, mix(g.r, p.r, inP) + rough);
  float lake = smoothstep(0.5 - e, 0.5 + e, p.g * inP + rough * 0.6);
  land *= (1.0 - lake) * (1.0 - uWater);
  float sheen = lake * inP;   // (a lake keeps a faint sheen of the dusk sky, as the river does: not a dark blot)
  float alps = mix(g.g, p.b, inP) * land;
  float sd = dot(d, uSun);
  float day = smoothstep(-0.04, 0.32, sd), dayA = smoothstep(-0.07, 0.25, sd + 0.05 * alps);
  float dusk = exp(-(sd - 0.015) * (sd - 0.015) / 0.0025);
  vec3 seaN = vec3(0.025, 0.045, 0.10), seaD = vec3(0.05, 0.15, 0.32);
  // (the night land cool slate, so the lights are the only warm thing on it: the review of the look)
  vec3 landN = vec3(0.07, 0.09, 0.14) * (0.8 + 0.4 * n), landD = mix(vec3(0.15, 0.19, 0.11), vec3(0.24, 0.21, 0.14), n) * (0.85 + 0.3 * fine);
${DGEO_RELIEF}
  col += vec3(0.07, 0.09, 0.14) * sheen * (0.35 + 0.65 * dusk);
  // (the dusk's warmth: faint on the land, the last light on the peaks)
  col += vec3(0.55, 0.28, 0.12) * dusk * mix(0.108, 0.07 + 0.11 * peak * relief, land);
  col *= 0.92 + 0.16 * fine * (1.0 - day * 0.5);
  // the limb: the air glows inwards from the Earth's edge (on the day side blue, gold along the dusk) and the low sun
  // glints on the sea; the globe's only (uLimb, out by the time the region takes over: the swap's pixels are unchanged)
  if (uLimb > 0.0) {
    vec3 wn = normalize(vWN), wv = normalize(vWV);
    float limb = pow(1.0 - max(dot(wn, wv), 0.0), 3.0), gn = pow(max(dot(wn, normalize(normalize(vWS) + wv)), 0.0), 300.0) * (1.0 - land) * day;
    col += (vec3(0.20, 0.42, 0.95) * 0.30 * limb * day + vec3(1.0, 0.5, 0.2) * 0.12 * limb * dusk + vec3(1.0, 0.78, 0.55) * 0.18 * gn) * uLimb;
  }
  gl_FragColor = vec4(col, 1.0);
}`;
function dgeoGroundMat(K, set, unitKm) {
  const { THREE } = K, T = dgeoTex(THREE), S = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: { uLand: { value: T.land }, uPatch: { value: T.patch }, uSun: { value: new THREE.Vector3(S[0], S[1], S[2]) },
      uPxKm: { value: 1 }, uPatchKm: { value: T.patchKm }, uLandKm: { value: T.landKm }, uWater: { value: 0 },
      uKm: { value: dgeoKm(THREE, set.key, unitKm) }, uHole: { value: new THREE.Vector3() }, uLimb: { value: 0 } },
    vertexShader: DGEO_GROUND_V, fragmentShader: DGEO_GROUND_F, extensions: { derivatives: true },
  });
  Object.assign(m, DGEO_OFFSET);
  diveClip(m, { shell: true });
  // (the bench's switch dive.relief, dive.js dxAb: one kept list, only its flag changes)
  const sw = [[false, DGEO_RELIEF, DGEO_RELIEF_OLD, 'relief']];
  dxReg(m, () => { sw[0][0] = dxAb('relief', true) !== true; return sw; });
  set.mats.push(m);
  return m;
}
// A polar grid about GEO.ref: rings at angles TH (radians, rising), nSeg a ring; pos(d) gives a point (the set's frame,
// float64) for a globe-frame direction d. Returns { geo, ringIdx: [index count through ring i] }: ring i's annulus is
// drawn while TH[i - 1] is inside the view (draw ranges, rings x ... apart).
function dgeoGrid(THREE, TH, nSeg, pos, F) {
  const nV = 1 + TH.length * nSeg, P = new Float32Array(nV * 3), D = new Float32Array(nV * 3), EN = new Float32Array(nV * 2);
  const put = (i, d, en) => { const q = pos(d); P[3 * i] = q[0] - F[0]; P[3 * i + 1] = q[1] - F[1]; P[3 * i + 2] = q[2] - F[2]; D.set(d, 3 * i); EN[2 * i] = en[0]; EN[2 * i + 1] = en[1]; };
  put(0, dgeoAxes().V, [0, 0]);
  TH.forEach((th, r) => { for (let j = 0; j < nSeg; j++) { const o = dgeoPolar(th, 2 * Math.PI * j / nSeg); put(1 + r * nSeg + j, o.d, o.en); } });
  const idx = [], ringIdx = [];
  for (let j = 0; j < nSeg; j++) idx.push(0, 1 + j, 1 + (j + 1) % nSeg);
  ringIdx.push(idx.length);
  for (let r = 0; r + 1 < TH.length; r++) {
    for (let j = 0; j < nSeg; j++) {
      const a = 1 + r * nSeg + j, b = 1 + r * nSeg + (j + 1) % nSeg, c = a + nSeg, d = b + nSeg;
      idx.push(a, c, d, a, d, b);
    }
    ringIdx.push(idx.length);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aEN', new THREE.BufferAttribute(EN, 2));
  geo.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  return { geo, ringIdx, TH };
}
// how many indices of a grid draw at scale s (set units to view units; Re the sphere's radius in set units)
// (off: the focus's own angle from GEO.ref, radians: the view is about the focus)
function dgeoGridCount(G, s, Re, off = 0) {
  const lim = DIVE.lim / (Re * s) + off;
  let n = G.ringIdx[0];
  for (let i = 1; i < G.ringIdx.length; i++) { if (G.TH[i - 1] >= lim) break; n = G.ringIdx[i]; }
  return n;
}

// The lights' discs: one quad each, flat on the ground, additive. Under 1.5 px a disc is drawn 1.5 px wide with its light
// spread over it (alpha falls as the square), so a city is seen as a point long before it is a patch, and never pops.
const DGEO_LIGHT_V = `
attribute vec3 aOff, aDir; attribute vec2 aC; attribute float aR, aV;
uniform float uPx, uFar, uVie;
uniform vec3 uSun;
uniform mat3 uKm;
varying vec2 vQ; varying float vA; varying vec3 vKm;
void main() {
  vec4 mc = modelViewMatrix * vec4(position, 1.0);
  float px = aR * uPx * projectionMatrix[1][1] / max(-mc.z, 1e-6);
  float k = max(1.0, 1.5 / max(px, 1e-4));
  vec3 p = position + aOff * k;
  float sd = dot(aDir, uSun);
  vA = (1.0 - smoothstep(0.03, 0.09, sd)) * (0.85 + 10.0 * (1.0 - smoothstep(0.1, 1.5, px))) / (k * k) * mix(1.0, uVie, aV);
  vQ = aC; vKm = uKm * p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vec3 wn = normalize((modelMatrix * vec4(aDir, 0.0)).xyz), wp = (modelMatrix * vec4(position, 1.0)).xyz;
  if (uFar > 0.5 && dot(wn, cameraPosition - wp) < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const DGEO_LIGHT_F = `
uniform float uPxKm;
varying vec2 vQ; varying float vA; varying vec3 vKm;
${DIVE_OCTAVE}
${DGEO_OCT}
void main() {
  float q2 = dot(vQ, vQ), g = max(0.0, exp(-q2 * 3.2) - 0.0408) / 0.9592;
  float sp = dgOct(vKm, uPxKm, 3.0, 40.0, 5);
  float lit = g * (0.5 + 0.9 * smoothstep(0.48, 0.72, sp));
  gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * min(lit * vA, 1.6), 1.0);
}`;
// lights (list as dgeoLights) as quads in a set's frame: pos(d) the ground point, axes(d) the ground's east and north
// (set units) there, unit the set's unit in km. Returns { geo, th: each light's angle from GEO.ref (sorted) }.
function dgeoLightGeo(THREE, list, pos, axes, unit, F) {
  const n = list.length, P = new Float32Array(n * 12), O = new Float32Array(n * 12), D = new Float32Array(n * 12), C = new Float32Array(n * 8);
  const R = new Float32Array(n * 4), V = new Float32Array(n * 4), idx = [], cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  list.forEach((o, i) => {
    const q = pos(o.d), ax = axes(o.d), r = o.r / unit;
    for (let c = 0; c < 4; c++) {
      const v = 4 * i + c, [cx, cy] = cs[c];
      for (let j = 0; j < 3; j++) { P[3 * v + j] = q[j] - F[j]; O[3 * v + j] = r * (cx * ax.e[j] + cy * ax.n[j]); D[3 * v + j] = o.d[j]; }
      C[2 * v] = cx; C[2 * v + 1] = cy; R[v] = r; V[v] = o.vie;
    }
    idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('aOff', new THREE.BufferAttribute(O, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  geo.setAttribute('aC', new THREE.BufferAttribute(C, 2));
  geo.setAttribute('aR', new THREE.BufferAttribute(R, 1));
  geo.setAttribute('aV', new THREE.BufferAttribute(V, 1));
  geo.setIndex(4 * n > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  return { geo, th: list.map(o => o.th), r: list.map(o => o.r) };
}
function dgeoLightMat(K, set, unitKm, far) {
  const { THREE } = K, S = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: { uPx: K.U.uPx, uFar: { value: far ? 1 : 0 }, uVie: { value: 1 }, uSun: { value: new THREE.Vector3(S[0], S[1], S[2]) },
      uKm: { value: dgeoKm(THREE, set.key, unitKm) }, uPxKm: { value: 1 } },
    vertexShader: DGEO_LIGHT_V, fragmentShader: DGEO_LIGHT_F,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  diveClip(m);
  set.mats.push(m);
  return m;
}
// how many lights draw at scale s: those whose angle from GEO.ref (less the focus's, off, and a margin for their size) is
// inside the view (they are sorted by angle)
function dgeoLightCount(LG, s, Re, off = 0) {
  const lim = DIVE.lim / (s * Re) + off + 0.01, th = LG.th;
  let lo = 0, hi = th.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (th[m] < lim) lo = m + 1; else hi = m; }
  return lo;
}

// --------------------------------------------------------------------------------------------------- the set --
SETS.globe = function (K) {
  const { THREE } = K, set = K.newSet('globe'), Lkey = DIVE_LKEY.globe, L = ZL(Lkey), unitKm = ZF('size_earth') / 2000;
  // the child: the region, its origin DGEO.gy region units under Vienna's ground, turned so its +y is the local up and
  // -z north (its +x east)
  const { V, E, N } = dgeoAxes(), rc = Math.pow(10, ZL(DIVE_LKEY.region) - L);
  const child = { at: V.map(x => x * (1 - DGEO.gy * rc)), q: dqBasis(E, V, N.map(x => -x)) };
  // the ground's rings: about 13 km round Vienna, growing by 1.1 until a ring is 1/48 of a half turn, then even to 3 rad
  const TH = [];
  for (let t = 0.002; t < 3.0; ) { TH.push(t); t = Math.min(t * 1.1, t + Math.PI / 48); }
  TH.push(3.0);
  const S = {};
  const st = Z => {   // what draws at Z (pure)
    const on = Z >= DGEO.globeMin;
    return { on, ground: on, atm: on && Z >= DGEO.atmMin, lights: on && Z >= DGEO.swap };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'region', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { detail: [-0.2, 2.5], context: [0, 2.5] }, prime: [],
    drawn: Z => st(Z).on,
    build(K2, F) {
      set.F = F;
      S.off = Math.acos(Math.min(1, dgeoDot(F, V) / Math.hypot(F[0], F[1], F[2])));
      if (!S.tex0) { dgeoTex(THREE, 0); S.tex0 = !!DGEO.tex.land; return true; }
      if (!S.tex) { S.tex = dgeoTex(THREE, 1); return true; }
      if (!S.ground) {
        S.grid = dgeoGrid(THREE, TH, 64, d => d, F);
        S.gm = dgeoGroundMat(K, set, unitKm);
        S.ground = new THREE.Mesh(S.grid.geo, S.gm);
        S.ground.renderOrder = 10.4; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      // the atmosphere: a thin shell, seen only at the Earth's edge (back faces, added light)
      const ag = new THREE.SphereGeometry(1.04, 64, 32);
      ag.translate(-F[0], -F[1], -F[2]); ag.computeBoundingSphere();
      const Sun = dgeoSun();
      S.am = new THREE.ShaderMaterial({
        uniforms: { uSun: { value: new THREE.Vector3(Sun[0], Sun[1], Sun[2]) }, uW: { value: 1 } },
        vertexShader: `varying vec3 vN, vW, vD;
void main() { vD = normal; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform vec3 uSun; uniform float uW; varying vec3 vN, vW, vD;
void main() { float c = abs(dot(normalize(vN), normalize(cameraPosition - vW))), g = smoothstep(0.0, 0.27, c);
  float sd = dot(normalize(vD), uSun), day = smoothstep(-0.15, 0.3, sd), dusk = exp(-(sd - 0.02) * (sd - 0.02) / 0.006);
  vec3 o = (vec3(0.25, 0.5, 1.0) * day + vec3(1.0, 0.5, 0.2) * dusk * 0.6) * g * 0.7 * uW;
  gl_FragColor = vec4(o, min(0.85, 1.4 * max(o.r, max(o.g, o.b)))); }`,
        // (added light whose alpha is only as much as it glows: in passthrough a faint glow is not a dark ring, the
        // synapse's lesson; the colour adds exactly as before)
        side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      });
      S.am.userData.diveAdd = true;
      diveClip(S.am);
      set.mats.push(S.am);
      S.atm = new THREE.Mesh(ag, S.am); S.atm.renderOrder = 10.2; S.atm.frustumCulled = false;
      // the lights on the whole Earth
      const list = dgeoLights();
      S.LG = dgeoLightGeo(THREE, list, d => d, d => { const v = d, nx = Math.hypot(v[0], v[2]) || 1, e = [v[2] / nx, 0, -v[0] / nx], n = [v[1] * e[2] - v[2] * e[1], v[2] * e[0] - v[0] * e[2], v[0] * e[1] - v[1] * e[0]]; return { e, n }; }, unitKm, F);
      S.lm = dgeoLightMat(K, set, unitKm, true);
      S.lights = new THREE.Mesh(S.LG.geo, S.lm); S.lights.renderOrder = 11; S.lights.frustumCulled = false;
      set.group.add(S.atm, S.lights);
      S.ground.visible = S.atm.visible = S.lights.visible = false;
      set.prime = [S.tex.land, S.tex.patch, S.grid.geo, S.LG.geo, ag];
      return false;
    },
    update(P) {
      const Z = P.dz, s = Math.pow(10, L - Z), w = st(Z);
      if (!S.ground) return;
      const pxkm = divePxu(s) / unitKm;
      S.ground.visible = w.ground; S.atm.visible = w.atm; S.lights.visible = w.lights;
      S.gm.uniforms.uPxKm.value = pxkm; S.lm.uniforms.uPxKm.value = pxkm;
      S.grid.geo.setDrawRange(0, dgeoGridCount(S.grid, s, 1, S.off));
      S.LG.geo.setDrawRange(0, 6 * dgeoLightCount(S.LG, s, 1, S.off));
      S.am.uniforms.uW.value = S.gm.uniforms.uLimb.value = Math.min(1, Math.max(0, (Z - DGEO.atmMin) / 0.3));
    },
    // the Earth's disc in the view's disc (it lies straight under the focus while it draws: the tilt starts at Z 6)
    cover(Z, view = 1) { return st(Z).on ? diveDiscCover(0, Math.pow(10, L - Z), view) : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1.025,   // (with its air)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), s = Math.pow(10, L - Z);
      if (!w.on || !S.ground) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const tris = dgeoGridCount(S.grid, s, 1, S.off) / 3 + (w.atm ? S.atm.geometry.index.count / 3 : 0) + (w.lights ? 2 * dgeoLightCount(S.LG, s, 1, S.off) : 0);
      return { draws: 1 + (w.atm ? 1 : 0) + (w.lights ? 1 : 0), tris: Math.round(tris), points: 0, segs: 0 };
    },
  });
  return set;
};

// The region about Vienna (WP3; src/SPEC.md sections 2 to 5): the Alps ending at Vienna, the Danube, the Vienna basin,
// Lake Neusiedl, Bratislava's light. Its frame is the content frame (DIVE_REF): +y up at Vienna (GEO.ref), +x east, -z
// north, one unit half of size_region; the ground (a sphere of the Earth's true radius) touches y = DGEO.gy at GEO.ref.
// Its child, the city, has its origin DGEO.cityGy city units under GEO.ref's ground, its axes these (globe.js, DGEO).
// What it draws (focus-relative, float32, depth never written, in this order):
//   the ground   a polar grid about Vienna (64 a ring, each ring 1.1 times the last, from 100 m to 2,500 km), the globe's
//                ground shader (dgeoGroundMat): the same colours as the globe's, finer; the rings outside the view are not
//                drawn (draw range). From Z 5.95 in (DGEO.swap), when it takes over from the globe's. Lakes (Neusiedl,
//                Balaton) come from geodata's patch, in the shader. It writes depth, pushed back (DGEO_OFFSET): whatever
//                a deeper level lays at the same height draws over it.
//   the river    the Danube from its source to Galati (Natural Earth) as a band on the ground: its lit floodplain
//                (DGEO.riverGlow, illustrative) and its water, each drawn at least 1.5 px wide with its light spread
//                over it, so it is there, faint, from the first frame and never pops
//   the lights   the globe's lights within 2,500 km (the same discs, the same shader), from the same swap; Vienna's own
//                glow hands over to the city's lights (DGEO.vieFade)

SETS.region = function (K) {
  const { THREE } = K, set = K.newSet('region'), Lkey = DIVE_LKEY.region, L = ZL(Lkey), unitKm = ZF('size_region') / 2000;
  const Lc = ZL(DIVE_LKEY.city), rcc = Math.pow(10, Lc - L);
  const child = { at: [0, DGEO.gy - DGEO.cityGy * rcc, 0], q: [0, 0, 0, 1] };
  const Re = dgeoRe(), Rk = ZF('size_earth') / 2000;
  // the ground's rings: 100 m to 2,500 km about Vienna, as angles
  const TH = [];
  for (let t = 0.1 / Rk; t < 2500 / Rk; t *= 1.103) TH.push(t);
  const MAXTH = TH[TH.length - 1];
  const S = {};
  const st = Z => {
    const on = Z < DGEO.swap;
    return { ground: on, lights: on, river: true };
  };
  // whether the city's ground covers the whole of the view's reach (its ground then draws nothing: the cap is left out)
  const holed = Z => { const cy = DIVE.sets && DIVE.sets.city; return !!(cy && cy.groundOn && cy.groundOn(Z) && DIVE.lim * Math.pow(10, Z) / 2 < 0.7 * DGR.cityHalf); };
  // the ground's east and north at a direction (region units, unit vectors)
  const axes = d => {
    const nx = Math.hypot(d[0], d[2]) || 1, e = [d[2] / nx, 0, -d[0] / nx], n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    return { e: dgeoLocal(e), n: dgeoLocal(n) };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'city', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      S.off = Math.hypot(F[0], F[2]) / Re;   // the focus's angle from GEO.ref (its ground is at GEO.ref's height to 1 m)
      if (!S.ground) {
        S.grid = dgeoGrid(THREE, TH, 64, dgeoRegion, F);
        S.gm = dgeoGroundMat(K, set, unitKm);
        S.ground = new THREE.Mesh(S.grid.geo, S.gm);
        S.ground.renderOrder = 13; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      // the Danube: a band on the ground, its centre line and its sideways direction (flat on the ground) at each point
      const DA = GEO.danube, m = DA.length / 2, C = [], U = [];
      for (let i = 0; i < m; i++) { const d = geoUnit(DA[2 * i], DA[2 * i + 1]); C.push(dgeoRegion(d)); U.push(dgeoLocal(d)); }
      // (each point lifted by its longer segment's sag under the sphere, so the straight band never dips under the ground)
      const seg = i => (i < 0 || i + 1 >= m ? 0 : Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1], C[i + 1][2] - C[i][2]));
      for (let i = 0; i < m; i++) { const l = Math.max(seg(i - 1), seg(i)), h = l * l / (8 * Re) + 0.5e-3 / unitKm; for (let j = 0; j < 3; j++) C[i][j] += U[i][j] * h; }
      const P = new Float32Array(m * 6), SD = new Float32Array(m * 6), SG = new Float32Array(m * 2), idx = [];
      for (let i = 0; i < m; i++) {
        const a = C[Math.max(0, i - 1)], b = C[Math.min(m - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], u = U[i];
        let sd = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
        const l = Math.hypot(...sd) || 1; sd = sd.map(x => x / l);
        for (let k = 0; k < 2; k++) {
          const v = 2 * i + k;
          for (let j = 0; j < 3; j++) { P[3 * v + j] = C[i][j] - F[j]; SD[3 * v + j] = sd[j]; }
          SG[v] = k ? 1 : -1;
        }
        if (i + 1 < m) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
      }
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.BufferAttribute(P, 3));
      rg.setAttribute('aSide', new THREE.BufferAttribute(SD, 3));
      rg.setAttribute('aS', new THREE.BufferAttribute(SG, 1));
      rg.setIndex(idx); rg.computeBoundingSphere();
      S.rm = new THREE.ShaderMaterial({
        uniforms: { uHalf: { value: 0.01 }, uA: { value: 1 }, uCore: { value: 0.1 }, uCoreA: { value: 0 } },
        vertexShader: `attribute vec3 aSide; attribute float aS; uniform float uHalf; varying float vX;
void main() { vX = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + aSide * aS * uHalf, 1.0); }`,
        fragmentShader: `uniform float uA, uCore, uCoreA; varying float vX;
void main() { float x = abs(vX), glow = (1.0 - smoothstep(0.25, 1.0, x)) * uA, core = (1.0 - smoothstep(0.8 * uCore, uCore, x)) * uCoreA;
  // (a ribbon of the dusk sky: water mirrors it and is the brightest natural thing on the ground, the review of the look)
  gl_FragColor = vec4(mix(vec3(0.42, 0.50, 0.74), vec3(0.98, 0.66, 0.46), 0.30) * glow * 0.85 * (0.75 + 0.25 * (1.0 - x)) + vec3(0.20, 0.26, 0.40) * core, 1.0); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      diveClip(S.rm);
      set.mats.push(S.rm);
      S.river = new THREE.Mesh(rg, S.rm); S.river.renderOrder = 13.5; S.river.frustumCulled = false;
      // the lights within the grid
      const list = dgeoLights().filter(o => o.th < MAXTH);
      S.LG = dgeoLightGeo(THREE, list, dgeoRegion, axes, unitKm, F);
      S.lm = dgeoLightMat(K, set, unitKm, false);
      S.lights = new THREE.Mesh(S.LG.geo, S.lm); S.lights.renderOrder = 14; S.lights.frustumCulled = false;
      set.group.add(S.river, S.lights);
      S.ground.visible = S.river.visible = S.lights.visible = false;
      set.prime = [S.grid.geo, rg, S.LG.geo];
      return false;
    },
    update(P) {
      const Z = P.dz, s = Math.pow(10, L - Z), w = st(Z);
      if (!S.lights) return;
      const pxkm = divePxu(s) / unitKm;
      S.ground.visible = w.ground; S.lights.visible = w.lights; S.river.visible = w.river;
      // (no fill under the city's ground, which covers the middle of the cap opaquely while it draws; and no draw at all
      // once the whole of the view's reach on the ground, DIVE.lim as the grid's own count, lies in that hole: the draw
      // the city's earlier blocks take, the review of the look)
      const cy = DIVE.sets && DIVE.sets.city, hu = S.gm.uniforms.uHole.value;
      if (cy && cy.groundOn && cy.groundOn(Z) && DGR.U) {
        hu.set(DGR.U.uSpot.value.x, DGR.U.uSpot.value.y, 0.8 * DGR.cityHalf);
        if (holed(Z)) S.ground.visible = false;
      } else hu.z = 0;
      S.gm.uniforms.uPxKm.value = S.lm.uniforms.uPxKm.value = pxkm;
      S.grid.geo.setDrawRange(0, dgeoGridCount(S.grid, s, Re, S.off));
      S.LG.geo.setDrawRange(0, 6 * dgeoLightCount(S.LG, s, Re, S.off));
      // Vienna's glow gives way to the city's own lights
      S.lm.uniforms.uVie.value = 1 - diveTier(Math.pow(10, Lc - Z), DGEO.vieFade[0], null);
      // the river: drawn at least 1.5 px wide (half: 0.75 px), its light spread over that width
      const G = DGEO.riverGlow, Hd = Math.max(G, 0.75 / pxkm), r = DGEO.riverHalf;
      S.rm.uniforms.uHalf.value = Hd / unitKm;
      // (once the water itself is wider than 1.5 px the lit band gives way to it, over about 0.3 decades)
      const wpx = 2 * r * pxkm, cw = Math.min(1, Math.max(0, wpx - 0.5)), gw = 1 - Math.min(1, Math.max(0, (wpx - 1.5) / 1.5));
      // (the ribbon gives way to the city's painted Danube before the region stops drawing, ZL(region) - DIVE_TIER.max:
      // brighter since the review of the look, it showed as a step at Z 3.6, picture test I)
      const gone = L - DIVE_TIER.max, rf = Math.min(1, Math.max(0, (Z - gone - 0.02) / 0.3)), rff = rf * rf * (3 - 2 * rf);
      S.rm.uniforms.uA.value = G / Hd * gw * rff;
      const rc = Math.max(r, 0.5 / pxkm);   // (the water at least 1 px wide, its light spread: no dashes)
      S.rm.uniforms.uCore.value = rc / Hd;
      S.rm.uniforms.uCoreA.value = cw * r / rc * rff;
    },
    // the ground fills the view and the core once it draws (the tilt never reaches the horizon: 55 degrees at most)
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), s = Math.pow(10, L - Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('region')) || !S.lights) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 1, tris = S.river.geometry.index.count / 3;
      if (w.ground) { const h = holed(Z); draws += h ? 1 : 2; tris += (h ? 0 : dgeoGridCount(S.grid, s, Re, S.off) / 3) + 2 * dgeoLightCount(S.LG, s, Re, S.off); }
      return { draws, tris: Math.round(tris), points: 0, segs: 0 };
    },
  });
  return set;
};

// The city (WP4; src/SPEC.md sections 2 to 5): a city drawn after Vienna's shape, not a map: the Danube laid on the real
// river's line (geodata.js, as the region draws it), the New Danube and its island, the canal arm, the ring road round the
// old town, the outer belt and the roads out, the districts as lights, then as blocks; the Prater, green between the canal
// and the river, with the meadow by the wheel where the park sits. No streets, no addresses, no real people.
// Its frame is the region's (x east, y up, -z north), one unit half of size_city, its origin DGEO.cityGy units under
// GEO.ref's ground (region.js). Its child, the park, sits under the picnic's spot (DGR.spot).
// What it draws (focus-relative, float32):
//   the ground   a plane about the focus (a polar grid, 1.5 m to 60 km), one shader for the city, the park and the picnic
//                (dgrGroundMat): at first the region's own colours (globe.js's ground shader, pasted in), giving way to
//                the city's over 0.6 decades; the city's classes come from two textures made at load from one classifier
//                (dgrCls: water, meadow, built, road; the rest is wood): 48 km at 47 m a texel, 3 km at 3 m about the
//                spot, the finer one taking over as the coarse texel passes 1 to 3 px (the same classifier: they agree).
//                Its lights start as the region's glow of Vienna (the same pattern, the same noise) and gather where
//                people live. It writes no depth while the region's ground still draws (so the region's lights show).
//   the blocks   instanced boxes (perimeter blocks with a court) in the districts about the Prater, nearest first by focus
//                rings; they rise out of the ground (their roofs drawn first in the ground's own colour, so nothing pops)
// Shared with park.js and picnic.js (pasted right after this file): DGR, the dgr* helpers and shaders.

// Switches for the review of the look (2 December 2026), each a line: false gives the earlier way
const DX_BLOCKLIGHT = true;   // the blocks' footprints keep the city's lights as the ground dims to its streets (medium:
                              // the blocks draw from DGR.blocksUp[0] over the ground they lie on)
const DX_CLOUD = true;        // the clouds' shadows drifting over the park (false: none, and their noise costs one uniform test)
const DX_LONG_RAMPS = true;   // the longer ramps of the city's look: the region's colours give way over Z 4.7 to 3.8, the
                              // roofs take the ground's colour until the blocks are 0.6 up (false: 4.5 to 3.9 and 0.35, as
                              // before: the ground and the roofs run their costly paths for less of the band)
// (each also read through the bench, dxAb in dive.js: dive.blocklight, dive.cloud, dive.ramps; dgrSw below)
const DGR = {
  // places (illustrative: the meadow by the wheel, the wheel, the ring road's centre), lat and lon
  spot: [48.21550, 16.39464],     // the picnic on the meadow south-west of the wheel (150 m): the park's and the picnic's frames
  wheel: [48.2166, 16.3958],      // the Giant Ferris Wheel (its foot)
  ringC: [48.2088, 16.3690],      // the ring road's centre (the old town)
  gy: 0.8,          // the park's and the picnic's ground over their origins (their units: each ball's centre lies under it)
  // the person on the blanket (body.js's): the blanket's top lies DGR.bodyGy body units over the body's origin, the
  // blanket centred under it, its long side from the head (north-west, bearing DGR.head) to the feet
  bodyGy: 0.5, head: 315,
  blanket: [2.0, 1.6, 0.012],     // m: long, wide, thick (drawn, illustrative)
  // the textures: half-widths (m) about the spot, texels a side; texture rows built a load step at most (ms)
  cityHalf: 24000, parkHalf: 1500, texN: 1024, stepMs: 45,
  treeR: 1000,      // m about the spot: the park's trees drawn one by one; beyond, the ground holds their average colour
  crownCover: 0.6, crownLight: 0.73,   // the wood's crowns cover this share of it; a crown's mean shading (park.js)
  // (the ramps 0.6 to 0.9 decades wide, none at its steepest where another is: the city resolves instead of switching,
  // the review of the one shot: two changes of character in a second each at recording 40 and 49)
  base: DX_LONG_RAMPS ? [4.7, 3.8] : [4.5, 3.9],   // Z: the region's colours give way to the city's (uBaseW 1 to 0)
  lightsMorph: [4.65, 3.95],      // Z: the lights leave the region's glow of Vienna for where people live
  // (the bench's switches, dgrBase and dgrMorph: the other way of dive.ramps, the lights' earlier morph for dive.lights)
  baseAlt: DX_LONG_RAMPS ? [4.5, 3.9] : [4.7, 3.8], lightsMorphOld: [4.45, 4.05],
  lightsDim: [4.05, 3.4],         // Z: then dim to street lights as the blocks come
  day: [4.1, 2.5], dayMax: 0.85,  // Z: dusk over the city to the last sun on the park (uDay 0 to dayMax)
  blocksUp: [3.66, 3.35], blockR: 4600, blockClear: 380,   // Z the blocks rise over (from 3.66 as before, not 3.95: an earlier start drew one more call and 20,000 more triangles around you at Z 3.8); m about the spot they stand in and keep clear
  cloud: [2.7, 2.3, 0.8, 0.5],    // Z: the clouds' shadows drift over the park in, then out (dgrFrame: while the park draws)
  swapPark: 2.3, swapPicnic: 0.8, // Z where the park's ground, then the picnic's, takes over (the same shader: the same pixels)
  map: null, tex: null, U: null,
};

// ------------------------------------------------------------------------------------------------ small tools --
const dgrClamp = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const dgrSmooth = (a, b, x) => { const t = dgrClamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// a ramp over Z from z0 (0) to z1 (1), z0 > z1 (zooming in)
const dgrRamp = (Z, r) => dgrSmooth(r[0], r[1], Z);
// the bench's switches (dive.js dxAb; outside a bench job always DGR.base, DGR.lightsMorph): the region's colours' ramp
// (dive.ramps), the lights' morph (dive.lights)
const dgrBase = () => (dxAb('ramps', DX_LONG_RAMPS) === DX_LONG_RAMPS ? DGR.base : DGR.baseAlt);
const dgrMorph = () => (dxAb('lights', true) === true ? DGR.lightsMorph : DGR.lightsMorphOld);
// the shader text each switch swaps (dxReg), in every material that paints the city's ground (its three grounds, the
// blocks): the lights, the Alps' relief (globe.js's ground pasted in, dgrRegionSrc), and on the blocks their ramp and
// their lights; one kept list, only its flags change
const dgrK = r => `smoothstep(0.0, ${r ? '0.6' : '0.35'}, uH)`;
function dgrSw(blocks) {
  const sw = [[false, DGR_LIT, DGR_LIT_OLD, 'lights'], [false, DGR_HERE, DGR_HERE_OLD, 'lights'], [false, DGEO_RELIEF, DGEO_RELIEF_OLD, 'relief']];
  if (blocks) sw.push([false, dgrK(DX_LONG_RAMPS), dgrK(!DX_LONG_RAMPS), 'ramps'], [false, `const bool DX_BLOCKLIGHT = ${DX_BLOCKLIGHT};`, `const bool DX_BLOCKLIGHT = ${!DX_BLOCKLIGHT};`, 'blocklight']);
  return () => {
    sw[0][0] = sw[1][0] = dxAb('lights', true) !== true; sw[2][0] = dxAb('relief', true) !== true;
    if (blocks) { sw[3][0] = dxAb('ramps', DX_LONG_RAMPS) !== DX_LONG_RAMPS; sw[4][0] = dxAb('blocklight', DX_BLOCKLIGHT) !== DX_BLOCKLIGHT; }
    return sw;
  };
}
function dgrRng(seed) {   // mulberry32: seeded, never Math.random
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function dgrHash(i, j) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function dgrNoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = dgrHash(i, j), b = dgrHash(i + 1, j), c = dgrHash(i, j + 1), d = dgrHash(i + 1, j + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
// metres [east, north] about the spot, of a place
function dgrM(la, lo) { const a = geoLocal(la, lo), b = geoLocal(DGR.spot[0], DGR.spot[1]); return [(a[0] - b[0]) * 1000, (a[1] - b[1]) * 1000]; }
// a polyline of [e, n] metres with half-width h: { p: flat, bb, h }
function dgrLine(pts, h) {
  const p = [].concat(...pts);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  return { p, bb: [x0, y0, x1, y1], h };
}
function dgrSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l > 0 ? dgrClamp(((px - ax) * dx + (py - ay) * dy) / l) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
// the distance from a polyline, or Infinity when farther than m from its box
function dgrDist(L, x, y, m) {
  const b = L.bb;
  if (x < b[0] - m || x > b[2] + m || y < b[1] - m || y > b[3] + m) return Infinity;
  let d = Infinity;
  for (let i = 0; i + 3 < L.p.length; i += 2) d = Math.min(d, dgrSeg(x, y, L.p[i], L.p[i + 1], L.p[i + 2], L.p[i + 3]));
  return d;
}
// refine a polyline by seeded midpoint subdivision (each finer pass goes through the coarser one's points)
function dgrRefine(pts, passes, amp, seed) {
  const r = dgrRng(seed);
  let P = pts.map(p => p.slice());
  for (let k = 0; k < passes; k++) {
    const Q = [P[0]];
    for (let i = 0; i + 1 < P.length; i++) {
      const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), o = (r() - 0.5) * amp * l;
      Q.push([(a[0] + b[0]) / 2 - dy / (l || 1) * o, (a[1] + b[1]) / 2 + dx / (l || 1) * o], b);
    }
    P = Q; amp *= 0.6;
  }
  return P;
}
const dgrPoly = list => [].concat(...list.map(q => dgrM(q[0], q[1])));

// ------------------------------------------------------------------------------------------------ the classifier --
// The city drawn after Vienna (illustrative): every feature in metres about the spot. Made once.
function dgrMap() {
  if (DGR.map) return DGR.map;
  const M = {}, LL = list => list.map(q => dgrM(q[0], q[1]));
  // the Danube: geodata's line (Natural Earth), as the region draws it, at the region's half-width
  const D = [], G = GEO.danube;
  for (let i = 0; i < G.length; i += 2) { const p = dgrM(G[i], G[i + 1]); if (Math.hypot(p[0], p[1]) < 90000) D.push(p); }
  M.danube = dgrLine(D, DGEO.riverHalf * 1000);
  // the New Danube and the island between (Vienna's stretch): the river's line moved to its left (north-east) bank
  const st = [];
  for (let i = 0; i < G.length; i += 2) if (G[i] < 48.30 && G[i] > 48.15 && G[i + 1] > 16.33 && G[i + 1] < 16.56) st.push(dgrM(G[i], G[i + 1]));
  const off = (P, o) => P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / l * o, p[1] + dx / l * o];
  });
  M.neue = dgrLine(off(st, 480), 100);
  M.island = dgrLine(off(st, 280), 100);
  // the canal arm, the old arm (Alte Donau): drawn after them
  M.canal = dgrLine(dgrRefine(LL([[48.2590, 16.3675], [48.2440, 16.3600], [48.2330, 16.3590], [48.2220, 16.3650], [48.2140, 16.3740], [48.2115, 16.3830],
    [48.2060, 16.3940], [48.1960, 16.4090], [48.1870, 16.4230], [48.1800, 16.4420], [48.1720, 16.4650], [48.1640, 16.4880]]), 2, 0.15, 11), 30);
  M.alte = dgrLine(dgrRefine(LL([[48.2470, 16.4050], [48.2420, 16.4230], [48.2350, 16.4350], [48.2260, 16.4400], [48.2200, 16.4380]]), 2, 0.12, 12), 110);
  // the ring road (FACTS ring_len round its centre), the outer belt (west of the canal), the roads out
  M.ringC = dgrM(DGR.ringC[0], DGR.ringC[1]); M.ringR = ZF('ring_len') / (2 * Math.PI);
  M.radials = [0, 35, 70, 120, 155, 185, 215, 250, 285, 320].map((b, i) => {
    const r = b * Math.PI / 180, dx = Math.sin(r), dy = Math.cos(r), far = b === 70 ? 2050 : 9500, pts = [];
    for (let k = 0; k <= 6; k++) { const s = M.ringR + (far - M.ringR) * k / 6, w = k ? (dgrHash(i, k) - 0.5) * 220 : 0; pts.push([M.ringC[0] + dx * s - dy * w, M.ringC[1] + dy * s + dx * w]); }
    return dgrLine(pts, 16);
  });
  // the Prater: green between the canal and the river, wood with meadows; its avenue; paths; the fair by the wheel
  M.prater = dgrPoly([[48.2195, 16.3925], [48.2172, 16.4005], [48.2130, 16.4120], [48.2080, 16.4250], [48.2020, 16.4380], [48.1930, 16.4560],
    [48.1820, 16.4760], [48.1700, 16.4930], [48.1690, 16.4800], [48.1760, 16.4600], [48.1850, 16.4400], [48.1940, 16.4210], [48.2020, 16.4080],
    [48.2085, 16.3975], [48.2160, 16.3880]]);
  M.meadows = [[48.2150, 16.3948, 200], [48.2095, 16.4075, 230], [48.2040, 16.4200, 170], [48.1965, 16.4370, 200], [48.1880, 16.4560, 160]]
    .map(q => { const p = dgrM(q[0], q[1]); return [p[0], p[1], q[2]]; });
  M.allee = dgrLine([dgrM(48.2170, 16.3950), dgrM(48.1981, 16.4437)], 9);
  M.paths = [
    [[48.2178, 16.3930], [48.2160, 16.3975], [48.2120, 16.4010], [48.2100, 16.4040], [48.2075, 16.4110]],
    [[48.2128, 16.3905], [48.2118, 16.3960], [48.2126, 16.4002]],
    [[48.2158, 16.3905], [48.2166, 16.3930]],
    [[48.2060, 16.4130], [48.2025, 16.4160], [48.2000, 16.4235], [48.1975, 16.4300]],
  ].map((l, i) => dgrLine(dgrRefine(LL(l), 3, 0.25, 30 + i), 2.5));
  M.fair = dgrM(48.2175, 16.3985).concat([250]);
  // Vienna's edge (drawn), the woods to the west, the game park, the wetland wood east of the river, smaller parks
  M.edge = dgrPoly([[48.3230, 16.3500], [48.3100, 16.4200], [48.2900, 16.4900], [48.2600, 16.5500], [48.2200, 16.5770], [48.1600, 16.5500],
    [48.1250, 16.4700], [48.1180, 16.3800], [48.1250, 16.3000], [48.1450, 16.2200], [48.1900, 16.1820], [48.2400, 16.2000], [48.2800, 16.2400], [48.3100, 16.2900]]);
  M.woods = dgrPoly([[48.3400, 16.2000], [48.3050, 16.3250], [48.2700, 16.3180], [48.2500, 16.2950], [48.2250, 16.2750], [48.2000, 16.2600],
    [48.1800, 16.2500], [48.1500, 16.2300], [48.1300, 16.2000], [48.1200, 16.0500], [48.3400, 16.0500]]);
  M.lobau = dgrPoly([[48.2050, 16.4800], [48.1950, 16.5200], [48.1700, 16.5600], [48.1550, 16.5600], [48.1650, 16.5100], [48.1850, 16.4900]]);
  M.parks = [[48.1680, 16.2300, 2200, 0.1], [48.1845, 16.3120, 650, 0.45], [48.2245, 16.3755, 320, 0.4], [48.2045, 16.3795, 200, 0.5],
    [48.1520, 16.4400, 1100, 0.3], [48.2400, 16.4100, 450, 0.6]].map(q => { const p = dgrM(q[0], q[1]); return [p[0], p[1], q[2], q[3]]; });
  M.lines = [M.danube, M.neue, M.island, M.canal, M.alte, M.allee].concat(M.radials, M.paths);
  // the lookup grid (speed only: the same answers): cells DGR_G.cs metres a side over DGR_G.half about the spot, each with
  // the segments within reach of it (by kind) and, for each area, whether the whole cell is inside (1), outside (0) or
  // crossed by its edge (-1: tested point by point)
  const Gr = M.grid = { cs: DGR_G.cs, half: DGR_G.half, nx: Math.ceil(2 * DGR_G.half / DGR_G.cs), cells: [] }, nx = Gr.nx, cs = Gr.cs, x0 = -Gr.half;
  for (let i = 0; i < nx * nx; i++) Gr.cells.push({ s: [], a: [0, 0, 0, 0, 0, 0] });
  const kinds = [[M.danube], [M.neue], [M.island], [M.canal], [M.alte], [M.allee], M.paths, M.radials];
  const reach = cs * 0.7072 + 60;
  kinds.forEach((Ls, k) => { for (const L of Ls) for (let i = 0; i + 3 < L.p.length; i += 2) {
    const ax = L.p[i], ay = L.p[i + 1], bx = L.p[i + 2], by = L.p[i + 3], r = reach + L.h;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx) + r - x0) / cs));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r - x0) / cs)), j1 = Math.min(nx - 1, Math.floor((Math.max(ay, by) + r - x0) / cs));
    for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
      if (dgrSeg(x0 + (ii + 0.5) * cs, x0 + (j + 0.5) * cs, ax, ay, bx, by) <= r) Gr.cells[j * nx + ii].s.push(ax, ay, bx, by, L.h, k);
    }
  } });
  M.areas = [M.prater, M.edge, M.woods, M.lobau];
  M.areas.forEach((A, k) => {
    // inside or out by each row's crossings at the cells' centres, then the cells an edge passes near: tested point by point
    for (let j = 0; j < nx; j++) {
      const cy = x0 + (j + 0.5) * cs, X = [];
      for (let q = 0, w = A.length - 2; q < A.length; w = q, q += 2) { const ya = A[w + 1], yb = A[q + 1]; if ((ya > cy) !== (yb > cy)) X.push(A[w] + (cy - ya) / (yb - ya) * (A[q] - A[w])); }
      X.sort((u, v) => u - v);
      for (let ii = 0, c = 0; ii < nx; ii++) { const cx = x0 + (ii + 0.5) * cs; while (c < X.length && X[c] < cx) c++; Gr.cells[j * nx + ii].a[k] = c % 2; }
    }
    const r = cs * 0.7072 + 1;
    for (let q = 0, w = A.length - 2; q < A.length; w = q, q += 2) {
      const ax = A[w], ay = A[w + 1], bx = A[q], by = A[q + 1];
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - x0) / cs)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx) + r - x0) / cs));
      const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r - x0) / cs)), j1 = Math.min(nx - 1, Math.floor((Math.max(ay, by) + r - x0) / cs));
      for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) if (dgrSeg(x0 + (ii + 0.5) * cs, x0 + (j + 0.5) * cs, ax, ay, bx, by) <= r) Gr.cells[j * nx + ii].a[k] = -1;
    }
  });
  return (DGR.map = M);
}
// The classes at a point (metres about the spot) for a texel tx metres wide: out [water, meadow, built, road] (each
// 0..1, the rest wood: gardens, woods, the Prater's trees). Bands are drawn by the share of the texel they cover.
const DGR_G = { cs: 250, half: 26000 };
const DGR_CV = new Float64Array(8);
function dgrCls(e, n, tx, o) {
  const M = dgrMap(), G = M.grid, cov = (d, h) => dgrClamp(0.5 + (h - d) / tx);
  // each kind of line's cover here: danube, neue, island, canal, alte, allee, paths, radials (each with its half-width)
  const ci = Math.floor((e + G.half) / G.cs), cj = Math.floor((n + G.half) / G.cs), cell = ci >= 0 && cj >= 0 && ci < G.nx && cj < G.nx ? G.cells[cj * G.nx + ci] : null;
  const cv = DGR_CV.fill(0);
  if (cell && tx < 100) {
    const S = cell.s;
    for (let i = 0; i < S.length; i += 6) { const k = S[i + 5], c = cov(dgrSeg(e, n, S[i], S[i + 1], S[i + 2], S[i + 3]), S[i + 4]); if (c > cv[k]) cv[k] = c; }
  } else {
    const kinds = [[M.danube], [M.neue], [M.island], [M.canal], [M.alte], [M.allee], M.paths, M.radials];
    kinds.forEach((Ls, k) => { for (const L of Ls) cv[k] = Math.max(cv[k], cov(dgrDist(L, e, n, tx + 600), L.h)); });
  }
  const area = k => { const a = cell ? cell.a[k] : -1; return a < 0 ? dgeoPip(e, n, M.areas[k]) : a === 1; };
  const w = Math.max(cv[0], cv[1], cv[3], cv[4]), isl = cv[2];
  const inP = area(0), inE = area(1);
  // roads (outside the Prater) and the Prater's avenue and paths
  let a = 0;
  if (inP) a = Math.max(cv[5], cv[6]);
  else if (inE || Math.hypot(e - M.ringC[0], n - M.ringC[1]) < 9600) {
    const rx = e - M.ringC[0], ry = n - M.ringC[1], rr = Math.hypot(rx, ry), ph = Math.atan2(ry, rx) * 180 / Math.PI;
    a = Math.max(cov(Math.abs(rr - M.ringR), 30), cv[7]);
    if (ph > 60 || ph < -60) a = Math.max(a, cov(Math.abs(rr - 2800), 24));
  }
  a *= 1 - w;
  const rest = Math.max(0, 1 - w - a);
  let g = 0, b = 0;
  if (inP) {
    // the Prater: wood, its meadows open (their edges roughened), the fair by the wheel built low and lit
    let mw = 0;
    const nz = 0.18 * (dgrNoise(e / 90, n / 90) - 0.5);
    for (const q of M.meadows) { const d = Math.hypot(e - q[0], n - q[1]) / q[2] + nz; mw = Math.max(mw, dgrClamp(0.5 + (1 - d) * q[2] / tx)); }
    const fd = Math.hypot(e - M.fair[0], n - M.fair[1]);
    const fair = fd < M.fair[2] && Math.hypot(e, n) > 170 ? 0.55 : 0;
    b = rest * fair; g = (rest - b) * mw;
  } else if (isl > 0 && w < 1) {
    g = rest * isl * 0.8; b = 0;
    if (inE) b = (rest - g) * 0.3;
  } else if (inE) {
    // the city: built, densest in the old town, thinning outwards and over the river; parks and the woods in it
    const rc = Math.hypot(e - M.ringC[0], n - M.ringC[1]);
    let bd = rc < M.ringR ? 0.95 : rc < 2800 ? 0.88 : 0.88 * Math.exp(-(rc - 2800) / 7000);
    bd *= 0.75 + 0.5 * dgrNoise(e / 900, n / 900);
    if ((e - M.ringC[0]) * 0.6 + (n - M.ringC[1]) * 0.8 > 2600) bd *= 0.7;   // (across the river: lower)
    let green = 0, gm = 0;
    if (area(2) || area(3)) { green = 1; gm = 0.08; }
    for (const q of M.parks) { const d = Math.hypot(e - q[0], n - q[1]); if (d < q[2]) { green = Math.max(green, dgrClamp((q[2] - d) / tx + 0.5)); gm = q[3]; } }
    b = rest * dgrClamp(bd) * (1 - green); g = rest * green * gm;
  } else {
    // outside: fields, villages, the woods
    const v = dgrNoise(e / 2500 + 7.3, n / 2500 + 1.9), vb = dgrSmooth(0.64, 0.78, v) * 0.45;
    const wood = area(2) || area(3) ? 1 : dgrSmooth(0.62, 0.7, dgrNoise(e / 1800 + 3.1, n / 1800 + 8.7)) * 0.8;
    b = rest * vb; g = (rest - b) * (1 - wood);
  }
  o[0] = w; o[1] = g; o[2] = b; o[3] = a;
  return o;
}
// the wood's share at a point (the rest of the classes): where the park's trees stand
function dgrWood(e, n, tx) { const o = dgrCls(e, n, tx, [0, 0, 0, 0]); return Math.max(0, 1 - o[0] - o[1] - o[2] - o[3]); }
// a texture of the classes, half metres a side about the spot, N texels: made a few rows a call (true while more)
function dgrTexStep(THREE, T, half, N) {
  if (!T.data) { T.data = new Uint8Array(N * N * 4); T.row = 0; }
  const tx = 2 * half / N, o = [0, 0, 0, 0], now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), t0 = now();
  while (T.row < N && now() - t0 < DGR.stepMs) {
    const j = T.row++, n = -half + (j + 0.5) * tx;
    for (let i = 0; i < N; i++) {
      dgrCls(-half + (i + 0.5) * tx, n, tx, o);
      const k = 4 * (j * N + i);
      T.data[k] = Math.round(o[0] * 255); T.data[k + 1] = Math.round(o[1] * 255); T.data[k + 2] = Math.round(o[2] * 255); T.data[k + 3] = Math.round(o[3] * 255);
    }
  }
  if (T.row < N) return true;
  const t = new THREE.DataTexture(T.data, N, N, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  T.tex = t;
  return false;
}

// ------------------------------------------------------------------------------------------------- the shaders --
// The uniforms the three grounds and everything coloured like the ground share (one object: a frame writes them once)
function dgrU(THREE) {
  if (DGR.U) return DGR.U;
  const sp = geoLocal(DGR.spot[0], DGR.spot[1]);
  DGR.U = {
    uCT: { value: null }, uPT: { value: null }, uCH: { value: DGR.cityHalf }, uPH: { value: DGR.parkHalf },
    uPxM: { value: 1 }, uDay: { value: 0 }, uLit: { value: 0 }, uLs: { value: 0 }, uLk: { value: 1 }, uTR: { value: DGR.treeR },
    uCov: { value: DGR.crownCover * DGR.crownLight }, uOff: { value: new THREE.Vector2() },
    uSpot: { value: new THREE.Vector2(sp[0] * 1000, sp[1] * 1000) }, uVR: { value: ZF('size_city') / 2 },
    uRing: { value: new THREE.Vector2(...dgrM(DGR.ringC[0], DGR.ringC[1])) }, uT: { value: 0 }, uCloud: { value: 0 },
  };
  return DGR.U;
}
// The clouds' shadows on the park (the review of the look: twelve seconds of still lawn): large soft shapes drifting with
// the wind, a function of the place and the story's time only (uT), so seeking stays exact; 0 outside DGR.cloud (uCloud),
// where it costs one uniform test. dgrCloud(en): 0 in the sun, up to uCloud under a cloud. Its own small noise, so the
// dots' vertex shader can use it too.
const DGR_CLOUD = `
uniform float uT, uCloud;
float dgrCH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float dgrCN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(dgrCH(i), dgrCH(i + vec2(1.0, 0.0)), f.x), mix(dgrCH(i + vec2(0.0, 1.0)), dgrCH(i + vec2(1.0, 1.0)), f.x), f.y); }
float dgrCloud(vec2 en) {
  if (uCloud < 0.001) return 0.0;
  vec2 q = (en - vec2(4.0, 1.5) * uT) / 260.0;
  return uCloud * smoothstep(0.5, 0.78, 0.65 * dgrCN(q) + 0.35 * dgrCN(q * 2.3 + 4.1));
}
`;
const DGR_UNI = `
uniform sampler2D uCT, uPT;
uniform float uCH, uPH, uPxM, uDay, uLit, uLs, uLk, uTR, uCov, uVR;
uniform vec2 uOff, uSpot, uRing;
vec3 dgrCrown() { return mix(vec3(0.065, 0.095, 0.055), vec3(0.15, 0.27, 0.08), uDay); }
${DGR_CLOUD}
`;
// the lights (dgrLit, pasted at the end of DGR_FINE): its own text, so the bench's switch dive.lights can swap it
const DGR_LIT = `// the lights: as the region's glow of Vienna at first (its pattern, its noise), then where people live (here)
vec3 dgrLit(vec2 en, vec3 km, float pxm, float here) {
  if (uLit < 0.001 || (uLs > 0.999 && here < 0.001)) return vec3(0.0);
  float s = 0.0, sc = 0.0;
  if (uLs < 0.999) s = smoothstep(0.48, 0.72, dgOct(km, pxm * 1000.0, 3.0, 40.0, 5));
  if (uLs > 0.001) sc = smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4));
  vec2 er = (en + uSpot) / uVR;
  float g = max(0.0, exp(-dot(er, er) * 3.2) - 0.0408) / 0.9592;
  // the city's own lights (as uLs comes in; at 0 exactly the region's glow): pin-points of lamps once a 9 m cell spans
  // 2 px (one hash), the glow between them gathered (s squared), brightest in the old town and thinning out to the edge
  float lamp = 0.0;
  if (uLs > 0.001) {
    float lc = 9.0 * pxm;
    lamp = step(0.86, diveHash(vec3(floor(en / 9.0), 1.0))) * smoothstep(1.5, 4.0, lc) * (1.0 - smoothstep(40.0, 120.0, lc));
    lamp *= mix(1.0, 2.5 * (1.0 - smoothstep(0.1, 0.3, length(fract(en / 9.0) - 0.5))), smoothstep(4.0, 12.0, lc));
  }
  float pat = mix(0.5 + 0.9 * s, 0.30 + 0.95 * sc * sc + 1.4 * lamp * min(here, 1.0), uLs);   // (the same mean, more spread, the lamps 1.4: gold glints that hold as the day comes)
  float centre = mix(1.25, 0.45, smoothstep(1500.0, 12000.0, length(en - uRing)));
  float lit = mix(g, here * uLk * centre, uLs) * pat * 0.85 * uLit * (1.0 - 0.45 * uDay / ${DGR.dayMax.toFixed(2)});   // (the lamps and lit footprints hold through the turn to day)
  return mix(vec3(1.0, 0.72, 0.38), vec3(1.0, 0.84, 0.62), 0.6 * min(dgrRoadW, 1.0) * uLs) * min(lit, 1.6);
}`;
// (the earlier lights, before the look round of 2 December 2026: the bench's switch dive.lights false, with the earlier
// share of light on the blocks and the streets, DGR_HERE_OLD, and the earlier morph, DGR.lightsMorphOld)
const DGR_LIT_OLD = `// the lights: as the region's glow of Vienna at first (its pattern, its noise), then where people live (here)
vec3 dgrLit(vec2 en, vec3 km, float pxm, float here) {
  if (uLit < 0.001 || (uLs > 0.999 && here < 0.001)) return vec3(0.0);
  float s = 0.0;
  if (uLs < 0.999) s = smoothstep(0.48, 0.72, dgOct(km, pxm * 1000.0, 3.0, 40.0, 5));
  if (uLs > 0.999) s = smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4));
  else if (uLs > 0.001) s = mix(s, smoothstep(0.5, 0.74, dgOct(km * 1.3 + 5.7, pxm * 1300.0, 1.5, 12.0, 4)), uLs);
  vec2 er = (en + uSpot) / uVR;
  float g = max(0.0, exp(-dot(er, er) * 3.2) - 0.0408) / 0.9592;
  float lit = mix(g, here * uLk, uLs) * (0.5 + 0.9 * s) * 0.85 * uLit * (1.0 - 0.65 * uDay / ${DGR.dayMax.toFixed(2)});
  return vec3(1.0, 0.72, 0.38) * min(lit, 1.6);
}`;
const DGR_HERE = 'here = B * 0.85 + A * (1.0 - path) * 1.9; dgrRoadW = A * (1.0 - path);', DGR_HERE_OLD = 'here = B * 1.15 + A * (1.0 - path) * 1.8;';
// the ground's colour at en (metres east and north of the spot), km (the same point, km about the focus, content frame),
// pxm (pixels a metre at the focus): its classes from the textures, sharpened as a texel grows on screen and roughened by
// noise weighted by its size on screen; dusk to day by uDay; the lights (first as the region's glow of Vienna)
const DGR_FINE = `
const float DGR_N = ${DGR.texN}.0;
float dgrRoadW = 0.0;   // (the last dgrFine's share of road, for its lights: roads are strings of light)
vec3 dgrFine(vec2 en, vec3 km, float pxm, out float here) {
  vec2 cu = en / (2.0 * uCH) + 0.5, pu = en / (2.0 * uPH) + 0.5;
  vec4 c = texture2D(uCT, cu);
  float inP = 1.0 - smoothstep(0.42, 0.48, max(abs(pu.x - 0.5), abs(pu.y - 0.5)));
  float wP = inP * smoothstep(1.0, 3.0, 2.0 * uCH / DGR_N * pxm);
  if (wP > 0.0) c = mix(c, texture2D(uPT, pu), wP);
  float tpx = mix(2.0 * uCH, 2.0 * uPH, wP) / DGR_N * pxm;
  vec3 g3 = vec3(en.x, 0.0, -en.y);
  float n1 = dgOct(g3, pxm, 4.0, 256.0, 6), n2 = dgOct(g3 * 1.7 + 3.1, pxm, 3.0, 24.0, 3);
  float e = clamp(0.6 / max(tpx, 1e-3), 0.03, 0.5), rough = (n1 - 0.5) * 0.6 * smoothstep(2.0, 8.0, tpx);
  float W = smoothstep(0.5 - e, 0.5 + e, c.r + rough);
  float A = smoothstep(0.5 - e, 0.5 + e, c.a + rough * 0.5) * (1.0 - W);
  float G = c.g, B = c.b, Fo = max(0.0, 1.0 - c.r - c.g - c.b - c.a), sum = max(G + B + Fo, 1e-4), rest = 1.0 - W - A;
  G *= rest / sum; B *= rest / sum; Fo *= rest / sum;
  vec3 meadow = mix(vec3(0.095, 0.125, 0.07), vec3(0.34, 0.44, 0.15), uDay) * (0.78 + 0.44 * n2);
  meadow = mix(meadow, mix(vec3(0.12, 0.12, 0.07), vec3(0.46, 0.44, 0.20), uDay), smoothstep(0.55, 0.8, n1) * 0.45);
  // mown stripes about 7 m wide, gently wavering, light and dark by turns (features the size of the view while the
  // meadow fills it; the review of the one shot found nothing there but grain), in as they span a few pixels
  float mw = dot(en, vec2(0.80, 0.60)) / 7.0 + 0.35 * sin(dot(en, vec2(-0.60, 0.80)) / 23.0);
  meadow *= 1.0 + 0.16 * sin(mw * 3.14159265) * smoothstep(1.5, 4.0, 7.0 * pxm);
  vec3 under = mix(vec3(0.07, 0.09, 0.055), vec3(0.17, 0.24, 0.09), uDay) * (0.8 + 0.4 * n1);
  float far = smoothstep(0.8 * uTR, uTR, length(en));
  vec3 wood = mix(under, dgrCrown() * (0.85 + 0.3 * n2), uCov * far);
  vec3 built = mix(vec3(0.10, 0.09, 0.085), vec3(0.36, 0.33, 0.30), uDay) * (0.8 + 0.4 * n2);
  // (water at dusk mirrors the sky, as the region's river ribbon; near the old town it takes a little of the banks' light)
  vec3 water = mix(vec3(0.05, 0.07, 0.13), vec3(0.13, 0.23, 0.27), uDay) * (0.9 + 0.2 * n1) + vec3(0.10, 0.07, 0.05) * (1.0 - uDay)
    + vec3(1.0, 0.72, 0.38) * 0.07 * uLit * uLs * (1.0 - uDay) * (1.0 - smoothstep(1500.0, 6000.0, length(en - uRing))) * (0.5 + n2);
  float path = step(c.b + 0.05, c.g + max(0.0, 1.0 - c.r - c.g - c.b - c.a));
  vec3 road = mix(mix(vec3(0.11, 0.105, 0.10), vec3(0.40, 0.39, 0.37), uDay), mix(vec3(0.15, 0.13, 0.10), vec3(0.58, 0.52, 0.40), uDay), path);
  // (the streets carry the light, the blocks between them dimmer: the review of the look, a hierarchy of light)
  here = B * 0.85 + A * (1.0 - path) * 1.9; dgrRoadW = A * (1.0 - path);
  return (W * water + A * road + G * meadow + Fo * wood + B * built) * (1.0 - 0.25 * dgrCloud(en));
}
${DGR_LIT}
`;
// the region's ground colour (globe.js's shader as a function), for the city's ground while it hands over
function dgrRegionSrc() {
  const s = String(typeof DGEO_GROUND_F === 'string' ? DGEO_GROUND_F : '');
  const r = s.replace(/void\s+main\s*\(\s*\)\s*\{/, 'vec3 dgrRegionCol() {').replace('gl_FragColor = vec4(col, 1.0);', 'return col;');
  if (r !== s && r.includes('vec3 dgrRegionCol()') && r.includes('return col;')) return r;
  // (globe.js's shader changed shape: a plain dusk colour instead, and the noise the fine colours need)
  return `uniform sampler2D uLand, uPatch; uniform vec3 uSun; uniform float uPxKm, uPatchKm, uLandKm, uWater;
varying vec3 vDir, vKm; varying vec2 vEN;
${DIVE_OCTAVE}
${DGEO_OCT}
vec3 dgrRegionCol() { return vec3(0.17, 0.13, 0.10); }`;
}
const DGR_GROUND_V = `
attribute vec3 aDir; attribute vec2 aEN;
uniform float uMU;
varying vec3 vDir, vKm, vM, vWN, vWV, vWS; varying vec2 vEN;
void main() {
  vDir = aDir; vEN = aEN; vM = position * uMU; vKm = vM * 0.001;
  vWN = vWV = vWS = vec3(0.0, 1.0, 0.0);   // (the globe's limb only: uLimb 0 here)
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
// The ground's material: one shader for the three grounds (uMU: metres a set unit). uBaseW: the region's colours' weight
// (the city's ground only), and the region's again past the city's texture.
function dgrGroundMat(K, set, unitM) {
  const { THREE } = K, U = dgrU(THREE), T = dgeoTex(THREE), Sn = dgeoSun();
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uMU: { value: unitM }, uBaseW: { value: 0 },
      uLand: { value: T.land }, uPatch: { value: T.patch }, uSun: { value: new THREE.Vector3(Sn[0], Sn[1], Sn[2]) },
      uPxKm: { value: 1 }, uPatchKm: { value: T.patchKm }, uLandKm: { value: T.landKm }, uWater: { value: 0 }, uLimb: { value: 0 } }),
    vertexShader: DGR_GROUND_V, extensions: { derivatives: true },
    fragmentShader: `${dgrRegionSrc()}
${DGR_UNI}
uniform float uBaseW;
varying vec3 vM;
${DGR_FINE}
void main() {
  vec2 en = vec2(vM.x, -vM.z) + uOff;
  float edge = smoothstep(0.86, 0.96, max(abs(en.x), abs(en.y)) / uCH), wb = max(uBaseW, edge);
  float here = 0.0;
  vec3 col = wb < 0.999 ? dgrFine(en, vKm, uPxM, here) : vec3(0.0);
  if (wb > 0.001) col = mix(col, dgrRegionCol(), wb);
  gl_FragColor = vec4(col + dgrLit(en, vKm, uPxM, here), 1.0);
}`,
  });
  // (pushed back, as the region's ground, but by less: it lies on the region's ground's tangent plane, so over it; what
  // a level lays on it draws over it)
  Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  diveClip(m, { shell: true });
  dxReg(m, dgrSw(false));
  set.mats.push(m);
  return m;
}
// A ground: a polar grid about the focus's foot (its rings r0 to r1 in set units, x q apart, nSeg a ring) on the plane y =
// gy of a set's frame, unitM metres a unit; S the spot in the set's units (the plane's en about the spot). Each vertex
// carries its globe direction and its km about GEO.ref (for the region's colours). Stored less the focus F.
function dgrGround(THREE, F, gy, unitM, S, r0, r1, q = 1.22, nSeg = 48) {
  const R = [0];
  for (let r = r0; r < r1 * q; r *= q) R.push(Math.min(r, r1));
  const nV = 1 + (R.length - 1) * nSeg, P = new Float32Array(nV * 3), D = new Float32Array(nV * 3), EN = new Float32Array(nV * 2);
  const sp = geoLocal(DGR.spot[0], DGR.spot[1]);
  const put = (i, x, z) => {
    P[3 * i] = x - F[0]; P[3 * i + 1] = gy - F[1]; P[3 * i + 2] = z - F[2];
    const e = sp[0] + (x - S[0]) * unitM / 1000, n = sp[1] - (z - S[2]) * unitM / 1000, ll = geoLatLon(e, n), d = geoUnit(ll[0], ll[1]);
    D[3 * i] = d[0]; D[3 * i + 1] = d[1]; D[3 * i + 2] = d[2]; EN[2 * i] = e; EN[2 * i + 1] = n;
  };
  put(0, F[0], F[2]);
  for (let k = 1; k < R.length; k++) for (let j = 0; j < nSeg; j++) { const a = 2 * Math.PI * j / nSeg; put(1 + (k - 1) * nSeg + j, F[0] + R[k] * Math.cos(a), F[2] + R[k] * Math.sin(a)); }
  const idx = [], ring = [];
  for (let j = 0; j < nSeg; j++) idx.push(0, 1 + (j + 1) % nSeg, 1 + j);
  ring.push(idx.length);
  for (let k = 1; k + 1 < R.length; k++) {
    for (let j = 0; j < nSeg; j++) {
      const a = 1 + (k - 1) * nSeg + j, b = 1 + (k - 1) * nSeg + (j + 1) % nSeg, c = a + nSeg, d = b + nSeg;
      idx.push(a, b, d, a, d, c);
    }
    ring.push(idx.length);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('aDir', new THREE.BufferAttribute(D, 3));
  g.setAttribute('aEN', new THREE.BufferAttribute(EN, 2));
  g.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  g.userData.dgr = { R, ring };
  return g;
}
// how many of a ground's indices draw at scale s: the rings whose inner radius is inside the view (or the core)
function dgrGroundCount(g, s) {
  const { R, ring } = g.userData.dgr, lim = DIVE.lim * 1.2 / s;
  let n = ring[0];
  for (let k = 1; k < ring.length; k++) { if (R[k] >= lim) break; n = ring[k]; }
  return n;
}
// the shared uniforms at Z (each frame, from whichever ground draws: pure in Z)
// t: the story's time, from the sets that draw while the clouds can show (the city, the park): the clouds' drift; where
// they are out (DGR.cloud) it is 0, so the uniforms stay a function of Z and t wherever they draw
function dgrFrame(Z, t) {
  const U = DGR.U;
  if (!U) return;
  const c = DGR.cloud, cw = dxAb('cloud', DX_CLOUD) ? dgrRamp(Z, [c[0], c[1]]) * (1 - dgrRamp(Z, [c[2], c[3]])) : 0;
  U.uCloud.value = 0.9 * cw;
  if (cw <= 0) U.uT.value = 0; else if (typeof t === 'number') U.uT.value = t;
  U.uPxM.value = divePxu(1) / Math.pow(10, Z) * 2;   // (the view's 2 units are 10^Z metres)
  U.uDay.value = DGR.dayMax * dgrRamp(Z, DGR.day);
  U.uLit.value = diveTier(Math.pow(10, ZL(DIVE_LKEY.city) - Z), DGEO.vieFade[0], null);
  U.uLs.value = dgrRamp(Z, dgrMorph());
  U.uLk.value = 1 - 0.55 * dgrRamp(Z, DGR.lightsDim);
}
// the light from the sun on things (content frame): low in the west-south-west as globe.js's sun, raised for the shading
const DGR_SUN = (() => { const az = DGEO.sunAz * Math.PI / 180, el = 28 * Math.PI / 180; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; })();
const DGR_LAMBERT = `
vec3 dgrLight(vec3 n) { float d = max(0.0, dot(normalize(n), normalize(vec3(${DGR_SUN.map(x => x.toFixed(4)).join(', ')}))));
  return mix(vec3(0.16, 0.17, 0.24), vec3(0.42, 0.44, 0.55), 0.5 + 0.5 * n.y) * mix(0.55, 1.0, uDay) + vec3(1.0, 0.82, 0.62) * d * mix(0.35, 1.0, uDay); }
`;

// --------------------------------------------------------------------------------------------------- the set --
SETS.city = function (K) {
  const { THREE } = K, set = K.newSet('city'), Lkey = DIVE_LKEY.city, L = ZL(Lkey), unitM = ZF('size_city') / 2;
  const Lp = ZL(DIVE_LKEY.park), rp = Math.pow(10, Lp - L);
  const SP = dgeoCity(DGR.spot[0], DGR.spot[1]);   // the spot on the city's ground
  const child = { at: [SP[0], DGEO.cityGy - DGR.gy * rp, SP[2]], q: [0, 0, 0, 1] };
  const regionGone = ZL(DIVE_LKEY.region) - DIVE_TIER.max;   // Z under which the region no longer draws (its ground: gone)
  const S = { T1: {}, T2: {} };
  const st = Z => ({
    ground: Z >= DGR.swapPark && Z <= dgrBase()[0] + 0.4,
    base: 1 - dgrRamp(Z, dgrBase()),
    depth: Z < regionGone + 0.01,
    blocks: Z < DGR.blocksUp[0], up: dgrRamp(Z, DGR.blocksUp),
  });
  Object.assign(set, {
    L, Lkey, child, childKey: 'park', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    // (until its own ground and lights come, the city is the region's glow of Vienna, drawn by region.js: test C)
    paintedBy: { set: 'region', f: [-2.3, -0.6] },
    build(K2, F) {
      set.F = F;
      dgrU(THREE);
      if (!DGR.map) { dgrMap(); return true; }
      if (!S.T1.tex) { dgrTexStep(THREE, S.T1, DGR.cityHalf, DGR.texN); if (S.T1.tex) DGR.U.uCT.value = S.T1.tex; return true; }
      if (!S.T2.tex) { dgrTexStep(THREE, S.T2, DGR.parkHalf, DGR.texN); if (S.T2.tex) { DGR.U.uPT.value = S.T2.tex; DGR.tex = [S.T1.tex, S.T2.tex]; } return true; }
      // the focus's offset from the spot (metres, east and north): every ground's textures sit about the spot
      DGR.U.uOff.value.set((F[0] - SP[0]) * unitM, -(F[2] - SP[2]) * unitM);
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, DGEO.cityGy, unitM, SP, 1e-4, 4, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm);
        S.ground.renderOrder = 16; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      dgrBlocks(K, set, S, F, SP, unitM);
      S.ground.visible = S.blocks.visible = false;
      set.prime = [S.T1.tex, S.T2.tex, S.geo, S.bgeo];
      return false;
    },
    update(P, t) {
      const Z = P.dz, w = st(Z), s = Math.pow(10, L - Z);
      if (!S.blocks) return;
      dgrFrame(Z, t);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, s));
      S.gm.uniforms.uBaseW.value = w.base;
      S.gm.uniforms.uPxKm.value = DGR.U.uPxM.value * 1000;
      S.gm.depthWrite = w.depth;
      const n = w.blocks ? diveRingCount(S.rings, s) : 0;
      S.blocks.visible = w.blocks && n > 0;
      S.blocks.count = n;
      S.bm.uniforms.uH.value = w.up;
    },
    // whether its ground draws at Z (region.js leaves its own cap out under it)
    groundOn(Z) { return !!S.ground && st(Z).ground; },
    // the ground fills the view once the region's colours begin to give way (before, the region's ground does)
    cover(Z) { return st(Z).ground && Z <= dgrBase()[0] ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('city')) || !S.blocks) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), nb = w.blocks ? diveRingCount(S.rings, Math.pow(10, lf)) : 0;
      return { draws: (w.ground ? 1 : 0) + (nb ? 1 : 0), tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + nb * 10, points: 0, segs: 0 };
    },
  });
  return set;
};

// The blocks: perimeter blocks with a court, in districts (each its own street grid, turned), where the classifier says
// built; none within DGR.blockClear of the spot nor in the fair; sorted into focus rings, drawn nearest first.
function dgrBlocks(K, set, S, F, SP, unitM) {
  const { THREE } = K, r = dgrRng(4242), M = dgrMap(), R = DGR.blockR, o = [0, 0, 0, 0];
  // the districts: seeded centres, each a grid angle
  const C = [];
  for (let i = 0; i < 40; i++) { const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * (R + 600); C.push([Math.cos(a) * d, Math.sin(a) * d, r() * Math.PI / 2]); }
  C.push([M.ringC[0], M.ringC[1], 0.35]);
  const near = (e, n) => { let b = 0, bd = Infinity; C.forEach((c, i) => { const d = (e - c[0]) ** 2 + (n - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const B = [], pitch = 104;
  C.forEach((c, ci) => {
    const ca = Math.cos(c[2]), sa = Math.sin(c[2]), ext = 1700;
    for (let u = -ext; u <= ext; u += pitch) for (let v = -ext; v <= ext; v += pitch) {
      const e = c[0] + u * ca - v * sa, n = c[1] + u * sa + v * ca, rr = Math.hypot(e, n);
      if (rr > R || rr < DGR.blockClear || near(e, n) !== ci) continue;
      if (Math.hypot(e - M.fair[0], n - M.fair[1]) < M.fair[2] + 60) continue;
      dgrCls(e, n, 40, o);
      if (o[2] < 0.5 || o[0] > 0.02 || o[3] > 0.3 || r() > o[2]) continue;
      const w = 62 + 24 * r(), d = 58 + 26 * r(), h = 11 + 13 * o[2] + 5 * r();
      B.push({ e, n, a: c[2], w, d, h, t: r() });
    }
  });
  // one box less its floor, y from 0 to 1, x and z from -0.5 to 0.5
  const pos = [], nor = [], loc = [];
  const face = (n, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); nor.push(...n); loc.push(p[0], p[1], p[2]); } };
  const h = 0.5;
  face([0, 1, 0], [-h, 1, -h], [-h, 1, h], [h, 1, h], [h, 1, -h]);
  face([1, 0, 0], [h, 0, -h], [h, 1, -h], [h, 1, h], [h, 0, h]);
  face([-1, 0, 0], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-h, 0, -h]);
  face([0, 0, 1], [h, 0, h], [h, 1, h], [-h, 1, h], [-h, 0, h]);
  face([0, 0, -1], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [h, 0, -h]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  // per block: its size in metres (for the windows) and a tint
  const n = B.length, cen = new Float64Array(n * 3);
  B.forEach((b, i) => { cen[3 * i] = SP[0] + b.e / unitM; cen[3 * i + 1] = DGEO.cityGy; cen[3 * i + 2] = SP[2] - b.n / unitM; });
  S.rings = diveRings(cen, F, 300 / unitM);
  const aS = new Float32Array(n * 4);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3();
  Array.from(S.rings.order).forEach((bi, i) => {
    const b = B[bi];
    aS[4 * i] = b.w; aS[4 * i + 1] = b.h; aS[4 * i + 2] = b.d; aS[4 * i + 3] = b.t;
  });
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4));
  g.computeBoundingSphere();
  const U = dgrU(THREE);
  const bm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uMU: { value: unitM }, uH: { value: 0 } }),
    vertexShader: `attribute vec4 aS; uniform float uMU, uH;
varying vec3 vM, vN, vL; varying vec4 vS;
void main() {
  vec3 p = position; p.y *= uH;
  vec4 w = instanceMatrix * vec4(p, 1.0);
  vM = w.xyz * uMU; vN = normalize(mat3(instanceMatrix) * normal); vL = position; vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * w;
}`,
    fragmentShader: `${DIVE_OCTAVE}
${DGEO_OCT}
${DGR_UNI}
const bool DX_BLOCKLIGHT = ${DX_BLOCKLIGHT};
uniform float uH;
varying vec3 vM, vN, vL; varying vec4 vS;
${DGR_FINE}
${DGR_LAMBERT}
void main() {
  vec2 en = vec2(vM.x, -vM.z) + uOff;
  float k = ${dgrK(DX_LONG_RAMPS)}, here = 0.0;
  float court = step(max(abs(vL.x), abs(vL.z)), 0.5 - 14.0 / max(vS.x, vS.z));
  vec3 g = vec3(0.0);
  if (k < 0.999) {
    g = dgrFine(en, vM * 0.001, uPxM, here);
    // (the lights sit on the blocks before the blocks stand up: as the ground's lights dim to the streets (uLk) the
    // blocks' footprints keep theirs and their courts go dark, so the mottle breaks into lit blocks; at uLk 1, the
    // blocks' first frame, exactly the ground's. DX_BLOCKLIGHT false: as the ground)
    float lk = DX_BLOCKLIGHT ? (1.0 - 0.7 * court * (1.0 - uLk) / 0.55) / max(uLk, 0.45) : 1.0;
    g += dgrLit(en, vM * 0.001, uPxM, here) * lk;
  }
  vec3 n = normalize(vN), lt = dgrLight(n);
  // roofs in five tones (tile, dark tile, two greys, an old copper), a lighter parapet; the court a garden, never a
  // black hole; walls warm on the sun's side and cool in the shade (the review of the look: a waffle before)
  float rt = floor(fract(vS.w * 7.3) * 5.0);
  vec3 roof = rt < 1.0 ? vec3(0.46, 0.24, 0.17) : rt < 2.0 ? vec3(0.32, 0.20, 0.17) : rt < 3.0 ? vec3(0.37, 0.36, 0.35) : rt < 4.0 ? vec3(0.44, 0.40, 0.35) : vec3(0.27, 0.36, 0.32);
  roof *= (0.88 + 0.24 * fract(vS.w * 13.1)) * (1.0 + 0.22 * smoothstep(0.43, 0.5, max(abs(vL.x), abs(vL.z))));
  vec3 courtC = mix(dgrCrown() * 1.15, vec3(0.16, 0.15, 0.11), 0.35) * lt + vec3(1.0, 0.75, 0.45) * 0.10 * uLit * (1.0 - 0.6 * uDay);
  roof = mix(roof * lt, courtC, court);
  float sd = smoothstep(-0.1, 0.5, dot(n, normalize(vec3(${DGR_SUN.map(x => x.toFixed(4)).join(', ')}))));
  vec3 wall = mix(vec3(0.62, 0.55, 0.45), vec3(0.70, 0.66, 0.60), fract(vS.w * 3.1)) * lt * mix(vec3(0.55, 0.60, 0.74), vec3(1.25, 1.17, 1.05), sd);
  float u = (abs(n.x) > 0.5 ? vL.z * vS.z : vL.x * vS.x), fl = vL.y * vS.y * uH;
  vec2 cell = vec2(floor(u / 3.6), floor(fl / 3.3)), fc = vec2(fract(u / 3.6), fract(fl / 3.3));
  float win = step(0.3, fc.x) * step(fc.x, 0.75) * step(0.3, fc.y) * step(fc.y, 0.8) * step(0.8, fl);
  float on = step(0.55, fract(sin(dot(cell + vS.w * 17.0, vec2(12.9898, 78.233))) * 43758.5453));
  wall += vec3(1.0, 0.75, 0.45) * win * on * uLit * mix(1.25, 0.35, uDay / ${DGR.dayMax.toFixed(2)});
  vec3 col = n.y > 0.5 ? roof : wall;
  gl_FragColor = vec4(mix(g, col, k), 1.0);
}`,
  });
  diveClip(bm, { shell: true, pos: 'w.xyz' });
  dxReg(bm, dgrSw(true));
  set.mats.push(bm);
  const mesh = new THREE.InstancedMesh(g, bm, n);
  Array.from(S.rings.order).forEach((bi, i) => {
    const b = B[bi];
    v.set(cen[3 * bi] - F[0], cen[3 * bi + 1] - F[1], cen[3 * bi + 2] - F[2]);
    q.setFromAxisAngle(ax, b.a); sc.set(b.w / unitM, b.h / unitM, b.d / unitM);
    m4.compose(v, q, sc); mesh.setMatrixAt(i, m4);
  });
  mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 17;
  set.group.add(mesh);
  S.blocks = mesh; S.bm = bm; S.bgeo = g; S.nBlocks = n;
}

// The park (WP4; src/SPEC.md sections 2 to 5): the Prater about the meadow by the wheel: the ground (city.js's shader, its
// finer texture), the wood as single trees within DGR.treeR of the spot, the avenue's chestnuts, the Giant Ferris Wheel at
// its true height (FACTS wheel_h) and a few dozen people on the meadows. Generic people, no faces, no likeness.
// Its frame: the city's axes (x east, y up, -z north), one unit half of size_park, its origin DGR.gy units under the
// spot's ground (the spot: the picnic, its child).
// What it draws (focus-relative, float32):
//   the ground   from Z DGR.swapPark to DGR.swapPicnic (before, the city's ground; after, the picnic's: the same shader)
//   the trees    one point each (a shaded ball, its crown's true size; under a pixel its alpha is the area it covers, so
//                the wood keeps its mean colour from the first frame; they fade out towards DGR.treeR, where the ground's
//                own mean of them takes over)
//   the wheel    lines (rims, spokes, legs; each under a pixel drawn at one with alpha its true width) and its cabins as
//                points while small, then one mesh (rims, cabins, towers) once a metre is a pixel; its glow the park's speck
//   the people   points while a person is under 4 px, then three instanced meshes (standing, sitting, lying)
// Shared with picnic.js (pasted right after this file): DPARK, dgrPeople.

// Switches for the review of the look (2 December 2026), each a line: false gives the earlier way
const DX_SHADOWS = true;   // the trees' and the people's shadows on the lawn, in the sun the narration speaks of: one more
                           // dot each in the same Points draw (no new draw; a tree's only where it falls on open
                           // ground, the wood's edge and the avenue: the rest lie under other crowns; measure)
const DPARK = {
  wheelDiam: 0.94,          // the wheel's diameter as a share of its height (FACTS wheel_h; drawn)
  cabins: 15, rimGap: 5.2, rimW: 0.8,   // cabins; metres between the rims; a rim's width (drawn, illustrative)
  axle: 215,                // the axle's bearing (degrees from north): its face towards the meadow
  crown: [4.5, 7.5],        // a tree's crown radius, m (from, to); the trunk's height under it, m
  trunk: 4,
  allee: 13, alleeStep: 9,  // the avenue's chestnuts: m either side of its line, m apart
  people: 44, near: 40, far: 460,   // the park's people: how many, m from the spot (the picnic's own within DPARK.near)
  meshPx: 4,                // a person, a cabin, a rim: points or lines under this many pixels, meshes over
};

// ----------------------------------------------------------------------------------------------- the people --
// A generic person, three ways (standing, sitting, lying on the back), built from boxes in metres, +z ahead, feet at y 0:
// position, normal, aPart (0 skin, 1 shirt, 2 trousers). No face, no likeness: a shape and three colours.
function dgrFigure(THREE, pose) {
  const P = [], N = [], A = [];
  const box = (x0, y0, z0, x1, y1, z1, part) => {
    const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const F = [[[0, 0, -1], 1, 0, 3, 2], [[0, 0, 1], 4, 5, 6, 7], [[-1, 0, 0], 0, 4, 7, 3], [[1, 0, 0], 5, 1, 2, 6], [[0, 1, 0], 3, 7, 6, 2], [[0, -1, 0], 0, 1, 5, 4]];
    for (const f of F) for (const i of [f[1], f[2], f[3], f[1], f[3], f[4]]) { P.push(...v[i]); N.push(...f[0]); A.push(part); }
  };
  const head = (cx, cy, cz) => {
    const g = new THREE.SphereGeometry(0.105, 6, 4).toNonIndexed();
    g.scale(1, 1.15, 1.05); g.translate(cx, cy, cz);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) A.push(0);
  };
  if (pose === 0) {
    box(-0.16, 0, -0.07, -0.03, 0.82, 0.08, 2); box(0.03, 0, -0.07, 0.16, 0.82, 0.08, 2);
    box(-0.19, 0.82, -0.11, 0.19, 1.44, 0.11, 1);
    box(-0.29, 0.86, -0.05, -0.20, 1.42, 0.05, 1); box(0.20, 0.86, -0.05, 0.29, 1.42, 0.05, 1);
    box(-0.285, 0.74, -0.04, -0.205, 0.86, 0.04, 0); box(0.205, 0.74, -0.04, 0.285, 0.86, 0.04, 0);
    head(0, 1.585, 0);
  } else if (pose === 1) {
    box(-0.16, 0, 0.02, -0.03, 0.14, 0.88, 2); box(0.03, 0, 0.02, 0.16, 0.14, 0.88, 2);
    box(-0.19, 0.06, -0.12, 0.19, 0.66, 0.10, 1);
    box(-0.29, 0.12, -0.06, -0.20, 0.62, 0.05, 1); box(0.20, 0.12, -0.06, 0.29, 0.62, 0.05, 1);
    box(-0.285, 0.06, -0.05, -0.205, 0.14, 0.05, 0); box(0.205, 0.06, -0.05, 0.285, 0.14, 0.05, 0);
    head(0, 0.80, -0.01);
  } else {
    box(-0.16, 0, 0, -0.03, 0.14, 0.82, 2); box(0.03, 0, 0, 0.16, 0.14, 0.82, 2);
    box(-0.19, 0, 0.82, 0.19, 0.22, 1.44, 1);
    box(-0.29, 0, 0.86, -0.20, 0.10, 1.42, 1); box(0.20, 0, 0.86, 0.29, 0.10, 1.42, 1);
    box(-0.285, 0, 0.74, -0.205, 0.08, 0.86, 0); box(0.205, 0, 0.74, 0.285, 0.08, 0.86, 0);
    head(0, 0.12, 1.585);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(A, 1));
  return g;
}
// people's colours (ours): skin tones of every kind, summer shirts, trousers
const DGR_SKIN = ['#f1c7a5', '#e0ac85', '#c68863', '#a86b47', '#8a5434', '#6b3f26', '#4e2c1b', '#d9a07a'];
const DGR_SHIRT = ['#e04f3f', '#f2c14e', '#3f8fd2', '#ffffff', '#5bb36a', '#d46fb0', '#2e3a55', '#f08a3c', '#8e6fd8', '#45b5aa'];
const DGR_PANTS = ['#2f4a72', '#3a3a40', '#c7b28a', '#5a4a3a', '#7d8fa6', '#1f2730'];
// Dots: one Points draw a level for everything it draws as points (trees, cabins, people while small, its speck). Each
// dot: position (set units, less the focus), aCol, aSz (its diameter, set units), aK (0 a flat disc in aCol, dimmed at
// dusk; 1 a tree: a shaded ball in the crown's colour, aCol.r its tint, fading out towards DGR.treeR; 2 the speck: a
// glow in aCol, times uW; 3 a cabin: lit at dusk; 4 a flat disc times uW; 5 a shadow: a soft dark ellipse flat on the
// ground, aCol its half-length along the sun's way and half-width (set units) and its darkness), aHide (hidden once a
// metre is this many pixels: its mesh then draws). Under a pixel a dot draws at one with alpha the area it covers.
// The shadows come first in a draw (dgrShadow), so whatever stands on them draws over them; each is drawn at the depth
// of the ground's nearest point under its sprite, so the ground never hides part of it.
function dgrDots(K, set, D, unitM, ro) {
  const { THREE } = K, U = dgrU(THREE), n = D.length;
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3), Sz = new Float32Array(n), Kk = new Float32Array(n), Hd = new Float32Array(n);
  D.forEach((d, i) => { P.set(d.p, 3 * i); C.set(d.c, 3 * i); Sz[i] = d.sz; Kk[i] = d.k; Hd[i] = d.hide || 1e9; });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
  g.setAttribute('aSz', new THREE.BufferAttribute(Sz, 1));
  g.setAttribute('aK', new THREE.BufferAttribute(Kk, 1));
  g.setAttribute('aHide', new THREE.BufferAttribute(Hd, 1));
  g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uW: { value: 0 } }),
    vertexShader: `attribute vec3 aCol; attribute float aSz, aK, aHide; uniform float uPx, uMU, uTR, uPxM, uDay; uniform vec2 uOff;
${DGR_CLOUD}
varying vec3 vC; varying float vA, vK, vPx, vCl; varying vec4 vE;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float kp = uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), px = aSz * kp;
  vec2 en = vec2(position.x, -position.z) * uMU + uOff;
  vA = clamp(px * px, 0.0, 1.0); vC = aCol; vK = aK; vE = vec4(0.0); vCl = dgrCloud(en);
  if (aK > 0.5 && aK < 1.5 || aK > 4.5) vA *= 1.0 - smoothstep(0.8 * uTR, uTR, length(en));
  if (aK > 4.5) {
    // a shadow: its two half-axes on screen (pixels), each at least 0.7 px with its darkness spread; the sprite is the
    // ellipse's own bounding square (not the circle round it: a half to a fifth fewer fragments); vE maps the sprite's
    // square to the ellipse's own unit disc
    vec3 ua = mat3(modelViewMatrix) * (vec3(${DGR_SHADOW.map(x => x.toFixed(4)).join(', ')}) * aCol.x);
    vec3 ub = mat3(modelViewMatrix) * (vec3(${[-DGR_SHADOW[2], 0, DGR_SHADOW[0]].map(x => x.toFixed(4)).join(', ')}) * aCol.y);
    float sc = length(mat3(modelViewMatrix) * vec3(1.0, 0.0, 0.0));   // (kp is pixels a set unit; ua, ub in view units)
    vec2 A = ua.xy * kp / sc, B = ub.xy * kp / sc;
    float fa = max(1.0, 0.7 / max(length(A), 1e-5)), fb = max(1.0, 0.7 / max(length(B), 1e-5));
    A *= fa; B *= fb; px = 2.0 * max(length(vec2(A.x, B.x)), length(vec2(A.y, B.y)));
    float det = A.x * B.y - A.y * B.x;
    vE = vec4(B.y, -B.x, -A.y, A.x) * (0.5 * px / (abs(det) > 1e-6 ? det : 1e-6));
    // (darker in full sun, none under a cloud or at dusk; out as it outgrows the largest sprite)
    vA = aCol.z / (fa * fb) * (1.0 - vCl) * (uDay / ${DGR.dayMax.toFixed(2)}) * (1.0 - smoothstep(200.0, 320.0, px)) * (1.0 - smoothstep(0.8 * uTR, uTR, length(en)));
    // (its depth: the ground's nearest under the whole sprite, from the ground's slope in view: never behind the ground)
    vec3 gn = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
    vec4 cn = projectionMatrix * vec4(mv.xy, mv.z + min(0.5 * px / kp * sc * length(gn.xy) / max(abs(gn.z), 0.05), -0.3 * mv.z), 1.0);
    gl_Position.z = cn.z / cn.w * gl_Position.w;
  }
  if (uPxM >= aHide) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vPx = clamp(px, 1.0, 512.0); gl_PointSize = vPx; }`,
    fragmentShader: `${DGR_UNI}
uniform float uW;
varying vec3 vC; varying float vA, vK, vPx, vCl; varying vec4 vE;
void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (vK < 4.5 && r2 > 1.0) discard;   // (a shadow fills its square: its own test)
  if (vK > 4.5) { vec2 q = vec2(c.x, -c.y), st = vec2(dot(vE.xy, q), dot(vE.zw, q)); float e = dot(st, st); if (e > 1.0) discard;
    gl_FragColor = vec4(0.02, 0.035, 0.05, vA * (1.0 - smoothstep(0.3, 1.0, e))); return; }
  vec3 col = vC * mix(0.45, 1.0, uDay); float a = vA;
  if (vK > 0.5 && vK < 1.5) { vec3 nr = vec3(c.x, -c.y, sqrt(1.0 - r2)); col = dgrCrown() * (0.85 + 0.3 * vC.r) * (0.55 + 0.45 * dot(nr, normalize(vec3(-0.5, 0.6, 0.6))));
    // (in a cloud's shadow; the limb softened by colour over its last 2.5 px, towards the wood's shade, as DIVE_BALL's
    // limb: the crowns write no depth but a hard disc's edge flickers in a headset)
    col *= 1.0 - 0.25 * vCl;
    col = mix(col, dgrCrown() * 0.55, 0.6 * smoothstep(3.0, 8.0, vPx) * smoothstep(1.0 - 2.5 / max(vPx, 3.0), 1.0, sqrt(r2))); }
  else if (vK > 1.5 && vK < 2.5) { col = vC; a *= uW * (1.0 - r2); }
  else if (vK > 3.5) a *= uW;
  else if (vK > 2.5) col = mix(vec3(0.95, 0.45, 0.28), vec3(0.72, 0.16, 0.12), uDay);
  gl_FragColor = vec4(col, a); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(m);
  set.mats.push(m);
  const pts = new THREE.Points(g, m); pts.renderOrder = ro; pts.frustumCulled = false;
  set.group.add(pts);
  return { pts, geo: g, mat: m, n };
}
// The shadows (the sun of DGR_SUN, the one the things are lit by): the way a shadow falls on the ground (unit, the sets'
// frame: x east, -z north), and the shadow's dot of a thing standing at e, n (m about the spot) on a ground at y = gy of a
// frame of unitM metres a unit (F the focus): a ball of radius r whose middle is h over the ground, or a figure h tall
// (r its half-width) when fig; k its darkness
const DGR_SHADOW = (() => { const l = Math.hypot(DGR_SUN[0], DGR_SUN[2]); return [-DGR_SUN[0] / l, 0, -DGR_SUN[2] / l]; })();
function dgrShadow(e, n, h, r, k, unitM, gy, F, fig) {
  const sl = Math.hypot(DGR_SUN[0], DGR_SUN[2]), tn = DGR_SUN[1] / sl, sn = DGR_SUN[1];
  const off = fig ? h / tn / 2 : h / tn, a = fig ? h / tn / 2 + r : r / sn, d = DGR_SHADOW;
  const pe = e + d[0] * off, pn = n - d[2] * off;
  return { p: [pe / unitM - F[0], gy + 0.01 / unitM - F[1], -pn / unitM - F[2]], c: [a / unitM, r / unitM, k], sz: 2 * a / unitM, k: 5 };
}
// A list of people { e, n (m about the spot), pose, yaw (rad), skin, shirt, pants } in a set's frame (unitM metres a unit,
// its ground at y = gy, F the focus): their dots (for dgrDots: hidden once a person is DPARK.meshPx pixels tall) and one
// instanced mesh holding the three poses (each instance draws its own: the others fold away). Returns { dots, mesh, geo,
// update(pxm), counts(pxm) }.
function dgrPeople(K, set, list, unitM, gy, F, ro) {
  const { THREE } = K, U = dgrU(THREE), n = list.length, col = h => K.rgb(h), hide = DPARK.meshPx / 1.7;
  // (the shadows first: dgrDots draws in order; shadowN of them; a person standing, sitting or lying)
  const shadows = DX_SHADOWS ? list.map(p => dgrShadow(p.e, p.n, [1.7, 0.9, 0.25][p.pose], [0.24, 0.32, 0.4][p.pose], 0.42, unitM, gy, F, true)) : [];
  const dots = shadows.concat(list.map(p => ({ p: [p.e / unitM - F[0], gy + (p.pose === 0 ? 0.85 : p.pose === 1 ? 0.45 : 0.12) / unitM - F[1], -p.n / unitM - F[2]],
    c: col(p.shirt), sz: (p.pose === 0 ? 1.0 : p.pose === 1 ? 0.7 : 0.9) / unitM, k: 0, hide })));
  // the three poses in one geometry, aP the pose of each vertex
  const parts = [0, 1, 2].map(k => dgrFigure(THREE, k)), cat = (name, sz) => { const out = []; for (const g of parts) out.push(...g.attributes[name].array); return new THREE.Float32BufferAttribute(out, sz); };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', cat('position', 3)); g.setAttribute('normal', cat('normal', 3)); g.setAttribute('aPart', cat('aPart', 1));
  const aP = []; parts.forEach((q, k) => { for (let i = 0; i < q.attributes.position.count; i++) aP.push(k); });
  g.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 1));
  const triPose = parts.map(q => q.attributes.position.count / 3);
  const mat = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U),
    vertexShader: `attribute float aPart, aP, aPose; attribute vec3 aC0, aC1, aC2; varying vec3 vN, vC;
void main() { vec4 w = instanceMatrix * vec4(position, 1.0); vN = mat3(instanceMatrix) * normal;
  vC = aPart < 0.5 ? aC0 : aPart < 1.5 ? aC1 : aC2; gl_Position = projectionMatrix * modelViewMatrix * w;
  if (abs(aP - aPose) > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `${DGR_UNI}
varying vec3 vN, vC;
${DGR_LAMBERT}
void main() { gl_FragColor = vec4(vC * dgrLight(normalize(vN)), 1.0); }`,
  });
  diveClip(mat, { shell: true, pos: '(instanceMatrix * vec4(position, 1.0)).xyz' });
  set.mats.push(mat);
  const c0 = new Float32Array(n * 3), c1 = new Float32Array(n * 3), c2 = new Float32Array(n * 3), ps = new Float32Array(n);
  const im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1 / unitM, 1 / unitM, 1 / unitM), ax = new THREE.Vector3(0, 1, 0);
  list.forEach((p, i) => {
    v.set(p.e / unitM - F[0], gy - F[1], -p.n / unitM - F[2]); q.setFromAxisAngle(ax, p.yaw);
    m4.compose(v, q, sc); im.setMatrixAt(i, m4);
    c0.set(col(p.skin), 3 * i); c1.set(col(p.shirt), 3 * i); c2.set(col(p.pants), 3 * i); ps[i] = p.pose;
  });
  g.setAttribute('aC0', new THREE.InstancedBufferAttribute(c0, 3)); g.setAttribute('aC1', new THREE.InstancedBufferAttribute(c1, 3));
  g.setAttribute('aC2', new THREE.InstancedBufferAttribute(c2, 3)); g.setAttribute('aPose', new THREE.InstancedBufferAttribute(ps, 1));
  g.computeBoundingSphere();
  im.renderOrder = ro; im.frustumCulled = false; im.visible = false;
  set.group.add(im);
  const tri = list.reduce((s, p) => s + triPose[p.pose], 0);
  // a person is a mesh once its height is DPARK.meshPx pixels (at the focus: a function of Z alone)
  const big = pxm => pxm >= hide;
  return {
    dots, shadowN: shadows.length, mesh: im, geo: g,
    update(pxm) { im.visible = big(pxm); },
    counts(pxm) { const b = big(pxm); return { draws: b ? 1 : 0, tris: b ? tri : 0, points: b ? 0 : n }; },
  };
}
// n people about the spot, from r0 to r1 m, standing only where ok(e, n) (a meadow, no path): seeded
function dgrCrowd(seed, count, r0, r1, ok) {
  const r = dgrRng(seed), out = [], pick = a => a[Math.floor(r() * a.length)];
  for (let t = 0; out.length < count && t < count * 200; t++) {
    const a = r() * 2 * Math.PI, d = r0 + (r1 - r0) * Math.sqrt(r()), e = Math.cos(a) * d, n = Math.sin(a) * d;
    if (!ok(e, n)) continue;
    const pose = r() < 0.4 ? 0 : r() < 0.6 ? 1 : 2, base = { e, n, pose, yaw: r() * 2 * Math.PI, skin: pick(DGR_SKIN), shirt: pick(DGR_SHIRT), pants: pick(DGR_PANTS) };
    out.push(base);
    // (some sit or lie in twos)
    if (pose && r() < 0.45 && out.length < count) out.push({ e: e + 0.9 * Math.cos(base.yaw), n: n - 0.9 * Math.sin(base.yaw), pose: r() < 0.5 ? 1 : 2, yaw: base.yaw + (r() - 0.5) * 0.6, skin: pick(DGR_SKIN), shirt: pick(DGR_SHIRT), pants: pick(DGR_PANTS) });
  }
  return out;
}

// --------------------------------------------------------------------------------------------------- the set --
SETS.park = function (K) {
  const { THREE } = K, set = K.newSet('park'), Lkey = DIVE_LKEY.park, L = ZL(Lkey), unitM = ZF('size_park') / 2, gy = DGR.gy;
  const rp = Math.pow(10, ZL(DIVE_LKEY.picnic) - L);
  const child = { at: [0, gy - gy * rp, 0], q: [0, 0, 0, 1] };
  const SP = [0, gy, 0], S = {};
  const Hw = ZF('wheel_h'), D = DPARK.wheelDiam * Hw, axY = Hw - D / 2;
  const st = Z => {
    const pxm = divePxu(1) / Math.pow(10, Z) * 2, lf = L - Z;
    return {
      pxm, ground: Z <= DGR.swapPark && Z > DGR.swapPicnic,
      speck: diveTier(Math.pow(10, lf), DIVE_TIER.speck[0], DIVE_TIER.speck[1] + 0.3) * (1 - dgrSmooth(0.8, 2.5, D * pxm)),
      mesh: pxm >= 1,
    };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'picnic', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const U = dgrU(THREE);
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, gy, unitM, SP, 2e-5, 3, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm); S.ground.renderOrder = 19; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      if (!S.tdots) { S.tdots = dgrTrees(F, unitM, gy); return true; }
      if (!S.wheel) { dgrWheel(K, set, S, F, unitM, gy, Hw, D, axY, U); return true; }
      const Mx = dgrMap();
      S.people = dgrPeople(K, set, dgrCrowd(77, DPARK.people, DPARK.near, DPARK.far, (e, n) => {
        const o = dgrCls(e, n, 3, [0, 0, 0, 0]);
        return o[1] > 0.9 && Math.hypot(e - Mx.fair[0], n - Mx.fair[1]) > Mx.fair[2];
      }), unitM, gy, F, 21);
      // (trees nearest the focus last, so the nearer draw over the farther)
      // (the shadows first, under everything)
      const all = S.tdots.concat(S.wdots, S.people.dots), fd = d => d.p[0] * d.p[0] + d.p[1] * d.p[1] + d.p[2] * d.p[2];
      all.sort((a, b) => (b.k === 5) - (a.k === 5) || fd(b) - fd(a));
      S.dots = dgrDots(K, set, all, unitM, 20);
      S.shN = all.reduce((n, d) => n + (d.k === 5 ? 1 : 0), 0);   // (the shadows lead the draw: the bench's dive.shadows)
      S.ground.visible = S.dots.pts.visible = false;
      set.prime = [S.geo, S.dots.geo, S.wgeo, S.lgeo, S.people.geo];
      return false;
    },
    update(P, t) {
      const Z = P.dz, w = st(Z);
      if (!S.people) return;
      dgrFrame(Z, t);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, Math.pow(10, L - Z)));
      S.dots.pts.visible = true; S.dots.mat.uniforms.uW.value = w.speck;
      dgrShadowsOn(S.dots.geo, S.shN);
      S.lines.visible = true;
      S.lm.uniforms.uMesh.value = w.mesh ? 1 : 0;
      S.wheel.visible = w.mesh;
      S.people.update(w.pxm);
    },
    // the ground fills the view while it draws
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('park')) || !S.people) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), pc = S.people.counts(w.pxm);
      return {
        draws: (w.ground ? 1 : 0) + 2 + (w.mesh ? 1 : 0) + pc.draws,
        tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + (w.mesh ? S.wgeo.attributes.position.count / 3 : 0) + pc.tris,
        points: S.dots.n - (w.mesh ? DPARK.cabins : 0) - (pc.draws ? S.people.dots.length - S.people.shadowN : 0),
        segs: S.lgeo.attributes.position.count / 2,
      };
    },
  });
  return set;
};

// The trees: the wood (the classifier's rest) within DGR.treeR of the spot as single trees on a jittered grid, so their
// crowns cover DGR.crownCover of it; the avenue's chestnuts. One dot each (dgrDots: a shaded ball).
function dgrTrees(F, unitM, gy) {
  const r = dgrRng(9191), M = dgrMap(), R = DGR.treeR, [c0, c1] = DPARK.crown, cm = (c0 + c1) / 2;
  const cell = Math.sqrt(Math.PI * cm * cm / DGR.crownCover), T = [];
  for (let y = -R; y < R; y += cell) for (let x = -R; x < R; x += cell) {
    const e = x + r() * cell, n = y + r() * cell, cr = c0 + (c1 - c0) * r(), p = r(), t = r();
    if (Math.hypot(e, n) > R) continue;
    if (p > dgrWood(e, n, 4)) continue;
    T.push([e, n, cr, t]);
  }
  // the avenue's chestnuts, both sides
  const a = M.allee.p, dx = a[2] - a[0], dy = a[3] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  for (let s = 0; s < l; s += DPARK.alleeStep) for (const side of [-1, 1]) {
    const e = a[0] + ux * s - uy * DPARK.allee * side, n = a[1] + uy * s + ux * DPARK.allee * side;
    if (Math.hypot(e, n) < R && dgrCls(e, n, 4, [0, 0, 0, 0])[0] < 0.1) T.push([e, n, 4.2 + r(), r()]);
  }
  const out = T.map(q => ({ p: [q[0] / unitM - F[0], gy + (DPARK.trunk + q[2]) / unitM - F[1], -q[1] / unitM - F[2]], c: [q[3], 0, 0], sz: 2 * q[2] / unitM, k: 1 }));
  // (a tree's shadow only where it falls on open ground: one cast into the wood lies under other crowns, unseen, and
  // would only cost fill; the shadow's middle or its far end out of the wood)
  if (!DX_SHADOWS) return out;
  const sl = Math.hypot(DGR_SUN[0], DGR_SUN[2]), tn = DGR_SUN[1] / sl, d = DGR_SHADOW;
  const open = q => { const off = (DPARK.trunk + q[2]) / tn, a = q[2] / DGR_SUN[1];
    return [off, off + a].some(o => dgrWood(q[0] + d[0] * o, q[1] - d[2] * o, 4) < 0.5); };
  return out.concat(T.filter(open).map(q => dgrShadow(q[0], q[1], DPARK.trunk + q[2], q[2], 0.36, unitM, gy, F, false)));
}

// the bench's switch dive.shadows (dive.js dxAb; 3 December 2026): false leaves out the first n dots of a draw, its
// shadows (they lead it); outside a bench job the draw range is never touched
function dgrShadowsOn(g, n) {
  const off = n > 0 && !dxAb('shadows', DX_SHADOWS);
  if (off || g.drawRange.start) g.setDrawRange(off ? n : 0, Infinity);
}
// The Giant Ferris Wheel (drawn after it: FACTS wheel_h; its cabins, rims and towers illustrative): built in metres about
// its foot (u along its face, y up, w along the axle), then set into the park's units.
function dgrWheel(K, set, S, F, unitM, gy, Hw, D, axY, U) {
  const { THREE } = K, wp = dgrM(DGR.wheel[0], DGR.wheel[1]), b = DPARK.axle * Math.PI / 180;
  const W = [Math.sin(b), 0, -Math.cos(b)], Uu = [-W[2], 0, W[0]];   // the axle (east, up, south), across its face
  const at = (u, y, w) => [wp[0] / unitM + (u * Uu[0] + w * W[0]) / unitM - F[0], gy + y / unitM - F[1], -wp[1] / unitM + (u * Uu[2] + w * W[2]) / unitM - F[2]];
  const R = D / 2, g2 = DPARK.rimGap / 2, NS = 96, NC = DPARK.cabins;
  // the lines: rims (aW the rim's width), spokes (cables), the towers' legs; aM 1: drawn by the mesh once it shows
  const LP = [], LW = [], LM = [];
  const seg = (a, c, wd, m) => { LP.push(...a, ...c); LW.push(wd, wd); LM.push(m, m); };
  for (const w of [-g2, g2]) for (let i = 0; i < NS; i++) {
    const a0 = 2 * Math.PI * i / NS, a1 = 2 * Math.PI * (i + 1) / NS;
    seg(at(R * Math.cos(a0), axY + R * Math.sin(a0), w), at(R * Math.cos(a1), axY + R * Math.sin(a1), w), DPARK.rimW, 1);
  }
  for (const w of [-g2, g2]) for (let i = 0; i < 60; i++) { const a = 2 * Math.PI * (i + 0.5) / 60; seg(at(0, axY, w * 0.4), at(R * Math.cos(a), axY + R * Math.sin(a), w), 0.12, 0); }
  const legs = [];
  for (const sw of [-1, 1]) for (const su of [-1, 1]) legs.push([at(0, axY, sw * (g2 + 1.2)), at(su * 13, 0, sw * (g2 + 6))]);
  for (const l of legs) seg(l[0], l[1], 0.9, 1);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3));
  lg.setAttribute('aW', new THREE.Float32BufferAttribute(LW, 1));
  lg.setAttribute('aM', new THREE.Float32BufferAttribute(LM, 1));
  lg.computeBoundingSphere();
  const lm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uMesh: { value: 0 } }),
    vertexShader: `attribute float aW, aM; uniform float uPx, uMU, uMesh; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aW / uMU * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * 2.5, 0.0, 1.0) * (1.0 - aM * uMesh); }`,
    fragmentShader: `${DGR_UNI}
varying float vA;
void main() { gl_FragColor = vec4(mix(vec3(0.85, 0.55, 0.36), vec3(0.62, 0.30, 0.24), uDay), vA); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(lm, { shell: true });
  // the mesh: rims as square tubes, cabins, the axle, the towers' legs (vertex colours, a glow for the lit cabins)
  const MP = [], MN = [], MC = [], MG = [];
  const quad = (a, b2, c, d, n, col, gl) => { for (const p of [a, b2, c, a, c, d]) { MP.push(...p); MN.push(...n); MC.push(...col); MG.push(gl); } };
  const rimC = [0.62, 0.20, 0.16], steel = [0.30, 0.28, 0.27], cab = [0.72, 0.12, 0.10];
  const hw = DPARK.rimW / 2;
  for (const w of [-g2, g2]) for (let i = 0; i < NS; i++) {
    const a0 = 2 * Math.PI * i / NS, a1 = 2 * Math.PI * (i + 1) / NS, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const p = (c, s, dr, dw) => at((R + dr) * c, axY + (R + dr) * s, w + dw);
    const nO0 = [c0 * Uu[0], s0, c0 * Uu[2]];
    quad(p(c0, s0, hw, -hw), p(c1, s1, hw, -hw), p(c1, s1, hw, hw), p(c0, s0, hw, hw), nO0, rimC, 0);
    quad(p(c0, s0, -hw, hw), p(c1, s1, -hw, hw), p(c1, s1, -hw, -hw), p(c0, s0, -hw, -hw), nO0.map(x => -x), rimC, 0);
    quad(p(c0, s0, -hw, hw), p(c0, s0, hw, hw), p(c1, s1, hw, hw), p(c1, s1, -hw, hw), W, rimC, 0);
    quad(p(c1, s1, -hw, -hw), p(c1, s1, hw, -hw), p(c0, s0, hw, -hw), p(c0, s0, -hw, -hw), W.map(x => -x), rimC, 0);
  }
  // a box in the wheel's frame (u, y, w), lengths du, dy, dw
  const box = (u, y, w, du, dy, dw, col, gl) => {
    const c = (a, b2, d) => at(u + a * du / 2, y + b2 * dy / 2, w + d * dw / 2);
    quad(c(-1, 1, -1), c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), [0, 1, 0], col, gl * 0.3);
    quad(c(-1, -1, 1), c(-1, -1, -1), c(1, -1, -1), c(1, -1, 1), [0, -1, 0], col, 0);
    quad(c(1, -1, -1), c(1, 1, -1), c(1, 1, 1), c(1, -1, 1), Uu, col, gl);
    quad(c(-1, -1, 1), c(-1, 1, 1), c(-1, 1, -1), c(-1, -1, -1), Uu.map(x => -x), col, gl);
    quad(c(-1, -1, -1), c(-1, 1, -1), c(1, 1, -1), c(1, -1, -1), W.map(x => -x), col, gl);
    quad(c(1, -1, 1), c(1, 1, 1), c(-1, 1, 1), c(-1, -1, 1), W, col, gl);
  };
  const CP = [];
  for (let i = 0; i < NC; i++) {
    const a = 2 * Math.PI * i / NC + 0.1, u = R * Math.cos(a), y = axY + R * Math.sin(a) - 1.6;
    box(u, y, 0, 2.6, 2.4, DPARK.rimGap - 0.6, cab, 1); CP.push(at(u, y, 0));
  }
  box(0, axY, 0, 1.6, 1.6, DPARK.rimGap + 4, steel, 0);
  // the towers: each leg a thin box along it (from the axle's end to the ground)
  const legBox = (p0, p1) => {
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], l = Math.hypot(...d), t = d.map(x => x / l), up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(x => x / sl);
    const o = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]], k = 0.45 / unitM;
    const c = (p, a, b2) => [p[0] + (s[0] * a + o[0] * b2) * k, p[1] + (s[1] * a + o[1] * b2) * k, p[2] + (s[2] * a + o[2] * b2) * k];
    quad(c(p0, -1, -1), c(p1, -1, -1), c(p1, 1, -1), c(p0, 1, -1), o.map(x => -x), steel, 0);
    quad(c(p0, 1, 1), c(p1, 1, 1), c(p1, -1, 1), c(p0, -1, 1), o, steel, 0);
    quad(c(p0, 1, -1), c(p1, 1, -1), c(p1, 1, 1), c(p0, 1, 1), s, steel, 0);
    quad(c(p0, -1, 1), c(p1, -1, 1), c(p1, -1, -1), c(p0, -1, -1), s.map(x => -x), steel, 0);
  };
  for (const l of legs) legBox(l[0], l[1]);
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(MP, 3));
  wg.setAttribute('normal', new THREE.Float32BufferAttribute(MN, 3));
  wg.setAttribute('aCol', new THREE.Float32BufferAttribute(MC, 3));
  wg.setAttribute('aG', new THREE.Float32BufferAttribute(MG, 1));
  wg.computeBoundingSphere();
  const wm = new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U),
    vertexShader: `attribute vec3 aCol; attribute float aG; varying vec3 vN, vC; varying float vG;
void main() { vN = normal; vC = aCol; vG = aG; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `${DGR_UNI}
varying vec3 vN, vC; varying float vG;
${DGR_LAMBERT}
void main() { gl_FragColor = vec4(vC * dgrLight(normalize(vN)) + vec3(1.0, 0.8, 0.5) * vG * 0.35 * (1.0 - 0.7 * uDay), 1.0); }`,
    side: THREE.DoubleSide,
  });
  diveClip(wm, { shell: true });
  // the cabins as dots while small (lit), and the wheel's glow (the park's speck) while it is under a few pixels
  S.wdots = CP.map(p => ({ p, c: [1, 1, 1], sz: 3.2 / unitM, k: 3, hide: 1 })).concat([{ p: at(0, axY, 0), c: [1.0, 0.62, 0.36], sz: D / unitM, k: 2 }]);
  set.mats.push(lm, wm);
  S.lines = new THREE.LineSegments(lg, lm); S.lines.renderOrder = 20.4;
  S.wheel = new THREE.Mesh(wg, wm); S.wheel.renderOrder = 20.2;
  for (const o of [S.lines, S.wheel]) { o.frustumCulled = false; o.visible = false; }
  set.group.add(S.lines, S.wheel);
  S.lm = lm; S.wgeo = wg; S.lgeo = lg;
}

// The picnic (WP4; src/SPEC.md sections 2 to 5): the blanket on the meadow and what lies on it, the grass about it blade
// by blade, and about twenty people near by (generic, no faces). The person on the blanket is body.js's: it lies on its
// back with its head to the north-west (DGR.head), on the blanket's top (DGR.bodyGy body units over the body's origin).
// Its frame: the park's axes (x east, y up, -z north), one unit half of size_picnic, its origin DGR.gy units under the
// spot's ground: the blanket's middle. Its child, the body, has its origin under the blanket's middle.
// What it draws (focus-relative, float32):
//   the ground   from Z DGR.swapPicnic in (city.js's shader: the same pixels as the park's at the swap)
//   the grass    blades within DPIC.grassR of the spot, each coloured as the ground under it until it is a few pixels
//                long, fading out towards DPIC.grassR (the ground's own grain beyond)
//   the blanket  and a basket, a bottle, a book: one mesh (a tartan of ours); a point of the blanket's colour while it is
//                under DPIC.meshPx pixels (the picnic's speck)
//   the people   dgrPeople (park.js): points, then meshes

const DPIC = {
  grassR: 3.2, grassN: 14000, blade: [0.05, 0.11],   // m: the grass's reach about the spot; blades; their height (drawn)
  people: 20, near: 4, far: 30,                       // the picnic's people, m from the spot
  meshPx: 3,                                          // the blanket: a point under this many pixels long
  stage: 0.42,                                        // how far the stage dims as the body turns to glass (the look review)
};

SETS.picnic = function (K) {
  const { THREE } = K, set = K.newSet('picnic'), Lkey = DIVE_LKEY.picnic, L = ZL(Lkey), unitM = ZF('size_picnic') / 2, gy = DGR.gy;
  const rb = Math.pow(10, ZL(DIVE_LKEY.body) - L), [bl, bw, bt] = DGR.blanket;
  const child = { at: [0, gy + bt / unitM - DGR.bodyGy * rb, 0], q: [0, 0, 0, 1] };
  const SP = [0, gy, 0], S = {};
  // the blanket's long axis (feet to head: towards DGR.head) and across it, in [east, north]
  const hb = DGR.head * Math.PI / 180, ax = [Math.sin(hb), Math.cos(hb)], ac = [ax[1], -ax[0]];
  const onBlanket = (e, n, m) => Math.abs(e * ax[0] + n * ax[1]) < bl / 2 + m && Math.abs(e * ac[0] + n * ac[1]) < bw / 2 + m;
  const st = Z => {
    const pxm = divePxu(1) / Math.pow(10, Z) * 2;
    return { pxm, ground: Z <= DGR.swapPicnic, grass: Z <= DGR.swapPicnic + 0.4, blanket: bl * pxm >= DPIC.meshPx };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'body', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const U = dgrU(THREE);
      // (the metres of a point of this frame, less the focus, as [x, y, z] units)
      const at = (e, h, n) => [e / unitM - F[0], gy + h / unitM - F[1], -n / unitM - F[2]];
      if (!S.ground) {
        S.geo = dgrGround(THREE, F, gy, unitM, SP, 2e-5, 40, 1.3, 48);
        S.gm = dgrGroundMat(K, set, unitM);
        S.ground = new THREE.Mesh(S.geo, S.gm); S.ground.renderOrder = 22; S.ground.frustumCulled = false;
        set.group.add(S.ground);
        return true;
      }
      if (!S.mesh) {
        // One mesh (one draw) for the grass, the blanket and what lies on it: aK 0 a thing in its vertex colour, 1 the
        // blanket's tartan (aUV its u, v in metres), 2 a blade of grass (aB its foot, m east and north of the spot; aH 0 at
        // the foot, 1 at the tip; aT a tint). The grass and the blanket show by turns of their own (uG, uB: the others
        // fold away in the vertex shader).
        const MP = [], MN = [], MC = [], MK = [], MUV = [], MB = [], MH = [];
        const put = (p, n, c, k, uv, b, h) => { MP.push(...p); MN.push(...n); MC.push(...c); MK.push(k); MUV.push(...uv); MB.push(...b); MH.push(h); };
        // the grass: blades on a jittered disc about the spot, none under the blanket
        const r = dgrRng(515), N = DPIC.grassN;
        let nG = 0;
        for (let i = 0; nG < N && i < N * 4; i++) {
          const a = r() * 2 * Math.PI, d = DPIC.grassR * Math.sqrt(r()), e = Math.cos(a) * d, n = Math.sin(a) * d;
          if (onBlanket(e, n, 0.03)) continue;
          const h = DPIC.blade[0] + (DPIC.blade[1] - DPIC.blade[0]) * r(), yaw = r() * 2 * Math.PI, lean = (r() - 0.5) * 0.6, wd = 0.0025 + 0.002 * r(), t = r();
          const cx = Math.cos(yaw) * wd, cy = Math.sin(yaw) * wd, lx = Math.cos(yaw + 1.57) * lean * h, ly = Math.sin(yaw + 1.57) * lean * h;
          put(at(e - cx, 0, n - cy), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 0);
          put(at(e + cx, 0, n + cy), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 0);
          put(at(e + lx, h, n + ly), [0, 1, 0], [t, 0, 0], 2, [0, 0], [e, n], 1);
          nG++;
        }
        S.nG = nG;
        // the blanket (a little crumpled), its edge down to the grass
        const nu = 24, nv = 20, crumple = (u, v) => 0.004 * (dgrNoise(u * 3.1 + 1.7, v * 3.1 + 4.2) - 0.5) + 0.003 * Math.max(0, 1 - Math.abs(Math.abs(u) - bl / 2) * 12);
        const en = (u, v) => [u * ax[0] + v * ac[0], u * ax[1] + v * ac[1]];
        const bp = (u, v) => { const q = en(u, v); return at(q[0], bt + crumple(u, v), q[1]); };
        const Z0 = [0, 0];
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const u0 = -bl / 2 + bl * i / nu, u1 = -bl / 2 + bl * (i + 1) / nu, v0 = -bw / 2 + bw * j / nv, v1 = -bw / 2 + bw * (j + 1) / nv;
          for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) put(bp(u, v), [0, 1, 0], [1, 1, 1], 1, [u, v], Z0, 0);
        }
        const edge = (u0, v0, u1, v1) => { const a = bp(u0, v0), c = bp(u1, v1), p0 = en(u0, v0), p1 = en(u1, v1), a0 = at(p0[0], 0, p0[1]), c0 = at(p1[0], 0, p1[1]);
          for (const p of [a0, c0, c, a0, c, a]) put(p, [0, 1, 0], [0.5, 0.15, 0.12], 0, [0, 0], Z0, 0); };
        for (let i = 0; i < nu; i++) { const u0 = -bl / 2 + bl * i / nu, u1 = u0 + bl / nu; edge(u0, -bw / 2, u1, -bw / 2); edge(u1, bw / 2, u0, bw / 2); }
        for (let j = 0; j < nv; j++) { const v0 = -bw / 2 + bw * j / nv, v1 = v0 + bw / nv; edge(bl / 2, v0, bl / 2, v1); edge(-bl / 2, v1, -bl / 2, v0); }
        // a box on the blanket or the grass: centre (u, v along the blanket), its foot at h, sizes, turned by a about up
        const box = (u, v, h, du, dh, dv, a, col) => {
          const ca = Math.cos(a), sa = Math.sin(a);
          const c = (x, y, z) => { const q = en(u + x * du / 2 * ca - z * dv / 2 * sa, v + x * du / 2 * sa + z * dv / 2 * ca); return at(q[0], h + (y + 1) * dh / 2, q[1]); };
          const dir = (x, z) => { const q = en(x * ca - z * sa, x * sa + z * ca); return [q[0], 0, -q[1]]; };
          const F4 = [[[0, 1, 0], [-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [dir(1, 0), [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]],
            [dir(-1, 0), [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [dir(0, 1), [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, 1]], [dir(0, -1), [-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]];
          for (const f of F4) for (const q of [f[1], f[2], f[3], f[1], f[3], f[4]]) put(c(...q), f[0], col, 0, [0, 0], Z0, 0);
        };
        box(-0.75, 1.05, 0, 0.44, 0.27, 0.30, 0.2, [0.55, 0.40, 0.22]);         // a basket, on the grass by the feet
        box(-0.75, 1.05, 0.27, 0.46, 0.03, 0.32, 0.2, [0.48, 0.34, 0.18]);      // its lid
        box(0.55, 0.62, bt, 0.21, 0.035, 0.15, -0.4, [0.20, 0.36, 0.62]);       // a book
        box(-0.35, 0.95, 0, 0.075, 0.30, 0.075, 0, [0.30, 0.55, 0.40]);          // a bottle
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(MP, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(MN, 3));
        g.setAttribute('aCol', new THREE.Float32BufferAttribute(MC, 3));
        g.setAttribute('aK', new THREE.Float32BufferAttribute(MK, 1));
        g.setAttribute('aUV', new THREE.Float32BufferAttribute(MUV, 2));
        g.setAttribute('aB', new THREE.Float32BufferAttribute(MB, 2));
        g.setAttribute('aH', new THREE.Float32BufferAttribute(MH, 1));
        g.computeBoundingSphere();
        S.nB = MK.length / 3 - nG;
        const m = new THREE.ShaderMaterial({
          uniforms: Object.assign({}, U, { uPx: K.U.uPx, uMU: { value: unitM }, uGR: { value: DPIC.grassR }, uG: { value: 0 }, uB: { value: 0 }, uStage: { value: 1 } }),
          vertexShader: `attribute vec3 aCol; attribute float aK, aH; attribute vec2 aUV, aB; uniform float uPx, uMU, uG, uB;
varying vec3 vN, vC; varying vec2 vUV, vB; varying float vK, vH, vL;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  vN = normal; vC = aCol; vK = aK; vUV = aUV; vB = aB; vH = aH;
  vL = ${((DPIC.blade[0] + DPIC.blade[1]) / 2).toFixed(3)} / uMU * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6);
  if ((aK > 1.5 && uG < 0.5) || (aK < 1.5 && uB < 0.5)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
          fragmentShader: `${DIVE_OCTAVE}
${DGEO_OCT}
${DGR_UNI}
uniform float uGR, uStage;
varying vec3 vN, vC; varying vec2 vUV, vB; varying float vK, vH, vL;
// (the person's contact shadow on the blanket: soft capsules under the trunk, head, arms and legs, in the blanket's u, v
// metres; body.js's figure lies along the blanket's long axis, P's y along u, P's x along v)
float dpSeg(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float dpShade(vec2 q) {
  vec2 p = vec2(abs(q.y), q.x);
  float d = dpSeg(p, vec2(0.0, ${(-0.08 * DBODY.k).toFixed(4)}), vec2(0.0, ${(0.50 * DBODY.k).toFixed(4)}), ${(0.15 * DBODY.k).toFixed(4)});
  d = min(d, dpSeg(p, vec2(0.0, ${(0.72 * DBODY.k).toFixed(4)}), vec2(0.0, ${(0.80 * DBODY.k).toFixed(4)}), ${(0.075 * DBODY.k).toFixed(4)}));
  d = min(d, dpSeg(p, vec2(${(0.20 * DBODY.k).toFixed(4)}, ${(0.48 * DBODY.k).toFixed(4)}), vec2(${(0.25 * DBODY.k).toFixed(4)}, ${(-0.16 * DBODY.k).toFixed(4)}), ${(0.03 * DBODY.k).toFixed(4)}));
  d = min(d, dpSeg(p, vec2(${(0.09 * DBODY.k).toFixed(4)}, ${(-0.04 * DBODY.k).toFixed(4)}), vec2(${(0.11 * DBODY.k).toFixed(4)}, ${(-0.84 * DBODY.k).toFixed(4)}), ${(0.055 * DBODY.k).toFixed(4)}));
  return 1.0 - 0.38 * (1.0 - smoothstep(-0.03, 0.07, d));
}
${DGR_FINE}
${DGR_LAMBERT}
void main() {
  if (vK > 1.5) {
    // a blade: the ground's own colour under it until it is a few pixels long, fading out towards the grass's reach
    float here = 0.0;
    vec3 g = dgrFine(vB, vec3(vB.x, 0.0, -vB.y) * 0.001, uPxM, here);
    vec3 b = mix(vec3(0.06, 0.09, 0.04), vec3(0.26, 0.40, 0.10), uDay) * mix(0.55, 1.15, vH) * (0.8 + 0.4 * vC.r);
    float w = smoothstep(2.0, 7.0, vL) * (1.0 - smoothstep(0.6 * uGR, uGR, length(vB)));
    // (the stage dims about the glass body, back to the ground's own brightness towards the grass's reach: no ring)
    float sg = mix(uStage, 1.0, smoothstep(0.35 * uGR, uGR, length(vB)));
    gl_FragColor = vec4(mix(g, b, w) * sg, 1.0);
    return;
  }
  vec3 c = vC;
  if (vK > 0.5) {
    // the tartan (ours): red ground, cream and green bands both ways, a fine dark line
    vec2 q = fract(vUV / 0.32);
    float a = step(0.62, q.x) * step(q.x, 0.86), b = step(0.62, q.y) * step(q.y, 0.86), l = step(abs(q.x - 0.3), 0.012) + step(abs(q.y - 0.3), 0.012);
    c = mix(vec3(0.70, 0.13, 0.12), vec3(0.93, 0.86, 0.70), 0.5 * (a + b) * (0.45 + 0.55 * uStage));   // (the cream softens as it dims)
    c = mix(c, vec3(0.16, 0.38, 0.22), a * b * 0.7);
    c = mix(c, vec3(0.08, 0.08, 0.10), min(l, 1.0) * 0.6);
    // a weave once a thread spans pixels; the person's contact shadow
    c *= 1.0 + 0.07 * sin(vUV.x * 900.0) * sin(vUV.y * 900.0) * smoothstep(3.0, 8.0, vL);
    c *= dpShade(vUV);
  }
  // the stage dims as the body turns to glass (uStage 1 at rest): value down, saturation down, so the glass body and its
  // organs stand lit on a dark wine ground (the synapse's navy)
  vec3 o = c * dgrLight(normalize(vN));
  float gy = dot(o, vec3(0.3, 0.6, 0.1));
  gl_FragColor = vec4(mix(vec3(gy), o, 0.35 + 0.65 * uStage) * uStage, 1.0);
}`,
          side: THREE.DoubleSide,
        });
        diveClip(m, { shell: true });
        set.mats.push(m);
        S.mesh = new THREE.Mesh(g, m); S.mesh.renderOrder = 22.5; S.mesh.frustumCulled = false; S.mesh.visible = false;
        set.group.add(S.mesh);
        S.mgeo = g; S.mm = m;
        return true;
      }
      // the people near by, on the meadow, never on the blanket; their dots and the blanket's (the speck) in one draw
      S.people = dgrPeople(K, set, dgrCrowd(303, DPIC.people, DPIC.near, DPIC.far, (e, n) => !onBlanket(e, n, 1.5) && dgrCls(e, n, 1, [0, 0, 0, 0])[1] > 0.9), unitM, gy, F, 24);
      S.dots = dgrDots(K, set, S.people.dots.concat([{ p: at(0, bt, 0), c: [0.78, 0.40, 0.32], sz: Math.sqrt(bl * bw) / unitM, k: 4 }]), unitM, 23.5);
      S.ground.visible = S.dots.pts.visible = false;
      set.prime = [S.geo, S.mgeo, S.dots.geo, S.people.geo];
      return false;
    },
    update(P) {
      const Z = P.dz, w = st(Z);
      if (!S.people) return;
      dgrFrame(Z);
      S.ground.visible = w.ground;
      S.geo.setDrawRange(0, dgrGroundCount(S.geo, Math.pow(10, L - Z)));
      S.mm.uniforms.uG.value = w.grass ? 1 : 0; S.mm.uniforms.uB.value = w.blanket ? 1 : 0;
      // (from Z alone: body.js's glass window, its coming in; 1 exactly until the glass starts)
      const gl = DBODY.glass, lb = ZL(DIVE_LKEY.body) - Z, gt = Math.min(1, Math.max(0, (lb - gl[0]) / (gl[1] - gl[0])));
      S.mm.uniforms.uStage.value = 1 - dxAb('stage', DPIC.stage) * gt * gt * (3 - 2 * gt);   // (dxAb: the bench's dive.stage)
      S.mesh.visible = w.grass || w.blanket;
      S.dots.pts.visible = true; S.dots.mat.uniforms.uW.value = w.blanket ? 0 : 1;
      dgrShadowsOn(S.dots.geo, S.people.shadowN);   // (the people's shadows lead this draw: the bench's dive.shadows)
      S.people.update(w.pxm);
    },
    // the ground fills the view while it draws
    cover(Z) { return st(Z).ground ? 1 : 0; },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('picnic')) || !S.people) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const w = st(Z), pc = S.people.counts(w.pxm);
      return {
        draws: (w.ground ? 1 : 0) + (w.grass || w.blanket ? 1 : 0) + 1 + pc.draws,
        tris: (w.ground ? dgrGroundCount(S.geo, Math.pow(10, lf)) / 3 : 0) + (w.grass ? S.nG : 0) + (w.blanket ? S.nB : 0) + pc.tris,
        // (the people's shadow dots, park.js's dgrPeople, stay drawn once the people are meshes: only the people's own hide)
        points: (w.blanket ? 0 : 1) + S.people.dots.length - (pc.draws ? S.people.dots.length - S.people.shadowN : 0), segs: 0,
      };
    },
  });
  return set;
};

// The person (WP5; src/SPEC.md sections 2 to 5, band 5 "Through the skin"): one generic figure lying on its back on the
// blanket, head to the north-west, no face; its skin turns to glass at the middle once it is over a third of the view
// (a fresnel rim stays: the outline never goes) and shows micro's organ models inside (ORGAN3D: lungs, heart, stomach,
// spleen, pancreas, kidneys, bowel, bladder; the liver is liver.js's own); then the section plane comes down through the
// wall of the right upper abdomen, and its cut face shows the wall's layers by their depth under the skin (skin, fat,
// muscle, the fat and the peritoneum under it), leaving open where the liver lies (liver.js).
//   The figure: our own, in the proportions of lbi's body.js figure (its torso rings, joints and limb radii, re-posed
// lying with the arms along the sides), one closed surface (a distance field polygonised by surface nets here, so the
// glass skin has no inner faces), at two levels of detail. lbi's body.js itself (DUSE_LBI_BODY) is not used: its figure
// is a standing PET scan with the arms raised.
//   Frames. DBODY.P (metres, as drawn for a 1.7 m person and scaled by FACTS size_person): x the person's left, y towards
// the crown, z forwards (anterior); lying on the back, so P's z is the content's up, P's y points north-west and P's x
// north-east (DBODY.R). The body frame: one unit is size_person / 2, axes the content's (the picnic's child.q is the
// identity; the person is turned here), its origin straight under the person's middle, DBODY.d0 under the blanket (so
// the body's ball is under the section plane until the person fills the view: test D). DBODY.blanket: the blanket's top
// under the person's middle, in body units (the picnic places the body by it).
//   The focus (src/SPEC.md section 3): straight under the top of the liver's dome (liver.js), DBODY.Dl (six lobules)
// under its capsule, about wall_depth (FACTS) under the skin of the right upper abdomen. The liver's origin (the body's
// child) is the centre of that dome, DBODY.Rd under its top: the liver's ball sits inside the trunk.
// Drawing numbers below (the rings, joints, organ places and sizes, the layers' shares of the wall) are illustrative.

// The look review (December 2026): each switch below turns one costlier part of the cut face off in one line (the liver
// band is the GPU's dearest; measure on the headset before keeping)
// (each also read through the bench, dxAb in dive.js: dive.veil, dive.dome, dive.fat; false there takes its define out)
const DX_BODY_VEIL = true;   // the cut arrives as a veil: see-through at its rim for its first quarter decade (blended)
const DX_BODY_DOME = true;   // the liver's glossy dome seen through the last of the wall (a sqrt and a pow a pixel where it shows)
const DX_BODY_FAT = true;    // the fat as lobules with pale septa (four sines a pixel; the added part only: the fat's ochre
                             // colour is the new look either way)

const DBODY = (() => {
  const H = ZF('size_person'), k = H / 1.7, Ub = H / 2, Ul = ZF('size_liver') / 2, lob = ZF('size_lobule');
  // the trunk: rings [y, half width, half depth, centre z] (lbi's body.js torso, a little fuller), eased between them
  const RING = [[-0.10, 0.160, 0.105, -0.010], [-0.02, 0.170, 0.112, -0.008], [0.08, 0.155, 0.114, 0.000], [0.17, 0.158, 0.122, 0.000],
    [0.25, 0.162, 0.125, 0.000], [0.33, 0.165, 0.125, 0.000], [0.42, 0.170, 0.118, 0.000], [0.50, 0.172, 0.100, -0.008], [0.56, 0.110, 0.072, -0.012]]
    .map(r => r.map(x => x * k));
  const fade3 = x => x * x * (3 - 2 * x), hyp = Math.hypot;
  function ringAt(y) {
    const R = RING, yy = Math.min(R[R.length - 1][0], Math.max(R[0][0], y));
    let i = 0;
    while (i < R.length - 2 && yy > R[i + 1][0]) i++;
    const f = fade3((yy - R[i][0]) / (R[i + 1][0] - R[i][0]));
    return [1, 2, 3].map(c => R[i][c] + (R[i + 1][c] - R[i][c]) * f);
  }
  // the signed distance to an ellipse x²/a² + z²/b² = 1 (three steps of the 0xfaded iteration: close enough for contains)
  function ellD(px, pz, a, b) {
    const x0 = Math.abs(px), z0 = Math.abs(pz);
    let tx = 0.7071, tz = 0.7071;
    for (let i = 0; i < 3; i++) {
      const x = a * tx, z = b * tz, ex = (a * a - b * b) * tx * tx * tx / a, ez = (b * b - a * a) * tz * tz * tz / b;
      const rx = x - ex, rz = z - ez, qx = x0 - ex, qz = z0 - ez, r = hyp(rx, rz), q = hyp(qx, qz) || 1e-12;
      tx = Math.min(1, Math.max(0, (qx * r / q + ex) / a)); tz = Math.min(1, Math.max(0, (qz * r / q + ez) / b));
      const t = hyp(tx, tz) || 1; tx /= t; tz /= t;
    }
    const d = hyp(x0 - a * tx, z0 - b * tz);
    return (x0 * x0) / (a * a) + (z0 * z0) / (b * b) < 1 ? -d : d;
  }
  function trunk(x, y, z) {
    const R = RING, y0 = R[0][0], y1 = R[R.length - 1][0], [a, b, zc] = ringAt(y), e = ellD(x, z - zc, a, b);
    const dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
    return dy > 0 ? hyp(Math.max(e, 0), dy) : e;
  }
  const smin = (a, b, kk) => { const h = Math.max(kk - Math.abs(a - b), 0) / kk; return Math.min(a, b) - h * h * kk * 0.25; };
  const capD = (c, x, y, z) => {   // a round cone from c.a (radius c.ra) to c.b (radius c.rb)
    const px = x - c.a[0], py = y - c.a[1], pz = z - c.a[2];
    let h = (px * c.d[0] + py * c.d[1] + pz * c.d[2]) * c.il;
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    return hyp(px - c.d[0] * h, py - c.d[1] * h, pz - c.d[2] * h) - (c.ra + (c.rb - c.ra) * h);
  };
  const cap = (a, b, ra, rb, kk) => {
    a = a.map(v => v * k); b = b.map(v => v * k);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return { a, d, il: 1 / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), ra: ra * k, rb: rb * k, kk: kk * k, m, br: hyp(...d) / 2 + Math.max(ra, rb) * k };
  };
  const ellE = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2]; return (Math.sqrt(a * a + b * b + d * d) - 1) * Math.min(r[0], r[1], r[2]); };
  // the limbs, lying: arms along the sides, palms down, legs straight; [from, to, radius, radius, blend]
  const LIMB = [];
  for (const s of [1, -1]) {
    LIMB.push(cap([0.178 * s, 0.50, -0.035], [0.222 * s, 0.23, -0.075], 0.048, 0.037, 0.05));
    LIMB.push(cap([0.222 * s, 0.23, -0.075], [0.246 * s, -0.01, -0.085], 0.036, 0.025, 0.025));
    LIMB.push(cap([0.246 * s, -0.01, -0.088], [0.254 * s, -0.16, -0.092], 0.025, 0.018, 0.012));
    LIMB.push(cap([0.088 * s, -0.04, -0.035], [0.100 * s, -0.42, -0.068], 0.086, 0.050, 0.06));
    LIMB.push(cap([0.100 * s, -0.42, -0.068], [0.108 * s, -0.80, -0.090], 0.048, 0.028, 0.025));
    LIMB.push(cap([0.108 * s, -0.83, -0.098], [0.130 * s, -0.86, 0.060], 0.034, 0.022, 0.025));
  }
  const NECK = cap([0, 0.54, -0.035], [0, 0.67, -0.04], 0.052, 0.047, 0.04);
  const HEAD = ellE([0, 0.76 * k, -0.03 * k], [0.077 * k, 0.105 * k, 0.095 * k]);
  const CALF = [1, -1].map(s => ellE([0.099 * s * k, -0.59 * k, -0.075 * k], [0.046 * k, 0.11 * k, 0.05 * k]));
  // the whole figure's signed distance (metres, frame P)
  function sdfP(x, y, z) {
    let d = trunk(x, y, z);
    if (y > 0.45 * k) { d = smin(d, capD(NECK, x, y, z), NECK.kk); d = smin(d, HEAD(x, y, z), 0.03 * k); }
    for (const L of LIMB) {
      const dx = x - L.m[0], dy = y - L.m[1], dz = z - L.m[2], m = Math.max(0, d + L.kk + L.br);
      if (dx * dx + dy * dy + dz * dz > m * m) continue;
      d = smin(d, capD(L, x, y, z), L.kk);
    }
    if (y < -0.4 * k) for (const c of CALF) d = smin(d, c(x, y, z), 0.03 * k);
    return d;
  }
  // P to the content frame: x_P (the left) north-east, y_P (the crown) north-west, z_P up (rows: content x, y, z)
  const s2 = Math.SQRT1_2, R = [[s2, -s2, 0], [0, 0, 1], [-s2, -s2, 0]];
  const rotP = v => [R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2], R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2], R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2]];
  const unrotP = v => [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]];
  // the wall over the liver and the liver's dome (liver.js draws it): the skin above the spot S, the wall Tw thick
  // (wall_depth less the lobules under the capsule), the dome (radius Rd, illustrative) touching the wall's inside there
  const Dl = 6 * lob, T = ZF('wall_depth'), Tw = T - Dl, Rd = 0.07 * k;
  const xs = -0.05 * k, ys = 0.245 * k, [ra, rb, rz] = ringAt(ys), zs = rz + rb * Math.sqrt(1 - (xs / ra) * (xs / ra));
  const nn = [xs / (ra * ra), (zs - rz) / (rb * rb)], nl = hyp(...nn), n = [nn[0] / nl, nn[1] / nl];
  const Wc = [xs, ys, zs - Tw], C = [Wc[0] - Rd * n[0], ys, Wc[2] - Rd * n[1]], A = [C[0], ys, C[2] + Rd], Fo = [A[0], ys, A[2] - Dl];
  // (the origin half a unit under the blanket, as the picnic expects it (DGR.bodyGy), and deep enough for test D)
  const zBack = Math.min(...RING.map(r => r[3] - r[2])), d0 = Math.max(0.5 * Ub, 0.62 * Ub - (Fo[2] - zBack)), O = [0, 0, zBack - d0];
  const toBody = p => rotP([p[0] - O[0], p[1] - O[1], p[2] - O[2]]).map(v => v / Ub);
  const fromBody = p => { const q = unrotP(p); return [q[0] * Ub + O[0], q[1] * Ub + O[1], q[2] * Ub + O[2]]; };
  // the anterior skin's height over (x, y) (the trunk's ellipse; NaN off the trunk)
  const skinTop = (x, y) => { const [a, b, zc] = ringAt(y); return Math.abs(x) < a ? zc + b * Math.sqrt(1 - (x / a) * (x / a)) : NaN; };
  return { H, k, Ub, Ul, lob, RING, ringAt, trunk, sdfP, R, rotP, unrotP, toBody, fromBody, skinTop, Dl, T, Tw, Rd, C, A, Fo, O, d0, zBack,
    blanket: rotP([0, 0, d0]).map(v => v / Ub), lobule0: [A[0], ys, A[2] - Dl],
    // the glass's window in the person's lf (its screen fraction's log): in from [0] to [1], back to skin from [2] to [3]
    // (picnic.js dims the stage by the same ramp)
    glass: [-0.52, -0.02, 0.73, 1.03],
    topOver: (Math.max(...RING.map(r => r[3] + r[2])) - Fo[2]) / Ub };   // (the trunk's highest skin over the focus, body units)
})();

// Surface nets (as micro's organs.js polygonises its models): the distance field f sampled on a grid of cell h over the
// box lo..hi; a vertex in every cell the surface crosses (the mean of the crossings, pulled onto the surface), a quad
// round every crossed edge; normals from the field's gradient. A generator: it yields often, so a load step stays short.
function* dbodyNets(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const id3 = (i, j, kk) => (i * ny + j) * nz + kk, F = new Float32Array(nx * ny * nz);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) for (let kk = 0; kk < nz; kk++) F[id3(i, j, kk)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + kk * h);
    yield;
  }
  const VI = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], e = h * 0.05;
  const EG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv = new Float64Array(8);
  for (let i = 0; i < nx - 1; i++) {
    for (let j = 0; j < ny - 1; j++) for (let kk = 0; kk < nz - 1; kk++) {
      let neg = 0;
      for (let c = 0; c < 8; c++) { cv[c] = F[id3(i + (c & 1), j + (c >> 1 & 1), kk + (c >> 2 & 1))]; if (cv[c] < 0) neg++; }
      if (neg === 0 || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, ne = 0;
      for (const [a, b] of EG) {
        if ((cv[a] < 0) === (cv[b] < 0)) continue;
        const t = cv[a] / (cv[a] - cv[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; ne++;
      }
      let x = lo[0] + (i + sx / ne) * h, y = lo[1] + (j + sy / ne) * h, z = lo[2] + (kk + sz / ne) * h;
      for (let it = 0; it < 2; it++) {   // (pulled onto the surface along the gradient, twice)
        const d = f(x, y, z), gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
        const pull = Math.max(-h * 0.5, Math.min(h * 0.5, d));
        x -= gx / gl * pull; y -= gy / gl * pull; z -= gz / gl * pull;
      }
      const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
      VI[id3(i, j, kk)] = P.length / 3; P.push(x, y, z); N.push(gx / gl, gy / gl, gz / gl);
    }
    yield;
  }
  const I = [];
  const quad = (a, b, c, d, dir, axis) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ux = P[3 * c] - P[3 * a], uy = P[3 * c + 1] - P[3 * a + 1], uz = P[3 * c + 2] - P[3 * a + 2], vx = P[3 * d] - P[3 * b], vy = P[3 * d + 1] - P[3 * b + 1], vz = P[3 * d + 2] - P[3 * b + 2];
    const nv = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx][axis];
    if (nv * dir >= 0) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c);
  };
  for (let i = 1; i < nx - 1; i++) {
    for (let j = 1; j < ny - 1; j++) for (let kk = 1; kk < nz - 1; kk++) {
      const v0 = F[id3(i, j, kk)];
      if ((v0 < 0) !== (F[id3(i + 1, j, kk)] < 0)) quad(VI[id3(i, j - 1, kk - 1)], VI[id3(i, j, kk - 1)], VI[id3(i, j, kk)], VI[id3(i, j - 1, kk)], v0 < 0 ? 1 : -1, 0);
      if ((v0 < 0) !== (F[id3(i, j + 1, kk)] < 0)) quad(VI[id3(i - 1, j, kk - 1)], VI[id3(i - 1, j, kk)], VI[id3(i, j, kk)], VI[id3(i, j, kk - 1)], v0 < 0 ? 1 : -1, 1);
      if ((v0 < 0) !== (F[id3(i, j, kk + 1)] < 0)) quad(VI[id3(i - 1, j - 1, kk)], VI[id3(i, j - 1, kk)], VI[id3(i, j, kk)], VI[id3(i - 1, j, kk)], v0 < 0 ? 1 : -1, 2);
    }
    if (i % 8 === 0) yield;
  }
  return { pos: P, nrm: N, idx: I };
}

// the GLSL of the trunk's rings (P metres): bodyRing(y) = (half width, half depth, centre z), eased as DBODY.ringAt
const DBODY_RING_GLSL = `
uniform vec4 uRing[9];
vec3 bodyRing(float y) {
  float yy = clamp(y, uRing[0].x, uRing[8].x);
  vec4 r0 = uRing[0], r1 = uRing[1];
  for (int i = 1; i < 8; i++) { if (yy > uRing[i].x) { r0 = uRing[i]; r1 = uRing[i + 1]; } }
  float f = clamp((yy - r0.x) / (r1.x - r0.x), 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);
  return mix(r0.yzw, r1.yzw, f);
}
`;

// micro's organ models in the body (ORGAN3D ids; P metres: centre, the model's radius, a turn about y_P), illustrative
const DBODY_ORG = [
  ['lungs', [0, 0.405, -0.005], 0.15, 0], ['heart', [0.03, 0.335, 0.035], 0.064, 0], ['stomach', [0.078, 0.205, 0.03], 0.082, 0],
  ['spleen', [0.112, 0.235, -0.06], 0.058, 0], ['pancreas', [0.012, 0.165, -0.035], 0.072, 0], ['kidney', [0.068, 0.13, -0.078], 0.056, 0],
  ['kidney', [-0.068, 0.112, -0.078], 0.056, Math.PI], ['colon', [0, 0.055, 0.012], 0.14, 0], ['smallint', [0, 0.04, 0.035], 0.105, 0],
  ['bladder', [0, -0.085, 0.015], 0.045, 0],
];

SETS.body = function (K) {
  const { THREE } = K, set = K.newSet('body'), B = DBODY, Lkey = DIVE_LKEY.body, L = ZL(Lkey);
  const child = { at: B.toBody(B.C), q: [0, 0, 0, 1] };
  const S = { job: null, step: 0 };
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const col = K.rgb(DCOL.body), lfCut = Math.log10(0.4 / B.topOver);
  // what draws at Z (f: the person's screen fraction): speck, the figure (coarse below f 10^-1, fine above), glass, organs,
  // the cut face
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z, plane = 0.4 / f;   // (the plane over the focus, body units)
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    // the glass: from a third of the view, over half a decade; back to skin as the section comes into the wall (its cut
    // face shows the way in from there, and the flank's glass would show organs from the side)
    const G = B.glass, glass = sm(G[0], G[1], lf) * (1 - sm(G[2], G[3], lf));
    // the cut's veil: from where the plane comes under the skin's top, over a quarter of a decade (pure in Z)
    const veil = dxAb('veil', DX_BODY_VEIL) ? sm(lfCut, lfCut + 0.25, lf) : 1;   // (dxAb: the bench's dive.veil)
    return { f, lf, plane, wS, wB, fine: lf > -1.0, glass, cut: plane < B.topOver, veil };
  };
  const mk = {};
  Object.assign(set, {
    L, Lkey, child, childKey: 'liver', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -1.0], detail: [-1.0, 2.5], context: [-0.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const until = performance.now() + 60;
      // 1-2: the figure, fine (1.6 cm cells) and coarse (4.5 cm), as one closed surface each
      const nets = (key, h) => {
        if (mk[key]) return true;
        if (!S.job) S.job = dbodyNets(B.sdfP, [-0.34 * B.k, -0.9 * B.k, -0.16 * B.k], [0.34 * B.k, 0.9 * B.k, 0.17 * B.k], h * B.k);
        for (;;) { const r = S.job.next(); if (r.done) { mk[key] = r.value; S.job = null; return true; } if (performance.now() > until) return false; }
      };
      if (!nets('fine', 0.016)) return true;
      if (!nets('coarse', 0.045)) return true;
      // 3: micro's organ models
      const O = DUSE_MICRO_ORGANS(), ids = [...new Set(DBODY_ORG.map(o => o[0]))];
      if (!O.build(ids, Math.max(1, until - performance.now()))) return true;
      if (S.step === 0) { S.step = 1; return true; }
      makeAll(F, O);
      return false;
    },
    update(P) {
      const w = st(P.dz), s = w.f;
      if (!mk.skin) return;
      // the speck
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      // the figure: shown from the shape tier on (coarse while small), see-through at the middle from a third of the view
      const on = w.wB > 0.003;
      mk.skin.visible = on && w.fine; mk.skinC.visible = on && !w.fine;
      const u = mk.sm.uniforms;
      u.uW.value = w.wB; u.uGlass.value = w.glass; u.uPxm.value = divePxu(s) / B.Ub;
      const see = w.wB < 0.999 || w.glass > 0.001;
      mk.sm.transparent = see; mk.sm.depthWrite = !see;
      // the organs: while the glass shows them; each hidden once the plane comes down to its top (it is under the cut
      // face then) or once it leaves the view (a headset: the core)
      const og = w.glass > 0.003 && on;
      mk.organs.visible = og;
      if (og) {
        const lim = DIVE.lim, q = mk.om.uniforms.uQ.value;
        for (let i = 0; i < mk.otop.length; i++) q[i].x = mk.otop[i] < w.plane && mk.ofar[i] * s < lim ? w.glass : 0;
      }
      // the cut face: once the plane is under the skin's top
      // (under lobule.js's face once that covers the view or the core, as liver.js's: not drawn twice)
      const lob = DIVE.sets && DIVE.sets.lobule, fr = lob && lob.faceR ? lob.faceR(P.dz) : 0, under = fr >= 1.1 * DIVE.lim;
      // (around you the lobule's face reaches less far than the floor: this one is left out inside it; its room is open
      // where the liver lies, and the lobule's room stays inside the liver: the two never meet on one pixel)
      mk.fm.uniforms.uUnder.value = DIVE.sur.on ? fr : 0;
      mk.face.visible = on && w.cut && !under;
      if (mk.face.visible) {
        const c = mk.fm.uniforms;
        c.uK.value = B.Ub / s; c.uPxm.value = divePxu(s) / B.Ub;
        c.uA.value = w.veil;
        const see = w.veil < 0.999;
        mk.fm.transparent = see; mk.fm.depthWrite = !see;
      }
    },
    // around you, drawn while the liver's capsule (DBODY.Dl over the focus) is under one and a half times the clear
    // room's top: the wall over the capsule is the room overhead until the liver's room closes over you (diveTMax)
    surKeep: Z => 2 * B.Dl * Math.pow(10, -Z) < 1.5 * DIVE.u.uDCeil.value,
    // the fraction of the view the person covers: its trunk as a band across the view (cut open, the same band)
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      const half = (2 * 0.16 * B.k / B.Ub) * w.f / 2, v = view, Af = t => { const x = Math.max(-v, Math.min(v, t)); return v * v * Math.acos(-x / v) + x * Math.sqrt(v * v - x * x); };
      return Math.min(1, (Af(half) - Af(-half)) / (Math.PI * v * v));
    },
    sdf: p => B.sdfP(...B.fromBody(p)) / B.Ub,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('body')) || !mk.skin) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003) { draws++; tris += (w.fine ? mk.skin : mk.skinC).geometry.index.count / 3; }
      if (w.glass > 0.003 && w.wB > 0.003) { draws++; tris += mk.otris; }
      if (w.cut && w.wB > 0.003) { draws++; tris += 2; }
      return { draws, tris: Math.round(tris), points, segs: 0 };
    },
  });

  function makeAll(F, O) {
    const Fp = B.fromBody(F);   // (the focus, P metres: the chain's own, a lobule's width from DBODY.Fo at most)
    // ---------------------------------------------------------------------------------------------- the figure --
    const figGeo = m => {
      const nv = m.pos.length / 3, pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), cl = new Float32Array(nv);
      for (let v = 0; v < nv; v++) {
        const p = [m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]], q = B.toBody(p), nr = B.rotP([m.nrm[3 * v], m.nrm[3 * v + 1], m.nrm[3 * v + 2]]);
        for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
        // the shorts (over the hips and the tops of the thighs): a cloth colour, illustrative
        // (not the forearms and hands lying beside the hips: they stay skin)
        cl[v] = p[1] > -0.17 * B.k && p[1] < 0.055 * B.k && Math.abs(p[0]) < 0.198 * B.k ? 1 : 0;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('aCloth', new THREE.BufferAttribute(cl, 1));
      g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(m.idx, 1) : new THREE.Uint16BufferAttribute(m.idx, 1));
      g.computeBoundingSphere();
      return g;
    };
    const gF = figGeo(mk.fine), gC = figGeo(mk.coarse);
    mk.fine = mk.coarse = null;
    // the skin: lit and matte; at the middle (within about 0.3 m of the focus) it turns to glass as uGlass comes in: a
    // cool fresnel rim, near side only, one blended layer (alpha a(2 - a))
    mk.sm = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uGlass: { value: 0 }, uUb: { value: B.Ub }, uPxm: { value: 1 }, uSkin: { value: new THREE.Color(0.80, 0.62, 0.52) }, uCloth: { value: new THREE.Color(0.20, 0.34, 0.58) } },
      vertexShader: `attribute float aCloth; varying vec3 vN, vV, vX; varying float vCl;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vX = position; vCl = aCloth; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uW, uGlass, uUb, uPxm; uniform vec3 uSkin, uCloth; varying vec3 vN, vV, vX; varying float vCl;
${DIVE_OCTAVE}
void main() {
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  float mid = 1.0 - smoothstep(0.2, 0.42, length(vX) * uUb), g = uGlass * mid;
  // (the inside of the body wall, seen through the cut once the skin is opaque again; never while any of it is see-through:
  // it writes no depth then)
  if (!gl_FrontFacing) { if (uGlass > 0.001 || uW < 0.999) discard; n = -n; }
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.0);
  float tx = diveOctave(vX * uUb, 0.02, uPxm);
  vec3 base = gl_FrontFacing ? mix(uSkin, uCloth, step(0.5, vCl)) * (0.92 + 0.16 * tx) : vec3(0.42, 0.12, 0.11) * (0.8 + 0.3 * tx);
  vec3 lit = base * (0.22 + 0.24 * hemi + 0.62 * df) + vec3(0.45, 0.55, 0.7) * fr * 0.18;
  float ag = 0.05 + 0.55 * fr * fr;
  vec3 glassC = vec3(0.55, 0.75, 1.0) * (0.35 + 0.9 * fr);
  float a = mix(1.0, ag * (2.0 - ag), g) * uW;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(lit, glassC, g), a);
}`,
      side: THREE.DoubleSide,
    });
    diveClip(mk.sm, { shell: true });
    mk.skin = new THREE.Mesh(gF, mk.sm); mk.skinC = new THREE.Mesh(gC, mk.sm);
    // ---------------------------------------------------------------------------------------------- the organs --
    const list = DBODY_ORG.map(o => o[0]), M = O.merged(list, { lite: true }), nv = M.pos.length / 3;
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), placed = DBODY_ORG.map(o => ({ c: o[1].map(x => x * B.k), r: o[2] * B.k, t: o[3] }));
    const top = placed.map(() => -Infinity), far = placed.map(() => 0);
    for (let v = 0; v < nv; v++) {
      const o = placed[M.slot[v]], ct = Math.cos(o.t), stt = Math.sin(o.t), x = M.pos[3 * v], z = M.pos[3 * v + 2];
      const m = [x * ct + z * stt, M.pos[3 * v + 1], -x * stt + z * ct], nm = [M.nrm[3 * v] * ct + M.nrm[3 * v + 2] * stt, M.nrm[3 * v + 1], -M.nrm[3 * v] * stt + M.nrm[3 * v + 2] * ct];
      const q = B.toBody([o.c[0] + m[0] * o.r, o.c[1] + m[1] * o.r, o.c[2] + m[2] * o.r]), nr = B.rotP(nm);
      for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
      const sl = M.slot[v];
      top[sl] = Math.max(top[sl], q[1] - F[1]); far[sl] = Math.max(far[sl], Math.hypot(q[0] - F[0], q[2] - F[2]));
    }
    const og = new THREE.BufferGeometry();
    og.setAttribute('position', new THREE.BufferAttribute(pos, 3)); og.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    og.setAttribute('aCol', new THREE.BufferAttribute(M.col, 3)); og.setAttribute('aSlot', new THREE.BufferAttribute(M.slot, 1));
    og.setIndex(new THREE.BufferAttribute(M.idx, 1)); og.computeBoundingSphere();
    const n = list.length, osh = O.shader(n);
    mk.om = new THREE.ShaderMaterial({
      uniforms: { uP: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)) }, uQ: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)) },
        uTint: { value: new THREE.Color(0.48, 0.36, 0.38) }, uA: { value: 1 } },
      vertexShader: osh.vertex, fragmentShader: osh.fragment,
    });
    // (every organ here is not the liver: each takes 0.4 of a muted rose (uQ.w), about a quarter less value and saturation,
    // so liver.js's liver, where we are going, is the lit thing among them)
    for (const q of mk.om.uniforms.uQ.value) q.w = 0.4;
    diveClip(mk.om);
    mk.organs = new THREE.Mesh(og, mk.om);
    mk.otop = top; mk.ofar = far; mk.otris = M.tris;
    // ------------------------------------------------------------------------------------------- the cut face --
    // where the plane is in the wall: the layers by their depth under the skin straight above (metres): epidermis,
    // dermis (FACTS), fat, muscle, the fat under it and the peritoneum (shares of the wall: illustrative); deeper, the
    // belly is open (the liver lies there: liver.js). One quad at the plane, as every level's cut face; it writes depth,
    // pushed back a little, so a deeper level's cut face (the same quad) still draws over it.
    const Qb = DIVE.Q.body, rq = new THREE.Matrix3(), qi = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...Qb).invert());
    const Rt = new THREE.Matrix3().set(B.R[0][0], B.R[1][0], B.R[2][0], B.R[0][1], B.R[1][1], B.R[2][1], B.R[0][2], B.R[1][2], B.R[2][2]);
    rq.setFromMatrix4(qi).premultiply(Rt);   // (content -> body -> P)
    const ep = ZF('epidermis'), de = ZF('dermis'), Tw = B.Tw;
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: { uRt: { value: rq }, uFP: { value: new THREE.Vector3(...Fp) }, uK: { value: 1 }, uPxm: { value: 1 }, uRing: { value: B.RING.map(r => new THREE.Vector4(...r)) },
        uL: { value: new THREE.Vector4(ep, ep + de, ep + de + 0.42 * (Tw - ep - de), Tw * 0.975) }, uT: { value: Tw },
        uDC: { value: new THREE.Vector3(...B.C) }, uDR: { value: B.Rd * 0.999 }, uA: { value: 1 } },
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `${DX_BODY_VEIL ? '#define DBODY_VEIL' : ''}
${DX_BODY_DOME ? '#define DBODY_DOME' : ''}
${DX_BODY_FAT ? '#define DBODY_FAT' : ''}
uniform mat3 uRt; uniform vec3 uFP, uDC; uniform float uK, uPxm, uT, uDR, uA; uniform vec4 uL; varying vec3 vP;
${DBODY_RING_GLSL}
vec3 dbodyLip(vec3 up, vec3 lo, float dv, float b, float e, float wl) {
  float s = dv - b;
  vec3 a = mix(up, lo * 0.85, 0.35 * exp(min(s, 0.0) / (2.5 * wl))) * (1.0 + 0.16 * (1.0 - smoothstep(e, 3.0 * e, -s)));
  return mix(a, lo * (1.0 - 0.25 * exp(-max(s, 0.0) / wl)), smoothstep(-e, e, s));
}
${DIVE_OCTAVE}
${DIVE_FACE_F}
uniform float uUnder, uPlane;
void main() {
  if (diveFaceCut(vP) || (vP.y < uPlane + 1e-4 && dot(vP.xz, vP.xz) < uUnder * uUnder)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 d = uRt * vP * uK, p = uFP + d;
  // (inside the liver's dome the liver's own cut face, drawn later at the same plane, covers this one: left out first,
  // so the wall costs no fill there; the headset's liver band, review round)
  vec3 pd = p - uDC;
  if (dot(pd, pd) < uDR * uDR) discard;
  vec3 r = bodyRing(p.y);
  float u = p.x / r.x;
  if (abs(u) >= 1.0 || p.y < uRing[0].x || p.y > uRing[8].x) discard;
  // (the wall is thinnest straight over the focus and thickens away from it, up to 1.6 times: its inner face ran almost
  // level with the plane, so a wall of one thickness opened a tenth of the view in one step; now the opening starts as
  // a point over the focus and grows steadily outwards, a cone, not a lid; review of the one shot)
  // (on the page and in a ball the cone's length scales with the view and it is steeper (to 2.6 times): two or three
  // layers always show as nested rings about the focus, never one colour filling the view; the look review. Around you
  // the floor runs far past the view: the cone stays as it was there, 1.6 times over 0.021 m)
  float rl = sqrt(dot(d.xy, d.xy) + 4e-6), sur = step(0.5, uDSur);
  float kT = 1.0 + mix(1.6, 0.6, sur) * (1.0 - exp(-(rl - 0.002) / mix(0.6 * uK, 0.021, sur)));
  float dv = (r.z + r.y * sqrt(1.0 - u * u) - p.z) / kT;
#ifdef DIVE_ROOM
  // (around you, the room over the liver's capsule: the thin space between the wall's inner face and the capsule, where
  // the wall's cone leaves a gap, takes the wall's deepest layer, never a hole to the backdrop)
  if (dv < 0.0) discard; dv = min(dv, uT);
#else
  if (dv < 0.0 || dv > uT) discard;
#endif
  float px = 1.0 / uPxm, e = 1.2 * px / kT, vis = clamp(0.0003 * uPxm, 0.0, 1.0);
  float n = diveOctave(d, 0.03, uPxm), nf = diveOctave(vec3(d.x * 3.0, d.y * 0.25, d.z * 3.0), 0.012, uPxm * 3.0);
  // the muscle as flesh: bundles a few millimetres wide along the body's length that wander, each its own shade, rounded
  // (shade at the septa, light on one flank), soft pale septa between them
  float fw = (d.x * 0.8 + d.z * 0.6) / 0.004 + 7.0 * diveNoise(vec3(d.x * 45.0, d.y * 9.0, d.z * 45.0) + 7.7);
  float fds = (0.5 - abs(fract(fw) - 0.5)) * 0.004, fsh = 0.84 + 0.24 * fract(sin(floor(fw) * 12.9898) * 43758.5453);
  float sep = 1.0 - smoothstep(0.00012 - e, 0.00012 + e, fds);
  vec3 cMu = vec3(0.62, 0.16, 0.15) * (0.74 + 0.45 * nf) * fsh;
  cMu *= mix(1.0, (0.80 + 0.22 * smoothstep(0.0, 0.0011, fds)) * (1.0 + 0.2 * (fract(fw) - 0.5) * (1.0 - smoothstep(0.0003, 0.0012, fds))), vis);
  cMu = mix(cMu, vec3(0.80, 0.50, 0.46), 0.3 * sep * vis);
  // the fat: an ochre, not a custard yellow (the frame's flash), in lobules with pale septa once they span pixels
  vec3 cFat = vec3(0.74, 0.58, 0.33) * (0.84 + 0.26 * n);
#ifdef DBODY_FAT
  vec2 fq = vec2(d.x * 0.8 + d.z * 0.6, d.y * 0.8 - d.x * 0.3) / 0.006;
  float fc = pow(abs(sin(fq.x * 3.1416 + 1.7 * sin(fq.y * 1.7)) * sin(fq.y * 3.1416 + 1.3 * sin(fq.x * 1.3))), 0.6);
  float fv = smoothstep(8.0, 24.0, 0.006 * uPxm) * (1.0 - diveLodW);
  cFat *= mix(1.0, 0.72 + 0.32 * fc, fv);
  cFat = mix(cFat, vec3(0.86, 0.76, 0.64), 0.4 * fv * (1.0 - smoothstep(0.0, 0.14, fc)));
#endif
  vec3 cEp = vec3(0.93, 0.80, 0.72), cDe = vec3(0.86, 0.58, 0.54) * (0.9 + 0.2 * n), cXf = cFat * 1.05, cPe = vec3(0.92, 0.88, 0.84);
  // each layer's edge as a lip (wl: its width in depth, a share of the view): the next layer showing through the thinning
  // edge, a light rim on it, its shadow on the layer under it
  float wl = max(0.012 * uK, 2.0 * e);
  vec3 c = mix(cEp, cDe, smoothstep(uL.x - e, uL.x + e, dv));
  c = dbodyLip(c, cFat, dv, uL.y, e, wl);
  c = dbodyLip(c, cMu, dv, uL.z, e, wl);
  c = dbodyLip(c, cXf, dv, uL.w, e, wl);
  c = mix(c, cPe, 0.6 * smoothstep(uT - max(0.0002, 2.0 * e), uT - max(0.0001, e), dv));   // (the peritoneum: a sheen)
#ifndef DIVE_ROOM
  // the opening as a pit: the deep layers at its middle in shade, and a slow darkening towards the view's edge
  c *= mix(1.0, 0.72, smoothstep(0.2, 1.0, dv / uT) * (1.0 - smoothstep(1.0, 2.2, kT)));
  c *= 1.0 - 0.16 * smoothstep(0.7, 1.5, length(vP.xz));
#endif
#ifdef DBODY_DOME
  // the liver's glossy dome seen through the last of the wall: under the plane by g (m), its colour comes in as the dome
  // nears, lit as liver.js's capsule (its patch's colour, the one light) with a broad highlight; at g 0 it is the capsule
  // (only where its weight is over 0, g under 0.2 uK, tested without the sqrt: around you the branch ran on 94 % of the
  // view at recording s 115 and the dome showed on 9 % of it; the same picture, 0.3 ms a frame less in the liver, the
  // frame-time round of 3 December 2026)
  vec2 dq = p.xy - uDC.xy; float r2 = uDR * uDR - dot(dq, dq), gh = p.z - uDC.z - 0.2 * uK;
  if (r2 > 0.0 && (gh < 0.0 || gh * gh < r2)) {
    float zt = sqrt(r2), g = p.z - uDC.z - zt;
    vec3 nd = vec3(dq, zt) / uDR, l = vec3(-0.4536, 0.6048, 0.6552);
    // (liver.js's mk.lm: ambient 0.31, the broad highlight 0.10 with exponent 8 about the reflected light)
    vec3 cap = vec3(0.56, 0.22, 0.16) * (0.31 + 0.24 * (0.5 + 0.5 * nd.y) + 0.7 * max(dot(nd, l), 0.0)) + vec3(0.9, 0.85, 0.8) * 0.10 * pow(max(reflect(-l, nd).z, 0.0), 8.0);
    c = mix(c, cap, 1.0 - smoothstep(0.0, 0.2 * uK, g));
  }
#endif
  float a = 1.0;
#if defined(DBODY_VEIL) && !defined(DIVE_ROOM)
  // (the veil: the cut's rim see-through, its middle firming up, while uA comes in)
  // (continuous into the opaque face: the rim's own fade gives way as uA reaches 1)
  if (uA < 0.999) a = uA * mix(smoothstep(0.0, 0.12 * uK, dv * kT), 1.0, uA * uA);
#endif
  gl_FragColor = vec4(diveFaceFog(c, vP), a);
}`,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    Object.assign(mk.fm.uniforms, DIVE.u, { uUnder: { value: 0 } });
    mk.face = new THREE.Mesh(fg, mk.fm); mk.face.frustumCulled = false;
    diveRoom(K, set, mk.face);   // (around you: the wall's layers round you as you pass through it)
    // (the bench's switches dive.veil, dive.dome, dive.fat, dive.js dxAb, 3 December 2026: each takes its define out of the
    // face's shader and its room's; one kept list, only its flags change)
    const bsw = [[false, '#define DBODY_VEIL', '', 'veil'], [false, '#define DBODY_DOME', '', 'dome'], [false, '#define DBODY_FAT', '', 'fat']];
    const bfl = () => { bsw[0][0] = !dxAb('veil', DX_BODY_VEIL); bsw[1][0] = !dxAb('dome', DX_BODY_DOME); bsw[2][0] = !dxAb('fat', DX_BODY_FAT); return bsw; };
    dxReg(mk.fm, bfl);
    for (const r of set.rooms) if (r.face === mk.face) dxReg(r.room.material, bfl);
    // ------------------------------------------------------------------------------------------------ the speck --
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.toBody([0, 0, 0.0]).map((x, i) => x - F[i])), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 0.5 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(pg, mk.pm);
    // (outer levels first: the organs, the skin, the cut face, the speck)
    const i = DIVE_CHAIN.indexOf('body');
    mk.organs.renderOrder = 10 + 3 * i; mk.skin.renderOrder = mk.skinC.renderOrder = 10.5 + 3 * i; mk.face.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    set.mats.push(mk.sm, mk.om, mk.fm, mk.pm);
    mk.skin.visible = mk.skinC.visible = mk.organs.visible = mk.face.visible = mk.speck.visible = false;
    set.group.add(mk.organs, mk.skin, mk.skinC, mk.face, mk.speck);
    set.prime = [pg, gC, gF, og, fg, DIVE.roomG];
  }
  return set;
};

// The liver (WP5; src/SPEC.md sections 2 to 5, band 6 "The liver"): micro's liver model (ORGAN3D 'liver', with the
// gallbladder's edge under it) where it lies in the person (body.js), its capsule glossy, its surface showing the
// honeycomb of lobules through it; near the focus its top is a dome (radius DBODY.Rd) drawn finely (a polar patch about
// the dome's top, rings 1.15 times apart, drawn only where they are between about 2 px and the view), and the model's
// own vertices near it are laid onto that dome, so the two agree. Once the section plane comes under the dome's top
// its cut face shows the lobules: hexagons of size_lobule (FACTS) with a central vein in each and portal triads (a
// vein, an artery, a bile duct) at the corners, plates of cells running like spokes once they are large on screen, the
// hexagons rougher further from the focus (the neat hexagon is the textbook's drawing).
//   Frame: one unit is size_liver / 2 (the model's own radius), axes the content's (body.js's child.q is the identity),
// the origin the dome's centre (DBODY.C). Child: the lobule, its origin DBODY.Dl (six lobules) under the dome's top,
// straight under it; the honeycomb's lattice has a cell centred there (flat sides to +x and -x, corners to +z and -z of
// the lobule's frame, centres size_lobule apart), so the lobule level's own hexagon (lobule.js) sits on one of these.
// Illustrative: the dome's radius, the depth of the lobule, the triads' layout, the colours (ours: below the limit of light
// nothing has colour, and the cut face is not a stain).

// the honeycomb's fill: the plates' picture (lobule.js) averaged over a lobule, as rendered (measured on the page)
const DL_FILL_C = '0.58, 0.32, 0.33';
// the honeycomb in GLSL: q in lattice units (size_lobule) about the child lobule's centre, in the liver frame's x, z
const DLIVER_HEX = `
vec2 dlHexC(vec2 q) {
  float r = q.y / 0.8660254, c = q.x - 0.5 * r, x = c, z = r, y = -x - z;
  float rx = floor(x + 0.5), ry = floor(y + 0.5), rz = floor(z + 0.5);
  float dx = abs(rx - x), dy = abs(ry - y), dz = abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
  return vec2(rx + 0.5 * rz, 0.8660254 * rz);
}
// the warp that roughens the lattice away from the focus's lobule (none within a cell or so of it: no noise there, the
// lobules' round of 4 December 2026, -1.1 ms at s 139 and -0.75 ms at s 150 on the Quest, job 20261204-044719-sitk;
// the bench's dive.warp0, dive.js dxAb: false computes the noise at weight 0 again, as before)
vec2 dlWarp(vec2 q) {
  float a = 0.24 * smoothstep(1.2, 3.2, length(q)); if (a <= 0.0) return q;
  return q + a * (vec2(diveNoise(vec3(q * 0.55, 1.7)), diveNoise(vec3(q * 0.55, 8.3))) - 0.5) * 2.0;
}
// x: distance to the cell's edge (0.5 at its centre), y: distance to its centre, z: to its nearest corner; w: the corner's
// angle (radians)
vec4 dlHexW(vec2 w) {
  vec2 c = dlHexC(w), l = w - c;
  float e = 0.5 - max(abs(l.x), max(abs(dot(l, vec2(0.5, 0.8660254))), abs(dot(l, vec2(-0.5, 0.8660254)))));
  float an = atan(l.y, l.x), k = floor((an - 0.5235988) / 1.0471976 + 0.5), ca = 0.5235988 + 1.0471976 * k;
  return vec4(e, length(l), length(l - vec2(cos(ca), sin(ca)) * 0.5773503), ca);
}
vec4 dlHex(vec2 q) { return dlHexW(dlWarp(q)); }   // (dlHexW: for a shader that has the warped point already)
// The honeycomb's look, one function for both cut faces (liver.js's and lobule.js's: they must agree pixel for pixel).
// The fill is the mean of the plates' picture seen from afar (lobule.js: dark cells, pale sinusoids), a little darker
// about the central vein, warmer at the rim (zonation); tx the octave the face has, rel the relief's weight (0 far around
// you), a wet sheen on its bright grains. One light in the tissue's plane (the 3D light's x, z) turns the distance
// fields into relief.
const vec3 DL_FILL = vec3(${DL_FILL_C});
const vec2 DL_L2 = vec2(-0.57, 0.82);
const vec3 DL_CAPS = vec3(0.53, 0.22, 0.17);   // (the capsule as it shows round the cut: mk.lm's look from straight above, body.js's dome colour)
const vec3 DL_FLAT = DL_FILL * 0.93;   // (the honeycomb's mean with its veins and tracts: the flat look past the room's rim)
vec3 dlFill(float tx, vec4 h, float see, float rel) {
  vec3 c = DL_FILL * (0.88 + 0.24 * tx);
  float rr = h.y / 0.55;
  // (a wider spread, 0.72 + 0.42, was tried in the fix round of 3 December 2026: it turned the pop sweep red at Z -1.68,
  // 0.033 against 0.0296, the honeycomb's contrast moving under the zoom; kept as it was)
  c *= mix(1.0, 0.80 + 0.26 * smoothstep(0.1, 0.8, rr), see);
  c = mix(c, c * vec3(1.06, 1.0, 0.94), see * smoothstep(0.5, 1.0, rr));
  return c + vec3(0.10, 0.07, 0.06) * rel * smoothstep(0.62, 0.9, tx);
}
// the plates seen from afar: a soft radial grain of light lines (the sinusoids) on the fill, its mean unchanged, from a
// lobule of 50 px until the plates themselves come in (k: 0 to 1, the faces' own ramp)
vec3 dlStreak(vec3 c, vec2 lc, vec4 h, float k) {
  if (k <= 0.0) return c;
  float v = 0.5 + 0.5 * cos(atan(lc.y, lc.x) * 40.0 + 9.0 * h.y), s4 = v * v * v * v;
  return c * (1.0 + 0.4 * k * smoothstep(0.08, 0.16, h.y) * (s4 - 0.273));
}
// the corner's own hash (the same small hash as lobule.js's dlobHash; corners on integers: no float error splits one)
float dlCornerH(vec2 cc) {
  vec2 k = floor(cc * 3.4641016 + 0.5);
  float a = mod(k.x * 73.0 + k.y * 151.0 + 4099.0, 1021.0), b = mod(a * a + 7.0, 1021.0);
  return mod(b * (a + 1.0) + 11.0, 1021.0) / 1021.0;
}
// a vessel's lumen as a hole: dark, the wall away from the light lit as a crescent; d from its centre, r its radius
vec3 dlHole(vec3 deep, vec3 wall, vec2 d, float r, float rel) {
  float l = length(d), cr = max(0.0, -dot(d / max(l, 1e-6), DL_L2)) * smoothstep(0.35 * r, 0.95 * r, l);
  return mix(deep, wall, (0.25 + 0.75 * rel) * cr);
}
// the features over the fill c: the faint edge between lobules (human lobules have no walls), the central vein as a
// lumen with a pale lining and a lip that rolls down into it, one portal tract a corner (raised: a portal vein, the
// largest, thin-walled and oval; a hepatic artery, small, round, thick-walled; a bile duct, a pale ring), laid out by
// the corner, not the lobule, so the three lobules meeting there paint one tract
vec3 dlFeat(vec3 c, vec2 lc, vec2 cid, vec4 h, float see, float aa, float rel) {
  // (while a lobule is under about 40 px its vein and tract are a few pixels: held at half strength, so the fine dark
  // dots do not swim as the zoom resamples them)
  see *= mix(1.0, 0.35, smoothstep(0.03, 0.10, aa));
  c = mix(c, vec3(0.74, 0.50, 0.50), 0.4 * see * (1.0 - smoothstep(0.01, 0.01 + aa, h.x)));
  vec2 rd = lc / max(h.y, 1e-5);
  float lip = smoothstep(0.060, 0.074, h.y) - smoothstep(0.074, 0.115, h.y);
  c *= 1.0 - rel * 0.28 * dot(rd, DL_L2) * lip;
  float cv = 1.0 - smoothstep(0.065 - aa, 0.065 + aa, h.y), cvr = 1.0 - smoothstep(0.074 - aa, 0.074 + aa, h.y);
  c = mix(c, vec3(0.86, 0.64, 0.62), 0.7 * see * (cvr - cv));
  c = mix(c, dlHole(vec3(0.13, 0.02, 0.04), vec3(0.62, 0.16, 0.16), lc, 0.065, rel), see * cv);
  vec2 cdir = vec2(cos(h.w), sin(h.w)), cn = lc - cdir * 0.5773503;
  float ln = length(cn);
  if (ln > 0.13) return c;
  float tri = 1.0 - smoothstep(0.085 - aa, 0.085 + aa, ln);
  vec2 cd = cn / max(ln, 1e-5);
  c *= 1.0 + rel * 0.22 * dot(cd, DL_L2) * (smoothstep(0.060, 0.085, ln) - smoothstep(0.085, 0.12, ln));
  c = mix(c, vec3(0.80, 0.62, 0.58) * (1.0 + rel * 0.10 * dot(cn / 0.085, DL_L2)), see * tri);
  float ta = 6.2831853 * dlCornerH(cid + cdir * 0.5773503);
  vec2 t1 = vec2(cos(ta), sin(ta)), t2 = vec2(-t1.y, t1.x);
  // the portal vein: an oval, a thin pale wall
  vec2 dv = cn + t1 * 0.032, ev = vec2(dot(dv, t1) * 1.2, dot(dv, t2) * 0.86);
  float lv = length(ev), pv = 1.0 - smoothstep(0.036 - aa, 0.036 + aa, lv), pw = 1.0 - smoothstep(0.031 - aa, 0.031 + aa, lv);
  c = mix(c, vec3(0.88, 0.70, 0.70), see * pv);
  c = mix(c, dlHole(vec3(0.20, 0.03, 0.07), vec3(0.58, 0.16, 0.22), dv, 0.031, rel), see * pw);
  // the artery: a thick bright wall, a small red lumen
  float la = length(cn - t1 * 0.030 - t2 * 0.024);
  c = mix(c, vec3(0.92, 0.52, 0.50), see * (1.0 - smoothstep(0.015 - aa, 0.015 + aa, la)));
  c = mix(c, vec3(0.80, 0.08, 0.10), see * (1.0 - smoothstep(0.006 - aa, 0.006 + aa, la)));
  // the bile duct: a pale ring of cells about a small lumen
  float lb = length(cn - t1 * 0.024 + t2 * 0.030);
  c = mix(c, vec3(0.70, 0.80, 0.50), see * (1.0 - smoothstep(0.004, 0.004 + aa, abs(lb - 0.011))));
  return c;
}
`;
dxTxt('warp0', 'float a = 0.24 * smoothstep(1.2, 3.2, length(q)); if (a <= 0.0) return q;', () => (dxAb('warp0', true) === false ? 'float a = 0.24 * smoothstep(1.2, 3.2, length(q));' : ''));

SETS.liver = function (K) {
  DIVE.medKey = true;   // (the re-keyed inside, lobule.js's: the medium matches, dive.js DIVE_MED_KEY)
  const { THREE } = K, set = K.newSet('liver'), B = DBODY, Lkey = DIVE_LKEY.liver, L = ZL(Lkey), Ul = ZF('size_liver') / 2;
  const toL = p => B.rotP([p[0] - B.C[0], p[1] - B.C[1], p[2] - B.C[2]]).map(v => v / Ul);   // (P metres -> liver units)
  const child = { at: toL(B.lobule0), q: [0, 0, 0, 1] };
  const Rd = B.Rd / Ul, D = ZF('size_lobule') / Ul, topY = Rd;   // (the dome's radius and top over the origin, liver units)
  const col = K.rgb(DCOL.liver), mk = {}, DV = [0, 0, 0, 0];
  // the patch's rings: radii about the dome's top (liver units), 1.15 apart, from about 20 µm to 5 cm
  const RR = [0];
  for (let r = 2e-5 / Ul; r < 0.05 / Ul; r *= 1.15) RR.push(r);
  const NA = 64;
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z, plane = 0.4 / f;   // (the plane over the focus, liver units)
    const F = set.F || [0, topY - B.Dl / Ul, 0], above = topY - F[1];   // (the dome's top over the focus)
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    const h = above - plane;   // (how far the plane is under the dome's top)
    const cutR = h > 0 ? Math.sqrt(Math.max(0, h * (2 * Rd - h))) * f : 0;   // (the cut disc's radius, view units)
    // the capsule is all under the cut face once the cut disc covers the view (or the core) with room to spare
    const capsule = wB > 0.003 && cutR < 1.6 * DIVE.lim;
    return { f, lf, plane, wS, wB, h, cutR, cut: h > 0, capsule, patch: capsule && f > 3 };   // (the patch: once the wall above opens, Z under -1.2)
  };
  // the patch's rings drawn at scale s: between about 2 px wide and the view (or the core)
  const rings = s => {
    const pxu = divePxu(s);
    let i0 = 0, i1 = RR.length - 1;
    while (i0 < RR.length - 2 && RR[i0 + 1] * pxu < 2) i0++;
    while (i1 > i0 + 1 && RR[i1 - 1] * s > DIVE.lim * 1.2) i1--;
    _ri[0] = i0; _ri[1] = i1; return _ri;   // (one kept array: nothing allocated a frame)
  }, _ri = [0, 0];
  Object.assign(set, {
    L, Lkey, child, childKey: 'lobule', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, -0.8], detail: [-0.8, 2.5], context: [0.3, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      const O = DUSE_MICRO_ORGANS();
      if (!O.build(['liver'], 60)) return true;
      makeAll(F, O);
      return false;
    },
    update(P) {
      const w = st(P.dz), s = w.f;
      if (!mk.coarse) return;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      mk.coarse.visible = w.capsule; mk.patch.visible = w.patch;
      const pxu = divePxu(s), u = mk.lm.uniforms;
      u.uW.value = w.wB; u.uPxl.value = pxu * D;
      mk.lm.transparent = mk.lm2.transparent = w.wB < 0.999; mk.lm.depthWrite = mk.lm2.depthWrite = w.wB >= 0.999;
      if (w.patch) { const r = rings(s), i0 = r[0], i1 = r[1]; mk.pg.setDrawRange(i0 * NA * 6, (i1 - i0) * NA * 6); }
      // (under lobule.js's face, the same picture, once that covers the view or the core: not drawn twice, WP9)
      // (around you: once the lobule's ball has the clear room's radius, its floor and room cover everything this face and
      // its room would show inside the dome, and the floor past the rim is behind the dome: neither is drawn, A/B on the
      // headset: the liver's level cost 3 ms in the lobules band)
      const lob = DIVE.sets && DIVE.sets.lobule, fr = lob && lob.faceR ? lob.faceR(P.dz) : 0, under = DIVE.sur.on ? fr >= DIVE.cut : fr >= 1.1 * DIVE.lim;
      // (around you the lobule's face reaches less far than the floor: this one is left out inside it, and its room inside
      // the same growing ball about the focus, where the lobule's room is: never two octave shaders on one pixel, never a
      // swap of the whole room)
      mk.fm.uniforms.uUnder.value = DIVE.sur.on ? fr : 0;
      mk.face.visible = w.cut && w.wB > 0.003 && !under;
      // (around you, the capsule over the clear room's top and the lobule's ball past its rim: what is left of the liver
      // stands outside the dome, behind its rooms)
      if (under && DIVE.sur.on && 2 * B.Dl * Math.pow(10, -P.dz) > 1.05 * DIVE.u.uDCeil.value) mk.coarse.visible = mk.patch.visible = false;
      if (mk.face.visible) { const c = mk.fm.uniforms; c.uK.value = 1 / s; c.uPxl.value = pxu * D; }
      u.uCutR.value = w.cut && w.wB > 0.003 ? 0.999 * w.cutR / s : 0;
    },
    // the dome's ball in view units from the focus at Z, [x, y, z, r] (content frame; one array, kept): the lobule's room
    // stays inside it around you (diveRoom), so over the capsule the body's wall is the room, never lobules
    domeV(Z) {
      if (!set.domeC && set.F) set.domeC = dqRot(DIVE.Q.liver, set.F.map(x => -x));   // (once: no allocation a frame)
      const s = Math.pow(10, L - Z), c = set.domeC || DV;
      DV[0] = c[0] * s; DV[1] = c[1] * s; DV[2] = c[2] * s; DV[3] = Rd * s;
      return DV;
    },
    // the fraction of the view the liver covers: its cut disc, or (under the opened wall) the dome about the focus
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      if (w.cut) return Math.max(diveDiscCover(0, w.cutR, view), w.f > 10 ? 1 : 0);
      return w.f > 10 ? 1 : diveDiscCover(0, Math.min(1, w.f) * 0.8, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - Rd,   // (the dome: the liver about the focus)
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('liver')) || !mk.coarse) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.capsule) { draws++; tris += mk.coarse.geometry.index.count / 3; }
      if (w.patch) { const [i0, i1] = rings(w.f); draws++; tris += 2 * NA * (i1 - i0); }
      if (w.cut && w.wB > 0.003) { draws++; tris += 2; }
      return { draws, tris: Math.round(tris), points, segs: 0 };
    },
  });

  function makeAll(F, O) {
    const g0 = O.lite('liver'), nv = g0.pos.length / 3;   // (the lighter copy: the patch draws the dome near the focus)
    // the model where it lies (P metres): centre cx, cy and the radius size_liver / 2; its front surface over the dome's
    // top is found, and the model raised or lowered so that surface is at the dome's top
    const r = Ul, cx = -0.035 * B.k, cy = 0.235 * B.k, A = B.A;
    let best = -Infinity;
    for (let v = 0; v < nv; v++) {
      const x = cx + g0.pos[3 * v] * r, y = cy + g0.pos[3 * v + 1] * r;
      if (Math.hypot(x - A[0], y - A[1]) < 0.012 * B.k && g0.nrm[3 * v + 2] > 0) best = Math.max(best, g0.pos[3 * v + 2] * r);
    }
    const cz = A[2] - (isFinite(best) ? best : 0.5 * r);
    // laid onto the dome near its top (fully within 5 cm, where the patch is, blending out by 6.5 cm): z and the normal,
    // front faces only
    const C = B.C, rho0 = 0.05 * B.k, rho1 = 0.065 * B.k, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3);
    for (let v = 0; v < nv; v++) {
      const p = [cx + g0.pos[3 * v] * r, cy + g0.pos[3 * v + 1] * r, cz + g0.pos[3 * v + 2] * r];
      let n = [g0.nrm[3 * v], g0.nrm[3 * v + 1], g0.nrm[3 * v + 2]];
      const rh = Math.hypot(p[0] - C[0], p[1] - C[1]), wv = n[2] > 0.1 && rh < B.Rd ? 1 - sm(rho0, rho1, rh) : 0;
      if (wv > 0) {
        const zd = C[2] + Math.sqrt(B.Rd * B.Rd - rh * rh), nd = [(p[0] - C[0]) / B.Rd, (p[1] - C[1]) / B.Rd, (zd - C[2]) / B.Rd];
        p[2] += (zd - p[2]) * wv;
        n = n.map((x, i) => x + (nd[i] - x) * wv);
        const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
      }
      const q = toL(p), nr = B.rotP(n);
      for (let c = 0; c < 3; c++) { pos[3 * v + c] = q[c] - F[c]; nrm[3 * v + c] = nr[c]; }
    }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    cg.setAttribute('color', new THREE.BufferAttribute(g0.col, 3));
    cg.setIndex(new THREE.BufferAttribute(g0.idx, 1)); cg.computeBoundingSphere();
    // the patch: a polar grid on the dome about its top (liver frame: the top is straight over the origin), one colour
    const np = RR.length * NA, pp = new Float32Array(np * 3), pn = new Float32Array(np * 3), pc = new Float32Array(np * 3), idx = [];
    const lc = [0.56, 0.22, 0.16];
    for (let i = 0; i < RR.length; i++) for (let j = 0; j < NA; j++) {
      const a = (j + 0.5 * (i & 1)) / NA * Math.PI * 2, x = RR[i] * Math.cos(a), z = RR[i] * Math.sin(a), y = Math.sqrt(Math.max(0, Rd * Rd - x * x - z * z)), v = i * NA + j;
      pp[3 * v] = x - F[0]; pp[3 * v + 1] = y - F[1]; pp[3 * v + 2] = z - F[2];
      pn[3 * v] = x / Rd; pn[3 * v + 1] = y / Rd; pn[3 * v + 2] = z / Rd;
      pc[3 * v] = lc[0]; pc[3 * v + 1] = lc[1]; pc[3 * v + 2] = lc[2];
    }
    for (let i = 0; i + 1 < RR.length; i++) for (let j = 0; j < NA; j++) {
      const a = i * NA + j, b = i * NA + (j + 1) % NA, c = (i + 1) * NA + j, d = (i + 1) * NA + (j + 1) % NA;
      idx.push(a, c, b, b, c, d);
    }
    mk.pg = new THREE.BufferGeometry();
    mk.pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); mk.pg.setAttribute('normal', new THREE.BufferAttribute(pn, 3));
    mk.pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    mk.pg.setIndex(np > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); mk.pg.computeBoundingSphere();
    // the capsule's look (the model and the patch alike): lit, glossy, the lobules faint under it once each is over a few
    // pixels (lighter edges, a darker dot at each centre); q: the honeycomb's lattice about the child lobule
    const hexO = [child.at[0] - F[0], child.at[2] - F[2]];
    const lv = `attribute vec3 color; varying vec3 vN, vV, vX, vC;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; vX = position; vC = color; gl_Position = projectionMatrix * mv; }`;
    const lf = `uniform float uW, uPxl, uD, uCutR; uniform vec2 uHex; uniform vec3 uDc; varying vec3 vN, vV, vX, vC;
${DIVE_OCTAVE}
${DLIVER_HEX}
void main() {
  // (straight under the cut disc everything of the capsule is behind the cut face; its chords, a hair under the dome,
  // showed through the face's push back as pale lines across the disc)
  vec2 xd = vX.xz - uDc.xz; if (dot(xd, xd) < uCutR * uCutR) discard;
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  float df = max(dot(n, l), 0.0), hemi = 0.5 + 0.5 * n.y, fr = pow(1.0 - max(dot(n, v), 0.0), 2.4), sp = pow(max(dot(reflect(-l, n), v), 0.0), 40.0);
  vec2 q = (vX.xz - uHex) / uD;
  float see = smoothstep(4.0, 12.0, uPxl);
  vec4 h = see > 0.0 ? dlHex(q) : vec4(0.5, 0.5, 1.0, 0.0);
  float edge = (1.0 - smoothstep(0.0, max(0.02, 1.5 / uPxl), h.x)) * see, dot0 = (1.0 - smoothstep(0.05, 0.05 + max(0.01, 1.5 / uPxl), h.y)) * see;
  vec3 c = vC * (0.9 + 0.2 * diveOctave(vX / uD, 4.0, uPxl)) * (1.0 + 0.22 * edge - 0.35 * dot0);
  // (a little light of its own, so the destination is the glowing organ; a pale rose rim; the gloss and a broad sheen)
  float sb = pow(max(dot(reflect(-l, n), v), 0.0), 8.0);
  vec3 col = c * (0.31 + 0.24 * hemi + 0.7 * df) + vec3(1.0, 0.78, 0.76) * fr * 0.32 + vec3(0.9, 0.85, 0.8) * (sp * 0.55 + sb * 0.10);
  gl_FragColor = vec4(col, uW);
}`;
    const U = { uW: { value: 1 }, uPxl: { value: 1 }, uD: { value: D }, uHex: { value: new THREE.Vector2(hexO[0], hexO[1]) }, uCutR: { value: 0 }, uDc: { value: new THREE.Vector3(-F[0], -F[1], -F[2]) } };
    mk.lm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: lv, fragmentShader: lf });
    mk.lm2 = new THREE.ShaderMaterial({ uniforms: U, vertexShader: lv, fragmentShader: lf, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    diveClip(mk.lm, { shell: true }); diveClip(mk.lm2, { shell: true });
    mk.coarse = new THREE.Mesh(cg, mk.lm); mk.patch = new THREE.Mesh(mk.pg, mk.lm2);
    mk.coarse.frustumCulled = mk.patch.frustumCulled = false;
    // ------------------------------------------------------------------------------------------- the cut face --
    // inside the dome under the plane: the lobules. The same quad as every level's cut face, writing depth, pushed back
    // a little, so the lobule level's cut face still draws over it
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.liver).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: { uQi: { value: qi }, uK: { value: 1 }, uPxl: { value: 1 }, uD: { value: D }, uHex: { value: new THREE.Vector2(hexO[0], hexO[1]) },
        uCd: { value: new THREE.Vector3(-F[0], -F[1], -F[2]) }, uRd: { value: Rd } },
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxl, uD, uRd; uniform vec2 uHex; uniform vec3 uCd; varying vec3 vP;
${DIVE_OCTAVE}
${DLIVER_HEX}
${DIVE_FACE_F}
uniform float uUnder, uPlane;
void main() {
  if (diveFaceCut(vP) || (vP.y < uPlane + 1e-4 && dot(vP.xz, vP.xz) < uUnder * uUnder)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 p = uQi * vP * uK, pc = p - uCd;
  if (dot(pc, pc) > uRd * uRd) discard;
  // (around you, past the clear room's rim: the flat mean of this look, diveFlatAt)
  float fw = diveFlatAt(vP); vec3 cf = DL_FLAT;
  if (fw >= 1.0) { gl_FragColor = vec4(diveFaceFog(cf, vP), 1.0); return; }
  vec2 q = (p.xz - uHex) / uD;
  float px = 1.0 / max(uPxl, 1e-6), aa = 1.2 * px;
  float tx = diveOctave(p / uD, 0.6, uPxl);
  float see = smoothstep(3.0, 8.0, uPxl), rel = see * (1.0 - diveLodW) * (1.0 - fw);
  vec3 c;
  if (see > 0.0) {
    vec2 w = dlWarp(q), cid = dlHexC(w), lc = w - cid;
    vec4 h = dlHexW(w);
    c = dlStreak(dlFill(tx, h, see, rel), lc, h, smoothstep(50.0, 150.0, uPxl) * (1.0 - smoothstep(120.0, 220.0, uPxl)));
    // the plates of cells as spokes once a lobule spans 150 px (under lobule.js's face on the page; around you past it)
    float spk = smoothstep(150.0, 400.0, uPxl) * smoothstep(0.08, 0.16, h.y);
    if (spk > 0.0) {
      float ang = atan(lc.y, lc.x), cords = abs(sin(ang * 22.0 + 2.5 * diveNoise(vec3(w * 4.0, 3.1)) + 6.0 * h.y));
      c = mix(c, c * mix(1.0, 1.5, smoothstep(0.8, 0.96, cords)), spk);
    }
    c = dlFeat(c, lc, cid, h, see, aa, rel);
  } else c = dlFill(tx, vec4(0.5), 0.0, 0.0);
  // the opening: the capsule at the rim (a pale line, its section, then a dark lip), the honeycomb from the middle, in
  // shade towards the rim; dep: the plane's depth under the dome's surface here (view units), dpx the same in pixels
  float dr = uRd - sqrt(dot(pc, pc)), dep = dr / uK, dpx = dr * uPxl / uD;
  c = mix(DL_CAPS, c * mix(0.78, 1.0, smoothstep(0.0, 0.12, dep)), smoothstep(0.0, 0.06, dep));
  c = mix(c, DL_CAPS * 0.84, 1.0 - smoothstep(1.5, 4.0, dpx));
  c = mix(c, vec3(0.90, 0.80, 0.76), 0.22 * (1.0 - smoothstep(0.4, 1.4, dpx)));
  gl_FragColor = vec4(diveFaceFog(mix(c, cf, fw), vP), 1.0);
}`,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    Object.assign(mk.fm.uniforms, DIVE.u, { uUnder: { value: 0 } });
    mk.face = new THREE.Mesh(fg, mk.fm); mk.face.frustumCulled = false;
    diveRoom(K, set, mk.face, DIVE_ROOM_UNDER);   // (around you: the liver round and over you)
    // the speck: one point at the liver's middle
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(toL([cx, cy, cz]).map((x, i) => x - F[i])), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 1.6 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    const i = DIVE_CHAIN.indexOf('liver');
    mk.coarse.renderOrder = 10 + 3 * i; mk.patch.renderOrder = 10.5 + 3 * i; mk.face.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    set.mats.push(mk.lm, mk.lm2, mk.fm, mk.pm);
    mk.coarse.visible = mk.patch.visible = mk.face.visible = mk.speck.visible = false;
    set.group.add(mk.coarse, mk.patch, mk.face, mk.speck);
    set.prime = [sg, cg, mk.pg, fg, DIVE.roomG];
  }
  return set;
};

// The lobule (WP6; src/SPEC.md sections 2 to 5, bands 7 "Lobules" and 8 "Among the cells"): one lobule of the liver and
// its neighbours as the section plane cuts them, painted by one analytic function of the position (no photograph, no
// stain: the colours are ours). From afar it is the liver's own honeycomb (liver.js's cut face, the same lattice and the
// same colours, so the hand-over is not seen); as a lobule grows past about 150 px its plates of cells come in: single
// rows of liver cells (size_hepatocyte) running like spokes from the central vein, the plates branching as they go out,
// sinusoids (FACTS sinusoid) between them with red blood cells (FACTS rbc) drifting towards the central vein, a Kupffer
// cell now and then on a sinusoid's wall; each cell with its nucleus where the plane cuts it, its mitochondria and a
// grain of glycogen once they are a few pixels. The same function places our cell (DLOB: one cell in a plate, about a
// third of the way out), and cell.js draws that cell's inside from the moment the plane comes into it, through a hole
// in this face (a second material, the only one here that discards).
//   Frame: one unit is size_lobule / 2 (the hexagon's inradius), axes the content's (liver.js's child.q is the identity),
// the origin on the central vein's axis, DBODY.Dl under the liver's capsule (liver.js). The hexagon has flat sides to +x
// and -x and corners to +z and -z, as liver.js's lattice. Child: our cell, its middle DLOB.RC out along +x and DLOB.YC
// up, its frame the lobule's (cell.js).
//   Illustrative (src/SPEC.md section 9): the neat hexagon (human lobules have no walls), the plates' count and branching,
// the cells' arrangement in rows and layers, the red cells' speed (a calm 6 µm a second: blood runs about thirty times
// faster), the Kupffer cells' places, the triads' layout (liver.js's), every colour.

// Our cell and the plates (µm unless named), from FACTS where FACTS has the number; shared with cell.js
const DLOB = (() => {
  const um = 1e6, LOB = ZF('size_lobule') * um, HEP = ZF('size_hepatocyte') * um, cl = x => Math.min(1, Math.max(0, x));
  const U = LOB / 2, Uc = HEP / 2, R0 = 0.074 * LOB, CV = 0.065 * LOB, N0 = 14, WS = ZF('sinusoid') * um, GROW = 40, SPLIT = 42;
  const CR = HEP, CY = HEP, RC = 0.34 * LOB, YC = 0.32 * LOB;
  // the plates: N0 at the vein's wall, doubling at R0 2^g (g 0 to 3); a newly born sinusoid opens over GROW µm
  const GC = Math.min(3, Math.max(0, Math.floor(Math.log2(RC / R0)))), N = N0 * Math.pow(2, GC), rg = R0 * Math.pow(2, GC);
  const arc = 2 * Math.PI * RC / N, wl = WS, wr = GC > 0 ? WS * cl((RC - rg) / GROW) : WS;
  const cw = arc - (wl + wr) / 2, tc = (wl / 2 + arc - wr / 2) / 2;
  const frac = x => x - Math.floor(x);
  const OPC = frac((RC - CR / 2 - R0) / CR), IC = Math.floor((RC - R0) / CR - OPC), OVC = frac((YC - CY / 2) / CY);
  // our cell: a box, BX radially, BZ across the plate, BY up (half sizes); its nucleus NY cell units over its middle
  const BX = CR / 2, BY = CY / 2, BZ = cw / 2, NY = 0.42, RN = ZF('size_nucleus') * um / 2;
  // mitochondria (one to a cube of side MG, so n_mito fill our cell; each a lozenge MA long each way from its middle, MC
  // wide, MH high, half sizes: illustrative within size_mito's "0.5 by 1 to 2 µm")
  const MG = Math.cbrt((CR * CY * cw - 4 / 3 * Math.PI * RN * RN * RN) / ZF('n_mito'));
  const MA = ZF('size_mito') * um, MC = 0.35 * MA, MH = 0.35 * MA;
  // red cells in a sinusoid: one every RSP µm along it (65 % filled), a layer every RLY µm up, RV µm a second inwards
  const RB = ZF('rbc') * um / 2, RT = 2.0, RSP = 12, RLY = 10, RV = 6;
  return { U, Uc, LOB, HEP, R0, CV, N0, WS, GROW, SPLIT, CR, CY, RC, YC, GC, N, cw, WC: tc / RC, OPC, IC, OVC, BX, BY, BZ, NY, RN,
    MG, MA, MC, MH, RB, RT, RSP, RLY, RV, HL: 3 };
})();
// the same small hash in JS and GLSL (exact in float32: integers below 2^24), 0..1
const dlobMod = (x, y) => x - y * Math.floor(x / y);
function dlobHash(i, s) {
  const a = dlobMod(i[0] * 73 + i[1] * 151 + i[2] * 197 + s, 1021), b = dlobMod(a * a + 7, 1021);
  return dlobMod(b * (a + 1) + 11, 1021) / 1021;
}
// the mitochondrion of grid cube id (lobule µm): its middle and its angle about up. Each column of cubes (id x, z) has its
// layers shifted up by its own fraction of a cube (dlobMitoO), so no plane height cuts every column's layer at once
// (the cut population does not come in sheets)
const dlobMitoO = id => dlobHash([id[0], 0, id[2]], 5);
const dlobMitoC = id => [0, 1, 2].map(k => (id[k] - (k === 1 ? dlobMitoO(id) : 0) + 0.2 + 0.6 * dlobHash(id, k + 1)) * DLOB.MG);
const dlobMitoA = id => Math.PI * dlobHash(id, 4);
// whether our cell keeps a mitochondrion whose middle is m (lobule µm): inside the box, clear of the nucleus
function dlobKeep(m) {
  const D = DLOB, x = m[0] - D.RC, y = m[1] - D.YC, z = m[2];
  return Math.abs(x) < D.BX - D.MA && Math.abs(z) < D.BZ - D.MA && Math.abs(y) < D.BY - D.MH - 0.1 && Math.hypot(x, y - D.NY * D.Uc, z) > D.RN + 0.7 * D.MA;
}
// the plane's height in our cell's units at Z (content up is every level's +y), and whether it is inside the cell
function dlobPlane(Z) {
  const c = DIVE.sets && DIVE.sets.cell, F = (c && c.F) || [0, 0.68, 0], s = Math.pow(10, ZL('size_hepatocyte') - Z);
  return F[1] + DIVE.u.uPlane.value / s;
}
const dlobOpen = Z => dlobPlane(Z) < 1;

// the painted mitochondria's loop (dlobMito): the 2 by 2 cubes on P's side, in the 3 by 3 loop's order. A middle lies 0.2 to
// 0.8 of its cube, so a cube on the far side is at least 0.7 of a cube (MG) away, past a lozenge's reach (MA and the edge's
// half pixel) from about 1.4 px a µm; before that only its anti-aliased fringe (3 pixels by 1/255 in the harness, s 136
// and 137). The lobules' round, 4 December 2026: the loop was 3 by 3; a fixed count, as a per-pixel skip of far cubes
// saves nothing on the Quest's wide waves. Headset, bench ab: -2.0 ms at s 139, -1.6 ms at s 150 (job 20261204-044719-sitk)
const DLOB_M22 = `  vec2 s0 = min(sign(P.xz / DL_MG - b.xz - 0.5), 0.0);   // (the two cubes on P's side, in the 3 by 3 loop's order)
  for (int ix = 0; ix <= 1; ix++) for (int iz = 0; iz <= 1; iz++) {
    vec3 id = b + vec3(s0.x + float(ix), 0.0, s0.y + float(iz));`;
// (the bench's dive.mito22, dive.js dxAb: false gives the 3 by 3 loop again, for an A/B)
const DLOB_M33 = `  for (int dx = -1; dx <= 1; dx++) for (int dz = -1; dz <= 1; dz++) {
    vec3 id = b + vec3(float(dx), 0.0, float(dz));`;
// GLSL: the hash, our cell's numbers, the look of a cut liver cell (also cell.js's cut face); needs DIVE_OCTAVE
const DLOB_GLSL = (() => {
  const D = DLOB, f = x => (+x).toFixed(6), T = DPAL.tissue;
  return `
const float DL_U = ${f(D.U)}, DL_LOB = ${f(D.LOB)}, DL_R0 = ${f(D.R0)}, DL_N0 = ${f(D.N0)}, DL_WS = ${f(D.WS)}, DL_GROW = ${f(D.GROW)}, DL_SPLIT = ${f(D.SPLIT)};
const float DL_CR = ${f(D.CR)}, DL_CY = ${f(D.CY)}, DL_RC = ${f(D.RC)}, DL_YC = ${f(D.YC)}, DL_GC = ${f(D.GC)}, DL_WC = ${f(D.WC)};
const float DL_OPC = ${f(D.OPC)}, DL_IC = ${f(D.IC)}, DL_OVC = ${f(D.OVC)}, DL_BX = ${f(D.BX)}, DL_BY = ${f(D.BY)}, DL_BZ = ${f(D.BZ)};
const float DL_NYU = ${f(D.NY * D.Uc)}, DL_RN = ${f(D.RN)}, DL_MG = ${f(D.MG)}, DL_MA = ${f(D.MA)}, DL_MC = ${f(D.MC)}, DL_MH = ${f(D.MH)};
const float DL_RB = ${f(D.RB)}, DL_RT = ${f(D.RT)}, DL_RSP = ${f(D.RSP)}, DL_RLY = ${f(D.RLY)}, DL_RV = ${f(D.RV)};
float dlobHash(vec3 i, float s) {
  float a = mod(i.x * 73.0 + i.y * 151.0 + i.z * 197.0 + s, 1021.0), b = mod(a * a + 7.0, 1021.0);
  return mod(b * (a + 1.0) + 11.0, 1021.0) / 1021.0;
}
// the light in the tissue's plane, in the frame of the cell or sinusoid being painted (x, z of pc): dlobTissue turns it
// per plate; our cell's frame is the lobule's
vec2 dlobL = vec2(-0.57, 0.82);
// mitochondria cut by the plane at P (lobule µm): x coverage, y cristae. Painted as rounded lozenges (the cut shrinks to
// nothing at their top and floor, so none pops), clear of the membranes and the nucleus, fading out as their middle nears
// a cell's top or floor and gone where they would reach it (so passing from one cell to the one under it changes
// nothing); none in our cell (focus 1: cell.js draws its own, in depth). Each column's layers are shifted by its own
// hash (dlobMitoC), so the cut ones never come in sheets. They fade in as a mitochondrion's length grows from 2.5 to 4.5
// px (the owner's choice, 4 December 2026: from 1 to 3 px they were specks costing 2 ms a frame at s 139)
vec2 dlobMito(vec3 P, float pxum, float focus, vec3 pc, float e, vec3 nc, float nr) {
  float vis = smoothstep(2.5, 4.5, 2.0 * DL_MA * pxum);
  if (vis <= 0.0 || focus > 0.5 || diveLodW >= 1.0) return vec2(0.0);   // (diveLodW: far detail around you)
  if (e < 0.35 || length(pc - nc) < nr + 0.3) return vec2(0.0);
  vec3 b = floor(P / DL_MG);
  float cov = 0.0, cr = 0.0, aa = 1.0 / pxum;
${DLOB_M22}
    float o = dlobHash(vec3(id.x, 0.0, id.z), 5.0);
    id.y = floor(P.y / DL_MG + o);
    vec3 m = (id + 0.2 + 0.6 * vec3(dlobHash(id, 1.0), dlobHash(id, 2.0), dlobHash(id, 3.0))) * DL_MG;
    m.y -= o * DL_MG;
    float dy = P.y - m.y, my = abs(pc.y - dy);
    if (abs(dy) > DL_MH || my > DL_BY - DL_MH) continue;
    float wy = 1.0 - smoothstep(DL_BY - 3.0 * DL_MH - 0.1, DL_BY - DL_MH, my);
    float ph = 3.14159265 * dlobHash(id, 4.0), tp = sqrt(max(1e-4, 1.0 - dy * dy / (DL_MH * DL_MH)));
    vec2 d = (P.xz - m.xz) / tp, ax = vec2(cos(ph), sin(ph));
    float u = dot(d, ax), v = dot(d, vec2(-ax.y, ax.x));
    float de = min(DL_MC - abs(v), (DL_MA - abs(u) - abs(v)) * 0.7071);
    float k = smoothstep(-0.5 * aa, 0.5 * aa, de) * wy;
    if (k > cov) {
      cov = k;
      float st = abs(fract(u * 3.0) - 0.5);
      cr = max((1.0 - smoothstep(0.1, 0.18, st)) * smoothstep(0.08, 0.16, de), 1.0 - smoothstep(0.04, 0.04 + aa, de)) * smoothstep(4.0, 9.0, 0.33 * pxum);
    }
  }
  // (calmer while a few pixels long: bright specks on the dark cells swim as the zoom resamples them)
  return vec2(cov * vis * mix(0.5, 1.0, smoothstep(5.0, 16.0, 2.0 * DL_MA * pxum)) * (1.0 - diveLodW), cr);
}
// a cut liver cell at P (lobule µm): pc the point from the cell's middle (x out from the vein, y up, z across the plate),
// e how far to its side walls, nc and nr its nucleus (from the middle), pxum pixels a µm; focus 1 for our cell. The
// alpha is how much of the point is not our nucleus (cell.js leaves our nucleus to nucleus.js)
vec4 dlobCell(vec3 P, vec3 pc, float e, vec3 nc, float nr, float pxum, float focus) {
  float aa = 1.0 / max(pxum, 1e-4), lw = clamp(0.6 * pxum, 0.0, 1.0);
  // the cytoplasm dark (the light is in the blood and the nuclei), each cell a pillow: darker at its margin
  vec3 c = ${dpalV3(T.cyto)} * (0.84 + 0.32 * diveOctave(P, 6.0, pxum));
  c *= 0.84 + 0.18 * smoothstep(0.0, 3.0, e);
  // glycogen, a pale grain (calmer once magnified past its own size)
  c = mix(c, vec3(0.80, 0.50, 0.58), (0.34 - 0.27 * smoothstep(5.0, 16.0, pxum)) * smoothstep(0.58, 0.78, diveOctave(P + 31.0, 0.8, pxum)));
  vec2 m = dlobMito(P, pxum, focus, pc, e, nc, nr);
  c = mix(c, mix(vec3(0.86, 0.50, 0.30), vec3(1.0, 0.80, 0.58), m.y), m.x);
  // the nucleus, where the plane cuts it: brighter violet, clumps of chromatin under the envelope, a nucleolus, the
  // envelope a pale double line once it is a few pixels wide, a bevel from the light
  vec3 dn = pc - nc;
  float rs2 = nr * nr - dn.y * dn.y, inN = 0.0;
  if (rs2 > 0.0) {
    float rs = sqrt(rs2), d = length(dn.xz);
    inN = (1.0 - smoothstep(rs - 0.5 * aa, rs + 0.5 * aa, d)) * smoothstep(0.5, 2.0, 2.0 * rs * pxum);
    float on = diveOctave(P + 17.0, 1.5, pxum), rim = smoothstep(rs - 1.4, rs - 0.3, d);
    vec3 nu = ${dpalV3(T.nucleus)} * (0.80 + 0.40 * on);
    nu *= 1.0 - 0.38 * rim * smoothstep(0.42, 0.7, on) - 0.18 * smoothstep(rs - 0.45 - aa, rs - 0.1, d);
    nu *= 1.0 + 0.22 * dot(dn.xz / max(d, 1e-4), dlobL) * smoothstep(rs * 0.55, rs, d);
    vec3 o = dn - vec3(0.3, -0.2, 0.25) * nr;
    float ro2 = 0.09 * nr * nr - o.y * o.y;
    if (ro2 > 0.0) {
      float ro = sqrt(ro2), lo = length(o.xz);
      nu = mix(nu, vec3(0.38, 0.24, 0.60) * (1.0 + 0.3 * smoothstep(0.5 * ro, ro, lo)), 1.0 - smoothstep(ro - 0.5 * aa, ro + 0.5 * aa, lo));
    }
    float ew = max(0.06, 0.5 * aa), env = max(1.0 - smoothstep(ew, 2.0 * ew, abs(d - rs + 0.1)), 1.0 - smoothstep(ew, 2.0 * ew, abs(d - rs + 0.38)));
    nu = mix(nu, vec3(0.88, 0.82, 1.0), 0.75 * env * smoothstep(3.0, 8.0, pxum));
    c = mix(c, mix(c, nu, mix(0.5, 1.0, smoothstep(4.0, 14.0, 2.0 * rs * pxum))), inN);   // (calmer while a few pixels)
  }
  // the membrane between cells, a thin light line over the dark margin (none drawn where the plane runs along one:
  // nothing flashes)
  c = mix(c, ${dpalV3(T.membrane)}, 0.6 * lw * (1.0 - smoothstep(0.3, 0.3 + aa, e)));
  return vec4(c, 1.0 - inN * focus);
}`;
})();
// the bench's switches of the lobules' round (dive.js dxAb, dxTxt; README.md "Switches for the bench"): dive.mito22 (default
// true); dive.mitoin (default 2.5, as built since the owner took it on 4 December 2026; 1 gives the earlier look): where the
// painted mitochondria fade in, read as a mitochondrion's length in pixels: from that length to it + 2
// (docs/dive-look/README.md "The lobules")
dxTxt('mito22', DLOB_M22, () => (dxAb('mito22', true) === false ? DLOB_M33 : ''));
dxTxt('mitoin', 'float vis = smoothstep(2.5, 4.5, 2.0 * DL_MA * pxum);', () => {
  const v = +dxAb('mitoin', 2.5);
  return v !== 2.5 && v >= 0 && v <= 20 ? `float vis = smoothstep(${v.toFixed(2)}, ${(v + 2).toFixed(2)}, 2.0 * DL_MA * pxum);` : '';
});

// the face's look beyond the liver's: plates, sinusoids, red cells, cells (lc: from the lobule's middle, lattice units)
const DLOB_TISSUE = (() => { const T = DPAL.tissue; return `
vec3 dlobSinus(vec3 P, float r, float sl, float ws, vec3 sid, float pxum, float t, float sg) {
  float aa = 1.0 / max(pxum, 1e-4), lw = clamp(0.6 * pxum, 0.0, 1.0), wd = ws * 0.5 - sl;
  // the blood, pale and warm: the glowing channels running to the vein; its bed lower towards the walls, one wall lit
  // and the other in shade (a groove; sg: which half of the sinusoid, dlobL.y: the light across it)
  vec3 c = vec3(0.94, 0.76, 0.68) * (0.92 + 0.16 * diveOctave(P + 5.0, 4.0, pxum));
  c = mix(DL_FILL, c, mix(0.55, 1.0, smoothstep(4.0, 12.0, ws * pxum)));   // (held towards the mean while a few pixels wide: thin bright lines swim as the zoom resamples them)
  c *= (0.88 + 0.12 * smoothstep(0.0, 2.5, wd)) * (1.0 - 0.16 * sg * dlobL.y * (1.0 - smoothstep(0.3, 1.6, wd)) * lw);
  // the lining, at the walls
  c = mix(c, vec3(0.62, 0.36, 0.38), lw * (1.0 - smoothstep(0.3, 0.3 + aa, wd)));
  if (ws < 5.0) return c;
  // a Kupffer cell now and then, on the walls
  float ks = floor(r / 60.0), kl = floor(P.y / 20.0);
  vec3 kid = sid + vec3(ks, kl * 5.0, 0.0);
  if (dlobHash(kid, 31.0) < 0.12) {
    float ka = (r - (ks + 0.5) * 60.0) / 9.0, ky = (P.y - (kl + 0.5) * 20.0) / 5.0;
    float kk = 1.0 - smoothstep(0.8, 1.0, ka * ka + ky * ky);
    c = mix(c, vec3(0.50, 0.34, 0.46) * (0.85 + 0.3 * diveOctave(P + 9.0, 2.0, pxum)), kk * smoothstep(ws * 0.5 - 3.6, ws * 0.5 - 3.2, sl));
  }
  // red cells, discs on edge in the sinusoid's sheet, drifting towards the central vein (a function of t alone): each a
  // biconcave disc's section (Evans and Fung's shape: thin in the middle, round at the rim), lit across its faces
  float s = (r + DL_RV * t) / DL_RSP, idx = floor(s), al = (fract(s) - 0.5) * DL_RSP, lay = floor(P.y / DL_RLY);
  vec3 id = sid + vec3(0.0, lay * 3.0, idx);
  if (dlobHash(id, 21.0) < 0.65) {
    float dy = P.y - (lay + 0.5 + 0.4 * (dlobHash(id, 22.0) - 0.5)) * DL_RLY, rho = sqrt(al * al + dy * dy) / DL_RB, r2 = min(rho * rho, 1.0);
    float th = max(2.0 * DL_RB * sqrt(1.0 - r2) * (0.207 + 0.5006 * r2 - 0.0702 * r2 * r2), 1e-3);   // (Evans and Fung's C0, C2 / 4, C4 / 16 for D = 2 RB)
    float k = (1.0 - smoothstep(1.0 - 0.5 * aa / DL_RB, 1.0, rho)) * (1.0 - smoothstep(0.5 * th - 0.5 * aa, 0.5 * th + 0.5 * aa, sl));
    float xn = clamp(sg * sl / (0.5 * th), -1.0, 1.0);
    vec3 rc = ${dpalV3(T.blood)} * (0.70 + 0.42 * smoothstep(0.1, 0.8, rho)) * (1.0 + 0.20 * xn * dlobL.y * lw);
    rc += vec3(0.14, 0.07, 0.06) * pow(max(0.0, xn * sign(dlobL.y)), 4.0) * lw;
    c = mix(c, rc, k * clamp(DL_RT * pxum, 0.0, 1.0));
  }
  return c;
}
vec3 dlobTissue(vec3 P, vec2 lc, vec2 cid, float pxum, float t) {
  float r = length(lc) * DL_LOB;
  float iz = floor(cid.y / 0.8660254 + 0.5), ix = floor(cid.x - 0.5 * iz + 0.5), isF = step(abs(ix) + abs(iz), 0.5);
  vec3 cr = P - vec3(DL_RC, DL_YC, 0.0);
  if (isF > 0.5 && abs(cr.x) < DL_BX && abs(cr.z) < DL_BZ && abs(cr.y) < DL_BY)
    return dlobCell(P, cr, min(DL_BX - abs(cr.x), DL_BZ - abs(cr.z)), vec3(0.0, DL_NYU, 0.0), DL_RN, pxum, 1.0).rgb;
  if (r < DL_R0) return vec3(0.13, 0.02, 0.04);   // (under dlFeat's vein)
  vec2 ci = vec2(ix + 300.0, iz + 300.0);
  float th = atan(lc.y, lc.x);
  float g = clamp(floor(log2(r / DL_R0)), 0.0, 3.0), N = DL_N0 * exp2(g), rg = DL_R0 * exp2(g);
  float ph = isF > 0.5 ? 0.0 : 6.2831853 * dlobHash(vec3(ci, 3.0), 5.0);
  float W = (isF > 0.5 ? DL_WC : 6.2831853 * dlobHash(vec3(ci, 4.0), 6.0) / DL_N0) + 0.06 * (cos((r - DL_RC) / 80.0 + ph) - 1.0);
  vec2 rdir = lc / max(length(lc), 1e-6);
  dlobL = vec2(dot(DL_L2, rdir), dot(DL_L2, vec2(-rdir.y, rdir.x)));
  float ua = (th + W) * N / 6.2831853, j = mod(floor(ua), N), a = fract(ua), arc = 6.2831853 * r / N;
  float ramp = clamp((r - rg) / DL_GROW, 0.0, 1.0);
  float wl = (g > 0.5 && mod(j, 2.0) > 0.5) ? DL_WS * ramp : DL_WS, wr = (g > 0.5 && mod(j, 2.0) < 0.5) ? DL_WS * ramp : DL_WS;
  float xl = a * arc, xr = (1.0 - a) * arc;
  if (xl < 0.5 * wl) return dlobSinus(P, r, xl, wl, vec3(ci, g * 128.0 + j), pxum, t, 1.0);
  if (xr < 0.5 * wr) return dlobSinus(P, r, xr, wr, vec3(ci, g * 128.0 + mod(j + 1.0, N)), pxum, t, -1.0);
  float x0 = 0.5 * wl, x1 = arc - 0.5 * wr, tc = 0.5 * (x0 + x1), e = min(xl - x0, x1 - xl), sub = 0.0;
  if (x1 - x0 > DL_SPLIT) { sub = step(tc, xl); e = min(e, abs(xl - tc)); tc = sub > 0.5 ? 0.5 * (tc + x1) : 0.5 * (x0 + tc); }
  vec3 pid = vec3(ci, g * 128.0 + j);
  bool fp = isF > 0.5 && abs(g - DL_GC) < 0.5 && j < 0.5;
  float op = fp ? DL_OPC : dlobHash(pid, 7.0), ur = (r - DL_R0) / DL_CR - op, i = floor(ur), fr = fract(ur);
  e = min(e, min(fr, 1.0 - fr) * DL_CR);
  vec3 rid = pid + vec3(i * 3.0 + sub + 7.0, 0.0, 0.0);
  float ov = (fp && abs(i - DL_IC) < 0.5) ? DL_OVC : dlobHash(rid, 8.0), uy = P.y / DL_CY - ov, k = floor(uy);
  vec3 pc = vec3((fr - 0.5) * DL_CR, (fract(uy) - 0.5) * DL_CY, xl - tc), cv = rid + vec3(0.0, k + 60.0, 0.0);
  vec3 nc = (vec3(dlobHash(cv, 11.0), dlobHash(cv, 12.0), dlobHash(cv, 13.0)) - 0.5) * vec3(6.0, 9.0, 4.0);
  return dlobCell(P, pc, e, nc, DL_RN * (0.88 + 0.24 * dlobHash(cv, 14.0)), pxum, 0.0).rgb;
}`; })();

SETS.lobule = function (K) {
  DIVE.medKey = true;   // (the re-keyed inside: dark cells, luminous blood; the medium matches, dive.js DIVE_MED_KEY)
  const { THREE } = K, set = K.newSet('lobule'), D = DLOB, Lkey = DIVE_LKEY.lobule, L = ZL(Lkey);
  const child = { at: [D.RC / D.U, D.YC / D.U, 0], q: [0, 0, 0, 1] };
  const RF = 12;   // the face's reach about the focus (lobule units): past it liver.js's face, the same picture, shows
  const col = K.rgb(DCOL.lobule), mk = {};
  const st = Z => {
    const s = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(s, DIVE_TIER.speck[0], DIVE_TIER.speck[1]);
    const face = lf >= -1;   // (from f = 0.1: the plane is then well inside the liver, under its capsule)
    // our cell's inside is cell.js's once the plane is in it: a hole here; past the point where our cell's walls are out
    // of the view (or the core) the face is not needed
    const open = dlobOpen(Z), c = DIVE.sets && DIVE.sets.cell, Fc = (c && c.F) || [0, 0, 0];
    const sc = Math.pow(10, ZL('size_hepatocyte') - Z), dmin = Math.min(1 - Math.abs(Fc[0]), D.BZ / D.Uc - Math.abs(Fc[2]));
    const gone = open && dmin * sc > DIVE.lim * 1.1;
    return { s, lf, wS, face: face && !gone, open };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'cell', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1, -0.5], detail: [-0.8, 2.5], context: [0, 2.5] }, prime: [],
    // (between its speck and its own face, our lobule is one cell of the liver's honeycomb, painted by liver.js: test C)
    paintedBy: { set: 'liver', f: [-1.6, -0.9] },
    build(K2, F) { set.F = F; makeAll(F); return false; },
    update(P, t) {
      if (!mk.face) return;
      const w = st(P.dz), s = w.s;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      const on = w.face;
      mk.face.visible = on && !w.open; mk.hole.visible = on && w.open;
      mk.face.material = DIVE.headLow ? mk.fm : mk.fmN;
      if (on) {
        const u = mk.fu;
        u.uK.value = 1 / s; u.uPxl.value = divePxu(s) * 2; u.uRad.value = Math.min(8, RF * s); u.uT.value = t || 0;
      }
    },
    // the face's radius about the focus at Z, view units (0 while it does not draw): liver.js leaves its own face out
    // once this one covers the view or the core (the same picture drawn twice was the headset's heaviest fill, WP9)
    faceR(Z) { const w = st(Z); return w.face ? Math.min(8, RF * w.s) : 0; },
    // the face covers the view while it draws (with our cell's inside, through the hole, cell.js's)
    cover(Z, view = 1) {
      const w = st(Z);
      return w.face ? diveDiscCover(0, Math.min(8, RF * w.s), view) : 0;
    },
    // the hexagonal prism (inradius 1, flat sides to +x and -x), D.HL units up and down
    sdf: p => Math.max(Math.max(Math.abs(p[0]), 0.5 * Math.abs(p[0]) + 0.8660254 * Math.abs(p[2])) - 1, Math.abs(p[1]) - D.HL),
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > DIVE_TIER.max) return { draws: 0, tris: 0, points: 0, segs: 0 };
      return { draws: (w.wS > 0.003 ? 1 : 0) + (w.face ? 1 : 0), tris: w.face ? 64 : 0, points: w.wS > 0.003 ? 1 : 0, segs: 0 };
    },
  });

  function makeAll(F) {
    const i = DIVE_CHAIN.indexOf('lobule');
    // the face: a disc at the plane (content frame) about the focus, radius uRad view units (as far as RF lobule units, or
    // 8 units: past the page's view), cut to the core in a headset; the liver's face lies under it, pushed back
    const fg = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.lobule).invert()));
    mk.fu = { uQi: { value: qi }, uK: { value: 1 }, uPxl: { value: 1 }, uRad: { value: 1 }, uT: { value: 0 }, uFl: { value: new THREE.Vector3(F[0], F[1], F[2]) } };
    Object.assign(mk.fu, DIVE.u);
    const vs = `uniform mat4 uRootW; uniform float uPlane, uRad, uCoreR; varying vec3 vP;
uniform float uDSur;
void main() { float r = uDSur > 0.5 ? uRad : min(uRad, uCoreR); vP = vec3(position.x * r, uPlane, position.z * r); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`;
    const fs = hole => `uniform mat3 uQi; uniform float uK, uPxl, uT; uniform vec3 uFl; varying vec3 vP;
${DIVE_OCTAVE}
${DLIVER_HEX}
${DLOB_GLSL}
${DLOB_TISSUE}
${DIVE_FACE_F}
void main() {
  if (diveFaceCut(vP)) discard;
  diveOctK = diveFarK(vP); diveLodW = diveLodAt(vP);
  vec3 p = uQi * vP * uK, pl = p + uFl, P = pl * DL_U;
  ${hole ? 'vec3 cr = P - vec3(DL_RC, DL_YC, 0.0); if (abs(cr.x) < DL_BX && abs(cr.z) < DL_BZ && abs(cr.y) < DL_BY) discard;' : ''}
  vec2 q = pl.xz * 0.5;
  float px = 1.0 / max(uPxl, 1e-6), aa = 1.2 * px;
  // liver.js's cut face, the same lattice and colours (so the hand-over is not seen) ...
  // (the liver's look is computed only while it shows: once the plates cover it, it is wholly under them; uPxl is a
  // uniform, so these are no divergent branches: the headset's fill, WP9's whole run had the lobules at GPU 98 %)
  float fine = smoothstep(150.0, 400.0, uPxl);
  // (around you, past the clear room's rim: the flat mean of this look, diveFlatAt)
  float fw = diveFlatAt(vP); vec3 cf = DL_FLAT;
  if (fw >= 1.0) { gl_FragColor = vec4(diveFaceFog(cf, vP), 1.0); return; }
  float see = smoothstep(3.0, 8.0, uPxl), rel = see * (1.0 - diveLodW) * (1.0 - fw);
  vec2 w = dlWarp(q), cid = dlHexC(w), lc = w - cid;
  vec4 h = dlHexW(w);
  vec3 c = DL_FILL;
  if (fine < 1.0) c = dlStreak(dlFill(diveOctave(p * 0.5, 0.6, uPxl), h, see, rel), lc, h, smoothstep(50.0, 150.0, uPxl) * (1.0 - smoothstep(120.0, 220.0, uPxl)));
  // ... then the plates of cells, once a lobule spans 150 px (liver.js's spokes, which come in at 150 px, are never seen:
  // this face lies over them from 40 px)
  if (fine > 0.0) c = mix(c, dlobTissue(P, lc, cid, uPxl / DL_LOB, uT), fine);
  c = dlFeat(c, lc, cid, h, see, aa, rel);
  gl_FragColor = vec4(diveFaceFog(mix(c, cf, fw), vP), 1.0);
}`;
    mk.fm = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(false), side: THREE.DoubleSide });
    // (the same without the clear ball's discard, drawn while your head is well over the floor: a discard in this
    // full-floor shader cost the headset 1.65 ms around you, bench A/B of 2 December 2026)
    mk.fmN = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(false).replace('if (diveFaceCut(vP)) discard;', ''), side: THREE.DoubleSide });
    mk.hm = new THREE.ShaderMaterial({ uniforms: mk.fu, vertexShader: vs, fragmentShader: fs(true), side: THREE.DoubleSide });
    mk.face = new THREE.Mesh(fg, mk.fm); mk.hole = new THREE.Mesh(fg, mk.hm);
    mk.face.frustumCulled = mk.hole.frustumCulled = false;
    diveRoom(K, set, mk.face, DIVE_ROOM_OVER); diveRoom(K, set, mk.hole, DIVE_ROOM_OVER);   // (around you: the plates round and over you)
    // (the bench: the face's three materials take dxTxt's swaps; dive.lightroom (default false, as built): the rooms
    // without the cells' nuclei, the red cells, the Kupffer cells and the triads (the owner's to decide: a picture change))
    for (const m of [mk.fm, mk.fmN, mk.hm]) dxReg(m, () => DX_NONE);
    const rsw = [[false, 'if (rs2 > 0.0) {', 'if (false) {', 'lightroom'], [false, 'if (dlobHash(id, 21.0) < 0.65) {', 'if (false) {', 'lightroom'],
      [false, 'if (dlobHash(kid, 31.0) < 0.12) {', 'if (false) {', 'lightroom'], [false, 'if (ln > 0.13) return c;', 'if (true) return c;', 'lightroom']];
    const rfl = () => { const v = dxAb('lightroom', false) === true; for (const s of rsw) s[0] = v; return rsw; };
    for (const r of set.rooms) dxReg(r.room.material, rfl);
    // the speck: one point at the lobule's middle (under the capsule: the liver hides it, as it should)
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-F[0], -F[1], -F[2]]), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: 2 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    mk.face.renderOrder = mk.hole.renderOrder = 11 + 3 * i; mk.speck.renderOrder = 12 + 3 * i;
    mk.face.visible = mk.hole.visible = mk.speck.visible = false;
    set.mats.push(mk.fm, mk.hm, mk.pm);
    set.group.add(mk.face, mk.hole, mk.speck);
    set.prime = [sg, fg, DIVE.roomG];
  }
  return set;
};

// Our liver cell (WP6; src/SPEC.md sections 2 to 5, band 9 "Inside one cell"): the one cell of a plate (lobule.js's DLOB)
// that the focus lies in. While the section plane is above it, lobule.js paints it with its neighbours; from the moment the
// plane comes into its top, this set draws it through a hole in lobule.js's face: the cut (the same look as the lobule's
// painting, so nothing changes at that moment), which then clears over 0.3 decades to a tinted glass, and below it the
// cell's inside in depth: the membrane's inner walls and floor, its mitochondria (FACTS n_mito, instanced lozenges placed
// by the same function that paints them in the cut), folded sheets of rough endoplasmic reticulum around the nucleus, and
// grains of glycogen. The nucleus itself is nucleus.js's (the glass leaves its cut alone). Before that, a soft speck marks
// where our cell lies, until it is a dozen pixels wide.
//   Every body here is a prism standing upright (the box, the lozenges): its vertices above the plane are lowered onto it,
// which cuts a prism exactly with no discard, and one whose floor is above the plane is dropped whole; in a headset the
// same lowering, sideways, keeps them inside the core. Lines (the reticulum) are dropped whole by their middle.
//   Frame: one unit is size_hepatocyte / 2, axes the lobule's (x out from the central vein, z across the plate, y up), the
// origin the cell's middle. Child: the nucleus, DLOB.NY units over the middle (the focus must be in the top 0.4 of each
// child's ball: test D), its frame the cell's.
//   Illustrative: the box (liver cells are many-sided), the nucleus off the middle, one nucleus (about a quarter of liver
// cells have two), the mitochondria's shape and size, the reticulum's sheets, the glycogen's places, the colours.

// the look's knobs: the fog under the plane (µm to fade, its colour: the medium, the deep wine stage the cell's inside
// hangs in, a little lighter);
// DX_MITO_ROUND: the mitochondria as rounded capsules (that many sides round, 4 x that triangles: 24 at 6 against the
// lozenge's 20; the cell band's budget, test H, holds 40,000) with cristae on the cut; 0 draws the old lozenge prism (20
// triangles, the new shading): the headset's measure decides
const DCELL_FOGD = 8, DCELL_FOGC = 'uDMed * 1.25', DX_MITO_ROUND = 6, DCELL_MEND = 0.75;
// (DX_MITO_ROUND also read through the bench, dxAb in dive.js: dive.mito, 0 or 3 to 12 sides; else the built shape)
const dcellNr = d => { const v = +dxAb('mito', d); return v === 0 || (Number.isInteger(v) && v >= 3 && v <= 12) ? v : d; };

// the shared vertex chunk: the content frame (DIVE.u's uCI), lowered onto the plane and into the core
// (around you, uDSur: lowered only inside the clear room, diveCh; outside it the cell stands whole)
const DCELL_FLAT = `
uniform float uPlane, uCoreR, uCoreB, uDSur, uDCeil, uDFar;
uniform mat4 uCI, uRootW;
${DIVE_CH}
bool dcellIn(vec3 c) { return uDSur < 0.5 || diveCh(vec3(c.x, max(c.y, uPlane + 1e-5), c.z)); }
vec3 dcellFlat(vec3 c) {
  if (uDSur > 0.5) { if (dcellIn(c)) c.y = min(c.y, uPlane); return c; }
  c.y = min(c.y, uPlane);
  float r2 = dot(c.xz, c.xz);
  if (r2 > uCoreR * uCoreR) c.xz *= uCoreR / sqrt(r2);
  return c;
}`;

SETS.cell = function (K) {
  const { THREE } = K, set = K.newSet('cell'), D = DLOB, Lkey = DIVE_LKEY.cell, L = ZL(Lkey), Uc = D.Uc;
  const child = { at: [0, D.NY, 0], q: [0, 0, 0, 1] };
  const HX = D.BX / Uc, HY = D.BY / Uc, HZ = D.BZ / Uc, RNc = D.RN / Uc;   // (the box's half sizes and the nucleus, cell units)
  const col = K.rgb(DCOL.cell), mk = {};
  DIVE.medKey = true;   // (the body's inside re-keyed: the medium a deep wine, as lobule.js and liver.js set it too)
  const st = Z => {
    const s = Math.pow(10, L - Z), lf = L - Z, F = set.F || [0, 0.68, 0], plane = F[1] + DIVE.u.uPlane.value / s;
    const wS = diveTier(s, DIVE_TIER.speck[0], DIVE_TIER.speck[1]);
    const open = plane < HY;
    // the cut clears to glass from the moment it opens: at once (an ease-out over 0.12 decades, to 0.28), then thinner
    // over the next half decade (to 0.14), so we look into the cell, not at a lid
    const zOpen = L - Math.log10(DIVE.u.uPlane.value / Math.max(1e-6, HY - F[1])), x = Math.min(1, Math.max(0, (zOpen - Z) / 0.12));
    const x2 = Math.min(1, Math.max(0, (zOpen - 0.2 - Z) / 0.5));
    const glass = 1 - 0.72 * x * (2 - x) - 0.14 * x2 * x2 * (3 - 2 * x2);
    // our nucleus's cut (nucleus.js draws it): once it covers the view (or the core), the cell's inside is out of sight
    const dn = plane - D.NY, rs = dn < RNc ? Math.sqrt(RNc * RNc - dn * dn) : 0, dF = Math.hypot(F[0], F[2]);
    const hid = (rs - dF) * s > DIVE.lim * 1.1;
    return { s, lf, F, plane, wS, open, glass, inside: open && !hid };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'nucleus', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    // (shape: painted by lobule.js's face, among its neighbours; detail: from the moment the plane is in it)
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.1], detail: [0.1, 2.5], context: [0.6, 2.5] }, prime: [],
    // (until the plane enters it, our cell is one cell of the plate painted by lobule.js's cut face: test C)
    paintedBy: { set: 'lobule', f: [-1.6, 0] },
    build(K2, F) { set.F = F; makeAll(F); return false; },
    update(P) {
      if (!mk.box) return;
      const w = st(P.dz), s = w.s;
      mk.speck.visible = w.wS > 0.003; mk.pm.uniforms.uW.value = w.wS;
      const on = w.inside;
      mk.box.visible = mk.cap.visible = on;
      const lim = DIVE.lim * 1.2;
      if (mk.uMLim) mk.uMLim.value = lim;
      const nm = on ? diveRingCount(mk.RM, s, lim) : 0, ne = on ? diveRingCount(mk.RE, s, lim) : 0, ng = on ? diveRingCount(mk.RG, s, lim) : 0;
      mk.mito.visible = nm > 0; mk.mito.count = nm;
      // (the bench's dive.mito, dive.js dxAb: another shape's geometry, built once when first asked; outside a job the
      // number is always DX_MITO_ROUND and nothing changes)
      const nr = dcellNr(mk.nr0);
      if (nr !== mk.nr && mk.mitoGeo) { const g = mk.mgs[nr] || (mk.mgs[nr] = mk.mitoGeo(nr)); mk.mito.geometry = g.mg; mk.mtri = g.mtri; mk.nr = nr; }
      mk.er.visible = ne > 0; mk.eg.setDrawRange(0, ne * 2);
      mk.gly.visible = ng > 0; mk.gg.setDrawRange(0, ng);
      if (on) {
        const u = mk.u;
        u.uK.value = 1 / s; u.uPxum.value = divePxu(s) / Uc; u.uGlass.value = w.glass;
        u.uFog.value = 1 / (DCELL_FOGD / Uc * s);   // (fog over about DCELL_FOGD µm under the plane)
      }
    },
    // around you, drawn while the nuclear envelope straight over the focus is under one and a half times the clear
    // room's top: the cytoplasm shows through its opening until the envelope closes over you (diveTMax)
    surKeep: Z => { const n = DIVE.sets.nucleus, f = DNUC.Fn; return Math.pow(10, n.L - Z) * (Math.sqrt(Math.max(0, 1 - f[0] * f[0] - f[2] * f[2])) - f[1]) < 1.5 * DIVE.u.uDCeil.value; },
    // the cut covers the view from the moment it opens: the box about the focus
    cover(Z, view = 1) {
      const w = st(Z);
      if (!w.open) return 0;
      const d = Math.min(HX - Math.abs(w.F[0]), HZ - Math.abs(w.F[2])) * w.s;
      return d >= view ? 1 : diveDiscCover(0, d, view);
    },
    sdf: p => Math.max(Math.abs(p[0]) - HX, Math.abs(p[1]) - HY, Math.abs(p[2]) - HZ),
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('cell')) || !mk.box) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const r = { draws: 0, tris: 0, points: 0, segs: 0 };
      if (w.wS > 0.003) { r.draws++; r.points++; }
      if (w.inside) {
        const lim = DIVE.lim * 1.2, nm = diveRingCount(mk.RM, w.s, lim), ne = diveRingCount(mk.RE, w.s, lim), ng = diveRingCount(mk.RG, w.s, lim);
        r.draws += 2 + (nm > 0) + (ne > 0) + (ng > 0);
        r.tris += 10 + 2 + nm * mk.mtri; r.segs += ne; r.points += ng;
      }
      return r;
    },
  });

  function makeAll(F) {
    const i = DIVE_CHAIN.indexOf('cell'), rnd = K.rng(4601);
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.cell).invert()));
    // the shared uniforms: uK (cell units a view unit), uPxum (pixels a µm), uGlass (the cut's alpha), uFog, uO (the focus
    // in lobule µm, where lobule.js's painting takes its coordinates)
    const O = [D.RC + F[0] * Uc, D.YC + F[1] * Uc, F[2] * Uc];
    mk.u = { uQi: { value: qi }, uK: { value: 1 }, uPxum: { value: 1 }, uGlass: { value: 1 }, uFog: { value: 1 }, uO: { value: new THREE.Vector3(...O) } };
    Object.assign(mk.u, DIVE.u);
    const fogF = `uniform float uFog, uPlane; uniform vec3 uDMed; varying vec3 vC;
vec3 dcellFog(vec3 c) { float d = max(0.0, uPlane - vC.y) * uFog; return mix(c, ${DCELL_FOGC}, 1.0 - exp(-d)); }`;
    // ------------------------------------------------------------------------- the membrane's walls and floor --
    // a box (cell units, focus-relative), seen from inside: back faces only
    const bg = new THREE.BoxGeometry(2 * HX, 2 * HY, 2 * HZ).translate(-F[0], -F[1], -F[2]);
    const bm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
varying vec3 vC, vN;
void main() { vec3 c = (uCI * modelMatrix * vec4(position, 1.0)).xyz; if (uDSur < 0.5) c = dcellFlat(c); vC = c; vN = normalize((uCI * modelMatrix * vec4(normal, 0.0)).xyz);
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(c, 1.0); }`,
      // (around you the walls stand whole, cut away in the clear room like every shell; seen from inside, close round you,
      // the membrane has a soft grain (the octaves by distance, as the cut faces'), not a flat colour; far off it fades to
      // the medium, the cytoplasm's colour, and is gone at the far sphere: a box hundreds of view units wide is not
      // pulled in onto the dome by its eight corners, whose faces would cut in front of the nucleus's envelope)
      fragmentShader: `${fogF}
uniform float uDSur, uDCeil, uCoreR, uK, uPxum, uDFar; uniform mat3 uQi; uniform vec3 uDEye, uDFog; uniform vec2 uDFade;
${DIVE_CH}
${DIVE_OCTAVE}
varying vec3 vN;
void main() { if (uDSur > 0.5 && (diveCh(vC) || dot(vC, vC) > uDFar * uDFar)) discard; vec3 n = -normalize(vN); float l = 0.55 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.3, 0.8, 0.5))));
  if (uDSur > 0.5) { diveOctK = clamp(length(uDEye) / max(length(uDEye - vC), 1e-3), 0.05, 4.0); l *= 0.7 + 0.6 * diveOctave(uQi * vC * uK, 0.25, uPxum * ${Uc.toFixed(6)}); }
  vec3 col = dcellFog(vec3(0.68, 0.46, 0.47) * l);
  if (uDFade.y > 0.0) col = mix(col, uDFog, smoothstep(uDFade.x, uDFade.y, length(vC)));
  gl_FragColor = vec4(col, 1.0); }`,
      side: THREE.BackSide,
    });
    mk.box = new THREE.Mesh(bg, bm);
    // ----------------------------------------------------------------------------------------------- the cut --
    // the box's top, lowered onto the plane: the cut through our cell, lobule.js's look (DLOB_GLSL), clearing to glass;
    // pushed back a little, so the mitochondria cut by the plane show bare
    const cg = new THREE.PlaneGeometry(2 * HX, 2 * HZ).rotateX(-Math.PI / 2).translate(-F[0], HY - F[1], -F[2]);
    const cm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
varying vec3 vC;
void main() { vec3 c = (uCI * modelMatrix * vec4(position, 1.0)).xyz; if (uDSur > 0.5) c.y = min(c.y, uPlane); else c = dcellFlat(c);
  vC = c; gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(c, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxum, uGlass; uniform vec3 uO; varying vec3 vC;
${DIVE_OCTAVE}
${DLOB_GLSL}
void main() {
  vec3 P = uO + uQi * vC * uK * ${Uc.toFixed(6)}, cr = P - vec3(DL_RC, DL_YC, 0.0);
  float e = min(DL_BX - abs(cr.x), DL_BZ - abs(cr.z)), aa = 1.0 / max(uPxum, 1e-4), op = 1.0 - uGlass;
  vec4 c = dlobCell(P, cr, e, vec3(0.0, DL_NYU, 0.0), DL_RN, uPxum, 1.0);
  // (as the film thins, the membrane's cut keeps its body and gains a pale lit line just inside it, the cut edge; the
  // inside clears: at the moment of opening, uGlass 1, this is lobule.js's painting exactly)
  float rim = 1.0 - smoothstep(0.3, 1.2, e), ln = smoothstep(0.3, 0.3 + aa, e) * (1.0 - smoothstep(0.42, 0.42 + 2.0 * aa, e));
  c.rgb = mix(c.rgb, vec3(1.0, 0.80, 0.78), 0.7 * ln * op);
  gl_FragColor = vec4(c.rgb, c.a * mix(uGlass, max(uGlass, 0.62), max(rim, ln)));
}`,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    });
    mk.cap = new THREE.Mesh(cg, cm);
    // ------------------------------------------------------------------------------------------ mitochondria --
    // one to a grid cube (lobule µm, DLOB.MG), kept by dlobKeep (in the box clear of the walls, the top, the floor and the
    // nucleus, as lobule.js paints its neighbours'): a capsule along its length (DX_MITO_ROUND sides round, smooth
    // normals; or the old lozenge prism), closed (around you the cell hangs over your head, and a mitochondrion is seen
    // from below)
    const ms = [], toCell = m => [(m[0] - D.RC) / Uc, (m[1] - D.YC) / Uc, m[2] / Uc];
    mk.uMLim = { value: 3 };
    const lo = [D.RC - D.BX, D.YC - D.BY, -D.BZ].map(x => Math.floor(x / D.MG) - 1), hi = [D.RC + D.BX, D.YC + D.BY, D.BZ].map(x => Math.floor(x / D.MG) + 1);
    for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) {
      const id = [a, b, c], m = dlobMitoC(id);
      if (dlobKeep(m)) ms.push({ p: toCell(m), a: dlobMitoA(id) });
    }
    const A = D.MA, C = D.MC, H = D.MH, NR = DX_MITO_ROUND;
    // (the geometry for NR sides round, or the lozenge at 0: a function, so the bench's dive.mito, dive.js dxAb, can build
    // another once when first asked; 3 December 2026)
    const mitoGeo = NR => {
      const mp = [], mn = [], mi = [];
      if (NR) {
        // rings along x: the pole, the body's two ends (DCELL_MEND C in from the poles: blunt ends), the pole: 4 NR
        // triangles (24 at 6, inside the band's budget); a vertex at the top (y H), the ring widened so its width is C;
        // the smooth normals turn from the axis at the poles to round at the body, so the shading models a capsule
        const xs = [[-A, 0, -(A - C)], [-(A - DCELL_MEND * C), 1, null], [A - DCELL_MEND * C, 1, null], [A, 0, A - C]];
        const zs = 1 / Math.max(...Array.from({ length: NR }, (_, k) => Math.abs(Math.cos(Math.PI / 2 + 2 * Math.PI * k / NR))));
        const idx = [];
        xs.forEach(([x, r, xc], j) => {
          idx.push([]);
          const n = r ? NR : 1;
          for (let k = 0; k < n; k++) {
            const th = Math.PI / 2 + 2 * Math.PI * k / NR, y = r * H * Math.sin(th), z = r * C * zs * Math.cos(th);
            idx[j].push(mp.length / 3); mp.push(x, y, z);
            const nn = xc === null ? [0, y / H, z / C] : [Math.sign(x), 0, 0], nl = Math.hypot(...nn) || 1;
            mn.push(nn[0] / nl, nn[1] / nl, nn[2] / nl);
          }
        });
        for (let j = 0; j + 1 < xs.length; j++) {
          const P = idx[j], Q = idx[j + 1];
          for (let k = 0; k < NR; k++) {
            const k1 = (k + 1) % NR;
            if (P.length === 1) mi.push(P[0], Q[k], Q[k1]);
            else if (Q.length === 1) mi.push(P[k], Q[0], P[k1]);
            else mi.push(P[k], Q[k], Q[k1], P[k], Q[k1], P[k1]);
          }
        }
      } else {
        const ring = [[A, 0], [A - C, C], [-(A - C), C], [-A, 0], [-(A - C), -C], [A - C, -C]];
        ring.forEach((v, k) => {   // the sides: a quad each
          const w = ring[(k + 1) % 6], nx = w[1] - v[1], nz = -(w[0] - v[0]), nl = Math.hypot(nx, nz), b0 = mp.length / 3;
          for (const [x, z, y] of [[v[0], v[1], -H], [w[0], w[1], -H], [w[0], w[1], H], [v[0], v[1], H]]) { mp.push(x, y, z); mn.push(nx / nl, 0, nz / nl); }
          mi.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2);
        });
        const t0 = mp.length / 3;
        for (const v of ring) { mp.push(v[0], H, v[1]); mn.push(0, 1, 0); }
        mi.push(t0, t0 + 2, t0 + 1, t0, t0 + 3, t0 + 2, t0, t0 + 5, t0 + 3, t0 + 3, t0 + 5, t0 + 4);
        const f0 = mp.length / 3;   // (the floor: in a ball and on a page it faces away, never drawn)
        for (const v of ring) { mp.push(v[0], -H, v[1]); mn.push(0, -1, 0); }
        mi.push(f0, f0 + 2, f0 + 1, f0, f0 + 3, f0 + 2, f0, f0 + 5, f0 + 3, f0 + 3, f0 + 5, f0 + 4);
      }
      // (the winding is fixed below: each triangle faces its normal)
      for (let k = 0; k < mi.length; k += 3) {
        const p = j => [mp[3 * mi[j]], mp[3 * mi[j] + 1], mp[3 * mi[j] + 2]], a = p(k), b = p(k + 1), c = p(k + 2);
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const N = [0, 1, 2].map(q => mn[3 * mi[k] + q] + mn[3 * mi[k + 1] + q] + mn[3 * mi[k + 2] + q]);
        if (n[0] * N[0] + n[1] * N[1] + n[2] * N[2] < 0) { const x = mi[k + 1]; mi[k + 1] = mi[k + 2]; mi[k + 2] = x; }
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(mp), 3)); mg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(mn), 3));
      mg.setIndex(mi); mg.computeBoundingSphere();
      return { mg, mtri: mi.length / 3 };
    };
    const mgo = mitoGeo(NR), mg = mgo.mg;
    mk.mtri = mgo.mtri; mk.nr = mk.nr0 = NR; mk.mitoGeo = mitoGeo; mk.mgs = { [NR]: mgo };
    const f6 = x => (+x).toFixed(6);
    // (the two lines of the shader that differ by the shape: the cut's test and the membranes' depth; nr: rounded or not)
    const mCut = nr => `if (back || ${nr ? 'vCut > 0.999' : 'n.y > 0.5'}) {`;
    const mDe = nr => `float de = back ? 1.0 : ${nr ? `min(${f6(C)} - abs(vL.z), ((${f6(A)} - abs(vL.x)) / ${f6(DCELL_MEND)} - abs(vL.z)) * ${f6(DCELL_MEND / Math.hypot(1, DCELL_MEND))})` : `min(${f6(C)} - abs(vL.z), (${f6(A)} - abs(vL.x) - abs(vL.z)) * 0.7071)`};`;
    const mm = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uH: { value: H }, uMLim: mk.uMLim }, mk.u),
      vertexShader: `${DCELL_FLAT}
uniform float uH; varying vec3 vC, vN, vL, vNV, vVV; varying float vDCap, vCut;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec3 c = (uCI * m * vec4(position, 1.0)).xyz;
  vec3 c0 = (uCI * m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float bot = (uCI * m * vec4(0.0, -uH, 0.0, 1.0)).y, top = (uCI * m * vec4(0.0, uH, 0.0, 1.0)).y;
  // (cut below its middle it narrows to nothing at its floor, as lobule.js paints it: nothing vanishes at once; around
  // you it stands whole and the clear room cuts it by the fragment: lowered vertex by vertex into the room, a prism
  // across the room's wall was stretched into a slab, the glitch hunt of e24186a)
  bool sur = uDSur > 0.5;
  if (!sur && uPlane < c0.y) { float x = (c0.y - uPlane) / max(top - c0.y, 1e-9); c.xz = c0.xz + (c.xz - c0.xz) * sqrt(max(0.0, 1.0 - x * x)); }
  vL = position; vN = normalize((uCI * m * vec4(normal, 0.0)).xyz);
  // (1 on the part lowered onto the plane: the cut)
  vCut = !sur && c.y > uPlane ? 1.0 : 0.0;
  if (!sur) c = dcellFlat(c);
  vC = c;
  // (the view's normal and position, for the rim)
  mat4 vw = viewMatrix * uRootW; vNV = mat3(vw) * vN; vVV = -(vw * vec4(c, 1.0)).xyz;
  // (vDCap > 0: the room is farther from its centre than its corners, so it is whole and its inside never shows)
  vDCap = sur ? diveChD(c0) - 1.2 * length(c - c0) : 1.0;
  gl_Position = projectionMatrix * vw * vec4(c, 1.0);
  if ((!sur && bot > uPlane) || top < uCoreB || (sur && dot(c0, c0) > uDFar * uDFar)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `${fogF}
uniform float uPxum, uDSur, uDCeil, uCoreR, uMLim; varying vec3 vN, vL, vNV, vVV; varying float vDCap, vCut;
uniform vec3 uDFog; uniform vec2 uDFade;
${DIVE_CH}
void main() {
  // (around you a mitochondrion can be larger than the clear room's margin: cut where it reaches in, as a shell)
  if (uDSur > 0.5 && diveCh(vC + vec3(0.0, -1e-4, 0.0))) discard;
  // (its inside, seen only where the room opens it, around you: painted as the cut, so the opened body reads solid, as
  // the plane's cut does in a ball; there the closed body hides it)
  vec3 n = normalize(vN);
  bool back = !gl_FrontFacing;
  if (back) { if (uDSur < 0.5 || vDCap > 0.0) discard; n = vec3(0.0, 1.0, 0.0); }
  // the outside: a grown, rounded body (smooth normals): lit orange turning to a violet shade (it sits with the
  // nucleus), a little light of its own, a pale apricot rim
  float df = max(0.0, dot(n, normalize(vec3(-0.3, 0.8, 0.5)))), ndv = abs(dot(normalize(vNV), normalize(vVV)));
  vec3 base = ${dpalV3(DPAL.mito)};
  vec3 c = mix(vec3(0.40, 0.19, 0.33), base, 0.15 + 0.85 * df) * 0.86 + base * 0.14 + vec3(1.0, 0.80, 0.60) * 0.35 * pow(1.0 - ndv, 2.5);
  ${mCut(NR)}
    // the cut: a dark matrix, the outer membrane, a gap, the inner membrane, and cristae as curved lamellae reaching in
    // from alternate sides, each its own length (µm: vL, the body's own frame; the detail comes in by size)
    float aa = 1.0 / max(uPxum, 1e-4);
    ${mDe(NR)}
    float om = 1.0 - smoothstep(0.035, 0.035 + aa, de), im = smoothstep(0.075, 0.075 + aa, de) * (1.0 - smoothstep(0.105, 0.105 + aa, de));
    float zc = vL.z / ${f6(C)}, u = vL.x * 3.0 + 0.3 * zc * zc, k = floor(u), st = abs(fract(u) - 0.5), sd = mod(k, 2.0) * 2.0 - 1.0;
    float reach = 0.55 + 0.3 * fract(sin(k * 12.9898 + 4.1) * 43758.5453);
    float bar = (1.0 - smoothstep(0.07, 0.07 + max(0.06, 3.0 * aa), st)) * smoothstep(-0.08, 0.04, sd * zc - (1.0 - 2.0 * reach)) * smoothstep(0.09, 0.12, de);
    float vis = smoothstep(4.0, 9.0, 0.33 * uPxum);
    vec3 cut = mix(base * vec3(0.72, 0.60, 0.70), ${dpalV3(DPAL.mitoIn)}, max(bar, max(om, im)));
    c = mix(base, cut, vis);
  }
  c = dcellFog(c);
  // (in a ball the far ones sink into the deep fog before their ring stops drawing, uMLim view units out: no step)
  if (uDSur < 0.5) c = mix(c, ${DCELL_FOGC}, smoothstep(0.40, 0.80, length(vC) / uMLim));   // (from 0.4: the outer ones sink sooner, the near ones stand out)
  if (uDFade.y > 0.0) c = mix(c, uDFog, smoothstep(uDFade.x, uDFade.y, length(vC)));   // (around you: gone by the far sphere)
  gl_FragColor = vec4(c, 1.0);
}`,
      side: THREE.DoubleSide,
    });
    mk.mito = new THREE.InstancedMesh(mg, mm, ms.length);
    // (the bench's dive.mito, dive.js dxAb: the shader's two lines for the other shape; the geometry swaps in update)
    const msw = [[false, mCut(NR), mCut(!NR), 'mito'], [false, mDe(NR), mDe(!NR), 'mito']];
    dxReg(mm, () => { msw[0][0] = msw[1][0] = !dcellNr(NR) !== !NR; return msw; });
    // nearest the focus first (the rings), each placed less the focus, turned about up (three's turn is the other way)
    const mc = new Float64Array(ms.length * 3);
    ms.forEach((o, k) => { mc[3 * k] = o.p[0]; mc[3 * k + 1] = o.p[1]; mc[3 * k + 2] = o.p[2]; });
    mk.RM = diveRings(mc, F, 0.05);
    const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(1 / Uc, 1 / Uc, 1 / Uc), Y = new THREE.Vector3(0, 1, 0);
    mk.RM.order.forEach((k, j) => {
      const o = ms[k];
      M4.compose(V3.set(o.p[0] - F[0], o.p[1] - F[1], o.p[2] - F[2]), Q4.setFromAxisAngle(Y, -o.a), S3);
      mk.mito.setMatrixAt(j, M4);
    });
    mk.mito.instanceMatrix.needsUpdate = true;
    // --------------------------------------------------------------------------- the endoplasmic reticulum --
    // rough sheets in stacks beside the nucleus: each sheet part of a sphere about the nucleus's middle, drawn as its
    // level lines (horizontal, so the plane drops a segment whole; each carries its middle for the core)
    const nC = [0, D.NY, 0], segs = [];
    for (let st2 = 0; st2 < 7; st2++) {
      const az = rnd() * Math.PI * 2, el = (rnd() - 0.6) * 1.2, span = 0.5 + 0.3 * rnd(), spanE = 0.35 + 0.25 * rnd();
      for (let sh = 0; sh < 3; sh++) {
        const R = RNc + (1.1 + 0.6 * sh + 0.15 * (st2 % 3)) / Uc;
        for (let e = el - spanE; e <= el + spanE; e += 0.42 / Uc / R) {
          const y = nC[1] + R * Math.sin(e), rr = R * Math.cos(e), n = Math.max(3, Math.round(span * rr * Uc / 0.3));
          for (let k = 0; k < n; k++) {
            const a0 = az - span / 2 + span * k / n, a1 = a0 + span / n, wob = 0.15 / Uc * Math.sin(5 * a0 + sh);
            const p0 = [rr * Math.cos(a0) + wob, y, rr * Math.sin(a0)], p1 = [rr * Math.cos(a1) + wob, y, rr * Math.sin(a1)];
            if (set.sdf(p0) < -0.06 && set.sdf(p1) < -0.06) segs.push(p0, p1);
          }
        }
      }
    }
    const mids = new Float64Array(segs.length / 2 * 3);
    for (let k = 0; k < segs.length / 2; k++) for (let c = 0; c < 3; c++) mids[3 * k + c] = (segs[2 * k][c] + segs[2 * k + 1][c]) / 2;
    mk.RE = diveRings(mids, F, 0.05);
    const ep = new Float32Array(segs.length * 3), em = new Float32Array(segs.length * 3);
    mk.RE.order.forEach((k, j) => {
      for (let v = 0; v < 2; v++) for (let c = 0; c < 3; c++) { ep[3 * (2 * j + v) + c] = segs[2 * k + v][c] - F[c]; em[3 * (2 * j + v) + c] = mids[3 * k + c] - F[c]; }
    });
    mk.eg = new THREE.BufferGeometry();
    mk.eg.setAttribute('position', new THREE.BufferAttribute(ep, 3)); mk.eg.setAttribute('aM', new THREE.BufferAttribute(em, 3));
    mk.eg.computeBoundingSphere();
    const lm = new THREE.ShaderMaterial({
      uniforms: mk.u,
      vertexShader: `${DCELL_FLAT}
attribute vec3 aM; varying vec3 vC;
bool dcOut(vec3 c) { if (uDSur > 0.5) return diveCh(c) || dot(c, c) > uDFar * uDFar; return c.y > uPlane || c.y < uCoreB || dot(c.xz, c.xz) > uCoreR * uCoreR; }
void main() { vC = (uCI * modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  if (dcOut((uCI * modelMatrix * vec4(aM, 1.0)).xyz)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `${fogF}
uniform vec3 uDFog; uniform vec2 uDFade;
void main() { vec3 c = dcellFog(vec3(0.62, 0.74, 0.92)); if (uDFade.y > 0.0) c = mix(c, uDFog, smoothstep(uDFade.x, uDFade.y, length(vC))); gl_FragColor = vec4(c, 1.0); }`,
    });
    mk.er = new THREE.LineSegments(mk.eg, lm);
    // ------------------------------------------------------------------------------------------------ glycogen --
    // rosettes in patches away from the nucleus: points of their true size (about 0.15 µm), under a pixel faint
    const gp = [];
    for (let n = 0; n < 70 && gp.length < 5600 * 3; n++) {
      const c = [(rnd() * 2 - 1) * (HX - 0.15), (rnd() * 2 - 1) * (HY - 0.15), (rnd() * 2 - 1) * (HZ - 0.15)];
      if (Math.hypot(c[0] - nC[0], c[1] - nC[1], c[2] - nC[2]) < RNc + 0.25) continue;
      for (let k = 0; k < 80; k++) {
        const p = [c[0] + K.gauss(rnd) * 0.07, c[1] + K.gauss(rnd) * 0.07, c[2] + K.gauss(rnd) * 0.07];
        if (set.sdf(p) < -0.02 && Math.hypot(p[0] - nC[0], p[1] - nC[1], p[2] - nC[2]) > RNc + 0.05) gp.push(p);
      }
    }
    const gc = new Float64Array(gp.length * 3);
    gp.forEach((p, k) => { gc[3 * k] = p[0]; gc[3 * k + 1] = p[1]; gc[3 * k + 2] = p[2]; });
    mk.RG = diveRings(gc, F, 0.05);
    const ga = new Float32Array(gp.length * 3);
    mk.RG.order.forEach((k, j) => { for (let c = 0; c < 3; c++) ga[3 * j + c] = gp[k][c] - F[c]; });
    mk.gg = new THREE.BufferGeometry();
    mk.gg.setAttribute('position', new THREE.BufferAttribute(ga, 3)); mk.gg.computeBoundingSphere();
    const gm = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uD: { value: 0.15 / Uc }, uPx: K.U.uPx }, mk.u),
      vertexShader: `uniform float uD, uPx; varying float vA; varying vec3 vC;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = (uCI * modelMatrix * vec4(position, 1.0)).xyz;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 48.0); }`,
      fragmentShader: `${fogF}
varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(dcellFog(vec3(0.95, 0.78, 0.88)), vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(gm);
    mk.gly = new THREE.Points(mk.gg, gm);
    // ------------------------------------------------------------------------------------------------ the speck --
    // where our cell lies, under the cut, until it is a dozen pixels wide: soft, over the tissue (no depth test)
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-F[0], -F[1], -F[2]]), 3));
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(Math.min(1, col[0] * 1.15), Math.min(1, col[1] * 1.2), Math.min(1, col[2] * 1.2)) }, uW: { value: 1 }, uD: { value: 2 }, uPx: K.U.uPx },
      vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
      fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA * 0.7 * (1.0 - smoothstep(0.12, 0.25, d))); }`,
      transparent: true, depthWrite: false, depthTest: false,
    });
    diveClip(mk.pm);
    mk.speck = new THREE.Points(sg, mk.pm);
    // (inside first, then the nucleus (nucleus.js, 10 to 12 + 3 (i + 1)), then the glass over both, so the dome under the
    // plane is veiled as the mitochondria are and no pore shows through a mitochondrion still unseen; the glass is clear
    // over our nucleus's own cut (dlobCell's alpha); the speck, drawn only before the cut opens, where it was)
    mk.box.renderOrder = 10 + 3 * i; mk.mito.renderOrder = 10.3 + 3 * i; mk.er.renderOrder = 10.5 + 3 * i; mk.gly.renderOrder = 10.7 + 3 * i;
    mk.cap.renderOrder = 12.5 + 3 * (i + 1); mk.speck.renderOrder = 12 + 3 * i;
    for (const o of [mk.box, mk.cap, mk.mito, mk.er, mk.gly, mk.speck]) { o.frustumCulled = false; o.visible = false; }
    set.mats.push(bm, cm, mm, lm, gm, mk.pm);
    set.group.add(mk.box, mk.mito, mk.er, mk.gly, mk.cap, mk.speck);
    set.prime = [sg, bg, cg, mg, mk.eg, mk.gg];
  }
  return set;
};

// The nucleus (WP7; src/SPEC.md sections 2 to 5; band 9 sees it ahead, band 10 "The nucleus" goes in). DRAWN, not data:
// the envelope (one shell, violet; seen from inside it is the lamina, darker) dotted with FACTS n_pores pores (points, a
// ring each; the nearest DNUC.pores ones as 3D rings once they are large), 46 chromosome territories as soft clouds of
// points (zoom's tables, DUSE_ZOOM_NUCLEUS: each a confined walk, its volume in proportion to its length, gene-poor ones
// nearer the edge, the ribosomal-gene carriers round the nucleolus), chromosome 4 lit near the edge (its walk passes
// through the focus: the chromatin level refines it), two nucleoli, and the cut face (the nucleoplasm, a denser rim, the
// two membranes, the nucleolus) where the section plane cuts it.
//   Frame: the origin the nucleus's centre, one unit its radius (size_nucleus / 2), axes the content's (the cell's
// child.q is the identity). The focus sits near the edge, DNUC.Fn: about 200 nm under the envelope, on the side away
// from the page's camera in band 10 (+x), 0.62 over the centre (so the nucleus's top is 0.38 view units over the focus
// at f = 1, under the plane: test D). Child: the chromatin level, its centre DNUC.fy of its units under the focus.
// The territories' clouds dissolve as their points grow past about 35 to 90 pixels, while the chromatin level's grain
// (its beads, sets/chromatin.js) grows inside chromosome 4's cloud: the tangle grows grain.
// Illustrative: every place and colour, the clouds' shapes, the nucleoli, the focus's depth (the tendency of gene-poor
// chromosomes, 4 among them, to lie near the edge: Croft et al. 1999; Cremer and Cremer 2001).
// This file also holds what WP7's three levels share (DNUC, dnuc*): the chain of chromosome 4, the DNA's path through
// the focus, the look of a nucleosome, the nucleoplasm's GLSL.

const DNUC = {
  Fn: [0.72, 0.62, 0],   // the focus in the nucleus's units (centre 0, radius 1)
  fy: 0.62,              // the focus over the chromatin's and the helix's ball centres, in their units (test D: >= 0.6)
  Rb: 2.8e-7,            // the chromatin's grain: beads within this of the focus (m)
  NB: 8000,              // beads at most (the chromatin level's budget)
  NM: 280,               // beads drawn as 3D nucleosomes at most (the nearest)
  dom: 1900,             // beads a domain near the focus (so that about NB fall within Rb)
  NL: 5500,              // beads with hairline links at most (the nearest: the segment budget)
  bare: [-120, 50],      // the bare promoter, letters from the transcription start (the focus): the -1 nucleosome's exit
                         // and the +1 nucleosome's entry (illustrative: a nucleosome-depleted stretch of about 170 letters)
  stub: 20,              // letters of linker the helix level draws past each nucleosome
  bend: 6.0e-8,          // the bare stretch's bend radius (m; illustrative, under DNA's 50 nm persistence length)
  nearPores: 150,        // pores drawn as 3D rings once large (the nearest to the focus)
  ppm: 3,                // the territories' points a million letters
  faceZ: -7.3,           // the nucleus's cut face hands over to the chromatin's (identical there) at this Z
  lit: '#ffb25e',        // chromosome 4 and its chromatin (ours)
  core: '#b7a8dc',       // a nucleosome's protein core (ours)
  LET: { A: [0.36, 0.80, 0.42], T: [0.93, 0.38, 0.36], G: [0.98, 0.80, 0.30], C: [0.36, 0.62, 0.98], N: [0.55, 0.55, 0.62] },
  COMP: { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N' },
};
// the envelope's thinning before the cut: the share of its outside left open at the plane, and how far under the plane
// it thins (nucleus units: from about 1.5 s before the cut; a stipple fixed to the envelope, the envelope's fragment).
// [0, 0] is the whole switch off (no stipple, and the territories start at the cut as before): off since the fix round
// of 3 December 2026, where even [0.3, 0.08] read as specks of dirt on the envelope in a still
const DNUC_THIN = [0, 0];
// the territories crumble into opaque grain as they grow (true), or fade out see-through as before (false: the pop
// sweep's chromatin start, Z -6.56 to -6.72, 0.075 against 0.054 before; the grain is cheaper, the fade blends). False
// since the fix round of 3 December 2026: in a still the grain read as a glitch (grids of dots, sparks round each ball)
const DX_CRUMBLE = false;
// the territories' look: the nucleoplasm their limbs melt into, and the grain they crumble into (chromosome 4's: the
// chromatin's grown beads', DNA's one colour on the core's lilac)
const DNUC_MED = DPAL.nucleoplasm, DNUC_GRAIN = () => { const d = dpalRGB(DPAL.dna), w = dpalRGB(DPAL.dnaWarm), c = dpalRGB(DPAL.core); return d.map((x, i) => 0.35 * x + 0.50 * w[i] + 0.15 * c[i]); };
// metres a unit of each WP7 level
const dnucU = k => ZF(DIVE_LKEY[k]) / 2;
// the shared GLSL: the nucleoplasm at the cut (xr: focus-relative, nucleus units; pxu: pixels a nucleus unit). Both the
// nucleus's and the chromatin's cut faces call it, so the hand-over between them changes nothing. Returns rgb, and
// alpha 0 outside the nucleus.
const DNUC_FACE = `
uniform vec3 uFn, uNc;
uniform float uNr, uGap;
vec4 dnucFace(vec3 xr, float pxu) {
  vec3 p = xr + uFn; float r = length(p);
  if (r > 1.0) return vec4(0.0);
  float n1 = diveOctave(xr, 0.12, pxu), n2 = diveOctave(xr + 3.7, 0.012, pxu);
  vec3 c = vec3(0.20, 0.16, 0.30) * (0.72 + 0.45 * n1) + vec3(0.10, 0.07, 0.12) * smoothstep(0.55, 0.8, n2);
  float e = 1.0 - r, px = 1.0 / max(pxu, 1e-6), mw = max(1.2 * px, 0.0012);
  c *= mix(0.62, 1.0, smoothstep(0.0, 0.07, e));
  float m1 = 1.0 - smoothstep(mw * 0.5, mw, e), m2 = 1.0 - smoothstep(mw * 0.5, mw, abs(e - uGap));
  c = mix(c, vec3(0.80, 0.72, 1.0), max(m1, m2) * 0.95);   // (the envelope's two membranes: a pale glowing edge)
  float dn = length(p - uNc) - uNr;
  if (dn < 0.0) c = mix(c, vec3(0.55, 0.47, 0.66) * (0.75 + 0.4 * diveOctave(xr + 9.1, 0.03, pxu)), smoothstep(0.0, max(2.0 * px, 0.004), -dn));
  return vec4(c, 1.0);
}`;
// a lit surface (instanced or not; colour from instanceColor, a vertex colour with o.vcol, or o.color); o.frag may change
// base and n (vL: the model's own position; with o.axes also vAx, vAy: the model's x and y axes in view space, unit, for a
// normal bent in the model's frame); alpha uW. The synapse's light (src/README.md, "Shared look chunks"): any of
// o.self, o.rimK, o.rimC, o.gloss, o.shine, o.haze given lights it by diveLitG (DIVE_LIT) instead of the plain lambert,
// with defaults self 0.10, rimK 0.34, rimC DPAL.rim, gloss 0.16, shine 28, haze 0 (towards uDMed by diveHaze); the
// uniforms uLit (self, rimK, gloss, haze) and uLitC (rimC) may then be driven by the set's update. None given: as before.
// o.clip: more diveClip options (the helix's { plane: false }).
function dnucLit(K, set, o = {}) {
  const { THREE } = K, cap = !!o.inst && !o.side && !o.shell;
  const lit = ['self', 'rimK', 'rimC', 'gloss', 'shine', 'haze'].some(k => o[k] !== undefined), dv = (x, d) => (x === undefined ? d : x);
  const lu = lit ? { uLit: { value: new THREE.Vector4(dv(o.self, 0.10), dv(o.rimK, 0.34), dv(o.gloss, 0.16), dv(o.haze, 0)) },
    uLitC: { value: new THREE.Color(...dpalRGB(dv(o.rimC, DPAL.rim))) } } : {};
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uC: { value: new THREE.Color(...K.rgb(o.color || '#ffffff')) }, uW: { value: 1 } }, lu, o.uniforms || {}),
    // (an instanced element is drawn both sides: around you, where the clear room cuts it open, its inside shows as a
    // plain cut, darker, so a nucleosome cut by the room reads solid, not as a lilac sheet; in a ball the back is left out)
    side: o.side || (o.inst ? THREE.DoubleSide : THREE.FrontSide),
    vertexShader: `${o.vcol ? 'attribute vec3 color;' : ''}
uniform vec3 uC; varying vec3 vC, vN, vV, vL;${cap ? ' varying float vDCap;' : ''}${o.axes ? ' varying vec3 vAx, vAy;' : ''}
void main() {
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uC; vL = position;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  ${cap ? '{ vec3 dc = diveCP(instanceMatrix[3].xyz); vDCap = uDSur > 0.5 ? diveChD(dc) - 1.2 * length(diveCP(p.xyz) - dc) : 1.0; }' : ''}
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
  ${o.vcol ? 'vC = color;' : ''}
  ${o.axes ? `{ mat3 dJ = mat3(modelViewMatrix);
#ifdef USE_INSTANCING
  dJ = dJ * mat3(instanceMatrix);
#endif
  vAx = normalize(dJ[0]); vAy = normalize(dJ[1]); }` : ''}
  vec4 mv = modelViewMatrix * p; vN = normalize(normalMatrix * n); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uW; ${lit ? DIVE_LIT + DIVE_HAZE + 'uniform vec4 uLit; uniform vec3 uLitC;' : ''}${o.fhead || ''}
varying vec3 vC, vN, vV, vL;${cap ? ' varying float vDCap;' : ''}${o.axes ? ' varying vec3 vAx, vAy;' : ''}
void main() {
  ${cap ? 'if (!gl_FrontFacing && (uDSur < 0.5 || vDCap > 0.0)) discard;' : ''}
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  if (dot(n, v) < 0.0) n = -n;
  vec3 base = vC; ${o.frag || ''}
  float df = max(dot(n, l), 0.0), fr = pow(1.0 - max(dot(n, v), 0.0), 2.2), sp = pow(max(dot(reflect(-l, n), v), 0.0), 24.0);
  ${lit ? `gl_FragColor = vec4(diveLitG(base, n, v, uLitC, uLit.y, uLit.x, uLit.z, ${dv(o.shine, 28).toFixed(1)}), uW);
  if (uLit.w > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, uDMed, uLit.w * diveHaze(vDiveP));`
    : 'gl_FragColor = vec4(base * (0.34 + 0.72 * df) + mix(base, vec3(1.0), 0.5) * fr * 0.28 + sp * 0.16, uW);'}
  ${cap ? 'if (!gl_FrontFacing) gl_FragColor.rgb = base * 0.6;' : ''}
}`,
  });
  diveClip(m, Object.assign(o.shell ? { shell: true } : o.inst ? { pos: '(instanceMatrix * vec4(position, 1.0)).xyz', big: true } : {}, o.clip || {}));
  set.mats.push(m);
  return m;
}
// see-through only while fading (nothing written to depth then)
const dnucFade = (m, w) => { m.uniforms.uW.value = w; m.transparent = w < 0.999; m.depthWrite = w >= 0.999; };
// a speck (section 4): one point of the level's colour, its area f^2, under a pixel its alpha the area it covers
function dnucSpeck(K, set, key, at, d) {
  const { THREE } = K, col = K.rgb(DCOL[key]), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col[0], col[1], col[2]) }, uW: { value: 1 }, uD: { value: d }, uPx: K.U.uPx },
    vertexShader: `uniform float uD, uPx; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = clamp(px * px, 0.0, 1.0); gl_PointSize = clamp(px, 1.0, 64.0); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uW; varying float vA;
void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(uCol, uW * vA); }`,
    transparent: true, depthWrite: false,
  });
  diveClip(m);
  set.mats.push(m);
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.visible = false;
  return { obj: p, geo: g, mat: m };
}
// sorted distances: how many of them are under r (binary search)
function dnucUnder(D, r) { let lo = 0, hi = D.length; while (lo < hi) { const m = (lo + hi) >> 1; if (D[m] < r) lo = m + 1; else hi = m; } return lo; }

// ------------------------------------------------------------------------------------------- the territories --
// (made once, when first asked: the nucleus's and the chromatin's builds). Positions in the nucleus's units, centre 0.
function dnucTerr(K) {
  if (DNUC.terr) return DNUC.terr;
  const { clamp, v3 } = K, Z = DUSE_ZOOM_NUCLEUS(), R = K.rng(4004), NCH = Z.ZN_MB.length;
  // the nucleoli (illustrative): the big one high on the far side from the focus, so the plane cuts it in band 10
  const NUCL = [{ c: [-0.36, 0.6, 0.12], r: 0.2 }, { c: [-0.2, -0.42, -0.3], r: 0.12 }];
  const CH = [];
  for (let i = 0; i < NCH; i++) for (let c = 0; c < (i < 22 ? 2 : 1); c++) CH.push({ i, name: Z.ZN_NAME(i), mb: Z.ZN_MB[i], copy: c });
  if (CH.length !== ZF('n_chromosomes')) console.warn('dive nucleus: the chromosome table does not give FACTS n_chromosomes');
  const MBT = CH.reduce((s, c) => s + c.mb, 0), FILL = 0.5;
  for (const c of CH) {
    c.r = Math.cbrt(FILL * c.mb / MBT) * 0.97;
    const t = Z.ZN_RADIAL[c.name] || 0;
    c.tr = clamp(0.47 - 0.24 * t, 0.15, 0.95 - c.r);
    c.nor = Z.ZN_NOR.has(c.name);
    c.p = v3.mul(K.unit(R), 0.3 + 0.4 * R());
  }
  // chromosome 4's lit copy: at the edge by the focus, the focus at its surface (a loop at the territory's surface)
  const lit = CH.find(c => c.name === '4' && c.copy === 0), Fn = DNUC.Fn, uf = v3.norm(Fn);
  lit.p = v3.mul(uf, v3.len(Fn) - 0.17); lit.fixed = true; lit.lit = true;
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
        else if (c.nor && n === NUCL[0]) c.p = v3.add(c.p, v3.mul(d, -0.06 * (l - m) / l));
      }
      const l = v3.len(c.p) || 1e-6;
      if (!c.nor) c.p = v3.mul(c.p, 1 + 0.05 * (c.tr - l) / l);
      const lm = 0.97 - 0.8 * c.r;
      if (v3.len(c.p) > lm) c.p = v3.mul(c.p, lm / v3.len(c.p));
    }
  }
  // each a confined walk (a tilted ellipsoid, inside the nucleus); the lit copy's walk starts at the focus, two halves
  // (forward along +x, the bare DNA's way, and back along -x), so the chromatin level's chain refines it there
  const PPM = DNUC.ppm, walks = [];
  let w4 = null, j4 = 0;
  for (const c of CH) {
    const n = Math.round(c.mb * PPM);
    const e1 = K.unit(R), e2 = v3.norm(v3.cross(e1, K.unit(R))), e3 = v3.cross(e1, e2);
    const sa = 0.75 + 0.55 * R(), sb = 0.75 + 0.55 * R(), sc = 1 / (sa * sb);
    const ax = [[e1, sa * c.r], [e2, sb * c.r], [e3, Math.max(0.7, Math.min(1.4, sc)) * c.r]];
    const step = c.r * 0.085 * Math.sqrt(10 / PPM) * 0.85;
    const walk = (p, d, m) => {
      const out = [];
      for (let k = 0; k < m; k++) {
        const u = K.unit(R), q = v3.sub(p, c.p);
        let e = 0;
        for (const [ev, s] of ax) { const x = v3.dot(q, ev) / s; e += x * x; }
        e = Math.sqrt(e);
        d = v3.norm(v3.add(v3.mul(d, 0.8), v3.mul(u, 0.6)));
        if (e > 0.8) d = v3.norm(v3.sub(d, v3.mul(v3.norm(q), 2.5 * (e - 0.8))));
        const lp = v3.len(p);
        if (lp > 0.94) d = v3.norm(v3.sub(d, v3.mul(p, 3 * (lp - 0.94) / lp)));
        p = v3.add(p, v3.mul(d, step));
        out.push(p);
      }
      return out;
    };
    let pts;
    if (c.lit) {
      const fw = walk(Fn.slice(), [1, 0, 0], Math.ceil(n / 2)), bw = walk(Fn.slice(), [-1, 0, 0], Math.floor(n / 2));
      pts = bw.reverse().concat([Fn.slice()], fw);
      w4 = pts; j4 = bw.length;
    } else pts = walk(v3.add(c.p, v3.mul(K.unit(R), 0.3 * c.r)), K.unit(R), n);
    walks.push({ c, pts });
  }
  DNUC.terr = { CH, NUCL, walks, w4, j4, R };
  return DNUC.terr;
}

// --------------------------------------------------------------------------------------------- the DNA's path --
// The DNA through the focus, in metres from the focus (content axes): the bare promoter (DNUC.bare, letters from the
// focus) on an arc of radius DNUC.bend bending down away from the focus, the axis along +x at the focus; the +1 and the
// -1 nucleosomes, each FACTS nuc_bp letters wrapped in nuc_turns left-handed turns (superhelix radius nuc_w / 2 less
// the helix's radius, pitch from nuc_h), their cores under the DNA; a stub of DNUC.stub letters past each. at(s) gives
// { p, t } at letter s (a float); also each nucleosome's centre and axis.
function dnucPath() {
  if (DNUC.path) return DNUC.path;
  const rise = ZF('dna_rise'), nbp = ZF('nuc_bp'), turns = ZF('nuc_turns'), hr = ZF('size_helix') / 2;
  const Rs = ZF('nuc_w') / 2 - hr, h = (ZF('nuc_h') - 2 * hr) / turns, Rc = DNUC.bend, [S0, S1] = DNUC.bare, SB = DNUC.stub;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const bare = s => { const u = s * rise, a = u / Rc; return { p: [Rc * Math.sin(a), -Rc * (1 - Math.cos(a)), 0], t: [Math.cos(a), -Math.sin(a), 0] }; };
  // a nucleosome entered at E going along T (the direction of travel), its core below: { at(k) for k letters in, C, A }
  const nuc = (E, T) => {
    const dn = [0, -1, 0], Nn = nrm(add(dn, T, -dot(dn, T))), C = add(E, Nn, Rs), u0 = Nn.map(x => -x), A = cross(T, u0);   // (left-handed: along -(u0 x T))
    const th = 2 * Math.PI * turns;
    const at = k => {
      const a = th * k / nbp, c = Math.cos(a), s = Math.sin(a);
      const p = add(add(add(C, u0, Rs * c), T, Rs * s), A, h * a / (2 * Math.PI));
      const t = nrm(add(add(u0.map(x => -x * Rs * s), T, Rs * c), A, h / (2 * Math.PI)));
      return { p, t };
    };
    return { at, C: add(C, A, h * th / (4 * Math.PI)), A };
  };
  const e1 = bare(S1), N1 = nuc(e1.p, e1.t), x1 = N1.at(nbp);
  const e0 = bare(S0), N0 = nuc(e0.p, e0.t.map(x => -x)), x0 = N0.at(nbp);
  const sMin = S0 - nbp - SB, sMax = S1 + nbp + SB;
  const at = s => {
    if (s >= S0 && s <= S1) return bare(s);
    if (s > S1 && s <= S1 + nbp) return N1.at(s - S1);
    if (s > S1 + nbp) return { p: add(x1.p, x1.t, (s - S1 - nbp) * rise), t: x1.t };
    if (s < S0 && s >= S0 - nbp) { const q = N0.at(S0 - s); return { p: q.p, t: q.t.map(x => -x) }; }
    return { p: add(x0.p, x0.t, (S0 - nbp - s) * rise), t: x0.t.map(x => -x) };
  };
  // parallel-transported frames every third of a letter (the tube's and the double helix's: they agree)
  const STEP = 1 / 3, n = Math.round((sMax - sMin) / STEP) + 1, FR = [];
  let N = null;
  for (let i = 0; i < n; i++) {
    const s = sMin + i * STEP, q = at(s);
    if (!N) { const up = [0, 0, 1]; N = nrm(add(up, q.t, -dot(up, q.t))); } else N = nrm(add(N, q.t, -dot(N, q.t)));
    FR.push({ s, p: q.p, t: q.t, n: N, b: cross(q.t, N) });
  }
  const frame = s => FR[Math.max(0, Math.min(FR.length - 1, Math.round((s - sMin) / STEP)))];
  // the exclusion (m): what the chromatin's other beads keep clear of: the bare stretch, both nucleosomes and their
  // stubs, and a chimney over the focus (so the reading is seen from above)
  const keep = [];
  for (let s = sMin; s <= sMax; s += 6) keep.push(at(s).p);
  const reach = keep.reduce((m, q) => Math.max(m, Math.hypot(...q)), 0) + 1e-8;
  const clear = (p, r) => {
    if (p[1] > -2e-9 && Math.hypot(p[0], p[2]) < 0.85 * Math.max(0, p[1]) + 1.2e-8) return false;
    if (Math.hypot(p[0], p[1], p[2]) > reach + r) return true;
    for (const q of keep) { const dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2]; if (dx * dx + dy * dy + dz * dz < r * r) return false; }
    return true;
  };
  DNUC.path = { at, frame, sMin, sMax, STEP, FR, N0, N1, x0: add(x0.p, x0.t, SB * rise), x1: add(x1.p, x1.t, SB * rise), t0: x0.t, t1: x1.t, Rs, h, hr, rise, clear };
  return DNUC.path;
}

const diveSmooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
SETS.nucleus = function (K) {
  const { THREE } = K, set = K.newSet('nucleus'), Lkey = DIVE_LKEY.nucleus, L = ZL(Lkey), Fn = DNUC.Fn;
  const kc = Math.pow(10, ZL(DIVE_LKEY.chromatin) - L);
  const child = { at: [Fn[0], Fn[1] - DNUC.fy * kc, Fn[2]], q: [0, 0, 0, 1] };
  const NP = Math.round(ZF('n_pores')), NN = DNUC.nearPores, rF = Math.hypot(...Fn), mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    const yp = Fn[1] + 0.4 / f, cut = yp < 1, env = wB > 0.003 && (1 - rF) * f < 0.75 * DIVE.lim;
    // (the envelope and its pores fade out as they near that reach, rather than all going at once: WP9)
    const wE = env ? 1 - diveSmooth01(((1 - rF) * f / DIVE.lim - 0.5) / 0.25) : 0;
    // (the territories draw from DNUC_THIN[1] before the cut where the envelope's top thins over them: not around you,
    // where nothing thins)
    const thin = DNUC_THIN[0] > 0 && !DIVE.sur.on && yp - 1 < DNUC_THIN[1];
    const wP = env ? diveTier(f, 0.5, null) : 0, terr = (cut || thin) && wB > 0.003 && lf < 1.75;
    const face = cut && wB > 0.003 && Z > DNUC.faceZ;
    return { f, lf, wS, wB, yp, cut, env, wE, wP, terr, face };
  };
  // the points drawn: [near pores (two copies each) | far pores | the territories and nucleoli]
  const _rg = [0, 0], range = w => {   // (one kept array: nothing allocated a frame)
    if (!mk.pts) { _rg[0] = _rg[1] = 0; return _rg; }
    const a = w.env ? (w.wP >= 0.999 ? 2 * NN : 0) : 2 * NP, b = w.terr ? mk.nPts : w.env ? 2 * NP : 0;
    _rg[0] = a; _rg[1] = Math.max(0, b - a); return _rg;
  };
  Object.assign(set, {
    L, Lkey, child, childKey: 'chromatin', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.5], detail: [0.5, 2.5], context: [1.2, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      if (!mk.T) { mk.T = dnucTerr(K); return true; }
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.env) return;
      const w = st(P.dz), s = w.f, pxu = divePxu(s);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.env.visible = w.env; dnucFade(mk.em, w.wB * w.wE); if (w.wB >= 0.999) mk.em.depthWrite = true;   // (as before the reach's fade: WP9)
      mk.em.uniforms.uPxu.value = pxu; mk.em.uniforms.uNf.value = s; mk.em.uniforms.uHs.value = divePxu(0.95) / 1.5;   // (the holes' cells: fixed in the zoom)
      const rg = range(w), a = rg[0], n = rg[1];
      mk.pts.visible = n > 0 && w.wB > 0.003; mk.pg.setDrawRange(a, n);
      mk.pm.uniforms.uW.value = w.wB; mk.pm.uniforms.uNear.value = 1 - w.wP;
      // (the clouds and nucleoli fade out over the last 0.3 decades before terr ends at lf 1.75: no pop, integrator WP9)
      mk.pm.uniforms.uPore.value = w.wE;
      mk.pm.uniforms.uTerr.value = w.terr ? 1 - diveSmooth01((w.lf - 1.45) / 0.3) : 0;
      mk.pores.visible = w.wP * w.wE > 0.003; dnucFade(mk.prm, w.wP * w.wE); mk.prm.depthWrite = true;   // (no change of look when the fade starts: WP9)
      mk.face.visible = w.face;
      if (w.face) { const u = mk.fm.uniforms; u.uK.value = 1 / s; u.uPxu.value = pxu; }
    },
    // the fraction of the view the nucleus covers: the ball (its centre off the focus), or once the envelope is out of
    // reach the cut disc
    cover(Z, view = 1) {
      const w = st(Z), c = Math.hypot(Fn[0], Fn[2]) * w.f;
      if (w.wB <= 0.003) return 0;
      if (w.env) return w.wB * diveDiscCover(c, w.f, view);
      return w.face ? diveDiscCover(c, Math.sqrt(Math.max(0, 1 - w.yp * w.yp)) * w.f, view) : 0;
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('nucleus')) || !mk.env) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.env) { draws++; tris += mk.eg.index.count / 3; }
      const n = range(w)[1];
      if (n > 0 && w.wB > 0.003) { draws++; points += n; }
      if (w.wP > 0.003) { draws++; tris += NN * mk.rg.index.count / 3; }
      if (w.face) { draws++; tris += 2; }
      return { draws, tris, points, segs: 0 };
    },
  });

  function makeAll(F) {
    const T = mk.T, R = K.rng(4071), i9 = DIVE_CHAIN.indexOf('nucleus');
    // ---------------------------------------------------------------------------------------- the envelope --
    mk.eg = new THREE.SphereGeometry(1, 48, 32).translate(-F[0], -F[1], -F[2]);
    mk.em = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uF: { value: new THREE.Vector3(...F) }, uPxu: { value: 1 }, uNf: { value: 1 }, uHs: { value: 1 } },
      vertexShader: `uniform vec3 uF; varying vec3 vN, vV, vX;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normalize(position + uF)); vV = -mv.xyz; vX = position; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uW, uPxu, uNf, uHs; varying vec3 vN, vV, vX;
${DIVE_OCTAVE}
void main() {
  // (it thins before it is cut: within DNUC_THIN[1] under the plane its outside is an opaque stipple, up to DNUC_THIN[0]
  // of it open, so the territories glow through first and no see-through layer is sorted; on a page and in the
  // headset's ball, not around you; the holes are cells of the envelope itself, uHs a unit, about 1.5 pixels at the
  // cut, so both eyes see the same holes and they move with the nucleus)
  ${DNUC_THIN[0] > 0 ? `if (uDSur < 0.5 && gl_FrontFacing) { float k = ${DNUC_THIN[0].toFixed(3)} * (1.0 - smoothstep(0.0, ${Math.max(DNUC_THIN[1], 1e-3).toFixed(3)}, (uPlane - vDiveP.y) / uNf));
    if (k > 0.0 && fract(sin(dot(floor(vX * uHs), vec3(12.9898, 78.233, 37.719))) * 43758.5453) < k) discard; }` : ''}
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-0.45, 0.6, 0.65));
  float g = 0.85 + 0.3 * diveOctave(vX, 0.1, uPxu);
  vec3 c;
  if (gl_FrontFacing) { float df = max(dot(n, l), 0.0), fr = pow(1.0 - abs(dot(n, v)), 2.5); c = vec3(0.50, 0.42, 0.78) * g * (0.36 + 0.7 * df) + vec3(0.75, 0.7, 1.0) * fr * 0.3; }
  else { float df = abs(dot(n, v)); c = vec3(0.30, 0.24, 0.42) * g * (0.45 + 0.4 * df); }
  gl_FragColor = vec4(c, uW);
}`,
      side: THREE.DoubleSide,
    });
    diveClip(mk.em, { shell: true });
    mk.env = new THREE.Mesh(mk.eg, mk.em);
    // --------------------------------------------------------------------------------- the pores, the clouds --
    // pores: a seeded, jittered Fibonacci sphere, sorted nearest the focus first; two copies each, just outside and just
    // inside the shell (each copy hidden by the shell from the other side), so they show from outside and from within
    const pw = ZF('pore_w') / 2 / (ZF('size_nucleus') / 2), PO = [];
    for (let i = 0; i < NP; i++) {
      const y = 1 - 2 * (i + 0.5) / NP, r = Math.sqrt(1 - y * y), a = i * 2.39996323 + 0.35 * (R() - 0.5);
      const p = [r * Math.cos(a), y + 0.004 * (R() - 0.5), r * Math.sin(a)], l = Math.hypot(...p);
      PO.push(p.map(x => x / l));
    }
    PO.sort((a, b) => Math.hypot(a[0] - Fn[0], a[1] - Fn[1], a[2] - Fn[2]) - Math.hypot(b[0] - Fn[0], b[1] - Fn[1], b[2] - Fn[2]));
    const tw = T.walks.reduce((s, w) => s + w.pts.length, 0), NNL = [900, 300];
    const NT = 2 * NP + tw + NNL[0] + NNL[1];
    mk.nPts = NT;
    const pg = mk.pg = K.pointsGeo(NT), PP = pg.attributes.position.array, PC = pg.attributes.aCol.array, PS = pg.attributes.aSize.array, PA = pg.attributes.aA.array;
    const PK = new Float32Array(NT);
    let o = 0;
    const put = (p, col, size, a, k) => { PP[3 * o] = p[0] - F[0]; PP[3 * o + 1] = p[1] - F[1]; PP[3 * o + 2] = p[2] - F[2]; PC[3 * o] = col[0]; PC[3 * o + 1] = col[1]; PC[3 * o + 2] = col[2]; PS[o] = size; PA[o] = a; PK[o] = k; o++; };
    const pc = [0.86, 0.82, 1.0];
    // (the inside copy's kind ends in .4: drawn at half strength in the lamina's tone)
    PO.forEach((p, i) => { for (const r of [1.0015, 0.996]) put(p.map(x => x * r), pc, 2 * pw, 1, (i < NN ? 2 : 1) + (r < 1 ? 0.4 : 0)); });
    // (chromosome 4 in DNUC.lit's amber, which DPAL.dnaWarm now names too: the paler amber read khaki under the ball's cool rim)
    const lit = K.rgb(DNUC.lit);
    for (const { c, pts } of T.walks) {
      // (a cool crowd, teal to violet in two lightnesses; chromosome 4 the one warm light, its other copy a dim amber)
      const h = 0.5 + ((c.i * 0.6180339) % 1) * 0.3, col = c.lit ? lit : c.name === '4' ? lit.map(x => x * 0.62) : dnucHue(h, c.i % 2 ? 0.5 : 0.4);
      for (const p of pts) { const b = 0.85 + 0.3 * R(); put(p, col.map(x => Math.min(1, x * b)), 0.018 * (0.8 + 0.4 * R()) * (c.lit ? 1.15 : 1), 1, c.lit ? 3 : 0); }
    }
    T.NUCL.forEach((nu, j) => {
      for (let k = 0; k < NNL[j]; k++) {
        const u = K.unit(R), r = nu.r * Math.cbrt(R());
        put([nu.c[0] + u[0] * r, nu.c[1] + u[1] * r, nu.c[2] + u[2] * r], [0.84, 0.74, 0.96].map(x => x * (0.8 + 0.3 * R())), 0.022 + 0.012 * R(), 1, 4);
      }
    });
    pg.setAttribute('aK', new THREE.BufferAttribute(PK, 1));
    pg.computeBoundingSphere();
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uNear: { value: 1 }, uTerr: { value: 1 }, uPore: { value: 1 }, uGrain: { value: new THREE.Color(...DNUC_GRAIN()) } },
      vertexShader: `uniform float uPx, uW, uNear, uTerr, uPore; attribute vec3 aCol; attribute float aSize, aA, aK; varying vec3 vC; varying float vA, vK, vPx, vDis;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aSize * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), a = aA * uW * min(1.0, px * px);
  if (aK > 1.5 && aK < 2.5) a *= uNear;
  if (aK > 0.5 && aK < 2.5) a *= uPore;
  // (a cloud crumbles into grain as its point grows past 35 to 90 pixels, and as the clouds end (uTerr): opaque, so no
  // see-through disc writes depth over another; all gone before they stop drawing)
  float dis = 0.0;
  if (aK < 0.5 || aK > 2.5) ${DX_CRUMBLE ? 'dis = max(smoothstep(35.0, 90.0, px), 1.0 - uTerr);' : 'a *= (1.0 - smoothstep(35.0, 90.0, px)) * uTerr;'}
  // (around you a cloud as big as the clear room's margin fades as its ball nears the room: nothing reaches your head)
  if (uDSur > 0.5) { vec3 cc = (uCI * modelMatrix * vec4(position, 1.0)).xyz; float r = 0.5 * aSize * length((uCI * modelMatrix)[0].xyz);
    a *= smoothstep(r, 2.0 * r, diveChD(cc));
    // (a point is a flat sprite facing the eye at its centre's depth: it comes as near as that depth, so it fades by it
    // too, from 1.5 to 1 times the clear ball's radius)
    float hw = uDHead.w * length((viewMatrix * uRootW)[0].xyz); a *= smoothstep(hw, 1.5 * hw, -mv.z); }
  vC = aCol; vA = a; vK = aK; vPx = px; vDis = dis; gl_PointSize = clamp(px, 1.0, 256.0);
  if (a < 0.004 || dis > 0.999) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fragmentShader: `uniform vec3 uGrain; varying vec3 vC; varying float vA, vK, vPx, vDis;
${DIVE_HAZE}
${DIVE_BALL}
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0; float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  vec3 col; const vec3 med = vec3(${DNUC_MED.join(', ')});
  if (vK > 0.5 && vK < 2.5) {
    // a pore: a ring of eight subunits (once it is a dozen pixels wide) round a dim channel with its plug, its rim melting
    // into the envelope; the inside copy at half strength in the lamina's tone
    float r = sqrt(r2), th = atan(c.y, c.x);
    float ring = smoothstep(0.40, 0.52, r) * (1.0 - smoothstep(0.86, 1.0, r));
    float lobes = 0.82 + 0.18 * cos(8.0 * th) * smoothstep(6.0, 14.0, vPx), plug = (1.0 - smoothstep(0.10, 0.20, r)) * smoothstep(8.0, 16.0, vPx);
    col = mix(vC * 0.5, vC, ring * lobes) + vC * 0.22 * plug;
    col = mix(col, vec3(0.50, 0.42, 0.78), smoothstep(0.86, 1.0, r));
    if (fract(vK) > 0.2) col = mix(vec3(0.30, 0.24, 0.42), col, 0.5);
  } else {
    // a cloud: soft light, its limb melting into the nucleoplasm, so neighbours merge
    bool lit = vK > 2.5 && vK < 3.5;
    col = diveBall(c, r2, vC, vPx, med, lit ? 0.0 : 0.45, vDiveP);
    col = mix(col, med, 0.4 * smoothstep(0.3, 1.0, r2));
    if (lit) col += vC * 0.16;   // (chromosome 4: a light of its own, the one warm light in the crowd)
    if (vDis > 0.0) {
      // crumbling: bead-sized grains (a sixth of the point), the gaps between them open first, then grains drop out;
      // chromosome 4's turn to the chromatin's grain colour
      vec2 g = c * 3.2; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g);   // (alternate rows staggered: no square lattice)
      float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(h * 91.7 + 0.37);
      float o = smoothstep(0.0, 0.35, vDis); vec2 jo = 0.8 * o * (vec2(h, h2) - 0.5);
      float rr = min(mix(0.78, 0.36 + 0.12 * h2, o), mix(0.78, 0.54 - max(abs(jo.x), abs(jo.y)), o));
      vec2 q = fract(g) - 0.5 - jo;   // (each grain well off its cell's middle, and smaller as it nears the cell's side: no grid)
      if (dot(q, q) > rr * rr || h + 0.35 * (1.0 - r2) < 1.75 * (vDis - 0.2)) discard;   // (the rim's grains go first)
      // (each grain its own small lit ball, so the cloud becomes a heap of beads, not a dotted sphere)
      vec2 gq = q / rr; vec3 gn = vec3(gq.x, -gq.y, sqrt(max(0.0, 1.0 - dot(gq, gq))));
      vec3 gc = (lit ? mix(vC, uGrain, smoothstep(0.6, 1.0, vDis)) : vC) * (0.5 + 0.62 * max(dot(gn, normalize(vec3(-0.45, 0.6, 0.65))), 0.0));
      col = mix(col, gc, o);
    }
  }
  gl_FragColor = vec4(col, vA);
}`,
      transparent: true,
    });
    diveClip(mk.pm);
    mk.pts = new THREE.Points(pg, mk.pm);
    // -------------------------------------------------------------------- the near pores in 3D (eightfold rings) --
    // (sunk by half its tube's radius, so seen from inside, as the nucleus is once cut, the whole ring shows above the
    // lamina, not a C; its eight corners lit as the eight subunits)
    mk.rg = new THREE.TorusGeometry(0.33 * 2 * pw, 0.17 * 2 * pw, 5, 8).translate(0, 0, -0.5 * 0.17 * 2 * pw);
    mk.prm = dnucLit(K, set, { color: '#d9d0ff', inst: true, side: THREE.DoubleSide, self: 0.12, rimK: 0.4, frag: 'base *= 0.86 + 0.2 * cos(8.0 * atan(vL.y, vL.x));' });
    mk.pores = new THREE.InstancedMesh(mk.rg, mk.prm, NN);
    const M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), V = new THREE.Vector3(), Zv = new THREE.Vector3(0, 0, 1), S1 = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < NN; i++) {
      const p = PO[i];
      Qt.setFromUnitVectors(Zv, V.set(p[0], p[1], p[2]));
      M.compose(new THREE.Vector3(p[0] - F[0], p[1] - F[1], p[2] - F[2]), Qt, S1);
      mk.pores.setMatrixAt(i, M);
    }
    mk.pores.instanceMatrix.needsUpdate = true;
    // ------------------------------------------------------------------------------------------- the cut face --
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.nucleus).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: Object.assign(dnucFaceU(THREE, T), { uQi: { value: qi }, uK: { value: 1 }, uPxu: { value: 1 } }),
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxu; varying vec3 vP;
${DIVE_OCTAVE}
${DNUC_FACE}
${DIVE_FACE_F}
void main() { if ((uDSur < 0.5 && dot(vP.xz, vP.xz) > uCoreR * uCoreR) || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); vec4 c = dnucFace(uQi * vP * uK, uPxu); if (c.a < 0.5) discard; gl_FragColor = vec4(diveFaceFog(c.rgb, vP), 1.0); }`,
      side: THREE.DoubleSide, depthWrite: false,
    });
    Object.assign(mk.fm.uniforms, DIVE.u);
    mk.face = new THREE.Mesh(fg, mk.fm);
    mk.speck = dnucSpeck(K, set, 'nucleus', [-F[0], -F[1], -F[2]], 2);
    set.mats.push(mk.em, mk.pm, mk.fm);
    mk.env.renderOrder = 10 + 3 * i9; mk.face.renderOrder = 11 + 3 * i9; mk.pts.renderOrder = mk.pores.renderOrder = mk.speck.obj.renderOrder = 12 + 3 * i9;
    for (const ob of [mk.env, mk.pts, mk.pores, mk.face]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.env, mk.face, mk.pts, mk.pores, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.eg, pg, mk.rg, fg];
  }
  return set;
};
// the cut face's shared uniforms (both cut faces: the same values, so they agree)
function dnucFaceU(THREE, T) {
  const n = T.NUCL[0];
  return { uFn: { value: new THREE.Vector3(...DNUC.Fn) }, uNc: { value: new THREE.Vector3(...n.c) }, uNr: { value: n.r }, uGap: { value: ZF('envelope_gap') / (ZF('size_nucleus') / 2) } };
}
// a muted colour of hue h (0..1, kept off chromosome 4's orange), lightness l
function dnucHue(h, l) {
  const s = 0.36, f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}

// Chromatin (WP7; src/SPEC.md sections 2 to 5, band 11 "Chromatin"; band 10 sees its grain grow). A SKETCH, not data:
// chromosome 4's walk (sets/nucleus.js, dnucTerr) refined near the focus into a disordered chain of nucleosomes (beads
// FACTS nuc_w across, about 13 nm apart), each walk point a loop domain the chain winds about before it moves to the next
// (loops: Rao et al. 2014), not the tidy 30 nm coil of old textbooks (Ou et al. 2017). The chain passes through the -1
// nucleosome, the bare promoter and the +1 nucleosome of the albumin gene (dnucPath: drawn by the helix level once they
// are a few pixels; here only before that, and the bare stretch as a thread), and keeps clear of them and of a chimney
// over the focus, so the reading is seen from above.
//   Tiers by screen size: the speck; then every bead as a shaded point (its alpha its area under a pixel) and the linker
// as hairlines (alpha their true width under a pixel); from f = 1 the nearest DNUC.NM beads as 3D nucleosomes (a core
// with the DNA's left-handed gyres painted on) joined by 3D linkers, the points fading where they come; from Z
// DNUC.faceZ the cut face, the nucleoplasm, as the nucleus's own (DNUC_FACE), which it then replaces.
//   Frame: one unit is size_chromatin_view / 2 (125 nm), axes the content's, the origin DNUC.fy units under the focus.
// Child: the helix level, its centre DNUC.fy of its units under the focus.
// Illustrative: the chain, its loops and spacing, the beads' turns, the colours, the clear chimney.

// The look's switches (one line each): DX_SPOOL the nucleosome's shaped spool (bevel, lobed faces, the DNA as a raised
// cord: normals bent in the fragment from the screen derivatives); DX_STIPPLE the beads' hand-over to 3D nucleosomes as an
// opaque dissolve over DX_MW decades (false: the old see-through cross-fade over DIVE_TIER.blend)
// (DX_SPOOL and DX_MW also read through the bench, dxAb in dive.js: dive.spool, dive.mw)
const DX_SPOOL = true, DX_STIPPLE = true, DX_MW = 0.12;
// the thread's one colour from the grain to the helix (the bead points pass from the territory's tan to it as they grow)
const DX_DNA = DPAL.dna;

SETS.chromatin = function (K) {
  const { THREE } = K, set = K.newSet('chromatin'), Lkey = DIVE_LKEY.chromatin, L = ZL(Lkey), U = dnucU('chromatin');
  const kh = Math.pow(10, ZL(DIVE_LKEY.helix) - L), fy = DNUC.fy;
  const child = { at: [0, fy - fy * kh, 0], q: [0, 0, 0, 1] };
  const mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    const wS = diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB = diveTier(f, -1.7, null);
    // (the 3D nucleosomes: their own short ramp, centred where the tier's blend was, unless DX_STIPPLE is off)
    const mw = dxAb('mw', DX_MW);   // (dxAb: the bench's dive.mw, the dissolve's width in decades)
    const wM = DX_STIPPLE ? (x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)))((Math.log10(f) - 0.15 + mw / 2) / mw) : diveTier(f, 0, null);
    // the helix level's own nucleosomes (the -1 and +1) take over these two beads once they are a few pixels
    const hx = diveTier(Math.pow(10, ZL(DIVE_LKEY.helix) - Z), -2.0, null) >= 0.5;
    const face = Z <= DNUC.faceZ;
    return { f, lf, wS, wB, wM, hx, face };
  };
  // what draws at a state: beads within the view's reach (rank order), the 3D ones, their links, the points' range
  const parts = w => {
    if (!mk.D) return null;
    const reach = 0.9 * DIVE.lim / w.f, n = dnucUnder(mk.D, reach);
    const m = w.wM > 0.003 ? Math.max(0, Math.min(DNUC.NM, n - 2)) : 0;
    const l = m ? dnucUnder(mk.LR, 2 + m) : 0;
    const a = Math.max(w.hx ? 2 : 0, w.wM >= 0.999 ? 2 + m : 0);
    // hairlines: the bare stretch's, then the links whose both beads are within reach (at most DNUC.NL)
    const lb = mk.nBare + dnucUnder(mk.LLR, Math.min(n, DNUC.NL)), la = w.hx ? mk.nBare : 0;
    const q = _pq; q.n = n; q.m = m; q.l = l; q.a = a; q.pn = Math.max(0, n - a); q.la = 2 * la; q.lc = 2 * (lb - la);
    return q;   // (one kept object: nothing allocated a frame)
  }, _pq = { n: 0, m: 0, l: 0, a: 0, pn: 0, la: 0, lc: 0 };
  Object.assign(set, {
    L, Lkey, child, childKey: 'helix', params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-1.7, 0.3], detail: [0, 2.5], context: [1.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      if (!mk.B) { mk.B = dnucChain(K); if (!mk.B) return true; }
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.pg) return;
      const w = st(P.dz), s = w.f, q = parts(w);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.pts.visible = w.wB > 0.003 && q.pn > 0; mk.pg.setDrawRange(q.a, q.pn);
      const u = mk.pm.uniforms; u.uW.value = w.wB; u.uMR.value = 2 + q.m; u.uMW.value = 1 - w.wM;
      mk.lines.visible = w.wB > 0.003 && q.lc > 0; mk.lg.setDrawRange(q.la, q.lc); mk.lm.uniforms.uW.value = w.wB;
      mk.beads.visible = q.m > 0; mk.beads.count = q.m;
      mk.links.visible = q.l > 0; mk.links.count = q.l;
      // (opaque throughout: a dissolve in the model's own grain, the ball showing through its holes; no see-through stage)
      if (DX_STIPPLE) { mk.st.value = w.wM >= 0.999 ? 2 : w.wM; } else { dnucFade(mk.bm, w.wM); dnucFade(mk.km, w.wM); }
      mk.face.visible = w.face;
      if (w.face) { const c = mk.fm.uniforms; c.uK.value = 1 / s; c.uPxu.value = divePxu(s); }
    },
    // the fraction of the view it covers: the cut face (all of it), or the grain's ball, about two thirds filled
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.face) return 1;
      return w.wB * 0.65 * diveDiscCover(0, DNUC.Rb / U * w.f, view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('chromatin')) || !mk.pg) return { draws: 0, tris: 0, points: 0, segs: 0 };
      const q = parts(w);
      let draws = 0, tris = 0, points = 0, segs = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003 && q.pn > 0) { draws++; points += q.pn; }
      if (w.wB > 0.003 && q.lc > 0) { draws++; segs += q.lc / 2; }
      if (q.m > 0) { draws++; tris += q.m * mk.bg.index.count / 3; }
      if (q.l > 0) { draws++; tris += q.l * mk.kg.index.count / 3; }
      if (w.face) { draws++; tris += 2; }
      return { draws, tris, points, segs };
    },
  });

  function makeAll(F) {
    const B = mk.B, i10 = DIVE_CHAIN.indexOf('chromatin'), nb = B.P.length / 3;
    // (positions: metres from the focus over U are already x - F: the focus is the origin as drawn)
    const lit = K.rgb(DNUC.lit), core = K.rgb(DNUC.core), dna = K.rgb(DX_DNA), warm = K.rgb(DPAL.dnaWarm), R = K.rng(6602);
    mk.st = { value: 2 };   // (the dissolve's threshold, shared by the 3D beads and links: 2 = whole)
    // a bead's two looks: far, the territory's tan (what cream DNA on a lilac core averages to); near, as it grows to a
    // nucleosome, the thread's cream warmed well by DPAL.dnaWarm with a little of its core (DNUC_GRAIN: the same mix; a
    // peach that the cool rim and the haze leave warm, not pewter)
    const tan = [0, 1, 2].map(c => 0.62 * lit[c] + 0.38 * core[c]), near = [0, 1, 2].map(c => 0.35 * dna[c] + 0.50 * warm[c] + 0.15 * core[c]);
    // ------------------------------------------------------------------------------- the beads as points --
    mk.pg = K.pointsGeo(nb);
    const PP = mk.pg.attributes.position.array, PC = mk.pg.attributes.aCol.array, PS = mk.pg.attributes.aSize.array, PR = new Float32Array(nb);
    const bs = ZF('nuc_w') / U;
    for (let i = 0; i < nb; i++) {
      PP[3 * i] = B.P[3 * i] / U; PP[3 * i + 1] = B.P[3 * i + 1] / U; PP[3 * i + 2] = B.P[3 * i + 2] / U;
      const b = 0.88 + 0.22 * R();
      for (let c = 0; c < 3; c++) PC[3 * i + c] = Math.min(1, tan[c] * b);
      PS[i] = bs; PR[i] = i;
    }
    mk.pg.setAttribute('aR', new THREE.BufferAttribute(PR, 1));
    // the beads' distances from the focus in rank order (units), kept rising (the two specials first), for the reach
    mk.D = new Float64Array(nb);
    for (let i = 0; i < nb; i++) mk.D[i] = Math.max(i ? mk.D[i - 1] : 0, Math.hypot(PP[3 * i], PP[3 * i + 1], PP[3 * i + 2]));
    mk.pg.computeBoundingSphere();
    mk.pm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uMR: { value: 0 }, uMW: { value: 1 }, uRb: { value: DNUC.Rb / U },
        uNear: { value: new THREE.Color(...near) }, uTanG: { value: tan[1] } },
      vertexShader: `uniform float uPx, uW, uMR, uMW, uRb, uTanG; uniform vec3 uNear; attribute vec3 aCol; attribute float aSize, aR; varying vec3 vC; varying float vA, vPx;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = aSize * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6), a = uW * min(1.0, px * px);
  if (aR >= 2.0 && aR < uMR) a *= uMW;   // (where the 3D nucleosomes come)
  a *= 1.0 - smoothstep(0.6 * uRb, uRb, length(position));   // (the grain's ball has no edge: it thins out)
  // (on a page and in a ball a crowd tapers over the last 0.06 view units under the section plane: no ruled edge)
  if (uDSur < 0.5) { float tp = smoothstep(0.0, 0.06, uPlane - diveCP(position).y); a *= tp; px *= 0.55 + 0.45 * tp; }
  // (tan far, the thread's cream on its core as the bead grows from 6 to 20 pixels)
  vC = mix(aCol, uNear * (aCol.g / uTanG), smoothstep(6.0, 20.0, px)); vA = a; vPx = px; gl_PointSize = clamp(px, 1.0, 400.0);
  if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
      // (a lit ball with a cool rim, hazed towards the nucleoplasm with depth, its limb softened by colour)
      fragmentShader: `varying vec3 vC; varying float vA, vPx;
${DIVE_HAZE}
${DIVE_BALL}
void main() {
  vec2 c = (gl_PointCoord - 0.5) * 2.0; float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float band = smoothstep(0.55, 0.75, sqrt(r2));
  gl_FragColor = vec4(diveBall(c, r2, vC * (1.0 - 0.16 * band), vPx, ${dpalV3(DPAL.nucleoplasm)}, 0.25, vDiveP), vA);
}`,
      transparent: true,
    });
    diveClip(mk.pm);
    mk.pts = new THREE.Points(mk.pg, mk.pm);
    // ----------------------------------------------------------------------- the linker as hairlines --
    const S = B.S, nSeg = mk.nSeg = S.length / 6;
    mk.nBare = B.nBare; mk.LLR = Float64Array.from(B.LLR);
    mk.lg = K.linesGeo(nSeg);
    const LP = mk.lg.attributes.position.array, LC = mk.lg.attributes.aCol.array;
    for (let i = 0; i < S.length; i++) LP[i] = S[i] / U;
    for (let i = 0; i < nSeg * 2; i++) { LC[3 * i] = dna[0] * 0.9; LC[3 * i + 1] = dna[1] * 0.88; LC[3 * i + 2] = dna[2] * 0.86; }
    mk.lg.computeBoundingSphere();
    mk.lm = new THREE.ShaderMaterial({
      uniforms: { uPx: K.U.uPx, uW: { value: 1 }, uD: { value: ZF('size_helix') / U } },
      vertexShader: `uniform float uPx, uW, uD; attribute vec3 aCol; varying vec3 vC; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float px = uD * uPx * projectionMatrix[1][1] / max(-mv.z, 1e-6); vA = uW * clamp(px, 0.0, 1.0); vC = aCol; }`,
      fragmentShader: `varying vec3 vC; varying float vA;
void main() { if (vA < 0.004) discard; gl_FragColor = vec4(vC, vA); }`,
      transparent: true, depthWrite: false,
    });
    diveClip(mk.lm);
    mk.lines = new THREE.LineSegments(mk.lg, mk.lm);
    // --------------------------------------------------------------- the nearest beads in 3D, and their links --
    const NM = Math.min(DNUC.NM, Math.max(0, nb - 2));
    mk.bg = new THREE.CylinderGeometry(bs / 2, bs / 2, ZF('nuc_h') / U, 14, 1);
    mk.bm = dnucNucMat(K, set, bs / 2, ZF('nuc_h') / U, true, mk.st);
    mk.beads = new THREE.InstancedMesh(mk.bg, mk.bm, Math.max(1, NM));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), One = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
    // each bead's axis from the chain (build time): across the plane of its two links, a little tilted, so the DNA enters
    // and leaves at the rim in the plane of the disc, as it does round a histone octamer
    const v3 = K.v3, at = j => [PP[3 * j], PP[3 * j + 1], PP[3 * j + 2]], nbr = new Map(), AX = [];
    for (const [a, b] of B.links) { (nbr.get(a) || nbr.set(a, []).get(a)).push(b); (nbr.get(b) || nbr.set(b, []).get(b)).push(a); }
    for (let i = 0; i < NM; i++) {
      const j = i + 2, p = at(j), nb2 = nbr.get(j) || [];
      let ax = null;
      if (nb2.length >= 2) { const c = v3.cross(v3.sub(p, at(nb2[0])), v3.sub(at(nb2[1]), p)); if (v3.len(c) > 1e-9 * v3.len(p) + 1e-30) ax = v3.norm(c); }
      if (!ax && nb2.length) { const d = v3.norm(v3.sub(at(nb2[0]), p)); ax = v3.norm(v3.cross(d, K.unit(R))); }
      ax = v3.norm(v3.add(ax || K.unit(R), v3.mul(K.unit(R), 0.25)));
      AX[j] = ax;
      Q.setFromUnitVectors(Y, V.set(...ax));
      M.compose(new THREE.Vector3(...p), Q, One);
      mk.beads.setMatrixAt(i, M);
      const b = 0.9 + 0.2 * R(); mk.beads.setColorAt(i, C.setRGB(b, b, b));
    }
    mk.beads.instanceMatrix.needsUpdate = true; if (mk.beads.instanceColor) mk.beads.instanceColor.needsUpdate = true;
    // links between consecutive 3D beads, sorted by the larger rank of their two ends (mk.LR: so `count` draws exactly
    // the links whose both beads draw)
    const LK = B.links.filter(([a, b]) => a >= 2 && b >= 2 && a < 2 + NM && b < 2 + NM).map(([a, b]) => [a, b, Math.max(a, b)]).sort((x, y) => x[2] - y[2]);
    mk.LR = Float64Array.from(LK.map(x => x[2] + 0.5));
    mk.kg = new THREE.CylinderGeometry(ZF('size_helix') / U / 2, ZF('size_helix') / U / 2, 1, 6, 1, true);
    mk.km = dnucLit(K, set, Object.assign({ color: DX_DNA, inst: true, rimK: 0.30, haze: 0.4 }, DX_STIPPLE ? dnucStipple(mk.st, 'vec3(940.0, 22.0, 940.0)', 'vL.y + 0.5') : {}));
    mk.links = new THREE.InstancedMesh(mk.kg, mk.km, Math.max(1, LK.length));
    // (a link leaves its first bead at the rim, high on the wrap, and enters the next low on it: from the DNA's centre
    // line, bs / 2 - the helix's radius from the axis, toward the other bead across its axis; links run in chain order)
    const rw = bs / 2 - ZF('size_helix') / U / 2, hw = 0.3 * ZF('nuc_h') / U;
    const rim = (j, o, sg) => { const p = at(j), ax = AX[j]; if (!ax) return p; let d = v3.sub(at(o), p); d = v3.sub(d, v3.mul(ax, v3.dot(d, ax))); return v3.add(v3.add(p, v3.mul(v3.norm(d), rw)), v3.mul(ax, sg * hw)); };
    LK.forEach(([a, b], i) => {
      const ea = rim(a, b, 1), eb = rim(b, a, -1);
      const pa = new THREE.Vector3(...ea), pb = new THREE.Vector3(...eb), d = pb.clone().sub(pa), l = Math.max(d.length(), 1e-9);
      Q.setFromUnitVectors(Y, l > 1e-9 ? d.normalize() : V.set(...AX[a]));
      M.compose(pa.add(pb).multiplyScalar(0.5), Q, new THREE.Vector3(1, l, 1));
      mk.links.setMatrixAt(i, M);
    });
    mk.links.instanceMatrix.needsUpdate = true;
    // ---------------------------------------------------------------------------------------- the cut face --
    const qi = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion(...DIVE.Q.chromatin).invert()));
    const fg = new THREE.PlaneGeometry(12, 12, 1, 1).rotateX(-Math.PI / 2);
    mk.fm = new THREE.ShaderMaterial({
      uniforms: Object.assign(dnucFaceU(THREE, dnucTerr(K)), { uQi: { value: qi }, uK: { value: 1 }, uPxu: { value: 1 }, uKn: { value: U / dnucU('nucleus') } }),
      vertexShader: `uniform mat4 uRootW; uniform float uPlane; varying vec3 vP;
${DIVE_FACE_V}
void main() { vP = diveFaceP(position); gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(vP, 1.0); }`,
      fragmentShader: `uniform mat3 uQi; uniform float uK, uPxu, uKn; varying vec3 vP;
${DIVE_OCTAVE}
${DNUC_FACE}
${DIVE_FACE_F}
void main() { if ((uDSur < 0.5 && dot(vP.xz, vP.xz) > uCoreR * uCoreR) || diveFaceCut(vP)) discard; diveOctK = diveFarK(vP); vec4 c = dnucFace(uQi * vP * uK * uKn, uPxu / uKn); gl_FragColor = vec4(diveFaceFog(c.rgb, vP), 1.0); }`,
      side: THREE.DoubleSide, depthWrite: false,
    });
    Object.assign(mk.fm.uniforms, DIVE.u);
    mk.face = new THREE.Mesh(fg, mk.fm);
    mk.speck = dnucSpeck(K, set, 'chromatin', [0, -DNUC.fy, 0], 2);
    set.mats.push(mk.pm, mk.lm, mk.fm);
    mk.face.renderOrder = 11 + 3 * i10;
    mk.lines.renderOrder = mk.pts.renderOrder = mk.beads.renderOrder = mk.links.renderOrder = mk.speck.obj.renderOrder = 12 + 3 * i10;
    for (const ob of [mk.pts, mk.lines, mk.beads, mk.links, mk.face]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.face, mk.lines, mk.pts, mk.beads, mk.links, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.pg, mk.lg, mk.bg, mk.kg, fg];
  }
  return set;
};
// a nucleosome's look (the chromatin's 3D beads; the helix's cores with paint false): a spool. The faces are the histone
// octamer, four soft lobes a face round a shallow dimple; the rims are bevelled; with paint, the DNA's nuc_turns
// left-handed gyres (the helix's width) wound on the side as a raised cream cord with a lilac groove between turns, the
// instance's colour its brightness. The normal is bent in the bead's own frame and carried into view space by the model
// view times the instance (a rotation and a scale), two of its columns passed from the vertex stage (dnucLit's axes):
// the frame-time round of 3 December 2026 measured the earlier way, the screen derivatives of the model and view
// positions in every pixel, at 0.42 ms a frame more in the chromatin band, the same picture but for a few silhouette
// pixels (DX_SPOOL off: the old painted cylinder). st: the dissolve's shared uniform.
function dnucNucMat(K, set, r, h, paint, st, xo) {
  const t = ZF('nuc_turns'), f6 = x => x.toFixed(6), dna = K.rgb(DX_DNA);
  const spool = `vec3 dxM = vL; float dxRad = length(dxM.xz) / ${f6(r)}, dxY = dxM.y / ${f6(h / 2)}, dxTh = atan(dxM.z, dxM.x);
  vec3 dxEr = vec3(dxM.x, 0.0, dxM.z) / max(length(dxM.xz), 1e-12), dxEt = vec3(-dxEr.z, 0.0, dxEr.x), dxEy = vec3(0.0, dxY < 0.0 ? -1.0 : 1.0, 0.0), dxN;
  if (abs(dxY) > 0.995) {
    float lb = smoothstep(0.15, 0.6, dxRad);
    dxN = dxEy + dxEr * (0.22 * dxRad + 1.5 * smoothstep(0.8, 1.0, dxRad)) + dxEt * (0.22 * sin(4.0 * dxTh) * lb);
    base = uCore * (0.82 + 0.12 * cos(4.0 * dxTh) * lb - 0.12 * (1.0 - smoothstep(0.0, 0.32, dxRad)));
  } else {
    ${paint ? `float ph = (dxY * 0.5 + 0.5) * ${t.toFixed(3)} + dxTh / 6.2831853, k = fract(ph);
    float g = smoothstep(0.03, 0.15, k) * (1.0 - smoothstep(0.85, 0.97, k));
    dxN = dxEr + vec3(0.0, (k - 0.5) * 2.2 * g, 0.0) + dxEy * (0.9 * smoothstep(0.82, 1.0, abs(dxY)));
    base = mix(uCore * 0.46, uDna * (0.80 + 0.20 * (1.0 - abs(2.0 * k - 1.0))), g) * vC;`
    : `dxN = dxEr + dxEy * (0.9 * smoothstep(0.82, 1.0, abs(dxY)));
    base = uCore * 0.86;`}
  }
  n = normalize(mat3(vAx, vAy, cross(vAx, vAy)) * dxN);
  if (dot(n, v) < 0.0) n = -n;`;
  const old = paint ? `float side = step(${f6(0.97 * r)}, length(vL.xz));
  float ph = (vL.y / ${f6(h)} + 0.5) * ${t.toFixed(3)} + atan(vL.z, vL.x) / 6.2831853, k = fract(ph);
  float g = smoothstep(0.0, 0.14, k) * (1.0 - smoothstep(0.86, 1.0, k));
  base = side > 0.5 ? mix(uCore * 0.5, uDna, g) * vC : uCore * 0.9;` : 'base = uCore;';
  const sp = st && DX_STIPPLE ? dnucStipple(st, `vec3(${f6(10 / r)})`, `0.5 + dot(vL, vec3(0.55, 0.6, 0.58)) / ${f6(2 * (0.8 * r + 0.3 * h))}`) : null;   // (a spool builds up across an oblique plane, so no face (a cap) comes in all at once; its edge ragged by cells a tenth of the radius)
  const m = dnucLit(K, set, Object.assign({
    color: '#ffffff', inst: true, rimK: 0.38, haze: 0.4, self: 0.06,
    fhead: `uniform vec3 uCore, uDna;${sp ? sp.fhead : ''}`,
    uniforms: Object.assign({ uCore: { value: new K.THREE.Color(...K.rgb(DNUC.core)) }, uDna: { value: new K.THREE.Color(...dna) } }, sp ? sp.uniforms : {}),
    frag: (sp ? sp.frag + '\n  ' : '') + (DX_SPOOL ? spool : old), axes: DX_SPOOL,
  }, xo || {}));
  // (the bench's switch dive.spool, dive.js dxAb, 3 December 2026: false swaps the spool's shading for the old painted
  // cylinder; the axes stay passed, unused)
  if (DX_SPOOL) { const sw = [[false, spool, old, 'spool']]; dxReg(m, () => { sw[0][0] = !dxAb('spool', true); return sw; }); }
  return m;
}
// the 3D beads' and links' dissolve (opaque: a fragment goes when the hash of its cell in the model's own frame, k cells
// a unit, is over the shared threshold st; 2 keeps all). With wipe (a 0 to 1 expression along the model) it builds up
// along it instead, the hash only raggeding its edge: a pixel-fine hash read as static on the spools in a still (the fix
// round of 3 December 2026), a wipe as a spool and a link growing
function dnucStipple(st, k, wipe) {
  return {
    fhead: ' uniform float uSt; float dxHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    uniforms: { uSt: st },
    frag: wipe ? `if (uSt < 1.5 && 0.9 * clamp(${wipe}, 0.0, 1.0) + 0.1 * dxHash(floor(vL * ${k})) > uSt) discard;`
      : `if (uSt < 1.5 && dxHash(floor(vL * ${k})) > uSt) discard;`,
  };
}

// ----------------------------------------------------------------------------------------------- the chain --
// Chromosome 4's walk near the focus refined into beads (metres from the focus, content axes): from the +1 nucleosome's
// stub forward, and from the -1's back, a walk of steps about 13 nm, winding about each walk point in turn (a domain of
// about 90 nm) before moving to the next; steps that would enter the cleared zone or leave the nucleus are tried again.
// The domains' bead count is DNUC.dom (about DNUC.NB then fall within DNUC.Rb). Kept: the beads within DNUC.Rb, at most DNUC.NB, sorted by distance (ranks 0 and 1: the -1 and +1 nucleosomes).
// Returns { P (Float64, 3 a bead), S (line segments, the bare stretch's first: nBare), links ([rank, rank]) }.
function dnucChain(K) {
  if (DNUC.chain) return DNUC.chain;
  const T = dnucTerr(K), Pth = dnucPath(), v3 = K.v3, Un = dnucU('nucleus'), Fn = DNUC.Fn, Rb = DNUC.Rb;
  const toM = p => [(p[0] - Fn[0]) * Un, (p[1] - Fn[1]) * Un, (p[2] - Fn[2]) * Un];
  const W = T.w4.map(toM), j0 = T.j4;
  const inside = p => Math.hypot(p[0] / Un + Fn[0], p[1] / Un + Fn[1], p[2] / Un + Fn[2]) < 0.975;
  // one half of the chain, resumable: run(h, n) takes at most n more steps (a load step stays short)
  const M = DNUC.dom;
  const half = (dir, seed) => { const t0 = dir > 0 ? Pth.t1 : Pth.t0.map(x => -x), p = v3.add(dir > 0 ? Pth.x1 : Pth.x0, v3.mul(t0, 7e-9)); return { dir, R: K.rng(seed), out: [p], p, d: t0.slice(), j: j0 + dir, k: 0, m: 0, done: false }; };
  const run = (h, n) => {
    while (!h.done && n > 0) {
      const v = W[h.j];
      if (h.j < 0 || h.j >= W.length || h.k >= 12 || v3.len(v) > 6e-7) { h.done = true; break; }
      const Mk = v3.len(v) > Rb + 9e-8 ? Math.ceil(M / 8) : M;   // (a far domain's beads are dropped: only travel there)
      if (h.m >= Mk) { h.j += h.dir; h.k++; h.m = 0; continue; }
      h.m++; n--;
      const R = h.R;
      let ok = false, q = null, nd = null;
      for (let tr = 0; tr < 10 && !ok; tr++) {
        const dv = v3.sub(v, h.p), l = v3.len(dv), pull = 0.9 * Math.min(1.5, Math.max(0, (l - 6e-8) / 6e-8));
        nd = v3.norm(v3.add(v3.add(v3.mul(h.d, tr ? 0.3 : 0.6), v3.mul(K.unit(R), 0.75)), v3.mul(dv, pull / (l || 1))));
        q = v3.add(h.p, v3.mul(nd, 1.3e-8 * (0.85 + 0.3 * R())));
        if (Pth.clear(q, 9.5e-9) && inside(q)) ok = true;
      }
      if (!ok) { h.d = K.unit(R); continue; }
      h.p = q; h.d = nd; h.out.push(q);
    }
    return h.done;
  };
  const C0 = DNUC.cs || (DNUC.cs = { f: half(1, 6600), b: half(-1, 6601) });
  if (!run(C0.f, 6000) || !run(C0.b, 6000 - 0)) return null;
  const c = { f: C0.f.out, b: C0.b.out };
  // the specials first: the -1 and +1 nucleosomes' centres
  const chain = c.b.slice().reverse().map(p => ({ p })).concat([{ p: Pth.N0.C, sp: 0 }, { p: Pth.N1.C, sp: 1 }], c.f.map(p => ({ p })));
  const kept = chain.filter(e => e.sp !== undefined || v3.len(e.p) < Rb);
  const others = kept.filter(e => e.sp === undefined).sort((a, b) => v3.len(a.p) - v3.len(b.p)).slice(0, DNUC.NB - 2);
  const order = [kept.find(e => e.sp === 0), kept.find(e => e.sp === 1)].concat(others);
  order.forEach((e, i) => { e.rank = i; });
  const P = new Float64Array(order.length * 3);
  order.forEach((e, i) => { P[3 * i] = e.p[0]; P[3 * i + 1] = e.p[1]; P[3 * i + 2] = e.p[2]; });
  // segments: the bare stretch first (-1's centre, the promoter every 10 letters, +1's centre), then the chain's links
  // between consecutive kept beads (not across the two specials: the bare stretch is that link)
  const S = [], seg = (a, b) => S.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  const [S0, S1] = DNUC.bare;
  let prev = Pth.N0.C;
  for (let s = S0; s <= S1; s += 10) { const q = Pth.at(s).p; seg(prev, q); prev = q; }
  seg(prev, Pth.N1.C);
  const nBare = S.length / 6, links = [];
  for (let i = 1; i < chain.length; i++) {
    const a = chain[i - 1], b = chain[i];
    if (a.rank === undefined || b.rank === undefined || (a.sp === 0 && b.sp === 1)) continue;
    links.push([a.rank, b.rank, a.p, b.p]);
  }
  // the links in the order of their farther bead's rank (so a draw count takes exactly those within reach)
  links.sort((x, y) => Math.max(x[0], x[1]) - Math.max(y[0], y[1]));
  for (const k of links) seg(k[2], k[3]);
  const LLR = links.map(k => Math.max(k[0], k[1]) + 0.5);
  DNUC.chain = { P, S, nBare, links: links.map(k => [k[0], k[1]]), LLR, M, n: c.f.length + c.b.length };
  return DNUC.chain;
}

// The double helix (WP7; src/SPEC.md sections 2 to 5, band 12 "The double helix"; band 11 sees it as the chromatin's
// thread). The start of the albumin gene (ALB_EXONS, the reference genome: no variant or patient sequence): the bare
// promoter through the focus (the base pair at ALB_EXONS.seq.focus, the transcription start), the -1 and +1 nucleosomes
// (dnucPath: FACTS nuc_bp letters in nuc_turns left-handed turns about a protein core), and a stub of linker past each.
//   Tiers by screen size: the speck; then the DNA as one tube FACTS size_helix across with its double helix painted on
// (FACTS dna_bp_turn letters a turn, the two backbones, the major and minor grooves in the ratio of groove_major to
// groove_minor, each base pair's two halves coloured by its letters where ALB_EXONS.seq has them, grey beyond) and the
// two nucleosomes' cores; from f = 10^-0.2 (band 12) the double helix in 3D within DNUC.detail letters of the focus (two
// backbones, rungs in two halves coloured by their letters), the painted tube there fading as it comes. Both take their
// turn from the same parallel-transported frames (dnucPath().FR), so the paint and the 3D agree.
//   Frame: one unit is size_helix_view / 2 (about 6.3 nm), axes the content's (the helix axis horizontal at the focus,
// along +x), the origin DNUC.fy units under the focus. child.at: the focus itself.
// Illustrative: the colours (below the limit of light nothing has colour), the nucleosomes' places, the path's bend.

// The look's switches (one line each): DX_GROW the tube's hand-over to the 3D helix as a growth (the painted tube, opaque,
// sinks to 0.3 of its radius over DX_GROW_W decades and uncovers the 3D helix already in place; false: the old cross-fade
// of two see-through objects over DIVE_TIER.blend); DX_SHEATH a soft sheath of light round the helix (one more blended
// draw over part of the view: measure on the headset before turning it on); DX_HBOND the base pairs' hydrogen bonds as
// small bright dots between the two halves of each rung (two for A-T, three for G-C).
const DX_GROW = true, DX_GROW_W = 0.12, DX_SHEATH = false, DX_HBOND = true;

SETS.helix = function (K) {
  const { THREE } = K, set = K.newSet('helix'), Lkey = DIVE_LKEY.helix, L = ZL(Lkey), U = dnucU('helix'), fy = DNUC.fy;
  const child = { at: [0, fy, 0], q: [0, 0, 0, 1] };
  const DET = 60, mk = {};
  const st = Z => {
    const f = Math.pow(10, L - Z), lf = L - Z;
    // (the 3D helix's own short ramp, centred where the tier's blend was, -0.05)
    const wD = DX_GROW ? (x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)))((lf + 0.05 + DX_GROW_W / 2) / DX_GROW_W) : diveTier(f, -0.2, null);
    return { f, lf, wS: diveTier(f, DIVE_TIER.speck[0], DIVE_TIER.speck[1]), wB: diveTier(f, -2.0, null), wD };
  };
  Object.assign(set, {
    L, Lkey, child, childKey: null, params: {}, labels: [], anchors: { focus: [0, 0, 0] }, atlas: [],
    tiers: { speck: DIVE_TIER.speck, shape: [-2.0, -0.2], detail: [-0.2, 2.5], context: [2.5, 2.5] }, prime: [],
    build(K2, F) {
      set.F = F;
      makeAll(F);
      return false;
    },
    update(P) {
      if (!mk.tube) return;
      const w = st(P.dz);
      mk.speck.obj.visible = w.wS > 0.003; mk.speck.mat.uniforms.uW.value = w.wS;
      mk.tube.visible = mk.cores.visible = w.wB > 0.003;
      const u = mk.tm.uniforms; u.uW.value = w.wB; u.uPxBp.value = divePxu(w.f) * ZF('dna_rise') / U;
      dnucFade(mk.cm, w.wB);
      mk.det.visible = w.wD > 0.003;
      if (DX_GROW) {
        // (both opaque: the tube sinks round the 3D helix, which stands whole from its first frame)
        u.uHide.value = 0; u.uSink.value = w.wD;
        mk.tm.transparent = w.wB < 0.999; mk.tm.depthWrite = !mk.tm.transparent;
      } else {
        u.uHide.value = w.wD; u.uSink.value = 0;
        mk.tm.transparent = w.wB < 0.999 || (w.wD > 0.003 && w.wD < 0.999); mk.tm.depthWrite = !mk.tm.transparent;
        dnucFade(mk.dm, w.wD);
        mk.dm.depthWrite = true;   // (the 3D helix hides its own far side while it fades in too: no change of look when it turns opaque, WP9)
      }
      if (mk.sh) { const k = Math.max(w.wB * (1 - w.wD), w.wD); mk.sh.visible = mk.tube.visible && k > 0.003; mk.sm.uniforms.uW.value = k; }
    },
    // the fraction of the view the DNA covers: about its width over the view's along two view units of it, at most 0.6
    cover(Z, view = 1) {
      const w = st(Z);
      if (w.wB <= 0.003) return 0;
      const wv = ZF('size_helix') / U * w.f;
      return w.wB * Math.min(0.6, 1.3 * wv / view);
    },
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1,
    contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    counts(Z) {
      const w = st(Z), lf = L - Z;
      if (lf < DIVE_TIER.min || lf > diveTMax(DIVE_CHAIN.indexOf('helix')) || !mk.tube) return { draws: 0, tris: 0, points: 0, segs: 0 };
      let draws = 0, tris = 0, points = 0;
      if (w.wS > 0.003) { draws++; points++; }
      if (w.wB > 0.003) { draws += 2; tris += mk.tg.index.count / 3 + 2 * mk.cg.index.count / 3; }
      if (w.wD > 0.003) { draws++; tris += mk.dg.attributes.position.count / 3; }
      if (mk.sh && w.wB > 0.003) { draws++; tris += mk.tg.index.count / 3; }
      return { draws, tris, points, segs: 0 };
    },
  });

  function makeAll(F) {
    const Pth = dnucPath(), FR = Pth.FR, i11 = DIVE_CHAIN.indexOf('helix'), sq = ALB_EXONS.seq, s0 = sq.focus;
    const turn = ZF('dna_bp_turn'), del = 2 * Math.PI * ZF('groove_minor') / (ZF('groove_major') + ZF('groove_minor')), hr = Pth.hr;
    const letter = s => { const i = Math.round(s) + s0; return i >= 0 && i < sq.s.length ? sq.s[i] : 'N'; };
    const bbCol = dpalRGB(DPAL.dna), LET = DPAL.let;
    // ------------------------------------------------------------------------- the letters, as a texture --
    const LT = new Uint8Array(256 * 2 * 4);
    for (let i = 0; i < 256; i++) {
      const a = i < sq.s.length ? sq.s[i] : 'N', b = DNUC.COMP[a] || 'N';
      [LET[a] || LET.N, LET[b] || LET.N].forEach((c, row) => { for (let k = 0; k < 3; k++) LT[(row * 256 + i) * 4 + k] = Math.round(c[k] * 255); LT[(row * 256 + i) * 4 + 3] = 255; });
    }
    mk.lt = new THREE.DataTexture(LT, 256, 2, THREE.RGBAFormat);
    mk.lt.magFilter = mk.lt.minFilter = THREE.NearestFilter; mk.lt.needsUpdate = true;
    // ------------------------------------------------------------------------- the painted tube, every 2 letters --
    const RAD = 8, rings = FR.filter((_, i) => i % 6 === 0), nr = rings.length, nv = nr * (RAD + 1);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), bp = new Float32Array(nv), ang = new Float32Array(nv), idx = [];
    const rt = hr * 0.97;
    rings.forEach((fr, i) => {
      for (let j = 0; j <= RAD; j++) {
        const a = j / RAD * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), v = i * (RAD + 1) + j;
        for (let k = 0; k < 3; k++) { const n = fr.n[k] * c + fr.b[k] * s; nrm[3 * v + k] = n; pos[3 * v + k] = (fr.p[k] + rt * n) / U; tan[3 * v + k] = fr.t[k]; }
        bp[v] = fr.s; ang[v] = a;
      }
    });
    for (let i = 0; i + 1 < nr; i++) for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j, b = a + 1, c = a + RAD + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);   // (wound outwards: the near wall faces you; it was the far wall's inside)
    }
    mk.tg = new THREE.BufferGeometry();
    mk.tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mk.tg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    mk.tg.setAttribute('aTan', new THREE.BufferAttribute(tan, 3));
    mk.tg.setAttribute('aBp', new THREE.BufferAttribute(bp, 1)); mk.tg.setAttribute('aAng', new THREE.BufferAttribute(ang, 1));
    mk.tg.setIndex(new THREE.Uint16BufferAttribute(idx, 1)); mk.tg.computeBoundingSphere();
    // the painted tube: the letters a little muted with a dark gap between base pairs (averaged out under 4 pixels a
    // letter), the grooves' floor shaded, the two backbones raised as cords (the normal bent across them), lit as the 3D
    // helix is (warm rim, a little self light), hazed with depth. With DX_GROW it sinks within DNUC.detail letters as the
    // 3D helix comes (uSink), and is gone there once it has.
    mk.tm = new THREE.ShaderMaterial({
      uniforms: { uW: { value: 1 }, uHide: { value: 0 }, uSink: { value: 0 }, uRt: { value: rt / U }, uHideS: { value: DET }, uLet: { value: mk.lt }, uTurn: { value: turn }, uDel: { value: del },
        uS0: { value: s0 }, uN: { value: sq.s.length }, uBB: { value: new THREE.Color(...bbCol) }, uPxBp: { value: 1 } },
      vertexShader: `uniform float uSink, uRt, uHideS; attribute vec3 aTan; attribute float aBp, aAng; varying float vBp, vAng; varying vec3 vN, vV, vT;
void main() {
  vBp = aBp; vAng = aAng;
  vec3 dxP = position - normal * (uRt * 0.7 * uSink * (1.0 - smoothstep(uHideS - 6.0, uHideS, abs(aBp))));
  vec4 mv = modelViewMatrix * vec4(dxP, 1.0); vN = normalize(normalMatrix * normal); vT = normalize(normalMatrix * cross(aTan, normal)); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `uniform sampler2D uLet; uniform float uW, uHide, uSink, uHideS, uTurn, uDel, uS0, uN, uPxBp; uniform vec3 uBB; varying float vBp, vAng; varying vec3 vN, vV, vT;
${DIVE_LIT}
${DIVE_HAZE}
float sd(float a, float b) { return mod(a - b + 3.14159265, 6.2831853) - 3.14159265; }
void main() {
  float a = uW * (abs(vBp) < uHideS ? 1.0 - uHide : 1.0);
  if (a < 0.004 || (uSink > 0.999 && abs(vBp) < uHideS - 6.0)) discard;
  float ph = 6.2831853 * vBp / uTurn, oA = sd(vAng, ph), oB = sd(vAng, ph + uDel), dA = abs(oA), dB = abs(oB), rel = mod(vAng - ph, 6.2831853);
  float dm = min(dA, dB), o = dA < dB ? oA : oB;
  float bb = 1.0 - smoothstep(0.36, 0.52, dm);
  float i = floor(vBp + uS0 + 0.5), u = (i + 0.5) / 256.0;
  bool known = i >= 0.0 && i < uN;
  vec3 la = known ? texture2D(uLet, vec2(u, 0.25)).rgb : vec3(0.55, 0.55, 0.62), lb = known ? texture2D(uLet, vec2(u, 0.75)).rgb : vec3(0.55, 0.55, 0.62);
  vec3 base = (dA < dB ? la : lb) * (rel < uDel ? 0.58 : 0.74);
  float rung = 1.0 - smoothstep(0.30, 0.42, abs(fract(vBp + 0.5) - 0.5));
  base *= mix(0.74, mix(0.45, 1.0, rung), smoothstep(1.5, 4.0, uPxBp));   // (the gaps between rungs dim, not black: no zebra)
  base *= 1.0 - 0.28 * smoothstep(0.52, 1.2, dm);
  base = mix(base, uBB, bb);
  vec3 n = normalize(vN), v = normalize(vV), t = normalize(vT);
  if (dot(n, v) < 0.0) { n = -n; t = -t; }
  n = normalize(n + t * (clamp(o / 0.52, -1.0, 1.0) * 0.9 * bb));
  vec3 c = diveLit(base, n, v, vec3(1.0, 0.86, 0.62), 0.32, 0.14);
  gl_FragColor = vec4(mix(c, uDMed, 0.45 * diveHaze(vDiveP)), a);
}`,
    });
    diveClip(mk.tm, { pos: 'dxP', plane: false });
    mk.tube = new THREE.Mesh(mk.tg, mk.tm);
    // ----------------------------------------------------------------------------- the two nucleosomes' cores --
    const cr = Pth.Rs - hr * 0.75, ch = ZF('nuc_h') * 0.82;
    mk.cg = new THREE.CylinderGeometry(cr / U, cr / U, ch / U, 16, 1);
    mk.cm = dnucNucMat(K, set, cr / U, ch / U, false, null, { clip: { plane: false } });
    mk.cores = new THREE.InstancedMesh(mk.cg, mk.cm, 2);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), One = new THREE.Vector3(1, 1, 1);
    [Pth.N0, Pth.N1].forEach((N, i) => {
      Q.setFromUnitVectors(Y, new THREE.Vector3(...N.A));
      M.compose(new THREE.Vector3(N.C[0] / U, N.C[1] / U, N.C[2] / U), Q, One);
      mk.cores.setMatrixAt(i, M);
    });
    mk.cores.instanceMatrix.needsUpdate = true;
    // --------------------------------------------------------------------- the double helix in 3D near the focus --
    const P = [], NN = [], C = [];
    const tri = (a, b, c, n, col) => { P.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) { NN.push(...n); C.push(...col); } };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
    const rtb = 0.28 * hr, rb = hr - rtb;
    const strand = (fr, off) => { const a = 2 * Math.PI * fr.s / turn + off, c = Math.cos(a), s = Math.sin(a); return [0, 1, 2].map(k => fr.p[k] + rb * (fr.n[k] * c + fr.b[k] * s)); };
    // (rings every two thirds of a letter, ten sides: a round backbone for fewer triangles than six sides every third)
    const fr0 = FR.filter(fr => Math.abs(fr.s) <= DET + 1e-9).filter((_, i) => i % 2 === 0), bbD = bbCol.map(x => x * 0.8);
    for (const off of [0, del]) {
      const Q3 = fr0.map(fr => strand(fr, off)), RS = 10, ringsB = [];
      Q3.forEach((q, i) => {
        const tq = nz(sub(Q3[Math.min(i + 1, Q3.length - 1)], Q3[Math.max(i - 1, 0)])), e1 = nz(cross(tq, fr0[i].t)), e2 = cross(tq, e1);
        ringsB.push(Array.from({ length: RS }, (_, j) => { const a = j / RS * Math.PI * 2, n = addv(e1.map(x => x * Math.cos(a)), e2, Math.sin(a)); return { p: addv(q, n, rtb), n }; }));
      });
      for (let i = 0; i + 1 < ringsB.length; i++) for (let j = 0; j < RS; j++) {
        const a = ringsB[i][j], b = ringsB[i][(j + 1) % RS], c = ringsB[i + 1][j], d = ringsB[i + 1][(j + 1) % RS];
        P.push(...a.p, ...c.p, ...b.p, ...b.p, ...c.p, ...d.p); NN.push(...a.n, ...c.n, ...b.n, ...b.n, ...c.n, ...d.n);
        for (let k = 0; k < 6; k++) C.push(...bbD);
      }
    }
    // the rungs: each letter's half from its backbone towards the middle, a flat bar (0.55 nm wide, a third of the rise
    // thick), the two halves parted by a small gap that the base pair's hydrogen bonds bridge as bright dots (DX_HBOND:
    // two for A-T, three for G-C)
    const gap = DX_HBOND ? 0.12e-9 : 0, hb = [0.72, 0.68, 0.78];   // (a dim lilac-cream: a bond, not a speck)
    for (let s = -DET; s <= DET; s++) {
      const fr = Pth.frame(s), qa = strand(fr, 0), qb = strand(fr, del), m = [0, 1, 2].map(k => (qa[k] + qb[k]) / 2), A = letter(s);
      let ewm = null;
      [[qa, LET[A] || LET.N], [qb, LET[DNUC.COMP[A] || 'N'] || LET.N]].forEach(([q, col]) => {
        const d = nz(sub(m, q)), q0 = addv(q, d, rtb * 0.6), m1 = addv(m, d, -gap), ew = nz(cross(d, fr.t)), et = cross(ew, d), hw = 0.275e-9, ht = ZF('dna_rise') * 0.33;
        ewm = ewm || ew;
        const cn = (u, v, e) => addv(addv(e, ew, u * hw), et, v * ht), V = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let k = 0; k < 4; k++) {
          const [u0, v0] = V[k], [u1, v1] = V[(k + 1) % 4], n = nz(addv(ew.map(x => x * (u0 + u1)), et, v0 + v1));
          const a = cn(u0, v0, q0), b = cn(u1, v1, q0), c = cn(u1, v1, m1), dd = cn(u0, v0, m1);
          tri(a, b, c, n, col); tri(a, c, dd, n, col);
        }
        tri(cn(-1, -1, m1), cn(1, -1, m1), cn(1, 1, m1), d, col); tri(cn(-1, -1, m1), cn(1, 1, m1), cn(-1, 1, m1), d, col);
      });
      if (DX_HBOND && A !== 'N') {
        const nb = (A === 'G' || A === 'C') ? 3 : 2, dr = 0.055e-9, ax = nz(sub(qb, qa)), et = nz(cross(ewm, ax));
        for (let b = 0; b < nb; b++) {
          const c = addv(m, ewm, (nb === 3 ? (b - 1) * 0.62 : (b - 0.5) * 0.8) * 0.275e-9), E = [ax, ax.map(x => -x), ewm, ewm.map(x => -x), et, et.map(x => -x)];
          // (an octahedron: eight faces)
          for (const [i0, i1] of [[0, 2], [2, 1], [1, 3], [3, 0]]) for (const z of [4, 5]) {
            const pa = addv(c, E[i0], dr), pb = addv(c, E[i1], dr), pc = addv(c, E[z], dr), n = nz(addv(addv(E[i0], E[i1]), E[z]));
            if (z === 4) tri(pa, pb, pc, n, hb); else tri(pb, pa, pc, n, hb);
          }
        }
      }
    }
    mk.dg = new THREE.BufferGeometry();
    mk.dg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, x => x / U), 3));
    mk.dg.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(NN), 3));
    mk.dg.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(C), 3));
    mk.dg.computeBoundingSphere();
    // lit as the synapse's hero: a little self light, a warm rim on the violet stage, a tighter gloss; hazed with depth; a
    // cut (only your head's ball or the far sphere: no section plane for the leaf) shows as a glowing solid, not a hollow
    // (the inside told by the normal facing away from the eye, not by gl_FrontFacing: this frame turns the winding over,
    // so every face we saw took the cut's bleached colour)
    mk.dm = dnucLit(K, set, { vcol: true, shell: true, side: THREE.DoubleSide, self: 0.08, rimC: DPAL.rimWarm, rimK: 0.30, gloss: 0.26, shine: 40, haze: 0.45,
      clip: { plane: false }, frag: 'if (dot(normalize(vN), normalize(vV)) < -0.31) base = min(vec3(1.0), vC * 1.35 + 0.12);' });   // (-0.31: cos 108 degrees, the lowest an interpolated normal of a front facet of the 10-gon reaches: no front pixel is taken for a cut)
    mk.det = new THREE.Mesh(mk.dg, mk.dm);
    // (DX_SHEATH: a soft sheath of warm light round the DNA, brightest along its middle, nothing at its silhouette)
    if (DX_SHEATH) {
      mk.sm = new THREE.ShaderMaterial({
        uniforms: { uW: { value: 0 }, uGrow: { value: 0.9 * hr / U } },
        vertexShader: `uniform float uGrow; varying vec3 vN, vV;
void main() { vec4 mv = modelViewMatrix * vec4(position + normal * uGrow, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uW; varying vec3 vN, vV;
void main() { float k = max(dot(normalize(vN), normalize(vV)), 0.0); vec3 c = vec3(1.0, 0.86, 0.62) * 0.11 * k * k * uW; gl_FragColor = vec4(c, min(0.85, 1.4 * max(c.r, max(c.g, c.b)))); }`,
        transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      });
      mk.sm.userData.diveAdd = true;
      diveClip(mk.sm, { plane: false });
      set.mats.push(mk.sm);
      mk.sh = new THREE.Mesh(mk.tg, mk.sm); mk.sh.renderOrder = 10.6 + 3 * i11; mk.sh.frustumCulled = false; mk.sh.visible = false;
      set.group.add(mk.sh);
    }
    mk.speck = dnucSpeck(K, set, 'helix', [0, 0, 0], 2);
    set.mats.push(mk.tm);
    mk.tube.renderOrder = mk.cores.renderOrder = mk.det.renderOrder = 10 + 3 * i11; mk.speck.obj.renderOrder = 12 + 3 * i11;
    for (const ob of [mk.tube, mk.cores, mk.det]) { ob.frustumCulled = false; ob.visible = false; }
    set.group.add(mk.tube, mk.cores, mk.det, mk.speck.obj);
    set.prime = [mk.speck.geo, mk.lt, mk.tg, mk.cg, mk.dg];
  }
  return set;
};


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
// composed (diveSetup: F, the focus in each level's frame, float64); then each level builds its geometry about its F as a load
// step of its own (buildSet), its shaders compiled (warm). The levels hang in DIVE.root (turned about the focus each
// frame), the scale in GL.world. Page camera: fov 32, the focus 3.5 units away, near 0.05, far 50 (src/SPEC.md, section 3).
function diveMake() {
  for (const k of SET_ORDER) { const s = SETS[k](K); GL.sets[k] = s; s.uA.value = 1; s.group.visible = false; }
  DIVE.root = new THREE.Group(); DIVE.root.name = 'dive';
  GL.world.add(DIVE.root, GL.sets.scale.group);
  for (const k of DIVE_CHAIN) DIVE.root.add(GL.sets[k].group);
  diveSetup(K, Object.fromEntries(DIVE_CHAIN.map(k => [k, GL.sets[k]])), DIVE.root);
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
const DIVE_XR_EYE = [0, 0.17, 0.985], _dEye = [0, 0, 1], _dSky = new THREE.Color(), _dSkyA = [0, 0, 0], _dBlack = new THREE.Color(0, 0, 0);
// Around you or in a ball (src/SPEC.md, "Surround"): this device's choice, a headset's only (a page is unchanged), kept
// in this browser, never in the room's state; Around you by default
const DSUR = { on: true, key: 'dive.around' };
try { if (localStorage.getItem(DSUR.key) === '0') DSUR.on = false; } catch (e) { /* (private window: the default) */ }
// (DSUR.vr: whether this device can open a VR session, asked once; only then does a page show the switch)
if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { DSUR.vr = !!ok; }, () => {});
const diveSur = () => DSUR.on && !!GL.renderer && GL.renderer.xr.isPresenting;
function diveSurSet(on) {
  DSUR.on = !!on;
  try { localStorage.setItem(DSUR.key, on ? '1' : '0'); } catch (e) { /* (kept for this visit only) */ }
  ZPANEL.s = ''; ZPANEL.at = 0;
  if (APP.mode === 'explore') renderAll();
}
// a still ring at the chamber's rim on the cut's floor, around you only (the one thing in the room that never moves
// with the zoom besides the scale: a horizon to rest the eyes on); in GL.world, view units, one draw, a centimetre over the
// floor and depth tested (what stands nearer hides it, as it should in stereo)
function diveRing() {
  const n = 96, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p[3 * i] = Math.cos(a); p[3 * i + 2] = Math.sin(a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.LineBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.28, depthWrite: false });
  DSUR.ring = new THREE.LineLoop(g, m); DSUR.ring.renderOrder = 99; DSUR.ring.visible = false; DSUR.ring.frustumCulled = false;
  GL.world.add(DSUR.ring);
}
function updateSets(S, t, dt, story) {
  const xr = GL.renderer.xr.isPresenting;
  if (xr && !story) diveSticks(dt);
  // (the session ended under a held stick or a ladder press: let go, never h: 1 left behind)
  if (!xr && DSTK.xr) { DSTK.on = false; if (X.zh) diveTarget(X.ze, 1); }
  DSTK.xr = xr;
  const Z = story ? diveZ(t) : X.z;
  diveFacing();
  if (!xr) { const p = GL.camera.position; _dEye[0] = p.x; _dEye[1] = p.y; _dEye[2] = p.z; }
  const sur = xr && DSUR.on;
  // (around you: your head as the headset last gave it, for the clear ball about it, wherever you lean or crouch)
  diveApply(Z, t, S, { xr, sur, head: sur ? XR.head : null, eye: xr ? DIVE_XR_EYE : _dEye, az: story ? 0 : X.az, dE: story ? 0 : X.dE });
  // (the bench's switch dive.off, only in a bench job (HOST.bench.ab, src/../README.md "Switches for the bench"): a comma
  // list of what not to draw, to find what fills the headset's GPU: rooms, faces (the rooms' floors), bg, or a level's key)
  const off = HOST.bench && HOST.bench.ab ? HOST.bench.ab('dive.off', '') : '';
  if (HOST.bench && HOST.bench.ab && sur) { const l = +HOST.bench.ab('dive.lod', -1); if (l >= 0) DIVE.u.uDLod.value.set(l * DIVE.u.uCoreR.value, (l + 0.3) * DIVE.u.uCoreR.value); }
  // (the look round's shader switches, sets/dive.js dxAb: only on a page with the bench, so a switch flips in one session)
  if (HOST.bench && HOST.bench.ab) diveDx();
  if (off) for (const k of DIVE_CHAIN) {
    const st = GL.sets[k];
    if (off.indexOf(k) >= 0) st.group.visible = false;
    if (st.rooms) for (const r of st.rooms) { if (off.indexOf('rooms') >= 0) r.room.visible = false; if (off.indexOf('faces') >= 0) r.face.visible = false; }
    if (off.indexOf('bg') >= 0 && DIVE.bg) DIVE.bg.visible = false;
  }
  if (!DSUR.ring) diveRing();
  DSUR.ring.visible = sur;
  if (sur) { const r = DIVE.u.uCoreR.value; DSUR.ring.scale.set(r, 1, r); DSUR.ring.position.set(0, DIVE.u.uPlane.value + 0.01 / DIVE.sur.m, 0); }
  const sc = GL.sets.scale;
  sc.group.rotation.set(0, xr ? DIVE.face * D2R : 0, 0);
  sc.group.visible = true; S.scale_a = 1;
  sc.update(S, t, dt);
  GL.stars.material.opacity = clamp((Z - 4.6) / 0.6, 0, 1);
  // (stars only in VR, as every story: AR shows the room; around you the room is hidden while the story plays, in AR too:
  // the backdrop is opaque, src/SPEC.md "Surround"; in explore in AR the room shows again wherever the dive draws
  // nothing (the sky of bands 1 to 4, past the far sphere; the medium's ball is not drawn): you walk about more there)
  const hide = sur && (story || XR.clear);
  GL.stars.visible = Z > 4.6 && (!xr || XR.clear || hide);
  if (sur && !hide && DIVE.bg) DIVE.bg.visible = false;
  if (xr && (XR.clear || hide)) { const c = sur ? diveMed(Z, _dSkyA) : diveSky(Z, _dSkyA); GL.renderer.setClearColor(_dSky.setRGB(c[0], c[1], c[2]), 1); }
  else if (xr) GL.renderer.setClearColor(_dBlack, 0);
  for (const k of SET_ORDER) { const s = GL.sets[k]; if (!s.primed) { primeCheck(s); if (s.primed) primeSmall(s); } }
  primeStep(dt);
  divePanel();
}
// explore in a headset: the right stick's up and down moves the target at up to 0.5 decades a second (up: in), held
// while the stick is off its rest (the room's h: 1), never while the sticks move you (xrWalking), a spaceship flies
// with that hand, or the controller holds or presses something, nor while either controller carries the scene or the
// panel (v270: the sticks steer that, carry); never A or X (src/SPEC.md, section 8)
const DSTK = { on: false, xr: false };
function diveSticks(dt) {
  let on = false;
  const held = XR.ctrls.some(stkCarry);
  for (const c of XR.ctrls) {
    const gp = c.src && c.src.gamepad;
    if (held || !gp || c.src.handedness !== 'right' || gp.axes.length < 4 || c.press || c.grab || xrWalking() || (HOST.ships && HOST.ships.claims(c.src))) continue;
    const ay = gp.axes[3];
    if (Math.abs(ay) > 0.2) { on = true; diveTarget(X.ze + 0.5 * dt * Math.sign(ay) * Math.min(1, (Math.abs(ay) - 0.2) / 0.7), 2); }
  }
  if (DSTK.on && !on) diveTarget(X.ze, 1);   // (let go: no longer held)
  DSTK.on = on;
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
  // the headset's switch (the canvas twin: diveSurButtons, e6_panels.js), shown only where this device can open a VR
  // session (DSUR.vr: a headset's browser); a desktop or a phone keeps the read-out as it was
  if (DSUR.vr && !ZPANEL.sw) {
    ZPANEL.sw = document.createElement('div');
    ZPANEL.sw.style.cssText = 'margin-top:5px;font-size:13px';
    ZPANEL.sw.addEventListener('click', ev => { const b = ev.target.closest('[data-sur]'); if (b) { diveSurSet(b.dataset.sur === '1'); divePanel(); } });
    ZPANEL.el.appendChild(ZPANEL.sw); ZPANEL.swOn = null;
  }
  if (ZPANEL.sw && ZPANEL.swOn !== DSUR.on) {
    ZPANEL.swOn = DSUR.on;
    const b = (v, label, on) => `<button type="button" class="btn" data-sur="${v}" aria-pressed="${on}" style="padding:2px 8px;font-size:13px${on ? ';background:var(--cyan);color:var(--panel-solid)' : ''}">${label}</button>`;
    ZPANEL.sw.innerHTML = `In a headset: ${b(1, 'Around you', DSUR.on)} ${b(0, 'In a ball', !DSUR.on)}`;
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
// Narration timing: [time in the recording, story time] pairs, written by tools/voice/narrate.mjs dive. The bands
// (DIVE_BANDS) and the lines' cues (DIVE_CUES) were sized from the rendered voice so that every line fits at the even
// pace, so the table is one straight line (the recording runs 1.1 x story time throughout: the zoom's rate is never
// bent by the voice). Story time never holds while the narration lags: audioFollow only nudges the pace (e7_app.js),
// and there is no slideshow stop (src/SPEC.md, sections 1 and 11).
const NARRATION_SYNC = [
  [0, 0],                                             // The Earth
  [22, 20],                                           // A river in Europe
  [36.85, 33.5],                                      // The city
  [56.1, 51],                                         // A park, one person
  [80.85, 73.5],                                      // Through the skin
  [102.3, 93],                                        // The liver
  [120.45, 109.5],                                    // Lobules
  [141.35, 128.5],                                    // Among the cells
  [160.05, 145.5],                                    // Inside one cell
  [179.85, 163.5],                                    // The nucleus
  [206.8, 188],                                       // Chromatin
  [228.8, 208], [255.75, 232.5],                      // The double helix
];
// where each chapter's words end in the recording (seconds by chapter key; no slideshow stops here, so only for the checks)
const NARRATION_ENDS = { earth: 17.15, river: 34.9, city: 53.85, park: 76.8, skin: 100, liver: 118.15, lobules: 139.25, cells: 157.85, cell: 177.65, nucleus: 204.9, chromatin: 226.7, helix: 253.3 };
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

// The spoken script (the main conversation's words, verbatim; src/SPEC.md section 2's bands): one paragraph a band, cut
// at sentence ends into the lines the voice says (data-say, on the panel's points; tools/voice/narrate.mjs speaks them,
// the headset's subtitles show them). Each line's cue (seconds into its band, DIVE_CUES) and each band's length
// (DIVE_BANDS, src/sets/dive.js) come from the rendered voice: every line fits before the next cue at the narration's
// even pace (1.1 x story time, narrate.mjs's SLOW), so NARRATION_SYNC stays one straight line and the zoom's rate is
// never bent by the voice (src/SPEC.md, section 1).
const DIVE_SAY = {
  earth: ['This is home, seen whole. Twelve thousand seven hundred kilometres across, and more than eight billion of us on it.',
    'We are going to fall towards one of them, and we will not stop on the way. Keep an eye on the ruler. It will tell you how small we have become.'],
  river: ['Europe, at dusk. That arc of mountains is the Alps, and the river that slips around them is the Danube, on its way through ten countries.',
    'We follow it to one patch of light.'],
  city: ['The light is a city: Vienna, or our drawing of it. Two million people, thirty kilometres from edge to edge.',
    'The river, the canal, the ring road around the old town. From up here you still cannot see a single one of the people it was built for.'],
  park: ['A park. Trees, a meadow, the old Ferris wheel, sixty-five metres tall, and at last, people.',
    'We pick one, lying on a blanket in the sun. The ruler now reads in metres. This is the scale you live at.',
    'Everything so far was bigger than you. Everything from here on is inside you.'],
  skin: ['One person, about one metre seventy long. And about thirty trillion cells, though you would never guess it from here.',
    'The skin is the largest organ, nearly two square metres of it. We go straight through, under the ribs on the right, towards the largest organ inside: the liver.'],
  liver: ['Skin, fat, muscle, and then the liver itself. A kilo and a half, and every minute, a litre and a half of blood runs through it.',
    'Its surface is smooth and glossy. But just under it, in our drawing, a honeycomb begins to show.'],
  lobules: ['Each cell of the honeycomb is a lobule, about a millimetre across. Blood comes in at the six corners and drains to the vein in the middle, past walls of cells.',
    'The neat hexagon is the textbook\'s drawing; the real thing is rougher. We are now at the size of a grain of sand.'],
  cells: ['Now the walls turn out to be single cells, and red blood cells squeeze past in single file. A tenth of a millimetre: this is where your eye gives up.',
    'We choose one liver cell, twenty-five thousandths of a millimetre across, and go in.'],
  cell: ['Inside, it is crowded. Well over a thousand mitochondria, burning fuel. Folded membranes, stores of sugar, and billions of proteins we cannot see yet.',
    'Ahead, the largest thing in the cell: the nucleus, its surface dotted with pores.'],
  nucleus: ['The nucleus is less than a hundredth of a millimetre across, and it holds two metres of DNA. That is like packing well over ten kilometres of fine thread into a tennis ball.',
    'Each chromosome keeps to its own territory. We head for chromosome four, near the edge.',
    'Around here, light itself becomes too coarse to see with. From now on, this is a model.'],
  chromatin: ['The thread, close up. It is not neatly coiled, as old textbooks drew it. It is a loose tangle, and along it, beads: DNA wrapped not quite twice around a spool of protein, about thirty million times over in this one nucleus.',
    'Just ahead, a stretch lies bare. The cell is reading it.'],
  helix: ['And here it is. The double helix, two millionths of a millimetre wide. About ten letters to every turn.',
    'This stretch is the start of the gene for albumin, the commonest protein in the fluid part of your blood, and this liver cell is making it now.',
    'From the whole Earth to here: sixteen powers of ten, and we never left one person, on a blanket, in a park.'],
};
// each line's cue, seconds into its band (from the rendered voice: see DIVE_SAY)
const DIVE_CUES = {
  earth: [0.8, 8.2], river: [0.8, 9.7], city: [0.8, 8.2], park: [0.8, 7.2, 14.5], skin: [0.8, 8.1], liver: [0.8, 8.8],
  lobules: [0.8, 10.8], cells: [0.8, 10.2], cell: [0.8, 11.5], nucleus: [0.8, 11.8, 18], chromatin: [0.8, 14.9], helix: [0.8, 7.7, 16.3],
};

function buildStory() {
  // ------------------------------------------------------------ panel copy
  // One short section a band (src/SPEC.md, section 6, "The panel"): its name, its points with the exact numbers (FACTS),
  // each point carrying its spoken line (data-say), and the hedges as small print (section 9: silent, never read).
  // Nothing is keyed at a chapter: its points only fade in at their cues.
  const sy = s => ` data-say="${esc(s)}"`, mute = ' data-say=""';
  const P = {
    earth: [`<b>The Earth</b>: ${FT('size_earth')} across; ${FT('n_people')}.`,
      'One zoom that never stops: the ruler under the view and the ladder of powers of ten beside it say how small we have become.'],
    river: [`<b>Europe at dusk</b>: the Alps\' arc, ${FT('alps_arc')}; the Danube, ${FT('danube_len')}, through ${FT('danube_countries')}.`,
      `Vienna\'s light, with Bratislava ${FT('vie_bts')} to the east.`],
    city: [`<b>Vienna</b>, or our drawing of it: ${FT('n_vienna')}, ${FT('size_city_area')}, ${FT('size_city')} across.`,
      `The Danube and its canal; the ring road (${FT('ring_len')}) round the old town.`],
    park: [`<b>A park</b>: the Giant Ferris Wheel, ${FT('wheel_h')} tall.`,
      `One person on a blanket, ${FT('size_person')} tall: the scale you live at.`,
      'Bigger than you so far; from here on, inside you.'],
    skin: [`<b>One person</b>: ${FT('n_cells_body')}, ${FT('share_rbc')} of them red blood cells.`,
      `The skin, the largest organ: ${FT('skin_area')}. Under the right ribs, the largest organ inside: the liver.`],
    liver: [`<b>The liver</b>: ${FT('liver_mass')}; blood through it, ${FT('liver_lpm')}.`,
      'Under the wall (skin, fat, muscle), a smooth, glossy capsule; beneath it, in our drawing, a honeycomb of lobules.'],
    lobules: [`<b>A lobule</b>: ${FT('size_lobule')} across. Blood comes in at the corners and drains to the central vein; bile flows the other way.`,
      'The hexagon is a textbook picture: human lobules have no walls.'],
    cells: [`<b>The eye\'s limit</b>: ${FT('eye_limit')} (a hair: ${FT('hair')}). Red blood cells, ${FT('rbc')}, in sinusoids of ${FT('sinusoid')}.`,
      `<b>A liver cell</b>: ${FT('size_hepatocyte')} across, one of ${FT('n_hepatocytes')}.`],
    cell: [`<b>Inside the cell</b>: mitochondria, ${FT('n_mito')} (${FT('mito_share')}); ${FT('n_protein_molecules')} protein molecules.`,
      `The nucleus ahead: ${FT('n_pores')} pores, each ${FT('pore_w')} across.`],
    nucleus: [`<b>The nucleus</b>: ${FT('size_nucleus')}, holding ${FT('dna_length')} of DNA (${FT('n_bp_diploid')}): like ${FT('thread_ball')}.`,
      `${FT('n_chromosomes')} chromosomes, each in its own territory; chromosome 4 near the edge.`,
      `Light gives out at ${FT('light_limit')}: from here on, a model. Colours are ours; below the limit of light nothing has colour.`],
    chromatin: [`<b>Chromatin</b>: a loose chain of nucleosomes, each ${FT('nuc_bp')} in ${FT('nuc_turns')} round a spool ${FT('nuc_w')} across; ${FT('n_nucleosomes')} in this nucleus.`,
      'A bare stretch: the cell is reading it.'],
    helix: [`<b>The double helix</b>: ${FT('size_helix')} wide, ${FT('dna_bp_turn')}, ${FT('dna_rise')}.`,
      `The start of the albumin gene on chromosome 4. Albumin: ${FT('alb_plasma')}, made only in the liver.`,
      `From the Earth to here: ${FT('decades')}.`],
  };
  // the hedges (src/SPEC.md, section 9), small print at the foot of their band
  const SMALL = {
    earth: 'The lights are the airports of the network story, standing for the cities.',
    river: 'Coastlines, the Danube, Lake Neusiedl and the Alps: Natural Earth (public domain). The lights are the airports of the network story and the cities near Vienna.',
    city: 'Drawn after Vienna, not a map: no streets, no addresses, no real people.',
    park: 'The people are generic figures: no faces, no real likeness.',
    skin: 'See-through skin is our convention; the organs\' places and the layers\' thickness are typical, not one person\'s.',
    liver: `A healthy liver\'s surface is smooth; the honeycomb under it is our drawing of the lobules. The wall\'s layers are drawn at a typical thickness (epidermis ${FT('epidermis')}, dermis ${FT('dermis')}), not measured.`,
    cells: 'Colours are ours. About a quarter of liver cells have two nuclei, and many carry extra copies of the genome: ours has one nucleus with two copies.',
    nucleus: 'Chromosome places are tendencies (Croft et al. 1999; Cremer and Cremer 2001).',
    chromatin: 'The tangle and the loops are a sketch. The tidy 30 nm coil of old textbooks forms in a test tube; in a living cell chromatin is a looser chain (Ou et al. 2017).',
    helix: 'The letters are the real start of the albumin gene (Ensembl 116, GRCh38: the human reference genome, a composite from several donors, not a patient\'s). The narration is a synthetic voice (Kokoro).',
  };
  const html = {};
  CH.forEach((c, i) => {
    const say = DIVE_SAY[c.key] || [], cue = DIVE_CUES[c.key] || [], pts = P[c.key] || [], last = i === CH.length - 1;
    const lastCue = cue[cue.length - 1] || 1;
    html[c.key] = `<${i ? 'h2' : 'h1'} data-at="0.4"${mute}>${esc(i ? c.name : XR_TITLE)}</${i ? 'h2' : 'h1'}>
      ${i ? '' : `<p class="lede" data-at="0.6"${mute}>From the planet to DNA in one zoom</p>`}
      ${pts.map((p, j) => `<p data-at="${cue[j] !== undefined ? cue[j] : lastCue + j}"${say[j] ? sy(say[j]) : mute}>${p}</p>`).join('\n      ')}
      ${SMALL[c.key] ? `<p class="credits" data-at="${(lastCue + 1).toFixed(1)}"${mute}>${esc(SMALL[c.key])}</p>` : ''}
      ${last ? `<p data-at="${(lastCue + 2).toFixed(1)}"${mute}><button class="btn primary" id="btnGoExplore" type="button">Explore</button></p>` : ''}`;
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

// the timeline's ticks and names (the engine's trackHTML): the chapters are short (twelve in four minutes), so the track
// names each by a short word (its full name in the tooltip and everywhere else)
const DIVE_SHORT = { river: 'River', city: 'City', park: 'Park', skin: 'Skin', liver: 'Liver', lobules: 'Lobules', cells: 'Cells',
  cell: 'Cell', nucleus: 'Nucleus', chromatin: 'Chromatin', helix: 'Helix' };
function trackHTML() {
  const tr = $('#track');
  tr.innerHTML = '<div class="rail"></div><div class="done"></div>' + CH.slice(1).map(c =>
    `<div class="tick" data-k="${c.key}" style="left:${(100 * c.na / T_END).toFixed(2)}%"></div><div class="name" data-k="${c.key}" title="${esc(c.name)}" style="left:${(100 * c.na / T_END).toFixed(2)}%;font-size:11px">${esc(DIVE_SHORT[c.key] || c.name)}</div>`).join('') + '<div class="knob"></div>';
  tr.setAttribute('aria-valuemax', Math.round(T_END));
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
// degrees at rest); dragging the ladder's bead (or anywhere on its spine) sets the target, a click on a landmark's name
// glides there (diveLadderHit). In a headset the same with the ray and the trigger, and the right stick's up and down
// moves the target at up to 0.5 decades a second (diveSticks, e2_scene.js; never A or X, never while the sticks move you).
const SCENES = [['scale', 'The dive', 'One zoom from the Earth to the double helix.']];
const TABS = [['zoom', 'Zoom']];
const Z_TOP = DIVE_BANDS[0].z0, Z_BOT = DIVE_BANDS[DIVE_BANDS.length - 1].z1;
const SCENE_SHORT = {};
const ctlsOf = k => GL.sets[k].controls || [];
// a control the panes offer now: a set may say when one applies (when(values)), so none sits there doing nothing; the
// shared state keeps every control (ctlsOf) all the same
const ctlShown = (k, c) => !c.when || c.when(Object.fromEntries(ctlsOf(k).map(x => [x.key, ctlValue(k, x)])));
// z: the Z shown, ze: the target, v: the walk's speed; az, dE: the turn and the tilt added by hand (a page's own)
// zts, zh: the relay's time of the last move of the target by hand (whole ms) and whether it is still held (the room's
// ts and h: 1, src/SPEC.md section 8)
const X = { tab: 'zoom', scene: 'scale', ctl: {}, t0: 0, turn: 'off', z: Z_BOT, ze: Z_BOT, v: 0, az: 0, dE: 0, zt: 0, zts: 0, zh: 0 };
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
// a new target (clamped to the story's range); hand: 1 a move by hand, 2 one still held (a drag, the stick), else none
// (the room's own, or the story's end)
function diveTarget(z, hand) {
  if (!isFinite(z)) return;
  X.ze = clamp(z, Z_BOT, Z_TOP);
  if (hand) { X.zts = Math.round(HOST.collab && HOST.collab.now ? HOST.collab.now() : Date.now()); X.zh = hand === 2 ? 1 : 0; }
  const sl = $('#dzSlider');
  if (sl && document.activeElement !== sl) sl.value = String(X.ze);
}
// what explore asks for: the sets' resting params (no keys here); the walk moves on, once a frame
function exploreTargets(now = performance.now()) {
  const dt = X.zt ? Math.min(0.1, Math.max(0, (now - X.zt) / 1000)) : 0;
  X.zt = now;
  diveWalk(dt);
  diveZoomSync(now);
  const out = {};
  for (const n in DEF) out[n] = XS[n];
  return out;
}
// the explore pane's read-out and band chips follow the target between renders (the wheel, keys, a pinch, the bead and
// the slider move it without one): on a page, at most 5 times a second, in place (the slider is never rewritten while
// it is held)
const DZS = { at: 0, ze: NaN, b: null };
function diveZoomSync(now) {
  if (X.ze === DZS.ze || now - DZS.at < 200 || (GL.renderer && GL.renderer.xr.isPresenting)) return;
  const rd = $('#dzRead');
  if (!rd || !rd.firstChild) return;
  DZS.at = now; DZS.ze = X.ze;
  const s = scaleReadout(X.ze).join(': ');
  if (rd.firstChild.nodeValue !== s) rd.firstChild.nodeValue = s;
  const b = diveBandAtZ(X.ze);
  if (b === DZS.b) return;
  DZS.b = b;
  for (const el of document.querySelectorAll('#pane-zoom [data-b]')) {
    const on = !!b && el.dataset.b === b.key;
    el.setAttribute('aria-pressed', String(on)); el.style.cssText = on ? 'background:var(--cyan);color:var(--panel-solid)' : '';
  }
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
// glide there at the cap, never jump. The walk, the camera, the turn and tilt by hand, the stick's rate are each
// person's own. A move by hand carries ts (the relay's time of the move, whole ms) and h: 1 while still held (a drag of
// the bead, the stick); comparisons leave both out. v: the shape of this state (2: ts and h).
const COLLAB_V = 2;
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
function collabState() {
  const o = { v: COLLAB_V, z: Math.round(X.ze * 1000) / 1000 };
  if (X.zts) o.ts = X.zts;
  if (X.zh) o.h = 1;
  return o;
}
// every field is checked; unknown ones are ignored; only the target is set (ts and h kept, so state() gives the same
// back); nothing is published
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return;
  if (typeof v.z !== 'number' || !isFinite(v.z) || v.z < Z_BOT - 1e-9 || v.z > Z_TOP + 1e-9) return;
  X.zts = typeof v.ts === 'number' && isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0;
  X.zh = v.h === 1 ? 1 : 0;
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
    if (b.dataset.act === 'z') { diveTarget(parseFloat(b.dataset.v), 1); sfxAct('whoosh', 'scale', null, { dur: 0.8 }); renderAll(); }
    if (b.dataset.act === 'sur') diveSurSet(b.dataset.v === '1');
  });
  $('#explore').addEventListener('input', ev => { if (ev.target.id === 'dzSlider') diveTarget(parseFloat(ev.target.value), 2); });
  $('#explore').addEventListener('change', ev => { if (ev.target.id === 'dzSlider') { diveTarget(parseFloat(ev.target.value), 1); renderAll(); } });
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
  DZS.ze = X.ze; DZS.b = b;
  pane.innerHTML = `<div class="chips">${chip(`data-act="z" data-v="${Z_TOP}"`, '↑ Out to the Earth', false)}${chip(`data-act="z" data-v="${Z_BOT}"`, '↓ In to the helix', false)}</div>
    <div class="chips">${DIVE_BANDS.map(c => chip(`data-act="z" data-b="${c.key}" data-v="${((c.z0 + c.z1) / 2).toFixed(3)}"`, esc(c.name), c === b)).join('')}</div>
    ${DSUR.vr ? `<p class="grp-h">In a headset (this device only)</p>
    <div class="chips">${chip('data-act="sur" data-v="1"', 'Around you', DSUR.on)}${chip('data-act="sur" data-v="0"', 'In a ball', !DSUR.on)}</div>` : ''}
    <p class="grp-h">Zoom: the Earth at the top, the helix at the foot</p>
    <div style="display:flex;gap:14px;align-items:stretch"><input id="dzSlider" type="range" min="${Z_BOT}" max="${Z_TOP}" step="0.01" value="${X.ze}" aria-label="Zoom: log10 of the view's width in metres" aria-orientation="vertical" style="writing-mode:vertical-lr;direction:rtl;height:200px;width:28px;margin:0">
    <p class="sub" id="dzRead" style="margin:0">${esc(scaleReadout(X.ze).join(': '))}<br><br>The wheel, + and − zoom; drag the bead on the ladder, or click a landmark's name to glide there.</p></div>`;
}
// labels the panes add (none: the sets label their own picks)
function updateExtraLabels() {}


// ----------------------------------------------------------- canvas input --
const _rc = new THREE.Raycaster(), _m2 = new THREE.Vector2();
// what a ray (a THREE.Raycaster in world coordinates) points at in the scene: the ladder (diveLadderHit), or null
function pickWith(rc) { return diveLadderHit(rc.ray.origin, rc.ray.direction); }
// The ladder of powers of ten (sets/scale.js) as something to point at: a ray (world coordinates) taken into the scale's
// own frame (its group in GL.world) meets its plane (z = 0); a point beside the spine, from its names on the left to a
// little right of it, between its foot and its top, is on the ladder. Returns { kind: 'ladder', z: the Z of that height,
// mark: the landmark whose name is there (its index in SCALE_MARKS) or -1, point: the world point } or null.
const _dlm = new THREE.Matrix4(), _dlo = new THREE.Vector3(), _dld = new THREE.Vector3();
const DLAD = { loose: false };   // (loose: while the bead is dragged, any height counts, beside the ladder or not)
function diveLadderHit(o, d) {
  const g = GL.sets.scale && GL.sets.scale.group;
  if (!g || !g.visible) return null;
  g.updateWorldMatrix(true, false);
  _dlm.copy(g.matrixWorld).invert();
  _dlo.copy(o).applyMatrix4(_dlm); _dld.copy(d).transformDirection(_dlm);
  if (Math.abs(_dld.z) < 1e-6) return null;
  const t = -_dlo.z / _dld.z;
  if (!(t > 0)) return null;
  const x = _dlo.x + _dld.x * t, y = _dlo.y + _dld.y * t, Ly = SCALE.lay, ts = Ly.ts || 1;
  if (!DLAD.loose && (x < Ly.lx - 0.6 * ts || x > Ly.lx + 0.2 * ts || y < scaleLadY(SCALE.nBot) - 0.08 || y > scaleLadY(SCALE.nTop + 0.5) + 0.05)) return null;
  const z = scaleLadZ(y), off = scaleSpread.o || [];
  let mark = -1;
  if (x < Ly.lx - 0.04 * ts) {   // (on the names: the nearest name's landmark, within half a name's spacing)
    let best = 0.5 * SCALE.gap;
    SCALE_MARKS.forEach((m, i) => { const e = Math.abs(z - (m.L + (off[i] || 0))); if (e < best) { best = e; mark = i; } });
  }
  return { kind: 'ladder', z, mark, point: _dlo.clone().addScaledVector(_dld, t).applyMatrix4(g.matrixWorld) };
}
// a press let go on the ladder without moving: a landmark's name glides there, the spine sets the target at its height
function diveLadderClick(h) {
  diveTarget(h.mark >= 0 ? SCALE_MARKS[h.mark].L : h.z, 1);
  sfxAct('whoosh', 'scale', null, { dur: 0.8 });
  renderAll();
}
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
    // (on the ladder in explore mode: the bead follows the pointer; else the scene turns)
    const lad = APP.mode === 'explore' && pts.size === 1 ? pickAt(ev.clientX, ev.clientY) : null;
    down = { x: ev.clientX, y: ev.clientY, moved: false, lad };
    orbit.held = !lad;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  cv.addEventListener('pointermove', ev => {
    if (!pts.has(ev.pointerId)) { if (APP.mode === 'explore' && !ev.buttons) cv.style.cursor = pickAt(ev.clientX, ev.clientY) ? 'ns-resize' : ''; return; }
    if (APP.mode !== 'explore') return;
    const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1];
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch > 0 && d > 0) diveTarget(X.ze - Math.log10(d / pinch), 2);
      pinch = d; down.moved = true; return;
    }
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true;
    if (down && down.lad) {
      if (down.moved) { DLAD.loose = true; const h = pickAt(ev.clientX, ev.clientY); DLAD.loose = false; if (h) diveTarget(h.z, 2); }
      return;
    }
    if (down && down.moved) {
      X.az -= dx * 0.25;
      const E0 = diveTilt(X.z);
      // (within 30 to 80 degrees, but from straight down above Z 6 too: the first move never snaps the tilt by 10)
      X.dE = clamp(E0 + X.dE + dy * 0.25, 30, Math.max(80, E0)) - E0;
    }
  });
  const end = ev => {
    if (down && down.lad && pts.size === 1) {
      // (a cancelled drag, a phone's gesture or a lost capture, is let go too: the room never keeps h: 1)
      if (ev.type === 'pointerup' && !down.moved) diveLadderClick(down.lad); else if (down.moved || ev.type !== 'pointerup') { diveTarget(X.ze, 1); renderAll(); }
    }
    pts.delete(ev.pointerId);
    if (pts.size < 2 && pinch) { pinch = 0; diveTarget(X.ze, 1); }   // (a pinch let go: no longer held)
    if (!pts.size) { down = null; orbit.held = false; }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', ev => {
    if (APP.mode !== 'explore') return;
    ev.preventDefault();
    diveTarget(X.ze + Math.sign(ev.deltaY) * 0.1, 1);
  }, { passive: false });
  document.addEventListener('keydown', ev => {
    if (APP.mode !== 'explore' || ev.target.closest('input, textarea')) return;
    if (ev.key === '+' || ev.key === '=') diveTarget(X.ze - 0.1, 1);
    else if (ev.key === '-' || ev.key === '_') diveTarget(X.ze + 0.1, 1);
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
  pSpin: 0, pYaw: 0,   // (the carried panel's spin by the sticks with Free moving off, kept for its next carry, and its yaw then: carry, v270)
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
// Around you (src/SPEC.md, "Surround"; diveSur, e2_scene.js): the dive fills the room. The focus 1.2 m ahead of your eyes
// and 0.7 m under them (about 0.9 m over the floor of someone 1.6 m to the eyes), a view unit XR.baseR metres (Z keeps its
// meaning: the view at the focus 0.72 m wide), level, turned only to face you (the rig's turn), never resized or turned by
// hand: the grip moves the panel only (xrGrabScene) and xrCap's work is the chamber's (diveOut, src/sets/dive.js)
function xrPlaceLife() {
  if (!diveSur()) return false;
  const R = DIVE.sur;
  R.m = XR.baseR; XR.R = R.m; XR.hitR = 1.15; XR.target.set(0, 0, 0);
  GL.world.quaternion.identity(); GL.world.scale.setScalar(XR.R);
  GL.world.position.set(0, -R.below, -R.ahead);
  return true;
}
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
// the trigger on the ladder of powers of ten (explore mode): held, the bead follows the ray; let go unmoved, a
// landmark's name glides there (diveLadderHit, e4_explore.js); anywhere else as every story (dragging turns the scene)
function xrPressScene(c, h) {
  if (h.kind === 'ladder') { if (APP.mode === 'explore') { c.press = { kind: 'ladder', h, y0: h.z, moved: false }; buzz(c, 0.2, 12); } return; }
  c.press = Object.assign(startDrag(c), { kind: 'globe', i: h.i, pk: h.pk }); orbit.held = true;
}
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
  if (p.kind === 'ladder') { if (p.moved) { diveTarget(X.ze, 1); renderAll(); } else { buzz(c); diveLadderClick(p.h); } return; }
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
// around you the grip holds the panel only: the world is the room (src/SPEC.md, "Surround")
function xrGrabScene() { return diveSur(); }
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
// what a controller points at: the ladder (beside the core), else the scene as every story
function xrSceneHit(c) { return diveLadderHit(c.o, c.d) || xrBallHit(c); }
function xrDrag(c) {
  const p = c.press;
  if (p && p.kind === 'globe') dragGlobe(c, p);
  if (p && p.kind === 'ladder') {
    DLAD.loose = true; const h = diveLadderHit(c.o, c.d); DLAD.loose = false;
    if (h && Math.abs(h.z - p.y0) > 0.03) p.moved = true;
    if (h && p.moved) diveTarget(h.z, 2);
  }
}
// the right stick zooms the target here (diveSticks, e2_scene.js), not the engine's orbit
function xrSticks() { return false; }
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


// the dive's cap on the scene's size (src/SPEC.md, section 7): its sets keep no keepClear (a sampled cap would fight the
// zoom: a level growing past you would shrink the world), so the world's scale is capped here instead: nothing within
// ZXR.reach units of the focus (the core's rim, radius 1.5 view units and 1.5 down, and the scale) comes nearer your eyes than 0.35 m.
const ZXR = { near: 0.35, reach: 2.1, h: new THREE.Vector3() };   // (2.1: the core's lower rim, review of the code)
// (v282) Your eyes are taken where they were when the scene was placed (the rig's origin), and the focus where the
// story puts it (XR.globeBase), never where your head or your hands have since taken them: a head that comes close
// changes nothing, and the size your hands gave the scene multiplies the capped scale.
function xrCap(R0) {
  const s = XR.size, d = XR.globeBase.length();
  return s * Math.max(0.02, Math.min(R0 / s, (d - ZXR.near) / ZXR.reach));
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
const sigMainS = () => xrHint() + (DSUR.on ? '|sur' : '|ball');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, diveBandAtZ(X.ze).key, xrHint(), DSUR.on ? 'sur' : 'ball'].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title: story.json's
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).title || KEY;
// the story's points (ul.steps) on the headset's panel (drawStoryEl): lines at most, and the colour of one without
// its own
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
// under the story, the band that leads and its size (src/SPEC.md, section 6, "Canvas twin"): nothing that changes each
// frame or second is on any card (in a shared room the room's own hint takes its place there: drawMain)
const ZHINT = {}, xrHint = () => { const b = diveBandAtZ(DIVE.z); return ZHINT[b.key] || (ZHINT[b.key] = `${b.name}: ${diveSize(Math.pow(10, (b.z0 + b.z1) / 2))} across`); };
// the main panel (the engine's drawMain, with the story's switch at the foot of the story: Around you or In a ball, this
// headset's own, src/SPEC.md "Surround"; explore has it in its pane, drawScenesPane)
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
    const sx = diveSurButtons(ctx, P, P.h - 86);
    textBlock(ctx, HOST.room && HOST.room.inRoom() ? HOST.room.gripHint : xrHint(), 44, P.h - 74, sx - 64, 22, 30, VC.faint);
  } else drawExplorePane(ctx, P, 40, 120, P.w - 80);
}
// the switch, right-aligned at y: returns its left edge
function diveSurButtons(ctx, P, y) {
  const bw = 164, x = P.w - 44 - 2 * bw - 10;
  vButton(ctx, P, 'sur:on', x, y, bw, 52, 'Around you', () => diveSurSet(true), { on: DSUR.on, px: 21 });
  vButton(ctx, P, 'sur:off', x + bw + 10, y, bw, 52, 'In a ball', () => diveSurSet(false), { on: !DSUR.on, px: 21 });
  return x;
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
  if (y + 60 < bottom) { diveSurButtons(ctx, P, y); y += 68; }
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
    APP[name] = function (...args) { const r = f.apply(APP, args); DAF.at = 0; DAF.d = 0; if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go; DAF: a pause, seek or mode change is no slow frame to make up)
  }
}
// the narration plays while the story plays (at a slideshow stop, a voice may finish its chapter: slideSound)
// (an arrangement whose chapters are longer or shorter plays each line from its cue: arrSync)
function audioSync() { if (AUD) { const [w, t] = slideSound(); if (ARR.R) arrSync(w, t); else AUD.sync(w, t); } }
// While the narration plays it is the clock, but only by nudging the story's pace, never by a jump or a hold: the zoom
// never stops or skips while the voice lags or runs ahead (src/SPEC.md, section 1; the engine's audioFollow jumps the
// clock to the sound 0.6 s away and holds it with a stalled one). AUD.follow(t) gives t + 0.2 d for a sound d seconds
// off within 0.6 s, else the sound's place: d is read back from it. While the sound is known to play, the clock also
// keeps the time a slow frame lost to the frame's 0.1 s cap (the sound does not wait for frames; up to 0.5 s a frame),
// then closes what is left at most 25 % faster or slower. A sound more than 4 s off (it stalled, or came back after a
// pause) is moved to the story instead (AUD.seeked: the next sync plays it from the story's place).
const DAF = { at: 0, d: 0 };
function audioFollow() {
  // (a gap over 0.5 s is no slow frame but a pause, a hidden tab or a stall: nothing to make up, never a jump)
  const now = performance.now(), gap = DAF.at ? (now - DAF.at) / 1000 : 0, real = gap > 0.5 ? 0 : Math.max(0, gap), dt = Math.min(0.1, real);
  DAF.at = now;
  if (!AUD || SLIDE.tail) return;
  if (ARR.R) { APP.t = arrFollow(APP.t); return; }   // (an arrangement's own recording: as every story)
  const g = AUD.follow(APP.t) - APP.t;
  if (!g) return;
  APP.t += real - dt;
  const d = (Math.abs(g) < 0.13 ? g / 0.2 : g) - (real - dt);
  if (Math.abs(d) > 4) { AUD.seeked(); DAF.d = 0; return; }
  // (the lag smoothed over about a second: a media element's coarse currentTime would otherwise jitter the pace)
  DAF.d = (DAF.d || 0) + (d - (DAF.d || 0)) * Math.min(1, dt);
  APP.t += clamp(0.5 * DAF.d, -0.25, 0.25) * dt;
}
function audioLabel() { return AUD ? AUD.label() : ''; }
function audioToggle() { HOST.audio.toggle(); }

// ------------------------------------------------------------- slideshow --
// Slideshow (HOST.slides: on for this story, or for all): the story waits at the end of each chapter, all its text
// shown, until Next (or Play) goes on. The stop is a pause and a seek, Next a play, so in a shared room they reach
// the station's clock like a pause and a play by hand, at the same t on every device.
const SLIDE = { at: -1, go: -1, last: 0, lt: 0, lp: false, tail: null, from: 0 };
// No slideshow here: the story never waits at a chapter's end (src/SPEC.md, section 11, item 6: one shot, no stop). The
// switch reads off and does nothing in this story; the page's row with Next and the switch is hidden (slideDOM).
const slidesOn = () => false;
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
function slideToggle() {}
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

// the page's slideshow row (Next and the switch): hidden in this story, which never waits (slidesOn); its mark is left
// so the next story's slideDOM shows the row again
function slideDOM() {
  const row = $('#slides');
  if (!row || row.dataset.s === 'dive') return;
  row.dataset.s = 'dive'; row.hidden = true;
  const bar = $('#btnNextBar');
  if (bar) bar.hidden = true;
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
    X.z = z; X.v = 0; X.zt = 0; X.az = 0; X.dE = 0; X.zts = 0; X.zh = 0; diveTarget(z);   // (no move by hand yet: no old ts or h)
    X.t0 = performance.now();
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    if (X.zh) diveTarget(X.ze, 1);   // (a drag, a pinch or the stick cut off by the story: let go, never h: 1 left behind)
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
