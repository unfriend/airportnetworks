// The brain's folded skin over the hand area, and how it opens: the crown we go to is cut across from groove to groove and the piece before the cut comes away, so that one looks at the
// cortex's edge (br_block.js) with the brain running on to all sides (the way down the brain: src/notes/br_fold.md). Two nets of corners laid over a ball, one behind the cut and one before
// it; how far the skin stands out, its colour and its vessels are pictures one inside the other (models/br_skin.py). Lengths in the pictures: millimetres; the level: micrometres.
SETS.br_fold = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_fold'), L = TRIP.level(set, SETS.br_fold.world), M = MODELS.meta('br_fold'), P = M.plates, R0 = M.r0;
  FX.of(set).gain(1.05, .75, 1);
  const tex = n => { const t = MODELS.tex('br_fold', n); t.anisotropy = 8; return t; }, C = P.map(p => tex('c' + p.k)), H = P.map(p => tex('n' + p.k)), G = P.map(p => { const a = MODELS.arr('br_fold', 'h' + p.k), t = new THREE.DataTexture(a.subarray(0, 65536), 256, 256, THREE.RedFormat, THREE.HalfFloatType); let o = 0; for (let n = 256; n; n >>= 1) { t.mipmaps.push({ data: a.subarray(o, o + n * n), width: n, height: n }); o += n * n; } t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; if (set.own) set.own(t); return t; }), v4 = (a = 0, b = 0, c = 0, d = 0) => ({ value: new THREE.Vector4(a, b, c, d) });
  const U = { uFr: { value: new THREE.Matrix3() }, uAt: v4(), uCut: v4(), uLd: v4(), uMk: { value: tex('mask') } }; P.forEach((p, i) => { U['uC' + i] = { value: C[i] }; U['uH' + i] = { value: H[i] }; U['uZ' + i] = { value: G[i] }; U['uP' + i] = v4(p.u, p.v, 1 / p.w, 0); U['uR' + i] = v4(p.lo, p.hi - p.lo, M.maskW, M.sd); });
  const each = f => P.map((p, i) => f(i)).join(' ');
  const head = `uniform highp mat3 uFr; uniform highp vec4 uAt, uCut, uLd, ${each(i => `uP${i}, uR${i}`).replace(/ (?=uP)/g, ', ')}; uniform highp sampler2D ${each(i => `uH${i}, uZ${i}`).replace(/ (?=uH)/g, ', ')}, uMk; varying highp vec2 vG; varying highp float vD;
vec2 plq(vec2 g, vec4 q) { return vec2(0.5 + (g.x - q.x) * q.z, 0.5 + (g.y - q.y) * q.z); }
float plin(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.86, 2.0 * sqrt(sqrt(dot(w, w)))); }
float away(vec2 g) { vec4 k = texture2D(uMk, vec2(0.5) + g * (1.0 / uR0.z)); float s = k.r * uR0.w; return smoothstep(0.45, 2.8, s) * step(0.0, g.y) * smoothstep(0.0, 1.6 + 0.15 * uCut.y, uCut.y - g.y + 0.10 * s) * uCut.x; }`;
  const move = `vG = uAt.xy + vec2(p.x, p.z) * uAt.z; vG.y *= step(0.0, p.y); float before = step(1.5, p.y); float h; { vec2 q = plq(vG, uP0); h = textureLod(uZ0, q, uLd.x).r; ${P.slice(1).map((p, j) => `q = plq(vG, uP${j + 1}); h = mix(h, textureLod(uZ${j + 1}, q, uLd.${'yz'[j]}).r, plin(q));`).join(' ')} }
vD = before * away(vG); float a = max(length(vG), 1e-5), th = a * ${(1 / R0).toFixed(8)}, sA = sin(th), sB = sin(th * 0.5); p = vec3(vG.x / a * sA * (${R0.toFixed(3)} + h), h * cos(th) - ${(2 * R0).toFixed(3)} * sB * sB - vD, vG.y / a * sA * (${R0.toFixed(3)} + h)) * 1000.0; n = vec3(0.0, 1.0, 0.0);`;
  const fhead = `uniform highp sampler2D ${each(i => `uC${i}`).replace(/ /g, ', ')};`;
  const body = `{ float rim = length(vG) + 1.6 * sin(vG.x * 0.31 + 2.0 * sin(vG.y * 0.17)) * sin(vG.y * 0.29); if (rim > uCut.z) discard;
vec2 q = plq(vG, uP0); vec3 c = texture2D(uC0, q).rgb; vec3 g = texture2D(uH0, q).rgb, gs = textureLod(uH0, q, uLd.w).rgb; ${P.slice(1).map((p, j) => `q = plq(vG, uP${j + 1}); { float w = plin(q); if (w > 0.002) { c = mix(c, texture2D(uC${j + 1}, q).rgb, w); g = mix(g, texture2D(uH${j + 1}, q).rgb, w); } }`).join(' ')}
vec2 t = g.xy * 2.0 - 1.0, ts = gs.xy * 2.0 - 1.0; vec3 N = vec3(t.x, sqrt(max(1.0 - dot(t, t), 0.02)), t.y), NS = normalize(vec3(ts.x, sqrt(max(1.0 - dot(ts, ts), 0.02)), ts.y)); m.col = c * c; float gr = texture2D(uMk, vec2(0.5) + vG * (1.0 / uR0.z)).g; m.open = mix(1.0, 0.42, gr); m.sun = mix(1.0, 0.55, gr); m.rough = 0.42; float wet = 1.0;
if (vD > 0.10) { vec4 was = vec4(m.col, m.rough); vec2 so = vec2(m.open, m.sun); float in_ = smoothstep(0.10, 0.45, vD); float s = texture2D(uMk, vec2(0.5) + vG * (1.0 / uR0.z)).r * uR0.w, d = min(vD, s * 1.15) - 0.35 * exp(-abs(vD - s * 1.15) * 1.6); vec2 w1 = vG + 0.21 * sin(vG.yx * 5.3 + 1.7) + 0.09 * sin(vG.yx * 13.1); float n1 = 0.5 * sin(w1.x * 7.1 + w1.y * 3.9) * sin(w1.y * 8.3 - w1.x * 2.7) + 0.32 * sin(w1.x * 17.3 - w1.y * 11.9) * sin(w1.y * 19.7 + w1.x * 9.1);
  d += 0.05 * n1; vec3 grey = mix(vec3(0.40, 0.235, 0.20), vec3(0.47, 0.30, 0.235), smoothstep(0.3, 1.4, d)); grey = mix(grey, vec3(0.36, 0.215, 0.19), smoothstep(1.5, 2.4, d)); vec3 white = vec3(0.70, 0.60, 0.49); m.col = mix(grey, white, smoothstep(2.55, 2.95, d)) * (0.94 + 0.06 * n1); m.col = mix(vec3(0.42, 0.10, 0.08), m.col, smoothstep(0.0, 0.10, d)); 
  N = normalize(mix(NS, vec3(0.0, 1.0, 0.0), 0.3)); m.open = mix(0.75, 0.40, smoothstep(0.0, 5.0, vD)); m.sun = m.open; m.rough = 0.5; wet = 0.55; m.col = mix(was.rgb, m.col, in_); m.rough = mix(was.a, m.rough, in_); m.open = mix(so.x, m.open, in_); m.sun = mix(so.y, m.sun, in_); N = normalize(mix(NS, N, in_)); }
N = normalize(uFr * N); NS = normalize(uFr * NS); m.n = N; vec3 W = normalize(mix(NS, N, 0.35)); float fc = max(dot(N, V), 0.0); { vec3 r = 2.0 * dot(W, V) * W - V, e3 = textureLod(uEnv, r, 1.5).rgb; e3 *= e3 / (e3 + 2.0); float e = 1.0 - max(dot(W, V), 0.0); m.emi += e3 * (0.050 + 0.20 * e * e * e * e) * wet * m.open; float hs = max(dot(W, normalize(uKey + V)), 0.0); m.emi += uKeyC * (pow(hs, 420.0) * 1.1 + pow(hs, 60.0) * 0.07) * wet * m.sun; } m.emi += m.col * vec3(0.05, 0.03, 0.028); }`;
  // a net before the cut (z 0 and more), one behind it; finer near the cut's line, as far to the sides as a headset sees
  const V = BR.hi ? [260, 150] : [220, 130], WX = BR.hi ? 5.2 : 11, WZ = 13, bow = (u, w, b = .35) => w * (b * u + (1 - b) * u * u * u), nets = [-1, 1].map(sg => {
    const [nx, nz] = V, pos = new Float32Array((nx + 1) * (nz + 1) * 3), nor = new Float32Array(pos.length), ix = new Uint32Array(nx * nz * 6); for (let j = 0, i = 0; j <= nz; j++) for (let k = 0; k <= nx; k++, i += 3) { pos[i] = bow(k / nx * 2 - 1, WX); pos[i + 1] = sg > 0 ? 2 : 1; pos[i + 2] = sg * bow(j / nz, WZ, .12); nor[i + 1] = 1; }
    for (let j = 0, i = 0; j < nz; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, b = a + 1, d = a + nx + 1, e = d + 1; const t = sg > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d]; for (const v of t) ix[i++] = v; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
    const m = new THREE.Mesh(geo, FX.solid(set, { col: '#ffffff', rough: .42, wrap: .30, near: 1, uniforms: U, head, fhead, move, body })); m.frustumCulled = false; m.name = sg < 0 ? 'folds behind' : 'folds before'; L.g.add(m); return m;
  });
  const f = [0, 0, 0], e = [0, 0, 0], m4 = new THREE.Matrix4();
  return Object.assign(set, {
    mood: { top: '#3a2c2b', low: '#171011', pool: '#5a423e', size: 1.3 }, params: { brain_who: 0 },
    update(S) {
      if (!L.put(S)) return; BR.lean(L, S.brain_who > .5 ? 'm' : 'w'); L.focus(e); wayPath.back(BR.q, e, f); const lw = L.lw, k = L.k, mm = 1 / k / 1000, open = smooth(-1.12, -2.05, lw);
      U.uAt.value.set(f[0] / 1000, 0, mm, 0); U.uCut.value.set(Math.min(7.5, .15 + 9 * open), 26 * Math.pow(open, 1.3), M.edge, 0); { const l = i => Math.max(0, 1 + Math.log2(.03 * mm * 256 / P[i].w)); U.uLd.value.set(l(0), l(1) || 0, P.length > 2 ? l(2) : 0, 3.5); } U.uFr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion)); nets[1].visible = lw > -2.95;
    },
  });
};
SETS.br_fold.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-.92, -1.05, -3.2, -3.35] };
SETS.br_fold.prep = ms => MODELS.prep('br_fold', ms);
