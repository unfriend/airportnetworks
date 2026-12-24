// The school: 3,214 fish, each swimming by its neighbours alone. A helpers file, not a set (sets/sea.js draws it).
// Each fish turns the way the k fish nearest to it swim, keeps with them and a little off them (k: 1 to 12, 7 as a rule). No fish leads and none knows
// the school. Besides its neighbours a fish minds the shark near it, the school's place in the sea (a weak pull from outside it) and a slow round about the
// middle, as real schools mill. A warning: a fish that sees a neighbour start starts itself a moment later (REACT), once, then rests; so the start runs through
// the school along the lines of sight, and its speed comes out of that: test-data.mjs measures it. A live simulation: update depends on what came before.
const SCHOOL = (() => {
  const N = 3214, KM = 12, REACT = .025, REST = 1.6, CELL = .42, GX = 44, GY = 30, GZ = 44, NG = GX * GY * GZ;
  const f = n => new Float32Array(n), S = { N, KM, P: f(3 * N), D: f(3 * N), sp: f(N), roll: f(N), ph: f(N), al: f(N).fill(99), st: f(N), bend: f(N), size: f(N), seed: f(N), nb: new Uint16Array(KM * N), nk: new Uint8Array(N), k: 7, C: [0, 0, 0], R: 2.2, gap: .375, pull: .60, time: 0,
    shark: { on: 0, p: [99, 0, 0], d: [1, 0, 0] }, eye: null, look: null, warned: 0 };
  const E = f(3 * N), rs = f(N), cell = new Int32Array(N), head = new Int32Array(NG + 1), list = new Int32Array(N), bd = f(KM + 1), bi = new Int32Array(KM + 1); let cn = 0, cf = 0, rnd = 1;
  const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647), clampi = (v, m) => (v < 0 ? 0 : v >= m ? m - 1 : v | 0);
  const W = S.wave = { t0: -9, t1: -9, tn: -9, n: 0, id: 0 }, told = new Int32Array(N);   // (the last warning: when it set out, last frightened a fish and last reached a new one; how many it reached; the warning each fish heard last)
  // the start: a round flat school, turning about its middle
  S.reset = seed => {
    rnd = seed || 41; S.time = 0; S.wave.t1 = -9; cn = cf = 0;
    for (let i = 0; i < N; i++) {
      let x, y, z, r; do { x = 2 * rand() - 1; y = 2 * rand() - 1; z = 2 * rand() - 1; r = x * x + y * y + z * z; } while (r > 1); const j = 3 * i; S.P[j] = S.C[0] + x * S.R * 1.04; S.P[j + 1] = S.C[1] + y * S.R * .74; S.P[j + 2] = S.C[2] + z * S.R * 1.04;
      const l = Math.hypot(x, z) || 1; S.D[j] = -z / l; S.D[j + 1] = .1 * (rand() - .5); S.D[j + 2] = x / l; E[j] = S.D[j]; E[j + 1] = S.D[j + 1]; E[j + 2] = S.D[j + 2]; S.sp[i] = .8; S.roll[i] = 0; S.ph[i] = rand() * 6.283; S.al[i] = 99; S.st[i] = 0; S.bend[i] = 0; S.size[i] = .86 + .28 * rand(); S.seed[i] = rand(); S.nk[i] = 0;
    }
    grid(); for (let i = 0; i < N; i++) near(i);
  };
  // the fish by cells of the sea about the school
  function grid() {
    head.fill(0); const ox = S.C[0] - GX * CELL / 2, oy = S.C[1] - GY * CELL / 2, oz = S.C[2] - GZ * CELL / 2, P = S.P;
    for (let i = 0, j = 0; i < N; i++, j += 3) { const c = clampi((P[j] - ox) / CELL, GX) + GX * (clampi((P[j + 1] - oy) / CELL, GY) + GY * clampi((P[j + 2] - oz) / CELL, GZ)); cell[i] = c; head[c + 1]++; }
    for (let c = 0; c < NG; c++) head[c + 1] += head[c]; for (let i = N - 1; i >= 0; i--) list[--head[cell[i] + 1]] = i;   // (head[c + 1] is where cell c begins now)
  }
  // the k fish nearest to fish i, out of the 27 cells about it
  function near(i) {
    const P = S.P, j = 3 * i, x = P[j], y = P[j + 1], z = P[j + 2], c = cell[i], cx = c % GX, cy = ((c / GX) | 0) % GY, cz = (c / (GX * GY)) | 0, k = S.k; let n = 0, far = 1e9;
    for (let dz = cz > 0 ? cz - 1 : 0; dz <= cz + 1 && dz < GZ; dz++) for (let dy = cy > 0 ? cy - 1 : 0; dy <= cy + 1 && dy < GY; dy++) for (let dx = cx > 0 ? cx - 1 : 0; dx <= cx + 1 && dx < GX; dx++) {
      const q = dx + GX * (dy + GY * dz), e = q + 2 > NG ? N : head[q + 2]; for (let a = head[q + 1]; a < e; a++) {
        const o = list[a]; if (o === i) continue; const b = 3 * o, u = P[b] - x, v = P[b + 1] - y, w = P[b + 2] - z, d = u * u + v * v + w * w; if (d >= far) continue;
        let m = n < k ? n++ : k - 1; while (m > 0 && bd[m - 1] > d) { bd[m] = bd[m - 1]; bi[m] = bi[m - 1]; m--; } bd[m] = d; bi[m] = o; if (n === k) far = bd[k - 1];
      } }
    S.nk[i] = n; for (let a = 0; a < n; a++) S.nb[KM * i + a] = bi[a];
  }
  // which way fish i would like to go now
  function want(i, h) {
    const P = S.P, D = S.D, j = 3 * i, x = P[j], y = P[j + 1], z = P[j + 2], n = S.nk[i], al = S.al[i]; let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, sx = 0, sy = 0, sz = 0;
    for (let a = 0; a < n; a++) { const b = 3 * S.nb[KM * i + a], u = P[b] - x, v = P[b + 1] - y, w = P[b + 2] - z, d = Math.sqrt(u * u + v * v + w * w) + 1e-5; ax += D[b]; ay += D[b + 1]; az += D[b + 2]; cx += u; cy += v; cz += w; if (d < S.gap) { const q = (S.gap / d - 1) / d * S.gap; sx -= u * q; sy -= v * q; sz -= w * q; } }
    const m = n ? 1 / n : 0; let gx = 1.15 * ax * m + .55 * cx * m + 1.5 * sx, gy = 1.15 * ay * m + .55 * cy * m + 1.5 * sy, gz = 1.15 * az * m + .55 * cz * m + 1.5 * sz;
    const ux = x - S.C[0], uy = y - S.C[1], uz = z - S.C[2], r = Math.sqrt(ux * ux + 1.9 * uy * uy + uz * uz) + 1e-5, l = Math.sqrt(ux * ux + uz * uz) + 1e-3, hold = Math.min(S.k / 4, 1), wob = S.time * .11, edge = S.R * (1 + .13 * Math.sin(2.6 * ux / r + 1.7 * uy / r + wob) + .11 * Math.sin(3.4 * uz / r - 2.9 * uy / r - 1.3 * wob)), out = Math.max(0, r - edge) * (.30 + .75 * hold) + S.pull * hold * r / S.R, mill = .24 * hold * Math.min(1, l / 1.2);
    gx += -ux / r * out - uz / l * mill; gy += -1.6 * uy / r * out; gz += -uz / r * out + ux / l * mill;
    // a little will of its own: slow, smooth, more of it with few neighbours to mind
    const s = S.seed[i] * 97, T = S.time, own = .16 + .30 * (1 - hold); gx += own * Math.sin(T * .7 + s) + own * .6 * Math.sin(T * 1.9 + s * 3.1); gy += own * .55 * Math.sin(T * .6 + s * 5.3); gz += own * Math.cos(T * .8 + s * 7.7) + own * .6 * Math.sin(T * 1.7 + s * 2.3);
    let go = .72 + .16 * Math.sin(s * 11); const K = S.shark;
    if (K.on > .5) { const u = x - K.p[0], v = y - K.p[1], w = z - K.p[2], a = u * K.d[0] + v * K.d[1] + w * K.d[2], q = Math.max(-1.0, Math.min(.8, a)), e = u - K.d[0] * q, g = v - K.d[1] * q, o = w - K.d[2] * q, d = Math.sqrt(e * e + g * g + o * o) + 1e-4; if (d < 1.9) { const c = (1 - d / 1.9), f1 = 7 * c * c + 2.2 * c; gx += e / d * f1; gy += g / d * f1; gz += o / d * f1; go += 3.6 * c; if (d < 1.15 && al > REST) { warn(i, 1); } } }
    if (S.eye) { const u = x - S.eye[0], v = y - S.eye[1], w = z - S.eye[2], d = Math.sqrt(u * u + v * v + w * w) + 1e-4; if (d < .75) { const c = (.75 - d) * 9; gx += u / d * c; gy += v / d * c; gz += w / d * c; } }
    if (al < .9) { const c = Math.max(0, 1 - al / .55) * S.st[i]; gx += E[j] * 2.6 * c; gy += E[j + 1] * 2.6 * c; gz += E[j + 2] * 2.6 * c; go += 1.7 * c; }
    gy *= .72; gx += D[j] * .55; gy += D[j + 1] * .3; gz += D[j + 2] * .55; const q = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-6); gx *= q; gy *= q; gz *= q;
    const turn = Math.min(1, (al < .3 ? 13 : go > 1.4 ? 7 : 2.6) * h), ox = D[j], oz = D[j + 2]; let nx = ox + (gx - ox) * turn, ny = D[j + 1] + (gy - D[j + 1]) * turn, nz = oz + (gz - oz) * turn; const w = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6); nx *= w; ny *= w; nz *= w; D[j] = nx; D[j + 1] = ny; D[j + 2] = nz;
    const side = (ox * nz - oz * nx) / Math.max(h, 1e-3); S.bend[i] += (Math.max(-3.5, Math.min(3.5, side)) - S.bend[i]) * Math.min(1, 9 * h); S.sp[i] += (go - S.sp[i]) * Math.min(1, (go > S.sp[i] ? 9 : 1.6) * h);
  }
  // fish i starts: away from where the start came from and to one side, rolling so that its flank turns up to the light
  function warn(i, st, from) {
    S.al[i] = 0; S.st[i] = st; S.warned++; if (S.time - W.t1 > .7) { W.t0 = S.time; W.n = 0; W.id++; } W.t1 = S.time; if (told[i] !== W.id) { told[i] = W.id; W.n++; W.tn = S.time; } const j = 3 * i, P = S.P, D = S.D; let x, y, z; if (from !== undefined) { x = P[j] - P[3 * from]; y = P[j + 1] - P[3 * from + 1]; z = P[j + 2] - P[3 * from + 2]; } else { x = P[j] - S.shark.p[0]; y = P[j + 1] - S.shark.p[1]; z = P[j + 2] - S.shark.p[2]; }
    const l = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-5), g = S.seed[i] > .5 ? 1 : -1; E[j] = x * l * .8 + D[j] * .5 - D[j + 2] * .45 * g; E[j + 1] = y * l * .4 - .10; E[j + 2] = z * l * .8 + D[j + 2] * .5 + D[j] * .45 * g; const q = 1 / (Math.hypot(E[j], E[j + 1], E[j + 2]) + 1e-5); E[j] *= q; E[j + 1] *= q; E[j + 2] *= q; rs[i] = E[j] * D[j + 2] - E[j + 2] * D[j] > 0 ? 1 : -1;
  }
  S.warn = warn; S.part = part;
  // the school opens: no fish stays within an arm's length of the shark, nor on the line from the eye to the fish it is shown (S.look: from, to)
  function part(h) {
    const P = S.P, K = S.shark, L = S.look, f = Math.min(1, 16 * h), E = h >= 1 ? S.eye : null; if (K.on < .5 && !L && !E) return;
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      if (K.on > .5) { const u = P[j] - K.p[0], v = P[j + 1] - K.p[1], w = P[j + 2] - K.p[2], a = u * K.d[0] + v * K.d[1] + w * K.d[2]; if (a > -2.6 && a < 2.1) { const R = .60 * Math.min(1, (2.1 - a) / .8, (a + 2.6) / 1.6), q = Math.max(-1.3, Math.min(1.3, a)) , e = u - K.d[0] * q, g = v - K.d[1] * q, o = w - K.d[2] * q, d = Math.sqrt(e * e + g * g + o * o) + 1e-4; if (d < R) { const m = (R - d) / d * f; P[j] += e * m; P[j + 1] += g * m; P[j + 2] += o * m; } } }
      if (E) { const u = P[j] - E[0], v = P[j + 1] - E[1], w = P[j + 2] - E[2], d = Math.sqrt(u * u + v * v + w * w) + 1e-4; if (d < .9) { const m = (.9 - d) / d; P[j] += u * m; P[j + 1] += v * m; P[j + 2] += w * m; } }
      if (L && i !== L[6] && !S.kin(i)) { const x = L[3] - L[0], y = L[4] - L[1], z = L[5] - L[2], l2 = x * x + y * y + z * z, u = P[j] - L[0], v = P[j + 1] - L[1], w = P[j + 2] - L[2], a = (u * x + v * y + w * z) / l2; if (a > -.1 && a < 1.06) { const e = u - x * a, g = v - y * a, o = w - z * a, d = Math.sqrt(e * e + g * g + o * o) + 1e-4, R = a < .55 ? .58 : .58 - .50 * (a - .55); if (d < R) { const m = (R - d) / d * Math.min(1, 4.5 * h); P[j] += e * m; P[j + 1] += g * m; P[j + 2] += o * m; } } }
    }
  }
  // is fish i one of those that the fish being looked at watches?
  S.kin = i => { const L = S.look; if (!L) return false; for (let a = KM * L[6], e = a + S.nk[L[6]]; a < e; a++) if (S.nb[a] === i) return true; return false; };
  // a step of h seconds
  S.step = h => {
    const P = S.P, D = S.D, al = S.al; S.time += h; grid();
    let m = Math.ceil(N * Math.min(1, h * 9)); while (m-- > 0) { near(cn); cn = (cn + 1) % N; }
    const rate = 18; m = Math.ceil(N * Math.min(1, h * rate)); const hh = Math.max(1 / rate, h); while (m-- > 0) { want(cf, hh); cf = (cf + 1) % N; }
    for (let i = 0; i < N; i++) if (al[i] < 90) al[i] += h;
    for (let i = 0; i < N; i++) { if (al[i] <= REST) continue; for (let a = KM * i, e = a + S.nk[i]; a < e; a++) { const o = S.nb[a], t = al[o]; if (t >= REACT && t < REACT + .16 && S.st[o] > .16) { warn(i, S.st[o] * .988, o); break; } } }
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const v = S.sp[i] * h; P[j] += D[j] * v; P[j + 1] += D[j + 1] * v; P[j + 2] += D[j + 2] * v; const t = al[i], q = t < .55 ? S.st[i] * Math.min(1, t / .06) * (t < .16 ? 1 : 1 - (t - .16) / .39) : 0, to = -.30 * S.bend[i] + 1.25 * q * rs[i];
      S.roll[i] += (to - S.roll[i]) * Math.min(1, (q > 0 ? 34 : 6) * h); S.ph[i] += (7 + 15 * S.sp[i]) * h;
    }
    part(h);
  };
  return S;
})();
if (typeof module !== 'undefined') module.exports = SCHOOL;
