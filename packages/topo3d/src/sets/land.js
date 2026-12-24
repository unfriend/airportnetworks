// The land of the poster's patch (src/models/land.py, data/land.bin): the height of the ground is the distance to the nearest
// cell, in micrometres. Water at the height r covers exactly the balls of radius r round the cells: lakes are pieces, islands
// are loops. Every region round a cell is a fan of triangles, exact along each ray, and the water is the same fan cut off at r:
// its shore is the outline of the balls to the digit. Whose lake a cell is in at r comes from the land's own passes (joins).
//   land_grow  0 the flat slice, 1 the land        land_r     the water's height (um), 0 none
//   land_lamp  the cells' lamps                    land_isle  how much an island shines
//   land_thin  the land falls away, 0 to 1
//   land_dry   0 the whole land, 1 only what is left when it goes: every island's own top, in gold (land_gold: grown so far up the ruler, 0 to 1)
//   land_tree  the threads: a strand up from each cell, bundled where two lakes join, up to the height land_top (0 to 1 on the ruler)
//   land_rule  0 the true height, 1 heights on the poster's ruler (1.5 to 60 um, logarithmic: the tops' axis, sets/tops.js)
//   land_bars  0 the islands' lives where they stand, 1 side by side on one axis (land_barA how much they show, land_spin turns them)
//   land_line  the lines every 5 um      land_bare  1 the ground gone dark: only the places of the cells
//   land_plumb a line from the great mountain's top down to its nearest cell, with a mark every 5 um (0 none, 1 all the way)
//   land_join  how much two lakes light up as they join, 0 to 1 (0 while the water falls)
const LAND_H = 140, LAND_SLOT = 3.4, LAND_DAY = [[1.35, 1.32, 1.28], [.40, .42, .46], [.30, .30, .32]], LAND_UM = 1 / 87, LAND_COL = ['#1fc7c0', '#2f8fff', '#5468ff', '#18b8a4', '#7f74ff', '#38c3f5'];
// landOf(K, set, file, pre, H, UM): a land from a file's arrays (their names after pre), its head H, UM units a micrometre; its
// meshes in one group (G) and tick(v): grow, r, lamp, isle, line, dry, gold, tree, top, rule, bars, barA, spin, dusk
const LAND_KEYS = ['grow', 'r', 'lamp', 'isle', 'line', 'dry', 'gold', 'tree', 'top', 'rule', 'thin', 'bars', 'barA', 'spin', 'sweep', 'bare', 'plumb', 'join'].map(k => [k, 'land_' + k]);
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
  const swell = x => 2.16 * Math.exp(-x) * (1 - Math.exp(-2.86 * x));   // (up in a few frames, then slowly down: at once it was a blink)
  let lakeR = -1, lakeJ = 1;   // (jn: how much two lakes light up as they join: not when the water falls again, where that light would come slowly and go at once)
  function dye(r, jn = 1) {
    if (r === lakeR && jn === lakeJ) return; lakeR = r; lakeJ = jn;
    for (let i = 0; i < n; i++) {
      let q = i, c = hue[col[i]], x = c[0], y = c[1], z = c[2], up1 = 0;
      while (up[q] >= 0 && when[up[q]] <= r) { q = up[q]; const d = hue[col[q]], k = clamp((r - when[q]) / (.35 + .07 * when[q]), 0, 1), s = k * k * (3 - 2 * k); x += (d[0] - x) * s; y += (d[1] - y) * s; z += (d[2] - z) * s; up1 = Math.max(up1, swell((r - when[q]) / (.25 + .05 * when[q]))); }   // (the brightest of its joinings: a newer one starts from nothing, and the light would drop)
      lake[i].set(x, y, z, jn * up1);
    }
  }

  // ---- the fans ----
  const nV = ring.length / 2, V = new Float32Array(4 * (nV + 2 * n)), S = new Float32Array(3 * (nV + 2 * n)), ix = [], tri = [];
  { let v = 0, q = 0; for (let i = 0; i < n; i++) { const c = v, sx = site[2 * i], sz = site[2 * i + 1], put = (x, z, d) => { V.set([x, z, d, 0], 4 * v); S.set([sx, sz, i], 3 * v); return v++; }; put(sx, sz, 0); const m = count[i], f = v; for (let k = 0; k <= m; k++) { const j = q + k % m, x = lox + ring[2 * j] / 65535 * side, z = loz + ring[2 * j + 1] / 65535 * side; put(x, z, Math.hypot(x - sx, z - sz)); } for (let k = 0; k < m; k++) (tri[i] = tri[i] || []).push(c, f + k + 1, f + k); q += m; } }
  // (the nearest to the seat first, so that what stands behind them is never coloured in)
  Array.from({ length: n }, (_, i) => i).sort((a, b) => site[2 * b + 1] - site[2 * a + 1]).forEach(i => { for (const j of tri[i]) ix.push(j); });
  const fan = new THREE.BufferGeometry(); fan.setAttribute('aV', new THREE.BufferAttribute(V, 4)); fan.setAttribute('aS', new THREE.BufferAttribute(S, 3)); fan.setIndex(ix);
  // the islands' tops alone: of each triangle of a fan only what stands above the water that cuts it off (the exact edge is the shader's)
  const caps = () => {
    const e = A('top'), p = [], s = [], ix = [], hm = [], mL = loops.length / 4; let q = 0;
    for (let i = 0; i < n; i++) { const m = count[i], sx = site[2 * i], sz = site[2 * i + 1], R = j => { const x = lox + ring[2 * j] / 65535 * side, z = loz + ring[2 * j + 1] / 65535 * side; return [x, z, Math.hypot(x - sx, z - sz), e[j] / 1000]; };
      for (let k = 0; k < m; k++) { const a = R(q + k), b = R(q + (k + 1) % m), low = Math.min(a[2] - a[3] > .3 ? a[3] : 1e9, b[2] - b[3] > .3 ? b[3] : 1e9); if (low > 1e8) continue; const v = p.length / 4; { const c = a[2] > b[2] ? a : b; let h = 0, g = 1e9; for (let l = 0; l < mL; l++) { const w = Math.hypot(loops[4 * l + 2] - c[0], loops[4 * l + 3] - c[1]) - loops[4 * l + 1] + c[2] + (loops[4 * l + 1] < c[2] - .2 || loops[4 * l] > low + 1.5 ? 1e3 : 0) - .02 * (loops[4 * l + 1] - loops[4 * l]); if (w < g) { g = w; h = l; } } for (let z = 0; z < 4; z++) hm.push(loops[4 * h + 2], loops[4 * h + 3], loops[4 * h]); }   // (its own island: the summit whose slope it lies on)
        for (const c of [a, b]) for (const f of [1, Math.min(1, Math.max(0, low - .1) / c[2])]) { p.push(sx + (c[0] - sx) * f, sz + (c[1] - sz) * f, c[2] * f, 0); s.push(sx, sz, i); } ix.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }
      q += m; }
    const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(ix);
    g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(hm), 3)); return g;
  };
  const U = {
    uKey: { value: sun }, uKeyC: { value: LK.V3([3, 2, 1]) }, uSkyC: { value: LK.V3([.2, .3, .5]) }, uGndC: { value: LK.V3([.2, .1, .1]) }, uRimC: { value: LK.V3([.20, .18, .34]) }, uThru: { value: LK.V3([1, .4, .3]) },
    uPic: { value: LK.pic(file, pre + 'pic') }, uNrm: { value: LK.pic(file, pre + 'nrm') }, uInf: { value: LK.pic(file, pre + 'inf') }, uBox: { value: new THREE.Vector4(lox, loz, 1 / side, UM) }, uMid: { value: new THREE.Vector2(mx, mz) }, uLake: { value: lake },
    uGrow: { value: 0 }, uR: { value: 0 }, uLamp: { value: 1 }, uIsle: { value: 0 }, uLine: { value: 0 }, uDry: { value: 0 }, uGold: { value: 0 }, uTall: { value: 0 }, uTop: { value: 0 }, uBars: { value: 0 }, uBarA: { value: 0 }, uSpin: { value: 0 }, uSweep: { value: 0 }, uLive: { value: 1 }, uThin: { value: 0 }, uDye: { value: new THREE.Vector4(0, 0, 0, 0) }, uBare: { value: 0 }, uPlA: { value: 0 }, uPl: { value: new THREE.Vector4(0, 0, 1, 1) },
  };
  { let b = 0; for (let i = 0; i < loops.length / 4; i++) if (loops[4 * i + 1] - loops[4 * i] > loops[4 * b + 1] - loops[4 * b]) b = i; const x = loops[4 * b + 2], z = loops[4 * b + 3]; let w = 0, e = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(site[2 * i] - x, site[2 * i + 1] - z); if (d < e) { e = d; w = i; } } U.uPl.value.set(x, z, site[2 * w], site[2 * w + 1]); }
  const RULE = `float rule(float d) { return ${LAND_H.toFixed(1)} * clamp(log(max(d, 1.5) / 1.5) / 3.68888, 0., 1.05); }
`;
  const HEAD = `uniform sampler2D uPic, uNrm, uInf; uniform vec4 uBox; uniform vec2 uMid; uniform float uGrow, uR, uLamp, uIsle, uLine, uTall, uT, uDry, uGold, uLive, uThin, uBare, uPlA; uniform vec4 uDye, uPl;
vec3 dyed(vec3 c) { return mix(c, uDye.rgb * (.10 + 1.5 * dot(c, vec3(.34, .40, .26))), uDye.a); }
`;
  const VERT = `attribute vec4 aV; attribute vec3 aS; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall; uniform vec3 uKey; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; varying float vE; ${RULE}
#ifdef PRESS
attribute vec3 aH; uniform float uBarA; varying float vPr, vBo;
#endif
void main() {
  vec3 o = vec3(aV.x, aV.z, aV.y); int i = int(aS.z + .5);
#ifdef WATER
  vE = max(uR - o.y, 0.); float k = min(1., uR / max(o.y, .001)); o = vec3(mix(aS.xy, o.xz, k), 0.).xzy; o.y = uR; vec3 q = vec3(o.x, uR * uGrow, o.z);
#else
  vE = 0.; vec3 q = vec3(o.x, o.y * uGrow, o.z);
#endif
  vO = o; vS = aS; vLk = uLake[i]; vec3 p = (vec3(q.x - uMid.x, mix(q.y, rule(o.y), uTall), q.z - uMid.y)) * uBox.w;
#ifdef PRESS
  { float k = clamp(uBarA * 1.25, 0., 1.); k = k * k * (3. - 2. * k); vPr = k; vBo = aH.z; vec2 e = (o.xz - aH.xy); float l = length(e); p.xz = (aH.xy - uMid + e * mix(1., min(1., 1.7 / max(l, .01)), k)) * uBox.w; }
#endif
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vV = (transpose(mat3(modelViewMatrix)) * -mv.xyz);
}`;
  const WAVE = `
vec2 wave(vec2 p, float t, float fx) { vec3 a = texture(uGr, vec3(p * .055 + t * vec2(.011, .007), t * .021)).xyz - .5, b = texture(uGr, vec3(p.yx * .131 - t * vec2(.017, -.012), t * .034 + .4)).xyz - .5; vec2 w = a.xy * .8 + b.xy * .5; if (fx < .8) w += (textureLod(uGr, vec3(p * .33 + t * vec2(-.03, .021), t * .06 + .7), log2(max(fx * 6.6, 1.))).xy - .5) * .28 * (1. - smoothstep(.45, .8, fx)); return w; }
`;
  // the light of an evening behind the land: what the water mirrors
  const SKYL = `vec3 heaven(vec3 d) { float u = max(d.y, 0.); vec3 c = mix(vec3(.62, .27, .21), vec3(.16, .13, .32), smoothstep(.0, .34, u)); c = mix(c, vec3(.020, .040, .14), smoothstep(.25, .95, u)); float s = max(dot(d, uKey), 0.); return c * (.55 + .45 * smoothstep(-.8, .6, dot(d.xz, uKey.xz))) + vec3(1.6, .75, .35) * pow(s, 9.) * .40; }
`;
  // what polished gold sees: a bright low sky all round, night above, the dark ground below
  const GOLDL = `vec3 goldEnv(vec3 R) { float y = R.y; vec3 c = heaven(vec3(R.x, max(y, 0.) * .9 + .02, R.z)) * 1.75; float bar = smoothstep(.10, .22, y) * (1. - smoothstep(.34, .52, y)); c += vec3(.95, .80, .62) * bar * (.35 + .65 * smoothstep(-.4, .7, dot(normalize(R.xz + 1e-4), vec2(.62, .78)))) * .75; return mix(vec3(.040, .018, .016), c, smoothstep(-.22, .10, y)); }
`;
  // the ground's noise, its level of detail given (so that it may be read inside a branch): nz(place, scale, what a pixel spans)
  const NOISE = `vec4 nz(vec3 p, float k, float fx) { return textureLod(uGr, p, log2(max(fx * k * 20., 1.))) - .5; }
`;
  const LAND_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; ${HEAD}${LK.GLSL.FIN}${LK.GLSL.LIGHT}${WAVE}${NOISE}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 q = vO.xz - vS.xy; float d = length(q), h = d, dep = (uR - h) * step(.001, uR), wet = smoothstep(-.05, .12, dep); vec2 dir = q / max(d, .001) * smoothstep(0., 1.4, d), uv = (vO.xz - uBox.xy) * uBox.z;
  vec2 w = vec2(0.); if (dep > 0.) w = (textureLod(uGr, vec3(vO.xz * .055 + uT * vec2(.011, .007), uT * .021), 0.).xy - .5) * .8 + (textureLod(uGr, vec3(vO.zx * .131 - uT * vec2(.017, -.012), uT * .034 + .4), 0.).xy - .5) * .5; vec2 uw = uv + w * .0065 * clamp(dep * .4, 0., 1.);
  vec4 nr = texture2D(uNrm, uw), inf = texture2D(uInf, uv); float esc = inf.r * 50.;
