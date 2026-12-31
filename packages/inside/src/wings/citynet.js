// Vienna's underground and trams as a network, as pure functions of what data/net_city.bin holds (src/models/net_city.py): no three.js and no clock in here, so test-net.mjs reads it as the wing does (lines.js, which draws it).
//   CITYNET.open(J, T)   J: the table net.city, T: { xy, link, pts, who, far, state }, the others. Gives N:
//     N.n, .names, .main, .home     the stations: how many, their names, each one's main point; the one beside our hall
//     N.at(p, out)                  a point's place, metres east and north of the hall
//     N.links, .L(i)                how many courses are drawn; one: { a, b, kind: 0 a tram's, 1 to 5 the underground's lines in their order, 6 on foot, from, count: its corners in xy, half metres }
//     N.lines                       [{ name, colour, under, at: its stations, both: [{ way: courses, + 1, less than nothing: backwards; secs, every, takes }] }]
//     N.of[s]                       which lines stop at a station: their numbers;  N.change[s]: how many of them are the underground's
//     N.way(s)                      from a station to our hall by fewest changes, then fewest stops: { stops, changes, legs: [{ line, from, to, stops }], go: [[course, + or - 1, metres done before it], ...], long }
//     N.facts()                     what the card counts
//   CITYNET.PACE                    how many seconds of Vienna one of ours is
//   CITYNET.run(N, up)              the trains: { n, put(t, out) }: the place and the way of each at t seconds, eight numbers a train (x y z, how large 0 to 1, the way it goes x y z, its line's number); up(e, n): how high the ground lies there
const CITYNET = (() => {
  const PACE = 60, WALK = 6;
  function open(J, T) {
    const n = J.names.length, m = T.link.length / 5, N = { n, names: J.names, main: J.main, home: J.home, lines: J.lines, links: m, xy: T.xy, far: T.far, who: T.who, points: T.pts.length / 2, stop: J.stop, day: J.day };
    N.at = (p, o = [0, 0]) => { o[0] = T.pts[2 * p] / 2; o[1] = T.pts[2 * p + 1] / 2; return o; }; N.L = i => ({ a: T.link[5 * i], b: T.link[5 * i + 1], kind: T.link[5 * i + 2], from: T.link[5 * i + 3], count: T.link[5 * i + 4] });
    N.of = Array.from({ length: n }, () => []); N.lines.forEach((l, k) => l.at.forEach(s => N.of[s].push(k))); N.change = N.of.map(L => L.filter(k => N.lines[k].under).length);
    const long = i => { const { from, count } = N.L(i); let s = 0; for (let k = from + 1; k < from + count; k++) s += Math.hypot(T.xy[2 * k] - T.xy[2 * k - 2], T.xy[2 * k + 1] - T.xy[2 * k - 1]) / 2; return s; };
    // (on foot from one point of a station to another: by its main one)
    const foot = (p, q) => { const R = [], s = N.main[T.who[p]]; for (const [x, d] of [[p, -1], [q, 1]]) if (x !== s) for (let i = 0; i < m; i++) if (T.link[5 * i + 2] === WALK && T.link[5 * i] === s && T.link[5 * i + 1] === x) { R.push([i, d]); break; } return R; };
    N.way = s => {
      let i = J.start[s], at = -1, leg = null, long_ = 0; const W = { stops: 0, changes: 0, legs: [], go: [], long: 0 }, add = (c, d) => { W.go.push([c, d, long_]); long_ += long(c); };
      for (let k = 0; k < 400; k++) {
        const [st, line, by, next] = T.state.slice(4 * i, 4 * i + 4); if (next === i) break;
        if (!by) { W.changes++; leg = null; } else { const c = Math.abs(by) - 1, l = N.L(c), a = by > 0 ? l.a : l.b, b = by > 0 ? l.b : l.a; if (at >= 0 && at !== a) foot(at, a).forEach(f => add(...f)); add(c, Math.sign(by)); at = b; W.stops++; const to = T.state[4 * next]; if (!leg) W.legs.push(leg = { line, from: st, to, stops: 0 }); leg.to = to; leg.stops++; }
        i = next;
      }
      if (at >= 0 && at !== N.main[N.home]) foot(at, N.main[N.home]).forEach(f => add(...f)); W.long = long_; return W;
    };
    let F = null; N.facts = () => { if (F) return F; const by = [0, 0, 0], W = N.names.map((_, s) => N.way(s)); W.forEach(w => { by[Math.min(2, w.changes)]++; }); const pairs = new Set(); for (const l of N.lines) for (const b of l.both) for (const w of b.way) { const { a, b: c } = N.L(Math.abs(w) - 1), p = T.who[a], q = T.who[c]; if (p !== q) pairs.add(Math.min(p, q) + ' ' + Math.max(p, q)); }
      return (F = { stations: n, under: N.lines.filter(l => l.under).length, trams: N.lines.filter(l => !l.under).length, links: pairs.size, none: by[0], one: by[0] + by[1], more: by[2], changing: N.change.filter(c => c > 1).length, most: Math.max(...W.map(w => w.changes)), pace: PACE, home: N.names[N.home], year: +J.day.slice(0, 4) - (J.day.slice(4, 6) === '01' ? 1 : 0) }); };
    return N;
  }
  function run(N, up) {
    const R = [], STEP = 6; let n = 0;
    N.lines.forEach((l, k) => l.both.forEach((b, d) => {
      if (!b.every || !b.way.length) return; const P = [], all = b.secs.reduce((s, x) => s + x + N.stop, 0) - N.stop; let i = 0, t0 = 0, C = null;
      // (each course by its own length: it draws away, runs, and brakes; then it stands at the stop)
      const open = () => { const w = b.way[i], { from, count } = N.L(Math.abs(w) - 1); C = { at: [0], xy: [] }; for (let q = 0; q < count; q++) { const j = w > 0 ? from + q : from + count - 1 - q; C.xy.push([N.xy[2 * j] / 2, N.xy[2 * j + 1] / 2]); if (q) C.at.push(C.at[q - 1] + Math.hypot(C.xy[q][0] - C.xy[q - 1][0], C.xy[q][1] - C.xy[q - 1][1])); } }; open();
      for (let t = 0; t <= all + STEP; t += STEP) {
        while (i < b.way.length - 1 && t >= t0 + b.secs[i] + N.stop) { t0 += b.secs[i] + N.stop; i++; open(); }
        const x = Math.min(1, Math.max(0, (t - t0) / b.secs[i])), a = Math.min(.4, 12 / b.secs[i]), v = 1 / (1 - a), u = x < a ? v * x * x / (2 * a) : x > 1 - a ? 1 - v * (1 - x) * (1 - x) / (2 * a) : v * (x - a / 2), s = u * C.at[C.at.length - 1]; let q = 1; while (q < C.at.length - 1 && C.at[q] < s) q++;
        const f = C.at[q] > C.at[q - 1] ? Math.min(1, (s - C.at[q - 1]) / (C.at[q] - C.at[q - 1])) : 0, e = C.xy[q - 1][0] + (C.xy[q][0] - C.xy[q - 1][0]) * f, m = C.xy[q - 1][1] + (C.xy[q][1] - C.xy[q - 1][1]) * f; P.push(e, up(e, m), -m);
      }
      const many = Math.ceil(all / b.every); R.push({ line: k, P: Float32Array.from(P), last: P.length / 3 - 1, all, every: b.every, many, off: ((k * 7 + d * 3) % 11) / 11 * b.every }); n += many;
    }));
    return { n, all: R, put(t, o) {
      let j = 0; for (const r of R) for (let k = 0, s = (t * PACE + r.off) % r.every; k < r.many; k++, s += r.every, j += 8) {
        const on = s < r.all ? Math.min(1, s / 40, (r.all - s) / 40) : 0; o[j + 3] = on; o[j + 7] = r.line; if (!on) continue; const x = s / STEP, i = Math.min(r.last - 1, Math.floor(x)), f = x - i, P = r.P, a = 3 * i, b = a + 3; o[j] = P[a] + (P[b] - P[a]) * f; o[j + 1] = P[a + 1] + (P[b + 1] - P[a + 1]) * f; o[j + 2] = P[a + 2] + (P[b + 2] - P[a + 2]) * f;
        // (which way it goes: from a little behind to a little before it, so that it turns with the street and keeps its way while it stands)
        const p = 3 * Math.max(0, i - 5), q = 3 * Math.min(r.last, i + 6); let u = P[q] - P[p], v = P[q + 1] - P[p + 1], w = P[q + 2] - P[p + 2]; const l = Math.hypot(u, v, w) || 1; o[j + 4] = u / l; o[j + 5] = v / l; o[j + 6] = w / l;
      } return n; } };
  }
  return { open, run, PACE, WALK };
})();
if (typeof module !== 'undefined') module.exports = { CITYNET };
