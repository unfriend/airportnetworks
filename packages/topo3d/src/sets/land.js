// The land of the poster's patch (src/models/land.py, data/land.bin): the height of the ground is the distance to the nearest
// cell, in micrometres. Water at the height r covers exactly the balls of radius r round the cells: lakes are pieces, islands
// are loops. Every region round a cell is a fan of triangles, exact along each ray, and the water is the same fan cut off at r:
// its shore is the outline of the balls to the digit. Whose lake a cell is in at r comes from the land's own passes (joins).
//   land_grow  0 the flat slice, 1 the land        land_r     the water's height (um), 0 none
//   land_lamp  the cells' lamps                    land_isle  how much an island shines
//   land_dry   0 the whole land, 1 only what is left when it goes: every island's own top (land_gold: how golden)
//   land_tree  the threads: a line up from each cell, joined where two lakes join, up to the height land_top (um)
//   land_tall  how far everything is drawn upwards (1: the true shape)        land_line  the lines every 5 um
const LAND_DAY = [[1.35, 1.32, 1.28], [.40, .42, .46], [.30, .30, .32]], LAND_UM = 1 / 87, LAND_COL = ['#23c9c0', '#2f8fff', '#5b62ff', '#1fce8a', '#9a6bff', '#38c3f5'];
// landOf(K, set, file, pre, H, UM): a land from a file's arrays (their names after pre), its head H, UM units a micrometre; its
// meshes in one group (G) and tick(v): grow, r, lamp, isle, line, dry, gold, tree, top, tall, dusk
function landOf(K, set, file, pre, H, UM) {
  const { clamp, lerp } = K, A = k => LK.array(file, pre + k), lo = H.lo, side = H.side, lox = lo[0], loz = lo[1], mx = lox + side / 2, mz = loz + side / 2;
  const site = A('site'), n = site.length / 2, count = A('count'), ring = A('ring'), rim = A('rim'), rimN = A('rimn'), joins = A('joins'), loops = A('loops'), sun = LK.V3(LK.file(file).sun);
  const at = (x, z, y = 0) => [(x - mx) * UM, y * UM, (z - mz) * UM];

  // ---- the lakes: which one a cell is in, and its colour, for every height of the water ----
  // node i < n: a cell's own; n + k: what join k made. The larger of two gives its colour on
  const nJ = joins.length / 5, up = new Int32Array(n + nJ).fill(-1), when = new Float32Array(n + nJ), size = new Uint16Array(n + nJ).fill(1), kid = [], where = new Float32Array(2 * (n + nJ)); where.set(site);
  { const own = Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] >= 0) i = up[i]; return i; };
    for (let k = 0; k < nJ; k++) { const a = root(own[joins[5 * k + 1]]), b = root(own[joins[5 * k + 2]]), c = n + k; up[a] = up[b] = c; when[c] = joins[5 * k]; size[c] = size[a] + size[b]; kid[c] = size[a] >= size[b] ? [a, b] : [b, a]; where[2 * c] = joins[5 * k + 3]; where[2 * c + 1] = joins[5 * k + 4]; } }
  const hue = LAND_COL.map(LK.rgb), col = new Uint8Array(n + nJ); { const r = K.rng(4); for (let c = n + nJ - 1; c >= n; c--) { const [a, b] = kid[c]; col[a] = col[c]; col[b] = (col[c] + 1 + Math.floor(r() * (hue.length - 1))) % hue.length; } }
  const lake = Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0));
  let lakeR = -1;
  function dye(r) {
    if (r === lakeR) return; lakeR = r;
    for (let i = 0; i < n; i++) {
      let q = i, c = hue[col[i]], x = c[0], y = c[1], z = c[2], last = 0;
      while (up[q] >= 0 && when[up[q]] <= r) { q = up[q]; const d = hue[col[q]], k = clamp((r - when[q]) / (.35 + .07 * when[q]), 0, 1), s = k * k * (3 - 2 * k); x += (d[0] - x) * s; y += (d[1] - y) * s; z += (d[2] - z) * s; last = when[q]; }
      lake[i].set(x, y, z, last ? Math.exp(-(r - last) / (.25 + .05 * last)) : 0);
    }
  }

  // ---- the fans ----
  const nV = ring.length / 2, V = new Float32Array(4 * (nV + 2 * n)), S = new Float32Array(3 * (nV + 2 * n)), ix = [];
  { let v = 0, q = 0; for (let i = 0; i < n; i++) { const c = v, sx = site[2 * i], sz = site[2 * i + 1], put = (x, z, d) => { V.set([x, z, d, 0], 4 * v); S.set([sx, sz, i], 3 * v); return v++; }; put(sx, sz, 0); const m = count[i], f = v; for (let k = 0; k <= m; k++) { const j = q + k % m, x = lox + ring[2 * j] / 65535 * side, z = loz + ring[2 * j + 1] / 65535 * side; put(x, z, Math.hypot(x - sx, z - sz)); } for (let k = 0; k < m; k++) ix.push(c, f + k + 1, f + k); q += m; } }
  const fan = new THREE.BufferGeometry(); fan.setAttribute('aV', new THREE.BufferAttribute(V, 4)); fan.setAttribute('aS', new THREE.BufferAttribute(S, 3)); fan.setIndex(ix);
  const U = {
    uKey: { value: sun }, uKeyC: { value: LK.V3([3, 2, 1]) }, uSkyC: { value: LK.V3([.2, .3, .5]) }, uGndC: { value: LK.V3([.2, .1, .1]) }, uRimC: { value: LK.V3([.20, .18, .34]) }, uThru: { value: LK.V3([1, .4, .3]) },
    uPic: { value: LK.pic(file, pre + 'pic') }, uNrm: { value: LK.pic(file, pre + 'nrm') }, uInf: { value: LK.pic(file, pre + 'inf') }, uBox: { value: new THREE.Vector4(lox, loz, 1 / side, UM) }, uMid: { value: new THREE.Vector2(mx, mz) }, uLake: { value: lake },
    uGrow: { value: 0 }, uR: { value: 0 }, uLamp: { value: 1 }, uIsle: { value: 0 }, uLine: { value: 0 }, uDry: { value: 0 }, uGold: { value: 0 }, uTall: { value: 1 }, uTop: { value: 0 },
  };
  const HEAD = `uniform sampler2D uPic, uNrm, uInf; uniform vec4 uBox; uniform vec2 uMid; uniform float uGrow, uR, uLamp, uIsle, uLine, uTall, uT, uDry, uGold;`;
  const VERT = `attribute vec4 aV; attribute vec3 aS; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall; uniform vec3 uKey; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS;
void main() {
  vec3 o = vec3(aV.x, aV.z, aV.y); int i = int(aS.z + .5);
#ifdef WATER
  float k = min(1., uR / max(o.y, .001)); o = vec3(mix(aS.xy, o.xz, k), 0.).xzy; o.y = uR; vec3 q = vec3(o.x, uR * uGrow, o.z);
#else
  vec3 q = vec3(o.x, o.y * uGrow, o.z);
#endif
  vO = o; vS = aS; vLk = uLake[i]; vec3 p = (vec3(q.x - uMid.x, q.y * uTall, q.z - uMid.y)) * uBox.w; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vV = (transpose(mat3(modelViewMatrix)) * -mv.xyz);
}`;
  const WAVE = `
vec2 wave(vec2 p, float t) { vec3 a = texture(uGr, vec3(p * .055 + t * vec2(.011, .007), t * .021)).xyz - .5, b = texture(uGr, vec3(p.yx * .131 - t * vec2(.017, -.012), t * .034 + .4)).xyz - .5, c = texture(uGr, vec3(p * .33 + t * vec2(-.03, .021), t * .06 + .7)).xyz - .5; return a.xy * .8 + b.xy * .5 + c.xy * .28; }
`;
  // the light of an evening behind the land: what the water mirrors
  const SKYL = `vec3 heaven(vec3 d) { float u = max(d.y, 0.); vec3 c = mix(vec3(.62, .27, .19), vec3(.16, .14, .32), smoothstep(.0, .34, u)); c = mix(c, vec3(.020, .040, .14), smoothstep(.25, .95, u)); float s = max(dot(d, uKey), 0.); return c * (.55 + .45 * smoothstep(-.8, .6, dot(d.xz, uKey.xz))) + vec3(1.6, .75, .35) * pow(s, 9.) * .40; }
`;
  const LAND_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; ${HEAD}${LK.GLSL.FIN}${LK.GLSL.LIGHT}${WAVE}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 q = vO.xz - vS.xy; float d = length(q), h = d, dep = (uR - h) * step(.001, uR), wet = smoothstep(-.05, .12, dep); vec2 dir = q / max(d, .001) * smoothstep(0., 1.4, d), uv = (vO.xz - uBox.xy) * uBox.z;
  vec2 w = wave(vO.xz, uT); vec2 uw = uv + w * .0065 * clamp(dep * .4, 0., 1.);
  vec4 nr = texture2D(uNrm, uw), inf = texture2D(uInf, uv); float esc = inf.r * 50.;
