// The hand: how the view goes along the ways of sets/tree.js, whatever moves it (wheel, pinch, stick, button, a ride): one speed for all of them, limited and eased, so that it feels like one calm movement.
// Pure, as the tree is (it is given the seconds that passed), so test-tree.mjs moves it as a person would. A file of helpers, not a set.
//   H = handOf(TREE, { gate, wide })     gate(rail, lw, now): the narrowest the view may go on a rail just now (a wing that is not there yet), it being at now, or Infinity: not a step;  wide(now): the widest, on the way out
//   H.go(end, lw)      a ride there; H.jump(end, lw) there at once (behind the dark)
//   H.nudge(d, m)      by hand: so many tenfolds further in (below 0: out); m: [x, y], view units from the middle of the picture to what is pointed at, which then stands still as far as the rail lets it
//   H.push(v)          a stick held this frame, -1 to 1;   H.aim(end)  by hand from here on along another rail;   H.touch()  stop
//   H.turn(x, y)       degrees by hand, H.pan(x, y) view units by hand, each as far as the place lets it
//   H.step(dt)         one frame; H.pose: where the view then stands, H.base: the same without the hand's turning and panning
//   H.rail, H.end, H.goal (the lw it is going to), H.riding, H.v (lengths a second), H.held (it waits at a gate: that gate's lw, else null), H.gone (0 to 1: how much of a ride is behind one)
const SPEEDS = { calm: .2, normal: .4, quick: .7 };     // (tenfolds a second, in and out alike. A ride goes up to three quarters faster where the width stands still, as one goes across or a base turns, and half as fast again where it is a long one: H.step)
function handOf(TREE, o = {}) {
  const { min, max, abs, hypot, pow, exp, sqrt, sign, sin, cos } = Math, D = Math.PI / 180, cl = (v, a, b) => (v < a ? a : v > b ? b : v), sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const N = TREE.N, base = TREE.pose(), P = TREE.pose(), last = TREE.pose(), rate = new Float64Array(4), vel = new Float64Array(8), drift = new Float64Array(8), dv = new Float64Array(8);
  const user = { az: 0, el: 0, x: 0, y: 0, azT: 0, elT: 0, xT: 0, yT: 0 };
  const LIVE = 5, BACK = 3.2, PANMAX = .6, LONG = 4.2;   // (how briskly a move by hand comes to rest, a second; how fast what is left of the last way's speed dies away; how far off the rail one may pan, view units)
  let W = null, s = 0, v = 0, goal = 0, live = false, stop = false, m = null, pushed = 0, first = true, next = null, far = 0, long = 0;   // (next: a way being worked out, a little a frame: { it, r, lw, aim })
  const _g = TREE.pose(), _a = TREE.pose(), _q = TREE.pose(), S = () => SPEEDS[H.speed] || SPEEDS.normal;
  const H = { base, pose: P, user, speed: 'normal', riding: false, held: null, v: 0, moved: 0, twist: 0,
    get rail() { return W.rail(s); }, get end() { return (next ? next.r : W.to).id; }, get goal() { return next && !next.aim ? next.lw : W.at(goal, _q)[3]; }, get lw() { return base[3]; }, get way() { return W; }, get s() { return s; }, get left() { return next ? 1 : abs(goal - s); }, get gone() { return next || !far ? 0 : cl(1 - abs(goal - s) / far, 0, 1); }, get live() { return live; } };
  // a new way: what is left of the old speed goes on beside it and dies away, so nothing ever starts or stops at once
  const UNIT = [2.3, 2.3, 2.3, 1, 60, 60, 90, 90];
  function take(way, to) {
    const s0 = way.start, g = sign(to - s0) || 1, d = new Float64Array(8); way.at(cl(s0 + .02, 0, way.len), _g); way.at(cl(s0 - .02, 0, way.len), _a); const w = pow(10, _a[3]), l = cl(s0 + .02, 0, way.len) - cl(s0 - .02, 0, way.len) || 1;
    let dot = 0, dd = 0; for (let i = 0; i < 8; i++) { d[i] = g * (_g[i] - _a[i]) / (i < 3 ? w : 1) / l; dot += vel[i] * d[i] / UNIT[i] / UNIT[i]; dd += d[i] * d[i] / UNIT[i] / UNIT[i]; }
    // (as much of the speed as already goes the new way is kept)
    const v1 = cl(dot / (dd || 1), 0, S()); for (let i = 0; i < 8; i++) dv[i] = vel[i] - d[i] * v1; way.at(s0, _a); for (let i = 0; i < 8; i++) drift[i] = (base[i] - _a[i]) / (i < 3 ? pow(10, _a[3]) : 1); v = g * v1; W = way; s = s0; goal = to;
  }
  const inRoom = (lw, r) => cl(lw, r.bottom, TREE.TOP);
  // (from where the view is, what is left of an old way's speed included: a new way begins in the picture on show)
  // (working a way out takes a headset a tenth of a second and more: where there is a clock, o.clock(), true while there is time this frame, it is done beside the picture, and the view goes on as it was till then;
  // then from the place on it that is nearest)
  function begin(r, lw, aim) { next = { it: TREE.walk(base, W.rail(s), r, lw), r, lw, aim }; if (!o.clock) work(); }
  function work() {
    let q; do q = next.it.next(); while (!q.done && (!o.clock || o.clock())); if (!q.done) return; const way = q.value, { aim, lw, r } = next, l = live; next = null; if (way.to === W.to && way.whole && W.whole) { if (!aim) goal = way.goalOf(lw); return; }   // (the way one stands on already: only its goal is new)
    if (way.whole) way.start = way.where(base[3]); else if (o.clock) { let a = 1e9; for (let x = 0; x <= .8; x += .01) { const d = TREE.apart(way.at(x, _g), base); if (d < a - 1e-9) { a = d; way.start = x; } } }
    take(way, way.goalOf(aim ? max(W.at(goal, _g)[3], r.bottom) : lw)); live = l;
  }
  H.go = (end, lw) => { const r = TREE.rail(end); lw = inRoom(lw, r); live = stop = false; m = null; H.riding = true; far = 0; next = null; if (W.whole && W.to === r) { goal = W.where(lw); return; } begin(r, lw, false); };
  H.jump = (end, lw) => { next = null; const r = TREE.rail(end); W = TREE.line(r); s = goal = W.where(inRoom(lw, r)); v = 0; vel.fill(0); drift.fill(0); dv.fill(0); for (const k in user) user[k] = 0; H.riding = live = stop = false; m = null; first = true; W.at(s, base); H.step(0); };
  // cut short while the view still stands on the way it came by (a touch, the wheel, a stick on a ride to another organ): that way is the hand's again, so that what is said of where one is belongs to what one sees, and going on
  // by hand goes on in there. Not in the air between two bodies, where one is on neither way
  function own() {
    const r = W.rail(s); if (next || W.to === r || W.from !== r) return; W.at(s, _a); const L = TREE.line(r), x = L.where(_a[3]); if (TREE.apart(L.at(x, _g), _a) > .02) return;
    const w = pow(10, _g[3]), to = W.at(goal, _q)[3]; W.rate(s, rate); const a = sign(rate[0]); L.rate(x, rate); v *= a * sign(rate[0]) || 1; W = L; s = x; goal = L.where(inRoom(to, r)); for (let i = 0; i < 8; i++) drift[i] += (_a[i] - _g[i]) / (i < 3 ? w : 1);
  }
  // along which way (narrower: 1, wider: -1) the length runs from s on
  const down = x => { W.rate(x, rate); return rate[0] <= 0 ? 1 : -1; };
  const ahead = () => 1.5 * S();
  H.nudge = (d, at) => {
    if (!d) return; if (next && !next.aim) next = null; if (!live) { goal = s; own(); goal = s; live = true; stop = false; H.riding = false; }
    const g = d * down(s); if (sign(goal - s) !== sign(g)) goal = s; const a = max(ahead(), .12); goal = cl(cl(goal + g, s - a, s + a), 0, W.len); m = d > 0 && at ? at : null;
  };
  H.push = x => { if (!x) return; if (next && !next.aim) next = null; if (!live) own(); const g = sign(x) * down(s); live = true; stop = false; H.riding = false; m = null; pushed = abs(x); goal = cl(s + g * ahead(), 0, W.len); };
  // (the stick let go: on for as long as it takes to stop softly)
  // (evenly slower, 5 times the speed a second, and softly at the very end: how far that goes, and how fast it may still be with so much left)
  let hard = 1; const brake = () => { hard = 5 * max(S(), abs(v)); return sign(v) * (v * v / (2 * hard) + hard / 800); }, slowing = left => (left < hard / 400 ? 20 * left : sqrt(2 * hard * (left - hard / 800)));
  H.let = () => { if (live) goal = cl(s + 1.5 * brake(), 0, W.len); };
  H.touch = () => { if (stop || (abs(v) < 1e-4 && !H.riding && !live)) return; H.riding = live = false; m = null; stop = true; next = null; goal = s; own(); goal = cl(s + brake(), 0, W.len); };
  H.aim = end => { const r = TREE.rail(end); if (next ? next.r === r : W.to === r) return false; const was = W; next = null; if (W.to !== r) begin(r, max(W.at(goal, _g)[3], r.bottom), true); return !!next || W !== was; };

  // ---- the hand's own turning and panning
  // how far one may turn at lw: [round, down, up] (degrees). The whole Earth and a whole figure as one likes; less and less on the way in, and what the way file says there (look: [round, down, up])
  const room = [0, 0, 0];
  H.room = (lw = base[3], r = H.rail) => {
    const k = r.W && r.W.look || DEEP, n = sm(-lw, .55, 1.3), g = sm(lw, 5.6, 6.4), city = sm(lw, .15, .9) * (1 - g);
    let az = 180 + (k[0] - 180) * n, dn = 26 + (k[1] - 26) * n, up = 6 + (k[2] - 6) * n; az += (30 - az) * city; dn += (10 - dn) * city; up += (12 - up) * city; room[0] = az + (180 - az) * g; room[1] = dn + (50 - dn) * g; room[2] = up + (70 - up) * g; return room;
  };
  const DEEP = [32, 20, 20], wrap = x => x - 360 * Math.round(x / 360), soft = (x, a, b) => cl(x, a, b);
  H.turn = (x, y) => { user.azT += x; user.elT += y; };
  const near = () => { const l = hypot(user.xT, user.yT); if (l > PANMAX) { user.xT *= PANMAX / l; user.yT *= PANMAX / l; } };
  H.pan = (x, y) => { user.xT += x; user.yT += y; near(); };

  // ---- a frame
  // how fast it may go at x: 14 degrees a second of the view (30 the whole Earth), 35 of a base, 1.6 view units across; slower round a bend and through the roof light
  function cap(x, S1) {
    W.rate(x, rate); W.at(x, _q); let c = min(S1, 1.18 / max(.1, abs(rate[0]))); if (rate[2] > 1e-6) c = min(c, (_q[3] > 6 ? 28 - .8 * long : 13) / rate[2]); if (rate[3] > 1e-6) c = min(c, (35 - 1.5 * long) / rate[3]); if (rate[1] > 1e-6) c = min(c, (1.6 + .6 * long) / rate[1]); const k = W.bend(x); if (k > .5) c = min(c, sqrt(3.2 * S1 / k));
    { const r = W.rail(x), t = r.tip ? abs(r.tip(_q[3] + .02) - r.tip(_q[3] - .02)) / .04 * abs(rate[0]) : 0; if (t > 1e-6) c = min(c, 14 / t); }   // (the levels of a branch that tip)
    for (const [a, b, k] of TREE.SLOW) c *= 1 - (1 - k) * (1 - .6 * long) * sm(-_q[3], -a - .2, -a) * sm(_q[3], b - .2, b); return c;
  }
  H.step = dt => {
    if (next) work();
    last.set(base); let to = goal; H.held = null;
    // (never past a level that is not there: a gate in front, on the rail it goes down)
    if (o.gate && to > s) { const r = W.to, g = W.at(to, _q)[3], gl = o.gate(r, g, base[3]); if (g < gl) { const x = gl === Infinity ? s : max(s, W.where(gl)); if (x < to) { to = x; H.held = gl === Infinity ? base[3] : gl; } } }
    // (nor wider than what stands outdoors: looked for between here and there, by halves)
    if (o.wide && to !== s) { const c = o.wide(base[3]); if (W.at(to, _q)[3] > c && base[3] <= c) { let a = s, b = to; for (let i = 0; i < 18; i++) { const x = (a + b) / 2; if (W.at(x, _q)[3] > c) b = x; else a = x; } to = a; H.held = c; } }
    const d = to - s, dir = sign(d), left = abs(d); let ds = 0; far = H.riding ? max(far, left) : 0;
    if (dt > 0) {
      W.rate(s, rate); long = H.riding && !stop ? sm(far, 6, 13) : 0;
      // (a long one goes faster still on its way, up to LONG times the speed chosen and as fast as what it shows allows (cap), so that from one end of all there is to the other takes twenty seconds and not forty: softly off, and at a ride's own pace for the last length and a half)
      const S0 = S() * (H.riding && !stop ? (1.75 - min(.75, 1.2 * abs(rate[0]))) * (1 + .5 * sm(far, 2.5, 6)) : 1) * (pushed ? .2 + .8 * pushed : 1), S1 = S0 + max(0, min(1.65, LONG * S()) - S0) * long * sm(far - left, 0, .9) * sm(left, .2, 1.7); let want = 0;
      if (left > 1e-7) {
        want = stop ? slowing(left) : live ? min(S1, LIVE * left) : min(S1 * min(1, .2 + 2 * left), 4 * left);
        // (what comes in front that must be taken slower is seen to in time)
        for (let k = 0; k <= 7; k++) { const q = k * (.07 + .05 * long); if (q > left) break; want = min(want, sqrt(cap(s + dir * q, S1) ** 2 + 2.4 * S0 * q)); }
      }
      want *= dir; const gain = abs(want) > abs(v) && want * v >= 0, A = (gain ? 2 : 5) * S0 * dt; if (stop) v = abs(want) < abs(v) ? want : v; else v += cl((want - v) * (1 - exp(-dt * (gain ? 9 : 25))), -A, A);
      ds = v * dt; if (dir && ds * dir > left) ds = d; s = cl(s + ds, 0, W.len);
      if (abs(to - s) < 1e-4 && abs(v) < 4e-3) { s = to; v = 0; if (to === goal && !next) { H.riding = false; stop = false; if (!pushed) live = false; } }
      if (s <= 0 || s >= W.len) v = 0; pushed = 0;
    }
    // (come to rest in the hall or wider on the way to an organ, where all ways are one: the hall's own from here on, so that nothing goes on naming the organ one has left)
    if (!v && s === goal && !next && !live && W.to.id !== 'hall' && base[3] >= TREE.home - 1e-6) { const L = TREE.line(TREE.rail('hall')), x = L.where(base[3]); if (TREE.apart(L.at(x, _g), W.at(s, _a)) < 1e-3) { const w = pow(10, _g[3]); W = L; s = goal = x; for (let i = 0; i < 8; i++) drift[i] += (_a[i] - _g[i]) / (i < 3 ? w : 1); } }
    W.at(s, base); H.v = v; H.moved = ds;
    // (what is left of the last way's speed)
    if (dt > 0) { const e = exp(-BACK * dt); for (let i = 0; i < 8; i++) { const c = dv[i] + BACK * drift[i]; drift[i] = (drift[i] + c * dt) * e; dv[i] = (dv[i] - BACK * c * dt) * e; } }
    const w0 = pow(10, base[3]); for (let i = 0; i < 8; i++) base[i] += drift[i] * (i < 3 ? w0 : 1);
    if (dt > 0 && !first) { const w = pow(10, (base[3] + last[3]) / 2); for (let i = 0; i < 8; i++) vel[i] = (base[i] - last[i]) / (i < 3 ? w : 1) / dt; } if (dt > 0) first = false;
    // the hand's turning: eased a little, kept in the room there is, let go on a ride
    const U = user, L = H.room(), e = 1 - exp(-dt * 14), dl = base[3] - last[3], all = L[0] > 179;
    if (H.riding && ds) { const k = exp(-abs(ds) * 3.5), a = wrap(U.azT); U.az += a - U.azT; U.azT = a * k; U.elT *= k; U.xT *= k; U.yT *= k; }
    if (!all) { const a = wrap(U.azT); U.az += a - U.azT; U.azT = soft(a, -L[0], L[0]); } U.elT = soft(U.elT, -L[2], L[1]);
    // (what is pointed at stands still while one zooms in on it, as far as the rail lets it; on the way out the view comes back to the rail)
    if (dt > 0 && dl) { const k = pow(10, -dl); if (dl > 0) { U.xT *= k; U.yT *= k; U.x *= k; U.y *= k; } else if (live && m) { U.xT = (U.xT + m[0]) * k - m[0]; U.yT = (U.yT + m[1]) * k - m[1]; near(); } }
    U.az += (U.azT - U.az) * e; U.el += (U.elT - U.el) * e; U.x += (U.xT - U.x) * e; U.y += (U.yT - U.y) * e;
    const out = sm(base[3], .35, .9), hall = 1 - max(base[8], base[9]);   // (outdoors a turn is the view's; indoors the bases': the one you are at, both in the hall)
    TREE.turned(base, base[6] + U.az * (1 - out) * max(hall, base[8]), base[7] + U.az * (1 - out) * max(hall, base[9]), P); P[5] -= U.az * out; P[4] += U.el;
    if (H.twist) { TREE.turned(P, P[6] + H.twist * P[8], P[7] + H.twist * P[9], P); P[5] -= H.twist * max(P[8], P[9]); }   // (for a test: the base turned and the view with it)
    const w = pow(10, P[3]), p = P[4] * D, y = P[5] * D, x = U.x * w, u = U.y * w;   // (the picture's right and up, in the world)
    P[0] += cos(y) * x + sin(p) * sin(y) * u; P[1] += cos(p) * u; P[2] += sin(y) * x - sin(p) * cos(y) * u; return P;
  };
  H.jump('hall', TREE.home); return H;
}
if (typeof module !== 'undefined') module.exports = { handOf, SPEEDS };
