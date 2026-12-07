// The cell's drawings kept and made ahead (src/sets/cell.js: DC, make, use, ahead; SPEC.md, "Built in slices"): in Node,
// a drawing put up from the kept ones, or made ahead in slices of 2 ms between frames, is the same as one made at once
// (every attribute of its objects, NET's counts, its judgement), with and without a pick; what is drawn stays the same
// through every slice of a drawing made ahead, a pick moving meanwhile among them; a drawing kept while a pick had
// added dots to it comes back without them; a jump to a drawing made ahead makes nothing; at most six are kept, never
// the one shown, and one let go is made again the same; explore mode's jobs in slices give the same drawing too.
// usage: node packages/ppicell/src/data/test-cache.mjs
import { loadCell } from '../export-wwiznet.mjs';
import crypto from 'crypto';
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };

// a cell with a pretend renderer (update reads its pixel ratio; in a headset, 2 ms slices)
function cell(xr) {
  const C = loadCell();
  C.run(`var GL = { renderer: { xr: { isPresenting: ${xr} }, getPixelRatio: () => 1 }, camera: { position: { length: () => 3.6 } } };`);
  return C;
}
// what is drawn, as one hash: every attribute of the five objects and of a pick's, NET's counts, its judgement
function look(C) {
  const N = C.set.stats(), h = crypto.createHash('sha1');
  const arr = a => h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength));
  for (const k of ['dots', 'routes', 'flags', 'extra']) {
    h.update(k);
    const o = N[k];
    if (o) for (const [n, at] of Object.entries(o.geometry.attributes)) { h.update(n); arr(at.array); }
  }
  const objs = C.set.group.children.filter(o => o.geometry && o.isLineSegments && o.renderOrder === 7);   // (a pick's links)
  for (const o of objs) for (const [n, at] of Object.entries(o.geometry.attributes)) { h.update(n); arr(at.array); }
  h.update(JSON.stringify([N.g, N.sd, N.show, N.kind, N.top, N.nMain, N.nOwn, N.nOut, N.drawn, N.tally, N.notC, N.unpl, N.drawnBy, N.pieces, N.bg.length]));
  arr(Int32Array.from(N.bg)); arr(N.lFace); arr(N.lSp); arr(N.L.cls); arr(N.L.a); arr(N.L.b);
  return h.digest('hex').slice(0, 16);
}
// the story's states (show, faces, sides) in chapter 7 and its params; RELA and GRB2 as picks
const ST = { A: [2, 0, 2], B: [2, 0, 0], C: [2, 1, 0], D: [2, 1, 2], E: [3, 0, 2] };
const par = (C, x, more) => Object.assign({}, C.params, { cell_a: 1, cell_show: ST[x][0], cell_faces: ST[x][1], cell_sides: ST[x][2] }, more || {});
const STORY = [[0, 'A'], [536, 'B'], [541.5, 'C'], [548, 'A'], [554.5, 'D'], [561, 'A'], [571, 'E'], [583.5, 'A']];

// ---- made at once, every drawing the first time it is asked for (as the story before)
const F = cell(false), REF = {}, rela = F.api.find('RELA'), grb2 = F.api.find('GRB2');
for (const x of Object.keys(ST)) {
  F.set.update(par(F, x), 0, 0.01); REF[x] = look(F);
  F.set.update(par(F, x, { cell_pp: rela }), 0, 0.01); REF[x + '+RELA'] = look(F);
  F.set.update(par(F, x, { cell_pp: grb2 }), 0, 0.01); REF[x + '+GRB2'] = look(F);
  F.set.update(par(F, x), 0, 0.01); ok(look(F) === REF[x], `${x}: a pick taken away leaves the drawing as made`);
}
ok(new Set(Object.values(REF)).size === Object.keys(REF).length, `${Object.keys(REF).length} looks told apart (five drawings, each with RELA and GRB2 picked)`);