#ifdef THIN
  { float tn = uThin * 1.25; if (tn > .001 && texture(uGr, vec3(vO.xz * .013, .2)).x * .5 + texture(uGr, vec3(vO.xz * .05, .6)).x * .28 + grid(gl_FragCoord.xy) * .10 + .12 < tn) discard; }
#endif
  float fx = length(fwidth(vO.xz)), f2 = 1. - smoothstep(.5, 1.6, fx), f3 = 1. - smoothstep(.12, .45, fx); f3 *= 1. - smoothstep(1.5, 3., dep); f2 *= 1. - smoothstep(6., 12., dep); vec4 n1 = nz(vec3(vO.xz * .021, h * .021 + .1), .021, fx), n2 = vec4(0.), n3 = vec4(0.); if (f2 > .01) n2 = nz(vec3(vO.zx * .083 + .3, h * .083), .083, fx);   // (what the water above hides is not worked out)
  if (f3 > .01) n3 = nz(vec3(vO.xz * .31 + .7, h * .31), .31, fx);
  vec2 g = (nr.xy - .5) * 3. + n1.yz * .9 + n2.yz * 1.1 * f2 + n3.yz * .9 * f3; float lay = h + 2.2 * n1.x + .7 * n2.x + .25 * n3.x * f3;
  vec3 alb = texture2D(uPic, uw).rgb; alb = mix(alb, vec3(.62, .30, .42), smoothstep(-.02, .06, alb.b - alb.r) * smoothstep(2.6, 6., h) * uGrow);   // (a nucleus is not drawn out up a slope)
  float px = 0., hi = smoothstep(9., 20., h);
  // the ground: the slice's own colours turned to rock laid down in beds, each bed a step further from the cells; its ledges weather unevenly
  float step1 = 0.;
  { vec2 dr = q / max(d, .001); float gu = 0.; if (h > 3. && dep < 16.) gu = nz(vec3(dr * 1.35 - vS.yx * .017, h * .012), 1.35 / d, fx).y * smoothstep(3., 12., h) * (1. - smoothstep(9., 16., dep));   // (shallow gullies run down the slope and bend the beds)
    lay = h + 1.5 * n1.x + 1.7 * gu + .55 * n2.x * f2; px = fwidth(lay); float t = lay / 2.3 + .55 * sin(lay * .61), s = fract(t), b0 = fract(sin(floor(t) * 12.9898) * 43758.5453), b1 = fract(sin((floor(t) + 1.) * 12.9898) * 43758.5453), w = clamp(px / 2.3, .05, .5), soft = 1. - smoothstep(.30, .9, px / 2.3), bed = mix(.5, mix(b0, b1, smoothstep(1. - 2. * w, 1., s)), soft);
    float lam = .5 + .5 * sin(lay * 9.5 + 3. * n2.y); lam = mix(.5, lam, 1. - smoothstep(.10, .34, px)); step1 = (smoothstep(.0, .22, s) - smoothstep(.60, 1., s)) * soft;
    vec3 lo = mix(vec3(.46, .21, .27), vec3(.70, .40, .40), bed), mid = mix(vec3(.50, .27, .30), vec3(.86, .62, .50), bed), top = mix(vec3(.62, .47, .50), vec3(.93, .87, .82), smoothstep(.15, .7, bed)); vec3 stone = mix(mix(lo, mid, smoothstep(6., 16., h)), top, smoothstep(14., 27., h + 5. * (b0 - .5) * soft));
    stone *= (.90 + .16 * lam) * (1. + .75 * n3.x * f3 + .45 * n2.y * f2) * (1. + .5 * gu) * mix(1., .70, (1. - smoothstep(.0, .16, s)) * soft); alb = mix(alb, stone, uGrow * mix(smoothstep(1.2, 7., h) * .85, 1., smoothstep(5., 10., h))); g += vec2(-dr.y, dr.x) * gu * 1.5; hi = hi * .35; }
  { float ph = fwidth(h), f = abs(fract(h / 5. + .5) - .5) * 5., l = 1. - smoothstep(.07, .07 + max(ph * 1.2, .06), f); l *= step(2.5, lay) * uLine * uGrow; alb *= 1. - .34 * l; }
  alb = mix(alb, vec3(.010, .012, .020), uBare);
  float sl = uGrow * mix(1., ${(LAND_H / 3.68888).toFixed(3)} / max(h, 1.5), uTall); sl *= 1. + .75 * step1 * smoothstep(3., 9., h) * uGrow; vec3 No = normalize(vec3(-(dir.x + g.x * .85) * sl, 1., -(dir.y + g.y * .85) * sl)), N = normalize(normalMatrix * No), V = normalize(-vP); if (!gl_FrontFacing) N = -N;
  float ao = mix(1., nr.z, uGrow), kv = mix(1., inf.g, uGrow), band = exp(-max(h - uR, 0.) / .55) * step(.01, uR) * (1. - wet); alb *= 1. - .45 * band * uGrow;   // (wet just above the water)
  float ca = 0.; if (dep > 0. && dep < 15.) { vec2 c = vO.xz * .105 + w * .35; float a = texture(uGr, vec3(c, uT * .05)).x, b = texture(uGr, vec3(c.yx * 1.37 + .3, uT * .041 + .5)).x; ca = pow(1. - clamp(abs(a - b) * 4., 0., 1.), 2.) * smoothstep(0., 2.5, dep) * (1. - smoothstep(9., 15., dep)); }
  vec3 c = lit(alb, N, V, vK, vY, ao, ao, kv * (1. + wet * (1.0 * ca * exp(-dep / 14.) - .22)), .0, mix(.10, .34, max(hi, band)) * uGrow);
  // under water: each colour dies away on its own, and the lake's own light stands in it
  vec3 vo = normalize(vV); vec3 T = exp(-max(dep, 0.) * uGrow * (1. + 1. / max(.42, sqrt(1. - (1. - vo.y * vo.y) * .565))) * vec3(.125, .034, .026)); vec3 deep = vLk.rgb * (.030 + .085 * exp(-max(dep, 0.) * .10)) + vec3(.002, .006, .014);
  c = mix(c, c * T + deep * (1. - T.r), wet);
  float gn = exp(-d * .62) * .95, gw = .10 * exp(-d * .16); c += ((mix(vec3(.10, .72, .66), vLk.rgb, uGrow) + .10) * gn + vec3(.24, .46, .62) * gw) * uLamp * mix(mix(.25, .8, uBare), 1., uGrow) * (.35 + .9 * alb) * mix(vec3(1.), T, wet) * (1. + 1.4 * vLk.w * wet);
  { float tied = (1. - smoothstep(.0, 1.1, uR - esc)) * (1. - wet) * smoothstep(9., 13., uR) * uIsle; c *= mix(vec3(1.), vec3(.34, .36, .50), tied); }   // (what is dry but still hangs on the edge of the piece lies in dusk)
  // an island: what the water has closed round
  float isl = smoothstep(.0, 1.1, uR - esc) * (1. - wet) * step(.05, uR) * uIsle; c += isl * vec3(1.0, .46, .10) * (.022 + 1.3 * exp(-max(h - uR, 0.) / .55) + .20 * exp(-max(h - uR, 0.) / 3.5) + .5 * exp(-max(uR - esc, 0.) / .5) * exp(-max(h - uR, 0.) / 6.)) * (.3 + .7 * alb);
  if (uPlA > .001) { vec2 ba = uPl.zw - uPl.xy, pa = vO.xz - uPl.xy; float k = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.), e = length(pa - ba * k), pw = max(fx * 1.1, .20), on = step(k, uPlA), ln = 1. - smoothstep(pw, pw * 2.2, e), tk = (1. - smoothstep(pw, pw * 2.2, abs(fract(h / 5. + .5) - .5) * 5.)) * (1. - smoothstep(2., 2.4, e)); c = mix(c, vec3(1.5, .86, .28), max(ln, tk) * on * .92); c += vec3(1., .55, .16) * (.10 * exp(-e * .55) + 1.2 * exp(-e * .7) * exp(-abs(k - uPlA) * 60.) * step(uPlA, .999)) * on; }
  gl_FragColor = fin(dyed(c), 1.);
}`;
  // an island's top in gold: the ground's own shape and folds, a mirror for the evening, a glow within
  const GOLD_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; ${HEAD}${LK.GLSL.FIN}${LK.GLSL.LIGHT}${SKYL}${GOLDL}${NOISE}${RULE}
varying float vPr, vBo;
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 q = vO.xz - vS.xy; float h = length(q); vec2 dir = q / max(h, .001), uv = (vO.xz - uBox.xy) * uBox.z, ed = min(uv, 1. - uv); vec4 inf = textureLod(uInf, uv, 0.);
  float up = uGold * 1.04 - rule(h) / ${LAND_H.toFixed(1)}; if (h - inf.r * 50. < .42 || min(ed.x, ed.y) < .035 || up < 0. || (vPr > .01 && h < vBo)) discard;
  float fx = length(fwidth(vO.xz)), f2 = 1. - smoothstep(.5, 1.6, fx); vec4 nr = texture2D(uNrm, uv), n2 = nz(vec3(vO.zx * .083 + .3, h * .083), .083, fx); float a2 = nz(vec3(dir * 1.35 - vS.yx * .017, h * .016), 1.35 / h, fx).y, a3 = nz(vec3(dir * 3.9 + vS.xy * .031, h * .050), 3.9 / h, fx).z * f2;
  vec2 g = (nr.xy - .5) * .9 + n2.yz * .55 * f2 + vec2(-dir.y, dir.x) * (a2 * 2.6 + a3 * .7) * smoothstep(4., 14., h); float sl = mix(1., ${(LAND_H / 3.68888).toFixed(3)} / max(h, 1.5), uTall) * (1. + 9. * vPr);
  vec3 No = normalize(vec3(-(dir.x + g.x * .85) * sl, 1., -(dir.y + g.y * .85) * sl)), N = normalize(normalMatrix * No), V = normalize(-vP); if (!gl_FrontFacing) { N = -N; No = -No; } float ag = .55 + .5 * n2.x, ao = mix(nr.z, 1., .6);
  vec3 c = lit(vec3(.95, .50, .13) * (.75 + .5 * ag), N, V, vK, vY, ao, ao, mix(inf.g, 1., .5), 0., .3), vw = normalize(vV), Rg = reflect(-vw, No); float fg = pow(1. - max(dot(N, V), 0.), 4.), th = max(dot(-vw, uKey), 0.); vec3 au = mix(vec3(1., .58, .20), vec3(1., .86, .62), fg) * (.80 + .3 * ag), env = goldEnv(Rg) + uKeyC * .55 * pow(max(dot(Rg, uKey), 0.), 9.);
  c = au * env * mix(.55, 1., nr.z) + c * .14 + vec3(1., .40, .085) * (.030 + .26 * th * th * th) + vec3(1., .50, .13) * (1.5 * exp(-(h - inf.r * 50. - .42) / .55) + .10 * exp(-(h - inf.r * 50.) / 5.)) + vec3(1., .62, .25) * 1.6 * exp(-up * 34.) * step(uGold, .999); gl_FragColor = fin(c, 1.);
}`;
  const WATER_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vV; varying vec4 vLk; varying vec3 vS; varying float vE; ${HEAD}${LK.GLSL.FIN}uniform vec3 uKeyC, uSkyC; ${WAVE}${SKYL}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float e = vE, fx = length(fwidth(vO.xz)); vec3 vo = normalize(vV); vec2 w = wave(vO.xz, uT, fx) / (1. + 1.6 * fx * fx) * mix(.25, 1., smoothstep(0., 2.5, e)) * mix(.30, 1., smoothstep(.05, .5, vo.y)); vec3 N = normalize(vec3(w.x * .20, 1., w.y * .20)); float nv = max(dot(N, vo), .02), F = .025 + .975 * pow(1. - nv, 3.7); { vec2 u = (vO.xz - uBox.xy) * uBox.z; vec2 q = min(u, 1. - u); F *= mix(.12, 1., smoothstep(.0, .085, min(q.x, q.y))); }
  vec3 R = reflect(-vo, N); R.y = abs(R.y); vec3 sk = heaven(R); float fl = length(R.xz) * uGrow - R.y;
  // the land in the mirror: a ray over ground that is nowhere steeper than one in one may go as far as it is above it
  if (fl > .02 && F > .075) { vec3 p = vec3(vO.x, uR, vO.z); vec2 bu = vec2(0.); float t = .4, best = 1e6, bt = 0.;   // (how near the ray passes, against how far it has come: the mirrored edge is soft)
    for (int i = 0; i < TRACE; i++) { if (uFin > .5 && i > 8) break; vec3 s = p + R * t; vec2 u = (s.xz - uBox.xy) * uBox.z; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) break; float g = s.y - textureLod(uInf, u, 0.).b * 64., k = g / (.7 + t * .09); if (k < best) { best = k; bu = u; bt = t; } if (g < 0.) break; t += max(g / max(fl, .12), .4 + t * .05); }
    vec2 eb = min(bu, 1. - bu); float cov = (1. - smoothstep(-.1, 1., best)) * smoothstep(.0, .05, min(eb.x, eb.y)) * smoothstep(.075, .13, F); if (cov > .003) sk = mix(sk, textureLod(uPic, bu, 3. + bt * .02).rgb * (uKeyC * .50 * textureLod(uInf, bu, 2.).g + uSkyC * 1.1), cov * .92); }
  vec3 c = sk * F; float sp = max(dot(R, uKey), 0.); c += vec3(5.2, 2.9, 1.5) * pow(sp, 700.) * 2. * step(.0, vo.y); if (uR < 24. && e > .1) { vec2 lw = textureLod(uGr, vec3(vO.xz * vec2(.016, .034) + uT * vec2(.004, .006), uT * .018), 1.).xy - .5, sw = textureLod(uGr, vec3(vO.xz * vec2(.060, .150) + uT * vec2(-.010, .014), uT * .03 + .5), 1.).xy - .5; lw = lw * .62 + sw * .20 / (1. + 3. * fx); vec3 N2 = normalize(vec3(lw.x, 1., lw.y)), R2 = reflect(-vo, N2); float q = max(dot(R2, normalize(vec3(-.16, .60, -.78))), 0.); c += vec3(1., .74, .62) * (.038 * smoothstep(.80, .99, q) + .095 * smoothstep(.955, .999, q)) * smoothstep(.1, 1.6, e) * (1. - smoothstep(14., 24., uR)); }
  vec2 od = normalize(vO.xz - vS.xy + 1e-4); float pw = fwidth(e), foam = 1. - smoothstep(.03, .03 + max(1.3 * pw, .12), e); if (foam > .002) foam *= (.30 + .70 * smoothstep(-.10, .12, textureLod(uGr, vec3(vO.xz * .09, uT * .02), 0.).x - .5)) * (.35 + .65 * smoothstep(-.6, .7, dot(od, -normalize(uKey.xz)))); float in1 = exp(-e * .9) * .07; vec3 fo = mix(vec3(.50, .55, .62), vLk.rgb * 1.3 + .06, .5) * .62; float a = clamp(foam * .60 + in1, 0., 1.); a = min(a + vLk.w * .10, 1.);
  c = c * (1. - a) + fo * a; gl_FragColor = vec4(fin(c, 1.).rgb, clamp(F + a, 0., 1.));
}`;
  const add = (v, f, o = {}) => soft => { const m = LK.mat(set, v, f, U, { side: o.side, defines: Object.assign({}, o.def, soft ? { DISSOLVE: 1 } : {}) }); if (o.clear) { m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.depthWrite = !!o.depth; } return m; };
  const land = LK.show(set, new THREE.Mesh(fan), add(VERT, LAND_F)), landT = pre ? new THREE.Group() : LK.show(set, new THREE.Mesh(fan), add(VERT, LAND_F, { def: { THIN: 1 } })), shell = pre ? new THREE.Group() : LK.show(set, new THREE.Mesh(caps()), add(VERT, GOLD_F, { side: THREE.DoubleSide, def: { PRESS: 1 } })), water = LK.show(set, new THREE.Mesh(fan), add(VERT, WATER_F, { def: { WATER: 1, TRACE: 14 }, clear: true, depth: true })); land.name = 'land'; shell.name = 'tops'; water.name = 'water'; water.renderOrder = 2;

  // ---- the cut sides, of the ground and of the water ----
  // the cut side turns gently: each corner's way out is its neighbours' too, as long as they look much the same way
  const rimS = new Float32Array(rim.length / 6 * 2); { const m = rim.length / 6; for (let i = 0; i < m; i++) { let a = 0, b = 0; for (let j = 0; j < m; j++) { const e = Math.hypot(rim[6 * i] - rim[6 * j], rim[6 * i + 1] - rim[6 * j + 1]); if (e < 16 && rim[6 * i + 4] * rim[6 * j + 4] + rim[6 * i + 5] * rim[6 * j + 5] > .30) { const w = Math.exp(-e * e / 90); a += w * rim[6 * j + 4]; b += w * rim[6 * j + 5]; } } const l = Math.hypot(a, b) || 1; rimS[2 * i] = a / l; rimS[2 * i + 1] = b / l; } }
  const BASE = 9, wall = (top) => { const p = [], s = [], i = []; let q = 0; for (let e = 0; e < rimN.length; e++) { for (let k = 0; k < rimN[e]; k++, q++) { const x = rim[6 * q], z = rim[6 * q + 1], d = rim[6 * q + 2], v = p.length / 4, w = [rimS[2 * q], rim[6 * q + 3], rimS[2 * q + 1]]; p.push(x, z, d, 0, x, z, d, 1); s.push(...w, ...w); if (k) i.push(v - 2, v - 1, v, v - 1, v + 1, v); } } const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(i); return g; }, side4 = wall();
  const SIDE_V = `attribute vec4 aV; attribute vec3 aS; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall; uniform vec3 uKey; varying vec3 vO, vK, vY, vP, vN; varying vec3 vLk; varying float vD; ${RULE}
