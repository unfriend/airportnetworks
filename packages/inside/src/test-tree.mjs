// The ways of the view, walked as the story walks them (sets/tree.js, sets/hand.js, src/ways/): every rail narrows all the way and never leaps, the ways between two places have no corner, and nothing goes
// faster than AUTHORING.md, 21.4 allows.   node packages/inside/src/test-tree.mjs [-v]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { fitOf } from './fit.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*$/gm, '');
const V = process.argv.includes('-v'), ways = fs.readdirSync(path.join(here, 'ways')).filter(f => f.endsWith('.js')).sort();
const fit = fitOf(), hand = fs.existsSync(path.join(here, 'sets/hand.js'));
const box = vm.runInNewContext(`${read('wings/outside.js')}\n${read('sets/tree.js')}\n${ways.map(f => read('ways/' + f)).join('\n')}\n${hand ? read('sets/hand.js') : 'const handOf = null;'}\n({ treeOf, WAYS, handOf, OUTSIDE })`, { Math, Float64Array, Map, Object, Array, Error, console, Infinity, NaN });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  FAIL ' + m); } else if (V) console.log('  ok   ' + m); }, f2 = x => (+x).toFixed(2);

for (const xr of [false, true]) {
  const T = box.treeOf({ fit, ways: box.WAYS, xr, trunk: box.OUTSIDE.keys }), ends = T.ends();
  console.log(`${xr ? 'headset' : 'page'}: ${ends.length} ends: ${ends.join(' ')}`);
  // ---- the rails: what is looked at moves by no more than so many view units a tenfold, and evenly
  for (const e of ['hall', ...ends]) {
    const r = T.rail(e), L = T.line(r), o = new Float64Array(4), p = T.pose(), q = T.pose(); let pan = 0, turn = 0, back = 0, kink = 0, at = 0, kat = 0, last = null;
    for (let s = .05; s < L.len - .05; s += .02) { L.rate(s, o); if (o[1] > pan) { pan = o[1]; at = L.at(s, p)[3]; } turn = Math.max(turn, o[2]); if (o[0] > 1e-3) back++; if (last !== null && Math.abs(o[1] - last) > kink) { kink = Math.abs(o[1] - last); kat = L.at(s, q)[3]; } last = o[1]; }
    ok(back === 0, `${e}: narrows all the way (${back} steps do not)`);
    ok(kink < (xr || kat > 6 ? .42 : .25), `${e}: no corner (across: a leap of ${f2(kink)} units at lw ${f2(kat)})`);
    if (V) console.log(`       ${e.padEnd(16)} ${f2(L.len)} long, to lw ${f2(r.bottom)}; at most ${f2(pan)} units across a length (at lw ${f2(at)}), ${f2(turn)} degrees`);
    // the seat never goes back up through what it has passed: the eye's way is a fall
  }
  // ---- each rail's ends and forks are its keys, whatever is evened out between them: the last key of a way file is where one arrives, and a fork leaves its rail within a hundredth of a view unit
  for (const e of ends) {
    const r = T.rail(e), [w, o, f] = e.split('.'), W = box.WAYS[o], K = (f ? W.forks[f] : W).keys, k = K[K.length - 1], q = [0, 0, 0], g = [0, 0, 0], p = r.at(k[0], T.pose()), th = r.theta(k[0]); T.intoFig(w, W, o, k[1], q); T.intoWorld(w, q, th, g, T.rise(k[0])); if (xr && W.sink) { const u = Math.pow(10, k[0]), e = k[3] || 0; g[1] += u * W.sink[2]; g[0] += u * W.sink[3] * Math.sin(e * Math.PI / 180); g[2] -= u * W.sink[3] * Math.cos(e * Math.PI / 180); }   // (a headset's view sinks to under the eyes, where a way says so)
    const off = Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) / Math.pow(10, k[0]); ok(off < 1e-3 && Math.abs(p[4] - k[2]) < 1e-3, `${e}: ends at its last key (${off.toExponential(1)} view units off, ${f2(p[4] - k[2])} degrees)`);
    if (f) { const m = T.rail(w + '.' + o), a = T.pose(), b = T.pose(), lw = W.forks[f].from + .3; m.at(lw, a); r.at(lw, b); ok(T.apart(a, b) < .02, `${e}: goes with its organ's rail down to the fork (${T.apart(a, b).toFixed(4)} apart at lw ${f2(lw)})`); }
    // (the turn is over before the organ takes over, and what the figure's base does moves the branch with it)
    if (W.turn) ok(Math.abs(r.theta(W.hand) - W.turn) < .5, `${e}: its base is still at the hand-over (${f2(r.theta(W.hand))} of ${W.turn} degrees)`);
  }
  // ---- in a headset the nose's cut fold stands beside and above the card, not behind it, and the view is back on its way before the lawn of hairs (W.aside, ways/nose.js: a gentler ramp there must not lose it)
  if (xr) { const bare = Object.assign({}, box.WAYS, { nose: Object.assign({}, box.WAYS.nose, { aside: null }) }), B = box.treeOf({ fit, ways: bare, xr, trunk: box.OUTSIDE.keys }); for (const w of ['w', 'm']) { const r = T.rail(w + '.nose'), b = B.rail(w + '.nose'); let side = 9, up = 9, late = 0;
    for (let lw = -2.45; lw > -2.76; lw -= .05) { const p = r.at(lw, T.pose()), q = b.at(lw, T.pose()), k = Math.pow(10, lw); side = Math.min(side, Math.hypot(p[0] - q[0], p[2] - q[2]) / k); up = Math.min(up, (q[1] - p[1]) / k); } for (const lw of [-4.1, -4.5]) late = Math.max(late, T.apart(r.at(lw, T.pose()), b.at(lw, T.pose())));
    ok(side > .7 && up > 1.3 && late < .02, `${w}.nose: its cut stands clear of the card (${f2(side)} aside, ${f2(up)} up; ${late.toFixed(3)} left at the hairs)`); } }
  // ---- the ways between places
  const places = [['hall', T.home], ['globe', 6.9], ...ends.map(e => [e, T.rail(e).bottom])];
  let worst = [0, ''], n = 0;
  for (const [a, la] of places) for (const [b, lb] of places) {
    if (a === b) continue; const ra = T.rail(a === 'globe' ? 'hall' : a), rb = T.rail(b === 'globe' ? 'hall' : b), P0 = ra.at(la, T.pose()), W = T.path(P0, ra, rb, lb), o = T.pose(), l = T.pose(); n++;
    W.at(W.start, o); const d0 = T.apart(P0, o); W.at(W.goal, l); rb.at(lb, o); const d1 = T.apart(l, o); if (V || d0 >= .1 || d1 >= 5e-2) ok(d0 < .1 && d1 < 5e-2, `${a} to ${b}: begins and ends in its places (${d0.toExponential(1)}, ${d1.toExponential(1)})`);
    // (the direction of travel, in view units: how sharply it bends within a tenth of a length)
    const dir = s => { const u = T.pose(), v = T.pose(); W.at(s - .03, u); W.at(s + .03, v); const w = Math.pow(10, (u[3] + v[3]) / 2); return [(v[3] - u[3]) * 2.3 / .06, (v[0] - u[0]) / w / .06, (v[1] - u[1]) / w / .06, (v[2] - u[2]) / w / .06]; };
    const go = Math.sign(W.goal - W.start) || 1; for (let s = Math.min(W.start, W.goal) + .1; s < Math.max(W.start, W.goal) - .1; s += .05) { const x = dir(s - .05), y = dir(s + .05), k = Math.hypot(...x.map((v, i) => y[i] - v)); if (k > worst[0]) worst = [k, `${a} to ${b} at ${f2(s)} of ${f2(W.goal)} (${go > 0 ? 'down' : 'up'})`]; }
  }
  // (and to places on the way in, where the ways join and their corners are rounded: one still stands where one was sent)
  { let off = [0, ''], m = 0; for (const [a, la] of places) for (const l0 of [la, -.5]) for (const b of ends) { if (a === b || (a.length + b.length + m) % 3 === 0) { m++; continue; } m++; const ra = T.rail(a === 'globe' ? 'hall' : a), rb = T.rail(b); for (const l of [-.3, -.95]) { const W = T.path(ra.at(Math.max(l0, ra.bottom), T.pose()), ra, rb, l), d = T.apart(W.at(W.goal, T.pose()), rb.at(l, T.pose())); if (d > off[0]) off = [d, `${a} ${l0} to ${b} ${l}`]; } } ok(off[0] < 5e-3, `a ride ends where it was sent: at most ${off[0].toFixed(4)} beside it (${off[1]})`); }
  ok(worst[0] < 2.9, `${n} ways between places: the sharpest bend ${f2(worst[0])} (${worst[1]})`);
  // ---- from the heart or the liver to another organ the way changes from the one rail to the other further out than any level of theirs reaches: there sets/wings.js lets go of what is left behind (drive, past)
  for (const o of Object.keys(box.WAYS)) { if (box.WAYS[o].opens) continue; const D = (await import(`./wings/${o}.mjs`)).default, wide = Math.max(...Object.values(D.sets || D.widths).map(s => s.lw[0])); let least = [9, ''];
    for (const a of ends) for (const b of ends) { if (a.split('.')[1] !== o || b.split('.')[1] === o) continue; const ra = T.rail(a), rb = T.rail(b); for (const l0 of [-1.05, -1.4, -2.6, -5]) for (const l of [-1, -2]) { const W = T.path(ra.at(Math.max(l0, ra.bottom), T.pose()), ra, rb, l), h = W.at(W.half, T.pose())[3]; if (h < least[0]) least = [h, `${a} to ${b}`]; } }
    ok(least[0] > wide, `${o}: left behind only where nothing of it shows (the ways change at lw ${f2(least[0])} at the least, ${least[1]}; its levels reach to ${f2(wide)})`); }
}
if (hand) { const m = await import('./test-hand.mjs').catch(e => { throw e; }); m.walk(box, fit, ok, V); }
console.log(bad ? `test-tree: ${bad} failed` : 'test-tree: ok'); process.exit(bad ? 1 : 0);
