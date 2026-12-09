// The draw lab's helpers, shared by its sets (src/README.md): the scenes' ladders, the seeded layouts they draw, the
// shaders the network parts draw with (written here as the nets branch's NETD draws them: picture points opaque and
// written to depth with no discard, discs, glow, links), the chip's limits and a KTX2 reader in a worker of its own.
// Since step 10 of docs/plan-2026-12-06.md the seeded maths are the shared MATHS (tools/engine/e1_head.js), the slices
// the shared SLICE, and the balls, molecules and batched labels draw through the shared parts BALLD, MOLC and LABELD
// (tools/engine/e2_scene.js) unless the bench's switch drawlab.parts says 0 (parts, below; src/README.md).
const LAB = (() => {
  // every scene fills a ball of radius 1 round the origin; a headset shows it LAB.M metres a unit at the default view (1.2 m
  // across, its middle 1.25 m in front of the bench's fixed view), the page from LAB.D0 units away (xrSize, e5_xr.js)
  const R = 1, M = 0.6, D0 = 4.2;
  // the ladders: each scene's counts, smallest first (the first is explore mode's default), and its middle rung (the
  // contact sheet's and the plan's picture); the counts are a rung's whole, a lower rung a prefix of a higher one's
  const LADDER = {
    balls: [10000, 30000, 100000, 200000, 400000], molfar: [300, 1000, 3000, 10000, 20000], molmid: [30, 100, 300, 1000, 3000],
    molnear: [3, 10, 30, 100, 300], labels: [10, 20, 50, 100, 200], meshes: [10, 25, 50, 100, 200],
    lines: [1000, 3000, 10000, 30000, 60000], points: [1000, 10000, 30000, 100000], pics: [1000, 3000, 10000, 30000],
  };
  const MID = { balls: 100000, molfar: 3000, molmid: 300, molnear: 30, labels: 50, meshes: 50, lines: 10000, points: 30000, pics: 10000 };
  const top = k => LADDER[k][LADDER[k].length - 1];
  const short = v => (v >= 1e6 ? (v / 1e6) + 'M' : v >= 1000 ? (v / 1000) + 'k' : String(v));
  // a scene's count control: none (the scene's baseline: what it draws whatever its count, and the lab's own frame), then
  // its rungs as options ('30000', '30k'); the first rung is its default (def)
  const nCtl = k => ({ key: 'n', label: 'How many', def: String(LADDER[k][0]), options: [['0', 'None']].concat(LADDER[k].map(v => [String(v), short(v)])) });
  // a count's place on its scene's ladder, -1 for none (or a count not on it)
  const rung = (k, n) => LADDER[k].indexOf(n);
  // each scene's own controls beside its count: [key, label, [[value, name], ...]], a param <scene>_<key> each (the picked
  // option's place in its list); ctls, params and explore are the sets' own (the bench's plan names these values)
  const WAYS = {
    balls: [['way', 'Drawn as', [['ico20', 'Spheres, 20 triangles'], ['ico80', 'Spheres, 80 triangles'], ['imp', 'Impostors']]]],
    molfar: [['lod', 'Levels', [['far', 'Far only'], ['mixed', 'All three by distance, turning (the shared part alone)']]]], molmid: [], molnear: [],
    labels: [['way', 'Drawn as', [['sprite', 'A sprite each'], ['batch', 'One draw']]], ['page', 'Atlas pages (the shared part)', [['big', '2,048 x 2,048'], ['small', '1,024 x 1,024, several']]]],
    meshes: [['way', 'Drawn as', [['own', 'Each its own'], ['merged', 'Merged into one'], ['inst', 'Instanced']]]],
    lines: [['way', 'Drawn as', [['line', 'Lines, 1 pixel'], ['ribbon', 'Ribbons']]], ['blend', 'Blend', [['add', 'Added up'], ['opaque', 'Opaque']]]],
    points: [['way', 'Drawn as', [['glow', 'Glow, added up'], ['disc', 'Discs, opaque']]], ['size', 'Size', [['net', 'The network\'s'], ['same', 'Discs as large as the glow'], ['big', 'Three times']]]],
    pics: [['tex', 'Pictures', [['ktx2', 'Compressed (KTX2)'], ['raw', 'Uncompressed']]], ['size', 'Size', [['net', 'The network\'s'], ['big', 'Three times']]],
      ['lod', 'Picture level', [['net', 'From its pixels (the network parts\')'], ['exact', 'One level a point']]]],
  };
  const ctls = k => [nCtl(k)].concat(WAYS[k].map(([key, label, options]) => ({ key, label, options })));
  const params = k => Object.assign({ [k + '_n']: LADDER[k][0] }, ...WAYS[k].map(([key]) => ({ [k + '_' + key]: 0 })));
  const explore = (k, c) => Object.assign({ [k + '_n']: +c.n }, ...WAYS[k].map(([key, , o]) => ({ [k + '_' + key]: Math.max(0, o.findIndex(x => x[0] === c[key])) })));
  // seeded random numbers (the kit's rng, MATHS's: so a layout is the same on every device) and a few helpers on them
  const rng = seed => MATHS.rng(seed);
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const shuffle = MATHS.shuffle;
  // a colour from hue, saturation, lightness (0..1) -> [r, g, b] 0..1 (three.js's setHSL, MATHS's)
  const hsl = (h, s, l) => MATHS.hsl(h, s, l);
  // the bench's A/B switch drawlab.parts (tools/bench/SPEC.md 23; src/README.md, "Switches for the bench"): 1, the
  // default, the balls, the molecules and the labels' one draw through the shared parts (BALLD, MOLC, LABELD); 0, the
  // lab's own drawing, as measured on 7 December 2026. Read every frame (each set's update); both are built at the load
  const parts = () => (typeof HOST !== 'undefined' && HOST.bench && HOST.bench.ab ? (HOST.bench.ab('drawlab.parts', 1) ? 1 : 0) : 1);
  // n points evenly through the ball of radius rad (cells of a grid, each jittered by jit of a cell, in a seeded order: any
  // prefix is spread over the whole ball; a cell each, so none shares one: the grid grows until its cells inside the ball
  // are at least n). -> { p: Float32Array(3n), c: the cell's side }
  function spread(n, seed, rad = 0.94, jit = 0.35) {
    const r = rng(seed), out = new Float32Array(3 * n);
    let side = Math.cbrt(n * 6 / Math.PI) * 1.02, c = 0, m = 0, cells = null;
    for (;;) {
      const G = Math.ceil(side) + 1;
      c = 2 * rad / side; cells = new Float32Array(3 * G * G * G); m = 0;
      const in2 = (rad - c * 0.3) * (rad - c * 0.3);
      for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) for (let z = 0; z < G; z++) {
        const px = -rad + (x + 0.5) * c, py = -rad + (y + 0.5) * c, pz = -rad + (z + 0.5) * c;
        if (px * px + py * py + pz * pz <= in2) { cells[3 * m] = px; cells[3 * m + 1] = py; cells[3 * m + 2] = pz; m++; }
      }
      if (m >= n) break;
      side *= Math.cbrt(n / m) * 1.01;   // (the cells inside grow as the side's cube)
    }
    const ord = new Uint32Array(m);
    for (let i = 0; i < m; i++) ord[i] = i;
    shuffle(ord, r);
    for (let i = 0; i < n; i++) {
      const k = ord[i];
      for (let a = 0; a < 3; a++) out[3 * i + a] = cells[3 * k + a] + (r() - 0.5) * c * 2 * jit;
    }
    return { p: out, c };
  }
  // A made-up network's layout, as a force layout leaves one: NC clusters in the ball, of sizes from a long tail, each a
  // gaussian blob; built a slice at a time (step(ms) true once done). -> { pos (3n), cl (cluster of each), size (0..1:
  // where in the node size range), col (RGBA bytes, the cluster's colour) }. Nodes come in a random order, so a prefix
  // of them is spread over every cluster
  function net(n, seed, NC = 48) {
    const r = rng(seed), C = [], W = [];
    for (let c = 0; c < NC; c++) {
      let p;
      do p = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; while (Math.hypot(p[0], p[1], p[2]) > 1);
      C.push({ p: p.map(v => v * 0.72), s: 0.05 + 0.11 * r(), col: hsl(r(), 0.55 + 0.3 * r(), 0.5 + 0.15 * r()) });
      W.push(Math.pow(r(), 2.2) + 0.05);
    }
    const cum = []; let t = 0; for (const w of W) cum.push(t += w);
    const D = { n, pos: new Float32Array(3 * n), cl: new Uint16Array(n), size: new Float32Array(n), col: new Uint8Array(4 * n), i: 0, C };
    D.step = ms => {
      const t0 = performance.now();
      while (D.i < n) {
        const end = Math.min(n, D.i + 2000);
        for (let i = D.i; i < end; i++) {
          const u = r() * t;
          let c = 0; while (cum[c] < u) c++;
          const k = C[c];
          let x, y, z;
          do { x = k.p[0] + gauss(r) * k.s; y = k.p[1] + gauss(r) * k.s; z = k.p[2] + gauss(r) * k.s; } while (x * x + y * y + z * z > 0.97 * 0.97);
          D.pos[3 * i] = x; D.pos[3 * i + 1] = y; D.pos[3 * i + 2] = z; D.cl[i] = c;
          D.size[i] = Math.pow(r(), 3);   // (most nodes small, a few large: as degree is)
          const s = 0.8 + 0.4 * r();
          for (let a = 0; a < 3; a++) D.col[4 * i + a] = Math.min(255, Math.round(255 * k.col[a] * s));
          D.col[4 * i + 3] = 255;
        }
        D.i = end;
        if (performance.now() - t0 > ms) break;
      }
      return D.i >= n;
    };
    return D;
  }
  // an indexed icosphere of radius 1 (detail 0: 12 vertices, 20 triangles; 1: 42 and 80; 2: 162 and 320), its normals its
  // positions: three.js r128's IcosahedronGeometry repeats each corner per face (60 vertices for 20 triangles), which
  // would charge the balls' vertex work five times over
  function ico(detail) {
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < detail; d++) {
      const mid = new Map(), m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mid.has(k)) { const v = [0, 1, 2].map(i => V[a][i] + V[b][i]), l = Math.hypot(...v); V.push(v.map(x => x / l)); mid.set(k, V.length - 1); } return mid.get(k); };
      F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V.flat()), 3));
    g.setIndex(F.flat());
    return g;
  }
  // the chip's limits and picture formats, once a renderer: the largest point (ALIASED_POINT_SIZE_RANGE) and which
  // compressed formats it takes; the transcoder's format (Basis Universal's numbers) and three.js's for it, ETC first (4
  // bits a texel), then ASTC (8), then BC1 (a desktop); null: none, so discs
  const CAPS = new WeakMap();
  function caps() {
    const r = GL.renderer;
    if (CAPS.has(r)) return CAPS.get(r);
    const gl = r.getContext(), has = n => !!gl.getExtension(n), pt = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
    const c = { etc2: has('WEBGL_compressed_texture_etc'), etc1: has('WEBGL_compressed_texture_etc1'), astc: has('WEBGL_compressed_texture_astc'),
      bc: has('WEBGL_compressed_texture_s3tc'), maxPt: pt && pt[1] ? pt[1] : 64, gl2: !!r.capabilities.isWebGL2 };
    c.lod = c.gl2 || has('EXT_shader_texture_lod');   // (a picture's level named in the shader: LAB_EXACT)
    c.tgt = c.etc2 ? { tf: 0, gl: 37492, name: 'ETC2', bits: 4 } : c.etc1 ? { tf: 0, gl: 36196, name: 'ETC1', bits: 4 } : c.astc ? { tf: 10, gl: 37808, name: 'ASTC 4x4', bits: 8 } : c.bc ? { tf: 2, gl: 33776, name: 'BC1', bits: 4 } : null;
    CAPS.set(r, c);
    return c;
  }
  // half the drawn height in pixels: a headset's eye, or the page's drawing buffer (the points' scale)
  const _v2 = new THREE.Vector2();
  const halfH = () => { const r = GL.renderer; return r.xr.isPresenting && typeof XR !== 'undefined' && XR.viewH ? XR.viewH / 2 : r.getDrawingBufferSize(_v2).y / 2; };
  // ---- the KTX2 reader: basis/basis_transcoder.js (three.js r133's, the app's own copy) in a worker of its own, so the
  // main thread never transcodes; a page's KTX2 -> every level in the format asked (tf). Its bytes are copied in
  const SRC = `let M = null, ready = null;
onmessage = async e => {
  const d = e.data;
  if (d.init) { ready = new Promise((res, rej) => { try { importScripts(d.js); const m = { wasmBinary: d.wasm, onRuntimeInitialized: () => res(m) }; BASIS(m); } catch (err) { rej(err); } }).then(m => { m.initializeBasis(); M = m; }); ready.catch(() => {}); return; }
  try { await ready; } catch (err) { postMessage({ id: d.id, ok: false, err: 'the transcoder could not start: ' + ((err && err.message) || err) }); return; }
  const f = new M.KTX2File(new Uint8Array(d.bytes)), out = [], t0 = performance.now();
  try {
    if (!f.isValid() || !f.startTranscoding()) throw new Error('not a picture page it can read');
    for (let L = 0; L < f.getLevels(); L++) {
      const li = f.getImageLevelInfo(L, 0, 0), dst = new Uint8Array(f.getImageTranscodedSizeInBytes(L, 0, 0, d.tf));
      if (!f.transcodeImage(dst, L, 0, 0, d.tf, 0, -1, -1)) throw new Error('its level ' + L + ' could not be transcoded');
      out.push({ width: li.origWidth, height: li.origHeight, data: dst });
    }
    postMessage({ id: d.id, ok: true, w: f.getWidth(), h: f.getHeight(), ms: performance.now() - t0, levels: out }, out.map(x => x.data.buffer));
  } catch (err) { postMessage({ id: d.id, ok: false, err: String((err && err.message) || err) }); } finally { f.close(); f.delete(); }
};`;
  function reader() {
    let w = null, url = '', id = 0, ready = null;
    const base = new URL('basis/', location.href).href, wait = new Map();
    const fail = why => { for (const [, k] of wait) k.rej(new Error(why)); wait.clear(); };
    const start = () => fetch(base + 'basis_transcoder.wasm').then(r => { if (!r.ok) throw new Error('the transcoder could not be fetched (HTTP ' + r.status + ')'); return r.arrayBuffer(); }).then(wasm => {
      url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
      w = new Worker(url);
      w.onmessage = e => { const k = wait.get(e.data.id); wait.delete(e.data.id); if (k) { if (e.data.ok) k.res(e.data); else k.rej(new Error(e.data.err)); } };
      w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail('the picture reader stopped'); };
      w.postMessage({ init: true, js: base + 'basis_transcoder.js', wasm }, [wasm]);
    });
    return {
      run: (bytes, tf) => (ready = ready || start()).then(() => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); const b = bytes.slice(0); w.postMessage({ id: i, bytes: b, tf }, [b]); })),
      close() { if (w) w.terminate(); if (url) URL.revokeObjectURL(url); w = null; url = ''; fail('closed'); },
    };
  }
  // ---- the shaders the network parts draw with (NETD on the nets branch), a node's diameter in scene units:
  // uNode's [least, most] by its size (0..1), times uK, in pixels through the model-view's own scale; at least 1 px, at
  // most the chip's (uMaxPt)
  const HEAD = `
attribute vec4 aCol; attribute float aSize;
uniform float uHalfH, uMaxPt, uK; uniform vec2 uNode;
varying vec3 vC;
float labPx(vec4 mv) { return clamp(uK * mix(uNode.x, uNode.y, aSize) * length(modelViewMatrix[0].xyz) * uHalfH * projectionMatrix[1][1] / max(-mv.z, 1e-4), 1.0, uMaxPt); }
`;
  const DOT_V = HEAD + `void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol.rgb; gl_Position = projectionMatrix * mv; gl_PointSize = labPx(mv); }`;
  // discs: opaque, written to depth, the corners discarded; glow: additive, no depth written, soft to its edge
  const DISC_F = `varying vec3 vC; void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vC * (1.0 - 0.9 * d), 1.0); }`;
  const GLOW_F = `uniform float uA; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vC, vec3(1.0), 0.45), pow(max(0.0, 1.0 - d), 1.5) * uA); }`;
  // pictures: the thumbnail's cell on its page (aPic: its number on the page), opaque squares written to depth, no
  // discard; the level never past uLodMax (where a thumbnail is one 4 x 4 block) and the lookup kept half a texel of that
  // level inside its cell, so a neighbour never bleeds in. The level as the network parts (NETD) take it: from the
  // texture's steps between neighbouring pixels (biased down past uLodMax), so at a point's corners, where the 2 x 2
  // pixels it is taken from are all held to the cell's edge, there are none and level 0 is read; LAB_EXACT names the
  // level in the shader instead, one a point from its size (the comparison the lab measures)
  const PIC_V = HEAD + `
attribute float aPic;
uniform float uLodMax, uCellPx; uniform vec2 uGrid;
varying vec2 vCell; varying float vBias, vIn;
#ifdef LAB_EXACT
varying float vLod;
#endif
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol.rgb; gl_Position = projectionMatrix * mv;
  float px = labPx(mv); gl_PointSize = px;
  vCell = vec2(mod(aPic, uGrid.x), floor(aPic / uGrid.x));
  float lod = log2(uCellPx / px);
  vBias = min(0.0, uLodMax - lod);
  vIn = 0.5 * exp2(clamp(ceil(lod), 0.0, uLodMax)) / uCellPx;
#ifdef LAB_EXACT
  vLod = clamp(lod, 0.0, uLodMax);
#endif
}`;
  const PIC_F = `uniform sampler2D uMap; uniform vec2 uGrid; varying vec2 vCell; varying float vBias, vIn;
#ifdef LAB_EXACT
varying float vLod;
#endif
void main() {
  vec2 pc = clamp(gl_PointCoord, vec2(vIn), vec2(1.0 - vIn));
#ifdef LAB_EXACT
  gl_FragColor = vec4(texture2DLodEXT(uMap, (vCell + pc) / uGrid, vLod).rgb, 1.0);
#else
  gl_FragColor = vec4(texture2D(uMap, (vCell + pc) / uGrid, vBias).rgb, 1.0);
#endif
}`;
  // links: one segment a link, its two ends' colours; additive (uA) or opaque
  const LINE_V = `attribute vec4 aCol; varying vec3 vC; void main() { vC = aCol.rgb; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const LINE_F = `uniform float uA; varying vec3 vC; void main() { gl_FragColor = vec4(vC, uA); }`;
  // ribbons: each link a quad between its ends (position, aOther), turned about its own line to face the eye, uW scene
  // units wide (aSE: the side, -1 or 1, and the end, 0 or 1, so both ends turn the same way); softened across its width when
  // additive
  const RIB_V = `attribute vec3 aOther; attribute vec2 aSE; attribute vec4 aCol; uniform float uW; varying vec3 vC; varying float vS;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.0), q = modelViewMatrix * vec4(aOther, 1.0);
  vec3 d = aSE.y < 0.5 ? q.xyz - p.xyz : p.xyz - q.xyz, s = cross(d, p.xyz);
  float l = length(s);
  p.xyz += (l > 1e-9 ? s / l : vec3(0.0, 1.0, 0.0)) * aSE.x * 0.5 * uW * length(modelViewMatrix[0].xyz);
  vC = aCol.rgb; vS = aSE.x; gl_Position = projectionMatrix * p;
}`;
  const RIB_F = `uniform float uA, uSoft; varying vec3 vC; varying float vS; void main() { gl_FragColor = vec4(vC, uA * mix(1.0, 1.0 - vS * vS, uSoft)); }`;
  // lit solids (balls, meshes): a sky light, a key light and a rim; the balls' instances read their middle and radius from
  // aBall and colour from aCol (LAB_BALL); a merged mesh's copies their colour from aCol (LAB_VCOL); an instanced mesh's
  // from instanceColor
  const LIT_V = `
