// The cortex cut open: a wall of the brain's own tissue, from the whole crown down to the skins about one synapse (the way down the brain: src/notes/br_block.md).
// What the wall shows is taken as pictures of the generator's tissue along the way's own view, one inside the other (models/br_wall.py: the plates), each with its colour and light, the way its
// skins face and how far they stand out. Two kinds of skin carry them: the depths (one net of corners over all one sees) and, before them, what stands forward, cut out along its own edges and
// at its true place (a net a plate), so that two eyes see each branch before the next. Both take their colour from the plates that fit the width; so nothing changes where one plate passes
// into the next: the finer one was set into the coarser. Farther out than the plate at hand reaches, the next coarser one goes on.
SETS.br_block = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_block'), L = TRIP.level(set, SETS.br_block.world), F = BR.hi ? 'br_wall' : 'br_wall_s', M = MODELS.meta(F), P = M.plates, N = P.length, D = Math.PI / 180, s = Math.sin(M.pitch * D), c = Math.cos(M.pitch * D);
  FX.of(set).gain(1, 1, .9);
  const tex = (k, n) => { const t = MODELS.tex(F, k + P[n].k); t.anisotropy = 8; return t; }, C = P.map((p, i) => tex('c', i)), H = P.map((p, i) => tex('n', i)), Q = P.map(p => { const t = new THREE.DataTexture(MODELS.arr(F, 'f' + p.k), p.far[0], p.far[1], THREE.RedFormat, THREE.UnsignedByteType); t.unpackAlignment = 1; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; if (set.own) set.own(t); return t; });
  const Z = P.map((p, i) => (p.front ? tex('h', i) : null)), v4 = (a = 0, b = 0, c = 0, d = 0) => ({ value: new THREE.Vector4(a, b, c, d) }), SL = ['a', 'b', 'm', 'l'], U = { uMix: { value: 0 }, uBr: { value: new THREE.Matrix3() }, uLd: v4(), uHush: { value: 1 }, uOut: { value: 1 }, uNot: v4() }; P.forEach((p, i) => { U['xC' + i] = { value: C[i] }; U['xH' + i] = { value: H[i] }; U['xF' + i] = { value: Q[i] }; if (Z[i]) U['xZ' + i] = { value: Z[i] }; }); U.uBowl = { value: 0 }; U.uZa = { value: null }; U.uZb = { value: null };   // (the last ones no program reads: so all the pictures are sent to the card ahead, none in the frame that first needs it)
   for (const q of SL) Object.assign(U, { ['uC' + q]: { value: C[0] }, ['uH' + q]: { value: H[0] }, ['uF' + q]: { value: Q[0] }, ['uA' + q]: v4(), ['uR' + q]: v4() });
  // (uA: from the net to the plate; uR: its heights in the net's units: the lowest and the span. A picture's third colour: .5 where the depths show, 1 where something stands before them)
  const HEAD = `uniform highp sampler2D uCa, uCb, uCm, uCl, uHa, uHb, uHm, uHl, uFa, uFb, uFm, uFl; uniform highp vec4 uAa, uAb, uAm, uAl, uRa, uRb, uRm, uRl, uLd, uNot; uniform highp float uMix, uHush, uOut, uBowl; uniform highp mat3 uBr; varying highp vec3 vG;
vec2 at_(vec4 A, vec2 g) { return A.xy + vec2(g.x, -g.y) * A.zw; }
float torn(vec2 q) { vec2 u = q - 0.5, w = u * u; return smoothstep(1.0, 0.8, 2.0 * sqrt(sqrt(dot(w, w))) + 0.075 * sin(u.x * 23.0 + 1.3 + 2.0 * sin(u.y * 17.0)) * sin(u.y * 29.0 + 2.0 * sin(u.x * 13.0))); }`;
  // (uNot: the notch in the folds, sets/br_fold.js: the wall ends at its sides and is darker towards its floor)
  const LOOK = back => `if (abs(vG.x + uNot.x) > uNot.y) discard; vec2 ua = at_(uAa, vG.xy), ub = at_(uAb, vG.xy), um = at_(uAm, vG.xy); float wa = max(torn(ua), uLd.x), wb = torn(ub) * uMix;
float nn = 0.5 + 0.22 * sin(vG.x * 21.0 + 2.0 * sin(vG.y * 13.0)) * sin(vG.y * 19.0 + 2.0 * sin(vG.x * 11.0));
${back ? '' : `if (uSl < 0.5 ? wb > nn || wa < nn : wb <= nn) discard;
{ vec2 u = uSl < 0.5 ? ua : ub; if (max(abs(u.x - 0.5), abs(u.y - 0.5)) > 0.5) discard; float z = uSl < 0.5 ? texture2D(uZa, u).r * uRa.y + uRa.x : texture2D(uZb, u).r * uRb.y + uRb.x; if (abs(vG.z - z) > 0.007 / (uSl < 0.5 ? uAa.z : uAb.z) + 1.2 * fwidth(z)) discard; }`}
vec3 c0 = texture2D(uCa, ua).rgb, n0 = texture2D(uHa, ua).rgb; float there = n0.b; ${back ? 'if (wb <= nn && wa >= nn) c0 = mix(c0, textureLod(uCa, ua, uLd.y).rgb * 0.62, uLd.w * smoothstep(0.62, 0.86, n0.b));' : ''}
if (wa < 0.998) { vec3 c1 = texture2D(uCm, um).rgb, n1 = texture2D(uHm, um).rgb; { float wm = torn(um); if (wm < 0.998) { vec2 ul = at_(uAl, vG.xy); vec3 c2 = texture2D(uCl, ul).rgb, n2 = texture2D(uHl, ul).rgb; if (max(abs(ul.x - 0.5), abs(ul.y - 0.5)) > 0.5) n2.b = 0.0; c1 = mix(c2 * uOut, c1, wm); n1 = mix(n2, n1, wm); } } c0 = mix(c1 * uOut, c0, wa); there = mix(n1.b, there, wa); n0 = mix(n1, n0, wa); } else if (max(abs(ua.x - 0.5), abs(ua.y - 0.5)) > 0.5) there = 0.0;
if (wb > 0.002) { vec3 c1 = texture2D(uCb, ub).rgb, n1 = texture2D(uHb, ub).rgb; ${back ? 'if (wb > nn) c1 = mix(c1, textureLod(uCb, ub, uLd.z).rgb * 0.62, smoothstep(0.62, 0.86, n1.b));' : ''} c0 = mix(c0, c1, wb); n0 = mix(n0, n1, wb); there = mix(there, n1.b, wb); }
if (there < 0.25) discard;
c0 *= mix(1.0, 0.62, smoothstep(1.4, 6.5, length(vG.xy - vec2(-0.4, 0.3)))) * uHush * mix(0.62, 1.0, smoothstep(0.0, 1.0, (vG.y + uNot.z) * uNot.w));
m.emi = c0 * c0; vec2 t = n0.xy * 2.0 - 1.0; float tz = sqrt(max(1.0 - dot(t, t), 0.05)); m.n = normalize(uBr * vec3(t.x, t.y * ${c.toFixed(5)} + tz * ${s.toFixed(5)}, tz * ${c.toFixed(5)} - t.y * ${s.toFixed(5)})); m.sun = clamp(dot(c0, vec3(0.6)), 0.0, 1.0); m.open = m.sun;`, // (deep inside, the wall bends round the seat like a bowl, beyond the page's picture: the tissue closes round whoever sits there, and is met face on, wherever one looks)
    OUT = `{ vec2 q_ = vG.xy - vec2(-0.3, 0.2); float r_ = length(q_), f_ = min(max(r_ - 2.7, 0.0) * uBowl, 1.9); vec3 d_ = vec3(0.0, ${s.toFixed(5)}, ${c.toFixed(5)}); p.xyz = vec3(vG.xy, 0.0); if (f_ > 0.0005) { vec2 o_ = q_ / r_; p.xyz = vec3(vec2(-0.3, 0.2) + o_ * (2.7 + sin(f_) / uBowl), (1.0 - cos(f_)) / uBowl); d_ = normalize(vec3(-o_ * sin(f_) * ${c.toFixed(5)} + vec2(0.0, ${s.toFixed(5)}) * cos(f_), cos(f_) * ${c.toFixed(5)})); } p.xyz += d_ * vG.z; }`;
  // the depths: finer in the middle, as wide as an eye in a headset sees
  const nx = BR.hi ? 150 : 140, ny = BR.hi ? 110 : 124, pos = new Float32Array((nx + 1) * (ny + 1) * 3), nor = new Float32Array(pos.length), ix = new Uint32Array(nx * ny * 6), bow = (u, w) => w * (.42 * u + .58 * u * u * u);
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i += 3) { pos[i] = bow(k / nx * 2 - 1, BR.hi ? 5.6 : 12); pos[i + 1] = bow(1 - j / ny * 2, BR.hi ? 3.9 : 12); nor[i + 2] = 1; }
  for (let j = 0, i = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k, b = a + 1, d = a + nx + 1, e = d + 1; ix[i++] = a; ix[i++] = d; ix[i++] = b; ix[i++] = b; ix[i++] = d; ix[i++] = e; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
  const wall = new THREE.Mesh(geo, FX.solid(set, { col: '#000000', rough: .42, near: 1, uniforms: U, head: HEAD,
    move: `vG = vec3(p.xy, 0.0); { vec2 ua = at_(uAa, p.xy), ub = at_(uAb, p.xy), um = at_(uAm, p.xy); float wa = max(torn(ua), uLd.x), wb = torn(ub) * uMix; vG.z = mix(mix(mix(uRl.x + uRl.y * textureLod(uFl, at_(uAl, p.xy), 0.0).r, uRm.x + uRm.y * textureLod(uFm, um, 0.0).r, torn(um)), uRa.x + uRa.y * textureLod(uFa, ua, 0.0).r, wa), uRb.x + uRb.y * textureLod(uFb, ub, 0.0).r, wb); } ${OUT}`, body: LOOK(true) }));
  wall.frustumCulled = false; wall.name = 'the depths'; wall.renderOrder = 1; L.g.add(wall);
  // what stands before them
  const mats = [0, 1].map(i => FX.solid(set, { col: '#000000', rough: .42, near: 1, uniforms: Object.assign({ uSl: { value: i } }, U), head: HEAD + ' uniform highp float uSl; uniform highp sampler2D uZa, uZb;', move: `{ vec4 A = uSl < 0.5 ? uAa : uAb, R = uSl < 0.5 ? uRa : uRb; vG = vec3((p.x - A.x) / A.z, -(p.y - A.y) / A.w, R.x + R.y * p.z); } ${OUT}`, body: LOOK(false) }));
  // (corners and triangles are kept as steps from one to the next: models/br_wall.py, close_)
  const near = P.map(p => { if (!p.front) return null; const g = new THREE.BufferGeometry(), d = MODELS.arr(F, 'q' + p.k), nv = d.length / 3, q = new Uint16Array(d.length), r = MODELS.arr(F, 'i' + p.k), ix = new Uint32Array(r.length); for (let c = 0; c < 3; c++) for (let v = 0, a = 0; v < nv; v++) q[v * 3 + c] = a = a + d[c * nv + v] & 65535; for (let j = 0, top = 0; j < r.length; j++) { ix[j] = top - r[j]; if (!r[j]) top++; }
    g.setAttribute('position', new THREE.BufferAttribute(q, 3, true)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(q.length).fill(73), 3, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); const m = new THREE.Mesh(g, mats[0]); m.frustumCulled = false; m.visible = false; m.name = 'before ' + p.k; L.g.add(m); return m; });
  const f = [0, 0, 0], e = [0, 0, 0], m4 = new THREE.Matrix4(), W = 2.2 * 1.6; let now = -1;
  // where a plate lies under the net: its middle and size told from what is looked at; the numbers are small ones at every width
  const lay = (q, p, x, y, k) => { U['uA' + q].value.set(.5 + (x - p.x) / p.w, .5 - (y - p.y) / p.h, 1 / (k * p.w), 1 / (k * p.h)); U['uR' + q].value.set(p.lo * k, (p.hi - p.lo) * k, 0, 0); };
  return Object.assign(set, {
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: { brain_who: 0 },
    update(S) {
      if (!L.put(S)) return; SETS.br_block.at = performance.now(); BR.lean(L, S.brain_who > .5 ? 'm' : 'w'); L.focus(e); wayPath.back(BR.q, e, f); const k = L.k, y = f[1] + (M.zt - f[2]) * (s / c), x = f[0], at = [x, y, M.zt]; for (const m of [wall, ...near]) if (m) { m.scale.setScalar(1 / k); m.position.set(at[0], at[1], at[2]); }
      // the plate whose picture is as wide as the view, and the next finer one, which comes in where the view is not yet much wider than it
      const w = W / k; let i = 0; while (i < N - 2 && w < P[i + 1].w * .5) i++; const j = Math.min(i + 1, N - 1), o = Math.max(i - 1, 0), a = P[i], b = P[j], u = Math.log(w / b.w) / Math.LN2, mix = N < 2 ? 0 : b.k === 'E' ? 1 - smooth(-.05, .55, u) : 1 - smooth(.9, 1.9, u);
      U.uMix.value = mix; U.uHush.value = 1 - .15 * smooth(-2.7, -3.15, L.lw) * (1 - smooth(-4.35, -4.75, L.lw));   // (while the one cell is what one looks at, the crowd behind it stands back)
      { const o = smooth(-1.25, -1.95, L.lw); U.uNot.value.set(x * k, (6200 * o + 40) * k, (y + 5400 * o) * k, 1 / (1500 * k)); }
      U.uOut.value = 1 - .5 * smooth(0, .6, Math.log(a.w * .5 / w) / Math.LN2);   // (what only the next coarser picture still shows, far out to the sides, goes softly into the dark)
      if (i !== now) { now = i; SL.forEach((q, n) => { const z = [i, j, o, Math.max(o - 1, 0)][n]; U['uC' + q].value = C[z]; U['uH' + q].value = H[z]; U['uF' + q].value = Q[z]; }); U.uZa.value = Z[i] || Z[1]; U.uZb.value = Z[j] || Z[1]; }
      near.forEach((m, n) => { if (!m) return; m.visible = n === i ? !(mix > .99 && w < b.w * .5) : n === j && j !== i && mix > .2; if (m.visible) m.material = mats[n === i ? 0 : 1]; });
      lay('a', a, x, y, k); lay('b', b, x, y, k); lay('m', P[o], x, y, k); lay('l', P[Math.max(o - 1, 0)], x, y, k); U.uBowl.value = .2 * smooth(-3.85, -4.45, L.lw); { const l = p => Math.max(0, Math.log2(.10 * C[0].image.width / (k * p.w))); U.uLd.value.set(i ? 0 : 1, l(a), l(b), a.front ? 1 : 0); } U.uBr.value.setFromMatrix4(m4.makeRotationFromQuaternion(L.g.quaternion));
    },
  });
};
SETS.br_block.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-.95, -1.08, -99, -99] };
SETS.br_block.prep = ms => MODELS.prep(BR.hi ? 'br_wall' : 'br_wall_s', ms);
