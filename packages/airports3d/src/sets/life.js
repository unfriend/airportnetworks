// The small life of the globe, what somebody finds who leans in (src/SPEC.md): ships on the great sea lanes with their
// wakes, smoke over volcanoes, the aurora, lightning, two spacecraft, and a few things true to one place (wind turbines on
// the Dogger Bank, balloons over Cappadocia, icebergs off Newfoundland, sperm whales off the Azores, the squid fleets'
// lamps). LG.make's W in, { group, update(S, t), look() } out; the sky behind it all is SKY's (sets/sky.js).
// Five draws: everything solid is one, its models kept as triangles in a small picture and drawn in pieces of CH triangles,
// a piece an instance; the water's marks one; the smoke one; the aurora one; the lights one. Where a thing is, is worked
// out on the graphics card from the time alone (place, below), so nothing is sent while the story runs.
const LIFE = (() => {
  const PAGE = LG.PAGE, D2 = Math.PI / 180, TAU = 2 * Math.PI, CH = 20, LN = 256, MW = 256;   // CH: triangles a piece; LN: a lane's samples; MW: the models' picture, vertices a row
  // the great sea lanes, by hand: 'share of the ships | their kinds (c containers, t tanker, o ore, p passengers) | latitude,
  // longitude[,room]': room: how far aside a ship may keep there, in thousandths of the radius (5 where nothing is said)
  const LANES = [
    '15|ccctp|51.95,3.35,1 51.42,2.35,1 50.98,1.5,.6 50.45,.1,1 50.1,-1.4,2 49.75,-3.6,2 49.2,-6.6 47.6,-20 43.2,-48 41.2,-60 40.25,-69.5 40.35,-73.2,1',   // the Channel to New York
    '15|cccttp|48.75,-6.6 46.3,-8.2 43.6,-10.2,3 40,-10.3,3 37.1,-9.7,3 36.3,-8.2,3 35.95,-6.5,1 35.94,-5.55,.3 36,-4.4,1 36.25,-1.8,2 37.5,3 37.75,7.5,3 37.75,9.8,2 37.35,11.4,1 36.75,12.7,2 36.38,14.4,1.5 35.4,17 34.2,22,4 33.1,28 31.75,32.1,1',   // Finisterre, Gibraltar, Port Said
    '20|ccctt|28.9,32.85,.4 28.2,33.35,.4 27.55,34.05,.6 26.4,35.1,1 23.8,36.9,3 20.2,38.5,3 17,40.35,1.5 15,41.75,1 13.6,42.75,.6 12.6,43.3,.4 12,44.2,1 12,47.5,2 13.2,51.3,3 13.1,54,3 11.7,58 8,72.4,3 5.55,80.2,2 5.75,86 6.15,94.6,2 5.6,97.6,2 4.1,99.55,1.5 2.75,101,.8 1.75,102.5,.5 1.17,103.35,.4 1.2,103.95,.4',   // Suez, Aden, Ceylon, Malacca
    '15|ccctt|1.35,104.5,.6 3.2,105.1,1.5 6,107.4 9.5,109.9 14,112.4,3 18.5,116.8 20.7,119.6,3 21.5,121.5,2 24,126.2,3 26,129.2,2.5 29.5,132.6,2 32.4,135.5 34.2,138.7,1.5 34.75,139.7,.5',   // Singapore to Tokyo Bay
    '9|cccto|14.5,113 18.6,114.7 21.4,115.8 22.6,117.7,2 24.3,119.4,1.2 26.2,121,2 28.8,123.2 31.1,123.2,3',   // the South China Sea to Shanghai
    '12|cccc|34.6,140.9,2 36.8,146 43.5,165 46.7,180 46.2,-165 41.8,-142 36.2,-126 33.9,-121,2 33.55,-118.9,1',   // Yokohama to Los Angeles
    '8|cco|34.9,129.6,1 37.3,132.4 40.3,137.6 41,139.7,1 41.36,140.3,.2 41.74,140.87,.2 41.55,141.6,1 41.6,143.4,2 42.6,146.5 47.6,162 50.6,178,2 51.6,-168 51,-150 49.3,-133 48.45,-125.4,1',   // Busan by Tsugaru to Vancouver
    '9|tto|-6.6,104.4,1.5 -10,98 -20.5,72 -28.5,50 -34.6,30.5 -35.6,22,2 -34.9,17.6,3 -28,9 -5,-8.5 7,-15.5 14.8,-18.4,2 21.2,-18.6,2 28.6,-18.8,1 34,-13.9 38.7,-10.9,2 43.6,-10.9,2 48.4,-7.4',   // Sunda, the Cape, Dakar, the Channel
    '13|ttttc|26.9,50.7,1 26.35,52.3,1 25.7,54.3,1 26.45,56,.4 26.74,56.5,.3 26.1,56.75,.4 25.4,57.3,1 24,59.6,1.5 21.5,61.8 13,56.5,2 3,48.6,3 -5,44.6,3 -10.2,42.2,2 -12.6,41.7,1.5 -17.5,41.3,2 -25,37.4,2 -31,31.8,2 -34.3,26.6,2 -35.3,21,2',   // the Gulf by Hormuz and the Mozambique Channel
    '6|tttc|24.1,60.3,2 20,64.5 13.6,69.4,3 8.9,73.6,2 6.4,78,2 5.1,81.6',   // the Gulf to Ceylon
    '8|cctp|40.1,-72.8,2 37.2,-74.2,2 30.5,-75.2 26,-73.9 24.3,-73.9,1 22.8,-74.75,.3 21.7,-74.45,1 20.1,-73.72,.6 18.7,-75.1,.8 15,-77.5 9.75,-79.95,1',   // New York by the Windward Passage to Panama
    '6|ccct|8.35,-79.5,.8 7.1,-79.9,1 6.9,-81.6,2 8.7,-85.8,2 13.2,-92.5,2 15.7,-98,2 17.4,-102.7,2 19.4,-106.6,2 23.5,-111.8,2 27.6,-116.1,2 32.2,-118.4,1 33.35,-118.75,.6',   // Panama to Los Angeles
    '8|cctt|9.75,-79.4,1 12.8,-74.8 16.9,-68.2,2 18.05,-67.52,.5 18.7,-67.75,1 19.5,-67.5,2 30,-50 43,-24 48.9,-8.4',   // Panama by the Mona Passage to the Channel
    '7|ocot|-24.4,-46,1 -23.8,-42.4,2 -20.2,-38.6,2 -13,-37,3 -8,-33.9,2 -4.2,-34.2,2 4,-30.3 15.2,-27.4 27.5,-20.4,2 33,-14.6,2 36,-13 41,-11.6 45.5,-9.4 48.3,-6.9',   // Santos to Europe
    '9|ooooc|-19.7,118.2,1 -16.5,117.3 -11,115.8 -8.7,115.75,.2 -7.6,116,1 -5,117.4,1.5 -2,118.2,1 .8,119,.6 3.2,120.8,1.5 5,121.75,1 6.3,121.5,.3 7.3,121.2,1 9,120.9,2 10.9,120.6,1 12.4,120.5,.4 13.5,119.9,1 14.8,119.3,1.5 18.5,119.5,1.5 21.5,120,1 23.6,119.05,.8 25.4,120.5,1 28.5,123.1 33,123.3 35.6,121.6,1.5',   // Port Hedland by Lombok and Makassar to Qingdao
    '7|tttc|28.9,-94.3,1 27.2,-90.5 25,-85.4 24.05,-82.6,.8 23.95,-81,.5 24.9,-80.05,.3 26.8,-79.45,.3 28.8,-79.4,2 31.5,-77.3 36.5,-68 44.5,-42 48.6,-12',   // Houston, the Florida Straits, the Atlantic
    '4|ctp|53.1,3.5,1.5 55,6,2 57.1,7.3,2 57.95,9.3,1 58.12,10.6,.8 57.85,11.05,.4 57.1,11.6,.4',   // the North Sea to Skagen
    '4|ctp|54.75,13.8,.3 54.65,15,1 55.5,16.6,1.5 57,19.7,1 58.8,20.7,1 59.45,22.7,.5 59.85,25.3,.4 60,27.6,.4',   // the Baltic
    '4|ppc|25.5,-79.95,.4 24.4,-79.2,.3 23.07,-78.1,.3 22.38,-76.95,.4 21.4,-75.7,.5 20.55,-73.5,.5 20.3,-70.5,1.5 19.2,-66.7,1 18.65,-65.2,.4',   // Miami to San Juan
    '3|ppc|41.2,2.5,1 41.2,5 41.35,8,1 41.24,8.8,.4 41.3,9.2,.1 41.33,9.9,.6 41.2,11.3,1 40.55,13.4,.8',   // Barcelona, Bonifacio, Naples
    '3|ppc|45.1,13,.6 44.2,13.6,1 43.2,14.9,.8 41.9,17.4,1 40.3,18.9,.4 38.7,19.8,1 36.9,20.9,1 35.95,22.6,.6 35.85,23.5,.6 36.25,25.05,.3',   // the Adriatic to Santorini
    '3|pp|60.4,4.3,.6 62,4.05,1.5 64.5,8.3,1.5 67.2,11,1.5 68.4,12.2,1.5 69.9,16,1.5 71.35,24.5,1.5',   // Bergen to the North Cape
    '5|cco|-37.2,150.7,1.5 -33.5,152.4,1.5 -28,154.4,1 -24.2,154,1 -19,150.2,1 -10.9,145.2,1',   // Sydney, inside the Barrier Reef's edge
    '4|cc|-36.3,176.1,1.5 -33.5,-170 -26.6,-140 -20,-120 -5.2,-91 3,-85.2 6.6,-80.4,1',   // Auckland to Panama
    '4|oct|-32.9,-72.1,1.5 -25,-71.4,2 -18.8,-71.5,2 -14.2,-77,2 -7.2,-81.3,1.5 -4.4,-82.2,1.5 1.5,-80.9,1.5 6.4,-79.4,1.5',   // Valparaiso to Panama
  ];
  // the lanes as sampled curves: LN places each, evenly spaced; x y z and the room; their lengths in radians
  // (n more of them a call, onto what the last call gave)
  function lanes(L = { T: new Float32Array(LN * LANES.length * 4), N: LANES.length, len: [], share: [], kinds: [] }, n = LANES.length) {
    const { T, len, share, kinds } = L;
    for (let k = len.length, end = Math.min(L.N, k + n); k < end; k++) {
      const [w, ks, pts] = LANES[k].split('|'), q = pts.split(' ').map(s => { const [la, lo, r] = s.split(',').map(Number); return LG.dir(la, lo).concat((r || 5) / 1000); });
      let P = [];
      for (let i = 0; i + 1 < q.length; i++) {
        const a = q[i], b = q[i + 1], th = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), n = Math.max(1, Math.ceil(th / 0.005));
        for (let j = 0; j < n; j++) { const s = j / n, u = Math.sin((1 - s) * th) / Math.sin(th), v = Math.sin(s * th) / Math.sin(th); P.push([u * a[0] + v * b[0], u * a[1] + v * b[1], u * a[2] + v * b[2], a[3] + (b[3] - a[3]) * s]); }
      }
      P.push(q[q.length - 1]);
      for (let it = 0; it < 7; it++) P = P.map((p, i) => (i && i < P.length - 1 ? p.map((x, c) => 0.25 * P[i - 1][c] + 0.5 * x + 0.25 * P[i + 1][c]) : p));   // the corners rounded
      const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
      const all = s[s.length - 1]; let j = 0;
      for (let i = 0; i < LN; i++) {
        const x = all * i / (LN - 1); while (j < s.length - 2 && s[j + 1] < x) j++;
        const f = Math.min(1, (x - s[j]) / (s[j + 1] - s[j])), a = P[j], b = P[j + 1], o = 4 * (LN * k + i), c = a.map((v, m) => v + (b[m] - v) * f), l = Math.hypot(c[0], c[1], c[2]);
        T[o] = c[0] / l; T[o + 1] = c[1] / l; T[o + 2] = c[2] / l; T[o + 3] = c[3];
      }
      len.push(all); share.push(+w); kinds.push(ks);
    }
    return L;
  }
  // the ships: each on its lane, one way or the other, keeping to starboard; [lane, start, laps a second, aside, kind, length, dice]
  function fleet(L, n, seed) {
    const r = AIRNET.mulberry(seed), sum = L.share.reduce((a, b) => a + b, 0), out = []; let acc = 0;
    L.share.forEach((w, k) => {
      const from = Math.round(acc / sum * n); acc += w; const m = Math.round(acc / sum * n) - from;
      // all go at one speed, so two ships that go opposite ways on a lane always meet at the same two places: never in a
      // strait too narrow for both, and where most of a lane is that narrow they all go one way
      const room = u => L.T[4 * (LN * k + Math.round((u - Math.floor(u)) * (LN - 1))) + 3], met = [[], []];
      let slim = 0; for (let i = 0; i < 64; i++) if (room(i / 64) < 0.0009) slim++;
      const one = slim > 5, turn = i => (one ? k & 1 : i & 1), gap = 0.024 / L.len[k];
      for (let i = 0; i < m; i++) {
        let u = 0; for (let j = 0; j < 60; j++) {
          u = (i + 0.5 + (0.7 + 0.02 * j) * (r() - 0.5)) / m;
          if (!met[turn(i)].some(q => { const d = Math.abs(u - q) % 1; return Math.min(d, 1 - d) < gap; }) && !met[1 - turn(i)].some(q => room((u + q) / 2) < 0.0009 || room((u + q + 1) / 2) < 0.0009)) break;
        }
        met[turn(i)].push(u);
        const kind = L.kinds[k][Math.floor(r() * L.kinds[k].length)], size = { c: 0.0088, t: 0.0079, o: 0.0076, p: 0.0068 }[kind] * (0.86 + 0.28 * r()), way = turn(i) ? -1 : 1;
        out.push([k, u, way * 0.00042 / L.len[k], 0.0012 + 0.0026 * r(), kind, size, r()]);
      }
    });
    return out;
  }

  // ================= the models: triangles with a colour, a kind of surface (M) and a part that moves (P) =================
  // x forward, y up, z to starboard; a ship's length is 1, the waterline y 0
  const M = { plain: 0, boxes: 1, decks: 2, solar: 3, lamp: 4, ice: 5, metal: 6, gore: 7, hull: 8, wet: 9, boats: 10 }, ROTOR = 1, WING = 2;
  function model() {
    const V = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // a triangle, its corners anticlockwise from outside; ns: the corners' normals (flat when none)
    const tri = (a, b, c, col, m, part, ns) => {
      const n = unit(cross(sub(b, a), sub(c, a))), rgb = Math.round(col[0] * 255) + 256 * Math.round(col[1] * 255) + 65536 * Math.round(col[2] * 255);
      [a, b, c].forEach((p, i) => { const q = ns ? ns[i] : n; V.push(p[0], p[1], p[2], rgb, q[0], q[1], q[2], (m || 0) + 16 * (part || 0)); });
    };
    const quad = (a, b, c, d, col, m, part, ns) => { tri(a, b, c, col, m, part, ns && [ns[0], ns[1], ns[2]]); tri(a, c, d, col, m, part, ns && [ns[0], ns[2], ns[3]]); };
    // a box from one corner to the other; leave: the faces left out (of 'udfasp': up, down, fore, aft, starboard, port)
    const box = (x0, x1, y0, y1, z0, z1, col, m, part, leave = 'd') => {
      const f = (k, ...p) => { if (!leave.includes(k)) quad(...p, col, m, part); };
      f('u', [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]); f('d', [x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]);
      f('f', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); f('a', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
      f('s', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); f('p', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    };
    // a round body along an axis (0 x, 1 y, 2 z): rings [place, radius] in a row, n sides, round normals; lids: 0 none, 1 far, 2 near, 3 both
    const turn = (axis, rings, n, at, col, m, part, lids = 3) => {
      const put = (u, r, a) => { const c = r * Math.cos(a), s = r * Math.sin(a), p = axis === 0 ? [u, c, s] : axis === 1 ? [s, u, c] : [c, s, u]; return [p[0] + at[0], p[1] + at[1], p[2] + at[2]]; };
      const nor = (i, a) => { const j = Math.min(i, rings.length - 2), dx = rings[j + 1][0] - rings[j][0], dr = rings[j + 1][1] - rings[j][1], l = Math.hypot(dx, dr) || 1, c = dx / l * Math.cos(a), s = dx / l * Math.sin(a), u = -dr / l; return axis === 0 ? [u, c, s] : axis === 1 ? [s, u, c] : [c, s, u]; };
      const mean = (i, a) => { const p = nor(i, a), q = i ? nor(i - 1, a) : p; return unit([p[0] + q[0], p[1] + q[1], p[2] + q[2]]); };
      for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) {
        const a = TAU * k / n, b = TAU * (k + 1) / n, [u, r] = rings[i], [v, q] = rings[i + 1], N = [mean(i, a), mean(i, b), mean(i + 1, b), mean(i + 1, a)], A = put(u, r, a), B = put(u, r, b), C = put(v, q, b), E = put(v, q, a);
        if (r > 1e-6) tri(A, B, C, col, m, part, [N[0], N[1], N[2]]); if (q > 1e-6) tri(A, C, E, col, m, part, [N[0], N[2], N[3]]);
      }
      const e = rings.length - 1;
      for (let k = 1; k + 1 < n; k++) { const at3 = (u, r) => [put(u, r, 0), put(u, r, TAU * k / n), put(u, r, TAU * (k + 1) / n)]; if (lids & 1) tri(...at3(...rings[e]), col, m, part); if (lids & 2) { const [a, b, c] = at3(...rings[0]); tri(a, c, b, col, m, part); } }
    };
    return { V, tri, quad, box, turn };
  }
  // a ship's hull from its half breadths at stations from the stern on: [x, at the deck, at the waterline, deck height]
  function hull(m, S, deck, keel = -0.055) {
    const nor = (i, k) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dz = b[k] - a[k], y = 0.6 * (S[i][2] - S[i][1]) / 0.05, l = Math.hypot(dx, dz, y * dx) || 1; return [-dz / l, y * dx / l, dx / l]; };
    for (let i = 0; i + 1 < S.length; i++) {
      const [x0, d0, w0, h0, r0 = 0] = S[i], [x1, d1, w1, h1, r1 = 0] = S[i + 1], n0 = nor(i, 1), n1 = nor(i + 1, 1), f = n => [n[0], n[1], -n[2]];
      m.quad([x0 - r0, keel, w0], [x1 - r1, keel, w1], [x1, h1, d1], [x0, h0, d0], [1, 1, 1], M.hull, 0, [n0, n1, n1, n0]);
      m.quad([x1 - r1, keel, -w1], [x0 - r0, keel, -w0], [x0, h0, -d0], [x1, h1, -d1], [1, 1, 1], M.hull, 0, [f(n1), f(n0), f(n0), f(n1)]);
      if (d1 > 1e-4) m.quad([x0, h0, -d0], [x0, h0, d0], [x1, h1, d1], [x1, h1, -d1], deck); else m.tri([x0, h0, -d0], [x0, h0, d0], [x1, h1, 0], deck);
    }
    const [x, d, w, h] = S[0]; m.quad([x, keel, -w], [x, keel, w], [x, h, d], [x, h, -d], [1, 1, 1], M.hull);
  }
  const WHITE = [0.50, 0.50, 0.48], STEEL = [0.26, 0.26, 0.26], LAMP = [1, 0.86, 0.62], FRONT = 'udasp';
  const MODELS = {
    // a large container ship: the bridge forward, the funnel aft, boxes in stacks (their colours: the program's, a box a cell)
    c(m, full) {
      const S = full ? [[-0.5, 0.062, 0.040, 0.050], [-0.40, 0.071, 0.060, 0.050], [-0.2, 0.072, 0.071, 0.050], [0.22, 0.072, 0.070, 0.050], [0.36, 0.064, 0.046, 0.051], [0.45, 0.041, 0.018, 0.060, 0.012], [0.5, 0, 0, 0.066, 0.035]] : [[-0.5, 0.064, 0.045, 0.050], [0.24, 0.072, 0.070, 0.050], [0.42, 0.050, 0.030, 0.056], [0.5, 0, 0, 0.062, 0.03]];
      hull(m, S, [0.10, 0.055, 0.045]);
      const X = 0.0386, Y = 0.0172, Z = 0.0204, st = (a, b, tiers, rows, z = 0) => m.box((a + 0.04) * X, (b - 0.04) * X, 0.052, 3 * Y + (tiers + 0.92) * Y - 0.05 + 0.049, (z - rows + 0.04) * Z, (z + rows - 0.04) * Z, [1, 1, 1], M.boxes);
      if (full) for (const [a, b, t, w, z] of [[-12, -10, 2, 3, 0], [-10, -9, 3, 3, 0], [-7, -4, 4, 3.5, 0], [-4, -2, 3, 3.5, 0], [-4, -3, 4, 2, 0.5], [-2, 1, 4, 3.5, 0], [1, 3, 3, 3.5, 0], [1, 2, 4, 2, -1.5], [5, 7, 3, 3.5, 0], [7, 9, 2, 3, 0]]) st(a, b, t, w, z);
      else for (const [a, b, t, w] of [[-12, -9, 2, 3], [-7, -2, 4, 3.5], [-2, 3, 3, 3.5], [5, 9, 2, 3]]) st(a, b, t, w);
      m.box(3.3 * X, 4.3 * X, 0.05, 0.165, -0.050, 0.050, WHITE, M.decks); if (full) m.box(3.5 * X, 4.4 * X, 0.150, 0.162, -0.073, 0.073, WHITE);
      m.box(-8.6 * X, -7.5 * X, 0.05, full ? 0.118 : 0.14, -0.045, 0.045, WHITE, M.plain); if (!full) return;
      m.box(-8.4 * X, -7.7 * X, 0.118, 0.150, -0.016, 0.016, [1, 1, 1], M.hull);
      m.box(4.31 * X, 4.32 * X, 0.146, 0.152, -0.045, 0.045, LAMP, M.lamp, 0, FRONT);
    },
    // a tanker, low in the water: the pipes along its red deck, everything else aft
    t(m, full) {
      hull(m, full ? [[-0.5, 0.060, 0.038, 0.036], [-0.38, 0.082, 0.070, 0.036], [-0.2, 0.086, 0.085, 0.036], [0.30, 0.086, 0.085, 0.036], [0.42, 0.066, 0.060, 0.039], [0.48, 0.034, 0.030, 0.047], [0.5, 0, 0, 0.049]] : [[-0.5, 0.066, 0.05, 0.036], [0.32, 0.086, 0.085, 0.036], [0.45, 0.056, 0.05, 0.043], [0.5, 0, 0, 0.049]], [0.135, 0.044, 0.030]);
      const P = [0.24, 0.215, 0.18];
      m.box(-0.29, 0.38, 0.036, 0.046, -0.010, 0.010, P, M.plain, 0, 'dfa'); m.box(0.01, 0.045, 0.036, 0.049, -0.078, 0.078, P, M.plain);
      if (full) { for (const z of [-0.026, 0.021]) m.box(-0.27, 0.30, 0.036, 0.042, z, z + 0.005, P, 0, 0, 'dfa'); for (const x of [-0.16, 0.19]) m.box(x, x + 0.008, 0.036, 0.045, -0.074, 0.074, P, 0, 0, 'dsp'); m.box(0.022, 0.028, 0.036, 0.085, 0.034, 0.040, P, 0, 0, 'du'); }
      m.box(-0.415, -0.330, 0.036, 0.120, -0.052, 0.052, WHITE, M.decks); if (full) m.box(-0.385, -0.338, 0.106, 0.118, -0.082, 0.082, WHITE);
      m.box(-0.475, -0.430, 0.036, 0.122, -0.020, 0.020, [1, 1, 1], M.hull); m.box(-0.329, -0.328, 0.104, 0.110, -0.048, 0.048, LAMP, M.lamp, 0, FRONT);
    },
    // an ore carrier: seven hatches in a row
    o(m, full) {
      hull(m, full ? [[-0.5, 0.058, 0.038, 0.044], [-0.38, 0.080, 0.070, 0.044], [0.32, 0.081, 0.080, 0.044], [0.43, 0.060, 0.052, 0.048], [0.5, 0, 0, 0.057]] : [[-0.5, 0.064, 0.05, 0.044], [0.34, 0.081, 0.08, 0.044], [0.5, 0, 0, 0.055]], [0.105, 0.052, 0.040]);
      const n = full ? 7 : 5; for (let i = 0; i < n; i++) { const w = 0.70 / n, x = -0.31 + i * w; m.box(x, x + w * 0.76, 0.044, 0.056, -0.044, 0.044, [0.165, 0.072, 0.050], 0, 0, 'da'); }
      m.box(-0.415, -0.345, 0.044, 0.128, -0.050, 0.050, WHITE, M.decks); if (full) m.box(-0.39, -0.35, 0.114, 0.126, -0.078, 0.078, WHITE);
      m.box(-0.470, -0.428, 0.044, 0.124, -0.018, 0.018, [1, 1, 1], M.hull); m.box(-0.344, -0.343, 0.110, 0.117, -0.046, 0.046, LAMP, M.lamp, 0, FRONT);
    },
    // a liner: decks of balconies, the lifeboats along them, pools on the roof
    p(m, full) {
      hull(m, full ? [[-0.5, 0.054, 0.040, 0.052], [-0.36, 0.060, 0.058, 0.052], [0.20, 0.060, 0.058, 0.052], [0.36, 0.048, 0.034, 0.056], [0.45, 0.026, 0.012, 0.064, 0.02], [0.5, 0, 0, 0.068, 0.05]] : [[-0.5, 0.056, 0.045, 0.052], [0.22, 0.060, 0.058, 0.052], [0.40, 0.038, 0.022, 0.058], [0.5, 0, 0, 0.066, 0.04]], [0.28, 0.21, 0.15]);
      const slope = (x0, x1, y0, y1, z, k, col, mt) => {   // a deckhouse with a raked front
        m.quad([x0, y1, -z], [x0, y1, z], [x1 - k, y1, z], [x1 - k, y1, -z], [0.33, 0.30, 0.25]); m.quad([x1, y0, z], [x1, y0, -z], [x1 - k, y1, -z], [x1 - k, y1, z], col, mt); m.quad([x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z], col, mt);
        m.quad([x0, y0, z], [x1, y0, z], [x1 - k, y1, z], [x0, y1, z], col, mt); m.quad([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1 - k, y1, -z], col, mt);
      };
      slope(-0.47, 0.335, 0.052, 0.118, 0.0555, 0.035, WHITE, M.decks); slope(-0.43, 0.275, 0.118, 0.142, 0.046, 0.03, WHITE, M.decks);
      m.quad([0.02, 0.1428, -0.018], [0.02, 0.1428, 0.018], [0.10, 0.1428, 0.018], [0.10, 0.1428, -0.018], [0.03, 0.20, 0.27]);
      if (full) { m.quad([-0.40, 0.1428, -0.013], [-0.40, 0.1428, 0.013], [-0.355, 0.1428, 0.013], [-0.355, 0.1428, -0.013], [0.03, 0.20, 0.27]); m.box(0.17, 0.235, 0.142, 0.155, -0.040, 0.040, WHITE, M.decks); m.box(0.12, 0.128, 0.142, 0.190, -0.003, 0.003, WHITE, 0, 0, 'du'); for (const z of [-0.0585, 0.0585]) m.box(-0.30, 0.19, 0.0625, 0.0675, z - 0.0028, z + 0.0028, [0.42, 0.12, 0.022], M.boats, 0, z > 0 ? 'dfap' : 'dfas'); }
      m.box(-0.31, -0.225, 0.142, 0.196, -0.017, 0.017, [1, 1, 1], M.hull);
    },
    // a wind turbine: the height of its hub is 1; the yellow foot every one at sea has; the rotor turns
    w(m, full) {
      const n = full ? 5 : 4; m.turn(1, [[-0.10, 0.036], [0.13, 0.036]], n, [0, 0, 0], [0.46, 0.27, 0.02], 0, 0, 1); m.turn(1, [[0.13, 0.026], [0.98, 0.016]], n, [0, 0, 0], [0.56, 0.57, 0.57], 0, 0, 0);
      m.box(-0.09, 0.055, 0.965, 1.03, -0.028, 0.028, [0.56, 0.57, 0.57], 0, 0, '');
      for (let k = 0; k < 3; k++) {
        const a = TAU * k / 3, at = (r, z, x) => [0.075 + x, 1 + r * Math.cos(a) - z * Math.sin(a), r * Math.sin(a) + z * Math.cos(a)], c = [0.58, 0.59, 0.59];
        const A = at(0.02, -0.018, 0), B = at(0.02, 0.018, 0), q = full ? 0.24 : 0.04, C = at(q, 0.036, 0.006), E = at(0.82, 0.006, -0.01), F = at(q, -0.022, -0.006);
        if (!full) { m.tri(F, C, E, c, 0, ROTOR); m.tri(C, F, E, c, 0, ROTOR); continue; }
        m.tri(A, B, C, c, 0, ROTOR); m.tri(A, C, F, c, 0, ROTOR); m.tri(F, C, E, c, 0, ROTOR); m.tri(B, A, C, c, 0, ROTOR); m.tri(C, A, F, c, 0, ROTOR); m.tri(C, F, E, c, 0, ROTOR);
      }
      if (full) m.turn(0, [[0.055, 0.026], [0.105, 0.0]], 5, [0, 1, 0], [0.55, 0.55, 0.55], 0, ROTOR, 0);
    },
    // a hot-air balloon, 1 high
    b(m, full) {
      const R = [[0.20, 0.045], [0.33, 0.16], [0.48, 0.275], [0.64, 0.335], [0.80, 0.30], [0.93, 0.175], [1, 0]]; m.turn(1, full ? R : [R[0], R[2], R[3], R[4], R[6]], full ? 10 : 7, [0, 0, 0], [1, 1, 1], M.gore, 0, 0);
      m.box(-0.035, 0.035, 0, 0.06, -0.035, 0.035, [0.13, 0.066, 0.028]);
    },
    // an iceberg with pinnacles, and one from an ice shelf, flat as a table
    i(m, full) { berg(m, full ? 11 : 8, 5, (a, u, r) => [0.5 * (1 - 0.72 * u) * (0.75 + 0.5 * r), 0.36 * u * (0.55 + 0.75 * Math.max(0, Math.cos(a - 0.6)) + 0.35 * r)]); },
    j(m, full) { berg(m, full ? 14 : 8, 9, (a, u, r) => [0.5 * (1 - 0.05 * Math.min(1, 1.4 * u) - 0.97 * Math.max(0, 1.4 * u - 0.4) * (u > 0.99 ? 1 : 0)) * (0.82 + 0.3 * r) * (1 - 0.35 * Math.abs(Math.sin(a))), 0.115 * Math.min(1, u * 1.5)]); },
    // Stromboli: the map's own island is too small to be drawn, and its smoke cannot rise from the sea
    k(m, full) { berg(m, full ? 11 : 8, 3, (a, u, r) => [0.5 * (1 - 0.93 * u) * (0.86 + 0.28 * r * (1 - u)), 0.44 * Math.pow(u, 1.5)], u => (u < 0.2 ? [0.075, 0.092, 0.036] : u < 0.6 ? [0.105, 0.100, 0.055] : [0.105, 0.088, 0.072]), M.plain); },
    // a sperm whale's back with its low hump, and the flukes that show as it goes down
    h(m, full) {
      const c = [0.022, 0.024, 0.028], n = full ? 9 : 6, R = [[-0.42, 0.014], [-0.30, 0.040], [-0.10, 0.076], [0.12, 0.096], [0.34, 0.090], [0.46, 0.052], [0.49, 0]]; m.turn(0, full ? R : [R[0], R[2], R[3], R[4], R[6]], n, [0, 0, 0], c, M.wet, 0, 2);
      m.tri([-0.13, 0.066, 0.012], [-0.03, 0.082, 0], [-0.12, 0.098, 0], c, M.wet); m.tri([-0.03, 0.082, 0], [-0.13, 0.066, -0.012], [-0.12, 0.098, 0], c, M.wet);
      for (const s of [1, -1]) for (const f of [1, -1]) { const A = [-0.40, 0, 0], B = [-0.49, 0.004, 0.155 * s], C = [-0.455, 0, 0.004 * s], E = [-0.43, 0.004, 0.10 * s]; if (s * f > 0) { m.tri(A, C, B, c, M.wet); m.tri(A, B, E, c, M.wet); } else { m.tri(A, B, C, c, M.wet); m.tri(A, E, B, c, M.wet); } }
    },
    // the International Space Station; 1 is its truss from end to end (109 m), x the way it flies, the truss across
    s(m, full) {
      const foil = [0.40, 0.395, 0.375], n = full ? 10 : 6, tube = (x0, x1, r, col = foil) => m.turn(0, [[x0, r * 0.62], [x0 + 0.008, r], [x1 - 0.008, r], [x1, r * 0.62]].slice(full ? 0 : 1, full ? 4 : 3), n, [0, -0.032, 0], col, M.metal);
      tube(-0.345, -0.222, 0.0195, [0.36, 0.345, 0.305]); tube(-0.222, -0.112, 0.0190, [0.36, 0.31, 0.245]); if (full) m.turn(0, [[-0.112, 0.017], [-0.092, 0.010]], 8, [0, -0.032, 0], [0.2, 0.2, 0.2], 0, 0, 0); tube(-0.092, -0.040, 0.0215); tube(-0.040, 0.040, 0.0205); tube(0.040, 0.108, 0.0205);
      m.turn(2, [[0.018, 0.0205], [0.086, 0.0205]], n, [0.075, -0.032, 0], foil, M.metal, 0, 1); m.turn(2, [[-0.122, 0.0205], [-0.018, 0.0205]], n, [0.075, -0.032, 0], [0.42, 0.41, 0.39], M.metal, 0, 2);
      if (full) {
        m.box(0.055, 0.095, -0.050, -0.032, -0.178, -0.122, [0.30, 0.28, 0.24], M.metal, 0, ''); m.turn(1, [[-0.012, 0.0195], [0.022, 0.0195]], 8, [0.075, 0, -0.095], foil, M.metal, 0, 1);
        m.turn(0, [[0.108, 0.011], [0.122, 0.018], [0.152, 0.018], [0.166, 0.009]], 9, [0, -0.032, 0], WHITE, M.plain);                          // a Dragon at the front
        m.turn(1, [[-0.112, 0.009], [-0.090, 0.013], [-0.052, 0.012]], 7, [-0.150, 0, 0], [0.26, 0.28, 0.25], 0, 0, 2);                         // a Soyuz below
        for (const s of [1, -1]) m.box(-0.158, -0.144, -0.106, -0.105, s > 0 ? 0.012 : -0.060, s > 0 ? 0.060 : -0.012, [0.03, 0.04, 0.11], M.solar, 0, '');
        m.turn(2, [[-0.062, 0.0205], [-0.018, 0.0205]], 9, [-0.066, -0.032, 0], foil, M.metal, 0, 2);
        for (const s of [1, -1]) m.box(-0.296, -0.262, -0.0325, -0.0315, s > 0 ? 0.021 : -0.135, s > 0 ? 0.135 : -0.021, [0.035, 0.05, 0.13], M.solar, 0, '');
      }
      m.box(-0.012, 0.012, -0.010, 0.012, -0.5, 0.5, [0.29, 0.28, 0.26], M.metal, 0, '');
      for (const s of [1, -1]) {
        for (const z of full ? [0.062, 0.095, 0.128] : [0.095]) { const w = full ? 0.0145 : 0.045; m.box(-0.235, -0.030, 0.0005, 0.0030, s * z - w, s * z + w, [0.50, 0.50, 0.49], M.plain, 0, ''); }
        for (const z of [0.285, 0.445]) for (const e of [1, -1]) {
          const x0 = 0.024, x1 = 0.336, c = [0.25, 0.134, 0.044];
          for (const k of full ? [1, -1] : [0]) { const zc = s * z + k * 0.0285, w = k ? 0.0255 : 0.054; m.box(e > 0 ? x0 : -x1, e > 0 ? x1 : -x0, -0.0009, 0.0009, zc - w, zc + w, c, M.solar, WING, 'fasp'); }
          if (full) m.box(e > 0 ? 0.01 : -x1, e > 0 ? x1 : -0.01, -0.0022, 0.0022, s * z - 0.0022, s * z + 0.0022, [0.34, 0.34, 0.34], M.metal, WING, '');
        }
      }
    },
    // the Hubble telescope: a silver tube, its lid open, two wings
    u(m, full) {
      const n = full ? 12 : 5; m.turn(0, [[-0.30, 0.125], [-0.02, 0.125], [0.0, 0.092], [0.46, 0.092]], n, [0, 0, 0], [0.34, 0.345, 0.36], M.metal, 0, 2); m.turn(0, [[0.4601, 0.0], [0.46, 0.091]].reverse(), n, [0, 0, 0], [0.02, 0.02, 0.02], 0, 0, 0);
      m.quad([0.46, -0.08, 0.09], [0.46, 0.08, 0.09], [0.57, 0.08, 0.20], [0.57, -0.08, 0.20], [0.32, 0.32, 0.33], M.metal); m.quad([0.46, 0.08, 0.09], [0.46, -0.08, 0.09], [0.57, -0.08, 0.20], [0.57, 0.08, 0.20], [0.32, 0.32, 0.33], M.metal);
      for (const s of [1, -1]) m.box(-0.13, 0.13, -0.004, 0.004, s > 0 ? 0.17 : -0.45, s > 0 ? 0.45 : -0.17, [0.045, 0.055, 0.14], M.solar, WING, 'fasp'); if (full) m.box(-0.008, 0.008, -0.008, 0.008, -0.2, 0.2, STEEL, 0, 0, '');
    },
  };
  // an iceberg's shell: n sides, rings from under the water to its top; f(angle, height 0..1, dice) -> [radius, height]
  function berg(m, n, seed, f, tint = () => WHITE, kind = M.ice) {
    const r = AIRNET.mulberry(seed), U = [0, 0.3, 0.66, 1], dice = U.map(() => Array.from({ length: n }, () => r())), at = (i, k) => { const a = TAU * k / n, [d, h] = f(a, U[i], dice[i][k % n]); return [d * Math.sin(a), h - (i ? 0 : 0.08), d * Math.cos(a)]; };
    for (let i = 0; i + 1 < U.length; i++) for (let k = 0; k < n; k++) m.quad(at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), tint(U[i]), kind);
    let top = [0, 0, 0]; for (let k = 0; k < n; k++) at(3, k).forEach((v, c) => { top[c] += v / n; }); for (let k = 0; k < n; k++) m.tri(at(3, k), at(3, k + 1), top, tint(1), kind);
  }

  // ================= what is where =================
  // smoking mountains: [latitude, longitude, size, brightness of the smoke, the wind blows towards (degrees from north), glow]
  const SMOKE = [[37.751, 14.994, 1, 0.62, 118, 0.5], [38.79, 15.21, 0.5, 0.52, 110, 1], [31.593, 130.657, 0.95, 0.34, 70, 0.4], [19.10, -98.62, 1.05, 0.46, 60, 0.4], [19.421, -155.287, 0.7, 0.70, 235, 1], [-77.53, 167.05, 0.8, 0.80, 320, 0.8], [-7.54, 110.446, 0.8, 0.44, 285, 0.5], [-39.42, -71.93, 0.75, 0.62, 105, 0.7]];
  const BERGS = [[51.6, -50.6, 0.0030], [50.3, -49.2, 0.0021], [49.1, -50.9, 0.0036], [48.2, -48.4, 0.0024], [47.1, -47.1, 0.0018], [53.1, -51.8, 0.0032], [46.2, -48.2, 0.0016], [50.9, -52.6, 0.0019], [-60.6, -47.5, 0.0080, 1], [-58.4, -41.2, 0.0056, 1], [-62.6, -52.6, 0.0064, 1], [-57.2, -37.0, 0.0038, 1]];
  const WHALES = [[37.35, -28.9, 40], [37.16, -28.55, 48], [38.95, -30.6, 200]];
  // the squid fleets: lamps so bright they are seen from orbit; [middle latitude, longitude, spread north, spread east, share, green]
  const SQUID = [[39.3, 133.4, 1.2, 1.7, 0.3, 0], [9.6, 101.3, 1.1, 0.8, 0.3, 1], [-46.4, -60.5, 2.2, 0.35, 0.4, 0.15]];

  const D = { step: 0 };
  // the load's steps
  const JOBS = [
    ms => SKY.prep(ms),
    () => { D.lanes = lanes(D.lanes, 4); return D.lanes.len.length === D.lanes.N; },
    () => { D.fleet = fleet(D.lanes, PAGE ? 560 : 60, PAGE ? 107 : 8); return true; },
    () => {   // the models, one behind the other, each filled up to whole pieces: D.at[k] its first piece, D.n[k] how many
      const all = D.all = D.all || []; D.at = D.at || {}; D.n = D.n || {}; let c = D.c || 0;
      for (const k of Object.keys(MODELS).slice(all.length, all.length + 3)) { const m = model(); MODELS[k](m, PAGE); const t = m.V.length / 24, n = Math.ceil(t / CH); while (m.V.length < n * CH * 24) m.V.push(0, 0, 0, 0, 0, 1, 0, 0); all.push(m.V); D.at[k] = c; D.n[k] = n; c += n; }
      D.c = c; if (all.length < Object.keys(MODELS).length) return false;
      const h = Math.ceil(c * CH * 3 / MW); D.mesh = new Float32Array(MW * 2 * h * 4); D.meshH = h; let o = 0; for (const V of all) { D.mesh.set(V, o); o += V.length; } D.all = null; return true;
    },
    () => {   // the drawn ground's height at the places that stand on it: its nearest corner
      const g = LG.L.mesh, spots = SMOKE.concat([[38.65, 34.84]]).map(p => LG.dir(p[0], p[1])); D.high = spots.map(() => 0); if (!g) return true;
      const P = g.getAttribute('position').array, H = g.getAttribute('aH').array, best = spots.map(() => 0.9999);
      for (let i = 0; i < H.length; i++) for (let k = 0; k < spots.length; k++) { const s = spots[k], d = P[3 * i] * s[0] + P[3 * i + 1] * s[1] + P[3 * i + 2] * s[2]; if (d > best[k]) { best[k] = d; D.high[k] = H[i]; } }
      return true;
    },
  ];
  const prep = ms => { if (D.step < JOBS.length && JOBS[D.step](ms)) D.step++; return D.step >= JOBS.length; };
  // ================= where a thing is, in GLSL =================
  // iA, iB, iC: iB = (what it does, its length, a dice, ...), iC = (colour, height over the sphere); iA by what it does:
  // 0 a ship: lane, start, laps a second (its sign: which way), how far to starboard; 1 stands, 2 drifts, 3 a balloon, 4 a
  // whale: direction, heading (degrees from north, in radians); 5 a spacecraft: inclination, node, start, turns a second
  const PLACE = `
precision highp sampler2D; precision highp samplerCube;
attribute vec4 iA, iB, iC; uniform sampler2D tLane; uniform samplerCube tSky; uniform float uTime, uLife, uSmall, uMany;
const float TAU = 6.2831853;
${LG.CLOUDY}
// how much cloud hangs over a place: what is under it shows no lights and no smoke
float under(vec3 p, float h) { if (h > 0.013) return 0.0; vec3 q = cloudAt(p); return smoothstep(0.06, 0.42, cloudy(textureLod(tSky, q, 2.0).b, q)); }
// a lane's place at s (0 to 1), smooth through its samples; f: the way along it; room: how far aside one may keep there
vec3 onLane(float lane, float s, out vec3 f, out float room) {
  float x = clamp(s, 0.0, 1.0) * float(LN - 1), k = min(floor(x), float(LN - 2)); x -= k; int i = int(k), j = int(lane + 0.5);
  vec4 b = texelFetch(tLane, ivec2(i, j), 0), c = texelFetch(tLane, ivec2(i + 1, j), 0); room = mix(b.w, c.w, x);
  vec3 m = (c.xyz - texelFetch(tLane, ivec2(max(i - 1, 0), j), 0).xyz) * 0.5, n = (texelFetch(tLane, ivec2(min(i + 2, LN - 1), j), 0).xyz - b.xyz) * 0.5, d = c.xyz - b.xyz;
  vec3 q2 = 3.0 * d - 2.0 * m - n, q3 = m + n - 2.0 * d;
  f = m + x * (2.0 * q2 + 3.0 * x * q3); return b.xyz + x * (m + x * (q2 + x * q3));
}
// a ship's length L as drawn: smaller as a page's eye leans in (uSmall), and no longer than the water beside its lane has room for
float fits(float L, float room) { return min(L * uSmall, 0.0005 + 4.2 * room); }
#ifdef LAMP
#define LONG (iB.y / 0.13)
#else
#define LONG iB.y
#endif
// (a ship comes up at one end and goes at the other; the more of them the nearer a page's eye is, uMany: from far off a few)
float away(float s) { return smoothstep(0.0, 0.016, s) * (1.0 - smoothstep(0.984, 1.0, s)) * smoothstep(0.0, 0.08, uMany * 1.08 - fract(iB.z * 7.31)); }
float shown() { return smoothstep(0.0, 1.0, uLife * 1.7 - 0.7 * iB.z); }                           // (not all at once)
// its place o, the way it heads f, its up n, its length k
void place(out vec3 o, out vec3 f, out vec3 n, out float k) {
  float w = iB.x, t = uTime, h = iC.w; k = iB.y * shown();
  if (w < 0.5) {
    float s = fract(iA.y + t * iA.z), room; n = normalize(onLane(iA.x, s, f, room)); f = normalize(f - n * dot(f, n)) * sign(iA.z);
    n = normalize(n + cross(f, n) * min(iA.w, room)); f = normalize(f - n * dot(f, n)); k *= away(s) * fits(LONG, room) / LONG;
  } else if (w > 4.5) {
    float u = TAU * fract(iA.z + t * iA.w), q = iA.y - t * iA.w * TAU / 15.5; vec3 a = vec3(cos(q), 0.0, -sin(q)), b = vec3(-sin(q) * cos(iA.x), sin(iA.x), -cos(q) * cos(iA.x));
    n = a * cos(u) + b * sin(u); f = b * cos(u) - a * sin(u);
  } else {
    n = iA.xyz; float a = iA.w; k *= pow(uSmall, w > 2.5 ? 0.25 : 0.55); if (w > 1.5 && w < 2.5) a += t * 0.004 * (iB.z - 0.5);
    vec3 e = normalize(vec3(n.z, 0.0, -n.x)); f = cross(n, e) * cos(a) + e * sin(a);
    if (w > 1.5 && w < 2.5) n = normalize(n + (e * sin(t * 0.0021 + iB.z * 40.0) - cross(n, e) * cos(t * 0.0017 + iB.z * 70.0)) * 0.0030);
    if (w > 2.5 && w < 3.5) {   // up from its field, along with the wind, down again
      float c = fract(t / 170.0 + iB.z), go = (c - 0.5) * 0.013; h += (0.0012 + 0.0052 * fract(iB.z * 7.3)) * smoothstep(0.0, 0.25, c) * (1.0 - 0.75 * smoothstep(0.7, 1.0, c)) + 0.00012 * sin(t * 0.4 + iB.z * 50.0);
      k *= smoothstep(0.0, 0.05, c) * (1.0 - smoothstep(0.95, 1.0, c)); n = normalize(n + f * go);
    }
    if (w > 3.5) {   // it lies at the surface and breathes, then goes down head first, its flukes the last of it
      float c = fract(t / 46.0 + iB.z), dive = smoothstep(0.62, 0.72, c), a2 = 1.15 * dive, lie = 0.055 + 0.012 * sin(t * 1.3 + iB.z * 9.0);
      vec3 up = n; n = normalize(n + f * (c - 0.4) * 1.6 * iB.y); h = -0.00018 + iB.y * (lie - 0.10 - 0.30 * (1.0 - smoothstep(0.0, 0.10, c)) - 0.13 * dive * dive - 0.75 * smoothstep(0.70, 0.80, c));
      o = n * (1.0 + h); vec3 g = f; f = g * cos(a2) - up * sin(a2); n = up * cos(a2) + g * sin(a2); if (c > 0.81) k = 0.0; return;
    }
  }
  o = n * (1.0 + h);
}
`;
  const BLEND = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

  const make = W => {
    const group = new THREE.Group(), small = new THREE.Group(), sky = SKY(W), { mat, net } = W, r = net.mulberry(77), dir = LG.dir;
    group.add(sky.group); group.add(small); small.name = 'life';
    const pic = (a, w, h) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
    const X = { uLife: { value: 1 }, uSmall: { value: 1 }, uMany: { value: 1 }, tLane: { value: pic(D.lanes.T, LN, D.lanes.N) }, tMesh: { value: pic(D.mesh, MW * 2, D.meshH) }, uPx: W.K.U.uPx }, defs = { LN, MW, CH3: CH * 3 };
    // a draw of many copies: g's own position, and a list of [iA, iB, iC] rows of twelve numbers
    const many = (name, pos, index, rows, m, order) => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (index) g.setIndex(index);
      const n = rows.length, b = new THREE.InstancedInterleavedBuffer(new Float32Array([].concat(...rows)), 12); ['iA', 'iB', 'iC'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, 4 * i)));
      g.instanceCount = n; const o = new THREE.Mesh(g, m); o.name = name; o.renderOrder = order; o.frustumCulled = false; small.add(o); return o;
    };
    const tone = c => c.map(v => v * (0.88 + 0.24 * r()));

    // ================= what there is, and where =================
    const things = [], marks = [], lights = [], puffs = [];     // rows: the solid things' pieces, marks on the water, lights, puffs
    const solid = (k, A, B, C) => { for (let i = 0; i < D.n[k]; i++) things.push([...A, B[0], B[1], B[2], D.at[k] + i, ...C]); };
    // ---- first the spacecraft (from far off nothing else is drawn): the station, 51.6 degrees; the Hubble telescope, 28.5
    const ISS = [51.64 * D2, 2.35, 0.02, 1 / 240], HST = [28.47 * D2, 5.2, 0.55, 1 / 265];
    solid('s', ISS, [5, 0.0135, 0], [1, 1, 1, 0.10]); solid('u', HST, [5, 0.0046, 0.02], [1, 1, 1, 0.132]); const craft = things.length;
    // ---- the ships. Hulls as they are painted: blue greys, dark greens, black, the big lines' sky blue; tankers black and rust
    const PAINT = { c: [[0.045, 0.075, 0.13], [0.10, 0.20, 0.27], [0.030, 0.10, 0.065], [0.035, 0.036, 0.040], [0.045, 0.075, 0.13], [0.26, 0.10, 0.045], [0.10, 0.12, 0.14]], t: [[0.035, 0.036, 0.040], [0.20, 0.050, 0.035], [0.045, 0.060, 0.10], [0.035, 0.036, 0.040]], o: [[0.035, 0.036, 0.040], [0.21, 0.065, 0.045], [0.05, 0.085, 0.075]], p: [[0.52, 0.52, 0.51], [0.52, 0.52, 0.51], [0.035, 0.055, 0.11]] };
    const MAST = { c: [0.166, 0.140], t: [-0.36, 0.090], o: [-0.37, 0.098], p: [0.12, 0.165] };     // where its lamp hangs, along it and up, in its own length
    for (const [lane, s, v, aside, kind, size, dice] of D.fleet) {
      const A = [lane, s, v, aside], paint = tone(PAINT[kind][Math.floor(dice * 97) % PAINT[kind].length]);
      solid(kind, A, [0, size, dice], [...paint, -0.00018]); marks.push([...A, 0, size, dice, 0, 1 / D.lanes.len[lane], kind === 'p' ? 1.15 : 1, 0, 0]);
      lights.push([...A, 0, 0.13 * size, dice, MAST[kind][0] * size * 100, ...(kind === 'p' ? [1.5, 1.15, 0.66] : [1, 0.74, 0.42]), MAST[kind][1] * size]);
    }
    // ---- the Dogger Bank: a wind farm in rows, its red lamps blinking together
    const NW = PAGE ? [5, 4] : [3, 3];
    for (let i = 0; i < NW[0]; i++) for (let j = 0; j < NW[1]; j++) {
      const x = (i - (NW[0] - 1) / 2) * 0.0056 + (j & 1) * 0.0014, y = (j - (NW[1] - 1) / 2) * 0.0050, d = dir(54.75 + y / D2, 2.3 + x / D2 / 0.577), dice = r(), size = 0.0027;
      solid('w', [...d, (238 + 5 * r()) * D2], [1, size, dice], [0.8, 0.8, 0.8, -0.0001]); lights.push([...d, 0, 1, 0.00045, dice, 1, 1, 0.08, 0.04, size * 1.06]);
    }
    // ---- Cappadocia: balloons over the valleys
    const RED = [[0.30, 0.026, 0.022], [0.36, 0.175, 0.020], [0.030, 0.072, 0.19], [0.32, 0.085, 0.018], [0.040, 0.13, 0.085], [0.20, 0.028, 0.060], [0.34, 0.27, 0.07]], high = D.high[SMOKE.length], NB = PAGE ? 14 : 5;
    for (let i = 0; i < NB; i++) { const a = r() * TAU, q = 0.0088 * Math.sqrt((i + 0.6) / NB), d = dir(38.65 + q * Math.sin(a) / D2, 34.84 + q * Math.cos(a) / D2 / 0.78); solid('b', [...d, 1.9 + 0.5 * r()], [3, 0.00235, (i + 0.4 * r()) / NB], [...RED[i % RED.length], high + 0.0004]); }
    // ---- icebergs off Newfoundland, and flat ones north of the Weddell Sea
    BERGS.forEach(([la, lo, size, flat], i) => { if (!PAGE && i % 2) return; const A = [...dir(la, lo), r() * TAU], dice = r(); solid(flat ? 'j' : 'i', A, [2, size, dice], [1, 1, 1, -0.0003]); marks.push([...A, 2, size, dice, 0, 0, 1, 0, 0]); });
    { const A = [...dir(38.79, 15.21), 0]; solid('k', A, [1, 0.0036, 0.5], [1, 1, 1, -0.0002]); marks.push([...A, 1, 0.0037, 0.5, 0, 0, 0.12, 0, 0]); }
    // ---- whales: three off the Azores
    WHALES.forEach(([la, lo, hd], i) => {
      const A = [...dir(la, lo), hd * D2], B = [4, 0.0023, 0.1 + 0.31 * i]; solid('h', A, B, [1, 1, 1, 0]); marks.push([...A, ...B, 0, 0, 0, 0, 0]);
      for (let k = 0; k < (PAGE ? 7 : 4); k++) puffs.push([...A, 4, 0.0023, B[2], k / 7, 0, 0, 0, 0]);
    });
    lights.push([...ISS, 5, 0.0024, 0, 3, 1, 0.94, 0.84, 0.10]); lights.push([...HST, 5, 0.0015, 0.02, 3, 0.9, 0.95, 1, 0.132]);
    // ---- the volcanoes' smoke, and the glow of the ones with open lava
    SMOKE.forEach(([la, lo, size, grey, wind, glow], i) => {
      const d = dir(la, lo), h = D.high[i], n = PAGE ? 34 : 12; for (let k = 0; k < n; k++) puffs.push([...d, wind * D2, 0, size, r(), k / n, grey, grey * 0.97, grey * 0.93, h]);
      lights.push([...d, 0, 1, 0.0013 * size, r(), 2, glow, 0.30 * glow, 0.07 * glow, h + 0.0004]);
    });
    // ---- the squid fleets
    const NS = PAGE ? 46 : 16;
    for (const [la, lo, dy, dx, part, green] of SQUID) for (let i = 0; i < NS * part; i++) { const u = r() + r() - 1, v = r() + r() - 1; lights.push([...dir(la + dy * u, lo + dx * v - (green < 0.5 && green > 0 ? 0.12 * dy * u : 0)), 0, 2, 0.0008 + 0.0028 * Math.pow(r(), 2.5), r(), 0, 0.62 - 0.45 * green, 0.95, 0.80 - 0.35 * green, 0.0003]); }
    // ---- where a storm may flash: places all round the tropics, in the clouds' own frame
    const NF = PAGE ? 84 : 26; for (let i = 0; i < NF; i++) { const z = Math.sin(27 * D2) * (2 * (i + 0.5) / NF - 1), a = i * 2.399963, c = Math.sqrt(1 - z * z); lights.push([c * Math.cos(a), z, c * Math.sin(a), 0, 6, 0.030 + 0.016 * r(), r(), 4, 0.70, 0.78, 1, 0.0205]); }

    // ================= the solid things =================
    const solids = mat('life', {
      uniforms: X, defines: defs, vs: PLACE + `
uniform sampler2D tMesh; uniform vec3 uSun; varying vec3 vP, vV, vN, vC, vL; varying vec3 vM;
void main() {
  int k = int(iB.w + 0.5) * CH3 + int(position.x + 0.5); ivec2 c = ivec2((k % MW) * 2, k / MW);
  vec4 a = texelFetch(tMesh, c, 0), b = texelFetch(tMesh, c + ivec2(1, 0), 0);
  vec3 o, f, n; float s; place(o, f, n, s);
  vec3 z = cross(f, n), l = a.xyz, q = b.xyz; float part = floor(b.w / 16.0 + 0.01), m = b.w - 16.0 * part;
  if (part > 1.5) {          // the solar wings turn about the truss to face the sun
    float x = dot(uSun, f), y = dot(uSun, n), d = max(length(vec2(x, y)), 1e-4), cs = y / d, sn = -x / d;
    l.xy = vec2(l.x * cs - l.y * sn, l.x * sn + l.y * cs); q.xy = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
  } else if (part > 0.5) {   // a rotor turns about its hub
    float g = uTime * (0.95 + 0.12 * iB.z) + iB.z * TAU, cs = cos(g), sn = sin(g); l.yz = vec2((l.y - 1.0) * cs - l.z * sn + 1.0, (l.y - 1.0) * sn + l.z * cs); q.yz = vec2(q.y * cs - q.z * sn, q.y * sn + q.z * cs);
  }
  // from far off the small things are not there: they come up as a page's view comes down (the spacecraft always; in a
  // headset all of them, always: nothing comes or goes there with the head)
#ifdef PAGE
  if (iB.x < 4.5) s *= 1.0 - smoothstep(1.7, 2.5, length(toEye((modelMatrix * vec4(o, 1.0)).xyz)));
#endif
  vec3 p = o + (f * l.x + n * l.y + z * l.z) * s; vec4 w = modelMatrix * vec4(p, 1.0);
  vP = p; vV = toEye(w.xyz); vN = f * q.x + n * q.y + z * q.z; vL = a.xyz; vM = vec3(m, iB.z, dot(uSun, z));
  vC = m > 6.5 && m < 8.5 ? iC.rgb : vec3(mod(a.w, 256.0), mod(floor(a.w / 256.0), 256.0), floor(a.w / 65536.0)) / 255.0;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fs: `
varying vec3 vP, vV, vN, vC, vL; varying vec3 vM;
float cell(vec2 i) { return fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float r = length(vP), m = floor(vM.x + 0.5), h = r - 1.0; vec3 p = vP / r, v = normalize(vV), n = normalize(vN), c = vC;
  if (!gl_FrontFacing) n = -n;
  float mu = dot(p, uSun), nl = max(dot(n, uSun), 0.0), up = dot(n, p), gloss = 0.0, shine = 30.0, occ = 0.62 + 0.38 * up; vec3 glow = vec3(0.0), fw = fwidth(vL);
  float night = 1.0 - smoothstep(-0.10, 0.10, mu);
  if (m == 1.0) {            // containers: a colour a box, the gaps between them
    vec3 g = vL / vec3(0.0386, 0.0172, 0.0204) + vec3(0.0, 0.0, 0.5), i = floor(g), e = abs(g - i - 0.5); vec3 w = fw / vec3(0.0386, 0.0172, 0.0204); float k = clamp(1.25 - 1.6 * max(w.x, max(w.y, w.z)), 0.0, 1.0);
    float d = cell(i.xz + i.y * 17.0 + floor(vM.y * 91.0)) * 8.0; vec3 b = d < 1.4 ? vec3(0.150, 0.026, 0.020) : d < 2.6 ? vec3(0.022, 0.046, 0.105) : d < 3.7 ? vec3(0.225, 0.225, 0.215) : d < 4.5 ? vec3(0.026, 0.085, 0.058) : d < 5.4 ? vec3(0.255, 0.090, 0.022) : d < 6.3 ? vec3(0.075, 0.145, 0.195) : d < 7.2 ? vec3(0.170, 0.056, 0.038) : vec3(0.310, 0.285, 0.235);
    b = mix(vec3(dot(b, vec3(0.3, 0.6, 0.1))), b, 0.82) * (0.80 + 0.35 * cell(i.zy + 3.0)); b *= 1.0 - 0.55 * smoothstep(0.40, 0.49, max(e.x, max(e.y, e.z)));
    c = mix(vec3(0.115, 0.082, 0.066), b, k);
  } else if (m == 2.0) {     // decks: a dark band of windows or balconies on each, lit at night
    vec2 g = vec2(vL.x + vL.z, vL.y) / vec2(0.0125, 0.0112), i = floor(g), e = abs(g - i - 0.5); float side = 1.0 - smoothstep(0.4, 0.7, abs(up)), k = side * clamp(1.4 - 1.5 * fw.y / 0.0112, 0.0, 1.0), k2 = clamp(1.3 - 1.4 * (fw.x + fw.z) / 0.0125, 0.0, 1.0);
    float pane = (1.0 - smoothstep(0.20, 0.28, e.y)) * mix(0.88, 1.0 - 0.6 * smoothstep(0.34, 0.42, e.x), k2) * 0.85;
    c = mix(c * mix(1.0, 0.72, side * 0.6), mix(c, vec3(0.030, 0.042, 0.058), pane), k); gloss = 0.12 * side;
    glow = vec3(1.0, 0.70, 0.36) * night * side * mix(0.35, pane * mix(0.6, step(0.42, cell(i + floor(vM.y * 57.0))) * 1.1, k2), k) * 1.1;
  } else if (m == 3.0) {     // solar cells: towards the sun dark blue glass in copper frames, their backs the copper of the foil the light comes through
    vec2 g = vec2(vL.x, vL.z) / vec2(0.0195, 0.0128), e = abs(fract(g) - 0.5); float k = clamp(1.3 - 1.3 * max(fw.x / 0.0195, fw.z / 0.0128), 0.0, 1.0);
    float face = step(0.0, dot(n, uSun)), fr = pow(1.0 - max(dot(n, v), 0.0), 3.0); c = mix(vec3(0.120, 0.064, 0.030) * (1.0 - 0.4 * k * smoothstep(0.38, 0.47, max(e.x, e.y))), mix(vec3(0.014, 0.019, 0.044), vec3(0.150, 0.088, 0.042), 0.55 * k * smoothstep(0.38, 0.47, max(e.x, e.y)) + 0.5 * fr), face);
    gloss = 0.05 + 0.55 * face; shine = 90.0; occ = 1.0; nl = max(nl, 0.22 * (1.0 - face));
  } else if (m == 4.0) { glow = c * night * 2.2; c *= 0.4; }
  else if (m == 5.0) {       // ice: white on top, blue in its hollows and where the sea has washed it
    float w = texture(tVol, vL * 1.9 + vM.y).a; c = mix(vec3(0.17, 0.33, 0.42), vec3(0.60, 0.65, 0.68), clamp(0.25 + 0.55 * up + vL.y * 2.6 + (w - 0.5) * 1.3, 0.0, 1.0)); gloss = 0.10; nl = nl * 0.85 + 0.15 * max(mu, 0.0);
  } else if (m == 6.0) { c *= 0.80 + 0.35 * texture(tVol, vL * 7.0).a; gloss = 0.45; shine = 24.0; }
  else if (m == 7.0) {       // a balloon's gores, two colours in turn, a band round it; the light comes through the cloth
    float a = atan(vL.x, vL.z) / 6.2831853 * 10.0 + 10.0, o = step(0.5, fract(a * 0.5)), b = 1.0 - smoothstep(0.0, 0.02, abs(vL.y - 0.60) - 0.055); c = mix(c, vec3(0.40, 0.345, 0.25), max(o * step(vM.y, 0.62), b) * step(vL.y, 0.94)); c *= 1.0 - 0.25 * smoothstep(0.42, 0.5, abs(fract(a) - 0.5)); nl = nl * 0.7 + 0.22 * max(mu + 0.1, 0.0); gloss = 0.05;
  } else if (m == 8.0) {     // a hull: red below the water's line, a pale line, then its own paint
    float y = vL.y, a = fw.y + 1e-4; c = mix(c, vec3(0.20, 0.035, 0.028), 1.0 - smoothstep(0.012 - a, 0.012 + a, y)); c = mix(c, vec3(0.5), 0.6 * (1.0 - smoothstep(0.0, 0.0030 + a, abs(y - 0.0135))) * clamp(1.0 - a * 90.0, 0.0, 1.0)); gloss = 0.10;
  } else if (m == 10.0) { float g = vL.x / 0.028; if (abs(fract(g) - 0.5) > 0.36 && fw.x < 0.012) c = vec3(0.05); }   // lifeboats in a row
  else if (m == 9.0) { gloss = 0.22; shine = 40.0; }
  // the sun over a spacecraft sets later: it sees over the edge
  float alt = smoothstep(0.05, 0.09, h); vec3 sun = mix(sunLight(mu), vec3(3.05, 2.98, 2.82) * smoothstep(-0.445, -0.40, mu), alt), sky = mix(skyLight(mu), vec3(0.16, 0.24, 0.36) * smoothstep(-0.25, 0.6, mu) * (0.35 - 0.65 * up) + 0.006, alt);
  vec3 hv = normalize(uSun + v); float sp = pow(max(dot(n, hv), 0.0), shine) * gloss * step(0.0, dot(n, uSun));
  c = c * (sun * nl + sky * occ) + sun * sp + sky * gloss * 0.25 + glow;
  c = mix(c, vec3(dot(c, vec3(0.3, 0.6, 0.1))) * 0.45, uDim * 0.75);
  gl_FragColor = vec4(finish(haze(c, p, v, mu, max(h, 0.0))), uA);
}` });
    const slots = new Float32Array(CH * 9); for (let i = 0; i < CH * 3; i++) slots[3 * i] = i;
    const mSolid = many('things', slots, null, things, solids, 3);

    // ================= marks on the water: a ship's wake and its shadow, the pale ring of an iceberg, a whale's =================
    const NK = PAGE ? 10 : 5, wp = new Float32Array((NK + 1) * 6), wi = []; for (let i = 0; i <= NK; i++) { wp.set([i / NK, -1, 0, i / NK, 1, 0], 6 * i); if (i < NK) wi.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); }
    const wake = mat('wakes', {
      uniforms: X, defines: defs, side: THREE.DoubleSide, more: Object.assign({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, BLEND), vs: PLACE + `
uniform vec3 uSun; varying vec3 vP, vV; varying vec2 vQ; varying vec4 vK; varying vec2 vS;
void main() {
  vec3 o, f, n, p; float k, a = position.x, L = iB.y, up = shown(); vQ = vec2(0.0); vK = vec4(iB.x, 1.0, iB.z, iC.y);
  if (iB.x < 0.5) {          // the wake follows the way the ship has come
    float s = fract(iA.y + uTime * iA.z), x = mix(-0.75, 9.0, a * a), room, g = sign(iA.z), s1; onLane(iA.x, s, f, room); L = fits(L, room); s1 = s - g * x * L * iC.x; n = normalize(onLane(iA.x, s1, f, room)); f = normalize(f - n * dot(f, n)) * g;
    vQ = vec2(x, position.y * mix(0.30, 1.35, clamp((x + 0.75) / 9.75, 0.0, 1.0))); p = normalize(n + cross(f, n) * (min(iA.w, room) + vQ.y * L)); vK.y = away(s) * step(0.0, s1) * step(s1, 1.0) * smoothstep(0.0004, 0.0012, room);
  } else {
    place(o, f, n, k); vec3 z = cross(n, iA.xyz); n = normalize(o); f = normalize(f - n * dot(f, n)); vQ = vec2(2.0 * a - 1.0, position.y) * 1.6; p = normalize(n + (f * vQ.x + cross(f, n) * vQ.y) * L);
    if (iB.x > 3.0) vK.y = fract(uTime / 46.0 + iB.z);
  }
  p *= 1.00006; vec4 w = modelMatrix * vec4(p, 1.0); vP = p; vV = toEye(w.xyz); vS = vec2(-dot(uSun, f), dot(uSun, cross(f, n)));
  float d = 0.0;      // (from far off a page has no wakes; in a headset they are always there)
#ifdef PAGE
  d = length(vV);
#endif
  vK.y *= iB.x < 3.0 ? up * (1.0 - smoothstep(0.9, 2.3, d)) : 1.0;
  gl_Position = up * (2.4 - d) > 0.0 ? projectionMatrix * viewMatrix * w : vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fs: `
varying vec3 vP, vV; varying vec2 vQ; varying vec4 vK; varying vec2 vS;
void main() {
  vec3 p = normalize(vP), v = normalize(vV); float mu = dot(p, uSun), x = vQ.x, y = abs(vQ.y), dark = 0.0, a = 0.0, teal = 0.0, day = smoothstep(-0.12, 0.10, mu);
  // the foam lies still in the water while the ship goes on
  float n1 = texture(tVol, p * 157.0).a, n2 = texture(tVol, p * 433.0).a;
  if (vK.x < 0.5) {
    // behind the stern a track of churned water, foam at first, then only paler and smoother than the sea; from the bow two
    // faint arms, each a row of short slanting waves; both come apart in the noise
    // (never drawn thinner than a pixel, only fainter: it would break up into dots)
    float b = x + 0.47, e0 = 0.026 + 0.008 * max(x, 0.0), pw = fwidth(vQ.y), e = max(e0, 0.9 * pw), m = y / e, tr = e0 / e * exp(-m * m) * smoothstep(0.40, 0.62, x), age = clamp((x - 0.5) / 7.5, 0.0, 1.0);
    float foam = tr * exp(-(x - 0.5) * 1.1) * (0.45 + 1.1 * n2) + tr * 0.30 * exp(-(x - 0.5) * 0.42) * smoothstep(0.35, 0.65, n1 * 0.6 + n2 * 0.4);
    float arm = 0.052 + 0.150 * b, w0 = 0.016 + 0.040 * b, wd = max(w0, 0.9 * pw), q = (y - arm) / wd, k = (x * 0.55 + y * 0.83) * 17.0, fk = fwidth(k), crest = mix(0.5 + 0.5 * sin(k * 6.2831853), 0.5, smoothstep(0.25, 0.7, fk));
    float side = w0 / wd * exp(-q * q) * smoothstep(0.0, 0.10, b) * exp(-b * 0.62) * (0.25 + 0.95 * crest) * (0.35 + 1.1 * n2);
    float wash = (1.0 - smoothstep(0.070, 0.105, y)) * smoothstep(-0.53, -0.42, x) * (1.0 - smoothstep(0.42, 0.60, x)) * (0.3 + 0.7 * n2);
    a = (side * 0.26 + foam * 0.70 + wash * 0.45) * vK.w; teal = tr * 0.30 * (1.0 - age) * (1.0 - age) * (0.55 + 0.9 * n1) * vK.w;
    // its shadow, away from the sun
    vec2 sh = -vS / max(mu, 0.22) * 0.055, z = vec2(max(abs(x - sh.x) - 0.40, 0.0), vQ.y - sh.y); dark = 0.5 * exp(-dot(z, z) * 130.0) * smoothstep(0.02, 0.25, mu);
  } else if (vK.x < 3.0) {   // the ice goes on under the water, pale green; a line of foam round it
    float r = length(vQ), e = r + (n1 - 0.5) * 0.20; teal = (1.0 - smoothstep(0.30, 0.95, e)) * 0.42; a = smoothstep(0.32, 0.46, e) * (1.0 - smoothstep(0.46, 0.62, e)) * 0.16 * n2 * 1.6; a *= vK.y; teal *= vK.y * vK.w;
  } else {                   // rings where a whale lies, a slick where it has gone
    float c = vK.y, r = length(vQ * vec2(0.8, 1.5)), g = smoothstep(0.62, 0.72, c); r += (n1 - 0.5) * 0.25; a = exp(-pow((r - 0.42) / 0.14, 2.0)) * 0.34 * smoothstep(0.42, 0.66, n2) * smoothstep(0.02, 0.10, c) * (1.0 - g) + exp(-pow((r - 0.22 - 2.2 * max(c - 0.70, 0.0)) / 0.20, 2.0)) * 0.42 * g * (1.0 - smoothstep(0.76, 0.96, c)) * smoothstep(0.36, 0.66, n2);
  }
  float f = uA * (1.0 - 0.6 * uDim); a = min(a, 0.85) * (0.30 + 0.70 * day); if (a + dark + teal < 0.004) discard;
  vec3 light = sunLight(mu) * max(mu, 0.0) + skyLight(mu), c = finish(haze(vec3(0.62, 0.68, 0.72) * light, p, v, mu, 0.0)), t = finish(haze((vK.x < 0.5 ? vec3(0.055, 0.185, 0.235) : vec3(0.030, 0.17, 0.21)) * light, p, v, mu, 0.0)), s = finish(haze(vec3(0.004, 0.009, 0.018) * light, p, v, mu, 0.0));
  float A = 1.0 - (1.0 - a) * (1.0 - dark) * (1.0 - teal); vec3 C = mix(mix(s * dark, t, teal), c, a);
  gl_FragColor = vec4(C, A) * f;
}` });
    const mMarks = many('wakes', wp, wi, marks, wake, 1);

    // ================= smoke: soft round puffs that rise off a crater, lean over in the wind and come apart =================
    const FACE = 'vec3 vx = normalize(vec3(modelViewMatrix[0].x, modelViewMatrix[1].x, modelViewMatrix[2].x)), vy = normalize(vec3(modelViewMatrix[0].y, modelViewMatrix[1].y, modelViewMatrix[2].y));';
    const quadP = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), quadI = [0, 1, 2, 0, 2, 3];
    const smoke = mat('smoke', {
      uniforms: X, defines: Object.assign({ PUFF: PAGE ? 0.0052 : 0.0066 }, defs), side: THREE.DoubleSide, more: BLEND, vs: PLACE + `
varying vec3 vP, vV, vO; varying vec2 vQ; varying vec4 vK; varying vec3 vR, vU;
float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  ${FACE} vec3 n = iA.xyz, e = normalize(vec3(n.z, 0.0, -n.x)), o, f; float r, al, t = uTime;
  if (iB.x < 0.5) {
    float S = iB.y, x = t * 0.021 + iB.w, a = fract(x), d = h1(floor(x) * 7.13 + iB.z * 91.7), d2 = h1(floor(x) * 3.71 + iB.z * 47.3), w = iA.w + (d - 0.5) * 0.5 * a + 0.25 * sin(t * 0.013 + n.x * 9.0);
    f = cross(n, e) * cos(w) + e * sin(w); vec3 z = cross(f, n); float go = a * a * (1.6 - 0.6 * a), up = 1.0 - exp(-a * 4.2);
    o = n * (1.0 + iC.w - 0.0003 + S * (0.0100 * up + 0.0016 * a)) + f * S * (0.0012 * a + 0.0310 * go) + (z * (d2 - 0.5) * 0.0062 + n * (d - 0.5) * 0.0036) * S * a;
    r = S * (0.00058 + PUFF * pow(a, 0.72)) * (0.80 + 0.45 * d); al = smoothstep(0.0, 0.03, a) * pow(1.0 - a, 1.35) * (0.80 - 0.35 * a) * shown() * (1.0 - under(n, iC.w)); vK = vec4(a, d * 9.0, iC.x, 0.0);
  } else {                   // a sperm whale's breath: forward and to the left, as theirs is
    vec3 q; float k; place(q, f, o, k); float c = fract(t / 46.0 + iB.z), b = c < 0.60 ? fract(t / 5.75 + iB.z * 8.0) * 5.75 : 9.0, a = clamp((b - iB.w * 0.5) / 2.2, 0.0, 1.0); vec3 z = cross(f, n);
    o = q + (f * 0.44 + n * 0.09) * k + (f * 0.62 - z * 0.42 + n * (0.62 - 0.55 * a)) * k * (1.0 - 0.45 * iB.w) * (1.0 - exp(-a * 3.0)); r = k * (0.030 + 0.17 * sqrt(a)) * step(c, 0.60) * step(0.06, c); al = 0.60 * smoothstep(0.0, 0.05, a) * (1.0 - a); vK = vec4(a, iB.w * 9.0, 0.95, 1.0);
  }
#ifdef PAGE
  al *= 1.0 - smoothstep(2.6, 4.2, length(toEye((modelMatrix * vec4(o, 1.0)).xyz))) * 0.6;
#endif
  vQ = position.xy; vec3 p = o + (vx * vQ.x + vy * vQ.y) * r; vec4 w = modelMatrix * vec4(p, 1.0); vP = p; vO = o; vV = toEye(w.xyz); vR = vx; vU = vy; vK.w = vK.w > 0.5 ? -al : al;
  gl_Position = al > 0.002 && r > 0.0 ? projectionMatrix * viewMatrix * w : vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fs: `
varying vec3 vP, vV, vO; varying vec2 vQ; varying vec4 vK; varying vec3 vR, vU;
void main() {
  float r2 = dot(vQ, vQ); if (r2 >= 1.0) discard;
  vec3 p = normalize(vP), v = normalize(vV), n = normalize(vR * vQ.x + vU * vQ.y + v * sqrt(1.0 - r2)); float mu = dot(p, uSun), age = vK.x, al = abs(vK.w), z = 1.0 - r2;
  vec4 n1 = texture(tVol, vec3(vQ * 0.17, 0.0) + vK.yxz * vec3(0.37, 0.35, 0.0) + vK.y), n2 = texture(tVol, vP * 95.0 + vK.y);
  float a = smoothstep(0.18 + 0.30 * age, 0.95, z + (n1.a - 0.5) * 1.5 + (n2.a - 0.5) * 0.9 * smoothstep(0.0, 0.2, age)) * smoothstep(0.0, 0.35, z);
  n = normalize(n + (n1.rgb - 0.5) * 1.1); float lit = 0.30 + 0.70 * smoothstep(-0.55, 0.95, dot(n, uSun));
  vec3 g = vec3(1.0, 0.985, 0.965) * mix(vK.z * 0.82, min(vK.z * 1.25, 0.86), smoothstep(0.0, 0.5, age));
  vec3 c = g * (sunLight(mu) * lit * 0.42 * smoothstep(-0.06, 0.25, mu) + skyLight(mu) * 0.85); a *= al * uA * (1.0 - 0.6 * uDim); if (a < 0.003) discard;
  c = mix(c, vec3(dot(c, vec3(0.3, 0.6, 0.1))) * 0.6, uDim * 0.7);
  gl_FragColor = vec4(finish(haze(c, p, v, mu, max(length(vP) - 1.0, 0.0))) * a, a);
}` });
    const mSmoke = many('smoke', quadP, quadI, puffs, smoke, 7);

    // ================= the aurora: curtains along the night half of an oval round each magnetic pole =================
    // rows: [which pole, how far out (radians), how strong, its dice; 0 a curtain or 1 the glow it stands in]
    const NA = PAGE ? 360 : 112, ap = new Float32Array((NA + 1) * 6), ai = []; for (let i = 0; i <= NA; i++) { ap.set([i / NA, 0, 0, i / NA, 1, 0], 6 * i); if (i < NA) ai.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); }
    const bands = []; for (const s of [1, -1]) { for (const [q, a] of PAGE ? [[0.345, 1], [0.375, 0.7], [0.318, 0.5]] : [[0.345, 1], [0.378, 0.65]]) bands.push([s, q, a, r(), 0, 0, 0, 0, 0, 0, 0, 0]); bands.push([s, 0.345, 0.5, r(), 1, 0, 0, 0, 0, 0, 0, 0]); }
    const aur = mat('aurora', {
      uniforms: X, defines: { FINE: PAGE ? '1.0' : '0.0' }, side: THREE.DoubleSide, more: BLEND, vs: `
attribute vec4 iA, iB, iC; uniform vec3 uSun; uniform float uTime, uLife; varying vec3 vP, vV, vN; varying vec4 vK; varying float vD;
const vec3 POLE = vec3(${LG.dir(80.7, -72.7).map(v => v.toFixed(5))});
vec3 M, E, N; float T;
// the curtain's foot at x along it: big slow folds, smaller ones on them that curl back on themselves
vec3 foot(float x, float out_, float fine) {
  float a = (x - 0.5) * 3.9, d = iA.w * 6.2831853, w = a + 0.22 * sin(2.3 * a + T * 0.011 + d), k = iA.y + out_ + 0.026 * sin(2.6 * w + T * 0.017 + d) + 0.017 * sin(5.3 * w - T * 0.023 + 2.0 * d);
  // (a calm arc here, tight folds there: how much it folds wanders along it, and no fold is as wide as the next)
  float p1 = 11.0 * w + 2.1 * sin(3.7 * a + 2.0 * d) + T * 0.031 + 3.0 * d, p2 = 25.0 * w + 1.7 * sin(7.9 * a - d) - T * 0.047 + 5.0 * d, m = fine * smoothstep(-0.7, 0.9, sin(2.3 * a + 1.7 * d - T * 0.014) + 0.5 * sin(6.1 * a + d));
  k += m * (0.0135 * sin(p1) + 0.0036 * FINE * sin(p2)); a += m * (0.021 * cos(p1 - 0.5) + 0.0036 * FINE * cos(p2 - 0.6));   // (no more than this, or a fold comes to a point)
  return normalize(M * cos(k) + (N * cos(a) + E * sin(a)) * sin(k));
}
void main() {
  T = uTime; vec3 P = POLE * iA.x, s = normalize(uSun - P * dot(uSun, P)); M = normalize(P - s * 0.075);      // the oval lies towards the night
  N = -normalize(uSun - M * dot(uSun, M)); E = cross(M, N); float x = position.x, y = position.y;
  float glow = step(0.5, iB.x); vec3 f = foot(x, glow * (y - 0.5) * 0.115, 1.0 - glow), g = normalize(foot(x + 0.0012, 0.0, 1.0) - f), p = f * (iB.x > 0.5 ? 1.0125 : 1.0125 + 0.040 * y);
  vec4 w = modelMatrix * vec4(p, 1.0); vP = p; vV = toEye(w.xyz); vN = cross(g, f); vD = iA.w; vK = vec4(x, y, iB.x, iA.z * uLife * smoothstep(0.0, 0.26, x) * (1.0 - smoothstep(0.74, 1.0, x)));
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fs: `
varying vec3 vP, vV, vN; varying vec4 vK; varying float vD;
float soft(float x) { float i = floor(x), f = x - i; return mix(hash1(i), hash1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
void main() {
  vec3 p = normalize(vP), v = normalize(vV); float mu = dot(p, uSun), dark = 1.0 - smoothstep(-0.34, -0.12, mu); dark *= dark; if (dark * vK.w < 0.004) discard;
  float x = vK.x * 60.0 + vD * 197.0, y = vK.y, a; vec3 c;
  float part = smoothstep(0.40, 0.68, texture(tVol, vec3(vK.x * 1.6 + vD * 5.3, uTime * 0.005, vD)).a);                  // it brightens and dims along its length, and in places is not there
  if (vK.z > 0.5) { float e = (y - 0.5) * 2.0; a = 1.0 - e * e; a *= a * 0.085 * (0.35 + part) * (0.4 + 1.2 * texture(tVol, p * 5.0).a); c = vec3(0.46, 0.92, 0.62); }
  else {
    // the rays: noise along the curtain, stretched here and crowded there so no two gaps are alike, wandering slowly; where the
    // curtain is calm (lively: 0) they run together into a low even band
    float px = fwidth(x); x += 3.4 * soft(x * 0.23 + uTime * 0.011) + 1.1 * soft(x * 0.9 - uTime * 0.02);
    float lively = smoothstep(0.12, 0.95, soft(x * 0.31 + 11.0 - uTime * 0.017)), r1 = mix(soft(x * 0.8 + uTime * 0.05), 0.5, smoothstep(0.5, 1.4, px)), r2 = mix(soft(x * 3.7 - uTime * 0.11 + 7.0), 0.5, smoothstep(0.10, 0.36, px)), r3 = mix(soft(x * 11.0 + uTime * 0.19), 0.5, smoothstep(0.035, 0.12, px));
    // (light that is folded, no row of bars: the rays only stand out a little from the sheet they are in, each as bright as
    // the folds round it allow, and high up they run into one another)
    r2 = mix(r2, 0.5, 0.75 * smoothstep(0.10, 0.60, y)); r3 = mix(r3, 0.5, smoothstep(0.04, 0.30, y)); float sheet = 0.42 + 1.05 * r1 * r1;
    float ray = mix(0.40, sheet * (0.38 + 1.05 * r2 * (0.60 + 0.80 * r3)), 0.25 + 0.75 * lively);
    float foot = 0.10 * soft(x * 0.37 + 3.0 + uTime * 0.013) + 0.045 * r1 * lively + 0.030 * r2 * lively, rise = max(y - foot, 0.0), tall = 0.070 + 0.080 * r1 + 0.62 * lively * r1 * r1 * (0.40 + 0.60 * r2), u = rise / tall;   // tall rays and short ones, on an uneven hem
    a = smoothstep(0.0, 0.020 + 0.050 * lively * r1, rise) * (0.85 * exp(-u) + 0.36 * exp(-u * 0.36)) * (1.0 - smoothstep(0.55, 0.98, y)) * ray * part;
    // (pale green, near white where it is brightest at the hem; what little is left high up is violet)
    c = mix(mix(vec3(0.44, 0.84, 0.60), vec3(0.72, 0.96, 0.80), smoothstep(0.30, 0.95, a)), vec3(0.62, 0.42, 0.86), smoothstep(1.0, 3.6, u));
    // from above it is brighter the more edge-on it stands; from the side a fold that turns away from the eye goes out softly
    // before it ends, so no fold is ever cut off along a line
    vec3 q = normalize(vN), h = v - p * dot(v, p); float l = length(h), s = abs(dot(q, h)) / max(l, 0.001);
    a *= mix(0.20 / max(abs(dot(q, v)), 0.28), 1.15 * smoothstep(0.05, 0.85, s), smoothstep(0.22, 0.60, l)); a /= 1.0 + 0.9 * a;   // (never burnt out)
  }
  gl_FragColor = vec4(c * a * vK.w * dark * 0.95 * uA * (1.0 - 0.75 * uDim), 0.0);
}` });
    const mAur = many('aurora', ap, ai, bands, aur, 7);

    // ================= lights: a ship's, a crater's, a storm's; all only add =================
    const lamp = mat('lights', {
      uniforms: X, defines: Object.assign({ LAMP: 1 }, defs), side: THREE.DoubleSide, more: BLEND, vs: PLACE + `
uniform vec3 uSun; uniform float uPx; varying vec2 vQ; varying vec3 vC, vP; varying float vK;
float h1(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  ${FACE} vec3 o, f, n; float k, w = iB.x, d2 = iB.z, r = iB.y, on = 1.0, t = uTime, far = 0.0; vQ = position.xy; vK = iB.w;
  if (w > 5.5) {             // lightning: a cell of cloud that flickers now and then, on the night side, where there is cloud
    vec3 q = iA.xyz; n = vec3(uCl.x * q.x + uCl.y * q.z, q.y, uCl.x * q.z - uCl.y * q.x); float x = t / (3.1 + 2.3 * d2) + d2 * 31.0, c = fract(x) * (3.1 + 2.3 * d2), i = floor(x), g = h1(i * 1.37 + d2 * 77.0);
    float a = h1(i + d2 * 13.0) * 0.18 + 0.05, b = a + 0.10 + 0.12 * h1(i * 2.3 + d2), z = exp(-c * 16.0) + step(a, c) * exp(-(c - a) * 13.0) * 1.2 + step(b, c) * exp(-(c - b) * 9.0) * 0.8;
    on = step(g, 0.40) * z * smoothstep(0.34, 0.62, cloudy(textureLod(tSky, q, 3.0).b, q)) * (1.0 - smoothstep(-0.22, -0.04, dot(n, uSun))) * step(0.02, uLife);
    vec3 e = normalize(vec3(n.z, 0.0, -n.x)); vx = e; vy = cross(n, e); o = normalize(n + (vx * (h1(i * 5.1) - 0.5) + vy * (h1(i * 9.7) - 0.5)) * 0.02) * (1.0 + iC.w); r *= 0.8 + 1.8 * g;
  } else {
    place(o, f, n, k); n = normalize(o); float mu = dot(n, uSun), night = 1.0 - smoothstep(-0.12, 0.04, mu);
    if (w < 0.5) { float z = k / max(iB.y * shown(), 1e-6); on = night * shown() * min(z * 4.0, 1.0); r *= z; far = 46.0; o = n * (1.0 + iC.w * z) + f * iB.w * 0.01 * z; }
    else if (w > 4.5) { on = smoothstep(-0.445, -0.40, mu) * (0.16 + 0.84 * pow(max(dot(normalize(f + n * 0.4), normalize(uSun)), 0.0), 28.0)); }   // (a spark while it turns through the sun, else a faint point)
    else { on = night * shown(); if (w > 1.5 && w < 2.5) { on *= 0.30 + 0.85 * d2 * d2; far = 4.0; } }
    if (vK > 0.5 && vK < 1.5) on *= smoothstep(0.55, 0.75, sin(t * 2.1)) * 0.9;                                 // the wind farm's lamps, all together
    if (vK > 1.5 && vK < 2.5) on *= 0.62 + 0.30 * sin(t * 1.7 + d2 * 60.0) * sin(t * 0.73 + d2 * 20.0) + 0.55 * exp(-fract(t / (7.0 + 5.0 * d2) + d2) * 9.0);    // lava breathes, and bursts
    on *= 1.0 - 0.92 * under(n, iC.w); o += n * 0.0004;
  }
  vec4 c = projectionMatrix * viewMatrix * modelMatrix * vec4(o, 1.0); float px = projectionMatrix[1][1] * uPx / c.w * length(modelMatrix[0].xyz);
  // (a ship too small to be seen as one shows no lamp either, or it would be a stuck pixel on a black sea; the squid fleets
  // are a patch of pale light with a few points in it, and go before they are only points)
  if (far > 0.0) on *= smoothstep(3.0, 9.0, r * px * far / 6.0);
  if (w < 5.5) { float s = max(r, 1.6 / px); on *= mix(1.0, r / s, 0.55); r = s; o += normalize(toEye((modelMatrix * vec4(o, 1.0)).xyz)) * r * 0.5; }   // (never under a pixel or two: dimmer instead)
  if (w > 0.5 && w < 1.5 && vK > 0.5 && vK < 1.5) { float z = pow(uSmall, 0.55); o = n * (1.0 + iC.w * z); r *= z; }
  vC = iC.rgb * on; vP = o + (vx * vQ.x + vy * vQ.y) * r;
  gl_Position = on > 0.004 ? projectionMatrix * viewMatrix * modelMatrix * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`,
      fs: `
uniform samplerCube tSky; varying vec2 vQ; varying vec3 vC, vP; varying float vK;
void main() {
  float r2 = dot(vQ, vQ); if (r2 >= 1.0) discard; float r = sqrt(r2), a;
  if (vK > 3.5) { vec3 p = normalize(vP), q = cloudAt(p); float d = cloudy(textureCube(tSky, q).b, q), n = texture(tVol, q * 24.0).a; a = pow(1.0 - r, 2.0) * smoothstep(0.10, 0.75, d + (n - 0.5) * 0.7) * 0.62 + exp(-r2 * 60.0) * 0.30 * d; }
  else if (vK > 2.5) a = exp(-r2 * 30.0) * 0.9 + 0.10 * pow(1.0 - r, 3.0);
  else a = exp(-r2 * mix(70.0, 14.0, smoothstep(0.06, 0.30, fwidth(vQ.x)))) + 0.14 * pow(1.0 - r, 2.5);                   // (close to, a small lamp; far off, a soft point)
  vec3 c = vC * a; c += max(max(c.r, c.g) - 0.85, 0.0) * 0.6;
  gl_FragColor = vec4(c * uA * (1.0 - 0.6 * uDim), 0.0);
}` });
    const mLamp = many('lights', quadP, quadI, lights, lamp, 8);

    function update(S, t) {
      sky.update(S, t); X.uLife.value = S.world_life; small.visible = S.world_life > 0.004;
    }
    // from far off only the spacecraft; a page's ships are smaller to whoever leans in, as its planes are
    const all = things.length;
    function look() {
      const near = W.dist - 1; mSolid.geometry.instanceCount = near < 2.5 ? all : craft; mMarks.visible = near < 2.3; X.uSmall.value = W.xr ? 0.75 : Math.min(1, Math.max(0.085, Math.pow(Math.max(near, 0.02) / 1.7, 0.6))); X.uMany.value = PAGE ? 1 - 0.80 * W.K.prog(near, 0.05, 0.40) : 1; sky.look();
    }
    return { group, update, look, sky, small, parts: { mSolid, mMarks, mSmoke, mAur, mLamp } };
  };
  make.prep = prep; make.lanes = lanes; make.fleet = fleet; make.D = D; return make;
})();