// ---- the story: kept, and made ahead in 2 ms slices between frames, RELA picked meanwhile, then GRB2 half-way
const K = cell(true);
K.api.keep(STORY.map(([t, x]) => [t, par(K, x)]));
K.set.update(par(K, 'A', { cell_pp: rela }), 100, 0.01);
ok(look(K) === REF['A+RELA'], 'the first drawing, made at once, as before');
let frames = 0, same = true, moved = false, slow = 0;
const made0 = K.set.stats().made;
for (; frames < 2000; frames++) {
  const pick = frames > 20 ? grb2 : rela, t0 = performance.now();
  K.set.update(par(K, 'A', { cell_pp: pick }), 100, 0.01);
  slow = Math.max(slow, performance.now() - t0);
  if (frames === 21) moved = look(K) === REF['A+GRB2'];
  else if (look(K) !== REF[pick === rela ? 'A+RELA' : 'A+GRB2']) same = false;
  const k = K.api.kept();
  if (!k.making && k.keys.length === 5) break;
}
ok(same, `what is drawn the same through every slice (${frames} frames)`);
ok(moved, 'a pick moved while a drawing is made ahead: as made at once');
ok(K.api.kept().keys.length === 5 && K.set.stats().made - made0 === 4, `the four other drawings made ahead (${K.set.stats().made - made0} made), five kept`);
console.log(`     (the longest frame while making ahead: ${slow.toFixed(1)} ms, Node)`);
// the jumps, in the story's order: each one only puts up a drawing made already
const m1 = K.set.stats().made;
for (const [t, x] of STORY.slice(1)) { K.set.update(par(K, x), t + 0.01, 0.01); ok(look(K) === REF[x], `jump at ${t} to ${x} (${ST[x]}): as made at once`); }
ok(K.set.stats().made === m1, 'no drawing made at a jump');
// a drawing kept while a pick had added dots to it, shown again without the pick, then with another
K.set.update(par(K, 'D', { cell_pp: rela }), 0, 0.01); ok(look(K) === REF['D+RELA'], 'D with RELA picked, from the kept ones');
K.set.update(par(K, 'B'), 0, 0.01); K.set.update(par(K, 'D'), 0, 0.01);
ok(look(K) === REF.D, 'D kept while RELA had added dots to it: back without them');
K.set.update(par(K, 'D', { cell_pp: grb2 }), 0, 0.01); ok(look(K) === REF['D+GRB2'], 'and with GRB2 picked: as made at once');

// ---- at most six kept, never the one shown; one let go is made again the same
K.run('globalThis.__disp = 0; THREE.BufferGeometry.prototype.dispose = (d => function () { globalThis.__disp++; return d.call(this); })(THREE.BufferGeometry.prototype.dispose);');
K.set.update(par(K, 'D'), 0, 0.01);   // (GRB2's pick gone first: its own buffers)
const d0 = K.run('__disp');
for (const kd of [0, 1, 2, 3]) K.set.update(par(K, 'A', { cell_kind: kd }), 0, 0.01);
const kk = K.api.kept(), freed = K.run('__disp') - d0;
// (before: B C E A D used in that order, D shown; four more: C, E and A let go, the least recently used)
ok(kk.keys.join(' ') === '2|0|-1|0|2000 2|1|-1|2|2000 2|0|0|2|2000 2|0|1|2|2000 2|0|2|2|2000 2|0|3|2|2000', `six kept, the least recently used let go, the one shown last (${kk.keys.join(' ')})`);
ok(freed === 9, `the buffers of the three let go freed (${freed} geometries: dots, links, flagged links each)`);
const m2 = K.set.stats().made;
K.set.update(par(K, 'C'), 0, 0.01);
ok(K.set.stats().made === m2 + 1 && look(K) === REF.C, 'C, let go, made again: as made at once');
// forget: all but the one shown let go
K.api.forget();
ok(K.api.kept().keys.length === 1 && look(K) === REF.C, 'forget: only the one shown kept, still drawn');

// ---- explore mode: a job in slices of 4 ms a frame gives the same drawing; one kept comes back in one frame
const X = cell(false);
X.set.update(par(X, 'A'), 0, 0.01);
let xf = 0;
for (; xf < 500; xf++) { X.set.update(par(X, 'B', { cell_live: 1 }), 0, 0.01); if (!X.set.job() && X.set.stats().sd === 0) break; }
ok(look(X) === REF.B && xf > 1, `explore mode: B made in slices over ${xf + 1} frames, as made at once`);
X.set.update(par(X, 'A', { cell_live: 1 }), 0, 0.01);
ok(look(X) === REF.A && !X.set.job(), 'explore mode: back to A, kept, in one frame');
// a job left half-way (back to the story) while it judged a new reading: the story's drawing comes back whole
X.set.update(par(X, 'C', { cell_live: 1 }), 0, 0.01);
X.set.update(par(X, 'A'), 0, 0.01);
ok(look(X) === REF.A, 'a job left half-way: the story\'s drawing as made at once');

console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