void main() {
  float d = aV.z;
#ifdef WATER
  float y = mix(min(d, uR), uR, aV.w) * uGrow;
#else
  float y = mix(${(-BASE).toFixed(1)} * mix(.10, 1., uGrow), d * uGrow, aV.w);
#endif
  vD = d; vO = vec3(aV.x, y, aV.y); vLk = uLake[int(aS.y + .5)].rgb; vec4 mv = modelViewMatrix * vec4(vec3(aV.x - uMid.x, y < 0. ? y : mix(y, rule(y), uTall), aV.y - uMid.y) * uBox.w, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * vec3(aS.x, 0., aS.z); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
}`;
  const SIDE_F = `uniform float uA; uniform highp sampler3D uGr; varying vec3 vO, vK, vY, vP, vN; varying vec3 vLk; varying float vD; ${HEAD}${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (uThin > 0. && texture(uGr, vec3(vO.xz * .013, .2)).x * .5 + texture(uGr, vec3(vO.xz * .05, vO.y * .05 + .6)).x * .28 + grid(gl_FragCoord.xy) * .10 + .12 < uThin * 1.25) discard;   // (it goes as the ground above it goes)
  vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; float h = vO.y, s = vO.x + vO.z;
#ifdef WATER
  if (vD >= uR || dot(normalize(vN), normalize(-vP)) < 0.) discard; float up = uR * uGrow - h, w = fwidth(h) * 1.5; float ray = .20 + .45 * smoothstep(.30, .75, texture(uGr, vec3(s * .010 + h * .0045, uT * .010, .3)).x) * (.6 + .4 * smoothstep(.30, .70, texture(uGr, vec3(s * .031 + h * .014, uT * .017, .7)).x)); vec3 c = mix(vLk, vec3(.10, .42, .50), .35) * (.018 + .13 * exp(-up * .13) + .46 * ray * exp(-up * .060)) + vec3(.002, .007, .017); c += (vLk + .15) * .42 * (1. - smoothstep(w, w * 2. + .12, up)); c += vec3(.55, .5, .7) * .06 * pow(1. - max(dot(N, V), 0.), 3.); float a = mix(.52, .90, 1. - exp(-up * .11)); gl_FragColor = vec4(fin(c, 1.).rgb * a, a);
#else
  float lay = h + .9 * (texture(uGr, vec3(s * .010, h * .03, .3)).x - .5) + .3 * (texture(uGr, vec3(s * .06, h * .05, .6)).x - .5), px = fwidth(lay), t = lay / 1.25, b = fract(sin(floor(t) * 12.9898) * 43758.5453), k = abs(fract(t) - .5) * 2., soft = 1. - smoothstep(.5, 1.6, px / 1.25); vec4 g = texture(uGr, vec3(s * .05, h * .11, .2)) - .5;
  vec3 alb = mix(vec3(.16, .055, .095), mix(vec3(.50, .19, .28), vec3(.80, .60, .60), smoothstep(8., 30., h)), smoothstep(-8., 4., h)); alb *= 1. + soft * ((b - .5) * .34 + .10 * (smoothstep(0., .3, k) - 1.)) + .35 * g.x;
  float f = abs(fract(lay / 5. + .5) - .5) * 5., l = 1. - smoothstep(.10, .10 + max(px * 1.2, .06), f); alb *= 1. - .5 * l * step(2.5, lay) * uLine; N = normalize(N + vY * g.y * .5);
  alb *= 1. - .93 * uBare; vec3 c = lit(alb, N, V, vK, vY, .55 + .45 * smoothstep(-9., 12., h), .8, .9, 0., .12); float under = step(h, uR * uGrow) * step(.01, uR); c = mix(c, c * .6, under * step(vD, uR)); c += vec3(.9, .5, .45) * .05 * (1. - smoothstep(0., max(px, .1) * 2., vD * uGrow - h)); gl_FragColor = fin(dyed(c), 1.);
#endif
}`;
  const cut = LK.show(set, new THREE.Mesh(side4), add(SIDE_V, SIDE_F, { side: THREE.DoubleSide })), cutW = LK.show(set, new THREE.Mesh(side4), add(SIDE_V, SIDE_F, { side: THREE.DoubleSide, def: { WATER: 1 }, clear: true })); cut.name = 'cut side'; cutW.name = 'cut water'; cutW.renderOrder = 3;

  // ---- the cells: a lamp at the bottom of each pit ----
  const lampG = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 2); lampG.setAttribute('position', ico.attributes.position); { const p = new Float32Array(4 * n), r = K.rng(8); for (let i = 0; i < n; i++) p.set([site[2 * i], site[2 * i + 1], 1.55 + .35 * r(), i], 4 * i); lampG.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); lampG.instanceCount = n; }
  const LAMP_V = `attribute vec4 iP; uniform vec4 uBox; uniform vec2 uMid; uniform vec4 uLake[${n}]; uniform float uGrow, uR, uTall, uLamp; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec3 vC; varying float vH, vW;
void main() { float r = iP.z * uBox.w * smoothstep(0., .25, uLamp); vec3 c = vec3(iP.x - uMid.x, iP.z * mix(.5, 1.25, uGrow), iP.y - uMid.y) * uBox.w; vec4 mv = modelViewMatrix * vec4(c + position * r, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * position; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vec4 l = uLake[int(iP.w + .5)]; vC = mix(vec3(.10, .72, .66), l.rgb, uGrow); vW = l.w; vH = max(uR - iP.z * 1.2, 0.) * uGrow; }`;
  const LAMP_F = `uniform float uA, uLamp; varying vec3 vN, vP, vK, vY; varying vec3 vC; varying float vH, vW; ${LK.GLSL.FIN}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); float f = max(dot(N, V), 0.); vec3 c = mix(vC, vec3(.95, .97, 1.), .30 + .35 * f * f) * (.55 + 1.5 * f * f) * uLamp; c *= exp(-vH * vec3(.10, .022, .016)); c += vec3(.4) * pow(max(dot(N, normalize(vK + V)), 0.), 60.) * exp(-vH * .2); gl_FragColor = fin(c, 1.); }`;
  const lamps = LK.show(set, new THREE.Mesh(lampG), add(LAMP_V, LAMP_F)); lamps.name = 'cells'; ico.dispose();

  // ---- the threads: one a cell to begin with; where two lakes join, the smaller one's thread runs into the larger one's, which goes on, thicker ----
  let trunk = [0, 0, 0];
  const strands = () => {
    // where a lake's thread stands: it leans, all its life, from where it was made to where it joins the next; the great ones towards one
    // trunk, near the middle
    const SD = 7, sg = .030, M = 200, hAt = u => 1.5 * Math.exp(u * 3.68888), uAt = h => clamp(Math.log(Math.max(h, 1.5) / 1.5) / 3.68888, 0, 1), at0 = new Float32Array(2 * (n + nJ)), first = new Int32Array(n + nJ);
    let T = 0, best = -1; for (let i = 0; i < n; i++) { let c = 0; for (let j = 0; j < n; j++) c += Math.exp(-(Math.pow(site[2 * i] - site[2 * j], 2) + Math.pow(site[2 * i + 1] - site[2 * j + 1], 2)) / 1400); if (c > best) { best = c; T = i; } } const TX = lerp(site[2 * T], mx, .45), TZ = lerp(site[2 * T + 1], mz, .45); trunk = at(TX, TZ, LAND_H * .9);
    for (let q = 0; q < n + nJ; q++) { if (q < n) { at0.set([site[2 * q], site[2 * q + 1]], 2 * q); first[q] = q; } else { const [a, b] = kid[q], w = Math.pow(size[a], 1.4) / (Math.pow(size[a], 1.4) + Math.pow(size[b], 1.4)), k = clamp((size[q] - 6) / (n * .8), 0, 1); first[q] = first[a]; for (let z = 0; z < 2; z++) at0[2 * q + z] = lerp(lerp(at0[2 * b + z], at0[2 * a + z], w), z ? TZ : TX, k * k * (3 - 2 * k)); } }
    // of thread i: its lakes from its own cell on, as long as it is the larger one
    const P = [], N3 = [], C4 = [], I = [], wide = m => .98 * Math.pow(m, .40);
    for (let i = 0; i < n; i++) {
      const own = [i]; while (up[own[own.length - 1]] >= 0 && first[up[own[own.length - 1]]] === i) own.push(up[own[own.length - 1]]); const lastQ = own[own.length - 1], end = up[lastQ] >= 0 ? uAt(when[up[lastQ]]) : 1, U0 = .012, U1 = Math.min(end + (end < 1 ? .045 : 0), .985);
      const raw = u => { let q = i; while (up[q] >= 0 && uAt(when[up[q]]) <= u) q = up[q]; const p = up[q], u0 = q < n ? 0 : uAt(when[q]), u1 = p < 0 ? 1 : uAt(when[p]), e = p < 0 ? 0 : clamp((u - u0) / Math.max(u1 - u0, 1e-4), 0, 1), w = .55 * e + .45 * e * e * (3 - 2 * e), c = hue[col[q]]; return [lerp(at0[2 * q], p < 0 ? 0 : at0[2 * p], w), lerp(at0[2 * q + 1], p < 0 ? 0 : at0[2 * p + 1], w), wide(size[q]), ...c]; };
      const lineOf = []; for (let k = 0; k <= M; k++) lineOf.push(raw(k / M)); const at6 = u => { const x = u * M, m = Math.round(x), o = [0, 0, 0, 0, 0, 0]; let t = 0; for (let j = -24; j <= 24; j++) { const g = Math.exp(-.5 * Math.pow((m + j - x) / M / sg, 2)), l = lineOf[clamp(m + j, 0, M)]; t += g; for (let z = 0; z < 6; z++) o[z] += g * l[z]; } return o.map(z => z / t); };
      const SEG = Math.max(6, Math.ceil(58 * (U1 - U0))), joinsAt = own.slice(1).map(q => uAt(when[q])), ph = (i * .618) % 1, v0 = P.length / 4;
      for (let k = 0; k <= SEG; k++) {
        const u = lerp(U0, U1, k / SEG), p = at6(u), q = at6(Math.min(1, u + .012)), pr = at6(Math.max(0, u - .012)); let tx = q[0] - pr[0], ty = .024 * LAND_H, tz = q[1] - pr[1]; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; let ax = ty, ay = -tx; const m = Math.hypot(ax, ay) || 1; ax /= m; ay /= m; const bx = -tz * ay, by = tz * ax, bz = tx * ay - ty * ax;
        const tip = end < 1 ? 0 : K.smooth((u - .80) / .185), rr = p[2] * (1 - .93 * tip), glow = joinsAt.reduce((g, w) => g + Math.exp(-Math.pow((u - w) / .011, 2)), 0);
        for (let j = 0; j < SD; j++) { const a = j / SD * 6.28319, c = Math.cos(a), d = Math.sin(a), nx = ax * c + bx * d, ny = ay * c + by * d, nz = bz * d; P.push(p[0], u, p[1], ph); N3.push(nx * rr, ny * rr, nz * rr); C4.push(p[3], p[4], p[5], Math.min(1, glow)); if (k) { const v = v0 + k * SD + j, e = v - SD, f = j === SD - 1 ? v - SD + 1 : v + 1; I.push(e, v, f - SD, f - SD, v, f); } }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(P), 4)); g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(N3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C4), 4)); g.setIndex(I); return g;
  };
  const TREE_V = `attribute vec4 aV, aC; attribute vec3 aN; uniform vec4 uBox; uniform vec2 uMid; uniform float uTop, uT; uniform vec3 uKey; varying vec3 vN, vP, vK, vY, vC; varying float vT, vH, vF, vJ;
