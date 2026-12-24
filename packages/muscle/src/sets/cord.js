// The signal: a slice of the neck's cord, one of the big cells in it, its wrapped fibre out through the front root and down the nerve, and the biceps cut across, with the
// hundreds of its fibres that one cell drives. What is measured and what is drawn, and by how much each part is enlarged: notes/cord.md. The models: models/cord.py (with
// cord_belly.py), cord.mjs, data/cord.bin.
//   cord_in    the slice at the neck (0) grows round one cell of it until that cell is before us (1)
//   cord_fire  a wave runs in along the cell's branches, and it lights
//   cord_run   the light leaps from gap to gap along the fibre, and we go with it: from the cell to where the fibre branches
//   cord_unit  down the branches, over the cut and between the bundles, to every muscle fibre that is ours: each lights when it gets there
//   cord_wide  0 the bundles near by, 1 the whole of the biceps cut across, in the outline of the arm
//   cord_beat  the cell fires again (0 to 1, 1 to 2, 2 to 3): the light runs down once more, and all of ours flare together
//   cord_end   down on one of them: a cut, on the light, to the nerve's ending on our fibre (it is at .5)
//   cord_all   everything at once, for the view of the whole: the slice at the neck, one nerve, the muscle
// Two frames: the way (the nerve, the muscle: the set's own lengths; x along the muscle's fibres, down the arm), and the slice's own (x to the body's front, y up out of it), which lies in it.
SETS.cord = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('cord'), M = MUSCLE_DATA, J = M.join, C = M.colours, N = J.neck, E = J.end, fx = FX.of(set), D = MODELS.meta('cord'), G = SETS.cord.got, way = D.way, R = D.ride;
  const s01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, sm = (a, b, x) => s01((x - a) / (b - a)), v4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), v3 = a => ({ value: new THREE.Vector3(a[0], a[1], a[2]) }), v1 = x => ({ value: x });
  const cutG = new THREE.Group(), wayG = new THREE.Group(); set.group.add(cutG, wayG);
  const nerve = FX.lin(C.nerve), warm = [1.0, .50, .20], tex = (n, repeat) => { const t = MODELS.tex('cord', n, { repeat }); t.anisotropy = 4; return t; };

  // what every shader of the set shares: the pool of light (its middle, how far it reaches), the signal's light on what is round it, how far the slice has opened
  const U = { uLamp: v4(0, 0, 0, 9), uPt: v4(), uPc: v3(nerve), uIn: v1(0), uFire: v4(), uS0: v4(), uS1: v4(), uTw: v4(), uUn: v4(), uGo: v4(), uCut: v1(tex('cut')), uWhite: v1(tex('white', true)), uFelt: v1(tex('felt', true)), uDots: v1(tex('dots', true)), uFace: v1(tex('belly')), uArm: v1(tex('arm')), uTile: v1(SETS.gap && SETS.gap.skin ? SETS.gap.skin() : tex('dots', true)) };
  const LAMP = 'vOn *= 1.0 - smoothstep(uLamp.w * 0.42, uLamp.w, length(vP - uLamp.xyz));', HEAD = `
uniform highp vec4 uLamp, uPt, uFire, uS0, uS1, uTw, uUn, uGo; uniform highp vec3 uPc; uniform highp float uIn;
// how brightly a fibre of ours glows, by how long the way to it is (from the fork down to the cut and along it): first as the light gets there, then again at each new firing
float cOn(vec2 yz) { float a = 1.3 + 1.15 * length(yz - vec2(${D.fork[1]}, ${D.fork[2]})); return uUn.y * smoothstep(0.0, 0.9, uUn.x - a) + mix(uUn.z, uUn.w, smoothstep(0.0, 1.8, uGo.w - a)); }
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
  m.col = b.rgb * b.rgb * mix(1.0, t * (0.55 + 0.45 * t), 0.92); vec3 X = dFdx(vP), Y = dFdy(vP); float px = length(X) + length(Y); float q = t + 3.0 * b.g; vec2 dt = vec2(dFdx(q), dFdy(q)); m.n = normalize(m.n - (X * dt.x + Y * dt.y) * (0.0011 / (px * px + 1e-9)) * smoothstep(0.0, 0.004, 0.0045 - px)); m.rough = 0.34 + 0.10 * g; m.coat *= 1.0 - 0.45 * g * uIn; m.coat *= 1.0 - 0.75 * uIn; m.rough += 0.14 * uIn; m.open *= 0.86; m.col *= mix(vec3(0.80, 0.77, 0.72), vec3(0.92, 0.84, 0.86), g); m.col *= mix(1.0, 0.60, uIn);` }, cutG, 8);
  const roots = put('roots', { coat: .40, wrap: .25, grain: { tile: 4, scale: .8, bump: .3, col: .12, rough: .2 } }, cutG, 7), wall = put('wall', { coat: .45, wrap: .25, grain: { tile: 3, scale: .5, bump: .35, col: .12, rough: .2 }, body: 'm.coat *= 1.0 - 0.9 * uIn; m.rough += 0.22 * uIn;' }, cutG, 9);

  // ---- the cell: its light is thickest in its body, and runs in along the branches before that
  const cell = put('cell', { uv: true, coat: .22, wrap: .35, grain: { tile: 5, scale: 9, bump: .30, col: .16, rough: .2 }, head: 'varying vec3 vN0;\n', last: 'vN0 = (uSI * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;',
    body: `{ float far = vUv.x * 1.2, face = clamp(dot(m.n, V), 0.0, 1.0), in_ = exp(-pow((far - 1.15 * (1.0 - uFire.y)) / 0.13, 2.0)) * uFire.z, k = exp(-far * 5.5) * uFire.x;
  vec3 e = vN0 - vP; float off = length(e - V * dot(e, V)) / uFire.w; m.emi += vec3(1.0, 0.36, 0.11) * (k * (0.16 + 0.62 * face * face)) + vec3(1.0, 0.62, 0.30) * (k * 0.75 * exp(-pow(off / 0.42, 4.0))) - vec3(0.0, 0.10, 0.06) * (k * exp(-pow((off - 0.42) / 0.10, 2.0))) + vec3(1.0, 0.55, 0.30) * (in_ * (0.05 + 0.35 * face)); }` }, cutG, 1);
  const about = put('about', { coat: .30, wrap: .30, grain: { tile: 5, scale: 7, bump: .3, col: .12, rough: .2 } }, cutG, 2);
  // the ends of other cells on it: flat on its skin, very uneven in size, in crowds; now and then one of them lights
  const kn = G.knobs.n, kg = FX.inst(G.bouton, kn), knobs = new THREE.Mesh(kg, FX.solid(set, own({ geo: kg, rough: .42, coat: .20, wrap: .35, head: 'varying float vL1;\n',
    move: `float h1 = fract(at.x * 913.7 + at.z * 517.3), h2 = fract(at.y * 771.1 + at.x * 331.9); p *= vec3(0.80 + 0.45 * h1, 0.70 + 0.75 * h2, 1.22 - 0.40 * h1) * smoothstep(0.66, 0.90, uIn); vBake.x = 0.30 + 0.70 * smoothstep(-0.25, 0.42, p.y); vBake.y = 0.45 + 0.55 * smoothstep(-0.15, 0.40, p.y);
  { float a = fract(uT * 0.21 + h1 * 7.0 + h2), w = exp(-a * 26.0) * smoothstep(0.0, 0.01, a); vL1 = max(uFire.z * 0.8 * exp(-pow((iTint.a - 1.0 + uFire.y) / 0.20, 2.0)), 0.55 * w * (1.0 - 0.7 * uFire.x)); }`, body: 'm.emi += mix(m.col, vec3(0.60, 0.72, 0.95), 0.6) * vL1;' }))); { const A = kg.attributes; A.iPos.array.set(G.knobs.pos); A.iQuat.array.set(G.knobs.turn); A.iTint.array.set(G.knobs.col); } knobs.frustumCulled = false; knobs.renderOrder = 3; cutG.add(knobs);

  // ---- the fibre in its wrapping, its neighbours, the tree, the muscle, and the one nerve of the whole view
  const LEN = (65535 / 5000).toFixed(4), axon = put('axon', { uv: true, move: 'p.y += 0.60 * uGo.y;', last: `vOn *= mix(1.0 - smoothstep(-0.05, 0.12, vUv.x * ${LEN} - ${way.exit.toFixed(3)}), 1.0, smoothstep(0.80, 1.0, uIn));`, coat: .55, wrap: .30, grain: { tile: 4, scale: 5, bump: .13, col: .08, rough: .15 },
    body: `m.col = mix(vec3(0.42, 0.36, 0.27), m.col, smoothstep(0.15, 0.62, uIn)); { float s = vUv.x * ${LEN}; vec2 a = (s - uS0.xy) / vec2(0.034, 0.034); float t = (s - uS1.x) / 0.085; m.emi += uPc * (uS0.z * exp2(-a.x * a.x) + uS0.w * exp2(-a.y * a.y)) * 1.5 + m.col * uPc * (uS1.y * exp2(-t * t)); }` }, wayG, 4);
  const others = put('nerve', { body: 'm.coat *= 1.0 - smoothstep(0.80, 0.95, vCol.a);', coat: .35, wrap: .28, grain: { tile: 4, scale: 5, bump: .13, col: .10, rough: .15 }, move: 'vBake.z = smoothstep(-0.05, -1.0, p.z);', last: 'vOn *= 1.0 - vBake.z; vBake.z = 0.0; if (vCol.a > 0.80) vOn *= smoothstep(0.845, 0.99, vCol.a);' }, wayG, 5);
  // ---- the biceps, cut across. Near by its fibres stand out one by one (hero) round a hollow in which ours lies bare (walls); further out its face is a painting that knows which
  // fibres are ours (belly.webp, alpha), then the sides of the muscle, the arm's own cut a little deeper (arm.webp), and its skin
  const box = b => `vec2((p.z - ${b[2].toFixed(3)}) / ${b[3].toFixed(3)}, (p.y - ${b[0].toFixed(3)}) / ${b[1].toFixed(3)})`, WARM = 'vec3(1.0, 0.33, 0.11)', embr = a => `mix(vec3(1.0, 0.21, 0.05), vec3(1.0, 0.56, 0.23), ${a})`, XF = D.xf.toFixed(3), MEAT = 'uniform sampler2D uFace, uArm, uDots, uTile;\n';
  const belly = put('belly', { uv: true, coat: .06, wrap: .30, head: 'varying vec3 vF;\n', fhead: MEAT, move: `vF = vec3(${box(D.face)}, cOn(p.yz)); if (vUv.x < 0.5) { vCol = vec4(1.0, 1.0, 1.0, 0.60); n = normalize(mix(n, vec3(-1.0, 0.0, 0.0), 0.7 - 0.7 * uGo.y)); } if (vUv.x > 0.1 && vUv.x < 0.5) { vBake.xy = vec2(0.9); if (uIn > 0.5) on = 0.0; }`,
    body: `if (vUv.x < 0.5) { vec4 b = texture2D(uFace, vF.xy); float h = texture2D(uFace, vF.xy, 4.6).a; m.col = b.rgb * b.rgb * mix(1.0, 0.42, uTw.w); float c = clamp(texture2D(uFace, vF.xy, 2.6).a * 1.35 - 0.15, 0.0, 1.0); c = mix(c * c, 1.0, uGo.y); m.emi += vF.z * (mix(${embr('c')} * (0.25 + 1.15 * c), ${WARM}, uGo.y) * (b.a * (0.30 + 1.1 * b.r) * (1.0 + 1.3 * uGo.y)) + ${WARM} * ((0.16 + 0.62 * uGo.y) * h)); m.coat *= 1.0 - 0.5 * b.a; }` }, wayG, 9);
  const arm = put('arm', { uv: true, coat: .04, wrap: .35, head: 'varying vec2 vF;\n', fhead: MEAT, move: `vF = ${box(D.slab)}; if (vUv.x < 0.5) vCol = vec4(1.0, 1.0, 1.0, 0.70); else vCol.a = 0.72;`, body: 'if (vUv.x < 0.5) { vec3 b = texture2D(uArm, vF).rgb; m.col = b * b * mix(0.75, 0.32, uTw.w); } else m.col *= 0.50;' }, wayG, 10);
  const hero = put('hero', { uv: true, wrap: .42, head: 'varying vec4 vF; varying vec2 vD, vE;\n', fhead: MEAT, move: `float ph = vUv.x * 3.2767 - 1.0, sd = vUv.y * 1.275, flank = step(0.45, sd); vF = vec4(ph >= 0.0 ? cOn(p.yz) * (0.75 + 0.4 * ph) : 0.0, flank, min(sd / 0.4, 1.0), step(0.0, ph)); vE = ${box(D.face)}; vD = flank > 0.5 ? vec2((p.x - 0.02) * 3.968, (p.y + p.z) * 6.0) : p.yz * 5.0; vBake.xy = mix(vec2(1.0), vBake.xy, 0.80); if (flank < 0.5) n = normalize(mix(n, vec3(-1.0, 0.0, 0.0), 0.68)); if (p.x > 0.6) p.x -= 1.95 * smoothstep(0.35, 0.95, uGo.y);`,
    body: `{ float t = vF.y > 0.5 ? texture2D(uTile, vD).r * 1.25 : texture2D(uDots, vD).r * 2.0, face = clamp(dot(m.n, V), 0.0, 1.0), hot = exp(-2.4 * vF.z * vF.z); m.col *= 0.90 * mix(1.0, t, 0.42 + 0.40 * vF.y); if (uGo.y > 0.25) { vec3 b = texture2D(uFace, vE).rgb; m.col = mix(m.col, b * b, smoothstep(0.25, 0.8, uGo.y)); }
  m.col *= mix(1.0, 0.42, uTw.w); m.emi += ${embr('hot * face')} * (vF.x * (0.05 + (0.10 + 1.15 * hot * hot) * face) * (0.60 + 0.40 * t)); m.rough = max(m.rough, 0.60); }` }, wayG, 8);
  const walls = put('walls', { uv: true, coat: .55, wrap: .30, head: 'varying vec4 vF; varying vec2 vS;\n', fhead: MEAT, move: `float kd = floor(aBake.w * 255.0 + 0.5), mine = step(7.5, kd); kd -= 8.0 * mine; float open = uGo.x; if (kd > 1.5 && kd < 2.5) { if (open < 0.5) p.x = max(p.x, ${XF}); mine = 1.0; } else if (open > 0.5) on = 0.0; if (kd > 4.5) p.x -= 1.95 * smoothstep(0.35, 0.95, uGo.y); vBake.xy = mix(vec2(0.55, 0.40), vec2(1.0), vBake.xy); if (kd > 2.5 && kd < 3.5) mine = 1.0; float dx = abs(p.x); vF = vec4(kd, mine * (kd > 1.5 && kd < 3.5 ? uUn.y * smoothstep(0.0, 0.3, uUn.x - 1.9 - 0.8 * dx) + mix(uUn.z, uUn.w, smoothstep(0.0, 1.8, uGo.w - 1.9)) : cOn(p.yz)), dx, 0.0); vS = vUv * 65.535;`,
    body: `{ vec4 t = texture2D(uTile, vS); float face = clamp(dot(m.n, V), 0.0, 1.0), hole = clamp(t.g * 2.0 - 1.0, 0.0, 1.0); if (vF.x < 2.5) m.col *= t.r * 1.6; float fc = face * face * face; m.emi += ${embr('fc')} * (vF.y * (vF.x < 2.5 ? 0.06 + 0.62 * fc * (0.55 + 0.45 * t.r) + 0.5 * hole : 0.06 + 0.70 * fc)); }` }, wayG, 7);
  // our cell's branches: a wrapped twig to our own fibre (twig); the others over the cut and down between the fibres (tree); the nerve they come out of, for the whole picture (trunk)
  const RUN = `{ float w = (vF.x - uTw.x) / 0.55, lit1 = max(step(-18.0, uGo.w), 1.0 - smoothstep(uTw.x - 0.8, uTw.x + 0.4, vF.x)); m.emi += uPc * (uTw.y * exp2(-w * w) * 0.85 + uTw.z * (1.0 - smoothstep(uTw.x - 1.2, uTw.x + 0.3, vF.x))) * (0.4 + 0.6 * m.col); m.col *= mix(mix(vec3(0.46, 0.385, 0.32), vec3(0.30, 0.24, 0.20), uGo.y) * mix(vec3(0.30, 0.22, 0.19), vec3(1.0), lit1), vec3(1.0), uGo.x); m.coat *= (1.0 - uGo.y * (1.0 - uGo.x)) * (0.3 + 0.7 * max(lit1, uGo.x)); m.rough += 0.2 * (1.0 - lit1); }`, SV = (65535 / 3000).toFixed(4);
  const tree = put('tree', { uv: true, coat: .40, wrap: .32, head: 'varying vec2 vF;\n', move: `float gw = vUv.y * 255.0; vF = vec2(vUv.x * ${SV}, 0.0); if (gw > 19.5) p += n * (uGo.z * (gw - 20.0) * 0.005); else p += n * (uGo.z * 0.25);`, body: RUN }, wayG, 6);
  const twig = put('twig', { uv: true, coat: .40, wrap: .32, grain: { tile: 4, scale: 5, bump: .13, col: .08, rough: .15 }, head: 'varying vec2 vF;\n', move: `vF = vec2(vUv.x * ${SV}, 0.0);`, body: RUN }, wayG, 6);
  const trunk = put('trunk', { uv: true, coat: .40, wrap: .32, head: 'varying vec2 vF;\n', move: `float sd = vUv.x * ${SV}; p -= n * (0.17 * (0.18 + 0.82 * smoothstep(0.0, 3.4, sd)) * (1.0 - uGo.z / 0.034)); vF = vec2(-sd, 0.0); vBake.z = smoothstep(27.0, 42.0, sd);`, last: 'vOn *= 1.0 - vBake.z; vBake.z = 0.0;', body: RUN }, wayG, 5);
  const link = put('link', { uv: true, coat: .45, wrap: .30, body: '{ float t = (vUv.x * 65.535 - uFire.w) / 0.035; m.emi += uPc * (1.4 * exp2(-t * t)); }' }, set.group, 6);
  const NG = 13, glow = FX.glow(set, NG, { light: 1, fall: 7 }), sq = c => c.map(x => Math.round(255 * Math.sqrt(Math.min(1, x)))); glow.material.depthTest = false; set.group.add(glow); for (let i = 0; i < NG; i++) glow.at.iCol.set([...sq(i > 8 ? FX.lin('#8fc6ff') : i && (i < 3 || i > 7) ? nerve : warm), 0], 4 * i);

  // ---- where everything stands: the way's place, turn and size for each moment of the ride (worked out in cord.py), and the slice at the neck before it
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qr = new THREE.Quaternion(...D.RS), OW = new THREE.Vector3(...D.OW), QE = new THREE.Quaternion(...D.QE), H = new THREE.Vector3(...E.at), PN = new THREE.Vector3().fromArray(D.near, 1), PW = new THREE.Vector3().fromArray(D.wide, 1), PA = new THREE.Vector3().fromArray(D.all, 1), OURS = new THREE.Vector3(D.xf, -.17, .20), v = new THREE.Vector3(), w0 = new THREE.Vector3(), foc = new THREE.Vector3(), F0 = new THREE.Vector3(...R.at[0]), C0 = new THREE.Vector3(...D.C0), KA = R.K.flat(), AA = R.at.flat(), QA = R.q.flat(), NR = R.k.length - 1, LK = Math.log(D.KZ * D.K0), RF = R.f, NQ = D.nerve.parts, one = new THREE.Vector3(1, 1, 1);
  const now = { k: 1, s: 0 }, pose = (i, run) => { const x = clamp(run, 0, 1) * NR, j = Math.min(NR - 1, Math.floor(x)), f = x - j; foc.fromArray(KA, 3 * j); w0.fromArray(KA, 3 * j + 3); foc.lerp(w0, f); v.fromArray(AA, 3 * j); w0.fromArray(AA, 3 * j + 3); v.lerp(w0, f); qa.fromArray(QA, 4 * j); qb.fromArray(QA, 4 * j + 4); qa.slerp(qb, f); now.k = R.k[j] + (R.k[j + 1] - R.k[j]) * f; if (i < 1) now.k *= Math.exp(LK * (i - 1)); };
  const place = (g, off, turn) => { g.scale.setScalar(now.k); g.quaternion.copy(qa); if (turn) g.quaternion.multiply(turn); g.position.copy(off).sub(v).multiplyScalar(now.k).applyQuaternion(qa).add(foc); };
  // over the cut: from near by (0) to the whole (1), which draws together round one place of the picture; and down on our own fibre: nearer and nearer to its lit end (x to .5), then,
  // in one frame, on the ending itself, seen from the side
  const LW = Math.log(D.wide[0] / D.near[0]), over = (w, e) => { if (e >= .5) { qa.identity(); now.k = 1 - .16 * Math.pow(1 - clamp((e - .5) * 2, 0, 1), 2); v.copy(H); foc.copy(H); return; } now.k = D.near[0] * Math.exp(LW * w); const f = (D.near[0] / now.k - 1) / (D.near[0] / D.wide[0] - 1); qa.copy(QE); v.copy(PN).lerp(PW, f); foc.copy(H); const x = 2 * e; if (x > 0) { const y = x * x, k = now.k; now.k *= Math.exp(1.15 * y); w0.copy(OURS).sub(v).multiplyScalar(k * (1 - y)).applyQuaternion(qa); foc.add(w0); v.copy(OURS); } };
  const Z0 = new THREE.Vector3(0, 0, 0), nodes = way.nodes, NN = nodes.length, NP = way.at.flat(), L = way.L, e_ = .06, sig = r => (r < e_ ? r * r / (2 * e_) : r > 1 - e_ ? 1 - e_ - (1 - r) * (1 - r) / (2 * e_) : r - e_ / 2) / (1 - e_);
  const at = (i, x, y, z, r, l) => { const P = glow.at.iPos; P[4 * i] = x; P[4 * i + 1] = y; P[4 * i + 2] = z; P[4 * i + 3] = r; glow.at.iCol[4 * i + 3] = 255 * clamp(l, 0, 1); }, node = (i, n, r, l) => { v.fromArray(NP, 3 * n).applyMatrix4(wayG.matrix); at(i, v.x, v.y, v.z, r * now.k, l); };
  const cellAt = C0.toArray(), here = (p, out) => { v.fromArray(p).applyMatrix4(wayG.matrix); out[0] = v.x; out[1] = v.y; out[2] = v.z; return out; }, w1 = [0, 0, 0], FAR = D.ours.reduce((a, b) => (Math.hypot(b[0] - .6, b[1] + 6.4) < Math.hypot(a[0] - .6, a[1] + 6.4) ? b : a)), AN = { cable: [-.36, .50, .20], muscle: [...E.at], unit: [...E.at] };

  // (the timeline eases cord_run; a signal keeps its pace, so the easing is taken out again: r, the share of the time)
  const even = y => .5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3), eased = x => x * x * (3 - 2 * x);
  let gone = false;
  function update(S) {
    const all = clamp(S.cord_all, 0, 1), run = even(S.cord_run), inn = s01(Math.max(S.cord_in, Math.min(1, run * 12))) * (1 - all), un = clamp(S.cord_unit, 0, 1), fire = clamp(S.cord_fire, 0, 1), t = K.U.uTime.value, wd = all > 0 ? 1 : clamp(S.cord_wide || 0, 0, 1), en = all > 0 ? 0 : clamp(S.cord_end || 0, 0, 1), down = en >= .5;
    const beat = .82 + .18 * Math.cos(t * 5.2) * Math.exp(-1.6 * ((t * 5.2 / 6.2832) % 1)), lit = fire * (1 - s01((run - .16) / .12)) * beat;
    // the slice and all in it, then the way
    pose(all > 0 ? 0 : inn, all > 0 ? 0 : run); place(cutG, OW, qr); if (all > 0) { qa.copy(QE); now.k = D.all[0]; v.copy(PW); foc.copy(PA); } else if (S.cord_run >= 1 && (wd > 0 || en > 0)) over(wd, en); else { const h = s01((run - .74) / .26); foc.x += H.x * h; foc.y += H.y * h; foc.z += H.z * h; } place(wayG, Z0); wayG.updateMatrix(); const fx_ = foc.x, fy_ = foc.y, fz_ = foc.z;
    const sg = all > 0 ? 0 : sig(run) * L, far = sm(way.exit + .55, way.exit + 1.5, sg), endOn = Math.max(all, sm(.60, .86, run));
    const mus = endOn > 0, low_ = sm(.35, .75, wd);
    cut.visible = wall.visible = far < 1; roots.visible = inn < .68; wall.visible = wall.visible && !(inn > .68 && run < .165); cell.visible = about.visible = inn > .12 && run < .20; knobs.visible = inn > .68 && run < .16; axon.visible = !all && inn > .12 && low_ < 1 && !down; others.visible = !all && run > .15 && run < .88; walls.visible = mus && !all; twig.visible = mus && !all && (down || wd < .9); hero.visible = mus && !all && !down; belly.visible = mus && !down; tree.visible = belly.visible && (run > .825 || all > 0); hero.visible = hero.visible && run > .80; arm.visible = mus && !down && wd > .02; trunk.visible = arm.visible && !all; link.visible = all > 0;
    // the pool of light: wide over the slice, close round the cell and along the way, wide again over the muscle
    const wide = all > 0 ? 4 : down ? 1.75 : lerp(lerp(.95, .66, inn), lerp(1.25, 1.45, wd), endOn), fo = U.uLamp.value; fo.set(fx_, fy_, fz_, wide); if (all > 0) fo.set(0, .2, 0, 4); if (!all && inn < 1) { fo.x = lerp(N.at[0], fo.x, inn); fo.y = lerp(N.at[1], fo.y, inn); fo.z = lerp(N.at[2], fo.z, inn); }
    if (others.visible) { const c = NQ.length - 2, f = RF[Math.round(run * NR)], h = (run > .79 ? .84 : 1.25) * wide / now.k, a = clamp(Math.floor((f - h) / .4), 0, c), b = clamp(Math.floor((f + h) / .4), 0, c); others.geometry.setDrawRange(3 * NQ[a], 3 * (NQ[b + 1] - NQ[a])); }
    U.uIn.value = inn;
    // the cell
    const f1 = s01((fire - .25) / .75); U.uFire.value.set(f1 * lit / Math.max(fire, 1e-6) * (fire > 0 ? 1 : 0), clamp(fire * 1.5, 0, 1), Math.sin(Math.PI * clamp(fire * 1.2, 0, 1)), .062 * now.k); if (all > 0) U.uFire.value.w = run * 1.02 - (run > 0 ? 0 : 5);
    // the light on the fibre: at a gap it flares, stays a moment, and is at the next; between, a quick faint glimpse of it under the wrapping
    let j = 0; while (j < NN - 1 && nodes[j + 1] <= sg) j++; const pre = sg < nodes[0], on = run > 0 ? (1 - .45 * sm(.97, 1, run)) * (1 - sm(0, .10, un)) : 0, u = pre ? 0 : clamp((sg - nodes[j]) / ((nodes[j + 1] || nodes[j] + .4) - nodes[j]), 0, 1), next = Math.min(j + 1, NN - 1), a0 = pre ? 0 : on * (1 - .94 * sm(.55, 1, u)), a1 = pre ? 0 : on * sm(.80, 1, u);
    U.uS0.value.set(pre ? sg : nodes[j], nodes[next], pre ? on * .8 * sm(.0, .05, sg) : a0, next === j ? 0 : a1); U.uS1.value.set(lerp(nodes[j], nodes[next], sm(.50, .95, u)), pre || next === j ? 0 : on * 1.6 * Math.sin(Math.PI * sm(.50, .98, u)), 0, 0);
    at(0, cutG.position.x, cutG.position.y, cutG.position.z, .20, .50 * U.uFire.value.x * (inn > .5 ? 1 : 0)); node(1, j, .16, .50 * a0); node(2, next, .16, .50 * a1 * (next === j ? 0 : 1));
    // its light on what lies round: the brighter of the two gaps; before that the cell's
    const pt = U.uPt.value, w = Math.max(a0, a1); if (w > .02) { const n = a0 >= a1 ? j : next; v.fromArray(NP, 3 * n).applyMatrix4(wayG.matrix); v.z += .012; pt.set(v.x, v.y, v.z, 2.2 * Math.abs(a0 - a1)); U.uPc.value.fromArray(nerve); } else { pt.set(cellAt[0], cellAt[1] + .02, cellAt[2], 0); }
    // the branches: the light runs down them (front: how far, from the fork), and each fibre lights as it gets there; then, at each new firing, all of it once more, and quicker
    const be = 3 * even(clamp((S.cord_beat || 0) / 3, 0, 1)), n_ = Math.min(2, Math.floor(be)), p = be - n_, again = S.cord_beat > 1e-4, burn = q => .16 + .84 * Math.exp(-3.2 * Math.max(0, q - .34)), ux = even(un), sU = un <= 0 ? -3 : -.6 + 2.0 * clamp(ux / .28, 0, 1) + 3.6 * clamp((ux - .24) / .62, 0, 1) + 14 * Math.pow(clamp((ux - .74) / .26, 0, 1), 1.8), sB = again ? -14 + 34 * clamp(p / .36, 0, 1) : -19, ember = (un > 0 ? .55 : 0) * (1 - sm(.70, 1, en)), rest = 1 - sm(.70, 1, en);
    // Where `gap` takes over (S.gap_a: how far it is in) its fibre and its nerve's end stand in the place of ours. Never both at once: up to the middle a light grows at the nerve's
    // end; there, in one frame, all of ours is gone and theirs is there
    const ga = all > 0 ? 0 : clamp(S.gap_a || 0, 0, 1), dim = 1 - sm(0, .42, ga); if (gone !== ga >= .5) { gone = ga >= .5; set.group.traverse(o => { o.layers.mask = gone ? 0 : 1; }); }
    U.uGo.value.set(down ? 1 : 0, wd, .034 * sm(.25, 1, wd), sB); U.uTw.value.set(again ? sB : sU, (again ? 1 - sm(.36, .46, p) : un > 0 ? 1 - sm(.92, 1, un) : 0) * (down ? 0 : 1), (un > 0 ? lerp(.09, .04, wd) : 0) * dim, Math.max(lerp(.42, .66, sm(.1, .5, un)), wd));
    U.uUn.value.set(sU, ember * lerp(1, .8, wd) * dim, again ? (n_ > 0 ? burn(1) : 0) * dim * rest : 0, again ? burn(p) * dim * rest : 0);
    { const x = en < .5 ? sm(.12, .5, en) : 1 - sm(.5, 1, en); here([OURS.x, OURS.y, OURS.z], AN.muscle); here(wd < .5 ? [OURS.x, OURS.y, OURS.z] : [OURS.x, FAR[0], FAR[1]], AN.unit); const g = down ? E.at : AN.muscle; at(3, g[0], g[1], g[2] + .02, lerp(.10, .62, x), .95 * x * x); at(4, g[0], g[1], g[2] + .02, lerp(.05, .30, x), .9 * x * x); const nr = down || en > 0 ? 0 : (1 - sm(0, .25, wd)) * endOn, came = sm(2.0, 2.45, sU); here([.02, -.05, .24], w1); at(5, w1[0], w1[1], w1[2], .42 * now.k, nr * came * (.34 + .55 * Math.exp(-2.2 * Math.max(0, sU - 2.45)))); here([OURS.x - .05, OURS.y, OURS.z], w1); at(6, w1[0], w1[1], w1[2], .34 * now.k, .34 * nr * sm(2.3, 3.2, sU)); at(7, 0, 0, 0, 0, 0); }   // (the light on which we go down)
    { const l = sm(.20, .5, ga); at(8, 0, 0, 0, 0, 0); at(9, 0, -.035, .22, .46, .275 * l); for (let i = 10; i < 13; i++) at(i, 0, -.035, .22, .19, l); }   // (the light in which our nerve ending becomes theirs)
    if (all > 0 && run > 0 && run < 1) { const q = D.line, x = run * (q.length - 1), i = Math.min(q.length - 2, Math.floor(x)), f = x - i; at(8, lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), lerp(q[i][2], q[i + 1][2], f), .16, .6); }
    glow.sent(); const dark = .22 * lit * (1 - all) + .30 * on * (1 - endOn) + .12 * endOn * sm(0, .5, un), low = inn * (1 - endOn); fx.gain((1 - dark) * (1 - .06 * low), (1 - .7 * dark) * (1 - .42 * low), 1, 1 - .30 * sm(.2, .5, ga));
  }
  fx.fog(3.4, .10);
  return Object.assign(set, {
    params: { cord_in: 0, cord_fire: 0, cord_run: 0, cord_unit: 0, cord_wide: 0, cord_beat: 0, cord_end: 0, cord_all: 0 }, mood: { top: '#120b0e', low: '#080506', pool: '#33191f', size: .92, up: .06 }, update,
    cam: { default: [24, 16, 3.4, -.02, .05, .05], slice: N.view, cells: [14, 40, .62, ...cellAt], cable: [18, 14, 1.15, -.30, .42, .17], muscle: [14, 18, 1.0, .02, -.05, .12], section: [8, 22, 1.16, .02, -.05, .12], end: E.view },
    anchors: { cell: cellAt, slice: N.at, cable: () => AN.cable, muscle: () => AN.muscle, unit: () => AN.unit, end: E.at },
    labels: [{ text: () => [T('lbl.cell'), ''], at: 'cell', alpha: S => S.cord_fire * (1 - s01(6 * S.cord_run)) * (1 - S.cord_all) }, { text: () => [T('lbl.myelin'), ''], at: 'cable', alpha: S => s01(6 * S.cord_run - 1) * (1 - s01(10 * S.cord_run - 8)) * (1 - S.cord_all), minor: true }, { text: () => [T('lbl.unit'), ''], at: 'unit', alpha: S => s01(3 * S.cord_unit - 1.5) * s01(Math.abs(10 * (S.cord_wide || 0) - 5) - 3.4) * (1 - s01(5 * (S.cord_end || 0))), minor: true }],
    controls: [{ key: 'view', label: T('ctl.view'), options: [['default', T('ctl.all')], ['slice', T('ctl.cord.slice')], ['cells', T('ctl.cord.cells')], ['cable', T('ctl.cord.cable')], ['muscle', T('ctl.cord.muscle')], ['section', T('ctl.cord.section')], ['end', T('ctl.cord.end')]] }, { key: 'signal', label: T('ctl.cord.signal'), options: [['on', T('ctl.on')], ['off', T('ctl.off')]] }],
    explore(c) {
      const on = c.signal !== 'off', p = c.t % 9, w = c.view, all = !w || w === 'default' ? 1 : 0, f = on ? s01(p * 2) * (1 - s01(p - 8)) : 0;
      if (all) return { cord_all: 1, cord_in: 0, cord_fire: f, cord_run: on && p < 8.3 ? eased(clamp((p - .8) / 2.6, 0, 1)) : 0, cord_unit: on ? s01((p - 3.3) / 2.6) * (1 - s01(p - 8)) : 0 };
      if (w === 'slice') return { cord_all: 0, cord_in: 0, cord_fire: 0, cord_run: 0, cord_unit: 0 };
      if (w === 'cells') return { cord_all: 0, cord_in: 1, cord_fire: f, cord_run: 0, cord_unit: 0 };
      if (w === 'cable') return { cord_all: 0, cord_in: 1, cord_fire: 0, cord_run: eased(on ? lerp(.34, .80, (c.t % 14) / 14) : .5), cord_unit: 0 };
      if (w === 'end') return { cord_all: 0, cord_in: 1, cord_fire: 0, cord_run: 1, cord_unit: 1, cord_wide: 1, cord_beat: on ? 2 + clamp((p - .5) / 1.4, .001, 1) : 0, cord_end: 1 };
      return { cord_all: 0, cord_in: 1, cord_fire: 0, cord_run: 1, cord_unit: on ? 1 : 0, cord_wide: w === 'section' ? 1 : 0, cord_beat: on ? 3 * eased((c.t % 5.4) / 5.4) : 0, cord_end: 0 };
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
    for (const name of ['cut', 'wall', 'roots', 'cell', 'about', 'axon', 'nerve', 'hero', 'walls', 'belly', 'arm', 'tree', 'twig', 'trunk', 'link']) {
      const m = D[name], n = m.n, ip = cols(A(name + '_p'), n, 3), ix = index(A(name + '_i'), 3 * m.tris), c = bytes(A(name + '_c'), n, 6), P = new Uint16Array(4 * n), col = new Uint8Array(4 * n), bk = new Uint8Array(4 * n), nn = new Int16Array(2 * n), g = new THREE.BufferGeometry(); yield;
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[4 * i + k] = ip[3 * i + k]; col[4 * i + k] = Math.round(c[6 * i + k] * 255 / 63); } col[4 * i + 3] = Math.round(c[6 * i + 3] * 255 / 31); bk[4 * i] = Math.round(c[6 * i + 4] * 255 / 31); bk[4 * i + 1] = Math.round(c[6 * i + 5] * 255 / 31); bk[4 * i + 2] = 255; } yield;
      let uv = null, key = null; const ex = m.extra;
      if (ex.includes('d')) { const d = cols(A(name + '_d'), n, 2); uv = Uint16Array.from(d, v => v * 257); }
      if (ex.includes('s')) { const s = A(name + '_s'), w = s.length / (2 * n), d = cols(s, n, w); uv = new Uint16Array(2 * n); for (let i = 0; i < n; i++) { uv[2 * i] = d[w * i]; if (w > 1) uv[2 * i + 1] = d[w * i + 1] * 257; } }
      if (ex.includes('u')) uv = Uint16Array.from(cols(A(name + '_u'), n, 2));
      if (ex.includes('k')) { key = cols(A(name + '_k'), n, 3); for (let i = 0; i < n; i++) bk[4 * i + 3] = key[3 * i]; }
      // the normals, out of the triangles; where a picture's seam runs, the points of both its sides are one
      const to = new Int32Array(n), N = new Float32Array(3 * n), seen = new Map(); for (let i = 0; i < n; i++) { if (!key) { to[i] = i; continue; } const q = ip[3 * i] + 65536 * ip[3 * i + 1] + 4294967296 * (ip[3 * i + 2] % 65536) , w = q + '/' + key[3 * i + 2], o = seen.get(w); if (o === undefined) { seen.set(w, i); to[i] = i; } else to[i] = o; } yield;
      for (let t = 0; t < ix.length; t += 3) { const a = 3 * ix[t], b = 3 * ix[t + 1], d = 3 * ix[t + 2], ux = ip[b] - ip[a], uy = ip[b + 1] - ip[a + 1], uz = ip[b + 2] - ip[a + 2], vx = ip[d] - ip[a], vy = ip[d + 1] - ip[a + 1], vz = ip[d + 2] - ip[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (let q = 0; q < 3; q++) { const e = 3 * to[ix[t + q]]; N[e] += X; N[e + 1] += Y; N[e + 2] += Z; } } yield;
      for (let i = 0; i < n; i++) { const e = 3 * to[i]; oct(N[e], N[e + 1], N[e + 2], nn, 2 * i); }
      g.setAttribute('position', new THREE.BufferAttribute(P, 4, true)); g.setAttribute('aN', new THREE.BufferAttribute(nn, 2, true)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aBake', new THREE.BufferAttribute(bk, 4, true)); if (uv) g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      const w = 65535 * m.q; g.userData = { box: [m.lo.map(v => v * m.q), [w, w, w]], thickMax: 0, tris: m.tris }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); out[name] = g; yield;
    }
    { const k = A('knobs'), n = k.length / 8, pos = new Float32Array(4 * n), col = new Uint8Array(4 * n), turn = new Float32Array(4 * n); let s = 9; const r = () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; };
      for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) pos[4 * i + j] = k[8 * i + j] / 10000; pos[4 * i + 3] = k[8 * i + 3] / 100000; const d = .80 + .26 * r(), w = r(); col.set([Math.round(255 * Math.min(1, (.76 + .08 * w) * d)), Math.round(255 * (.61 + .05 * w) * d), Math.round(255 * (.64 - .10 * w) * d), k[8 * i + 7]], 4 * i);
        // turned so that its own up is the skin's, and round that by chance
        const l = Math.hypot(k[8 * i + 4], k[8 * i + 5], k[8 * i + 6]) || 1, x = k[8 * i + 4] / l, y = Math.max(-.999, k[8 * i + 5] / l), z = k[8 * i + 6] / l, w1 = Math.sqrt((1 + y) / 2), q1 = z / (2 * w1), q3 = -x / (2 * w1), h = 3.14159 * r(), c = Math.cos(h), e = Math.sin(h); turn.set([q1 * c - q3 * e, w1 * e, q3 * c + q1 * e, w1 * c], 4 * i); }
      out.knobs = { n, pos, col, turn }; const V = [0, .62, 0], N = [0, 1, 0], I = [], S = 9; for (const [rr, y, ny] of [[.62, .46, .72], [1, .02, .10], [.80, -.25, -.4]]) for (let j = 0; j < S; j++) { const a = 6.2832 * j / S, m = Math.sqrt(1 - ny * ny); V.push(rr * Math.cos(a), y, rr * Math.sin(a)); N.push(m * Math.cos(a), ny, m * Math.sin(a)); }
      for (let j = 0; j < S; j++) { const j1 = (j + 1) % S; I.push(0, 1 + j1, 1 + j); for (let t = 0; t < 2; t++) { const a = 1 + t * S + j, b = 1 + t * S + j1; I.push(a, b, a + S, b, b + S, a + S); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); out.bouton = g; }
    return out;
  }
  let job = null; SETS.cord.got = null;
  SETS.cord.prep = ms => {
    if (SETS.cord.got) return true; if (!MODELS.prep('cord', ms) || (!MODELS.twin && SETS.gap && SETS.gap.skin && !SETS.gap.skin(Math.max(4, ms || 8)))) return false; const t = performance.now(), most = Math.max(4, ms || 8); job = job || MODELS.away('cord/geo', make)();
    while (performance.now() - t < most) { const r = job.next(); if (r.done) { SETS.cord.got = r.value; job = null; return true; } } return false;
  };
  SETS.cord.fit = { cells: [0, 0, .06, 0, 0, 0] }; SETS.cord.narrow = { slice: 1.35, cable: 1.2, muscle: 1.25, section: 1.3 };
})();
