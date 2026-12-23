// Two sets of people. crowd: a paved square at blue hour, full; one woman in it lights from within (her light stands at
// join.rare, where the next picture has the disease gene), then the square opens out to the horizon and one in every facts.oneIn
// lights up, near ones first. team: 42 colleagues who talk, each lit by one of the tissue's samples (join.embed), in four pools of light;
// as the set goes their lights fly on into the map of proteins.
// The people, where they stand and the shade baked for them: src/models/crowd.mjs and team.mjs, notes/crowd.md and notes/team.md.
// folkOf(file): FOLK for the square's people (data/crowd.bin), CREW for the team's (data/team.bin)
//   FOLK.ready(which, ms)   joins the people of 'c' (the square), 't' (the team) or 'ts' (the team, plainer, for the floor's mirror) to one
//                           mesh, a slice a step; true when done
//   FOLK.mesh(which)        that mesh's geometry, in metres: position, aN, aUv (into the pictures of folds, paint and shade), aCol, aBake (open,
//                           sun, no light through, and in the square how much of her light it sees), aLit (how far from their own heart, of
//                           1.6 m; when they light up, 255 never; who; which part), aFoot (where they stand, mm)
//   FOLK.pick(set, o)       FX.solid for it (o.move, o.body and the rest as there); FOLK.last(material, line): what it ends with
const folkOf = file => {
  const done = {}, jobs = {}; let figs = null;
  const bearing = (a, b, w) => { let x = a / 127, y = b / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; let l = Math.hypot(x, y, z); const n = [x / l, y / l, z / l], c = Math.cos(w * Math.PI / 128), s = Math.sin(w * Math.PI / 128), X = Math.abs(n[1]) < .9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]]; l = Math.hypot(...X); for (let i = 0; i < 3; i++) X[i] /= l; const Y = [n[1] * X[2] - n[2] * X[1], n[2] * X[0] - n[0] * X[2], n[0] * X[1] - n[1] * X[0]]; return [X.map((v, i) => v * c + Y[i] * s), Y.map((v, i) => v * c - X[i] * s)]; };   // (src/models/crowd.mjs has this line too)
  // everybody once, as they were made. The file keeps a point as the step from the one before it and a corner as how far back its point lies.
  // For the near ones it has no normals and no places in the pictures: both follow from the points
  function* unpack() {
    const A = n => MODELS.arr(file, n), M = MODELS.meta(file), [SW, SH, TEXEL, FINE] = M.sheet, has = [0, 1, 2].map(i => M.figs.some(f => f.lv[i])), rn = A('r_n'), ri = A('r_is'), sn = has[1] && A('s_n'), sc = has[1] && A('s_c'), see = A('k_see'), as = A('k_as'), from = A('k_from'), put = A('k_at'), [P, I, Q] = ['p', 'i', 'q'].map(k => [0, 1, 2].map(i => has[i] && A(k + i))), [nk, ak, tk] = ['n', 'a', 't'].map(k => [0, 1, 2].map(i => i && has[i] && A(k + i))), out = []; let chart = 0;
    const NU = Math.round((SW - 4) / SW * 65535), NV = Math.round((SH - 4) / SH * 65535);   // (the corner of the pictures that changes nothing)
    for (const f of M.figs) {
      const both = [];
      for (let l = 0; l < 3; l++) {
        if (!f.lv[l]) { both.push(null); continue; }
        const [v0, nv, i0, ni, r0, nr] = f.lv[l], q = [0, 0, 0], src = P[l], ix = I[l], raw = new Int16Array(3 * nv), of = new Uint16Array(ni); let hi = 0;
        for (let i = 0; i < 3 * nv; i++) raw[i] = q[i % 3] += src[3 * v0 + i];
        for (let i = 0; i < ni; i++) { const d = ix[i0 + i]; of[i] = hi - d; if (!d) hi++; }
        if (l === 1) {   // the middle distance: its own normals; heads and hands take their look from the near ones' pictures, run by run, the rest has its shade at its points
          const n1 = nk[1], nor = new Float32Array(3 * nv); for (let v = 0; v < nv; v++) { let x = n1[2 * (v0 + v)] / 127, y = n1[2 * (v0 + v) + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x < 0 ? t : -t; y += y < 0 ? t : -t; nor[3 * v] = x; nor[3 * v + 1] = y; nor[3 * v + 2] = z; }
          const own = new Int32Array(nv), stamp = new Int32Array(nv).fill(-1), at = [], uv = [], open = [], tone = [], idx = new Uint16Array(ni); let i = 0;
          for (let r = r0; r < r0 + nr; r++) { const c = sc[r], plain = c === 65535; let X, Y, d, x0, y0; if (!plain) { [X, Y] = bearing(see[2 * c], see[2 * c + 1], as[2 * c]); d = TEXEL * FINE[as[2 * c + 1]]; x0 = put[2 * c] - from[2 * c]; y0 = put[2 * c + 1] - from[2 * c + 1]; }
            for (const e = i + 3 * sn[r]; i < e; i++) { const v = of[i]; if (stamp[v] !== r) { stamp[v] = r; own[v] = at.length; at.push(v); open.push(plain ? ak[1][v0 + v] : 255); tone.push(plain ? tk[1][v0 + v] : 196); if (plain) uv.push(NU, NV); else { const x = raw[3 * v] / 1000, y = raw[3 * v + 1] / 1000, z = raw[3 * v + 2] / 1000; uv.push(((x * X[0] + y * X[1] + z * X[2]) * d + x0) / SW * 65535, ((x * Y[0] + y * Y[1] + z * Y[2]) * d + y0) / SH * 65535); } } idx[i] = own[v]; } }
          both.push({ n: at.length, raw, nor, uv, at, of, first: v0, open, tone, own: true, part: Q[1], idx, points: nv }); continue; }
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
    const A = n => MODELS.arr(file, n), M = MODELS.meta(file), W = A(k + '_where'), I = A(k + '_who'), L = A(k + '_pal'), sun = A(k + '_sun'), red = k === 'c' ? A('c_red') : [], n = W.length / 4, one = e => figs[I[4 * e]][plain ? 2 : I[4 * e + 1]];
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
        const P = s.part[s.first + v], b = 60 * e + 4 * P, tn = s.tone ? Math.sqrt(s.tone[s.own ? j : s.first + v] / 196) : 1, dist = Math.hypot(px - g * h[0], py - h[1], pz - h[2]);
        col[4 * o] = Math.min(255, L[b] * tn); col[4 * o + 1] = Math.min(255, L[b + 1] * tn); col[4 * o + 2] = Math.min(255, L[b + 2] * tn); col[4 * o + 3] = L[b + 3];
        bake[4 * o] = s.tone && !s.own ? s.open[s.first + v] : s.open[j]; bake[4 * o + 1] = plain ? 255 : sun[seen + v]; bake[4 * o + 2] = 255; bake[4 * o + 3] = !plain && seen + v < red.length ? red[seen + v] : 0;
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
    if (done[k]) return true; const j = jobs[k] || (jobs[k] = MODELS.away(file + '/' + k, () => join(k[0], k.length > 1))()), t = performance.now();
    do { const r = j.next(); if (r.done) { done[k] = r.value; delete jobs[k]; return true; } } while (performance.now() - t < ms);
    return false;
  }
  const mesh = k => { while (!ready(k, 1e9)) { /* (at once, for a page that did not ask first) */ } return done[k]; };
  const own = (m, a) => { m.vertexShader = m.vertexShader.replace('void main()', a + '\nvoid main()'); return m; };
  const last = (m, line) => { m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR[^;]*;/, line); return m; };
  // a picture with one number a dot, read as such (a quarter of the memory); near: only ever seen close, so without its smaller sizes
  const grey = (n, near) => { const t = MODELS.tex(file, n); t.format = THREE.RedFormat; if (near) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 1; } return t; };
  // folds, seams, faces: from the pictures drawn of the fine figures, in the frame the picture has on the surface (src/models/crowd.mjs reckons with the same)
  const PAINT = `if (gl_FrontFacing) { vec3 N = normalize(vN), e1 = dFdx(vP), e2 = dFdy(vP), a = cross(e2, N), b = cross(N, e1); vec2 d1 = dFdx(vUv), d2 = dFdy(vUv); vec3 X = a * d1.x + b * d2.x, Y = a * d1.y + b * d2.y; float k = inversesqrt(max(max(dot(X, X), dot(Y, Y)), 1e-30)); vec2 s = vec2(texture2D(tNx, vUv).r, texture2D(tNy, vUv).r) * 2.0 - 1.0;
      m.n = normalize(m.n - N + N * sqrt(max(1.0 - dot(s, s), 0.02)) + (X * s.x + Y * s.y) * k); m.col *= texture2D(tTone, vUv).r * 1.3; m.open *= texture2D(tShade, vUv).r; }
    else { m.n = -m.n; float q = smoothstep(0.10, 0.40, abs(dot(normalize(vN), V))); m.sun *= 1.0 - q; m.open *= 1.0 - 0.7 * q; }   // (the inside is dark; at an outline it is only the next dot of the outside)\n`;
  const solid = (set, o, by = FX.solid) => own(by(set, Object.assign({ side: THREE.DoubleSide, wrap: .12, uv: true }, o, { uniforms: Object.assign({ tNx: { value: grey('nx') }, tNy: { value: grey('ny') }, tTone: { value: grey('tone') }, tShade: { value: grey('shade') } }, o.uniforms), fhead: 'uniform sampler2D tNx, tNy, tTone, tShade;\n' + (o.fhead || ''), body: PAINT + (o.body || '') })), 'attribute vec4 aLit; attribute vec2 aFoot;');
  const prep = k => ms => MODELS.prep(file, ms) && k.every(e => ready(e, ms));
  return { ready, mesh, solid, own, last, grey, prep, free() { for (const k in done) delete done[k]; figs = null; } };
};
const FOLK = folkOf('crowd');

