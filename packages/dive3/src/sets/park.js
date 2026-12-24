// All the way in 3, park (S3): the Prater from about ten kilometres up to the blanket: its woods, avenue, paths and fair, the giant wheel, the trees, the people, the
// lawn, and the evening sky with the hills and roofs far off. The models are data/park.bin (src/models/park.mjs and park-*.mjs, src/notes/S3.md), in metres about
// the spot, each laid once: nothing is placed here. The town begins where this ends (parkEdge in src/models/park-map.mjs).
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
    vec4 k = q; q = vec4(0.0, 0.0, 0.0, 1.0); mat3 A = mat3(uDraw); A /= length(A[0]);
    vec3 e = normalize(uEyeC - (uDraw * vec4(at.xyz, 1.0)).xyz), r = normalize(vec3(e.z + 1e-4, 0.0, -e.x)), u = cross(e, r);
    float up = step(0.5, e.y), w = mix(smoothstep(0.20, 0.34, e.y), smoothstep(0.65, 0.78, e.y), up); w = vKind.z > 0.5 ? w : 1.0 - w;
#ifdef D3_CROWD
    w = min(w, min(smoothstep(0.0, 0.07, uZ - iWin.y), smoothstep(0.0, 0.05, iWin.x - uZ)));
#endif
    w = min(1.0, 1.7 * w * uBorn); float m = k.w < 0.0 ? -1.0 : 1.0;
    vUv = vec2(floor(k.y * 8.0 + 0.5) + 0.5 + m * (vUv.x - 0.5), up + vKind.z + vUv.y) * vec2(170.0 / 1024.0, 170.0 / 512.0);
    p = (w < 0.01 ? 0.0 : 1.0) * ((r * p.x + u * p.y * (1.0 + k.x) + e * p.z) * A);
    vec2 h = normalize(uKey.xz), s = vec2(dot(h, r.xz), dot(h, normalize(e.xz + 1e-4))); vec2 t = s * s;
    vBake.xyz = vec3(s.y > 0.0 ? 0.92 * t.y : 0.30 * t.y, s.x < 0.0 ? t.x : 0.0, s.x > 0.0 ? t.x : 0.0) * (1.0 - abs(k.z)); if (m < 0.0) vBake.yz = vBake.zy;
    // (a tree of a few pixels: its picture is read softer and its edge is wider, or every crown blinks. vKind.w: how much)
    vKind.w = 1.1 * smoothstep(0.7, 2.6, abs((viewMatrix * (uRootW * vec4((uDraw * vec4(at.xyz, 1.0)).xyz, 1.0))).z) / (length(mat3(uDraw)[0]) * uPx * projectionMatrix[1][1]));
    vKind.y = mix(-4.6, mix(-0.5, -0.3, vKind.w), w); vBake.w = 5.0 - 2.4 * vKind.w; return;
  }
  vec4 k = q; q = normalize(vec4(0.0, q.y, 0.0, q.w)); float a = at.x * 0.37 + at.z * 0.23;
  p.y *= 1.0 + k.x; vBake.y *= 1.0 - abs(k.z);
  if (k.z < 0.0) { vUv.x += vKind.x > 2.5 ? 0.25 : 0.5; p *= vec3(0.85, 0.7, 0.85); }   // (a card of grass that is clover: the same card, other cells of the picture)
  p.xz *= 1.0 + 0.10 * k.x * sin(a * 7.0) + uWind.w * sin(p.y * uWind.z + a + vec2(0.0, 1.7));
#ifdef D3_CROWD
  if (uWind.w == 0.0) { vec3 o = (uDraw * vec4(at.xyz, 1.0)).xyz; float b = smoothstep(0.0, 0.3, iWin.x - uZ) * smoothstep(0.70, 0.95, uEdge.x - dot(o, o) * uEdge.y); p *= b; }   // (what grows on the lawn comes up out of it, and in AR sinks back before the lawn ends; a tree that changes its level does not)
