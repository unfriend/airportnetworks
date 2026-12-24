// entry: one molecule from burnt toast goes through a cell's skin, is caught by the AH receptor, and a gene is read (src/SPEC.md, section 4; notes/entry.md). Everything stands in
// one space in nanometres (root), made of real structures (src/models/entry.py, data/entry.bin): the membrane above, under it the receptor with its minders (8QMO); then, behind a
// dark moment, the nucleus: the receptor with ARNT on DNA (8XS8), the thread going on both ways as B-DNA, RNA polymerase II (5FLM). `look at` c and the scale k say how it lies in the set.
SETS.entry = K => {
  const set = K.newSet('entry'), f = FX.of(set), A = STAND(K, set), C = EXPO.colours, J = EXPO.join, M = MODELS.meta('entry'), geo = n => MODELS.geo('entry', n), g3 = () => new THREE.Group(), V = (...a) => new THREE.Vector3(...a), V4 = (...a) => ({ value: new THREE.Vector4(...a) }), F1 = v => ({ value: v }), PI = Math.PI;
  const st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, clamp = x => Math.max(0, Math.min(1, x)), quat = o => new THREE.Quaternion(...o.q), rgb = c => { const v = FX.lin(c); return `vec3(${v.map(x => x.toFixed(4)).join(', ')})`; };
  const root = A.root, YM = 13, R = MOL.info('bap').r / 10, K0 = J.bap.r / R, K1 = .13, KG = .018;   // (YM: how high the membrane's middle lies over the pocket, nm; K0: the scale at which the molecule is as large as the chapter before left it)
  let sd = 11; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  // a solid thing of this set: vis() 0 to 1, how much of it has come out of the haze; and near the edge of the ball the scene stands in, all matter goes into the haze
  const EDGE = 'vOn *= uVis * (1.0 - smoothstep(0.88, 1.13, length(vP * vec3(0.94, 1.0, 1.0))));';
  function solid(g, parent, o = {}) {
    const uVis = F1(1), e = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, wrap: .22, grain: { tile: 5, scale: 1.05, bump: .10, col: .05, rough: .1 } }, o, { uniforms: Object.assign({ uVis }, o.uniforms), head: 'uniform float uVis;\n' + (o.head || ''), last: (o.last || '') + EDGE })));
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
    at.y += sRoll(at.xz, t) + 0.10 * sin(1.7 * t * (0.6 + 0.8 * h) + ph); at.x += 0.07 * sin(0.9 * t + 1.9 * ph); at.z += 0.07 * cos(1.1 * t + 2.7 * ph); vCol.rgb *= mix(vec3(0.84 + 0.30 * h2), vec3(0.72, 0.62, 0.50) + vec3(0.40, 0.42, 0.40) * fract(h * 53.1 + 0.37 * w), smoothstep(0.02, 0.25, u)); }` };
  const spots = [], PRO = [['aqp', 4.3, -3.6, .7, 3.7], ['glut', -5.3, -2.3, 2.1, 2.4], ['glut', .3, -6.3, 4.4, 2.3]], ZF = 1.5;
  for (let j = 0; j < 12; j++) for (let i = 0; i < 25; i++) { const x = (i - 12) * .80 + (j % 2) * .40 + .16 * (rnd() - .5), z = ZF - j * .74 + .14 * (rnd() - .5); if (x * x / 95 + (z + 2.2) * (z + 2.2) / 62 < 1 && !PRO.some(p => Math.hypot(x - p[1], z - p[2]) < p[4] - .35)) spots.push([x, z, j]); }
  const full = [], back = [], heads = [], chols = []; for (const s of [-1, 1]) for (const [x, z, j] of spots) { const e = [x + (s < 0 ? .37 : 0), 0, z - (s < 0 ? .34 : 0), s, rnd() * 6.283, j ? .66 : 1]; if (j < 2) { (j ? back : full).push(e); if (j === 0 && rnd() < .42) chols.push([x + .40, 0, z - (s < 0 ? .84 : .40), s, rnd() * 6.283]); } else heads.push(e); }
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
  const lay = (name, L, o) => { const g = FX.inst(geo(name), L.length), e = solid(g, skin, o), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array; L.forEach((l, i) => { P.set([l[0], l[1], l[2], 1], 4 * i); _q.setFromEuler(_e.set((rnd() - .5) * .22, name === 'head' || name === 'chol' ? l[4] : -.34 + (rnd() - .5) * .5, (rnd() - .5) * .22 + (l[3] < 0 ? PI : 0), 'ZXY')); Q.set([_q.x, _q.y, _q.z, _q.w], 4 * i); if (l[5]) g.attributes.iTint.array.fill(255 * l[5], 4 * i, 4 * i + 3); }); e.userData = { all: L.length, low: L.filter(l => l[3] < 0).length }; return e; };
  const lipids = lay('lipid', full, LIP), lipids2 = lay('lip2', back, LIP), caps = lay('head', heads, LIP), chol = lay('chol', chols, Object.assign({}, LIP, { move: 'at.y += sRoll(at.xz, uRoll.x); vCol.rgb *= 1.0;', head: 'uniform vec4 uGo, uRoll;\n' + WAVE }));
  const stands = PRO.map(([n, x, z, a]) => { const e = solid(geo(n), skin); e.rotation.y = a; e.userData.p = [x, z]; return e; });
  // further out the skin is seen from afar only: a ball a lipid
  const wide = []; for (let j = 0; j < 27; j++) for (let i = 0; i < 43; i++) { const x = (i - 21) * .80 + (j % 2) * .40 + .2 * (rnd() - .5), z = ZF - j * .74 + .2 * (rnd() - .5); if (Math.hypot(x, z + 1) < 13.2 && x * x / 95 + (z + 2.2) * (z + 2.2) / 62 >= 1) wide.push([x, z]); }
  const uSea = F1(1), sea = A.beads(wide.length, { rough: .5, wrap: .3, uniforms: { uRoll, uSea }, head: 'uniform vec4 uRoll; uniform float uSea;\n#ifdef attribute\n' + WAVE + '#endif\n', move: '{ float h = iAux.y * 6.2832; P.y += sRoll(P.xz, uRoll.x) + 0.12 * sin(1.7 * uRoll.x * (0.6 + 0.8 * iAux.y) + h); col *= 0.86 + 0.28 * iAux.z; }', last: 'vOn *= uSea * (1.0 - smoothstep(0.80, 1.10, length(vP)));' }, skin);
  wide.forEach((q, i) => { sea.put(i, q[0], 2.02, q[1], .47, '#7c93ab', 0); sea.at.iAux[4 * i + 1] = 255 * rnd(); sea.at.iAux[4 * i + 2] = 255 * rnd(); }); sea.sent();
  // sugars on the outer side: short branched chains, on the proteins and on some lipids, each ring turned half round against the one before
  const sugar = []; { const up = V(), ax = V(0, 1, 0), tree = (x, y, z, n, dx, dz) => { const p = V(x, y, z), d = V(dx, 1, dz).normalize(), grow = (p, d, n, i) => { let tw = rnd() * 6.283; for (; n > 0; n--, i++) { up.copy(d); _q.setFromUnitVectors(ax, up); _q2.setFromAxisAngle(ax, tw); _q.multiply(_q2); tw += PI + .5 * (rnd() - .5); sugar.push([p.x + .27 * d.x, p.y + .27 * d.y, p.z + .27 * d.z, _q.x, _q.y, _q.z, _q.w, x, z, i]); p.addScaledVector(d, .52); if (i === 2 && n > 2) grow(p.clone(), V(d.x + .9 * Math.cos(tw), d.y, d.z + .9 * Math.sin(tw)).normalize(), Math.floor(n * .7), i + 1); d.x += .5 * (rnd() - .5); d.z += .5 * (rnd() - .5); d.normalize(); } }; grow(p, d, n, 0); };
    for (const [x, z, n, a, b] of [[3.0, -2.6, 6, -.3, .3], [5.6, -4.6, 5, .5, 0], [-5.9, -1.6, 7, -.4, .2], [-4.3, -3.2, 6, .3, .1], [1.0, -5.4, 6, .2, .2]]) tree(x, 2.7, z, n, a, b); for (let i = 0; i < 10; i++) { const s = spots[30 + Math.floor(rnd() * (spots.length - 30))]; tree(s[0], 2.35, s[1], 2 + Math.floor(rnd() * 3), .8 * (rnd() - .5), .8 * (rnd() - .5)); } }
  const sweet = (() => { const g = FX.inst(geo('sug'), sugar.length), a = new Float32Array(4 * sugar.length); sugar.forEach((l, i) => { g.attributes.iPos.array.set([l[0], l[1], l[2], 1], 4 * i); g.attributes.iQuat.array.set(l.slice(3, 7), 4 * i); a.set([l[7], l[8], l[9], 0], 4 * i); }); g.setAttribute('iRoot', new THREE.InstancedBufferAttribute(a, 4));
    return solid(g, skin, { grain: undefined, wrap: .35, uniforms: { uRoll }, head: '#ifdef attribute\nattribute vec4 iRoot;\n#endif\nuniform vec4 uRoll;\n' + WAVE, move: '{ float s = iRoot.z; at.xz += 0.050 * s * vec2(sin(1.1 * uRoll.x + iRoot.x * 2.0 + 0.4 * s), cos(0.9 * uRoll.x + iRoot.y * 3.0 + 0.3 * s)); at.y += sRoll(iRoot.xy, uRoll.x); }' }); })();

  // ================================================== the receptor, held by its minders ==
  const ha = solid(geo('ha'), root, LIGHTS), hb = solid(geo('hb'), root, LIGHTS), xap = solid(geo('xap'), root, LIGHTS);
  // uCut: a ball that is taken out of the receptor, over its pocket (nm, in the receptor's own frame). Its skin is left out there, and the ball's own inner side is drawn where matter was (the block of numbers says where)
  const uCut = V4(0, 0, 9, 0), vol = (() => { const n = M.vol.n, t = new THREE.Data3DTexture(MODELS.arr('entry', 'cut').slice(), n[0], n[1], n[2]); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
  const ahr = solid(geo('ahr'), root, { uniforms: { uBoth, uCut }, head: LIGHTS.head + 'uniform vec4 uCut; varying vec3 vNm;\n', move: LIGHTS.move + ' vNm = p;', body: 'if (distance(vNm, uCut.xyz) < uCut.w) discard;' });
  const bowl = (() => { const g = new THREE.IcosahedronGeometry(1, 24); g.deleteAttribute('uv'); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let c = 0; c < 3; c++) { const x = p[i + c]; p[i + c] = p[i + 3 + c]; p[i + 3 + c] = x; }
    return solid(g, ahr, { col: '#ffffff', rough: .62, wrap: .25, grain: { tile: 2, scale: .9, bump: .25, col: .12, rough: .1 }, uniforms: { uCut, uVol: { value: vol }, uLo: { value: V(...M.vol.lo) }, uSz: { value: V(...M.vol.n.map(n => n * M.vol.h)) } }, head: 'uniform vec4 uCut; varying vec3 vNm; uniform highp sampler3D uVol; uniform vec3 uLo, uSz;\n', move: 'p = uCut.xyz + p * uCut.w; vNm = p;', grainAt: 'p',
      body: `{ float v = texture(uVol, (vNm - uLo) / uSz).r * 255.0; if (v < 119.0) discard; float in1 = smoothstep(124.0, 152.0, v), deep = smoothstep(150.0, 250.0, v); m.col = mix(${rgb('#22655f')}, mix(${rgb('#6bb3a4')}, ${rgb('#93c9b6')}, deep), in1); float q = clamp((uCut.z - vNm.z) / uCut.w, 0.0, 1.0); float well = smoothstep(0.35, 1.05, length(vNm * vec3(1.0, 1.0, 0.6))); m.open = (0.40 + 0.42 * (1.0 - q * q)) * (0.45 + 0.55 * well); m.sun = (0.45 + 0.35 * smoothstep(-0.5, 0.7, dot(m.n, uKey))) * (0.35 + 0.65 * well); }` }); })();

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
  const read = g3(); nuc.add(read); read.rotation.x = PI; const pol = solid(geo('pol'), read, { grain: { tile: 5, scale: .55, bump: .14, col: .06, rough: .1 } });
  const NR = 78, uRna = V4(0, 0, 0, 0), rna = A.beads(2 * NR, { rough: .5, wrap: .3, uniforms: { uRna }, head: 'uniform vec4 uRna;\n', move: `
  { float i = P.x, s = uRna.x - i, side = P.y, t = uRna.y; on = s > 0.0 ? 1.0 : 0.0; float a = 0.50 * max(s, 0.0), g = min(a / 3.0, 1.0);
    vec3 q = vec3(-2.5, 0.5, -2.8) + vec3(-0.25, 0.15, -1.0) * a * exp(-a * 0.05) + g * vec3(0.9 * sin(0.62 * a + 0.8 * t) + 0.12 * a, 1.0 * sin(0.45 * a - 0.6 * t + 1.0) + 0.24 * a, 0.8 * sin(0.38 * a + 0.5 * t));
    float w = 1.9 * i; P = q + side * 0.34 * vec3(cos(w), sin(w), 0.4 * sin(1.7 * w)); r *= smoothstep(0.0, 2.0, s) * uRna.z; }` }, read);
  for (let i = 0; i < NR; i++) { rna.put(2 * i, i, 0, 0, .27, '#e08aa0', 0); rna.put(2 * i + 1, i, 1, 0, .21, '#f2cfd2', 0); } rna.sent();

  // ============================================================== what else is about ==
  const many = (name, L, parent, o = {}) => { const g = FX.inst(geo(name), L.length), e = solid(g, parent, Object.assign({ grain: undefined, wrap: .4, rough: .82, uniforms: { uRoll }, head: 'uniform vec4 uRoll;\n', move: '{ float h = fract(sin(dot(iPos.xyz, vec3(12.99, 78.23, 37.7))) * 43758.5) * 6.2832, t = uRoll.x; at.xyz += 0.22 * vec3(sin(0.7 * t + h), sin(0.6 * t + 2.3 * h), cos(0.5 * t + 3.1 * h)); vec3 a = vec3(sin(0.23 * t + h), cos(0.19 * t + 2.0 * h), sin(0.17 * t + 3.0 * h)) * 0.10; q = normalize(vec4(q.xyz + a, q.w)); }' }, o)), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array; L.forEach((l, i) => { P.set([l[0], l[1], l[2], l[7] || 1], 4 * i); Q.set(l.slice(3, 7), 4 * i); }); return e; };
  const crowd = Object.entries(M.crowd.at).filter(([k, L]) => L.length).map(([k, L]) => many(k, L, root)), DUSK = { col: '#a295cc' }, NUCS = [[-5.4, 4.4, -7.6, .30, .52, .10, .79], [6.0, 5.4, -8.2, -.36, .20, .62, .67], [5.2, -5.2, -7.8, .62, -.25, .20, .72], [-6.4, -5.4, -8.6, .1, .68, -.5, .52], [.6, 7.2, -9.4, .5, .1, .7, .5], [1.2, -8.2, -10, -.2, .6, .3, .7]];
  const crowd2 = [many('nuc', NUCS, nuc)].concat(Object.entries(M.nucleus.at).filter(([k, L]) => L.length && k !== 'nuc').map(([k, L]) => many(k, L, nuc, DUSK)));
  // small things in the water: salts, sugars, a sense that it is wet and dense
  const NM = 260, motes = A.beads(NM, { rough: .4, wrap: .4, minPx: .7, uniforms: { uRoll }, head: 'uniform vec4 uRoll;\n', move: '{ float h = iAux.y, t = uRoll.x; P += 0.05 * vec3(sin(0.31 * t + 40.0 * h), sin(0.23 * t + 70.0 * h), cos(0.27 * t + 55.0 * h)); P.y = mod(P.y + uRoll.z + 1.1, 2.2) - 1.1; float e = 1.0 - smoothstep(0.7, 1.05, length(P)); r *= e * uRoll.w; }' }, set.group);
  for (let i = 0; i < NM; i++) { const a = rnd() * 6.283, y = 2 * rnd() - 1, q = 1.05 * Math.cbrt(rnd()), s = Math.sqrt(1 - y * y); motes.put(i, q * s * Math.cos(a), q * y, Math.min(q * s * Math.sin(a), .3 * rnd()) - .1, .0028 + .0042 * rnd() * rnd(), rnd() < .5 ? '#6f8f92' : '#9a9377', 0); motes.at.iAux[4 * i + 1] = 255 * rnd(); } motes.sent();
  const bap = MOL.hero(K, set, 'bap', { parent: root }); bap.mat.uniforms.uMore.value.z = .2;
  // the gate into the nucleus: the ring of a nuclear pore, eight times the one spoke, in the hole where the two skins of the nucleus join
  const gate = g3(); set.group.add(gate); const ring = many('pore', Array.from({ length: 8 }, (_, i) => [0, 0, 0, 0, 0, Math.sin(PI * i / 8), Math.cos(PI * i / 8)]), gate, { move: '', rough: .6, col: '#8d93a8' });
  const hull = solid(new THREE.LatheGeometry([[84, 13], [66, 13], [61, 12.6], [56, 11], [52, 7.6], [50, 3], [50, -3], [52, -7.6], [56, -11], [61, -12.6], [66, -13], [84, -13]].map(([x, y]) => new THREE.Vector2(x, y)), 72).rotateX(PI / 2), gate, { col: '#8c7f86', rough: .6, side: THREE.DoubleSide, grain: { tile: 4, scale: .8, bump: .3, col: .2, rough: .1 } });
  // the last picture: the thread, upright and fine, and one point of orange light on it (genome.js begins with the same)
  const FIB = { uniforms: {}, head: '', move: '', last: '' };
  // the thread from near: DNA (2 nm) round its spools, the nucleosomes (11 nm), a turn and a half each; about the gene in the middle it lies open. uFib: how far it is wound, from the middle outwards; how far it has been drawn in; the time; how much of it there is.
  // entry.js ends and genome.js begins with it: the same lines stand in both, since each set also runs alone
  const uFib = V4(0, 0, 0, 0), fibre = (() => {
    const NS = 19, SEG = 900, R = .0165, Q = [], spools = [], pos = [], nor = [], col = [], un = [], ix = [], cD = FX.lin(C.dna), cH = ['#8a7cb8', '#7a83b4', '#9a80ad'].map(FX.lin);
    for (let s = -NS; s <= NS; s++) { if (!s) { Q.push(V(0, -.05, 0), V(0, 0, 0), V(0, .05, 0)); continue; } const y = Math.sign(s) * (.055 + .060 * Math.abs(s)), f = 2.1 * s, b = V(Math.cos(f), 0, Math.sin(f)), a = V(-b.z, 0, b.x), c = V(0, y, 0).addScaledVector(b, .004); spools.push([c, b, a, y, s]); for (let k = 0; k <= 16; k++) { const h = (-95 + 550 * k / 16) * Math.PI / 180; Q.push(c.clone().addScaledVector(b, R * Math.cos(h)).addScaledVector(a, .0150 * (k / 16 - .5)).add(V(0, R * Math.sin(h), 0))); } }
    const way = new THREE.CatmullRomCurve3(Q, false, 'centripetal'); way.arcLengthDivisions = 3000; const L = way.getLength(), g = new THREE.TubeGeometry(way, SEG, .0043, 6), gp = g.attributes.position.array, gn = g.attributes.normal.array, w = V();
    for (let i = 0; i <= SEG; i++) { way.getPointAt(i / SEG, w); let sp = null, d = 1; for (const q of spools) { const e = q[0].distanceTo(w); if (e < d) { d = e; sp = q; } } for (let j = 0; j <= 6; j++) { const v = 3 * (7 * i + j), h = j / 6 * 2 * Math.PI; pos.push(gp[v], gp[v + 1], gp[v + 2]); nor.push(gn[v], gn[v + 1], gn[v + 2]); const out = d < .03 ? (gn[v] * (w.x - sp[0].x) + gn[v + 1] * (w.y - sp[0].y) + gn[v + 2] * (w.z - sp[0].z)) / d : 1; col.push(...cD.map(x => x * (.62 + .38 * Math.max(0, out)))); un.push(.0043 * Math.cos(h), 1.25 * (2 * i / SEG - 1), .0043 * Math.sin(h), i / SEG * L); } }
    ix.push(...g.index.array); const ball = new THREE.SphereGeometry(1, 11, 7), B = ball.attributes.position.array;
    for (const [c, b, a, y, s] of spools) { const o = pos.length / 3, t = cH[(s + 3 * NS) % 3]; for (let i = 0; i < B.length; i += 3) { const u = Math.sign(B[i + 1]) * Math.pow(Math.abs(B[i + 1]), .75); w.copy(c).addScaledVector(b, .0138 * B[i]).addScaledVector(a, .0112 * u); pos.push(w.x, w.y - .0138 * B[i + 2], w.z); w.set(0, -B[i + 2] / .0138, 0).addScaledVector(b, B[i] / .0138).addScaledVector(a, B[i + 1] / .0112).normalize(); nor.push(w.x, w.y, w.z); col.push(...t.map(x => x * (.45 + .55 * Math.abs(u)))); un.push(0, y, 0, -1); } for (const i of ball.index.array) ix.push(o + i); }
    const G3 = new THREE.BufferGeometry(); G3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G3.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G3.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G3.setAttribute('aUn', new THREE.Float32BufferAttribute(un, 4)); G3.setIndex(ix);
    const e = new THREE.Mesh(G3, FX.solid(set, { geo: G3, rough: .6, wrap: .25, uniforms: Object.assign({ uFib }, FIB.uniforms), head: '#ifdef attribute\nattribute vec4 aUn;\n#endif\nuniform vec4 uFib; varying vec3 vCord;\n' + FIB.head, move: `{
  float g = smoothstep(0.0, 0.40, uFib.x * 1.65 - abs(p.y)); p = mix(aUn.xyz, p, g); vCord = vec3(aUn.w, p.y, g); float q = abs(p.y) - uFib.y, h = 0.6 * sin(0.21 * uFib.z + 2.3 * p.y) * g, ch = cos(h), sh = sin(h); p.xz = mat2(ch, sh, -sh, ch) * p.xz; n.xz = mat2(ch, sh, -sh, ch) * n.xz;
  p.y = sign(p.y) * (uFib.y > 0.0 ? max(q, 0.0) : abs(p.y)); p.xz *= uFib.w; vCol.rgb = mix(vCol.rgb, ${rgb(C.bap)}, 0.8 * exp(-p.y * p.y / 0.0012) * step(0.0, aUn.w));
  ${FIB.move}
  p.x += 0.0030 * sin(0.42 * uFib.z + 26.6 + 1.6 * p.y) * (0.3 + abs(p.y)) * uFib.x * uFib.w; }`, last: 'vOn *= 1.0 - smoothstep(0.75, 1.10, abs(vP.y));' + FIB.last, body: 'if (vCord.x >= 0.0) { float u = 6.2832 * mix(vCord.y / 0.0072, vCord.x / 0.0085, step(0.5, vCord.z)); m.open *= 0.84 + 0.16 * cos(u) * abs(2.0 * vCord.z - 1.0); }' })); e.frustumCulled = false; e.name = 'fibre'; set.group.add(e); return e; })();
  const lamp = A.glow(2, { light: 1 }, set.group);
  // the other threads of the genome, loose, before they are reeled in: where each hangs (x, z), its colour, how much of it the haze lets through. entry.js ends and genome.js begins with them: the same lines stand in both, since each set also runs alone
  const LOOSE = { seen: .24, at: Array.from({ length: 24 }, (_, c) => { const h = k => { const x = Math.sin(c * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; return [(c - 14) * .083 + .07 * (h(1) - .5), -.30 - .62 * h(2)]; }), tone: c => ['#6f7fae', '#8a7bb0', '#a08aa6', '#7a86a6'][(c * 3 + (c >> 2)) % 4] };
  const LS = LOOSE.at, uSeen = F1(0), loose = (() => { const g = FX.inst(new THREE.CylinderGeometry(.0026, .0026, 2.3, 5, 10), LS.length), e = new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .66, wrap: .18, uniforms: { uRoll, uSeen }, head: 'uniform vec4 uRoll; uniform float uSeen;\n', move: 'at.x += 0.0030 * sin(0.42 * uRoll.x + 1.9 * iTint.a * 255.0 + 1.6 * p.y) * (0.3 + abs(p.y));', last: 'vOn *= uSeen * (1.0 - smoothstep(0.75, 1.10, abs(vP.y)));' }));
    LS.forEach(([x, z], c) => { g.attributes.iPos.array.set([x, 0, z, c === 14 ? 0 : 1], 4 * c); FX.lin(LOOSE.tone(c)).forEach((q, k) => { g.attributes.iTint.array[4 * c + k] = 255 * Math.sqrt(q); }); g.attributes.iTint.array[4 * c + 3] = c; }); e.frustumCulled = false; set.group.add(e); return e; })();

  // ================================================================ how it goes ==
  const mA = { top: '#0d2024', low: '#081114', pool: '#2b5a61', size: .95, up: .08 }, mB = { top: '#12122a', low: '#090914', pool: '#3a3763', size: .95, up: .08 }, mood = { top: '#0c1a1e', low: '#070d10', pool: '#214750', size: .85, up: .1 }, live = FX.moodOf(mood), liveA = FX.moodOf(mA).slice(), liveB = FX.moodOf(mB).slice();
  const c = V(), b = V(), v = V(), w = V(), qh = quat(M.hold.bap), ph = V(...M.hold.bap.p), qd = quat(M.grip.bap), pd = V(...M.grip.bap.p), qBack = quat(M.grip.back), pBack = V(...M.grip.back.p), qInv = qBack.clone().invert(), pInv = pBack.clone().negate().applyQuaternion(qInv), qAt = new THREE.Quaternion(), pAt = V(), qTo = new THREE.Quaternion(), pTo = V(), qN = new THREE.Quaternion(), qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(.25, .5, PI / 2 - .12)), qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25, .35, .08)), qFree = new THREE.Quaternion(), pocket = V(), top = V(), midD = V(), ARN = [0, 0, 0], PLA = [0, 0, 0], tell = (o, m, x, y, z) => { v.set(x, y, z).applyQuaternion(m.quaternion).add(m.position).sub(c).multiplyScalar(root.scale.x); o[0] = v.x; o[1] = v.y; o[2] = v.z; };
  const jig = (e, t, k, a = 1) => { e.rotation.set(.020 * a * Math.sin(.9 * t + k), .024 * a * Math.sin(.7 * t + 2 * k), .018 * a * Math.sin(1.1 * t + 3 * k)); };
  const path = (o, x, ...P) => { const n = P.length - 1, y = Math.max(0, Math.min(.99999, x)) * n, i = Math.floor(y), u = y - i, a = P[Math.max(0, i - 1)], p = P[i], q = P[i + 1], d = P[Math.min(n, i + 2)]; for (const k of ['x', 'y', 'z']) o[k] = .5 * (2 * p[k] + (q[k] - a[k]) * u + (2 * a[k] - 5 * p[k] + 4 * q[k] - d[k]) * u * u + (3 * p[k] - a[k] - 3 * q[k] + d[k]) * u * u * u); return o; };
  const bell = g => st(.26, .46, g) * (1 - st(.54, .78, g));   // (the dark moment between the cytosol and the nucleus)
  const ZB = ZF + .42, WAIT = V(-2.4, 4.6, 5.2), DROP = [V(-.3, .15, ZB), V(-.3, -2.2, ZB), V(-1.3, -5.0, 3.0), V(-2.2, -7.2, 4.6), V(WAIT.x, WAIT.y - YM, WAIT.z)], IN = [WAIT, V(-1.3, 2.4, 4.6), V(0, .5, 3.0), V(0, 0, 1.2), V(0, 0, 0)];

  return Object.assign(set, {
    params: { entry_slip: 0, entry_dock: 0, entry_free: 0, entry_go: 0, entry_grip: 0, entry_on: 0 }, mood,
    update(S, t) {
      const s = S.entry_slip, d = S.entry_dock, fr = S.entry_free, g = S.entry_go, gr = S.entry_grip, o = S.entry_on, wet = 1 - st(.02, .18, g), inN = st(.66, .88, g);
      // ---- the molecule goes through the skin
      const down = st(.68, 1, s), big = st(.03, .42, s); let k = Math.exp(mix(Math.log(K0), Math.log(K1), big));
      const ym = roll(-.3, ZB, t), lie = st(.44, .56, s) * (1 - st(.64, .76, s)), edge = st(.24, .40, s);
      if (s <= 0) b.set(0, 6.4, 0); else if (s < .66) b.set(mix(0, -.3, st(0, .3, s)) + .35 * Math.sin(.8 * t) * lie, mix(mix(6.4, 3.2, st(0, .36, s)), .15, st(.32, .56, s)) + ym * st(.3, .4, s), mix(0, ZB, st(0, .3, s))); else { path(b, st(.60, 1.04, s) * 1.02 - .02, ...DROP); b.x += .35 * Math.sin(.8 * t) * lie; b.y += ym * (1 - st(.7, .85, s)); }
      b.y += YM;
      // ---- where we look, and how near
      c.set(mix(0, .2, big), YM + mix(6.4, .25, big), mix(0, -.6, big)).lerp(v.set(.9, 1.1, 0), down).lerp(v.set(.5, .6, 0), st(.1, .8, d)).lerp(v.set(.2, .1, -.2), st(.1, 1, fr));
      k *= mix(1, 1.12, st(0, .6, d)) * mix(1, 1.10, st(0, .8, fr)); const tilt = mix(TILT, -PI / 2, st(.60, .95, o));
      midD.set(mix(-1.3, 6, st(.06, .36, o)), mix(3.2, 3.0, st(.06, .36, o)) * (1 - st(.62, .9, o)), 0); midD.x = mix(midD.x, 24, st(.45, .85, o)); w.copy(midD).applyAxisAngle(v.set(0, 0, 1), tilt).add(HOME); c.lerp(w, st(.45, .95, g));
      k = mix(k, .118, st(.4, .95, g)); { const wide = st(0, .38, g) * (1 - st(.54, 1, g)); if (wide > 0) k = Math.exp(mix(Math.log(k), Math.log(KG), wide)); } k = Math.exp(mix(mix(Math.log(k), Math.log(.060), st(.06, .36, o)), Math.log(.004), st(.68, .97, o)));
      root.scale.setScalar(k); root.position.copy(c).multiplyScalar(-k); uRoll.value.set(t, k, .02 * t + .9 * down + .5 * g, Math.max(.35, Math.min(1, 2.2 - 5 * k)) * (1 - st(.7, .9, o)) * (1 - .85 * bell(g)));
      // ---- light: water, a dark moment, the nucleus
      const dark = bell(g), n = st(.40, .60, g); for (let i = 0; i < live.length; i++) live[i] = mix(liveA[i], liveB[i], n) * (i < 9 ? 1 - .45 * dark : 1);
      { const q = st(.80, .98, o); f.uGain.value.set(mix(1.02 - .45 * dark, 1.25, q), mix(1.0 - .45 * dark, .85, q), .85 - .2 * dark - .05 * q, 1.05); f.fog(mix(2.35, 3.2, q), mix(.85, .7, q)); loose.visible = q > 0 && !(S.genome_a > .97); uSeen.value = q * LOOSE.seen; }   // (it ends in the light the next chapter begins in)
      gate.visible = g > .16 && g < .74; if (gate.visible) { const q = st(.16, .34, g) * (1 - st(.60, .74, g)); gate.scale.setScalar(KG); gate.position.set(.02, .03, mix(-.95, 1.05, .5 * st(.10, .78, g) + .5 * clamp((g - .10) / .68))); gate.rotation.set(-.30, .42 - .5 * g, .3 * g); ring.vis(q); hull.vis(q); }
      // ---- the skin
      const seen = .55 * st(0, .09, s) + .45 * st(.05, .30, s); skin.visible = s > 0 && (YM - c.y) * k < 1.45 && fr < .02; if (skin.visible) {   // (from afar the skin is small and lies far below; by the time the molecule reaches it both have the one scale)
        if (big < 1) { const ks = Math.exp(mix(Math.log(.088), Math.log(K1), big)); skin.scale.setScalar(ks / k); skin.position.set(c.x + mix(0, -.2 * K1, big) / k, c.y + mix(-.74, -.25 * K1, big) / k, c.z + mix(-.30, .6 * K1, big) / k); } else { skin.scale.setScalar(1); skin.position.set(0, YM, 0); }
        const up = (YM - c.y) * k; for (const e of [lipids, lipids2, caps, chol]) { const g = e.geometry; g.instanceCount = up > (e === caps ? .64 : .82) ? e.userData.low : e.userData.all; }   // (once its upper side has gone up into the haze only the lower one is drawn)
        lipids.vis(seen); lipids2.vis(seen); caps.vis(seen); chol.vis(seen); stands.forEach((e, i) => { const [x, z] = e.userData.p; e.vis(seen); e.position.set(x, roll(x, z, t), z); e.rotation.z = .03 * Math.sin(.6 * t + i); }); sweet.vis(up > .60 ? 0 : seen); uSea.value = seen; sea.visible = s < .55;
        uGo.value.set((b.x - c.x) * k, (b.y - c.y) * k, (b.z - c.z) * k, .30 * k * st(.30, .40, s) * (1 - st(.80, .86, s))); }
      // ---- the receptor and its minders
      const come = st(.81, .88, s), held = come * (1 - st(.15, .95, fr)); uBoth.value = g < .5 ? 1 - st(0, .4, fr) : st(.55, 1, gr);
      const away = st(0, 1, fr) * fr; ha.vis(held); hb.vis(held); xap.vis(held); ahr.vis(g < .5 ? come : 0);
      if (come > 0) {
        jig(ha, t, 1); jig(hb, t, 1.2); jig(xap, t, 4); ha.position.set(6.5 * away, 4.5 * away, -6 * away); ha.rotation.z -= .5 * away; hb.position.set(7.5 * away, 6 * away, -7.5 * away); hb.rotation.z -= .4 * away; xap.position.set(-6.5 * away, -5.5 * away, -4.5 * away); xap.rotation.z -= .6 * away; }
      // ---- the pocket opens, takes it, closes
      const open = st(0, .30, d) * (1 - st(.80, 1, d)), Rc = 1.42; uCut.value.set(.10, .02, mix(Rc + 1.9, Rc - .17, open), open > .001 ? Rc : 0); bowl.visible = open > .001;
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
      else if (s >= 1) { path(b, st(0, .55, d), ...IN); { const q = 1 - st(0, .3, d); b.x += .5 * q * Math.sin(.42 * t); b.y += .4 * q * Math.sin(.33 * t); } const into = st(.28, .53, d); w.copy(ph).applyQuaternion(ahr.quaternion).add(ahr.position).multiplyScalar(into); b.add(w); qN.copy(ahr.quaternion).multiply(qh); }
      bap.tumble(t); if (g < .5) { qFree.copy(bap.mesh.quaternion); if (s >= 1) qN.slerpQuaternions(qFree, qN, st(.10, .44, d)); else if (s < .66) qN.copy(qFree).slerp(qUp, edge).slerp(qFlat, lie); else qN.copy(qUp).slerp(qFlat, lie).slerp(qFree, st(.80, 1, s)); }
      { const h = S.hall_a || 0, wait = s <= 0 && h > .05 && S.entry_a < .97; bap.put(b.x, b.y, b.z, R * (h > 0 ? 1.004 : 1), o > .9 || wait ? 0 : 1); }   // (the chapter before leaves the same molecule here: ours takes its place at once, when this set is fully lit) bap.mesh.quaternion.copy(qN);
      // ---- the thread, and the machine that reads it
      { const q = st(.85, .97, s) * wet * .85, w2 = st(.70, .95, g) * (1 - st(.1, .4, o)) * .62; for (const e of crowd) e.vis(q); for (const e of crowd2) e.vis(w2); }
      if (nuc.visible) {
        const near = k > .035, dv = inN; dnaA.vis(near ? dv : 0); dnaB.vis(dv); dnaB.geometry.instanceCount = Math.min(chain.length, 2 * Math.ceil(1.35 / k / M.grip.unit)); dnc.vis(dv * (1 - st(.905, .925, o))); uSq.value = st(.76, .90, o); uFar.value = near ? NEAR : -1;   // (the near pieces are the fine ones: the plain ones leave them out)
       
        const x = mix(13, 36, st(.34, .92, o)), on = st(.10, .38, o), H = 1.1 * st(.24, .40, o) * (1 - st(.78, .89, o)); read.position.set(x + 9 * (1 - on), 4.6 + 15 * (1 - on), 11 * (1 - on) - 9 * st(.76, .88, o)); read.rotation.set(PI + .5 * (1 - on), 0, .4 * (1 - on)); pol.vis(st(.10, .28, o) * (1 - st(.80, .92, o))); pol.rotation.set(.02 * Math.sin(.9 * t), .02 * Math.sin(.7 * t + 1), 0);
        v.set(x, 0, 0).applyQuaternion(nuc.quaternion).add(HOME).sub(c).multiplyScalar(k); uPol.value.set(v.x, v.y, v.z, 0); v.set(1, 0, 0).applyQuaternion(nuc.quaternion); uPolX.value.set(v.x, v.y, v.z, 6 * k); v.set(0, 1, 0).applyQuaternion(nuc.quaternion); uPolY.value.set(v.x, v.y, v.z, H * k);
        const wv = st(.02, .34, o); uWave.value.set(mix(-15, 3, wv) * k, 5 * k, .55 * st(0, .05, o) * (1 - st(.30, .42, o)), 0); rna.visible = o > .36 && o < .93; uRna.value.set(NR * st(.38, .92, o), t, 1 - st(.82, .92, o), 0); }
      if (arnt.visible) tell(ARN, arnt, .8, 5.6, 1.5); if (nuc.visible) { v.set(4, -6.5, 4).add(read.position).applyQuaternion(nuc.quaternion).add(HOME).sub(c).multiplyScalar(k); PLA[0] = v.x; PLA[1] = v.y; PLA[2] = v.z; }
      const end = st(.85, .91, o); w.copy(c).sub(HOME).applyAxisAngle(v.set(0, 0, 1), -tilt); w.y = w.z = 0; w.applyAxisAngle(v, tilt).add(HOME).sub(c).multiplyScalar(k);   // (w: the point of the thread nearest to the middle)
      const taken = S.genome_a > .97; fibre.visible = end > 0 && !taken; uFib.value.set(st(.925, 1, o), 0, t, 1);   // (taken: the next chapter's own thread stands here now)
      fibre.scale.set(end, 1, end); fibre.position.copy(w); fibre.rotation.z = tilt + PI / 2; if (o > .925) { dnaB.vis(0); dnc.vis(0); }
      lamp.visible = o > .7 && !taken; if (lamp.visible) { const l = st(.72, .98, o); lamp.put(0, w.x, w.y, w.z, .085 * l, C.bap, .75 * l); lamp.put(1, w.x, w.y, w.z + .004, .020 * l, '#ffe2c0', .9 * l); lamp.sent(); }
      pocket.set(0, 0, 0).sub(c).multiplyScalar(k); top.copy(b).sub(c).multiplyScalar(k);
    },
    anchors: { bap: () => [top.x, top.y, top.z], ahr: () => [pocket.x - .30, pocket.y + .20, pocket.z + .25], pocket: () => [pocket.x, pocket.y, pocket.z], dna: () => [0, -.1, .1], gene: () => [0, 0, 0], hold: () => [pocket.x + .42, pocket.y + .34, pocket.z + .28], arnt: () => ARN, pol: () => PLA, bapn: () => [top.x + .03, top.y + .16, top.z] },
    labels: [['bapn', 'lbl.bap', S => st(.1, .2, S.entry_slip) * (1 - st(.70, .80, S.entry_slip))], ['ahr', 'lbl.ahr', S => st(.96, 1, S.entry_slip) * (1 - st(.2, .5, S.entry_go))], ['hold', 'lbl.hold', S => st(.96, 1, S.entry_slip) * (S.entry_dock < .02 || S.entry_dock > .98 ? 1 : 0) * (1 - st(.5, .8, S.entry_free))], ['arnt', 'lbl.arnt', S => st(.9, 1, S.entry_go) * (1 - st(.02, .10, S.entry_on))], ['pol', 'lbl.pol', S => st(.40, .55, S.entry_on) * (1 - st(.70, .80, S.entry_on))]].map(([at, k, alpha]) => ({ text: () => [T(k).replace(/<[^>]*>/g, ''), ''], at, alpha })),
    cam: { default: [8, 8, 2.6, 0, 0, 0], bap: J.bap.view, skin: [16, 8, 1.75, .02, .02, .05], receptor: [-10, 6, 2.45, 0, 0, 0], pocket: [-24, 3, 1.15, -.05, .02, .1], free: [-8, 8, 2.0, 0, 0, 0], dna: [6, 6, 2.35, 0, 0, 0], gene: [-4, 8, 2.3, 0, 0, 0], join: J.gene.view },
    controls: [{ key: 'view', label: T('entry.view'), options: ['skin', 'receptor', 'pocket', 'dna', 'gene'].map(k => [k, T('entry.v.' + k)]) }, { key: 'step', label: T('entry.step'), options: [['b', T('entry.w.b')], ['a', T('entry.w.a')]] }],
    // (each place at two moments: before and after what happens there)
    explore(c) { const a = c.step === 'a', n = ['skin', 'receptor', 'pocket', 'dna', 'gene'].indexOf(c.view), i = n < 0 ? 0 : n; return { entry_slip: i ? 1 : a ? .24 : .56, entry_dock: i < 1 ? 0 : i === 1 ? (a ? 0 : 1) : i === 2 ? (a ? .36 : .69) : 1, entry_free: i > 2 ? 1 : i === 1 && !a ? .42 : 0, entry_go: i > 2 ? 1 : 0, entry_grip: i > 3 || (i === 3 && !a) ? 1 : i === 3 ? .5 : 0, entry_on: i === 4 ? (a ? .24 : .62) : 0 }; },
  });
};
// (where the page has its panel on the left, the picture moves to the right of it)
SETS.entry.fit = { skin: [0, 0, .1, -.26, 0, 0], receptor: [0, 0, .2, -.28, 0, .05], pocket: [0, 0, .12, -.19, 0, -.09], free: [0, 0, 0, -.18, 0, .03], dna: [0, 0, .1, -.28, 0, 0], gene: [0, 0, .2, .16, -.12, 0] };
SETS.entry.prep = ms => MODELS.prep('entry heroes', ms);