#ifdef SHELL
  if (h - esc < .22) discard;
#endif
  vec2 g = (nr.xy - .5) * 3.; float lay = h + .8 * (texture(uGr, vec3(vO.xz * .012, .3)).x - .5) + .25 * (texture(uGr, vec3(vO.xz * .06, .6)).x - .5);
  vec3 No = normalize(vec3(-(dir.x + g.x * .85) * uGrow, 1., -(dir.y + g.y * .85) * uGrow)), N = normalize(normalMatrix * No), V = normalize(-vP); if (!gl_FrontFacing) N = -N;
  vec3 alb = texture2D(uPic, uw).rgb; float px = fwidth(lay), hi = smoothstep(9., 20., h);
  // the ground: the slice's own colours, darker and earthier in the pits, in layers; a line every five micrometres
  { float t = lay / 1.25, k = abs(fract(t) - .5) * 2., b = sin(floor(t) * 12.9898) * 43758.5453; b = fract(b); float soft = 1. - smoothstep(.5, 1.6, px / 1.25); vec3 r = alb * mix(vec3(.62, .44, .52), vec3(1.04, .94, .90), smoothstep(0., 13., h)); r *= 1. + soft * ((b - .5) * .26 + .12 * (smoothstep(.0, .3, k) - 1.)); r = mix(r, vec3(.90, .83, .84), hi * .45) * .92; alb = mix(alb, r, uGrow); }
  { float f = abs(fract(lay / 5. + .5) - .5) * 5., l = 1. - smoothstep(.09, .09 + max(px * 1.2, .06), f); l *= step(2.5, lay) * uLine * uGrow; alb *= 1. - .55 * l; }
  float ao = mix(1., nr.z, uGrow), kv = mix(1., inf.g, uGrow), band = exp(-max(h - uR, 0.) / .55) * step(.01, uR) * (1. - wet); alb *= 1. - .45 * band * uGrow;   // (wet just above the water)