#endif
  float g = sin(uT * 0.9 - a * 0.11 + p.y * 0.05), f = sin(uT * 2.3 + a + dot(p, vec3(1.7, 0.9, 1.3)));
  p.xz += vKind.w * (uWind.x * (0.6 + 0.4 * g) * vec2(0.9, 0.3) * g + uWind.y * f * vec2(0.5, 0.8));
  vKind.w = 0.0; vBake.w = 5.0; vec2 e = vec2(vKind.y * 255.0 - 1.0, vKind.z - 1.0) / 127.0 - 1.0; vec3 w = d3Oct(e), c = (uDraw * vec4(at.xyz + d3Turn(q, p) * at.w, 1.0)).xyz;
  w = normalize(mat3(uDraw) * d3Turn(q, w)); float s = abs(dot(w, normalize(uEyeC - c)));
  vKind.y = vKind.y > 0.0 ? mix(-5.0, -1.6, smoothstep(0.10, 0.34, s)) : vKind.x > 1.5 ? -1.6 : 5.5;   // (where the picture's alpha is cut, as 0.5 - 5 x it)
  // (in AR the room takes what comes to the far band: a tree goes as one, by where its foot stands, from the top of its crown down to the trunk, so that what is left of it always has its root)
  c = (uDraw * vec4(at.xyz, 1.0)).xyz; vKind.z = mix(uHaze.w, 1.0, clamp((uEdge.x - dot(c, c) * uEdge.y) * 2.2 - step(1e-4, uWind.w) * 0.055 * p.y * at.w, 0.0, 1.0));
  if (uWind.w > 0.0 && vKind.x > 1.5) n = normalize(n + 0.42 * d3Turn(vec4(-q.xyz, q.w), normalize(uKey * mat3(uDraw))));   // (light goes round and through a leafy crown)
}`;
const PARK_LEAF = `uniform sampler2D uLeaf;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLeaf, vUv, vKind.w); d3Cov = min(1.0, vBake.w * c.a + s.wet); if (d3Cov <= 0.0) discard; s.wet = 0.35;   // (a leaf's edge is a share of the pixel, so a crown does not glitter)
  if (vKind.x > 4.5) {
    s.sun = dot(c.rgb, vec3(s.sun, s.thin, s.ao)); s.ao = c.b; s.N = uKey; s.thin = 0.0;
    s.alb = c.a > 0.97 ? vec3(0.13, 0.10, 0.075) : s.alb * (vec3(1.27, 1.44, 1.54) + s.sun * vec3(0.66, 0.09, -0.92));
  } else { s.alb *= c.rgb * (0.6 + 2.8 * c.g); s.N = normalize(vN); d3Hz.y = vKind.z; }
  d3Hz.x = max(0.64 * d3Hz.x, 2.44 * d3Hz.x - 1.44);
}
`;
// The wheel: aKind.x 0 goes round with it, 1 to 15 hangs from that pin, 20 stands. A thin member never gets under two pixels wide: it is
// widened to two, and half of what it covers too much goes into what lies behind it (the air, or the ground where you look down): all of it, and the steel is a ghost.
// Looked down on, where lines cross lines over a light square, a member under a pixel and a half goes over into the ground's colour altogether and is gone before it can flicker.
const PARK_PX = { get value() { return D3.u.uPx.value; } };   // (the picture's own pixels: a set's uPx is times its scale)
const PARK_WHEEL_MOVE = `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  float k = vKind.x, a = uT * 0.02464; vec2 h = vec2(0.0, 34.27), r = vec2(cos(a), sin(a));
  if (k < 0.5) { vec2 d = p.xy - h; p.xy = vec2(d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x) + h; n.xy = vec2(n.x * r.x - n.y * r.y, n.x * r.y + n.y * r.x); }
  else if (k < 16.0) { float b = (k - 1.0) * 0.4188790, w = 0.026 * sin(uT * 1.3 + k * 2.1), c = cos(w), s = sin(w); vec2 d = p.xy - h - 30.48 * vec2(cos(b), sin(b)); p.xy = vec2(d.x * c - d.y * s, d.x * s + d.y * c) + h + 30.48 * vec2(cos(a + b), sin(a + b)); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
  mat3 A = mat3(uDraw); vec3 c = (uDraw * vec4(p, 1.0)).xyz, e = uEyeC - c;
  float t = (1.0 - vBake.z) * uThickMax, d = smoothstep(0.02, 0.20, normalize(e).y), v = abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (t * length(A[0]) * uPx * projectionMatrix[1][1]), w = max(v * (1.0 + 0.8 * d), 1.0);   // (seen from above, dark on dark, a member is kept nearly two pixels wide with half its tone: a line of one blinks as it moves)
  float o = 1.0 - 1.0 / w; p += n * t * (v > 7.0 - 4.2 * d ? -1.0 : w - 1.0);
  vCol.rgb = mix(vCol.rgb, vec3(0.076, 0.070, 0.052), max(o, smoothstep(1.1, 2.6, v)) * d); vBake.x = mix(vBake.x, 1.0, o); vBake.z = 0.55 * o * (1.0 - d);
}`;
// (the air takes half as much of it as of what else stands so far off, until the haze closes: it is the one landmark, a dark drawing on the sky)
const PARK_WHEEL = 'void d3Body(inout Surf s, vec3 L) { d3Hz.x = mix(mix(d3Hz.x * 0.42, 1.0, smoothstep(0.6, 1.0, d3Hz.x)), 1.0, s.thin); s.thin = 0.0; }\n';
// The ground: a picture of the place (its alpha: the sun that reaches it) times one of grass from above. Three of the place, each finer than the last: P0 the whole park
// from the air, its crowns painted in; P1 the ground under the trees, 256 m to each side; P2 the lawn, 42 m. P1 melts in over P0 once the trees stand in the round and cover
// their own pictures (all of them are called ground: shot.mjs looks for a gap between two grounds); past 206 m the ground is P0's for good. The grass is one picture for all three
// (park.turf, models/park-turf.mjs) read at two sizes: its colour 1.2 m wide, blade by blade; its alpha 12 m wide, the tussocks (8 g - 2: a half is 1, times what the tone of the picture
// leaves out; the light ones yellower, the dark ones bluer). Each goes to its own mean once it is too small to see, so there is no step between them and no direction in either.
// uLie: x the tiles a metre, y how much of it, z the second size. The people take the same text (s.thin and s.wet 0: their own colours and shade), so all that is no leaf and no iron
// is one program. A person's shadow is a flat shape a finger over the lawn that shows the lawn itself (s.thin 1) with little of its sun (s.rough), and more of it until the people are there (uBorn)
const PARK_LAWN = `uniform sampler2D uLawn, uTurf, uTuft; uniform vec4 uLie, uSpan; uniform vec3 uTrim;
void d3Body(inout Surf s, vec3 L) {
  vec4 c = texture2D(uLawn, L.xz * uSpan.xy + uSpan.zw); vec2 q = L.xz * uLie.x; vec3 f = texture2D(uTurf, q).rgb; float g = texture2D(uTurf, q * uLie.z).a, w, t = uLie.y * s.wet, e = clamp(10.0 * c.g / c.r - 8.6, 0.0, 1.0); vec4 k = texture2D(uTuft, q * 2.2);
  w = clamp(50.0 * (0.46 * c.g - c.r) + k.a + g - 0.5, 0.0, 1.0); c.r += 0.034 * w; f = mix(f, k.rgb, w); f.r *= 0.80 + 0.40 * g;   // (e: trodden earth is a good deal redder than green: no turf there, small stones, which are the clover's leaves in grey. Clover: where the lawn has less red than any grass; at a patch's edge its tall leaves first)
  s.alb = mix(s.alb, c.rgb, s.thin) * (f * ((8.0 * g - 2.0) * (e * t)) + (((1.6 * k.a - 0.07) * (1.0 - e) - 1.0) * t + 1.0)); s.sun = mix(s.sun, c.a * mix(1.0, s.rough, uBorn), s.thin);
  d3Hz.y = clamp(uTrim.x * d3Hz.y + uTrim.y * g - uTrim.z, 0.0, 1.0);   // (in AR the turf ends in a clean cut, ragged by its tussocks, and in no mist; who lies or stands on it is gone just before)
}
`;
// the picture of leaves, for whatever has a body that asks for it (null until the files are in); the wind: how far a tree's top sways (m), its leaves, how lumpy
D3.u.uLeaf = { get value() { return FORMS.has('tex', 'park.leaf') ? FORMS.tex('park.leaf') : null; } };
D3.u.uWind = { value: new THREE.Vector4(.16, .035, .5, .05) };
const parkGreen = (geo, wind, pic) => { const m = D3.mat('leaf', { geo, soft: 'whole', side: 'both', pull: true, crowd: true, move: PARK_LEAF_MOVE, body: PARK_LEAF, uniforms: Object.assign({ ...PARK_LIGHT, uPx: PARK_PX, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } }, wind ? { uWind: { value: new THREE.Vector4(...wind) } } : null, pic ? { uLeaf: { value: FORMS.tex(pic) } } : null) }); m.defines.D3_GROWN = 1; return m; };
// From far off the town stands in the light of the land round it and not in the mood's (cityLand and uFar, sets/city.js); so then does the park in it, or it is a patch of another evening:
// the mood's three lights, each colour as much stronger or weaker as level ground takes it there, and that land's air before it (parkFar: how much of both; TONED: the town's photograph is by so much the warmer and the darker of the two), and from Z 2.95 down as they are
const TONED = { x: .93, y: .86, z: .88 }, parkFar = Z => { const t = Math.min(1, Math.max(0, (Z - 2.95) / .5)); return t * t * (3 - 2 * t); }, parkLand = new THREE.Vector4();
// (and at the other end of its fall, from Z -.42 on, its light goes down to a blue dusk: D3.dim, sets/look.js, and a share of it over into the air behind it, uShare)
// (each is asked for at every draw, for each eye: worked out only when what it is made of has changed, or it leaves its numbers behind every time)
const parkTone = (i, c, w, q, n, a, b) => c[i] * (1 + w * (TONED[i] * parkLand[i] / (q[i] * n + a[i] + b[i]) - 1));
const parkLight = (k, far = true) => { const v = new THREE.Vector3(), c0 = new THREE.Vector3(-9, 0, 0); let z0 = 99, k0 = -1, s0 = 0, out = v; return { get value() {
  const U = D3.u, s = U.uKeyC.value.x + 3.1 * U.uFillA.value.y + 7.3 * U.uFillB.value.z + 1.7 * U.uKey.value.y + .3 * U.uWrap.value.x + .7 * U.uWrap.value.y + (FORMS.has('tex', 'earth.day') ? 100 : 0);
  if (U.uZ.value !== z0 || D3.dim.k !== k0 || s !== s0 || !c0.equals(U[k].value)) { z0 = U.uZ.value; k0 = D3.dim.k; s0 = s; c0.copy(U[k].value); out = light(); }
  return out; } };
  function light() {
  const D = D3.u, Z = D.uZ.value, w = far ? parkFar(Z) : 0, c = D[k].value; if (D3.dim.k < 1) return v.copy(c).multiply(D3.dim.v); if (!w || !FORMS.has('tex', 'earth.day')) return c; EARTH.level(Z, parkLand); const q = D.uKeyC.value, a = D.uFillA.value, b = D.uFillB.value, n = Math.min(1, Math.max(0, D.uKey.value.y * D.uWrap.value.x + D.uWrap.value.y)); return v.set(parkTone('x', c, w, q, n, a, b), parkTone('y', c, w, q, n, a, b), parkTone('z', c, w, q, n, a, b)); } };
// (the mood's air thickens for the body's sake, and a unit is ever fewer metres: the park keeps the air it had when its light began to go, or its trees would turn into mist)
const parkAir = { v: new THREE.Vector4(), get value() { const h = D3.u.uHaze.value, Z = D3.u.uZ.value; return Z >= -.42 ? h : this.v.set(.001522 * Math.pow(10, Z + .42), h.y, h.z, h.w); } };
const PARK_LIGHT = { uKeyC: parkLight('uKeyC'), uFillA: parkLight('uFillA'), uFillB: parkLight('uFillB'), uThruC: parkLight('uThruC', false), uSky: parkLight('uSky', false), uRim: parkLight('uRim', false), uHaze: parkAir, uShare: { get value() { const Z = D3.u.uZ.value, w = parkFar(Z); if (D3.dim.k < 1) return Math.pow(1 - D3.dim.k, 6); return w && FORMS.has('tex', 'earth.day') ? w * EARTH.level(Z, parkLand).w : 0; } } };
// What lies within 36 px of the focus is one fan to the foot (uPin: the foot, the radius squared; SPEC.md section 3): thousands of triangles under a pixel
// were a ragged black hole there on the Quest 3. parkSet writes the radius of a part that says `pin`.
// What is thin from afar (uSlim: a colour, and what it is) blinks as it moves. 1, the people: no limb gets under two pixels wide, and they go into the lawn's colour the further off they are;
// 2, the houses and the rides: all of them get as light as each other (their own hues stay), and a wall of a few pixels goes over into the street's colour
const PARK_R = 36 / DIVE_PX, PARK_PIN = `uniform highp vec4 uPin, uSlim;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  vec3 d = p - uPin.xyz; if (dot(d.xz, d.xz) < uPin.w) p = uPin.xyz;
  if (uSlim.w > 0.0) {
    mat3 A = mat3(uDraw); vec3 c = (uDraw * vec4(p, 1.0)).xyz, e = uEyeC - c;
    float w = abs((viewMatrix * (uRootW * vec4(c, 1.0))).z) / (length(A[0]) * uPx * projectionMatrix[1][1]), f = smoothstep(0.03, 0.18, w);
    if (uSlim.w > 1.5) { float h = 9.0 * length(e.xz) / (length(e) * w), g = smoothstep(0.9, 1.9, w), o = 1.0 - smoothstep(0.2, 0.6, n.y); vCol.rgb *= mix(1.0, 0.16 / max(dot(vCol.rgb, vec3(0.3, 0.5, 0.2)), 0.01), 0.85 * g); vCol.rgb = mix(vCol.rgb, uSlim.rgb, mix(0.08 * g, 0.7 * (1.0 - smoothstep(2.0, 9.0, h)), o)); }
    else if (vBake.z > 0.5) vCol.a = mix(vCol.a, 0.70, f);
    else { p.xz += n.xz * clamp(w - 0.07, 0.0, 0.16); p.y += (0.1 + 0.2 * step(0.9995, n.y)) * w; vCol.rgb = mix(clamp(vCol.rgb, vec3(0.045), vec3(0.62, 0.56, 0.48)), uSlim.rgb, 0.34 * f); }   // (what lies flat a little higher: its own shadow on it is a finger off, too near to tell from there)
  }
}`;
// (P0's place: from 632 m west and 688 m north, 1640 by 1366.7 m: park-ground.mjs; P1 and P2 lie about the spot, `wide` metres)
// (the clean cut of the turf in AR comes with the person, from Z 1 to .8: until then the ground ends in its soft far band, as the town's behind it does, or a clear strip shows between the two)
const parkTrim = { v: new THREE.Vector3(), get value() { const t = Math.min(1, Math.max(0, (1 - D3.u.uZ.value) / .2)); return this.v.set(1 + 15 * t, 7 * t, 11 * t); } };
const parkLawn = (geo, name, wide, turf) => { const f = FORMS.tex('park.turf'), k = FORMS.tex('park.clover'); f.wrapS = f.wrapT = k.wrapS = k.wrapT = THREE.RepeatWrapping; return D3.mat('dry', { geo, pull: true, move: PARK_PIN, body: PARK_LAWN, uniforms: { ...PARK_LIGHT, uPx: PARK_PX, uPin: { value: new THREE.Vector4(0, 0, 0, 0) }, uSlim: { value: new THREE.Vector4(.108, .176, .042, 0) }, uLawn: { value: FORMS.tex(name) }, uTurf: { value: f }, uTuft: { value: k }, uSpan: { value: name === 'P0' ? new THREE.Vector4(1 / 1640, 1 / 1366.667, 632 / 1640, 688 / 1366.667) : new THREE.Vector4(1 / wide, 1 / wide, .5, .5) }, uLie: { value: new THREE.Vector4(1 / 1.2, turf, .1, 0) }, uTrim: turf ? parkTrim : { value: new THREE.Vector3(1, 0, 0) } } }); };
// a crowd as it lies in the file (in leaving order, each copy with its own window), on one level of its model
// (some: which copies, by their distance from the spot in metres, [from, to); part: how much of the model each is)
// (in slices: a yield after about a thousand copies)
function* parkCopies(name, of, level, some, part = 1) {
  const s0 = FORMS.geo(of, level), s = part === 1 ? s0 : Object.assign(s0.clone(), { index: new THREE.BufferAttribute(s0.index.array.slice(0, 3 * Math.round(part * s0.index.count / 3)), 1), userData: Object.assign({}, s0.userData, { tris: Math.round(part * s0.index.count / 3) }), boundingSphere: s0.boundingSphere });
  const all = FORMS.crowd(name), FOUR = [['iPos', 'pos', 4], ['iQuat', 'quat', 4], ['iTint', 'tint', 4], ['iWin', 'win', 2]], I = [];
  for (let i = 0; i < all.n; i++) { if (i % 1024 === 1023) yield; const r = some ? Math.hypot(all.pos[4 * i], all.pos[4 * i + 2]) : 0; if (!some || (r >= some[0] && r < some[1])) I.push(i); }
  // (the copies I names, in that order, as the four arrays of a crowd)
  const pick = function* (I) { const c = {}; for (const [, k, w] of FOUR) { const a = all[k], q = c[k] = new a.constructor(w * I.length); for (let j = 0; j < I.length; j++) { if (j % 1024 === 1023) yield; for (let e = 0; e < w; e++) q[w * j + e] = a[w * I[j] + e]; } } return c; };
  const crowd = (c, name) => { const g = new THREE.InstancedBufferGeometry(); g.name = name; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); for (const [k, q, w] of FOUR) g.setAttribute(k, new THREE.InstancedBufferAttribute(c[q], w, w === 4 && q !== 'pos' && !(c[q] instanceof Float32Array))); g.userData = Object.assign({}, s.userData, { leave: null, win: c.win, n: c.win.length / 2 }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0; return g; };
  yield; const g = crowd(yield* pick(I), name);
  // the same copies in the order they are born, for the way down to the lawn: only so many of a crowd are ever sent as the shorter list asks
  yield; const O = I.slice().sort((a, b) => all.win[2 * b] - all.win[2 * a]); yield; g.userData.born = crowd(yield* pick(O), name + ' born'); return g;
}
// the ground under the focus, m over it
const parkFoot = () => PL.body.blanketTop - PL.body.Fo[2] - 0.012;
// A set of parts, each one draw: { name, geo, mat, from, to (Z), share(Z), over, born(Z), tris(Z), px, size, at }. What is given in metres about the spot
// is laid by one scale and one place. counts tells what is really there: a copy outside its window costs its corners only.
// (in your room the lawn goes as whoever lies on it goes: BODY_ROOM, sets/body.js)
const PARK_EDGE = { v: new THREE.Vector4(), get value() { const e = D3.u.uEdge.value; if (D3.u.uMed.value.w < .5 || D3.u.uZ.value >= -.35) return e; const b = BODY_OUT.uEdge.value; return this.v.set(b.x, b.y, e.z, e.w); } };
function parkSet(K, key, o) {
  const set = K.newSet(key), Lkey = DIVE_LKEY[key], L = ZL(Lkey), U = ZF(Lkey) / 2, f = diveRotP([PL.body.Fo[0], PL.body.Fo[1], 0]), y0 = parkFoot() / U, P = [], soon = D3.meltW || (() => 0);
  const at = (e, n, h = 0) => [(e - f[0]) / U, y0 + h / U, (-n - f[2]) / U], here = (p, Z) => Z <= (p.from === undefined ? 99 : p.from) && Z > (p.to === undefined ? -99 : p.to);
  // how many of a crowd must be sent: those not gone, or those born, whichever are fewer (under 0: by the second list)
  const half = (w, n, f) => { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (f(w, m)) a = m + 1; else b = m; } return a; }, ZN = { v: 0 }, stays = (w, m) => w[2 * m + 1] < ZN.v, born = (w, m) => w[2 * m] >= ZN.v;
  const which = (g, Z) => { const u = g.userData; if (!u.win) return 1; ZN.v = Z + soon(Z); const a = half(u.win, u.n, stays); ZN.v = Z; const b = half(u.born.userData.win, u.n, born); return a <= b ? a : -b; }, inWin = (g, Z) => Math.abs(which(g, Z));
  // (whether any copy of a crowd comes or goes just now)
  const turns = (g, Z) => { const u = g.userData, w = soon(Z), c = f => { ZN.v = f; return half(u.win, u.n, stays); }, d = f => { ZN.v = f; return half(u.born.userData.win, u.n, born); }; return c(Z + w) !== c(Z) || d(Z) !== d(Z + w); };
  const real = (g, Z, n) => { const u = g.userData; if (!u.win) return 1; let k = 0; for (let i = 0; i < n; i++) if (u.win[2 * i] >= Z) k++; return k; };
  // (even: a ground at the very height of the one it takes over from: look.js, melt)
  const add = p => { const m = p.mesh = new THREE.Mesh(p.geo, p.mat); m.name = p.name; m.frustumCulled = false; m.visible = false; m.renderOrder = p.order || 0; if (!p.laid) { m.scale.setScalar(1 / U); m.position.set(...at(...(p.at || [0, 0, 0]))); if (p.turn) m.rotation.y = p.turn; } set.group.add(m); D3.outside([p.mat]); p.mat.uniforms.uEdge = PARK_EDGE; set.mats.push(p.mat); set.prime.push(p.geo); const b = p.geo.userData.born; if (b) { const q = p.twin = m.clone(); q.geometry = b; set.group.add(q); set.prime.push(b); } p.last = (key === 'park' ? 9 : 10) + .01 * P.length; P.push(p); };   // (last: while a part melts it blends, so it is drawn over all that is whole and over the city's painted ground, which blends too)
  const steps = o.steps(add, { L, U, at }); let run = null;
  const pxOf = (p, Z) => { const s = Math.pow(10, L - Z), a = at(p.at[0], p.at[1], (p.at[2] || 0) + p.mid); return D3.px(a.map(v => v * s), p.size / U * s); };
  return Object.assign(set, {
    L, Lkey, child: diveChild(key), files: o.files || ['park'], far: o.far, prime: [], labels: [], drawn: o.drawn,
    // (a part a step, each a generator or not: it stops where the load's turn ends, or after 4 ms where there are no turns; true: there is more)
    build() { const t0 = performance.now(), late = () => (typeof diveLate === 'function' ? diveLate() : performance.now() - t0 > 4); while (steps.length) { if (!run) { run = steps[0](); if (!run || typeof run.next !== 'function') run = [][Symbol.iterator](); } while (!run.next().done) if (late()) return true; run = null; steps.shift(); if (steps.length && late()) return true; } return false; },
    update(S) { const Z = S.dz; for (const p of P) { const n = here(p, Z) && (!p.on || p.on(Z)) ? which(p.geo, Z) : 0; p.mesh.visible = n > 0; if (p.twin) p.twin.visible = n < 0; if (!n) continue; if (p.twin) (n > 0 ? p.geo : p.twin.geometry).instanceCount = Math.abs(n); if (p.pin) { const u = p.mat.uniforms.uPin.value, r = Math.pow(Math.min(PARK_R * Math.pow(10, Z - L) * (p.laid ? 1 : U), p.laid ? 9 : 120), 2); if (p.laid) { const o = at(0, 0, 0); u.set(o[0], o[1], o[2], r); } else u.set(0, 0, 0, r); } if (p.born) p.mat.uniforms.uBorn.value = p.born(Z); if (p.set) p.set(Z, p.mat.uniforms); if (p.name === 'ground') cityUnder(p.mat, Z); if (p.rise) p.mesh.scale.y = Math.max(.01, p.rise(Z)) / U; if (p.melt && D3.melt) { const m = p.melt(Z); D3.melt(p.mat, m[0], m[1], (p.slow && p.slow(Z)) || soon(Z), p.even ? -.0001 : p.name === 'ground' ? 0 : .03); } if (p.crowd && D3.melting) D3.melting(p.mat, turns(p.geo, Z)); { const o = p.mat.userData.d3.melts ? p.last : p.order || 0; p.mesh.renderOrder = o; if (p.twin) p.twin.renderOrder = o; } if (p.count) p.geo.setDrawRange(0, p.count(Z)); } },
    load(Z) { return P.filter(p => here(p, Z) && (!p.on || p.on(Z)) && inWin(p.geo, Z)).map(p => ({ family: p.mat.userData.d3.family, share: typeof p.share === 'function' ? p.share(Z) : p.share, over: p.over || 1, ops: D3.ops(p.mat).f, name: p.name })); },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }, models = {};
      for (const p of P) {
        const on = here(p, Z) && (!p.on || p.on(Z)), n = on ? inWin(p.geo, Z) : 0; if (p.size) { const m = models[p.model] = models[p.model] || { name: p.model, px: pxOf(p, Z), level: -1, levels: FORMS.stats(p.model).px.map((px, i) => ({ px, tris: FORMS.geo(p.model, i).userData.tris })), here: here(p, Z) }; if (n) m.level = Math.max(m.level, p.level); }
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
// The last of the park and the lawn goes here: by then you are under the belly's wall, and only the sky still shows in its opening
const parkOut = () => (DIVE.ar ? BODY_LEFT[0] : DIVE.xr ? PARK_OUT : -1.1);   // (on a page the belly fills the picture sooner; in your room it goes under the belly before that goes)
const PARK_OUT = -1.515, PARK_LAST = -1.8;   // (and the great tree by the blanket, whose crown stands in it, till that is dark: D3's WINDOW)
SETS.park = function (K) {
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, BORN = 4.05, NEARER = 2.88, WIDE = .2, HAND = 1.8, OUT = PARK_OUT, soon = D3.meltW || (() => 0);   // (it takes the city's middle over at BORN)
  const wheelPx = Z => { const u = Math.pow(10, Z) / 2; return 65 * 1428 / Math.hypot(86, 122 + 3.333 * u, 34 - 1.944 * u); }; const sward = (Z, U) => { U.uLie.value.y = sm(3.2, 2.4, Z); };
  const set = parkSet(K, 'park', { far: 'P1', drawn: Z => Z <= BORN && Z > (DIVE.xr && !DIVE.ar ? PARK_LAST : parkOut()), steps: (add, { U, at }) => [
    () => { const t = FORMS.tex('park.sky'); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; if (D3.u.uClouds) D3.u.uClouds.value = t; },   // (the dome of clouds, and the park's rim under it: the backdrop draws them, sets/look.js)
    () => { const g = FORMS.geo('park.woods'); add({ name: 'ground', geo: g, mat: parkLawn(g, 'P0', 0, 1), to: .55, melt: Z => [BORN - Z, -Infinity], share: Z => .5 * sm(1.6, 3, Z) + .05, set: sward }); },
    ...[['ground', OUT, Z => .7 * sm(-.6, .8, Z) + .1, Z => -Infinity], ['middle', HAND - soon(HAND), Z => .8 * sm(2.6, 1.2, Z), Z => HAND - Z]].flatMap(([k, to, share, gone]) => [
      () => { const g = FORMS.geo('park.' + k); add({ name: 'ground', geo: g, pin: true, mat: parkLawn(g, 'P0', 0, 1), from: 9, to: NEARER - WIDE, melt: Z => [BORN - Z, NEARER - Z], slow: Z => (Z > 3.5 ? 0 : WIDE), share, set: sward }); },
      () => { const g = FORMS.geo('park.' + k); add({ name: 'ground', geo: g, pin: true, even: true, mat: parkLawn(g, 'P1', 512, 1), from: NEARER, to, melt: Z => [NEARER - Z, gone(Z)], slow: Z => (Z > 2.5 ? WIDE : 0), share, set: sward }); }]),
    function* () {   // (its levels melt into each other; each begins where a bar of it is two pixels wide)
      const [w, s] = [geoLocal(...PL.geo.wheel), geoLocal(...PL.geo.spot)], e = (w[0] - s[0]) * 1e3, n = (w[1] - s[1]) * 1e3, px = FORMS.stats('park.wheel').px, from = px.map(p => { let a = -.5, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (wheelPx(m) >= .97 * p) a = m; else b = m; } return a; }); 
      for (let i = px.length - 1; i >= 0; i--) { yield; const geo = FORMS.geo('park.wheel', i), end = i ? from[i - 1] : -9, last = i === px.length - 1; add({ name: 'wheel ' + i, model: 'park.wheel', level: i, size: ZF('wheel_h'), mid: ZF('wheel_h') / 2, at: [e, n, 0], turn: Math.PI - PL.geo.wheelAxle * Math.PI / 180, geo, mat: D3.mat('dry', { geo, gloss: true, pull: true, move: PARK_WHEEL_MOVE, body: PARK_WHEEL, uniforms: { ...PARK_LIGHT, uPx: PARK_PX } }), to: OUT, on: Z => Z <= from[i] && Z > end - soon(Z), melt: Z => [last ? Infinity : from[i] - Z, i ? end - Z : -Infinity], share: Z => .02, rise: last ? Z => sm(from[i], from[i] - .12, Z) : undefined }); }
    },
    () => {   // the houses and the rides are one mesh and, once both stand, one draw; before and after that the rides are a part of their own (they come out of the ground at Z 2.48, once the city's coarse blocks are gone)
      const geo = FORMS.geo('park.houses'), fair = 3 * FORMS.anchor('park.fair'), all = geo.index.count, END = 1.3, LAST = .6, RIDE = 2.48, street = m => { m.uniforms.uSlim.value.set(.16, .138, .108, 2); return m; }, one = Z => Z <= RIDE - .2 && Z > END + soon(1), up = from => Z => sm(from, from - .15, Z);
      // (they come in at a third of their height: a wall of no height at all shows as black and white dots along its roof)
      add({ name: 'houses', geo, mat: street(parkLawn(geo, 'P1', 512, 0)), from: 3.2, to: END, melt: Z => [3.2 - Z, END + soon(1) - Z], share: Z => .10 * sm(1.6, 2.4, Z), rise: Z => .35 + .65 * up(3.2)(Z), count: Z => (one(Z) ? all : fair) });
      const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(geo.index.array.slice(fair), 1)); g.userData = Object.assign({}, geo.userData, { tris: (all - fair) / 3 }); g.boundingSphere = geo.boundingSphere; g.name = 'park.rides';
      add({ name: 'rides', geo: g, mat: street(parkLawn(g, 'P1', 512, 0)), from: RIDE, to: LAST, on: Z => !one(Z), melt: Z => [RIDE - Z, LAST + soon(1) - Z], share: .01, rise: up(RIDE) });
    },
    function* () {   // the people. From far off a group is one flat patch and its shadow (park.specks), so that nothing of a pixel blinks; the bodies come in at Z 2.3,
      // as simple as can be, and as people at 1.55, when the nearest are thirty pixels tall. Those more than 65 m off are a few pixels in the haze by the time the person fills the picture:
      // they sink into the lawn just before; those from 39 m on follow on the way into the body (nobody stands at either line)
      const all = FORMS.geo('park.people'), I = all.index.array, A = all.attributes.position, b = all.userData.box, v = (i, k) => b[0][k] + A.array[A.itemSize * i + k] / (A.normalized ? 65535 : 1) * b[1][k], L = [[], [], [], []], BODY = 2.3, FINE = 1.55, whole = 3 * FORMS.anchor('park.whole'), green = { value: new THREE.Vector4(.108, .176, .042, 1) };
      for (let i = 0; i < I.length; i += 3) { if (i % 1536 === 1533) yield; L[i >= whole ? 3 : (d => (d < 39 ? 0 : d < 65 ? 1 : 2))(Math.hypot(v(I[i], 0), v(I[i], 2)))].push(I[i], I[i + 1], I[i + 2]); }
      const folk = (geo, o) => { const mat = parkLawn(geo, 'P1', 512, 1); mat.uniforms.uTrim = { value: new THREE.Vector3(9, 0, 6.6) }; mat.uniforms.uGround = green; mat.uniforms.uSlim.value.w = o.thin || 0; add({ name: 'folk', geo, mat, share: .01, ...o }); };
      { const g = FORMS.geo('park.specks'); folk(g, { from: 2.75, to: BODY - soon(BODY), born: Z => sm(2.75, 2.45, Z), melt: Z => [Infinity, BODY - Z] }); }
      for (const [l, o] of [[L[3].concat(L[1], L[2]), { from: BODY, to: FINE - soon(FINE), melt: Z => [BODY - Z, FINE - Z] }], [L[0].concat(L[1], L[2]), { from: FINE, to: OUT, count: Z => L[0].length + (Z > -.3 ? L[1].length : 0) + (Z > .3 ? L[2].length : 0), melt: Z => [FINE - Z, -Infinity] }], [L[2], { from: .3, to: .02, born: Z => 1 - sm(.3, .03, Z) }], [L[1], { from: -.3, to: -.46, born: Z => 1 - sm(-.3, -.45, Z) }]]) { yield; const geo = new THREE.BufferGeometry(); for (const k in all.attributes) geo.setAttribute(k, all.attributes[k]); geo.setIndex(new THREE.BufferAttribute(Uint32Array.from(l), 1)); geo.userData = Object.assign({}, all.userData, { tris: l.length / 3 }); geo.boundingSphere = all.boundingSphere; geo.name = all.name;
        folk(geo, { born: () => 1, thin: 1, ...o }); }
    },
    // (what comes in finer is added after what it takes over from, here and with the wheel: a part that melts writes its depth from its first moment, so the coarser one, drawn after it, would be gone at once)
    function* () { for (const [n, of] of [['cards', 'card'], ['b0', 'tree.b'], ['d0', 'tree.d'], ['solo0', 'solitary']]) { if (!FORMS.has('crowd', 'park.wood.' + n)) continue; const far = n === 'cards', geo = yield* parkCopies('park.wood.' + n, 'park.' + of, 0), mat = parkGreen(geo, null, far ? 'park.trees' : null); add({ name: 'wood ' + n, geo, mat, crowd: true, order: far ? 0 : -1, to: OUT, share: far ? Z => .06 + .34 * sm(1.0, 2.3, Z) : n === 'solo0' ? .06 : .025, over: far ? 2.2 : 1.6, ...(n === 'solo0' ? { to: PARK_LAST } : null) }); yield; } },
  ] });
  return set;
};
