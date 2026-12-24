// Human ATP synthase from its measured structure (PDB 8H9S and its other states; data/atp.bin, src/models/atp.mjs, src/notes/atp.md).
// The thirteen named proteins stand at join.part (atp_parts), take their roles' colours (atp_colour), assemble with the parts nobody
// names, while a finished membrane comes out of the haze and closes round their foot (atp_build), run (atp_turns, in turns: eight steps
// of the ring, three of the head; atp_flow: protons through a, which is cut open for it, ADP and ATP), go to clear dark shapes with a node
// of light in each and a link for each two that touch (atp_net), become those nodes, and go each to its own place in the map (atp_shrink).
// The machine is meshes: one draw for all that stands still, one for a and the 6.8PL (whole or cut open), one for the rotor; each part's
// place, size, change of shape and colour is a few uniforms. A lipid is a head of beads and two round strands; what stands and drifts
// round the machine is one mesh, the head's small molecules are beads.
SETS.atp = function (K) {
  const { THREE, prog, smooth, lerp, clamp } = K, set = K.newSet('atp'), D = FUTURE_DATA, J = D.join, TAU = 2 * Math.PI, M = MODELS.meta('atp'), f = FX.of(set), R = K.rng(13);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Qt = a => new THREE.Quaternion(a[0], a[1], a[2], a[3]), arr = n => MODELS.arr('atp', n), geo = (n, l) => MODELS.geo('atp', n, l), v4s = n => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 1)), byte = c => FX.lin(c).map(x => 255 * Math.sqrt(x));
  f.gain(1.68, .95, .62, 1.05); f.fog(3.25, .8);
  // ---- where the machine stands: U set units a nanometre, its ring's middle at HOME
  const U = .0565, HOME = [-.09, -.42, 0], QS = Qt(M.scene), QSI = QS.clone().invert(), root = new THREE.Group(), body = new THREE.Group(), scene = new THREE.Group(); set.group.add(root); root.add(body, scene); body.quaternion.copy(QS);
  const uT8 = { value: 0 }, uTide = { value: 1 }, uSkin = { uAtoms: { value: SETS.atp.atoms() }, uAtomN: { value: new THREE.Vector3(...M.atlas.size) }, uFine: { value: 1 }, uGhost: { value: 0 }, uRim: { value: new THREE.Vector4(.80, .30, -.52, 1.5) } };

  // the haze is measured from the machine, not from the eye: seen from further off (a phone's upright picture, a few steps back in a headset)
  // it lies behind the machine as it does from the story's own places, and never swallows it
  const HAZE = '#ifdef attribute\n#define fxFog(d) fxFog(max(0.0, (d) - max(0.0, length(fxEye()) - 3.7)))\n#endif\n';

  // ============================================================= the machine ==
  // soft atoms as they lie, light and shade baked; over them the nearest atom's middle, read from a picture in space (SETS.atp.atoms), turns
  // the surface into that atom's ball. A cool edge from the right rear, on the machine alone, holds it off what stands behind
  const HEAD = `${HAZE}flat varying vec4 vQt; varying vec3 vTx, vNl; flat varying vec3 vGc; uniform float uGhost;
vec3 turnBy(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec4 qMul(vec4 a, vec4 b) { return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
`, SKIN = `{ float px = length(fwidth(vTx * uAtomN)), w0 = (1.0 - smoothstep(1.6, 4.5, px)) * uFine * (1.0 - uGhost) * SHARE; vec4 b = vec4(0.5, 0.5, 0.5, 1.0); if (w0 > 0.0) b = textureLod(uAtoms, vTx, 0.0); vec3 nl = dot(vNl, vNl) > 1e-5 ? normalize(vNl) : vec3(0.0, 1.0, 0.0), d = b.xyz * 2.0 - 1.0; m.col = max(m.col, vec3(0.0)); m.open = clamp(m.open, 0.0, 1.0); m.sun = clamp(m.sun, 0.0, 1.0); m.thin = max(m.thin, 0.0);
    float l = length(d), w = smoothstep(0.12, 0.34, l) * w0; d = mix(nl, nl + (d / max(l, 1e-3) - nl) * mix(1.12, 1.45, smoothstep(0.12, 0.40, px)), w); float up = dot(normalize(d), nl); if (up < 0.05 && w > 0.0) d += nl * (0.05 - up); m.n = normalize(turnBy(vQt, d));
    float c = mix(1.0, mix(0.42, 1.0, b.a), w); m.open = mix(m.open, 0.13 + 0.87 * m.open, uFine) * c; m.sun *= mix(1.0, c, 0.6); m.col *= mix(1.0, 0.70 + 0.30 * b.a, w);
    float nv = dot(m.n, V); if (nv < 0.08 && uFine > 0.0) { m.n = normalize(m.n + V * (0.08 - nv)); nv = 0.08; } m.rough = mix(m.rough, mix(0.92, m.rough, smoothstep(0.12, 0.55, nv)), uFine); float e = 1.0 - nv; m.emi += (m.col * 0.75 + 0.03) * vec3(0.62, 0.82, 1.0) * (uFine * uRim.w * e * e * clamp(dot(m.n, uRim.xyz) * 1.3 - 0.1, 0.0, 1.0) * (0.25 + 0.75 * m.open));
    if (uGhost > 0.0) { float r = 1.0 - max(dot(nl, V), 0.0); r *= r; m.emi += (vGc * 0.55 + vec3(0.040, 0.062, 0.068)) * (uGhost * 0.62 * r * r / max(vOn, 0.05)); } }`;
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
  // which: 'still', 'rotor', 'gate' (a and the 6.8PL) or 'cut' (the same two cut open: uCut 0 to 1 sinks the cut in from the whole surface)
  const uCut = { value: 0 }, machine = which => {
    const spin = which === 'rotor', cut = which === 'cut', list = SETS.atp.order(C, which), n = list.length, g = made[which], u = { uQ: { value: v4s(n) }, uP: { value: v4s(n) }, uW: { value: v4s(n) }, uC: { value: v4s(n) }, uRoot: { value: new THREE.Vector4(M.scene[0], M.scene[1], M.scene[2], M.scene[3]) }, uTwist, uR8: { value: v4s(2) }, uCut }; if (spin) u.uGl = { value: v4s(n) };
    if (cut) { u.uQ.value = list.map(c => c.uQ); u.uP.value = list.map(c => c.uP); u.uW.value = list.map(c => c.uW); u.uC.value = list.map(c => c.uC); } else list.forEach((c, i) => { c.uQ = u.uQ.value[i]; c.uP = u.uP.value[i]; c.uW = u.uW.value[i]; c.uC = u.uC.value[i]; c.uGl = u.uGl && u.uGl.value[i]; if (c.uGl) c.uGl.w = 0; });
    // uQ, uP: a part's turn, place and size; uW: two changes of shape (of the shaft: how much lighter its one face is), how far it sits in the machine, its light; uC: its colour
    const head = `#define PARTS ${n}
#ifdef attribute
attribute vec4 aPart, aT${spin ? ', aR0, aR1, aR2, aR3' : cut ? ', aTo; attribute vec2 aWas' : ', aM1, aM2'}; uniform float uCut; uniform vec4 uQ[PARTS], uP[PARTS], uW[PARTS], uC[PARTS], uRoot, uTwist, uR8[2]${spin ? ', uGl[PARTS]' : ''};
${TWIST}
#endif
`, move = `int pi = int(aPart.z + 0.5); vec4 qp = uQ[pi], tp = uP[pi], wp = uW[pi]; tint.rgb = uC[pi].rgb * 2.0; vGc = uC[pi].rgb; on = tp.w > 1e-4 ? 1.0 : 0.0; vTx = aT.xyz;
${spin ? 'vec2 lit = uR8[0].x * aR0.xy + uR8[0].y * aR0.zw + uR8[0].z * aR1.xy + uR8[0].w * aR1.zw + uR8[1].x * aR2.xy + uR8[1].y * aR2.zw + uR8[1].z * aR3.xy + uR8[1].w * aR3.zw; tint.rgb *= mix(1.0, mix(0.66, 1.75, smoothstep(-0.5, 0.6, dot(normalize(p.xz + 1e-4), vec2(0.5, 0.866)))), wp.x);' : cut ? 'vFace = max(aTo.w, 0.0); { float k = smoothstep(0.0, 1.0, uCut), e = smoothstep(0.0, 0.25, uCut) * vFace; p += aTo.xyz * (4.5 * (1.0 - k)); n = normalize(mix(fxOct(aWas), n, vFace > 0.02 ? k : 1.0)); tint.rgb *= mix(vec3(1.0), vec3(1.34, 1.36, 1.30), e); } vec2 lit = mix(aPart.xy / 255.0, vBake.xy, smoothstep(0.0, 1.0, uCut)); vBake.xy = lit;' : `p += (aM1.xyz * wp.x + aM2.xyz * wp.y) * ${M.move.toFixed(3)}; vec2 lit = aPart.xy / 255.0;`}
vBake.xy = mix(vBake.xy, lit, wp.z); ${spin ? 'vec3 gd = p - uGl[pi].xyz; vGlow = uGl[pi].w * exp(-3.2 * dot(gd, gd));' : ''} vNl = n; p = tp.xyz + fxTurn(qp, p * tp.w); n = fxTurn(qp, n);
${spin ? 'vec4 qt = twistAt(p.y); p = fxTurn(qt, p); n = fxTurn(qt, n); qp = qMul(qt, qp);' : ''}
vQt = qMul(uRoot, qp); float litBy = wp.w;`;
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, wrap: .34, thin: .12, rough: .62, uniforms: Object.assign({}, uSkin, u), head: (spin ? 'varying float vGlow;\n' : cut ? 'varying float vFace;\n' : '') + HEAD + head, fhead: 'uniform highp sampler3D uAtoms; uniform vec3 uAtomN; uniform vec4 uRim; uniform float uFine;', move, last: 'vOn *= litBy * (1.0 - uGhost * (uAR > 0.5 ? 0.55 : 0.74)); vP -= vV / max(d, 1e-4) * (0.60 * smoothstep(0.45, 0.9, uGhost));', body: SKIN.replace('SHARE', cut ? '(1.0 - smoothstep(0.02, 0.5, vFace))' : '1.0') + (spin ? ' m.emi += vec3(1.0, 0.52, 0.18) * vGlow;' : '') })); e.frustumCulled = false; body.add(e); e.u = u; return e;
  };
  const still = machine('still'), rotor = machine('rotor'), gate = machine('gate'), opened = machine('cut'), IRON = [still, rotor, gate], size3 = f => C.reduce((n, c) => n + (f(c) ? c.g.index.count : 0), 0);   // (in the meshes: the helpers, then the named ones, then those that wait in the haze; what is not on show is not drawn)
  const HELPERS = size3(c => c.help), HALL = [size3(c => !c.spin && c.k >= 0 && c.id !== 'N'), size3(c => c.spin && c.k >= 0)], ALL = [still.geometry.index.count, rotor.geometry.index.count];

  // ============================================================ the membrane ==
  // It comes as a whole: finished, out of the haze far behind, on until its cut face stands at the ring's middle and it has closed round the
  // foot (uSlide: how far it still is from there, in nanometres); it goes the same way back. Lost in the haze at its edges
  const uSlide = { value: V() }, uHere = { value: 1 }, HAZED = `float hazed(vec3 p) { float l = length(vec3(p.x * (p.x < 0.0 ? 1.32 : 0.9), (p.y + 2.0) * 0.55, min(p.z, 0.0))); return uAR > 0.5 ? 1.0 - smoothstep(12.0, 25.0, l) : 1.0 - 0.42 * smoothstep(3.0, 16.0, -p.z) - 0.58 * smoothstep(18.0, 42.0, l); }
vec3 arrive() { return uAR > 0.5 ? 0.12 * uSlide : uSlide; }
vec3 sway(vec3 p) { return vec3(sin(p.y * 1.9 + p.z * 1.1 + uT8 * 2.2), sin(p.z * 0.9 + p.x * 0.7 + uT8 * 1.7), sin(p.x * 1.1 + p.y * 1.7 + uT8 * 1.9)); }
`;
  // (over a room there is no haze: there it comes as a whole out of the room itself, a short way, uHere; and ends lipid by lipid)
  const floorG = geo('membrane'), floorM = new THREE.Mesh(floorG, FX.solid(set, { geo: floorG, rough: .9, uniforms: { uSlide, uHere, uT8 }, head: HAZE + 'uniform vec3 uSlide; uniform float uHere, uT8; varying float vF;\n#ifdef attribute\n' + HAZED + '#endif\n', move: 'float dim = hazed(p); vF = 1.0; if (uAR > 0.5) { vF = dim - 0.62; dim = uHere; } p += arrive();', last: 'vOn = uAR > 0.5 ? uA * dim : vOn * dim;', body: 'if (vF < 0.0) discard;' })); floorM.frustumCulled = false; scene.add(floorM);
  const [LO, WIDE] = M.box, PAL = M.pal.map(byte), beadB = made.beads.B, beadP = made.beads.P, NB = made.beads.n, ND = M.around.length, NA = 9, SMALL = ['atp', 'adp', 'pi'], NG = 3 * NA, uGp = { value: v4s(NG) }, uGq = { value: v4s(NG) }, nSmall = SMALL.reduce((s, k) => s + NA * M.small[k].length, 0);
  // the tails: a strand is a ribbon that always shows its broad side, bent through six places, lit as the round thing it stands for and
  // knobbed as the carbons of a chain are
  const tails = (() => {
    const SEG = 8, P = [], I = []; for (let i = 0; i <= SEG; i++) P.push(-1, i / SEG, 0, 1, i / SEG, 0); for (let i = 0; i < SEG; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const T = arr('tailP'), L = arr('tailB'), n = L.length / 6, g = new THREE.InstancedBufferGeometry(), at = Array.from({ length: 6 }, () => new Uint16Array(4 * n)), col = new Uint8Array(4 * n), lit = new Uint8Array(4 * n);
    for (let i = 0; i < n; i++) { const c = PAL[L[4 * n + i]], v = .90 + .2 * R(); for (let k = 0; k < 6; k++) for (let e = 0; e < 3; e++) at[k][4 * i + e] = T[18 * i + 3 * k + e]; for (let e = 0; e < 3; e++) col[4 * i + e] = Math.min(255, c[e] * v); col[4 * i + 3] = L[5 * n + i]; for (let e = 0; e < 4; e++) lit[4 * i + e] = L[e * n + i]; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); at.forEach((a, k) => g.setAttribute('iT' + k, new THREE.InstancedBufferAttribute(a, 4, true))); g.setAttribute('iC', new THREE.InstancedBufferAttribute(col, 4, true)); g.setAttribute('iL', new THREE.InstancedBufferAttribute(lit, 4, true)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(V(), 1e4);
    const m = FX.solid(set, { geo: g, rough: .58, wrap: .30, side: THREE.DoubleSide, uniforms: { uSlide, uHere, uT8 }, head: `${HAZE}varying vec3 vSide, vFwd, vLong; varying vec2 vUS;\n#ifdef attribute\nattribute vec4 iT0, iT1, iT2, iT3, iT4, iT5, iC, iL; uniform vec3 uSlide; uniform float uHere, uT8;\n${HAZED}#endif\n`,
      move: `float rr; { vec3 T[6]; T[0] = iT0.xyz; T[1] = iT1.xyz; T[2] = iT2.xyz; T[3] = iT3.xyz; T[4] = iT4.xyz; T[5] = iT5.xyz; float v = position.y, x5 = v * 5.0; int i = int(min(floor(x5), 4.0)); float e = x5 - float(i); vec3 a = T[max(i - 1, 0)], b = T[i], c = T[i + 1], d = T[min(i + 2, 5)], c1 = c - a, c2 = a - 2.0 * b + c, c3 = 3.0 * b - a - 3.0 * c + d;
  p = ((a + 4.0 * b + c) / 6.0 + e * (0.5 * c1 + e * (0.5 * c2 + e * c3 / 6.0))) * ${WIDE.toFixed(1)} + vec3(${LO.map(v => v.toFixed(1)).join(', ')}); n = normalize(c1 + e * (2.0 * c2 + e * c3)); rr = 0.176; }
  float dim = hazed(p), v = position.y;
  p += sway(p) * 0.05 + (0.075 * v * v) * vec3(sin(uT8 * 1.3 + iC.a * 41.0 + 3.0 * v), 0.0, cos(uT8 * 1.1 + iC.a * 67.0 + 2.0 * v)); vUS = vec2(position.x, v); tint.rgb = iC.rgb * iC.rgb; vBake.xy = vec2(v < 0.5 ? mix(iL.x, iL.y, v * 2.0) : mix(iL.y, iL.z, v * 2.0 - 1.0), iL.w * (1.0 - 0.35 * v));
  if (uAR > 0.5) { rr *= smoothstep(0.10 + 0.35 * iC.a, 0.45 + 0.35 * iC.a, dim); dim = uHere; } p += arrive();`,
      last: `{ vec3 F = normalize(eye - vP); vSide = cross(vN, F); vSide /= max(length(vSide), 0.05); vFwd = normalize(F - vN * dot(F, vN)); vLong = vN; vP += vSide * (position.x * rr * length(W[0].xyz)); vOn = uAR > 0.5 ? uA * dim : vOn * dim; }`,
      body: 'float u1 = clamp(vUS.x, -1.0, 1.0), cap = max(0.0, (vUS.y - 0.90) * 10.0), k = vUS.y * 46.0 + 1.57 * u1, w = 1.0 - smoothstep(0.5, 2.0, fwidth(k)); if (u1 * u1 + cap * cap > 1.0) discard; m.n = normalize(vSide * u1 + vFwd * sqrt(max(1.0 - u1 * u1 - cap * cap, 0.14)) + vLong * (cap + 0.26 * w * sin(k)));' });
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; scene.add(e); return e;
  })();
  // the heads, and ATP, ADP and phosphate atom by atom (kinds from 8 on: groups that move as one)
  const uTone = { value: .92 }, beads = FX.beads(set, NB + nSmall, { split: false, rough: .60, wrap: .26, minPx: .5, uniforms: { uSlide, uHere, uT8, uGp, uGq, uTone },
    head: `${HAZE}varying vec2 vLs; flat varying vec4 vA0, vA1, vA2, vA3; flat varying float vMany;\n#ifdef attribute\nuniform vec3 uSlide; uniform float uHere, uT8, uTone; uniform vec4 uGp[${NG}], uGq[${NG}];\n${HAZED}#endif\n`,
    move: `int kind = int(iAux.z * 255.0 + 0.5); float ch = iAux.w, dim = 1.0; vLs = iAux.xy;
  if (kind < 8) { dim = hazed(P); P += sway(P) * 0.05; col *= uTone; if (uAR > 0.5) { r *= smoothstep(0.10 + 0.35 * ch, 0.45 + 0.35 * ch, dim); dim = uHere; } P += arrive(); }
  vMany = kind == 0 ? 1.0 : 0.0;
  if (kind >= 8) { vec4 gp = uGp[kind - 8]; P = gp.xyz + fxTurn(uGq[kind - 8], P * gp.w); r *= gp.w; } on = r > 0.004 ? 1.0 : 0.0;`,
    last: `vOn = uAR > 0.5 ? uA * dim : vOn * dim; if (vMany > 0.5) {   // a head: four balls round its middle, laid out by its own chance number, in the eye's own directions
    vec3 h = vec3(ch * 6.2832, ch * 113.1, ch * 71.0); mat3 E3 = transpose(mat3(X, Y, F)) * mat3(normalize(W[0].xyz), normalize(W[1].xyz), normalize(W[2].xyz)); 
    vA0 = vec4(E3 * vec3(0.40 * cos(h.x), 0.22, 0.40 * sin(h.x)), 0.56); vA1 = vec4(E3 * vec3(0.42 * cos(h.x + 2.3), 0.10, 0.42 * sin(h.x + 2.3)), 0.52); vA2 = vec4(E3 * vec3(0.40 * cos(h.x + 4.2), -0.06, 0.40 * sin(h.x + 4.2)), 0.54); vA3 = vec4(E3 * vec3(0.12 * cos(h.y), 0.34 * sin(h.z), 0.12 * sin(h.y)), 0.50); }`,
    fhead: 'float inBall(vec4 b, vec2 q, inout float z, inout vec3 n) { vec2 d = q - b.xy; float s = b.w * b.w - dot(d, d); if (s <= 0.0) return 0.0; float k = sqrt(s); if (b.z + k <= z) return 0.0; z = b.z + k; n = vec3(d, k) / b.w; return 1.0; }\n',
    body: `m.open = 0.24 + 0.76 * vLs.x; m.sun = vLs.y;
    if (vMany > 0.5) {
      float top = -9.0; vec3 nq = vec3(0.0, 0.0, 1.0); inBall(vA0, vQ, top, nq); inBall(vA1, vQ, top, nq); inBall(vA2, vQ, top, nq); float ph = inBall(vA3, vQ, top, nq);
      vec4 e = vec4(vA0.w - length(vQ - vA0.xy), vA1.w - length(vQ - vA1.xy), vA2.w - length(vQ - vA2.xy), vA3.w - length(vQ - vA3.xy)); a = min(a, clamp(max(max(e.x, e.y), max(e.z, e.w)) * vPxr + 0.5, 0.0, 1.0)); if (a < 0.02) discard;
      vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), vF) + vec3(1e-5, 0.0, 0.0)), Y = cross(vF, X); float far = 1.0 - smoothstep(2.0, 5.0, vPxr); m.n = normalize(X * nq.x + Y * nq.y + vF * (nq.z + 0.1 + far)); m.col *= mix(vec3(1.0), vec3(1.16, 0.78, 0.56), ph * 0.8 * (1.0 - far)); m.open *= mix(0.42 + 0.72 * clamp(top, 0.0, 0.8), 0.8, far); }
    m.col *= 0.74 + 0.26 * smoothstep(0.1, 0.8, vLs.x); m.emi += m.col * vec3(0.075, 0.095, 0.095) * m.open;` }); beads.frustumCulled = false; scene.add(beads);
  {
    const A = beads.at; let i = 0; const add = (x, y, z, r, c, lit, open, sun, kind, ch) => { A.iPos.set([x, y, z, r], 4 * i); A.iCol.set([c[0], c[1], c[2], lit], 4 * i); A.iAux.set([open, sun, kind, ch], 4 * i); i++; };
    for (let k = 0; k < NB; k++) add(LO[0] + WIDE * beadP[3 * k] / 65535, LO[1] + WIDE * beadP[3 * k + 1] / 65535, LO[2] + WIDE * beadP[3 * k + 2] / 65535, beadB[k] / 255, PAL[beadB[NB + k]], 0, beadB[2 * NB + k], beadB[3 * NB + k], beadB[NB + k] < 5 ? 0 : 1, beadB[4 * NB + k]);
    const EL = ['#cbbd9d', '#6f8fbd', '#c4553f', '#f0a63e'].map(byte), ER = [.17, .165, .16, .21]; SMALL.forEach((k, j) => { for (let n = 0; n < NA; n++) for (const [x, y, z, e] of M.small[k]) add(x, y, z, ER[e], EL[e], e === 3 ? 60 : 0, 240, 235, 8 + j * NA + n, 0); });
    beads.geometry.instanceCount = i; beads.sent();
  }
  // ---- what is round it, as measured: the machine's other half, the rows of its like, complexes I, III and IV, and what drifts in the
  // matrix and under the sheet. One mesh, each thing about its own middle (aKind.x: whose), dim, and deep in the haze
  const uNp = { value: M.around.map(e => new THREE.Vector4(e[0], e[1], e[2], 1)) }, uNq = { value: v4s(ND) }, uNl = { value: M.around.map(e => e[3]) }, aroundG = geo('around'), around = new THREE.Mesh(aroundG, FX.solid(set, { geo: aroundG, rough: .74, wrap: .34, uniforms: { uNp, uNq, uNl, uHere },
    head: `${HAZE}varying vec3 vAt; flat varying vec4 vNq; vec3 inTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }\n#ifdef attribute\nattribute vec4 aKind; uniform vec4 uNp[${ND}], uNq[${ND}]; uniform float uNl[${ND}], uHere;\n#endif\n`,
    move: 'int ki = int(aKind.x + 0.5); vec4 np = uNp[ki]; on = np.w > 0.01 && (uAR < 0.5 || ki == 0) ? 1.0 : 0.0; vAt = p + vec3(np.w); vNq = uNq[ki]; p = np.xyz + inTurn(uNq[ki], p * np.w); n = inTurn(uNq[ki], n);', last: 'if (uAR > 0.5) vOn = uA * 0.62 * uHere; else vOn *= uNl[ki] * (1.0 - 0.55 * smoothstep(0.0, 6.0, -3.5 - 0.02 * p.x * p.x - p.y));',
    body: `{ vec3 q = vAt * 5.6 + 1.5 * sin(vAt.zxy * 2.3 + 0.7), g = cos(q) * sin(q.yzx) - sin(q.zxy) * sin(q); float w = 1.0 - smoothstep(0.5, 2.2, length(fwidth(q))), h = dot(sin(q) * sin(q.yzx), vec3(0.4)); m.n = normalize(m.n - inTurn(vNq, g) * (0.32 * w)); m.open *= 1.0 + 0.14 * w * (h - 0.2); }` })); around.frustumCulled = false; scene.add(around);
  // on the page, where one can turn the scene right round, what stands behind the machine draws in while it would stand before it. Never in a headset
  let back = 1; { const eye = V(); around.onBeforeRender = (r, s, cam) => { if (r.xr.isPresenting) { back = 1; return; } eye.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(f.uSI.value); back = 1 - prog(-eye.z / (Math.hypot(eye.x, eye.z) + .001), .15, .55); }; }
  // ---- the water: the finest specks, seen as light: thick in some places, nearly none in others, most of them deep
  const NS = 420, motes = FX.glow(set, NS, { light: .30, fall: 3.2, order: 59, uniforms: { uT8, uHere }, head: `${HAZE}\n#ifdef attribute\nuniform float uT8, uHere;\n#endif\n`, move: 'float ch = fract(P.x * 7.13 + P.z * 3.7), a = ch * 6.2832, b = ch * 113.0; P += 0.9 * vec3(sin(uT8 * 0.23 + a), sin(uT8 * 0.19 + b), sin(uT8 * 0.17 + a + b)); light *= uHere * (uAR > 0.5 ? 0.0 : 1.0);' }); scene.add(motes);
  {
    const A = motes.at, tone = ['#b9c4bd', '#a9b9bd', '#c4b79c'].map(byte), heart = Array.from({ length: 9 }, () => [-30 + 74 * R(), -14 + 52 * R(), -44 + 40 * R(), 2 + 9 * R() * R()]);
    for (let k = 0; k < NS; k++) { let x, y, z; do { const lone = R() < .22, h = heart[Math.floor(9 * R() * R())], g = () => (R() + R() + R() + R() - 2) * h[3] * 1.6; x = lone ? -40 + 90 * R() : h[0] + g(); y = lone ? -18 + 60 * R() : h[1] + g(); z = lone ? -46 + 48 * R() : h[2] + g(); } while ((Math.hypot(x + 1, z) < 8 && y > -6 && y < 21) || z > 5 || Math.abs(y + 2 + .02 * x * x) < 4); const c = tone[Math.floor(3 * R())], q = R(); A.iPos.set([x, y, z, .07 + .10 * q * q * q + (R() < .06 ? .25 : 0)], 4 * k); A.iCol.set([c[0], c[1], c[2], 50 + 150 * R() * R()], 4 * k); }
    motes.sent();
  }

  // ============================================================= the protons ==
  // From all over the space below one after the other finds a's lower half way, which is open to you while the machine runs; on it goes to a
  // glutamate of the ring, seven eighths of a turn round with it, and out by a's upper half way into the matrix, where it is lost. At every
  // step of the ring each moves up by one. The two half ways are the roomiest found between the atoms (models/atp.mjs). Many
  // wait below, few drift above: that is what drives them
  const GLU = 1.87, RIDE = 2.46, IN = M.ways.mid + .36, OUT = M.ways.mid - .42, cr = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), e = t * n - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * e + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * e * e + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * e * e * e)); };
  const evenly = (P, gap) => { const L = [], o = []; let was = null, s = 0; for (let i = 0; i <= 400; i++) { const p = cr(P, i / 400); if (was) s += Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); L.push([s, p]); was = p; } for (let q = 0, i = 0; q <= s; q += gap) { while (i < 400 && L[i][0] < q) i++; o.push(L[i][1]); } return o; };
  const STEP = 1.25, WAY_IN = evenly(M.ways.in, STEP / 12), WAY_OUT = evenly(M.ways.out, STEP / 12), pr = Array.from({ length: 34 }, () => [R(), R(), R()]), ends = (F, i) => new THREE.Vector3(...F[i]), MOUTH = [ends(WAY_IN, WAY_IN.length - 1), ends(WAY_OUT, WAY_OUT.length - 1)], SLOTS = [WAY_IN, WAY_OUT].map(F => (F.length - 1) / 12), FREE = 4.5;
  // a place on a half way, slot steps from the ring's glutamate; past the mouth, over FREE more steps, its own bent way through the water to where it came from (below) or goes to (above)
  const along = (up, slot, w, o) => {
    const F = up ? WAY_OUT : WAY_IN, x = Math.max(0, slot) * 12, m = MOUTH[up];
    if (x < F.length - 1.001) { const i = Math.floor(x), e = x - i, a = F[i], b = F[i + 1]; return o.set(a[0] + e * (b[0] - a[0]), a[1] + e * (b[1] - a[1]), a[2] + e * (b[2] - a[2])); }
    const u = Math.min(1, (slot - SLOTS[up]) / FREE), v = 1 - u, A = 2 * u * v, B = u * u, k = up ? 1 : -1; return o.set(m.x * v * v + (m.x + .4) * A + (up ? 2.4 + 9 * w[0] : -5.5 + 13 * w[0]) * B, m.y * v * v + (m.y + 2.2 * k) * A + (up ? 5.2 + 2.2 * w[1] : -6.8 - 3.2 * w[1]) * B, m.z * v * v + (m.z + 1.4) * A + (up ? 3.2 + 6 * w[2] : 2.0 + 5 * w[2]) * B);
  };
  const QIN = Math.ceil(SLOTS[0] + FREE), QOUT = Math.ceil(SLOTS[1] + FREE), FILE = QIN + 7 + QOUT, BELOW = 84, ABOVE = 7, NP = FILE + BELOW + ABOVE, protons = FX.beads(set, NP, { split: false, rough: .35, glow: 1.2, minPx: 1.3, head: HAZE }), haloes = FX.glow(set, NP, { light: .30, fall: 9, order: 63, head: HAZE }), PCOL = byte('#ffa347'); body.add(protons, haloes);
  const LOOSE = Array.from({ length: BELOW + ABOVE }, (e, i) => { const up = i >= BELOW, a = R(), b = R(), c = R(); return up ? [-6 + 16 * a, 5.0 + 3 * b, 3 + 5 * c] : [-9 + 20 * a * (.6 + .4 * c), -4.6 - 6.5 * b * b - .10 * Math.abs(-9 + 20 * a - 2), 7 * c - 1.5]; });

  // ============================================================== the network ==
  // A node for a part, in its middle; a link for each two parts that touch in the measured machine (two residues within half a nanometre of
  // each other), the wider the more they touch. As it closes (atp_shrink) copies of one protein come to one node, and each node goes to its
  // protein's own place in the map; those that stand elsewhere in it, or not in it at all, end in the node of a partner. The two helpers
  // come back with a broken link: that contact is known from other experiments, and is not in this structure
  const PAIRS = [...M.touch.map(([k, n]) => [C.indexOf(by[k[0]]), C.indexOf(by[k[1]]), n]), [C.indexOf(by.af1), C.indexOf(by.F), 0], [C.indexOf(by.af2), C.indexOf(by.B), 0]].filter(p => p[0] >= 0 && p[1] >= 0), NL = PAIRS.length, uKnit = { value: 0 };
  const SPOT = (() => { const at = s => { const i = D.net.ix.has(s) ? D.net.ix.get(s) : D.net.ix.has(s.replace('MT-', '')) ? D.net.ix.get(s.replace('MT-', '')) : -1, Q = D.place.p, p = i < 0 ? null : [Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]]; return p && Math.hypot(p[0] - J.atp[0], p[1] - J.atp[1], p[2] - J.atp[2]) < .13 ? p : null; }, WITH = { ATP5F1A: 'ATP5F1B', ATP5F1C: 'ATP5F1E', ATP5MC2: 'ATP5MC1', ATP5MC3: 'ATP5MC1', ATPAF2: 'ATP5F1B', ATP5MJ: 'MT-ATP6' }; return g => { const own = at(g); return { own: !!own, p: V(...(own || at(WITH[g]) || J.atp)) }; }; })();
  C.forEach(c => { const g = c.n ? 'ATP5MC1' : c.help ? (c.id === 'af1' ? 'ATPAF1' : 'ATPAF2') : c.gene, m = M.middle[g]; c.cen = V(...m); c.spot = SPOT(g); c.nod = V(); c.dot = V(); c.big = (.30 + .30 * Math.cbrt(c.g.index.count / 15300)) * (c.k >= 0 || c.n || 'ABCDEF'.includes(c.id) ? 1 : .8); });
  const uBias = { value: 0 }, ties = FX.links(set, NL, { minPx: .9, maxPx: 7, light: .80, hot: .10, pulse: [.32, 1, 26, .7], order: 60, uniforms: { uBias, uKnit }, head: HAZE + 'varying float vBroken;\nuniform float uBias, uKnit;\n', move: 'vBroken = iAux.w; if (uAR > 0.5) light *= 1.7;', last: 'P += E / max(d, 1e-4) * uBias;', body: 'if (uAR > 0.5) c = min(c, vec3(1.0)) * vec3(0.60, 0.24, 0.06); if (vBroken > 0.5) c *= smoothstep(0.30, 0.42, abs(fract(vX.y * 6.0) - 0.5) * 2.0);' });
  const nodes = FX.beads(set, NC, { split: false, rough: .42, glow: 1.0, minPx: .6, uniforms: { uBias }, head: HAZE + 'uniform float uBias;\n', last: 'P += F * uBias;' }), auras = FX.glow(set, NC + 1, { light: .27, fall: 7, order: 58, uniforms: { uBias }, head: HAZE + '#ifdef attribute\nuniform float uBias;\n#endif\n', move: 'P += normalize(fxEye() - P) * uBias;' }); set.group.add(ties, nodes, auras);
  { const a = ties.at, w = [byte('#ff9c43'), byte('#ffc98f')]; PAIRS.forEach(([p, q, n], i) => { a.iCol.set([...w[i % 3 ? 0 : 1], 255], 4 * i); a.iAux.set([0, 255, 255 * R(), n ? 0 : 255], 4 * i); }); }
  Object.defineProperty(ties.material, 'blendDst', { configurable: true, enumerable: true, get: () => (FX.u.uAR.value > .5 ? THREE.OneMinusSrcAlphaFactor : FX.u.uFin.value > .5 ? THREE.OneMinusSrcColorFactor : THREE.OneFactor), set() {} });   // (over a room a link covers what is behind it)
  for (const m of [ties, ...ties.children, nodes, auras]) m.frustumCulled = false;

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
  const APART = .34, FRONT = V(0, 0, 1 / U).applyQuaternion(QSI), HELP = { af1: { with: 'F', at: V(2.0, .2, 4.2), by: V(1, -3, 8), go: V(10, 20, 20), back: V(3.2, 2.4, 5.4) }, af2: { with: 'B', at: V(-3.5, -1.5, 3.1), by: V(-3, -1, 0), go: V(-28, 8, 12), back: V(-5.0, 2.0, 2.0) } };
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
    if (net > 0) P3.addScaledVector(c.apart, APART * net);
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
      if (off >= 1) { s = 0; P3.copy(m.now).add(H.back); }
    }
    c.now.copy(P3); if (sk > 0 && s > 0) { P0.copy(c.cen).sub(c.mid).applyQuaternion(q).multiplyScalar(s); P3.add(P0); const k = 1 - prog(sk, .004 * (c.i % 9), .135 + .004 * (c.i % 9)); s *= k; P3.sub(P0.multiplyScalar(k)); }   // (each draws in to its own node)
    c.q.copy(q); c.s = s; P2.copy(c.mid).applyQuaternion(q).multiplyScalar(s); c.t.copy(P3).sub(P2);
    c.uQ.set(q.x, q.y, q.z, q.w); c.uP.set(c.t.x, c.t.y, c.t.z, s);
    if ('DEF'.includes(c.id)) { let o = 0, z = 0; for (let k = 0; k < 3; k++) { const v = M.shape[c.id][k]; if (v === 1) o += w[k]; else if (v === 2) z += w[k]; } c.uW.x = 1.18 * o; c.uW.y = z; } else if (!c.spin) { c.uW.x = w[1] * settled; c.uW.y = w[2] * settled; } else c.uW.x = c.id === 'G' ? .75 * settled : 0;   // (the open beta a little more open than measured, so that it is seen)
    const g = c.help ? 0 : prog(settled, .72, 1) * prog(b, c.shade[0], c.shade[1]) * (1 - .8 * net); c.uW.z = g; c.uW.w = 1;
    // its node: in its middle, and turned with the rotor as its shader turns it
    c.nod.copy(c.cen).sub(c.mid).applyQuaternion(q).multiplyScalar(s).add(P3); if (c.spin) { const e = lerp(now.ring, now.top, smooth(clamp((c.nod.y - 3.4) / 9.1, 0, 1))) * TAU, x = c.nod.x, z = c.nod.z, a = Math.cos(e), d = Math.sin(e); c.nod.x = a * x + d * z; c.nod.z = a * z - d * x; }
    const k = S.atp_colour, Q = QUIET[c.k] || STONE; for (let i = 0; i < 3; i++) P2.setComponent(i, lerp(Q[i], c.col[i], k)); c.uC.set(P2.x, P2.y, P2.z, 1);
  }
  // the molecules round the three sites: g the cycles a site has made; u how far into this one (0: it opens)
  const AXS = V(.48, .60, .64), seat = ['E', 'F', 'D'].map(c => { const s = M.sites[c]; return { at: V(s[3], s[4], s[5]), out: V(s[6], s[7], s[8]) }; });
  const setSmall = (j, i, p, s, spin) => { const k = j * NA + i, a = uGp.value[k]; if (s < .01) { a.set(0, 0, 0, 0); return; } P2.copy(p).applyQuaternion(QS); a.set(P2.x, P2.y, P2.z, s); qx.setFromAxisAngle(AXS, spin); q0.copy(QS).multiply(qx); uGq.value[k].set(q0.x, q0.y, q0.z, q0.w); };
  // the way of a finished ATP: out of the open mouth, a moment before it, then off and up into the matrix
  const leaving = (o, s, u, w) => { const far = 3.0 * smooth(clamp(u / .15, 0, 1)) + 15 * Math.pow(clamp((u - .20) / .95, 0, 1), 1.35), b = clamp(u, 0, 1); o.copy(s.at).addScaledVector(s.out, far); o.y += .7 * far * .3 + 6 * b * b * w[0]; o.x += 5 * b * b * (w[1] - .5); return o; };
  function feed(T, fl, t) {
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) {
      const g = T - k / 3, n = Math.floor(g) - 1 + j, u = g - n, s = seat[k], w = pr[(k * 11 + (((n % 17) + 17) % 17) * 3) % 34], i = 3 * k + j;
      // an ATP made in the cycle before: it leaves as the site opens (u 0), and is off into the matrix
      const on = u > -.45 && u < 1.12 ? 1 : 0; leaving(P0, s, Math.max(0, u), w); if (u > 0) { P0.y += .25 * Math.sin(1.3 * t + 9 * w[1]) * Math.min(1, u * 3); P0.z += .25 * Math.sin(1.1 * t + 7 * w[2]) * Math.min(1, u * 3); } setSmall(0, i, P0, 1.5 * on * fl * prog(u, -.45, -.3) * (1 - prog(u, .92, 1.12)), 1.3 * w[2] + 2.6 * u + .2 * t);
      // an ADP and its phosphate for this one: in from below while it is open, held as it shuts
      const e = 1 - prog(u, .10, .31), d = u > .02 && u < .62 ? 1 : 0; P1.copy(s.at).addScaledVector(s.out, 9 * e); P1.y -= 5.5 * e * e; P1.x += 2 * e * e * (w[2] - .5); setSmall(1, i, P1, 1.5 * d * fl * prog(u, .02, .10) * (1 - prog(u, .5, .56)), 2.2 * e + w[0]); P1.addScaledVector(s.out, .5 + 1.2 * e); P1.y += .35 + 1.9 * e; setSmall(2, i, P1, 1.5 * d * fl * prog(u, .04, .12) * (1 - prog(u, .5, .56)), 3 * e + w[1]);
    }
  }
  // protons: up a's lower half way on to a glutamate of the ring, round with it, out by the upper one
  const AZ1 = Math.atan2(-1.87, .35), onRing = (o, n, r = RIDE) => { const a = AZ1 + (n - 1) * TAU / 8 + now.ring * TAU; return o.set(r * Math.cos(a), .12, -r * Math.sin(a)); }, mod8 = x => ((x % 8) + 8) % 8, chance = n => pr[((n * 7) % 34 + 34) % 34];
  function flow(T, fl, t) {
    const show = fl > .003; protons.visible = haloes.visible = show; for (const c of C) if (c.uGl) c.uGl.w = 0; if (!show) return;
    const A = protons.at, H = haloes.at, n = Math.floor(8 * T + 1e-9), g = now.ring * 8 - n, e = clamp(g, 0, 1), here = smooth(clamp(fl * 2 - .7, 0, 1));
    for (let i = 0; i < NP; i++) {
      let r = .115, l = 1;
      if (i < FILE) {
        const v = i - QIN, id = n - v - 1, copy = mod8(1 - id) + 1, x = v + e, w = chance(id);   // (v: the steps since it got on; this one got on in step id)
        if (v < -1) along(0, -v - e, w, P0); else if (v < 0) { along(0, 1 - e, w, P0); onRing(P1, copy); P0.lerp(P1, smooth(clamp((g - .35) / .5, 0, 1))); } else if (v < 6) onRing(P0, copy); else if (v < 7) { onRing(P0, copy); along(1, Math.max(0, e - .5), w, P1); P0.lerp(P1, smooth(clamp((g - .5) / .45, 0, 1))); } else along(1, v - 6.5 + e, w, P0);
        const wet = v < 0 ? clamp((-x - 1 - SLOTS[0]) / 2, 0, 1) : clamp((x - 6.5 - SLOTS[1]) / 2, 0, 1); if (wet > 0) { P0.x += .35 * wet * Math.sin(2.1 * t + 9 * w[0]); P0.y += .3 * wet * Math.sin(1.7 * t + 9 * w[1]); P0.z += .3 * wet * Math.sin(1.9 * t + 9 * w[2]); }
        const k0 = smooth(clamp((x + QIN) / 1.6, 0, 1)) * (1 - smooth(clamp((x - 5 - QOUT) / 1.8, 0, 1))); r *= k0; l *= k0;
        if (v > -2 && v < 7) { const c = by[copy], k = v === -1 ? smooth(clamp((g - .5) / .4, 0, 1)) : v === 6 ? 1 - smooth(clamp((g - .5) / .3, 0, 1)) : 1; c.uGl.w = Math.max(c.uGl.w, .34 * fl * k); }
      } else { const L = LOOSE[i - FILE], w = pr[i % 34], w2 = pr[(i * 5 + 11) % 34]; P0.set(L[0] + .8 * Math.sin(.5 * t + 9 * w2[0] + i) + .14 * Math.sin(2.3 * t + 5 * w2[1]), L[1] + .6 * Math.sin(.43 * t + 9 * w2[1] + i) + .14 * Math.sin(2.7 * t + 5 * w2[2]), L[2] + .7 * Math.sin(.39 * t + 9 * w2[2] + i)); r = .085 + .03 * w[0]; l = .55 + .3 * w[1]; }
      const o = 4 * i; A.iPos[o] = H.iPos[o] = P0.x; A.iPos[o + 1] = H.iPos[o + 1] = P0.y; A.iPos[o + 2] = H.iPos[o + 2] = P0.z; A.iPos[o + 3] = r * here; H.iPos[o + 3] = r * 4.2; for (let q = 0; q < 3; q++) A.iCol[o + q] = H.iCol[o + q] = PCOL[q]; A.iCol[o + 3] = 255 * l; H.iCol[o + 3] = 255 * here * l * l;
    }
    protons.sent(); haloes.sent();
  }
  // what drifts: each turns and wanders by itself; what stands goes with the sheet
  const DR = M.around.map(() => [R(), R(), R()].map(x => x * TAU)), AXD = DR.map(w => V(Math.sin(w[0]), Math.cos(w[1]), Math.sin(w[2])).normalize()); const drift = (t, far) => { const near = FX.u.uAR.value > .5 ? .12 : 1; for (let i = 0; i < ND; i++) { const d = M.around[i], w = DR[i], g = uNp.value[i], o = uSlide.value; if (d[4]) { g.set(d[0] + o.x * near, d[1] + o.y * near, d[2] + o.z * near, back); continue; } g.set(d[0] + 1.6 * Math.sin(.21 * t + w[0]), d[1] + 1.6 * Math.sin(.17 * t + w[1]) - 10 * far, d[2] + 1.6 * Math.sin(.19 * t + w[2]) - 46 * far, back); qx.setFromAxisAngle(AXD[i], .06 * t + w[1]); uNq.value[i].set(qx.x, qx.y, qx.z, qx.w); } };
  C.forEach(c => { const m = Math.max(...c.col), g = c.k < 0 && !c.n && !'ABCDEFLM'.includes(c.id); c.lamp = c.col.map(v => Math.sqrt(Math.min(1, .03 + .80 * v / m * (g ? .75 : 1)))); });   // (a node: its part's colour, as light)
  const CY = [.05, .56, .86].map(Math.sqrt), mark = V(), spot = (x, y, z) => { mark.set(x, y, z).applyQuaternion(QS).multiplyScalar(U * root.scale.x); return [mark.x + root.position.x, mark.y + root.position.y, mark.z + root.position.z]; };
  const anchors = { matrix: [0, .3, 0], head: () => spot(0, 14, 0), stalk: () => spot(0, 5, 1), ring: () => spot(-.4, .4, 2.4), helper: () => spot(by.af1.now.x, by.af1.now.y, by.af1.now.z), helper2: () => spot(by.af2.now.x, by.af2.now.y, by.af2.now.z), a: () => spot(3.6, .4, 2.6), membrane: () => spot(-10, -3, 2), knot: J.atp };
  for (let k = 0; k < 13; k++) anchors['part' + k] = J.part(k);
  const VIEW = { parts: [0, 4, 3.6, 0, 0, 0], complex: [-8, 6, 3.1, .02, .03, 0], running: [-14, 5, 2.7, 0, .03, 0], network: [-6, 7, 2.65, .0, .03, 0], top: [-10, 48, 2.8, 0, 0, 0], ring: [-12, 3, 1.3, .02, -.38, .1] };
  return Object.assign(set, {
    mood: { top: '#0b1518', low: '#1e1511', pool: '#2d4446', size: .70, up: .14 },
    params: { atp_parts: 1, atp_colour: 1, atp_build: 1, atp_turns: 0, atp_flow: 0, atp_net: 0, atp_shrink: 0 },
    update(S, t) {
      const b = clamp(S.atp_build, 0, 1), net = smooth(clamp(S.atp_net, 0, 1)), sk = clamp(S.atp_shrink, 0, 1), T = S.atp_turns, fl = S.atp_flow * (1 - net), go = prog(sk, .15, .97), move = prog(sk, .10, .92), size = Math.exp(lerp(0, Math.log(.046), go)) * lerp(1, .90, net) * lerp(1, .74, prog(sk, 0, .2));   // (it draws in while its bodies go, as the view starts for the map)
      uT8.value = t; uSkin.uFine.value = Math.max(S.atp_colour, prog(b, 0, .1)); run(T);   // (uncoloured they are the hall's own, as the scene before leaves them; the atoms come out with the colours)
      now.live = prog(b, .85, 1) * (1 - net); uSkin.uGhost.value = net; uCut.value = fl;
      // the knot: the whole of it shrinks about its own middle, and goes to its place in the map
      const hy = 7 * U; root.position.set(lerp(HOME[0], J.atp[0], move), lerp(HOME[1] + hy, J.atp[1], move) + .08 * prog(sk, 0, .2) * (1 - move) - hy * size, lerp(HOME[2], J.atp[2], move)); root.scale.setScalar(U * size); root.position.x += .02 * net * (1 - go);
      for (const c of C) if (!c.help) pose(c, S, t, b, net, sk); for (const k in HELP) pose(by[k], S, t, b, net, sk); { const g = still.geometry.drawRange, dark = b > 1e-4; g.start = by.af1.s + by.af2.s > 1e-4 ? 0 : HELPERS; g.count = (dark ? ALL[0] : HALL[0]) - g.start; rotor.geometry.drawRange.count = dark ? ALL[1] : HALL[1]; }
      // ---- the rotor: its lower end with the ring, its top with the head, and the shade that stands still round it
      const turn = Math.max(0, now.ring * 8), k8 = Math.floor(turn), e8 = turn - k8, L = rotor.u.uR8.value; for (let i = 0; i < 8; i++) L[i >> 2].setComponent(i & 3, 0); { const a = k8 % 8, c = (a + 1) % 8; L[a >> 2].setComponent(a & 3, 1 - e8); L[c >> 2].setComponent(c & 3, L[c >> 2].getComponent(c & 3) + e8); }
      uTwist.value.set(now.ring * TAU, now.top * TAU, 0, 0);
      // ---- the sheet and all that stands in it, on its way out of the haze and back
      const come = clamp(b / .54, 0, 1) * (1 - prog(net, 0, .85)), far = Math.pow(1 - come, 2.2) * (1 + 1.2 * come); uHere.value = prog(come, 0, .9); uSlide.value.set(0, -7 * far * far, -64 * far); const wet = come > .002; floorM.visible = tails.visible = beads.visible = around.visible = motes.visible = wet;
      const solid = S.atp_parts > .002 && sk < .18; still.visible = rotor.visible = solid; gate.visible = solid && !(fl > .001); opened.visible = solid && fl > .001; if (wet) drift(t, far);
      flow(T, fl, t); feed(T, fl, t);
      // ---- the network: a node in each part, a link for each two that touch; then each to its place in the map
      ties.visible = nodes.visible = auras.visible = net > .002; if (net > .002) {
        const A = nodes.at, G = auras.at, a = ties.at, grow = prog(net, .10, .62), knit = prog(sk, .56, .97), cy = prog(sk, .24, .60), out = 1 - prog(sk, .93, 1), lone = prog(sk, .06, .17); ties.material.uniforms.uGrow.value = prog(net, .34, .96); uBias.value = .22 * net * (1 - go);   // (nodes and links a little nearer along your own line of sight, the bodies further: so all of them are seen, where they are)
        for (let i = 0; i < NC; i++) { const c = C[i], d = c.dot.copy(c.nod).applyQuaternion(QS).multiplyScalar(root.scale.x).add(root.position).lerp(c.spot.p, knit), o = 4 * i, r = lerp(c.big * U * size * (1 + 1.3 * go), .0060, knit) * (c.help ? lone : grow) * (c.spot.own ? 1 : 1 - prog(sk, .74, .95)); A.iPos[o] = G.iPos[o] = d.x; A.iPos[o + 1] = G.iPos[o + 1] = d.y; A.iPos[o + 2] = G.iPos[o + 2] = d.z; A.iPos[o + 3] = r; G.iPos[o + 3] = 3.4 * r; for (let q = 0; q < 3; q++) A.iCol[o + q] = G.iCol[o + q] = 255 * lerp(c.lamp[q], CY[q], cy); A.iCol[o + 3] = 255 * lerp(.62, .75, cy); G.iCol[o + 3] = 255 * (1 - .75 * go) * out; }
        for (let i = 0; i < NL; i++) { const [p, q, n] = PAIRS[i], P = C[p].dot, Q = C[q].dot, w = (n ? .045 + .105 * Math.sqrt(n / 150) : .07) * U * size * (1 + 1.6 * go), o = 4 * i; a.iA[o] = P.x; a.iA[o + 1] = P.y; a.iA[o + 2] = P.z; a.iB[o] = Q.x; a.iB[o + 1] = Q.y; a.iB[o + 2] = Q.z; a.iA[o + 3] = a.iB[o + 3] = w * (n ? 1 : lone); a.iCol[o + 3] = 255 * (n ? .5 + .5 * Math.min(1, n / 90) : .8 * lone); }
        const o = 4 * NC, l = prog(sk, .40, .85) * out; G.iPos[o] = root.position.x; G.iPos[o + 1] = root.position.y + hy * size; G.iPos[o + 2] = root.position.z; G.iPos[o + 3] = .10 + .10 * (1 - go); for (let q = 0; q < 3; q++) G.iCol[o + q] = 255 * CY[q]; G.iCol[o + 3] = 120 * l;
        nodes.sent(); auras.sent(); ties.sent(); ties.material.uniforms.uLine.value.y = .80 * out;
      }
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
  const rank = c => (c.help ? 0 : c.k >= 0 ? 1 : 2), own = c => (c.spin ? 'rotor' : 'NP'.includes(c.id) ? 'gate' : 'still'); SETS.atp.order = (C, which) => C.filter(c => own(c) === (which === 'cut' ? 'gate' : which)).sort((a, b) => rank(a) - rank(b) || a.i - b.i);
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
  // a and the 6.8PL cut open: the file's own mesh, with each point's place in the atoms' picture and its place, light and way it faced on the whole surface
  function* opened() {
    const { pitch, size, parts: room } = MODELS.meta('atp').atlas, g0 = geo('gate'), A = g0.attributes, n = A.position.count, b = g0.userData.box, src = A.position.array, kind = A.aKind.array, g = new THREE.BufferGeometry(), part = new Uint8Array(4 * n), tx = new Uint16Array(4 * n), l = arr('gateL'), R = [room['MT-ATP6'], room.ATP5MJ]; yield 0;
    for (let i = 0; i < n; i++) { const r = R[kind[4 * i]], p = [0, 1, 2].map(k => b[0][k] + b[1][k] * src[3 * i + k] / 65535); part[4 * i] = l[2 * i]; part[4 * i + 1] = l[2 * i + 1]; part[4 * i + 2] = kind[4 * i]; for (let k = 0; k < 3; k++) { const E = r.axes[k]; tx[4 * i + k] = Math.round(Math.max(0, Math.min(1, ((E[0] * p[0] + E[1] * p[1] + E[2] * p[2] - r.lo[k]) / pitch + 1 + r.at[k]) / size[k])) * 65535); } if (i % 1500 === 0) yield 0; }
    for (const k of ['position', 'aN', 'aCol', 'aBake']) g.setAttribute(k, A[k]); g.setAttribute('aPart', new THREE.BufferAttribute(part, 4, false)); g.setAttribute('aT', new THREE.BufferAttribute(tx, 4, true)); g.setAttribute('aTo', new THREE.BufferAttribute(arr('gateTo'), 4, true)); g.setAttribute('aWas', new THREE.BufferAttribute(arr('gateN'), 2, true)); g.setIndex(g0.index); g.userData = { box: b }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g;
  }
  const all = function* () { const M = MODELS.meta('atp'), o = { parts: parts(M) }; yield 0; o.still = yield* joined(SETS.atp.order(o.parts, 'still'), false); o.gate = yield* joined(SETS.atp.order(o.parts, 'gate'), false); o.rotor = yield* joined(SETS.atp.order(o.parts, 'rotor'), true); o.cut = yield* opened(); const P = arr('beadP'); o.beads = { P, B: arr('beadB'), n: P.length / 3 }; return o; };
  const runner = (name, own) => { const make = MODELS.away('atp/' + name, own); let job = null, out = null; return ms => { if (out) return out; job = job || make(); const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = job.next(); if (r.done) { out = r.value; job = null; return out; } } return null; }; };
  const atoms = runner('atoms', atomsOf), meshes = runner('meshes', all), whole = f => { let r; while (!(r = f(50))); return r; };
  SETS.atp.atoms = () => whole(atoms); SETS.atp.made = () => whole(meshes);
  SETS.atp.prep = ms => { const t = Math.max(4, ms || 8); return MODELS.prep('atp', ms) && !!atoms(t) && !!meshes(t); };
}