// (the plain person of the stand-ins: the tower's stand-in still builds with it. It goes with that)
const PERSON = (K, A) => { const { THREE } = K, L = '#ffffff';   // one person, 1 high, their feet at 0
  return K.merge([A.part(new THREE.CapsuleGeometry(0.115, 0.26, 4, 10), L, 0, 0.62, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, 0.065, 0.25, 0), A.part(new THREE.CapsuleGeometry(0.05, 0.4, 3, 8), L, -0.065, 0.25, 0), A.part(new THREE.SphereGeometry(0.075, 12, 9), L, 0, 0.92, 0),
    A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(0.16), L, 0.17, 0.6, 0), A.part(new THREE.CapsuleGeometry(0.035, 0.32, 3, 6).rotateZ(-0.16), L, -0.17, 0.6, 0)]); };

const _red = new THREE.Vector3();
SETS.crowd = function (K) {
  const { THREE } = K, set = K.newSet('crowd'), J = FUTURE_DATA.join, M = MODELS.meta('crowd'), SQ = MODELS.meta('city').square, root = new THREE.Group(); set.group.add(root);
  const U1 = .72 * .155 / M.her[1], H = .155, [X, Y, Z] = J.rare, G = Y - M.her[1] * U1, v1 = x => ({ value: x }), V = (...a) => ({ value: new THREE['Vector' + a.length](...a) }), SUN = PLACE.SUN, F1 = PLACE.F1;
  const OX = X - M.her[0] * U1, OZ = Z - M.her[2] * U1, back = ([u, v]) => [.966 * u + .259 * (v - 2.5), .966 * (v - 2.5) - .259 * u];   // (her light, not her feet, stands at join.rare; back: from the square's metres to metres from her)
  root.position.set(OX, G, OZ); root.scale.setScalar(U1); const f = FX.of(set), dial = PLACE.dials(), NL = SQ.lamps.length;
  const own = PLACE.own(Object.assign({ uU: v1(U1), uHer: V(X, Y, Z), uOri: V(OX, G, OZ), uRed: v1(0), uGrow: v1(0), uOpen: v1(1), uHouse: v1(0), uIsle: v1(26), uFar: v1(1), uLamps: v1(SQ.lamps.map(l => new THREE.Vector2(...back(l)))) }, dial));
  // when a person lights up: a wave outwards, with a swell as it comes; the others stay under her light. isle: over a real room the square is
  // an island. opened: how much the haze shows of what lies beyond the square's houses: nothing while they stand, then row behind row
  const HEAD = `uniform vec3 uHer, uOri; uniform float uU, uRed, uGrow, uOpen, uHouse, uIsle, uFar;\n#define U uU\n#define RED vec3(1.0, 0.055, 0.25)
float wave(float w) { float g = uGrow * 1.02, b = (g - w - 0.05) / 0.05; return smoothstep(w, w + 0.07, g) * (1.0 + 0.7 * exp(-b * b)); }
float isle(float r) { return uAR > 0.5 ? 1.0 - smoothstep(0.78, 0.92, r / uIsle) : 1.0; }
float opened(vec2 w) { if (uOpen >= 1.0) return 1.0; float l = 1.5 * exp2(uOpen * 9.8); return 1.0 - smoothstep(0.3 * l, l, max(max(abs(w.x), abs(w.y)) - 33.4, 0.0)); }
float hazed(float r) { return 1.0 - smoothstep(${F1(M.haze * .52)}, ${F1(M.haze * .985)}, r); }\n`;
  // a patient's own light. It falls off steeply through the cloth, faces and hair hardly take it, and the evening's stays on all of it. (vLit: how
  // far from the heart, m; how lit; how much of her light it sees; how much of its own it shows.) vLamp: the square's lamps, all of them, as they
  // reach this corner: which way they stand, and how much in all; and through `under` the shade of the houses, the limes and the lamps
  const LAMPS = `uniform vec2 uLamps[${NL}];
float under(vec2 g) { vec2 w = onSquare(g), e = w / 84.0 + 0.5; if (max(abs(w.x), abs(w.y)) > 41.8) return 1.0; return textureLod(tStay, e, 0.0).r * (uGone < 1.0 ? mix(textureLod(tOn, e, 0.0).b, 1.0, uGone) : 1.0); }
float shopAt(vec2 g) { vec2 w = onSquare(g); if (uGone >= 1.0 || max(abs(w.x), abs(w.y)) > 41.8) return 0.0; float l = textureLod(tOn, w / 84.0 + 0.5, 0.0).r; return l * l * 2.5 * (1.0 - uGone); }
vec4 lampsAt(vec3 p) { vec4 s = vec4(0.0); for (int i = 0; i < ${NL}; i++) { vec3 d = vec3(uLamps[i].x - p.x, 4.1 - p.y, uLamps[i].y - p.z); float r2 = dot(d, d); if (r2 < 260.0) { float k = 5.2 / (r2 + 1.2); s += vec4(d * (inversesqrt(r2) * k), k); } } return s; }\n`;
  const SUNXZ = `vec2(${F1(SUN[0] / SUN[1])}, ${F1(SUN[2] / SUN[1])})`, vs = (m, s) => { m.vertexShader = m.vertexShader.replace('void main()', s + 'void main()'); return m; };
  const folk = new THREE.Mesh(FOLK.mesh('c'), FOLK.solid(set, { geo: FOLK.mesh('c'), uniforms: own, head: HEAD + 'varying vec4 vLit, vLamp;', grain: { tile: 6, scale: 1, bump: .10, col: .10, rough: 0 }, grainOf: '9.0',
    move: `{ vec2 h = aFoot / 1000.0; if (uAR > 0.5) { float s = isle(length(h)); if (s <= 0.0) on = 0.0; p.xz = h + (p.xz - h) * s; p.y *= s; } vBake.y *= under(p.xz - ${SUNXZ} * p.y); vLamp = lampsAt(p); vLamp.w += 1.6 * shopAt(h);
      float who = aLit.y, part = floor(aLit.w * 255.0 / 16.0 + 0.5); vLit = vec4(aLit.x * 1.6, who > 0.998 ? 0.0 : who < 0.002 ? uRed : 0.45 * wave(who), who < 0.002 && part < 0.5 ? 0.30 : aBake.w, part < 0.5 ? 0.21 : part < 1.5 || part > 11.5 ? 0.22 : 1.0); }`,
    body: `{ float d = vLit.x, g = vLit.y, nv = clamp(dot(m.n, V), 0.0, 1.0); if (vLit.w < 0.215) m.col *= vec3(0.74, 0.70, 0.68);
      float lam = max(dot(m.n, vLamp.xyz), 0.0) + 0.10 * vLamp.w, west = max(dot(m.n, vec3(WEST.x, 0.25, WEST.z)), 0.0), dn = 0.5 - 0.5 * m.n.y; if (uDawn < 1.0) night = m.col * ((SKY * (0.22 + 0.78 * (1.0 - dn)) + vec3(0.30, 0.135, 0.060) * west * west) * m.open * 1.25 + LAMP * lam * 2.6 + vec3(0.060, 0.040, 0.026) * dn) * 1.36;
      m.emi += m.col * m.open * (LAMP * lam * 1.9 + vec3(0.115, 0.098, 0.084) * dn);
      if (g > 0.001) { float in1 = exp(-d * d * 13.0), in2 = exp(-d * 3.0), k = vLit.w, fold = 0.25 + 0.75 * m.open; m.col = mix(m.col, m.col * vec3(1.0, 0.40, 0.55) + vec3(0.02, 0.0, 0.006), min(g, 1.0) * 0.75 * in2 * k);
        m.emi += RED * (g * k * fold * ((0.40 + 0.60 * nv) * (0.60 * in1 + 0.13 * in2) + 0.20 * in2 * (1.0 - nv) * (1.0 - nv))) + vec3(1.0, 0.42, 0.40) * (g * k * in1 * in1 * 0.11 * nv); }
      if (vLit.z > 0.004) { vec3 L = (uHer - vP) / U; float r2 = dot(L, L), nl = max((dot(m.n, L) * inversesqrt(r2) + 0.22) / 1.22, 0.0); m.emi += (m.col * 0.85 + 0.012) * RED * (uRed * vLit.z * nl * 3.9 / (r2 + 0.5)); } }` }, PLACE.solid));
  vs(folk.material, LAMPS); folk.frustumCulled = false; folk.renderOrder = 1; root.add(folk);

  // ---- what stands on the square and stays: the fountain, the lamps, the limes, the benches (src/models/city.mjs), lit as the houses are
  const plot = new THREE.Group(); { const c = back([0, 0]); plot.position.set(c[0], 0, c[1]); plot.rotation.y = Math.atan2(.259, .966); } root.add(plot);
  const SG = MODELS.geo('city', 'stay'), stay = new THREE.Mesh(SG, PLACE.solid(set, { geo: SG, uv: true, side: THREE.DoubleSide, dotted: true, uniforms: own, head: HEAD + 'varying vec3 vq, vNo;\n', move: 'vq = p; vNo = n;', last: 'vOn *= isle(length(vP.xz - uOri.xz) / U);', body: PLACE.thing(false) })); stay.frustumCulled = false; stay.renderOrder = 2; plot.add(stay);

  // ---- the ground: the stones of sets/place.js; its shade from pictures: near (a centimetre and a half a dot), and further
  const E = M.near.half, ground = (() => { const nr = 5, ns = 40, P = [0, 0, 0], I = [], R = M.haze; for (let i = 1; i <= nr; i++) for (let j = 0; j < ns; j++) { const r = R * Math.pow(i / nr, 2.6), a = j / ns * 2 * Math.PI; P.push(r * Math.cos(a), 0, r * Math.sin(a)); }
    for (let j = 0; j < ns; j++) { const k = (j + 1) % ns; I.push(0, 1 + k, 1 + j); for (let i = 1; i < nr; i++) { const a = 1 + (i - 1) * ns; I.push(a + j, a + k, a + ns + j, a + k, a + ns + k, a + ns + j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); return g; })();
  const inside = (h, w) => `(1.0 - smoothstep(${(h - w).toFixed(1)}, ${h.toFixed(1)}, max(abs(g.x), abs(g.y))))`;
  const floor = new THREE.Mesh(ground, PLACE.solid(set, { geo: ground, rough: .6, dotted: true, uniforms: Object.assign({ tSun: v1(FOLK.grey('sun')), tOpen: v1(FOLK.grey('open')), tRed: v1(FOLK.grey('red')), tMid: v1(FOLK.grey('mid')), tSpill: v1(FOLK.grey('spill')) }, own),
    grain: { tile: 2, scale: 1, bump: 0, col: 0, rough: 0 }, head: HEAD, last: 'vOn = 1.0;', fhead: 'uniform sampler2D tSun, tOpen, tRed, tMid, tSpill;\n' + PLACE.STONES,
    body: `{ vec2 g = (vP.xz - uOri.xz) / U, w = onSquare(g), sq = w / 84.0 + 0.5; float dist = length(vV), far = dist / U, r = length(g), px = far * 0.00085 / max(V.y, 0.06), at = max(abs(w.x), abs(w.y));   // (metres)
      if (uHouse > 0.5 && (at > 33.2 || (w.y > 32.7 && abs(w.x) <= 6.4))) discard;   // (beyond, and down the steps to the water, it is still the town's)
      { float x = max(dist * uNear - uFogK.x, 0.0) * uFogK.y; share = mix(1.0, exp2(-x * sqrt(x)), uFogK.z) * hazed(r) * opened(w) * isle(r); }
      Stone s = paved(w, g, px); m.col = s.col; m.rough = s.rough; vec2 tilt = s.tilt;
      float inN = ${inside(E - .2, 1.4).replace(/abs\(g\.y\)/, 'abs(g.y - 1.0)')}, inM = ${inside(M.mid.half, 4)}, inS = ${inside(M.spill.half - 2, 18)}, inP = 1.0 - smoothstep(40.5, 41.8, at);
      vec2 nq = vec2(g.x, g.y - 1.0) / ${(2 * E).toFixed(1)} + 0.5, mq = g / ${(2 * M.mid.half).toFixed(1)} + 0.5; vec4 on = texture2D(tOn, sq); vec2 st = mix(vec2(1.0), texture2D(tStay, sq).rg, inP); float sM = mix(1.0, texture2D(tMid, mq).r, inM), lam = on.r * on.r * 2.5 * inP, house = mix(on.g, 1.0, max(uGone, 1.0 - inP));
      m.sun = mix(sM, texture2D(tSun, nq).r, inN) * st.x * mix(on.b, 1.0, max(uGone, 1.0 - inP)); m.open = mix(0.55 + 0.45 * sM, texture2D(tOpen, nq).r, inN) * st.y * house;
      // an iron cover
      { vec2 u = g - vec2(-0.95, 2.35); float d = length(u), t = (1.0 - smoothstep(0.335 - px, 0.335 + px, d)); if (t > 0.0) { float ring = (1.0 - smoothstep(0.0, 0.012 + px, abs(d - 0.318))) + (1.0 - smoothstep(0.0, 0.008 + px, abs(d - 0.255))); vec2 e = abs(fract(vec2(u.x + u.y, u.x - u.y) * 13.0) - 0.5); float stud = (1.0 - smoothstep(0.26, 0.34, max(e.x, e.y))) * step(d, 0.245) * s.seen; m.col = mix(m.col, vec3(0.045, 0.043, 0.042) * (1.0 + 0.9 * stud - 0.75 * min(ring, 1.0)), t); m.metal = 0.55 * t; m.rough = mix(m.rough, 0.42 - 0.08 * stud, t); tilt *= 1.0 - t; } }
      m.n = normalize(vec3(tilt.x, 1.0, tilt.y)); if (uDawn < 1.0) night = stoneNight(m.col, m.open, lam); m.emi += m.col * LAMP * (lam * 5.0);
      // her light: on the stones round her, past whoever stands there, and drawn out in the damp towards you
      if (uRed > 0.0) { vec3 L = (uHer - vP) / U; float r2 = dot(L, L), vis = mix(1.0, texture2D(tRed, nq).r, inN); m.emi += (m.col + 0.012) * RED * (uRed * 8.4 * vis * L.y / (pow(r2, 1.5) + 0.35));
        vec3 R = reflect(-V, m.n); float a = max(dot(-g, R.xz) / max(dot(R.xz, R.xz), 1e-3), 0.0), dx = length(g + R.xz * a), y = R.y * a, wd = 0.10 + a * mix(0.40, 0.10, s.wet), e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; m.emi += RED * (uRed * vis * (0.03 + 0.75 * e5) * mix(0.35, 1.0, s.wet) * exp(-dx * dx / (wd * wd)) * smoothstep(0.0, 0.5, y) * (1.0 - smoothstep(1.2, 2.3, y))); }
      { float e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; vec3 k = placeSky(vec3(-V.x, V.y + 0.02, -V.z), uDay, uDawn) * (mix(0.25, 1.35, s.wet) * (0.05 + 0.95 * e5)) * (1.0 - 0.6 * s.joint) * m.open; m.emi += k; night += k; }
      // and the others', as the wave reaches them
      if (uGrow > 0.01 && inS > 0.0) { float e = texture2D(tSpill, g / ${(2 * M.spill.half).toFixed(1)} + 0.5).r; m.emi += (m.col + 0.012) * RED * (e * e * 3.4 * inS * smoothstep(0.0, 0.07, uGrow * 1.02 - (0.10 + 0.78 * pow(min(r, ${F1(M.haze)}) / ${F1(M.haze)}, 0.55)))); } }` }));
  floor.renderOrder = 5; floor.frustumCulled = false; root.add(floor);

  // ---- the far crowd: a picture of somebody, upright and turned to you, and their shadow on the ground; beyond a hundred metres a whole row
  // at a time, two ranks of eight, each from the same pictures in their own size, colours and place. Those of the near figures come first: on the
  // way down, while they are a few dots high, they are pictures too (uFar 0; the mesh takes over before anybody can tell)
  const C = { where: MODELS.arr('crowd', 'c_where'), who: MODELS.arr('crowd', 'c_who'), pal: MODELS.arr('crowd', 'c_pal') }, nf = C.where.length / 4, nd = nf + MODELS.arr('crowd', 'd_at').length / 2, D = MODELS.arr('crowd', 'd_is'), dust = (() => {
    const g = new THREE.InstancedBufferGeometry(), q = [], first = { d_at: new Int16Array(2 * nf), d_is: new Uint8Array(4 * nf), d_top: new Uint8Array(3 * nf), d_leg: new Uint8Array(3 * nf) }, at = (n, a, w) => { const l = MODELS.arr('crowd', a), o = new l.constructor(first[a].length + l.length); o.set(first[a]); o.set(l, first[a].length); g.setAttribute(n, new THREE.InstancedBufferAttribute(o, w, a !== 'd_at')); };
    for (let i = 0; i < nf; i++) { const name = M.figs[C.who[4 * i]].name, n = Math.max(0, M.cards.indexOf(name)), coat = /coat|fold|pockets|tall|elder|bag|ear|mum|cup|mug|chin|arms|clasp|lean|pram/.test(name) ? 5 : 2; first.d_at[2 * i] = Math.round(50 * C.where[4 * i]); first.d_at[2 * i + 1] = Math.round(50 * C.where[4 * i + 1]); first.d_is.set([n, 255, 110, 4 + (C.where[4 * i + 3] < 0 ? 1 : 0)], 4 * i); for (let k = 0; k < 3; k++) { first.d_top[3 * i + k] = C.pal[60 * i + 4 * coat + k]; first.d_leg[3 * i + k] = C.pal[60 * i + 12 + k]; } }
    for (const z of [0, 1]) for (const y of [0, 1]) for (const x of [-.5, .5]) q.push(x, y, z); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); at('iAt', 'd_at', 2); at('iIs', 'd_is', 4); at('iTop', 'd_top', 3); at('iLeg', 'd_leg', 3); g.instanceCount = nd; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = FOLK.own(PLACE.solid(set, { geo: g, side: THREE.DoubleSide, uniforms: Object.assign({ tCards: v1(MODELS.tex('crowd', 'cards')) }, own), head: HEAD + 'varying vec4 vQ, vWho; varying vec3 vTop, vLeg, vAir;', fhead: `uniform sampler2D tCards; float cA = 1.0;
float h11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
// (what somebody far off wears: mostly dark, some grey, beige, blue, a little rust)
vec3 worn(float a, float b) { vec3 c = a < 0.55 ? vec3(0.020, 0.024, 0.034) : a < 0.75 ? vec3(0.075, 0.080, 0.090) : a < 0.90 ? vec3(0.21, 0.18, 0.14) : vec3(0.16, 0.062, 0.040); return c * (0.6 + 1.5 * b * b); }`,
      move: `{ vec3 e = (fxEye() - uOri) / U, o = vec3(iAt.x, 0.0, iAt.y) / 50.0; vec2 d = e.xz - o.xz; float far = length(d), s = 0.94 + 0.14 * iIs.z, code = floor(iIs.w * 255.0 + 0.5), mesh = step(3.5, code); code -= 4.0 * mesh; float row = step(1.5, code), side = mod(code, 2.0) > 0.5 ? -1.0 : 1.0, wide = mix(1.03, 8.2, row), up = isle(length(o.xz)), w = iIs.y; if (up <= 0.0 || length(o.xz) > ${F1(M.haze)} || mesh * uFar > 0.5) on = 0.0;
        d /= far; s *= up; if (row > 0.5) s = up; vQ = vec4(side * position.x * wide, position.y * (2.06 + 0.50 * row), position.z, far); vWho = vec4(floor(iIs.x * 255.0 + 0.5), row, w > 0.998 ? 0.0 : wave(w), floor(iIs.z * 255.0 + 0.5) + 3.0 * floor(iIs.x * 255.0 + 0.5)); vTop = iTop * iTop; vLeg = iLeg * iLeg; vec2 along = vec2(d.y, -d.x); if (row > 0.5) { float a = (iIs.z - 0.5) * 1.5; along = along * cos(a) + d * sin(a); }
        vec4 l = lampsAt(vec3(o.x, 1.1, o.z)); vAir = vec3(uDawn * under(o.xz), 0.34 * l.w + 1.3 * shopAt(o.xz), opened(onSquare(o.xz)) * hazed(length(o.xz)));
        if (position.z < 0.5) p = o + vec3(along.x, 0.0, along.y) * (position.x * wide * s) + vec3(0.0, (vQ.y - 0.0966) * s, 0.0);
        else { if (uDawn < 0.02) on = 0.0; vec2 sh = -${SUNXZ}, sd = normalize(sh); p = o + vec3(sh.x, 0.0, sh.y) * (max(vQ.y - 0.0966, -0.03) * s); p.xz += (row > 0.5 ? along : vec2(-sd.y, sd.x)) * (position.x * wide * s); p.y = 0.006 + 0.0008 * far; }
        n = vec3(0.0, 1.0, 0.0); }`, last: 'vOn *= vAir.z;',
      body: `{ vec2 q = vQ.xy, dx = dFdx(q) * vec2(0.1214, -0.0809), dy = dFdy(q) * vec2(0.1214, -0.0809); float dots = max(length(dx * vec2(512.0, 768.0)), length(dy * vec2(512.0, 768.0))), cell = floor(vWho.x + 0.5), seed = floor(vWho.w + 0.5), y = q.y;   // (rounded: a number that is the same at every corner still comes a hair off)
        vec3 top = vTop, leg = vLeg; vec4 t = vec4(0.0);
        if (vWho.y < 0.5) t = textureGrad(tCards, vec2((mod(cell, 8.0) + 0.5 + q.x * 0.97 / 1.03) / 8.0, (floor(cell / 8.0) + 1.0 - y / 2.06) / 6.0), dx, dy);
        else for (int i = 0; i < 2; i++) { float k = float(i), s = q.x / 1.025 + 0.5 * k + 40.0, n = floor(s) + 17.0 * k + seed * 7.0, a = h11(n), b = h11(n + 91.7), c = h11(n + 47.3), tall = 0.90 + 0.14 * b, u = (fract(s) - 0.5 + 0.22 * (c - 0.5)) / tall, v = (q.y - 0.18 * k - 0.24 * h11(n + 5.5)) / (2.06 * tall), end = abs(floor(s) + 0.5 - 0.5 * k - 40.0) / 4.0; if (a < 0.10 + 0.55 * end * end || abs(u) > 0.49 || v < 0.0 || v > 0.995) continue;   // (some places empty, more so towards its ends: no straight ranks)
          float w = floor(b * 47.99); vec4 t1 = textureGrad(tCards, vec2((mod(w, 8.0) + 0.5 + u * (c > 0.5 ? 1.0 : -1.0)) / 8.0, (floor(w / 8.0) + 1.0 - v) / 6.0), dx, dy); if (t1.a > max(t.a, 0.25)) { t = t1; y = v * 2.06; float z = h11(n + 11.1); top = worn(fract(a * 7.3), c); leg = worn(z * 0.8, b); } if (t.a > 0.6) break; }
        vec3 s = t.rgb * t.rgb; float a = t.a, b = s.r + s.g + s.b, thin = smoothstep(1.2, 3.5, dots), sun = clamp(vAir.x, 0.0, 1.0); a = mix(clamp((a - 0.42) / 0.30 + 0.5, 0.0, 1.0), min(a * 1.5, 1.0), thin);
        if (vQ.z < 0.5) { vec3 lamp = mix(vec3(0.40, 0.50, 0.78), vec3(1.80, 1.08, 0.58), smoothstep(0.10, 0.42, b) * sun), own1 = top * s.r + leg * s.g + vec3(0.32, 0.20, 0.14) * s.b, c = own1 * lamp * 1.7; float g = vWho.z, h = (y / 2.06 - 0.60) * 2.0, lit = exp(-h * h * 5.0), shade = 0.30 + 0.70 * smoothstep(0.05, 0.60, b);
          if (uDawn < 1.0) { vec3 e = own1 * ((0.34 + 0.5 * sqrt(b)) / (b + 0.06)); c = mix(e * (SKY * 1.45 + LAMP * vAir.y) * 1.36, c, uDawn); } else c += own1 * LAMP * vAir.y;
          if (g > 0.001) c = mix(c, c * vec3(1.0, 0.35, 0.5) + RED * 0.02, min(g, 1.0) * 0.8 * exp(-h * h * 1.6)) + RED * (g * shade * (0.40 * lit + 0.07)) + vec3(1.0, 0.42, 0.40) * (g * 0.07 * lit * lit * shade);
          m.emi = c; cA = a; }
        else { m.emi = vec3(0.0060, 0.0072, 0.0105) + RED * (0.02 * vWho.z * (1.0 - vQ.y / 2.06)); cA = a * (0.86 - 0.62 * vQ.y / 2.06) * sun; }
        if (cA < 0.03) discard; }` }), 'attribute vec2 iAt; attribute vec4 iIs; attribute vec3 iTop, iLeg;');
    m.fragmentShader = m.fragmentShader.replace(/vec3 c = night;[^}]*?uDawn\);/, 'vec3 c = m.emi * uGain.w;'); FOLK.last(m, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * cA) : vec4(fxFin(mix(vBk, c, vOn)), cA); if (uGo < 1.0) { if (vQ.z < 0.5 && cA < 0.25) discard; gl_FragColor.rgb *= gl_FragColor.a; }'); vs(m, LAMPS);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 7; root.add(e); return e;
  })(), cast = (() => { let n = 0; while (4 * n < D.length && (D[4 * n + 3] & 3) < 2) n++; const g = new THREE.InstancedBufferGeometry(); for (const k in dust.geometry.attributes) g.setAttribute(k, dust.geometry.attributes[k]); g.setIndex([4, 5, 6, 6, 5, 7]); g.instanceCount = g.userData.n = nf + n; g.boundingSphere = dust.geometry.boundingSphere;
    const e = new THREE.Mesh(g, dust.material); e.frustumCulled = false; e.renderOrder = 6; root.add(e); return e; })();   // (their shadows; a whole row far off throws none one could see)

  // ---- the town far off, all round, against the sky: its own houses that stand highest there, as the square would see them with the near ones gone
  // (src/models/city.mjs, skyline), the highest of them pressed down a little, and low roofs between them. Half haze; a few windows are lit
  const far = (() => {
    const S = MODELS.arr('city', 'skyline'), l = []; for (let i = 0; i < S.length; i += 4) { const r = S[i + 3] < 700 ? 0 : 1; l.push([S[i] / 1e4, .8 * S[i + 1] / 1e4, .10 * (1 - Math.exp(-S[i + 2] / 1200)), r]); } const h = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i < 140; i++) l.push([(i + .7 * h(i)) / 140 * 2 * Math.PI, .020 + .016 * h(i + 500), .014 + .016 * h(i + 900), 2]);
    l.forEach((e, i) => { const k = e[3]; e[3] = (k === 2 ? .84 : k ? .905 : .87) + .02 * h(i + 70); e.push(k); }); l.sort((a, b) => a[3] - b[3]);   // (the nearest first: going, each dot of them is laid once)
    const g = new THREE.InstancedBufferGeometry(), P = [-.5, 0, 0, .5, 0, 0, .5, .5, 0, 0, 1, 0, -.5, .5, 0]; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]); g.setAttribute('iS', new THREE.InstancedBufferAttribute(Float32Array.from(l.flatMap(e => e.slice(0, 4))), 4)); g.setAttribute('iK', new THREE.InstancedBufferAttribute(Float32Array.from(l, e => e[4]), 1)); g.instanceCount = l.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = PLACE.solid(set, { geo: g, side: THREE.DoubleSide, dotted: true, uniforms: own, head: HEAD + 'varying vec4 vF; varying vec3 vG;\n', fhead: 'float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }\n',
      move: `{ float R = iS.w, id = fract(sin(iS.x * 917.3 + iK) * 43758.5), tall = step(0.050, iS.z), th = iS.x + 2.0 * iS.y * position.x, k = position.y < 0.25 ? 0.0 : position.y < 0.75 ? 1.0 - (tall > 0.5 ? 0.02 : 0.10 + 0.24 * id) : 1.0; R *= ${F1(M.haze)};
        vec2 c = vec2(${F1(back([0, 0])[0])}, ${F1(back([0, 0])[1])}); p = vec3(c.x + R * sin(th), R * iS.z * k, c.y - R * cos(th)); n = vec3(-sin(th), 0.0, cos(th)); vF = vec4(2.0 * iS.y * position.x * R, p.y, R * iS.z, id); vG = vec3(iK, 2.0 * iS.y * R, tall); if (uAR > 0.5 || uOpen < 0.5) on = 0.0; }`, last: 'vOn = 1.0;',
      body: `{ float up = vF.y, a = smoothstep(0.55, 1.0, uOpen) * smoothstep(-3.0, 20.0, up) * (vG.x < 0.5 ? 0.62 : vG.x < 1.5 ? 0.46 : 0.36); vec2 e = vec2(vF.x / 3.1 + 40.0, up / 3.5), id = floor(e), q = fract(e); float px = max(fwidth(e.x), fwidth(e.y)), pane = step(0.32, q.x) * step(q.x, 0.68) * step(0.28, q.y) * step(q.y, 0.72), on = step(0.974, h21(id + 57.0 * vF.w)) * step(up, vF.z * 0.80) * step(4.0, up) * step(abs(vF.x), vG.y * 0.42);
        vec3 c = mix(vec3(0.030, 0.034, 0.052), vec3(0.052, 0.042, 0.044), vF.w); share = a; float l = on * mix(pane, 0.25, smoothstep(0.35, 1.0, px)); c = mix(c, vec3(1.0, 0.56, 0.22) * 0.55, l); night = c; m.emi = c; }` });
    m.fragmentShader = m.fragmentShader.replace(/vec3 c = night;[^}]*?uDawn\);/, 'vec3 c = night;'); FOLK.own(m, 'attribute vec4 iS; attribute float iK;');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 7; root.add(e); return e;
  })();
  // the sky, and whatever hangs behind it hidden as long as the square is there
  const sky = new THREE.CylinderGeometry(40, 40, 60, 96, 1, true), dusk = new THREE.Mesh(sky, FX.glass(set, { geo: sky, side: THREE.BackSide, uniforms: own, head: 'uniform float uDawn, uDay, uGo;\n' + PLACE.SKY })); dusk.material.fragmentShader = dusk.material.fragmentShader.replace(/gl_FragColor = [^;]*;/, 'gl_FragColor = vec4(fxFin(vBk + placeSky(-normalize(vV), uDay, uDawn)), 1.0) * (uGo * (1.0 - uAR));'); dusk.frustumCulled = false; dusk.renderOrder = 51; set.group.add(dusk);

  // ---- a little light in the air about whoever is lit, never wider than they are; and about the lamps
  const LIT = []; { const W = C.where, I = C.who, A = MODELS.arr('crowd', 'd_at'); for (let i = 1; i < nf; i++) if (I[4 * i + 2] < 255) LIT.push([W[4 * i], W[4 * i + 1], I[4 * i + 2] / 255]); for (let i = 0; i < nd - nf; i++) if (D[4 * i + 1] < 255) LIT.push([A[2 * i] / 50, A[2 * i + 1] / 50, D[4 * i + 1] / 255]); }
  const air = FX.glow(set, LIT.length + 1 + NL, { light: 1, fall: 9, uniforms: own, head: 'uniform float uDawn;\n' + HEAD, move: `if (iCol.a < 0.002) { light = 0.16 * (1.0 - 0.35 * uDawn); } else { if (iCol.a < 0.999) { light = 0.20 * wave(iCol.a / 0.996); } else light = 0.17 * uRed; } light *= isle(length(iPos.xz)); P = uOri + P * U; r *= U;` });
  LIT.forEach((p, i) => { air.at.iPos.set([p[0], 1.2, p[1], .32], 4 * i + 4); air.at.iCol.set([255, 66, 134, Math.max(2, Math.min(254, Math.round(254 * p[2])))], 4 * i + 4); }); air.at.iPos.set([M.her[0], M.her[1], M.her[2], .13 / U1], 0); air.at.iCol.set([255, 66, 134, 255], 0); SQ.lamps.forEach((l, i) => { const k = 4 * (LIT.length + 1 + i), c = back(l); air.at.iPos.set([c[0], 4.05, c[1], 1.5], k); air.at.iCol.set([255, 190, 108, 0], k); }); air.sent(); set.group.add(air);

  // ---- going: all of it as one, truly clear over what comes from behind. First how near everything is, by itself, over the other's; then each
  // dot once, the nearest, laid over the picture with what is left of it
  // going it lies over the network as one picture: before it the depth of what is there is wiped (`first`), and once it is half gone its own is, and
  // the network says again how near things are (`last`; FX.front). Two empty draws, for the moment they come at
  const wipe = (order, when) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, transparent: true })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.onBeforeRender = r => { if (when()) r.clearDepth(); }; root.add(m); set.mats.push(m.material); return m; };
  const first = wipe(100, () => true), last = wipe(120, () => set.uA.value <= .5);
  let went = false;   // (is it going?)
  const ALL = [[folk, 1], [stay, 2], [floor, 5], [cast, 6], [dust, 7], [far, 8]], clear = () => went || FX.u.uAR.value > .5; for (const [e] of ALL) { const m = e.material, a2c = e === dust; if (e === cast) continue; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; if (a2c) m.blending = THREE.NoBlending; Object.defineProperty(m, 'transparent', { configurable: true, get: () => went || (e === floor && FX.u.uAR.value > .5), set() {} }); Object.defineProperty(m, 'blending', { configurable: true, get: () => ((a2c ? went : clear()) ? THREE.CustomBlending : THREE.NoBlending), set() {} }); if (a2c) Object.defineProperty(m, 'alphaToCoverage', { configurable: true, get: () => !went, set() {} }); }
  const whole = v1(1); for (const e of [folk, stay, dust, floor, far]) e.material.uniforms.uA = whole; air.material.uniforms.uA = dial.uGo;   // (nothing here fades by itself: uGo)
  return Object.assign(set, {
    low: 1, scene: 'town',   // (low: a headset hangs it a little lower, engine/e5_xr.js; scene: one place with the set city, sets/look.js)
    mood: { top: '#141f39', low: '#0c1220', pool: '#223250', size: 1.5, up: .15 },   // (the town's: the sky the light changes in is this set's own)
    params: { crowd_dawn: 1, crowd_red: 0, crowd_grow: 0 },
    update(S, t) {
      const N = PLACE.now(S), g = S.crowd_grow, a = S.crowd_a === undefined ? 1 : S.crowd_a, b = .94 + .06 * Math.sin(t * 1.9), F = N.f, k = F ? F.s / PLACE.M : U1, on = N.here || S.crowd_a === undefined, small = !!F && F.s < 20, go = N.town || a >= .999 ? 1 : a * a * (3 - 2 * a);
      root.visible = dusk.visible = on; air.visible = on; if (!on) return;
      if (F) { const [q0, q1] = MODELS.meta('city').sq.at; root.position.set(F.x + F.s * q0 + .259 * 2.5 * k, F.y + F.s * (J.discY + PLACE.PY), F.z + F.s * q1 + .966 * 2.5 * k); } else root.position.set(OX, G, OZ); root.scale.setScalar(k); own.uU.value = k; own.uOri.value.copy(root.position); set.low = F ? K.prog(S.city_dive, .12, .5) : 1; if (F) set.low = K.smooth(set.low);
      dial.uDawn.value = N.dawn; dial.uGone.value = N.gone; dial.uGo.value = go; own.uOpen.value = N.open; own.uHouse.value = N.town && S.city_a > .25 ? 1 : 0; own.uFar.value = small ? 0 : 1; own.uIsle.value = K.lerp(K.lerp(60, 26, N.gone), 95, g);
      own.uRed.value = S.crowd_red * b; own.uGrow.value = g; f.fog(...N.fog); f.gain(N.gain[0], N.gain[1], .7);
      folk.visible = !small; dust.geometry.instanceCount = N.open > 0 ? nd : nf + M.home; cast.geometry.instanceCount = N.open > 0 ? cast.geometry.userData.n : nf + M.home; cast.visible = N.dawn > .02; far.visible = N.open > .5; SG.setDrawRange(0, small ? SQ.stay : 1 / 0);
      const c = go < 1 || (!N.town && S.net_a > .001); FX.front.set = c ? set : null; if (c) dial.uGo.value = Math.min(go, .9999); if (c !== went) { went = c; for (const [e, n] of ALL) e.renderOrder = c ? 100 + n : n; dusk.renderOrder = c ? 110 : 51; air.renderOrder = c ? 111 : 62; first.visible = last.visible = c; }
    },
    // what the page's lens is set to: once she is lit, she herself
    focus: (eye, at) => { if (own.uRed.value > 0) at.lerp(set.group.localToWorld(_red.set(X, G + H * .8, Z)), Math.min(1, own.uRed.value)); },
    anchors: { red: [X, G + H * 1.02, Z], light: J.rare, far: [X, G + .1, Z - 6], square: [X, G, Z] }, labels: [],
    cam: { default: [18, 20, 2.7, X, -.05, .2], square: [18, 20, 2.7, X, -.05, .2], close: [10, 10, 1.05, X, -.06, Z], wide: [14, 14, 4.6, X, .12, -.6] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['square', T('crowd.v.square')], ['close', T('crowd.v.close')], ['wide', T('crowd.v.wide')]] }, { key: 'lit', label: T('crowd.lit'), options: [['one', T('crowd.l.one')], ['all', T('crowd.l.all')], ['none', T('ctl.none')]] }],
    explore: c => ({ crowd_dawn: 1, crowd_red: c.lit === 'none' ? 0 : 1, crowd_grow: c.lit === 'all' ? 1 : 0 }),
    api: () => ({ near: M.figures, far: M.people - M.figures, lit: M.lit, of: M.people }),
  });
};
SETS.crowd.prep = ms => { const a = MODELS.twin || MODELS.prep('city', ms); return FOLK.prep(['c'])(ms) && a; };   // (what stays on the square is in the town's file)

