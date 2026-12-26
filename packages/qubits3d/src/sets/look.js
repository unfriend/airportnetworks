// The light, the materials and the model files of The coldest map. A helpers file, not a set.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by tools/forms/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.metal(set, o)   the surface material: metal, glass-smooth or rough, and what is not metal; LK.threads, LK.balls: many at once
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A metal has no colour of its own but what it
// mirrors, so there is a studio round every set to be mirrored: a large soft box (the key), two tall narrow ones, one behind, a dim
// floor and ceiling (env), sharp or blurred by how polished the metal is. A model carries its own baked light, a byte each a
// corner: how open it lies (ao), how much sky it sees, how much of the key; they shade its reflections too. Everything is worked
// out in the set's own frame. On the page the scene is drawn linear into the lens's target (sets/lens.js); in a headset the same
// shaders end with the film curve themselves (uFin).
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a);
  const U = { uT: { value: 0 }, uFin: { value: 1 }, uExp: { value: 1 }, uHalf: { value: 400 }, uDet: { value: 1 }, uGr: { value: null }, uDim: { value: 1 } };

  // =========================================================== the shaders ==
  const GRID = 'float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
  const FIN = `uniform float uFin, uExp;
vec4 fin(vec3 c, float a) {
  c *= uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
${GRID}
`;
  // the studio, seen in the direction d by a surface of roughness r (kv: how much of the key light reaches the place)
  const ENV = `uniform float uDim;
float sbox(vec3 d, vec3 L, vec3 X, vec3 Y, vec2 h, float s) { float z = dot(d, L); if (z < .05) return 0.; vec2 q = abs(vec2(dot(d, X), dot(d, Y))) / z - h, k = 1. - smoothstep(vec2(-s), vec2(s), q); return k.x * k.y * h.x * h.y / ((h.x + s * .4) * (h.y + s * .4)); }
vec3 env(vec3 d, float r, float kv) {
  float s = .035 + 1.5 * r; vec3 c = mix(vec3(.034, .024, .020), vec3(.205, .180, .160), smoothstep(-.45 - r, .95 + r, d.y));
  c += vec3(7.6, 6.7, 5.6) * kv * sbox(d, vec3(-.519, .738, .430), vec3(.638, 0., .770), vec3(.568, .675, -.471), vec2(.40, .34), s);
  c += vec3(1.9, 2.5, 3.6) * sbox(d, vec3(.812, .118, .572), vec3(.576, 0., -.817), vec3(-.096, .993, -.068), vec2(.085, .80), s);
  c += vec3(1.5, 2.3, 4.0) * sbox(d, vec3(-.772, .160, -.615), vec3(.623, 0., -.782), vec3(.125, .987, .099), vec2(.11, .85), s);
  c += vec3(3.2, 2.0, 1.15) * sbox(d, vec3(.640, .420, -.643), vec3(.709, 0., .706), vec3(-.296, .908, .298), vec2(.20, .26), s);
  return c * uDim;
}
// a surface at p seen from the direction V: what it mirrors and, where it is no metal, its own colour lit softly.
// alb: a metal's F0 or a colour; m: metal; r: roughness; b: light that comes back from what stands close by
vec3 shade(vec3 alb, float m, float r, vec3 N, vec3 V, float ao, float sky, float kv, vec3 near, float hit) {
  float nv = clamp(dot(N, V), 0., 1.); vec3 R = reflect(-V, N), F0 = mix(vec3(.04), alb, m), F = F0 + (max(vec3(1. - r), F0) - F0) * pow(1. - nv, 5.);
  float so = clamp(pow(nv + ao, 1. + 3. * (1. - r)) - 1. + ao, 0., 1.); vec3 e = env(R, r, mix(1., kv, .85)), back = alb * (.030 + .20 * sky) * mix(1., .25, 1. - m) * uDim;
  e = mix(back, e, so); e = mix(e, near * mix(.35, 1., so), hit); vec3 c = F * e;
  if (m < .99) { float nl = dot(N, vec3(-.519, .738, .430)), d = clamp((nl + .15) / 1.15, 0., 1.); vec3 D = vec3(2.9, 2.55, 2.15) * d * d * kv + (env(N, .9, 0.) * .85 + vec3(.035, .040, .055)) * ao * (.5 + .5 * sky); c += (1. - m) * alb * D * uDim; }
  return c;
}
`;
  const EYE = 'vec3 eyeOf(mat4 M) { mat3 A = mat3(M); return -(transpose(A) * M[3].xyz) / dot(A[0], A[0]); }';   // (the eye in the set's own frame: a set is turned, moved and scaled evenly)
  const GRAIN = `uniform float uDet; uniform highp sampler3D uGr;
const mat3 GM = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);   // (turned, so that no flat thing shows the block repeating)
vec4 grain(vec3 q) { q = GM * q; vec4 a = texture(uGr, q * .125) - .5, b = texture(uGr, q.zxy * .28875 + .37) - .5; return vec4(a.x + b.x * .6, ((a.yzw + b.zwy * .8) * GM) * 3.); }
`;
  const GR = (() => {
    const L = 8, W = 32, h = new Float32Array(L * L * L), d = new Uint8Array(4 * W * W * W); let e = 7; for (let i = 0; i < h.length; i++) { e = (e * 16807) % 2147483647; h[i] = e / 2147483647; }
    const H = (x, y, z) => h[(x % L) + L * (y % L) + L * L * (z % L)];
    for (let k = 0, o = 0; k < W; k++) for (let j = 0; j < W; j++) for (let i = 0; i < W; i++, o += 4) {
      const p = [i, j, k].map(v => (v + .5) * L / W), c = p.map(Math.floor), f = p.map((v, n) => v - c[n]), u = f.map(v => v * v * (3 - 2 * v)), du = f.map(v => 6 * v * (1 - v)); let v = 0, gx = 0, gy = 0, gz = 0;
      for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, t = q >> 2, w = H(c[0] + a, c[1] + b, c[2] + t), A = a ? u[0] : 1 - u[0], B = b ? u[1] : 1 - u[1], C = t ? u[2] : 1 - u[2]; v += w * A * B * C; gx += w * (a ? 1 : -1) * du[0] * B * C; gy += w * (b ? 1 : -1) * du[1] * A * C; gz += w * (t ? 1 : -1) * du[2] * A * B; }
      [v, gx / 3 + .5, gy / 3 + .5, gz / 3 + .5].forEach((x, n) => { d[o + n] = Math.max(0, Math.min(255, Math.round(x * 255))); });
    }
    const t = U.uGr.value = new (THREE.Data3DTexture || THREE.DataTexture3D)(d, W, W, W); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  // a model's surface. uPl: flat round plates (height, radius, thickness) that mirror each other: what a ray meets first (NEAR)
  const METAL_V = `attribute vec4 aLit, aCol, aN, aP; uniform float uS, uRoom[16]; uniform vec3 uC; varying vec3 vO, vN, vE, vC; varying vec4 vL; varying vec2 vM; ${EYE}
void main() { vO = aP.xyz * uS + uC; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(vO, 1.); vN = aN.xyz; vC = aCol.rgb * aCol.rgb; vL = aLit; vM = vec2(max(aN.w, 0.), uRoom[int(aP.w * 32767. + .5)]); }`;
  const METAL_F = `uniform float uA, uDf; varying vec3 vO, vN, vE, vC; varying vec4 vL; varying vec2 vM; ${FIN}${ENV}${GRAIN}
#ifdef NEAR
uniform vec3 uPl[NEAR]; uniform vec3 uPc[NEAR];
vec4 plates(vec3 p, vec3 R) {
  float best = 1e3; vec4 o = vec4(0.); if (abs(R.y) < .02) return o;
  for (int i = 0; i < NEAR; i++) { float t = ((R.y > 0. ? uPl[i].x - uPl[i].z : uPl[i].x) - p.y) / R.y; if (t < .006 || t > best) continue; vec2 q = p.xz + R.xz * t; float d = length(q) / uPl[i].y; if (d > 1.) continue; best = t; float l = smoothstep(.25, 1., d); float a = texture(uGr, vec3(q * 3.1, float(i) * .21)).x; o = vec4(uPc[i] * (R.y > 0. ? .055 + .30 * l * l : .10 + .75 * l * l) * (.45 + 1.1 * a), smoothstep(1., .985, d)); }
  return o;
}
#endif
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(vE - vO), N = normalize(vN); if (!gl_FrontFacing) N = -N; 
#ifdef MILL   // a wall cut by a mill: fine marks all along it, none across
  float wl = step(abs(N.y), .5) * step(vL.w, .65); vec4 g = grain(vO * uDf * mix(vec3(1.), vec3(.05, 1.6, .05), wl)); g.yzw = mix(g.yzw, vec3(0., g.z, 0.), wl); g.x *= 1. - .6 * wl;
#else
  vec4 g = grain(vO * uDf);
#endif
  N = normalize(N + g.yzw * mix(.036, .012, vL.w) * uDet); float r = (1. - vL.w) * (1. + .5 * g.x); r = clamp(r * r * 1.6 + .02, .02, 1.);
  vec4 pl = vec4(0.);
#ifdef NEAR
  pl = plates(vO, reflect(-V, N)); pl.a *= step(.5, vM.x);
#endif
  vec3 c = shade(vC * (1. + .10 * g.x), vM.x, r, N, V, vL.x, vL.y, vL.z, pl.rgb, pl.a); c *= min(vM.y, 1.); c += vC * max(vM.y - 1., 0.) * (.10 + pow(1. - max(dot(N, V), 0.), 2.)); gl_FragColor = fin(c, 1.);
}`;
  const none = () => ({ value: new Float32Array(16).fill(1) });
  // (uS: how much of a set its own materials leave out while it fades; 1 while the mask below does it for them)
const share = set => { const d = set.group.userData; if (!d.set) { d.set = set; set.uS = { value: 1 }; } return d.set === set ? set.uS : set.uA; };
  const uni = (set, more) => Object.assign({ uA: share(set), uRoom: set.uRoom || (set.uRoom = none()), }, U, more);
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: v, fragmentShader: f, defines: o.defines || {}, side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; return m; };
  // one mesh of a model file. o: { s, c (LK.geo's), fine (its grain), plates: [[y, r, thick], ...], tint: [[r, g, b], ...], def }
  const metal = (set, o = {}) => (soft => mat(set, METAL_V, o.frag || METAL_F, Object.assign({ uS: { value: o.s || 1 }, uC: { value: V3(o.c || [0, 0, 0]) }, uDf: { value: o.fine || 60 } }, o.plates ? { uPl: { value: o.plates.map(V3) }, uPc: { value: o.tint.map(V3) } } : {}, o.uni), { side: o.side, defines: Object.assign(o.plates ? { NEAR: o.plates.length } : {}, soft ? { DISSOLVE: 1 } : {}, o.def) }));
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    return mesh;
  }
  // A set that comes or goes is not blended: a part of the picture's points is its own (grid, how many: its uA). A surface that leaves
  // points out itself (DISSOLVE) hides nothing behind it, and with two sets at once a Quest 3 needed 15 to 22 ms a frame. So a mask
  // goes first, a depth right before the eye at every point that is not the set's, and its plain materials are skipped there; then
  // the other set's points, and at the end the mask is wiped to the far end. For that second what is real hides nothing at the wiped
  // points. A third set at once (never in the story) leaves its points out itself
  const FD = { m: null, on: [], n: 0 };
  function maskMake() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    FD.m = [0, 1, 2].map(i => {
      const m = new THREE.ShaderMaterial({ uniforms: { uLo: { value: 0 }, uK: { value: V3([0, 0, 0]) } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', colorWrite: false, depthFunc: THREE.AlwaysDepth,
        fragmentShader: `uniform float uLo; uniform vec3 uK; ${GRID} void main() { float k = grid(gl_FragCoord.xy) < uLo ? uK.x : uK.y; if (k < 0.) discard; gl_FragDepth = k; gl_FragColor = vec4(0.); }` });
      const q = new THREE.Mesh(g, m), G = new THREE.Group(); q.frustumCulled = false; G.add(q); G.renderOrder = [-30, -28, -26][i]; G.visible = false; G.name = 'fade mask'; GL.scene.add(G); return { G, u: m.uniforms };
    });
  }
  const mask = (i, lo, below, above) => { const q = FD.m[i]; q.G.visible = true; q.u.uLo.value = lo; q.u.uK.value.set(below, above, 0); };
  // (on: not where the page's lens finishes the picture: it reads the depths for its blur, and a computer has the time)
  function fades(on) {
    if (!FD.m) { if (!GL.scene) return; maskMake(); }
    for (const q of FD.m) q.G.visible = false; let n = 0, A = null, B = null, any = false;
    for (const k in GL.sets) { const s = GL.sets[k]; if (s.swap && s.group.visible) { const a = s.uA.value; if (a < .995) any = true; if (n === 0) A = s; else if (n === 1) B = s; n++; } }
    const one = on && any && n < 3;
    if (one) {
      const a = A.uA.value; if (!B) { mask(0, a, -1, 0); mask(2, a, -1, 1); }
      else { const lo = Math.max(a, 1 - B.uA.value); mask(0, a, -1, 0); mask(1, lo, 0, 1); mask(2, lo, 1, -1); }
    }
    if (BACK.group) BACK.group.renderOrder = one && B ? -40 : 0;   // (behind everything: first while the mask forgets how far away the first set was)
    for (const k in GL.sets) { const s = GL.sets[k], a = s.uA.value, m = one && !!s.swap, soft = !m && a < .995; if (s.uS) s.uS.value = m ? 1 : a; s.group.renderOrder = !m ? 0 : s === A ? -29 : s === B ? -27 : 0; if (s.swap && s.soft !== soft) { s.soft = soft; for (const x of s.swap) x[0].material = soft ? x[2] : x[1]; }
      const less = m && !!B && a < .8; if (s.swap && s.less !== less) { s.less = less; for (const x of s.swap) { const g = x[0].geometry, d = g.userData; if (d.full) if (d.less < d.full) g.setDrawRange(less ? d.full : 0, less ? d.less : d.full); } } }
  }

  // ============================================================= the files ==
  const F = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function need(...names) {
    let ok = true;
    for (const n of names) {
      if (!F[n]) { const f = F[n] = {}; fetch(pkgUrl('data/' + n + '.bin')).then(r => { if (!r.ok) throw new Error(n + '.bin: HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, new DataView(b).getUint32(4, true)))); f.at = 8 + new DataView(b).getUint32(4, true); f.buf = b; }).catch(e => { f.err = e; }); }
      if (F[n].err) { const e = F[n].err; delete F[n]; throw e; }
      if (!F[n].buf) ok = false;
    }
    return ok;
  }
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  // pictures packed in a file (WebP): decoded while the story loads, then textures. o: { srgb: a colour, else numbers; data: no smaller copies }
  const PT = {};
  function pics(n, list) {
    let ok = true;
    for (const [k, o] of list) {
      const id = n + '/' + k; let p = PT[id];
      if (!p) { p = PT[id] = {}; createImageBitmap(new Blob([array(n, k)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; p.t = t; }).catch(e => { p.err = e; }); }
      if (p.err) { const e = p.err; delete PT[id]; throw e; }
      if (!p.t) ok = false;
    }
    return ok;
  }
  const pic = (n, k) => PT[n + '/' + k].t;
  // The same surface in about a third of its triangles, for the second a scene changes into another and both are drawn: corners that
  // lie in one small box and look the same way become one of them. Its list stands behind the full one, so nothing has to be sent then
  function lite(p, nr, ix) {
    const nv = p.length / 4, nt = ix.length / 3; let e = 0, c = 0; for (let i = 0; i < ix.length; i += 3 * Math.max(1, nt >> 9)) { const a = 4 * ix[i], b = 4 * ix[i + 1]; e += Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]); c++; }
    const h = 1 / (2.1 * e / c), size = 1 << Math.ceil(Math.log2(nv * 2)), key = new Int32Array(size), at = new Int32Array(size).fill(-1), rep = new Uint32Array(nv);
    for (let i = 0; i < nv; i++) {
      const j = 4 * i, x = Math.floor((p[j] + 32768) * h), y = Math.floor((p[j + 1] + 32768) * h), z = Math.floor((p[j + 2] + 32768) * h), ax = Math.abs(nr[j]), ay = Math.abs(nr[j + 1]), az = Math.abs(nr[j + 2]), f = ax > ay && ax > az ? (nr[j] > 0 ? 0 : 1) : ay > az ? (nr[j + 1] > 0 ? 2 : 3) : nr[j + 2] > 0 ? 4 : 5;
      const q = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(f, 2654435761)) | 0; let s = (q ^ (q >>> 15)) & (size - 1); while (at[s] >= 0 && key[s] !== q) s = (s + 1) & (size - 1);
      if (at[s] < 0) { at[s] = i; key[s] = q; } rep[i] = at[s];
    }
    const o = new ix.constructor(ix.length); let n = 0; for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], d = rep[ix[i + 2]]; if (a !== b && b !== d && d !== a) { o[n++] = a; o[n++] = b; o[n++] = d; } }
    if (n > .7 * ix.length) return ix;   // (thin rods hardly get lighter)
    const all = new ix.constructor(ix.length + n); all.set(ix); all.set(o.subarray(0, n), ix.length); return all;
  }
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true));
    const L = f.lite || (f.lite = {}), ix = L[k] || (L[k] = lite(g.attributes.aP.array, g.attributes.aN.array, new (m.big ? Uint32Array : Uint16Array)(f.buf, f.at + m.ix, m.i)));
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, m.i); g.userData = { s: m.s, c: m.c, full: m.i, less: ix.length - m.i || m.i }; return g;
  }
  // a copied shape: its corners, normals and colours, and the copies' places
  function copyGeo(shape, o) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(shape.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(shape.n), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(shape.c), 3)); g.setIndex(shape.i);
    for (const [k, w] of [['iP', 3], ['iD', 3], ['iS', 2], ['iL', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(o[k], w)); g.instanceCount = o.iP.length / 3; return g;
  }
  // a turned shape: rows of [r, z], sides round; bump(k, sides, row) a factor on r; colour a row
  function turned(rows, sides, col, bump) {
    const p = [], n = [], c = [], i = [], w = sides + 1;
    rows.forEach(([r, z], j) => {
      const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], tr = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tr, tz) || 1, q = rgb(Array.isArray(col) ? col[j] : col);
      for (let k = 0; k < w; k++) { const t = k / sides * Math.PI * 2, s = bump ? bump(k % sides, sides, j) : 1; p.push(r * s * Math.cos(t), r * s * Math.sin(t), z); n.push(tz / l * Math.cos(t), tz / l * Math.sin(t), -tr / l); c.push(...q); if (j && k < sides) { const x = (j - 1) * w + k, y = x + w; i.push(x, x + 1, y, x + 1, y + 1, y); } }
    });
    return { p, n, c, i };
  }

  // the dive from one scale into the next: the set grows (z 0 to 1) or shrinks (0 to -1) while the point P of it comes to the middle
  // (big: how much, less in a headset, where nothing may come up to the head)
  const zoom = (set, z, P, big = 5) => { if (typeof XR !== 'undefined' && XR.on) big = Math.min(big, 2.2); const g = set.group, k = Math.exp(z * Math.log(big)), m = 1 - Math.min(Math.abs(z), 1), c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), x = P[0] * (m - k), y = P[1] * (m - k), w = P[2] * (m - k); g.scale.setScalar(k); g.position.set(c * x + n * w, y, c * w - n * x); };

  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { fades(!o.linear); U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; U.uDim.value = 1; }
  return { U, rgb, lin, zoom, need, file: n => F[n].head, array, pics, pic, geo, metal, copyGeo, turned, show, mat, uni, frame, GLSL: { FIN, ENV, EYE, GRAIN, FADE: ' bool gone(float a) { return a < .995 && 1. - grid(gl_FragCoord.xy) >= a * 1.05; } ' }, V3, drop() { GR.dispose(); for (const k in F) delete F[k]; for (const k in PT) { if (PT[k].t) { PT[k].t.dispose(); if (PT[k].t.image && PT[k].t.image.close) PT[k].t.image.close(); } delete PT[k]; } } };
})();

