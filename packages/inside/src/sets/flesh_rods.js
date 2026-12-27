// The threads of a rod of muscle, for both ways (ht_rods.js, mu_rods.js say what they show). A maker, not a set.
// o: model (whose `rods` array), at (um: the fall's end from the M line), sar, rest: a sarcomere as the beat counts it and at rest (nm), beat(t, lw) -> its [length, thickness] against sar, glide(t) nm the thin threads have been drawn along, act(t) 0 to 1 how many motors hold, mood
FLESH.rods = function (K, name, o) {
  const { THREE } = K, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), val = v => ({ value: v }), F = o.at * 1000;     // (F: the fall's end, nm from the M line)
  set.mood = o.mood; const U9 = FLESH.unit(o.model), farB = U9.moD, upTo = (a, v) => { let i = 0, j = a.length; while (i < j) { const m = i + j >> 1; if (a[m] < v) i = m + 1; else j = m; } return i; };
  const thA = U9.thA, thB = U9.thB, far = U9.thD, n = far.length;     // (every thread of the one opened unit: flesh_unit.js)
  const inst = (P, I, at, E) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(E || P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); for (const k in at) g.setAttribute(k, new THREE.InstancedBufferAttribute(at[k], 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); return g; };
  const uB = val(new THREE.Vector4()), uG = val(new THREE.Vector4()), uH = val(new THREE.Vector4()), uW = val(new THREE.Vector4()), uPress = val(new THREE.Vector4()), uTile = val(FLESH.tile()), uRope = val(FLESH.ropes());
  // uB: length of a sarcomere (nm), thickness, the thin threads' glide, how far the colours have gone from the painted rod's to their own. uG: motors: how far they have grown, how many hold, time, how dark it is round the one.
  // uH: half the gap round the fall (nm), F, how close we are (0: a thread's beads are read from a picture, 1: worked out in every pixel), -
  // uW: how much the threads wave, how deep (nm) one still draws, whether the springs are drawn (they are 4 nm thick), time
  const HEAD = 'uniform vec4 uB, uG, uH, uW; varying vec4 vR, vI; varying vec3 vSide, vFace; varying float vPool;\n', HEAD_P = `float pool(vec3 q) { vec3 d = (q - vec3(uH.y + 4.0, -14.0, 3.0)) * vec3(0.6, 1.0, 1.0); return mix(1.0, ${(o.low || .13).toFixed(2)} + ${(1 - (o.low || .13)).toFixed(2)} * exp2(-dot(d, d) / 260.0), uG.w); }
`, C = FLESH.INK;
  // ---- a thread: shapes, no pixel of it ever left out, so that what lies behind another costs nothing (as strips cut in the pixel these were 7 of 16 ms on a Quest 3). A strip that faces you, bent where the thread waves, and at
  // each end the broken end's round face. position: how far along (0 to 1), across (-1 to 1); normal: how far out of its end (in the end's own half width), 1: a broken end's face. Far from the fall, plain strips
  const strip = (n, caps) => {
    const P = [], E = [], I = [], v = (s, y, e, k) => (P.push(s, y, 0), E.push(e, k, 1), P.length / 3 - 1); for (let i = 0; i <= n; i++) { v(i / n, -1, 0, 0); v(i / n, 1, 0, 0); if (i) { const a = 2 * i - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    if (caps) for (const s of [0, 1]) for (const k of [1, 2]) { const a = [0, 1, 2, 3, 4].map(j => v(s, Math.cos(j * Math.PI / 4), Math.sin(j * Math.PI / 4), k)); I.push(a[0], a[1], a[2], a[0], a[2], a[3], a[0], a[3], a[4]); }
    return [P, I, E];
  }, n1 = upTo(far, 700), gRs = [[strip(5, true), 0, n1], [strip(3, false), n1, n]].map(([[P, I, E], a, b]) => inst(P, I, { iR: thA.subarray(4 * a, 4 * b), iS: thB.subarray(4 * a, 4 * b) }, E));
  const rodsOf = geo => FX.solid(set, { geo, rough: .62, wrap: .30, side: THREE.DoubleSide, uniforms: { uB, uG, uH, uW, uPress, uTile, uRope }, head: FLESH.LOW + HEAD + `#ifdef attribute
attribute vec4 iR, iS; vec4 vEnd;
float sway(float x, float id) { return 0.70 * sin(x * 0.0173 + id * 6.3 + uW.w * 0.5) + 0.30 * sin(x * 0.0291 + id * 17.0 - uW.w * 0.8); }
#endif
varying vec2 vCap; varying vec4 vTu;
`,
    move: `float kd = mod(iR.y, 4.0); bool middle = kd > 1.5 && kd < 2.5 && mod(abs(iR.x), 2.0) < 0.5; float S = uB.x, r = kd < 0.5 ? 11.0 : kd < 1.5 ? 4.1 : kd < 2.5 ? (middle ? (p.x < 0.05 || p.x > 0.95 ? 12.5 : 17.5) : 6.5) : 2.0, A0x = iR.x * 0.5 * S, x0 = A0x + iR.z, x1 = A0x + iR.w, id = iS.w / 255.0; vec2 seam = vec2(iR.y > 7.5 ? 1.0 : 0.0, iR.y > 3.5 && iR.y < 7.5 ? 1.0 : 0.0);
if (kd > 2.5) { float e = 0.5 * S; if (iR.z < 0.0) x0 = A0x - e; else x1 = A0x + e; seam = vec2(1.0); }
bool hero = abs(iS.x) < 2.0 && abs(iS.y) < 2.0;
if (uH.x > 0.0 && hero) { float a9 = uH.y - uH.x, b9 = uH.y + uH.x; if (!(x0 < a9 && x1 > b9) && x0 < b9 && x1 > a9) { if (x0 < a9) x1 = a9; else if (x1 > b9) x0 = b9; else x1 = x0; } }     // (the measured thread takes its place there: a piece that ends within the gap gives way too, the arm's thread is of two)
if (x1 - x0 < 6.0 || iS.y < -uW.y - 14.0 * fract(iS.w * 0.37)) on = 0.0; if (kd > 2.5 && uW.z < 0.5) on = 0.0;
float along = mix(x0, x1, p.x), X9 = along - A0x, wv = kd < 1.5 && !hero ? uW.x * sway(along, id) * (kd < 0.5 ? 4.6 : 4.3) : 0.0;
vR = vec4(X9, p.y, r, kd); vI = vec4(iS.z, id, iS.y, along); vPool = iS.x; if (uH.x > 0.0 && hero && x0 < uH.y && x1 > uH.y) { float j9 = floor(p.x * 5.0 + 0.5), g9 = uH.x; along = j9 < 0.5 ? x0 : j9 < 2.5 ? uH.y - g9 : j9 < 4.5 ? uH.y + g9 : x1; if (j9 > 1.5 && j9 < 3.5) vR.y = 0.0; X9 = along - A0x; vR.x = X9; vI.w = along; } vEnd = vec4(p.x > 0.5 ? 1.0 : -1.0, (p.x > 0.5 ? seam.y : seam.x) > 0.5 ? 0.0 : n.x, n.y, wv); vCap = vec2(0.0);
float fl = 110.0 * smoothstep(220.0, 560.0, abs(iS.x)), dp = clamp(min(iS.z, fl - iS.y), 0.0, 400.0), op = 0.15 + 0.85 * exp(-max(dp - 18.0, 0.0) / 60.0); if (kd > 0.5 && kd < 2.5) op = mix(op, 0.32 + 0.68 * exp(-dp / 150.0), 1.0 - smoothstep(-40.0, 10.0, abs(X9) - 0.5 * S + 800.0)); vBake = vec4(op, op * op, 0.0, 0.0);
vCol.rgb = kd < 0.5 ? ${C.thick} * (0.86 + 0.28 * id) : kd < 1.5 ? ${C.thin} * (0.88 + 0.24 * id) : kd < 2.5 ? (middle ? vec3(0.205, 0.058, 0.232) : ${C.disc}) : ${C.titin};
if (kd > 0.5 && kd < 1.5) vCol.rgb *= mix(0.32, 1.0, max(uG.x, smoothstep(-20.0, 60.0, abs(along) - 800.0)));     // (from further off, where thin ones run between the thick these have the light: so the dark band is dark and the pale one pale)
vTu = kd < 0.5 ? vec4(X9 / 171.6 + floor(id * 12.0) / 12.0, 0.125, 0.119, 1.0) : kd < 1.5 ? vec4((X9 - uB.z) / 145.08 + id * 11.3, 0.375, 0.119, 1.0) : vec4(0.0);
{ float e1 = vEnd.y == 0.0 && (p.x > 0.5 ? seam.y : seam.x) > 0.5 ? 23.0 : p.x > 0.5 ? 31.0 : 17.0; vec2 off = hero ? vec2(0.0) : 7.0 * (fract(vec2(iS.w * 0.1373, iS.w * 0.0719 + iS.x * 0.311) * e1) - 0.5); p = vec3(along, (iS.xy + off) * uB.y); }`,
    last: `vec3 ax = normalize(A[0]), te = normalize(eye - vP); vSide = normalize(cross(ax, te)); vFace = cross(vSide, ax); if (dot(vFace, te) < 0.0) vFace = -vFace; float k = length(A[0]), c = dot(ax, te) * vEnd.x, ac = min(abs(c), 0.9), r9 = max(vR.z, 0.85 * length(eye - vP) / (uPx * projectionMatrix[1][1] * k)), ext = r9 * ac / sqrt(1.0 - ac * ac);
if (vEnd.y > 0.0) { if (c > 0.0) { vCap = vec2(1.0, vEnd.z > 1.5 ? -vEnd.y : vEnd.y); vP += (ax * (vEnd.x * vCap.y * ext) + te * (0.5 * r9)) * k; } else if (vEnd.z < 1.5) vP += ax * (vEnd.x * vEnd.y * ext * k); } else if (vEnd.z > 0.5 && c > 0.0) vCap.x = 1.0;
vP += vSide * ((vR.y + vEnd.w / r9) * r9 * k); ` + FLESH.LOWED,
    fhead: 'uniform sampler2D uTile, uRope;\n' + HEAD_P + 'float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
    body: `
float kd = vR.w, r = vR.z, v = clamp(vR.y, -1.0, 1.0), x = vR.x, X = abs(x), op = vBake.x; vec3 ax = normalize(cross(vFace, vSide)), n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.n = n0;
float bare = kd < 0.5 ? 1.0 - smoothstep(72.0, 88.0, X) : 0.0; if (bare > 0.0) m.col = mix(m.col, ${C.mid}, 0.7 * bare); vec3 plain = m.col;
float air9 = 0.0; vec4 q9 = texture2D(uRope, vec2(vTu.x, vTu.y + vTu.z * v)); float some = vTu.w * (1.0 - bare) * (kd < 0.5 ? 1.0 - 0.5 * uG.x : 1.0); m.n = normalize(n0 + (ax * (q9.r - 0.5) + vSide * (q9.g - 0.5)) * (1.55 * some)); m.col *= mix(1.0, 2.0 * q9.b, some);
if (kd > 1.5 && kd < 2.5 && r > 8.0) { vec4 t9 = texture2D(uTile, vec2(x * 0.0052 + vI.y * 7.0, v * 0.10 + vI.y * 3.0)); m.n = normalize(n0 + (ax * (t9.a - 0.5) + vSide * (t9.b - 0.5)) * 2.2 * uG.x); m.col *= mix(1.0, 0.45 + 1.10 * t9.a, uG.x); }     // (the knots of the middle line: lumps of protein round the thread, not rings)
if (uH.z > 0.0) {     // (close by: every bead worked out)
  float px = fwidth(vR.x) + fwidth(vR.y) * r * 0.7, w = asin(v), id = vI.y * 71.0, gone = 0.0; vec3 c = plain, n9 = n0;
  if (kd < 0.5) {
    float g = 0.0; vec2 to = vec2(0.0); for (int k = -1; k <= 1; k++) { float R0 = floor(x / 14.3) + float(k), a0 = R0 * 0.349 + id, c1 = (w - a0) / 1.0472, j = floor(c1 + 0.5), h = h1(R0 * 3.7 + j * 17.3 + id); vec2 at = vec2((R0 + 0.5 + (h - 0.5) * 0.35) * 14.3, j * 1.0472 + a0), d = vec2((x - at.x) / 7.4, (w - at.y) * 11.0 / 5.2); float b = 1.0 - dot(d, d); if (b > g) { g = b; to = d; } }
    float knob = (1.0 - bare) * smoothstep(0.0, 0.35, g) * (1.0 - 0.55 * uG.x); n9 = normalize(n0 + (ax * to.x + vSide * to.y) * 0.75 * knob); c *= mix(1.0, 0.62 + 0.75 * g, (1.0 - bare) * (1.0 - 0.5 * uG.x)); float s = sin(x * 0.44 + w * 3.0 + id) * 0.5 + 0.5; c *= 1.0 - 0.28 * max(bare, uG.x) * s; n9 = normalize(n9 + ax * cos(x * 0.44 + w * 3.0 + id) * 0.25 * max(bare, uG.x));
    float fine = 1.0 - smoothstep(0.10, 0.40, px); if (fine > 0.0) { vec2 u = vec2(x, w * 11.0); float st = (w * 11.0 + x * 0.16) / 4.4 + id, bulge = fract(st) - 0.5; vec4 a = texture2D(uTile, u * 0.055 + id), b = texture2D(uTile, u * 0.055 + id + vec2(0.005, 0.0)), c2 = texture2D(uTile, u * 0.055 + id + vec2(0.0, 0.005)); n9 = normalize(n9 + fine * (vSide * bulge * 1.0 + (ax * (b.r - a.r) + vSide * (c2.r - a.r)) * 0.22)); c *= mix(1.0, (1.0 - 0.9 * bulge * bulge) * (1.05 - 0.12 * a.r), fine); }
  } else if (kd < 1.5) { float s = (x - uB.z) / 5.58, tw = s * 0.24166 + id, two = v - 0.42 * sin(tw), up = two > 0.0 ? 1.0 : -1.0; vec2 d = vec2((fract(s + (up > 0.0 ? 0.0 : 0.5)) - 0.5) * 2.0, (abs(two) - 0.45) * 2.1); float q = dot(d, d); n9 = normalize(n0 + 0.8 * (ax * d.x + vSide * d.y * up)); c *= 1.14 - 0.92 * smoothstep(0.30, 1.10, q); gone = smoothstep(0.92, 1.12, q) * (1.0 - smoothstep(0.08, 0.20, px)); }
  else n9 = normalize(n0 + ax * sin(x * 0.35 + id) * 0.4 + vSide * sin(x * 0.21 + id * 3.0) * 0.4);
  m.n = normalize(mix(m.n, n9, uH.z)); m.col = mix(m.col, c, uH.z); if (gone > 0.0) { m.col *= 1.0 - gone; m.open *= 1.0 - gone; m.coat *= 1.0 - gone; air9 = gone; }     // (nearer still: what lies between two beads is air)
}
if (kd < 0.5) m.col *= 1.0 - 0.60 * exp2(-x * x / 900.0);
if (vCap.x > 0.5) { m.n = normalize(ax * sign(dot(ax, V)) + n0 * 0.35 * abs(vCap.y)); float g9 = texture2D(uTile, vec2(v, vCap.y) * 0.21 + vI.y * 71.0).b; m.col = plain * (0.95 + 0.5 * (g9 - 0.5)); m.open = op * 0.95; }
m.open *= 0.50 + 0.50 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0); if (uG.w > 0.0) { float pl = pool(vec3(vI.w, vPool, vI.z)); m.col *= pl; m.open *= mix(0.6, 1.0, pl); air9 = max(air9, 1.0 - pl); } { float a9 = 1.0 - air9; m.open *= a9; m.sun *= a9; m.coat *= a9; m.rough = mix(m.rough, 1.0, air9); m.thin *= a9; } m.emi += vBk * (${o.low ? '0.97' : '0.85'} * air9);     // (gone means gone: no light of its own is left on it, or it stands before the dusk as a paler strip)
` });
  const rods = gRs.map(rodsOf);
  // ---- the motors: every crown of a thick thread (14.3 nm apart, each turned on by 20 degrees) has six heads; drawn are those that look towards you or to the side. Each stands on its neck, which comes out of its thread
  // nearer to the M line, and has a thin thread it can reach (or none, where that is broken off): `moA`, `moB` of the model
  // (from afar a head is a flat shape with its round lobes read from a picture; close by it is cut and worked out in every pixel: the second material. They change over where a head is as large as a letter)
  const moA = U9.moA, moB = U9.moB, out = FLESH.lobes.edge(7), gF = (() => { const P = [0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], I = [0, 2, 1, 1, 2, 3]; out.forEach(([x, y], i) => { P.push(x, y, 1); if (i > 1) I.push(4, 3 + i, 4 + i); }); return inst(P, I, { iP: moA, iQ0: moB }); })();
  const gB = inst([0, -1, 0, 0, 1, 0, .34, -1, 0, .34, 1, 0, .68, -1, 0, .68, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 1], [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7, 8, 10, 9, 9, 10, 11], { iP: moA, iQ0: moB });
  const HEADS = { rough: .60, wrap: .40, side: THREE.DoubleSide, uniforms: { uB, uG, uH, uW, uPress, uTile, uRope }, head: '#ifdef attribute\nattribute vec4 iP, iQ0; vec3 hAx; float hR, hS;\n#endif\n' + FLESH.LOW + HEAD + HEAD_P, fhead: 'uniform sampler2D uTile, uRope;\n',
    move: `vec4 iQ = vec4(iQ0.xy / 255.0, exp(-max(iQ0.z - 16.0, 0.0) / 46.0), iQ0.w); float far9 = iP.x < -${(o.rest / 2).toFixed(1)} ? ${o.rest.toFixed(1)} - uB.x : 0.0, aw = iP.w * 0.0174533, sg = iP.x < 0.0 ? 1.0 : -1.0, grow = smoothstep(iQ.y * 0.5, iQ.y * 0.5 + 0.5, uG.x), ph = fract(uG.z * (0.6 + 0.5 * iQ.x) + iQ.y * 7.0), ever = 1.0 - step(0.24, fract(iQ.y * 5.3 + iQ.x)), hold = iQ.w * max(ever, smoothstep(iQ.x * 0.75, iQ.x * 0.75 + 0.25, uG.y)), stroke = hold * mix(smoothstep(0.15, 1.0, uG.y), iQ.y, ever);     // (one in four holds at any moment)
vec3 e = vec3(0.0, cos(aw), sin(aw)), wob = vec3(sin(uT * 2.1 + iQ.x * 40.0), sin(uT * 1.7 + iQ.y * 50.0), sin(uT * 2.6 + iQ.x * 70.0)); float a2 = aw + (iQ.x - 0.5) * 1.5 + 0.12 * wob.x; vec3 ef = vec3(0.0, cos(a2), sin(a2));
vec3 P0 = vec3(iP.x, iP.yz) + e * 4.0, Cf = vec3(iP.x - sg * (13.0 + 9.0 * iQ.y), iP.yz) + ef * (16.0 + 3.5 * iQ.x) + wob * 0.8, Ch = vec3(iP.x - sg * (17.0 - 6.0 * stroke), iP.yz) + e * 18.2, Cc = mix(Cf, Ch, hold);
vec3 xf = normalize(vec3(-sg * (0.9 - iQ.y), ef.yz * (0.5 + iQ.x))), xh = normalize(vec3(-sg * (0.75 - 0.9 * stroke), e.yz)); hAx = normalize(mix(xf, xh, hold));
vec3 P2 = Cc - hAx * 7.2, P1 = P0 + vec3(-sg * 3.0, 0.0, 0.0) + mix(ef, e, hold) * 3.5; float s = p.x; vec3 bez, tan_;
if (p.z < 0.5) { bez = mix(mix(P0, P1, s), mix(P1, P2, s), s); tan_ = normalize(mix(P1 - P0, P2 - P1, s) + 1e-3); hAx = tan_; hR = mix(2.2, 1.35, smoothstep(0.0, 0.5, s)); hS = 0.0; }
else { bez = Cc; hR = 4.7; hS = s; }
if (uH.x > 0.0 && abs(iP.z) < 2.0 && abs(iP.y + 26.0) < 2.0 && cos(aw) > 0.4 && abs(iP.x - uH.y - 14.0) < 30.0) on = 0.0; if (uG.w > 0.0) grow *= 1.0 - uG.w * (1.0 - smoothstep(26.0, 46.0, length((vec3(iP.x, iP.yz) + e * 18.0 - vec3(uH.y, -12.0, 3.0)) * vec3(1.0, 1.0, 0.8))));     // (the one we watch has the place to itself)
if (grow < 0.02 || iP.z < -uW.y || iQ0.z > uW.y * 0.72) on = 0.0; vPool = pool(vec3(Cc.x, Cc.yz));
vR = vec4(p.z < 0.5 ? s : p.x, p.y, iQ.x, p.z); vI = vec4(iQ.xy, hR, iQ.z); p = mix(P0, bez, grow); hR *= grow; p = vec3(p.x + far9, p.yz * uB.y); vBake = vec4(mix(iQ.z, 1.0, 0.25), iQ.z, 0.6, 0.0);`,
    last: `vec3 ax = normalize(A[0] * hAx.x + A[1] * hAx.y + A[2] * hAx.z), te = normalize(eye - vP); vec3 sd = cross(ax, te); float sl = length(sd); vSide = sl > 1e-3 ? sd / sl : normalize(cross(vec3(0.0, 1.0, 0.0), te)); vFace = te; float k = length(A[0]); if (vR.w < 0.5) { vFace = normalize(cross(vSide, ax)); if (dot(vFace, te) < 0.0) vFace = -vFace; vP += vSide * (vR.y * hR * k); } else { vec3 al = cross(te, vSide); if (dot(al, ax) < 0.0) al = -al; vP += (al * (hS * mix(hR, hR * 1.62, sl)) + vSide * (vR.y * hR * 1.08) + te * 4.0) * k; } ` + FLESH.LOWED, };
  const heads = FX.solid(set, Object.assign({ geo: gB, near: 1,
    body: `
vec3 col = vI.x < 0.4 ? ${C.head[0]} : vI.x < 0.75 ? ${C.head[1]} : ${C.head[2]}; col *= 0.78 + 0.44 * vI.y;
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); vec3 ax = normalize(cross(vFace, vSide)); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); float tw = vR.x * 16.0 + vI.x * 9.0; m.n = normalize(m.n + ax * cos(tw + v * 1.4) * 0.35); m.col = col * mix(0.50, 0.95, vR.x) * (0.88 + 0.16 * sin(tw + v * 1.4)); }
else {
  vec3 al = normalize(cross(vFace, vSide)); vec2 q = vR.xy; float px = fwidth(q.x) + fwidth(q.y), g = -9.0, sh = 1.0; vec3 nn = vFace; q += 0.035 * vec2(sin(q.y * 9.0 + vI.x * 30.0), sin(q.x * 11.0 + vI.y * 30.0));
  vec3 B[4]; B[0] = vec3(0.10, 0.10, 0.62); B[1] = vec3(0.52, -0.28, 0.42); B[2] = vec3(0.34, 0.46, 0.40); B[3] = vec3(-0.55, -0.12, 0.38); float sm = 0.0; vec2 to = vec2(0.0); float hh = 0.0;
  int most = vI.w < 0.45 ? 2 : 4; for (int i = 0; i < most; i++) { vec2 d = (q - B[i].xy) * vec2(1.0, 0.82); float r = B[i].z * (0.94 + 0.12 * fract(vI.y * 13.0 + float(i) * 0.37)), b = 1.0 - dot(d, d) / (r * r); g = max(g, b); float w = b > 0.0 ? r * sqrt(b) : 0.0; float ww = w * w * w; to += ww * d / r; hh += ww * sqrt(max(b, 0.0)); sm += ww; }
  fxCov *= clamp(g / max(fwidth(g), 1e-4) + 0.5, 0.0, 1.0); if (sm > 0.0) { to /= sm; hh /= sm; }
  float fine = 1.0 - smoothstep(0.05, 0.16, px); vec2 b1 = vec2(sin(q.x * 13.0 + 3.0 * sin(q.y * 7.0 + vI.x * 20.0)), sin(q.y * 14.0 + 3.0 * sin(q.x * 8.0 + vI.y * 20.0))); to += b1 * 0.13 * fine; m.n = normalize((al * to.x - vSide * -to.y) + vFace * max(hh, 0.18));
  float atom = 1.0 - smoothstep(0.012, 0.05, px); if (atom > 0.0) { vec2 u = vR.xy * vec2(1.6, 1.0) * 0.62 + vI.xy * 7.0; vec4 a = texture2D(uTile, u), b = texture2D(uTile, u + vec2(0.006, 0.0)), c = texture2D(uTile, u + vec2(0.0, 0.006)); m.n = normalize(m.n + atom * 0.16 * (al * (b.r - a.r) + vSide * (c.r - a.r))); col *= mix(1.0, 1.03 - 0.10 * a.r, atom); }
  m.col = mix(col, col * vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, q.x) * 0.6) * (0.86 + 0.20 * hh + 0.05 * fine * (b1.x + b1.y)); m.open *= 0.45 + 0.55 * hh;
}
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0); float pl = vPool; m.col *= pl; m.open *= mix(0.6, 1.0, pl); m.emi += vBk * (1.0 - pl) * ${o.low ? '0.97' : '0.8'};
` }, HEADS)), flats = FX.solid(set, Object.assign({ geo: gF, body: `
m.col = (vI.x < 0.4 ? ${C.head[0]} : vI.x < 0.75 ? ${C.head[1]} : ${C.head[2]}) * (0.78 + 0.44 * vI.y);
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.col *= mix(0.50, 0.95, vR.x); }
else { vec4 q = texture2D(uRope, vec2(vI.y > 0.5 ? 0.75 : 0.25, 0.75) + vR.xy * 0.244); m.n = normalize(cross(vFace, vSide) * (2.0 * q.r - 1.0) + vSide * (2.0 * q.g - 1.0) + vFace * max(q.b, 0.18)); m.col *= mix(vec3(1.0), vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, vR.x) * 0.6) * (1.25 * q.a); m.open *= 0.45 + 0.55 * q.b; }
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0);
` }, HEADS));
  const R1 = gRs.map((g, i) => new THREE.Mesh(g, rods[i])), B1 = new THREE.Mesh(gB, heads), F1 = new THREE.Mesh(gF, flats); for (const e of [...R1, F1, B1]) { e.frustumCulled = false; e.renderOrder = -2; } L.g.add(F1, B1, ...R1);     // (before all else, and the motors first: what they hide need not be worked out)
  set.update = (S, t) => {
    if (!L.put(S)) return; L.g.visible = !S.aside; if (S.aside) return; set.mood = FLESH.air(o.mood); const lw = L.lw, b = o.beat(t, lw), nm = L.w * 1e9, sm = FLESH.smooth;     // (nm: nanometres a view unit)
    uB.value.set(o.sar * b[0], 1, o.glide(t) % 145.08, sm((-5.75 - lw) / .75)); uW.value.set(.35 * (1 - sm((-6.45 - lw) / .35)), lw > -6.3 ? 1e4 : 60 + 60 * (1 - sm((-6.3 - lw) / .35)), lw < -6.2 ? 1 : 0, t); uPress.value.set(1, 1, 2.9, 5.0); uG.value.set(sm((-6.17 - lw) / .36), o.act(t), t, sm((-6.92 - lw) / .42)); uH.value.set(lw < -6.6 ? 96 : 0, F, sm((-6.55 - lw) / .2), 0);
    const nR = upTo(far, Math.max(5.2 * nm, 260)); gRs[0].instanceCount = Math.min(nR, n1); gRs[1].instanceCount = Math.max(0, nR - n1); R1[1].visible = nR > n1; F1.visible = lw < -6.19 && lw > -6.72; B1.visible = lw <= -6.72; gB.instanceCount = gF.instanceCount = upTo(farB, Math.max((o.low && lw > -6.72 ? 3.3 : 3.6) * nm, 210)); fx.gain(1.25, 1.0, .8).fog(3.75, .42);
  };
  return set;
};
