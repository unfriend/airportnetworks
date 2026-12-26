// The threads of a rod of muscle, for both ways (ht_rods.js, mu_rods.js say what they show). A maker, not a set.
// o: model (whose `rods` array), at (um: the fall's end from the M line), beat(t, lw) -> [length, thickness] of a sarcomere against 2 um, glide(t) nm the thin threads have been drawn along, act(t) 0 to 1 how many motors hold, mood
FLESH.rods = function (K, name, o) {
  const { THREE } = K, set = K.newSet(name), fx = FX.of(set), L = TRIP.level(set, SETS[name].world), R = MODELS.arr(o.model, 'rods'), n0 = R.length / 7, val = v => ({ value: v }), hash = i => { const h = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return h - Math.floor(h); };
  set.mood = o.mood; const F = o.at * 1000, REST = 2200;     // (F: the fall's end, nm from the M line)
  // the giver's own lattice near the fall (packages/muscle, head.js): which threads its molecules stand for, |y| < 93, z > -92
  const known = (y, z) => Math.abs(y) < 93 && z > -92 && z < 2;
  const A = [], B = [], D = [], put = (an, kd, a, b, y, z, op, h) => { A.push(an, kd, a, b); B.push(y, z, op, h); const c = an * REST, x0 = Math.min(c + a, c + b) - F, x1 = Math.max(c + a, c + b) - F; D.push(Math.hypot(x0 > 0 ? x0 : x1 < 0 ? x1 : 0, y, .6 * z)); };
  const crowns = []; for (let i = 0; i < n0; i++) {
    const [k, kind, a, b, y, z, dp] = R.subarray(7 * i, 7 * i + 7), h = hash(y * 3.17 + z * 1.31), op = Math.exp(-Math.max(0, dp - 14) / 42), an = k + .5 * kind, mid = F - an * REST, lo = Math.min(a, b), hi = Math.max(a, b);
    if (known(y, z) && lo < mid - 200 && hi > mid + 200) { put(an, kind ? 1 : 0, lo, mid, y, z, op, h); put(an, kind ? 1 : 0, mid, hi, y, z, op, h); } else put(an, kind ? 1 : 0, lo, hi, y, z, op, h);
    if (kind && Math.abs(a) < 1) put(an, 2, -46, 46, y, z, op, h);
    if (!kind) { if (lo < -795) put(k, 3, -1, 0, y + (h < .5 ? 8 : -8), z + 8, op, h); if (hi > 795) put(k, 3, 0, 1, y + (h < .5 ? 8 : -8), z + 8, op, h); if (!k && dp < 62 && Math.hypot(y, z) < 330) crowns.push([y, z, lo, hi, op, h]); }
  }
  const order = D.map((_, i) => i).sort((p, q) => D[p] - D[q]), n = order.length, iR = new Float32Array(4 * n), iS = new Float32Array(4 * n), far = new Float32Array(n); order.forEach((e, i) => { for (let j = 0; j < 4; j++) { iR[4 * i + j] = A[4 * e + j]; iS[4 * i + j] = B[4 * e + j]; } far[i] = D[e]; });
  const upTo = (a, v) => { let i = 0, j = a.length; while (i < j) { const m = i + j >> 1; if (a[m] < v) i = m + 1; else j = m; } return i; };
  const inst = (P, I, at) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I); for (const k in at) g.setAttribute(k, new THREE.InstancedBufferAttribute(at[k], 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); return g; };
  const c3 = h => `vec3(${FX.lin(h).map(x => x.toFixed(4)).join(', ')})`, uB = val(new THREE.Vector4()), uG = val(new THREE.Vector4()), uH = val(new THREE.Vector4());
  // uB: length of a sarcomere (nm), thickness, the thin threads' glide, how far the colours have gone from the painted rod's to their own. uG: motors: how far they have grown, how many hold, time, -. uH: half the gap round the fall (nm), F
  const HEAD = `uniform vec4 uB, uG, uH; varying vec4 vR, vI; varying vec3 vSide, vFace;
`, C = { thin: '#7f90a8', thick: '#7a3427', bare: '#8e4030', head: ['#b9593c', '#c9714c', '#a54e3d'], titin: '#7c5a40', knot: '#43303c' };
  const gR = inst([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3], { iR, iS }), rods = FX.solid(set, { geo: gR, near: 1, rough: .5, coat: .30, wrap: .25, side: THREE.DoubleSide, uniforms: { uB, uG, uH }, head: '#ifdef attribute\nattribute vec4 iR, iS;\n#endif\n' + HEAD,
    move: `float kd = iR.y, S = uB.x, r = kd < 0.5 ? 11.0 : kd < 1.5 ? 4.6 : kd < 2.5 ? 8.0 : 2.2, x0 = iR.x * S + iR.z, x1 = iR.x * S + iR.w;
if (kd > 2.5) { float M = iR.x * S, e = 0.5 * S; x0 = iR.w < 0.5 ? M - e : M + 740.0; x1 = iR.w < 0.5 ? M - 740.0 : M + e; }
if (abs(iS.x) < 93.0 && iS.y > -92.0 && iS.y < 2.0 && uH.x > 0.0) { float gap = uH.x - 30.0 * fract(iS.w * 23.0); if (x1 <= uH.y + 60.0) x1 = min(x1, uH.y - gap); else if (x0 >= uH.y - 60.0) x0 = max(x0, uH.y + gap); if (x1 - x0 < 2.0) on = 0.0; }
float along = mix(x0, x1, p.x); vR = vec4(along - iR.x * S, p.y, r, kd); vI = vec4(iS.zw, min(abs(along - x0), abs(x1 - along)), along); p = vec3(along, iS.x * uB.y, iS.y * uB.y); vBake = vec4(iS.z, iS.z, 1.0, 0.0);`,
    last: 'vec3 ax = normalize(A[0]); vSide = normalize(cross(ax, eye - vP)); vFace = cross(vSide, ax); if (dot(vFace, eye - vP) < 0.0) vFace = -vFace; vP += vSide * (vR.y * vR.z * length(A[0]));',
    fhead: 'float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }\n',
    body: `
float v = clamp(vR.y, -1.0, 1.0), kd = vR.w, px = fwidth(vR.x) + fwidth(vR.y) * vR.z, x = vR.x, w = asin(v), id = vI.y * 71.0; vec3 n0 = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))), ax = normalize(cross(vFace, vSide)); m.n = n0; float X = abs(x), own = uB.w;
if (kd < 0.5) {
  float bare = 1.0 - smoothstep(72.0, 88.0, X), near = 1.0 - smoothstep(2.0, 6.0, px); vec3 c = mix(vec3(0.300, 0.052, 0.040), ${c3(C.thick)}, own); c = mix(c, mix(c * 1.2, ${c3(C.bare)}, own), bare); m.col = c * (0.86 + 0.28 * vI.y);
  if (near > 0.0) { float lay = 0.0, g = 0.0; vec2 to = vec2(0.0); for (int k = -1; k <= 1; k++) { float R0 = floor(x / 14.3) + float(k), a0 = R0 * 0.349 + id, c1 = (w - a0) / 1.0472, j = floor(c1 + 0.5), h = h1(R0 * 3.7 + j * 17.3 + id); vec2 at = vec2((R0 + 0.5 + (h - 0.5) * 0.35) * 14.3, j * 1.0472 + a0), d = vec2((x - at.x) / 7.4, (w - at.y) * 11.0 / 5.2); float b = 1.0 - dot(d, d); if (b > g) { g = b; to = d; } }
    float knob = near * (1.0 - bare) * smoothstep(0.0, 0.35, g); m.n = normalize(n0 + (ax * to.x + vSide * to.y) * 0.75 * knob); m.col *= mix(1.0, 0.62 + 0.75 * g, near * (1.0 - bare)); float s = sin(x * 0.44 + w * 3.0 + id) * 0.5 + 0.5; m.col *= 1.0 - 0.25 * near * bare * s; }
  m.col = mix(m.col, m.col * 0.45, 0.6 * exp2(-x * x / 500.0));
} else if (kd < 1.5) {
  float near = 1.0 - smoothstep(1.3, 3.4, px); m.col = mix(vec3(0.350, 0.235, 0.255), ${c3(C.thin)}, own) * (0.88 + 0.24 * vI.y);
  if (near > 0.0) { float s = (x - uB.z) / 5.58, tw = s * 0.24 + id, two = v - 0.42 * sin(tw), up = two > 0.0 ? 1.0 : -1.0; vec2 d = vec2((fract(s + (up > 0.0 ? 0.0 : 0.5)) - 0.5) * 2.0, (abs(two) - 0.45) * 2.1); float q = dot(d, d); m.n = normalize(n0 + near * 0.8 * (ax * d.x + vSide * d.y * up)); m.col *= mix(1.0, 1.12 - 0.62 * smoothstep(0.35, 1.25, q), near); }
} else if (kd < 2.5) { m.col = mix(vec3(0.070, 0.012, 0.020), ${c3(C.knot)}, own); m.n = normalize(n0 + ax * sin(x * 0.35 + id) * 0.4 + vSide * sin(x * 0.21 + id * 3.0) * 0.4); }
else { m.col = mix(vec3(0.300, 0.140, 0.120), ${c3(C.titin)}, own); m.n = normalize(n0 + ax * sin(x * 1.3) * 0.35); }
m.open *= 0.40 + 0.60 * clamp(m.n.z * 0.7 + 0.3, 0.0, 1.0);
` });
  // ---- the motors: every crown of a thick thread (14.3 nm apart, each turned on by 20 degrees) has six heads; drawn are those that look towards you or to the side. Each stands on its neck, which comes out of its thread
  // nearer to the M line, and has a thin thread it can reach (or none, where that is broken off)
  const thins = new Map(); for (let i = 0; i < n0; i++) { const [k, kind, a, b, y, z] = R.subarray(7 * i, 7 * i + 6); if (!kind) continue; const an = (k + .5 * kind) * REST, key = Math.round(y) + ',' + Math.round(z); if (!thins.has(key)) thins.set(key, []); thins.get(key).push([an + Math.min(a, b), an + Math.max(a, b)]); }
  const reach = (y, z, x) => { for (let e = -1; e < 2; e++) for (let g = -1; g < 2; g++) for (const [a, b] of thins.get((Math.round(y) + e) + ',' + (Math.round(z) + g)) || []) if (x > a && x < b) return 1; return 0; };
  const bs = []; for (const [y, z, lo, hi, op, h] of crowns) for (let c = Math.ceil((F - 430) / 14.3); c <= (F + 430) / 14.3; c++) {
    const x = c * 14.3 + 3 * hash(c * 7.7 + y); if (x < lo + 4 || x > hi - 4 || Math.abs(x) < 84) continue;
    for (const [dy, dz] of [[26, 0], [-26, 0], [13, 22.5], [-13, 22.5], [13, -22.5], [-13, -22.5]]) { if (dz < 0 && op < .75) continue; const q = hash(c * 3.1 + y * .7 + dy * 1.9 + z * .37 + dz), q2 = hash(q * 911 + c), on = reach(y + dy, z + dz, x); if (q2 < .14 || (!on && q < .35)) continue; bs.push([Math.hypot(x - F, y, .6 * z), x, y, z, Math.atan2(dz, dy), q, q2, op, on * (q2 > .24 ? 1 : 0)]); }
  }
  bs.sort((p, q) => p[0] - q[0]); const iP = new Float32Array(4 * bs.length), iQ = new Float32Array(4 * bs.length), farB = Float32Array.from(bs, b => b[0]); bs.forEach((b, i) => { iP.set(b.slice(1, 5), 4 * i); iQ.set(b.slice(5, 9), 4 * i); });
  const gB = inst([0, -1, 0, 0, 1, 0, .34, -1, 0, .34, 1, 0, .68, -1, 0, .68, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 1], [0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7, 8, 10, 9, 9, 10, 11], { iP, iQ });
  const heads = FX.solid(set, { geo: gB, near: 1, rough: .52, coat: .22, wrap: .35, thin: .2, side: THREE.DoubleSide, uniforms: { uB, uG, uH }, head: '#ifdef attribute\nattribute vec4 iP, iQ; vec3 hAx; float hR, hS;\n#endif\n' + HEAD,
    move: `float sg = iP.x < 0.0 ? 1.0 : -1.0, grow = smoothstep(iQ.y * 0.5, iQ.y * 0.5 + 0.5, uG.x), ph = fract(uG.z * (0.6 + 0.5 * iQ.x) + iQ.y * 7.0), hold = iQ.w * smoothstep(iQ.x * 0.75, iQ.x * 0.75 + 0.25, uG.y), stroke = hold * smoothstep(0.15, 1.0, uG.y);
vec3 e = vec3(0.0, cos(iP.w), sin(iP.w)), wob = vec3(sin(uT * 2.1 + iQ.x * 40.0), sin(uT * 1.7 + iQ.y * 50.0), sin(uT * 2.6 + iQ.x * 70.0)); float a2 = iP.w + (iQ.x - 0.5) * 1.5 + 0.12 * wob.x; vec3 ef = vec3(0.0, cos(a2), sin(a2));
vec3 P0 = vec3(iP.x, iP.yz) + e * 8.5, Cf = vec3(iP.x - sg * (13.0 + 9.0 * iQ.y), iP.yz) + ef * (16.0 + 3.5 * iQ.x) + wob * 0.8, Ch = vec3(iP.x - sg * (17.0 - 6.0 * stroke), iP.yz) + e * 18.2, Cc = mix(Cf, Ch, hold);
vec3 xf = normalize(vec3(-sg * (0.9 - iQ.y), ef.yz * (0.5 + iQ.x))), xh = normalize(vec3(-sg * (0.75 - 0.9 * stroke), e.yz)); hAx = normalize(mix(xf, xh, hold));
vec3 P2 = Cc - hAx * 7.2, P1 = P0 + vec3(-sg * 3.0, 0.0, 0.0) + mix(ef, e, hold) * 3.5; float s = p.x; vec3 bez, tan_;
if (p.z < 0.5) { bez = mix(mix(P0, P1, s), mix(P1, P2, s), s); tan_ = normalize(mix(P1 - P0, P2 - P1, s) + 1e-3); hAx = tan_; hR = mix(2.6, 1.55, smoothstep(0.0, 0.5, s)); hS = 0.0; }
else { bez = Cc; hR = 6.2; hS = s; }
if (uH.x > 0.0 && abs(iP.y) < 93.0 && iP.z > -92.0 && iP.z < 2.0 && abs(iP.x - uH.y) < uH.x - 12.0) on = 0.0; if (grow < 0.02) on = 0.0;
vR = vec4(p.z < 0.5 ? s : p.x, p.y, iQ.x, p.z); vI = vec4(iQ.xy, hR, iQ.z); p = mix(P0, bez, grow); hR *= grow; p = vec3(p.x + uH.w * 0.0, p.yz * uB.y); vBake = vec4(mix(iQ.z, 1.0, 0.25), iQ.z, 0.6, 0.0);`,
    last: `vec3 ax = normalize(A[0] * hAx.x + A[1] * hAx.y + A[2] * hAx.z), te = normalize(eye - vP); vec3 sd = cross(ax, te); float sl = length(sd); vSide = sl > 1e-3 ? sd / sl : normalize(cross(vec3(0.0, 1.0, 0.0), te)); vFace = te; float k = length(A[0]); if (vR.w < 0.5) { vFace = normalize(cross(vSide, ax)); if (dot(vFace, te) < 0.0) vFace = -vFace; vP += vSide * (vR.y * hR * k); } else { vec3 al = cross(te, vSide); if (dot(al, ax) < 0.0) al = -al; vP += (al * (hS * mix(hR, hR * 1.62, sl)) + vSide * (vR.y * hR * 1.08) + te * 4.0) * k; }`,
    body: `
vec3 col = vI.x < 0.4 ? ${c3(C.head[0])} : vI.x < 0.75 ? ${c3(C.head[1])} : ${c3(C.head[2])}; col *= 0.78 + 0.44 * vI.y;
if (vR.w < 0.5) { float v = clamp(vR.y, -1.0, 1.0); vec3 ax = normalize(cross(vFace, vSide)); m.n = normalize(vSide * v + vFace * sqrt(max(1.0 - v * v, 0.02))); float tw = vR.x * 16.0 + vI.x * 9.0; m.n = normalize(m.n + ax * cos(tw + v * 1.4) * 0.35); m.col = col * mix(0.50, 0.95, vR.x) * (0.88 + 0.16 * sin(tw + v * 1.4)); }
else {
  vec3 al = normalize(cross(vFace, vSide)); vec2 q = vR.xy; float px = fwidth(q.x) + fwidth(q.y), g = -9.0, sh = 1.0; vec3 nn = vFace; q += 0.035 * vec2(sin(q.y * 9.0 + vI.x * 30.0), sin(q.x * 11.0 + vI.y * 30.0));
  vec3 B[4]; B[0] = vec3(0.10, 0.10, 0.62); B[1] = vec3(0.52, -0.28, 0.42); B[2] = vec3(0.34, 0.46, 0.40); B[3] = vec3(-0.55, -0.12, 0.38); float sm = 0.0; vec2 to = vec2(0.0); float hh = 0.0;
  for (int i = 0; i < 4; i++) { vec2 d = (q - B[i].xy) * vec2(1.0, 0.82); float r = B[i].z * (0.94 + 0.12 * fract(vI.y * 13.0 + float(i) * 0.37)), b = 1.0 - dot(d, d) / (r * r); g = max(g, b); float w = b > 0.0 ? r * sqrt(b) : 0.0; float ww = w * w * w; to += ww * d / r; hh += ww * sqrt(max(b, 0.0)); sm += ww; }
  fxCov *= clamp(g / max(fwidth(g), 1e-4) + 0.5, 0.0, 1.0); if (sm > 0.0) { to /= sm; hh /= sm; }
  float fine = 1.0 - smoothstep(0.05, 0.16, px); vec2 b1 = vec2(sin(q.x * 13.0 + 3.0 * sin(q.y * 7.0 + vI.x * 20.0)), sin(q.y * 14.0 + 3.0 * sin(q.x * 8.0 + vI.y * 20.0))); to += b1 * 0.13 * fine; m.n = normalize((al * to.x - vSide * -to.y) + vFace * max(hh, 0.18));
  m.col = mix(col, col * vec3(1.02, 1.30, 1.45), smoothstep(-0.15, -0.55, q.x) * 0.6) * (0.86 + 0.20 * hh + 0.05 * fine * (b1.x + b1.y)); m.open *= 0.45 + 0.55 * hh;
}
m.open *= 0.55 + 0.45 * clamp(m.n.z * 0.8 + 0.4, 0.0, 1.0);
` });
  const A1 = new THREE.Mesh(gR, rods), B1 = new THREE.Mesh(gB, heads); A1.frustumCulled = B1.frustumCulled = false; L.g.add(A1, B1); B1.position.set(0, 0, 0);
  set.update = (S, t) => {
    if (!L.put(S)) return; const lw = L.lw, b = o.beat(t, lw), nm = L.w * 1e9, sm = FLESH.smooth;     // (nm: nanometres a view unit)
    uB.value.set(2000 * b[0], 1, o.glide(t) % 145.08, sm((-5.75 - lw) / .75)); uG.value.set(sm((-6.25 - lw) / .4), o.act(t), t, 0); uH.value.set(134 * sm((-7.03 - lw) / .14), F, 0, 0);
    gR.instanceCount = upTo(far, Math.max(5.2 * nm, 260)); B1.visible = lw < -6.25; gB.instanceCount = upTo(farB, Math.max(3.6 * nm, 210)); fx.gain(1.25, 1.0, .8).fog(3.75, .42);
  };
  return set;
};
