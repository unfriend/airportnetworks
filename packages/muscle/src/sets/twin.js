// The ropes (src/notes/twin.md): a disease group's genes as a rope of silk, a thread a gene, its endotypes the strands; it untwists into them, three come forward;
// the other groups stand behind it; the heart's rope beside it, the threads both have, the links between the two, the two strands most alike, titin through both.
// Where a strand runs is worked out here, 49 places along each, every frame: its middle, and what a step across it is there (a table the graphics card reads: qA).
// A thread is a place in that cross-section, so the vertex shader has little to do. The few threads that go from one rope into the other have rows of their own (qB).
SETS.twin = function (K) {
  const { THREE, clamp, lerp } = K, set = K.newSet('twin'), M = MUSCLE_DATA, J = M.join, C = M.colours, fx = FX.of(set); fx.gain(1, 1, 1, 1);
  const { sin, cos, abs, min, max, sqrt, floor, PI } = Math, sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, s01 = x => sst(0, 1, x), c01 = x => clamp(x, 0, 1);
  const MOST = 20, ROOM = 311, STRAY = 48, LINKS = 520, BITS = 20, NU = 48, NS = NU + 1, BOTH = 40, PLY = 4, KIN = 107 * PLY, f3 = c => `vec3(${c.map(x => x.toFixed(5)).join(', ')})`, HALF = J.rope.half, R0 = J.rope.r, LAY = { twist: 3.9, inner: -6.5, roll: 2.4 };
  const v4s = n => Array.from({ length: n }, () => new THREE.Vector4()), v4 = (...a) => new THREE.Vector4(...a), GOLD = FX.lin(C.titin), CALC = FX.lin(C.calcium);
  const U = Float32Array.from({ length: NS }, (e, q) => 2 * q / NU - 1);
  // ---- what the shader is told. A strand (20 a rope): qS x, y how far it is opened (a sheet of threads), its stripes; z its radius, w how far out it comes (units of the rope's radius); qM: y forward,
  // w its colour then; qL light, own light, lit, width. A rope (5 each): ends and radius, bow; across it and towards you, its turn, its sway; twist, inner twist, frayed ends.
  // qW: time, some strand forward, met, titin; qV: shared, hush of the shared, -, how thick (0 before it has come); qG: how far the gold burns, how much of its light, the stripes' front, the calcium;
  // qH: the beat: where it runs, how strongly, then how thick
  const qS = v4s(40), qM = v4s(40), qF = v4s(20), qL = v4s(40), qR = v4s(10), qW = v4(), qV = v4(0, 0, 0, 1), qP = v4s(4), qC = v4s(2), qG = v4(), qH = v4();
  const table = (w, h) => { const a = new Float32Array(4 * w * h), t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return [a, t]; };
  // qA, a strand's five rows: 0 its middle, how far its threads stand apart as a sheet; 1, 2 a step across it, the frayed ends, how far it has left the rope (below 0: it lies round the other's);
  // 3 which way it lies from the rope's middle, how fast it turns; 4 along it, how fast the sheet widens. qB, a shared thread's three: where, how far over; which way out, its shade; along it, shown
  const [TA, texA] = table(NS, 200), [TB, texB] = table(NS, 6 * BOTH);
  // ================================================================ where the strands run ==
  const X = ['x', 'y', 'z', 'ct', 'st', 'ca', 'sa', 'en', 'k', 'fl', 'dr', 'w'].reduce((o, k) => { o[k] = new Float32Array(NS); return o; }, {}), AXIS = [0, 1].map(() => new Float32Array(3 * NS));
  let fX = 0, fY = 0, fZ = 0;
  // the middle of a strand laid apart: a fan from the rope's left end, in slow water
  function fan(V, an, t, u) {
    const s = max(0, (u + 0.82) / 1.82), y0 = V.x, ph = V.z, w = s * s, g = s * sqrt(s) * (1.55 - 0.55 * s);
    fX = 0.95 * u - 0.24 * y0 * y0 * w - (0.06 + 0.07 * sin(3 * ph)) * w;
    fY = y0 * g * (1 + 0.16 * an) + 0.16 * s - (0.24 + 0.07 * sin(ph)) * w * s + s * (0.050 * sin(0.50 * t - 3 * s + 2.2 * y0) + 0.022 * sin(0.83 * t - 5 * s + ph));
    fZ = V.y * g + 0.05 * s - 0.30 * an * min(1, 1.6 * s) + s * (0.060 * sin(0.41 * t - 2.6 * s + 1.7 * y0 + 1) + 0.030 * sin(0.7 * t - 4.2 * s + 2 * ph));
  }
  // rope r with its strands, into qA. st: { sheaf (it stands and opens at the top), lamp (opened round the gold), beat, an (another strand is forward), pull }
  function strands(r, t, st) {
    const k = 5 * r, a = qR[k], b = qR[k + 1], e = qR[k + 2], f = qR[k + 3], v = qR[k + 4], d = now.D[r], ax = AXIS[r], W = a.w, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, dl = sqrt(dx * dx + dy * dy + dz * dz) || 1;
    for (let q = 0; q < NS; q++) {
      const u = U[q], p = 0.5 + 0.5 * u, lamp = st.lamp * sst(-0.98, -0.52, u) * (1 - sst(0.52, 0.98, u)), w = st.sheaf * p * p * sst(0.12, 0.9, p);
      X.x[q] = ax[3 * q] = a.x + dx * p; X.y[q] = ax[3 * q + 1] = a.y + dy * p + b.w * (u * u - 0.4) + f.w * sin(2.1 * u + 0.45 * t + e.w); X.z[q] = ax[3 * q + 2] = a.z + dz * p + f.w * sin(1.7 * u - 0.37 * t + 1);
      const al = v.y * u, th = (v.x * (1 - 0.72 * st.sheaf) + 0.55 * st.wring) * u + e.w - 1.7 * lamp * u; X.ct[q] = cos(th); X.st[q] = sin(th); X.ca[q] = cos(al + th); X.sa[q] = sin(al + th);
      X.en[q] = v.z * sst(0.80, 1, abs(u)); X.k[q] = lamp; X.fl[q] = 1 + 3.3 * w; X.dr[q] = 0.30 * w; const z = 1.9 * (u - st.front); X.w[q] = W * (1 + st.beat * Math.exp(-z * z)) * (1 - 0.70 * st.seat * (1 - sst(0, 0.42, p)));
    }
    for (let s = 0; s < d.n; s++) {
      const i = 20 * r + s, Vs = qS[i], Vm = qM[i], o = 20 * i * NS, cx = d.cx[s], cy = d.cy[s], gx = d.gx[s], gy = d.gy[s], cr = max(d.cr[s], 0.02), met = Vm.z, pk = Vm.y, open = Vm.x, hold = qL[i].z, rn = sqrt(cx * cx + cy * cy), V = qF[s]; let fq = -1, hX = 0, hY = 0, hZ = 0;
      for (let q = 0; q < NS; q++) {
        const u = U[q], L = X.k[q], en = X.en[q], fl = X.fl[q], Wq = X.w[q], c0 = lerp(cx, gx, L) * (1 + 0.25 * en) * fl, c1 = lerp(cy, gy, L) * (1 + 0.25 * en) * fl, x1 = c0 * X.ct[q] - c1 * X.st[q], y1 = c0 * X.st[q] + c1 * X.ct[q], ca = X.ca[q], sa = X.sa[q], fa = Wq * (1 + 0.35 * en) * (1 - 0.10 * L) * (1 + 0.22 * (fl - 1)), dr = X.dr[q] * rn / dl;
        let Rx = x1 * e.x + y1 * f.x, Ry = x1 * e.y + y1 * f.y, Rz = x1 * e.z + y1 * f.z, Cx = X.x[q] + Wq * Rx - dr * dx, Cy = X.y[q] + Wq * Ry - dr * dy, Cz = X.z[q] + Wq * Rz - dr * dz;
        let Ax = fa * (ca * e.x + sa * f.x), Ay = fa * (ca * e.y + sa * f.y), Az = fa * (ca * e.z + sa * f.z), Bx = fa * (ca * f.x - sa * e.x), By = fa * (ca * f.y - sa * e.y), Bz = fa * (ca * f.z - sa * e.z), H = 0, E = 0, rate = v.x + v.y;
        if (open > 0) {
          Cz += pk * Wq * (1 - Rz);   // (one that comes forward lies on the front of the rope where that is still laid)
          const uf = 1.30 - 2.10 * open, g = sst(uf, uf + 0.62, u);
          if (g > 0) {
            const h1 = cx * X.ct[q] - cy * X.st[q], h2 = cx * X.st[q] + cy * X.ct[q], s_ = max(0, (u + 0.82) / 1.82), am = 0.15 + 0.85 * open;   // (it spreads as it opens, and does not spring aside at once)
            if (fq === q) { fX = hX; fY = hY; fZ = hZ; } else fan(V, st.an * (1 - pk), t, u); const x0 = fX, y0 = fY, z0 = fZ; fan(V, st.an * (1 - pk), t, u + 2 / NU); hX = fX; hY = fY; hZ = fZ; fq = q + 1; const tx = fX, ty = fY * am; fX = x0; fY = y0 * am; fZ = z0; fZ = fZ * am + 0.20 * hold * s_; fY += 0.05 * hold * s_; const ex = tx - fX, ey = ty - (fY - 0.05 * hold * s_), el = sqrt(ex * ex + ey * ey) + 1e-5, nx = -ey / el, ny = ex / el;
            // (loose now: a flat skein that turns as it goes, wide here and narrow there, open at its end)
            const al = V.w + 3.4 * u + 0.45 * sin(0.21 * t + 1.3 * u + V.z), wd = 1 + 0.22 * sin(3.1 * u + 2 * V.z) + 0.42 * s_ * s_ * s_, w1 = W * wd * 1.42, w2 = W * wd * 0.84, cl = cos(al), sl = sin(al), hd = W * (1 - sst(0, 0.55, s_));   // (as it leaves the rope it goes on turning for a while)
            let gx_ = fX, gy_ = fY + hd * h1, gz_ = fZ + hd * h2, a0 = w1 * cl * nx, a1 = w1 * cl * ny, a2 = w1 * sl, b0 = -w2 * sl * nx, b1 = -w2 * sl * ny, b2 = w2 * cl;
            if (pk > 0) {
              // (come forward and opened out, a thread beside a thread, held at the left end; the second pulls: shorter, and thicker)
              const pu = st.pull * (abs(Vm.w - 1) < 0.5 ? 1 : 0), op = sst(-0.80, 0.02, u) * (1 - 0.16 * sst(0.30, 1.05, u)), kx = -0.80 + (0.84 + 0.88 * u) * (1 - 0.17 * pu), ky = 0.02 + 0.040 * sin(2.3 * u + 0.4), kz = (0.42 + 0.05 * cos(2 * u)) * sst(-1.05, -0.10, u), lo = 1 - pk * (0.10 + 0.90 * op);
              gx_ = lerp(gx_, kx, pk); gy_ = lerp(gy_, ky, pk); gz_ = lerp(gz_, kz, pk); a0 *= lo; a1 *= lo; a2 *= lo; b0 *= lo; b1 *= lo; b2 *= lo; H = pk * g * 0.262 * op * (1 + 0.32 * pu * sst(-0.7, 0.1, u) * (1 - 0.5 * sst(0.4, 1, u)));
            }
            Cx = lerp(Cx, gx_, g); Cy = lerp(Cy, gy_, g); Cz = lerp(Cz, gz_, g); Ax = lerp(Ax, a0, g); Ay = lerp(Ay, a1, g); Az = lerp(Az, a2, g); Bx = lerp(Bx, b0, g); By = lerp(By, b1, g); Bz = lerp(Bz, b2, g); Rx *= 1 - g; Ry *= 1 - g; Rz = lerp(Rz, 0.8 * pk, g); E = g; rate = lerp(rate, 3.4, g);
          }
        }
        if (met > 0) {
          // (the two strands most alike: each comes out of its rope, held there by both its ends, and lays itself round the other)
          const m = met * (1 - sst(0.40, 1, abs(u))), sd = r ? -1 : 1, th = 7.4 * u + 0.6 + 0.16 * sin(0.3 * t), am = 0.066 * sd * (1 + 0.5 * (1 - st.wound)), a2 = -6 * u, c2 = cos(a2) * 0.062 / cr, s2 = sin(a2) * 0.062 / cr, c = cos(th), s_ = sin(th);
          Cx = lerp(Cx, 0.92 * u, m); Cy = lerp(Cy, 0.03 * sin(2.6 * u + 0.25 * t) + am * c, m); Cz = lerp(Cz, 0.34 + am * s_, m); Ax = lerp(Ax, 0, m); Ay = lerp(Ay, c2, m); Az = lerp(Az, s2, m); Bx = lerp(Bx, 0, m); By = lerp(By, -s2, m); Bz = lerp(Bz, c2, m);
          Rx *= 1 - m; Ry = lerp(Ry, 0.7 * sd * c, m); Rz = lerp(Rz, 0.7 * sd * s_, m); E = -m; rate = lerp(rate, -6, m);
        }
        let j = o + 4 * q; TA[j] = Cx; TA[j + 1] = Cy; TA[j + 2] = Cz; TA[j + 3] = H; j += 4 * NS; TA[j] = Ax; TA[j + 1] = Ay; TA[j + 2] = Az; TA[j + 3] = 0.9 * en; j += 4 * NS; TA[j] = Bx; TA[j + 1] = By; TA[j + 2] = Bz; TA[j + 3] = E; j += 4 * NS; TA[j] = Rx; TA[j + 1] = Ry; TA[j + 2] = Rz; TA[j + 3] = rate;
      }
      along(TA, o, 16 * NS, true);
    }
  }
  // the way along a row, from the places before and after
  function along(T, o, to, four) { for (let q = 0; q < NS; q++) { const a = o + 4 * max(0, q - 1), b = o + 4 * min(NU, q + 1), k = NU / 2 / (q === 0 || q === NU ? 1 : 2), j = o + to + 4 * q; T[j] = (T[b] - T[a]) * k; T[j + 1] = (T[b + 1] - T[a + 1]) * k; T[j + 2] = (T[b + 2] - T[a + 2]) * k; if (four) T[j + 3] = (T[b + 3] - T[a + 3]) * k; } }
  // ---- a thread: strand i, place q along (any number, 0 to 48), its place across. What the vertex shader does, for the labels, the ray and the shared ones: into P0: x y z, the way out, its shade
  const HT = Array.from({ length: 2 }, () => ({ i: null, s: null, u: null, row: null, ra: null, rb: null, ox: null, oy: null, e: null }));
  function at(T, k, q, o) {
    const i = T.i[k], b = 20 * i * NS, q0 = min(NU - 1, floor(q)), fr = q - q0, x = T.ox[k], y = T.oy[k], n = 4 * NS, W = qR[i < 20 ? 0 : 5].w || 1;
    for (let c = 0; c < 9; c++) o[c] = 0;
    for (let z = 0; z < 2; z++) { const w = z ? fr : 1 - fr; if (!w) continue; const j = b + 4 * (q0 + z), g = 1 + TA[j + n + 3] * T.ra[k]; for (let c = 0; c < 3; c++) { const off = g * (x * TA[j + n + c] + y * TA[j + 2 * n + c]); o[c] += w * (TA[j + c] + off); o[3 + c] += w * (TA[j + 3 * n + c] + off / W); } o[1] += w * T.row[k] * TA[j + 3]; o[2] += w * 0.29 * TA[j + 3] * sin(3.3 * T.row[k] + 1.8 * U[q0 + z] + 0.25 * qW.x); }
    { const u = 2 * q / NU - 1, c = -u * 0.055 * qR[i < 20 ? 4 : 9].z * T.ra[k] * NU / 2, a = b + 4 * min(NU - 1, q0), j = a + 4; for (let z = 0; z < 3; z++) o[z] += c * (TA[j + z] - TA[a + z]); }   // (threads end where they end)
    const ro = sqrt(o[3] * o[3] + o[4] * o[4] + o[5] * o[5]), Vs = qS[i]; o[6] = (0.06 + 0.94 * sst(Vs.w - 1.25 * Vs.z, Vs.w - 0.12 * Vs.z, ro)) * (0.30 + 0.70 * sst(0.45, 0.92, ro)); return o;
  }
  // a gene both groups have: out of the one rope, across, and into the other. Both have the gene; as shared goes from 0 to 1 each lets go of its half from its free end inwards, and where the two meet they are one thread
  const PA = new Float64Array(9), PB_ = new Float64Array(9);
  function over(r, t) {
    const T = HT[r], To = HT[1 - r], k = 5 * r, l = 5 - k, sh = qV.x, Vd = qR[k + 2], Ve = qR[l + 2], Vg = qR[k + 3], Vh = qR[l + 3], Wa = qR[k].w, Wo = qR[l].w, AX = AXIS[r], AO = AXIS[1 - r], way = r ? -1 : 1;
    for (const m of now.pairs) {
      const a = r ? m.b : m.a, b = r ? m.a : m.b, e = 12 * (m.e + BOTH * r) * NS, ra = T.ra[a], rb = m.rb, stay = m.met ? 1 : 1 - now.quiet, h = clamp(sh * 1.9 - 0.9 * ra, 0, 1) * stay, gold = m.gold ? now.gold : 0, d = 0.62 + 0.16 * rb, c = lerp(way * (1.05 + d), m.uc, h * h * (3 - 2 * h)), m1 = qM[T.i[a]].z, m2 = qM[To.i[b]].z, zz = 1.5 * (rb - 0.42), no = 1 / sqrt(1 + zz * zz), sd = r ? 1 : -1, n1 = sd * no, n2 = zz * no, twin = r && h > 0.9995 && gold < 0.0005;
      for (let q = 0; q < NS; q++) {
        const u = U[q], j = e + 4 * q; at(T, a, q, PA); let x = PA[0], y = PA[1], z = PA[2], Rx = PA[3], Ry = PA[4], Rz = PA[5], ao = PA[6], w = 0;
        if (h > 0) {
          const w0 = sst(c - d, c + d, u); w = way > 0 ? w0 : 1 - w0;
          if (w > 0) {
            // (it first comes up to the side of its rope that faces the other and rides there, so that it leaves along it and not across)
            const f1 = way > 0 ? sst(c - d, c - 0.3 * d, u) : 1 - sst(c + 0.3 * d, c + d, u), f2 = way > 0 ? 1 - sst(c + 0.3 * d, c + d, u) : sst(c - d, c - 0.3 * d, u), e1 = f1 * (1 - m1), e2 = f2 * (1 - m2), i = 3 * q; at(To, b, q, PB_);
            x = lerp(x, AX[i] + 1.03 * Wa * (n1 * Vd.x + n2 * Vg.x), e1); y = lerp(y, AX[i + 1] + 1.03 * Wa * (n1 * Vd.y + n2 * Vg.y), e1); z = lerp(z, AX[i + 2] + 1.03 * Wa * (n1 * Vd.z + n2 * Vg.z), e1);
            const X2 = lerp(PB_[0], AO[i] + 1.03 * Wo * (n2 * Vh.x - n1 * Ve.x), e2), Y2 = lerp(PB_[1], AO[i + 1] + 1.03 * Wo * (n2 * Vh.y - n1 * Ve.y), e2), Z2 = lerp(PB_[2], AO[i + 2] + 1.03 * Wo * (n2 * Vh.z - n1 * Ve.z), e2), ar = 4 * w * (1 - w), end = sst(0.25, 1, way * u) * (1 - h * h);   // (a free end on its way over trails behind and curls towards you)
            x = lerp(x, X2, w) - way * end * ar * (0.10 + 0.42 * rb); y = lerp(y, Y2, w) + end * ar * 0.10 * (ra - 0.5); z = lerp(z, Z2, w) + ar * ((0.02 + 0.22 * (ra - 0.4)) * (1 - 0.8 * qW.z) + end * (0.10 + 0.25 * ra));
            Rx = lerp(Rx, PB_[3], w); Ry = lerp(Ry, PB_[4], w); Rz = lerp(Rz, PB_[5], w); ao = lerp(lerp(lerp(ao, 1, e1), lerp(PB_[6], 1, e2), w), 1, ar);
          }
        }
        if (gold > 0) { golden(r, u, q, t); x = lerp(x, G3[0], gold); y = lerp(y, G3[1], gold); z = lerp(z, G3[2], gold); Rx = lerp(Rx, G3[3], gold); Ry = lerp(Ry, G3[4], gold); Rz = lerp(Rz, G3[5], gold); ao = lerp(ao, 1, gold); w *= 1 - gold; }
        TB[j] = x; TB[j + 1] = y; TB[j + 2] = z; TB[j + 3] = w; const j2 = j + 4 * NS; TB[j2] = Rx; TB[j2 + 1] = Ry; TB[j2 + 2] = Rz; TB[j2 + 3] = ao; TB[j2 + 4 * NS + 3] = twin ? -1 : 1;
      }
      along(TB, e, 8 * NS, false);
    }
  }
  // titin: down the middle of the one rope, bare from its end to the other's, and down the middle of that. G3: where, and which way out. As the ropes part it winds on their skins (arm has it there)
  const G3 = [0, 0, 0, 0, 0, 0], AT3 = [0, 0, 0], axisAt = (A, q, o) => { const i = min(NU - 1, floor(q)), f = q - i; for (let c = 0; c < 3; c++) o[c] = lerp(A[3 * i + c], A[3 * i + 3 + c], f); return o; };
  function golden(r, u, q, t) {
    const k = 5 * r, a = qR[k], b = qR[k + 1], e = qR[k + 2], f = qR[k + 3], A = AXIS[r], m = r ? -u : u, join_ = now.bridge, tail = now.tail, sa = 0.12 * tail, sb = max(0.17 * join_, 0.12 * tail * (1 - join_)), skin = now.skin, W = a.w, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, dl = sqrt(dx * dx + dy * dy + dz * dz) || 1;
    let ro = 0; const inn = r ? 0 : NU, out = r ? NU : 0, si = r ? -1 : 1;
    if (m < -1 + sa) { const s = (-1 + sa - m) / sa, i = 3 * out, l = 0.20 * tail * s; ro = -1 * si; G3[0] = A[i] - si * dx / dl * l; G3[1] = A[i + 1] - si * dy / dl * l - 0.035 * s * s * tail; G3[2] = A[i + 2] - si * dz / dl * l + 0.05 * s * s * tail; }
    else if (sb > 0 && m > 1 - sb) {
      const s = (m - 1 + sb) / sb, i = 3 * inn, l = 0.20 * tail * s, E0 = AXIS[0], E1 = AXIS[1], n = 3 * NU; ro = si; for (let c = 0; c < 3; c++) { const D = c === 0 ? dx : c === 1 ? dy : dz, P0 = A[i + c], M_ = 0.5 * (E0[n + c] + E1[c]), Q = E1[c] - E0[n + c], T0 = si * D / dl * 0.10, T1 = si * Q * 0.5, s2 = s * s, s3 = s2 * s; G3[c] = lerp(P0 + si * D / dl * l, (2 * s3 - 3 * s2 + 1) * P0 + (s3 - 2 * s2 + s) * T0 + (3 * s2 - 2 * s3) * M_ + (s3 - s2) * T1, join_); } G3[1] -= 0.022 * join_ * s * (2 - s);
    } else { const g = (m + 1 - sa) / (2 - sa - sb); ro = (2 * g - 1) * si; axisAt(A, clamp(NU * (0.5 + 0.5 * ro), 0, NU), G3); }
    const th = 1.45 + 2.5 * ro + (r ? 0.5 : 0), c = cos(th), s = sin(th), th2 = 5.2 * ro + 0.7 + 0.25 * t * (1 - skin), way = lerp(0.20 * (1 - sst(0.75, 1, abs(ro))), 1.03, skin) * W, c_ = lerp(cos(th2), c, skin), s_ = lerp(sin(th2), s, skin);
    for (let z = 0; z < 3; z++) { const E = z === 0 ? e.x : z === 1 ? e.y : e.z, F = z === 0 ? f.x : z === 1 ? f.y : f.z; G3[z] += way * (c_ * E + s_ * F); G3[3 + z] = c * E + s * F; }
  }
  // ==================================================================== the threads ==
  const uni = { qS: { value: qS }, qM: { value: qM }, qL: { value: qL }, qR: { value: qR }, qW: { value: qW }, qV: { value: qV }, qP: { value: qP }, qC: { value: qC }, qG: { value: qG }, qH: { value: qH }, qA: { value: texA }, qB: { value: texB } };
  const UNI = 'uniform highp vec4 qS[40], qM[40], qL[40], qR[10], qW, qV, qP[4], qC[2], qG, qH; uniform highp sampler2D qA, qB;\n', SST = 'float sst(float a, float b, float x) { x = clamp((x - a) / (b - a), 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }\n', VARY = 'varying vec4 vT, vS, vE, vK; varying highp vec4 vX;\n';
  // a strip along x from -1 to 1, its place in the table in z; ridge: with a line of points down its middle
  const strip = (seg, ridge) => { const p = [], ix = [], n = ridge ? 3 : 2; for (let q = 0; q <= seg; q++) { for (let c = 0; c < n; c++) p.push(2 * q / seg - 1, ridge ? c - 1 : 2 * c - 1, q * NU / seg); if (q < seg) for (let c = 0; c < n - 1; c++) { const a = n * q + c; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } } return { p, ix }; };
  // silk, for the ropes and those behind them. Fine filaments, as far as there is room for them; a tight sheen where the thread runs square to the light and the eye, each thread a little off from the next
  const SILK = `
  { vec3 T = normalize(vT.xyz), S = vS.xyz, N0 = m.n; float x = vT.w, ro = sqrt(max(1.0 - 0.86 * x * x, 0.0));
    float near = smoothstep(2.0, 6.5, vX.y), a = asin(clamp(x, -1.0, 1.0)), z = vX.x * 0.16 + vS.w * 31.0, w = 0.35 * sin(z * 0.23), f1 = sin(4.0 * a + z + w) * 0.6 + sin(7.0 * a + 1.7 * z + 2.0 * w + 1.0) * 0.4, f2 = sin(15.0 * a + 2.6 * z + 3.0 * w) * smoothstep(6.0, 14.0, vX.y), fil = near * (f1 + 0.6 * f2);
    m.n = normalize(N0 * ro + S * (0.80 * x + 0.20 * fil));
    float edge = mix(1.0, 0.45 + 0.55 * ro, smoothstep(1.2, 3.0, vX.y)); m.open *= edge; m.sun *= mix(1.0, edge, 0.6); m.col *= 1.0 + 0.24 * fil;
    vec3 T1 = normalize(T + m.n * ((vS.w - 0.5) * 0.30 + 0.05 * sin(vX.x * 0.031 + 7.0 * vS.w) + 0.13 * fil)), H1 = normalize(uKey + V), L2 = vec3(0.836, 0.214, -0.505), H2 = normalize(L2 + V);
    vec3 line = vec3(0.0); float d1 = dot(T1, H1), d2 = dot(T1, H2), up = clamp(dot(m.n, uKey) * 1.3 + 0.25, 0.0, 1.0), rim = clamp(dot(m.n, L2) * 1.1 + 0.35, 0.0, 1.0);
    float s1 = exp2(-d1 * d1 * 55.0) * up * m.sun, s0 = exp2(-d1 * d1 * 7.0) * up * m.sun, s2 = exp2(-d2 * d2 * 16.0) * rim * rim * m.open;
#ifdef FX_ROPE
    // the first strand's work: the engine's stripes, which come over all its threads together from one end to the other: a thin line, a pale gap, a broad dark band
    if (vK.x > 0.004) { float g = vK.x * smoothstep(0.0, 0.10, qG.z - vP.x), f = abs(fract(vP.x * 7.2) - 0.5), l = exp2(-f * f * 900.0), b = smoothstep(0.20, 0.24, f) * (1.0 - 0.35 * smoothstep(0.44, 0.47, f)); m.col *= mix(1.0, mix(1.30, 0.20, b), g); s1 *= 1.0 - 0.7 * b * g; vec3 li = vec3(0.85, 1.0, 1.0) * (l * g); line = li * 0.9; m.col += li * 0.3; }
#endif
    vec3 tint = sqrt(max(m.col, 0.0)); m.emi = vE.rgb * (0.35 + 0.65 * ro) + (mix(tint, vec3(1.0), 0.35) * uKeyC * (0.55 * s1) + tint * uKeyC * (0.16 * s0)) * uGain.z * vX.w + tint * vec3(0.55, 0.72, 1.0) * (0.42 * s2) * vX.w + line;
#ifdef FX_ROPE
    { float g2 = dot(vK.yzw, vK.yzw); if (g2 > 1e-5) m.emi += mix(tint, vec3(1.0), 0.55) * ${f3(GOLD)} * ((max(dot(m.n, vK.yzw), 0.0) + 0.16 * sqrt(g2)) * (0.55 + 0.45 * ro) * 2.4); }
#endif
    m.col = mix(m.col * m.col * 1.1, m.col, 0.35 + 0.65 * m.open); }`;
  // the kit's surface program, with what these need not: no turn of their own (their set's is the picture's), no normal of the strip's
  const plain = m => {
    const cut = (s, a, b, by) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('twin: the surface program has changed: ' + a); return s.slice(0, i) + by + s.slice(j + b.length); };
    let v = m.vertexShader.replace('vec3 p = position, n = normal;', 'vec3 p = position, n = vec3(0.0, 0.0, 1.0);'); v = cut(v, 'mat4 W = uSI * modelMatrix;', 'vN = normalize(A * (n / max(s2, vec3(1e-12))));', 'vP = p; vN = n;'); v = cut(v, 'vec3 eye = fxEye();', 'float d = length(vV);', 'vV = eye0 - vP; float d = len0;');
    m.vertexShader = '#define FX_ROPE 1\n' + v;
    m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = uAR > 0\.5 \? [^\n]*/, 'gl_FragColor = uAR > 0.5 ? vec4(fxFin(mix(vec3(0.022, 0.020, 0.019), c, 0.45 + 0.55 * vOn)), 1.0) : vec4(fxFin(mix(vBk, c, vOn)), vE.w);'); m.alphaToCoverage = true; return m;
  };
  const ATT = [['iS', 4], ['iO', 4], ['iX', 4], ['iC', 4, 1]];
  const ropeOf = r => {
    const at_ = {}; for (const [k, w, byte] of ATT) at_[k] = new THREE.InstancedBufferAttribute(byte ? new Uint8Array(w * (ROOM + STRAY)) : new Float32Array(w * (ROOM + STRAY)), w, !!byte);
    // (three finenesses, the same threads: near, small in the picture, and as the arm comes: then a flat band, and only the threads one can see from outside)
    const geos = [strip(48, true), strip(24, true), strip(14, false)].map(({ p, ix }) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); for (const k in at_) g.setAttribute(k, at_[k]); return g; });
    const m = plain(FX.solid(set, { geo: geos[0], rough: 0.62, side: THREE.DoubleSide, uniforms: uni,
      head: VARY + '#ifdef FX_ROPE\n' + UNI + SST + 'attribute vec4 iS, iO, iX, iC;\n#endif', fhead: '#define FX_ROPE 1\nuniform highp vec4 qG;',
      // iS: strand, -, its place in the sheet, kind (0; 1 both ropes have it; 2 titin; 3 a loose fibre). iO: its place across, two chances. iX: a shared one's row in qB (else -1); a loose fibre: from where, how long, how far off
      move: `
  float u = position.x, hair = iS.w > 2.5 ? 1.0 : 0.0, s = u * 0.5 + 0.5, kd = abs(iS.w), over = 0.0, gold = 0.0, open = 0.0, meet = 0.0, ao, xq = position.z; int I = int(iS.x + 0.5), r0 = I < 20 ? 0 : 1, kp = 5 * r0; vec4 L = qL[I], M4 = qM[I], Vs = qS[I], Vk = qR[kp + 4]; float W = max(qR[kp].w, 1e-4); vec3 P, T, NR, NS;
  if (hair < 0.5 && iX.x > -0.5 && (qV.x > 0.0 || (kd > 1.5 && qW.w > 0.0))) {   // (a gene of both ropes on its way: worked out thread by thread)
    int e = 3 * int(iX.x + 0.5) + ${3 * BOTH} * r0, q = int(xq + 0.5); vec4 a = texelFetch(qB, ivec2(q, e), 0), b = texelFetch(qB, ivec2(q, e + 1), 0), c = texelFetch(qB, ivec2(q, e + 2), 0);
    P = a.xyz; over = a.w; NR = b.xyz; NS = b.xyz; ao = b.w; T = c.xyz; on = c.w; gold = kd > 1.5 ? qW.w : 0.0; open = max(4.0 * over * (1.0 - over), gold);
  } else {
    if (hair > 0.5) { u = iX.x + iX.y * s; xq = clamp((u * 0.5 + 0.5) * 48.0, 0.0, 47.99); }
    int q = int(hair > 0.5 ? xq : xq + 0.5), e = 5 * I; vec4 c0 = texelFetch(qA, ivec2(q, e), 0), c1 = texelFetch(qA, ivec2(q, e + 1), 0), c2 = texelFetch(qA, ivec2(q, e + 2), 0), c3 = texelFetch(qA, ivec2(q, e + 3), 0), c4 = texelFetch(qA, ivec2(q, e + 4), 0);
    vec2 o = iO.xy * (1.0 + c1.w * iO.z); vec3 off = o.x * c1.xyz + o.y * c2.xyz; T = c4.xyz + c3.w * (o.x * c2.xyz - o.y * c1.xyz); T.y += iS.z * c4.w; open = max(c2.w, 0.0); meet = max(-c2.w, 0.0);
    P = c0.xyz + off - T * (u * 0.055 * Vk.z * iO.z); NS = off / (Vs.z * W); NR = c3.xyz + off / W; float ro = length(NR), rl = length(NS);
    if (hair > 0.5) { P += T * ((xq - float(q)) * ${(2 / NU).toFixed(6)}) + NR / max(ro, 1e-3) * (iX.z * s * (1.6 - 0.75 * s)); T += NR * (iX.z / iX.y * 1.6 * (1.0 - s)); }
    ao = (0.06 + 0.94 * sst(Vs.w - 1.25 * Vs.z, Vs.w - 0.12 * Vs.z, ro)) * (0.30 + 0.70 * sst(0.45, 0.92, ro));
    if (open + meet > 0.0) { ao = mix(mix(ao, 0.45 + 0.55 * sst(0.2, 0.9, rl) + 0.4 * M4.y, open), 0.18 + 0.82 * sst(0.38, 1.05, ro), meet); vec2 z = sin(vec2(5.0 * u + 0.30 * qW.x, 4.3 * u + 0.40 * qW.x + 1.0) + mat2(1.9, 1.3, -1.2, 2.1) * iO.xy / Vs.z) * (open * (0.006 + 0.014 * s * s) * (1.0 - 0.6 * M4.y)); P.yz += z; P.y += iS.z * c0.w; P.z += 0.29 * c0.w * sin(3.3 * iS.z + 1.8 * u + 0.25 * qW.x); NS = mix(NS, vec3(0.0, 0.5 * iS.z, 0.8), open * M4.y); }
  }
  T *= inversesqrt(max(dot(T, T), 1e-12)); vec3 eye0 = fxEye(), E = eye0 - P; float len0 = length(E); E /= len0; vec3 S = cross(E, T), F; S /= max(length(S), 0.05); F = cross(T, S); float rr = dot(NR, NR); NR *= inversesqrt(rr + 1e-6); NS *= inversesqrt(dot(NS, NS) + 1e-6);
  float both = kd > 0.5 && hair < 0.5 ? clamp(qV.x * 1.9 - 0.9 * iO.z, 0.0, 1.0) * mix(1.0 - qV.z, 1.0, iX.w) : 0.0, ar = 4.0 * over * (1.0 - over), white = both * smoothstep(0.25, 0.97, ar) * (1.0 - gold) * step(kd, 1.5);
  float wd = W * 0.0425 * L.w * (0.86 + 0.28 * iO.w) * (1.0 + 0.10 * sin(7.0 * u + 6.3 * iO.z)) * (1.0 - (0.18 + 0.42 * qV.y) * both); wd = mix(wd, qH.w, gold);
  if (hair > 0.5) wd = 0.00085 * (1.0 - 0.8 * s) * L.w; else wd *= 1.0 - 0.75 * (1.0 - gold) * Vk.z * smoothstep(0.965, 1.0, abs(position.x)); wd *= qV.w;
  float px = len0 / (uPx * projectionMatrix[1][1]), wide = max(wd, 0.65 * px); vE.w = min(1.0, wd / wide);
  p = P + S * (position.y * wide) + E * (wide * (1.0 - 1.3 * abs(position.y)));   // (a ridge, not a band: two threads that touch part along a line between them)
  vec3 col = iC.rgb * iC.rgb; col = mix(col, qC[1 - r0].rgb * (0.8 + 0.4 * iO.w), over); if (M4.y > 0.0) col = mix(col, qP[int(M4.w + 0.5)].rgb * (0.72 + 0.56 * iO.w), 0.75 * M4.y * open); if (qP[1].w > 0.0) col = mix(col, qC[r0].rgb * (0.85 + 0.3 * iO.w), qP[1].w); if (kd > 1.5 && hair < 0.5) col = mix(col, ${f3(GOLD)}, max(gold, 0.9));
  // (how far the gold has burnt its way through both, and its light on the strands round it: on the sides that face it)
  float run = 0.5 * (float(r0) + 0.5 + 0.5 * u), lit = qG.y > 0.0 ? smoothstep(0.0, 0.05, qG.x - run) : 0.0, hush = mix(mix(L.x, 1.0 - 0.55 * qV.y, both), 1.0, gold); vec3 pale = vec3(1.0, 0.95, 0.88); col = mix(col, pale * 0.9, white);
  float zb = 2.6 * (u - qH.x), beat = r0 == 1 ? qH.y * exp2(-zb * zb) : 0.0, f = abs(M4.w - 2.0) < 0.5 ? M4.y * open * qG.w : 0.0; if (f > 0.0) { float a = fract(qW.x / 1.7 - 0.25 * iO.z) * 2.8 - 1.5 - u; a *= a < 0.0 ? 2.2 : 7.0; f *= exp2(-a * a); }
  vCol.rgb = col * mix(0.40, 1.0, hush); float haze = mix(0.22, 1.0, hush); vE.rgb = col * (L.y + 0.30 * both * (1.0 - white) + 0.55 * beat) + pale * (0.26 * white) + ${f3(CALC)} * (1.6 * f); vE.rgb *= 0.9 + 0.2 * ao;
  float loose = max(open, meet), turned = dot(NR, uKey), sun = mix(smoothstep(-0.35, 0.55, turned), smoothstep(-0.9, 0.5, dot(NS, uKey)), loose); ao = clamp(ao, 0.0, 1.0);
  vBake = vec4(ao, sun * mix(0.25, 1.0, ao), 0.0, 0.0); n = normalize(F * 0.55 + NS * mix(0.62, 0.45, loose) + NR * (0.35 * (1.0 - loose)));
  vK = vec4(M4.w < 0.5 && M4.w > -0.5 && hair < 0.5 ? M4.y * open * Vs.x : 0.0, 0.0, 0.0, 0.0);
  if (qG.y > 0.0) { float g = qG.y * lit; vK.yzw = NR * (-g * qP[0].w * (1.0 - gold) * (1.0 - 0.7 * loose) * smoothstep(0.55, -0.45, dot(NS, NR)) / (0.30 + rr)); vE.rgb = mix(vE.rgb, ${f3(GOLD)} * (0.25 + 2.6 * g) + vec3(1.0, 0.82, 0.5) * (1.3 * g), gold); haze = mix(haze, 1.0, qG.y); vCol.rgb *= 1.0 - 0.30 * qG.y; vBake.y *= 1.0 - 0.62 * qG.y; hush *= 1.0 - 0.62 * qG.y * (1.0 - gold); }
  if (r0 == 1 && qH.z > 0.0) { float foot = mix(1.0, smoothstep(-0.02, 0.42, position.x * 0.5 + 0.5), qH.z); haze *= foot; vBake.xy *= foot; }   // (while it stands with the others its foot is in the dark)
  vT = vec4(T, position.y); vS = vec4(S, iO.w); vX = vec4(u * 0.95 / max(wd, 1e-4), wide / px, hair, mix(0.4, 1.0, hush));`,
      last: 'vOn = haze;',   // (it comes and goes by how thick its threads are, never darkened: qV.w)
      body: SILK }));
    const e = new THREE.Mesh(geos[0], m); e.frustumCulled = false; e.name = 'rope' + r; set.group.add(e); return { e, geos, at: at_, all: 0, skin: 0 };
  };
  const ROPE = [ropeOf(0), ropeOf(1)];
  // ---- the other groups, standing behind: a strand four plies of silk, as thick as it has genes. iS: which rope, the strand's place in it, its radius; iX: the ply's place in the strand, its width; qK: where it stands, its radius, its light; qN: open, how far it has come, a chance, how tall
  const FLOOR = -0.62, qK = v4s(13), qN = v4s(13), KIN_ = (() => {
    const { p, ix } = strip(20, false), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(4 * KIN), 4)); g.setAttribute('iX', new THREE.InstancedBufferAttribute(new Float32Array(4 * KIN), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Uint8Array(4 * KIN), 4, true)); g.instanceCount = 0;
    const m = plain(FX.solid(set, { geo: g, rough: 0.62, side: THREE.DoubleSide, uniforms: { qK: { value: qK }, qN: { value: qN }, qW: uni.qW },
      head: VARY + `#ifdef FX_ROPE
attribute vec4 iS, iX, iC; uniform highp vec4 qK[13], qN[13], qW;
${SST}vec3 stand(float v, vec4 S, vec4 X, vec4 K, vec4 N, out vec3 R) {
  float w = N.x * N.y * N.y * v * v * sst(0.12, 0.9, v), th = 3.4 * (1.0 - 0.72 * N.x) * (2.0 * v - 1.0) + N.z * 6.3, c = cos(th), s = sin(th); vec2 q = vec2(S.y * c - S.z * s, S.y * s + S.z * c); float a = th - 7.0 * v, ca = cos(a), sa = sin(a); vec2 y = vec2(X.x * ca - X.y * sa, X.x * sa + X.y * ca) * (1.0 + 0.9 * w * v); R = vec3(q.x + y.x, 0.0, q.y + y.y);
  float rn = length(S.yz), sw = v * v * (0.030 + 0.10 * w); vec2 o = (q * (1.0 + 3.4 * w) + y) * (K.z * (0.30 + 0.70 * sst(0.0, 0.42, v)));
  return vec3(K.x + o.x + sw * sin(0.50 * qW.x + 6.3 * N.z + 1.8 * v + 2.0 * S.y), ${FLOOR.toFixed(2)} + N.w * (v * N.y - 0.15 * w * rn), K.y + o.y + sw * sin(0.41 * qW.x + 9.0 * N.z + 1.5 * v + 2.0 * S.z));
}
#endif`,
      move: `
  int I = int(iS.x + 0.5); vec4 K4 = qK[I], N4 = qN[I]; float v = position.x * 0.5 + 0.5; vec3 R, R2, P = stand(v, iS, iX, K4, N4, R), T = normalize(stand(v + 0.02, iS, iX, K4, N4, R2) - P + vec3(0.0, 1e-5, 0.0));
  vec3 eye0 = fxEye(), E = eye0 - P; float len0 = length(E); E /= len0; vec3 S = cross(E, T), F; S /= max(length(S), 0.05); F = cross(T, S); float w = N4.x * N4.y * N4.y * v * v;
  float wd = K4.z * iX.z * (0.35 + 0.65 * sst(0.0, 0.42, v)) * (1.0 + 0.25 * w) * smoothstep(0.0, 0.25, N4.y) * (1.0 - 0.8 * smoothstep(0.80, 1.0, v)), px = len0 / (uPx * projectionMatrix[1][1]), wide = max(wd, 0.65 * px); vE.w = min(1.0, wd / wide);
  p = P + S * (position.y * wide) + E * (wide * (1.0 - 1.3 * abs(position.y))); R /= max(length(R), 1e-3);
  // (the light goes up through them as they come; their feet are in the dark)
  float foot = smoothstep(-0.02, 0.42, v), wave = exp2(-24.0 * (v - N4.y * 1.35 + 0.15) * (v - N4.y * 1.35 + 0.15)) * (1.0 - smoothstep(0.93, 1.0, N4.y)), ro = length(iS.yz + iX.xy) + 0.1, face = dot(R, vec3(E.x, 0.0, E.z)), ao = mix(0.30 + 0.70 * smoothstep(-0.2, 0.9, face * ro), 0.75, w);
  vec3 col = iC.rgb * iC.rgb; vCol.rgb = col * (0.35 + 0.65 * foot); vE.rgb = col * (0.03 + 1.3 * wave); vBake = vec4(ao * foot, ao * foot * smoothstep(-0.7, 0.6, dot(mix(R, F, 0.4), uKey)), 0.0, 0.0); n = normalize(F * 0.8 + R * 0.35 * (1.0 - w));
  vT = vec4(T, position.y); vS = vec4(S, iC.a); vX = vec4(v * 2.1 / max(wd, 1e-4), wide / px, 0.0, K4.w); vK = vec4(foot * K4.w);`,
      last: 'vOn = vK.x;', body: SILK }));
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.name = 'kin'; e.visible = false; set.group.add(e); return e;
  })();
  // ---- a bead a gene, few of them seen at a time (those named of a strand come forward, those both groups have); the calcium in the third strand; the gold's burning end
  const BEAD = FX.beads(set, 110, { rough: 0.35, coat: 0.6, minPx: 0.7, glow: 1.0 }); BEAD.name = 'beads'; set.group.add(BEAD);
  const SPARKS = 64, SPARK = FX.glow(set, SPARKS + 4, { light: 1, fall: 7 }); SPARK.name = 'sparks'; set.group.add(SPARK);
  // ---- the gold's own glow: a soft band of light along it
  const HALO = FX.links(set, 2 * NU, { light: 0.30, minPx: 1, maxPx: 400, depth: false }); HALO.name = 'halo'; set.group.add(HALO); { const c = GOLD.map(x => Math.round(255 * sqrt(x))); for (let i = 0; i < 2 * NU; i++) HALO.at.iCol.set([c[0], c[1], c[2], 255], 4 * i); }
  // ---- the links between the two: bowed threads of light, gene to gene, that hang between the ropes as a veil. iA: a gene's strand and place in the one, iB in the other
  const KNOTS = 420, SKIN = `uniform highp vec4 qLink, qR[10], qC[2], qW;
vec3 skin(int k, float u, float a) { vec4 A = qR[k], B = qR[k + 1]; float sd = k > 2 ? 1.0 : -1.0; return mix(A.xyz, B.xyz, 0.5 + 0.5 * u) + vec3(0.0, B.w * (u * u - 0.4) + qR[k + 3].w * sin(2.1 * u + 0.45 * qW.x + qR[k + 2].w), qR[k + 3].w * sin(1.7 * u - 0.37 * qW.x + 1.0)) + (1.03 * A.w) * (sd * cos(a) * qR[k + 2].xyz + sin(a) * qR[k + 3].xyz); }
`;
  const VEIL = FX.links(set, LINKS * BITS, { light: 0.62, minPx: 0.9, maxPx: 3, pulse: [0.16, 1, 900, 5.5], uniforms: uni, head: '#ifdef FX_ROPE\n' + SKIN + '#endif', move: `
  { float known = iAux.w > 0.5 ? 1.0 : 0.0, rn = iAux.z, r2 = fract(rn * 7.31), o = iAux.w > 0.5 ? (iAux.w - 0.75) * 4.0 : iAux.w * 2.0, gr = known > 0.5 ? clamp(qLink.x * 1.7 - 0.7 * o, 0.0, 1.0) : clamp(qLink.y * 2.4 - 1.4 * o, 0.0, 1.0); gr = gr * gr * (3.0 - 2.0 * gr);
    // (a line runs along its rope first, then over with its neighbours, so that they hang as one cloth with folds; iA.x: where it goes over)
    vec3 P0 = skin(0, iA.w, iA.y), P3 = skin(5, iB.w, iB.y); float um = iA.x, dy = P0.y - P3.y, fold = 0.17 * sin(5.2 * um + 0.6 + 0.22 * uT) + 0.07 * sin(11.0 * um - 0.31 * uT + 1.0) + 0.05 * (r2 - 0.5), lean = 0.15 + 0.07 * sin(4.0 * um + 0.25 * uT);
    vec3 P1 = vec3(um - lean, P0.y - 0.16 * dy, 0.10 * iA.y + 1.2 * fold), P2 = vec3(um + lean, P3.y + 0.16 * dy, 0.10 * iB.y + 1.2 * fold); s2 = min(s2, vec2(gr));
    vec2 k0 = s2, k1 = 1.0 - s2; A = P0 * (k1.x * k1.x * k1.x) + P1 * (3.0 * k1.x * k1.x * k0.x) + P2 * (3.0 * k1.x * k0.x * k0.x) + P3 * (k0.x * k0.x * k0.x); B = P0 * (k1.y * k1.y * k1.y) + P1 * (3.0 * k1.y * k1.y * k0.y) + P2 * (3.0 * k1.y * k0.y * k0.y) + P3 * (k0.y * k0.y * k0.y); Ta = B - A; Tb = Ta;
    float sm = s2.x; vec3 lil = vec3(0.62, 0.58, 1.0); col = mix(mix(qC[0].rgb + 0.05, lil, smoothstep(0.0, 0.35, sm)), mix(lil, qC[1].rgb + 0.05, smoothstep(0.65, 1.0, sm)), step(0.5, sm));
    w2 = vec2(known > 0.5 ? 0.0019 : 0.0013); light = s2.y - s2.x < 1e-4 ? 0.0 : (known > 0.5 ? mix(0.55, 0.36, qLink.y) * (1.0 - iCol.r * qLink.y) : 0.07 + 0.12 * rn * rn) * qLink.z; }` });
  // ... and a point of light at each gene that has any
  const KNOT = FX.glow(set, KNOTS, { light: 0.9, fall: 10, uniforms: uni, head: '#ifdef FX_ROPE\n' + SKIN + '#endif', move: `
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
  // a rope opened round something that runs down its middle: its strands stand in a ring, in the order they have round it, with room between them (gx, gy)
  function ringed(d) {
    const o = Object.assign({}, d, { gx: new Float32Array(d.n), gy: new Float32Array(d.n) }), L = Array.from({ length: d.n }, (_, s) => s).sort((a, b) => Math.atan2(d.cy[a], d.cx[a]) - Math.atan2(d.cy[b], d.cx[b])), all = L.reduce((a, s) => a + 2 * d.cr[s], 0), R = clamp(all / (2 * PI * 0.62), 0.95, 1.75); let h = 0, off = 0; const A = L.map((s, i) => { if (i) h += (d.cr[s] + d.cr[L[i - 1]]) / all; return 2 * PI * h; });
    L.forEach((s, i) => { const x = Math.atan2(d.cy[s], d.cx[s]) - A[i]; off += Math.atan2(sin(x), cos(x)) / d.n; }); L.forEach((s, i) => { const r = R * (0.94 + 0.12 * RND(s, 91)), a = A[i] + off + 0.10 * (RND(s, 92) - 0.5); o.gx[s] = r * cos(a); o.gy[s] = r * sin(a); }); return o;
  }
  // shared genes in the order they are named: those most people have heard of first
  const FAME = ['TTN', 'MYH7', 'LMNA', 'RYR2'], famed = q => { if (!famed.L) { const L = FAME.map(s => M.ix.get(s)).filter(g => now.both.includes(g)); famed.L = L.concat(now.both.filter(g => !L.includes(g))); } return famed.L[q]; };
  const now = { a: -1, b: -1, D: [null, null], S: [null, null], picks: [0, 0, 0], names: [], own: -1, met: [-1, -1], both: [], pairs: [], links: [0, 0, 0], delay: new Float32Array(MOST), fanned: new Float32Array(MOST), quiet: 0, gold: 0, bridge: 0, tail: 0, skin: 0, seat: 11, order: new Float32Array(13) };
  const tone = (c, s, k) => { const a = RND(s, 3) - 0.5, b = RND(k, 5) - 0.5, q = new THREE.Color().setRGB(c[0], c[1], c[2]).offsetHSL((c[0] > c[2] ? 0.028 : 0.070) * a + 0.010 * b, 0, 0), l = 1 + 0.42 * (RND(s, 9) - 0.42) + 0.30 * b, p = max(0, a) * 0.10; return [q.r, q.g, q.b].map(x => Math.round(255 * sqrt(clamp((x + p * (1 - x)) * l, 0, 1)))); };
  // the links between proteins, in whatever tissue, as MUSCLE_DATA.cross counts them: [gene of the one, gene of the other, 0: each in the module of the one alone; 1: and each a
  // known gene of the one alone; 2: two such known genes, but one of them now in both modules: a line that goes again when all come]
  function pairs(ga, gb) {
    const G = M.genes, W = new Uint8Array(G.length), Z = new Uint8Array(G.length), seen = new Map(), side = x => (x >> ga & 1 ? (x >> gb & 1 ? 0 : 1) : x >> gb & 1 ? 2 : 0); G.forEach((e, i) => { W[i] = side(e.groups); Z[i] = side(e.seed); });
    const take = E => { for (let q = 0; q < E.length; q += 2) { const a = E[q], b = E[q + 1], w = W[a] + W[b] === 3 && W[a] > 0 && W[b] > 0, z = Z[a] + Z[b] === 3 && Z[a] > 0 && Z[b] > 0; if (!w && !z) continue; const h = (w ? W[a] : Z[a]) === 1 ? a * 4096 + b : b * 4096 + a; if (!seen.has(h)) seen.set(h, w ? (z ? 1 : 0) : 2); } };
    if (ga === M.MUSCLE && gb === M.HEART) { take(M.cross.all); take(M.cross.known); } else M.layers.forEach((l, k) => { if (l.cat === 'ppi') take(M.links(k)); });
    return [...seen].map(([h, z]) => [Math.floor(h / 4096), h % 4096, z, RND(h, 1)]).sort((p, q) => (q[2] > 0) - (p[2] > 0) || p[3] - q[3]).slice(0, LINKS);
  }
  // where each of the thirteen groups stands behind (x, z): two rows, the great ones further back, no two alike in colour side by side
  const PLACE = [[1.99, -1.40], [0.48, -2.00], [-0.24, -2.20], [1.12, -1.80], [-0.52, -1.00], [0.90, -2.70], [0.10, -1.00], [0.74, -1.10], [1.33, -1.20], [-1.15, -1.10], [-1.67, -1.90], [1.53, -0.80], [-0.97, -2.10]];
  function group(ga, gb) {
    now.a = ga; now.b = gb; const G = M.genes, D = now.D = [ringed(laid(ga)), ringed(laid(gb))], S = now.S = [M.strands[ga], M.strands[gb]], ix = D.map(d => new Map(d.genes.map((g, k) => [g, k]))), TTN = M.ix.get('TTN'), heat = M.visits(ga), same = ga === gb;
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
    now.pairs = now.both.slice(0, BOTH).map((g, e) => ({ g, e, a: ix[0].get(g), b: ix[1].get(g), uc: over.get(g).u, rb: over.get(g).rb, met: now.meet.includes(g), gold: g === TTN })); const row_ = new Map(now.pairs.map(p => [p.g, p])); now.ttn = TTN; now.has = now.both.slice(0, BOTH).includes(TTN) ? 1 : 0;
    for (let r = 0; r < 2; r++) {
      const d = D[r], A = ROPE[r].at, col = FX.lin(M.groups[d.g].col), n = d.genes.length, T = HT[r]; qC[r].set(col[0], col[1], col[2], 1); for (const k of ['s', 'u', 'row', 'ra', 'rb']) T[k] = new Float32Array(n); T.i = d.strand.map(s => 20 * r + s); T.ox = d.ox; T.oy = d.oy;
      for (let s = 0; s < MOST; s++) { const on = s < d.n, i = 20 * r + s; qS[i].set(0, 0, on ? max(d.cr[s], 0.02) : 0.1, on ? Math.hypot(d.cx[s], d.cy[s]) + d.cr[s] : 1); }
      for (let k = 0; k < n; k++) { const g = d.genes[k], q = over.get(g); T.u[k] = at[r].has(g) ? at[r].get(g) : 1.5 * RND(g, 41) - 0.75; T.ra[k] = RND(g, 1); T.rb[k] = q ? q.rb : RND(g, 2); }
      // a strand opened out: the known genes that are named lie outermost and in the middle, so that their names stand clear
      for (let s = 0; s < d.n; s++) {
        const L = Array.from({ length: d.count[s] }, (_, q) => d.first[s] + q).sort((a, b) => (G[d.genes[b]].seed >> d.g & 1) - (G[d.genes[a]].seed >> d.g & 1) || (d.genes[b] === TTN) - (d.genes[a] === TTN) || heat[d.genes[b]] - heat[d.genes[a]] || a - b), c = L.length, top_ = L.slice(0, min(3, c)), rest = L.slice(top_.length).sort((a, b) => RND(a, 51) - RND(b, 51)), rows = Array(c), slots = [0, c - 1, c >> 1].slice(0, top_.length);
        slots.forEach((x, q) => { rows[x] = top_[q]; }); for (let x = 0; x < c; x++) if (rows[x] === undefined) rows[x] = rest.pop();
        rows.forEach((k, x) => { T.row[k] = c > 1 ? 1 - 2 * (x + 0.7 * (RND(k, 52) - 0.5) * (top_.includes(k) ? 0 : 1)) / (c - 1) : 0; }); if (!r) { now.names[s] = top_.map(k => ({ k })); top_.forEach(k => { T.u[k] = 0.985; }); }
      }
      // (first the threads one can see from outside, then those that never come to the skin of the rope, then loose fibres: each follows a thread of the skin for a while and stands off it)
      const out = k => Math.hypot(d.cx[d.strand[k]], d.cy[d.strand[k]]) + Math.hypot(d.ox[k], d.oy[k]), order = Array.from({ length: n }, (_, k) => k), shown = k => out(k) > 0.52 || d.genes[k] === TTN, skin = order.filter(shown), all = skin.concat(order.filter(k => !shown(k)));
      all.forEach((k, j) => { const g = d.genes[k], p = row_.get(g); A.iS.array.set([T.i[k], 0, T.row[k], p ? (g === TTN ? 2 : 1) : g === TTN ? 2 : 0], 4 * j); A.iO.array.set([d.ox[k], d.oy[k], T.ra[k], T.rb[k]], 4 * j); A.iX.array.set(p ? [p.e, 0, 0, p.met ? 1 : 0] : [-1, 0, 0, 0], 4 * j); A.iC.array.set([...tone(col, d.strand[k] + 40 * d.g, g), 255], 4 * j); });
      const outer = order.filter(k => Math.hypot(d.ox[k], d.oy[k]) > 0.6 * d.cr[d.strand[k]]), hairs = min(STRAY, Math.round(14 + 0.13 * n));
      for (let q = 0; q < hairs; q++) { const k = outer[floor(RND(q, 61 + r) * outer.length)], w = 4 * (n + q), e = 4 * all.indexOf(k); for (let c = 0; c < 4; c++) { A.iO.array[w + c] = A.iO.array[e + c]; A.iC.array[w + c] = A.iC.array[e + c]; } A.iS.array.set([A.iS.array[e], 0, A.iS.array[e + 2], 3], w); A.iX.array.set([1.7 * RND(q, 62) - 0.95, (0.10 + 0.16 * RND(q, 63)) * (RND(q, 64) < 0.5 ? -1 : 1), 0.012 + 0.030 * RND(q, 65) * RND(q, 66), 0], w); }
      ROPE[r].all = n + hairs; ROPE[r].skin = skin.length; for (const k in A) A[k].needsUpdate = true;
    }
    // the others, each at its own place behind (its place in the list of groups), as thick as it has genes and with its own number of strands
    { const by = Array.from({ length: 13 }, (_, g) => g).sort((a, b) => (b === ga) - (a === ga) || (a === gb) - (b === gb) || PLACE[a][0] - PLACE[b][0]); by.forEach((g, i) => { now.order[g] = i; }); }
    { let n = 0; const A = KIN_.geometry.attributes; now.kin = []; for (let g = 0; g < M.GN; g++) { const P = PLACE[g % 13], S_ = M.strands[g], m = M.members[g].length; qK[g % 13].set(P[0], P[1], R0 * 1.22 * sqrt(m / 240), 1); qN[g % 13].set(1, 0, RND(g, 95), 2.02 + 0.26 * RND(g, 96)); if (g === ga || g === gb) continue; now.kin.push(g); const d = laid(g); for (let s = 0; s < d.n; s++) for (let p = 0; p < PLY && n < KIN; p++, n++) { const a = 6.283 * (p / PLY + RND(s, 98)), r = 0.50 * d.cr[s]; A.iS.array.set([g, d.cx[s], d.cy[s], d.cr[s]], 4 * n); A.iX.array.set([r * cos(a), r * sin(a), 0.60 * d.cr[s] * (0.85 + 0.3 * RND(p, s + 99)), 0], 4 * n); A.iC.array.set([...tone(FX.lin(M.groups[g].col), s + 40 * g, p + 7 * s), 255 * RND(p + 9 * s, 97 + g)], 4 * n); } } KIN_.geometry.instanceCount = n; A.iS.needsUpdate = A.iX.needsUpdate = A.iC.needsUpdate = true; now.seat = gb % 13; }
    // the fan: the strands from top to bottom as they lie where the rope opens, so that they cross as little as they can; uneven gaps; one after another
    { const d = D[0], b = -0.70 * LAY.twist + LAY.roll, L = Array.from({ length: d.n }, (_, s) => { const x = d.cx[s], y = d.cy[s]; return { s, y: x * cos(b) - y * sin(b), z: x * sin(b) + y * cos(b) }; }).sort((p, q) => q.y - p.y); let h = 0; const Y = L.map((e, i) => { if (i) h += 0.95 * (d.cr[e.s] + d.cr[L[i - 1].s]) + 0.10 + 0.34 * RND(e.s, 71) * RND(e.s, 76); return h; });
      const span = 1.42 * min(1, 0.35 + 0.07 * d.n); L.forEach((e, i) => { qF[e.s].set(d.n > 1 ? span * (0.5 - Y[i] / h) + 0.02 : 0, 0.24 * e.z + 0.16 * (RND(e.s, 72) - 0.5) + 0.07 * (i % 2 ? 1 : -1), 6.283 * RND(e.s, 73), 3.14 * RND(e.s, 74)); const a = Math.atan2(e.z, e.y) / 6.2832; now.delay[e.s] = (a - floor(a)) * 0.9 + 0.1 * RND(e.s, 75); now.fanned[e.s] = d.n > 1 ? i / (d.n - 1) : 0.5; }); }
    // the links
    { const T = VEIL.at; now.links = [P.filter(p => p[2]).length, P.filter(p => p[2] < 2).length, P.length]; const kn = P.filter(p => p[2]).length, gate = []; P.map((p, i) => [at[0].get(p[0]) + at[1].get(p[1]), i]).sort((a, b) => a[0] - b[0]).forEach(([m, i], q) => { gate[i] = 0.5 * 0.80 * (2 * (q + 0.5) / P.length - 1) + 0.5 * 0.5 * m; });
      { const e = KNOT.at, C = [new Map(), new Map()]; for (const p of P) for (const w of [0, 1]) { const c = C[w].get(p[w]) || [0, 0, 0]; if (p[2] < 2) { c[0]++; c[2] = 1; } if (p[2]) c[1] = 1; C[w].set(p[w], c); } let n = 0; for (const w of [0, 1]) for (const [g, u] of at[w]) { if (n >= KNOTS) break; const [deg, k, stays] = C[w].get(g); e.iPos.set([w, u, 2.1 * RND(g, 82 + w) - 0.8, k ? 0.013 + 0.0022 * sqrt(deg) : 0.007 + 0.0028 * sqrt(deg)], 4 * n); e.iCol.set([k, clamp((deg - 2) / 6, 0, 1), 1 - stays, 1].map(x => 255 * x), 4 * n); n++; } KNOT.geometry.instanceCount = n; KNOT.sent(); }
      P.forEach((p, i) => { const a = [gate[i], 2.1 * RND(p[0], 82) - 0.8, 0, at[0].get(p[0])], b = [0, 2.1 * RND(p[1], 83) - 0.8, 0, at[1].get(p[1])], rn = Math.floor(256 * RND(i, 81)), w = p[2] ? 191 + Math.round(60 * i / max(1, kn)) : Math.round(125 * (i - kn) / max(1, P.length - kn)); for (let q = 0; q < BITS; q++) { const j = 4 * (i * BITS + q); T.iA.set(a, j); T.iB.set(b, j); T.iCol[j] = p[2] > 1 ? 255 : 0; T.iCol[j + 3] = 255; T.iAux[j] = Math.round(255 * q / BITS); T.iAux[j + 1] = Math.round(255 * (q + 1) / BITS); T.iAux[j + 2] = rn; T.iAux[j + 3] = w; } }); VEIL.geometry.instanceCount = P.length * BITS; VEIL.sent(); }
    for (let i = 0; i < 4; i++) { const l = ga === M.MUSCLE && i < 3 ? FX.lin(C.picks[i]) : FX.lin(M.groups[ga].col).map(x => lerp(x, 1, [0.38, 0.26, 0.50, 0.38][i])); qP[i].set(l[0], l[1], l[2], 1); }   // (another group's strands come forward in its own colour, paler)
  }
  group(M.MUSCLE, M.HEART);
  // ================================================================ every frame ==
  let lit = -1;   // (a strand pressed in explore mode: 0 to 19 of the first rope, 20 on of the second)
  const told = (g, cnt) => { const x = 12 * cnt - now.order[g]; return Math.exp(-1.5 * x * x); };   // (as they are counted: ours, the others from left to right, the second last)
  const near = (x, i) => max(0, 1 - abs(x - i)), PM = J.part.muscle, PH = J.part.heart, GAP = 0.10, LINE = 0.66, HC = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 }, RATE = 62;
  // across a rope, as MUSCLE_DATA.ropeOn has it: qR[k + 3] as near to towards you as it goes, qR[k + 2] square to both
  function axis(k) { const a = qR[k], b = qR[k + 1]; let x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; const l = sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; const m = sqrt(max(1e-6, 1 - z * z)), fx_ = -z * x / m, fy = -z * y / m, fz = (1 - z * z) / m; const e = qR[k + 2], f = qR[k + 3]; e.x = fy * z - fz * y; e.y = fz * x - fx_ * z; e.z = fx_ * y - fy * x; f.x = fx_; f.y = fy; f.z = fz; }
  // where a rope lies: its middle, which way it points, half its length, its radius; go() takes it on to another place
  const L0 = [0, 0, 0, 1, 0, 0, HALF, R0], TO = (o, x, y, z, dx, dy, dz, h, r) => { const l = sqrt(dx * dx + dy * dy + dz * dz) || 1; o[0] = x; o[1] = y; o[2] = z; o[3] = dx / l; o[4] = dy / l; o[5] = dz / l; o[6] = h; o[7] = r; return o; }, WAY = new Float64Array(8), HOLD = new Float64Array(8);
  const ends = (o, P) => TO(o, (P.a[0] + P.b[0]) / 2, (P.a[1] + P.b[1]) / 2, (P.a[2] + P.b[2]) / 2, P.b[0] - P.a[0], P.b[1] - P.a[1], P.b[2] - P.a[2], 0.5 * Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1], P.b[2] - P.a[2]), P.r), PART = [ends(new Float64Array(8), PM), ends(new Float64Array(8), PH)];
  function go(o, T, w) { if (w <= 0) return; for (let i = 0; i < 8; i++) o[i] = lerp(o[i], T[i], w); const l = sqrt(o[3] * o[3] + o[4] * o[4] + o[5] * o[5]) || 1; o[3] /= l; o[4] /= l; o[5] /= l; }
  const st = { sheaf: 0, seat: 0, lamp: 0, beat: 0, wring: 0, front: 9, an: 0, pull: 0, wound: 0 };
  function level(r, n, all) { const R = ROPE[r], g = R.geos[n]; g.instanceCount = all ? R.all : R.skin; if (R.e.geometry !== g) R.e.geometry = g; }
  function update(S, t) {
    const ga = Math.round(S.twin_ga), gb = Math.round(S.twin_gb); if ((ga !== now.a || gb !== now.b) && abs(S.twin_ga - ga) < 1e-3 && abs(S.twin_gb - gb) < 1e-3 && M.groups[ga] && M.groups[gb]) group(ga, gb);
    const op = c01(S.twin_open), h = c01(S.twin_heart), come = s01(1.08 * h - 0.04), part = c01(S.twin_part), gold = c01(S.twin_gold) * now.has, li = S.twin_links, has = now.met[0] >= 0, ma = has ? c01(S.twin_match) : 0, md = s01(6 * ma), line = s01(S.twin_line) * come, row = clamp(S.twin_row, 0, 3), sh = c01(S.twin_shared) * (1 - part) * (1 - c01(2.5 * max(gold, line))), inn = S.twin_a === undefined ? 1 : S.twin_a, own = S.twin_strand > 0 ? now.S[0].findIndex(e => e.c === Math.round(S.twin_strand)) : -1, D = now.D; now.own = own;
    const p1 = s01(near(S.twin_pick, 1)), p2 = s01(near(S.twin_pick, 2)), p3 = s01(near(S.twin_pick, 3)), wide = s01(3 * op - 2), any = (own >= 0 ? 1 : s01(min(S.twin_pick, 4 - S.twin_pick))) * wide;   // (from one strand to the next the others stay back)
    const may = c01(S.twin_maybe), mw = s01(7 * min(may, 1 - may)) * wide, slack = s01(S.twin_slack), tight = (1 - part) * (1 - slack) * s01(2 * inn - 1), cnt = c01(S.twin_count), cw = s01(9 * cnt) * (1 - come), burn = s01(3 * gold - 0.6) * (1 - s01(1.4 * part)), lamp = s01(gold / 0.42) * (1 - s01(1.5 * part)), m0 = s01(2 * ma), m1 = s01(2 * ma - 1);
    now.gold = s01(gold / 0.36); now.bridge = line * (1 - s01(2.4 * part)); now.tail = now.gold * (1 - s01(1.6 * part)); now.skin = s01(1.25 * part); now.quiet = md;
    qW.set(t, any, min(m0, m1), now.gold); qV.set(sh, min(1, li) * (1 - md), now.quiet, s01(1.25 * inn)); qLink.set(s01(li), s01(li - 1), (1 - md) * (1 - c01(3 * max(gold, line))) * (1 - part), 0);
    qG.set(c01((gold - 0.30) / 0.66) * 1.08, max(burn, 0.14 * now.skin * now.gold), -0.55 + 1.7 * p1, p3 * any); qH.w = lerp(0.0098, 0.0060, now.skin); qP[0].w = 1 - s01(1.8 * part); qP[1].w = 0.85 * s01(2 * part - 1);
    // the heart's own time: a squeeze that runs along its rope and wrings it, as the heart is wrung
    const alive = come * (1 - 0.80 * c01(2 * S.twin_shared) * (1 - line)) * (1 - 0.6 * line) * (1 - part), ph = t * RATE / 60, bt = ph - floor(ph); if (SETS.heart && SETS.heart.curves) SETS.heart.curves(HC, t, RATE); else HC.c = HC.w = sst(0, 0.3, bt) * (1 - sst(0.35, 0.7, bt)); qH.x = -1.55 + 4.4 * bt; qH.y = 0.75 * alive; qH.z = 1 - come;
    const dark = max(0.36 * sh * (1 - md), 0.84 * md, 0.66 * s01(2.2 * gold) * (1 - part)), veil = min(1, li) * (1 - md) * (1 - c01(3 * max(gold, line)));
    if (row > 0) { const N = qN[now.seat]; qSeat.x = 1 - s01(2.0 * (row - 1) - 1.0 * N.z); qSeat.y = row >= 1 ? 1 : s01(1.55 * row - 0.2); } else { qSeat.x = 0; qSeat.y = 1; }
    // where the two lie
    for (let r = 0; r < 2; r++) {
      const k = 5 * r, sg = r ? -1 : 1, W = r ? 0.80 * R0 : R0; if (r && come <= 0 && row <= 0) break;
      if (r) { const Q = qK[now.seat], N = qN[now.seat]; TO(WAY, Q.x, FLOOR + 0.5 * N.w * max(0.05, qSeat.y), Q.y, 0, 1, 0, 0.5 * N.w * max(0.05, qSeat.y), Q.z * s01(4 * max(qSeat.y, come))); go(WAY, TO(HOLD, 0, -0.40, 0, 1, 0, 0, HALF * (1 - 0.05 * HC.c * alive), W), come); WAY[2] += 0.55 * sin(PI * come); } else TO(WAY, 0, 0.40 * come, 0, 1, 0, 0, HALF, W);
      { const len = LINE - 0.21 * c01(S.twin_line - 1); go(WAY, TO(HOLD, sg * -(GAP + len), 0.02, 0, 1, 0.07 * sg, 0, len, r ? 0.125 : 0.145), line); WAY[1] += 0.10 * sg * sin(PI * line); }   // (2: a shorter line, for explore mode's view)
      go(WAY, PART[r], part);
      const a = qR[k], b = qR[k + 1], q = WAY; a.set(q[0] - q[3] * q[6], q[1] - q[4] * q[6], q[2] - q[5] * q[6], q[7]); b.set(q[0] + q[3] * q[6], q[1] + q[4] * q[6], q[2] + q[5] * q[6], sg * 0.10 * come * (1 - part) * (1 - 0.8 * line)); axis(k);
      qR[k + 2].w = r ? 1.2 * (1 - come) : LAY.roll * op - 1.6 * slack; qR[k + 3].w = (0.007 + 0.006 * line) * tight * (r ? come : 1); qR[k + 4].set(lerp(J.rope.twist, LAY.twist, tight), lerp(J.rope.inner, LAY.inner, tight), tight, 0);
    }
    for (let r = 0; r < 2; r++) {
      const d = D[r]; if (r && come <= 0 && row <= 0) break; const tell = cw * told(r ? now.seat : now.a, cnt), seat = r ? 1 - come : 0, back = seat * lerp(1, 0.55, c01((-0.9 - qK[now.seat].y) / 1.4));
      for (let s = 0; s < d.n; s++) {
        const i = 20 * r + s, f = r ? -1 : own >= 0 ? (s === own ? 3 : -1) : now.picks.indexOf(s), pk = f < 0 ? 0 : (own >= 0 ? 1 : f === 0 ? p1 : f === 1 ? p2 : p3) * wide, me = now.met[r] === s ? (r ? m1 : m0) : 0, on = lit >= 0 ? (lit === i ? 1 : -1) : 0, z = (now.fanned[s] - 1.12 * may + 0.06) * 7.5, hold = r ? 0 : mw * Math.exp(-z * z);
        qM[i].set(r ? 0 : clamp(op * 1.6 - 0.6 * now.delay[s], 0, 1), pk, me, f); qS[i].x = f === 0 && own < 0 ? 1 : 0;
        let l = 1 - 0.84 * any * (1 - pk); l *= 1 - dark * (1 - s01(3 * me)); l *= 1 - 0.25 * veil; if (!r) l *= 1 - 0.6 * alive; l *= 1 - 0.62 * mw * (1 - hold); l *= 1 - 0.40 * cw + 0.40 * tell; if (r) l *= 1 - 0.25 * seat; let em = 0.03 + 0.30 * tell + 0.10 * pk + 0.16 * me + 0.10 * part + 0.30 * hold + (r ? 1.1 * seat * Math.exp(-14 * (qSeat.y - 0.55) * (qSeat.y - 0.55)) * (row < 1 ? 1 : 0) : 0); if (on > 0) em += 0.35; else if (on < 0) { l *= 0.4; em *= 0.4; } qL[i].set(l, em * l, hold, (1 + (f === 1 ? 0.10 + 0.30 * PULL(t) : 0.10) * pk) * (1 + 0.22 * s01(2.2 * part)));
      }
      st.sheaf = r ? qSeat.x * qSeat.y * qSeat.y * seat : 0; st.seat = seat; st.lamp = lamp; st.beat = r ? 0.26 * alive * sin(PI * min(1, 1.5 * bt)) : 0; st.wring = r ? HC.w * alive : 0; st.front = r ? qH.x : 9; st.an = any; st.pull = PULL(t) * p2; st.wound = s01(1.6 * m1); strands(r, t, st);
    }
    const two = come > 0 || row > 0; if (!two) AXIS[1].fill(0);
    const shares = sh > 0 || now.gold > 0; if (shares) { over(0, t); if (two) over(1, t); texB.needsUpdate = true; } texA.needsUpdate = true;
    ROPE[1].e.visible = two; level(0, part > 0.4 ? 2 : 0, part <= 0.4); level(1, part > 0.4 ? 2 : come < 0.35 ? 1 : 0, part <= 0.4);
    // the others behind: they come from the floor up, their light with them, and twist shut one after another
    const kin = row > 0 && row < 3; KIN_.visible = kin; if (kin) { const gone = s01(row - 2); for (let g = 0; g < 13; g++) { const Q = qK[g], N = qN[g], d = c01(0.75 * (-0.9 - Q.y) / 1.4 + 0.5 * (N.z - 0.25)); N.x = 1 - s01(2.0 * (row - 1) - 1.0 * N.z); N.y = s01(1.55 * row - 0.55 * d); Q.w = lerp(0.85, 0.30, c01((-0.9 - Q.y) / 1.9)) * (1 - 0.45 * come) * (1 - gone) * (1 + cw * (0.75 * told(g, cnt) - 0.42)); } }
    small(t, any, sh, md, lamp, burn, p3 * any);
    VEIL.visible = KNOT.visible = qLink.x * qLink.z > 0.004 && now.links[2] > 0;
  }
  const qSeat = { x: 0, y: 1 }, PULL = t => { const x = 0.5 - 0.5 * cos(2 * PI * (t - 440.95) / 1.42); return x * x * (3 - 2 * x); };   // (the second strand's work: it draws together and lets go)
  // ---- what few there are of: the beads, the calcium, the gold's glow and its burning end
  const byte = x => Math.round(255 * sqrt(c01(x))), SR = Array.from({ length: SPARKS }, (_, i) => [RND(i, 201), RND(i, 202), RND(i, 203), RND(i, 204)]);
  function small(t, any, sh, md, lamp, burn, ca) {
    let n = 0; const P = BEAD.at.iPos, Q = BEAD.at.iCol, T = HT[0], most = BEAD.geometry.attributes.iPos.count, bead = (o, r, c, w, l) => { if (n >= most || r < 2e-4) return; P[4 * n] = o[0]; P[4 * n + 1] = o[1]; P[4 * n + 2] = o[2]; P[4 * n + 3] = r * qV.w; for (let z = 0; z < 3; z++) Q[4 * n + z] = byte(lerp(c[z], PALE[z], w)); Q[4 * n + 3] = Math.round(255 * l); n++; };
    if (any > 0.01) for (let f = 0; f < 4; f++) { const s = f < 3 ? now.picks[f] : now.own; if (s < 0 || s === undefined || (f === 3) !== (now.own >= 0)) continue; const pk = qM[s].y; if (pk < 0.45) continue; const nm = now.names[s] || [], q0 = now.D[0].first[s]; QC[0] = qP[f].x; QC[1] = qP[f].y; QC[2] = qP[f].z; for (const e of nm) { const k = e.k, big = true, gold = now.D[0].genes[k] === now.ttn; at(T, k, NU * (0.5 + 0.5 * T.u[k]), PA); bead(PA, 0.0092 * (0.85 + 0.35 * T.ra[k]) * sst(0.45, 1, pk) * (big ? 1.5 : 0.9), gold ? GOLD : QC, gold ? 0 : 0.35, 0.14); } }
    if (sh > 0.3) for (const m of now.pairs) { const h = clamp(sh * 1.9 - 0.9 * T.ra[m.a], 0, 1) * (m.met ? 1 : 1 - now.quiet); if (h < 0.7) continue; onShared(m, m.uc + (m.rb - 0.5) * 0.30, PA); const c = m.gold ? GOLD : PALE; bead(PA, sst(0.75, 1, h) * (m.met ? 0.0118 + 0.002 * md : 0.0118) * (1 - 0.30 * qV.y), c, 0, m.gold ? 0.6 : 0.45); }
    BEAD.visible = n > 0; if (n) { BEAD.geometry.instanceCount = n; BEAD.sent(); }
    let g = 0; const A = SPARK.at.iPos, B = SPARK.at.iCol, spark = (x, y, z, r, c, l) => { A[4 * g] = x; A[4 * g + 1] = y; A[4 * g + 2] = z; A[4 * g + 3] = r * qV.w; for (let z_ = 0; z_ < 3; z_++) B[4 * g + z_] = byte(c[z_]); B[4 * g + 3] = Math.round(255 * c01(l)); g++; };
    if (ca > 0.01) for (const [a, b, c, d] of SR) { const x = t / 1.7 * (0.8 + 0.4 * c) + a, f = x - floor(x), u = 2 * f - 1, o = sst(-0.80, 0.02, u) * (1 - 0.16 * sst(0.30, 1.05, u)); spark(0.02 + 0.90 * u, 0.02 + 0.04 * sin(2.3 * u + 0.4) + (2 * b - 1) * 0.30 * o + 0.02 * sin(9 * u + 6 * d), 0.45 + 0.08 * (d - 0.4), 0.010 + 0.009 * c * c, CALC, ca * min(1, 2.2 * sin(PI * f))); }
    const G = now.pairs.find(isGold); HALO.visible = !!G && burn > 0.01; if (HALO.visible) {
      const I = HALO.at.iA, J_ = HALO.at.iB; let i = 0; for (let r = 0; r < 2; r++) { const o = 12 * (G.e + BOTH * r) * NS; for (let q = 0; q < NU; q++, i++) { const u = U[q], run = 0.5 * (r + 0.5 + 0.5 * u), w = r && !ROPE[1].e.visible ? 0 : burn * sst(0, 0.05, qG.x - run) * 0.055; for (let c = 0; c < 3; c++) { I[4 * i + c] = TB[o + 4 * q + c]; J_[4 * i + c] = TB[o + 4 * q + 4 + c]; } I[4 * i + 3] = J_[4 * i + 3] = w; } } HALO.sent();
      const run = min(1, qG.x), r = ROPE[1].e.visible && run > 0.5 ? 1 : 0, u = 2 * (2 * run - r) - 1; golden(r, clamp(u, -1, 1), 0, t); spark(G3[0], G3[1], G3[2], 0.11, GOLD, burn * (1 - 0.8 * sst(0.98, 1.08, qG.x)));
    }
    SPARK.visible = g > 0; if (g) { SPARK.geometry.instanceCount = g; SPARK.sent(); }
  }
  const PALE = [0.95, 0.90, 0.82], QC = [0, 0, 0], isGold = m => m.gold;

  // ==================================================================== the api ==
  const onShared = (m, u, o) => { const q = clamp(NU * (0.5 + 0.5 * u), 0, NU - 1e-3), i = floor(q), f = q - i, j = 12 * m.e * NS + 4 * i; for (let c = 0; c < 3; c++) o[c] = lerp(TB[j + c], TB[j + 4 + c], f); return o; };
  // thread k of rope r at u, wherever it is now
  const where = (r, k, u, o) => { const m = r ? null : now.pairs.find(m => m.a === k); if (m && (qV.x > 0 || (m.gold && now.gold > 0))) return onShared(m, u, o); at(HT[r], k, clamp(NU * (0.5 + 0.5 * u), 0, NU), PA); o[0] = PA[0]; o[1] = PA[1]; o[2] = PA[2]; return o; };
  const O3 = [0, 0, 0], inv = new THREE.Matrix4(), O = new THREE.Vector3(), D3 = new THREE.Vector3(), v = new THREE.Vector3();
  function pick(rc) {
    set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); O.copy(rc.ray.origin).applyMatrix4(inv); D3.copy(rc.ray.direction).transformDirection(inv); let best = -1, far = 1e9;
    for (let r = 0; r < 2; r++) { if (r && !ROPE[1].e.visible) break; const d = now.D[r]; for (let s = 0; s < d.n; s++) for (let q = 0; q < NS; q += 2) { const j = 4 * (5 * (20 * r + s) * NS + q); v.set(TA[j], TA[j + 1], TA[j + 2]).sub(O); const z = v.dot(D3), w = sqrt(max(0, v.lengthSq() - z * z)), reach = 0.030 + 0.9 * d.cr[s] * qR[5 * r].w; if (w < reach && z > 0 && z + 5 * w < far) { far = z + 5 * w; best = 20 * r + s; } } }
    return best;
  }
  const HP = [0, 0, 0], MP = [0, 0, 0], GP = [0, 0, 0], RP = [0, 0, 0], kT = () => max(0, now.D[0].genes.indexOf(M.ix.get('TTN')));
  const above = (r, o, dy) => { const a = qR[5 * r], b = qR[5 * r + 1], p = 0.72 - (r ? 0 : 0.47 * now.bridge), u = 2 * p - 1; o[0] = lerp(a.x, b.x, p); o[1] = lerp(a.y, b.y, p) + b.w * (u * u - 0.4) + dy * a.w * 1.45; o[2] = lerp(a.z, b.z, p); return o; };
  // a strand's name stands over the names of its genes, clear of the loose ends; a gene's at the end of its own thread
  const P3 = [0, 1, 2].map(() => [0, 0, 0]), strandAt = f => () => { const o = P3[f]; const e = (now.names[now.picks[f]] || [])[0]; if (!e) return o; where(0, e.k, 0.985, o); o[0] += 0.012; o[1] += 0.115; return o; };
  const NM = [0, 1, 2, 3].flatMap(f => [0, 1, 2].map(q => ({ f, q, o: [0, 0, 0] }))), named = n => (now.names[n.f < 3 ? now.picks[n.f] : now.own] || [])[n.q], nameAt = n => () => { const e = named(n); if (!e) return n.o; where(0, e.k, 0.985, n.o); n.o[0] += 0.012; return n.o; };
  const alone = i => S => (i > 2 ? (S.twin_strand > 0 ? 1 : 0) : S.twin_strand > 0 ? 0 : s01(2.2 * near(S.twin_pick, i + 1) - 1.2)) * s01(S.twin_open * 3 - 2), word = g => (g === M.MUSCLE || g === M.HEART ? T(g === M.HEART ? 'lbl.heart' : 'lbl.muscle') : M.groups[g].short);
  // shared genes named near the place where they cross
  const BN = [0, 1, 2, 3].map(q => ({ q, o: [0, 0, 0] })), pairOf = g => now.pairs.find(m => m.g === g);
  const sharedAt = n => () => { const m = pairOf(famed(n.q)); if (!m) return n.o; where(0, m.a, lerp(HT[0].u[m.a], m.uc + (m.rb - 0.5) * 0.30, min(1, qV.x)), n.o); n.o[0] += 0.02; return n.o; };
  const MN = [0, 1, 2, 3].map(q => ({ q: 2 * q, o: [0, 0, 0] })), metAt = n => () => { const m = pairOf(now.meet[n.q]); if (!m) return n.o; where(0, m.a, m.uc + (m.rb - 0.5) * 0.30, n.o); n.o[1] += n.q % 4 ? -0.11 : 0.11; return n.o; };
  const sym = g => (g === undefined ? '' : M.genes[g].sym);
  // the groups behind, named at the feet of the nearest
  const KN = [11, 9, 4, 1, 0].map(g => ({ g, o: [0, 0, 0] })), footAt = n => () => { const Q = qK[n.g]; n.o[0] = Q.x - 0.13; n.o[1] = FLOOR + 0.03; n.o[2] = Q.y + 0.1; return n.o; };
  return Object.assign(set, {
    params: { twin_open: 0, twin_pick: 0, twin_maybe: 0, twin_row: 0, twin_count: 0, twin_slack: 0, twin_heart: 0, twin_shared: 0, twin_links: 0, twin_match: 0, twin_line: 0, twin_gold: 0, twin_part: 0, twin_ga: M.MUSCLE, twin_gb: M.HEART, twin_strand: 0 }, mood: { top: '#0f0b0a', low: '#060404', pool: '#32251f', size: 0.76, up: 0.04 }, update,
    cam: { default: J.rope.view, rope: J.rope.view, close: [38, 13, 1.35, -0.30, 0, 0], strands: [14, 10, 2.9, 0.02, 0, 0], names: [6, 5, 2.4, 0.18, 0.02, 0.2], row: [-9, 7, 4.9, 0, 0.30, -0.8], heart: [28, 14, 1.65, -0.02, -0.42, 0], two: [0, 6, 3.2, 0, 0, 0], shared: [10, 5, 2.6, 0, 0, 0], links: [-14, 9, 2.8, 0, 0, 0], match: [6, 6, 1.8, 0.0, 0, 0.2], dive: [-30, 13, 1.75, -0.62, 0.0, 0.05], gold: [-36, 14, 2.9, -0.30, 0.0, 0], part: J.part.view },
    anchors: Object.assign({ rope: () => above(0, RP, 1), s1: strandAt(0), s2: strandAt(1), s3: strandAt(2), heart: () => above(1, HP, -1), muscle: () => above(0, MP, 1), shared: [0, 0, 0.12], row: [0, 0.4, -1.4], gold: () => { const m = pairOf(now.ttn); if (m && now.gold > 0.01 && now.bridge > 0.5) { onShared(m, 0.99, GP); GP[0] -= 0.05; GP[1] += 0.17; } else { where(0, kT(), 0.9, GP); GP[0] += 0.03; } return GP; } },
      Object.fromEntries(NM.map(n => [`g${n.f}${n.q}`, nameAt(n)])), Object.fromEntries(BN.map(n => ['b' + n.q, sharedAt(n)])), Object.fromEntries(MN.map((n, i) => ['m' + i, metAt(n)])), Object.fromEntries(KN.map((n, i) => ['k' + i, footAt(n)]))),
    labels: [0, 1, 2].map(i => ({ text: () => [T('strands.s' + (i + 1)), T('x.d.n', (now.S[0][now.picks[i]] || { genes: [] }).genes.length)], at: 's' + (i + 1), alpha: S => alone(i)(S) * (now.a === M.MUSCLE ? 1 : 0) }))
      .concat(NM.map(n => ({ text: () => { const e = named(n); return [sym(e && now.D[0].genes[e.k]), '']; }, at: `g${n.f}${n.q}`, minor: n.q > 1, alpha: S => (named(n) ? alone(n.f)(S) : 0) })))
      .concat(BN.map(n => ({ text: () => [sym(famed(n.q)), ''], at: 'b' + n.q, minor: n.q > 2, alpha: S => (pairOf(famed(n.q)) ? 1 : 0) * s01(4 * S.twin_shared - 3) * (1 - s01(3 * S.twin_links)) * (1 - s01(3 * S.twin_match)) * (1 - s01(6 * S.twin_line)) * (1 - s01(3 * S.twin_gold)) })))
      .concat(MN.map((n, i) => ({ text: () => [sym(now.meet[n.q]), ''], at: 'm' + i, alpha: S => (pairOf(now.meet[n.q]) ? 1 : 0) * s01(4 * S.twin_match - 3) * (1 - s01(4 * S.twin_line)) })))
      .concat(KN.map((n, i) => ({ text: () => [n.g === now.a ? '' : M.groups[n.g].short, ''], at: 'k' + i, minor: i > 0, alpha: S => (n.g === now.a ? 0 : s01(3 * S.twin_row - 4.7) * (1 - s01(4 * S.twin_row - 8.2)) * (1 - s01(5 * S.twin_heart))) })))
      .concat([{ text: () => [word(now.a), ''], at: 'muscle', alpha: S => s01(3 * S.twin_heart - 2) * (1 - 0.5 * S.twin_part) * (1 - s01(3 * S.twin_match)) * (1 - s01(4 * near(S.twin_line, 0.5))) }, { text: () => [word(now.b), ''], at: 'heart', alpha: S => s01(3 * S.twin_heart - 2) * (1 - 0.5 * S.twin_part) * (1 - s01(3 * S.twin_match)) * (1 - s01(4 * near(S.twin_line, 0.5))) }, { text: () => [T('lbl.titin'), ''], at: 'gold', cls: 'amb', alpha: S => now.has * s01(3 * S.twin_gold - 2) * (1 - s01(4 * S.twin_part)) }]),
    controls: [{ key: 'view', label: T('ctl.view'), options: [['strands', T('ctl.twin.open')], ['rope', T('ctl.twin.shut')], ['two', T('ctl.twin.both')], ['row', T('ctl.twin.row')]] }, { key: 'pick', label: T('ctl.twin.pick'), options: [['none', T('ctl.none')], ['s1', T('ctl.twin.s1')], ['s2', T('ctl.twin.s2')], ['s3', T('ctl.twin.s3')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['shared', T('ctl.twin.genes')], ['known', T('ctl.twin.sixty')], ['all', T('ctl.twin.all')], ['match', T('ctl.twin.alike')], ['gold', T('lbl.titin')]] }],
    explore(c) { const two = c.view === 'two' ? 1 : 0, s = c.show; return { twin_open: c.view === 'strands' ? 1 : 0, twin_pick: c.pick === 'none' ? 4 : +c.pick[1], twin_maybe: 0, twin_row: c.view === 'row' ? 2 : 0, twin_count: 0, twin_slack: 0, twin_heart: two, twin_shared: s === 'shared' || s === 'match' ? two : 0, twin_links: s === 'known' ? two : s === 'all' ? 2 * two : 0, twin_match: s === 'match' ? two : 0, twin_line: s === 'gold' ? 2 * two : 0, twin_gold: s === 'gold' ? 1 : 0, twin_part: 0 }; },
    api: () => ({ pick, show(i) { lit = i; }, pos: i => { const r = i < 20 ? 0 : 1, d = now.D[r]; where(r, d.first[min(d.n - 1, i - 20 * r)], 0.35, O3); return O3; }, name: i => { const e = now.S[i < 20 ? 0 : 1][i % 20]; return [e.name, T('x.d.n', e.genes.length)]; }, now }),
  });
};
SETS.twin.prep = ms => MUSCLE_DATA.prep(ms);
{ const J = MUSCLE_DATA.join; SETS.twin.fit = { rope: J.rope.fit, close: [0, 0, 0.45, 0, 0, 0], strands: [0, 0, 1.2, -0.04, -0.04, 0], names: [0, 0, 1.25, 0.09, -0.02, 0], row: [0, 0, 1.45, -0.03, 0, 0], heart: [0, 0, 1.15, 0.04, 0, 0], two: [0, 0, 1.3, 0, 0, 0], shared: [0, 0, 1.4, 0, 0, 0], links: [0, 0, 1.45, -0.02, 0, 0], match: [0, 0, 1.95, 0, 0, 0], dive: [0, 0, 0.6, 0, 0, 0], gold: [0, 0, 1.0, 0, 0, 0], part: J.part.fit }; }
SETS.twin.narrow = { rope: 1.4, close: 1.3, strands: 1.4, names: 1.3, row: 1.5, heart: 1.4, two: 1.4, shared: 1.3, links: 1.4, match: 1.3, dive: 1.3, gold: 1.4, part: 1.2 };