#ifdef LAB_BALL
attribute vec4 aBall; attribute vec4 aCol;
#endif
#ifdef LAB_VCOL
attribute vec4 aCol;
#endif
uniform vec3 uColor;
varying vec3 vC, vN, vW;
void main() {
#ifdef LAB_BALL
  vec4 p = vec4(aBall.xyz + position * aBall.w, 1.0); vec3 n = position; vC = aCol.rgb;
#else
  vec4 p = vec4(position, 1.0); vec3 n = normal; vC = uColor;
#endif
#ifdef LAB_VCOL
  vC = aCol.rgb;
#endif
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif
  vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  const LIT_F = `varying vec3 vC, vN, vW;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), L = normalize(vec3(-0.45, 0.65, 0.6));
  float dif = max(dot(n, L), 0.0), rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  gl_FragColor = vec4(vC * (0.32 + 0.12 * n.y + 0.62 * dif) + 0.16 * rim, 1.0);
}`;
  const lit = (defs, color) => new THREE.ShaderMaterial({ defines: defs || {}, uniforms: { uColor: { value: new THREE.Color().setRGB(...(color || [0.7, 0.75, 0.8])) } }, vertexShader: LIT_V, fragmentShader: LIT_F });
  // a scene's ball for the bench's near and inside views (tools/bench/SPEC.md 16): an object it reads (visible, with a
  // position and a bounding sphere) that draws nothing (its material hidden), so every scene's ball is the same 1 unit
  // whatever its objects keep in attributes only their shaders read
  function extent(set) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R);
    const o = new THREE.Points(g, new THREE.PointsMaterial({ visible: false }));
    o.name = set.key + ':extent';
    set.group.add(o);
    return o;
  }
  // an object whose matrices are brought up to date only while it is visible: three.js r128 walks every object of the
  // scene each frame, hidden or not (its force flag reaches them all), so the 200 sprites and 200 meshes of a way not
  // picked, and every scene not on show, would cost script in every row the bench measures
  const _umw = THREE.Object3D.prototype.updateMatrixWorld;
  function leanUMW(force) { if (this.visible) _umw.call(this, force); }
  const lean = o => { o.updateMatrixWorld = leanUMW; return o; };
  // a set's end: its ball for the bench, and every object of it lean
  const finish = set => { extent(set); set.group.traverse(lean); };
  // the eye in a set's own frame (the sets stand unturned at the world's origin in explore mode): a headset's head in the
  // scene's frame (XR.camLocal, the engine's, brought up to date each frame), or the page's camera
  const eye = out => (GL.renderer && GL.renderer.xr.isPresenting && typeof XR !== 'undefined' ? out.copy(XR.camLocal) : out.copy(GL.camera.position));
  // a piece of work done a slice at a time (a set's prep): f(i) does item i; true once all n are done (SLICE's items, the
  // clock read every 256)
  const slices = (n, f) => { const j = SLICE.job({ n, each: f }); return ms => j.step(ms); };
  // numbers in words for the panes
  const big = v => (v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + ' million' : fmt(Math.round(v)));
  return { R, M, D0, LADDER, MID, WAYS, top, short, nCtl, rung, ctls, params, explore, rng, gauss, shuffle, hsl, parts, spread, net, ico, caps, halfH, reader, DOT_V, DISC_F, GLOW_F, PIC_V, PIC_F, LINE_V, LINE_F, RIB_V, RIB_F, lit, extent, lean, finish, eye, slices, big, MB: b => (b / 1048576).toFixed(b >= 1048576 * 10 ? 0 : 1) + ' MB' };
})();
// one made-up network for the lines, points and picture scenes (the first 30,000 nodes are the lines' and the pictures')
LAB.NET = LAB.net(100000, 6120);
// The hidden balls scene's choices (plan row HB, sets/hidden.js; src/README.md, "Hidden balls"), here so that the bench's
// plan (src/plan.mjs) and the lab's test read them without a page: its crowds, its cuts, its three sizes (a view each, at
// the distance whose headset size, xrSize's law, is 1, 3 and 10 times the lab's: outside, at the edge, inside), the
// verdicts and the depth pyramid's sizes. Its controls: crowd, cut, size (view), blink, pyramid (cut c only) and a verdict
// for the cut on show (none for before)
LAB.HB = (() => {
  // (short names, so each row of chips fits one line of the headset's panel, the six cuts too; the scene's say line tells
  // each in full)
  const CROWDS = [['c100k', '100,000 (crowds)'], ['c1m', '1 million (crowds)'], ['cell', 'Back into the cell']];
  // the cuts by their number (the param hidden_cut: a cut's place here, so a new cut goes last and the others keep theirs);
  // a+b1 (9 December 2026, after q3x's measure: a the largest saving on the million, b1 the largest GPU drop on the 100,000
  // bed and the cell) is a's outside set and b1's flat near balls at once
  const CUTS = [['before', 'Before'], ['a', 'a: outside'], ['b1', 'b1: flat'], ['b2', 'b2: meshes'], ['c', 'c: GPU'], ['ab1', 'a+b1']];
  // ... and what each cut does, as bits of its parts (BIT; the scene's show() reads them): every single cut only its own
  const BIT = { a: 1, b1: 2, b2: 4, c: 8 }, PARTS = { before: [], a: ['a'], b1: ['b1'], b2: ['b2'], c: ['c'], ab1: ['a', 'b1'] };
  const BITS = CUTS.map(([k]) => PARTS[k].reduce((s, p) => s | BIT[p], 0));
  // the order they are offered, measured (Measure every cut here, the bench's plan) and judged in: a+b1 beside a and b1
  const SHOWN = ['before', 'a', 'b1', 'ab1', 'b2', 'c'].map(k => CUTS.find(c => c[0] === k));
  const VIEWS = [['1x', '1x: outside', 1], ['3x', '3x: at the edge', 3], ['10x', '10x: inside', 10]].map(([k, n, m]) => [k, n, m, LAB.D0 / Math.pow(m, 1 / 0.85)]);
  const VERDICTS = [['none', 'Not yet'], ['fine', 'Fine'], ['visible', 'Visible'], ['not', 'Not this']];
  const PYR = [['half', 'Half size'], ['full', 'Full size'], ['quarter', 'Quarter size']];
  const AZ = 32, EL = 22;   // (the view's side: hidden.html's for the crowds bed)
  const ctls = () => [
    { key: 'crowd', label: 'Crowd', options: CROWDS },
    { key: 'cut', label: 'Cut', options: SHOWN },
    { key: 'view', label: 'Size', options: VIEWS.map(([k, n]) => [k, n]) },
    { key: 'blink', label: 'Blink', options: [['off', 'Off'], ['on', 'On: before and the cut by turns']] },
    { key: 'pyr', label: 'Pyramid', options: PYR, when: v => v.cut === 'c' },
  ].concat(SHOWN.slice(1).map(([k, n]) => ({ key: 'v_' + k, label: 'Verdict on ' + n.split(':')[0], options: VERDICTS, when: v => v.cut === k })));
  const params = () => ({ hidden_crowd: 0, hidden_cut: 0, hidden_blink: 0, hidden_pyr: 0 });
  const at = (list, v) => Math.max(0, list.findIndex(x => x[0] === v));
  const explore = c => ({ hidden_crowd: at(CROWDS, c.crowd), hidden_cut: at(CUTS, c.cut), hidden_blink: c.blink === 'on' ? 1 : 0, hidden_pyr: at(PYR, c.pyr) });
  const cam = () => Object.assign({ default: [AZ, EL, VIEWS[0][3], 0, 0, 0] }, ...VIEWS.map(([k, , , d]) => ({ [k]: [AZ, EL, d, 0, 0, 0] })));
  return { CROWDS, CUTS, BIT, BITS, SHOWN, VIEWS, VERDICTS, PYR, ctls, params, explore, cam };
})();
