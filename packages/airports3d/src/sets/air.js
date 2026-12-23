// What the living globe's parts share (a file of helpers, not a set): the place each uniform lives (W), the maps as they
// come in, and the light as GLSL. Everything is worked out in the globe's own frame: radius 1, y up, longitude 0 towards
// +x, 90 E towards -z, so the globe may be turned, scaled and held in the hand and its sun turns with it.
//   LG.make(K, set)       -> W, the shared part of one globe: { K, set, q, U, tex, ground(la, lo) ... }
//   LG.prep(ms)           -> the maps fetched and read, one step a call; true when all are in
//   LG.GLSL               -> the light: sunLight, skyLight, haze, finish, the noise volume (in front of every part's
//                            fragment program)
//   LG.CLOUDY             -> the clouds a program may ask about, in it already; a vertex program that asks adds it
// The quality is the device's, said once (LG.PAGE): a headset's own browser draws two eyes 90 times a second.
const LG = (() => {
  const HEADSET = /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent), Q = new URLSearchParams(location.search + '&' + location.hash.slice(1));
  // (a computer that draws without a graphics card gets the headset's lean version: the full one would hold up the whole page)
  const SOFT = (() => {
    const g = document.createElement('canvas').getContext('webgl2'), i = g && g.getExtension('WEBGL_debug_renderer_info'), n = i ? String(g.getParameter(i.UNMASKED_RENDERER_WEBGL)) : '', x = g && g.getExtension('WEBGL_lose_context');
    if (x) x.loseContext(); return /swiftshader|llvmpipe|softpipe|basic render/i.test(n);
  })();
  const PAGE = Q.get('lgq') ? Q.get('lgq') === 'page' : !HEADSET && !SOFT;
  const SMALL = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) < 4;   // (a phone, a tablet, a small laptop: the smaller pictures, a quarter of the memory)
  const F = Q.get('lgf') ? +Q.get('lgf') : PAGE && !SMALL ? 2048 : 1024;   // a cube face's side, texels
  const L = { tex: {}, mesh: null, vol: null, job: 0, open: 0, err: null };

  // ---- the noise volume: 48 x 48 x 48, tiling. A: soft noise in three octaves, 0 to 1; RGB: its gradient's direction and
  // strength, -1 to 1. One read gives a ripple's slope or a cloud's crumb anywhere on the sphere, with no seam and no pole
  const N = 48, NP = [6, 12, 24], NA = [1, 0.55, 0.3];
  const vol = { data: null, h: null, k: 0, G: null };
  function volStep(ms) {
    const t0 = performance.now();
    if (!vol.h) {
      vol.h = new Float32Array(N * N * N); vol.data = new Uint8Array(N * N * N * 4);
      let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      vol.G = NP.map(p => { const g = new Float32Array(p * p * p * 3); for (let i = 0; i < p * p * p; i++) { const z = 2 * r() - 1, a = 6.2831853 * r(), q = Math.sqrt(1 - z * z); g[3 * i] = q * Math.cos(a); g[3 * i + 1] = q * Math.sin(a); g[3 * i + 2] = z; } return g; });
    }
    const { h, data, G } = vol, f = t => t * t * t * (t * (t * 6 - 15) + 10);
    while (vol.k < 2 * N && performance.now() - t0 < ms) {
      const z = vol.k % N, first = vol.k < N; vol.k++;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = x + N * (y + N * z);
        if (first) {
          let v = 0;
          for (let o = 0; o < 3; o++) {
            const p = NP[o], g = G[o], X = x * p / N, Y = y * p / N, Z = z * p / N, xi = X | 0, yi = Y | 0, zi = Z | 0, fx = X - xi, fy = Y - yi, fz = Z - zi, u = f(fx), w = f(fy), q = f(fz);
            let a = 0;
            for (let c = 0; c < 8; c++) {
              const cx = c & 1, cy = c >> 1 & 1, cz = c >> 2, j = 3 * ((xi + cx) % p + p * ((yi + cy) % p + p * ((zi + cz) % p)));
              a += (cx ? u : 1 - u) * (cy ? w : 1 - w) * (cz ? q : 1 - q) * (g[j] * (fx - cx) + g[j + 1] * (fy - cy) + g[j + 2] * (fz - cz));
            }
            v += a * NA[o];
          }
          h[i] = v;
        } else {
          const at = (a, b, c) => h[(a + N) % N + N * ((b + N) % N + N * ((c + N) % N))], k = 127 * 1.9;
          const b8 = v => Math.max(0, Math.min(255, Math.round(v)));
          data[4 * i] = b8(128 + k * (at(x + 1, y, z) - at(x - 1, y, z))); data[4 * i + 1] = b8(128 + k * (at(x, y + 1, z) - at(x, y - 1, z)));
          data[4 * i + 2] = b8(128 + k * (at(x, y, z + 1) - at(x, y, z - 1))); data[4 * i + 3] = b8(128 + 127 * h[i] * 1.15);
        }
      }
    }
    if (vol.k < 2 * N) return false;
    const t = L.vol = new (THREE.Data3DTexture || THREE.DataTexture3D)(vol.data, N, N, N);      // (its name in r128)
    t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    vol.h = vol.G = null; return true;
  }

  // ---- the maps
  // (a file that fails is asked for twice more, 0.8 s apart; without its colours or its lie of the land the globe would be
  // black, so then the story says that it could not start; without any of the others it stands, plainer)
  const late = [];
  function take(f, use, need, left = 2) {
    L.open++;
    fetch(pkgUrl('data/' + f)).then(r => { if (!r.ok) throw new Error(f + ': HTTP ' + r.status); return r; }).then(use).then(() => { L.open--; }, e => {
      L.open--; if (left) { late.push({ at: performance.now() + 800, go: () => take(f, use, need, left - 1) }); return; }
      if (need) L.failed = e; console.warn('the living globe: ' + (e.message || e));
    });
  }
  function cube(name, size, need) {
    const m = []; let n = 0;
    for (let f = 0; f < 6; f++) take(`${name}${size}-${f}.avif`, r => r.blob().then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(x => {
      m[f] = x; if (++n < 6) return;
      const t = new THREE.CubeTexture(m); t.name = 'globe ' + name; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
      L.tex[name] = t;
    }), need);
  }
  function ground() {
    take('ground.bin', r => r.arrayBuffer().then(b => { L.ground = b; }));
    take('relief.bin', r => r.arrayBuffer().then(b => { L.relief = new Uint8Array(b); }));
    take('ports.bin', r => r.arrayBuffer().then(b => { L.ports = new Uint16Array(b); }));
  }
  function here() {
    if (L.failed) throw L.failed;
    const now = performance.now(); for (let i = late.length - 1; i >= 0; i--) if (now > late[i].at) late.splice(i, 1)[0].go();
    return !L.open && !late.length;
  }
  const JOBS = [
    () => { cube('col', F, true); cube('dat', F, true); cube('sky', F); cube('flow', 256); cube('comm', 256); ground(); return true; },
    volStep,
    here,
    () => {   // the ground's mesh: directions folded onto an octahedron, heights, triangles
      if (!L.ground) return true;
      const h = new Uint32Array(L.ground, 0, 2), n = h[0], m = h[1], a = new Int16Array(L.ground, 8, n * 3), u = new Uint16Array(L.ground, 8, n * 3), P = new Float32Array(n * 3), H = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        let x = a[3 * i] / 32767, z = a[3 * i + 1] / 32767; const y = 1 - Math.abs(x) - Math.abs(z);
        if (y < 0) { const q = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = q; }
        const l = 1 / Math.hypot(x, y, z); H[i] = u[3 * i + 2] / 65535 * 0.06; P[3 * i] = x * l; P[3 * i + 1] = y * l; P[3 * i + 2] = z * l;
      }
      const g = L.mesh = new THREE.BufferGeometry(), off = 8 + n * 6 + (n % 2 ? 2 : 0);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1));
      g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(L.ground, off, m * 3) : new Uint16Array(L.ground, off, m * 3), 1));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.06); L.ground = null; return true;
    },
  ];
  function prep(ms) {
    if (L.job >= JOBS.length) return true;
    if (JOBS[L.job](Math.min(ms || 10, 12))) L.job++;
    return L.job >= JOBS.length;
  }

  // ---- the light, as GLSL. uSun: the sun's direction in the globe's frame. mu: how high the sun stands over a place
  const CLOUDY = `
uniform vec2 uCl, uThin; uniform vec4 uClear; uniform float uClearR;
// the clouds' own frame: they drift slowly east over the ground
vec3 cloudAt(vec3 p) { return vec3(uCl.x * p.x - uCl.y * p.z, p.y, uCl.y * p.x + uCl.x * p.z); }
// how much cloud is drawn at a place of the clouds' frame (q, a direction there) where the satellite saw raw (tSky's blue):
// thinned as world_cloud says (the thin cloud goes first), and opened over the spot a near viewer looks at (world.js).
// Every part that asks whether a cloud is in the way asks here, so all of them see the same clouds
float opened(vec3 q) {      // how far they have opened there, 0 to 1
  vec3 d = q - uClear.xyz; float w = dot(d, d) * uClearR;
#ifdef PAGE
  w *= 1.0 + 0.45 * sin(dot(q, vec3(19.0, 31.0, -13.0)) + 2.2 * sin(dot(q, vec3(-27.0, 11.0, 37.0))));      // (no round hole: its edge wanders)
#endif
  return uClear.w * (1.0 - smoothstep(0.10, 1.70, w));
}
float cloudy(float raw, vec3 q) { return clamp(pow(raw, uThin.x) * uThin.y - opened(q) * 1.02, 0.0, 1.0); }
`;
  const LIGHT = `
// sunlight that has come through the air: white at noon, gold low, red at the edge of the day, then none
vec3 sunLight(float mu) {
  float m = 1.0 / (max(mu, 0.0) + 0.045) - 0.95; m *= m / (m + 2.2);      // (white till it is quite low: from above the gold is a narrow band)
  return vec3(1.0, 0.97, 0.92) * 3.1 * exp(-vec3(0.045, 0.105, 0.235) * m) * smoothstep(-0.05, 0.10, mu);
}
// the sky's own light on the ground, blue, still there a while after the sun has gone
vec3 skyLight(float mu) { return mix(vec3(0.010, 0.016, 0.034), vec3(0.20, 0.31, 0.50), smoothstep(-0.20, 0.45, mu)); }
// the air between a point (radius about 1, direction p) and the eye (v, towards it): thicker towards the edge of the disc
vec3 haze(vec3 c, vec3 p, vec3 v, float mu, float h) {
  float path = 1.0 / (max(dot(p, v), 0.0) + 0.06), a = 1.0 - exp(-0.036 * path * exp(-h * 45.0));
  float s = max(dot(v, -uSun), 0.0);
  vec3 lit = mix(vec3(0.46, 0.28, 0.16), vec3(0.27, 0.47, 0.82), smoothstep(-0.02, 0.30, mu)) * smoothstep(-0.16, 0.22, mu) * (0.85 + 0.6 * s * s * s);
  return c * (1.0 - a * vec3(0.62, 0.80, 1.0)) + lit * a * 1.05;
}
`;
  // the same for a program's points (a headset's: light and air a point, not a pixel); air: what haze adds, and how much it takes
  const LIGHT_AT = 'uniform vec3 uSun;\n' + LIGHT + `
vec4 air(vec3 p, vec3 v, float mu, float h) {
  float path = 1.0 / (max(dot(p, v), 0.0) + 0.06), a = 1.0 - exp(-0.036 * path * exp(-h * 45.0));
  return vec4(haze(vec3(0.0), p, v, mu, h), a);
}
`;
  const GLSL = `
precision highp float; precision highp sampler3D;
uniform vec3 uSun; uniform float uTime, uA, uDim; uniform sampler3D tVol;
${CLOUDY}
${LIGHT}// from light to screen: a film's shoulder, then the screen's curve
vec3 finish(vec3 c) { c *= 0.82; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(0.4545)); }
// the Earth steps back for the network (world_dim): how far it has (0.3 a third of the way, 0.75 all of it), and what that
// does to a colour: slate, a third as bright, its light and shade kept (the ground's own share: earth.js)
float steps() { return smoothstep(0.0, 0.8, uDim); }
vec3 dimmed(vec3 c) { float l = dot(c, vec3(0.30, 0.55, 0.15)); return mix(c, mix(vec3(0.60, 0.75, 1.02) * l, c, 0.20) * 0.50, steps()); }
float hash1(float n) { return fract(sin(n) * 43758.5453); }
`;
  // the vertex side: the way to the eye, in the globe's frame (vV), the same whether the globe is turned, scaled or held
  // (from a place to the eye, in the globe's own radii: the globe is another size in a headset, and a turned back matrix has that size in it once more)
  const TOEYE = 'vec3 toEye(vec3 wp) { return (cameraPosition - wp) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); }\n';

  function make(K, set) {
    const U = { uSun: { value: new THREE.Vector3(1, 0, 0) }, uTime: { value: 0 }, uA: set.uA, uDim: { value: 0 }, uCl: { value: new THREE.Vector2(1, 0) }, uThin: { value: new THREE.Vector2(1, 1) }, uClear: { value: new THREE.Vector4(1, 0, 0, 0) }, uClearR: { value: 1 }, tVol: { value: L.vol },
      tCol: { value: L.tex.col || null }, tDat: { value: L.tex.dat || null }, tSky: { value: L.tex.sky || null }, tFlow: { value: L.tex.flow || null }, tComm: { value: L.tex.comm || null } };
    // a program of the globe: the shared uniforms by reference, the light in front, solid at full fade
    function mat(name, o) {
      const m = new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, U, o.uniforms || {}), defines: Object.assign(PAGE ? { PAGE: 1 } : {}, o.defines || {}),
        vertexShader: TOEYE + o.vs, fragmentShader: GLSL + o.fs, side: o.side === undefined ? THREE.FrontSide : o.side }, o.more || {}));
      m.name = 'globe.' + name; if (!o.more || !o.more.transparent) K.solid(m); set.mats.push(m); return m;
    }
    return { K, set, U, L, PAGE, mat };
  }
  // the sun over a place, as a direction in the globe's frame
  const dir = (la, lo, r = 1) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180, c = Math.cos(a) * r; return [c * Math.cos(b), Math.sin(a) * r, -c * Math.sin(b)]; };
  return { make, prep, GLSL, LIGHT_AT, CLOUDY, PAGE, SMALL, F, L, dir };
})();
