// The crowd: every light one kind of microbe of this field (20,000 of about 100,000 drawn: all the common kinds and a sample of the rest, as the data keeps them: SDATA.cloud). By night they come up out of
// the plots like mist, climb, and spread into a bank of lights that hangs over the field and round where you sit. Unit: a metre, round WORLD.MID. Where a light hangs has no meaning (the many common ones
// further in, the kinds of one phylum loosely together), but in the net: there the places are the data's stored ones, each group moved away from the others as one body.
//   crowd_rise 0 to 1: up out of the ground
//   crowd_feed 0 to 1: a front goes up through the crowd from the fed plots, and the common kinds that answer the fertiliser burn amber behind it;  1 to 2: the amber goes out again, all at once
//   crowd_two  0 to 1: all sink and stand still;  1 to 2: the two that answer the wheat line come up, one after the other
//   crowd_net  0 to 1: the 1,564 that are linked gather into the net, its links drawn (the strongest LIGHTS.links of them)
//   crowd_mix  0 to 1: the samples shuffled: no link is left, and the groups fall apart;  back to 0: the samples in their own order again
//   crowd_days 0 to 5: how the groups fare, the data's own scores (SDATA.net.score) in one plot after the other, evened out between them: it lifts and lowers the light of a whole group
//   crowd_new, crowd_old (explore mode's) 0 to 1: only those links stay that hold in the new wheat's own network, in the other's;  crowd_pick: the common kind picked, -1 none (it jumps); crowd_hold 0 to 1
//   api(): hit(o, d): the common kind a ray meets (the level's own metres); at(i, out): where it hangs now
//   LIGHTS.groups   how many big groups there are; LIGHTS.tint their colours; LIGHTS.fare(m, slot) a group's score in a sample, 0 to 1
const LIGHTS = {
  links: 9000, groups: 6, tint: [[238, 214, 176], [172, 206, 240], [178, 224, 190], [236, 190, 196], [206, 200, 246], [214, 232, 236], [190, 202, 214]],
  // (the samples the story goes through: the third repeat of six treatments, one a date and on to the next)
  way: Array.from({ length: 12 }, (e, i) => SDATA.slot(i % 2, (i * 2) % 3, i % 5, i % 4)),
  // which links are drawn: the strongest inside the groups, and the first five between any two groups
  pick() { const N = SDATA.net, out = [], pair = new Map(); let own = 0; for (let i = 0; i < N.links && own < LIGHTS.links; i++) { const a = N.mod[N.ij[2 * i]], b = N.mod[N.ij[2 * i + 1]]; if (a === b && a < LIGHTS.groups) { out.push(i); own++; } else { const k = Math.min(a, b) * 256 + Math.max(a, b), q = pair.get(k) || 0; if (q < 5) { pair.set(k, q + 1); out.push(i); } } } return out; },
  drawn: () => LIGHTS.pick().length,
  fare: (m, s) => { const v = SDATA.net.score(m, s); return v === null || v === undefined ? .5 : Math.min(1, Math.max(0, .5 + .5 * v)); },
};
SETS.lights = function (K) {
  const { THREE } = K, set = K.newSet('lights'), f = FX.of(set), L = TRIP.level(set, SETS.lights.world), C = SDATA.cloud, M = SDATA.common, N = SDATA.net, R = FORM.rng(101), { PLOTS, MID } = WORLD, n = C.n, V4 = () => ({ value: new THREE.Vector4() }), uA = V4(), uB = V4(), uC = V4(), uGr = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, NG = LIGHTS.groups;
  const common = new Int32Array(n).fill(-1), node = new Int32Array(n).fill(-1); for (let i = 0; i < M.n; i++) common[M.idx[i]] = i; for (let i = 0; i < N.n; i++) node[N.cloudOf(i)] = i;
  const two = TRIAL.kinds.line.map(i => M.idx[i]), gauss = () => { let v = 0; for (let i = 0; i < 4; i++) v += R(); return (v - 2) * 1.732; };
  // where you sit as the crowd hangs there, and which way you look (over the ground): the bank is laid out from there (a: away from you, b: to your right)
  const P0 = TRIP.rawAt(MARK.feed), W0 = Math.pow(10, P0.lw), Q0 = Array.from(P0.q), F0 = Array.from(P0.f, (v, c) => v - WORLD.JUMP[c] - MID[c]), bk = TRIP.back(Q0, [0, 0, 1], [0, 0, 0]), SEAT = F0.map((v, c) => v + 3.6 * W0 * bk[c]), hl = Math.hypot(bk[0], bk[2]), AX = [-bk[0] / hl, -bk[2] / hl], BX = [-AX[1], AX[0]];
  const place = (a, b, y) => [SEAT[0] + a * AX[0] + b * BX[0], y, SEAT[2] + a * AX[1] + b * BX[1]];

  // ---- one program says where a light is, for the lights and (its last part) for the links
  const HEAD = FX.FROM + `
uniform vec4 uA2, uB2, uGr[8]; attribute vec4 iFrom, iNet, iAux;
vec3 loose(vec3 q, float s0) { vec3 e = fract(vec3(s0 * 91.7, s0 * 47.3, s0 * 73.1)) - 0.5; float m = uB2.y; return q + m * m * vec3(9.0 * e.x, 2.6 * e.y - 1.6, 9.0 * e.z) + m * 0.5 * sin(uT * vec3(0.9, 0.7, 0.8) + 40.0 * s0); }
vec3 whereTo(vec3 home, float s0, out float up) {
  float u = clamp(uA2.x * 1.75 - 0.75 * s0, 0.0, 1.0), e = u * u * (3.0 - 2.0 * u), h = 1.0 - (1.0 - u) * (1.0 - u), calm = min(uA2.z, 1.0); up = u;
  vec3 p = vec3(mix(iFrom.x, home.x, e * e), mix(iFrom.y, home.y, h * e), mix(iFrom.z, home.z, e * e)); p.xz += (1.0 - e) * u * 1.3 * vec2(sin(s0 * 40.0 + 2.6 * p.y), cos(s0 * 40.0 + 2.1 * p.y));
  float gu = uT * 0.23 + 0.16 * home.x + 0.12 * home.z; p += (1.0 - 0.96 * calm) * e * (vec3(0.34, 0.20, 0.26) * sin(gu * vec3(1.0, 1.7, 1.3) + vec3(0.0, 1.0, 2.0) + 0.5 * home.y) + 0.07 * sin(uT * vec3(0.7, 0.9, 0.6) + s0 * 60.0));
  float k = clamp(uB2.x * 1.5 - 0.5 * fract(s0 * 13.7), 0.0, 1.0) * step(0.5, iNet.w); k = k * k * (3.0 - 2.0 * k); vec3 q = loose(iNet.xyz, s0); q += (1.0 - uB2.y) * 0.05 * sin(uT * vec3(0.5, 0.7, 0.4) + iNet.w * 1.9); return mix(p, q, k) + vec3(0.0, 1.1 * k * (1.0 - k), 0.0); }`;
  // iAux (bytes): x: common; y: answers the feed; z: the two (half, whole); w: a chance number. iFrom.w: when the front of the feed reaches it (0 to 1). iNet.w: 1 and its group's number (7: in the net, in no big group)
  const B = FX.glow(set, n, { light: 1, order: 55, uniforms: { uA2: uA, uB2: uB, uC2: uC, uGr }, vhead: HEAD + ' uniform vec4 uC2;', move: `
    { float up, s0 = iAux.w, com = iAux.x, ans = iAux.y; P = whereTo(iPos.xyz, s0, up);
      float fd = min(uA2.y, 1.0), out1 = clamp(uA2.y - 1.0, 0.0, 1.0), front = fd * 1.45 - 0.2, w = iFrom.w, hot = smoothstep(w - 0.01, w + 0.09, front) * (1.0 - out1) * step(0.001, fd), fl = exp2(-(front - w) * (front - w) * 260.0) * step(uA2.y, 0.999) * step(0.001, fd);
      float calm = min(uA2.z, 1.0), w2 = iAux.z, lone = w2 > 0.25 ? smoothstep(w2 > 0.75 ? 1.55 : 1.02, w2 > 0.75 ? 1.80 : 1.27, uA2.z) : 0.0, inN = step(0.5, iNet.w), nk = uB2.x; vec4 G = uGr[int(iNet.w + 0.5)];
      light *= smoothstep(0.0, 0.10, up) * (0.80 + 0.20 * sin(uT * (0.8 + 1.7 * fract(s0 * 7.1)) * (1.0 - calm) + s0 * 90.0));
      light *= mix(1.0, mix(0.34, 1.35, ans), hot) + ans * fl * 2.6; col = mix(col, vec3(1.0, 0.43, 0.06), ans * max(hot, 0.7 * fl)); r *= 1.0 + ans * (0.35 * hot + 0.9 * fl); P.y += 0.30 * ans * fl;
      light *= 1.0 - calm * (com > 0.5 ? 0.90 : 0.86) * (1.0 - lone);
      light *= mix(1.0, inN > 0.5 ? G.a : 0.16, nk); col = mix(col, G.rgb, inN * nk * 0.85 * (1.0 - ans * hot));
      light = mix(light, 1.7, lone); col = mix(col, w2 > 0.75 ? vec3(1.0, 0.60, 0.66) : vec3(1.0, 0.80, 0.42), lone); r = mix(r, 0.80, lone);
      if (uC2.w > 0.001) { float me = abs(float(gl_InstanceID) - uC2.z) < 0.5 ? 1.0 : 0.0; light = mix(light * (1.0 - 0.45 * uC2.w * (1.0 - nk)), max(light, 1.7), me * uC2.w); r *= 1.0 + 1.5 * me * uC2.w; col = mix(col, vec3(1.0, 0.95, 0.86), 0.7 * me * uC2.w); }
      float near = fromSeat(P, 0.0), big = length((uSI * modelMatrix)[0].xyz); r = min(r, mix(0.034, 0.075, lone) * near / big); r *= smoothstep(1.0, 1.7, near); light *= smoothstep(1.0, 1.4, near); vK = vec2(lone, 0.0); }`, head: 'varying vec2 vK;',
    body: '{ float e2 = e * e; c = vC * (e2 * (1.5 * exp2(-24.0 * q) + 0.20 * exp2(-4.5 * q))) + vec3(dot(vC, vec3(0.33))) * (0.7 * e2 * exp2(-40.0 * q)); if (vK.x > 0.01) c = mix(c, vC * e2 * (0.045 * exp2(-3.0 * q) + 0.16 * exp2(-22.0 * q) + 0.8 * exp2(-150.0 * q)) + mix(vC, vec3(1.0), 0.75) * e2 * (4.5 * exp2(-1300.0 * q) + 0.55 * exp2(-60.0 * q) * (exp2(-9000.0 * vQ.x * vQ.x) + exp2(-9000.0 * vQ.y * vQ.y))), vK.x); }' }), G = B.geometry;
  // (one triangle a light, its middle's circle just inside)
  G.setAttribute('position', new THREE.Float32BufferAttribute([-1.7321, -1, 0, 1.7321, -1, 0, 0, 2, 0], 3)); G.setIndex([0, 1, 2]);
  const from = new Float32Array(4 * n), net = new Float32Array(4 * n), aux = new Uint8Array(4 * n), pos = B.at.iPos, col = B.at.iCol;

  // ---- the net: the stored places, turned as one body so that from where you sit no two groups stand before each other; each group then moved out from the middle, who is next to whom in it kept
  const NP = new Float32Array(3 * N.n), mid = Array.from({ length: 256 }, () => [0, 0, 0, 0]); for (let k = 0; k < N.n; k++) { const m = mid[N.mod[k]]; for (let c = 0; c < 3; c++) m[c] += N.xyz[3 * k + c]; m[3]++; }
  { const [c1, s1, c2, s2, c3, s3] = [.5, -.97, 3.3].flatMap(a => [Math.cos(a), Math.sin(a)]), turn = (x, y, z) => { const x1 = c1 * x + s1 * z, z1 = c1 * z - s1 * x, y1 = c2 * y - s2 * z1, z2 = s2 * y + c2 * z1; return [c3 * x1 - s3 * y1, s3 * x1 + c3 * y1, z2]; };
    const P1 = TRIP.rawAt(MARK.mix), b1 = TRIP.back(Array.from(P1.q), [0, 0, 1], [0, 0, 0]), h1 = Math.hypot(b1[0], b1[2]), F1 = Array.from(P1.f, (v, c) => v - WORLD.JUMP[c] - MID[c]), O = Array.from({ length: NG }, (e, g) => turn(mid[g][0] / mid[g][3], mid[g][1] / mid[g][3], mid[g][2] / mid[g][3])), box = [0, 1].map(c => (Math.min(...O.map(o => o[c])) + Math.max(...O.map(o => o[c]))) / 2);
    for (let k = 0; k < N.n; k++) { const g = N.mod[k], big = g < NG, o = big ? O[g] : [box[0], box[1], 0], e = [0, 1, 2].map(c => N.xyz[3 * k + c] - (big ? mid[g][c] / mid[g][3] : 0)), el = Math.hypot(...e) || 1e-6, d = turn(...e), s = big ? (g === 5 ? 1.6 : 2.65) * Math.pow(el, .56) / el : 6;
      const x = (o[0] - box[0]) * 9.6 + .35 + d[0] * s, y = (o[1] - box[1]) * 4.9 + .45 + d[1] * s, z = o[2] * 5 + d[2] * s; NP[3 * k] = F1[0] - x * b1[2] / -h1 + z * b1[0] / h1; NP[3 * k + 1] = Math.max(1.3, F1[1] + .35 + y); NP[3 * k + 2] = F1[2] - x * b1[0] / h1 + z * b1[2] / h1; } }

  // ---- every light: which plot it comes out of, where it hangs, how large and how bright it is, its phylum's quiet colour. The crowd hangs as one long river of lights: from the far end of the field across
  // to your left, back before you, up past your right shoulder and round behind you. RIVER: [away from you, to your right, how high, how wide] along it
  const PH = [[150, 192, 240], [158, 220, 194], [236, 206, 172], [206, 184, 244], [140, 210, 220], [226, 222, 164], [244, 184, 182], [176, 204, 244], [192, 226, 226], [226, 196, 222], [156, 184, 236], [206, 228, 178], [186, 202, 226], [200, 210, 222]];
  const RIVER = [[44, 27, 3.2, 2.2], [31, 13.5, 5.0, 2.0], [22, 2, 6.6, 1.5], [15.5, -5.2, 6.0, 1.15], [12.4, -4.6, 4.1, .95], [11.4, 0, 3.3, .85], [10.2, 4.6, 3.9, .85], [6.6, 7.4, 5.4, 1.1], [0, 7.2, 7.0, 1.5], [-6.5, 2, 7.6, 1.9], [-7, -6, 6.8, 2.2], [0, -10, 6, 2.4]], NR = RIVER.length - 1;
  const run = (s, o) => { const x = Math.min(NR - .0001, Math.max(0, s * NR)), i = Math.floor(x), u = x - i, p = k => RIVER[Math.max(0, Math.min(NR, k))]; for (let c = 0; c < 4; c++) { const [p0, p1, p2, p3] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]]; o[c] = .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); } return o; };
  // (as many a metre near by as further off would crowd: the far end is seen along its length and needs fewer)
  const LEAN = PH.map(() => [.10 * gauss(), .8 * gauss(), .55 * gauss()]), q3 = [0, 0, 0], c0 = [0, 0, 0, 0], c1_ = [0, 0, 0, 0];
  const warp = (p, k, h) => { p[0] += h * Math.sin(k * p[1] * 1.3 + .8 * k * p[2] + 1.3); p[1] += .6 * h * Math.sin(1.1 * k * p[2] + .7 * k * p[0] + 4.1); p[2] += h * Math.sin(.9 * k * p[0] + 1.2 * k * p[1] + 2.2); };
  for (let i = 0; i < n; i++) {
    const pl = PLOTS[Math.floor(R() * 24)], c = common[i], many = c >= 0, le = LEAN[C.phy[i] % 14], kind = R(), low = !many && kind < .10, veil = many ? kind < .07 : kind < .26, fx = pl.x0 + 3 * R() - MID[0], fz = pl.z0 + 4 * R() - MID[2]; let s = R(); s = s < .80 ? s * .78 : .624 + (s - .8) * 1.88;
    s = Math.min(1, Math.max(0, s + le[0] * (1 - s) * 2 * s)); run(s, c0); run(Math.min(1, s + .01), c1_); let ta = c1_[0] - c0[0], tb = c1_[1] - c0[1]; const tl = Math.hypot(ta, tb) || 1; ta /= tl; tb /= tl;
    const g1 = gauss(), g2 = gauss(), wide = c0[3] * (many ? .62 : R() < .35 ? 1.75 : .85), x = wide * (g1 + (many ? .8 : .5) * le[1]), y = wide * .62 * (g2 + .5 * le[2]);
    q3[0] = c0[1] + ta * x; q3[1] = c0[2] + y; q3[2] = c0[0] - tb * x; warp(q3, .55, .75); warp(q3, 1.35, .42); warp(q3, 3.1, .15); if (q3[1] < 1.2) q3[1] = 1.2 + .4 * R();
    { const p = place(q3[2], q3[0], q3[1]); q3[0] = p[0]; q3[1] = p[1]; q3[2] = p[2]; }
    if (low) { q3[0] = fx; q3[1] = .70 - 1.1 * Math.log(1 - .97 * R()); q3[2] = fz; } else if (veil) { const u = Math.pow(R(), .7), e = u * u * (3 - 2 * u); q3[0] = fx + (q3[0] - fx) * e; q3[2] = fz + (q3[2] - fz) * e; q3[1] = .8 + (q3[1] - .8) * u; }   // (some stay down among the ears, some hang on the way up)
    const ab = Math.min(1, Math.max(0, (C.ab[i] + 5.2) / 2.6)), big = many && R() < .05, br = many ? (big ? 1 : .34 + .55 * Math.pow(R(), 1.8)) : .20 + .5 * Math.pow(R(), 2.4), rr = many ? .045 + .060 * ab + (big ? .12 : 0) : .032 + .018 * R(), kc = PH[C.phy[i] % 14], s0 = R();
    from[4 * i] = fx; from[4 * i + 1] = .04; from[4 * i + 2] = fz; from[4 * i + 3] = Math.min(1, Math.max(0, s * .86 + .06 * (R() - .5) + .02)); pos[4 * i] = q3[0]; pos[4 * i + 1] = q3[1]; pos[4 * i + 2] = q3[2]; pos[4 * i + 3] = rr; for (let k = 0; k < 3; k++) col[4 * i + k] = kc[k]; col[4 * i + 3] = 255 * br;
    const which = two.indexOf(i); aux[4 * i] = many ? 255 : 0; aux[4 * i + 1] = many && TRIAL.kinds.fert[c] ? 255 : 0; aux[4 * i + 2] = which < 0 ? 0 : which ? 255 : 128; aux[4 * i + 3] = 255 * s0;
    if (which >= 0) { const p = place(which ? 10.8 : 12.4, which ? 2.0 : -1.2, which ? 5.6 : 4.7); for (let k = 0; k < 3; k++) pos[4 * i + k] = p[k]; }
    const k = node[i]; if (k >= 0) { net[4 * i] = NP[3 * k]; net[4 * i + 1] = NP[3 * k + 1]; net[4 * i + 2] = NP[3 * k + 2]; net[4 * i + 3] = N.mod[k] < NG ? 1 + N.mod[k] : 7; }
  }
  G.setAttribute('iFrom', new THREE.InstancedBufferAttribute(from, 4)); G.setAttribute('iNet', new THREE.InstancedBufferAttribute(net, 4)); G.setAttribute('iAux', new THREE.InstancedBufferAttribute(aux, 4, true)); B.sent(); B.name = 'kinds'; L.g.add(B);

  // ---- the links: the strongest first, as many as an eye can take (the panel says how many there are); between two groups only the first few of each pair, one fine thread each
  const PICK = LIGHTS.pick();
  const NL = PICK.length, LK = FX.links(set, NL, { minPx: .75, maxPx: 2.4, light: .42, depth: false, order: 54, uniforms: { uA2: uA, uB2: uB, uC2: uC, uGr }, vhead: 'attribute vec2 iTo; uniform vec4 uA2, uB2, uC2, uGr[8];', move: `
    { vec4 G = uGr[int(iAux.w * 255.0 + 0.5)]; float own = step(0.002, iAux.w), g = clamp(uB2.x * 2.6 - 1.4 - 0.2 * iAux.z, 0.0, 1.0), cut = smoothstep(iAux.z * 0.55, iAux.z * 0.55 + 0.05, uB2.y); vec3 o = (1.0 - uB2.y) * 0.05 * sin(uT * vec3(0.5, 0.7, 0.4) + iAux.w * 255.0 * 1.9) * own; A += o; B += o; Ta = B - A; Tb = Ta;
      B = mix(B, A, 0.6 * cut); col = own > 0.5 ? G.rgb : vec3(0.62, 0.70, 0.85); light *= g * (1.0 - cut) * (own > 0.5 ? 0.35 + 0.65 * G.a : 0.80) * (1.0 - uC2.x * step(iTo.x, 0.5) - uC2.y * step(iTo.y, 0.5)); }` });
  const many = new Float64Array(256); for (const l of PICK) many[N.mod[N.ij[2 * l]]]++;   // (where many threads cross each is fainter, or the middle burns out)
  PICK.forEach((l, i) => { const a = N.ij[2 * l], b = N.ij[2 * l + 1], pa = N.cloudOf(a), pb = N.cloudOf(b), same = N.mod[a] === N.mod[b] && N.mod[a] < NG; for (let c = 0; c < 3; c++) { LK.at.iA[4 * i + c] = net[4 * pa + c]; LK.at.iB[4 * i + c] = net[4 * pb + c]; } LK.at.iA[4 * i + 3] = LK.at.iB[4 * i + 3] = same ? .0035 : .0055; for (let c = 0; c < 3; c++) LK.at.iCol[4 * i + c] = 255; LK.at.iCol[4 * i + 3] = same ? 255 * Math.min(1, Math.pow(700 / many[N.mod[a]], .75)) : 255; LK.at.iAux[4 * i + 2] = 255 * R(); LK.at.iAux[4 * i + 3] = same ? 1 + N.mod[a] : 0; }); LK.sent(); LK.name = 'links'; L.g.add(LK);
  { const to = new Uint8Array(2 * NL); PICK.forEach((l, i) => { to[2 * i] = N.split[l] & 1; to[2 * i + 1] = N.split[l] >> 1 & 1; }); LK.geometry.setAttribute('iTo', new THREE.InstancedBufferAttribute(to, 2)); }   // (whether a link holds in the network of the new wheat's plots alone, of the other's: the data's own bits)

  // ---- where a common kind hangs now (the program's own lines, whereTo, once it is up), and which one a ray meets
  const now = { t: 0, net: 0, mix: 0, calm: 0 }, q0 = [0, 0, 0], sn = Math.sin;
  function at(i, o) {
    const c = M.idx[i], s0 = aux[4 * c + 3] / 255, go = 1 - .96 * now.calm, x = pos[4 * c], y = pos[4 * c + 1], z = pos[4 * c + 2], gu = now.t * .23 + .16 * x + .12 * z, t = now.t; o[0] = x + go * (.34 * sn(gu + .5 * y) + .07 * sn(.7 * t + s0 * 60)); o[1] = y + go * (.20 * sn(1.7 * gu + 1 + .5 * y) + .07 * sn(.9 * t + s0 * 60)); o[2] = z + go * (.26 * sn(1.3 * gu + 2 + .5 * y) + .07 * sn(.6 * t + s0 * 60));
    if (now.net > .01 && net[4 * c + 3]) { const k = FORM.sm(0, 1, Math.min(1, now.net * 1.5)), g = net[4 * c + 3] * 1.9; for (let a = 0; a < 3; a++) q0[a] = net[4 * c + a] + .05 * sn([.5, .7, .4][a] * t + g); for (let a = 0; a < 3; a++) o[a] += (q0[a] - o[a]) * k; } return o; }
  const h0 = [0, 0, 0]; function hit(o, d, wide = .012) { let best = -1, least = wide; for (let i = 0; i < M.n; i++) { if (now.net > .5 && !net[4 * M.idx[i] + 3]) continue; at(i, h0); const x = h0[0] - o[0], y = h0[1] - o[1], z = h0[2] - o[2], a = x * d[0] + y * d[1] + z * d[2]; if (a < .5) continue; const e = Math.sqrt(Math.max(0, x * x + y * y + z * z - a * a)) / a; if (e < least) { least = e; best = i; } } return best; }

  // ---- the crowd's own light on what stands under it: the night's mood with a little more from above, turned amber with those that burn so
  const mood = new Float64Array(28), H = LIGHTS.way.length, T = LIGHTS.tint.map(c => c.map(v => v * v / 65025)); uGr.value.forEach((v, i) => { const c = T[Math.min(6, Math.max(0, i - 1))]; v.set(c[0], c[1], c[2], i > NG ? .7 : 1); });
  return Object.assign(set, { params: { trip_at: 0, crowd_rise: 0, crowd_feed: 0, crowd_two: 0, crowd_net: 0, crowd_mix: 0, crowd_days: 0, crowd_new: 0, crowd_old: 0, crowd_pick: -1, crowd_hold: 0 }, mood, moodK: 1, stop: 1, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    api: () => ({ hit, at }),
    update(S, t) {
      if (!L.put(S)) return; f.fog(60, 0); const up = S.crowd_rise, fd = Math.min(1, S.crowd_feed) * (1 - Math.min(1, Math.max(0, S.crowd_feed - 1))), calm = Math.min(1, S.crowd_two), d = Math.min(H - 1.001, Math.max(0, S.crowd_days / 5 * (H - 1))), i = Math.floor(d), k = FORM.sm(0, 1, d - i), on = S.crowd_days > .001 ? 1 : 0;
      uA.value.set(up, S.crowd_feed, S.crowd_two, 0); uB.value.set(S.crowd_net, S.crowd_mix, 0, 0); const pk = S.crowd_pick >= 0 ? M.idx[S.crowd_pick] : -1, own = pk >= 0 && node[pk] >= 0 && S.crowd_net > .5 ? N.mod[node[pk]] : 255; uC.value.set(S.crowd_new, S.crowd_old, pk, pk < 0 ? 0 : S.crowd_hold); now.t = t; now.net = S.crowd_net; now.mix = S.crowd_mix; now.calm = calm; B.visible = up > .002; LK.visible = S.crowd_net > .5 && S.crowd_mix < .97; set.stop = 1 - .9 * up;
      for (let m = 0; m < NG; m++) { const v = LIGHTS.fare(m, LIGHTS.way[i]) * (1 - k) + LIGHTS.fare(m, LIGHTS.way[i + 1]) * k; uGr.value[m + 1].w = (1 + on * (1 - S.crowd_mix) * (1.5 * v - .95)) * (own === 255 ? 1 : 1 + S.crowd_hold * (m === own ? .35 : -.72)); }
      const sky = GL.sets.sky && GL.sets.sky.mood; set.moodK = sky && up > .002 ? 1 : 0; if (set.moodK) { mood.set(sky); const a = 2 * up * (1 - .8 * calm) * L.share; mood[25] += a * (.022 + .050 * fd); mood[26] += a * (.030 + .010 * fd); mood[27] += a * (.036 - .020 * fd); }
    } });
};
SETS.lights.even = ['crowd_feed'];   // (the front runs through the crowd at an even pace, not eased)
SETS.lights.world = { unit: 1, at: WORLD.MID, lw: [2, 1.6, -1, -1.4], when: [[MARK.night, MARK.light + 8, .5, 3]] };
