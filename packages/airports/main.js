// Network theory, told with the world's airports: the airport story, a story package (tools/packages/SPEC.md). The world's
// airline network as OpenFlights had it in 2014 (3,214 airports, 18,858 non-stop routes) on Natural Earth's globe
// (sets/model.js); its statistics computed with NetworkX on the full graph, every other number as the page runs. Made by
// the app's authors; narrated by a human voice (audio/narration.mp3, whose clock is the story's).
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('airports', function (HOST) {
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
const KEY = 'airports';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The airports story's globe: sets/model.js from its line 'const NET_B64=' on, unchanged (src/build.mjs)
const AIRPORTS_GLOBE = function (HOST) {
const NET_B64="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HwAfAB8AHwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAcABwAHAAcABwAHAAcABwAGwAbABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABkAGQAZABkAGQAZABgAGAAYABgAGAAYABgAGAAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFQAVABUAFQAVABUAFQAVABUAFQAVABUAFQAVABUAFQAVABUAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAATABMAEwATABMAEwATABMAEwATABMAEwATABMAEwATABMAEwATABMAEwATABMAEwATABMAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABEAEQARABEAEQARABEAEQARABEAEQARABEAEQARABEAEQARABEAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAsACwALAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQMAAAIBAAYDAQAAAQEBAAEBAAECAAEBAAIBBgABAAEAAgACAAABAQIAAQECAQMBBgIBAwIAAQIBAAEAAgEBAwABAAIAAQEAAwUAAAADAQEBAgEBBAECAwECAQEBAwADAQEDAwECAQEBAQAAAwACAQEGAAIAAgACAQABAQIDAQYBAQIBAQIBAQEBBgECAAQBAAEBAgABAgECAwAGAQMABQEBAgEBBAECAwICAgABBgEBAQEBAgUEAQEFAQABAAEBAAECAgEAAAADAgEBAQACAgEBBgMFBQMDAgEDAAMCAAECAwEDBgUAAgYFAQICAwIBAQEGAwABAAECAgMDAgACAQMEAAEBAAICAwABAQMCAgECAQUCAAYAAQAHAwEDAgADBgIABgACAQEAAgAAAwECAQAAAQQAAAEGAwECAAEBAwIEAQEBAAEJAQAABQECAgEBAgIBAQYAAgABAQIDAQUBAQEBAwQBAAUCAQEGAAEBAgEBAAABAQMGAAUAAQQCAwMBAAMAAQMAAQACAAECAQIAAQcDAwYCAQAGAQABAAEDAQQDAQMBAAYAAQAAAAEDBAQAAAADAgIDAwAAAwEGBgECAAICCQYIAAEAAAIDAQABAgAEAAEGAAEAAAMABgIGAgIDBgUBAQMFAQACAQcBBQIDBQAABQAFAQACAgIJCAMCAQIAAQMABQEJAwEABgEBAwADAAABAAMDAQIGAAEBAAACAQIBCQABBgMDAQACAwEHBgADAgMAAgYDAgIGAAMCAAABAAEAAgACAgEDAQEDAAIAAwICAAICBAYHAAADAAEDAAIAAAIBAgADAQADBgIBBQMDAgACBwAAAQUDAQMGBQMABQYEAgEBAQAFAgMGAwEBAAMAAgEFAAEAAAEDAQUBAAEDAQAJAgACAgABAgYAAQMAAQAJAAgICAMBAgEFAAAAAQUCAAMDAAAAAAEBAwYCAgECAQAFBgYBAAAEAgABBAIGBggICAAAAwIAAQEGAAACBgACAQYAAQACCQkEAgIABgAGBAACAgIGBAMAAgMBAAMGAwMGBAEDAQEEAQMBAAADAAMCAwMFBgEABQICAAkAAwEABQcJBwQAAAQAAAIAAQMCAAEDAAAAAwAJAQMGAwIDAwIDAwMCAQEAAQEBBQACBQAFAwADAgMBAgECAAMBBgUBAAkCAwIJAAMCCAMAAAEBAAMCBgADAgIDCQUHAwAFBgMAAgEJAwAABgEDAAICAQUFAgICAgEHAAUDAgMABAUAAAAGAwIGAAIEAAUDAwAACQABAQUBAAMDBgICAggAAAMBAAAFBgMAAQADAwAAAQAFBAEAAAUCAQYHAAABAgIBAgMDAAECBQIGAQkCAgQAAAEDAQIJAAYBAAMCAAIBCQAEAgMAAAkFAgACBgUABgMAAAIABQMDAgMFAQMCAAMBAAMGAwEBAggCCQAIAAgDBAACAgQFAQMCAwAAAAkDBgIGAQkBBQIDAgEABAAAAQABAwABAAEEAwMBAgADCQcAAgADBQUDCQUBAgICAQYBAQIBAAEEAwQACQIEBgAJBAICAgYBBAQFAAIGAwMAAwYBAQMAAQIFBAUCBQAGAAAJAQUCBgcABgMBAAAAAQAEAAIFAAUBAgECCQYHAwECAQADCAAJCAgAAAAAAAkGBgkBBQkAAAIDBgQDAQMAAQIABgADAAUEBwABBQIFAAQCAAADAwACBgIEAQADAgUABgMBAAIJAQIHBgEBAwQDAwkAAAMCAQMCAgQCAwEEAAkCAQAFAwMDAgICCQUBAgMDAgEHAQIBBwYBAwQFAgABBAAHBgEACQQDAwkAAwIDAgICCQMJBAEABQIGAgMBAgEFBgMBAQEJAgEHAAECAQMCCQUCAQAFAwACBAICAQIGAQEGAAADBAUGBAUCAwEFAAcDAgQFCQAJCAgIAAkACAIICAAICAAICAgIAgAAAwYDBwMABwIHAAUDAAkDAgMDBQQFAgQDBgMFAwkDAAAEAwUDCQQBCQABAgcEAwkEAQUFAgUFAAAEAgAFAAQABQAEAQIDAgMBAQIEAQUCAAkDAwAHBwMDAAUJAwAJAQAJAAAFAQECAwAABQIABAcDBAEAAwAEBAMEBAMJBwIHCQAFBgMEAQQFAgQEAQAAAwMDAwUJAgkDAQECBQUCBwMCAwQEBwYCBAcDBwYGAwcCAgQGBAcHAQACBAAJCQkCAQQAAAEAAQADAAIJAwUAAQQAAAICAgMEBAAJAgIGAwkEBgMEBAUHBgYJAgAHAgUDBAcBAQkBAwAFAAAJAQYFBAEEAQkCBAAABgIFBAcFAAQEAAkJAwAAAQUHAwEHBwQDCQMBBQYDCQQECQIEAgkDAQMDBAUEBAIJAAQJCQMABAYGAgYEBwQBCQIBAQMBAgQJAgMCAgkACQgACAgICAkACAgICAgICQgICAAICAgICAkICAAACQAACAgICAgJAAAIAAAAAAgFBAkCAwUEAQEDAwEBBQMABwQEAwMDBwIIAgQAAwIAAgAAAwMDAAUAAgMHAAEEAQAACQMGAgQDAwEEAAMEAgMBBwQCAAECCQMJAwMCBAQFAAAAAwMHBAQCBQIDAAMDBQUABwABBwUBBAIJBAcDAAAFBAAAAAABAAMGAAkEBwAAAgAJAwQAAQADAgADAgcEAwMCBwMDAAYGAQEEBwcBAgkEAgkBAQAJBQACBAAJBAADAAQDAgcDBAQDAwADCQUCBQcCAgkDAwcDAgkBAAACAgMDBwcAAgEAAgAEAgEHAAADAAAJAAcJAAQBAwMDBQAABAMJAAADAQMJCQkACQEFCQEDAgMDBAYBAgkJAwMCBwkHAQkECQEJBwYCAQEGBAEBAQMCAQIHAgQDCQUCAAQAAAIAAAICAgYJAAQEAAMBBAEAAAMBBQIAAAEJAgAEBQQDBAACAAUEAwMDAAIJAAIHAwECAAUCAwQJAgUGBQAACQMCAAABAAMJAQQABwMDCQMJAwIHBAIABgQDBAcCAAIDAwEFAQAHBQEAAAIGAwACAwQAAAAFAQYFAAEDAgEABwQCAAUFBgQEAAcAAAMCBQADAwMFBQIJBQADBAYJBAECBQIABAkDAAABCQAEAAcCAAcDBwUJAQYACQAAAQcCAAkDAAUDAAAHAwIJBwADBAIFAwIAAgUJAQIEBwIABgAHAAAEAwIDBAAFAgEABQkCAgMCBgMGBAYAAwYCAgMCCQECAgIFBwMBAAAGAQADAQQBBAIHBwQEBwkHBwMEAQkAAwAACAkHAggAAAgIAAgICAgICAgCCAAAAAgIAAAACAgIAAAACAgICAgACAgIAAgAAAAIAAIICAgCAwgIBQkICAIDAAQAAwAAAAMHCQUDAQcDAAEJBwAAAQEFBwEABQcEAQkFAAQAAAcBBAQDBQEFBAMBAgACAAMDAwADAwACAwABAAIAAAEBAAICAAACBQUFAwECAwUDAQIAAQECBAAEAAACBwADAAUFBQIGAwAJBQUEAAMACQAFBAAAAgAGBQAAAAMJAggGAgAFAAAEAgMDAAECAgEBBAAEAAABAAMJAAMAAgMBBwQHAgUABgAAAAMAAAAFCQAEAgQABgAAAwAGBAQAAAMDAAABAwEDBQAACQAABQMFAgMAAgAEBAEAAAcAAwIDBQIAAAcGAgYDBAkGBwMCCQYBBwkDAQECAAAFAAUDBQQCAgMCAAADAAEBAgMFCQEDAQMBAQQCAgIDAwMHAwQGAgMDAQQCBwMDCQICBwkBAgECCQcBAwIHBgcHAgYBAwEBAAIAAAACAgQFAQEBAAADBAkCAgACAAIBAAQDAgADAwcCBgIAAwAAAgACAAIAAAUCBAAJAAMDBAIFAQACAQcAAwIABAcDAAQAAAMDAwAHAwAABAAEAgMDAAICBwAHAgkAAQICAgAJAwQFAgkGAgEAAAAGAgIBBQAEAQEJAgYABwEFBAIAAAYFBgMAAwAABQcFBwMAAwAEBQEDBQAAAAUAAgMCAAUDBwQHAAkEAAAGAAEAAgMDAwMDAAQABQYBBQUAAQAEAQIFAAMBAAQDBAAFAQIAAwAEBQMHAAMFAQMCAAcAAgUAAQMAAQAHAAcAAgAAAAQDBQEAAQAFAgIAAgEABQUGAAIAAgABAwQFAQECCQQDCQIHAwMFBAICBwkGAQMFAgMCAAIABQIDAAAAAQIAAAEJBgICCQIBBQYGAAMDBQQAAQEHAAMAAwEAAgAEAAEDAgAGBAQHBAIEAgQHAwICAAQEAQgCBAAIAwgIAAgCAAgIAAIAAwgIAAAACAgCCAkGAAAAAAAICAAEAgMAAAEAAAACAAAAAwAAAAQAAAAFAAAABgAAAAcAAAAIAAAACgAAAAsAAAANAAAADgAAAA8AAAAQAAAAEQAAABIAAAATAAAAFAAAABUAAAAWAAAAFwAAABgAAAAZAAAAGgAAABsAAAAcAAAAHQAAAB8AAAAgAAAAIQAAACIAAAAjAAAAJQAAACYAAAAnAAAAKAAAACkAAAAqAAAAKwAAACwAAAAuAAAALwAAADAAAAAxAAAAMgAAADMAAAA0AAAANgAAADcAAAA4AAAAOQAAADoAAAA7AAAAPAAAAD4AAAA/AAAAQAAAAEEAAABDAAAARAAAAEYAAABHAAAASAAAAEkAAABKAAAASwAAAE8AAABQAAAAUQAAAFIAAABUAAAAVQAAAFcAAABZAAAAWgAAAF0AAABeAAAAXwAAAGAAAABhAAAAYgAAAGYAAABoAAAAaQAAAGoAAABrAAAAbAAAAHEAAAByAAAAdQAAAHYAAAB5AAAAegAAAHwAAAB9AAAAfwAAAIAAAACCAAAAgwAAAIYAAACIAAAAigAAAIsAAACMAAAAjQAAAJEAAACSAAAAlAAAAJYAAACXAAAAmQAAAJoAAACbAAAAngAAAJ8AAAChAAAAogAAAKMAAAClAAAApgAAAKgAAACvAAAAsQAAALIAAACzAAAAtAAAALUAAAC6AAAAuwAAALwAAAC9AAAAvgAAAMAAAADBAAAAwwAAAMYAAADHAAAAygAAAMwAAADOAAAA0wAAANQAAADZAAAA2wAAANwAAADhAAAA5AAAAOcAAADqAAAA7AAAAPEAAADyAAAA8wAAAPcAAAD8AAAABQEAAA0BAAAQAQAAEQEAABMBAAAdAQAAIAEAACYBAAAoAQAAKQEAAC8BAAA0AQAAPgEAAEABAABDAQAARAEAAEUBAABHAQAATQEAAFABAABRAQAAVAEAAFcBAABaAQAAWwEAAF4BAABgAQAAYgEAAGYBAABqAQAAcQEAAHQBAAB2AQAAeAEAAHkBAACMAQAAjgEAAJEBAACTAQAAlAEAAJcBAACeAQAAoAEAAKMBAAC3AQAAygEAAMwBAADNAQAA0QEAAPABAAAEAgAACAIAABsCAAAdAgAAJgIAACoCAAA9AgAAQwIAAEkCAABlAgAAaQIAAHsCAACGAgAAngIAAKACAAChAgAAogIAALICAAC5AgAA/gIAAA0DAAAYAwAAVgMAAFcDAABnAwAAcAMAAJMDAACYAwAAtgMAAMEDAADeAwAA4QMAAPMDAAAyBAAAMwQAAEMEAAB1BAAAygQAACoFAAA6BQAAaAYAAHEIAACUCAEAAgABAAMAAQAEAAEABQABAAYAAQAHAAEACAABAAkAAQAKAAEACwABAAwAAQANAAEADwABABAAAQARAAEAEgABABMAAQAUAAEAFgABABcAAQAYAAEAGQABABoAAQAcAAEAHQABAB4AAQAfAAEAIAABACEAAQAiAAEAIwABACQAAQAlAAEAJwABACgAAQApAAEAKgABACsAAQAsAAEALgABAC8AAQAwAAEAMQABADIAAQAzAAEANAABADUAAQA2AAEANwABADgAAQA5AAEAOgABADsAAQA8AAEAPQABAD4AAQA/AAEAQAABAEEAAQBDAAEARAABAEYAAQBHAAEASQABAEoAAQBLAAEATwABAFAAAQBRAAEAUgABAFQAAQBXAAEAWQABAFoAAQBdAAEAXgABAF8AAQBgAAEAYQABAGIAAQBkAAEAZgABAGgAAQBpAAEAagABAGsAAQBsAAEAbgABAG8AAQBwAAEAcQABAHIAAQBzAAEAfAABAH0AAQB/AAEAgAABAIIAAQCFAAEAhgABAIgAAQCLAAEAjAABAI0AAQCOAAEAkQABAJIAAQCUAAEAlwABAJoAAQCbAAEAnQABAJ4AAQCfAAEAogABAKUAAQCmAAEAqAABAKoAAQCrAAEArQABAK8AAQCwAAEAsQABALIAAQC0AAEAtQABALoAAQC7AAEAwgABAMMAAQDHAAEAygABAMwAAQDOAAEAzwABANAAAQDSAAEA0wABANQAAQDVAAEA2AABANkAAQDbAAEA3AABAN8AAQDhAAEA4wABAOUAAQDnAAEA6gABAOwAAQDvAAEA8QABAPIAAQDzAAEA9AABAPcAAQD8AAEA/QABAAwBAQANAQEAEQEBABMBAQAdAQEAIgEBACYBAQAoAQEAKQEBACwBAQAvAQEANAEBADkBAQA/AQEAQAEBAEMBAQBEAQEARQEBAEoBAQBMAQEAUAEBAFQBAQBXAQEAWgEBAFsBAQBdAQEAXgEBAGABAQBiAQEAYwEBAGQBAQBqAQEAawEBAG4BAQBzAQEAdQEBAHwBAQCBAQEAgwEBAIQBAQCFAQEAjgEBAJEBAQCXAQEArQEBALcBAQC+AQEAvwEBAMkBAQDXAQEA6wEBAPQBAQD3AQEACAIBAAoCAQAbAgEAHQIBACECAQAmAgEAJwIBAEECAQBMAgEAXwIBAG4CAQB7AgEAfwIBAIUCAQCMAgEAmgIBAJwCAQCuAgEAsgIBAP4CAQAMAwEAHwMBAC8DAQBaAwEAmQMBAMEDAQDzAwEAZgQBALkEAQAkBgIAAwACAAQAAgAFAAIABgACAAcAAgAIAAIACgACAAsAAgANAAIADgACAA8AAgAQAAIAEQACABIAAgATAAIAFAACABYAAgAXAAIAGAACABkAAgAaAAIAGwACABwAAgAdAAIAHgACAB8AAgAgAAIAIQACACIAAgAjAAIAJQACACYAAgAnAAIAKQACACoAAgArAAIALAACAC4AAgAvAAIAMAACADEAAgAyAAIAMwACADQAAgA1AAIANwACADgAAgA5AAIAOgACADsAAgA8AAIAPgACAD8AAgBAAAIAQQACAEQAAgBGAAIARwACAEkAAgBKAAIASwACAEwAAgBPAAIAUAACAFEAAgBSAAIAVAACAFUAAgBXAAIAWQACAFoAAgBdAAIAXgACAF8AAgBgAAIAYQACAGIAAgBkAAIAZgACAGgAAgBpAAIAagACAGsAAgBuAAIAbwACAHAAAgBxAAIAcgACAHYAAgB8AAIAfQACAH8AAgCAAAIAgQACAIQAAgCFAAIAhgACAIgAAgCKAAIAiwACAIwAAgCNAAIAkQACAJkAAgCaAAIAnQACAJ4AAgCfAAIAoQACAKIAAgCjAAIApgACAKgAAgCqAAIArQACAK8AAgCxAAIAsgACALMAAgC0AAIAtQACALoAAgC7AAIAvgACAMAAAgDBAAIAxgACAMcAAgDJAAIAzgACAM8AAgDQAAIA0gACANMAAgDVAAIA1gACANsAAgDcAAIA4QACAOMAAgDkAAIA5QACAOcAAgDqAAIA6wACAOwAAgDvAAIA8QACAPQAAgD3AAIA/AACAAIBAgALAQIADAECAA0BAgATAQIAHQECAB4BAgAgAQIAJQECACYBAgAoAQIAKQECAC4BAgAvAQIANAECAD8BAgBEAQIARwECAEoBAgBQAQIAUQECAFoBAgBbAQIAYgECAGQBAgBmAQIAagECAHgBAgB8AQIAgwECAIUBAgCIAQIAjgECAJEBAgCXAQIAmgECAJ8BAgCkAQIArgECALQBAgC4AQIAvwECAMYBAgDNAQIAAwICABECAgAWAgIAFwICABsCAgAdAgIAMgICADQCAgBLAgIATAICAFECAgBbAgIAXAICAGsCAgBwAgIAegICAHwCAgCFAgIAjgICAJQCAgCXAgIAmQICANICAgDXAgIADwMCABIDAgAWAwIAGgMCABwDAgA/AwIAfwMCAKsDAgC7AwIAyAMCAOEDAgAoBAIAMgQCAMgEAgDhBAIAZwUCAHYFAgCkBgIARAwDAAUAAwAGAAMABwADAAoAAwALAAMADQADAA4AAwAPAAMAEAADABEAAwASAAMAEwADABYAAwAXAAMAGAADABkAAwAaAAMAGwADABwAAwAdAAMAHwADACEAAwAjAAMAJQADACcAAwApAAMAKgADACwAAwAuAAMALwADADAAAwAxAAMAMgADADMAAwA0AAMANQADADgAAwA5AAMAOgADADwAAwA/AAMAQQADAEcAAwBIAAMASgADAEsAAwBPAAMAUAADAFEAAwBSAAMAVAADAFUAAwBZAAMAWgADAF4AAwBfAAMAYQADAGIAAwBkAAMAZgADAGgAAwBpAAMAagADAGsAAwBuAAMAcgADAHMAAwB8AAMAfQADAH8AAwCAAAMAgQADAIIAAwCFAAMAhgADAIwAAwCRAAMAmgADAJsAAwCdAAMAngADAJ8AAwCiAAMAqAADAKkAAwCqAAMAsAADALEAAwCyAAMAtAADAMoAAwDOAAMA0gADANMAAwDUAAMA1QADANgAAwDZAAMA2wADANwAAwDeAAMA4wADAOoAAwDsAAMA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IQIHAEwCBwBeAgcAZQIHAGkCBwBsAgcAfQIHAIcCBwCaAgcAnAIHALECBwC7AgcADQMHABgDBwBPAwcAVgMHAGkDBwBwAwcAmQMHAMEDBwAwBAcAVgQHAHkEBwCsBAcA2wQHAMgGCAAKAAgACwAIAAwACAANAAgAEQAIABIACAAUAAgAFwAIABoACAAeAAgAIAAIACIACAAkAAgAJQAIACYACAAnAAgAKwAIADcACAA5AAgAOwAIAD0ACABCAAgARAAIAEYACABJAAgASwAIAEwACABNAAgATgAIAFYACABgAAgAbAAIAG8ACAB0AAgAdgAIAHgACAB7AAgAjwAIAJAACACSAAgAlgAIAJwACACgAAgAoQAIAK4ACAC7AAgAvwAIAMIACADIAAgAyQAIAM8ACADdAAgA4AAIAOcACADoAAgA6wAIAPYACAD4AAgA/wAIAAQBCAAHAQgACwEIABYBCAAYAQgAGgEIACQBCAAqAQgAMgEIADMBCAA2AQgARgEIAEsBCABXAQgAWQEIAGcBCABtAQgAggEIAIcBCACJAQgAiwEIAJgBCACbAQgAnQEIAKYBCACoAQgAqgEIAKwBCACxAQgAswEIALkBCAC6AQgAwQEIANYBCADZAQgA+AEIAAICCAAFAggACwIIABACCAATAggAHwIIACUCCAArAggAMQIIADwCCABCAggARgIIAE4CCABUAggAXQIIAHMCCACSAggAlgIIAJgCCACpAggArQIIAL0CCAC/AggAwwIIAMYCCADIAggA0wIIANgCCADZAggA7QIIAO4CCAD3AggAAAMIAAMDCAAOAwgAIAMIADoDCAA9AwgAWAMIAIADCACsAwgAsAMIALkDCADFAwgA0gMIAOoDCAAOBAgAHgQIACsECACEBAgAiQQIAKcECACxBAgAywQIANUECADsBAgA9wQIAAgFCAAaBQgAfAUIAL0FCAACBggAJQYIACcGCABsBggAdgYIAH8GCACDBggAxgYIAIcHCACjBwgAqAcIAKoHCADlBwgAYggIAIcICABMCQgAwgkIAMgJCAADCggAegoIAIEKCADKCggABgsIAMkLCADmCwgA8wsIAC4MCQAKAAkACwAJAA0ACQAOAAkADwAJABAACQASAAkAEwAJABgACQAZAAkAHwAJACEACQAjAAkAKAAJACoACQAuAAkALwAJADAACQAxAAkAMgAJADQACQA4AAkAOQAJADwACQA/AAkAQAAJAEMACQBIAAkATwAJAFEACQBSAAkAVwAJAF8ACQBlAAkAZgAJAGsACQB9AAkAgQAJAIsACQCMAAkAkQAJAJ0ACQCeAAkAnwAJAKYACQCoAAkArQAJALAACQC1AAkAxwAJANAACQDSAAkA1AAJAOUACQDmAAkA6gAJAO0ACQDyAAkA9AAJABcBCQAiAQkAJQEJADABCQA5AQkARQEJAFQBCQBWAQkAWwEJAF4BCQBrAQkAbAEJAHUBCQB2AQkAeAEJAI4BCQCVAQkAmQEJAKcBCQC8AQkAvQEJAL4BCQDFAQkA1QEJANoBCQDcAQkA3gEJAOIBCQDtAQkAAwIJAAwCCQAaAgkAJwIJADACCQA3AgkAOwIJAEECCQBYAgkAbAIJAH0CCQCCAgkAhQIJAIwCCQCPAgkAmwIJAKwCCQCyAgkAzQIJANUCCQDgAgkA4QIJAOwCCQDwAgkA9AIJAAEDCQAQAwkAEwMJACYDCQAnAwkATAMJAG4DCQCDAwkAjwMJALIDCQC1AwkAyAMJAOcDCQD3AwkABQQJABwECQAoBAkAMAQJAEwECQBOBAkAegQJAI8ECQCbBAkAqAQJAK8ECQCyBAkAxQQJANgECQDZBAkA4gQJAOsECQD5BAkAAAUJABIFCQBLBQkAYgUJAGkFCQCGBQkAiQUJALUFCQDMBQkANQYJAF4GCQCOBgkAmAYJALkGCQDVBgkA8wYJAGkHCQCuBwkAywcJADoICQBMCAkAUAgJAGoICQC6CAkA2QgJAP0ICQAYCQkAPgkJAFMJCQBXCQkAagkJAGoKCQB5CgkA+goJACQLCQB0CwkAfwsJAIgLCQCKCwkAvgsJADwMCgALAAoADQAKAA4ACgAPAAoAEAAKABEACgASAAoAFgAKABcACgAYAAoAGQAKABoACgAbAAoAHAAKAB0ACgAfAAoAIQAKACMACgAlAAoAJwAKACkACgAqAAoALAAKAC4ACgAwAAoAMQAKADIACgAzAAoANQAKADcACgA4AAoAOQAKADsACgA8AAoAPgAKAD8ACgBAAAoAQQAKAEUACgBHAAoASQAKAEoACgBLAAoAUgAKAFQACgBWAAoAWQAKAF4ACgBfAAoAYQAKAGQACgBnAAoAaAAKAGoACgBrAAoAbgAKAHAACgByAAoAfAAKAH8ACgCBAAoAhQAKAIcACgCKAAoAjAAKAJAACgCRAAoAmgAKAJsACgCdAAoAnwAKAKYACgCnAAoAqgAKAK0ACgCwAAoAsQAKALsACgDAAAoAygAKANUACgDZAAoA3AAKAN4ACgDjAAoA5QAKAO8ACgD0AAoA9QAKAPwACgD9AAoAAgEKAAMBCgAKAQoADgEKABcBCgAcAQoAHgEKACUBCgAuAQoAMAEKADkBCgA6AQoAQAEKAFYBCgBdAQoAZAEKAGUBCgB3AQoAeAEKAH8BCgCAAQoAhgEKAJMBCgCUAQoAlQEKAJkBCgCcAQoAogEKALcBCgC7AQoAvgEKAMwBCgDhAQoA5gEKAPABCgD+AQoABAIKAAkCCgAPAgoAGgIKACgCCgApAgoAOAIKADoCCgBKAgoATQIKAFECCgBoAgoAiwIKAIwCCgCRAgoAmwIKAK8CCgDFAgoAzAIKAOECCgD/AgoACQMKAAwDCgARAwoAGwMKAB8DCgAhAwoAJAMKAEsDCgBPAwoAUgMKAFQDCgBkAwoAewMKAIUDCgCMAwoAxgMKAM8DCgAABAoAHQQKADwECgBlBAoA7QQKADcFCgBqBQoAtAUKAMsFCgBsBwoAgAkLAAwACwANAAsADwALABAACwARAAsAEgALABMACwAUAAsAFgALABcACwAYAAsAGQALABoACwAbAAsAHAALAB0ACwAeAAsAHwALACAACwAhAAsAIgALACMACwAkAAsAJQALACYACwAnAAsAKAALACkACwAqAAsAKwALACwACwAtAAsALgALAC8ACwAwAAsAMQALADIACwAzAAsANAALADUACwA2AAsANwALADgACwA5AAsAOgALADsACwA8AAsAPwALAEEACwBEAAsARgALAEcACwBIAAsASQALAEoACwBLAAsATgALAE8ACwBQAAsAUQALAFIACwBUAAsAWQALAFoACwBfAAsAYQALAGIACwBkAAsAZgALAGcACwBoAAsAaQALAGoACwBrAAsAbAALAG4ACwBwAAsAcgALAHMACwB0AAsAfAALAH8ACwCAAAsAgwALAIUACwCGAAsAiAALAIoACwCMAAsAjQALAJEACwCSAAsAlAALAJsACwCcAAsAnQALAJ8ACwCiAAsApgALAKoACwCxAAsAsgALALMACwC7AAsAwAALAMMACwDOAAsA1AALANUACwDZAAsA3AALAOAACwDjAAsA5QALAOYACwDnAAsA7AALAO8ACwD0AAsA+AALAPwACwD9AAsA/wALAAIBCwAHAQsACgELAAwBCwANAQsAEwELABwBCwAdAQsAHgELACIBCwAoAQsALAELAC8BCwBAAQsARwELAEkBCwBQAQsAYgELAGQBCwBvAQsAcwELAIABCwCDAQsAkwELAMwBCwDkAQsAYwILAHACCwCGAgsAjAILAKACCwCiAgsAbQMLAKsDCwD/AwsAYAQLALQFDAANAAwAEQAMABQADAAXAAwAGgAMAB4ADAAgAAwAIgAMACQADAAmAAwAJwAMACsADAA3AAwAOQAMADsADAA9AAwAQgAMAEQADABGAAwASQAMAEwADABNAAwATgAMAGAADABsAAwAbQAMAHQADAB4AAwAewAMAI8ADACSAAwAlgAMAJwADACgAAwArgAMAL8ADADIAAwAyQAMAN0ADADgAAwA9gAMAPgADAAEAQwABwEMAAsBDAAWAQwAGAEMABoBDAAbAQwAHQEMACQBDAAqAQwAMgEMAEYBDABLAQwAWQEMAGcBDABtAQwAggEMAIsBDACQAQwAmAEMAJsBDACdAQwAqAEMAKwBDACxAQwAuQEMAMEBDADWAQwA+AEMAAICDAAFAgwACwIMABACDAASAgwAEwIMAB8CDAArAgwAMQIMADwCDABCAgwARgIMAE4CDABnAgwAagIMAHMCDAB3AgwAkAIMAJICDACWAgwAmAIMAKMCDACmAgwAqQIMAMYCDADJAgwA0wIMANgCDADuAgwA9QIMAPcCDAAAAwwAIAMMACwDDAAuAwwAOgMMAFgDDABrAwwAjQMMAJcDDACsAwwArwMMALEDDAC5AwwAzQMMANIDDADqAwwA8gMMAAcEDAATBAwAFwQMAEgEDABJBAwAXAQMAGgEDACfBAwAsQQMAOcEDAArBQwATQUMAO4FDAACBgwAFAYMABsGDABzBgwAqgYMAKsGDAC/BgwAxgYMAEUHDABRBwwAXQcMAJYHDACpBwwAtAcMALoHDAC/BwwAGwgMACIIDABgCAwADgkMAPMJDAAfCgwAWwoMAJAKDACWCgwABQsMAAcLDAAwCwwATwsMAKsLDADCCwwA4QsNABQADQAXAA0AGgANAB4ADQAgAA0AIgANACQADQAlAA0AJgANACcADQArAA0AMAANADcADQA5AA0AOwANAD0ADQBCAA0ARAANAEYADQBJAA0ASwANAEwADQBNAA0ATgANAGAADQBsAA0AbwANAHQADQB2AA0AeAANAHsADQCPAA0AkgANAJYADQCcAA0AoAANAKEADQCuAA0AuwANAMIADQDIAA0AyQANAM8ADQDcAA0A3QANAOAADQDnAA0A6AANAPYADQD4AA0A/wANAAQBDQAHAQ0ACwENABYBDQAaAQ0AJAENACoBDQAyAQ0AMwENADYBDQBGAQ0ASwENAFcBDQBZAQ0AbQENAHkBDQB7AQ0AggENAIkBDQCLAQ0AmAENAJsBDQCdAQ0ApgENAKsBDQCsAQ0AsQENALMBDQC5AQ0AugENAMEBDQDOAQ0A1gENANkBDQD4AQ0AAgINAAUCDQALAg0AEAINAB8CDQAlAg0AKwINADECDQA1Ag0ARgINAE4CDQBUAg0AXQINAHMCDQCWAg0ArQINALACDQC9Ag0AvwINAMMCDQDZAg0A5gINAO0CDQDuAg0AAAMNAAMDDQAoAw0AWAMNAGADDQBjAw0AdwMNAIADDQCbAw0ArAMNALADDQDSAw0A3gMNAOoDDQAOBA0AHgQNACsEDQA+BA0ASAQNAIQEDQCJBA0AlAQNAKcEDQCxBA0AuwQNAMsEDQDWBA0A7AQNAPcEDQD7BA0AGgUNALIFDQC9BQ0AJwYNAGwGDQB2Bg0AgwYNAIcHDQCjBw0ApwcNAA0IDQBiCA0AGQkNAEwJDQCdCg0AQwwOAA8ADgAQAA4AEgAOABMADgAZAA4AGgAOABwADgAfAA4AIQAOACQADgAoAA4AKQAOACwADgAvAA4AMQAOADUADgA4AA4AOgAOADwADgA9AA4APwAOAEAADgBDAA4ARAAOAEcADgBIAA4ASgAOAFAADgBRAA4AUgAOAFQADgBXAA4AWgAOAF0ADgBgAA4AZgAOAGkADgBqAA4AawAOAGwADgByAA4AegAOAHsADgB8AA4AfQAOAIAADgCCAA4AgwAOAIUADgCGAA4AiAAOAIoADgCLAA4AjAAOAI0ADgCSAA4AlAAOAJcADgCeAA4AogAOAKMADgClAA4ApgAOAKgADgCvAA4AtAAOALUADgC6AA4AvgAOAMAADgDBAA4AwwAOAMcADgDOAA4A0wAOAOEADgDkAA4A6gAOAOwADgDyAA4A8wAOAPcADgAFAQ4ADAEOAA0BDgAdAQ4AJgEOACgBDgApAQ4ALwEOAD4BDgBDAQ4ARAEOAEUBDgBHAQ4ATQEOAFABDgBRAQ4AVAEOAFcBDgBaAQ4AXQEOAF4BDgBgAQ4AYgEOAGQBDgBmAQ4AagEOAGsBDgBuAQ4AbwEOAHEBDgB2AQ4AhAEOAIUBDgCOAQ4AkQEOAJoBDgCgAQ4AqwEOAK0BDgC/AQ4AxAEOAMkBDgDTAQ4A1AEOANoBDgDkAQ4A9wEOAAMCDgAHAg4ACAIOAAoCDgAdAg4AJgIOACoCDgAuAg4ASQIOAEwCDgBlAg4AcAIOAIYCDgCIAg4AngIOAKACDgCiAg4AuQIOAMsCDgAYAw4AOAMOAFYDDgCTAw4A5gMOAO4DDgDzAw4AKAQOAGAEDgCQBA8AEAAPABEADwASAA8AEwAPABQADwAVAA8AGAAPABkADwAaAA8AHAAPAB0ADwAfAA8AIAAPACEADwAoAA8AKQAPACoADwArAA8ALAAPAC0ADwAvAA8AMAAPADEADwAyAA8ANAAPADgADwA6AA8APAAPAD8ADwBAAA8AQwAPAEQADwBHAA8ASAAPAEoADwBLAA8AUAAPAFEADwBSAA8AVAAPAFUADwBXAA8AWgAPAFwADwBdAA8AXgAPAF8ADwBiAA8AYwAPAGYADwBoAA8AaQAPAGoADwBrAA8AbwAPAHEADwByAA8AegAPAHwADwB9AA8AgAAPAIMADwCFAA8AhgAPAIkADwCKAA8AjAAPAI0ADwCRAA8AkwAPAJQADwCXAA8AmQAPAJ8ADwCiAA8AowAPAKUADwCyAA8AswAPALQADwC5AA8AugAPAL4ADwDAAA8AwQAPAMMADwDGAA8AzAAPAM4ADwDSAA8A4QAPAOQADwDnAA8A6gAPAOwADwD3AA8AAgEPAAUBDwAGAQ8ADQEPABMBDwAZAQ8AHgEPACgBDwAuAQ8ALwEPADEBDwA0AQ8AOwEPAEcBDwBJAQ8ATQEPAFEBDwBVAQ8AWgEPAFsBDwBiAQ8AYwEPAGoBDwBuAQ8AcgEPAIgBDwCaAQ8AowEPAKkBDwC8AQ8A1wEPAOgBDwDrAQ8AAwIPAA0CDwAOAg8AFAIPACECDwAqAg8AQwIPAEkCDwBpAg8AewIPAIYCDwCHAg8AjgIPANcCDwAcAw8AiAMPAP8DDwBiBA8AyAQPAHUHDwDNBw8AawkPAA0LDwC/Cw8A6gsQABEAEAASABAAEwAQABQAEAAWABAAFwAQABgAEAAZABAAGgAQABwAEAAdABAAHgAQAB8AEAAgABAAIQAQACMAEAAlABAAJwAQACkAEAAqABAAKwAQACwAEAAtABAALgAQAC8AEAAwABAAMQAQADIAEAA0ABAANQAQADgAEAA5ABAAOgAQADsAEAA8ABAAPwAQAEAAEABBABAAQwAQAEQAEABHABAASAAQAEoAEABLABAATwAQAFEAEABSABAAVAAQAFUAEABXABAAWgAQAF4AEABfABAAYAAQAGIAEABkABAAZgAQAGgAEABpABAAagAQAGsAEABuABAAcQAQAHIAEABzABAAegAQAHwAEAB9ABAAgAAQAIEAEACDABAAhQAQAIYAEACKABAAjAAQAI0AEACRABAAmgAQAJsAEACdABAAngAQAJ8AEACiABAAowAQAKUAEACoABAAsQAQALIAEACzABAAtAAQALoAEAC7ABAAvgAQAMAAEADDABAAzAAQAM4AEADPABAA0gAQANUAEADZABAA3AAQAOEAEADkABAA5QAQAOcAEADqABAA7AAQAPQAEAD3ABAA+QAQAAwBEAARARAAEwEQABwBEAAlARAAJgEQACgBEAApARAALwEQADgBEABAARAASQEQAFoBEABkARAAagEQAHEBEAB1ARAAeAEQAIABEACIARAAjgEQAJwBEACeARAAvwEQAMgBEAD3ARAAAwIQABgCEACFAhAArgIQALECEAC7AhAACgMQAJ4DEAC+AxAAAQQQAG0FEAAWChEAEgARABMAEQAWABEAFwARABgAEQAZABEAGgARABwAEQAdABEAHgARAB8AEQAgABEAIQARACIAEQAjABEAJAARACUAEQAmABEAJwARACkAEQArABEALAARAC0AEQAwABEAMQARADQAEQA1ABEANwARADkAEQA6ABEAOwARAD0AEQA+ABEAPwARAEEAEQBCABEARAARAEYAEQBJABEASgARAEsAEQBMABEATQARAE4AEQBPABEAUQARAFIAEQBfABEAYAARAGEAEQBkABEAZgARAGgAEQBsABEAbwARAHIAEQBzABEAdAARAHYAEQB7ABEAfQARAIwAEQCPABEAkgARAJYAEQCaABEAmwARAJwAEQCfABEAoAARAKEAEQCuABEAuwARAL8AEQDCABEAwwARAMcAEQDIABEAyQARAM8AEQDcABEA4AARAOcAEQDrABEA9gARAPgAEQD/ABEABAERAAsBEQARAREAFgERABgBEQAaAREAHQERAB4BEQAgAREAJAERACoBEQAuAREANgERAEABEQBKAREASwERAFcBEQBZAREAbQERAG8BEQB0AREAggERAIQBEQCJAREAiwERAKYBEQCqAREAqwERALIBEQCzAREAyQERAM4BEQDRAREA0wERANYBEQDZAREA2wERAPIBEQD1AREAGwIRAB4CEQArAhEANQIRAFoCEQBdAhEAagIRAHYCEQCAAhEAiAIRAL4CEQAKAxEAOAMRAEEDEQBIAxEAcQMRAJYDEQAhBBEARwQRALkEEQDqBBEA6ggSABMAEgAUABIAFQASABcAEgAYABIAGQASABwAEgAdABIAHwASACAAEgAhABIAJQASACgAEgApABIAKwASACwAEgAtABIALgASAC8AEgAwABIAMQASADQAEgA1ABIAOAASADsAEgA8ABIAPwASAEAAEgBDABIARgASAEcAEgBKABIASwASAFAAEgBRABIAUgASAFQAEgBVABIAVwASAFoAEgBcABIAXQASAF8AEgBgABIAYwASAGYAEgBoABIAaQASAGoAEgBrABIAbwASAHEAEgByABIAcwASAHYAEgB6ABIAfAASAIAAEgCDABIAhQASAIYAEgCJABIAjAASAI0AEgCRABIAkwASAJQAEgCXABIAngASAJ8AEgChABIAogASAKMAEgClABIArwASALkAEgC6ABIAuwASAL4AEgDBABIAxgASAMcAEgDOABIAzwASANwAEgDnABIA6wASAOwAEgD3ABIA+QASAPwAEgAEARIABQESABEBEgATARIAGQESACYBEgAoARIALgESADYBEgA4ARIAQAESAEkBEgBKARIATAESAFoBEgBqARIAbgESAHEBEgB5ARIAfAESAIABEgCIARIAmgESAKYBEgDRARIA6AESAOkBEgDyARIABwISAA0CEgAOAhIAIQISACoCEgB5AhIAhgISAIcCEgCJAhIA1wISAAoDEgAaAxIAIwMSAL4DEgDBAxIA/wMSAGIEEgB7BBIAyAQSAEwFEgB1BxIAzQcSAJoLEgDDCxMAFAATABgAEwAaABMAHAATAB0AEwAfABMAIQATACcAEwAoABMAKQATACsAEwAsABMALgATAC8AEwAwABMAMQATADQAEwA4ABMAOgATADwAEwA/ABMAQAATAEEAEwBDABMARAATAEcAEwBKABMATwATAFAAEwBRABMAUgATAFQAEwBXABMAWQATAFoAEwBdABMAXgATAF8AEwBiABMAZgATAGgAEwBpABMAagATAGsAEwBxABMAcgATAHoAEwB8ABMAfQATAH8AEwCAABMAggATAIUAEwCGABMAiAATAIsAEwCMABMAjQATAJEAEwCUABMAlwATAJkAEwCeABMAowATAKUAEwCxABMAsgATALQAEwC1ABMAugATALwAEwC+ABMAwAATAMEAEwDMABMAzgATANIAEwDTABMA1QATAOEAEwDsABMA8QATAPIAEwDzABMA9wATAPwAEwAFARMABgETABMBEwAdARMAKAETAC4BEwAvARMAPwETAEMBEwBFARMARwETAFoBEwBeARMAYAETAGIBEwBqARMAbgETAHEBEwB2ARMAfAETAIUBEwCRARMAlwETAJoBEwCfARMAoAETAKQBEwC0ARMAuAETAMwBEwAEAhMAFwITABwCEwAjAhMAKgITADICEwBlAhMAcAITAHsCEwB8AhMAhgITAI8CEwCgAhMAogITANICEwAVAxMAJwMTALsDEwAoBBMAewQTAOYEEwDbCRQAFgAUABcAFAAYABQAGQAUABoAFAAcABQAHgAUACAAFAAhABQAIgAUACMAFAAkABQAJgAUACcAFAApABQAKwAUACwAFAAtABQAMQAUADQAFAA3ABQAOQAUADoAFAA7ABQAPAAUAD0AFAA/ABQAQQAUAEIAFABEABQARgAUAEkAFABLABQATAAUAE0AFABOABQAUAAUAFQAFABZABQAXgAUAGAAFABiABQAZgAUAGwAFABtABQAbwAUAHQAFAB2ABQAewAUAIoAFACNABQAjwAUAJIAFACWABQAnAAUAKAAFAChABQArgAUAL8AFADCABQAxwAUAMgAFADJABQA3QAUAOAAFAD2ABQA+AAUAP8AFAAEARQABwEUAAsBFAAWARQAGgEUAB0BFAAgARQAJAEUACoBFAAsARQAMgEUADYBFABGARQASgEUAFEBFABXARQAbQEUAG8BFABzARQAdAEUAIQBFACHARQAiQEUAIsBFACYARQAmwEUAJ0BFACmARQAqgEUAKsBFACsARQAsgEUALMBFAC5ARQAugEUAMEBFADGARQAxwEUAM4BFADWARQA2AEUANkBFADbARQA9QEUAPgBFAACAhQAEAIUABMCFAAbAhQAHgIUACUCFAArAhQANQIUADwCFAA/AhQARgIUAF0CFABiAhQAYwIUAIACFACIAhQAqQIUAL4CFADHAhQAOAMUAHEDFADOAxQA3gMUAOoEFAA/BhUAGQAVABwAFQAoABUALAAVAC8AFQA4ABUAPAAVAEAAFQBDABUARwAVAEgAFQBQABUAUgAVAFcAFQBaABUAXQAVAGIAFQBjABUAaQAVAGoAFQBrABUAegAVAHwAFQB9ABUAgAAVAIMAFQCGABUAiAAVAIkAFQCKABUAjQAVAJQAFQCXABUAngAVAKUAFQCoABUArwAVALIAFQC0ABUAtQAVALkAFQC8ABUAvgAVAMEAFQDMABUAzQAVANIAFQDTABUA2wAVAOEAFQDkABUA7AAVAPEAFQDyABUA8wAVAPcAFQD5ABUAAQEVAAUBFQAGARUAEwEVABkBFQA0ARUAOAEVADsBFQA/ARUARAEVAEUBFQBHARUATQEVAFEBFQBUARUAVQEVAFoBFQBbARUAYAEVAGMBFQBuARUAbwEVAHEBFQByARUAdQEVAHYBFQCBARUAlwEVAJoBFQCeARUAoAEVAKUBFQCtARUAyAEVAM8BFQDUARUA1wEVANoBFQDlARUA7QEVAAMCFQAHAhUADQIVABQCFQAcAhUAIQIVACYCFQAqAhUALgIVAEECFQBLAhUAeAIVAIUCFQCuAhUAsQIVALsCFQDAAhUAygIVANACFQDXAhUA3QIVAPMCFQAXAxUAGgMVADADFQA+AxUAWgMVAFsDFQB+AxUAkwMVAMIDFQD4AxUAAQQVAE8EFQB7BBUAfAQVAJwEFQCdBBUAoAQVAMIEFQBeBRUAZQUVAGwFFQDkBRUA/wUVAKQGFQDMBhUA4AYVAP0GFQDYCBUABQoVAFMKFgAXABYAGgAWABsAFgAdABYAIQAWACIAFgAjABYAJQAWACoAFgAsABYALgAWADAAFgAxABYAMwAWADYAFgA3ABYAOQAWAD4AFgBBABYARQAWAEkAFgBPABYAUQAWAFMAFgBWABYAWAAWAFsAFgBnABYAbAAWAG4AFgB3ABYAeQAWAIQAFgCHABYAjgAWAJUAFgCYABYAmgAWAKQAFgCnABYAqQAWAKsAFgCsABYArQAWAK4AFgC2ABYAuAAWAMUAFgDLABYA0AAWANEAFgDZABYA2gAWAN8AFgDiABYA5QAWAOkAFgDtABYA7gAWAPoAFgD7ABYA/gAWAAgBFgAJARYADwEWABABFgASARYAFQEWAB8BFgAjARYAJwEWACsBFgAwARYANwEWADwBFgBBARYATgEWAE8BFgBTARYAXQEWAGQBFgBpARYAfgEWAIoBFgCPARYAtQEWAMMBFgDdARYA4AEWAO8BFgD7ARYA/wEWABkCFgAiAhYAMwIWADYCFgA6AhYAPgIWAFYCFgBkAhYAbQIWAKUCFgCnAhYAqwIWAM4CFgDbAhYA/AIWAAYDFgArAxYAZQMWAGgDFgBzAxYAeQMWAJIDFgCcAxYAogMWAMoDFgDLAxYA5QMWAOwDFgDvAxYA8AMWAAIEFgAJBBYAJQQWACoEFgA2BBYAPwQWAFMEFgBtBBYAdwQWAI0EFgBZBRYAdwUWAIAFFgD3BRYAMAYWAEwGFgBTBxYAdQwXABkAFwAaABcAGwAXAB0AFwAeABcAIAAXACEAFwAiABcAIwAXACQAFwAlABcAJgAXACcAFwApABcAKwAXACwAFwA1ABcANwAXADkAFwA7ABcAPQAXAD4AFwBCABcARAAXAEYAFwBJABcASwAXAEwAFwBNABcATgAXAFYAFwBgABcAZgAXAGcAFwBsABcAbQAXAHAAFwBzABcAdAAXAHYAFwB7ABcAjwAXAJAAFwCSABcAlgAXAJwAFwCgABcAoQAXAKcAFwCuABcAuAAXAL8AFwDIABcAyQAXAN0AFwDgABcA6AAXAPYAFwD4ABcABAEXAAcBFwALARcAFgEXABgBFwAaARcAGwEXACQBFwAyARcANgEXAEYBFwBIARcASwEXAFkBFwBnARcAfQEXAIIBFwCJARcAmAEXAJsBFwCmARcAqAEXAKwBFwALAhcAEgIXAB8CFwAlAhcAKwIXAEICFwBGAhcATgIXAFACFwBzAhcAgAIXAJYCFwCYAhcAowIXAKYCFwC0AhcAvQIXAMkCFwDpAhcA9QIXAA4DFwAZAxcAgAMXAK8DFwCwAxcABwQXABMEFwAXBBcASAQXANUEFwDWBBcA+wQXAH8FFwCyBRcAQAYXALgGFwDGBhcAxwYXAF0HFwAcCRcAWAkXAKkJFwAsChcAHwsXAC8LFwBBCxcAoQsXAEwMGAAZABgAGgAYABwAGAAfABgAIQAYACQAGAAnABgAKAAYACkAGAArABgALAAYAC8AGAAwABgAMQAYADUAGAA4ABgAOgAYADwAGAA9ABgAPwAYAEMAGABHABgASAAYAE8AGABQABgAUQAYAFIAGABUABgAVwAYAFwAGABdABgAXwAYAGAAGABjABgAZgAYAGkAGABrABgAbAAYAHIAGAB6ABgAfQAYAIAAGACCABgAgwAYAIYAGACIABgAigAYAIsAGACSABgAkwAYAJQAGACXABgAngAYAKMAGAClABgApgAYAKgAGACvABgAsgAYALQAGAC1ABgAuQAYALoAGAC8ABgAwQAYAMMAGADHABgAzAAYAM4AGADTABgA2wAYAOEAGADsABgA8QAYAPIAGAACARgADAEYAA0BGAATARgAGQEYAB0BGAAeARgALwEYAEMBGABEARgARQEYAEcBGABQARgAUQEYAFQBGABXARgAXgEYAGABGABhARgAawEYAG4BGABvARgAcgEYAHYBGACAARgAgQEYAIwBGACOARgAkQEYAKABGADJARgAzQEYANoBGADkARgABwIYABwCGAAdAhgAJgIYACoCGAAuAhgAQQIYAEwCGABlAhgAiAIYAJ4CGACgAhgAogIYAK4CGADLAhgA6wIYAP4CGAAYAxgAOwMYAGcDGABgBBgAkAQYAG4JGQAcABkAHQAZAB8AGQAgABkAIQAZACgAGQApABkALAAZAC8AGQAxABkAMgAZADQAGQA4ABkAOQAZADoAGQA8ABkAPwAZAEAAGQBDABkARwAZAE8AGQBRABkAUgAZAFQAGQBXABkAXQAZAF4AGQBgABkAYgAZAGYAGQBoABkAaQAZAGoAGQBrABkAcgAZAHMAGQB8ABkAfQAZAIAAGQCCABkAiAAZAIoAGQCLABkAkQAZAJQAGQCXABkAngAZAKIAGQCjABkApQAZAKYAGQCoABkAsQAZALMAGQC0ABkAtQAZALoAGQDAABkAxwAZANMAGQDYABkA2QAZAOEAGQDkABkA8QAZAPIAGQDzABkA+QAZAAwBGQARARkAEwEZACkBGQAqARkALwEZADQBGQA/ARkAQwEZAEQBGQBFARkAVAEZAFoBGQBbARkAXgEZAGMBGQBqARkAawEZAG4BGQB8ARkAgQEZAIUBGQCRARkAngEZAKMBGQCtARkAtwEZAL8BGQDKARkAzQEZANcBGQDrARkACAIZAAoCGQAbAhkAIQIZACYCGQBlAhkAbgIZAIUCGQCUAhkAnAIZALICGQC7AhkADQMZABgDGQBPAxkAVgMZAFoDGQBwAxkAmQMZAMEDGQBDBBkAZgQZAHkEGQCQBBkAcAUZACQGGQDECBoAHAAaAB0AGgAeABoAHwAaACAAGgAhABoAIgAaACMAGgAkABoAJQAaACYAGgAnABoAKwAaACwAGgA1ABoANwAaADgAGgA5ABoAOwAaADwAGgA9ABoAPgAaAEIAGgBEABoARgAaAEkAGgBLABoATQAaAE4AGgBPABoAXwAaAGAAGgBmABoAaAAaAGwAGgBuABoAbwAaAHIAGgBzABoAdAAaAHYAGgB4ABoAewAaAIoAGgCNABoAjwAaAJIAGgCcABoAoAAaAKEAGgDCABoAxwAaAMgAGgDJABoA3QAaAOsAGgD2ABoA+AAaAP8AGgACARoABAEaAAcBGgAKARoACwEaABYBGgAdARoAHgEaACABGgAkARoAJgEaACoBGgAsARoANgEaAEYBGgBXARoAZwEaAHMBGgB0ARoAhAEaAIcBGgCQARoAqgEaAKsBGgDGARoAyQEaAM4BGgDTARoA9QEaAAgCGgAbAhoAHgIaACsCGgBgAhoAYwIaAHcCGgCIAhoAsgIaALQCGgD+AhoALAMaAC4DGgA4AxoAOwMaAEgDGgB9AxoAlgMaAM0DGgDOAxoA6QMaAB8EGgA4BBoAOgQaAEcEGgDOBBoA0wQaAJ0FGgCiBRoA6wUaACQHGgAnBxoANAcaAKIJGgCwCRoAbgwaAIYMGwAdABsAIwAbACUAGwAqABsALgAbADAAGwAzABsANQAbADYAGwA5ABsAPgAbAEEAGwBFABsAUwAbAFYAGwBYABsAXwAbAGQAGwBnABsAbAAbAG4AGwB1ABsAdwAbAHkAGwB+ABsAfwAbAIQAGwCHABsAjgAbAJAAGwCVABsAmAAbAJoAGwCkABsApwAbAKkAGwCrABsArAAbAK0AGwC2ABsAuAAbAMQAGwDFABsAywAbANAAGwDRABsA2QAbANoAGwDiABsA6QAbAO0AGwDuABsA8AAbAPoAGwD7ABsAAAEbAAMBGwAIARsACQEbABABGwASARsAFQEbABwBGwAfARsAJwEbACsBGwAwARsAOgEbAEEBGwBTARsAWAEbAFwBGwBdARsAaQEbAH4BGwCKARsAjwEbALUBGwDCARsAwwEbAN8BGwDqARsA7wEbAPkBGwD6ARsA+wEbAP8BGwAZAhsAIAIbACICGwAzAhsAPgIbAEcCGwBIAhsAVQIbAFYCGwBhAhsAZAIbAGYCGwBtAhsAcgIbAIoCGwCTAhsApwIbAM8CGwDbAhsA+AIbAAUDGwALAxsAKgMbACsDGwA8AxsAUQMbAHkDGwCCAxsAhwMbAJ0DGwC0AxsAygMbAMsDGwDlAxsA7AMbAPQDGwAJBBsAPwQbAFMEGwBVBBsAdgQbAHcEGwCOBBsAvAQbAB0FGwAyBRsARQUbALsFGwDJBRsAAwgbAA8IHAAeABwAHwAcACEAHAAnABwAKAAcACkAHAArABwALAAcAC8AHAAxABwANwAcADgAHAA6ABwAOwAcADwAHAA9ABwAPwAcAEMAHABHABwASAAcAE8AHABQABwAUQAcAFIAHABUABwAVQAcAFcAHABaABwAXAAcAF0AHABeABwAYgAcAGMAHABoABwAaQAcAGoAHABrABwAcQAcAHIAHAB6ABwAfAAcAH0AHACAABwAgwAcAIYAHACIABwAiQAcAIoAHACNABwAkwAcAJQAHACXABwAmQAcAJ4AHACiABwAowAcAKUAHACvABwAsgAcALMAHAC0ABwAuQAcALoAHAC8ABwAvgAcAMAAHADBABwAxgAcAMwAHADNABwAzgAcANIAHADTABwA2wAcAOEAHADkABwA8gAcAPMAHAAFARwABgEcABEBHAATARwAGQEcACgBHAA4ARwAPwEcAEQBHABQARwAYwEcAHIBHAB1ARwAgQEcAIwBHACOARwAmgEcAKMBHAClARwAqQEcAM0BHADUARwA1wEcAOUBHAAAAhwABwIcAA0CHAAcAhwAKgIcAEECHABDAhwASwIcAI8CHACuAhwAwAIcAMsCHADqAhwAPgMcAFsDHADCAxwA+AMcAJ0EHADCBBwAbAUcAOQFHACcBx0AHwAdACAAHQAhAB0AIwAdACUAHQAnAB0AKQAdACwAHQAuAB0ALwAdADEAHQAyAB0ANAAdADgAHQA5AB0AOgAdAD8AHQBBAB0ARwAdAEoAHQBRAB0AUgAdAFQAHQBXAB0AWgAdAF8AHQBiAB0AZgAdAGgAHQBpAB0AawAdAHIAHQB6AB0AfAAdAH0AHQCBAB0AggAdAIMAHQCFAB0AhgAdAIsAHQCMAB0AnQAdAKYAHQCoAB0AqQAdAK0AHQCvAB0AsAAdALEAHQCyAB0AtQAdALoAHQDHAB0A0AAdANIAHQDUAB0A1QAdANkAHQDqAB0A7AAdAPQAHQD3AB0AFwEdACIBHQAlAR0AJgEdAFYBHQBdAR0AXgEdAGABHQBiAR0AawEdAGwBHQCVAR0AlwEdAJkBHQCnAR0AvQEdAL4BHQDFAR0A2gEdANwBHQDeAR0A4gEdAOsBHQAaAh0AJwIdADACHQA3Ah0AOwIdAEUCHQBsAh0AfQIdAIICHQCPAh0AzQIdANUCHQDgAh0A4QIdAPACHQD/Ah0AAQMdABADHQAmAx0AJwMdAIMDHQCyAx0A1AMdAPcDHQAZBB0AiAQdAJsEHQCoBB0AsgQdANgEHQBiBR0AiQUdALUFHQBXBh0A1QYdAGkHHQA6CB0AnggdALoIHQB+Ch4AIAAeACIAHgAkAB4AJgAeACcAHgArAB4ANwAeADsAHgA9AB4AQgAeAEQAHgBGAB4ASQAeAEsAHgBMAB4ATQAeAE4AHgBgAB4AbQAeAHQAHgB4AB4AewAeAI8AHgCWAB4AnAAeAKAAHgC7AB4AvwAeAMIAHgDHAB4AyAAeAMkAHgDdAB4A4AAeAPYAHgD4AB4A/wAeAAQBHgALAR4AFgEeABoBHgAgAR4AJAEeACoBHgAyAR4ARgEeAFcBHgBZAR4AZwEeAG0BHgBzAR4AdAEeAIQBHgCHAR4AiQEeAIsBHgCbAR4AqgEeALEBHgCyAR4AswEeALoBHgDBAR4AxwEeAMoBHgDOAR4A1gEeANgBHgDZAR4A2wEeAPUBHgACAh4ABQIeABACHgATAh4AFQIeAB4CHgAlAh4AKwIeADwCHgA/Ah4ARAIeAEYCHgBUAh4AXQIeAHcCHgCAAh4AiAIeAJACHgCtAh4AvwIeAMcCHgDlAh4A7QIeAO4CHgAAAx4AAwMeAB0DHgA3Ax4APQMeAMUDHgDWAx4A4gMeACEEHgBhBB4AbgQeAIkEHgCfBB4AywQeAOwEHgAMBR4AGgUeACcFHgCLBR4AwAUeAHoGHgB/Bh4AnAYeALYHHgDaBx4AAQgeAJAIHgAJCR4AcQoeACYLHgCMCx8AIQAfACUAHwAnAB8AKAAfACkAHwAsAB8ALgAfAC8AHwAwAB8AMQAfADIAHwA0AB8AOAAfADkAHwA6AB8APAAfAD4AHwA/AB8AQAAfAEEAHwBHAB8ASAAfAFEAHwBSAB8AVAAfAFcAHwBdAB8AXwAfAGIAHwBmAB8AaAAfAGkAHwBqAB8AawAfAHIAHwBzAB8AfAAfAH0AHwCAAB8AggAfAIUAHwCGAB8AiwAfAIwAHwCRAB8AlwAfAJ4AHwCfAB8AogAfAKUAHwCmAB8AqAAfAK8AHwCxAB8AsgAfALQAHwC1AB8AugAfANIAHwDTAB8A2AAfANkAHwDbAB8A4QAfAOoAHwDsAB8A8gAfAPMAHwD0AB8A9wAfAAwBHwAXAR8AIgEfACUBHwAoAR8AKQEfADQBHwBDAR8ASQEfAFQBHwBbAR8AYgEfAGoBHwBrAR8AdQEfAHgBHwCXAR8AmQEfAJwBHwCeAR8ArQEfALcBHwDoAR8A9wEfAAoCHwAYAh8AXgIfAGUCHwBpAh8AfQIfAIUCHwCcAh8AoAIfAKICHwDwAh8A/wIfABgDHwAnAx8AVgMfAFoDHwCeAx8A8wMfAMoEHwA8BR8APgUfAHAFHwDIBh8APQcgACEAIAAiACAAJAAgACYAIAAnACAAKwAgADEAIAA0ACAANwAgADsAIAA8ACAAPQAgAEQAIABGACAASQAgAEsAIABNACAATgAgAGAAIABvACAAcwAgAHQAIAB2ACAAeAAgAHsAIACPACAAnAAgAKAAIAChACAAuwAgAL0AIADCACAAxwAgAMgAIADJACAAzwAgANYAIADnACAA6wAgAPYAIAD4ACAA/wAgAAQBIAALASAAFAEgABYBIAAgASAAJAEgADIBIAA2ASAASgEgAEwBIABXASAAXwEgAGcBIABtASAAdAEgAHkBIAB6ASAAhAEgAIsBIACmASAAqgEgAKsBIACxASAAswEgAMkBIADKASAAzgEgANEBIADTASAA1gEgANkBIADbASAA4wEgAOkBIADxASAA8gEgAPQBIAD4ASAABgIgABsCIAAlAiAAKwIgADUCIAA8AiAAWgIgAFsCIAB5AiAAiAIgAIkCIACZAiAArQIgALACIAC8AiAAxwIgANkCIADuAiAACgMgADgDIABBAyAARQMgAEgDIABdAyAAYAMgAGMDIABxAyAAlgMgAMUDIADYAyAA3AMgAOkDIAAEBCAAGwQgAGEEIAC1BCAABAUgAPQFIADcCSEAIwAhACQAIQAlACEAJwAhACgAIQApACEAKgAhACsAIQAsACEALgAhAC8AIQAwACEAMQAhADIAIQA0ACEANwAhADgAIQA5ACEAOgAhADsAIQA8ACEAPwAhAEAAIQBBACEAQwAhAEQAIQBHACEASAAhAEoAIQBLACEAUQAhAFIAIQBUACEAVQAhAFcAIQBZACEAXQAhAF4AIQBfACEAYQAhAGIAIQBmACEAaAAhAGkAIQBqACEAawAhAHEAIQByACEAewAhAHwAIQB9ACEAfwAhAIIAIQCLACEAjAAhAI0AIQCRACEAlAAhAJcAIQCeACEAnwAhAKIAIQClACEApgAhAKoAIQCvACEAsQAhALIAIQC0ACEAugAhAL4AIQDBACEAxwAhAMwAIQDTACEA2wAhAOEAIQDsACEA8QAhAAwBIQARASEAHQEhACYBIQApASEANAEhAD8BIQBDASEARAEhAFoBIQBbASEAXgEhAGIBIQBqASEAawEhAHwBIQCXASEAnAEhAJ4BIQCtASEAyAEhAOsBIQAKAiEAhQIhAJoCIQCcAiEAmQMhAFYEIQBwBSEA2gUhAHcIIgAkACIAJQAiACYAIgAnACIAKwAiADcAIgA5ACIAOwAiAD0AIgBCACIARAAiAEYAIgBJACIASwAiAEwAIgBNACIATgAiAGAAIgBtACIAdAAiAHgAIgB7ACIAjwAiAJYAIgCcACIAoAAiAMIAIgDHACIAyAAiAMkAIgDdACIA3wAiAOAAIgD2ACIA+AAiAP8AIgALASIAFgEiABoBIgAkASIAKgEiADIBIgAzASIARgEiAFcBIgBnASIAbQEiAHMBIgCHASIAiQEiAIsBIgCYASIAsQEiALIBIgCzASIAuQEiALoBIgDBASIAxwEiAM4BIgDWASIA2AEiANkBIgD1ASIA+AEiAAICIgAFAiIAEAIiABMCIgAVAiIAHgIiADwCIgA/AiIARAIiAEYCIgBUAiIAXQIiAHcCIgCAAiIAkAIiAJICIgCpAiIAvgIiAL8CIgDIAiIA0wIiANgCIgDlAiIA5gIiAO0CIgAAAyIAHQMiAB4DIgA3AyIAOgMiAD0DIgCEAyIA1gMiANsDIgDyAyIA/QMiAFoEIgC3BCIA3wQiAAgFIgAbBSIASQUiAHIFIgDTBSIA8gUiAAsGIgA/BiIA6QYiAFYHIgCgCCIAJQoiAGkKIgCXCyMAJQAjACoAIwAuACMAMAAjADEAIwAzACMANgAjADcAIwA5ACMAPgAjAEEAIwBFACMATwAjAFEAIwBTACMAVgAjAFgAIwBZACMAYQAjAGQAIwBmACMAZwAjAGwAIwBuACMAcAAjAHUAIwB3ACMAeQAjAH4AIwCEACMAhwAjAI4AIwCQACMAlQAjAJgAIwCaACMApAAjAKcAIwCrACMArAAjAK0AIwCwACMAtgAjALgAIwDEACMAxQAjAMsAIwDQACMA0QAjANQAIwDaACMA3wAjAOIAIwDpACMA7QAjAO4AIwDvACMA+gAjAPsAIwD9ACMAAAEjAAMBIwAJASMADgEjAA8BIwAQASMAEgEjABUBIwAcASMAIwEjACsBIwAwASMANQEjADoBIwA8ASMAQQEjAEIBIwBOASMAUgEjAFgBIwBcASMAXQEjAGQBIwBlASMAaQEjAHABIwB9ASMAfgEjAIoBIwCPASMAtQEjAL0BIwDCASMAwwEjANABIwDfASMA7wEjAPoBIwAzAiMANwIjADoCIwBFAiMARwIjAFUCIwBkAiMAcgIjAIoCIwClAiMA3wIjACoDIwBAAyMATgMjAI4EIwAcDCQAJQAkACYAJAAnACQAKwAkADcAJAA7ACQAPQAkAEIAJABEACQARgAkAEkAJABMACQATQAkAE4AJABsACQAbQAkAHQAJAB2ACQAewAkAI8AJACSACQAlgAkAJwAJACgACQArgAkAL8AJADIACQAyQAkAN0AJADgACQA6AAkAPYAJAD4ACQABwEkAAsBJAAWASQAGAEkABoBJAAbASQAJAEkAC0BJAAyASQAMwEkAEYBJABLASQAWQEkAGcBJABtASQAggEkAIsBJACQASQAmAEkAJ0BJACxASQAsgEkALkBJADBASQAxwEkANgBJAD4ASQAAgIkAAUCJAALAiQAEgIkAB8CJAAxAiQAQgIkAEYCJABOAiQAZwIkAGoCJABzAiQAdgIkAJICJACWAiQAmAIkAMYCJADJAiQA0wIkANgCJADcAiQA6QIkAPUCJAD3AiQAHgMkACADJAAsAyQALgMkAEYDJABYAyQAawMkAH0DJACEAyQAjQMkAJcDJACsAyQArwMkALEDJAC5AyQA0gMkAOoDJAAHBCQASQQkAFwEJABfBCQAhAQkAKoEJACxBCQA/gQkACsFJABNBSQA7gUkACUGJAB2BiQAHAkkANQLJQAnACUAKgAlAC4AJQAwACUAMQAlADIAJQAzACUANgAlADcAJQA5ACUAPgAlAEEAJQBFACUARwAlAEkAJQBPACUAUQAlAFMAJQBWACUAWAAlAFkAJQBbACUAZAAlAGYAJQBnACUAbAAlAHAAJQB1ACUAdwAlAHkAJQB/ACUAhAAlAIcAJQCOACUAkAAlAJUAJQCYACUAmgAlAJ0AJQCkACUAqwAlAKwAJQCtACUArgAlALYAJQC4ACUA0AAlANQAJQDfACUA4gAlAOUAJQDpACUA7gAlAPsAJQD+ACUAAAElAAkBJQAPASUAEAElABUBJQAjASUAMAElADoBJQA8ASUAQQElAFIBJQBTASUAWAElAFwBJQBpASUAfQElAI8BJQC1ASUAvQElAMMBJQDQASUA+QElACACJQAzAiUANgIlADcCJQBFAiUApQIlAKsCJQDOAiUA2wIlAPwCJQAGAyUAJgMlAEADJQBVAyUAZQMlAGgDJQCkAyUA+gMlAAIEJQAWBCUAJQQlACoEJQA0BCUANgQlAEAEJQBFBCUAlQQlAIAFJQAwBiUATwkmACcAJgArACYANwAmADkAJgA7ACYAPQAmAEIAJgBEACYASQAmAEwAJgBNACYATgAmAGAAJgBsACYAbQAmAHQAJgB4ACYAewAmAI8AJgCSACYAlgAmAJwAJgCgACYAxwAmAMgAJgDJACYA3QAmAOAAJgD2ACYA+AAmAAcBJgALASYAFgEmABgBJgAaASYAGwEmACQBJgAqASYAMgEmAEYBJgBLASYAWQEmAGcBJgBtASYAggEmAIsBJgCQASYAmAEmAJ0BJgCxASYAsgEmALkBJgDBASYAxwEmANYBJgDZASYA9QEmAPgBJgACAiYACwImABACJgASAiYAEwImAB4CJgAfAiYAPwImAEYCJgBUAiYAZwImAHMCJgCSAiYAqQImAMYCJgDIAiYAyQImANMCJgDYAiYA9wImAB4DJgAsAyYALgMmADoDJgBGAyYAawMmAIQDJgCNAyYAlwMmALEDJgC5AyYA/QMmAEkEJgBcBCYAXwQmAGgEJgDfBCYA/gQmABsFJgBJBSYATQUmAPIFJgBzBiYAwgYmAOkGJgBWByYAYQcmAIUHJgC/ByYAFQgmABYIJgAbCCYAdAgmAPoIJgDECSYA/AkmAJgKJwArACcALAAnADAAJwA1ACcANwAnADkAJwA7ACcAPQAnAD8AJwBCACcARAAnAEYAJwBJACcASwAnAE4AJwBPACcAYAAnAGQAJwBtACcAbgAnAG8AJwB2ACcAeAAnAHsAJwCPACcAlgAnAJsAJwCcACcAoAAnAK4AJwDCACcAxwAnAMgAJwDJACcA3QAnAOAAJwD2ACcA+AAnAAQBJwALAScAFgEnABoBJwAdAScAIAEnACQBJwAuAScANgEnAFcBJwBZAScAZwEnAG0BJwBzAScAdAEnAIsBJwCYAScApgEnALIBJwCzAScAuQEnALoBJwDBAScAxwEnAM4BJwDWAScA2AEnANkBJwDbAScA9QEnAPgBJwAQAicAEwInAB4CJwA8AicAXQInAGICJwB2AicAdwInAIACJwCWAicAvgInAL8CJwDtAicAAAMnAB0DJwDiAycADAUnAHIFJwDTBScA6gUnAFQHJwB5BycAAAgnAC8IJwB6CCcAhQgnABEJJwAWCygAKQAoACwAKAAtACgALwAoADEAKAA0ACgAOgAoAD8AKABDACgARwAoAEgAKABQACgAUQAoAFQAKABVACgAWgAoAFwAKABeACgAYgAoAGMAKABqACgAcQAoAHoAKACAACgAhQAoAIYAKACIACgAiQAoAIoAKACNACgAkwAoAJQAKACZACgAngAoAKIAKACjACgAsgAoALMAKAC5ACgAvAAoAL4AKADAACgAwwAoAMYAKADNACgAzgAoANsAKADsACgA8QAoAAEBKAAFASgAEQEoABMBKAAZASgALwEoADQBKAA7ASgARwEoAEkBKABNASgAUQEoAFUBKABbASgAbgEoAG8BKAByASgAjAEoAJoBKACjASgApQEoAKkBKACtASgAzQEoAM8BKADUASgA5AEoAOUBKADrASgA7QEoAAACKAANAigAHAIoACECKAAqAigAQwIoAEkCKABpAigAbgIoAHsCKACaAigAnAIoAKoCKADXAigA6gIoADADKABCAygASgMoAFkDKABaAygAaQMoAH4DKADQAygA5gMoAPMDKABiBCgArAQoAEEFKABzBSgAUwgoAMoIKABrCSgAtAopACwAKQAtACkALgApAC8AKQAwACkAMgApADQAKQA4ACkAOgApADwAKQA/ACkAQAApAEIAKQBDACkARwApAEgAKQBKACkAUAApAFEAKQBSACkAVAApAF0AKQBeACkAZgApAGgAKQBpACkAawApAG4AKQByACkAegApAH0AKQCDACkAhgApAIgAKQCiACkApgApAKgAKQCvACkAsQApALoAKQDDACkA0gApANMAKQDZACkA4QApAOoAKQDxACkA8wApAPcAKQAMASkADQEpABEBKQAYASkAHQEpACgBKQApASkALwEpAD4BKQBNASkAYAEpAGYBKQC3ASkAxAEpAAgCKQBBAikASQIpAEoCKQBeAikAeAIpAN0CKQBPAykAVgMpAMQDKQAtBCkAMwQpAH4EKQATBSkAHgUpAHUFKQCUBSkAgAYpAKMGKQCmBikAswYpAMwGKQBCBykA2QcpAP8HKQAqCCkARQgpAE4IKQBPCCkAUggpAHwIKQCrCCkAAAkpAGAJKQBnCSkA5QopAHALKgAsACoALgAqADAAKgAxACoAMwAqADUAKgA2ACoAOQAqAD4AKgBBACoARQAqAE8AKgBRACoAUwAqAFYAKgBZACoAWwAqAGEAKgBkACoAZwAqAHAAKgB1ACoAdwAqAHkAKgCEACoAhwAqAJAAKgCaACoAnQAqAKcAKgCrACoArAAqAK0AKgC2ACoAuAAqAMQAKgDFACoAywAqANAAKgDaACoA3wAqAOIAKgDlACoA7wAqAPoAKgD9ACoA/gAqAAABKgADASoACQEqAA4BKgAQASoAHAEqADABKgA1ASoAOgEqAEEBKgBSASoAWAEqAFwBKgBdASoAZQEqAGkBKgBwASoAfgEqAI0BKgChASoAogEqALUBKgC2ASoAwAEqAMIBKgDDASoA3wEqAP4BKgAPAioAIAIqADMCKgA5AioAOgIqAFICKgBTAioAVwIqAIQCKgCoAioA0QIqAN8CKgDoAioA8gIqACIDKgBAAyoATgMqAFUDKgBqAyoAeAMqAJADKgCjAyoAtwMqAPYDKgBnBCoAfQQqAHoFKgCDBSoAjAUqAPkFKgBhBioA9wgqALoKKwAwACsANwArADgAKwA7ACsAPAArAD0AKwBCACsARAArAEkAKwBMACsATQArAE4AKwBgACsAZgArAG0AKwByACsAdAArAHgAKwB7ACsAigArAI8AKwCWACsAnAArAKAAKwDCACsAxwArAMgAKwDJACsA3QArAOAAKwD2ACsA+AArAP8AKwALASsAFgErABoBKwAgASsAJAErACoBKwAsASsARgErAEoBKwBXASsAZwErAG0BKwBzASsAdAErAIcBKwCJASsAiwErAKoBKwCxASsAsgErALMBKwC6ASsAxgErAMcBKwDOASsA1gErANgBKwDZASsA2wErAPUBKwAQAisAEwIrABUCKwAeAisAPAIrAD8CKwBOAisAXQIrAHMCKwB3AisAgAIrAJACKwCfAisAvgIrAL8CKwDlAisAHQMrADgDKwDWAysA2wMrAOIDKwBaBCsAbgQrAJ8EKwC3BCsAcgUrANMFKwALBisAPwYrAFsHKwAJCSsApQorALwKLAAtACwALgAsAC8ALAAwACwAMQAsADIALAA0ACwANwAsADgALAA5ACwAOgAsADwALAA/ACwAQAAsAEIALABDACwARwAsAEoALABQACwAUQAsAFIALABUACwAXQAsAF4ALABfACwAYgAsAGYALABoACwAaQAsAGsALABxACwAcgAsAHoALAB8ACwAfQAsAIAALACCACwAgwAsAIYALACIACwAiQAsAKIALACoACwArwAsALEALACyACwAswAsALoALADAACwAwQAsAMMALADMACwA0gAsANMALADbACwA8QAsAPMALAACASwADAEsAA0BLAAdASwAHgEsACgBLAAvASwAPgEsAD8BLABNASwAUAEsAGABLABiASwAagEsAJcBLADXASwACgIsAEkCLABLAiwAXgIsAI8CLAC5AiwAygIsADADLABXAywAvwMsAMQDLADrAywABgQsAAsFLACtBiwAcQgsAPAKLADGCywA3gstAC8ALQA0AC0AOAAtADoALQA8AC0APwAtAEAALQBDAC0ARAAtAEcALQBKAC0AUQAtAFIALQBXAC0AWgAtAF0ALQBmAC0AaQAtAGoALQBrAC0AcgAtAHMALQB6AC0AggAtAIMALQCFAC0AhgAtAIgALQCLAC0AjQAtAJEALQCUAC0AngAtAKMALQC0AC0AugAtAL4ALQDBAC0AwwAtAM4ALQDZAC0A4QAtAPcALQAFAS0AEQEtABMBLQAgAS0AJgEtACgBLQAuAS0AQwEtAEoBLQBkAS0AZgEtAGoBLQBxAS0AfAEtAIUBLQCIAS0AjAEtAJEBLQCfAS0AoAEtAKMBLQCuAS0AvwEtAAgCLQAOAi0AEQItABQCLQBLAi0AWgItAFsCLQBcAi0AhgItAI4CLQCUAi0AlwItAJkCLQDEAi0A0AItANICLQD2Ai0AFQMtABoDLQBbAy0AfwMtAL4DLQDhAy0ATwQtAHsELQCdBC0A5QQtAOgELQDuBC0A8wQtAGcFLQBrBS0AbAUtAIcFLQCIBS0A3QUtAPYFLQDgBi0AQQctANgHLQBzCC0AzwgtANwILQDoCS0AAgstABoLLQAzDC4AMAAuADEALgAzAC4ANgAuADkALgA6AC4APgAuAEEALgBFAC4ATwAuAFEALgBTAC4AVgAuAFkALgBbAC4AXwAuAGEALgBmAC4AZwAuAG4ALgBwAC4AdwAuAHkALgB/AC4AgQAuAIQALgCHAC4AjAAuAJAALgCaAC4AmwAuAJ0ALgCfAC4ApAAuAKcALgCqAC4ArAAuAK0ALgCwAC4AuAAuAMsALgDQAC4A1AAuANkALgDaAC4A3wAuAOIALgDjAC4A5QAuAOkALgDuAC4A7wAuAP0ALgD+AC4AAAEuAAIBLgADAS4ACQEuAAoBLgAOAS4ADwEuABABLgASAS4AHAEuAB4BLgAwAS4AOgEuAFYBLgBYAS4AXQEuAGkBLgBsAS4AfgEuAK4BLgDCAS4AwwEuACACLgAzAi4AOgIuAEUCLgBxAi4AkQIuAN8CLgBAAy4AXgMuAKoDLgD2Ay4AZwQuAHIELgCSBS4A5wUuAPIGLgA5By4AQQguAL8ILgBQCS4AGQsuAAgMLgAQDC8AMQAvADQALwA6AC8APAAvAD8ALwBEAC8ARwAvAEgALwBKAC8AUAAvAFEALwBUAC8AVQAvAFoALwBcAC8AXQAvAF4ALwBiAC8AYwAvAGgALwBpAC8AagAvAHEALwBzAC8AegAvAIAALwCGAC8AiAAvAIkALwCKAC8AkwAvAJQALwCZAC8AngAvAKIALwCjAC8ArwAvALIALwCzAC8AuQAvAL4ALwDAAC8AwwAvAMYALwDNAC8AzgAvANsALwDsAC8A8QAvAAEBLwAGAS8ADQEvABEBLwATAS8AGQEvAC8BLwAxAS8ANAEvADsBLwA+AS8APwEvAEcBLwBJAS8ATQEvAFEBLwBVAS8AbwEvAIwBLwCaAS8AowEvAKUBLwCpAS8AzQEvAM8BLwDkAS8A5QEvAO0BLwAAAi8ADQIvAA4CLwAhAi8ALgIvAEMCLwBJAi8AeAIvAJoCLwDKAi8A1wIvAN0CLwDqAi8AMAMvAE8ELwBMBS8A/QYwADEAMAAzADAANAAwADUAMAA2ADAAOAAwADkAMAA6ADAAPwAwAEAAMABBADAARAAwAEoAMABLADAATwAwAFMAMABZADAAXwAwAGEAMABkADAAZQAwAGcAMABoADAAaQAwAG4AMAByADAAdQAwAHwAMAB/ADAAhQAwAIcAMACRADAAmgAwAJsAMACfADAApgAwAKcAMACqADAArQAwAMoAMADVADAA2AAwANkAMADcADAA3gAwAOMAMADlADAA5gAwAO8AMAD0ADAA9QAwAP0AMAACATAAAwEwAAoBMAAOATAAHAEwAB4BMAA6ATAAWAEwAF0BMAB3ATAAfwEwAIYBMACTATAAlAEwAKIBMAC3ATAAuwEwAMwBMADhATAA5gEwAP4BMAAJAjAADwIwAEoCMACbAjAAxQIwAMwCMAARAzAAJAMwAEADMABPAzAAjAMwAKsDMADVAzAAAAQwAB0EMQAyADEANAAxADUAMQA4ADEAOQAxADoAMQA8ADEAQAAxAEcAMQBIADEASgAxAEsAMQBPADEAUAAxAFEAMQBUADEAVQAxAFcAMQBaADEAXgAxAF8AMQBgADEAYgAxAGQAMQBmADEAaAAxAGkAMQBqADEAcQAxAHMAMQB6ADEAfAAxAH0AMQCFADEAiwAxAIwAMQCNADEAkQAxAJQAMQCdADEAogAxAKMAMQClADEApgAxAKoAMQCxADEAsgAxALQAMQC6ADEAvgAxAMEAMQDOADEA1QAxANkAMQDkADEA6gAxAOwAMQD0ADEA9wAxAPkAMQACATEAEwExAB4BMQAmATEAKQExAC4BMQA4ATEAXQExAGQBMQB1ATEAngExAMgBMQDaATEA7gExAPcBMQCgAjEA/gIxAAoDMQDIAzEAAQQxAPoEMgA0ADIAOAAyADoAMgA/ADIARwAyAFEAMgBSADIAVAAyAFcAMgBmADIAaAAyAGsAMgByADIAcwAyAHoAMgB9ADIAgQAyAIIAMgCLADIAjAAyAJ0AMgCmADIAqAAyALAAMgC1ADIAxwAyANIAMgDUADIA5gAyAOoAMgD0ADIAFwEyACIBMgAlATIAMAEyADkBMgBWATIAXgEyAGABMgB1ATIAlQEyAJkBMgCnATIAvgEyAMUBMgDVATIA3AEyAN4BMgDiATIAGgIyADACMgA7AjIAWAIyAI8CMgCsAjIAzQIyAOECMgDsAjIA9AIyABMDMgCDAzIAjwMyALIDMgDIAzIA1AMyAOcDMgD3AzIAGQQyABwEMgAoBDIAMAQyAHoEMgCIBDIAmwQyAKgEMgCyBDIA4gQyAEsFMgCGBTIAjwUyALUFMgDMBTIANQYyAFcGMgBeBjIAZAYyAJgGMgDzBjIArgcyAGoIMgDZCDIAGAkyAKoKMwA1ADMANgAzADkAMwA+ADMAQQAzAEUAMwBPADMAVgAzAFkAMwBbADMAZAAzAGcAMwBwADMAdQAzAHkAMwCHADMAkAAzAJoAMwCbADMAnQAzAKcAMwCqADMArQAzALgAMwDEADMAywAzANAAMwDUADMA2QAzANoAMwDeADMA3wAzAOIAMwDlADMA5gAzAOkAMwDvADMA/QAzAP4AMwADATMACgEzAA4BMwASATMAHAEzAB4BMwAwATMAOgEzAEEBMwBSATMAWAEzAF0BMwBkATMAZQEzAGkBMwBwATMAjQEzAKIBMwC2ATMAwAEzAMIBMwDDATMA/gEzAAkCMwAgAjMAMwIzADkCMwA6AjMAUgIzAFMCMwBXAjMAdAIzAJECMwDRAjMA3wIzAOgCMwAiAzMAVQMzAGoDMwCjAzMAtwMzAPYDMwAYBDMATQQzAGcEMwB9BDMAwwQzABAFMwB0BTMAegUzAIMFMwCMBTMA3gUzAGEGMwBqBjMA8gYzAP4GMwBVBzQAOAA0ADoANABAADQAQwA0AEcANABIADQASgA0AE8ANABRADQAUgA0AFcANABaADQAXQA0AF4ANABiADQAZgA0AGgANABpADQAawA0AHIANABzADQAfAA0AH0ANACCADQAgwA0AIYANACIADQAiQA0AIsANACMADQAlAA0AJcANACfADQAogA0AKMANAClADQAqAA0AK8ANACxADQAtAA0ALUANAC6ADQAzAA0ANIANADTADQA4QA0AOQANADsADQA8gA0APcANAAMATQAEwE0ACgBNAApATQALwE0ADQBNABDATQARQE0AF4BNABiATQAagE0AGsBNABuATQAgQE0AIUBNACOATQApQE0AK0BNADtATQACgI0AF4CNABpAjQAbgI0AJwCNAC7AjQAzQI0AHADNACZAzQALQQ0ADwFNABzBTQAPAs1AD8ANQBAADUAQQA1AEoANQBPADUAWQA1AF8ANQBhADUAZAA1AGUANQBnADUAbgA1AH8ANQCFADUAhwA1AJEANQCbADUAnwA1AKoANQDKADUA1QA1AN4ANQDjADUA5QA1AOYANQDvADUA9QA1AP0ANQACATUACgE1ABwBNQAeATUAIQE1AHABNQB3ATUAfwE1AIABNQCGATUAiAE1ALsBNQDaATUA4QE1AOYBNQAJAjUAKAI1ADgCNQA6AjUAUQI1AHoCNQCLAjUAjQI1AJECNQCvAjUAuAI1AMUCNQDnAjUACQM1ABsDNQAhAzUATQM1AFMDNQBkAzUAbAM1AHsDNQCrAzUAxgM1APADNQAdBDUAJAQ1AEQENQBGBDUAXgQ1AGUENQBpBDUAFQU1ABwFNQAkBTUAagU1ALgFNQDFBTUA1QU1AAQGNQAtBjUAoAY1AEkHNQBYBzUAwgg1APQINQATCTUAWQk1AF8KNgA5ADYAPgA2AEUANgBPADYAUwA2AFgANgBZADYAWwA2AHUANgB3ADYAeQA2AH4ANgCEADYAjgA2AJUANgCkADYApwA2AKkANgCrADYArAA2ALYANgDFADYAywA2ANAANgDRADYA2gA2AOkANgDtADYA7gA2APAANgD6ADYA+wA2AP4ANgAAATYACAE2AAkBNgAKATYAFQE2AB8BNgAnATYAKwE2ADABNgA6ATYATgE2AE8BNgBTATYAXAE2AH4BNgCPATYAtQE2AMsBNgDdATYA3wE2AOABNgDqATYA7wE2APkBNgD6ATYA+wE2AP8BNgAiAjYALAI2AEcCNgBIAjYAVQI2AFYCNgBhAjYAZAI2AGYCNgCTAjYAzwI2AAQDNgAFAzYAUQM2AHkDNgC0AzYAyQM2AOwDNgD0AzYAVQQ2AHYENgB3BDYAeAQ2AP8ENgA5BTYARQU2AIIFNgADBzYATQc2AIEHNgB+CDYA7wg2AJQJNgBMCjYA4go3ADkANwA7ADcAPQA3AD4ANwBCADcARAA3AEYANwBJADcATAA3AE0ANwBOADcAVgA3AGAANwBnADcAbAA3AG0ANwBwADcAdAA3AI8ANwCSADcAlgA3AJoANwCcADcAoAA3AK4ANwC4ADcAyQA3AN0ANwDgADcA6AA3APYANwD4ADcABwE3AAsBNwAWATcAGgE3ADYBNwBGATcAWQE3AHsBNwCCATcAmAE3AJsBNwCdATcAqAE3AKwBNwDWATcACwI3ABICNwAfAjcAMQI3AEICNwBqAjcAdgI3AJYCNwCYAjcAowI3AKYCNwC9AjcA9QI3AGsDNwB9AzcArwM3ALADNwAHBDcAEwQ3ABcENwBIBDcAuQU3AMcGNwCYBzcAbAg3AMsINwAjCjcARAs3ALwLOAA6ADgAPwA4AEAAOABEADgARwA4AEgAOABPADgAUAA4AFEAOABUADgAWgA4AF8AOABiADgAYwA4AGYAOABoADgAaQA4AGoAOABrADgAcgA4AHoAOAB8ADgAfQA4AIkAOACLADgAjAA4AJ8AOACjADgApgA4AKgAOACxADgAtQA4AM4AOADTADgA1QA4AOEAOADsADgA8gA4APMAOAAMATgAFwE4ACUBOABFATgAdQE4AHYBOAB4ATgAuwE4ALwBOAD3ATgAZQI4AKACOACiAjgADQM4AHADOACTAzgAdQQ4AHkEOADbBDgANQU4ADoFOABHBTgASgY4AEsGOAB3BjgAZAc4ADEIOAAXCTgAuQo4AMsKOADRCjgA0wo4APIKOAD/CjgAPws4AIILOQA7ADkAPgA5AEEAOQBGADkASQA5AE8AOQBRADkAVgA5AFkAOQBnADkAbAA5AHIAOQB1ADkAeQA5AIcAOQCOADkAkgA5AJYAOQCYADkAmgA5AJwAOQCdADkApwA5AKsAOQCsADkArQA5AK4AOQC4ADkA0AA5AN8AOQDiADkA5QA5AP4AOQAJATkADwE5ABABOQASATkAIwE5ADUBOQA3ATkAPAE5AEEBOQBCATkASAE5AEsBOQBSATkAUwE5AFgBOQCWATkAvQE5ANABOQA2AjkANwI5AEUCOQBXAjkApQI5AM4COQDbAjkA/AI5AAYDOQAUAzkAJgM5AGUDOQAWBDkAJQQ5ADQEOQCVBDoAPAA6AD8AOgBCADoAQwA6AEcAOgBIADoAUAA6AFEAOgBSADoAVAA6AFcAOgBdADoAaAA6AGkAOgBrADoAcgA6AHoAOgB9ADoAggA6AIMAOgCIADoAjAA6AKYAOgCvADoAsQA6AMEAOgDDADoAzAA6ANIAOgDhADoA8QA6APMAOgACAToADAE6AA0BOgATAToAHQE6AB4BOgAvAToAPgE6AFABOgBgAToAZgE6AMQBOgDlAToABwI6ACQCOgBBAjoASQI6AI8COgC5AjoAygI6ADADOgA0AzoAVwM6AJQDOgClAzoAwgM6AN0DOgDrAzoA+QM6AAYEOgAzBDoAXQQ6ALQEOgAlBToAewU6AK0GOgDTBjoAfQg6AAoJOgDxCToAdws6AMsLOgBFDDsAPAA7AD0AOwBCADsARAA7AEkAOwBMADsATQA7AE4AOwBgADsAbQA7AHQAOwB2ADsAeAA7AHsAOwCPADsAlgA7AJwAOwCgADsAvwA7AMIAOwDHADsAyAA7AMkAOwDdADsA4AA7APYAOwD4ADsA/wA7AAsBOwAWATsAHQE7ACABOwAkATsAKgE7ACwBOwBGATsASgE7AEsBOwBtATsAbwE7AHMBOwB0ATsAhwE7AIkBOwCqATsAsgE7ALMBOwDHATsA2QE7ANsBOwD1ATsACAI7AB4COwA0AjsAXQI7AGICOwB2AjsAdwI7AJACOwCfAjsA5gI7ADgDOwBxAzsA0QM7AJkEOwBTBTsAMwY7AGUIOwDmCTsA9Qk7AJ8LOwCvCzsAxAs7ANALOwDpCzwAPwA8AEQAPABHADwASAA8AEoAPABLADwAUAA8AFEAPABSADwAVAA8AFUAPABaADwAXQA8AGIAPABoADwAaQA8AGoAPABxADwAcgA8AHoAPAB8ADwAgAA8AIMAPACFADwAhgA8AIgAPACJADwAjAA8AI0APACRADwAkwA8AJ4APACiADwAowA8ALcAPAC7ADwAvgA8AMEAPADGADwAzQA8AM4APADPADwA1gA8APwAPAAFATwAEwE8ABQBPAAuATwAQAE8AEMBPABHATwATAE8AF8BPAB1ATwA7gE8APQBPAAIAjwAEQI8AB0CPAAtAjwANAI8AEwCPACGAjwA1AI8AHIDPAD/AzwAMgQ8AGoEPAD8BTwArAY8AOEGPAAaCTwAsgs9AEIAPQBEAD0ARgA9AEkAPQBLAD0ATAA9AE0APQBOAD0AYAA9AG0APQBvAD0AdAA9AHYAPQB4AD0AigA9AI8APQCSAD0AnAA9AKAAPQC/AD0AwgA9AMgAPQDJAD0A3QA9AOAAPQD2AD0A+AA9AP8APQAEAT0ACwE9ABYBPQAaAT0AJAE9ACoBPQAsAT0AMgE9ADYBPQBGAT0ASgE9AFcBPQBnAT0AdAE9AIsBPQCrAT0AsQE9ALIBPQC5AT0AwQE9AMcBPQDTAT0A1gE9ANgBPQDZAT0A9QE9ABMCPQAVAj0AHgI9AD8CPQBEAj0AYwI9AHcCPQCQAj0AnwI9AK0CPQDmAj0AAwM9ADoDPQBFAz0ARgM9AMUDPQDOAz0A8gM9AAQEPQBhBD0AtwQ9AOoEPQBpBj0Afwg9AMcIPQDqCD4AQQA+AEUAPgBJAD4AUwA+AFYAPgBYAD4AWwA+AGcAPgBsAD4AcAA+AHUAPgB3AD4AeQA+AIQAPgCHAD4AjgA+AJAAPgCVAD4AmAA+AJoAPgCkAD4AqQA+AKsAPgCsAD4ArQA+AK4APgC2AD4AxQA+AMsAPgDQAD4A0QA+ANoAPgDfAD4A4gA+AOkAPgDtAD4A7gA+APoAPgD7AD4A/gA+AAABPgAIAT4ADwE+ABABPgASAT4AFQE+AB8BPgAjAT4AJwE+ACsBPgA8AT4AQQE+AE4BPgBTAT4AWAE+AFwBPgBpAT4AcAE+AI8BPgDCAT4AwwE+ANABPgDfAT4A7wE+APkBPgD6AT4AMwI+ADYCPgBtAj4AigI+AKUCPgD8Aj4ABgM+AFUDPgBoAz4AoQM+AKQDPgDtAz4AFgQ+ACUEPgAqBD4AwwU+AGIGPwBDAD8ARAA/AEcAPwBKAD8ATwA/AFAAPwBRAD8AUgA/AFQAPwBVAD8AVwA/AFoAPwBdAD8AXwA/AGIAPwBkAD8AZgA/AGgAPwBpAD8AawA/AHEAPwByAD8AegA/AHwAPwCCAD8AhQA/AIgAPwCLAD8AjAA/AI0APwCRAD8AlAA/AJ4APwCfAD8AogA/AKMAPwCxAD8AtAA/ALoAPwC+AD8AwQA/AMYAPwDOAD8A1QA/AOEAPwDqAD8A+QA/AAUBPwAMAT8AEQE/ABMBPwApAT8AMQE/AEQBPwBmAT8AagE/AGsBPwB8AT8AhQE/AJoBPwDIAT8ACgI/AEMCPwBLAj8AoAI/ANICPwB3CEAASABAAEoAQABUAEAAWgBAAFwAQABiAEAAYwBAAGQAQABlAEAAZgBAAGkAQABrAEAAegBAAHwAQAB9AEAAgABAAIIAQACGAEAAiQBAAIwAQACbAEAAsQBAALIAQADTAEAA1ABAANUAQADYAEAA2QBAAN4AQAD0AEAAFwFAADQBQABJAUAAVAFAAFUBQAB4AUAAlQFAAJwBQACgAUAA9wFAAAoCQAAYAkAAGgJAADACQABeAkAAbAJAALgCQAD/AkAAQwNAAE0DQACDA0AAxwNAAOsDQABDBEAAZARAAP0EQAADBUAACgVAABgFQABQBUAAkwVAAM0FQAAKBkAADgZAAFEGQABfBkAAaAZAAHkGQACHBkAA1QZAAPcGQADFB0AArwhAALIIQABaCkEATwBBAFEAQQBWAEEAWQBBAF4AQQBkAEEAZQBBAG4AQQB/AEEAmwBBAJ0AQQCfAEEApwBBAKoAQQDKAEEA1ABBANkAQQDjAEEA5QBBAO8AQQD9AEEACgFBAA4BQQAcAUEAHgFBADkBQQA6AUEAZAFBAKIBQQD+AUEAKQJBAHECQQB/AkEAjAJBAJsCQQAJA0EAUANBAGYDQQB4A0EAkANBALwDQQDVA0EA2QNBAPEDQQAjBEEALwRBAHIEQQCYBEEA/ARBAB8FQQAtBUEALgVBAC8FQQA3BUEA1wVBAEIGQQBDBkEAbQdBAL0HQQAeCEEAIAhBACUIQQArCEEAKQlBAFEJQQBOCkEAigpBAPcKQQAgC0EASgxCAEQAQgBJAEIATQBCAE4AQgBgAEIAbQBCAG8AQgB0AEIAdgBCAHgAQgB7AEIAjwBCAKAAQgChAEIAvwBCAMIAQgDHAEIAyABCAMkAQgDdAEIA4ABCAPYAQgD4AEIA/wBCAAQBQgALAUIAFgFCACABQgAkAUIANgFCAEYBQgBKAUIAVwFCAGcBQgBtAUIAdAFCAIcBQgCmAUIAqwFCALIBQgC6AUIAxwFCANMBQgDYAUIA2QFCANsBQgDyAUIAEAJCABUCQgA1AkIARAJCAFQCQgBaAkIAnwJCAMcCQgDcAkIA5gJCADcDQgBBA0IARQNCAGADQgBxA0IA6QNCAAQEQgBsBEIAmQRCALcEQgDqBEIABAVCALMFQgAfBkIAaQZCAGUHQgDHCEIA+QlCAAUMQwBIAEMAUABDAFEAQwBUAEMAVQBDAFcAQwBcAEMAXQBDAF4AQwBiAEMAYwBDAHEAQwCAAEMAhQBDAIYAQwCJAEMAigBDAJMAQwCUAEMAmQBDAK8AQwCzAEMAwABDAMMAQwDGAEMAzQBDANsAQwDxAEMAAQFDAA0BQwATAUMAGQFDAB0BQwAvAUMANAFDADsBQwA+AUMAPwFDAEcBQwBJAUMATQFDAFEBQwBjAUMAbwFDAHIBQwCIAUMAjAFDAJoBQwCjAUMApQFDAKkBQwDEAUMAzQFDAM8BQwDUAUMA7QFDAAACQwAuAkMAQwJDAEkCQwCqAkMAuQJDAMoCQwDdAkMA6gJDAFcDQwCUA0MAxANDAPgDQwAGBEMALQRDADMEQwCmBkMA/QZDAFIIRABGAEQASgBEAE0ARABSAEQAWgBEAGAARABmAEQAagBEAGwARAByAEQAeABEAIUARACRAEQAkgBEAJ8ARAC+AEQAxwBEAM4ARAAHAUQALAFEAFcBRABnAUQAcwFEAJABRACqAUQArAFEAMYBRAAbAkQAWgJEAFsCRABiAkQAYwJEAJkCRACyAkQAtgJEAOMCRADkAkQA7gJEAP4CRAA7A0QAegNEAL4DRADOA0QAHwREADsERABHBEQAzQREANEERAD6BEQAnwVEAKIFRACzBUQA6wVEABUGRAARB0QAHgdEACcHRAAsB0QANAdEALUJRQBTAEUAWABFAFsARQB1AEUAdwBFAHkARQB+AEUAhABFAJgARQCkAEUAqwBFAKwARQC2AEUAxABFAMUARQDLAEUA0QBFANoARQDlAEUA6QBFAO0ARQDuAEUA+gBFAPsARQD+AEUAAAFFAAkBRQAOAUUAFQFFABwBRQAfAUUAJwFFACsBRQAwAUUAOgFFAE4BRQBPAUUAWAFFAFwBRQBpAUUAtQFFAMMBRQDLAUUA4AFFAOoBRQD6AUUA+wFFABkCRQAgAkUAIgJFACwCRQBHAkUASAJFAFYCRQBkAkUAZgJFAKcCRQDPAkUABANFAAUDRQALA0UAPANFAF4DRQB5A0UAhwNFAMkDRQDLA0UA9ANFAAkERQBTBEUAVQRFAP8ERQBFBUUAggVFAKYFRQDnBUUAcAZFAAMHRQC/CEUAtAlFAAgKRQAVC0UA/AtGAEsARgBOAEYAYABGAGwARgBvAEYAdgBGAJwARgChAEYAzwBGAOAARgDnAEYA6ABGAOsARgAEAUYAGgFGACYBRgAzAUYANgFGADcBRgB5AUYAmwFGAJ0BRgCmAUYArAFGADUCRgBQAkYAvQJGAMMCRgDuAkYADgNGACgDRgBjA0YAdwNGAIADRgCRA0YAsANGAOMDRgD+A0YAHgRGACsERgA+BEYAfwRGAIQERgCUBEYAqQRGALsERgC+BEYA1QRGANYERgDyBEYA+wRGALIFRgCKBkYAqAZGAKQHRgCnB0YADQhGABkJRgA0CUYAQglGADgKRgA+CkYAQApGAMcKRgAoC0YAKQtGAFILRgBeC0YAhgtGALELRwBIAEcAUABHAFEARwBSAEcAVABHAFUARwBXAEcAWgBHAF0ARwBjAEcAZgBHAGgARwBpAEcAagBHAGsARwBxAEcAcgBHAHwARwB9AEcAgABHAIEARwCCAEcAgwBHAIsARwCMAEcAmQBHAJ0ARwCeAEcAowBHALAARwCxAEcAswBHALQARwC1AEcAwABHAMMARwDSAEcA1ABHAOQARwDqAEcA7ABHAPQARwAGAUcADAFHABcBRwAlAUcAKAFHAEMBRwBJAUcAcQFHAJcBRwCZAUcAvgFHAN4BRwDlAUcA6AFHACcCRwA7AkcAmwRHAK8ERwA+BUcApAZIAFAASABSAEgAVABIAFcASABdAEgAXgBIAGYASABoAEgAaQBIAHIASACCAEgAgwBIAIUASACGAEgAiABIAIsASACRAEgAlABIAJcASAClAEgAqABIALQASAC1AEgAugBIALwASADBAEgAzABIANMASADYAEgA2QBIAOEASADkAEgA8gBIAPcASAD5AEgADAFIACkBSABDAUgARQFIAFsBSABeAUgAYgFIAGMBSABrAUgAbgFIAIEBSACFAUgAjgFIAJwBSACeAUgArQFIALwBSADrAUgAHQJIACECSABBAkgATAJIAF4CSABpAkgAbgJIAHsCSACUAkgAoAJIAKICSABtA0gAZgRIAHkESACsBEgAPAVJAEwASQBNAEkATgBJAGwASQBtAEkAcABJAHQASQB7AEkAjwBJAJIASQCWAEkAnABJAK4ASQDdAEkA4ABJAAcBSQAYAUkAGgFJABsBSQAdAUkARgFJAEsBSQBZAUkAewFJAIIBSQCdAUkAqAFJAMEBSQDsAUkACwJJABICSQAfAkkAMQJJAEICSQBnAkkAagJJAHUCSQB2AkkAlgJJAJgCSQCjAkkApgJJALQCSQDJAkkA6QJJAPUCSQBrA0kAfQNJAI0DSQCXA0kApgNJAK8DSQCxA0kAEwRJABcESQBcBEkAaARJAEYFSQB/BUkA7QhJANYJSQBYCkkAcQxKAEsASgBPAEoAUgBKAFoASgBdAEoAXwBKAGMASgBkAEoAagBKAIUASgCGAEoAkQBKAJ4ASgCjAEoAvgBKAMEASgDOAEoA1QBKANwASgD8AEoABgFKAC4BSgBAAUoAWgFKAHEBSgCAAUoAiAFKAJEBSgCfAUoApAFKALQBSgC4AUoAvwFKAA4CSgARAkoAFAJKABYCSgAXAkoAMgJKADQCSgBrAkoAcAJKAHsCSgB8AkoAhgJKAI0CSgAPA0oAEgNKABUDSgAWA0oAGgNKACMDSgA/A0oAiANKALsDSgBRBEoAlwRKAOEESgARBkoApwZKAPsGSgBEB0oAzwhKAEYJSgAkDEsATwBLAGEASwBvAEsAdgBLAI0ASwChAEsAuwBLAM8ASwDWAEsA1wBLAOcASwDrAEsA/ABLABQBSwBKAUsATAFLAF8BSwB5AUsAegFLAMkBSwDjAUsA5wFLAO4BSwDxAUsA9AFLAPYBSwAXAksAbwJLAHkCSwB+AksAgQJLAIkCSwCVAksAnQJLALwCSwDBAksA1AJLACUDSwApA0sAMgNLAGEDSwBvA0sAjgNLAJ8DSwCgA0sAqANLAK4DSwDfA0sA9QNLABoESwAnBEsAdARLAJMESwCtBEsANAVLAGAFSwCOBUsAlQVLAOUFSwAABksAOgZLAEMHSwBcB0wATQBMAE4ATABgAEwAbABMAG0ATAB0AEwAjwBMAJIATACWAEwAnABMAK4ATADIAEwAyQBMAN0ATADgAEwA6ABMAPYATAD4AEwAFgFMABgBTAAaAUwAGwFMADIBTABLAUwAWQFMAHsBTACCAUwAmAFMAJsBTACdAUwArAFMAMEBTADYAUwA+AFMAAsCTAASAkwAHwJMADECTAA/AkwAQgJMAGcCTABqAkwAdgJMAJYCTACYAkwAqQJMAMYCTADJAkwA9QJMAGsDTACNA0wAlwNMAK8DTACxA0wAuQNMAOoDTAATBEwAXARMAGgETAArBUwARgVMAO4FTAAbBkwAvwZMAKkHTAAiCEwADglMAAoKTAAdCkwANQpMAGAKTACPC0wALQxMAEcMTQBOAE0AeABNAHsATQCPAE0AlgBNAJwATQCgAE0AvwBNAMIATQDIAE0AyQBNAN0ATQDgAE0A9gBNAPgATQD/AE0ACwFNABYBTQAkAU0AKgFNACwBTQAyAU0ARgFNAGcBTQBtAU0AcwFNAIcBTQCJAU0AiwFNALEBTQCyAU0AswFNALoBTQDBAU0AxwFNANYBTQDYAU0A9QFNAAICTQAFAk0AEAJNABMCTQAVAk0AHgJNADwCTQA/Ak0AVAJNAF0CTQCAAk0AkAJNAJ8CTQCpAk0ArQJNAL4CTQC/Ak0A7QJNAAADTQADA00APQNNAMUDTQDbA00A/QNNACEETQBuBE0AywRNAAwFTQDABU0AnAZNAAEITgBgAE4AbABOAG0ATgB0AE4AewBOAI8ATgCSAE4AlgBOAJwATgCgAE4ArgBOAL8ATgDIAE4A3QBOAOAATgDoAE4A9gBOAPgATgAHAU4ACwFOABYBTgAYAU4AGgFOABsBTgAkAU4ARgFOAEsBTgBZAU4AggFOAIsBTgCYAU4AmwFOAJ0BTgCoAU4ArAFOALIBTgDBAU4A+AFOAAICTgAFAk4ACwJOABICTgAfAk4AMQJOAEICTgBOAk4AUAJOAGoCTgB2Ak4AmAJOAKMCTgCmAk4AyQJOAA4DTgDqA04ABwROABcETgBIBE4A1gROAAIGTgCqBk4AxwZOACAJTgCpCU4AcApPAFYATwBZAE8AXwBPAGEATwBkAE8AZQBPAGcATwB/AE8AhwBPAJsATwCfAE8ApgBPAKcATwCqAE8ArQBPALEATwDKAE8A1ABPANUATwDZAE8A3ABPAN4ATwDjAE8A5QBPAOoATwDvAE8A/QBPAAIBTwAKAU8AHAFPAB4BTwAiAU8AMAFPADoBTwBdAU8AdwFPAIYBTwCiAU8AtwFPAOEBTwDmAU8A/gFPAAkCTwAPAk8ASgJPAJECTwDMAk8AGwNPAB8DTwBQA08AVANPAIwDTwAcBU8AtAVPAMUGUABSAFAAVABQAFUAUABXAFAAWgBQAFwAUABdAFAAXgBQAGkAUABqAFAAawBQAHEAUAByAFAAegBQAIAAUACDAFAAhgBQAIgAUACLAFAAlwBQAJkAUAClAFAArwBQALQAUAC5AFAAvgBQAMMAUADMAFAAzQBQANsAUADhAFAA8gBQAAEBUAANAVAAEQFQABkBUAAdAVAARAFQAEcBUABRAVAAVAFQAG4BUABvAVAAdgFQAIwBUACgAVAAowFQAM0BUADPAVAA1AFQANcBUADkAVAA5QFQAAcCUAANAlAAQwJQAJ4CUACkAlAA6wJQAGcDUACABFAAuARQAHAJUQBSAFEAUwBRAFQAUQBYAFEAZgBRAGgAUQBpAFEAfQBRAIEAUQCCAFEAjABRAJoAUQCvAFEAzABRANIAUQDTAFEA3wBRAOEAUQDqAFEA8wBRAAwBUQAdAVEALwFRAGABUQCXAVEAIwJRAI8CUQDdAlEAjwNRAMQDUQDrA1EAgAZRAKYGUQCzBlEAHQhRADQIUQA7CFEASQhRAFcIUQBgCVEAzApRANUKUQDWClEA9gpRAGMLUQDSC1EA+QtRAAAMUgBUAFIAVQBSAF4AUgBmAFIAaABSAGoAUgBxAFIAcgBSAHoAUgB8AFIAfQBSAIAAUgCFAFIAiQBSAIwAUgCRAFIAogBSAKMAUgCzAFIAtABSAL4AUgDAAFIAwQBSAMMAUgDGAFIAzgBSAOoAUgARAVIAKQFSAC8BUgAxAVIAPgFSAEcBUgBJAVIATQFSAFEBUgBgAVIAZgFSAG8BUgBxAVIAfAFSAIUBUgCMAVIASwJSAI4CUgCUAlIAlwJSANACUgDSAlIA9gJSABwDUgDhA1IAWwRSAPMEUwBWAFMAWABTAFsAUwB1AFMAdwBTAHkAUwB+AFMAhABTAI4AUwCYAFMApABTAKkAUwCrAFMArABTALYAUwDEAFMAxQBTAMsAUwDRAFMA2gBTAOkAUwDtAFMA7gBTAPAAUwD6AFMA+wBTAP4AUwAAAVMACAFTAAkBUwAVAVMAHwFTACcBUwArAVMAMAFTAE4BUwBPAVMAUwFTAFwBUwBpAVMAfgFTAMsBUwDdAVMA3wFTAOABUwDqAVMA+QFTAPoBUwD7AVMAIgJTACwCUwBHAlMAVgJTAGECUwBkAlMAbQJTAHICUwAEA1MACwNTACoDUwArA1MAggNTAIcDUwCdA1MA5QNTAOwDUwD0A1MAPwRTAHcEUwB4BFMABgVTALsFUwDJBVMAAwdTAO8IUwC0CVQAVQBUAFcAVABdAFQAXgBUAGIAVABoAFQAaQBUAGsAVABxAFQAcgBUAH0AVACAAFQAggBUAIgAVACLAFQAlABUAJcAVAClAFQAqABUALQAVAC1AFQAugBUAMMAVADOAFQA0wBUANkAVADhAFQA8gBUAAwBVAApAVQANAFUAEMBVABFAVQAVAFUAF4BVABrAVQAbgFUAHwBVACFAVQAjgFUAKUBVACtAVQA7QFUAAoCVAAhAlQAaQJUAG4CVABtA1QAmQNUADwFVABzBVUAVwBVAF0AVQBmAFUAaABVAGkAVQBrAFUAcgBVAHoAVQB8AFUAfQBVAIIAVQCDAFUAiABVAIoAVQCLAFUAlABVAJcAVQClAFUApgBVALEAVQC0AFUAugBVALwAVQC+AFUAwQBVAMwAVQDSAFUA7ABVAPIAVQAdAVUAOAFVAD8BVQBQAVUAUQFVAFQBVQBVAVUAYwFVAG4BVQB2AVUAlwFVAJwBVQCgAVUAvAFVAL8BVQDUAVUA1wFVANoBVQDlAVUA6AFVAAcCVQAcAlUALgJVAIcCVQCPAlUAngJVAK4CVQDrAlUAJwNVAJ4DVQD4A1UAAQRVAGAEVQAPBVUAPgVVAIQFVQCrB1UAuwdWAGEAVgBnAFYAbABWAIcAVgCQAFYApwBWAKsAVgCtAFYArgBWALgAVgDiAFYA6wBWAAMBVgAwAVYANQFWAEIBVgBlAVYAfQFWAKEBVgCvAVYAsAFWALYBVgBXAlYAgwJWAN4CVgAUA1YAGQNWADYDVgA5A1YA4ANWAPwDVgA9BFYAQQRWAIEEVgCHBFYAkQRWAOMEVgAmBVYATwVWAIEFVgCNBVYAygVWANkFVgAgBlYAKwZWAGsGVgCBBlYAkQZWALYGVgA8B1YAcgdWAJ0HVgC5B1YA6wdWAA4IVgCACFYArAhWALsIVgDiCFYA6AhWAEMJVgBvCVYA3wlWAOoJVgAcC1YASQtWAGoLVgAaDFcAXABXAF0AVwBeAFcAYgBXAGMAVwBxAFcAegBXAH0AVwCAAFcAgwBXAIYAVwCKAFcAjABXAI0AVwCTAFcAmQBXAJ4AVwCiAFcAowBXAKUAVwCyAFcAswBXAL4AVwDAAFcAxgBXAM0AVwDbAFcA8QBXAAEBVwAFAVcAMQFXADQBVwBHAVcAUQFXAFsBVwBvAVcAjgFXAJoBVwCjAVcApQFXAKkBVwCtAVcA6wFXAO0BVwAAAlcADQJXAC4CVwCcAlcAqgJXANcCVwDqAlcAaQNXANADVwDmA1cAyARXAPoGWABbAFgAdQBYAHcAWAB5AFgAfgBYAIQAWACOAFgAlQBYAJgAWACpAFgAqwBYAKwAWAC2AFgAxABYAMUAWADLAFgA0QBYANoAWADpAFgA7QBYAO4AWAD6AFgA+wBYAAABWAAIAVgAEgFYABUBWAAfAVgAJwFYACsBWABOAVgAUwFYAFwBWACPAVgAywFYAN8BWADgAVgA6gFYAPkBWAD/AVgAGQJYACICWAAsAlgAPgJYAEcCWABIAlgAYQJYAGYCWABtAlgAcgJYAIoCWACnAlgA+AJYAAUDWAAqA1gAPANYAFEDWAB5A1gAkgNYAMkDWADLA1gA7wNYAAkEWAB3BFgAAQVYAAYFWAAwBVgAMQVYADkFWABvBVgAmQVYADsGWAC1B1gA8wdYAPcHWQBfAFkAYQBZAGQAWQBlAFkAZgBZAG4AWQB/AFkAmwBZAJ8AWQCqAFkAygBZANkAWQDjAFkA5QBZAO8AWQD9AFkACgFZAA4BWQAcAVkAOgFZAGQBWQB3AVkAogFZAOEBWQDmAVkA/gFZAA8CWQBxAlkAfwJZAJsCWQDMAlkACQNZAFADWQBmA1kAeANZAJADWQC8A1kA1QNZANkDWQDxA1kAIwRZAC8EWQCYBFkALQVZAC4FWQC/BVkA1wVZAEIGWQBtB1kAwAdZAPoHWQAeCFkAIAhZACUIWQArCFkA0ghZACkJWQBRCVkA9glZAPgJWQCSClkAyQpZALgLWgBcAFoAZgBaAGoAWgBrAFoAcgBaAIUAWgCJAFoAiwBaAI0AWgCRAFoAlABaAJ4AWgCjAFoAuQBaALoAWgC+AFoAwQBaAM4AWgDzAFoA9wBaAPkAWgAFAVoAMQFaAGYBWgBxAVoAcgFaAHwBWgCBAVoAhQFaAIgBWgCRAVoArgFaAM8BWgAUAloASwJaAFwCWgB7AloAhgJaAI4CWgCUAloAlwJaAMQCWgDSAloA9gJaABUDWgAaA1oAHANaAH8DWgBbBFoAwgRaAOUEWgDoBFoAZwVaAGsFWgCHBVoA2AdaAM4JWwB1AFsAdwBbAHkAWwB+AFsAhABbAI4AWwCVAFsAmABbAKQAWwCpAFsAqwBbAKwAWwC2AFsAxABbAMUAWwDLAFsA0QBbANoAWwDiAFsA6QBbAO0AWwDuAFsA8ABbAPoAWwD7AFsAAAFbAAkBWwAVAVsAHwFbACMBWwAnAVsAKwFbADABWwBBAVsAUwFbAFwBWwCKAVsAjwFbAN8BWwDqAVsA7wFbAPkBWwD6AVsA+wFbABkCWwAiAlsAPgJbAEcCWwBWAlsAYQJbAGQCWwBmAlsAbQJbAHICWwCnAlsAzwJbACsDWwA8A1sAUQNbAHkDWwCHA1sAnANbAJ0DWwC0A1sAywNbAAkEWwBTBFsAjgRbALwEWwAdBVsApgVbAE8GWwBwBlwAXQBcAGMAXABoAFwAaQBcAHwAXACDAFwAhgBcAIgAXACNAFwAlABcAJcAXACeAFwApQBcAKgAXACvAFwAsQBcALUAXAC5AFwAvABcAL4AXADBAFwA0gBcAOQAXADsAFwA8gBcAPMAXAD5AFwABQFcAAYBXAAZAVwAOAFcADsBXABaAVwAYQFcAHIBXAB2AVwAgQFcAJEBXACXAVwAnAFcAJ4BXAC/AVwAyAFcAOUBXADoAVwAAwJcAA0CXAAUAlwAHAJcACoCXABBAlwASwJcAGUCXAB7AlwAhQJcAIYCXACxAlwAuwJcAMACXADzAlwA9gJcABUDXAAXA1wAGgNcAD4DXABbA1wAfgNcAJwEXACdBFwAygRcAA8FXABsBV0AXgBdAGIAXQBjAF0AcQBdAHoAXQCAAF0AgwBdAIkAXQCKAF0AjQBdAJcAXQCZAF0AngBdAKIAXQClAF0AsgBdALMAXQDAAF0AwQBdAMMAXQDGAF0A2wBdAAEBXQAFAV0AEwFdAC4BXQA0AV0AQwFdAEcBXQBNAV0AWwFdAJEBXQCaAV0AqQFdAK0BXQDtAV0AAAJdAA0CXQAOAl0ANAJdABIDXQBKA10AaQNdAIgDXQDBA10A0ANdAOYDXQARBl0AjwZdAPoGXQD7Bl4AYgBeAGoAXgBrAF4AcgBeAIIAXgCIAF4AigBeAIsAXgCNAF4AlABeAJcAXgClAF4ApgBeAK8AXgCyAF4AwABeAMEAXgDMAF4A0wBeAOEAXgACAV4ADAFeAC8BXgBDAV4ARAFeAEcBXgBQAV4AUQFeAFQBXgBeAV4AYwFeAGoBXgBrAV4AbgFeAG8BXgB2AV4AoAFeANQBXgDaAV4A5AFeAOUBXgAHAl4AHAJeACYCXgAqAl4ALgJeAEwCXgCMAl4AngJeAMsCXgBgBF4AfAReAOQFXgBuCV8AYQBfAGQAXwBlAF8AZgBfAGkAXwBuAF8AegBfAH8AXwCFAF8AhwBfAJEAXwCbAF8AnwBfAKYAXwCqAF8AygBfANUAXwDcAF8A3gBfAOMAXwBAAV8AawFfAHcBXwCAAV8AgwFfAIYBXwCUAV8AtwFfALsBXwDMAV8A2gFfAOEBXwBKAl8AiwJfAI0CXwDFAl8A5wJfABsDXwAkA18AUgNfAFMDXwB7A18AqwNfAMYDXwAkBF8ARARfAGkEXwAkBV8AagVfAHAFXwDFBWAAbABgAG0AYABvAGAAcwBgAHQAYAB2AGAAigBgAI8AYACSAGAAoABgAKEAYADJAGAA3QBgAOAAYADnAGAA6ABgAOsAYAD4AGAABwFgAAsBYAAWAWAAGgFgACYBYAAsAWAAMwFgADYBYAA3AWAARgFgAMYBYAAlAmAAUAJgALICYAC9AmAAwwJgANwCYADuAmAA/gJgACgDYABjA2AAdwNgAIADYAAOBGAAHgRgACsEYACUBGAApwRgAKkEYAC7BGAAvgRhAGYAYQBuAGEAfwBhANwAYQD8AGEAAwFhAC4BYQBAAWEAZAFhAJMBYQCUAWEArgFhALgBYQDMAWEA8AFhAAQCYQAWAmEALQJhAD0CYQBNAmEAXAJhAF8CYQBrAmEAFgNhAB8DYQAvA2EARwNhAIEDYQCVA2EAqQNhALMDYQDaA2EACARhABEEYQAmBGEASwRhAIIEYQDHBGEABQVhAFEFYQBkBWEAzwVhANEFYQDhBWEAJgZhADYGYQD8BmEAAgdhAOQHYQD8B2EAPwhhAF0JYQA4C2EATAthAFELYQCNC2EApwthALULYQC5C2EAPwxiAGkAYgByAGIAggBiAIgAYgCLAGIAlABiAJcAYgClAGIAqABiAK8AYgCxAGIAsgBiALQAYgC1AGIAugBiANMAYgDYAGIA2wBiAOEAYgDkAGIA8gBiAPkAYgAMAWIAEwFiACkBYgBDAWIARAFiAEUBYgBUAWIAWwFiAGIBYgBqAWIAbgFiAIEBYgCFAWIAngFiAMgBYgDrAWIACgJiAB0CYgAhAmIATAJiAF4CYgCaAmIAnAJiAG0DYgCZA2IAZgRiAHkEYgCsBGMAaABjAGkAYwBrAGMAcQBjAHoAYwB8AGMAfQBjAIkAYwCNAGMAkwBjAJQAYwCXAGMAmQBjAJ4AYwClAGMAqABjAK8AYwCzAGMAtQBjALoAYwC8AGMAwQBjAMwAYwDNAGMA0gBjANsAYwDkAGMA7ABjAPEAYwDzAGMA9wBjAPkAYwABAWMABQFjABkBYwA4AWMAOwFjAD8BYwBFAWMAYAFjAGEBYwBjAWMAcgFjAJoBYwCcAWMAngFjALwBYwDIAWMAzwFjAOUBYwDoAWMA9wFjAA0CYwAUAmMAGAJjAIcCYwDdAmMAFwNjAH4DYwB7BGMAQQVjAHUGYwCrB2MA4AljAHsLZABlAGQAZwBkAG4AZACHAGQAmwBkAJ8AZACqAGQAygBkANUAZADeAGQA4wBkAOUAZADmAGQA7wBkAP0AZAACAWQACgFkABwBZAAeAWQAdwFkAIYBZACiAWQAuwFkANoBZADhAWQA5gFkAAkCZAAPAmQAiwJkAMUCZAAJA2QAIQNkACQDZABNA2QAewNkAKsDZADGA2QAJARkAEQEZABlBGQAaQRkABUFZAC4BWQA1QVkAAQGZAAtBmQASQdkAFgHZADCCGQA9AhkABMJZABUCWQAWQlkALcLZAArDGUAfwBlAIEAZQCMAGUAmwBlAJ0AZQCfAGUAqgBlAMoAZQDUAGUA1QBlANkAZQDeAGUA4wBlAOUAZQDvAGUA9QBlAP0AZQACAWUACgFlABwBZQAeAWUAIgFlACUBZQA5AWUAOgFlAH8BZQCGAWUAmQFlAKIBZQCnAWUAtwFlALsBZQDeAWUA4QFlAOYBZQD+AWUACQJlAA8CZQBKAmUAbAJlAH0CZQB/AmUAiwJlAJECZQCbAmUAxQJlAMwCZQDsAmUA/wJlABEDZQAbA2UAIQNlACQDZQBLA2UAUANlAGQDZQBmA2UAdANlAHsDZQCFA2UAjANlAJADZQAABGUAHQRlACwEZQBEBGUAZQRlAGkEZQD4BWUALQZmAGgAZgBpAGYAbgBmAHIAZgBzAGYAegBmAHwAZgB9AGYAgABmAIEAZgCLAGYAjABmAJ0AZgCfAGYApgBmALEAZgC0AGYA0gBmAOoAZgDsAGYA9ABmABcBZgBjAWYAeAFmAJkBZgDoAWYAGAJmABoCZgBsAmYAfQJmAPACZgCeA2YAEAZmAEsMZwBsAGcAcABnAHkAZwCHAGcAmgBnAKcAZwCtAGcArgBnAMoAZwDQAGcA3wBnAOIAZwDjAGcA5gBnAP4AZwAJAWcAEAFnABIBZwAwAWcANQFnAEEBZwBSAWcAtgFnAMABZwDDAWcA0AFnADoCZwDyAmcATgNnAFUDZwAWBGcApQRnAK4EZwDgBGcAsQVnAAEGZwAeBmcAjQdnAL4HZwBoCGcAnAhnAM0IZwDRCGcAKglnADMJZwBcCWcACQpnABsKZwA6CmcAQwpnAEYKZwAEC2cALgtnANMLZwDkC2cA/wtnACoMZwBTDGcAYQxoAGkAaAB8AGgAfQBoAIkAaACKAGgAjABoAJMAaACmAGgArwBoALEAaADGAGgAzABoANIAaADhAGgA6gBoAOwAaAAMAWgADQFoACUBaAAoAWgAOwFoAD8BaABNAWgAYAFoAGMBaAB4AWgAgQFoAJcBaADPAWgA1wFoABgCaAB4AmgAfQJoAK4CaAD/AmgABwNoAEIDaADCA2kAawBpAHEAaQBzAGkAegBpAHwAaQB9AGkAgABpAIMAaQCJAGkAkwBpAJkAaQCmAGkAqABpALEAaQCzAGkAtABpALkAaQC6AGkAzQBpAOQAaQDmAGkA6gBpAPEAaQD0AGkABgFpABcBaQA7AWkASQFpAFUBaQBiAWkAmQFpALwBaQDPAWkAeAJpAN0CagBrAGoAcgBqAHoAagCFAGoAhgBqAIsAagCNAGoAkQBqAKMAagC6AGoAvgBqAMEAagDHAGoAzgBqANMAagAFAWoADAFqAC8BagAxAWoAZgFqAGoBagBxAWoAfAFqAIUBagCIAWoAkQFqAL8BagBLAmoAjgJqAJcCagDQAmoA0gJqABUDagAcA2oAfwNqAOEDagBbBGoAoARqAOUEagDoBGoA8wRqAGcFagBrBWoAhwVqAN0FagBzCGoADAtrAHEAawB9AGsAgwBrAIUAawCGAGsAiQBrAIoAawCRAGsAmQBrAKIAawCjAGsApgBrAK8AawCzAGsAugBrALwAawDAAGsAxgBrAM4AawDkAGsA8QBrAAYBawAZAWsAKAFrADsBawA/AWsAUQFrAFoBawBeAWsAYQFrAIABawCjAWsAqQFrAM0BawDPAWsA1AFrAAACawCNAmsAZwNsAHAAbACOAGwAkgBsAJYAbACuAGwAuABsAAcBbABzAWwAkAFsAJsBbACdAWwAqAFsAKwBbAALAmwAowJsAKYCbAC0AmwALANsAC4DbAB8A2wAfQNsAM0DbADSBGwA1ARsAKwFbAAJB2wAGgdsAC8HbAAxB2wAMgdsAPEIbACCCWwAiAlsAIkJbACMCWwAowlsAK0JbACzCWwAegxsAHsMbACEDGwAhQxsAIcMbACKDG0AdABtAHgAbQB7AG0AjwBtAJYAbQCcAG0AoABtAL8AbQDHAG0AyABtAN0AbQDgAG0A6ABtAPYAbQD4AG0ACwFtABgBbQAaAW0AJAFtACoBbQAyAW0ASwFtAFcBbQBZAW0AZwFtAG0BbQCCAW0AiwFtAJgBbQCxAW0AsgFtALMBbQC6AW0AwQFtAMcBbQDWAW0A2AFtAPUBbQD4AW0AAgJtAAUCbQAfAm0AMQJtAD8CbQBCAm0ARAJtAGICbQBzAm0AvQJtAAMDbQCwA20A0gNtAPIDbQDVBG0A5wRtAHoGbQAtC24AfwBuAJsAbgCqAG4AygBuANUAbgDcAG4A4wBuAPwAbgBAAW4AdwFuAIMBbgCGAW4AlAFuAKQBbgC0AW4AuAFuAMwBbgDwAW4ABAJuABECbgAWAm4AFwJuAC0CbgAyAm4APQJuAFECbgBrAm4AegJuAKECbgAMA24ADwNuABYDbgAjA24ALwNuAEsDbgBSA24AlQNuAKkDbgCzA24ASwRuAEIFbgD6BW4ACQZuAEkGbgBSB24AXwduAGgHbgB0B24A6gduAPAHbgApCG4ARwtvAHYAbwChAG8AuwBvAMIAbwDHAG8AzwBvAOcAbwDrAG8ABAFvACYBbwA2AW8ASgFvAHQBbwB5AW8ApgFvAMoBbwDRAW8A6QFvAPIBbwAGAm8AMQNvAEEDbwBEA28A2ANvAF8FbwCWBW8A0gVvAPAFbwC3Bm8A7gZvAFcHbwBlB28AEghvAGYIbwClCG8AqAhvANUIbwDWCG8A7AhvAAQJbwAbCW8ALQlvAD0JbwDlCW8ACwpvAEkKbwBeCm8AbQpvAG8KbwC7Cm8AWgtvAGcLbwCeC28AugtvAOMLbwBJDG8AVAxwAH4AcACHAHAAmgBwAK0AcACuAHAA0ABwAN8AcADiAHAADwFwABABcAA8AXAAlgFwAN0BcABPAnAApQJwAKsCcAD8AnAABgNwAGUDcABoA3AAdQNwAKEDcACkA3AA7QNwAPoDcAAlBHAAKgRwADQEcABABHAARQRwAJUEcADDBXAAGQZwADAGcABSBnAAYgZwAIQGcACFBnAAXgdwAKQIcAAQCXAATwlwAHIJcACUCnAAwwpwAMQKcADGCnAA5wpwACwLcABlC3AAbAtwAHULcAB+C3AA4AtwAP0LcAAVDHAAJQxxAHoAcQCCAHEAgwBxAIYAcQCIAHEAigBxAIsAcQCUAHEAlwBxAJ4AcQClAHEArwBxALwAcQC+AHEAwABxAMEAcQDMAHEAzgBxAPIAcQDzAHEABgFxAB0BcQA/AXEAQwFxAEQBcQBHAXEAUAFxAFEBcQBUAXEAXgFxAG4BcQBvAXEAcgFxAHYBcQCgAXEA1AFxANcBcQAHAnEAHAJxACYCcQAuAnEAngJxAK4CcQDQAnEA6wJxAPMCcQCZB3IAcwByAHoAcgB9AHIAgAByAIkAcgCRAHIAowByALIAcgCzAHIAtAByALoAcgC+AHIAwAByAM4AcgDhAHIA5AByAPcAcgARAXIAEwFyACkBcgAxAXIAdQFyAJ4BcgD3AXIAQwJyAKICcgBtBXIAcQZyALEGcwB9AHMAgQBzAIIAcwCLAHMAnQBzALAAcwDSAHMA1ABzANgAcwDmAHMAFwFzACIBcwAlAXMAMAFzAFQBcwBWAXMAXQFzAGQBcwBrAXMAbAFzAHYBcwB4AXMAvAFzAL4BcwDFAXMA2gFzAOIBcwAMAnMAGAJzABoCcwAnAnMAfQJzAKwCcwDVAnMA7AJzAAcDcwAfA3MAjwNzAJgDcwC1A3MAMARzAJYEcwDrBHMACQVzAI8FcwBdBnMAZAZzAI4GcwDOCHMAsAtzAAQMcwA9DHQAewB0AI8AdACcAHQAoAB0AL8AdADCAHQAxwB0AMgAdADJAHQA3QB0AOAAdAD2AHQA+AB0AP8AdAALAXQAFgF0ABoBdAAkAXQAKgF0ADIBdABGAXQAVwF0AGcBdABtAXQAdAF0AIIBdACHAXQAiQF0AIsBdACYAXQAsQF0ALIBdACzAXQAuQF0ALoBdADHAXQA1gF0ANgBdAD1AXQABQJ0ABMCdAA/AnQAgAJ0AJ8CdADHAnQARgN0AFcEdQB3AHUAeQB1AIQAdQCOAHUAlQB1AJgAdQCaAHUApAB1AKkAdQCsAHUAtgB1AMQAdQDFAHUAywB1ANEAdQDaAHUA6QB1AO0AdQDuAHUA+gB1AP4AdQAIAXUACQF1ABIBdQAfAXUAJwF1ADABdQBBAXUATgF1AE8BdQBTAXUAXAF1AGkBdQB+AXUAigF1AI8BdQC1AXUAywF1AN0BdQDvAXUA+wF1ACICdQA+AnUARwJ1AFUCdQCnAnUAzwJ1APgCdQAEA3UAKwN1AHMDdQC0A3UAygN1APUEdQABBXUAHQV1AEwGdgB7AHYAoQB2ALsAdgDCAHYAxwB2AM8AdgDWAHYA5wB2AOgAdgDrAHYA/wB2AAQBdgAUAXYAIAF2ACYBdgAzAXYANgF2AEoBdgBXAXYAXwF2AHQBdgB5AXYApgF2AKsBdgDKAXYA0QF2ANMBdgDpAXYA8QF2APIBdgD0AXYAKwJ2ADUCdgBaAnYAeQJ2AIkCdgCVAnYAsAJ2ALwCdgAxA3YAQQN2AF0DdgBgA3YAcQN2ANgDdgDcA3YALgR2ACwFdgBfBXYA0gV2APAFdwB5AHcAfgB3AI4AdwCVAHcAmAB3AKkAdwCrAHcArAB3ALYAdwDEAHcAxQB3AMsAdwDRAHcA2gB3AO0AdwDuAHcA8AB3APoAdwAAAXcACAF3AAkBdwASAXcAFQF3AB8BdwAjAXcAJwF3ACsBdwBOAXcATwF3AFwBdwB+AXcAigF3AI8BdwDLAXcA3wF3AOABdwDqAXcA7wF3APkBdwD6AXcA+wF3AP8BdwAZAncAIgJ3AD4CdwBWAncAYQJ3AGQCdwBmAncAbQJ3AIoCdwCnAncAnQN3ALwEdwBwBncAAwh4AHsAeACPAHgAoAB4AL8AeADIAHgAyQB4AN0AeAD2AHgA+AB4AAsBeAAWAXgAJAF4ACoBeAAsAXgAMgF4AEYBeABtAXgAcwF4AHQBeACHAXgAiQF4AIsBeACxAXgAsgF4ALMBeAC5AXgAugF4AMEBeADWAXgA2QF4APUBeAACAngABQJ4ABACeAATAngAHgJ4ADwCeAA/AngARgJ4AFQCeABdAngAgAJ4AJACeACpAngAvgJ4AL8CeAAdA3gARQN4ANsDeADiA3gAIQR4AG4EeQB+AHkAhAB5AIcAeQCOAHkAmAB5AKQAeQCrAHkArAB5ALYAeQDFAHkA0QB5ANoAeQDpAHkA7QB5AO4AeQDwAHkA+gB5APsAeQD+AHkAAAF5AAkBeQAVAXkAHwF5ACMBeQBPAXkAigF5ALUBeQDdAXkA3wF5AOoBeQD5AXkA+gF5AEcCeQBIAnkAVgJ5AGECeQBmAnkAigJ5AJMCeQDPAnkA+AJ5ACoDeQArA3kAPAN5AFEDeQB5A3kAggN5AJwDeQB2BHkAMgV5AE8GegCAAHoAggB6AIMAegCKAHoAiwB6AJcAegCZAHoApQB6AKYAegCoAHoAtAB6ALUAegDBAHoAwwB6AMYAegDVAHoA6gB6AOwAegDyAHoA+QB6AA0BegAZAXoAHQF6ACkBegA+AXoARQF6AFQBegBeAXoAbwF6AHwBegCRAXoAnAF6AK0BegAhAnoAQwJ7AI8AewCWAHsAoAB7AL8AewDCAHsAyAB7AMkAewDdAHsA4AB7APYAewD4AHsACwF7ABYBewAaAXsAJAF7ADIBewBGAXsAZwF7AG0BewCJAXsAiwF7ALEBewCyAXsAswF7ALkBewDHAXsAzgF7ANgBewD1AXsAEwJ7ABUCewA/AnsARAJ7AJACewCfAnsArQJ7AOYCewBFA3sARgN7AMUDewDyA3sAYQR8AIMAfACGAHwAiQB8AJMAfACeAHwAnwB8AKYAfACoAHwAsQB8ALQAfAC5AHwAugB8ANUAfADkAHwA5gB8AOwAfAAGAXwAKAF8ADgBfABNAXwAVQF8AHUBfACOAXwA6AF8AIcCfAB+A3wAngN8AFEEfACcBHwAhAV8AMgGfADtCXwAfAt8APcLfQCJAH0AiwB9AIwAfQCZAH0AnQB9AKYAfQDDAH0AzQB9ANIAfQDbAH0A6gB9APEAfQD0AH0AAQF9AA0BfQAZAX0AKQF9AC8BfQA+AX0ATQF9AFABfQBgAX0AdQF9AHgBfQCpAX0AuQJ9AM0CfQDEA30ArQZ+AIQAfgCOAH4ApAB+AKkAfgCsAH4AtgB+AMUAfgDLAH4A0QB+ANoAfgDpAH4A7QB+AO4AfgDwAH4A+gB+APsAfgD+AH4ACAF+AB8BfgAnAX4AKwF+AE4BfgBPAX4AXAF+AH4BfgCPAX4A3QF+AO8BfgD5AX4A+gF+AP8BfgAZAn4APgJ+AEcCfgBPAn4AVQJ+AFYCfgBmAn4AcgJ+AIoCfgCTAn4AzwJ+APgCfgAFA34ACwN+ACoDfgA8A34AUQN+AIIDfgCHA34AtAN+AOwDfgD0A34AdgR+ADIFfgCmBX4ACAt/ANwAfwD8AH8AQAF/AGQBfwB3AX8AhgF/AJQBfwCfAX8ApAF/AK4BfwC0AX8AuAF/AMwBfwDwAX8ABAJ/ABECfwAtAn8APQJ/AFECfwBrAn8AfAJ/AKECfwDEAn8A5wJ/AAwDfwAfA38ALwN/AEcDfwBLA38AUgN/AGIDfwCBA38AlQN/AJoDfwCpA38AswN/ABEEfwBLBH8AggR/AMwEfwDmBH8AFwV/AFQFfwAFBn8AiwZ/AEAIfwBwCIAAggCAAIgAgACLAIAAjQCAAJQAgACjAIAApQCAAKYAgACoAIAArwCAALQAgAC1AIAAugCAAL4AgADBAIAAzgCAANMAgAD5AIAABQGAAAwBgAARAYAAHQGAACkBgABDAYAARQGAAGYBgABrAYAAfAGAAJoBgAC/AYAAyAGAAOsBgAAKAoAA0AOBAIwAgQCVAIEAnQCBAKYAgQCwAIEA5gCBAOoAgQD0AIEAFwGBACIBgQAlAYEAMAGBADkBgQBWAYEAawGBAJUBgQCZAYEApwGBAL4BgQDVAYEA2gGBAN4BgQDiAYEAGgKBACcCgQBYAoEAggKBAKwCgQDVAoEAEAOBABMDgQBMA4EAbgOBALIDgQC1A4EAGQSBABwEgQCPBIEAlgSBAK8EgQAABYEACQWBAIYFgQA1BoEAVwaBAJkGgQDxBoEAUAiBAJ4IgQBXCYEA4QqCAIkAggCKAIIAjACCAKIAggCyAIIAswCCAMMAggDTAIIA2ACCANsAggDxAIIANAGCAD4BggBJAYIATQGCAFsBggCZAYIApwGCAK0BggC3AYIA6wGCAEoCggBuAoIAmgKCAJwCggCqAoIAuAKCAEMDggBKA4IAWgOCAGkDggDHA4IA0AOCAOYDggCsBIIAUwiDAIkAgwCTAIMAlACDAJkAgwCeAIMApQCDAKgAgwCvAIMAswCDALoAgwC8AIMAwACDAMEAgwDGAIMAzACDAM0AgwDkAIMA8QCDAPcAgwD5AIMAAQGDAAUBgwA4AYMAOwGDAE0BgwBhAYMAcgGDAJ4BgwDIAYMAzwGDAPcBgwAAAoMAFAKDAMoCgwA+A4MAQQWEAI4AhACVAIQAmACEAKkAhACsAIQAtgCEAMQAhADFAIQAywCEANEAhADaAIQA6QCEAO0AhADuAIQA+gCEAPsAhAD+AIQAAAGEAAgBhAAJAYQAEgGEACcBhAArAYQATgGEAE8BhABTAYQAXAGEAGkBhAB+AYQAjwGEAMsBhADdAYQA3wGEAOABhADvAYQA+wGEAP8BhAA+AoQAVQKEAFYChABhAoQAZgKEAIoChACTAoQAKwOEAIIDhACdA4QAZwqFAJEAhQCfAIUAvgCFAM4AhQDVAIUA3gCFAC4BhQAxAYUAgAGFAIgBhQCfAYUAEQKFADIChQCXAoUADwOFAH8DhQDXA4UA7gOFAAwEhQBbBIUAwASFAOUEhQDoBIUAFAWFAGsFhQCHBYUA3QWFAPsFhQA4BoUACgiFAKcIhQA4CYUAYwqFAAoMhQAODIYAiQCGAI0AhgCRAIYAkwCGAJQAhgCXAIYAngCGAK8AhgC6AIYAvgCGAOQAhgDsAIYA9wCGAPkAhgABAYYABQGGABkBhgApAYYAOAGGAD8BhgBhAYYAYgGGAHIBhgB1AYYAngGGAMgBhgDoAYYA9wGGAIcChgCeA4cAmgCHAKcAhwCtAIcAxACHAMsAhwDeAIcA4gCHAOUAhwADAYcAMAGHAEEBhwBwAYcAjQGHAMIBhwABAocAOQKHADoChwBSAocAdAKHAKgChwC6AocA0QKHAO8ChwAiA4cAagOHAIYDhwC3A4cAEASHAMEEhwBhBYcAYwWHAGYFhwB6BYcA3gWHAN0GhwDnBocA/gaHAHgHhwDBB4cANgiHAJEIhwDjCIcAOQmHABsMiACJAIgAigCIAI0AiACTAIgAmQCIAKIAiACyAIgAswCIAMAAiADGAIgAzQCIANsAiADxAIgAAQGIADEBiABHAYgASQGIAFEBiABVAYgAbwGIAIwBiAClAYgAqQGIAM0BiADkAYgAAAKIAB0CiAAhAogALgKIAEMCiACqAogA6gKIAEoDiAD4A4gAfASJAI0AiQCUAIkAlwCJAJ4AiQCvAIkAsQCJALQAiQC1AIkAuQCJALoAiQC8AIkAwQCJAMwAiQDSAIkA7ACJAPIAiQDzAIkABQGJAAYBiQA4AYkASQGJAFQBiQBhAYkAYwGJAHIBiQCcAYkAoAGJAMgBiQDoAYkABwKJABQCiQAcAokALgKJAMACiQBKA4kA8wOJALsHigCLAIoAkgCKAJQAigCXAIoAmQCKAKUAigCmAIoAswCKALUAigDMAIoAEQGKAB0BigBDAYoARAGKAEUBigBHAYoAUQGKAFQBigBeAYoAdgGKAIwBigCgAYoAowGKAM0BigDkAYoApAKKAIAEigC4BIoAbgeKAJwHigAGCooAGQqKALgKigAgDIsAjACLAJkAiwCiAIsAowCLAKYAiwCoAIsAsgCLALMAiwC1AIsAvgCLAMAAiwDSAIsAMQGLADQBiwBFAYsASQGLAFsBiwBgAYsAowGLAK0BiwDrAYsAnAKLAKoCiwANA4sASgOLAFkDiwBaA4sASgaMAJ0AjACfAIwApgCMALAAjAC0AIwAtQCMANIAjADUAIwA6gCMAPQAjAAiAYwAJQGMAGABjAB1AYwAeAGMAJkBjAAYAowAbAKMAH0CjADNAowA8AKMAP8CjACyBIwAUwmMAK4KjQCTAI0AngCNAKIAjQCjAI0AuQCNALsAjQC+AI0AxgCNAM0AjQDPAI0A2wCNAPwAjQABAY0AMQGNAEMBjQBVAY0AcQGNAKUBjQDtAY0ACAKNAKoCjQDAAo0AWwONAHIDjQDhA40AwgSNAAMFjQD8BY0AfQmOAJoAjgCkAI4AqwCOAKwAjgC2AI4A0QCOAN8AjgDpAI4A7gCOAPsAjgD+AI4AAAGOAAgBjgAQAY4AEgGOABUBjgAfAY4AIwGOACcBjgArAY4AjwGOAMsBjgDfAY4A6gGOAPoBjgD/AY4AGQKOAD4CjgBIAo4AVQKOAIoCjgDCAo4ABQOOAAsDjgCSA44AogOOAMoDjgACBI4A9QSOABAFjgAhBY4ANgWOAFgFjwCcAI8AoACPAL8AjwDHAI8AyACPAMkAjwDdAI8A9gCPAPgAjwALAY8AGgGPACQBjwAqAY8ARgGPAFcBjwB7AY8AmAGPAKwBjwC5AY8AwQGPAPgBjwAFAo8AVwSPAIYHjwC8B48AzAiPACAKjwC+Co8AyAqPAFULjwABDI8AMgyQAKcAkACuAJAAuACQAOIAkAADAZAANQGQAEIBkABlAZAAfQGQAKEBkACvAZAAsAGQALYBkADSAZAA2gKQAN4CkAACA5AAFAOQADYDkAA5A5AA4AOQAPwDkAAPBJAAPQSQAEEEkACBBJAAhwSQAJEEkAD4BJAAAgWQACYFkABDBZAAjQWQAOwFkAAgBpAAKwaQADcGkABrBpAAkQaQALYGkADABpAAaweQAHcHkAAOCJAAmgiQAOgIkAD8CJAA7wmQAGUKkQCbAJEAnwCRAKMAkQCxAJEAtACRAL4AkQDOAJEA1QCRAN4AkQD3AJEALgGRAHEBkQB8AZEAgAGRAIgBkQCfAZEAEQKRADICkQCNApEA0gKRABIDkQB2BZEAiAWRABcGkQAYBpEA4gaRAFwIkQAlCZIAlgCSAJwAkgAHAZIALAGSAHMBkgCQAZIAmwGSAKwBkgD9AZIACwKSALICkgC0ApIALAOSAC4DkgB8A5IAfQOSAM0DkgDSBJIA0wSSANQEkgCkBZIArAWSABoHkgAjB5IAJAeSAC8HkgCICZIAiQmSAJcJkgChCZIArwmSAGkMkgB0DJIAfAySAIMMkwCXAJMAngCTAK8AkwCxAJMAuQCTALwAkwDBAJMAzACTANIAkwDkAJMA7ACTAPkAkwAFAZMABgGTABkBkwA4AZMAOwGTAD8BkwBhAZMAYwGTAG8BkwByAZMAdQGTAIEBkwDIAZMAzwGTANcBkwDlAZMA6AGTABQCkwBBApMAewKTAIYCkwCHApMArgKTALECkwDrApMAFQOTABcDkwAaA5MAfgOTAIQFlACZAJQAngCUAKIAlACyAJQAswCUALkAlAC8AJQAwACUAMYAlADNAJQA2wCUAAEBlAARAZQAEwGUADQBlABJAZQAbgGUAJoBlACpAZQAAAKUAEMClABpApQAbgKUAJoClABpA5UAmACVAJoAlQCkAJUAqwCVAKwAlQCwAJUAtgCVAMsAlQDRAJUA7gCVAPAAlQD7AJUAAAGVAAgBlQAVAZUAHwGVACMBlQArAZUATgGVAGwBlQCPAZUAvQGVAMUBlQDLAZUA6gGVAPoBlQD7AZUASAKVAGEClQByApUAigKVAMIClQDOApUA1gKVAP0ClQAFA5UAJgOVAHMDlQCiA5UA5QOVADYFlQBHBpUAngaVAP0HlQBkCJYAnACWAK4AlgDdAJYAGAGWABsBlgBLAZYAWQGWAIIBlgCYAZYAnQGWAKgBlgALApYAEgKWAB8ClgAxApYAQgKWAGcClgBqApYAdgKWAJgClgDJApYA6QKWAPUClgBrA5YArwOWALEDlgATBJYAFwSWAH8FlgBsCJYAywiWAIcLlwCZAJcAogCXAKUAlwCyAJcAswCXAMAAlwDGAJcAzQCXANsAlwABAZcABQGXABMBlwBHAZcAUQGXAFsBlwBvAZcAmgGXAKkBlwCtAZcA7QGXAAAClwANApcADgKXAC4ClwDXApcA6gKXAGkDlwB+A5gAmgCYAKQAmACrAJgArACYALYAmADLAJgA0QCYAN8AmADuAJgA+wCYAAABmAAIAZgAEAGYABUBmAAfAZgAIwGYAI8BmADfAZgA6gGYAPkBmAD6AZgAPgKYAFUCmABhApgAcgKYAIoCmADCApgA+AKYAPwCmAAFA5gACwOYAKIDmADKA5gA5QOYAOwDmAACBJgAKgSYADYEmAB3BZgAngeYAGQImQCeAJkApQCZAKYAmQCvAJkAtQCZALkAmQC8AJkA4QCZAPIAmQDzAJkABgGZAD8BmQBDAZkARAGZAEcBmQBQAZkAVAGZAF4BmQBuAZkAcgGZAHYBmQCgAZkA5AGZAAcCmQAcApkAJgKZACoCmQAuApkArgKZAMACmQDQApkA8wKZAFsDmQD/BZoAqwCaAKwAmgCtAJoArgCaAMsAmgDQAJoA4gCaAO4AmgD+AJoACQGaAA8BmgAQAZoAEgGaACMBmgA8AZoAQgGaAIoBmgCPAZoA0AGaAN8BmgA2ApoATwKaAFcCmgClApoAqwKaANsCmgAUA5oAZQOaAKEDmgDtA5sAnwCbAKoAmwDKAJsA1QCbANkAmwDeAJsA4wCbAOUAmwDmAJsA9QCbAP0AmwACAZsAHAGbAB4BmwB3AZsAfwGbAKIBmwC7AZsA2gGbAOYBmwD+AZsACQKbAA8CmwAoApsAKQKbADgCmwCRApsAmwKbABEDmwAbA5sAIQObACQDmwCrA5sAAASbAEQEmwBpBJwArgCcAL8AnADIAJwA3QCcAOAAnAD2AJwAGAGcABoBnABLAZwAWQGcAIIBnACLAZwAmwGcAKgBnACsAZwAwQGcANgBnAASApwAHwKcAEICnACYApwApgKcAOkCnAAHBJwAfwWcABgInQCpAJ0AsACdANQAnQDZAJ0A9ACdABcBnQAiAZ0AVgGdAGwBnQCVAZ0AmQGdAKcBnQC+AZ0A3AGdAN4BnQDiAZ0AGgKdACcCnQAwAp0AOwKdAM0CnQDhAp0AEwOdAMgDnQDVA50A5wOdABwEnQDiBJ0AzAWdAF4GnQCOBp0AmAadAD4JngCjAJ4AuQCeAM0AngDkAJ4A7ACeAAEBngAFAZ4ABgGeABMBngBJAZ4AbgGeAJoBngC8AZ4A6AGeAA0CngAOAp4AGAKeAIcCngCxAp4A1wKfAKYAnwCqAJ8AygCfANUAnwDcAJ8A3gCfAOMAnwDmAJ8AdwGfAIABnwCGAZ8AtwGfALsBnwDaAZ8A4QGfAEoCnwCNAp8AEQOfAE8DnwCMA58AJAWfAFkHoADHAKAAyACgAN0AoADgAKAA9gCgABYBoAAkAaAAKgGgAEYBoACJAaAAiwGgALIBoACzAaAAuQGgALoBoADHAaAA2QGgAPUBoAATAqAAHgKgAEQCoABGA6AACwagAHAHoADKB6AA3QegACgIoACVC6EAuwChAMcAoQDPAKEA5wChAOsAoQAEAaEAJgGhADYBoQBKAaEAXwGhAHkBoQDRAaEA6QGhAPIBoQAGAqEAeQKhAIkCoQCVAqEAvAKhAJ8DoQDTA6EAQgShAFIEoQAsBaEATgahAKkGoQDkBqEA2gihADYJoQDZCaEA4gmhAOwJoQAmCqEAKAqhAKMKoQCSC6EAAgyhAA0MoQAiDKIApQCiALQAogC1AKIAugCiAMEAogDTAKIA4QCiAPIAogD5AKIAEQGiAEMBogBFAaIAXgGiAGYBogB8AaIAhQGiAJEBogAdAqIAIQKiAEwCogCUAqIA9gKiACcDogBzBaMApQCjALQAowC+AKMAwQCjAMcAowDOAKMA0wCjAPcAowAFAaMAEQGjACkBowAxAaMAZgGjAGoBowBxAaMAfAGjAIUBowCMAaMAvwGjABQCowCUAqMA0gKjAPYCowCdBKQAqQCkAKsApACsAKQAtgCkAMUApADLAKQA2gCkAOkApADtAKQA7gCkAPoApAD7AKQA/gCkAAABpAAIAaQACQGkABUBpAAjAaQAJwGkACsBpABOAaQATwGkAFMBpABcAaQAfgGkAIoBpADLAaQA4AGkAO8BpAD/AaQAGQKkACICpABIAqQAYQKkALQDpADJA6QA7wOkAHgEpQCyAKUAswClAMAApQDGAKUA2wClAAEBpQATAaUAMQGlADQBpQBHAaUAWwGlAG8BpQCOAaUAqQGlAK0BpQAAAqUADgKlAGkDpQDQA6UA5gOmAKgApgCxAKYAsgCmALMApgDGAKYA1QCmAOMApgDqAKYA7ACmABcBpgBRAaYAdQGmAKMBpgC8AaYAGAKmAGwCpgB9AqYA/wKnAK0ApwCuAKcAuACnAOIApwADAacAMAGnAEIBpwBlAacAfQGnAKEBpwCwAacAtgGnADoCpwBXAqcA3gKnADYDpwA5A6cA4AOnAPwDpwAPBKcAPQSnAIEEpwCHBKcAkQSnACYFpwBPBacA2QWnAOMFpwArBqcAVQanAIEGpwA8B6cAnQenAEcIpwCACKcAhAinAG8JpwBVCqgAsQCoALIAqAC1AKgAuQCoALwAqADNAKgA2wCoAPIAqADzAKgAAQGoABcBqAAZAagANAGoADsBqAByAagAdgGoAJkBqADtAagAbAKoAA0DqABWA6gAcAOoAHUEqABHBagAFwmpAKsAqQCwAKkAtgCpAMUAqQDRAKkA1ACpANkAqQDuAKkA9ACpAAIBqQAIAakAHwGpACIBqQAnAakAOQGpAE4BqQB4AakAlQGpAMsBqQDVAakA4AGpAPsBqQD/AakASAKpAFgCqQCMAqkA7wOpAHgEqQABBakAOQWpAE0HqQCUCakAwAmpAAIKqQChCqkA2gqpAPEKqQBgC6kABgyqAMoAqgDVAKoA2QCqAN4AqgDjAKoA5QCqAOYAqgDvAKoA/QCqAAIBqgAKAaoAHAGqAB4BqgA6AaoAXQGqAH8BqgCUAaoAogGqAOYBqgD+AaoACQKqAA8CqgCRAqoAzAKqAAkDqgAhA6oALwOqAFADqgAdBKoALASqADwEqgAqBqoA5AqrAKwAqwDFAKsAywCrANEAqwDaAKsA6QCrAO0AqwD6AKsA+wCrAP4AqwAIAasACQGrABIBqwAfAasAJwGrAE4BqwBTAasAXAGrAH4BqwCKAasAjwGrAMsBqwDgAasA7wGrAPsBqwD/AasAGQKrAGYCqwBtAqsAwgKrAHMDrAC2AKwAxQCsAMsArADRAKwA3wCsAPsArAAAAawACAGsAAkBrAAQAawAEgGsABUBrAAfAawAKwGsAFMBrACKAawA3wGsAPkBrAD7AawAKgOsAKIDrAACBKwANgSsADYFrABZBawAdwWsAPcFrABMBqwAxgetAMQArQDLAK0A0ACtANQArQDaAK0A3wCtAAkBrQAQAa0AEgGtAFgBrQCKAa0AtQGtAMMBrQAzAq0AoQStAMkErQDpBK0A+QStAP0FrQC1Bq0AugatAAkIrQAMCK0ANQmtAFIJrQBhCa0AYgmtAGMJrQAXCq0ATQyuALgArgDfAK4ADwGuABABrgAYAa4AGwGuAEgBrgBLAa4AWQGuAH0BrgCoAa4A0AGuADYCrgCjAq4ApgKuAOkCrgBBBK4ASAWuAEAGrgB0Bq4AggauALEHrgAnCK4AnQuvALMArwC5AK8AvACvAMAArwDDAK8AxgCvAMwArwD5AK8ADQGvABkBrwA7Aa8APgGvAEUBrwBRAa8AVQGvAGEBrwBvAa8AdgGvAEMCsADUALAA5gCwAPQAsAAXAbAAIgGwACUBsAAwAbAAOQGwAFYBsABrAbAAbAGwAJUBsAC9AbAAxQGwANUBsADcAbAAMAKwADcCsAA7ArAAWAKwAIICsACsArAA1QKwANYCsADgArAA7AKwAAEDsAAQA7AAEwOwAEwDsABuA7AA5wOwAAUEsADrBLAAaQWxANgAsQDsALEADAGxADsBsQBNAbEAVQGxAJcBsQCcAbEApQGxAM8BsQBeArEAeAKxAIUCsQAnA7EAKASxANoFsgC0ALIAtQCyALoAsgDTALIA4QCyAOoAsgDyALIADAGyAEMBsgBEAbIARQGyAFQBsgBuAbIAngGyAAoCsgAdArIAIQKyAEwCswC1ALMAvACzAMwAswDhALMA8gCzAPMAswACAbMABgGzAEMBswBEAbMARQGzAFABswBUAbMAbgGzAHYBswCMAbMAoAGzAL8BswDkAbMABwKzAGUCswDQArQAugC0AMYAtAD3ALQA+QC0ACgBtAApAbQAWgG0AGMBtACOAbQApQG0AAMCtAAYArQAsQK1AMAAtQDGALUAGQG1ADEBtQA0AbUAOwG1AEUBtQBJAbUAWwG1AKMBtQDUAbUA6wG1AAACtQANA7UAWQO1AHADtQB1BLUA2wS1AAELtgDLALYA0QC2AN8AtgDpALYA7QC2APoAtgD7ALYAAAG2AAgBtgAJAbYAIwG2ACcBtgBPAbYAUwG2AI8BtgDLAbYA3QG2AOABtgD5AbYA+wG2AP8BtgBtArYAcgK2AJMCtgDCArYA+AK2AMkDtgCNBLYAWAW3ALsAtwDWALcAFAG3AEwBtwBfAbcAegG3AOcBtwDuAbcA8QG3APQBtwD2AbcAbwK3AH4CtwCBArcAnQK3AMECtwDUArcAJQO3ACkDtwAyA7cAYQO3AJ8DtwCgA7cAqAO3AK4DtwDfA7cA9QO3ABoEtwAnBLcAdAS3AJMEtwA0BbcAYAW3AI4FtwCbBbcA5QW3AOgFtwDzBbcAAAa3AE0GtwB+BrcAXAe3AJQHtwClB7cAIQi3AIgItwDmCLcA3Qm3ABQKtwDRC7gA6wC4AAMBuABCAbgASAG4AGUBuAB9AbgAoQG4AK8BuACwAbgAVwK4AIMCuAAUA7gAGQO4AD0EuABBBLgAowS4AAIFuAAiBbgAXQW4AIEFuADUBbgAkQa4AJQGuACVBrgAwQa4AOUGuADsB7gA6Qi4AEcJuAB2CbgAwgq4ANcKuADmCrgAVgy4AFsMuQC+ALkAwQC5AM0AuQDSALkA5AC5APEAuQDyALkA8wC5APkAuQABAbkABQG5ABkBuQA4AbkAOwG5AD8BuQBhAbkAYwG5AHIBuQB1AbkApQG5AKkBuQDIAbkAzwG5ANcBuQDlAbkA6AG5AO0BuQANArkAhwK5AD4DugDkALoA9wC6AAYBugAoAboAWgG6AGoBugCOAboAngG6AAMCugC7AroAcQa7ANYAuwDXALsA5wC7AOsAuwD8ALsAFAG7AEoBuwBMAbsAXwG7AGgBuwB6AbsA4wG7AOcBuwDuAbsA8QG7APQBuwAXArsAbwK7AHkCuwCBArsAnQK7AMECuwDUArsAKQO7ADIDuwBvA7sAnwO7AK4DuwD1A7sAkwS8AMAAvADBALwAzQC8ANsAvADxALwA+QC8AAEBvAA4AbwAPwG8AEkBvABVAbwAYAG8AGEBvABuAbwApQG8ALwBvADIAbwA1wG8AOUBvADtAbwAAAK8ABgCvACaArwAqgK8AN0CvAAXA7wAGgO8AEoDvAB1BrwAzAa9AMkAvQAdAb0AmAG9ALkBvQC6Ab0A+AG9AAICvQAFAr0AEAK9ADwCvQBGAr0AVAK9AHcCvQCSAr0AvgK9AMYCvQDIAr0A0wK9AOUCvQD3Ar0AHQO9AB4DvQAgA70ANwO9ADoDvQA9A70AhAO9ANYDvQDbA70A/QO9AEkEvQBaBL0AXwS9AGwEvQCZBL0AnwS9AKoEvQAnBb0AfAW9AIoFvQCLBb0AqQW9AOoFvQAACL0AYwi9AMwIvQD/Cb0ApQu+AMEAvgD3AL4ABQG+ACkBvgAxAb4AZgG+AGoBvgBxAb4AhQG+AI4CvgCUAr4A9gK+ABwDvwDIAL8A3QC/AOAAvwD2AL8A+AC/AAsBvwAWAb8AGAG/ABoBvwAyAb8AbQG/AHsBvwCCAb8AmAG/AJ0BvwCxAb8AswG/ALoBvwDYAb8A+AG/AAUCvwBOAr8AnwK/AK0CvwADA78AmwO/AKwDvwBXBL8A5wS/APcEwADhAMAADQHAAEQBwABHAcAAUAHAAFEBwABUAcAAXgHAAG4BwAB2AcAAjAHAAKABwACjAcAA2gHAAOQBwAAHAsAAHALAAMsCwQDNAMEAzgDBAAEBwQAFAcEAMQHBAEkBwQBxAcEAkQHBAMIEwQD8BcEAfQnCAMcAwgDPAMIAIAHCAEoBwgBnAcIAbQHCAIQBwgCJAcIAqgHCANsBwgAbAsIAMQLCAFsCwgCZAsIA8QLCAAoDwgBxA8IAvQPCAAoEwgAbBMIARwTCAFkEwgC1BMIA3gTCAGkJwgBsCcIAOQrCACsLwwDMAMMA0gDDAOEAwwDxAMMA8wDDAA0BwwAdAcMAPgHDAE0BwwBQAcMAYwHDAMQBwwAkAsMAuQLDAMoCwwBXA8MApQPDAN0DwwAGBMMAXQTDAAsFwwAlBcMAewXDAOcLxADQAMQA4gDEAPsAxAD9AMQA/gDEAAABxAAwAcQAWAHEAGkBxABwAcQAwgHEAMMBxAAzAsQAXgPEAPYDxABnBMQAkgXEAOcFxADyBsQAQQjEALgIxADeCMQAUAnEAPQJxAApCsQA7ArEABcLxAAqC8QAXAvEAGQLxACiC8QAxwvEAPALxAAjDMQAOQzFAMsAxQDRAMUA2gDFAOkAxQDtAMUA7gDFAPoAxQD7AMUAFQHFACcBxQArAcUAMAHFAE4BxQBPAcUAXAHFAH4BxQDgAcUA7wHFAPoBxQAZAsUARwLFAKcCxQCHA8UAPwTFALwExQD/BMUAAQfFAA8IxgDMAMYA0gDGAD8BxgBEAcYARQHGAEcBxgBNAcYAUQHGAG8BxgByAcYAoAHGANcBxgDlAcYAHALGAC4CxgDAAsYAywLGANACxgDzAsYAwgPGAHwExgAPBccAyQDHAM4AxwDPAMcA5wDHAOsAxwALAccALAHHAEoBxwBXAccAhAHHAMYBxwAbAsgAyQDIAN0AyADgAMgA9gDIAPgAyAALAcgAGgHIACQByABtAcgAswHIALoByADYAcgARALIAK0CyABXBMgAjQjIANEJyQDdAMkA9gDJAPgAyQALAckAKgHJADIByQBGAckAZwHJAG0ByQC5AckA2QHJAPMByQBEAskARgLJAKkCyQCWCMoA1QDKAN4AygDjAMoA5QDKAOYAygDvAMoA9QDKAP0AygACAcoACgHKABwBygAeAcoAogHKALsBygDhAcoA5gHKAA8CygCLAsoAxQLKAMwCygAhA8oAJAPKAHsDygDGA8oAJATKAGUEygAVBcoAuAXKANUFygAEBssA0QDLANoAywDpAMsA7QDLAO4AywD6AMsA/gDLAAkBywAVAcsAIwHLAE8BywBTAcsAigHLAN0BywDfAcsA6gHLAPoBywBVAssAcgLLAFEDzAANAcwAGQHMADsBzAA+AcwAPwHMAEcBzABNAcwAVQHMAHIBzADPAcwAeALMALkCzADKAswAQgPMAFcDzADEA8wAAQTMAEEFzQDkAM0A7ADNAPMAzQD5AM0ABgHNADgBzQBhAc0AYwHNAIEBzQCaAc0AnAHNAJ4BzQC/Ac0A1AHNAA0CzQAUAs0AHALNACECzQBBAs0AewLNAN0CzQAXA80APgPNAPgDzQDKBM0A2AjOANsAzgAFAc4AMQHOAGYBzgBxAc4AhQHOAIgBzgAcA84AWwTOAJkHzgBQCs4AZQzPAOcAzwDrAM8AJgHPAEMBzwB0Ac8AqwHPAMoBzwDRAc8A8gHPAA4CzwBAAs8AXQPPANwDzwASBM8A3AXPAHgGzwCmCM8AJwnPAGgJzwABCs8APwrPAEcKzwAPC88ASAvPALMLzwDyC88A+gvPAFAM0ADaANAA3wDQAP4A0AAJAdAAEAHQABIB0ABYAdAAigHQALUB0ADDAdAAIALQADMC0ACqA9AAyQTQAOkE0AD5BNAA/QXQALUG0AC6BtAA+QbQAAwI0AA1CdAAUgnQAGEJ0ABjCdAAUQrRAOkA0QDtANEA7gDRAPoA0QD7ANEA/gDRAAgB0QASAdEAFQHRACcB0QBOAdEAUwHRAFwB0QDLAdEA3QHRAOoB0QD5AdEA+wHRAP8B0QBtAtEAkwLRAJID0gDbANIA6gDSAPMA0gANAdIAGQHSAEcB0gBNAdIAVQHSAGAB0gC8AdIAuQLSAAcD0gBCA9MA2ADTANsA0wBVAdMAcQHTAKAB0wC4AtMAQwPTAE0D0wDHA9MAQwTTAGQE0wD9BNMACgXTABgF0wBQBdMA9wbUANkA1AD0ANQAIgHUADkB1AB4AdQAlQHUAKcB1AC+AdQADALUAOwC1ACYA9QA9wPUAMUE1ADZBNQAAAXUAEAF1ABdBtQArgbUALkG1ADMB9QATAjUAOcI1QDZANUA3ADVAN4A1QDjANUA5gDVAOoA1QD1ANUAJQHVAEAB1QB3AdUAtwHVALsB1QBKAtUAEQPVAFMD1QCMA9YA5wDWABQB1gBMAdYAXwHWAGgB1gB6AdYA4wHWAOcB1gDuAdYA8QHWAPQB1gD2AdYAbwLWAIEC1gCdAtYAwQLWANQC1gAlA9YAKQPWADID1gBcA9YAbwPWAKAD1gCuA9YA9QPWABoE1gAnBNYAcATWAHQE1gCkBNYAaAXWAMgF1gCvBtYAuwbWAIQH1gCfCNYAxQjXAOsA1wAUAdcAXwHXAHoB1wBvAtcAeQLXAJUC1wC8AtcAXwPXAIoD1wC6A9cA5APXABUE1wCtBNcABwXXAHkF1wCRBdcAvgXXANYF1wAWBtcANAbXAJYG1wAyCNcAeAjXAIEI1wDXCNcA+QjXAAIJ1wBNCdcAZAnXADYK1wA9CtcAcgrXAL0K1wCZC9cAoAvXAKYL1wC9C9cAwAvXANgL1wDdC9cAKQzYANkA2ADeANgA9ADYAKAB2AC3AdgAKQLYAEoC2AC4AtgAQwPYAE0D2ADHA9gA6wPYAGQE2AD9BNgACgXYABgF2ABQBdgAkwXYAM0F2AAKBtgADgbYAFEG2ABfBtgAeQbYAIcG2AA/B9gASgfYAHEH2AAUCNgAKwrYAAsM2QDjANkA6gDZAPQA2QAKAdkAJQHZAC8B2QA5AdkAtwHZACkC2QARA9kATwPZAFYF2gDpANoA7QDaAPoA2gD7ANoA/gDaAAkB2gAVAdoAJwHaACsB2gBPAdoAWAHaAFwB2gB+AdoAigHaAN0B2gDvAdoAIALaADMC2gCnAtoAAQfbAPIA2wDzANsABgHbADsB2wBDAdsAWwHbAF4B2wBgAdsAmgLbAMoC2wDdAtsA6wLcAC4B3ABAAdwAgwHcAJ8B3ACkAdwAtAHcAAQC3AARAtwAFgLcABcC3ABwAtwAIwPcAFMD3AC7A9wACQbcAH8H3ACSB9wA3QjcAPII3ADzCNwAzgrcANQK3AC2C90A9gDdABYB3QAYAd0AMgHdAEYB3QB7Ad0AggHdAAsI3QDrC94A4wDeAPUA3gACAd4ACgHeAB4B3gAhAd4AfwHeAIYB3gCIAd4AuwHeACgC3gA4At4AiwLeAK8C3gDFAt4ATQPeAGQD3gBsA94AxgPeAEYE3gBeBN4AFQXeAKAG3gBUCd8ADwHfABAB3wASAd8AIwHfADwB3wDQAd8ANgLfAE8C3wClAt8AqwLfAM4C3wDbAt8AZQPfAKED3wCkA98A7QPfAPoD3wBFBN8AbQTfAJUE3wDDBd8AhAbgAPYA4AAYAeAAMgHgAEsB4ABZAeAAewHgAE4C4AB2AuAAWAPgAJsD4QAMAeEAMQHhAD4B4QBNAeEAUQHhAGIB4QBtA+EAXgXiAAMB4gA1AeIAQQHiAGUB4gBwAeIAjQHiALYB4gABAuIAOQLiAFIC4gDRAuIA6ALiACID4gBqA+IA+wPiAA8E4gD5BeIA2wbiAHsH4gBfCOIAkQjiAJgI4gA8CeIAWgzjAOUA4wDmAOMA9QDjAP0A4wACAeMACgHjAB4B4wB3AeMAhgHjAKIB4wDmAeMACQLjAA8C4wBKAuMAzALjABED4wAhA+QA9wDkAPkA5AABAeQABQHkAAYB5AAoAeQAWgHkAGoB5ACOAeQA7QHkAPcB5AADAuQAqgLkALEC5QDmAOUA7wDlAP0A5QAKAeUAHAHlAF0B5QCiAeUADwLlAB8D5QDwA+UAjAXlABoG5QDtB+UAHwjlANsK5gDsAOYAOgHmAF0B5gB1AeYAhgHmAKcB5gC8AeYAvgHmANwB5gDeAeYA/gHmABoC5gAnAuYAKQLmADAC5gA6AuYAOwLmAGwC5gB9AuYAkQLmAJsE5wDrAOcAJgHnAF8B5wB6AecA0QHnAO4B5wBvAucAeQLnAIkC5wCVAucAvALnADsD5wBfA+cAigPnALoD5wCtBOcAkQXnABYG5wA0BugAGAHoABoB6AAzAegANwHoAEsB6ABZAegAmwHoAJ0B6ACsAegAMQLoAFAC6ACYAugAwwLoANwC6AAOA+gAKAPoAGMD6AB3A+gAkQPoAOMD6AD+A+gADgToACsE6AB/BOgAqQToAL4E6ADyBOgAigbpAO0A6QDuAOkA+gDpAAAB6QASAekAFQHpAB8B6QAnAekAKwHpAE4B6QBPAekAXAHpAH4B6QDqAekAIgLpALsF6gD0AOoAFwHqACIB6gAlAeoAeAHqAL4B6gDiAeoAjALqAM0C6gAHA+oATgTrAEwB6wB5AesA0QHrAHkC6wCVAusAvALrAF8D6wDTA+sAcQTrAKIE6wCmBOsA3ATrAO8E6wD0BOsARAXrAM4F6wDJBusANgfrABcI6wDwCOsAvAnsAFUB7AB2AewAjwLsACcD7QDuAO0A+wDtAAAB7QAVAe0AHwHtACsB7QBPAe0AfgHtAN8B7QD7Ae0AGQLtAEcC7QBWAu0AYQLtAGQC7QBmAu0AywPuAPsA7gAIAe4ACQHuACcB7gArAe4ATgHuAFMB7gBcAe4AigHuAI8B7gAqA+4AcwPuACkF7wD9AO8ADgHvAGQB7wCiAe8A5gHvAP4B7wAPAu8AcQLvAH8C7wCbAu8AzALvAAkD7wBQA+8AZgPvAHgD7wCQA+8A2QPvAPED7wD6B+8AxQrvAFgL7wBIDPAA+wDwAAAB8AAIAfAAKwHwAMsB8ADqAfAA/wHwAD4C8ABVAvAAZALwAJMC8ADCAvAA1gLwAP0C8AArA/AAhwPwAJID8ACcA/AAtAPwAMkD8AA/BPAAdgTwAAYF8AAhBfAAMQXwAFkF8ACZBfAAyQXwADsG8ABPBvAABAfwAHYK8QDyAPEA8wDxAAYB8QANAfEAEQHxAB0B8QA4AfEAgQHxAEkC8QDAAvEACwXxAM4H8gABAfIAGQHyADEB8gBbAfIAqQHyAOsB8gCaAvIAGAPyAJMD8wABAfMABgHzABkB8wA7AfMAPwHzAGMB8wByAfMAdgHzAKUB8wAAAvMAZQL0ACIB9ABWAfQAeAH0AN4B9AAMAvQAGgL0ACkC9AAwAvQAjAL0AK8C9ACyA/QAegT1AB4B9QAhAfUAOQH1AH8B9QAoAvUAKQL1ADgC9QBoAvUArwL1AFQD9QBsA/UAdAP1AM8D9QA8BPUARgT1AF4E9QDtBPUAHwX1ADcF9QBWBfUAfgX1ALYF9QBbBvUAQAf1ALwI9QAHCfUAewn1AMkJ9QCVCvYAMgH2AEYB9gB7AfYARQP3AAEB9wAFAfcABgH3ACgB9wBaAfcAagH3AHEB9wCOAfcAAwL3AHEG9wCxBvgACwH4ABYB+AAkAfgAMgH4AGcB+ABEAvkAAQH5AAYB+QAoAfkAWgH5AGEB+QBqAfkAjgH5ANQB+QDtAfkAAwL5ABcD+QBRBPkAnAT5AGUF+gD7APoAAAH6ABUB+gArAfoATwH6AH4B+gD5AfoAIgL6AGQC+gBmAvoAkwL6AKcC+gA8A/oAggP7AAAB+wAIAfsACQH7AB8B+wArAfsATwH7AFMB+wDPAvsACwP8ACYB/ACTAfwAuAH8APAB/AAtAvwAPQL8AF8C/ABrAvwAMQT8AJMG/ADLBvwA0gb8AOEG/ACQB/wAkwf8AIMI/AAuCfwAMgn8AGYJ/AAhC/wATgv8APUL/QAOAf0AHAH9AF0B/QBkAf0AogH9AOYB/QD+Af0ADwL9AFwC/QB/Av0AmwL9AHgD/QCQA/0A8AP9AC8F/QCMBf0AHwj+AAAB/gAJAf4AEAH+ABIB/gAVAf4AaQH+AIoB/gC1Af4A3wH+AO8B/gBAA/4AaAP+AI0E/wAmAf8AiQH/AKoB/wDOAf8A0wH/AMcC/wDpA/8ABAT/ABsE/wAEBf8AswX/AB8G/wBmB/8ArAf/ABMI/wCtCP8A4wn/ABAL/wDMC/8A7wsAAQkBAAEfAQABIwEAAU8BAAFTAQABXAEAAX4BAAGKAQABRwIAAcoDAQEGAQEBOAEBAYEBAQGeAQEBDQIBARQCAQEqAgEBuwIBAesCAQEVAwEBFwMBAXUGAgEKAQIBHgECAQkCAgEpAgIBIQMCAWQDAgF0AwIBswQCAeQEAgEfBQIBogcCAYQKAgHcCgMBMAEDAUEBAwFCAQMBZAEDAWUBAwG2AQMB0QIDATYDAwE5AwMB4AMDAfwDAwEPBAMBVQYDAVkGAwFQBwMBggcDAdUHAwEFCQMBfAkDAUsKAwF/CgMBCgsDAYQLAwGLDAQBNgEEAUoBBAGmAQQBKwIEATUCBAGwAgQBYAMEAdsFBAEGBwQBtwcEAeAHBAHvBwQBoQgEAbkIBAHgCAQB5AgEAT8JBAFWCgQBJgwFARMBBQGaAQUBDQIFAQ4CBQEqAgUB1wIFAf8DBgEZAQYBOAEGATsBBgFhAQYBdQEGAZwBBgGeAQYBvAEGAcgBBgHoAQYBGAIGAYcCBwEdAQcBcwEHAZABBwGsAQcB/QEHAQsCBwG0AgcBLAMHAS4DBwF9AwcBzQMHAdIEBwHUBAcBpAUHAawFBwGtBQcBGAcHAZsJBwGcCQcBoQkHAa8JCAEfAQgBTgEIAVMBCAHLAQgBwgIIAdYCCAH9AggBcwMIASEFCAFvBQgBmQUIAQQHCAHWBwgBcAwJARIBCQEVAQkBPAEJAfoBCQEpBQkBPQUJAVUFCgEcAQoBHgEKAToBCgEJAgoBZAMKAXQDCgEsBAoBswQKAeQECgH4BQoBKgYKAcUGCgG4BwoBiggKAScLCgGUCwsBKgELATIBCwFnAQwBLwEMATEBDAE0AQwBSQEMAVUBDAFgAQwBYgEMAW0DDAFeBQ0BHQENAS8BDQE+AQ0BTQENAVABDQFjAQ0BxAENAUkCDQFXAw0BlAMNAaUDDQHCAw0BXQQNAQsFDQHTBg4BHAEOAToBDgFYAQ4B/gEOAXECDgF/Ag4BkQIOAVADDgFmAw4BeAMOAbwDDgHZAw4BLwQOAW8EDgFyBA4BmAQOAZoEDgH8BA4BLgUOAS8FDgHCBQ4BQQYOAUQGDgHEBw4B3wsPARABDwESAQ8BPAEPAZYBDwHQAQ8BNgIPAc4CDwH8Ag8BBgMPASYDDwFoAw8BdQMPAe0DDwEqBA8BNAQPAUAEDwFFBA8BbQQPASMFDwFiBg8BhAYPAd4HDwGVCA8BEAkPAXIJEAESARABIwEQATwBEAGWARAB0AEQATYCEAHOAhABBgMQAaEDEAGkAxABbQQQASMFEAHoBxABlQgQAUUJEQEoAREBRAERAUkBEQFQAREBagERAW4BEQHrAREBaQIRAY4CEQHLAhEBTwQRAWIEEQHYCREBVAoSASMBEgE8ARIBUgESAcMBEgHQARIB+QESATcCEgFPAhIB2wISAVUDEwGaARMBDgITAf8DEwHIBBQBTAEUAV8BFAFoARQBegEUAeMBFAHnARQB7gEUAfEBFAH0ARQB9gEUAYECFAGdAhQB1AIUASUDFAEpAxQBbwMUAaADFAHfAxQBcAQUAaQEFAH2BBQBjgUUAZUFFAHvBRQBOgYUASEIFAGXCBUBJwEVAU8BFQFTARUBXAEVAX4BFQGPARUB3QEVAfkBFgEqARYBMgEWAVcBFgFEAhcBJQEXATkBFwFWARcBdgEXAZUBFwHVARcB4gEXAQwCFwHVAhcB4QIXAfQCFwETAxcB5wMXATAEFwFLBRcB/QgYASQBGAEtARgBggEYAZgBGAGdARgBqAEYARICGAExAhgBagIYAXYCGAGjAhgBpgIYAckCGAHpAhgB9QIYAbgGGQE/ARkBRQEZAWABGQFyARkBgQEZAdQBGQHXARkBQQIZAa4CGQHrAhoBMgEaATMBGgF7ARoBTgIaAdwCGgGbAxsBkgEbAewBGwEvAhsBWQIbAXUCGwEzAxsBNQMbAYsDGwGwBBsBxgQbAfEEGwFKBRsBugUbAVwGGwGXBxsBwgcbAR4JGwEoCRsBygkbAWYKGwGeChsBtQobAdoLGwFGDBwBOgEcAVgBHAGRAhwBmgQcAbQFHAH7CBwBIgkcARUKHAFBChwB0godAT4BHQFJAx4BCQIeAWQDHgF0Ax4BswQeAeQEHgH4BR4BxQYfAScBHwErAR8BTgEfAVMBHwFcAR8BjwEfAcsBHwH/AR8BIgIfAXcFHwGMDCABSgEgAYQBIAHJASABygEgAdMBIAHbASABWgIgAVsCIAHxAiABvQMgAcADIAEKBCABGwQgAVkEIAG1BCAB3gQgAQgJIAFsCiEBfwEhASgCIQE4AiEBaAIhAa8CIQFUAyEBbAMhAc8DIQEABCEBPAQhAUYEIQFeBCEBngQhAe0EIQE4BSEBtgUhAVsGIQGgBiEBQAchAaMIIQG8CCEBBwkhAXsJIQHNCSEB+wkhARMKIQGwCiEB4wohAYsLIQHZCyEBawwiAZUBIgEMAiIBMAIiAewCIgGYAyIBxQQiAdkEIgEABSIBQAUiAV0GIgGuBiIBuQYiAfAGIgHMByIB5wgjASsBIwFTASMBTwIjAY0EIwH1BCMBgAUjAQIIIwFNCCMBWggjAQMJIwFbCSMB+AojAVwMJAEqASQBQgIkAccCJQFWASUBmQElAb4BJQHcASUB4gElAQwCJQEaAiUBJwIlATACJQE7AiUB4QIlAfACJQEwBCUBrwQmATYBJgFKASYBeQEmAc4BJgFAAiYBmQImAf4CJgE7AyYBvgMmAR8EJgH6BCYB6wUmAXgKJwFOAScB+wEnASwCJwEBBScBMAUnATEFJwE7BicBtQcoASkBKAE4ASgBngEoAcgBKAGxAigBFwMoAT4DKAFtBSkBNAEpAVoBKQFmASkBjgEpAQMCKQFpAikBbgIqAUYBKgFnASoB2AEqARUCKgFEAioB5gIqAUUDKgHyAysBTwErAbUBKwHdASsBPgIrAXICKwH4AiwBVwEsAXMBLAEbAiwBYwIsAbICLAG3AiwBCgMsATsDLAHOAywBHwQsAc4ELAGiBSwBpAUsARUGLAEmBywBJwcsATQHLAGKCSwBogktAbkBLQFnAi0BcwItAZICLQHGAi0ByAItAdMCLQHYAi0B6QItAfUCLQH3Ai0BHgMtASADLQFrAy0BhAMtAY0DLQGXAy0BsQMtAbkDLQFJBC0BXwQtAaoELQH+BC0BKwUtAU0FLQElBi0BuAYtAcIGLQEmCS0BcQsuAUABLgGfAS4BpAEuAbQBLgEOAi4BEQIuATICLgE0Ai4BcAIuARIDLgE/Ay4BiAMuAZcELgGtBy4BuQkvAbcBLwEjAi8BMAMvAXUFLwF6BzABaQEwAcIBMAHfAjABkgUwAV4JMQFmATEBcQExAXwBMQGFATEBiAExAZEBMQG/ATEBSwIxAfYCMQEVAzEBWQMyAQYGMgEICDIBCwgyAY0IMwE3ATMBmwEzAawBMwFQAjMBvQIzAcMCMwHcAjMBDgMzASgDMwFjAzMBdwMzAYADMwGRAzMB4wMzAf4DMwEOBDMBPgQzAZQEMwGnBDMBuwQzAb4ENAFFATQBXgE0AWsBNAF8ATQBcAM0AdADNQFCATUBUgE1AX0BNQHSATUB+wI1AQgDNQGtAzUBuAM1AYMENQEWBTUBkAU1AZoFNQHgBTUB9QU1ASkGNQEsBjUBYwY1AYkGNQGyBjUB2QY1AdwGNQH0BjUBMAo1ATMLNQFXDDYBeQE2AaYBNgHRATYB6QE2AfIBNgElAjYBKwI2ATUCNgGwAjYB2QI2AWADNwGbATcBrAE3AVACNwG9AjcBwwI3AQ4DNwEoAzcBgAM3AZEDNwGwAzcB4wM3Af4DNwEOBDcBHgQ3AT4ENwF/BDcBlAQ3AacENwG+BDcB1QQ3AfIENwH7BDcBsgU3AaQHNwFCCTcBWAk4ATsBOAFNATgBVQE4AVoBOAGlATgBzwE4AeUBOAGxAjgBuwI4AVEEOAFlBTkBVgE5AWwBOQGVATkBmQE5AacBOQG+ATkB3gE5AeIBOQEaAjkBJwI5ASkCOQEwAjkBOwI5AYICOQHhAjkBsgM5AagEOgEsAjoBLwQ6AZoEOgHwCToB9wk6AfoJOgEQCjoBTQo6Ad0KOgGWCzoBFww7AWMBOwFyATsBdgE7AYEBOwGcATsB1wE7AUsCOwHrAjsBbQM8AYoBPAGWATwBNgI8AaUCPAGrAjwBzgI8AfwCPAEGAzwBZQM8AWgDPAF1AzwBoQM8AaQDPAH6AzwBJQQ8ATQEPAGFBjwBMAw9AbkBPQG6AT0BAgI9ARACPQEeAj0BPAI9AVQCPQF3Aj0BkgI9AcYCPQHIAj0B0wI9AdgCPQHlAj0B9wI9AR0DPQEeAz0BIAM9ATcDPQE9Az0B2wM9AVoEPQFsBD0BmQQ9AaoEPQG3BD0BJwU9AYoFPQGLBT0BqQU9AWMIPgFNAT4BYAE+AcQBPgEkAj4BuQI+AVcDPgGUAz4BpQM+Ad0DPgGFBD4BigQ+AbQEPgGlBj4BxAY/AUcBPwFNAT8BbwE/AXIBPwGpAT8BQgNAAYMBQAGfAUABtAFAARcCQAEyAkABXwJAAXACQAG7A0ABkwhAAeoKQAFpC0ABEwxAARgMQQHAAUEBwgFBAToCQQFTAkEBdAJBAaMDQQEYBEEBTQRBAaUEQQHDBEEBVwVBAXQFQQFqBkEBewZBAVgIQQEJC0IBZQFCAbYBQgHQAUIBVwJCAd4CQgECA0IBNgNCAbgDQgEmBUIBxwVCAcoFQgHxBUIBIwZCASgGQgE9BkIBzwdCAVsIQgG9CEIBwwlCAZkKQgFZDEMBWwFDAQgCRAFHAUQBjAFEAaMBRAHNAUQBJgJEAUMCRAFCA0QBZwNEASoFRQFbAUUB1AFFAUsGSAEUA0gBGQNIAYkDSAEUBEgBqwRIAd0ESAEoBUgBTgVIAVoFSAHBBUgBLgZIAXwGSAHDBkgB2gZIAd4GSAHoBkgBBQdIAWcHSAHbB0gB8QdIARcISAFDCEgBjwhIAaoISAH+CEgBBglJAVQBSQGgAUkBvwFJAfMCSQHgBkoBhAFKAaoBSgHKAUoB0wFKAVoCSgFbAkoBmQJKAb4DSwGbAUsBnQFLAagBSwESAksBHwJLATECSwFCAksBagJLAaMCSwGmAkwBaAFMAXoBTAHuAUwB9AFMAfYBTAHUAkwBKQNMATIDTAGgA0wBrgNMAd8DTAH1A0wBpARMAZUFTAHvBUwBhAdMAfIHTAFeCEwBCwtMAYMLTQFjAU0B1wFNAcIDTQEBBE4BUwFOAcsBTgHgAU4B+gFOASwCTgEwBU4BbwVPAX4BTwHqAU8BSAJPAVYCTwHPAk8BnQNPAY4ETwEBB1AB5AFQAaQCUAFnA1ABpQNQAYAEUAG4BFABKgVQAc4HUAGUCFABcAlRAVQBUQFeAVEBBwJRARwCUgHyAlIBQANSAU4DUgFVA1IBpQRSAa4EUgHgBFIBsQVSAQEGUgEeBlIBjQdSAb4HUgFoCFIBnAhSAc0IUgHRCFIBKglSATMJUgFcCVIBIQpSAakKUwGPAVMBNgRTAVgFVAGjAVQB6gJVAWMBVQGcAVUBvAFVAegBVQEYAlUBhwJVAWYEVQGEBVUBxAhWAWwBVgGVAVYBvQFWAcUBVgHVAVYB4gFWAVgCVgGsAlYB1gJWAeACVgETA1YBBQRWARwEVgGJBVYBqApXAc4BVwHTAVcB/gJYAWkBWAEzAlgBXgNYASAFWAGFBVgBjAZYAZsGWAFPB1gBPAhYAR8JWAFKCVgB/QpZAZ0BWQGoAVkBCwJZARICWQExAlkBagJZAXYCWQG5BVoBYQFaAZ4BWgHIAVoB9wFaAZ4DWgFtBVsBawFbAXwBWwGRAVwBGQJcAQQDXAGCBV0BogFdAQ8CXQHwA10BGgZdAcgHXQHuB10BNwhdATgIXgF8AV4BowFeAesBXwFoAV8BegFfAfYBXwFvAl8BeQJfAWEDXwGfA18BqANfAZMEXwE0BV8BYAVfAZsFXwEMBl8BHQZfAb4GXwEkCV8BiQtgAd8IYAFLCWABOgxhAXIBYQGlAWEB1AFhAeUBYQHtAWEBAwJhAaoCYQGxAmEBuwJhAVEEYQGcBGEBZQVhAbEGYgGBAWIBnAFiAQoCYgFBAmIBXgJiAW0DYgFeBWIBEQpjAbwBYwF4AmMBBwNjAUIDZAGTAWQBrgFkAU0CZAFcAmQBHwNkAcoLZAGNDGUBtgFlAVcCZQE2A2UB4ANlAeMEZQFPBWUBVQZlAYQIZQEeCmUBNwplAeAKZQF6C2UBmAtlAa0LZQFkDGYBcQFmAb8BZgGOAmYBWQNmAU8EZgGgBGYB8wRmAfYFZgFiB2cBiQFoAXoBaAHnAWgB9gFoAW8CaAGBAmgBnQJoAcECaAElA2gBKQNoAWEDaAGfA2gBoANoAagDaAHfA2gBGgRoAZMEaAE0BWgB8wVoAU0GaAGlB2gB5ghpAd8CaQGqA2kB9gNpAWcEaQGSBWkBuAhpAd4IaQGXCmkBtAtrAa0BawG7AWsB2gFrAesBbAGVAWwBvQFsAcUBbAE3AmwBWAJsAdYCbAHgAmwBAQNsAQUEbAHYBGwB6wRsARIFbAFVCWwB/gpsAW4LbAE1DG0BBARvAXIBbwGlAW8BoARwAY0BcAHCAXABAQJwATkCcAE6AnABUgJwAXQCcAGoAnABugJwAdECcAHoAnABIgNwAYYDcAH7A3ABEARwAcEEcAFjBXAB4whxAXwBcQGFAXEBvwFxAUsCcgGpAXMBkAFzAcYBcwH9AXMBYgJzAWMCcwHiAnMBzgNzAdMEcwGiBXQBygF0AQoDdAFdA3QBtgN0Ad4DdAEuBHQBeAZ0ASMIdQGOAXUB4gF1AYICdgHUAXYBJAZ3AYYBdwHhAXcBUQJ3AYsCdwHnAncBGwN3ASQEdwEcBXcBJAV3AcEJdwHrCXgBtwF4AQwCeAFKAngB8AJ4AQcDeAFOBHkB0QF5AekBeQHyAXkBDwZ5Aa8HeQFvCHkBwAh5AUEJeQF/CXkBawp5ATQLeQEoDHoB9gF6AW8CegF5AnoBgQJ6AcECegFhA3oBnwN6AagDegGbBXoB5QV6AfMFegGbB3oBiwp7AYIBewGYAXsBsQF7AfgBewEFAnsBTgJ7AXMCewFYA3sBmwN7AawDewHSA3sB5wR7AQYGfAGAAX0BoQF9Aa8BfQHSAX0BgwJ9ARQDfQFBBH0BgQV9AdgGfQHmBn0B6gZ9Af8GfQGxB30BOQh9AWEIfQHNC34BSAJ+AWQCfwEoAn8BOAJ/AWgCfwGvAn8BVAN/AWwDfwHPA38BAAR/AZ4EfwHtBH8BOAV/AX4FfwG2BX8BbAeAAbsBgAGNAoAB0gKAAXYFgAHiBoABSweAAVwIgAElCYABgwqAAR0LgQHPAYEB7QGBAUECgQFuAoEBygKCATMKggEDC4MBtAGDARcCgwF6AoMBDwODASMDgwFTA4MBCQaDAX8HgwGSB4MB3QiDAfIIgwHzCIMBqwqDAbcKgwHoC4MBdwyEAckBhAHTAYQBGwKEAVsChAGIAoQB8QKEAb0DhAHAA4QBCgSEARsEhAG5BIQB3gSFAY4ChQFZA4UBAwWGAXoChgHnAoYBUgOGAVMDhgFqBYYBXAqGAWIKhgFADIcBYgKHAcgChwHlAocB5gKHAe0ChwFsBIcBmQSHAScFhwGpBYcBaQaIAZcCiAF/A4gB1wOIAe4DiAEMBIgBFAWIARoKiQEVAokBnwKJAQQEiQEEBYoBjgSKASkFigE9BYoBVQWMAeQBjAEmAowBjgKMAdACjAHzAowBHAOMAVsDjAE+B40BOQKNAVICjQGoAo0BugKNAdECjQHvAo0BIASNAYYEjQHBBI0BYwWNAdsGjQHnBo0BcweNAfYHjQE2CI0BDAqNASMLjQGkC44B9wGQAWACkAG1ApABLAOQAS0DkAEuA5ABOQSQAdMEkAGvBZABEAeQASIHkAElB5ABKAeQAZEJkQFZA5EBEQaRAfsGkgFxBZIBCAaSAS8GkgFWBpIBWgaSAWYGkgFnBpIBogaSAcoGkgH1BpIBsgeSAdAHkgFCCJIBkgiSAa4IkgG2CJIB4QiSAXQJkgH1CpIB+wqSAaoLkwEtApMBTQKTAV8CkwFHA5MBCASTAQUFkwFRBZMBZAWTAdEFkwEmBpMBAgeTAfwHkwEFCJMBPwiTAV0JlAHMAZQBBAKUAT0ClAGhApQBxAKUAS8DlAGaA5QBqQOUAREElAFUBZQBWgeUAaAKlAFZC5UBpwGVATsClQFFApUBWAKVAYIClQH0ApYBNgKWAaUClgGrApYBzgKWAWUDlgGkA5YB7QOWAfoDlgFABJYBRQSWAZUElgEjBZYBGQaWAVIGlgFeB5YB3geWAaQIlwGcAZcB9wGXAQoClwFeApcBhQKZAb4BmQHVAZkB4QKZAfQCmQGyBJoBDgKbAZ0BmwHcApsBkQOcAaUBnAHPAZwBeAKdAZ8CnwGkAZ8BtAGfARECnwEWAp8BFwKfATICnwFwAp8BPwOfAbsDnwGAB6EBsAGhAVcCoQE9BKEBowShAQIFoQEiBaEBXQWhAdQFoQGUBqEBlQahAcEGoQHlBqEBHAihAekIoQGaCqIB5gGiAQ8CogF/AqIB0AmjAeQBowFRDKQBtAGkAbgBpAEWAqQBFwKkAWsCpAF6AqQBfAKkARYDpAEjA6QB4QSkASIGpAGpCKUBvAGlAZQCpgE1AqYBsAKmAdkCpgFgA6YB4wemATQJpwHVAacB3gGnAeIBpwE7AqcBWAKnAfQCpwGDA6cB5wOnARwEqAGjAqgBpgKoAUAGqAF0BqgBggaoAZwKqAFTC6kBBwKpARwCqQHAAqkBfASqAdMBqgEbAqoBWgKqAXEDqgGzBaoBHAaqAZEHqgGBCasByQGrAcoBqwHTAasBQAKrAYgCqwFIA6sBlgOrAbYDqwHAA6sBtgSrAbkErAHcAq0BlAKtAVoDrgFcAq4BxAKuAZoDrgEpBK4BVASuAVsFrgGYBa4BxAWuAdAGrgHWBq4B3wauAecHrgGMCK4BmQivAdIBrwHaAq8BFAOvAZIErwG6BK8B8ASvATkGrwFyBq8B7wavAcMHrwFtCK8BcgivAdMIrwEvCa8BVwqvAQwMrwFPDLABPQSwAaMEsAECBbABIgWwAV0FsAHUBbABlAawAZUGsAHBBrAB5QawAewHsAEcCLABRwmwAXYJsAESDLABYwyxAccCtAERArQBFgK0ARcCtAEyArQBawK0AQ8DtAEWA7QBIwO0AYkHtQHDAbUByQS1AekEtQH5BLUB/QW1AboGtQEJCLYB3gK2AQIDtgE2A7YBOQO2AfkFtgEjBrYBKAa2AVkGtgGGBrYBMgu3AbgCuAEWArgBawK4AZUDuAETBrgBUwa4AX0GuAF9B7gBRgi4AYsIuAFECbgBEQu6AfMBuwHaAbsBjQK7AcUCuwF7A7sB4ga8AQcDvAHOCLwBLwy9AcUBvQE3Ar0B4AK9AQEDvQEmA70BogO9AUwEvQESBb0BYgW9AcsHvgHVAb4BJwK+AVgCvgGsAr4B9AK/ARQCvwF7AsABwgHAAVMCwAF0AsABGATAAU0EwAGMBMABVwXAAYMFwAFqBsABewbAAWoHwAFnCMABaQjAAY4IwAHBCMABFAvCAVMCwgF0AsIBhALCAd8CwgGjA8IBfQTCAd4FwgFhBsMBMwLDAaoDwwGhBMMB7QrEASQCxAH6AsQBNAPEAXYDxAGUA8QB+QPEAYgExAHaBMQBeAXEAW4GxAHRBsQB+AfEAX0IxQE3AsUB4ALFAQUExQFMBMUBEgXFAWkFxQFVCcUBKgrFAUUKxQGzCsYBYgLGAbYCxgHkAsYBOwTGAc0ExgHQBMYBnwXGAaUFxgGnBcYBEgfGAY8JxwFLC8cBcwvJAdMByQGIAskBmQLJAfECyQFIA8kBwAPJAbYEyQG5BMkBcgvKAdMBygHyAcoBXQPKAbYDygHeA8oBLgTKAdwFygF4BswBBALMAaECzAHnAswBUgPMAWIDzAHmBMwBogrMAc4LzQHkAc0BJgLNAfMCzQEcA80BkATNAT4GzgHTAc4BpwPOAfQFzgF7CM8BlAXQATYC0AHbAtABaAPQARYE0AEBCdABOgnQAYYJ0QHpAdEBDwbRAa8H0QFvCNEBdQjRAY0K0QHWC9IBWATSAWME0gGLBNIBPAbSAVQG0gG8BtIB9gbSAaAH0gHiB9IBtwjSAf8I0gHkCdIBxQvSAc8L0gHXC9MBlgPUAS4C1AE+A9UB3AHVAd4B1QHiAdUBJwLVATsC1QGCAtUBEAPVAUwD1QGoBNcBQgPZAccC2wHxAtsBvQPbAQoE2wFZBNsBtQTbAd4E2wFpCdwB3gHcAYIC3AHVAtwBEAPcAUwD3AFuA9wBtQPcAY8E3AGWBNwBmQbcAfEG3QFPAt0BKQXdAT0F3QFVBd0BJwzeAYIC3gGsAt4B1QLeAbUD3gGPBOABGQLgASwC4AHzB+ABuAngAX8M4QGLAuEB5wLhARsD4QFiA+EBhQPhARwF4gEwAuIBrALiAccD4wHuAeMB8QHjAVwD4wFvA+MBtgPjASIE4wFwBOMB7gTjAfYE4wHGBeMBSQnjAQ8K4wExC+QBngLkAcsC5QE+BeYBzALmAZAD5gEdBOYBOgfnAZ0C5wHBAucBYQPnAagD5wEaBOcBaAXnAcUI5wHMCecBDgrnAc8K5wFrC+cByAvoAX4D6QHyAekBMQPpAUED6QHYA+kBDwbpAbcG6QHuBukB7AjpAYwK6QEHDOoBbQLsAYsD7AHoA+wBsATsAREF7AE/BewBvAXsAd8F7AExBuwBvQbsAUwH7AGaB+wBoQfsARkI7AFAC+wBgQvsAVgM7gHxAe4B9AHuATQC7gHUAu4BbwPuAfUD7gEnBO4BdATvAUgC7wGcA/ABPQLwAU0C8AFfAvABRwPwAakD8AGzA/ABSwTwAYIE8AE1CPABVQjwASQK8AE3C/EBQALxASIE8QG9BPEBaAXxAe4J8QENCvEBJwrxAZAL8QEDDPIBMQPyAUED8gHYA/IB0gXyAfAF8gEbCfMBAgLzARAC8wFUAvMBkgLzAZ8C8wHIAvMB2ALzAeUC8wEeA/MBIAPzATcD8wFsBPMBqgTzAXwF8wGKBfMBqQX0AdQC9AEyA/QBrgP0AScE9AF0BPQBpAT0AdwH9gGBAvYBnQL2ASkD9gEyA/YBoAP2Ad8D9gHmBfYB6AX2AX4G9gEVCfcBAwL6AVUC/AFgAvwBLQP8ATcE/AHPBPwB1wT8AVIF/AGcBfwBngX8AaMF/AEAB/wBBwf8AQ4H/AE4B/wBPgj8ASsJ/AF+CfwBhAn8Ab0J/QG1Av0B1AT9AaEF/QGtBf0BrgX9AQsH/QEVB/0BGAf9ATUH/QGsCf0BRAr9AWwM/QFtDP0Bcwz9AX0M/gF/Av4BmwL+AVAD/wHCAgACBwIAAsACAQI5AgECUgIBAoQCAQLoAgECIgMBAmoDAQK3AwECYQUBAmYFAQLdBgEC/gYBAngHAQLBBwECZgsEAhYCBAJrAgQCoQIEAgwDBAJSAwQC5gQEAukKBgKJAgYCjgMGAsMDBgJCBAYCUgQGAnEEBgK/BAYC3AQGAn0FBgLpBQYC1AYGAvUIBgKcCwYCQQwIAnIDCAJqBAgCDgUIAqwGCAIWCQgCGgkJAikCCQI6BwkCogcJAskHCwLpAgwCGgIMAuwCDAKDAwwCmAMMAtkEDAJABQwCSwUMAvAGDgLBAw4C+gYOAokKDwL5BxECFwIRAjICEQISAxECPwMSAskCEgJGBRQCAwUUAg8FFQLRAxUCUwUVAhIGFQIzBhUCZQgWAhcCFgJrAhYCfAIWAhYDFgIjAxcCMgIXAj8DGQIsAhoCgwMaAq8EGwIKAxsCRwQdAjQCHQJMAh0CMgQdAh0JIAIzAiACqgMgAqEEIALJBCACOQcgAiULIAJvCyACZwwiAgsDIwJ4AiMCMAMjAi0EIwIzBCMCHgUjAnUFIwKUBSMCowYjAkIHIwJFCCMCAAkjAg8MJAKUAyQC3QMkAoUEJAKKBCQCtAQkAtoEJAJ4BSQCbwYkAtcGJAL4CCQCaAslAjUCJQLZAiUCYwMlAuMHJQLQCCUCIwkmAmcDJgL/BSYCPgcnAqwCJwL0AicCEwMoAjgCKAJoAigCrwIoAlQDKAKeBCgCOAUoAqMIKQIfBSkCNwUpAlYFKgJMBSsCoQgrAv4LLAJVBCwCgQcsAvcHLAJ+CCwCtQgtAk0CLQKBAy0C2gMtAhEELQImBC0CNgYtAu0GLQL8Bi0CUgwvAlkCLwLGBC8COwUvApcFLwIHBi8CIQYvAmAGLwLOBi8C6QcvAhIJLwIsCS8COwkvAkAJLwJzCTAC1QIwAhADMAJMAzICDwMyAoAHNAJMAjQCiAM0AjIENAKXBDQC4QY0AkILNALcCzUCsAI1AtkCNQKnAzYC/AI2AgYDNgJ1AzcCJgM3AkwENwIQBTcCYgU4AmgCOAKvAjgCVAM4AmwDOAKeBDgCfgU5AlICOQKoAjkCIgM5AoYDOQLBBDkCYwU5AvIJOgJXBTsCWAI7AhMDPQJNAj0CXwI9AkcDPQKpAz0CggQ9AscEPQLhBT4CSAJAAkgDQAJdA0AC3ANAAhIEQAIuBEAC3AVAAqYIQALUCEACJwlAAmgJRAI+DEUC7QVFAo8HRQJSCkUCpApFAlcLRQI2DEUCNwxJAjADTQIFBU0CUQVNAmQFTQLRBU0CJgZNAgUITwICCE8CTQhPAloITwIDCU8CWwlQAsMCUAKRA1AC4wNQAn8EUALyBFACigZRAksDUQJiA1EChQNRApoDUQIkBFEC+gVSAtECUgLoAlICagNSAoYDUgK3A1MCdAJTAqMDUwIYBFMCTQRTAn0EUwJXBVMCZgVTAo4IVQKcA1cCAgNXAuADVwKRBFgCggJZArcFWQKdBlkCzQZZAnYHWQLHB1kCEQhZAlkIWQLICFkCeglZAiILWQJeDFoCWwJaApEHWgIjCFsCmQJbAvECWwK9A1sCDAlcAsQCXAKaA1wCKQRcAlQEXAJbBVwC0AZeAtoFXwIIBF8CxwRfAssGXwICB18CdghfAsMIYAJiAmACOARgAjoEYAKdBWACowVgAgcHYAIPB2ACLgdgAp0JYAKxCWICOARiAjoEYgKdBWICJAdjArcCYwLOBGMCFQZjAggHYwImB2MClgllApMDZQI6BWcCfQpnAoIKZwKmCmcCeQtnAtsLaAKvAmgCVANoAmwDaAI8BGgCRgRoAn4FaQJWBGoCGAhrAhYDbAIHA24CVgRvApsFbwJFBm8ClAdwAogDcAK7A3ACkwhxAm8EcQJyBHECmgRxAvwEcQLCBXECQQZxAkQGdAKEAnQC6AJ0AqMDdAIYBHQCwwR1AqYDdQL1B3UCBgh1AgcIdQLrCHUCDwl1AhQJdQKFCXUCzwl1AmQKeAKUBXgCxgh5ArwCegJ8AnoCDwN6AlMDegIiBnoCtAh8AuEEfAIiBnwCqQh8ArQIfgKBAn4CJQN+ApUFfgLoBX4COgZ+AjsHfgKXCH4C5Qh+AhUJfgKRCn8CmwJ/AmYDfwLxA4ECnQKBAiUDgQIaBIICiQWDAoEFgwLYBoMC6gaDAjkIgwJhCIMCdQqDAqwKgwISC4MCQgyEAt8ChAKjA4QCtwOEAn0EhAKDBYQCVQeEAvcIhALzCogCSAOJArwCiQKOA4kCcQSJAr8EiQJ9BYsCJAOLAsYDjALVA40CdgWNAksHjwInA5MCkgOVAl8DlQKKA5UCrQSVAnkFlQIyCJcC1wOXAu4DlwIUBZkCwAOZAu4EnQIlA50CrwaeAqQCngKABJ4CuASgAqICoQKzAqECDAOhAi8DoQJUBaICygSjAicIpAKABKQCXAWkApAGpAK0BqQC1AekAiEJpAJ4CaUCdQOoAiAEqALnBqgC9geoAtkKqAJDC6gCWwuqAkoDqwJ1A6sC6AerAkUJqwKxCqwC2ASwAtkCsAKnA7AC2wiyAjsDsgIfBLMCzASzAosGswKaBrMCXQizAqIIswJOCbMC4QmzAvQKswITC7MCNAy0AnwDtAJ9A7QC1AS0AiMHtAIvB7UC4gK1AjkEtQKgBbUCrwW1ArAFtQIMB7UCDQe1AisHtQIwB7YCtwK2AuQCtgI7BLYCzQS2AtAEtgKfBbYCpwW2AooJtgK/CbcCzgS3AggHtwIKB7cCJge3AikHtwKlCbcCvwm3AmoMuAJDA7gCxwO4ApMFugIgBLoChgS6Ag0FugJYBroCjQa6AnkIugIwCbwCQwfBAmEDwQIABsECLgrCAv0CwwLjA8MCKwTEApoDxAJUBMQCWwXEAowIywLqAssChwrNAvQCzQKPA84CCwTQAmIH0QL7A9ECewfUAtwH1QJuA9YC4ALWAgED1gLtBdkCpwPaApIE2gJyBtoCzwbaAjcH2gJuCNoCVgvaAvQL2gJdDNsCAQncAj4E3ALWBN4CAgPeAocE3gLsBd4CmgjeAnEJ3wL2A98CXgngAgED4QLIA+IC4wLiAhMH4gKDCeICiwniAqcJ4gKqCeICrgniAnIM4wJ6A+MCpwXjAqoF4wKrBeMCGwfjAiEH4wKoCeMCZgzkAjsE5ALNBOQCpQXkAqcF5AIfB+QCkAnkAp4J5wJSA+cCTQvoAoYD6AK3A+wChgXvAoYE7wKNBu8C2wbvAnMH7wI+C+8CdgvvAmAM8AJOBPECwAPxAlkE8QK2BPICTgPyAqUE8gKuBPIC4ATyArEF8gIBBvMC3Aj2AtcJ+QJtBvkCfAf5AkgI+QI3CfkCXwn5ArYK+QLrCvkCNQv5Ah4M+gI0A/oCdgP6AgME+gJKBPoCUAT6AjIG+gLRBvoC+Af7AggD+wKtA/sCFgX7ApAF+wKaBfsCiQb7AtkG+wLcBv0CAQP9AnMD/QLtBf0CRwb/AgcDAQNMBAID7AUCA/4FAgODBwIDJAgEA6oDBANVBAQD/wQEA4IFCAOtAwgDuAMIA4MECAMWBQgD9QUIAywGCAOyBgkDmAQJA70HDAMvAwwDmgMNA3UEDQNHBQ4D/gMOA38EEANMAxAD8wYSAz8DEgOPBhIDpwYUA/8GFgObCxgDkwMYAzUFGQNHBxkDSAcZAzkLGQNFCxkDVAsbA9ULHwOjCyIDhgMiAxAEIwOJByUDjgUmA4IMKAN3AygDqQQoA7sEKQPmBS0DNwQtA9cELQOjBS0DFgctAyAHLQMtBy0DPQgvA1oHMQNBAzED2AMxA18FMQOuCzIDrgMzA8IHMwPRBzMDeQkzA68KMwPuCjMDkQszA6gLNAN2AzQD+QM0AwMENANuBjQD0QY1A0oFNQNxBTUDVgY1A/sHNQMiCjUD4gs1A+wLNgPKBTkD/AM5Aw8EOQNZBjsDHwQ/A5cEQANVA0MDTQNDA2QERANfBUQD7gZEA1cHRAMSCEQDpQhEAwcKRANiC0cDCARHA88FRwPkB0gDtgRJA78DSQNzBEkDxARJA24FSQNIBkkDJghJAzAISwNiA0sDhQNLA8wETAPxBk4DpQROA64ETgMeBlYDOgVYA5sDWAP3BFkDyghbA6AEXANwBFwD9gRcA8gFXAOfBlwD9ghcA0kJXQMuBF0D1AheAyAFXgOFBV4DjAZeA5sGXwOKA18DeQVfA5YGXwNNCWEDqANiA4UDYgPMBGIDFwVjA3cDZAN0A2YDvANmA/EDZwMqBWoDYQVqA90GbAOeBG4DtQNuA48EbgMfDG8DJwRvA3AEcgNqBHIDDgVyA6wGcgMWCXIDjgp0AywEdAPuCHUDNAR1A20EdgP5A3YDAwR2A0oEdgNQBHYD+AZ3A6gGeAO8A3gD2QN6A6gFegOqBXoDEQd6AygHegMqB3oDLAd8A9IEfAMaB3wDMQd8AzIHfAMzB4ED2gOBAxEEgQMmBIEDbQmFA4gHhgMQBIgDlwSJAxQEiQOrBIkDKAWJA04FiQN8BokD2gaKA7oDigPkA4oDBwWLA7AEiwNGB4sDYAeLA74IiwOTC44DwwOOA78EjgN9BY4D6QWPA4gEjwNVDJED/gOUA9oElQOzA5UDUwaVA4sIlgO2A5YDEgSXA2gEmAPwBpsDrAOhA4UGpQMGBKUDXQSmAxQJpgN3CaYDpwqmA+gKpgNQC6cD2winA4UKpwMxDKkDSwSqA6EErQODBK0DFgWtA5oFrQP0BrMDNQizA1UItQOWBLYD7gS4A4MEuAPgBbgDLAa4A2MGugPkA7oDBwW6A9YFugNkCbwD8QO8A9cFvQMICb0DDAm+A/oEvwNzBL8DxAS/A0YGvwNIBr8DMAjAA7YEwwPpBcMD1AbDA/UIwwOTCsMDwQvEA4AGyAPiBMwDrgXMAxQHzAOOCcwDpgnMA3gMzAN+DMwDiAzNAyMHzQOfCc4DpAXPAzwEzwNeBM8DOAXRA1MF0QMSBtEDMwbRAwkM0wNxBNMD3ATTA/QE0wNEBdQDiATUA5IG1ANaCdQDPArVAyME1wMMBNcDOAbXAwAK2QMvBdoDEQTaAyYE2gPtBtwDEgTcAy4E3QOKBN0DtATkAxUE5AMHBeQDlgboA2sE6AM/BegDUAboA5cG6AO9BukDHwbuAwoI7gMQCO8DeAT3A8UE9wNABfkDbgb5A/gG+gMLBPsD0wf7A5gI+wM8CfwDDwQDBEoEAwRQBAMEMgYFBGkFBgTTBggExwQIBM8FCgQbBAoEWQQLBEAECwQjBQsEGQYLBFIGDAT7BQwE0gcMBBAIDQTbBQ0EnwcNBLcHDQTQCg0EYQsNBKwLEAR6BRAEVggSBBgKEgTxCxQE2gYUBAUHFATbBxQEqggVBKYEFQSRBRUEnQgVBPkIFgSGCRgETQQZBI8FGQSSBhkEagkeBIQEIASGBCAEDQUgBBIKIgTGBSIEyQgiBMEKIgQZDCMELQUjBEIGIwRDBiYE7QYmBG0JKQSYBSkExAUpBNAGKQRfDCwEKgYsBLgHLQR+BC0EowYvBL8FLwQECDEEkwYxBMsGMQTSBjEEkwcxBC4JMgQdCTMEHgU1BNEENQSoBTUEHQc1BB4HNQSaCTUEtgk3BNcENwQWBzcEIAc3BC0HOAQ6BDgEnQU4BLAJOQSvBTkEEAc5BCIHOQSRCToEHQc6BLEJOwTQBDsEnwVCBFIEQgROBkIENglKBFAESgT4BlAEMgZSBE4GUgTaCFQEWwVUBNYGVgQ9B1gEYwRYBIsEWAS8BlgE9gZdBCUFXwQsDGIETAVjBIsEYwRUBmMEoAdqBA4FagSwB2sEPwVrBDEGawRQBmsEvQZvBMIFbwRBBm8ERAZxBNwEcgSaBHMERgZzBC4IcwQzCHoEsAh+BBMFfgR1BX4E3wiBBOMFgQTfB4IEUQWDBGMGhQSKBIUEtASFBKUGhgQNBYcEwAaKBMQGiwRUBosEvAaMBGoHjARnCIwEaQiMBMEIkAQ+BpEE2QWSBPAEkgRyCJIELwmWBAkFmAQuBaEEOQeiBKYEogTvBKIEzgWiBDsLowQiBaMEXQWkBO8FpgTOBaYEnQipBKgGqwQoBasETgWrBHwGrQTXCK4E4ASwBIoHsAS+CLME5ASzBIoItQRsCbgEbge6BDkGugRjB7oE5ge6BOkJvQRoCr0Evwq9BHgLvQTlC78EfQW/BI4HwAQUBcAE+wXABDgGwATSB8EEwwTDBHQFxAQzBcQEJgjEBC0IxQSuBsYEOwXGBM4GxgTuC8cE4QXJBOkEzAQXBc0EpQXOBJYJzwScBc8EngXPBA4HzwR+CdAEEgfQBLUJ0QSlBdEEqAXRBCwH0gQzB9cELQfXBD0I2gR4BdsEVAjdBFoF3QTrBt0E7AbjBE8F4wS5B+8ENgfvBPAI8ATvBvAEbQjxBN4K8QT5CvEEXwv0BEQF9ATJBvYEnwb4BI0F+AT8CPgEVgn8BMQHBQVkBQkFmQYNBVgGDgWwBxEFigcRBaEHEQVlCRMFTggTBU8IFwWIBxkF2AUZBeIFGQUTBhkFfgceBSoIIAWFBSAFmwYlBXsFKAVOBSwFqQYsBeQGLQVDBjAFMQUzBSwIMwUtCDMFawg1BWQHNQVUCDkFtQg7BQcGOwXOBj0FVQU/BZcGQgVoB0IFdAdCBeoHQwVrB0MFdwdDBXEJRAXJBkYF7QhHBUoGSAU3BkgFZQZIBeYGSgVdC0oFFgxSBZwFUgU4B1IFvQlTBRIGVAX+CVoF6wZaBewGXAWQBlwFtAZcBdQHYAUMBmEFOQlmBVYIaAW7Bm4FywluBV0KbgWtCnEFVgZxBZIIdAVYCHgF1wZ5BTQGewUKCYUFPAiIBRcGiAUYBo0FDQmPBVoJkAX1BZAF2QaRBRYGlgWoCJYF1QiWBdYIlwVgBpcFEgmXBUAJmAXEBZgF1gaaBfQGnAWeBZ4FDgegBQwHoAUrB6AFMAehBQsHoQUVB6EFNQejBSUHqAWZCaoFqwWqBSoHqwURB6sFTgesBQkHrQUYB60FnwmuBY4JrgW3Ca8FDQewBQwHsAUrB7AFpwmxBc0KtwWdBrcFzQa5BZgHugVECLoF1Am8Bd8FvAUxBr4FeAi+BQIJvwUECMEF3gbBBQUHxQXFCcYFyQjHBfEFxwU9BsgFrwbLBYAJywVuCtAF1wfQBeEH0AUtCtYFgQjYBUYI2AVKCNsFnwffBUwH4AWJCOIFfgfiBRoI4wVHCOYFfgbqBYUI8QU9BvQFewj2BUEH+gVJBv4FoQb+BYsHAwbTCQMGsgoDBu8KBQZACAUGcAgGBggIBwYhBggGSwgIBucJDAZFBg0GmwgNBrMIDQZ9CxAG/gcQBgsJEwYaCBQGUQcUBiAJFwYYBhoGNwgbBr8GHAaBCRwG7QsdBr4GHQYkCSAGwAYhBnMJIwYoBikGsgYpBokILgbxBy4GjwgvBsoGLwb1BjYG/AY3BuYGOQbDBzwGtwg8Bv8IPgYOC0UGmwdGBkgGRwaeBkkGfApLBncGTQaICFAGlwZTBkQJWAaNBloGZgZaBrIHXAZLCFwGRgtgBjsJZAaSBmUGsAZlBlEIZgZCCGcG0AdnBh0Mawa2Bm0GNwltBl8JbwbXBm8G+AhyBm4IdAaCBncGMQh6BpYIewb9CX0GfQd9BogKgQasCIYGYQqGBjoLiAbPBogG4waIBjcHiQbcBosGXQiMBoULjwanBpAGIQmTBtIGmgaiCJoGTgmdBs0Gngb9B58G+wuhBosHoQa9CKIGrgiiBrYIpQbEBqkG5AaqBnsKqwZhB6sGnwqwBlEIsAY6CbMGSQi0BngJtQb5BrcGGwu7BkgKvgY7DMMG6AbDBv4Iygb1Bs8G4wbUBo4H2AbqBt4GFAzfBucH3waZCOMGNwfoBgYJ6wbsBu8G0wj2BuIH+QZiCf8GdwoABz4IAAcrCQYH4AcGB+QIBwclBwgHCgcJB7MHCgcZBwsHFAcNBzAHDweYCQ8HdgwQByIHEgePCRMHlQkTB6oJFAemCRUHNQcWByAHFwcZBxcHHwcXB74JGQe7CRsHIQcbB6AJHAcpBxwHkgkcB6UJHQeNCR4HmgkfB4kMIQeoCSgHKgcpB5IJLgeYCS4HnQkxBzIHMweMCTYHvAk4B4QJOwflCEQHRglFB5YHRgdgB0cHSAdOB5MJTwcfCVAHggdSBykIVAcvCF8H8AdjB+YHZgesB2cHQwhvB4MHbweMB3AHKAhyB+IIdgfHB3kHEQl6B8YIfAdICIUHFgiMB3UJjwceC5AHMgmVB/YIlQcvCpcHhQmaBxkIpgcNCaYHaAytB7kJswezCbQHYgy6B2AIwAfSCMgH+QfJB+4IygfdB88HWwjRB3kJ0wdfCNUHBQnXB+EH2QerCN8HggjpBywJ6we7CO0HIQzuBzgI7wfgCPIHXgj0B58I9AcxCfUHBgj7B9oJ/gcLCf8HSwkHCA8JEQjICBMIrQgVCPoIHQhXCCQIuwssCGsILgg4DDMIsQg0CDsIRAj8CkoIcwpZCHoJZggYC3UIwAh2CMMIeQgwCXwI0gmCCKkLgwhmCYYISgmGCNgKmwizCKcIOAmxCBEMuQg/CdAIIwnhCHQJ6wh3CfEIggn7CCIJBAk9CR4JKAktCccJMQn2C0EJfwlDCYAKSAmGClYJdQllCd4JZwmbCnwJHAqDCaQJhwm6CYcJeQyLCZUJjQm6CZAJngmTCbIJmQm2CZsJnAmgCasJowmtCaQJbwyrCbIJrAm3Ca4JgAy7Cb4JNAptC0IKgQwCADYAcACaAAYBEgETASsBQAFzAbkByQHMAesB7QH+ASICLQI6AkoCTAJQAp0CuAIJA1MDcgN8A6IDswPDAwEErgTEBNgE9QQ4BU8FUAVUBYIFngWqBbAFtAW8BckF4AXsBR4GPgZCBnQGyQbqBg4HKwc/B2gHiAekB7sHzwfRB9MH7AdGCIUIlwgkCSYJhwmiCdQJBgoRClEKdAqdCrMKuwrxCvIKBAsKCwsLIwsmCyoLMgs7C3cLewt8C7QL2AvwC/4LRgyADEFNUwpGUkEKQ0RHCklTVApBVEwKT1JEClBFSwpNVUMKREZXCkRNRQpEWEIKTEhSCkRFTgpJQUgKTEdXCkJDTgpGQ08KSkZLCk1BRApCUlUKRVdSClNUTgpQVkcKTEFYCk1BTgpEVVMKWVlaCkNBTgpEVUIKU1ZPCkNMVApWSUUKTUlBClpSSApEVFcKSEtHCkxBUwpJQ04KTVNQCklBRApQTUkKQVJOClNJTgpQSEwKQ1BICk9SWQpCS0sKQUdQCkRPSApNWFAKTEVECktVTApUWEwKSkVECkNUVQpTRk8KQVRICk5SVApPU0wKQk9TCkxJUwpNQ08KVFBFCkdWQQpTQVcKREVMCkZMTApBTEMKWVVMCktNRwpNRVgKUFJHCkNHTgpTRUEKQ01OCkdSVQpTTEMKRENBClBIWApBVUgKRURJCkhFTApOQ0UKQ0tHCkhBTQpMVE4KU1lEClRGUwpYSVkKQk9NCk1SUwpTWlgKQ1JMCkxQQQpCSFgKQ0FJCkNVTgpKTkIKU1RSCkJHWQpSVUgKU0hKClRMVgpNTkwKV0FXCkJVRApMWVMKTUxBCllWUgpNRFcKQURECkJPRwpITkQKQlJTClZDRQpWS08KQldJCkhHSApQVFkKQ1NYCkxHQQpYTU4KU1hGClRQQQpPVFAKUklYClNIQQpOQk8KQlNMClNWWApBWVQKUFNBCldVSApBTEcKQkxRCkNHSwpGQU8KRUlOCkdMQQpIRVIKS0JQCk9QTwpTSEUKU1RMCkJORQpUVU4KWVlDCkJWQQpJQloKSFJCClBEWApBQ0UKRExDCkVNQQpLSVgKS1dJClNBTgpUQVMKVkxDCkFNTQpDTEUKTElNCkxVWApOVEUKQ0dPCkZVRQpMQ0EKTUVMClNLRwpVUkMKTUNUCk5LRwpUQU8KU0dOCkhOTApLUksKT1ZCCkJFRwpIQUoKTEJBCk5BUApSSE8KVFNOClZDUApBS0wKQ0lBCkNUQQpHSUcKR1JPClNGQgpCT0QKSE9VCk5DTApSQUsKU0pVCkJHTwpETUsKS1dFCkxQTApQVUoKQk5BCkNWRwpETU0KRk9DCkdETgpISE4KVExTCkNDUwpIQU4KVFlOClZOTwpBREIKQUxBCkJFWQpCU0IKQUVQCkVTQgpJS0EKTk5HCkJSRQpMT1MKTUNJCk1FRApOR08KQVVTCkRCVgpEUFMKQkFICkJSSQpDTUIKRFdDCkVaRQpHREwKS1dMCk1TUQpTQ0wKU09GClNZWApUTkEKQkxSCk5BWQpCTEwKQ0ZVCkNIUQpHWUQKTUhECk1TWQpQTU8KUkRVCkNBRwpIQUsKS0hOCkxBRApNQUEKTUZNCk5BUwpOR0IKTlJOCk9QUk4KUEVSClNKTwpTVlEKVFNGCllFRwpIRVQKS0hICktISQpQSVQKU1BVClNWRwpDQ1UKQ1RTCkZVSwpMQ1kKUFVTCkJJTwpDTkYKSEZFCklORApLUlIKT0FLClJZRwpTQVQKQU5DCkRBQwpLRUYKTEhFClNKVwpTWE0KVEhSClRTRQpDSlUKQ01ICkVWTgpIQVYKTEhXCkxJTgpPTEIKUlNXCldOWgpZSFoKQVpBCkRLUgpHT1QKSEtUCkxJTApNRU0KTVRZCk5VRQpQT00KU0FMClRJSgpBSE8KRFlVCktUTQpOWU8KT0tBClBJRQpUUkQKV1JPCkFDQwpCS0kKQ05TCkZOQwpKRVIKS0dTCk1LRQpPUksKUFBUClJUTQpTRFEKU0pDClNTQQpUUkYKWkxJQwpaVUgKQUJaCkJGUwpDRUIKQ0dRCkRMTQpEVE0KS0pBCk1CSgpSR04KU01GClRSTgpMRUoKTEpHCk1MRQpOQkUKUE9BClRMTApUUFMKWkFHCktUVwpNUlUKQURMCkFKQQpCREwKQ0dICkNOWApGTFIKSFJHCklLVApKQVgKTUFIClNOTgpTVUIKU1hCCldNSQpZT1cKQVVBCktJVgpQRk8KU0FIClRCUwpVSU8KQ1dCCkRBTApESkUKTkFOClNXQQpTWVoKVElQClpBRApBQlEKQUJWCkFOVQpCSUEKS1JUCk1ZUgpPUk4KUEJJClJNUQpTREYKU09VClVQRwpWUk4KWU5UCllXRwpBR0EKQkVUCkNQVApEQVIKRlJVCklUTQpMSlUKT0tDClJPVgpTQ1EKU0pEClNLUApTTkEKU1VGCkFCSgpCSlYKQ0hDCkNPSwpDV0wKRExBCkZNTQpHVUEKS1pOCk9HRwpQSUsKUExTClBPUwpQVlIKU1pHClROUgpWTEkKV0xHCkJITQpCVUYKQ0hTCkNPTwpEQUQKRFJXCkVCTApGSUgKR1JSCkdTUApIQkUKSUVWCktIVgpLVUYKTVBMCk1ZWQpPTUEKUEVOClJFUApUT1MKWUtTCllRQgpBTEIKQkRTCkJHSQpDVVIKRFNOCkVCQgpFWFQKR0NNCkdTRQpHVU0KR1lFCkhJUgpLSU4KS1VOCkxCRApPUkYKUE9aClBWRApSSUMKU1NIClNUVApUSk0KVFNBClVGQQpXVVgKWE5OCkFERQpBRVIKQkVMCkJIRApCVFMKQ0NKCkNHQgpDTEoKQ0xPCkNaWApEUlMKRkFJCkZLQgpGT1IKSkpOCkxVTgpNQU8KTURFClBHRApSRUMKUk9DClNEVQpUSUEKVFVMClRYTgpYVVoKWUNVCllYTApZWkYKQU1ECkJBVgpCT0gKQlRICkRTTQpHT0EKS0dMCkxJVApMUEIKTUpWClBETApQRVcKUFJOClBTUApTQ08KU0RSClRGTgpUUlYKVFlTCkJLTwpCT0kKREFZCkZFWgpIUE4KTEJWCkxGVwpMV08KTUlHCk1SVgpQT1AKUkVVClNJRApTWVIKVFVTClZURQpYUlkKQkhZCkJNQQpCT08KQlpFCkdDSQpHT0oKSUZOCktCTApMRUkKTElSCkxYQQpNUE0KTk9DCk9NRQpPTVMKT05UCk9VQQpQTkgKUkFJClNBUApTREoKVlZPCkFXWgpCUE4KQldOCkNFSwpHU08KSFJFCkxZSQpNSFQKUE1WClBVWQpSTk8KU0VOClRUTgpVTE4KWE5BCllJSApZSVcKQUFMCkJHVwpCSVEKQlZDCkRVUgpFTFAKR01QCkhNTwpKSUIKSk9HCktDSApMRVgKTFlHCkxaSApPT0wKT1NTCk9UWgpQQVAKUFRQClJVTgpTQVYKU0pKCldESApZUVQKWVRZCllUWgpZWVQKWkhBClpUSApaWUkKQklMCkJORApCUk4KQlVSCkJaVgpET0sKRFlHCkZESApGTE4KRk5BCkdBVQpISUEKSUNUCkpIQgpKTlUKTEdCCk1EVApNTVgKTVZECk5ESgpORFIKTlNJCk9EUwpQTFUKUE5RClBXTQpSQU8KU0dDClNVVgpTWkIKVEdEClRORwpUU1IKVVZGClZWSQpZTloKQUhCCkFTQgpCRU4KQkVTCkJPSgpDQUsKQ0dQCkNJRApDSUgKQ0xZCkNPUgpDT1MKQ1pMCkZBVApGREYKRk1PCkdPSQpHUloKR1lOCklOVgpJU1AKSk1LCkpSTwpKVFIKS09BCktPSQpLT0oKTElICkxaTwpNREMKTVNOCk1TVApOR1MKTlNLClBOUwpSWkUKVEJaClRHVQpUUlMKVlJBCldJTApZTFcKWVJUCllXSwpZWVIKQURBCkFFUwpBTVEKQU9JCkFTVQpCSlgKQlRWCkNBRQpDQ0YKQ0dSCkNJRgpDVVUKRFpBCkVMUQpGQVIKRlBPCkZXQQpHRUcKSEFVCklPTQpJWEUKS0dECktJSgpLT1cKTElHCkxPUApNSVIKTUxJCk5BVApOVVgKTlpICk9WRApQSUEKUlRCClNPTgpTUE4KVExDClRNUApUU1YKVVNNClVVRApWT0cKWUZCCllWUApZWlYKQUJFCkFDWQpBU00KQkRPCkJMSQpCTEsKQlpSCkNJVApDUlcKQ1pNCkRKSgpETksKRE9NCkRWTwpFR0MKRUdPCkVVRwpGU0MKRlNECkZVRwpHRUEKSEZUCkhHVQpISUoKSExECkhPRwpIUksKSFNWCkhUQQpJU0EKSkFOCkpIRwpKTkcKS01RCktVVApMQUUKTEtPCkxSTQpMWUEKTUJBCk1KVApNWlQKTklNCk5KQwpOSkYKTktDCk5NQQpOT1UKT1VEClBOUgpQU1IKUFZLClJBUgpSQkEKUklZClJOUwpST0EKU0JOClNFWgpTR0YKU0tUClNSRwpTU0cKVElGClVESQpVVVMKVkFSClZFUgpWSVgKV1VTClhGTgpZUVIKWVJMCllYRQpaTloKQUFSCkFEWgpBSlUKQUtOCkFMRgpBTkkKQVNQCkFWTApCREEKQk1FCkJNSQpDQ0MKQ0dECkNIQQpDSVkKQ0tZCkNSSwpDVEcKRFNBCkVDTgpFT0gKRVlXCkZOVApHQkUKR05ECkdPSApHUlEKSEdBCkhNQQpIVFkKSUxPCklTVQpKQUkKSkRaCkpVQgpLQU4KS0lICktMTwpLTFgKS1JTCkxCQgpMR0cKTE5aCkxSSApNQUIKTUFSCk1ETApNRFoKTUdBCk1HRgpNR1EKTUlECk1VWApNWUoKTkFHCk5XSQpPS0oKUEFEClBMTQpQU0MKUkFTClJKSwpTTFkKU0xaClNNSQpTVEkKVEVSClRHTwpVRVQKVUtCClZEUwpWU0EKVlRaCldYTgpZR1cKWU5CCllYUwpZWUoKWkFaCkFBRQpBR1UKQVBMCkFRRwpBU0YKQVRXCkJCTwpCREoKQkZKCkJKTApCT0IKQlJDCkJSVwpCU1IKQlpOCkNCQgpDRUUKQ0pCCkNVTApEQVQKRUZMCkVWRQpGQk0KR0VPCkdURgpHVVcKR1dUCkhBSApIUkwKSFNOCkhZTgpJQVMKSUdVCklPUwpJU0cKSk1VCktCUgpLTUkKS1NVCktUTgpMQ0UKTERCCkxMVwpMUFEKTFhSCk1BRgpNQUcKTUNaCk1GUgpNTE0KTVNPCk5CQwpOTEEKTk5ZCk5ZTQpQQk0KUEtVClJBQgpSQVAKUkVMClJPQgpSUFIKU0JIClNDVQpTRkoKU0xVClNQQwpTWloKVEREClRLVQpUTEgKVFVVClRaWApVR0MKVVlOCldFRgpZQlAKWUVWCllNTQpZUU0KWkFIClpRVwpBQ0sKQU1BCkFORgpBUkgKQVRRCkFWUApBWlIKQkFRCkJCSQpCRVcKQkdSCkJMQQpCTk4KQk9OCkJQUwpDQlIKQ0ZFCkNITwpDSlMKQ1JECkRPWQpFUkYKRkVHCkdBTApHR1QKR0pUCkdaUApIREcKSEtECkhNRQpITUkKSFJJCklEUgpJTEcKSU5OCkpJUQpKUEEKS0JWCktHRgpLSVIKS0tOCktNSgpLT0UKS1RBCkxBTgpMQVAKTENHCkxSUgpMVVoKTURHCk1FSApNSEgKTUpaCk1PTApNUlkKTVVCCk5BTwpORVYKTktNCk9HWApQQUMKUEJDClBIRQpQS04KUE9MClBaTwpSRE0KUkdJClJHTApST1IKU0JBClNCVwpTQ1cKU0pQClNLQgpTS0QKU0xMClNMUApTTlUKU09RClNSUQpTVE0KU1hSClRBSQpUQUsKVEVUClRIRQpUSVYKVE1NClRPWQpUUkMKVFVLClVNRQpWTE4KVk5TClZPWgpWUEUKVlhFClZYTwpZR0oKWUtRCllOSgpZUE0KWVNCCllUSApZVFMKWVlZClpCUgpaUU4KQUNBCkFDWApBT0oKQVBXCkFRUApBU1IKQVRaCkFYVApBWkQKQVpTCkJGTApCSVMKQkpGCkJMWgpCUVMKQlRVCkJVUwpCVkUKQlZHCkNVRgpDVVoKREFYCkRJRQpESUcKRUJBCkVDUApFR00KRUlTCkVMTQpFVFoKRkNBCkZSTwpHQlQKR0ZLCkdJQgpHTlYKR1JYCkdaTwpHWlQKSEFTCkhERgpIRFkKSExOCkhNQgpIT1IKSFNMCklBRwpJQlIKSUxNCklNRgpJTVAKSVFRCklYQgpKQVYKSkRPCkpLSApKVUgKSlpICktSTApLVkEKS1ZECkxERQpMRFkKTEdLCkxMQQpMTU0KTFNJCkxTVApMVkkKTUFTCk1GRQpNSkYKTUtXCk1LWQpNTUsKTU9CCk1RTgpNVUEKTVVSCk1XWApNWFoKTk9KCk5RWQpOVEwKTlVTCk5WVApPQVgKT0lUCk9WUwpPWEIKUEFUClBCRwpQQkgKUEVFClBFRwpQR0YKUEdVClBIRgpQSVMKUEtaClBNQwpQTVIKUE5aClBQUwpQVVEKUVJPClJFTgpSRVgKUkZEClJGUApSTEcKUk9TClJQTUwKUlRXClNDQwpTSFYKU0lQClNLWgpTU0oKU1RYClNWRApTV0YKU1lZClRBQgpUQUgKVEFNClRFTgpURkYKVEdaClRKQQpUTVIKVFJLClRVRgpUV1UKVUFLClVLSwpVTksKVkZBClZHTwpWSUkKVk9MClZQUwpXSlIKWUJHCllERgpZVEwKWVZCCllWTwpZWEoKWVhVCllYWQpaQ0wKWklIClpTSgpBQkEKQUtYCkFOWApBT0sKQVJJCkFVUQpBWEEKQVpPCkJDRApCR0YKQkhLCkJIUQpCSFYKQkpBCkJKTQpCS0cKQkxKCkJNVgpCUU4KQlRLCkJUUgpCVVoKQ0FZCkNDUApDQ1YKQ0RCCkNFTgpDRlIKQ0pDCkNKSgpDS1MKQ1JQCkNUTApDWFIKQ1lPCkRHTwpESUIKRElZCkRMSApETFUKRE1CCkROSApEVUQKRUJVCkVMSApFTFMKRU5ZCkVRUwpFVlYKRVlLCkVaUwpGQUUKRkFZCkZLUQpGTFcKRk5JCkZOSgpGWVUKR0RYCkdFVgpHSEEKR0laCkdLQQpHTEsKR05ZCkdPTQpHUFQKR1JCCkdYRgpHWVMKSEFECkhFQQpIRUgKSExICkhMWgpITkEKSE9ECkhPVgpIVEkKSFRTCkhVSApIVU4KSFVZCklEQQpJUVQKSVhKCklYUgpJWFoKSkdOCkpJQwpKSVUKSkpVCkpPSQpKU0gKSlhBCktESApLRVIKS0hHCktJVApLS0EKS0xVCktOSApLU0MKS1lVCktaTwpMQkMKTExJCkxSRQpMU0MKTFVNCkxXUwpMWFMKTUFKCk1CUwpNQ0cKTUNYCk1MTgpNT1QKTU9aCk1RTApNUU0KTVFQCk1TQQpNVlkKTVdaCk1aRwpNWlIKTVpWCk5CUwpOREcKTkhWCk5PUwpOUkwKTlNOCk9TSQpQRUkKUEZCClBHSwpQS0MKUExXClBMWgpQTUYKUE5LClBVRgpQVkgKUFlKClBaVQpRU0YKUkRaClJFRwpSS1YKUkxLClJNRgpSU0gKU0NFClNDTgpTREsKU0RMClNGQQpTSFAKU0tOClNMQQpTT0MKU09HClNQSQpTUkUKU1JZClNUUwpUQUUKVEJVClRDWgpUR0cKVEdNClRITApUSlUKVExNClRPRQpUT0YKVE9MClRSSQpUUloKVFdCClVCQQpVQ1QKVU5HClVTSApVVEgKVkFOClZCWQpWREMKVlZDCldBQQpXTU4KV1VBCldXSwpYQVAKWEJFCllBTQpZQVgKWUJDCllCSwpZQ0IKWUZDCllIRApZSE0KWUhVCllJQwpZS0wKWUtVCllORwpZUEgKWVBYCllRUQpZU00KWVZRCllZUQpZWlMKWkFNClpMTwpaU0EKWllMCkFBUQpBQkQKQUJMCkFCVApBQ1YKQURRCkFFQgpBRVQKQUVYCkFGQQpBR1IKQUdTCkFIRQpBSkwKQUtKCkFOTQpBU1cKQVRNCkFVVQpBVVgKQVZBCkFZUQpBWkkKQVpOCkJBTApCQkEKQkJLCkJGSQpCRk4KQkdBCkJHTQpCSEUKQkhICkJISQpCSE8KQktZCkJOSwpCTlgKQk9DCkJSTQpCU0sKQlRKCkJUVApCVUEKQlVRCkJVWApCV1QKQlpHCkNBQwpDQVcKQ0VJCkNGQgpDSUoKQ0tCCkNNVwpDTkoKQ09RCkNQUgpDUFYKQ1VDCkNVUQpDV0EKQ1hKCkNZQgpEQVUKRENNCkRERwpERUEKRElMCkRJUgpESkcKRExFCkRMSQpETUQKRE5SCkRPVQpEUEwKRFJPCkRVVApFQU0KRURMCkVMRApFTEkKRU1LCkVOVQpFUkMKRVJJCkVSTQpFUlMKRVJaCkVTTQpFVEgKRVVOCkVXQgpGS0kKRk1OCkZTUApGVEUKR0FFCkdBRgpHQUoKR0FOCkdDQwpHRFQKR0VMCkdFUwpHSEIKR0xUCkdMVgpHT1UKR09WCkdQQQpHUkkKR1JKCkdSSwpHVEUKR1VSCkdXRApIQkEKSEtOCkhPRgpIT0kKSFBCCkhTRwpIVVMKSFZHCkhZQQpJR1IKSUpLCklOSApJTlUKSU5aCklQQQpJUE4KSVFOCklSQQpJUkcKSVNDCklUSApJVE8KSVhBCklYQwpJWEwKSVhTCkpDQgpKRUcKSkdECkpIUwpKSUoKSklLCkpLTApKTloKSlRDCkpVTApKVVoKS0FMCktDTQpLQ1oKS0dBCktHRQpLR0kKS0xHCktMVgpLTkcKS05YCktQTgpLU0gKS1NNCktTTgpLU1EKS1NZCktUUwpLVUEKS1VICktWRwpLVlgKS1dBCktXSwpLV04KS1lBCkxCRQpMQlUKTERICkxGVApMSUYKTEtMCkxLTgpMTEYKTE1QCkxORQpMTksKTE5ZCkxQUApMUkQKTFJTCkxTUApMVEFPCkxVSwpMV1kKTUFVCk1ESwpNRUEKTUdNCk1IUQpNSU0KTUtLCk1MVQpNTUIKTU1ZCk1ORwpNU1IKTVRWCk1YSApNWEwKTVlECk1ZVApOQlgKTkNVCk5EQgpORFkKTkxLCk5OTQpOT1YKTlBFCk5QTApOUU4KTlVMCk5WSQpOWUEKTllLCk5ZVQpPQUoKT0JVCk9IRQpPSUEKT01ICk9ORwpPT0sKT1NECk9TUgpPU1kKT1VMCk9VWgpQQVoKUENMClBHQQpQSVIKUElYClBMUQpQTFgKUE1XClBOSQpQTkwKUE5QClBPUgpQUFcKUFFDClBRUQpQVVUKUFZVClBXUQpQWFUKUkJSClJCVgpSQlkKUklBClJLUwpST0sKUk9UClJTVApSVVIKUlZLClJZSwpTQUYKU0JQClNCWgpTQ0hBClNDTQpTREQKU0ZUClNIRwpTS0sKU0xIClNNUwpTT0oKU1BQClNSUApTUloKU1RXClNWQgpTVkoKU1ZVClRCRwpUSUgKVElNClRJWgpUS0cKVEtYClRMRQpUTE4KVE1TClRPQgpUT0gKVFBQClRSRwpUUlcKVFRFClRVQgpUVkMKVFZVClVBSApVQVAKVUVMClVJQgpVTEIKVVJBClVSSgpVUlQKVVVBClZBSQpWQUsKVkFPClZBUwpWQVcKVkNBClZERQpWSUwKVk5YClZTVApXSU1HCldMUwpXTk4KV1VaCldWQgpYSUMKWElMClhNSApYUVAKWUFHCllBWQpZQkwKWUJYCllDTwpZQ1MKWUVLCllFUgpZRkgKWUZPCllHTApZR1IKWUdUCllISQpZSEsKWUhQCllIUgpZSFkKWUlGCllLQQpZS0cKWU1OCllNTwpZTVQKWU5BCllOTwpZUEoKWVFECllRRgpZUUcKWVFLCllRWApZU0oKWVNLCllTTwpZVUQKWVVUCllVWQpZVloKWVdQCllYQwpZWE4KWVhUCllZRApZWUUKWVlHCllZSApaQUwKWkdVClpSSgpaVksKQUFOCkFBWApBQlgKQUNICkFDSQpBREYKQURVCkFHRgpBR0gKQUdUCkFIVQpBSUEKQUlOCkFJVApBSVUKQUpGCkFKSQpBS0YKQUtQCkFLVQpBS1YKQUtZCkFMSApBTFMKQU1ICkFPRwpBT08KQU9SCkFQTgpBUE8KQVFJCkFRSgpBUksKQVJUCkFSVQpBU0UKQVNKCkFTTwpBVEsKQVRZCkFWTgpBV0QKQVhECkFYTQpBWFAKQVhSCkFYVQpCQVgKQkJOCkJDSQpCREgKQkRRCkJFQgpCRVUKQkZECkJHRwpCSFMKQklLCkJKUgpCSloKQktDCkJLUQpCS1MKQktXCkJMRQpCTVUKQk1ZCkJOQgpCTkMKQk5JCkJPWQpCUFgKQlFCCkJRTApCUkEKQlJECkJSTApCUk8KQlNBCkJTRwpCVEkKQlVDCkJWSQpCWFUKQllDCkJZTgpDQUIKQ0FQCkNCUQpDQlQKQ0NNCkNESgpDRFIKQ0RWCkNFQwpDRUcKQ0VNCkNGQwpDRk4KQ0ZTCkNIRwpDSFgKQ0hZCkNJSwpDSkwKQ0xMCkNMUQpDTFYKQ01BCkNNRQpDTUkKQ09ECkNPVQpDUkEKQ1JJCkNTSwpDU1kKQ1VFCkNWVQpDWEkKQ1lGCkNZSlEKQ1lTCkNZWlkKREFCCkRBVgpEQkEKREJPCkREQwpERUIKREVDCkRFRApER1QKRElLCkRJVQpESkIKRExHCkRMWQpETVUKRE5aCkRRQQpEUkcKRFJWCkRTSwpEVUoKRFlSCkRaTgpFQVMKRUJKCkVEUgpFRUsKRUdYCkVMRwpFTkUKRU9JCkVQUgpFUkwKRVNECkVTVQpFVkcKRVdOCkZBVgpGRU4KRktMCkZLUwpGTFMKRk9OCkZSRApGUkUKRlJTCkZSVwpGU00KRlRBCkZUVQpGVUoKR0FNCkdEUQpHRkYKR0lTCkdJVQpHS0sKR0xGCkdNQgpHTVIKR05NCkdPUQpHUlAKR1NUCkdUTwpHWEgKSEFBCkhBUQpIQlgKSENSCkhEUwpIRUsKSEZBCkhGUwpIR1IKSEhICkhJTgpISkoKSEpSCkhMQQpITkgKSE5TCkhPVApIUEgKSFJNCkhSTwpIVUkKSFVYCkhWQgpIWkgKSUFNCklBTgpJQkUKSUdBCklHRApJTVQKSU5MCklQQwpJUEwKSVJDCklSUApJU04KSVZDCklWTApJWEQKSVhNCklYVQpJWkEKSkFDCkpCUQpKQ0sKSkRICkpGUgpKSE0KSkhXCkpJTQpKS0cKSkxSCkpOTgpKTlMKSlFBCkpTVApKU1UKSlRZCkpVSgpKVVYKSllWCktBQQpLREkKS0RNCktETwpLRFYKS0VKCktFTQpLRVQKS0VXCktJRgpLSU0KS0lTCktLQwpLS0gKS0tSCktMTgpLTFIKS05ECktOUwpLT0MKS09LCktPTwpLT1QKS09WCktQTwpLUkYKS1JOCktSTwpLU0EKS1NECktTRgpLU0oKS1NMSQpLVEcKS1RUCktVRApLVkwKS1dKCktXTQpMQVEKTEFVCkxBWgpMQkoKTEJMCkxCUwpMQ0gKTENLCkxEUwpMRUIKTEVUCkxHTApMR1AKTEtICkxMSwpMTFUKTE1UCkxOQgpMT0QKTE9ICkxPSwpMUEkKTFBNCkxSVApMU0UKTFRYCkxVRApMVUcKTFVRCkxVVgpMV0IKTFlCCkxZQwpMWVIKTFpZCk1DTgpNQ1kKTURRCk1FQgpNRUcKTUdCCk1HVwpNR1oKTUhLCk1JSQpNSVMKTUpECk1KTQpNSk4KTUtMCk1LTQpNS1AKTUxCCk1MRwpNTEwKTUxXCk1NRQpNTUoKTU1VCk1PQwpNT0YKTU9RCk1PVgpNUEEKTVBICk1QTgpNUUYKTVFICk1RVApNUkNWCk1SRQpNUlgKTVNKCk1UUgpNVU4KTVVXCk1WUApNVlIKTVZUCk1YWApNWUEKTVlHCk1ZVQpNWkgKTkFKCk5BUQpOQVYKTkRVCk5HRQpOR1EKTk1FCk5OQgpOTlQKTk9CCk5PWgpOUkEKTlNICk5UTgpOVUkKTllUCk9DQwpPRE4KT0VEVwpPTUQKT05RCk9QUwpPUkIKT1JICk9SVgpPUlgKT1NUCk9USApPV0IKT1pDCk9aSApPWloKUEFCVgpQQUcKUEJEClBCSgpQQkwKUENSClBEQQpQRFAKUERWClBFRApQRU0KUEVVClBHWApQSEMKUEhTClBKQQpQSk0KUEtBClBLRQpQS1kKUE1aClBPSgpQUEIKUFBLClBQUApQUFEKUFNFClBTRwpQU08KUFVXClBaSApQWkkKUFpTClFCQwpRT1cKUVJXClJBRQpSQlEKUkRDClJETgpSRVQKUkdBClJISQpSSkgKUk1BClJNSQpSTVQKUk5BClJOQgpST1AKUlNBClJTVQpSVkUKUlZUClJWVgpSWlIKU0FCClNCWQpTRE4KU0RWClNGRwpTR08KU0dVClNHWQpTSEIKU0hEClNISApTSFcKU0lUClNKSwpTSloKU0tVClNLWApTTFcKU01BClNNUgpTTVgKU05FClNOUApTTlcKU09XClNPWQpTUEQKU1BSClNSQQpTUlgKU1RDClNURApTVEcKU1RWClNVRwpTVVIKU1ZBClNWSQpTVlAKU1dKClNYSwpTWE8KU1pBClRBQwpUQVAKVEJCClRDUQpUR0oKVElEClRKUQpUS0sKVExBClRNQwpUTUUKVE1KClRNVQpUTkMKVE5XClRQUQpUUk8KVFNIClRTSgpUVFUKVFVPClRVUApUVVIKVFZZClRZRgpUWVIKVUFRClVBUwpVQkoKVUJQClVEUgpVSUgKVUtTClVMSApVTEsKVUxQClVMVgpVUE4KVVJZClVTSwpVU04KVVNVClVUTgpVVFAKVVZFClZBQQpWQ0wKVkNTClZESApWRE0KVkVFClZIQwpWSE0KVklHClZJSgpWS1QKVkxMClZRUwpWWEMKV0FUCldHQQpXSUMKV0lOCldLSgpXTU8KV05BCldOUgpXUkUKV1JHCldSWQpXU04KV1RLClhCSgpYQ0gKWENSClhLUwpYTVMKWFNCClhTQwpZQUEKWUFCCllBQwpZQUsKWUFQCllBVApZQ0QKWUNHCllDTApZQ1kKWURRCllGQQpZR0gKWUdQCllHVgpZR1gKWUhPCllJSwpZSU4KWUlPCllKVApZS0YKWUxICllOQwpZTlMKWU9KCllPUApZUEwKWVBOCllQWQpZUUMKWVFVCllRWQpZUVoKWVJCCllSRwpZU1kKWVRFCllUUQpZVU0KWVVYCllXQgpZV0oKWVdMCllYUApZWFgKWVlCCllZVQpZWkcKWVpUClpBVApaQkYKWkVNClpGTgpaSFkKWklHClpLRQpaTFQKWk9TClpQQgpaVEIKWlVNCkFBVApBQVkKQUJJCkFCTQpBQlIKQUJTCkFCWQpBQ1IKQUNUCkFDWgpBREsKQUVZCkFGTApBRloKQUdCCkFHTgpBR1gKQUhOCkFKUgpBS0IKQUtLCkFMTwpBTFcKQU5HCkFOUgpBTlMKQU5WCkFPRQpBUEYKQVFBCkFSQwpBUk0KQVJXCkFTVgpBVEEKQVRDCkFURApBVUMKQVVHCkFVSwpBVVIKQVVZCkFWVgpBWEsKQVlQCkJBWQpCQVoKQkRCCkJEUApCRFUKQkVKCkJGRgpCRlYKQkhCCkJISgpCSFIKQkhVCkJJTQpCSVIKQkpCCkJKSQpCS00KQktaCkJMVgpCTVcKQk5TCkJQTApCUFQKQlFLCkJSUQpCUlIKQlNDCkJTRApCU08KQlRNCkJVTgpCVVcKQlZCCkJWSApCVlMKQldBCkJXSwpCWEIKQlhSCkJZTwpCWkwKQlpPCkNBSApDQUoKQ0FMCkNCSApDQk8KQ0NLCkNEQwpDRUQKQ0VaCkNHSQpDR00KQ0hVCkNJQwpDSVAKQ0lVCkNJWApDSVoKQ0pBCkNKTQpDS0gKQ0taCkNMRApDTE0KQ01HCkNNUApDTVUKQ01YCkNORApDTk0KQ05QCkNOWQpDUEMKQ1BECkNQRQpDUFgKQ1JNCkNTRwpDU0gKQ1RDCkNUTQpDVU0KQ1ZNCkNYQgpDWEgKQ1lQCkNZU0cKQ1lYCkNZWgpDWkUKQ1pTCkNaVQpEQlEKRENOCkRDWQpESEkKREhNCkRITgpESUoKRElOCkRMWgpETkQKRE9MCkRQTwpEUksKRUFFCkVBVApFQVUKRURPCkVHRQpFR04KRUdTCkVKQQpFSkgKRUtPCkVMQwpFTEYKRUxVCkVMVgpFTUQKRU5BCkVOSApFUk4KRVNDCkVTTApFVFIKRVVYCkVZUApGSlIKRkxBCkZMRwpGTE8KRk1BCkZNSQpGT0UKRlVOCkZVTwpGVVQKR0FPCkdCQgpHQ0sKR0NOCkdERQpHRFYKR0RaCkdFVApHRk4KR0dHCkdHVwpHSFQKR0lMCkdKQQpHTEgKR0xPCkdNQQpHTVoKR09QCkdQQgpHUEkKR1BTCkdSVwpHVFIKR1VDCkdWUgpHV0wKR1lBCkhBQwpIRE0KSEROCkhHTgpISUIKSElECkhLSwpITVYKSE5NCkhPQgpIT00KSE9OCkhUTUIKSFROCkhVUEEKSFVVCkhWRApIVk4KSFZSCkhZRwpJQUEKSUFPCklBUgpJQkEKSUNJCklGSgpJRk8KSUdHCklJTApJS0kKSUtPCklLUwpJTEQKSUxJCklMUApJTFIKSUxZCklPQQpJUEgKSVBJCklQVApJUkoKSVJLCklSWgpJU0UKSVRCCklVRQpJV0oKSVdLCklYRwpJWk8KSkFMCkpCUgpKR0EKSkxOCkpOWApKT0UKSk9MCkpPUwpKUFIKSlFFCkpTSQpKU1IKSlNZCktBRApLQUoKS0FPCktBVApLQVcKS0FaCktDQQpLQ1QKS0RVCktFUApLRlAKS0ZTCktHQwpLR1AKS0dUCktIRApLSFMKS0lECktLRQpLS0oKS0xXCktNRQpLTVMKS05RCktPUApLT1MKS1BWCktRQQpLUlAKS1JZCktTTwpLVEUKS1RMCktVSwpLVU8KS1VVCktVVgpLVkMKS1ZLCktXVApLWUsKS1lQCktZWgpLWkkKS1pSCktaUwpMQUkKTEFNCkxBTwpMQVIKTEFXCkxCRgpMQ1gKTERVCkxFQQpMRUMKTEVICkxFTgpMRVEKTEZSCkxHSQpMSkEKTEtCCkxLRwpMTU4KTE5KCkxOUwpMT0UKTFBECkxQVApMUFkKTFFNCkxTWQpMVEQKTFRJCkxUTwpMVUgKTFVPCkxVUgpMVVcKTFdOCkxYRwpMWUgKTFlQCkxaQwpNQU0KTUFRCk1BWgpNQkUKTUJMCk1CVApNQ0UKTUNLCk1DUApNQ1YKTURVCk1FQwpNRUUKTUVJCk1GVQpNR0gKTUdTCk1HVApNSEMKTUhHCk1LRwpNS1EKTUxPCk1MWQpNTUgKTU1PCk1OQQpNT0QKTU9JCk1PVQpNUVgKTVJECk1SWgpNU0wKTVNTCk1TVQpNU1cKTVNaCk1USgpNVE0KTVRTCk1UVApNVUUKTVVLCk1XQQpNV0YKTVhWCk1ZUQpNWVcKTVpMCk5BSApOQVcKTklCCk5MRApOTEcKTkxUCk5PUApOUVUKTlJLCk5TVApOVFEKTlRYCk5WQQpOVksKTllJCk9BRwpPQUwKT0JPCk9CWQpPRE8KT0RZCk9FUgpPR0QKT0dMCk9HUwpPR1oKT0lNCk9LTApPTEEKT0xDCk9MRgpPTFAKT01PCk9NUgpPTkQKT05KCk9TVwpQQUgKUEFIVgpQQVMKUEFWClBCTwpQQlUKUERTClBEVApQRVMKUEVUClBFWgpQRlEKUEdWClBIVwpQSUIKUElIClBJTgpQSVAKUElVClBJWgpQSkcKUEtCClBLUgpQTE4KUExPClBNWQpQTkEKUE9HClBPSQpQUEcKUFBOClBRSQpQUkEKUFJDClBSSApQUkkKUFNKClBTTQpQU1MKUFRHClBUSApQVEoKUFRVClBVQgpQVUUKUFVHClBWQQpQVkMKUFdFClBYTQpQWE8KUFlIClBZWQpQWkIKUVVPClJBSApSQUoKUkNCClJDSApSQ00KUkREClJFUwpSR0sKUkdTClJIRApSSUIKUklXClJKTApSS0QKUk5MClJOTgpST0kKUk9PClJPVwpSUkcKUlJTClJTRApSVEEKUlVBClJVUwpSVVQKUlZEClJWTgpSWFMKU0NLClNDVApTQ1kKU0NaClNERQpTREcKU0RQClNEWQpTRkwKU0ZOClNHRApTSEwKU0hNClNIUgpTSFgKU0pFClNKSQpTSkwKU0pUClNLRQpTS08KU0xLClNMTQpTTE4KU0xRClNMWApTTUsKU01MClNOTwpTTlYKU09NClNQUwpTU1IKU1NZClNUWgpTVUoKU1VYClNWTApTVloKU1hYClNZTQpTWU8KU1lRClRBRwpUQVkKVEJOClRCUApUQlQKVEJXClRDQgpUQ0cKVENPClREWApURUIKVEVFClRFUQpUR0gKVEdJClRHUgpUSE4KVEhTClRIVQpUSVUKVEtEClRLUApUS1MKVExKClRNSQpUTUwKVE1UClRNVwpUTkoKVE5OClRPRwpUT1UKVFFMClRSRQpUUlIKVFJVClRTVApUVEEKVFRKClRUUQpUVFQKVFVBClRVQwpUVUcKVFVJClRWRgpUV0YKVFhLClVESgpVRU8KVUlJClVJTgpVSVAKVUtBClVLWApVTEcKVUxPClVNRApVTk4KVVJFClVSRwpVUk1HClVSUwpVU1QKVVRUClVZTApVWVUKVkJWClZDVApWREEKVkRCClZEWgpWRUwKVkdBClZHWgpWSUtBClZJTgpWSVMKVktHClZMRApWTFMKVkxWClZMWQpWUFkKVlJDClZVUApWVVMKV0FHCldCTQpXQlEKV0VJCldHUApXSEsKV0pVCldMSApXTEsKV01SCldNWApXTlAKV1JMCldTWgpXWUEKWEZXClhHUgpYS0gKWFRHCllCUgpZRFAKWUVTCllGSgpZRlMKWUdLCllHWgpZSUUKWUtNCllMQwpZTEUKWUxMCllOWQpZT0cKWU9MCllQQwpZUE8KWVBSCllQVwpZUUwKWVJBCllVQgpZVVMKWVZNCllXSApZWENNCllYSApZWUYKWVpQCllaUgpZWloKWkZNClpLRwpaTVQKWk5FClpRWgpaU0UAQW1zdGVyZGFtCkZyYW5rZnVydApQYXJpcwpJc3RhbmJ1bApBdGxhbnRhCkNoaWNhZ28KQmVpamluZwpNdW5pY2gKRGFsbGFzLUZvcnQgV29ydGgKTW9zY293CkR1YmFpCkxvbmRvbgpEZW52ZXIKSG91c3RvbgpMb25kb24KQmFyY2Vsb25hClJvbWUKTmV3IFlvcmsKTWFkcmlkCkJydXNzZWxzCk5ld2FyawpMb25kb24KU2hhbmdoYWkKTG9zIEFuZ2VsZXMKTWFuY2hlc3RlcgpEdWVzc2VsZG9yZgpUb3JvbnRvCkd1YW5nemhvdQpEdWJsaW4KTW9zY293CkNoYXJsb3R0ZQpWaWVubmEKTWlhbWkKWnVyaWNoCkRldHJvaXQKSG9uZyBLb25nCkxhcyBWZWdhcwpTZW91bApNaW5uZWFwb2xpcwpXYXNoaW5ndG9uClBhbG1hIGRlIE1hbGxvcmNhClN0b2NraG9sbQpTaW5nYXBvcmUKUGhpbGFkZWxwaGlhCkNvcGVuaGFnZW4KUGFyaXMKQmFuZ2tvawpNYWxhZ2EKRG9oYQpNaWxhbm8KU3QuIFBldGVyc2J1cmcKS3VhbGEgTHVtcHVyCkJlcmxpbgpKZWRkYWgKQ2hlbmdkdQpTYW4gRnJhbmNpc2NvCkF0aGVucwpUb2t5bwpPc2xvCkJvc3RvbgpMaXNib24KT3JsYW5kbwpUYWlwZWkKR2VuZXZhCklzdGFuYnVsCkRlbGhpCkZvcnQgTGF1ZGVyZGFsZQpBbGljYW50ZQpNb250cmVhbApLdW5taW5nCk1leGljbyBDaXR5ClByYWd1ZQpDb2xvZ25lClNlYXR0bGUKQ2FzYWJsYW5jYQpTYW8gUGF1bG8KU2FsdCBMYWtlIENpdHkKV2FzaGluZ3RvbgpQaG9lbml4CkFidSBEaGFiaQpFZGluYnVyZ2gKSGVsc2lua2kKTmljZQpDaG9uZ3FpbmcKSGFtYnVyZwpMb25kb24KU3lkbmV5ClRlbmVyaWZlClhpJ2FuCk11bWJhaQpNYXJzZWlsbGUKU2hlbnpoZW4KQ2hhcmxlcm9pCkdyYW4gQ2FuYXJpYQpCaXJtaW5naGFtCkNhaXJvCkNhbmN1bgpKb2hhbm5lc2J1cmcKU3R1dHRnYXJ0CkJlcmdhbW8KUml5YWRoClNoYXJqYWgKVGVsLWF2aXYKTWFuaWxhCldhcnNhdwpCdWRhcGVzdApMeW9uCk1hbHRhClZhbmNvdXZlcgpDaGljYWdvCkFkZGlzIEFiYWJhCkJvZ290YQpUb2t5bwpCcmlzdG9sClZlbmljZQpNb3Njb3cKQmFsdGltb3JlCkhhbmd6aG91ClBhbmFtYSBDaXR5CkNoYW5nY2hhCk5ldyBZb3JrClhpYW1lbgpCZXJsaW4KVGFtcGEKQnVjaGFyZXN0ClJpZ2EKU2hhbmdoYWkKTmFpcm9iaQpNdWxob3VzZQpZZWthdGVyaW5idXJnCkFudGFseWEKUGlzYQpXdWhhbgpBbGdpZXIKQm9sb2duYQpKYWthcnRhCkZhcm8KRWluZGhvdmVuCkdsYXNnb3cKSGVyYWtsaW9uCktpZXYKUG9ydG8KU2hlbnlhbmcKU3QuIExvdWlzCkJyaXNiYW5lClR1bmlzCkNhbGdhcnkKQmVhdXZhaXMKSWJpemEKSGFyYmluClBvcnRsYW5kCkFycmVjaWZlCkRhbGlhbgpFYXN0IE1pZGxhbmRzCk9zYWthCkt1d2FpdApTYW4gRGllZ28KVGFzaGtlbnQKVmFsZW5jaWEKQW1tYW4KQ2xldmVsYW5kCkxpbWEKTHV4ZW1idXJnCk5hbnRlcwpaaGVuZ3pob3UKRnVlcnRldmVudHVyYQpMYXJuYWNhCk1lbGJvdXJuZQpUaGVzc2Fsb25pa2kKVXJ1bXFpCk11c2NhdApOYW5qaW5nClFpbmdkYW8KSG8gQ2hpIE1pbmggQ2l0eQpIb25vbHVsdQpLcmFrb3cKTm92b3NpYmlyc2sKQmVsZ3JhZGUKSGFubm92ZXIKTGVlZHMKTmFwbGVzClJob2RvcwpUaWFuamluCkNhbXBpbmFzCkF1Y2tsYW5kClJvbWUKQ2F0YW5pYQpSaW8gRGUgSmFuZWlybwpHZXJvbmEKU2FuZm9yZApCb3JkZWF1eApIb3VzdG9uCk5ld2Nhc3RsZQpNYXJyYWtlY2gKU2FuIEp1YW4KQmVyZ2VuCkJhbmdrb2sKR3VpeWFuZwpMaXZlcnBvb2wKUHVudGEgQ2FuYQpOYXNodmlsbGUKQ2luY2lubmF0aQpEYW1tYW0KRnV6aG91CkdkYW5zawpIYWhuClRvdWxvdXNlCkNhcmFjYXMKSGFub2kKVGFpeXVhbgpWaWxuaXVzCkl6bWlyCkFsbWEtYXRhCkJlaXJ1dApCcmFzaWxpYQpCdWVub3MgQWlyZXMKQW5rYXJhClRlaHJhbgpOYW5uaW5nCkJyZW1lbgpMYWdvcwpLYW5zYXMgQ2l0eQpNYWRpbmFoCk5hZ295YQpBdXN0aW4KRHVicm92bmlrCkRlbnBhc2FyCkJhaHJhaW4KQmFyaQpDb2xvbWJvCkR1YmFpCkJ1ZW5vcyBBaXJlcwpHdWFkYWxhamFyYQpHdWlsaW4KTWluc2sgMgpTYW50aWFnbwpTb2ZpYQpTYW55YQpKaW5hbgpCYW5nYWxvcmUKQmVpamluZwpCaWxsdW5kCktlcmt5cmEvY29yZnUKQ2hhbmlhCkJha3UKTWFzaGhhZApOZXcgT3JsZWFucwpQYWxlcm1vClJhbGVpZ2gtZHVyaGFtCkNhZ2xpYXJpCkhhaWtvdQpOYW5jaGFuZwpMdWFuZGEKTWFkcmFzCk1hY2F1Ck5hc3NhdQpOaW5ibwpXZWV6ZQpJc2xhbWFiYWQKUGVydGgKU2FuIEpvc2UKU2V2aWxsYQpUcmV2aXNvCkVkbW9udG9uCkhvaGhvdApLYW9oc2l1bmcKS2FyYWNoaQpQaXR0c2J1cmdoClNwbGl0ClN0YXZhbmdlcgpLb2xrYXRhClNhcHBvcm8KRnVrdW9rYQpMb25kb24KQnVzYW4KQmlsYmFvCkJlbG8gSG9yaXpvbnRlCkhlZmVpCkluZGlhbmFwb2xpcwpLcmFzbm9kYXIKT2FrbGFuZApSeWdnZQpTYW4gQW50b25pbwpBbmNob3JhZ2UKRGhha2EKS2VmbGF2aWsKTGFob3JlClNoaWppYXpodWFuZwpQaGlsaXBzYnVyZwpUZWhlcmFuClRzZWxpbm9ncmFkCkNoZWp1CkNvbHVtYnVzClllcmV2YW4KSGF2YW5hCkxhbnpob3UKTWlsYW4KT2xiaWEKRm9ydCBNeWVycwpXZW56aG91CkhhbGlmYXgKTWVzYQpEYWthcgpHb3RoZW5ib3JnClBodWtldApMaWxsZQpNZW1waGlzCk1vbnRlcnJleQpOdWVybmJlcmcKUG9ydCBNb3Jlc2J5ClNhbiBTYWx2YWRvcgpUaWp1YW5hCkFsZ2hlcm8KRHVzaGFuYmUKS2F0aG1hbmR1ClN0b2NraG9sbQpPa2luYXdhClN0LiBQZXRlcnNidXJnClRyb25kaGVpbQpXcm9jbGF3CkFjY3JhCktvdGEgS2luYWJhbHUKQ2Fpcm5zCkZ1bmNoYWwKSmVyc2V5CktvcwpNaWx3YXVrZWUKQ29yawpQYXBlZXRlClJvdHRlcmRhbQpTYW50byBEb21pbmdvClNhbiBKb3NlClNhbHZhZG9yClNhbmRlZmpvcmQKWWluY2h1YW4KWmh1aGFpCkFiZXJkZWVuCkJlbGZhc3QKQ2VidQpDaGFuZ2NodW4KRGFsYW1hbgpEb3J0bXVuZApLcmFzbm95YXJzawpNb250ZWdvIEJheQpZYW5nb24KU2FjcmFtZW50bwpUb3Jpbm8KTGVpcHppZwpMaWppYW5nCk1hbGUKRW5maWRoYQpQb3J0byBBbGVncmUKVGFsbGlubi11bGVtaXN0ZSBJbnRlcm5hdGlvbmFsClRyYXBhbmkKWmFncmViCkthdG93aWNlClBsYWlzYW5jZQpBZGVsYWlkZQpBamFjY2lvCldpbmRzb3IgTG9ja3MKU2FvIFBhdWxvCkNoaWFuZyBNYWkKRmxvcmVuY2UKSHVyZ2hhZGEKSXJrdXRzawpKYWNrc29udmlsbGUKTWVub3JjYQpTaGFubm9uClN1cmFiYXlhClN0cmFzYm91cmcKV2Fyc2F3Ck90dGF3YQpPcmFuamVzdGFkCkNoaXNpbmF1ClBhcGhvcwpTYW5hYQpUYmlsaXNpClF1aXRvCkN1cml0aWJhCkRhbGxhcwpEamVyYmEKTmFuZGkKU2hhbnRvdQpTaGlyYXoKVHJpcG9saQpaYWRhcgpBbGJ1cXVlcnF1ZQpBYnVqYQpBbnRpZ3VhCkJhc3RpYQpLaGFydG91bQpNeXJ0bGUgQmVhY2gKT3JhbgpXZXN0IFBhbG0gQmVhY2gKVGFpY2h1bmcKTG91aXN2aWxsZQpTb3V0aGFtcHRvbgpVanVuZyBQYW5kYW5nClZpbGxhZnJhbmNhCllhbnRhaQpXaW5uaXBlZwpBZ2FkaXIKQmV0aGVsCkNhcGUgVG93bgpEYXIgRXMgU2FsYWFtCkJpc2hrZWsKT3Nha2EKTGp1YmxqYW5hCk9rbGFob21hIENpdHkKUm9zdG92ClNhbnRpYWdvClNhbiBKb3NlIERlbCBDYWJvClNrb3BqZQpTYW50YSBBbmEKTGFtZXppYQpBYmlkamFuCkJvZHJ1bQpDaHJpc3RjaHVyY2gKS29jaGkKQ2FyZGlmZgpEb3VhbGEKTWVtbWluZ2VuCkd1YXRlbWFsYSBDaXR5CkthemFuCkthaHVsdWkKUHJlc3R3aWNrClByb3ZpZGVuY2lhbGVzClBvcnQtb2Ytc3BhaW4KUHVlcnRvIFZhbGxhcnRhClNhbHpidXJnCkFudGFuYW5hcml2bwpQb3J0LXZpbGEKV2VsbGluZ3RvbgpCaXJtaW5naGFtCkJ1ZmZhbG8KQ2hhcmxlc3RvbgpDb3Rvbm91CkRhbmFuZwpEYXJ3aW4KRXJiaWwKS2luc2hhc2EKR3JhbmQgUmFwaWRzCkdyZWVudmlsbGUKQWxleGFuZHJpYQpLaWV2CktoYWJhcm92c2sKU2FtYXJhCk1vbnRwZWxsaWVyCk1pcmkKT21haGEKUGVuYW5nClNpZW0tcmVhcApUcm9tc28KWWFrdXRzawpRdWViZWMKQWxiYW55CkJyaW5kaXNpCkJyaWRnZXRvd24KV2lsbGVtc3RhZApEb25nc2hlbmcKRW50ZWJiZQpFeGV0ZXIKR2VvcmdldG93bgpHb3RoZW5ib3JnCkFnYW5hCkd1YXlhcXVpbApIb25pYXJhCktpbmdzdG9uCkthdW5hcwpLaHVkemhhbmQKTm9yZm9sawpQb3puYW4KUHJvdmlkZW5jZQpSaWNobW9uZApTaGFybSBFbCBTaGVpa2gKU3QuIFRob21hcwpUeXVtZW4KVGFpcGVpClVmYQpXdXhpClhpbmluZwpBZGVuClNvY2hpCkJlbGVtCkJlbGZhc3QKQnJhdGlzbGF2YQpDYWxpY3V0CkN1aWFiYQpDbHVqLW5hcG9jYQpDYWxpCkNoYW5nemhvdQpEcmVzZGVuCkZhaXJiYW5rcwpLYXJsc3J1aGUvQmFkZW4tQmFkZW4KRm9ydGFsZXphClF1YW56aG91Ckx1c2FrYQpNYW5hdXMKUmlvIE5lZ3JvClB1bnRhIEdvcmRhClJlY2lmZQpSb2NoZXN0ZXIKUmlvIERlIEphbmVpcm8KVGlyYW5hClR1bHNhCkh1YW5nc2hhbgpYdXpob3UKWXVuY2hlbmcKU2lvdXggTG9va291dApZZWxsb3drbmlmZQpBaG1lZGFiYWQKQmFvdG91CkJvdXJuZW1vdXRoCkJhdGFtCkRlcyBNb2luZXMKR2Vub2EKS2lnYWxpCkxpdHRsZSBSb2NrCkxhIFBhegpNdXJjaWEKUG9udGEgRGVsZ2FkYQpQZXNoYXdhcgpQcmlzdGluYQpQYWxtIFNwcmluZ3MKQWt0YXUKU2FudGFuZGVyClRlbmVyaWZlClRyaXZhbmRydW0KS25veHZpbGxlCkJhbWFrbwpCb2lzZQpEYXl0b24KRmVzCldoaXRlIFBsYWlucwpMaWJyZXZpbGxlCkxvbWUKTHZvdgpNaWFueWFuZwpNaW5lcmFsbnllIFZvZHkKUHVlcnRvIFBsYXRhClJldXMKQW1pbGNhciBDYWJyYWwKU3lyYWN1c2UKVHVjc29uClZpZW50aWFuZQpKZXJlegpCZWloYWkKU3RvY2tob2xtCkJvZG8KQmVsaXplIENpdHkKR3Vlcm5zZXkKTml6aG5peSBOb3Znb3JvZApFc2ZhaGFuCkthYnVsCkFsbWVyaWEKTGliZXJpYQpMaGFzYQpNYXB1dG8KQ29ubmF1Z2h0Ck5vbWUKT21zawpPbnRhcmlvCk91YWdhZG91Z291ClBobm9tLXBlbmgKUHJhaWEsIFNhbnRpYWdvIElzbGFuZApTYW4gUGVkcm8gU3VsYQpTZW5kYWkKVmxhZGl2b3N0b2sKQWh3YXoKQmFsaWtwYXBhbgpCYW5kYXIgU2VyaSBCZWdhd2FuCkNoZWx5YWJpbnNrCkdyZWVuc2Jvcm8KSGFyYXJlCkxpbnlpCk1hbmNoZXN0ZXIgTkgKUG9ybGFtYXIKUHVsYQpSZW5vClNvdXRoZW5kClRyZW50b24KVWxhbiBCYXRvcgpCZW50b252aWxsZQpZaWNoYW5nCllpd3UKQWFsYm9yZwpCYWdoZGFkCkJpYXJyaXR6LWJheW9ubmUKQm9hIFZpc3RhCkR1cmJhbgpFbCBQYXNvClNlb3VsCkhlcm1vc2lsbG8KRGppYm91dGkKWW9neWFrYXJ0YQpLdWNoaW5nCkxleGluZ3RvbiBLWQpMaWFueXVuZ2FuZwpMaXV6aG91CkNvb2xhbmdhdHRhCk9zaApLb3R6ZWJ1ZQpQb3J0LWF1LXByaW5jZQpQb2ludGUtYS1waXRyZQpTdC4tZGVuaXMKU2F2YW5uYWgKU2FyYWpldm8KV2luZGhvZWsKVGh1bmRlciBCYXkKWWFuZ3pob3UKVG9yb250bwpTdC4gSm9obidzClpoYW5qaWFuZwpaYWt5bnRob3MKWnVueWkKQmlsbGluZ3MKQmFuZGFyIEFiYmFzCkJlcm4KQnVyYmFuawpCcmF6emF2aWxsZQpEb25ldHNrCkRheW9uZwpGcmllZHJpY2hzaGFmZW4KRmxvcmlhbm9wb2xpcwpGcmVldG93bgpHdXdhaGF0aQpIdWFpIEFuCldpY2hpdGEKSm9ob3IgQmFocnUKSnVuZWF1CkxvbmcgQmVhY2gKSGFycmlzYnVyZwpNYWxtb2UKTW9udGV2aWRlbwpOJ2RqYW1lbmEKRWwgQXJvdWkKWWFvdW5kZQpPZGVzc2EKQmVsbyBIb3Jpem9udGUKUHVuZQpQb3J0bGFuZApSaWJlaXJhbyBQcmV0bwpTdXJndXQKTmF1c29yaQpLdWFsYSBMdW1wdXIKUG9kZ29yaWNhClRhbmdlcgpUaW1pc29hcmEKSGV3YW5kb3JyYQpTYW50YSBDcnV6CllhbmNoZW5nCkFiaGEKQXNoa2hhYmFkCkJlbmdoYXppCkJyZXN0CkJvdXJnYXMKQWtyb24KQ2hpdHRhZ29uZwpDZWRhciBSYXBpZHMKQ2hhbmd6aGkKQ2FsdmkKQ29yZG9iYQpDb2xvcmFkbyBTcHJpbmdzCkNvbnN0YW50aW5lCkZyZXNubwpGb3J0LWRlLWZyYW5jZQpNdW5zdGVyCkdvYQpHcmF6CkdvaWFuaWEKSW52ZXJuZXNzCklzbGlwCk15a29ub3MKS2lsaW1hbmphcm8KVGhpcmEKS29uYQpLaXJrd2FsbApLYWdvc2hpbWEKTGlodWUKTHV6aG91Ck1hbmFkbwpNYWRpc29uCk1hYXN0cmljaHQKTmFnYXNha2kKTm9yaWxzawpQZW5zYWNvbGEKUnplc3pvdwpUYWJyaXoKVGVndWNpZ2FscGEKUm9uY2hpIERlIExlZ2lvbmFyaQpWYXJhZGVybwpOYWlyb2JpCktlbG93bmEKUmFua2luIElubGV0CldhYnVzaApHb29zZSBCYXkKQWRhbmEKQWxlc3VuZApBbWJvbgpBbmNvbmEKQXN1bmNpb24KRGVsIEJhamlvCkJ1cmxpbmd0b24KQ29sdW1iaWEKQ2FyY2Fzc29ubmUKQ2FtcG8gR3JhbmRlCkNoaWZlbmcKQ2hpaHVhaHVhCkR6YW91ZHppCkdhc3NpbQpGYXJnbwpGcmVlcG9ydApGb3J0IFdheW5lClNwb2thbmUKSGF1Z2VzdW5kCklzbGUgT2YgTWFuCk1hbmdhbG9yZQpLYWxpbmluZ3JhZApOaWlnYXRhCkdhbnpob3UKTGltb2dlcwpQcmF5YQpNb25hc3RpcgpNb2xpbmUKTmF0YWwKTm92eSBVcmVuZ295Ck1hbnpob3VsaQpBdmlsZXMKUGVvcmlhClJvYXRhbgpTYW50bwpTYWlwYW4KVG9sdWNhClRhbXBlcmUKVG93bnN2aWxsZQpLbyBTYW11aQpVbGFuLXVkZQpWb2xnb2dyYWQKSXFhbHVpdApRdXVqanVhcQpTZXB0LWlsZXMKQWxsZW50b3duCkF0bGFudGljIENpdHkKQXNtYXJhCkJhbmR1bmcKQmVsbGluZ2hhbQpCbGFja3Bvb2wKQmV6aWVycwpDaGlta2VudApDaGFybGVzdG9uCkNvenVtZWwKSmF5YXB1cmEKRG5lcHJvcGV0cm92c2sKRG9taW5pY2EKRGF2YW8KQmVyZ2VyYWMKQmVsZ29yb2QKRXVnZW5lCkZpZ2FyaQpTaW91eCBGYWxscwpGdXlhbmcKTm91bWVhCkhhbW1lcmZlc3QKTW91bnQgSGFnZW4KSGlyb3NoaW1hCkhhaWxhcgpIb2xndWluCktoYXJrb3YKSHVudHN2aWxsZQpDaGl0YQpNb3VudCBJc2EKSmFja3NvbgpKaW5naG9uZ2dhc2EKSmluaW5nCkthbmF6YXdhCkt1dGFpc2kKTmFkemFiCkx1Y2tub3cKTGEgUm9tYW5hCkx1b3lhbmcKTW9tYmFzYQpNeXRpbGluaQpNYXphdGxhbgpOaWFtZXkKTml6aG5ldmFydG92c2sKTmFqYWYKTm91YWtzY2hvdHQKTmFtYW5nYW4KTm91bWVhCk91amRhClBvaW50ZS1ub2lyZQpQZXNjYXJhClByZXZlemEKQXZhcnVhClJhYmF0Ck11a2FsbGEKUmVubmVzClJvYW5va2UgVkEKU291dGggQmVuZApNYWhlClNwcmluZ2ZpZWxkClNpYWxrb3QKU2VtYXJhbmcKTWFsYWJvClRhaWYKVWJlcmxhbmRpYQpZdXpobm8tc2FraGFsaW5zawpWYXJuYQpWZXJhIENydXoKVml0b3JpYQpXdXlpc2hhbgpYaWFuZ2ZhbgpSZWdpbmEKUmVkIExha2UKU2Fza2F0b29uClphbnppYmFyCkFhcmh1cwpTYW4gQW5kcmVzIElzbGFuZApBcmFjYWp1CktpbmcgU2FsbW9uCkFsdGEKQW5pYWsKQWxpY2UgU3ByaW5ncwpBc2hldmlsbGUKQmVybXVkYQpCcm9vbWUKQmxvb21pbmd0b24KQ3VuYWd1YQpDaGFuZ2RlCkNoYXR0YW5vb2dhCkNvbWlzbwpDb25ha3J5CkFuZ2VsZXMgQ2l0eQpDYXJ0YWdlbmEKRG9uY2FzdGVyLCBTaGVmZmllbGQKTmljb3NpYQpNZWRlbGxpbgpLZXkgV2VzdApGbGludApHYWJlcm9uZQpQb2ludCBTYWxpbmVzCkdvZHRoYWFiCkdyb25pbmdlbgpIYXJnZWlzYQpLaGFudHktTWFuc2l5c2sKSGF0YXkKSWxvaWxvClN1bGF5bWFuaXlhaApKYWlwdXIKSmluZ2RlemhlbgpKdWJhCkthbm8KS2lzaCBJc2xhbmQKS2FsaWJvCkthbGFtYXRhCktyaXN0aWFuc2FuZApMdWJib2NrCkxpZWdlCkxpbnoKTGEgUm9jaGVsbGUKTWFyYWJhCk1hcmFjYWlibwpNYW5kYWxheQpNZW5kb3phCk1hbmFndWEKTWFyaW5nYQpNb2dhZGlzaHUKTWVyaWRhCk11bHRhbgpNYXRzdXlhbWEKTmFncHVyCk5vcndpY2gKT2theWFtYQpQYWRlcmJvcm4KUGFsZW1iYW5nClBhc2NvClJhc2h0ClJpamVrYQpTYWxla2hhcmQKU2FvIEx1aXMKU2Ftb3MKU2FudGlhZ28KTGFqZXMgKHRlcmNlaXJhIElzbGFuZCkKVG9uZ2xpYW8KUXVldHRhCktvYmUKVmFkc8O4ClZpbGxhaGVybW9zYQpWaXNoYWtoYXBhdG5hbQpXYW54aWFuCkt1dWpqdWFyYXBpawpZZW5ibwpQcmluY2UgR2VvcmdlClZpY3RvcmlhClphcmFnb3phCkFubmFiYQpBZ3Vhc2NhbGllbnRlcwpOYW1wdWxhCkFucWluZwpBc3RyYWtoYW4KQXBwbGV0b24KQmVyYmVyYQpCYW5qYXJtYXNpbgpCaWppZQpCYW5qdWwKQm9yYSBCb3JhClNhbiBDYXJsb3MgRGUgQmFyaWxvY2hlCkJhcnJvdwpCYXNyYWgKQm96ZW1hbgpDb2NoYWJhbWJhCkNoZXJlcG92ZXRzCkNvaW1iYXRvcmUKQ3VsaWFjYW4KRGF0b25nCktlZmZhbGxpbmlhCkhhcnN0YWQvTmFydmlrCkx1YnVtYXNoaQpHZW9yZ2V0b3duCkdyZWF0IEZhbGxzCkF0eXJhdQpXZXN0ZXJsYW5kCk1vcm9uaQpIYXJsaW5nZW4KWmhvdXNoYW4KSHVhbmd5YW4KSWFzaQpGb3ogRG8gSWd1YWN1CklsaGV1cwpJc2hpZ2FraQpKaWFtdXNpCktvdGEgQmFocnUKTWl5YXpha2kKS3Jpc3RpYW5zdW5kCktldGNoaWthbgpMYSBDZWliYQpMb25kcmluYQpMaWxvbmd3ZQpMdWFuZyBQcmFiYW5nCkx1eG9yCk1pZGxhbmQKTWFkYW5nCk1hY2VpbwpNZWRmb3JkCk1vcmVsaWEKTWlzc291bGEKTml6aG5la2Ftc2sKTmRvbGEKTmFueWFuZwpOYWR5bQpaYW5kZXJ5ClBla2FuYmFydQpUb2t1YQpSYXBpZCBDaXR5ClRyZWxldwpNb25yb3ZpYQpSYWlwdXIKR3VzdGF2aWEKU2FudGlhZ28gRGUgQ3ViYQpTb25kcmVzdHJvbQpDYXN0cmllcwpTYW50YSBDcnV6IERlIExhIFBhbG1hClN6Y3plY2luClRyaW5pZGFkClR1cmt1ClRhbGxhaGFzc2VlClRhYnVrClRyYWJ6b24KVXJnZW5jaApZdWxpbgpXZWlmYW5nCllpYmluCkludXZpawpGb3J0IE1jbXVycmF5Ck1vbmN0b24KWmFoZWRhbgpad2VpYnJ1ZWNrZW4KTmFudHVja2V0CkFtYXJpbGxvCkFudG9mYWdhc3RhCkFya2hhbmdlbHNrCkFtcml0c2FyClNjcmFudG9uCkFkcmFyCkJhcnJhbnF1aWxsYQpCaHViYW5lc3dhcgpCZWlyYQpCYW5nb3IKQmFyY2Vsb25hCkJyb25ub3lzdW5kCktyYWxlbmRpamsKUG9ydG8gU2VndXJvCkNhbmJlcnJhCkNsZXJtb250LUZlcnJhbmQKQ2hhcmxvdHRlc3ZpbGxlIFZBCkNpdWRhZCBKdWFyZXoKQ29tb2Rvcm8gUml2YWRhdmlhCkRvbmd5aW5nCkVyZnVydApGZXJnYW5hCkdhbGVuYQpHcmVhdCBFeHVtYQpHcmFuZCBKdW5jdGlvbgpBbGFueWEKSGFuZGFuCkhha29kYXRlCkhhc3NpIE1lc3Nhb3VkCkhhbWkKTWF0dGFsYQpJbmRvcmUKV2lsbWluZ3RvbgpJbm5zYnJ1Y2sKUWlhbmppYW5nCkpvYW8gUGVzc29hCktyYWJpCkthcmFnYW5kYQpLZXJyeQpLaXJrZW5lcwpLdW1hbW90bwpLdXBhbmcKS2FycmF0aGEKTGFuc2luZwpMYSBQYXoKTGEgQ29ydW5hCkxhcgpMdWJsaW4KTXVkYW5qaWFuZwpNZWhhbW4KTWFyc2ggSGFyYm9yCk1pcm55agpNb2xkZQpNb250ZXJleQpNYXVuCk5hbmNob25nCkNoYXJsZXN0b3duCk5hZ295YQpPdWFyZ2xhClBhbmFtYQpQdWVibGEKUG9ydCBIZWRsYW5kClBhbmdrYWxhbiBCdW4KUGVtYmEKR3VheWFuYQpSZWRtb25kLUJlbmQKUmFuZ2lyb2EKUmlvIEdhbGxlZ29zCkJhYmVsdGh1YXAKU2FudGEgQmFyYmFyYQpTaWJ1ClN5a3R5dmthcgpTYW8gSm9zZSBEbyBSaW8gUHJldG8KQmFzc2UgVGVycmUKU2FtYXJrYW5kClNhbGFsYWgKU2FuIEx1aXMgUG90b3NpClNhbnRhIENsYXJhClNvcm9uZwpTYXJhc290YQpTYW50YXJlbQpTcmluYWdhcgpUYWl6ClRha2FtYXRzdQpUZXRlClRlcmVzaW5hClRpdmF0ClRvYW1hc2luYQpUb3lhbWEKVG9ycmVvbgpUdXJiYXQKVW1lYQpWYWxlbmNpYQpWYXJhbmFzaQpWb3JvbmV6aApPbmRqaXZhClNhbyBWaWNlbnRlIElzbGFuZApWYXhqbwpNaWhvCldhc2thZ2FuaXNoCllhbmppClBpa2FuZ2lrdW0KU3VkYnVyeQpUaG9tcHNvbgpUaW1taW5zCk1vbnQgSm9saQpDaGFoIEJhaGFyClF1ZWVuc3Rvd24gSW50ZXJuYXRpb25hbApBY2FwdWxjbwpYaW5neWkKQW9tb3JpCkZhbGVvbG8KQXJlcXVpcGEKS2F5c2VyaQpBc3l1dApBa2l0YQpZYXpkClNhbWFuYQpCYWtlcnNmaWVsZApCaXNtYXJjawpCYXRzZmpvcmQKQmxhbnR5cmUKQmxhZ292ZXNjaGVuc2sKQmludHVsdQpCYXR1bWkKQnJpdmUKQmVybGV2YWcKQ3VuZW8KQ3V6Y28KRGF6aG91CkFudHNpcmFuYW5hClNoYW5ncmktTGEKTWFyaW5hIERpIENhbXBvClBhbmFtYSBDaXR5ClNlZ2UKVG9ydG9sYQpFbG1pcmEKTWV0egpLYWxpc3BlbGwKRmxvcm8KR29yZ2FuCkdyYW5kIEZvcmtzCkdpYnJhbHRhcgpHYWluZXN2aWxsZQpHcmFuYWRhCkdpem8KR2F6aWFudGVwCkhhaWwKSGVyaW5nc2RvcmYKSGF0IFlhaQpIZWxlbmEKU29oYWcKSG9ydGEKSHVzbGlhCk5pYWdhcmEgRmFsbHMKSWJhcmFraQpXaWxtaW5ndG9uCkltcGhhbApJbXBlcmF0cml6CklxdWlxdWUKQmFnaGRvZ3JhCklsdWxpc3NhdApKdWF6ZWlybyBEbyBOb3J0ZQpDaGlvcwpDaGl6aG91CkppdXpoYWlnb3UKS29ybGEKS2F2YWxhCkdhbmphClRhcmJlcwpMb25kb25kZXJyeQpMYW5na2F3aQpMdWxlYQpMb3MgTW9jaGlzClN1bWJ1cmdoCkxhdW5jZXN0b24KTGl2aW5nc3RvbmUKTW9tb3RlCk1jYWxsZW4KTW9zam9lbgpNYW5va3dhcmkKTWFja2F5Ck11cm1hbnNrCk1vYmlsZQpNbyBpIFJhbmEKTXVuZGEKTWFydWRpCk11YW4KTWVpeGlhbgpOb3lhYnJzawpOZXdxdWFpCk5ld2Nhc3RsZQpOb3JzdXAKTmF2ZWdhbnRlcwpPYXhhY2EKT2l0YQpTb3ZldHNraXkKQmlzc2F1ClBhdGluYQpQbGF0dHNidXJnaApUaGltcGh1ClBlcm0KUGVydWdpYQpQZXJwaWduYW4KS2hhbGlqZSBGYXJzCk5ld3BvcnQgTmV3cwpQb2l0aWVycwpQYWtzZQpQdWVydG8gTW9udHQKUGFsbWVyc3RvbiBOb3J0aApQZXRyb2xpbmEKUHVlcnRvIFByaW5jZXNhClB1bnRhIEFyZW5hcwpRdWVyZXRhcm8KT3JlbmJ1cmcKUmV5bm9zYQpSb2NrZm9yZApSYWlhdGVhIElzbGFuZApMYWFnZQpSb3NhcmlvCkxhZGFnClNhcmF0b3YKRGVhZGhvcnNlClNocmV2ZXBvcnQKU2ltZmVyb3BvbApTdWtrdXIKU2FuZG5lc3Nqb2VuClN0LiBDcm9peCBJc2xhbmQKS2luZ3N0b3duCk5ld2J1cmdoClN0b3Jub3dheQpTY2FyYm9yb3VnaApUYW5uYQpUYW1waWNvClRvbmdyZW4KVGVmZQpUdXh0bGEgR3V0aWVycmV6ClRhcmlqYQpUYW1hbnJhc3NldApUYXJha2VuClRvdXJzClRhd2F1Ck5hcnNzYXJzc3VhcQpVc3QgS2FtZW5vZ29yc2sKVW5hbGFrbGVldApWaWN0b3JpYSBGYWxscwpWaWdvClZpbmgKTmVhIEFuZ2hpYWxvcwpWYWxwYXJhaXNvCldhamlyCkJhZ290dmlsbGUKRGVlciBMYWtlCkJpZyBUcm91dCBMYWtlCkJvbmF2ZW50dXJlClZhbCBEJ29yCkZvcnQgU2FpbnQgSm9obgpMb25kb24KV2hpdGVob3JzZQpaYWNhdGVjYXMKWmlodWF0YW5lam8KU2FuZHkgTGFrZQpBYmFrYW4KQWt0eXViaW5zawpBbmRveWEKS2FycGF0aG9zCkFyaWNhCkhpdmEtb2EKVGhlIFZhbGxleQpLYWxhbWF6b28KQmFjb2xvZApCYW5ndWkKQnVraGFyYQpCcm9rZW4gSGlsbApCYWhhd2FscHVyCkJlamFqYQpCdWp1bWJ1cmEKQnJhbnNvbgpCYXRuYQpCdW9ubWV0aHVvdApBZ3VhZGlsbGEKQnJhdHNrCkJhdG9uIFJvdWdlCkJ1c2hlaHIKQ2F5ZW5uZQpDb25jZXBjaW9uCkNyYWlnIENvdmUKQ29sZCBCYXkKQ2l1ZGFkIE9icmVnb24KQ2FlbgpDYWxhbWEKQ2hvbmdqdQpQYXJhdWFwZWJhcwpDb3JwdXMgQ2hyaXN0aQpDaGFybGlldmlsbGUKTmhhIFRyYW5nCkNheW8gTGFyZ28gZGVsIFN1cgpEdXJhbmdvCk1vaGFuYmFyaQpEaXlhYmFraXIKRHVsdXRoCkRhbGkKRHpoYW1idWwKRHVuaHVhbmcKRHVuZWRpbgpTdC1FdGllbm5lCk5vcnRoIEVsZXV0aGVyYQpFYXN0IExvbmRvbgpZYW4nYW4KRXNxdWVsCkV2YW5zdmlsbGUKQmVsb3lhcnNreQpFbGF6aWcKVmFnYXIKRmF5ZXR0ZXZpbGxlCkZhayBGYWsKRmxvcmVzCk5pbWVzClB5b25neWFuZwpGb3J0IFl1a29uCk1hZ2FkYW4KR2FsbGl2YXJlCkdoYXJkYWlhCkdpemFuCkdvcm9rYQpHYWxjYWlvClNhbmxpdXJmYQpHb21hCkd1bGZwb3J0CkdyZWVuIEJheQpTYXl1biBJbnRsCkd1YW5neXVhbgpIYWxtc3RhZApIZXJhdApIZWhvClVsYW5ob3QKSGFtaWx0b24KSGFuYW1ha2kKSG9kZWlkYWgKT3JzdGEtVm9sZGEKSGFtaWx0b24gSXNsYW5kCkh1bnRpbmd0b24KSHVhaGluZSBJc2xhbmQKSHVhbGllbgpIdW1iZXJzaWRlCklkYWhvIEZhbGxzCklxdWl0b3MKSmFtbXUKUmFuY2hpClBvcnQgQmxhaXIKSmlheXVndWFuCkppbmNodWFuCkppdWppYW5nClFhcW9ydG9xCkpvaW52aWxsZQpTaXRpYQpKaXhpCkthbmRhaGFyCktlcm1hbgpLYXNoaQpLaXRoaXJhCktveXVrCktsYWdlbmZ1cnQKS2lubWVuCktvc2ljZQpLb3l1a3VrCkt6eWwtT3JkYQpMdWViZWNrCkxhbGliZWxsYQpMb25ncmVhY2gKTGEgU2VyZW5hCkx1eGkKTGV3aXN0b24KTGltbm9zCk1hanVybwpTYWdpbmF3Ck1jZ3JhdGgKTWFraGFjaGthbGEKTWVsaWxsYQpNaW5vdApNb29yZWEKTWlsZHVyYQpNYXJkaW4KTXB1bWFsYW5nYQpNdXNrcmF0IERhbQpWaW5leWFyZCBIYXZlbiBNQQpNd2FuemEKTWFrdW5nCk1hemFyLWktc2hhcmlmCk11bHUKQmFpc2hhbgpRaXFpaGFyCk51a3UgSGl2YQpOb3N5LWJlCk5vcnRoIFJvbmFsZHNheQpOZWxzb24KT3NpamVrClBlcmVpcmEKUGFzc28gRnVuZG8KUGFuZ2thbCBQaW5hbmcKUGV0cm9wYXZsb3ZzawpQYWx1ClBvcnQgRWxpemFiZXRoClBhcm1hClBvbnRpYW5hawpQYXUKUG9ydG8gVmVsaG8KWWFrdXRpYQpQb3J0IFN1ZGFuClNldGlmClJvZGV6ClJlZ2dpbyBDYWxhYnJpYQpSZXlramF2aWsKQmF5YW5udXIKTWFyc2EgQWxhbQpSdXNzaWFuIE1pc3Npb24KU3RhdGUgQ29sbGVnZSBQZW5uc3lsdmFuaWEKU2FhcmJydWVja2VuClNhbmRha2FuClN1bmRzdmFsbApTZmF4ClFpbmh1YW5nZGFvClN0b2ttYXJrbmVzClNhbHRhClNvbG8gQ2l0eQpTb2duZGFsClNwcmluZ2ZpZWxkClN1Y3JlCkRhc2h0LWUtbmF6ClNhbnRhIFJvc2EKVGFlZ3UKVG9uZ2F0YXB1ClRlbmdjaG9uZwpLdWFsYSBUZXJlbmdnYW51ClRpcmd1IE11cmVzClRhY2hpbGVrCkt1bHlhYgpUbGVtY2VuClRvemV1cgpUb21zawpUb2xlZG8KQlJJU1RPTApUaXJ1Y2hpcmFwcGFsbGkKVG9vd29vbWJhClViZXJhYmEKVWtodGEKS2l1bmdhClVzaHVhaWEKVWRvbiBUaGFuaQpWYW4KVmlzYnkKVml0w7NyaWEgRGEgQ29ucXVpc3RhClZpbGxhdmljZW5jaW8KV2FsZXMKTWFyb2FudHNldHJhCld1aGFpCldld2FrCkNoYXBlY28KQmVhcnNraW4gTGFrZQpTYXVsdCBTYWludGUgTWFyaWUKQW5nbGluZyBMYWtlCkJhaWUgQ29tZWF1CkJha2VyIExha2UKQ2FtYnJpZGdlIEJheQpGcmVkZXJpY3RvbgpEcnlkZW4KSGFtaWx0b24KTW9udHJlYWwKWWljaHVuClNjaGVmZmVydmlsbGUKQ2hpc2FzaWJpCllvdW5nc3Rvd24KSW51a2p1YWsKUHV2aXJuaXR1cQpDb21veApGb3J0IFNtaXRoCk5vcm1hbiBXZWxscwpDaHVyY2hpbGwKQ29yYWwgSGFyYm91cgpaYW1ib2FuZ2EKTWFuemFuaWxsbwpDb2NrYnVybiBUb3duClN5bGhldCBPc21hbmkKQW5hcGEKQWJhZGFuCkFtYmxlcgpFbC1iYWhhCkFyY2F0YSBDQQpLb2RpYWsKQmFpc2UKQWxsYWtha2V0CkFsZXhhbmRyaWEKU2FuIFJhZmFlbApBZ3JhCkJ1c2ggRmllbGQKQWhlCkFpendhbApBc2FoaWthd2EKQW50YWxhaGEKQXN3YW4KQWx0YW1pcmEKQXVydWt1bgpBcmFndWFpbmEKQW5zaHVuClVsdXJ1CkFidSBEaGFiaQpBbmRpemhhbgpCYXRtYW4KQmFsbWFjZWRhCkthc2FuZQpTZWF0dGxlCkJsb2VtZm9udGVpbgpCdWNhcmFtYW5nYQpCaW5naGFtdG9uCldvb2Rib3VybmUKQmlzaGEKQmFoaWEgQmxhbmNhCkJob3BhbApCdWthdnUva2F2dW11CkJhbGxpbmEgQnlyb24gQmF5CkJhbmphIEx1a2EKQm9jYXMgRGVsIFRvcm8KQmFycXVpc2ltZXRvCkJpc2tyYQpCYW5kYSBBY2VoCkJldHRsZXMKQnVrYSBJc2xhbmQKQnVsYXdheW8KQnVuaWEKQnVybmllCkJ5ZGdvc3pjegpDYXNjYXZlbApDYW1wb3MKQ2hpYW5nIFJhaQpDYWJvIEZyaW8KQ29iaWphCkNsYXJrc2J1cmcKQ2FtYWd1ZXkKQ2xvbmN1cnJ5CkNob2liYWxzYW4KQ2FzcGVyCkNhbXBpbmEgR3JhbmRlCkN1Y3V0YQpDb2VuCldhc3NhdQpDYXhpYXMgRG8gU3VsCkNheW1hbiBCcmFjCkRhcnUKQ2FzdHJlcwpEYW5kb25nCkRlcmEgR2hhemkgS2hhbgpEaWxpCkRpcmUgRGF3YQpEamFuZXQKRG9sZQpEYWxhdApEb29tYWRnZWUKRGluYXJkCkRvdXJhZG9zCkRpcG9sb2cKRHVyYW5nbwpVbmFsYXNrYQpOZWpyYW4KRWxkb3JldApFbCBEb3JhZG8KRWxpbQpFbW1vbmFrCkVudWd1CkVyemluY2FuCkVyaWUKRXJlY2hpbQpXaW5kaG9lawpFcnp1cnVtCkVzbWVyYWxkYXMKRWxhdApFbCBBYWnDum4KTmV3IEJlZGZvcmQKS2lzYW5nYW5pCkZhcm1pbmd0b24KU3QuLXBpZXJyZQpFbCBDYWxhZmF0ZQpHYWJlcwpHYWZzYQpZYW1hZ2F0YQpHYW4gSXNsYW5kCkdpbGxldHRlCkNvY2tidXJuIFRvd24KU2FudG8gQW5nZWxvClJvbWJsb24KR292ZXJub3IncyBIYXJib3IKR2xhZHN0b25lCkdvbG92aW4KR2Fyb3VhCkdvdmUKUGF0cmFzCkdyYW5kIElzbGFuZApHZW9yZ2UKS2lsbGVlbgpHcm9vdGUgRXlsYW5kdApHdXJuZXkKR3dhZGFyCkhvYmFydApIb3NraW5zCkFsLWFoc2EKSGFvIElzbGFuZApIb29wZXIgQmF5ClNhZ2EKSHVnaGVzCkhvbm5pbmdzdmFnCkJhcm5zdGFibGUKSWd1YXp1IEZhbGxzCkl6aGV2c2sKSW5oYW1iYW5lCk5hdXJ1CkluIFNhbGFoCklwb3RhCklwYXRpbmdhClFpbmd5YW5nCktpcmFraXJhCkxvY2toYXJ0IFJpdmVyClNUIE1BUllcJ1MKSXRoYWNhCkhpbG8KQWdhcnRhbGEKQ2hhbmRpZ2FyaApMZWgKU2lsY2hhcgpKb2FjYWJhCkFhc2lhYXQKSmlhZ2VkYXFpIERpc3RyaWN0ClNpc2ltaXV0CkppamlnYQpJa2FyaWEKS2FseW1ub3MKSmluemhvdQpCYXVydQpKdWxpYWNhClF1emhvdQpLYWx0YWcKS2FocmFtYW5tYXJhcwpLb2NoaQpLYW5hbmdhCkthZ2F1IElzbGFuZApLYWxnb29ybGllCkthbHNrYWcKS2FybG92eSBWYXJ5CkthaW1hbmEKS3VudW51cnJhCktpcG51awpCYWtodGFyYW4KU3QgTWFyeSdzCktvc3RhbmF5CktoYW5hYmFkCkthcnMKQnJldmlnIE1pc3Npb24KS3VhbnRhbgpLdXNoaXJvCkthdmllbmcKS2lyb3YKS3dhamFsZWluCkt3aWdpbGxpbmdvawpRdWluaGFnYWsKS29ueWEKTGF0cm9iZQpMYWJ1YW4KTG9yZCBIb3dlIElzbGFuZApMYWZheWV0dGUKTGlmb3UKTGFrc2VsdgpMZWtuZXMKWW9uZ3pob3UKTGFtcGVkdXNhCkxvbm9yb3JlCkxpbmNvbG4KTGFuYWkKTGFwcGVlbnJhbnRhCkxhcmVkbwpMZXJvcwpQYXJhZ3VhbmEKTWFsYXR5YQpDaW5jaW5uYXRpCkxhd2FzCk1hdXBpdGkKTWJhbmRha2EKTWFjYcOpCk1PTlRHT01FUlkKTWFyaWVoYW1uCk1lcmltYnVsYQpNb2xva2FpCk1vbnJvZQpNZW1hbmJldHN1Ck1peWFrbwpNYW5pbmdyaWRhCk11cwpBYmxvdwpNb3JvCk1leGljYWxpCk1hbGluZGkKTXlpdGt5aW5hCk5hYmlyZQpOdWt1cwpOb3VhZGhpYm91ClNhbmRheQpOb3Jmb2xrIElzbGFuZApOYXJ5YW4tTWFyCkh1YW1ibwpOQVBJRVIKTmV3IFBseW1vdXRoCk5ldXF1ZW4KTnVsYXRvCk5hdm9pCk55YWdhbgpOYW55dWtpCkJhZ2FuCkphY2tzb252aWxsZSBOQwpLb2J1awpNb2hlIENvdW50eQpPdXJpbGFuZGlhIGRvIE5vcnRlClVyb21peWVoCk1vcm5pbmd0b24gSXNsYW5kClRva3Nvb2sgQmF5CsOWc3RlcnN1bmQKT3N0cmF2YQpOYW1zb3MKT3VsdQpab3VlcmF0ClBvemEgUmljbwpQdWNhbGxwYQpQYWdlClBpZXJyZQpQaWNvClBhbGFuZ2EKU2VtaXBsYXRpbnNrClBhbG1hcwpQb2hucGVpClBhbnRlbGxlcmlhCkdpcnVhClBvcmkKUGFwYSBXZXN0cmF5ClBodXF1b2MKUG9ydCBNYWNxdWFyaWUKUHVlcnRvIEFzaXMKUHJvdm8KUGF2bG9kYXIKUGxlaWt1ClJpbyBCcmFuY28KUmFtYXRhClJ1YnkKU2FudGEgTWFyaWEKUm9jayBTcHJpbmdzClJvY2toYW1wdG9uClJvdG9ydWEKUm9jaGVzdGVyClJ1cnV0dQpSw7hydmlrClJhaGltIFlhciBLaGFuClNhbnRhIEZlClNhbiBMdWlzIE9iaXNwbwpTaWJpdQpDb3BpYXBvClNjYW1tb24gQmF5Ckx1YmFuZ28KU2tlbGxlZnRlYQpTaHVuZ25hawpTaGFrdG9vbGlrClNvbGEKU2FpbnRlIE1hcmllClNvcmtqb3NlbgpNZW5vbmd1ZQpTdG9yZApTYW50YSBDcnV6ClN0YXZyb3BvbApTYW1iYXZhClN2b2x2w6ZyClNhdnVzYXZ1ClRhYnViaWwKVGlrZWhhdQpUaW1pa2EKVGFyaQpCYW5kYXIgTGFtcHVuZy1TdW1hdHJhIElzbGFuZApUYWthcm9hClRvbGlhcmEKSHllcmVzClNhbyBUb21lClRvYnJ1awpMb2gvTGludWEKVGFyYXBvdG8KVGF1cmFuZ2EKVGFyYXdhClRlcm5hdGUKVHVidWFpClRyYXZlcnNlIENpdHkKTWF0ZWkKVWEgSHVrYQpVYSBQb3UKUXVlbGltYW5lClF1aWJkbwpBbWJyeW4gSXNsYW5kClVyYWxzawpVcmFqClN1cmF0IFRoYW5pCkJ1Z3VsbWEKVmFuaW1vCkNoZXZhawpTdWF2YW5hbwpTaXZhcwpWYXJkw7gKQ2FuIFRobwpIaWVycm8KRGFraGxhClZpbGFua3VsdQpWYXN0ZXJhcwpQYWRhbmcKV2FsbGlzCld1bm51bWluIExha2UKV3V6aG91CldhbHZpcyBCYXkKWGljaGFuZwpYaWxpbmhvdApNYW5paGkKUXVlcG9zCkZvcnQgRnJhbmNlcwpTdC4gQW50aG9ueQpDYW1wYmVsbCBSaXZlcgpMb3VyZGVzLURlLUJsYW5jLVNhYmxvbgpDb3BwZXJtaW5lCkNoZXN0ZXJmaWVsZCBJbmxldApFc2tpbW8gUG9pbnQKRm9ydCBTZXZlcm4KRm9ydCBIb3BlCkZsaW4gRmxvbgpMYSBHcmFuZGUgUml2aWVyZQpJbGVzIERlIExhIE1hZGVsZWluZQpJZ2xvb2xpawpIb2xtYW4gSXNsYW5kCkdqb2EgSGF2ZW4KUG9wbGFyIEhpbGwKQ2hldmVyeQpIYXkgUml2ZXIKU3QtQXVndXN0aW4KS2FtbG9vcHMKS2FuZ2lyc3VrCk1ha2tvdmlrCk1vb3NvbmVlCkNoaWJvdWdhbWF1Ck5hdGFzaHF1YW4KTm9ydGggU3Bpcml0IExha2UKQXVwYWx1awpUaGUgUGFzClJlZCBEZWVyIEluZHVzdHJpYWwKV2luZHNvcgpLZW5vcmEKR2FuZGVyClN0LiBKb2huClNhbmlraWx1YXEKUG9zdHZpbGxlClVtaXVqYXEKUmVwdWxzZSBCYXkKUm91eW4KRGVlciBMYWtlCldlYmVxdWllCkNyYW5icm9vawpXaGFsZSBDb3ZlClRlcnJhY2UKU21pdGhlcnMKRm9ydCBOZWxzb24KQ2hhcmxvdHRldG93bgpTcGVuY2UgQmF5ClZhbGRpdmlhCkdhdWEgSXNsYW5kClJvdW5kIExha2UKU2F2YW5uYWtoZXQKQWwgQWluCkFyYXhhCkFsYnVyeQpBbHRlbnJoZWluCkFsZGVybmV5CkFkaXlhbWFuCkFyZGFiaWwKQWdlbgrDhG5nZWxob2xtCkNpdWRhZCBkZWwgRXN0ZQpBbCBIb2NpZW1hCkFsbGlhbmNlCldhaW53cmlnaHQKQWl0dXRha2kKQXRpdSBJc2xhbmQKQWwtSmF3ZgpBZ3JpCkt1ZnJhCkFuYWt0dXZ1ayBQYXNzCkFrc3UKQWt1bGl2aWsKU2l0dHdlCkFsYmFueQpBbGFtb3NhCkFyYmEgTWluY2gKQW5zaGFuCkFsdG9vbmEKQWxvciBTZXRhcgpBbHBlbmEKQ2FyZXBhCkhhZnIgQWwtYmF0aW4KQXFhYmEKQXJ1c2hhCldhdGVydG93bgpBcmFjYXR1YmEKQXNwZW4KQW1hbWkKQXNvc2EKQXRxYXN1awpXYXRlcnRvd24KQXZpZ25vbgpBbml3YQpBbGV4YW5kcm91cG9saXMKQXJtZW5pYQpTcHJpbmcgUG9pbnQKQXJ1dHVhCkF4dW0KQmFybmF1bApCYXJpbwpCYXJjYWxkaW5lCkJhbmRhciBMZW5nZWgKQmFyb2RhCkJlbmJlY3VsYQpCZWRvdXJpZQpCcmFkZm9yZApCaW5nb2wKQmF0aHVyc3QKQmlhawpCYWhhciBEYXIKQmFkYWpvegpCdWNrbGFuZApCbGFja2FsbApCZW5na3VsdQpCZWNrbGV5CkJvcmxhbmdlCkJpbWEKV2FhbGEKQm9lbmRlCkJlbmkKQmVuaW4KQm9iby1kaW91bGFzc28KQmFuZ2RhCkJydXNzZWx0b24KQm91bGlhCkJhcnJlaXJhcwpCcmFpbmVyZApCdXJsaW5ndG9uCkJyb3duc3ZpbGxlCkJvc2FzbwpCYXRhCkJhcnRlciBJc2xhbmQKQnVya2V0b3duCkJpcmRzdmlsbGUKQnV0dWFuCllhY3VpYmEKQmF5YW5raG9uZ29yCkNhYmluZGEKQ2FwIEhhaXRpZW4KQ2FsYWJhcgpDYXR1bWJlbGEKQ3JpY2l1bWEKQ29uY2VpY2FvIERvIEFyYWd1YWlhCkNoYWRyb24KQ29yZG92YQpDcmVzY2VudCBDaXR5Ckhhd2FyZGVuCkNlbnRyYWwKQ2FjYWRvcgpEb25nbG9lCkNvZmYncyBIYXJib3VyCkNoYW95YW5nCkNoYW5ndWlub2xhCkNob2lzZXVsIEJheQpDaGFsa3lpdHNpawpDaGl0cmFsCkNvbGxlZ2UgU3RhdGlvbgpDb2xpbWEKQ2FsZGFzIE5vdmFzCkN1bm5hbXVsbGEKQ2l1ZGFkIERlbCBDYXJtZW4KQ2hhbXBhaWduCkNvZHkKQ29sdW1iaWEKQ3JhaW92YQpDb2xvbmVsIEhpbGwKQ2FwIFNraXJpbmcKQ2hlYm9rc2FyeQpDdWVuY2EKQ29ydm8KS2lyaXRpbWF0aQpDaGVmb3JuYWsKQmVsbGEgQmVsbGEKQ2hleWVubmUKTWFja2VuemllIEJyaXRpc2ggQ29sdW1iaWEKRGF5dG9uYSBCZWFjaApEYXZpZApEYWxiYW5kaW4KRHViYm8KRG9kZ2UgQ2l0eQpEZWJyZWNlbgpEZWNhdHVyCkRlaHJhIER1bgpEdW1hZ3VldGUKRGlja2luc29uCkRpdQpKYW1iaQpEaWxsaW5naGFtCkRpbGxvbidzIEJheQpEaW1hcHVyCkRlbml6bGkKRGFxaW5nCkRlZXJpbmcKREhBUkFWQU5ESE9PCkRlcmEgSXNtYWVsIEtoYW4KRHUgQm9pcwpBbmFkeXIKWmhlemthemdhbgpTYW4gU2ViYXN0aWFuCkVzYmplcmcKUG9ybXB1cmFhdwpFZWsKRWdlZ2lrCkVsIEdvbGVhCkVuZGUKRWRheQpFc3BlcmFuY2UKRXJlbmhvdApFYXN0c291bmQKRXNzYWRvdWlyYQpTdmVnCk5ldyBCZXJuCkZha2FyYXZhCkZlcm5hbmRvIERvIE5vcm9uaGEKRnJhbmtsaW4KRnVrdXNoaW1hCkZsaW5kZXJzIElzbGFuZApMYSBGb3J0dW5hL1NhbiBDYXJsb3MKRnJpZGF5IEhhcmJvcgpGZXJhIElzbGFuZApGbG9yZXMKRnJhbmNpc3Rvd24KRm9ydCBTbWl0aApGdXR1bmEgSXNsYW5kClRvbGFnbmFybwpGdWt1ZQpHYW1iZWxsCkdvbmRhcgpHcmlmZml0aApHaXNib3JuZQpTaWdpcml5YQpLb29kZG9vCkdvbGZpdG8KR2FtYmVsbGEKVG90ZWdlZ2llCkd1YW5hbWJpCkdvbG11ZApHdXJ1cGkKR3VzdGF2dXMKR29yb250YWxvClhpYWhlIGNpdHkKSGFzdmlrCkhhYSBEaGFhbHUgQXRvbGwKSHVibGkKSG9seSBDcm9zcwpIb2Vkc3BydWl0CkhlaWhlCkhhaWZhCkhhZ2ZvcnMKSGFnZXJzdG93bgpIaWx0b24gSGVhZCBJc2xhbmQKU2FjaGVvbgpaaGlqaWFuZwpLaGFqdXJhaG8KSm9oYW5uZXNidXJnCkhvb25haApIYWluZXMKSG90IFNwcmluZ3MKSGFpcGhvbmcKVGlscmVtcHQKSGFycmlzb24KSHVlCkh1YXR1bGNvCkhlcnZleSBCYXkKTGlwaW5nClphcnphaXRpbmUKS2lhbmEKSWJhZ3VlCk1hdHRoZXcgVG93bgpJZ2RpcgpJcm9uIE1vdW50YWluCkludGVybmF0aW9uYWwgRmFsbHMKRWFzdGVyIElzbGFuZApJbXBlcmlhbApDaXJjbGUKSXNpcm8KV2lsbGlzdG9uCkludmVyY2FyZ2lsbApJdmFsbwpBbGxhaGFiYWQKTWFkdXJhaQpBdXJhbmdhYmFkCkp1aXogZGUgRm9yYQpKYWNrc24gSG9sZQpMYSBJc2FiZWxhCkp1bGlhIENyZWVrCkpvZGhwdXIKUGFhbWl1dApMYWhhbmlhLWthcGFsdWEKSmFtZXN0b3duCkppbW1hCkpvZW5rb2VwaW5nCkphYmFscHVyCk5hbm9ydGFsaWsKTmFyc2FxClV1bW1hbm5hcQpKb2huc3Rvd24KTWFuaWl0c29xCkFzdHlwYWxhaWEKSnVqdXkKVXBlcm5hdmlrCkp5dmFza3lsYQpLYXNhbWEKS2VuZGFyaQpLYWFkZWRoZGhvbwpMYWFtdSBBdG9sbApWdW5pc2VhCktlbW9yb3ZvCktlbWkKS2VuZ3R1bmcKS2Vld2F5d2luCktpbmdmaXNoZXIgTGFrZQpLaW1iZXJsZXkKS2lzdW11Cktob24gS2FlbgpLb25naWdhbmFrCkthdWt1cmEgQXRvbGwKTGFyc2VuIEJheQpLYWxrbWFyCktpbmR1CktpbmcgSXNsYW5kCktvdW1hYwpLcnV1bnVweXkKS29uZ29sbwpLb3RsaWsKS29rc2hldGF1ClBvaGFuZwpLcmFtZm9ycwpLaXJ1bmEKS3VyZ2FuCktvc3JhZQpLYXJsc3RhZApLYXNzZWwKS2Fzb3MKU29sd2VzaQpLZXRhcGFuZwpLaXR0aWxhCkt1ZGF0CktpdmFsaW5hCkt3YW5nanUKS293YW55YW1hCkFsIEJheWRhJwpMYW11CkJvbSBKZXN1cyBEYSBMYXBhCkxhYnVoYW4gQmFqbwpMaWJlcmFsCkxhbWJhc2EKTGFrZSBDaGFybGVzCkNvbHVtYnVzCllpbmNodW4KTGViYW5vbgpMZXRpY2lhCkxvbmcgRGF0aWgKTGVnYXpwaQpMb25nIEFrYWgKTGFua2FyYW4KQWxsdWl0c3VwIFBhYQpLbGFtYXRoIEZhbGxzCkxhbWVuIEJheQpMb25nYW5hCkxhIFRvbWEgKENhdGFtYXlvKQpMb2R3YXIKTGlua29lcGluZwpMYW1hcApMb3JpZW50CkxhIENyb3NzZQpMYXRhY3VuZ2EKTHVkZXJpdHoKTHVnYW5vClNhbiBMdWlzCkxhbmdndXItS2VpIElzbGFuZHMKTGV3aXNidXJnCkxpdHRsZSBDYXltYW4KTHlja3NlbGUKU3ZhbGJhcmQKTnlpbmdjaGkKTWFjb24KTWFyb29jaHlkb3JlCk1hciBEZWwgUGxhdGEKTWVsYm91cm5lCk1hbGFuamUKTW91bnQgR2FtYmllcgpNb3JnYW50b3duCk15ZWlrCk1hbmhhdHRhbgpNYXLDrWxpYQpNaXNpbWEgSXNsYW5kCk1vZW5qb2Rhcm8KTWJ1amktbWF5aQpNYWhhamFuZ2EKSmFja3NvbgpNdWthaApNYWtlbW8KTWVsYm91cm5lCk1hbGFuZwpNYXJzaGFsbApNb25yb3ZpYQpUZWVzc2lkZQpNYXRzdW1vdG8KTW9ycmlzdG93bgpNb250ZXMgQ2xhcm9zCk1hdW1lcmUKTW9yb25kYXZhCk1vcmFuYmFoCk1wYWNoYQpDYXRpY2xhbgpNb3VudCBQbGVhc2FudApNYWduZXRpb2dvcnNrCk1pbmFjdQpHd2lubgpOaWNveWEKTWFzYWkgTWFyYQpCYW5kYXIgTWFoc2hhaHIKTWlzYXdhCk1vbnRlcmlhCk1hdHVyaW4KR2hyaXNzCk1pdHUKTWFyb3VhCk1hdGFpdmEKTW9yYQpNb3J1eWEKTWF5YWd1YW5hCk1la29yeXVrCk1lcnppZm9uCk5ha2hjaGl2YW4KUWFhbmFhcQpOZXZzZWhpcgpSdW5kdQpOJ2dhb3VuZGVyZQpTaGlxdWFuaGUKTmlnaHRtdXRlClNhbnRhIEFuYQpOYW4KTm9zYXJhIEJlYWNoCk5vdm9rdXpuZXRzawpOYXJyYW5kZXJhCk5vc2hhaHIKTm9ybWFudG9uCk51aXFzdXQKTmF5cHlpZGF3CkNvY2EKTG9uZyBTZXJpZGFuCkRhd2FkbWkKT3JhbmplbXVuZApab25ndWxkYWsKU2lub3AKT3JlYnJvCldvcmNlc3RlcgpOb29ydmlrCk9yaXhpbWluYQpPc3RlbmQKTm9ydGggQmVuZApPd2Vuc2Jvcm8KT3phbWlzClphcG9yb3poeWUKT3VhcnphemF0ZQpCZWxtb3BhbgpQYWdhZGlhbgpQb3JiYW5kYXIKUGFhbWEgSXNsYW5kClB1ZXJ0byBDYWJlbGxvClB1ZXJ0byBDYXJyZW5vClB1ZXJ0byBJbsOtcmlkYQpQdW50YSBkZWwgRXN0ZQpQbG92ZGl2ClBhcmR1YmljZQpQdWVydG8gTWFsZG9uYWRvClB1ZXJ0byBMZW1waXJhClBlcmlndWV1eApQb3J0IEhhcnRjb3VydApQaGl0c2FudWxvawpQYWphbGEKUHVlcnRvIEppbWVuZXoKTmFwYXNraWFrClBhcmtlcwpQYWxhbmdrYXJheWEKUGFsbWFyIFN1cgpQYXRvcyBkZSBNaW5hcwpQcmVzaWRlbnQgUHJ1ZGVudGUKUGV0cm9wYXZsb3NrClByb3NzZXJwaW5lClBhcmFwYXJhdW11ClBvbmNlClBldGVyc2J1cmcKUGFzdG8KUHVsbG1hbgpaaG9iClBhbnpoaWh1YQpUZW11Y28KQmVsbGEgQ29vbGEKSW1vCk9zdWJpCkFyYXIKUmVycmVuYWJhcXVlClJlZGVuY2FvClJlZGFuZwpSw7hzdApSaW8gR3JhbmRlClJoaW5lbGFuZGVyClJhanNoYWhpClJvbWEKUmltaW5pClJpbWF0YXJhClVsYXdhClJvbm5lYnkKUm90YQpTYW50YSBSb3NhClllb3N1ClNhcmF2ZW5hClJhdmVuc3Rob3JwZQpSYWl2YXZhZQpSYW1zYXIKU2FiYQpTYWxpc2J1cnkKU2FuZGFuZQpUZWwtYXZpdgpTdC4gTWFydGluClN0IEdlb3JnZQpTYWludCBHZW9yZ2UKU2thZ3dheQpOYWthc2hpYmV0c3UKV2V5ZXJzIENhdmUKU2hpc2htYXJlZgpTaGFydXJhaApTaXRrYQpTYW8gSm9zZSBEb3MgQ2FtcG9zClNhbyBKb3JnZSBJc2xhbmQKU2tpcm9zClNhcmFuc2sKU2FsdGlsbG8KU2FudGEgTWFyaWEgKGlzbGFuZCkKU2FudGEgTWFydGEKU2FudGEgTWFyaWEKU2FvIE5vY29sYXUgSXNsYW5kClN0LiBQYXVsIElzbGFuZApUaGFuZHdlClNob3cgTG93ClN0cm9uc2F5ClNhaWRwdXIKU2FuIFBlZHJvClNhbnRhIFJvc2EKU2lydApTYWludCBDbG91ZApTYW50byBEb21pbmdvClBvaW50IEJhcnJvdwpTdXJhdApTYW5nbGV5IFBvaW50ClN1bW1lciBCZWF2ZXIKU2F2b29uZ2EKU2FuIFZpbmNlbnRlIERlIENhZ3VhbgpLdWl0bwpNYWxla3VsYSBJc2xhbmQKU2F1bWxha2kKU2FvIEZlbGl4IGRvIEFyYWd1YWlhClNveW8KVGFjbG9iYW4KVGFwYWNodWxhClR1eSBIb2EKVGFjbmEKVGlnYQpUaWFyZXQKVGFuanVuZyBQYW5kYW4KQ2h1dWsKVGVsbGVyCldhaWthYnViYWstU3VtYmEgSXNsYW5kClRhbWUKVGVybWV6Ck5pY295YQpUaW4gQ2l0eQpUZW5hClRlcGljClRhcmVlClRzaGlrYXBhClRzdXNoaW1hClRldG91YW4KVGF1cG8KVHVwZWxvClR1Y3VydWkKRGF3ZWkKVG9yc2J5ClR5bGVyClNhbiBKdWFuClNhbWJ1cnUgU291dGgKWWFtYWd1Y2hpClVib24gUmF0Y2hhdGhhbmkKVWRhaXB1cgpQaHVjYXQKU2V2YXN0b3BvbApBbC1VbGEKTGVuc2sKUXVpbHBpZQpVbHlhbm92c2sKVXJ1YXBhbgpHdXJpYXQKVXNpbnNrClVsc2FuCkJ1c3VhbmdhClVwaW5ndG9uClBhdHRheWEKT3V2ZWEKVmFhc2EKQ2h1IExhaQpDb25zb24KRG9uZyBIb2kKVmllZG1hClZlbmV0aWUKU2F1cmltbwpWaWxoZWxtaW5hCkVsIFZpZ8OtYQpTcGFuaXNoIFRvd24KVm9ya3V0YQpWYWxsYWRvbGlkClZpZXF1ZXMgSXNsYW5kCkxpY2hpbmdhCldhdGVyZm9yZApXYWdnYSBXYWdnYQpXaWNrCldpbnRvbgpXYWtrYW5haQpXaGl0ZSBNb3VudGFpbgpOYXBha2lhawpXaW5kb3JhaApXaGFuZ2FyZWkKV3JhbmdlbGwKV2VzdHJheQpTb3V0aCBOYWtuZWsKTm9hdGFrCkJpcmphbmQKQ2hyaXN0bWFzIElzbGFuZApDaGFsb25zCkthc2Fib25pa2EKTWFjYXMKU2lyIEJhbmkgWWFzIElzbGFuZApTb3V0aCBDYWljb3MKQW5haGltIExha2UKQXJjdGljIEJheQpDYXQgTGFrZQpZYWt1dGF0CllhcApBdHRhd2FwaXNrYXQKTmFuYWltbwpDYXN0bGVnYXIKQ2hhcmxvCkNseWRlIFJpdmVyCkRhd3NvbiBDcmVlawpGb3J0IEFsYmFueQpGb3J0IEdvb2QgSG9wZQpHYXNwZQpIYXZyZS1TYWludC1QaWVycmUKR2lsbGFtCkhvcGVkYWxlCkl2dWppdmlrCllpbmluZwpQb25kIElubGV0ClN0ZXBoZW52aWxsZQpXYXRlcmxvbwpMYW5zZG93bmUgSG91c2UKV2VtaW5kamkKTmVtaXNjYXUKSGlnaCBMZXZlbApSYWluYm93IExha2UKUGlja2xlIExha2UKUG9ydCBNZW5pZXIKRm9ydCBDaGlwZXd5YW4KUXVhcXRhcQpHcmFuZGUgUHJhaXJpZQpTeWRuZXkKUXVlc25lbApSZXNvbHV0ZQpSaWdvbGV0ClNhY2hzIEhhcmJvdXIKQ2FwZSBEb3JzZXQKVGFzaXVqYXEKWXVtYQpIYWxsIEJlYWNoCkthbmdpcXN1anVhcQpEZWxpbmUKV2lsbGlhbXMgTGFrZQpQYW5nbmlydHVuZwpBYmJvdHNmb3JkCk5vcnRoIEJheQpLYXB1c2thc2luZwpTYWxsdWl0ClBvcnQgSGFyZHkKWmhhb3RvbmcKQmF0aHVyc3QKRWFzdG1haW4gUml2ZXIKVHVsaXRhClpob25nd2VpClppZ3VpbmNob3IKS2FzaGVjaGV3YW4KTGEgVGFiYXRpw6hyZQpPc29ybm8KU2FjaGlnbyBMYWtlClTDqnRlLcOgLWxhLUJhbGVpbmUKQ2h1cmNoaWxsIEZhbGxzCkFsdGF5CkFsIEdoYWlkYWggSW50bApBYmlsZW5lCkFtYmVybGV5CkFiZXJkZWVuCkFidSBTaW1iZWwKQWxiYW55CkFyYXJhY3VhcmEKV2FjbwpaYWJvbApBZGFrIElzbGFuZApBa3VyZXlyaQpBbHRhIEZsb3Jlc3RhClNhYnpldmFyCkF1Z3NidXJnCkFuZ29vbgpBZ2F0dGkgSXNsYW5kCkF0aGVucwpBcnZpZHNqYXVyCkF0a2EKQWtoaW9rCldhdGVybG9vCldhbGxhIFdhbGxhCkFuZ291bGVtZQpBbnR3ZXJwCkFuZGFodWF5bGFzCkFudmlrCkVza2lzc2VoaXIKTmFwbGVzCkFyYXJhY3VhcmEKQXJjdGljIFZpbGxhZ2UKQXJtaWRhbGUKQXJhZApBbWJvc2VsaSBOYXRpb25hbCBQYXJrCkFudGEKQXJ0aHVyJ3MgVG93bgpBdG9pZmkKQXJhdWNhCkF1Z3VzdGEKQWxha2FudWsKQXVyaWxsYWMKQW5lbGdob3doYXQKQXZhbG9uCkF0YXEKQXlhY3VjaG8KQmFpYSBNYXJlCkJhcmNlbG9zCkJ1bmRhYmVyZwpDaGFuZHJhZ2FyaGkKQmFyZHVmb3NzClRhbmp1bmcgUmVkZXAtQm9ybmVvIElzbGFuZApTY290dHNibHVmZgpCdXJpIFJhbQpCYXIgSGFyYm9yCkJodWoKQmhhcmF0cHVyCkJoYXVuYWdhcgpBbGljZSBUb3duCkJpcmF0bmFnYXIKQm9qbm91cmQKQmVtaWRqaQpCYWthbGFsYW4KQnVrb2JhCkJlbGxldmlsbGUKQm9yZGogQmFkamkgTW9raHRhcgpCYXJpbmFzCkJvbGUKQmVhdW1vbnQKQnJ1bnN3aWNrCkJybm8KQmFycmEKQmFoaWEgU29sYW5vCkJhb3NoYW4KQmFzY28KQnV0dGUKQnVlbmF2ZW50dXJhCkJhdS1CYXUKQm9hIFZpc3RhClZpbGhlbmEKQnJldmVzCkJoYWlyYXdhCkJyYWMKQmFibwpCYW0KQm9pbnRvCkJhcmlzYWwKQm9semFubwpDYSBNYXUKQ2FuYWltYQpDYW1wYmVsdG93bgpCw6ljaGFyCkNvdGFiYXRvCkNvY29zIEtlZWxpbmcgSXNsYW5kCkNlZGFyIENpdHkKQ2VkdW5hCkNvcnRlegpDYXBlIEdpcmFyZGVhdQpDYW1pZ3VpbgpDaHVhdGhiYWx1awpDaGljbwpDaGlwYXRhClNhdWx0IFN0ZSBNYXJpZQpDaGljbGF5bwpDb2FyaQpDYWphbWFyY2EKQ2h1bXBob24KQ2hva3VyZGFoCkNhbmFra2FsZQpDYXJsc2JhZApQb3J0IEFuZ2VsZXMKQ29ydW1iYQpTYW50YW5hIGRvIEFyYWd1YWlhCkt1bmRpYXdhCkhhbmNvY2sKQ29uc3RhbnRhCkNhcmxzYmFkCk5lZXJsZXJpdCBJbmFhdApNb2FiClNhbiBNYXJ0aW4gRGVzIEFuZGVzCkNvb2JlciBQZWR5CkNhbXBlY2hlCkN1bGVicmEgSXNsYW5kCkNhdGFybWFuCkNvbHVtYnVzClNvbG92ZXRza3kgSXNsYW5kcwpDYXRhbWFyY2EKQ2hldHVtYWwKQ3VtYW5hCkNpdWRhZCBWaWN0b3JpYQpDb3gncyBCYXphcgpWYW5jb3V2ZXIKQ2FsYmF5b2cgQ2l0eQpMdXRzZWxrJ2UKQ2hlcnNraXkKQ2F1YXlhbgpDb3JvCkNydXplaXJvIGRvIFN1bApDb3JvemFsCkR1YnVxdWUgSUEKRGVyYnkKRGFvY2hlbmcKRGhhbmdhcmhpCkthbmdyYQpEb3RoYW4KRGlqb24KRGllbmJpZW5waHUKRGFsYW56YWRnYWQKRHVuZGVlCkRlYXV2aWxsZQpEZXZvbnBvcnQKUHVudGFyZW5hcwpTYW5nYWZhCldlbmF0Y2hlZQpFYXUgQ2xhaXJlCkJhbGlrZXNpciBLb3JmZXoKVmFpbApHZW5laW5hCkVnaWxzc3RhZGlyCkJhcnJhbmNhYmVybWVqYQpXZWpoCkVsa28KRWxjaG8gSXNsYW5kCkVsIEZhc2hlcgpHdWVtYXIKRWxmaW4gQ292ZQpFbWVyYWxkCktlbmFpCkVuc2hpCkVpcnVuZXBlCkVzY2FuYWJhCkVsaXN0YQpTYW50YSBSb3NhCk9yYW5qZXN0YWQKWW9wYWwKRnVqZWlyYWgKRmxvcmVuY2lhCkZsYWdzdGFmZgpGbG9yZW5jZQpGb3Jtb3NhCkthbGVtaWUKVG9wZWthCkZ1bmFmdXRpCkZvc2hhbgpGdXR1bmEgSXNsYW5kCkd1YW50YW5hbW8KUWFiYWxhCkdhcmRlbiBDaXR5CkdyYW5kIENhbnlvbgpHb2RlCkdsZW5kaXZlCkdlbGVuZHpoaWsKR2VyYWxkdG9uCkdyYWZ0b24KTG9uZ3ZpZXcKR2xhc2dvdwpHaGF0CkdpbGdpdApHdWFuYWphCkdyZWVudmlsbGUKR29sb3VjaGVzdGVyc2hpcmUKR2VtZW5hCkxhIEdvbWVyYQpHb3Jha2hwdXIKR3VhcmFwdWF2YQpHdWFwaQpHYWxhcGFnb3MKR3JhY2lvc2EgSXNsYW5kCkNvbHVtYnVzIE1pc3Npc3NpcHBpCkd1bm5pc29uCkdvdmVybmFkb3IgVmFsYWRhcmVzCkd3YWxpb3IKR3VheWFyYW1lcsOtbgpIYWNoaWpvamltYQpIYW1hZGFuCkhheWRlbgpNYWUgSG9uZyBTb24KSGliYmluZwpIb3JuIElzbGFuZApIb2tpdGlrYQpIZW1hdmFuCkhhbmEKSG9iYnMKSG9tZXIKSHVyb24KTWJleWEKSG90YW4KUGFrdWJhCkh1w6FudWNvCktob3ZkCk5ldyBIYXZlbgpIYXZyZQpIeWRhYnVyZwpJZ2Fya2EKU2lhcmdhbwpZYXJvc2xhdmwKSWJhZGFuCkNpY2lhCklzYWZqb3JkdXIKSXZhbm8tRnJhbmtpdnNrCklnaXVnaWcKSWxhbQpJa2kKTmlrb2xza2kKVGlrc2kKTGxlaWRhCklsaWFtbmEKw45sZSBkZXMgUGlucwpJbG9yaW4KSXNsYXkKSW9hbm5pbmEKSXBvaApJcGlhbGVzCldpbGxpYW1zcG9ydApMYSBSaW9qYQpLaXJrc3ZpbGxlClNhbnRhIElzYWJlbCBkbyBSaW8gTmVncm8KSXNwYXJ0YQpJdGFpdHViYQpBbG9maQpJd2FtaQpJd2FrdW5pCkJlbGdhdW0KSXp1bW8KSmFsYXBhCkpvbmVzYm9ybwpKYW1uYWdhcgpKb3BsaW4KQ3ljbGFkZXMgSXNsYW5kcwpKb2Vuc3V1CkpvbG8KSm9zCkppLVBhcmFuw6EKSmFxdcOpClNraWF0aG9zCkplc3NvcmUKU3lyb3MgSXNsYW5kCkthZHVuYQpLYWphYW5pCkt1dXNhbW8KS2FpdGFpYQpLYXd0aG91bmcKS2FvCkt1cWEKS29nZ2FsYQpTa2FyZHUKTmVwYWxndW5qCkZhbHNlIFBhc3MKS2FzdGFtb251CktpbmdzY290ZQpLb2dhbHltCkthbmdkaW5nCktob3JyYW0gQWJhZApLaGFzYWIKS3Jpc3RpYW5zdGFkCktlcmlrZXJpCktpdGFreXVzaHUKS2xhd29jawpLYW1lbWJlCkt1bWFzaQpLb25lCk5ha2hvbiBQaGFub20KU2loYW5vdWt2aWxsZQpQZXJyeXZpbGxlCkFrdXRhbgpLYXJ1cApLYXJhbWF5Ckthc3RvcmlhCktlcnRlaApLaXRhbGUKS2FzaWdsdWsKS3VvcGlvCkt1bHUKS3Vuc2FuCktpbmcgQ292ZQpBcGF0aXR5Ckt3ZXRobHVrCkthcmx1awpLeWF1a3B5dQpLeXp5bApLb3phbmkKS3V0YWh5YQpLYXN0ZWxvcml6bwpMYW5uaW9uCkxvcyBBbGFtb3MKTGFvYWcKTGFyYW1pZQpMYXd0b24KTm9ydGggUGxhdHRlCkxvbmd5YW4KTGFoYWQgRGF0dQpMZWFybW9udGgKTGVuw6fDs2lzCkxlIEhhdnJlCkxlb24KTGFuZCdzIEVuZApMYSBGcmlhCkRlYWQgTWFuJ3MgQ2F5CkxvZGphCkxha2ViYSBJc2xhbmQKTG9raWNob2dnaW8KTGltYmFuZwpMaW5jYW5nCkxhbmNhc3RlcgpMb2VpCkxhIFBlZHJlcmEKTGFtcGFuZwpMZSBQdXkKUHVlcnRvIExlZ3XDrXphbW8KTGlzbW9yZQpHaGFkYW1lcwpBbHRhaQpMb3JldG8KTHVkaGlhaGEKTHVlbmEKQ2FwZSBMaXNidXJuZQpMdXd1awpHeXVtcmkKTHVhbmcgTmFtdGhhCkx5bmNoYnVyZwpGYWlzYWxhYmFkCkxhemFyZCBDYXJkZW5hcwpNYXRhbW9yb3MKVGFrCk1heWFndWV6Ck1vbmJldHN1Ck1hbmlzdGVlCk1hc2JhdGUKTWVyY2VkCk1jQ29vawpNYWNhcGEKTWNBcnRodXIgUml2ZXIgTWluZQpNZW5kaQpNYW50YQpNYXJlCk1lcmlkaWFuCk1mdXdlCk1hcmdhdGUKTWFuZ2FpYSBJc2xhbmQKTWlsaW5naW1iaQpDYXN0cm8KTWFubmhlaW0KTXVza2Vnb24KTWVyYXVrZQpNaWxvcwpNYW5sZXkgSG90IFNwcmluZ3MKTWFtbW90aCBMYWtlcwpNYWlvCk1lbG9uZ3VhbmUKTW9kZXN0bwpNaXRpYXJvIElzbGFuZApNb3VudGFpbiBWaWxsYWdlCk1ha2FsZQpNZXJpZGEKTW9yZWUKTXVzY2xlIFNob2FscwpNYXNzZW5hCk1hc2VydQpNYXNzYXdhCk1vY2FtZWRlcwpNb250cm9zZSBDTwpNZXRha2F0bGEKTWFuemluaQpNaW5hdGl0bGFuCkthbXVlbGEKTWF1a2UgSXNsYW5kCk1hcmlvbgpNYWV3byBJc2xhbmQKTXVyZW4KTXlzb3JlCk10d2FyYQpNYW5pemFsZXMKTmFoYQpOYXJhdGhpd2F0Ck5pa29sYWkKTnVldm8gTGFyZWRvCk5lbHNvbiBMYWdvb24KWGlueXVhbgpTaW5vcApOdXF1w60KTm9ycmtvZXBpbmcKTmFraG9uIFNpIFRoYW1tYXJhdApXYWppbWEKUmFuYWktTmF0dW5hIEJlc2FyIElzbGFuZApOZWl2YQpOYXJ2aWsKU3VueWFuaQpPcmFuZ2UKQ2Fjb2FsCk9iaWhpcm8KSXR0b3Fxb3J0b29ybWlpdApCb2RhaWJvCk11YW5nIFhheQpPcm5za29sZHN2aWsKT2dkZW4KR2VvcmdldG93bgpPZ2RlbnNidXJnCkJlc2xhbgpPc2hpbWEKT2tzaWJpbApPcmxhbmQKU2FvIFBhdWxvIGRlIE9saXZlbmNhCldvbGYgUG9pbnQKT2x5bXBpYyBEYW0KTW9zdGFyCk9yYWRlYQpPbmRhbmd3YQpPZGF0ZSBOb3NoaXJvCk9yc2sKUEFEVUNBSApIZWFseQpQYXJvcwpQYXVsbyBBbGZvbnNvClBhcmFidXJkb28KUHV0YW8KUGllZHJhcyBOZWdyYXMKUGVuZGxldG9uClBldHJvemF2b2RzawpQZWxvdGFzClBlbnphClBhcnNhYmFkCkdyZWVudmlsbGUKUGhhbGFib3J3YQpIYXR0aWVzYnVyZy9MYXVyZWwKUG9jYXRlbGxvClBhcmludGlucwpQaWxvdCBQb2ludApQaXVyYQpQb2ludCBMYXkKUGFuamd1cgpQQVJLRVJTQlVSRwpQb2toYXJhClBlbGxzdG9uClBvcnQgTGluY29sbgpQdWVydG8gTWFkcnluClBhbXBsb25hClBvcnQgR2VudGlsClBvdG9zaQpQYWdvIFBhZ28KUG9wYXlhbgpQcmVzcXVlIElzbGUKUGFyYW5hClByZXNjb3R0ClBocmFlClByYXNsaW4KUG9zbwpQb3J0c21vdXRoClBvc2FkYXMKUG90Z2lldGVyc3J1cwpQb3J0IEhlaWRlbgpQb3J0bGFuZApQb3J0IE1vbGxlcgpQdWVibG8KUHVlcnRvIE9iYWxkaWEKQXJneWxlClByb3ZpZGVuY2lhClByb3ZpbmNldG93bgpQZXZlawpQdWVydG8gRXNjb25kaWRvClBvcnRvIFNhbnRvClB1ZXJ0byBBeWFjdWNobwpQYWkKUGlldGVybWFyaXR6YnVyZwpVeW8KUmFmaGEKUmFqa290ClJpY2hhcmQncyBCYXkKUmlvIEhhY2hhClJpY2htb25kClJlZGRpbmcKUmVzaXN0ZW5jaWEKR29ybm8tQWx0YXlzawpCdXJnb3MKUmlvIEhvbmRvClJpYmVyYWx0YQpSaXZlcnRvbiBXWQpMb2dyb8Oxby1BZ29uY2lsbG8KUm9ja2xhbmQKUmVubmVsbCBJc2xhbmQKUm9ubmUKUm9pIEV0ClJvbmRvbm9wb2xpcwpSb3N3ZWxsClJvZHJpZ3VleiBJc2xhbmQKUm9yb3MKUm9jayBTb3VuZApSb3R1bWEKQXJ1YQpNYXJhdQpSdXRsYW5kClJpbyBWZXJkZQpSb3ZhbmllbWkKUm94YXMgQ2l0eQpTdG9ja3RvbgpTb2NvdHJhClNhbiBDcmlzdMOzYmFsClNhbnRhIENydXovR3JhY2lvc2EgQmF5L0x1b3ZhClNhbnRpYWdvIERlbCBFc3Rlcm8KU2FuYW5kYWoKU2FuZCBQb2ludApTaWRuZXkKU2FvIEZpbGlwZSwgRm9nbyBJc2xhbmQKU2FudGEgRmUKU29lbmRlcmJvcmcKU2hpbGxvbmcKTmFua2ktc2hpcmFoYW1hClNoZXJpZGFuClNoYWdlbHVrClNhbiBKb3NlIERlbCBHdWF2aWFyZQpTYW4gSm9zZQpTYW8gR2FicmllbApTYW4gQW5nZWxvClNraWVuClNva290bwpTYXJhbmFjIExha2UKU2FsYW1hbmNhClNhbGluYQpTbGVldG11dGUKU2FsdCBDYXkKU3QuIE1pY2hhZWwKU3RlbGxhIE1hcmlzClNha29uIE5ha2hvbgpTYW50YSBBbmEgRGUgVWFpcmVuClNhbiBUb21lCldpY2hpdGEgRmFsbHMKUGVudGVjb3N0IElzbGFuZApNJ2JhbnphLWNvbmdvClNhbnRhIFRlcmV6aW5oYQpTYXR1IE1hcmUKU2lvdXggQ2l0eQpTYXZvbmxpbm5hClNhbiBBbnRvbmlvClNhbyBGZWxpeCBkbyBYaW5ndQpTaW1hbwpTaG9uYWkKU2FuIEpvc2UKVGFnYmlsYXJhbgpUYXJ0dQpGb3J0IExlb25hcmR3b29kClR1bWJlcwpUYWJhdGluZ2EKVGFtYm93ClRyZWFzdXJlIENheQpUYWNoZW5nClR1bWFjbwpUcmF0ClRldGVyYm9ybwpUZWJlc3NhCsOHb3JsdQpUb25nb2EgSXNsYW5kClRpbmdvIE1hcmlhClRvdWdnb3VydApUcm9sbGhhdHRhbgpTdWtob3RoYWkKVGh1bGUKVGltYXJ1ClRha29yYWRpClRha2Fwb3RvClRva3VzaGltYQpUYXRhbGluYQpUdW1saW5nIFRhcgpUYW1hbGUKT3JpeGltaW5hClRhbXdvcnRoClRhbmp1bmcgUGluYW5nClRhaW5hbgpUb2dpYWsgVmlsbGFnZQpUb3VobwpUYXJrby1TYWxlClRpcmVlClRyaW5jaW9tYWxlZQpUcnVqaWxsbwpUcmFuZwpUYW4gVGFuClRvdHRvcmkKUm94YW5hCkZlbmduaW4KVHVsY2FuClR1Y3VtYW4KVHVndWVnYXJhbwpUdXJhaWYKVGhpZWYgUml2ZXIgRmFsbHMKVHdpbiBGYWxscwpUZXhhcmthbmEKVXpoZ29yb2QKS3VtZWppbWEKVXRpbGEKUXVpbmN5ClF1aW1wZXIKVWt1bmRhClVzdC1LdXQKT2xnaWkKVWxhYW5nb20KVXVtbWFubmFxClJhbm9uZwpLdXJlc3NhYXJlClVydWd1YWlhbmEKR3Jvem55Ckt1cnNrClN0LiBBdWd1c3RpbmUgQWlycG9ydApVbXRhdGEKTnlhbGEKVXl1bmkKVmFudWEgQmFsYXZ1ClZpY3RvcmlhCk92ZGEKRmFnZXJuZXMKVmFsZGV6ClZlcm5hbApWaWpheWF3YWRhClZpbGxhIEdhcnpvbgpLYW5wdXIKVmlubml0c2EKVmlzYWxpYQpSYWNoIEdpYQpWYWxkb3N0YQpWYWxlc2RpcgpWYWxlcmEKQW5nZWxzZXkKQ2hpbW9pbwpWaXJhYwpWYWxsZWR1cGFyClZlbGlreSBVc3R5dWcKV2FuZ2FudWkKV2FwZW5hbWFuZGEKQmVhdmVyCldlaXBhCldhaW5nYXB1CldoYWthdGFuZQpXb25qdQpXYWxhaGEKU2VsYXdpawpNYW5hbmFyYQpXYW1lbmEKTmFnYQpXb3JsYW5kCldlc3Rwb3J0CldoeWFsbGEKSGFtYnVyZwpLYW5naXFzdWFsdWpqdWFxClBob24gU2F2YW4KVGhhcmdvbWluZGFoCkJyYW5kb24KTmFpbgpZYXN1agpXZWt3ZWV0aQpGb3J0IFNpbXBzb24KS2luZ3N0b24KR3Jpc2UgRmlvcmQKQXJ4YW4KWWFraW1hCktpbW1pcnV0CldoYXTDrApMbG95ZG1pbnN0ZXIKU29rY2hvIC8gR2FuZ25ldW5nCk9nb2tpIFBvc3QKWW9sYQpQYXVsYXR1awpQZWF3YW51Y2sKUHJpbmNlIFB1cGVydApQb3dlbGwgUml2ZXIKTGV0aGJyaWRnZQpHYW3DqHTDrApUdWt0b3lha3R1awpZdXNodQpCcm91Z2h0b24gSXNsYW5kClZpY3RvcmlhCll1emhuby1LdXJpbHNrCk1lZGljaW5lIEhhdApQZW50aWN0b24KU2FuZHNwaXQKU2FybmlhClRyYWlsCkZvcnQgTWNwaGVyc29uCktlZ2Fza2EKTWFzc2V0Ck5ld21hbgpaaGFuZ2ppYWtvdQpTdC4tcGllcnJlAE5ldGhlcmxhbmRzCkdlcm1hbnkKRnJhbmNlClR1cmtleQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQ2hpbmEKR2VybWFueQpVbml0ZWQgU3RhdGVzClJ1c3NpYQpVbml0ZWQgQXJhYiBFbWlyYXRlcwpVbml0ZWQgS2luZ2RvbQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIEtpbmdkb20KU3BhaW4KSXRhbHkKVW5pdGVkIFN0YXRlcwpTcGFpbgpCZWxnaXVtClVuaXRlZCBTdGF0ZXMKVW5pdGVkIEtpbmdkb20KQ2hpbmEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpHZXJtYW55CkNhbmFkYQpDaGluYQpJcmVsYW5kClJ1c3NpYQpVbml0ZWQgU3RhdGVzCkF1c3RyaWEKVW5pdGVkIFN0YXRlcwpTd2l0emVybGFuZApVbml0ZWQgU3RhdGVzCkhvbmcgS29uZwpVbml0ZWQgU3RhdGVzClNvdXRoIEtvcmVhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpTcGFpbgpTd2VkZW4KU2luZ2Fwb3JlClVuaXRlZCBTdGF0ZXMKRGVubWFyawpGcmFuY2UKVGhhaWxhbmQKU3BhaW4KUWF0YXIKSXRhbHkKUnVzc2lhCk1hbGF5c2lhCkdlcm1hbnkKU2F1ZGkgQXJhYmlhCkNoaW5hClVuaXRlZCBTdGF0ZXMKR3JlZWNlCkphcGFuCk5vcndheQpVbml0ZWQgU3RhdGVzClBvcnR1Z2FsClVuaXRlZCBTdGF0ZXMKVGFpd2FuClN3aXR6ZXJsYW5kClR1cmtleQpJbmRpYQpVbml0ZWQgU3RhdGVzClNwYWluCkNhbmFkYQpDaGluYQpNZXhpY28KQ3plY2ggUmVwdWJsaWMKR2VybWFueQpVbml0ZWQgU3RhdGVzCk1vcm9jY28KQnJhemlsClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBBcmFiIEVtaXJhdGVzClVuaXRlZCBLaW5nZG9tCkZpbmxhbmQKRnJhbmNlCkNoaW5hCkdlcm1hbnkKVW5pdGVkIEtpbmdkb20KQXVzdHJhbGlhClNwYWluCkNoaW5hCkluZGlhCkZyYW5jZQpDaGluYQpCZWxnaXVtClNwYWluClVuaXRlZCBLaW5nZG9tCkVneXB0Ck1leGljbwpTb3V0aCBBZnJpY2EKR2VybWFueQpJdGFseQpTYXVkaSBBcmFiaWEKVW5pdGVkIEFyYWIgRW1pcmF0ZXMKSXNyYWVsClBoaWxpcHBpbmVzClBvbGFuZApIdW5nYXJ5CkZyYW5jZQpNYWx0YQpDYW5hZGEKVW5pdGVkIFN0YXRlcwpFdGhpb3BpYQpDb2xvbWJpYQpKYXBhbgpVbml0ZWQgS2luZ2RvbQpJdGFseQpSdXNzaWEKVW5pdGVkIFN0YXRlcwpDaGluYQpQYW5hbWEKQ2hpbmEKVW5pdGVkIFN0YXRlcwpDaGluYQpHZXJtYW55ClVuaXRlZCBTdGF0ZXMKUm9tYW5pYQpMYXR2aWEKQ2hpbmEKS2VueWEKRnJhbmNlClJ1c3NpYQpUdXJrZXkKSXRhbHkKQ2hpbmEKQWxnZXJpYQpJdGFseQpJbmRvbmVzaWEKUG9ydHVnYWwKTmV0aGVybGFuZHMKVW5pdGVkIEtpbmdkb20KR3JlZWNlClVrcmFpbmUKUG9ydHVnYWwKQ2hpbmEKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKVHVuaXNpYQpDYW5hZGEKRnJhbmNlClNwYWluCkNoaW5hClVuaXRlZCBTdGF0ZXMKU3BhaW4KQ2hpbmEKVW5pdGVkIEtpbmdkb20KSmFwYW4KS3V3YWl0ClVuaXRlZCBTdGF0ZXMKVXpiZWtpc3RhbgpTcGFpbgpKb3JkYW4KVW5pdGVkIFN0YXRlcwpQZXJ1Ckx1eGVtYm91cmcKRnJhbmNlCkNoaW5hClNwYWluCkN5cHJ1cwpBdXN0cmFsaWEKR3JlZWNlCkNoaW5hCk9tYW4KQ2hpbmEKQ2hpbmEKVmlldG5hbQpVbml0ZWQgU3RhdGVzClBvbGFuZApSdXNzaWEKU2VyYmlhCkdlcm1hbnkKVW5pdGVkIEtpbmdkb20KSXRhbHkKR3JlZWNlCkNoaW5hCkJyYXppbApOZXcgWmVhbGFuZApJdGFseQpJdGFseQpCcmF6aWwKU3BhaW4KVW5pdGVkIFN0YXRlcwpGcmFuY2UKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpNb3JvY2NvClB1ZXJ0byBSaWNvCk5vcndheQpUaGFpbGFuZApDaGluYQpVbml0ZWQgS2luZ2RvbQpEb21pbmljYW4gUmVwdWJsaWMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClNhdWRpIEFyYWJpYQpDaGluYQpQb2xhbmQKR2VybWFueQpGcmFuY2UKVmVuZXp1ZWxhClZpZXRuYW0KQ2hpbmEKTGl0aHVhbmlhClR1cmtleQpLYXpha2hzdGFuCkxlYmFub24KQnJhemlsCkFyZ2VudGluYQpUdXJrZXkKSXJhbgpDaGluYQpHZXJtYW55Ck5pZ2VyaWEKVW5pdGVkIFN0YXRlcwpTYXVkaSBBcmFiaWEKSmFwYW4KVW5pdGVkIFN0YXRlcwpDcm9hdGlhCkluZG9uZXNpYQpCYWhyYWluCkl0YWx5ClNyaSBMYW5rYQpVbml0ZWQgQXJhYiBFbWlyYXRlcwpBcmdlbnRpbmEKTWV4aWNvCkNoaW5hCkJlbGFydXMKQ2hpbGUKQnVsZ2FyaWEKQ2hpbmEKQ2hpbmEKSW5kaWEKQ2hpbmEKRGVubWFyawpHcmVlY2UKR3JlZWNlCkF6ZXJiYWlqYW4KSXJhbgpVbml0ZWQgU3RhdGVzCkl0YWx5ClVuaXRlZCBTdGF0ZXMKSXRhbHkKQ2hpbmEKQ2hpbmEKQW5nb2xhCkluZGlhCk1hY2F1CkJhaGFtYXMKQ2hpbmEKR2VybWFueQpQYWtpc3RhbgpBdXN0cmFsaWEKQ29zdGEgUmljYQpTcGFpbgpJdGFseQpDYW5hZGEKQ2hpbmEKVGFpd2FuClBha2lzdGFuClVuaXRlZCBTdGF0ZXMKQ3JvYXRpYQpOb3J3YXkKSW5kaWEKSmFwYW4KSmFwYW4KVW5pdGVkIEtpbmdkb20KU291dGggS29yZWEKU3BhaW4KQnJhemlsCkNoaW5hClVuaXRlZCBTdGF0ZXMKUnVzc2lhClVuaXRlZCBTdGF0ZXMKTm9yd2F5ClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpCYW5nbGFkZXNoCkljZWxhbmQKUGFraXN0YW4KQ2hpbmEKTmV0aGVybGFuZHMgQW50aWxsZXMKSXJhbgpLYXpha2hzdGFuClNvdXRoIEtvcmVhClVuaXRlZCBTdGF0ZXMKQXJtZW5pYQpDdWJhCkNoaW5hCkl0YWx5Ckl0YWx5ClVuaXRlZCBTdGF0ZXMKQ2hpbmEKQ2FuYWRhClVuaXRlZCBTdGF0ZXMKU2VuZWdhbApTd2VkZW4KVGhhaWxhbmQKRnJhbmNlClVuaXRlZCBTdGF0ZXMKTWV4aWNvCkdlcm1hbnkKUGFwdWEgTmV3IEd1aW5lYQpFbCBTYWx2YWRvcgpNZXhpY28KSXRhbHkKVGFqaWtpc3RhbgpOZXBhbApTd2VkZW4KSmFwYW4KVW5pdGVkIFN0YXRlcwpOb3J3YXkKUG9sYW5kCkdoYW5hCk1hbGF5c2lhCkF1c3RyYWxpYQpQb3J0dWdhbApKZXJzZXkKR3JlZWNlClVuaXRlZCBTdGF0ZXMKSXJlbGFuZApGcmVuY2ggUG9seW5lc2lhCk5ldGhlcmxhbmRzCkRvbWluaWNhbiBSZXB1YmxpYwpVbml0ZWQgU3RhdGVzCkJyYXppbApOb3J3YXkKQ2hpbmEKQ2hpbmEKVW5pdGVkIEtpbmdkb20KVW5pdGVkIEtpbmdkb20KUGhpbGlwcGluZXMKQ2hpbmEKVHVya2V5Ckdlcm1hbnkKUnVzc2lhCkphbWFpY2EKQnVybWEKVW5pdGVkIFN0YXRlcwpJdGFseQpHZXJtYW55CkNoaW5hCk1hbGRpdmVzClR1bmlzaWEKQnJhemlsCkVzdG9uaWEKSXRhbHkKQ3JvYXRpYQpQb2xhbmQKTWF1cml0aXVzCkF1c3RyYWxpYQpGcmFuY2UKVW5pdGVkIFN0YXRlcwpCcmF6aWwKVGhhaWxhbmQKSXRhbHkKRWd5cHQKUnVzc2lhClVuaXRlZCBTdGF0ZXMKU3BhaW4KSXJlbGFuZApJbmRvbmVzaWEKRnJhbmNlClBvbGFuZApDYW5hZGEKQXJ1YmEKTW9sZG92YQpDeXBydXMKWWVtZW4KR2VvcmdpYQpFY3VhZG9yCkJyYXppbApVbml0ZWQgU3RhdGVzClR1bmlzaWEKRmlqaQpDaGluYQpJcmFuCkxpYnlhCkNyb2F0aWEKVW5pdGVkIFN0YXRlcwpOaWdlcmlhCkFudGlndWEgYW5kIEJhcmJ1ZGEKRnJhbmNlClN1ZGFuClVuaXRlZCBTdGF0ZXMKQWxnZXJpYQpVbml0ZWQgU3RhdGVzClRhaXdhbgpVbml0ZWQgU3RhdGVzClVuaXRlZCBLaW5nZG9tCkluZG9uZXNpYQpJdGFseQpDaGluYQpDYW5hZGEKTW9yb2NjbwpVbml0ZWQgU3RhdGVzClNvdXRoIEFmcmljYQpUYW56YW5pYQpLeXJneXpzdGFuCkphcGFuClNsb3ZlbmlhClVuaXRlZCBTdGF0ZXMKUnVzc2lhClNwYWluCk1leGljbwpNYWNlZG9uaWEKVW5pdGVkIFN0YXRlcwpJdGFseQpDb3RlIGQnSXZvaXJlClR1cmtleQpOZXcgWmVhbGFuZApJbmRpYQpVbml0ZWQgS2luZ2RvbQpDYW1lcm9vbgpHZXJtYW55Ckd1YXRlbWFsYQpSdXNzaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpUdXJrcyBhbmQgQ2FpY29zIElzbGFuZHMKVHJpbmlkYWQgYW5kIFRvYmFnbwpNZXhpY28KQXVzdHJpYQpNYWRhZ2FzY2FyClZhbnVhdHUKTmV3IFplYWxhbmQKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQmVuaW4KVmlldG5hbQpBdXN0cmFsaWEKSXJhcQpDb25nbyAoS2luc2hhc2EpClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpFZ3lwdApVa3JhaW5lClJ1c3NpYQpSdXNzaWEKRnJhbmNlCk1hbGF5c2lhClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKQ2FtYm9kaWEKTm9yd2F5ClJ1c3NpYQpDYW5hZGEKVW5pdGVkIFN0YXRlcwpJdGFseQpCYXJiYWRvcwpOZXRoZXJsYW5kcyBBbnRpbGxlcwpDaGluYQpVZ2FuZGEKVW5pdGVkIEtpbmdkb20KQ2F5bWFuIElzbGFuZHMKU3dlZGVuCkd1YW0KRWN1YWRvcgpTb2xvbW9uIElzbGFuZHMKSmFtYWljYQpMaXRodWFuaWEKVGFqaWtpc3RhbgpVbml0ZWQgU3RhdGVzClBvbGFuZApVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKRWd5cHQKVmlyZ2luIElzbGFuZHMKUnVzc2lhClRhaXdhbgpSdXNzaWEKQ2hpbmEKQ2hpbmEKWWVtZW4KUnVzc2lhCkJyYXppbApVbml0ZWQgS2luZ2RvbQpTbG92YWtpYQpJbmRpYQpCcmF6aWwKUm9tYW5pYQpDb2xvbWJpYQpDaGluYQpHZXJtYW55ClVuaXRlZCBTdGF0ZXMKR2VybWFueQpCcmF6aWwKQ2hpbmEKWmFtYmlhCkJyYXppbApDb2xvbWJpYQpVbml0ZWQgU3RhdGVzCkJyYXppbApVbml0ZWQgU3RhdGVzCkJyYXppbApBbGJhbmlhClVuaXRlZCBTdGF0ZXMKQ2hpbmEKQ2hpbmEKQ2hpbmEKQ2FuYWRhCkNhbmFkYQpJbmRpYQpDaGluYQpVbml0ZWQgS2luZ2RvbQpJbmRvbmVzaWEKVW5pdGVkIFN0YXRlcwpJdGFseQpSd2FuZGEKVW5pdGVkIFN0YXRlcwpCb2xpdmlhClNwYWluClBvcnR1Z2FsClBha2lzdGFuClNlcmJpYQpVbml0ZWQgU3RhdGVzCkthemFraHN0YW4KU3BhaW4KU3BhaW4KSW5kaWEKVW5pdGVkIFN0YXRlcwpNYWxpClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpNb3JvY2NvClVuaXRlZCBTdGF0ZXMKR2Fib24KVG9nbwpVa3JhaW5lCkNoaW5hClJ1c3NpYQpEb21pbmljYW4gUmVwdWJsaWMKU3BhaW4KQ2FwZSBWZXJkZQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKTGFvcwpTcGFpbgpDaGluYQpTd2VkZW4KTm9yd2F5CkJlbGl6ZQpHdWVybnNleQpSdXNzaWEKSXJhbgpBZmdoYW5pc3RhbgpTcGFpbgpDb3N0YSBSaWNhCkNoaW5hCk1vemFtYmlxdWUKSXJlbGFuZApVbml0ZWQgU3RhdGVzClJ1c3NpYQpVbml0ZWQgU3RhdGVzCkJ1cmtpbmEgRmFzbwpDYW1ib2RpYQpDYXBlIFZlcmRlCkhvbmR1cmFzCkphcGFuClJ1c3NpYQpJcmFuCkluZG9uZXNpYQpCcnVuZWkKUnVzc2lhClVuaXRlZCBTdGF0ZXMKWmltYmFid2UKQ2hpbmEKVW5pdGVkIFN0YXRlcwpWZW5lenVlbGEKQ3JvYXRpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBLaW5nZG9tClVuaXRlZCBTdGF0ZXMKTW9uZ29saWEKVW5pdGVkIFN0YXRlcwpDaGluYQpDaGluYQpEZW5tYXJrCklyYXEKRnJhbmNlCkNhcGUgVmVyZGUKU291dGggQWZyaWNhClVuaXRlZCBTdGF0ZXMKU291dGggS29yZWEKTWV4aWNvCkRqaWJvdXRpCkluZG9uZXNpYQpNYWxheXNpYQpVbml0ZWQgU3RhdGVzCkNoaW5hCkNoaW5hCkF1c3RyYWxpYQpLeXJneXpzdGFuClVuaXRlZCBTdGF0ZXMKSGFpdGkKR3VhZGVsb3VwZQpSZXVuaW9uClVuaXRlZCBTdGF0ZXMKQm9zbmlhIGFuZCBIZXJ6ZWdvdmluYQpOYW1pYmlhCkNhbmFkYQpDaGluYQpDYW5hZGEKQ2FuYWRhCkNoaW5hCkdyZWVjZQpDaGluYQpVbml0ZWQgU3RhdGVzCklyYW4KU3dpdHplcmxhbmQKVW5pdGVkIFN0YXRlcwpDb25nbyAoQnJhenphdmlsbGUpClVrcmFpbmUKQ2hpbmEKR2VybWFueQpCcmF6aWwKU2llcnJhIExlb25lCkluZGlhCkNoaW5hClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKU3dlZGVuClVydWd1YXkKQ2hhZApNb3JvY2NvCkNhbWVyb29uClVrcmFpbmUKQnJhemlsCkluZGlhClVuaXRlZCBTdGF0ZXMKQnJhemlsClJ1c3NpYQpGaWppCk1hbGF5c2lhCk1vbnRlbmVncm8KTW9yb2NjbwpSb21hbmlhClNhaW50IEx1Y2lhCkJvbGl2aWEKQ2hpbmEKU2F1ZGkgQXJhYmlhClR1cmttZW5pc3RhbgpMaWJ5YQpGcmFuY2UKQnVsZ2FyaWEKVW5pdGVkIFN0YXRlcwpCYW5nbGFkZXNoClVuaXRlZCBTdGF0ZXMKQ2hpbmEKRnJhbmNlCkFyZ2VudGluYQpVbml0ZWQgU3RhdGVzCkFsZ2VyaWEKVW5pdGVkIFN0YXRlcwpNYXJ0aW5pcXVlCkdlcm1hbnkKSW5kaWEKQXVzdHJpYQpCcmF6aWwKVW5pdGVkIEtpbmdkb20KVW5pdGVkIFN0YXRlcwpHcmVlY2UKVGFuemFuaWEKR3JlZWNlClVuaXRlZCBTdGF0ZXMKVW5pdGVkIEtpbmdkb20KSmFwYW4KVW5pdGVkIFN0YXRlcwpDaGluYQpJbmRvbmVzaWEKVW5pdGVkIFN0YXRlcwpOZXRoZXJsYW5kcwpKYXBhbgpSdXNzaWEKVW5pdGVkIFN0YXRlcwpQb2xhbmQKSXJhbgpIb25kdXJhcwpJdGFseQpDdWJhCktlbnlhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpUdXJrZXkKTm9yd2F5CkluZG9uZXNpYQpJdGFseQpQYXJhZ3VheQpNZXhpY28KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkZyYW5jZQpCcmF6aWwKQ2hpbmEKTWV4aWNvCk1heW90dGUKU2F1ZGkgQXJhYmlhClVuaXRlZCBTdGF0ZXMKQmFoYW1hcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKTm9yd2F5CklzbGUgb2YgTWFuCkluZGlhClJ1c3NpYQpKYXBhbgpDaGluYQpGcmFuY2UKSW5kb25lc2lhClR1bmlzaWEKVW5pdGVkIFN0YXRlcwpCcmF6aWwKUnVzc2lhCkNoaW5hClNwYWluClVuaXRlZCBTdGF0ZXMKSG9uZHVyYXMKVmFudWF0dQpOb3J0aGVybiBNYXJpYW5hIElzbGFuZHMKTWV4aWNvCkZpbmxhbmQKQXVzdHJhbGlhClRoYWlsYW5kClJ1c3NpYQpSdXNzaWEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkVyaXRyZWEKSW5kb25lc2lhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIEtpbmdkb20KRnJhbmNlCkthemFraHN0YW4KVW5pdGVkIFN0YXRlcwpNZXhpY28KSW5kb25lc2lhClVrcmFpbmUKRG9taW5pY2EKUGhpbGlwcGluZXMKRnJhbmNlClJ1c3NpYQpVbml0ZWQgU3RhdGVzCkZyYW5jZQpVbml0ZWQgU3RhdGVzCkNoaW5hCk5ldyBDYWxlZG9uaWEKTm9yd2F5ClBhcHVhIE5ldyBHdWluZWEKSmFwYW4KQ2hpbmEKQ3ViYQpVa3JhaW5lClVuaXRlZCBTdGF0ZXMKUnVzc2lhCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkNoaW5hCkNoaW5hCkphcGFuCkdlb3JnaWEKUGFwdWEgTmV3IEd1aW5lYQpJbmRpYQpEb21pbmljYW4gUmVwdWJsaWMKQ2hpbmEKS2VueWEKR3JlZWNlCk1leGljbwpOaWdlcgpSdXNzaWEKSXJhcQpNYXVyaXRhbmlhClV6YmVraXN0YW4KTmV3IENhbGVkb25pYQpNb3JvY2NvCkNvbmdvIChCcmF6emF2aWxsZSkKSXRhbHkKR3JlZWNlCkNvb2sgSXNsYW5kcwpNb3JvY2NvClllbWVuCkZyYW5jZQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKU2V5Y2hlbGxlcwpVbml0ZWQgU3RhdGVzClBha2lzdGFuCkluZG9uZXNpYQpFcXVhdG9yaWFsIEd1aW5lYQpTYXVkaSBBcmFiaWEKQnJhemlsClJ1c3NpYQpCdWxnYXJpYQpNZXhpY28KQnJhemlsCkNoaW5hCkNoaW5hCkNhbmFkYQpDYW5hZGEKQ2FuYWRhClRhbnphbmlhCkRlbm1hcmsKQ29sb21iaWEKQnJhemlsClVuaXRlZCBTdGF0ZXMKTm9yd2F5ClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKQmVybXVkYQpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpDdWJhCkNoaW5hClVuaXRlZCBTdGF0ZXMKSXRhbHkKR3VpbmVhClBoaWxpcHBpbmVzCkNvbG9tYmlhClVuaXRlZCBLaW5nZG9tCkN5cHJ1cwpDb2xvbWJpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQm90c3dhbmEKR3JlbmFkYQpHcmVlbmxhbmQKTmV0aGVybGFuZHMKU29tYWxpYQpSdXNzaWEKVHVya2V5ClBoaWxpcHBpbmVzCklyYXEKSW5kaWEKQ2hpbmEKU291dGggU3VkYW4KTmlnZXJpYQpJcmFuClBoaWxpcHBpbmVzCkdyZWVjZQpOb3J3YXkKVW5pdGVkIFN0YXRlcwpCZWxnaXVtCkF1c3RyaWEKRnJhbmNlCkJyYXppbApWZW5lenVlbGEKQnVybWEKQXJnZW50aW5hCk5pY2FyYWd1YQpCcmF6aWwKU29tYWxpYQpNZXhpY28KUGFraXN0YW4KSmFwYW4KSW5kaWEKVW5pdGVkIEtpbmdkb20KSmFwYW4KR2VybWFueQpJbmRvbmVzaWEKVW5pdGVkIFN0YXRlcwpJcmFuCkNyb2F0aWEKUnVzc2lhCkJyYXppbApHcmVlY2UKRG9taW5pY2FuIFJlcHVibGljClBvcnR1Z2FsCkNoaW5hClBha2lzdGFuCkphcGFuCk5vcndheQpNZXhpY28KSW5kaWEKQ2hpbmEKQ2FuYWRhClNhdWRpIEFyYWJpYQpDYW5hZGEKQ2FuYWRhClNwYWluCkFsZ2VyaWEKTWV4aWNvCk1vemFtYmlxdWUKQ2hpbmEKUnVzc2lhClVuaXRlZCBTdGF0ZXMKU29tYWxpYQpJbmRvbmVzaWEKQ2hpbmEKR2FtYmlhCkZyZW5jaCBQb2x5bmVzaWEKQXJnZW50aW5hClVuaXRlZCBTdGF0ZXMKSXJhcQpVbml0ZWQgU3RhdGVzCkJvbGl2aWEKUnVzc2lhCkluZGlhCk1leGljbwpDaGluYQpHcmVlY2UKTm9yd2F5CkNvbmdvIChLaW5zaGFzYSkKR3V5YW5hClVuaXRlZCBTdGF0ZXMKS2F6YWtoc3RhbgpHZXJtYW55CkNvbW9yb3MKVW5pdGVkIFN0YXRlcwpDaGluYQpDaGluYQpSb21hbmlhCkJyYXppbApCcmF6aWwKSmFwYW4KQ2hpbmEKTWFsYXlzaWEKSmFwYW4KTm9yd2F5ClVuaXRlZCBTdGF0ZXMKSG9uZHVyYXMKQnJhemlsCk1hbGF3aQpMYW9zCkVneXB0ClVuaXRlZCBTdGF0ZXMKUGFwdWEgTmV3IEd1aW5lYQpCcmF6aWwKVW5pdGVkIFN0YXRlcwpNZXhpY28KVW5pdGVkIFN0YXRlcwpSdXNzaWEKWmFtYmlhCkNoaW5hClJ1c3NpYQpTdXJpbmFtZQpJbmRvbmVzaWEKUGFwdWEgTmV3IEd1aW5lYQpVbml0ZWQgU3RhdGVzCkFyZ2VudGluYQpMaWJlcmlhCkluZGlhCkZyYW5jZQpDdWJhCkdyZWVubGFuZApTYWludCBMdWNpYQpTcGFpbgpQb2xhbmQKQm9saXZpYQpGaW5sYW5kClVuaXRlZCBTdGF0ZXMKU2F1ZGkgQXJhYmlhClR1cmtleQpVemJla2lzdGFuCkNoaW5hCkNoaW5hCkNoaW5hCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCklyYW4KR2VybWFueQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQ2hpbGUKUnVzc2lhCkluZGlhClVuaXRlZCBTdGF0ZXMKQWxnZXJpYQpDb2xvbWJpYQpJbmRpYQpNb3phbWJpcXVlClVuaXRlZCBTdGF0ZXMKVmVuZXp1ZWxhCk5vcndheQpOZXRoZXJsYW5kcyBBbnRpbGxlcwpCcmF6aWwKQXVzdHJhbGlhCkZyYW5jZQpVbml0ZWQgU3RhdGVzCk1leGljbwpBcmdlbnRpbmEKQ2hpbmEKR2VybWFueQpVemJla2lzdGFuClVuaXRlZCBTdGF0ZXMKQmFoYW1hcwpVbml0ZWQgU3RhdGVzClR1cmtleQpDaGluYQpKYXBhbgpBbGdlcmlhCkNoaW5hClNyaSBMYW5rYQpJbmRpYQpVbml0ZWQgU3RhdGVzCkF1c3RyaWEKQ2hpbmEKQnJhemlsClRoYWlsYW5kCkthemFraHN0YW4KSXJlbGFuZApOb3J3YXkKSmFwYW4KSW5kb25lc2lhCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCk1leGljbwpTcGFpbgpJcmFuClBvbGFuZApDaGluYQpOb3J3YXkKQmFoYW1hcwpSdXNzaWEKTm9yd2F5ClVuaXRlZCBTdGF0ZXMKQm90c3dhbmEKQ2hpbmEKU2FpbnQgS2l0dHMgYW5kIE5ldmlzCkphcGFuCkFsZ2VyaWEKUGFuYW1hCk1leGljbwpBdXN0cmFsaWEKSW5kb25lc2lhCk1vemFtYmlxdWUKVmVuZXp1ZWxhClVuaXRlZCBTdGF0ZXMKRnJlbmNoIFBvbHluZXNpYQpBcmdlbnRpbmEKUGFsYXUKVW5pdGVkIFN0YXRlcwpNYWxheXNpYQpSdXNzaWEKQnJhemlsClNhaW50IEtpdHRzIGFuZCBOZXZpcwpVemJla2lzdGFuCk9tYW4KTWV4aWNvCkN1YmEKSW5kb25lc2lhClVuaXRlZCBTdGF0ZXMKQnJhemlsCkluZGlhClllbWVuCkphcGFuCk1vemFtYmlxdWUKQnJhemlsCk1vbnRlbmVncm8KTWFkYWdhc2NhcgpKYXBhbgpNZXhpY28KUGFraXN0YW4KU3dlZGVuClZlbmV6dWVsYQpJbmRpYQpSdXNzaWEKQW5nb2xhCkNhcGUgVmVyZGUKU3dlZGVuCkphcGFuCkNhbmFkYQpDaGluYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCklyYW4KTmV3IFplYWxhbmQKTWV4aWNvCkNoaW5hCkphcGFuClNhbW9hClBlcnUKVHVya2V5CkVneXB0CkphcGFuCklyYW4KRG9taW5pY2FuIFJlcHVibGljClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpOb3J3YXkKTWFsYXdpClJ1c3NpYQpNYWxheXNpYQpHZW9yZ2lhCkZyYW5jZQpOb3J3YXkKSXRhbHkKUGVydQpDaGluYQpNYWRhZ2FzY2FyCkNoaW5hCkl0YWx5ClVuaXRlZCBTdGF0ZXMKU29sb21vbiBJc2xhbmRzCkJyaXRpc2ggVmlyZ2luIElzbGFuZHMKVW5pdGVkIFN0YXRlcwpGcmFuY2UKVW5pdGVkIFN0YXRlcwpOb3J3YXkKSXJhbgpVbml0ZWQgU3RhdGVzCkdpYnJhbHRhcgpVbml0ZWQgU3RhdGVzClNwYWluClNvbG9tb24gSXNsYW5kcwpUdXJrZXkKU2F1ZGkgQXJhYmlhCkdlcm1hbnkKVGhhaWxhbmQKVW5pdGVkIFN0YXRlcwpFZ3lwdApQb3J0dWdhbApVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKSmFwYW4KVW5pdGVkIFN0YXRlcwpJbmRpYQpCcmF6aWwKQ2hpbGUKSW5kaWEKR3JlZW5sYW5kCkJyYXppbApHcmVlY2UKQ2hpbmEKQ2hpbmEKQ2hpbmEKR3JlZWNlCkF6ZXJiYWlqYW4KRnJhbmNlClVuaXRlZCBLaW5nZG9tCk1hbGF5c2lhClN3ZWRlbgpNZXhpY28KVW5pdGVkIEtpbmdkb20KQXVzdHJhbGlhClphbWJpYQpQYXB1YSBOZXcgR3VpbmVhClVuaXRlZCBTdGF0ZXMKTm9yd2F5CkluZG9uZXNpYQpBdXN0cmFsaWEKUnVzc2lhClVuaXRlZCBTdGF0ZXMKTm9yd2F5ClNvbG9tb24gSXNsYW5kcwpNYWxheXNpYQpTb3V0aCBLb3JlYQpDaGluYQpSdXNzaWEKVW5pdGVkIEtpbmdkb20KQXVzdHJhbGlhClZhbnVhdHUKQnJhemlsCk1leGljbwpKYXBhbgpSdXNzaWEKR3VpbmVhLUJpc3NhdQpJbmRpYQpVbml0ZWQgU3RhdGVzCkJodXRhbgpSdXNzaWEKSXRhbHkKRnJhbmNlCklyYW4KVW5pdGVkIFN0YXRlcwpGcmFuY2UKTGFvcwpDaGlsZQpOZXcgWmVhbGFuZApCcmF6aWwKUGhpbGlwcGluZXMKQ2hpbGUKTWV4aWNvClJ1c3NpYQpNZXhpY28KVW5pdGVkIFN0YXRlcwpGcmVuY2ggUG9seW5lc2lhCkdlcm1hbnkKQXJnZW50aW5hClBoaWxpcHBpbmVzClJ1c3NpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVWtyYWluZQpQYWtpc3RhbgpOb3J3YXkKVmlyZ2luIElzbGFuZHMKU2FpbnQgVmluY2VudCBhbmQgdGhlIEdyZW5hZGluZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpUcmluaWRhZCBhbmQgVG9iYWdvClZhbnVhdHUKTWV4aWNvCkNoaW5hCkJyYXppbApNZXhpY28KQm9saXZpYQpBbGdlcmlhCkluZG9uZXNpYQpGcmFuY2UKTWFsYXlzaWEKR3JlZW5sYW5kCkthemFraHN0YW4KVW5pdGVkIFN0YXRlcwpaaW1iYWJ3ZQpTcGFpbgpWaWV0bmFtCkdyZWVjZQpVbml0ZWQgU3RhdGVzCktlbnlhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKTWV4aWNvCk1leGljbwpDYW5hZGEKUnVzc2lhCkthemFraHN0YW4KTm9yd2F5CkdyZWVjZQpDaGlsZQpGcmVuY2ggUG9seW5lc2lhCkFuZ3VpbGxhClVuaXRlZCBTdGF0ZXMKUGhpbGlwcGluZXMKQ2VudHJhbCBBZnJpY2FuIFJlcHVibGljClV6YmVraXN0YW4KQXVzdHJhbGlhClBha2lzdGFuCkFsZ2VyaWEKQnVydW5kaQpVbml0ZWQgU3RhdGVzCkFsZ2VyaWEKVmlldG5hbQpQdWVydG8gUmljbwpSdXNzaWEKVW5pdGVkIFN0YXRlcwpJcmFuCkZyZW5jaCBHdWlhbmEKQ2hpbGUKVmFudWF0dQpVbml0ZWQgU3RhdGVzCk1leGljbwpGcmFuY2UKQ2hpbGUKU291dGggS29yZWEKQnJhemlsClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhClZpZXRuYW0KQ3ViYQpNZXhpY28KSW5kaWEKVHVya2V5ClVuaXRlZCBTdGF0ZXMKQ2hpbmEKS2F6YWtoc3RhbgpDaGluYQpOZXcgWmVhbGFuZApGcmFuY2UKQmFoYW1hcwpTb3V0aCBBZnJpY2EKQ2hpbmEKQXJnZW50aW5hClVuaXRlZCBTdGF0ZXMKUnVzc2lhClR1cmtleQpGYXJvZSBJc2xhbmRzClVuaXRlZCBTdGF0ZXMKSW5kb25lc2lhClBvcnR1Z2FsCkZyYW5jZQpOb3J0aCBLb3JlYQpVbml0ZWQgU3RhdGVzClJ1c3NpYQpTd2VkZW4KQWxnZXJpYQpTYXVkaSBBcmFiaWEKUGFwdWEgTmV3IEd1aW5lYQpTb21hbGlhClR1cmtleQpDb25nbyAoS2luc2hhc2EpClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpZZW1lbgpDaGluYQpTd2VkZW4KQWZnaGFuaXN0YW4KQnVybWEKQ2hpbmEKTmV3IFplYWxhbmQKSmFwYW4KWWVtZW4KTm9yd2F5CkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkZyZW5jaCBQb2x5bmVzaWEKVGFpd2FuClVuaXRlZCBLaW5nZG9tClVuaXRlZCBTdGF0ZXMKUGVydQpJbmRpYQpJbmRpYQpJbmRpYQpDaGluYQpDaGluYQpDaGluYQpHcmVlbmxhbmQKQnJhemlsCkdyZWVjZQpDaGluYQpBZmdoYW5pc3RhbgpJcmFuCkNoaW5hCkdyZWVjZQpVbml0ZWQgU3RhdGVzCkF1c3RyaWEKVGFpd2FuClNsb3Zha2lhClVuaXRlZCBTdGF0ZXMKS2F6YWtoc3RhbgpHZXJtYW55CkV0aGlvcGlhCkF1c3RyYWxpYQpDaGlsZQpDaGluYQpVbml0ZWQgU3RhdGVzCkdyZWVjZQpNYXJzaGFsbCBJc2xhbmRzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpSdXNzaWEKU3BhaW4KVW5pdGVkIFN0YXRlcwpGcmVuY2ggUG9seW5lc2lhCkF1c3RyYWxpYQpUdXJrZXkKU291dGggQWZyaWNhCkNhbmFkYQpVbml0ZWQgU3RhdGVzClRhbnphbmlhClRhaXdhbgpBZmdoYW5pc3RhbgpNYWxheXNpYQpDaGluYQpDaGluYQpGcmVuY2ggUG9seW5lc2lhCk1hZGFnYXNjYXIKVW5pdGVkIEtpbmdkb20KTmV3IFplYWxhbmQKQ3JvYXRpYQpDb2xvbWJpYQpCcmF6aWwKSW5kb25lc2lhClJ1c3NpYQpJbmRvbmVzaWEKU291dGggQWZyaWNhCkl0YWx5CkluZG9uZXNpYQpGcmFuY2UKQnJhemlsClJ1c3NpYQpTdWRhbgpBbGdlcmlhCkZyYW5jZQpJdGFseQpJY2VsYW5kCkNoaW5hCkVneXB0ClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpHZXJtYW55Ck1hbGF5c2lhClN3ZWRlbgpUdW5pc2lhCkNoaW5hCk5vcndheQpBcmdlbnRpbmEKSW5kb25lc2lhCk5vcndheQpVbml0ZWQgU3RhdGVzCkJvbGl2aWEKSXJhbgpVbml0ZWQgU3RhdGVzClNvdXRoIEtvcmVhClRvbmdhCkNoaW5hCk1hbGF5c2lhClJvbWFuaWEKQnVybWEKVGFqaWtpc3RhbgpBbGdlcmlhClR1bmlzaWEKUnVzc2lhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpJbmRpYQpBdXN0cmFsaWEKQnJhemlsClJ1c3NpYQpQYXB1YSBOZXcgR3VpbmVhCkFyZ2VudGluYQpUaGFpbGFuZApUdXJrZXkKU3dlZGVuCkJyYXppbApDb2xvbWJpYQpVbml0ZWQgU3RhdGVzCk1hZGFnYXNjYXIKQ2hpbmEKUGFwdWEgTmV3IEd1aW5lYQpCcmF6aWwKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNoaW5hCkNhbmFkYQpDYW5hZGEKVW5pdGVkIFN0YXRlcwpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKUGhpbGlwcGluZXMKTWV4aWNvCkJhaGFtYXMKQmFuZ2xhZGVzaApSdXNzaWEKSXJhbgpVbml0ZWQgU3RhdGVzClNhdWRpIEFyYWJpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQ2hpbmEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkFyZ2VudGluYQpJbmRpYQpVbml0ZWQgU3RhdGVzCkZyZW5jaCBQb2x5bmVzaWEKSW5kaWEKSmFwYW4KTWFkYWdhc2NhcgpFZ3lwdApCcmF6aWwKQXVzdHJhbGlhCkJyYXppbApDaGluYQpBdXN0cmFsaWEKVW5pdGVkIEFyYWIgRW1pcmF0ZXMKVXpiZWtpc3RhbgpUdXJrZXkKQ2hpbGUKQm90c3dhbmEKVW5pdGVkIFN0YXRlcwpTb3V0aCBBZnJpY2EKQ29sb21iaWEKVW5pdGVkIFN0YXRlcwpOZXcgWmVhbGFuZApTYXVkaSBBcmFiaWEKQXJnZW50aW5hCkluZGlhCkNvbmdvIChLaW5zaGFzYSkKQXVzdHJhbGlhCkJvc25pYSBhbmQgSGVyemVnb3ZpbmEKUGFuYW1hClZlbmV6dWVsYQpBbGdlcmlhCkluZG9uZXNpYQpVbml0ZWQgU3RhdGVzClBhcHVhIE5ldyBHdWluZWEKWmltYmFid2UKQ29uZ28gKEtpbnNoYXNhKQpBdXN0cmFsaWEKUG9sYW5kCkJyYXppbApCcmF6aWwKVGhhaWxhbmQKQnJhemlsCkJvbGl2aWEKVW5pdGVkIFN0YXRlcwpDdWJhCkF1c3RyYWxpYQpNb25nb2xpYQpVbml0ZWQgU3RhdGVzCkJyYXppbApDb2xvbWJpYQpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpCcmF6aWwKQ2F5bWFuIElzbGFuZHMKUGFwdWEgTmV3IEd1aW5lYQpGcmFuY2UKQ2hpbmEKUGFraXN0YW4KRWFzdCBUaW1vcgpFdGhpb3BpYQpBbGdlcmlhCkZyYW5jZQpWaWV0bmFtCkF1c3RyYWxpYQpGcmFuY2UKQnJhemlsClBoaWxpcHBpbmVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpTYXVkaSBBcmFiaWEKS2VueWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKTmlnZXJpYQpUdXJrZXkKVW5pdGVkIFN0YXRlcwpCcmF6aWwKTmFtaWJpYQpUdXJrZXkKRWN1YWRvcgpJc3JhZWwKV2VzdGVybiBTYWhhcmEKVW5pdGVkIFN0YXRlcwpDb25nbyAoS2luc2hhc2EpClVuaXRlZCBTdGF0ZXMKU2FpbnQgUGllcnJlIGFuZCBNaXF1ZWxvbgpBcmdlbnRpbmEKVHVuaXNpYQpUdW5pc2lhCkphcGFuCk1hbGRpdmVzClVuaXRlZCBTdGF0ZXMKVHVya3MgYW5kIENhaWNvcyBJc2xhbmRzCkJyYXppbApQaGlsaXBwaW5lcwpCYWhhbWFzCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkNhbWVyb29uCkF1c3RyYWxpYQpHcmVlY2UKVW5pdGVkIFN0YXRlcwpTb3V0aCBBZnJpY2EKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKUGFwdWEgTmV3IEd1aW5lYQpQYWtpc3RhbgpBdXN0cmFsaWEKUGFwdWEgTmV3IEd1aW5lYQpTYXVkaSBBcmFiaWEKRnJlbmNoIFBvbHluZXNpYQpVbml0ZWQgU3RhdGVzCkphcGFuClVuaXRlZCBTdGF0ZXMKTm9yd2F5ClVuaXRlZCBTdGF0ZXMKQXJnZW50aW5hClJ1c3NpYQpNb3phbWJpcXVlCk5hdXJ1CkFsZ2VyaWEKVmFudWF0dQpCcmF6aWwKQ2hpbmEKU29sb21vbiBJc2xhbmRzCkF1c3RyYWxpYQpVbml0ZWQgS2luZ2RvbQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKSW5kaWEKSW5kaWEKSW5kaWEKSW5kaWEKQnJhemlsCkdyZWVubGFuZApDaGluYQpHcmVlbmxhbmQKRXRoaW9waWEKR3JlZWNlCkdyZWVjZQpDaGluYQpCcmF6aWwKUGVydQpDaGluYQpVbml0ZWQgU3RhdGVzClR1cmtleQpKYXBhbgpDb25nbyAoS2luc2hhc2EpClNvbG9tb24gSXNsYW5kcwpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpDemVjaCBSZXB1YmxpYwpJbmRvbmVzaWEKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKSXJhbgpVbml0ZWQgU3RhdGVzCkthemFraHN0YW4KVXpiZWtpc3RhbgpUdXJrZXkKVW5pdGVkIFN0YXRlcwpNYWxheXNpYQpKYXBhbgpQYXB1YSBOZXcgR3VpbmVhClJ1c3NpYQpNYXJzaGFsbCBJc2xhbmRzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpUdXJrZXkKVW5pdGVkIFN0YXRlcwpNYWxheXNpYQpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpOZXcgQ2FsZWRvbmlhCk5vcndheQpOb3J3YXkKQ2hpbmEKSXRhbHkKVmFudWF0dQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKRmlubGFuZApVbml0ZWQgU3RhdGVzCkdyZWVjZQpWZW5lenVlbGEKVHVya2V5ClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKRnJlbmNoIFBvbHluZXNpYQpDb25nbyAoS2luc2hhc2EpCkJyYXppbApVbml0ZWQgU3RhdGVzCkZpbmxhbmQKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpKYXBhbgpKYXBhbgpBdXN0cmFsaWEKVHVya2V5ClZhbnVhdHUKUGFwdWEgTmV3IEd1aW5lYQpNZXhpY28KS2VueWEKQnVybWEKSW5kb25lc2lhClV6YmVraXN0YW4KTWF1cml0YW5pYQpVbml0ZWQgS2luZ2RvbQpOb3Jmb2xrIElzbGFuZApSdXNzaWEKQW5nb2xhCk5ldyBaZWFsYW5kCk5ldyBaZWFsYW5kCkFyZ2VudGluYQpVbml0ZWQgU3RhdGVzClV6YmVraXN0YW4KUnVzc2lhCktlbnlhCkJ1cm1hClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpDaGluYQpCcmF6aWwKSXJhbgpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpTd2VkZW4KQ3plY2ggUmVwdWJsaWMKTm9yd2F5CkZpbmxhbmQKTWF1cml0YW5pYQpNZXhpY28KUGVydQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKUG9ydHVnYWwKTGl0aHVhbmlhCkthemFraHN0YW4KQnJhemlsCk1pY3JvbmVzaWEKSXRhbHkKUGFwdWEgTmV3IEd1aW5lYQpGaW5sYW5kClVuaXRlZCBLaW5nZG9tClZpZXRuYW0KQXVzdHJhbGlhCkNvbG9tYmlhClVuaXRlZCBTdGF0ZXMKS2F6YWtoc3RhbgpWaWV0bmFtCkJyYXppbApTb2xvbW9uIElzbGFuZHMKVW5pdGVkIFN0YXRlcwpCcmF6aWwKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKTmV3IFplYWxhbmQKVW5pdGVkIFN0YXRlcwpGcmVuY2ggUG9seW5lc2lhCk5vcndheQpQYWtpc3RhbgpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKUm9tYW5pYQpDaGlsZQpVbml0ZWQgU3RhdGVzCkFuZ29sYQpTd2VkZW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClZhbnVhdHUKTWFkYWdhc2NhcgpOb3J3YXkKQW5nb2xhCk5vcndheQpCb2xpdmlhClJ1c3NpYQpNYWRhZ2FzY2FyCk5vcndheQpGaWppClBhcHVhIE5ldyBHdWluZWEKRnJlbmNoIFBvbHluZXNpYQpJbmRvbmVzaWEKUGFwdWEgTmV3IEd1aW5lYQpJbmRvbmVzaWEKRnJlbmNoIFBvbHluZXNpYQpNYWRhZ2FzY2FyCkZyYW5jZQpTYW8gVG9tZSBhbmQgUHJpbmNpcGUKTGlieWEKVmFudWF0dQpQZXJ1Ck5ldyBaZWFsYW5kCktpcmliYXRpCkluZG9uZXNpYQpGcmVuY2ggUG9seW5lc2lhClVuaXRlZCBTdGF0ZXMKRmlqaQpGcmVuY2ggUG9seW5lc2lhCkZyZW5jaCBQb2x5bmVzaWEKTW96YW1iaXF1ZQpDb2xvbWJpYQpWYW51YXR1CkthemFraHN0YW4KUnVzc2lhClRoYWlsYW5kClJ1c3NpYQpQYXB1YSBOZXcgR3VpbmVhClVuaXRlZCBTdGF0ZXMKU29sb21vbiBJc2xhbmRzClR1cmtleQpOb3J3YXkKVmlldG5hbQpTcGFpbgpXZXN0ZXJuIFNhaGFyYQpNb3phbWJpcXVlClN3ZWRlbgpJbmRvbmVzaWEKV2FsbGlzIGFuZCBGdXR1bmEKQ2FuYWRhCkNoaW5hCk5hbWliaWEKQ2hpbmEKQ2hpbmEKRnJlbmNoIFBvbHluZXNpYQpDb3N0YSBSaWNhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2hpbGUKVmFudWF0dQpDYW5hZGEKTGFvcwpVbml0ZWQgQXJhYiBFbWlyYXRlcwpCcmF6aWwKQXVzdHJhbGlhClN3aXR6ZXJsYW5kCkd1ZXJuc2V5ClR1cmtleQpJcmFuCkZyYW5jZQpTd2VkZW4KUGFyYWd1YXkKTW9yb2NjbwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQ29vayBJc2xhbmRzCkNvb2sgSXNsYW5kcwpTYXVkaSBBcmFiaWEKVHVya2V5CkxpYnlhClVuaXRlZCBTdGF0ZXMKQ2hpbmEKQ2FuYWRhCkJ1cm1hCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkV0aGlvcGlhCkNoaW5hClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKVW5pdGVkIFN0YXRlcwpDb2xvbWJpYQpTYXVkaSBBcmFiaWEKSm9yZGFuClRhbnphbmlhClVuaXRlZCBTdGF0ZXMKQnJhemlsClVuaXRlZCBTdGF0ZXMKSmFwYW4KRXRoaW9waWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkZyYW5jZQpWYW51YXR1CkdyZWVjZQpDb2xvbWJpYQpCYWhhbWFzCkZyZW5jaCBQb2x5bmVzaWEKRXRoaW9waWEKUnVzc2lhCk1hbGF5c2lhCkF1c3RyYWxpYQpJcmFuCkluZGlhClVuaXRlZCBLaW5nZG9tCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzClR1cmtleQpBdXN0cmFsaWEKSW5kb25lc2lhCkV0aGlvcGlhClNwYWluClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhCkluZG9uZXNpYQpVbml0ZWQgU3RhdGVzClN3ZWRlbgpJbmRvbmVzaWEKTmV3IENhbGVkb25pYQpDb25nbyAoS2luc2hhc2EpCkNvbmdvIChLaW5zaGFzYSkKTmlnZXJpYQpCdXJraW5hIEZhc28KQ2hpbmEKQXVzdHJhbGlhCkF1c3RyYWxpYQpCcmF6aWwKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKU29tYWxpYQpFcXVhdG9yaWFsIEd1aW5lYQpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpBdXN0cmFsaWEKUGhpbGlwcGluZXMKQm9saXZpYQpNb25nb2xpYQpBbmdvbGEKSGFpdGkKTmlnZXJpYQpBbmdvbGEKQnJhemlsCkJyYXppbApVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpVbml0ZWQgU3RhdGVzCkJyYXppbApJcmVsYW5kCkF1c3RyYWxpYQpDaGluYQpQYW5hbWEKU29sb21vbiBJc2xhbmRzClVuaXRlZCBTdGF0ZXMKUGFraXN0YW4KVW5pdGVkIFN0YXRlcwpNZXhpY28KQnJhemlsCkF1c3RyYWxpYQpNZXhpY28KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKUm9tYW5pYQpCYWhhbWFzClNlbmVnYWwKUnVzc2lhCkVjdWFkb3IKUG9ydHVnYWwKS2lyaWJhdGkKVW5pdGVkIFN0YXRlcwpDYW5hZGEKVW5pdGVkIFN0YXRlcwpDYW5hZGEKVW5pdGVkIFN0YXRlcwpQYW5hbWEKUGFraXN0YW4KQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKSHVuZ2FyeQpVbml0ZWQgU3RhdGVzCkluZGlhClBoaWxpcHBpbmVzClVuaXRlZCBTdGF0ZXMKSW5kaWEKSW5kb25lc2lhClVuaXRlZCBTdGF0ZXMKVmFudWF0dQpJbmRpYQpUdXJrZXkKQ2hpbmEKVW5pdGVkIFN0YXRlcwpNYWxkaXZlcwpQYWtpc3RhbgpVbml0ZWQgU3RhdGVzClJ1c3NpYQpLYXpha2hzdGFuClNwYWluCkRlbm1hcmsKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpBbGdlcmlhCkluZG9uZXNpYQpVbml0ZWQgS2luZ2RvbQpBdXN0cmFsaWEKQ2hpbmEKVW5pdGVkIFN0YXRlcwpNb3JvY2NvClN3ZWRlbgpVbml0ZWQgU3RhdGVzCkZyZW5jaCBQb2x5bmVzaWEKQnJhemlsClVuaXRlZCBTdGF0ZXMKSmFwYW4KQXVzdHJhbGlhCkNvc3RhIFJpY2EKVW5pdGVkIFN0YXRlcwpTb2xvbW9uIElzbGFuZHMKR3VhdGVtYWxhCkJvdHN3YW5hClVuaXRlZCBTdGF0ZXMKVmFudWF0dQpNYWRhZ2FzY2FyCkphcGFuClVuaXRlZCBTdGF0ZXMKRXRoaW9waWEKQXVzdHJhbGlhCk5ldyBaZWFsYW5kClNyaSBMYW5rYQpNYWxkaXZlcwpDb3N0YSBSaWNhCkV0aGlvcGlhCkZyZW5jaCBQb2x5bmVzaWEKQnJhemlsCkNoaW5hCkJyYXppbApVbml0ZWQgU3RhdGVzCkluZG9uZXNpYQpDaGluYQpOb3J3YXkKTWFsZGl2ZXMKSW5kaWEKVW5pdGVkIFN0YXRlcwpTb3V0aCBBZnJpY2EKQ2hpbmEKSXNyYWVsClN3ZWRlbgpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKU291dGggS29yZWEKQ2hpbmEKSW5kaWEKU291dGggQWZyaWNhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClZpZXRuYW0KQWxnZXJpYQpVbml0ZWQgU3RhdGVzClZpZXRuYW0KTWV4aWNvCkF1c3RyYWxpYQpDaGluYQpBbGdlcmlhClVuaXRlZCBTdGF0ZXMKQ29sb21iaWEKQmFoYW1hcwpUdXJrZXkKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkNoaWxlClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpDb25nbyAoS2luc2hhc2EpClVuaXRlZCBTdGF0ZXMKTmV3IFplYWxhbmQKRmlubGFuZApJbmRpYQpJbmRpYQpJbmRpYQpCcmF6aWwKVW5pdGVkIFN0YXRlcwpEb21pbmljYW4gUmVwdWJsaWMKQXVzdHJhbGlhCkluZGlhCkdyZWVubGFuZApVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKRXRoaW9waWEKU3dlZGVuCkluZGlhCkdyZWVubGFuZApHcmVlbmxhbmQKR3JlZW5sYW5kClVuaXRlZCBTdGF0ZXMKR3JlZW5sYW5kCkdyZWVjZQpBcmdlbnRpbmEKR3JlZW5sYW5kCkZpbmxhbmQKWmFtYmlhCkluZG9uZXNpYQpNYWxkaXZlcwpNYWxkaXZlcwpGaWppClJ1c3NpYQpGaW5sYW5kCkJ1cm1hCkNhbmFkYQpDYW5hZGEKU291dGggQWZyaWNhCktlbnlhClRoYWlsYW5kClVuaXRlZCBTdGF0ZXMKRnJlbmNoIFBvbHluZXNpYQpVbml0ZWQgU3RhdGVzClN3ZWRlbgpDb25nbyAoS2luc2hhc2EpCkF1c3RyYWxpYQpOZXcgQ2FsZWRvbmlhCkZpbmxhbmQKQ29uZ28gKEtpbnNoYXNhKQpVbml0ZWQgU3RhdGVzCkthemFraHN0YW4KU291dGggS29yZWEKU3dlZGVuClN3ZWRlbgpSdXNzaWEKTWljcm9uZXNpYQpTd2VkZW4KR2VybWFueQpHcmVlY2UKWmFtYmlhCkluZG9uZXNpYQpGaW5sYW5kCk1hbGF5c2lhClVuaXRlZCBTdGF0ZXMKU291dGggS29yZWEKQXVzdHJhbGlhCkxpYnlhCktlbnlhCkJyYXppbApJbmRvbmVzaWEKVW5pdGVkIFN0YXRlcwpGaWppClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpDaGluYQpVbml0ZWQgU3RhdGVzCkNvbG9tYmlhCk1hbGF5c2lhClBoaWxpcHBpbmVzCk1hbGF5c2lhCkF6ZXJiYWlqYW4KR3JlZW5sYW5kClVuaXRlZCBTdGF0ZXMKVmFudWF0dQpWYW51YXR1CkVjdWFkb3IKS2VueWEKU3dlZGVuClZhbnVhdHUKRnJhbmNlClVuaXRlZCBTdGF0ZXMKRWN1YWRvcgpOYW1pYmlhClN3aXR6ZXJsYW5kCkFyZ2VudGluYQpJbmRvbmVzaWEKVW5pdGVkIFN0YXRlcwpDYXltYW4gSXNsYW5kcwpTd2VkZW4KTm9yd2F5CkNoaW5hClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhCkFyZ2VudGluYQpBdXN0cmFsaWEKQW5nb2xhCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkJ1cm1hClVuaXRlZCBTdGF0ZXMKQnJhemlsClBhcHVhIE5ldyBHdWluZWEKUGFraXN0YW4KQ29uZ28gKEtpbnNoYXNhKQpNYWRhZ2FzY2FyClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKRnJlbmNoIFBvbHluZXNpYQpVbml0ZWQgU3RhdGVzCkluZG9uZXNpYQpVbml0ZWQgU3RhdGVzCkxpYmVyaWEKVW5pdGVkIEtpbmdkb20KSmFwYW4KVW5pdGVkIFN0YXRlcwpCcmF6aWwKSW5kb25lc2lhCk1hZGFnYXNjYXIKQXVzdHJhbGlhCk5hbWliaWEKUGhpbGlwcGluZXMKRmFsa2xhbmQgSXNsYW5kcwpSdXNzaWEKQnJhemlsClVuaXRlZCBTdGF0ZXMKQ29zdGEgUmljYQpLZW55YQpJcmFuCkphcGFuCkNvbG9tYmlhClZlbmV6dWVsYQpBbGdlcmlhCkNvbG9tYmlhCkNhbWVyb29uCkZyZW5jaCBQb2x5bmVzaWEKU3dlZGVuCkF1c3RyYWxpYQpCYWhhbWFzClVuaXRlZCBTdGF0ZXMKVHVya2V5CkF6ZXJiYWlqYW4KR3JlZW5sYW5kClR1cmtleQpOYW1pYmlhCkNhbWVyb29uCkNoaW5hClVuaXRlZCBTdGF0ZXMKU29sb21vbiBJc2xhbmRzClRoYWlsYW5kCkNvc3RhIFJpY2EKUnVzc2lhCkF1c3RyYWxpYQpJcmFuCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzCkJ1cm1hCkVjdWFkb3IKTWFsYXlzaWEKU2F1ZGkgQXJhYmlhCk5hbWliaWEKVHVya2V5CkJyYXppbApTd2VkZW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkJyYXppbApCZWxnaXVtClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpQaGlsaXBwaW5lcwpVa3JhaW5lCk1vcm9jY28KQmVsaXplClBoaWxpcHBpbmVzCkluZGlhClZhbnVhdHUKVmVuZXp1ZWxhCkNvbG9tYmlhCkNvbG9tYmlhClVydWd1YXkKQnVsZ2FyaWEKQ3plY2ggUmVwdWJsaWMKUGVydQpIb25kdXJhcwpGcmFuY2UKTmlnZXJpYQpUaGFpbGFuZApTd2VkZW4KQ29zdGEgUmljYQpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpJbmRvbmVzaWEKQ29zdGEgUmljYQpCcmF6aWwKQnJhemlsCkthemFraHN0YW4KQXVzdHJhbGlhCk5ldyBaZWFsYW5kClB1ZXJ0byBSaWNvClVuaXRlZCBTdGF0ZXMKQ29sb21iaWEKVW5pdGVkIFN0YXRlcwpQYWtpc3RhbgpDaGluYQpDaGlsZQpDYW5hZGEKTmlnZXJpYQpOaWdlcmlhClNhdWRpIEFyYWJpYQpCb2xpdmlhCkJyYXppbApNYWxheXNpYQpOb3J3YXkKQXJnZW50aW5hClVuaXRlZCBTdGF0ZXMKQmFuZ2xhZGVzaApBdXN0cmFsaWEKSXRhbHkKRnJlbmNoIFBvbHluZXNpYQpTb2xvbW9uIElzbGFuZHMKU3dlZGVuCk5vcnRoZXJuIE1hcmlhbmEgSXNsYW5kcwpBcmdlbnRpbmEKU291dGggS29yZWEKQ29sb21iaWEKQXVzdHJhbGlhCkZyZW5jaCBQb2x5bmVzaWEKSXJhbgpOZXRoZXJsYW5kcyBBbnRpbGxlcwpVbml0ZWQgU3RhdGVzCk5vcndheQpJc3JhZWwKR3VhZGVsb3VwZQpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkphcGFuClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpTYXVkaSBBcmFiaWEKVW5pdGVkIFN0YXRlcwpCcmF6aWwKUG9ydHVnYWwKR3JlZWNlClJ1c3NpYQpNZXhpY28KUG9ydHVnYWwKQ29sb21iaWEKVW5pdGVkIFN0YXRlcwpDYXBlIFZlcmRlClVuaXRlZCBTdGF0ZXMKQnVybWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpCYW5nbGFkZXNoCkJlbGl6ZQpCcmF6aWwKTGlieWEKVW5pdGVkIFN0YXRlcwpWZW5lenVlbGEKVW5pdGVkIFN0YXRlcwpJbmRpYQpQaGlsaXBwaW5lcwpDYW5hZGEKVW5pdGVkIFN0YXRlcwpDb2xvbWJpYQpBbmdvbGEKVmFudWF0dQpJbmRvbmVzaWEKQnJhemlsCkFuZ29sYQpQaGlsaXBwaW5lcwpNZXhpY28KVmlldG5hbQpQZXJ1Ck5ldyBDYWxlZG9uaWEKQWxnZXJpYQpJbmRvbmVzaWEKTWljcm9uZXNpYQpVbml0ZWQgU3RhdGVzCkluZG9uZXNpYQpDb2xvbWJpYQpVemJla2lzdGFuCkNvc3RhIFJpY2EKVW5pdGVkIFN0YXRlcwpFY3VhZG9yCk1leGljbwpBdXN0cmFsaWEKQ29uZ28gKEtpbnNoYXNhKQpKYXBhbgpNb3JvY2NvCk5ldyBaZWFsYW5kClVuaXRlZCBTdGF0ZXMKQnJhemlsCkJ1cm1hClN3ZWRlbgpVbml0ZWQgU3RhdGVzCkFyZ2VudGluYQpLZW55YQpKYXBhbgpUaGFpbGFuZApJbmRpYQpWaWV0bmFtClVrcmFpbmUKU2F1ZGkgQXJhYmlhClJ1c3NpYQpBdXN0cmFsaWEKUnVzc2lhCk1leGljbwpTYXVkaSBBcmFiaWEKUnVzc2lhClNvdXRoIEtvcmVhClBoaWxpcHBpbmVzClNvdXRoIEFmcmljYQpUaGFpbGFuZApOZXcgQ2FsZWRvbmlhCkZpbmxhbmQKVmlldG5hbQpWaWV0bmFtClZpZXRuYW0KQXJnZW50aW5hClVuaXRlZCBTdGF0ZXMKQW5nb2xhClN3ZWRlbgpWZW5lenVlbGEKQnJpdGlzaCBWaXJnaW4gSXNsYW5kcwpSdXNzaWEKU3BhaW4KUHVlcnRvIFJpY28KTW96YW1iaXF1ZQpJcmVsYW5kCkF1c3RyYWxpYQpVbml0ZWQgS2luZ2RvbQpBdXN0cmFsaWEKSmFwYW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpOZXcgWmVhbGFuZApVbml0ZWQgU3RhdGVzClVuaXRlZCBLaW5nZG9tClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpJcmFuCkNocmlzdG1hcyBJc2xhbmQKRnJhbmNlCkNhbmFkYQpFY3VhZG9yClVuaXRlZCBBcmFiIEVtaXJhdGVzClR1cmtzIGFuZCBDYWljb3MgSXNsYW5kcwpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpVbml0ZWQgU3RhdGVzCk1pY3JvbmVzaWEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNoaW5hCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKVW5pdGVkIFN0YXRlcwpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2hpbmEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2hpbmEKU2VuZWdhbApDYW5hZGEKQ2FuYWRhCkNoaWxlCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNoaW5hClllbWVuClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKRWd5cHQKVW5pdGVkIFN0YXRlcwpDb2xvbWJpYQpVbml0ZWQgU3RhdGVzCklyYW4KVW5pdGVkIFN0YXRlcwpJY2VsYW5kCkJyYXppbApJcmFuCkdlcm1hbnkKVW5pdGVkIFN0YXRlcwpJbmRpYQpVbml0ZWQgU3RhdGVzClN3ZWRlbgpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkZyYW5jZQpCZWxnaXVtClBlcnUKVW5pdGVkIFN0YXRlcwpUdXJrZXkKVW5pdGVkIFN0YXRlcwpCcmF6aWwKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKUm9tYW5pYQpLZW55YQpQZXJ1CkJhaGFtYXMKU29sb21vbiBJc2xhbmRzCkNvbG9tYmlhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpGcmFuY2UKVmFudWF0dQpBdXN0cmFsaWEKWWVtZW4KUGVydQpSb21hbmlhCkJyYXppbApBdXN0cmFsaWEKTmVwYWwKTm9yd2F5CkluZG9uZXNpYQpVbml0ZWQgU3RhdGVzClRoYWlsYW5kClVuaXRlZCBTdGF0ZXMKSW5kaWEKTmVwYWwKSW5kaWEKQmFoYW1hcwpOZXBhbApJcmFuClVuaXRlZCBTdGF0ZXMKTWFsYXlzaWEKVGFuemFuaWEKVW5pdGVkIFN0YXRlcwpBbGdlcmlhClZlbmV6dWVsYQpDaGluYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKQ3plY2ggUmVwdWJsaWMKVW5pdGVkIEtpbmdkb20KQ29sb21iaWEKQ2hpbmEKUGhpbGlwcGluZXMKVW5pdGVkIFN0YXRlcwpDb2xvbWJpYQpJbmRvbmVzaWEKQnJhemlsCkJyYXppbApCcmF6aWwKTmVwYWwKQ3JvYXRpYQpJbmRvbmVzaWEKSXJhbgpCcmF6aWwKQmFuZ2xhZGVzaApJdGFseQpWaWV0bmFtClZlbmV6dWVsYQpVbml0ZWQgS2luZ2RvbQpBbGdlcmlhClBoaWxpcHBpbmVzCkNvY29zIChLZWVsaW5nKSBJc2xhbmRzClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpQaGlsaXBwaW5lcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKWmFtYmlhClVuaXRlZCBTdGF0ZXMKUGVydQpCcmF6aWwKUGVydQpUaGFpbGFuZApSdXNzaWEKVHVya2V5ClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpCcmF6aWwKQnJhemlsClBhcHVhIE5ldyBHdWluZWEKVW5pdGVkIFN0YXRlcwpSb21hbmlhClVuaXRlZCBTdGF0ZXMKR3JlZW5sYW5kClVuaXRlZCBTdGF0ZXMKQXJnZW50aW5hCkF1c3RyYWxpYQpNZXhpY28KUHVlcnRvIFJpY28KUGhpbGlwcGluZXMKVW5pdGVkIFN0YXRlcwpSdXNzaWEKQXJnZW50aW5hCk1leGljbwpWZW5lenVlbGEKTWV4aWNvCkJhbmdsYWRlc2gKQ2FuYWRhClBoaWxpcHBpbmVzCkNhbmFkYQpSdXNzaWEKUGhpbGlwcGluZXMKVmVuZXp1ZWxhCkJyYXppbApDb2xvbWJpYQpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpDaGluYQpOZXBhbApJbmRpYQpVbml0ZWQgU3RhdGVzCkZyYW5jZQpWaWV0bmFtCk1vbmdvbGlhClVuaXRlZCBLaW5nZG9tCkZyYW5jZQpBdXN0cmFsaWEKQ29zdGEgUmljYQpWYW51YXR1ClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpUdXJrZXkKVW5pdGVkIFN0YXRlcwpTdWRhbgpJY2VsYW5kCkNvbG9tYmlhClNhdWRpIEFyYWJpYQpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpTdWRhbgpBbGdlcmlhClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKQ2hpbmEKQnJhemlsClVuaXRlZCBTdGF0ZXMKUnVzc2lhCkVjdWFkb3IKTmV0aGVybGFuZHMgQW50aWxsZXMKQ29sb21iaWEKVW5pdGVkIEFyYWIgRW1pcmF0ZXMKQ29sb21iaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkFyZ2VudGluYQpDb25nbyAoS2luc2hhc2EpClVuaXRlZCBTdGF0ZXMKVHV2YWx1CkNoaW5hCldhbGxpcyBhbmQgRnV0dW5hCkN1YmEKQXplcmJhaWphbgpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKRXRoaW9waWEKVW5pdGVkIFN0YXRlcwpSdXNzaWEKQXVzdHJhbGlhCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKTGlieWEKUGFraXN0YW4KSG9uZHVyYXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgS2luZ2RvbQpDb25nbyAoS2luc2hhc2EpClNwYWluCkluZGlhCkJyYXppbApDb2xvbWJpYQpFY3VhZG9yClBvcnR1Z2FsClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpCcmF6aWwKSW5kaWEKQm9saXZpYQpKYXBhbgpJcmFuClVuaXRlZCBTdGF0ZXMKVGhhaWxhbmQKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKTmV3IFplYWxhbmQKU3dlZGVuClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVGFuemFuaWEKQ2hpbmEKVWdhbmRhClBlcnUKTW9uZ29saWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKUnVzc2lhClBoaWxpcHBpbmVzClJ1c3NpYQpOaWdlcmlhCkZpamkKSWNlbGFuZApVa3JhaW5lClVuaXRlZCBTdGF0ZXMKSXJhbgpKYXBhbgpVbml0ZWQgU3RhdGVzClJ1c3NpYQpTcGFpbgpVbml0ZWQgU3RhdGVzCk5ldyBDYWxlZG9uaWEKTmlnZXJpYQpVbml0ZWQgS2luZ2RvbQpHcmVlY2UKTWFsYXlzaWEKQ29sb21iaWEKVW5pdGVkIFN0YXRlcwpBcmdlbnRpbmEKVW5pdGVkIFN0YXRlcwpCcmF6aWwKVHVya2V5CkJyYXppbApOaXVlCkphcGFuCkphcGFuCkluZGlhCkphcGFuCk1leGljbwpVbml0ZWQgU3RhdGVzCkluZGlhClVuaXRlZCBTdGF0ZXMKR3JlZWNlCkZpbmxhbmQKUGhpbGlwcGluZXMKTmlnZXJpYQpCcmF6aWwKUGFuYW1hCkdyZWVjZQpCYW5nbGFkZXNoCkdyZWVjZQpOaWdlcmlhCkZpbmxhbmQKRmlubGFuZApOZXcgWmVhbGFuZApCdXJtYQpJbmRvbmVzaWEKQ2hpbmEKU3JpIExhbmthClBha2lzdGFuCk5lcGFsClVuaXRlZCBTdGF0ZXMKVHVya2V5CkF1c3RyYWxpYQpSdXNzaWEKQ2hpbmEKSXJhbgpPbWFuClN3ZWRlbgpOZXcgWmVhbGFuZApKYXBhbgpVbml0ZWQgU3RhdGVzClJ3YW5kYQpHaGFuYQpOZXcgQ2FsZWRvbmlhClRoYWlsYW5kCkNhbWJvZGlhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpEZW5tYXJrCkNoaW5hCkdyZWVjZQpNYWxheXNpYQpLZW55YQpVbml0ZWQgU3RhdGVzCkZpbmxhbmQKSW5kaWEKU291dGggS29yZWEKVW5pdGVkIFN0YXRlcwpSdXNzaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkJ1cm1hClJ1c3NpYQpHcmVlY2UKVHVya2V5CkdyZWVjZQpGcmFuY2UKVW5pdGVkIFN0YXRlcwpQaGlsaXBwaW5lcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpDaGluYQpNYWxheXNpYQpBdXN0cmFsaWEKQnJhemlsCkZyYW5jZQpTcGFpbgpVbml0ZWQgS2luZ2RvbQpWZW5lenVlbGEKQmFoYW1hcwpDb25nbyAoS2luc2hhc2EpCkZpamkKS2VueWEKTWFsYXlzaWEKQ2hpbmEKVW5pdGVkIFN0YXRlcwpUaGFpbGFuZApDb2xvbWJpYQpUaGFpbGFuZApGcmFuY2UKQ29sb21iaWEKQXVzdHJhbGlhCkxpYnlhCk1vbmdvbGlhCk1leGljbwpJbmRpYQpBbmdvbGEKVW5pdGVkIFN0YXRlcwpJbmRvbmVzaWEKQXJtZW5pYQpMYW9zClVuaXRlZCBTdGF0ZXMKUGFraXN0YW4KTWV4aWNvCk1leGljbwpUaGFpbGFuZApQdWVydG8gUmljbwpKYXBhbgpVbml0ZWQgU3RhdGVzClBoaWxpcHBpbmVzClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpCcmF6aWwKQXVzdHJhbGlhClBhcHVhIE5ldyBHdWluZWEKRWN1YWRvcgpOZXcgQ2FsZWRvbmlhClVuaXRlZCBTdGF0ZXMKWmFtYmlhClNvdXRoIEFmcmljYQpDb29rIElzbGFuZHMKQXVzdHJhbGlhCkNoaWxlCkdlcm1hbnkKVW5pdGVkIFN0YXRlcwpJbmRvbmVzaWEKR3JlZWNlClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpDYXBlIFZlcmRlCkluZG9uZXNpYQpVbml0ZWQgU3RhdGVzCkNvb2sgSXNsYW5kcwpVbml0ZWQgU3RhdGVzCkV0aGlvcGlhClZlbmV6dWVsYQpBdXN0cmFsaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkxlc290aG8KRXJpdHJlYQpBbmdvbGEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClN3YXppbGFuZApNZXhpY28KVW5pdGVkIFN0YXRlcwpDb29rIElzbGFuZHMKVW5pdGVkIFN0YXRlcwpWYW51YXR1Ck1vbmdvbGlhCkluZGlhClRhbnphbmlhCkNvbG9tYmlhCkluZG9uZXNpYQpUaGFpbGFuZApVbml0ZWQgU3RhdGVzCk1leGljbwpVbml0ZWQgU3RhdGVzCkNoaW5hClR1cmtleQpDb2xvbWJpYQpTd2VkZW4KVGhhaWxhbmQKSmFwYW4KSW5kb25lc2lhCkNvbG9tYmlhCk5vcndheQpHaGFuYQpBdXN0cmFsaWEKQnJhemlsCkphcGFuCkdyZWVubGFuZApSdXNzaWEKTGFvcwpTd2VkZW4KVW5pdGVkIFN0YXRlcwpHdXlhbmEKVW5pdGVkIFN0YXRlcwpSdXNzaWEKSmFwYW4KSW5kb25lc2lhCk5vcndheQpCcmF6aWwKVW5pdGVkIFN0YXRlcwpBdXN0cmFsaWEKQm9zbmlhIGFuZCBIZXJ6ZWdvdmluYQpSb21hbmlhCk5hbWliaWEKSmFwYW4KUnVzc2lhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpHcmVlY2UKQnJhemlsCkF1c3RyYWxpYQpCdXJtYQpNZXhpY28KVW5pdGVkIFN0YXRlcwpSdXNzaWEKQnJhemlsClJ1c3NpYQpJcmFuClVuaXRlZCBTdGF0ZXMKU291dGggQWZyaWNhClVuaXRlZCBTdGF0ZXMKVW5pdGVkIFN0YXRlcwpCcmF6aWwKVW5pdGVkIFN0YXRlcwpQZXJ1ClVuaXRlZCBTdGF0ZXMKUGFraXN0YW4KVW5pdGVkIFN0YXRlcwpOZXBhbApVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpBcmdlbnRpbmEKU3BhaW4KR2Fib24KQm9saXZpYQpBbWVyaWNhbiBTYW1vYQpDb2xvbWJpYQpVbml0ZWQgU3RhdGVzCkFyZ2VudGluYQpVbml0ZWQgU3RhdGVzClRoYWlsYW5kClNleWNoZWxsZXMKSW5kb25lc2lhClVuaXRlZCBTdGF0ZXMKQXJnZW50aW5hClNvdXRoIEFmcmljYQpVbml0ZWQgU3RhdGVzCkF1c3RyYWxpYQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKUGFuYW1hCkF1c3RyYWxpYQpDb2xvbWJpYQpVbml0ZWQgU3RhdGVzClJ1c3NpYQpNZXhpY28KUG9ydHVnYWwKVmVuZXp1ZWxhClRoYWlsYW5kClNvdXRoIEFmcmljYQpOaWdlcmlhClNhdWRpIEFyYWJpYQpJbmRpYQpTb3V0aCBBZnJpY2EKQ29sb21iaWEKQXVzdHJhbGlhClVuaXRlZCBTdGF0ZXMKQXJnZW50aW5hClJ1c3NpYQpTcGFpbgpBcmdlbnRpbmEKQm9saXZpYQpVbml0ZWQgU3RhdGVzClNwYWluClVuaXRlZCBTdGF0ZXMKU29sb21vbiBJc2xhbmRzCkRlbm1hcmsKVGhhaWxhbmQKQnJhemlsClVuaXRlZCBTdGF0ZXMKTWF1cml0aXVzCk5vcndheQpCYWhhbWFzCkZpamkKVWdhbmRhClNvbG9tb24gSXNsYW5kcwpVbml0ZWQgU3RhdGVzCkJyYXppbApGaW5sYW5kClBoaWxpcHBpbmVzClVuaXRlZCBTdGF0ZXMKWWVtZW4KRWN1YWRvcgpTb2xvbW9uIElzbGFuZHMKQXJnZW50aW5hCklyYW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkNhcGUgVmVyZGUKQXJnZW50aW5hCkRlbm1hcmsKSW5kaWEKSmFwYW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzCkNvbG9tYmlhClBoaWxpcHBpbmVzCkJyYXppbApVbml0ZWQgU3RhdGVzCk5vcndheQpOaWdlcmlhClVuaXRlZCBTdGF0ZXMKU3BhaW4KVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClR1cmtzIGFuZCBDYWljb3MgSXNsYW5kcwpVbml0ZWQgU3RhdGVzCkJhaGFtYXMKVGhhaWxhbmQKVmVuZXp1ZWxhClZlbmV6dWVsYQpVbml0ZWQgU3RhdGVzClZhbnVhdHUKQW5nb2xhCkJyYXppbApSb21hbmlhClVuaXRlZCBTdGF0ZXMKRmlubGFuZApWZW5lenVlbGEKQnJhemlsCkNoaW5hCkphcGFuCkNvc3RhIFJpY2EKUGhpbGlwcGluZXMKRXN0b25pYQpVbml0ZWQgU3RhdGVzClBlcnUKQnJhemlsClJ1c3NpYQpCYWhhbWFzCkNoaW5hCkNvbG9tYmlhClRoYWlsYW5kClVuaXRlZCBTdGF0ZXMKQWxnZXJpYQpUdXJrZXkKVmFudWF0dQpQZXJ1CkFsZ2VyaWEKU3dlZGVuClRoYWlsYW5kCkdyZWVubGFuZApOZXcgWmVhbGFuZApHaGFuYQpGcmVuY2ggUG9seW5lc2lhCkphcGFuClVuaXRlZCBTdGF0ZXMKTmVwYWwKR2hhbmEKQnJhemlsCkF1c3RyYWxpYQpJbmRvbmVzaWEKVGFpd2FuClVuaXRlZCBTdGF0ZXMKTmV3IENhbGVkb25pYQpSdXNzaWEKVW5pdGVkIEtpbmdkb20KU3JpIExhbmthClBlcnUKVGhhaWxhbmQKTW9yb2NjbwpKYXBhbgpDb3N0YSBSaWNhClRhaXdhbgpFY3VhZG9yCkFyZ2VudGluYQpQaGlsaXBwaW5lcwpTYXVkaSBBcmFiaWEKVW5pdGVkIFN0YXRlcwpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKVWtyYWluZQpKYXBhbgpIb25kdXJhcwpVbml0ZWQgU3RhdGVzCkZyYW5jZQpLZW55YQpSdXNzaWEKTW9uZ29saWEKTW9uZ29saWEKR3JlZW5sYW5kClRoYWlsYW5kCkVzdG9uaWEKQnJhemlsClJ1c3NpYQpSdXNzaWEKVW5pdGVkIFN0YXRlcwpTb3V0aCBBZnJpY2EKU3VkYW4KQm9saXZpYQpGaWppClVuaXRlZCBTdGF0ZXMKSXNyYWVsCk5vcndheQpVbml0ZWQgU3RhdGVzClVuaXRlZCBTdGF0ZXMKSW5kaWEKQ29sb21iaWEKSW5kaWEKVWtyYWluZQpVbml0ZWQgU3RhdGVzClZpZXRuYW0KVW5pdGVkIFN0YXRlcwpWYW51YXR1ClZlbmV6dWVsYQpVbml0ZWQgS2luZ2RvbQpNb3phbWJpcXVlClBoaWxpcHBpbmVzCkNvbG9tYmlhClJ1c3NpYQpOZXcgWmVhbGFuZApQYXB1YSBOZXcgR3VpbmVhClVuaXRlZCBTdGF0ZXMKQXVzdHJhbGlhCkluZG9uZXNpYQpOZXcgWmVhbGFuZApTb3V0aCBLb3JlYQpWYW51YXR1ClVuaXRlZCBTdGF0ZXMKTWFkYWdhc2NhcgpJbmRvbmVzaWEKUGhpbGlwcGluZXMKVW5pdGVkIFN0YXRlcwpOZXcgWmVhbGFuZApBdXN0cmFsaWEKR2VybWFueQpDYW5hZGEKTGFvcwpBdXN0cmFsaWEKQ2FuYWRhCkNhbmFkYQpJcmFuCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDaGluYQpVbml0ZWQgU3RhdGVzCkNhbmFkYQpDYW5hZGEKQ2FuYWRhClNvdXRoIEtvcmVhCkNhbmFkYQpOaWdlcmlhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDaGluYQpDYW5hZGEKQ2FuYWRhClJ1c3NpYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkNhbmFkYQpDYW5hZGEKQ2FuYWRhCkF1c3RyYWxpYQpDaGluYQpSZXVuaW9uAEFtc3RlcmRhbSBBaXJwb3J0IFNjaGlwaG9sCkZyYW5rZnVydCBhbSBNYWluIEFpcnBvcnQKQ2hhcmxlcyBkZSBHYXVsbGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkF0YXTDvHJrIEludGVybmF0aW9uYWwgQWlycG9ydApIYXJ0c2ZpZWxkIEphY2tzb24gQXRsYW50YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hpY2FnbyBPJ0hhcmUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlaWppbmcgQ2FwaXRhbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTXVuaWNoIEFpcnBvcnQKRGFsbGFzIEZvcnQgV29ydGggSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRvbW9kZWRvdm8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkR1YmFpIEludGVybmF0aW9uYWwgQWlycG9ydApMb25kb24gSGVhdGhyb3cgQWlycG9ydApEZW52ZXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckdlb3JnZSBCdXNoIEludGVyY29udGluZW50YWwgSG91c3RvbiBBaXJwb3J0CkxvbmRvbiBHYXR3aWNrIEFpcnBvcnQKQmFyY2Vsb25hIEludGVybmF0aW9uYWwgQWlycG9ydApMZW9uYXJkbyBkYSBWaW5jaeKAk0ZpdW1pY2lubyBBaXJwb3J0CkpvaG4gRiBLZW5uZWR5IEludGVybmF0aW9uYWwgQWlycG9ydApBZG9sZm8gU3XDoXJleiBNYWRyaWTigJNCYXJhamFzIEFpcnBvcnQKQnJ1c3NlbHMgQWlycG9ydApOZXdhcmsgTGliZXJ0eSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9uZG9uIFN0YW5zdGVkIEFpcnBvcnQKU2hhbmdoYWkgUHVkb25nIEludGVybmF0aW9uYWwgQWlycG9ydApMb3MgQW5nZWxlcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFuY2hlc3RlciBBaXJwb3J0CkTDvHNzZWxkb3JmIEFpcnBvcnQKTGVzdGVyIEIuIFBlYXJzb24gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckd1YW5nemhvdSBCYWl5dW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkR1YmxpbiBBaXJwb3J0ClNoZXJlbWV0eWV2byBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hhcmxvdHRlIERvdWdsYXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClZpZW5uYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWlhbWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClrDvHJpY2ggQWlycG9ydApEZXRyb2l0IE1ldHJvcG9saXRhbiBXYXluZSBDb3VudHkgQWlycG9ydApIb25nIEtvbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1jQ2FycmFuIEludGVybmF0aW9uYWwgQWlycG9ydApJbmNoZW9uIEludGVybmF0aW9uYWwgQWlycG9ydApNaW5uZWFwb2xpcy1TdCBQYXVsIEludGVybmF0aW9uYWwvV29sZC1DaGFtYmVybGFpbiBBaXJwb3J0Cldhc2hpbmd0b24gRHVsbGVzIEludGVybmF0aW9uYWwgQWlycG9ydApQYWxtYSBEZSBNYWxsb3JjYSBBaXJwb3J0ClN0b2NraG9sbS1BcmxhbmRhIEFpcnBvcnQKU2luZ2Fwb3JlIENoYW5naSBBaXJwb3J0ClBoaWxhZGVscGhpYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ29wZW5oYWdlbiBLYXN0cnVwIEFpcnBvcnQKUGFyaXMtT3JseSBBaXJwb3J0ClN1dmFybmFiaHVtaSBBaXJwb3J0Ck3DoWxhZ2EgQWlycG9ydApIYW1hZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFscGVuc2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClB1bGtvdm8gQWlycG9ydApLdWFsYSBMdW1wdXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlcmxpbi1UZWdlbCBBaXJwb3J0CktpbmcgQWJkdWxheml6IEludGVybmF0aW9uYWwgQWlycG9ydApDaGVuZ2R1IFNodWFuZ2xpdSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FuIEZyYW5jaXNjbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRWxlZnRoZXJpb3MgVmVuaXplbG9zIEludGVybmF0aW9uYWwgQWlycG9ydApOYXJpdGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9zbG8gTHVmdGhhdm4KR2VuZXJhbCBFZHdhcmQgTGF3cmVuY2UgTG9nYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckh1bWJlcnRvIERlbGdhZG8gQWlycG9ydCAoTGlzYm9uIFBvcnRlbGEgQWlycG9ydCkKT3JsYW5kbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVGFpd2FuIFRhb3l1YW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdlbmV2YSBDb2ludHJpbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FiaWhhIEfDtmvDp2VuIEludGVybmF0aW9uYWwgQWlycG9ydApJbmRpcmEgR2FuZGhpIEludGVybmF0aW9uYWwgQWlycG9ydApGb3J0IExhdWRlcmRhbGUgSG9sbHl3b29kIEludGVybmF0aW9uYWwgQWlycG9ydApBbGljYW50ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTW9udHJlYWwgLyBQaWVycmUgRWxsaW90dCBUcnVkZWF1IEludGVybmF0aW9uYWwgQWlycG9ydApLdW5taW5nIENoYW5nc2h1aSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTGljZW5jaWFkbyBCZW5pdG8gSnVhcmV6IEludGVybmF0aW9uYWwgQWlycG9ydApWw6FjbGF2IEhhdmVsIEFpcnBvcnQgUHJhZ3VlCkNvbG9nbmUgQm9ubiBBaXJwb3J0ClNlYXR0bGUgVGFjb21hIEludGVybmF0aW9uYWwgQWlycG9ydApNb2hhbW1lZCBWIEludGVybmF0aW9uYWwgQWlycG9ydApHdWFydWxob3MgLSBHb3Zlcm5hZG9yIEFuZHLDqSBGcmFuY28gTW9udG9ybyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FsdCBMYWtlIENpdHkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJvbmFsZCBSZWFnYW4gV2FzaGluZ3RvbiBOYXRpb25hbCBBaXJwb3J0ClBob2VuaXggU2t5IEhhcmJvciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWJ1IERoYWJpIEludGVybmF0aW9uYWwgQWlycG9ydApFZGluYnVyZ2ggQWlycG9ydApIZWxzaW5raSBWYW50YWEgQWlycG9ydApOaWNlLUPDtHRlIGQnQXp1ciBBaXJwb3J0CkNob25ncWluZyBKaWFuZ2JlaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGFtYnVyZyBBaXJwb3J0CkxvbmRvbiBMdXRvbiBBaXJwb3J0ClN5ZG5leSBLaW5nc2ZvcmQgU21pdGggSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRlbmVyaWZlIFNvdXRoIEFpcnBvcnQKWGknYW4gWGlhbnlhbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoaGF0cmFwYXRpIFNoaXZhamkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hcnNlaWxsZSBQcm92ZW5jZSBBaXJwb3J0ClNoZW56aGVuIEJhbydhbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQnJ1c3NlbHMgU291dGggQ2hhcmxlcm9pIEFpcnBvcnQKR3JhbiBDYW5hcmlhIEFpcnBvcnQKQmlybWluZ2hhbSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2Fpcm8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNhbmPDum4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9SIFRhbWJvIEludGVybmF0aW9uYWwgQWlycG9ydApTdHV0dGdhcnQgQWlycG9ydApJbCBDYXJhdmFnZ2lvIEludGVybmF0aW9uYWwgQWlycG9ydApLaW5nIEtoYWxlZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2hhcmphaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmVuIEd1cmlvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmlub3kgQXF1aW5vIEludGVybmF0aW9uYWwgQWlycG9ydApXYXJzYXcgQ2hvcGluIEFpcnBvcnQKQnVkYXBlc3QgTGlzenQgRmVyZW5jIEludGVybmF0aW9uYWwgQWlycG9ydApMeW9uIFNhaW50LUV4dXDDqXJ5IEFpcnBvcnQKTWFsdGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClZhbmNvdXZlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hpY2FnbyBNaWR3YXkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFkZGlzIEFiYWJhIEJvbGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVsIERvcmFkbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVG9reW8gSGFuZWRhIEludGVybmF0aW9uYWwgQWlycG9ydApCcmlzdG9sIEFpcnBvcnQKVmVuaWNlIE1hcmNvIFBvbG8gQWlycG9ydApWbnVrb3ZvIEludGVybmF0aW9uYWwgQWlycG9ydApCYWx0aW1vcmUvV2FzaGluZ3RvbiBJbnRlcm5hdGlvbmFsIFRodXJnb29kIE1hcnNoYWxsIEFpcnBvcnQKSGFuZ3pob3UgWGlhb3NoYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRvY3VtZW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoYW5nc2hhIEh1YW5naHVhIEludGVybmF0aW9uYWwgQWlycG9ydApMYSBHdWFyZGlhIEFpcnBvcnQKWGlhbWVuIEdhb3FpIEludGVybmF0aW9uYWwgQWlycG9ydApCZXJsaW4tU2Now7ZuZWZlbGQgQWlycG9ydApUYW1wYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGVucmkgQ29hbmTEgyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmlnYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2hhbmdoYWkgSG9uZ3FpYW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkpvbW8gS2VueWF0dGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkV1cm9BaXJwb3J0IEJhc2VsLU11bGhvdXNlLUZyZWlidXJnIEFpcnBvcnQKS29sdHNvdm8gQWlycG9ydApBbnRhbHlhIEludGVybmF0aW9uYWwgQWlycG9ydApQaXNhIEludGVybmF0aW9uYWwgQWlycG9ydApXdWhhbiBUaWFuaGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhvdWFyaSBCb3VtZWRpZW5lIEFpcnBvcnQKQm9sb2duYSBHdWdsaWVsbW8gTWFyY29uaSBBaXJwb3J0ClNvZWthcm5vLUhhdHRhIEludGVybmF0aW9uYWwgQWlycG9ydApGYXJvIEFpcnBvcnQKRWluZGhvdmVuIEFpcnBvcnQKR2xhc2dvdyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGVyYWtsaW9uIEludGVybmF0aW9uYWwgTmlrb3MgS2F6YW50emFraXMgQWlycG9ydApCb3J5c3BpbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRnJhbmNpc2NvIGRlIFPDoSBDYXJuZWlybyBBaXJwb3J0ClRhb3hpYW4gQWlycG9ydApTdCBMb3VpcyBMYW1iZXJ0IEludGVybmF0aW9uYWwgQWlycG9ydApCcmlzYmFuZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVHVuaXMgQ2FydGhhZ2UgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNhbGdhcnkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBhcmlzIEJlYXV2YWlzIFRpbGzDqSBBaXJwb3J0CkliaXphIEFpcnBvcnQKVGFpcGluZyBBaXJwb3J0ClBvcnRsYW5kIEludGVybmF0aW9uYWwgQWlycG9ydApMYW56YXJvdGUgQWlycG9ydApaaG91c2h1aXppIEFpcnBvcnQKRWFzdCBNaWRsYW5kcyBBaXJwb3J0CkthbnNhaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS3V3YWl0IEludGVybmF0aW9uYWwgQWlycG9ydApTYW4gRGllZ28gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRhc2hrZW50IEludGVybmF0aW9uYWwgQWlycG9ydApWYWxlbmNpYSBBaXJwb3J0ClF1ZWVuIEFsaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNsZXZlbGFuZCBIb3BraW5zIEludGVybmF0aW9uYWwgQWlycG9ydApKb3JnZSBDaMOhdmV6IEludGVybmF0aW9uYWwgQWlycG9ydApMdXhlbWJvdXJnLUZpbmRlbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmFudGVzIEF0bGFudGlxdWUgQWlycG9ydApaaGVuZ3pob3UgWGluemhlbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkZ1ZXJ0ZXZlbnR1cmEgQWlycG9ydApMYXJuYWNhIEludGVybmF0aW9uYWwgQWlycG9ydApNZWxib3VybmUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRoZXNzYWxvbmlraSBNYWNlZG9uaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CsOccsO8bXFpIERpd29wdSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTXVzY2F0IEludGVybmF0aW9uYWwgQWlycG9ydApOYW5qaW5nIEx1a291IEFpcnBvcnQKTGl1dGluZyBBaXJwb3J0ClRhbiBTb24gTmhhdCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGFuaWVsIEsgSW5vdXllIEludGVybmF0aW9uYWwgQWlycG9ydApLcmFrw7N3IEpvaG4gUGF1bCBJSSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVG9sbWFjaGV2byBBaXJwb3J0CkJlbGdyYWRlIE5pa29sYSBUZXNsYSBBaXJwb3J0Ckhhbm5vdmVyIEFpcnBvcnQKTGVlZHMgQnJhZGZvcmQgQWlycG9ydApOYXBsZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRpYWdvcmFzIEFpcnBvcnQKVGlhbmppbiBCaW5oYWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClZpcmFjb3BvcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQXVja2xhbmQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNpYW1waW5v4oCTRy4gQi4gUGFzdGluZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2F0YW5pYS1Gb250YW5hcm9zc2EgQWlycG9ydApSaW8gR2FsZcOjbyDigJMgVG9tIEpvYmltIEludGVybmF0aW9uYWwgQWlycG9ydApHaXJvbmEgQWlycG9ydApPcmxhbmRvIFNhbmZvcmQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJvcmRlYXV4LU3DqXJpZ25hYyBBaXJwb3J0CldpbGxpYW0gUCBIb2JieSBBaXJwb3J0Ck5ld2Nhc3RsZSBBaXJwb3J0Ck1lbmFyYSBBaXJwb3J0Ckx1aXMgTXVub3ogTWFyaW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlcmdlbiBBaXJwb3J0IEZsZXNsYW5kCkRvbiBNdWVhbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckxvbmdkb25nYmFvIEFpcnBvcnQKTGl2ZXJwb29sIEpvaG4gTGVubm9uIEFpcnBvcnQKUHVudGEgQ2FuYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmFzaHZpbGxlIEludGVybmF0aW9uYWwgQWlycG9ydApDaW5jaW5uYXRpIE5vcnRoZXJuIEtlbnR1Y2t5IEludGVybmF0aW9uYWwgQWlycG9ydApLaW5nIEZhaGQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkZ1emhvdSBDaGFuZ2xlIEludGVybmF0aW9uYWwgQWlycG9ydApHZGHFhHNrIExlY2ggV2HFgsSZc2EgQWlycG9ydApGcmFua2Z1cnQtSGFobiBBaXJwb3J0ClRvdWxvdXNlLUJsYWduYWMgQWlycG9ydApTaW3Ds24gQm9sw612YXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5vaSBCYWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRhaXl1YW4gV3VzdSBBaXJwb3J0ClZpbG5pdXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFkbmFuIE1lbmRlcmVzIEludGVybmF0aW9uYWwgQWlycG9ydApBbG1hdHkgQWlycG9ydApCZWlydXQgUmFmaWMgSGFyaXJpIEludGVybmF0aW9uYWwgQWlycG9ydApQcmVzaWRlbnRlIEp1c2NlbGlubyBLdWJpc3RzY2hlayBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSm9yZ2UgTmV3YmVyeSBBaXJwYXJrCkVzZW5ib8SfYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSW1hbSBLaG9tZWluaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmFubmluZyBXdXh1IEFpcnBvcnQKQnJlbWVuIEFpcnBvcnQKTXVydGFsYSBNdWhhbW1lZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2Fuc2FzIENpdHkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClByaW5jZSBNb2hhbW1hZCBCaW4gQWJkdWxheml6IEFpcnBvcnQKQ2h1YnUgQ2VudHJhaXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkF1c3RpbiBCZXJnc3Ryb20gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkR1YnJvdm5payBBaXJwb3J0Ck5ndXJhaCBSYWkgKEJhbGkpIEludGVybmF0aW9uYWwgQWlycG9ydApCYWhyYWluIEludGVybmF0aW9uYWwgQWlycG9ydApCYXJpIEthcm9sIFdvanR5xYJhIEFpcnBvcnQKQmFuZGFyYW5haWtlIEludGVybmF0aW9uYWwgQ29sb21ibyBBaXJwb3J0CkFsIE1ha3RvdW0gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1pbmlzdHJvIFBpc3RhcmluaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRG9uIE1pZ3VlbCBIaWRhbGdvIFkgQ29zdGlsbGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckd1aWxpbiBMaWFuZ2ppYW5nIEludGVybmF0aW9uYWwgQWlycG9ydApNaW5zayBOYXRpb25hbCBBaXJwb3J0CkNvbW9kb3JvIEFydHVybyBNZXJpbm8gQmVuw610ZXogSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNvZmlhIEFpcnBvcnQKU2FueWEgUGhvZW5peCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKWWFvcWlhbmcgQWlycG9ydApLZW1wZWdvd2RhIEludGVybmF0aW9uYWwgQWlycG9ydApCZWlqaW5nIE5hbnl1YW4gQWlycG9ydApCaWxsdW5kIEFpcnBvcnQKSW9hbm5pcyBLYXBvZGlzdHJpYXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoYW5pYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGV5ZGFyIEFsaXlldiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFzaGhhZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG91aXMgQXJtc3Ryb25nIE5ldyBPcmxlYW5zIEludGVybmF0aW9uYWwgQWlycG9ydApGYWxjb25l4oCTQm9yc2VsbGlubyBBaXJwb3J0ClJhbGVpZ2ggRHVyaGFtIEludGVybmF0aW9uYWwgQWlycG9ydApDYWdsaWFyaSBFbG1hcyBBaXJwb3J0CkhhaWtvdSBNZWlsYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5hbmNoYW5nIENoYW5nYmVpIEludGVybmF0aW9uYWwgQWlycG9ydApRdWF0cm8gZGUgRmV2ZXJlaXJvIEFpcnBvcnQKQ2hlbm5haSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFjYXUgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckx5bmRlbiBQaW5kbGluZyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmluZ2JvIExpc2hlIEludGVybmF0aW9uYWwgQWlycG9ydApXZWV6ZSBBaXJwb3J0CkJlbmF6aXIgQmh1dHRvIEludGVybmF0aW9uYWwgQWlycG9ydApQZXJ0aCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSnVhbiBTYW50YW1hcmlhIEludGVybmF0aW9uYWwgQWlycG9ydApTZXZpbGxhIEFpcnBvcnQKVHJldmlzby1TYW50J0FuZ2VsbyBBaXJwb3J0CkVkbW9udG9uIEludGVybmF0aW9uYWwgQWlycG9ydApCYWl0YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2FvaHNpdW5nIEludGVybmF0aW9uYWwgQWlycG9ydApKaW5uYWggSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBpdHRzYnVyZ2ggSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNwbGl0IEFpcnBvcnQKU3RhdmFuZ2VyIEFpcnBvcnQgU29sYQpOZXRhamkgU3ViaGFzaCBDaGFuZHJhIEJvc2UgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5ldyBDaGl0b3NlIEFpcnBvcnQKRnVrdW9rYSBBaXJwb3J0CkxvbmRvbiBDaXR5IEFpcnBvcnQKR2ltaGFlIEludGVybmF0aW9uYWwgQWlycG9ydApCaWxiYW8gQWlycG9ydApUYW5jcmVkbyBOZXZlcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGVmZWkgTHVvZ2FuZyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSW5kaWFuYXBvbGlzIEludGVybmF0aW9uYWwgQWlycG9ydApLcmFzbm9kYXIgUGFzaGtvdnNreSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWV0cm9wb2xpdGFuIE9ha2xhbmQgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1vc3MgQWlycG9ydCwgUnlnZ2UKU2FuIEFudG9uaW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRlZCBTdGV2ZW5zIEFuY2hvcmFnZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGF6cmF0IFNoYWhqYWxhbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2VmbGF2aWsgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFsYW1hIElxYmFsIEludGVybmF0aW9uYWwgQWlycG9ydApTaGlqaWF6aHVhbmcgRGFndW9jdW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClByaW5jZXNzIEp1bGlhbmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1laHJhYmFkIEludGVybmF0aW9uYWwgQWlycG9ydApBc3RhbmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkplanUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkpvaG4gR2xlbm4gQ29sdW1idXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Clp2YXJ0bm90cyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSm9zw6kgTWFydMOtIEludGVybmF0aW9uYWwgQWlycG9ydApMYW56aG91IFpob25nY2h1YW4gQWlycG9ydApNaWxhbm8gTGluYXRlIEFpcnBvcnQKT2xiaWEgQ29zdGEgU21lcmFsZGEgQWlycG9ydApTb3V0aHdlc3QgRmxvcmlkYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKV2VuemhvdSBMb25nd2FuIEludGVybmF0aW9uYWwgQWlycG9ydApIYWxpZmF4IC8gU3RhbmZpZWxkIEludGVybmF0aW9uYWwgQWlycG9ydApQaG9lbml4LU1lc2EtR2F0ZXdheSBBaXJwb3J0CkzDqW9wb2xkIFPDqWRhciBTZW5naG9yIEludGVybmF0aW9uYWwgQWlycG9ydApHb3RoZW5idXJnLUxhbmR2ZXR0ZXIgQWlycG9ydApQaHVrZXQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxpbGxlLUxlc3F1aW4gQWlycG9ydApNZW1waGlzIEludGVybmF0aW9uYWwgQWlycG9ydApHZW5lcmFsIE1hcmlhbm8gRXNjb2JlZG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck51cmVtYmVyZyBBaXJwb3J0ClBvcnQgTW9yZXNieSBKYWNrc29ucyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTW9uc2XDsW9yIMOTc2NhciBBcm51bGZvIFJvbWVybyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2VuZXJhbCBBYmVsYXJkbyBMLiBSb2Ryw61ndWV6IEludGVybmF0aW9uYWwgQWlycG9ydApBbGdoZXJvLUZlcnRpbGlhIEFpcnBvcnQKRHVzaGFuYmUgQWlycG9ydApUcmliaHV2YW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN0b2NraG9sbSBTa2F2c3RhIEFpcnBvcnQKTmFoYSBBaXJwb3J0ClN0IFBldGVyc2J1cmcgQ2xlYXJ3YXRlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVHJvbmRoZWltIEFpcnBvcnQgVsOmcm5lcwpDb3Blcm5pY3VzIFdyb2PFgmF3IEFpcnBvcnQKS290b2thIEludGVybmF0aW9uYWwgQWlycG9ydApLb3RhIEtpbmFiYWx1IEludGVybmF0aW9uYWwgQWlycG9ydApDYWlybnMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hZGVpcmEgQWlycG9ydApKZXJzZXkgQWlycG9ydApLb3MgQWlycG9ydApHZW5lcmFsIE1pdGNoZWxsIEludGVybmF0aW9uYWwgQWlycG9ydApDb3JrIEFpcnBvcnQKRmFhJ2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJvdHRlcmRhbSBUaGUgSGFndWUgQWlycG9ydApMYXMgQW3DqXJpY2FzIEludGVybmF0aW9uYWwgQWlycG9ydApOb3JtYW4gWS4gTWluZXRhIFNhbiBKb3NlIEludGVybmF0aW9uYWwgQWlycG9ydApEZXB1dGFkbyBMdWl6IEVkdWFyZG8gTWFnYWxow6NlcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FuZGVmam9yZCBBaXJwb3J0LCBUb3JwCllpbmNodWFuIEFpcnBvcnQKWmh1aGFpIEppbndhbiBBaXJwb3J0CkFiZXJkZWVuIER5Y2UgQWlycG9ydApCZWxmYXN0IEludGVybmF0aW9uYWwgQWlycG9ydApNYWN0YW4gQ2VidSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9uZ2ppYSBBaXJwb3J0CkRhbGFtYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRvcnRtdW5kIEFpcnBvcnQKWWVtZWx5YW5vdm8gQWlycG9ydApTYW5nc3RlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKWWFuZ29uIEludGVybmF0aW9uYWwgQWlycG9ydApTYWNyYW1lbnRvIEludGVybmF0aW9uYWwgQWlycG9ydApUdXJpbiBBaXJwb3J0CkxlaXB6aWcvSGFsbGUgQWlycG9ydApMaWppYW5nIEFpcnBvcnQKTWFsw6kgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVuZmlkaGEgLSBIYW1tYW1ldCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FsZ2FkbyBGaWxobyBBaXJwb3J0Ckxlbm5hcnQgTWVyaSBUYWxsaW5uIEFpcnBvcnQKVmluY2Vuem8gRmxvcmlvIEFpcnBvcnQgVHJhcGFuaS1CaXJnaQpaYWdyZWIgQWlycG9ydApLYXRvd2ljZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2lyIFNlZXdvb3NhZ3VyIFJhbWdvb2xhbSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWRlbGFpZGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFqYWNjaW8tTmFwb2zDqW9uIEJvbmFwYXJ0ZSBBaXJwb3J0CkJyYWRsZXkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNvbmdvbmhhcyBBaXJwb3J0CkNoaWFuZyBNYWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBlcmV0b2xhIEFpcnBvcnQKSHVyZ2hhZGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Cklya3V0c2sgQWlycG9ydApKYWNrc29udmlsbGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1lbm9yY2EgQWlycG9ydApTaGFubm9uIEFpcnBvcnQKSnVhbmRhIEludGVybmF0aW9uYWwgQWlycG9ydApTdHJhc2JvdXJnIEFpcnBvcnQKTW9kbGluIEFpcnBvcnQKT3R0YXdhIE1hY2RvbmFsZC1DYXJ0aWVyIEludGVybmF0aW9uYWwgQWlycG9ydApRdWVlbiBCZWF0cml4IEludGVybmF0aW9uYWwgQWlycG9ydApDaGnFn2luxIN1IEludGVybmF0aW9uYWwgQWlycG9ydApQYXBob3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNhbmEnYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVGJpbGlzaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFyaXNjYWwgU3VjcmUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFmb25zbyBQZW5hIEFpcnBvcnQKRGFsbGFzIExvdmUgRmllbGQKRGplcmJhIFphcnppcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmFkaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSmlleWFuZyBDaGFvc2hhbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2hpcmF6IFNoYWhpZCBEYXN0Z2hhaWIgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRyaXBvbGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClphZGFyIEFpcnBvcnQKQWxidXF1ZXJxdWUgSW50ZXJuYXRpb25hbCBTdW5wb3J0Ck5uYW1kaSBBemlraXdlIEludGVybmF0aW9uYWwgQWlycG9ydApWLkMuIEJpcmQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJhc3RpYS1Qb3JldHRhIEFpcnBvcnQKS2hhcnRvdW0gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck15cnRsZSBCZWFjaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRXMgU2VuaWEgQWlycG9ydApQYWxtIEJlYWNoIEludGVybmF0aW9uYWwgQWlycG9ydApUYWljaHVuZyBDaGluZyBDaHVhbmcgS2FuZyBBaXJwb3J0CkxvdWlzdmlsbGUgSW50ZXJuYXRpb25hbCBTdGFuZGlmb3JkIEZpZWxkClNvdXRoYW1wdG9uIEFpcnBvcnQKSGFzYW51ZGRpbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVmVyb25hIFZpbGxhZnJhbmNhIEFpcnBvcnQKWWFudGFpIExhaXNoYW4gQWlycG9ydApXaW5uaXBlZyAvIEphbWVzIEFybXN0cm9uZyBSaWNoYXJkc29uIEludGVybmF0aW9uYWwgQWlycG9ydApBbCBNYXNzaXJhIEFpcnBvcnQKQmV0aGVsIEFpcnBvcnQKQ2FwZSBUb3duIEludGVybmF0aW9uYWwgQWlycG9ydApKdWxpdXMgTnllcmVyZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFuYXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9zYWthIEludGVybmF0aW9uYWwgQWlycG9ydApManVibGphbmEgSm/FvmUgUHXEjW5payBBaXJwb3J0CldpbGwgUm9nZXJzIFdvcmxkIEFpcnBvcnQKUGxhdG92IEludGVybmF0aW9uYWwgQWlycG9ydApTYW50aWFnbyBkZSBDb21wb3N0ZWxhIEFpcnBvcnQKTG9zIENhYm9zIEludGVybmF0aW9uYWwgQWlycG9ydApTa29wamUgQWxleGFuZGVyIHRoZSBHcmVhdCBBaXJwb3J0CkpvaG4gV2F5bmUgQWlycG9ydC1PcmFuZ2UgQ291bnR5IEFpcnBvcnQKTGFtZXppYSBUZXJtZSBBaXJwb3J0ClBvcnQgQm91ZXQgQWlycG9ydApNaWxhcyBCb2RydW0gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNocmlzdGNodXJjaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ29jaGluIEludGVybmF0aW9uYWwgQWlycG9ydApDYXJkaWZmIEludGVybmF0aW9uYWwgQWlycG9ydApEb3VhbGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1lbW1pbmdlbiBBbGxnYXUgQWlycG9ydApMYSBBdXJvcmEgQWlycG9ydApLYXphbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2FodWx1aSBBaXJwb3J0CkdsYXNnb3cgUHJlc3R3aWNrIEFpcnBvcnQKUHJvdmlkZW5jaWFsZXMgQWlycG9ydApQaWFyY28gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxpY2VuY2lhZG8gR3VzdGF2byBEw61heiBPcmRheiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FsemJ1cmcgQWlycG9ydApJdmF0byBBaXJwb3J0CkJhdWVyZmllbGQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CldlbGxpbmd0b24gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJpcm1pbmdoYW0tU2h1dHRsZXN3b3J0aCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQnVmZmFsbyBOaWFnYXJhIEludGVybmF0aW9uYWwgQWlycG9ydApDaGFybGVzdG9uIEFpciBGb3JjZSBCYXNlLUludGVybmF0aW9uYWwgQWlycG9ydApDYWRqZWhvdW4gQWlycG9ydApEYSBOYW5nIEludGVybmF0aW9uYWwgQWlycG9ydApEYXJ3aW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVyYmlsIEludGVybmF0aW9uYWwgQWlycG9ydApOZGppbGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdlcmFsZCBSLiBGb3JkIEludGVybmF0aW9uYWwgQWlycG9ydApHcmVlbnZpbGxlIFNwYXJ0YW5idXJnIEludGVybmF0aW9uYWwgQWlycG9ydApCb3JnIEVsIEFyYWIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CktpZXYgWmh1bGlhbnkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CktoYWJhcm92c2stTm92eSBBaXJwb3J0Ckt1cnVtb2NoIEludGVybmF0aW9uYWwgQWlycG9ydApNb250cGVsbGllci1Nw6lkaXRlcnJhbsOpZSBBaXJwb3J0Ck1pcmkgQWlycG9ydApFcHBsZXkgQWlyZmllbGQKUGVuYW5nIEludGVybmF0aW9uYWwgQWlycG9ydApTaWVtIFJlYXAgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRyb21zw7ggQWlycG9ydCwKWWFrdXRzayBBaXJwb3J0ClF1ZWJlYyBKZWFuIExlc2FnZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWxiYW55IEludGVybmF0aW9uYWwgQWlycG9ydApCcmluZGlzaSDigJMgU2FsZW50byBBaXJwb3J0ClNpciBHcmFudGxleSBBZGFtcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGF0byBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKT3Jkb3MgRWppbiBIb3JvIEFpcnBvcnQKRW50ZWJiZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRXhldGVyIEludGVybmF0aW9uYWwgQWlycG9ydApPd2VuIFJvYmVydHMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdvdGhlbmJ1cmcgQ2l0eSBBaXJwb3J0CkFudG9uaW8gQi4gV29uIFBhdCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSm9zw6kgSm9hcXXDrW4gZGUgT2xtZWRvIEludGVybmF0aW9uYWwgQWlycG9ydApIb25pYXJhIEludGVybmF0aW9uYWwgQWlycG9ydApOb3JtYW4gTWFubGV5IEludGVybmF0aW9uYWwgQWlycG9ydApLYXVuYXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CktodWR6aGFuZCBBaXJwb3J0Ck5vcmZvbGsgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvem5hxYQtxYFhd2ljYSBBaXJwb3J0ClRoZW9kb3JlIEZyYW5jaXMgR3JlZW4gU3RhdGUgQWlycG9ydApSaWNobW9uZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2hhcm0gRWwgU2hlaWtoIEludGVybmF0aW9uYWwgQWlycG9ydApDeXJpbCBFLiBLaW5nIEFpcnBvcnQKUm9zaGNoaW5vIEludGVybmF0aW9uYWwgQWlycG9ydApUYWlwZWkgU29uZ3NoYW4gQWlycG9ydApVZmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1bmFuIFNodW9mYW5nIEludGVybmF0aW9uYWwgQWlycG9ydApYaW5pbmcgQ2FvamlhYnUgQWlycG9ydApBZGVuIEludGVybmF0aW9uYWwgQWlycG9ydApTb2NoaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVmFsIGRlIENhbnMvSsO6bGlvIENlemFyIFJpYmVpcm8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckdlb3JnZSBCZXN0IEJlbGZhc3QgQ2l0eSBBaXJwb3J0Ck0uIFIuIMWgdGVmw6FuaWsgQWlycG9ydApDYWxpY3V0IEludGVybmF0aW9uYWwgQWlycG9ydApNYXJlY2hhbCBSb25kb24gQWlycG9ydApDbHVqLU5hcG9jYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWxmb25zbyBCb25pbGxhIEFyYWdvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hhbmd6aG91IEJlbm5pdSBBaXJwb3J0CkRyZXNkZW4gQWlycG9ydApGYWlyYmFua3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkthcmxzcnVoZSBCYWRlbi1CYWRlbiBBaXJwb3J0ClBpbnRvIE1hcnRpbnMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClF1YW56aG91IEppbmppYW5nIEludGVybmF0aW9uYWwgQWlycG9ydApLZW5uZXRoIEthdW5kYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQgTHVzYWthCkVkdWFyZG8gR29tZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckpvc2UgTWFyaWEgQ8OzcmRvdmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoYXJsb3R0ZSBDb3VudHkgQWlycG9ydApHdWFyYXJhcGVzIC0gR2lsYmVydG8gRnJleXJlIEludGVybmF0aW9uYWwgQWlycG9ydApHcmVhdGVyIFJvY2hlc3RlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FudG9zIER1bW9udCBBaXJwb3J0ClRpcmFuYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQgTW90aGVyIFRlcmVzYQpUdWxzYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVHVueGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Clh1emhvdSBHdWFueWluIEFpcnBvcnQKWXVuY2hlbmcgR3VhbmdvbmcgQWlycG9ydApTaW91eCBMb29rb3V0IEFpcnBvcnQKWWVsbG93a25pZmUgQWlycG9ydApTYXJkYXIgVmFsbGFiaGJoYWkgUGF0ZWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJhb3RvdSBBaXJwb3J0CkJvdXJuZW1vdXRoIEFpcnBvcnQKSGFuZyBOYWRpbSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGVzIE1vaW5lcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2Vub2EgQ3Jpc3RvZm9ybyBDb2xvbWJvIEFpcnBvcnQKS2lnYWxpIEludGVybmF0aW9uYWwgQWlycG9ydApCaWxsICYgSGlsbGFyeSBDbGludG9uIE5hdGlvbmFsIEFpcnBvcnQvQWRhbXMgRmllbGQKRWwgQWx0byBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FuIEphdmllciBBaXJwb3J0Ckpvw6NvIFBhdWxvIElJIEFpcnBvcnQKUGVzaGF3YXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClByacWhdGluYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUGFsbSBTcHJpbmdzIEludGVybmF0aW9uYWwgQWlycG9ydApBa3RhdSBBaXJwb3J0ClNhbnRhbmRlciBBaXJwb3J0ClRlbmVyaWZlIE5vcnRlIEFpcnBvcnQKVHJpdmFuZHJ1bSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWNHaGVlIFR5c29uIEFpcnBvcnQKTW9kaWJvIEtlaXRhIEludGVybmF0aW9uYWwgQWlycG9ydApCb2lzZSBBaXIgVGVybWluYWwvR293ZW4gRmllbGQKSmFtZXMgTSBDb3ggRGF5dG9uIEludGVybmF0aW9uYWwgQWlycG9ydApTYcOvc3MgQWlycG9ydApXZXN0Y2hlc3RlciBDb3VudHkgQWlycG9ydApMaWJyZXZpbGxlIExlb24gTSdiYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9tw6ktVG9rb2luIEFpcnBvcnQKTHZpdiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWlhbnlhbmcgQWlycG9ydApNaW5lcmFsbnl5ZSBWb2R5IEFpcnBvcnQKR3JlZ29yaW8gTHVwZXJvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmV1cyBBaXIgQmFzZQpBbcOtbGNhciBDYWJyYWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN5cmFjdXNlIEhhbmNvY2sgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClR1Y3NvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKV2F0dGF5IEludGVybmF0aW9uYWwgQWlycG9ydApKZXJleiBBaXJwb3J0CkJlaWhhaSBBaXJwb3J0ClN0b2NraG9sbS1Ccm9tbWEgQWlycG9ydApCb2TDuCBBaXJwb3J0ClBoaWxpcCBTLiBXLiBHb2xkc29uIEludGVybmF0aW9uYWwgQWlycG9ydApHdWVybnNleSBBaXJwb3J0Ck5pemhueSBOb3Znb3JvZCBTdHJpZ2lubyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRXNmYWhhbiBTaGFoaWQgQmVoZXNodGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhhbWlkIEthcnphaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWxtZXLDrWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRhbmllbCBPZHViZXIgUXVpcm9zIEludGVybmF0aW9uYWwgQWlycG9ydApMaGFzYSBHb25nZ2FyIEFpcnBvcnQKTWFwdXRvIEFpcnBvcnQKSXJlbGFuZCBXZXN0IEtub2NrIEFpcnBvcnQKTm9tZSBBaXJwb3J0Ck9tc2sgQ2VudHJhbCBBaXJwb3J0Ck9udGFyaW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck91YWdhZG91Z291IEFpcnBvcnQKUGhub20gUGVuaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUHJhaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJhbcOzbiBWaWxsZWRhIE1vcmFsZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNlbmRhaSBBaXJwb3J0ClZsYWRpdm9zdG9rIEludGVybmF0aW9uYWwgQWlycG9ydApBaHdheiBBaXJwb3J0ClN1bHRhbiBBamkgTXVoYW1hZCBTdWxhaW1hbiBBaXJwb3J0CkJydW5laSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hlbHlhYmluc2sgQmFsYW5kaW5vIEFpcnBvcnQKUGllZG1vbnQgVHJpYWQgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJvYmVydCBHYWJyaWVsIE11Z2FiZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2h1YnVsaW5nIEFpcnBvcnQKTWFuY2hlc3Rlci1Cb3N0b24gUmVnaW9uYWwgQWlycG9ydApEZWwgQ2FyaWJlIFNhbnRpYWdvIE1hcmnDsW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClB1bGEgQWlycG9ydApSZW5vIFRhaG9lIEludGVybmF0aW9uYWwgQWlycG9ydApTb3V0aGVuZCBBaXJwb3J0ClRyZW50b24gTWVyY2VyIEFpcnBvcnQKQ2hpbmdnaXMgS2hhYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5vcnRod2VzdCBBcmthbnNhcyBSZWdpb25hbCBBaXJwb3J0CllpY2hhbmcgU2FueGlhIEFpcnBvcnQKWWl3dSBBaXJwb3J0CkFhbGJvcmcgQWlycG9ydApCYWdoZGFkIEludGVybmF0aW9uYWwgQWlycG9ydApCaWFycml0ei1BbmdsZXQtQmF5b25uZSBBaXJwb3J0ClJhYmlsIEFpcnBvcnQKS2luZyBTaGFrYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRWwgUGFzbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2ltcG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdlbmVyYWwgSWduYWNpbyBQLiBHYXJjaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRqaWJvdXRpLUFtYm91bGkgQWlycG9ydApBZGkgU3V0amlwdG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckt1Y2hpbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJsdWUgR3Jhc3MgQWlycG9ydApMaWFueXVuZ2FuZyBBaXJwb3J0CkxpdXpob3UgQmFpbGlhbiBBaXJwb3J0CkdvbGQgQ29hc3QgQWlycG9ydApPc2ggQWlycG9ydApSYWxwaCBXaWVuIE1lbW9yaWFsIEFpcnBvcnQKVG91c3NhaW50IExvdXZlcnR1cmUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvaW50ZS3DoC1QaXRyZSBMZSBSYWl6ZXQKUm9sYW5kIEdhcnJvcyBBaXJwb3J0ClNhdmFubmFoIEhpbHRvbiBIZWFkIEludGVybmF0aW9uYWwgQWlycG9ydApTYXJhamV2byBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSG9zZWEgS3V0YWtvIEludGVybmF0aW9uYWwgQWlycG9ydApUaHVuZGVyIEJheSBBaXJwb3J0Cllhbmd6aG91IFRhaXpob3UgQWlycG9ydApCaWxseSBCaXNob3AgVG9yb250byBDaXR5IENlbnRyZSBBaXJwb3J0ClN0LiBKb2huJ3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClpoYW5qaWFuZyBBaXJwb3J0Clpha3ludGhvcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQgIkRpb255c2lvcyBTb2xvbW9zIgpadW55aSBYaW56aG91IEFpcnBvcnQKQmlsbGluZ3MgTG9nYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJhbmRhciBBYmJhcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmVybiBCZWxwIEFpcnBvcnQKQm9iIEhvcGUgQWlycG9ydApNYXlhLU1heWEgQWlycG9ydApEb25ldHNrIEludGVybmF0aW9uYWwgQWlycG9ydApEYXlvbmcgQWlycG9ydApGcmllZHJpY2hzaGFmZW4gQWlycG9ydApIZXJjw61saW8gTHV6IEludGVybmF0aW9uYWwgQWlycG9ydApMdW5naSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9rcHJpeWEgR29waW5hdGggQm9yZG9sb2kgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxpYW5zaHVpIEFpcnBvcnQKV2ljaGl0YSBFaXNlbmhvd2VyIE5hdGlvbmFsIEFpcnBvcnQKU2VuYWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckp1bmVhdSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9uZyBCZWFjaCAvRGF1Z2hlcnR5IEZpZWxkLyBBaXJwb3J0CkhhcnJpc2J1cmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hbG3DtiBTdHVydXAgQWlycG9ydApDYXJyYXNjbyBJbnRlcm5hdGlvbmFsIC9HZW5lcmFsIEMgTCBCZXJpc3NvIEFpcnBvcnQKTidEamFtZW5hIEludGVybmF0aW9uYWwgQWlycG9ydApOYWRvciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKWWFvdW5kw6kgTnNpbWFsZW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9kZXNzYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUGFtcHVsaGEgLSBDYXJsb3MgRHJ1bW1vbmQgZGUgQW5kcmFkZSBBaXJwb3J0ClB1bmUgQWlycG9ydApQb3J0bGFuZCBJbnRlcm5hdGlvbmFsIEpldHBvcnQgQWlycG9ydApMZWl0ZSBMb3BlcyBBaXJwb3J0ClN1cmd1dCBBaXJwb3J0Ck5hdXNvcmkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1bHRhbiBBYmR1bCBBeml6IFNoYWggSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvZGdvcmljYSBBaXJwb3J0CklibiBCYXRvdXRhIEFpcnBvcnQKVGltacWfb2FyYSBUcmFpYW4gVnVpYSBBaXJwb3J0Ckhld2Fub3JyYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVmlydSBWaXJ1IEludGVybmF0aW9uYWwgQWlycG9ydApZYW5jaGVuZyBBaXJwb3J0CkFiaGEgUmVnaW9uYWwgQWlycG9ydApBc2hnYWJhdCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmVuaW5hIEludGVybmF0aW9uYWwgQWlycG9ydApCcmVzdCBCcmV0YWduZSBBaXJwb3J0CkJ1cmdhcyBBaXJwb3J0CkFrcm9uIENhbnRvbiBSZWdpb25hbCBBaXJwb3J0ClNoYWggQW1hbmF0IEludGVybmF0aW9uYWwgQWlycG9ydApUaGUgRWFzdGVybiBJb3dhIEFpcnBvcnQKQ2hhbmd6aGkgQWlycG9ydApDYWx2aS1TYWludGUtQ2F0aGVyaW5lIEFpcnBvcnQKSW5nZW5pZXJvIEFtYnJvc2lvIFRhcmF2ZWxsYSBBaXJwb3J0CkNpdHkgb2YgQ29sb3JhZG8gU3ByaW5ncyBNdW5pY2lwYWwgQWlycG9ydApNb2hhbWVkIEJvdWRpYWYgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkZyZXNubyBZb3NlbWl0ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFydGluaXF1ZSBBaW3DqSBDw6lzYWlyZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTcO8bnN0ZXIgT3NuYWJyw7xjayBBaXJwb3J0CkRhYm9saW0gQWlycG9ydApHcmF6IEFpcnBvcnQKU2FudGEgR2Vub3ZldmEgQWlycG9ydApJbnZlcm5lc3MgQWlycG9ydApMb25nIElzbGFuZCBNYWMgQXJ0aHVyIEFpcnBvcnQKTWlrb25vcyBBaXJwb3J0CktpbGltYW5qYXJvIEludGVybmF0aW9uYWwgQWlycG9ydApTYW50b3JpbmkgQWlycG9ydApFbGxpc29uIE9uaXp1a2EgS29uYSBJbnRlcm5hdGlvbmFsIEF0IEtlYWhvbGUgQWlycG9ydApLaXJrd2FsbCBBaXJwb3J0CkthZ29zaGltYSBBaXJwb3J0CkxpaHVlIEFpcnBvcnQKTHV6aG91IEFpcnBvcnQKU2FtIFJhdHVsYW5naSBBaXJwb3J0CkRhbmUgQ291bnR5IFJlZ2lvbmFsIFRydWF4IEZpZWxkCk1hYXN0cmljaHQgQWFjaGVuIEFpcnBvcnQKTmFnYXNha2kgQWlycG9ydApOb3JpbHNrLUFseWtlbCBBaXJwb3J0ClBlbnNhY29sYSBSZWdpb25hbCBBaXJwb3J0ClJ6ZXN6w7N3LUphc2lvbmthIEFpcnBvcnQKVGFicml6IEludGVybmF0aW9uYWwgQWlycG9ydApUb25jb250w61uIEludGVybmF0aW9uYWwgQWlycG9ydApUcmllc3Rl4oCTRnJpdWxpIFZlbmV6aWEgR2l1bGlhIEFpcnBvcnQKSnVhbiBHdWFsYmVydG8gR29tZXogSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5haXJvYmkgV2lsc29uIEFpcnBvcnQKS2Vsb3duYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmFua2luIElubGV0IEFpcnBvcnQKV2FidXNoIEFpcnBvcnQKR29vc2UgQmF5IEFpcnBvcnQKQWRhbmEgQWlycG9ydArDhWxlc3VuZCBBaXJwb3J0ClBhdHRpbXVyYSBBaXJwb3J0LCBBbWJvbgpBbmNvbmEgRmFsY29uYXJhIEFpcnBvcnQKU2lsdmlvIFBldHRpcm9zc2kgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRlbCBCYWrDrW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJ1cmxpbmd0b24gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNvbHVtYmlhIE1ldHJvcG9saXRhbiBBaXJwb3J0CkNhcmNhc3Nvbm5lIEFpcnBvcnQKQ2FtcG8gR3JhbmRlIEFpcnBvcnQKQ2hpZmVuZyBBaXJwb3J0CkdlbmVyYWwgUm9iZXJ0byBGaWVycm8gVmlsbGFsb2JvcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRHphb3VkemkgUGFtYW5kemkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckdhc3NpbSBBaXJwb3J0CkhlY3RvciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR3JhbmQgQmFoYW1hIEludGVybmF0aW9uYWwgQWlycG9ydApGb3J0IFdheW5lIEludGVybmF0aW9uYWwgQWlycG9ydApTcG9rYW5lIEludGVybmF0aW9uYWwgQWlycG9ydApIYXVnZXN1bmQgQWlycG9ydApJc2xlIG9mIE1hbiBBaXJwb3J0Ck1hbmdhbG9yZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2hyYWJyb3ZvIEFpcnBvcnQKTmlpZ2F0YSBBaXJwb3J0Ckdhbnpob3UgQWlycG9ydApMaW1vZ2VzIEFpcnBvcnQKTG9tYm9rIEludGVybmF0aW9uYWwgQWlycG9ydApNb25hc3RpciBIYWJpYiBCb3VyZ3VpYmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClF1YWQgQ2l0eSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR292ZXJuYWRvciBBbHXDrXppbyBBbHZlcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTm92eSBVcmVuZ295IEFpcnBvcnQKTWFuemhvdWxpIFhpamlhbyBBaXJwb3J0CkFzdHVyaWFzIEFpcnBvcnQKR2VuZXJhbCBXYXluZSBBLiBEb3duaW5nIFBlb3JpYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSnVhbiBNYW51ZWwgR2FsdmV6IEludGVybmF0aW9uYWwgQWlycG9ydApTYW50byBQZWtvYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FpcGFuIEludGVybmF0aW9uYWwgQWlycG9ydApMaWNlbmNpYWRvIEFkb2xmbyBMb3BleiBNYXRlb3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRhbXBlcmUtUGlya2thbGEgQWlycG9ydApUb3duc3ZpbGxlIEFpcnBvcnQKU2FtdWkgQWlycG9ydApVbGFuLVVkZSBBaXJwb3J0IChNdWtoaW5vKQpWb2xnb2dyYWQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CklxYWx1aXQgQWlycG9ydApLdXVqanVhcSBBaXJwb3J0ClNlcHQtw45sZXMgQWlycG9ydApMZWhpZ2ggVmFsbGV5IEludGVybmF0aW9uYWwgQWlycG9ydApBdGxhbnRpYyBDaXR5IEludGVybmF0aW9uYWwgQWlycG9ydApBc21hcmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckh1c2VpbiBTYXN0cmFuZWdhcmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlbGxpbmdoYW0gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJsYWNrcG9vbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQsOpemllcnMtVmlhcyBBaXJwb3J0ClNoeW1rZW50IEFpcnBvcnQKWWVhZ2VyIEFpcnBvcnQKQ296dW1lbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2VudGFuaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRG5pcHJvcGV0cm92c2sgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRvdWdsYXMtQ2hhcmxlcyBBaXJwb3J0CkZyYW5jaXNjbyBCYW5nb3kgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlcmdlcmFjLVJvdW1hbmnDqHJlIEFpcnBvcnQKQmVsZ29yb2QgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1haGxvbiBTd2VldCBGaWVsZApGaWdhcmkgU3VkLUNvcnNlIEFpcnBvcnQKSm9lIEZvc3MgRmllbGQgQWlycG9ydApGdXlhbmcgWGlndWFuIEFpcnBvcnQKTm91bcOpYSBNYWdlbnRhIEFpcnBvcnQKSGFtbWVyZmVzdCBBaXJwb3J0Ck1vdW50IEhhZ2VuIEthZ2FtdWdhIEFpcnBvcnQKSGlyb3NoaW1hIEFpcnBvcnQKRG9uZ3NoYW4gQWlycG9ydApGcmFuayBQYWlzIEludGVybmF0aW9uYWwgQWlycG9ydApLaGFya2l2IEludGVybmF0aW9uYWwgQWlycG9ydApIdW50c3ZpbGxlIEludGVybmF0aW9uYWwgQ2FybCBUIEpvbmVzIEZpZWxkCkNoaXRhLUthZGFsYSBBaXJwb3J0Ck1vdW50IElzYSBBaXJwb3J0CkphY2tzb24tTWVkZ2FyIFdpbGV5IEV2ZXJzIEludGVybmF0aW9uYWwgQWlycG9ydApYaXNodWFuZ2Jhbm5hIEdhc2EgQWlycG9ydApKaW5pbmcgUXVmdSBBaXJwb3J0CktvbWF0c3UgQWlycG9ydApLb3BpdG5hcmkgQWlycG9ydApOYWR6YWIgQWlycG9ydApDaGF1ZGhhcnkgQ2hhcmFuIFNpbmdoIEludGVybmF0aW9uYWwgQWlycG9ydApDYXNhIERlIENhbXBvIEludGVybmF0aW9uYWwgQWlycG9ydApMdW95YW5nIEFpcnBvcnQKTW9tYmFzYSBNb2kgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck15dGlsZW5lIEludGVybmF0aW9uYWwgQWlycG9ydApHZW5lcmFsIFJhZmFlbCBCdWVsbmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRpb3JpIEhhbWFuaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTml6aG5ldmFydG92c2sgQWlycG9ydApBbCBOYWphZiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTm91YWtjaG90dOKAk091bXRvdW5zeSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTmFtYW5nYW4gQWlycG9ydApMYSBUb250b3V0YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQW5nYWRzIEFpcnBvcnQKUG9pbnRlIE5vaXJlIEFpcnBvcnQKUGVzY2FyYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWt0aW9uIE5hdGlvbmFsIEFpcnBvcnQKUmFyb3RvbmdhIEludGVybmF0aW9uYWwgQWlycG9ydApSYWJhdC1TYWzDqSBBaXJwb3J0Ck11a2FsbGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJlbm5lcy1TYWludC1KYWNxdWVzIEFpcnBvcnQKUm9hbm9rZeKAk0JsYWNrc2J1cmcgUmVnaW9uYWwgQWlycG9ydApTb3V0aCBCZW5kIFJlZ2lvbmFsIEFpcnBvcnQKU2V5Y2hlbGxlcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU3ByaW5nZmllbGQgQnJhbnNvbiBOYXRpb25hbCBBaXJwb3J0ClNpYWxrb3QgQWlycG9ydApBY2htYWQgWWFuaSBBaXJwb3J0Ck1hbGFibyBBaXJwb3J0ClRh4oCZaWYgUmVnaW9uYWwgQWlycG9ydApUZW4uIENlbC4gQXZpYWRvciBDw6lzYXIgQm9tYm9uYXRvIEFpcnBvcnQKWXV6aG5vLVNha2hhbGluc2sgQWlycG9ydApWYXJuYSBBaXJwb3J0CkdlbmVyYWwgSGVyaWJlcnRvIEphcmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkV1cmljbyBkZSBBZ3VpYXIgU2FsbGVzIEFpcnBvcnQKTmFucGluZyBXdXlpc2hhbiBBaXJwb3J0ClhpYW5neWFuZyBMaXVqaSBBaXJwb3J0ClJlZ2luYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmVkIExha2UgQWlycG9ydApTYXNrYXRvb24gSm9obiBHLiBEaWVmZW5iYWtlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWJlaWQgQW1hbmkgS2FydW1lIEludGVybmF0aW9uYWwgQWlycG9ydApBYXJodXMgQWlycG9ydApHdXN0YXZvIFJvamFzIFBpbmlsbGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNhbnRhIE1hcmlhIEFpcnBvcnQKS2luZyBTYWxtb24gQWlycG9ydApBbHRhIEFpcnBvcnQKQW5pYWsgQWlycG9ydApBbGljZSBTcHJpbmdzIEFpcnBvcnQKQXNoZXZpbGxlIFJlZ2lvbmFsIEFpcnBvcnQKTC5GLiBXYWRlIEludGVybmF0aW9uYWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJyb29tZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2VudHJhbCBJbGxpbm9pcyBSZWdpb25hbCBBaXJwb3J0IGF0IEJsb29taW5ndG9uLU5vcm1hbApKYXJkaW5lcyBEZWwgUmV5IEFpcnBvcnQKQ2hhbmdkZSBBaXJwb3J0CkxvdmVsbCBGaWVsZApDb21pc28gQWlycG9ydApDb25ha3J5IEludGVybmF0aW9uYWwgQWlycG9ydApEaW9zZGFkbyBNYWNhcGFnYWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJhZmFlbCBOdcOxZXogSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJvYmluIEhvb2QgRG9uY2FzdGVyIFNoZWZmaWVsZCBBaXJwb3J0CkVyY2FuIEludGVybmF0aW9uYWwgQWlycG9ydApFbnJpcXVlIE9sYXlhIEhlcnJlcmEgQWlycG9ydApLZXkgV2VzdCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmlzaG9wIEludGVybmF0aW9uYWwgQWlycG9ydApTaXIgU2VyZXRzZSBLaGFtYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUG9pbnQgU2FsaW5lcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR29kdGhhYWIgLyBOdXVrIEFpcnBvcnQKRWVsZGUgQWlycG9ydApFZ2FsIEludGVybmF0aW9uYWwgQWlycG9ydApLaGFudHkgTWFuc2l5c2sgQWlycG9ydApIYXRheSBBaXJwb3J0Cklsb2lsbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU3VsYXltYW5peWFoIEludGVybmF0aW9uYWwgQWlycG9ydApKYWlwdXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkppbmdkZXpoZW4gQWlycG9ydApKdWJhIEludGVybmF0aW9uYWwgQWlycG9ydApNYWxsYW0gQW1pbnUgSW50ZXJuYXRpb25hbCBBaXJwb3J0Cktpc2ggSW50ZXJuYXRpb25hbCBBaXJwb3J0CkthbGlibyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2FsYW1hdGEgQWlycG9ydApLcmlzdGlhbnNhbmQgQWlycG9ydApMdWJib2NrIFByZXN0b24gU21pdGggSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckxpw6hnZSBBaXJwb3J0CkxpbnogSMO2cnNjaGluZyBBaXJwb3J0CkxhIFJvY2hlbGxlLcOObGUgZGUgUsOpIEFpcnBvcnQKSm/Do28gQ29ycmVhIGRhIFJvY2hhIEFpcnBvcnQKTGEgQ2hpbml0YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFuZGFsYXkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVsIFBsdW1lcmlsbG8gQWlycG9ydApBdWd1c3RvIEMuIFNhbmRpbm8gKE1hbmFndWEpIEludGVybmF0aW9uYWwgQWlycG9ydApSZWdpb25hbCBkZSBNYXJpbmfDoSAtIFPDrWx2aW8gTmFuZSBKdW5pb3IgQWlycG9ydApBZGVuIEFkZGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxpY2VuY2lhZG8gTWFudWVsIENyZXNjZW5jaW8gUmVqb24gSW50IEFpcnBvcnQKTXVsdGFuIEludGVybmF0aW9uYWwgQWlycG9ydApNYXRzdXlhbWEgQWlycG9ydApEci4gQmFiYXNhaGViIEFtYmVka2FyIEludGVybmF0aW9uYWwgQWlycG9ydApOb3J3aWNoIEludGVybmF0aW9uYWwgQWlycG9ydApPa2F5YW1hIEFpcnBvcnQKUGFkZXJib3JuIExpcHBzdGFkdCBBaXJwb3J0ClN1bHRhbiBNYWhtdWQgQmFkYXJ1ZGRpbiBJSSBBaXJwb3J0ClRyaSBDaXRpZXMgQWlycG9ydApTYXJkYXItZS1KYW5nYWwgQWlycG9ydApSaWpla2EgQWlycG9ydApTYWxla2hhcmQgQWlycG9ydApNYXJlY2hhbCBDdW5oYSBNYWNoYWRvIEludGVybmF0aW9uYWwgQWlycG9ydApTYW1vcyBBaXJwb3J0CkNpYmFvIEludGVybmF0aW9uYWwgQWlycG9ydApMYWplcyBBaXJwb3J0ClRvbmdsaWFvIEFpcnBvcnQKUXVldHRhIEludGVybmF0aW9uYWwgQWlycG9ydApLb2JlIEFpcnBvcnQKVmFkc8O4IEFpcnBvcnQKQ2FybG9zIFJvdmlyb3NhIFDDqXJleiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVmlzaGFraGFwYXRuYW0gQWlycG9ydApXYW54aWFuIEFpcnBvcnQKS3V1amp1YXJhcGlrIEFpcnBvcnQKUHJpbmNlIEFiZHVsbW9oc2luIEJpbiBBYmR1bGF6aXogQWlycG9ydApQcmluY2UgR2VvcmdlIEFpcnBvcnQKVmljdG9yaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClphcmFnb3phIEFpciBCYXNlClJhYmFoIEJpdGF0IEFpcnBvcnQKSmVzw7pzIFRlcsOhbiBQYXJlZG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5hbXB1bGEgQWlycG9ydApBbnFpbmcgVGlhbnpodXNoYW4gQWlycG9ydApBc3RyYWtoYW4gQWlycG9ydApBcHBsZXRvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmVyYmVyYSBBaXJwb3J0ClN5YW1zdWRpbiBOb29yIEFpcnBvcnQKQmlqaWUgRmVpeGlvbmcgQWlycG9ydApCYW5qdWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJvcmEgQm9yYSBBaXJwb3J0ClNhbiBDYXJsb3MgRGUgQmFyaWxvY2hlIEFpcnBvcnQKV2lsZXkgUG9zdCBXaWxsIFJvZ2VycyBNZW1vcmlhbCBBaXJwb3J0CkJhc3JhaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2FsbGF0aW4gRmllbGQKSm9yZ2UgV2lsc3Rlcm1hbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hlcmVwb3ZldHMgQWlycG9ydApDb2ltYmF0b3JlIEludGVybmF0aW9uYWwgQWlycG9ydApCYWNoaWd1YWxhdG8gRmVkZXJhbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGF0b25nIEFpcnBvcnQKS2VmYWxsaW5pYSBBaXJwb3J0CkhhcnN0YWQvTmFydmlrIEFpcnBvcnQsIEV2ZW5lcwpMdWJ1bWJhc2hpIEludGVybmF0aW9uYWwgQWlycG9ydApDaGVkZGkgSmFnYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdyZWF0IEZhbGxzIEludGVybmF0aW9uYWwgQWlycG9ydApBdHlyYXUgQWlycG9ydApXZXN0ZXJsYW5kIFN5bHQgQWlycG9ydApQcmluY2UgU2FpZCBJYnJhaGltIEludGVybmF0aW9uYWwgQWlycG9ydApWYWxsZXkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Clpob3VzaGFuIEFpcnBvcnQKSHVhbmd5YW4gTHVxaWFvIEFpcnBvcnQKSWHFn2kgQWlycG9ydApDYXRhcmF0YXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJhaGlhIC0gSm9yZ2UgQW1hZG8gQWlycG9ydApOZXcgSXNoaWdha2kgQWlycG9ydApKaWFtdXNpIEFpcnBvcnQKU3VsdGFuIElzbWFpbCBQZXRyYSBBaXJwb3J0Ck1peWF6YWtpIEFpcnBvcnQKS3Jpc3RpYW5zdW5kIEFpcnBvcnQgKEt2ZXJuYmVyZ2V0KQpLZXRjaGlrYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdvbG9zb24gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdvdmVybmFkb3IgSm9zw6kgUmljaGEgQWlycG9ydApMaWxvbmd3ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTHVhbmcgUGhhYmFuZyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTHV4b3IgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1pZGxhbmQgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hZGFuZyBBaXJwb3J0Clp1bWJpIGRvcyBQYWxtYXJlcyBBaXJwb3J0ClJvZ3VlIFZhbGxleSBJbnRlcm5hdGlvbmFsIE1lZGZvcmQgQWlycG9ydApHZW5lcmFsIEZyYW5jaXNjbyBKLiBNdWppY2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1pc3NvdWxhIEludGVybmF0aW9uYWwgQWlycG9ydApCZWdpc2hldm8gQWlycG9ydApTaW1vbiBNd2Fuc2EgS2Fwd2Vwd2UgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5hbnlhbmcgSmlhbmd5aW5nIEFpcnBvcnQKTmFkeW0gQWlycG9ydApKb2hhbiBBZG9sZiBQZW5nZWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1bHRhbiBTeWFyaWYgS2FzaW0gSWkgKFNpbXBhbmcgVGlnYSkgQWlycG9ydApUb2t1YSBBaXJwb3J0ClJhcGlkIENpdHkgUmVnaW9uYWwgQWlycG9ydApBbG1pcmFudGUgTWFyY28gQW5kcmVzIFphciBBaXJwb3J0ClJvYmVydHMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJhaXB1ciBBaXJwb3J0Ckd1c3RhZiBJSUkgQWlycG9ydApBbnRvbmlvIE1hY2VvIEludGVybmF0aW9uYWwgQWlycG9ydApLYW5nZXJsdXNzdWFxIEFpcnBvcnQKR2VvcmdlIEYuIEwuIENoYXJsZXMgQWlycG9ydApMYSBQYWxtYSBBaXJwb3J0ClN6Y3plY2luLUdvbGVuacOzdyAiU29saWRhcm5vxZvEhyIgQWlycG9ydApUZW5pZW50ZSBBdi4gSm9yZ2UgSGVucmljaCBBcmF1eiBBaXJwb3J0ClR1cmt1IEFpcnBvcnQKVGFsbGFoYXNzZWUgUmVnaW9uYWwgQWlycG9ydApUYWJ1ayBBaXJwb3J0ClRyYWJ6b24gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClVyZ2VuY2ggQWlycG9ydApZdWxpbiBZdXlhbmcgQWlycG9ydApXZWlmYW5nIEFpcnBvcnQKWWliaW4gQ2FpYmEgQWlycG9ydApJbnV2aWsgTWlrZSBadWJrbyBBaXJwb3J0CkZvcnQgTWNNdXJyYXkgQWlycG9ydApHcmVhdGVyIE1vbmN0b24gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClphaGVkYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Clp3ZWlicsO8Y2tlbiBBaXJwb3J0Ck5hbnR1Y2tldCBNZW1vcmlhbCBBaXJwb3J0ClJpY2sgSHVzYmFuZCBBbWFyaWxsbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQW5kcsOpcyBTYWJlbGxhIEfDoWx2ZXogSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRhbGFnaSBBaXJwb3J0ClNyaSBHdXJ1IFJhbSBEYXNzIEplZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKV2lsa2VzIEJhcnJlIFNjcmFudG9uIEludGVybmF0aW9uYWwgQWlycG9ydApUb3VhdCBDaGVpa2ggU2lkaSBNb2hhbWVkIEJlbGtlYmlyIEFpcnBvcnQKRXJuZXN0byBDb3J0aXNzb3ogSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJpanUgUGF0bmFpayBBaXJwb3J0CkJlaXJhIEFpcnBvcnQKQmFuZ29yIEludGVybmF0aW9uYWwgQWlycG9ydApHZW5lcmFsIEpvc8OpIEFudG9uaW8gQW56b2F0ZWd1aSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQnLDuG5uw7h5c3VuZCBBaXJwb3J0CkZsYW1pbmdvIEludGVybmF0aW9uYWwgQWlycG9ydApQb3J0byBTZWd1cm8gQWlycG9ydApDYW5iZXJyYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2xlcm1vbnQtRmVycmFuZCBBdXZlcmduZSBBaXJwb3J0CkNoYXJsb3R0ZXN2aWxsZSBBbGJlbWFybGUgQWlycG9ydApBYnJhaGFtIEdvbnrDoWxleiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2VuZXJhbCBFLiBNb3Njb25pIEFpcnBvcnQKRG9uZ3lpbmcgU2hlbmdsaSBBaXJwb3J0CkVyZnVydCBBaXJwb3J0CkZlcmdhbmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVkd2FyZCBHLiBQaXRrYSBTciBBaXJwb3J0CkV4dW1hIEludGVybmF0aW9uYWwgQWlycG9ydApHcmFuZCBKdW5jdGlvbiBSZWdpb25hbCBBaXJwb3J0CkdhemlwYcWfYSBBaXJwb3J0CkhhbmRhbiBBaXJwb3J0Ckhha29kYXRlIEFpcnBvcnQKT3VlZCBJcmFyYSBBaXJwb3J0CkhhbWkgQWlycG9ydApNYXR0YWxhIFJhamFwYWtzYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGV2aSBBaGlseWFiYWkgSG9sa2FyIEFpcnBvcnQKTmV3IENhc3RsZSBBaXJwb3J0CklubnNicnVjayBBaXJwb3J0ClFpYW5qaWFuZyBXdWxpbmdzaGFuIEFpcnBvcnQKUHJlc2lkZW50ZSBDYXN0cm8gUGludG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CktyYWJpIEFpcnBvcnQKU2FyeS1BcmthIEFpcnBvcnQKS2VycnkgQWlycG9ydApLaXJrZW5lcyBBaXJwb3J0IChIw7h5YnVrdG1vZW4pCkt1bWFtb3RvIEFpcnBvcnQKRWwgVGFyaSBBaXJwb3J0CkthcnJhdGhhIEFpcnBvcnQKQ2FwaXRhbCBDaXR5IEFpcnBvcnQKTWFudWVsIE3DoXJxdWV6IGRlIExlw7NuIEludGVybmF0aW9uYWwgQWlycG9ydApBIENvcnXDsWEgQWlycG9ydApMYXIgQWlycG9ydApMdWJsaW4gQWlycG9ydApNdWRhbmppYW5nIEhhaWxhbmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1laGFtbiBBaXJwb3J0Ckxlb25hcmQgTSBUaG9tcHNvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWlybnkgQWlycG9ydApNb2xkZSBBaXJwb3J0Ck1vbnRlcmV5IFBlbmluc3VsYSBBaXJwb3J0Ck1hdW4gQWlycG9ydApOYW5jaG9uZyBBaXJwb3J0ClZhbmNlIFcuIEFtb3J5IEludGVybmF0aW9uYWwgQWlycG9ydApOYWdveWEgQWlycG9ydApBaW4gZWwgQmVpZGEgQWlycG9ydApNYXJjb3MgQS4gR2VsYWJlcnQgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckhlcm1hbm9zIFNlcmTDoW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvcnQgSGVkbGFuZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSXNrYW5kYXIgQWlycG9ydApQZW1iYSBBaXJwb3J0CkdlbmVyYWwgTWFudWVsIENhcmxvcyBQaWFyIEludGVybmF0aW9uYWwgQWlycG9ydApSb2JlcnRzIEZpZWxkClJhbmdpcm9hIEFpcnBvcnQKUGlsb3RvIENpdmlsIE4uIEZlcm7DoW5kZXogQWlycG9ydApCYWJlbHRodWFwIEFpcnBvcnQKU2FudGEgQmFyYmFyYSBNdW5pY2lwYWwgQWlycG9ydApTaWJ1IEFpcnBvcnQKU3lrdHl2a2FyIEFpcnBvcnQKUHJvZi4gRXJpYmVsdG8gTWFub2VsIFJlaW5vIFN0YXRlIEFpcnBvcnQKUm9iZXJ0IEwuIEJyYWRzaGF3IEludGVybmF0aW9uYWwgQWlycG9ydApTYW1hcmthbmQgQWlycG9ydApTYWxhbGFoIEFpcnBvcnQKUG9uY2lhbm8gQXJyaWFnYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWJlbCBTYW50YW1hcmlhIEFpcnBvcnQKRG9taW5pcXVlIEVkd2FyZCBPc29rIEFpcnBvcnQKU2FyYXNvdGEgQnJhZGVudG9uIEludGVybmF0aW9uYWwgQWlycG9ydApNYWVzdHJvIFdpbHNvbiBGb25zZWNhIEFpcnBvcnQKU2hlaWtoIHVsIEFsYW0gQWlycG9ydApUYSdpenogSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRha2FtYXRzdSBBaXJwb3J0CkNoaW5nb3ppIEFpcnBvcnQKU2VuYWRvciBQZXRyw7RuaW8gUG9ydGVsYSBBaXJwb3J0ClRpdmF0IEFpcnBvcnQKVG9hbWFzaW5hIEFpcnBvcnQKVG95YW1hIEFpcnBvcnQKRnJhbmNpc2NvIFNhcmFiaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClR1cmJhdCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVW1lw6UgQWlycG9ydApBcnR1cm8gTWljaGVsZW5hIEludGVybmF0aW9uYWwgQWlycG9ydApMYWwgQmFoYWR1ciBTaGFzdHJpIEFpcnBvcnQKVm9yb25lemggSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5naml2YSBQZXJlaXJhIEFpcnBvcnQKU8OjbyBQZWRybyBBaXJwb3J0ClbDpHhqw7YgS3Jvbm9iZXJnIEFpcnBvcnQKTWlobyBZb25hZ28gQWlycG9ydApXYXNrYWdhbmlzaCBBaXJwb3J0CllhbmppIENoYW95YW5nY2h1YW4gQWlycG9ydApQaWthbmdpa3VtIEFpcnBvcnQKU3VkYnVyeSBBaXJwb3J0ClRob21wc29uIEFpcnBvcnQKVGltbWlucy9WaWN0b3IgTS4gUG93ZXIKTW9udCBKb2xpIEFpcnBvcnQKS29uYXJhayBBaXJwb3J0ClF1ZWVuc3Rvd24gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdlbmVyYWwgSnVhbiBOIEFsdmFyZXogSW50ZXJuYXRpb25hbCBBaXJwb3J0Clhpbmd5aSBBaXJwb3J0CkFvbW9yaSBBaXJwb3J0CkZhbGVvbG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJvZHLDrWd1ZXogQmFsbMOzbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2F5c2VyaSBFcmtpbGV0IEFpcnBvcnQKQXNzaXV0IEludGVybmF0aW9uYWwgQWlycG9ydApBa2l0YSBBaXJwb3J0ClNoYWhpZCBTYWRvb2doaSBBaXJwb3J0ClNhbWFuw6EgRWwgQ2F0ZXkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1lYWRvd3MgRmllbGQKQmlzbWFyY2sgTXVuaWNpcGFsIEFpcnBvcnQKQsOldHNmam9yZCBBaXJwb3J0CkNoaWxla2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0CklnbmF0eWV2byBBaXJwb3J0CkJpbnR1bHUgQWlycG9ydApCYXR1bWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJyaXZlIFNvdWlsbGFjIEFpcnBvcnQKQmVybGV2w6VnIEFpcnBvcnQKQ3VuZW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFsZWphbmRybyBWZWxhc2NvIEFzdGV0ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGFjaHVhbiBBaXJwb3J0CkFycmFjaGFydCBBaXJwb3J0CkRpcWluZyBBaXJwb3J0Ck1hcmluYSBEaSBDYW1wbyBBaXJwb3J0Ck5vcnRod2VzdCBGbG9yaWRhIEJlYWNoZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNlZ2UgQWlycG9ydApUZXJyYW5jZSBCLiBMZXR0c29tZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRWxtaXJhIENvcm5pbmcgUmVnaW9uYWwgQWlycG9ydApNZXR6LU5hbmN5LUxvcnJhaW5lIEFpcnBvcnQKR2xhY2llciBQYXJrIEludGVybmF0aW9uYWwgQWlycG9ydApGbG9yw7ggQWlycG9ydApHb3JnYW4gQWlycG9ydApHcmFuZCBGb3JrcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2licmFsdGFyIEFpcnBvcnQKR2FpbmVzdmlsbGUgUmVnaW9uYWwgQWlycG9ydApGZWRlcmljbyBHYXJjaWEgTG9yY2EgQWlycG9ydApOdXNhdHVwZSBBaXJwb3J0CkdhemlhbnRlcCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGEnaWwgQWlycG9ydApIZXJpbmdzZG9yZiBBaXJwb3J0CkhhdCBZYWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhlbGVuYSBSZWdpb25hbCBBaXJwb3J0ClNvaGFnIEludGVybmF0aW9uYWwgQWlycG9ydApIb3J0YSBBaXJwb3J0Ckh1c2xpYSBBaXJwb3J0Ck5pYWdhcmEgRmFsbHMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckh5YWt1cmkgQWlycG9ydApXaWxtaW5ndG9uIEludGVybmF0aW9uYWwgQWlycG9ydApJbXBoYWwgQWlycG9ydApQcmVmZWl0byBSZW5hdG8gTW9yZWlyYSBBaXJwb3J0CkRpZWdvIEFyYWNlbmEgQWlycG9ydApCYWdkb2dyYSBBaXJwb3J0CklsdWxpc3NhdCBBaXJwb3J0Ck9ybGFuZG8gQmV6ZXJyYSBkZSBNZW5lemVzIEFpcnBvcnQKQ2hpb3MgSXNsYW5kIE5hdGlvbmFsIEFpcnBvcnQKSml1aHVhc2hhbiBBaXJwb3J0CkppdXpoYWkgSHVhbmdsb25nIEFpcnBvcnQKS29ybGEgQWlycG9ydApBbGV4YW5kZXIgdGhlIEdyZWF0IEludGVybmF0aW9uYWwgQWlycG9ydApHYW5qYSBBaXJwb3J0ClRhcmJlcy1Mb3VyZGVzLVB5csOpbsOpZXMgQWlycG9ydApDaXR5IG9mIERlcnJ5IEFpcnBvcnQKTGFuZ2thd2kgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckx1bGXDpSBBaXJwb3J0ClZhbGxlIGRlbCBGdWVydGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1bWJ1cmdoIEFpcnBvcnQKTGF1bmNlc3RvbiBBaXJwb3J0CkxpdmluZ3N0b25lIEFpcnBvcnQKTW9tb3RlIEFpcnBvcnQKTWMgQWxsZW4gTWlsbGVyIEludGVybmF0aW9uYWwgQWlycG9ydApNb3Nqw7hlbiBBaXJwb3J0IChLasOmcnN0YWQpClJlbmRhbmkgQWlycG9ydApNYWNrYXkgQWlycG9ydApNdXJtYW5zayBBaXJwb3J0Ck1vYmlsZSBSZWdpb25hbCBBaXJwb3J0Ck1vIGkgUmFuYSBBaXJwb3J0LCBSw7hzc3ZvbGwKTXVuZGEgQWlycG9ydApNYXJ1ZGkgQWlycG9ydApNdWFuIEludGVybmF0aW9uYWwgQWlycG9ydApNZWl4aWFuIEFpcnBvcnQKTm95YWJyc2sgQWlycG9ydApOZXdxdWF5IENvcm53YWxsIEFpcnBvcnQKTmV3Y2FzdGxlIEFpcnBvcnQKTm9yc3VwIEFpcnBvcnQKTWluaXN0cm8gVmljdG9yIEtvbmRlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKWG94b2NvdGzDoW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9pdGEgQWlycG9ydApTb3ZldHNraXkgQWlycG9ydApPc3ZhbGRvIFZpZWlyYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTG9rIE5heWFrIEpheWFwcmFrYXNoIEFpcnBvcnQKUGxhdHRzYnVyZ2ggSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBhcm8gQWlycG9ydApCb2xzaG95ZSBTYXZpbm8gQWlycG9ydApQZXJ1Z2lhIFNhbiBGcmFuY2VzY28gZCdBc3Npc2kg4oCTIFVtYnJpYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUGVycGlnbmFuLVJpdmVzYWx0ZXMgKExsYWJhbsOocmUpIEFpcnBvcnQKUGVyc2lhbiBHdWxmIEludGVybmF0aW9uYWwgQWlycG9ydApOZXdwb3J0IE5ld3MgV2lsbGlhbXNidXJnIEludGVybmF0aW9uYWwgQWlycG9ydApQb2l0aWVycy1CaWFyZCBBaXJwb3J0ClBha3NlIEludGVybmF0aW9uYWwgQWlycG9ydApFbCBUZXB1YWwgQWlycG9ydApQYWxtZXJzdG9uIE5vcnRoIEFpcnBvcnQKU2VuYWRvciBOaWxvIENvZWxobyBBaXJwb3J0ClB1ZXJ0byBQcmluY2VzYSBBaXJwb3J0ClBkdGUuIENhcmxvcyBJYmHDsWV6IGRlbCBDYW1wbyBBaXJwb3J0ClF1ZXLDqXRhcm8gSW50ZXJjb250aW5lbnRhbCBBaXJwb3J0Ck9yZW5idXJnIENlbnRyYWwgQWlycG9ydApHZW5lcmFsIEx1Y2lvIEJsYW5jbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hpY2FnbyBSb2NrZm9yZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmFpYXRlYSBBaXJwb3J0ClJvc3RvY2stTGFhZ2UgQWlycG9ydApJc2xhcyBNYWx2aW5hcyBBaXJwb3J0CkNhZ2F5YW4gRGUgT3JvIEFpcnBvcnQKU2FyYXRvdiBDZW50cmFsIEFpcnBvcnQKRGVhZGhvcnNlIEFpcnBvcnQKU2hyZXZlcG9ydCBSZWdpb25hbCBBaXJwb3J0ClNpbWZlcm9wb2wgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1a2t1ciBBaXJwb3J0ClNhbmRuZXNzasO4ZW4gQWlycG9ydCAoU3Rva2thKQpIZW5yeSBFIFJvaGxzZW4gQWlycG9ydApBcmd5bGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN0ZXdhcnQgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN0b3Jub3dheSBBaXJwb3J0ClRvYmFnby1Dcm93biBQb2ludCBBaXJwb3J0ClRhbm5hIEFpcnBvcnQKR2VuZXJhbCBGcmFuY2lzY28gSmF2aWVyIE1pbmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRvbmdyZW4gRmVuZ2h1YW5nIEFpcnBvcnQKVGVmw6kgQWlycG9ydApBbmdlbCBBbGJpbm8gQ29yem8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNhcGl0YW4gT3JpZWwgTGVhIFBsYXphIEFpcnBvcnQKQWd1ZW5hciDigJMgSGFkaiBCZXkgQWtoYW1vayBBaXJwb3J0Ckp1d2F0YSBBaXJwb3J0ClRvdXJzLVZhbC1kZS1Mb2lyZSBBaXJwb3J0ClRhd2F1IEFpcnBvcnQKTmFyc2Fyc3VhcSBBaXJwb3J0ClVzdC1LYW1lbm5vZ29yc2sgQWlycG9ydApVbmFsYWtsZWV0IEFpcnBvcnQKVmljdG9yaWEgRmFsbHMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClZpZ28gQWlycG9ydApWaW5oIEFpcnBvcnQKTmVhIEFuY2hpYWxvcyBBaXJwb3J0CkRlc3Rpbi1GdCBXYWx0b24gQmVhY2ggQWlycG9ydApXYWppciBBaXJwb3J0CkNGQiBCYWdvdHZpbGxlCkRlZXIgTGFrZSBBaXJwb3J0CkJpZyBUcm91dCBMYWtlIEFpcnBvcnQKQm9uYXZlbnR1cmUgQWlycG9ydApWYWwtZCdPciBBaXJwb3J0CkZvcnQgU3QgSm9obiBBaXJwb3J0CkxvbmRvbiBBaXJwb3J0CldoaXRlaG9yc2UgLyBFcmlrIE5pZWxzZW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdlbmVyYWwgTGVvYmFyZG8gQy4gUnVpeiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSXh0YXBhIFppaHVhdGFuZWpvIEludGVybmF0aW9uYWwgQWlycG9ydApTYW5keSBMYWtlIEFpcnBvcnQKQWJha2FuIEFpcnBvcnQKQWt0b2JlIEFpcnBvcnQKQW5kw7h5YSBBaXJwb3J0CkthcnBhdGhvcyBBaXJwb3J0CkNoYWNhbGx1dGEgQWlycG9ydApIaXZhIE9hLUF0dW9uYSBBaXJwb3J0CkNsYXl0b24gSiBMbG95ZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2FsYW1hem9vIEJhdHRsZSBDcmVlayBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmFjb2xvZC1TaWxheSBBaXJwb3J0CkJhbmd1aSBNJ1Bva28gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJ1a2hhcmEgQWlycG9ydApCcm9rZW4gSGlsbCBBaXJwb3J0CkJhaGF3YWxwdXIgQWlycG9ydApTb3VtbWFtIEFpcnBvcnQKQnVqdW1idXJhIEludGVybmF0aW9uYWwgQWlycG9ydApCcmFuc29uIEFpcnBvcnQKQmF0bmEgQWlycG9ydApCdW9uIE1hIFRodW90IEFpcnBvcnQKUmFmYWVsIEhlcm5hbmRleiBBaXJwb3J0CkJyYXRzayBBaXJwb3J0CkJhdG9uIFJvdWdlIE1ldHJvcG9saXRhbiBBaXJwb3J0CkJ1c2hlaHIgQWlycG9ydApDYXllbm5lLVJvY2hhbWJlYXUgQWlycG9ydApDYXJyaWVsIFN1ciBBaXJwb3J0CkNyYWlnIENvdmUgQWlycG9ydApDb2xkIEJheSBBaXJwb3J0CkNpdWRhZCBPYnJlZ8OzbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2Flbi1DYXJwaXF1ZXQgQWlycG9ydApFbCBMb2EgQWlycG9ydApDaGVvbmdqdSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQvQ2hlb25nanUgQWlyIEJhc2UgKEstNTkvRy01MTMpCkNhcmFqw6FzIEFpcnBvcnQKQ29ycHVzIENocmlzdGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoYXJsZXZpbGxlIEFpcnBvcnQKQ2FtIFJhbmggQWlycG9ydApWaWxvIEFjdcOxYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2VuZXJhbCBHdWFkYWx1cGUgVmljdG9yaWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRpYnJ1Z2FyaCBBaXJwb3J0CkRpeWFyYmFraXIgQWlycG9ydApEdWx1dGggSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRhbGkgQWlycG9ydApUYXJheiBBaXJwb3J0CkR1bmh1YW5nIEFpcnBvcnQKRHVuZWRpbiBBaXJwb3J0ClNhaW50LcOJdGllbm5lLUJvdXRow6lvbiBBaXJwb3J0Ck5vcnRoIEVsZXV0aGVyYSBBaXJwb3J0CkJlbiBTY2hvZW1hbiBBaXJwb3J0CllhbidhbiBFcnNoaWxpcHUgQWlycG9ydApCcmlnYWRpZXIgQW50b25pbyBQYXJvZGkgQWlycG9ydApFdmFuc3ZpbGxlIFJlZ2lvbmFsIEFpcnBvcnQKQmVsb3lhcnNraXkgQWlycG9ydApFbGF6xLHEnyBBaXJwb3J0ClZhZ2FyIEFpcnBvcnQKRmF5ZXR0ZXZpbGxlIFJlZ2lvbmFsIEdyYW5uaXMgRmllbGQKRmFrZmFrIEFpcnBvcnQKRmxvcmVzIEFpcnBvcnQKTsOubWVzLUFybGVzLUNhbWFyZ3VlIEFpcnBvcnQKUHlvbmd5YW5nIFN1bmFuIEludGVybmF0aW9uYWwgQWlycG9ydApGb3J0IFl1a29uIEFpcnBvcnQKU29rb2wgQWlycG9ydApHw6RsbGl2YXJlIEFpcnBvcnQKTm91bcOpcmF0IC0gTW91ZmRpIFpha2FyaWEgQWlycG9ydApKaXphbiBSZWdpb25hbCBBaXJwb3J0Ckdvcm9rYSBBaXJwb3J0CkdhbGNhaW8gQWlycG9ydArFnmFubMSxdXJmYSBHQVAgQWlycG9ydApHb21hIEludGVybmF0aW9uYWwgQWlycG9ydApHdWxmcG9ydCBCaWxveGkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkF1c3RpbiBTdHJhdWJlbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2F5dW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckd1YW5neXVhbiBBaXJwb3J0CkhhbG1zdGFkIEFpcnBvcnQKSGVyYXQgQWlycG9ydApIZWhvIEFpcnBvcnQKVWxhbmhvdCBBaXJwb3J0CkhhbWlsdG9uIEludGVybmF0aW9uYWwgQWlycG9ydApIYW5hbWFraSBBaXJwb3J0CkhvZGVpZGFoIEludGVybmF0aW9uYWwgQWlycG9ydArDmHJzdGEtVm9sZGEgQWlycG9ydCwgSG92ZGVuCkhhbWlsdG9uIElzbGFuZCBBaXJwb3J0ClRyaS1TdGF0ZS9NaWx0b24gSi4gRmVyZ3Vzb24gRmllbGQKSHVhaGluZS1GYXJlIEFpcnBvcnQKSHVhbGllbiBBaXJwb3J0Ckh1bWJlcnNpZGUgQWlycG9ydApJZGFobyBGYWxscyBSZWdpb25hbCBBaXJwb3J0CkNvcm9uZWwgRkFQIEZyYW5jaXNjbyBTZWNhZGEgVmlnbmV0dGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkphbW11IEFpcnBvcnQKQmlyc2EgTXVuZGEgQWlycG9ydApWaXIgU2F2YXJrYXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkppYXl1Z3VhbiBBaXJwb3J0CkppbmNodWFuIEFpcnBvcnQKSml1amlhbmcgTHVzaGFuIEFpcnBvcnQKUWFxb3J0b3EgSGVsaXBvcnQKTGF1cm8gQ2FybmVpcm8gZGUgTG95b2xhIEFpcnBvcnQKU2l0aWEgQWlycG9ydApKaXhpIFhpbmdrYWlodSBBaXJwb3J0CkthbmRhaGFyIEFpcnBvcnQKS2VybWFuIEFpcnBvcnQKS2FzaGdhciBBaXJwb3J0CktpdGhpcmEgQWlycG9ydApLb3l1ayBBbGZyZWQgQWRhbXMgQWlycG9ydApLbGFnZW5mdXJ0IEFpcnBvcnQKS2lubWVuIEFpcnBvcnQKS2/FoWljZSBBaXJwb3J0CktveXVrdWsgQWlycG9ydApLenlsLU9yZGEgU291dGh3ZXN0IEFpcnBvcnQKTMO8YmVjayBCbGFua2Vuc2VlIEFpcnBvcnQKTGFsaWJlbGxhIEFpcnBvcnQKTG9uZ3JlYWNoIEFpcnBvcnQKTGEgRmxvcmlkYSBBaXJwb3J0Ck1hbmdzaGkgQWlycG9ydApMZXdpc3RvbiBOZXogUGVyY2UgQ291bnR5IEFpcnBvcnQKTGltbm9zIEFpcnBvcnQKTWFyc2hhbGwgSXNsYW5kcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTUJTIEludGVybmF0aW9uYWwgQWlycG9ydApNY0dyYXRoIEFpcnBvcnQKVXl0YXNoIEFpcnBvcnQKTWVsaWxsYSBBaXJwb3J0Ck1pbm90IEludGVybmF0aW9uYWwgQWlycG9ydApNb29yZWEgQWlycG9ydApNaWxkdXJhIEFpcnBvcnQKTWFyZGluIEFpcnBvcnQKS3J1Z2VyIE1wdW1hbGFuZ2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck11c2tyYXQgRGFtIEFpcnBvcnQKTWFydGhhJ3MgVmluZXlhcmQgQWlycG9ydApNd2FuemEgQWlycG9ydApNYWt1bmcgQWlycG9ydApNYXphciBJIFNoYXJpZiBBaXJwb3J0Ck11bHUgQWlycG9ydApDaGFuZ2JhaXNoYW4gQWlycG9ydApRaXFpaGFyIFNhbmppYXppIEFpcnBvcnQKTnVrdSBIaXZhIEFpcnBvcnQKRmFzY2VuZSBBaXJwb3J0Ck5vcnRoIFJvbmFsZHNheSBBaXJwb3J0Ck5lbHNvbiBBaXJwb3J0Ck9zaWplayBBaXJwb3J0Ck1hdGVjYcOxYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTGF1cm8gS3VydHogQWlycG9ydApQYW5na2FsIFBpbmFuZyAoRGVwYXRpIEFtaXIpIEFpcnBvcnQKWWVsaXpvdm8gQWlycG9ydApNdXRpYXJhIEFpcnBvcnQKUG9ydCBFbGl6YWJldGggQWlycG9ydApQYXJtYSBBaXJwb3J0ClN1cGFkaW8gQWlycG9ydApQYXUgUHlyw6luw6llcyBBaXJwb3J0CkdvdmVybmFkb3IgSm9yZ2UgVGVpeGVpcmEgZGUgT2xpdmVpcmEgQWlycG9ydApQb2x5YXJueSBBaXJwb3J0ClBvcnQgU3VkYW4gTmV3IEludGVybmF0aW9uYWwgQWlycG9ydApBaW4gQXJuYXQgQWlycG9ydApSb2Rlei1NYXJjaWxsYWMgQWlycG9ydApSZWdnaW8gQ2FsYWJyaWEgQWlycG9ydApSZXlramF2aWsgQWlycG9ydApCYXlhbm51ciBUaWFuaml0YWkgQWlycG9ydApNYXJzYSBBbGFtIEludGVybmF0aW9uYWwgQWlycG9ydApSdXNzaWFuIE1pc3Npb24gQWlycG9ydApVbml2ZXJzaXR5IFBhcmsgQWlycG9ydApTYWFyYnLDvGNrZW4gQWlycG9ydApTYW5kYWthbiBBaXJwb3J0ClN1bmRzdmFsbC1Iw6RybsO2c2FuZCBBaXJwb3J0ClNmYXggVGh5bmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNoYW5oYWlndWFuIEFpcnBvcnQKU3Rva21hcmtuZXMgU2thZ2VuIEFpcnBvcnQKTWFydGluIE1pZ3VlbCBEZSBHdWVtZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFkaSBTdW1hcm1vIFdpcnlva3VzdW1vIEFpcnBvcnQKU29nbmRhbCBBaXJwb3J0CkFicmFoYW0gTGluY29sbiBDYXBpdGFsIEFpcnBvcnQKSnVhbmEgQXp1cmR1eSBEZSBQYWRpbGxhIEFpcnBvcnQKRGFzaHQtZSBOYXogQWlycG9ydApDaGFybGVzIE0uIFNjaHVseiBTb25vbWEgQ291bnR5IEFpcnBvcnQKRGFlZ3UgQWlycG9ydApGdWEnYW1vdHUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRlbmdjaG9uZyBUdW9mZW5nIEFpcnBvcnQKU3VsdGFuIE1haG11ZCBBaXJwb3J0ClRyYW5zaWx2YW5pYSBUw6JyZ3UgTXVyZcWfIEludGVybmF0aW9uYWwgQWlycG9ydApUYWNoaWxlaWsgQWlycG9ydApLdWxvYiBBaXJwb3J0ClplbmF0YSDigJMgTWVzc2FsaSBFbCBIYWRqIEFpcnBvcnQKVG96ZXVyIE5lZnRhIEludGVybmF0aW9uYWwgQWlycG9ydApCb2dhc2hldm8gQWlycG9ydApUb2xlZG8gRXhwcmVzcyBBaXJwb3J0ClRyaS1DaXRpZXMgUmVnaW9uYWwgVE4vVkEgQWlycG9ydApUaXJ1Y2hpcmFwYWxseSBDaXZpbCBBaXJwb3J0IEFpcnBvcnQKVG9vd29vbWJhIEFpcnBvcnQKTcOhcmlvIGRlIEFsbWVpZGEgRnJhbmNvIEFpcnBvcnQKVWtodGEgQWlycG9ydApLaXVuZ2EgQWlycG9ydApNYWx2aW5hcyBBcmdlbnRpbmFzIEFpcnBvcnQKVWRvbiBUaGFuaSBBaXJwb3J0ClZhbiBGZXJpdCBNZWxlbiBBaXJwb3J0ClZpc2J5IEFpcnBvcnQKVml0w7NyaWEgZGEgQ29ucXVpc3RhIEFpcnBvcnQKVmFuZ3VhcmRpYSBBaXJwb3J0CldhbGVzIEFpcnBvcnQKTWFyb2FudHNldHJhIEFpcnBvcnQKV3VoYWkgQWlycG9ydApXZXdhayBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2VyYWZpbiBFbm9zcyBCZXJ0YXNvIEFpcnBvcnQKQmVhcnNraW4gTGFrZSBBaXJwb3J0ClNhdWx0IFN0ZSBNYXJpZSBBaXJwb3J0CldhcGVrZWthIEFpcnBvcnQKQmFpZSBDb21lYXUgQWlycG9ydApCYWtlciBMYWtlIEFpcnBvcnQKQ2FtYnJpZGdlIEJheSBBaXJwb3J0CkZyZWRlcmljdG9uIEFpcnBvcnQKRHJ5ZGVuIFJlZ2lvbmFsIEFpcnBvcnQKSm9obiBDLiBNdW5ybyBIYW1pbHRvbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTW9udHLDqWFsIC8gU2FpbnQtSHViZXJ0IEFpcnBvcnQKWWljaHVuIE1pbmd5dWVzaGFuIEFpcnBvcnQKU2NoZWZmZXJ2aWxsZSBBaXJwb3J0CkNoaXNhc2liaSBBaXJwb3J0CllvdW5nc3Rvd24gV2FycmVuIFJlZ2lvbmFsIEFpcnBvcnQKSW51a2p1YWsgQWlycG9ydApQdXZpcm5pdHVxIEFpcnBvcnQKQ29tb3ggQWlycG9ydApGb3J0IFNtaXRoIEFpcnBvcnQKTm9ybWFuIFdlbGxzIEFpcnBvcnQKQ2h1cmNoaWxsIEFpcnBvcnQKQ29yYWwgSGFyYm91ciBBaXJwb3J0ClphbWJvYW5nYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUGxheWEgRGUgT3JvIEludGVybmF0aW9uYWwgQWlycG9ydApTYW4gU2FsdmFkb3IgQWlycG9ydApPc21hbnkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFuYXBhIFZpdHlhemV2byBBaXJwb3J0CkFiYWRhbiBBaXJwb3J0CkFtYmxlciBBaXJwb3J0CkFsIEJhaGEgQWlycG9ydApDYWxpZm9ybmlhIFJlZHdvb2QgQ29hc3QtSHVtYm9sZHQgQ291bnR5IEFpcnBvcnQKS29kaWFrIEFpcnBvcnQKQmFpc2UgWW91amlhbmcgQWlycG9ydApBbGxha2FrZXQgQWlycG9ydApBbGV4YW5kcmlhIEludGVybmF0aW9uYWwgQWlycG9ydApTdWJvZmljaWFsIEF5IFNhbnRpYWdvIEdlcm1hbm8gQWlycG9ydApBZ3JhIEFpcnBvcnQKQXVndXN0YSBSZWdpb25hbCBBdCBCdXNoIEZpZWxkCkFoZSBBaXJwb3J0CkxlbmdwdWkgQWlycG9ydApBc2FoaWthd2EgQWlycG9ydApBbnRzaXJhYmF0byBBaXJwb3J0CkFzd2FuIEludGVybmF0aW9uYWwgQWlycG9ydApBbHRhbWlyYSBBaXJwb3J0CkF1cnVrdW4gQWlycG9ydApBcmFndWHDrW5hIEFpcnBvcnQKQW5zaHVuIEh1YW5nZ3Vvc2h1IEFpcnBvcnQKQXllcnMgUm9jayBDb25uZWxsYW4gQWlycG9ydApCYXRlZW4gQWlycG9ydApBbmRpemhhbiBBaXJwb3J0CkJhdG1hbiBBaXJwb3J0CkJhbG1hY2VkYSBBaXJwb3J0Ckthc2FuZSBBaXJwb3J0CkJvZWluZyBGaWVsZCBLaW5nIENvdW50eSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQnJhbSBGaXNjaGVyIEludGVybmF0aW9uYWwgQWlycG9ydApQYWxvbmVncm8gQWlycG9ydApHcmVhdGVyIEJpbmdoYW10b24vRWR3aW4gQSBMaW5rIGZpZWxkCldvb2Rib3VybmUgQWlycG9ydApCaXNoYSBBaXJwb3J0CkNvbWFuZGFudGUgRXNwb3JhIEFpcnBvcnQKUmFqYSBCaG9qIEludGVybmF0aW9uYWwgQWlycG9ydApCdWthdnUgS2F2dW11IEFpcnBvcnQKQmFsbGluYSBCeXJvbiBHYXRld2F5IEFpcnBvcnQKQmFuamEgTHVrYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQm9jYXMgRGVsIFRvcm8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJhcnF1aXNpbWV0byBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmlza3JhIEFpcnBvcnQKU3VsdGFuIElza2FuZGFyIE11ZGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJldHRsZXMgQWlycG9ydApCdWthIEFpcnBvcnQKSm9zaHVhIE1xYWJ1a28gTmtvbW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJ1bmlhIEFpcnBvcnQKV3lueWFyZCBBaXJwb3J0CkJ5ZGdvc3pjeiBJZ25hY3kgSmFuIFBhZGVyZXdza2kgQWlycG9ydApDYXNjYXZlbCBBaXJwb3J0CkJhcnRvbG9tZXUgTGlzYW5kcm8gQWlycG9ydApDaGlhbmcgUmFpIEludGVybmF0aW9uYWwgQWlycG9ydApDYWJvIEZyaW8gQWlycG9ydApDYXBpdMOhbiBBbsOtYmFsIEFyYWIgQWlycG9ydApOb3J0aCBDZW50cmFsIFdlc3QgVmlyZ2luaWEgQWlycG9ydApJZ25hY2lvIEFncmFtb250ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2xvbmN1cnJ5IEFpcnBvcnQKQ2hvaWJhbHNhbiBBaXJwb3J0CkNhc3Blci1OYXRyb25hIENvdW50eSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUHJlc2lkZW50ZSBKb8OjbyBTdWFzc3VuYSBBaXJwb3J0CkNhbWlsbyBEYXphIEludGVybmF0aW9uYWwgQWlycG9ydApDb2VuIEFpcnBvcnQKQ2VudHJhbCBXaXNjb25zaW4gQWlycG9ydApIdWdvIENhbnRlcmdpYW5pIFJlZ2lvbmFsIEFpcnBvcnQKR2VycmFyZCBTbWl0aCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRGFydSBBaXJwb3J0CkNhc3RyZXMtTWF6YW1ldCBBaXJwb3J0CkRhbmRvbmcgQWlycG9ydApEZXJhIEdoYXppIEtoYW4gQWlycG9ydApQcmVzaWRlbnRlIE5pY29sYXUgTG9iYXRvIEludGVybmF0aW9uYWwgQWlycG9ydApBYmEgVGVubmEgRGVqYXptYWNoIFlpbG1hIEludGVybmF0aW9uYWwgQWlycG9ydApEamFuZXQgSW5lZGJpcmVuZSBBaXJwb3J0CkRvbGUtVGF2YXV4IEFpcnBvcnQKTGllbiBLaHVvbmcgQWlycG9ydApEb29tYWRnZWUgQWlycG9ydApEaW5hcmQtUGxldXJ0dWl0LVNhaW50LU1hbG8gQWlycG9ydApEb3VyYWRvcyBBaXJwb3J0CkRpcG9sb2cgQWlycG9ydApEdXJhbmdvIExhIFBsYXRhIENvdW50eSBBaXJwb3J0ClVuYWxhc2thIEFpcnBvcnQKTmVqcmFuIEFpcnBvcnQKRWxkb3JldCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU291dGggQXJrYW5zYXMgUmVnaW9uYWwgQXQgR29vZHdpbiBGaWVsZApFbGltIEFpcnBvcnQKRW1tb25hayBBaXJwb3J0CkFrYW51IEliaWFtIEludGVybmF0aW9uYWwgQWlycG9ydApFcnppbmNhbiBBaXJwb3J0CkVyaWUgSW50ZXJuYXRpb25hbCBUb20gUmlkZ2UgRmllbGQKRXJlY2hpbSBBaXJwb3J0CkVyb3MgQWlycG9ydApFcnp1cnVtIEludGVybmF0aW9uYWwgQWlycG9ydApHZW5lcmFsIFJpdmFkZW5laXJhIEFpcnBvcnQKRWlsYXQgQWlycG9ydApIYXNzYW4gSSBBaXJwb3J0Ck5ldyBCZWRmb3JkIFJlZ2lvbmFsIEFpcnBvcnQKQmFuZ29rYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRm91ciBDb3JuZXJzIFJlZ2lvbmFsIEFpcnBvcnQKU3QgUGllcnJlIEFpcnBvcnQKRWwgQ2FsYWZhdGUgQWlycG9ydApHYWLDqHMgTWF0bWF0YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2Fmc2EgS3NhciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKWWFtYWdhdGEgQWlycG9ydApHYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdpbGxldHRlIENhbXBiZWxsIENvdW50eSBBaXJwb3J0CkpBR1MgTWNDYXJ0bmV5IEludGVybmF0aW9uYWwgQWlycG9ydApTYW50byDDgm5nZWxvIEFpcnBvcnQKR2VuZXJhbCBTYW50b3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdvdmVybm9yJ3MgSGFyYm91ciBBaXJwb3J0CkdsYWRzdG9uZSBBaXJwb3J0CkdvbG92aW4gQWlycG9ydApHYXJvdWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdvdmUgQWlycG9ydApBcmF4b3MgQWlycG9ydApDZW50cmFsIE5lYnJhc2thIFJlZ2lvbmFsIEFpcnBvcnQKR2VvcmdlIEFpcnBvcnQKUm9iZXJ0IEdyYXkgIEFybXkgQWlyIEZpZWxkIEFpcnBvcnQKR3Jvb3RlIEV5bGFuZHQgQWlycG9ydApHdXJuZXkgQWlycG9ydApHd2FkYXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhvYmFydCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKS2ltYmUgQWlycG9ydApBbCBBaHNhIEFpcnBvcnQKSGFvIEFpcnBvcnQKSG9vcGVyIEJheSBBaXJwb3J0ClNhZ2EgQWlycG9ydApIdWdoZXMgQWlycG9ydApWYWxhbiBBaXJwb3J0CkJhcm5zdGFibGUgTXVuaWNpcGFsIEJvYXJkbWFuIFBvbGFuZG8gRmllbGQKQ2F0YXJhdGFzIERlbCBJZ3VhesO6IEludGVybmF0aW9uYWwgQWlycG9ydApJemhldnNrIEFpcnBvcnQKSW5oYW1iYW5lIEFpcnBvcnQKTmF1cnUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkluIFNhbGFoIEFpcnBvcnQKSXBvdGEgQWlycG9ydApVc2ltaW5hcyBBaXJwb3J0ClFpbmd5YW5nIEFpcnBvcnQKTmdvcmFuZ29yYSBBaXJwb3J0CkxvY2toYXJ0IFJpdmVyIEFpcnBvcnQKU3QuIE1hcnkncyBBaXJwb3J0Ckl0aGFjYSBUb21wa2lucyBSZWdpb25hbCBBaXJwb3J0CkhpbG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFnYXJ0YWxhIEFpcnBvcnQKQ2hhbmRpZ2FyaCBBaXJwb3J0CkxlaCBLdXNob2sgQmFrdWxhIFJpbXBvY2hlZSBBaXJwb3J0ClNpbGNoYXIgQWlycG9ydApTYW50YSBUZXJlemluaGEgQWlycG9ydApBYXNpYWF0IEFpcnBvcnQKSmlhZ2VkYXFpIEFpcnBvcnQKU2lzaW1pdXQgQWlycG9ydApXaWx3YWwgSW50ZXJuYXRpb25hbCBBaXJwb3J0CklrYXJpYSBBaXJwb3J0CkthbHltbm9zIEFpcnBvcnQKSmluemhvdSBBaXJwb3J0CkJhdXJ1IC0gQXJlYWx2YSBBaXJwb3J0CkluY2EgTWFuY28gQ2FwYWMgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClF1emhvdSBBaXJwb3J0CkthbHRhZyBBaXJwb3J0CkthaHJhbWFubWFyYcWfIEFpcnBvcnQKS8WNY2hpIFJ5xY1tYSBBaXJwb3J0CkthbmFuZ2EgQWlycG9ydApLYWdoYXUgQWlycG9ydApLYWxnb29ybGllIEJvdWxkZXIgQWlycG9ydApLYWxza2FnIEFpcnBvcnQKS2FybG92eSBWYXJ5IEludGVybmF0aW9uYWwgQWlycG9ydApLYWltYW5hIEFpcnBvcnQKS3VudW51cnJhIEFpcnBvcnQKS2lwbnVrIEFpcnBvcnQKU2hhaGlkIEFzaHJhZmkgRXNmYWhhbmkgQWlycG9ydApTdCBNYXJ5J3MgQWlycG9ydApLb3N0YW5heSBXZXN0IEFpcnBvcnQKS2Fyc2hpIEtoYW5hYmFkIEFpcnBvcnQKS2FycyBBaXJwb3J0CkJyZXZpZyBNaXNzaW9uIEFpcnBvcnQKS3VhbnRhbiBBaXJwb3J0Ckt1c2hpcm8gQWlycG9ydApLYXZpZW5nIEFpcnBvcnQKUG9iZWRpbG92byBBaXJwb3J0CkJ1Y2hvbHogQXJteSBBaXIgRmllbGQKS3dpZ2lsbGluZ29rIEFpcnBvcnQKUXVpbmhhZ2FrIEFpcnBvcnQKS29ueWEgQWlycG9ydApBcm5vbGQgUGFsbWVyIFJlZ2lvbmFsIEFpcnBvcnQKTGFidWFuIEFpcnBvcnQKTG9yZCBIb3dlIElzbGFuZCBBaXJwb3J0CkxhZmF5ZXR0ZSBSZWdpb25hbCBBaXJwb3J0CkxpZm91IEFpcnBvcnQKQmFuYWsgQWlycG9ydApMZWtuZXMgQWlycG9ydApMaW5nbGluZyBBaXJwb3J0CkxhbXBlZHVzYSBBaXJwb3J0Ckxvbm9yb3JlIEFpcnBvcnQKTGluY29sbiBBaXJwb3J0CkxhbmFpIEFpcnBvcnQKTGFwcGVlbnJhbnRhIEFpcnBvcnQKTGFyZWRvIEludGVybmF0aW9uYWwgQWlycG9ydApMZXJvcyBBaXJwb3J0Ckpvc2VmYSBDYW1lam8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hbGF0eWEgVHVsZ2EgQWlycG9ydApDaW5jaW5uYXRpIE11bmljaXBhbCBBaXJwb3J0IEx1bmtlbiBGaWVsZApMYXdhcyBBaXJwb3J0Ck1hdXBpdGkgQWlycG9ydApNYmFuZGFrYSBBaXJwb3J0Ck1hY2HDqSBBaXJwb3J0Ck1vbnRnb21lcnkgUmVnaW9uYWwgKERhbm5lbGx5IEZpZWxkKSBBaXJwb3J0Ck1hcmllaGFtbiBBaXJwb3J0Ck1lcmltYnVsYSBBaXJwb3J0Ck1vbG9rYWkgQWlycG9ydApNb25yb2UgUmVnaW9uYWwgQWlycG9ydApNZW1hbmJldHN1IEFpcnBvcnQKTWl5YWtvIEFpcnBvcnQKTWFuaW5ncmlkYSBBaXJwb3J0Ck11xZ8gQWlycG9ydApNb3RhIExhdmEgQWlycG9ydApNb3JvIEFpcnBvcnQKR2VuZXJhbCBSb2RvbGZvIFPDoW5jaGV6IFRhYm9hZGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hbGluZGkgQWlycG9ydApNeWl0a3lpbmEgQWlycG9ydApOYWJpcmUgQWlycG9ydApOdWt1cyBBaXJwb3J0Ck5vdWFkaGlib3UgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNhbmRheSBBaXJwb3J0Ck5vcmZvbGsgSXNsYW5kIEludGVybmF0aW9uYWwgQWlycG9ydApOYXJ5YW4gTWFyIEFpcnBvcnQKTm92YSBMaXNib2EgQWlycG9ydApIYXdrZSdzIEJheSBBaXJwb3J0Ck5ldyBQbHltb3V0aCBBaXJwb3J0ClByZXNpZGVudGUgUGVyb24gQWlycG9ydApOdWxhdG8gQWlycG9ydApOYXZvaSBBaXJwb3J0Ck55YWdhbiBBaXJwb3J0Ck5hbnl1a2kgQWlycG9ydApCYWdhbiBBaXJwb3J0CkFsYmVydCBKIEVsbGlzIEFpcnBvcnQKS29idWsgQWlycG9ydApHdS1MaWFuIEFpcnBvcnQKT3VyaWzDom5kaWEgZG8gTm9ydGUgQWlycG9ydApVcm1pYSBBaXJwb3J0Ck1vcm5pbmd0b24gSXNsYW5kIEFpcnBvcnQKVG9rc29vayBCYXkgQWlycG9ydArDhXJlIMOWc3RlcnN1bmQgQWlycG9ydApPc3RyYXZhIExlb3MgSmFuw6HEjWVrIEFpcnBvcnQKTmFtc29zIEjDuGtuZXPDuHJhIEFpcnBvcnQKT3VsdSBBaXJwb3J0ClRhemFkaXQgQWlycG9ydApFbCBUYWrDrW4gTmF0aW9uYWwgQWlycG9ydApDYXAgRkFQIERhdmlkIEFiZW56dXIgUmVuZ2lmbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUGFnZSBNdW5pY2lwYWwgQWlycG9ydApQaWVycmUgUmVnaW9uYWwgQWlycG9ydApQaWNvIEFpcnBvcnQKUGFsYW5nYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2VtaXBhbGF0aW5zayBBaXJwb3J0CkJyaWdhZGVpcm8gTHlzaWFzIFJvZHJpZ3VlcyBBaXJwb3J0ClBvaG5wZWkgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBhbnRlbGxlcmlhIEFpcnBvcnQKR2lydWEgQWlycG9ydApQb3JpIEFpcnBvcnQKUGFwYSBXZXN0cmF5IEFpcnBvcnQKUGh1IFF1b2MgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvcnQgTWFjcXVhcmllIEFpcnBvcnQKVHJlcyBEZSBNYXlvIEFpcnBvcnQKUHJvdm8gTXVuaWNpcGFsIEFpcnBvcnQKUGF2bG9kYXIgQWlycG9ydApQbGVpa3UgQWlycG9ydApQbMOhY2lkbyBkZSBDYXN0cm8gQWlycG9ydApSYW1hdGEgQWlycG9ydApSdWJ5IEFpcnBvcnQKU2FudGEgTWFyaWEgQWlycG9ydApTb3V0aHdlc3QgV3lvbWluZyBSZWdpb25hbCBBaXJwb3J0ClJvY2toYW1wdG9uIEFpcnBvcnQKUm90b3J1YSBSZWdpb25hbCBBaXJwb3J0ClJvY2hlc3RlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUnVydXR1IEFpcnBvcnQKUsO4cnZpayBBaXJwb3J0LCBSeXVtClNoYWlraCBaYWlkIEFpcnBvcnQKU2FudGEgRmUgTXVuaWNpcGFsIEFpcnBvcnQKU2FuIEx1aXMgQ291bnR5IFJlZ2lvbmFsIEFpcnBvcnQKU2liaXUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoYW1vbmF0ZSBBaXJwb3J0ClNjYW1tb24gQmF5IEFpcnBvcnQKTHViYW5nbyBBaXJwb3J0ClNrZWxsZWZ0ZcOlIEFpcnBvcnQKU2h1bmduYWsgQWlycG9ydApTaGFrdG9vbGlrIEFpcnBvcnQKU29sYSBBaXJwb3J0ClNhaW50ZSBNYXJpZSBBaXJwb3J0ClPDuHJram9zZW4gQWlycG9ydApNZW5vbmd1ZSBBaXJwb3J0ClN0b3JkIEFpcnBvcnQKRWwgVHJvbXBpbGxvIEFpcnBvcnQKU3RhdnJvcG9sIFNocGFrb3Zza295ZSBBaXJwb3J0ClNhbWJhdmEgQWlycG9ydApTdm9sdsOmciBIZWxsZSBBaXJwb3J0ClNhdnVzYXZ1IEFpcnBvcnQKVGFidWJpbCBBaXJwb3J0ClRpa2VoYXUgQWlycG9ydApNb3NlcyBLaWxhbmdpbiBBaXJwb3J0ClRhcmkgQWlycG9ydApSYWRpbiBJbnRlbiBJSSAoQnJhbnRpKSBBaXJwb3J0ClRha2Fyb2EgQWlycG9ydApUb2xpYXJhIEFpcnBvcnQKVG91bG9uLUh5w6hyZXMgQWlycG9ydApTw6NvIFRvbcOpIEludGVybmF0aW9uYWwgQWlycG9ydApHYW1hbCBBYmRlbCBOYXNzZXIgQWlycG9ydApUb3JyZXMgQWlyc3RyaXAKQ2FkZXRlIEZBUCBHdWlsbGVybW8gRGVsIENhc3RpbGxvIFBhcmVkZXMgQWlycG9ydApUYXVyYW5nYSBBaXJwb3J0CkJvbnJpa2kgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClN1bHRhbiBLaGFpcnVuIEJhYnVsbGFoIEFpcnBvcnQKVHVidWFpIEFpcnBvcnQKQ2hlcnJ5IENhcGl0YWwgQWlycG9ydApNYXRlaSBBaXJwb3J0ClVhIEh1a2EgQWlycG9ydApVYSBQb3UgQWlycG9ydApRdWVsaW1hbmUgQWlycG9ydApFbCBDYXJhw7FvIEFpcnBvcnQKVWzDqWkgQWlycG9ydApVcmFsc2sgQWlycG9ydApVcmF5IEFpcnBvcnQKU3VyYXQgVGhhbmkgQWlycG9ydApCdWd1bG1hIEFpcnBvcnQKVmFuaW1vIEFpcnBvcnQKQ2hldmFrIEFpcnBvcnQKU3VhdmFuYW8gQWlycG9ydApTaXZhcyBOdXJpIERlbWlyYcSfIEFpcnBvcnQKVmFyZMO4IEFpcnBvcnQsIFN2YXJ0bmVzCkNhbiBUaG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhpZXJybyBBaXJwb3J0CkRha2hsYSBBaXJwb3J0ClZpbGFua3VsbyBBaXJwb3J0ClN0b2NraG9sbSBWw6RzdGVyw6VzIEFpcnBvcnQKVGFiaW5nIEFpcnBvcnQKSGloaWZvIEFpcnBvcnQKV3VubnVtaW4gTGFrZSBBaXJwb3J0Cld1emhvdSBDaGFuZ3pob3VkYW8gQWlycG9ydApXYWx2aXMgQmF5IEFpcnBvcnQKWGljaGFuZyBRaW5nc2hhbiBBaXJwb3J0ClhpbGluaG90IEFpcnBvcnQKTWFuaWhpIEFpcnBvcnQKUXVlcG9zIE1hbmFndWEgQWlycG9ydApGb3J0IEZyYW5jZXMgTXVuaWNpcGFsIEFpcnBvcnQKU3QuIEFudGhvbnkgQWlycG9ydApDYW1wYmVsbCBSaXZlciBBaXJwb3J0CkxvdXJkZXMgZGUgQmxhbmMgU2FibG9uIEFpcnBvcnQKS3VnbHVrdHVrIEFpcnBvcnQKQ2hlc3RlcmZpZWxkIElubGV0IEFpcnBvcnQKQXJ2aWF0IEFpcnBvcnQKRm9ydCBTZXZlcm4gQWlycG9ydApGb3J0IEhvcGUgQWlycG9ydApGbGluIEZsb24gQWlycG9ydApMYSBHcmFuZGUgUml2acOocmUgQWlycG9ydArDjmxlcy1kZS1sYS1NYWRlbGVpbmUgQWlycG9ydApJZ2xvb2xpayBBaXJwb3J0ClVsdWtoYWt0b2sgSG9sbWFuIEFpcnBvcnQKR2pvYSBIYXZlbiBBaXJwb3J0ClBvcGxhciBIaWxsIEFpcnBvcnQKQ2hldmVyeSBBaXJwb3J0CkhheSBSaXZlciAvIE1lcmx5biBDYXJ0ZXIgQWlycG9ydApTdCBBdWd1c3RpbiBBaXJwb3J0CkthbWxvb3BzIEFpcnBvcnQKS2FuZ2lyc3VrIEFpcnBvcnQKTWFra292aWsgQWlycG9ydApNb29zb25lZSBBaXJwb3J0CkNoYXBhaXMgQWlycG9ydApOYXRhc2hxdWFuIEFpcnBvcnQKTm9ydGggU3Bpcml0IExha2UgQWlycG9ydApBdXBhbHVrIEFpcnBvcnQKVGhlIFBhcyBBaXJwb3J0ClJlZCBEZWVyIFJlZ2lvbmFsIEFpcnBvcnQKV2luZHNvciBBaXJwb3J0Cktlbm9yYSBBaXJwb3J0CkdhbmRlciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FpbnQgSm9obiBBaXJwb3J0ClNhbmlraWx1YXEgQWlycG9ydApQb3N0dmlsbGUgQWlycG9ydApVbWl1amFxIEFpcnBvcnQKUmVwdWxzZSBCYXkgQWlycG9ydApSb3V5biBOb3JhbmRhIEFpcnBvcnQKRGVlciBMYWtlIEFpcnBvcnQKV2ViZXF1aWUgQWlycG9ydApDcmFuYnJvb2svQ2FuYWRpYW4gUm9ja2llcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKV2hhbGUgQ292ZSBBaXJwb3J0Ck5vcnRod2VzdCBSZWdpb25hbCBBaXJwb3J0IFRlcnJhY2UtS2l0aW1hdApTbWl0aGVycyBBaXJwb3J0CkZvcnQgTmVsc29uIEFpcnBvcnQKQ2hhcmxvdHRldG93biBBaXJwb3J0ClRhbG95b2FrIEFpcnBvcnQKUGljaG95IEFpcnBvcnQKR2F1YSBJc2xhbmQgQWlycG9ydApSb3VuZCBMYWtlIChXZWFnYW1vdyBMYWtlKSBBaXJwb3J0ClNhdmFubmFraGV0IEFpcnBvcnQKQWwgQWluIEludGVybmF0aW9uYWwgQWlycG9ydApSb21ldSBaZW1hIEFpcnBvcnQKQWxidXJ5IEFpcnBvcnQKU3QgR2FsbGVuIEFsdGVucmhlaW4gQWlycG9ydApBbGRlcm5leSBBaXJwb3J0CkFkxLF5YW1hbiBBaXJwb3J0CkFyZGFiaWwgQWlycG9ydApBZ2VuLUxhIEdhcmVubmUgQWlycG9ydArDhG5nZWxob2xtLUhlbHNpbmdib3JnIEFpcnBvcnQKR3VhcmFuaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2hlcmlmIEFsIElkcmlzc2kgQWlycG9ydApBbGxpYW5jZSBNdW5pY2lwYWwgQWlycG9ydApXYWlud3JpZ2h0IEFpcnBvcnQKQWl0dXRha2kgQWlycG9ydApFbnVhIEFpcnBvcnQKQWwtSmF3ZiBEb21lc3RpYyBBaXJwb3J0CkHEn3LEsSBBaXJwb3J0Ckt1ZnJhIEFpcnBvcnQKQW5ha3R1dnVrIFBhc3MgQWlycG9ydApBa3N1IEFpcnBvcnQKQWt1bGl2aWsgQWlycG9ydApTaXR0d2UgQWlycG9ydApBbGJhbnkgQWlycG9ydApTYW4gTHVpcyBWYWxsZXkgUmVnaW9uYWwgQmVyZ21hbiBGaWVsZApBcmJhIE1pbmNoIEFpcnBvcnQKQW5zaGFuIEFpciBCYXNlCkFsdG9vbmEgQmxhaXIgQ291bnR5IEFpcnBvcnQKU3VsdGFuIEFiZHVsIEhhbGltIEFpcnBvcnQKQWxwZW5hIENvdW50eSBSZWdpb25hbCBBaXJwb3J0CkFudG9uaW8gUm9sZGFuIEJldGFuY291cnQgQWlycG9ydApBbCBRYWlzdW1haC9IYWZyIEFsIEJhdGluIEFpcnBvcnQKQXFhYmEgS2luZyBIdXNzZWluIEludGVybmF0aW9uYWwgQWlycG9ydApBcnVzaGEgQWlycG9ydApXYXRlcnRvd24gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFyYcOnYXR1YmEgQWlycG9ydApBc3Blbi1QaXRraW4gQ28vU2FyZHkgRmllbGQKQW1hbWkgQWlycG9ydApBc29zYSBBaXJwb3J0CkF0cWFzdWsgRWR3YXJkIEJ1cm5lbGwgU3IgTWVtb3JpYWwgQWlycG9ydApXYXRlcnRvd24gUmVnaW9uYWwgQWlycG9ydApBdmlnbm9uLUNhdW1vbnQgQWlycG9ydApBbml3YSBBaXJwb3J0CkRpbW9rcml0b3MgQWlycG9ydApFbCBFZGVuIEFpcnBvcnQKU3ByaW5nIFBvaW50IEFpcnBvcnQKQXJ1dHVhIEFpcnBvcnQKQXh1bSBBaXJwb3J0CkJhcm5hdWwgQWlycG9ydApCYXJpbyBBaXJwb3J0CkJhcmNhbGRpbmUgQWlycG9ydApCYW5kYXIgTGVuZ2VoIEFpcnBvcnQKVmFkb2RhcmEgQWlycG9ydApCZW5iZWN1bGEgQWlycG9ydApCZWRvdXJpZSBBaXJwb3J0CkJyYWRmb3JkIFJlZ2lvbmFsIEFpcnBvcnQKQmluZ8O2bCDDh2VsdGlrc3V5dSBBaXJwb3J0CkJhdGh1cnN0IEFpcnBvcnQKRnJhbnMgS2Fpc2llcG8gQWlycG9ydApCYWhpciBEYXIgQWlycG9ydApCYWRham96IEFpcnBvcnQKQnVja2xhbmQgQWlycG9ydApCbGFja2FsbCBBaXJwb3J0CkZhdG1hd2F0aSBTb2VrYXJubyBBaXJwb3J0ClJhbGVpZ2ggQ291bnR5IE1lbW9yaWFsIEFpcnBvcnQKQm9ybGFuZ2UgQWlycG9ydApNdWhhbW1hZCBTYWxhaHVkZGluIEFpcnBvcnQKw45sZSBBcnQgLSBXYWFsYSBBaXJwb3J0CkJvZW5kZSBBaXJwb3J0CkJlbmkgQWlycG9ydApCZW5pbiBBaXJwb3J0CkJvYm8gRGlvdWxhc3NvIEFpcnBvcnQKUWFtZG8gQmFuZ2RhIEFpcnBvcnQKQnVzc2VsdG9uIFJlZ2lvbmFsIEFpcnBvcnQKQm91bGlhIEFpcnBvcnQKQmFycmVpcmFzIEFpcnBvcnQKQnJhaW5lcmQgTGFrZXMgUmVnaW9uYWwgQWlycG9ydApTb3V0aGVhc3QgSW93YSBSZWdpb25hbCBBaXJwb3J0CkJyb3duc3ZpbGxlIFNvdXRoIFBhZHJlIElzbGFuZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQm9zYXNvIEFpcnBvcnQKQmF0YSBBaXJwb3J0CkJhcnRlciBJc2xhbmQgTFJSUyBBaXJwb3J0CkJ1cmtldG93biBBaXJwb3J0CkJpcmRzdmlsbGUgQWlycG9ydApCYW5jYXNpIEFpcnBvcnQKWWFjdWliYSBBaXJwb3J0CkJheWFua2hvbmdvciBBaXJwb3J0CkNhYmluZGEgQWlycG9ydApDYXAgSGFpdGllbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFyZ2FyZXQgRWtwbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ2F0dW1iZWxhIEFpcnBvcnQKRGlvbcOtY2lvIEZyZWl0YXMgQWlycG9ydApDb25jZWnDp8OjbyBkbyBBcmFndWFpYSBBaXJwb3J0CkNoYWRyb24gTXVuaWNpcGFsIEFpcnBvcnQKTWVybGUgSyAoTXVkaG9sZSkgU21pdGggQWlycG9ydApKYWNrIE1jIE5hbWFyYSBGaWVsZCBBaXJwb3J0Ckhhd2FyZGVuIEFpcnBvcnQKQ2VudHJhbCBBaXJwb3J0CkNhw6dhZG9yIEFpcnBvcnQKRG9uZWdhbCBBaXJwb3J0CkNvZmZzIEhhcmJvdXIgQWlycG9ydApDaGFveWFuZyBBaXJwb3J0CkNhcCBNYW51ZWwgTmnDsW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNob2lzZXVsIEJheSBBaXJwb3J0CkNoYWxreWl0c2lrIEFpcnBvcnQKQ2hpdHJhbCBBaXJwb3J0CkVhc3Rlcndvb2QgRmllbGQKTGljZW5jaWFkbyBNaWd1ZWwgZGUgbGEgTWFkcmlkIEFpcnBvcnQKTmVsc29uIFJpYmVpcm8gR3VpbWFyw6NlcyBBaXJwb3J0CkN1bm5hbXVsbGEgQWlycG9ydApDaXVkYWQgZGVsIENhcm1lbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVW5pdmVyc2l0eSBvZiBJbGxpbm9pcyBXaWxsYXJkIEFpcnBvcnQKWWVsbG93c3RvbmUgUmVnaW9uYWwgQWlycG9ydApDb2x1bWJpYSBSZWdpb25hbCBBaXJwb3J0CkNyYWlvdmEgQWlycG9ydApDb2xvbmVsIEhpbGwgQWlycG9ydApDYXAgU2tpcnJpbmcgQWlycG9ydApDaGVib2tzYXJ5IEFpcnBvcnQKTWFyaXNjYWwgTGFtYXIgQWlycG9ydApDb3J2byBBaXJwb3J0CkNhc3NpZHkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNoZWZvcm5hayBBaXJwb3J0CkRlbm55IElzbGFuZCBBaXJwb3J0CkNoZXllbm5lIFJlZ2lvbmFsIEplcnJ5IE9sc29uIEZpZWxkCk1hY2tlbnppZSBBaXJwb3J0CkRheXRvbmEgQmVhY2ggSW50ZXJuYXRpb25hbCBBaXJwb3J0CkVucmlxdWUgTWFsZWsgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRhbGJhbmRpbiBBaXJwb3J0CkR1YmJvIENpdHkgUmVnaW9uYWwgQWlycG9ydApEb2RnZSBDaXR5IFJlZ2lvbmFsIEFpcnBvcnQKRGVicmVjZW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRlY2F0dXIgQWlycG9ydApEZWhyYWR1biBBaXJwb3J0ClNpYnVsYW4gQWlycG9ydApEaWNraW5zb24gVGhlb2RvcmUgUm9vc2V2ZWx0IFJlZ2lvbmFsIEFpcnBvcnQKRGl1IEFpcnBvcnQKU3VsdGFuIFRoYWhhIEFpcnBvcnQKRGlsbGluZ2hhbSBBaXJwb3J0CkRpbGxvbidzIEJheSBBaXJwb3J0CkRpbWFwdXIgQWlycG9ydArDh2FyZGFrIEFpcnBvcnQKU2FlcnR1IEFpcnBvcnQKRGVlcmluZyBBaXJwb3J0CkRoYXJhdmFuZGhvbyBBaXJwb3J0CkRlcmEgSXNtYWVsIEtoYW4gQWlycG9ydApEdUJvaXMgUmVnaW9uYWwgQWlycG9ydApVZ29sbnkgQWlycG9ydApaaGV6a2F6Z2FuIEFpcnBvcnQKU2FuIFNlYmFzdGlhbiBBaXJwb3J0CkVzYmplcmcgQWlycG9ydApQb3JtcHVyYWF3IEFpcnBvcnQKRWVrIEFpcnBvcnQKRWdlZ2lrIEFpcnBvcnQKRWwgR29sZWEgQWlycG9ydApFbmRlIChIIEhhc2FuIEFyb2Vib2VzbWFuKSBBaXJwb3J0CkVkYXkgQWlycG9ydApFc3BlcmFuY2UgQWlycG9ydApFcmVuaG90IFNhaXd1c3UgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9yY2FzIElzbGFuZCBBaXJwb3J0Ck1vZ2Fkb3IgQWlycG9ydApTdmVnIEFpcnBvcnQKQ29hc3RhbCBDYXJvbGluYSBSZWdpb25hbCBBaXJwb3J0CkZha2FyYXZhIEFpcnBvcnQKRmVybmFuZG8gZGUgTm9yb25oYSBBaXJwb3J0ClZlbmFuZ28gUmVnaW9uYWwgQWlycG9ydApGdWt1c2hpbWEgQWlycG9ydApGbGluZGVycyBJc2xhbmQgQWlycG9ydApBcmVuYWwgQWlycG9ydApGcmlkYXkgSGFyYm9yIEFpcnBvcnQKRmVyYS9NYXJpbmdlIEFpcnBvcnQKTXVuZG8gTWF5YSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRnJhbmNpc3Rvd24gQWlycG9ydApGb3J0IFNtaXRoIFJlZ2lvbmFsIEFpcnBvcnQKRnV0dW5hIEFpcnBvcnQKVMO0bGFuYXJvIEFpcnBvcnQKRnVrdWUgQWlycG9ydApHYW1iZWxsIEFpcnBvcnQKR29uZGVyIEFpcnBvcnQKR3JpZmZpdGggQWlycG9ydApHaXNib3JuZSBBaXJwb3J0ClNpZ2lyaXlhIEFpciBGb3JjZSBCYXNlCktvb2Rkb28gQWlycG9ydApHb2xmaXRvIEFpcnBvcnQKR2FtYmVsbGEgQWlycG9ydApUb3RlZ2VnaWUgQWlycG9ydApHdWFuYW1iaSBBaXJwb3J0CkdvbG11ZCBBaXJwb3J0Ckd1cnVwaSBBaXJwb3J0Ckd1c3RhdnVzIEFpcnBvcnQKSmFsYWx1ZGRpbiBBaXJwb3J0Ckdhbm5hbiBYaWFoZSBBaXJwb3J0Ckhhc3ZpayBBaXJwb3J0CkhhbmltYWFkaG9vIEFpcnBvcnQKSHVibGkgQWlycG9ydApIb2x5IENyb3NzIEFpcnBvcnQKSG9lZHNwcnVpdCBBaXIgRm9yY2UgQmFzZSBBaXJwb3J0CkhlaWhlIEFpcnBvcnQKSGFpZmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhhZ2ZvcnMgQWlycG9ydApIYWdlcnN0b3duIFJlZ2lvbmFsIFJpY2hhcmQgQSBIZW5zb24gRmllbGQKSGlsdG9uIEhlYWQgQWlycG9ydApTYWNoZW9uIEFpciBCYXNlL0FpcnBvcnQKWmhpamlhbmcgQWlycG9ydApLaGFqdXJhaG8gQWlycG9ydApMYW5zZXJpYSBBaXJwb3J0Ckhvb25haCBBaXJwb3J0CkhhaW5lcyBBaXJwb3J0Ck1lbW9yaWFsIEZpZWxkCkNhdCBCaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGFzc2kgUidNZWwgQWlycG9ydApCb29uZSBDb3VudHkgQWlycG9ydApQaHUgQmFpIEFpcnBvcnQKQmFow61hcyBkZSBIdWF0dWxjbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSGVydmV5IEJheSBBaXJwb3J0CkxpcGluZyBBaXJwb3J0CkluIEFtw6luYXMgQWlycG9ydApCb2IgQmFrZXIgTWVtb3JpYWwgQWlycG9ydApQZXJhbGVzIEFpcnBvcnQKSW5hZ3VhIEFpcnBvcnQKScSfZMSxciBBaXJwb3J0CkZvcmQgQWlycG9ydApGYWxscyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWF0YXZlcmkgQWlycG9ydApJbXBlcmlhbCBDb3VudHkgQWlycG9ydApDaXJjbGUgQ2l0eSAvTmV3LyBBaXJwb3J0Ck1hdGFyaSBBaXJwb3J0ClNsb3VsaW4gRmllbGQgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkludmVyY2FyZ2lsbCBBaXJwb3J0Ckl2YWxvIEFpcnBvcnQKQWxsYWhhYmFkIEFpcnBvcnQKTWFkdXJhaSBBaXJwb3J0CkF1cmFuZ2FiYWQgQWlycG9ydApab25hIGRhIE1hdGEgUmVnaW9uYWwgQWlycG9ydApKYWNrc29uIEhvbGUgQWlycG9ydApMYSBJc2FiZWxhIEludGVybmF0aW9uYWwgQWlycG9ydApKdWxpYSBDcmVlayBBaXJwb3J0CkpvZGhwdXIgQWlycG9ydApQYWFtaXV0IEhlbGlwb3J0CkthcGFsdWEgQWlycG9ydApDaGF1dGF1cXVhIENvdW50eS1KYW1lc3Rvd24gQWlycG9ydApKaW1tYSBBaXJwb3J0CkrDtm5rw7ZwaW5nIEFpcnBvcnQKSmFiYWxwdXIgQWlycG9ydApOYW5vcnRhbGlrIEhlbGlwb3J0Ck5hcnNhcSBIZWxpcG9ydApRYWFyc3V0IEFpcnBvcnQKSm9obiBNdXJ0aGEgSm9obnN0b3duIENhbWJyaWEgQ291bnR5IEFpcnBvcnQKTWFuaWl0c29xIEFpcnBvcnQKQXN0eXBhbGFpYSBBaXJwb3J0CkdvYmVybmFkb3IgSG9yYWNpbyBHdXptYW4gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClVwZXJuYXZpayBBaXJwb3J0Ckp5dmFza3lsYSBBaXJwb3J0Ckthc2FtYSBBaXJwb3J0CldvbHRlciBNb25naW5zaWRpIEFpcnBvcnQKS2FhZGVkaGRob28gQWlycG9ydApLYWRoZGhvbyBBaXJwb3J0ClZ1bmlzZWEgQWlycG9ydApLZW1lcm92byBBaXJwb3J0CktlbWktVG9ybmlvIEFpcnBvcnQKS2VuZ3R1bmcgQWlycG9ydApLZWV3YXl3aW4gQWlycG9ydApLaW5nZmlzaGVyIExha2UgQWlycG9ydApLaW1iZXJsZXkgQWlycG9ydApLaXN1bXUgQWlycG9ydApLaG9uIEthZW4gQWlycG9ydApLb25naWdhbmFrIEFpcnBvcnQKS2F1a3VyYSBBaXJwb3J0CkxhcnNlbiBCYXkgQWlycG9ydApLYWxtYXIgQWlycG9ydApLaW5kdSBBaXJwb3J0CktpbmcgSXNsYW5kIEFpcnBvcnQKS291bWFjIEFpcnBvcnQKS29ra29sYS1QaWV0YXJzYWFyaSBBaXJwb3J0CktvbmdvbG8gQWlycG9ydApLb3RsaWsgQWlycG9ydApLb2tzaGV0YXUgQWlycG9ydApQb2hhbmcgQWlycG9ydCAoRy04MTUvSy0zKQpLcmFtZm9ycyBTb2xsZWZ0ZcOlIEFpcnBvcnQKS2lydW5hIEFpcnBvcnQKS3VyZ2FuIEFpcnBvcnQKS29zcmFlIEludGVybmF0aW9uYWwgQWlycG9ydApLYXJsc3RhZCBBaXJwb3J0Ckthc3NlbC1DYWxkZW4gQWlycG9ydApLYXNvcyBBaXJwb3J0CkxvcyBBbGFtaXRvcyBBcm15IEFpciBGaWVsZApLZXRhcGFuZyhSYWhhZGkgVXNtYW4pIEFpcnBvcnQKS2l0dGlsw6QgQWlycG9ydApLdWRhdCBBaXJwb3J0CktpdmFsaW5hIEFpcnBvcnQKR3dhbmdqdSBBaXJwb3J0Cktvd2FueWFtYSBBaXJwb3J0CkxhIEFicmFxIEFpcnBvcnQKTWFuZGEgQWlyc3RyaXAKQm9tIEplc3VzIGRhIExhcGEgQWlycG9ydApLb21vZG8gQWlycG9ydApMaWJlcmFsIE1pZC1BbWVyaWNhIFJlZ2lvbmFsIEFpcnBvcnQKTGFiYXNhIEFpcnBvcnQKTGFrZSBDaGFybGVzIFJlZ2lvbmFsIEFpcnBvcnQKUmlja2VuYmFja2VyIEludGVybmF0aW9uYWwgQWlycG9ydApMaW5kdSBBaXJwb3J0CkxlYmFub24gTXVuaWNpcGFsIEFpcnBvcnQKQWxmcmVkbyBWw6FzcXVleiBDb2JvIEludGVybmF0aW9uYWwgQWlycG9ydApMb25nIExlbGxhbmcgQWlycG9ydApMZWdhenBpIENpdHkgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxvbmcgQWthaCBBaXJwb3J0CkxhbmthcmFuIEludGVybmF0aW9uYWwgQWlycG9ydApBbGx1aXRzdXAgUGFhIEhlbGlwb3J0CkNyYXRlciBMYWtlLUtsYW1hdGggUmVnaW9uYWwgQWlycG9ydApMYW1lbiBCYXkgQWlycG9ydApMb25nYW5hIEFpcnBvcnQKQ2FtaWxvIFBvbmNlIEVucmlxdWV6IEFpcnBvcnQKTG9kd2FyIEFpcnBvcnQKTGlua8O2cGluZyBDaXR5IEFpcnBvcnQKTGFtYXAgQWlycG9ydApMb3JpZW50IFNvdXRoIEJyaXR0YW55IChCcmV0YWduZSBTdWQpIEFpcnBvcnQKTGEgQ3Jvc3NlIE11bmljaXBhbCBBaXJwb3J0CkNvdG9wYXhpIEludGVybmF0aW9uYWwgQWlycG9ydApMdWRlcml0eiBBaXJwb3J0Ckx1Z2FubyBBaXJwb3J0CkJyaWdhZGllciBNYXlvciBEIENlc2FyIFJhdWwgT2plZGEgQWlycG9ydApEdW1hdHVtYnVuIEFpcnBvcnQKR3JlZW5icmllciBWYWxsZXkgQWlycG9ydApFZHdhcmQgQm9kZGVuIEFpcmZpZWxkCkx5Y2tzZWxlIEFpcnBvcnQKU3ZhbGJhcmQgQWlycG9ydCwgTG9uZ3llYXIKTnlpbmdjaGkgQWlycG9ydApNaWRkbGUgR2VvcmdpYSBSZWdpb25hbCBBaXJwb3J0ClN1bnNoaW5lIENvYXN0IEFpcnBvcnQKw4FzdG9yIFBpYXp6b2xhIEludGVybmF0aW9uYWwgQWlycG9ydApNZWxib3VybmUgRXNzZW5kb24gQWlycG9ydApNYWxhbmplIEFpcnBvcnQKTW91bnQgR2FtYmllciBBaXJwb3J0Ck1vcmdhbnRvd24gTXVuaWNpcGFsIFdhbHRlciBMLiBCaWxsIEhhcnQgRmllbGQKTXllaWsgQWlycG9ydApNYW5oYXR0YW4gUmVnaW9uYWwgQWlycG9ydApGcmFuayBNaWxveWUgTWlsZW5rb3dpY2hp4oCTTWFyw61saWEgU3RhdGUgQWlycG9ydApNaXNpbWEgSXNsYW5kIEFpcnBvcnQKTW9lbmpvZGFybyBBaXJwb3J0Ck1idWppIE1heWkgQWlycG9ydApBbWJvcm92eSBBaXJwb3J0Ck1jS2VsbGFyLVNpcGVzIFJlZ2lvbmFsIEFpcnBvcnQKTXVrYWggQWlycG9ydApNYWtlbW8gQWlycG9ydApNZWxib3VybmUgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkFiZHVsIFJhY2htYW4gU2FsZWggQWlycG9ydApNYXJzaGFsbCBEb24gSHVudGVyIFNyIEFpcnBvcnQKU3ByaWdncyBQYXluZSBBaXJwb3J0CkR1cmhhbSBUZWVzIFZhbGxleSBBaXJwb3J0Ck1hdHN1bW90byBBaXJwb3J0Ck1vcnJpc3Rvd24gTXVuaWNpcGFsIEFpcnBvcnQKTcOhcmlvIFJpYmVpcm8gQWlycG9ydApNYXVtZXJlKFdhaSBPdGkpIEFpcnBvcnQKTW9yb25kYXZhIEFpcnBvcnQKTW9yYW5iYWggQWlycG9ydApLYXRpbWEgTXVsaWxvIEFpcnBvcnQKR29kb2ZyZWRvIFAuIFJhbW9zIEFpcnBvcnQKTW91bnQgUGxlYXNhbnQgQWlycG9ydApNYWduaXRvZ29yc2sgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1pbmHDp3UgQWlycG9ydApTYXd5ZXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNhYm8gVmVsYXMgQWlycG9ydApNYXJhIFNlcmVuYSBMb2RnZSBBaXJzdHJpcApNYWhzaGFociBBaXJwb3J0Ck1pc2F3YSBBaXIgQmFzZQpMb3MgR2Fyem9uZXMgQWlycG9ydApNYXR1csOtbiBBaXJwb3J0CkdocmlzcyBBaXJwb3J0CkZhYmlvIEFsYmVydG8gTGVvbiBCZW50bGV5IEFpcnBvcnQKU2FsYWsgQWlycG9ydApNYXRhaXZhIEFpcnBvcnQKTW9yYSBBaXJwb3J0Ck1vcnV5YSBBaXJwb3J0Ck1heWFndWFuYSBBaXJwb3J0Ck1la29yeXVrIEFpcnBvcnQKQW1hc3lhIE1lcnppZm9uIEFpcnBvcnQKTmFraGNoaXZhbiBBaXJwb3J0ClFhYW5hYXEgQWlycG9ydApOZXbFn2VoaXIgS2FwYWRva3lhIEFpcnBvcnQKUnVuZHUgQWlycG9ydApOJ0dhb3VuZMOpcsOpIEFpcnBvcnQKTmdhcmkgR3Vuc2EgQWlycG9ydApOaWdodG11dGUgQWlycG9ydApTYW50YSBBbmEgQWlycG9ydApOYW4gQWlycG9ydApOb3NhcmEgQWlycG9ydApTcGljaGVua292byBBaXJwb3J0Ck5hcnJhbmRlcmEgQWlycG9ydApOb3NoYWhyIEFpcnBvcnQKTm9ybWFudG9uIEFpcnBvcnQKTnVpcXN1dCBBaXJwb3J0Ck5heXB5aWRhdyBBaXJwb3J0CkZyYW5jaXNjbyBEZSBPcmVsbGFuYSBBaXJwb3J0CkxvbmcgU2VyaWRhbiBBaXJwb3J0CkRhd2FkbWkgRG9tZXN0aWMgQWlycG9ydApPcmFuamVtdW5kIEFpcnBvcnQKWm9uZ3VsZGFrIEFpcnBvcnQKUHJlc2lkZW50ZSBKb8OjbyBCYXRpc3RhIEZpZ3VlaXJlZG8gQWlycG9ydArDlnJlYnJvIEFpcnBvcnQKV29yY2VzdGVyIFJlZ2lvbmFsIEFpcnBvcnQKUm9iZXJ0IChCb2IpIEN1cnRpcyBNZW1vcmlhbCBBaXJwb3J0Ck9yaXhpbWluw6EgQWlycG9ydApPc3RlbmQtQnJ1Z2VzIEludGVybmF0aW9uYWwgQWlycG9ydApTb3V0aHdlc3QgT3JlZ29uIFJlZ2lvbmFsIEFpcnBvcnQKT3dlbnNib3JvIERhdmllc3MgQ291bnR5IEFpcnBvcnQKTGFibyBBaXJwb3J0ClphcG9yaXpoemhpYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKT3VhcnphemF0ZSBBaXJwb3J0CkJpcmNod29vZCBBaXJwb3J0ClBhZ2FkaWFuIEFpcnBvcnQKUG9yYmFuZGFyIEFpcnBvcnQKVGF2aWUgQWlycG9ydApHZW5lcmFsIEJhcnRvbG9tZSBTYWxvbSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKR2VybWFuIE9sYW5vIEFpcnBvcnQKT2JhbmRvIEFpcnBvcnQKQ2FwaXRhbiBDb3JiZXRhIENBIEN1cmJlbG8gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBsb3ZkaXYgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBhcmR1YmljZSBBaXJwb3J0ClBhZHJlIEFsZGFtaXogSW50ZXJuYXRpb25hbCBBaXJwb3J0ClB1ZXJ0byBMZW1waXJhIEFpcnBvcnQKUMOpcmlndWV1eC1CYXNzaWxsYWMgQWlycG9ydApQb3J0IEhhcmNvdXJ0IEludGVybmF0aW9uYWwgQWlycG9ydApQaGl0c2FudWxvayBBaXJwb3J0ClBhamFsYSBBaXJwb3J0ClB1ZXJ0byBKaW1lbmV6IEFpcnBvcnQKTmFwYXNraWFrIEFpcnBvcnQKUGFya2VzIEFpcnBvcnQKVGppbGlrIFJpd3V0IEFpcnBvcnQKUGFsbWFyIFN1ciBBaXJwb3J0ClBhdG9zIGRlIE1pbmFzIEFpcnBvcnQKUHJlc2lkZW50ZSBQcnVkZW50ZSBBaXJwb3J0ClBldHJvcGF2bG9zayBTb3V0aCBBaXJwb3J0ClByb3NlcnBpbmUgV2hpdHN1bmRheSBDb2FzdCBBaXJwb3J0ClBhcmFwYXJhdW11IEFpcnBvcnQKTWVyY2VkaXRhIEFpcnBvcnQKUGV0ZXJzYnVyZyBKYW1lcyBBIEpvaG5zb24gQWlycG9ydApBbnRvbmlvIE5hcmlubyBBaXJwb3J0ClB1bGxtYW4gTW9zY293IFJlZ2lvbmFsIEFpcnBvcnQKWmhvYiBBaXJwb3J0CkJhbydhbnlpbmcgQWlycG9ydApNYXF1ZWh1ZSBBaXJwb3J0CkJlbGxhIENvb2xhIEFpcnBvcnQKU2FtIE1iYWt3ZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKV2FycmkgQWlycG9ydApBcmFyIERvbWVzdGljIEFpcnBvcnQKUnVyZW5hYmFxdWUgQWlycG9ydApSZWRlbsOnw6NvIEFpcnBvcnQKTFRTIFB1bGF1IFJlZGFuZyBBaXJwb3J0ClLDuHN0IEFpcnBvcnQKSGVybWVzIFF1aWphZGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClJoaW5lbGFuZGVyIE9uZWlkYSBDb3VudHkgQWlycG9ydApTaGFoIE1va2hkdW0gQWlycG9ydApSb21hIEFpcnBvcnQKRmVkZXJpY28gRmVsbGluaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUmltYXRhcmEgQWlycG9ydApVbGF3YSBBaXJwb3J0ClJvbm5lYnkgQWlycG9ydApSb3RhIEludGVybmF0aW9uYWwgQWlycG9ydApTYW50YSBSb3NhIEFpcnBvcnQKWWVvc3UgQWlycG9ydApMb3MgQ29sb25pemFkb3JlcyBBaXJwb3J0ClJhdmVuc3Rob3JwZSBBaXJwb3J0ClJhaXZhdmFlIEFpcnBvcnQKUmFtc2FyIEFpcnBvcnQKSnVhbmNobyBFLiBZcmF1c3F1aW4gQWlycG9ydApTYWxpc2J1cnkgT2NlYW4gQ2l0eSBXaWNvbWljbyBSZWdpb25hbCBBaXJwb3J0ClNhbmRhbmUgQWlycG9ydCAoQW5kYSkKU2RlIERvdiBBaXJwb3J0CkwnRXNww6lyYW5jZSBBaXJwb3J0ClN0IEdlb3JnZSBBaXJwb3J0ClN0IEdlb3JnZSBNdW5pY2lwYWwgQWlycG9ydApTa2Fnd2F5IEFpcnBvcnQKTmFrYXNoaWJldHN1IEFpcnBvcnQKU2hlbmFuZG9haCBWYWxsZXkgUmVnaW9uYWwgQWlycG9ydApTaGlzaG1hcmVmIEFpcnBvcnQKU2hhcnVyYWggQWlycG9ydApTaXRrYSBSb2NreSBHdXRpZXJyZXogQWlycG9ydApQcm9mZXNzb3IgVXJiYW5vIEVybmVzdG8gU3R1bXBmIEFpcnBvcnQKU8OjbyBKb3JnZSBBaXJwb3J0ClNraXJvcyBBaXJwb3J0ClNhcmFuc2sgQWlycG9ydApQbGFuIERlIEd1YWRhbHVwZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FudGEgTWFyaWEgQWlycG9ydApTaW3Ds24gQm9sw612YXIgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClNhbnRhIE1hcmlhIFB1Yi9DYXB0IEcgQWxsYW4gSGFuY29jayBGaWVsZApQcmVndWnDp2EgQWlycG9ydApTdCBQYXVsIElzbGFuZCBBaXJwb3J0ClRoYW5kd2UgQWlycG9ydApTaG93IExvdyBSZWdpb25hbCBBaXJwb3J0ClN0cm9uc2F5IEFpcnBvcnQKU2FpZHB1ciBBaXJwb3J0ClNhbiBQZWRybyBBaXJwb3J0ClNhbnRhIFJvc2EgQWlycG9ydApHYXJkYWJ5YSBBaXJwb3J0ClN0IENsb3VkIFJlZ2lvbmFsIEFpcnBvcnQKTWF5b3IgQnVlbmF2ZW50dXJhIFZpdmFzIEludGVybmF0aW9uYWwgQWlycG9ydApTdCBHZW9yZ2UgQWlycG9ydApTdXJhdCBBaXJwb3J0ClN1cmlnYW8gQWlycG9ydApTdW1tZXIgQmVhdmVyIEFpcnBvcnQKU2F2b29uZ2EgQWlycG9ydApFZHVhcmRvIEZhbGxhIFNvbGFubyBBaXJwb3J0Ckt1aXRvIEFpcnBvcnQKU291dGh3ZXN0IEJheSBBaXJwb3J0ClNhdW1sYWtpL09saWxpdCBBaXJwb3J0ClPDo28gRsOpbGl4IGRvIEFyYWd1YWlhIEFpcnBvcnQKU295byBBaXJwb3J0CkRhbmllbCBaLiBSb211YWxkZXogQWlycG9ydApUYXBhY2h1bGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkRvbmcgVGFjIEFpcnBvcnQKQ29yb25lbCBGQVAgQ2FybG9zIENpcmlhbmkgU2FudGEgUm9zYSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVGlnYSBBaXJwb3J0CkJvdSBDaGVraWYgQWlycG9ydApCdWx1aCBUdW1iYW5nIChIIEEgUyBIYW5hbmRqb2VkZGluKSBBaXJwb3J0CkNodXVrIEludGVybmF0aW9uYWwgQWlycG9ydApUZWxsZXIgQWlycG9ydApUYW1ib2xha2EgQWlycG9ydApHdXN0YXZvIFZhcmdhcyBBaXJwb3J0ClRlcm1leiBBaXJwb3J0ClRhbWJvciBBaXJwb3J0ClRpbiBDaXR5IExvbmcgUmFuZ2UgUmFkYXIgU3RhdGlvbiBBaXJwb3J0Ckp1bWFuZHkgQWlycG9ydApBbWFkbyBOZXJ2byBOYXRpb25hbCBBaXJwb3J0ClRhcmVlIEFpcnBvcnQKVHNoaWthcGEgQWlycG9ydApUc3VzaGltYSBBaXJwb3J0ClNhbmlhdCBSJ21lbCBBaXJwb3J0ClRhdXBvIEFpcnBvcnQKVHVwZWxvIFJlZ2lvbmFsIEFpcnBvcnQKVHVjdXJ1w60gQWlycG9ydApEYXdlaSBBaXJwb3J0ClRvcnNieSBBaXJwb3J0ClR5bGVyIFBvdW5kcyBSZWdpb25hbCBBaXJwb3J0CkRvbWluZ28gRmF1c3Rpbm8gU2FybWllbnRvIEFpcnBvcnQKQnVmZmFsbyBTcHJpbmcKWWFtYWd1Y2hpIFViZSBBaXJwb3J0ClVib24gUmF0Y2hhdGhhbmkgQWlycG9ydApNYWhhcmFuYSBQcmF0YXAgQWlycG9ydApQaHUgQ2F0IEFpcnBvcnQKQmVsYmVrIEFpcnBvcnQKTWFqZWVkIEJpbiBBYmR1bGF6aXogQWlycG9ydApMZW5zayBBaXJwb3J0ClF1aWxwaWUgQWlycG9ydApVbHlhbm92c2sgQmFyYXRheWV2a2EgQWlycG9ydApMaWNlbmNpYWRvIHkgR2VuZXJhbCBJZ25hY2lvIExvcGV6IFJheW9uIEFpcnBvcnQKR3VyYXlhdCBEb21lc3RpYyBBaXJwb3J0ClVzaW5zayBBaXJwb3J0ClVsc2FuIEFpcnBvcnQKRnJhbmNpc2NvIEIuIFJleWVzIEFpcnBvcnQKUGllcnJlIFZhbiBSeW5ldmVsZCBBaXJwb3J0ClUtVGFwYW8gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck91dsOpYSBBaXJwb3J0ClZhYXNhIEFpcnBvcnQKQ2h1IExhaSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ28gT25nIEFpcnBvcnQKRG9uZyBIb2kgQWlycG9ydApHb2Jlcm5hZG9yIENhc3RlbGxvIEFpcnBvcnQKVmVuZXRpZSBBaXJwb3J0ClNhdXJpbW8gQWlycG9ydApWaWxoZWxtaW5hIEFpcnBvcnQKSnVhbiBQYWJsbyBQw6lyZXogQWxmb25zbyBBaXJwb3J0ClZpcmdpbiBHb3JkYSBBaXJwb3J0ClZvcmt1dGEgQWlycG9ydApWYWxsYWRvbGlkIEFpcnBvcnQKVmllcXVlcyBBaXJwb3J0CkxpY2hpbmdhIEFpcnBvcnQKV2F0ZXJmb3JkIEFpcnBvcnQKV2FnZ2EgV2FnZ2EgQ2l0eSBBaXJwb3J0CldpY2sgQWlycG9ydApXaW50b24gQWlycG9ydApXYWtrYW5haSBBaXJwb3J0CldoaXRlIE1vdW50YWluIEFpcnBvcnQKTmFwYWtpYWsgQWlycG9ydApXaW5kb3JhaCBBaXJwb3J0CldoYW5nYXJlaSBBaXJwb3J0CldyYW5nZWxsIEFpcnBvcnQKV2VzdHJheSBBaXJwb3J0ClNvdXRoIE5ha25layBOciAyIEFpcnBvcnQKTm9hdGFrIEFpcnBvcnQKQmlyamFuZCBBaXJwb3J0CkNocmlzdG1hcyBJc2xhbmQgQWlycG9ydApDaMOibG9ucy1WYXRyeSBBaXJwb3J0Ckthc2Fib25pa2EgQWlycG9ydApDb3JvbmVsIEUgQ2FydmFqYWwgQWlycG9ydApTaXIgQmFuaSBZYXMgQWlycG9ydApTb3V0aCBDYWljb3MgQWlycG9ydApBbmFoaW0gTGFrZSBBaXJwb3J0Ck9sZCBBcmN0aWMgQmF5IEFpcnBvcnQKQ2F0IExha2UgQWlycG9ydApZYWt1dGF0IEFpcnBvcnQKWWFwIEludGVybmF0aW9uYWwgQWlycG9ydApBdHRhd2FwaXNrYXQgQWlycG9ydApOYW5haW1vIEFpcnBvcnQKQ2FzdGxlZ2FyL1dlc3QgS29vdGVuYXkgUmVnaW9uYWwgQWlycG9ydApDaGFybG8gQWlycG9ydApDbHlkZSBSaXZlciBBaXJwb3J0CkRhd3NvbiBDcmVlayBBaXJwb3J0CkZvcnQgQWxiYW55IEFpcnBvcnQKRm9ydCBHb29kIEhvcGUgQWlycG9ydApHYXNww6kgKE1pY2hlbC1Qb3VsaW90KSBBaXJwb3J0CkhhdnJlIFN0IFBpZXJyZSBBaXJwb3J0CkdpbGxhbSBBaXJwb3J0CkhvcGVkYWxlIEFpcnBvcnQKSXZ1aml2aWsgQWlycG9ydApZaW5pbmcgQWlycG9ydApQb25kIElubGV0IEFpcnBvcnQKU3RlcGhlbnZpbGxlIEFpcnBvcnQKV2F0ZXJsb28gQWlycG9ydApMYW5zZG93bmUgSG91c2UgQWlycG9ydApXZW1pbmRqaSBBaXJwb3J0Ck5lbWlzY2F1IEFpcnBvcnQKSGlnaCBMZXZlbCBBaXJwb3J0ClJhaW5ib3cgTGFrZSBBaXJwb3J0ClBpY2tsZSBMYWtlIEFpcnBvcnQKUG9ydCBNZW5pZXIgQWlycG9ydApGb3J0IENoaXBld3lhbiBBaXJwb3J0ClF1YXF0YXEgQWlycG9ydApHcmFuZGUgUHJhaXJpZSBBaXJwb3J0ClN5ZG5leSAvIEouQS4gRG91Z2xhcyBNY0N1cmR5IEFpcnBvcnQKUXVlc25lbCBBaXJwb3J0ClJlc29sdXRlIEJheSBBaXJwb3J0ClJpZ29sZXQgQWlycG9ydApTYWNocyBIYXJib3VyIChEYXZpZCBOYXNvZ2FsdWFrIEpyLiBTYWFyeXVhcSkgQWlycG9ydApDYXBlIERvcnNldCBBaXJwb3J0ClRhc2l1amFxIEFpcnBvcnQKWXVtYSBNQ0FTL1l1bWEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkhhbGwgQmVhY2ggQWlycG9ydApLYW5naXFzdWp1YXEgKFdha2VoYW0gQmF5KSBBaXJwb3J0CkTDqWxpbmUgQWlycG9ydApXaWxsaWFtcyBMYWtlIEFpcnBvcnQKUGFuZ25pcnR1bmcgQWlycG9ydApBYmJvdHNmb3JkIEFpcnBvcnQKTm9ydGggQmF5IEphY2sgR2FybGFuZCBBaXJwb3J0CkthcHVza2FzaW5nIEFpcnBvcnQKU2FsbHVpdCBBaXJwb3J0ClBvcnQgSGFyZHkgQWlycG9ydApaaGFvdG9uZyBBaXJwb3J0CkJhdGh1cnN0IEFpcnBvcnQKRWFzdG1haW4gUml2ZXIgQWlycG9ydApUdWxpdGEgQWlycG9ydApaaG9uZ3dlaSBTaGFwb3RvdSBBaXJwb3J0ClppZ3VpbmNob3IgQWlycG9ydApLYXNoZWNoZXdhbiBBaXJwb3J0CkxhIFRhYmF0acOocmUgQWlycG9ydApDYcOxYWwgQmFqbyBDYXJsb3MgLSBIb3R0IFNpZWJlcnQgQWlycG9ydApTYWNoaWdvIExha2UgQWlycG9ydApUw6p0ZS3DoC1sYS1CYWxlaW5lIEFpcnBvcnQKQ2h1cmNoaWxsIEZhbGxzIEFpcnBvcnQKQWx0YXkgQWlyIEJhc2UKQWwgR2hhaWRhaCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWJpbGVuZSBSZWdpb25hbCBBaXJwb3J0Ck5vcnRoZXJuIFBlbmluc3VsYSBBaXJwb3J0CkFiZXJkZWVuIFJlZ2lvbmFsIEFpcnBvcnQKQWJ1IFNpbWJlbCBBaXJwb3J0ClNvdXRod2VzdCBHZW9yZ2lhIFJlZ2lvbmFsIEFpcnBvcnQKQXJhcmFjdWFyYSBBaXJwb3J0CldhY28gUmVnaW9uYWwgQWlycG9ydApaYWJvbCBBaXJwb3J0CkFkYWsgQWlycG9ydApBa3VyZXlyaSBBaXJwb3J0ClBpbG90byBPc3ZhbGRvIE1hcnF1ZXMgRGlhcyBBaXJwb3J0ClNhYnpldmFyIE5hdGlvbmFsIEFpcnBvcnQKQXVnc2J1cmcgQWlycG9ydApBbmdvb24gU2VhcGxhbmUgQmFzZQpBZ2F0dGkgQWlycG9ydApBdGhlbnMgQmVuIEVwcHMgQWlycG9ydApBcnZpZHNqYXVyIEFpcnBvcnQKQXRrYSBBaXJwb3J0CkFraGlvayBBaXJwb3J0CldhdGVybG9vIFJlZ2lvbmFsIEFpcnBvcnQKV2FsbGEgV2FsbGEgUmVnaW9uYWwgQWlycG9ydApBbmdvdWzDqm1lLUJyaWUtQ2hhbXBuaWVycyBBaXJwb3J0CkFudHdlcnAgSW50ZXJuYXRpb25hbCBBaXJwb3J0IChEZXVybmUpCkFuZGFodWF5bGFzIEFpcnBvcnQKQW52aWsgQWlycG9ydApBbmFkb2x1IEFpcnBvcnQKTmFwbGVzIE11bmljaXBhbCBBaXJwb3J0CkFyYXJhcXVhcmEgQWlycG9ydApBcmN0aWMgVmlsbGFnZSBBaXJwb3J0CkFybWlkYWxlIEFpcnBvcnQKQXJhZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQW1ib3NlbGkgQWlycG9ydApDb21hbmRhbnRlIEZBUCBHZXJtYW4gQXJpYXMgR3JhemlhbmkgQWlycG9ydApBcnRodXIncyBUb3duIEFpcnBvcnQKVXJ1IEhhcmJvdXIgQWlycG9ydApTYW50aWFnbyBQZXJleiBBaXJwb3J0CkF1Z3VzdGEgU3RhdGUgQWlycG9ydApBbGFrYW51ayBBaXJwb3J0CkF1cmlsbGFjIEFpcnBvcnQKQW5laXR5dW0gQWlycG9ydApBdmFsb24gQWlycG9ydApBdGFxIEFpcnBvcnQKQ29yb25lbCBGQVAgQWxmcmVkbyBNZW5kaXZpbCBEdWFydGUgQWlycG9ydApUYXV0aWkgTWFnaGVyYXVzIEFpcnBvcnQKQmFyY2Vsb3MgQWlycG9ydApCdW5kYWJlcmcgQWlycG9ydApCaGFkcmFwdXIgQWlycG9ydApCYXJkdWZvc3MgQWlycG9ydApLYWxpbWFyYXUgQWlycG9ydApXZXN0ZXJuIE5lYi4gUmdubC9XaWxsaWFtIEIuIEhlaWxpZyBBaXJwb3J0CkJ1cmkgUmFtIEFpcnBvcnQKSGFuY29jayBDb3VudHktQmFyIEhhcmJvciBBaXJwb3J0CkJodWogQWlycG9ydApCaGFyYXRwdXIgQWlycG9ydApCaGF2bmFnYXIgQWlycG9ydApTb3V0aCBCaW1pbmkgQWlycG9ydApCaXJhdG5hZ2FyIEFpcnBvcnQKQm9qbm9yZCBBaXJwb3J0CkJlbWlkamkgUmVnaW9uYWwgQWlycG9ydApCYWthbGFsYW4gQWlycG9ydApCdWtvYmEgQWlycG9ydApTY290dCBBRkIvTWlkYW1lcmljYSBBaXJwb3J0CkJvcmRqIEJhZGppIE1va2h0YXIgQWlycG9ydApCYXJpbmFzIEFpcnBvcnQKQWxhc2hhbmtvdSBCb2xlIChCb3J0YWxhKSBhaXJwb3J0ClNvdXRoZWFzdCBUZXhhcyBSZWdpb25hbCBBaXJwb3J0CkJydW5zd2ljayBHb2xkZW4gSXNsZXMgQWlycG9ydApCcm5vLVR1xZlhbnkgQWlycG9ydApCYXJyYSBBaXJwb3J0Ckpvc8OpIENlbGVzdGlubyBNdXRpcyBBaXJwb3J0CkJhb3NoYW4gWXVuZHVhbiBBaXJwb3J0CkJhc2NvIEFpcnBvcnQKQmVydCBNb29uZXkgQWlycG9ydApHZXJhcmRvIFRvYmFyIEzDs3BleiBBaXJwb3J0CkJldG9hbWJhcmkgQWlycG9ydApBdGxhcyBCcmFzaWwgQ2FudGFuaGVkZSBBaXJwb3J0CkJyaWdhZGVpcm8gQ2FtYXLDo28gQWlycG9ydApCcmV2ZXMgQWlycG9ydApHYXV0YW0gQnVkZGhhIEFpcnBvcnQKQm9sIEFpcnBvcnQKQmFibyBBaXJwb3J0CkJhbSBBaXJwb3J0CkJvbml0byBBaXJwb3J0CkJhcmlzYWwgQWlycG9ydApCb2x6YW5vIEFpcnBvcnQKQ8OgIE1hdSBBaXJwb3J0CkNhbmFpbWEgQWlycG9ydApDYW1wYmVsdG93biBBaXJwb3J0CkLDqWNoYXIgQm91ZGdoZW5lIEJlbiBBbGkgTG90ZmkgQWlycG9ydApBd2FuZyBBaXJwb3J0CkNvY29zIChLZWVsaW5nKSBJc2xhbmRzIEFpcnBvcnQKQ2VkYXIgQ2l0eSBSZWdpb25hbCBBaXJwb3J0CkNlZHVuYSBBaXJwb3J0CkNvcnRleiBNdW5pY2lwYWwgQWlycG9ydApDYXBlIEdpcmFyZGVhdSBSZWdpb25hbCBBaXJwb3J0CkNhbWlndWluIEFpcnBvcnQKQ2h1YXRoYmFsdWsgQWlycG9ydApDaGljbyBNdW5pY2lwYWwgQWlycG9ydApDaGlwYXRhIEFpcnBvcnQKQ2hpcHBld2EgQ291bnR5IEludGVybmF0aW9uYWwgQWlycG9ydApDYXBpdGFuIEZBUCBKb3NlIEEgUXVpbm9uZXMgR29uemFsZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkNvYXJpIEFpcnBvcnQKTWF5b3IgR2VuZXJhbCBGQVAgQXJtYW5kbyBSZXZvcmVkbyBJZ2xlc2lhcyBBaXJwb3J0CkNodW1waG9uIEFpcnBvcnQKQ2hva3VyZGFraCBBaXJwb3J0CsOHYW5ha2thbGUgQWlycG9ydApNYyBDbGVsbGFuLVBhbG9tYXIgQWlycG9ydApXaWxsaWFtIFIgRmFpcmNoaWxkIEludGVybmF0aW9uYWwgQWlycG9ydApDb3J1bWLDoSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKU2FudGFuYSBkbyBBcmFndWFpYSBBaXJwb3J0CkNoaW1idSBBaXJwb3J0CkhvdWdodG9uIENvdW50eSBNZW1vcmlhbCBBaXJwb3J0Ck1paGFpbCBLb2fEg2xuaWNlYW51IEludGVybmF0aW9uYWwgQWlycG9ydApDYXZlcm4gQ2l0eSBBaXIgVGVybWluYWwKTmVlcmxlcml0IEluYWF0IEFpcnBvcnQKQ2FueW9ubGFuZHMgRmllbGQKQXZpYWRvciBDLiBDYW1wb3MgQWlycG9ydApDb29iZXIgUGVkeSBBaXJwb3J0CkluZ2VuaWVybyBBbGJlcnRvIEFjdcOxYSBPbmdheSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQmVuamFtaW4gUml2ZXJhIE5vcmllZ2EgQWlycG9ydApDYXRhcm1hbiBOYXRpb25hbCBBaXJwb3J0CkNvbHVtYnVzIE1ldHJvcG9saXRhbiBBaXJwb3J0ClNvbG92a2kgQWlycG9ydApDYXRhbWFyY2EgQWlycG9ydApDaGV0dW1hbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQ3VtYW7DoSAoQW50b25pbyBKb3PDqSBkZSBTdWNyZSkgQWlycG9ydApHZW5lcmFsIFBlZHJvIEpvc2UgTWVuZGV6IEludGVybmF0aW9uYWwgQWlycG9ydApDb3gncyBCYXphciBBaXJwb3J0ClZhbmNvdXZlciBIYXJib3VyIFdhdGVyIEFlcm9kcm9tZQpDYWxiYXlvZyBBaXJwb3J0ClN0IEdlb3JnZXMgQWlycG9ydApDaGVyc2tpeSBBaXJwb3J0CkNhdWF5YW4gQWlycG9ydApKb3PDqSBMZW9uYXJkbyBDaGlyaW5vcyBBaXJwb3J0CkNydXplaXJvIGRvIFN1bCBBaXJwb3J0CkxhcyBCcnVqYXMgQWlycG9ydApEdWJ1cXVlIFJlZ2lvbmFsIEFpcnBvcnQKUkFBRiBCYXNlIEN1cnRpbgpEYW9jaGVuZyBZYWRpbmcgQWlycG9ydApEaGFuZ2FyaGkgQWlycG9ydApLYW5ncmEgQWlycG9ydApEb3RoYW4gUmVnaW9uYWwgQWlycG9ydApEaWpvbi1Cb3VyZ29nbmUgQWlycG9ydApEaWVuIEJpZW4gUGh1IEFpcnBvcnQKRGFsYW56YWRnYWQgQWlycG9ydApEdW5kZWUgQWlycG9ydApEZWF1dmlsbGUtU2FpbnQtR2F0aWVuIEFpcnBvcnQKRGV2b25wb3J0IEFpcnBvcnQKRHJha2UgQmF5IEFpcnBvcnQKU2l3byBBaXJwb3J0ClBhbmdib3JuIE1lbW9yaWFsIEFpcnBvcnQKQ2hpcHBld2EgVmFsbGV5IFJlZ2lvbmFsIEFpcnBvcnQKQmFsxLFrZXNpciBLw7ZyZmV6IEFpcnBvcnQKRWFnbGUgQ291bnR5IFJlZ2lvbmFsIEFpcnBvcnQKR2VuZWluYSBBaXJwb3J0CkVnaWxzc3Rhw7BpciBBaXJwb3J0CllhcmlndcOtZXMgQWlycG9ydApBbCBXYWpoIERvbWVzdGljIEFpcnBvcnQKRWxrbyBSZWdpb25hbCBBaXJwb3J0CkVsY2hvIElzbGFuZCBBaXJwb3J0CkVsIEZhc2hlciBBaXJwb3J0Ckd1ZW1hciBBaXJwb3J0CkVsZmluIENvdmUgU2VhcGxhbmUgQmFzZQpFbWVyYWxkIEFpcnBvcnQKS2VuYWkgTXVuaWNpcGFsIEFpcnBvcnQKRW5zaGkgQWlycG9ydApFaXJ1bmVww6kgQWlycG9ydApEZWx0YSBDb3VudHkgQWlycG9ydApFbGlzdGEgQWlycG9ydApTYW50YSBSb3NhIEludGVybmF0aW9uYWwgQWlycG9ydApGLiBELiBSb29zZXZlbHQgQWlycG9ydApFbCBZb3BhbCBBaXJwb3J0CkZ1amFpcmFoIEludGVybmF0aW9uYWwgQWlycG9ydApHdXN0YXZvIEFydHVuZHVhZ2EgUGFyZWRlcyBBaXJwb3J0CkZsYWdzdGFmZiBQdWxsaWFtIEFpcnBvcnQKRmxvcmVuY2UgUmVnaW9uYWwgQWlycG9ydApGb3Jtb3NhIEFpcnBvcnQKS2FsZW1pZSBBaXJwb3J0ClRvcGVrYSBSZWdpb25hbCBBaXJwb3J0IC0gRm9yYmVzIEZpZWxkCkZ1bmFmdXRpIEludGVybmF0aW9uYWwgQWlycG9ydApGb3NoYW4gU2hhZGkgQWlycG9ydApQb2ludGUgVmVsZSBBaXJwb3J0Ck1hcmlhbmEgR3JhamFsZXMgQWlycG9ydApHYWJhbGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdhcmRlbiBDaXR5IFJlZ2lvbmFsIEFpcnBvcnQKR3JhbmQgQ2FueW9uIE5hdGlvbmFsIFBhcmsgQWlycG9ydApHb2RlIEFpcnBvcnQKRGF3c29uIENvbW11bml0eSBBaXJwb3J0CkdlbGVuZHpoaWsgQWlycG9ydApHZXJhbGR0b24gQWlycG9ydApHcmFmdG9uIEFpcnBvcnQKRWFzdCBUZXhhcyBSZWdpb25hbCBBaXJwb3J0Cldva2FsIEZpZWxkIEdsYXNnb3cgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkdoYXQgQWlycG9ydApHaWxnaXQgQWlycG9ydApMYSBMYWd1bmEgQWlycG9ydApNaWQgRGVsdGEgUmVnaW9uYWwgQWlycG9ydApHbG91Y2VzdGVyc2hpcmUgQWlycG9ydApHZW1lbmEgQWlycG9ydApMYSBHb21lcmEgQWlycG9ydApHb3Jha2hwdXIgQWlycG9ydApUYW5jcmVkbyBUaG9tYXMgZGUgRmFyaWEgQWlycG9ydApKdWFuIENhc2lhbm8gQWlycG9ydApTZXltb3VyIEFpcnBvcnQKR3JhY2lvc2EgQWlycG9ydApHb2xkZW4gVHJpYW5nbGUgUmVnaW9uYWwgQWlycG9ydApHdW5uaXNvbiBDcmVzdGVkIEJ1dHRlIFJlZ2lvbmFsIEFpcnBvcnQKQ29yb25lbCBBbHRpbm8gTWFjaGFkbyBkZSBPbGl2ZWlyYSBBaXJwb3J0Ckd3YWxpb3IgQWlycG9ydApDYXBpdMOhbiBkZSBBdi4gRW1pbGlvIEJlbHRyw6FuIEFpcnBvcnQKSGFjaGlqb2ppbWEgQWlycG9ydApIYW1hZGFuIEFpcnBvcnQKWWFtcGEgVmFsbGV5IEFpcnBvcnQKTWFlIEhvbmcgU29uIEFpcnBvcnQKUmFuZ2UgUmVnaW9uYWwgQWlycG9ydApIb3JuIElzbGFuZCBBaXJwb3J0Ckhva2l0aWthIEFpcmZpZWxkCkhlbWF2YW4gQWlycG9ydApIYW5hIEFpcnBvcnQKTGVhIENvdW50eSBSZWdpb25hbCBBaXJwb3J0CkhvbWVyIEFpcnBvcnQKSHVyb24gUmVnaW9uYWwgQWlycG9ydApNYmV5YSBBaXJwb3J0CkhvdGFuIEFpcnBvcnQKQnVndW5ndSBBaXJwb3J0CkFsZmVyZXogRmFwIERhdmlkIEZpZ3Vlcm9hIEZlcm5hbmRpbmkgQWlycG9ydApLaG92ZCBBaXJwb3J0ClR3ZWVkIE5ldyBIYXZlbiBBaXJwb3J0CkhhdnJlIENpdHkgQ291bnR5IEFpcnBvcnQKSHlkYWJ1cmcgU2VhcGxhbmUgQmFzZQpJZ2Fya2EgQWlycG9ydApTaWFyZ2FvIEFpcnBvcnQKVHVub3NobmEgQWlycG9ydApJYmFkYW4gQWlycG9ydApDaWNpYSBBaXJwb3J0CsONc2FmasO2csOwdXIgQWlycG9ydApJdmFuby1GcmFua2l2c2sgSW50ZXJuYXRpb25hbCBBaXJwb3J0CklnaXVnaWcgQWlycG9ydApJbGFtIEFpcnBvcnQKSWtpIEFpcnBvcnQKTmlrb2xza2kgQWlyIFN0YXRpb24KVGlrc2kgQWlycG9ydApMbGVpZGEtQWxndWFpcmUgQWlycG9ydApJbGlhbW5hIEFpcnBvcnQKw45sZSBkZXMgUGlucyBBaXJwb3J0Cklsb3JpbiBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSXNsYXkgQWlycG9ydApJb2FubmluYSBBaXJwb3J0ClN1bHRhbiBBemxhbiBTaGFoIEFpcnBvcnQKU2FuIEx1aXMgQWlycG9ydApXaWxsaWFtc3BvcnQgUmVnaW9uYWwgQWlycG9ydApDYXBpdGFuIFYgQSBBbG1vbmFjaWQgQWlycG9ydApLaXJrc3ZpbGxlIFJlZ2lvbmFsIEFpcnBvcnQKVGFwdXJ1cXVhcmEgQWlycG9ydApTw7xsZXltYW4gRGVtaXJlbCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKSXRhaXR1YmEgQWlycG9ydApOaXVlIEludGVybmF0aW9uYWwgQWlycG9ydApJd2FtaSBBaXJwb3J0Ckl3YWt1bmkgTWFyaW5lIENvcnBzIEFpciBTdGF0aW9uCkJlbGdhdW0gQWlycG9ydApJenVtbyBBaXJwb3J0CkVsIExlbmNlcm8gQWlycG9ydApKb25lc2Jvcm8gTXVuaWNpcGFsIEFpcnBvcnQKSmFtbmFnYXIgQWlycG9ydApKb3BsaW4gUmVnaW9uYWwgQWlycG9ydApOYXhvcyBBaXJwb3J0CkpvZW5zdXUgQWlycG9ydApKb2xvIEFpcnBvcnQKWWFrdWJ1IEdvd29uIEFpcnBvcnQKSmktUGFyYW7DoSBBaXJwb3J0CkphcXXDqSBBaXJwb3J0ClNraWF0aG9zIElzbGFuZCBOYXRpb25hbCBBaXJwb3J0Ckplc3NvcmUgQWlycG9ydApTeXJvcyBBaXJwb3J0CkthZHVuYSBBaXJwb3J0CkthamFhbmkgQWlycG9ydApLdXVzYW1vIEFpcnBvcnQKS2FpdGFpYSBBaXJwb3J0Ckthd3Rob3VuZyBBaXJwb3J0CkthbyBBaXJwb3J0Ckt1cWEgQWlycG9ydApLb2dnYWxhIEFpcnBvcnQKU2thcmR1IEFpcnBvcnQKTmVwYWxndW5qIEFpcnBvcnQKRmFsc2UgUGFzcyBBaXJwb3J0Ckthc3RhbW9udSBBaXJwb3J0CktpbmdzY290ZSBBaXJwb3J0CktvZ2FseW0gSW50ZXJuYXRpb25hbCBBaXJwb3J0CkthbmdkaW5nIEFpcnBvcnQKS2hvcmFtIEFiYWQgQWlycG9ydApLaGFzYWIgQWlyIEJhc2UKS3Jpc3RpYW5zdGFkIEFpcnBvcnQKS2VyaWtlcmkgQWlycG9ydApLaXRha3nFq3NoxasgQWlycG9ydApLbGF3b2NrIEFpcnBvcnQKS2FtZW1iZSBBaXJwb3J0Ckt1bWFzaSBBaXJwb3J0CktvbsOpIEFpcnBvcnQKTmFraG9uIFBoYW5vbSBBaXJwb3J0ClNpaGFub3VrdmlsbGUgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBlcnJ5dmlsbGUgQWlycG9ydApBa3V0YW4gU2VhcGxhbmUgQmFzZQpLYXJ1cCBBaXJwb3J0CkthcmFtYXkgQWlycG9ydApLYXN0b3JpYSBOYXRpb25hbCBBaXJwb3J0CktlcnRlaCBBaXJwb3J0CktpdGFsZSBBaXJwb3J0Ckthc2lnbHVrIEFpcnBvcnQKS3VvcGlvIEFpcnBvcnQKS3VsbHUgTWFuYWxpIEFpcnBvcnQKS3Vuc2FuIEFpciBCYXNlCktpbmcgQ292ZSBBaXJwb3J0Cktpcm92c2stQXBhdGl0eSBBaXJwb3J0Ckt3ZXRobHVrIEFpcnBvcnQKS2FybHVrIEFpcnBvcnQKS3lhdWtweXUgQWlycG9ydApLeXp5bCBBaXJwb3J0CkZpbGlwcG9zIEFpcnBvcnQKWmFmZXIgQWlycG9ydApLYXN0ZWxvcml6byBBaXJwb3J0Ckxhbm5pb24tQ8O0dGUgZGUgR3Jhbml0IEFpcnBvcnQKTG9zIEFsYW1vcyBBaXJwb3J0Ckxhb2FnIEludGVybmF0aW9uYWwgQWlycG9ydApMYXJhbWllIFJlZ2lvbmFsIEFpcnBvcnQKTGF3dG9uIEZvcnQgU2lsbCBSZWdpb25hbCBBaXJwb3J0Ck5vcnRoIFBsYXR0ZSBSZWdpb25hbCBBaXJwb3J0IExlZSBCaXJkIEZpZWxkCkxvbmd5YW4gR3VhbnpoaXNoYW4gQWlycG9ydApMYWhhZCBEYXR1IEFpcnBvcnQKTGVhcm1vbnRoIEFpcnBvcnQKQ29yb25lbCBIb3LDoWNpbyBkZSBNYXR0b3MgQWlycG9ydApMZSBIYXZyZSBPY3RldmlsbGUgQWlycG9ydApMZW9uIEFpcnBvcnQKTGFuZCdzIEVuZCBBaXJwb3J0CkxhIEZyaWEgQWlycG9ydApEZWFkbWFuJ3MgQ2F5IEFpcnBvcnQKTG9kamEgQWlycG9ydApMYWtlYmEgSXNsYW5kIEFpcnBvcnQKTG9raWNob2dnaW8gQWlycG9ydApMaW1iYW5nIEFpcnBvcnQKTGludHNhbmcgQWlyZmllbGQKTGFuY2FzdGVyIEFpcnBvcnQKTG9laSBBaXJwb3J0CkxhIFBlZHJlcmEgQWlycG9ydApMYW1wYW5nIEFpcnBvcnQKTGUgUHV5LUxvdWRlcyBBaXJwb3J0CkNhdWNheWEgQWlycG9ydApMaXNtb3JlIEFpcnBvcnQKR2hhZGFtZXMgRWFzdCBBaXJwb3J0CkFsdGFpIEFpcnBvcnQKTG9yZXRvIEludGVybmF0aW9uYWwgQWlycG9ydApMdWRoaWFuYSBBaXJwb3J0Ckx1ZW5hIEFpcnBvcnQKQ2FwZSBMaXNidXJuZSBMUlJTIEFpcnBvcnQKU3l1a3VyYW4gQW1pbnVkZGluIEFtaXIgQWlycG9ydApHeXVtcmkgU2hpcmFrIEFpcnBvcnQKTHVhbmcgTmFtdGhhIEFpcnBvcnQKTHluY2hidXJnIFJlZ2lvbmFsIFByZXN0b24gR2xlbm4gRmllbGQKRmFpc2FsYWJhZCBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTMOhemFybyBDw6FyZGVuYXMgQWlycG9ydApHZW5lcmFsIFNlcnZhbmRvIENhbmFsZXMgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hZSBTb3QgQWlycG9ydApFdWdlbmlvIE1hcmlhIERlIEhvc3RvcyBBaXJwb3J0Ck1vbmJldHN1IEFpcnBvcnQKTWFuaXN0ZWUgQ28gQmxhY2tlciBBaXJwb3J0Ck1vaXNlcyBSLiBFc3Bpbm9zYSBBaXJwb3J0Ck1lcmNlZCBSZWdpb25hbCBNYWNyZWFkeSBGaWVsZApNYyBDb29rIEJlbiBOZWxzb24gUmVnaW9uYWwgQWlycG9ydApBbGJlcnRvIEFsY29sdW1icmUgQWlycG9ydApNY0FydGh1ciBSaXZlciBNaW5lIEFpcnBvcnQKTWVuZGkgQWlycG9ydApFbG95IEFsZmFybyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKTWFyw6kgQWlycG9ydApLZXkgRmllbGQKTWZ1d2UgQWlycG9ydApNYXJnYXRlIEFpcnBvcnQKTWFuZ2FpYSBJc2xhbmQgQWlycG9ydApNaWxpbmdpbWJpIEFpcnBvcnQKTW9jb3B1bGxpIEFpcnBvcnQKTWFubmhlaW0tQ2l0eSBBaXJwb3J0Ck11c2tlZ29uIENvdW50eSBBaXJwb3J0Ck1vcGFoIEFpcnBvcnQKTWlsb3MgQWlycG9ydApNYW5sZXkgSG90IFNwcmluZ3MgQWlycG9ydApNYW1tb3RoIFlvc2VtaXRlIEFpcnBvcnQKTWFpbyBBaXJwb3J0Ck1lbGFuZ2d1YW5lIEFpcnBvcnQKTW9kZXN0byBDaXR5IENvLUhhcnJ5IFNoYW0gRmllbGQKTWl0aWFybyBJc2xhbmQgQWlycG9ydApNb3VudGFpbiBWaWxsYWdlIEFpcnBvcnQKTWVrZWxlIEFpcnBvcnQKQWxiZXJ0byBDYXJuZXZhbGxpIEFpcnBvcnQKTW9yZWUgQWlycG9ydApOb3J0aHdlc3QgQWxhYmFtYSBSZWdpb25hbCBBaXJwb3J0Ck1hc3NlbmEgSW50ZXJuYXRpb25hbCBSaWNoYXJkcyBGaWVsZApNb3Nob2VzaG9lIEkgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck1hc3Nhd2EgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck5hbWliZSBBaXJwb3J0Ck1vbnRyb3NlIFJlZ2lvbmFsIEFpcnBvcnQKTWV0bGFrYXRsYSBTZWFwbGFuZSBCYXNlCk1hdHNhcGhhIEFpcnBvcnQKTWluYXRpdGzDoW4vQ29hdHphY29hbGNvcyBOYXRpb25hbCBBaXJwb3J0CldhaW1lYSBLb2hhbGEgQWlycG9ydApNYXVrZSBBaXJwb3J0CldpbGxpYW1zb24gQ291bnR5IFJlZ2lvbmFsIEFpcnBvcnQKTWFld28tTmFvbmUgQWlycG9ydApNw7Zyw7ZuIEFpcnBvcnQKTXlzb3JlIEFpcnBvcnQKTXR3YXJhIEFpcnBvcnQKTGEgTnViaWEgQWlycG9ydApOYWhhIEFpcnBvcnQKTmFyYXRoaXdhdCBBaXJwb3J0Ck5pa29sYWkgQWlycG9ydApRdWV0emFsY8OzYXRsIEludGVybmF0aW9uYWwgQWlycG9ydApOZWxzb24gTGFnb29uIEFpcnBvcnQKWGlueXVhbiBOYWxhdGkgQWlycG9ydApTaW5vcCBBaXJwb3J0ClJleWVzIE11cmlsbG8gQWlycG9ydApOb3Jya8O2cGluZyBBaXJwb3J0Ck5ha2hvbiBTaSBUaGFtbWFyYXQgQWlycG9ydApOb3RvIEFpcnBvcnQKUmFuYWkgQWlycG9ydApCZW5pdG8gU2FsYXMgQWlycG9ydApOYXJ2aWsgRnJhbW5lcyBBaXJwb3J0ClN1bnlhbmkgQWlycG9ydApPcmFuZ2UgQWlycG9ydApDYWNvYWwgQWlycG9ydApUb2thY2hpLU9iaWhpcm8gQWlycG9ydApJdHRvcXFvcnRvb3JtaWl0IEhlbGlwb3J0CkJvZGF5Ym8gQWlycG9ydApPdWRvbXNheSBBaXJwb3J0CsOWcm5za8O2bGRzdmlrIEFpcnBvcnQKT2dkZW4gSGluY2tsZXkgQWlycG9ydApFdWdlbmUgRi4gQ29ycmVpcmEgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ck9nZGVuc2J1cmcgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkJlc2xhbiBBaXJwb3J0Ck9zaGltYSBBaXJwb3J0Ck9rc2liaWwgQWlycG9ydArDmHJsYW5kIEFpcnBvcnQKU2VuYWRvcmEgRXVuaWNlIE1pY2hlbGVzIEFpcnBvcnQKTCBNIENsYXl0b24gQWlycG9ydApPbHltcGljIERhbSBBaXJwb3J0Ck1vc3RhciBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKT3JhZGVhIEludGVybmF0aW9uYWwgQWlycG9ydApPbmRhbmd3YSBBaXJwb3J0Ck9kYXRlIE5vc2hpcm8gQWlycG9ydApPcnNrIEFpcnBvcnQKQmFya2xleSBSZWdpb25hbCBBaXJwb3J0CkhlYWx5IFJpdmVyIEFpcnBvcnQKUGFyb3MgTmF0aW9uYWwgQWlycG9ydApQYXVsbyBBZm9uc28gQWlycG9ydApQYXJhYnVyZG9vIEFpcnBvcnQKUHV0YW8gQWlycG9ydApQaWVkcmFzIE5lZ3JhcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKRWFzdGVybiBPcmVnb24gUmVnaW9uYWwgQXQgUGVuZGxldG9uIEFpcnBvcnQKUGV0cm96YXZvZHNrIEFpcnBvcnQKSm/Do28gU2ltw7VlcyBMb3BlcyBOZXRvIEludGVybmF0aW9uYWwgQWlycG9ydApQZW56YSBBaXJwb3J0ClBhcnNhYmFkZSBNb2doYW4gQWlycG9ydApQaXR0IEdyZWVudmlsbGUgQWlycG9ydApIZW5kcmlrIFZhbiBFY2sgQWlycG9ydApIYXR0aWVzYnVyZyBMYXVyZWwgUmVnaW9uYWwgQWlycG9ydApQb2NhdGVsbG8gUmVnaW9uYWwgQWlycG9ydApQYXJpbnRpbnMgQWlycG9ydApQaWxvdCBQb2ludCBBaXJwb3J0CkNhcGl0w6FuIEZBUCBHdWlsbGVybW8gQ29uY2hhIEliZXJpY28gSW50ZXJuYXRpb25hbCBBaXJwb3J0ClBvaW50IExheSBMUlJTIEFpcnBvcnQKUGFuamd1ciBBaXJwb3J0Ck1pZCBPaGlvIFZhbGxleSBSZWdpb25hbCBBaXJwb3J0ClBva2hhcmEgQWlycG9ydApQZWxsc3RvbiBSZWdpb25hbCBBaXJwb3J0IG9mIEVtbWV0IENvdW50eSBBaXJwb3J0ClBvcnQgTGluY29sbiBBaXJwb3J0CkVsIFRlaHVlbGNoZSBBaXJwb3J0ClBhbXBsb25hIEFpcnBvcnQKUG9ydCBHZW50aWwgQWlycG9ydApDYXBpdGFuIE5pY29sYXMgUm9qYXMgQWlycG9ydApQYWdvIFBhZ28gSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckd1aWxsZXJtbyBMZcOzbiBWYWxlbmNpYSBBaXJwb3J0Ck5vcnRoZXJuIE1haW5lIFJlZ2lvbmFsIEFpcnBvcnQgYXQgUHJlc3F1ZSBJc2xlCkdlbmVyYWwgVXJxdWl6YSBBaXJwb3J0CkVybmVzdCBBLiBMb3ZlIEZpZWxkClBocmFlIEFpcnBvcnQKUHJhc2xpbiBBaXJwb3J0Ckthc2lndW5jdSBBaXJwb3J0ClBvcnRzbW91dGggSW50ZXJuYXRpb25hbCBhdCBQZWFzZSBBaXJwb3J0CkxpYmVydGFkb3IgR3JhbCBEIEpvc2UgRGUgU2FuIE1hcnRpbiBBaXJwb3J0ClBvbG9rd2FuZSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUG9ydCBIZWlkZW4gQWlycG9ydApQb3J0bGFuZCBBaXJwb3J0ClBsYXRpbnVtIEFpcnBvcnQKUHVlYmxvIE1lbW9yaWFsIEFpcnBvcnQKUHVlcnRvIE9iYWxkaWEgQWlycG9ydApQb3J0IEF1Z3VzdGEgQWlycG9ydApFbCBFbWJydWpvIEFpcnBvcnQKUHJvdmluY2V0b3duIE11bmljaXBhbCBBaXJwb3J0ClBldmVrIEFpcnBvcnQKUHVlcnRvIEVzY29uZGlkbyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKUG9ydG8gU2FudG8gQWlycG9ydApDYWNpcXVlIEFyYW1hcmUgQWlycG9ydApNYWUgSG9uZyBTb24gQWlycG9ydApQaWV0ZXJtYXJpdHpidXJnIEFpcnBvcnQKQWt3YSBJYm9tIEludGVybmF0aW9uYWwgQWlycG9ydApSYWZoYSBEb21lc3RpYyBBaXJwb3J0ClJhamtvdCBBaXJwb3J0ClJpY2hhcmRzIEJheSBBaXJwb3J0CkFsbWlyYW50ZSBQYWRpbGxhIEFpcnBvcnQKUmljaG1vbmQgQWlycG9ydApSZWRkaW5nIE11bmljaXBhbCBBaXJwb3J0ClJlc2lzdGVuY2lhIEludGVybmF0aW9uYWwgQWlycG9ydApHb3Juby1BbHRheXNrIEFpcnBvcnQKQnVyZ29zIEFpcnBvcnQKVGVybWFzIGRlIFLDrW8gSG9uZG8gaW50ZXJuYXRpb25hbCBBaXJwb3J0CkNhcGl0w6FuIEF2LiBTZWxpbiBaZWl0dW4gTG9wZXogQWlycG9ydApSaXZlcnRvbiBSZWdpb25hbCBBaXJwb3J0CkxvZ3Jvw7FvLUFnb25jaWxsbyBBaXJwb3J0Cktub3ggQ291bnR5IFJlZ2lvbmFsIEFpcnBvcnQKUmVubmVsbC9UaW5nb2EgQWlycG9ydApCb3JuaG9sbSBBaXJwb3J0ClJvaSBFdCBBaXJwb3J0Ck1hZXN0cm8gTWFyaW5obyBGcmFuY28gQWlycG9ydApSb3N3ZWxsIEludGVybmF0aW9uYWwgQWlyIENlbnRlciBBaXJwb3J0ClNpciBDaGFybGVzIEdhZXRhbiBEdXZhbCBBaXJwb3J0ClLDuHJvcyBBaXJwb3J0ClJvY2sgU291bmQgQWlycG9ydApSb3R1bWEgQWlycG9ydApBcnVhIEFpcnBvcnQKTWFyYXUgQWlycG9ydApSdXRsYW5kIC0gU291dGhlcm4gVmVybW9udCBSZWdpb25hbCBBaXJwb3J0CkdlbmVyYWwgTGVpdGUgZGUgQ2FzdHJvIEFpcnBvcnQKUm92YW5pZW1pIEFpcnBvcnQKUm94YXMgQWlycG9ydApTdG9ja3RvbiBNZXRyb3BvbGl0YW4gQWlycG9ydApTb2NvdHJhIEludGVybmF0aW9uYWwgQWlycG9ydApTYW4gQ3Jpc3TDs2JhbCBBaXJwb3J0ClNhbnRhIENydXovR3JhY2lvc2EgQmF5L0x1b3ZhIEFpcnBvcnQKVmljZWNvbW9kb3JvIEFuZ2VsIEQuIExhIFBheiBBcmFnb27DqXMgQWlycG9ydApTYW5hbmRhaiBBaXJwb3J0ClNhbmQgUG9pbnQgQWlycG9ydApTaWRuZXkgLSBSaWNobGFuZCBSZWdpb25hbCBBaXJwb3J0ClPDo28gRmlsaXBlIEFpcnBvcnQKU2F1Y2UgVmllam8gQWlycG9ydApTw7huZGVyYm9yZyBBaXJwb3J0ClNoaWxsb25nIEFpcnBvcnQKTmFua2kgU2hpcmFoYW1hIEFpcnBvcnQKU2hlcmlkYW4gQ291bnR5IEFpcnBvcnQKU2hhZ2VsdWsgQWlycG9ydApKb3JnZSBFLiBHb256YWxleiBUb3JyZXMgQWlycG9ydApTYW4gSm9zZSBBaXJwb3J0ClPDo28gR2FicmllbCBkYSBDYWNob2VpcmEgQWlycG9ydApTYW4gQW5nZWxvIFJlZ2lvbmFsIE1hdGhpcyBGaWVsZApTa2llbiBBaXJwb3J0ClNhZGlxIEFidWJha2FyIElJSSBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKQWRpcm9uZGFjayBSZWdpb25hbCBBaXJwb3J0ClNhbGFtYW5jYSBBaXJwb3J0ClNhbGluYSBNdW5pY2lwYWwgQWlycG9ydApTbGVldG11dGUgQWlycG9ydApTYWx0IENheSBBaXJwb3J0ClN0IE1pY2hhZWwgQWlycG9ydApTdGVsbGEgTWFyaXMgQWlycG9ydApTYWtvbiBOYWtob24gQWlycG9ydApTYW50YSBFbGVuYSBkZSBVYWlyZW4gQWlycG9ydApTYW4gVG9tw6kgQWlycG9ydApTaGVwcGFyZCBBaXIgRm9yY2UgQmFzZS1XaWNoaXRhIEZhbGxzIE11bmljaXBhbCBBaXJwb3J0ClNhcmEgQWlycG9ydApNYmFuemEgQ29uZ28gQWlycG9ydApTYW50YSBUZXJlemluaGEgQWlycG9ydApTYXR1IE1hcmUgQWlycG9ydApTaW91eCBHYXRld2F5IENvbC4gQnVkIERheSBGaWVsZApTYXZvbmxpbm5hIEFpcnBvcnQKU2FuIEFudG9uaW8gRGVsIFRhY2hpcmEgQWlycG9ydApTw6NvIEbDqWxpeCBkbyBYaW5ndSBBaXJwb3J0ClB1J2VyIFNpbWFvIEFpcnBvcnQKU2hvbmFpIEFpcnBvcnQKVG9iaWFzIEJvbGFub3MgSW50ZXJuYXRpb25hbCBBaXJwb3J0ClRhZ2JpbGFyYW4gQWlycG9ydApUYXJ0dSBBaXJwb3J0CldheW5lc3ZpbGxlLVN0LiBSb2JlcnQgUmVnaW9uYWwgRm9ybmV5IGZpZWxkCkNhcGl0YW4gRkFQIFBlZHJvIENhbmdhIFJvZHJpZ3VleiBBaXJwb3J0ClRhYmF0aW5nYSBBaXJwb3J0CkRvbnNrb3llIEFpcnBvcnQKVHJlYXN1cmUgQ2F5IEFpcnBvcnQKVGFjaGVuZyBBaXJwb3J0CkxhIEZsb3JpZGEgQWlycG9ydApUcmF0IEFpcnBvcnQKVGV0ZXJib3JvIEFpcnBvcnQKQ2hlaWtoIExhcmJpIFTDqWJlc3NpIEFpcnBvcnQKVGVraXJkYcSfIMOHb3JsdSBBaXJwb3J0ClRvbmdvYSBBaXJwb3J0ClRpbmdvIE1hcmlhIEFpcnBvcnQKVG91Z2dvdXJ0IFNpZGkgTWFkaGkgQWlycG9ydApUcm9sbGjDpHR0YW4tVsOkbmVyc2JvcmcgQWlycG9ydApTdWtob3RoYWkgQWlycG9ydApUaHVsZSBBaXIgQmFzZQpUaW1hcnUgQWlycG9ydApUYWtvcmFkaSBBaXJwb3J0ClRha2Fwb3RvIEFpcnBvcnQKVG9rdXNoaW1hIEFpcnBvcnQvSk1TREYgQWlyIEJhc2UKVGF0YWxpbmEgTFJSUyBBaXJwb3J0ClR1bWxpbmcgVGFyIEFpcnBvcnQKVGFtYWxlIEFpcnBvcnQKVHJvbWJldGFzIEFpcnBvcnQKVGFtd29ydGggQWlycG9ydApSYWphIEhhamkgRmlzYWJpbGlsbGFoIEludGVybmF0aW9uYWwgQWlycG9ydApUYWluYW4gQWlycG9ydApUb2dpYWsgQWlycG9ydApUb3VobyBBaXJwb3J0ClRhcmtvLVNhbGUgQWlycG9ydApUaXJlZSBBaXJwb3J0CkNoaW5hIEJheSBBaXJwb3J0CkNhcGl0YW4gRkFQIENhcmxvcyBNYXJ0aW5leiBEZSBQaW5pbGxvcyBJbnRlcm5hdGlvbmFsIEFpcnBvcnQKVHJhbmcgQWlycG9ydApUYW4gVGFuIEFpcnBvcnQKVG90dG9yaSBBaXJwb3J0CkFlcm90b3J0dWd1ZXJvIEFpcnBvcnQKVGFpdHVuZyBBaXJwb3J0ClRlbmllbnRlIENvcm9uZWwgTHVpcyBhIE1hbnRpbGxhIEFpcnBvcnQKVGVuaWVudGUgQmVuamFtaW4gTWF0aWVuem8gQWlycG9ydApUdWd1ZWdhcmFvIEFpcnBvcnQKVHVyYWlmIERvbWVzdGljIEFpcnBvcnQKVGhpZWYgUml2ZXIgRmFsbHMgUmVnaW9uYWwgQWlycG9ydApKb3NsaW4gRmllbGQgTWFnaWMgVmFsbGV5IFJlZ2lvbmFsIEFpcnBvcnQKVGV4YXJrYW5hIFJlZ2lvbmFsIFdlYmIgRmllbGQKVXpoaG9yb2QgSW50ZXJuYXRpb25hbCBBaXJwb3J0Ckt1bWVqaW1hIEFpcnBvcnQKVXRpbGEgQWlycG9ydApRdWluY3kgUmVnaW9uYWwgQmFsZHdpbiBGaWVsZApRdWltcGVyLUNvcm5vdWFpbGxlIEFpcnBvcnQKVWt1bmRhIEFpcnN0cmlwClVzdC1LdXQgQWlycG9ydApVbGdpaSBNb25nb2xlaSBBaXJwb3J0ClVsYWFuZ29tIEFpcnBvcnQKVXVtbWFubmFxIEhlbGlwb3J0ClJhbm9uZyBBaXJwb3J0Ckt1cmVzc2FhcmUgQWlycG9ydApSdWJlbSBCZXJ0YSBBaXJwb3J0CktoYW5rYWxhIEFpciBCYXNlCkt1cnNrIEVhc3QgQWlycG9ydApOb3J0aGVhc3QgRmxvcmlkYSBSZWdpb25hbCBBaXJwb3J0CksuIEQuIE1hdGFuemltYSBBaXJwb3J0Ck55YWxhIEFpcnBvcnQKVXl1bmkgQWlycG9ydApWYW51YSBCYWxhdnUgQWlycG9ydApWaWN0b3JpYSBSZWdpb25hbCBBaXJwb3J0Ck92ZGEgSW50ZXJuYXRpb25hbCBBaXJwb3J0CkxlaXJpbiBBaXJwb3J0ClZhbGRleiBQaW9uZWVyIEZpZWxkClZlcm5hbCBSZWdpb25hbCBBaXJwb3J0ClZpamF5YXdhZGEgQWlycG9ydApWaWxsYSBHYXJ6w7NuIEFpcnBvcnQKS2FucHVyIENpdmlsIEFpcnBvcnQKVmlubnl0c2lhL0dhdnlyeXNoaXZrYSBBaXJwb3J0ClZpc2FsaWEgTXVuaWNpcGFsIEFpcnBvcnQKUmFjaCBHaWEgQWlycG9ydApWYWxkb3N0YSBSZWdpb25hbCBBaXJwb3J0ClZhbGVzZGlyIEFpcnBvcnQKRHIuIEFudG9uaW8gTmljb2zDoXMgQnJpY2XDsW8gQWlycG9ydApBbmdsZXNleSBBaXJwb3J0CkNoaW1vaW8gQWlycG9ydApWaXJhYyBBaXJwb3J0CkFsZm9uc28gTMOzcGV6IFB1bWFyZWpvIEFpcnBvcnQKVmVsaWtpeSBVc3R5dWcgQWlycG9ydApXYW5nYW51aSBBaXJwb3J0CldhcGVuYW1hbmRhIEFpcnBvcnQKQmVhdmVyIEFpcnBvcnQKV2VpcGEgQWlycG9ydApVbWJ1IE1laGFuZyBLdW5kYSBBaXJwb3J0CldoYWthdGFuZSBBaXJwb3J0Cldvbmp1L0hvZW5nc2VvbmcgQWlyIEJhc2UgKEstMzgvSy00NikKV2FsYWhhIEFpcnBvcnQKU2VsYXdpayBBaXJwb3J0Ck1hbmFuYXJhIE5vcmQgQWlycG9ydApXYW1lbmEgQWlycG9ydApOYWdhIEFpcnBvcnQKV29ybGFuZCBNdW5pY2lwYWwgQWlycG9ydApXZXN0cG9ydCBBaXJwb3J0CldoeWFsbGEgQWlycG9ydApIYW1idXJnLUZpbmtlbndlcmRlciBBaXJwb3J0CkthbmdpcXN1YWx1amp1YXEgKEdlb3JnZXMgUml2ZXIpIEFpcnBvcnQKWGllbmcgS2hvdWFuZyBBaXJwb3J0ClRoYXJnb21pbmRhaCBBaXJwb3J0CkJyYW5kb24gTXVuaWNpcGFsIEFpcnBvcnQKTmFpbiBBaXJwb3J0Cllhc291aiBBaXJwb3J0Cldla3dlw6h0w6wgQWlycG9ydApGb3J0IFNpbXBzb24gQWlycG9ydApLaW5nc3RvbiBOb3JtYW4gUm9nZXJzIEFpcnBvcnQKR3Jpc2UgRmlvcmQgQWlycG9ydApBcnhhbiBZaSdlcnNoaSBBaXJwb3J0Cllha2ltYSBBaXIgVGVybWluYWwgTWNBbGxpc3RlciBGaWVsZApLaW1taXJ1dCBBaXJwb3J0CldoYXTDrCBBaXJwb3J0Ckxsb3lkbWluc3RlciBBaXJwb3J0Cllhbmd5YW5nIEludGVybmF0aW9uYWwgQWlycG9ydApPZ29raSBQb3N0IEFpcnBvcnQKWW9sYSBBaXJwb3J0ClBhdWxhdHVrIChOb3JhIEFsaXFhdGNoaWFsdWsgUnViZW4pIEFpcnBvcnQKUGVhd2FudWNrIEFpcnBvcnQKUHJpbmNlIFJ1cGVydCBBaXJwb3J0ClBvd2VsbCBSaXZlciBBaXJwb3J0CkxldGhicmlkZ2UgQ291bnR5IEFpcnBvcnQKUmFlIExha2VzIEFpcnBvcnQKVHVrdG95YWt0dWsgQWlycG9ydApZdXNodSBCYXRhbmcgQWlycG9ydApRaWtpcXRhcmp1YXEgQWlycG9ydApWaWN0b3JpYSBIYXJib3VyIFNlYXBsYW5lIEJhc2UKQ29vbWEgSG9zcGl0YWwgSGVsaXBhZApNZWRpY2luZSBIYXQgQWlycG9ydApQZW50aWN0b24gQWlycG9ydApTYW5kc3BpdCBBaXJwb3J0CkNocmlzIEhhZGZpZWxkIEFpcnBvcnQKVHJhaWwgQWlycG9ydApGb3J0IE1jcGhlcnNvbiBBaXJwb3J0CktlZ2Fza2EgQWlycG9ydApNYXNzZXQgQWlycG9ydApOZXdtYW4gQWlycG9ydApaaGFuZ2ppYWtvdSBOaW5neXVhbiBBaXJwb3J0ClBpZXJyZWZvbmRzIEFpcnBvcnQ=";
const LAND_B64="aQUAABIAAwAEAAMA5AEKABIAJgAhAAsACQAPAAoAFAATABIAEQAUAA8ADQAPAAkAGAALABwADwAdAAkADQAXAA8AHQAMAA0AHQANAAsACAAJAAcABwAWAA8AEQANABoACQAMAA8AFQALABUAEAAQAAoAKAAPABAABwAZABQAEAARABYABwAJAB4AEwAKAA0AEAAIACwAEgAMACQACgAVABEAFQAJABcAEgAfAA0AKAAVADoAFwAhACMALgAKABEAZgCBAEwAVQDEAHIAOgBfAKcARgA5AEIAOgCPABoAPAAPABkAHgBbAAMABgADAAwADwAoABwATgBJAEkALgB6ABgAFQAZABIALgA0ABoAuQBoAHUAhAAEAAQABAADAAQABAAEAAQAAwAEAAMABAADAAMABAAEAAQABAAEAAYABAAEAAQABAADAAQAAwADAAMABAAEAAMABAADAAMABAADAAQAAwAEAAQAAwADAAQABQAEAAQABAADAAMABAAEAAMABAAEAAMABAAEAAQABAADAAMAAwADAAQABAAFAAkABAAOAAYABAAHAAYABAAEAAQABAAEAAUABwAEAAQAAwAIAAQABQAFAAQAAwAEAAYACAAFAAYABAAGAAQABQAFAAcABAAFAAQAAwAEAAYABAAFAAgABQAFAAYACAAKAAUABgANAAUABAAEAAUABAAIAAMACAAEAAUABAAJAAMACAAEAAgAAwAEAAUACgADAAUABAAFAAUABgAIAAQACwAFAAMABQAGAAQACQAGAAUABAAEAAMABAAEAAYABAAGAAUABwAHAAYABAAEAAcABgAJABgACAAEAAMABwAEAAUABAAJAAQADAALAAMABAADAAUAAwADAAUABAAEAAcABAAMAAQAAwAKAAQACQAJAAMACAAEAAQABAAEAAYABgAHAAQABAADABUACQALAAMABwAFAAgABQAKAAQAEgAIAAQAAwADAAcABAADAAMAAwAEAAQABQAKAAMABAADAAoABQADAAMACAAEAAQABQADAAQABgAEAAQABAADAAQAAwAEAAYAAwADAAYABQAEAAQABwAFAAcABAAJAAQABAAEAAcABgALAAoABAAFAAUABAALAAMABwAFAAQABAAGAAQAAwAEAAMABAAEAA4AAwADAAcACAAEAAQABAAEAAMAAwAEAAQABAAEAAcAAwAMAAMAAwADAAgACgAEAAMAAwAEAAUAAwAEAAMABgAGAAgABAAPAAQAAwAEAAQACgAFAAMAAwAEAAQABAAEAAcABAAFAAgABAAIAAUABAAHAAYABAAEAAQABQAEAAQABAAEAAMACgAHAAMABQADAAMABAADAAMABAAEAAQAAwAKAAQAAwAEAAMABQAFAAYABQAHAAUABQAEAAYABwAEAAMACgAFAAUABAAEAAMABwAHAAQABAAQAAQABwAEAAMABAAEAA0ACAAMAAkABAAFAAQAAwAFAA8ACwAFAAYABQAEAAoAAwAPAAMABAAIAAMAAwAEAAQABAADAAMACgAGAAQABQADAAoABAAGAAYABAAHAAgACAAEAAUABAADAAQABAAFAAQAAwAIAAQABAADAAkAAwAEAAcABAAEAAUABQAEAAMABAAEAAQACAADAAQACAAHAAUACwADAAMABAAJAAUABAAEAAUACAAGAAMABgAEAAQABAAEAAwABQAEAAQABQAEAAQABgADAAwACwAEAAgABAAEAAQADAAEAAgACAAEAAQABgAFAAQABAADAAQACQAFAAQABQAFAAYABQAFAAQAAwADAAQABAADAAgABAAEAAYABQAIAAgAAwAIAAQACQAEAAQAAwAEAAYADQAEAAgABAAEAAkABQAFAAQADAAEAAUABAAFAAQABAAGAAQABAAIAAMAAwAEAAMABAAHAAQABAAEAAQABQADAAUABAAEAAQABgADAAcABQAFAAYABAAEAAMABAAEAAQAAwADAAQAAwAFAAMAAwAEAAUABAAEAAQABAAEAAQAAwAFAAMABQAEAAMABAAEAAMABQAEAAMAAwAUAAMABQADAAQAAwADAAQABAAEAAQAAwAFAAMABAAEAAQAAwADAAUAAwAEAAQABAADAAgABAADAAUADgAFAAkAAwAJAAYABAAEAAUABgAEAAcABwADAAMABwAFAAQABAAGAAQABAAEAAQABAALABEABAADAAQACgAEAAQACAAEAAYABgADAAQABAAFAAkABQADAAMABAAFAAQABAADAAUAAwADAAQAAwAEAAQAAwAEAAQAAwAHAA8AAwADAAUABAAIAAUABAAEAAMABgAEAAcABwAIAAQABwADAAMABQAEAAQABAADAAQABQAEAAUABQAEAAQABQAFAAMABgAFAAQABAAFAAgABwAEAAMABAAFAAMABwAGAAQABAAEAAQABQAEAAMABQAFAAMABAAHAAYABwAFAA4ABAAEAAYAAwAEAAcABAAEAAQABwAFAAQADwAEAA4ABAAEAAQABAAEAAQADAAFAAUACAAFAAoABAAEAAYAAwAEAAQABAAFAAMABwAEAAQABAAEAAQAAwAFAAQABQAEAAUABAAEAAQABgAEAAMABAADAAMABAADAAcAAwAJAAUABAAEAAcABAAEAAQABgAFAAUABAAFAAMABAAEAAQABgAEAAMACwAEAAMABAAEAAUABQAEAAUABAAFAAMAAwADAAMAAwAEAAMABQAEAAMAAwAFAAQABAADAAMABAADAAMAAwAEAAMACwADAAQABAAKAAQABAAHAAcACgAEAAcABQADAAQADwADAAMACAADAAQACAADAAMAAwADAAMABAAEAAQABQAJAAkAAwAEAAMABQAGAAMABAAEAAMABQAFAAQABgAEAAYABAAEAAQABAAEAAQABAADAAQABAAEAAMABAAEAAMAAwAGAAQABQAEAAkADQAFAAYABAAHAAUABAAEAAQABAAGAAUABQAFAAQABAAEAAQABgAIAAMAAwAEAAMABAAEAAMABAAFAAQABgAFAAgABQAGAAYABQAFAAQADwAFAAMABAAEAAQAAwAHAAQABAADAAUABQAFAAMAAwADAAMABAAEAAQABAADAAQABAADAAMABAAEAAMABAAFAAQAAwAMAAQAAwADAAQAAwAEAAQABAADAAMABAADAOABCAHlDQYABgAFAAsACQAJAAkACgAJAA8ADgAHAAsARAAtAA4AFQA4AC4AaQBoABYADwAyAGEAHwAeAIcAKgADAAQABAAEABIAAwAEAAQABAAEAAMAAwAGAAQABQAEAAQABAAHAAMABQAFAAYABAAGAAUABgAFAAsABwADAAQACAAGAAUABQANAAcABwADABAABAAIAAQABgAGAAUABAAHAAUABQAHAIcABAADAAQABAAFAAQACAAFAAUACQAGAAYABQAGAAQABAADAAQABAAFAAYABAAEAAUABQAGAAMABAAEAAQABAAEAAQABQAEAAQABAAEAAcABgAFAAcABwAJAAQADgAPABoADAAFAAUABAAGAAUACQAFAAgABwAFAAoABgC/AgMAAwADAAMAAwADAAQABAADAAMABAAEAAQABQADAAMAAwADAAMAAwAEAAMABAADAAQAAwADANUECAAJEYYABAADAAMABAADAAQAAwADAAMABAADAAQABAAoI9j86v/o/wAA+/8TAAsA///1/+f//f/7/wQA+v8AAPb/9//6/wEA9//7//v/CQD7/wEABAAIAAsA//8IAAgAFAAFAAoABwCgIqn8+//9/wUABgDhGCgA/P/+/wAABAADAAAAHvDSBP3//v/+/wYA9xuq/f3/7/8HAPv/BwD0/wkA2P/+//H/CwDi/woA+v8MAAgADgADAAgA8/8gAOr/AADl/wkA4//+/+//EQDo/wgA/v////j/CwDk//z/4P8JAPX/BgD9//7/8v8EAPn/EAD2/w8A/P8HAPn/DgABABAA7P8fAPH/DAD9/wgA+f8GAPb/+P8BAP7/+v8aAOX/BgDu/wcA+/8DAOr/CQDr/wYAAwAIAPf//v8NAAQABwAaAOz/AQAJAAMAAQAHAPX/BADU/xAA8P8RAPT/EQD7/w4A6P8RAPb/CgDs/w0A9P8AAPT/BQD2/wcA/P/8/+//BADe//7/9f8XAMz/AgDq////9//z/+r//f/i//T/3/8AAO//+//l//j/7//1//P//P/s//P/9P/8/wAAAQD8/+//+f/v/+r//v/3//n//f///+//+P/8/wYA///y//L//P/2//z/5v/7////AAD5//n//v/u/+H/9P/O/wEA6//+//P/+f////D/9P/D//3/7f/7/+j/8v/l/+r/4P/9/wYA9/8GAAMAAQD1//z//P/0/w4A+/8BAPr//f/5/wwA9v8AAPb/BgAHAAcA/f8IAPf/AAD7//n/9P/6//T/CAAKAAAACgAMAPX/CgDn//T/DQD9/+T/8//y//T/8v/6//D/BADa/xIA8v////P/BgD2/wAA+v/7//f/AQDs/w4A7P8DAPX/BgD3/w0A6v8UAP7/CQAGABQA+f8OAPP/EgDn/xYABQD//wYABAAFAPv/AgAKAP7/AgD8/wIA8P/2/+7/+//v/wEACwAPAAYADwD+/w0A7P8eAPj/8f/+//P/9//r/9f/+/8HABAAEwAAAAUAEAAAABYACAAPAA4ADgD8/xMABwAFAPz/EAD5/woAAQD0/+7/7f/2/+v/2P/s/+X/4P8DAPD/+P8GAPj//P/w/w8A9v8DAAUABQAIAPr/AwABAPX/HwDv/xEA+P8SAPr/AwDx/wIA9v8VAAYAAAABAAoA4/8RAOr/AQDp/wsA5f/+/+f/DwDj/woA7v/7/9//AQDF//r/1P/u/9v/9v+6//7/xv/j/+b/+f/t/+P/7v/w//n/AQD4//z/+f8EAPL/AADh//v/+/8GAN//AwDP//n/5P////X/+v/3//P/9f/7/+/////a/+f/8v/8//L//v/L/wYA5f8JAOv/EwDy/wYA+P/+//r/BAAAACUACQD6/wkAAAAIAAUACAARAP3/GwAEAAUAAQAIAP//IwDh/zkA+v8aAAAAHgD7/w8A9P8NAPz/EQDt/xcA+f8lANb/OgAHAP3/AgAIAAsA6P8IAP7/BQAFAAEACADy/wwA9/8TAAMABgANAPT/AADy/wIA/v8FAAcABwDx/wUA/P8GAAYAAAAVAOX/LADz/xsAAwAdAA4AFgACABkA+v8OABEAJgAFAAMA///u/wMA+f////j/DAAHABAAGgAmABAAHAAXACIAEwAWAAEADQD8/ygAEQAcAAYAEQANABgA/v8rAAoAHAAMABEADgAZACoAGQASAAEABAD6/wQA+/8VAAEACwAFAAkAFwASAAoAEQADAAAACADr/xUA3/8CABgADAD8/wIACgDt/xUABgAEAP//CgAGAAEABwD3/wkABgANAPr/GAD//+3/BQABAAgACAABAAMADAAAAAQA+f/3//r/CwADAA0ABgAAAAcABwAAAAQAEAD3/wIAAQABAAcA9/////3/CAAJAAQAAQAEABAA+v8BAAUA+f8EAP3/CwAFAAcADwAFAAIACwAEAP7//v/1/wQABAAEAP//BAD4/wYABgAFABMA/f8HAAYA//8EAPj/BwAHAAgA+f8LAAoAAAAJAAYAAgAcAPH/JQDc//r/8P////T/BQAFAAUA/P/8/w0ACwALAAkAAgAYAPv/BQD7/wMA9/8CAA4ACgD9/wkA9v8AAA4ACgACAPT/CQAFAAQA+/8AAPX/CAAEAAkADAAMAAcAFAAPAAcABgAHAPr/CAABAAkACAAEAAQACgALAAIAAAAKAAYAAQAGAPn/AQAKAAcAAQAAAAYACgACAAQABgACAPj/BQD9/xYAAgAJAP7/CgAFAAgA+v8FAAgACgABAPz/BAACABQA9v8HAO//AADw/woABwAGAAoA+f8FAAYABAD//xEA8v8JAAUABQAAAAsA8f8SAPr/EgD//xoA9f8QAAQADgD1/woA//8jABQA/P/5/wIA/v/3//b/AgD+/woABAADAP7/BAD1/wkA//8DAAcA/v8IAAgACQAFAAAAAwD3/wYA/P8JAP//AgD7/+z/6v8DAPX/+f/1//j/BADt//j/AwDm////+v/8//X/6P/i/wMA+P8lAOj/BQD3/w4A+v8GAAEAAAD4/wQA/f8LAAEAIwDu/wsA9P8QAPT/JgD3/wwA6/8oAO3/GAAEABAACgAGABQADQATAAoAHQACABcACAAbAPv/HQAEABAA+v8SAAgAGwD//xAACAAIAAcA//8AAAMA/f8IAPf/BAAAAAcACgATAAQA/P8KADgACAADAAcACQAHAP7//v/5/wsA9P8FAN3/BQD7/80invwVAO//AwDr/93/9//g/wkA/f8LAAgABgD//wUABQAFABAACAAKIA/8DgD6/wYAAQAbAOz/CwD8/xcA5/9AANb/AwD4/////f/2//3/8P8GAPL/CQD8/wYA2f8TAOz/DwDl/xsA9f8NAAAABwDzGCoABwAAAAQACgAKAAYAAAAIAAMABAAXAAkAAQDo/+z/9f/+//n/EgD2/wQA9/8KAPn/6f8JAOn/BAD7//f/BQDl/w4A5/8IAPj/+f8BAP7/BQD2/wQA+P8OAPf/CQAAABoA+f8KAP//BwADAAsA9/8PAAsAIwANAA8ABwADAPj/7v8HAPn/AADu//n/9//1//n////8/4MNafYVAAYAAgD5//b/AAD+//3/BwD8/wwAAQAbAAkACAD//wQA+v/3//T/9f8FAPT/AAD4//v/BQD7/wYA/v8JAAQABwD8//f/+v/Q/wkA+P/3//f/AAD//wUABAAIAPz/CgAEAAQA+v8FAAQACwAIAAkABAD//wMA9//7//j/AQD9/2EMww/V/wYAHgAHADEAAgALAAkADQABAB4A/f8KAPz/AAD7/wMA///T//f/UgumD+H/AgD4/wwA+P8DAEkAAAAnAPr/1f////r///////v/CPvaDQIA/P/9//3/BgD8//3//v/m//z/8f/6/+3/BQC4//z/BQAHAAsABQABAAkABAABADIA/v8oAAgANB8w/gsA+P8TAAEADQD4/woA8v/3//3/8P8FAOb/AwD3/w4AAAAIAAsXvAHa/+b/BgASABsAGgAMAAUALQAzAAoABgAFAAoA/f8IAAIABwAKABIAAwD///7/7v8IAOn/8P/3//j/8//r//n/AAD4/+//5//x//j/1RdTAh4A7/8LAAIABQD8//7//P8NAAUA/v/z//v/+P/1//r//v/3//T/+v/w//z/9P/3/wAAFgAFAAsAAgAbAP7/BAD4/wQAAQADAA0YxQH5/wAA+f8NAPH/CAD5/wsA//8GAAQABwAMAAIABwAEAP7/FQAHAAoAAQAJAA4ABgANAPz/AgD5/+z/0v////P/CQDw/0kYQQIPAPT/CQAFAAUA//8FAPj/AADq/wcA+f8FAO//+v///wAA+//4/wkAAgDw//T/BgD+/w4AAgARAPr/CQD1//7/dhhyAgQA9v8LAPr//P/0/wIA7v8FAPL////8/wYA/P8CAPr/+v8FAO3/AAD2/woA+v8LAAQACgD6/wEA9v8MAPT/BwD5/xQADQD+/x4AAwCEF6QCHQD+/wcA+/8EAAMAEADx//7/9v8DAPH/+f/v//j//P/6/wIA9v8NAPP/IAD4/wUA/v8HAPr/AQB2HrL+/v/6////AgD3//v/7f8HAPn/CgAAAAsA9/8FAPP/DQD+/xkAEwD3/xIA5v8SAPT/6R0m//T/6P/4/woA/P8ZAO3/HADs/wkA1/8dAPD/BAAEAAEAAAAHABQA8f8NAP3/EAD0/wwA/P8xANb/Gxtt/uj/7//g/wEACQAWAAwAEwALAAYAFwACAAoA9/8BAPr/Shl1/xkA9v8UAAAACQD4/wYA8/8FAP//BAD4//3/8v/Z/xMA9/8IAPD/AAAAAPr//f///+f/BwAAAAQA+/8AAPX/9v/6/wAA7f8OAPT/7////w4AEAASACgAAgAJAPr/xxhm/wgA/P8KAPT/AAD0/+X/9//p/wsA+P8JAP7/DAADAAQABwD+/xEABAD+F1T+7v/4/+3////q//j//P8EAPj/AAD7//v/8v///+j/BwDq/wEA9f/8//v/CAAEAA4ABAD//xQACQANAAEAKQDv/xoABgASAPj/BgABAAYACAAPAAcAAwAEAPj/AgAEAAQABAAAAAQA9f/3//j/bRcv/g4A9v8EAPn/BwAAAAYA/P8LAPT/AQD5/+7/9v/3/wMA3/8XAOb/BAD6/wkABAAEAA0ABAAZAP//GBdg/gUA/v8IAAQABgAAAAUA+f8BAAQACQACAAoA7v/6//z/+/8CAPj//v8FAPv/7v////z/AgD//wcA9v/4/8j/8//y/wUAAwAXABAACQAUAP3/DADx/wgAAAAMAAMAAgADAOv/DQD9/woACAADAAoA/v/MFl/+9v/o/wMA/f/v//7/7f8HAAAAAgALAAAA//8PABEADACMFmj+DQD0/+7/9f/2//X//v8BAAIABgD8/wYA9f8IAPX/AgD4/wsAAgACABYA/f8LAAYAsBS1/wwA7v8CAPD/CADy/xcA+v/6//z//P/0/wIA9//f/w0A+/8JAAIABwD4/xAA9f8FAPX//v/2/wQAAwAGAAkABQAAAAgABAAEAAYAAwAGAPX/AwAEAP7/BgBcBHELIAABABIA+f/2////7f/2/+7////1//P/+P//////AwAKAAgA8f8FAP//AgAGAAQA+v8GABQAAAA4BFoPFgD//w0A7v8iAAIAGAD6//H//f/+//z/HAD6/xwAAQAhAPn/2f/7/+3/9v/g//z/8f/7/+3/AgADAAIA/v8DAA8ABgD9/wEAqP/7//7/BQAQAAMABwAIABAABwDh/wcA8/8KAPP/AwACAAUA7/8DAAgMzQ8fAPv/+f/3/+z//v/h//j/2f8EAOD//f/x/wMA/f8EAAUABwARAAYAJgD+/0QJyw8yAP3/DAD8/wAA/P/g/wEA7/8FAOz/+P/h//7/+P/8/+3//v/3/wYA8P///9v/BADSCc4PGgAAAC0A9P/b//n/yP/+//v///8DAP3/9f/+/97////1//3/DgD+/wMA/f/+//7/7P8CAPb/+//1/wIA6//9//v/AgARAAUA7/8BAOD//f/u/wYAPwALABkAAgALAP3/FwABAAUAAgD+/wgABQAFANEJgw0BAPv//f/+//r/BADo//P/3f/6//P/AAD1/wMA+P8MAAIACwAFAAQAGwAIAA0AAQDPC6kN///1/9z////5/wIA/P8GAOX/AgDy/wgA9v8KABAACQAMAAEAHgDz//0NSw6x//n/+v8CAAUABwD//wcAEQAGACIAAQAfAPL/GhKQD+b/AADZ/wgA8/8DAP7/BAARAAMAJgAAAFEA+f/2//z/JRaIDvr/+v/o//f/3v8DAOL/CgATAAAACgAJAIsbdA7h//z/9f8EAPz/CQAKAAQAIAAAAAgA+/+pBPEGDwADAAIA/f/7//7/CAD+/wEA/P8EAP//EgADACYA+v8NAAIAAwD1/xIABQAIAAUA/P/y//z///+8//z/+/8HAPT/BADV/wUA/v8OAAYA//8DAAcAkwScBwUA+f8eAPf/CADr/w4A/P8BAPr//P/9//n/AwD5/wUA9/8NAO3/AwD+/wYA7v8MAO3/BAATAAgAwAb3BuH/7v/+//v/CAD1/+7////y//b/7v/8//3/+v/5/wUA6/8DAPr/DAD//wYABQD+/w0ABwALAAAAAwALACEA/v+6A0wL8//5////9f8FAPz/6//0//n/9//2//3/BwAIAPf/CgACAA4AFAAOAA0AAAAFAAQAcgLsCgEA8//1//z/+//6/wgA/P8CAPv/7//7////7v/2//7/+v8HAPz/DQDt/wEA+/8GAAAABwD9/wcA+f8GABEAAgAIAAkABwABAAQA/f8AAPf/BgD//wYACgD8/wMAEgAIABIA/f8UAtwKCQDy//7/9//4//z/4P8FAPr/CgAAAAgAFQAFAAsA/f+dAMYHDQD//wMA/P/1//D/+P/8//L/BAD7/wgA9v/9//r/BQAUAA4AEwAGAAIA+/906JjxDgD1/93/9//8//v/AwD9/8D//P/f/wUA//8DAAoAAQD6/wYADQAHAO3/BgDv/wAABQAFAAsAAwBU57DxHQD6/xgA8//k//3//v/9/ysA/v8XAAQAGQD5//r//f8SAPn//v/5/8L/AgDG/w4A9P8EAP//BgD8/wIA4P/9////BwD3/wMAAAAEAAgABwAT81zw9/8BAP3/BADo/wQA+/8FANz/CQD8/wQAWQD8/wcA+v8PAP7/BAD3/7T0ffMSAAUA/v/9/w4A/P8BAPr/9v/8/wYA/f/t/wAA//8DAPr/AAD8//r///8EAPH////8/wIADgAEAPr/AgAAAAUA8f///wgACgASAAYABwD9/6nzafP7//r/EgADAAQA/f/q//n/8v////f/+//l/wcABQAGABAABAD9/wIADAACAAAABAAKAAQADQD9//3//f+K8TjyGAD4/+D/9v/i//v/tv/6//T/BwAOAAcAOAAFAAgACAAIAP7/CwD4/wYABAAAAAcAAwAAAA4A/P8AAAQAW/Fi8ggA/v8TAPf/+f/9//v/+f/4//7/1P8EAPz/AwD//wMABwAFANfs9PH8//v/AQD7/wwAAAAFAAoADAACAAUA+v/7//v/BgD8/wYAAAANAAwACwAEABgAAQANAP3/9//5/97/9/8NAP7/NAAKAAQAAAAAAPr/AwD9//7/+P/n//3/AwD9//7//f/Q/wAA9P8DANP//v/P/wQAy/8KAKX/BQDx/wUACgAFAF8ABwAHAAAADwD2/wsABQAYAAAAFwAJABYA/f+B8b7x8f/0//n//v8PAPf/9f/4/77/DgD4/wQA/v8FAAoABQAUAP7/CwACAAIAAwDn/wYAEgADADQA+/+58tLy9v/8//b/AAD2//f/9P////L/CAD+/wQAAwAGACUAHgAfAAgAAgD9//P/+f////b/DgD7/+T/9P8MAP7/EN37DRoA/f8rAPH/8P/4/73/+v/W/wMAAAAbAH70/PUZAP7/AgD9//n//v8BAP3/CwD7/wEACAAOAAIACQD5//j//f8IAP3//v/9/9b/9P8BAPj/5f8EAAcA+P/y/////f/7//n/AwD7/wUABQAIAP7/AwAaAAwA/v8JAAsABwCz+HX1IgD6/wUA/P/+//z/CgD+/wYAAgAMAPH/CQAAAP//+P8GAP7/8v/7//f/BAD0/w0A9P8DAPn/BgDh/wkA+f8AAP7/BAADAAIA7P8CAJfxiffv////8/8GAAkAEgABAB8ABQAIAAIADwAaAPv/BQDx/////P/7//7/AwD5//H/+v8RAO7/+//5//b//P8s9Pj1FQD6/wsABQAKAP3/EQAEAAYA/f/f/+X/8P////n/9//x////8v8GACQADgD+/wMA9f/+//z/AgARAAQA8/8IAHTxZ/b+/+j/AwD8//n/8f/4////+v8PAAgADwD0//r/+//w/+j/AwABAAkACQAAAAIABgD4/wcABwAFAAwA/////wUA+v8CAA4ACQD+/wcABAAEABIA//+/8UH39P/8//f/BAD+/wcACAAIAAEABgAYAPn/8/OZCeb//f/X/wcA5v8JAPX/CgDd/w4AEQADAEAA9P80AOv/EfT5CAwAAgD3//v/AwD+//r/+/8CAP7/EAADAA4ACgDy/wAACAAFAAQABwAKAAYABAD6/xIA/v/8//n/BgD9/+T/8f/x//3/4v////j/BwD9/wsABQAMAAgABgASABkAFAAKAAQAAAD///z/BAD4//j/6P/8//v/g95uDB0A/v8WAAUAEAD8/wUA+v8XAPr/KgD9//n/+f/n/wAA8P/1//n/CADu/wQA7/8JAOr/BADk//r/8v8EAP//BQAEAAkABQABAHzfywsmAP3/AADz/wYA+f/n//z//v/8/87/DADx/woAHgABAAMABAAS4L0KBQD4/w8A+P/y/wQA9f/6/+f/AADm//X/9f8BAPz/BgAVABIACgAAABgABwAKAAEAyvCeAzEA+v8KAPn/EgD7/wYA9P/x//3/7/8GAPz/+f/3/wIA/P/4//j/BgDs/wIA8v8PAPP/AgD+/wMABgAIAOLynQNNAPr/AAD5/+7/8//S//7/8f8DAAEACwD8/wcAJeJPC/7/+f8OAAQACgD///3/+v8NAPr/9v/6/+b/AgD9//7/CwAAAAUA+v/i//r/6f/4/wUA/v8AAP3/7//3//v/AgAOAAgA8f8CAAMABQD2/wEA+f/+/wcA//8DAPz//P/8//z/AAD4/wYA9v8PAAEABQAHAAYAFQAFABYA7v/6/wcA/v8KAAcAAQD2/wcAAwADAAcAAQALAPn/BAADAAkAAAADAAYA/f8CAAMAAQA74mYLBQADAAoA/v8HAPz/AAD9//r//P/4/wUA/P/9/wIA/f/0//7//f8DAPz/+//0//3/6f8EABQACwAKAP///f8HAAsAAQBr5tYK+//1//v//f/0/wQA//8GAPD/9P/9/wMA//8KAAoACAABAA0AEgAGAA0A9P/q5QELEgD//wYA+v////v/GQD2/xUA6//v/wYA+v/6/wsAAAANAPj//v/7/wsA///+/+j/+P8BAPj/CAD2/wMA/P8JAPz/AAAAAPv//P8AAO//DgAIAAQA+v8FAAIABADz/wEA/f8EAPb/AQD6/wQABQADAAgA/v8JAAYA/v8FAPv/AQDu//z/CgAJAP3/BADb5SULJwD8/wYA+//+//P/8P8LAAgA9f////n/6/////z/EQDx/woApOU0CxEA4P///+v//v/8//r/AwD3/wwABQAIAPn////5/wMAAAAFAPf/AAABAAYABgAEAPn/AwD6/wgA9v/2//j//v8DAAUA/f8JAAoABAAJAAkAsuVcCxYA//8OAPP/BwDz//v/AwDz/xEA+v8BAAIA+P8QAPH//v/6/wQA+//l//H/+v8AAP3/BAAHABEA9/8IAPP/JAB95WALCAD7//7//P/8////BAD+/w4ABgATAPv////2/+7//f8SAP7/BQD5//3/+//h/wkA+f/0//X/AQD4/wwA6P8PAAIABgAKAAYACQD6/wIABQDk5lcKAwDr//f/9P/8/xAAAQAIAPj//P/y/xAABwAOABQA+P8X5pIKBQD9/w0AAgAHAPn////6/+3/+P8BAP//EgABAAMACQD//wkAGAAFAP7/+P/3//P//v/v//v/+v/n//3/9f8GAAIAAgAOAP//6/8IAPX/DgD+/wsAAwAIAD3mZgoMAPn/AQD3/+///v8aAPf/+f/6/wkA+P8IAAAA/f/6/wkAAAABAPz/+//9//b/BAD5/wgA4v8TAPv/CAAGAAMA7P8HAInzEwkHAAUAHAD5/zAAAwAHAP3/5//1////9/8DAP//8P////v/BAD6/wAABgADAPj/BQAEAAUA8f/6/wYA///9////7/8CAPf/BAD9/wQAAgACAO7/AQD//wkA9P8CAP//AwAUABIAAQD5//v/+f8JAPn/AgD9//7//P/i8QoI8f/0/xQABgAOAAEAv//s/93//P8FAAMA9f/9////AwAIAAgACwACAAQABAAwAAQArB0p/woABAAOAPr//v/o//v/+f/0//7//v/8/wgA8v/9//v/9f/7/+//AAD7//f/9v/3/9v/7//X//7/8v8LAPL//v/t/w0A8P8FAP3/BQAAAAYABQADABwAAAASAPv/GAADAAYABAAHABUABAD9//v/9f8FAPX/EQADAAsA/f8IAAQADAAQAAkACAASAAQA//8MAPr/EQADAAUACwD//90YW/7t//H/8//9//f/+f/K/+7/7P/y//7/+//l/+j/9P/+//D/+P/z/wMABgAKAPn/BgAGABEADgAMAB4ACwAPAAoADwAQAB8ABwApAAIAEQAHAFQcCfgMAAEAGwDz/xkA+f8UAAQABgD8/wEABQAGAAMAEQACAAcA/v8IAAgADQD+/wQABQANAPz/BAD8/wIAwP/+//7///8GAPv/BAADAAIA//8CAPb/8v/7/+z/AwDn//b//f/5/woABwABAAEABAD1/wQA/v/4//z//v/4/wwAAgD6//v/8f/9//7/9/8FAP///f8FAP3/9v/v//f/AQD4/wUA5//+//7/CAALAAEA//8CAPD/AQDs/xMA9f8TAP3/DwAJAPv/BAD4/wMABwD3/wsA+//9/wAACQDo/x8A+v8VAAQADwC2EuAPMADw/zYA+P8BAPv/2//8//v//P8NAPb/BwD///T//P99//r/3v/7/6z/CADk/wQA+v8FABMABgAiAAMADAAEABYACQDg/wEAFgAIAA8AAwBKAAUAEAAHABQTqA8RAPn/7P/4/////P8DAP//FAAHAA8A//8MAAkAIwD+/yAA9/8GAP3/8v/4//v/8f/g////GAD4/w8A/v8FAPn/6P/6/83//f/V/wIA2v8IAM7/AQDz/wUA7P/9/+//AgDj/xAAx/8FABAABwArAAkABAAGACAACAAPAP3/CwADABgUew/p/+v/GwALACoABAAPAPr/EQD9/wEA/P8JAP7/GQD//woA9f////v/4//4/6n//P/2//z/sP8BALz/9P/k/wQAJQAPAAwADAABAAUABwAEABsAAQD7/wYAAgAEAAcAAgABAAUABwAEABEAAwADAAUACwABAAkA+v8NAAAA/P8GAAsAAwAjAPn/WhvPDhEA//8IAPn/DgD//wYAAwD//wgAAwAFABkACQA7APL/GgD+/xkAAgBUAPD/7//9//H/+v8IAPv/6P/4/+3//f/W/wQA7v8HAPr/CQACAAUADAAFAP7/BADg////9f/+/wYA8/8VAPP/GQD4/+D/+P/n/wkAqv/4/+P/BgDu//L/9f///87/BwDr/woA6f8GAPL/CgARAAEA/f8LAAIACQAWAAEA9v8HAAMAAwAgAAgAJAAEAMUbbw46AO//BgD7/wIA9f/G/wEArP8KANv/+//0/wMAIwADACMAEwCsHLkOIwADAC8A//8DAP7////7/wYA/v9LAP//FgD6/w4AAwD0//T/2//6/9n////Q/wIA6P8HALb/DAAPABIAEAD+/8ghQfkQAOr/CAAHAAIA+/8fAPb/AgD4/wkAAwALAO///v/8/wQA+v/3////FADn//7/9v8DAPr/+//1/wkA/f8DAAIAEQD5/wQA9v8IAAAA/f8aAPv/BgAEAAQACwDz/wUAAAALAN3/BgD5//z///8DAP7/IgD0/xkA+v8OAAUACAAKAA4ABwAOAAAADQD5//n/8//5/+L/8v/4//3/8f8CAPr//f/7//r/BgDz/wIA6v/5//r/+f////b/CAD6//P/6P/V/8v/3v/s//z/AgD9/wgA8v8AAP//CgD7//v/+v8CABoAIQAFABEA+/8IAPj/CADL/xcA9/8JAAQACQAcAAkACgAJAAYAHAAGAAoA/v8GAAYABQD2/xIAAgAFAPf/DAAEAAEABAD5/wMABQAGAAIA+f8HAPf//v/6/wIA8f8WAAsA+/8DAAQA+/8HAAIABwD5/wQAAAD8//X/BgD6/wsAAAD6/wwA8f/9//z//v8CAOD/KQAKAAsA+v/+//r/+f/9/wMA9v8MAAQACQDn/xwAEQACANAh8PcGAAAAIwASAAMAAAD6//z/AgD8//r/9v8FAAIABgAIAP//BAAPAP//+//5//j//P8FAAAADAAHAP///P/x//T/BQD5//z/+v8EAAEABgD8//3/+v/e/9//8P/p/+L/8f8GAPz/9f/7/wkAAQAFAPf/DgD9/wEA+P/3//3/9/8EAPT///8EAAMA+/8DAPf/+f/z/wgABwD2/+b/9f/1/////P/6//r/AAAEAP7/9//h//n/AAAHAP3////9//f/9//0/+n/BAD6/wAA/P/q//r/3//k/+P//P/v/wQA7f/+//3/CAD5/wQA7/8AAPj/CAD5/wMA9//7/+b/AQD6/wQACgAJAPf/+//7/wEABAAIAPX//P8BAAcAGAAFAPb/AQAAAAMACgAFAPP/AAACAAcABwAAAP3/BAAPAPv//v8FAAYAAQD2/wQA//8FAAUAAwAHAP///P8EAAwACQACAPn/AQAJAA8ACQAGAP3//v8IABkAFQAPAAUABwD//w0ABwAGAP3///8HACIADAAAAAQAAwABAP7/AQATAA0ACAD///v/BAAIAAMACAD9//v/BQAHAAIABAD9/wAABQALAAoABAD5////CAAIAAoABwACAP3/AwALAB4ADQAEAAoACQAKAB4ABwAJABIADAAPAAAA9v////7/+v8DAPr/CwD9/5wY0gEKAP7/AAD4/wUA+P8BAPr/9//0/wsA+v8FAPL////u/wcA+P8AAOr/+f/1//T/+P8CAPr//f/q//n/GwD1/xkA+f/8//H/4/8KAPX/BQD0////9P/2//D/+v/9//v/CAAAAA8A9v/3//r/AADd/xIA+f8IAPv/HgALAA0AAAAHAPT/DQDx/wgA+P////v/7P/1/wYA/P8JAPr/+P/5/////v8KAPf/AgD5//r/7//d//7////5/wIA/f8GAAEABgAGAAgABQAXAAUABgAHAAUAGwAGAAQAAwADAAsADgAHAAUABgAMAPz/CAD3/wIA8//6//r/AgD//xQACQAKABMACwD8/wYAAgACABAABAAFAA4A+v8DAAgADwAAAAIABgD6/xoAAwAFABQA9P+nF6MDJQDw/woAAQAFAAgABgD//wMA+f/5//P////s/wQA9f8HAPn/AQD6/wYA/f/t/9H/7v/7//f/+f8AAPL/9v/v/w8A4//8//3/AAD7/wcA6/8IAPn/DwD8/wMAAwD8/wcADwAJAAYAAAAQAPn/BwD1/wEA9v8HAP//AwAFAP7/BwADAAQABgD7/xMA+v8CAP7//f/8//P//P8OAO3//v/5/xIA/P/8/+j/9/8GAAMADADw/wAA8f8GAP//CQD5/wsA8f8JAPP/DgD5////AgD1/wgA8/8BAPn//P/9//X/EADx/w0A8f8IAPL/+//4//b/9P8CAPP/CgD6/wEA/P/7////EwAPABAAAQAHAO7/DAAAAOz/+f////f/EQD3/wMA9/8xAPn/CAABAA0AAwADABAA8v8KAAMA/f8bAAUAEAABABUA/f8NAAwAKwALAAUAEhrc/xkA//8HAPv//v/4/wkA7v/4/+7/BQDj/w0A5f8BAA0ABAADAAMA//8EAOz/BwACAAIA8f8LAPn/EwAAABMAEQAIAA0ACwAIAAcADwAjAAkABQAEAP3/CQAZAA4ADwAEAF0A1f8TAP//BQD9/xIA//8GAPj/FgD//0QA4/8wAPT/HADu/xUA//8eAOb/DQD+/xUA6v///+P/IQD1/yAA8f8TAP7/EwDu/wMA9P/+//n/3f////j/+v8AAPz/DwDl/xcA6/8UAPX/BgDp/wsA+f8GAO7/CwD//xQAAgADAPn//f/1/wMA+/8mAPf/8//6/wYA9f8YAPj/GAD9//b/+//2/wIA///+/wMA/P8IAPv/+P/6//j////x/wQA8/8LAJz/DgD2/wgA+P8MAO3/DwD7/wcAAgAJAPv////1/wYA4v8sAPD/BgDb/wgA+v8IAO7/BAD9//r/8f/8//T/BAD0/wsADgDo//v/AAACAPz//v8AAPD/AQAFAPb/5v/6/+z/AgD3//7//P8AAPv/CAD5//7/BgAAAAgA+P8QAAEAEAD5/w0A8v////b/3P/u/+v/CADi//3/9f8DAPP//f/u/wwA8f8SAOj/FQAGAA4A9//3/+T//P/7/wQA/v8GAP7/+//z//f//P8GAAsAHADv/xAABgADAAoA//8GAAEA7/8DAPT/CgANAAQA6/8aAPn/FAAEAAUA9/8CAAcABgDz//////8MANr/FgD//wQA/P/9/+P/CQDg/w4A2f8EAOr/DQD8/wYAAQAGAAkAAQDh/wAA+v8HAPj////x/xEAAQAMAAcACQD5/////v/y//n//f8BAPv/+v/1////+P/4//j/8v/+//r/CAD8/wwABQAHAPv/DQDr/xAA8v8DAPz/BwANAAUAGAD7/xAADwAIAAIAFAD7/wUA/P8DAAgABwADAAAABQD7/wAABgAKAPb//P/a//v/3/8CAPL/DAD8/xYA4P8IAPf//f/6/wIAAgAHAAgABgADAA8AGwAIABAADAAOAAUAFwD9/2QYMgDp/+b/3//3/+f/AQDz/wkAxv/9//D/AwDn//3/6v8EAPT//P/5//f/9//p/wIA7v8JAPH/DgD3/wcA7/8TAP//BQADAAcACwAPAA8ACAD7/wsA//8QAAkAHgAAAP3/BQASAAQACgD9/wMA+f/9//X/+P8AAPf/BgD5////4P/f/+z/+f/2//b/8/8DAP7//v////3/DAD1/wkA/P8QAOf/CwD4/wUA8f/8//z//f/v/xAA8/8FAPb/CAABAAIA7//4/wMAAAD8//T/AADu//r//P/x/+n/BAD7/wkABwAYAPH/CQDr/xQACAASAAAAFAD3/wYA9f///+z/8v8JANr//P/t/wMA5f/5/+b/CADp//r/AwDu//7/9P/6//j/BAD3/woA//8FAAwAKAABABgA+f8QAP//CgD7/wMA7v/8//n/BwD+/wwAAgAMAPz/CgAQAAwABAARAAcACwD//xoACgAZAAsACwAGAPf/+v8nAAcABgD9/woABgAKABEAGwADAAAABQD5/wkAAQANABQACwADABAA/P8KAPf/KgD+/xQA9/8LAAUALAD8/x4AEwADAAgACQADAAgACwAJAAAABgD3//kU1P4OAPX/IgD9/wkA9v8IAPD/HwD9/woAAgAQAPz/HgD+/wgABwAGAA4ABwAFAAcA//8KAPT/EgACABsA8/8XAP//BQDx/wgA/P8AAPP/CwD7/xgA/f8dAAQAEAD4/wIA9v/9/+z/BQD2/wYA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AgD6/wYA+v////f/+f/w/+D/+v8FAPr/FgAKACIA/P8WAAsAFgD+/w4A8v8XAAgAEAAGABgAAQAhAPv/FQAHABIAAAALAPb/DwDy/wsABAACAPn/CAAAABEACgAaAP7/GwAHAAYACQACAAkA+/8KAAIAAwAFAPz/AgAJAAUA/v8DAAMACADu/xMACwAAABccnggOAP//EwD4/wwA//8gABQA9P/p/wEA9v8KAO7/BwD//woABQAIAAAA7//2//j/AADr//f/8v/9/+r/AgD0//v/5f/p//f/6//b/w0A4P8QAOn//v/r//b/8v8LAPX/AAD6//r//v/5/woA+P8LAP//FQDw//j//f/v/wQA7f/u//n//v/7/wMA/v8FAAUAEQD+/wcA9f8LAAEADwAdABMAAgAEAPz/BgAAAAcABAACABEA+f8QAP//CAABAAQABAABABIADAATAAEADAAFAAsAAQAMAPb/FgAEAAwADgAFAC8A1/+VGxUIDAABAP3/8f8CAO3/AQD7/xEA8P8KAOf////t//z/8f/0//n/+v/1//z/7v/u//3/+f/2//7/9v8GAOj//v/v//L/7f/5/+f/AgD3/w0A7//0//3/9//5//v/7//x//n/+f/5//z/AQD+/wIAAQARAA4ADgD6/wQA+f8AAPz/+P/6//v/BQD5//3/+v/2/wgA9P////v/+v/9//D/9P/1//z/BAACAA4ABQACAPf/BQD5//7/7P/o/+D/AwDo//z/CwAGAAAABAD0/////P8EAP//+v/9/wEAAQAPAPv/AQD7//z/+P/x/xEA9P////r/5f/5/+z/4f/1//z/9P8EAO//FgD//w4ACgAHAAYACgDt/wEA8f8GAOf//v/y//b/5v/8//H/+f/6/wEA7v/8//T/BgD7//7/9//o/+z/CwDn//r/+P8EAPj//v/+/w4ABgAHABIAAQAtAB4AFgAUAAsABQARAAIABgD7/x4AAgA8AAwABAD/////+v8EAPz/EgD//wsABQAKAAgA+/8MAAMABgAgAB8AAgALAP//DAAGAAkAGAAHAAEA/P/q//D/BQD7/wEA9/8LAPz/BQABAAkACQAoAA0AEAANAAwAEgAYAA0ACAAUAA4AEwAMABsAAQAKAP3/DADz/wMACAAFAAYADAD7/w4AAgAHABAACAADAAgA//8IAAMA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/v/8//r/AgD8/xAA/v8IAPP/IwDo/zUA5/8ZAPr/HAD///j/9v/5//7/6P8AAOT/+v/r/wYAwP8FANX//P/s/wIA9P8HAPD/+//0/wMA9f/+/9H/CQDp/wEA//8EAAYABAAKAP3/DAAFAA4A/v8OAAYABQD//wAA+f8TAP7/AQACAPT/CQD1/wMA+/8GAAAADAALAAMA/f8FAAgABQAIAO7/9P///wQA+f8PAPn/AAD9/wwA/v8NAAQAEwD5/wIA+f8OAAgA0f8QAPf/CwABAAYAAgACACUADAD+/wUA7v8CAOn//P/7/wIA+f8JAAMACQANAAQA9P8JAAoAAgAMAPv/FgAQAAQAAQD374gEGgD8/xAAAgAGAPv/GAACAA8A+P8bAP3//v/9/x0A6/8eAP7/NADk/wcA///8/wUABAAAABIA9P/+//7/9/8BAAUA+f8IAAUADQD3/////f8HAAEABAD8/xMA/f8JAPz/EgD//wYA+v/9//v/AwD9//n///8BAPv/KgD9/xIA8v8SAPz/AAD5//v//P/t////6P/4//7/BQD5//v/1f8EALL/+v8IAAsAFwAQAPr/DADT/wYA7f8PAPz/EgD5/wkA4P///9T/DwD0/wwA///9/+X/AQD5/wkA+//4//j/BADs/wIA9P8IABIABgABAAUA+f8EANP/AADg/+n/5v/+//n/9P/p//j/AAAIAO3//P8cAAsA/v8PABAADgAnAA8AFQSsDyAAAAAIAPz/HQD6/wgACAABAAoAGwAEABAA/f/2//T/HAABAA4ABQAWAAMACwD8/z0A+/8zAP//DgD7/wMA+P/E//L/7v/1/+f//f/t/wEA1//4/8z/AgD2/wQACAAFAJz////b/wQA6v8GACkAAgAOAAUAmf8BAOz/BQD9/wMAHgAGANH/BQArAAMAHAD8/woAAgD3/wEA+P8EAP//BAAdAPr/AwAFAPb/BwAGAAEAHwD8/0cDmw8WAAIAHwD5/wYA+//y//j/AwD9//z/+/8lAAsACQD//wwA+P////r/+v/+/xQA+/8iAP//BwD8/wsAAQACAAMAFwD+/wcA/v/z//z/LAD0//L//f+5//z/5v/1//f/+f8BAPj/5P/9//z/7//5//j/7f////X/+//p/+7/BAD8//P/+f8EAPj/7v/8/8b/DwDr/woA2v8IAPH/CAD9/wUABAADAA8AAQAQAP3/CwAIAGoABgD6/wUAcv/6//L/BAD6/wgADQADABIA/P/9/wQASQAHAP7/BAAGAAEAMgACABQAAwDp////8v8FABEACAD0/wAA4v/4/+b////4/wUABgAKAO7/+f/v/wQA9f/+/wMA+//8//z/CgD8/+b/+f/Q//7/5/8HAOz/CwDo/wYA//8FAAUAAQDn/wYACQABACUA/P8GAAMA6/8DAPz/BwAJAAUA+/8CAOz///8CAPz/+//+//D//v/p/xQABAAGAPn/BgAJAAIADwD8/wUAAwAWAAIAHQD7//3/BAAbAP//LwAEAAsA/v8AAP3/1P/8/+j/+v8nAAEAAgD7/x0A+f8FAAIA//8KABwACwAMAP7/CwD8/yMA5/8dAPb/6f8bAP3/CQAOAAkAAAAGAAcAAgAOAP//4gH8BwgA7f/4//T/AwD0//n/1f/n/wQA+//y//z//v/0/wAA9f8OAP//DgADAAwABAABAAAABQD5/wQABAATAPH/EgACAA0ABwD8/wsAAQAMAAQAFAAQABQA9P/9//z/2QFlCAAA8P8DAPv/AgDq//j/9v////T/9v/x/+3/CgAEAAYA+P8DAAEACAD6/wEABAAIAPr/AwD//wMABgADAPr/BAANAAwAEAAHAAkA//8CAA8ADgN5B+z/6P/5//D/AQD6/wYA+//9//7/BgD5//f/9f8AAPj/4f8GAPT/DADp/wUA1P8WAPL/AQD2/wsABQAMAAoABgAIAPn/DQAIAAcAAAAYAPX/JAADAA4ABgARAAAAEwAHALP1qQ0jAPn/BwD2//X/+v/f//r/z//7/+v/BwAaAAMA+P8EANL/BAD3/wUABwALABcAAADp/wYA/f8EAAcABgAQAAMANgD6/yjn5AlWAPD/GwDj/wUA9v8qAPD/CQD5/xAA5/8EAAYABwD0//j//v/5//v/uP8UAPr/BQAPAAoAAQAKAPv/9v/h//3/8v8HAAkABAD2/wUA+v/+/wEACADi/wEAAAAJABQABADt/wIA+P8IAPX/AwD1//3/+v8NAPv//P/6/wUA7P/+/wEACQD6/wIAAwAFAA0AAgAIAPz//v8HAAMAAgDx/wEAAQD9//D//v/y/woABQAGABAAAgDy8doDCwABAAkACAAQAP3/DgAEABAA+f8KAAAADAD5/wwAAgALAO3/FQABAAQA/v/8//z/8v8AAP///P8vAPX/DwD1/wEA+f/w//D/8/8JAO//AgDn/wAA9P/9//j/+v/x//7/+P8GAO3//f/8//b/7//q//b/BwD8/wsA7/8LANf//f/g/wQA9f/+//n/+P/2/wkA7f8JAAQACwAIAAIASAD1/wgABgAMAAEAAgAFAOj/FAAEAAMAAgAPAO7/CQDv/wIA/v8DAAYABwAWAAMAT/b1/xkAAwAkAPn/+//u//3///////X/8//w/wAA9//2//r/+f8FAP3/9//z/wQA/P/2//X//P/z/wUA6v/8//v/BAD4/xcAAgAGAAYA//8BAAIA+v8BAPv/CQAIAB8ACQAGAAsAAgBn/3QL/f/0//v//P/Z/+7//v/7/wkA/v/y//T/JQAGAEIAAAALAPz/BAD5//T/9f/0/+z/7//x/93/9v8VAAIACwD8/////f/e//T/6/8EAAkA/P8cAP3/FgADABcA+v8YAPD/FQDU/xwA9v8eAO3/+v/7/xAA6//s/wcA7f///xIA//8dAO7/BAD3//D/8/8MAPv/DgAIABkAAAAQAP3/DgD5/wQA8f/5/+//9//6//f///8CAPn/+//+//X/AAD2//z/BwD+/wAA+//o//r/BQABAAgA+/8KAP//GwAAAP//9//u//n//P/6//f/AQDj//f/7P8DAOP//f/g/wcABAD8//P//P/q////BAD7//z////s/wAA5P8GAOz//P/y/+z/+v///+z/CQDm//v/8v/5//r/+v/w/wMA9//+//7/BAAQAAUAFgAPABAADAADAAoACwACAAYACAA0AAEAIwAbANX/7//z/wEA7/8JAO///v8HAAUA8v8EAPX/AADx//r/8/8GAP7/BgD9/wEABAADADAAEQAMAA0A+/8DAAIABQD8/wYAAQAFAOP/+v8VABEAGQAIABYAAgALAPz//f8HAAUAAQAHAPr/CQABAPf/AgD5/wgABwALAPr/AgABAAYABgADAAMACQD//wIA8f/9/+z/EQD+/wUABwALAAoABgALAAMA5v///+z/+P/x/wMA8//8//H/BAD7//j/+v8EAPn/CwAGAAAAEwAaAPX/CgABAAkABAADAAsAAADz/wYAAgAFAPr/+f/x//n/AAAJAAsACQD8//7/7//2/wIA9f/3/+z/9//+////AwAEAAsACQAJAPr/AQABAAwACgAXAAsADADo//X/9v8BAPv/BgD3/wEAFAAIAPr/AgANAAoAAgAHAPT/BwAAAAQACwAEAPj/BgAHAAsAFgAAAPP/CQAEAAkAEQABAPv/BgAEAAkACwABAAQA/f8LAAIAAwD+/5f+wwoJAP//BQAFACkAAgAUAOz/AAD9//j/+v8PAAEABQD4/wAA/f/2/wUAAQD4/wUAAAD+//v/9f/+//b/9//2/wEAAwD9//f//v8KAOz////1/wcA6v/5//f//f/2//T/9v8HAPv/4//8//3/BAD+//z/5v/9//v/+//q//f/7/8DAAMA/P/9//z/0//1/+X///8QAAoA/f8AAOX//P8aAA4A6P/7//P/AQD+/wMAGAANAOf/AQACAAMACwAEABIA///6/wcADQAHACsABwD1/wQA9//6/+3/AQDu//v/FwANAAMABAD9/wIACAAIABIABQDj/wIA+/8FAPP/AAAEAAMA8f8BAAIAAwD9/wMAFAADAPf/AwAAAAMAEAAEAAAABADv////AwAMAPz////+/wUA+v///wIABQAZAAIADAAAAAkA+/8HAAQAFwD+//z/BQATAAgABQAHAPD//v/x/wQAEwAKAP//BwAGAAYAGgACAAAAAwAFAAEABQD5//v/+f8JAAMA/v8KAAsAAwD9/wMAAwAAABEA+v/1//v/2Nx5DTgA9f8RAPf/9f8EAAMA+v8eAPr/BAD7//7//f8NAAQA4/8LACsA8//6//3/AwD//w4AAABiAOX/BQD0//n//P8TAAQACAD7//v/9P8IAPf/AAD5//n/+P8VAPz/BQD2/xAABwADAPv//v/4/w4ACwDp/woACQACAAMABQD8/wgA6P8IACwAAgAaAPz/+P/7////+/8EAP//BAABAP//BwAiAP7/6P8FADwA+v8WAPP/LADu//r//P8PAAMABQD7//7//v8XAP//AwD8//r//f/w/wAA7f/5////9v/7//7/2P8JABQA8//7//7/2/8AAOX/CADv/wEAFQD3//3//f8JAAEA/f/3/+7//v8TAP7/AwD4/+3/+f/p//3/DQD+//r/+/8BAPz/FQD8/wUA+//u/////f8EAPv/AQD+////AQD5//T//P/1/wQABAAEAP//BQDy//f/+v8AANX/EgDp/wUA7P8AAOv/CgAAAAsA9P8MAND/BwDr//r/0f8AAPv/BQABAAcA8f8GAPn/CQAKAP//CAAJAAMACgDv//X/9P8DAP7/BwD2//v/AQD6//H//v/9/wMA+//y/wMA+/8SAPj/AAD6/+//7//x//r/9/zvDCIACAANAAAA8P/7//b/9/8VAPz/AQD6//n/+f8VAAEABAD7//j/+/8QAAMAGwD6//7/+v/5//7/CAD8//r//P8JAP3/AQD8//H//f8AAPn/9//6/+//AAAAAP3//P/+/wEA+//3//r/7P/6/9f/+v/Y//D/xf/5//r/9//w////AgD+/+r//P+z/wgA8f8GAAIAAwAFAAEA/f8CAPT//f/o/wcAAgADAO///P/D//7//P8KAAIAAwAJAPz/EQACABAABwAKAAgACgACAOL//f8IAAQA+/8BAAIABQASAAUA5//8//X/BAAEAAUA9f8EANT/AQDo//z/9v8GAD4ACQAsAAAABwAHAO///f/s/wQAIQAMAMv/BwDO//f/4/8GAAwABQATAPz/+P8EAPz/CAAYAPv/EQAEAOv/AQD5/wMAEAACAPP/BwACAAIADwD+//j/BAAHAAQAFAD7/wIA+/8SAAIAAgD4/wkAAgAAAAkA5/8HABcAAgD2/wQA6v8AAAwABQAXAAAAMwDr//r//f8LAP3//P/4//L///8PAPn//P/7/wsA/f8FAPj/CQAPAAcABAAGAAEACwD8/wUABwAAABAACAADACQA7/8FABAAGwAFABwA8f8HAPn/AgAFAPX/DQABAAMAFAD//xEA9/8UAAwAEAD8/xIABAADAAQA+v8IAA8ABAANAAAAVvOVA/z////7/wIABwABAOEiJAr9/////v8DAAUAAQDMAgkH/f8AAPz/AgAEAAEAugL1B/v//v8BAAMAWwIuB/r/AQAAAAIABAAAAD0BdAr5//7//v8AAAcAAgAoAXEK9/////z/AQALAAEA/wBpCvf//f///wAABgAEAAoBbQr6/wEAEwACAAvdffz9/wAA/v8CAAIAAQAW3XL8///9//3/AwAv3X78/v8AAP3/AgAEAAIAbOLB/P3///8AAAMAv+KW/Pv//P///wUAgeilBv3/AAD8/wEABAACAKzofQb7/wAA/v8DAAUAAADN8hb18/8BAAAAAQAQAAAAWfJvAvj/BAABAAQAAwD9/0PzIQL+////+P8DAAYAAgDI8asD///8//P/BQD2/wUAAAADAAsA//8d+zgH+f////7/AwAGAAEAQQNmCBYA/v8EAP7/8P///1wDbAjm/wAA8f8FAAcAAABNA3YI8v/9//b/AwABAAMAgf+rCQAA/P/7/wIAm/+eCQEA/f/0/wAAAQAEAHUcrAP///z//v8EAHUcMwP+//7///8CAF4cxQL///3//f8CAFP0lQjz//7//P8DABQAAgAN7XMFAgAGAAYABgABAP3/s+7nBfz/AAD9/wIAzO7pBfz////4/wAACwACALHzigMAAPv/+/8CAD/ziwPz//7///8CAMnzWAP8/wAAAAAEAAQA//9s85sD//8DAAUAAABf85YD/f/+//3/AQABAAIAZfOaA/n//v///wEAVPN5AwoA//8FAAAA8f/9/+nw5AT2//7/+/8CAAUAAgAv8NQE+P8AAAoAAgBQFlkE/v/9//3/BQAN8cUG/f8AAPz/AgADAAAAyt3e+wQAAgD8//n/9v8IAAIAAgBKCt8I/P8AAP7/AwAFAAIAXwniCP3/BAABAAQAAgD8/5b01/UAAPz/+/8EAAIAAQBTCAAD/P/+/wMABgDUByQDAgD7//r/AwA1B/UE7v8LAAAABAAVAPP/JgcGBf3/AQACAAYAAAD9/8oTmAD9//3/AwAEAFAauf79//////8EAAIAAQAkGKv/+v8BAAIACQAFAPr/vRi4BgUA+//8/wAA3B3eDvv//v/1/wMADAADACcNlA38//z/9P8CAAoABQAADccN/v////r/BQACAAgA1gquD/L//f/1/wIADQADAJkDhwv8/wAABwAEAKcDoQv4//3/AgACAADoPAkAAPv//v8EAKUU9v0AAPr/+v8CACfvNQPw//r//f8AAAoABgAHIGLx9f8CAP//BAAXAAYAMiDP8vn////9/wMAAgAMAAsA+P++IL3w8//7/+r/AQDf//z/+P8BAPv/CQAqAPv/IAAKAAUA///lH/Py/f/+//j/CAAIAAAAoiDm8BMA/P8yAAEAKQD8/wQA/f/W//j/yP8CAN7/9f/n/xEAFAAHAPb/BgAEAAQAGAAAAAYA+/8yIaTx8//7//X/BAAJAAYAAQAEAAUAAQDUHz7x9//5//f/AgAGAAMAuRMs8+r////z/wUABgAHAAoAAwAYAAAACQD6/8kQ7/Ly//z/8f8GAP7/BAABAAMAFwD9/xkSKPPw//7/+/8DAA0AAgDtEPjy8P/9//v/AgAHAAMAqhD98vf////8/wMABQADAKgN9PH6//r/+/8EAAUAAwBxDeXx6//8/w0ACgAJAP3/1BIY8xsAAQAEAPv/4f/9//v/AgAUDjby9P////f/BgD//wgACAAEAAQA+f8KAPr/wx8E8/v//v/1/wYAAQAHAJUTEfP6/wAA/f8CAAsAAwBTEwfz8v/+//3/BAAyFDjz9f////3/BwDv/wQA//8EAAcAAgAMAPz/AgD5/y3jCPH5////8v8EAAwAAACi4zbx8f8BAOH/BgAUAAMAEQD9/3Tj+fDS//3/AgAEAPz/AwAsAP//JuZ48ff/+//w/wIADwAEAALj9/DY/////f8EAM/iAvEoAAIAEQD9/9///f9n5m/x2f8CAPD/BgAUAAUAJwD7/wEA+/+n6Ibx7v8CAAwABQD5/wgAHQACAA0A//8EAPz/9//6/zPphPHn//7/+P8EADMADQALAP3/IOdt8eT/BAD3/wQA/v8HAC4A+/8EAP3/0+Lo8BcA+//m/wAA9f8EAFzgxO/M/wEA5v8GAPT/BwAyAP//OgD4/7DiA/Hj//7/9f8CACMAAgBZ4xzx9v///+r/BgD8/wMAGAD//1TjCPH7//z/6f8FAAsABAANAP//qeAR8HT/BQDd/wQABQAEACEAAgAlAP7/TAD5/6Li5fD6//7/zP8FABkAAwDv4V7wzv8EAPv/AwDc/wQABAADANri8PDD/wIA8P8FAC0ABQAs4frv9P/8/9P/EQDZ/jjy8//9//L/CAAXAAIAmAA28u/////6/wQAGQAIAAgA//////r/bP8X8u//AQD7/wcABwAAAEkATfLx//T/+P8IAP3/BgAYAAMAaP8y8i8A+f/z//X/6//6////CQD4/wIA/v8EAOP/CADiADzy7/8BAPr/CAAWAAIABgD7/4cJ9fLo////AAACAAMAAwAVAP7/MANc8vj/9P/l/wcA/f8EABEABwAkAP7/PwVB8uf//f/u/wMA/v8GAAEAAwAQAAYADwAAAA4A9P/s+WrwDgABAAMABwAGAPv/JwD8/w0A/P/Y//r/uv8JAPf/BQAQAAUAX/mC8Pv//v+A/wQAAgAEADMABQBc/zny9f8DABAACQATAAEABgD7//3/+v/++5rx+v/q/wsA+P8AAPr//f/9/+//AgD4/wwA9/8EANT/AgAuAAgADQANAAgAAwAGAAAA2/zO8fX////5/wIA/f8GAAgABACP/efx9f8AAPT/BgAJAAMAr/lw8PT/AQAKAAYAFgD//wf3LvQkAPr/AgD7//X/BQDk/wIAcPUH9Pr/AwAJAAUA///6/93ye/D3//7/yf8DAAYABQATAAYAMQD+//f//f/9//z/UvUQ9OH/+v/5/wcAJfWs8xUA/P8EAPr/2v8BAOX/+f/6/wUABgAFABEABAAe9Znz9P/8//L/BgATAAMA0vRk8/b/AQAAAAQAGwAGAPv/+v+C9NXz9f/+//n/AwAHAAIAivTk8y8ABAAFAPv/5//+//7/+v/y/wIA+//7//P/AwD3////6PN98/r///8MAAYA5PNi8vz/AAD5/wsA7/8QABAAAAAVAPb/AQD5//r///+p81vz8f/4//z/AAAFAAUA2/Nu8+z/+P/2/wIADgALAAEAAgD5/wUACAAFABQA+v/U87jz7//2/wcACABn9M7z+f////n/BQANAAAADfWu8/H//P/z/wYABwADABUA/v8p9MjzGAABAA8A/P/t//r/+P8GAOH//f/5/wIA//8DAAkA//8JAAYAvPSJ8x0A///0//7/EfRW8vb////7/wIABAAEAAgA//8n9JLy+P////b/BAAKAAEAMPQ08uv//v/8/wQAAgADABgAAAAs9B/y9f8BAPj/BAAQAAIABQD8/y/0tPP6/wAAAwD+//3////6/wQABQACACf0h/P6//7/9v8DAAgAAAABAAYABAADAAgA/v/6//v/sO3D8fb////4/wMABgACADLutfHu////AwAMAAUAAwDw/w4AEwAEABkA/P8BAPr/+v/8/wYA/v8AAPn/leu28e///v/3/wQA/P8GAAgAAwCP7dHx1f///yQACQD68UbyEgABAAUA/f/1//r/+v8AAPHxY/L1//7/4/8FAPf/BgAFAAQAFAD//5LxrPHz/wIADwAKAA8AAAAk8yTz9f/+//r/AwAHAAQA//8EAAUABAAQAAIA///6//j////+8hLz9f/6//7/AQADAAMAAQAGAAoAAgDZ8sTy7v8AAP7/BQAQAAMADgD9/93y8vLz//3//P8BAAkABwDh3Lr89//2/wAACQAHAAUA3NzH/Pz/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//8EAAkAEwALAAcAAADy//n/Z/NaCf7//f/5//3/AQAFAGjzXgn6//3/BQAGACbyKgn2//3/DwAHAA7zpwj+//7/BQAHAJnyogj8////AAADAAEAAQD28roI+f/9/wUACQADAAAAr/KpCPr///////z/+/8DAAYACAA8Fp3+9/////f/+//u/wAA7v8EAP7/AwAHAAkACgABAC4AAAAFAPz/DB9c9fr/8/8DAAwACN5f/Pz/+v/9/wMABQAEAHDitfz6/wAAAQAGAEXhXQAIAPr/9P8CAPj/BgACAAEABQD8/wQABQD5/wQAAwAAAAYA/f/Z5Bv+BwD+/wMAAADw//z///8CANfkD/78//3/AAAEAO3k9f39//z///8GANbii/wHAP7/AAD6//j/BgD0/wAA/f8JAAcAAwAGAP//pORC/vn/AAD//wYACQAAAKTkKf79/wMAAwACAAIA//9X3l/9CAD1//7/+v/w/wAA9P8OAA7do/z8//z/AAAIAOHgxAAEAPz////+//r/BACD3kL96f8CAPr/BwAJAAMADQD8/wcA+/+o3jL9+/8CAA0AAwD8////1t5G/Pv//f/+/wMABQAGAJjdZf3+/wIAAwAEAAEA/v/W3df7AAD4//3/BgBKGnEB/f//////CAAHAAoAfByLA/r//P8EAAYAeBz1Avz///8CAAUABQACAEUclwL7/wMAAAAFAAwACgADAP7/+P/4/3Ic8QL///n/AAAHAP8a3QH4//r/BgAJANwiS/z6//3//P8CAPr/+v/2/wAAEwAJALwgO/39//n/+/8BAP//BQAEAAMAtiBJ/fz/BgAEAAQABAD6/y8hD/z+//3/+v8CAAQAAwAbIS/8/f/7//v/AQD6/wcAAQAHAAUAAQABAPn/EyFN/Pv//v/z/wUAAgAMAAYAAADRINH7BgD/////9//4/////P8DAP3/CQAIAAMAjiAB/Pf/9P8EAA4AAgAAALIg3vvw/wgA/v8EAAcABgD6/wQABwACAAUA/f8AAPj/BwD4/7kglfv7////AAAFAAQA/v8+Hzr8/v8HAAIAAwABAPr/miC5/fr////9/wQABgABAHMg5v33/////f/8//v/BAAFAAUABgABAAcA/v9dH7L9+f////j/CADy/wQA//8EAAUAAABlH2D+DQDx//3/9/8LAPj/CgDf//j/CwDw/wwA+/8KAPr/EQADAAQA+v8IAJYf+f0TAPz/CQDw/wUA/v/z/wAA7/8FAPT/CAD9/woA9/8CAAAABgCNHx/+AQD5//j/BAD+/xAAFx84/vv/AQD+/wEABAAEAAUA//9IHz7+BQAAAAcA+f/6////9/8EADAfV/76/wEAAAAEAAQA///QHmT+BwDz//z/+v/0/wkA//8JAPb////9//3//P8EAA4ADwAFAP7/AwD1/+keSP77/wEAAgAFAOEeTv77//z//f8BAP3/BAABAAUABQADAAUA/v+9Hkz++P8IAAgABwACAP3//P/3/5oedP74/wsAAgAGAAwA+f+WHmf+/f8FAAIABgACAPn/sx5r/vn////8/wUAAwAIAAQAAAAEAPz/cR6g/vr//P/9/wIAAwAFANQfCwECAP3//P8CAOweVQH5/////v8HAAgAAQBBIvT4CQDz//X/BgD4IQX4+f/9/wIABgAHAAQAkSAV9////f/3/wEABwAEAJfddff2//r///8FAPr///8EAP7//f/+/wMA+/8FAP3/9//7//v/BAAFAAcA/v8CAPL/AgAOAAUAmt1b9/v//P8AAAUAAyG/9QsA/v/6//7/dSAY9gMA+v/1/wMA+f///woABgABAAcACAD//9cg2fb7//z/CgD+/wAA+//c//f/DgASAP//CgAJAAAAxxrr/P7//v/6/wUAAwAGALsa8/z//wQAAgACAAEA/P+uGvP8/P8AAAAABAAFAAAA5hnL/fr/DQAFAAQAAgD2/xwdCvz7/wAAAgAGABgdEfz8/wAABAAFAJIccPwDAPj//v/8//b/CwDKG+n9/P/9//3/BgADAAIAzRsC/v3//f/8/wMABQADAMQbBP79/wIAAgADAAMA//8/G8P8/f/8//L//P8AAAYABwAIAA4AAwAGAPr/Qxup/Pf/AAAFAAUAtBpO/QQA/v8CAAQAAwD///j/8f8CAPz/CQD///3/+v/k/wQABAAFAAAADQAMAAkAnhpO/fj///8FAAgAtRrQ/fX/9P8NABUAqBrB/fH/9/8PAAsAexm4/QYA/f8BAPz/5P8CAAIABQAGAAEA/v8JAAcABwCDGcf9FAACAAwACAAOAPP//P/5//z/AAD8//n/7//2/+r/DwD5/xUAdBgn/f3//f/+/wIAAwAHAFYYAP38//3/AAAIAIwW9/v9//b//f8AAA8WA/sLAOT/9v8QAP3/CwDIHIb3/f/7//n/AAD9/wMACQAIAPAcq/f5//3/AwAGAMwcjvf5/wQAAwAEAAIA/v9HHBr4/v/5////BQAcHCr4/P8LAAIACgAGAAYABQD9/wIA8P/4HCH4CAD5//z//v/8/wIA9f////z/BADlHD74EgDz//7/+v8DAPz/9f/8//b/DAD//wYA+v8BAPQcFvj9//z//f8EAAQAAQDgGgX5EAABAAoA+f/7//7/7/8AAPz/+v/4//3/9P8FAP3//f/t/wAA9f8HAAUACAAjAAcADAD//wMA/v9qHIL4+f/9//3/AQABAAQAXRx9+AcA+//0/wIA/R2k+vz/8v/+/wEAAQAPAPgdqvr8/wkABAAGAAEA///mHfj6/P8CAP//CAAEAA0A//8FAAkACgABAAQA+/8FAAYABQAFAO//gR1r+wkA/f8DAPb//f/9//b/DABnHaX7/P8AAAEABABIHbL7///3//7/AwDsFpsB/P///wAABgAEAP7/3haTAf3/8//9/wUAAgAIAHAXEQL2//r//v8FAAUABABpF0AC///5//r/AwAAAAIAdRdgAgYAAwAGAPn////9//H////4/woAAQAFAHIXSQL7/wAA/P8NAAkA/v/0FwwC+//9/wAACQAIAAcAAgD8/x8Y3wH4//j///8DAAMAGAARABoAEAAoAP7/1P/x//L/LBg0AgMA+v/8/wAA/v8EAFYY6QH0//n/9P/+//f/AQD6/woAEgAQAAgAAQAMAPn/YBjJAf///f/6/wMAAAAEAAQAAQAnGNABAgD5//z//v/6/wUAfRcHAf3/+//8/wMA+P/5//n///8AAAQAEQAKANkXQQH5/wAA+P8KAAIAAgALAAQADQD5/58Y6AH9/wQABAALAAUA8/+NGPAB9v8KAAEACQAHAAcAfhewAgAA/P/3/wUAAAADAM0XpgINAPv/AAD7//r/+P/3/wYA2xd5Avr/5P/7/wwABAANAOQXcgL9////AQAFAAAA///2F20C/P/5//f/CQAJAAIACBiQAhAA6//r/xIAAQACACUYegIIAPD/9v8OACIYbgIRAPL/BwD2/wAA9v/w/woAAQACAPP/CwDw//H/BQAYAP//CQBNGLYC+//w//n////5/wYABAAHAAAACQAFAAUA0hfHAgsA9f/1/wgA1hfuAv3/+/8CAPn//P/7//v/EwDTF7QD+P/6/wYACQCtF78DAQD4//3/BAC8F8gDAQD8//j/BAABAAIA1hf/A/r/+/8BAAUAzBcSBP//+f///wAA6Rzd/vT/CgABAAYADQD6/78c8P73/wcABwAFAAMA/f+HHBj/+//6//z/BQAGAAYA4ByQ/wAA+//7/wEApRyd/yYA//8BAP3/+/8AAPn/+v/p/wIA9v/9/wAABAADAAEAAAAEADQe8P77/xAABQAFAAQA9v/QHWj/AAD3//v/BgC1HW3//v/9//v/BgABAAIAsR10//z//v8AAAcAQB2y//z////5/wUAAgAGAAcA/P9iHXv/8v8AAPb/CQANAAUACgD7/4IdC/4JAAUAAgD+//3/9P/y/wUA9/8UAF0dJf79/wAA9/8HAAUACAAGAP3/Yh0s/gsA/f8GAAAABQD7/wEA+f/p/wIAAwAEAIQdW/4AAO3//P8EAAIACAD8/wIAyh0+/g8AAgAHAPr/AAD6//T/AgB5HfD9///8//v/AgABAAIAIh7I/f///f/5/wAA+/8EAAUA/////wIA7B3K/RwA8//2//3/9/8EAP//AwD8////AgACAAscWP71/wMA/v8DAA0A/v8EHFb+CAD4/+z/DQBxGt//GgD9/w0A8/8LAPr/9f/6//T/AgD8/wMA+/8PAPv//f/2/wYAdhqw/yQA/f8jAPn/3v/7/9v/DABcGsj/+/8AAP7/BwADAAIABgD7/z8alv/+/wEAAQAEAAMA/v8hG13+8f8AAP7/BAAMAAYAChoy/w8A9//y/wcAdhmr/wMA+//+//v/AgD8//f//f/u/wMA+f8GAJYZvv/4/wAA/f8DAPv/DwALAAMABwD//wIA/v+RGdn//f/8/+r//f8EAAQAhhnp//r//f/7/wIACAADAI0ZAAAXAPn/AwD4//r//P/1/wEA8P8OAP3/AAAHAPX/BwD+/wAA/P/5/////P8HAPr//f/9/wUA8/8DAAYABgBNGff/+P8GAPz/BQAMAPf/FxlnAPj////8/w0ABgAIAA0ABwAEAPr//f/z/+UYAAD9/wEAAgAGAAAA/P/kGCUA/f/7/wAABQDaGOf/+v///wAADAAJAAAA3RjZ//n/AQACAAcAAwAAAOoY8P8GAPn//P/4/wMA/f8HAP//BAD7//r//P/5/wYA+P/+/wAACAD4/wcAAQAIAAcA/f8IGa3/+//9/+f/AAD4/wQAAAADAAMABgAJAAYADQD7/1Ea4/7//+L//P/9//b/AQDy/w4AAAACAAcAAQACAAgA+f8HAAcA//8IAA4ABAABAEcavv7+//j/9//0//r//f/7/wMAAAASAAUAAQD8/wIAAAALAPkZ4f75//T/DwAhAP//8//wGdv+/f/8//3/AQD+/xAABQD9/yQZT/8AAP3/+/8BAP7/AwAcGU3/+P/9/wMABgAOGUj/8f/7//3/BAAFAAUADwAEAA8YHP8BAPP//P8FAP3////8/+z/CAD8/wIA+v/1//3/+f/y//f/AQD9/wkACQANAAUAHgAEAAkABwADAPQX+f78//r/+P8CAPv//v///wMABgANAP3/CwABAAQAEQAHAAMA8P/5//b/1hfw/v3////3/woABgAJAAYA/P8SGDL/+//6//3/AQD6/woAAwACAAoA//+fGIX//P8CAPr/EQADAAUABAD+/30YpP8wAAEA7f/7/+j///9ZGK7/GgD8/wEA/f8GAP7/AAD9//D//f/4/wIA6//7//v/BwAFAAoALRii/wQA+v/9/wAAERjF/wEA9v8FAAYABQABAAUA+/////v/+P/9//z/AwD7//f//f8DAAMAAwD//woA8//y//z/BwAEAA0ADhil//z//P8BAAYAzRfs/wEA+//1////BAAGAMUYygD7//////8DAAYACQD7/wQAAgAKAAUA/f8DAPf/wRjEAP///P/8/woAxxi/AP3//v///wMAixisAPn/AQD9/w4ABAD9/34YhQD+/wQAAgADAAIA/v+LF9b+/f/n//7/DgACABQAxBmd/gIA+P/2/wcAnxlp/uz/9v8MAAwAphlw/vb/AAABABAABgAKABMAEgAFAPz/+//9/wMA9//8//f/9P/0/1wZcv79//z//f8AAPr/BgAAAAYACwD//yIZmf79////+/8DAAUABAD3GGv+DgD+/wEA/v/7//z/9v8DAOYYh/76//v/AQAGAMQYgf4BAPz/9P/9//v/+P/q/wQA9P/7/wIACAAHAAgADAD+/xMABgCKGGn+/f/3//z/AgAEAAUAGxj9/fv//v8AAAQABwAGAAIA/f/7////Axjf/fr/AAABAAcACwADABAACwACAPf/zhfu/ff/AgAIAAYABwAAAFUYaf4BAP3/FwABAAMA//8BAPr/2v/7/wMADABHGGX++P/w//z////+/wYA+/8AAAUABgAFAP7/BgAIADQYYv75////9f/z//D/AQAMAAsA/P8CAAoA//8JAAUAFxhj/v7/+f/y/wAACgAIAFUXS/78/wAAAwAQAAYA+//6//j/Qhdk/v3/AgAEAAMAAgD9/5IWT/4BAPn/+/8EAJEWpf7w////AQAFAAkAAQAEFt3++v//////AgAGAAQACBfLAPf//f/6/wYAAgAHAAsA/P/7FqQA+/8CAP//BgAHAP7/vRZW//7/9P/9/wUAtxY///b/9v/+/wMAAQAJAP3/BgACAAwAAwAGAAcABABIFa//+v/+//7/BQAIAAAAbhXF//P/+/8BAA8ADQD9/0QVlgD+//n//f8BACgVuAD5/////P8CAAcABgD4/wIA/P8GAAAAAwAMAAkACAD0/8IUoQAAAPn//P8GAKgUjwD9/wEAAAAJAAcA/P/aE2oABwD3//3/+P/6//3/+/8BAPv/CAAAAAYAAhQ+AP3/8v/7/wYA//8QAAMUTAACAPf/6/8IAP3/BQAeFCsAAAD4/+f/CAAAAAsAAgADACYULAD8//7/7f8LAAEABQAOAPv/LBQbAPn/AAACAAgABgD8/zEUOQACAPn/+/8EADUUIQD6/wYAAgAEAAYA+f9HFCgA/P8BAAEABAACAP3/URQ7AAYA///8//f/+v8FAG0UPQAEAPf//P/2//j/BgABAAUA9//+/wAABAAFAAQAWxQsAP7//P/8/wcAchQDAPz/AgD7/wcAAgD//3cU9/8DAAIACAD5//z//v/1/wYA+f/+//r/AwAFAAoAaBTv/wYA+v/7//n//P8BAP3//P/7/woAAgAEAEMU7//5//7/+f8BAAQABwAJAP3/JxVz//n/8P/7//z//P8AAPr/BwD+//z/9v/+//3/DgAFABIACQABABMA+P//FHL/+//9/wEAAwDiFG3/+//8//z/BACPFLT+/f////z/AgAHAAUABBNNAB0A5P/6/+v/+f8CAPz/DAD2/wUA+/8MAPX/DAAIAAAA/hPu/vz/AAD4/wgABAACAAkA/P+fE2r/AADw//P/EQAAAAoAkhN6//3/+f/6/wAA/v8PAIATi//0/wQA/f8FAAIABwAFAP7/ZBOp//b//v/z/wkA9f8UAAQACwAJAAMABAD+/xAA3/8/E/P/+f/w//v/AgAGABAA+/8LAAUA//8BE24AAQD5//X/CADXEnYA3/8PAPz/CAAEAAUABQD+/xoA7v+gEiMB/P////3/BAAHAAAAwRV5AP3/AQABABAAAgD9/+cWaQH3//v///8HAAoABQAuBgoJGgD6/+L/BQD9/wYAfgR+C/j//f/8/wIA+//6//r////9/wIA/f8HAO7/BAAUAAIACQAFAAQA/f8JAP//jwRwC/z////2/wQABQADAAkA/v//BrsMAgD7//z/+//z/wkAWAgHDfT/AgD//wIACQAAAEAFXA/r/wQA/f8DAAkAAgAVAPr/kgVsDzsA/f/t//7/uP8AANQJqQ/v//r/6/8FABAABAAKCp0P0f///+7/AwAqAAYAEAD9/////v+OBqoPmP/7/2sABgBLC+0PJQD6/93//f8IAPv/5P/6/+D/BQDx//3/8P8CAOj//v/z/wcAIwD//y8ADACwCtgPJgD7/zIA//89APb/1P/5/9H//v/a/wcAy/8DAP//AwAQAAEAAwAEAPMJ1w/r//3/+P8EABIAAwBzC9QPEAD2//H//P/d/wIA9v8EAO//AgD3/wUAKQAFAHUM8g/T//7/2f8EACMAAgCYC/gPt//+/wwABQA/AAAAqQOvD/X//f/u/wIABwAEADMCWw8AAPz/HAD7/w8A9v/4////7f8IAOn/BADn/w8A/f8HABQA/f8KAPr//P/+/8QDiw73//v/8f8GABMAAgBhCuoNAwD8//j/+v8EAP3/+/////L/CwDn/wcAGwAEAJcOPQ7z/wAA7/8GAAUABAAKAAIAHAD8//X////7//z/zw5ZDuj///8LAAUAGQAAAP4OWA7m/wIA+P8CAAkAAgAqDx8O5/////P/AgAjABAAIwD8/wQA/P+HDzQO4f8CAPT/BQAaAAwAEwD3/ycQeQ78//7/8f8EAAoAAQBVEHgO9v/+/+L/AwAQAAMAlBCODvj/+v/v/wMA2RChDiUABQAGAP3/9v/7/wwQwA4DAPj/+P////z/+//o/wYACwAFAAoA/f8AAAUABQABAKES5g4+AP//8//+//3/+//P/wUADxP2Dvn/AAD6/wQAAwABAM4SCw/r//7/4/8CAD4ACQACAP7/fBETD/X/AAD4/wIABwAEABQA///bDo4PQQD8/wsA/f/R/wAAAAACAOj/AgCxD8sPwv/+//r/AQAMAAYAPAD+/+IR2Q/v//z/wv8DAPz/AwA8AAEACRVDD/X//P/L/wQANgACANgUSw/d//z/FgAGAAgVFw/r/wEACwADAPgV9w4JAPr/+v/+/+P/CAB9F0YO6f/+//j/BAAQAAIAWRhuDvH/AAD//wIAkRq8DuT//f8HAAoA//8GAAYABwAKAPn/DQD7//f//P8iHfkO2v///xAABQAiAAIAnRpzDvn/+//b/xMAIQD4//Ia9w30//z/8/8DAPb////2/wMAJgADAGQf1Q31/wAA/f8CAAAAAwAGAAAADCGXDdX/BADk/wkADgAHAA8AAgA1APj/AAD8//z///8WIH4L2P/v//7/AgAOAA0AAgALACkACgAEAPT//v/7/8ogrwoKAPf/4P8RAI0gtgr///n/6/8MAPX/DQD0/wUACQADABEA/v/+//j/kB7qCfj/+v/4/wUADwAGAH0e4Anx/+7/8v/9//r/+//4/wMA/v8IABgABwAKAA4ACwAFAB8ejQn3//j//v8CAAYABgBmHu0J/P8AAPv/BQAJAAAA5h1WCf//+//8/wEAvh01Cen/7v/7/wQABwAAADwd6gj0//7/CwAMAA8ACQATAAoACwD//xId3Ajj//n/7//1//P////p/+v/8f/4/xEAFwAgABIAAgAIAAcA+v8NAAEADwAKAAoAAgBpHYcL+/8CAAkABQADAP7/3xrICh8A+P/7//7/+f/1//T/+v/9/wAA9v8LAPX//P/LGsMK+v/3/+//AgAOAAcAsRyOCPH//f8BAAQACgACAIocsQgMAPz/CgABAOD/7//v//P////3//r/BAABAAcADgAKAEcYzQT9//X/+/////3/BQAHAAEAMhi+BPb/AAAAAAIABQAFAAgA/f+AGNUE9/8AAAEABwADAPz/DRk1Bez/9f8CAPr/+//9/wAA+//5//3/AwARAAsACAD+/wUACgD+/wgACwAEAP3/MhlqBfv/AAAAAAkAAwABAEkZhgX7//j/9v8GABoADgACAPz/Qhl9Bfz/AAD+/wUAAwD//4MZ6QX3/wAA/f8GAAYABAAHAPz/lBnwBfz///8AAAMACQATACEZZwYJAP//AwD7//b//f9uGVEG9v/5//7/AgADAAMA//8LAAgAAQB3GVUG/P8AAP3/AgALAAMADRoSB/n////+/wYABQACAA0bZwfy//z/BQAHAPz/AgAAAAQADQAMAP7/9P8GAP//QhtACPr/+P8AAAYAjRvgCP//9//9/woAmhvSCPf/AAAAAAIABgACAFIbdwb7////AAACAD0byAb9//7///8FAAIAAABbGrIG+v/8//z/AAD8/wUACQAJAAgAAwD7//n/NhlqBvz/BgAFAAkABAD5/0sZfQb6//7/BAAIAAUAAQBaGZcG+v8AAAIABgADAP7/QxmyBvr/9v/+/wMAAgAJAEoZvwb6//T/+/8EAAMACwAHAAQA4xmtBgAA+//8/wAA0hmhBgYA/v8GAAEA/P/8//j/AgAgF8oEAgD7//n/AQD//wIAFRfJBP7//f/9/wMAAQADACUZzAb7//3/+P8GAAwACAACGdAGAQD3//r/AwD9/////v8HAAQAAgD2GMMG/f8BAAIAAgDIGIMG4P/6//z/BQAJAAcAEgAEAAoA//8CAPz/rRi5Bvf//f/+/wQABgAGAAUA//+2GF8HAAD5//3/AQD7/wgAAwACAM0XJwb8//7/8/8EAPf/BQD6/wgADAD+/+MX2gXy/wMA/f8GABAA/P/dF8wF+f8DAAEAAgADAAAA6BfaBf7/+////wQAZxf5BPr///8BAAoABgD+/48VHwQHAP/////6//X/AgAEFSUE+f/6//3/AAAEAAgAAhUcBPv/+f/9/wAA6BQSBP7/+//8/wQA3xQRBPv/AgACAAMAAwD9/9UUswH7/wAABQADAFMUCAIBAPf//f/2//f/EgAHAAIAIBQ0Av7/AQACAAQAChRIAv//+//+/wIAARRXAvr/AAD//wkAAgD//1AURAD3//v/+P8DAAIABQAGAAEAWxSJAPv/AQADAAYAAgD7/5YTCQH8////AgAJAAUA/v+AE0MBBAD7//f/+//7/wgAdxNGAf3/BAADAAYAAgD5/4wT5QH9/wEA/v8EAAMAAACME98B///6//v//v///wcAQhOTAf//+f/9/wkAOhOUAf7/8//7//7//v8HAAMADAA0E8YB/f/+/wIABQBYEl0B+//0//j/DgABAAgABwADAE8ScAH7//v//v8DAAUABQAvEqEBBAD6//r/AwBAEooB/P8AAP//BgACAAEARRKTAf3//v8BAAoAAgAAACASywH8////AgAEABESEAL5////AAALAAgABwADAPb/GxI5Avv/AAACAAYAAwD+/ysSWgICAPn/+/8FAB0ShwL9//n/AgAIABwSQQL9/wAA+v8RAAcAEAAFAAEA/f8HAAAACQAHACkAAwAGAAcAAwABAPn//f/9/wIA+v/3//L/BAD8/wIA8P/5//v/AQD1//n/9f8DAPr/PxMkAv3/AQACAAUALBMlAgcA9v////7/+v8IAPz///8zE/cB9//3/wEABQAvEz4C//8EAAUACwD///f/QhNWAvr//f///wkAJRNRAgMA9f/9/wMAPhNOAgAA8//8/wEA/f8MACsTYAL7/wQAAgADAAIA//8nE2sC/f/7//3/AwADAAMANBN6AgcA+/8AAPv/+f/5/zQTjwL///j//v8NAA8TLQP7/wIA//8IAAQAAgADAPz/WhN8AQEA+v/9/wgAhBIXA/3/AAAEAAYAAQD+/3gSIQP5//f//v8IAAsACgBNEqYD+f8EAPz/BQANAAAAQxLjAwEA+f/7/woAKBLqAwMA9f/7/w0AThLSAwsA+f/+//z/+f////r/CQDyEUYE/v/6/wEACAD1ETME/P8CAAAACAAEAAEAzhFVBPr//P8CABUABQD0/+IRXwT7/wAA/v8FAAIABwCxEYAEBAD6//r/BQC7EVAE8////wgADQD+/wsA/P8EAP3/CwAFAAEADQDt/54P4gH9/////v8GAAEAAACZD8UBAgD8//j/BgBw/uANyf/3/yYADgARAAIAAQD9/5/huwP5//n/9v8GAP//DwD5/xIACwAOAPz/BwADAAYAIADy/wYA+v8BAPn/DQD1//P/9v/0//3/S+ElBA0A//8MAP7/+f/7/+r/AwBw4RcECgABAA8A9v/6//r/8f/+//z/CgD5/wEA/P8GAAYABQC+4EwE9v/2/wEABQAu4TEEBAAAAAQA+P/4//7/9/8GAAAA/f/5/wAA+P8NABAABgDj4FEE+P/1//n/AQD3/wcACgAJAAsAAABg4RIE9//8//z/CAAJAP//DSMJCvf/AADg/w0ADQD//xojIwr3/wAA/v8EAAYAAwAIAPz/sCIlCvL/+//9/wMADQAGAAIABQAFAP//7iE6Cvv/AgD1/wAAEwAFAMEhWwoOAP//EQD5/+f/+//4/wIA/f8EAPX/AwBD3s8LEgD9/wcA+//s/wEA6v8JAAIAAwAGAAIAxt4uC/n/+//6/wMAruDQCgEA+//3/wQAnuDOCgYAAwD///z/BQD6//D//v/+/woABgADAE3gtgr7/wIA/v8DAAkAAgABAP7/QOCgCvf/AAD8/wUACQD+/+DgvQr9/wAA/v8EAAMA///I4McK8P/0//3///8DAAYA//8EAA0ABwDY4MYK///7//v/AQADAAcA295SCv///v/y/wEACQADAK/eSQr1//r///8DAAcABQCj35EK7//9//3/BQAKAAMAst+WCvX//f/+/wYABQABADffbQrr//n/9f/2/+P/9v8OAAoABgAJAA8AAwD//wYABgAFAAoAAwANAP3/ct+MCgUA+f8EAAEABgAGAAcA/f/x//T/DAAAAOj/9f/W//X/9/8DACEACgAGAAkACgD9/wQABADv/wMA/v8FAAQAAwCK334K/f8CAAcABAD///3/WN44CvH//v8HAAUABN4uCiAA//8RAP//1//+/+LdKgrh////MgAKAAIAAgD3/wMADgAFAAcA/P/+//v/+v/+/wMA/f+g3R8K9v8BAAAAAgAGAP7/kt0eCv3//f/8/wUAAgABAILdIQoIAP7////8/+f/+f8EAAoABwACAAIABwAIAP7/od0pCvj////+/wMABQACAGfdGgrm//7///8BABUABQAHAAYAAwD//0LdFgr3/wIABAAEAPX/BgAMAAIAEAD7/2wOoPXt//3/9v8KAI4NcPb3//v//f8JAAoA//8gCu72+f8BAP7/AgAEAAMAZgfX9vP//v///wIABAAEAAUA//9wBQQH+v8CAAIABQD+/wYACgAIABAABQD3//D/AQD9//r///9SBe4G+//8//3/CgAHAAsA/f/2/3EFKAf///v//f8DAEgFOgf6//3//v8HAEMFLAcOAAkABwD+//b//P/9BDgH/P/+//v/CAAIAAYAAwD+//AEPQf8//3/+/8CAAcABQD6BBwH/v/9//3/AQABAAYA9gQsB/7//f/7/wUAPQVjBwsA/v8BAPz/9f/9//P/BAAmBVwH7f/4/wUABgAXBTUH8P/6/w0ACAArBSUH+v/9//3/AQAFAAUAwwRcB/v/+P8CAAgAyAROB/v//P///wUABAADAMsELgcAAPz/9f///wIABADdBFMHAgD6////AQDgBGcHAAD2//P/DQAFAAIA7wRYB/v//f/4/wcACwD+/9YENwf8/wEAAAADABwFewf4//n/+/8EAAUABgD4/wsACQABAAcA/f8lBbEHAwD7/wkA9/8AAP3/+/8CAAMA/P/t/wEA/f8DAAkABgD7/wAA+//7//T/BQADAAQACQABAAQABAClBKQH+v////3/BQCtBKgH+//9/wcABgDSBJQH+f///wEAAwD7/wIAAQAFAAQF5Qf7////+f8EAAYAAgD4BNIH/P/0//v/AQD//wQA/f/8//r/AgAAAAcACwD+/9cE7wf5//7/+v8FAAUABgAFAP//EwXXB/T//v/8/wIADQAFANr8KQL8/////v8EAAkABADP/OED+//z//7/BgCk/GsGDgD//wsA/P/5//r/9/8BAPb/BQDl/CoC/f///wEABwACAP7/z/yLBfz/9f/0//j/9P8RABEAAwAMAAgACgABAF79qgXx//j//P8BAAQACgAMAAQABAAFAAIA/v86/YAF+f/7//j/AgANAAYADAAYAAcAAgACAPj/+//w/479ewH///j/6/8IABEAAwD+/H8FAQDz//3//f/1//3/+f8GAAAABgAGAAgA8fw0Avr//P8DAAUA+vxCAvn///8HAAUAFvtPA/n/AAD+/wgADwAEAAMA/P8k+0kD+f////z/AgAIAAQApfx5Bfn/BQADAAQACAD8/+X8PQL6/wEAAwAGAAIA///f/FIC///6//r/BgCC/G4F+//4//f/BgAMAAUAhvssAwsA/P////r/+//9//n/AwBB++cC+f////3/BwAJAAIAhPyRBfj/DQAEAAQABgAAAAQA+v89+0IDEQD7//b/AQD8//v//P8GAIX7SgMBAPT//f8FAP//BQB8+/YC+f8BAAIABwAFAP3/bPvuAv3//P/2/wIA/P8GAAIADACwCKT9AgD5////+f/y/wkACAABAIYInP0LAPr/9v8BANMId/39/wAA/f8EAP//CgADAAIABgD7/30Irf30/wcABAATAAUA//////X/wgdx/vr/AgAPAA8A/P/z/wIIlP///wMACAACAP///v+tB+L+DgDf//v//P/x/w4AAQAMAEMLAPzy/////f8EAAUADAAIAAkABAABAAcA9P////v/5grV+/T////2/wQA+v8LAAQACAARAAAACQD0/3EJZP36//////8GAAUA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AAACAAcAvfEpBPn/8P/m/wAAAAAGAAgABQAOAP7/CQAIAI3xXgTx//f/EwARAPz/BgABAAQABgABAAAA9v8E8f4EEwD1/wsA9v/+/+f/+P8JAAUAAAADAA8A9v8KAPP/BgD4////OfGVBO3/BwABAAQADQD2/2LxeQT5/wgA9P8FAAQABQD3/xQADQDn/wsA+P858dIEEgDl//b/AAAFAAYA8P8VAMzwUwT2/wMAAgAFAPrvKwX7/////f8FAAQA/P/R8NMEAAD0//H/9//7/wsA+v////f/BwAFAAEAAQD+/wQAAwD9/wUABgAIAP7/DgADAAAACQD6/wAA/P8T8M8E+////wQABABM8G4FCwDi//P/IQDg7zcE7P/5//X/CAAGAP3/BAADAPv/CgAEAAcADgD+//bvNQUCAPj//P8KAIHwbQT3/wMA+/8EAAIAAACr8DgFHAABAAEA/v/X//b/9P8JAAkA+/8IAAQAAgAHAFPw8wTw/+3/CwARANjuiwP4//T/BwANANruagP6//b/BQANABnuqAP4//7/DgAEAO/v2AEBAPv//P8EABnwyQMOAP7/AgD+//H///8O7wUE9P/x////BQACAAUAxPNeA/b/BQABAAIABQD//xv0swL9//v/+/8DAP//BAAJAAwAH/TVAv7//P/2/wIA/v8DAAQABAD6/wMA/P8JAAUAAgAKAPr/FfT7Afj//f/c////FAAKAAEAEQD3/wYAJQAGAPr/9/8EAO//rfJkAv7/9v/7/w0ALfQzAvP//f8FAAQACQACANrzSAMCAPr//f8BAGH0jgL6/wEA//8KAAIAAQAJAPj/hfMuAgQA+P/7//r/6P8FAAkABQAKAPz/svOPA/j//v8HAAQA9/NbAvj//f8DAAkABgACAPHzbwP7/wEA//8FAAYA/v8M9BwD+v///wQABQDy81QD+f//////BAADAAMABwD9/wj0+gL7////+/8PAAEABgAJAPr/DfQtA+///v8AAAsAAgADAPnzIAP7//7//P8FAP7/DAADAAMACQD8/w30kgL7/wIAAQAEAAYABAC48WMEDgD8/wUA/f/+////+/8DAPL/AQCS8lsC9P8EAPj/CAAAAAQAAfJABPf/AgAAAAIACQAAAMLxMwT6//7///8DAAMAAgD28UQE/P8BAP3/BQAEAAAA3/FFBAYA/f8EAAAA9v/+/5LgcQv4/////f8FABUABwAj4ioL7P/4//z/AwAFAAYAVeLRC/j/+f8FAAcAOOJsC/j/AwAOAAQAAAD+/xLiTQv9//7/9f8HAAkA//+e4ecK+v////3/AQAHAAUA1uENC+//+f8IAAYA4uEKC/r/AwAKAAEAAAD9/2Dj0AsXAP3/5//4//v/BwCo48wL/v/8//r/AQDU47kL7f/2/wkABwAx47ML7f/8/xsAEgAIAAkACwD8/+7/9v8c470L+P/9//b/AQAKAAUAKePPC/z/9P/8//7//P8GAAUACAAb4+EL+v8AAP3/AQAEAAQADea5CgwAAAD8//X/8f8JAPP/EAD4/wIAAAAEAAYAAQAKAPv/zeUfCwsA+P8EAAAABQD6//r//P/8/+n/9P/+//3/BgACAAsABgACAPX/BgD8/wcAAAAGAPfl2QoBAP7/7f/0/wEACAD7/wQAVubJCggA8P/4/wAA/P8HAPr///8BAAsAHOYNC/D//f/9/wIABQAMADXm/Ar8//H/9f8AAPv/BgD2/wEA/v8GABAADwAY5gAL8//9//n/BQAHAAUADQD//8TlXwv5////9v8FAAcAAgDO5kkKAgD2//b/BwD7/woAbuakCgEACAAHAP//AAD+/2nmJgr8/wMAAAAHAAQA/f+Q5ooK+f/6//T/BQD+//v//v8EAA0ACACo5mYK9//9/+P/EgAGAAQAFwD3/wTnDgr3/wIA/v8GAAcAAwAEAPr/7uY8Cvz///8AABAABAAEAAYAAAC+5loK/P8BAPr/CAADAAAAxuZgCvj/AQAEAAoAAwD8/+Dklw30//7/9/8DAAgAAgAd9L8B9v/7/wAABQAHAAcAWfBr//n///8DAAwABwAFAAkA/f/2//r/6vW9//H/+v8NABMAAAALAAcACwAOAAUABQD6//r/7v+P8J0B/f/9/wEABQCX8D8A+/8CAAUAAwC+8H8A/P8BAAEABAACAAAAI/TMAfb/+/8CAAQAT/dt//v/+/8CAA0ABAADAHb4dv33//r/AAADAAYACQBn+GL9/P/6//7/BAA8977//P/8//3/AQACAAYAQvYPAAkA/P/1//T/6/8DAAMACgAt9mEA+P////7/CgAIAAEAG/b5//P/9//6/wUAAgAGAAgAAgAJAAAAWPb6//P////5/wIAEQAJAAYA/P8n9gcA///5//f/AwAAAAcACAAGAAIADAACAAIAAgDv/zr2GgD1//j///8IAAEAAwAKAAMAW+7Z//b/BQAAAAUADgAFAAQA/f////r/ie7S//r//v/9/wQACQAIAAcAAgABAP7/EPBvAfP/BgACAAcABQABAAEA9v8l7un/9v8BAP//CAAJAAEAAwD9/1fuvf/7/wIAAgAEAAUA/P8o7gYACQDv/woA9v8BAPf/CAD4//v/9//0//z/8v8BAPz/BwATAA8A9P8OAP3/DQD5/////v8CAAUABQBP7u//9f8BAP3/AgAEAAYACwD6/6vqtfr1//z/AgAGADPrOQT+//v//f8CAP7/BwBW6qkD/f////z/AwAEAAQAaOriBAEA+//6/wMA/v8GAI7quQT8/wEA//8HAObprQXv/wwA/P8GAAAACAAIAPv/AgD5/wkA/v+Z6TEG/P8CAAAAAgAEAP//gel7Bff/AgAGAA0ABQD3/yfqywQHAPb/8f8KAE3qGAUAAPv//v8BAPz/+P8CAAoAFuqqBfz/9P/0/wQABQASAAcAAgAd6ssE+v8JAPr/AwAHABkA/v/q/50gLfcCAPr/+v8DAEsYFAL7//7/AwAFAHYY+gECAPf/+f8LAP0XcwEGAP3/+f/+/5EYZQH///T//P8JAAIABQCbGOAB/f8BAAIABwACAPz/Vhg/Avr////6/wkACAABAGMYRAL///3//f8CAP7/BwBVGr7+//8CAAQABABOGq/+/f8BAAYABQD///7//xht//7//P/7/wEABQACAOoYXf8DAPv/+f8EADkY2f4BAPr//f8HACUY+P4AAPv//v8BAP7/BACXF5z++f8AAAAABQAHAP7/DhhY/vL/+/8HAAcA9hZe/v3/AQAAAAgACAACALINAA3y//z/7f8MAB8A//////v/6xLiDvr/AAAFAAcACwD+/5cTkA/t//z/AgAFAIwfeA37//3/AgAFAPD/BgABAAsA/P8DAAIAAwATAAkABgD+////+//0//n/AgDz/1YZLwb//wMABAADAAEA/v+sGCcHBAD2//3/AwBnGLwH+//7/wAAAwCvF3wF+v///wAABAADAAMAKRZ5BAUA+f/4/wcACBY4BPz/BQADAAQABAD//wAWOgT7//////8AAAYABQBEFlcE+v8AAP7/AQAKAAUA8BQKAvr/+/8AAAIALhQYAv7//v/9/wUArQGwCv7//v/5/wIABQACAFEBdwr7/wAACAACABfv3w0vAAcAGwAAAAUA///9//3/BAD+/wgA//8IABkA/v8GAOD/AwDj/w4AHgANADQA9v/k/w0ACwAEANz/AgDy/wkA//8GAAMABwAQAAUAMgD4/8j/DAD8/wMAFgAMAB4ABgAgAP7/+v8FABgABgAmAAQANQD//w0A+/8JAPL/HAD2/wAA9v8QAPn/0f/p/x4ABwDw//T/DAD6//X///8AAPf/JQAPAA8A///1/wgADQAFAA0A+v8NAAQAEAD6/wAA9P8VAPj/8v8LAAIACAAGAAUAOwD3/9r/CQD2/wYAAwAFACEABwArAAAAJAD5/xgAAAAUAPv/CwD4/wEA+//o//X/7f/y/xAACgAXAAcAFgACABYA/f8CAPv/+//7/9T/+f8ZAP//+v/7////9//2//j/AgD//wwABgAIAAwABgADAB8ABwAHAP3/6P/w/xgACQAbAPH/+f8KAAIAAwATAAcAPwD4/w8A+v8IAPr/8P/3/+r/AADd//P/EAAAABAACQANAAEAEgD9/woAAAASAAYABwD+/wIA+P/6//v/x//u/wkA/v8PAAgABwD9//n/7f8WABcALQAMACgA/v8nAPj/BwD7//r/+//Q//j/4f/1/w0AAAAQAAYAIwACAAMA/f/y//j/DQD+/xkACQD8/wMACgAHAA0A/v8ZAPT/CAD3/wAA+//X/wEA7v/5/+n////r//v/JQADAB8A+v8bAAEAHQD5/wUA/P8AAP3/+v/+/9j/AQDv/wMA3v/+/+v/+/8fAAQAIQD5/wAA+//6//j/uP8EADcA+P8OAPf/DgACAC8A+v/w//r/CgD7//z/+P8KAAMAAwD8/wMABAD+/wUAFQADAP3/9P/0//f/BgD//xcADAD+//r/BgD+/wgAAwAKAP///v/2/wcA/P///woAFgAIAAcA/f/3//z//f/8/wMA/v8TAAMAGAD1/wcAAgAIAPv/9f/9/wQA+P/d/wEABgD+/wsA/f8aAAAAAQADAAsAAwAcAPn/+v/9//v/+P/q//b/JQAGAB0A/v8NAAcACAD//yEA7f/1//z/7f8GAPX//v8XAPn/BAD8//L/+//d/wQACAD8//n/+/8bAPf/4f///wkA/P8DAPv/9P/6//7//P/n/wEA8f8KAAIA+P/0//7/EAD+////7P/0//H/8f8JAPP//v/3/wYABAALAPH/8v/l/xEA8f8PAAsACQAQAAQAFQAPAPX//v/v//b/6//8/+z/AAD8/wEAAgADAAoABgDs//3/6/8HAPH/DgD2/wMAAQD8//r////1/wIABQD6////+v/f/wcACQD2/xoA9f/3//r/6f8CAOD/DgDy//7/GgD6//7/+f8EAP3/EAD7//z/9f8TAAQAFgD2//X/+/8OAPv/BAD4/wcAAAAHAPP/AwAJABUA+f/8//z/BAD9/w4ACAAVAPf/BAABAAgA/P/0//n/EQAAAAUA/f/5//n/7v8AAAwA/f8KAPj////9/xgAAAAAAP3/+v/+/wsA//8IAPb/+f///wIA6//5////8v8SAPP/CAAKAOv//f/8/xMA7//3//7/8f8DAAYA9P/9//z/yP8YAAAA+//2/wEA9P8MAAEA9//9////8P8NAPT/AQDg/xQACQDw/9n/DwDu/wIA/f/9/ycA5v8XAPz//f/7/xMA/P8TAPX/EQD7/xIA8f8PAPv/+P/7/wQA9//z//7/yP8OAMT/BgDo/wcA6P8RAOD/AADV/wwACAAGAOz//f/f/xIAEwABAAwABwDp/wcA6f8AAAYACQDw//z/9/8KANn/EwAJAAkA4P8AAP7/+v/7//7//P8JAPD/AgD1/woA9P/8/w4A9v/9//3/7v/+/9//AwD+//r/yf/4/9H/BgDt/w0AAAAHAAYACwAjAAsA+/8IAAcABQAqAPv/IQD5/w8A+P/9//j/BgD9/wUACADq/w8AIAD//wkABQAYAAAAGgAHABUA/v/3/w4A5f8NAPn/BwA5ABoADAACAA0AEAAVAAUABwAGAOf/HADi/xYAAgAFAO7//f/3/wMA/f8DAAUACgD8/wQA8/8AAAcA+P/q/wIA9f8GAP3/BQD1/wEACQAFAPX/AgAMAAQA+f8BAO7/+P/x/wMA3P/0/+////8BAA8AHgACABAACQD5/wUA4f8GAPr/BAADAAUACwACAPL/AQD1//v/7/8DAP7/AQANAAYA+P8DAOP/AAD3/xQA5////9n/EwDv//b/EwD8/wsA+f////j/8v/7/+v//v/G/wkAz/8CACAA9v8JAPv//P/9/+D/CgDb//v/1v8IANz//v+x/wgA7//8/+X/BQD3/wsABQAFAPH//f/r/wEA/f///wYA/P/k/wAA8v/9/+f/CQDq/wQA7v8MAPP/DwBRAPr/IwAEANv/CQDE/wQA4f8HAPn/BAD3/xYAEgALAPb/BAACAAsAFwARAAcADwAXAAsAAwAEADEAEAAwAAYAKAABADAA/P8BAPz/3f/0/+z/9v/l/+3//v/6/xEA8f///+//BgD1/wkA+v8zAOv/7f/5/27yNxCZAPv/6//7/6//+P81AAAAVAAJABUA/v8JAAQACwABABQA+v8aAAIAGAD///n//P8cAPj/+P/7/yYAAwAnAP7/CwD//w4A+v/P//H/j//x/9n/AADo//v/0v////H/+f+o//f//v/+/wkA//+MAA0AMAAAAN3/9f9i/+L/0v/x/+P/AQDj/wcAGQDz//7//v+m//r/FgD+/ysAAgAKAP7/2P/4/wwA/P/z//z/y//9/57/CQDz//7/OwD8/w4A+P/z//v/mv/8/7r/BQBBAPL/OAD///3/+P/d////3v8EAHv//v8jAPn/UQADABcA+v8jAP//IQD5//v/+//v//z/s////z0A9v/u//v/7P/1/83//P/M/wEA/f/7/wAA8P/r//j/mP/+/8r/CgATAPj/2f/9/w8A+/8gAAMALQD6/yQAAwAIAP7/AwD8//7/+/8FAP7/FQD9/xoABQAOAPr/AQD7//H/9//C//P/wP/5//b/AgAIAAcA+f8GANv/AQDw/wYA6P8FAA0A+f8BAPr/rv8AAO//CwD9//D/y//+/9n/BgDv/wcA9f/2/97/AwD6/wcA///2/9P/AQD7/xMA+v/6/wQA9P/M/wQABAAQAC8ADQBXAAUA1f8NAOv/DgAEAAMAJwAGABgA/v8dAPr/HgDy/zcA+/8sAAQAIwAPAA8ADQDX/+3/7v/8/93/AQDt//3/6/8DAP//CgD0/wgALgAOABQA///v/wQA7v///wcADgD0//b/5P/1/+D///8PAA0Azv/1/+D/AwADAAwAIwASAFoABwBWAPn/DwADACkAAQAUAAYA3v/8/53/BQD5/wQADwACACIA/f/h/wgAy/8WANn/AwDt/wYA9v8OAAYABwAKAAMAgQD7/zQA9f8yAPD/PAD8/xIAAwDT/wIArf8YAPH/BwBkAAYAggARAEwABACj/wUABQAEABEABgBGAA4Ayf/7/9r/9//p//7/5P/y/8L/9/+i//z/IQAKAMX//f/X//f/0v///7b/BgASAAcAMwAKAGIACACD//v/s//t/+z/AADE/wcA7/8GACoABABhAAIATQAMAIv/9v+L//7/7v8EAAIAAwAlAAQA6P8DAA0AAwAoAAYAMwABANT/AgCl//j/8f8BACcACwDY/wEA3v/8/+3/AwAlAAkATgAFAEIACQAhAP7/EwD7/xQABQAxAPv/HgABALH/DABWAAsAQQD6/zAA9P8QAAEA6/8FAAoAAgCcAO3/3f8IAL3/CQDP/woACQADAB0AAwDq/wUAQgD+/+3/CAAIAAIAcgD7/8n/BwDw/wUADgABAHgA/f9KAO//FgADALL/FACHAAEAOQD0/x8A/f/j/wYA9v8FAB8ABwAmAAEAOAD2/+j/BgAbAAQALgABAJXtBA4YAAAABAD/////+/8kAPH/CADy////+f/8//3/HwD1/xAA8/8AAPz/DgABAAoA+f/x//7/6f8FAPb/+f8bAP3/0//t/xwAAQAUAPn/JAAFAAIAAADy//r/JwAAAAwA/f/z//7/9f/4//j/AwD3//7/GQD3/w0A9f/9//3/AQD5//3/9v8RAPX/EQAMAAEABgALABQAEwAMAAsAAAAzAOr/CwDt/wAA+f/3//3/9P8FAPv//f8BAPD/BgD2/yMA7P8HAPf/KAAPAAgAEAAWAA4ACwASAAMADAAJAAUAIAAAAPT/AwABAAMACAADAAMABgDm/wgA/v8PAPz/BgADAAYA/f8DADsAAAAhAPn/QAD9//r/+//z//7/FwD8/wQA9/8NAAIAHQD7/wMA/f/g//T/HQD//wYA+v////z/4P/2//H/AgDv//3/EQDx/woAAwD8//f/AgD7/yYA6/8AAPn/+P/x/+n//P/v//T/x//u//b/AADs/xEA8P8DAP7/AgAEAAEA8/8HAPH/AgDy//r/BQD//w4AAwAaAPP/FADs/wEA/v/9////6v8EAPf/+v/5/wEA6P8GAO//CwD4/wEAyf/+/wEA/f/9//7/AwD9/xwA+f8IAPv/yP/e/+3/+//n/wAA2f8RAM7/DQD2/wAABQD9//7///+z/wQAEwD6////BAAEAAEANQD5/y8A6v9iAPn/AAD5//P/9P/X/+D/3P/3/+3/BgADAPj/6P8EAPb/BwD1//7//v///wsA+P/x/wEABwD3//n/+v/2//3/9P8CAPX//P/J/wkA/f8DAO7//v/K/wwA8v8GAAUA+//9//v/BQD8/w4A///7/wUAPQD0//H/+f8fAAcAKwDz/w0A+f8BAPT//P/8/9//9//i/wMA8P/+/wMA+/8RAPz/AQD+//3//f/z/wIA8f/+//b/+P8MAPX/3v8KAA8A+f/4//z/AgD+//3//v/z//7/AwD9//3////0/wAADQD3/+L/8v8CAPn/9v/+/wEA+P/q/+X/8//7/wYA/P/5/+n/AADd//v/9//8////CQD+/wUA+f8UAPj//f/r/wsAFgAvAP//BAD0/yEAxv/3//L/9//6/xEABgAIAAAA/f/9/z4ADQAaAP//KAD0/zEA+P8lAO7/HgDq/1oA6/8XAPP/+f/z/w8ACgAbAP//HgADAC8A/P8dAPf/CQD0//b/4/8JAPb/BQD1//3/9v8CAO7/+f/1/yMA4v////r/9v/7/xIA//8oAOr/CwDt/+v/8/8TAAkAEwD//w0A+/8ZAOv/7f8SAAIACwAJAAsACgADAAIA/f8LAPv/BwDz/wIACQAGAAYA9P8OABsAGAD8/wMA/v8JAPf/CAABAAoA9/8JAPb/HwADAAgABQABAPn/BQAEAAMA9P8FAAUAAwD1/wUA9P8RAPr/BAA+ABEAIwAOAB8AEgAUABEACAAKAAQADwD9/yIA8P8dAPP/DQDs/wsA0f8UAAMADQAiABgA+/8FAAYABQABAAUAEwD7//n/BQAHAAYA/v8GAAUABQDx/wMABgADAPX/DgAJAAYA8f8FAAoACQDj/wAAFQARAAEADgALAAYA5/8OAPr/DQAAAAkADAAHABoACAAZAP3/PADy//v//f8WAAcAIwD2//7/AwACAAIALwANACkA7v8KAAAAAgD7//n/9/8OAAQADgD8/wkA+P/3//v/EgAFAAsA/f8BAP7/9P/5/wsA///7//z/EAD3/yMA+/8WAAAABgD+/wMA+f8FAP//DwADAAQABgAHAP//BAD3//T/+P/6//b/AQD5/wYA+f/9//r/8v/9/93/AAAuAPv/CAD0//r/9v8BAPn/EQD+//r/+v8CAPv/+v/1//v//v/5/wcA/P/7//H/+/8TAPz/GQAKAB0AAQAQAPj/CADz//n/8P/7//z/4//3/x8ACAAMABEACAAEAAcA9//3//j/DwANAAQA7P8GAAsAKgAOABIADwANAPn/BQD1/wQABwD6/wwACQABAP3/BAAEAAMABwAAAP//AgARAAIA9f8DAPv/BQAFAAAABAAHAAUA/v/9/wgAFgD7/+7/CAD8/wUAAgAHAAgAAgANAP7/+f8DAP//AwASABYAEAD8/wQA/P/v//j/GAACAAUA/P/+//T/CAAEAA8A8f/3//n/CAD+/wAA/f8MAAMABgD5//X/+v/v////JQAAAP3//v8EAPv//f/9/wsAAQAJAPb/5//1//j/+f8RAAcAAwD+/xsAAwD1//L/6v/3/ycABwAJAPf/EQD9/wMA/f/7//v/AwD7/////v/t//n/+P8AAB0A/f8EAP7/+f/5/xIA/f8OAPj//v/v/97/AQDw/wQABAADAPb//v8mAPL/8//9/wMA/v8aAP3/8v/8/////v8SAP//AwD3//n//v8NAP7/BQD7/xEABAAJAPX/BAAEAAcA///9//n/CgD4/+v/6/8UAAkAFwADAAQA+/8MAP//7P/u/x0AEwANAP3/CwDx/xMA/f8KAAQADAABAAIA+/8FAP3/FQD6//H/9f/p////8v/5//b/9//y/wAA4//2//D/AAD0//v//P/5//P/AwAPAPf/9v/8/wIA/f/9//z/CQACABAACgAZAAcAIQARACUABgDs/wEA/v8CAAMAAgAsAP7/DgDu/+3/9/8HAP3/AgD7/xkADgAQAAEACAD5/wwA/v8IAPv/CADz//v/9f8EAPr//f/5/wQA+//m//v/HQD9/wIA/f/8//3/9P8CABEA9v/v//L/0P/p/+j/AADh//n/6v///+D/5v/f/+7//f/7//b//f/c////0v/5//b/BwDY/wMA5v/9/+H/BADw//3/yv8DAOf//f/2/wIA+P/7/+3/AQDq//X/6v/f/9P/+f8DAP3/8P/8/+3/9P/p/+r/8f/3/73/DQAJAPv/EQAAABoA+P8KAPv/9f/u/+r/8P/z//L/5P/v/+H/+v/w//r/6P/y//H//P/n/+n/9P////D/9f/y/wIAEAD7/wEA+//c/+//LwAUAAoAAQAUAB4AFQAIACAAEwAqAAoAJQAOABcAEQAdAB0AIQAUAB0ADQBSABkANgAHACIA/f8OAPv/EQD1/wEA/P/w/wIADgD5////+f/8//n/8f/9//f/+P/q//f/9f8BAOr/BwD4//z/7v8BAPP/+/8RAAIAGgD5/wwA9P8eAAgA/v/+/xEA/P/4//j//f/2/+z/8/8GAP3/EgABAP3/9/8EAPf/BQD//wQA8P8FAPr/HwD8/wQA/f/1//z/EgD4/woAAQAKAPr/HgD///3/+/8OAP//GgAMAAkA9v8OAAEABwD7/wQA+f/3//z/EgD//wMA/v+P/9//8f8CAAMA+f/9//3/9f8CAPf/BgD7//j//f8FAPr////9//r/AwD7/+P/6P/1//n/+P8AAPz//f////r/+f////P/AgD5/wwA+/8BAP3//P/8/wQA/P8QAAUACwAMAAoA8v/6/wIAAwAJAAYADwADAAYABAD1//3/KQAVABcABwACAAIA/v8CAAUA/v////j/CwD6//7/BgAEAAQAJQAHAML/AwD5//v/+f8CAP7/AQAFAAUAGQASAPj//v/4/wcAAgD6//f/9//J/+v/9f8FAAQABQD4//z/BAD8//7//v/x//r//P8CAO7//P/+/wQA9v8BAAEA8v8GAP3/9f/5//j/AQDx//n/9/8BAP3/+v/4//z/+/8GAPX//f/8/wMA/P/0//L/BAAFAAUA/P8BAAIABgD2//n/+//v//j/+v/6/wEA9//7//7/BAD9//v//v8GAP3/+f/8/wMAAAD5//z/AgD7//7/AQAEAPX/+//8//z/AwD9/+X/5f/8//P/BAD4/wYAAQAAAP3/9f/9//b/9f8PAPr/BgD3//7//f8GAP7/AQD5/wUA/v8GAP7/DwAFAPr/CwD6/wMABwD//wYA+v8CAPL/6f/9//P//P/+/wkA6f/0//7/CAADAAUA+f/9//r/BgACAPv/+P/w/7r/+//f//P/7P/z/wUADwAAAAYA/P8DAAIA8P/v/+z/AQD9/wwAAAABAP3/+//h/wEACwD2/+3//P/8//3/AAD///j/+P/9//X/8P/6//3/AQAKAPT/AwDt/w8ABQAOAA0ABQAEAAUA7f/2//r/+f8AAPj/CAD2/wUA8P8MAPf/+//3/wUA//8CAPj//v/9//7/AgD+//n/9v/2//X/5//0//n/+v/z//3/BQABAAcAEAAcAPb/AQADAAUA+v8EAAMACgD2//z/9v8IAAAACAAMAAEA9v8HAPr//f8CAAYABwACAPz/BAD7//7/AQAFAAcAAAACAAQAAAACAPz//f///wcACAAIAAoAAQD6/wIABgAFAPv///8BAAQA+/////7/+v/6//3///8DAP7/+v/9/wQA/P/3//j/AgAIAPn//f/8//z/AQADAPr/AADs/wUA9//3/wQA+/8JAAEA/P8BAPz/DAD2/wMA9//r/wkA+/8HAP//+//6/wcA9P/+/wEABwAKAAwA//8FAAAA+//1//f//f/2/wQA/f8KAAEABwD4/xIA+/8OAPb//P/1//j/AADq/xUA9/8DAB0A5/8MAPz//f/+/wUA/v8AAPn/+f8BAAAA/P/9////8f8LABgA6v/6//3/9P8LAOH/BQAdAPn/CgDy/wwAAwAMAP7/DADd/wsA7P/3/w4A9f8cAP3/9/8JAO7/8P8IAP//+f/6/wIAAwD9//j/AQD3//r/+v8DAP3/BwABAPP/IQABAP//8v8EAAEAAQAJAAYAAwAFAPr////2/+z/8v/x/wIA+/8HAPj/+//x/wQAGgD0//v/9v/4//z/8f8IAAUA+f8MAPz/DgACAAUA/v/8//v/8f/5/+z/AAD4//v/+v8HAAIA9f/t//T/+P/v//7/CwD9//T/7f8AAOr/9v/x//D//f/4////CAD9//P/8f/5//7/+//3//r/+f8CAAIA+//+//3/6//4//L/AQAIAPv/+//5//3/BgD9//3/+/8FAAUA9f/5//v//P/3//b//f8DAPv/+f/8/wIA/P/7//z/BAAAAPr/+P/8////BQD7//z//P/8/wEA///8//3/8P8OAM7/EQDa/xMA5P/9//b/BgDt//j/DgABABEA+//3//7/BgADAAYA+P8JAAUA7f8fAL//AwDy//3/0P/+/wIA+f/z//3/8v/6//r/4P/8//7/BAABAAQACQD8/wEAAgD3/wUA9P8YAO7/BwD5/xcA+/8CAAcACgD1//r///8RAAIAAwD4////AAD7//r/AgDr/x8ABAABAAwAEAD0/wcA/v///wQA/P/9//j//P////v/BwAJACAAAAAUAPv/CQDl/xQA7P8XAO//CQDz//7//P/4/9H/9f/7/wQAAAAEAAUA/P/+/wYA8P8MAAMAAAD+/wMAAwAFAPn//v////z/3f8MABEAAAD5/wUA0f/4/wsABQD//wcA/P/8//v/AgD7//b/9v/+/wIABQD3//n/7f///woAAwD6/wcA+/8NAPr/7//k/wAA9v8DAOv//P/z//f/5f8KAPv/AQD6//v//P/5/wwA+v8WAAgABAD9//j/+v8JAPv/BwAIAAUA//8CAPX/9//+//f/+P8KAPb/EQD8/wgA+f/5//f//P8DAPn/+/8BAAUA/P8GAO7/BwD8/wYA8v8EAAUA+//8//H//P/+//z/CAD2/wIA8//4/+X/BwAHAAIA/P8MAPv//v/3/wIA+P8JAPn/AQD8/wQA9P/5/wMA+//3//7/6/8CAOf/CQDg//3//f8FAAYABwD8/wEA+//4/wIA+f/2/wAA3//x/wwACADz/wAAAgALAPv/AAD+//z/+f8BAAcA8P/z//X/+f/2/+P/8P/t//j/CwAIAO7/AQD9//3/9v8FAAYA9f8FAP//8//6//v/BAD9//X//f/+//7/AwD1//z/AQD8/wUAAgD+//r/+//7//P//v8IAPj/+P/u//z/AAD0/wcAAwD3/wsA/v/8//L/BgDo/wsA6/8EAP7////z/+//2//4/+D//P/h/wAA1//6//D/BQDm/wkA8f8NAPT//P/y/wEADgD1/woA+P8NAAYA6/8GAPr/EQDa/yQA1f8JAOb/GQDl//n/AQAPAPr/AgAAAPn/AwAbAP3/CAD6/wsA/f8NAO//BAD//w4AAgAfAAwAIgABAAgACAAOAAMAFwACAAUA/P/+//r/EwD9/w0ACAAAAAUA/P8EAAEABQD6//3/AQACABgADgALAAoAAgASAAoACwABAB8ABgAWABsADgAvAAcAFQAHABcAAgAlAPj/BAAFAPf/AgAQAAEACwD3/wIA8//+//j/+//1/+f/5f///+3/9P/1/wIA/P8LAAEA/f/5//f//P8AAPv/BQADAAMA/v/u/83/9v8NAAEAEAD4//r/+f/u/woAAAADAPn/9v/h/wQA/P/8//b//v/e//T/7//5//3/9//1////+v8PAPn/AwAEAP3/BgAXAPP/DQAJAAkAAgAEAP//BwD7/woAAgATAPz/GwABABUACQD+/wMAGQD6/xkABAAVAPf/BwABAPv/AwANAP3/GQDr//X/BgD5////AQD7/wkAAAAIAPf/CQACAAQA/v/5/wcADgD6/wMA+P8HAPz/+v/3//3/BAD8//z/BgD8/wYA7P/0/+///P/z//3/6/8CANP//P//////AwABAA0A+P/1/wUA9f////P//P8CAP3/9v8GAP7/AgD3//b/7/8BAPj/CwDz/w4A5P8cAN//FAD0/wIA9f8IAAAA/f/4/wgA+/8PAAEA+v8JABIA8P8JAP7/DwACABoADQAVAAYAGwAUABcA/f8JAPr/FgD//yEA7/8xAND//f/9/wEA+/8GAAAAAgADAP7/EAD5/w0AIAAUAA0AEwATAAUAAgAEAPz/CQAHABgA+P/9/wcACQAGAA8ACgAIABQAEAAZAPv/+P/9/////P8GAPv/DQAcACkA//8eABUAFgAIAAcADwAbAA0AEQD7/wYA8f/y//L/5f/2/wYA7v8KAPf/+////wcA7//9//X/8f/v//j/8v8HAPP/CwD1/wEA9v8GAPv/EwAGAAgACQABABIA6v8qAP7/DAAEAAMAAAAGAD0AFQAHAAcACwD8/wQAAgD//woA7f/9//z/DQAEAAsACgAEAAcA+v8FAO3/BgD2/xQAAgAVAPz/FQDy/wYA8v/+//z/AQD6/wgA9/8NAP//LQAHACUAAQAHAP3/AAD7/wwA9f8lAPf/DQABACIAEgARAP//BQADAPr/AwDt/////f8FACgAAAAoAAUAFwD+/xIAAgD+//3/8P/+//n/+//l/wAADADz/wEA/P/8//n/BwADAAAABQACAP//DADr/wUABQADAP3/AAAIAAQAAAAJAPr/CAD1////CQAHAAAAAgAEAA4A8/8OAPz/CwD2//7/+//3//v/9f/k/+3/AAAQAPf/GQAJABAA/f8HAAQACQAAAAkA/P8HAPj/CQD//xcA8v8TAO//EQDr/wAA8v/7//b/+//q/w0AFwAGAAEAEAD7/xYA6v8QAPj/AgDf/wYAFQAFAAMAJAD6/w8A/P8CAPv/AAAKAAQAAwAxAAEAGAD8/w8A+/8BAPb/+v/0/wkAEAAHAAUAEwD1/xwA+f8eAOj////4/wUABAAIAPn/BQD2//7/+P8GAA4AAwAAAAgA4/8GAA0ACwD7/wUA+v8HAOv/BADi/xAA1f/+//z/BgD+/wcA8v8OAP7/CwD6/wQA9P////P/7P/w/+n/4f/2//z/+f/3//f//v/6//D/8f/u////8//2//j//f/3//T/AADq//b/EQAAAAYA/P8NAAMANAAgAAMA+//8//z/DADm////+v8PAPP/FAAJAA4A/P8UAAkA8P/S/wkACAAMAB0ACwAFAA4AEQAGAAAABwD5/wEABQAFAAIA+v8EAAMACQD+/wQABwAFAP//BAAKAAsABAACAAQA/f8IAAUABgD9/wYAAwAHAPv//v8EAAMAAwAOAPr/DwD+/woA9v8UAP3/AAD9/wkAAAAUAPT/CQD//wcA7v8HAAsABQACABIA8v/9//3/BgADAAYA8P/6//j/+//+/wUA+v8EAAcABwAEAAMA9v/5//7//f/3//n/4f8OAA0ABwAUAAQAAwAGAP//+v/z/wEA/v8NAAsAGAAEAAQABgAWAPz/IwDv/wwAAAAGAAMAFAD3/zIABgAaAP3/LwDl/xEA8/8KAP3/FgDn/xUA7f8QAPr/BgD2/wsA//8SAPj/HwACABkA+/8MAOz/FAC3/wIA8//8/+n/AgD0//D/0P/3//H/6//p//n/AQADAPv//v/9/+b/4P/u//b/7//t//z/AAAAAPr/9//1/wIACQD+//7/+//s//X/6v/k/9v/+P/6//v/AAD//woA9/8HAP7/+v/6//3/BQD7//z/9P/2//X//v/1/wIAAQADAP3//f/r/wIA/f8DAAMA+v/h/wkAxP/w/77/AgDm//D/8f/3//P//P/t/wIA4P/8//H/9f/4/+z/1//t/+//9//v//z/8/8CAOf/3f/x//L/8v8CAPb/+//4/9L////6/wMAAQAGAPv/AwD8//z/AQD2/97/+//8/wIADwADAPf/BADy//v/5//+//7/+f8GAPz/7P/7/+7/9f/5//b/5v8AANT/6v/y//P/1v/l/wQA//////v/8v/z//7/AQADAAUA9f8BAPz/+P/4/wAA+/8EAAIA+f8PAPv/+f/1//r///8EAPv//v/0//r//P8EAPn////x/wYA5//8/+7/AQDm//f/7v8AAPn/6P/x/+n/6P/x/+r/8//h/+H/1v/I/9X///8OAAgA//8LAAQAFAAPAAUABwABAAsACQABAAIACgANAAoA/v8OAAcA//8BAAkA6f/7////BQD5/wIA+v8JAAEA9v8GAPr/+v/0/wAA+P/8/wQA+f/r/+j/8v/1/+f/BADy//X/8v/w/93/2v/g/+7/4v/t//H/2//z/9n/CADm//r/3/8LAPD/CwDg////4/8cAP7/CgAEABsABwADAAYACAD7/xgAAQDo//z/+v/4//7/+v/l/wcA5f/6//v/DADt/yUA7/8SAO//AQD5//b/9f////f/BgD0/wkA+P8SAPz/AwDu//3/9f/u/+j/8P/x//n/7//g/+7/rv/s/7//+P/c/wIA5/8IAP7//f8EAPr/AADz/wwA+f/6/wAABQD8//3/7v/5//z/+v/x/wAA8/8IAPX/+P/1/+T/9v/f//3/wv8RAAMAAwD9/wEA9v/9//z//P////X/BwDp//7/7P8EAPn/FgD4//7/+P8IAP//EAACAAIABwD2/wAAAgACABUABQAJAPj/AADr//z/+//v//z/+/8BAPf/DgD4/wMA5//5//7/+/8jAPb/5v/1/+v/7P/+//b/AwDz//3/+v8CAPr/+//2//L/9//9//n/BQD8//7/+v/k/wIA7f/1/+7//P/f/9j/BQDt/yQA5P8uAPj/BgD3//7/9f/7//n/7//6/w4AAAAGAPr/4//s/+D/8v/r/+//9f/y//v/4f/5//r/7//6//X/BgD3/wsAAAD3//D//f8TAAAACQD4/+b/9f/4//b//f/y//b/+P8IAAEABwDx/wAA9P/s//7/GQD7/xwA4f/+//3/2P8IAPb//f/3//b/xf/x//f/4f8CAPb//f/2//H/+//U/wwA9v8IAP7/BgAGAAUAEgABAAQA/v8CAPr//P/6/wUAAgADAAwAFwAKAAYACAD9/wMA+P8DANP/7f/1//j//v/4/+b/CwAHAAYAAgAMAAgABgANAP3/EQAJABAA/v8OAAQA3f8EAPX/+//9/wMA9f8BAPz/9//1//f/AAD6//v//f/1/wEA8f8LABQABwAIAAgA/v8DAP3/AAD9//n/+f8BAPb//P/q/wIA//8MAPr/AQD5/w0AFwD6/wcAAgABAAYABwD8/w4AAAAXAAsABQD+/wYA9f/5//j/BAD//wYABgD7/w0ABgAIAP7/BwD1/wYA7P8GABoA9P8DAP7////9//D//f/p//X/+f8CAPT/DAD1/wEA9f8FAAcABQAHAP7/AQAOAP7/BADU/woA8v8TABUAAQACAAIA+f8IAAcABQAOAPr/CwDv/xEA+v///wUABAAHAAYAAgD8/wQAAgAEAPD/8P/1/wsAAQAGAAsA/v/p/wgA9v8IAA4ACwATAP//7v8LAAEACQAKAAIADQD+//P/CQAEABAABAAEAPz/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/P/z/wEABQARAPn/+/////r/9v/9/+z/BwD6/wYAAwAEAAkA+P8MAAUA9/////r/BAD//wwABgAFAPv/BQD9/wAABAD7//r/9//4//v/8v////L/CQDu/xcACgALAAAADAD2/+7/6/////3/BwD7//f/6f8CAPH/AQD+/wMAGwAGAOH///8HAAgA+f8BAAAACgD6//n/6//9//H/BADv/wsAAQAJAA0ADQAkAAUA4P8AAPD/9f/2/woAAAAHAAcACQD5/wAAAwAKABIACAAKAAIAGgDv//X/DAD3/wQA/P8EAAEABAALAAkA/v8GAP3/9//p//H/8P/7//P/6P/7/wsA+P8IABAACAD//wcABgAEAO//9/8LABwA8f/7//v/AwD9/w0A+f8FAOv/BgD7/wkACAAIAAgAAAD+//n/EgD5/wkAAgALAP7/CwD5//L/CgDw/wAA+P8EAPz/CQALAAYA+P8DAPP//P/0//b//f/1//H/+P/z/wgA+/8HAOv/CAANAA0AAgAIABUABQDp//3/9f8FAPn/BwAEAAwABwAEABAAFQARAA8A+f////v/BgD+//T/9v/z//3/AgAGAA0A+v8RAAQACQD6//X/BQDu//f/9P8BAPr/7//2//H/AwD2/xIAAwAEAAwABAD6/wIA/f8TAPb/CwAEAAYA2//2//j/8P/3/wAA/P8KABIAFAAOAAIA8P8CAPn/BwD4/wIA9/8KAPr/AQAAAAYA8P8HAP//CADg/wYAAQAIAPb/DwAEAAMAFgD5/+v/DgABAAIAEAAAAO7/AgD4//z/8P8MAAAACgAIAAwA8P/y/+n/BwDy/w0A/v8GAPj/BAD1/x0A/f/7//3///8EAPv/+/8AAAYA+v8QANv//v/7//b/AQDy/wgA8P///wIACQD3/wwACwAEAPb////5/wgAAgD1//v//f/v/wkA6/8FAAIA+//6//3/FgD8/woA+//9//z/DQD//wgA+f////v/7f/+//n//P/R/xEA6P8SAOX/CQACAAIAwP8TAA4ACAD9/wcAAwAGAAkA/P8DAPP/AwAKAAwAAQDz/wMA9v8GAOj/9f/n//z/6/8BAOT/CAAGAAUA+v8GAP7/+//0//3/wf8HAMT//P8DAAMA+/8EAOn/AwDz/wYABAAKAAYABgDl//L/3/8FAAsACQDp/wAA+v8EAPD///8JAAUA9P8EAAIACAAQAAMA8f8AAPH/+v/w/wAA+P/8//b/BAD7//v/+f////b/AwAMAA4A8v/5//H////8//7/CwAAAPn/+P/1//7/DwD5//7/+//v//v/GgAFAAgA+//1//z////0//n//v/7//n/8P/+/+7/BQD5//7/+f8FAPb/8P/6/wcA/P/9/wEA+//1/wEAAgD8//T/+f/s/wAA/P/5//P/9//0/wMAAAD9/+T//f/2/wQABQAHABYABgASAA0A6//6//H/AgD7/wQABgAKABEADwAEAAkAAAAOACwADgAQAPz/GAABABwA/P/P/w8AEAAJABUABwDx////7v/2/+D/AQDP//D/9//6/wEA+//m//T////9/wIA/f/y//n/6P8CABIA9/8AAPr/+//8/+n//P8KAP7//P/7//P//v/9/wQA9P/7/wMA///4//r/8P/5//v/9v8mAPb/BQD8//r/+v/r//f/+P/8//3/+f/2//3/BAD///7/+v/a//n/+f/5/+n/+f/3//f/9f////3/+//3/wAA9v/8//7//v8EAPr/9f/2//j/AADu//f/8f////n/+P/y/wAA9f/8/wgA/v/n//z/+f/6/wkA//8FAPv/9v/6//r/BQD3//b/2//4//n/9v///woA+/8BAOL/9v/6//v/7P////L/+f/y/wAAAgAIAAsAAADw/wQA+f/9//z/+P/v//P/8f/8//z/AQACAAEA/P8FAPn/AgABAPb//f/+//f//v/z/wUA///5//b//P8DAA4AEwAEACUAGgAXAAkAGAAGAAEA/f8PAAIA+//6/woA+v8FAAYAFAD8//T/CgAMABAAGgAMABkABgASAAoAAQD9/wsA//8BAAwAEQANABgACwATAP//9P8JAAQAEwADAAQAEgADAPL/AwD+/wgADwALAAwABQD9/wIADAASAO//8//L//P/+/8BAPb/CwAEAAcAEQD//+//BQDz//j/+v8DAAEA/P/8//f/BADy//f//v/c/xoA9P/7/+r/DADp//f/6//8//r/+f/s//7/7f8BABUACAD9/wsABwAEAPP////8/wMA/v8HAAcABwADAAgA6/8eAPf/BQAOABEACgADAPb/AADl/+v/CAD9/wEA/P/8//n/4P/5/97//v/0/wUAAAAFAOb/DwDs/wYAAgAEAO//AgAcABIAGAD6/wMA/f/6//r/EwAIAA4A9/8PAAkA6P8FABAAAgD4/wMA8//7/8j/BAD9/wEAEAAIAPX////+/wUA/P/+//n/AgADAAQA+v/9/wEA+v/3/wAA+f8KAPj/AgD+/wMABQAFAP7/AgDz//7//f8IABIAAgDy/wUAFwADAPv/BQABAAcAGQATAAoAAwAMAP7//P8EAAgAAQAFAAUA9f/8//7/CQACAAYABgAFAA8AAQD5/wQABgAFABcAAQAQAPr/+v/7/wwABAALAP3/EQAEABAABwARAA0ACAABAAcA/P8YAAAADAACABEACAAHAAgA9v8WAPT/BwDy/wIABAAEABgAAwAFAAUA/v8GAPP/BgDw//r/8f8BAOP/9v/t//T//P8AAPz/BwDw/wcA+//9/wwA/P/8//v/4/8IAOP/AADe//r/xv8GAO//BwADAAoA5/8MABMAAAAEAAQAEQABAP7/AQDC/wcA4/8HAPv/BQAHAAQAAQD9/xoACQAQAAEAEQAJABEABAAnAAAAAwABAPL/BAABAAIAEwAGABMAAgAeAAcAJQACAAQA/v/z/wAABgD+//r/+P8AAPv/+f/9/xEA+f9YAP7/BgABABIACwAVAPv//P8IAOv/AwDy////+/8CAAIABADw/woA8/8CAPn/CAAMAAIAEQD4//7/+v8IAPv/DwD7/xYAAgAZAPr/FQACAP//CAD7/wIA8v////X/BADl//r/6f8HAP//BQANAAkA+/8CAN7/AAAAAAQA9//8/9D/BAD3/wUA7P8UAMH/FgDj/wYA8v8GAOX/BAAUAAMACgATAP//BABfAAMAJgAMABMACgADAAwABwAHADYAHQAGAPz/8P/7/zYABwAsAA8ACAD+//n//P8FAP7/+//7/woAAAACAP3/AgALABYAAQDu/wEA7/8FABQABwASAAUABgD///n//P8EAP7/RAAGAB0ACQAbAA4ADwAEAAQAAAD4//3/LgD4/wMA/f/1//r/7//8/wgA/P8UAAMAFQAKABgA+v/7//z/HQD7/zAABwAvAPv/AwD///b//P/+//z/DwD7/xUAAAD3//v/JAD+/xwABAATAP3/FAADAB8AAAAdAPz/CgD7/xEAAgAWAPn/XgD9/x8A+P8dAP//RgAHABoA/P8UAPf/HgD8/w8A+v9HAP7/KAD7/0IA6/85APX/HgAAACsA9v/3/wgA6f8EAP//BAARAAEA7/8FAAsACgAUAP//CAAIACIAAQD+/wUABQAFABoA9//x//T/MwAJABAACwAWAAAA+P8CAAQAAgAQAP7/JAALAA8A//8LAAgADQADACQA//8NAAUABwD7//v/+//E/+//yf/6/+z/9P/o//v/4v/u/wsA+/8DAAAA9v8FACAA//8IAAMA9v8CAP7/BQADAAMAKAALAAcABAAAAAMAFgAAAAEA/P8NAAUABAD7/wAA+P8XABIAFAAIADMACAAKAAQA/v/8//X//P8FAPv/CgADABgACgAFAAcAHgAIAPH/AgD9/wEAAwACAPb/AwADAAUABgADACcA8v8eAOT/HADy/xEA/P8RAP7/CgAEAPj/DAAGAAQAAQAEAAYAAAAQAAkA9P8BABYABwAGAP7//v/2/wQA+P8OAPz/7v/z/wcA/f8pAAEADwAIAAoADgBAAP//JwD5/ykA8v9AAPr/JgD1/ywA+v86APz/9/8HACgA/v8pAPb/IQDv//n/+f/f/wEA7v/5//3//f8BAP3/8v/6/w8A/P8+APr/RgD//0EABwAKAP//LgAKABYA8/8eAP7/CQDy/wcACAAFAAEADgD2/xIA+f8EAPv/+//9//X//v/y/wIAPgDd/+n/EQD//wsABgACABcA+v/3/wkAAwACAPL/CQD8/wwA8P8JAAAABgAKAAQAAgADAPz/BAAsAAQADQAFAAwA//8BAAYAFwAGAAkACAD3/wIA5v/6//n/+P/z/wEA6v/8//D/AgD6//3/AwD8//3////j////7P8HABMADwAtAAQAQAAMABgA+/8HAPv/CADx/w4A+v8WAP3/AAD7/wkA/P8dAP//FQAEACAA8/8aAPr/JgD+/0MABwA7APr/HwAEAPL/CAD//wQABAACACMA7v8RAPz/BwD//w8ABQABAAQA/f8DAO//BQDf//7/8f8KAAYAAQDy/wsAFgD+/xUAAwD5/wcABgABABgA/f8SAPX/EgAAAAkAAwDy//L/JQAKAPX/5v/4//X/CQD6/wIA+/8VAAIA/f/5/wsAAgAHAP3/AAD5/+///f/f/wUAGwDw/wUA+v8CAAQA8f8MACAAAAAHABAA9v8SAPb/BgAKAA4AJAADACkAFAAYAAcA9v8BAP7/DAD3/wYA9v/1/+v//v/6/wMAAgAGABgACgD3/wIAAAAIACAABQD2//j/BAD+/w8ACAD7/wAAAAAFAPv/AgDg//3/7v8JAPf//f/C/w0A6v8OAP7/CgAQAAsAEQAAAPv/BAAFAAQA8f/9//f/AgD3/wYAAwANAP7/AwAFAAMAAQAFABEABwAZAPz/CAAIAO3/AQD7/wMAIgAQACAABAAEAPn/O/BNCu7/AgDR/w0ACgAHACMAAQATAPL/qvE+Dcr/AAD2/wUA/f8GABIABAAvAPr/uPBmDBsA/v8IAPb/7P/6/+L/DwD870wMAgD5//j/+P/T/+n/7v8CAPD//P/9/wcA+P8GABsAGAAVAP//DQADAHfwMQwKAPr/AwD6//7/+P/v/+3/+P/+/+r/CwAAAA4ADAAMAJTrEQ/f/wIA1v8bABgAAQAPAPv/DgD5/wIA/P8VAPz/BAD7/1rtMg9fAP//FwD6//X//v/2//j/8f8AAJX/AQDx/wgABwAEALTsnw8BAPb/+P/9/+7/AwD1/wUA6P8AAPr/BgADAAUAEAACACQA//967hoP5//7/9n/BQD5/wMA/v8JAAQAAwANAAIAIQD9/xcA+P+77acOBAD4//r/9v/Q////2/8IAOP/AgDb/woACwAJAAoAAQADAAYACAAEADYACgAXAP7/GgD3/xQA8v9w6mIPLwD2/wUA/f8AAPn/+v/+/9H////b/wQA7v/7/+H/BADM//z/+v8DABYABgA6AAYAKQAIAOToww7n//3/4/8FACcADgArAAsADAD///v/+f9w6z4O2P8OAPv/BQDa/wsAEAAJADcAAwAUAP//GwD4/wEA+v/9//n/7f/y/3jscQ4qAPb/SwAHABsA/P8GAPn/4f/4/w0A//8GAP3//v/+/+b/+//j//T//f/8/ygAAwAQAPz//f/8/w8A+//+//n/HQAEAAUA+f/+//r/8P/6/woA+v/4//j/BwD8/wAA+v/Q//X/4v8CAPv/AwD+/wcA+f/8/wsA9f8CAPr/6f/5/+f/AwDj/xQA1f8UAO3/AwD1/wUA5v8AAPP/CADr/wYA8f8IAAcACwASAAUADgD//yAA7/8oAAMABAAKAA4A/P8BAAMA+f8HAPH/AgAAAAMACgADABoA/v/l/wcA5v/8/+D/CgAKAAUAEQABABcA+P/8/wcA8f8EAPz/BQAZAAQAGAD+/wQAAgDx/wIAau+/DBUACgAVAPT/HQD8/w8A9/86APD/DQD1/wUA9v8AAPz/9v/6/xsAAwAQAP7/CgACAA0A+f/7//7/FAD7/9n/7/+9/wwA/P8LAOP/BQABAAUA/v8CAPT////y//z/+f/0/+P/9P/v//L/2v/3//v/AQDz/xwA1//+/+//+//z/wIAAAAEAAwACwAiAAwA+v8VAAoAFwAFABoADQAPAA0ABAAQAPr/BwD3//n/+/8JAPz/OPFYDRoA/P8EAP3//v/1/wEA8P/7//f/4//3/9L//v/x/wEA9f8MAPz/CgAEAAgAGAATABMABAB38GMOPwAAADYA+P8KAPn/DAD+/woA+P8OAPz////8/wsA+v/w//3/oP8DAMX/+v/q/wUA9P8SAOL/BgD+/wQABAADAPz/AwD+/wcABQAEABEAAADr7O8O/v/6/woA+P8AAPz/+//6/wIA+v/x//v/GQD8/wMA8//w/wQA9f/8/wEA+P8KAPv/+f/+//P/BAAFAPn//v///5D//v/0/wkAEQADAOL/BQABAAMAFgADABoACQAcAAMAWf/3//P/BAAbAAkABgAFACwA+v8OAAIA8f////X/BwADAAQA8v8AAPj/BAAQAAgA4/8CABIACQAWAP7/CgD8/wQA+/88APD/CQACAOr/CAAdAAEA1P8FABYABADS/wgAEAAFABoAAwAUAP//GQD4/w0AAAD6/wgADwAEAM3rfg8ZAPz/DQD5//z/+f8HAP//AQD9/wgAAwABAAQAIwADACEA+f/8//n/IgABABUA+/8WAPj/8//6/wQA+f8fAPf/BwD6//j/+f/Y//3/4f8FAPf/BAD9/wUA8/8GAM//BADl//7/9/8DAAIABADE//r/4/8CAO7/BQD6/wYADgADADkA/v8FAAMA5f8CACAABQDY/wIADwAGAPL/BADb//f//f8DAAsACADY/wEA/v8EAAoACgD97d4PLwDt/x4A9/8CAPz/JwD7/x8AAQAFAPz//f/+/wMA/v/9//v/EQD7/yEA/v/3/wUA9P8CAP//BgAGAAIAKgD+/wMA9v/x//z/JAD9/wsA+f/4//T/+P/8/zAAAwAIAP7/CQD6/xIABwAeAO//oP/x//r/+v/l//f/8f8EAP7/CAAHAAYA9f/+//r//f8AAPb/+//9/w0A/f8BAPz/+P/9/+r/BgD4////BwD3//X/9f/y/wEA0f8UAP7//f8eAO7/z/8IAPb//v8RAPr/yv8AAND/BwDo/wcAMQAEALr/AwDt/wgAGAABANv/BQDz/wUAKwAIAB8AAgAHAAUAPgAFANH/AADj/wMAyP/5//j/AQAIAAMA9/8BAM//+v/g/wcABAAFADkABwAGAAQA0//8/+T/AQDi/wgA8P8PAGsA+/8DAAUAEAADAMf//f/0/wUA7f///+3/BQAOAAMAHQD//+H/CgABAAcACwABACMA/v8QAPv/MQD//97/BAD3/wYA2/8EAA0ACABlAAYA+P8EANj/AgD+/wQAAwABADkAAABI7Q0PZQD5/x4A+P8BAPv/7//1/xsACQBVAAMAJgD3/9X/AAD///7/awD4/wIA/f/4//3/0v///8r/AwAiAPn/FwD//xwA9v8VAP3/BAD9/+r/9/8SAAAAEgD7/wYAAgD9/wYACwACABYA+f8YAAMACQD7/w4ABwAWAPr/KwD7/wMAAgD4/wMASQAIACEACAAjAP3/NgAEAC0A/P8FAP/////8/wkA//8iAP//CgD9//n//P8eAP7/CAD3/9T/9f8MAP3/GAACAA0A+//l//z/7P8DAAoA+//5//X/0f///9z//P/O/wQA9/8HAAEABgDr/wQACQD5//b/9//U//z/4P8FAPz//P/x/wQA7v/7/9H/AwAEAPz/qP8BAPn/AwALAAsA9v8DAPD/+P/8/wUA8//+/wAA+//u//z/zv8DAOz/BQAEAAUA9P/8////+//u/wEA6f8HAPX/DQAFAAMA8f8HAP7/BwASAA0A+v8JANL/GgDk//z/r/////j/BQDi/wYAEwAFAPD////S/woAAQACABgAAADr/wYAAwADADbtVw8gAP//IAD6/wIA/f/q//r/EwD5//P/+v+n//j//P8DAAIAAgDs/wQA9P8GACQAAwDU/wQA9f8EAP//AwDz/wUADQAEAPL/CgAGAAIAKgD//y0A+v9t6kEPKgD+//j/+//K//r/IwD8/wIA+f/8//v/qP/3/+v/AQDZ/wkA/v8CAAQAAwD4/wkABQAFACwABAA+6SUPNAD0/9b/+P8ZAPb/6v/+/xAA9//y//v/2f/8//7/+P/2//v/8/8AAOf/BgACAAkACQAKAPv/AQDr//3/+P/2/+////8AAP3/CQD7/+3/9f/4////6/8KAP3//v8AAPr/+//+/wsA+v/s//n/6P/+//j/CQDy/wkA9//4//b//v/e/wMA5//7//T/AwAFAAQA/f8EAPH///8YAA0AKwADABcACgAfAAcACAAFAD0AFAA3AAQAHQD9/x0AAQAHAAIA7/8EANTq3A4bAP//BwD9//H/9v8YAAUAEAAAAAgA/f8HAPj/AQAFAAoAAQD4/wcACQAEAA4AAgAZAP3/DwD8/wYA9f/t/+f/9P/6/8v/+P/f/wQA3//9//L/AwAGAAEA9v8CAN//9//U//3/5P/3/7H/9f/O/wEA1f8MAAwABABBAAsAOgACACAACgD5/wIAzP/6/+3/BADu//r/2v/+//r/AwD//wcAFAAIAOv//v/5/wMA+f/2/+7/AgAIAPv/+//7/+T/+//s/wcA8f/4/9r/CwDm////5/8CAPv/BAARAAkAOwACAC8ACQDA//v/2/8DABIABwBaAAYAvf////D/BAAGAAMA/f8EABQABQBHAP//y/8GAA0ABwAdAAMAKAD+/wcA+P8MAPv/IAADABgA/f8qAPP/9v/7/xoA//8NAPb/CwD8/2MA/v8IAAQA//8GANX/CAD8/wMAFQAFAAEABADa/wkA+/8GADAAEgAZAAMAEwD8//j/+P8FAPn/EAD7/wQA+//N7XwOMAD3/zkAAQAkAPn/9v/3/+3/+P/x//X/8P/9/wcA/v/u//L/7//4//L//v/R/wQA1P/+/xYA+/8KAPv/AgD6/+//9//4//T/+////8v/AQACAAgA+/8QAO//EwD+/ykADQADACIA+//2/wMA9P8IAAEABQAHAAMA+OyaDQoAAgAvAO//GwDq/wkA/f8KAAMABgD8/8f/7//2////1P8EANr/CgD8/wUA6f////r/BgDu//z/9/8DAPr/BgAFAAUAGwABABUABwACAAMA+/8FAAYAAQD7/wUAGQD6//P/CgADAAYACAADABMAAAAOAPv/oukuDi8AAwAEAAIAAwAIABIABwA0APr/JwD4//v/+f/l//X/CwD9/xIACAADAP//AAD8/wYAAAASAAkAHQAGAAAABQDu/wUA+v8EAAEAAwAhAP//LADz/wgA/f/+//3/DAD+/x0A1v8SAPv/GAAKAP7/AwAEAAEA7P8MAOX/MgAPAAQA+f8DAAMAAwAtAPn/CAAEABgA/P8hAPf/FAD0/wkA7v8SAOr/GQDs/wEA9v/2//T/AgD8/y8A6/8ZAPn/BAACAPz/BAACAAIANQDt/w8AAAAGAPn/FwAAAAYA+v8EAPb//v/7//v//f/x/wMA+f8HAPj/+P/i/wcA7v/6/wMA+//8//3/1/8FAAEA/v8TAPn//P/y/yIADgAOAAAACQD9//z//P8BAPz/DQD8//z/+P/M//b/5P///9P/BgD1//7/5v8CAP3/AgAHAAYAyP8EAPb/AwD//wgA/f8CAPT/AQDt//P/7P/3/9L//f/I//P/T//2//X/AwDw/wsA+f8WAOH/AwC//wEA0/8HAOP/EwD7/w0AIAAGAGIABwBiAPv/MgAEAOj/BwCu/w0AkP/6/7H/AgDY/xEAHAAKAGAACwD5/wIAAwACACIAAgDy/wIAiv/5//L/AwARAAUABwAFANb////y/wIA+v8EAAIACwASAAkAEgAFAPP/CAAFAAYAKQAPADEACwBhABAAFgD8/wcA9f////f/neh6Dg0ABAAOAAAABAD3/x0ACwAzAAAAXgDj/wwA+P/6//z/VP/b/+T/7f/f//z/8//j//f/+f/V//r/8/8DAOv/9//e//j/8/8AAPX/AwDu/xEA8P8JAL//DwDl/wAABAAIAAkAAgD+/wQAIAAQAP3/AwAEAAoAFAAFAP//AwD0/wMAAQADABMADwAPAAUABAAGAAwABgDs/wcA5/8WAKAACgBhAPH/CPUlCf///f/9/wAAle3NDun////5/wkAFAADAH/wJgr5/wAA+v8DABIAAwCi8P0K9P/6/wYADAAHAAMAlfD9CvT/7f/7/wIABwALAP7/BADw/+//8//8/w0ADwD+/wEA7v/0//v/AgAYABQAAwALAAEA+//7//P/BwAFAAYAEAAQAPf/afAaC/r//f8CAAQAbvA8C/z//P/+/wIABQAGAHDwAAvs//v/AQADABgACQBS8KUL//8DAAcAAQD/////Y/BpCv3////8/wMABQABAGXwsQvz//v/BgAGAHnwFQv8//v/AAAIAB7tQA7z//7/+P8EAAIABwAKAAIADQD7///skQ7u//r/+/8DABEABQDO7G0O3f/+/+r/BABEAAoAFAD//2Lujw0BAP3/+v/7//b/BQBT7oUN/P////f/BwAIAAEAjPE7DPP/AADu/wUAGgD+/2DxWQ3q/wcA/P8CAAAAAwAGAAUADwD+/wkA9/+48OEL6//7/wIAAwCT8FIN9v8CAAEABQAKAAEABwD7/wbxYgz0/wAA6v8JAAsABQAYAPf/V/M4DA8AAAAFAPz/9P/7//H/BAAHAAIAwvMZDfb/AAANAAYACwAAALzyyQvq//z/AAADAAsADAAIAAEACAD5/0fyOQzn/wEA9f8JAPT/BQAnAPn/VvP8C+T/CgD+/wQAIQABAAYA/f/+//r/vPKVDfL/AgD//wIAEAADAAcA/v988KENBAD9//b//P/o/wAAAwD5/9f/CQAEAAMADQAAAAIAAwAKAAAABQD9/8Pwng0DAPz//P/+/9j/+v8NAAgADgABAAUABADa8IEM+P/8//T/AwC+7/UMDwD9/wAA///6//3/mfB2Def//f/+/wMACAAGAB0ACwAAAAUAEAABAAYA/P/28IEN8P8DAP3/BAACAAYADAACABYA/P9I8xkMCAD9/wYA+v/w/wIA/P8FAP3usw0YAP7/BQD8/+b////y/wQApO/cDBoA+f/5//z/9f8EAPf//v8EAAUA+v8BAPH/AAD//wcA8P8IAAMAAwAfAPf/BAD+/xbvOw3x/wUAAwAJAPr/BAANAAoADgD6/wEA8f92788M+/8AAPD/CQD+/w0ACgD//wkA+f8IAPb/1u0WDPz//v/6/wQA++vdDhkA+P/r//z/+P/8/9v///8OAAgA+P8CAOT//f/1/wIACQAFAOr/AAD4/wMAAgAEABEAAgBBAAQABwD//zvs9Q7s/wEAJQAHAB8AAACv6/UODwABACIA+P/q//r/1P8BAPT/DAAUAAQADAD//+3rRw/v//v/+P8CAA8ABQBG7C8Pu/////z/AwD//wUAKgABABYA/P967vEO6v8BAOz/DAAfAAQADAD7//r/+/9C7cIO5//9/+z/+f/4/wUAIQAKAGTtjw7n/wEA/P8BABEAAwDE6TAP6v/+//D/AgDr/woAIgAGAAMA/P8hAPj/YujPDvD//f8LAAQA//8DAAgAAQDW6f8O9P/9/8j/BAAvAAUAEwD8/7nrqg7X////9P8EAAwACgAPAAQAGAD+/wsA9v8r9REK+v/4/+n//f8CAPr/CQAAAAEA+P/f/9/////7//P/8v/7//T/AQD5/yAAGQADAP3//v/6/wwABAAIAP3/DQABAOD/7v8OAAMA/v/7//f/+v8NAAMABwD8/w8AAgACAPv/AwACAAAABQADAP//AQD7//j/8P8JAAgACAADAAIA/v8YAA0AAwD2/wYABQASAAEAEQD6/wIA9//w//P/8//7/w8AAgD7//r/DQD+//v/+f/w//r/NwAMAP//+v/7//r/6f/2/wIA+v/x//3/CwAAAPX/9P8FAPr/BAD//wkABQALAA0AEgAHAAMA///x/+3/AAD1/wIA/f8JAAUACAAKAAMA//8DAPb/8//q/wIA+v/3//H/+//+//j/BADz//z///8ZAOz/8f/3/wIAEQAcAPn/EAD1/wUA8v/p//z///8EAAgA9//5//b////p/+j/6f/+//j/AwABAAUAFQAHAA8ADgARAAcABAAEAPj//v/r/wIA/P/4//n//v/y/wQA8//+/w0ABQAAAAsA8//+//n/+v/m//v/sv8GAAAAAwDi//j/8P8DAPz/DwAlABgADQAFANf/AgAQAAkA/f/8/wkA/f8QABgAFAD7//v/BQAGAAcA9f8CAP//BgAKAAgACwD9//r/CwAYACgABQAFAAgAAQD6/wQADAAIAAEACAALAAUABwALACEACwAQAPz/AgAFAAcAAQAn9egJ+/8BAAkAAwD/////WPWyCfX/+f/8/wQAMPUiCv7/AwAGAAMA///8/2/1twkGAPz/8f/9/wAABgAD9SYJ+v///wIABQD//wkABAD//2n1RAn7//7/CgAMAP///f9t7HAN9//8//v/BAD7//7///8MAAUAAgAKAP7/BwD7/3jsew3///3/+v8AAPv/BQAEAAMAaezFDfD/AgD9/wUABwABAA0A/f9G7ZgNGQD7//r/+f/0////BAAFAPv/BgD5//b//P8CAAAABQBG7JEN8//9////AgAEAAIA+P8EAA0A//8h7GkN+f/8/+v/BQAOAAcACgD//wUA/P+V61wN8P8DAPb/BQAXAAAACAD8/+3qKg39//z/9v8FAAIACgAGAAAAAQD7/67qRw0JAAAABQD8//X/AQDj6hYNBwAAAAgAAAD5//n/n+pNDQUA+v/5/wMAGPT1Cv///P/1/wIABgAEAOPzPQsSAP//AQD7//j/AAB+8ogL/f/8//n/AAADAAkABQAAAFUEywsMAPz/+//+/wIA+//7/wAA9/8GADEE0gv4//7//P8GAAIAAgBFBMIL+v/7//7/AQADAAQAbPPKC/7//f/x/wQA+/8GAAoAAQClGMkG/f////r/BwAEAAMABAD7/ykOj/78//3//P8JAAQA/v8BAPv/AAAJAMHkQ/76//7/AAADAMoeSv79////+v8EAAYAAAAHBLoL+/////r/AQAFAAIAOQS9C/z/AAD9/wEACAACAOIEtAzr//3/AAADAAoAAgDfBaQN8f/8////AgAFAAUA+ADuC/j/AAABAAUABQABAJUBXwz1/wEA/P8DAA4AAwADAP7/twFxDOf///8XAAYAAwD//3EC3wz9/wIABQADAAwAAAB1AugM8//+/wcABwAIAAAA1AO5DRAA/f8IAPv/8f///5QE1Q3t//X/9P/9/+n////u/wcAMAADAAwABQAPBLAN+f////T/AwAFAAQACAACAAgA/v//BOUNEgD+/woA/f/t//z/6v8EAJkEyw0FAPj/7v/4//f/AAAAAAQA9/8AAAUABQCxBMgN9v/+//n/BAD//wQABgADAAkA/v8GAP7/pQJUDR0AAADv//n/7v///////f/3//////8EAAUABAAGAAAAjwJGDfL/+f8HAAoACAABAGsDmA0ZAPv/BAD7//n//P8BAPr/6P8AAOz/9//z/wMACAADAAEACwASAAEAAQADAPj/AgAMAAMAwwOvDQQA/v8NAAAA8//2/+///f/1//f/5//+//X/AwAIAAIABgAGABEAAQAAAAYAEwAHAAQACgAEAAAAFANkDQ8ABgAFAAgABgABAAcA//8GAPr////8/+X/9P/1/wAA8P/8//j/AwDf//f/7v8AAAAAAwAQAAcAGgACABAACQAHAA0A+v8CAAIABgAVAAwACwAAAPr/+P/3//v/BAD6/wEA+P/wAnoNEgD1//3/+//6//3/8P8AAPj/AwD1//7/+f8EAAkABQAMAP//BAAGAAgA//8yAqsM/f///+r/AgAOAAUABgAAAP4AxwsAAPr//P8BAP3/BAABAAgAWALUDPv//P/5/wIABgADAI/w1w4AAPr/8f///+//AgAjAA0ACAD+/wzyHg/j//z/6P8DAAMAAwASAAEAPfcIEPb///+r/w4A5f8KAP3/AwAEAAMALAACAEoA9f8JAPz/W/z8D+3////k/wkA//8EAA8AAgCa/J0P4P/1/+H/AADt/wMA+/8EAAcABAAXAAQANQAAAEr8Ow/6//7/9/8MAP//CAATAAQA///2/wQA+/9f/NoO+v///+3/FQABAA0AEAD9/3z8ug4GAPb/BgD9/w0AAQAFAPr/wP/+//X/BAACAAwACwADAAkA/f9+/CoP8/8BABAACgALAAAAAgD8//z//P8m+lIQ0ADx/8r+9//+//v/aAAHAJQA/f9eAAUAIADy/2IA+/8pAPv/CQD8/+j/+f/I//n/vf74//H/+/8DAPv/DgD//1UABQCHAP7/HAD6/w4A9/8oAAQAEAAKAAwAAwBQAAEACgD6/wAA9P/u//P/sf/m//r//P8AAP3/BAAAAA8ABwBhABIAPwASABQAAAADAPr/VQD6/0MAEwAhAAMAPQD//1oA+f8zAPb/q//s/73//P/+////DgD7//L/+v+P//f/KQD4/+X/+P+w//z/vf8EANv/9P////j/BgD8/yMA/v8EAP3/+f/v/w0A//8HAP3/AQD8/9z/+v/v//X/5P/+/+b/+f8JAPv/9P/3//b/8f/v//L/AQD7/wcA/v8KAAIADAAHAA4ABABEAPb/CgD5//X/AADg/wUA5v/9/wsA9/8LAPz/LwD5/xQAAwAXAP//BwD6//7/9f/z//j/wf8IAOH/AADp//7/3v/2/9z/BgDz//r/JAD7/wYA9/8OAPr/HgABACcA/P8MAPv/+//6/xcA9P8FAPP/AQD2//n/+v/y////7P8HAPL/AQDr//j/2//5/+L/BQAbAPj/JAAGAAoA9/////v/9P/5/wkA//8MAAQACgANAAoAAgAMAP7/FgDu/w0A/P8DAP3//f/5/+7//P/h/wEAAQD8/9T//P/W/wYACgAMAPX/BAADAPr//f/+/+7/+v8HAPz/+f/5/woA/f84AP3/IQD7//n/7//5//7/0////9j/9//T/wcA5v8HAOz/CwDx//n/9f///9b/DQAlAPD/1P/0/+z//v/D/wkAJQD2//f//f/W//7/CwD8/wgABAAVAP//RAAIABEABgAuAAAADAAAAC0A9f8HAPv/KQD4/wIA8v/8//T/9v/9/wIA+v/9//v/qP8TAPH/CQDz/xIAmv/w/w0A/v9PAAsACQDw//3//P/n//v/BAD9/xsABABoAOf/BgD4/xUA///l//T/AQD6/wMA+f8GAAoAEQADAAoA//8EAPL/AADv/wgA7//r//z/6v8BAP3/FAD8//3//P/x//v//f/h/wEA3/8JAPT/DgD+/wYA8f8JAL7/EgDE/wIA/P///wMA/f8/AP3/BwD6/wIA+//u//j/3f/5/6z/AgAUAPv/AQD9//j/9//R//X/GwACAC8A/P8rAAQADAD8/9f/9//0//v//f/7/wwA//8SAAoAKwACACAABgBdAPX/SQD+//T/+v/g//v/AgD8/9f//f8IAPr//v/+/+T/AAAEAPv//P/+/9T/9/8EAPv/6v/6//j/+P/Z//b/dv/t/+H/AQDv//r/5v8DAAUA+f/u//3/6v8DANP/EAAHAPf/9//+/woA+P8AAP3/0f/v/+z/8v////r/4//l//j/+//4/wEA9f/2/+X/9//0/wAA6v8JAAsA8f/b//H/AAAGAPn/AgD5//b/8v////r/BQDz//z/+//5/+///f/2/wIA/v8DAAoACAABAAYAGQAQANT/BAAUAPr/9v/6//f/9P/t/wUADwD4/wEA+v/q//v/s//9/x4A9f/u//b/8P/7/+z/AwDr/wAAAAD9/wYA9/8PAAMAGADq//H/+f/1////AQD9//v//v/Y/wQAGwD3/xUAAQD+//X/BQD2//X/+/8AAPz/8///////+//7//z/AwD9//L/9f/p/wEA7/8GAAQA/P8XAPn/8//0//j//v/U/wEAJwD4//z/+/8CAP3/+v/0/wkA+f8BAPj/+v/8/+///f8NAP7/8P/h//z/8f/w//T/1P8EAAQA/P8fAPr/BQDv//b/+f/g/wUADwD4//T//v/1/wEAAwAEAO7/AAD+/wUACwAIAAMAAwD+/wIA7P/z/9r/CQABAAkAEwAEAAsACgDw//j/8f/9/9//CQD7/wgADQAQAAAABgD5//r/5P/5//H/+f/S/wAABAD7//v/AADu/wIA/f8CAAIAAwAVAAcA4v8AAP7/CQDn/wUA+v8MAPT/AwAEAAUA+v8DAP3/CAAcAAkA8f8CAPX/+//y/////v8IAAUABADa/wwAAwAFAP7/BwAZABAA8f/9//H/+P/L/ykA/P8GAAQABwD8/wUAQAALAPX///8CAAYAyf/1//j/BQAXABIAFAAAAAAABAAIAAIAEAAAAAoA9v8IAP7/+v8NAPf/BAD1////6v8WAAwA7P/3//v/8P/8/wQACAD6////5//o//j//f/3/woAAQANAPf/GAD3/wIA+/8GAC4AFAAaAAMA4f/9/+H/8//1/wAA9v8HAOr/AAD+/wkABwAKAPH/AwBDABcAKgATAKX/3v/j//7///8NAAsACwATAAkAIQADAMv/AgD0/wMA9v8IAAQADgAqAA0AFgAEAF8A9P/k/wkADwAEAPz/AQDY//3/4/8FAOD//P/q//f/8P/+/wgADwALAAcACgALAE4A+f8WABAA8f8BAPf/+v/k//3/4/8EAOL/AAARABAAFgAEAA8AAAAiAPj/GAADABEACgDq//3/CAATACcAAwD0/wMA5f/+/wkACwAFAAwAFwAHAPj/BwAJAAQA6P////H/AwDs//z/2v8EANr/DADO/wYA5v8OABMABgBEAP3/QADw/x0A/P8NAAIA4P8JAP//BQAEAAkA5v8IACYA///u/wYAr/8DAPr/BwATAAkAJwAFAAkABADr//3/6f8DAOf/+f/y/wIA/v8DABEACAD2/////P8LAO3/DwAHAAMA8//+/wYA9/8RAPT/8P/1//T///8FAPn//v/9/9z/+//f/wMA8/8HAP3/BwAGAAMACwASABgADAD9/wIA6//2//P////8/wIAAQAEABEAAwDx/wUAIgAGAAkABgAAAAkA7/8HAPb//P/t/wMA/v8GABEABAAEAAYA+P8HAPH//P/5/wYA9f8DAAcACgAGAAAA7f8SAPL/AwDb//3/GwAFAAMAAwD8/wcAFwAFAOH/CQDw/woA4f8HAOr/DADx/wQA/v8BABIABgDy/wkAe/8YALL/BQDk/wUA5f/5/+n/BQDL//f/4v8FAOf/+//r/wQA9v///xQA9f/5////tf8HAMb/DwAfAAgAJQAFAMf/AQDr/wMA9v8EAAkACADb//f/9/8BAPf/AgADAAMA6/8IABwABgBRAAAAEwAHABcAAgA8AP//HAD8//z/BgAKAAYA9/8FAO3/AwDV//j/0f8EAO7/+//t//7/4f8EAPn/AgAAAAMA6v8EABYABgDG////1P8HAN//DAAMAAQA+f8EAAwABgApAAcAJgABAF8ACwAEAAEA+v8DACEABQAzAAQAQAAAAA0AAwAbAA0AGAAcAB8ABQDz/wIAu//6/83/AwDx/wQA/f8GAAoABwATAAUAMQAIADgAEAAoAAMAIQD3//f/CgABAAMACwADAE4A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BQDy/ggA8v8GAAIACQD5/wcA3/8CAJv/+/+C/w4A3P8IAP//CAAEAAgAIgAVABUACgAaAAYAGAAPAEkADgAcAP//nAAnAFoACwA2AAoAWgAKAFoABQAzAP//IQAEAA8ABQAxAP7/PAAFAPX/AwD1/wcACwAJAA8ABAAnAB4AMwADACUA/P83ABcA/v8EAMj//P/o/wEA/f8DABEABQDj/wYABAALACoAEAAeAAMAIgD8/xAABgDx/w0ANwD+/xcACAA+AAoAGwAaAP7/BwDv////2P8IAPX/DAAWAAUAMADy/wcAAAAPAA0AGAAIAPH/BgD//wIABAACAAkAAQArAPP/HgDn/yQAAgAKAAUABgAQAP//BQDz/wkABgAFABMAAwAbAP3/LQAGAAwA//8GAPr/5//x//7/+P94AP3/NwADAB4A+v8hAAMABwAFAAgAAQAIAPz/BwDx/wsA/P82ABYARAAOAKEAEQByAAgADgAHACoA+v8PAAQAEAALABgA/P8eAPT/JQD3/yUA/P8mABMAFwAIAPD/BQABAAMAFgAAAAwA+P8aAPr/YwABAAsABgASAAMACgD9/wYA9v9HAPn/BgABAAoADAAcAAMACgD8//f/7f8MAPX/BwD//1QABAANABEAEgAMAA0A/v8UAPf/AgD8//j//P8CAP3/IwD6/xUABQANAAcABwAJAAsA//8SAPr/AAD4/xMA9v89APn/GgABAHkAFgA2AA4ARQAEAD4ACwAJAAUACQAOAPz/DADv/w8ABAALABgACQARAAAAJQD//wEA+//q//X/AgD8/ycAAAAbAO3/BAD4/wcA/v89AAIAGwD3/yEABQASAPv/EgD0/xMA+v///wkAKgAdAAgAFwASAAgAHgAEABsACgA0AAgAHAANAEcABwApAAsAEgAAACoABgACAAQA+v8DAAAABAAMAAcAKAD7/wIA/v/y//f/EgD5/xgAAwAMAP7/BgD8/wMA9v8JAAMABAAGAAAADgAdAA8A5/8AAPP/CQATAAUAFAAAACYA9P8cAP//AgACAPv/CwABAAYA9f8DAP3/CAAFAAgATQAVAFoACABRAPv/NQDr/xkA/v8QAPb/7v/7/+b/BgD4////EAD4/wEA/P/8//r/4v/1/xIA/f8eAAkAKwADADgA9v8aAPP/PQAFACkA+P9FAPv/HAAGABcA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//8EAAsA+/8GAAgABwAWAAEA/P8GAA0AAwATAPz/BQADAPn/BQABAAYACAD+/wQABAD+/wMAHwAFAAEAAwDz/wMA//8HAAIABQAOAAcAIwD7/wEAAwD8/wcAHgAFAP3/BAAEAAUABQABAAgA+/8eAAcADAAJABAABQALAAwAQwANABgABwAIAAYAIQAFACoADAAWI9kN1v/8//j/CQACAAUACwAHACAACgAXAAUAAADl/4MDlgsaAAQABgD8//b////5//b/v//q/9r///8cAP3/BwD8//P//f8FAPX//f/9/wAA9P/7/wAA/v/7/wUA8P/3//T/AgD2/+b/1v/3//v/9v8DANP//v8CAPv/9v8AAO//9v////r/BwD2//j/+v/t/wEA6P/8/+r/BAAFABAA5/8cABAA/v/5/wkACgABAAMAAwD+/wUA+P8CAPH/DADz/xAA+/8LAPv////8/w0A+f8CAP7/DQD4/wEA+/8GAAAACwD2/wEA/v8ZAP3/BgADAAUACQD//+X/BgD2/woA/v8TAP3//f8BAPr/+P/9/wIA9P/z//L/7//+//b/CAD8/wAABwD6//7////u//r/BQD9/8L/3//d//r/6f8AAPr/BwD5//v/9/8DAAcABQD+/wIA8v8AAPD/BgDo/wwA/f8KAAUACgAYAPn/DQAGAPP//v/1/wcABAAEAAAABgAXAAwA1f/0//b/+f/3/wAA/v8DAAUAEQAMAAgADwD9/xYACADt////+/8DAB4AGQAJAAIAAwD+//3/9v8KAA0ADgAFANb/9//y//P/2//q//7/BQAGAAwA//8FABgAAgDs/wQA+f8MABkADADs//r/+v8EAPz/AwD+/xEAWQAFAAoA/P8DAPv/AAAHABwABgD2/wAA/f8EAAUABwD7//3//f/2/+/////y/wIA/f8EAPv/+v/6////8f8BANr//f/x/wgA/v8GAAEAAwARAAIA7/8IAPz/CAADAAUAGAAAABwA+v8kAAQA4v8AANT/BAD4/wQAAgAHAAsAAAAJAAgACQADAAkAAgAPAP3/GQAFAOT//f///wIADAAJAB4AAAAfAPz/BgACAPf/AgABAAMAHAADALz///8KAAsAIAAIABoAAAAaAPP/6f8QAAYABgASAAMA/v8EAPX/AQD//wMACwAFAA0AAgAPAP7//f/7/wQA/v8IAAYAEwACABAA9f8QAAMAFQAAAPz/BQACAAMAIQAJAPb/BQAOAAUA+P8CAO3/+v8GAPz/+//9/9T/8//5/wAA+P8JAPb/AAAWABMAHAARADYAFADv//3/AgAHAAcABAAiAAoABwD7/woAAQAVAAwA5//4//L/BQD//wQACAAKABQAEQASAAMA8/8HAC0ABAASAAYA0v/9//3/CgACAAUABQAAAAEABQAUAAgAEQAAAPH/BQALAAMACwAIAEIABAABAAIAzv8CABoADwAWAPv/CgD5////BQAGAAQA9f8AAPT/BAD//wMABgAEAP7/AQDm//z/AQAGABEACQAYAP7/8P8FACMACQAGAPb/CgD5//3/BgAHAAUA+f8CAP3/CQAJAAMAHQD//x4AAwD5/wMA1v////3/BAAHAAQAGAAEAA0ABQAPAA8AFAADAP//CAAJAAgAEwD4/wsAAAADAAEA8f8FAAAAAwATAAMAAgAFAAgABAAYAAMA/v/t/xAAFAASAAYAAwD8//7/9P/x//P/AwD//xMACgANAP//9v8JAAAACAAEAAMAGwD+/wUABgAJAAEAGwD3//f/CwDq/wkAFQD//xYABAAFAP7/BQAEAA0AAgANAPz/BQD2/xAA+v8CAAIA+v8EAAUABwAOAAgAEwAEABMACwD4/wYAGQAJABkA+P8JAAQAEQD7/+f/8//5//T/+f/7/////P8DAP7/EwAHAAMABQAzAB0ACAABAAQA/P/3//b/BAD///3/9f8UAAUACgALAAYAAwAMAAAA8f8HAAUAAwANAAUAGwD9/w0A/f////r/6P/3/xMA///8//z/AADv/xQAGgAMAAUADQAAACAA9f8QAAMACQD8/////P8TAP//EgD3/////f/e//j/tv8BAAEA/v8oAPr/AgD2/wMA/v8TAP//CAAHAAUA//8EAPr/AwAEAAwAAAApAPv/DAAGAAsA/////wgAMwD0/wAA+//8////2/8EAPz//v8MAPz/AgD8/x8AAAD///r/GAADAPn/8//3//v/DwAEAAwACQBCAPv/DgADAB0A/P9eAOf/IwDv/xQA/v8kAPT/DQD///z/BQADAAAAHQDw/x0A+v8JAO//AAD6/wsA/f/8//L/+//7/9//7f/r//n/uP/0/9r/AgDS/wkAt/8GAN3/CwDv//3//P8DAAMAAgC//wkA8P8JAAUAAwDM/wQAHgD4//7//P8UAPb/EAD+/wIA+f8WAPv/8f/6/yYA+/8dAPP/BAD7/wAA+//4//P/9f/7/xQA6/8CAPf/BgD+//v//f8AAPn/CQD6/xQA+/8KAAIAGQD2/wsA9/82APf/GgAGAAYABAD//wQA+/8LAPX/BADk/wAA4v8UAP7/BwAMAAIABQAKAA0AAQATAPv/GAD1/xUA//85APL/CgAAAAQABgALAAQAEwAAAPj/CwDo/xEA/f8FAAQACAAZAAgAEwAKACcACAAlABQAEwD7/yAAAAAVAPj/+v/5/w8AAQANAPn/AgAGAP7/BgATABYA/f8NAPr/CADq/wQA/P8EABYAJQD//w0A/v8DANf/EgAjAPn/NAACACkA+/8nAOf/AQD5/8X//P/h/+//AgD9/x8A9/8QAPL/HwD7/zoACQAFAA8ABwAJAP//BgAwAAUAAgADAPf/BwADAAEAFAD//00AFgBBAAsADgD8//v//P8LAP//EAAGAPj/BgD1/wAASQAUACMAAADd//v/CQD9//X/9v8IAPv/AQD7/+L/+//8//z/IwD+/xoABAAMAPr/BwABAAMACQAZAAkAHwAEADYA/P81ABAAAwD+/wYABAAjAAQAAwD7/w0A+P/z//r////3/x8A/P8KAAYA/f8GAAIABQAdAAEAFwANAPz/CAD2////6P8YACQADAB7APj/KgD5/yQA9f////z/BwABAEUA8P8dAP3/BwD6/x4A9P8gAPb/BgABABAACwAQABQA7f/+//X/AgDr/w4A+v8MAO3/BQDk/wYA+P/5//v/CQAGAA4ABwD//wkABQD7/wYABwAaAPn/BQDq/////v8EAAkACAD2/wEADgAKAB8ABwAkAA0AEQARABYAIAASAA8ADwABAP3//P8FAP//XgABADwA9v/9/+7/9//w//H/8P/u//j//f/8/wsA+P8ZAPn/BgD2/wAA5//0//f/BwDo/wEA8P/7//D/AwD2/wwA+f8kAPT/AwD7/+n/8f8CAPb/+v/1/+n/9//a/+P/9//9//H/AQAKAPb////8//b/AADh//j/7/8EABAABwDr//3/7P8IANX//f8JAPb/JwD3/xIA/f8zAAEAIwD7/w0ABAAFAAsANwAPAA4ABwAOABUAIgARAP//EADv/xEABAAMAAUABQAbAAUAQwAGACcA5v8AAOb//f/4/x4A9v85AAAAvf8JAP7/DAAGAAoAEQADAO//IACt/xEA4/8AAOL/+f/p/wIA7f////b/BAAGAAsA7/8OAAEABQANABMAGQAUANr/IADn/wsAHgAUAEIADwAEAAYA//8OAPL/DgATAAIACgD9/wwA9f8AAPr/BwD4/+//8P/6/////v/5/w0A+P/+//r/9//7/wMA+/8UAPz/MgD9/wkA/P8EAAMAHQD//yUA9f8jAAEAAwACAO7////1/wIA8v8MANv/AwDM/wwA+v8CAPL/EAAqAAYAIgD2/x8AAwADAAMA9f8HAOL/AAADAAUAGAAGABoABAAvAP//GwD4/ygA+f8FAPv/KADz/zcAAgARAP7/BwD9//P/9v/f//b//P/z/wUA9v/3//b/AwD2/wIABwARABEADQAEAAgA/f8BAPD/+v/3//T/9/8JAPr/CwAAAAMAAwD9/wYAFQADAAgABAAEAAYA+P8LAOv/EQAUABYA//8HAO//CgDk/wIA8P8IAPX/CQDO/wYA8v8FAPj/DAAJAAsA7/8HAPz/CAD//wYACgAGAP//BAA+AAUAVgAAADwABQAXAP7/DAABAAkABABAAAMABgD9/9L/9P/x//n/AQD6/ysA9f8CAAEA2P8OAAkABgAzAAUAFwAKAO3/AwDh/xIA4/8EAAkABQALAAIAGQD5/xAAAgDY/wsA4f8DAAQABQAJAP//BwAFABcA+f8KAAIAHAALAAIABADm/wIAAwAFACIA/v81AAwAHQAGAA4A//8dAAcAQQACAIYAEADj/wAA9//9//X/AwD2//3//P8AAP7/BAAGAAUABgD9/wgABAATAP7/LwAFADIA//8ZAP3/6//3/y8ABAD7//z/KwAHAAcA/f8IAAUAMgAIADgA9f/3//j/+P/9/wUAAAAQAAcA/v8KAM3/EQBmAAIAJgD8/wQAAgDa/wQACQAHAPf/BgD//wQABAAFABsACgA3AA8ARgAMAFUA9f8RAPr/3v/4/8X/+f9IAAAABAD7/wUAAAA4AAIAGAD6/9n/7//z/wAAAgD9/0EAAAAJAAIABgAIAAgAAQCTAP//IQD6/xAA+v/4//v/EgADABAA/f8DAPj/BgD7//n//f8ZAAYA9/8DAA8AAQAOAO7/DwABAAEA/f/5//j/9//5//z/AAACAAMA+v8DANH/CAAZAPP/DgACABgA+P/7//j/3f/y/2b/3f8EAP3/+//7/9v/+v/U/+//0v/8/+L/8v/n//7/5//v/+X/9/8cAAMAJwAPAEAAAgAeAAcAJAADAA0ABQAaAAAAMgANAPn/AgDQ//3/+/8EAAoABwAUAAQAKAD8/wQABgAVAP7/7//9/wkA+f8lAPr/IQACAAcABQD7/wYACgD+/xMA8v/z//f/EQD6////8f/u//b/CgD3/xEA//8DAAEA5/8HABAADQABAAkAEAAFAO//BQD//wMAGwAEACYAAQAaAAUAnAD6/xUA/v8DAP3/6P////z/+/8DAPr/QgDz/2MA//8oAPz/CwABAPP/BAABAAIAIAD9/xcADADx/wwA//8FAAYABQATAP//CwAFABoAAgA2APT////8/yEABQAEAP7//P/8/wIA//8NAP3/GAAKACMA/f8bAPn////8/xAAAAAPAP3/AgD8/wkAAAD+//z/6f/5/xUA//8KAPv/AgD8/9b/+P8rAPv/BwD6/wAA+P/5//3/7////8f/EgD8////PADf/woAAwAAAAcABQD+/wwA9//h//z/BAD9/wsAAAAfAOj/JwD1/wYA//8FAAQADQD1/wwAAQAPAAcAEQAPAAcAAgD+/wYACwAOABYADgAHAPj/EQD4/xsA+P8zAP3/EAAHABsABQAbAAAAMwD2/ykA8v8DAAAA+P8EABgABQDs/wMABgAHAAoABAAOAP7/DQADABUA9/8nAAMA8v8KAAEACQDu/wQADgACAAoABwARAAMA5P8BAOr//f/+/wgAFwAJACsAAAAfAAQA+/8DAAAABADw/wYABwADAD8A9/9JAP//iQDz////+/+9/wMA2//5/xAA/P8cAAQAWgACAPT/9//o//f/+v8AAAwACgDo/wQA+//4/wUA/v8AAPz/7v/+/+//AQABAPz/+//8/woA/f8tAAUAOwAaADkAAAA3APj/FwD4/wMA+//P//v/+v/8/y8A+v8KAPz/GwAAAAMA/f/k//T/KwAIAB8A+/8aAPP/7//+/yUA+f9BAAIAaQALAE0A//8/APn/IQD5/xIA+P8KAPn/BAD2//L/6/8GAPv/NgD3/wYA5/8NAPr/AgD8//X/9P/z//r/DAABAA0ADQAKAAQAAAAIAPz/BwADAAkAHwAMADQABQAlAAEAHQD5/3MA+/8oAAwADAD//w8A+f8HAPH/MwD2/wUA+P8JAPn/LwACABcACwAAAAUA6/8WAOv/AgARAAwA//8MAGgA+f8kAPn/CAAGAEMA/P85AAIAMgDz/2AA8/8GAPz/EAD+/yQA8v8AADz/5P/0/9L/9f/Z/wYA5P8PAPH/AwDl//7/IwD+/wkA+f/4//z/4P8EAO7/BQDy//r/wv/4/zkABQATAAYACQD9/wYA+f/1//r/EgAFABEA/v8bAAcABAD+////8f8MAPn/EgD8/wUAAQAEAAYADQD0////+/8KAP3/AgD6/wIA9//x//3/AQD//woA//8CAP7////6/wMAAAADAAcABgD2/xUA+f8DAPr/+f/8/xAA9f8AAPv/+//9//H/+P/9//n/yf8LANz/AwACAAkA8P8AAP3/+v8LAP3////+/+n//f/t//j/sP/s//b/+v/t////8P/6//b/AgDo//D/8v8DAP3///8FAPr/+P8AAPj/+v/3//7/AAD7/6b/4f/0/+j/7f8FAO7/EwDs/wgAyv///9L/9//z//v/3v/q//v////+/wcACwAZAPf/AADJ/+3/AAD4//r/+//3/wIA8/8JAPn/AADz//j/AQAEAOz/AgDt//T/+//z/wEA9f/2//j/+f///wMA+//+//7/5//y//D/8//3/+7/BAD4/xMA+f////3/BgAJAAcAAgAcAPn//v/4/+z/8v////r/AgDr/wYA+/8RAP7/BADq//H/9v/2/wEA9f8JABUADgDu////9v/7/wIA+f/q//f/7v/j/wMA8f8PAPD/AQD6/+j/9P/w/wAA9/8EAO///f/d/+7/+P/3//z/9f8GAPX//f/3/wUA+/8BAPj/6v8GAOH/9v/1//n/9/8HAPz/AAD+//z/CAD8//r/8/8BAPT/7P/j/7z/1v/9/w0A+P8IAP7/GwD6/x0A+f8GAPv/DAD4/ywA7P9JAAgALAANAB8AJQAXAAYABwAHAAgA/v8IAPn/BgABAAIACAADABgA/v8KAAsAHwD//wgACAAnABIAEwAOAAwAEABgADQADwAPAC4AEAATAAEAEQAGAPn/BQAWABAA//8EAPf/AgAEAAkABwAEAAMAEAAGAA0AFAAJAB4A+/8BAAMACgAAAP//AwDi/wQA7f8GAMr/+f/7//v/AwD8//n/+v////X/+v/5////+/8NAPv/9//6//z//v/5/wgA6f/+/7z/3f/y//b/8v////H/+/8CAAoACAAJAPb/AQDt//z/BwAIAP3/CQASABEAAwANANv/9//t/woAyf/4/+H/AgDt//r/7P/2//3/9v/k//L/7//w/9v/8f/s//L/+f/1//n//v/+//f/+v/5/wcA/v8PAAMAFAD7/wkA/P8AAPj/6f/9//T/BADq//n/8P8HAO//AAD8//r/9v////P/+P/n/wYA+P/+//z//P/a//7/9v8KADkABwDp/wUA6f8MAPH/AQD1//r/7/8CAAkAAwDN/wsA9f///+7/+v8HAPj/8v8AAPr/AwD7//v/AgD9/wsA///+//z/9v////X/AAD0/wgA7f/+/+7/+v/P/woA+/////j/9f/0//7/+/8BAPf/CQD2/wIAq/8AAO///P/w/wIA4f/5/+T/9P/r/+7/2P/v/+7/6P/q//n/9v/4/+H/8//1//f/8f/6/9D/1/+G/8T//v/7/wIA+/8eAPj/LwACAAEA+P/5/+b/AgD5/xYAAQAFAAoA+P8FAAIAAwAMAAUADgAAAPD/9/8OAPr/CwD+//b//P/6//j/8f/6/wIA/v8jAAMADwAGAAYACQAHAAMAAgD5//D/8f8LAAEACgAKAAMADwD9/w0AAgABAB8A+v8YAAMAEwD2/wgA9P8RAPX/IwDx/wEA+v/1//j/7/8DABUA9P////L/+//6/xEA8//7//r////5/+v/8f/z/+3/AAD3//j/8//+//P/AwDs/wQA/f/4//j/AwDw//X/5f8EAPv/+P/3//v/7v/b/+X/7f/n/+v/8P/0/+b/+v/8//r/9v/r/+r/1P/g/+X/5v/6//f/8//7/+z/5f/v//D/yP/j/9X/9P/4/wUA+f8AAPj/BADs/wAAAAAWAO7/9f/8/wAACAAJAPX////g/+D/6f8CAAcA+f/6//b//P/+//f/AQD1//r/6P/p//z/+v8EAPH//f/q/+7/+f/0//X/7P/3//f/9//1//v/7//+//v/+//x//r////w/////P/7/wAA///3/xMA+v8bAOz/DwDn/yQA0/8EAPX/AwDw//z/3v8DAP3/BgADAP//+v/5/+r/9v/w//T//P/p/wAA+//8/wEA+f/v/wMA/f8EAPD//f/8//z/BQD7/////f/8////+v8HAPr///////z/BQD6//j/+P/5/wQABAAGAP//BQDv//D/+f8EAPX/9v/9/wkA9f8JAAIAAgALAP///v8DAAYAAwD3/wAA+v8RAAoAEQAGAAQA+f8DAAwABgACAAYA+v8CAAMABQD4/wcA/f8bAPv//v/2/wIA//8EAAMABQANAAYADwD9/wUA+v8FAAYA+v8CAPr/CwADAAUA+f8HAPv/DgAEAAMA8v8FAPT/+f/9/wYA8f8GAPD/9P/8/////v8GAO//BQANAAYA/v8BAOf/AgAJAAYAAAAFAAkACwAMAAUADQABAOz/BgAMABgA/v8MAOP/DAD+//v/+//+//z/CQD1/wUAAQAGAPP/9//v////+/8DAPz/+//b//f/5//0/+7/8f/x//3//v/5/+j/+v/9/wkAHQAJAP3/BgAKAAgA5f8AAP//CAANAAUA/v8GAAIABAAOAAYAFwAbAPr/CQDy/wgA//8HAPr/+f/l/wMA7P/w//H/7//U/+//9v/5//f/7v/0//X/7v8AAPD/+v/z/wgA8//8//X/6v8FAPL/EgD0/xoA/P8NAAEABwD8/wcA7//8//3//v/x/xAA9v8YAAEABgAFAAAABQAWAA0A/f8DABkACAAsAO3/EAD//wUABAAOAPr/EAAAAPz//P8AAPn/+f/6/wQA+v/3//v/+/8AAPz/BgD1/wAA1P/v//T/AQAEAPb/9/////z/8f/0//3//P8IAPn////8//z/CQD5//X/+v/g/+T/8//p/wIA+/8IAAAACwD4/yIA8f8MAOD/EwDh////7v8YAPT/AwD+/wAA9/8SAPb/BQD3/wAA+v/3/wEA8P8HAO3/AAD3/wkA8v8DAOj/+P8IAP7/DwAGAAsA/v8DAPj/DgD7/x4A7P8LAOz/6f/5/+v/9f/3//b/7f8BAPT/+f8PAAMABwD4/w0AAQASAAcACQD8/wwA9P8UAPv/4//s/xMABwAEAPr//v/u//b/BgD3////+//7/wwA9//5////BgD8//f/9f8GAO//+/8BAPX/+//9/wYA/P////f/8v/1//7/BQD7//P/8P8BAPj/8P/w//n/9f/9//b/+v/7//z/AgD9/wsA+//6//n/AwADAPj/BwD8/wUA9v/r//L/8P8DAAoA9/8OAAMAAQD8//v/8P8EAPb/9v8DAPT///////z/BgD6//H//v/9//z/AgD6//3//P/z//z/BAD7//3/+v/u//7/9f8CAPz/+f/4/wAAAgD8/wcA//8CAPn/9f/1//v/AAD6//f/+P8AAPv/8//9/wcA9f/5//j/AwD9//f/9P/7/wQA/P/4//v//f/0//X/AgD7//v/8f/8//X/AwD5//n/8f8FAO//9v/7/wAA+/8HAPr/+f8BAPv/9f8EAPz//f8EAPn//P/7/+7/BQAGAAYA9v8EAPb/DQAAAA0A+/////z//v8AAPr/+////wsA8P///+3/7P/5//3/BgD6//H/+P8CAPX/+P/1/woAAQD3//z//f/u/wUA/f/6//v/AAD3//j/8v/8//H/AgD///z/9f/9//X/+P/7/wEA/v8FAP7/+P/1//T/AQD8/wkA///+//j/CgD4//z/+P/7//3/7P8AAP3/BgAFAP////8CAPv/BAD2/xQAAQALAAUACgAHAAIAAQAFAPf/BAD8//7/+P8JAAEA+P/2//z/8////wEACADw/wIA+P8HAP//BgD6/wAAAQDz//3//v/6/wUA/P/5/+r//f/s//X//v/1//b/+v/8/wMA9v/+//b/AgAEAPP/9v/1/wEA+v/9//r/7v/y//f//f/4/+7////y//f/7/8NAOn/HwDk////9f/7/wEAJQDe/wMA+P8SAPP/DwDw/wkAAQAJAPT/AwD//xAA5/8MAPb/DQDf/wsA1f////v//v8FAAIA4/8HAPD/AQDu//v/CAD6//r/BAD0//v/AQADAOn////9//7/BQD+//j/AgD6//3/+v/7/wAA/f/z//j////l/+3/9//+//v/9//4////4//x//f/BQD8/wgA/f/z//r/AgD7/wUA+v/8/wcA//8BAPn/8f8AABAA9//3//P/6f8SABIA7P8EAPf/9v/8/+X/FgAQAOz/AgD7//7/+//f//H/9//x//b/9//v////BgAHAPz/AwABACgAAwALAAoABAD8/wgA9f8HAPn//v/s/xMA8P8CAP3/BAD+//z/9//8//z/AwD+/wUABwAFAAIABwD9/wgA+v8EAPf/9f/2/wAA/f8PAAEADAD7/wYA//8HAP3/AwD///z/8P8ZAP3/+//y/w8A/v/9//f/CgDw/wcA8v/9/+X/AgADACcA7v8GAO7//P/1//r////6/wQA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+f8CAPf/BgD5/xEA/P8NAPb/EwD6/xgA4P8dAOz/CADu/wYAAAALAPb/AwD4/wgA/f8CAAUABAD8/wMA+P8LAPH/AgD3//3/+P/l//L/+P/3//r/AQABAPz/EwAEAAwA//8OAPX/FQDk/xUA8f8hAP7/LAAUACUA+/8qABYAEAD9/w8AAQAcAAkAGAD+/zUADAARAAoACQALAAgAAgAXAPn/9//n/wMA3v/7//X/BwACAAEABAAIAPz/AQD7//f/AwDz//v/+v/S/+z/4//w/+D/9P/0//f/5//q/97/9v/i/8v/rP/J/8P/1//Y/8f/3//E/9D/qf+k//T/6f/u/+v/8v/6//v/AQD+//v//P8CAAIA9//7//b/9//5//T////6//3/+//2/wEA9v/8//T/8//w//7/9v/w/93/+v/5//j//v/s/8P////2/wQA8/8MAPX/CADz/woA/f8DAPn/8//n/wAA8/8DAAIABAD8/wEA9v/5/+v/BADy/wUA+f////z/CQDz////9v8IAOb//f/8/wcA//8GAPn/BQAAAA8A9v8MAPH/+f/7/wYA/P/2/+f/BwDf//3/5/8FAPn////3//r/+P8GAAAAAgDH/wYA+//8//D/BAAGAAUA/v8BAO//9f/w/wIA+f/7//X/6f/n//r/9P/3//z/AgD5/+L/7v/4//f/6//8/+b/9//h/+//4//r//7/+v/u/+z/+f/0//z//v/9/wQA///5//r/AQDz//j/5//n/+v/8P/8/wAA9f8GAAYA+v/9/9//DgDw/wcA4v8HAPP/AwDb/wMA/f8EABEABAD3//7/7v8EAPH/9v/W/wgA///7/+7/8v/u//j/+v+t/+L/5f/t//b/7v8MAPP/BgAJAPz/2v/v/7z/+P/x/+7/7//0//v/6v/q/9X/vf/n/+L/5//u/+H/4f/O/9r/2f/p/+n/9//2//3/4f8BAPn/+/////f//f///+P/AwD3//f/9f///9P/CQDq//z/3f8DAPD//v/p//D/2P8BAOn/+//n//D/7f8BAPT/CAD7////AgAGAPT/BwDz/wAA/v8NAP7/AQDz/////v/0//v/CAAAAAwABQADAP//CAD3/w8A8/8NAPn/EQAFAAYABAD8/wQAAgAKAAwAAAATAPv/EwDl/yQA7/8dAO3/NAD1/xQA8/8SANr/IgDt/x0A9v8eAAAADgD3/wkA+v8eAAAAIgDv/yoA//8uAPz/EAACAAQAAwD+/wEABgD9/xIAzv9MAPH/JQDd/z8A6/8WAPP/GAD9/xsABQAwAP3/IQAHAAYABgAKABsAaAARABUABAAMABYADQANABQABQAPAAMAJgD6/xUA9/8LAPb/FQDv/zAAAgAGAAMAAQD+//v/DwAQAAEAEADm/zgA/v8OAPH/EgD0/xgAGgAGAA0ABwD2/wAA7P/5//X/CgD8/wgAAQAQAO7/HAD+/woA2/8lAPv/CADx/w0A8f8TAOH/HAAOAPr/AwACAOr/CQD8/woA9P8NAAkA/f8AAAMA9f8EAPX/GgAOAO//CgACAP//AgD2/wIAAgAKAPn//f/5/wQA7v8jAAYA+/8GAAEACgAFAAgACwACAA8A/v8RAAMAAwAFAPf/EQD6/wEABAAJAAQA9f8AAPT/BQD1/w0AAAADAAkAAgAGAPz///8YAPX/BAAGAA8ABwAGAAgAEgABAB8ABgAbAP3/CwD2/wwABAAEAPr/AAD8/wkAAwAEAAYA///7/wUAAgAFAPb/AAABAP3//P/8/+v/CQD8/xcA+P8BAPv/BQABAPr/+//+//7/BAACAAgA+f////f/CQADAPP////7/9///v/7/wcA/P/7//f////2/wkABAD7/wAA+//0//r/+P8QAAIA8/8DAPz/9f/+//3/BwD///n/8f/+/wEABwD8//n/+v8AAOf/EQD8/woA+v8OAAUAAgD7/wIA//8HAAcAAgACAAUA+P/8//f/BwANAAQA+/8AAP7/BAD5//v//f8CAP//BgD0/w0A6/8QAM//BAANAAkA8v/8//v/+v/L//z/0P/3//X//P/4//T/3v/9/+L/8//p//L/3f/3/+f/8v/s/wgA1v8KAAsAAQD5/wMAAAAHAP7/AQD5//X/2f8IAOj//f8cAAAA1f/7//r/AwDz/wEA/P/9/w8A///V//r/r//f/9z/CwDU/xgAx/8zAOf/DAD9/wcA6f8LAOr/FADb/w8AAgAIAPz/BgACAAUA9f/+//j/BQD7/xAA9/8EAPn/CgABAAMACQD9/wkACgDy//7///8NAAcAAgD1/wUAAQAKAPf/DAD6/wYA+f8AAAEAEwD5//7/+f8EAPz/CQD5////9P8GAPf/DwAAAAsA/P/8//v/DQD7/wEA+f/4//z/CwACAAYA+P/7/wAABgD3/wMAAwAIAPn/AgADAAQAEQAFAPj/BAD3//3//P8IAAQABQAKAAAABwAEAO7////t//f/+v8BAAEACAD1////9/8HAAQACQD2//7/8v8IAP3/BgAFAAQADAACAPj/BgD7//r//f8BAP3/JAADAAQABQADAAUA9/8HAP7/DAABAAEABQAlAAQA3P////H//P/7/wUA/v8LAPf/CwAHAAcA9//+//f/FAD3/wwA9/8EAPz/AAD///3/+/8FABQACAAcACkABgArABMALwACABEA/v8gAPn/GADx/xIABwADAAQABQD5//7/CAAPAAMAFgD2/xYA+v8CAP//+//9/wIA8/8WAP7/AgD8//z//v/0//3/AwAIADQABwANAA4ACQAIAA0AAwAMAAcACgD9/wMAFgAjAP//AgD3//j/BAAIADIALAAFACIADgAaAAIADAAQAA0AHQAQABQALgAMAA0AMAAKABUACgAYABQAHgARAA4AEAAbACQAAAARAPX/DgAEACMABgAPABEAEgAFABkAJAAiAFEAIwAbACkAFgAyABoABwAGAP///f/4/wQA+v8VAO//CwD8/w8A/v8fAAYADwD9/woAAQALAAgABwDy/y4A//8dAA0AFQAPABkACgATAP//EgAQAC8AEgBDAAQAEwAJABsAAQANAAUAMQAAABsA8/8mAAsAFQALAAUA/P8RAPz/EAACAP7/BwAMAP7/GAD2/y0ABwAQAAoAGwAHAAgA/v/9//z/AwD8/wMAAgD//wQAEAD9////+P8IAPf//v/8/wYA/v8IAAcAEwAJAAUAAQADAPb/8P/t//D/9P8BAPX/BQD4/xQA9P8CAPH/BAD7/+v/5P/g/+n////4/wYA9v8HAPn/CAD9/w0AAQAAAPj/CQABAAMABAAGAP3/BAD2/wUA/f/9//3/HwD5/xcA9P8YAP3/GgAGACwA9f8SAPf/IQD6/wkA9P8AAPf/BwDw/woA9P8VAPj/IQD+/zUA8f8SAPn/FwDu/w4A+v8SAP//DgAHABYAEwAHAA4A//8GAPf/EgD+/w0ACgAUABkAEgAWAAoAEgABAAsABwAbAP//LgDx/wAA8v8JAPr/GgD9/xAA+P8mAP//BwD7/woA7/8IAP//GgAFACsA+f8YAPv/DwD4/w4A//8HAPv/HAD+/xwA9f8RAAQAGQAPAA8AAgAJAAoAGgAFAO7/+f8WAAIABAAHABYA+f8SAAQADQD2//T/BwD6//f/CwD8/wUA+v8JAAUA//8FABEA9P8aAAUABAD8/yMABQAOAAYADwAPAAoADwAVADsAGgAwAAEACgARAA8A+/8UAAMADgD+/woA+f8IAAQADQAGAAgA+f8PABIAEgAAAAcA+f8GAO3/9v/6//r/+f///93/DADs//X/7//x//P/+v/T//n/6/8HAO7/EgDZ/w4A4v8CAPb/4v/2/wIA5P/5/+n/CAD3/xMA/P8BAPn//v/m/wcA9//3//v/AAADAAYA5f/8//z/AwAbAAUADAAJAM///v8CAAcADAACAP//BADx/wcA/P8LAPz/AwAIAAMAAQANAO7/BAD2/wcA+//9//L/BwACAAUABAD///7/DQADAAEABwD8/wEA+f8EAPz/AgAEAAcA/v8OAAQA9P8BAPn/CwANAAkA9v8EAAIACAD3/wkACwAMANn//P8DABsABwABABUAEwAbAAMACgD5/wwAAAAGAAMA+/8FAAcAAgAFAP7////6/zQAAQADAAIA8v8GAAkABQAsAAYA6P8CAPT/BwD8/wMABQALACcA/f8VAAIAGAD6/xYAAQAKAAsAKgAUADYADwBFAP3/DAAFAAgA/v/+//r/CQD3/w0A/P8SAAQABwD+/wYA8/8LAPn/EwAEAA4A9/9CAPP/NAAJABMA+v8XAP//OgAXAA4ADgADAA4A7/8mAPH/BADy/wwA7f8EAOP/EQDG/ygA5f8HAPD/DgDu/wAA8f8OAOP/CQAQAAYA9f8FAAcAAgASAPn/FQAFAAIABQD8/wEAAQADAAsADAAFAAoABAACAAMA+/8FAAgAEAAAAOv/DwD4/wAA+P8MAAoA//8NAAQADgD+//3/CAAqAAsAAQADAPv/CAD3/wEA+//7//P//v/7/wEACgAFAPf////s//j/4P8AAPb/+P/x//7/9P/4//T/AgDy//v/6f/+/+v/9P/2//X/9//9/w0ACQD+/wgA9//3//X//P8BAPb/CADy/xYA7f8TAAQACQD//wgABAAUAP3/9//v/+b//f/2/wUA9v8AAOz/8f/u/wAA8//8//f/9//t//j/9P8DAPb/BgAIABEA/f8KAPj/BAD1/wEA8/8HAPH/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BgD5/wMAy//1//P/BADf//r/AQAKAPf/9v/r/wMABAD5//L//P/7/wQAy//1//j/+//P//7/6v/4//3/AAAMAAoA9v8EAPz/BQD3//n/8v/+////BwAHAAMA/f8DAAMABQDc/wYA/f8FAPf//f/3/wMA/P8SAAgAEAD//woAAwAAAP3/BAAFAAIA9f8QAPr/AwAEAA8A9/8HAP3/CgACAAYAEAALAAEABAAJAAAA+v8IABIAAQAVAAUA/P8GAAUAAAD//wMABAAAAAYABAABAAMACwACACoAEgADAAUAHwATAA4ADgATAAQAEQD///3/BQAIAAIA+v8HAAQAEQDf/woA+/8EAAIABQD1//z/3f8CAOL//P/u/wcA9v/8//n/AwD6//v////4//f/AQADAP3/9f///wIA/f/8//3/8P////7//v8EAPv/9/8DAAgA9v/q//D/EwDv//3//P/q//b/8//w/9b/9P/2//j/9f8CAAAA/P/5/wMA8P/0//X/AQACAP3/8/////3/+v/1//3/CQD///7//P/y//r/8f8FAAUA+P/8//3/BwD9/+z/+f/1/wIA/v/+/wIA+v8LAPv/+v/8//n/8f8EAPf/8/8CAAEA/f/8//z/AwDh/wQA+f////r/EQD8/wMA/P8PAAIACgD3/xQA+f////v/DAD8/wsA8/////3//wk0Cdr/9P/l//L/5f/8/wEA+//4//7/AgD8/+T/9f8CAPf/9P8CAPD/9v/p//3//f/7//f/BQADAPn/+//6//3/9v/y/+z//P8DAPT/9f/+//b/DwD6/w4A9P8IAOX/BQAOAAQAAgD5/+3//v/p/wwA9f8BAPn/EgDw/w8A7P8WAO//DgDw/wYA8v8MAPX/EAD1/xQA/P8JAPX/6v8CAO7/+v/0/+L/AgDz//v//f/7//T//v/+/wAABAD7/wMA/f/9//v/8/8BAOv/BADn/wYA9P8PAPn/JgD6/woA8/8dAPD/KgD2/xYAAABOABAACAAAAPT//P8PAP7/AgAHAPb/MAACADMA+f8IAP//BQDu/wcA9//8//7/CQAGAAgABwD9/wsAAAD6/wYAAAAMAOf/BAD///z/BAD6//T/DgD9/xEACgAgAAoA9f8YAAAABwD4/wYA//8QAAQACQD///3/BwASAAIAAQAKAOL/FgDz/x0A/P8BAOL////3//r/+P/z/wMA/f///+n/8/8QAPn/EgAAAAsACQAXAP7/CgD7/wMA4v8CAPL/DwDw/wEAAAAPAPT/DgD1/xYA5/8GAPz/BAACAAkABQACABcAAAAQAPr/EgACAPX/BADz/woA/f8FABUAFgAyAAIAJwD9/+v/DAASAB8A/P8OAAYACQD6/woA+f8FAOr/AgDv//f/7P8GAPr/BADN4Nr7+/8AAAAAAQAEAAIAvOE2//7//v///wIA39xN/AMA///9//7/nvBv+fX//v8AAAAABQAEADX9c/76/wAAAgADAFcOogD+/wIAAgAAAAEAAABcDtQA/v/9/wIAAwCdHXIBAQD9//z/AACYIpD9/v/+//z/AQDx5jz7/v8BAAAAAwACAP//nd/0DPD/+/8QAAUAowrGBP7////8/wMAAwABAF0Yawf+//3//P8BAAEAAgA=";
const LAKES_B64="QAAAACAAIQADAAMAIgAEAAQASQAGAAgABgAFAC8ABwA/AAQABABIAAgAJAADAAMABAAEAEAAMgAEADoABAAEAAQABwA+AAMAAwADAAQABAAEAAwAAwAEAEsABAAFAAQABAAEAAQAEwADAAQAGgAiABMAIgBDACoAWQAEAAUABgAIAAgA1AX1CwMABAAJAP3/BgAEAAIACgALAP7/BwADAAAAAwANAAkACAD9/wQA+/8NAAAADAD2/wIAAgAsAO//FQDo//r/+P/1/wMABAD5//z//v////j/9f/9/9//BQD7//z/+//0/+z/AAD9/wIABQACAP7/BwDt/xUA9/8EAP7/CgDF70IIAAD2/w0A/P8KAAIABgD7/wUACAAbAAsAAQD9/wcACQAQAAkAEgACAC8A+v/u/wQAEgAJADQAAwAHAAMA+v8FAP//BAAIAP7/AQDz//D/9P/H/+b/1P/z/+f/8//s////7v/7//j/AwDt/wAAEAADAPn/AwD6//7/5/8KAA4ADwCR8GkIAwD8/wIABADa7ycIAwACAP7/AgDjBjb9///6/+7/EwD9//b/+v/+//j/CwADABMA9v8HAPz/BwAAABYA+v8PAP//CwD7/wMA/v8IAAEACAANABMA+f82AAQABwD0/xEA+v8PAAUADwAQAPT/CgDx/wcA3v/9/+7/CQDz/wgA+v8AAOv/9P/w/wAA9f8FAPX////w/wQA2/8KAP7/wwal/QAABAD9/wAA///+/8UGo/0DAP//AgAEAPz/AgDIBvv/BAD2//D//f////n/9P8DAPn/+f////n/BQD4//P/7v8CAPv/+v///wUA+P/0/wIA/P/y//T//f/9//v/CAAAAAMA/P/y//z/DgD8/w4AAgD+//r/8P/1/////P/o/wYA/f/0/wQA9//2//n/AAAGAAUABQD+/wwA9/8EAPv//f/z/wsA9//6/wMA+v/3////AQD1//z/BAD6//r/AQAJAPz/BQACAAQA+/8IAP//EQAKACoA+f8PAA4AGAD+/wkADAAHAAgAAQADAAMABgD//wUACgAEAPz//v/9/woAAgAEAP3/CQAIAAIACAAJAAMA///6/wcA/v/+//7/AgD9/woABQADAPr/DAABAAEA9P8GAPz/AAD9/wgA9v8HAAgAQwaM////BAD5//7//P8EAP///v8CAPX/Tgbo/wIABwD9/wIA/f/+////BQD6////BwD7//3/+P97BpT//P8KAPr////+/wQA+v/+/wIA+v+CBgkAAwAFAPj/AAD+//r/CAD8/3oV4Ar2/+f/AAD5//T/6P8BAOr/8P/x//7/9//5/wAAAQAKAPr/AQDs/+//EwACAAMA+//+//r/8v/+//P/+f/7//3/AgD9//3//f/v//b/1v/0//j//f/5//j/8f8DAPf//f/5/+7/7f/z/8f/9f/n/wMA6v8IAEgACgAUAAoAGQAVABgACQARAA4AAAACAPv/AAAEAAQAIgARAAQACQAeABIAHAAjAAcADgANAAwAAwATABEACgAJAAAADBVnCgIABwD9/wAA+P/6/+P/9//+//z/GAAEAC3t6AkEAPv/9P8FAP3/+P8BAPv/+//9//P/AwD+/wsAAgATABAADQD7/wIA8//4/wwAEgD8/wgA8v/8//7/+f/6//3/AQAVAPr/CQD1//r///8DAAUACAD0/wAA/f/1//j/AAD1/xIA9P8FAP7/BQDv/wwA+/8HAAAAAwAWAAYA5f8AAPX/BwABAAkACAAKAAYADwAfAP//FAD5/+7/CwD+/wUADgATAAQA///+//3/CAD///P/+//5//f/CAD8/wMAAwANAAQA///9//X//f8IAPD/FwDh//3//f8BAPz/CgD2/xIA1/8HAP7//f/9/wIA/f8VAOr/+//3/9/sOAoDAAIA+v8JAP7/+f8e7fgJBAAHAPv/AQD5//f/gepMDDkA9//8//v/8//8//7/BgD7/wEA1P8EAO3/AADi//j////+/ysAAwAiAP7/7v/8/9////8GAP3//f/8//P/AADv//r/8v/4//3//f8HAP//+v/8/+n/9f/6//r/2v/1//n/BADz//7/8P/5//7/+v8EAPz/9v/7/+//AADG//j/5f8AAOX/BgD7/wMA3f8DAOr/CwAeAPj/EAAEAP//BQApAPn//v8DAAYAAwD3/wQAEAADAP//BAAJAAsAJAABAAoABQD//wQA7f8IAAAABAD6/wMA+v8AAAAADADr/wAA8f8KAAAABAAMAP7/AgD9/xYA/f8cAPX/FgACAAMA+/8KAP3/FgD0/w4A//8yAAcAGgALABMAEgAkAAoAK+ocDAYABgD4/wAA6P/2/9z/+v8NAP7/BAD4/wsAAAAz8bAI/f/8/+b/8f8DAP3/BgACAP///P8GAAAA+v/6//z///8EAPL/2v/w/+T/AADf/wcA5//+/9//+P/q/wUACwAOABkADQBFAAoACQD8/w8A//8AAP3/BwAAAAkAAwD4/wEACQAHAPT//f///wcA9//8//7/AwD0//3/EAAEABIAAAD4//z/AwD//xAABwAD8Z4IBQAEAPj//f8b8ZkIAAD//wEAAQAc8aQI9v////7/+/8DAAAAJPGnCP7/AAD+////AQD///zo+QwQAAIA+P/6/wAA/P/x//j/AwD9//j/AAD6//n/AgD9/xAAAAD7//r/4f/8/+3/BwDe/wAA7v/2/xgA9f/t//7/8v/5/8r/7v/6/wEA+v8FABQAAwAaAA4ACAAHAAEABwDy/wIA3f/4//f//P/8//P/6//5/7j/CgAfAAYABQAGAPr/BAAZAAkACwAIAO3/CAA1AP//CQACAAEABQDW/wcA0/8BAAEA/P/6//r/8v8EAMn/AQD7//3/AAD8//n/AQD8//v/8v8LAAIABACaABQAJQAKAEQACQAnAPr/6f/4/+b//P/s//T/JgD7/zAAAQAVAAMAEQAKAA8AAwAdB/4L/f/0/+j/9f8BAP7//v////H/AwD4/wUA8//+//b/BAD7//3//v8FAAQABAAOAAAABAD+//f//v8XAPv/BQAGAPj/CwDK/xYA/f8DAAsA/v8CAAYA8P8LAAAABQD7/wQA9/8DAP7/BQAGAAAADgDx/w8A+//+/wwABQABAPn/CQAOAPX/AwD5/wsA+v8CAAIA+v8GABEA/f8JAAQA//8GAPf/CADr/wYA+//+//v/AQDz/w4APwDt/wQA+P/5//D/FQDr/+YGGQwBAAUA/P8CAPv/9f9y7/II9f/+//v/+P8AAPv/CAD8/+n/+f8AAPT/+P/z/wIACwD7//f//v8BAAQAEgDx//T/9v/+//3/9//5//7//v/u//X/8v8EAPT/+//3/xAA2//+/+7/+f/w//T/8f/4//n/7v/5//b/AAD4/wQA8v8ZAAEAGwD7/w0A//8LAAoAGAAAAA0ACAAKAAEACgAJABQA/P8EAPf////u//L//f8DAAMABwAGAAkACwAFAAEABwAYABoABwALAAIA9f8JAAgACgABAAAA/P/5//v/BAD8/xEAEAASAAAAGwAIABQA+v8LAPr/Te/wCPz////+//n/BgABADHv0ggBAP3/AwD//wAAAwAG798I///8/wQAAQAAAAIAAO/ZCO7/7/8CAPr/BAAAAAsADQD//wMABQAGAH/vFAkIAAMA9//7/+b/AwAEAA4A/f8AAOL//P/m////5//1/+z/BADw////8v8PAPn/AwDq/wQA9f/4////CwD3/wcA//8EAN3/7v/v//7/2v/z//L/BQD2//3/CQAOAPz/AwDO//P/8/8DAD8AKQAzABAAGAALAAcAEQAVAAYA+P/0/woAAgAMABcABQAAAAQA+//0//X/AAD8/wYABgAKAAIABwAJAPj/CgAKAAEAKgD1/xoAAQANAP7/CAD4/wkA7f8JAPb/DwD8/yYAAAD4//H/FQDw//f/8P8IAPz/DAD//wAA/v/3//3/AQD7/wUAAQD6//f/R+4sCf////8DAP//SO4jCQYABAD2//z/S+4qCQYAAgD6////V+4wCf//AQD+//7/AQAAAM3uigkAAPr/DAACAAMABACU7lkJHQAJAAcABgDf//b/z+5CCQ4AAgD5/wIA6v/9//T/+f/9//v/CQD9/wEABAABAP3//f/7/wMA//8VABEA3e6GCQYAAQD6/wMASO9TCfj/AwD2//3/BQD//4fvFwkJAAEABAD9////+f8gAPr/NwD+/x4A+/8AAP7/BwADAAQA/v/7//7/AgD8/xUAAwAEAPz/DgABAA8A7f8FAAIABAD1/wgA/f8AAAMABgD///3/+P8GAP3//P/9/w0A+P8CAPr/BAADAAEA+v/5/wAA+/8FAPf//f8FAPn//P/3/+3/BQD1/wcA9f/7/wAACAD0////CAAKAPj//v/6/wUA//8LAOv/AQARAPL/BADv/+v/5////9///f/4/+z/9P/0//3/9P8qAPX/CQD6/wEA7f/5/wEA/v/7//n/9v/6//L/BgADAAsADQAFAAUACwAJAAUAAgAUAPj/CwACAAMABwD///b/DwDA/xcAAgAIAAQABQAGAP3/HwD///j/CQD3/wIAAgAEAL3v+Qj3/wEA/v/9/wcA//+x7/wI9/8FAP7//f/4//7/DwD9/6HvAwkAAAYA8v8BAAYA9/+Q7wwJ///+/wMA/v8AAAIAke8NCQAACgD8/wAA/f/9/4Xv8Aj3/wMAAAD//wcA/f+/7/kILQDz/w0A+v8PAAcA9f/5/wUA//8GAAMACAAKAPz/AAD//wUA+//4//n/DAD2//r/9v8GAPf//v/9//7/AgD7//X/AwD8/wcAB/DhCAIABAD7//3/V/DACAAAAwD9/wAAAQD+/6rqjAvW//f/8P/3//7//v8DAPz/7v////z/+//8/wYA9//5////BgD2/wcADgAAABsAEgAeAAwADQAJAAsAAwALAP//BwD8/wwAAAD9//r/IAAFAG4A9v+y/wEA+v8CAPn/+v/t//3/HexMCw4ABAAAAPv/5P/s/wAA/f8NAPz/9v/8/wAA/P8EAPv/9f/4//n////5//T/6//6//v/+v/4/wMA+f/5////DQAFAAEABQAPAAIA8f8EAAAAFQAOAP//CgD4/wMAAgAFAPX/BQD//wMADAAKAAAABgAZAA0ABwAIAAMA//8BAPr/CAAFAAzyAg0MAA0A//8HAAsAAQAJAP//EgD0/zEA9/8BAP7/9//7/xMAAQACAP3/7v/2/+z/AwDs//3/9P8EAOL/8P/7/wEABwAFAAMADQDWE24O4f8BAAgABQD2/w0Auv8HACIAAgAQAAcA/f8HAO//BwASAAcA6/8FAAAAAgAZAP3/BAD+//z/+/8CAPr/GAD5/24AAAAxAAcA7v8FAA0ACgAGAAAANgDx/6f/9f+0//v//f/8/wkA9//b/wYA+/8CAAIABADn////DAD8/wMA+f8OAPb/bg8hCQYAAwAGAPj/+f/9//z/+f/5//z/6/8CAP//+//6/wIA9P////X/BQD2/wAA9P8EAPD//v/V/wUA4f/9//r/BQADAAQA+/8AAP3//P8CAPv//v////v/AgD8//v/+v8CAPf//f/5//H/9P/7//P/AAABAPX//f///wQA/P/0//f/AAD5/wQA/P/9//H//P8CAP//CADk/xUABQAHAPv/AwAGAAEACQAKAPz/AgABAAYAEQABAPz/BAAIAAcADgAFAAwADAAQAAMAFAD7/xgABQATAP7/DQD5/woAAgAVAP3/BQD9/wQAAwAeAAEADgD+/wgA+f8FAAoABAD+/wUABQAJAAAAAwAEAA8GSf7v/w4A+f/8/wEAAwD7/wEAAAAGAAYABgD//wcA8v8OAPn/GwDi/xsA/f8MAPL/GAD//wYABwAGAAMACQDy/xwAAQAYAAQAAwADABUA/v8BAPz/8//8/wEABAAuAAMAAwAHAP7/AQDo/w8A5P/9/+j/CgD5//7/6/8KAOz/9f/3////9v8LAPP/CwABABIA6v8EAOH/EgDj/wAA+v8JAPX/AgDz/8QFIgz///z/CQD+/wUA+v/e//H/7v8FAPr//v8IAP3/+////wEA/P/u//n/EwABAAcA+v/8//7/6P/6/+7////9/wUAEAAAAPr/BADk////9P8FAAAAEQACAAIAAgD4/wUA//8BAAUABgD+/wgABAD5/wcADAD7/woA9/8GAAEABAAKAB0ABgDq/woA6P8EAPr/DgDz/wAA7v8HAAgA/v8DAAMADQD9//3/BAAEABAA9//9//D/CwADAA0A+/8IAPT/BAAOAP3/AgD7/wcA+//7//f/CQD6/xAA/P8AAAgABgD8/xgAAQD2//v////5/wYA+f8gAPP/9P8BAPH/CADz//n/AgAFAPz/CAD1/wEA/P/+/wAA+/8IAPn/BgD+//3/+f8RAAEADAD9/wcABQD+/wMACwD5//v//f8CAP7/GgABAP3/FgARAPf//v8EAAMABQAHAP//BwD5//D/9/8TAPr/cAVMDAIA+v8LAPz//v8LAGYF+AsCAAIA/f8DAPb/AwD7//7/dgUCDP//AgD2/wEA/v/9//f/AAALAPz/kQUCDP3/AgAFAAUA//8EAPT/AAABAPr//f/+/wAA+f/CBRoM+P8IAOH//v8AAP7/DgD0/wgA//8GAAEABAAJAA==";
const HOP_DIST=[0.00371, 0.06173, 0.2896, 0.37667, 0.18224, 0.06392, 0.01709, 0.00405, 0.00085, 0.00013, 2e-05, 0.0];


const D2R = Math.PI / 180;
const LIFT = 0.0015;
const COMM_NAMES = ['North & Central America', 'Europe & North Africa', 'East & Southeast Asia',
  'Middle East, South Asia & Africa', 'Oceania', 'South America', 'Russia & Central Asia', 'Alaska',
  'Northern Canada', 'Smaller clusters'];
const COMM_COLORS = [[1.00, 0.42, 0.22], [0.30, 0.58, 1.00], [1.00, 0.84, 0.18], [0.25, 0.90, 0.45],
  [0.80, 0.38, 1.00], [0.15, 0.92, 0.92], [1.00, 0.38, 0.68], [0.62, 1.00, 0.25], [1.00, 0.70, 0.52],
  [0.42, 0.45, 0.52]];
const INTER_COLOR = [0.36, 0.42, 0.56];
// Pre-computed on the full graph with NetworkX (see the Blender version for the method)
const STATS = { avgHops: 3.96, within6: 0.978, diameter: 12, diamPair: ['Salluit, Quebec', 'Peawanuck, Ontario'],
  q: 0.66, nComm: 25 };

const $ = s => document.querySelector(s);
const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const fmt = n => Math.round(n).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ------------------------------------------------------------------ data --
function bytes(b64) {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
const NET = (() => {
  const u8 = bytes(NET_B64), dv = new DataView(u8.buffer);
  const N = dv.getUint32(0, true), E = dv.getUint32(4, true), K = dv.getUint32(8, true);
  let o = 12;
  const lat = new Float32Array(N), lon = new Float32Array(N), deg = new Int32Array(N);
  const btw = new Float64Array(N), comm = new Int32Array(N);
  for (let i = 0; i < N; i++, o += 2) lat[i] = dv.getInt16(o, true) / 100;
  for (let i = 0; i < N; i++, o += 2) lon[i] = dv.getInt16(o, true) / 100;
  for (let i = 0; i < N; i++, o += 2) deg[i] = dv.getUint16(o, true);
  for (let i = 0; i < N; i++, o += 4) btw[i] = dv.getFloat32(o, true);
  for (let i = 0; i < N; i++) comm[i] = u8[o++];
  const eu = new Int32Array(E), ev = new Int32Array(E);
  for (let i = 0; i < E; i++, o += 4) { eu[i] = dv.getUint16(o, true); ev[i] = dv.getUint16(o + 2, true); }
  const rnd = [];
  for (let i = 0; i < K; i++, o += 2) rnd.push(dv.getUint16(o, true));
  const parts = new TextDecoder().decode(u8.subarray(o)).split('\0').map(p => p.split('\n'));
  const [code, city, country, name] = parts;
  // adjacency (CSR), neighbour order = edge order (same tie-breaking as the Blender script)
  const cnt = new Int32Array(N + 1);
  for (let e = 0; e < E; e++) { cnt[eu[e] + 1]++; cnt[ev[e] + 1]++; }
  for (let i = 0; i < N; i++) cnt[i + 1] += cnt[i];
  const adjS = cnt.slice(), adj = new Int32Array(2 * E), fill = cnt.slice(0, N);
  for (let e = 0; e < E; e++) { adj[fill[eu[e]]++] = ev[e]; adj[fill[ev[e]]++] = eu[e]; }
  const rankOf = key => {
    const ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => key[b] - key[a] || a - b);
    const r = new Int32Array(N);
    ord.forEach((i, k) => { r[i] = k + 1; });
    return { ord, r };
  };
  const dR = rankOf(deg), bR = rankOf(btw);
  const index = new Map();
  code.forEach((c, i) => { if (!index.has(c)) index.set(c, i); });
  const maxDeg = Math.max(...deg), maxBtw = Math.max(...btw);
  const P = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const la = lat[i] * D2R, lo = lon[i] * D2R;
    P[3 * i] = Math.cos(la) * Math.cos(lo); P[3 * i + 1] = Math.sin(la); P[3 * i + 2] = -Math.cos(la) * Math.sin(lo);
  }
  const wave = new Int32Array(N);
  bR.ord.slice(0, 100).forEach((i, k) => { wave[i] = Math.floor(k / 25) + 1; });
  const rndFlag = new Uint8Array(N);
  rnd.forEach(i => { rndFlag[i] = 1; });
  return { N, E, lat, lon, deg, btw, comm, eu, ev, rnd, rndFlag, wave, code, city, country, name, adjS, adj,
    degOrd: dR.ord, degRank: dR.r, btwOrd: bR.ord, btwRank: bR.r, index, maxDeg, maxBtw, P };
})();
const A = i => NET.index.get(i);

function decodeRings(b64) {
  const u8 = bytes(b64), dv = new DataView(u8.buffer);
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

// ----------------------------------------------------------- graph maths --
function bfs(s, removed) {
  const { N, adjS, adj } = NET;
  const dist = new Int16Array(N).fill(-1), order = new Int32Array(N);
  let h = 0, t = 0;
  if (removed && removed[s]) return { dist, order, n: 0 };
  dist[s] = 0; order[t++] = s;
  while (h < t) {
    const u = order[h++];
    for (let k = adjS[u]; k < adjS[u + 1]; k++) {
      const v = adj[k];
      if (dist[v] < 0 && !(removed && removed[v])) { dist[v] = dist[u] + 1; order[t++] = v; }
    }
  }
  return { dist, order, n: t };
}
// Shortest path; among equally short ones prefer bigger (more recognisable) hubs.
function bestPath(s, t, removed) {
  const { adjS, adj, deg } = NET;
  const { dist, order, n } = bfs(s, removed);
  if (dist[t] < 0) return null;
  const score = new Float64Array(NET.N).fill(-Infinity), prev = new Int32Array(NET.N).fill(-1);
  const sigma = new Float64Array(NET.N);
  score[s] = 0; sigma[s] = 1;
  for (let q = 1; q < n; q++) {
    const v = order[q], d = dist[v];
    if (d > dist[t]) break;
    let best = -Infinity, bp = -1;
    for (let k = adjS[v]; k < adjS[v + 1]; k++) {
      const u = adj[k];
      if (dist[u] === d - 1 && (!removed || !removed[u])) {
        sigma[v] += sigma[u];
        const sc = score[u] + (u === s ? 0 : Math.log(deg[u]));
        if (sc > best) { best = sc; bp = u; }
      }
    }
    score[v] = best; prev[v] = bp;
  }
  const path = [t];
  while (path[path.length - 1] !== s) path.push(prev[path[path.length - 1]]);
  return { path: path.reverse(), count: sigma[t] };
}
function connectivity(removed) {
  const { N, E, eu, ev } = NET;
  const parent = new Int32Array(N), size = new Int32Array(N).fill(1);
  for (let i = 0; i < N; i++) parent[i] = i;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  let lost = 0;
  for (let e = 0; e < E; e++) {
    const u = eu[e], v = ev[e];
    if (removed[u] || removed[v]) { lost++; continue; }
    let a = find(u), b = find(v);
    if (a === b) continue;
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a; size[a] += size[b];
  }
  let pairs = 0, big = 0;
  for (let i = 0; i < N; i++) {
    if (!removed[i] && parent[i] === i) { pairs += size[i] * (size[i] - 1); if (size[i] > big) big = size[i]; }
  }
  return { pairs: pairs / (N * (N - 1)), lcc: big / N, lost };
}
function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function permutation(seed) {
  const r = mulberry(seed), p = Array.from({ length: NET.N }, (_, i) => i);
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
function km(a, b) {
  const { lat, lon } = NET;
  const la1 = lat[a] * D2R, la2 = lat[b] * D2R, dl = (lon[b] - lon[a]) * D2R;
  const c = Math.sin(la1) * Math.sin(la2) + Math.cos(la1) * Math.cos(la2) * Math.cos(dl);
  return 6371 * Math.acos(clamp(c, -1, 1));
}

// -------------------------------------------------------------- geometry --
const arcHeight = th => 0.006 + 0.075 * Math.pow(th / Math.PI, 0.85);
const ROUTE_TOL = 0.0015;   // (the routes' line set: the largest gap between a drawn route and its curve, globe radii)
// (tol: no more segments than keep the drawn line within tol globe radii of the true curve, and never more than segDeg
// gives. A chord over a step ds of the curve is off it by at most ds^2 / 8 times the curve's largest second derivative,
// here at most th^2 (1 + LIFT + lift + h) + 2 pi h th + pi^2 h)
function arcPoints(u, v, segDeg, lift = 0, tol = 0) {
  const P = NET.P;
  const ax = P[3 * u], ay = P[3 * u + 1], az = P[3 * u + 2], bx = P[3 * v], by = P[3 * v + 1], bz = P[3 * v + 2];
  const th = Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1)), sn = Math.sin(th), h = arcHeight(th);
  let n = Math.min(64, Math.floor(th / D2R / segDeg) + 4);
  if (tol > 0) n = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((th * th * (1 + LIFT + lift + h) + 2 * Math.PI * h * th + Math.PI * Math.PI * h) / (8 * tol)))));
  const out = new Float32Array((n + 1) * 3);
  for (let k = 0; k <= n; k++) {
    const s = k / n;
    const w1 = sn < 1e-6 ? 1 - s : Math.sin((1 - s) * th) / sn, w2 = sn < 1e-6 ? s : Math.sin(s * th) / sn;
    const x = w1 * ax + w2 * bx, y = w1 * ay + w2 * by, z = w1 * az + w2 * bz;
    const r = (1 + LIFT + lift + h * Math.sin(Math.PI * s)) / Math.hypot(x, y, z);
    out[3 * k] = x * r; out[3 * k + 1] = y * r; out[3 * k + 2] = z * r;
  }
  return out;
}
function tubeGeometry(pairs, radius, hops, seed) {
  // 8 sides so thick tubes look round; lifted by their radius so they don't sink into the globe at airports
  const sides = 8, rng = mulberry(seed || 1);
  const arcs = pairs.map(([u, v]) => arcPoints(u, v, 2.0, radius));
  // stepped paths get a round joint at every stop, shown once the flight reaches it
  const SJ = 10, SK = 6, joints = [];
  if (hops) {
    joints.push([pairs[0][0], hops[0], 0]);
    pairs.forEach(([, v], e) => joints.push([v, hops[e], 1]));
  }
  let nv = 0, ni = 0;
  for (const a of arcs) { const m = a.length / 3; nv += m * sides; ni += (m - 1) * sides * 6; }
  nv += joints.length * (SK + 1) * (SJ + 1); ni += joints.length * SK * SJ * 6;
  const pos = new Float32Array(nv * 3), aT = new Float32Array(nv), aHop = new Float32Array(nv), aRv = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  const T = new THREE.Vector3(), U = new THREE.Vector3(), B = new THREE.Vector3(), N2 = new THREE.Vector3();
  arcs.forEach((a, e) => {
    const m = a.length / 3, rv = rng(), hop = hops ? hops[e] : 1, base = vo;
    for (let k = 0; k < m; k++) {
      const k0 = Math.max(0, k - 1), k1 = Math.min(m - 1, k + 1);
      T.set(a[3 * k1] - a[3 * k0], a[3 * k1 + 1] - a[3 * k0 + 1], a[3 * k1 + 2] - a[3 * k0 + 2]).normalize();
      U.set(a[3 * k], a[3 * k + 1], a[3 * k + 2]).normalize();
      B.crossVectors(T, U).normalize(); N2.crossVectors(B, T);
      for (let j = 0; j < sides; j++) {
        const ang = 2 * Math.PI * j / sides, c = Math.cos(ang) * radius, s = Math.sin(ang) * radius;
        pos[3 * vo] = a[3 * k] + c * B.x + s * N2.x; pos[3 * vo + 1] = a[3 * k + 1] + c * B.y + s * N2.y;
        pos[3 * vo + 2] = a[3 * k + 2] + c * B.z + s * N2.z;
        aT[vo] = k / (m - 1); aHop[vo] = hop; aRv[vo] = rv; vo++;
      }
    }
    for (let k = 0; k < m - 1; k++) for (let j = 0; j < sides; j++) {
      const a0 = base + k * sides + j, a1 = base + k * sides + (j + 1) % sides;
      idx[io++] = a0; idx[io++] = a1; idx[io++] = a1 + sides; idx[io++] = a0; idx[io++] = a1 + sides; idx[io++] = a0 + sides;
    }
  });
  const P = NET.P, jr = radius * 1.12, jl = 1 + LIFT + radius;
  for (const [i, hop, t] of joints) {
    const cx = P[3 * i] * jl, cy = P[3 * i + 1] * jl, cz = P[3 * i + 2] * jl, base = vo;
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
const GLSL_COMMON = `
uniform vec3 uPal[11];
vec3 degRamp(float x) {
  vec3 c0 = vec3(0.12, 0.34, 1.0), c1 = vec3(0.16, 0.86, 1.0), c2 = vec3(1.0, 0.72, 0.18), c3 = vec3(1.0, 0.42, 0.12);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  if (x < 0.78) return mix(c1, c2, (x - 0.45) / 0.33);
  return mix(c2, c3, (x - 0.78) / 0.22);
}
vec3 btwRamp(float x) {
  vec3 c0 = vec3(0.10, 0.42, 0.38), c1 = vec3(0.22, 0.95, 0.52), c2 = vec3(0.92, 1.0, 0.95);
  if (x < 0.45) return mix(c0, c1, x / 0.45);
  return mix(c1, c2, (x - 0.45) / 0.55);
}
float removal(float rnd, float wave, float xrm, float uRnd, float uTgt, float uX) {
  float r = max(rnd * uRnd, step(0.5, wave) * clamp(uTgt - wave + 1.0, 0.0, 1.0));
  return max(r, xrm * uX);
}`;
const AIRPORT_UNIFORMS = `
uniform float uReveal, uWDeg, uWBtw, uWComm, uFocus, uPathProg, uRndRm, uTgtRm, uXrm, uDegH, uBtwH, uIso, uSel, uAlpha;`;
const AIRPORT_COLOR = `
  vec3 col = vec3(0.80, 0.90, 1.0);
  col = mix(col, degRamp(aDeg), uWDeg);
  col = mix(col, btwRamp(aBtw), uWBtw);
  col = mix(col, uPal[int(aComm + 0.5)], uWComm);
  float onPath = step(0.5, aPath);
  float reached = onPath * clamp((uPathProg - aPath + 1.35) / 0.35, 0.0, 1.0);
  col = mix(col, vec3(0.70, 0.64, 1.0), uFocus * reached);   // shortest paths: a soft lavender, not too loud
  float bright = mix(1.0, 0.22 + reached * 1.1, uFocus);
  float r = removal(aRnd, aWave, aXrm, uRndRm, uTgtRm, uXrm);
  float red = clamp(r / 0.35, 0.0, 1.0);
  float gone = smoothstep(0.45, 1.0, r);
  col = mix(col, vec3(1.0, 0.24, 0.17), red);
  float iso = uIso < -0.5 ? 1.0 : (abs(aComm - uIso) < 0.5 ? 1.0 : 0.10);
  float sel = 1.0 - step(0.5, abs(aIdx - uSel));`;

function airportMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: GLSL_COMMON + AIRPORT_UNIFORMS + `
attribute float aIdx, aRand, aDeg, aBtw, aComm, aRnd, aWave, aPath, aHDeg, aHBtw, aSize, aXrm;
uniform float uScale, uPx;
varying vec3 vCol; varying float vA, vRing;
void main() {
  float h = aHDeg * uDegH + aHBtw * uBtwH;
  vec4 mv = modelViewMatrix * vec4(position * (1.0 + h), 1.0);
  gl_Position = projectionMatrix * mv;
  ${AIRPORT_COLOR}
  float reveal = clamp((uReveal * 1.12 - aRand) / 0.12, 0.0, 1.0);
  vCol = col * bright; vRing = sel;
  vA = reveal * (1.0 - gone * 0.82) * iso * uAlpha;
  // in a headset (uPx > 0) dots keep their size relative to the globe as you move
  float att = uPx > 0.0 ? uPx * projectionMatrix[1][1] / max(-mv.z, 0.05) : 1.0;
  gl_PointSize = max(aSize * uScale * att * (1.0 + sel * 1.2) * (1.0 + 0.7 * uFocus * reached), uPx > 0.0 ? 1.6 : 0.0);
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
function pillarMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: GLSL_COMMON + AIRPORT_UNIFORMS + `
attribute vec3 aPos;
attribute float aIdx, aDeg, aBtw, aComm, aRnd, aWave, aPath, aHDeg, aHBtw, aW, aXrm;
varying vec3 vCol; varying float vA, vTop;
void main() {
  float h = aHDeg * uDegH + aHBtw * uBtwH;
  vec3 up = normalize(aPos);
  vec3 e1 = normalize(cross(abs(up.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), up));
  vec3 e2 = cross(up, e1);
  vec3 p = up + e1 * position.x * aW + e2 * position.z * aW + up * position.y * h;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  ${AIRPORT_COLOR}
  vCol = col * bright; vTop = position.y;
  vA = step(0.0008, h) * (1.0 - gone * 0.9) * iso * uAlpha;
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA, vTop;
void main() { gl_FragColor = vec4(vCol * (0.35 + 0.95 * pow(vTop, 1.5)), vA * 0.95); }`,
  });
}
function routeMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: GLSL_COMMON + `
attribute float aT, aRv, aComm, aRnd, aWave, aXrm, aTop;
attribute vec4 aMid;
uniform float uReveal, uAlpha, uWComm, uRndRm, uTgtRm, uXrm, uIso;
uniform vec3 uBase;
varying vec3 vCol; varying float vA;
// the whole route behind the globe for this eye: aMid its middle's direction (w: half its angle, 9 for a route too
// long to judge), aTop its peak's radius. From the camera at D globe radii every point of the route at least
// angle(mid, camera) - w from the camera's direction and at most aTop high is hidden when that angle passes
// acos(k / D) + acos(k / aTop): k is the globe a little shrunk, so a hidden point stands well inside the globe's edge
// on screen (by about 0.02 radians, many pixels; the drawn sphere's facets lie within 0.0004 of radius 1). Read only
// from the matrices three.js gives the shader for the eye it draws, so both eyes and every globe size are right
bool behindGlobe() {
  if (aMid.w > 3.0) return false;
  vec3 o = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float sc = length(modelViewMatrix[0].xyz), lo = length(o), D = lo / sc, k = 0.998 - 0.02 * D;
  if (k <= 0.0 || D <= 1.0) return false;
  float a = acos(clamp(dot(normalize(mat3(modelViewMatrix) * aMid.xyz), -o / lo), -1.0, 1.0)) - aMid.w;
  return a > acos(k / D) + acos(k / aTop);
}
void main() {
  float g = clamp((uReveal - aRv * 0.75) / 0.25, 0.0, 1.0);
  float inter = step(9.5, aComm);
  float ca = mix(1.0, mix(1.0, 0.22, inter), uWComm);
  float r = removal(aRnd, aWave, aXrm, uRndRm, uTgtRm, uXrm);
  float iso = uIso < -0.5 ? 1.0 : (abs(aComm - uIso) < 0.5 ? 1.0 : 0.04);
  // (the route's own alpha, the same at each of its points: none until its reveal has begun, none when closed)
  float ra = step(0.0001, g) * uAlpha * ca * (1.0 - smoothstep(0.45, 1.0, r)) * iso;
  // a route that cannot show is thrown out whole, before the rasteriser: every point of it to one place outside the
  // view (the same for all its points, so no segment is ever stretched across the view)
  if (ra == 0.0 || behindGlobe()) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec3(0.0); vA = 0.0; return; }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  // nothing until this route's reveal has begun (otherwise each route's first point shows as a streak)
  float vis = step(aT, g + 0.0005);
  vec3 col = mix(uBase, uPal[int(aComm + 0.5)], uWComm);
  col = mix(col, vec3(1.0, 0.22, 0.14), clamp(r / 0.35, 0.0, 1.0));
  vCol = col;
  vA = vis * ra;
}`,
    fragmentShader: `
varying vec3 vCol; varying float vA;
void main() { gl_FragColor = vec4(vCol, vA); }`,
  });
}
function highlightMaterial(color, stepped, spread) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, // the inside shows through open tube ends instead of a hollow cut
    uniforms: { uProg: { value: 0 }, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(...color) },
      uStepped: { value: stepped ? 1 : 0 }, uSpread: { value: spread || 0 } },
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
uniform float uAlpha; uniform vec3 uColor;
varying float vT, vG;
void main() {
  if (vT > vG + 0.0005) discard;
  float head = (1.0 - smoothstep(0.0, 0.05, vG - vT)) * step(vG, 0.999);
  gl_FragColor = vec4(uColor * (1.0 + head * 1.4), uAlpha);
}`,
  });
}
function globeMaterial(tex) {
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
  vec3 base = mix(vec3(0.020, 0.058, 0.115), vec3(0.110, 0.170, 0.230), land);
  float lon = vUv.x * 360.0, lat = vUv.y * 180.0 - 90.0;
  float g = max(grid(lon, 30.0) * (1.0 - smoothstep(70.0, 86.0, abs(lat))), grid(lat, 30.0));
  vec3 col = base * (0.30 + 0.95 * dif) + vec3(spec) + vec3(0.16, 0.55, 0.75) * coast * 0.42 * (0.45 + 0.55 * dif);
  col += vec3(0.30, 0.55, 0.85) * g * 0.07;
  col += vec3(0.20, 0.45, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`,
  });
}
function atmosphereMaterial() {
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
  gl_FragColor = vec4(vec3(0.24, 0.52, 1.0), glow * 0.55);
}`,
  });
}

// ------------------------------------------------------------------- scene --
const GL = {};
function buildScene(canvas) {
  const renderer = HOST.makeRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.xr.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
  Object.assign(GL, { renderer, scene, camera, canvas });
  // the globe and everything on it live in GL.world, so the headset view can move and scale it
  GL.rig = new THREE.Group(); GL.world = new THREE.Group();
  scene.add(GL.rig); GL.rig.add(GL.world);
  const { N, E, P, deg, btw, comm, eu, ev, rndFlag, wave, maxDeg, maxBtw } = NET;

  // globe: Natural Earth land mask drawn into an equirectangular canvas
  // (v137: sent to the GPU as one channel, 8.4 MB at 4096 against 43 with its mipmaps as RGBA; 2048 in a headset's browser)
  const W = renderer.capabilities.maxTextureSize >= 8192 && Math.min(screen.width, screen.height) > 700 && !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent) ? 4096 : 2048;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = W / 2;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, W / 2);
  const draw = (rings, color) => {
    ctx.fillStyle = color; ctx.beginPath();
    for (const r of rings) {
      for (let k = 0; k < r.length; k += 2) {
        const x = (r[k] + 180) / 360 * W, y = (90 - r[k + 1]) / 180 * (W / 2);
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
    ctx.fill('evenodd');
  };
  draw(decodeRings(LAND_B64), '#fff');
  draw(decodeRings(LAKES_B64), '#000');
  // the picture's red channel, rows from the bottom as a texture has them (the shader reads .r)
  const px = ctx.getImageData(0, 0, W, W / 2).data, mask = new Uint8Array(W * (W / 2));
  for (let y = 0, H = W / 2; y < H; y++) { const o = (H - 1 - y) * W, i = y * W * 4; for (let x = 0; x < W; x++) mask[o + x] = px[i + x * 4]; }
  cv.width = cv.height = 0;
  const tex = new THREE.DataTexture(mask, W, W / 2, renderer.capabilities.isWebGL2 ? THREE.RedFormat : THREE.LuminanceFormat, THREE.UnsignedByteType);
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  GL.globeMat = globeMaterial(tex);
  GL.world.add(new THREE.Mesh(new THREE.SphereGeometry(1, 160, 100), GL.globeMat));
  GL.atmMat = atmosphereMaterial();
  const atmG = new THREE.SphereGeometry(1.055, 96, 64), nv0 = atmG.attributes.position.count, RS = 128;
  const ap = new Float32Array((nv0 + 2 * RS) * 3), ar = new Float32Array((nv0 + 2 * RS) * 4), ai = Array.from(atmG.index.array);
  ap.set(atmG.attributes.position.array);
  for (let i = 0; i < RS; i++) {
    const a = i / RS * Math.PI * 2, v = nv0 + 2 * i, w = nv0 + 2 * ((i + 1) % RS);   // (inner and outer vertex of each step round the ring)
    ar.set([Math.cos(a), Math.sin(a), 0.94, 1], 4 * v); ar.set([Math.cos(a), Math.sin(a), 1.06, 1], 4 * (v + 1));
    ai.push(v, w, v + 1, w, w + 1, v + 1);
  }
  atmG.setAttribute('position', new THREE.BufferAttribute(ap, 3)); atmG.setAttribute('aRing', new THREE.BufferAttribute(ar, 4)); atmG.setIndex(ai);
  const atm = new THREE.Mesh(atmG, GL.atmMat);
  atm.renderOrder = 5; atm.frustumCulled = false;
  GL.world.add(atm);

  // stars
  const sr = mulberry(9), sp = new Float32Array(1800 * 3), sc = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) {
    const z = sr() * 2 - 1, t = sr() * Math.PI * 2, r = Math.sqrt(1 - z * z), b = 0.25 + 0.75 * Math.pow(sr(), 3);
    sp.set([60 * r * Math.cos(t), 60 * z, 60 * r * Math.sin(t)], 3 * i); sc.set([b, b, b * 1.05], 3 * i);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  GL.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
  scene.add(GL.stars);

  // shared uniforms for airports and pillars
  const pal = COMM_COLORS.concat([INTER_COLOR]).map(c => new THREE.Vector3(...c));
  const U = {};
  for (const k of ['uReveal', 'uWDeg', 'uWBtw', 'uWComm', 'uFocus', 'uPathProg', 'uRndRm', 'uTgtRm', 'uXrm', 'uDegH', 'uBtwH'])
    U[k] = { value: 0 };
  Object.assign(U, { uIso: { value: -1 }, uSel: { value: -1 }, uAlpha: { value: 1 }, uScale: { value: 1 }, uPx: { value: 0 }, uPal: { value: pal } });
  GL.U = U;

  // per-airport attributes
  const rng = mulberry(1);
  const at = {
    aIdx: new Float32Array(N), aRand: new Float32Array(N), aDeg: new Float32Array(N), aBtw: new Float32Array(N),
    aComm: new Float32Array(N), aRnd: new Float32Array(N), aWave: new Float32Array(N), aPath: new Float32Array(N),
    aHDeg: new Float32Array(N), aHBtw: new Float32Array(N), aSize: new Float32Array(N), aXrm: new Float32Array(N),
  };
  const lmax = Math.log1p(maxDeg);
  for (let i = 0; i < N; i++) {
    at.aIdx[i] = i; at.aRand[i] = rng(); at.aDeg[i] = Math.log1p(deg[i]) / lmax; at.aBtw[i] = Math.sqrt(btw[i] / maxBtw);
    at.aComm[i] = comm[i]; at.aRnd[i] = rndFlag[i]; at.aWave[i] = wave[i];
    at.aHDeg[i] = 0.4 * deg[i] / maxDeg; at.aHBtw[i] = 0.4 * btw[i] / maxBtw;
    at.aSize[i] = 2.0 + 6.0 * Math.sqrt(deg[i] / maxDeg);
  }
  GL.attr = at;
  const pg = new THREE.BufferGeometry();
  const pp = new Float32Array(N * 3);
  for (let i = 0; i < 3 * N; i++) pp[i] = P[i] * (1 + LIFT + 0.001);
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  for (const [k, v] of Object.entries(at)) pg.setAttribute(k, new THREE.BufferAttribute(v, 1));
  GL.dots = new THREE.Points(pg, airportMaterial(U));
  GL.dots.renderOrder = 3;
  GL.world.add(GL.dots);

  // pillars: instanced open hexagonal prisms, height from uniforms
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  cyl.translate(0, 0.5, 0);
  const ig = new THREE.InstancedBufferGeometry();
  ig.index = cyl.index; ig.setAttribute('position', cyl.attributes.position);
  ig.setAttribute('aPos', new THREE.InstancedBufferAttribute(P, 3));
  const aW = new Float32Array(N);
  for (let i = 0; i < N; i++) aW[i] = 0.0016 + 0.0034 * Math.sqrt(deg[i] / maxDeg);
  ig.setAttribute('aW', new THREE.InstancedBufferAttribute(aW, 1));
  for (const k of ['aIdx', 'aDeg', 'aBtw', 'aComm', 'aRnd', 'aWave', 'aPath', 'aHDeg', 'aHBtw', 'aXrm'])
    ig.setAttribute(k, new THREE.InstancedBufferAttribute(at[k], 1));
  ig.instanceCount = N;
  GL.pillars = new THREE.Mesh(ig, pillarMaterial(U));
  GL.pillars.frustumCulled = false;
  GL.pillars.renderOrder = 2;
  GL.world.add(GL.pillars);

  // all 18,858 routes as one line set: each with as few segments as keep it within 0.0015 globe radii of its curve
  // (about 0.75 mm on a half-metre globe; half the segments of 2.5 degrees each), and its middle's direction, half
  // angle and peak for the shader's test behind the globe (routeMaterial)
  let tot = 0, segs = 0;
  const arcs = new Array(E);
  for (let e = 0; e < E; e++) { arcs[e] = arcPoints(eu[e], ev[e], 2.5, 0, ROUTE_TOL); const m = arcs[e].length / 3; tot += m; segs += m - 1; }
  const rp = new Float32Array(tot * 3), aT = new Float32Array(tot), aRv = new Float32Array(tot), aC = new Float32Array(tot);
  const aR = new Float32Array(tot), aWv = new Float32Array(tot), vAt = new Int32Array(E + 1), ri = new Uint32Array(segs * 2);
  const aMid = new Float32Array(tot * 4), aTop = new Float32Array(tot);
  const er = mulberry(3);
  let o = 0, io = 0;
  for (let e = 0; e < E; e++) {
    const a = arcs[e], m = a.length / 3, u = eu[e], v = ev[e], rv = er();
    const c = comm[u] === comm[v] ? comm[u] : 10, rf = Math.max(rndFlag[u], rndFlag[v]);
    const wu = wave[u], wv = wave[v], wv2 = wu > 0 && wv > 0 ? Math.min(wu, wv) : Math.max(wu, wv);
    rp.set(a, o * 3); vAt[e] = o;
    const mx = P[3 * u] + P[3 * v], my = P[3 * u + 1] + P[3 * v + 1], mz = P[3 * u + 2] + P[3 * v + 2], ml = Math.hypot(mx, my, mz);
    const th = Math.acos(clamp(P[3 * u] * P[3 * v] + P[3 * u + 1] * P[3 * v + 1] + P[3 * u + 2] * P[3 * v + 2], -1, 1));
    // (half its angle, a little more for the floats; a route nearly round the world is never judged; its peak: the
    // highest point arcPoints can give, also a little more)
    const half = ml > 0.05 ? th / 2 + 1e-3 : 9, top = (1 + LIFT + arcHeight(th)) * 1.0005;
    for (let k = 0; k < m; k++) {
      aMid[4 * (o + k)] = ml > 0.05 ? mx / ml : 0; aMid[4 * (o + k) + 1] = ml > 0.05 ? my / ml : 0; aMid[4 * (o + k) + 2] = ml > 0.05 ? mz / ml : 1; aMid[4 * (o + k) + 3] = half; aTop[o + k] = top;
      aT[o + k] = k / (m - 1); aRv[o + k] = rv; aC[o + k] = c; aR[o + k] = rf; aWv[o + k] = wv2;
      if (k < m - 1) { ri[io++] = o + k; ri[io++] = o + k + 1; }
    }
    o += m;
  }
  vAt[E] = o;
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rg.setAttribute('aT', new THREE.BufferAttribute(aT, 1)); rg.setAttribute('aRv', new THREE.BufferAttribute(aRv, 1));
  rg.setAttribute('aComm', new THREE.BufferAttribute(aC, 1)); rg.setAttribute('aRnd', new THREE.BufferAttribute(aR, 1));
  rg.setAttribute('aWave', new THREE.BufferAttribute(aWv, 1));
  rg.setAttribute('aXrm', new THREE.BufferAttribute(new Float32Array(tot), 1));
  rg.setAttribute('aMid', new THREE.BufferAttribute(aMid, 4)); rg.setAttribute('aTop', new THREE.BufferAttribute(aTop, 1));
  rg.setIndex(new THREE.BufferAttribute(ri, 1));
  // (closures, setClosedAttributes) where each route's vertices start (at[e] to at[e + 1]), each airport's routes (in
  // NET.adjS's slots) and the flags last written
  const rof = new Int32Array(2 * E), fill = NET.adjS.slice(0, N);
  for (let e = 0; e < E; e++) { rof[fill[eu[e]]++] = e; rof[fill[ev[e]]++] = e; }
  GL.close = { at: vAt, rof, on: new Uint8Array(N) };
  GL.RU = { uReveal: { value: 0 }, uAlpha: { value: 0 }, uWComm: { value: 0 }, uRndRm: { value: 0 }, uTgtRm: { value: 0 },
    uXrm: { value: 0 }, uIso: { value: -1 }, uBase: { value: new THREE.Vector3(0.16, 0.42, 1.0) }, uPal: { value: pal } };
  GL.routes = new THREE.LineSegments(rg, routeMaterial(GL.RU));
  GL.routes.renderOrder = 4;
  GL.world.add(GL.routes);
  GL.highlights = {};
}
// a bright overlay of routes (example edge, path, a hub's fan, a selection)
// shortest paths: a soft lavender, partly transparent, so they guide the eye without shouting
const PATH_COL = [0.70, 0.64, 1.0], PATH_A = 0.6;
function setHighlight(key, pairs, color, opts = {}) {
  const old = GL.highlights[key];
  if (old) { GL.world.remove(old); old.geometry.dispose(); old.material.dispose(); delete GL.highlights[key]; }
  if (!pairs || !pairs.length) return null;
  const mesh = new THREE.Mesh(tubeGeometry(pairs, (opts.radius || 0.002) * (GL.hlScale || 1), opts.hops, opts.seed),
    highlightMaterial(color, !!opts.hops, opts.spread));
  mesh.renderOrder = 6;
  mesh.userData.args = [pairs, color, opts];
  GL.world.add(mesh);
  GL.highlights[key] = mesh;
  return mesh;
}
// explore-mode closures: flag airports and the routes that touch them. (v224) Only the airports whose flag changed are
// written, with their routes, and only the stretch of the routes' flags between the first and the last of those goes
// to the card: a step of the slider closes or opens one airport (it was all 205,000 vertices looped and 820 KB sent a
// step, every frame of a drag in a headset). A stretch not yet sent (three.js sends it when it next draws the routes,
// then sets count back to -1) is widened, not replaced
function setClosedAttributes(removed) {
  const ax = GL.attr.aXrm, C = GL.close, { N, eu, ev, adjS } = NET, ra = GL.routes.geometry.attributes.aXrm, rx = ra.array;
  let lo = Infinity, hi = -1, n = 0;
  for (let i = 0; i < N; i++) {
    const v = removed[i] ? 1 : 0;
    if (v === C.on[i]) continue;
    C.on[i] = v; ax[i] = v; n++;
    for (let j = adjS[i]; j < adjS[i + 1]; j++) {
      const e = C.rof[j], a = C.at[e], b = C.at[e + 1], f = removed[eu[e]] || removed[ev[e]] ? 1 : 0;
      if (rx[a] !== f) { rx.fill(f, a, b); if (a < lo) lo = a; if (b > hi) hi = b; }
    }
  }
  if (!n) return;
  GL.dots.geometry.attributes.aXrm.needsUpdate = true;
  GL.pillars.geometry.attributes.aXrm.needsUpdate = true;
  if (hi < 0) return;
  const U = ra.updateRange;
  if (U.count !== -1) { lo = Math.min(lo, U.offset); hi = Math.max(hi, U.offset + U.count); }
  U.offset = lo; U.count = hi - lo;
  ra.needsUpdate = true;
}
function setPathAttribute(path) {
  const a = GL.attr.aPath;
  a.fill(0);
  if (path) path.forEach((i, k) => { a[i] = k + 1; });
  GL.dots.geometry.attributes.aPath.needsUpdate = true;
  GL.pillars.geometry.attributes.aPath.needsUpdate = true;
}
function matches(q, limit) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const res = [];
  for (const i of NET.degOrd) {
    const c = NET.code[i].toLowerCase(), ci = NET.city[i].toLowerCase();
    let s = -1;
    if (c === q) s = 0; else if (c.startsWith(q)) s = 1; else if (ci.startsWith(q)) s = 2;
    else if (ci.includes(q) || NET.name[i].toLowerCase().includes(q) || NET.country[i].toLowerCase().startsWith(q)) s = 3;
    if (s >= 0) res.push([s, i]);
  }
  return res.sort((a, b) => a[0] - b[0]).slice(0, limit || 8).map(r => r[1]);
}
const findAirport = s => { const m = matches(s, 1); return m.length ? m[0] : -1; };
return { NET, A, GL, buildScene, matches, findAirport, setHighlight, setClosedAttributes, setPathAttribute, arcPoints, tubeGeometry, mulberry, permutation, bfs, bestPath, connectivity, km, LIFT, D2R, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS, INTER_COLOR, PATH_COL, PATH_A };
};

// The story's one set: the airports story's globe (sets/model.js, made once as the story starts: AM in e2_scene.js),
// built by its own buildScene as the hand-written story built it, behind the set contract (packages/lbi/src/SPEC.md, "What
// a set exports"). What that story's frame did to the globe (applyUniforms, updateLight) is done here from this set's
// params, in its own words where it can be:
//   globe_nodes and globe_routes (the airports and the routes, revealed), globe_route_a (the routes' brightness),
//   globe_ex and globe_ex_a (London to New York), globe_ams and globe_ams_a (Amsterdam's routes), globe_anc and
//   globe_anc_a (Anchorage's), globe_path and globe_path_a (the shortest path, hop by hop, or explore's path),
//   globe_focus (the path's airports stand out), globe_wdeg, globe_wbtw and globe_wcomm (colour by routes, betweenness or
//   community), globe_degh and globe_btwh (the pillars' heights by routes or betweenness), globe_rnd and globe_tgt (the
//   random and the most central airports closed: 0 to 1, and 0 to 4 quarters of a hundred), globe_xrm (explore's
//   closures shown); and explore mode's own (never keyed in the story): globe_x (1 in explore mode), globe_iso (the
//   community shown alone), globe_sel (the airport picked), globe_selp (its routes' glow).
// Radius 1, centred on the origin, y up, lon 0 towards +x, lon 90 E towards -z (as in the hand-written story).
SETS.globe = function (K) {
  const { THREE, clamp } = K;
  const set = K.newSet('globe');
  const O = AM;
  O.buildScene(null);
  const G = O.GL, NET = O.NET, { P } = NET;
  set.group.add(G.world);
  // every shader of the globe fades with the set (its alpha times the set's fade, appended to its fragment shader before
  // it is first compiled; the story shows the set throughout)
  const faded = new WeakSet();
  function fadeMat(m) {
    if (!m || !m.isShaderMaterial || faded.has(m)) return;
    faded.add(m);
    m.uniforms.uSetA = set.uA;
    m.fragmentShader = 'uniform float uSetA;\n' + m.fragmentShader.replace(/\}\s*$/, '  gl_FragColor.a *= uSetA;\n}\n');
  }
  G.world.traverse(o => fadeMat(o.material));
  // a bright overlay of routes (the globe's setHighlight), faded with the set; in a headset the tubes are thicker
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

  // the globe's updateLight, for this set: the land lit from over the viewer's left shoulder (turning with the camera on a
  // screen, fixed in the room in a headset), the atmosphere's middle and size, and the airports' size (on a screen it
  // follows the camera's distance; in a headset they keep their size on the globe). Run just before the set is drawn
  // (the camera read from its matrixWorld: a draw hook never recomposes the camera it is handed, v228)
  const LV = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
  function look(renderer, cam) {
    const xr = !!(renderer.xr && renderer.xr.isPresenting), mw = G.world.matrixWorld, rig = set.group.parent && set.group.parent.parent;
    G.atmMat.uniforms.uCenter.value.setFromMatrixPosition(mw);
    G.atmMat.uniforms.uRadius.value = _s.setFromMatrixScale(mw).x;
    if (xr && rig) rig.getWorldQuaternion(_q); else _q.setFromRotationMatrix(cam.matrixWorld);
    LV.set(-0.55, 0.42, 1.0).normalize().applyQuaternion(_q);
    G.globeMat.uniforms.uL.value.copy(LV);
    if (xr) { G.U.uScale.value = 1; G.U.uPx.value = 0.0028 * K.U.uPx.value * set.group.scale.x; return; }
    G.U.uPx.value = 0;
    _c.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_m.copy(mw).invert());
    G.U.uScale.value = renderer.getPixelRatio() * clamp(3.6 / Math.max(_c.length(), 1e-3), 0.75, 2.4);
  }
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  probe.frustumCulled = false; probe.renderOrder = -100;
  probe.onBeforeRender = (renderer, scene, cam) => look(renderer, cam);
  set.group.add(probe);

  const params = { globe_a: 1, globe_nodes: 0, globe_routes: 0, globe_route_a: 1, globe_ex: 0, globe_ex_a: 1, globe_ams: 0, globe_ams_a: 1,
    globe_anc: 0, globe_anc_a: 1, globe_path: 0, globe_path_a: 1, globe_focus: 0, globe_wdeg: 0, globe_wbtw: 0, globe_wcomm: 0,
    globe_degh: 0, globe_btwh: 0, globe_rnd: 0, globe_tgt: 0, globe_xrm: 0, globe_x: 0, globe_iso: -1, globe_sel: -1, globe_selp: 0 };
  // the pillars' heights as last drawn (labels on their tops: top; the headset's picks)
  const H = { deg: 0, btw: 0 };
  // the hand-written story's applyUniforms
  function update(S) {
    const U = G.U, RU = G.RU, explore = S.globe_x > 0.5;
    H.deg = S.globe_degh; H.btw = S.globe_btwh;
    U.uReveal.value = S.globe_nodes; U.uWDeg.value = S.globe_wdeg; U.uWBtw.value = S.globe_wbtw; U.uWComm.value = S.globe_wcomm;
    U.uFocus.value = S.globe_focus; U.uPathProg.value = S.globe_path; U.uRndRm.value = S.globe_rnd; U.uTgtRm.value = S.globe_tgt;
    U.uXrm.value = S.globe_xrm; U.uDegH.value = S.globe_degh; U.uBtwH.value = S.globe_btwh;
    U.uIso.value = explore ? S.globe_iso : -1; U.uSel.value = explore ? S.globe_sel : -1;
    RU.uReveal.value = S.globe_routes; RU.uAlpha.value = 0.2 * S.globe_route_a; RU.uWComm.value = S.globe_wcomm;
    RU.uRndRm.value = S.globe_rnd; RU.uTgtRm.value = S.globe_tgt; RU.uXrm.value = S.globe_xrm; RU.uIso.value = U.uIso.value;
    G.pillars.visible = S.globe_degh + S.globe_btwh > 0.002;
    G.routes.visible = RU.uReveal.value > 0.0001 && RU.uAlpha.value > 0.001;   // (an invisible set of routes costs a draw and its triangles)
    const HL = G.highlights;
    const hl = (k, p, a) => { const m = HL[k]; if (!m) return; m.material.uniforms.uProg.value = p; m.material.uniforms.uAlpha.value = a; m.visible = a > 0.003 && p > 0.001; };
    hl('ex', S.globe_ex, explore ? 0 : S.globe_ex_a);
    hl('ams', S.globe_ams, explore ? 0 : S.globe_ams_a);
    hl('anc', S.globe_anc, explore ? 0 : S.globe_anc_a);
    hl('path', S.globe_path, explore ? 0 : S.globe_path_a * O.PATH_A);
    hl('sel', S.globe_selp, explore ? 0.9 : 0);
    hl('xpath', S.globe_path, explore ? O.PATH_A : 0);
  }
  // an airport's place on the globe, on top of its pillar (h: none, or the pillars' heights as last drawn), a little
  // above it (lift): where its label and the headset's pointer go; into o where given (a label's own, kept: no new array
  // a frame), else a new array
  const top = (i, h, lift, o) => {
    const r = 1 + O.LIFT + (h ? G.attr.aHDeg[i] * H.deg + G.attr.aHBtw[i] * H.btw : 0) + (lift || 0);
    o = o || [0, 0, 0];
    o[0] = P[3 * i] * r; o[1] = P[3 * i + 1] * r; o[2] = P[3 * i + 2] * r;
    return o;
  };
  // how far a point on (or over) the globe shows from the camera at c (both in the set's frame): it fades out as it
  // slips behind the globe (the hand-written story's labels, on a screen and in a headset)
  function shows(p, c) {
    const dx = p[0] - c.x, dy = p[1] - c.y, dz = p[2] - c.z, d = Math.hypot(dx, dy, dz);
    const ux = dx / d, uy = dy / d, uz = dz / d, s = -(c.x * ux + c.y * uy + c.z * uz);
    return s < d ? clamp((Math.hypot(c.x + ux * s, c.y + uy * s, c.z + uz * s) - 1) / 0.03, 0, 1) : 1;
  }

  // the airport nearest a ray (a THREE.Raycaster, world coordinates; the hand-written story's pickAirportWith, in this
  // frame): airports beyond the horizon are skipped, big hubs win ties. -1: none
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _inv = new THREE.Matrix4();
  function pick(ray) {
    _inv.copy(G.world.matrixWorld).invert();
    const o = _o.copy(ray.ray.origin).applyMatrix4(_inv), d = _d.copy(ray.ray.direction).transformDirection(_inv);
    const { N, deg, maxDeg } = NET, ah = G.attr.aHDeg, bh = G.attr.aHBtw;
    let best = -1, bs = Infinity;
    for (let i = 0; i < N; i++) {
      const px = P[3 * i], py = P[3 * i + 1], pz = P[3 * i + 2];
      if (px * o.x + py * o.y + pz * o.z < 1.0) continue;
      const r = 1 + O.LIFT + ah[i] * H.deg + bh[i] * H.btw;
      const vx = px * r - o.x, vy = py * r - o.y, vz = pz * r - o.z, t = vx * d.x + vy * d.y + vz * d.z;
      if (t <= 0) continue;
      const ang = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)) / t;
      if (ang > 0.026) continue;
      const sc = ang - 0.008 * Math.sqrt(deg[i] / maxDeg);
      if (sc < bs) { bs = sc; best = i; }
    }
    return best;
  }

  // the routes' buffers sent to the graphics card in the load, not in the frame that first shows them (the edges
  // chapter): one draw of the routes alone, every route thrown out by its shader (their alpha is 0 until then), into a
  // 1-pixel target of its own with xr off, both put back at once (the hand-written story's primeRoutes)
  function prime() {
    const r = GL.renderer, rl = G.routes;
    if (!r || !rl) return;
    const rt = new THREE.WebGLRenderTarget(1, 1), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    const xe = r.xr.enabled, prev = r.getRenderTarget(), vis = rl.visible, a = G.RU.uAlpha.value;
    cam.position.set(0, 0, 4); cam.updateMatrixWorld();
    sc.autoUpdate = false; sc.children = [rl];   // (a stand-in parent, as warm's: the routes stay in the globe)
    try {
      r.xr.enabled = false; r.setRenderTarget(rt);
      rl.visible = true; G.RU.uAlpha.value = 0;
      r.render(sc, cam);
    } catch (e) { /* sent on first use instead */ } finally {
      rl.visible = vis; G.RU.uAlpha.value = a; sc.children = [];
      r.setRenderTarget(prev); r.xr.enabled = xe;
      rt.dispose();
    }
  }

  return Object.assign(set, {
    params, update,
    anchors: { centre: [0, 0, 0] },
    labels: [],
    // the explore view the hand-written story opened on ([lat 26, lon -55, 3.5 above the surface]), as a view
    cam: { default: [35, 26, 4.5, 0, 0, 0] },
    highlight, hlScale, pick, top, shows, prime,
    model: O,
  });
};


// ================================================================= SCENE ==
const GL = {};
// the airports story's globe, made once as the story starts (sets/model.js, wrapped by build.mjs as AIRPORTS_GLOBE): its
// network and maths now, its scene when the set is built (sets/globe.js). Its own renderer is never made: the engine's is
// the one (buildScene, below), and the globe's scene goes into the set's group. (Its renderer stands in for the engine's,
// which owns the canvas: the globe asks it only how big a land texture the graphics card takes: sets/globe.js)
const AM = AIRPORTS_GLOBE({ makeRenderer: () => ({ xr: {}, setPixelRatio() {}, capabilities: GL.renderer.capabilities }) });
// the globe's names the story and its panes use, as the hand-written story had them
const { NET, A, COMM_NAMES, COMM_COLORS, STATS, HOP_DIST, LIFT, PATH_COL, PATH_A, bfs, bestPath, connectivity, permutation, km, matches,
  findAirport, setClosedAttributes, setPathAttribute } = AM;
// a bright overlay of routes (example edge, path, a hub's fan, a selection), faded with the set
const setHighlight = (key, pairs, color, opts) => GL.sets.globe.highlight(key, pairs, color, opts);
// the sets, in the order they appear in the story: the globe alone
const SET_ORDER = ['globe'];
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
// what joins the sets once built: the routes' buffers sent to the graphics card in the load, not in the frame that first
// shows them (the edges chapter: the set's prime)
function sceneJoin() { GL.sets.globe.prime(); }
// ---------------------------------------------------------------- camera --
// The hand-written story's camera, kept: [lat, lon, distance above the surface, tilt, heading] looks at the point of the
// globe's surface at [lat, lon] from that distance, leaning back by the tilt (towards the south at heading 0) and turned
// by the heading. The engine's views hold it as [lon + 90, lat, distance from the middle, 0, 0, 0 ...] (e3_story.js,
// toView); the story's views carry the old camera whole in v[12] to v[16] (storyCam), explore mode's its tilt and heading
// in orbit.cur[6] and [7] (EXV is drawn from them): with them 0 it is the engine's own picture of the globe's middle
// (the headset's xrPlace turns and sizes the globe from v[0] to v[2] alone)
// (its vectors and the answer kept: it runs every frame; the callers copy what they need at once)
const _cpU = new THREE.Vector3(), _cpN = new THREE.Vector3(), _cpE = new THREE.Vector3(), _cpF = new THREE.Vector3(), _cpP = { C: new THREE.Vector3(), T: new THREE.Vector3(), up: new THREE.Vector3() };
function cameraPose(lat, lon, dist, tilt, heading) {
  const la = lat * D2R, lo = lon * D2R, ti = tilt * D2R, he = heading * D2R;
  const U = _cpU.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
  const Nn = _cpN.set(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo));
  const E = _cpE.set(-Math.sin(lo), 0, -Math.cos(lo));
  const hint = Nn.multiplyScalar(Math.cos(he)).add(E.multiplyScalar(Math.sin(he)));
  const T = _cpP.T.copy(U);
  const Cp = _cpP.C.copy(T).addScaledVector(U, Math.cos(ti) * dist).addScaledVector(hint, -Math.sin(ti) * dist);
  const F = _cpF.copy(T).sub(Cp).normalize();
  _cpP.up.copy(hint).addScaledVector(F, -hint.dot(F)).normalize();
  return _cpP;
}
// (no narrow factor, FIT or LOW in this story: GL.fit alone, as the hand-written story had it)
const _acC = [0, 0, 0, 0, 0];   // (kept: no array a frame)
function applyCamera(v) {
  const c = _acC;
  if (v.length > 16 && v !== EXV) for (let k = 0; k < 5; k++) c[k] = v[12 + k];
  else { c[0] = v[1]; c[1] = v[0] - 90; c[2] = v[2] - 1; c[3] = v === EXV ? orbit.cur[6] || 0 : 0; c[4] = v === EXV ? orbit.cur[7] || 0 : 0; }
  const { C, T, up } = cameraPose(c[0], c[1], (c[2] + 1) * (GL.fit || 1) - 1, c[3], c[4]);
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
// the engine's resize with the hand-written story's framing: no strip fit on a small screen held sideways (its fit is
// the engine's before STRIP_FIT)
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


// ================================================================== STORY ==
// Narration timing: [time in your recording, original story cue]. The story's
// animation is stretched or squeezed between these points so each cue lands
// on the matching sentence. Edit here if you re-record.
const NARRATION_SYNC = [
  [0, 0], [4, 3.6],                                  // intro
  [16.8, 11], [18, 12.2], [30, 18.5],                // nodes
  [38.8, 26], [40, 27.2], [46, 29.6], [50, 36], [56, 41],     // edges, LHR-JFK at 0:46
  [61.8, 48], [63, 49.2], [66, 51], [74, 57.2],      // degree, Amsterdam at 1:06
  [77.8, 68], [79, 69.2], [95, 74.4],                // hubs
  [104.8, 86], [106, 87.2], [111, 90], [121, 107.6], [122, 109.4],  // shortest paths, Ushuaia-Tiksi from 1:51
  [137.8, 116], [139, 117.2], [145, 122], [150, 128.6], [158, 134.8],  // betweenness, Anchorage at 2:38
  [166.8, 142], [168, 143.2],                        // communities
  [179.8, 166], [181, 167.2], [189, 172], [197, 176], [203, 184], [210, 196], [213, 197.2],  // robustness
  [220, 204.6], [231.4, 216],                        // recap
];
// where each chapter's voice ends in packages/airports/audio/narration.mp3 (seconds; measured with ffmpeg's silencedetect at -38 dB,
// plus 0.1 s: the end of the words, not of the chapter, which can come earlier). A slideshow stop lets the voice
// finish there before the story waits (slideVoice). Betweenness's words end before its stop and the Recap has
// none. Measure again if you re-record.
const NARRATION_ENDS = { title: 17.15, nodes: 39.3, edges: 62.25, degree: 77.7, hubs: 105.6, paths: 137.4, communities: 180.55, robustness: 219.3 };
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
  { key: 'title', name: 'Intro', a: 0, b: 11 },
  { key: 'nodes', name: 'Nodes', a: 11, b: 26 },
  { key: 'edges', name: 'Edges', a: 26, b: 48 },
  { key: 'degree', name: 'Degree', a: 48, b: 68 },
  { key: 'hubs', name: 'Hubs', a: 68, b: 86 },
  { key: 'paths', name: 'Shortest paths', a: 86, b: 116 },
  { key: 'betweenness', name: 'Betweenness', a: 116, b: 142 },
  { key: 'communities', name: 'Communities', a: 142, b: 166 },
  { key: 'robustness', name: 'Robustness', a: 166, b: 202 },
  { key: 'outro', name: 'Recap', a: 202, b: 216 },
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
// (the story's own lists beside the engine's: the path's hops, the camera's legs along it)
Object.assign(ST, { hopEnds: [], cam: [] });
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
  const { deg, code, city } = NET;
  const ams = A('AMS'), atl = A('ATL'), anc = A('ANC');
  const big = Array.from(deg).filter(d => d >= 129).length;
  let touch = 0;
  for (let e = 0; e < NET.E; e++) if (deg[NET.eu[e]] >= 129 || deg[NET.ev[e]] >= 129) touch++;
  const small = Array.from(deg).filter(d => d <= 2).length;
  const sp = bestPath(A('USH'), A('IKS'));
  const path = sp ? sp.path : null;
  ST.path = path;
  const L = path ? path.length - 1 : 0;

  // robustness numbers, computed live on the full network
  const none = new Uint8Array(NET.N);
  const base = connectivity(none).pairs, rnd = connectivity(NET.rndFlag).pairs;
  const tg = [25, 50, 75, 100].map(k => { const m = new Uint8Array(NET.N); NET.btwOrd.slice(0, k).forEach(i => { m[i] = 1; }); return connectivity(m).pairs; });
  ST.rob = { base, rnd, tg };

  // ------------------------------------------------------------ panel copy
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(deg).filter(d => d >= lo && d <= hi).length);
  const mx = Math.max(...counts), lmax = Math.log1p(NET.maxDeg);
  const degColor = x => { const c = x < 0.45 ? [[0.12, 0.34, 1], [0.16, 0.86, 1], x / 0.45] : x < 0.78 ? [[0.16, 0.86, 1], [1, 0.72, 0.18], (x - 0.45) / 0.33] : [[1, 0.72, 0.18], [1, 0.42, 0.12], (x - 0.78) / 0.22];
    return 'rgb(' + c[0].map((v, k) => Math.round(255 * (v + (c[1][k] - v) * c[2]))).join(',') + ')'; };
  const degBars = bins.map(([lo, hi], k) => `<div class="bar"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" data-grow="${3.2 + 0.24 * k}" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${degColor(Math.log1p(Math.sqrt(lo * hi)) / lmax)}"></div>
    <span class="k">${lo === hi ? lo : k === bins.length - 1 ? lo + '+' : lo + '–' + hi}</span></div>`).join('');
  const hm = Math.max(...HOP_DIST);
  const hopBars = HOP_DIST.slice(0, 10).map((f, k) => `<div class="bar"><span class="v">${f >= 0.01 ? Math.round(f * 100) + '%' : f > 0 ? '<1%' : ''}</span>
    <div class="fill" data-grow="${22.6 + 0.18 * k}" style="height:${(100 * f / hm).toFixed(1)}%;background:var(--violet)"></div><span class="k">${k + 1}</span></div>`).join('');
  const legend = COMM_NAMES.map((n, k) => `<li data-at="${4.8 + 0.24 * k}"><span class="sw" style="background:rgb(${COMM_COLORS[k].map(v => Math.round(v * 255)).join(',')})"></span>${k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n}</li>`).join('');
  const kmUI = path ? fmt(Math.round(km(path[0], path[L]) / 10) * 10) : '';
  const html = {
    title: `<svg class="route-mark" viewBox="0 0 360 44" aria-hidden="true"><path id="titleArc" d="M8 36 Q180 -16 352 36" fill="none" stroke="var(--magenta)" stroke-width="2.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="8" cy="36" r="4.5" fill="var(--magenta)"/><circle cx="352" cy="36" r="4.5" fill="var(--magenta)" id="titleDot" opacity="0"/></svg>
      <h1 data-at="1.2">Network theory</h1>
      <p class="lede" data-at="2.4">told with the world's airline network</p>
      <p data-at="3.6">${fmt(NET.N)} airports and ${fmt(NET.E)} non-stop routes, plotted where they really are. Eight ideas, one story, then the network is yours to explore.</p>`,
    nodes: `<h2 data-at="0.6">Nodes</h2>
      <p data-at="1.2">Every airport is a node: a single point in the network. These are all ${fmt(NET.N)} airports with scheduled non-stop flights, each at its true position.</p>
      <p data-at="7.5">A network doesn't care what its nodes are. People, web pages, power stations and proteins all follow the same rules.</p>`,
    edges: `<h2 data-at="0.6">Edges</h2>
      <p data-at="1.2">A non-stop route between two airports is an edge, also called a link. London Heathrow to New York JFK is one edge.</p>
      <p data-at="10">All together, ${fmt(NET.E)} routes tie the airports into one network.</p>
      <p class="note" data-at="15">Each route counts once, whichever way you fly it, so this network is undirected.</p>`,
    degree: `<h2 data-at="0.6">Degree</h2>
      <p data-at="1.2">A node's degree is its number of edges. Amsterdam has ${deg[ams]}: direct flights to ${deg[ams]} airports.</p>
      <p data-at="9.2">Pillar height shows degree. The tallest towers are the great hubs.</p>`,
    hubs: `<h2 data-at="0.6">Hubs and heavy tails</h2>
      <p data-at="1.2">Degrees are wildly unequal. ${fmt(small)} airports have only one or two routes, while ${big} hubs have more than 128 each and take part in ${Math.round(100 * touch / NET.E)}% of all routes.</p>
      <p class="caption" data-at="3">Airports by number of routes</p>
      <div class="bars" data-at="3">${degBars}</div>
      <p data-at="6.4">Few hubs, many spokes: a heavy-tailed degree distribution, a signature shared by many real networks, from the web to protein interactions.</p>`,
    paths: `<h2 data-at="0.6">Shortest paths</h2>
      <p data-at="1.2">A shortest path uses the fewest edges between two nodes. ${path ? `${esc(city[path[0]])} to ${esc(city[path[L]])}: ${kmUI} km apart, yet only ${L} flights.` : ''}</p>
      <div class="big violet" data-at="4.2"><span id="flights">0</span><small id="flightsWord">flights</small></div>
      <p class="caption" data-at="22.4">Share of all airport pairs, by flights needed</p>
      <div class="bars" data-at="22.4">${hopBars}</div>
      <p data-at="23.4">On average any two airports are ${STATS.avgHops} flights apart, and ${Math.round(STATS.within6 * 100)}% of pairs need 6 or fewer: a small world. Even the most remote pair, ${STATS.diamPair[0]} to ${STATS.diamPair[1]}, needs only ${STATS.diameter}.</p>`,
    betweenness: `<h2 data-at="0.6">Betweenness</h2>
      <p data-at="1.2">Betweenness counts how many shortest paths pass through a node: who sits between everyone else. Watch the pillars switch from degree to betweenness.</p>
      <p data-at="12.6">Atlanta has ${deg[atl]} routes but ranks only #${NET.btwRank[atl]}, because most of them stay inside the US. Anchorage has just ${deg[anc]}, yet ranks #${NET.btwRank[anc]}: it is the bridge between remote Alaska and the rest of the world.</p>`,
    communities: `<h2 data-at="0.6">Communities</h2>
      <p data-at="1.2">Communities are groups of nodes linked densely to each other and sparsely to the rest. The Louvain algorithm found these from the route list alone. It never saw a map, yet it traced the world's regions.</p>
      <ul class="legend">${legend}</ul>`,
    robustness: `<h2 data-at="0.6">Robustness</h2>
      <p data-at="1.2">What happens when airports close? Track the share of airport pairs that can still reach each other.</p>
      <div class="big" data-at="3.2" id="robPct">${Math.round(base * 100)}%</div>
      <p class="caption" data-at="3.2">of airport pairs still connected</p>
      <div style="display:grid">
        <p data-at="6" data-out="17" style="grid-area:1/1">First we close 100 random airports: barely a dent. Most airports are small, so random failures rarely hit a hub.</p>
        <p data-at="18" style="grid-area:1/1">Now we close the 100 most central airports, the ones with the highest betweenness.</p>
      </div>
      <p data-at="31.2" class="amber">Robust to random failure, fragile under targeted attack: the price of relying on hubs.</p>`,
    outro: `<h2 data-at="0.6">Network theory</h2>
      <ul class="concepts" data-at="1.4">${CH.slice(1, 9).map(c => `<li>${c.name}</li>`).join('')}</ul>
      <p data-at="2.6">Now it's your turn. Search any airport, trace shortest paths, isolate communities, or close airports and watch what breaks.</p>
      <p data-at="3.4"><button class="btn primary" id="btnGoExplore" type="button">Explore the network</button></p>
      <p class="credits" data-at="4.2">Routes: OpenFlights.org (Open Database License), 2014 snapshot. Coastlines: Natural Earth (public domain). Statistics computed with NetworkX on the full graph.</p>`,
  };
  const story = $('#story');
  story.innerHTML = CH.map(c => `<section class="ch" data-ch="${c.key}">${html[c.key]}</section>`).join('');
  CH.forEach(c => {
    const sec = story.querySelector(`[data-ch="${c.key}"]`);
    ST.items.push({ sec, ch: c, els: Array.from(sec.querySelectorAll('[data-at]')).map(el => ({
      el, at: c.a + parseFloat(el.dataset.at), out: el.dataset.out ? c.a + parseFloat(el.dataset.out) : c.b - 0.05, o: -1 })),
      grow: Array.from(sec.querySelectorAll('[data-grow]')).map(el => ({ el, at: c.a + parseFloat(el.dataset.grow), s: -1 })) });
  });

  // ------------------------------------------------------------ timeline keys
  key('globe_a', 0, 1);   // (the globe is on show throughout: its fade, the engine's, at 1 from the start)
  let a = C.nodes.a;
  ramp('globe_nodes', a + 2, a + 10, 0, 1);
  a = C.edges.a;
  ramp('globe_ex', a + 3.6, a + 6.6, 0, 1); ramp('globe_ex_a', a + 17, a + 19, 1, 0); ramp('globe_routes', a + 8, a + 19, 0, 1);
  label(A('LHR'), '<b>LHR</b>London', 0, a + 3.8, a + 15, '');
  label(A('JFK'), '<b>JFK</b>New York', 0, a + 6.2, a + 15, '');
  a = C.degree.a; let b = C.degree.b;
  ramp('globe_route_a', a + 1, a + 3, 1, 0.35);
  ramp('globe_ams', a + 3, a + 7.2, 0, 1); ramp('globe_ams_a', a + 12, a + 14, 1, 0);
  ramp('globe_degh', a + 6, a + 11, 0, 1); ramp('globe_wdeg', a + 6, a + 9, 0, 1);
  label(ams, `<b>AMS</b>${deg[ams]}`, 'deg', a + 10.8, b - 0.6, 'amb');
  ['FRA', 'CDG', 'IST', 'LHR'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 11.6 + 0.6 * k, a + 15.2, 'amb'));
  ['ATL', 'ORD'].forEach((c, k) => label(A(c), `<b>${c}</b>${deg[A(c)]}`, 'deg', a + 16 + 0.6 * k, b - 0.6, 'amb'));
  b = C.hubs.b;
  key('globe_degh', b - 2, 1); key('globe_degh', b + 1.2, 0); ramp('globe_wdeg', b, b + 2, 1, 0);
  a = C.paths.a; b = C.paths.b;
  ramp('globe_focus', a + 1, a + 3, 0, 1); ramp('globe_focus', b - 2, b, 1, 0); ramp('globe_path_a', b - 2, b, 1, 0);
  ramp('globe_route_a', a + 1, a + 3, 0.35, 0.12); ramp('globe_route_a', b - 2, b, 0.12, 0.45);
  if (path) {
    const ang = path.slice(0, -1).map((p, k) => Math.acos(clamp(NET.P[3 * p] * NET.P[3 * path[k + 1]] + NET.P[3 * p + 1] * NET.P[3 * path[k + 1] + 1] + NET.P[3 * p + 2] * NET.P[3 * path[k + 1] + 2], -1, 1)));
    const w = ang.map(x => 0.35 + Math.sqrt(x)), sw = w.reduce((x, y) => x + y, 0), pause = 0.7;
    const dur = w.map(x => (17.6 - pause * (L - 1)) * x / sw);
    let t = a + 4;
    key('globe_path', t, 0);
    label(path[0], `<b>${code[path[0]]}</b>${esc(city[path[0]])}`, 0, a + 3.2, b - 1.2, 'vio');
    for (let k = 0; k < L; k++) {
      key('globe_path', t + dur[k], k + 1);
      ST.hopEnds.push(t + dur[k]);
      ST.cam.push([t, t + dur[k], path[k], path[k + 1]]);
      label(path[k + 1], `<b>${code[path[k + 1]]}</b>${esc(city[path[k + 1]])}`, 0, t + dur[k] - 0.2, b - 1.2, 'vio');
      t += dur[k] + pause;
    }
  }
  a = C.betweenness.a; b = C.betweenness.b;
  ramp('globe_degh', a + 1, a + 4, 0, 1); ramp('globe_wdeg', a + 1, a + 3, 0, 1);
  ramp('globe_degh', a + 6, a + 11, 1, 0); ramp('globe_btwh', a + 6, a + 11, 0, 1);
  ramp('globe_wdeg', a + 6, a + 10, 1, 0); ramp('globe_wbtw', a + 6, a + 10, 0, 1);
  ['CDG', 'LAX', 'FRA', 'ATL'].forEach((c, k) => label(A(c), `<b>${c}</b>#${NET.btwRank[A(c)]}`, 'btw', a + 11.2 + 0.6 * k, a + 16.8, 'grn'));
  label(anc, `<b>ANC</b>#${NET.btwRank[anc]} with ${deg[anc]} routes`, 'btw', a + 18.8, b - 0.8, 'grn');
  ramp('globe_anc', a + 19.2, a + 22.4, 0, 1); ramp('globe_anc_a', b - 1.6, b, 1, 0);
  ramp('globe_route_a', a + 17.2, a + 19.2, 0.45, 0.22); ramp('globe_route_a', b - 1, b + 1.6, 0.22, 0.9);
  key('globe_btwh', b - 1.2, 1); key('globe_btwh', b + 1.8, 0); ramp('globe_wbtw', b, b + 2, 1, 0);
  a = C.communities.a; b = C.communities.b;
  ramp('globe_wcomm', a + 2, a + 5, 0, 1); ramp('globe_wcomm', b, b + 2, 1, 0);
  a = C.robustness.a;
  ramp('globe_route_a', a + 1, a + 3, 0.9, 0.8);
  ramp('globe_rnd', a + 7.2, a + 10, 0, 1); ramp('globe_rnd', a + 14.8, a + 16.8, 1, 0);
  for (let k = 0; k < 4; k++) ramp('globe_tgt', a + 18.8 + 3 * k, a + 21 + 3 * k, k, k + 1);
  ST.robSteps = [[a + 3.2, base, 'cyan'], [a + 10, rnd, 'green'], [a + 16.8, base, 'cyan'],
    [a + 21, tg[0], 'amber'], [a + 24, tg[1], 'amber'], [a + 27, tg[2], 'red'], [a + 30, tg[3], 'red']];
  a = C.outro.a;
  ramp('globe_tgt', a + 0.8, a + 4.4, 4, 0);
  for (const n in TR) TR[n].sort((x, y) => x[0] - y[0]);

  // ------------------------------------------------------------ sound effects
  // (sfxCue: story time, a sound, where it comes from: an airport by index or code, none the globe; its options)
  sfxCue(C.title.a + 0.2, 'rise', null, null, { dur: 2.5, gain: 0.5 });                       // the globe appears
  sfxCue(C.nodes.a + 1.8, 'grow', null, null, { dur: 8, gain: 0.45 });                         // every airport lights up
  sfxCue(C.edges.a + 3.4, 'whoosh', null, 'LHR', { dur: 3, pitch: 1.2 });                      // London to New York draws
  sfxCue(C.edges.a + 6.6, 'link', null, 'JFK');                                                // and lands
  sfxCue(C.edges.a + 8, 'grow', null, null, { dur: 11, pitch: 0.8, gain: 0.35 });              // all the routes weave in
  sfxCue(C.degree.a + 3, 'grow', null, 'AMS', { dur: 4, pitch: 1.3, gain: 0.4 });              // Amsterdam's routes fan out
  sfxCue(C.degree.a + 6, 'rise', null, null, { dur: 5, pitch: 1.2 });                          // pillars grow by degree
  if (path) {
    sfxCue(C.paths.a + 3.2, 'pick', null, code[path[0]]);                                      // the path's first airport
    ST.hopEnds.forEach((t, k) => sfxCue(t, 'step', null, code[path[k + 1]], { pitch: Math.pow(2, 2 * k / 12), gain: 0.5, seq: true }));   // each flight lands, a tone higher
  }
  sfxCue(C.betweenness.a + 6, 'whoosh', null, null, { dur: 4, pitch: 0.8 });                   // the pillars switch to betweenness
  sfxCue(C.betweenness.a + 19.2, 'link', null, 'ANC', { pitch: 0.8 });                         // Anchorage, the bridge, lights up
  sfxCue(C.communities.a + 2, 'grow', null, null, { dur: 3, pitch: 0.7 });                     // the regions wash into colour
  sfxCue(C.robustness.a + 7.2, 'patter', null, null, { dur: 2.8, gain: 0.35 });                // 100 random airports close
  [1, 0.94, 0.89, 0.84].forEach((p, k) => sfxCue(C.robustness.a + 18.8 + 3 * k, 'knock', null, null, { pitch: p }));   // the most central, 25 at a time
  sfxCue(C.outro.a + 0.8, 'rise', null, null, { dur: 3.6, gain: 0.5 });                       // every airport opens again

  // ------------------------------------------------------------ highlights
  setHighlight('ex', [[A('LHR'), A('JFK')]], [0.85, 0.95, 1.0], { radius: 0.0034 });
  setHighlight('ams', NET.adj.slice(NET.adjS[ams], NET.adjS[ams + 1]).reduce((o, j) => (o.push([ams, j]), o), []),
    [1.0, 0.72, 0.22], { radius: 0.0016, spread: 0.5, seed: 5 });
  setHighlight('anc', NET.adj.slice(NET.adjS[anc], NET.adjS[anc + 1]).reduce((o, j) => (o.push([anc, j]), o), []),
    [0.30, 1.0, 0.58], { radius: 0.0020, spread: 0.5, seed: 6 });
  if (path) setHighlight('path', path.slice(0, -1).map((p, k) => [p, path[k + 1]]), PATH_COL,
    { radius: 0.0030, hops: path.slice(0, -1).map((_, k) => k + 1) });

  // ------------------------------------------------------------ camera
  const wp = [[0, 20, -48, 3.6, 0, 0], [11, 24, -28, 3.1, 0, 0], [25, 28, 2, 3.0, 0, 0],
    [30.2, 47, -38, 1.95, 0, 0], [34, 47, -38, 1.95, 0, 0], [45, 34, -12, 3.1, 0, 0], [48, 36, -6, 3.0, 0, 0],
    [52, 44, 10, 1.75, 42, 0], [61, 45, 14, 1.70, 45, 0], [65.6, 38, -84, 1.85, 42, 0], [68, 37, -80, 2.0, 38, 0],
    [71, 24, -55, 3.0, 22, 0], [86, 24, 15, 3.0, 22, 0]];
  const ll = v => [Math.asin(clamp(v[1], -1, 1)) / D2R, Math.atan2(-v[2], v[0]) / D2R];
  const pv = i => [NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]];
  if (path) {
    const mid = (i, j) => { const p = pv(i), q = pv(j), m = p.map((x, k) => x + q[k]), n = Math.hypot(...m); return n > 1e-6 ? m.map(x => x / n) : p; };
    wp.push([C.paths.a + 3.2, ...ll(mid(path[0], path[1])), 1.7, 0, 0]);
    ST.cam.forEach(([t0, t1, i, j]) => {
      const th = Math.acos(clamp(pv(i).reduce((s, x, k) => s + x * pv(j)[k], 0), -1, 1));
      wp.push([(t0 + t1) / 2 + 0.6, ...ll(mid(i, j)), clamp(0.85 + 2.7 * Math.sin(th / 2), 1.55, 3.3), 0, 0]);
    });
    const cen = [0, 0, 0];
    path.forEach(i => pv(i).forEach((x, k) => { cen[k] += x; }));
    const cl = ll(cen.map(x => x / Math.hypot(...cen)));
    wp.push([C.paths.b - 1.2, cl[0] * 0.7, cl[1], 3.4, 0, 0]);
  }
  a = C.betweenness.a; b = C.betweenness.b;
  wp.push([a + 3, 40, -50, 3.0, 20, 0], [a + 16, 40, -56, 3.0, 20, 0], [a + 19.2, 55, -150, 2.05, 30, 0], [b, 53, -152, 2.15, 28, 0]);
  a = C.communities.a; b = C.communities.b;
  wp.push([a + 3, 24, -150, 3.15, 0, 0], [b, 16, 150, 3.15, 0, 0, 'east']);
  wp.push([C.robustness.a + 5, 34, 40, 3.0, 0, 0], [C.robustness.b, 34, -10, 3.0, 0, 0], [C.outro.b, 26, -55, 3.5, 0, 0]);
  wp.sort((x, y) => x[0] - y[0]);
  let prev = null;
  ST.wp = wp.map(w => {
    let lon = w[2];
    if (prev !== null) lon = w[6] === 'east' ? prev + (((w[2] - prev) % 360) + 360) % 360 : w[2] + 360 * Math.round((prev - w[2]) / 360);
    prev = lon;
    return [w[0], w[1], lon, w[3], w[4], w[5]];
  });
}
// the waypoints' camera at time t, [lat, lon, dist above the surface, tilt, heading], into o where given (storyCam's, kept:
// no new array a frame) or a new array
function camAt(t, o) {
  const wp = ST.wp;
  o = o || [0, 0, 0, 0, 0];
  if (t <= wp[0][0]) return camPut(o, wp[0]);
  for (let i = 1; i < wp.length; i++) {
    if (t <= wp[i][0]) {
      const a = wp[i - 1], b = wp[i], x = smooth((t - a[0]) / (b[0] - a[0]));
      o[0] = a[1] + (b[1] - a[1]) * x; o[1] = a[2] + (b[2] - a[2]) * x; o[2] = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * x);
      o[3] = a[4] + (b[4] - a[4]) * x; o[4] = a[5] + (b[5] - a[5]) * x;
      return o;
    }
  }
  return camPut(o, wp[wp.length - 1]);
}
function camPut(o, w) { for (let k = 0; k < 5; k++) o[k] = w[k + 1]; return o; }
// [lat, lon, dist above the surface, tilt, heading] as the engine's view [az, el, dist, tx, ty, tz], looking at the
// globe's middle along that line (with the tilt and heading 0 the same picture: the surface point is on it), and back
// (into o where given, storyCam's kept array)
const toView = (c, o) => { o = o || new Array(6); o[0] = c[1] + 90; o[1] = c[0]; o[2] = c[2] + 1; o[3] = o[4] = o[5] = 0; return o; };
const fromView = v => [v[1], v[0] - 90, v[2] - 1, v[6] || 0, v[7] || 0];
// the story's view at time t (frame, the headset's xrPlace): then the narrow factor (1), FIT's shift and LOW's (none),
// and the hand-written story's [lat, lon, distance, tilt, heading] (v[12] to v[16]: the page's applyCamera,
// e2_scene.js). Tilted, the view's turn is the camera's own direction from the globe's middle, as the hand-written
// story's headset turned the globe (the side the camera looks from faces you; its size from the distance alone).
// (one kept array, written every frame: its users read it at once or copy it)
const _scC = new THREE.Vector3(), _camC = [0, 0, 0, 0, 0], _camV = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
function storyCam(t) {
  const c = camAt(t, _camC), v = toView(c, _camV);
  if (c[3] || c[4]) {
    _scC.copy(cameraPose(c[0], c[1], c[2], c[3], c[4]).C).normalize();
    v[0] = Math.atan2(_scC.x, _scC.z) / D2R; v[1] = Math.asin(clamp(_scC.y, -1, 1)) / D2R;
  }
  for (let k = 0; k < 5; k++) v[12 + k] = c[k];
  return v;
}
// the globe never turns to meet the camera (it is the only set)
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
// a story label on airport i, on top of its pillar (h: 'deg' or 'btw') or on the ground (h 0), shown from tIn to tOut;
// its words kept for the headset's sprite (txt: the bold name, the rest and its colour, violet among them)
function label(i, html, h, tIn, tOut, cls) {
  const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '';
  const p = [0, 0, 0];   // (its place, kept)
  ST.labels.push({ kind: 'story', el, set: 'globe', i, h, at: () => GL.sets.globe.top(i, h, 0.004, p), tIn, tOut, o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls || ''] });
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

// how far a label shows: it fades out as it slips behind the globe (the engine's placeLabels and placeLabelXR ask;
// labelFade(null), once a page's frame: the camera in the globe's frame; labelFade(L, c): label L seen from c there)
const _lc = new THREE.Vector3(), _lm = new THREE.Matrix4();
function labelFade(L, c) {
  if (!L) return _lc.setFromMatrixPosition(GL.camera.matrixWorld).applyMatrix4(_lm.copy(GL.sets.globe.group.matrixWorld).invert());
  return GL.sets.globe.shows(anchorOf(L.set, L.at), c);
}

// ------------------------------------------------------------ panel update --
let curCh = null;
function updateStoryDOM(t) {
  const c = CH.find(c => t >= c.a && t < c.b) || CH[CH.length - 1];
  if (c !== curCh) {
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
  for (const g of it.grow) {
    const s = Math.round(smooth((t - g.at) / 1.2) * 100) / 100;
    if (s !== g.s) { g.el.style.transform = `scaleY(${s})`; g.s = s; }
  }
  if (c.key === 'title') {
    const arc = $('#titleArc');
    if (arc) { arc.setAttribute('stroke-dashoffset', (1 - smooth((t - 0.5) / 2.2)).toFixed(3)); $('#titleDot').setAttribute('opacity', smooth((t - 2.5) / 0.4)); }
  }
  if (c.key === 'paths') {
    const n = ST.hopEnds.filter(x => t >= x).length;
    $('#flights').textContent = n;
    $('#flightsWord').textContent = n === 1 ? 'flight' : 'flights';
  }
  if (c.key === 'robustness') {
    let s = ST.robSteps[0];
    for (const x of ST.robSteps) if (t >= x[0]) s = x;
    const el = $('#robPct'), txt = Math.round(s[1] * 100) + '%';
    if (el.textContent !== txt) { el.textContent = txt; el.className = 'big ' + s[2]; }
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
// Explore mode: the globe and five tabs (Airport, Paths, Hubs, Communities, Closures), the hand-written story's panes and
// their headset twins (draw*Pane, e6_panels.js); what the panes pick reaches the globe through its params (exploreStep)
// and its marks (setPathAttribute, setClosedAttributes, setHighlight)
const TABS = [['airport', 'Airport'], ['path', 'Paths'], ['hubs', 'Hubs'], ['communities', 'Communities'], ['closures', 'Closures']];
const X = { scene: 'globe', ctl: {}, t0: 0, color: 'plain', pillars: 'off', routes: 0.65, sel: -1, path: null, count: 0, iso: -1,
  closeMode: 'btw', closeK: 0, manual: new Set(), tab: 'airport', hubsBy: 'deg' };
// explore mode's params (the set's, eased towards what the panes ask: exploreStep), filled from DEF as the story is written
const XS = {};
// the explore camera, a view [az, el, dist, tx, ty, tz] (the engine's: toView, e3_story.js) and the hand-written story's tilt
// and heading (cur[6], cur[7]: the page's applyCamera, e2_scene.js)
const orbit = { cur: [35, 26, 4.5, 0, 0, 0, 0, 0], from: null, to: null, t0: 0, dur: 1.4 };
const PERM = permutation(7);
let removed = new Uint8Array(NET.N);
const commColor = k => 'rgb(' + COMM_COLORS[k].map(v => Math.round(v * 255)).join(',') + ')';
const anyRemoved = () => removed.some(x => x);

// the globe has no controls of its own (the panes and the bar below are the story's): the engine's frame asks for its view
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

function exploreStep(dt) {
  const k = 1 - Math.exp(-dt * 5);
  const tg = { globe_wdeg: X.color === 'deg' ? 1 : 0, globe_wbtw: X.color === 'btw' ? 1 : 0, globe_wcomm: X.color === 'comm' ? 1 : 0,
    globe_degh: X.pillars === 'deg' ? 1 : 0, globe_btwh: X.pillars === 'btw' ? 1 : 0,
    globe_route_a: X.routes * (X.path && X.tab === 'path' ? 0.3 : 1), globe_focus: X.path && X.tab === 'path' ? 1 : 0,
    globe_rnd: 0, globe_tgt: 0 };
  for (const n in tg) XS[n] = Math.abs(tg[n] - XS[n]) < 1e-6 ? tg[n] : XS[n] + (tg[n] - XS[n]) * k;   // (snapped at the end: pickMemo's key)
  if (X.path) XS.globe_path = Math.min(X.path.length - 1, XS.globe_path + dt * 1.4);
  XS.globe_selp = Math.min(1, XS.globe_selp + dt * 0.7);
  // what the panes pick, as the set's own params (they never ease)
  XS.globe_a = 1; XS.globe_x = 1; XS.globe_iso = X.iso; XS.globe_sel = X.sel;
  return XS;
}
function attachSuggest(input, list, onPick) {
  let items = [], hi = -1;
  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };
  const render = () => {
    const q = input.value;
    items = /\s(to|-|–|>)\s/i.test(q) ? [] : matches(q, 8);
    if (!items.length) { close(); return; }
    list.innerHTML = items.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === hi}"><b>${esc(NET.code[i])}</b><span>${esc(NET.city[i])}, ${esc(NET.country[i])}</span><em>${NET.deg[i]} routes</em></li>`).join('');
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
    const s = findAirport(parts[0]), t = findAirport(parts[1]);
    showTab('path');
    $('#pf').value = s >= 0 ? NET.code[s] : parts[0]; $('#pt').value = t >= 0 ? NET.code[t] : parts[1];
    runPath(s, t);
  } else {
    const i = findAirport(q);
    if (i >= 0) { showTab('airport'); selectAirport(i); } else renderAirport(-2, q);
  }
}
// ------------------------------------------------------------------ panes --
function buildExplore() {
  const tabs = TABS;
  $('#explore').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Search an airport, or type AMS to SYD" autocomplete="off" spellcheck="false" aria-label="Search airports or a route" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>
    <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" type="button" data-tab="${k}" aria-selected="${k === 'airport'}">${n}</button>`).join('')}</div>
    ${tabs.map(([k]) => `<div class="pane${k === 'airport' ? ' on' : ''}" id="pane-${k}" role="tabpanel"></div>`).join('')}`;
  attachSuggest($('#q'), $('#qs'), (i, text) => {
    if (i !== null && i !== undefined) { $('#q').value = NET.code[i]; showTab('airport'); selectAirport(i); } else runQuery(text);
  });
  document.querySelectorAll('#explore .tabs button').forEach(b => b.addEventListener('click', () => pickTab(b.dataset.tab)));
  $('#pane-path').innerHTML = `
    <h3>Shortest paths</h3><p class="sub">Fewest flights between any two airports. Closed airports are avoided.</p>
    <div class="row"><div class="field"><label for="pf">From</label><input id="pf" autocomplete="off" spellcheck="false"><ul class="sugg" id="pfs"></ul></div>
    <div class="field"><label for="pt">To</label><input id="pt" autocomplete="off" spellcheck="false"><ul class="sugg" id="pts"></ul></div></div>
    <div class="actions"><button class="btn primary" type="button" id="pgo">Find shortest path</button>
    <button class="btn" type="button" data-pre="USH IKS">Ushuaia to Tiksi</button><button class="btn" type="button" data-pre="YZG YPO">Most remote pair</button>
    <button class="btn" type="button" id="prand">Random pair</button></div><div id="presult"></div>`;
  const pickField = id => (i, text) => { const v = i !== null && i !== undefined ? i : findAirport(text); if (v >= 0) $(id).value = NET.code[v]; };
  attachSuggest($('#pf'), $('#pfs'), pickField('#pf'));
  attachSuggest($('#pt'), $('#pts'), pickField('#pt'));
  $('#pgo').addEventListener('click', () => runPath(findAirport($('#pf').value), findAirport($('#pt').value)));
  $('#pane-path').querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    const [s, t] = b.dataset.pre.split(' ');
    $('#pf').value = s; $('#pt').value = t; runPath(A(s), A(t));
  }));
  $('#prand').addEventListener('click', () => {
    const r = Math.random, s = Math.floor(r() * NET.N), t = Math.floor(r() * NET.N);
    $('#pf').value = NET.code[s]; $('#pt').value = NET.code[t]; runPath(s, t);
  });
  renderAirport(-1); renderHubs(); renderCommunities(); renderClosures(); renderPathResult();

  // view controls in the bottom bar
  const seg = (name, opts) => `<div class="seg" data-ctl="${name}" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${X[name] === v}">${n}</button>`).join('')}</div>`;
  $('#viewctl').innerHTML = `
    <div class="grp"><span>Color</span>${seg('color', [['plain', 'Plain'], ['deg', 'Routes'], ['btw', 'Betweenness'], ['comm', 'Community']])}</div>
    <div class="grp"><span>Pillars</span>${seg('pillars', [['off', 'Off'], ['deg', 'Routes'], ['btw', 'Betweenness']])}</div>
    <div class="grp opt"><span>Route lines</span><input type="range" id="rta" min="0" max="1.6" step="0.05" value="${X.routes}" aria-label="Route line brightness"></div>`;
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
  if (k === 'hubs' && X.pillars === 'off') { setView('pillars', X.hubsBy); setView('color', X.hubsBy); }
  if (k === 'communities') setView('color', 'comm');
  if (k === 'closures') { renderClosures(true); if (X.color === 'comm') setView('color', 'plain'); }
  if (k !== 'communities' && X.iso >= 0) { X.iso = -1; renderCommunities(); }
  updateExtraLabels();
}
function renderAirport(i, q) {
  const pane = $('#pane-airport');
  if (i < 0) {
    pane.innerHTML = `${i === -2 ? `<p class="empty">No airport matches “${esc(q)}”. Try a three-letter code like LHR, or a city name.</p>` : '<p class="empty">Search above, or click any airport on the globe, to see its routes, rank and reach.</p>'}
      <div class="quick">${['AMS', 'ATL', 'ANC', 'DXB', 'SYD', 'USH'].map(c => `<button type="button" data-c="${c}">${c} ${esc(NET.city[A(c)])}</button>`).join('')}</div>`;
    pane.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => selectAirport(A(b.dataset.c))));
    return;
  }
  const { code, name, city, country, deg, btw, comm } = NET;
  const { dist, order, n } = bfs(i, anyRemoved() ? removed : null);
  let sum = 0, far = i;
  for (let q2 = 1; q2 < n; q2++) { const v = order[q2]; sum += dist[v]; if (dist[v] > dist[far] || (dist[v] === dist[far] && deg[v] > deg[far])) far = v; }
  const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).sort((a, b) => deg[b] - deg[a]);
  const closed = removed[i];
  pane.innerHTML = `<h3>${esc(code[i])} ${esc(name[i])}</h3><p class="sub">${esc(city[i])}, ${esc(country[i])}</p>
    <dl class="stats">
      <dt>Routes</dt><dd>${deg[i]}<small>degree, rank ${fmt(NET.degRank[i])} of ${fmt(NET.N)}</small></dd>
      <dt>Betweenness</dt><dd>${(btw[i] * 100).toFixed(2)}%<small>of shortest paths between other airports pass through, rank ${fmt(NET.btwRank[i])}</small></dd>
      <dt>Community</dt><dd><span class="sw" style="display:inline-block;vertical-align:-1px;margin-right:6px;background:${commColor(comm[i])}"></span>${COMM_NAMES[comm[i]]}</dd>
      <dt>Reach</dt><dd>${closed ? 'Closed' : n > 1 ? `${(sum / (n - 1)).toFixed(2)} flights on average to ${fmt(n - 1)} airports<small>farthest: ${dist[far]} flights, to ${esc(code[far])} ${esc(city[far])}</small>` : 'No connections'}</dd>
    </dl>
    <div class="actions"><button class="btn" type="button" id="aPath">Find a path from here</button>
    <button class="btn" type="button" id="aClose">${closed && X.manual.has(i) ? 'Reopen this airport' : 'Close this airport'}</button></div>
    <p class="caption">Direct flights to ${deg[i]} airports, biggest first</p>
    <div class="chips">${nb.slice(0, 48).map(j => `<button type="button" data-i="${j}" title="${esc(city[j])}">${esc(code[j])}</button>`).join('')}${nb.length > 48 ? `<span class="caption">and ${nb.length - 48} more</span>` : ''}</div>`;
  pane.querySelector('.chips').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) selectAirport(+b.dataset.i); });
  $('#aPath').addEventListener('click', () => { $('#pf').value = code[i]; $('#pt').value = ''; showTab('path'); $('#pt').focus(); });
  $('#aClose').addEventListener('click', () => {
    if (X.manual.has(i)) X.manual.delete(i); else X.manual.add(i);
    updateClosures(); renderAirport(i);
  });
}
function selectAirport(i, fly = true) {
  X.sel = i;
  if (i >= 0) {
    if (fly) sfxAct('pick', null, i);   // (sound effects: an airport picked)
    const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).filter(j => !removed[j] && !removed[i]);
    setHighlight('sel', nb.map(j => [i, j]), [0.30, 0.88, 1.0], { radius: 0.0015, spread: 0.5, seed: i + 1 });
    XS.globe_selp = 0;
    if (fly) flyTo(NET.lat[i], NET.lon[i], Math.min(Math.max(orbit.cur[2] - 1, 1.6), 2.6));   // (flyTo takes the height above the surface; orbit.cur[2] is from the middle)
    if (fly && X.tab !== 'airport' && X.tab !== 'path') showTab('airport');
  } else setHighlight('sel', null);
  renderAirport(i);
  if (X.tab === 'hubs') renderHubs();
  updateExtraLabels();
}
function runPath(s, t) {
  const before = X.path ? X.path.join() : '';
  X.pathErr = null;
  if (s < 0 || t < 0) X.pathErr = 'Pick two airports from the suggestions, for example AMS and SYD.';
  else if (s === t) X.pathErr = 'Pick two different airports.';
  const res = X.pathErr ? null : bestPath(s, t, anyRemoved() ? removed : null);
  if (!X.pathErr && !res) X.pathErr = removed[s] || removed[t] ? 'One of these airports is closed. Reopen it in Closures.' : 'No route connects these airports' + (anyRemoved() ? ' with the current closures.' : '.');
  X.path = res ? res.path : null; X.count = res ? res.count : 0; X.pathEnds = [s, t];
  XS.globe_path = 0;
  if (APP.mode === 'explore') setPathAttribute(X.path); // the story shows its own (enterExplore sets this one)
  setHighlight('xpath', X.path ? X.path.slice(0, -1).map((p, k) => [p, X.path[k + 1]]) : null, PATH_COL,
    { radius: 0.0026, hops: X.path ? X.path.slice(0, -1).map((_, k) => k + 1) : null });
  renderPathResult(); updateExtraLabels();
  // (sound effects: a new route found: its flights one after another, a tone higher each, then a chime at its end)
  if (X.path && X.path.join() !== before) {
    const L = X.path.length - 1;
    for (let k = 0; k < L; k++) sfxAct('step', null, X.path[k + 1], { delay: 0.14 * k, force: true, pitch: Math.pow(2, 2 * k / 12), gain: 0.6 });
    sfxAct('ping', null, X.path[L], { delay: 0.14 * L + 0.05 });
  }
  if (X.path) {
    const c = [0, 0, 0];
    X.path.forEach(i => { for (let k = 0; k < 3; k++) c[k] += NET.P[3 * i + k]; });
    const n = Math.hypot(...c) || 1, u = c.map(x => x / n);
    let spread = 0;
    X.path.forEach(i => { spread = Math.max(spread, Math.acos(clamp(u[0] * NET.P[3 * i] + u[1] * NET.P[3 * i + 1] + u[2] * NET.P[3 * i + 2], -1, 1))); });
    flyTo(Math.asin(clamp(u[1], -1, 1)) / D2R, Math.atan2(-u[2], u[0]) / D2R, clamp(0.9 + 3.2 * Math.sin(Math.min(spread, 1.5)), 1.4, 3.6));
  }
}
function renderPathResult() {
  const el = $('#presult');
  if (!el) return;
  if (X.pathErr) { el.innerHTML = `<p class="empty">${esc(X.pathErr)}</p>`; return; }
  if (!X.path) { el.innerHTML = '<p class="empty">Choose two airports, or try one of the examples.</p>'; return; }
  const p = X.path, L = p.length - 1, { code, city } = NET;
  const direct = km(p[0], p[L]), flown = p.slice(0, -1).reduce((s, a, k) => s + km(a, p[k + 1]), 0);
  el.innerHTML = `<div class="result violet">${L} ${L === 1 ? 'flight' : 'flights'}</div>
    <p class="sub">${esc(city[p[0]])} and ${esc(city[p[L]])} are ${fmt(direct)} km apart; this routing flies ${fmt(flown)} km.
    ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short routes.` : 'It is the only route this short.'}</p>
    <ol class="hops violet">${p.slice(0, -1).map((a, k) => `<li><div><b>${esc(code[a])}</b> to <b>${esc(code[p[k + 1]])}</b><br><span>${esc(city[a])} to ${esc(city[p[k + 1]])}</span></div><span>${fmt(km(a, p[k + 1]))} km</span></li>`).join('')}</ol>`;
}
function degBarsHTML(hl) {
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]];
  const counts = bins.map(([lo, hi]) => Array.from(NET.deg).filter(d => d >= lo && d <= hi).length), mx = Math.max(...counts);
  return `<div class="bars">${bins.map(([lo, hi], k) => `<div class="bar${hl >= lo && hl <= hi ? ' hl' : ''}"><span class="v">${fmt(counts[k])}</span>
    <div class="fill" style="height:${(100 * counts[k] / mx).toFixed(1)}%;background:${hl >= lo && hl <= hi ? 'var(--cyan)' : 'var(--amber)'};opacity:${hl >= lo && hl <= hi ? 1 : 0.75}"></div>
    <span class="k">${lo === hi ? lo : k === 8 ? lo + '+' : lo + '–' + hi}</span></div>`).join('')}</div>`;
}
function renderHubs() {
  const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
  const top = NET.degOrd.slice(0, 32).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
  $('#pane-hubs').innerHTML = `<h3>Hubs</h3>
    <p class="sub">The 32 biggest airports (1% of all) hold ${Math.round(top * 100)}% of all route ends.</p>
    <div class="seg" role="group" aria-label="Rank by" style="margin-bottom:12px"><button type="button" data-by="deg" aria-pressed="${by === 'deg'}">Most routes</button><button type="button" data-by="btw" aria-pressed="${by === 'btw'}">Highest betweenness</button></div>
    <ol class="rank">${ord.slice(0, 15).map((i, k) => `<li data-i="${i}"><i>${k + 1}</i><b>${esc(code[i])}</b><span>${esc(city[i])}</span><em>${by === 'deg' ? deg[i] : (btw[i] * 100).toFixed(2) + '%'}</em></li>`).join('')}</ol>
    <p class="caption" style="margin-top:18px">Airports by number of routes${X.sel >= 0 ? `, with ${esc(code[X.sel])} marked` : ''}</p>${degBarsHTML(X.sel >= 0 ? deg[X.sel] : -1)}`;
  $('#pane-hubs').querySelectorAll('[data-by]').forEach(b => b.addEventListener('click', () => {
    X.hubsBy = b.dataset.by; setView('pillars', X.hubsBy); setView('color', X.hubsBy); renderHubs();
  }));
  $('#pane-hubs').querySelector('.rank').addEventListener('click', ev => { const li = ev.target.closest('[data-i]'); if (li) { selectAirport(+li.dataset.i); showTab('hubs'); } });
}
function renderCommunities() {
  if (!X.commStats) {
    const s = COMM_NAMES.map(() => ({ n: 0, inside: 0, touch: 0, hubs: [] }));
    for (let i = 0; i < NET.N; i++) s[NET.comm[i]].n++;
    for (let e = 0; e < NET.E; e++) {
      const a = NET.comm[NET.eu[e]], b = NET.comm[NET.ev[e]];
      s[a].touch++; if (a !== b) s[b].touch++; else s[a].inside++;
    }
    NET.degOrd.forEach(i => { const h = s[NET.comm[i]].hubs; if (h.length < 3) h.push(NET.code[i]); });
    X.commStats = s;
  }
  const s = X.commStats;
  $('#pane-communities').innerHTML = `<h3>Communities</h3>
    <p class="sub">Louvain found ${STATS.nComm} communities (modularity ${STATS.q.toFixed(2)}). Select one to isolate it on the globe.</p>
    <ul class="legend comm">${COMM_NAMES.map((n, k) => `<li data-c="${k}" tabindex="0" role="button" aria-pressed="${X.iso === k}"><span class="sw" style="background:${commColor(k)}"></span>${k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n}<em>${fmt(s[k].n)} airports</em>
      <small>${k === 9 ? 'Grouped together here' : `Hubs ${s[k].hubs.join(', ')}. ${Math.round(100 * s[k].inside / s[k].touch)}% of its routes stay inside.`}</small></li>`).join('')}</ul>`;
  const toggle = li => { const k = +li.dataset.c; X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); setView('color', 'comm'); renderCommunities(); };
  $('#pane-communities').querySelectorAll('[data-c]').forEach(li => {
    li.addEventListener('click', () => toggle(li));
    li.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(li); } });
  });
}
function curveData() {
  if (X.curve) return X.curve;
  const ks = [], tgt = [], deg = [], rnd = [];
  const perms = [PERM, permutation(11), permutation(12), permutation(13)];
  for (let k = 0; k <= 300; k += 10) {
    const m = new Uint8Array(NET.N), m2 = new Uint8Array(NET.N);
    for (let j = 0; j < k; j++) { m[NET.btwOrd[j]] = 1; m2[NET.degOrd[j]] = 1; }
    let r = 0;
    for (const p of perms) { const m3 = new Uint8Array(NET.N); for (let j = 0; j < k; j++) m3[p[j]] = 1; r += connectivity(m3).pairs; }
    ks.push(k); tgt.push(connectivity(m).pairs); deg.push(connectivity(m2).pairs); rnd.push(r / perms.length);
  }
  return (X.curve = { ks, tgt, deg, rnd });
}
function renderClosures(withCurve) {
  const pane = $('#pane-closures');
  if (!pane.dataset.built) {
    pane.dataset.built = 1;
    pane.innerHTML = `<h3>Closures</h3><p class="sub">Close airports and see how much of the network still hangs together.</p>
      <div class="seg" role="group" aria-label="Which airports close first" style="margin-bottom:14px">
        <button type="button" data-m="btw" aria-pressed="true">Most central first</button><button type="button" data-m="deg" aria-pressed="false">Most routes first</button><button type="button" data-m="rnd" aria-pressed="false">Random</button></div>
      <label for="kslider" class="caption" style="display:block">Airports closed: <b id="kval">0</b></label>
      <input type="range" id="kslider" min="0" max="300" step="1" value="0">
      <div class="result" id="cres"></div><p class="sub">of airport pairs can still reach each other</p>
      <dl class="stats"><dt>Largest group</dt><dd id="clcc"></dd><dt>Routes lost</dt><dd id="clost"></dd></dl>
      <svg class="curve" id="curve" viewBox="0 0 300 150" preserveAspectRatio="none" role="img" aria-label="Connected pairs as airports close"></svg>
      <p class="caption"><span class="red">Most central first</span>, <span class="amber">most routes first</span> and <span class="green">random</span>, up to 300 closures.</p>
      <p class="caption">Closed by hand:</p><div class="closed" id="manual"></div>
      <div class="actions"><button class="btn" type="button" id="reopen">Reopen all airports</button></div>`;
    pane.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      X.closeMode = b.dataset.m; pane.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); updateClosures();
    }));
    $('#kslider').addEventListener('input', ev => { X.closeK = +ev.target.value; updateClosures(); });
    $('#reopen').addEventListener('click', () => { X.closeK = 0; X.manual.clear(); $('#kslider').value = 0; updateClosures(); });
    $('#manual').addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) { X.manual.delete(+b.dataset.i); updateClosures(); } });
  }
  const r = connectivity(removed);
  $('#kval').textContent = X.closeK + (X.manual.size ? ` plus ${X.manual.size} by hand` : '');
  $('#cres').textContent = (r.pairs * 100).toFixed(1) + '%';
  $('#cres').className = 'result ' + (r.pairs > 0.9 ? 'green' : r.pairs > 0.7 ? 'amber' : 'red');
  $('#clcc').innerHTML = `${(r.lcc * 100).toFixed(1)}%<small>of airports in one connected piece</small>`;
  $('#clost').innerHTML = `${fmt(r.lost)}<small>of ${fmt(NET.E)}</small>`;
  $('#manual').innerHTML = X.manual.size ? Array.from(X.manual).map(i => `<button type="button" data-i="${i}" aria-label="Reopen ${esc(NET.code[i])}">${esc(NET.code[i])} ✕</button>`).join('') : '<span class="caption">none yet. Use Close this airport on any airport.</span>';
  if (withCurve || X.curve) {
    const cd = curveData(), y = v => (150 - v * 140).toFixed(1), xk = k => (k / 300 * 300).toFixed(1);
    const line = (arr, col) => `<polyline fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" points="${cd.ks.map((k, j) => xk(k) + ',' + y(arr[j])).join(' ')}"/>`;
    const k = Math.min(300, X.closeK);
    $('#curve').innerHTML = `<line x1="0" x2="300" y1="${y(0.5)}" y2="${y(0.5)}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>
      ${line(cd.rnd, 'var(--green)')}${line(cd.deg, 'var(--amber)')}${line(cd.tgt, 'var(--red)')}
      <line x1="${xk(k)}" x2="${xk(k)}" y1="0" y2="150" stroke="var(--ink)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`;
  }
}
function updateClosures() {
  const n0 = removed.reduce((n, x) => n + x, 0);
  removed = new Uint8Array(NET.N);
  const ord = X.closeMode === 'btw' ? NET.btwOrd : X.closeMode === 'deg' ? NET.degOrd : PERM;
  for (let k = 0; k < X.closeK; k++) removed[ord[k]] = 1;
  X.manual.forEach(i => { removed[i] = 1; });
  // (sound effects: airports closing, or opening again)
  const n1 = removed.reduce((n, x) => n + x, 0);
  if (n1 > n0) sfxAct('knock'); else if (n1 < n0) sfxAct('rise', null, null, { dur: 1 });
  if (APP.mode === 'explore') setClosedAttributes(removed); // the story shows none (enterExplore sets these)
  renderClosures();
  if (X.sel >= 0) selectAirport(X.sel, false);
  if (X.path || X.pathErr) runPath(X.pathEnds[0], X.pathEnds[1]);
}
// shared rooms: what everyone at the station sees alike in explore mode (the tab, the view controls, the pick, the
// path, the closures, the community shown), by code; the camera, the headset's keyboard and which path end it
// fills next are each person's own. apply works in story mode too: it sets what explore mode will show.
const codeOf = i => (i >= 0 ? NET.code[i] : null);
const codeIndex = c => (typeof c === 'string' && NET.index.has(c) ? NET.index.get(c) : -1);
// shared rooms: the globe's view in a headset at a station (explore mode), which turns and sizes it in the room:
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
  const c = orbit.cur, to = toView(v).concat([v[3], v[4]]);
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  if (now) { orbit.cur = to; orbit.to = null; return; }   // someone else turning it: there at once (shared.js smooths it)
  Object.assign(orbit, { from: c.slice(), to, t0: performance.now(), fast: true });   // a short glide there
}
function collabState() {
  return { tab: X.tab, color: X.color, pillars: X.pillars, routes: Math.round(X.routes * 20) / 20, hubsBy: X.hubsBy, iso: X.iso,
    closeMode: X.closeMode, closeK: X.closeK, closed: [...X.manual].map(codeOf), sel: codeOf(X.sel),
    path: X.path || X.pathErr ? X.pathEnds.map(codeOf) : null };
}
function collabApply(v) {
  if (!v || typeof v !== 'object') return;
  // the closures first: the pick and the path are worked out with them
  const mode = ['btw', 'deg', 'rnd'].includes(v.closeMode) ? v.closeMode : X.closeMode;
  const k = Number.isInteger(v.closeK) ? clamp(v.closeK, 0, +$('#kslider').max) : X.closeK;
  const man = Array.isArray(v.closed) ? [...new Set(v.closed.map(codeIndex).filter(i => i >= 0))] : [...X.manual];
  if (mode !== X.closeMode || k !== X.closeK || man.join() !== [...X.manual].join()) {
    X.closeMode = mode; X.closeK = k; $('#kslider').value = k;
    document.querySelectorAll('#pane-closures [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    X.manual.clear(); man.forEach(i => X.manual.add(i));
    updateClosures();
  }
  if (v.sel === null || codeIndex(v.sel) >= 0) { const i = codeIndex(v.sel); if (i !== X.sel) selectAirport(i); }
  const p = Array.isArray(v.path) && v.path.length === 2 ? v.path.map(codeIndex) : null, cur = X.path || X.pathErr ? X.pathEnds : null;
  if (p ? !cur || p[0] !== cur[0] || p[1] !== cur[1] : cur && v.path === null) {
    if (!p) xrClearPath();
    else {
      XR.pf = p[0]; XR.pt = p[1]; XR.pick = 'to';
      $('#pf').value = codeOf(p[0]) || ''; $('#pt').value = codeOf(p[1]) || '';
      runPath(p[0], p[1]);
    }
  }
  if (TABS.some(t => t[0] === v.tab) && v.tab !== X.tab) showTab(v.tab);
  if ((v.hubsBy === 'deg' || v.hubsBy === 'btw') && v.hubsBy !== X.hubsBy) { X.hubsBy = v.hubsBy; renderHubs(); }
  // after the tab: showing a tab sets the colour and pillars it needs
  if (['plain', 'deg', 'btw', 'comm'].includes(v.color) && v.color !== X.color) setView('color', v.color);
  if (['off', 'deg', 'btw'].includes(v.pillars) && v.pillars !== X.pillars) setView('pillars', v.pillars);
  if (Number.isFinite(v.routes)) {
    const r = clamp(Math.round(v.routes * 20) / 20, 0, 1.6);
    if (r !== Math.round(X.routes * 20) / 20) { X.routes = r; $('#rta').value = r; }
  }
  if (Number.isInteger(v.iso) && v.iso >= -1 && v.iso < COMM_NAMES.length && v.iso !== X.iso) { X.iso = v.iso; renderCommunities(); }
}
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); });
  LBL.extra = [];
  const add = (i, html, cls) => {
    const el = labelEl(html, cls), b = el.querySelector('b'), bold = b ? b.textContent : '', p = [0, 0, 0];   // (p: its place, kept)
    LBL.extra.push({ kind: 'extra', el, set: 'globe', i, h: 'deg', at: () => GL.sets.globe.top(i, 'deg', 0.004, p), o: -1, txt: [bold, el.textContent.slice(bold.length).trim(), cls] });
  };
  const { code, city, deg, btw } = NET;
  if (X.pillars !== 'off') (X.pillars === 'deg' ? NET.degOrd : NET.btwOrd).slice(0, 8).forEach(i => {
    if (i !== X.sel) add(i, `<b>${code[i]}</b>${X.pillars === 'deg' ? deg[i] : '#' + NET.btwRank[i]}`, X.pillars === 'deg' ? 'amb' : 'grn');
  });
  if (X.path && X.tab === 'path') X.path.forEach(i => add(i, `<b>${code[i]}</b>${esc(city[i])}`, 'vio'));
  if (X.sel >= 0 && !(X.path && X.tab === 'path' && X.path.includes(X.sel))) add(X.sel, `<b>${code[X.sel]}</b>${esc(city[X.sel])}`, 'cyn');
}
// a tab picked by hand (the headset's keyboard closes)
function pickTab(k) { XR.kbd.open = false; showTab(k); }

// ------------------------------------------------------- globe interaction --
const M4 = new THREE.Matrix4();
function pickAirport(mx, my) {
  const cam = GL.camera, e = M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const { P } = NET, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, w = window.innerWidth, h = window.innerHeight;
  let best = -1, bd = 196;
  for (let i = 0; i < NET.N; i++) {
    const r = 1 + LIFT + AM.GL.attr.aHDeg[i] * XS.globe_degh + AM.GL.attr.aHBtw[i] * XS.globe_btwh;
    const x = P[3 * i] * r, y = P[3 * i + 1] * r, z = P[3 * i + 2] * r;
    if (P[3 * i] * cx + P[3 * i + 1] * cy + P[3 * i + 2] * cz < 1.0) continue;
    const W = e[3] * x + e[7] * y + e[11] * z + e[15];
    const sx = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / W * 0.5 + 0.5) * w, sy = (-(e[1] * x + e[5] * y + e[9] * z + e[13]) / W * 0.5 + 0.5) * h;
    const d2 = (sx - mx) ** 2 + (sy - my) ** 2 - 6 * Math.sqrt(NET.deg[i] / NET.maxDeg) * 14;
    if (d2 < bd) { bd = d2; best = i; }
  }
  return best;
}
// fly the explore camera to look at [lat, lon] from dist above the globe's surface (tilt and heading 0)
function flyTo(lat, lon, dist) {
  const c = orbit.cur, to = toView([clamp(lat * 0.85, -70, 75), lon, dist]).concat([0, 0]);
  orbit.from = c.slice();
  to[0] += 360 * Math.round((c[0] - to[0]) / 360);
  orbit.to = to;
  orbit.t0 = performance.now(); orbit.fast = false;
}
// (the distance above the surface eases on a log scale, the rest evenly)
function orbitStep(now) {
  if (!orbit.to) return;
  const x = smooth((now - orbit.t0) / ((orbit.fast ? 0.25 : orbit.dur) * 1000)), f = orbit.from, t = orbit.to;   // fast: a view from the room
  orbit.cur = f.map((v, k) => (k === 2 ? 1 + Math.exp(Math.log(Math.max(v - 1, 1e-3)) + (Math.log(Math.max(t[k] - 1, 1e-3)) - Math.log(Math.max(v - 1, 1e-3))) * x) : v + ((t[k] || 0) - v) * x));
  if (x >= 1) { orbit.to = null; orbit.fast = false; }
}
// the explore camera's distance above the globe's surface, times f (within 0.35 and 5, as the hand-written story's)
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
    const i = pickAirport(ev.clientX, ev.clientY);
    cv.style.cursor = i >= 0 ? 'pointer' : 'grab';
    if (i >= 0) {
      tip.innerHTML = `<b>${esc(NET.code[i])}</b>${esc(NET.city[i])}, ${NET.deg[i]} routes`;
      tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`;
      tip.style.opacity = 1;
    } else tip.style.opacity = 0;
  });
  const end = ev => {
    pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = 0;
    if (APP.mode === 'explore' && down && !down.moved && ev.type === 'pointerup') {
      const i = pickAirport(ev.clientX, ev.clientY);
      if (i >= 0) { $('#q').value = NET.code[i]; selectAirport(i); }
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
// ---------------------------------------------------------- the headset --
// What a ray points at (pickWith: a THREE.Raycaster in world coordinates): an airport, as { i }, or null; where it is in
// the set's frame, on top of its pillar (pickPos); its tip (pickText); and a press on it (choosePick: in the Paths tab it
// fills the highlighted end, From then To; elsewhere it picks the airport)
function pickWith(rc) {
  if (APP.mode !== 'explore') return null;
  const i = GL.sets.globe.pick(rc);
  return i >= 0 ? { i } : null;
}
const _pickP = [0, 0, 0], pickPos = p => (p ? GL.sets.globe.top(p.i, 'deg', 0, _pickP) : null);   // (one kept array: read at once)
const pickText = p => [NET.code[p.i], `${NET.city[p.i]}, ${NET.deg[p.i]} routes`];
function choosePick(p) {
  if (!p || APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (X.tab === 'path') { xrSetPathEnd(p.i); return; }
  $('#q').value = NET.code[p.i];
  selectAirport(p.i);
}
// what a pick reads besides the ray: the pillars' heights (pickMemo)
function pickSig(out) { out.push(XS.globe_degh, XS.globe_btwh); }
// in the Paths tab, globe clicks fill the highlighted end (From, then To)
function xrSetPathEnd(i) {
  if (XR.pick === 'to') { XR.pt = i; $('#pt').value = NET.code[i]; }
  else { XR.pf = i; $('#pf').value = NET.code[i]; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runPath(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = NET.code[s]; $('#pt').value = NET.code[t];
  runPath(s, t);
}
function xrClearPath() {
  X.path = null; X.pathErr = null; X.count = 0;
  if (APP.mode === 'explore') setPathAttribute(null);
  setHighlight('xpath', null);
  renderPathResult(); updateExtraLabels();
}
function xrPickSuggestion(i) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (X.tab === 'path') xrSetPathEnd(i);
  else { $('#q').value = NET.code[i]; showTab('airport'); selectAirport(i); }
}
function xrSetK(k) {
  k = clamp(Math.round(k), 0, 300);
  if (k === X.closeK) return;
  X.closeK = k; $('#kslider').value = k;
  updateClosures();
}
function airportInfo(i) {
  const k = i + '|' + X.closeK + X.closeMode + [...X.manual].join(',');
  if (XR.aiKey === k) return XR.ai;
  const { deg } = NET, { dist, order, n } = bfs(i, anyRemoved() ? removed : null);
  let sum = 0, far = i;
  for (let q = 1; q < n; q++) { const v = order[q]; sum += dist[v]; if (dist[v] > dist[far] || (dist[v] === dist[far] && deg[v] > deg[far])) far = v; }
  const nb = Array.from(NET.adj.slice(NET.adjS[i], NET.adjS[i + 1])).sort((a, b) => deg[b] - deg[a]);
  XR.aiKey = k; XR.ai = { n, sum, far, farD: dist[far], nb };
  return XR.ai;
}
function closureInfo() {
  const k = X.closeK + X.closeMode + [...X.manual].join(',');
  if (XR.ccKey !== k) { XR.ccKey = k; XR.cc = connectivity(removed); }
  return XR.cc;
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
// the Paths tab's two ends picked on the globe (pf, pt; pick: the one the next press fills), an airport's reach and the
// network's connectedness, worked out once for the panes while the closures stay as they are (aiKey, ai; ccKey, cc)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null, ccKey: '', cc: null });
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
  // (explore mode's view no nearer than a story's XR_MIN_PLACE where it names one: a view shared from a page may come
  // closer than the headset's own zoom; only the placing, the view and what it publishes stay as they are)
  const d = Math.max(v[2], typeof XR_MIN_PLACE === 'number' && typeof orbit !== 'undefined' && v === orbit.cur ? XR_MIN_PLACE : 0.05);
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
  // thumbstick: spin and zoom the globe, out to XR_MAX_D from its middle where a story names one, else 40 (not while the
  // sticks move you: the shell's, xrWalking; nor the right stick while
  // a spaceship flies: that controller is the ship's, HOST.ships; nor while a controller carries the scene or the panel:
  // the sticks steer that, carry)
  const gp = c.src.gamepad;
  if (gp) {
    const ga = gp.axes, ax = ga.length >= 4 ? ga[2] : 0, ay = ga.length >= 4 ? ga[3] : 0;   // (the axes read once)
    if (APP.mode === 'explore' && !c.press && !c.grab && !xrWalking() && !(HOST.ships && HOST.ships.claims(c.src)) && xrSticks() && !XR.ctrls.some(stkCarry)) {
      if (Math.abs(ay) > 0.2) { orbit.to = null; orbit.cur[2] = clamp(orbit.cur[2] * Math.exp(ay * dt * 1.5), xrMinD(), typeof XR_MAX_D === 'number' ? XR_MAX_D : 40); }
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
// how close the thumbstick brings the globe (the engine's xrPoint): 0.9 above its surface, as the hand-written story's
const xrMinD = () => 1.9;
// and how far: 5 above its surface, as the hand-written story's thumbstick (the engine's default, 40 from the middle, is far
// beyond it)
const XR_MAX_D = 6;
// explore mode's view placed no nearer than the thumbstick brings it (a view shared from a page may be closer: the
// globe would come to your face), and a drag turning east-west over cos(latitude), as the hand-written story's
const XR_MIN_PLACE = 1.9, XR_DRAG_LAT = true;
// the footer's Zoom: the distance above the surface times f, within 0.9 and 5 (the hand-written story's)
function xrZoom(f) {
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = c.slice(); orbit.to[2] = 1 + clamp((c[2] - 1) * f, 0.9, 5);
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
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker
function xrOnEnter() {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.globe.hlScale(1.4);
}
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
// the session is over: the tubes as thin as the page has them
function xrOnEnd() { GL.sets.globe.hlScale(1); }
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

// the title arc magenta in a headset, as the hand-written story drew it (the shared VC has the shortest paths' violet)
const XR_ARC_COL = 'magenta';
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
// the story's own part of the main panel's signature (sigMain): the path's flights as they are counted, the share of
// pairs still connected as airports close
const sigMainS = () => (curCh && curCh.key === 'paths' ? $('#flights').textContent : curCh && curCh.key === 'robustness' ? $('#robPct').textContent + $('#robPct').className : '');
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes)
function sigMainX() {
  return ['x', audioLabel(), xrSig(), X.tab, X.sel, X.path ? X.path.join(',') : '', X.pathErr || '', X.color, X.pillars, X.iso, X.closeMode,
    X.closeK, [...X.manual].join(','), X.hubsBy, XR.kbd.open, XR.kbd.q, XR.pf, XR.pt, XR.pick, X.curve ? 1 : 0].join('|');
}
// the station's story (slideshow, sound effects, shared rooms) and the panel's title (the story's name as its page shows it)
const XR_HERE = KEY;
const XR_TITLE = (pkgMeta() || {}).brand || 'Network theory';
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
// under the story: what the trigger and the grip do (the globe, in the hand-written story's words)
const xrHint = () => (HOST.anchor.on ? 'Trigger (or pinch): use buttons. Anchored: to move things, use Place again in the menu.' : 'Trigger (or pinch): use buttons. Grip: carry the globe. Sticks: size and ' + (XR.free ? 'tilt' : 'spin') + ', push and spin; trigger swaps them.');   // (the sticks while it is carried: carry, v270)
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
// in the place of the Airport and Paths panes while it is open
function drawTabPane(ctx, P, x, y, W, bottom) {
  y += 4;
  if (XR.kbd.open && (X.tab === 'airport' || X.tab === 'path')) return drawKeyboard(ctx, P, x, y, W);
  if (X.tab === 'airport') drawAirportPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'path') drawPathPane(ctx, P, x, y, W, bottom);
  else if (X.tab === 'hubs') drawHubsPane(ctx, P, x, y, W);
  else if (X.tab === 'communities') drawCommPane(ctx, P, x, y, W);
  else if (X.tab === 'closures') drawClosePane(ctx, P, x, y, W, bottom);
}
function searchField(ctx, P, x, y, W, text) {
  vButton(ctx, P, 'search', x, y, W, 66, '', () => { XR.kbd.open = true; XR.kbd.q = ''; }, { r: 10 });
  ctx.strokeStyle = VC.muted; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 32, y + 30, 11, 0, 7); ctx.moveTo(x + 40, y + 38); ctx.lineTo(x + 49, y + 47); ctx.stroke();
  ctx.font = vfont(25); ctx.fillStyle = VC.faint; ctx.fillText(text, x + 66, y + 20);
}
// buttons that wrap like the HTML chips, labelled by label(item); { h: rows' height, shown }
function chipFlow(ctx, P, items, x, y, W, maxY, label, fn, idp) {
  let cx = x, cy = y, shown = 0;
  ctx.font = vfont(23);
  for (const it of items) {
    const t = label(it), w = ctx.measureText(t).width + 26;
    if (cx + w > x + W) { cx = x; cy += 50; }
    if (cy + 42 > maxY) break;
    vButton(ctx, P, idp + it, cx, cy, w, 42, t, () => fn(it), { px: 23, r: 6 });
    cx += w + 8; shown++;
  }
  return { h: cy - y + 42, shown };
}
function drawAirportPane(ctx, P, x, y, W, bottom) {
  searchField(ctx, P, x, y, W, 'Search an airport or city');
  y += 92;
  const i = X.sel, { code, name, city, country, deg, btw, comm } = NET;
  if (i < 0) {
    y += textBlock(ctx, 'Point at any airport on the globe and pull the trigger (or pinch) to see its routes, rank and reach. Drag the globe to turn it, push the thumbstick to spin and zoom, hold the grip to move it (both grips: resize it).', x, y, W, 28, 41, VC.muted) + 22;
    chipFlow(ctx, P, ['AMS', 'ATL', 'ANC', 'DXB', 'SYD', 'USH'], x, y, W, bottom, c => `${c} ${NET.city[A(c)]}`, c => selectAirport(A(c)), 'quick:');
    return;
  }
  const info = airportInfo(i), closed = removed[i];
  y += textBlock(ctx, `${code[i]} ${name[i]}`, x, y, W, 38, 46, VC.ink, 700, 2) + 4;
  y += textBlock(ctx, `${city[i]}, ${country[i]}`, x, y, W, 25, 34, VC.muted, 400, 1) + 18;
  const row = (label, value, small, sw) => {
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(label, x, y + 3);
    let vx = x + 190;
    if (sw) { swatch(ctx, vx, y + 5, 22, sw); vx += 34; }
    const hv = textBlock(ctx, value, vx, y, W - (vx - x), 27, 36, VC.ink, 400, 2);
    const hs = small ? textBlock(ctx, small, x + 190, y + hv, W - 190, 21, 29, VC.muted, 400, 2) : 0;
    y += hv + hs + 14;
  };
  row('Routes', `${deg[i]}`, `degree, rank ${fmt(NET.degRank[i])} of ${fmt(NET.N)}`);
  row('Betweenness', `${(btw[i] * 100).toFixed(2)}%`, `of shortest paths between other airports pass through, rank ${fmt(NET.btwRank[i])}`);
  row('Community', COMM_NAMES[comm[i]], '', commColor(comm[i]));
  if (closed) row('Reach', 'Closed', '');
  else if (info.n > 1) row('Reach', `${(info.sum / (info.n - 1)).toFixed(2)} flights on average to ${fmt(info.n - 1)} airports`, `farthest: ${info.farD} flights, to ${code[info.far]} ${city[info.far]}`);
  else row('Reach', 'No connections', '');
  y += 4;
  vButton(ctx, P, 'apath', x, y, 330, 60, 'Find a path from here', () => {
    xrClearPath();
    XR.pf = i; XR.pt = -1; XR.pick = 'to';
    $('#pf').value = code[i]; $('#pt').value = '';
    showTab('path');
  });
  vButton(ctx, P, 'aclose', x + 342, y, 330, 60, closed && X.manual.has(i) ? 'Reopen this airport' : 'Close this airport', () => {
    if (X.manual.has(i)) X.manual.delete(i); else X.manual.add(i);
    updateClosures(); renderAirport(i);
  });
  y += 84;
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(`Direct flights to ${deg[i]} airports, biggest first`, x, y);
  y += 38;
  const r = chipFlow(ctx, P, info.nb, x, y, W, bottom - 34, j => code[j], j => selectAirport(j), 'nb:');
  if (r.shown < info.nb.length) { ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.fillText(`and ${info.nb.length - r.shown} more`, x, y + r.h + 8); }
}
function drawPathPane(ctx, P, x, y, W, bottom) {
  const { code, city } = NET;
  y += textBlock(ctx, 'Shortest paths', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Fewest flights between any two airports. Closed airports are avoided.', x, y, W, 24, 34, VC.muted) + 18;
  const bw = (W - 16) / 2;
  [['from', 'From', XR.pf], ['to', 'To', XR.pt]].forEach(([k, lab, i], j) => {
    const bx = x + j * (bw + 16), on = XR.pick === k;
    vButton(ctx, P, 'end:' + k, bx, y, bw, 98, '', () => { XR.pick = k; }, { on });
    ctx.font = vfont(21); ctx.fillStyle = on ? VC.cyan : VC.muted; ctx.fillText(on ? lab + ' (pick on the globe)' : lab, bx + 16, y + 14);
    ctx.font = vfont(28, 700); ctx.fillStyle = i >= 0 ? VC.ink : VC.faint;
    ctx.fillText(fitText(ctx, i >= 0 ? `${code[i]}  ${city[i]}` : '—', bw - 32), bx + 16, y + 50);
  });
  y += 116;
  const btns = [['psearch', 'Search', () => { XR.kbd.open = true; XR.kbd.q = ''; }, 130],
    ['pre1', 'Ushuaia to Tiksi', () => xrPathPreset(A('USH'), A('IKS')), 236],
    ['pre2', 'Most remote pair', () => xrPathPreset(A('YZG'), A('YPO')), 250],
    ['prand', 'Random pair', () => xrPathPreset(Math.floor(Math.random() * NET.N), Math.floor(Math.random() * NET.N)), 196]];
  let bx = x;
  for (const [id, lab, fn, w] of btns) { vButton(ctx, P, id, bx, y, w, 58, lab, fn, { px: 23 }); bx += w + 10; }
  y += 84;
  if (X.pathErr) { textBlock(ctx, X.pathErr, x, y, W, 26, 38, VC.muted); return; }
  if (!X.path) { textBlock(ctx, 'Point at two airports on the globe, or try one of the examples.', x, y, W, 26, 38, VC.muted); return; }
  const p = X.path, L = p.length - 1;
  const direct = km(p[0], p[L]), flown = p.slice(0, -1).reduce((s, a, k) => s + km(a, p[k + 1]), 0);
  ctx.font = vfont(64, 700); ctx.fillStyle = VC.violet;
  ctx.fillText(`${L} ${L === 1 ? 'flight' : 'flights'}`, x, y);
  y += 82;
  y += textBlock(ctx, `${city[p[0]]} and ${city[p[L]]} are ${fmt(direct)} km apart; this routing flies ${fmt(flown)} km. ${X.count > 1 ? `It is one of ${fmt(X.count)} equally short routes.` : 'It is the only route this short.'}`, x, y, W, 23, 33, VC.muted) + 14;
  for (let k = 0; k < L; k++) {
    if (y + 50 > bottom - (k < L - 1 ? 40 : 0)) {
      ctx.font = vfont(21); ctx.fillStyle = VC.muted;
      ctx.fillText(`and ${L - k} more ${L - k === 1 ? 'flight' : 'flights'}`, x + 44, y + 10);
      break;
    }
    ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 2);
    ctx.font = vfont(24, 700); ctx.fillStyle = VC.violet; ctx.fillText(String(k + 1), x, y + 12);
    ctx.fillStyle = VC.ink; ctx.fillText(`${code[p[k]]} to ${code[p[k + 1]]}`, x + 44, y + 12);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted;
    ctx.fillText(fitText(ctx, `${city[p[k]]} to ${city[p[k + 1]]}`, W - 420), x + 250, y + 15);
    ctx.textAlign = 'right'; ctx.fillText(`${fmt(km(p[k], p[k + 1]))} km`, x + W, y + 15); ctx.textAlign = 'left';
    y += 52;
  }
}
function drawHubsPane(ctx, P, x, y, W) {
  const by = X.hubsBy, ord = by === 'deg' ? NET.degOrd : NET.btwOrd, { code, city, deg, btw } = NET;
  const top = NET.degOrd.slice(0, 32).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
  y += textBlock(ctx, 'Hubs', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, `The 32 biggest airports (1% of all) hold ${Math.round(top * 100)}% of all route ends.`, x, y, W, 24, 34, VC.muted) + 16;
  const setBy = b => { X.hubsBy = b; setView('pillars', b); setView('color', b); renderHubs(); };
  vButton(ctx, P, 'by:deg', x, y, 220, 56, 'Most routes', () => setBy('deg'), { on: by === 'deg', px: 23 });
  vButton(ctx, P, 'by:btw', x + 230, y, 290, 56, 'Highest betweenness', () => setBy('btw'), { on: by === 'btw', px: 23 });
  y += 74;
  ord.slice(0, 12).forEach((i, k) => {
    const id = 'hub:' + i, hov = P.hover === id || X.sel === i;
    if (hov) { rr(ctx, x - 8, y, W + 16, 52, 8); ctx.fillStyle = X.sel === i ? VC.on : VC.chip; ctx.fill(); }
    ctx.font = vfont(21); ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(String(k + 1), x + 34, y + 15); ctx.textAlign = 'left';
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(code[i], x + 54, y + 13);
    ctx.font = vfont(24); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, city[i], W - 330), x + 150, y + 14);
    ctx.fillStyle = VC.ink; ctx.textAlign = 'right';
    ctx.fillText(by === 'deg' ? String(deg[i]) : (btw[i] * 100).toFixed(2) + '%', x + W, y + 14); ctx.textAlign = 'left';
    P.regions.push({ id, x, y, w: W, h: 52, fn: () => { selectAirport(i); showTab('hubs'); } });
    y += 56;
  });
}
function drawCommPane(ctx, P, x, y, W) {
  if (!X.commStats) renderCommunities();
  const s = X.commStats;
  y += textBlock(ctx, 'Communities', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, `Louvain found ${STATS.nComm} communities (modularity ${STATS.q.toFixed(2)}). Select one to isolate it on the globe.`, x, y, W, 24, 34, VC.muted) + 14;
  COMM_NAMES.forEach((n, k) => {
    const id = 'comm:' + k, on = X.iso === k, hov = P.hover === id;
    if (on || hov) { rr(ctx, x - 8, y, W + 16, 72, 8); ctx.fillStyle = on ? VC.on : VC.chip; ctx.fill(); }
    swatch(ctx, x + 2, y + 13, 22, commColor(k));
    ctx.font = vfont(25); ctx.fillStyle = VC.ink;
    ctx.fillText(k === 9 ? STATS.nComm - 9 + ' smaller clusters' : n, x + 38, y + 9);
    ctx.font = vfont(21); ctx.fillStyle = VC.muted; ctx.textAlign = 'right';
    ctx.fillText(`${fmt(s[k].n)} airports`, x + W, y + 12); ctx.textAlign = 'left';
    ctx.fillStyle = VC.faint;
    ctx.fillText(k === 9 ? 'Grouped together here' : `Hubs ${s[k].hubs.join(', ')}. ${Math.round(100 * s[k].inside / s[k].touch)}% of its routes stay inside.`, x + 38, y + 41);
    P.regions.push({ id, x, y, w: W, h: 72, fn: () => { X.iso = X.iso === k ? -1 : k; if (X.iso >= 0) sfxAct('grow', null, null, { dur: 1.5, pitch: 0.7 }); setView('color', 'comm'); renderCommunities(); } });
    y += 76;
  });
}
function drawClosePane(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Closures', x, y, W, 38, 46, VC.ink, 700) + 6;
  y += textBlock(ctx, 'Close airports and see how much of the network still hangs together.', x, y, W, 24, 34, VC.muted) + 16;
  const modes = [['btw', 'Most central first', 270], ['deg', 'Most routes first', 260], ['rnd', 'Random', 150]];
  let bx = x;
  for (const [m, lab, w] of modes) {
    vButton(ctx, P, 'cm:' + m, bx, y, w, 56, lab, () => {
      X.closeMode = m;
      document.querySelectorAll('#pane-closures [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
      updateClosures();
    }, { on: X.closeMode === m, px: 23 });
    bx += w + 10;
  }
  y += 76;
  ctx.font = vfont(24); ctx.fillStyle = VC.muted;
  ctx.fillText(`Airports closed: ${X.closeK}${X.manual.size ? ` plus ${X.manual.size} by hand` : ''}`, x, y);
  y += 40;
  // slider: drag along the track, or step with the buttons
  const sw = W - 2 * 92 - 2 * 76 - 40, sx = x + 92 + 76 + 20, frac = Math.min(300, X.closeK) / 300;
  vButton(ctx, P, 'k-10', x, y, 84, 56, '−10', () => xrSetK(X.closeK - 10), { px: 22 });
  vButton(ctx, P, 'k-1', x + 92, y, 68, 56, '−1', () => xrSetK(X.closeK - 1), { px: 22 });
  vButton(ctx, P, 'k+1', sx + sw + 20, y, 68, 56, '+1', () => xrSetK(X.closeK + 1), { px: 22 });
  vButton(ctx, P, 'k+10', sx + sw + 96, y, 84, 56, '+10', () => xrSetK(X.closeK + 10), { px: 22 });
  rr(ctx, sx, y + 25, sw, 6, 3); ctx.fillStyle = 'rgba(160,178,202,0.3)'; ctx.fill();
  rr(ctx, sx, y + 25, sw * frac, 6, 3); ctx.fillStyle = VC.red; ctx.fill();
  ctx.beginPath(); ctx.arc(sx + sw * frac, y + 28, P.hover === 'kslider' ? 17 : 14, 0, 7); ctx.fillStyle = VC.red; ctx.fill();
  P.regions.push({ id: 'kslider', x: sx - 16, y, w: sw + 32, h: 56, drag: px => xrSetK((px - sx) / sw * 300) });
  y += 78;
  const r = closureInfo();
  ctx.font = vfont(68, 700); ctx.fillStyle = r.pairs > 0.9 ? VC.green : r.pairs > 0.7 ? VC.amber : VC.red;
  ctx.fillText((r.pairs * 100).toFixed(1) + '%', x, y);
  y += 78;
  ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText('of airport pairs can still reach each other', x, y);
  y += 44;
  ctx.fillText('Largest group', x, y); ctx.fillText('Routes lost', x + W / 2, y);
  ctx.font = vfont(27); ctx.fillStyle = VC.ink;
  ctx.fillText(`${(r.lcc * 100).toFixed(1)}% of airports`, x, y + 32); ctx.fillText(`${fmt(r.lost)} of ${fmt(NET.E)}`, x + W / 2, y + 32);
  y += 84;
  if (X.curve) {
    const cd = X.curve, ch = 150, X0 = x, sy = v => y + ch - v * 140, sxk = k => X0 + k / 300 * W;
    ctx.strokeStyle = VC.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X0, sy(0.5)); ctx.lineTo(X0 + W, sy(0.5)); ctx.stroke();
    for (const [arr, col] of [[cd.rnd, VC.green], [cd.deg, VC.amber], [cd.tgt, VC.red]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
      cd.ks.forEach((k, j) => (j ? ctx.lineTo(sxk(k), sy(arr[j])) : ctx.moveTo(sxk(k), sy(arr[j]))));
      ctx.stroke();
    }
    ctx.setLineDash([6, 6]); ctx.strokeStyle = VC.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sxk(Math.min(300, X.closeK)), y); ctx.lineTo(sxk(Math.min(300, X.closeK)), y + ch); ctx.stroke();
    ctx.setLineDash([]);
    y += ch + 10;
    ctx.font = vfont(20);
    let lx = x;
    for (const [lab, col] of [['Most central first', VC.red], ['most routes first', VC.amber], ['random', VC.green]]) {
      ctx.fillStyle = col; ctx.fillText(lab, lx, y); lx += ctx.measureText(lab).width + 22;
    }
    y += 40;
  }
  vButton(ctx, P, 'reopen', x, y, 300, 56, 'Reopen all airports', () => { X.closeK = 0; X.manual.clear(); $('#kslider').value = 0; updateClosures(); }, { px: 23 });
  if (X.manual.size) chipFlow(ctx, P, [...X.manual], x + 316, y + 6, W - 316, bottom, j => NET.code[j] + ' ✕', j => { X.manual.delete(j); updateClosures(); }, 'man:');
}
// on-panel keyboard for searching airports
// on-panel keyboard for searching genes
const KROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
function drawKeyboard(ctx, P, x, y, W) {
  const kb = XR.kbd, forPath = X.tab === 'path';
  ctx.font = vfont(22); ctx.fillStyle = VC.muted;
  ctx.fillText(forPath ? `Search the ${XR.pick === 'from' ? 'From' : 'To'} airport` : 'Search an airport by code or city', x, y);
  y += 36;
  rr(ctx, x, y, W, 70, 10); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = VC.cyan; ctx.stroke();
  ctx.font = vfont(32); ctx.fillStyle = kb.q ? VC.ink : VC.faint;
  const shown = kb.q || 'Type with the keys below';
  ctx.fillText(shown, x + 20, y + 18);
  if (kb.q) { const w = ctx.measureText(kb.q).width; ctx.fillStyle = VC.cyan; ctx.fillRect(x + 24 + w, y + 16, 3, 38); }
  y += 88;
  const route = /\s(to|-|>)\s/i.test(kb.q.trim()), sug = route ? [] : matches(kb.q, 5);
  if (route) textBlock(ctx, 'Press Find route for the shortest path between these two airports.', x, y, W, 25, 36, VC.muted);
  else if (kb.q && !sug.length) textBlock(ctx, `No airport matches “${kb.q}”.`, x, y, W, 25, 36, VC.muted);
  else if (!kb.q) textBlock(ctx, 'Tip: type two codes with TO between them, like AMS TO SYD, to find a route.', x, y, W, 24, 34, VC.faint);
  sug.forEach((i, k) => {
    const id = 'sug:' + i, yy = y + k * 60;
    vButton(ctx, P, id, x, yy, W, 54, '', () => xrPickSuggestion(i), { r: 8 });
    ctx.font = vfont(25, 700); ctx.fillStyle = VC.ink; ctx.fillText(NET.code[i], x + 16, yy + 14);
    ctx.font = vfont(23); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, `${NET.city[i]}, ${NET.country[i]}`, W - 300), x + 106, yy + 15);
    ctx.fillStyle = VC.faint; ctx.textAlign = 'right'; ctx.fillText(`${NET.deg[i]} routes`, x + W - 16, yy + 15); ctx.textAlign = 'left';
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
  vButton(ctx, P, 'key:done', x + 614, by, 290, kh, route ? 'Find route' : sug.length ? 'Choose ' + NET.code[sug[0]] : 'Close', () => {
    if (route) {
      kb.open = false; runQuery(kb.q.trim()); kb.q = '';
      if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; XR.pick = 'to'; }
    } else if (sug.length) xrPickSuggestion(sug[0]); else kb.open = false;
  }, { px: 24, primary: route || !!sug.length });
}

// ----------------------------------------------------------- footer panel --
function sigFoot() {
  return APP.mode === 'story' ? 's' + APP.playing + (curCh ? curCh.key : '') + slideSig() + '\u0001' + Math.floor(APP.t)
    : 'x' + X.color + X.pillars + X.routes.toFixed(2);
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
// explore mode's footer: colour, pillars, the routes' brightness and zoom (the bar below the page's panel)
function drawFootX(ctx, P) {
  const seg = (y, label, name, opts) => {
    ctx.font = vfont(22); ctx.fillStyle = VC.muted; ctx.fillText(label, 28, y + 18);
    let x = 122;
    for (const [v, n, w] of opts) { vButton(ctx, P, name + ':' + v, x, y, w, 56, n, () => setView(name, v), { on: X[name] === v, px: 22 }); x += w + 8; }
    return x;
  };
  seg(22, 'Color', 'color', [['plain', 'Plain', 104], ['deg', 'Routes', 116], ['btw', 'Betweenness', 176], ['comm', 'Community', 164]]);
  let x = seg(96, 'Pillars', 'pillars', [['off', 'Off', 80], ['deg', 'Routes', 116], ['btw', 'Betweenness', 176]]) + 22;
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
// The story's recording, audio/narration.mp3 (a human voice, recorded for this story: the clock runs on the recording's
// time, and NARRATION_SYNC in e3_story.js maps it to story time, piecewise, 38 pairs, as in the hand-written story), played as soon as the index lists it (node tools/packages/scan.mjs).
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
// a sound's place (sound effects): an airport (its index, or its code) on the globe, or [x, y, z] in the globe's frame;
// none: the globe's middle (the hand-written story's own: the engine's sfxPos knows only a set's anchors)
function sfxPos(set, at, out) {
  const i = typeof at === 'string' ? A(at) : at;
  if (Number.isInteger(i) && i >= 0 && i < NET.N) out.set(NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]).multiplyScalar(1 + LIFT);
  else if (Array.isArray(at)) out.fromArray(at);
  else out.set(0, 0, 0);
  out.applyMatrix4(GL.world.matrixWorld);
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
    // carry on from the story's camera (its tilt and heading too) and look: every airport and route shown, the story's
    // highlights gone, explore's closures and path on the globe
    const c = camAt(storyT(this.t));
    orbit.cur = toView(c).concat([c[3], c[4]]); orbit.to = null;
    // (in a headset a tilted chapter's globe was turned by the camera's own direction, storyCam, and xrPlace reads no
    // tilt: that turn kept, untilted, or the globe turns at the press; a page keeps lat, lon and the tilt, its picture)
    if (XR.on && GL.renderer.xr.isPresenting && (c[3] || c[4])) { const v = storyCam(storyT(this.t)); orbit.cur[0] = v[0]; orbit.cur[1] = v[1]; orbit.cur[6] = orbit.cur[7] = 0; }
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { globe_nodes: 1, globe_routes: 1, globe_xrm: 1, globe_focus: 0, globe_path: 0, globe_selp: 0, globe_x: 1, globe_a: 1 });
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    setPathAttribute(X.path);
    setClosedAttributes(removed);
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    setClosedAttributes(new Uint8Array(NET.N));
    setPathAttribute(ST.path);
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
  setPathAttribute(ST.path);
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
    // #airports&explore&tab=<tab>&color=<plain|deg|btw|comm>&pillars=<off|deg|btw>&k=<airports closed>&iso=<community>
    // &q=<an airport, or A to B>, &nofly (no flight to a pick)
    APP.enterExplore();
    if (hp.get('color')) setView('color', hp.get('color'));
    if (hp.get('pillars')) setView('pillars', hp.get('pillars'));
    if (hp.get('tab')) showTab(hp.get('tab'));
    if (hp.get('k')) { X.closeK = +hp.get('k'); $('#kslider').value = X.closeK; updateClosures(); }
    if (hp.get('iso')) { X.iso = +hp.get('iso'); renderCommunities(); }
    if (hp.get('q')) { $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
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
  // shared rooms (shared.js): the clock is APP's, the shared state explore mode's tab, controls and picks
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.N')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
