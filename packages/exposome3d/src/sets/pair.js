// Two strangers, one lock (src/notes/pair.md). Diethylstilbestrol and zearalenone stand where the last chapter left them; the oestrogen receptor's pocket, as it was measured with each of them in it (PDB 3ERD, 5KRC;
// data/pair.bin: src/models/pair_er.py), comes out of the dark, a window opens in its wall, its lid lifts, and each goes in, takes its measured shape and place, and leaves. Then each lets down a thread to every gene it
// touches (EXPO.facts: 269, 262, 92 of them the same, EXPO.shared): two willows and, between them, what hangs from both. The 92 turn gold, are gathered, and are spun into the one thread the map keeps.
SETS.pair = K => {
  const set = K.newSet('pair'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, v4 = (...a) => ({ value: new THREE.Vector4(...a) }), glsl = c => `vec3(${FX.lin(c).map(v => v.toFixed(4)).join(', ')})`;
  const M = MODELS.meta('pair'), geo = n => MODELS.geo('pair', n), HOME = [-.13, -.13, .0], rec = new THREE.Group(); set.group.add(rec); f.gain(1.12, .82, .8, 1);
  let sd = 11; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647;

  // ================================================================ the two guests ==
  // the followed molecule, and in the pocket its measured shape: each corner goes with the atoms round it (M.guests: d, how far each atom lies from the drawn shape's)
  const guest = (name, j) => {
    const g = MODELS.geo('heroes', name), P = g.attributes.position.array, [b0, b1] = g.userData.box, X = MOL.info(name).x, D = M.guests[name].d, r = MOL.info(name).r, n = P.length / 3, d = new Float32Array(3 * n), s2 = 2 * (.42 / r) * (.42 / r);
    for (let i = 0; i < n; i++) { const x = b0[0] + P[3 * i] / 65535 * b1[0], y = b0[1] + P[3 * i + 1] / 65535 * b1[1], z = b0[2] + P[3 * i + 2] / 65535 * b1[2]; let w = 0, a = 0, b = 0, c = 0; for (let k = 0; k < X.length; k++) { const q = X[k], u = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (u > 12 * s2) continue; const e = Math.exp(-u / s2); w += e; a += e * D[k][0]; b += e * D[k][1]; c += e * D[k][2]; } if (w) { d[3 * i] = a / w; d[3 * i + 1] = b / w; d[3 * i + 2] = c / w; } }
    if (!g.attributes.aFit) g.setAttribute('aFit', new THREE.BufferAttribute(d, 3));
    const uFit = { value: 0 }, h = MOL.hero(K, set, name, { look: { uniforms: { uFit }, head: 'uniform float uFit;\n#ifdef attribute\nattribute vec3 aFit;\n#endif', move: 'p += aFit * uFit;', body: 'm.emi += m.col * (0.34 * uFit * uFit);' } }), q = M.guests[name];
    return Object.assign(h, { j, uFit, q1: new THREE.Quaternion(...q.q), t: q.t, r1: q.r, q0: new THREE.Quaternion() });
  };
  const G = [guest('des', J.pair.des), guest('zea', J.pair.zea)];
  // the first once more, as a clear shape at its measured place, laid over the second (pair_both)
  const uGh = { value: 0 }, ghost = new THREE.Mesh(G[0].mesh.geometry, FX.glass(set, { geo: G[0].mesh.geometry, col: '#ff86a4', cover: .10, edge: .85, shine: .5, emi: FX.lin('#ff6f95').map(x => .55 * x), rough: .25, uniforms: { uGh }, head: '#ifdef attribute\nattribute vec3 aFit;\n#endif\nuniform float uGh;', move: 'p += aFit + n * 0.018;', last: 'vOn *= uGh;' })); ghost.name = 'the first, as a ghost'; ghost.frustumCulled = false; ghost.renderOrder = 6; set.group.add(ghost);
  { const h = G[0]; ghost.position.set(HOME[0] + h.t[0], HOME[1] + h.t[1], HOME[2] + h.t[2]); ghost.quaternion.copy(h.q1); ghost.scale.setScalar(h.r1); }
  // v: 0 in its place, 1 in the pocket, 2 back. In through the window: over to it, turning, then straight in
  // (while the pocket is looked into, the one that waits stands further back, whole in the picture: w)
  const WAIT = [[-.80, .26, -.55], [.72, .38, -.50]], _h = [0, 0, 0];
  function go(h, v, t, w) {
    for (let c = 0; c < 3; c++) _h[c] = mix(h.j.at[c], WAIT[h === G[0] ? 0 : 1][c], w);
    const e = v < 1 ? v : 2 - v, a = st(0, .74, e), b = st(.52, 1, e), side = _h[0] < 0 ? -1 : 1, x1 = HOME[0] + h.t[0], y1 = HOME[1] + h.t[1], z1 = HOME[2] + h.t[2], arc = Math.sin(Math.PI * a);
    h.put(mix(mix(_h[0], x1 + side * .03, a), x1, b), mix(mix(_h[1], y1 + .03, a) + .07 * arc, y1, b), mix(mix(_h[2], z1 + .46, a) + .17 * arc, z1, b), mix(h.j.r, h.r1, st(.05, .75, e)));
    h.tumble(t); h.q0.copy(h.mesh.quaternion); h.mesh.quaternion.copy(h.q0).slerp(h.q1, st(.12, .88, e)); h.uFit.value = st(.3, .85, e);
  }

  // ============================================================= where they come from ==
  // (data/pair_origin.bin: src/models/pair_origin.py) a chemist's brown bottle of the thirties; an ear of maize with the pink of Fusarium on it. pair_from: 0 not there, 1 there. From each its molecule goes up, small ones first
  const O = MODELS.meta('pair_origin'), ogeo = n => MODELS.geo('pair_origin', n), from = new THREE.Group(), uFrom = { value: 0 }, lit = 'vOn *= uFrom;', FH = 'uniform float uFrom;'; set.group.add(from);
  const thing = (n, o, name) => { const m = A.solid(ogeo(n), Object.assign({ uniforms: { uFrom }, last: lit }, o, { head: FH + (o.head || '') }), from); m.name = name; return m; };
  {
    const AMB = glsl('#ff8a1f');
    const press = 'varying vec4 vT; \n#ifdef attribute\nattribute vec4 aKind;\n#endif', pressed = 'vT = aKind / 127.5 - 1.0;', line = 'if (vT.z > 0.5) { float d = abs(vT.x) / max(fwidth(vT.x), 0.03); m.col *= 1.0 - 0.45 * exp(-d * d * 0.5) * step(length(vT.xy), 0.93); }';
    thing('pills', { wrap: .24, thin: .3, head: press, move: pressed, body: line + ' if (vT.w > 0.0) m.emi += m.col * 0.10;' }, 'tablets');
    thing('wall', { wrap: .3, body: 'm.emi += m.col * 0.55;' }, 'the bottle, inside');
    thing('label', { uv: 1, map: MODELS.tex('pair_origin', 'label'), wrap: .2, grain: { tile: 7, scale: 5, bump: .22, col: .05, rough: .1 } }, 'label');
    thing('kernels', { coat: .55, thin: .55, wrap: .22, body: 'm.coat *= smoothstep(0.62, 0.36, m.rough);' }, 'maize');
    thing('cob', { wrap: .25, thin: .2 }, 'cob and cork');
    thing('husk', { side: THREE.DoubleSide, wrap: .35, thin: .8, head: 'varying vec2 vK;\n#ifdef attribute\nattribute vec4 aKind;\n#endif', move: 'vK = aKind.xy / 255.0;', body: '{ float u = vK.x * 58.0 + 0.6 * sin(vK.y * 9.0), w = fwidth(u), k = 1.0 - smoothstep(0.25, 0.9, w); m.col *= 1.0 + k * (0.13 * sin(u * 6.2832) + 0.06 * sin(u * 2.3 + 1.0)); m.n = normalize(m.n + k * 0.16 * cos(u * 6.2832) * normalize(dFdx(vP) * dFdx(u) + dFdy(vP) * dFdy(u) + 1e-6)); }' }, 'husks');
    const gl = new THREE.Mesh(ogeo('glass'), FX.glass(set, { geo: ogeo('glass'), cover: .16, edge: .97, shine: 1.25, rough: .05, uniforms: { uFrom }, head: FH, last: lit })); gl.renderOrder = 8; gl.name = 'brown glass'; from.add(gl);
    // (clear things leave no depth, so the page's lens would blur the bottle as the wall behind it: under the lens its depth is drawn once more)
    const gd = new THREE.Mesh(ogeo('glass'), FX.solid(set, { geo: ogeo('glass') })); gd.material.colorWrite = false; gd.renderOrder = 900; gd.name = 'its depth'; Object.defineProperty(gd, 'visible', { configurable: true, get: () => FX.u.uFin.value < .5 && uFrom.value > .5, set() {} }); from.add(gd);
    // the mould's fine threads: flat strips that turn their broad side to you, bent; lit as the kernel they grow from
    const hp = MODELS.arr('pair_origin', 'hp'), hd = MODELS.arr('pair_origin', 'hd'), hc = MODELS.arr('pair_origin', 'hc'), H = O.hairs, n = hp.length / 3, SG = 3, g = new THREE.InstancedBufferGeometry(), P = [], I = [];
    for (let i = 0; i <= SG; i++) P.push(-1, i / SG, 0, 1, i / SG, 0); for (let i = 0; i < SG; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const iR = new Float32Array(4 * n), iD = new Float32Array(3 * n), iC = new Uint8Array(4 * n), iK = new Uint8Array(4 * n); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { iR[4 * i + c] = H[0][c] + hp[3 * i + c] / 65535 * H[1][c]; iD[3 * i + c] = H[2][c] + hd[3 * i + c] / 65535 * H[3][c]; iC[4 * i + c] = hc[5 * i + c]; } iR[4 * i + 3] = R(); iK[4 * i] = hc[5 * i + 3]; iK[4 * i + 1] = hc[5 * i + 4]; }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); g.setAttribute('iRoot', new THREE.InstancedBufferAttribute(iR, 4)); g.setAttribute('iWay', new THREE.InstancedBufferAttribute(iD, 3)); g.setAttribute('iHue', new THREE.InstancedBufferAttribute(iC, 4, true)); g.setAttribute('iLit', new THREE.InstancedBufferAttribute(iK, 4, true)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const hair = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .8, wrap: .5, side: THREE.DoubleSide, uniforms: { uFrom }, head: FH + '\n#ifdef attribute\nattribute vec4 iRoot, iHue, iLit; attribute vec3 iWay;\n#endif', move: `
  float u = position.y, L = length(iWay), s = iRoot.w * 6.2832; vec3 D = iWay / L, e1 = normalize(cross(D, vec3(0.31, 0.83, 0.46))), e2 = cross(D, e1); p = iRoot.xyz + iWay * u + (e1 * sin(u * 5.2 + s) + e2 * cos(u * 4.6 + s * 1.7) - e1 * sin(s) - e2 * cos(s * 1.7)) * L * (L > 0.045 ? 0.22 : 0.42) * u; p.y -= step(0.045, L) * u * u * L * 0.75; p.y = max(p.y, ${(O.FY + .002).toFixed(4)}); n = normalize(D * 0.6 + e1 * cos(s) + vec3(0.0, 0.6, 0.0)); vCol.rgb = iHue.rgb * iHue.rgb;`,
      last: `{ vec3 F = normalize(eye - vP), T = normalize(iWay + 0.001), sd = normalize(cross(T, F)); float w0 = 0.00050 * (1.0 - 0.6 * u), w = max(w0, 0.42 * fxWide(fxClip(vP))); vP += sd * (position.x * w); vBake.xy = iLit.xy * (0.55 + 0.45 * u); vOn *= uFrom; }` })); hair.frustumCulled = false; hair.name = 'mould'; from.add(hair);
    // the floor they stand on, a pool of light with their shadows (worked out with them), and what the bottle lets through
    const [x0, x1, z0, z1, gx, gz] = O.floor, FS = MODELS.arr('pair_origin', 'floor'), px = new Uint8Array(4 * gx * gz); for (let i = 0; i < gx; i++) for (let j = 0; j < gz; j++) for (let k = 0; k < 2; k++) px[4 * (j * gx + i) + k] = FS[2 * (i * gz + j) + k]; const uSh = { value: new THREE.DataTexture(px, gx, gz) }; uSh.value.minFilter = uSh.value.magFilter = THREE.LinearFilter; uSh.value.needsUpdate = true; K.shared && K.shared.add && K.shared.add(uSh.value);
    const fl = FX.floor(set, { r: 1.35, y: O.FY, rings: 16, sectors: 48, col: '#6b5a55', rough: .5, gloss: .5, uniforms: { uFrom, uSh }, head: FH + 'varying vec2 vXZ; uniform sampler2D uSh;', move: 'vXZ = p.xz;', last: lit, body: `{ vec2 sh = texture2D(uSh, vec2((vXZ.x - ${x0.toFixed(3)}) / ${(x1 - x0).toFixed(3)}, (vXZ.y - ${z0.toFixed(3)}) / ${(z1 - z0).toFixed(3)})).rg; c *= 0.10 + 0.32 * sh.r + 0.62 * sh.r * sh.g; vec2 q = vXZ - vec2(${(O.mouth[0] + .115).toFixed(3)}, ${(O.mouth[2] - .125).toFixed(3)}), a = normalize(vec2(0.62, -0.58)); float s = dot(q, a), t = dot(q, vec2(-a.y, a.x)); c += ${AMB} * (0.30 * exp(-s * s * 70.0 - t * t * 190.0) + 0.55 * exp(-pow((s - 0.05) * 9.0, 2.0) - pow((t - 0.012) * 60.0, 2.0))) * k; }` }); fl.name = 'floor'; from.add(fl);
  }
  // the small ones on their way up: seven each, the same molecule
  const rise = G.map((h, k) => { const e = A.copies(ogeo(k ? 'zea' : 'des'), 7, { rough: .5, coat: .4, wrap: .12, uniforms: { uFrom }, head: FH, last: lit }, from); e.name = 'rising'; return e; }), RQ = new THREE.Quaternion(), RA = new THREE.Vector3();
  const SRC = [[O.mouth[0], O.mouth[1] - .10, O.mouth[2]], O.sick], drift = (k, on, t) => { const e = rise[k], h = G[k].j, s0 = SRC[k], Q = e.geometry.attributes.iQuat.array; for (let i = 0; i < 7; i++) { const u = (i / 7 + .085 * t) % 1, w = Math.sin(3.1416 * Math.min(1, u * 1.02)), a = 2.4 * i + .5 * t; e.put(i, mix(s0[0], h.at[0], u * u * (3 - 2 * u)) + .05 * w * Math.sin(a) * u, mix(s0[1], h.at[1] - .06, u), mix(s0[2], h.at[2], u) + .05 * w * Math.cos(a) * u, on * (.018 + .030 * u) * Math.min(1, 9 * u) * Math.min(1, 7 * (1 - u))); RA.set(Math.sin(i), Math.cos(2 * i), .4).normalize(); RQ.setFromAxisAngle(RA, .6 * t + i); Q[4 * i] = RQ.x; Q[4 * i + 1] = RQ.y; Q[4 * i + 2] = RQ.z; Q[4 * i + 3] = RQ.w; } e.sent(); };

  // ================================================================= the receptor ==
  // uRec: how far it has come out of the dark, how far the window is open, the light on its cut
  const uRec = v4(0, 0, 0, 0), RH = '#ifdef attribute\nattribute vec4 aKind;\n#endif\nvarying float vCut; uniform vec4 uRec;', dark = 'vOn *= uRec.x;';
  const skin = { rough: .62, wrap: .34, thin: .10, grain: { tile: 5, scale: 7, bump: .22, col: .10, rough: .15 } };
  const body = A.solid(geo('body'), Object.assign({}, skin, { uv: 1, uniforms: { uRec, uCut: { value: MODELS.tex('pair', 'cut') } }, head: RH + ' uniform sampler2D uCut;', move: 'vCut = aKind.x / 255.0;', last: dark, body: `if (vCut > 0.02) { vec3 t = texture2D(uCut, vUv).rgb; float k = smoothstep(0.35, 0.65, vCut); m.col = mix(m.col, mix(${glsl('#5a7480')}, t * t, smoothstep(0.0, 0.06, uRec.y)), k); m.rough = mix(m.rough, 0.92, k); m.n = normalize(mix(m.n, normalize(vN), k)); }` }), rec); body.name = 'receptor';
  const cover = A.solid(geo('cover'), Object.assign({}, skin, { side: THREE.DoubleSide, uniforms: { uRec }, head: RH, move: 'vCut = aKind.x / 255.0;', last: dark, body: `{ float e = vCut - uRec.y * 1.12 + 0.06; if (e < 0.0) discard; float k = smoothstep(0.03, 0.0, e) * step(0.001, uRec.y); m.col *= 1.0 - 0.5 * max(k, gl_FrontFacing ? 0.0 : 0.8); }` }), rec); cover.name = 'wall';
  const pivot = new THREE.Group(), lid = A.solid(geo('lid'), Object.assign({}, skin, { uniforms: { uRec }, head: 'uniform vec4 uRec;', last: dark }), pivot), hinge = M.lid[1]; pivot.position.set(...hinge); lid.position.set(-hinge[0], -hinge[1], -hinge[2]); rec.add(pivot); lid.name = 'helix 12';
  const hold = A.solid(geo('hold'), { rough: .4, wrap: .15, coat: .4, uniforms: { uRec }, head: 'uniform vec4 uRec;', last: dark, body: 'm.emi += m.col * (0.55 * uRec.w);' }, rec); hold.name = 'what holds';

  // the place they are in: more such proteins, whole, far off and dim, drifting (the same shape at a coarser count, each turned its own way). q: where, how large, how much of its light is left
  const FARS = [[-.86, .02, -.50, .60, .24], [.84, .16, -.52, .50, .20], [.20, .60, -.78, .42, .15], [-.46, -.60, -.62, .55, .22], [.70, -.52, -.52, .52, .24], [-.36, .70, -.70, .36, .13], [-.40, .30, -.92, .38, .11], [.44, -.68, -.64, .42, .15], [.34, .04, -.98, .44, .13]];
  const uFar = { value: 0 }, far = A.copies(geo('far'), FARS.length, Object.assign({}, skin, { grain: { tile: 5, scale: 7, bump: .12, col: .06, rough: .1 }, uniforms: { uFar }, head: '#ifdef attribute\nattribute float iDim;\n#endif\nuniform float uFar;', last: 'vOn *= uFar * iDim;' })); far.name = 'far proteins';
  far.geometry.setAttribute('iDim', new THREE.InstancedBufferAttribute(new Float32Array(FARS.map(q => q[4])), 1));
  const FQ = FARS.map((q, i) => ({ q: new THREE.Quaternion().setFromEuler(new THREE.Euler(1.7 * i, 2.3 * i + .4, .9 * i)), a: new THREE.Vector3(Math.sin(3 * i + 1), Math.cos(5 * i), Math.sin(7 * i + 1)).normalize() })), dq = new THREE.Quaternion(), fQ = far.geometry.attributes.iQuat.array;

  // ================================================================== the threads ==
  // shared genes hang from both (a bow through the bead), a molecule's own from it alone, like a willow's
  const F = EXPO.facts, NS = F.shared, own = [F.des - NS, F.zea - NS], NB = NS + own[0] + own[1], at = new Float32Array(3 * NB), seed = new Float32Array(NB), of = new Int8Array(NB), PA = J.pair.des.at, PB = J.pair.zea.at;
  { const ball = (c, r, i, low) => { let x, y, z; do { x = 2 * R() - 1; y = 2 * R() - 1; z = 2 * R() - 1; } while (x * x + y * y + z * z > 1 || x * x + y * y + z * z < .02); at[3 * i] = c[0] + r[0] * x; at[3 * i + 1] = c[1] + r[1] * y; at[3 * i + 2] = c[2] + r[2] * z; };
    for (let i = 0; i < NB; i++) { const s = i < NS ? 0 : i < NS + own[0] ? -1 : 1; of[i] = s; seed[i] = R(); if (!s) ball([0, -.24, .06], [.40, .27, .36], i); else ball([s * .74, -.30, -.02], [.27, .40, .38], i); }
    at.set([-.17, -.20, .36], 3 * EXPO.shared.indexOf('ESR1')); at.set([.15, -.34, .37], 3 * EXPO.shared.indexOf('PGR')); }   // (the two the labels name hang in front)
  const uP = v4(0, 0, 0, 0), uTie = v4(0, 0, 0, 0), uTie2 = v4(0, 0, 0, 0), uni = { uP, uTie, uTie2 };   // uP: let down, the shared ones gold, put away again; uTie: gathered, turns, the yarn's radius, its sag; uTie2: tremble, light
  const WAY = `uniform vec4 uP, uTie, uTie2;
const vec3 cA = vec3(${PA.join(', ')}), cB = vec3(${PB.join(', ')});
vec3 pHang(vec3 b, float s) { return b + 0.010 * vec3(sin(uT * 0.61 + s * 40.0), 0.5 * sin(uT * 0.83 + s * 71.0), sin(uT * 0.47 + s * 93.0)); }
vec3 pFrom(float s, float seed) { return (s < 0.0 ? cA : cB) + 0.075 * vec3(sin(seed * 211.0), 0.6 * sin(seed * 97.0), sin(seed * 53.0)); }
vec3 pBez(vec3 a, vec3 c, vec3 b, float u) { return mix(mix(a, c, u), mix(c, b, u), u); }
// a shared gene's whole way from the one to the other, u 0 to 1: hanging free, gathered, spun. ph, rho: its place in the yarn
vec3 pYarn(vec3 bead, float seed, float ph, float rho, float u) {
  vec3 a = pFrom(-1.0, seed), b = pFrom(1.0, fract(seed * 7.7)), h = pHang(bead, seed), c = 2.0 * h - 0.5 * (a + b), free = pBez(a, c, b, u); float m = abs(2.0 * u - 1.0);
  float g = smoothstep(0.0, 1.0, uTie.x * 1.7 - 0.7 * m), tail = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u), an = ph + 6.28318 * uTie.y * (u - 0.5), R = uTie.z * (0.82 + 0.30 * sin(6.28318 * (2.6 * u + seed))) * rho;
  vec3 y = mix(cA, cB, u); y.y += -uTie.w * 4.0 * u * (1.0 - u) + uTie2.x * sin(3.14159 * u); y += (vec3(0.0, cos(an), sin(an)) * R) * mix(0.35, 1.0, tail) + (1.0 - tail) * (1.0 - uTie2.y) * 0.4 * (u < 0.5 ? a - cA : b - cB); return mix(free, y, g); }
`;
  const SEG = 14, nT = 2 * NS + own[0] + own[1], hair = FX.threads(set, nT * SEG, { light: 1, minPx: .75, uniforms: uni, head: '#ifdef attribute\n' + WAY + '\n#endif', move: `
  { vec3 bead = pHang(iA.xyz, iB.z), a = pFrom(iB.x, iB.x > 0.0 && iB.y > 0.5 ? fract(iB.z * 7.7) : iB.z), b0 = pFrom(-iB.x, iB.x > 0.0 ? iB.z : fract(iB.z * 7.7)), c = iB.y > 0.5 ? bead + 0.25 * (a - b0) : bead + vec3(0.10 * (a.x - bead.x), 0.62 * (a.y - bead.y) + 0.05, 0.10 * (a.z - bead.z));
    float down = clamp(uP.x * 1.55 - 0.55 * iB.z, 0.0, 1.0) * (iB.y > 0.5 ? 1.0 : 1.0 - uP.z); down = down * down * (3.0 - 2.0 * down); float u0 = iTa.x * down, u1 = iTa.y * down;
    A = pBez(a, c, bead, u0); B = pBez(a, c, bead, u1); Ta = pBez(a, c, bead, u0 + 0.02) - pBez(a, c, bead, u0 - 0.02); Tb = pBez(a, c, bead, u1 + 0.02) - pBez(a, c, bead, u1 - 0.02);
    vec3 gold = ${glsl(C.thread)}; if (iB.y > 0.5) { col = mix(col, gold, uP.y); light *= mix(1.0, 1.7, uP.y) * (1.0 - uP.w); } else light *= 1.0 - 0.72 * uP.y; light *= down > 0.001 ? 1.0 - 0.45 * u1 / max(down, 0.01) * (1.0 - uP.y) : 0.0; }` }); hair.name = 'threads to genes'; set.group.add(hair);
  { const T = hair.at, sq = c => FX.lin(c).map(x => Math.round(255 * Math.sqrt(x))), col = { '-1': sq(C.des), 1: sq(C.zea) }; let k = 0; const lay = (i, s, both) => { for (let j = 0; j < SEG; j++, k++) { T.iA.set([at[3 * i], at[3 * i + 1], at[3 * i + 2], .0011], 4 * k); T.iB.set([s, both, seed[i], .0011], 4 * k); T.iTa.set([j / SEG, (j + 1) / SEG, 0], 3 * k); T.iCol.set([...col[s], 120], 4 * k); T.iAux.set([0, 255, 255 * seed[i], 0], 4 * k); } };
    for (let i = 0; i < NB; i++) if (of[i]) lay(i, of[i], 0); else { lay(i, -1, 1); lay(i, 1, 1); } hair.sent(); }
  // the genes: a bead at each thread's end
  const beads = A.beads(NB, { rough: .3, coat: .6, minPx: .9, glow: 1.5, uniforms: uni, head: '#ifdef attribute\nattribute vec4 iWay;\n' + WAY + '\n#endif', move: `
  { float s = iWay.x, own = iWay.y, down = clamp((uP.x * 1.55 - 0.55 * s - 0.80) * 5.0, 0.0, 1.0); P = own > 0.5 ? pHang(P, s) : pYarn(P, s, iWay.z, iWay.w, mix(0.5, 0.08 + 0.84 * fract(s * 13.0), smoothstep(0.0, 0.8, uTie.x)));
    r *= down * down * (3.0 - 2.0 * down); vec3 gold = ${glsl(C.thread)}; if (own > 0.5) { r *= (1.0 - 0.25 * uP.y) * (1.0 - uP.z); col *= 1.0 - 0.6 * uP.y; } else { col = mix(col, gold, uP.y); lit = 0.75 * uP.y; r *= (1.0 + 0.35 * uP.y) * (1.0 - 0.80 * smoothstep(0.1, 0.9, uTie.x)) * (1.0 - uTie2.y); } }` }); beads.name = 'genes';
  { const w = new Float32Array(4 * NB); for (let i = 0; i < NB; i++) { beads.put(i, at[3 * i], at[3 * i + 1], at[3 * i + 2], of[i] ? .0075 : .0095, of[i] < 0 ? C.des : of[i] > 0 ? C.zea : '#e8c6dc', 0); w.set([seed[i], of[i] ? 1 : 0, i * 2.39996, Math.sqrt((i + .5) / NS)], 4 * i); } beads.geometry.setAttribute('iWay', new THREE.InstancedBufferAttribute(w, 4)); beads.sent(); }
  // the 92 as fibres of silk: flat strips that always show their broad side, lit as the round things they stand for
  const YS = 124, yarn = (() => {
    const g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let i = 0; i <= YS; i++) P.push(-1, i / YS, 0, 1, i / YS, 0); for (let i = 0; i < YS; i++) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const iB = new Float32Array(4 * NS), iW = new Float32Array(2 * NS); for (let i = 0; i < NS; i++) { iB.set([at[3 * i], at[3 * i + 1], at[3 * i + 2], seed[i]], 4 * i); iW.set([i * 2.39996, Math.sqrt((i + .5) / NS)], 2 * i); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); g.setAttribute('iBead', new THREE.InstancedBufferAttribute(iB, 4)); g.setAttribute('iWay2', new THREE.InstancedBufferAttribute(iW, 2)); g.instanceCount = NS; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const e = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .34, wrap: .2, side: THREE.DoubleSide, col: '#dc9b40', uniforms: uni, head: 'varying vec3 vSide, vFwd, vRad; varying vec2 vRho;\n' + '#ifdef attribute\nattribute vec4 iBead; attribute vec2 iWay2;\n' + WAY + '\n#else\nuniform vec4 uP, uTie2;\n#endif', move: `
  float u = position.y, wide = uTie2.z; p = pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u); n = normalize(pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u + 0.004) - pYarn(iBead.xyz, iBead.w, iWay2.x, iWay2.y, u - 0.004)); vRho = vec2(iWay2.y, position.x); { float an = iWay2.x + 6.28318 * uTie.y * (u - 0.5); vRad = vec3(0.0, cos(an), sin(an)) * smoothstep(0.0, 1.0, uTie.x * 1.7 - 0.7 * abs(2.0 * u - 1.0)); }`,
      last: '{ vec3 F = normalize(eye - vP); vSide = normalize(cross(vN, F)); vFwd = cross(vSide, vN); if (dot(vFwd, F) < 0.0) vFwd = -vFwd; float w = max(wide, 0.55 * fxWide(fxClip(vP))); vP += vSide * (position.x * w); vP += F * (0.35 * w); vOn *= min(1.0, wide / w * 1.15); }',
      body: `float s1 = clamp(vRho.y, -1.0, 1.0), g1 = dot(vRad, vRad); vec3 Fb = normalize(vSide * s1 + vFwd * sqrt(max(1.0 - s1 * s1, 0.02))); m.n = normalize(Fb + 0.85 * vRad * vRho.x); float dp = mix(1.0, 0.16 + 0.84 * vRho.x * vRho.x, g1) * mix(1.0, 0.55 + 0.45 * sqrt(max(1.0 - s1 * s1, 0.0)), g1); m.open = dp; m.sun = dp * mix(1.0, clamp(0.75 + 0.6 * dot(vRad, uKey), 0.0, 1.0), g1);
      { vec3 T = normalize(cross(vSide, vFwd)), H = normalize(uKey + V); float th = dot(T, H); m.emi += ${glsl('#ffe2a0')} * (0.85 * pow(max(1.0 - th * th, 0.0), 60.0) * m.sun * clamp(dot(m.n, uKey) + 0.2, 0.0, 1.0)); } m.emi += m.col * (0.12 * dp + uTie2.w);` })); e.frustumCulled = false; e.name = 'yarn'; set.group.add(e); return e;
  })();
  const tie = A.links(1, { light: 1.2, hot: .35, minPx: 1 }); tie.name = 'the thread';
  // the hydrogen bonds at the guests' two ends, as each settles: fine threads of light
  const grip = A.links(6, { light: 1, hot: .3, minPx: .8 }); grip.name = 'grips';
  const GR = [M.grips.des, M.grips.zea];
  const _a = [0, 0, 0], _b = [0, 0, 0], hx = (S, k) => { const v = k ? S.pair_zea : S.pair_des; return Math.max(st(.95, 1, v) * (1 - st(1.0, 1.08, v)), k ? 0 : S.pair_both); };

  return Object.assign(set, {
    params: { pair_from: 0, pair_far: 0, pair_er: 0, pair_des: 0, pair_zea: 0, pair_both: 0, pair_genes: 0, pair_same: 0, pair_tie: 0 },
    mood: { top: '#150d16', low: '#08060a', pool: '#3a2233', size: .82, up: .08 },
    update(S, t) {
      const wt = st(.3, 1, S.pair_er); go(G[0], S.pair_des, t, wt); go(G[1], S.pair_zea, t, wt); uGh.value = st(0, 1, S.pair_both); ghost.visible = uGh.value > .003;
      const fr = st(0, 1, S.pair_from); uFrom.value = fr; from.visible = fr > .003; if (from.visible) { drift(0, fr, t); drift(1, fr, t); }
      const fa = S.pair_far, dim = .30 * fa * (1 - st(.2, 1, S.pair_same)); uFar.value = fa; far.visible = fa > .003;
      if (far.visible) { for (let i = 0; i < FARS.length; i++) { const q = FARS[i], h = FQ[i]; far.put(i, q[0] + .012 * Math.sin(.13 * t + 2 * i), q[1] + .016 * Math.sin(.17 * t + i), q[2], q[3]); dq.setFromAxisAngle(h.a, .05 * t).multiply(h.q); fQ[4 * i] = dq.x; fQ[4 * i + 1] = dq.y; fQ[4 * i + 2] = dq.z; fQ[4 * i + 3] = dq.w; } far.sent(); }
      const er = S.pair_er, on = st(0, .55, er), open = st(.5, 1, er); rec.visible = Math.max(on, dim) > .003;
      if (rec.visible) {
        // the lid is up while the pocket is empty or a guest is on its way, and closes on it; the whole protein gives a little as it does
        const inA = st(.86, 1, S.pair_des) * (1 - st(1, 1.16, S.pair_des)), inB = st(.86, 1, S.pair_zea) * (1 - st(1, 1.16, S.pair_zea)), shut = Math.max(inA, inB), breath = .006 * Math.sin(.9 * t), up = open * (1 - shut);
        uRec.value.set(Math.max(on, dim), open, shut, Math.max(hx(S, 0), hx(S, 1))); cover.visible = open < .999; rec.position.set(HOME[0], HOME[1] - .10 * (1 - on), HOME[2] - .55 * (1 - on)); rec.rotation.set(0, -.55 * (1 - on) + .5 * breath, 0); rec.scale.setScalar(1 - .012 * shut + .4 * breath * (1 - shut));
        pivot.rotation.set(.82 * up, .12 * up, -.10 * up); hold.visible = open > .2;
        grip.visible = shut > .02; if (grip.visible) { for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) { const g = GR[k][i], l = g ? hx(S, k) : 0; if (g) for (let c = 0; c < 3; c++) { _a[c] = HOME[c] + g[0][c]; _b[c] = HOME[c] + g[1][c]; } grip.put(3 * k + i, _a, _b, .0028, C.thread, l); } grip.sent(); }
      } else grip.visible = false;
      const g = S.pair_genes, y = S.pair_tie; hair.visible = beads.visible = g > .001; beads.children[0] && (beads.children[0].visible = beads.visible);
      const gath = st(0, .34, y), spin = Math.pow(st(.04, 1.02, y), .85), q = Math.max(0, Math.min(1, (y - .26) / .66)), tight = 1 - Math.pow(1 - q, 1.35), light = st(.82, .96, y), Rr = mix(.052, .0032, tight) * (1 - .6 * st(.93, 1, y)), tw = Math.max(0, Math.min(1, (y - .84) / .16));
      uP.value.set(g, S.pair_same, st(0, .30, y), st(.02, .22, y)); uTie.value.set(gath, 10 * spin, Rr, .25 * (1 - st(.12, .93, y))); uTie2.value.set(.016 * Math.exp(-4.5 * tw) * Math.sin(26 * tw) * (tw > 0 ? 1 : 0) * (1 - tw), light, Math.max(.0008, Math.min(mix(.0010, .0021, gath), Rr * .125)) * (1 - .6 * st(.93, 1, y)), .9 * Math.pow(tight, 6));
      yarn.visible = y > .001 && y < .9995; tie.visible = light > .001; if (tie.visible) { tie.put(0, PA, PB, .004, C.thread, light); tie.sent(); }
    },
    anchors: { des: () => [-.55, .55, .25], zea: () => [.55, .55, .25], pocket: () => [HOME[0], HOME[1] + .02, HOME[2] + .1], er: () => [HOME[0] + .26, HOME[1] + .40, HOME[2] + .2], genes: () => [0, -.4, .2], g0: () => [-.17, -.16, .36], g1: () => [.15, -.30, .37], tie: () => [0, .3, .25] }, labels: [],
    cam: { default: [0, 8, 2.8, 0, 0, 0], join: J.pair.view, one: [9, 9, 1.85, -.47, -.01, .15], other: [-7, 12, 1.95, .53, .0, .15], apart: [0, 9, 2.95, .10, -.04, .1], receptor: [-4, 7, 2.35, 0, -.02, 0], pocket: [-5, 5, 1.5, -.02, .02, .05], inside: [6, 3, 1.32, -.06, -.02, .05], both: [3, 4, 1.02, -.10, -.10, .0], genes: [-4, 6, 2.65, 0, .02, .05], twist: [-32, 9, 2.15, .03, .25, .22], spin: [-24, 9, .72, .02, .20, .25] },
    controls: [{ key: 'view', label: T('ctl.pair.view'), options: [['pocket', T('ctl.pair.v.lock')], ['genes', T('ctl.pair.v.genes')], ['default', T('ctl.pair.v.both')]] },
      { key: 'guest', label: T('ctl.pair.key'), when: c => c.view === 'pocket', options: [['des', T('ctl.pair.des')], ['zea', T('ctl.pair.zea')], ['none', T('ctl.pair.none')]] },
      { key: 'show', label: T('ctl.pair.show'), when: c => c.view === 'genes', options: [['all', T('ctl.pair.all')], ['same', T('ctl.pair.same')], ['spun', T('ctl.pair.spun')]] }],
    explore(c) { const lock = c.view === 'pocket', hang = c.view === 'genes'; return { pair_from: 0, pair_far: hang ? .45 : 1, pair_er: lock ? 1 : 0, pair_des: lock && c.guest !== 'zea' && c.guest !== 'none' ? 1 : 0, pair_zea: lock && c.guest === 'zea' ? 1 : 0, pair_both: 0, pair_genes: hang ? 1 : 0, pair_same: hang && c.show !== 'all' && c.show ? 1 : 0, pair_tie: hang && c.show === 'spun' ? 1 : 0 }; },
  });
};
SETS.pair.prep = ms => MODELS.prep('heroes pair pair_origin', ms);
// (beside the panel: to the right of it, and a little further off; the shift goes where there is no panel, the distance stays, so it is kept small. The join's own view stays as the sets on either side have it)
SETS.pair.fit = { join: [0, 0, .40, -.20, 0, 0], one: [0, 0, .05, -.08, 0, 0], other: [0, 0, .12, -.02, 0, 0], apart: [0, 0, .20, -.12, 0, 0], receptor: [0, 0, .20, -.16, 0, 0], pocket: [0, 0, .08, -.15, 0, 0], inside: [0, 0, .08, -.12, 0, 0], both: [0, 0, .06, -.06, 0, 0], genes: [0, 0, .42, -.15, 0, 0], twist: [0, 0, .25, -.20, 0, 0], spin: [0, 0, 0, -.10, 0, 0], default: [0, 0, .40, -.15, 0, 0] };
