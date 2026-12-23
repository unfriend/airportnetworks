// The ropes (src/notes/twin.md): a disease group's genes as a rope of silk, a thread a gene, its endotypes the strands; it untwists into them, three come forward;
// the heart's rope beside it, the threads both have, the links between the two, the two strands most alike, titin through both. Two groups at a time, any of the thirteen.
// Where a thread runs is worked out in the vertex shader from the params and the time, by the functions below: they are written once, in numbers alone, and read
// both as JavaScript (for the labels and the ray) and, by glsl(), as the shader's own. update() sets some hundred numbers, a strand and a rope at a time.
SETS.twin = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('twin'), M = MUSCLE_DATA, J = M.join, C = M.colours, fx = FX.of(set); fx.gain(1, 1, 1, 1);
  const { sin, cos, abs, min, max, sqrt } = Math, mix = lerp, sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, s01 = x => sst(0, 1, x), c01 = x => clamp(x, 0, 1);
  const MOST = 20, ROOM = 311, STRAY = 48, LINKS = 520, SEG = 56, BITS = 20, f3 = c => `vec3(${c.map(x => x.toFixed(5)).join(', ')})`, HALF = J.rope.half, R0 = J.rope.r, LAY = { twist: 3.9, inner: -6.5, roll: 2.4 };
  const v4s = n => Array.from({ length: n }, () => new THREE.Vector4()), v4 = (...a) => new THREE.Vector4(...a);
  // ---- what the shader is told. A strand (20 a rope): qS where it lies in its rope, its radius, how far out it comes (units of the rope's radius); qM apart, forward, met, its
  // colour when forward; qF apart: how high, how near, two chances; qL light, own light, lit, width. A rope (5 each): ends and radius, bow; across it up and towards you, its turn, its sway;
  // twist, inner twist, frayed ends, how much of it is spun. qW: time, some strand forward, met, titin; qV: shared, the loop of gold, hush, how thick (0 before it has come)
  const qS = v4s(40), qM = v4s(40), qF = v4s(40), qL = v4s(40), qR = v4s(10), qW = v4(), qV = v4(0, 0, 0, 1), qP = v4s(4), qC = v4s(2);
  // ================================================================ where a thread runs ==
  let gX = 0, gY = 0, gZ = 0, gRx = 0, gRy = 0, gRz = 0, gSx = 0, gSy = 0, gSz = 0, gO = 0, gE = 0, gW = 0, gG = 0, fX = 0, fY = 0, fZ = 0;
  // the middle of strand i laid apart: a fan from the rope's left end, in slow water
  function fan(i, u) {
    const Vf = qF[i], Vm = qM[i];
    const s = max(0.0, (u + 0.82) / 1.82), t = qW.x, y0 = Vf.x, ph = Vf.z, an = qW.y * (1.0 - Vm.y);
    const w = s * s, g = s * sqrt(s) * (1.55 - 0.55 * s);
    fX = 0.95 * u - 0.24 * y0 * y0 * w - (0.06 + 0.07 * sin(3.0 * ph)) * w;
    fY = y0 * g * (1.0 + 0.16 * an) + 0.16 * s - (0.24 + 0.07 * sin(ph)) * w * s + s * (0.050 * sin(0.50 * t - 3.0 * s + 2.2 * y0) + 0.022 * sin(0.83 * t - 5.0 * s + ph));
    fZ = Vf.y * g + 0.05 * s - 0.30 * an * min(1.0, 1.6 * s) + s * (0.060 * sin(0.41 * t - 2.6 * s + 1.7 * y0 + 1.0) + 0.030 * sin(0.7 * t - 4.2 * s + 2.0 * ph));
  }
  // a thread at u (-1 one end, 1 the other) in its own rope k and strand i, (ox, oy) its place in the strand; ra, rb: chances; row: its place in the strand opened out
  function place(i, k, u, ox, oy, ra, rb, row) {
    const Vs = qS[i], Vm = qM[i], Va = qR[k], Vb = qR[k + 1], Ve = qR[k + 2], Vh = qR[k + 3], Vk = qR[k + 4];
    const t = qW.x, ai = Vk.y * u, bt = Vk.x * u + Ve.w, ca = cos(ai), sa = sin(ai), cb = cos(bt), sb = sin(bt);
    const en = Vk.z * sst(0.80, 1.0, abs(u)), px = ox * ca - oy * sa, py = ox * sa + oy * ca, fat = 1.0 + en * (0.35 + 0.9 * ra);
    const x0 = Vs.x * (1.0 + 0.25 * en) + px * fat, y0 = Vs.y * (1.0 + 0.25 * en) + py * fat, x1 = x0 * cb - y0 * sb, y1 = x0 * sb + y0 * cb, sx = px * cb - py * sb, sy = px * sb + py * cb;
    const v = 0.5 + 0.5 * u, bow = Vb.w * (u * u - 0.4) + Vh.w * sin(2.1 * u + 0.45 * t + Ve.w), far = Vh.w * sin(1.7 * u - 0.37 * t + 1.0);
    const cr = max(Vs.z, 0.02), ro = sqrt(x0 * x0 + y0 * y0), rl = sqrt(ox * ox + oy * oy) / cr;
    gX = mix(Va.x, Vb.x, v) + Va.w * (x1 * Ve.x + y1 * Vh.x); gY = mix(Va.y, Vb.y, v) + bow + Va.w * (x1 * Ve.y + y1 * Vh.y); gZ = mix(Va.z, Vb.z, v) + far + Va.w * (x1 * Ve.z + y1 * Vh.z);
    gRx = x1 * Ve.x + y1 * Vh.x; gRy = x1 * Ve.y + y1 * Vh.y; gRz = x1 * Ve.z + y1 * Vh.z; gSx = (sx * Ve.x + sy * Vh.x) / cr; gSy = (sx * Ve.y + sy * Vh.y) / cr; gSz = (sx * Ve.z + sy * Vh.z) / cr;
    gO = (0.06 + 0.94 * sst(Vs.w - 1.25 * cr, Vs.w - 0.12 * cr, ro)) * (0.30 + 0.70 * sst(0.45, 0.92, ro)); gE = 0.0;
    if (Vm.x > 0.0) {
      const h1 = Vs.x * cb - Vs.y * sb, h2 = Vs.x * sb + Vs.y * cb; gZ = gZ + Vm.y * Va.w * (1.0 - h1 * Ve.z - h2 * Vh.z);   // (one that comes forward lies on the front of the rope where that is still laid)
      const uf = 1.30 - 2.10 * Vm.x, e = sst(uf, uf + 0.62, u);
      if (e > 0.0) {
        const s = max(0.0, (u + 0.82) / 1.82);
        const am = 0.15 + 0.85 * Vm.x;   // (it spreads as it opens, and does not spring aside at once)
        fan(i, u + 0.02); const tx = fX, ty = fY * am; fan(i, u); fY = fY * am; fZ = fZ * am; const dx = tx - fX, dy = ty - fY, dl = sqrt(dx * dx + dy * dy) + 0.00001;
        // (loose now: a flat skein that turns as it goes, wide here and narrow there, open at its end)
        const al = qF[i].w + 3.4 * u + 0.45 * sin(0.21 * t + 1.3 * u + qF[i].z), wd = 1.0 + 0.22 * sin(3.1 * u + qF[i].z * 2.0) + 0.42 * s * s * s, bx = ox * wd * 1.42, by = oy * wd * 0.84, wa = 0.0060 + 0.014 * s * s, o1 = ox / cr, o2 = oy / cr;   // (neighbours wander together, so that no thread runs through another)
        const b1 = bx * cos(al) - by * sin(al), b2 = bx * sin(al) + by * cos(al), n1 = Va.w * b1 + wa * (sin(5.0 * u + 1.9 * o1 - 1.2 * o2 + 0.3 * t) + 0.25 * (ra - 0.5)), n2 = Va.w * b2 + wa * (sin(4.3 * u + 1.3 * o1 + 2.1 * o2 + 0.4 * t) + 0.25 * (rb - 0.5));
        const hd = Va.w * (1.0 - sst(0.0, 0.55, s));   // (as it leaves the rope it goes on turning for a while)
        let ax = fX - dy / dl * n1, ay = fY + dx / dl * n1 + hd * h1, az = fZ + n2 + hd * h2, nx = -dy / dl * b1 / cr, ny = dx / dl * b1 / cr, nz = b2 / cr; const pk = Vm.y;
        if (pk > 0.0) {
          // (come forward and opened out, a thread beside a thread, held at both ends)
          const q = u - 0.06, h = 0.225, op = sst(-0.80, 0.16, u) * (1.0 - 0.62 * sst(0.30, 1.05, u)) * (1.0 + 0.10 * sin(3.0 * q + 6.3 * rb));
          const kx = 0.04 + 0.88 * u, ky = -0.02 + 0.050 * sin(2.3 * u + 0.4) + row * h * op + 0.9 * (1.0 - op) * n1 + 0.013 * sin(3.4 * u + 6.3 * ra + 0.35 * t) * op, kz = (0.40 + 0.05 * cos(2.0 * u)) * sst(-1.05, -0.10, u) + 0.9 * (1.0 - op) * n2 + 0.065 * op * sin(3.3 * row + 1.8 * u + 0.25 * t) + 0.012 * sin(5.0 * u + 6.3 * rb);
          ax = mix(ax, kx, pk); ay = mix(ay, ky, pk); az = mix(az, kz, pk); nx = mix(nx, 0.0, pk); ny = mix(ny, 0.5 * row, pk); nz = mix(nz, 0.8, pk);
        }
        gX = mix(gX, ax, e); gY = mix(gY, ay, e); gZ = mix(gZ, az, e); gSx = mix(gSx, nx, e); gSy = mix(gSy, ny, e); gSz = mix(gSz, nz, e); gRx = mix(gRx, nx, e); gRy = mix(gRy, ny, e); gRz = mix(gRz, nz, e);
        gO = mix(gO, 0.45 + 0.55 * sst(0.2, 0.9, rl) + 0.4 * pk, e); gE = e;
      }
    }
    if (Vm.z > 0.0) {
      // (the two strands most alike: each comes out of its rope, held there by both its ends, and lays itself round the other)
      const m = Vm.z * (1.0 - sst(0.40, 1.0, abs(u))), sd = k > 2 ? -1.0 : 1.0, th = 7.4 * u + 0.6 + 0.16 * sin(0.3 * t), am = 0.054 * sd, a2 = -6.0 * u, c2 = cos(a2), s2 = sin(a2), o1 = (ox * c2 - oy * s2) / cr, o2 = (ox * s2 + oy * c2) / cr;
      gX = mix(gX, 0.92 * u, m); gY = mix(gY, 0.03 * sin(2.6 * u + 0.25 * t) + am * cos(th) + 0.052 * o1, m); gZ = mix(gZ, 0.32 + am * sin(th) + 0.052 * o2, m);
      gSx = mix(gSx, 0.0, m); gSy = mix(gSy, o1, m); gSz = mix(gSz, o2, m); gRx = mix(gRx, 0.0, m); gRy = mix(gRy, 0.7 * sd * cos(th) + 0.5 * o1, m); gRz = mix(gRz, 0.7 * sd * sin(th) + 0.5 * o2, m); gO = mix(gO, 0.18 + 0.82 * sst(0.55, 1.45, sqrt((sd * cos(th) + o1) * (sd * cos(th) + o1) + (sd * sin(th) + o2) * (sd * sin(th) + o2))), m);
    }
  }
  // a gene's thread: in its own rope (i, k), or, if the other group has the gene too (j not below 0: its strand there, l that rope), out of the one, across, and into the other; kind 2: titin.
  // Both ropes have the gene; as qV.x goes from 0 to 1 each lets go of its half from its free end inwards, and where the two meet, at uc, they are one thread
  function thread(i, k, j, l, u0, ox, oy, ra, rb, row, o2x, o2y, uc, kind) {
    const Vk = qR[k + 4]; const u = mix(1.0, u0 * (1.0 - 0.055 * Vk.z * ra * (abs(kind) > 1.5 ? 1.0 - qW.w : 1.0)), clamp(Vk.w * 1.45 - 0.45 * rb, 0.0, 1.0));
    place(i, k, u, ox, oy, ra, rb, row); gW = 0.0; gG = 0.0;
    if (j < 0) return;
    const gold = abs(kind) > 1.5 ? sst(0.0, 0.6, qW.w) : 0.0, h = clamp(qV.x * 1.9 - 0.9 * ra, 0.0, 1.0) * qC[1].w * (1.0 - qC[0].w * (1.0 - sst(0.0, 0.01, qM[i].z * qM[j].z)));
    if (h > 0.0) {
      const d = 0.62 + 0.16 * rb, way = (k > 2 ? -1.0 : 1.0) * (kind < 0.0 ? -1.0 : 1.0), c = mix(way * (1.05 + d), uc, h * h * (3.0 - 2.0 * h)), w0 = sst(c - d, c + d, u), w = way > 0.0 ? w0 : 1.0 - w0;
      if (w > 0.0) {
        // (it first comes up to the side of its rope that faces the other and rides there, so that it leaves along it and not across)
        const Vm = qM[i], Vn = qM[j], Vd = qR[k + 2], Ve = qR[l + 2], Vg = qR[k + 3], Vh = qR[l + 3]; const f1 = way > 0.0 ? sst(c - d, c - 0.30 * d, u) : 1.0 - sst(c + 0.30 * d, c + d, u), f2 = way > 0.0 ? 1.0 - sst(c + 0.30 * d, c + d, u) : sst(c - d, c - 0.30 * d, u), sd = k > 2 ? 1.0 : -1.0, e1 = f1 * (1.0 - Vm.z), e2 = f2 * (1.0 - Vn.z), zz = 1.5 * (rb - 0.42);
        const Va = qR[k], Vb = qR[k + 1], Vo = qR[l], Vp = qR[l + 1]; const v = 0.5 + 0.5 * u, cc = u * u - 0.4, no = 1.0 / sqrt(1.0 + zz * zz), n1 = sd * no, n2 = zz * no;
        const ax = mix(gX, mix(Va.x, Vb.x, v) + 1.03 * Va.w * (n1 * Vd.x + n2 * Vg.x), e1), ay = mix(gY, mix(Va.y, Vb.y, v) + Vb.w * cc + 1.03 * Va.w * (n1 * Vd.y + n2 * Vg.y), e1), az = mix(gZ, mix(Va.z, Vb.z, v) + 1.03 * Va.w * (n1 * Vd.z + n2 * Vg.z), e1), bx = gRx, by = gRy, bz = gRz, cx = gSx, cy = gSy, cz = gSz, ao = mix(gO, 1.0, e1);
        place(j, l, u, o2x, o2y, ra, rb, row); const ar = 4.0 * w * (1.0 - w); gO = mix(gO, 1.0, e2);
        gX = mix(gX, mix(Vo.x, Vp.x, v) + 1.03 * Vo.w * (n2 * Vh.x - n1 * Ve.x), e2); gY = mix(gY, mix(Vo.y, Vp.y, v) + Vp.w * cc + 1.03 * Vo.w * (n2 * Vh.y - n1 * Ve.y), e2); gZ = mix(gZ, mix(Vo.z, Vp.z, v) + 1.03 * Vo.w * (n2 * Vh.z - n1 * Ve.z), e2);
        const end = sst(0.25, 1.0, way * u) * (1.0 - h * h);   // (a free end on its way over trails behind and curls towards you)
        gX = mix(ax, gX, w) - way * end * ar * (0.10 + 0.42 * rb); gY = mix(ay, gY, w) + end * ar * 0.10 * (ra - 0.5); gZ = mix(az, gZ, w) + ar * ((0.02 + 0.22 * (ra - 0.4)) * (1.0 - 0.8 * qW.z) + end * (0.10 + 0.25 * ra)); gRx = mix(bx, gRx, w); gRy = mix(by, gRy, w); gRz = mix(bz, gRz, w); gSx = mix(cx, gSx, w); gSy = mix(cy, gSy, w); gSz = mix(cz, gSz, w); gO = mix(mix(ao, gO, w), 1.0, ar); gW = w;
      }
    }
    if (gold > 0.0) {
      // (along the one rope, on its skin and never behind it for long, round in a loop, and back along the other)
      const Va = qR[k], Vb = qR[k + 1], Ve = qR[k + 2], Vh = qR[k + 3]; const lp = qV.y, x = mix(u, clamp((u + 1.0) / 0.80 - 1.0, -1.0, 1.0), lp), arc = lp * max(0.0, (u - 0.60) / 0.40), q = 1.5708 * arc, th = 1.45 + 2.5 * x + (k > 2 ? 0.5 : 0.0), r = Va.w * 1.03 * (1.0 - 0.9 * arc), v = 0.5 + 0.5 * x, g = gold * (1.0 - gE), c = cos(th), s = sin(th), my = 0.5 * (qR[1].y + qR[1].w * 0.6 + qR[6].y + qR[6].w * 0.6);
      const ex = mix(Va.x, Vb.x, v) + r * (c * Ve.x + s * Vh.x) + 0.15 * sin(q), ey = mix(mix(Va.y, Vb.y, v) + Vb.w * (x * x - 0.4) + Vh.w * sin(2.1 * x + 0.45 * qW.x + Ve.w), my, 1.0 - cos(q)) + r * (c * Ve.y + s * Vh.y), ez = mix(Va.z, Vb.z, v) + Vh.w * sin(1.7 * x - 0.37 * qW.x + 1.0) + r * (c * Ve.z + s * Vh.z) + 0.06 * sin(2.0 * q);
      gX = mix(gX, ex, g); gY = mix(gY, ey, g); gZ = mix(gZ, ez, g); gRx = mix(gRx, c * Ve.x + s * Vh.x, g); gRy = mix(gRy, c * Ve.y + s * Vh.y, g); gRz = mix(gRz, c * Ve.z + s * Vh.z, g); gSx = gRx; gSy = gRy; gSz = gRz; gO = mix(gO, 1.0, g); gG = g;
    }
  }
  // the same as the shader's: vectors begin with V, every other name is a number
  const glsl = (f, sig) => `void ${sig} ${String(f).replace(/^[^{]*/, '').replace(/\b(?:const|let)\s+(?=V)/g, 'vec4 ').replace(/\b(?:const|let)\s+/g, 'float ')}`;
  const uni = { qS: { value: qS }, qM: { value: qM }, qF: { value: qF }, qL: { value: qL }, qR: { value: qR }, qW: { value: qW }, qV: { value: qV }, qP: { value: qP }, qC: { value: qC } };
  const PATH = `uniform highp vec4 qS[40], qM[40], qF[40], qL[40], qR[10], qW, qV, qP[4], qC[2];
float gX, gY, gZ, gRx, gRy, gRz, gSx, gSy, gSz, gO, gE, gW, gG, fX, fY, fZ;
float sst(float a, float b, float x) { x = clamp((x - a) / (b - a), 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
${glsl(fan, 'fan(int i, float u)')}
${glsl(place, 'place(int i, int k, float u, float ox, float oy, float ra, float rb, float row)')}
${glsl(thread, 'thread(int i, int k, int j, int l, float u0, float ox, float oy, float ra, float rb, float row, float o2x, float o2y, float uc, float kind)')}
`, OWN = `attribute vec4 iS, iO, iX, iC;
void ran(float u) { int i = int(iS.x + 0.5), j = iS.w == 0.0 || iS.w > 2.5 ? -1 : int(iX.x + 0.5); thread(i, i < 20 ? 0 : 5, j, i < 20 ? 5 : 0, u, iO.x, iO.y, iO.z, iO.w, iS.z, iX.y, iX.z, iX.w, iS.w); }
`;

  // ==================================================================== the threads ==
  const strip = (() => { const p = [], ix = []; for (let q = 0; q <= SEG; q++) { for (const x of [-1, 0, 1]) p.push(2 * q / SEG - 1, x, 0); if (q < SEG) for (const a of [3 * q, 3 * q + 1]) ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } return { p, ix }; })();
  const ropeOf = () => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(strip.p, 3)); g.setIndex(strip.ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    for (const k of ['iS', 'iO', 'iX']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(4 * (ROOM + STRAY)), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Uint8Array(4 * (ROOM + STRAY)), 4, true));
    const m = FX.solid(set, { geo: g, rough: 0.62, side: THREE.DoubleSide, uniforms: uni,
      head: 'varying vec4 vT, vS, vE; varying highp vec4 vX;\n#ifdef FX_ROPE\n' + PATH + OWN + '#endif',
      move: `
  float u = position.x, hair = iS.w > 2.5 ? 1.0 : 0.0, s = u * 0.5 + 0.5; int I = int(iS.x + 0.5); vec4 L = qL[I]; if (hair > 0.5) u = iX.x + iX.y * s;
  // (a little further on first, then here: a loop, so that a driver makes that long path once and not twice)
  float haze = 1.0; vec3 Q = vec3(0.0); for (int q = 1; q >= 0; q--) { ran(u + 0.012 * float(q)); if (q == 1) { Q = vec3(gX, gY, gZ); if (hair > 0.5) { float z = s + 0.012 / iX.y; Q += normalize(vec3(gRx, gRy, gRz) + 1e-4) * (iX.z * z * (1.6 - 0.75 * z)); } } }
  vec3 P = vec3(gX, gY, gZ), NR = vec3(gRx, gRy, gRz), NS = vec3(gSx, gSy, gSz); float ao = gO, open = gE, over = gW, gold = gG;
  if (hair > 0.5) P += normalize(NR + 1e-4) * (iX.z * s * (1.6 - 0.75 * s));
  vec3 T = normalize(Q - P + vec3(1e-6, 0.0, 0.0)), E = normalize(fxEye() - P), S = cross(E, T); S /= max(length(S), 0.05); vec3 F = cross(T, S);
  float kd = abs(iS.w), both = kd > 0.5 && hair < 0.5 ? clamp(qV.x * 1.9 - 0.9 * iO.z, 0.0, 1.0) * qC[1].w * (1.0 - qC[0].w * (1.0 - step(1e-4, qM[I].z * qM[int(max(iX.x, 0.0) + 0.5)].z))) : 0.0, ar = 4.0 * over * (1.0 - over), white = both * smoothstep(0.25, 0.97, ar) * (1.0 - gold) * step(kd, 1.5);
  int kp = I < 20 ? 0 : 5; float wd = qR[kp].w * 0.0425 * L.w * (0.86 + 0.28 * iO.w) * (1.0 + 0.10 * sin(7.0 * u + 6.3 * iO.z)); wd *= 1.0 - (0.18 + 0.42 * qV.z) * both; wd = mix(wd, 0.0078 * min(1.0, 9.6 * qR[kp].w), gold);
  if (hair > 0.5) wd = 0.00085 * (1.0 - 0.8 * s) * L.w; else wd *= 1.0 - 0.75 * (1.0 - gold) * qR[kp + 4].z * smoothstep(0.965, 1.0, abs(position.x)); wd *= qV.w;
  float px = fxWide(fxClip(P)), wide = max(wd, 0.65 * px); vE.w = min(1.0, wd / wide);
  p = P + S * (position.y * wide) + E * (wide * (1.0 - 1.3 * abs(position.y)));   // (a ridge, not a band: two threads that touch part along a line between them)
  vec3 col = iC.rgb * iC.rgb, own = qC[I < 20 ? 0 : 1].rgb, his = qC[I < 20 ? 1 : 0].rgb; col = mix(col, his * (0.8 + 0.4 * iO.w), over); { vec4 pm = qM[I]; if (pm.y > 0.0 && pm.w > -0.5) col = mix(col, qP[int(pm.w + 0.5)].rgb * (0.72 + 0.56 * iO.w), 0.75 * pm.y * open); }
  float run = I < 20 ? 0.25 * (u + 1.0) : 1.0 - 0.25 * (u + 1.0), gl1 = gold * smoothstep(0.0, 0.10, qW.w * 1.35 - 0.25 - run); float hush = mix(L.x, 1.0 - 0.55 * qV.z, both); hush = mix(hush, 1.0, gold); vec3 pale = vec3(1.0, 0.95, 0.88); col = mix(col, pale * 0.9, white); if (kd > 1.5 && hair < 0.5) col = mix(col, ${f3(FX.lin(C.titin))}, max(gold, 0.9));
  vCol.rgb = col * mix(0.40, 1.0, hush); haze = mix(0.22, 1.0, hush); float gl = max(L.y, 0.0); vE.rgb = col * (gl + 0.30 * both * (1.0 - white) + 0.12 * gold + 0.75 * gl1) + pale * (0.26 * white); vE.rgb *= mix(1.0, 0.8 + 0.4 * ao, 0.5);
  float loose = max(open, max(ar, gold)); vec3 K1 = uKey; float turned = dot(normalize(NR + 1e-4), K1), sun = mix(smoothstep(-0.35, 0.55, turned), smoothstep(-0.9, 0.5, dot(normalize(NS + 1e-4), K1)), loose); ao = clamp(ao, 0.0, 1.0);
  vBake = vec4(ao, sun * mix(0.25, 1.0, ao), 0.0, 0.0); n = normalize(F * 0.55 + normalize(NS + 1e-4) * mix(0.62, 0.45, loose) + normalize(NR + 1e-4) * 0.35 * (1.0 - loose));
  vT = vec4(T, position.y); vS = vec4(S, iO.w); vX = vec4(u * 0.95 / max(wd, 1e-4), wide / px, hair, mix(0.4, 1.0, hush));`,
      last: 'vOn = haze;',   // (it comes and goes by how thick its threads are, never darkened: qV.w)
      body: `
  { vec3 T = normalize(vT.xyz), S = vS.xyz, N0 = m.n; float x = vT.w, ro = sqrt(max(1.0 - 0.86 * x * x, 0.0));
    // fine filaments, as far as there is room for them
    float near = smoothstep(2.0, 6.5, vX.y), a = asin(clamp(x, -1.0, 1.0)), z = vX.x * 0.16 + vS.w * 31.0, w = 0.35 * sin(z * 0.23), f1 = sin(4.0 * a + z + w) * 0.6 + sin(7.0 * a + 1.7 * z + 2.0 * w + 1.0) * 0.4, f2 = sin(15.0 * a + 2.6 * z + 3.0 * w) * smoothstep(6.0, 14.0, vX.y), fil = near * (f1 + 0.6 * f2);
    m.n = normalize(N0 * ro + S * (0.80 * x + 0.20 * fil));
    float edge = mix(1.0, 0.45 + 0.55 * ro, smoothstep(1.2, 3.0, vX.y)); m.open *= edge; m.sun *= mix(1.0, edge, 0.6); m.col *= 1.0 + 0.24 * fil;
    // silk: a tight sheen where the thread runs square to the light and the eye, each thread a little off from the next
    vec3 T1 = normalize(T + m.n * ((vS.w - 0.5) * 0.30 + 0.05 * sin(vX.x * 0.031 + 7.0 * vS.w) + 0.13 * fil)), H1 = normalize(uKey + V), L2 = vec3(0.836, 0.214, -0.505), H2 = normalize(L2 + V);
    float d1 = dot(T1, H1), d2 = dot(T1, H2), up = clamp(dot(m.n, uKey) * 1.3 + 0.25, 0.0, 1.0), rim = clamp(dot(m.n, L2) * 1.1 + 0.35, 0.0, 1.0);
    float s1 = exp2(-d1 * d1 * 55.0) * up * m.sun, s0 = exp2(-d1 * d1 * 7.0) * up * m.sun, s2 = exp2(-d2 * d2 * 16.0) * rim * rim * m.open;
    vec3 tint = sqrt(max(m.col, 0.0)); m.emi = vE.rgb * (0.35 + 0.65 * ro) + (mix(tint, vec3(1.0), 0.35) * uKeyC * (0.55 * s1) + tint * uKeyC * (0.16 * s0)) * uGain.z * vX.w + tint * vec3(0.55, 0.72, 1.0) * (0.42 * s2) * vX.w;
    m.col = mix(m.col * m.col * 1.1, m.col, 0.35 + 0.65 * m.open); }`,
      defines: {} });
    m.vertexShader = '#define FX_ROPE 1\n' + m.vertexShader; m.vertexShader = m.vertexShader.replace('vec3 p = position, n = normal;', 'vec3 p = position, n = vec3(0.0, 0.0, 1.0);');
    m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR > 0\.5 \? [^\n]*/, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(mix(vec3(0.022, 0.020, 0.019), c, vOn)), 1.0) : vec4(fxFin(mix(vBk, c, vOn)), vE.w);'); m.alphaToCoverage = true;
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; set.group.add(e); return e;
  };
  const ROPE = [ropeOf(), ropeOf()];
  // ---- a bead a gene, few of them seen at a time: those of a strand come forward, those both groups have, those of the two strands that meet
  const BEAD = ROPE.map((e, r) => {
    const b = FX.beads(set, ROOM, { rough: 0.35, coat: 0.6, minPx: 0.7, glow: 1.0, uniforms: uni, head: '#ifdef FX_ROPE\n' + PATH + OWN + '#endif', move: `
  { int I = int(iS.x + 0.5); vec4 Mm = qM[I]; float kd = abs(iS.w), both = kd > 0.5 ? clamp(qV.x * 1.9 - 0.9 * iO.z, 0.0, 1.0) * qC[1].w * (1.0 - qC[0].w * (1.0 - step(1e-4, Mm.z * qM[int(max(iX.x, 0.0) + 0.5)].z))) : 0.0, tt = kd > 1.5 ? 1.0 : 0.0, met = Mm.z > 0.0 ? qW.z : 0.0;
    float u = mix(iS.y, iX.w + (iO.w - 0.5) * 0.30, both); ran(u); P = vec3(gX, gY, gZ); float fw = Mm.y * gE * smoothstep(0.45, 1.0, Mm.y);
    r = 0.0098 * (0.85 + 0.35 * iO.z) * max(fw, 0.0) * (iPos.w > 0.5 ? 1.45 : 1.0); r = max(r, 0.0118 * smoothstep(0.75, 1.0, both) * (1.0 - 0.72 * qW.z * (met > 0.0 ? 0.0 : 1.0)) * (1.0 - 0.30 * qV.z)); r = max(r, 0.0128 * met * step(0.5, kd)); r *= qV.w;
    if (both > 0.5 && I > 19) r = 0.0;   // (one bead a gene: the first rope has it. Asked here, so that both ropes' beads are one program)
    vec3 c0 = iC.rgb * iC.rgb; if (Mm.w > -0.5) c0 = mix(c0, qP[int(Mm.w + 0.5)].rgb, Mm.y); col = mix(c0, vec3(0.95, 0.90, 0.82), max(both, 0.35)); col = mix(col, ${f3(FX.lin(C.titin))}, tt); lit = 0.10 + 0.35 * both; on = r > 0.0 ? 1.0 : 0.0; }` });
    for (const k of ['iS', 'iO', 'iX', 'iC']) b.geometry.setAttribute(k, e.geometry.attributes[k]); for (const x of [b].concat(b.children)) if (x.material) x.material.vertexShader = '#define FX_ROPE 1\n' + x.material.vertexShader; set.group.add(b); return b;
  });
  // ---- the links between the two: bowed threads of light, gene to gene, that hang between the ropes as a veil. iA: a gene's strand and place in the one, iB in the other
  const KNOTS = 420, SKIN = `uniform highp vec4 qLink;
vec3 skin(int k, float u, float a) { vec4 A = qR[k], B = qR[k + 1]; float sd = k > 2 ? 1.0 : -1.0; return mix(A.xyz, B.xyz, 0.5 + 0.5 * u) + vec3(0.0, B.w * (u * u - 0.4) + qR[k + 3].w * sin(2.1 * u + 0.45 * qW.x + qR[k + 2].w), qR[k + 3].w * sin(1.7 * u - 0.37 * qW.x + 1.0)) + (1.03 * A.w) * (sd * cos(a) * qR[k + 2].xyz + sin(a) * qR[k + 3].xyz); }
`;
  const VEIL = FX.links(set, LINKS * BITS, { light: 0.62, minPx: 0.9, maxPx: 3, pulse: [0.16, 1, 900, 5.5], uniforms: uni, head: '#ifdef FX_ROPE\n' + PATH + SKIN + '#endif', move: `
  { float known = iAux.w > 0.5 ? 1.0 : 0.0, rn = iAux.z, r2 = fract(rn * 7.31), o = iAux.w > 0.5 ? (iAux.w - 0.75) * 4.0 : iAux.w * 2.0, gr = known > 0.5 ? clamp(qLink.x * 1.7 - 0.7 * o, 0.0, 1.0) : clamp(qLink.y * 2.4 - 1.4 * o, 0.0, 1.0); gr = gr * gr * (3.0 - 2.0 * gr);
    // (a line runs along its rope first, then over with its neighbours, so that they hang as one cloth with folds; iA.x: where it goes over)
    vec3 P0 = skin(0, iA.w, iA.y), P3 = skin(5, iB.w, iB.y); float um = iA.x, dy = P0.y - P3.y, fold = 0.17 * sin(5.2 * um + 0.6 + 0.22 * uT) + 0.07 * sin(11.0 * um - 0.31 * uT + 1.0) + 0.05 * (r2 - 0.5), lean = 0.15 + 0.07 * sin(4.0 * um + 0.25 * uT);
    vec3 P1 = vec3(um - lean, P0.y - 0.16 * dy, 0.10 * iA.y + 1.2 * fold), P2 = vec3(um + lean, P3.y + 0.16 * dy, 0.10 * iB.y + 1.2 * fold); s2 = min(s2, vec2(gr));
    vec2 k0 = s2, k1 = 1.0 - s2; A = P0 * (k1.x * k1.x * k1.x) + P1 * (3.0 * k1.x * k1.x * k0.x) + P2 * (3.0 * k1.x * k0.x * k0.x) + P3 * (k0.x * k0.x * k0.x); B = P0 * (k1.y * k1.y * k1.y) + P1 * (3.0 * k1.y * k1.y * k0.y) + P2 * (3.0 * k1.y * k0.y * k0.y) + P3 * (k0.y * k0.y * k0.y); Ta = B - A; Tb = Ta;
    float sm = s2.x; vec3 lil = vec3(0.62, 0.58, 1.0); col = mix(mix(qC[0].rgb + 0.05, lil, smoothstep(0.0, 0.35, sm)), mix(lil, qC[1].rgb + 0.05, smoothstep(0.65, 1.0, sm)), step(0.5, sm));
    w2 = vec2(known > 0.5 ? 0.0019 : 0.0013); light = s2.y - s2.x < 1e-4 ? 0.0 : (known > 0.5 ? mix(0.55, 0.36, qLink.y) * (1.0 - iCol.r * qLink.y) : 0.07 + 0.12 * rn * rn) * qLink.z; }` });
  // ... and a point of light at each gene that has any
  const KNOT = FX.glow(set, KNOTS, { light: 0.9, fall: 10, uniforms: uni, head: '#ifdef FX_ROPE\n' + PATH + SKIN + '#endif', move: `
  { int kk = iPos.x < 0.5 ? 0 : 5; P = skin(kk, iPos.y, iPos.z); col = mix(qC[iPos.x < 0.5 ? 0 : 1].rgb, vec3(0.9, 0.85, 1.0), 0.45); light *= (iCol.r > 0.5 ? qLink.x : qLink.y * iCol.g) * (1.0 - iCol.b * qLink.y) * qLink.z; }` });
  const qLink = v4(0, 0, 1, 0); for (const x of [VEIL, KNOT].concat(VEIL.children)) { x.material.uniforms.qLink = { value: qLink }; x.material.vertexShader = '#define FX_ROPE 1\n' + x.material.vertexShader; } set.group.add(VEIL, KNOT);

  // ================================================================== the genes ==
  const RND = (i, s = 0) => { let h = Math.imul(i + 1, 374761393) + Math.imul(s + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  // (as MUSCLE_DATA lays the two of the story: round strands pushed together, the largest in the middle)
  function laid(g) {
    if (g === M.MUSCLE) return M.ropes.muscle; if (g === M.HEART) return M.ropes.heart;
    const S = M.strands[g], n = S.length, genes = [], strand = [], first = [], count = S.map(e => e.genes.length), cx = new Float32Array(n), cy = new Float32Array(n), cr = new Float32Array(n), all = count.reduce((a, b) => a + b, 0);
    S.forEach((e, s) => { first.push(genes.length); for (const i of e.genes) { genes.push(i); strand.push(s); } }); count.map((c, s) => s).sort((a, b) => count[b] - count[a] || a - b).forEach((s, k) => { cr[s] = 0.84 * sqrt(count[s] / all); const a = k * 2.39996, r = 0.62 * sqrt(k / n); cx[s] = r * cos(a); cy[s] = r * sin(a); });
    for (let it = 0; it < 240; it++) { for (let a = 0; a < n; a++) { cx[a] *= 0.985; cy[a] *= 0.985; } for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { const x = cx[a] - cx[b], y = cy[a] - cy[b], d = Math.hypot(x, y) || 1e-3, q = cr[a] + cr[b] - d; if (q > 0) { const k = 0.5 * q / d; cx[a] += k * x; cy[a] += k * y; cx[b] -= k * x; cy[b] -= k * y; } } }
    let R = 0; for (let a = 0; a < n; a++) R = max(R, Math.hypot(cx[a], cy[a]) + cr[a]); for (let a = 0; a < n; a++) { cx[a] /= R; cy[a] /= R; cr[a] /= R; }
    const ox = new Float32Array(genes.length), oy = new Float32Array(genes.length); genes.forEach((q, k) => { const s = strand[k], j = k - first[s], r = 0.86 * cr[s] * sqrt((j + 0.5) / count[s]), a = j * 2.39996; ox[k] = r * cos(a); oy[k] = r * sin(a); });
    return { g, genes, strand, n, first, count, cx, cy, cr, ox, oy };
  }
  // shared genes in the order they are named: those most people have heard of first
  const FAME = ['TTN', 'MYH7', 'LMNA', 'RYR2'], famed = q => { if (!famed.L) { const L = FAME.map(s => M.ix.get(s)).filter(g => now.both.includes(g)); famed.L = L.concat(now.both.filter(g => !L.includes(g))); } return famed.L[q]; };
  const now = { a: -1, b: -1, D: [null, null], S: [null, null], picks: [0, 0, 0], names: [], own: -1, met: [-1, -1], both: [], order: [], links: [0, 0, 0], delay: new Float32Array(MOST) };
  const tone = (c, s, k) => { const a = RND(s, 3) - 0.5, b = RND(k, 5) - 0.5, q = new THREE.Color().setRGB(c[0], c[1], c[2]).offsetHSL((c[0] > c[2] ? 0.028 : 0.070) * a + 0.010 * b, 0, 0), l = 1 + 0.42 * (RND(s, 9) - 0.42) + 0.30 * b, p = max(0, a) * 0.10; return [q.r, q.g, q.b].map(x => Math.round(255 * sqrt(clamp((x + p * (1 - x)) * l, 0, 1)))); };
  // the links between proteins, in whatever tissue, as MUSCLE_DATA.cross counts them: [gene of the one, gene of the other, 0: each in the module of the one alone; 1: and each a
  // known gene of the one alone; 2: two such known genes, but one of them now in both modules: a line that goes again when all come]
  function pairs(ga, gb) {
    const G = M.genes, W = new Uint8Array(G.length), Z = new Uint8Array(G.length), seen = new Map(), side = x => (x >> ga & 1 ? (x >> gb & 1 ? 0 : 1) : x >> gb & 1 ? 2 : 0); G.forEach((e, i) => { W[i] = side(e.groups); Z[i] = side(e.seed); });
    const take = E => { for (let q = 0; q < E.length; q += 2) { const a = E[q], b = E[q + 1], w = W[a] + W[b] === 3 && W[a] > 0 && W[b] > 0, z = Z[a] + Z[b] === 3 && Z[a] > 0 && Z[b] > 0; if (!w && !z) continue; const h = (w ? W[a] : Z[a]) === 1 ? a * 4096 + b : b * 4096 + a; if (!seen.has(h)) seen.set(h, w ? (z ? 1 : 0) : 2); } };
    if (ga === M.MUSCLE && gb === M.HEART) { take(M.cross.all); take(M.cross.known); } else M.layers.forEach((l, k) => { if (l.cat === 'ppi') take(M.links(k)); });
    return [...seen].map(([h, z]) => [Math.floor(h / 4096), h % 4096, z, RND(h, 1)]).sort((p, q) => (q[2] > 0) - (p[2] > 0) || p[3] - q[3]).slice(0, LINKS);
  }
  function group(ga, gb) {
    now.a = ga; now.b = gb; const G = M.genes, D = now.D = [laid(ga), laid(gb)], S = now.S = [M.strands[ga], M.strands[gb]], ix = D.map(d => new Map(d.genes.map((g, k) => [g, k]))), TTN = M.ix.get('TTN'), heat = M.visits(ga), same = ga === gb;
    now.both = same ? [] : D[0].genes.filter(g => ix[1].has(g)); const nb = now.both.length;
    // where each shared thread goes over, spread along the ropes, no two neighbours the same way
    const over = new Map(); now.both.map((g, i) => [RND(i, 21) + i * 0.0001, g]).sort((a, b) => a[0] - b[0]).forEach(([, g], q) => over.set(g, { u: nb > 1 ? 0.46 * (2 * (q + 0.7 * (RND(q, 22) - 0.5)) / (nb - 1) - 1) : 0, way: 1, rb: RND(g, 2) })); famed.L = null; if (!same) [2, 1, 3, 0].forEach((q, i) => { const e = over.get(famed(i)); if (e) { e.u = 0.27 * q - 0.40; e.rb = q % 2 ? 0.94 : 0.06; } });
    // the two strands that have most in common
    { const T = new Uint16Array(MOST * MOST); for (const g of now.both) T[MOST * D[0].strand[ix[0].get(g)] + D[1].strand[ix[1].get(g)]]++; let q = -1, top = 0; T.forEach((n, i) => { if (n > top) { top = n; q = i; } }); now.met = q < 0 ? [-1, -1] : [Math.floor(q / MOST), q % MOST]; }
    { let q = 0; const m = now.both.filter(g => D[0].strand[ix[0].get(g)] === now.met[0] && D[1].strand[ix[1].get(g)] === now.met[1]); for (const g of m.sort((a, b) => over.get(a).u - over.get(b).u)) { over.get(g).u = m.length > 1 ? 0.44 * (2 * q / (m.length - 1) - 1) : 0; q++; } now.meet = m; }
    // the three that come forward: the story's own, else the three with most known genes
    now.picks = ga === M.MUSCLE ? M.PICKS.map(c => S[0].findIndex(e => e.c === c)) : S[0].map((e, s) => [e.genes.filter(i => G[i].seed >> ga & 1).length + 0.01 * e.genes.length, s]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    // the links' ends: a gene has one place along its rope, near the middle of the places its partners have
    const P = pairs(ga, gb), at = [new Map(), new Map()]; P.forEach((p, i) => { if (!at[0].has(p[0])) at[0].set(p[0], 0); if (!at[1].has(p[1])) at[1].set(p[1], 0); });
    const spread = (m, key, s) => { const L = [...m.keys()].sort((a, b) => key(a) - key(b)); L.forEach((g, i) => m.set(g, 0.84 * (2 * (i + 0.8 * RND(g, s)) / max(1, L.length) - 1))); }; spread(at[0], g => RND(g, 31), 32); for (let r = 0; r < 5; r++) for (const w of [1, 0]) { const sum = new Map(); for (const p of P) { const e = sum.get(p[w]) || [0, 0]; e[0] += at[1 - w].get(p[1 - w]); e[1]++; sum.set(p[w], e); } spread(at[w], g => sum.get(g)[0] / sum.get(g)[1] + 0.30 * (RND(g, 33 + w) - 0.5), 34 + w); }
    for (let r = 0; r < 2; r++) {
      const d = D[r], o = D[1 - r], A = ROPE[r].geometry.attributes, col = FX.lin(M.groups[d.g].col), n = d.genes.length; qC[r].set(col[0], col[1], col[2], 1);
      for (let s = 0; s < MOST; s++) { const on = s < d.n, i = 20 * r + s; qS[i].set(on ? d.cx[s] : 0, on ? d.cy[s] : 0, on ? d.cr[s] : 0.1, on ? Math.hypot(d.cx[s], d.cy[s]) + d.cr[s] : 1); }
      for (let k = 0; k < n; k++) {
        const g = d.genes[k], s = d.strand[k], q = over.get(g), j = q ? ix[1 - r].get(g) : -1, u = at[r].has(g) ? at[r].get(g) : 1.5 * RND(g, 41) - 0.75;
        A.iS.array.set([20 * r + s, u, 0, q ? q.way * (g === TTN ? 2 : 1) : 0], 4 * k); A.iO.array.set([d.ox[k], d.oy[k], RND(g, 1), q ? q.rb : RND(g, 2)], 4 * k); A.iX.array.set(q ? [20 * (1 - r) + o.strand[j], o.ox[j], o.oy[j], q.u] : [-1, 0, 0, 0], 4 * k); A.iC.array.set([...tone(col, s + 40 * d.g, g), 255], 4 * k); BEAD[r].at.iPos[4 * k + 3] = 0.1;
      }
      // a strand opened out: the known genes that are named lie outermost, so that their names stand clear
      for (let s = 0; s < d.n; s++) {
        const L = Array.from({ length: d.count[s] }, (_, q) => d.first[s] + q).sort((a, b) => (G[d.genes[b]].seed >> d.g & 1) - (G[d.genes[a]].seed >> d.g & 1) || (d.genes[b] === TTN) - (d.genes[a] === TTN) || heat[d.genes[b]] - heat[d.genes[a]] || a - b), c = L.length, top_ = L.slice(0, min(5, c)), rest = L.slice(top_.length).sort((a, b) => RND(a, 51) - RND(b, 51)), rows = Array(c), slots = [0, c - 1, 1, c - 2, 2].slice(0, top_.length);
        slots.forEach((x, q) => { rows[x] = top_[q]; }); for (let x = 0; x < c; x++) if (rows[x] === undefined) rows[x] = rest.pop();
        rows.forEach((k, x) => { A.iS.array[4 * k + 2] = c > 1 ? 1 - 2 * (x + 0.9 * (RND(k, 52) - 0.5)) / (c - 1) : 0; }); if (!r) { now.names[s] = top_.map((k, q) => ({ k, up: slots[q] < c / 2 })); const X = [0.10, -0.06, 0.52, 0.38, -0.24]; top_.forEach((k, q) => { A.iS.array[4 * k + 1] = X[q] + 0.05 * (RND(k, 53) - 0.5); BEAD[r].at.iPos[4 * k + 3] = 1; }); }
      }
      // loose fibres: each follows a thread of the rope's skin for a while and stands off it
      const outer = []; for (let k = 0; k < n; k++) if (Math.hypot(d.ox[k], d.oy[k]) > 0.6 * d.cr[d.strand[k]]) outer.push(k); const hairs = min(STRAY, Math.round(14 + 0.13 * n));
      for (let q = 0; q < hairs; q++) { const k = outer[Math.floor(RND(q, 61 + r) * outer.length)], w = 4 * (n + q), e = 4 * k; for (let c = 0; c < 4; c++) { A.iO.array[w + c] = A.iO.array[e + c]; A.iC.array[w + c] = A.iC.array[e + c]; } A.iS.array.set([A.iS.array[e], 0, A.iS.array[e + 2], 3], w); A.iX.array.set([1.7 * RND(q, 62) - 0.95, (0.10 + 0.16 * RND(q, 63)) * (RND(q, 64) < 0.5 ? -1 : 1), 0.012 + 0.030 * RND(q, 65) * RND(q, 66), 0], w); }
      ROPE[r].geometry.instanceCount = n + hairs; BEAD[r].geometry.instanceCount = n; for (const k of ['iS', 'iO', 'iX', 'iC']) A[k].needsUpdate = true; BEAD[r].sent();
    }
    // the fan: the strands from top to bottom as they lie where the rope opens, so that they cross as little as they can; uneven gaps; one after another
    { const d = D[0], b = -0.70 * LAY.twist + LAY.roll, L = Array.from({ length: d.n }, (_, s) => { const x = d.cx[s], y = d.cy[s]; return { s, y: x * cos(b) - y * sin(b), z: x * sin(b) + y * cos(b) }; }).sort((p, q) => q.y - p.y); let h = 0; const Y = L.map((e, i) => { if (i) h += 0.95 * (d.cr[e.s] + d.cr[L[i - 1].s]) + 0.10 + 0.34 * RND(e.s, 71) * RND(e.s, 76); return h; });
      const span = 1.42 * min(1, 0.35 + 0.07 * d.n); L.forEach((e, i) => { qF[e.s].set(d.n > 1 ? span * (0.5 - Y[i] / h) + 0.02 : 0, 0.24 * e.z + 0.16 * (RND(e.s, 72) - 0.5) + 0.07 * (i % 2 ? 1 : -1), 6.283 * RND(e.s, 73), 3.14 * RND(e.s, 74)); const a = Math.atan2(e.z, e.y) / 6.2832; now.delay[e.s] = (a - Math.floor(a)) * 0.9 + 0.1 * RND(e.s, 75); }); }
    // the links
    { const T = VEIL.at; now.links = [P.filter(p => p[2]).length, P.filter(p => p[2] < 2).length, P.length]; const kn = P.filter(p => p[2]).length, gate = []; P.map((p, i) => [at[0].get(p[0]) + at[1].get(p[1]), i]).sort((a, b) => a[0] - b[0]).forEach(([m, i], q) => { gate[i] = 0.5 * 0.80 * (2 * (q + 0.5) / P.length - 1) + 0.5 * 0.5 * m; });
      { const e = KNOT.at, C = [new Map(), new Map()]; for (const p of P) for (const w of [0, 1]) { const c = C[w].get(p[w]) || [0, 0, 0]; if (p[2] < 2) { c[0]++; c[2] = 1; } if (p[2]) c[1] = 1; C[w].set(p[w], c); } let n = 0; for (const w of [0, 1]) for (const [g, u] of at[w]) { if (n >= KNOTS) break; const [deg, k, stays] = C[w].get(g); e.iPos.set([w, u, 2.1 * RND(g, 82 + w) - 0.8, k ? 0.013 + 0.0022 * sqrt(deg) : 0.007 + 0.0028 * sqrt(deg)], 4 * n); e.iCol.set([k, clamp((deg - 2) / 6, 0, 1), 1 - stays, 1].map(x => 255 * x), 4 * n); n++; } KNOT.geometry.instanceCount = n; KNOT.sent(); }
      P.forEach((p, i) => { const a = [gate[i], 2.1 * RND(p[0], 82) - 0.8, 0, at[0].get(p[0])], b = [0, 2.1 * RND(p[1], 83) - 0.8, 0, at[1].get(p[1])], rn = Math.floor(256 * RND(i, 81)), w = p[2] ? 191 + Math.round(60 * i / max(1, kn)) : Math.round(125 * (i - kn) / max(1, P.length - kn)); for (let q = 0; q < BITS; q++) { const j = 4 * (i * BITS + q); T.iA.set(a, j); T.iB.set(b, j); T.iCol[j] = p[2] > 1 ? 255 : 0; T.iCol[j + 3] = 255; T.iAux[j] = Math.round(255 * q / BITS); T.iAux[j + 1] = Math.round(255 * (q + 1) / BITS); T.iAux[j + 2] = rn; T.iAux[j + 3] = w; } }); VEIL.geometry.instanceCount = P.length * BITS; VEIL.sent(); }
    for (let i = 0; i < 4; i++) { const l = ga === M.MUSCLE && i < 3 ? FX.lin(C.picks[i]) : FX.lin(M.groups[ga].col).map(x => lerp(x, 1, [0.38, 0.26, 0.50, 0.38][i])); qP[i].set(l[0], l[1], l[2], 1); }   // (another group's strands come forward in its own colour, paler)
  }
  group(M.MUSCLE, M.HEART);

  // ================================================================ every frame ==
  let lit = -1;   // (a strand pressed in explore mode: 0 to 19 of the first rope, 20 on of the second)
  const near = (x, i) => max(0, 1 - abs(x - i)), PA = J.part.muscle, PB = J.part.heart;
  // across a rope, as MUSCLE_DATA.ropeOn has it: qR[k + 3] as near to towards you as it goes, qR[k + 2] square to both
  function axis(k) { const a = qR[k], b = qR[k + 1]; let x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; const l = sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; const m = sqrt(max(1e-6, 1 - z * z)), fx_ = -z * x / m, fy = -z * y / m, fz = (1 - z * z) / m; const e = qR[k + 2], f = qR[k + 3]; e.x = fy * z - fz * y; e.y = fz * x - fx_ * z; e.z = fx_ * y - fy * x; f.x = fx_; f.y = fy; f.z = fz; }
  function update(S, t) {
    const ga = Math.round(S.twin_ga), gb = Math.round(S.twin_gb); if ((ga !== now.a || gb !== now.b) && abs(S.twin_ga - ga) < 1e-3 && abs(S.twin_gb - gb) < 1e-3 && M.groups[ga] && M.groups[gb]) group(ga, gb);
    const op = clamp(S.twin_open, 0, 1), h = c01(S.twin_heart), part = c01(S.twin_part), gold = c01(S.twin_gold), sh = c01(S.twin_shared) * (1 - part), li = S.twin_links, met = now.met[0] < 0 ? 0 : c01(S.twin_match), inn = S.twin_a === undefined ? 1 : S.twin_a, own = S.twin_strand > 0 ? now.S[0].findIndex(e => e.c === Math.round(S.twin_strand)) : -1, D = now.D; now.own = own;
    let any = 0; const p1 = s01(near(S.twin_pick, 1)), p2 = s01(near(S.twin_pick, 2)), p3 = s01(near(S.twin_pick, 3)); any = own >= 0 ? 1 : s01(min(S.twin_pick, 4 - S.twin_pick)); any *= s01(3 * op - 2);   // (from one strand to the next the others stay back)
    const tight = (1 - part) * s01(2 * inn - 1);
    qW.set(t, any, met, gold); qV.set(sh, h * (1 - part) * s01(2 * gold), min(1, li) * (1 - met), s01(1.25 * inn)); qLink.set(s01(li), s01(li - 1), (1 - 0.92 * met) * (1 - gold) * (1 - part), 0);
    qC[0].w = c01(met * (1.7 + 7 * max(0, 2 - li))); qC[1].w = 1 - c01(2.5 * gold);   // (the shared threads that are not the two strands' own are home, and stay there till titin; then all are)
    const y = 0.40 * h, dark = max(0.36 * sh * (1 - met) * (1 - gold), 0.86 * met, 0.45 * gold) * (1 - part), veil = min(1, li) * (1 - met) * (1 - gold);
    for (let r = 0; r < 2; r++) {
      const k = 5 * r, P = r ? PB : PA, d = D[r], sg = r ? -1 : 1, come = r ? 1 - c01(1.15 * S.twin_heart) : 0; if (r && h < 0.002) break;
      qR[k].set(lerp(-HALF + 0.25 * come, P.a[0], part), lerp(sg * y, P.a[1], part), lerp(0, P.a[2], part), lerp(r ? 0.80 * R0 : R0, P.r, part)); qR[k + 1].set(lerp(HALF + 0.25 * come, P.b[0], part), lerp(sg * y, P.b[1], part), lerp(0, P.b[2], part), sg * 0.10 * h * (1 - part)); axis(k);
      qR[k + 2].w = LAY.roll * op * (r ? 0 : 1) + 2.5 * come; qR[k + 3].w = 0.007 * tight; qR[k + 4].set(lerp(J.rope.twist, LAY.twist, tight), lerp(J.rope.inner, LAY.inner, tight), tight, r ? h : 1);
      for (let s = 0; s < d.n; s++) {
        const i = 20 * r + s, at = r ? -1 : own >= 0 ? (s === own ? 3 : -1) : now.picks.indexOf(s), pk = at < 0 ? 0 : (own >= 0 ? 1 : at === 0 ? p1 : at === 1 ? p2 : p3) * s01(3 * op - 2), me = now.met[r] === s ? met : 0, on = lit >= 0 ? (lit === i ? 1 : -1) : 0;
        qM[i].set(r ? 0 : clamp(op * 1.6 - 0.6 * now.delay[s], 0, 1), pk, me, at);
        let l = 1 - 0.80 * any * (1 - pk); l *= 1 - dark * (1 - me); l *= 1 - 0.25 * veil; let em = 0.03 + 0.10 * pk + 0.14 * me + 0.10 * part; if (on > 0) em += 0.35; else if (on < 0) { l *= 0.4; em *= 0.4; } qL[i].set(l, em * l, on, 1 + 0.10 * pk);
      }
    }
    ROPE[1].visible = h > 0.002; BEAD[0].visible = any > 0.01 || sh > 0.3 || met > 0.01; BEAD[1].visible = ROPE[1].visible && met > 0.01; VEIL.visible = KNOT.visible = qLink.x * qLink.z > 0.004 && now.links[2] > 0;
  }

  // ==================================================================== the api ==
  const O3 = [0, 0, 0], where = (r, k, u, o) => { const A = ROPE[r].geometry.attributes, a = A.iS.array, b = A.iO.array, c = A.iX.array, e = 4 * k; thread(a[e], 5 * r, a[e + 3] ? c[e] : -1, 5 - 5 * r, u, b[e], b[e + 1], b[e + 2], b[e + 3], a[e + 2], c[e + 1], c[e + 2], c[e + 3], a[e + 3]); o[0] = gX; o[1] = gY; o[2] = gZ; return o; };
  const inv = new THREE.Matrix4(), O = new THREE.Vector3(), D3 = new THREE.Vector3(), v = new THREE.Vector3();
  function pick(rc) {
    set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D3.copy(rc.ray.direction).transformDirection(inv); let best = -1, far = 1e9;
    for (let r = 0; r < 2; r++) { if (r && !ROPE[1].visible) break; const d = now.D[r]; for (let s = 0; s < d.n; s++) for (let q = 0; q < 26; q++) { place(20 * r + s, 5 * r, q / 12.5 - 1, 0, 0, 0.5, 0.5, 0); v.set(gX, gY, gZ).sub(O); const z = v.dot(D3), w = sqrt(max(0, v.lengthSq() - z * z)), reach = 0.030 + 0.9 * d.cr[s] * qR[5 * r].w; if (w < reach && z > 0 && z + 5 * w < far) { far = z + 5 * w; best = 20 * r + s; } } }
    return best;
  }
  const HP = [0, 0, 0], MP = [0, 0, 0], GP = [0, 0, 0], SH = [0, 0, 0], RP = [0, 0, 0], kT = () => max(0, now.D[0].genes.indexOf(M.ix.get('TTN')));
  const above = (r, o, dy) => { const a = qR[5 * r], b = qR[5 * r + 1], p = 0.72, u = 2 * p - 1; place(20 * r + 0, 5 * r, u, 0, 0, 0.5, 0.5, 0); o[0] = mix(a.x, b.x, p); o[1] = mix(a.y, b.y, p) + b.w * (u * u - 0.4) + dy * a.w * 1.45; o[2] = mix(a.z, b.z, p); return o; };
  const P3 = [0, 1, 2].map(() => [0, 0, 0]), strandAt = f => () => { const i = now.picks[f], o = P3[f]; if (i === undefined) return o; place(i, 0, -0.30, 0, 0, 0.5, 0.5, 1.0); o[0] = gX; o[1] = gY + 0.085; o[2] = gZ; return o; };
  const NM = [0, 1, 2, 3].flatMap(f => [0, 1, 2, 3, 4].map(q => ({ f, q, o: [0, 0, 0] }))), named = n => (now.names[n.f < 3 ? now.picks[n.f] : now.own] || [])[n.q], nameAt = n => () => { const e = named(n); if (!e) return n.o; where(0, e.k, ROPE[0].geometry.attributes.iS.array[4 * e.k + 1], n.o); n.o[1] += e.up ? 0.030 : -0.036; return n.o; };
  const alone = i => S => (i > 2 ? (S.twin_strand > 0 ? 1 : 0) : S.twin_strand > 0 ? 0 : near(S.twin_pick, i + 1)) * s01(S.twin_open * 3 - 2), word = (g, own) => (g === M.MUSCLE || g === M.HEART ? T(g === M.HEART ? 'lbl.heart' : 'lbl.muscle') : M.groups[g].short);
  // shared genes named near the place where they cross
  const BN = [0, 1, 2, 3].map(q => ({ q, o: [0, 0, 0] }));
  const sharedAt = n => () => { const g = famed(n.q), k = now.D[0].genes.indexOf(g); if (k < 0) return n.o; const A = ROPE[0].geometry.attributes; where(0, k, lerp(A.iS.array[4 * k + 1], A.iX.array[4 * k + 3] + (A.iO.array[4 * k + 3] - 0.5) * 0.30, min(1, qV.x) * qC[1].w), n.o); n.o[0] += 0.02; return n.o; };
  const MN = [0, 1, 2, 3].map(q => ({ q: 2 * q, o: [0, 0, 0] })), metAt = n => () => { const g = now.meet[n.q], k = now.D[0].genes.indexOf(g); if (k < 0) return n.o; const A = ROPE[0].geometry.attributes; where(0, k, A.iX.array[4 * k + 3] + (A.iO.array[4 * k + 3] - 0.5) * 0.30, n.o); n.o[1] += n.q % 4 ? -0.10 : 0.10; return n.o; };
  const sym = g => (g === undefined ? '' : M.genes[g].sym);
  return Object.assign(set, {
    params: { twin_open: 0, twin_pick: 0, twin_heart: 0, twin_shared: 0, twin_links: 0, twin_match: 0, twin_gold: 0, twin_part: 0, twin_ga: M.MUSCLE, twin_gb: M.HEART, twin_strand: 0 }, mood: { top: '#0f0b0a', low: '#060404', pool: '#32251f', size: 0.76, up: 0.04 }, update,
    cam: { default: J.rope.view, rope: J.rope.view, strands: [10, 8, 3.1, 0.02, 0, 0], names: [8, 5, 2.5, 0.05, 0.0, 0.1], two: [0, 6, 3.2, 0, 0, 0], shared: [10, 5, 2.6, 0, 0, 0], links: [-14, 9, 2.8, 0, 0, 0], match: [6, 6, 2.0, 0.0, 0, 0.2], part: J.part.view },
    anchors: Object.assign({ rope: () => above(0, RP, 1), s1: strandAt(0), s2: strandAt(1), s3: strandAt(2), heart: () => above(1, HP, -1), muscle: () => above(0, MP, 1), shared: [0, 0, 0.12], gold: () => { where(0, kT(), 0.9, GP); GP[0] += 0.03; return GP; } },
      Object.fromEntries(NM.map(n => [`g${n.f}${n.q}`, nameAt(n)])), Object.fromEntries(BN.map(n => ['b' + n.q, sharedAt(n)])), Object.fromEntries(MN.map((n, i) => ['m' + i, metAt(n)]))),
    labels: [0, 1, 2].map(i => ({ text: () => [T('strands.s' + (i + 1)), ''], at: 's' + (i + 1), alpha: S => alone(i)(S) * (now.a === M.MUSCLE ? 1 : 0) }))
      .concat(NM.map(n => ({ text: () => { const e = named(n); return [sym(e && now.D[0].genes[e.k]), '']; }, at: `g${n.f}${n.q}`, minor: n.q > 2, alpha: alone(n.f) })))
      .concat(BN.map(n => ({ text: () => [sym(famed(n.q)), ''], at: 'b' + n.q, minor: n.q > 2, alpha: S => s01(4 * S.twin_shared - 3) * (1 - s01(3 * S.twin_links)) * (1 - s01(3 * S.twin_match)) * (1 - s01(3 * S.twin_gold)) })))
      .concat(MN.map((n, i) => ({ text: () => [sym(now.meet[n.q]), ''], at: 'm' + i, alpha: S => s01(3 * S.twin_match - 2) })))
      .concat([{ text: () => [word(now.a), ''], at: 'muscle', alpha: S => S.twin_heart * (1 - 0.5 * S.twin_part) * (1 - S.twin_match) }, { text: () => [word(now.b), ''], at: 'heart', alpha: S => s01(3 * S.twin_heart - 2) * (1 - 0.5 * S.twin_part) * (1 - S.twin_match) }, { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => S.twin_gold * (1 - s01(4 * S.twin_part)) }]),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['strands', T('ctl.twin.strands')], ['rope', T('ctl.twin.rope')], ['two', T('ctl.twin.two')]] }, { key: 'pick', label: T('ctl.twin.pick'), options: [['none', T('ctl.none')], ['s1', T('strands.s1')], ['s2', T('strands.s2')], ['s3', T('strands.s3')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['shared', T('ctl.twin.shared')], ['known', T('ctl.twin.known')], ['all', T('ctl.twin.all')], ['match', T('ctl.twin.match')], ['gold', T('lbl.titin')]] }],
    explore(c) { const two = c.view === 'two' ? 1 : 0, s = c.show; return { twin_open: c.view === 'strands' ? 1 : 0, twin_pick: c.pick === 'none' ? 4 : +c.pick[1], twin_heart: two, twin_shared: s === 'shared' || s === 'match' ? two : 0, twin_links: s === 'known' ? two : s === 'all' ? 2 * two : 0, twin_match: s === 'match' ? two : 0, twin_gold: s === 'gold' ? 1 : 0, twin_part: 0 }; },
    api: () => ({ pick, show(i) { lit = i; }, pos: i => { const r = i < 20 ? 0 : 1, d = now.D[r]; where(r, d.first[min(d.n - 1, i - 20 * r)], 0.35, O3); return O3; }, name: i => { const e = now.S[i < 20 ? 0 : 1][i % 20]; return [e.name, T('x.d.n', e.genes.length)]; }, now }),
  });
};
SETS.twin.prep = ms => MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join; SETS.twin.fit = { rope: J.rope.fit, strands: [0, 0, 1.2, -0.04, -0.04, 0], names: [0, 0, 1.5, -0.05, -0.05, 0], two: [0, 0, 1.3, 0, 0, 0], shared: [0, 0, 1.4, 0, 0, 0], links: [0, 0, 1.45, -0.02, 0, 0], match: [0, 0, 1.75, 0, 0, 0], part: J.part.fit }; }
SETS.twin.narrow = { rope: 1.4, strands: 1.4, two: 1.4, shared: 1.3, links: 1.4, part: 1.2 };
