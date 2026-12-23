// What surrounds you from the cell to the helix, as pictures (`around.sheet`): pieces of the story's own cell, chromatin, thread and
// proteins, taken of the real sets by around-shoot.mjs (the file `around-tiles.bin` it writes is this one's source, outside the
// repository: --src), here put on one sheet. Colours are as they show (light through d3Curve, sets/look.js; kept as sRGB, so a read gives back what shows), and run on under every edge, so that no
// smaller copy of the sheet draws a rim. `around.tiles` says where each lies: [name, x, y, w, h, longer side in metres].
//   node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>
const SHEET = { w: 2048, h: 768, gap: 10 };
// the lowest place each fits, the tallest first (a skyline)
function pack(T, W) {
  const sky = new Int32Array(W), at = []; let high = 0;
  for (const t of [...T].sort((a, b) => b.h - a.h || b.w - a.w)) {
    const w = t.w + SHEET.gap, h = t.h + SHEET.gap; let best = [1e9, 0];
    for (let x = 0; x + w <= W; x += 2) { let y = 0; for (let i = x; i < x + w; i++) if (sky[i] > y) y = sky[i]; if (y < best[0]) best = [y, x]; }
    for (let i = best[1]; i < best[1] + w; i++) sky[i] = best[0] + h; at.push([t, best[1] + SHEET.gap / 2, best[0] + SHEET.gap / 2]); high = Math.max(high, best[0] + h);
  }
  return { at, high };
}
export default {
  file: 'around', unit: 1, uses: [],
  models: { 'around.sheet': {
    src: ['around-tiles.bin'], levels: [], mat: { family: 'soft' },
    seen: ['pieces of the liver, of the cell, of the chromatin, of the thread and single proteins, each whole to its own outline, lit from the top of the picture'],
    build(F) {
      const f = F.src('around-tiles.bin'), n = f.readUInt32LE(0), list = JSON.parse(f.toString('utf8', 4, 4 + n)), base = 4 + n, { w: W, h: H } = SHEET, { at, high } = pack(list, W);
      if (high > H) throw new Error(`the pictures need ${high} rows, the sheet has ${H}`);
      const data = new Uint8Array(4 * W * H), known = new Uint8Array(W * H);
      for (const [t, x, y] of at) for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) { const p = base + t.at + 4 * (j * t.w + i), q = (y + j) * W + x + i; for (let c = 0; c < 4; c++) data[4 * q + c] = f[p + c]; known[q] = f[p + 3] > 0 ? 1 : 0; }
      // the colours run on under the edge, a pixel a round
      let ring = []; for (let q = 0; q < W * H; q++) if (known[q]) ring.push(q);
      for (let round = 0; round < 24; round++) {
        const next = new Map(); for (const q of ring) { const x = q % W, y = (q - x) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || known[k]) continue; const s = next.get(k) || [0, 0, 0, 0]; for (let c = 0; c < 3; c++) s[c] += data[4 * q + c]; s[3]++; next.set(k, s); } }
        for (const [k, s] of next) { for (let c = 0; c < 3; c++) data[4 * k + c] = Math.round(s[c] / s[3]); known[k] = 1; } ring = [...next.keys()];
      }
      return { maps: { 'around.sheet': { w: W, h: H, data, alpha: true } }, anchors: { 'around.tiles': at.map(([t, x, y]) => [t.name, x, y, t.w, t.h, +t.size.toPrecision(4)]), 'around.size': [W, H] } };
    },
  } },
};
