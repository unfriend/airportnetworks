// The cell's drawings kept and made ahead (src/sets/cell.js: DC, make, use, ahead; SPEC.md, "Built in slices"): in Node,
// a drawing put up from the kept ones, or made ahead in slices of 1 ms between frames, is the same as one made at once
// (every attribute of its objects, NET's counts, its judgement), with and without a pick; what is drawn, and what a pick
// reads (a dot's copy, the dots listed), stays the same through every slice of a drawing made ahead, a pick moving
// meanwhile among them; nothing is made ahead before the frames are quiet; a drawing kept while a pick had added dots to
// it comes back without them, already as it is put up; a jump to a drawing made ahead makes nothing, and its NET.ms is its
// making's; at most six are kept, never the one shown, and one let go is made again the same; a list of more drawings
// than fit is cut, and nothing is made ahead twice (no churn), nor anything once all are made; a drawing whose making
// ahead throws never throws out of the frame, is made at its jump, and is tried again after forget; explore mode's jobs
// in slices give the same drawing too.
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
// (what a pick reads: a few dots' copies and the dots listed, with RELA's extra dots and then GRB2's)
const nM = K.set.stats().nMain, CP = [0, 777, nM - 1], copies = () => JSON.stringify(CP.map(c => K.api.copy(c)));
const cp0 = copies(), nR = K.api.kept().n;
let frames = 0, same = true, moved = false, slow = 0, read = true, first = -1, swap = -1, nG = -1;
const made0 = K.set.stats().made;
for (; frames < 3000; frames++) {
  const k0 = K.api.kept();
  if (k0.making && first < 0) first = frames;
  if (swap < 0 && first >= 0 && frames >= first + 3) swap = frames;   // (GRB2 picked three frames into the making ahead)
  const pick = swap >= 0 ? grb2 : rela, t0 = performance.now();
  K.set.update(par(K, 'A', { cell_pp: pick }), 100, 0.01);
  slow = Math.max(slow, performance.now() - t0);
  if (frames === swap) { moved = look(K) === REF['A+GRB2']; nG = K.api.kept().n; }
  else if (look(K) !== REF[pick === rela ? 'A+RELA' : 'A+GRB2']) same = false;
  if (copies() !== cp0 || K.api.kept().n !== (pick === rela ? nR : nG)) read = false;
  const k = K.api.kept();
  if (!k.making && k.keys.length === 5) break;
}
ok(first > 30, `nothing made ahead before 30 quiet frames (the first slice at frame ${first})`);
ok(same, `what is drawn the same through every slice (${frames} frames)`);
ok(read, `what a pick reads the same through every slice (copies of dots ${CP.join(', ')}; ${nR} dots listed with RELA, ${nG} with GRB2)`);
ok(moved && nG > nM, 'a pick moved while a drawing is made ahead: as made at once');
ok(K.api.kept().keys.length === 5 && K.set.stats().made - made0 === 4, `the four other drawings made ahead (${K.set.stats().made - made0} made), five kept`);
console.log(`     (the longest frame while making ahead: ${slow.toFixed(1)} ms, Node)`);
ok(K.api.kept().done.length === 5, 'the four made ahead and the one shown marked done');
for (let i = 0; i < 40; i++) K.set.update(par(K, 'A'), 100, 0.01);
ok(K.api.kept().idle && K.set.stats().made - made0 === 4, 'all made: nothing left to make, nothing made again (idle)');
// the jumps, in the story's order: each one only puts up a drawing made already, its NET.ms its making's
const m1 = K.set.stats().made, MS = {};
for (const [t, x] of STORY.slice(1)) {
  K.set.update(par(K, x), t + 0.01, 0.01); ok(look(K) === REF[x], `jump at ${t} to ${x} (${ST[x]}): as made at once`);
  const ms = K.set.stats().ms;
  if (MS[x] === undefined) MS[x] = ms; else if (MS[x] !== ms) MS[x] = NaN;
}
ok(K.set.stats().made === m1, 'no drawing made at a jump');
ok(Object.entries(MS).every(([x, v]) => x === 'A' || v >= 1), `NET.ms the making's, the same at every jump to it (${JSON.stringify(MS)})`);
// a drawing kept while a pick had added dots to it, shown again without the pick, then with another; as it is put up
// (onBuild, before the frame's setFocus) its dots are already only its own
K.set.update(par(K, 'D', { cell_pp: rela }), 0, 0.01); ok(look(K) === REF['D+RELA'], 'D with RELA picked, from the kept ones');
const nD = K.api.kept().n;
K.set.update(par(K, 'B'), 0, 0.01);
let atUse = null;
K.set.onBuild = () => { atUse = [K.api.kept().n, K.set.stats().nMain]; };
K.set.update(par(K, 'D'), 0, 0.01);
K.set.onBuild = null;
ok(atUse && nD > atUse[1] && atUse[0] === atUse[1], `D put up again: its dots as made as it is put up (${atUse && atUse[0]} of ${nD} with RELA's)`);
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