#ifdef SHELL
  alb = mix(alb, vec3(.95, .50, .13) * (.75 + .5 * alb.g), uGold); ao = mix(ao, 1., .6); kv = mix(kv, 1., .5);
#endif
  float ca = 0.; if (dep > 0.) { vec2 c = vO.xz * .21 + w * .5; float a = texture(uGr, vec3(c, uT * .05)).x, b = texture(uGr, vec3(c.yx * 1.37 + .3, uT * .041 + .5)).x; ca = pow(1. - clamp(abs(a - b) * 5., 0., 1.), 3.); }
  vec3 c = lit(alb, N, V, vK, vY, ao, ao, kv * (1. + wet * (1.5 * ca * exp(-dep / 14.) - .25)), .0, mix(.10, .34, max(hi, band)) * uGrow);
  // under water: each colour dies away on its own, and the lake's own light stands in it
  vec3 vo = normalize(vV); vec3 T = exp(-max(dep, 0.) * uGrow * (1. + 1. / max(.42, sqrt(1. - (1. - vo.y * vo.y) * .565))) * vec3(.125, .034, .026)); vec3 deep = vLk.rgb * (.030 + .085 * exp(-max(dep, 0.) * .10)) + vec3(.002, .006, .014);
  c = mix(c, c * T + deep * (1. - T.r), wet);
  float gl = uLamp * (exp(-d * .42) * .85 + .07 * exp(-d * .12)); c += (mix(vec3(.10, .72, .66), vLk.rgb, uGrow) + .10) * gl * mix(.25, 1., uGrow) * (.35 + .9 * alb) * mix(vec3(1.), T, wet) * (1. + 1.4 * vLk.w * wet);
  // an island: what the water has closed round
  float isl = smoothstep(.0, .35, uR - esc) * (1. - wet) * step(.05, uR) * uIsle; c += isl * vec3(1.0, .46, .10) * (.022 + 1.3 * exp(-(h - uR) / .55) + .20 * exp(-(h - uR) / 3.5) + .5 * exp(-(uR - esc) / .5) * exp(-(h - uR) / 6.)) * (.3 + .7 * alb);
