// The threads of a rod of muscle, for both ways (ht_rods.js, mu_rods.js say what they show). A maker, not a set.
// o: model (whose `rods` array), at (um: the fall's end from the M line), beat(t, lw) -> [length, thickness] of a sarcomere against 2 um, glide(t) nm the thin threads have been drawn along, act(t) 0 to 1 how many motors hold, mood
FLESH.rods = function (K, name, o) {
  const { THREE } = K, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), file = FLESH.file(o.model), arr = k => file.arr(k), val = v => ({ value: v }), F = o.at * 1000;     // (F: the fall's end, nm from the M line)
  set.mood = o.mood; const far = arr('thD'), farB = arr('moD'), n = far.length, upTo = (a, v) => { let i = 0, j = a.length; while (i < j) { const m = i + j >> 1; if (a[m] < v) i = m + 1; else j = m; } return i; };
  const inst = (P, I, at) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); for (const k in at) g.setAttribute(k, new THREE.InstancedBufferAttribute(at[k], 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); return g; };
  const c3 = h => `vec3(${FX.lin(h).map(x => x.toFixed(4)).join(', ')})`, uB = val(new THREE.Vector4()), uG = val(new THREE.Vector4()), uH = val(new THREE.Vector4()), uW = val(new THREE.Vector4()), uPress = val(new THREE.Vector4()), uTile = val(FLESH.tile());
  // uB: length of a sarcomere (nm), thickness, the thin threads' glide, how far the colours have gone from the painted rod's to their own. uG: motors: how far they have grown, how many hold, time, -. uH: half the gap round the fall (nm), F
  const HEAD = `uniform vec4 uB, uG, uH; varying vec4 vR, vI; varying float vWave; varying vec3 vSide, vFace; varying vec2 vCap; varying float vPool;
// uW: how much the threads wave, how deep (nm) one still draws, how far down the light goes, time
uniform vec4 uW; float stray(float y) { return 75.0 * sin(y * 0.0105) + 45.0 * sin(y * 0.027); }
float sway(float x, float id) { return 0.62 * sin(x * 0.0173 + id * 6.3 + uW.w * 0.5) + 0.38 * sin(x * 0.0391 + id * 17.0 - uW.w * 0.8); }
float pool(vec3 q) { vec3 d = (q - vec3(uH.y + 4.0, -14.0, 3.0)) * vec3(0.6, 1.0, 1.0); return mix(1.0, 0.13 + 0.87 * exp2(-dot(d, d) / 260.0), uG.w); }
`, C = { thin: '#6c86ab', thick: '#7a3427', bare: '#8e4030', head: ['#a9573f', '#b86d50', '#96493c'], titin: '#7c5a40', knot: '#5a4450' };
  const gR = inst([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3], { iR: arr('thA'), iS: arr('thB') }), rods = FX.solid(set, { geo: gR, near: 1, rough: .62, wrap: .30, side: THREE.DoubleSide, uniforms: { uB, uG, uH, uW, uPress, uTile }, head: '#ifdef attribute\nattribute vec4 iR, iS; vec3 vEnd;\n#endif\n' + FLESH.LOW + HEAD,
    move: `float kd = mod(iR.y, 4.0), S = uB.x, r = kd < 0.5 ? 11.0 : kd < 1.5 ? 4.1 : kd < 2.5 ? 6.5 : 2.0, A0x = iR.x * 0.5 * S, x0 = A0x + iR.z, x1 = A0x + iR.w; vec2 seam = vec2(iR.y > 7.5 ? 1.0 : 0.0, iR.y > 3.5 && iR.y < 7.5 ? 1.0 : 0.0);
if (kd > 2.5) { float e = 0.5 * S; if (iR.z < 0.0) x0 = A0x - e; else x1 = A0x + e; seam = vec2(1.0); }
if (uH.x > 0.0 && abs(iS.y) < 2.0 && abs(iS.x) < 2.0) { float gap = uH.x; if (seam.y > 0.5) x1 = min(x1, uH.y - gap); else if (seam.x > 0.5) x0 = max(x0, uH.y + gap); if (x1 - x0 < 2.0) on = 0.0; }
if (iS.y < -uW.y - 14.0 * fract(iS.w * 0.37)) on = 0.0; float hero = abs(iS.x) < 2.0 && abs(iS.y) < 2.0 ? 0.0 : 1.0, wv = kd < 2.5 ? uW.x * hero * (kd < 0.5 ? 0.42 : 1.05) : 0.0; vWave = wv;
float along = mix(x0, x1, p.x), dd = 1.0 / max(x1 - x0, 1.0); vR = vec4(along - A0x, p.y, r, kd); vI = vec4(iS.z, iS.w / 255.0, iS.y, along); vCap = seam; vEnd = vec3(p.x, x1 - x0, r); vPool = iS.x; { float e1 = p.x > 0.5 ? 31.0 : 17.0; vec2 off = abs(iS.x) < 2.0 && abs(iS.y) < 2.0 ? vec2(0.0) : 7.0 * (fract(vec2(iS.w * 0.1373, iS.w * 0.0719 + iS.x * 0.311) * e1) - 0.5); p = vec3(along, (iS.xy + off) * uB.y); }`,
    last: `vec3 ax = normalize(A[0]), te = normalize(eye - vP); vSide = normalize(cross(ax, te)); vFace = cross(vSide, ax); if (dot(vFace, te) < 0.0) vFace = -vFace; float k = length(A[0]), c = dot(ax, te), r9 = vEnd.z, t9 = c > 0.0 ? (vEnd.x - 1.0) * vEnd.y : -vEnd.x * vEnd.y; if ((c > 0.0 ? vCap.y : vCap.x) > 0.5) c = 0.0; float ac = min(abs(c), 0.9);
if (ac > 0.03 && (c > 0.0 ? vEnd.x > 0.5 : vEnd.x < 0.5)) { float ext = r9 * ac / sqrt(1.0 - ac * ac) * 1.08; vP += ax * (sign(c) * ext * k); t9 += ext; } vCap = vec2(t9, c); vR.y *= 1.0 + vWave; vP += vSide * (vR.y * r9 * k); ` + FLESH.LOWED,
    fhead: 'uniform sampler2D uTile;\nfloat h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
    body: `
float kd = vR.w, r = vR.z, y9 = vR.y + vWave * sway(vI.w, vI.y);
if (kd > 0.5 && kd < 1.5) { float pinch = 1.0 - uW.x * 0.26 * (0.5 + 0.5 * cos(2.0 * ((vR.x - uB.z) * 0.0433 + vI.y * 71.0))); y9 /= pinch; }     // (a thin thread is two strings round each other: seen as thick and slender by turns, every 36 nm)
if (vWave > 0.0) { float a9 = fwidth(y9); fxCov *= clamp((1.0 - abs(y9)) / max(a9, 1e-4) + 0.5, 0.0, 1.0); }
float v = clamp(y9, -1.0, 1.0), px = fwidth(vR.x) + fwidth(vR.y) * r * 0.7, x = vR.x, w = asin(v), id = vI.y * 71.0, fl = 950.0 * max(abs(vI.w - uH.y + 40.0 + stray(vPool)) - 370.0, 0.0), dp = clamp(min(vI.x, fl - vI.z), 0.0, 400.0), op = 0.15 + 0.85 * exp(-max(dp - 18.0, 0.0) / 60.0); if (kd > 0.5 && kd < 2.5) op = mix(op, 0.32 + 0.68 * exp(-dp / 150.0), 1.0 - smoothstep(-40.0, 10.0, abs(vR.x) - 0.5 * uB.x + 800.0)); vec3 ax = normalize(cross(vFace, vSide)), n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); m.n = n0; float X = abs(x), own = uB.w; m.open = op; m.sun = op * op;
{ float q = length(vec2(vI.w - uH.y, vPool * 1.4)); fxCov *= smoothstep(0.0, 0.16, uH.w * (0.62 + 0.76 * fract(vI.y * 7.31)) / max(q, 1.0) - 1.0); }
float ac = min(abs(vCap.y), 0.9), cap = 0.0, ee = 9.0; if (ac > 0.03) { float s = vCap.x * sqrt(1.0 - ac * ac) / (r * ac); ee = s * s + v * v; cap = clamp((1.0 - ee) / max(fwidth(ee), 1e-4) + 0.5, 0.0, 1.0); if (vCap.x > 0.0) fxCov *= cap; }
{ float s9 = 0.5 + 0.5 * cos((vR.x - uB.z) * 0.0866 + vI.y * 142.0); if (kd > 0.5 && kd < 1.5) op *= mix(1.0, 0.70 + 0.42 * s9, uW.x); }
if (kd < 0.5) {
  float bare = 1.0 - smoothstep(72.0, 88.0, X), near = 1.0 - smoothstep(2.0, 6.0, px); vec3 c = mix(vec3(0.300, 0.052, 0.040), ${c3(C.thick)}, own); c = mix(c, mix(c * 1.2, ${c3(C.bare)}, own), bare); m.col = c * (0.86 + 0.28 * vI.y);
  if (near > 0.0) { float g = 0.0; vec2 to = vec2(0.0); for (int k = -1; k <= 1; k++) { float R0 = floor(x / 14.3) + float(k), a0 = R0 * 0.349 + id, c1 = (w - a0) / 1.0472, j = floor(c1 + 0.5), h = h1(R0 * 3.7 + j * 17.3 + id); vec2 at = vec2((R0 + 0.5 + (h - 0.5) * 0.35) * 14.3, j * 1.0472 + a0), d = vec2((x - at.x) / 7.4, (w - at.y) * 11.0 / 5.2); float b = 1.0 - dot(d, d); if (b > g) { g = b; to = d; } }
    float knob = near * (1.0 - bare) * smoothstep(0.0, 0.35, g) * (1.0 - 0.55 * uG.x); m.n = normalize(n0 + (ax * to.x + vSide * to.y) * 0.75 * knob); m.col *= mix(1.0, 0.62 + 0.75 * g, near * (1.0 - bare) * (1.0 - 0.5 * uG.x)); float s = sin(x * 0.44 + w * 3.0 + id) * 0.5 + 0.5; m.col *= 1.0 - 0.28 * near * max(bare, uG.x) * s; m.n = normalize(m.n + ax * cos(x * 0.44 + w * 3.0 + id) * 0.25 * near * max(bare, uG.x)); }
  float fine = 1.0 - smoothstep(0.10, 0.40, px); if (fine > 0.0) { vec2 u = vec2(x, w * 11.0); float st = (w * 11.0 + x * 0.16) / 4.4 + id, bulge = fract(st) - 0.5; vec4 a = texture2D(uTile, u * 0.055 + id), b = texture2D(uTile, u * 0.055 + id + vec2(0.005, 0.0)), c2 = texture2D(uTile, u * 0.055 + id + vec2(0.0, 0.005)); m.n = normalize(m.n + fine * (vSide * bulge * 1.0 + (ax * (b.r - a.r) + vSide * (c2.r - a.r)) * 0.8)); m.col *= mix(1.0, (1.0 - 1.1 * bulge * bulge) * (1.12 - 0.35 * a.r), fine); }
  m.col = mix(m.col, m.col * 0.45, 0.6 * exp2(-x * x / 500.0));
} else if (kd < 1.5) {
  float near = 1.0 - smoothstep(1.1, 2.3, px); m.col = mix(vec3(0.350, 0.235, 0.255), ${c3(C.thin)}, own) * (0.88 + 0.24 * vI.y);
  if (near > 0.0) { float s = (x - uB.z) / 5.58, tw = s * 0.24166 + id, two = v - 0.42 * sin(tw), up = two > 0.0 ? 1.0 : -1.0; vec2 d = vec2((fract(s + (up > 0.0 ? 0.0 : 0.5)) - 0.5) * 2.0, (abs(two) - 0.45) * 2.1); float q = dot(d, d); m.n = normalize(n0 + near * 0.8 * (ax * d.x + vSide * d.y * up)); m.col *= mix(1.0, 1.12 - 0.62 * smoothstep(0.35, 1.25, q), near); }
} else if (kd < 2.5) { m.col = mix(vec3(0.070, 0.012, 0.020), ${c3(C.knot)}, own); m.n = normalize(n0 + ax * sin(x * 0.35 + id) * 0.4 + vSide * sin(x * 0.21 + id * 3.0) * 0.4); }
else { m.col = mix(vec3(0.300, 0.140, 0.120), ${c3(C.titin)}, own); m.n = normalize(n0 + ax * sin(x * 1.3) * 0.35); }
if (cap > 0.0) { m.n = normalize(mix(m.n, ax * sign(vCap.y), cap)); float g9 = texture2D(uTile, vec2(v, vCap.x / r) * 0.21 + id).b; m.col = mix(m.col, m.col * (0.95 + 0.5 * (g9 - 0.5)), cap); m.open = mix(m.open, op * 0.95, cap); }
m.open *= 0.50 + 0.50 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0); float pl = pool(vec3(vI.w, vPool, vI.z)); m.col *= pl; m.open *= mix(0.6, 1.0, pl); m.emi += vBk * (1.0 - pl) * 0.8;
` });
  // ---- the motors: every crown of a thick thread (14.3 nm apart, each turned on by 20 degrees) has six heads; drawn are those that look towards you or to the side. Each stands on its neck, which comes out of its thread
  // nearer to the M line, and has a thin thread it can reach (or none, where that is broken off): `moA`, `moB` of the model
  const gB = inst([0, -1, 0, 0, 1, 0, .34, -1, 0, .34, 1, 0, .68, -1, 0, .68, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 1], [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7, 8, 10, 9, 9, 10, 11], { iP: arr('moA'), iQ0: arr('moB') });
  const heads = FX.solid(set, { geo: gB, near: 1, rough: .60, wrap: .40, side: THREE.DoubleSide, uniforms: { uB, uG, uH, uW, uPress, uTile }, head: '#ifdef attribute\nattribute vec4 iP, iQ0; vec3 hAx; float hR, hS;\n#endif\n' + FLESH.LOW + HEAD, fhead: 'uniform sampler2D uTile;\n',
    move: `vec4 iQ = vec4(iQ0.xy / 255.0, exp(-max(iQ0.z - 16.0, 0.0) / 46.0), iQ0.w); float far9 = iP.x < -1100.0 ? 2200.0 - uB.x : 0.0, aw = iP.w * 0.0174533, sg = iP.x < 0.0 ? 1.0 : -1.0, grow = smoothstep(iQ.y * 0.5, iQ.y * 0.5 + 0.5, uG.x), ph = fract(uG.z * (0.6 + 0.5 * iQ.x) + iQ.y * 7.0), hold = iQ.w * smoothstep(iQ.x * 0.75, iQ.x * 0.75 + 0.25, uG.y), stroke = hold * smoothstep(0.15, 1.0, uG.y);
vec3 e = vec3(0.0, cos(aw), sin(aw)), wob = vec3(sin(uT * 2.1 + iQ.x * 40.0), sin(uT * 1.7 + iQ.y * 50.0), sin(uT * 2.6 + iQ.x * 70.0)); float a2 = aw + (iQ.x - 0.5) * 1.5 + 0.12 * wob.x; vec3 ef = vec3(0.0, cos(a2), sin(a2));
vec3 P0 = vec3(iP.x, iP.yz) + e * 4.0, Cf = vec3(iP.x - sg * (13.0 + 9.0 * iQ.y), iP.yz) + ef * (16.0 + 3.5 * iQ.x) + wob * 0.8, Ch = vec3(iP.x - sg * (17.0 - 6.0 * stroke), iP.yz) + e * 18.2, Cc = mix(Cf, Ch, hold);
vec3 xf = normalize(vec3(-sg * (0.9 - iQ.y), ef.yz * (0.5 + iQ.x))), xh = normalize(vec3(-sg * (0.75 - 0.9 * stroke), e.yz)); hAx = normalize(mix(xf, xh, hold));
vec3 P2 = Cc - hAx * 7.2, P1 = P0 + vec3(-sg * 3.0, 0.0, 0.0) + mix(ef, e, hold) * 3.5; float s = p.x; vec3 bez, tan_;
if (p.z < 0.5) { bez = mix(mix(P0, P1, s), mix(P1, P2, s), s); tan_ = normalize(mix(P1 - P0, P2 - P1, s) + 1e-3); hAx = tan_; hR = mix(2.6, 1.55, smoothstep(0.0, 0.5, s)); hS = 0.0; }
else { bez = Cc; hR = 6.2; hS = s; }
if (uH.x > 0.0 && abs(iP.z) < 2.0 && abs(iP.y + 26.0) < 2.0 && cos(aw) > 0.4 && abs(iP.x - uH.y - 14.0) < 30.0) on = 0.0; if (grow < 0.02 || iP.z < -uW.y || iQ0.z > uW.y * 0.72) on = 0.0; vWave = 0.0; vPool = pool(vec3(Cc.x, Cc.yz));
vR = vec4(p.z < 0.5 ? s : p.x, p.y, iQ.x, p.z); vI = vec4(iQ.xy, hR, iQ.z); p = mix(P0, bez, grow); hR *= grow; p = vec3(p.x + far9, p.yz * uB.y); vBake = vec4(mix(iQ.z, 1.0, 0.25), iQ.z, 0.6, 0.0);`,
    last: `vec3 ax = normalize(A[0] * hAx.x + A[1] * hAx.y + A[2] * hAx.z), te = normalize(eye - vP); vec3 sd = cross(ax, te); float sl = length(sd); vSide = sl > 1e-3 ? sd / sl : normalize(cross(vec3(0.0, 1.0, 0.0), te)); vFace = te; float k = length(A[0]); if (vR.w < 0.5) { vFace = normalize(cross(vSide, ax)); if (dot(vFace, te) < 0.0) vFace = -vFace; vP += vSide * (vR.y * hR * k); } else { vec3 al = cross(te, vSide); if (dot(al, ax) < 0.0) al = -al; vP += (al * (hS * mix(hR, hR * 1.62, sl)) + vSide * (vR.y * hR * 1.08) + te * 4.0) * k; } ` + FLESH.LOWED,
    body: `
vec3 col = vI.x < 0.4 ? ${c3(C.head[0])} : vI.x < 0.75 ? ${c3(C.head[1])} : ${c3(C.head[2])}; col *= 0.78 + 0.44 * vI.y;
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); vec3 ax = normalize(cross(vFace, vSide)); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); float tw = vR.x * 16.0 + vI.x * 9.0; m.n = normalize(m.n + ax * cos(tw + v * 1.4) * 0.35); m.col = col * mix(0.50, 0.95, vR.x) * (0.88 + 0.16 * sin(tw + v * 1.4)); }
else {
  vec3 al = normalize(cross(vFace, vSide)); vec2 q = vR.xy; float px = fwidth(q.x) + fwidth(q.y), g = -9.0, sh = 1.0; vec3 nn = vFace; q += 0.035 * vec2(sin(q.y * 9.0 + vI.x * 30.0), sin(q.x * 11.0 + vI.y * 30.0));
  vec3 B[4]; B[0] = vec3(0.10, 0.10, 0.62); B[1] = vec3(0.52, -0.28, 0.42); B[2] = vec3(0.34, 0.46, 0.40); B[3] = vec3(-0.55, -0.12, 0.38); float sm = 0.0; vec2 to = vec2(0.0); float hh = 0.0;
  int most = vI.w < 0.45 ? 2 : 4; for (int i = 0; i < most; i++) { vec2 d = (q - B[i].xy) * vec2(1.0, 0.82); float r = B[i].z * (0.94 + 0.12 * fract(vI.y * 13.0 + float(i) * 0.37)), b = 1.0 - dot(d, d) / (r * r); g = max(g, b); float w = b > 0.0 ? r * sqrt(b) : 0.0; float ww = w * w * w; to += ww * d / r; hh += ww * sqrt(max(b, 0.0)); sm += ww; }
  fxCov *= clamp(g / max(fwidth(g), 1e-4) + 0.5, 0.0, 1.0); if (sm > 0.0) { to /= sm; hh /= sm; }
  float fine = 1.0 - smoothstep(0.05, 0.16, px); vec2 b1 = vec2(sin(q.x * 13.0 + 3.0 * sin(q.y * 7.0 + vI.x * 20.0)), sin(q.y * 14.0 + 3.0 * sin(q.x * 8.0 + vI.y * 20.0))); to += b1 * 0.13 * fine; m.n = normalize((al * to.x - vSide * -to.y) + vFace * max(hh, 0.18));
  float atom = 1.0 - smoothstep(0.012, 0.05, px); if (atom > 0.0) { vec2 u = vR.xy * vec2(1.6, 1.0) * 0.62 + vI.xy * 7.0; vec4 a = texture2D(uTile, u), b = texture2D(uTile, u + vec2(0.006, 0.0)), c = texture2D(uTile, u + vec2(0.0, 0.006)); m.n = normalize(m.n + atom * 0.55 * (al * (b.r - a.r) + vSide * (c.r - a.r))); col *= mix(1.0, 1.08 - 0.28 * a.r, atom); }
  m.col = mix(col, col * vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, q.x) * 0.6) * (0.86 + 0.20 * hh + 0.05 * fine * (b1.x + b1.y)); m.open *= 0.45 + 0.55 * hh;
}
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0); float pl = vPool; m.col *= pl; m.open *= mix(0.6, 1.0, pl); m.emi += vBk * (1.0 - pl) * 0.8;
` });
  const A1 = new THREE.Mesh(gR, rods), B1 = new THREE.Mesh(gB, heads); A1.frustumCulled = B1.frustumCulled = false; A1.renderOrder = B1.renderOrder = -2; L.g.add(B1, A1);     // (before all else: what they hide need not be worked out)
  B1.position.set(0, 0, 0);
  set.update = (S, t) => {
    if (!L.put(S)) return; const lw = L.lw, b = o.beat(t, lw), nm = L.w * 1e9, sm = FLESH.smooth;     // (nm: nanometres a view unit)
    const R = 420 * Math.pow(10, (-5.5 - lw) * 1.3); uB.value.set(2000 * b[0], 1, o.glide(t) % 145.08, sm((-5.75 - lw) / .75)); uW.value.set(sm((-5.3 - lw) / .3) * (1 - sm((-6.45 - lw) / .35)), lw > -6.3 ? 1e4 : 60 + 60 * (1 - sm((-6.3 - lw) / .35)), 0, t); uPress.value.set(1, 1, 2.6, 4.2); uG.value.set(sm((-5.95 - lw) / .45), o.act(t), t, sm((-7.12 - lw) / .5)); uH.value.set(134 * sm((-7.0 - lw) / .1), F, 0, Math.min(R, 1e6));
    gR.instanceCount = upTo(far, Math.max(Math.min(5.2 * nm, 1.4 * R), 260)); B1.visible = lw < -5.95; gB.instanceCount = upTo(farB, Math.max(3.6 * nm, 210)); fx.gain(1.25, 1.0, .8).fog(3.75, .42);
  };
  return set;
};
