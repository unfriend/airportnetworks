// Two sets of people. crowd: a paved square at blue hour, full; one woman in it lights from within (her light stands at
// join.rare, where the next picture has the disease gene), then the square opens out to the horizon and one in every facts.oneIn
// lights up, near ones first. team: the institute's people, each from one point of light (join.embed) to a figure on a dark matt
// floor, threads of light from chest to chest; as the set goes the bodies fall dark and their lights stay.
// The people, where they stand and the shade baked for them: src/models/crowd.mjs, notes/crowd.md and notes/team.md.
//   FOLK.ready(which, ms)   joins the people of 'c' (the square), 't' (the team) or 'ts' (the team, plainer, for the floor's mirror) to one
//                           mesh, a slice a step; true when done
//   FOLK.mesh(which)        that mesh's geometry, in metres: position, aN, aUv (into the pictures of folds, paint and shade), aCol, aBake (open,
//                           sun, no light through, and in the square how much of her light it sees), aLit (how far from their own heart, of
//                           1.6 m; when they light up, 255 never; who; which part), aFoot (where they stand, mm)
//   FOLK.pick(set, o)       FX.solid for it (o.move, o.body and the rest as there); FOLK.last(material, line): what it ends with
const FOLK = (() => {
  const done = {}, jobs = {}; let figs = null;
  const bearing = (a, b, w) => { let x = a / 127, y = b / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; let l = Math.hypot(x, y, z); const n = [x / l, y / l, z / l], c = Math.cos(w * Math.PI / 128), s = Math.sin(w * Math.PI / 128), X = Math.abs(n[1]) < .9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]]; l = Math.hypot(...X); for (let i = 0; i < 3; i++) X[i] /= l; const Y = [n[1] * X[2] - n[2] * X[1], n[2] * X[0] - n[0] * X[2], n[0] * X[1] - n[1] * X[0]]; return [X.map((v, i) => v * c + Y[i] * s), Y.map((v, i) => v * c - X[i] * s)]; };   // (src/models/crowd.mjs has this line too)
  // everybody once, as they were made. The file keeps a point as the step from the one before it and a corner as how far back its point lies.
  // For the near ones it has no normals and no places in the pictures: both follow from the points
  function* unpack() {
    const A = n => MODELS.arr('crowd', n), M = MODELS.meta('crowd'), [SW, SH, TEXEL, FINE] = M.sheet, rn = A('r_n'), ri = A('r_is'), see = A('k_see'), as = A('k_as'), from = A('k_from'), put = A('k_at'), [P, I, Q] = ['p', 'i', 'q'].map(k => [0, 1, 2].map(i => A(k + i))), [nk, ak, tk] = ['n', 'a', 't'].map(k => [0, 1, 2].map(i => i && A(k + i))), out = []; let chart = 0;
    const NU = Math.round((SW - 4) / SW * 65535), NV = Math.round((SH - 4) / SH * 65535);   // (the corner of the pictures that changes nothing)
    for (const f of M.figs) {
      const both = [];
      for (let l = 0; l < 3; l++) {
        if (!f.lv[l]) { both.push(null); continue; }
        const [v0, nv, i0, ni, r0, nr] = f.lv[l], q = [0, 0, 0], src = P[l], ix = I[l], raw = new Int16Array(3 * nv), of = new Uint16Array(ni); let hi = 0;
        for (let i = 0; i < 3 * nv; i++) raw[i] = q[i % 3] += src[3 * v0 + i];
        for (let i = 0; i < ni; i++) { const d = ix[i0 + i]; of[i] = hi - d; if (!d) hi++; }
        if (l) { const n1 = nk[l], nor = new Float32Array(3 * nv); for (let v = 0; v < nv; v++) { let x = n1[2 * (v0 + v)] / 127, y = n1[2 * (v0 + v) + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; nor[3 * v] = x; nor[3 * v + 1] = y; nor[3 * v + 2] = z; } const uv = new Uint16Array(2 * nv), at = new Uint16Array(nv); for (let v = 0; v < nv; v++) { at[v] = v; uv[2 * v] = NU; uv[2 * v + 1] = NV; } both.push({ n: nv, raw, nor, uv, at, of, first: v0, open: ak[l], tone: tk[l], part: Q[l], idx: of }); continue; }
        const nor = new Float32Array(3 * nv); for (let i = 0; i < ni; i += 3) { const a = 3 * of[i], b = 3 * of[i + 1], c = 3 * of[i + 2], ux = raw[b] - raw[a], uy = raw[b + 1] - raw[a + 1], uz = raw[b + 2] - raw[a + 2], vx = raw[c] - raw[a], vy = raw[c + 1] - raw[a + 1], vz = raw[c + 2] - raw[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const e of [a, b, c]) { nor[e] += nx; nor[e + 1] += ny; nor[e + 2] += nz; } }
        const own = new Int32Array(nv).fill(-1), stamp = new Int32Array(nv).fill(-1), at = [], uv = [], open = [], idx = new Uint16Array(ni); let i = 0;
        for (let r = r0; r < r0 + nr; r++) { const kind = ri[r]; let X, Y, d, x0, y0; if (!kind) { [X, Y] = bearing(see[2 * chart], see[2 * chart + 1], as[2 * chart]); d = TEXEL * FINE[as[2 * chart + 1]]; x0 = put[2 * chart] - from[2 * chart]; y0 = put[2 * chart + 1] - from[2 * chart + 1]; chart++; }
          for (const e = i + 3 * rn[r]; i < e; i++) { const v = of[i]; if (stamp[v] !== r) { stamp[v] = r; own[v] = at.length; at.push(v); open.push(kind ? (kind > 1 ? 70 : 215) : 255); if (kind) uv.push(NU, NV); else { const x = raw[3 * v] / 1000, y = raw[3 * v + 1] / 1000, z = raw[3 * v + 2] / 1000; uv.push(((x * X[0] + y * X[1] + z * X[2]) * d + x0) / SW * 65535, ((x * Y[0] + y * Y[1] + z * Y[2]) * d + y0) / SH * 65535); } } idx[i] = own[v]; } }
        both.push({ n: at.length, raw, nor, uv, at, of, first: v0, open, tone: null, part: Q[0], idx, points: nv });
      }
      out.push(both); yield 0;
    }
    return out;
  }
  function* join(k, plain) {
    if (!figs) figs = yield* unpack();
    const A = n => MODELS.arr('crowd', n), M = MODELS.meta('crowd'), W = A(k + '_where'), I = A(k + '_who'), L = A(k + '_pal'), sun = A(k + '_sun'), red = k === 'c' ? A('c_red') : [], n = W.length / 4, one = e => figs[I[4 * e]][plain ? 2 : I[4 * e + 1]];
    let nv = 0, ni = 0; for (let e = 0; e < n; e++) { nv += one(e).n; ni += one(e).idx.length; }
    const pos = new Float32Array(3 * nv), nor = new Int16Array(2 * nv), uv = new Uint16Array(2 * nv), col = new Uint8Array(4 * nv), bake = new Uint8Array(4 * nv), lit = new Uint8Array(4 * nv), foot = new Int16Array(2 * nv), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let o = 0, w = 0, seen = 0;
    for (let e = 0; e < n; e++) {
      const s = one(e), x = W[4 * e], z = W[4 * e + 1], c = Math.cos(W[4 * e + 2]), d = Math.sin(W[4 * e + 2]), g = W[4 * e + 3] < 0 ? -1 : 1, S = Math.abs(W[4 * e + 3]) / 1000, h = M.figs[I[4 * e]].chest, when = k === 'c' ? I[4 * e + 2] : e, b0 = o, fx = Math.round(1000 * x), fz = Math.round(1000 * z);
      for (let j = 0; j < s.n; j++, o++) {
        const v = s.at[j], a = 3 * v, px = g * s.raw[a] * S, py = s.raw[a + 1] * S, pz = s.raw[a + 2] * S;
        pos[3 * o] = px * c + pz * d + x; pos[3 * o + 1] = py; pos[3 * o + 2] = pz * c - px * d + z;
        // the normal: turned with its owner, and laid out in two numbers
        const nx = g * s.nor[a], ny = s.nor[a + 1], nz = s.nor[a + 2]; let ax = nx * c + nz * d, az = nz * c - nx * d; const q = 1 / (Math.abs(ax) + Math.abs(ny) + Math.abs(az) || 1); ax *= q; let ay = ny * q; az *= q; if (az < 0) { const u = ax; ax = (1 - Math.abs(ay)) * (u < 0 ? -1 : 1); ay = (1 - Math.abs(u)) * (ay < 0 ? -1 : 1); }
        nor[2 * o] = ax * 32767; nor[2 * o + 1] = ay * 32767; uv[2 * o] = s.uv[2 * j]; uv[2 * o + 1] = s.uv[2 * j + 1]; foot[2 * o] = fx; foot[2 * o + 1] = fz;
        const P = s.part[s.first + v], b = 60 * e + 4 * P, tn = s.tone ? Math.sqrt(s.tone[s.first + v] / 196) : 1, dist = Math.hypot(px - g * h[0], py - h[1], pz - h[2]);
        col[4 * o] = Math.min(255, L[b] * tn); col[4 * o + 1] = Math.min(255, L[b + 1] * tn); col[4 * o + 2] = Math.min(255, L[b + 2] * tn); col[4 * o + 3] = L[b + 3];
        bake[4 * o] = s.tone ? s.open[s.first + v] : s.open[j]; bake[4 * o + 1] = plain ? 255 : sun[seen + v]; bake[4 * o + 2] = 255; bake[4 * o + 3] = !plain && seen + v < red.length ? red[seen + v] : 0;
        lit[4 * o] = Math.min(255, dist * 159); lit[4 * o + 1] = when; lit[4 * o + 2] = (e * 97) & 255; lit[4 * o + 3] = P * 16;
      }
      seen += s.points || s.n; const p = s.idx; for (let j = 0; j < p.length; j += 3) { idx[w + j] = p[j] + b0; idx[w + j + 1] = p[j + (g < 0 ? 2 : 1)] + b0; idx[w + j + 2] = p[j + (g < 0 ? 1 : 2)] + b0; }
      w += p.length; yield 0;
    }
    const G = new THREE.BufferGeometry(), at = (n, a, w, norm) => G.setAttribute(n, new THREE.BufferAttribute(a, w, norm));
    at('position', pos, 3); at('aN', nor, 2, true); at('aUv', uv, 2, true); at('aCol', col, 4, true); at('aBake', bake, 4, true); at('aLit', lit, 4, true); at('aFoot', foot, 2); G.setIndex(new THREE.BufferAttribute(idx, 1)); G.userData = { box: [[0, 0, 0], [1, 1, 1]], tris: ni / 3 }; G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return G;
  }
  function ready(k, ms = 8) {
    if (done[k]) return true; const j = jobs[k] || (jobs[k] = MODELS.away('crowd/' + k, () => join(k[0], k.length > 1))()), t = performance.now();
    do { const r = j.next(); if (r.done) { done[k] = r.value; delete jobs[k]; return true; } } while (performance.now() - t < ms);
    return false;
  }
  const mesh = k => { while (!ready(k, 1e9)) { /* (at once, for a page that did not ask first) */ } return done[k]; };
  const own = (m, a) => { m.vertexShader = m.vertexShader.replace('void main()', a + '\nvoid main()'); return m; };
  const last = (m, line) => { m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/, line); return m; };
  // a picture with one number a dot, read as such (a quarter of the memory); near: only ever seen close, so without its smaller sizes
  const grey = (n, near) => { const t = MODELS.tex('crowd', n); t.format = THREE.RedFormat; if (near) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 1; } return t; };
  // folds, seams, faces: from the pictures drawn of the fine figures, in the frame the picture has on the surface (src/models/crowd.mjs reckons with the same)
  const PAINT = `if (gl_FrontFacing) { vec3 N = normalize(vN), e1 = dFdx(vP), e2 = dFdy(vP), a = cross(e2, N), b = cross(N, e1); vec2 d1 = dFdx(vUv), d2 = dFdy(vUv); vec3 X = a * d1.x + b * d2.x, Y = a * d1.y + b * d2.y; float k = inversesqrt(max(max(dot(X, X), dot(Y, Y)), 1e-30)); vec2 s = vec2(texture2D(tNx, vUv).r, texture2D(tNy, vUv).r) * 2.0 - 1.0;
      m.n = normalize(m.n - N + N * sqrt(max(1.0 - dot(s, s), 0.02)) + (X * s.x + Y * s.y) * k); m.col *= texture2D(tTone, vUv).r * 1.3; m.open *= texture2D(tShade, vUv).r; }
    else { m.n = -m.n; float q = smoothstep(0.10, 0.40, abs(dot(normalize(vN), V))); m.sun *= 1.0 - q; m.open *= 1.0 - 0.7 * q; }   // (the inside is dark; at an outline it is only the next dot of the outside)\n`;
  const solid = (set, o) => own(FX.solid(set, Object.assign({ side: THREE.DoubleSide, wrap: .12, uv: true }, o, { uniforms: Object.assign({ tNx: { value: grey('nx', 1) }, tNy: { value: grey('ny', 1) }, tTone: { value: grey('tone', 1) }, tShade: { value: grey('shade', 1) } }, o.uniforms), fhead: 'uniform sampler2D tNx, tNy, tTone, tShade;\n' + (o.fhead || ''), body: PAINT + (o.body || '') })), 'attribute vec4 aLit; attribute vec2 aFoot;');
  const prep = k => ms => MODELS.prep('crowd', ms) && k.every(e => ready(e, ms));
  return { ready, mesh, solid, own, last, grey, prep, free() { for (const k in done) delete done[k]; figs = null; } };
})();

