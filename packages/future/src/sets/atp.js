// Human ATP synthase from its measured structure (PDB 8H9S and its other states; data/atp.bin, src/models/atp.mjs, src/notes/atp.md).
// The thirteen named proteins stand at join.part (atp_parts), take their roles' colours (atp_colour), assemble in a membrane with the
// parts nobody names (atp_build), run (atp_turns, in turns: eight steps of the ring, three of the head; atp_flow: protons, ADP and
// ATP), draw apart with threads of light where they touch (atp_net), and close to one knot of light at join.atp (atp_shrink).
// The machine is meshes: one draw for all that stands still, one for the rotor; each part's place, size, change of shape and colour is a
// few uniforms. The sheet, what stands in it, what drifts and the small molecules are beads, all in one draw.
SETS.atp = function (K) {
  const { THREE, prog, smooth, lerp, clamp } = K, set = K.newSet('atp'), D = FUTURE_DATA, J = D.join, TAU = 2 * Math.PI, M = MODELS.meta('atp'), f = FX.of(set), R = K.rng(13);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Qt = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]), arr = n => MODELS.arr('atp', n), geo = (n, l) => MODELS.geo('atp', n, l), v4s = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)), byte = c => FX.lin(c).map(x => 255 * Math.sqrt(x));
  f.gain(1.68, .95, .62, 1.05); f.fog(3.25, .8);
  // ---- where the machine stands: U set units a nanometre, its ring's middle at HOME
  const U = .0565, HOME = [-.09, -.42, 0], QS = Qt(M.scene), QSI = QS.clone().invert(), root = new THREE.Group(), body = new THREE.Group(), scene = new THREE.Group(); set.group.add(root); root.add(body, scene); body.quaternion.copy(QS);
  const uT8 = { value: 0 }, uTide = { value: 1 }, uSkin = { uAtoms: { value: SETS.atp.atoms() }, uAtomN: { value: new THREE.Vector3(...M.atlas.size) }, uFine: { value: 1 }, uRim: { value: new THREE.Vector4(.80, .30, -.52, 1.5) } };

  // the haze is measured from the machine, not from the eye: seen from further off (a phone's upright picture, a few steps back in a headset)
  // it lies behind the machine as it does from the story's own places, and never swallows it
  const HAZE = '#ifdef attribute\n#define fxFog(d) fxFog(max(0.0, (d) - max(0.0, length(fxEye()) - 3.7)))\n#endif\n';

  // ============================================================= the machine ==
  // soft atoms as they lie, light and shade baked; over them the nearest atom's middle, read from a picture in space (SETS.atp.atoms), turns
  // the surface into that atom's ball. A cool edge from the right rear, on the machine alone, holds it off what stands behind
  const HEAD = `${HAZE}flat varying vec4 vQt; varying vec3 vTx, vNl;
vec3 turnBy(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
`, SKIN = `{ vec4 b = texture(uAtoms, vTx); vec3 nl = dot(vNl, vNl) > 1e-5 ? normalize(vNl) : vec3(0.0, 1.0, 0.0), d = b.xyz * 2.0 - 1.0; m.col = max(m.col, vec3(0.0)); m.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.thin = max(m.thin, 0.0);
    float l = length(d), px = length(fwidth(vTx * uAtomN)), w = smoothstep(0.12, 0.34, l) * (1.0 - smoothstep(1.6, 4.5, px)) * uFine; d = mix(nl, nl + (d / max(l, 1e-3) - nl) * mix(1.12, 1.45, smoothstep(0.12, 0.40, px)), w); float up = dot(normalize(d), nl); if (up < 0.05 && w > 0.0) d += nl * (0.05 - up); m.n = normalize(turnBy(vQt, d));
    float c = mix(1.0, mix(0.42, 1.0, b.a), w); m.open = mix(m.open, 0.13 + 0.87 * m.open, uFine) * c; m.sun *= mix(1.0, c, 0.6); m.col *= mix(1.0, 0.70 + 0.30 * b.a, w);
    float nv = dot(m.n, V); if (nv < 0.08 && uFine > 0.0) { m.n = normalize(m.n + V * (0.08 - nv)); nv = 0.08; } m.rough = mix(m.rough, mix(0.92, m.rough, smoothstep(0.12, 0.55, nv)), uFine); float e = 1.0 - nv; m.emi += (m.col * 0.75 + 0.03) * vec3(0.62, 0.82, 1.0) * (uFine * uRim.w * e * e * clamp(dot(m.n, uRim.xyz) * 1.3 - 0.1, 0.0, 1.0) * (0.25 + 0.75 * m.open)); }`;
  // the copies, in the file's order; gene: whose mesh; k: which of the thirteen stands for it in the hall (-1: none, it comes out of the haze)
  const ROLE = { a: '#c39c8b', b: '#8c4431', g: '#6d93c4', d: '#7d8da1', e: '#a9b1bb', c0: '#456792', c1: '#a3bbd3', mark: '#e6dfcd', K: '#d8bb8c', O: '#b98b55', N: '#9188ab', L: '#a9946f', M: '#c0ab84', s: '#716e6d', h1: '#77747e', h2: '#8c8270' }, STONE = FX.lin('#9a8f80');
  // (the hall's quiet colours, as the scene before has them: FUTURE_DATA's thirteen in their first tones, sets/dna.js)
  const OLD = { a: '#ad9080', b: '#7f4536', g: '#4a586f', d: '#6f7d8f', e: '#949ba6', c0: '#6b788b', c1: '#89939f', K: '#b89d74', O: '#a28360', N: '#a1804a', h1: '#6d6a72', h2: '#7f7668' }, OF = { B: [0, 'a'], F: [1, 'b'], af1: [2, 'h1'], af2: [3, 'h2'], G: [4, 'g'], H: [5, 'd'], I: [6, 'e'], K: [7, 'K'], O: [8, 'O'], N: [9, 'N'], 1: [10, 'c1'], 2: [11, 'c0'], 3: [12, 'c1'] };
  const QUIET = []; { const w = (STONE[0] + STONE[1] + STONE[2]) / 3; for (const id of M.copies) { const v = .94 + .12 * R(), h = OF[id]; if (h) { const c = FX.lin(OLD[h[1]])[1] * v; QUIET[h[0]] = STONE.map(q => q * (.8 + .4 * (c + w) / (2 * w + .1))); } } }
  const made = SETS.atp.made(), C = made.parts.map(e => {
    const { id, n } = e, role = n ? (n === 1 ? ROLE.mark : n % 2 ? ROLE.c1 : ROLE.c0) : 'ABC'.includes(id) ? ROLE.a : 'DEF'.includes(id) ? ROLE.b : ROLE[{ G: 'g', H: 'd', I: 'e', K: 'K', O: 'O', N: 'N', L: 'L', M: 'M', af1: 'h1', af2: 'h2' }[id]] || ROLE.s;
    const b = e.g.userData.box, col = FX.lin(role), v = n ? 1 : .94 + .12 * R(); return Object.assign({}, e, { col: col.map(c => c * v), mid: V(b[0][0] + b[1][0] / 2, b[0][1] + b[1][1] / 2, b[0][2] + b[1][2] / 2), q: new THREE.Quaternion(), t: V(), rest: V(), restQ: new THREE.Quaternion(), now: V() });
  }), by = Object.fromEntries(C.map(c => [c.id, c])), NC = C.length;
  // the turn of the rotor at a height: its foot with the ring, its top with the head
  const TWIST = 'vec4 twistAt(float y) { float tw = mix(uTwist.x, uTwist.y, smoothstep(3.4, 12.5, y)) * 0.5; return vec4(0.0, sin(tw), 0.0, cos(tw)); }', uTwist = { value: new THREE.Vector4() };
  const machine = spin => {
    const list = SETS.atp.order(C, spin), n = list.length, g = spin ? made.rotor : made.still, u = { uQ: { value: v4s(n) }, uP: { value: v4s(n) }, uW: { value: v4s(n) }, uC: { value: v4s(n) }, uRoot: { value: new THREE.Vector4(M.scene[0], M.scene[1], M.scene[2], M.scene[3]) }, uTwist, uR8: { value: v4s(2) } }; if (spin) u.uGl = { value: v4s(n) };
    list.forEach((c, i) => { c.uQ = u.uQ.value[i]; c.uP = u.uP.value[i]; c.uW = u.uW.value[i]; c.uC = u.uC.value[i]; c.uGl = u.uGl && u.uGl.value[i]; if (c.uGl) c.uGl.w = 0; });
    // uQ, uP: a part's turn, place and size; uW: two changes of shape (of the shaft: how much lighter its one face is), how far it sits in the machine, its light; uC: its colour
    const head = `#define PARTS ${n}
#ifdef attribute
attribute vec4 aPart, aT${spin ? ', aR0, aR1, aR2, aR3' : ', aM1, aM2'}; uniform vec4 uQ[PARTS], uP[PARTS], uW[PARTS], uC[PARTS], uRoot, uTwist, uR8[2]${spin ? ', uGl[PARTS]' : ''};
${TWIST}
#endif
`, move = `int pi = int(aPart.z + 0.5); vec4 qp = uQ[pi], tp = uP[pi], wp = uW[pi]; tint.rgb = uC[pi].rgb * 2.0; on = tp.w > 1e-4 ? 1.0 : 0.0; vTx = aT.xyz;
${spin ? 'vec2 lit = uR8[0].x * aR0.xy + uR8[0].y * aR0.zw + uR8[0].z * aR1.xy + uR8[0].w * aR1.zw + uR8[1].x * aR2.xy + uR8[1].y * aR2.zw + uR8[1].z * aR3.xy + uR8[1].w * aR3.zw; tint.rgb *= mix(1.0, mix(0.66, 1.75, smoothstep(-0.5, 0.6, dot(normalize(p.xz + 1e-4), vec2(0.5, 0.866)))), wp.x);' : `p += (aM1.xyz * wp.x + aM2.xyz * wp.y) * ${M.move.toFixed(3)}; vec2 lit = aPart.xy / 255.0;`}
vBake.xy = mix(vBake.xy, lit, wp.z); ${spin ? 'vec3 gd = p - uGl[pi].xyz; vGlow = uGl[pi].w * exp(-3.2 * dot(gd, gd));' : ''} vNl = n; p = tp.xyz + fxTurn(qp, p * tp.w); n = fxTurn(qp, n);
${spin ? 'vec4 qt = twistAt(p.y); p = fxTurn(qt, p); n = fxTurn(qt, n); qp = qMul(qt, qp);' : ''}
vQt = qMul(uRoot, qp); float litBy = wp.w;`;
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, wrap: .34, thin: .12, rough: .62, uniforms: Object.assign({}, uSkin, u), head: (spin ? 'varying float vGlow;\n' : '') + HEAD + head, fhead: 'uniform highp sampler3D uAtoms; uniform vec3 uAtomN; uniform vec4 uRim; uniform float uFine;', move, last: 'vOn *= litBy;', body: SKIN + (spin ? ' m.emi += vec3(1.0, 0.52, 0.18) * vGlow;' : '') })); e.frustumCulled = false; body.add(e); e.u = u; return e;
  };
  const still = machine(false), rotor = machine(true), size3 = f => C.reduce((n, c) => n + (f(c) ? c.g.index.count : 0), 0);   // (in the meshes: the helpers, then the named ones, then those that wait in the haze; what is not on show is not drawn)
  const HELPERS = size3(c => c.help), HALL = [size3(c => !c.spin && c.k >= 0), size3(c => c.spin && c.k >= 0)], ALL = [still.geometry.index.count, rotor.geometry.index.count];

  // ============================================================ the membrane ==
  // it grows out from the ring, lipid by lipid, and is lost in the haze at its edges. The dark between its two sides is one plain mesh
  const FOOT = V(M.mid[0] + 2, M.mid[1], 0), AHEAD = 'float front(float far) { return clamp((uTide * 62.0 - far) / 3.5, 0.0, 1.0); }\nfloat hazed(vec3 p) { float l = length(vec3(p.x * (p.x < 0.0 ? 1.32 : 0.9), (p.y + 2.0) * 0.55, min(p.z, 0.0))); return uAR > 0.5 ? 1.0 - smoothstep(12.0, 25.0, l) : 1.0 - smoothstep(20.0, 46.0, l); }\n';
  const floorG = geo('membrane'), floorM = new THREE.Mesh(floorG, FX.solid(set, { geo: floorG, rough: .9, uniforms: { uTide }, head: HAZE + 'uniform float uTide; varying float vF;\n' + AHEAD, move: `vF = uTide * 62.0 - 4.5 - length(p - vec3(${FOOT.x.toFixed(2)}, ${FOOT.y.toFixed(2)}, 0.0)); float dim = hazed(p); if (uAR > 0.5) { vF = min(vF, (dim - 0.62) * 9.0); dim = 1.0; }`, last: 'vOn *= dim;', body: 'if (vF < 0.0) discard;' })); floorM.frustumCulled = false; scene.add(floorM);

  // ================================================================ the beads ==
  // kinds: 0 the sheet's lipids; 1 what stands in it further off (the rows of this enzyme, two abreast on the ridge; complexes I, III and IV); 2 the
  // water's small things; from 8 on groups that move as one: the crowd (enzymes of the matrix, cytochrome c under the sheet), then ATP, ADP
  // and phosphate, atom by atom
  const ND = M.drift.length, NA = 9, SMALL = ['atp', 'adp', 'pi'], NG = ND + 3 * NA, uGp = { value: v4s(NG) }, uGq = { value: v4s(NG) }, NS = 330, beadB = made.beads.B, beadP = made.beads.P, NB = made.beads.n, nSmall = SMALL.reduce((s, k) => s + NA * M.small[k].length, 0);
  const uClass = { value: new THREE.Vector4(.74, .80, .62, 1) }, beads = FX.beads(set, NB + 2 * NS + nSmall, { split: false, rough: .62, wrap: .24, minPx: .5, uniforms: { uTide, uT8, uGp, uGq, uClass, uBack: { value: 1 } },
    head: `${HAZE}varying vec2 vLs;\n#ifdef attribute\nuniform float uTide, uT8, uBack; uniform vec4 uGp[${NG}], uGq[${NG}], uClass;\n${AHEAD}#endif\n`,
    move: `int kind = int(iAux.z * 255.0 + 0.5); float ch = iAux.w, dim = 1.0; vLs = iAux.xy;
  if (kind == 0) { float e = front(length(P - vec3(${FOOT.x.toFixed(2)}, ${FOOT.y.toFixed(2)}, 0.0)) + 3.0 * ch); r *= e * (1.0 + 1.1 * e * (1.0 - e)); P.y -= 1.6 * (1.0 - e); P += 0.05 * vec3(sin(P.y * 1.9 + P.z * 1.1 + uT8 * 2.2), sin(P.z * 0.9 + P.x * 0.7 + uT8 * 1.7), sin(P.x * 1.1 + P.y * 1.7 + uT8 * 1.9)); dim = hazed(P); col *= uClass.x; }
  else if (kind == 1 || kind == 3) { float e = clamp((uTide * 1.5 - 0.42 - 0.004 * length(P) - 0.30 * ch) / 0.22, 0.0, 1.0); if (kind == 3) e *= uBack; r *= e; col *= uClass.y; }
  else if (kind < 8) { float a = ch * 6.2832, b = ch * 113.0; P += 0.9 * vec3(sin(uT8 * 0.5 + a), sin(uT8 * 0.43 + b), sin(uT8 * 0.37 + a + b)) + 0.2 * vec3(sin(uT8 * 2.3 + b * 3.0), sin(uT8 * 2.7 + a * 5.0), sin(uT8 * 2.1 + a * 3.0)); r *= clamp(uTide * 3.0 - 2.0 * fract(ch * 7.0), 0.0, 1.0); col *= uClass.z; }
  else { vec4 gp = uGp[kind - 8]; P = gp.xyz + fxTurn(uGq[kind - 8], P * gp.w); r *= gp.w; if (kind < ${8 + ND}) { col *= uClass.z; r *= uBack; } }
  if (uAR > 0.5) { r *= smoothstep(0.10 + 0.35 * ch, 0.45 + 0.35 * ch, dim); dim = 1.0; if (kind == 1 || kind == 3 || (kind > 7 && kind < ${8 + ND})) r = 0.0; } on = r > 0.004 ? 1.0 : 0.0;`,
    last: 'vOn *= dim;', body: 'm.open = 0.10 + 0.90 * vLs.x; m.sun = vLs.y; m.col *= 0.55 + 0.45 * smoothstep(0.1, 0.8, vLs.x);' }); beads.frustumCulled = false; scene.add(beads);
  // on the page, where one can turn the scene right round, the rows and the crowd behind the machine draw in while they would stand before it. Never in a headset
  { const eye = V(), uBack = beads.material.uniforms.uBack; beads.onBeforeRender = (r, s, cam) => { if (r.xr.isPresenting) { uBack.value = 1; return; } eye.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(f.uSI.value); uBack.value = 1 - prog(-eye.z / (Math.hypot(eye.x, eye.z) + .001), .15, .55); }; }
  {
    const A = beads.at, pal = M.pal.map(byte), [LO, W] = M.box; let i = 0; const add = (x, y, z, r, c, lit, open, sun, kind, ch) => { A.iPos.set([x, y, z, r], 4 * i); A.iCol.set([c[0], c[1], c[2], lit], 4 * i); A.iAux.set([open, sun, kind, ch], 4 * i); i++; };
    for (let k = 0; k < NB; k++) { const c = pal[beadB[NB + k]]; A.iPos[4 * k] = LO[0] + W * beadP[3 * k] / 65535; A.iPos[4 * k + 1] = LO[1] + W * beadP[3 * k + 1] / 65535; A.iPos[4 * k + 2] = LO[2] + W * beadP[3 * k + 2] / 65535; A.iPos[4 * k + 3] = beadB[k] / 255; for (let q = 0; q < 3; q++) A.iCol[4 * k + q] = c[q]; A.iCol[4 * k + 3] = 0; for (let q = 0; q < 4; q++) A.iAux[4 * k + q] = beadB[(2 + q) * NB + k]; } i = NB;
    // the water: sugars, salts, amino acids: one, two or three lumps each, in loose shoals, fewer near the machine
    const tone = ['#8f8a7c', '#74848a', '#93836c', '#7d5b48'].map(byte), heart = Array.from({ length: 16 }, () => [-34 + 70 * R(), -18 + 54 * R(), -40 + 40 * R()]);
    for (let k = 0; k < NS; k++) { let x, y, z; do { const h = heart[Math.floor(16 * R())], g = () => 9 * (R() + R() + R() - 1.5); x = h[0] + g(); y = h[1] + g(); z = h[2] + g(); } while ((Math.hypot(x + 1, z) < 9 && y > -6 && y < 21) || z > 6 || Math.abs(y + 2 + .02 * x * x) < 4); const c = tone[Math.floor(4 * R() * R() * 1.2) % 4], ch = 255 * R(), s = .10 + .13 * R() * R(); add(x, y, z, s, c, 0, 230, 210, 2, ch); if (R() < .75) add(x + s * 1.2 * (R() - .3), y + s * (R() - .5), z + s * 1.2 * (R() - .5), s * (.6 + .3 * R()), c, 0, 210, 190, 2, ch); }
    const EL = ['#cbbd9d', '#6f8fbd', '#c4553f', '#f0a63e'].map(byte), ER = [.17, .165, .16, .21]; SMALL.forEach((k, j) => { for (let n = 0; n < NA; n++) for (const [x, y, z, e] of M.small[k]) add(x, y, z, ER[e], EL[e], e === 3 ? 60 : 0, 240, 235, 8 + ND + j * NA + n, 0); });
    beads.geometry.instanceCount = i; beads.sent();
  }

  // ============================================================= the protons ==
  // one file of them: up out of the space below into a's lower half way, on to a glutamate of the ring, seven eighths of a turn round with it,
  // out by a's upper half way into the matrix; at every step of the ring each moves up by one. The two half ways are the roomiest found
  // between the atoms (models/atp.mjs); a faint thread shows them through a
  const GLU = 1.87, RIDE = 2.50, W_IN = M.ways.in, W_OUT = M.ways.out, IN = M.ways.mid + .36, OUT = M.ways.mid - .42, cr = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), e = t * n - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * e + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * e * e + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * e * e * e)); };
  const evenly = (P, gap) => { const L = [], o = []; let was = null, s = 0; for (let i = 0; i <= 400; i++) { const p = cr(P, i / 400); if (was) s += Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); L.push([s, p]); was = p; } for (let q = 0, i = 0; q <= s; q += gap) { while (i < 400 && L[i][0] < q) i++; o.push(L[i][1]); } return o; };
  const STEP = .82, FILE_IN = evenly([...W_IN, [3.9, -5.0, -1.7], [3.3, -6.4, -.3], [2.0, -7.6, 1.5], [.2, -8.6, 3.2], [-1.9, -9.6, 4.4]], STEP / 6), FILE_OUT = evenly([...W_OUT, [2.2, 4.1, 1.7], [3.0, 5.0, 3.2], [4.4, 5.8, 5.0], [6.4, 6.6, 6.4], [8.6, 7.6, 7.2]], STEP / 6);
  const along = (F, slot, o) => { const x = clamp(slot * 6, 0, F.length - 1.001), i = Math.floor(x), e = x - i, a = F[i], b = F[i + 1]; return o.set(a[0] + e * (b[0] - a[0]), a[1] + e * (b[1] - a[1]), a[2] + e * (b[2] - a[2])); };
  const QIN = 9, QOUT = 6, FILE = QIN + 7 + QOUT, IDLE = 9, NP = FILE + IDLE, protons = FX.beads(set, NP, { split: false, rough: .35, glow: 1.0, minPx: 1, head: HAZE }), haloes = FX.glow(set, NP, { light: .34, fall: 11, order: 63, head: HAZE }), pr = Array.from({ length: 34 }, () => [R(), R(), R()]), PCOL = byte('#ff9d3c'); body.add(protons, haloes);
  // threads: the two ways, a tail behind each proton on them, and the way of an ATP that has just left
  const NW = 26, NTR = QIN + QOUT, NAT = 3 * 7, trail = FX.links(set, 2 * NW + NTR + NAT, { light: 1, minPx: .7, hot: .1, order: 61, depth: false, head: HAZE + 'varying float vThru;', move: 'vThru = iAux.w;' }); trail.material.depthTest = false; body.add(trail);
  { const a = trail.at, w1 = byte('#ff9d4a'); for (let i = 0; i < 2 * NW + NTR + NAT; i++) { a.iCol.set([...w1, 0], 4 * i); a.iAux.set([0, 255, 0, 0], 4 * i); } for (let s = 0; s < 2; s++) { const F = s ? FILE_OUT : FILE_IN, n = s ? 26 : 34; for (let k = 0; k < NW; k++) { const p = F[Math.round(k * n / NW)], q = F[Math.round((k + 1) * n / NW)]; a.iA.set([...p, .10], 4 * (s * NW + k)); a.iB.set([...q, .10], 4 * (s * NW + k)); } } }

  // ============================================================== the network ==
  // a thread for a touch (two residues within half a nanometre of each other in the measured machine). All the touches of two parts run together
  // into one cable between them and fan out on both; as it closes (atp_shrink) each cable becomes one link. Copies of one protein go to one
  // node: three alphas, three betas, and the eight alike of the ring to the three genes that make them (which copy is whose is not known).
  // The two helpers come back with a broken link: that contact is known from other experiments, and is not in this structure
  const GENE = { A: 0, B: 0, C: 0, D: 1, E: 1, F: 1, af1: 2, af2: 3, G: 4, H: 5, I: 6, K: 7, O: 8, N: 9, 1: 10, 2: 10, 3: 10, 5: 11, 6: 11, 7: 11, 8: 11, 4: 12, L: 13, M: 14, P: 15, Q: 16, R: 17, S: 18, T: 19 };
  const NODE = [[-5.6, 13.6, 3.6], [.6, 10.6, 6.4], [5.6, 14.6, 8.6], [-9.4, 17.0, 4.4], [-.6, 7.6, 1.4], [-4.6, 4.2, .4], [1.0, 3.6, 3.6], [9.0, 8.4, -1.0], [2.4, 19.0, .6], [5.0, -.6, 3.4], [-1.6, -1.6, 4.6], [-6.0, -2.4, -.2], [1.2, -4.8, .6], [13.4, 13.0, 2.4], [14.2, 6.6, 1.4], [9.0, .4, 4.0], [8.2, 3.2, 1.0], [10.0, -1.6, -1.6], [8.4, -4.4, -5.0], [5.6, -6.6, -4.2]].map(p => V(...p));
  C.forEach(c => { c.gene20 = GENE[c.id]; c.node = NODE[c.gene20]; c.first = C.find(e => GENE[e.id] === c.gene20) === c; });
  let LINKS = 0; const tie = arr('tie'), tieOf = arr('tieOf'), NT = tieOf.length / 2, SEG = 7, DASH = 2, NL = (NT + DASH) * SEG, uKnit = { value: 0 }, uHelp = { value: 0 }, uCables = { uTq: { value: C.map(c => c.uQ) }, uTp: { value: C.map(c => c.uP) }, uTwist, uKnit, uHelp, uDone: { value: 0 } };
  const PARTED = `#ifdef attribute
uniform vec4 uTq[${NC}], uTp[${NC}], uTwist; ${TWIST}
vec3 onPart(float k, vec3 p) { int i = int(k + 0.5); bool spin = k > 99.5; if (spin) i -= 100; vec3 o = uTp[i].xyz + fxTurn(uTq[i], p * uTp[i].w); return spin ? fxTurn(twistAt(o.y), o) : o; }
#endif
`;
  const ties = FX.links(set, NL, { minPx: .75, light: .62, hot: .12, pulse: [.35, 1, 30, .8], order: 60, uniforms: uCables, head: HAZE + PARTED + 'varying float vBroken;\n#ifdef attribute\nattribute vec4 iCa, iCb, iPr; uniform float uKnit, uHelp, uDone;\n#endif\n', move: `vec3 a = onPart(iPr.x, A), b = onPart(iPr.y, B), ca = onPart(iPr.x, iCa.xyz), cb = onPart(iPr.y, iCb.xyz), mid = 0.5 * (ca + cb); vBroken = iPr.w < 0.0 ? 1.0 : 0.0;
  vec3 c1 = mix(ca, mid, 0.55) + (a - ca) * 0.30, c2 = mix(cb, mid, 0.55) + (b - cb) * 0.30; float t0 = iCa.w, t1 = iCb.w, u0 = 1.0 - t0, u1 = 1.0 - t1;
  A = u0 * u0 * u0 * a + 3.0 * u0 * u0 * t0 * c1 + 3.0 * u0 * t0 * t0 * c2 + t0 * t0 * t0 * b; B = u1 * u1 * u1 * a + 3.0 * u1 * u1 * t1 * c1 + 3.0 * u1 * t1 * t1 * c2 + t1 * t1 * t1 * b;
  Ta = 3.0 * u0 * u0 * (c1 - a) + 6.0 * u0 * t0 * (c2 - c1) + 3.0 * t0 * t0 * (b - c2); Tb = 3.0 * u1 * u1 * (c1 - a) + 6.0 * u1 * t1 * (c2 - c1) + 3.0 * t1 * t1 * (b - c2); s2 = vec2(t0, t1); w2 = mix(w2 * vec2(1.0 - 1.6 * t0 * u0, 1.0 - 1.6 * t1 * u1), vec2(0.13), uKnit); light *= mix(1.0, iPr.z * (uDone > 0.5 ? max(iPr.w, 1.0) : 1.0), uKnit) * (iPr.w < 0.0 ? uHelp : 1.0);`, body: 'if (uAR > 0.5) c *= vec3(0.85, 0.42, 0.14); if (vBroken > 0.5) c *= smoothstep(0.30, 0.42, abs(fract(vX.y * 7.0) - 0.5) * 2.0);' });
  const nodes = FX.beads(set, NC + 2 * NT, { split: false, rough: .45, glow: 1.9, minPx: .6, uniforms: uCables, head: HAZE + PARTED, move: 'float part = floor(iAux.y * 255.0 + 0.5); P = onPart(part, P);' }), core = FX.glow(set, 2, { light: 1.1, fall: 9, head: HAZE }); body.add(ties, nodes); set.group.add(core);
  {
    const g = ties.geometry, at = (k, w) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(4 * NL), 4); g.setAttribute(k, a); return a.array; }, iCa = at('iCa'), iCb = at('iCb'), iPr = at('iPr'), a = ties.at, n = nodes.at, w1 = byte('#ff9c43'), w2 = byte('#ffc98f'), code = c => c.i + (c.spin ? 100 : 0);
    const cen = {}, sum = {}, of = i => tieOf[2 * i] * 64 + tieOf[2 * i + 1], pair = (p, q) => { const x = C[p].gene20, y = C[q].gene20; return Math.min(x, y) * 32 + Math.max(x, y); };
    for (let i = 0; i < NT; i++) { const k = of(i), c = cen[k] = cen[k] || [0, 0, 0, 0, 0, 0, 0]; for (let q = 0; q < 6; q++) c[q] += tie[6 * i + q]; c[6]++; const m = pair(tieOf[2 * i], tieOf[2 * i + 1]); sum[m] = (sum[m] || 0) + 1; }
    // the first thread of each link, and the two broken ones, lead the list: once the threads have run together they are all that is drawn
    const lead = [], rest = [], had = {}; for (let i = 0; i < NT; i++) { const p = tieOf[2 * i], q = tieOf[2 * i + 1], m = pair(p, q); if (C[p].gene20 !== C[q].gene20 && !had[m]) { had[m] = 1; lead.push(i); } else rest.push(i); } const slot = []; lead.forEach((i, k) => { slot[i] = k; }); rest.forEach((i, k) => { slot[i] = lead.length + DASH + k; }); LINKS = lead.length + DASH;
    const put = (i, p, q, A, B, ca, cb, share, broken, col, lit) => { const ch = 255 * R(); for (let s = 0; s < SEG; s++) { const o = 4 * (i * SEG + s), w = .040; a.iA.set([...A, w], o); a.iB.set([...B, w], o); a.iCol.set([...col, lit], o); a.iAux.set([0, 255, ch, 0], o); iCa.set([...ca, s / SEG], o); iCb.set([...cb, (s + 1) / SEG], o); iPr.set([code(p), code(q), share, broken], o); } };
    for (let i = 0; i < NT; i++) {
      const p = C[tieOf[2 * i]], q = C[tieOf[2 * i + 1]], c = cen[of(i)], all = sum[pair(tieOf[2 * i], tieOf[2 * i + 1])], same = p.gene20 === q.gene20, small = p.gene20 > 12 || q.gene20 > 12, col = R() < .3 ? w2 : w1; put(slot[i], p, q, tie.subarray(6 * i, 6 * i + 3), tie.subarray(6 * i + 3, 6 * i + 6), c.slice(0, 3).map(v => v / c[6]), c.slice(3, 6).map(v => v / c[6]), same ? 0 : (small ? .7 : 2.2) / all, all, col, 255 * (.35 + .5 * R()));
      for (let e = 0; e < 2; e++) { const o = 4 * (NC + 2 * i + e); n.iPos.set(tie.subarray(6 * i + 3 * e, 6 * i + 3 * e + 3), o); n.iCol.set([...col, 130], o); n.iAux.set([255, code(e ? q : p), 0, 0], o); }
    }
    [['af1', 'F'], ['af2', 'B']].forEach(([h, m], j) => { const p = by[h], q = by[m], A = p.mid.toArray(), B = q.mid.toArray(); put(LINKS - DASH + j, p, q, A, B, A, B, 1.5, -1, w2, 255); });
    C.forEach((c, i) => { n.iPos.set(c.mid.toArray(), 4 * i); n.iAux.set([255, code(c), 0, 0], 4 * i); }); nodes.sent();
  }
  for (const m of [ties, ...ties.children]) m.frustumCulled = false;

  // ================================================================ how it moves ==
  const P0 = V(), P1 = V(), P2 = V(), P3 = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qx = new THREE.Quaternion(), YUP = V(0, 1, 0);
  const local = (o, x, y, z) => o.set((x - HOME[0]) / U, (y - HOME[1]) / U, (z - HOME[2]) / U).applyQuaternion(QSI);   // the set's place in the machine's own frame
  const HQ = Object.fromEntries([...'ABCDEF'].map(c => [c, M.head[c].map(p => ({ q: Qt(p), t: V(p[4], p[5], p[6]) }))])), RQ = M.ring.map(p => ({ q: Qt(p), t: V(p[4], p[5], p[6]) }));
  // when each sets out and arrives (of atp_build), where it waits (set units) and from which way it comes in (nm, the machine's frame)
  const WHEN = { N: [.12, .36], P: [.16, .40], Q: [.18, .42], R: [.21, .47], S: [.20, .45], T: [.21, .46], G: [.22, .46], I: [.32, .49], H: [.43, .60], K: [.34, .60], M: [.38, .62], L: [.42, .65], D: [.42, .68], B: [.46, .73], E: [.49, .74], F: [.53, .80], C: [.55, .79], A: [.58, .82], O: [.68, .90] };
  const WAIT = [[-.66, .38, .10], [-.52, .72, -.02], [-.68, -.04, .24], [-.70, -.42, .14], [.12, .68, -.25], [-.24, .76, -.2], [.40, .76, -.15], [.84, .16, .15], [.72, .58, .26], [.74, -.32, .30], [-.40, .16, .36], [-.52, -.30, .30], [.46, .04, .40]];
  C.forEach(c => {
    if (c.n) c.when = [.02 + .02 * ((c.n * 3) % 8), .22 + .022 * ((c.n * 3) % 8)]; else if (!c.help) c.when = WHEN[c.id];
    const p = HQ[c.id] ? HQ[c.id][0] : RQ[c.n - 1]; if (p) { c.restQ.copy(p.q); c.rest.copy(p.t); }
    c.home = c.mid.clone().applyQuaternion(c.restQ).add(c.rest); const r = V(c.home.x, 0, c.home.z), l = r.length() || 1; r.multiplyScalar(1 / l);
    c.from = c.n ? V(r.x * 1.5, 9, r.z * 1.5) : c.id === 'G' ? V(0, 13, 0) : c.id === 'H' ? V(c.home.x - 1.6, 0, c.home.z).normalize().multiplyScalar(8).setY(2) : c.spin ? V(r.x * 7, 3, r.z * 7) : c.id === 'F' ? V(3.4, 2.2, 10.5) : 'ABCDEF'.includes(c.id) ? V(r.x * 11, 2.2, r.z * 11) : c.id === 'O' ? V(4, 6, 5) : 'KLM'.includes(c.id) ? V(12, 2, 4) : V(9, 4.5, 6);
    if (c.k >= 0) { const h = M.hall[c.k], j = J.part(c.k); c.hall = { q: QSI.clone().multiply(Qt(h.q)), s: h.scale / U, p: local(V(), ...j), c: V(...h.c), out: local(V(), ...WAIT[c.k]) }; }
    // (those nobody names come out of the haze, high behind; growing as they near, as a thing far off does)
    else { const a = Math.atan2(c.home.z, c.home.x); c.hall = { q: QSI.clone().multiply(qx.setFromAxisAngle(V(R() - .5, R() - .5, R() - .5).normalize(), 2.4)), s: 1, p: V(c.home.x * 2.2 + 26 * Math.cos(a), 24 + 10 * R(), -38 - 10 * R()), c: c.mid.clone(), far: 1 }; c.hall.out = c.hall.p; }
    // ---- drawn apart: out from the axis and up, the ring's eight round the foot, the side stalk to its side
    c.apart = c.n ? V(r.x * 2.7, -2.4, r.z * 2.7) : { G: V(0, .4, 0), H: V(-2.6, -.3, -.6), I: V(2.0, -.4, 1.4), K: V(4.2, .2, -.6), L: V(6.4, 2.4, 2.8), M: V(6.6, -.6, 2.6), O: V(1.6, 5.2, 0), N: V(3.4, -2.8, 2.6), P: V(5.0, -1.8, 3.6), Q: V(6.4, 1.4, -1.0), R: V(5.4, -3.2, -.6), S: V(4.2, -5.2, -2.4), T: V(2.2, -6.4, -1.4) }[c.id] || (c.help ? V() : V(r.x * 4.8, .8 + ('ABC'.includes(c.id) ? .8 : -.4), r.z * 4.0));
  });
  const SHADE = { G: [.60, .84], H: [.60, .8], I: [.5, .78], N: [.34, .5], K: [.62, .92], L: [.62, .92], M: [.60, .9], O: [.84, .92] }; C.forEach(c => { c.shade = c.n ? [.18, .42] : SHADE[c.id] || ('PQRST'.includes(c.id) ? [.40, .62] : [.66, .86]); });   // (the light of the finished machine comes with the parts that shade it)
  C.forEach(c => { if (!c.n) return; const g = [.35, -1.87]; c.glu = V(RIDE, .12, 0); c.az = Math.atan2(-c.home.z, c.home.x); const p = V((GLU + .5) * Math.cos(c.az), .12, -(GLU + .5) * Math.sin(c.az)).sub(c.rest).applyQuaternion(c.restQ.clone().invert()); c.uGl.x = p.x; c.uGl.y = p.y; c.uGl.z = p.z; });
  const FRONT = V(0, 0, 1 / U).applyQuaternion(QSI), HELP = { af1: { with: 'F', at: V(2.0, .2, 4.2), by: V(1, -3, 8), go: V(10, 20, 20) }, af2: { with: 'B', at: V(-3.5, -1.5, 3.1), by: V(-3, -1, 0), go: V(-28, 8, 12) } };
  // a step of the ring: it waits a moment (each time a little longer or shorter), goes over in one sweep, a little too far, and settles
  const sweep = u => { const c = clamp((u - .44) / .56, 0, 1), s = Math.sin(Math.PI * c); return smooth(clamp(u / .66, 0, 1)) + .15 * s * s; };
  const step = x => { const n = Math.floor(x), s = x - n, j = .12 * Math.abs(Math.sin(n * 12.9898)); return n + sweep(clamp((s - j) / (1 - j), 0, 1)); };
  const third = x => { const n = Math.floor(x), s = x - n; return n + smooth(clamp((s - .56) / .4, 0, 1)); };
  const now = { ring: 0, top: 0, w: [0, 0, 0], live: 1 };
  // the head's three states and each beta's shape, from the turns made; the shaft's top goes with the head, its foot with the ring
  function run(T) {
    now.ring = step(8 * T) / 8; const h = third(3 * T), n = Math.floor(h + 1e-6), e = h - n; now.top = now.ring + .42 * (h / 3 - now.ring);
    now.w[0] = now.w[1] = now.w[2] = 0; now.w[((n % 3) + 3) % 3] = 1 - e; now.w[(((n + 1) % 3) + 3) % 3] = e; now.h = h;
  }
  const curveAt = (o, a, b, c, d, e) => { const u = 1 - e, x = u * u * u, y = 3 * u * u * e, z = 3 * u * e * e, w = e * e * e; return o.set(a.x * x + b.x * y + c.x * z + d.x * w, a.y * x + b.y * y + c.y * z + d.y * w, a.z * x + b.z * y + c.z * z + d.z * w); };
  function pose(c, S, t, b, net, sk) {
    // ---- at rest in the machine: of a head part between its three states; the ring and shaft turn in their shader
    let settled = c.help ? 0 : prog(b, c.when[0], c.when[1]); const w = now.w;
    if (HQ[c.id]) { const a = HQ[c.id]; let k = w[0] >= w[1] && w[0] >= w[2] ? 0 : w[1] >= w[2] ? 1 : 2; q1.copy(a[k].q); P3.copy(a[k].t).multiplyScalar(w[k]); let s = w[k]; for (let i = 1; i < 3; i++) { const m = (k + i) % 3; if (w[m] > 1e-4) { s += w[m]; q1.slerp(a[m].q, w[m] / s); P3.addScaledVector(a[m].t, w[m]); } } }
    else { q1.copy(c.restQ); P3.copy(c.rest); }
    const live = now.live * settled; if (!c.spin && live > 0) { const a = .0035 * live; P3.x += .05 * live * Math.sin(1.7 * t + c.i); P3.y += .04 * live * Math.sin(2.1 * t + 2 * c.i); qx.set(a * Math.sin(1.3 * t + c.i), a * Math.sin(1.1 * t + 3 * c.i), a * Math.sin(1.5 * t + 2 * c.i), 1).normalize(); q1.multiply(qx); }
    P3.add(P2.copy(c.mid).applyQuaternion(q1));   // (its middle's place)
    if (net > 0) P3.addScaledVector(c.apart, net);
    // ---- on the way there: out of the hall to where it waits, then round and in, straight along its own way in
    let q = q1, s = 1; const h = c.hall, parts = S.atp_parts;
    if (settled < 1) {
      const wait = h.far ? 1 : prog(b, 0, .13), e = settled; P0.copy(h.p).lerp(h.out, wait); if (c.id === 'H' || c.id === 'K') P0.addScaledVector(FRONT, -.26 * Math.sin(Math.PI * wait)); P0.y += (h.far ? 0 : .35 * wait * (1 - e)) * Math.sin(.9 * t + 2 * c.i);
      P1.copy(P0).lerp(c.home, .35); P1.addScaledVector(c.from, .5); P2.copy(c.home).add(c.from); curveAt(P0, P0, P1, P2, P3, e); P3.copy(P0);
      const tq = prog(e, .1, .86), sq = prog(e, 0, .62); q0.copy(h.q); if (wait > 0 && !h.far) { qx.setFromAxisAngle(YUP, .5 * wait * (1 - tq) * Math.sin(.35 * t + c.i)); q0.multiply(qx); } q0.slerp(q1, tq); q = q0; s = Math.exp(lerp(Math.log(h.s), 0, sq));
      if (h.far) s *= prog(e, 0, .30); else { s *= smooth(parts); if (S.atp_a !== undefined) s *= lerp(.965, 1, S.atp_a); }
    }
    if (c.help) {
      const H = HELP[c.id], m = by[H.with], on2 = prog(b, m.when[0] - .06, m.when[1] - .04), off = prog(b, .74, .97);
      if (on2 > 0) { P2.copy(m.now).add(H.at); P3.copy(h.p).lerp(h.out, prog(b, 0, .13)).addScaledVector(FRONT, .36 * Math.sin(Math.PI * prog(b, 0, .13))).lerp(P2, on2); P3.addScaledVector(H.by, Math.sin(Math.PI * on2)); P3.addScaledVector(H.go, off * off * 1.2); s = Math.exp(lerp(Math.log(h.s), 0, prog(on2, 0, .7))) * (1 - prog(off, .6, 1)); q = q0.copy(h.q).slerp(m.restQ, .6 * on2); }
      if (off >= 1) { s = 0; P3.copy(m.now).lerp(c.node, prog(sk, 0, .16)); }
    }
    if (sk > 0) P3.lerp(c.node, prog(sk, 0, .16));
    c.now.copy(P3); s *= 1 - .16 * net; if (sk > 0) s *= 1 - prog(sk, .003 * (c.i % 7), .13 + .004 * (c.i % 7));
    c.q.copy(q); c.s = s; P2.copy(c.mid).applyQuaternion(q).multiplyScalar(s); c.t.copy(P3).sub(P2);
    c.uQ.set(q.x, q.y, q.z, q.w); c.uP.set(c.t.x, c.t.y, c.t.z, s);
    if ('DEF'.includes(c.id)) { let o = 0, z = 0; for (let k = 0; k < 3; k++) { const v = M.shape[c.id][k]; if (v === 1) o += w[k]; else if (v === 2) z += w[k]; } c.uW.x = 1.18 * o; c.uW.y = z; } else if (!c.spin) { c.uW.x = w[1] * settled; c.uW.y = w[2] * settled; } else c.uW.x = c.id === 'G' ? .75 * settled : 0;   // (the open beta a little more open than measured, so that it is seen)
    const g = c.help ? 0 : prog(settled, .72, 1) * prog(b, c.shade[0], c.shade[1]) * (1 - .8 * net); c.uW.z = g; c.uW.w = 1 - .10 * net;
    const k = S.atp_colour, Q = QUIET[c.k] || STONE; for (let i = 0; i < 3; i++) P2.setComponent(i, lerp(Q[i], c.col[i], k)); c.uC.set(P2.x, P2.y, P2.z, 1);
  }
  // the molecules round the three sites: g the cycles a site has made; u how far into this one (0: it opens)
  const AXS = V(.48, .60, .64), seat = ['E', 'F', 'D'].map(c => { const s = M.sites[c]; return { at: V(s[3], s[4], s[5]), out: V(s[6], s[7], s[8]) }; });
  const setSmall = (j, i, p, s, spin) => { const k = ND + j * NA + i, a = uGp.value[k]; if (s < .01) { a.set(0, 0, 0, 0); return; } P2.copy(p).applyQuaternion(QS); a.set(P2.x, P2.y, P2.z, s); qx.setFromAxisAngle(AXS, spin); q0.copy(QS).multiply(qx); uGq.value[k].set(q0.x, q0.y, q0.z, q0.w); };
  // the way of a finished ATP: out of the open mouth, a moment before it, then off and up into the matrix
  const leaving = (o, s, u, w) => { const far = 3.0 * smooth(clamp(u / .15, 0, 1)) + 15 * Math.pow(clamp((u - .20) / .95, 0, 1), 1.35), b = clamp(u, 0, 1); o.copy(s.at).addScaledVector(s.out, far); o.y += .7 * far * .3 + 6 * b * b * w[0]; o.x += 5 * b * b * (w[1] - .5); return o; };
  function feed(T, fl, t) {
    const a = trail.at;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) {
      const g = T - k / 3, n = Math.floor(g) - 1 + j, u = g - n, s = seat[k], w = pr[(k * 11 + (((n % 17) + 17) % 17) * 3) % 34], i = 3 * k + j;
      // an ATP made in the cycle before: it leaves as the site opens (u 0), and is off into the matrix
      const on = u > -.45 && u < 1.12 ? 1 : 0; leaving(P0, s, Math.max(0, u), w); if (u > 0) { P0.y += .25 * Math.sin(1.3 * t + 9 * w[1]) * Math.min(1, u * 3); P0.z += .25 * Math.sin(1.1 * t + 7 * w[2]) * Math.min(1, u * 3); } setSmall(0, i, P0, 1.5 * on * fl * prog(u, -.45, -.3) * (1 - prog(u, .92, 1.12)), 1.3 * w[2] + 2.6 * u + .2 * t);
      // its way, a short bright line that goes after it
      if (u > 0 && u < 1) for (let q = 0; q < 7; q++) { const o = 4 * (2 * NW + NTR + 7 * k + q), len = .22 * smooth(clamp(u / .2, 0, 1)); leaving(P1, s, Math.max(0, u - len * (q + 1) / 7), w); leaving(P2, s, Math.max(0, u - len * q / 7), w); a.iA.set([P1.x, P1.y, P1.z, .11 * (1 - (q + 1) / 7)], o); a.iB.set([P2.x, P2.y, P2.z, .11 * (1 - q / 7)], o); a.iCol[o + 3] = 255 * fl * .55 * (1 - q / 7) * (1 - prog(u, .55, .95)); }
      // an ADP and its phosphate for this one: in from below while it is open, held as it shuts
      const e = 1 - prog(u, .10, .31), d = u > .02 && u < .62 ? 1 : 0; P1.copy(s.at).addScaledVector(s.out, 9 * e); P1.y -= 5.5 * e * e; P1.x += 2 * e * e * (w[2] - .5); setSmall(1, i, P1, 1.5 * d * fl * prog(u, .02, .10) * (1 - prog(u, .5, .56)), 2.2 * e + w[0]); P1.addScaledVector(s.out, .5 + 1.2 * e); P1.y += .35 + 1.9 * e; setSmall(2, i, P1, 1.5 * d * fl * prog(u, .04, .12) * (1 - prog(u, .5, .56)), 3 * e + w[1]);
    }
  }
  // protons: up a's lower channel on to a glutamate of the ring, round with it, out by the upper channel
  const AZ1 = Math.atan2(-1.87, .35), onRing = (o, n, r = RIDE) => { const a = AZ1 + (n - 1) * TAU / 8 + now.ring * TAU; return o.set(r * Math.cos(a), .12, -r * Math.sin(a)); }, mod8 = x => ((x % 8) + 8) % 8;
  function flow(T, fl, t) {
    const show = fl > .003; protons.visible = haloes.visible = trail.visible = show; for (const c of C) if (c.uGl) c.uGl.w = 0; if (!show) return;
    const A = protons.at, H = haloes.at, a = trail.at, n = Math.floor(8 * T + 1e-9), g = now.ring * 8 - n, e = clamp(g, 0, 1); let tr = 2 * NW;
    for (let i = 0; i < 2 * NW; i++) a.iCol[4 * i + 3] = 255 * fl * .16;
    for (let i = 0; i < NP; i++) {
      let r = .33, l = .9;
      if (i < FILE) {
        const v = i - QIN, copy = mod8(1 - (n - v - 1)) + 1, x = v + e;   // (v: the steps since it got on; this one got on in step n - v - 1)
        if (v < -1) along(FILE_IN, -v - e, P0); else if (v < 0) { along(FILE_IN, 1 - e, P0); onRing(P1, copy); P0.lerp(P1, smooth(clamp((g - .35) / .5, 0, 1))); } else if (v < 6) onRing(P0, copy); else if (v < 7) { onRing(P0, copy); along(FILE_OUT, Math.max(0, e - .5), P1); P0.lerp(P1, smooth(clamp((g - .5) / .45, 0, 1))); } else along(FILE_OUT, v - 6.5 + e, P0);
        r *= smooth(clamp((x + QIN) / 2, 0, 1)) * (1 - smooth(clamp((x - 5 - QOUT) / 2, 0, 1)));
        if (v < 0 || v > 5) { const o = 4 * tr++, back = .55, F = v < 0 ? FILE_IN : FILE_OUT, at = v < 0 ? -v - e : v - 6.5 + e; along(F, Math.max(0, v < 0 ? at + back : at - back), P1); a.iA.set([P1.x, P1.y, P1.z, .02], o); a.iB.set([P0.x, P0.y, P0.z, .13], o); a.iCol[o + 3] = v === 6 && g < .6 ? 0 : 255 * fl * .55 * r / .33; }
        if (v > -2 && v < 7) { const c = by[copy], k = v === -1 ? smooth(clamp((g - .5) / .4, 0, 1)) : v === 6 ? 1 - smooth(clamp((g - .5) / .3, 0, 1)) : 1; c.uGl.w = Math.max(c.uGl.w, .42 * fl * k); }
      } else { const w = pr[i % 34], w2 = pr[(i + 11) % 34]; P0.set(1.5 - 9 * (w[0] - .3), -7.4 - 5 * w[1], 2.5 + 6 * (w[2] - .45)); P0.x += .7 * Math.sin(.5 * t + 9 * w2[0]) + .15 * Math.sin(2.3 * t + 5 * w2[1]); P0.y += .7 * Math.sin(.43 * t + 9 * w2[1]) + .15 * Math.sin(2.7 * t + 5 * w2[2]); P0.z += .6 * Math.sin(.39 * t + 9 * w2[2]); r = .22; l = .3; }
      const o = 4 * i; A.iPos[o] = H.iPos[o] = P0.x; A.iPos[o + 1] = H.iPos[o + 1] = P0.y; A.iPos[o + 2] = H.iPos[o + 2] = P0.z; A.iPos[o + 3] = r * smooth(fl); H.iPos[o + 3] = r * 3.6; for (let q = 0; q < 3; q++) A.iCol[o + q] = H.iCol[o + q] = PCOL[q]; A.iCol[o + 3] = 255 * l; H.iCol[o + 3] = 255 * fl * l * l;
    }
    protons.sent(); haloes.sent(); trail.sent();
  }
  // the crowd: each turns and drifts by itself
  const DR = M.drift.map(() => [R(), R(), R()].map(x => x * TAU)); const drift = t => { for (let i = 0; i < ND; i++) { const d = M.drift[i], w = DR[i]; uGp.value[i].set(d[0] + 1.6 * Math.sin(.21 * t + w[0]), d[1] + 1.6 * Math.sin(.17 * t + w[1]), d[2] + 1.6 * Math.sin(.19 * t + w[2]), clamp(uTide.value * 2.2 - .9 - .3 * (i % 4) / 3, 0, 1)); qx.setFromAxisAngle(P2.set(Math.sin(w[0]), Math.cos(w[1]), Math.sin(w[2])).normalize(), .06 * t + w[1]); uGq.value[i].set(qx.x, qx.y, qx.z, qx.w); } };
  const CY = FX.lin('#5fe0ee').map(Math.sqrt), mark = V(), spot = (x, y, z) => { mark.set(x, y, z).applyQuaternion(QS).multiplyScalar(U * root.scale.x); return [mark.x + root.position.x, mark.y + root.position.y, mark.z + root.position.z]; };
  const anchors = { matrix: [0, .3, 0], head: () => spot(0, 14, 0), stalk: () => spot(0, 5, 1), ring: () => spot(-.4, .4, 2.4), helper: () => spot(by.af1.now.x, by.af1.now.y, by.af1.now.z), helper2: () => spot(by.af2.now.x, by.af2.now.y, by.af2.now.z), a: () => spot(3.6, .4, 2.6), membrane: () => spot(-10, -3, 2), knot: J.atp };
  for (let k = 0; k < 13; k++) anchors['part' + k] = J.part(k);
  const VIEW = { parts: [0, 4, 3.6, 0, 0, 0], complex: [-8, 6, 3.1, .02, .03, 0], running: [-14, 5, 2.7, 0, .03, 0], network: [-6, 7, 2.65, .0, .03, 0], top: [-10, 48, 2.8, 0, 0, 0], ring: [-12, 3, 1.3, .02, -.38, .1] };
  return Object.assign(set, {
    mood: { top: '#0b1518', low: '#1e1511', pool: '#2d4446', size: .70, up: .14 },
    params: { atp_parts: 1, atp_colour: 1, atp_build: 1, atp_turns: 0, atp_flow: 0, atp_net: 0, atp_shrink: 0 },
    update(S, t) {
      const b = clamp(S.atp_build, 0, 1), net = smooth(clamp(S.atp_net, 0, 1)), sk = clamp(S.atp_shrink, 0, 1), T = S.atp_turns, fl = S.atp_flow * (1 - net), go = prog(sk, .05, .97), size = Math.exp(lerp(0, Math.log(.042), go)) * lerp(1, .72, net) * lerp(1, .84, prog(sk, 0, .18));
      uT8.value = t; uSkin.uFine.value = Math.max(S.atp_colour, prog(b, 0, .1)); run(T);   // (uncoloured they are the hall's own, as the scene before leaves them; the atoms come out with the colours)
      now.live = prog(b, .85, 1) * (1 - net);
      // the knot: the whole of it shrinks about its own middle, and goes to its place in the map
      const hy = 7 * U; root.position.set(lerp(HOME[0], J.atp[0], go), lerp(HOME[1] + hy, J.atp[1], go) - hy * size, lerp(HOME[2], J.atp[2], go)); root.scale.setScalar(U * size); root.position.x += .02 * net * (1 - go);
      for (const c of C) if (!c.help) pose(c, S, t, b, net, sk); for (const k in HELP) pose(by[k], S, t, b, net, sk); { const g = still.geometry.drawRange, dark = b > 1e-4; g.start = by.af1.s + by.af2.s > 1e-4 ? 0 : HELPERS; g.count = (dark ? ALL[0] : HALL[0]) - g.start; rotor.geometry.drawRange.count = dark ? ALL[1] : HALL[1]; }
      // ---- the rotor: its lower end with the ring, its top with the head, and the shade that stands still round it
      const turn = Math.max(0, now.ring * 8), k8 = Math.floor(turn), e8 = turn - k8, L = rotor.u.uR8.value; for (let i = 0; i < 8; i++) L[i >> 2].setComponent(i & 3, 0); { const a = k8 % 8, c = (a + 1) % 8; L[a >> 2].setComponent(a & 3, 1 - e8); L[c >> 2].setComponent(c & 3, L[c >> 2].getComponent(c & 3) + e8); }
      uTwist.value.set(now.ring * TAU, now.top * TAU, 0, 0);
      const tide = clamp((b - .06) / .66, 0, 1) * (1 - prog(net, 0, .8)); uTide.value = tide; floorM.visible = beads.visible = tide > .002; still.visible = rotor.visible = S.atp_parts > .002 && sk < .18; drift(t);
      flow(T, fl, t); feed(T, fl, t);
      // ---- threads from residue to residue, wherever two parts touch in the measured machine
      ties.visible = nodes.visible = net > .002; if (net > .002) {
        const n = nodes.at, knit = prog(sk, .02, .16), dot = .13 * prog(net, .15, .8) * (1 - knit), cy = prog(sk, .26, .60), full = prog(sk, .03, .16); uKnit.value = knit; { const one = sk > .20; uCables.uDone.value = one ? 1 : 0; ties.geometry.instanceCount = (one ? LINKS : NT + DASH) * SEG; } uHelp.value = prog(sk, .08, .18);
        for (let i = NC; i < NC + 2 * NT; i++) n.iPos[4 * i + 3] = dot;
        for (let i = 0; i < NC; i++) { const c = C[i], small = c.gene20 > 12, l = lerp(small ? .30 : .16, .75, cy); n.iPos[4 * i + 3] = !c.first ? 0 : (small ? .42 : .86) * full * (1 + 1.1 * go) * (c.help ? uHelp.value : 1); for (let q = 0; q < 3; q++) n.iCol[4 * i + q] = 255 * lerp(Math.sqrt(c.col[q]) * (small ? .8 : 1), CY[q], cy); n.iCol[4 * i + 3] = 255 * l; } nodes.sent();
        ties.material.uniforms.uLine.value.y = lerp(.62, .72, knit) * prog(net, .1, .7);
      }
      core.visible = sk > .3; if (core.visible) { const c = core.at, l = prog(sk, .42, 1), y = root.position.y + hy * size; for (let i = 0; i < 2; i++) { const o = 4 * i; c.iPos[o] = root.position.x; c.iPos[o + 1] = y; c.iPos[o + 2] = root.position.z; c.iPos[o + 3] = i ? .04 : .08 + .19 * (1 - go); for (let q = 0; q < 3; q++) c.iCol[o + q] = 255 * CY[q]; c.iCol[o + 3] = 255 * l * (i ? .8 : .4); } core.sent(); }
    },
    anchors, labels: [], cam: Object.assign({ default: VIEW.complex }, VIEW),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['complex', T('atp.v.complex')], ['parts', T('atp.v.parts')], ['running', T('atp.v.running')], ['network', T('atp.v.network')]] }, { key: 'colour', label: T('ctl.colour'), options: [['parts', T('atp.c.parts')], ['plain', T('atp.c.plain')]] }],
    explore: c => ({ atp_parts: 1, atp_colour: c.colour === 'plain' ? 0 : 1, atp_build: c.view === 'parts' ? 0 : 1, atp_turns: c.view === 'running' ? c.t * .35 : 0, atp_flow: c.view === 'running' ? 1 : 0, atp_net: c.view === 'network' ? 1 : 0, atp_shrink: 0 }),
    api: () => ({ parts: 13, copies: C.map(c => [c.id, c.q.x, c.q.y, c.q.z, c.q.w, c.t.x, c.t.y, c.t.z, c.s, c.uW.w, c.uW.x, c.uW.y]) }),
  });
};
// what the load makes, a slice a step, before the set is asked for
{
  const arr = n => MODELS.arr('atp', n), geo = (n, l) => MODELS.geo('atp', n, l);
  // ---- the atoms: in one box of points (M.atlas) a picture of each part: at every point the way from the nearest outer atom's middle (rgb, of
  // .36 nm) and how near the seam to the next atom's ball is (a: 0 at it)
  const REACH = .36, atomsOf = function* () {
    const { pitch, size: [W, H, D], parts } = MODELS.meta('atp').atlas, n3 = W * H * D, r = Math.ceil(REACH / pitch), out = new Uint8Array(4 * n3); for (let i = 0; i < n3; i++) { out[4 * i] = out[4 * i + 1] = out[4 * i + 2] = 128; if (i % 400000 === 0) yield 0; } const one = new Float32Array(n3).fill(9); yield 0; const two = new Float32Array(n3).fill(9); yield 0;
    for (const g in parts) {
      const { axes: E, lo, at, n } = parts[g], S = arr('skin_' + g); let x = 0, y = 0, z = 0;
      for (let i = 0; i < S.length; i += 3) {
        x += S[i] / 100; y += S[i + 1] / 100; z += S[i + 2] / 100; const c = [0, 1, 2].map(k => (E[k][0] * x + E[k][1] * y + E[k][2] * z - lo[k]) / pitch + 1), a = c.map(v => Math.ceil(v - r - .5)), b = c.map(v => Math.floor(v + r - .5));
        for (let k = Math.max(0, a[2]); k <= Math.min(n[2] - 1, b[2]); k++) for (let j = Math.max(0, a[1]); j <= Math.min(n[1] - 1, b[1]); j++) for (let e = Math.max(0, a[0]); e <= Math.min(n[0] - 1, b[0]); e++) {
          const u = (e + .5 - c[0]) * pitch, v = (j + .5 - c[1]) * pitch, w = (k + .5 - c[2]) * pitch, d = Math.sqrt(u * u + v * v + w * w); if (d > REACH) continue; const o = at[0] + e + W * (at[1] + j + H * (at[2] + k)); if (d < one[o]) { two[o] = one[o]; one[o] = d; const q = 4 * o, s = 127 / REACH; out[q] = 128 + s * (E[0][0] * u + E[1][0] * v + E[2][0] * w); out[q + 1] = 128 + s * (E[0][1] * u + E[1][1] * v + E[2][1] * w); out[q + 2] = 128 + s * (E[0][2] * u + E[1][2] * v + E[2][2] * w); } else if (d < two[o]) two[o] = d;
        }
        if (i % 300 === 0) yield 0;
      }
    }
    for (let i = 0; i < one.length; i++) { out[4 * i + 3] = 255 * Math.min(1, (two[i] - one[i]) / .20); if (i % 200000 === 0) yield 0; }
    const t = new THREE.Data3DTexture(out, W, H, D); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.name = 'atp atoms'; return t;
  };
  // ---- the meshes put together, a copy of a part a step (nothing here needs the set itself)
  // the copies, in the file's order; gene: whose mesh; k: which of the thirteen stands for it in the hall (-1: none, it comes out of the haze)
  const parts = M => M.copies.map((id, i) => {
    const h = { A: 0, B: 0, C: 0, D: 1, E: 1, F: 1, af1: 2, af2: 3, G: 4, H: 5, I: 6, K: 7, O: 8, N: 9 }[id], n = +id, gene = h !== undefined ? M.hall[h].sym : n ? 'ATP5MC1' : { L: 'ATP5PF', M: 'ATP5PD', P: 'ATP5MJ', Q: 'MT-ATP8', R: 'ATP5MF', S: 'ATP5MG', T: 'ATP5ME' }[id];
    const k = { B: 0, F: 1, af1: 2, af2: 3, G: 4, H: 5, I: 6, K: 7, O: 8, N: 9, 1: 10, 2: 11, 3: 12 }[id];
    return { id, i, n, gene, k: k === undefined ? -1 : k, g: geo(gene), spin: !!n || 'GHI'.includes(id), help: h === 2 || h === 3 };
  });
  // in a mesh: the helpers, the named ones, those that wait in the haze
  const rank = c => (c.help ? 0 : c.k >= 0 ? 1 : 2); SETS.atp.order = (C, spin) => C.filter(c => c.spin === spin).sort((a, b) => rank(a) - rank(b) || a.i - b.i);
  // several meshes as one: places in one box, and beside them each part's number, its light in the machine, its place in the atoms' picture, and how it changes shape
  const BOX = [[-9, -6, -9], [18, 27, 18]];
  function* joined(list, spin) {
    const { pitch, size, parts: room } = MODELS.meta('atp').atlas; let nv = 0, ni = 0; for (const c of list) { nv += c.g.attributes.position.count; ni += c.g.index.count; }
    const g = new THREE.BufferGeometry(), P = new Uint16Array(3 * nv), N = new Int16Array(2 * nv), col = new Uint8Array(4 * nv), bake = new Uint8Array(4 * nv), part = new Uint8Array(4 * nv), tx = new Uint16Array(4 * nv), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni), m1 = spin ? null : new Int8Array(4 * nv), m2 = spin ? null : new Int8Array(4 * nv), rb = spin ? [0, 1, 2, 3].map(() => new Uint8Array(4 * nv)) : null; let v = 0, w = 0; yield 0;
    for (let at = 0; at < list.length; at++) { const c = list[at];
      const A = c.g.attributes, n = A.position.count, b = c.g.userData.box, s = [0, 1, 2].map(k => b[1][k] / BOX[1][k]), o = [0, 1, 2].map(k => (b[0][k] - BOX[0][k]) / BOX[1][k] * 65535), src = A.position.array, ix = c.g.index.array;
      for (let i = 0; i < 3 * n; i++) P[3 * v + i] = Math.round(src[i] * s[i % 3] + o[i % 3]); N.set(A.aN.array, 2 * v); col.set(A.aCol.array, 4 * v); bake.set(A.aBake.array, 4 * v); for (let i = 0; i < ix.length; i++) I[w + i] = ix[i] + v; yield 0;
      { const r = room[c.gene === 'ATP5MC2' || c.gene === 'ATP5MC3' ? 'ATP5MC1' : c.gene]; for (let i = 0; i < n; i++) { const x = b[0][0] + b[1][0] * src[3 * i] / 65535, y = b[0][1] + b[1][1] * src[3 * i + 1] / 65535, z = b[0][2] + b[1][2] * src[3 * i + 2] / 65535; for (let k = 0; k < 3; k++) { const E = r.axes[k]; tx[4 * (v + i) + k] = Math.round(((E[0] * x + E[1] * y + E[2] * z - r.lo[k]) / pitch + 1 + r.at[k]) / size[k] * 65535); } } yield 0; }
      if (spin) { const B = c.n ? [0, 1, 2, 3, 4, 5, 6, 7].map(k => arr('bake_c' + ((c.n - 1 + k) % 8 + 1))) : null, b8 = B ? null : arr('bake_' + c.gene); for (let i = 0; i < n; i++) { part[4 * (v + i) + 2] = at; for (let k = 0; k < 8; k++) for (let e = 0; e < 2; e++) rb[k >> 1][4 * (v + i) + 2 * (k & 1) + e] = B ? B[k][2 * i + e] : b8[16 * i + 2 * k + e]; } }
      else { const B = c.help ? null : arr('bake_' + c.id), mv = { ATP5F1B: 1, ATP5PB: 1, ATP5PF: 1, ATP5PD: 1, ATP5PO: 1 }[c.gene] ? arr('move_' + c.gene) : null; for (let i = 0; i < n; i++) { const e = 4 * (v + i); part[e] = B ? B[2 * i] : bake[e]; part[e + 1] = B ? B[2 * i + 1] : bake[e + 1]; part[e + 2] = at; if (mv) for (let k = 0; k < 3; k++) { m1[e + k] = mv[8 * i + k]; m2[e + k] = mv[8 * i + 4 + k]; } } }
      v += n; w += ix.length; yield 0;
    }
    const put = (k, a, n, u) => g.setAttribute(k, new THREE.BufferAttribute(a, n, u)); put('position', P, 3, true); put('aN', N, 2, true); put('aCol', col, 4, true); put('aBake', bake, 4, true); put('aPart', part, 4, false); put('aT', tx, 4, true); if (spin) rb.forEach((a, k) => put('aR' + k, a, 4, true)); else { put('aM1', m1, 4, true); put('aM2', m2, 4, true); }
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData = { box: BOX }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g;
  }
  const all = function* () { const M = MODELS.meta('atp'), o = { parts: parts(M) }; yield 0; o.still = yield* joined(SETS.atp.order(o.parts, false), false); o.rotor = yield* joined(SETS.atp.order(o.parts, true), true); const P = arr('beadP'); o.beads = { P, B: arr('beadB'), n: P.length / 3 }; return o; };
  const runner = make => { let job = null, out = null; return ms => { if (out) return out; job = job || make(); const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = job.next(); if (r.done) { out = r.value; job = null; return out; } } return null; }; };
  const atoms = runner(atomsOf), meshes = runner(all), whole = f => { let r; while (!(r = f(50))); return r; };
  SETS.atp.atoms = () => whole(atoms); SETS.atp.made = () => whole(meshes);
  SETS.atp.prep = ms => { const t = Math.max(4, ms || 8); return MODELS.prep('atp', ms) && !!atoms(t) && !!meshes(t); };
}
