// The story's sums in Node: the walks, the folds, the bricks and the looks against what the voice and the panel say of them, all from the
// example network (packages/qubits/src/sets/qmath.js, sets/core.js). usage: node packages/qubits3d/src/test-walk.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), t0 = Date.now(), read = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/if \(typeof module !== 'undefined'\)[^\n]*/, '');
const { QMATH: M, QUBITS_DATA: R, QW, COL } = new Function(['../../qubits/src/sets/data.js', '../../qubits/src/sets/qmath.js', 'sets/core.js'].map(read).join('\n') + ';\n' + /const MAP_W[^\n]*/.exec(read('sets/map.js'))[0] + '\n return { QMATH, QUBITS_DATA, QW, COL: MAP_COL };')();
const bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); }, o = QW.moment(), A = QW.net(QW.DEFAULT), all = QW.of(A), far = 7 - QW.START, f2 = v => v.toFixed(2);
// one table over all its time: the chances add up to 1, and what has flowed along the 28 ways is what the corners have won and lost
function whole(name, T, dt) {
  let sum = 0, flow = 0; const got = new Float64Array(8); for (let k = 0; k < T.n; k += 7) { QW.at(T, k * dt, o); got.fill(0); got[QW.START] = 1; QW.WAYS.forEach(([a, b], w) => { got[a] -= o.q[w]; got[b] += o.q[w]; }); let s = 0; for (let c = 0; c < 8; c++) { s += o.p[c]; flow = Math.max(flow, Math.abs(got[c] - o.p[c])); } sum = Math.max(sum, Math.abs(s - 1)); }
  ok(sum < 1e-5 && flow < 2e-3, `${name}: the chances add up to 1 (off by ${sum.toExponential(1)}), the flow along the tubes is what the bulbs win and lose (${flow.toExponential(1)})`);
}
const wave = QW.walk(all, QW.START), hop = QW.hop(all, QW.START), kept = QW.walk(A.keep, QW.START), G = A.trotter.odd, rounds = QW.rounds(G, QW.START, 12), at = (T, t, c) => { QW.at(T, t, o); return o.p[c]; };
whole('the wave', wave, QW.DT); whole('the ordinary walk', hop, QW.DT); whole('the wave of the quick moves', kept, QW.DT); whole('the six gates, twelve rounds', rounds, rounds.dt);
{ let top = 0; for (let t = 0; t <= QW.TMAX; t += .25) top = Math.max(top, at(hop, t, far) - 1 / 8); ok(top < 1e-4, `the ordinary walker is never likelier in the farthest corner than anywhere (${top.toExponential(1)} above 1/8)`); }
{ QW.at(wave, 12, o); const p = [...o.p]; ok(p.indexOf(Math.max(...p)) === far && p[far] > .3, `at 12 the wave is brightest in the farthest corner, ${QW.bits(far)}: ${f2(p[far])}`); }
// the gates of one round against the exact turn of the same six moves together
{ const N = 8, H = new Float64Array(64); for (const g of G) for (let i = 0; i < N; i++) { const c = -g.theta / 2; if (g.type === 'RX') H[i * N + (i ^ 1 << g.qubits[0])] += c; else H[i * N + i] += c * g.qubits.reduce((s, q) => s * (i >> q & 1 ? -1 : 1), 1); } const E = QW.walk(H, QW.START); let w = 0; for (let r = 1; r <= 12; r++) { QW.at(E, r, o); const a = [...o.p]; QW.at(rounds, r * G.length, o); a.forEach((v, c) => { w = Math.max(w, Math.abs(v - o.p[c])); }); } ok(w < .06, `twelve rounds of the six gates stay within ${f2(w)} of the same moves made all at once`); }
ok(G.map(g => g.type + g.qubits.join('')).join(' ') === R.circuit.gates.map(g => g.type + g.qubits.join('')).join(' '), `the six gates are the authors', in their order: ${G.map(g => g.type + g.qubits.join('')).join(' ')}`);
// the folds: columns side by side, and the first and the last, differ in one digit; the two rows in the third
ok(COL.every((c, i) => M.pop(c ^ COL[(i + 1) % 4]) === 1) && new Set(COL).size === 4, `the columns ${COL.map(c => c.toString(2).padStart(2, '0')).join(', ')} and round again: one digit each time`);
{ const net = M.network(QW.DEFAULT); let inn = 0; for (let e = 0; e < net.m; e++) if (A.code[net.edges[2 * e]] === A.code[net.edges[2 * e + 1]]) inn++; ok(inn / net.m > .5 && inn / net.m < .6, `more than half of the threads stay inside a neighborhood: ${f2(inn / net.m)}`); ok(A.sizes.length === 8 && Math.min(...A.sizes) === Math.max(...A.sizes), `eight neighborhoods of ${A.sizes[0]} genes`); }
ok(A.cubeShare > .77 && A.cubeShare < .8, `nearly eighty percent of the traffic runs along the edges: ${f2(A.cubeShare)}`); ok(R.cubeShare === 61, 'sixty-one in the real network');
ok(Math.round(100 * A.errors[10]) === 7, `ten bricks leave seven percent: ${A.errors[10].toFixed(3)}`);
{ const n = M.order(A.c).slice(0, 10).map(k => M.name(k, 3)); ok(n.slice(0, 4).join() === 'I,X0,X1,X2' && n[4] === 'X1X0' && !/[XY]/.test(n[5]), `the voice's bricks in their order: ${n.join(' ')}`); }
ok(Math.abs(A.fits.odd.residual - 1 / 3) < .02 && Math.abs(R.residual.ours[2] - .5) < .03, `the quick moves lose about a third here (${f2(A.fits.odd.residual)}) and about half in the real network (${R.residual.ours[2]})`);
{ QW.at(rounds, rounds.n * rounds.dt, o); const p = [...o.p], s = QW.looks(p, 1000, 9), n = new Array(8).fill(0); s.forEach(c => n[c]++); ok(n.every((v, c) => Math.abs(v / 1000 - p[c]) < 4 * Math.sqrt(p[c] * (1 - p[c]) / 1000) + .002) && n[far] > 420 && n[far] < 500, `a thousand looks: ${n.join(', ')}; nearly half in ${QW.bits(far)}`); }
console.log(`${bad.length ? bad.length + ' failed' : 'all well'}, ${Date.now() - t0} ms`); process.exit(bad.length ? 1 : 0);