// (the plain person of the stand-ins: the tower's stand-in still builds with it. It goes with that)
const PERSON = (K, A) => { const { THREE } = K, L = '#ffffff';   // one person, 1 high, their feet at 0
  return K.merge([A.part(new THREE.CapsuleGeometry(0.115, 0.26, 4, 10), L, 0, 0.62, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, 0.065, 0.25, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, -0.065, 0.25, 0), A.part(new THREE.SphereGeometry(0.075, 12, 9), L, 0, 0.92, 0),
    A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(0.16), L, 0.17, 0.6, 0), A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(-0.16), L, -0.17, 0.6, 0)]); };

const _red = new THREE.Vector3();
SETS.crowd = function (K) {
  const { THREE } = K, set = K.newSet('crowd'), J = FUTURE_DATA.join, M = MODELS.meta('crowd'), root = new THREE.Group(); set.group.add(root);
  const U = .72 * .155 / M.her[1], H = .155, [X, Y, Z] = J.rare, G = Y - M.her[1] * U, v1 = x => ({ value: x }), V = (...a) => ({ value: new THREE['Vector' + a.length](...a) }), S0 = M.sun, SUN = (l => S0.map(x => x / l))(Math.hypot(...S0)), F1 = x => x.toFixed(4);
  const OX = X - M.her[0] * U, OZ = Z - M.her[2] * U;   // (her light, not her feet, stands at join.rare)
  root.position.set(OX, G, OZ); root.scale.setScalar(U); const f = FX.of(set).gain(1.75, .66, .7);
  const own = { uKey: V(...SUN), uKeyC: V(1.36, .84, .46), uHer: V(X, Y, Z), uOri: V(OX, G, OZ), uRed: v1(0), uGrow: v1(0), uPull: v1(0), uCome: v1(1) };
  // (when a person lights up: a wave outwards, with a swell as it comes; the others stay under her light. And how somebody comes into the
  // city's square: solid, up from where their feet are, each at their own moment, near ones first)
  const HEAD = `uniform vec3 uHer, uOri; uniform float uRed, uGrow, uPull, uCome;\nconst float U = ${U.toFixed(6)};\n#define RED vec3(1.0, 0.055, 0.25)
float wave(float w) { float g = uGrow * 1.02, b = (g - w - 0.05) / 0.05; return smoothstep(w, w + 0.07, g) * (1.0 + 0.7 * exp(-b * b)); }
float grown(float r, float chance) { return smoothstep(0.0, 1.0, clamp((uCome - 0.12 - 0.030 * min(r, 14.0) - 0.22 * chance) / 0.24, 0.0, 1.0)); }
float isle(float r) { return uAR > 0.5 ? 1.0 - smoothstep(0.78, 0.92, r / mix(26.0, 95.0, uGrow)) : 1.0; }\n`;
  // over a real room the square is an island: its edge goes with crowd_grow, and people stand up as it reaches them (isle, above)
  const ISLE = ' vOn *= mix(1.0, 1.0 - smoothstep(0.55, 1.0, length(p.xz) / mix(26.0, 95.0, uGrow)), uAR);';
  // (until her light comes all of it is a hand's breadth nearer in depth than it stands, over the city's own ground)
  const come = own.uCome, over = m => { m.vertexShader = m.vertexShader.replace('fxClip(vP)', 'fxOver(vP)').replace('void main()', 'vec4 fxOver(vec3 a) { vec4 c = fxClip(a); if (uPull > 0.0) { vec4 e = fxClip(a + normalize(fxEye() - a) * uPull); c.z = e.z / e.w * c.w; } return c; }\nvoid main()'); return m; };
  // the last light, low over the horizon: a band laid over the story's backdrop, and in whatever the haze takes; the damp stones give it back
  const BAND = 'vec3 band(float y) { float w = y * y; w = y > 0.0 ? w / 0.0016 : w / 0.020; y = max(y, 0.0); return vec3(0.092, 0.050, 0.025) * exp2(-w) + vec3(0.010, 0.030, 0.060) * exp2(-y * y / 0.045); }\n', hazy = m => { m.vertexShader = m.vertexShader.replace('void main()', BAND + 'void main()').replace(/vBk = fxBack\(([^;]*)\);/, 'vBk = fxBack($1) + band(-normalize(vV).y) * uA * (1.0 - uAR);'); return m; };
  const FAR = `vOn *= 1.0 - smoothstep(${F1(M.haze * .72)}, ${F1(M.haze * .985)}, length(p.xz));`;
  // lit from within: her chest is the lamp. It falls off steeply through the cloth, faces and hair hardly take it, and the evening's own
  // light stays on all of it. (vLit: how far from the heart, m; how lit; how much of her light it sees; how much of its own it shows)
  const folk = new THREE.Mesh(FOLK.mesh('c'), FOLK.solid(set, { geo: FOLK.mesh('c'), uniforms: own, head: HEAD + 'varying vec4 vLit;', grain: { tile: 6, scale: 1, bump: .10, col: .10, rough: 0 }, grainOf: '9.0',
    move: `{ float s = 1.0; if (uCome < 0.999 || uAR > 0.5) { vec2 h = aFoot / 1000.0; s = grown(length(h), aLit.z) * isle(length(h)); if (s <= 0.0) on = 0.0; p.xz = h + (p.xz - h) * s; p.y *= s; } float who = aLit.y, part = floor(aLit.w * 255.0 / 16.0 + 0.5); vLit = vec4(aLit.x * 1.6, who > 0.998 ? 0.0 : who < 0.002 ? uRed : 0.45 * wave(who), who < 0.002 && part < 0.5 ? 0.30 : aBake.w, part < 1.5 || part > 11.5 ? 0.22 : 1.0); }`,
    body: `{ float d = vLit.x, g = vLit.y, nv = clamp(dot(m.n, V), 0.0, 1.0);
      if (g > 0.001) { float in1 = exp(-d * d * 13.0), in2 = exp(-d * 3.0), k = vLit.w, fold = 0.25 + 0.75 * m.open; m.col = mix(m.col, m.col * vec3(1.0, 0.40, 0.55) + vec3(0.02, 0.0, 0.006), min(g, 1.0) * 0.75 * in2 * k);
        m.emi += RED * (g * k * fold * ((0.40 + 0.60 * nv) * (0.60 * in1 + 0.13 * in2) + 0.20 * in2 * (1.0 - nv) * (1.0 - nv))) + vec3(1.0, 0.42, 0.40) * (g * k * in1 * in1 * 0.11 * nv); }
      if (vLit.z > 0.004) { vec3 L = (uHer - vP) / U; float r2 = dot(L, L), nl = max((dot(m.n, L) * inversesqrt(r2) + 0.22) / 1.22, 0.0); m.emi += (m.col * 0.85 + 0.012) * RED * (uRed * vLit.z * nl * 3.9 / (r2 + 0.5)); } }` }));
  over(hazy(folk.material)); folk.frustumCulled = false; root.add(folk);

  // ---- the ground: slabs in courses, a band of setts between flush kerbs, covers, damp; its shade from pictures: near (a centimetre and a half a dot), and further
  const E = M.near.half, ground = (() => {
    const nr = 30, ns = 56, P = [0, 0, 0], I = [], R = M.haze; for (let i = 1; i <= nr; i++) for (let j = 0; j < ns; j++) { const r = R * Math.pow(i / nr, 2.6), a = (j + .5 * (i % 2)) / ns * 2 * Math.PI; P.push(r * Math.cos(a), 0, r * Math.sin(a)); }
    for (let j = 0; j < ns; j++) { I.push(0, 1 + (j + 1) % ns, 1 + j); for (let i = 1; i < nr; i++) { const a = 1 + (i - 1) * ns + j, b = 1 + (i - 1) * ns + (j + 1) % ns, o = i % 2 ? 0 : 1; if (o) I.push(a, b, a + ns, b, b + ns, a + ns); else I.push(a, b, b + ns, a, b + ns, a + ns); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); return g;
  })();
  const floor = new THREE.Mesh(ground, FX.solid(set, { geo: ground, rough: .6, uniforms: Object.assign({ tSun: v1(FOLK.grey('sun')), tOpen: v1(FOLK.grey('open')), tRed: v1(FOLK.grey('red')), tMid: v1(FOLK.grey('mid')), tSpill: v1(FOLK.grey('spill')) }, own),
    grain: { tile: 2, scale: 1, bump: 0, col: 0, rough: 0 }, head: HEAD, last: FAR + ISLE, fhead: BAND + `uniform sampler2D tSun, tOpen, tRed, tMid, tSpill;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`,
    body: `{ vec2 g = (vP.xz - uOri.xz) / U; float far = length(vV) / U, r = length(g), px = far * 0.00085 / max(V.y, 0.06);   // (metres; px: about a dot's length on the ground)
      // what lies here: slabs in courses, and across them a band of setts, a slab's half each way, between two kerb stones laid flush
      vec2 q = vec2(0.966 * g.x - 0.259 * g.y, 0.259 * g.x + 0.966 * g.y); float k = q.y + 4.2, sett = step(k, 0.0) * step(-3.0, k), kerb = step(abs(k - 0.15), 0.15) + step(abs(k + 3.15), 0.15), row = floor(q.y / 0.6), sx = q.x / 0.9 + 0.5 * mod(row, 2.0);
      vec2 size = vec2(0.9, 0.6), id = vec2(floor(sx), row), c = vec2(fract(sx) * 0.9, q.y - row * 0.6);
      if (sett > 0.5) { size = vec2(0.225, 0.15); float w = floor(q.y / 0.15), s = q.x / 0.225 + 0.5 * mod(w, 2.0); id = vec2(floor(s), w + 0.37); c = vec2(fract(s) * 0.225, q.y - w * 0.15); }
      if (kerb > 0.5) { size = vec2(1.05, 0.3); float s = q.x / 1.05; id = vec2(floor(s), 777.0 + step(k, -1.0)); c = vec2(fract(s) * 1.05, k > -1.0 ? k : k + 3.3); }
      // coming into the city's square: stone by stone, whole ones, in a ring that opens from her feet
      if (uCome < 0.999) { float at = h21(id + 5.0), here = clamp((uCome * 1.12 - 0.02 - 0.62 * r / (r + 16.0) - 0.028 * at) / 0.034, 0.0, 1.0); vec2 e = abs(c - 0.5 * size) / size; if (here <= 0.0 || max(e.x, e.y) >= 0.18 + 0.32 * here + 0.0005) discard; }
      else if (uA < 0.999 && h21(id + 9.0) > uA * 1.6 - 0.12) discard;   // (and going, stone by stone: what comes next shows between them)
      float inN = (1.0 - smoothstep(${(E - 1.6).toFixed(1)}, ${(E - .2).toFixed(1)}, max(abs(g.x), abs(g.y - 1.0)))), inM = (1.0 - smoothstep(${(M.mid.half - 4).toFixed(1)}, ${M.mid.half.toFixed(1)}, max(abs(g.x), abs(g.y)))), inS = (1.0 - smoothstep(${(M.spill.half - 20).toFixed(1)}, ${(M.spill.half - 2).toFixed(1)}, max(abs(g.x), abs(g.y))));
      vec2 nq = vec2(g.x, g.y - 1.0) / ${(2 * E).toFixed(1)} + 0.5, mq = g / ${(2 * M.mid.half).toFixed(1)} + 0.5; float sM = mix(1.0, texture2D(tMid, mq).r, inM);
      m.sun = mix(sM, texture2D(tSun, nq).r, inN); m.open = mix(0.55 + 0.45 * sM, texture2D(tOpen, nq).r, inN); if (uCome < 0.999) { float stood = smoothstep(0.35, 0.85, uCome); m.sun = mix(1.0, m.sun, stood); m.open = mix(1.0, m.open, stood); }
      vec4 n1 = texture(uGrain, vec3(g * 0.043, 2.0)), n2 = texture(uGrain, vec3(g.yx * 0.17 + 0.3, 4.0)), n3 = texture(uGrain, vec3(g * 1.3, 2.0)); float big = 0.6 * n1.z + 0.4 * n2.z, fine = (n3.z - 0.5) * (1.0 - smoothstep(0.006, 0.03, px));
      float e = min(min(c.x, size.x - c.x), min(c.y, size.y - c.y)), seen = 1.0 - smoothstep(0.10, 0.60, px / size.y), joint = (1.0 - smoothstep(0.004, 0.006 + px * 0.7, e)) * min(1.0, 0.011 / max(px * 0.7, 0.003)) * (sett > 0.5 ? min(1.0, 0.30 + 0.70 * seen) : 1.0), h = h21(id), h2 = h21(id + 17.0), worn = (1.0 - smoothstep(0.0, 0.05, e)) * seen;
      // (every so often a course and a line of darker slabs: the square's own pattern, that still reads far off)
      float net; { vec2 b = abs(mod(vec2(sx * 0.9 - 0.45 * mod(row, 2.0), q.y), vec2(7.2)) - vec2(0.9, 0.3)); net = 1.0 - 0.26 * max(1.0 - smoothstep(0.45 - px, 0.45 + px, b.x), 1.0 - smoothstep(0.30 - px, 0.30 + px, b.y)) * (1.0 - sett) * (1.0 - min(kerb, 1.0)); }
      vec3 stone = net * vec3(0.098, 0.102, 0.112) * (1.0 + seen * (0.42 * h - 0.21) + 0.85 * (big - 0.5) + 0.36 * fine) * mix(vec3(1.0), vec3(1.05, 1.0, 0.93), h2 * seen) * (1.0 - 0.10 * worn);
      if (sett > 0.5) stone *= vec3(0.80, 0.81, 0.83) * (1.0 - 0.18 * worn); if (kerb > 0.5) stone *= 1.16;
      m.col = mix(stone, vec3(0.018), joint * 0.85);
      // damp: smoother where it lies, and there it gives back the sky and her light
      float low = 0.18 * sett * (1.0 - smoothstep(0.0, 1.2, abs(k + 1.5))), wet = smoothstep(0.50, 0.70, 0.55 * n1.z + 0.45 * n2.z + 0.10 * (h - 0.5) * seen + low) * (1.0 - 0.7 * fine);
      m.rough = mix(0.66 - 0.10 * h * seen, 0.30, wet) + 0.12 * joint; m.col *= 1.0 - 0.30 * wet; vec2 tilt = (vec2(h, h2) - 0.5) * 0.035 * seen * (1.0 + sett) + (n3.xy - 0.5) * 0.10 * (1.0 - 0.8 * wet) * (1.0 - smoothstep(0.006, 0.03, px));
      // covers: a round one of iron, a square drain in the setts
      { vec2 u = g - vec2(-0.95, 2.35); float d = length(u), t = (1.0 - smoothstep(0.335 - px, 0.335 + px, d)); if (t > 0.0) { float ring = (1.0 - smoothstep(0.0, 0.012 + px, abs(d - 0.318))) + (1.0 - smoothstep(0.0, 0.008 + px, abs(d - 0.255))); vec2 w = abs(fract(vec2(u.x + u.y, u.x - u.y) * 13.0) - 0.5); float stud = (1.0 - smoothstep(0.26, 0.34, max(w.x, w.y))) * step(d, 0.245) * seen; m.col = mix(m.col, vec3(0.045, 0.043, 0.042) * (1.0 + 0.9 * stud - 0.75 * min(ring, 1.0)), t); m.metal = 0.55 * t; m.rough = mix(m.rough, 0.42 - 0.08 * stud, t); tilt *= 1.0 - t; } }
      { vec2 u = q - vec2(3.1, -4.45); vec2 w = abs(u); float t = step(max(w.x - 0.24, w.y - 0.16), 0.0); if (t > 0.0) { float slot = smoothstep(0.30, 0.42, abs(fract(u.x * 14.0) - 0.5)) * step(w.x, 0.21) * step(w.y, 0.13); m.col = mix(vec3(0.05), vec3(0.004), slot); m.rough = 0.45; m.metal = 0.5 * (1.0 - slot); } }
      m.n = normalize(vec3(tilt.x, 1.0, tilt.y));
      // her light: on the stones round her, past whoever stands there, and drawn out in the damp towards you
      vec3 L = (uHer - vP) / U; float r2 = dot(L, L), vis = mix(1.0, texture2D(tRed, nq).r, inN); m.emi += (m.col + 0.012) * RED * (uRed * 8.4 * vis * L.y / (pow(r2, 1.5) + 0.35));
      { vec3 R = reflect(-V, m.n); float a = max(dot(-g, R.xz) / max(dot(R.xz, R.xz), 1e-3), 0.0), dx = length(g + R.xz * a), y = R.y * a, w = 0.10 + a * mix(0.40, 0.10, wet), e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; m.emi += RED * (uRed * vis * (0.03 + 0.75 * e5) * mix(0.35, 1.0, wet) * exp(-dx * dx / (w * w)) * smoothstep(0.0, 0.5, y) * (1.0 - smoothstep(1.2, 2.3, y))); }
      { float e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; m.emi += band(V.y + 0.02) * (mix(0.25, 1.35, wet) * (0.05 + 0.95 * e5)) * (1.0 - 0.6 * joint) * m.open; }
      // and the others', as the wave reaches them
      if (uGrow > 0.01 && inS > 0.0) { float s = texture2D(tSpill, g / ${(2 * M.spill.half).toFixed(1)} + 0.5).r; m.emi += (m.col + 0.012) * RED * (s * s * 3.4 * inS * smoothstep(0.0, 0.07, uGrow * 1.02 - (0.10 + 0.78 * pow(min(r, ${F1(M.haze)}) / ${F1(M.haze)}, 0.55)))); } }` }));
  over(hazy(floor.material)); { const m = floor.material, room = () => m.uniforms.uAR.value > .5; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; Object.defineProperty(m, 'transparent', { configurable: true, get: room, set() {} }); Object.defineProperty(m, 'blending', { configurable: true, get: () => (room() ? THREE.CustomBlending : THREE.NormalBlending), set() {} }); } floor.renderOrder = 5; floor.frustumCulled = false; root.add(floor);
  const sky = new THREE.CylinderGeometry(42, 42, 26, 48, 8, true), dusk = new THREE.Mesh(sky, FX.glass(set, { geo: sky, side: THREE.BackSide, head: BAND, body: '' })); dusk.position.set(X, G + 12.6, Z); dusk.material.fragmentShader = dusk.material.fragmentShader.replace(/gl_FragColor = [^;]*;/, 'gl_FragColor = vec4(fxFin(vBk + band(-normalize(vV).y) * uA) - fxFin(vBk), 0.0) * (1.0 - uAR);'); dusk.frustumCulled = false; dusk.renderOrder = 51; set.group.add(dusk);

  // ---- the far crowd: a picture of somebody, upright and turned to you, and their shadow on the ground; beyond a hundred metres a whole row
  // at a time, two ranks of eight, each from the same pictures in their own size, colours and place
  const nd = MODELS.arr('crowd', 'd_at').length / 2, D = MODELS.arr('crowd', 'd_is'), dust = (() => {
    const g = new THREE.InstancedBufferGeometry(), q = [], at = (n, a, w) => g.setAttribute(n, new THREE.InstancedBufferAttribute(MODELS.arr('crowd', a), w, a !== 'd_at'));
    for (const z of [0, 1]) for (const y of [0, 1]) for (const x of [-.5, .5]) q.push(x, y, z); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]); at('iAt', 'd_at', 2); at('iIs', 'd_is', 4); at('iTop', 'd_top', 3); at('iLeg', 'd_leg', 3); g.instanceCount = nd; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = FOLK.own(FX.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: Object.assign({ tCards: v1(MODELS.tex('crowd', 'cards')) }, own), head: HEAD + 'varying vec4 vQ, vWho; varying vec3 vTop, vLeg;', fhead: `uniform sampler2D tCards; float cA = 1.0;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
// (what somebody far off wears: mostly dark, some grey, beige, blue, a little rust)
vec3 worn(float a, float b) { vec3 c = a < 0.55 ? vec3(0.020, 0.024, 0.034) : a < 0.75 ? vec3(0.075, 0.080, 0.090) : a < 0.90 ? vec3(0.21, 0.18, 0.14) : vec3(0.16, 0.062, 0.040); return c * (0.6 + 1.5 * b * b); }`,
      move: `{ vec3 e = (fxEye() - uOri) / U, o = vec3(iAt.x, 0.0, iAt.y) / 50.0; vec2 d = e.xz - o.xz; float far = length(d), s = 0.94 + 0.14 * iIs.z, code = floor(iIs.w * 255.0 + 0.5), row = step(1.5, code), side = mod(code, 2.0) > 0.5 ? -1.0 : 1.0, wide = mix(1.03, 8.2, row), up = (uCome < 0.999 ? grown(length(o.xz), iIs.z) : 1.0) * isle(length(o.xz)), w = iIs.y; if (up <= 0.0 || length(o.xz) > ${F1(M.haze)}) on = 0.0;
        d /= far; s *= up; if (row > 0.5) s = up; vQ = vec4(side * position.x * wide, position.y * (2.06 + 0.50 * row), position.z, far); vWho = vec4(floor(iIs.x * 255.0 + 0.5), row, w > 0.998 ? 0.0 : wave(w), floor(iIs.z * 255.0 + 0.5) + 3.0 * floor(iIs.x * 255.0 + 0.5)); vTop = iTop * iTop; vLeg = iLeg * iLeg; vec2 along = vec2(d.y, -d.x); if (row > 0.5) { float a = (iIs.z - 0.5) * 1.5; along = along * cos(a) + d * sin(a); }
        if (position.z < 0.5) p = o + vec3(along.x, 0.0, along.y) * (position.x * wide * s) + vec3(0.0, (vQ.y - 0.0966) * s, 0.0);
        else { vec2 sh = vec2(${F1(-SUN[0] / SUN[1])}, ${F1(-SUN[2] / SUN[1])}), sd = normalize(sh); p = o + vec3(sh.x, 0.0, sh.y) * (max(vQ.y - 0.0966, -0.03) * s); p.xz += (row > 0.5 ? along : vec2(-sd.y, sd.x)) * (position.x * wide * s); p.y = 0.006 + 0.0008 * far; }
        n = vec3(0.0, 1.0, 0.0); }`, last: FAR,
      body: `{ vec2 q = vQ.xy, dx = dFdx(q) * vec2(0.1214, -0.0809), dy = dFdy(q) * vec2(0.1214, -0.0809); float dots = max(length(dx * vec2(512.0, 768.0)), length(dy * vec2(512.0, 768.0))), cell = floor(vWho.x + 0.5), seed = floor(vWho.w + 0.5), y = q.y;   // (rounded: a number that is the same at every corner still comes a hair off)
         vec3 top = vTop, leg = vLeg; vec4 t = vec4(0.0);
        if (vWho.y < 0.5) t = textureGrad(tCards, vec2((mod(cell, 8.0) + 0.5 + q.x * 0.97 / 1.03) / 8.0, (floor(cell / 8.0) + 1.0 - y / 2.06) / 6.0), dx, dy);
        else for (int i = 0; i < 2; i++) { float k = float(i), s = q.x / 1.025 + 0.5 * k + 40.0, n = floor(s) + 17.0 * k + seed * 7.0, a = h11(n), b = h11(n + 91.7), c = h11(n + 47.3), tall = 0.90 + 0.14 * b, u = (fract(s) - 0.5 + 0.22 * (c - 0.5)) / tall, v = (q.y - 0.18 * k - 0.24 * h11(n + 5.5)) / (2.06 * tall), end = abs(floor(s) + 0.5 - 0.5 * k - 40.0) / 4.0; if (a < 0.10 + 0.55 * end * end || abs(u) > 0.49 || v < 0.0 || v > 0.995) continue;   // (some places empty, more so towards its ends: no straight ranks)
         
          float w = floor(b * 47.99); vec4 t1 = textureGrad(tCards, vec2((mod(w, 8.0) + 0.5 + u * (c > 0.5 ? 1.0 : -1.0)) / 8.0, (floor(w / 8.0) + 1.0 - v) / 6.0), dx, dy); if (t1.a > max(t.a, 0.25)) { t = t1; y = v * 2.06; float z = h11(n + 11.1); top = worn(fract(a * 7.3), c); leg = worn(z * 0.8, b); } if (t.a > 0.6) break; }
        vec3 s = t.rgb * t.rgb; float a = t.a, b = s.r + s.g + s.b, thin = smoothstep(1.2, 3.5, dots); a = mix(clamp((a - 0.42) / 0.30 + 0.5, 0.0, 1.0), min(a * 1.5, 1.0), thin);
        if (vQ.z < 0.5) { vec3 lamp = mix(vec3(0.40, 0.50, 0.78), vec3(1.95, 1.20, 0.68), smoothstep(0.10, 0.42, b)), c = (top * s.r + leg * s.g + vec3(0.40, 0.25, 0.17) * s.b) * lamp * 1.7; float g = vWho.z, h = (y / 2.06 - 0.60) * 2.0, lit = exp(-h * h * 5.0), shade = 0.30 + 0.70 * smoothstep(0.05, 0.60, b);
          if (g > 0.001) c = mix(c, c * vec3(1.0, 0.35, 0.5) + RED * 0.02, min(g, 1.0) * 0.8 * exp(-h * h * 1.6)) + RED * (g * shade * (0.40 * lit + 0.07)) + vec3(1.0, 0.42, 0.40) * (g * 0.07 * lit * lit * shade);
          m.emi = c; cA = a; }
        else { m.emi = vec3(0.0060, 0.0072, 0.0105) + RED * (0.02 * vWho.z * (1.0 - vQ.y / 2.06)); cA = a * (0.86 - 0.62 * vQ.y / 2.06); }
        if (cA < 0.03) discard; }` }), 'attribute vec2 iAt; attribute vec4 iIs; attribute vec3 iTop, iLeg;');
    m.fragmentShader = m.fragmentShader.replace('vec3 c = fxLight(m, V);', 'vec3 c = m.emi * uGain.w;'); FOLK.last(m, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * cA) : vec4(fxFin(mix(vBk, c, vOn)), cA);'); over(hazy(m)); m.alphaToCoverage = true;
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 6; root.add(e); return e;
  })();

  // ---- a little light in the air about whoever is lit: never wider than they are
  const LIT = []; let rows = 0; { const W = MODELS.arr('crowd', 'c_where'), I = MODELS.arr('crowd', 'c_who'), A = MODELS.arr('crowd', 'd_at'); for (let i = 1; i < W.length / 4; i++) if (I[4 * i + 2] < 255) LIT.push([W[4 * i], W[4 * i + 1], I[4 * i + 2] / 255]); for (let i = 0; i < nd; i++) { if (D[4 * i + 1] < 255) LIT.push([A[2 * i] / 50, A[2 * i + 1] / 50, D[4 * i + 1] / 255]); if (D[4 * i + 3] > 1) rows++; } }
  const air = FX.glow(set, LIT.length + 1, { light: 1, fall: 9, uniforms: own, head: HEAD, move: `if (iCol.a < 0.999) { light = 0.20 * wave(iCol.a / 0.996); } else light = 0.17 * uRed; light *= isle(length(iPos.xz - uOri.xz) / U);` });
  LIT.forEach((p, i) => { air.at.iPos.set([OX + p[0] * U, G + 1.2 * U, OZ + p[1] * U, .32 * U], 4 * i + 4); air.at.iCol.set([255, 66, 134, Math.min(254, Math.round(254 * p[2]))], 4 * i + 4); }); air.at.iPos.set([X, Y, Z, .13], 0); air.at.iCol.set([255, 66, 134, 255], 0); air.sent(); set.group.add(air);

  const whole = v1(1); for (const e of [folk, floor, dust]) e.material.uniforms.uA = whole;   // (coming into the city's square every stone and everybody is solid from the first)
  return Object.assign(set, {
    low: 1,   // (a headset hangs it a little lower: engine/e5_xr.js)
    mood: { top: '#0f1c38', low: '#0b0d15', pool: '#39465f', size: 1.1, up: .10 },
    params: { crowd_red: 0, crowd_grow: 0 },
    update(S, t) {
      const g = S.crowd_grow, e = g * g * (3 - 2 * g), a = S.crowd_a === undefined ? 1 : S.crowd_a, b = .94 + .06 * Math.sin(t * 1.9);
      own.uRed.value = S.crowd_red * b; come.value = S.crowd_red < .01 && a < .999 ? a : 1; own.uPull.value = S.crowd_red < .01 ? .06 : 0; whole.value = come.value < 1 ? 1 : set.uA.value; own.uGrow.value = g; f.fog(2.7 + 4.3 * e, Math.exp(-1.25 + e * -1.90));
      air.visible = S.crowd_red > .002 || g > .05;
    },
    // what the page's lens is set to: once she is lit, she herself
    focus: (eye, at) => { if (own.uRed.value > 0) at.lerp(set.group.localToWorld(_red.set(X, G + H * .8, Z)), Math.min(1, own.uRed.value)); },
    anchors: { red: [X, G + H * 1.02, Z], light: J.rare, far: [X, G + .1, Z - 6], square: [X, G, Z] }, labels: [],
    cam: { default: [18, 20, 2.7, X, -.05, .2], square: [18, 20, 2.7, X, -.05, .2], close: [10, 10, 1.05, X, -.06, Z], wide: [14, 14, 4.6, X, .12, -.6] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['square', T('crowd.v.square')], ['close', T('crowd.v.close')], ['wide', T('crowd.v.wide')]] }, { key: 'lit', label: T('crowd.lit'), options: [['one', T('crowd.l.one')], ['all', T('crowd.l.all')], ['none', T('ctl.none')]] }],
    explore: c => ({ crowd_red: c.lit === 'none' ? 0 : 1, crowd_grow: c.lit === 'all' ? 1 : 0 }),
    api: () => ({ near: M.figures, far: M.people - M.figures, lit: M.lit, of: M.people }),
  });
};
SETS.crowd.prep = FOLK.prep(['c']);

