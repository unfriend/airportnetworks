// The page: a stained slice of ovary as large as a church window, a lamp behind it, and what the readers make of it (src/README.md, "page"). Data: models/page.mjs,
// all of it from one layout, drawn and painted by us: nobody's slide. The picture holds no colours but the two dyes, how much light each lets
// through; the shader puts the lamp behind them. Everything stands in the page's own units (W wide, H high), flat, and is bent round you as it is drawn.
//   page_light   0 .. 1  the lamp comes up, from the middle outwards
//   page_solid   0 .. 1  to .65 the whole things grow out of it, half before and half behind; then the front halves turn open, each like the page of a book, and show their cut faces
//   page_rings   0 .. 1  rings drawn by a hand, one of each kind first, then all of them
//   page_tiles   0 .. 1  it breaks into squares that stand apart in the air, each with its piece of the picture
//   page_votes   0 .. 1  each square takes the color it was given (a few wrong)
//   page_paint   0 .. 1  color wells up inside each thing and stops at its edge (one cyst missed, one half)
//   page_net     0 .. 1  a bead rises from each thing, threads join it to its neighbors (an illustration)
//   page_young, page_old   0 .. 1  which page; both: side by side
//   page_one     0 .. 1  one square (the biggest follicle's edge) comes away towards you: the grove's square
//   page_kind    -1 all kinds .. 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst: that kind lit, the rest dim (jumps: STEP);
//   page_kind_vessel, _macrophage, _albicans, _follicle, _cyst   0 .. 1  the same, eased
SETS.page = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('page'), fx = FX.of(set), M = MODELS.meta('page'), A = n => MODELS.arr('page', n), G = n => MODELS.geo('page', n), W = M.W, H = M.H, BEND = 5.2, SC = .74, KIND = [...OVARY3D_DATA.KEYS, 'cyst'], COL = KIND.map(k => FX.lin(OVARY3D_DATA.col[k]));
  const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), v1 = x => ({ value: x }), f3 = x => x.toFixed(4), b8 = c => c.map(v => Math.round(255 * Math.sqrt(v)));
  const root = new THREE.Group(); root.scale.setScalar(SC); set.group.add(root);
  const bend = (x, y, z = 0) => { const a = x / BEND; return [Math.sin(a) * (BEND - z), y, BEND - (BEND - z) * Math.cos(a)]; };   // (as pgBend)
  const uKa = v4(0, 0, 0, 0), uKb = v1(0), uPaint = v1(0), uTile = v4(0, 0, 0, 0), uRing = v1(0), uNet = v1(0), uSolid = v1(0), SHARE = { uKa, uKb, uPaint, uCols: v1(COL.map(c => new THREE.Vector3(...c))), uTile, uRing, uNet, uSolid };
  // ---------------------------------------------------------------- what the shaders share
  const BENDS = `
vec3 pgBend(vec3 p) { float a = p.x / ${f3(BEND)}, r = ${f3(BEND)} - p.z; return vec3(sin(a) * r, p.y, ${f3(BEND)} - cos(a) * r); }
vec3 pgTurn(float x, vec3 n) { float a = x / ${f3(BEND)}, c = cos(a), s = sin(a); return vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z); }
`;
  const PIC = `
float pgA = 1.0, pgV = 1.0, pgD = 0.0, pgO = 0.0; uniform sampler2D uPh, uPe, uPm; uniform vec4 uLamp, uKa; uniform float uKb, uPaint; uniform vec3 uCols[5];
vec3 pgBack(vec3 v) { v = min(v, vec3(0.985)); vec3 a = 6.2 * (1.0 - v), b = 0.5 - 1.7 * v; return (sqrt(b * b + 0.24 * a * v) - b) / (2.0 * a); }
vec3 pgShow(vec3 pic) { return pgBack(pow(max(pic, vec3(0.0)), vec3(0.4545))) / uGain.w; }   // (light on a screen -> what the last line turns into it)
float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }
// the lamp behind the page: a wide soft pool, never quite even, dying away before the glass ends. uLamp: how much, how far it has come, its drift, what the unlit kinds keep
float pgLamp(vec2 p) {
  vec2 q = p - vec2(0.05, 0.02); float d = length(q * vec2(0.80, 1.0)), l = 0.80 + 0.34 * exp2(-d * d * 1.4);
  l *= 1.0 + 0.050 * sin(p.x * 2.3 + p.y * 1.7 + uLamp.z) + 0.030 * sin(p.x * 5.1 - p.y * 4.2 - 1.6 * uLamp.z);
  float o = length(q * vec2(0.665, 1.0)); l *= 1.0 - 0.97 * smoothstep(0.86, 1.34, o);
  return l * uLamp.x * smoothstep(0.0, 0.9, uLamp.y * 2.9 - d);
}
vec3 pgDusk(float l) { float k = clamp(l, 0.0, 1.0); return vec3(0.965, 0.95, 0.925) * l * mix(vec3(1.25, 0.78, 0.66), vec3(1.0), k); }   // (dying away it warms)
// what the page looks like at p, as light on a screen. dye: how much of each dye has run in; clear: 1 where there is only glass
vec3 pgPic(vec2 p, vec2 dye, inout float lamp, out float clear) {
  vec2 uv = vec2(p.x / ${f3(W)} + 0.5, 0.5 - p.y / ${f3(H)}); vec3 m = texture2D(uPm, uv).rgb;
  float h = -log(max(texture2D(uPh, uv).r, 0.012)), e = -log(max(texture2D(uPe, uv).r, 0.012)), x = clamp(e - 1.1, 0.0, 1.0) * 1.6, k = floor(m.g * 5.1);
  clear = exp2(-2.2 * (h + e)); pgO = smoothstep(4.3, 4.8, m.g * 5.1); h *= dye.x; e *= dye.y; x *= dye.y;
  float b = smoothstep(0.47, 0.54, m.r) * step(0.5, k) * step(k, 1.5) * (0.16 + 0.30 * smoothstep(0.18, 0.42, e)) * dye.y;   // (what macrophages have eaten: brown)
  vec3 od = vec3(1.02, 1.20, 0.36) * h + vec3(0.15, 1.02, 0.42) * e + vec3(0.16, 0.55, 1.10) * x + vec3(0.22, 0.50, 0.95) * b;
  lamp *= mix(uLamp.w, pgLit(k), smoothstep(0.38, 0.52, m.r)); vec3 pic = pgDusk(lamp) * exp(-1.18 * od);
  // color wells up in each thing: first through its pale places, a wet brim going before it, the stain's own drawing left to be seen in it
  if (uPaint > 0.002) {
    float lum = dot(pic, vec3(0.3, 0.5, 0.2)) / max(lamp, 0.02), f = uPaint * 1.14 - m.b * 1.02 + 0.13 * (lum - 0.55), in2 = smoothstep(0.490, 0.525, m.r) * step(m.b, 0.992), wet = smoothstep(0.0, 0.05, f) * in2, brim = wet * smoothstep(0.09, 0.0, f) + 0.55 * wet * smoothstep(0.60, 0.51, m.r); int ki = int(k + 0.5);
    vec3 c = uCols[ki]; c = mix(c, c * c * 1.1, 0.22); pic = mix(pic * mix(1.0, 0.66, smoothstep(0.0, 0.25, uPaint)), c * lamp * (0.26 + 0.86 * lum) + c * brim * 0.34 * lamp, wet * 0.90);
  }
  return pic;
}
`;
  const PANE = 'm.col = vec3(0.004); m.open = 1.0; m.sun = 0.0; m.rough = 0.22; m.emi = pgShow(pic);';   // (a picture in glass: its light, and the glass's own reflection)
  const tex = (n, red) => { const t = MODELS.tex('page', n); if (red) { t.format = THREE.RedFormat; t.anisotropy = 8; } else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  const get = (m, k, f) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: f, set() {} });
  // solid in a dark room; in AR the clear glass lets the room through and its light lies on it. pgA: how much it covers there, pgV: here; pgD: how much of the dark behind it is seen
  const glassy = (m, thin) => { FX.over(m); m.fragmentShader = m.fragmentShader.replace('gl_FragColor = uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0);', 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), 1.0) * (pgA * pgV * vOn) : vec4(fxFin(mix(vBk, c + vBk * pgD, vOn)), 1.0) * pgV;'); const on = () => FX.u.uAR.value > .5 || thin(); get(m, 'transparent', on); get(m, 'blending', () => (on() ? THREE.CustomBlending : THREE.NoBlending)); get(m, 'depthWrite', () => true); return m; };
  // ---------------------------------------------------------------- the bodies: stacks of rings (models/page.mjs, stacks), put together again
  function unpack(s) {
    const I = M[s + 'body'], n = I.n, lo = A(s + 'blo'), hi = A(s + 'bhi'), co = A(s + 'bcol'), Z = A(s + 'bstack'), D = Array.from({ length: 10 }, () => new Int32Array(n)), un = v => (v & 1 ? -((v + 1) >> 1) : v >> 1), idx = [], uv = new Uint16Array(2 * n); let o = 0;
    for (let q = 0; q < Z.length; q += 5) {
      const rows = Z[q], sd = Z[q + 1], pipe = Z[q + 2], c = rows * sd + 1;
      for (let k = 0; k < 10; k++) { const X = D[k]; for (let i = 0; i < c; i++) { const last = i === c - 1, r = i >= sd, e = i % sd, v = k < 3 ? lo[k * n + o + i] | hi[k * n + o + i] << 8 : co[(k - 3) * n + o + i], p = last ? X[o + i - 1] : r ? (e ? X[o + i - sd] + X[o + i - 1] - X[o + i - sd - 1] : X[o + i - sd]) : e ? X[o + i - 1] : 0; X[o + i] = p + un(v); } }
      for (let j = 0; j + 1 < rows; j++) if (!pipe || (j !== rows - 5 && j !== rows - 3)) for (let i = 0; i < sd; i++) { const a = o + j * sd + i, b = o + j * sd + (i + 1) % sd; idx.push(a, b, b + sd, a, b + sd, a + sd); }
      for (let i = 0; i < sd; i++) idx.push(o + (rows - 1) * sd + i, o + (rows - 1) * sd + (i + 1) % sd, o + c - 1);
      for (let i = 0; i < c; i++) { uv[2 * (o + i)] = Z[q + 3] * 257; uv[2 * (o + i) + 1] = Z[q + 4] * 65535; } o += c;
    }
    const [X, Y, Zz] = D, N = new Float32Array(3 * n), pos = new Uint16Array(3 * n), aN = new Int16Array(2 * n), col = new Uint8Array(4 * n), bake = new Uint8Array(4 * n);
    for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2], ux = X[b] - X[a], uy = Y[b] - Y[a], uz = Zz[b] - Zz[a], vx = X[c] - X[a], vy = Y[c] - Y[a], vz = Zz[c] - Zz[a], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const i of [a, b, c]) { N[3 * i] += nx; N[3 * i + 1] += ny; N[3 * i + 2] += nz; } }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { pos[3 * i + k] = 2 * D[k][i]; col[4 * i + k] = D[3 + k][i] * 4; } col[4 * i + 3] = D[6][i] * 8; bake[4 * i] = D[7][i] * 4; bake[4 * i + 1] = D[8][i] * 8; bake[4 * i + 2] = D[9][i] * 17;
      const x = N[3 * i], y = N[3 * i + 1], z = N[3 * i + 2], l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let e = x / l, g = y / l; if (z < 0) { const t = e; e = (1 - Math.abs(g)) * (t < 0 ? -1 : 1); g = (1 - Math.abs(t)) * (g < 0 ? -1 : 1); } aN[2 * i] = Math.round(32767 * e); aN[2 * i + 1] = Math.round(32767 * g);
    }
    const g = new THREE.BufferGeometry(), at = (k, a, w) => g.setAttribute(k, new THREE.BufferAttribute(a, w, true)), S = I.size * 65535 / 65534; at('position', pos, 3); at('aN', aN, 2); at('aCol', col, 4); at('aBake', bake, 4); at('aUv', uv, 2); g.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), 1)); g.userData = { box: [I.lo, [S, S, S]] }; return g;
  }
  // where a corner of a body stands: it grows out of the page, and the front half turns open about its right edge. vS: its place on the page, how far grown, its kind
  const GROW = lift => `
  vec2 id = aUv; vec4 T = uTh[int(floor(id.x * 255.0 + 0.5))]; float k = floor(T.w + 0.001), dl = fract(T.w), g = smoothstep(dl * 0.24, dl * 0.24 + 0.36, uSolid), o = smoothstep(0.65 + 0.12 * dl, 0.88 + 0.12 * dl, uSolid);
  if (k < 0.5) p.xy = T.xy + (p.xy - T.xy) * mix(1.0, g, clamp(abs(p.z) / (0.7 * T.z), 0.0, 1.0));   // (a vessel shoots out of its own cut)
  vS = vec4(p.xy, g, k); p.z *= g; n = normalize(vec3(n.xy, n.z / max(g, 0.03))); p.z += ${lift};
  if (id.y > 0.5) {
    float w = T.x < 0.0 ? -1.0 : 1.0, big = step(0.15, T.z), a = k < 0.5 ? 0.0 : o * T.y, c = cos(a), s = w * sin(a), d = p.x - T.x; p.z += o * (k < 0.5 ? 0.035 + 0.9 * T.z : (0.25 + 0.2 * big) * T.z);
    p = vec3(T.x + d * c + p.z * s, p.y, p.z * c - d * s); n = vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s);
  }
  n = pgTurn(p.x, n); p = pgBend(p);
`;
  const RIM = [f3(W / 2 + .115), f3(H / 2 + .105)];
  function page(s) {
    const TH = A(s + 'thing'), nT = TH.length / 4, r = K.rng(31), own = Object.assign({ uPh: v1(tex(s + 'h', true)), uPe: v1(tex(s + 'e', true)), uPm: v1(tex(s + 'map')), uLamp: v4(1, 1, 0, 1), uTh: v1(Array.from({ length: nT }, (_, i) => new THREE.Vector4(TH[4 * i], TH[4 * i + 1], TH[4 * i + 2], TH[4 * i + 3] + .02 + .95 * r()))) }, SHARE);
    const g = new THREE.Group(); root.add(g); const add = (geo, m, order) => { const e = new THREE.Mesh(geo, m); e.frustumCulled = false; e.renderOrder = order; g.add(e); return e; }, grown = BENDS + `uniform vec4 uTh[${nT}]; uniform float uSolid; varying vec4 vS;`;
    const see = 'float clear, lamp = pgLamp(vXY); vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear);', veil = 'pgA = clamp(max(1.0 - clear * 1.02, lamp * 1.05), 0.0, 1.0); pgD = clear * (1.0 - clamp(lamp * 1.15, 0.0, 1.0));';
    // the sheet with the hollows cut out of it, and the clear glass in the hollows, which goes as the things grow (uHol 1)
    const pane = (geo, hol, order) => add(geo, glassy(FX.solid(set, { geo, coat: .5, side: THREE.DoubleSide, uniforms: Object.assign({ uHol: v1(hol) }, own), head: BENDS + 'uniform float uSolid; varying vec2 vXY;', move: 'vXY = p.xy; n = pgTurn(p.x, n); p = pgBend(p);', fhead: PIC + 'uniform float uHol;',
      body: `${see} vec2 e = vec2(${RIM[0]}, ${RIM[1]}) - abs(vXY); pic += vec3(0.75, 0.85, 1.0) * (0.10 * smoothstep(0.012, 0.002, min(e.x, e.y)) * uLamp.x); ${PANE} ${veil} pgV = mix(1.0 - mix(0.22, 0.88, pgO * smoothstep(0.55, 0.85, clear)) * smoothstep(0.05, 0.6, uSolid), 1.0 - smoothstep(0.02, 0.30, uSolid), uHol);` }), () => uSolid.value > .001), order);
    const sheet = pane(G(s + 'sheet'), 0, 1), hollow = pane(G(s + 'hollow'), 1, 2);
    // the solid things, and their cut faces with their piece of the picture
    const skin = (geo, grain, coat, thin) => add(geo, FX.solid(set, { geo, uv: true, coat, thin, wrap: .55, grain, uniforms: own, head: grown, move: GROW('0.003 * id.y'), fhead: PIC,
      body: `float clear, lamp = pgLamp(vS.xy), l0 = lamp, vis = smoothstep(0.02, 0.55, vS.z), lit = pgLit(vS.w); vec3 pic = pgPic(vS.xy, vec2(1.0), lamp, clear), sk = m.col; float bk = clamp(0.30 - m.n.z, 0.0, 1.3);
  m.col = mix(vec3(0.004), sk * lit, vis); m.coat *= vis; m.thin *= vis * lit; m.emi = mix(pgShow(pic), sk * (sqrt(sk) * l0 * lit * (0.07 + 0.42 * m.thin + 0.34 * bk * bk * m.open)), vis);` }), 0);
    const body = skin(unpack(s), { tile: 3, scale: 2.6, bump: .22, col: .08, rough: .2 }, .6, .7), inner = skin(G(s + 'inner'), { tile: 0, scale: 1.3, bump: .42, col: .55, rough: .1 }, .12, 2.4);
    const cg = G(s + 'caps'), caps = add(cg, FX.solid(set, { geo: cg, uv: true, coat: .35, uniforms: own, head: grown, move: GROW('0.0012 + 0.001 * id.y'), fhead: PIC, body: `float clear, lamp = pgLamp(vS.xy); vec3 pic = pgPic(vS.xy, vec2(1.0), lamp, clear); ${PANE}` }), 0);
    return { g, own, sheet, hollow, solid: [body, inner, caps], see, veil };
  }
  const Y = page('y'), O = page('o');
  // ---------------------------------------------------------------- the squares: thin panes, each with its piece of the picture
  const TS = W / 24, TI = A('ytile'), NT = TI.length / 4, r = K.rng(77); let square = null;
  const panes = (() => {
    const b = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.instanceCount = NT; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const P = new Float32Array(4 * NT), Q = new Float32Array(4 * NT), C = new Uint8Array(4 * NT), xy = i => [(TI[4 * i] - 12.5) * TS, (8.5 - TI[4 * i + 1]) * TS]; let one = 0, best = 9; for (let i = 0; i < NT; i++) { const [x, y] = xy(i), d = Math.hypot(x + .47, y - .17); if (TI[4 * i + 3] === 3 && d < best) { best = d; one = i; } } square = xy(one);
    for (let i = 0; i < NT; i++) { const [x, y] = xy(i), k = TI[4 * i + 3]; P.set([x, y, (r() - .5) * .85, TI[4 * i + 2] > 26 ? 1 : 0], 4 * i); Q.set([clamp(.5 * (x / W + .5) + .5 * r(), 0, 1), k < 5 ? 1 : 0, (r() - .5) * .5, i === one ? 9 : (r() - .5) * .5], 4 * i); C.set([...(k < 5 ? b8(COL[k]) : [255, 255, 255]), 255 * Math.min(k, 5) / 5], 4 * i); }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(Q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(C, 4, true));
    const m = glassy(FX.solid(set, { geo: g, coat: .6, uniforms: Y.own, fhead: PIC, head: BENDS + 'uniform vec4 uTile; varying vec2 vXY; varying vec4 vGel; varying float vEdge;',
      move: `float T = uTile.x, far = smoothstep(0.0, 0.55, T), one = iQuat.w > 5.0 ? uTile.z : 0.0, od = iQuat.x, vt = smoothstep(od * 0.9, od * 0.9 + 0.1, uTile.y), hop = vt * (1.0 - vt) * 4.0; vXY = at.xy + position.xy * ${f3(TS)}; vEdge = abs(normal.z) < 0.5 ? 1.0 : 0.0;
  vGel = vec4(tint.rgb, vt * (iQuat.y > 0.5 ? 1.0 : -1.0)); tint.rgb = vec3(1.0); float s_ = mix(1.0, 0.90, far) * (iPos.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.05, 0.45, T)) * (1.0 + 0.9 * one);
  vec3 l_ = position * vec3(vec2(${f3(TS)}) * s_, 0.016 * far); float ry = iQuat.z * T * 0.5 * (1.0 - one), rx = (iQuat.w > 5.0 ? 0.0 : iQuat.w) * T * 0.36; l_.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * l_.xz; l_.yz = mat2(cos(rx), sin(rx), -sin(rx), cos(rx)) * l_.yz; n.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * n.xz;
  p = vec3(at.xy * (1.0 + 0.10 * T), at.z * T + 0.04 * hop + 0.010 * T * sin(uT * 0.5 + 40.0 * od)); p = mix(p, vec3(0.0, ${f3(.13 / SC)}, ${f3(1.55 / SC)}), one) + l_; n = pgTurn(p.x, n); p = pgBend(p); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); if (s_ < 0.02) on = 0.0;`,
      body: `${Y.see} float ga = abs(vGel.w), gl = max(vGel.w, 0.0), lu = dot(pic, vec3(0.3, 0.5, 0.2)); pic = mix(pic, mix(vec3(lu) * vGel.rgb * 1.5, vGel.rgb * lamp, 0.35), gl * 0.90); pic *= mix(1.0, 0.36, ga * (1.0 - gl));
  if (vEdge > 0.5) pic = mix(vec3(0.75, 0.86, 0.95), vGel.rgb * 1.3 + 0.1, gl) * lamp * 0.62; ${PANE} ${Y.veil} pgA = max(pgA, vEdge);` }), () => false);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 1; Y.g.add(e); return e;
  })();
  // ---------------------------------------------------------------- rings of light, drawn as a pen draws them
  const LIT = 'uniform vec4 uKa; uniform float uKb; uniform vec4 uLamp; float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }';
  const rings = (() => {
    const I = A('yring'), P = A('yringp'), cs = [], n = I.length / 4;
    for (let i = 0; i < n; i++) { const [a, m, k, o] = I.subarray(4 * i, 4 * i + 4), pts = []; for (let j = 0; j < m; j++) pts.push(bend(P[2 * (a + j)], P[2 * (a + j) + 1], .014)); cs.push({ pts, w: [.0062, .0042], col: COL[k], light: 1, free: o < 5 ? o * .115 : .58 + .32 * (o - 5) / (n - 5), seed: k / 5 }); }
    const e = FX.threads(set, cs, { minPx: 1.1, light: 2.1, hot: .10, uniforms: Y.own, head: 'uniform float uRing;' + LIT, move: 'float go = (uRing - iAux.w) / (iAux.w < 0.5 ? 0.112 : 0.095), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0); B = mix(A, B, e0); if (e0 <= 0.0) light = 0.0; light *= pgLit(floor(iAux.z * 5.0 + 0.5)) * (1.0 + 2.5 * exp2(-60.0 * (go - s0) * (go - s0)) * step(go, 1.2));' });
    Y.g.add(e); return e;
  })();
  // ---------------------------------------------------------------- neighbors: a bead for each thing, threads to those near it
  const NODE = A('ynode'), EDGE = A('yedge'), nN = NODE.length / 4, nE = EDGE.length / 2, HIGH = i => .13 + .30 * ((i * .618034) % 1), at3 = i => [NODE[4 * i], NODE[4 * i + 1], HIGH(i)];
  const beads = (() => {
    const b = FX.beads(set, nN, { rough: .25, coat: 1, wrap: .5, minPx: 1.2, glow: 1.5, split: false, uniforms: Y.own, head: BENDS + 'uniform float uNet;' + LIT, move: 'float up = smoothstep(iAux.y * 0.35, iAux.y * 0.35 + 0.4, uNet), li = pgLit(floor(iAux.z * 5.0 + 0.5)); r *= up; P = pgBend(vec3(P.xy, P.z * up)); P.y += 0.006 * sin(uT * 0.7 + 40.0 * iAux.y) * up; col *= li; shade *= li;' });
    for (let i = 0; i < nN; i++) { b.at.iPos.set([...at3(i), .017 + .16 * Math.min(.16, NODE[4 * i + 2])], 4 * i); b.at.iCol.set([...b8(COL[NODE[4 * i + 3]]), 110], 4 * i); b.at.iAux.set([255, 255 * r(), 51 * NODE[4 * i + 3], 0], 4 * i); } b.sent(); b.renderOrder = 3; Y.g.add(b); return b;
  })();
  const net = (() => {
    const e = FX.links(set, nE, { minPx: .9, light: 1.0, hot: .06, uniforms: Y.own, head: BENDS + 'uniform float uNet;' + LIT, move: 'float gr = smoothstep(0.38 + 0.4 * iAux.z, 0.6 + 0.4 * iAux.z, uNet); A.xyz = pgBend(A.xyz); B.xyz = pgBend(B.xyz); Ta = Tb = B.xyz - A.xyz; B.xyz = mix(A.xyz, B.xyz, gr); light *= step(1e-4, gr) * pgLit(floor(iAux.w * 5.0 + 0.5));', pulse: [.12, 1, 260, 1.4] });
    for (let i = 0; i < nE; i++) { const a = EDGE[2 * i], b = EDGE[2 * i + 1], ca = COL[NODE[4 * a + 3]], cb = COL[NODE[4 * b + 3]]; e.at.iA.set([...at3(a), .0036], 4 * i); e.at.iB.set([...at3(b), .0036], 4 * i); e.at.iCol.set([...b8(ca.map((v, j) => .5 * (v + cb[j]))), 190], 4 * i); e.at.iAux.set([0, 255, 255 * r(), 51 * NODE[4 * a + 3]], 4 * i); }
    e.sent(); Y.g.add(e); return e;
  })();
  // dust in the light before the page
  { const n = 90, e = FX.glow(set, n, { light: .55, fall: 3, uniforms: Y.own, head: 'uniform vec4 uLamp;', move: 'float a_ = 61.0 * fract(P.x * 7.3 + P.y * 3.1); P += vec3(0.05 * sin(uT * 0.11 + a_), 0.06 * sin(uT * 0.08 + 1.7 * a_), 0.05 * sin(uT * 0.09 + 2.3 * a_)); light *= uLamp.y * (0.55 + 0.45 * sin(uT * 0.6 + a_));' });
    for (let i = 0; i < n; i++) { const x = (r() - .5) * 3.4, y = (r() - .5) * 2.2, z = .12 + 1.0 * r() * r(); e.at.iPos.set([...bend(x, y, z), .0045 + .008 * r() * r()], 4 * i); e.at.iCol.set([255, 238, 226, 90 + 120 * r()], 4 * i); } e.sent(); root.add(e); }
  // ----------------------------------------------------------------
  function update(S, t) {
    const c = k => clamp(S[k], 0, 1), lit = c('page_light'), y = c('page_young'), o = c('page_old'), tl = c('page_tiles'), vo = c('page_votes'), ri = c('page_rings'), ne = c('page_net'), so = c('page_solid'), one = c('page_one'), kd = Math.round(S.page_kind);
    let some = 0; const k = i => { const v = kd === i ? 1 : c('page_kind_' + KIND[i]); some = Math.max(some, v); return v; };
    uKa.value.set(k(0), k(1), k(2), k(3)); uKb.value = k(4); uPaint.value = c('page_paint'); uTile.value.set(tl, vo, st(0, 1, one), 0); uRing.value = ri; uNet.value = ne; uSolid.value = so;
    const quiet = (1 - .50 * st(0, .12, ri) * (1 - so)) * (1 - .72 * st(0, .5, ne)) * (1 - .10 * so), apart = tl > .001 || vo > .001, both = y * o;
    for (const P of [Y, O]) {
      const a = P === Y ? y : o, me = P === Y; P.g.visible = a > .004; if (!P.g.visible) continue;
      P.own.uLamp.value.set(lit * a * (me ? quiet : 1 - .10 * so), lit, t * .11, lerp(1, .15, some)); P.g.scale.setScalar(lerp(1, .56, both) * lerp(.6, 1, a)); P.g.position.set((me ? -.86 : .86) * both, 0, -1.2 * (1 - a));
      const flat = !(me && apart); P.sheet.visible = flat; P.hollow.visible = flat && so < .3; for (const e of P.solid) e.visible = flat && so > .001;
    }
    panes.visible = apart; rings.visible = ri > .001; beads.visible = ne > .001; net.visible = ne > .38; fx.gain(lerp(.22, .72, st(0, .5, Math.max(so, ne))), lerp(.35, .62, so), .8, 1);
  }
  const first = (k, side = 0) => { let b = null; for (let i = 0; i < nN; i++) if (NODE[4 * i + 3] === k && (!b || NODE[4 * i + 2] > b[2])) b = NODE.subarray(4 * i, 4 * i + 4); return bend(b[0] + side * b[2], b[1] + b[2], .06).map(v => v * SC); };
  const kinds = {}; for (const k of KIND) kinds['page_kind_' + k] = 0;
  return Object.assign(set, {
    mood: { top: '#0c0a10', low: '#070609', pool: '#241c24', size: 1.25, up: .02 },
    params: Object.assign({ page_light: 1, page_solid: 0, page_rings: 0, page_tiles: 0, page_votes: 0, page_paint: 0, page_net: 0, page_young: 1, page_old: 0, page_one: 0, page_kind: -1 }, kinds),
    update,
    anchors: { center: [0, 0, 0], vessel: first(0), macrophage: first(1), albicans: first(2), follicle: first(3), cyst: first(4), square: [0, .13, 1.55], net: [.2, .2, .2] },
    labels: KIND.map((k, i) => ({ text: () => [T('kn.' + k), ''], at: k, cls: ['mag', 'grn', '', 'amb', 'cyn'][i], alpha: S => (S.page_young > .5 && S.page_old < .5 && Math.round(S.page_kind) === i ? 1 : 0) })),
    // (default: the bench's `up`; both: the two pages side by side; seat: a headset's)
    cam: { default: [0, 2, 3.05, 0, 0, 0], near: [-10, 3, 2.0, -.35, .1, 0], side: [31, 9, 3.0, 0, 0, .1], one: [0, 2, 3.3, 0, 0, 0], both: [0, 3, 3.6, 0, 0, 0] },
    xr: { most: .85 },
    controls: [{ key: 'view', label: T('p.view'), options: ['stained', 'solid', 'squares', 'paint', 'net'].map(k => [k, T('p.' + k)]) }, { key: 'age', label: T('p.age'), options: [['young', T('p.young')], ['old', T('p.old')]] }],
    explore: c => ({ page_light: 1, page_young: c.age === 'old' ? 0 : 1, page_old: c.age === 'old' ? 1 : 0, page_solid: c.view === 'solid' ? 1 : 0, page_tiles: c.view === 'squares' ? 1 : 0, page_votes: c.view === 'squares' ? 1 : 0, page_paint: c.view === 'paint' ? 1 : 0, page_net: c.view === 'net' ? 1 : 0, page_rings: 0 }),
    api: () => ({ things: nN, tiles: NT, square }),
  });
};
SETS.page.prep = ms => MODELS.prep('page', ms);