#ifdef SHELL
  c += uGold * alb * (.05 + .5 * pow(1. - max(dot(N, V), 0.), 2.));
#endif
  gl_FragColor = fin(c, 1.);
}`;
  const WATER_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; ${HEAD}${LK.GLSL.FIN}uniform vec3 uKeyC, uSkyC; ${WAVE}${SKYL}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float d = length(vO.xz - vS.xy), e = uR - d; vec3 vo = normalize(vV); vec2 w = wave(vO.xz, uT) * mix(.25, 1., smoothstep(0., 2.5, e)) * mix(.30, 1., smoothstep(.05, .5, vo.y)); vec3 N = normalize(vec3(w.x * .20, 1., w.y * .20)); float nv = max(dot(N, vo), .02), F = .02 + .98 * pow(1. - nv, 5.);
  vec3 R = reflect(-vo, N); R.y = abs(R.y); vec3 sk = heaven(R); float fl = length(R.xz) * uGrow - R.y;
  // the land in the mirror: a ray over ground that is nowhere steeper than one in one may go as far as it is above it
  if (fl > .02) { vec3 p = vec3(vO.x, uR, vO.z); float t = .4, g = 9.; bool on = false; for (int i = 0; i < TRACE; i++) { vec3 s = p + R * t; vec2 u = (s.xz - uBox.xy) * uBox.z; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) break; g = s.y - textureLod(uInf, u, 0.).b * 64.; if (g < .25 || (i == TRACE - 1 && g < 2.5)) { on = true; sk = textureLod(uPic, u, 3.).rgb * (uKeyC * .62 * textureLod(uInf, u, 1.).g + uSkyC * 1.1); break; } t += max(g / max(fl, .12), .35); } }
  vec3 c = sk * F; float sp = max(dot(R, uKey), 0.); c += vec3(5.2, 2.9, 1.5) * pow(sp, 700.) * 2. * step(.0, vo.y);
  float pw = fwidth(e), foam = 1. - smoothstep(.10, .10 + max(1.4 * pw, .16), e), in1 = exp(-e * 1.1) * .20; vec3 fo = mix(vec3(.50, .55, .62), vLk.rgb * 1.3 + .06, .5) * .62; float a = clamp(foam * .85 + in1, 0., 1.); a = min(a + vLk.w * .10, 1.);
  c = c * (1. - a) + fo * a; gl_FragColor = vec4(fin(c, 1.).rgb, clamp(F + a, 0., 1.));
}`;
  const add = (v, f, o = {}) => soft => { const m = LK.mat(set, v, f, U, { side: o.side, defines: Object.assign({}, o.def, soft ? { DISSOLVE: 1 } : {}) }); if (o.clear) { m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.depthWrite = !!o.depth; } return m; };
  const land = LK.show(set, new THREE.Mesh(fan), add(VERT, LAND_F)), shell = LK.show(set, new THREE.Mesh(fan), add(VERT, LAND_F, { def: { SHELL: 1 }, side: THREE.DoubleSide })), water = LK.show(set, new THREE.Mesh(fan), add(VERT, WATER_F, { def: { WATER: 1, TRACE: 14 }, clear: true, depth: true })); land.name = 'land'; shell.name = 'tops'; water.name = 'water'; water.renderOrder = 2;

  // ---- the cut sides, of the ground and of the water ----
  const BASE = 9, wall = (top) => { const p = [], s = [], i = []; let q = 0; for (let e = 0; e < rimN.length; e++) { for (let k = 0; k < rimN[e]; k++, q++) { const x = rim[6 * q], z = rim[6 * q + 1], d = rim[6 * q + 2], v = p.length / 4, w = [rim[6 * q + 4], rim[6 * q + 3], rim[6 * q + 5]]; p.push(x, z, d, 0, x, z, d, 1); s.push(...w, ...w); if (k) i.push(v - 2, v - 1, v, v - 1, v + 1, v); } } const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(i); return g; }, side4 = wall();
  const SIDE_V = `attribute vec4 aV; attribute vec3 aS; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall; uniform vec3 uKey; varying vec3 vO, vK, vY, vP, vN; varying vec3 vLk; varying float vD;
void main() {
  float d = aV.z;
#ifdef WATER
  float y = mix(min(d, uR), uR, aV.w) * uGrow;
#else
  float y = mix(${(-BASE).toFixed(1)} * mix(.10, 1., uGrow), d * uGrow, aV.w);
#endif
  vD = d; vO = vec3(aV.x, y, aV.y); vLk = uLake[int(aS.y + .5)].rgb; vec4 mv = modelViewMatrix * vec4(vec3(aV.x - uMid.x, y * uTall, aV.y - uMid.y) * uBox.w, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * vec3(aS.x, 0., aS.z); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
}`;
  const SIDE_F = `uniform float uA; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vN; varying vec3 vLk; varying float vD; ${HEAD}${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; float h = vO.y, s = vO.x + vO.z;
#ifdef WATER
  if (vD >= uR) discard; float up = uR * uGrow - h, w = fwidth(h) * 1.5; vec3 c = vLk * (.04 + .16 * exp(-up * .16)) + vec3(.002, .006, .014); c += (vLk + .15) * .6 * (1. - smoothstep(w, w * 2. + .12, up)) * .9; c += vec3(.55, .5, .7) * .06 * pow(1. - max(dot(N, V), 0.), 3.); float a = .80; gl_FragColor = vec4(fin(c, 1.).rgb * a, a);
#else
  float lay = h + .9 * (texture(uGr, vec3(s * .010, h * .03, .3)).x - .5) + .3 * (texture(uGr, vec3(s * .06, h * .05, .6)).x - .5), px = fwidth(lay), t = lay / 1.25, b = fract(sin(floor(t) * 12.9898) * 43758.5453), k = abs(fract(t) - .5) * 2., soft = 1. - smoothstep(.5, 1.6, px / 1.25); vec4 g = texture(uGr, vec3(s * .05, h * .11, .2)) - .5;
  vec3 alb = mix(vec3(.16, .055, .095), mix(vec3(.50, .19, .28), vec3(.80, .60, .60), smoothstep(8., 30., h)), smoothstep(-8., 4., h)); alb *= 1. + soft * ((b - .5) * .34 + .10 * (smoothstep(0., .3, k) - 1.)) + .35 * g.x;
  float f = abs(fract(lay / 5. + .5) - .5) * 5., l = 1. - smoothstep(.10, .10 + max(px * 1.2, .06), f); alb *= 1. - .5 * l * step(2.5, lay) * uLine; N = normalize(N + vY * g.y * .5);
  vec3 c = lit(alb, N, V, vK, vY, .55 + .45 * smoothstep(-9., 12., h), .8, .9, 0., .12); float under = step(h, uR * uGrow) * step(.01, uR); c = mix(c, c * .6, under * step(vD, uR)); c += vec3(.9, .5, .45) * .05 * (1. - smoothstep(0., max(px, .1) * 2., vD * uGrow - h)); gl_FragColor = fin(c, 1.);
#endif
}`;
  const cut = LK.show(set, new THREE.Mesh(side4), add(SIDE_V, SIDE_F, { side: THREE.DoubleSide })), cutW = LK.show(set, new THREE.Mesh(side4), add(SIDE_V, SIDE_F, { side: THREE.DoubleSide, def: { WATER: 1 }, clear: true })); cut.name = 'cut side'; cutW.name = 'cut water'; cutW.renderOrder = 3;

  // ---- the cells: a lamp at the bottom of each pit ----
  const lampG = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 2); lampG.setAttribute('position', ico.attributes.position); { const p = new Float32Array(4 * n), r = K.rng(8); for (let i = 0; i < n; i++) p.set([site[2 * i], site[2 * i + 1], 1.55 + .35 * r(), i], 4 * i); lampG.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); lampG.instanceCount = n; }
  const LAMP_V = `attribute vec4 iP; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall, uLamp; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec3 vC; varying float vH, vW;
void main() { float r = iP.z * uBox.w * smoothstep(0., .25, uLamp); vec3 c = vec3(iP.x - uMid.x, iP.z * mix(.5, 1.25, uGrow) * uTall, iP.y - uMid.y) * uBox.w; vec4 mv = modelViewMatrix * vec4(c + position * r, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * position; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vec4 l = uLake[int(iP.w + .5)]; vC = mix(vec3(.10, .72, .66), l.rgb, uGrow); vW = l.w; vH = max(uR - iP.z * 1.2, 0.) * uGrow; }`;
  const LAMP_F = `uniform float uA, uLamp; varying vec3 vN, vP, vK, vY; varying vec3 vC; varying float vH, vW; ${LK.GLSL.FIN}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); float f = max(dot(N, V), 0.); vec3 c = mix(vC, vec3(.95, .97, 1.), .30 + .35 * f * f) * (.55 + 1.5 * f * f) * uLamp; c *= exp(-vH * vec3(.10, .022, .016)); c += vec3(.4) * pow(max(dot(N, normalize(vK + V)), 0.), 60.) * exp(-vH * .2); gl_FragColor = fin(c, 1.); }`;
  const lamps = LK.show(set, new THREE.Mesh(lampG), add(LAMP_V, LAMP_F)); lamps.name = 'cells'; ico.dispose();

  // ---- the threads: up from each cell, bent to the pass where its lake joins the next, one trunk at the end ----
  const TOPR = 60, tubes = (() => {
    const P = [], N4 = [], I = [], SD = 6, sm = k => k * k * (3 - 2 * k);
    for (let q = 0; q < n + nJ; q++) {
      const r0 = when[q], u = up[q], r1 = u < 0 ? TOPR : when[u]; if (r1 - r0 < 1e-4) continue; const x0 = where[2 * q], z0 = where[2 * q + 1], x1 = u < 0 ? x0 : where[2 * u], z1 = u < 0 ? z0 : where[2 * u + 1], seg = Math.max(3, Math.min(16, Math.ceil(Math.hypot(x1 - x0, z1 - z0) * .9 + (r1 - r0) * .4))), rad = .22 + .10 * Math.sqrt(size[q]), base = P.length / 4;
      for (let k = 0; k <= seg; k++) { const t = k / seg, s = sm(t), ds = 6 * t * (1 - t) / Math.max(r1 - r0, .01), x = lerp(x0, x1, s), z = lerp(z0, z1, s), y = lerp(r0, r1, t); let tx = (x1 - x0) * ds, tz = (z1 - z0) * ds, ty = 1; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; let ax = ty, ay = -tx, az = 0; const m = Math.hypot(ax, ay) || 1; ax /= m; ay /= m; const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
        for (let j = 0; j < SD; j++) { const a = j / SD * 6.28319, c = Math.cos(a), d = Math.sin(a); P.push(x, y, z, rad); N4.push(ax * c + bx * d, ay * c + by * d, az * c + bz * d, col[q]); if (k) { const v = base + (k - 1) * SD + j, w = base + (k - 1) * SD + (j + 1) % SD; I.push(v, v + SD, w, w, v + SD, w + SD); } } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(P), 4)); g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(N4), 4)); g.setIndex(I); return g;
  })();
  const TREE_V = `attribute vec4 aV, aN; uniform vec4 uBox; uniform vec2 uMid; uniform float uGrow, uTall, uTop; uniform vec3 uKey, uHue[6]; varying vec3 vN, vP, vK, vY, vC; varying float vT, vH;
void main() { float y = min(aV.y, uTop); vec3 q = vec3(aV.x, y, aV.z) + aN.xyz * aV.w * step(aV.y, uTop + .001); vec4 mv = modelViewMatrix * vec4(vec3(q.x - uMid.x, q.y * uTall, q.z - uMid.y) * uBox.w, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = uHue[int(aN.w + .5)]; vT = aV.y - uTop; vH = y; }`;
  const TREE_F = `uniform float uA; varying vec3 vN, vP, vK, vY, vC; varying float vT, vH; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (vT > 0.) discard; vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; vec3 c = lit(vC * .8 + .05, N, V, vK, vY, 1., 1., 1., .2, .6) * .7 + vC * (.35 + 2.4 * exp(vT * .8)); gl_FragColor = fin(c, 1.); }`;
  U.uHue = { value: hue.map(LK.V3) };
  const tree = LK.show(set, new THREE.Mesh(tubes), add(TREE_V, TREE_F, { side: THREE.DoubleSide })); tree.name = 'threads';

  const big = (() => { let b = 0; for (let i = 0; i < loops.length / 4; i++) if (loops[4 * i + 1] - loops[4 * i] > loops[4 * b + 1] - loops[4 * b]) b = i; return b; })(), G = new THREE.Group(); G.add(land, shell, water, cut, cutW, lamps, tree); set.group.add(G);
  // (a flat slice lies in even, neutral light; as the land grows, evening comes)
  const mix3 = (u, a, b, k) => u.value.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)), DAY = LAND_DAY, EVE = [[3.1, 1.62, .86], [.115, .150, .345], [.105, .050, .085]];
  return {
    G, U, at, lakes: { up, when, size, where, n, col, hue }, passes: joins, loops, site, mid: [mx, mz], side,
    mountain: at(loops[4 * big + 2], loops[4 * big + 3], loops[4 * big + 1]), top: at(mx, mz, 60), left: at(lox, mz, 14),
    tick(v) {
      const g = clamp(v.grow, 0, 1), r = Math.max(0, v.r), dry = v.dry > .5;
      U.uGrow.value = g; mix3(U.uKeyC, DAY[0], EVE[0], g); mix3(U.uSkyC, DAY[1], EVE[1], g); mix3(U.uGndC, DAY[2], EVE[2], g); BACK.want = Math.max(BACK.want, g * v.dusk); U.uR.value = r; U.uLamp.value = v.lamp; U.uIsle.value = v.isle; U.uLine.value = v.line; U.uGold.value = v.gold; U.uTall.value = v.tall; U.uTop.value = v.top; dye(r);
      land.visible = cut.visible = !dry; shell.visible = dry && v.gold > .01; water.visible = r > .02 && !dry; cutW.visible = water.visible && g > .05; tree.visible = v.tree > .5 && v.top > .05; lamps.visible = v.lamp > .01;
    },
  };
}
SETS.land = function (K) {
  const set = K.newSet('land'), L = landOf(K, set, 'land', '', LK.file('land'), LAND_UM), v = {};
  return Object.assign(set, {
    params: { land_a: 0, land_grow: 0, land_r: 0, land_lamp: 1, land_isle: 1, land_dry: 0, land_gold: 0, land_tree: 0, land_top: 0, land_tall: 1, land_line: 0 }, land: L,
    update(S) { for (const k of ['grow', 'r', 'lamp', 'isle', 'line', 'dry', 'gold', 'tree', 'top', 'tall']) v[k] = S['land_' + k]; v.dusk = S.land_a; L.tick(v); },
    anchors: { mountain: L.mountain, top: L.top, left: L.left },
    cam: { default: [-18, 34, 3.6, 0, .10, 0], flat: [0, 62, 3.4, 0, 0, 0], low: [-28, 17, 3.0, -.05, .16, 0], close: [-34, 24, 1.7, -.28, .10, -.10], over: [8, 58, 3.4, 0, .05, 0], lake: [30, 14, 2.5, -.1, .18, -.1] },
    controls: [], explore() { return {}; },
  });
};
SETS.land.prep = () => LK.need('land') && LK.pics('land', [['pic', { srgb: 1 }], ['nrm', {}], ['inf', {}]]);
