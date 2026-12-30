// The names of a network, one way for all of them: a small dark plate for each protein, organ or part that matters, its name and under it in a few words what it does, large enough for one eye (1.25 and .95 degrees in a
// headset), in two tidy columns left and right of the net or in two rows over and under it, never one on another, never under a board of ours, each with a fine line to its own ball and a thin ring round that.
// The view leans with it (NETSAY.lean, engine/e4_explore.js, bodyStep): sideways and up or down, till net and plates together stand in the middle of what the panel and the scale leave free.
// A file of helpers, not a set: the plates hang in the set trip, in the picture's own units (view units), all in one plane at the depth of what one looks at. A net asks for them anew in every frame of its update.
//   NETSAY.make(K, set)   once, in SETS.trip: its step, called each frame with (dt), before the nets' own updates
//   NETSAY.show(o)        o: key (what the plates say hangs on this alone: told anew when it changes), n (how many plates), all (how many places the net has: the first n are the named ones), at(i, out) (the place in view units, its
//                         ball's radius fourth), name(i), what(i) ('' : one line), col(i) (linear), a (0 to 1), lit(i) (0 to 1), big (how much larger than most: names alone may be), mode ('cols', 'rows'; none: rows in a headset, whose free view stands upright, columns on a page), lone (a net that must not lean the view), dt
//   NETSAY.from(obj)      a matrix: from obj's own frame into view units (obj.matrixWorld as it stands); .size what one of its units is long there
//   NETSAY.free(out)      half as wide and half as high as a net may be, view units
//   NETSAY.hit(ray)       the plate a ray meets (THREE.Ray, the world's): its number, or -1
//   NETSAY.step(dt, on)   the lean, followed softly; on: how much of a network there is (0 to 1)
const NETSAY = (() => {
  const MOST = 12, Z = { lean: [0, 0], want: [0, 0], box: [-1, -1, 1, 1], now: null, make: null }, P = new Float32Array(256), W = new Float32Array(MOST), SIDE = new Int8Array(MOST), X = new Float32Array(MOST), Y = new Float32Array(MOST), A = [0, 0, 0, 0], B = [0, 0, 0], ys = [], at = [];
  let set = null, say = null, U = null, inv = null, key = '', grow = 0, asked = 0, looked = 0, leans = 0, H = .16, n = 0, still = true, seatIs = 2.8, tidy = 0, WAYIS = 'cols', going = false;
  const _m = typeof THREE === 'undefined' ? null : new THREE.Matrix4(), _v = _m && new THREE.Vector3(), _d = _m && new THREE.Vector3(), PX = 84, clamp1 = (v, a, b) => (v < a ? a : v > b ? b : v);
  Z.make = (K, s) => {
    set = s; inv = new THREE.Matrix4(); U = NETKIT.uni(); U.uNet.value.set(1, 1, 1, 0); say = NETKIT.names(set, MOST, U, { cols: 4, order: 51, lines: 2 * MOST, two: true }); say.material.uniforms.uA = { value: 1 }; set.group.add(say); say.visible = false;
    return dt => { if (asked < 1) { if (say.visible) say.visible = false; grow = 0; if (n) { n = 0; key = ''; } } asked--; if (asked < 0) asked = 0; };
  };
  // what is free: the picture without our boards (sets/tags.js finds them), each cut away where it costs least; on a page in the picture's shares first, then in view units at the plates' depth
  function boxNow() {
    const xr = TRIP.view.xr, Q = Z.box, R = TAGS.now.RECT, D = seatIs; TAGS.look(true); let a = xr ? [-.36, -.50, .36, .46] : [-.98, -.96, .98, .96];
    for (let i = 0; i < 4 * TAGS.now.boards; i += 4) {
      const l = R[i], b = R[i + 1], r = R[i + 2], t = R[i + 3]; if (r <= a[0] || l >= a[2] || t <= a[1] || b >= a[3]) continue; const g = xr ? .012 : .015, cut = [[r + g, a[1], a[2], a[3]], [a[0], t + g, a[2], a[3]], [a[0], a[1], l - g, a[3]], [a[0], a[1], a[2], b - g]]; let best = null, most = 0; for (const c of cut) { const s = Math.max(0, c[2] - c[0]) * Math.max(0, c[3] - c[1]); if (s > most) { most = s; best = c; } } if (best) a = best;
    }
    if (xr) { for (let i = 0; i < 4; i++) Q[i] = a[i] * D; KX[0] = KX[1] = 0; KX[2] = KX[3] = 1 / D; return; }
    const p = (x, y) => _v.set(x, y, 0).applyMatrix4(set.group.matrixWorld).project(GL.camera), o = p(0, 0), ox = o.x, oy = o.y, q = p(1, 1), kx = q.x - ox || 1, ky = q.y - oy || 1; KX[0] = ox; KX[1] = oy; KX[2] = kx; KX[3] = ky; Q[0] = (a[0] - ox) / kx; Q[1] = (a[1] - oy) / ky; Q[2] = (a[2] - ox) / kx; Q[3] = (a[3] - oy) / ky;
  }
  // (how far left and right one may go between two heights: over the panel and the scale, which hang low, there is more room than beside them; view units)
  function reach(y0, y1) {
    const R = TAGS.now.RECT, xr = TRIP.view.xr, lo = KX[1] + KX[3] * y0, hi = KX[1] + KX[3] * y1, g = xr ? .012 : .015, mid = KX[0] + KX[2] * (Z.box[0] + Z.box[2]) / 2; let l = xr ? -.50 : -.98, r = -l;
    for (let i = 0; i < 4 * TAGS.now.boards; i += 4) { if (R[i + 3] <= lo || R[i + 1] >= hi) continue; if (R[i + 2] <= mid) l = Math.max(l, R[i + 2] + g); else if (R[i] >= mid) r = Math.min(r, R[i] - g); } FREE[0] = (l - KX[0]) / KX[2]; FREE[1] = (r - KX[0]) / KX[2]; return FREE;
  }
  Z.from = (obj, to) => { obj.updateWorldMatrix(true, false); set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); const m = (to || new THREE.Matrix4()).multiplyMatrices(inv, obj.matrixWorld); m.size = m.getMaxScaleOnAxis(); return m; };
  // (half as wide and half as high as a net may be, so that it and its plates find room in what is free)
  Z.free = out => { const t = performance.now(), Q = Z.box; if (t - looked > 300) { looked = t; seatIs = NETKIT.seat(); high(); boxNow(); } const rows = TRIP.view.xr; out[0] = Math.max(.2, rows ? (Q[2] - Q[0]) / 2 - .10 : (Q[2] - Q[0]) / 2 - PAD - 3.0 * H); out[1] = Math.max(.2, (Q[3] - Q[1]) / 2 - (rows ? PAD + 1.5 * H : .10)); return out; };
  // (what is free of the picture at the depth of what one looks at, view units: left, below, right, over)
  Z.room = () => { const t = performance.now(); if (t - looked > 300) { looked = t; seatIs = NETKIT.seat(); high(); boxNow(); } return Z.box; };
  const KX = [0, 0, 1, 1], FREE = [0, 0], HELD = Object.assign([0, 0, 0, 0], { key: '', lw: 9 }), PAD = .12, high = () => { H = TRIP.view.xr ? .176 : (GL.wide ? 40 : 31) * seatIs / (GL.camera.projectionMatrix.elements[5] * Math.max(200, innerHeight) / 2); };
  // (sorted places at least so far apart as their gaps say, moved as little as it takes, then as a whole into lo .. hi)
  function spread(L, get, put, gap, lo, hi) { let s = 0; ys.length = L.length; L.forEach((i, k) => { if (k) s += gap(L[k - 1], i); at[k] = s; ys[k] = get(i) - s; }); NETKIT.apart(ys, 0); const m = L.length - 1; if (m < 0) return; const a = ys[0], b = ys[m] + at[m]; let d = 0; if (b > hi) d = hi - b; if (a + d < lo) d = lo - a; L.forEach((i, k) => put(i, ys[k] + at[k] + d)); }
  Z.show = o => {
    if (!say || o.a <= .004) return; asked = 2; const xr = TRIP.view.xr, dt = Math.min(.1, o.dt || .016), t = performance.now(); seatIs = NETKIT.seat(); if (t - looked > 200 || o.key !== key) { looked = t; boxNow(); }
    high(); H *= o.big || 1; say.uName.x = H / clamp1(seatIs / 3.6, .35, 1.2);
    const all = Math.min(64, Math.max(o.all || o.n, o.n)), m = Math.min(MOST, o.n), D = seatIs, two = !(!xr && !GL.wide), Q = Z.box; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < all; i++) { A[3] = 0; o.at(i, A); const f = D / Math.max(.3, D - A[2]), j = 4 * i; P[j] = A[0] * f; P[j + 1] = A[1] * f; P[j + 2] = A[2]; P[j + 3] = A[3] * f; if (i >= m && (D - A[2] < .6 || Math.abs(P[j]) > 2.4 || Math.abs(P[j + 1]) > 2.4)) continue; x0 = Math.min(x0, P[j] - P[j + 3]); x1 = Math.max(x1, P[j] + P[j + 3]); y0 = Math.min(y0, P[j + 1] - P[j + 3]); y1 = Math.max(y1, P[j + 1] + P[j + 3]); }
    // (how far it reaches: at its widest while it breathes or pulls, taken back only slowly, so that the plates stand still beside it; without the view's own lean, and anew when its width changes)
    { const lw = TRIP.view.lw, h = .03 * dt, [lx, ly] = Z.lean; x0 -= lx; x1 -= lx; y0 -= ly; y1 -= ly; if (o.key !== HELD.key || Math.abs(lw - HELD.lw) > .002) { HELD.key = o.key; HELD.lw = lw; HELD[0] = x0; HELD[1] = y0; HELD[2] = x1; HELD[3] = y1; } x0 = HELD[0] = Math.min(x0, HELD[0] + h); y0 = HELD[1] = Math.min(y0, HELD[1] + h); x1 = HELD[2] = Math.max(x1, HELD[2] - h); y1 = HELD[3] = Math.max(y1, HELD[3] - h); x0 += lx; x1 += lx; y0 += ly; y1 += ly; }
    const is = o.key + (two ? '' : '.'), idx = Array.from({ length: m }, (_, i) => i), lay = is !== key ? (WAYIS = o.mode || way(x1 - x0, y1 - y0)) : WAYIS, rows = lay === 'rows', c = rows ? 1 : 0, mid = rows ? (y0 + y1) / 2 : (x0 + x1) / 2;
    // rows over and under it, or columns beside it: what sticks out of what is free the less (a plate is some three times as wide as high), and columns for a net much higher than wide, whose leaders would cross on their way to a row
    function way(w, h) { if (!two) return 'cols'; const bw = Q[2] - Q[0], bh = Q[3] - Q[1], wide = m => { let s = 0; for (let i = 0; i < m; i++) s = Math.max(s, (o.name(i).length + 2) * .23 * H, (((o.what && o.what(i)) || '').length + 2) * .165 * H); return s; }, one = Math.min(1.2, wide(m)), half = Math.ceil(m / 2), tiers = half * .85 * one > bw ? 2 : 1, up = x => Math.max(0, x), R = up(w - bw) + up(half * .85 * one / tiers - bw) + up(h + 2 * (PAD + tiers * 1.15 * H) - bh), f = reach((y0 + y1) / 2, y1), C = up(w + 2 * (PAD + one) - Math.max(bw, f[1] - f[0])) + up(half * 1.1 * H - bh); return R + .25 * up(h / Math.max(w, .1) - 1.5) <= C + (xr ? .1 : -.1) ? 'rows' : 'cols'; }
    // which side: each on its own, one near the middle goes over where the other side has two more. Settled when what they say changes, and again when the net has turned and stands
    const sides = () => { const T = [[], []]; for (const i of idx) T[+(P[4 * i + c] >= mid)].push(i); if (rows) { const long = L => L.reduce((s, i) => s + (o.what(i).length + 4 + 1.2 * o.name(i).length) , 0); for (let k = 0; k < MOST; k++) { const a = long(T[0]) > long(T[1]) + 26 ? 0 : long(T[1]) > long(T[0]) + 26 ? 1 : -1; if (a < 0) break; const q = T[a].reduce((x, y) => (Math.abs(P[4 * y + c] - mid) < Math.abs(P[4 * x + c] - mid) ? y : x)); T[a].splice(T[a].indexOf(q), 1); T[1 - a].push(q); } }
      else for (let k = 0; k < MOST; k++) { const a = T[0].length > T[1].length + 1 ? 0 : T[1].length > T[0].length + 1 ? 1 : -1; if (a < 0) break; const q = T[a].reduce((x, y) => (Math.abs(P[4 * y + c] - mid) < Math.abs(P[4 * x + c] - mid) ? y : x)); T[a].splice(T[a].indexOf(q), 1); T[1 - a].push(q); } const S = []; T.forEach((L, s) => L.forEach(i => { S[i] = s ? 1 : -1; })); return S; };
    let fresh = false; if (is !== key || n !== m) { fresh = true; key = is; n = m; tidy = t; const S = sides(); idx.forEach(i => { SIDE[i] = S[i]; }); grow = 0; tell(); }
    else if (t - tidy > 700) { tidy = t; const S = sides(); let off = 0; for (const i of idx) if (S[i] !== SIDE[i] && Math.abs(P[4 * i + c] - mid) > .12 * ((rows ? y1 - y0 : x1 - x0) || 1)) off++; if (off) { idx.forEach(i => { SIDE[i] = S[i]; }); fresh = true; grow = .3; tell(); } }
    function tell() { say.say(idx.map(i => [(o.name(i) || '') + (two && o.what && o.what(i) ? '\n' + o.what(i) : ''), B, 0, rows ? 2 : SIDE[i], 1])); idx.forEach(i => { W[i] = say.long[i] * 18.2857 / 4 * H; }); }
    // where they stand: the columns (rows) as near to the net as there is room, never past what is free
    const pad = PAD, gapY = H * (two ? 1.10 : .92), lo = idx.filter(i => SIDE[i] < 0), hi = idx.filter(i => SIDE[i] > 0), Tx = [], Ty = []; let by0, by1, ol = -9, or = -9;      // (ol, or: how much too far to the left and to the right it all reaches)
    if (!rows) {
      for (const L of [lo, hi]) { queue(L, 1, Y); spread(L, i => P[4 * i + 1], (i, v) => { Ty[i] = v; }, () => gapY, Q[1] + H / 2, Q[3] - H / 2); }
      // (a column stands in one line; only a name beside which one of our boards hangs comes in as far as it must)
      for (const i of lo) { const f = reach(Ty[i] - H / 2, Ty[i] + H / 2)[0] + W[i]; ol = Math.max(ol, f - x0 + pad); Tx[i] = Math.min(Math.max(x0 - pad, f), mid - .06); } for (const i of hi) { const f = reach(Ty[i] - H / 2, Ty[i] + H / 2)[1] - W[i]; or = Math.max(or, x1 + pad - f); Tx[i] = Math.max(Math.min(x1 + pad, f), mid + .06); }
      // (come so far in that it would lie on its own ball, it stands under that, the topmost over it)
      for (const [L, s] of [[lo, -1], [hi, 1]]) L.forEach((i, k) => { const a = s > 0 ? Tx[i] : Tx[i] - W[i], px = P[4 * i], py = P[4 * i + 1], r = P[4 * i + 3] + .02; if (px > a - r && px < a + W[i] + r && Math.abs(Ty[i] - py) < H / 2 + r) Ty[i] = py + (k === L.length - 1 && k ? 1 : -1) * (H / 2 + r + .02); });
      const tall = Math.max(lo.length, hi.length) * gapY, my = (y0 + y1) / 2; by0 = Math.min(y0, my - tall / 2); by1 = Math.max(y1, my + tall / 2);
    } else {
      // (too many for one row: every other one stands a row farther out)
      const wide = L => L.reduce((s, i) => s + W[i] + .09, 0), room = y => { const f = reach(y - H / 2, y + H / 2); return f[1] - f[0]; }, tl = wide(lo) > room(Math.max(y0 - pad - H / 2, Q[1] + .56 * H)) ? 2 : 1, th = wide(hi) > room(Math.min(y1 + pad + H / 2, Q[3] - .56 * H)) ? 2 : 1, yl = Math.max(y0 - pad - H / 2, Q[1] + (tl - .5) * 1.12 * H), yh = Math.min(y1 + pad + H / 2, Q[3] - (th - .5) * 1.12 * H);
      for (const [L, y, t, s] of [[lo, yl, tl, -1], [hi, yh, th, 1]]) { queue(L, 0, X); for (let k = 0; k < t; k++) { const M = L.filter((_, i) => i % t === k); M.forEach(i => { Ty[i] = y + s * k * 1.12 * H; }); if (!M.length) continue; const [l, r] = reach(y + s * k * 1.12 * H - H / 2, y + s * k * 1.12 * H + H / 2); spread(M, i => P[4 * i], (i, v) => { Tx[i] = v; }, (a, b) => (W[a] + W[b]) / 2 + .09, l + W[M[0]] / 2, r - W[M[M.length - 1]] / 2); } }
      by0 = lo.length ? y0 - pad - tl * 1.12 * H : y0; by1 = hi.length ? y1 + pad + th * 1.12 * H : y1;
    }
    // (their order is their balls'; two that move past each other, as in a muscle that pulls, keep theirs until one is well past)
    function queue(L, c, now) { L.sort((a, b) => (fresh ? P[4 * a + c] - P[4 * b + c] : now[a] - now[b])); if (!fresh) for (let go = 0; go < L.length; go++) for (let k = 1; k < L.length; k++) if (P[4 * L[k - 1] + c] > P[4 * L[k] + c] + .22) { const q = L[k]; L[k] = L[k - 1]; L[k - 1] = q; } }
    // (they stand still while the balls only tremble, and move all together: on the way too none slides over another)
    const soft = 1 - Math.exp(-dt / .12); let off = 0; for (const i of idx) { if (fresh) { X[i] = Tx[i]; Y[i] = Ty[i]; } off = Math.max(off, Math.hypot(Tx[i] - X[i], Ty[i] - Y[i])); } if (off > .05) going = true; else if (off < .004) going = false; if (going) for (const i of idx) { X[i] += (Tx[i] - X[i]) * soft; Y[i] += (Ty[i] - Y[i]) * soft; }
    grow = Math.min(1, grow + dt / .35); const g = grow * grow * (3 - 2 * grow), WHITE = [1, .97, .91];
    for (const i of idx) {
      const j = 4 * (say.base + i), s = SIDE[i], lit = o.lit ? o.lit(i) : 1, a = o.a * g * (.45 + .55 * lit), q = 4 * i, up = say.uName.x * clamp1((D - 0) / 3.6, .35, 1.2); say.at.iPos[j] = X[i]; say.at.iPos[j + 1] = Y[i]; say.at.iPos[j + 2] = 0; say.at.iPos[j + 3] = rows ? -.42 * up : -.20 * up; say.at.iAux[j + 1] = NETKIT.b8(o.a * g * (.62 + .38 * lit));
      const px = P[q], py = P[q + 1], pz = P[q + 2], r = Math.max(P[q + 3], .012), hh = (two && o.what && o.what(i) ? .47 : .29) * H, ex = rows ? clamp1(px, X[i] - .40 * W[i], X[i] + .40 * W[i]) : X[i], ey = rows ? Y[i] - s * hh : Y[i], dx = ex - px, dy = ey - py, d = Math.hypot(dx, dy) || 1, f1 = (D - pz) / D, k = Math.min(.9, 1.35 * r / d), col = o.col ? o.col(i).map(v => .45 + .55 * v) : WHITE;
      A[0] = px * f1 * (1 - k) + ex * k; A[1] = py * f1 * (1 - k) + ey * k; A[2] = pz * (1 - k); B[0] = ex; B[1] = ey; B[2] = 0; say.line(i, A, B, .0034, col, o.bare && o.bare(i) ? 0 : a); A[0] = px * f1; A[1] = py * f1; A[2] = pz; say.dot(MOST + i, A, 1.35 * r * f1, col, o.bare && o.bare(i) ? 0 : a, .0052 * f1); }
    for (let i = m; i < MOST; i++) { say.line(i, WHITE, WHITE, .001, WHITE, 0); say.dot(MOST + i, WHITE, .001, WHITE, 0); }
    say.visible = true; say.sent('iPos', 'iAux', 'iTo', 'iCol'); Z.now = { P, X, Y, W, SIDE, n: m, H, rows, box: Q, hull: [x0, y0, x1, y1] };
    if (!o.lone) { leans = 2; { const [l, r] = reach(y0, y1); ol = Math.max(ol, l + .06 - x0); or = Math.max(or, x1 - r + .06); } const fx = rows ? (Q[0] + Q[2]) / 2 - (x0 + x1) / 2 : (ol - or) / 2, fy = (Q[1] + Q[3]) / 2 - (by0 + by1) / 2; Z.want[0] = clamp1(Z.lean[0] + fx, -1.1, 1.1); Z.want[1] = clamp1(Z.lean[1] + fy, -.6, .95); }
  };
  // (it starts at once and comes to rest softly; what is off by next to nothing is left)
  Z.step = (dt, on) => { if (leans <= 0) Z.want[0] = Z.want[1] = 0; leans--; if (leans < 0) leans = 0; const k = 1 - Math.exp(-Math.min(dt, .1) / .30), u = on > .02 ? 1 : 0, x = u * Z.want[0] - Z.lean[0], y = u * Z.want[1] - Z.lean[1], d = Math.hypot(x, y); if (still && d < .06) return Z.lean; still = d < .003; Z.lean[0] += x * (still ? 1 : k); Z.lean[1] += y * (still ? 1 : k); return Z.lean; };
  Z.hit = ray => { if (!say || !say.visible || !n || !_m) return -1; _m.copy(set.group.matrixWorld).invert(); _v.copy(ray.origin).applyMatrix4(_m); _d.copy(ray.direction).transformDirection(_m); const t = -_v.z / (_d.z || -1); if (t <= 0) return -1; const x = _v.x + t * _d.x, y = _v.y + t * _d.y, r = Z.now && Z.now.rows; for (let i = 0; i < n; i++) { const a = r ? X[i] - W[i] / 2 : SIDE[i] > 0 ? X[i] : X[i] - W[i]; if (x > a - .02 && x < a + W[i] + .02 && Math.abs(y - Y[i]) < .52 * H) return i; } return -1; };
  return Z;
})();
