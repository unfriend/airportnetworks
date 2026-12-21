// The meadow: the ground (a disc of 60 m about the scene's centre, the ground map inside 4 m, the trees' shade written
// into its vertices beyond), the grass (2,400 tufts of four blades of 3 triangles within 3.5 m of the centre, none under the blanket,
// instanced, twice as many stored for the bench's picnic.grass 2), the flowers (daisies and clover, one mesh), the park
// (one mesh: the four near trees, each a tapered trunk with a root flare, bark ridges and four limbs under a crown of
// lumpy leaf clumps, and the tree line's three rows of crowns, paler and hazier with depth; it sways in the grass's
// wind) and the sky (drawn last; never in AR, where the room shows above the
// trees). Five programs, five draws, all opaque, drawn front to back by hand (renderOrder: the flowers, the grass, the
// park, then the ground, whose far ring the trees hide, and the sky last). Everything moving is a
// function of the time alone (the sway, the gusts). The heavy work is done in the load's steps before the set is made
// (MEADOW_JOBS, after PLOOK's), each a slice under 60 ms.
// The far park's switch, picnic.far (PLOOK.tick; the Cloud Forest test scene, plan row CF, 21 December 2026): 0 no park, no
// sky and the ground's inner 8 m; 1 the park as it was; 2 the same picture from the room with fewer triangles (the park's
// triangles that face away from every eye within 4 m of the seat left out, each near tree's core before its wood, the
// ground hidden behind the tree line's foot left out: a second layout in each index, chosen by the draw range); 3 the
// same triangles as 1, the park and the lawn past 12 m lit and toned at their vertices (the fragment stage reads the
// noise and blends four toned colours: far less work a pixel); 4 both. Two to four are the bench's, to measure; the Look
// tab writes 1 and 0
const MEADOW = { geo: {} };
const meadowY = (x, z) => { const r = Math.hypot(x - PICNIC_DATA.CENTRE[0], z - PICNIC_DATA.CENTRE[2]), k = r < 7 ? 0 : r > 14 ? 1 : ((r - 7) / 7) ** 2 * (3 - 2 * (r - 7) / 7); return k * (0.22 * Math.sin(0.21 * x + 0.6) * Math.sin(0.17 * z + 1.9) + 0.12 * Math.sin(0.43 * x - 0.31 * z)); };
// The park, one mesh made by two of the load's jobs (the near trees, then the tree line), drawn in the order its triangles
// are written: the trees nearest the seat first, each crown's clumps nearest first, then the tree line's rows from the
// front: what is hidden behind them fails the depth test before it is shaded. Each vertex: its colour and its sun past
// the trees (aCol: sunVisTrees for the near trees, the crowns' tops for the line), aLeaf (occlusion by the depth into the
// crown, how thin it is there for the light through it, 1 for leaves and 0 for bark, a haze of its own for the farther
// rows) and aSway (its reach in the wind, its phase). D.TREES and sunVisTrees as they are: the pool of sun, the bakes in
// scene.bin and the ground's shade are theirs. No cards and no see-through: every clump is a lumpy closed shape
const PARK = { pos: [], nrm: [], col: [], leaf: [], sway: [], idx: [] };
const parkV = (p, n, c, sun, lf, sw) => { const A = PARK; A.pos.push(p[0], p[1], p[2]); A.nrm.push(n[0], n[1], n[2]); A.col.push(c[0], c[1], c[2], sun); A.leaf.push(lf[0], lf[1], lf[2], lf[3]); A.sway.push(sw[0], sw[1]); return A.pos.length / 3 - 1; };
const parkN = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const parkS = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// a ball of 80 triangles (an icosahedron cut once): its 42 unit vertices and its faces, counter-clockwise from outside;
// PARK_BALL2 cut once more, 320 triangles on 162 vertices (the near crowns' clumps that face the seat)
const parkCut = (v, f0) => {
  const mid = new Map(), m = (a, b) => { const k = Math.min(a, b) * 4096 + Math.max(a, b); if (!mid.has(k)) { v.push(parkN([v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]])); mid.set(k, v.length - 1); } return mid.get(k); };
  const f = [];
  for (let i = 0; i < f0.length; i += 3) { const a = f0[i], b = f0[i + 1], c = f0[i + 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); f.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca); }
  return { v, f };
};
const PARK_BALL = (() => {
  const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(parkN);
  const f0 = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  return parkCut(v, f0);
})();
const PARK_BALL2 = parkCut(PARK_BALL.v.map(u => u.slice()), PARK_BALL.f);
// a tube along a path of rings (each [centre, radius]) round an axis: its rings of n and the quads between them; rad(q, k) a
// radius of its own for a ring's vertex (the trunk's roots and bark), col, sun and the leaf and sway values by ring
function parkTube(rings, n, vert) {
  const ids = [];
  for (let k = 0; k < rings.length; k++) {
    const [c, a] = rings[k], b = rings[Math.min(k + 1, rings.length - 1)][0], p0 = rings[Math.max(k - 1, 0)][0];
    const ax = parkN([b[0] - p0[0], b[1] - p0[1], b[2] - p0[2]]), u = parkN(Math.abs(ax[1]) < 0.9 ? [ax[2], 0, -ax[0]] : [1, 0, 0]);
    const w = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]], row = [];
    for (let q = 0; q < n; q++) {
      const th = q / n * 2 * Math.PI, ct = Math.cos(th), st = Math.sin(th), d = [u[0] * ct + w[0] * st, u[1] * ct + w[1] * st, u[2] * ct + w[2] * st];
      row.push(vert(k, q, th, c, d, a));
    }
    ids.push(row);
  }
  for (let k = 0; k + 1 < ids.length; k++) for (let q = 0; q < n; q++) { const q1 = (q + 1) % n, a0 = ids[k], a1 = ids[k + 1]; PARK.idx.push(a0[q], a0[q1], a1[q1], a0[q], a1[q1], a1[q]); }
}
// one near tree (D.TREES: where it stands, its crown's height and size, its trunk; t.i its place in the data), from a seed
// of its own: crown(0) and crown(1) its leaf clumps (two steps of the load, the first half of the work and the second),
// wood() its trunk, limbs and core (the next), one seed's draws between them in the same order as when they were one step
const PARK_FINE = -0.25;   // (a clump is fine when its way out of the crown is within about 105 degrees of the seat's)
const PARK_LEAF = [[0.060, 0.105, 0.026], [0.046, 0.082, 0.030], [0.052, 0.096, 0.040], [0.072, 0.100, 0.024]];   // (a lime's fresh green, an oak's darker olive, a cooler green, a yellower one)
const PARK_BARK = [[0.085, 0.072, 0.058], [0.070, 0.060, 0.050], [0.090, 0.082, 0.070], [0.078, 0.064, 0.050]];
// a hash of whole numbers to 0..1 (the clumps' outline: no draw from the seed, so the seed's sequence stays the trees')
const parkH = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
function parkTree(t) {
  const D = PICNIC_DATA, seat = [0, 1.6, 0], r = K.rng(61 + 7 * t.i);
  // (the egg: the crown's ball, a little deeper below its middle than above, as a park tree's crown hangs)
  const y0 = meadowY(t.x, t.z), C = [t.x, t.h, t.z], hb = t.h - 0.8 * t.r, leaf = PARK_LEAF[t.i % 4], bark = PARK_BARK[t.i % 4];
  const Ey = y => (y < C[1] ? 0.95 : 0.84) * t.r;
  const lean = [0.04 * (r() - 0.5), 0.04 * (r() - 0.5)], axis = y => [t.x + lean[0] * (y - y0), t.z + lean[1] * (y - y0)];
  // (the bark's furrows are read along one way across the trunk, square to the way from the seat: no seam where it is seen)
  const across = Math.atan2(t.x, -t.z);
  // the crown's own measures at p: how far out in the egg (1 its surface), its normal there
  const eggR = p => Math.hypot((p[0] - C[0]) / t.r, (p[1] - C[1]) / Ey(p[1]), (p[2] - C[2]) / t.r);
  const eggN = p => parkN([(p[0] - C[0]) / (t.r * t.r), (p[1] - C[1]) / (Ey(p[1]) ** 2), (p[2] - C[2]) / (t.r * t.r)]);
  const sunAt = (p, n, o) => D.sunVisTrees(p[0] + n[0] * o, p[1] + n[1] * o, p[2] + n[2] * o);
  const sway = p => Math.min(1, Math.max(0, (p[1] - hb) / (2 * t.r))) * 0.85 + 0.15;
  // a lumpy ball: turned its own way (so no two clumps' facets line up), pushed out by three low lumps, its outline broken
  // by a high one and by each vertex's own small step out or in and aside (a hash of the clump and the vertex, no draw
  // from the seed: the straight edges become a leaf cluster's ragged ones); its normals the smooth ball's and the egg's,
  // so the light stays round. fine: the 320-triangle ball (a clump facing the seat), its steps smaller as its edges are
  let nb = 0;
  const ball = (c0, rc, out, lump, col, core, ph, fine) => {
    const B = fine ? PARK_BALL2 : PARK_BALL, keep = [], ids = new Map(), sd = ++nb + 97 * t.i;
    const ca = Math.cos(ph), sa = Math.sin(ph), cb = Math.cos(lump[4]), sb = Math.sin(lump[4]);
    const U = B.v.map(u => { const x = ca * u[0] + sa * u[2], z = -sa * u[0] + ca * u[2]; return [x, cb * u[1] - sb * z, sb * u[1] + cb * z]; });
    for (let i = 0; i < B.f.length; i += 3) {
      const a = U[B.f[i]], b = U[B.f[i + 1]], cc = U[B.f[i + 2]], m = [a[0] + b[0] + cc[0], a[1] + b[1] + cc[1], a[2] + b[2] + cc[2]];
      if (out && (m[0] * out[0] + m[1] * out[1] + m[2] * out[2]) / 3 < -0.2) continue;   // (its inner side, hidden in the crown)
      keep.push(B.f[i], B.f[i + 1], B.f[i + 2]);
    }
    const jit = core ? 0.5 : fine ? 0.6 : 1;
    for (const v of keep) {
      if (ids.has(v)) continue;
      const u = U[v], L = 1 + lump[0] * Math.sin(3.1 * u[0] + lump[3]) * Math.sin(2.7 * u[2] + lump[4]) + lump[1] * Math.sin(4.3 * u[1] + lump[5]) + lump[2] * Math.sin(5.9 * u[0] - 4.7 * u[2] + lump[3])
        + jit * (0.05 * Math.sin(9.3 * u[0] + lump[5]) * Math.sin(8.1 * u[2] + lump[3]) + 0.12 * (parkH(sd, v, 1) - 0.5))
        + (fine ? 0.035 * Math.sin(17.3 * u[1] + lump[4]) * Math.sin(15.1 * u[0] - 13.7 * u[2] + lump[5]) : 0);
      const o = [0, 2, 3].map(k => jit * 0.06 * (parkH(sd, v, k + 2) - 0.5));
      const p = [c0[0] + (u[0] * L + o[0]) * rc, c0[1] + (u[1] * L + o[1]) * rc * (u[1] < 0 ? 0.7 : 0.92), c0[2] + (u[2] * L + o[2]) * rc];
      const ne = eggN(p), n = parkN([0.38 * u[0] + 0.62 * ne[0], 0.38 * u[1] + 0.62 * ne[1], 0.38 * u[2] + 0.62 * ne[2]]), e = eggR(p);
      // occlusion: deeper in the egg darker, a clump's underside and the crown's lower part darker; thin at its rim
      const occ = core ? 0.22 : (0.22 + 0.78 * parkS(0.55, 1.1, e)) * (0.78 + 0.22 * (0.5 + 0.5 * u[1])) * (0.72 + 0.28 * parkS(-0.9, 0.5, (p[1] - C[1]) / Ey(p[1])));
      ids.set(v, parkV(p, n, col, sunAt(p, ne, 0.3), [occ, core ? 0 : parkS(0.86, 1.14, e), 1, 0], [sway(p), ph + 0.8 * (u[0] + u[2])]));
    }
    for (const v of keep) PARK.idx.push(ids.get(v));
  };
  // the clumps: places on the egg from a spiral (none on its lowest part), each pushed out a share of the way, sized and
  // lumped by the seed, nearest the seat first
  const clumps = () => {
    const N = 46, cl = [];
    for (let k = 0; k < N; k++) {
      const y = 1 - 2 * (k + 0.5) / N;
      if (y < -0.8) continue;
      const a = k * 2.39996 + 0.6 * r(), s = Math.sqrt(1 - y * y), d = parkN([s * Math.cos(a) + 0.2 * (r() - 0.5), y + 0.12 * (r() - 0.5), s * Math.sin(a) + 0.2 * (r() - 0.5)]);
      const reach = 0.62 + 0.22 * r() + (y > 0.3 ? 0.05 : 0), rc = t.r * (0.21 + 0.13 * r()) * (y < -0.3 ? 0.85 : 1);
      const c = [C[0] + d[0] * t.r * reach, C[1] + d[1] * Ey(C[1] + d[1]) * reach, C[2] + d[2] * t.r * reach];
      cl.push({ c, d, rc, ph: r() * 6.283, w: [0.15 * r(), 0.15 * r(), 0.12 * r(), r() * 6.283, r() * 6.283, r() * 6.283], tint: 0.85 + 0.3 * r(), yel: r() * 0.35 });
    }
    cl.sort((a, b) => Math.hypot(a.c[0] - seat[0], a.c[1] - seat[1], a.c[2] - seat[2]) - Math.hypot(b.c[0] - seat[0], b.c[1] - seat[1], b.c[2] - seat[2]));
    // (the clumps on the seat's side and its edges finer: their outlines are the ones seen against the sky and each other)
    const ts = parkN([seat[0] - C[0], seat[1] - C[1], seat[2] - C[2]]);
    for (const k of cl) k.fine = k.d[0] * ts[0] + k.d[1] * ts[1] + k.d[2] * ts[2] > PARK_FINE;
    return cl;
  };
  let cl = null;
  return {
    // the clumps drawn, half the work (a fine clump four of a coarse one's) a call
    crown(h) {
      if (!cl) cl = clumps();
      const w = k => (k.fine ? 4 : 1), all = cl.reduce((s, k) => s + w(k), 0);
      let acc = 0, i = 0;
      for (; i < cl.length && acc < all / 2; i++) acc += w(cl[i]);
      for (const k of h ? cl.slice(i) : cl.slice(0, i)) ball(k.c, k.rc, k.d, k.w, [leaf[0] * k.tint * (1 + k.yel), leaf[1] * k.tint * (1 + 0.4 * k.yel), leaf[2] * k.tint], false, k.ph, k.fine);
    },
    // the trunk (rings from below the ground to the crown's middle, tapering; buttress roots at the foot, five lobes; bark
    // ridges round it; a lean of its own), the four main limbs (up and out into the crown, bending upwards, thinning) and
    // the core (a dark ball in the crown's middle, what the gaps between the clumps show)
    wood() {
      const th0 = r() * 6.283, rings = [], w0 = PARK.idx.length;   // (w0, wc: where the wood and its core begin, for parkFew)
      for (const f of [-0.3, 0, 0.1, 0.22, 0.38, 0.6, 0.95, 1.5, 2.2, 3.0]) if (y0 + f < hb) rings.push(y0 + f);
      rings.push(hb, hb + 0.35 * (t.h - hb), t.h - 0.1 * t.r);
      const radAt = y => t.tr * (y < hb ? 1.2 - 0.4 * (y - y0) / (hb - y0) : 0.8 - 0.5 * (y - hb) / (t.h - hb));
      parkTube(rings.map(y => { const a = axis(y); return [[a[0], y, a[1]], radAt(y)]; }), 16, (k, q, th, c, d) => {
        const y = c[1], fl = Math.exp(-Math.max(0, y - y0) / 0.3), lobe = Math.pow(0.5 + 0.5 * Math.cos(5 * (th - th0)), 3);
        const ridge = 1 + 0.06 * Math.sin(11 * th + 1.4 * Math.sin(1.3 * y)) * (1 - 0.6 * fl);
        const rad = radAt(y) * (1 + fl * (0.3 + 1.3 * lobe)) * ridge, rad2 = radAt(y + 0.08) * (1 + Math.exp(-Math.max(0, y + 0.08 - y0) / 0.3) * (0.3 + 1.3 * lobe)) * ridge;
        const p = [c[0] + d[0] * rad, y, c[2] + d[2] * rad], n = parkN([d[0], (rad - rad2) / 0.08, d[2]]);
        const occ = Math.min(0.55 + 0.45 * parkS(-0.15, 1.6, y - y0), y > hb ? 0.5 : 1);
        return parkV(p, n, bark, sunAt(p, n, 0.1), [occ, 0, 0, 0], [y > hb ? 0.25 * sway(p) : 0, across]);
      });
      for (let l = 0; l < 4; l++) {
        const yb = hb - 0.1 * t.r + 0.35 * t.r * r(), az = th0 + l * 1.57 + 0.5 * (r() - 0.5), el = 0.55 + 0.4 * r(), len = t.r * (0.55 + 0.2 * r()), a = axis(yb), R = [];
        for (let s = 0; s <= 4; s++) {
          const f = s / 4, e = el + 0.35 * f, h = Math.cos(e) * len * f, p = [a[0] + Math.cos(az) * h, yb + Math.sin(el) * len * f + 0.15 * len * f * f, a[1] + Math.sin(az) * h];
          R.push([p, t.tr * (0.5 - 0.38 * f)]);
        }
        parkTube(R, 6, (k, q, th, c, d, rad) => { const p = [c[0] + d[0] * rad, c[1] + d[1] * rad, c[2] + d[2] * rad]; return parkV(p, d, bark, sunAt(p, d, 0.1), [0.45 + 0.25 * k / 4, 0, 0, 0], [sway(p) * 0.6, across]); });
      }
      const wc = PARK.idx.length;
      ball([C[0], C[1] - 0.05 * t.r, C[2]], 0.7 * t.r, null, [0.12, 0.1, 0.08, 1.1, 2.3, 0.7], [leaf[0] * 0.8, leaf[1] * 0.8, leaf[2] * 0.8], true, r() * 6.283);
      (PARK.wood = PARK.wood || []).push([w0 / 3, wc / 3, PARK.idx.length / 3]);
    },
  };
}
// the tree line's three rows: the front at the data's distance (lineR) less 1.5 m, its tops the data's line (lineH: the
// tall stand in the sun's sector and the gap the sun comes through), the two behind it taller, paler and hazier
const PARK_ROWS = [
  { dR: -1.5, hk: [0.9, 1.08], w: [6, 11], n: 500, lv: [0, 0.35, 0.6, 0.8, 0.93, 1], haze: 0, pale: 0 },
  { dR: 6, hk: [1.0, 1.22], w: [7, 13], n: 330, lv: [-1, 0.84, 1], haze: 0.06, pale: 0.12 },
  { dR: 15, hk: [1.05, 1.32], w: [9, 16], n: 250, lv: [-1, 0.86, 1], haze: 0.13, pale: 0.25 },
];
const PARK_HUE = [[0.040, 0.070, 0.026], [0.050, 0.075, 0.024], [0.036, 0.062, 0.034], [0.056, 0.072, 0.023], [0.045, 0.060, 0.030], [0.054, 0.064, 0.028]];
// one row of the tree line: its crowns along the ring (made at once, from the row's seed), then column(a) for each of its
// columns in order (the tree line's job makes them a share at a time), then finish(): the quads between the columns and,
// in the front row, the leaf clumps along the gap's sides
function parkRow(ri) {
  const D = PICNIC_DATA, r = K.rng(67 + 13 * ri), TAN = D.SUN.dir[1] / Math.hypot(D.SUN.dir[0], D.SUN.dir[2]), gw = D.LINE.gapW / 2 / D.LINE.gapR;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), TAU = 2 * Math.PI;
  const row = PARK_ROWS[ri], front = PARK.front, cr = [];   // (front: the front row's top by azimuth; the rows behind start below it)
  for (let az = -Math.PI; az < Math.PI;) {
    // (a taller crown is a wider one, the tall stand's old trees, but at most 1.6 times: a tall stand is several crowns,
    // not one wall; behind the tall stand, no more than a little taller than it)
    const H0 = D.lineH(az), T = H0 * Math.min(row.hk[0] + (row.hk[1] - row.hk[0]) * r(), H0 > 14 ? 1.1 : 2), R = D.lineR(az) + row.dR;
    const hw = (row.w[0] + (row.w[1] - row.w[0]) * r()) / 2 * Math.min(1.6, Math.max(1, T / 11)), rc = Math.min(hw * (0.65 + 0.3 * r()), 0.42 * T);
    const h = PARK_HUE[Math.floor(r() * PARK_HUE.length)], k = 0.85 + 0.3 * r();
    cr.push({ az, hw, T, rc, col: [h[0] * k, h[1] * k, h[2] * k], ph: [r() * 6.283, r() * 6.283] });
    az += hw / R * (1.05 + 0.5 * r());
  }
  const top = (az, R) => {   // the highest dome over az, and which
    let best = -1, bi = 0;
    for (let i = 0; i < cr.length; i++) {
      const c = cr[i], u = wrap(az - c.az) * R / c.hw;
      if (u <= -1 || u >= 1) continue;
      // (the dome's top lumpy: the clusters of leaves along its outline)
      const y = c.T - c.rc + c.rc * Math.sqrt(1 - u * u) * (1 + 0.06 * Math.sin(7 * u + c.ph[0]) + 0.03 * Math.sin(13 * u + c.ph[1]));
      if (y > best) { best = y; bi = i; }
    }
    return [best, bi];
  };
  // the gap: at its middle the front row no higher than the data's line there and the rows behind below the sun's way at
  // their distance (so the light the bakes let through is what is seen); its sides a slope of crowns rising to the full
  // height over three gap widths, eased, not a sheer cut; the front row never below the sun's way past the gap's edge
  const SUNY = D.LINE.gapR * TAN, GS = 4;
  const cap = (az, T, R0) => {
    const gd = Math.abs(wrap(az - D.GAP));
    if (gd >= GS * gw) return T;
    const base = ri ? R0 * TAN - 1.2 : Math.min(D.lineH(az), SUNY) + 0.3;
    return Math.min(T, base + (T - base) * parkS(1.0 * gw, GS * gw, gd));
  };
  // the stand's relief: each column in or out by up to 0.35 m, slowly along the ring and different at each level (j
  // continuous), and its slopes for the normal (along the ring per metre, up per level)
  const relief = (az, j) => 0.35 * (0.6 * Math.sin(31 * az + 1.7 * j + 3.1 * ri) + 0.4 * Math.sin(73 * az + 2.9 * j + 1.3 * ri));
  const reliefS = (az, j) => 0.35 * (0.6 * 31 * Math.cos(31 * az + 1.7 * j + 3.1 * ri) + 0.4 * 73 * Math.cos(73 * az + 2.9 * j + 1.3 * ri));
  const cols = [], tops = [], lv = row.lv;
  return {
    row, a: 0,
    column(a) {
      const az = a / row.n * TAU - Math.PI, R0 = D.lineR(az) + row.dR, sx = Math.sin(az), cz = Math.cos(az);
      let [T, bi] = top(az, R0);
      const c = cr[bi], g0 = meadowY(R0 * sx, R0 * cz) - 0.5;
      if (T < 0) T = D.lineH(az) * row.hk[0];
      const Tc = cap(az, T, R0), lo = Tc - T;   // (lo: how far the gap's slope lowers this column; its dome goes down with it)
      T = Tc;
      tops.push(T);
      // the band's levels: from the ground (the front row) or from below the front row's top (the rows behind)
      const y0 = ri ? Math.min(0.55 * T, 0.8 * front(az) * R0 / (D.lineR(az) + PARK_ROWS[0].dR)) : g0;
      // (the tall stand's sector, lit from behind: its crowns' tops less sunlit than the far side's, lit from the front)
      const sect = Math.max(0, Math.cos(Math.min(1, Math.abs(wrap(az - D.GAP)) / D.LINE.sector) * Math.PI / 2));
      const col = [];
      for (let j = 0; j < lv.length; j++) {
        const f = lv[j] < 0 ? 0 : lv[j], last = j === lv.length - 1;
        let y = j === 0 ? y0 : y0 + (T - y0) * f;
        // (the stand's relief: each level between the ground and the top up or down by up to 0.4 m, slowly along the ring,
        // never past its neighbours)
        if (j > 0 && !last) y += Math.min(0.4, 0.4 * (T - y0) * Math.min(f - Math.max(0, lv[j - 1]), lv[j + 1] - f)) * Math.sin(47 * az + 2.3 * j + 1.7 * ri);
        // the dome's frame here: across (u) and up (v) in its own measures, its depth towards the centre (nz)
        const u = Math.max(-1, Math.min(1, wrap(az - c.az) * R0 / c.hw)), v = (y - (c.T + lo - c.rc)) / c.rc, inD = [-sx, 0, -cz], tg = [cz, 0, -sx];
        // (below the dome, the wood's edge under the crowns: facing the centre, a little down, bulging as the dome's foot)
        const low = parkS(-0.2, -0.75, v), nz = Math.sqrt(Math.max(0.05, 1 - u * u - Math.max(v, -0.4) ** 2));
        const nd = parkN([0.5 * u, 0.7 * v + 0.15, nz + 0.5]), nl = parkN([nd[0] * (1 - low), nd[1] * (1 - low) - 0.08 * low, nd[2] * (1 - low) + low]);
        // (the normal tilted as the relief turns the face: along the ring by its slope there, up by its change between
        // levels: no smooth curtain, the stand's masses of leaves catch the light one by one)
        const rs = 1.5 * reliefS(az, j) / R0, ry = 1.5 * (relief(az, j + 0.5) - relief(az, j - 0.5)) / Math.max(1.5, (T - y0) / lv.length);
        const n = parkN([nl[0] * tg[0] + nl[2] * inD[0] + rs * tg[0], nl[1] + ry, nl[0] * tg[2] + nl[2] * inD[2] + rs * tg[2]]);
        const bulge = (nz * (1 - low) + 0.5 * low) * c.hw * 0.4, R = R0 - bulge + relief(az, j);
        const p = [R * sx, y, R * cz];
        const occ = (0.4 + 0.6 * parkS(-1.1, 0.7, v)) * (1 - 0.3 * (1 - low) * parkS(0.8, 1, Math.abs(u)));
        const thin = 0.8 * parkS(0.55, 0.95, v) * (1 - low);
        const sun = 0.3 + (0.7 - 0.35 * sect) * parkS(-0.7, 0.55, v);
        // (each crown its own hue; low down, under the crowns, one dark green of the wood's edge)
        const cc = [c.col[0] + (0.034 - c.col[0]) * low, c.col[1] + (0.052 - c.col[1]) * low, c.col[2] + (0.030 - c.col[2]) * low];
        const pc = [cc[0] + (0.08 - cc[0]) * row.pale, cc[1] + (0.10 - cc[1]) * row.pale, cc[2] + (0.09 - cc[2]) * row.pale];
        col.push(parkV(p, n, pc, sun, [occ, thin, 2, row.haze], [0.8 * parkS(0.5, 1, f), c.az * 7.1 + 2.3 * ri]));
      }
      cols.push(col);
    },
    finish() {
      for (let a = 0; a < row.n; a++) {
        const p = cols[a], q = cols[(a + 1) % row.n];
        for (let k = 0; k + 1 < p.length; k++) PARK.idx.push(p[k], q[k + 1], q[k], p[k], p[k + 1], q[k + 1]);
      }
      // (the gap's two sides: leaf clumps along the slope, their tops above its line, so its outline is crowns)
      if (!ri) for (const sd of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const rc = 1.1 + 0.5 * r(), gd = (1.3 + 0.44 * k + 0.12 * r()) * gw, az = D.GAP + sd * gd, R = D.lineR(az) + row.dR - 0.6 - 0.8 * r(), sx = Math.sin(az), cz = Math.cos(az);
          let T0 = top(az, D.lineR(az) + row.dR)[0];
          if (T0 < 0) T0 = D.lineH(az) * row.hk[0];
          const y = cap(az, T0, R) - 0.55 * rc;
          const c0 = [R * sx, y, R * cz], inD = [-sx, 0, -cz], h = PARK_HUE[Math.floor(r() * PARK_HUE.length)], ph = r() * 6.283, ids = [];
          for (const u of PARK_BALL.v) {
            const L = 1 + 0.14 * Math.sin(3.1 * u[0] + ph) * Math.sin(2.7 * u[2] + 1.3 * ph) + 0.1 * Math.sin(4.3 * u[1] + ph) + 0.05 * Math.sin(9.3 * u[0] + 2 * ph) * Math.sin(8.1 * u[2]);
            const q = [c0[0] + u[0] * rc * L, c0[1] + u[1] * rc * L * (u[1] < 0 ? 0.7 : 0.92), c0[2] + u[2] * rc * L];
            const n = parkN([0.6 * u[0] + 0.4 * inD[0], 0.6 * u[1], 0.6 * u[2] + 0.4 * inD[2]]), up = 0.5 + 0.5 * u[1];
            ids.push(parkV(q, n, h, 0.4 + 0.5 * up, [0.55 + 0.4 * up, 0.5 * up, 2, 0], [0.5, ph + 0.8 * (u[0] + u[2])]));
          }
          for (let i = 0; i < PARK_BALL.f.length; i++) PARK.idx.push(ids[PARK_BALL.f[i]]);
        }
      }
      if (!ri) PARK.front = az => { const f = ((az + Math.PI) / TAU * row.n % row.n + row.n) % row.n, i = Math.floor(f), j = (i + 1) % row.n, s = f - i; return tops[i] * (1 - s) + tops[j] * s; };
    },
  };
}
// the park's vertices packed for the GPU, 28 bytes each where they were 64: the normal in bytes (with a spare), the colour
// in bytes (its rgb times PARK_CK, the darkest greens kept to about 2 %: they are all under 0.17), its sun; the leaf terms
// in bytes (the kind 0 bark, 1 leaf, 2 the tree line as 0, 0.5, 1); the sway's reach and phase in 16 bits (the phase over
// PARK_PH); the position stays float (its box, the bench's near ball and the test's free head read it)
const PARK_CK = 6, PARK_PH = 32;
// picnic.far 2 and 4: the park's triangles again in their order (written after them in the index; the draw range picks
// one), less those whose plane has the seat's head (PARK_SEAT, between seated and standing) more than PARK_EYE behind it:
// they face away from every eye within 4 m of it, so the GPU would cull them for each eye, but only after fetching and
// placing them. So 2 and 4 are for the seat and the room: in the room nothing is missing, but a head further out
// (walking with the sticks in VR, the page's camera taken far out) sees a near crown's far side open (test J's walked
// views, 7 and 10 m out, count it); never the default without an answer for walking (a margin of 8 m would leave out
// only 4,621 of the 8,660).
// Each near tree's core goes before its trunk and limbs, whose parts inside it then fail the depth test unshaded
const PARK_EYE = 4, PARK_SEAT = [0, 1.2, 0];
function parkFew(A) {
  const P = A.pos, I = A.idx, S = PARK_SEAT, out = [], runs = [];
  let at = 0;
  for (const [w0, wc, we] of A.wood || []) { runs.push([at, w0], [wc, we], [w0, wc]); at = we; }
  runs.push([at, I.length / 3]);
  for (const [t0, t1] of runs) for (let t = t0; t < t1; t++) {
    const a = 3 * I[3 * t], b = 3 * I[3 * t + 1], c = 3 * I[3 * t + 2];
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (l > 0 && ((S[0] - P[a]) * nx + (S[1] - P[a + 1]) * ny + (S[2] - P[a + 2]) * nz) / l < -PARK_EYE) continue;
    out.push(I[3 * t], I[3 * t + 1], I[3 * t + 2]);
  }
  return out;
}
function parkGeometry() {
  const A = PARK, n = A.pos.length / 3, N = new Int8Array(4 * n), Cc = new Uint8Array(4 * n), Lf = new Uint8Array(4 * n), Sw = new Int16Array(2 * n);
  const u8 = v => Math.max(0, Math.min(255, Math.round(v * 255))), s8 = v => Math.max(-127, Math.min(127, Math.round(v * 127)));
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) { N[4 * i + k] = s8(A.nrm[3 * i + k]); Cc[4 * i + k] = u8(A.col[4 * i + k] * PARK_CK); }
    Cc[4 * i + 3] = u8(A.col[4 * i + 3]);
    Lf[4 * i] = u8(A.leaf[4 * i]); Lf[4 * i + 1] = u8(A.leaf[4 * i + 1]); Lf[4 * i + 2] = u8(A.leaf[4 * i + 2] / 2); Lf[4 * i + 3] = u8(A.leaf[4 * i + 3]);
    Sw[2 * i] = Math.round(Math.max(0, Math.min(1, A.sway[2 * i])) * 32767); Sw[2 * i + 1] = Math.round(Math.max(-1, Math.min(1, A.sway[2 * i + 1] / PARK_PH)) * 32767);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(A.pos, 3)); g.setAttribute('aN', new THREE.BufferAttribute(N, 4, true));
  g.setAttribute('aCol', new THREE.BufferAttribute(Cc, 4, true)); g.setAttribute('aLeaf', new THREE.BufferAttribute(Lf, 4, true));
  const few = A.few;
  g.setAttribute('aSway', new THREE.BufferAttribute(Sw, 2, true)); g.setIndex(A.idx.concat(few)); g.computeBoundingSphere();
  g.userData.trees = A.trees; g.userData.few = [A.idx.length, few.length];   // (far 2 and 4's draw range)
  for (const k of ['pos', 'nrm', 'col', 'leaf', 'sway', 'idx', 'wood']) A[k] = [];   // (the arrays are the geometry's now)
  A.few = null;
  return g;
}
const MEADOW_JOBS = [
  // the ground: rings from the centre outwards (the inner 8 m first: picnic.far 0 draws only those), its far vertices
  // shaded by the trees (sunVisTrees), a weight for the ground map's reach. Half the rings a call, the mesh in a call after
  () => {
    const D = PICNIC_DATA, C = D.CENTRE, NS = 48, NR = 64;
    const W = MEADOW.gnd = MEADOW.gnd || { i: 1, pos: [C[0], 0, C[2]], sh: [D.sunVisTrees(C[0], 0.02, C[2]), 0] }, pos = W.pos, sh = W.sh, i0 = W.i;
    for (const end = Math.min(NR, W.i + NR / 2 - 1); W.i <= end; W.i++) {
      const i = W.i, r = 60 * Math.pow(i / NR, 2.4);
      for (let s = 0; s < NS; s++) {
        const a = (s + 0.5 * (i % 2)) / NS * 2 * Math.PI, x = C[0] + r * Math.sin(a), z = C[2] + r * Math.cos(a);
        pos.push(x, meadowY(x, z), z); sh.push(D.sunVisTrees(x, 0.02, z), r);
      }
    }
    if (W.i > i0) return false;
    const idx = [];
    let near = 0;
    for (let s = 0; s < NS; s++) idx.push(0, 1 + s, 1 + (s + 1) % NS);
    for (let i = 1; i < NR; i++) {
      const a0 = 1 + (i - 1) * NS, b0 = 1 + i * NS;
      for (let s = 0; s < NS; s++) {
        const s1 = (s + 1) % NS;
        if (i % 2) idx.push(a0 + s, b0 + s, b0 + s1, a0 + s, b0 + s1, a0 + s1);
        else idx.push(a0 + s, b0 + s, a0 + s1, a0 + s1, b0 + s, b0 + s1);
      }
      if (60 * Math.pow(i / NR, 2.4) < 8) near = idx.length;
    }
    // picnic.far 2 and 4: the near rings again, then the far rings less the triangles wholly past the tree line's foot:
    // its front row stands at least 1.15 m inside lineR (1.5 m, less its relief) and reaches below the ground, so from
    // inside the ring they only fail the depth test. A triangle goes when its nearest point (the chord's sag off) is past
    // lineR less 1 m all along its azimuths (lineR sampled 16 times across them, with room for how fast it can change)
    const all = idx.length, past = (a, b, c) => {
      let lo = 0, hi = 0, r = Math.min(Math.hypot(pos[3 * a], pos[3 * a + 2]), Math.hypot(pos[3 * b], pos[3 * b + 2]), Math.hypot(pos[3 * c], pos[3 * c + 2]));
      if (r < D.LINE.r0 - 1) return false;   // (lineR is never under LINE.r0: most of the far rings are kept at once)
      const az0 = Math.atan2(pos[3 * a], pos[3 * a + 2]);
      for (const v of [b, c]) { const d = Math.atan2(pos[3 * v], pos[3 * v + 2]) - az0, w = Math.atan2(Math.sin(d), Math.cos(d)); lo = Math.min(lo, w); hi = Math.max(hi, w); }
      r *= Math.cos((hi - lo) / 2);
      for (let k = 0; k <= 16; k++) if (r <= D.lineR(az0 + lo + (hi - lo) * k / 16) - 1 + 60 * (hi - lo) / 32) return false;
      return true;
    };
    for (let i = 0; i < near; i++) idx.push(idx[i]);
    for (let i = near; i < all; i += 3) if (!past(idx[i], idx[i + 1], idx[i + 2])) idx.push(idx[i], idx[i + 1], idx[i + 2]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aShade', new THREE.Float32BufferAttribute(sh, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    g.userData.near = near; g.userData.all = all; g.userData.few = [all, idx.length - all];   // (far 0, 1 and 3, 2 and 4)
    MEADOW.geo.ground = g; MEADOW.gnd = null;
    return true;
  },
  // the grass: one tuft of four curved blades (each a quad and a tip: 3 triangles, the bend's two halves meeting at half
  // its height, where a two-piece line follows s squared best), and 2 x 2,400 tufts placed from a seed (stored shuffled:
  // any first share of them covers the meadow evenly), each with its sun, occlusion and pressure read from the ground map
  // here, on the CPU
  () => {
    const D = PICNIC_DATA, G = D.GRASS, C = D.CENTRE, B = D.BLANKET, r = K.rng(G.seed), pos = [], nrm = [], bl = [], idx = [];
    for (let b = 0; b < G.blades; b++) {
      const ph = r() * 2 * Math.PI, lean = 0.15 + 0.35 * r(), hb = 0.6 + 0.4 * r(), w0 = 0.035 + 0.02 * r(), straw = r() < 0.12 ? 1 : 0;
      const ox = 0.08 * (r() - 0.5), oz = 0.08 * (r() - 0.5), dx = Math.cos(ph), dz = Math.sin(ph), sx = -dz, sz = dx, base = pos.length / 3, kind = r() * 6.283;
      const at = s => [ox + dx * lean * s * s * hb, s * hb * (1 - 0.15 * lean * s), oz + dz * lean * s * s * hb];
      for (const s of [0, 0.5]) {
        const c = at(s), w = w0 * Math.pow(1 - s, 0.8) * 0.5, n = [dx * (1 - 2 * lean * s) + 0.0, 2 * lean * s + 0.3, dz * (1 - 2 * lean * s)];
        pos.push(c[0] - sx * w, c[1], c[2] - sz * w, c[0] + sx * w, c[1], c[2] + sz * w);
        nrm.push(...n, ...n); bl.push(s, -1, kind, straw, s, 1, kind, straw);
      }
      const t = at(1);
      pos.push(...t); nrm.push(dx, 1, dz); bl.push(1, 0, kind, straw);
      idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3, base + 2, base + 4, base + 3);
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aBlade', new THREE.Float32BufferAttribute(bl, 4)); g.setIndex(idx);
    const n = 2 * G.n, iP = new Float32Array(4 * n), iC = new Float32Array(4 * n), bx0 = B.c[0] - B.w / 2, bx1 = B.c[0] + B.w / 2, bz0 = B.c[1] - B.d / 2, bz1 = B.c[1] + B.d / 2;
    for (let k = 0; k < n;) {
      const rr = G.r * Math.sqrt(r()), a = r() * 2 * Math.PI, x = C[0] + rr * Math.sin(a), z = C[2] + rr * Math.cos(a);
      if (x > bx0 && x < bx1 && z > bz0 && z < bz1) continue;   // (none under the blanket)
      const [sun, ao, press] = PLOOK.groundAt(x, z);
      if (press < 0.05) continue;
      // the ragged edge: tufts shrink to nothing between 3 and 3.5 m (scale, never alpha), the edge itself wavy
      const edge = 1 - K.smooth((rr - G.rIn - 0.25 * Math.sin(3 * a + 1.1) - 0.15 * Math.sin(7 * a)) / (G.r - G.rIn));
      iP.set([x, z, r() * 2 * Math.PI, (G.h[0] + (G.h[1] - G.h[0]) * r()) * edge], 4 * k);
      iC.set([r(), sun, ao, press], 4 * k);
      k++;
    }
    g.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(iC, 4));
    g.instanceCount = G.n;
    MEADOW.geo.grass = g;
    return true;
  },
  // the flowers: daisies (a stalk, three leaves, a yellow heart and ten petals: 44 triangles) and clover (four trefoil
  // leaves on stalks: 52), one mesh in the scene's frame; each vertex its colour, its share of the height, its phase,
  // and the ground map's sun and occlusion at its root
  () => {
    const D = PICNIC_DATA, P = D.PLANTS, C = D.CENTRE, B = D.BLANKET, r = K.rng(P.seed), pos = [], nrm = [], col = [], sw = [], idx = [];
    const vert = (p, n, c, h, ph, s) => { pos.push(...p); nrm.push(...n); col.push(...c); sw.push(h, ph, s[0], s[1]); return pos.length / 3 - 1; };
    const tri = (a, b, c) => idx.push(a, b, c);
    const spot = () => {
      for (;;) {
        const rr = 0.9 + (P.r - 0.9) * Math.sqrt(r()), a = r() * 2 * Math.PI, x = B.c[0] + rr * 1.15 * Math.sin(a), z = B.c[1] + rr * Math.cos(a);
        const e = Math.max(Math.abs(x - B.c[0]) - B.w / 2, Math.abs(z - B.c[1]) - B.d / 2), d = Math.hypot(x - C[0], z - C[2]);
        if (e > 0.06 && d < P.r) return [x, z];
      }
    };
    for (let f = 0; f < P.daisies; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, h = 0.07 + 0.07 * r(), lx = 0.02 * (r() - 0.5), lz = 0.02 * (r() - 0.5);
      const top = [x + lx, h, z + lz], green = [0.08, 0.16, 0.035];
      // the stalk: a thin three-sided prism, two segments
      const ring = (y, t) => [0, 1, 2].map(k => { const a = k / 3 * 6.283; return vert([x + lx * t + 0.0015 * Math.cos(a), y, z + lz * t + 0.0015 * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], green, t, ph, s); });
      const r0 = ring(0, 0), r1 = ring(h * 0.5, 0.5), r2 = ring(h, 1);
      for (const [a, b] of [[r0, r1], [r1, r2]]) for (let k = 0; k < 3; k++) { const k1 = (k + 1) % 3; tri(a[k], b[k], b[k1]); tri(a[k], b[k1], a[k1]); }
      // three leaves at the root
      for (let l = 0; l < 3; l++) {
        const a = r() * 6.283, L = 0.03 + 0.02 * r(), dx = Math.cos(a), dz = Math.sin(a);
        const v0 = vert([x, 0.004, z], [0, 1, 0], green, 0.1, ph, s), v1 = vert([x + dx * L * 0.5 - dz * 0.006, 0.012, z + dz * L * 0.5 + dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        const v2 = vert([x + dx * L, 0.008, z + dz * L], [0, 1, 0], green, 0.3, ph, s), v3 = vert([x + dx * L * 0.5 + dz * 0.006, 0.012, z + dz * L * 0.5 - dx * 0.006], [0, 1, 0], green, 0.2, ph, s);
        tri(v0, v1, v2); tri(v0, v2, v3);
      }
      // the flower: a yellow heart (six triangles) and ten white petals, facing up and a little towards the sun
      const up = [0.25 * D.SUN.dir[0], 1, 0.25 * D.SUN.dir[2]], yel = [0.75, 0.52, 0.04], wht = [0.86, 0.85, 0.80];
      const c0 = vert([top[0], top[1] + 0.002, top[2]], up, yel, 1, ph, s), hr = 0.004, pr = 0.011 + 0.004 * r();
      const hs = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * 6.283; return vert([top[0] + hr * Math.cos(a), top[1] + 0.001, top[2] + hr * Math.sin(a)], up, yel, 1, ph, s); });
      for (let k = 0; k < 6; k++) tri(c0, hs[(k + 1) % 6], hs[k]);
      for (let k = 0; k < 10; k++) {
        const a = (k + 0.3 * r()) / 10 * 6.283, ca = Math.cos(a), sa = Math.sin(a), w = 0.0022;
        const p0 = vert([top[0] + hr * 0.8 * ca - w * sa, top[1], top[2] + hr * 0.8 * sa + w * ca], up, wht, 1, ph, s);
        const p1 = vert([top[0] + hr * 0.8 * ca + w * sa, top[1], top[2] + hr * 0.8 * sa - w * ca], up, wht, 1, ph, s);
        const p2 = vert([top[0] + pr * ca, top[1] - 0.002, top[2] + pr * sa], up, wht, 1, ph, s);
        tri(p0, p2, p1); tri(p0, p1, p2);
      }
    }
    for (let f = 0; f < P.clover; f++) {
      const [x, z] = spot(), s = PLOOK.groundAt(x, z), ph = r() * 6.283, green = [0.06, 0.15, 0.03];
      for (let l = 0; l < 4; l++) {
        const a = r() * 6.283, d = 0.02 * r(), h = 0.03 + 0.03 * r(), px = x + d * Math.cos(a), pz = z + d * Math.sin(a), top = [px, h, pz];
        const s0 = vert([px - 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s1 = vert([px + 0.001, 0, pz], [1, 0, 0], green, 0, ph, s), s2 = vert(top, [1, 0, 0], green, 1, ph, s);
        tri(s0, s2, s1); tri(s0, s1, s2);
        const c = vert(top, [0, 1, 0], green, 1, ph, s);
        for (let q = 0; q < 3; q++) {
          const b = a + q / 3 * 6.283, L = 0.011 + 0.003 * r(), cb = Math.cos(b), sb = Math.sin(b), w = 0.006;
          const e1 = vert([top[0] + cb * L * 0.6 - sb * w, h + 0.002, top[2] + sb * L * 0.6 + cb * w], [0, 1, 0], green, 1, ph, s);
          const e2 = vert([top[0] + cb * L, h + 0.003, top[2] + sb * L], [0, 1, 0], [0.09, 0.19, 0.045], 1, ph, s);
          const e3 = vert([top[0] + cb * L * 0.6 + sb * w, h + 0.002, top[2] + sb * L * 0.6 - cb * w], [0, 1, 0], green, 1, ph, s);
          tri(c, e3, e2); tri(c, e2, e1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx); g.computeBoundingSphere();
    MEADOW.geo.plants = g;
    return true;
  },
  // the near trees, nearest the seat first: each a crown of lumpy leaf clumps round an egg (its silhouette broken up by
  // their sizes and reach, its underside open on the limbs), a dark core inside it, a trunk with its taper, root flare and
  // bark ridges, four main limbs up into the crown (parkTree). Three calls a tree (steps of the load): its crown in two
  // halves, its wood
  () => {
    const trees = PICNIC_DATA.TREES.map((t, i) => Object.assign({ i }, t)).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
    if (!PARK.tree) { PARK.tree = parkTree(trees[PARK.k = PARK.k || 0]); PARK.tree.crown(0); PARK.half = 1; return false; }
    if (PARK.half) { PARK.tree.crown(1); PARK.half = 0; return false; }
    PARK.tree.wood(); PARK.tree = null;
    PARK.trees = PARK.idx.length / 3;
    return ++PARK.k >= trees.length;
  },
  // the tree line: three rows of crowns round the ring (parkRow), the front row's tops the data's line, the two behind it
  // taller, paler and hazier; each row a band of columns whose top is its crowns' domes, its faces bulging towards the
  // centre as each dome does, its normals the domes', its occlusion deeper low down and between crowns; the gap kept clear
  // in every row. At most 1,500 vertices a call (the front row's 500 columns of six levels in two); the mesh after the last
  () => {
    if (!PARK.line) PARK.line = parkRow(PARK.row = PARK.row || 0);
    const L = PARK.line, end = Math.min(L.row.n, L.a + Math.floor(1500 / L.row.lv.length));
    while (L.a < end) L.column(L.a++);
    if (L.a < L.row.n) return false;
    L.finish(); PARK.line = null;
    return ++PARK.row >= PARK_ROWS.length;
  },
  // far 2 and 4's layout of the park (parkFew, a call of its own), then its mesh from its arrays, packed (parkGeometry), and
  // the sky's dome
  () => {
    if (!PARK.few) { PARK.few = parkFew(PARK); return false; }
    MEADOW.geo.park = parkGeometry();
    MEADOW.geo.sky = new THREE.SphereGeometry(300, 24, 12);
    return true;
  },
];
SETS.meadow = function (K) {
  const { THREE } = K, D = PICNIC_DATA;
  const set = K.newSet('meadow'), G = MEADOW.geo, P = PLOOK;
  const mesh = (g, m, order, cull) => { const o = new THREE.Mesh(g, m); o.renderOrder = order; o.frustumCulled = cull !== false; set.group.add(o); return o; };
  // the grass: bent with the square of its height, swaying (two sines and a gust front), its normals pushed upwards (a
  // soft mat, not knife edges); root to tip in colour, the ground map's terms, blades glowing towards the sun. Its
  // fragment stage at half precision (PL_MEDIUMP: no texture, no specular, within 3.5 m)
  const grass = mesh(G.grass, P.plMat(set, 'grass', { side: THREE.DoubleSide, defines: { PL_MEDIUMP: 1 }, vs: `
attribute vec4 aBlade, iP, iC;
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float c = cos(iP.z), s = sin(iP.z), press = iC.w;
  vec3 q = position;
  q = vec3(c * q.x - s * q.z, q.y * mix(0.3, 1.0, press), s * q.x + c * q.z) * iP.w;
  vec3 root = vec3(iP.x, 0.0, iP.y), p = root + q + plSway(root, aBlade.x, aBlade.z + 3.1 * iP.x + 2.3 * iP.y) * (iP.w * 9.0 * press);
  vec3 n = vec3(c * normal.x - s * normal.z, normal.y, s * normal.x + c * normal.z);
  vN = normalize(mix(normalize(n), vec3(0.0, 1.0, 0.0), 0.6));
  vP = p; vV = plCam() - p; vB = aBlade; vC = iC;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN;
varying vec4 vB, vC;
void main() {
  float h = vB.x;
  vec3 alb = mix(vec3(0.030, 0.045, 0.014), vec3(0.075, 0.15, 0.030), smoothstep(0.0, 0.5, h));
  alb = mix(alb, vec3(0.17, 0.24, 0.05), smoothstep(0.5, 1.0, h));
  alb = mix(alb, vec3(0.26, 0.21, 0.09), vB.w) * (0.75 + 0.5 * vC.x) * mix(0.7, 1.0, vC.w);
  float sun = mix(1.0, vC.y, uSw.z), ao = mix(1.0, vC.z * mix(0.45, 1.0, h), uSw.z);
  vec3 N = normalize(vN), V = normalize(vV);
  vec3 col = alb * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.3)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += alb * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(0.9, 1.1, 0.3)) * sun * h * 1.5;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 8, false);
  // the flowers: as the grass; the petals and leaves lit through from behind
  const plants = mesh(G.plants, P.plMat(set, 'plants', { side: THREE.DoubleSide, vs: `
attribute vec3 aCol;
attribute vec4 aSw;
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 p = position + plSway(position, aSw.x, aSw.y) * 0.8;
  vP = p; vV = plCam() - p; vN = normal; vCol = aCol; vS = aSw;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vP, vV, vN, vCol;
varying vec4 vS;
void main() {
  vec3 N = normalize(vN), V = normalize(vV);
  N = dot(N, V) < 0.0 ? -N : N;
  float sun = mix(1.0, vS.z, uSw.z), ao = mix(1.0, vS.w * mix(0.6, 1.0, vS.x), uSw.z);
  vec3 col = vCol * (uSunCol * plWrap(dot(N, uSunDir), vec3(0.25)) * sun + plHemi(N, ao));
  if (uSw.w > 0.5) col += vCol * uSunCol * plTrans(N, uSunDir, V, 0.002, vec3(1.0)) * sun;
  gl_FragColor = vec4(plTone(col), uA);
}` }), 7);
  // the ground: the noise twice (the second turned and warped by the first; one lookup past 12 m, where the second is
  // minified to its mean), soil and thatch under the blades near the centre, a mown lawn with faint stripes further out,
  // the ground map inside 4 m (read only there: beyond, its weight is nothing) and the trees' shade beyond. Drawn after
  // the park: its far ring under the tree line and the trunks' feet fail the depth test, not shaded twice. picnic.far 3
  // and 4 (the Cloud Forest test scene, plan row CF, 21 December 2026): the lawn past 12 m (one noise lookup there, no
  // map, the light the trees' shade alone) lit and toned at the vertices at four levels of each channel's albedo, from
  // the darkest to the lightest its two colours, its stripes and its light and dark make (GLAWN, GLO, GHI); the fragment
  // stage there only works out the albedo and evaluates the cubic through the four (handed on in its Newton form, the
  // first level and its differences: three multiply-adds a channel)
  const GLAWN = [[0.050, 0.10, 0.026], [0.085, 0.14, 0.040]], glv = a => `vec3(${a.map(x => x.toFixed(5)).join(', ')})`;
  const GLO = GLAWN[0].map(c => c * 0.94 * 0.8), GHI = GLAWN[1].map(c => c * 1.06 * 1.2), gnode = k => glv(GLO.map((lo, i) => lo + (GHI[i] - lo) * k / 3));
  const ground = mesh(G.ground, P.plMat(set, 'ground', { vs: P.VLIT + `
uniform vec3 uSunDir;
attribute vec2 aShade;
varying vec3 vP, vT0, vT1, vT2, vT3;
varying vec2 vShade, vNz;
varying float vD;
void main() {
  vP = position; vShade = aShade; vNz = position.xz * 0.21;
  vD = length(position.xz - vec2(${D.CENTRE[0].toFixed(3)}, ${D.CENTRE[2].toFixed(3)}));   // (along a ring's chord, as near as matters)
  if (uSw2.z > 2.5) {
    vec3 lit = uSunCol * uSunDir.y * mix(1.0, aShade.x, uSw.z) + plHemi(vec3(0.0, 1.0, 0.0), 1.0);
    vec3 t0 = plTone(${gnode(0)} * lit), t1 = plTone(${gnode(1)} * lit), t2 = plTone(${gnode(2)} * lit), t3 = plTone(${gnode(3)} * lit);
    vT0 = t0; vT1 = t1 - t0; vT2 = 0.5 * (t2 - 2.0 * t1 + t0); vT3 = (t3 - 3.0 * t2 + 3.0 * t1 - t0) * ${(1 / 6).toFixed(6)};
  }
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
uniform sampler2D uShadeG;
uniform vec4 uShadeGBox;
varying vec3 vP, vT0, vT1, vT2, vT3;
varying vec2 vShade, vNz;
varying float vD;
void main() {
  vec4 n = texture2D(uNoise, vNz);
  if (uSw2.z > 2.5 && vD > 12.0) {
    vec3 alb = mix(${glv(GLAWN[0])}, ${glv(GLAWN[1])}, n.g) * ((1.0 + 0.06 * sin(vP.x * 1.9 + vP.z * 0.8)) * (0.8 + 0.4 * n.b));
    vec3 s = clamp((alb - ${glv(GLO)}) * ${glv(GLO.map((lo, i) => 3 / (GHI[i] - lo)))}, 0.0, 3.0);
    gl_FragColor = vec4(vT0 + s * (vT1 + (s - 1.0) * (vT2 + (s - 2.0) * vT3)), uA);
    return;
  }
  vec2 st = (vP.xz - uShadeGBox.xy) * uShadeGBox.zw, e2 = min(st, 1.0 - st);
  float wm = smoothstep(0.0, 0.08, min(e2.x, e2.y));
  vec4 sh = vec4(1.0);
  if (wm > 0.0) sh = textureLod(uShadeG, clamp(st, 0.0, 1.0), 0.0);   // (the map has no mips: no derivatives wanted in the branch)
  float sun = mix(1.0, mix(vShade.x, sh.r, wm), uSw.z), ao = mix(1.0, mix(1.0, sh.g, wm), uSw.z), press = mix(1.0, sh.b, wm);
  // (the second lookup's coordinates worked out before the branch, so its mip level is the quad's own at its edge; it
  // fades out between 10 and 12 m, no ring where it stops; the first lookup is at the top)
  vec2 q = mat2(0.799, 0.602, -0.602, 0.799) * vNz * 1.7 + (n.rg - 0.5) * 0.35;
  float k2 = 0.5 - 0.5 * smoothstep(10.0, 12.0, vD);
  if (k2 > 0.0) n = mix(n, texture2D(uNoise, q), k2);
  float d = vD;
  vec3 thatch = mix(vec3(0.050, 0.045, 0.022), vec3(0.075, 0.090, 0.030), n.g);
  vec3 lawn = mix(${glv(GLAWN[0])}, ${glv(GLAWN[1])}, n.g) * (1.0 + 0.06 * sin(vP.x * 1.9 + vP.z * 0.8));
  vec3 alb = mix(thatch, lawn, smoothstep(2.4, 3.6, d)) * (0.8 + 0.4 * n.b) * mix(0.7, 1.0, press);
  vec3 col = alb * (uSunCol * uSunDir.y * sun + plHemi(vec3(0.0, 1.0, 0.0), ao));
  gl_FragColor = vec4(plTone(col), uA);
}` }), 10);
  // the park: the crowns swaying in the grass's wind (its direction, its gusts' front and speed: a gust crosses the meadow
  // and then the trees), a slow swing and a quick flutter by each vertex's reach; one noise lookup (the bark's furrows
  // along the trunk, the leaves' light and dark); the low sun wrapped round the crowns where it reaches them (sunVisTrees),
  // the sky on the shade side (cool) by the occlusion into the crown, the light through the leaves where the sun is behind
  // them (strongest at a crown's thin rim), the warm rim on its side, then the evening haze by the distance (warm towards
  // the sun, cooler across), more for the farther rows. What is smooth over a triangle is worked out in the vertex stage
  // (the haze's colour and amount, the back light's strength, the switches on the baked terms); the fragment stage at half
  // precision but for the noise's coordinates (PL_MEDIUMP). Plain (the bench's look plain) keeps the sun, the sky and the
  // haze: the leaves' and the bark's noise go with the detail switch, the light wrapped through the leaves, their back
  // light and the rim with sss, the occlusion and the trees' shade with ao. Drawn before the ground (renderOrder 9).
  // picnic.far 3 and 4 (the Cloud Forest test scene, plan row CF, 21 December 2026): that light worked out in the vertex
  // stage instead, as the fragment stage does it for far 1, and toned there at four levels of the noise's factor on the
  // albedo (0.45 to 1.56, the bark's span and the leaves'): the fragment stage reads the noise and evaluates the cubic
  // through the four (within one level of 255 of toning each pixel; the light at the vertices is the real change, judged
  // by test J and on the headset). The cubic goes on in its Newton form, the first level and its differences made at full
  // precision here, so the half-precision fragment stage has no large weights that cancel (under 0.36 levels of 255 in an
  // fp16 simulation of each operation, against 0.57 for the four weights it replaced; untested on the headset). The same
  // varyings carry them: red in vC, green in vL, blue in vV and vH.x (each the level and its three differences), the leaf
  // share in vH.y
  const park = mesh(G.park, P.plMat(set, 'park', { defines: { PL_MEDIUMP: 1 }, vs: P.VLIT + `
attribute vec4 aN, aCol, aLeaf;
attribute vec2 aSway;
uniform vec3 uSunDir, uHorWarm, uHorCool;
varying vec3 vV, vN, vH;
varying vec4 vC, vL;
varying vec2 vU;
vec3 parkSway(vec3 p, vec3 n, float w, float ph) {
  vec2 wd = normalize(vec2(${D.MOTION.wind.dir[0].toFixed(3)}, ${D.MOTION.wind.dir[2].toFixed(3)}));
  float gust = pow(0.5 + 0.5 * sin(1.3 * (dot(p.xz, wd) - ${D.MOTION.wind.speed.toFixed(3)} * uTime)), 6.0);
  float s = 0.05 * sin(0.9 * uTime + 0.13 * ph) + 0.03 * sin(1.6 * uTime + 0.29 * ph) + 0.12 * gust;
  return (vec3(wd.x, 0.0, wd.y) * s + n * (0.012 * sin(4.3 * uTime + ph) * (0.4 + gust))) * w;
}
void main() {
  float ph = aSway.y * ${PARK_PH.toFixed(1)}, kind = aLeaf.z * 2.0, lf = min(kind, 1.0);
  vec3 n = aN.xyz, p = position + parkSway(position, n, aSway.x, ph), v = plCam() - p;
  float dist = length(v), sun = mix(1.0, aCol.a, uSw.z);
  vV = v; vN = n;
  vC = vec4(aCol.rgb * ${(1 / PARK_CK).toFixed(6)}, sun);
  // (the light through the leaves from behind: the sun behind them as seen from here, how thin they are, the sun there)
  float bk = clamp(-dot(v, uSunDir) / dist, 0.0, 1.0);
  vL = vec4(mix(1.0, aLeaf.x, uSw.z), bk * bk * bk * aLeaf.y * (0.85 * sun + 0.06) * lf * step(0.5, uSw.w), lf, 0.0);
  // (the haze: warm towards the sun, cooler across, more with the distance and in the farther rows)
  vec2 h = -v.xz / max(length(v.xz), 1e-4), hs = normalize(uSunDir.xz);
  float side = 0.5 + 0.5 * dot(h, hs);
  vH = mix(uHorCool, uHorWarm, side * side * 0.7) * 0.25;
  vL.w = clamp((1.0 - exp(-dist / 400.0)) * 0.6 + aLeaf.w, 0.0, 0.6);
  vU = mix(vec2(dot(position.xz, vec2(cos(ph), sin(ph))) * 1.1, position.y * 0.05), vec2(position.x + 0.4 * position.y, position.z - 0.4 * position.y) * 0.13, lf);
  if (kind > 1.5) vU = vec2(position.x + position.z, position.y + 0.3 * (position.x - position.z)) * 0.05;   // (the tree line: masses of leaves a metre or two across at 40 m)
  if (uSw2.z > 2.5) {
    vec3 N = normalize(n), V = v / dist;
    float nl = dot(N, uSunDir), edge = 1.0 - abs(dot(N, V)), ss = uSw.w;
    vec3 lit = uSunCol * plWrap(nl, vec3(0.35, 0.28, 0.2) * (lf * ss)) * vC.a + plHemi(N, vL.x) * (1.0 + 0.5 * lf * ss);
    if (ss > 0.5) lit += uSunCol * (vec3(1.6, 1.8, 0.6) * vL.y * (0.5 + edge) + (edge * edge * edge) * max(nl + 0.4, 0.0) * 0.9 * vC.a);
    vec3 A = vC.rgb * lit, t0 = plTone(mix(0.45 * A, vH, vL.w)), t1 = plTone(mix(0.82 * A, vH, vL.w)), t2 = plTone(mix(1.19 * A, vH, vL.w)), t3 = plTone(mix(1.56 * A, vH, vL.w));
    vec3 d1 = t1 - t0, d2 = 0.5 * (t2 - 2.0 * t1 + t0), d3 = (t3 - 3.0 * t2 + 3.0 * t1 - t0) * ${(1 / 6).toFixed(6)};
    vC = vec4(t0.r, d1.r, d2.r, d3.r); vL = vec4(t0.g, d1.g, d2.g, d3.g); vV = vec3(t0.b, d1.b, d2.b); vH = vec3(d3.b, lf, 0.0);
  }
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}`, fs: `
varying vec3 vV, vN, vH;
varying vec4 vC, vL;
varying highp vec2 vU;
void main() {
  if (uSw2.z > 2.5) {
    vec4 n = plN(vU);
    float f = mix(1.0, mix(0.45 + 1.1 * smoothstep(0.3, 0.7, n.g), (0.7 + 0.6 * n.b) * (0.8 + 0.4 * n.g), vH.y), uSw2.x);
    float s = clamp((f - 0.45) * ${(3 / 1.11).toFixed(5)}, 0.0, 3.0), sa = s * (s - 1.0);
    vec4 w = vec4(1.0, s, sa, sa * (s - 2.0));
    gl_FragColor = vec4(dot(w, vC), dot(w, vL), dot(w, vec4(vV, vH.x)), uA);
    return;
  }
  vec3 N = normalize(vN), V = normalize(vV);
  float lf = vL.z, nl = dot(N, uSunDir), edge = 1.0 - abs(dot(N, V)), ss = uSw.w;
  vec4 n = plN(vU);
  vec3 alb = vC.rgb * mix(1.0, mix(0.45 + 1.1 * smoothstep(0.3, 0.7, n.g), (0.7 + 0.6 * n.b) * (0.8 + 0.4 * n.g), lf), uSw2.x);
  vec3 col = alb * (uSunCol * plWrap(nl, vec3(0.35, 0.28, 0.2) * (lf * ss)) * vC.a + plHemi(N, vL.x) * (1.0 + 0.5 * lf * ss));
  if (ss > 0.5) {
    col += alb * vec3(1.6, 1.8, 0.6) * uSunCol * vL.y * (0.5 + edge);
    col += alb * uSunCol * (edge * edge * edge) * max(nl + 0.4, 0.0) * 0.9 * vC.a;
  }
  col = mix(col, vH, vL.w);
  gl_FragColor = vec4(plTone(col), uA);
}` }), 9);
  // the sky: the same function the reflections read (plSky), the sun's disc and glow; last, behind everything
  const sky = mesh(G.sky, P.plMat(set, 'sky', { side: THREE.BackSide, vs: `
varying vec3 vV;
void main() {
  vV = position - plCam();
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`, fs: `
varying vec3 vV;
void main() {
  vec3 R = normalize(vV);
  gl_FragColor = vec4(plTone(mix(uGndCol * 0.6, plSky(R, 0.014), smoothstep(-0.02, 0.01, R.y))), uA);
}` }), 11, false);
  const nearN = G.ground.userData.near, allN = G.ground.userData.all, gFew = G.ground.userData.few, pFew = G.park.userData.few, nG = D.GRASS.n;
  return Object.assign(set, {
    params: { meadow_a: 1 },
    update(S, t) {
      const sw = PLOOK.tick(t);
      G.grass.instanceCount = Math.round(nG * sw.grass);
      grass.visible = sw.grass > 0;
      // (picnic.far: 0 the ground's near rings, 1 and 3 the park and the ground as they were, 2 and 4 their second layouts)
      const far = sw.far, few = far === 2 || far === 4;
      G.ground.setDrawRange(few ? gFew[0] : 0, !far ? nearN : few ? gFew[1] : allN);
      G.park.setDrawRange(few ? pFew[0] : 0, few ? pFew[1] : pFew[0]);   // (1 and 3: the first layout alone, as it was)
      park.visible = far > 0;
      // (no sky in AR: the room shows above the trees; decision 2a)
      sky.visible = far > 0 && !(typeof XR !== 'undefined' && XR.on && XR.mode === 'immersive-ar');
    },
    // (the label's point: the middle of the blanket's near edge, where the tufts lie pressed flat, seen from the seat and
    // from the page's view in the grass)
    anchors: { edge: [D.BLANKET.c[0], 0.02, D.BLANKET.c[1] + D.BLANKET.d / 2 + 0.03] },
    labels: [],
    // the page's views: standing at the seat (eye 1.6 m), kneeling beside the face (0.55 m from it), in the grass (0.25 m
    // up, across the blanket's edge); never turned (no spin: the sets keep the scene's frame)
    cam: { default: [9.5, 43.6, 2.10, -0.25, 0.15, -1.5], kneel: [23, 52, 0.55, -0.54, 0.27, -1.31], grass: [29, 6, 1.45, -0.40, 0.12, -1.45] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Standing'], ['kneel', 'Kneeling'], ['grass', 'In the grass']] }],
    explore() { return { rug_a: 1, person_a: 1 }; },
  });
};
// the load's prep before the set is made: PLOOK's jobs (scene.bin, the noise, the tiles, the shade maps), then the meadow's
SETS.meadow.prep = ms => PLOOK.prep(ms, MEADOW_JOBS);
