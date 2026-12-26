// The cortex cut open: a wall of the brain's own tissue, from its six layers down to the skins about one synapse (the way down the brain: src/notes/br_block.md).
// What the wall shows is taken as pictures of the generator's tissue along the way's own view, one inside the other (models/br_wall.py: the plates), each with its colour and light, the way its
// skins face and how far they stand out. One net of corners before you carries the two plates that fit the width; so the wall costs the same at every size, and where one plate passes into
// the next there is nothing to see: the finer one was set into the coarser.
SETS.br_block = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_block'), L = TRIP.level(set, SETS.br_block.world), F = BR.hi ? 'br_wall' : 'br_wall_s', M = MODELS.meta(F), P = M.plates, N = P.length, D = Math.PI / 180, s = Math.sin(M.pitch * D), c = Math.cos(M.pitch * D);
  FX.of(set).gain(1, 1, .9);
  const tex = (k, n) => { const t = MODELS.tex(F, k + P[n].k); t.anisotropy = 8; return t; }, C = P.map((p, i) => tex('c', i)), H = P.map((p, i) => tex('n', i));
  // the net: finer in the middle, as wide as an eye in a headset sees
  const nx = BR.hi ? 256 : 208, ny = BR.hi ? 184 : 152, pos = new Float32Array((nx + 1) * (ny + 1) * 3), nor = new Float32Array(pos.length), ix = new Uint32Array(nx * ny * 6), bow = (u, w) => w * (.42 * u + .58 * u * u * u);
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i += 3) { pos[i] = bow(k / nx * 2 - 1, 6.2); pos[i + 1] = bow(1 - j / ny * 2, 4.6); nor[i + 2] = 1; }
  for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, b = a + 1, d = a + nx + 1, e = d + 1; ix[i++] = a; ix[i++] = d; ix[i++] = b; ix[i++] = b; ix[i++] = d; ix[i++] = e; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
  const U = { uC0: { value: C[0] }, uC1: { value: C[0] }, uH0: { value: H[0] }, uH1: { value: H[0] }, uA0: { value: new THREE.Vector4() }, uA1: { value: new THREE.Vector4() }, uHt: { value: new THREE.Vector4() }, uMix: { value: 0 }, uLod: { value: new THREE.Vector2() }, uBr: { value: new THREE.Matrix3() } };
  const wall = new THREE.Mesh(geo, FX.solid(set, { col: '#000000', rough: .42, near: 1, uniforms: U,
    head: 'uniform highp sampler2D uC0, uC1, uH0, uH1; uniform highp vec4 uA0, uA1, uHt; uniform highp float uMix; uniform highp vec2 uLod; uniform highp mat3 uBr; varying highp vec2 vG; float brIn(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.8, 2.0 * sqrt(sqrt(dot(w, w))) + 0.075 * sin(u.x * 23.0 + 1.3 + 2.0 * sin(u.y * 17.0)) * sin(u.y * 29.0 + 2.0 * sin(u.x * 13.0))) * uMix; }',
    move: `vG = p.xy; vec2 u0 = uA0.xy + vec2(p.x, -p.y) * uA0.zw, u1 = uA1.xy + vec2(p.x, -p.y) * uA1.zw; float h = uHt.x + uHt.y * textureLod(uH0, u0, uLod.x).b, h1 = uHt.z + uHt.w * textureLod(uH1, u1, uLod.y).b; h = mix(h, h1, brIn(u1)); h = h < 0.0 ? -0.17 * (1.0 - exp(h / 0.17)) : min(h, 0.08); p += vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}) * h;`,
    body: `vec2 u0 = uA0.xy + vec2(vG.x, -vG.y) * uA0.zw, u1 = uA1.xy + vec2(vG.x, -vG.y) * uA1.zw; float w1 = brIn(u1); vec3 c0 = texture2D(uC0, u0).rgb, n0 = texture2D(uH0, u0).rgb; vec4 one = vec4(1.0);
if (w1 > 0.002) { vec3 c1 = texture2D(uC1, u1).rgb, n1 = texture2D(uH1, u1).rgb; c0 = mix(c0, c1, w1); n0 = mix(n0, n1, w1); }
if (n0.b < 0.03 || max(abs(u0.x - 0.5), abs(u0.y - 0.5)) > 0.5) discard;
m.emi = c0 * c0; vec2 t = n0.xy * 2.0 - 1.0; float tz = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(vec3(t.x, t.y * ${c.toFixed(5)} + tz * ${s.toFixed(5)}, tz * ${c.toFixed(5)} - t.y * ${s.toFixed(5)})); m.n = normalize(uBr * m.n); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0); m.open = m.sun;` }));
  wall.frustumCulled = false; wall.name = 'wall'; L.g.add(wall);
  const f = [0, 0, 0], e = [0, 0, 0], m4 = new THREE.Matrix4(), W = 2.2 * 1.6; let now = -1;
  // where a plate lies under the net: its middle and size told from what is looked at; the numbers are small ones at every width
  const lay = (p, x, y, k, a) => a.set(.5 + (x - p.x) / p.w, .5 - (y - p.y) / p.h, 1 / (k * p.w), 1 / (k * p.h));
  return Object.assign(set, {
    mood: { top: '#17181d', low: '#0f1013', pool: '#3a3c44', size: 1.2 }, params: {},
    update(S) {
      if (!L.put(S)) return; L.focus(e); wayPath.back(BR.q, e, f); const k = L.k, y = f[1] + (M.zt - f[2]) * (s / c), x = f[0]; wall.scale.setScalar(1 / k); wall.position.set(x, y, M.zt);
      // the plate whose picture is as wide as the view, and the next finer one, which comes in where the view is not yet much wider than it
      const w = W / k; let i = 0; while (i < N - 2 && w < P[i + 1].w * .5) i++; const a = P[i], b = P[Math.min(i + 1, N - 1)], u = Math.log(w / b.w) / Math.LN2;
      U.uMix.value = N < 2 ? 0 : 'EF'.includes(b.k) ? 1 - smooth(.85, 1.45, u) : 1 - smooth(.9, 1.9, u); if (i !== now) { now = i; U.uC0.value = C[i]; U.uH0.value = H[i]; const j = Math.min(i + 1, N - 1); U.uC1.value = C[j]; U.uH1.value = H[j]; }
      lay(a, x, y, k, U.uA0.value); lay(b, x, y, k, U.uA1.value); { const l = p => Math.max(1, 1.2 + Math.log2(.075 * H[0].image.width / (k * p.w))); U.uLod.value.set(l(a), l(b)); } U.uHt.value.set(a.lo * k, (a.hi - a.lo) * k, b.lo * k, (b.hi - b.lo) * k); U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
    },
  });
};
SETS.br_block.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-1.9, -2.3, -99, -99] };
SETS.br_block.prep = ms => MODELS.prep(BR.hi ? 'br_wall' : 'br_wall_s', ms);
