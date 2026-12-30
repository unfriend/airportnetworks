// The threads of a rod of muscle, for both ways (ht_rods.js, mu_rods.js say what they show). A maker, not a set. Every thread of the one opened unit (flesh_unit.js) stands here at its full length, and none ever changes it: with the beat
// the discs come nearer, the thin ones slide in between the thick, the pale bands and the middle gap close, the dark band stays as it is. The one thick thread that stands clear, with its motors: flesh_near.js.
// o: model (whose unit), at (um: the fall's end from the M line), sar, rest: a sarcomere as the beat counts it and at rest (nm), beat(t, lw) -> its [length, thickness] against sar, glide(t) nm the thin threads have been drawn along,
// act(t) 0 to 1 how many motors hold, mood
FLESH.rods = /*cut*/ (K, name, o) => {
  const { THREE } = K, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), val = v => ({ value: v }), F = o.at * 1000, U9 = FLESH.unit(o.model), C = FLESH.INK;     // (F: the fall's end, nm from the M line)
  set.mood = o.mood; const upTo = (a, v) => { let i = 0, j = a.length; while (i < j) { const m = i + j >> 1; if (a[m] < v) i = m + 1; else j = m; } return i; };
  const uB = val(new THREE.Vector4()), uG = val(new THREE.Vector4()), uH = val(new THREE.Vector4()), uPress = val(new THREE.Vector4()), uRope = val(FLESH.ropes()), uTile = val(FLESH.tile()), uAct = val(new THREE.Vector2(0, 0));
  // uB: length of a sarcomere (nm), how close we are (0: a thread's beads are read from a picture, 1: worked out in every pixel), the thin threads' glide, time. uG: from here on a thread is laid by the picture, not by its own places; how far
  // out (nm) it is drawn; -; how dark it is round the one motor. uH: half the gap round the fall (nm), F, where the furrow ends (nm), how far from F the other small heads are the rounder ones (nm)
  // ---- a thread: a strip that faces you, bent at each end round its end's round face, no pixel of it ever left out, so that what lies behind another costs nothing. position: where along (thick: nm from the middle line; thin, ties: 0 to 1
  // of what is drawn), across (-1 to 1), where along when we are close (-1 to 1 of what is drawn); normal: how far out of its end (in the end's own half width), 1: an end's face
  const strip = (at, near, caps) => {
    const P = [], E = [], I = [], n = at.length - 1, v = (i, y, e, k) => (P.push(at[i], y, near[i]), E.push(e, k, i ? 1 : -1), P.length / 3 - 1); for (let i = 0; i <= n; i++) { v(i, -1, 0, 0); v(i, 1, 0, 0); if (i) { const a = 2 * i - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    if (caps) for (const s of [0, n]) for (const k of [1, 2]) { const a = [0, 1, 2, 3, 4].map(j => v(s, Math.cos(j * Math.PI / 4), Math.sin(j * Math.PI / 4), k)); I.push(a[0], a[1], a[2], a[0], a[2], a[3], a[0], a[3], a[4]); }
    return [P, E, I];
  };
  const NEAR = [-1, -.6, -.38, -.24, -.14, -.07, 0, .07, .14, .24, .38, .6, .8, 1], AT = [-800, -745, -640, -450, -350, -280, -210, -98, -70, 70, 98, 640, 745, 800], EVEN = NEAR.map(v => .5 + .5 * v);
  const geo = /*cut*/ ([P, E, I], T) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(E, 3)); g.setIndex(I); g.setAttribute('iA', new THREE.InstancedBufferAttribute(T.A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(T.B, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(T.C, 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); return g; };
  const G = [geo(strip(AT, NEAR, true), U9.thick), geo(strip([0, 3, 5, 6, 7, 8, 10, 13].map(i => EVEN[i]), [0, 3, 5, 6, 7, 8, 10, 13].map(i => NEAR[i]), true), U9.thin), geo(strip([0, 1], [-1, 1], false), U9.tie)], D = [U9.thick.D, U9.thin.D, U9.tie.D];
  // (from further off than lw -5.95, where a thread is a pixel or a few across: the same threads with fewer corners, and no round ends. A tenth of the triangles)
  const slim = (at, near, g) => { const [P, E, I] = strip(at, near, false), o = new THREE.InstancedBufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(E, 3)); o.setIndex(I); for (const q of ['iA', 'iB', 'iC']) o.setAttribute(q, g.attributes[q]); o.boundingSphere = g.boundingSphere; return o; };
  const SLIM = [slim([-800, -640, -84, 84, 640, 800], [-1, -.8, -.1, .1, .8, 1], G[0]), slim([0, 1], [-1, 1], G[1]), G[2]];
  const mat = FX.solid(set, { geo: G[0], rough: .58, wrap: .30, side: THREE.DoubleSide, uniforms: { uB, uG, uH, uPress, uAct, uRope, uTile }, head: FLESH.LOW + `uniform vec4 uB, uG, uH; uniform vec2 uAct; varying vec4 vR, vI; varying vec3 vSide, vFace; varying vec2 vCap, vPl;
#ifdef attribute
attribute vec4 iA, iB, iC; vec4 vEnd;
#endif
`,
    move: `vI.w = 0.0; float kd = iB.w, an = iA.w * 0.5 * uB.x, id = iC.x / 255.0; vec3 a9 = iA.xyz, b9 = iB.xyz; a9.x += an; b9.x += an; if (iC.w > 4.5) a9.x = max(a9.x, uH.y + uH.x); else if (iC.w > 3.5) b9.x = min(b9.x, uH.y - uH.x);     // (the measured thread takes its place there)
bool tie = kd > 1.5; float s = p.x, along; if (tie) along = mix(a9.x, b9.x, s); else { along = kd < 0.5 && uG.x < 0.5 ? s : uH.y + uG.y * p.z; along = clamp(along, a9.x, b9.x); } if (abs(b9.x - a9.x) + (tie ? 9.0 : 0.0) < 4.0 || !tie && b9.x < a9.x) on = 0.0;
float X9 = abs(along), r = kd < 0.5 ? mix(8.5, mix(13.0, 4.5, smoothstep(640.0, 800.0, X9)), smoothstep(68.0, 98.0, X9)) : kd < 1.5 ? 4.1 : kd < 2.5 ? 5.6 : 2.6; if (kd < 0.5 && iC.w > 0.5 && n.z < 0.0) r = 13.0; if (kd < 0.5) { r *= mix(1.20, 1.0, uB.y); float d8 = length(a9.yz - vec2(-26.0, 0.0)), own8 = uAct.y * step(d8, 420.0) * step(0.433, iC.y / 255.0) * (1.0 - smoothstep(-96.0, -84.0, along)); r = mix(r, mix(7.0, 3.2, smoothstep(640.0, 800.0, X9)), own8); vI.w = own8; }     // (from further off a thick one counts with the heads round it: 31 nm across; close by, in the front rows, they stand on it by themselves: flesh_near.js)
 if (iC.w > 3.5 && uH.x > 1.0) r *= smoothstep(0.0, 11.0, iC.w > 4.5 ? along - uH.y - uH.x : uH.y - uH.x - along);     // (beside the measured one it begins as a point)
vec3 h9 = tie ? mix(a9, b9, s) : vec3(along, a9.yz); vR = vec4(along - an, p.y, r, kd); vI.xyz = vec3(along, id, tie ? s : 0.0); vPl = h9.yz; vEnd = vec4(n.z, n.x, n.y, 0.0); vCap = vec2(0.0);
float side = smoothstep(uH.z - 12.0, uH.z + 8.0, along); vBake.x = mix(iC.y, iC.z, side) / 255.0; vBake.y = vBake.x * vBake.x; vBake.z = 0.0; vBake.w = 0.0;
vCol.rgb = kd < 0.5 ? ${C.thick} * (0.84 + 0.32 * id) : kd < 1.5 ? ${C.thin} * (0.86 + 0.28 * id) : kd < 2.5 ? ${C.disc} * ((0.85 + 0.30 * id) * (1.0 + 1.7 * min(1.0, 2.2 * uB.y))) : ${C.tie}; if (kd > 0.5 && kd < 1.5) vCol.rgb *= mix(mix(mix(0.10, 0.30, smoothstep(110.0, 125.0, X9)), 1.0, smoothstep(765.0, 825.0, X9)), 1.0, 0.7 * uB.y); p = h9;`,     // (from further off, where thin ones run between the thick, these have the light: so the dark band is dark and the pale one pale)
    last: `vec3 a0 = tie ? normalize(A * (b9 - a9)) : normalize(A[0]), te = normalize(eye - vP); vSide = normalize(cross(a0, te)); vFace = cross(vSide, a0); if (dot(vFace, te) < 0.0) vFace = -vFace; float k = length(A[0]), c = dot(a0, te) * vEnd.x, ac = min(abs(c), 0.9), r9 = max(vR.z, 0.80 * length(eye - vP) / (uPx * projectionMatrix[1][1] * k)), ext = r9 * ac / sqrt(1.0 - ac * ac);
if (vEnd.y > 0.0) { if (c > 0.0) { vCap = vec2(1.0, vEnd.z > 1.5 ? -vEnd.y : vEnd.y); vP += (a0 * (vEnd.x * vCap.y * ext) + te * (0.5 * r9)) * k; } else if (vEnd.z < 1.5) vP += a0 * (vEnd.x * vEnd.y * ext * k); } else if (vEnd.z > 0.5 && c > 0.0) vCap.x = 1.0;
vP += vSide * (vR.y * r9 * k); ` + FLESH.LOWED,
    fhead: 'uniform sampler2D uRope, uTile;\n',
    body: `
float kd = vR.w, r = vR.z, v = clamp(vR.y, -1.0, 1.0), x = vR.x, X = abs(vI.x); vec3 ax = normalize(cross(vFace, vSide)), n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.n = n0; float id = vI.y * 71.0;
if (kd < 0.5) {
  float bare = 1.0 - smoothstep(72.0, 90.0, X), tip = max(smoothstep(700.0, 790.0, X), vI.w); vec4 q = texture2D(uRope, vec2(x / 171.6 + floor(vI.y * 12.0) / 12.0, 0.125 + 0.119 * v)); float some = (1.0 - bare) * (1.0 - tip);
  m.n = normalize(n0 + (ax * (q.r - 0.5) + vSide * (q.g - 0.5)) * (1.5 * some)); m.col *= mix(1.15, 2.1 * q.b, some);
  { float k8 = max(uB.y, vI.w); if (k8 > 0.0) { float w = asin(v), st = (w * r + x * 0.14) / 2.4 + id, bulge = fract(st) - 0.5, tw = sin((x + bulge * 6.0) * 1.1 + floor(st) * 2.1); m.n = normalize(m.n + k8 * (vSide * bulge * 0.9 + ax * tw * 0.12)); m.col *= mix(1.0, (1.10 - 1.5 * bulge * bulge) * (1.0 + 0.08 * tw), k8); } m.col *= 1.0 - 0.30 * uAct.y; m.rough = mix(m.rough, 0.9, k8); }     // (close by: the tails it is a rope of)
} else if (kd < 1.5) {
  float s0 = x - uB.z; vec4 q = texture2D(uRope, vec2(s0 / 145.08 + vI.y * 11.3, 0.375 + 0.119 * v)); vec3 c = m.col * 2.0 * q.b, n1 = normalize(n0 + (ax * (q.r - 0.5) + vSide * (q.g - 0.5)) * 1.5);
  float w = asin(v), s = s0 / 5.58, tw = s * 0.24166 + id, px = fwidth(vI.x) + fwidth(vR.y) * r * 0.7;
  if (uB.y > 0.0) { float two = v - 0.42 * sin(tw), up = two > 0.0 ? 1.0 : -1.0; vec2 d = vec2((fract(s + (up > 0.0 ? 0.0 : 0.5)) - 0.5) * 2.0, (abs(two) - 0.45) * 2.1); float q2 = dot(d, d); vec3 n2 = normalize(n0 + 0.8 * (ax * d.x + vSide * d.y * up)), c2 = m.col * (1.16 - 1.08 * smoothstep(0.40, 1.10, q2)); c = mix(c, c2, uB.y); n1 = normalize(mix(n1, n2, uB.y)); m.open *= 1.0 - 0.75 * uB.y * smoothstep(0.55, 1.10, q2);
    float g8 = uB.y * (1.0 - smoothstep(0.12, 0.45, px)); if (g8 > 0.0) { vec3 a = vec3(x, w * r, id) * 3.1, b = a.yzx * 1.9 + 2.0; float e8 = cos(a.x) * sin(a.y), f8 = cos(a.y) * sin(b.x) + 0.6 * cos(b.z) * sin(b.x); n1 = normalize(n1 + (0.34 * g8) * (ax * e8 + vSide * f8)); c *= 1.0 + 0.24 * g8 * (sin(a.x) * sin(a.y) + 0.6 * sin(b.y) * sin(b.x)); } }     // (close by: beads of protein, dark between them, with a grain as fine as the measured one's)
  { float fine = 1.0 - smoothstep(0.9, 2.2, px), g = abs(sin(0.5 * (w - 2.0 * tw) + 0.6)), cord = 1.0 - smoothstep(0.16, 0.26, g), kn = 1.0 - smoothstep(5.0, 7.0, abs(fract(s0 / 38.5 + vI.y * 7.0) - 0.5) * 38.5 + 5.0 * v * v); c = mix(c, ${C.cord}, fine * max(cord * 0.85, kn * 0.8)); n1 = normalize(n1 + fine * cord * vSide * cos(0.5 * (w - 2.0 * tw) + 0.6) * 0.4); }     // (the two cords that wind along it, and the knot on them every 38.5 nm)
  m.col = c * (1.0 - 0.32 * uG.w * uB.y); m.n = n1;
} else m.n = normalize(n0 + ax * sin(vI.z * 9.0 + id) * 0.25);
if (vCap.x > 0.5) { m.n = normalize(ax * sign(dot(ax, V)) + n0 * 0.25 * abs(vCap.y)); m.col = kd < 0.5 ? ${C.thick} * 1.9 : ${C.thin} * mix(0.30, 1.15, uB.y); m.open = max(m.open, 0.55); m.sun = max(m.sun, 0.45); }
m.open *= 0.62 + 0.38 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0);
if (uG.w > 0.0) { vec2 d9 = vec2(0.45 * (vI.x - uH.y), length((vPl - vec2(-13.0, 4.0)) * vec2(0.9, 1.0))); float far9 = uG.w * (1.0 - exp2(-max(length(d9) - 15.0, 0.0) / 34.0)), r9 = v * v; m.col = mix(m.col, vec3(dot(m.col, vec3(0.3, 0.6, 0.1))) * vec3(0.62, 0.84, 1.12), 0.42 * far9); m.emi += vec3(0.020, 0.036, 0.062) * (far9 * r9 * r9) + m.col * (0.05 * far9); m.open *= 1.0 - 0.27 * far9; m.sun *= 1.0 - 0.42 * far9; }     // (the others stand back, cooler and in less light, each with a cool rim)
` });
  const M = G.map(g => new THREE.Mesh(g, mat)); for (const e of M) { e.frustumCulled = false; e.renderOrder = -2; } L.g.add(...M);     // (before all else: what they hide need not be worked out)
  const near = /*cut*/ FLESH.near(K, set, L, { F, uB, uG, uH, uPress, uAct, thick: U9.thick });
  set.update = (S, t) => {
    if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = FLESH.air(o.mood); const lw = L.lw, b = o.beat(t, lw), nm = L.w * 1e9, sm = FLESH.smooth;     // (nm: nanometres a view unit)
    uB.value.set(o.sar * b[0], sm((-6.45 - lw) / .4), o.glide(t) % 145.08, t); uPress.value.set(1, 1, 2.9, 5.0); uG.value.set(lw < -7.1 ? 1 : 0, lw < -7.1 ? 9 * nm : Math.max(9 * nm, 2000), 0, sm((-6.7 - lw) / .5)); uH.value.set(96 * sm((-6.76 - lw) / .12), F, FLESH.unit.WALL, 250 * sm((-6.92 - lw) / .42));
    uAct.value.set(o.act(t), sm((-5.74 - lw) / .29)); const far = Math.max(5.2 * nm, 260); M.forEach((e, i) => { const g = lw > -5.95 ? SLIM[i] : G[i]; if (e.geometry !== g) e.geometry = g; g.instanceCount = upTo(D[i], far); }); near.update(S, t, lw, nm); fx.gain(1.25, 1.05, .8).fog(3.75 + 4.5 * sm((-6.95 - lw) / .5), .42 - .16 * sm((-6.95 - lw) / .5));     // (at the motor its neighbours stand a few view units off: seen, not lost in the dark)
  };
  return set;
};