// What stands behind: on a page and in VR a dark room, a little light low behind the thing; in AR (your own room behind it) nothing
const BACK = { on: null, warm: { value: 0 }, want: 0, make(scene) {
  const g = new THREE.SphereGeometry(60, 32, 24), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({}, LK.U, { uWarm: BACK.warm }),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uWarm; ${LK.GLSL.FIN}${LK.GLSL.ENV}
void main() { vec3 d = normalize(vD); float h = d.y * .5 + .5; vec3 c = mix(vec3(.0030, .0042, .0088), vec3(.0040, .0052, .0100), smoothstep(.15, .60, h)) * (1. - .75 * smoothstep(.60, 1., h)); c += mix(vec3(.0050, .0085, .0185), vec3(.020, .011, .005), uWarm) * exp(-pow((h - .47) * (h < .47 ? 2.4 : 5.5), 2.)); if (uFin < .5) c += env(d, .13, 1.) * .016;   // (the lamps of the room, far out of focus: on a page only)
  c += (grid(gl_FragCoord.xy) - .5) * .0012; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(g, m); s.renderOrder = -100; s.frustumCulled = false; const G = BACK.group = new THREE.Group(); G.add(s); scene.add(G); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; BACK.warm.value = BACK.want; BACK.want = 0; } };
