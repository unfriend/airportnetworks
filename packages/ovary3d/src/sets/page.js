// The page: a stained slice of ovary, a sheet of light as wide as a window, and what the readers make of it (src/README.md, "page"). Data: models/page.mjs,
// all of it from one layout, drawn and painted by us: nobody's slide. The picture holds no colours but the two dyes, how much light each lets
// through; the shader puts the lamp behind them. There is no glass and no frame: past the tissue's ragged rim the light dies away. Everything stands in
// the page's own units (W wide, H high), flat, and is bent round you as it is drawn.
//   page_light   0 .. 1  the lamp comes up, from the middle outwards
//   page_solid   0 .. 1  the page thickens into the block it was cut from: one body of tissue that lets the light through, the picture still at its middle, and in it, each
//                        exactly where it is cut, the whole things: follicles as balls, scars as folded lumps, vessels from the back face to the front one
//   page_rings   0 .. 1  rings drawn by a hand, one of each kind first, then all of them
//   page_tiles   0 .. 1  it breaks into squares that stand apart in the air, each with its piece of the picture
//   page_votes   0 .. 1  each square takes the color it was given (a few wrong)
//   page_paint   0 .. 1  color wells up inside each thing and stops at its edge (one cyst missed, one half)
//   page_net     0 .. 1  thin light runs over the tissue from one follicle to its neighbors, then to theirs, and round each thing it comes to (an illustration)
//   page_young, page_old   0 .. 1  which page; both: side by side
//   page_one     0 .. 1  one square (a growing follicle's) comes away towards you and opens to a wider piece of the page: the grove's square, the same picture (OVARY3D_DATA.place.square)
//   page_alone   0 .. 1  the other squares go out, one here, one there, till only that one is left (the forest's first picture)
//   page_kind    -1 all kinds .. 0 vessel, 1 macrophage, 2 corpus albicans, 3 follicle, 4 cyst: that kind lit, the rest dim (jumps: STEP);
//   page_kind_vessel, _macrophage, _albicans, _follicle, _cyst   0 .. 1  the same, eased
// api().light (never set.light: sets/look.js reads that as a number, how light a scene is): the light the page throws into the place round it, for whoever draws that place: { level 0 .. 1, color [r, g, b] linear, at [x, y, z] (the set's own frame), wide, high }
SETS.page = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('page'), fx = FX.of(set), A = n => MODELS.arr('page', n), P_ = STAIN(), { W, H, T: DEEP, SC, BEND, KIND, COL, bend, bends: BENDS, glsl: PIC, pane: PANE, own: STAINED } = P_;
  const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), v1 = x => ({ value: x }), f3 = x => x.toFixed(4), b8 = c => c.map(v => Math.round(255 * Math.sqrt(v)));
  const root = new THREE.Group(); root.scale.setScalar(SC); set.group.add(root);
  const uKa = v4(0, 0, 0, 0), uKb = v1(0), uPaint = v1(0), uTile = v4(0, 0, 0, 0), uRing = v1(0), uNet = v1(0), uSolid = v1(0), SHARE = { uKa, uKb, uPaint, uTile, uRing, uNet, uSolid };
  const get = (m, k, f) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: f, set() {} }), LAST = '{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (ar ? vOn : 1.0); }';
  // laid over what is there, as far as pgA covers it; `thin` false: a solid sheet, nothing to blend
  const glassy = (m, thin, whole = false) => { FX.over(m); if (!m.fragmentShader.includes(LAST)) throw new Error('page: the look has changed its last line'); m.fragmentShader = m.fragmentShader.replace(LAST, '{ bool ar = uAR > 0.5; gl_FragColor = vec4(fxFin(ar ? c : mix(vBk, c, vOn)), 1.0) * (pgA * pgV * (ar ? vOn : 1.0)); }'); const on = () => FX.u.uAR.value > .5 || thin(); get(m, 'transparent', on); get(m, 'blending', () => (on() ? THREE.CustomBlending : THREE.NoBlending)); get(m, 'depthWrite', () => (whole ? FX.u.uAR.value <= .5 || (!thin() && set.uA.value > .98) : !on())); return m; };   // (whole: nothing of it is see-through once it is not thin, so in your own room too it hides what is behind it; before the page it always says how far off it is, or the lens takes it for far away)
  yield;
  // ---------------------------------------------------------------- the page, twice: the tissue, the light round it, and the block it is cut from
  // Every point of the block works out for itself what the light has come through: the ray from your eye goes in at the block's face, crosses the picture at its middle,
  // meets a thing or the far wall. It is a sum of the dyes on the way, so nothing has to be laid over anything: one solid mesh, drawn once
  const VIEW = 'float clear, lamp = pgLamp(vXY); vec3 pic = pgPic(vXY, vec2(1.0), lamp, clear);';
  const BLOCK = `
uniform float uSolid; const float R_ = ${f3(BEND)};
float bkHit(vec2 o, vec2 d, float a, float b, float s, float rp, float z) { float r = R_ - z; return (s * sqrt(max(b * b - a * (rp - r) * (rp + r), 0.0)) - b) / a; }   // along the ray from here to where the block is at the depth z
vec2 bkFlat(vec3 q) { return vec2(R_ * atan(q.x, R_ - q.z), q.y); }`;
  const DEPTHS = `
  vec3 d = normalize(vB - vE); vec2 o_ = vec2(vB.x, vB.z - R_); float rp = length(o_), zp = R_ - rp, a_ = max(dot(d.xz, d.xz), 1e-4), b_ = dot(o_, d.xz), s_ = b_ > 0.0 ? 1.0 : -1.0, T_ = ${f3(DEEP)} * uSolid, thing = vUv.y;
  float tQ = bkHit(o_, d.xz, a_, b_, s_, rp, 0.0), tE = min(bkHit(o_, d.xz, a_, b_, s_, rp, s_ * T_), 0.0), tX = max(bkHit(o_, d.xz, a_, b_, s_, rp, -s_ * T_), 0.0);
  vec2 Q = bkFlat(vB + d * tQ), E = bkFlat(vB + d * tE); float eE = pgEdge(E), zE = s_ * T_; vec3 nE = pgTurn(E.x, vec3(0.0, 0.0, s_));
  float sE = 0.0, sX = 0.0; if (eE < 0.0) { sE = 1.0;   // in by the side: between the front face's plane, out of the tissue, and here
    float lo = tE, hi = 0.0; for (int i = 0; i < 6; i++) { float m_ = 0.5 * (lo + hi); if (pgEdge(bkFlat(vB + d * m_)) < 0.0) lo = m_; else hi = m_; }
    tE = hi; vec3 q_ = vB + d * tE; E = bkFlat(q_); zE = R_ - length(vec2(q_.x, q_.z - R_)); vec2 g_ = vec2(pgEdge(E + vec2(0.06, 0.0)) - pgEdge(E - vec2(0.06, 0.0)), pgEdge(E + vec2(0.0, 0.06)) - pgEdge(E - vec2(0.0, 0.06))); nE = pgTurn(E.x, normalize(vec3(-g_, 1e-4))); eE = 0.0;
  }
  vec2 X = bkFlat(vB + d * tX); if (pgEdge(X) < 0.004) { sX = 1.0; float lo = 0.0, hi = tX; for (int i = 0; i < 4; i++) { float m_ = 0.5 * (lo + hi); if (pgEdge(bkFlat(vB + d * m_)) < 0.0) hi = m_; else lo = m_; } tX = lo; X = bkFlat(vB + d * tX); } if (thing < 0.5) tX = 0.0;`;
  function page(s) {
    const own = STAINED(s, SHARE), g = new THREE.Group(); root.add(g); const add = (geo, m, order) => { const e = new THREE.Mesh(geo, m); e.frustumCulled = false; e.renderOrder = order; g.add(e); return e; };
    const flat = { coat: .5, side: THREE.DoubleSide, uniforms: own, head: BENDS + 'varying vec2 vXY;', move: 'vXY = p.xy; n = pgTurn(p.x, n); p = pgBend(p);' };
    const star = P_.star(s), sheet = add(star, FX.solid(set, Object.assign({ geo: star, fhead: PIC, body: VIEW + PANE + ' m.emi += vBk * (1.0 - smoothstep(0.0, 0.9, uLamp.y * 2.9 - length(vXY)));' }, flat)), 1);
    const rg = P_.round(s), glow = add(rg, glassy(FX.solid(set, Object.assign({ geo: rg, fhead: PIC + 'uniform vec4 uTile; uniform float uSolid;', body: `float lamp = pgLamp(vXY) * mix(0.35, 1.0, uLamp.w), e_ = pgFar(pgEdge(vXY)); vec3 pic = pgRound(e_); e_ *= lamp * lamp; ${PANE} pgA = e_ * mix(1.0, 0.45, uSolid) * (1.0 - smoothstep(0.0, 0.30, uTile.x));` }, flat)), () => true), 30); get(glow.material, 'depthFunc', () => (panesOn && uTile.value.x < .3 ? THREE.AlwaysDepth : THREE.LessEqualDepth));   // (as the squares part it goes over them till it is out)
    const bg = SETS.page.built[s], hue = '(k_ < 0.5 ? uCols[0] : k_ < 1.5 ? uCols[1] : k_ < 2.5 ? uCols[2] : k_ < 3.5 ? uCols[3] : uCols[4])';
    const block = add(bg, FX.solid(set, { geo: bg, uv: true, coat: .7, uniforms: own, head: BENDS + BLOCK + 'varying vec3 vB, vE;', move: `p.z *= uSolid; n = normalize(vec3(n.xy, n.z / max(uSolid, 0.02))); n = pgTurn(p.x, n); p = pgBend(p); vB = p;`, last: 'vE = (eye - W[3].xyz) / W[0].x;', fhead: PIC,
      // color: how far out its hollow goes, its wall's two dyes; aMat: its middle's two dyes, how milky, how large; aUv: its kind, 1 (0: the block's own walls)
      body: `${DEPTHS}
  vec2 uq = pgUV(Q); vec3 mq = texture2D(uPm, uq).rgb; float in_ = smoothstep(0.44, 0.54, mq.r), clear, lamp = pgLamp(Q), lq = lamp; vec3 N = normalize(vN); float nv = clamp(-dot(N, d), 0.0, 1.0), k_ = floor(vUv.x * 5.0 + 0.5);
  float eQ = pgEdge(Q); vec2 ul = pgUV(Q * (1.0 - 0.22 * (1.0 - smoothstep(-0.06, 0.16, eQ)))), low = vec2(-log(max(textureLod(uPh, ul, 6.0).r, 0.05)), -log(max(textureLod(uPe, ul, 5.4).r, 0.05))); vec3 gel = pgOD(0.08 + 0.50 * low.x, 0.34 + 0.55 * low.y, 0.0, 0.0) * (1.0 + 1.5 * (1.0 - smoothstep(-0.05, 0.03, eQ)));   // what a depth of 1 of the tissue itself takes
  vec3 lam = pgTint(pgDyes(uq), mq, vec2(1.0)); lamp *= mix(uLamp.w, pgLit(floor(mq.g * 5.1)), smoothstep(0.38, 0.52, mq.r));
  vec3 side_ = vec3(0.0); float depth = max(-tE, 0.0), through = max(tX - tE, 0.0), keep = mix(1.0, mix(0.30, 0.92, in_), uSolid);
  if (sE + sX > 0.5) { vec2 r_ = sE > 0.5 ? E : X; float zr = sE > 0.5 ? zE : R_ - length(vec2(vB.x + d.x * tX, vB.z + d.z * tX - R_)); vec2 us = pgUV(r_ * (0.975 - 0.11 * (1.0 - abs(zr) / max(T_, 1e-3)))); side_ = pgTint(pgDyes(us), vec3(0.0), vec2(1.0)) * (0.62 * uSolid); }   // (its sides are tissue too: what lies just inside the rim, folded over the edge)
  vec3 glowing = pgDusk(lamp) * exp(-1.18 * (gel * through + lam * keep + side_)), pic = glowing;
  float edge = exp2(-pow((mq.r - 0.5) / 0.045, 2.0)) * step(abs(Q.x), 1.5) * step(abs(Q.y), 1.0) * pgLit(floor(mq.g * 5.1));
  if (thing > 0.5) {
    vec3 M_ = vec3(vBake.w, vBake.x, vBake.y); float b2 = 1.0 - nv * nv, w_ = vCol.r, all = nv, core = sqrt(max(w_ * w_ - b2, 0.0)), wall = all - core, mine = pgLit(k_); vec2 ln = vec2(vCol.a, M_.x) * 3.0;
    vec3 od = pgOD(vCol.g * 3.0 * wall, vCol.b * 3.0 * wall, 0.0, 0.0) + pgOD(ln.x * core, ln.y * core, clamp(ln.y - 1.1, 0.0, 1.0) * 1.6 * core, k_ == 1.0 ? 0.5 * nv : 0.0); float same = in_ * step(abs(floor(mq.g * 5.1) - k_), 0.1);
    vec3 self = pgDusk(lq * mine) * exp(-1.18 * (gel * through * (1.0 - 0.80 * nv * M_.z) + od * (1.0 - 0.62 * same) + lam * keep * mix(0.7, 1.0, same) + side_));
    float key = clamp(dot(N, uKey) * 0.6 + 0.4, 0.0, 1.0), rim = pow(1.0 - nv, 2.5), near = exp2(-1.5 * depth); vec3 tint = mix(vec3(1.0, 0.90, 0.88), ${hue}, 0.45);
    self = self * (0.66 + 0.46 * key) + tint * (lq * mine * (M_.y * (0.03 + 0.10 * key) + 0.24 * rim)); vec3 R = reflect(d, N); self += vec3(1.0, 0.95, 0.9) * (lq * mine * 0.55 * smoothstep(0.93, 0.995, dot(R, uKey)));   // (a soft lamp in its wet skin)
    pic = mix(glowing, self, mix(0.45, 1.0, near) * smoothstep(0.02, 0.50, uSolid)); edge = max(edge * 0.6, exp2(-zp * zp * 6.0e4) * near * mine);
  }
  float lw = max(0.009, 1.5 * length(fwidth(Q))), line = smoothstep(lw, lw * 0.15, eE > 0.0 ? eE : T_ - abs(zE)) * min(1.0, 0.014 / lw); pic += vec3(1.0, 0.94, 0.90) * (lq * uSolid * (0.30 * edge + 0.26 * line)); ${PANE} m.n = nE; m.coat *= (smoothstep(0.0, 0.3, uSolid) * 0.6 + 0.4) * (1.0 - 0.65 * sE);` }), 0);
    return { g, own, sheet, glow, block };
  }
  const Y = page('y'), O = page('o'), ONE = OVARY3D_DATA.place.square, XRP = { at: [.62, -.04, -2.5], big: 3.6, most: 1.24 }, ONEXR = { at: [0, 0, 0], big: 1, most: 1 };   // (in a headset: the tissue 2.5 m wide, clear of the panel on your left)
  yield;
  // ---------------------------------------------------------------- the squares: thin panes, each with its piece of the picture
  const TS = W / 24, TI = A('ytile'), NT = TI.length / 4, r = K.rng(77); let square = null;
  const panes = (() => {
    const b = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.instanceCount = NT; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const P = new Float32Array(4 * NT), Q = new Float32Array(4 * NT), C = new Uint8Array(4 * NT), xy = i => [(TI[4 * i] - 12.5) * TS, (8.5 - TI[4 * i + 1]) * TS]; let one = 0, best = 9; for (let i = 0; i < NT; i++) { const [x, y] = xy(i), d = Math.hypot(x - ONE.win[0], y - ONE.win[1]); if (TI[4 * i + 3] === 3 && d < best) { best = d; one = i; } } square = xy(one);
    for (let i = 0; i < NT; i++) { const [x, y] = xy(i), k = TI[4 * i + 3]; P.set([x, y, (r() - .5) * .85, TI[4 * i + 2] > 26 ? 1 : 0], 4 * i); Q.set([clamp(.5 * (x / W + .5) + .5 * r(), 0, 1), k < 5 ? 1 : 0, (r() - .5) * .5, i === one ? 9 : (r() - .5) * .5], 4 * i); C.set([...(k < 5 ? b8(COL[k]) : [255, 255, 255]), 255 * Math.min(k, 5) / 5], 4 * i); }
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(Q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(C, 4, true));
    const m = glassy(FX.solid(set, { geo: g, coat: .6, uniforms: Y.own, fhead: PIC, head: BENDS + 'uniform vec4 uTile; varying vec2 vXY; varying vec4 vGel; varying vec3 vEO;',
      move: `float T = uTile.x, far = smoothstep(0.0, 0.55, T), one = iQuat.w > 5.0 ? uTile.z : 0.0, od = iQuat.x, vt = smoothstep(od * 0.9, od * 0.9 + 0.1, uTile.y), hop = vt * (1.0 - vt) * 4.0; vXY = mix(at.xy, vec2(${f3(ONE.win[0])}, ${f3(ONE.win[1])}), one) + position.xy * mix(${f3(TS)}, ${f3(ONE.win[2])}, one); vEO = vec3(abs(normal.z) < 0.5 ? 1.0 : 0.0, iQuat.w > 5.0 ? 1.0 : 1.0 - mix(0.62, 0.12, uTile.y) * uTile.z, iPos.w);
  vGel = vec4(tint.rgb, vt * (iQuat.y > 0.5 ? 1.0 : -1.0)); tint.rgb = vec3(1.0); float s_ = mix(1.0, 0.90, far) * (iPos.w > 0.5 ? 1.0 : 1.0 - smoothstep(0.0, 0.10, T)) * mix(1.0 + ${f3(ONE.at[3] / SC / TS / .9 - 1)} * one, 1.0 - smoothstep(0.62 * fract(od * 7.31), 0.62 * fract(od * 7.31) + 0.38, uTile.w), iQuat.w > 5.0 ? 0.0 : 1.0);
  vec3 l_ = position * vec3(vec2(${f3(TS)}) * s_, 0.016 * far); float ry = iQuat.z * T * 0.5 * (1.0 - one), rx = (iQuat.w > 5.0 ? 0.0 : iQuat.w) * T * 0.36; l_.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * l_.xz; l_.yz = mat2(cos(rx), sin(rx), -sin(rx), cos(rx)) * l_.yz; n.xz = mat2(cos(ry), sin(ry), -sin(ry), cos(ry)) * n.xz;
  p = vec3(at.xy * (1.0 + 0.10 * T), at.z * T + 0.04 * hop + 0.010 * T * sin(uT * 0.5 + 40.0 * od)); p = mix(p, vec3(0.0, ${f3(ONE.at[1] / SC)}, ${f3(ONE.at[2] / SC)}), one) + l_; n = mix(pgTurn(p.x, n), n, one); p = mix(pgBend(p), p, one); at = vec4(0.0, 0.0, 0.0, 1.0); q = vec4(0.0, 0.0, 0.0, 1.0); if (s_ < 0.02) on = 0.0;`,
      body: `${VIEW} float ga = abs(vGel.w), gl = max(vGel.w, 0.0), lu = dot(pic, vec3(0.3, 0.5, 0.2)), vEdge = vEO.x;
  vec3 gel = pow(vGel.rgb, vec3(0.80)); pic = mix(pic, gel * (lamp * (0.20 + 1.25 * lu)), gl * 0.94); pic *= mix(vec3(1.0), vec3(0.34, 0.20, 0.33), ga * (1.0 - gl)) * vEO.y;   // (a vote: a pane of colored glass before the picture, the lamp still behind it; no vote: the lamp turned down)
  if (vEdge > 0.5) pic = mix(vec3(0.86, 0.84, 0.90), gel * 1.35 + 0.10, gl) * (lamp * mix(0.70, 1.0, gl) * mix(1.0, 0.30, ga * (1.0 - gl)) * vEO.y); ${PANE} pgA = max(smoothstep(-0.012, 0.0, pgEdge(vXY)), vEO.z * max(smoothstep(0.0, 0.25, uTile.x), vEdge));` }), () => uTile.value.x < .26, true);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 1; Y.g.add(e); return e;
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
    const I = A('yring'), P = A('yringp'), cs = [], at = i => [NODE[4 * i], NODE[4 * i + 1]], shape = i => { const [a, m] = I.subarray(4 * i, 4 * i + 2), q = []; for (let j = 0; j < Math.round(m / 1.07); j++) q.push([P[2 * (a + j)] / 1e4, P[2 * (a + j) + 1] / 1e4]); return q; }, SH = Array.from({ length: nN }, (_, i) => shape(i));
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
    const e = FX.threads(set, cs, { minPx: .85, light: 1, hot: .22, uniforms: Y.own, head: 'uniform float uNet;' + LIT, move: `float kd_ = floor(iAux.z * 5.0), go = clamp((uNet - iAux.w) / light, 0.0, 1.0), s0 = s2.x, e0 = clamp((go - s0) / max(s2.y - s0, 1e-3), 0.0, 1.0), li_ = (fract(iAux.z * 5.0) - 0.1) * 1.25; B = mix(A, B, e0);
  float run = fract(0.5 * (s0 + s2.y) * 0.8 - uT * 0.16 + 13.0 * iAux.w) - 0.5; light = e0 <= 0.0 ? 0.0 : pgLit(kd_) * li_ * (1.75 + 5.0 * exp2(-40.0 * (go - s0) * (go - s0)) * step(go, 0.999) + 1.1 * exp2(-90.0 * run * run) * smoothstep(0.9, 1.0, uNet));` });
    Y.g.add(e); return e;
  })();
  // dust in the light before the page
  { const n = 90, e = FX.glow(set, n, { light: .55, fall: 3, uniforms: Y.own, head: 'uniform vec4 uLamp;', move: 'float a_ = 61.0 * fract(P.x * 7.3 + P.y * 3.1); P += vec3(0.05 * sin(uT * 0.11 + a_), 0.06 * sin(uT * 0.08 + 1.7 * a_), 0.05 * sin(uT * 0.09 + 2.3 * a_)); light *= uLamp.y * (0.55 + 0.45 * sin(uT * 0.6 + a_));' });
    for (let i = 0; i < n; i++) { const x = (r() - .5) * 3.4, y = (r() - .5) * 2.2, z = .12 + 1.0 * r() * r(); e.at.iPos.set([...bend(x, y, z), .0045 + .008 * r() * r()], 4 * i); e.at.iCol.set([255, 236, 230, 70 + 110 * r()], 4 * i); } e.sent(); root.add(e); }
  yield;
  // ----------------------------------------------------------------
  // (asked as the picture is drawn, not in update: the forest may come or go in this very frame, after the page's turn, and for that one frame nobody would show the square)
  let panesOn = false, alone = false; Object.defineProperty(panes, 'visible', { get: () => { const G_ = typeof GL !== 'undefined' && GL.sets && GL.sets.grove; return panesOn && !(alone && G_ && G_.group.visible); }, set() {} });
  const BOTH = [Y, O], LIGHT = { level: 0, color: [0, 0, 0], at: [0, 0, 0], wide: 2.8 * SC, high: 1.75 * SC }, MEAN = [P_.mean('y'), P_.mean('o')], VOTED = [0, 1, 2].map(i => { let s = 0, n = 0; for (let k = 0; k < NT; k++) { const v = TI[4 * k + 3]; if (TI[4 * k + 2] > 26) { s += v < 5 ? .55 * COL[v][i] : .10; n++; } } return s / n; });
  function update(S, t) {
    const c = k => clamp(S[k], 0, 1), lit = c('page_light'), y = c('page_young'), o = c('page_old'), tl = c('page_tiles'), vo = c('page_votes'), ri = c('page_rings'), ne = c('page_net'), so = c('page_solid'), one = c('page_one'), al = c('page_alone'), kd = Math.round(S.page_kind);
    let some = 0; const k = i => { const v = kd === i ? 1 : c('page_kind_' + KIND[i]); some += v; return v; };
    uKa.value.set(k(0), k(1), k(2), k(3)); uKb.value = k(4); uPaint.value = c('page_paint'); uTile.value.set(tl, vo, st(0, 1, one), al);
    { const X = ONE.xr, q = st(0, 1, one); for (let i = 0; i < 3; i++) ONEXR.at[i] = lerp(XRP.at[i], X.at[i], q); ONEXR.big = lerp(XRP.big, X.big, q); ONEXR.most = lerp(XRP.most, X.most, q); } uRing.value = ri; uNet.value = ne; uSolid.value = so;
    const quiet = (1 - .42 * st(0, .34, ri) * (1 - so)) * (1 - .66 * st(0, .16, ne)) * (1 - lerp(.17, .07, vo) * al),   // (the square left alone: the light the forest shows it in, sets/grove.js, so neither comes nor goes with a jump)
       apart = tl > .001 || vo > .001, both = y * o, keep = lerp(1, .30, Math.min(some, 1));
    for (const P of BOTH) {
      const a = P === Y ? y : o, me = P === Y; P.g.visible = a > .004; if (!P.g.visible) continue;
      P.own.uLamp.value.set(lit * a * (me ? quiet : 1), lit, t * .11, keep); P.g.scale.setScalar(lerp(1, .56, both) * lerp(.6, 1, a)); P.g.position.set((me ? -.92 : .92) * both, 0, -1.2 * (1 - a));
      const flat = !(me && apart); P.sheet.visible = flat && so <= .001; P.block.visible = flat && so > .001; P.glow.visible = flat || tl < .3;
    }
    panesOn = apart; alone = al > .999;   // (the forest shows the one square itself, in the same place)
    rings.visible = ri > .001; net.visible = ne > .001; fx.gain(.5, .4, .9, 1);
    // the light it throws into the place round it: what the tissue lets through of the lamp, less as the squares go out
    { const w = y + o > 1 ? 1 / (y + o) : 1, left = 1 - .97 * al, part = (some > .01 ? lerp(1, .42, Math.min(some, 1)) : 1); LIGHT.level = lit * Math.min(1, y + o) * quiet * part * left * (1 - .25 * vo); for (let i = 0; i < 3; i++) LIGHT.color[i] = lerp(w * (y * MEAN[0][i] + o * MEAN[1][i]), VOTED[i], vo * y); LIGHT.at[2] = .5 * so * DEEP * SC; }
  }
  const first = (k, side = 0) => { let b = null; for (let i = 0; i < nN; i++) if (NODE[4 * i + 3] === k && (!b || NODE[4 * i + 2] > b[2])) b = NODE.subarray(4 * i, 4 * i + 4); return bend(b[0] + side * b[2], b[1] + b[2], .06).map(v => v * SC); };
  const kinds = {}; for (const k of KIND) kinds['page_kind_' + k] = 0;
  return Object.assign(set, {
    mood: { top: '#0c0a10', low: '#070609', pool: '#241c24', size: 1.25, up: .02 },
    params: Object.assign({ page_light: 1, page_solid: 0, page_rings: 0, page_tiles: 0, page_votes: 0, page_paint: 0, page_net: 0, page_young: 1, page_old: 0, page_one: 0, page_alone: 0, page_kind: -1 }, kinds),
    update,
    anchors: { center: [0, 0, 0], vessel: first(0), macrophage: first(1), albicans: first(2), follicle: first(3), cyst: first(4), square: ONE.at.slice(0, 3), net: [.2, .2, .2] },
    labels: KIND.map((k, i) => ({ text: () => [T('kn.' + k), ''], at: k, cls: ['mag', 'grn', '', 'amb', 'cyn'][i], alpha: S => (S.page_young > .5 && S.page_old < .5 && Math.round(S.page_kind) === i ? 1 : 0) })),
    // (default: the bench's `up`; both: the two pages side by side; seat: a headset's)
    cam: { default: [0, 2, 3.05, 0, 0, 0], near: [-10, 3, 2.0, -.35, .1, 0], side: [31, 9, 3.0, 0, 0, .1], one: OVARY3D_DATA.place.view.one, both: [0, 3, 3.6, 0, 0, 0] },
    xr: ONEXR,
    controls: [{ key: 'view', label: T('p.view'), options: ['stained', 'solid', 'squares', 'paint', 'net'].map(k => [k, T('p.' + k)]) }, { key: 'age', label: T('p.age'), options: [['young', T('p.young')], ['old', T('p.old')]], when: c => c.view !== 'squares' && c.view !== 'net' }],
    explore: c => { const old = c.age === 'old' && c.view !== 'squares' && c.view !== 'net'; return { page_light: 1, page_young: old ? 0 : 1, page_old: old ? 1 : 0,   // (only the younger page has its squares and its neighbors)
      page_solid: c.view === 'solid' ? 1 : 0, page_tiles: c.view === 'squares' ? 1 : 0, page_votes: c.view === 'squares' ? 1 : 0, page_paint: c.view === 'paint' ? 1 : 0, page_net: c.view === 'net' ? 1 : 0, page_rings: 0 }; },
    api: () => ({ things: nN, tiles: NT, square, light: LIGHT }),
  });
});
// ---------------------------------------------------------------- the block and what is in it, built at the load, a slice a step
// the things as page-paint.py cuts them: rounds by their half sizes and waves, scars by how far out their skin lies, vessels by their run and radius, in slices as the page is one
SETS.page.built = {};
SETS.page.build = AWAY.clerk(async ({ M, R }, rest) => {
  const A = n => R[n], KW = M.waves, T = M.T, { sin, cos, hypot, PI, sqrt, max, min, round } = Math, P = [], C = [], D = [], U = [], I = [], soft = []; let n = 0;
  const waves = (x, y, z, ph, f) => { let w = 0; for (let i = 0; i < 6; i++) w += sin(f * (1 + .37 * i) * (KW[i][0] * x + KW[i][1] * y + KW[i][2] * z) + ph[i]) / (1 + .45 * i); return w / 2.1; };
  // dye: its wall's two dyes, its middle's two; w: how far out the middle goes; milk: how much light it sends back; size: against the block
  const put = (p, L) => { P.push(p[0], p[1], p[2]); C.push(round(255 * L.w), round(85 * L.dye[0]), round(85 * L.dye[1])); D.push(round(85 * L.dye[2]), round(85 * L.dye[3]), round(255 * L.milk), round(255 * L.size)); U.push(51 * L.kind, L.wall ? 0 : 255); return n++; };
  const ball = (rows, sides, at, L) => { const a = put(at(0, 0), L), o = n; for (let j = 1; j < rows; j++) for (let i = 0; i < sides; i++) put(at(j, i), L); const b = put(at(rows, 0), L); for (let i = 0; i < sides; i++) { const k = (i + 1) % sides; I.push(a, o + k, o + i, b, o + (rows - 2) * sides + i, o + (rows - 2) * sides + k); for (let j = 0; j < rows - 2; j++) { const p = o + j * sides, q = p + sides; I.push(p + i, p + k, q + k, p + i, q + k, q + i); } } };
  const FOL = [[1.1, .55, .10, .62], [1.6, .75, .12, .70], [2.0, .95, .12, .80], [2.1, .95, .03, .34], [.55, 1.1, .10, .45]];
  const rd = A('rd'); for (let q = 0; q < rd.length; q += 18) {
    const [kind, stage, cx, cy, cz, rx, ry, rz, turn, wob, f] = rd.subarray(q, q + 11), ph = rd.subarray(q + 11, q + 17), w = rd[q + 17], ca = cos(turn), sa = sin(turn), R = sqrt(rx * ry), rows = 2 * round(3 + 16 * sqrt(R)), sides = round(9 + 60 * sqrt(R));
    const L = { kind, w: kind === 1 ? .3 : w, dye: kind === 1 ? [.30, .55, .10, .45] : kind === 4 ? [.75, .5, .0, .14] : FOL[stage], milk: kind === 1 ? .6 : .35, size: min(1, R / T) };
    ball(rows, sides, (j, i) => { const th = (.5 - j / rows) * PI, a = i / sides * 2 * PI, x = cos(a) * cos(th), y = sin(a) * cos(th), z = sin(th), k = 1 + wob * waves(x, y, z, ph, f); return [cx + k * (ca * rx * x - sa * ry * y), cy + k * (sa * rx * x + ca * ry * y), cz + k * rz * z]; }, L); if (!(q % 126)) await rest();
  }
  const lb = A('lb'), lr = A('lr'); let o = 0; for (let q = 0; q < lb.length; q += 5) {
    const [cx, cy, cz, rows, sides] = lb.subarray(q, q + 5), h = rows / 2, R = lr[o + h * sides] / 1e4, O = o; ball(rows, sides, (j, i) => { const jj = rows - j, th = (jj / rows - .5) * PI, a = i / sides * 2 * PI, r = lr[O + jj * sides + i] / 1e4; return [cx + r * cos(a) * cos(th), cy + r * sin(a) * cos(th), cz + r * sin(th)]; }, { kind: 2, w: .93, dye: [.12, .60, .03, .52], milk: 1, size: min(1, R / T) }); o += (rows + 1) * sides; await rest();
  }
  // a vessel: rings that lie level, as the page does, so that the ring at 0 is its cut and the two ends lie in the block's faces
  const tb = A('tb'), tp = A('tp'); let at = 0; for (let q = 0; q < tb.length; q += 11) {
    const art = tb[q], wob = tb[q + 1], f = tb[q + 2], ph = tb.subarray(q + 3, q + 9), wall = tb[q + 9], tw = tb[q + 10], pt = i => [tp[at + 4 * i] / 1e4, tp[at + 4 * i + 1] / 1e4, tp[at + 4 * i + 2] / 1e4, tp[at + 4 * i + 3] / 1e4], L = { kind: 0, w: 1 - wall, dye: art ? [.55, 1.25, .03, 1.75] : [.42, .95, .03, 1.95], milk: .25, size: .12 };
    const Q = Array.from({ length: 41 }, (_, i) => pt(i)), sides = Q[20][3] > .06 ? 20 : Q[20][3] > .034 ? 14 : 10, b = n, skin = (c, u, r) => { let g = r; for (let k = 0; k < 2; k++) g = r - wob * waves(c[0] + u[0] * g, c[1] + u[1] * g, c[2] + u[2] * g, ph, f); return g; };
    for (let j = 0; j < 41; j++) { const c = Q[j], a = Q[max(0, j - 1)], e = Q[min(40, j + 1)], l = hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]), tx = (e[0] - a[0]) / l, ty = (e[1] - a[1]) / l; for (let i = 0; i < sides; i++) { const g = i / sides * 2 * PI, u = [cos(g), sin(g), 0], d = u[0] * tx + u[1] * ty, r = skin(c, u, c[3]) / sqrt(max(.2, 1 - d * d)); put([c[0] + u[0] * r, c[1] + u[1] * r, c[2]], L); if (j) { const k = (i + 1) % sides, p = b + (j - 1) * sides, m = b + j * sides; I.push(p + i, p + k, m + k, p + i, m + k, m + i); } } }
    for (const [j, z] of [[0, -1], [40, 1]]) { const m = put(Q[j], L); soft.push(m, z); for (let i = 0; i < sides; i++) { const k = (i + 1) % sides, p = b + j * sides; if (z > 0) I.push(m, p + i, p + k); else I.push(m, p + k, p + i); } } at += 164;
    for (let t = 0; t < tw; t++) { const Q2 = Array.from({ length: 10 }, (_, i) => pt(i)), b2 = n; let ref = [0, 0, 1];
      for (let j = 0; j < 10; j++) { const c = Q2[j], a = Q2[max(0, j - 1)], e = Q2[min(9, j + 1)], l = hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]), t_ = [0, 1, 2].map(k => (e[k] - a[k]) / l), d = ref[0] * t_[0] + ref[1] * t_[1] + ref[2] * t_[2]; ref = ref.map((v, k) => v - d * t_[k]); const m = hypot(...ref); ref = ref.map(v => v / m); const v = [t_[1] * ref[2] - t_[2] * ref[1], t_[2] * ref[0] - t_[0] * ref[2], t_[0] * ref[1] - t_[1] * ref[0]];
        for (let i = 0; i < 7; i++) { const g = i / 7 * 2 * PI, r = c[3] * (j === 9 ? .25 : 1); put([0, 1, 2].map(k => c[k] + (ref[k] * cos(g) + v[k] * sin(g)) * r), L); if (j) { const k = (i + 1) % 7, p = b2 + (j - 1) * 7, q2 = b2 + j * 7; I.push(p + i, p + k, q2 + k, p + i, q2 + k, q2 + i); } } } at += 40; } await rest();
  }
  const N = new Float32Array(3 * n); for (let f = 0; f < I.length; f += 3) { const a = 3 * I[f], b = 3 * I[f + 1], c = 3 * I[f + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } } await rest();
  for (let q = 0; q < soft.length; q += 2) { N[3 * soft[q]] = N[3 * soft[q] + 1] = 0; N[3 * soft[q] + 2] = soft[q + 1]; }
  // the block's own walls, seen from within
  const r = A('rim'), m = r.length / 2, W = { kind: 0, w: 0, dye: [0, 0, 0, 0], milk: 0, size: 0, wall: 1 }, X = i => r[2 * i] / 1e4, Y = i => r[2 * i + 1] / 1e4, nn = Array.from(N), out = (x, y, z) => nn.push(x, y, z);
  for (const z of [-1, 1]) { const c = put([0, 0, z * T], W), b = n; out(0, 0, -z); for (let j = 1; j <= 5; j++) for (let i = 0; i < m; i++) { put([X(i) * j / 5, Y(i) * j / 5, z * T], W); out(0, 0, -z); } for (let j = 0; j < 5; j++) for (let i = 0; i < m; i++) { const k = (i + 1) % m, p = b + (j - 1) * m, q = b + j * m, F = j ? [p + i, q + i, q + k, p + i, q + k, p + k] : [c, q + i, q + k]; if (z > 0) for (let e = 0; e < F.length; e += 3) { const t = F[e]; F[e] = F[e + 1]; F[e + 1] = t; } I.push(...F); } }
  { const b = n; for (let j = 0; j <= 4; j++) for (let i = 0; i < m; i++) { put([X(i), Y(i), (j / 2 - 1) * T], W); const l = hypot(X(i), Y(i)); out(-X(i) / l, -Y(i) / l, 0); } for (let j = 0; j < 4; j++) for (let i = 0; i < m; i++) { const k = (i + 1) % m, p = b + j * m, q = p + m; I.push(p + i, q + k, p + k, p + i, q + i, q + k); } }
  const nb = new Int8Array(3 * n); for (let i = 0; i < n; i++) { const x = nn[3 * i], y = nn[3 * i + 1], z = nn[3 * i + 2], l = hypot(x, y, z) || 1; nb[3 * i] = round(127 * x / l); nb[3 * i + 1] = round(127 * y / l); nb[3 * i + 2] = round(127 * z / l); }
  return { P: Float32Array.from(P), N: nb, C: Uint8Array.from(C), D: Uint8Array.from(D), U: Uint8Array.from(U), I: n > 65535 ? Uint32Array.from(I) : Uint16Array.from(I) };
});
// (in the clerk, as soon as the file is here; a geometry of it once it is done)
MODELS.when('page', () => { for (const s of ['y', 'o']) { const R = Object.fromEntries(['rd', 'lb', 'lr', 'tb', 'tp', 'rim'].map(n => [n, MODELS.arr('page', s + n).slice()])); SETS.page.build({ M: MODELS.meta('page'), R }, Object.values(R).map(a => a.buffer)).then(v => {
  const g = new THREE.BufferGeometry(), at = (k, a, w, one) => g.setAttribute(k, new THREE.BufferAttribute(a, w, one)); at('position', v.P, 3, false); at('normal', v.N, 3, true); at('color', v.C, 3, true); at('aMat', v.D, 4, true); at('aUv', v.U, 2, true); g.setIndex(new THREE.BufferAttribute(v.I, 1)); SETS.page.built[s] = g;
}, e => { SETS.page.built.e = e; }); } });
SETS.page.prep = ms => { const B = SETS.page.built; if (!MODELS.prep('page', ms)) return false; if (B.e) throw B.e; return !!(B.y && B.o); };
