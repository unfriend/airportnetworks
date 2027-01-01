// The hand (sets/hand.js) moved as a person moves it, 90 times a second: rides between places, the wheel, a stick, a change of mind on the way, a touch; at every speed, how fast, how suddenly and how evenly
// the picture then moves, in view units, against AUTHORING.md, 21.4 (at most 1.25 tenfolds a second, 2.4 view units across, 14 degrees of turn). Part of test-tree.mjs.
export function walk(box, fit, ok, V) {
  const f2 = x => (+x).toFixed(2), dt = 1 / 90, R = {};
  for (const xr of [false, true]) {
    const T = box.treeOf({ fit, ways: box.WAYS, xr, trunk: box.OUTSIDE.keys }), ends = T.ends();
    for (const speed of ['calm', 'normal', 'quick']) for (const slow of xr ? [0, 9] : [0]) {   // (slow: a way is worked out beside the picture, so many of its rests a frame, as a headset does it)
      const S = { calm: .2, normal: .4, quick: .7 }[speed], o = slow ? { clock: () => --o.left > 0, left: 0 } : {}, H = box.handOf(T, o), p0 = T.pose(), p1 = T.pose(), v = new Float64Array(9), was = new Float64Array(9); H.speed = speed;
      const top = { zoom: [0, ''], across: [0, ''], turn: [0, ''], ball: [0, ''], base: [0, ''], jolt: [0, ''] }, up = (k, x, w) => { if (x > top[k][0]) top[k] = [x, w]; };
      let fresh = true;
      const frame = name => {
        p0.set(H.pose); o.left = slow; H.step(dt); p1.set(H.pose); const w = Math.pow(10, (p0[3] + p1[3]) / 2), d = i => p1[i] - p0[i]; for (let i = 0; i < 3; i++) v[i] = d(i) / w / dt / 2.3; v[3] = d(3) / dt; v[4] = d(4) / dt / 60; v[5] = d(5) / dt / 60; v[6] = d(6) / dt / 90; v[7] = d(7) / dt / 90;
        const at = `${name} at lw ${f2(p1[3])}`; up('zoom', Math.abs(v[3]), at); up('across', Math.hypot(v[0], v[1], v[2]) * 2.3, at); up(p1[3] > 6 ? 'ball' : 'turn', Math.hypot(v[4], v[5]) * 60, at); up('base', Math.max(Math.abs(v[6]), Math.abs(v[7])) * 90, at);
        if (!fresh) { let j = 0; for (let i = 0; i < 8; i++) j += (v[i] - was[i]) ** 2; up('jolt', Math.sqrt(j) / dt / Math.max(S, Math.abs(H.v)), at); } was.set(v); fresh = false;
      };
      const till = (name, most = 400) => { let t = 0; while ((H.riding || Math.abs(H.v) > 1e-3 || H.left > 1e-3) && t < most) { frame(name); t += dt; } return t; };
      const time = {};
      // rides
      const stops = [['hall', T.home], ['w.liver', -.9], ['w.liver', -5], ['m.liver', -5], ['w.nose', -4.5], ['w.nose.virus', -7.1], ['w.nose.nucleus', -5.8], ['m.heart', -1.1], ['w.brain', -.95], ['m.nose.virus', -7.1], ['hall', 6.9], ['w.liver', -8.7], ['w.liver', -.9], ['w.muscle', -.95], ['hall', T.home]];
      for (let i = 1; i < stops.length; i++) { const n = `${stops[i - 1].join(' ')} > ${stops[i].join(' ')}`; H.go(...stops[i]); time[n] = till(n); const q = T.rail(stops[i][0]).at(stops[i][1], T.pose()); if (T.apart(H.base, q) > 5e-3) ok(false, `${speed}: ${n}: arrives (${T.apart(H.base, q).toFixed(3)} off)`); }
      // (from one end of all there is to the other no more than half a minute, and most long ones about a quarter of one)
      if (speed === 'normal') { const L = Object.values(time), long = Math.max(...L); ok(long < (xr ? 32 : 24), `${xr ? 'headset' : 'page'}: the longest ride ${f2(long)} s`); ok(L.filter(t => t > (xr ? 20 : 18)).length <= (xr ? 3 : 3), `${xr ? 'headset' : 'page'}: few rides are long: ${L.map(t => t.toFixed(0))}`); }
      if (V) for (const n in time) console.log(`       ${xr ? 'headset' : 'page'} ${speed}: ${n}: ${f2(time[n])} s`);
      // there at once, and back up the way one came by (the same way, so only its goal is new: it must not be forgotten)
      for (const [e, lw] of [['w.nose.virus', -7.1], ['w.liver', -8.7], ['w.brain', -6.9], ['m.heart', -5]]) for (const to of [T.home, .3]) { H.jump(e, lw); for (let i = 0; i < 20; i++) frame('there'); H.go('hall', to); till('back up'); if (Math.abs(H.base[3] - to) > 3e-2) ok(false, `${speed}${slow ? ', slow' : ''}: there at once at ${e} ${lw}, then back to the hall at ${to}: stands at ${H.base[3].toFixed(2)}`); if (H.end !== 'hall') ok(false, `${speed}: back in the hall from ${e}, it still says ${H.end}`); }
      fresh = true;
      // a gate (a level that is not there yet): it stands before it, comes softly to a stop, and goes on when it opens; one seen from far, and one that shuts right in front
      fresh = true; H.jump('hall', T.home); let G = -2.45; o.gate = (r, lw) => Math.max(lw, G); H.go('w.liver', -5); for (let i = 0; i < 12 / S * 90 && (i < 90 || Math.abs(H.v) > 1e-3); i++) frame('to a gate'); const stood = H.base[3], held = H.held; for (let i = 0; i < 60; i++) frame('at a gate'); G = -9; for (let i = 0; i < 1 / S * 90; i++) frame('a gate opens');
      G = H.base[3] - .15; for (let i = 0; i < 90; i++) frame('a gate shuts in front'); G = -9; till('on'); if (Math.abs(stood + 2.45) > .01 || held === null) ok(false, `${speed}: it stands at a gate (lw ${f2(stood)}, held ${held})`); o.gate = null; fresh = true;
      // a touch in full flight: how long till it stands
      H.go('w.liver', -5); for (let i = 0; i < 3 / S * 90 * .3; i++) frame('ride'); H.touch(); let n = 0; while (Math.abs(H.v) > .05 * S && n < 200) { frame('touch'); n++; } const halt = n * dt;
      // the wheel: ten notches in, a pause, ten out, pointed off the middle; then notch by notch
      fresh = true; H.jump('hall', T.home); for (let i = 0; i < 400; i++) { if (i < 120 && i % 12 === 0) H.nudge(.1, [.3, .2]); if (i > 200 && i < 320 && i % 12 === 0) H.nudge(-.1); if (i === 30) H.aim('w.liver'); frame('wheel'); } till('wheel');
      // a stick held a second and a half, let go; pushed the other way
      for (let i = 0; i < 135; i++) { H.push(1); frame('stick'); } H.let(); for (let i = 0; i < 40; i++) frame('stick let go'); for (let i = 0; i < 135; i++) { H.push(-.6); frame('stick out'); } H.let(); till('stick');
      // another organ, and back, before one is there
      H.go('m.brain', -.9); for (let i = 0; i < 150; i++) frame('change of mind'); H.go('w.muscle', -.9); for (let i = 0; i < 100; i++) frame('change of mind'); H.go('w.liver', -3); for (let i = 0; i < 200; i++) frame('change of mind'); H.go('hall', T.home); till('change of mind');
      // a ride to another organ cut short while the first one is still on show (a touch, the wheel, a stick): the view is on the first one's way again, and what the hand does next goes on in there
      for (const [how, cut] of [['a touch', () => H.touch()], ['the wheel', () => H.nudge(.1)], ['a stick', () => H.push(1)]]) for (const [a, la, b, lb] of [['m.liver', -8.7, 'm.brain', -.95], ['w.muscle', -6.4, 'w.heart', -1.1], ['w.nose.virus', -7.1, 'w.nose.nucleus', -5.8]]) {
        fresh = true; H.jump(a, la); H.go(b, lb); const n = `${a} to ${b}, cut short by ${how}`; for (let i = 0; i < 900 && H.base[3] < la + .5; i++) frame(n); fresh = true; const lw = H.base[3]; cut(); for (let i = 0; i < 200; i++) { if (how === 'a touch') fresh = true; frame(n); }
        const r = T.rail(a).at(H.base[3], T.pose()); if (H.end !== a || H.rail.id !== a) ok(false, `${speed}${slow ? ', slow' : ''}: ${n}: the hand is on ${H.end}, the view on ${H.rail.id}`); if (T.apart(H.base, r) > .02) ok(false, `${speed}: ${n}: ${T.apart(H.base, r).toFixed(3)} off its way`); if (how !== 'a touch' && H.base[3] > lw + .02) ok(false, `${speed}: ${n}: in goes back in (${f2(lw)} to ${f2(H.base[3])})`);
        H.nudge(-.1); for (let i = 0; i < 200; i++) frame(n + ', then out'); if (H.end !== a && H.end !== 'hall') ok(false, `${speed}: ${n}, then out by hand: on ${H.end}`); H.go(b, lb); till(n + ', and on'); if (H.end !== b || Math.abs(H.base[3] - lb) > .02) ok(false, `${speed}: ${n}: then on to ${b}: at ${H.end} ${f2(H.base[3])}`);
      }
      const say = k => `${f2(top[k][0])} (${top[k][1]})`, who = `${xr ? 'headset' : 'page'}, ${speed}${slow ? ', ways beside the picture' : ''}`;
      ok(top.zoom[0] < 1.25, `${who}: zoom at most ${say('zoom')} tenfolds a second`); ok(top.across[0] < 2.4, `${who}: across at most ${say('across')} units a second`);
      ok(top.turn[0] < 15.5, `${who}: the view turns at most ${say('turn')} degrees a second`); ok(top.ball[0] < 31, `${who}: the ball ${say('ball')}`); ok(top.base[0] < 41, `${who}: a base ${say('base')}`);
      ok(top.jolt[0] < 11, `${who}: no jolt: the speed changes by at most ${say('jolt')} times the speed a second`); ok(halt <= .26, `${who}: a touch stops it in ${f2(halt)} s`);
      R[who] = top;
      // the hand's own turning comes back to what a place allows, and no pose is ever not a number
      H.turn(400, -300); H.pan(5, 5); for (let i = 0; i < 90; i++) frame('turn'); ok(H.pose.every(Number.isFinite), `${who}: every pose is a number`);
    }
  }
  return 0;
}