SETS.team = function (K) {
  const { THREE, prog, lerp } = K, set = K.newSet('team'), J = FUTURE_DATA.join, M = MODELS.meta('crowd'), W = MODELS.arr('crowd', 't_where'), I = MODELS.arr('crowd', 't_who'), C = MODELS.arr('crowd', 't_heart'), E = MODELS.arr('crowd', 't_link'), NT = W.length / 4, WAYS = M.team.way, U = .215, Y = -.42, BASE = .02, v1 = x => ({ value: x });
  const root = new THREE.Group(); root.position.set(0, Y, 0); root.scale.setScalar(U); set.group.add(root); FX.of(set).gain(1.12, 1.0, .55);
  const own = { uForm: v1(1), uOut: v1(0) }, HUE = ['#e8a24a', '#6fb1a0', '#d98a8f', '#8fa3d8'], hue = HUE.map(h => FX.lin(h)), heart = i => [C[3 * i] * U, Y + (C[3 * i + 1] + BASE) * U, C[3 * i + 2] * U];
  // somebody comes out of their light: it settles on what they will stand on, and they grow up round it, whole and solid at every size, from
  // the feet, still glowing while small. Going, they fall dark where they stand. (vLit: -; how far grown; how much of them has gone; how far from the heart)
  const HEAD = 'uniform float uForm, uOut; varying vec4 vLit;\nfloat risen(float who) { float c = clamp((uForm - 0.34 - 0.16 * who) / 0.36, 0.0, 1.0); return c * c * (3.0 - 2.0 * c); }\nfloat stood(float who) { return smoothstep(0.0, 1.0, clamp((uForm - 0.27 - 0.17 * who) / 0.11, 0.0, 1.0)); }\n', FLOOR = 'smoothstep(0.22, 0.46, uForm) * (1.0 - smoothstep(0.0, 0.62, uOut))';
  const MOVE = `{ float s = risen(aLit.y * 255.0 / ${NT}.0), go = clamp(uOut * 1.30 - 0.30 * aLit.z, 0.0, 1.0); vec2 h = aFoot / 1000.0; if (s <= 0.0 || go >= 1.0) on = 0.0; vLit = vec4(p.y, s, go * go * (3.0 - 2.0 * go), aLit.x * 1.6); p = vec3(h.x + (p.x - h.x) * s, p.y * s + ${BASE}, h.y + (p.z - h.y) * s); }`;
  const BODY = `{ float y = 1.0 - vLit.y; m.emi += (m.col + 0.03) * vec3(1.0, 0.60, 0.30) * (1.9 * y * y); float d = vLit.w; m.emi += (m.col + 0.02) * vec3(1.0, 0.62, 0.32) * (exp(-d * d * 34.0) * (0.55 + 1.2 * vLit.z)); m.open *= 1.0 - vLit.z; m.sun *= 1.0 - vLit.z; }`, GONE = 'float left = vOn * (1.0 - vLit.z * vLit.z); if (left < 0.004) discard; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), 1.0) * left : vec4(fxFin(mix(vBk, c, left)), 1.0);';
  const folk = new THREE.Mesh(FOLK.mesh('t'), FOLK.solid(set, { geo: FOLK.mesh('t'), uniforms: own, head: HEAD, move: MOVE, body: BODY, grain: { tile: 6, scale: 1, bump: .10, col: .08, rough: 0 }, grainOf: '9.0', coat: .04 }));
  FOLK.last(folk.material, GONE); folk.frustumCulled = false; root.add(folk);
  // their images in the floor: plainer figures, upside down, gone a little way down; the floor lies over them
  const low = new THREE.Mesh(FOLK.mesh('ts'), FOLK.solid(set, { geo: FOLK.mesh('ts'), uniforms: own, head: HEAD, move: MOVE, side: THREE.BackSide, body: BODY, last: 'vN.y = -vN.y; vOn *= (1.0 - smoothstep(0.0, 1.0, p.y)) * (1.0 - uAR); if (uAR > 0.5) on = 0.0;' })); FOLK.last(low.material, GONE); low.scale.y = -1; low.frustumCulled = false; low.renderOrder = 1; root.add(low);
  const RIM = 7.0, disc = new THREE.CircleGeometry(RIM, 72).rotateX(-Math.PI / 2), G = M.team.groups, floor = new THREE.Mesh(disc, FX.solid(set, { geo: disc, col: '#4b4e57', rough: .48, uniforms: Object.assign({ tSun: v1(FOLK.grey('tsun')), tOpen: v1(FOLK.grey('topen')), uAt: v1(G.map(g => new THREE.Vector2(...g))), uHue: v1(hue.map(h => new THREE.Vector3(...h))) }, own), grain: { tile: 2, scale: 1, bump: .05, col: .16, rough: .10 }, grainOf: '0.55', head: 'uniform float uForm, uOut;', fhead: 'uniform sampler2D tSun, tOpen; uniform vec2 uAt[4]; uniform vec3 uHue[4]; float cA = 1.0, edge = 1.0, dim = 0.0;',
    // (each group's place: a soft wash of its colour on the floor)
    body: `{ vec2 g = vP.xz / ${U}, q = g / ${(2 * M.team.half).toFixed(1)} + 0.5; float r = length(g), here = smoothstep(0.48, 0.86, uForm); m.sun = mix(1.0, texture2D(tSun, q).r, here); float op = mix(1.0, texture2D(tOpen, q).r, here); m.open = op * op; dim = clamp(0.36 * smoothstep(0.12, 0.95, 1.0 - m.sun) + 0.45 * smoothstep(0.17, 0.75, 1.0 - m.open), 0.0, 0.8);   // (dim: over a real room only their shade lies there)
      vec3 wash = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 d = (g - uAt[i]) / vec2(2.05, 1.95); float e = dot(d, d); wash += uHue[i] * (exp(-e * e * 1.1)); } m.col = m.col * (1.0 + 1.5 * wash * smoothstep(0.62, 1.0, uForm)); float e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; cA = mix(0.93, 0.62, e5); m.sun *= mix(1.0, 0.45, smoothstep(2.0, 6.4, r)); m.open *= mix(1.0, 0.6, smoothstep(2.0, 6.4, r)); edge = (1.0 - smoothstep(5.2, ${RIM.toFixed(1)}, r)) * ${FLOOR}; }` })); {
    const m = floor.material; FOLK.last(m, 'gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, dim * edge * vOn) : vec4(fxFin(c), 1.0) * (cA * edge * vOn);');
    m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; } floor.renderOrder = 45; floor.frustumCulled = false; root.add(floor);
  // what each stands on, as a painted figure does: a thin round base, its edge in the group's colour. The first thing there, before the body
  const base = (() => { const n = 28, P = [], N = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a); for (const [r, y, nx, ny] of [[1, 0, 1, 0], [.975, BASE, .8, .6], [.975, BASE, 0, 1], [0, BASE, 0, 1]]) { P.push(x * r, y, z * r); N.push(x * nx, ny, z * nx); } if (i < n) { const b = 4 * i, c = b + 4; I.push(b, b + 1, c, c, b + 1, c + 1, b + 2, b + 3, c + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; })();
  const bg = FX.inst(base, NT), bases = new THREE.Mesh(bg, FX.solid(set, { geo: bg, rough: .55, uniforms: Object.assign({ tSun: v1(FOLK.grey('tsun')) }, own), head: HEAD, fhead: 'uniform sampler2D tSun;', move: `{ float s = stood(iTint.a) * (1.0 - smoothstep(0.0, 0.7, uOut)); vLit = vec4(n.y, s, risen(iTint.a), 0.0); if (s <= 0.0) on = 0.0; p.xz *= s; }`, body: `if (vLit.x > 0.9) { m.col = mix(vec3(0.052, 0.056, 0.068), m.col, 0.10); m.sun *= mix(1.0, texture2D(tSun, vP.xz / ${(U * 2 * M.team.half).toFixed(4)} + 0.5).r, vLit.z); } else m.emi += m.col * 0.22;` }));
  for (let i = 0; i < NT; i++) { const wide = M.figs[I[4 * i]].base || .29; bg.attributes.iPos.array.set([W[4 * i], 0, W[4 * i + 1], wide], 4 * i); bg.attributes.iTint.array.set([...hue[I[4 * i + 2]].map(v => Math.round(255 * Math.sqrt(v))), Math.round(255 * i / NT)], 4 * i); }
  bases.material.vertexShader = bases.material.vertexShader.replace('p = at.xyz + fxTurn(q, p * at.w);', 'p = at.xyz + p * vec3(at.w, 1.0, at.w);'); bases.frustumCulled = false; root.add(bases);
  // threads, found so that none passes through anybody: in a knot straight from chest to chest, faintly in the group's colour; from knot to
  // knot and from group to group up and over the heads, those between groups the brightest
  const finer = (p, n) => { const o = [], at = i => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push(b.map((v, k) => v + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (3 * (v - c[k]) + d[k] - a[k]))))); } o.push(p[p.length - 1]); return o; };   // (a curve through its points)
  const curves = [], WAY = MODELS.arr('crowd', 't_way'), amber = FX.lin('#ffc583'); for (let k = 0; k < E.length / 4; k++) { const kind = E[4 * k + 2], pts = []; for (let i = 0; i < WAYS; i++) { const j = 3 * (WAYS * k + i); pts.push([WAY[j] / 1000 * U, Y + (WAY[j + 1] / 1000 + BASE) * U, WAY[j + 2] / 1000 * U]); } curves.push({ pts: finer(pts, kind ? 3 : 2), w: kind > 1 ? .0021 : .0015, col: kind > 1 ? '#ffe2b8' : amber.map((v, i) => .15 * v + .85 * hue[E[4 * k + 3]][i]), light: [.62, .70, .95][kind] }); }
  const ties = FX.threads(set, curves, { minPx: .7, maxPx: 2.6, light: .9, hot: .25, pulse: [.22, 1, 90, .9] }); set.group.add(ties);
  const near = v1(0), dots = FX.beads(set, NT, { rough: .3, glow: 2.6, minPx: 1.2, uniforms: { uFront: near }, head: 'uniform float uFront;', last: 'r += uFront;' }), halo = FX.glow(set, NT, { light: .5, fall: 10 }); set.group.add(dots, halo);
  const lamps = v1(1); for (const e of [dots, ...dots.children, halo]) e.material.uniforms.uA = lamps;   // (the lights outlast the bodies)
  const q3 = [0, 0, 0]; let pf = -1, po = -1;
  return Object.assign(set, {
    mood: { top: '#171624', low: '#0b0a10', pool: '#43394a', size: 1, up: .05 },
    params: { team_form: 1 },
    update(S) {
      const fm = S.team_form, a = S.team_a === undefined ? 1 : S.team_a, out = fm > .99 ? prog(1 - a, .02, .62) : 0;   // (going: the people fall dark and leave their lights; coming: the lights are there first)
      near.value = .06 * (1 - prog(fm, .0, .08));   // (while they lie where the network's own beads do, over those as they go)
      own.uForm.value = fm; own.uOut.value = out; lamps.value = Math.min(1, a * 3.5); ties.material.uniforms.uGrow.value = prog(fm, .82, 1); ties.visible = fm > .82;   // (once everybody stands)
     
      folk.visible = fm > .34 && out < .999; low.visible = fm > .90 && out < .5; floor.visible = fm > .22 && out < .62; bases.visible = fm > .27 && out < .7;
      if (Math.abs(fm - pf) < 1e-5 && Math.abs(out - po) < 1e-5) return; pf = fm; po = out;
      for (let i = 0; i < NT; i++) { const q = J.embed(i), e = prog(fm, .0035 * i, .30 + .0045 * i), s = prog(fm, .34 + .16 * i / NT, .70 + .16 * i / NT); for (let k = 0; k < 3; k++) { const b = k === 1 ? BASE + .05 : W[4 * i + (k >> 1)]; q3[k] = (b + (C[3 * i + k] - b) * s) * U; } q3[1] += Y;
        const r = lerp(.022, .0062, e) * (1 + .5 * out), x = lerp(q[0], q3[0], e), y = lerp(q[1], q3[1], e) + .10 * Math.sin(Math.PI * e), z = lerp(q[2], q3[2], e);
        dots.at.iPos[4 * i] = x; dots.at.iPos[4 * i + 1] = y; dots.at.iPos[4 * i + 2] = z; dots.at.iPos[4 * i + 3] = r; halo.at.iPos[4 * i] = x; halo.at.iPos[4 * i + 1] = y; halo.at.iPos[4 * i + 2] = z; halo.at.iPos[4 * i + 3] = lerp(.05, .028, e) * (1 + 1.2 * out); for (const at of [dots.at.iCol, halo.at.iCol]) { at[4 * i] = 255; at[4 * i + 1] = 218; at[4 * i + 2] = 168; at[4 * i + 3] = 255; } }
      dots.sent(); halo.sent();
    },
    anchors: { team: [0, Y + .46, 0], left: heart(0), right: heart(NT - 1), core: [0, 0, 0] }, labels: [],
    cam: { default: [4, 25, 3.2, 0, -.2, -.12], team: [4, 25, 3.2, 0, -.2, -.12], close: [-14, 12, 1.75, -.55, -.24, .2] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['team', T('team.v.team')], ['close', T('team.v.close')]] }, { key: 'form', label: T('team.form'), options: [['people', T('team.f.people')], ['points', T('team.f.points')]] }],
    explore: c => ({ team_form: c.form === 'points' ? 0 : 1 }),
    api: () => ({ people: NT, ties: E.length / 4 }),
  });
};
SETS.team.prep = FOLK.prep(['t', 'ts']);