void main() { float u = min(aV.y, uTop); vJ = aC.w; vec3 q = vec3(aV.x, u * ${LAND_H.toFixed(1)}, aV.z) + aN * step(aV.y, uTop + .02) * smoothstep(.004, .10, uTop); q.xz += .5 * sin(vec2(uT * .5 + aV.w * 6.3, uT * .43 + aV.w * 4.1)) * sin(u * 3.1416); vec4 mv = modelViewMatrix * vec4(vec3(q.x - uMid.x, q.y, q.z - uMid.y) * uBox.w, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aC.rgb; vT = aV.y - uTop; vH = aV.y; vF = fract(aV.y * 1.3 - uT * .11 + aV.w * 7.); }`;
  const TREE_F = `uniform float uA; varying vec3 vN, vP, vK, vY, vC; varying float vT, vH, vF, vJ; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (vT > 0.) discard; vec3 N = normalize(vN), V = normalize(-vP); if (!gl_FrontFacing) N = -N; float p = exp(-pow((vF - .5) * 6., 2.)); vec3 c = lit(vC * .75 + .06, N, V, vK, vY, .8, .8, 1., .4, .65) + vC * (.14 + p * .40 + 1.1 * vJ + 2.6 * exp(vT * 60.) * step(vH, .82)) + vec3(.5) * exp(vT * 120.) * step(vH, .82); c += vec3(.30) * vJ * vJ; c *= mix(1., .20, smoothstep(.76, .97, vH)) * smoothstep(.004, .07, vH - vT); gl_FragColor = fin(c, 1.); }`;   // (vH - vT: how high they have grown: they come up out of nothing and go back into it)
  let tree = null;

  // ---- the islands' lives: a golden bar each, from its birth to its end; then side by side on one axis, turning ----
  // a bar is a short arc of a ring round that axis: turning, it sweeps the whole ring, and the rings of all of them are the tissue's top
  const barG = new THREE.InstancedBufferGeometry(); { const m = loops.length / 4, p = new Float32Array(4 * m), w = new Float32Array(4 * m), R = h => clamp(Math.log(Math.max(h, 1.5) / 1.5) / 3.68888, 0, 1), ord = Array.from({ length: m }, (_, i) => i).sort((a, b) => (loops[4 * b + 1] / loops[4 * b]) - (loops[4 * a + 1] / loops[4 * a])), slots = []; ord.forEach(i => { const b = loops[4 * i], d = loops[4 * i + 1]; let k = 0; while (slots[k] && slots[k].some(q => b < q[1] && q[0] < d)) k++; (slots[k] = slots[k] || []).push([b, d]); p.set([loops[4 * i + 2], loops[4 * i + 3], R(b), R(d)], 4 * i); w.set([k, (i * 2.39996) % 6.28319, (i * .618) % 1, 0], 4 * i); });
    // (its section: x across, y from its foot 0 to its head 1, z what the bevel takes off; swept along w, 0 to 1; the two ends closed)
    const C = [[-1, 0, 1], [-1, 1, -1], [-.45, 1, 0], [.45, 1, 0], [1, 1, -1], [1, 0, 1], [.45, 0, 0], [-.45, 0, 0]], Nn = [[-.94, -.34], [-.94, .34], [-.34, .94], [.34, .94], [.94, .34], [.94, -.34], [.34, -.94], [-.34, -.94]], SG = 20, v = [], q = [], ix = [];
    for (let s = 0; s <= SG; s++) for (let j = 0; j < 8; j++) { v.push(C[j][0], C[j][1], C[j][2], s / SG); q.push(Nn[j][0], Nn[j][1], 0); if (s) { const a = (s - 1) * 8 + j, b = (s - 1) * 8 + (j + 1) % 8; ix.push(a, a + 8, b, b, a + 8, b + 8); } }
    for (const e of [0, 1]) { const o = v.length / 4; for (let j = 0; j < 8; j++) { v.push(C[j][0], C[j][1], C[j][2], e); q.push(0, 0, e ? 1 : -1); } for (let j = 1; j < 7; j++) e ? ix.push(o, o + j + 1, o + j) : ix.push(o, o + j, o + j + 1); }
    barG.setAttribute('aV', new THREE.BufferAttribute(new Float32Array(v), 4)); barG.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(q), 3)); barG.setIndex(ix); barG.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); barG.setAttribute('iW', new THREE.InstancedBufferAttribute(w, 4)); barG.instanceCount = m; }
  const BAR_V = `attribute vec4 aV, iP, iW; attribute vec3 aN; uniform vec4 uBox; uniform vec2 uMid; uniform float uBars, uBarA, uSpin, uSweep; uniform vec3 uKey; varying vec3 vN, vO, vP, vK, vY, vV; varying vec3 vA;
