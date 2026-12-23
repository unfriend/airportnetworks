// The picture cells.lids, for cells.mjs: eight cut faces of a liver cell, 34 um square each, as a tint (half: none) that the
// cells' own colour is multiplied by. In each: one nucleus, two or (cut beside it) none, round and violet, with a paler ring round it; some hundred
// mitochondria, short bent rods; a few stacks of sheets beside them; drops of fat; stored sugar as a fine speckle.
// Illustrative: no cell is a picture of a real one.
const { hypot, min, max, cos, sin, PI, abs, floor, round } = Math;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function lids(F, N = 256, U = 34) {
  const W = 4 * N, H = 2 * N, C = new Float32Array(3 * W * H).fill(0.5), out = new Uint8Array(4 * W * H), nn = F.noise3(31), px = N / U;
  for (let k = 0; k < 8; k++) {
    const r = F.rng(100 + k), X = (k % 4) * N, Y = floor(k / 4) * N, R = (a, b) => a + (b - a) * r();
    const put = (cx, cz, rad, fn) => { const x0 = max(0, floor((cx - rad + U / 2) * px)), x1 = min(N - 1, Math.ceil((cx + rad + U / 2) * px)), y0 = max(0, floor((cz - rad + U / 2) * px)), y1 = min(N - 1, Math.ceil((cz + rad + U / 2) * px)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = fn((x + 0.5) / px - U / 2 - cx, (y + 0.5) / px - U / 2 - cz); if (!q || !(q[0] > 0)) continue; const i = 3 * ((Y + y) * W + X + x); for (let c = 0; c < 3; c++) C[i + c] += (q[1][c] - C[i + c]) * min(1, q[0]); } };
    // the ground: soft clouds, a speckle of stored sugar
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = 3 * ((Y + y) * W + X + x), a = x / px, b = y / px, v = 0.5 * (1 + 0.2 * nn(a / 5, b / 5, k * 9) + 0.16 * nn(a / 1.1, b / 1.1, k * 9 + 4) + 0.12 * nn(a / 0.45, b / 0.45, k * 9 + 7)); C[i] = v; C[i + 1] = v * 0.97; C[i + 2] = v * 0.98; }
    const two = k === 3 || k === 6, NU = k === 5 ? [] : two ? [[R(-4.6, -3.8), R(-1.5, 1.5), 3.2], [R(3.8, 4.6), R(-1.5, 1.5), 3.3]] : [[R(-1.6, 1.6), R(-1.6, 1.6), R(3.0, 4.2)]], off = (x, z) => min(99, ...NU.map(n => hypot(x - n[0], z - n[1]) - n[2])), had = [];
    // stacks of sheets: three to five thin bent lines side by side, some round the nucleus
    for (let s = 0; s < 9; s++) { const n = NU[floor(r() * NU.length)] || [0, 0, 1], a0 = R(0, 6.28), rr = n[2] + (s < 4 ? 1.1 : R(3, 6)), span = R(0.5, 1.1); for (let l = 0; l < 4; l++) for (let j = 0; j < 40; j++) { const a = a0 + span * (j / 40 - 0.5), q = rr + l * 0.62 + 0.25 * sin(a * 9 + s); put(n[0] + q * cos(a), n[1] + q * sin(a), 0.3, (x, z) => [0.32 * smooth(0.24, 0.05, hypot(x, z)), [0.32, 0.2, 0.3]]); } }
    // mitochondria
    for (let t = 0; t < 1500 && had.length < 120; t++) { const x = R(-16, 16), z = R(-16, 16), l = R(0.4, 1.15), w = R(0.34, 0.5), a = R(0, PI); if (off(x, z) < 1 + l || had.some(q => hypot(q[0] - x, q[1] - z) < 0.85 * (q[2] + l) + 0.35)) continue; had.push([x, z, l]); const b = R(-0.25, 0.25), tone = R(0.85, 1.15), base = [0.66 * tone, 0.42 * tone, 0.34 * tone]; put(x, z, l + w + 0.4, (dx, dz) => { const u = dx * cos(a) + dz * sin(a), v = -dx * sin(a) + dz * cos(a) - b * (u * u / l - l / 3), d = hypot(max(0, abs(u) - l), v) - w; if (d > 0.35) return null; if (d > 0) return [0.4 * smooth(0.35, 0, d), [0.3, 0.24, 0.24]]; const c = 0.86 + 0.3 * smooth(0, -w, d) - 0.22 * (sin(u * 9) > 0.5 ? 1 : 0) * smooth(-0.05, -0.2, d) + 0.22 * smooth(0.1, -0.3, v + 0.25 * w) * smooth(0, -0.15, d); return [smooth(0.02, -0.1, d), base.map(q => q * c)]; }); }
    // fat
    for (let t = 0, m = 0; t < 200 && m < 3 + k % 4; t++) { const x = R(-12, 12), z = R(-12, 12), q = R(0.4, 0.95); if (off(x, z) < 1.6 || had.some(o => hypot(o[0] - x, o[1] - z) < o[2] + q)) continue; m++; had.push([x, z, q]); put(x, z, q + 0.2, (dx, dz) => { const d = hypot(dx, dz); return [smooth(q + 0.08, q - 0.08, d), [0.86, 0.68, 0.36].map(v => v * (0.75 + 0.35 * smooth(q, 0, hypot(dx + 0.3 * q, dz + 0.3 * q))))]; }); }
    // nuclei: a pale ring, a darker rim, clots, one or two dark beads
    for (const [cx, cz, q] of NU) { const bead = [[R(-1.2, 1.2), R(-1.2, 1.2), 0.8], [R(-1.8, 1.8), R(-1.8, 1.8), 0.5]]; put(cx, cz, q + 1.2, (dx, dz) => { const a = Math.atan2(dz, dx), d = hypot(dx, dz) - q * (1 + 0.035 * sin(3 * a + k)); if (d > 0) return [0.45 * smooth(1, 0.1, d), [0.62, 0.53, 0.55]]; const v = 1 + 0.3 * nn(dx / 1.1 + k, dz / 1.1, 7) + 0.3 * smooth(-0.55, -0.12, d) * -1 + 0.12 * smooth(0, -q, d), b = max(...bead.map(o => smooth(o[2] + 0.15, o[2] - 0.15, hypot(dx - o[0], dz - o[1])))); return [0.9 * smooth(0.3, -0.5, d), [0.41 * v, 0.31 * v, 0.49 * v].map((c, i) => c + ([0.28, 0.18, 0.34][i] - c) * b)]; }); }
  }
  for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) out[4 * i + c] = round(255 * min(1, max(0, 0.5 + (C[3 * i + c] - 0.5) * 1.25))); out[4 * i + 3] = 255; }
  return { w: W, h: H, data: out };
}
