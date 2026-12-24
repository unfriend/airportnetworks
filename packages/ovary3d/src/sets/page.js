// The page: a stained slice of ovary, a sheet of light as wide as a window, and what the readers make of it (src/README.md, "page"). Data: models/page.mjs,
// all of it from one layout, drawn and painted by us: nobody's slide. The picture holds no colours but the two dyes, how much light each lets
// through; the shader puts the lamp behind them. There is no glass and no frame: past the tissue's ragged rim the light dies away. Everything stands in
// the page's own units (W wide, H high), flat, and is bent round you as it is drawn.
//   page_light   0 .. 1  the lamp comes up, from the middle outwards
//   page_solid   0 .. 1  the page swells into the body it was cut from: a cushion of tissue, and every thing on it stands out of it by its own true height, lit from the side: a ripe follicle as an open
//                        bowl with its egg on its hill, a scar as a lump of many lobes, a vessel as the tube it is, its cut carried up on its end. All by half; the kinds that are lit (page_kind) by all of it
//   page_mark    0 .. 1  a small warm light runs over the scars at one even speed; each it passes brightens and stays a little brighter (while the page is solid)
//   page_rings   0 .. 1  rings drawn by a hand, one of each kind first, then all of them
//   page_tiles   0 .. 1  it breaks into squares that stand apart in the air, each with its piece of the picture
//   page_votes   0 .. 1  each square takes the color it was given (a few wrong)
//   page_paint   0 .. 1  color wells up inside each thing and stops at its edge (one cyst missed, one half)
//   page_net     0 .. 1  thin light runs over the tissue from one follicle to its neighbors, then to theirs, and round each thing it comes to (an illustration)
//   page_up      0 .. 1  the network comes off the page, from where its light began outwards, and stands before it as threads
//   page_read    0 .. 1  the one square's points turn into figures of light, column after column: a ribbon that runs once round the square and back into it (page_one: 1)
//   page_young, page_old   0 .. 1  which page; both: side by side
//   page_one     0 .. 1  one square (a growing follicle's) comes away towards you and opens to a wider piece of the page: the grove's square, the same picture (OVARY3D_DATA.place.square)
//   page_alone   0 .. 1  the other squares go out, one here, one there, till only that one is left (the forest's first picture)
//   page_kind    -1 all kinds .. 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst: that kind lit, the rest dim (jumps: STEP);
//   page_kind_vessel, _macrophage, _albicans, _follicle, _cyst   0 .. 1  the same, eased
// api().light (never set.light: sets/look.js reads that as a number, how light a scene is): the light the page throws into the place round it, for whoever draws that place: { level 0 .. 1, color [r, g, b] linear, at [x, y, z] (the set's own frame), wide, high }
SETS.page = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('page'), fx = FX.of(set), A = n => MODELS.arr('page', n), P_ = STAIN(), { W, H, SC, BEND, KIND, COL, bend, bends: BENDS, glsl: PIC, pane: PANE, own: STAINED } = P_;
  const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), v1 = x => ({ value: x }), f3 = x => x.toFixed(4), b8 = c => c.map(v => Math.round(255 * Math.sqrt(v)));
  const root = new THREE.Group(); root.scale.setScalar(SC); set.group.add(root);
  const uKa = v4(0, 0, 0, 0), uKb = v1(0), uPaint = v1(0), uTile = v4(0, 0, 0, 0), uRing = v1(0), uNet = v1(0), uSolid = v1(0), uRise = v1([0, 0, 0, 0, 0]), uRun = v4(0, 0, 0, 0), uUp = v1(0), SHARE = { uKa, uKb, uPaint, uTile, uRing, uNet, uSolid, uRise, uRun, uUp };
  const get = (m, k, f) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: f, set() {} }), LAST = '{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }';
  // laid over what is there, as far as pgA covers it; `thin` false: a solid sheet, nothing to blend
  const glassy = (m, thin, whole = false) => { FX.over(m); if (!m.fragmentShader.includes(LAST)) throw new Error('page: the look has changed its last line'); m.fragmentShader = m.fragmentShader.replace(LAST, '{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (pgA * pgV * uLeave * (ar ? vOn : 1.0)); }'); const goes = () => fx.uLeave.value < 1, on = () => FX.u.uAR.value > .5 || goes() || thin(); get(m, 'transparent', on); get(m, 'blending', () => (on() ? THREE.CustomBlending : THREE.NoBlending)); get(m, 'depthWrite', () => (whole ? (FX.u.uAR.value <= .5 && fx.uLeave.value > .5) || (!thin() && set.uA.value > .98) : !on())); return m; };   // (whole: nothing of it is see-through once it is not thin, so in your own room too it hides what is behind it; before the page it always says how far off it is, or the lens takes it for far away)
  fx.goes = 2;
  yield;
  // ---------------------------------------------------------------- the page, twice: the tissue, the light round it, and the block it is cut from
  // As a slice it is a sheet of light. Solid, it is one body: the tissue swells, and every thing on it stands out of it by its own true height, the picture still its skin, lit now
  // from the side; the lamp behind goes down. One mesh, drawn once, nothing see-through: each corner knows where on the picture it belongs (aUv), how far the tissue has swollen
  // under it (color: that, and its slope) and whose it is (aMat: its kind, when the running light comes to it, how wet it is, an egg)
  const VIEW = 'float clear, lamp = pgLamp(vXY); vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear);';
  const RISE = `uniform float uSolid, uRise[5]; uniform vec4 uRun;   // (uRise: how far each kind stands out; uRun: the small warm light, where it is, how bright)
`;
  function page(s) {
    const own = STAINED(s, SHARE), g = new THREE.Group(); root.add(g); const add = (geo, m, order) => { const e = new THREE.Mesh(geo, m); e.frustumCulled = false; e.renderOrder = order; g.add(e); return e; };
    const flat = { coat: .5, side: THREE.DoubleSide, uniforms: own, head: BENDS + 'varying vec2 vXY;', move: 'vXY = p.xy; n = pgTurn(p.x, n); p = pgBend(p);' };
    const star = P_.star(s), sheet = add(star, FX.solid(set, Object.assign({ geo: star, fhead: PIC, body: VIEW + PANE + ' m.emi += vBk * (1.0 - smoothstep(0.0, 0.9, uLamp.y * 2.9 - length(vXY)));' }, flat)), 1);
    const rg = P_.round(s), glow = add(rg, glassy(FX.solid(set, Object.assign({ geo: rg, fhead: PIC + 'uniform vec4 uTile; uniform float uSolid;', body: `float lamp = pgLamp(vXY) * mix(0.35, 1.0, uLamp.w), e_ = pgFar(pgEdge(vXY)); vec3 pic = pgRound(e_); e_ *= lamp * lamp; ${PANE} pgA = e_ * mix(1.0, 0.12, uSolid) * (1.0 - smoothstep(0.0, 0.30, uTile.x));` }, flat)), () => true), 30); get(glow.material, 'depthFunc', () => (panesOn && uTile.value.x < .3 ? THREE.AlwaysDepth : THREE.LessEqualDepth));   // (as the squares part it goes over them till it is out)
    const bg = SETS.page.built[s], block = add(bg, FX.solid(set, { geo: bg, uv: true, coat: .6, rough: .34, uniforms: own, head: BENDS + RISE + 'varying vec3 vB;', move: `float k_ = floor(aMat.x * 6.0 + 0.5), r_ = k_ > 4.5 ? uSolid : k_ < 0.5 ? uRise[0] : k_ < 1.5 ? uRise[1] : k_ < 2.5 ? uRise[2] : k_ < 3.5 ? uRise[3] : uRise[4];
  p = vec3(mix(aUv, position.xy, r_), position.z * r_ + color.x * uSolid + (k_ > 4.5 ? 0.0 : 0.004)); n = normalize(vec3(normal.xy * r_ - color.yz * uSolid, normal.z + 0.6 * (1.0 - r_))); n = pgTurn(p.x, n); p = pgBend(p); vB = p; vCol = vec4(k_, aMat.yzw); vBake = vec4(1.0, 0.0, 0.0, 0.0); if (k_ < 4.5 && r_ < 0.004) on = 0.0;`, fhead: PIC,
      body: `float k_ = floor(vCol.x + 0.5), clear, lamp = pgLamp(vUv), lq = lamp; vec3 N = normalize(vN); const vec3 L_ = vec3(-0.750, 0.485, 0.450); vec2 l2 = vec2(-0.840, 0.543);
  vec3 pic = pgPic(vUv, vec2(1.0), lamp, clear);
  // its grain stands up a little too: what has taken more dye is thicker
  vec2 uv = pgUV(vUv), q1 = pgDyes(uv), q0 = pgDyes(uv + vec2(l2.x, -l2.y) * 0.0016); float emb = clamp((q1.x + q1.y - q0.x - q0.y) * 0.55, -0.5, 0.5);
  float nl = dot(N, L_), sh = 0.20 + 1.22 * max(nl * 0.72 + 0.28, 0.0) + 0.34 * emb * max(nl + 0.3, 0.0), up_ = 0.0;
  if (k_ > 4.5) {   // the shade the things throw on the tissue, and the dark at their feet
    for (int i = 0; i < 4; i++) { float s_ = 0.014 + 0.012 * float(i * i) + 0.022 * float(i); vec3 m_ = texture2D(uPm, pgUV(vUv + l2 * s_)).rgb; float t_ = floor(m_.g * 5.1), h_ = t_ < 0.5 ? uRise[0] : t_ < 1.5 ? uRise[1] * (i < 1 ? 1.0 : 0.0) : t_ < 2.5 ? uRise[2] : t_ < 3.5 ? uRise[3] : uRise[4]; up_ = max(up_, smoothstep(0.44, 0.60, m_.r) * h_ * (1.0 - 0.16 * float(i))); }
    sh *= 1.0 - 0.62 * up_;
  }
  if (k_ < 0.5) pic = mix(pic, uCols[0] * lamp * (0.62 + 0.40 * dot(pic, vec3(0.3, 0.5, 0.2))) + pic * 0.18, 0.62 * uRise[0]);   // (a vessel's own red, on its sides too, where the cut has no color to give)
  if (k_ == 1.0) pic = mix(pic, mix(vec3(1.0, 0.90, 0.70), uCols[1], 0.62) * (lamp * (0.55 + 0.60 * dot(pic, vec3(0.3, 0.5, 0.2)))), 0.80 * uRise[1]);
  if (k_ < 0.5) sh = mix(sh, 0.45 + 0.75 * sh, uRise[0]);
  float ri_ = k_ > 4.5 ? smoothstep(0.03, 0.17, pgEdge(vUv)) : 1.0; sh = mix(min(sh, 0.80), sh, ri_);   // (at the tissue's own rim, turned to the lamp, no brighter line and no gloss: the lens made a red one of it)
  sh = mix(1.0, sh, uSolid); pic *= sh * mix(vec3(1.0), mix(vec3(0.93, 0.88, 1.0), vec3(1.05, 1.0, 0.94), clamp(sh, 0.0, 1.0)), uSolid);
  // a scar the light has come to keeps some of it: pale, warm from within, most where it is thin
  float nv = clamp(dot(N, normalize(vV)), 0.0, 1.0), mine = k_ == 2.0 ? smoothstep(-0.02, 0.05, uRun.w - vCol.y) : 0.0, own_ = max(uRise[2], 0.0) * mine;
  pic = mix(pic, vec3(1.0, 0.90, 0.80) * (lq * sh * sh * (uFin > 0.5 ? 1.0 : 0.62) * (0.36 + 0.52 * dot(pic, vec3(0.3, 0.5, 0.2)))), (uFin > 0.5 ? 0.60 : 0.72) * own_) + vec3(1.0, 0.70, 0.42) * (own_ * lq * (0.04 + 0.26 * (1.0 - nv) * (1.0 - nv)));
  // the running light itself on what it passes
  { vec3 w_ = pgBend(uRun.xyz) - vB; float d2 = dot(w_, w_); pic += vec3(1.0, 0.70, 0.40) * (pic + 0.10) * (smoothstep(0.0, 0.05, uRun.w) * (1.0 - smoothstep(0.94, 1.0, uRun.w)) * lq * 0.085 * max(dot(N, normalize(w_)), 0.0) / (d2 + 0.020)); }
  if (vCol.w > 0.5) pic += vec3(1.0, 0.86, 0.80) * (lq * uRise[3] * 0.16 * (1.0 - nv));   // (an egg: light goes a little way into it)
  ${PANE} m.n = N; m.rough = mix(0.42, 0.20, vCol.z); m.coat = mix(0.35, 1.0, vCol.z) * mix(1.0, 0.75, uSolid) * ri_;` }), 0);
    return { g, own, sheet, glow, block };
  }
  const Y = page('y'), O = page('o'), ONE = OVARY3D_DATA.place.square, XRP = P_.XR, ONEXR = { at: [0, 0, 0], big: 1, most: 1 };
  yield;
  // ---------------------------------------------------------------- the squares: thin panes, each with its piece of the picture
  const uRead = v4(0, 0, 0, 0), LINE = u => .5 - Math.sin(Math.asin(1 - 2 * clamp(u, 0, 1)) / 3);   // (LINE: a ramp of the timeline goes gently in and out; what runs evenly takes it back)
  // the reading: n points a side; dt from one column's turn to the next's; v how fast the ribbon runs (the set's units a second); off: how long a point takes to turn; ROWS, ADV, PH: the figures' rows, one after the other, one over the other (as
  // large against the square as the wood's); WAY: the ribbon's way, 32 places evenly far apart: along the square's face, off to the right, up behind it, down on the left, and along the face again; L: from the right side round to the left one; T: all of it
  const RB = (() => {
    const [x, y, z, a] = ONE.at, b = a / 2, zf = z + .030, K_ = [[x - b, y, zf], [x, y, zf], [x + b, y, zf], [.34, .125, 1.585], [.53, .19, 1.36], [.43, .33, 1.02], [.02, .42, .86], [-.41, .37, 1.04], [-.52, .22, 1.36], [-.33, .135, 1.585], [x - b, y, zf], [x, y, zf], [x + b, y, zf]], D = [], cr = (a, b, c, d, u) => b.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u));
    for (let i = 0; i < K_.length - 1; i++) for (let k = 0; k < 50; k++) D.push(cr(K_[Math.max(0, i - 1)], K_[i], K_[i + 1], K_[Math.min(K_.length - 1, i + 2)], k / 50)); D.push(K_[K_.length - 1]);
    const F = [0]; for (let k = 1; k < D.length; k++) F.push(F[k - 1] + Math.hypot(...D[k].map((v, j) => v - D[k - 1][j]))); const all = F[F.length - 1], WAY = []; for (let i = 0, k = 0; i < 32; i++) { const to = all * i / 31; while (k < D.length - 2 && F[k + 1] < to) k++; const u = (to - F[k]) / (F[k + 1] - F[k]); WAY.push(new THREE.Vector3(...D[k].map((v, j) => v + (D[k + 1][j] - v) * u))); }
    const n = 39, ROWS = 13, ADV = .0118, dt = .031, v = (n / ROWS * ADV - a / n) / dt, L = all - 2 * a, off = .34; return { n, dt, v, L, off, ROWS, ADV, PH: .0179, WAY, T: (n - 1) * dt + .1 + (L + a) / v };
  })();
  const TS = W / 24, TI = A('ytile'), NT = TI.length / 4, r = K.rng(77); let square = null;
  const panes = (() => {
    const b = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.instanceCount = NT; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const P = new Float32Array(4 * NT), Q = new Float32Array(4 * NT), C = new Uint8Array(4 * NT), xy = i => [(TI[4 * i] - 12.5) * TS, (8.5 - TI[4 * i + 1]) * TS]; let one = 0, best = 9; for (let i = 0; i < NT; i++) { const [x, y] = xy(i), d = Math.hypot(x - ONE.win[0], y - ONE.win[1]); if (TI[4 * i + 3] === 3 && d < best) { best = d; one = i; } } square = xy(one);
    for (let i = 0; i < NT; i++) { const [x, y] = xy(i), k = TI[4 * i + 3]; P.set([x, y, (r() - .5) * .85, TI[4 * i + 2] > 26 ? 1 : 0], 4 * i); Q.set([clamp(.5 * (x / W + .5) + .5 * r(), 0, 1), k < 5 ? 1 : 0, (r() - .5) * .5, i === one ? 9 : (r() - .5) * .5], 4 * i); C.set([...(k < 5 ? b8(COL[k]) : [255, 255, 255]), 255 * Math.min(k, 5) / 5], 4 * i); }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(Q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(C, 4, true));
    const m = glassy(FX.solid(set, { geo: g, coat: .6, uniforms: Object.assign({}, Y.own, { uRead }), fhead: PIC, head: BENDS + 'uniform vec4 uTile, uRead; varying vec2 vXY; varying vec4 vGel; varying vec3 vEO;',
      move: `float T = uTile.x, far = smoothstep(0.0, 0.55, T), one = iQuat.w > 5.0 ? uTile.z : 0.0, od = iQuat.x, vt = smoothstep(od * 0.9, od * 0.9 + 0.1, uTile.y), hop = vt * (1.0 - vt) * 4.0; vXY = mix(at.xy, vec2(${f3(ONE.win[0])}, ${f3(ONE.win[1])}), one) + position.xy * mix(${f3(TS)}, ${f3(ONE.win[2])}, one); vEO = vec3(abs(normal.z) < 0.5 ? 1.0 : 0.0, iQuat.w > 5.0 ? 2.0 : 1.0 - mix(0.82, 0.12, uTile.y) * uTile.z, iPos.w);
  vGel = vec4(tint.rgb, vt * (iQuat.y > 0.5 ? 1.0 : -1.0)); tint.rgb = vec3(1.0); float s_ = mix(1.0, 0.90, far) * (iPos.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.0, 0.10, T)) * mix(1.0 + ${f3(ONE.at[3] / SC / TS / .9 - 1)} * one, 1.0 - smoothstep(0.62 * fract(od * 7.31), 0.62 * fract(od * 7.31) + 0.38, uTile.w), iQuat.w > 5.0 ? 0.0 : 1.0);
  vec3 l_ = position * vec3(vec2(${f3(TS)}) * s_, 0.016 * far); float ry = iQuat.z * T * 0.5 * (1.0 - one), rx = (iQuat.w > 5.0 ? 0.0 : iQuat.w) * T * 0.36; l_.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * l_.xz; l_.yz = mat2(cos(rx), sin(rx), -sin(rx), cos(rx)) * l_.yz; n.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * n.xz;
  p = vec3(at.xy * (1.0 + 0.10 * T), at.z * T + 0.04 * hop + 0.010 * T * sin(uT * 0.5 + 40.0 * od)); p.xy *= 1.0 - 0.06 * uTile.z; p.z -= 1.15 * uTile.z; p = mix(p, vec3(0.0, ${f3(ONE.at[1] / SC)}, ${f3(ONE.at[2] / SC)}), one) + l_; n = mix(pgTurn(p.x, n), n, one); p = mix(pgBend(p), p, one); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); if (s_ < 0.02) on = 0.0;`,
      body: `${VIEW} if (vEO.y > 1.5 && uRead.y > 0.5) { float x_ = (floor((vXY.x - ${f3(ONE.win[0] - ONE.win[2] / 2)}) / ${f3(ONE.win[2])} * ${RB.n}.0) + 0.5) / ${RB.n}.0, go = uRead.x - (1.0 - x_) * ${f3(RB.n * RB.dt)}; pic *= 1.0 - 0.90 * smoothstep(0.0, 0.10, go) * smoothstep(0.0, 0.12, ${f3((RB.L + ONE.at[3]) / RB.v + .10)} - go); }   // (what has been read is dark till its figures are back)
  float ga = abs(vGel.w), gl = max(vGel.w, 0.0), lu = dot(pic, vec3(0.3, 0.5, 0.2)), vEdge = vEO.x;
  vec3 gel = pow(vGel.rgb, vec3(0.80)); pic = mix(pic, gel * (lamp * (0.20 + 1.25 * lu)), gl * 0.94); pic *= mix(vec3(1.0), vec3(0.34, 0.20, 0.33), ga * (1.0 - gl)) * min(vEO.y, 1.0);   // (a vote: a pane of colored glass before the picture, the lamp still behind it; no vote: the lamp turned down)
  if (vEdge > 0.5) pic = mix(vec3(0.86, 0.84, 0.90), gel * 1.35 + 0.10, gl) * (lamp * mix(0.70, 1.0, gl) * mix(1.0, 0.30, ga * (1.0 - gl)) * min(vEO.y, 1.0)); ${PANE} pgA = max(smoothstep(-0.012, 0.0, pgEdge(vXY)), vEO.z * max(smoothstep(0.0, 0.25, uTile.x), vEdge));` }), () => uTile.value.x < .26, true);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 1; Y.g.add(e); return e;
  })();
  yield;
  // ---------------------------------------------------------------- the first reader: the one square's points, column after column, turn into figures: each comes off the square as the bit of picture it is, goes to one
  // color, is a figure of light, and takes its place in a ribbon that runs once round the square and back into it, every point to its own place (src/README.md, "The ribbon": the wood lets the same figures out again)
  const ribbon = (() => {
    const { n, dt, v, L, off, ROWS, ADV, PH, WAY } = RB, KN = ONE.at, side = KN[3] / n, x0 = KN[0] - KN[3] / 2, y0 = KN[1] - KN[3] / 2, N = n * n, sub = n / ROWS;
    const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.instanceCount = N; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const P = new Float32Array(4 * N), Q = new Float32Array(4 * N), C = new Uint8Array(4 * N).fill(255); let run = []; for (let i = 0; i < N; i++) { const cx = i % n, cy = i / n | 0; if (!run.length) run = [Math.floor(10 * r()), Math.floor(10 * r()), 10, 0, 11]; P.set([x0 + (cx + .5) * side, y0 + (cy + .5) * side, (n - 1 - cx) * dt, (cy / sub | 0) - (ROWS - 1) / 2], 4 * i); Q.set([(cx + .5) / n - .5, (cy + .5) / n - .5, (cy % sub - (sub - 1) / 2) * ADV, 0], 4 * i); }
    // (the figures as the wood's: two figures, a point, a nought, a rest, row by row)
    for (let k = 0; k < ROWS; k++) { let l = []; while (l.length < n * sub) l.push(Math.floor(10 * r()), Math.floor(10 * r()), 10, 0, 11); for (let j = 0; j < n * sub; j++) { const cx = j / sub | 0, cy = k * sub + j % sub; Q[4 * (cy * n + cx) + 3] = l[j]; } }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(Q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(C, 4, true));
    const m = glassy(FX.solid(set, { geo: g, uniforms: Object.assign({}, Y.own, { uRead, uWay: v1(WAY), uFig: v1(P_.figures()), uPhv: Y.own.uPh, uPev: Y.own.uPe }), fhead: PIC + 'uniform sampler2D uFig;', head: 'uniform vec4 uRead; uniform vec3 uWay[32]; uniform sampler2D uPhv, uPev; varying vec2 vXY; varying vec4 vFig; varying vec3 vMean;',
      // go: seconds since this point's turn came; s: how far along the way it is (0: the square's right side); away: 0 a bit of picture in its place, 1 a figure in its row
      move: `{ float go = uRead.x - at.z, x_ = at.x - ${f3(x0)}, from = x_ - ${f3(KN[3])}, to = ${f3(L)} + x_, s = min(from + max(go - 0.10, 0.0) * ${f3(v)}, to), left = (to - s) / ${f3(v)}, away = smoothstep(0.0, ${f3(off)}, go) * smoothstep(0.0, ${f3(off)}, left);
  float f = (s + iQuat.z * away + ${f3(KN[3])}) * ${f3(31 / (L + 2 * KN[3]))}; f = clamp(f, 0.0, 30.999); int i = int(f); vec3 A = uWay[i], T = uWay[i + 1] - A, c_ = A + T * fract(f); T = normalize(T);
  vec3 e = normalize(fxEye() - (uSI * modelMatrix * vec4(c_, 1.0)).xyz), X = normalize(cross(vec3(0.0, 1.0, 0.0), e)), U = cross(e, X); vec2 l_ = normalize(vec2(dot(T, X), dot(T, U)) + vec2(1e-4, 0.0)); l_ = normalize(vec2(1.0, 1.6 * l_.x * l_.y)); vec3 R = mix(vec3(1.0, 0.0, 0.0), X * l_.x + U * l_.y, away), V_ = mix(vec3(0.0, 1.0, 0.0), U * l_.x - X * l_.y, away);
  c_.y += at.w * ${f3(PH)} + 0.008 * sin(5.0 * s - 2.2 * uRead.x) * away; vec3 cell = vec3(at.xy, ${f3(KN[2] + .008)}); vec2 z = mix(vec2(${f3(side)}), vec2(${f3(PH * 1.16)}), smoothstep(0.2, 0.9, away));
  p = mix(cell, c_, away) + R * (position.x * z.x) + V_ * (position.y * z.y); n = vec3(0.0, 0.0, 1.0); vXY = vec2(${f3(ONE.win[0])}, ${f3(ONE.win[1])}) + (iQuat.xy + position.xy / ${n}.0) * ${f3(ONE.win[2])};
  vec2 uv = vec2((${f3(ONE.win[0])} + iQuat.x * ${f3(ONE.win[2])}) / ${f3(W)} + 0.5, 0.5 - (${f3(ONE.win[1])} + iQuat.y * ${f3(ONE.win[2])}) / ${f3(H)}); float dh = -log(max(textureLod(uPhv, uv, 3.4).r, 0.012)), de = -log(max(textureLod(uPev, uv, 3.2).r, 0.012)); vMean = exp(-1.18 * (vec3(1.02, 1.20, 0.36) * dh + vec3(0.15, 1.02, 0.42) * de));
  vCol.rgb = mix(mix(vec3(0.896, 0.485, 0.723), vec3(0.600, 0.470, 0.905), smoothstep(-0.25, 0.35, dh - de)), vec3(0.930, 0.760, 0.645), smoothstep(0.50, 0.70, dot(vMean, vec3(0.3, 0.5, 0.2)))) * (0.72 + 0.34 * fract(43.7 * iQuat.x + 91.3 * iQuat.y)); vFig = vec4((iQuat.w + 0.5 + position.x * 1.25) / 12.0, 0.5 + position.y, away, exp2(-70.0 * (go - 0.12) * (go - 0.12)));
  if (go < 0.0 || left <= 0.0 || uRead.y < 0.5) on = 0.0; at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); }`,   // (its color by its own dyes: blue goes to lilac, pink to rose, pale to cream)
      body: `float clear, lamp = uLamp.x, k_ = vFig.z; vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear); pic = mix(pic, vMean * lamp, smoothstep(0.0, 0.35, k_)); float ink = texture2D(uFig, vFig.xy).r, a_ = mix(1.0, ink, smoothstep(0.35, 0.85, k_));
  pic = mix(pic, vCol.rgb * (uFin > 0.5 ? 1.35 : 0.90), smoothstep(0.35, 0.85, k_)) + vec3(1.0, 0.62, 0.30) * ((uFin > 0.5 ? 0.45 : 0.22) * vFig.w); if (a_ < 0.10) discard; ${PANE} m.coat = 0.0; m.open = 0.0; pgA = a_; pgV = smoothstep(0.0, 0.6, vOn);` }), () => true, true);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 31; set.group.add(e); return e;
  })();
  yield;
  // ---------------------------------------------------------------- rings of light, drawn as a pen draws them
  const LIT = 'uniform vec4 uKa; uniform float uKb; uniform vec4 uLamp; float pgLit(float k) { return mix(uLamp.w, 1.0, k < 0.5 ? uKa.x : k < 1.5 ? uKa.y : k < 2.5 ? uKa.z : k < 3.5 ? uKa.w : uKb); }';
  const rings = (() => {
    const I = A('yring'), P = Float32Array.from(A('yringp'), v => v / 1e4), cs = [], n = I.length / 4;
    for (let i = 0; i < n; i++) { const [a, m, k, o] = I.subarray(4 * i, 4 * i + 4), pts = []; for (let j = 0; j < m; j++) pts.push(bend(P[2 * (a + j)], P[2 * (a + j) + 1], .014)); cs.push({ pts, w: [.0052, .0036], col: COL[k], light: 1, free: o < 5 ? o * .115 : .58 + .32 * (o - 5) / (n - 5), seed: k / 5 }); }
    const e = FX.threads(set, cs, { minPx: 1.2, light: 2.3, hot: .10, uniforms: Y.own, head: 'uniform float uRing;' + LIT, move: 'float go = (uRing - iAux.w) / (iAux.w < 0.5 ? 0.112 : 0.095), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0); B = mix(A, B, e0); if (e0 <= 0.0) light = 0.0; light *= pgLit(floor(iAux.z * 5.0 + 0.5)) * (1.0 + 2.5 * exp2(-60.0 * (go - s0) * (go - s0)) * step(go, 1.2));' });
    Y.g.add(e); return e;
  })();
  yield;
  // ---------------------------------------------------------------- neighbors: thin light from one follicle over the tissue to the things next to it, then to theirs; round each thing it reaches it closes a line
  const NODE = A('ynode'), EDGE = A('yedges'), nN = NODE.length / 4, nE = EDGE.length / 2;
  const net = (() => {
    const I = A('yring'), P = A('yringp'), cs = [], at = i => [NODE[4 * i], NODE[4 * i + 1]], shape = i => { const [a, m] = I.subarray(4 * i, 4 * i + 2), q = []; const l = Math.round(m / 1.07), dx = P[2 * a] - P[2 * (a + l)], dy = P[2 * a + 1] - P[2 * (a + l) + 1]; for (let j = 0; j < l; j++) { const w = st(.6, 1, j / l); q.push([(P[2 * (a + j)] + dx * w) / 1e4, (P[2 * (a + j) + 1] + dy * w) / 1e4]); } return q; }, SH = Array.from({ length: nN }, (_, i) => shape(i));
    const r = K.rng(5), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), by = Array.from({ length: nN }, () => []); for (let e = 0; e < nE; e++) { const a = EDGE[2 * e], b = EDGE[2 * e + 1], l = len(at(a), at(b)); by[a].push([b, l, e]); by[b].push([a, l, e]); }
    let first = 0, best = 9; for (let i = 0; i < nN; i++) { const d = len(at(i), OVARY3D_DATA.place.square.win); if (d < best) { best = d; first = i; } }
    // when the light comes to each: along the shortest way, a rest at every stop
    const when = new Float32Array(nN).fill(1e9), done = new Uint8Array(nN), from = new Int16Array(nN).fill(-1); when[first] = 0; for (;;) { let i = -1; for (let k = 0; k < nN; k++) if (!done[k] && when[k] < 1e8 && (i < 0 || when[k] < when[i])) i = k; if (i < 0) break; done[i] = 1; for (const [j, l, e] of by[i]) if (when[i] + l + .16 < when[j]) { when[j] = when[i] + l + .16; from[j] = e; } }
    let end = 0; for (const w of when) if (w < 1e8) end = Math.max(end, w); const T = w => .03 + .80 * Math.min(1, w / end), rim = (i, to) => { let b = null, d = 9; const c = at(i), l = len(c, to), u = [(to[0] - c[0]) / l, (to[1] - c[1]) / l]; SH[i].forEach((p, k) => { const x = p[0] - c[0], y = p[1] - c[1], m = Math.hypot(x, y), q = 1 - (x * u[0] + y * u[1]) / m; if (q < d) { d = q; b = k; } }); return b; };
    const curve = (pts, col, w, light, t0, long, kd) => cs.push({ pts, w, col, light: clamp(long, .004, 1), free: t0, seed: (kd + .1 + .8 * light) / 5 });   // (light: how long it takes; seed: its kind and how bright)
    for (let e = 0; e < nE; e++) {
      let a = EDGE[2 * e], b = EDGE[2 * e + 1]; if (when[a] > when[b]) [a, b] = [b, a]; const main = from[b] === e, ka = rim(a, at(b)), kb = rim(b, at(a)), p = SH[a][ka], q = SH[b][kb], l = len(p, q), t0 = T(when[a]) + (main ? .012 : .02 + .10 * r()), long = main ? Math.max(.02, T(when[b]) - t0) : .10 + .06 * r(), s = (r() - .5) * .22 * l, nx = -(q[1] - p[1]) / (l || 1), ny = (q[0] - p[0]) / (l || 1), n = l < .05 ? 4 : l < .16 ? 7 : 11, pts = [];
      for (let k = 0; k < n; k++) { const u = k / (n - 1), h = 4 * u * (1 - u), w = s * h; pts.push(bend(p[0] + (q[0] - p[0]) * u + nx * w, p[1] + (q[1] - p[1]) * u + ny * w, .010 + (.02 + .10 * l) * h)); }
      const c = COL[NODE[4 * a + 3]], d = COL[NODE[4 * b + 3]]; curve(pts, c.map((v, i) => .16 + .84 * .5 * (v + d[i])), main ? [.0023, .0019] : [.0014, .0013], main ? 1 : .30, t0, long, NODE[4 * a + 3]);
    }
    for (let i = 0; i < nN; i++) {   // the line round a thing, both ways from where the light came in
      const q = SH[i], m = q.length, k0 = from[i] < 0 ? 0 : rim(i, at(EDGE[2 * from[i]] === i ? EDGE[2 * from[i] + 1] : EDGE[2 * from[i]])), t0 = when[i] < 1e8 ? T(when[i]) : .86, half = m >> 1, kd = NODE[4 * i + 3], c = COL[kd].map(v => .14 + .86 * v), step = Math.max(1, Math.round(m / 72));
      for (const s of [1, -1]) { const pts = [], n = s > 0 ? half : m - half; for (let k = 0; k <= n; k += step) { const p = q[(k0 + s * k + m) % m]; pts.push(bend(p[0], p[1], .010)); } const p = q[(k0 + s * n + m) % m]; if (n % step) pts.push(bend(p[0], p[1], .010)); curve(pts, c, .0021 + .004 * NODE[4 * i + 2], .92, t0, .05 + .10 * NODE[4 * i + 2], kd); }
    }
    const e = FX.threads(set, cs, { minPx: .85, light: 1, hot: .22, uniforms: Y.own, head: 'uniform float uNet, uUp;' + LIT + `vec3 ntUp(vec3 p) { float u = clamp(uUp * 1.7 - 0.36 * length(p.xy - vec2(${f3(at(first)[0])}, ${f3(at(first)[1])})), 0.0, 1.0); u *= u * (3.0 - 2.0 * u); return normalize(vec3(-p.x, 0.0, ${f3(BEND)} - p.z)) * (u * (0.36 + 0.10 * sin(2.4 * p.x + 0.6) + 0.07 * cos(3.3 * p.y + 1.2 * p.x) + 0.012 * sin(1.1 * uT + 4.0 * p.x))); }`, move: `if (uUp > 0.0) { A += ntUp(A); B += ntUp(B); } float kd_ = floor(iAux.z * 5.0), go = clamp((uNet - iAux.w) / light, 0.0, 1.0), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0), li_ = (fract(iAux.z * 5.0) - 0.1) * 1.25; B = mix(A, B, e0); w2 *= 1.0 + 1.7 * uUp;
  float run = fract(0.5 * (s0 + s2.y) * 0.8 - uT * 0.16 + 13.0 * iAux.w) - 0.5; light = e0 <= 0.0 ? 0.0 : pgLit(kd_) * li_ * (li_ < 0.5 ? 1.0 - 0.6 * uUp : 1.0) * (1.75 + 5.0 * exp2(-40.0 * (go - s0) * (go - s0)) * step(go, 0.999) + 1.1 * exp2(-90.0 * run * run) * smoothstep(0.9, 1.0, uNet));` });
    Y.g.add(e); return e;
  })();
  // dust in the light before the page
  { const n = 90, e = FX.glow(set, n, { light: .55, fall: 3, uniforms: Y.own, head: BENDS + 'uniform vec4 uLamp, uRun;', move: 'float a_ = 61.0 * fract(P.x * 7.3 + P.y * 3.1); P += vec3(0.05 * sin(uT * 0.11 + a_), 0.06 * sin(uT * 0.08 + 1.7 * a_), 0.05 * sin(uT * 0.09 + 2.3 * a_)); light *= uLamp.y * (0.55 + 0.45 * sin(uT * 0.6 + a_)); if (r > 0.02) { P = pgBend(uRun.xyz); light = 1.6 * smoothstep(0.0, 0.03, uRun.w) * (1.0 - smoothstep(0.95, 1.0, uRun.w)); }' });
    for (let i = 0; i < n; i++) { const x = (r() - .5) * 3.4, y = (r() - .5) * 2.2, z = .12 + .60 * r() * r(); e.at.iPos.set([...bend(x, y, z), .0045 + .008 * r() * r()], 4 * i); e.at.iCol.set([255, 236, 230, 70 + 110 * r()], 4 * i); } e.at.iPos.set([0, 0, .4, .030], 0); e.at.iCol.set([255, 196, 128, 255], 0); e.sent(); root.add(e); }   // (the first of them is the small warm light that runs over the scars)
  yield;
  // ----------------------------------------------------------------
  // (asked as the picture is drawn, not in update: the forest may come or go in this very frame, after the page's turn, and for that one frame nobody would show the square)
  let panesOn = false, alone = false; Object.defineProperty(panes, 'visible', { get: () => { const G_ = typeof GL !== 'undefined' && GL.sets && GL.sets.grove; return panesOn && !(alone && G_ && G_.group.visible); }, set() {} });
  const BOTH = [Y, O], LIGHT = { level: 0, color: [0, 0, 0], at: [0, 0, 0], wide: 2.8 * SC, high: 1.75 * SC }, MEAN = [P_.mean('y'), P_.mean('o')], VOTED = [0, 1, 2].map(i => { let s = 0, n = 0; for (let k = 0; k < NT; k++) { const v = TI[4 * k + 3]; if (TI[4 * k + 2] > 26) { s += v < 5 ? .55 * COL[v][i] : .10; n++; } } return s / n; });
  function update(S, t) {
    const c = k => clamp(S[k], 0, 1), lit = c('page_light'), y = c('page_young'), o = c('page_old'), tl = c('page_tiles'), vo = c('page_votes'), ri = c('page_rings'), ne = c('page_net'), so = c('page_solid'), one = c('page_one'), al = c('page_alone'), kd = Math.round(S.page_kind);
    let some = 0; const k = i => { const v = kd === i ? 1 : c('page_kind_' + KIND[i]); some += v; return v; };
    uKa.value.set(k(0), k(1), k(2), k(3)); uKb.value = k(4); uPaint.value = c('page_paint'); uTile.value.set(tl, vo, st(0, 1, one), al);
    { const X = ONE.xr, q = st(0, 1, one); for (let i = 0; i < 3; i++) ONEXR.at[i] = lerp(XRP.at[i], X.at[i], q); ONEXR.big = lerp(XRP.big, X.big, q); ONEXR.most = lerp(XRP.most, X.most, q); } uRing.value = ri; uNet.value = ne; uUp.value = c('page_up'); uSolid.value = so;
    // solid: all of it stands out by half at first; once some are named, these by their whole height, the rest hardly
    { const any = Math.min(some, 1), near = [uKa.value.x, uKa.value.y, uKa.value.z, uKa.value.w, uKb.value]; for (let i = 0; i < 5; i++) uRise.value[i] = so * lerp(.55, lerp(.14, 1, near[i]), any); }
    // the small warm light on its way over the scars, evenly; what it has passed stays lit as long as the page is solid
    { const u = LINE(c('page_mark')), G_ = SETS.page.built.y.userData.way; let i = 1; while (i < G_.length - 1 && u > G_[i][2]) i++; const a = G_[i - 1], b = G_[i], q = clamp((u - a[2]) / (b[2] - a[2]), 0, 1); uRun.value.set(lerp(a[0], b[0], q), lerp(a[1], b[1], q), .40 + .03 * Math.sin(9 * u), so > .001 ? u : 0); }
    const quiet = (1 - .42 * st(0, .34, ri) * (1 - so)) * (1 - .66 * st(0, .16, ne)) * (1 - .45 * c('page_up')) * (1 - lerp(.17, .07, vo) * al),   // (the square left alone: the light the forest shows it in, sets/grove.js, so neither comes nor goes with a jump)
       apart = tl > .001 || vo > .001, both = y * o, keep = lerp(1, lerp(.30, .56, so), Math.min(some, 1));
    for (const P of BOTH) {
      const a = P === Y ? y : o, me = P === Y; P.g.visible = a > .004; if (!P.g.visible) continue;
      P.own.uLamp.value.set(lit * a * (me ? quiet : 1), lit, t * .11, keep); P.g.scale.setScalar(lerp(1, .56, both) * lerp(.6, 1, a)); P.g.position.set((me ? -.92 : .92) * both, 0, -1.2 * (1 - a));
      const flat = !(me && apart); P.sheet.visible = flat && so <= .001; P.block.visible = flat && so > .001; P.glow.visible = flat || tl < .3;
    }
    root.rotation.set(.04 * so * Math.sin(.41 * t + 1), .11 * so * Math.sin(.52 * t - .9), 0);   // (solid, it turns a little to and fro, as you would turn it to see its height)
    panesOn = apart; alone = al > .999;   // (the forest shows the one square itself, in the same place)
    { const q = c('page_read'), on = q > 0 && q < 1 && y > .5; uRead.value.set(LINE(q) * RB.T, on ? 1 : 0, 0, 0); ribbon.visible = on; }
    rings.visible = ri > .001; net.visible = ne > .001; fx.gain(.5, .4, .9, 1);
    // the light it throws into the place round it: what the tissue lets through of the lamp, less as the squares go out
    { const w = y + o > 1 ? 1 / (y + o) : 1, left = 1 - .97 * al, part = (some > .01 ? lerp(1, lerp(.42, .75, so), Math.min(some, 1)) : 1) * (1 - .25 * so); LIGHT.level = lit * Math.min(1, y + o) * quiet * part * left * (1 - .25 * vo); for (let i = 0; i < 3; i++) LIGHT.color[i] = lerp(w * (y * MEAN[0][i] + o * MEAN[1][i]), VOTED[i], vo * y); LIGHT.at[2] = .13 * so * SC; }
  }
  const first = (k, side = 0) => { let b = null; for (let i = 0; i < nN; i++) if (NODE[4 * i + 3] === k && (!b || NODE[4 * i + 2] > b[2])) b = NODE.subarray(4 * i, 4 * i + 4); return bend(b[0] + side * b[2], b[1] + b[2], .06).map(v => v * SC); };
  const kinds = {}; for (const k of KIND) kinds['page_kind_' + k] = 0;
  // as it goes or comes it is laid over what stands behind it, the people's slides too: drawn after them (42 to 48) and before the headset's panels, so they come through it as it thins and never all at once
  const late = () => (FX.u.uAR.value > .5 ? fx.uA.value < .999 : fx.uLeave.value < 1); set.group.traverse(e => { const o = e.renderOrder; if (e.isMesh && o < 60) get(e, 'renderOrder', () => (late() ? 48.5 + o / 100 : o)); });
  return Object.assign(set, {
    mood: { top: '#0c0a10', low: '#070609', pool: '#241c24', size: 1.25, up: .02 },
    params: Object.assign({ page_light: 1, page_solid: 0, page_rings: 0, page_tiles: 0, page_votes: 0, page_paint: 0, page_net: 0, page_young: 1, page_old: 0, page_one: 0, page_alone: 0, page_mark: 0, page_read: 0, page_up: 0, page_kind: -1 }, kinds),
    update,
    anchors: { center: [0, 0, 0], vessel: first(0), macrophage: first(1), albicans: first(2), follicle: first(3), cyst: first(4), square: [ONE.at[0] - ONE.at[3] / 2, ONE.at[1] - ONE.at[3] / 2 - .035, ONE.at[2]], net: [.2, .2, .2] },
    labels: KIND.map((k, i) => ({ text: () => [T('kn.' + k), ''], at: k, cls: ['mag', 'grn', '', 'amb', 'cyn'][i], alpha: S => (S.page_young > .5 && S.page_old < .5 && Math.round(S.page_kind) === i ? 1 : 0) })),
    // (default: the bench's `up`; both: the two pages side by side; seat: a headset's)
    cam: { default: [0, 2, 3.05, 0, 0, 0], near: [-10, 3, 2.1, -.26, .08, 0], side: [31, 9, 3.0, 0, 0, .1], one: OVARY3D_DATA.place.view.one, both: [0, 3, 3.6, 0, 0, 0] },
    xr: ONEXR,
    controls: [{ key: 'view', label: T('p.view'), options: ['stained', 'solid', 'squares', 'paint', 'net'].map(k => [k, T('p.' + k)]) }, { key: 'age', label: T('p.age'), options: [['young', T('p.young')], ['old', T('p.old')]], when: c => c.view !== 'squares' && c.view !== 'net' }],
    explore: c => { const old = c.age === 'old' && c.view !== 'squares' && c.view !== 'net'; return { page_light: 1, page_young: old ? 0 : 1, page_old: old ? 1 : 0,   // (only the younger page has its squares and its neighbors)
      page_solid: c.view === 'solid' ? 1 : 0, page_mark: c.view === 'solid' ? 1 : 0, page_tiles: c.view === 'squares' ? 1 : 0, page_votes: c.view === 'squares' ? 1 : 0, page_paint: c.view === 'paint' ? 1 : 0, page_net: c.view === 'net' ? 1 : 0, page_up: c.view === 'net' ? 1 : 0, page_rings: 0 }; },
    api: () => ({ reads: RB.T, way: RB.L, things: nN, tiles: NT, square, light: LIGHT }),
  });
});
// ---------------------------------------------------------------- the page as a body (above), built at the load, a slice a step
// Every thing by the numbers page-paint.py cuts it from: rounds by their half sizes and waves, scars by how far out their skin lies, vessels by their run and radius
SETS.page.built = {};
// (numbers in, numbers out, nothing of three.js: a Worker does it. M: data/page.bin's head; A(name): one of its arrays, of the page s)
SETS.page.build = AWAY.clerk(async ({ M, arr, s }, rest) => {
  const A = n => arr[n];
  const KW = M.waves, T = M.T, { sin, cos, asin, hypot, PI, sqrt, max, min, round } = Math, P = [], B = [], U = [], D = [], I = []; let n = 0;
  const waves = (x, y, z, ph, f) => { let w = 0; for (let i = 0; i < 6; i++) w += sin(f * (1 + .37 * i) * (KW[i][0] * x + KW[i][1] * y + KW[i][2] * z) + ph[i]) / (1 + .45 * i); return w / 2.1; };
  // how far the tissue swells, by how far in from its rim (M.edge's places, their steps smoothed away): a cushion, a little uneven
  const [EW, EH, EX, EY] = M.edge, E = A('edge'), G = new Float32Array(EW * EH), UP = .13, IN = .235; for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) { let a = 0, c = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const w = (2 - y * y) * (2 - x * x); a += w * E[min(EH - 1, max(0, j + y)) * EW + min(EW - 1, max(0, i + x))]; c += w; } G[j * EW + i] = a / c / 255 * .92 - .66; } await rest();
  const inn = (x, y) => { const u = min(EW - 1.001, max(0, (x / EX + .5) * EW - .5)), v = min(EH - 1.001, max(0, (.5 - y / EY) * EH - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * EW + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + EW] * (1 - a) + G[k + EW + 1] * a) * b; };
  const swell = (x, y) => { const e = min(1, max(0, inn(x, y) / IN)); return UP * sqrt(1 - (1 - e) * (1 - e)) * (1 + .10 * sin(2.6 * x + 1.1) * cos(3.1 * y)); }, cap = v => max(-2.5, min(2.5, v));
  // p: where it stands (z: over the tissue); x, y: its place on the picture; L: its kind, when the light comes to it, how wet, an egg
  const put = (p, x, y, L, rim) => { P.push(p[0], p[1], p[2]); B.push(rim ? 0 : swell(x, y), cap((swell(x + .012, y) - swell(x - .012, y)) / .024), cap((swell(x, y + .012) - swell(x, y - .012)) / .024)); U.push(x, y); D.push(round(255 * L.kind / 6), round(255 * (L.at || 0)), round(255 * (L.wet || 0)), L.egg ? 255 : 0); return n++; };
  // a patch: a middle and `rows` rounds of `sides` corners, at(row, side) -> [x, y, z, its place on the picture where that is another]
  const patch = (rows, sides, at, L) => { const e = at(0, 0), c = put(e, e[3] === undefined ? e[0] : e[3], e[4] === undefined ? e[1] : e[4], L), b = n; for (let j = 1; j <= rows; j++) for (let i = 0; i < sides; i++) { const q = at(j, i); put(q, q[3] === undefined ? q[0] : q[3], q[4] === undefined ? q[1] : q[4], L); }
    for (let i = 0; i < sides; i++) { const k = (i + 1) % sides; I.push(c, b + i, b + k); for (let j = 1; j < rows; j++) { const p = b + (j - 1) * sides, q = b + j * sides; I.push(p + i, q + i, q + k, p + i, q + k, p + k); } } };
  // ---- the tissue: the picture's own ground, close-set at its rim, and a step down behind it
  const r = A('rim'), m = r.length / 2, step = max(1, round(m / 260)), R = []; for (let i = 0; i < m; i += step) R.push([r[2 * i] / 1e4, r[2 * i + 1] / 1e4]);
  { const N = R.length, F = [0, .16, .32, .46, .58, .68, .76, .82, .87, .91, .94, .965, .985, 1], L = { kind: 5, wet: .35 }, c = put([0, 0, 0], 0, 0, L), b = n, J = F.length; for (let j = 1; j <= J + 1; j++) { for (let i = 0; i < N; i++) { const k = j < J ? F[j] : 1, x = R[i][0] * k, y = R[i][1] * k; put([x, y, j < J ? 0 : -.06 * (j - J + 1)], x * (j < J ? 1 : .985), y * (j < J ? 1 : .985), L, j >= J - 1); } if (j % 4 === 0) await rest(); }
    for (let i = 0; i < N; i++) { const k = (i + 1) % N; I.push(c, b + i, b + k); for (let j = 1; j <= J; j++) { const p = b + (j - 1) * N, q = b + j * N; I.push(p + i, q + i, q + k, p + i, q + k, p + k); } } } await rest();
  // ---- follicles, macrophages, cysts
  const rd = A('rd'), EG = M[s].eggs || [], mix = (a, b, k) => a + (b - a) * k, over = (a, b, k) => { const h = max(0, min(1, .5 + .5 * (a - b) / k)); return mix(b, a, h) + k * h * (1 - h); };
  for (let q = 0; q < rd.length; q += 18) {
    const [kind, stage, cx, cy, cz, rx, ry, rz, turn, wob, f] = rd.subarray(q, q + 11), ph = rd.subarray(q + 11, q + 17), w = rd[q + 17], ca = cos(turn), sa = sin(turn), Q = sqrt(rx * ry), t0 = asin(max(-.9, min(.9, -cz / rz))), c0 = cos(t0), s0 = sin(t0), egg = EG.find(e => e[0] === q / 18), sides = round(10 + 150 * Q), L = { kind, wet: kind === 3 ? .5 : kind === 1 ? .7 : 1 };
    const edge = a => { const x = cos(a) * c0, y = sin(a) * c0, k = 1 + wob * waves(x, y, s0, ph, f); return [k * (ca * rx * x - sa * ry * y), k * (sa * rx * x + ca * ry * y)]; };
    if (kind === 3 && stage === 3) {   // a ripe one stands open: a thick wall, a deep still hollow, the egg on its hill in it
      const H = .46 * Q + .02, mid = (1 + w) / 2, half = (1 - w) / 2, rows = 26, up = k => (k >= mid ? H * sqrt(max(0, 1 - ((k - mid) / half) ** 2)) : k > w ? H * (.50 + .50 * sqrt(1 - ((mid - k) / half) ** 2)) : .022 + (H * .50 - .022) * (k / w) ** 4), at = j => (j < 12 ? w * j / 12 : j < 25 ? mix(w, 1, .5 - .5 * cos((j - 12) / 13 * PI)) : 1);
      patch(rows, sides, (j, i) => { const e = edge(i / sides * 2 * PI), k = at(j), x = cx + e[0] * k, y = cy + e[1] * k; let z = j === rows ? -.03 : up(k); if (egg && j < rows) { const d = hypot(x - egg[1], y - egg[2]), h = egg[4] + .042; if (d < h * 1.25) z = over(z, .010 + .92 * sqrt(max(0, h * h - d * d)), .03); } return [x, y, z]; }, L);
    } else if (kind === 3 && egg) {   // a growing one: a thick ring of cells round its egg
      const H = .62 * Q, rows = 13; patch(rows, sides, (j, i) => { const e = edge(i / sides * 2 * PI), k = min(1, j / (rows - 1)), g = egg[4] / Q, u = (k - (1 + g) / 2) / ((1 - g) / 2); return [cx + e[0] * k, cy + e[1] * k, j === rows ? -.02 : k < g ? H * .45 : H * mix(u < 0 ? .45 : 0, 1, sqrt(max(0, 1 - u * u)))]; }, L);
    } else {   // the small ones, a cell, a cyst: round
      const H = kind === 1 ? 1.9 * Q : kind === 4 ? .7 * Q : .85 * Q, rows = max(5, round(4 + 40 * Q)); patch(rows, max(9, round(9 + 70 * Q)), (j, i) => { const S_ = max(9, round(9 + 70 * Q)), a = i / S_ * 2 * PI, e = edge(a), k = sin(min(1, j / (rows - 1)) * PI / 2), l = kind === 1 ? 1 + .22 * waves(cos(a) * k, sin(a) * k, .6, ph, 3.1) : 1; return [cx + e[0] * k, cy + e[1] * k, j === rows ? -.02 : H * l * cos(min(1, j / (rows - 1)) * PI / 2)]; }, L);
    }
    if (egg && kind === 3) { const [, x, y, , g] = egg, z = stage === 3 ? .012 + .72 * (g + .042) : .62 * Q * .55, S_ = round(20 + 200 * g); patch(12, S_, (j, i) => { const t = j / 12 * 2.0, a = i / S_ * 2 * PI, k = sin(t), b = min(k, .97) * (t > PI / 2 ? 1.02 : 1); return [x + g * k * cos(a), y + g * k * sin(a), z + g * cos(t), x + g * b * cos(a), y + g * b * sin(a)]; }, { kind: 3, wet: 1, egg: 1 }); }
    if (!(q % 90)) await rest();
  }
  // ---- scars: lumps of many lobes grown into each other, one after another in the running light's way (way: from the left over the largest, x, y and how far along)
  const lb = A('lb'), Z = []; for (let q = 0; q < lb.length; q += 4 + 4 * lb[q + 3]) Z.push({ x: lb[q], y: lb[q + 1], R: lb[q + 2], B: Array.from({ length: lb[q + 3] }, (_, i) => lb.subarray(q + 4 + 4 * i, q + 8 + 4 * i)) });
  const W = [Z.reduce((a, b) => (b.x < a.x ? b : a))]; { const big = Z.reduce((a, b) => (b.R > a.R ? b : a)), left = Z.filter(z => z !== W[0]); let next = big === W[0] ? null : big; while (left.length) { const l = W[W.length - 1], z = next || left.reduce((a, b) => (hypot(b.x - l.x, b.y - l.y) < hypot(a.x - l.x, a.y - l.y) ? b : a)); next = null; W.push(z); left.splice(left.indexOf(z), 1); } }
  const way = [[W[0].x - .62, W[0].y + .10], ...W.map(z => [z.x, z.y]), [W[W.length - 1].x + .55, W[W.length - 1].y + .28]]; let sum = 0; for (let i = 0; i < way.length; i++) { if (i) sum += hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); way[i][2] = sum; } for (const p of way) p[2] /= sum; 
  for (const z of Z) {
    const sides = round(34 + 210 * z.R), rows = round(9 + 52 * z.R), rim = Float32Array.from({ length: sides }, (_, i) => { const c = cos(i / sides * 2 * PI), v = sin(i / sides * 2 * PI); let far = 0; for (const [bx, by, bz, br] of z.B) { const x = bx - z.x, y = by - z.y, u = x * c + y * v, w = x * v - y * c, q = br * br - bz * bz - w * w; if (q > 0) far = max(far, u + sqrt(q)); } return far; }), edge = i => (rim[(i + sides - 1) % sides] + 2 * rim[i % sides] + rim[(i + 1) % sides]) / 4, big = max(...rim);   // (the lump by how far from its middle, not by how far to its rim: notches at the rim alone)
    patch(rows, sides, (j, i) => { const k = sin(min(1, j / (rows - 1)) * PI / 2), a = i / sides * 2 * PI, x = z.x + k * edge(i) * cos(a), y = z.y + k * edge(i) * sin(a); if (j === rows) return [x, y, -.03]; const d = hypot(x - z.x, y - z.y) / big; let h = .90 * z.R * sqrt(max(0, 1 - .9 * d * d)); for (const [bx, by, bz, br] of z.B) { const d = 1.2 * br * br - (x - bx) ** 2 - (y - by) ** 2; if (bz > -.01 && d > 0) h = over(h, .95 * bz + .95 * sqrt(d), .11 * z.R + .010); } h *= sqrt(1 - k ** 7); return [x, y, j === rows - 1 ? min(h, .3 * h + .004) : h]; }, { kind: 2, at: way[1 + W.indexOf(z)][2], wet: .72 }); await rest();
  }
  // ---- vessels: the tube itself, out of its cut to its own next cut, the picture of it carried up on its end; and the branches that leave it on the way
  const tb = A('tb'), tp = A('tp'); let at = 0; for (let q = 0; q < tb.length; q += 11) {
    const wob = tb[q + 1], f = tb[q + 2], ph = tb.subarray(q + 3, q + 9), wall = tb[q + 9], tw = tb[q + 10], pt = i => [tp[at + 4 * i] / 1e4, tp[at + 4 * i + 1] / 1e4, tp[at + 4 * i + 2] / 1e4, tp[at + 4 * i + 3] / 1e4], C = Array.from({ length: 41 }, (_, i) => pt(i)), O = C[20], end = 32, sides = O[3] > .06 ? 26 : O[3] > .034 ? 18 : 12, L = { kind: 0, wet: .8 };
    const skin = (c, u, r) => { let g = r; for (let k = 0; k < 2; k++) g = r - wob * waves(c[0] + u[0] * g, c[1] + u[1] * g, c[2], ph, f); return g; }, a = i => i / sides * 2 * PI;
    const ring = (j, i, k) => { const c = C[j], e = C[min(40, j + 1)], b = C[max(0, j - 1)], l = hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]), g = a(i), u = [cos(g), sin(g)], d = (u[0] * (e[0] - b[0]) + u[1] * (e[1] - b[1])) / l; return [c[0] + u[0] * skin(c, u, c[3]) / sqrt(max(.2, 1 - d * d)) * k, c[1] + u[1] * skin(c, u, c[3]) / sqrt(max(.2, 1 - d * d)) * k]; }, home = (i, k) => { const u = [cos(a(i)), sin(a(i))], g = skin(O, u, O[3]); return [O[0] + u[0] * g * k, O[1] + u[1] * g * k]; };
    const lu = 1 - wall, K_ = [0, lu * .55, lu * .94, lu * 1.02, .94], rows = K_.length - 1 + end - 20 + 2;   // (its mouth: the blood a little way down, the wall's ring; then its side, down to the page)
    patch(rows, sides, (j, i) => { const m_ = K_.length - 1; if (j <= m_) { const k = K_[j], p = ring(end, i, k), h = home(i, k); return [p[0], p[1], C[end][2] - (j < 3 ? .55 * O[3] : 0), h[0], h[1]]; } const jj = max(20, end + 1 - (j - m_)), p = ring(jj, i, 1), h = home(i, .93); return [p[0], p[1], j === rows ? -.02 : C[jj][2], h[0], h[1]]; }, L); at += 164;
    for (let t = 0; t < tw; t++, at += 40) { const C2 = Array.from({ length: 10 }, (_, i) => pt(i)); if (C2[0][2] < .02 || C2[0][2] > C[end][2] - .03) continue; const b2 = n; let ref = [0, 0, 1];
      for (let j = 0; j < 10; j++) { const c = C2[j], a = C2[max(0, j - 1)], e = C2[min(9, j + 1)], l = hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]), t_ = [0, 1, 2].map(k => (e[k] - a[k]) / l), d = ref[0] * t_[0] + ref[1] * t_[1] + ref[2] * t_[2]; ref = ref.map((v, k) => v - d * t_[k]); const m_ = hypot(...ref); ref = ref.map(v => v / m_); const v = [t_[1] * ref[2] - t_[2] * ref[1], t_[2] * ref[0] - t_[0] * ref[2], t_[0] * ref[1] - t_[1] * ref[0]];
        for (let i = 0; i < 7; i++) { const g = i / 7 * 2 * PI, r = c[3] * (j === 9 ? .25 : 1), h = home(i, .9); put([0, 1, 2].map(k => c[k] + (ref[k] * cos(g) + v[k] * sin(g)) * r), h[0], h[1], L); if (j) { const k = (i + 1) % 7, p = b2 + (j - 1) * 7, q2 = b2 + j * 7; I.push(p + i, p + k, q2 + k, p + i, q2 + k, q2 + i); } } } } await rest();
  }
  const N = new Float32Array(3 * n); for (let f = 0; f < I.length; f += 3) { const a = 3 * I[f], b = 3 * I[f + 1], c = 3 * I[f + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } } await rest();
  const nb = new Int8Array(3 * n); for (let i = 0; i < 3 * n; i += 3) { const l = hypot(N[i], N[i + 1], N[i + 2]) || 1; for (let k = 0; k < 3; k++) nb[i + k] = round(127 * N[i + k] / l); }
  return { P: Float32Array.from(P), N: nb, C: Float32Array.from(B), D: Uint8Array.from(D), U: Float32Array.from(U), I: n > 65535 ? Uint32Array.from(I) : Uint16Array.from(I), way };
});
SETS.page.shape = v => { const g = new THREE.BufferGeometry(), at = (k, a, w, one) => g.setAttribute(k, new THREE.BufferAttribute(a, w, one)); at('position', v.P, 3, false); at('normal', v.N, 3, true); at('color', v.C, 3, false); at('aMat', v.D, 4, true); at('aUv', v.U, 2, false); g.setIndex(new THREE.BufferAttribute(v.I, 1)); g.userData.way = v.way; return g; };
// (in the clerk, as soon as the file is here; a geometry of it once it is done)
MODELS.when('page', () => { for (const s of ['y', 'o']) { const arr = Object.fromEntries(['rd', 'lb', 'tb', 'tp', 'rim', 'edge'].map(n => [n, MODELS.arr('page', s + n).slice()])); SETS.page.build({ M: MODELS.meta('page'), arr, s }, Object.values(arr).map(a => a.buffer)).then(v => { SETS.page.built[s] = SETS.page.shape(v); }, e => { SETS.page.built.e = e; }); } });
SETS.page.prep = ms => { const B = SETS.page.built; if (!MODELS.prep('page', ms)) return false; if (B.e) throw B.e; return !!(B.y && B.o); };