void main() {
  float k = clamp(uBars * 1.5 - .5 * iW.z, 0., 1.); k = k * k * (3. - 2. * k); float g = 1., R = (iW.x + .5) * ${LAND_SLOT.toFixed(2)}, wide = mix(1.9 * smoothstep(.55, .85, uBarA), ${(LAND_SLOT * .47).toFixed(3)}, k), y0 = iP.z * ${LAND_H.toFixed(1)}, y1 = mix(y0, max(iP.w * ${LAND_H.toFixed(1)}, y0 + 1.6), g), be = min(.7, (y1 - y0) * .3);
  // where it stands: over its island, then round the axis; each keeps its own side of the axis on the way
  vec2 home = iP.xy - uMid; float rh = max(length(home), .01), sw = uSweep * uSweep * (3. - 2. * uSweep), a0 = iW.y + uSpin, ah = atan(home.y, home.x), da = mod(a0 - ah + 3.14159, 6.28318) - 3.14159, r = mix(rh, R, k), a = ah + da * k + (1. - k) * k * 1.6;
  float span = mix(2. * wide / max(r, wide), 6.2832, sw), t = a - span * (1. - aV.w) + span * .5 * (1. - sw), ri = mix(r + aV.x * wide, max(r + aV.x * wide, 0.), 1.); vec2 e = vec2(cos(t), sin(t));
  vec3 p = vec3(e.x * ri, mix(y0, y1, aV.y) + aV.z * be, e.y * ri), n = vec3(e.x * aN.x - e.y * aN.z, aN.y, e.y * aN.x + e.x * aN.z); vec4 mv = modelViewMatrix * vec4(p * uBox.w, 1.); gl_Position = projectionMatrix * mv;
  vO = n; vP = mv.xyz; vN = normalMatrix * n; vV = transpose(mat3(modelViewMatrix)) * -mv.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vA = vec3(aV.w, sw, iW.z);
}`;
  const BAR_F = `uniform mat3 normalMatrix; uniform float uA; uniform vec3 uKey; varying vec3 vN, vO, vP, vK, vY, vV, vA; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}${SKYL}${GOLDL}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 No = normalize(vO), N = normalize(vN), V = normalize(-vP), vw = normalize(vV), Rg = reflect(-vw, No); float fg = pow(1. - max(dot(N, V), 0.), 4.), str = 1. + .16 * vA.y * sin(vA.x * 25.13 + vA.z * 6.3) * sin(vA.x * 69.1 + vA.z * 17.);   // (a turning ring keeps faint streaks)
  vec3 au = mix(vec3(1., .60, .17), vec3(1., .84, .50), fg), env = goldEnv(Rg) + uKeyC * .45 * pow(max(dot(Rg, uKey), 0.), 12.);
  vec3 c = au * env * str * .92 + lit(vec3(.95, .50, .13), N, V, vK, vY, 1., 1., 1., 0., .3) * .16 + vec3(1., .46, .09) * .075; gl_FragColor = fin(c, 1.); }`;
  // under the threads: the slice itself, in the dark; and the water's level as a sheet that climbs past them
  const PLAN_V = `uniform vec4 uBox; uniform float uTop, uGold; varying vec2 vQ; varying vec3 vP, vN; void main() { vQ = position.xz * uBox.z + .5;
#ifdef LEVEL
  float y = (uTop < .999 ? uTop : uGold) * ${LAND_H.toFixed(1)};
#else
  float y = -.6;
#endif
  vec4 mv = modelViewMatrix * vec4(vec3(position.x, y, position.z) * uBox.w, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * vec3(0., 1., 0.); }`;
  const PLAN_F = `uniform sampler2D uPic; uniform float uA, uPlan, uTop, uGold; uniform vec4 uBox; varying vec2 vQ; varying vec3 vP, vN; ${LK.GLSL.FIN}
void main() {
  vec2 e2 = min(vQ, 1. - vQ); float e = min(e2.x, e2.y);
#ifdef LEVEL
  float up = uTop < .999 ? uTop : uGold, on = smoothstep(0., .05, up) * (1. - smoothstep(.93, .995, up)) * uPlan * uA, um = e / uBox.z, w = fwidth(um), F = pow(1. - abs(dot(normalize(vN), normalize(-vP))), 4.), ln = 1. - smoothstep(.7, .7 + max(1.5 * w, .3), um), a = (.045 + .10 * F + .10 * exp(-um * .22)) * on;
#ifdef EDGE
  ln = 1.; a = .85 * on; if (a < .02) discard;
#else
  ln = 0.;
#endif
  gl_FragColor = vec4(fin(mix(vec3(.05, .30, .33), vec3(.30, .95, .90), ln), 1.).rgb * a, a);
#else
  vec3 p = texture2D(uPic, vQ).rgb; float hole = smoothstep(.78, .90, min(p.r, p.g)), a = smoothstep(0., .07, e) * uPlan * uA; vec3 c = mix(p * vec3(.20, .165, .25), vec3(.012, .010, .024), hole); gl_FragColor = vec4(fin(c, 1.).rgb * a, a);
#endif
}`;
  U.uPlan = { value: 0 }; const planG = new THREE.PlaneGeometry(side, side).rotateX(-Math.PI / 2), planM = def => () => { const m = LK.mat(set, PLAN_V, PLAN_F, U, { side: THREE.DoubleSide, defines: def }); m.transparent = true; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.depthWrite = false; return m; };
  const plan = pre ? new THREE.Group() : LK.show(set, new THREE.Mesh(planG), planM({})), level = pre ? new THREE.Group() : LK.show(set, new THREE.Mesh(planG), planM({ LEVEL: 1 })), frameG = (() => { const h = side / 2, w = h - .9, p = [[-h, -h], [h, -h], [h, h], [-h, h], [-w, -w], [w, -w], [w, w], [-w, w]].flatMap(q => [q[0], 0, q[1]]), i = []; for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; i.push(k, k + 4, q, q, k + 4, q + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(i); return g; })(), edge = pre ? new THREE.Group() : LK.show(set, new THREE.Mesh(frameG), soft => { const m = planM({ LEVEL: 1, EDGE: 1 })(soft); m.depthWrite = true; return m; }); edge.name = 'level edge'; edge.renderOrder = 5; plan.name = 'plan'; plan.renderOrder = -3; level.name = 'level'; level.renderOrder = 4;
  const bars = LK.show(set, new THREE.Mesh(barG), add(BAR_V, BAR_F)); bars.name = 'lives';
  if (!pre) { tree = LK.show(set, new THREE.Mesh(strands()), add(TREE_V, TREE_F, { side: THREE.DoubleSide })); tree.name = 'threads'; }

  const big = (() => { let b = 0; for (let i = 0; i < loops.length / 4; i++) if (loops[4 * i + 1] - loops[4 * i] > loops[4 * b + 1] - loops[4 * b]) b = i; return b; })(), G = new THREE.Group(); G.add(land, landT, shell, water, cut, cutW, lamps, bars, plan, level, edge); if (tree) G.add(tree); set.group.add(G);
  // (a flat slice lies in even, neutral light; as the land grows, evening comes)
  const mix3 = (u, a, b, k) => u.value.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)), DAY = LAND_DAY, EVE = [[2.75, 1.44, .78], [.115, .150, .345], [.105, .050, .085]];
  return {
    G, U, at, lakes: { up, when, size, where, n, col, hue }, passes: joins, loops, site, mid: [mx, mz], side,
    mountain: at(loops[4 * big + 2], loops[4 * big + 3], loops[4 * big + 1]), crown: at(loops[4 * big + 2], loops[4 * big + 3], LAND_H * Math.log(loops[4 * big + 1] / 1.5) / 3.68888), trunk, top: at(mx, mz, 60), left: at(lox, mz, 14),
    tick(v) {
      const g = clamp(v.grow, 0, 1), r = Math.max(0, v.r), dry = v.dry > .5;
      U.uGrow.value = g; mix3(U.uKeyC, DAY[0], EVE[0], g); mix3(U.uSkyC, DAY[1], EVE[1], g); mix3(U.uGndC, DAY[2], EVE[2], g); BACK.want = Math.max(BACK.want, g * v.dusk * (1 - .86 * (v.thin || 0))); U.uR.value = r; U.uLamp.value = v.lamp; U.uIsle.value = v.isle; U.uLine.value = v.line; U.uGold.value = v.gold; U.uTall.value = v.rule || 0; U.uTop.value = v.top; U.uBars.value = v.bars || 0; U.uBarA.value = v.barA || 0; U.uSpin.value = v.spin || 0; U.uSweep.value = v.sweep || 0; U.uThin.value = v.thin || 0; U.uBare.value = v.bare || 0; U.uPlA.value = v.plumb || 0; U.uPlan.value = clamp((v.thin || 0) * 1.6 - .5, 0, 1) * clamp(1 - (v.sweep || 0) * 1.4, 0, 1); plan.visible = U.uPlan.value > .01; level.visible = plan.visible && !(v.barA > .01) && ((v.top > .001 && v.top < .999) || (v.gold > .001 && v.gold < .999)); edge.visible = level.visible; U.uLive.value = 1 - (v.barA || 0); dye(r, v.join === undefined ? 1 : v.join);
      land.visible = !dry && !(v.thin > 0); landT.visible = v.thin > 0 && v.thin < .985; cut.visible = !dry && !(v.thin >= .985); shell.visible = dry && v.gold > .01 && !(v.barA > .90); bars.visible = v.barA > .55; water.visible = r > .02 && !dry; cutW.visible = water.visible && g > .05; if (tree) tree.visible = v.tree > .5 && v.top > .006; lamps.visible = v.lamp > .01;
    },
  };
}
SETS.land = function (K) {
  const set = K.newSet('land'), L = landOf(K, set, 'land', '', LK.file('land'), LAND_UM), v = {};
  return Object.assign(set, {
    params: { land_a: 0, land_grow: 0, land_r: 0, land_lamp: 1, land_isle: 1, land_dry: 0, land_thin: 0, land_gold: 0, land_tree: 0, land_top: 0, land_rule: 0, land_bars: 0, land_barA: 0, land_spin: 0, land_sweep: 0, land_line: 0, land_bare: 0, land_plumb: 0, land_join: 1 }, land: L,
    update(S) { for (let i = 0; i < LAND_KEYS.length; i++) v[LAND_KEYS[i][0]] = S[LAND_KEYS[i][1]]; v.dusk = S.land_a; L.tick(v); this.skin = .42; this.skinK = clamp(1.5 - 2 * S.land_dry, 0, 1) * clamp(2 * S.land_grow - .5, 0, 1); },   // (the page's lens looks at the mountain, not at the middle)
    anchors: { mountain: L.mountain, crown: L.crown, trunk: L.trunk, crowd: [-.62, .10, -.34], top: L.top, left: L.left },
    cam: { default: [-18, 34, 3.6, 0, .10, 0], whole: [-18, 36, 4.3, 0, .06, 0], flat: [0, 62, 3.4, 0, 0, 0], low: [-28, 18, 2.75, -.06, .20, -.10], close: [-30, 40, 1.45, -.62, .08, -.34], over: [8, 58, 3.4, 0, .05, 0], round: [-16, 46, 3.1, -.02, .08, -.02], plumb: [-34, 24, 2.3, -.02, .22, -.05], tower: [-24, 15, 4.1, 0, .66, 0], base: [-22, 27, 3.7, 0, .30, 0], bars: [-20, 11, 3.2, 0, .86, 0], lake: [30, 14, 2.5, -.1, .18, -.1], last: [-26, 15, 1.75, L.crown[0], .44, L.crown[2]] },
    controls: [{ key: 'look', label: 'Show', options: [['land', 'Land and water'], ['lives', 'Threads and gold']] }, { key: 'view', label: 'View', options: [['whole', 'Whole'], ['low', 'Low'], ['over', 'From above']] }],
    explore(c) { return { land_grow: 1, land_line: 1 }; },
    // a ray (world) to the ground or the water, whichever it meets first: walked over the land in steps, then halved
    api: () => ({ hit(rc, r) {
      const a = LK.V3([0, 0, 0]).copy(rc.ray.origin), b = LK.V3([0, 0, 0]).copy(rc.ray.direction), m = L.G.matrixWorld.clone().invert(); a.applyMatrix4(m).divideScalar(LAND_UM); b.transformDirection(m); const s = L.site, n = s.length / 2, h2 = L.side / 2;
      const near = (x, z) => { let d = 1e9, w = 0; for (let i = 0; i < n; i++) { const p = s[2 * i] - L.mid[0] - x, q = s[2 * i + 1] - L.mid[1] - z, e = p * p + q * q; if (e < d) { d = e; w = i; } } return [Math.sqrt(d), w]; };
      let t = 0, was = 0; if (b.y < -1e-3 && a.y > 60) t = (60 - a.y) / b.y; for (let k = 0; k < 220; k++, t += 2) { const x = a.x + b.x * t, y = a.y + b.y * t, z = a.z + b.z * t; if (Math.abs(x) < h2 && Math.abs(z) < h2 && y <= Math.max(near(x, z)[0], r)) { let lo = was, hi = t; for (let j = 0; j < 8; j++) { const q = (lo + hi) / 2; if (a.y + b.y * q <= Math.max(near(a.x + b.x * q, a.z + b.z * q)[0], r)) hi = q; else lo = q; } const X = a.x + b.x * hi, Z = a.z + b.z * hi, [d, i] = near(X, Z); let c = i; while (L.lakes.up[c] >= 0 && L.lakes.when[L.lakes.up[c]] <= r) c = L.lakes.up[c]; return { i, d, wet: d < r, lake: c, size: L.lakes.size[c], at: [X * LAND_UM, Math.max(d, r) * LAND_UM, Z * LAND_UM] }; } was = t; if (y < -4 || t > 1500) break; } return null; } }),
  });
};
SETS.land.prep = () => LK.need('land') && LK.pics('land', [['pic', { srgb: 1 }], ['nrm', {}], ['inf', {}]]);
