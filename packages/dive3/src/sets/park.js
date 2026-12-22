// All the way in 3, park (S3): the giant wheel, the trees, the people and the lawn out to a kilometre, then the land to 4 km. The models are
// data/park.bin (src/models/park.mjs and park-*.mjs, src/notes/S3.md), in metres about the spot, each laid once: nothing is placed here.
//
// Leaves are cut out of one picture (park.leaf), opaque. Which level a tree has, and from where to where on the fall, was worked out
// for every tree when the models were made (its iWin); a level is one draw. sets/picnic.js draws the lawn round the blanket and what grows there with the same means.
//
// How what has leaves moves: each copy is turned and stretched its own way (iQuat: x how much taller, y and w the turn, z how much of the sun it does without; under 0: clover), the wind
// goes through, and vKind.y becomes how full of leaves a pixel must be: a card seen from its edge is not drawn, or it is a bright line in the crown.
// A whole tree far off (aKind.x 5) is two flat pictures of itself about its middle, turned to you: from the height you see it, the picture under
// and the one over that height. The one goes and the other comes clump by clump (the cut runs through the numbers in the picture's alpha), as does the
// whole tree where it is born and where the tree of real leaves has taken its place. iQuat then: x taller, y which tree, w under 0 the other way round.
// What the sun does is in the picture: vBake holds how much of it comes from the left, the right and from behind you.
const PARK_LEAF_MOVE = `uniform vec4 uWind;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  if (vKind.x > 4.5) {
    vec4 k = q; q = vec4(0.0, 0.0, 0.0, 1.0); mat3 A = mat3(uCI) * mat3(modelMatrix); A /= length(A[0]);
    vec3 e = normalize((uCI * vec4(cameraPosition, 1.0)).xyz - (uCI * (modelMatrix * vec4(at.xyz, 1.0))).xyz), r = normalize(vec3(e.z + 1e-4, 0.0, -e.x)), u = cross(e, r);
    float up = step(0.5, e.y), w = mix(smoothstep(0.20, 0.34, e.y), smoothstep(0.65, 0.78, e.y), up); w = vKind.z > 0.5 ? w : 1.0 - w;
#ifdef D3_CROWD
    w = min(w, smoothstep(0.0, 0.07, uZ - iWin.y));
#endif
    w = min(1.0, 1.7 * w * uBorn); float m = k.w < 0.0 ? -1.0 : 1.0;
    vUv = vec2(floor(k.y * 8.0 + 0.5) + 0.5 + m * (vUv.x - 0.5), up + vKind.z + vUv.y) * vec2(170.0 / 1024.0, 170.0 / 512.0);
    p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A);
    vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
    vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;
    vKind.y = mix(1.02, 0.20, w); return;
  }
  vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
  p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);
  if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }   // (a card of grass that is clover: the same card, other cells of the picture)
  p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
  if (uWind.w == 0.0) { float b = smoothstep(0.0, 0.3, iWin.x - uZ); p *= b; }   // (what grows on the lawn comes up out of it; a tree that changes its level does not)
#endif
  float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
  p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
  vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uCI * (modelMatrix * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0))).xyz;
  w = normalize(mat3(uCI) * mat3(modelMatrix) * d3Turn(q, w)); float s = abs(dot(w, normalize((uCI * vec4(cameraPosition, 1.0)).xyz - c)));
  vKind.y = vKind.y > 0.0 ? mix(1.1, 0.42, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? 0.42 : -1.0;
  if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uCI) * mat3(modelMatrix))));   // (light goes round and through a leafy crown)
}`;
const PARK_LEAF = `uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLeaf, vUv); if (c.a < s.wet) discard;
  if (vKind.x > 4.5) {
    s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
    s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.23, 1.43, 1.60) + min(s.sun, 0.45) * vec3(0.95, 0.13, -1.33));
  } else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); }
  d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
// The wheel: aKind.x 0 goes round with it, 1 to 15 hangs from that pin, 20 stands. A thin member never gets under a pixel wide: it is
// widened, and what it covers too much goes into what lies behind it (the air, or the ground where you look down).
const PARK_WHEEL_MOVE = `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));
  if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
  else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
  mat3 A = mat3(uCI) * mat3(modelMatrix); vec3 c = (uCI * (modelMatrix * vec4(p, 1.0))).xyz, e = (uCI * vec4(cameraPosition, 1.0)).xyz - c;
  float t = (1.0 - vBake.z) * uThickMax, w = max(0.55 * abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), 1.0);
  p += n * t * (w - 1.0); float o = 1.0 - 1.0 / w, d = smoothstep(0.02, 0.20, normalize(e).y);
  vCol.rgb = mix(vCol.rgb, vec3(0.075, 0.115, 0.035), o * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = o * (1.0 - d);
}`;
// (the air takes half as much of it as of what else stands so far off, until the haze closes: it is the one landmark, a dark drawing on the sky)
const PARK_WHEEL = 'void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
// The ground: a picture of the lawn (its alpha: the sun that reaches it) times turf from above; past the picture (s.thin 0) the corners' own colour. The land and the
// people take the same text (s.thin and s.wet 0: their own colours and shade), so all that is no leaf and no iron is one program. A person's shadow is a flat
// shape a finger over the lawn that shows the lawn itself (s.thin 1) with little of its sun (s.rough), and more of it until the people are there (uBorn)
const PARK_LAWN = `uniform sampler2D uLawn, uTurf; uniform vec3 uLie;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLawn, L.xz * uLie.x + 0.5); vec3 f = texture2D(uTurf, L.xz * uLie.y).rgb;
  s.alb = mix(s.alb, c.rgb, s.thin) * mix(vec3(1.0), f * 2.0, uLie.z * s.wet); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin);
}
`;
// the picture of leaves, for whatever has a body that asks for it (null until the files are in); the wind: how far a tree's top sways (m), its leaves, how lumpy
D3.u.uLeaf = { get value() { return FORMS.has('tex', 'park.leaf') ? FORMS.tex('park.leaf') : null; } };
D3.u.uWind = { value: new THREE.Vector4(.16, .035, .5, .05) };
const parkGreen = (geo, wind, pic) => { const m = D3.mat('leaf', { geo, side: 'both', pull: true, crowd: true, move: PARK_LEAF_MOVE, body: PARK_LEAF, uniforms: Object.assign({ uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } }, wind ? { uWind: { value: new THREE.Vector4(...wind) } } : null, pic ? { uLeaf: { value: FORMS.tex(pic) } } : null) }); m.defines.D3_GROWN = 1; return m; };
// What lies within 36 px of the focus is one fan to the foot (uPin: the foot, the radius squared; SPEC.md section 3): thousands of triangles under a pixel
// were a ragged black hole there on the Quest 3. parkSet writes the radius of a part that says `pin`.
const PARK_PIN = 'uniform highp vec4 uPin;\nvoid d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vec3 d = p - uPin.xyz; if (dot(d.xz, d.xz) < uPin.w) p = uPin.xyz; }';
const parkLawn = (geo, name, wide, turf, over = 'park.turf', each = 1.1) => { const f = FORMS.tex(over); f.wrapS = f.wrapT = THREE.RepeatWrapping; return D3.mat('dry', { geo, pull: true, move: PARK_PIN, body: PARK_LAWN, uniforms: { uPin: { value: new THREE.Vector4(0, 0, 0, 0) }, uLawn: { value: FORMS.tex(name) }, uTurf: { value: f }, uLie: { value: new THREE.Vector3(1 / wide, 1 / each, turf) } } }); };
// a crowd as it lies in the file (in leaving order, each copy with its own window), on one level of its model
// (some: which copies, by their distance from the spot in metres, [from, to); part: how much of the model each is)
function parkCopies(name, of, level, some, part = 1) {
  const s0 = FORMS.geo(of, level), s = part === 1 ? s0 : Object.assign(s0.clone(), { index: new THREE.BufferAttribute(s0.index.array.slice(0, 3 * Math.round(part * s0.index.count / 3)), 1), userData: Object.assign({}, s0.userData, { tris: Math.round(part * s0.index.count / 3) }), boundingSphere: s0.boundingSphere });
  const c = !some ? FORMS.crowd(name) : (o => { const I = []; for (let i = 0; i < o.n; i++) { const r = Math.hypot(o.pos[4 * i], o.pos[4 * i + 2]); if (r >= some[0] && r < some[1]) I.push(i); } const pick = (a, k) => { const q = new a.constructor(k * I.length); I.forEach((i, j) => { for (let e = 0; e < k; e++) q[k * j + e] = a[k * i + e]; }); return q; }; return { n: I.length, pos: pick(o.pos, 4), quat: pick(o.quat, 4), tint: pick(o.tint, 4), win: pick(o.win, 2) }; })(FORMS.crowd(name)), g = new THREE.InstancedBufferGeometry(); g.name = name; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
  for (const [k, a, n, one] of [['iPos', c.pos, 4, false], ['iQuat', c.quat, 4, true], ['iTint', c.tint, 4, true], ['iWin', c.win, 2, false]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, n, one && !(a instanceof Float32Array)));
  g.userData = Object.assign({}, s.userData, { leave: null, win: c.win, n: c.n }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0;
  // the same copies in the order they are born, for the way down to the lawn: only so many of a crowd are ever sent as the shorter list asks
  const O = Array.from({ length: c.n }, (_, i) => i).sort((a, b) => c.win[2 * b] - c.win[2 * a]), h = g.clone(), pick = (a, k) => { const o = new a.constructor(k * c.n); O.forEach((i, j) => { for (let e = 0; e < k; e++) o[k * j + e] = a[k * i + e]; }); return o; }; h.index = g.index; h.name = name + ' born'; for (const k in s.attributes) h.setAttribute(k, s.attributes[k]);
  for (const [k, n] of [['iPos', 4], ['iQuat', 4], ['iTint', 4], ['iWin', 2]]) { const a = g.attributes[k]; h.setAttribute(k, new THREE.InstancedBufferAttribute(pick(a.array, n), n, a.normalized)); }
  h.userData = Object.assign({}, g.userData, { win: h.attributes.iWin.array }); h.boundingSphere = s.boundingSphere; h.instanceCount = 0; g.userData.born = h; return g;
}
// A set of parts, each one draw: { name, geo, mat, from, to (Z), share(Z), over, born(Z), tris(Z), px, size, at }. What is given in metres about the spot
// is laid by one scale and one place. counts tells what is really there: a copy outside its window costs its corners only.
function parkSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), U = ZF(Lkey) / 2, f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), y0 = stFoot() / U, P = [];
  const at = (e, n, h = 0) => [(e - f[0]) / U, y0 + h / U, (-n - f[2]) / U], here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > (p.to === undefined ? -99 : p.to);
  // how many of a crowd must be sent: those not gone, or those born, whichever are fewer (under 0: by the second list)
  const half = (w, n, f) => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (f(w, m)) a = m + 1; else b = m; } return a; }, ZN = { v: 0 }, stays = (w, m) => w[2 * m + 1] < ZN.v, born = (w, m) => w[2 * m] >= ZN.v;
  const which = (g, Z) => { const u = g.userData; if (!u.win) return 1; ZN.v = Z; const a = half(u.win, u.n, stays), b = half(u.born.userData.win, u.n, born); return a <= b ? a : -b; }, inWin = (g, Z) => Math.abs(which(g, Z));
  const real = (g, Z, n) => { const u = g.userData; if (!u.win) return 1; let k = 0; for (let i = 0; i < n; i++) if (u.win[2 * i] >= Z) k++; return k; };
  const add = p => { const m = p.mesh = new THREE.Mesh(p.geo, p.mat); m.name = p.name; m.frustumCulled = false; m.visible = false; m.renderOrder = p.order || 0; if (!p.laid) { m.scale.setScalar(1 / U); m.position.set(...at(...(p.at || [0, 0, 0]))); if (p.turn) m.rotation.y = p.turn; } set.group.add(m); set.mats.push(p.mat); set.prime.push(p.geo); const b = p.geo.userData.born; if (b) { const q = p.twin = m.clone(); q.geometry = b; set.group.add(q); set.prime.push(b); } P.push(p); };
  const steps = o.steps(add, { L, U, at });
  const pxOf = (p, Z) => { const s = Math.pow(10, L - Z), a = at(p.at[0], p.at[1], (p.at[2] || 0) + p.mid); return D3.px(a.map(v => v * s), p.size / U * s); };
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || ['park'], far: o.far, prime: [], labels: [], drawn: o.drawn,
    build() { const s = steps[0]; if (!s) return false; if (s() !== true) steps.shift(); return steps.length > 0; },
    update(S) { const Z = S.dz; for (const p of P) { const n = here(p, Z) && (!p.on || p.on(Z)) ? which(p.geo, Z) : 0; p.mesh.visible = n > 0; if (p.twin) p.twin.visible = n < 0; if (!n) continue; if (p.twin) (n > 0 ? p.geo : p.twin.geometry).instanceCount = Math.abs(n); if (p.pin) p.mat.uniforms.uPin.value.set(...(p.laid ? at(0, 0, 0) : [0, 0, 0]), Math.pow(ST_PIN * Math.pow(10, Z - L) * (p.laid ? 1 : U), 2)); if (p.born) p.mat.uniforms.uBorn.value = p.born(Z); if (p.count) p.geo.setDrawRange(0, p.count(Z)); } },
    load(Z) { return P.filter(p => here(p, Z) && (!p.on || p.on(Z)) && inWin(p.geo, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, models = {};
      for (const p of P) {
        const on = here(p, Z) && (!p.on || p.on(Z)), n = on ? inWin(p.geo, Z) : 0; if (p.size) { const m = models[p.model] = models[p.model] || { name: p.model, px: pxOf(p, Z), level: -1, levels: FORMS.stats(p.model).px.map((px, i) => ({ px, tris: FORMS.geo(p.model, i).userData.tris })), here: here(p, Z) }; if (n) m.level = p.level; }
        if (n) { c.draws++; c.tris += p.count ? p.count(Z) / 3 : p.geo.userData.tris * n; }
      }
      c.models = Object.values(models); return c;
    },
    // (copies that are there, not only sent: for whoever reads the picture's cost)
    shown: Z => P.reduce((s, p) => { const n = here(p, Z) && (!p.on || p.on(Z)) ? inWin(p.geo, Z) : 0; return s + (n ? (p.count ? p.count(Z) / 3 : p.geo.userData.tris * real(p.geo, Z, n)) : 0); }, 0),
    sdf: p => Math.hypot(p[0], p[1], p[2]) - 1, contains(p, r = 0) { return set.sdf(p) + r <= 1e-12; },
    cover(Z, view = 1) { const s = Math.pow(10, L - Z), F = dqRot(DIVE.Q[key], set.F || [0, 0, 0]); return diveDiscCover(Math.hypot(F[0], F[2]) * s, s, view); },
  });
}
SETS.park = function (K) {
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, zAt = r => Math.log10(2 * r / DIVE.air), RIM = 85, FAR = stRing(4e3), HAND = 1.5, OUT = -.5, WHEEL = -.1, BORN = stHand('park', FAR);   // (it takes the city's middle over once its rim is 40 px wide. OUT, WHEEL: from there on the air or the person hides it, whichever way you look)
  const wheelPx = Z => { const u = Math.pow(10, Z) / 2; return 65 * 1428 / Math.hypot(86, 122 + 3.333 * u, 34 - 1.944 * u); };
  const set = parkSet(K, 'park', { far: 'P1', drawn: Z => Z <= BORN && Z > OUT, steps: (add, { U, at }) => [
    () => stRowsReady(RIM, FAR),
    () => { const geo = stGround('park', RIM, FAR), b = geo.attributes.aBake; for (let i = 0; i < b.count; i++) b.array[4 * i + 2] = b.normalized ? 255 : 1; add({ name: 'ground', geo, laid: true, pin: true, mat: parkLawn(geo, 'P1', 512, 1), to: 1.2, share: Z => .5 * sm(1.6, 3, Z) + .05 }); },
    () => {   // the lawn's rim takes the land's own colours, corner by corner, so nothing shows where they meet
      const g = FORMS.geo('park.woods'), P = g.attributes.position, C = g.attributes.aCol, S = g.attributes.aKind, b = g.userData.box, one = P.array instanceof Float32Array, c8 = C.array, v = (i, k) => { const x = P.array[P.itemSize * i + k]; return b[0][k] + (one ? x : x / 65535) * b[1][k]; };
      for (let i = 0; i < P.count; i++) { const e = v(i, 0), n = -v(i, 2), d = Math.hypot(e, n), k = Math.max(sm(650, 1000, d), v(i, 1) > .25 ? 0 : sm(420, 640, d) * (1 - S.array[S.itemSize * i + 1] / 255)); if (!k) continue; const l = stLandCol(e, n); for (let q = 0; q < 3; q++) { const w = Math.pow(c8[4 * i + q] / 255, 2); c8[4 * i + q] = Math.round(255 * Math.sqrt(w + (l[q] - w) * k)); } }
      const m = parkLawn(g, 'P1', 512, 1, 'park.canopy', 128); add({ name: 'ground', geo: g, mat: m, pin: true, to: zAt(206), share: Z => .5 * sm(1.6, 2.6, Z) + .05 }); const g1 = FORMS.geo('park.ground'); add({ name: 'ground', geo: g1, pin: true, mat: parkLawn(g1, 'P1', 512, 1, 'park.sward', 16), to: OUT, share: Z => .7 * sm(-.6, .8, Z) + .1 }); const g2 = FORMS.geo('park.middle'); add({ name: 'ground', geo: g2, pin: true, mat: parkLawn(g2, 'P1', 512, 1, 'park.sward', 16), from: 9, to: HAND, share: Z => .8 * sm(2.6, 1.2, Z) });
    },
    () => { const [w, s] = [geoLocal(...PL.geo.wheel), geoLocal(...PL.geo.spot)], e = (w[0] - s[0]) * 1e3, n = (w[1] - s[1]) * 1e3, px = FORMS.stats('park.wheel').px; px.forEach((p, i) => { const geo = FORMS.geo('park.wheel', i); add({ name: 'wheel ' + i, model: 'park.wheel', level: i, size: ZF('wheel_h'), mid: ZF('wheel_h') / 2, at: [e, n, 0], turn: Math.PI - PL.geo.wheelAxle * Math.PI / 180, geo, mat: D3.mat('dry', { geo, gloss: true, pull: true, move: PARK_WHEEL_MOVE, body: PARK_WHEEL, uniforms: { uPx: { get value() { return D3.u.uPx.value; } } } }), to: WHEEL, on: Z => { const v = wheelPx(Z); return v >= p && (i === 0 || v < px[i - 1]); }, share: Z => .02, born: Z => sm(3.12, 2.9, Z) }); }); },
    () => { for (const [n, of] of [['solo0', 'solitary'], ['a0', 'tree.a'], ['b0', 'tree.b'], ['c0', 'tree.c'], ['cards', 'card']]) { const far = n === 'cards', geo = parkCopies('park.wood.' + n, 'park.' + of, 0), mat = parkGreen(geo, null, far ? 'park.trees' : null); add({ name: 'wood ' + n, geo, mat, order: far ? 0 : -1, to: OUT, share: far ? Z => .06 + .34 * sm(1.0, 2.3, Z) : n === 'solo0' ? .06 : .025, over: far ? 2.2 : 1.6, born: far ? Z => sm(3.12, 2.8, Z) : () => 1 }); } },
    () => {   // those more than 60 m off are a few pixels in the haze by the time the wall of the belly turns to glass: they sink into the lawn just before
      const all = FORMS.geo('park.people'), I = all.index.array, A = all.attributes.position, b = all.userData.box, v = (i, k) => b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k], L = [[], []];
      for (let i = 0; i < I.length; i += 3) L[Math.hypot(v(I[i], 0), v(I[i], 2)) < 60 ? 0 : 1].push(I[i], I[i + 1], I[i + 2]);
      L.forEach((l, far) => { const geo = new THREE.BufferGeometry(); for (const k in all.attributes) geo.setAttribute(k, all.attributes[k]); geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l), 1)); geo.userData = Object.assign({}, all.userData, { tris: l.length / 3 }); geo.boundingSphere = all.boundingSphere; geo.name = all.name;
        const mat = parkLawn(geo, 'P1', 512, 1, 'park.sward', 16); mat.uniforms.uGround = { value: new THREE.Vector4(.108, .176, .042, 1) }; add({ name: 'folk', geo, mat, from: 2.55, to: far ? .02 : OUT, share: .01, born: Z => sm(2.55, 2.15, Z) * (far ? 1 - sm(.3, .03, Z) : 1) }); });
    },
  ] });
  return set;
};