// The 42 of the team (src/models/team.mjs): they stand and talk in fifteen conversations, four groups, each group in a pool of light of its
// own colour on one dark floor. A hand's breadth over every head hangs a small light, and the threads run from light to light.
// Coming (team_form): each sample flies to its place and lights whoever stands under it, from the head down; then the pools, then the
// threads. Going (team_a): the light goes back up, and the lights fly to forty-two proteins of the map, their threads with them.
const CREW = folkOf('team');
SETS.team = function (K) {
  const { THREE, prog, smooth, lerp } = K, set = K.newSet('team'), J = FUTURE_DATA.join, M = MODELS.meta('team'), arr = k => MODELS.arr('team', k), W = arr('t_where'), I = arr('t_who'), HD = arr('t_head'), E = arr('t_link'), WAY = arr('t_way'), NT = W.length / 4, WAYS = M.team.way, G = M.team.groups, TOP = M.team.lamp, U = .215, Y = -.42, v1 = x => ({ value: x }), f = FX.of(set);
  const root = new THREE.Group(); root.position.set(0, Y, 0); root.scale.setScalar(U); set.group.add(root); f.gain(.62, .52, .5, 1.25);
  const HUE = ['#f0ae66', '#6cbcae', '#dd8698', '#88a4e2'].map(h => FX.lin(h)), home = i => [HD[3 * i] * U, Y + HD[3 * i + 1] * U, HD[3 * i + 2] * U];
  // uSelf: what lights each of them: (how far down their light has come; ..); uOff: how far each light is from its place over the head
  const own = { uSelf: v1(new Float32Array(NT)), uOff: v1(new Float32Array(3 * NT)), uHead: v1(new Float32Array(HD)), uLit: v1(new Float32Array(4)), uOver: v1(0), uShut: v1(0), uAt: v1(G.map(g => new THREE.Vector2(...g))), uHue: v1(HUE.map(h => new THREE.Vector3(...h))) }, whole = v1(1);
  const HEAD = `uniform float uSelf[${NT}], uLit[4]; uniform vec3 uHead[${NT}], uHue[4]; uniform vec2 uAt[4]; uniform float uOver; varying vec4 vLit; flat varying float vGrp;\n`;
  // (vLit: the way to their own light, metres, and how much of it is here; vGrp: their group, and 8 more on skin)
  const MOVE = `{ int who = int(aLit.y * 255.0 + 0.5); float s = uSelf[who]; vec2 foot = aFoot / 1000.0; float g = 0.0, best = 1e9; for (int i = 0; i < 4; i++) { vec2 d = foot - uAt[i]; if (dot(d, d) < best) { best = dot(d, d); g = float(i); } }
    vLit = vec4(uHead[who] - p, (p.y - mix(2.05, -0.75, s)) / 0.75); vGrp = g + (aLit.w < 0.02 ? 8.0 : 0.0); if (s <= 0.0) on = 0.0; }`;
  // two lights beside the story's own: the group's lamp, high over the middle of its pool, and each one's own small light
  const BODY = `{ bool skin = vGrp > 7.5; int g = int(skin ? vGrp - 7.5 : vGrp + 0.5); vec3 H = uHue[g], q = vec3(vP.x, abs(vP.y - (${Y})), vP.z) / ${U};
    if (skin && gl_FrontFacing) { float t = clamp(texture2D(tTone, vUv).r * 1.3, 0.08, 1.4); m.col *= vec3(pow(t, -0.24), pow(t, 0.06), pow(t, 0.16)); m.col = mix(m.col, vec3(dot(m.col, vec3(0.42, 0.40, 0.18))) * 1.05, smoothstep(1.16, 1.27, t)); }   // (skin goes red as it goes dark; the white of an eye is white)
    vec3 L = vec3(uAt[g].x, ${TOP.toFixed(1)}, uAt[g].y) - q; float r = length(q.xz - uAt[g]) / 2.35, up = dot(m.n, normalize(L)), fall = exp(-r * r * r * r) * uLit[g];
    float o = m.open * m.open; m.emi += m.col * mix(H, vec3(0.9, 0.84, 0.76), skin ? 0.55 : 0.30) * (fall * (1.15 * max(up, 0.0) * mix(o, 1.0, 0.25) + 0.16 * (1.0 - m.n.y) * m.open));
    float d2 = dot(vLit.xyz, vLit.xyz), ln = dot(m.n, vLit.xyz) / sqrt(d2 + 1e-5); m.emi += m.col * mix(H, vec3(1.0, 0.78, 0.5), 0.55) * (max(0.75 * ln + 0.25, 0.0) * 0.050 / (d2 + 0.045) * m.open); }`;
  const GONE = 'float left = vOn * smoothstep(0.0, 1.0, vLit.w); if (left < 0.004) discard; gl_FragColor = uAR + uOver > 0.5 ? vec4(fxFin(c), 1.0) * left : vec4(fxFin(mix(vBk, c, left)), 1.0);';
  const folk = new THREE.Mesh(CREW.mesh('t'), CREW.solid(set, { geo: CREW.mesh('t'), uniforms: own, head: HEAD, move: MOVE, body: BODY, grain: { tile: 6, scale: 1, bump: .10, col: .08, rough: 0 }, grainOf: '9.0', coat: .03 })); CREW.last(folk.material, GONE); folk.frustumCulled = false; root.add(folk);
  // their images in the floor: plainer figures, upside down, gone a little way down; the floor lies over them
  const low = new THREE.Mesh(CREW.mesh('ts'), CREW.solid(set, { geo: CREW.mesh('ts'), uniforms: own, head: HEAD + 'uniform float uShut;', move: MOVE, side: THREE.BackSide, body: BODY, last: 'vN.y = -vN.y; vOn *= (1.0 - smoothstep(0.0, 1.1, p.y)) * (1.0 - uShut) * (1.0 - uAR) * smoothstep(0.35, 0.95, 0.25 * (uLit[0] + uLit[1] + uLit[2] + uLit[3])); if (uAR > 0.5) on = 0.0;' })); CREW.last(low.material, GONE.replace('uAR + uOver', 'uAR')); low.scale.y = -1; low.frustumCulled = false; low.renderOrder = 1; root.add(low); Object.defineProperty(low, 'visible', { configurable: true, get: () => folk.visible && own.uShut.value < .99, set() {} });
  // the floor: dark and satin, the four pools on it, and in each what the lamp's light and the story's own leave behind everybody
  const RIM = 6.4, disc = new THREE.CircleGeometry(RIM, 72).rotateX(-Math.PI / 2), floor = new THREE.Mesh(disc, FX.solid(set, { geo: disc, col: '#3b3d45', rough: .42, uniforms: Object.assign({ tSun: v1(CREW.grey('sun')), tOpen: v1(CREW.grey('open')), tPool: v1(CREW.grey('pool')) }, own), grain: { tile: 2, scale: 1, bump: .05, col: .18, rough: .10 }, grainOf: '0.55', fhead: 'uniform sampler2D tSun, tOpen, tPool; uniform float uLit[4], uShut; uniform vec3 uHue[4]; uniform vec2 uAt[4]; float cA = 1.0, edge = 1.0, dim = 0.0;',
    body: `{ vec2 g = vP.xz / ${U}, q = g / ${(2 * M.team.half).toFixed(2)} + 0.5; float r = length(g), all = 0.25 * (uLit[0] + uLit[1] + uLit[2] + uLit[3]), sh = all * all, op = mix(1.0, texture2D(tOpen, q).r, sh), pl = mix(1.0, texture2D(tPool, q).r, sh), sn = mix(1.0, texture2D(tSun, q).r, sh); m.sun = sn * all; m.open = op * op * mix(0.35, 1.0, all);
      vec3 wash = vec3(0.0); float sum = 0.0; for (int i = 0; i < 4; i++) { vec2 d = (g - uAt[i]) / vec2(2.30, 2.12); float e = dot(d, d); e = exp(-e * e * 0.9) * uLit[i]; wash += uHue[i] * e; sum += e; }
      m.emi += m.col * wash * (4.2 * pl * mix(op, 1.0, 0.35)); dim = clamp(0.30 * smoothstep(0.1, 0.95, 1.0 - sn) + 0.42 * smoothstep(0.12, 0.8, 1.0 - op) + 0.34 * (1.0 - pl) * min(sum, 1.0), 0.0, 0.8);   // (dim: over a real room only their shade lies there)
      float e5 = 1.0 - V.y; e5 *= e5 * e5 * e5 * e5; cA = mix(mix(0.90, 0.60, e5), 1.0, uShut); m.sun *= mix(1.0, 0.35, smoothstep(2.4, 6.0, r)); m.open *= mix(1.0, 0.5, smoothstep(2.4, 6.0, r)); edge = (1.0 - smoothstep(4.3, ${RIM.toFixed(1)}, r)) * smoothstep(0.0, 0.5, all); }` })); {
    const m = floor.material; CREW.last(m, 'gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, dim * edge * vOn) : vec4(fxFin(c), 1.0) * (cA * edge * vOn);'); FX.over(m); } floor.renderOrder = 45; floor.frustumCulled = false; root.add(floor);
  // (under the page's lens: the floor says how near it is, a finger's breadth lower, or its shadows are blurred as the wall behind)
  const lens = () => FX.u.uFin.value < .5, plain = (geo, mat, order, when) => { const e = new THREE.Mesh(geo, mat); set.mats.push(mat); e.frustumCulled = false; e.renderOrder = order; Object.defineProperty(e, 'visible', { configurable: true, get: when, set() {} }); root.add(e); return e; };
  const bed = plain(new THREE.CircleGeometry(4.2, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }), 46, () => lens() && floor.visible && own.uLit.value[0] > .5); bed.position.y = -.02;
  // the threads. Each end goes where its light goes (uOff); they grow one kind after the other: in a conversation, from one to the next, between the groups
  const curves = []; for (let k = 0; k < E.length / 4; k++) { const kind = E[4 * k + 2], pts = []; for (let i = 0; i < WAYS; i++) { const j = 3 * (WAYS * k + i); pts.push([WAY[j] / 1000 * U, Y + WAY[j + 1] / 1000 * U, WAY[j + 2] / 1000 * U]); } curves.push({ pts, w: kind > 1 ? .0011 : .0009, col: kind > 1 ? '#e6c79a' : HUE[E[4 * k + 3]].map((v, i) => .82 * v + .18 * [.9, .66, .4][i]), light: [.92, .74, .50][kind], seed: E[4 * k] / 255, free: E[4 * k + 1] / 255 }); }
  const line = Object.assign({ uForm: v1(1), uFade: v1(1) }, own), ties = FX.threads(set, curves, { minPx: .7, maxPx: 1.9, light: .85, hot: .12, pulse: [.16, 1, 90, .8], uniforms: line, head: `uniform vec3 uOff[${NT}]; uniform float uForm, uFade;`,
    move: `{ int i = int(iAux.z * 255.0 + 0.5), j = int(iAux.w * 255.0 + 0.5); vec3 a = uOff[i], b = uOff[j]; A += mix(a, b, s2.x); B += mix(a, b, s2.y); vec3 way = (b - a) * (s2.y - s2.x); Ta = normalize(Ta * distance(iA.xyz, iB.xyz) + way); Tb = normalize(Tb * distance(iA.xyz, iB.xyz) + way);
      float t0 = iCol.a > 0.85 ? 0.72 : iCol.a > 0.6 ? 0.80 : 0.87, g = clamp((uForm - t0) / 0.12, 0.0, 1.0), sB = max(s2.y, s2.x + 1e-4), e = clamp((g * 1.0001 - s2.x) / (sB - s2.x), 0.0, 1.0); if (g < 1.0) { B = mix(A, B, e); s2.y = mix(s2.x, sB, e); if (e <= 0.0) light = 0.0; } light *= uFade; }`, last: 'vX.z = fract(iAux.z * 157.0);' }); set.group.add(ties);
  const near = v1(0), dots = FX.beads(set, NT, { rough: .3, glow: 2.6, minPx: 1.1, uniforms: { uFront: near }, head: 'uniform float uFront;', last: 'r += uFront;' }), halo = FX.glow(set, NT, { light: .5, fall: 10 }); set.group.add(dots, halo);
  const lamps = v1(1); for (const e of [dots, ...dots.children, halo, ties, ...ties.children]) e.material.uniforms.uA = lamps; for (const e of [folk, low, floor]) e.material.uniforms.uA = whole;   // (nothing here fades by itself: the light goes)
  // which sample becomes whom: as near as may be, all together
  const from = Array.from({ length: NT }, (_, i) => J.embed(i)), is = from.map((_, i) => i), far = (a, i) => { const h = home(i); return (a[0] - h[0]) ** 2 + (a[1] - h[1]) ** 2 + (a[2] - h[2]) ** 2; };
  for (let r = 0; r < 12; r++) for (let i = 0; i < NT; i++) for (let j = i + 1; j < NT; j++) if (far(from[is[i]], j) + far(from[is[j]], i) < far(from[is[i]], i) + far(from[is[j]], j) - 1e-6) [is[i], is[j]] = [is[j], is[i]];
  // and which protein each light goes to: of the map's four hundred best connected the nearest to where they stood, spread over the whole ball
  const goal = (() => { const P = FUTURE_DATA.place.p, D = FUTURE_DATA.net.deg, best = Array.from(D, (d, i) => [d, i]).sort((a, b) => b[0] - a[0]).slice(0, 400).map(e => e[1]), used = new Set(); return Array.from({ length: NT }, (_, i) => { const a = [W[4 * i] / 5, ((i * .618) % 1 - .5) * 1.2 + .1, W[4 * i + 1] / 5]; let b = best[0], bd = 1e9; for (const q of best) { if (used.has(q)) continue; const d = (P[3 * q] - a[0]) ** 2 + (P[3 * q + 1] - a[1]) ** 2 + (P[3 * q + 2] - a[2]) ** 2; if (d < bd) { bd = d; b = q; } } used.add(b); return [P[3 * b], P[3 * b + 1], P[3 * b + 2]]; }); })();
  // going they lie over the network as one picture: before them the depth of what is there is wiped, and once they are half gone their own is, and
  // the network says again how near things are (as the square goes, above; FX.front)
  const wipe = (order, when) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, transparent: true })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.onBeforeRender = r => { if (when()) r.clearDepth(); }; root.add(m); set.mats.push(m.material); return m; };
  let went = false, out = 0; const first = wipe(100, () => true), last = wipe(111, () => out > .55), sharp = v1(0), ALL = [[folk, 0, 103], [floor, 45, 101], [bed, 46, 104], [dots, dots.renderOrder, 112], [dots.children[0], dots.renderOrder, 112], [halo, halo.renderOrder, 114], [ties, ties.renderOrder, 113]];
  { const m = folk.material, soft = () => went || (FX.u.uAR.value > .5 && pf < .8); FX.over(m); m.depthWrite = true;   // (over a real room they come see-through, as they go everywhere)
    Object.defineProperty(m, 'transparent', { configurable: true, get: soft, set() {} }); Object.defineProperty(m, 'blending', { configurable: true, get: () => (soft() ? THREE.CustomBlending : THREE.NoBlending), set() {} }); for (const e of [dots, dots.children[0]]) Object.defineProperty(e.material, 'transparent', { configurable: true, get: () => went, set() {} }); }
  // (the page's lens, meanwhile: a sheet of depth behind them, first far off, so that the network lies soft behind the people, then where the network
  // is: it has come into focus before the first of them is thin enough to be seen through; at the end the sheet goes back as the network's own depth comes)
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); plain(g, new THREE.ShaderMaterial({ name: 'team-focus', uniforms: { uSharp: sharp }, colorWrite: false, transparent: true, toneMapped: false, vertexShader: `uniform float uSharp; void main() { float D = max(0.05, -(modelViewMatrix * vec4(0.0, ${(-Y / U).toFixed(3)}, 0.0, 1.0)).z) / max(uSharp, 0.02); gl_Position = vec4(position.xy, min(projectionMatrix[3][2] / D - projectionMatrix[2][2], 0.99999), 1.0); }`, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' }), 115, () => went && lens()); }
  Object.defineProperty(ties.children[0], 'visible', { configurable: true, get: lens, set() {} });   // (their own threads say how near they are all the time)
  const mid = g => { let s = 0, n = 0; for (let i = 0; i < NT; i++) if (I[4 * i + 2] === g) { s += own.uSelf.value[i]; n++; } return s / n; }, end = s => { let b = 0; for (let i = 1; i < NT; i++) if (s * HD[3 * i] > s * HD[3 * b]) b = i; return home(b); }, turn = i => ((I[4 * i + 3] * 7) % 15) / 15 * .13 + ((i * .618) % 1) * .05; let pf = -1, po = -1;
  return Object.assign(set, {
    mood: { top: '#12131c', low: '#08080c', pool: '#2b2c3d', size: 1.1, up: .10 },
    params: { team_form: 1 },
    update(S) {
      const fm = S.team_form, a = S.team_a === undefined ? 1 : S.team_a, here = fm > .99, c = here && (a < 1 || S.net_a > .001);
      if (c !== went) { went = c; for (const [e, n, m] of ALL) e.renderOrder = c ? m : n; first.visible = last.visible = c; } if (c) FX.front.set = set; else if (FX.front.set === set) FX.front.set = null;
      out = here ? 1 - a : 0; own.uOver.value = c ? 1 : 0; own.uShut.value = here ? smooth(prog(S.net_a || 0, 0, .2)) : 0;   // (as the network comes the floor stops showing what is under it)
      near.value = .06 * (1 - prog(fm, .0, .08));   // (while they lie where the network's own beads do, over those as they go)
      lamps.value = here ? smooth(prog(a, 0, .10)) : Math.min(1, a * 3.5); line.uForm.value = fm; line.uFade.value = 1 - smooth(prog(out, .42, .78)); sharp.value = smooth(Math.max(prog(S.net_a || 0, .25, .95), prog(out, 0, .16))) * (1 - smooth(prog(out, .56, .94))); ties.visible = fm > .72;
      if (Math.abs(fm - pf) < 1e-5 && Math.abs(out - po) < 1e-5) return; pf = fm; po = out;
      const P = dots.at.iPos, C = dots.at.iCol, Q = halo.at.iPos, R = halo.at.iCol, O = own.uOff.value;
      for (let i = 0; i < NT; i++) {
        const w = turn(i), e = smooth(prog(fm, .01 + w, .33 + w)), s = smooth(prog(fm, .23 + w, .54 + w)) * (1 - smooth(prog(out, .07 + .9 * w, .42 + 1.1 * w))), g = smooth(prog(out, .30 + w, .76 + .9 * w)), q = from[is[i]], h = home(i), z = goal[i], hue = HUE[I[4 * i + 2]]; own.uSelf.value[i] = s;
        for (let k = 0; k < 3; k++) { const at = lerp(lerp(q[k], h[k], e) + (k === 1 ? .11 * Math.sin(Math.PI * e) : 0), z[k], g) + (k === 1 ? .10 * Math.sin(Math.PI * g) : 0); P[4 * i + k] = Q[4 * i + k] = at; O[3 * i + k] = e < 1 ? 0 : at - h[k]; }
        P[4 * i + 3] = lerp(lerp(.022, .0040, e * e), .0058, g); Q[4 * i + 3] = lerp(lerp(.05, .020, e), .034, g); for (let k = 0; k < 3; k++) C[4 * i + k] = R[4 * i + k] = lerp([255, 218, 168][k], 255 * Math.sqrt(Math.min(1, .55 * hue[k] + .45 * [1, .73, .43][k])), e); C[4 * i + 3] = 255; R[4 * i + 3] = 255 * lerp(1, .60, e);
      }
      for (let g = 0; g < 4; g++) own.uLit.value[g] = mid(g); const lit = own.uSelf.value.some(v => v > 0); folk.visible = lit; floor.visible = lit; dots.sent(); halo.sent();
    },
    anchors: { team: [0, Y + .46, 0], left: end(-1), right: end(1), core: [0, 0, 0] }, labels: [],
    cam: { default: [4, 25, 3.05, 0, -.2, -.1], team: [4, 25, 3.05, 0, -.2, -.1], close: [-14, 12, 1.8, -.62, -.24, .2] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['team', T('team.v.team')], ['close', T('team.v.close')]] }, { key: 'form', label: T('team.form'), options: [['people', T('team.f.people')], ['points', T('team.f.points')]] }],
    explore: c => ({ team_form: c.form === 'points' ? 0 : 1 }),
    api: () => ({ people: NT, ties: E.length / 4 }),
  });
};
SETS.team.prep = CREW.prep(['t', 'ts']);