// ---- more drawings asked for than fit: the list cut to five, each made ahead once, never again (no churn)
const L7 = cell(true), KD = [-1, 0, 1, 2, 3, 4, 5];   // (seven kinds: seven drawings)
const cut = L7.api.keep(KD.map((kd, i) => [i * 10, par(L7, 'A', { cell_kind: kd })]));
ok(cut.asked === 7 && cut.ahead === 5, `seven drawings asked for, five made ahead (${JSON.stringify(cut)})`);
L7.set.update(par(L7, 'A'), 0, 0.01);
const l0 = L7.set.stats().made;
for (let i = 0; i < 1500 && !L7.api.kept().idle; i++) L7.set.update(par(L7, 'A'), 0, 0.01);
ok(L7.api.kept().idle && L7.set.stats().made - l0 === 4, `the four besides the one shown made ahead, then nothing (${L7.set.stats().made - l0} made)`);
// two others made in explore mode let two of them go: neither is made ahead again
for (const kd of [6, 6]) L7.set.update(par(L7, 'A', { cell_kind: kd, cell_sides: 0 }), 0, 0.01);
L7.set.update(par(L7, 'A', { cell_kind: 6, cell_faces: 1 }), 0, 0.01);
const l1 = L7.set.stats().made;
for (let i = 0; i < 300; i++) L7.set.update(par(L7, 'A', { cell_kind: 6, cell_faces: 1 }), 0, 0.01);
ok(L7.set.stats().made === l1 && L7.api.kept().keys.length === 6, `drawings let go are not made ahead again (${L7.set.stats().made - l1} made in 300 frames, ${L7.api.kept().keys.length} kept)`);

// ---- a drawing whose making ahead throws: the frame goes on, the jump makes it at once, forget lets it be tried again
const TH = cell(true);
TH.api.keep(STORY.map(([t, x]) => [t, par(TH, x)]));
TH.set.update(par(TH, 'A'), 100, 0.01);
TH.run('globalThis.__thr = 1; THREE.Points = (P0 => function (...a) { if (globalThis.__thr) { globalThis.__thr = 0; throw new Error(\'pretend\'); } return new P0(...a); })(THREE.Points);');
const warn = console.warn; let warned = 0; console.warn = () => { warned++; };
let threw = null;
try { for (let i = 0; i < 3000 && !TH.api.kept().idle; i++) TH.set.update(par(TH, 'A'), 100, 0.01); } catch (e) { threw = e; } finally { console.warn = warn; }
const tk = TH.api.kept();
ok(!threw && warned === 1, `a making ahead that throws never throws out of the frame (${threw ? threw.message : 'none'}; ${warned} warning)`);
ok(tk.idle && tk.keys.length === 4 && !tk.keys.includes('2|0|-1|0|2000'), `the drawing that failed left alone, the other three made (${tk.keys.join(' ')})`);
const t1 = TH.set.stats().made;
TH.set.update(par(TH, 'B'), 536.01, 0.01);
ok(TH.set.stats().made === t1 + 1 && look(TH) === REF.B, 'its jump makes it at once: as made at once');
TH.set.update(par(TH, 'A'), 100, 0.01); TH.api.forget();
const t2 = TH.set.stats().made;
for (let i = 0; i < 3000 && !TH.api.kept().idle; i++) TH.set.update(par(TH, 'A'), 100, 0.01);
ok(TH.set.stats().made - t2 === 4 && TH.api.kept().keys.length === 5, `after forget every one made ahead again, the one that failed too (${TH.set.stats().made - t2} made)`);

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
