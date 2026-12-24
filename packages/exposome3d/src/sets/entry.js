// entry: one molecule from burnt toast goes through a cell's skin, is caught by the AH receptor, and a gene is read (src/SPEC.md, section 4; notes/entry.md). Everything stands in
// one space in nanometres (root), made of real structures (src/models/entry.py, data/entry.bin): the membrane above, under it the receptor with its minders (8QMO); then, behind a
// dark moment, the nucleus: the receptor with ARNT on DNA (8XS8), the thread going on both ways as B-DNA, RNA polymerase II (5FLM). `look at` c and the scale k say how it lies in the set.
SETS.entry = K => {
  const set = K.newSet('entry'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, M = MODELS.meta('entry'), geo = n => MODELS.geo('entry', n), g3 = () => new THREE.Group(), V = (...a) => new THREE.Vector3(...a), V4 = (...a) => ({ value: new THREE.Vector4(...a) }), F1 = v => ({ value: v }), PI = Math.PI;
  const st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, quat = o => new THREE.Quaternion(...o.q), rgb = c => { const v = FX.lin(c); return `vec3(${v.map(x => x.toFixed(4)).join(', ')})`; };
  const root = A.root, YM = 13, R = MOL.info('bap').r / 10, K0 = J.bap.r / R, K1 = .13;   // (YM: how high the membrane's middle lies over the pocket, nm; K0: the scale at which the molecule is as large as the chapter before left it)
  let sd = 11; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  // a solid thing of this set: vis() 0 to 1, how much of it has come out of the haze; and near the edge of the ball the scene stands in, all matter goes into the haze
  const EDGE = 'vOn *= uVis * (1.0 - smoothstep(0.88, 1.13, length(vP * vec3(0.94, 1.0, 1.0))));';
  function solid(g, parent, o = {}) {
    const uVis = F1(1), e = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, wrap: .22, grain: { tile: 5, scale: .55, bump: .22, col: .10, rough: .12 } }, o, { uniforms: Object.assign({ uVis }, o.uniforms), head: 'uniform float uVis;\n' + (o.head || ''), last: (o.last || '') + EDGE })));
    e.frustumCulled = false; (parent || root).add(e); e.vis = v => { uVis.value = v; e.visible = v > .004; }; return e;
  }
  const uBoth = F1(1), LIGHTS = { uniforms: { uBoth }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform float uBoth;\n', move: 'vBake.xy = mix(aKind.xy / 255.0, vBake.xy, uBoth);' };   // (the shade a protein has beside the others, and alone)

  // ============================================================== the skin of the cell ==
  const skin = g3(); root.add(skin); skin.position.y = YM;
  // uGo: where the molecule is, in the set, and how far it pushes the lipids aside; uRoll: the time, the scale
  const uGo = V4(0, 0, 0, 0), uRoll = V4(0, 0, 0, 0), WAVE = 'float sRoll(vec2 q, float t) { return 0.42 * sin(0.34 * q.x + 0.21 * q.y + 0.42 * t) + 0.26 * sin(0.47 * q.x - 0.31 * q.y - 0.33 * t + 1.7) - 0.020 * q.x * q.x - 0.012 * (q.y + 2.0) * (q.y + 2.0); }\n';
  const roll = (x, z, t) => .42 * Math.sin(.34 * x + .21 * z + .42 * t) + .26 * Math.sin(.47 * x - .31 * z - .33 * t + 1.7) - .020 * x * x - .012 * (z + 2) * (z + 2);
  const PUSH = '{ vec3 e = vP - uGo.xyz; float l = max(length(e), 1e-4), w = uGo.w * exp(-pow(l / (uGo.w * 1.9 + 1e-4), 2.0)); vP += e / l * w * 1.25; }\n';
  const LIP = { grain: undefined, wrap: .3, rough: .45, uniforms: { uGo, uRoll }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform vec4 uGo, uRoll;\n' + WAVE, last: PUSH, move: `
  { float t = uRoll.x, h = fract(sin(dot(iPos.xz, vec2(12.9898, 78.233)) + iPos.y) * 43758.5453), h2 = fract(h * 91.7), u = aKind.x / 255.0, w = aKind.y / 100.0, ph = 6.2832 * h + 2.4 * w;
    float a = u * (0.55 + 0.45 * u);
    p.x += a * (0.20 * sin(ph + 3.1 * u + 1.3 * t * (0.7 + 0.6 * h2)) + 0.16 * sin(2.0 * ph + 5.0 * u - 1.9 * t) + 0.22 * (h2 - 0.5)); p.z += a * (0.18 * cos(1.7 * ph + 3.7 * u + 1.1 * t) + 0.24 * (fract(h * 37.3) - 0.5));
    at.y += sRoll(at.xz, t) + 0.10 * sin(1.7 * t * (0.6 + 0.8 * h) + ph); at.x += 0.07 * sin(0.9 * t + 1.9 * ph); at.z += 0.07 * cos(1.1 * t + 2.7 * ph); vCol.rgb *= 0.90 + 0.20 * h2; }` };
  const spots = [], PRO = [['aqp', 4.3, -3.6, .7, 3.7], ['glut', -5.3, -2.3, 2.1, 2.4], ['glut', .3, -6.3, 4.4, 2.3]], ZF = 1.5;
  for (let j = 0; j < 12; j++) for (let i = 0; i < 25; i++) { const x = (i - 12) * .80 + (j % 2) * .40 + .16 * (rnd() - .5), z = ZF - j * .74 + .14 * (rnd() - .5); if (x * x / 95 + (z + 2.2) * (z + 2.2) / 62 < 1 && !PRO.some(p => Math.hypot(x - p[1], z - p[2]) < p[4] - .35)) spots.push([x, z, j]); }
  const full = [], heads = [], chols = []; for (const s of [1, -1]) for (const [x, z, j] of spots) { const e = [x + (s < 0 ? .37 : 0), 0, z, s, rnd() * 6.283]; if (j < 2) { full.push(e); if (j === 0 && rnd() < .42) chols.push([x + .40, 0, z - .30, s, rnd() * 6.283]); } else heads.push(e); }
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
  const lay = (name, L, o) => { const g = FX.inst(geo(name), L.length), e = solid(g, skin, o), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array; L.forEach((l, i) => { P.set([l[0], l[1], l[2], 1], 4 * i); _q.setFromEuler(_e.set((rnd() - .5) * .22, name === 'head' || name === 'chol' ? l[4] : (rnd() - .5) * .9, (rnd() - .5) * .22 + (l[3] < 0 ? PI : 0), 'ZXY')); Q.set([_q.x, _q.y, _q.z, _q.w], 4 * i); }); return e; };
  const lipids = lay('lipid', full, LIP), caps = lay('head', heads, LIP), chol = lay('chol', chols, Object.assign({}, LIP, { move: 'at.y += sRoll(at.xz, uRoll.x); vCol.rgb *= 1.0;', head: 'uniform vec4 uGo, uRoll;\n' + WAVE }));
  const stands = PRO.map(([n, x, z, a]) => { const e = solid(geo(n), skin); e.rotation.y = a; e.userData.p = [x, z]; return e; });
  // sugars on the outer side: short branched chains, on the proteins and on some lipids
  const sugar = (() => { const L = []; const tree = (x, y, z, n) => { let a = rnd() * 6.28, px = x, py = y, pz = z; for (let i = 0; i < n; i++) { L.push([px, py, pz, x, z, i]); if (i > 1 && rnd() < .45) L.push([px + .42 * Math.cos(a + 2), py + .2, pz + .42 * Math.sin(a + 2), x, z, i]); px += .26 * Math.cos(a); pz += .26 * Math.sin(a); py += .42; a += 1.2 * (rnd() - .5); } };
    for (const [x, z, n] of [[3.2, -3.0, 7], [5.6, -4.6, 6], [-5.6, -1.6, 8], [-4.4, -3.2, 5]]) tree(x, 2.9, z, n); for (let i = 0; i < 11; i++) { const s = spots[Math.floor(rnd() * spots.length)]; tree(s[0], 2.55, s[1], 3 + Math.floor(rnd() * 4)); } return L; })();
  const uSee = F1(1), sweet = A.beads(sugar.length, { rough: .5, wrap: .3, uniforms: { uRoll, uSee }, head: 'uniform vec4 uRoll; uniform float uSee;\n#ifdef attribute\n' + WAVE + '#endif\n', move: '{ float s = iRoot.z; P.xz += 0.055 * s * vec2(sin(1.1 * uRoll.x + iRoot.x * 2.0 + 0.5 * s), cos(0.9 * uRoll.x + iRoot.y * 3.0 + 0.4 * s)); P.y += sRoll(iRoot.xy, uRoll.x); }', }, skin);
  A.attr(sweet, 'iRoot', 4, new Float32Array(sugar.flatMap(s => [s[3], s[4], s[5], 0]))); sugar.forEach((s, i) => sweet.put(i, s[0], s[1], s[2], .25, ['#b9cbb0', '#d8cda0', '#a9bccb', '#cbb0c0'][(i * 7) % 4], 0)); sweet.sent();

  // ================================================== the receptor, held by its minders ==
  const ha = solid(geo('ha'), root, LIGHTS), hb = solid(geo('hb'), root, LIGHTS), xap = solid(geo('xap'), root, LIGHTS);
  // uCut: a ball that is taken out of the receptor, over its pocket (nm, in the receptor's own frame). Its skin is left out there, and the ball's own inner side is drawn where matter was (the block of numbers says where)
  const uCut = V4(0, 0, 9, 0), vol = (() => { const n = M.vol.n, t = new THREE.Data3DTexture(MODELS.arr('entry', 'cut').slice(), n[0], n[1], n[2]); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
  const ahr = solid(geo('ahr'), root, { uniforms: { uBoth, uCut }, head: LIGHTS.head + 'uniform vec4 uCut; varying vec3 vNm;\n', move: LIGHTS.move + ' vNm = p;', body: 'if (distance(vNm, uCut.xyz) < uCut.w) discard;' });
  const bowl = (() => { const g = new THREE.IcosahedronGeometry(1, 24); g.deleteAttribute('uv'); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let c = 0; c < 3; c++) { const x = p[i + c]; p[i + c] = p[i + 3 + c]; p[i + 3 + c] = x; }
    return solid(g, ahr, { col: '#ffffff', rough: .62, wrap: .25, grain: { tile: 2, scale: .9, bump: .25, col: .12, rough: .1 }, uniforms: { uCut, uVol: { value: vol }, uLo: { value: V(...M.vol.lo) }, uSz: { value: V(...M.vol.n.map(n => n * M.vol.h)) } }, head: 'uniform vec4 uCut; varying vec3 vNm; uniform highp sampler3D uVol; uniform vec3 uLo, uSz;\n', move: 'p = uCut.xyz + p * uCut.w; vNm = p;', grainAt: 'p',
      body: `{ float v = texture(uVol, (vNm - uLo) / uSz).r * 255.0; if (v < 128.0) discard; float in1 = smoothstep(128.0, 150.0, v), deep = smoothstep(150.0, 245.0, v); m.col = mix(${rgb('#2c7770')}, mix(${rgb('#8ccabb')}, ${rgb('#b9dccb')}, deep), in1); float q = clamp((uCut.z - vNm.z) / uCut.w, 0.0, 1.0); m.open = 0.50 + 0.42 * (1.0 - q * q); m.sun = 0.62 + 0.38 * smoothstep(-0.5, 0.7, dot(m.n, uKey)); }` }); })();

  // ============================================================== on the DNA ==
  const nuc = g3(); root.add(nuc); const HOME = V(2.5, -4.8, 0), TILT = -28 * PI / 180;
  const uPol = V4(0, 0, 0, 0), uPolX = V4(1, 0, 0, 1), uPolY = V4(0, 1, 0, 0), uWave = V4(0, 1, 0, 0), uSq = F1(0);
  const BEND = { uniforms: { uPol, uPolX, uPolY, uWave, uSq }, head: 'uniform vec4 uPol, uPolX, uPolY, uWave; uniform float uSq; varying float vS;\n', move: '\n#ifdef FX_COPY\nat.yz *= 1.0 - uSq;\n#endif\n',
    last: '{ float s = dot(vP - uPol.xyz, uPolX.xyz), w = uPolX.w, q = sqrt(s * s + 0.09 * w * w), h = uPolY.w * exp(-(q - 0.3 * w) / w); vP += uPolY.xyz * h; vN = normalize(vN + uPolX.xyz * (h / w * s / q * dot(vN, uPolY.xyz))); vS = (s - uWave.x) / uWave.y; }\n', body: `m.emi += ${rgb(C.bap)} * (uWave.z * exp2(-vS * vS));` };
  const DN = (o = {}) => Object.assign({ grain: { tile: 5, scale: .8, bump: .15, col: .06 }, wrap: .25 }, BEND, o);
  const ahrd = solid(geo('ahrd'), root, LIGHTS), arnt = solid(geo('arnt'), root, LIGHTS), dnc = solid(geo('dnc'), nuc, DN({ uniforms: Object.assign({ uBoth }, BEND.uniforms), head: BEND.head + LIGHTS.head, move: LIGHTS.move }));
  // the thread to both sides, two turns a piece; what is bent by the pair straightens out over a few pieces
  const PIECES = 41, NEAR = 3, chain = (() => {
    const L = []; for (const [w, s] of [['up', 1], ['down', -1]]) {
      const q = quat(M.grip[w]), p = V(...M.grip[w].p), z = V(), to = V(), turn = new THREE.Quaternion(); let first = true;
      for (let i = 0; i < PIECES; i++) {
        z.set(0, 0, 1).applyQuaternion(q); to.set(Math.sign(z.x), 0, 0); const an = z.angleTo(to); if (an > 1e-4 && !first) { const ax = V().crossVectors(z, to).normalize(); turn.setFromAxisAngle(ax, Math.min(an, 5.5 * PI / 180)); q.premultiply(turn); z.set(0, 0, 1).applyQuaternion(q); }
        if (s < 0 && !first) p.addScaledVector(z, -M.grip.unit); L.push([i, p.x, p.y, p.z, q.x, q.y, q.z, q.w]); if (s > 0) p.addScaledVector(z, M.grip.unit); first = false;
      }
    } return L.sort((a, b) => a[0] - b[0]); })();
  const uFar = F1(-1), strand = (name, L) => { const g = FX.inst(geo(name), L.length), e = solid(g, nuc, DN(name === 'dna' ? {} : { uniforms: Object.assign({ uFar }, BEND.uniforms), head: BEND.head + 'uniform float uFar;\n', move: BEND.move + 'if (iTint.a * 255.0 < uFar) on = 0.0;' })); L.forEach((l, i) => { g.attributes.iPos.array.set([l[1], l[2], l[3], 1], 4 * i); g.attributes.iQuat.array.set(l.slice(4), 4 * i); g.attributes.iTint.array[4 * i + 3] = l[0]; }); return e; };
  const dnaA = strand('dna', chain.slice(0, 2 * NEAR)), dnaB = strand('dnaf', chain);
  // the machine that reads: over the thread, which comes to it, bends at its heart and leaves; the RNA grows out of its side
  const read = g3(); nuc.add(read); read.rotation.x = PI; const pol = solid(geo('pol'), read, { grain: { tile: 5, scale: .30, bump: .25, col: .10, rough: .1 } });
  const NR = 78, uRna = V4(0, 0, 0, 0), rna = A.beads(2 * NR, { rough: .5, wrap: .3, uniforms: { uRna }, head: 'uniform vec4 uRna;\n', move: `
  { float i = P.x, s = uRna.x - i, side = P.y, t = uRna.y; on = s > 0.0 ? 1.0 : 0.0; float a = 0.50 * max(s, 0.0), g = min(a / 3.0, 1.0);
    vec3 q = vec3(-2.5, 0.5, -2.8) + vec3(-0.25, 0.15, -1.0) * a * exp(-a * 0.05) + g * vec3(0.9 * sin(0.62 * a + 0.8 * t) + 0.12 * a, 1.0 * sin(0.45 * a - 0.6 * t + 1.0) + 0.24 * a, 0.8 * sin(0.38 * a + 0.5 * t));
    float w = 1.9 * i; P = q + side * 0.34 * vec3(cos(w), sin(w), 0.4 * sin(1.7 * w)); r *= smoothstep(0.0, 2.0, s) * uRna.z; }` }, read);
  for (let i = 0; i < NR; i++) { rna.put(2 * i, i, 0, 0, .27, '#e08aa0', 0); rna.put(2 * i + 1, i, 1, 0, .21, '#f2cfd2', 0); } rna.sent();

  // ============================================================== what else is about ==
  const JIG = { uniforms: { uRoll }, head: '#ifdef attribute\nattribute vec4 aKind;\n#endif\nuniform vec4 uRoll;\n', move: '{ vec2 h = aKind.xy * 0.0247; p += 0.22 * vec3(sin(0.7 * uRoll.x + h.x), sin(0.6 * uRoll.x + h.y), cos(0.5 * uRoll.x + h.x + h.y)); }', grain: undefined, wrap: .3 };
  const crowd = solid(geo('crowd'), root, JIG), crowd2 = solid(geo('nucleus'), nuc, JIG);
  // small things in the water: salts, sugars, a sense that it is wet and dense
  const NM = 260, motes = A.beads(NM, { rough: .4, wrap: .4, minPx: .7, uniforms: { uRoll }, head: 'uniform vec4 uRoll;\n', move: '{ float h = iAux.y, t = uRoll.x; P += 0.05 * vec3(sin(0.31 * t + 40.0 * h), sin(0.23 * t + 70.0 * h), cos(0.27 * t + 55.0 * h)); P.y = mod(P.y + uRoll.z + 1.1, 2.2) - 1.1; float e = 1.0 - smoothstep(0.7, 1.05, length(P)); r *= e * uRoll.w; }' }, set.group);
  for (let i = 0; i < NM; i++) { const a = rnd() * 6.283, y = 2 * rnd() - 1, q = 1.05 * Math.cbrt(rnd()), s = Math.sqrt(1 - y * y); motes.put(i, q * s * Math.cos(a), q * y, q * s * Math.sin(a) - .1, .0035 + .006 * rnd() * rnd(), rnd() < .5 ? '#6f8f92' : '#9a9377', 0); motes.at.iAux[4 * i + 1] = 255 * rnd(); } motes.sent();
  const bap = MOL.hero(K, set, 'bap', { parent: root }); bap.mat.uniforms.uMore.value.z = .2;
  // the last picture: the thread, upright and fine, and one point of orange light on it (genome.js begins with the same)
  const line = solid(new THREE.CylinderGeometry(.004, .004, 2.2, 10, 24), set.group, { col: C.dna, rough: .5, grain: undefined, wrap: .25 }), lamp = A.glow(2, { light: 1 }, set.group);

  // ================================================================ how it goes ==
  const mA = { top: '#0d2024', low: '#081114', pool: '#2b5a61', size: .95, up: .08 }, mB = { top: '#12122a', low: '#090914', pool: '#3a3763', size: .95, up: .08 }, mood = { top: '#0c1a1e', low: '#070d10', pool: '#214750', size: .85, up: .1 }, live = FX.moodOf(mood), liveA = FX.moodOf(mA).slice(), liveB = FX.moodOf(mB).slice();
  const c = V(), b = V(), v = V(), w = V(), qh = quat(M.hold.bap), ph = V(...M.hold.bap.p), qd = quat(M.grip.bap), pd = V(...M.grip.bap.p), qBack = quat(M.grip.back), pBack = V(...M.grip.back.p), qInv = qBack.clone().invert(), pInv = pBack.clone().negate().applyQuaternion(qInv), qAt = new THREE.Quaternion(), pAt = V(), qTo = new THREE.Quaternion(), pTo = V(), qN = new THREE.Quaternion(), qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(.25, .5, PI / 2 - .12)), qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25, .35, .08)), qFree = new THREE.Quaternion(), pocket = V(), top = V(), midD = V();
  const jig = (e, t, k, a = 1) => { e.rotation.set(.020 * a * Math.sin(.9 * t + k), .024 * a * Math.sin(.7 * t + 2 * k), .018 * a * Math.sin(1.1 * t + 3 * k)); };
  const path = (o, x, ...P) => { const n = P.length - 1, y = Math.max(0, Math.min(.99999, x)) * n, i = Math.floor(y), u = y - i, a = P[Math.max(0, i - 1)], p = P[i], q = P[i + 1], d = P[Math.min(n, i + 2)]; for (const k of ['x', 'y', 'z']) o[k] = .5 * (2 * p[k] + (q[k] - a[k]) * u + (2 * a[k] - 5 * p[k] + 4 * q[k] - d[k]) * u * u + (3 * p[k] - a[k] - 3 * q[k] + d[k]) * u * u * u); return o; };
  const bell = g => st(.26, .46, g) * (1 - st(.54, .78, g));   // (the dark moment between the cytosol and the nucleus)
  const ZB = ZF - .35, WAIT = V(-2.4, 4.6, 5.2), DROP = [V(-.3, .15, ZB), V(-.3, -2.2, ZB), V(-1.3, -5.0, 3.0), V(-2.2, -7.2, 4.6), V(WAIT.x, WAIT.y - YM, WAIT.z)], IN = [WAIT, V(-1.3, 2.4, 4.6), V(0, .5, 3.0), V(0, 0, 1.2), V(0, 0, 0)];

  return Object.assign(set, {
    params: { entry_slip: 0, entry_dock: 0, entry_free: 0, entry_go: 0, entry_grip: 0, entry_on: 0 }, mood,
    update(S, t) {
      const s = S.entry_slip, d = S.entry_dock, fr = S.entry_free, g = S.entry_go, gr = S.entry_grip, o = S.entry_on, wet = 1 - st(.2, .4, g), inN = st(.60, .85, g);
      // ---- the molecule goes through the skin
      const down = st(.80, 1, s), big = st(.03, .42, s); let k = Math.exp(mix(Math.log(K0), Math.log(K1), big));
      const ym = roll(-.3, ZB, t), lie = st(.44, .56, s) * (1 - st(.64, .76, s)), edge = st(.24, .40, s);
      if (s <= 0) b.set(0, 6.4, 0); else if (s < .66) b.set(mix(0, -.3, st(0, .3, s)) + .35 * Math.sin(.8 * t) * lie, mix(mix(6.4, 3.2, st(0, .36, s)), .15, st(.32, .56, s)) + ym * st(.3, .4, s), mix(0, ZB, st(0, .3, s))); else { path(b, st(.60, 1.04, s) * 1.02 - .02, ...DROP); b.x += .35 * Math.sin(.8 * t) * lie; b.y += ym * (1 - st(.7, .85, s)); }
      b.y += YM;
      // ---- where we look, and how near
      c.set(mix(0, .2, big), YM + mix(6.4, .25, big), mix(0, -.6, big)).lerp(v.set(.9, 1.1, 0), down).lerp(v.set(.5, .6, 0), st(.1, .8, d)).lerp(v.set(.2, .1, -.2), st(.1, 1, fr));
      k *= mix(1, 1.12, st(0, .6, d)) * mix(1, 1.10, st(0, .8, fr)); const tilt = mix(TILT, -PI / 2, st(.60, .95, o));
      midD.set(mix(-1.3, 6, st(.06, .36, o)), mix(3.2, 3.0, st(.06, .36, o)) * (1 - st(.62, .9, o)), 0); midD.x = mix(midD.x, 24, st(.45, .85, o)); w.copy(midD).applyAxisAngle(v.set(0, 0, 1), tilt).add(HOME); c.lerp(w, st(.45, .95, g));
      k = mix(k, .118, st(.4, .95, g)); k = Math.exp(mix(mix(Math.log(k), Math.log(.060), st(.06, .36, o)), Math.log(.004), st(.68, .97, o)));
      root.scale.setScalar(k); root.position.copy(c).multiplyScalar(-k); root.updateMatrix(); uRoll.value.set(t, k, .02 * t + .9 * down + .5 * g, Math.max(.35, Math.min(1, 2.2 - 5 * k)) * (1 - st(.7, .9, o)) * (1 - .85 * bell(g)) * st(0, .2, s));
      // ---- light: water, a dark moment, the nucleus
      const dark = bell(g), n = st(.45, .75, g); for (let i = 0; i < live.length; i++) live[i] = mix(liveA[i], liveB[i], n) * (i < 9 ? 1 - .72 * dark : 1);
      f.uGain.value.set(1.02 - .86 * dark, 1.0 - .80 * dark, .85 - .6 * dark, 1.05); f.fog(2.35, .85);
      // ---- the skin
      const seen = st(.03, .30, s) * (1 - st(.93, 1, s)); skin.visible = seen > .004; if (skin.visible) {
        lipids.vis(seen); caps.vis(seen); chol.vis(seen); stands.forEach((e, i) => { const [x, z] = e.userData.p; e.vis(seen); e.position.set(x, roll(x, z, t), z); e.rotation.z = .03 * Math.sin(.6 * t + i); }); sweet.visible = seen > .5;
        uGo.value.set((b.x - c.x) * k, (b.y - c.y) * k, (b.z - c.z) * k, .62 * k * st(.30, .40, s) * (1 - st(.80, .86, s))); }
      // ---- the receptor and its minders
      const come = st(.80, .99, s), held = come * (1 - st(.15, .95, fr)); uBoth.value = g < .5 ? 1 - st(0, .4, fr) : st(.55, 1, gr);
      const away = st(0, 1, fr) * fr; ha.vis(held); hb.vis(held); xap.vis(held); ahr.vis(g < .5 ? come : 0);
      if (come > 0) {
        jig(ha, t, 1); jig(hb, t, 1.2); jig(xap, t, 4); ha.position.set(6.5 * away, 4.5 * away, -6 * away); ha.rotation.z -= .5 * away; hb.position.set(7.5 * away, 6 * away, -7.5 * away); hb.rotation.z -= .4 * away; xap.position.set(-6.5 * away, -5.5 * away, -4.5 * away); xap.rotation.z -= .6 * away; }
      // ---- the pocket opens, takes it, closes
      const open = st(0, .30, d) * (1 - st(.74, 1, d)), Rc = 1.42; uCut.value.set(.10, .02, mix(Rc + 1.9, Rc - .17, open), open > .001 ? Rc : 0); bowl.visible = open > .001;
      const hit = d > .66 && d < 1 ? Math.exp(-7 * (d - .66)) * Math.sin(38 * (d - .66)) : 0;
      // ---- the receptor on its way: its PAS-B stays the same, the rest of it is seen once it is in the nucleus
      nuc.visible = g > .5; nuc.position.copy(HOME); nuc.rotation.set(0, 0, tilt);
      qTo.setFromEuler(_e.set(.30 * (1 - gr) * (1 - gr), .25 * (1 - st(0, 1, gr)), .34 * (1 - st(0, 1, gr)))); const lift = 1 - st(0, .85, gr); pTo.set(-1.2 * lift, 5.2 * lift, 1.6 * lift); qTo.premultiply(nuc.quaternion); pTo.applyQuaternion(nuc.quaternion).add(HOME);
      const e = st(.08, 1, g); qAt.copy(qBack).slerp(qTo, e); pAt.copy(pBack).lerp(pTo, e); pAt.y += .9 * Math.sin(PI * e); pAt.z += 1.5 * Math.sin(PI * e);
      const still = 1 - .7 * gr; if (g < .5) { ahr.quaternion.copy(qAt).multiply(qInv); ahr.position.copy(pInv).applyQuaternion(qAt).add(pAt); _q.setFromEuler(_e.set(.02 * Math.sin(.9 * t + 1) + .05 * hit, .024 * Math.sin(.7 * t + 2), .018 * Math.sin(1.1 * t + 3) + .04 * hit)); ahr.quaternion.multiply(_q); }
      ahrd.vis(g < .5 ? 0 : 1 - st(.76, .88, o)); arnt.vis(st(.52, .72, g) * (1 - st(.76, .88, o)));
      if (g >= .5) { _q.setFromEuler(_e.set(.02 * still * Math.sin(.9 * t + 1), .02 * still * Math.sin(.7 * t + 2), .015 * still * Math.sin(1.1 * t + 3))); ahrd.quaternion.copy(qAt).multiply(_q); ahrd.position.copy(pAt); const far = 1 - st(.55, 1, g); arnt.quaternion.copy(qTo).multiply(_q2.setFromEuler(_e.set(.5 * far, -.7 * far, .4 * far))).multiply(_q); arnt.position.copy(pTo).add(v.set(-5.5 * far, 6.5 * far, -4 * far)); }
      // ---- the molecule's own turns
      if (g >= .5) { qN.copy(ahrd.quaternion).multiply(qd); b.copy(pd).applyQuaternion(ahrd.quaternion).add(ahrd.position); }
      else if (s >= 1) { path(b, st(.10, .68, d), ...IN); const into = st(.35, .62, d); w.copy(ph).applyQuaternion(ahr.quaternion).add(ahr.position).multiplyScalar(into); b.add(w); qN.copy(ahr.quaternion).multiply(qh); }
      bap.tumble(t); if (g < .5) { qFree.copy(bap.mesh.quaternion); if (s >= 1) qN.slerpQuaternions(qFree, qN, st(.12, .5, d)); else if (s < .66) qN.copy(qFree).slerp(qUp, edge).slerp(qFlat, lie); else qN.copy(qUp).slerp(qFlat, lie).slerp(qFree, st(.80, 1, s)); }
      bap.put(b.x, b.y, b.z, R, o > .9 ? 0 : 1); bap.mesh.quaternion.copy(qN);
      // ---- the thread, and the machine that reads it
      crowd.vis(st(.10, .5, s) * wet * .9); crowd2.vis(st(.52, .85, g) * (1 - st(.1, .4, o)));
      if (nuc.visible) {
        const near = k > .035, dv = inN; dnaA.vis(near ? dv : 0); dnaB.vis(dv); dnaB.geometry.instanceCount = Math.min(chain.length, 2 * Math.ceil(1.35 / k / M.grip.unit)); dnc.vis(dv); uSq.value = st(.66, .88, o); uFar.value = near ? NEAR : -1;   // (the near pieces are the fine ones: the plain ones leave them out)
       
        const x = mix(13, 36, st(.34, .92, o)), on = st(.10, .38, o), H = 4.6 * st(.24, .40, o) * (1 - st(.80, .93, o)); read.position.set(x + 9 * (1 - on), 4.6 + 15 * (1 - on), 11 * (1 - on)); read.rotation.set(PI + .5 * (1 - on), 0, .4 * (1 - on)); pol.vis(st(.10, .28, o) * (1 - st(.80, .92, o))); pol.rotation.set(.02 * Math.sin(.9 * t), .02 * Math.sin(.7 * t + 1), 0);
        v.set(x, 0, 0).applyQuaternion(nuc.quaternion).add(HOME).sub(c).multiplyScalar(k); uPol.value.set(v.x, v.y, v.z, 0); v.set(1, 0, 0).applyQuaternion(nuc.quaternion); uPolX.value.set(v.x, v.y, v.z, 6.5 * k); v.set(0, 1, 0).applyQuaternion(nuc.quaternion); uPolY.value.set(v.x, v.y, v.z, H * k);
        const wv = st(.02, .34, o); uWave.value.set(mix(-15, 3, wv) * k, 5 * k, .55 * st(0, .05, o) * (1 - st(.30, .42, o)), 0); rna.visible = o > .36 && o < .93; uRna.value.set(NR * st(.38, .92, o), t, 1 - st(.82, .92, o), 0); }
      const end = st(.90, .985, o); line.vis(end > 0 ? 1 : 0); line.scale.set(end, 1, end); if (o > .985) { dnaB.vis(0); dnc.vis(0); }
      lamp.visible = o > .7; if (lamp.visible) { const l = st(.72, .98, o); lamp.put(0, 0, 0, 0, .085 * l, C.bap, .75 * l); lamp.put(1, 0, 0, .004, .020 * l, '#ffe2c0', .9 * l); lamp.sent(); }
      pocket.set(0, 0, 0).sub(c).multiplyScalar(k); top.copy(b).sub(c).multiplyScalar(k);
    },
    anchors: { bap: () => [top.x, top.y, top.z], ahr: () => [pocket.x - .30, pocket.y + .20, pocket.z + .25], pocket: () => [pocket.x, pocket.y, pocket.z], dna: () => [0, -.1, .1], gene: () => [0, 0, 0] }, labels: [],
    cam: { default: [8, 8, 2.6, 0, 0, 0], bap: J.bap.view, skin: [14, 9, 2.25, 0, .02, 0], receptor: [-10, 6, 2.45, 0, 0, 0], pocket: [6, 7, 1.15, -.07, -.06, .1], free: [-8, 8, 2.0, 0, 0, 0], dna: [6, 6, 2.35, 0, 0, 0], gene: [-4, 8, 2.3, 0, 0, 0], join: J.gene.view },
    controls: [],
  });
};
SETS.entry.prep = ms => MODELS.prep('entry heroes', ms);
