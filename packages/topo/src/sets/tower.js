// The tower set of the topo story: the poster's patch (TOPO_DATA.patch: 110 real cells of a healthy liver slide, the
// alpha complex among them, its bars and snapshots, all topocyte's and gudhi's, read through TDATA) on a glass plate.
// Balls grow round the cells with the radius (tower_r, µm); an edge appears when the radius reaches its stored radius,
// a glass triangle likewise; the beads and balls take the colour of the piece they are in (pieces with one cell stay
// white-gold), and every loop's hole glows orange while it is alive. Then the tower of scales (tower_rise): the radius
// becomes height on the poster's log ruler (TDATA.height). Each piece is a thread rising from its first cell, thicker as
// it grows; where it joins another (TOPO_DATA.patch.joins) it bridges across its joining edge to that piece's thread, and
// the threads merge into one trunk that goes on to the top. Each loop is a chimney: its ring (loops[].ring) extruded from
// the height of its birth to its death and capped there, the poster's loop brightest. The radius plane rises with the
// radius and carries the complex at that radius; what lies above it is drawn faint. Beside the tower the barcode (one
// rod per bar, at the heights it spans, sorted) and the two Betti curves as lit ribbons on a glass wall (tower_bars),
// their counts looked up from the stored bars. Nothing here is computed but looked up: which simplices and bars are
// alive at a radius (their stored radii against it), which piece a cell is in at a radius (read off the stored joins,
// replayed in order: bookkeeping for the drawing; the joins are gudhi's), and where things go (stored positions and
// radii). Everything follows the params and t.
SETS.tower = function (K) {
  const { THREE, clamp, lerp, prog, smooth } = K;
  const set = K.newSet('tower');
  const T = TDATA, D = T.D, P = D.patch, LK = TLOOK(K, set), PI = Math.PI, UP = [0, 1, 0];
  const N = T.patch.n, SIDE = P.side;
  const PW = 1.5, KU = PW / SIDE;           // the patch's width in units, and units per µm
  const TH = 1.6;                            // the tower's height: the ruler's top (60 µm)
  const LIFT = 0.006;                        // the complex over the plate or the plane
  const GHOST = 0.2;                         // what stands above the radius plane
  const TICKS = [2, 5, 10, 20, 50];
  const RULER = [-1.0, 0];                   // the ruler's post (x, z): beside the plate's left edge (never near your eyes in
                                             // the headset's stand view, whichever way the story turns it)
  // the barcode's board to the right of the tower: its first rod's foot, its turn about y (degrees), the rods' pitch,
  // the loops' lanes' pitch and the gap between the two
  const BOARD = { x: 1.14, z: -0.1, yaw: 16, p: 0.0085, lane: 0.034, gap: 0.12 };

  // ---------------------------------------------------------------- the patch, in units (the poster's y up is -z)
  const X = new Float32Array(N), Z = new Float32Array(N);
  for (let i = 0; i < N; i++) { X[i] = (T.patch.x[i] - SIDE / 2) * KU; Z[i] = -(T.patch.y[i] - SIDE / 2) * KU; }
  const at = (x, y) => [(x - SIDE / 2) * KU, -(y - SIDE / 2) * KU];
  // the complex: edges [i, j, r] and triangles [i, j, k, r], as stored
  const NE = P.edges.length / 3, EI = new Uint16Array(NE), EJ = new Uint16Array(NE), ER = new Float64Array(NE), EU = new Float32Array(NE);
  for (let e = 0; e < NE; e++) { EI[e] = P.edges[3 * e]; EJ[e] = P.edges[3 * e + 1]; ER[e] = P.edges[3 * e + 2]; EU[e] = T.u(ER[e]); }
  const NT = P.tris.length / 4, TI = new Uint16Array(NT), TJ = new Uint16Array(NT), TK = new Uint16Array(NT), TRR = new Float64Array(NT);
  for (let k = 0; k < NT; k++) { TI[k] = P.tris[4 * k]; TJ[k] = P.tris[4 * k + 1]; TK[k] = P.tris[4 * k + 2]; TRR[k] = P.tris[4 * k + 3]; }
  // the joins, in the filtration's order: the piece that started at cell v joins the one that started at w across a-b
  const J = P.joins.slice().sort((p, q) => p[4] - q[4]), NJ = J.length;
  const JV = new Uint16Array(NJ), JW = new Uint16Array(NJ), JA = new Uint16Array(NJ), JB = new Uint16Array(NJ), JR = new Float64Array(NJ);
  J.forEach((j, k) => { JV[k] = j[0]; JW[k] = j[1]; JA[k] = j[2]; JB[k] = j[3]; JR[k] = j[4]; });
  const joinEdge = new Set(J.map(j => Math.min(j[2], j[3]) * 1000 + Math.max(j[2], j[3])));
  const EJOIN = new Uint8Array(NE);
  for (let e = 0; e < NE; e++) EJOIN[e] = joinEdge.has(Math.min(EI[e], EJ[e]) * 1000 + Math.max(EI[e], EJ[e])) ? 1 : 0;

  // each piece's thread: the segments between the joinings that change its size, and the radius it dies at
  // (bookkeeping of the stored joins for the drawing: sizes are counts of cells)
  // (radii in doubles, as stored: they are compared with the radius on show, and a snapshot's radius is a stored one)
  const death = new Float64Array(N).fill(Infinity), grows = new Uint8Array(N), size = new Int32Array(N).fill(1), from = new Float64Array(N);
  const SEG = [];   // [rep, r0, r1, size]
  const BRIDGE = new Int32Array(NJ);   // the dying piece's size at its join
  for (let k = 0; k < NJ; k++) {
    const v = JV[k], w = JW[k], r = JR[k];
    SEG.push(v, from[v], r, size[v]); BRIDGE[k] = size[v]; death[v] = r;
    SEG.push(w, from[w], r, size[w]);
    size[w] += size[v]; from[w] = r; grows[w] = 1;
  }
  let TRUNK = 0;
  for (let i = 0; i < N; i++) if (death[i] === Infinity) TRUNK = i;
  SEG.push(TRUNK, from[TRUNK], Infinity, size[TRUNK]);
  const NS = SEG.length / 4;
  // colours of the pieces that ever hold more than one cell: the longer a piece lives, the earlier its colour (the last
  // piece amber, as the pieces' colour everywhere); a piece of one cell stays white-gold
  const PAL = ['#ffb43b', '#b98cff', '#5fe0a0', '#ff7ac8', '#ffe066', '#8fa8ff', '#c8f060', '#ffa98a', '#e6d2a6'].map(K.rgb);
  const COL = Array.from({ length: N }, () => LK.BEAD);
  Array.from({ length: N }, (_, i) => i).filter(i => grows[i]).sort((a, b) => death[b] - death[a]).forEach((i, k) => { COL[i] = PAL[k % PAL.length]; });

  // the loops (longest-lived first, as stored): born when an edge appears, filled when a triangle does; their rings
  const LOOPS = P.loops.map((L, k) => {
    const ring = L.ring || [], vs = [...new Set(ring.flat())];
    const h = at(L.hole[0], L.hole[1]);
    const rad = vs.length ? vs.reduce((s, v) => s + Math.hypot(X[v] - h[0], Z[v] - h[1]), 0) / vs.length : 0.03;
    return { k, b: L.b, d: L.d, ub: T.u(L.b), main: k === 0, ring, vs, hx: h[0], hz: h[1], rad };
  });
  const NL = LOOPS.length, MAIN = LOOPS[0];

  // the barcode on its board: the pieces' rods side by side, the longest-lived first (the last piece, which never joins,
  // at the left), so the rods alive at any height are the first ones and their tops make a staircase that is the count
  // of pieces; the loops' rods packed into lanes (each to the first lane free at its birth, as they are sorted by
  // birth: as many lanes as loops ever alive at once), so the busy lanes at a height are the count of loops. Drawing,
  // not science: the rods are the stored bars; the counts are looked up below
  const Br = [Math.cos(BOARD.yaw * PI / 180), 0, -Math.sin(BOARD.yaw * PI / 180)], Bn = [-Br[2], 0, Br[0]];   // along, out
  const BARS = [];
  for (let i = 0; i < N; i++) BARS.push({ dim: 0, i, b: 0, d: death[i], sx: X[i], sz: Z[i] });
  BARS.sort((p, q) => q.d - p.d || p.i - q.i);
  BARS.forEach((B, k) => { B.s = k * BOARD.p; });
  const NB0 = BARS.length, S1 = (NB0 - 1) * BOARD.p + BOARD.gap, laneEnd = [];
  LOOPS.slice().sort((p, q) => p.b - q.b || p.d - q.d).forEach(L => {
    let l = laneEnd.findIndex(e => e <= L.b);
    if (l < 0) { l = laneEnd.length; laneEnd.push(0); }
    laneEnd[l] = L.d;
    BARS.push({ dim: 1, i: L.k, b: L.b, d: L.d, main: L.main, sx: L.hx, sz: L.hz, s: S1 + l * BOARD.lane, lane: l });
  });
  const NB = BARS.length, LANES = laneEnd.length, SEND = S1 + (LANES - 1) * BOARD.lane;
  // a point on the board: s along it from the first rod, d out of it (towards you), height y
  const onBoard = (s, d, y, out) => { out[0] = BOARD.x + Br[0] * s + Bn[0] * d; out[1] = y; out[2] = BOARD.z + Br[2] * s + Bn[2] * d; return out; };
  BARS.forEach((B, k) => { B.k = k; const o = onBoard(B.s, 0.03, 0, [0, 0, 0]); B.x = o[0]; B.z = o[2]; });

  // the Betti curves as step envelopes [u, y, ...] on the ruler, counted from the stored bars at every radius where a
  // count changes (TDATA: pieces alive = deaths still to come + the one that lives on; loops alive = bars alive)
  const pieces = r => T.deaths(P.h0, r) + 1, loopsAt = r => T.betti(P.h1, r);
  function stepEnv(events, count) {
    const rs = [...new Set(events.filter(r => r > T.rOf(0) && r < T.rOf(1)))].sort((a, b) => a - b);
    const env = [];
    let y = count(T.rOf(0));
    env.push(0, y);
    for (const r of rs) { const u = T.u(r), y1 = count(r); if (y1 === y) continue; env.push(u, y, u, y1); y = y1; }
    env.push(1, y);
    let top = 0;
    for (let i = 1; i < env.length; i += 2) top = Math.max(top, env[i]);
    for (let i = 1; i < env.length; i += 2) env[i] /= top;
    return { env, top };
  }
  const B0 = stepEnv(P.h0, pieces), B1 = stepEnv(P.h1, loopsAt);
  const B0ENV = new Float32Array(B0.env), B1ENV = new Float32Array(B1.env);

  // the H&E look of the 110 cells (tower_he): each cell's type from the healthy tile it was cut from (the stored cell
  // at the same place; y flipped, as stored), drawn as the slide set draws it
  const KIND = new Uint8Array(N).fill(LK.CELL.PLAIN), ANG = new Float32Array(N);
  {
    const tl = T.tile, [px, py, ps] = D.tile.patch, rng = K.rng(41);
    for (let i = 0; i < N; i++) {
      const tx = px + T.patch.x[i], ty = py + ps - T.patch.y[i];
      let best = 1.5, bk = -1;
      for (let j = 0; j < tl.n; j++) { const d = Math.abs(tl.x[j] - tx) + Math.abs(tl.y[j] - ty); if (d < best) { best = d; bk = j; } }
      if (bk >= 0) KIND[i] = LK.kindOf(tl.types[tl.type[bk]]);
      ANG[i] = rng() * PI * 2;
    }
  }
  const HE_R = [10, 9, 8, 4.5, 6, 4, 3.8, 7, 2], STAIN = [PW + 0.06, 0.003, PW + 0.06];   // a cell's long half-axis by kind, µm (drawing)
  const BEAD_R = 2.1;                             // a bead's core, µm

  // ---------------------------------------------------------------- the pools
  const plate = LK.slides(1), stain = LK.boxes(1), tubes = LK.tubes(3200), rings = LK.rings(16), halos = LK.halos(260);
  const sheet = LK.sheet(2400), ribbons = LK.ribbons(2, Math.max(B0.env.length, B1.env.length) / 2 + 2), cells = LK.cells(240), discs = LK.discs(120);
  set.group.add(plate.mesh, stain.mesh, tubes.mesh, rings.mesh, halos.mesh, sheet.mesh, ribbons.mesh, cells.mesh, discs.mesh);

  // the plate: a glass slide's clear part under the patch, its frosted label towards you (tinted as the healthy slides)
  const PL = 0.12, CLEAR = PW + 2 * PL, PSX = CLEAR / (1 - plate.dims.label), PTH = 0.045;
  // (turned a quarter about y, so its label end, -x, points to +z; moved so the clear part is centred on the patch)
  const PLATE_Q = LK.quat([0, 0, 0, 1], UP, PI / 2), PLATE_P = [0, -PTH / 2, PSX * plate.dims.label / 2];
  const PLATE_S = [PSX, PTH / plate.dims.thick, CLEAR / plate.dims.wid], PLATE_T = LK.mix(LK.HEALTHY, LK.GREY, 0.55);
  const LABEL_Z = CLEAR / 2 + PSX * plate.dims.label / 2;   // the label's middle

  // ---------------------------------------------------------------- what the frame shows now
  const now = { r: 1.5, u: 0, rise: 0, yp: 0, bars: 0, lit: 0, n0: N, n1: 0 };
  const par = new Int16Array(N), rep = new Int16Array(N), cnt = new Int16Array(N);
  // which piece each cell is in at radius r: the stored joins up to r replayed in order
  function replay(r) {
    par.fill(-1);
    for (let k = 0; k < NJ && JR[k] <= r; k++) par[JV[k]] = JW[k];
    cnt.fill(0);
    for (let i = 0; i < N; i++) { let c = i; while (par[c] >= 0) c = par[c]; rep[i] = c; cnt[c]++; }
  }
  const hOf = r => TH * T.height(r);   // the height of a radius (times tower_rise)
  // the board's share: it comes once the tower stands (in explore the two are eased together)
  const barsOf = S => clamp(S.tower_bars, 0, 1) * prog(clamp(S.tower_rise, 0, 1), 0.7, 1);
  const _a = [0, 0, 0], _b = [0, 0, 0], _c = [0, 0, 0], _d = [0, 0, 0], _col = [0, 0, 0], _col2 = [0, 0, 0];
  const WHITE = LK.WHITE, LOOPLIT = LK.mix(LK.LOOP, [1, 0.9, 0.7], 0.25);
  const thick = s => 0.0032 * Math.pow(s, 0.45);
  // a vertical piece of the tower from y0 to y1 at (x, z), bright below the plane and faint above it
  function column(x, z, y0, y1, r, col, a) {
    if (y1 - y0 < 1e-5 || a <= 0.003) return;
    const yp = now.yp;
    if (y0 < yp) vtube(x, z, y0, Math.min(y1, yp), r, col, a);
    if (y1 > yp) vtube(x, z, Math.max(y0, yp), y1, r * 0.8, col, a * GHOST);
  }
  // a glass wall of a chimney between two ring cells (the loop's q-th ring edge), split at the plane likewise
  function wall(L, q, y0, y1, col, a) {
    if (y1 - y0 < 1e-5) return;
    const yp = now.yp, i = L.ring[q][0], j = L.ring[q][1], xi = X[i], zi = Z[i], xj = X[j], zj = Z[j], nx = L.wn[2 * q], nz = L.wn[2 * q + 1];
    for (let s = 0; s < 2; s++) {
      const lo = s ? Math.max(y0, yp) : y0, hi = s ? y1 : Math.min(y1, yp), al = s ? a * GHOST : a;
      if (hi - lo < 1e-5) continue;
      tri(xi, lo, zi, xj, lo, zj, xj, hi, zj, nx, 0, nz, col, al, 0); tri(xi, lo, zi, xj, hi, zj, xi, hi, zi, nx, 0, nz, col, al, 0);
    }
  }
  // a ring of a loop's edges at height y (tubes), or its cap: a fan of glass from the hole's middle
  function ringAt(L, y, rad, col, a) {
    for (let q = 0, n = L.ring.length; q < n; q++) htube(L.rm, 16 * q, y, rad, col, a);
  }
  function fan(L, y, col, a, edge) {
    const R = L.ring, hx = L.hx, hz = L.hz;
    for (let q = 0, n = R.length; q < n; q++) {
      const i = R[q][0], j = R[q][1];
      if (L.fs[q]) tri(hx, y, hz, X[i], y, Z[i], X[j], y, Z[j], 0, L.fs[q], 0, col, a, edge);
    }
  }
  // the bridge of join k at height y: a curve from the dying piece's thread across the middle of its joining edge to
  // the living piece's thread
  // the living piece's thread (its five pieces kept from the start, BM)
  function bridge(k, y, col, a) {
    for (let s = 0; s < 5; s++) htube(BM, 16 * (5 * k + s), y, 1, col, a);
  }

  // ---------------------------------------------------------------- the tower's tubes and glass, written straight in
  // (Quest 3, November 2026: rebuilding the tower every frame, about 1,400 tubes and 1,200 glass triangles through the pools' add with a
  // quaternion and a normal each, cost the Quest about 1.3 ms of script a frame in chapter 4. Every tube here is upright
  // or level, and a level one never turns: its matrix is kept from the start (in doubles, the same numbers add makes)
  // and only its height and thickness are set; a wall's or a fan's normal likewise. The same instances in the same order)
  const TMA = tubes.mesh.instanceMatrix.array, TDA = tubes.attrs.aDash.array;
  const SGA = sheet.mesh.geometry.attributes, SPA = SGA.position.array, SNA = SGA.normal.array, SCA = SGA.aCol.array, SAA = SGA.aA.array, SEA = SGA.aEdge.array;
  // an upright tube from y0 to y1 at (x, z)
  function vtube(x, z, y0, y1, r, col, a) {
    if (!(y1 - y0 >= 1e-6) || r <= 0 || a <= 0.004) return;
    const i = tubes.slot(col, a);
    if (i < 0) return;
    const o = 16 * i;
    TMA[o] = r; TMA[o + 1] = 0; TMA[o + 2] = 0; TMA[o + 3] = 0; TMA[o + 4] = 0; TMA[o + 5] = y1 - y0; TMA[o + 6] = 0; TMA[o + 7] = 0;
    TMA[o + 8] = 0; TMA[o + 9] = 0; TMA[o + 10] = r; TMA[o + 11] = 0; TMA[o + 12] = x; TMA[o + 13] = (y0 + y1) / 2; TMA[o + 14] = z; TMA[o + 15] = 1;
    TDA[i] = 0;
  }
  // a level tube's matrix at height 0 (radius r, or 1 to be scaled), into M at o; -1 in M[o + 15] when it has no length
  const _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _hp = new THREE.Vector3(), _hs = new THREE.Vector3(), _hd = new THREE.Vector3(), _hy = new THREE.Vector3(0, 1, 0);
  function hmat(ax, az, bx, bz, r, M, o) {
    _hd.set(bx - ax, 0, bz - az);
    const len = _hd.length();
    if (len < 1e-6) { M[o + 15] = -1; return; }
    _hq.setFromUnitVectors(_hy, _hd.multiplyScalar(1 / len));
    _hm.compose(_hp.set((ax + bx) / 2, 0, (az + bz) / 2), _hq, _hs.set(r, len, r));
    for (let k = 0; k < 16; k++) M[o + k] = _hm.elements[k];
  }
  // a kept level tube at height y, its radius times s (1 for one kept at its radius)
  function htube(M, o, y, s, col, a) {
    if (M[o + 15] < 0 || s <= 0 || a <= 0.004) return;
    const i = tubes.slot(col, a);
    if (i < 0) return;
    const d = 16 * i;
    TMA[d] = M[o] * s; TMA[d + 1] = M[o + 1] * s; TMA[d + 2] = M[o + 2] * s; TMA[d + 3] = 0;
    TMA[d + 4] = M[o + 4]; TMA[d + 5] = M[o + 5]; TMA[d + 6] = M[o + 6]; TMA[d + 7] = 0;
    TMA[d + 8] = M[o + 8] * s; TMA[d + 9] = M[o + 9] * s; TMA[d + 10] = M[o + 10] * s; TMA[d + 11] = 0;
    TMA[d + 12] = M[o + 12]; TMA[d + 13] = y; TMA[d + 14] = M[o + 14]; TMA[d + 15] = 1;
    TDA[i] = 0;
  }
  // a glass triangle with its normal given
  function tri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, col, a, e) {
    if (sheet.n >= sheet.max || a <= 0.004) return;
    const i = sheet.n++, o = 9 * i;
    SPA[o] = ax; SPA[o + 1] = ay; SPA[o + 2] = az; SPA[o + 3] = bx; SPA[o + 4] = by; SPA[o + 5] = bz; SPA[o + 6] = cx; SPA[o + 7] = cy; SPA[o + 8] = cz;
    for (let j = 0; j < 9; j += 3) {
      SNA[o + j] = nx; SNA[o + j + 1] = ny; SNA[o + j + 2] = nz;
      SCA[o + j] = col[0]; SCA[o + j + 1] = col[1]; SCA[o + j + 2] = col[2];
    }
    SAA[3 * i] = SAA[3 * i + 1] = SAA[3 * i + 2] = a; SEA[3 * i] = SEA[3 * i + 1] = SEA[3 * i + 2] = e;
  }
  // kept: the complex's edges (radius 1), each loop's ring (radius 1), its walls' normals and its fan's facing (+1 up,
  // -1 down, 0 none: no area), the bridges' pieces (at their radius), and every stored height on the ruler (times rise)
  const EM = new Float64Array(16 * NE);
  for (let e = 0; e < NE; e++) hmat(X[EI[e]], Z[EI[e]], X[EJ[e]], Z[EJ[e]], 1, EM, 16 * e);
  for (const L of LOOPS) {
    const n = L.ring.length;
    L.rm = new Float64Array(16 * n); L.wn = new Float64Array(2 * n); L.fs = new Int8Array(n);
    L.ring.forEach(([i, j], q) => {
      hmat(X[i], Z[i], X[j], Z[j], 1, L.rm, 16 * q);
      const dx = X[j] - X[i], dz = Z[j] - Z[i], l = Math.hypot(dx, dz) || 1;
      L.wn[2 * q] = -dz / l; L.wn[2 * q + 1] = dx / l;
      const g = (X[i] - L.hx) * (Z[j] - L.hz) - (Z[i] - L.hz) * (X[j] - L.hx);   // (the fan's normal's y, as add finds it, is -g)
      L.fs[q] = Math.abs(g) < 1e-12 ? 0 : g > 0 ? -1 : 1;
    });
    L.h0 = hOf(L.b); L.h1 = hOf(L.d);
  }
  const BM = new Float64Array(16 * 5 * NJ), JH = new Float64Array(NJ);
  for (let k = 0; k < NJ; k++) {
    const v = JV[k], w = JW[k], n = BRIDGE[k], rad = n > 1 ? thick(n) * 0.8 : 0.002, mx = (X[JA[k]] + X[JB[k]]) / 2, mz = (Z[JA[k]] + Z[JB[k]]) / 2;
    const cx = 2 * mx - (X[v] + X[w]) / 2, cz = 2 * mz - (Z[v] + Z[w]) / 2, S = 5;
    let ax = X[v], az = Z[v];
    for (let s = 1; s <= S; s++) {
      const t = s / S, q = 1 - t;
      const bx = q * q * X[v] + 2 * q * t * cx + t * t * X[w], bz = q * q * Z[v] + 2 * q * t * cz + t * t * Z[w];
      // (each piece a little longer, so the joints close)
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ex = rad * 0.8 / l;
      if (s < S) hmat(ax, az, bx + dx * ex, bz + dz * ex, rad, BM, 16 * (5 * k + s - 1)); else hmat(ax, az, bx, bz, rad, BM, 16 * (5 * k + s - 1));
      ax = bx; az = bz;
    }
    JH[k] = hOf(JR[k]);
  }
  const SH = new Float64Array(2 * NS), STH = new Float64Array(NS);
  for (let s = 0; s < NS; s++) {
    SH[2 * s] = hOf(SEG[4 * s + 1]); SH[2 * s + 1] = SEG[4 * s + 2] === Infinity ? TH + 0.08 : hOf(SEG[4 * s + 2]);
    STH[s] = SEG[4 * s + 3] > 1 ? thick(SEG[4 * s + 3]) : 0.0019;
  }
  for (const B of BARS) { B.h0 = hOf(B.b); B.h1 = B.d === Infinity ? TH + 0.08 : hOf(B.d); }
  const TICKH = TICKS.map(hOf);
  // the last frame's inputs: a frame whose inputs are the same leaves the pools as they are (the tower stands
  // still for seconds at a time, at its fullest at the end of chapter 4)
  // (safe only while update is the one writer of the pools: anything else that writes them must reset last.r to NaN)
  const last = { r: NaN, rise: NaN, bars: NaN, he: NaN, lit: NaN };

  function update(S, t) {
    LK.depth();
    const r = Math.max(0.5, +S.tower_r || 1.5), u = T.u(r), rise = clamp(S.tower_rise, 0, 1), bars = barsOf(S);
    const he = clamp(S.tower_he, 0, 1), lit = Math.round(S.tower_lit) || 0;
    if (r === last.r && rise === last.rise && bars === last.bars && he === last.he && lit === last.lit) return;
    last.r = r; last.rise = rise; last.bars = bars; last.he = he; last.lit = lit;
    // while the board is up the tower and its plane step back (the rods flying out and the curves are the news there)
    const calm = 1 - 0.45 * prog(bars, 0.15, 0.6);
    const pA = lit === 2 ? 0.3 : 1, lA = lit === 1 ? 0.3 : 1;   // pieces or loops lit
    const yp = rise * hOf(r);
    now.r = r; now.u = u; now.rise = rise; now.yp = yp; now.bars = bars; now.lit = lit; now.n0 = pieces(r); now.n1 = loopsAt(r);
    replay(r);
    tubes.begin(); rings.begin(); halos.begin(); sheet.begin(); ribbons.begin(); cells.begin(); discs.begin(); stain.begin();
    // the plate: its frosted label is the brightest thing at the tower's foot, so it fades back as the tower rises
    plate.begin(); plate.add(PLATE_P, PLATE_Q, PLATE_S, PLATE_T, 1 - 0.5 * prog(rise, 0.1, 0.8), 0); plate.end();

    // ---- the cells on the plate: in H&E (their types), turning into beads tinted by their piece
    const ball = 1 - he, cy = LIFT * 0.5;
    if (he > 0.003) {
      cells.bead(ball); cells.beadCol(LK.BEAD);
      _a[0] = 0; _a[1] = 0.0015; _a[2] = 0;
      stain.add(_a, STAIN, LK.EOSINPALE, 0.55 * he);
      for (let i = 0; i < N; i++) {
        _a[0] = X[i]; _a[1] = cy; _a[2] = Z[i];
        cells.add(_a, lerp(BEAD_R / 0.385, HE_R[KIND[i]], he) * KU, KIND[i], LK.CELLCOL[KIND[i]][0], 1, ANG[i], UP);
      }
    } else {
      cells.bead(0);
      for (let i = 0; i < N; i++) {
        const many = cnt[rep[i]] > 1, c = many ? COL[rep[i]] : LK.BEAD;
        _a[0] = X[i]; _a[1] = cy; _a[2] = Z[i];
        cells.add(_a, BEAD_R * KU, LK.CELL.BEAD, c, rise > 0.003 ? 1 - 0.35 * rise : 1, ANG[i], UP);
      }
    }

    // ---- the complex at radius r, on the plate or on the radius plane above it
    const y = yp + LIFT, cA = (1 - he) * calm;
    if (cA > 0.003) {
      // the radius plane, once it lifts off the plate: faint glass in a thin frame
      const pa = prog(rise, 0, 0.15);
      if (pa > 0.003) {
        const h = PW / 2 + 0.04;
        _a[0] = -h; _a[1] = yp; _a[2] = -h; _b[0] = h; _b[1] = yp; _b[2] = -h; _c[0] = h; _c[1] = yp; _c[2] = h; _d[0] = -h; _d[1] = yp; _d[2] = h;
        sheet.add(_a, _b, _c, LK.CYAN, 0.32 * pa, 0); sheet.add(_a, _c, _d, LK.CYAN, 0.32 * pa, 0);
        tubes.add(_a, _b, 0.004, LK.CYAN, 0.8 * pa, 0); tubes.add(_b, _c, 0.004, LK.CYAN, 0.8 * pa, 0);
        tubes.add(_c, _d, 0.004, LK.CYAN, 0.8 * pa, 0); tubes.add(_d, _a, 0.004, LK.CYAN, 0.8 * pa, 0);
        // the cells on it in their piece's colour, brighter where a piece's thread crosses it
        for (let i = 0; i < N; i++) {
          const c = cnt[rep[i]] > 1 ? COL[rep[i]] : LK.BEAD, th = rep[i] === i;
          _a[0] = X[i]; _a[1] = y; _a[2] = Z[i];
          cells.add(_a, BEAD_R * KU * (th ? 0.95 : 0.7), LK.CELL.BEAD, c, pa * pA * (th ? 1 : 0.6), ANG[i], UP);
        }
      }
      // loops alive: their holes glow (a glass fan, a halo), their rings orange
      for (const L of LOOPS) {
        if (!(L.b <= r && r < L.d)) continue;
        const age = clamp((u - L.ub) / 0.03, 0, 1), fill = 1 - prog(r, L.d - 0.25 * (L.d - L.b), L.d);
        const a = cA * lA * (L.main ? 1 : 0.55) * (0.35 + 0.65 * fill);
        fan(L, y + 0.001, LK.LOOP, a * 0.7, 0);
        ringAt(L, y + 0.0005, L.main ? 0.0042 : 0.0034, LK.LOOP, a);
        _a[0] = L.hx; _a[1] = y + 0.004; _a[2] = L.hz;
        halos.add(_a, L.rad * 1.2, LK.LOOP, a * 0.35);
        if (age < 1) halos.add(_a, L.rad * (1.2 + 2.5 * age), WHITE, cA * lA * (1 - age) * 0.8);   // (just born)
      }
      // triangles and edges alive at r
      for (let k = 0; k < NT; k++) {
        if (TRR[k] > r) continue;
        _a[0] = X[TI[k]]; _a[1] = y; _a[2] = Z[TI[k]]; _b[0] = X[TJ[k]]; _b[1] = y; _b[2] = Z[TJ[k]]; _c[0] = X[TK[k]]; _c[1] = y; _c[2] = Z[TK[k]];
        sheet.add(_a, _b, _c, LK.CYAN, cA * 0.85, 0.15);
      }
      for (let e = 0; e < NE; e++) {
        if (ER[e] > r) continue;
        const fl = 1 - clamp((u - EU[e]) / 0.035, 0, 1);   // (an edge glows as it appears; a joining edge in amber)
        const c = EJOIN[e] && fl > 0 ? LK.mix(LK.EDGE, LK.PIECE, fl * pA, _col) : fl > 0 ? LK.mix(LK.EDGE, WHITE, fl, _col) : LK.EDGE;
        htube(EM, 16 * e, y + 0.001, 0.0026 * (1 + 0.6 * fl), c, cA * (0.85 + 0.15 * fl));
      }
      // the balls: glass discs of radius r round every cell, tinted by their piece
      // (once the balls reach far past the patch they say no more: they calm down, and on the plane they stay faint)
      // (on the risen tower, past the poster's third snapshot, they go: the plane is then over your head in a headset,
      // and 110 discs as wide as the patch, two passes each with their own depth, were most of the Quest's fill in
      // chapter 4 (its graphics 96 to 98% busy from the radius reaching 60 µm on, 40 to 53 frames a second late at
      // the worst); faint glass there, about 1% inside and 5% at the rims, so the look hardly changes)
      const R = r * KU, dA = cA * (1 - 0.65 * prog(u, 0.72, 1)) * (1 - 0.55 * rise) * (1 - rise * prog(u, 0.8, 0.92)), tint = 0.7 * (1 - 0.6 * prog(u, 0.7, 0.9)) * pA;
      if (dA > 0.004) for (let i = 0; i < N; i++) {
        const c = cnt[rep[i]] > 1 ? LK.mix(LK.CYAN, COL[rep[i]], tint, _col) : LK.CYAN;
        _a[0] = X[i]; _a[1] = y + 0.002; _a[2] = Z[i];
        discs.addUnit(_a, UP, c, dA, 1);
      }
      discs.radius.value = R;
    }

    // ---- the tower of scales
    const tw0 = prog(rise, 0.02, 0.3), tw = tw0 * calm;
    if (tw0 > 0.003) {
      // the threads: one per piece from its first cell, thicker as it grows, coloured as its piece
      for (let s = 0; s < NS; s++) {
        const i = SEG[4 * s], n = SEG[4 * s + 3], y0 = rise * SH[2 * s], y1 = rise * SH[2 * s + 1];
        column(X[i], Z[i], y0, y1, STH[s], n > 1 ? COL[i] : LK.BEAD, tw * pA * (n > 1 ? 1 : 0.4));
      }
      // the bridges: across each joining edge to the piece it joins, at the height of the joining
      for (let k = 0; k < NJ; k++) {
        const yb = rise * JH[k], n = BRIDGE[k], c = n > 1 ? COL[JV[k]] : LK.BEAD;
        bridge(k, yb, c, tw * pA * (n > 1 ? 1 : 0.5) * (yb <= now.yp + 1e-4 ? 1 : GHOST));
        if (yb <= now.yp + 1e-4 && n > 1) { _a[0] = X[JW[k]]; _a[1] = yb; _a[2] = Z[JW[k]]; halos.add(_a, 0.04 + 0.008 * Math.sqrt(n), c, 0.35 * tw * pA); }
      }
      // the top of the trunk
      _a[0] = X[TRUNK]; _a[1] = rise * (TH + 0.08); _a[2] = Z[TRUNK];
      halos.add(_a, 0.14, LK.PIECE, 0.45 * tw * pA * (now.yp >= rise * TH - 1e-3 ? 1 : 0.4));
      // the chimneys: every loop's ring from its birth to its death, capped where it fills
      for (const L of LOOPS) {
        const y0 = rise * L.h0, y1 = rise * L.h1, a = tw * lA * (L.main ? 1 : 0.5);
        if (y1 - y0 < 1e-4 && !L.main) continue;
        // (the poster's loop with its edges and rings lit; the short-lived ones as walls and a cap only)
        for (let q = 0, n = L.ring.length; q < n; q++) wall(L, q, y0, y1, LOOPLIT, a * (L.main ? 0.38 : 0.7));
        const capA = a * (y1 <= now.yp ? 1 : GHOST);
        if (L.main) {
          for (const v of L.vs) column(X[v], Z[v], y0, y1, 0.0034, LK.mix(LK.LOOP, WHITE, 0.3, _col2), a);
          ringAt(L, y0, 0.0042, LOOPLIT, a * (y0 <= now.yp ? 1 : GHOST));
          ringAt(L, y1, 0.0055, LK.mix(LK.LOOP, WHITE, 0.45, _col2), capA);
        }
        fan(L, y1, LOOPLIT, capA * (L.main ? 1 : 0.55), L.main ? 0 : 0.4);
        // (the poster's loop glows softly inside, all the way up, brighter where the plane cuts it; kept faint, so the
        // threads behind it still read)
        if (L.main) for (let q = 0; q <= 6; q++) {
          _a[0] = L.hx; _a[1] = lerp(y0, y1, q / 6); _a[2] = L.hz;
          const cut = Math.abs(_a[1] - now.yp) < (y1 - y0) / 6 ? 1.8 : 1;
          halos.add(_a, L.rad * 1.15, LOOPLIT, 0.1 * a * cut * (_a[1] <= now.yp + 1e-4 ? 1 : 0.35));
        }
      }
      // the ruler: a post beside the plate, a mark at 2, 5, 10, 20 and 50 µm, a cyan ring where the plane is and a dashed
      // line from it to the plane's edge
      const ra = tw0;
      _a[0] = RULER[0]; _a[2] = RULER[1];
      vtube(RULER[0], RULER[1], 0, rise * TH, 0.0045, LK.INK, 0.8 * ra);
      for (let k = 0; k < TICKH.length; k++) { _a[1] = rise * TICKH[k]; rings.add(_a, UP, 0.022, 0.0035, LK.INK, 0.85 * ra, 0); }
      _a[1] = now.yp; rings.add(_a, UP, 0.034, 0.005, LK.CYAN, ra, 0);
      _b[0] = -PW / 2 - 0.04; _b[1] = now.yp; _b[2] = RULER[1];
      tubes.add(_a, _b, 0.003, LK.CYAN, 0.6 * ra, 14);
    }

    // ---- the barcode and the Betti curves: the threads and chimneys lift out of the tower as rods and fly to the board
    if (bars > 0.003) {
      for (const B of BARS) {
        const f = smooth((bars - 0.04 - 0.34 * B.k / NB) / 0.2);
        if (f <= 0.003) continue;
        const y0 = rise * B.h0, y1 = rise * B.h1, alive = B.b <= r && r < B.d, hop = 0.1 * Math.sin(PI * f);
        const dimA = B.dim ? lA : pA, c = B.dim ? LK.LOOP : LK.PIECE;
        const x = lerp(B.sx, B.x, f), z = lerp(B.sz, B.z, f);
        const col = B.dim ? c : LK.mix(cnt[rep[B.i]] > 1 || B.d === Infinity ? COL[B.i] : LK.BEAD, c, f, _col);
        vtube(x, z, y0 + hop, Math.max(y1, y0 + 0.004) + hop, B.main || B.d === Infinity ? 0.0058 : 0.0034, alive ? LK.mix(col, WHITE, 0.3, _col) : col, prog(f, 0, 0.15) * dimA * (alive ? 1 : 0.5));
      }
      // the glass board behind them, and the two curves on it, drawing upwards: the count of pieces at a height is the
      // width of the rods' staircase there (a rod's pitch per piece), the count of loops the busy lanes (a lane's pitch)
      const wa = prog(bars, 0.3, 0.6), wh = rise * TH + 0.12;
      if (wa > 0.003) {
        onBoard(-0.07, -0.02, 0, _a); onBoard(SEND + 0.07, -0.02, 0, _b); onBoard(SEND + 0.07, -0.02, wh, _c); onBoard(-0.07, -0.02, wh, _d);
        sheet.add(_a, _b, _c, LK.CYAN, 0.22 * wa, 0); sheet.add(_a, _c, _d, LK.CYAN, 0.22 * wa, 0);
        tubes.add(_a, _b, 0.004, LK.CYAN, 0.6 * wa, 0); tubes.add(_b, _c, 0.004, LK.CYAN, 0.6 * wa, 0);
        tubes.add(_c, _d, 0.004, LK.CYAN, 0.6 * wa, 0); tubes.add(_d, _a, 0.004, LK.CYAN, 0.6 * wa, 0);
        const ca = prog(bars, 0.5, 0.7);
        RIB0.to = RIB1.to = prog(bars, 0.55, 1) * 1.001;
        RU[1] = rise * TH;
        for (let q = 0; q < 2; q++) {
          const s0 = q ? S1 - BOARD.lane / 2 : -BOARD.p / 2, w = q ? B1.top * BOARD.lane : B0.top * BOARD.p, o = RO[q], Y = RY[q];
          onBoard(s0, -0.005, 0, o); Y[0] = Br[0] * w; Y[2] = Br[2] * w;
          ribbons.add(q ? B1ENV : B0ENV, o, RU, Y, 0.008, q ? LK.LOOP : LK.PIECE, ca * (q ? lA : pA), q ? RIB1 : RIB0);
          // the plane's line across, and where it meets the curve (the count at this radius)
          const n = q ? now.n1 : now.n0;
          onBoard(s0, 0.03, now.yp, _a); onBoard(s0 + (q ? LANES * BOARD.lane : NB0 * BOARD.p), 0.03, now.yp, _b);
          tubes.add(_a, _b, 0.0022, LK.CYAN, 0.75 * ca, 0);
          onBoard(s0 + w * n / (q ? B1.top : B0.top), 0.03, now.yp, _a);
          halos.add(_a, 0.07, q ? LK.LOOP : LK.PIECE, ca);
        }
      }
    }
    tubes.end(); rings.end(); halos.end(); sheet.end(); ribbons.end(); cells.end(); discs.end(); stain.end();
  }
  const RIB0 = { glow: 0.8, fill: 0.9, to: 1 }, RIB1 = { glow: 0.8, fill: 0.9, to: 1 };
  const RO = [[0, 0, 0], [0, 0, 0]], RY = [[0, 0, 0], [0, 0, 0]], RU = [0, 1, 0];
  const top0 = () => onBoard(NB0 * BOARD.p * 0.18, 0.03, now.rise * hOf(BARS[Math.round(NB0 * 0.18)].d) + 0.05, [0, 0, 0]);

  // ---------------------------------------------------------------- anchors, labels, views
  const fmtR = r => (r < 10 ? r.toFixed(2) : r.toFixed(1));
  const plural = (n, one, many) => `${n === 1 ? 'one' : n} ${n === 1 ? one : many}`;
  const big = r => (r < MAIN.b ? 'the big loop not yet closed' : r >= MAIN.d ? 'the big one has filled' : T.u(r) - MAIN.ub < 0.05 ? 'the big one just born' : 'the big one still open');
  // the four snapshots, as the poster shows them: its radii and its counts (stored)
  const SNAP = P.snaps.map((r, k) => {
    const [n0, n1] = P.betti[k], head = n0 === 1 ? 'One piece' : `${n0} pieces`;
    const rest = n1 ? ` · ${plural(n1, 'loop', 'loops')}: ${big(r)}` : k === 0 || r < MAIN.b ? ' · no loops yet' : ` · no loops: ${big(r)}`;
    return { r, u: T.u(r), text: [head, rest], tag: `${fmtR(r)} µm` };
  });
  const near = (S, k) => { const d = Math.abs(T.u(Math.max(0.5, +S.tower_r || 1.5)) - SNAP[k].u); return 1 - prog(d, 0.012, 0.03); };
  const flat = S => (1 - prog(S.tower_rise, 0.05, 0.3)) * (1 - clamp(S.tower_he, 0, 1));
  const anchors = {
    plate: [0, 0, 0], label: [0, 0.01, LABEL_Z], top: () => [0, now.rise * TH, 0],
    tag: [-PW / 2 + 0.02, 0.04, -PW / 2 - 0.04],
    cell: () => [X[MAIN.vs[0]], now.yp + 0.02, Z[MAIN.vs[0]]],
    hole: () => [MAIN.hx, now.yp + 0.03, MAIN.hz],
    plane: () => [RULER[0], now.yp + 0.03, RULER[1]],
    trunk: () => [X[TRUNK], now.rise * (TH + 0.08) + 0.04, Z[TRUNK]],
    chimney: () => [MAIN.hx + MAIN.rad, now.rise * (hOf(MAIN.b) + hOf(MAIN.d)) / 2, MAIN.hz],
    // (the loops' tag starts over the pieces' low end, left of the lanes, so it ends on the board, not past it)
    bars: top0, bars1: () => onBoard(S1 - 0.6, 0.03, now.rise * hOf(MAIN.d) + 0.08, [0, 0, 0]),
    board: () => onBoard(SEND / 2, 0, now.rise * TH * 0.5, [0, 0, 0]),
  };
  TICKS.forEach((m, k) => { anchors['tick' + k] = () => [RULER[0] + 0.03, now.rise * hOf(m), RULER[1]]; });
  const labels = [
    ...SNAP.map((s, k) => ({ text: s.text, at: 'tag', cls: '', alpha: S => near(S, k) * flat(S) })),
    { text: () => ['The big loop', ' · round an empty space'], at: 'hole', cls: 'amb',
      alpha: S => { const r = +S.tower_r || 1.5; return (MAIN.b <= r && r < MAIN.d ? 1 : 0) * flat(S) * (Math.round(S.tower_lit) === 1 ? 0 : 1) * prog(T.u(r) - MAIN.ub, 0.03, 0.06); } },
    { text: () => [`${fmtR(now.r)} µm`, ` · ${plural(now.n0, 'piece', 'pieces')} · ${plural(now.n1, 'loop', 'loops')}`], at: 'plane', cls: 'cyn',
      alpha: S => prog(S.tower_rise, 0.5, 0.9) },
    ...TICKS.map((m, k) => ({ text: [`${m} µm`, ''], at: 'tick' + k, cls: '',
      alpha: S => prog(S.tower_rise, 0.6, 1) * (1 - barsOf(S)) * prog(Math.abs(T.u(Math.max(0.5, +S.tower_r || 1.5)) - T.u(m)), 0.045, 0.08) })),
    { text: ['The trunk', ' · one piece left'], at: 'trunk', cls: 'amb',
      alpha: S => prog(S.tower_rise, 0.8, 1) * (1 - prog(barsOf(S), 0, 0.3)) * prog(+S.tower_r || 0, 17, 20) * (Math.round(S.tower_lit) === 2 ? 0 : 1) },
    { text: ['The big loop', ' · a chimney from birth to filling'], at: 'chimney', cls: 'amb',
      alpha: S => prog(S.tower_rise, 0.8, 1) * (1 - prog(barsOf(S), 0, 0.3)) * prog(+S.tower_r || 0, 13, 15) * (Math.round(S.tower_lit) === 1 ? 0 : 1) },
    { text: ['Pieces', ` · ${N}`], at: 'bars', cls: 'amb', alpha: S => prog(barsOf(S), 0.45, 0.65) * (Math.round(S.tower_lit) === 2 ? 0 : 1) },
    { text: ['Loops', ` · ${NL}`], at: 'bars1', cls: 'amb', alpha: S => prog(barsOf(S), 0.6, 0.8) * (Math.round(S.tower_lit) === 1 ? 0 : 1) },
  ];
  const cam = {
    default: [18, 20, 4.9, 0, 0.78, 0],            // the tower whole, the plate at its foot (from a little above: the plate
                                                   // stays a floor, not a wall in front of the threads)
    plate: [8, 52, 3.4, 0, 0, 0.05],               // a close look at the plate: the balls growing (chapter 3)
    snap: [0, 64, 3.0, 0, 0, 0.02],                // from above, as the poster's snapshots
    tower: [26, 17, 5.0, 0, 0.85, 0],              // the tower rising (chapter 4)
    up: [205, -58, 2.6, 0.05, 0.95, 0],            // from under the plate, up through the tower (screens)
    bars: [6, 16, 6.0, 1.0, 0.82, -0.15],          // the tower and the board of rods and curves
    stand: [16, 0, 1.17, 0, 1.06, 0],              // the headset: about 1.55 m tall in front of you (see the manifest)
  };

  const controls = [
    { key: 'view', label: 'View', options: [['balls', 'Balls'], ['tower', 'Tower'], ['bars', 'Barcode']] },
    { key: 'r', label: 'Radius', options: SNAP.map(s => [String(s.r), s.tag]).concat([['60', '60 µm']]) },
    { key: 'lit', label: 'Lit', options: [['both', 'Both'], ['pieces', 'Pieces'], ['loops', 'Loops']] },
  ];
  function explore(c) {
    const v = c.view || 'tower', r = parseFloat(c.r);
    return {
      tower_he: 0, tower_rise: v === 'balls' ? 0 : 1, tower_bars: v === 'bars' ? 1 : 0,
      tower_r: r > 0 ? clamp(r, 1.5, 60) : v === 'balls' ? SNAP[1].r : 60, tower_lit: c.lit === 'pieces' ? 1 : c.lit === 'loops' ? 2 : 0,
    };
  }

  // ---------------------------------------------------------------- picking and what explore reads
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  const near2 = (ray, x, y, z, rr, Mw, best) => {
    _v.set(x, y, z).applyMatrix4(Mw);
    const d = _w.copy(_v).sub(ray.origin).dot(ray.direction);
    return d > 0 && d < best && ray.distanceSqToPoint(_v) < rr * rr ? d : -1;
  };
  // what a ray (a THREE.Raycaster in world coordinates) points at: a cell (on the plate or on the plane), a loop (its
  // hole on the plane, or its chimney), or a rod of the barcode
  function pick(rc) {
    const ray = rc.ray;
    set.group.updateMatrixWorld();
    const Mw = set.group.matrixWorld, s0 = Mw.getMaxScaleOnAxis();
    let hit = null, bt = Infinity, d;
    for (let i = 0; i < N; i++) for (const y of now.rise > 0.05 ? [0, now.yp] : [0]) {
      if ((d = near2(ray, X[i], y, Z[i], 0.035 * s0, Mw, bt)) >= 0) { bt = d; hit = { kind: 'cell', i, piece: rep[i] }; }
    }
    for (const L of LOOPS) {
      const y0 = now.rise * hOf(L.b), y1 = now.rise * hOf(L.d), alive = L.b <= now.r && now.r < L.d;
      const ys = now.rise > 0.05 ? [y0, (y0 + y1) / 2, y1] : alive ? [now.yp] : [];
      for (const y of ys) if ((d = near2(ray, L.hx, y, L.hz, Math.max(0.03, L.rad * 0.8) * s0, Mw, bt)) >= 0) { bt = d; hit = { kind: 'loop', k: L.k }; }
    }
    if (now.bars > 0.5) for (const B of BARS) {
      const y0 = now.rise * hOf(B.b), y1 = B.d === Infinity ? now.rise * TH : now.rise * hOf(B.d);
      for (let q = 0; q <= 4; q++) if ((d = near2(ray, B.x, lerp(y0, y1, q / 4), B.z, 0.025 * s0, Mw, bt)) >= 0) { bt = d; hit = { kind: 'bar', dim: B.dim, i: B.i }; }
    }
    return hit;
  }
  const API = {
    range: [T.rOf(0), T.rOf(1)], ticks: TICKS, snaps: SNAP.map((s, k) => ({ r: s.r, pieces: P.betti[k][0], loops: P.betti[k][1] })),
    counts: r => ({ pieces: pieces(r), loops: loopsAt(r) }),
    // the most pieces and loops alive at once on the ruler, the barcode's lanes, the cells, the loops
    most: { pieces: B0.top, loops: B1.top }, lanes: LANES, cells: N, loops: NL, main: { b: MAIN.b, d: MAIN.d, edges: MAIN.ring.length },
    // the cell's piece at radius r (the cell its piece started from) and how many cells it holds
    piece(i, r) { replay(r); const p = rep[i], n = cnt[p]; replay(now.r); return { start: p, cells: n }; },
    loop: k => { const L = LOOPS[k]; return L ? { k, b: L.b, d: L.d, main: L.main, edges: L.ring.length } : null; },
    bar: (dim, i) => (dim ? API.loop(i) : { i, b: 0, d: death[i] }),
    pick,
  };
  return Object.assign(set, {
    params: { tower_a: 1, tower_r: 1.5, tower_rise: 0, tower_bars: 0, tower_he: 0, tower_lit: 0 },
    update, anchors, labels, cam, controls, explore,
    // params the engine should ease on the poster's log ruler (TDATA.u in, TDATA.rOf out), in the story and in explore
    log: ['tower_r'],
    api: () => API,
  });
};
