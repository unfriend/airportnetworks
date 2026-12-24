// The signal: a slice of the neck's cord, one of the big cells in it, its wrapped fibre out through the front root and down the nerve, and the few fibres of the muscle it ends on.
// What is measured and what is drawn, and by how much each part is enlarged: notes/cord.md. The models: models/cord.py, cord.mjs, data/cord.bin.
//   cord_in    the slice at the neck (0) grows round one cell of it until that cell is before us (1)
//   cord_fire  a wave runs in along the cell's branches, and it lights
//   cord_run   the light leaps from gap to gap along the fibre, and we go with it: from the cell to where the fibre branches
//   cord_unit  down the twigs to five muscle fibres, scattered among the others: they light together
//   cord_all   everything at once, for the view of the whole: the slice at the neck, one nerve, the muscle
// Two frames: the way (the nerve, the muscle: the set's own lengths), and the cut's own (x to the body's front, y up out of the cut), which lies in it.
SETS.cord = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('cord'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = J.neck, E = J.end, fx = FX.of(set), D = MODELS.meta('cord'), G = SETS.cord.got, way = D.way, R = D.ride;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sm = (a, b, x) => s01((x - a) / (b - a)), v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), v3 = a => ({ value: new THREE.Vector3(a[0], a[1], a[2]) }), v1 = x => ({ value: x });
  const cutG = new THREE.Group(), wayG = new THREE.Group(); set.group.add(cutG, wayG);
  const nerve = FX.lin(C.nerve), warm = [1.0, .50, .20], tex = (n, repeat) => { const t = MODELS.tex('cord', n, { repeat }); t.anisotropy = 4; return t; };

  // what every shader of the set shares: the pool of light (its middle, how far it reaches), the signal's light on what is round it, how far the slice has opened
  const U = { uLamp: v4(0, 0, 0, 9), uPt: v4(), uPc: v3(nerve), uIn: v1(0), uFire: v4(), uS0: v4(), uS1: v4(), uTw: v4(), uUn: v4(), uGo: v4(), uCut: v1(tex('cut')), uWhite: v1(tex('white', true)), uFelt: v1(tex('felt', true)), uStripe: v1(tex('stripe', true)), uDots: v1(tex('dots', true)) };
  const LAMP = 'vOn *= 1.0 - smoothstep(uLamp.w * 0.42, uLamp.w, length(vP - uLamp.xyz));', HEAD = `
uniform highp vec4 uLamp, uPt, uFire, uS0, uS1, uTw, uUn, uGo; uniform highp vec3 uPc; uniform highp float uIn;
`, NEAR = `
vec3 cNear(vec3 P, vec3 n, vec3 col) { vec3 d = uPt.xyz - P; float q = dot(d, d); return col * uPc * (uPt.w * (0.22 + 0.78 * max(dot(n, d) * inversesqrt(q + 1e-6), 0.0)) / (1.0 + 160.0 * q)); }
`, LIT = 'm.emi += cNear(vP, m.n, m.col);';
  const own = o => Object.assign({}, o, { head: HEAD + (o.head || ''), fhead: NEAR + (o.fhead || ''), last: LAMP + (o.last || ''), body: (o.body || '') + LIT, uniforms: Object.assign({}, U, o.uniforms) });
  const put = (name, o, to, order) => { const g = G[name], m = new THREE.Mesh(g, FX.solid(set, own(Object.assign({ geo: g }, o)))); m.frustumCulled = false; m.renderOrder = order; to.add(m); return m; };

  // ---- the cut. Its colours are a painting (cut.webp: also where the grey matter lies); near by two small pictures come through it: fibres cut across, and the felt between the cells
  const pic = D.pic, cut = put('cut', {
    rough: .40, coat: .55, wrap: .22, head: 'varying vec4 vC; uniform vec4 uPic; uniform vec3 uCel;\n', fhead: 'uniform sampler2D uCut, uWhite, uFelt;\n', uniforms: { uPic: v4(...pic), uCel: v3([D.mid[0], D.mid[1], 1 / D.KZ]) },
    move: 'vec2 sp = p.xz * uCel.z + uCel.xy; vC = vec4((sp.y - uPic.z) / uPic.w, (sp.x - uPic.x) / uPic.y, sp.yx * ' + (1 / D.tile).toFixed(4) + '); p.y *= uIn; n = normalize(vec3(n.x * uIn, n.y, n.z * uIn)); vBake.xy = mix(vec2(1.0), vBake.xy, uIn); vCol.rgb = vec3(1.0);',
    body: `vec4 b = texture2D(uCut, vC.xy); float g = smoothstep(0.62, 0.86, b.a), t = mix(texture2D(uWhite, vC.zw).r, texture2D(uFelt, vC.zw).r, g) * 2.0;
  m.col = b.rgb * b.rgb * mix(1.0, t * (0.55 + 0.45 * t), 0.92); vec3 X = dFdx(vP), Y = dFdy(vP); float px = length(X) + length(Y); float q = t + 3.0 * b.g; vec2 dt = vec2(dFdx(q), dFdy(q)); m.n = normalize(m.n - (X * dt.x + Y * dt.y) * (0.0011 / (px * px + 1e-9)) * smoothstep(0.0, 0.004, 0.0045 - px)); m.rough = 0.34 + 0.10 * g; m.coat *= 1.0 - 0.45 * g * uIn; m.open *= 0.86; m.col *= mix(vec3(0.80, 0.77, 0.72), vec3(0.92, 0.84, 0.86), g); m.col *= mix(1.0, 0.60, uIn);` }, cutG, 8);
  const roots = put('roots', { coat: .40, wrap: .25, grain: { tile: 4, scale: .8, bump: .3, col: .12, rough: .2 } }, cutG, 7), wall = put('wall', { coat: .45, wrap: .25, grain: { tile: 3, scale: .5, bump: .35, col: .12, rough: .2 }, body: 'm.coat *= 1.0 - 0.9 * uIn; m.rough += 0.22 * uIn;' }, cutG, 9);

  // ---- the cell: its light is thickest in its body, and runs in along the branches before that
  const cell = put('cell', { uv: true, coat: .22, wrap: .35, grain: { tile: 5, scale: 9, bump: .30, col: .16, rough: .2 }, head: 'varying vec3 vN0;\n', last: 'vN0 = (uSI * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;',
    body: `{ float far = vUv.x * 1.2, face = clamp(dot(m.n, V), 0.0, 1.0), in_ = exp(-pow((far - 1.15 * (1.0 - uFire.y)) / 0.13, 2.0)) * uFire.z, k = exp(-far * 5.5) * uFire.x;
  vec3 e = vN0 - vP; float off = length(e - V * dot(e, V)) / uFire.w; m.emi += vec3(1.0, 0.36, 0.11) * (k * (0.16 + 0.62 * face * face)) + vec3(1.0, 0.62, 0.30) * (k * 0.75 * exp(-pow(off / 0.42, 4.0))) - vec3(0.0, 0.10, 0.06) * (k * exp(-pow((off - 0.42) / 0.10, 2.0))) + vec3(1.0, 0.55, 0.30) * (in_ * (0.05 + 0.35 * face)); }` }, cutG, 1);
  const about = put('about', { coat: .30, wrap: .30, grain: { tile: 5, scale: 7, bump: .3, col: .12, rough: .2 } }, cutG, 2);
  const kn = MODELS.arr('cord', 'knobs').length / 8, knobs = FX.beads(set, kn, { rough: .34, wrap: .3, glow: 1.5, order: 3, head: HEAD, last: LAMP, uniforms: U, move: 'r *= smoothstep(0.60, 0.88, uIn); { float a = fract(uT * 0.21 + iAux.y * 7.0 + iAux.z), w = exp(-a * 26.0) * smoothstep(0.0, 0.01, a); lit = max(uFire.z * 0.8 * exp(-pow((iAux.w - 1.0 + uFire.y) / 0.20, 2.0)), 0.55 * w * (1.0 - 0.7 * uFire.x)); col = mix(col, vec3(0.75, 0.85, 1.0), 0.6 * lit); }' }); knobs.at.iPos.set(G.knobs.pos); knobs.at.iCol.set(G.knobs.col); knobs.at.iAux.set(G.knobs.aux); knobs.sent(); cutG.add(knobs);

  // ---- the fibre in its wrapping, its neighbours, the tree, the muscle, and the one nerve of the whole view
  const LEN = (65535 / 5000).toFixed(4), axon = put('axon', { uv: true, move: 'p.y += 0.60 * uGo.y;', last: `vOn *= mix(1.0 - smoothstep(-0.05, 0.12, vUv.x * ${LEN} - ${way.exit.toFixed(3)}), 1.0, smoothstep(0.80, 1.0, uIn));`, coat: .55, wrap: .30, grain: { tile: 4, scale: 5, bump: .13, col: .08, rough: .15 },
    body: `m.col = mix(vec3(0.42, 0.36, 0.27), m.col, smoothstep(0.15, 0.62, uIn)); { float s = vUv.x * ${LEN}; vec2 a = (s - uS0.xy) / vec2(0.034, 0.034); float t = (s - uS1.x) / 0.085; m.emi += uPc * (uS0.z * exp2(-a.x * a.x) + uS0.w * exp2(-a.y * a.y)) * 1.5 + m.col * uPc * (uS1.y * exp2(-t * t)); }` }, wayG, 4);
  const others = put('nerve', { coat: .35, wrap: .28, grain: { tile: 4, scale: 5, bump: .13, col: .10, rough: .15 }, move: 'vBake.z = smoothstep(-0.05, -1.0, p.z);', last: 'vOn *= 1.0 - vBake.z; vBake.z = 0.0;' }, wayG, 5);
  const tree = put('tree', { uv: true, coat: .40, wrap: .30, grain: { tile: 4, scale: 5, bump: .13, col: .08, rough: .15 }, move: 'vBake.z = max(smoothstep(-0.55, -1.2, p.x), max(smoothstep(-0.25, -0.75, p.y), smoothstep(0.45, 0.72, p.x))); if (vUv.y * 255.0 < 0.5) { p += n * (0.20 * uGo.x) + vec3(0.0, 0.94, 0.34) * (uGo.z + uGo.x); if (uGo.x < -0.0175) on = 0.0; } else { p = mix(p, uFork, uGo.y); vBake.z = max(vBake.z, smoothstep(0.0, 0.45, uGo.y)); }', head: 'uniform vec3 uFork;\n', uniforms: { uFork: v3(D.fork) }, last: 'vOn *= 1.0 - vBake.z; vBake.z = 0.0;', body: `{ float s = vUv.x * 6.5535, w = (s - uTw.x) / 0.055, end = smoothstep(0.90, 0.985, s); m.emi += uPc * (uTw.y * exp2(-w * w) * 1.1 + end * uTw.z * 0.55); }` }, wayG, 6);
  const muscle = put('muscle', { uv: true, coat: .34, wrap: .22, head: 'varying vec4 vK; uniform float uEnd[5];\n', fhead: 'uniform sampler2D uStripe, uDots;\n', uniforms: { uEnd: { value: D.feet.map(f => f[0]) } },
    move: `int id = int(aBake.w * 255.0 + 0.5); vK = vec4(aBake.z, id < 5 ? 1.0 : 0.0, id < 5 ? abs(p.x - uEnd[id]) : 0.0, id == 63 ? 1.0 : 0.0); vBake.z = smoothstep(-0.62, -1.25, p.x); float th = uGo.z * (1.0 - smoothstep(${(D.cutx - .40).toFixed(2)}, ${(D.cutx - .08).toFixed(2)}, p.x)); if (id < 5) p += n * th; else if (id == 63) p += vec3(0.0, 0.62, 0.78) * th; if (id == 0) p += n * uGo.x; else { p.y -= 0.42 * uGo.y; p.z -= 0.20 * uGo.y; }`, last: 'vOn *= 1.0 - vBake.z; vBake.z = 0.0;',
    body: `vec2 q = vUv * 32.0; float s1 = texture2D(uStripe, q).r * 2.0, s2 = texture2D(uDots, q).r * 2.0, fine = smoothstep(0.0026, 0.0009, length(dFdx(vP)) + length(dFdy(vP))), t = vK.x < 0.25 ? mix(1.0, s1, 0.40 + 0.60 * fine) : vK.x < 0.75 ? s2 : 1.0; { vec3 X = dFdx(vP), Y = dFdy(vP); float px = length(X) + length(Y), k = vK.x < 0.75 ? 1.0 : 0.0; vec2 dt = vec2(dFdx(t), dFdy(t)) * k; m.n = normalize(m.n - (X * dt.x + Y * dt.y) * (0.0060 / (px * px + 1e-9)) * smoothstep(0.0, 0.004, 0.008 - px)); m.rough = 0.40 + 0.20 * clamp(1.6 - t, 0.0, 1.0); m.open *= 0.50; } m.col *= vec3(1.06, 0.80, 0.74) * t * t * mix(1.0, 0.32, uUn.z * (1.0 - vK.y));
  { float d = (uUn.x - vK.z) / 0.10, f = exp2(-d * d) * uUn.w, on = smoothstep(0.0, 0.25, uUn.x - vK.z) * uUn.y; m.emi += vK.y * (uPc * (f * (vK.x < 0.25 ? 0.26 : 0.08) * t * t) + (vK.x < 0.75 ? vec3(1.0, 0.27, 0.11) : vec3(0.5, 0.18, 0.12)) * (on * t * t * t * (vK.x < 0.25 ? 0.05 + 0.20 * clamp(dot(m.n, V), 0.0, 1.0) : 0.24))); }` }, wayG, 7);
  const link = put('link', { uv: true, coat: .45, wrap: .30, body: '{ float t = (vUv.x * 65.535 - uTw.w) / 0.035; m.emi += uPc * (1.4 * exp2(-t * t)); }' }, wayG, 6);
  const NG = 13, glow = FX.glow(set, NG, { light: 1, fall: 7 }), sq = c => c.map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))); glow.material.depthTest = false; set.group.add(glow); for (let i = 0; i < NG; i++) glow.at.iCol.set([...sq(i > 8 ? FX.lin('#8fc6ff') : i ? nerve : warm), 0], 4 * i);

  // ---- where everything stands: the way's place, turn and size for each moment of the ride (worked out in cord.py), and the slice at the neck before it
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qr = new THREE.Quaternion(...D.RS), OW = new THREE.Vector3(...D.OW), v = new THREE.Vector3(), w0 = new THREE.Vector3(), foc = new THREE.Vector3(), F0 = new THREE.Vector3(...R.at[0]), C0 = new THREE.Vector3(...D.C0), KA = R.K.flat(), AA = R.at.flat(), QA = R.q.flat(), NR = R.k.length - 1, LK = Math.log(D.KZ * D.K0), RF = R.f, NQ = D.nerve.parts, one = new THREE.Vector3(1, 1, 1);
  const now = { k: 1, s: 0 }, pose = (i, run) => { const x = clamp(run, 0, 1) * NR, j = Math.min(NR - 1, Math.floor(x)), f = x - j; foc.fromArray(KA, 3 * j); w0.fromArray(KA, 3 * j + 3); foc.lerp(w0, f); v.fromArray(AA, 3 * j); w0.fromArray(AA, 3 * j + 3); v.lerp(w0, f); qa.fromArray(QA, 4 * j); qb.fromArray(QA, 4 * j + 4); qa.slerp(qb, f); now.k = R.k[j] + (R.k[j + 1] - R.k[j]) * f; if (i < 1) now.k *= Math.exp(LK * (i - 1)); };
  const place = (g, off, turn) => { g.scale.setScalar(now.k); g.quaternion.copy(qa); if (turn) g.quaternion.multiply(turn); g.position.copy(off).sub(v).multiplyScalar(now.k).applyQuaternion(qa).add(foc); };
  const Z0 = new THREE.Vector3(0, 0, 0), nodes = way.nodes, NN = nodes.length, NP = way.at.flat(), L = way.L, e_ = .06, sig = r => (r < e_ ? r * r / (2 * e_) : r > 1 - e_ ? 1 - e_ - (1 - r) * (1 - r) / (2 * e_) : r - e_ / 2) / (1 - e_);
  const at = (i, x, y, z, r, l) => { const P = glow.at.iPos; P[4 * i] = x; P[4 * i + 1] = y; P[4 * i + 2] = z; P[4 * i + 3] = r; glow.at.iCol[4 * i + 3] = 255 * clamp(l, 0, 1); }, node = (i, n, r, l) => { v.fromArray(NP, 3 * n).applyMatrix4(wayG.matrix); at(i, v.x, v.y, v.z, r * now.k, l); };
  const cellAt = C0.toArray(), cable = [-.36, .50, .20], feet = D.feet.map(f => { const s = Math.sin(f[3]), c = Math.cos(f[3]); return [f[0], f[1] + .11 * c, f[2] + .11 * s]; });

  // (the timeline eases cord_run; a signal keeps its pace, so the easing is taken out again: r, the share of the time)
  const even = y => .5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3), eased = x => x * x * (3 - 2 * x);
  let gone = false;
  function update(S) {
    const all = clamp(S.cord_all, 0, 1), run = even(S.cord_run), inn = s01(Math.max(S.cord_in, Math.min(1, run * 12))) * (1 - all), un = clamp(S.cord_unit, 0, 1), fire = clamp(S.cord_fire, 0, 1), t = K.U.uTime.value;
    const beat = .82 + .18 * Math.cos(t * 5.2) * Math.exp(-1.6 * ((t * 5.2 / 6.2832) % 1)), lit = fire * (1 - s01((run - .16) / .12)) * beat;
    // the slice and all in it, then the way
    pose(all > 0 ? 0 : inn, all > 0 ? 0 : run); place(cutG, OW, qr); if (all > 0) { qa.identity(); now.k = 1; v.set(0, 0, 0); foc.set(0, 0, 0); } place(wayG, Z0); wayG.updateMatrix();
    const sg = all > 0 ? 0 : sig(run) * L, far = sm(way.exit + .55, way.exit + 1.5, sg), endOn = Math.max(all, sm(.60, .86, run));
    cut.visible = wall.visible = far < 1; roots.visible = inn < .9; cell.visible = about.visible = inn > .12 && run < .26; knobs.visible = inn > .6 && run < .26; axon.visible = !all && inn > .12; others.visible = !all && run > .15; tree.visible = muscle.visible = endOn > 0; link.visible = all > 0;
    // the pool of light: wide over the slice, close round the cell and along the way, wide again over the muscle
    const wide = all > 0 ? 4 : lerp(lerp(.95, .66, inn), 1.75, endOn), fo = U.uLamp.value; pose(all > 0 ? 1 : inn, all > 0 ? 1 : run); fo.set(foc.x + .35 * endOn, foc.y - .45 * endOn, foc.z - .1 * endOn, wide); if (all > 0) fo.set(0, .2, 0, 4); if (!all && inn < 1) { fo.x = lerp(N.at[0], fo.x, inn); fo.y = lerp(N.at[1], fo.y, inn); fo.z = lerp(N.at[2], fo.z, inn); }
    if (others.visible) { const c = NQ.length - 2, f = RF[Math.round(run * NR)], h = 1.25 * wide / now.k, a = clamp(Math.floor((f - h) / .4), 0, c), b = clamp(Math.floor((f + h) / .4), 0, c); others.geometry.setDrawRange(3 * NQ[a], 3 * (NQ[b + 1] - NQ[a])); }
    if (all > 0) { now.k = 1; } U.uIn.value = inn;
    // the cell
    const f1 = s01((fire - .25) / .75); U.uFire.value.set(f1 * lit / Math.max(fire, 1e-6) * (fire > 0 ? 1 : 0), clamp(fire * 1.5, 0, 1), Math.sin(Math.PI * clamp(fire * 1.2, 0, 1)), .062 * now.k);
    // the light on the fibre: at a gap it flares, stays a moment, and is at the next; between, a quick faint glimpse of it under the wrapping
    let j = 0; while (j < NN - 1 && nodes[j + 1] <= sg) j++; const pre = sg < nodes[0], on = run > 0 ? (1 - .45 * sm(.97, 1, run)) * (1 - sm(0, .10, un)) : 0, u = pre ? 0 : clamp((sg - nodes[j]) / ((nodes[j + 1] || nodes[j] + .4) - nodes[j]), 0, 1), next = Math.min(j + 1, NN - 1), a0 = pre ? 0 : on * (1 - .94 * sm(.55, 1, u)), a1 = pre ? 0 : on * sm(.80, 1, u);
    U.uS0.value.set(pre ? sg : nodes[j], nodes[next], pre ? on * .8 * sm(.0, .05, sg) : a0, next === j ? 0 : a1); U.uS1.value.set(lerp(nodes[j], nodes[next], sm(.50, .95, u)), pre || next === j ? 0 : on * 1.6 * Math.sin(Math.PI * sm(.50, .98, u)), 0, 0);
    at(0, cellAt[0], cellAt[1], cellAt[2], .20, .50 * U.uFire.value.x * (inn > .5 ? 1 : 0)); node(1, j, .16, .50 * a0); node(2, next, .16, .50 * a1 * (next === j ? 0 : 1));
    // its light on what lies round: the brighter of the two gaps; before that the cell's
    const pt = U.uPt.value, w = Math.max(a0, a1); if (w > .02) { const n = a0 >= a1 ? j : next; v.fromArray(NP, 3 * n).applyMatrix4(wayG.matrix); v.z += .012; pt.set(v.x, v.y, v.z, 2.2 * Math.abs(a0 - a1)); U.uPc.value.fromArray(nerve); } else { pt.set(cellAt[0], cellAt[1] + .02, cellAt[2], 0); }
    // a fibre that pulls grows a little thicker. Where `gap` takes over (S.gap_a: how far it is in) its fibre and its nerve's end stand in the place of ours. Never both at once: up to the middle a light grows at the nerve's end, the bed sinks away and the other twigs draw back; there, in one frame, all of ours is gone and theirs is there
    const ga = all > 0 ? 0 : clamp(S.gap_a || 0, 0, 1), dim = 1 - sm(0, .42, ga); if (gone !== ga >= .5) { gone = ga >= .5; set.group.traverse(o => { o.layers.mask = gone ? 0 : 1; }); } U.uGo.value.set(0, sm(.02, .48, ga), .010 * sm(.55, 1, un) * (all > 0 ? .5 : 1), 0);
    // the twigs, step by step; the five ends; their fibres, from the middle out, then all of them while it lasts
    const T = clamp(un / .38, 0, 1) * 9, st = Math.floor(T), tw = Math.min(1.02, (st + sm(.45, 1, T - st)) / 9 + .02), go = un > 0 ? 1 : 0, touch = sm(.34, .42, un), wave = clamp((un - .38) / .52, 0, 1); U.uTw.value.set(tw, go * (1 - sm(.36, .44, un)), dim * touch * (.35 + .65 * (1 - sm(.44, .8, un))), all > 0 ? run * 1.02 - .02 * (run > 0 ? 0 : 5) : -9);
    U.uUn.value.set(wave * 1.45 - .12, (.18 + .82 * dim) * touch * (.86 + .14 * Math.sin(t * 2.1)), .72 * sm(.30, .62, un), touch * (1 - sm(.75, 1, wave)));
    for (let i = 0; i < 5; i++) at(3 + i, feet[i][0], feet[i][1], feet[i][2] + .03, .17, (i > 2 ? 0 : .40) * dim * touch * (1 - .75 * sm(.44, .85, un))); { const l = sm(.20, .5, ga); at(8, 0, 0, 0, 0, 0); at(9, 0, -.035, .22, .46, .275 * l); for (let i = 10; i < 13; i++) at(i, 0, -.035, .22, .19, l); }   // (the light in which our nerve ending becomes theirs)
    if (all > 0 && run > 0 && run < 1) { const q = D.line, x = run * (q.length - 1), i = Math.min(q.length - 2, Math.floor(x)), f = x - i; at(8, lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f), .16, .6); }
    glow.sent(); const dark = .22 * lit * (1 - all) + .30 * on * (1 - endOn) + .16 * endOn * sm(0, .5, un), low = inn * (1 - endOn); fx.gain((1 - dark) * (1 - .06 * low), (1 - .7 * dark) * (1 - .42 * low), 1, 1 - .30 * sm(.2, .5, ga));
  }
  fx.fog(3.4, .10);
  return Object.assign(set, {
    params: { cord_in: 0, cord_fire: 0, cord_run: 0, cord_unit: 0, cord_all: 0 }, mood: { top: '#0f0913', low: '#070409', pool: '#2c1a3a', size: .92, up: .06 }, update,
    cam: { default: [24, 16, 3.4, -.02, .05, .05], slice: N.view, cells: [14, 40, .62, ...cellAt], cable: [18, 14, 1.15, -.30, .42, .17], muscle: [46, 15, 2.0, .20, -.26, .06], end: E.view },
    anchors: { cell: cellAt, slice: N.at, cable, muscle: [D.cutx, -.28, .20], end: E.at },
    labels: [{ text: () => [T('lbl.cell'), ''], at: 'cell', alpha: S => S.cord_fire * (1 - s01(6 * S.cord_run)) * (1 - S.cord_all) }, { text: () => [T('lbl.myelin'), ''], at: 'cable', alpha: S => s01(6 * S.cord_run - 1) * (1 - s01(5 * S.cord_run - 4)) * (1 - S.cord_all), minor: true }, { text: () => [T('lbl.unit'), ''], at: 'muscle', alpha: S => s01(3 * S.cord_unit - 1.5), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('ctl.all')], ['slice', T('ctl.cord.slice')], ['cells', T('ctl.cord.cells')], ['cable', T('ctl.cord.cable')], ['muscle', T('ctl.cord.muscle')], ['end', T('ctl.cord.end')]] }, { key: 'signal', label: T('ctl.cord.signal'), options: [['on', T('ctl.on')], ['off', T('ctl.off')]] }],
    explore(c) {
      const on = c.signal !== 'off', p = c.t % 9, w = c.view, all = !w || w === 'default' ? 1 : 0, f = on ? s01(p * 2) * (1 - s01(p - 8)) : 0;
      if (all) return { cord_all: 1, cord_in: 0, cord_fire: f, cord_run: on && p < 8.3 ? eased(clamp((p - .8) / 2.6, 0, 1)) : 0, cord_unit: on ? s01((p - 3.3) / 2.6) * (1 - s01(p - 8)) : 0 };
      if (w === 'slice') return { cord_all: 0, cord_in: 0, cord_fire: 0, cord_run: 0, cord_unit: 0 };
      if (w === 'cells') return { cord_all: 0, cord_in: 1, cord_fire: f, cord_run: 0, cord_unit: 0 };
      if (w === 'cable') return { cord_all: 0, cord_in: 1, cord_fire: 0, cord_run: eased(on ? lerp(.34, .80, (c.t % 14) / 14) : .5), cord_unit: 0 };
      return { cord_all: 0, cord_in: 1, cord_fire: 0, cord_run: 1, cord_unit: on ? clamp((p - .6) / 3.4, 0, 1) * (1 - s01(p - 8)) : 0 };
    },
  });
};
(() => {
  // numbers kept as steps, a column at a time (models/cord.py, steps, small, highs)
  const cols = (u, n, c) => { const r = new Int32Array(n * c); for (let k = 0; k < c; k++) { let v = 0; const a = 2 * k * n, b = a + n; for (let i = 0; i < n; i++) { const z = u[a + i] | u[b + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; r[i * c + k] = v; } } return r; };
  const bytes = (u, n, c) => { const r = new Uint8Array(n * c); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const z = u[k * n + i]; v = (v + ((z >>> 1) ^ -(z & 1))) & 255; r[i * c + k] = v; } } return r; };
  const index = (u, m) => { const o = new Uint16Array(m); let h = 0; for (let i = 0; i < m; i++) { const v = h - (u[i] | u[m + i] << 8); o[i] = v; if (v === h) h++; } return o; };
  const oct = (x, y, z, o, i) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } o[i] = Math.round(32767 * x); o[i + 1] = Math.round(32767 * y); };
  function* make() {
    const A = n => MODELS.arr('cord', n), D = MODELS.meta('cord'), out = {};
    for (const name of ['cut', 'wall', 'roots', 'cell', 'about', 'axon', 'nerve', 'tree', 'muscle', 'link']) {
      const m = D[name], n = m.n, ip = cols(A(name + '_p'), n, 3), ix = index(A(name + '_i'), 3 * m.tris), c = bytes(A(name + '_c'), n, 6), P = new Uint16Array(4 * n), col = new Uint8Array(4 * n), bk = new Uint8Array(4 * n), nn = new Int16Array(2 * n), g = new THREE.BufferGeometry(); yield;
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[4 * i + k] = ip[3 * i + k]; col[4 * i + k] = Math.round(c[6 * i + k] * 255 / 63); } col[4 * i + 3] = Math.round(c[6 * i + 3] * 255 / 31); bk[4 * i] = Math.round(c[6 * i + 4] * 255 / 31); bk[4 * i + 1] = Math.round(c[6 * i + 5] * 255 / 31); bk[4 * i + 2] = 255; } yield;
      let uv = null, key = null; const ex = m.extra;
      if (ex.includes('d')) { const d = cols(A(name + '_d'), n, 2); uv = Uint16Array.from(d, v => v * 257); }
      if (ex.includes('s')) { const s = A(name + '_s'), w = s.length / (2 * n), d = cols(s, n, w); uv = new Uint16Array(2 * n); for (let i = 0; i < n; i++) { uv[2 * i] = d[w * i]; if (w > 1) uv[2 * i + 1] = d[w * i + 1] * 257; } }
      if (ex.includes('u')) uv = Uint16Array.from(cols(A(name + '_u'), n, 2));
      if (ex.includes('k')) { key = cols(A(name + '_k'), n, 3); for (let i = 0; i < n; i++) { bk[4 * i + 3] = key[3 * i]; bk[4 * i + 2] = key[3 * i + 1] === 0 ? 0 : key[3 * i + 1] === 1 ? 128 : 255; } }
      // the normals, out of the triangles; where a picture's seam runs, the points of both its sides are one
      const to = new Int32Array(n), N = new Float32Array(3 * n), seen = new Map(); for (let i = 0; i < n; i++) { if (!key) { to[i] = i; continue; } const q = ip[3 * i] + 65536 * ip[3 * i + 1] + 4294967296 * (ip[3 * i + 2] % 65536) , w = q + '/' + key[3 * i + 2], o = seen.get(w); if (o === undefined) { seen.set(w, i); to[i] = i; } else to[i] = o; } yield;
      for (let t = 0; t < ix.length; t += 3) { const a = 3 * ix[t], b = 3 * ix[t + 1], d = 3 * ix[t + 2], ux = ip[b] - ip[a], uy = ip[b + 1] - ip[a + 1], uz = ip[b + 2] - ip[a + 2], vx = ip[d] - ip[a], vy = ip[d + 1] - ip[a + 1], vz = ip[d + 2] - ip[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (let q = 0; q < 3; q++) { const e = 3 * to[ix[t + q]]; N[e] += X; N[e + 1] += Y; N[e + 2] += Z; } } yield;
      for (let i = 0; i < n; i++) { const e = 3 * to[i]; oct(N[e], N[e + 1], N[e + 2], nn, 2 * i); }
      g.setAttribute('position', new THREE.BufferAttribute(P, 4, true)); g.setAttribute('aN', new THREE.BufferAttribute(nn, 2, true)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aBake', new THREE.BufferAttribute(bk, 4, true)); if (uv) g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      const w = 65535 * m.q; g.userData = { box: [m.lo.map(v => v * m.q), [w, w, w]], thickMax: 0, tris: m.tris }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); out[name] = g; yield;
    }
    { const k = A('knobs'), n = k.length / 8, pos = new Float32Array(4 * n), col = new Uint8Array(4 * n), aux = new Uint8Array(4 * n); let s = 9; const r = () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; };
      for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) pos[4 * i + j] = k[8 * i + j] / 10000; pos[4 * i + 3] = k[8 * i + 3] / 100000; const d = .86 + .2 * r(), w = r(); col.set([Math.round(255 * Math.min(1, (.70 + .10 * w) * d)), Math.round(255 * (.64 + .03 * w) * d), Math.round(255 * (.72 - .06 * w) * d), 0], 4 * i); aux.set([235, Math.round(255 * r()), Math.round(255 * r()), k[8 * i + 7]], 4 * i); }
      out.knobs = { pos, col, aux }; }
    return out;
  }
  let job = null; SETS.cord.got = null;
  SETS.cord.prep = ms => {
    if (SETS.cord.got) return true; if (!MODELS.prep('cord', ms)) return false; const t = performance.now(), most = Math.max(4, ms || 8); job = job || MODELS.away('cord/geo', make)();
    while (performance.now() - t < most) { const r = job.next(); if (r.done) { SETS.cord.got = r.value; job = null; return true; } } return false;
  };
  SETS.cord.fit = { cells: [0, 0, .06, 0, 0, 0] }; SETS.cord.narrow = { slice: 1.35, cable: 1.2, muscle: 1.3 };
})();
