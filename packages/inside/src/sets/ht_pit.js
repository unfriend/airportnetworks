// The way through the heart's front wall (models/ht_pit.py, notes/ht_pit.md): a knife's window with three floors like broad stairs, and the heart's own skin round it. On each floor the bundles of muscle run another way: aslant outside, round the
// heart in the middle, aslant the other way inside; on the walls between them one sees their ends. It opens as a slit does, by its corners: no pixel is ever dropped for it.
//   HT.pit.make(ms)      its shapes, once they are there: { cut, skin, ext }: ext: which triangles of the giver's heart lie outside it and can be seen on this way
//   HT.pit(set, u)       { cut, skin }: two meshes in the giver's own millimetres; u: the numbers they share with the rest of the heart (sets/ht_wall.js)
//   HT.pit.frame         the wall's own frame (x round the heart, y to its base, z out of it, 0 on its skin) in the giver's millimetres: { at, al, ac, ou }
HT.pit = (set, u) => {
  const file = FLESH.file('ht_pit'), { cut, skin } = HT.pit.make(), pic = (k, any = 8) => { const t = file.pic(k); t.wrapS = THREE.ClampToEdgeWrapping; t.anisotropy = any; return { value: t }; }, slope = (2 * file.meta.range).toFixed(2), H = file.meta.half.toFixed(1), [y1, y2] = file.meta.steps, n2 = x => x.toFixed(2);
  const one = (g, more, body) => { const m = FX.solid(set, { geo: g, uv: true, rough: .4, wrap: .14, thin: .35, uniforms: Object.assign({}, u, more), head: HT.skin.HEAD + 'uniform vec4 uPress; varying vec3 vRest, vTx;\n', fhead: 'uniform sampler2D tC, tR, uTile, uFur, tDeep;\n' + FLESH.FUR + HT.net.deep(), move: HT.skin.CUT, last: 'vTx = A * uAl; vOn *= 1.0 - uPress.y * smoothstep(uPress.z, uPress.w, length(vP.xy));', body: `
vec3 N = normalize(vN), T = normalize(vTx - N * dot(N, vTx)), B = cross(N, T); vec4 c9 = texture2D(tC, vUv), r9 = texture2D(tR, vUv); vec2 s9 = (0.5 - r9.rg) * ${slope};
${body}` }), e = new THREE.Mesh(g, HT.skin.front(m)); e.frustumCulled = false; return e; };
  return {
    // (its middle floor, as one comes near, wears the net's own picture, the bundles only as a tone in it, until the cells themselves stand there)
    cut: one(cut, { tC: pic('cut'), tR: pic('cutR') }, `
m.col = c9.rgb * c9.rgb * 1.06; m.sun *= 0.10 + 0.90 * r9.b; m.open = 0.92; vec2 q9 = vRest.xy; float px = length(fwidth(q9)) * 0.7;
if (uNigh.y > 0.0) { vec4 t9 = texture2D(uTile, vUv * vec2(31.0, 57.0)), f9 = flFur(uFur, vUv * vec2(12.0, 25.0), px); float k9 = uNigh.y; m.col *= 1.0 + k9 * (0.36 * (t9.b - 0.5) + 0.34 * (f9.b - 0.5)); s9 += k9 * ((f9.rg - 0.5) * 0.55 + (t9.ab - 0.5) * 0.25); }     // (closer than the picture is fine: a grain of its own)
m.n = normalize(N - (T * s9.x + B * s9.y) * 0.92); m.rough = 0.36 + 0.30 * (1.0 - r9.b); m.emi += m.col * vec3(0.22, 0.075, 0.045) * (1.0 - 0.8 * m.sun);     // (in the shade the light that comes through the flesh)

{ float e9 = clamp(dot(N, V), 0.0, 1.0); m.rough = mix(0.80, m.rough, smoothstep(0.05, 0.55, e9)); }
float in9 = smoothstep(-2.50, -2.56, vRest.z - 0.0) * smoothstep(${n2(y1 + .45)}, ${n2(y1 + 1.15)}, q9.y) * (1.0 - smoothstep(${n2(y2 - .55)}, ${n2(y2)}, q9.y)); in9 *= uNigh.z * (1.0 - smoothstep(0.30, 0.75, length(vec2(dFdx(vRest.z), dFdy(vRest.z))) / max(px * 1.43, 1e-6)));     // (not where the floor turns up into the wall: from above it would lie there drawn out)
if (in9 > 0.0) { float o9 = max(smoothstep(2.6, 4.6, abs(q9.x)), smoothstep(1.85, 3.7, abs(q9.y))), l9 = dot(m.col, vec3(0.6, 0.25, 0.15)); vec4 v9 = texture2D(uTile, q9 * vec2(0.055, 0.115) + 0.37); vec3 d9 = htDeep(q9, 1.0);
  // (the piece is laid down again and again: here and there another part of it lies on it, until the cells themselves are near, so that no eye finds the pattern)
  float w9 = max(o9, 1.0 - smoothstep(0.35, 0.80, uNigh.w)); if (w9 > 0.0) { float a9 = smoothstep(0.42, 0.58, texture2D(uTile, q9.yx * vec2(0.21, 0.083) + 0.11).a) * w9, b9 = smoothstep(0.44, 0.60, texture2D(uTile, q9 * vec2(0.067, 0.19) + 0.71).b) * w9; d9 = mix(d9, htDeep(vec2(0.613, 0.271) - q9 * 0.93, 1.0), a9); d9 = mix(d9, htDeep(q9 * 1.11 + vec2(0.377, -0.419), 1.0), b9 * (1.0 - 0.5 * a9)); }
  d9 *= mix(1.0, clamp(0.30 + 4.4 * l9, 0.25, 1.75) * clamp(0.30 + 0.70 * dot(m.n, uKey) / max(dot(N, uKey), 0.25), 0.45, 1.35), 1.0 - uNigh.w); d9 *= mix(vec3(1.0), (0.62 + 0.76 * v9.a) * mix(vec3(0.84, 0.86, 1.22), vec3(1.10, 1.02, 0.90), v9.b), o9);     // (further out no two of its pieces are lit alike)
m.emi += d9 * in9; m.col *= 1.0 - in9; m.rough = mix(m.rough, 0.9, in9); m.open *= 1.0 - in9 * uNigh.w; m.sun *= 1.0 - in9 * uNigh.w; }
`),
    skin: one(skin, { tC: pic('skin'), tR: pic('skinR') }, `
float steep = smoothstep(0.14, 0.46, length(s9)), fat9 = smoothstep(0.42, 0.58, c9.g / max(c9.r, 0.02)); m.col = mix(c9.rgb * c9.rgb, pow(c9.rgb, vec3(1.55, 1.75, 1.75)) * 1.15, uOld); m.sun *= 0.25 + 0.75 * r9.b; float px = length(fwidth(vRest.xy)) * 0.7;
if (uNigh.y > 0.0) { vec2 g9 = vUv * 50.0; px = length(fwidth(g9)) * 0.7; vec4 t9 = flFur(uFur, g9.yx * 0.121 + 0.31, px * 0.22), f9 = flFur(uFur, g9 * 0.55, px); float k9 = uNigh.y; m.col *= 1.0 + k9 * (0.34 * (t9.b - 0.5) + 0.30 * (f9.b - 0.5)); s9 += k9 * ((f9.rg - 0.5) * 0.40 + (t9.gr - 0.5) * 0.24); }
s9 *= min(1.0, 0.42 / max(length(s9), 0.001));     // (no edge of the relief so steep that it mirrors the sky from its side: those were silver threads)
m.n = normalize(N - (T * s9.x + B * s9.y)); m.rough = mix(mix(0.34, 0.44, fat9), 0.62, uOld); m.rough = mix(m.rough + 0.12 * uNigh.y, 0.88, steep); m.sun *= 1.0 - 0.18 * steep; m.open *= 1.0 - 0.25 * steep; m.wrap = mix(0.12, 0.30, fat9); m.thin *= 1.0 + fat9; ${HT.skin.SIDE}
`),
  };
};
HT.pit.make = FLESH.beside('heart/pit', function* () {
  const F = FLESH.file('ht_pit'), M = F.meta, D = MODELS.meta('heart'), E = SETS.heart.got.ext, A = M.axes, AT = M.at, q = M.q, W = M.powers, C = F.arr('beat'), nw = W.length;
  const cols = (a, n, c, o, one) => { for (let k = 0, j = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++, j++) { v += a[j]; o[c * i + k] = one ? (v << 24 >> 24) : (v << 16 >> 16); } } return o; }, turn = (x, y, z, k) => A[k] * x + A[3 + k] * y + A[6 + k] * z;
  // how the beat moves a place of the wall: the giver's field there, as the model has fitted it (squeeze x y z, twist in degrees)
  const pw = new Float64Array(24), field = (x, y, z, o) => { x /= 24; y /= 24; z /= 24; for (let i = 0, a = 1, b = 1, c = 1; i < 8; i++) { pw[i] = a; pw[8 + i] = b; pw[16 + i] = c; a *= x; b *= y; c *= z; } o[0] = o[1] = o[2] = o[3] = 0; for (let i = 0; i < nw; i++) { const w = W[i], v = pw[w[0]] * pw[8 + w[1]] * pw[16 + w[2]]; for (let k = 0; k < 4; k++) o[k] += v * C[7 * i + k]; } };
  const out = {}, f4 = new Float64Array(4);
  for (const name of ['cut', 'skin']) {
    const { n, tris } = M[name], P = cols(F.arr(name + '_p'), n, 3, new Int32Array(3 * n)), G = cols(F.arr(name + '_g'), n, 3, new Int32Array(3 * n)), O = cols(F.arr(name + '_n'), n, 2, new Int32Array(2 * n), true), h = F.arr(name + '_i'), I = new Uint16Array(3 * tris), pos = new Float32Array(3 * n), rest = new Float32Array(3 * n), N = new Int8Array(4 * n), U = new Int16Array(4 * n), S = new Int16Array(4 * n), uv = new Float32Array(2 * n), K = new Uint8Array(4 * n); yield;
    for (let i = 0, top = 0; i < 3 * tris; i++) { const v = top - h[i]; I[i] = v; if (v === top) top++; } yield;
    const T = cols(F.arr(name + '_u'), n, 2, new Int32Array(2 * n)), bk = name === 'skin' ? F.arr('skin_b') : null;
    for (let i = 0; i < n; i++) {
      const x = P[3 * i] * q, y = P[3 * i + 1] * q, z = P[3 * i + 2] * q, e = O[2 * i] / 127, f = O[2 * i + 1] / 127; let a = e, b = f; const c = 1 - Math.abs(e) - Math.abs(f), t = Math.max(-c, 0); a += a < 0 ? t : -t; b += b < 0 ? t : -t; const l = Math.hypot(a, b, c) || 1; field(x, y, z, f4);
      for (let k = 0; k < 3; k++) { pos[3 * i + k] = AT[k] + turn(x, y, z, k); N[4 * i + k] = Math.round(127 * turn(a / l, b / l, c / l, k)); U[4 * i + k] = Math.round(500 * f4[k]); S[4 * i + k] = Math.round(1000 * turn(G[3 * i] * q, G[3 * i + 1] * q, G[3 * i + 2] * q, k)); } U[4 * i + 3] = Math.round(1000 * f4[3] * Math.PI / 180);
      rest[3 * i] = x; rest[3 * i + 1] = y; rest[3 * i + 2] = z; uv[2 * i] = T[2 * i] / 32000; uv[2 * i + 1] = T[2 * i + 1] / 32000; K[4 * i] = bk ? bk[i] : 255; K[4 * i + 1] = bk ? bk[n + i] : 255; if ((i & 2047) === 2047) yield;
    }
    const g = out[name] = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I, 1)); for (const [k, a, c, unit] of [['position', pos, 3], ['aRest', rest, 3], ['aUv', uv, 2], ['aNo', N, 4, true], ['aU', U, 4], ['aShut', S, 4], ['aBk', K, 4, true]]) g.setAttribute(k, new THREE.BufferAttribute(a, c, !!unit)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...AT), 60); g.name = 'ht_pit'; yield;
  }
  // the giver's skin: without what lies under ours, and without its back, which nobody sees on this way
  { const p = E.attributes.position.array, o = E.attributes.aNN.array, ix = E.index.array, J = [], V = M.stands.w, l = Math.hypot(V[8], V[9], V[10]), R2 = (M.out - 1.3) ** 2, dir = [V[8] / l, V[9] / l, V[10] / l], over = HT.pit.over(), n = E.attributes.position.count, at = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = p[4 * i] * D.q + D.p0[0] - AT[0], y = p[4 * i + 1] * D.q + D.p0[1] - AT[1], z = p[4 * i + 2] * D.q + D.p0[2] - AT[2], a = A[0] * x + A[1] * y + A[2] * z, b = A[3] * x + A[4] * y + A[5] * z, c = A[6] * x + A[7] * y + A[8] * z; let e = o[4 * i] / 32767, f = o[4 * i + 1] / 32767; const g = 1 - Math.abs(e) - Math.abs(f), t = Math.max(-g, 0); e += e < 0 ? t : -t; f += f < 0 ? t : -t; const m = Math.hypot(e, f, g); at[i] = (a * a + b * b < R2 && c > -16 ? 1 : 0) | (Math.max(A[6] * e + A[7] * f + A[8] * g, dir[0] * e + dir[1] * f + dir[2] * g) < -.30 * m ? 2 : 0) | (over(x + AT[0], y + AT[1], z + AT[2]) > 0 ? 4 : 0); if ((i & 4095) === 4095) yield; }
    for (let i = 0; i < ix.length; i += 3) { if (at[ix[i]] & at[ix[i + 1]] & at[ix[i + 2]]) continue; J.push(ix[i], ix[i + 1], ix[i + 2]); } out.ext = Uint16Array.from(J); }
  return out;
});
// the great vessels are cut short, straight across (over.text: the same for a corner's shader), where the figure's own go behind what lies before them: how far a place of the giver's (mm) lies over that cut
HT.pit.over = () => { const V = FLESH.file('ht_pit').meta.stands.w, C = [0, 1, 2, 3].map(k => V[4 + k] - .48 * V[k]), f = (x, y, z) => C[0] * x + C[1] * y + C[2] * z + C[3] - 72, v = `vec3(${C.slice(0, 3).map(x => x.toFixed(6)).join(', ')})`; f.text = `p -= ${v} * (max(dot(p, ${v}) + ${(C[3] - 72).toFixed(4)}, 0.0) / ${(C[0] ** 2 + C[1] ** 2 + C[2] ** 2).toFixed(6)});`; return f; };
HT.pit.frame = () => { const M = FLESH.file('ht_pit').meta, v = i => new THREE.Vector3(...M.axes.slice(3 * i, 3 * i + 3)); return { at: new THREE.Vector3(...M.at), al: v(0), ac: v(1), ou: v(2), stands: M.stands }; };
