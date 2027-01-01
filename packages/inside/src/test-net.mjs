// The Network switch and its data, asked without a picture.   node packages/inside/src/test-net.mjs [-v]
// What must hold: at every place and width one network, two that change over, or a reason and a network to go to; the words of the cards keep to what the data say (hedged, every number counted); every link of a machine
// stands in the published map and none is left out, or (the arm's and the nerve ending's) has its own source beside it; every protein has a source for its place and stands in it; the body's, the cells' and the map's links are those of their givers.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url), V = process.argv.includes('-v'), pk = f => path.join(here, '..', '..', f), read = (f, name) => new Function(fs.readFileSync(pk(f), 'utf8') + ';return ' + name)();
const { NETMAP: N } = require('./sets/netmap.js'), { NETDATA: D } = require('./sets/netdata.js'); let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('NO  ' + t); } else if (V) console.log('ok  ' + t); };

// ---- the switch, at every place and every width
const PLACES = [['hall'], ['globe'], ['vienna'], ['liver'], ['heart'], ['heart', 'seam'], ['nose'], ['nose', 'nucleus'], ['nose', 'virus'], ['brain'], ['muscle'], ['muscle', 'nerve'], ['muscle', 'skin'], ['muscle', 'engine'], ['other', '', 'spleen']], BAN = /wiring|crosstalk|communicat|talk to|liver-specific|specific to|interactome|node\b|edge\b/i, met = new Set();
for (const [at, fork = '', organ = ''] of PLACES) {
  const p = { at, fork, organ }, id = at + (fork && '.' + fork); let whole = true, off = true, near = true, jump = 0, was = null, count = 0;
  for (let i = 0; i <= 1700; i++) {
    const w = 7.5 - i * .01, R = N.at(p, w), sum = R.on.reduce((s, x) => s + x[1], 0), M = Object.fromEntries(R.on); count = Math.max(count, R.on.length);
    if (sum > 1 + 1e-9 || (!R.off && sum <= 0) || R.on.some(([k, a]) => !N.NETS[k] || !(a > 0 && a <= 1))) whole = false;
    if (R.off) { if (!R.off.why || R.off.why.length > 130 || BAN.test(R.off.why)) off = false; const n = R.off.near; if (!n || !n.label || !N.at({ at: n.at, fork: n.fork, organ }, n.w).on.some(([k, a]) => k === n.net && a > .99)) near = false; }
    // (one that is there or not, by the clock of net_show.js, is never half; nor is the one it takes over from, there)
    if (R.on.some(([k, a]) => N.NETS[k].clock && a !== 1)) whole = false; const hard = [M, was || {}].some(o => Object.keys(o).some(k => N.NETS[k].clock));
    if (was && !hard) for (const k of new Set([...Object.keys(M), ...Object.keys(was)])) jump = Math.max(jump, Math.abs((M[k] || 0) - (was[k] || 0))); was = M; for (const [k, a] of R.on) if (a > .99) met.add(k);
  }
  ok(whole, `${id}: one whole network, two that change over, or a reason`); ok(off, `${id}: every reason is said, and short`); ok(near, `${id}: beside a reason a network that is really there`); ok(jump < .07 && count <= 2, `${id}: they change over softly (${jump.toFixed(3)} in a hundredth of a tenfold)`);
}
// (a network goes whole before the picture is of something else: the cell's map before the nucleus fills the view, the motors' before one motor does)
{ const left = (q, lw) => { const L = []; for (let w = lw; w > -9; w -= .01) for (const [k, a] of N.at(q, w + .30).on) if (a > 0) L.push(k); return [...new Set(L)]; };
  ok(!left({ at: 'liver' }, -5.55).includes('map'), 'liver: no map of the cell from -5.55 in'); ok(left({ at: 'liver' }, -5.55).join() === 'gene', 'liver: further in only the gene has one');
  for (const at of ['heart', 'muscle']) ok(!left({ at, fork: '' }, -6.58).length, `${at}: no network from -6.58 in: ${left({ at, fork: '' }, -6.58)}`); }
ok(Object.keys(N.NETS).every(k => met.has(k)), 'every network has a place: ' + Object.keys(N.NETS).filter(k => !met.has(k)).join(' '));
{ const c = [0, .3, .7, 1.4].map(N.come); ok(c[0].dim === 0 && c[3].dim === 1 && c[3].node === 1 && c[3].link === 1 && c[1].node > c[1].link && c[2].node > c[2].link, 'the light falls, then the nodes, then the links, in 1.4 s'); ok(N.go(0) === 1 && N.go(N.OUT) === 0, 'gone in .5 s'); }

// ---- the wings hang each network for as long as the switch speaks of it: whole where its share begins, whole where it ends
{ const SET = { cells: 'net_cells', touch: 'net_touch', map: 'net_map', gate: 'net_small', gene: 'net_small', synapse: 'net_small', heart: 'net_small', arm: 'net_small', ending: 'net_end', unit: 'net_unit', beat: 'net_beat', seam: 'net_seam', skin: 'net_skin', flu: 'net_flu', regions: 'net_regions' }, bad = [];
  for (const [at, fork = ''] of [['liver'], ['heart'], ['heart', 'seam'], ['brain'], ['nose', 'nucleus'], ['nose', 'virus'], ['muscle'], ['muscle', 'nerve'], ['muscle', 'skin']]) {
    const W = {}, L = {}; for (const m of fs.readFileSync(path.join(here, 'wings', at + '.mjs'), 'utf8').matchAll(/(net_\w+): \{ lw: \[([^\]]+)\]/g)) W[m[1]] = m[2].split(',').map(Number);
    for (let w = 0; w > -7.9; w -= .01) for (const [k] of N.at({ at, fork }, w).on) if (SET[k]) { L[k] = L[k] || [w - .3, 0]; L[k][1] = w - .3; }
    for (const k in L) { const d = W[SET[k]]; if (!d || L[k][0] > d[1] + .011 || L[k][1] < d[2] - .011) bad.push(at + ' ' + k); }
  }
  ok(!bad.length, 'a network is hung as long as the switch says it is on: ' + bad.join(', ')); }

// ---- the words: every number in them is one that was handed in
const F = { bundles: 119, own: 13, balls: 4, ways: 6, regions: 59, found: 53, pairs: 367, known: 181, atlas: 1071, airports: 3411, routes: 18913, shown: 907, direct: 163, scans: 641, cancer: 517, male: 59, organs: 13, links: 98123, less: 17, one: 443, stations: 449, under: 4, trams: 27, year: 2025, tints: [['U1', '#e0161e'], ['trams', '#dbb27a']], cells: 127, side: 613, reach: 23, fibres: 19, here: 7, muscles: 5, nerves: 3, all: 10777, people: 523, healthy: 211, p: '< .5', bold: 9, way: 8, others: 31, most: ['heart', 'lungs'], least: ['liver', 'lungs'], placed: 9811, drawn: 877, held: 1033, name: o => 'Liver', of: () => [['heart', 1]], say: () => [[true, 'more here, more there: heart']] };
for (const k of ['gate', 'gene', 'synapse', 'ending', 'arm', 'heart', 'seam', 'skin', 'flu']) F[k] = { nodes: 29, links: 53, ...(k === 'flu' ? { ours: 1021 } : {}) };
const given = new Set(Object.values(F).flatMap(v => (typeof v === 'number' ? [v] : v.nodes ? [v.nodes, v.links, v.ours] : [1])));
for (const k in N.NETS) for (const o of [{ organ: 'liver' }, { organ: 'liver', flu: true }, { organ: 'liver', deep: true }]) {
  const C = N.card(k, F, o), all = [C.title, ...C.lines, ...(C.keys || []).map(q => q[2]), C.count, C.is, C.source.split('\n').slice(0, -1).join(' ')].join(' '), nums = (all.replace(/H01|LRP4/g, '').match(/\d[\d,]*/g) || []).map(x => +x.replace(/,/g, '')).filter(x => x !== 100 && x !== 2014);   // (the year of the routes is their source's)
  ok(nums.every(x => given.has(x)), `${k}: no number typed by hand (${nums.filter(x => !given.has(x))})`); ok(!BAN.test(all) && !/signals?/i.test(all.replace('not signals', '')), `${k}: its words are hedged`); ok(C.source.length > 5, `${k}: its source is named`); ok(C.lines.join(' ').length < 236, `${k}: short enough for the panel (${C.lines.join(' ').length})`);
}

// ---- the heart's net of cells, and the beat that runs through it
{
  const { unpack } = await import('../../../tools/forms/models.mjs'), Z = unpack(fs.readFileSync(path.join(here, '..', 'data', 'ht_joints.bin'))), M = Z.meta, g = k => (Z.arrays[k].data || Z.arrays[k]), B = { cell: Float32Array.from(g('cell'), v => v * M.q), pair: g('pair'), way: Float32Array.from(g('way'), v => v * M.q) }, n = M.cells, m = M.joints, W = N.wave(B, 0), X = i => B.cell[3 * i], Y = i => B.cell[3 * i + 1];
  ok(B.cell.length === 3 * n && B.pair.length === 2 * m && B.way.length === 9 * m && W.cell.every(v => v < 1e5) && W.joint.every(v => v < 1e5), `beat: from our own cell the beat comes to each of the ${n} cells over each of the ${m} joints`);
  let on = true, side = 0; for (let j = 0; j < m; j++) { const a = B.pair[2 * j], b = B.pair[2 * j + 1], x = B.way[9 * j + 3]; if (a === b || !(X(a) < x && x < X(b))) on = false; side = Math.max(side, Math.abs(Y(a) - Y(b))); } ok(on && side < 60, `beat: a joint lies between the end of one cell and the beginning of the next (${side.toFixed(0)} um apart sideways at most)`);
  // (the beat keeps the measured speed along the cells; no cell is left behind by its neighbours; the muscle draws together only when what the stop shows is awake)
  const L = []; for (let i = 1; i < n; i++) if (Math.abs(X(i) - X(0)) > 150 && Math.abs(Y(i) - Y(0)) < .12 * Math.abs(X(i) - X(0))) L.push(Math.abs(X(i) - X(0)) / W.cell[i]); L.sort((a, b) => a - b); const along = L[L.length >> 1], s = N.slant(B, 0, W), pace = 1e6 * N.BEAT.speed / N.BEAT.slow; ok(Math.abs(along - 1) < .05 && s > 2.5 && s < 4.5, `beat: along the cells it runs as fast as measured (${along.toFixed(2)}), across ${s.toFixed(1)} times slower`);
  let late = 0; for (let i = 0; i < n; i++) if (Math.abs(X(i)) < 350 && Math.abs(Y(i)) < 300) late = Math.max(late, W.cell[i] / pace); ok(late < N.BEAT.pull[0] && N.BEAT.pull[1] < N.BEAT.rest[0] + .2 && N.BEAT.rest[1] < N.BEAT.every, `beat: what one sees at the stop is awake after ${late.toFixed(1)} s, then it pulls, then it rests`);
}

// ---- the town's: every line runs from stop to stop without a gap, the trains stay on it, and the ways of the card are the best there are, worked out here a second time and otherwise
{
  const { CITYNET } = require('./wings/citynet.js'), f = path.join(here, '..', 'data', 'net_city.bin'), z = zlib.gunzipSync(fs.readFileSync(f)), n = z.readUInt32LE(4), Z = JSON.parse(z.toString('utf8', 8, 8 + n)).tables, T = {}; for (const k in Z) if (Z[k].$) { const [o, m, is] = Z[k].$, K = { s16: Int16Array, u16: Uint16Array, s32: Int32Array }[is], s = z.byteOffset + Math.ceil((8 + n) / 4) * 4 + o; T[k.slice(4)] = new K(z.buffer.slice(s, s + m * K.BYTES_PER_ELEMENT)); }
  const J = Z['net.city'], C = CITYNET.open(J, T), F = C.facts(); ok(fs.statSync(f).size < 6e4, `the town's file is small (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`); ok(F.under === 5 && F.trams > 25 && F.stations === J.names.length && new Set(J.names).size === J.names.length, `the town: ${F.stations} stations, each name once, ${F.under} underground lines, ${F.trams} trams`);
  const seq = b => b.way.map(w => { const l = C.L(Math.abs(w) - 1); return w > 0 ? [l.a, l.b] : [l.b, l.a]; }), gaps = [], NX = Array.from({ length: C.n }, () => []); C.lines.forEach((l, k) => l.both.forEach(b => { const S = seq(b); S.forEach(([p, q], i) => { if (i && S[i - 1][1] !== p && C.who[S[i - 1][1]] !== C.who[p]) gaps.push(l.name); const s = C.who[p], t = C.who[q]; if (s !== t) NX[s].push([k, t]); }); })); ok(!gaps.length, `the town: no line has a gap: ${gaps}`);
  // (backwards from our station, change by change: with none the lines through it, with one more every line that crosses what was reached)
  const best = Array.from({ length: C.n }, () => null), back = Array.from({ length: C.n }, () => []); NX.forEach((L, s) => L.forEach(([k, t]) => back[t].push([k, s]))); best[C.home] = [0, 0]; const cost = new Map(); let front = C.of[C.home].map(k => [C.home, k, 0]); for (let ch = 0; ch < 6 && front.length; ch++) {
    const near = new Map(front.map(([s, k, d]) => [s + ' ' + k, d])), Q = front.slice(); while (Q.length) { Q.sort((a, b) => b[2] - a[2]); const [s, k, d] = Q.pop(); if (near.get(s + ' ' + k) < d || (cost.has(s + ' ' + k) && cost.get(s + ' ' + k)[0] < ch)) continue; cost.set(s + ' ' + k, [ch, d]); if (!best[s]) best[s] = [ch, d]; else if (best[s][0] === ch && best[s][1] > d) best[s][1] = d; for (const [q, p] of back[s]) if (q === k && !(near.get(p + ' ' + k) <= d + 1)) { near.set(p + ' ' + k, d + 1); Q.push([p, k, d + 1]); } }
    front = []; for (let s = 0; s < C.n; s++) if (best[s] && best[s][0] === ch) for (const k of C.of[s]) if (!cost.has(s + ' ' + k)) front.push([s, k, best[s][1]]); }
  const off = C.names.filter((_, s) => { const w = C.way(s); return !best[s] || w.changes !== best[s][0] || w.stops !== best[s][1] || w.legs.length !== (s === C.home ? 0 : w.changes + 1); }); ok(!off.length, `the town: ${off.length} of the ${C.n} ways are not the best: ${off.slice(0, 6).map(n => { const s = C.names.indexOf(n), w = C.way(s); return n + ' ' + [w.changes, w.stops] + ' not ' + best[s]; }).join('; ')}`);
  ok(C.names.every((_, s) => { const g = C.way(s).go; let at = -1; return g.every(([c, d]) => { const l = C.L(c), a = d > 0 ? l.a : l.b, fine = at < 0 || at === a || C.who[at] === C.who[a]; at = d > 0 ? l.b : l.a; return fine; }); }), 'the town: every way is lit without a gap');
  const R = CITYNET.run(C, () => 0), o = new Float32Array(8 * R.n), q = new Float32Array(8 * R.n), P = []; for (let i = 0; i < C.xy.length / 2; i++) P.push([C.xy[2 * i] / 2, -C.xy[2 * i + 1] / 2]); let far = 0; R.put(7.3, o); for (let k = 0; k < R.n; k++) if (o[8 * k + 3] > 0) far = Math.max(far, Math.min(...P.map(p => Math.hypot(p[0] - o[8 * k], p[1] - o[8 * k + 2])))); ok(far < 900, `the town: ${R.n} trains, each on its line (${Math.round(far)} m from a corner at most)`); R.put(99, o); R.put(7.3, q); R.put(99, q); ok(o.every((v, i) => v === q[i]), 'the town: where a train is follows from the time alone');
  const at = 'vienna.mjs', d = (fs.readFileSync(path.join(here, 'wings', at), 'utf8').match(/lines: \{ lw: \[([^\]]+)\]/) || ['', ''])[1].split(',').map(Number), on = []; for (let w = 6; w > 2; w -= .01) if (N.at({ at: 'hall' }, w).on.some(([k]) => k === 'city')) on.push(w - .3); ok(on[0] < d[1] + .011 && on[on.length - 1] > d[2] - .011, `the town's lines are hung while the switch says so (${on[0].toFixed(2)} to ${on[on.length - 1].toFixed(2)})`);
}

// ---- the body and the liver's cells, against their givers
{
  const P = read('pet/src/sets/data.js', 'PET_DATA'), full = P.nets.find(n => n.id === 'full'), B = D.body; ok(B.links.length === full.edges.length && full.edges.every(([a, b, r], i) => B.organs[B.links[i][0]] === a && B.organs[B.links[i][1]] === b && B.links[i][2] === r), `the body's ${B.links.length} links are the published ones`);
  ok(['w', 'm'].every(w => B.organs.every(o => (B[w].at[o] || []).length === 3)), 'every organ has its one ball in both figures'); ok(['w', 'm'].every(w => B[w].links.length === B.links.length && B[w].links.every((p, k) => p.length === 9 && [0, 1].every(e => { const q = B[w].at[B.organs[B.links[k][e]]]; return Math.hypot(p[8 * e][0] - q[0], p[8 * e][1] - q[1]) < 1.5; }))), 'every link runs from ball to ball in both');
  ok(B.people < B.scans && B.healthy + B.cancer === B.scans, 'who was scanned adds up'); ok(B.links.filter(l => Math.abs(l[2]) >= N.STRONG).length >= 5, 'some links are strong enough to stand out');
  const T = read('topo/src/sets/data.js', 'TOPO_DATA'), C = D.cells, key = new Set(); for (let i = 0; i < T.patch.edges.length; i += 3) key.add(T.patch.edges[i] + '-' + T.patch.edges[i + 1]); let real = true; for (let i = 0; i < C.links.length; i += 3) if (!key.has(C.links[i] + '-' + C.links[i + 1])) real = false;
  ok(real && C.pts.length === T.patch.pts.length, `the liver's ${C.pts.length / 2} cells and ${C.links.length / 3} lines are those of the tissue story`);
}
// ---- the six machines, against the map
{
  const P = require('../../ppicell/src/sets/pdata.js'), id = new Map(P.sym.map((s, i) => [s, i])), has = new Map(); for (let e = 0; e < P.E; e++) if (P.contact(e)) has.set(Math.min(P.la[e], P.lb[e]) + '-' + Math.max(P.la[e], P.lb[e]), e);
  const lone = (k, S, J) => { const L = S.nodes.filter((q, i) => !S.links.some(l => l[0] === i || l[1] === i)).map(q => q[0]); ok(L.every(s => (J[k].alone || []).includes(s)), `${k}: nobody stands alone unasked: ${L}`); };
  const J = JSON.parse(fs.readFileSync(path.join(here, 'models', 'net_small.json'), 'utf8'));
  // (whose UniProt entry was read, 31 December 2026: there a paper stands beside the sentence, or the database of experiments lists the pair; ending and arm: not read yet)
  const OWN = { seam: ['DSG2-PKP2', 'DSP-PKP2', 'DSC2-JUP', 'CTNNA3-PKP2', 'CDH2-CTNND1', 'CTNNA1-CTNNB1', 'CTNNA3-CTNNB1', 'CTNNA1-VCL', 'GJA1-TJP1', 'ANK3-SCN5A', 'SCN1B-SCN5A'], skin: ['beta-DAG1-DMD', 'DMD-DTNA', 'DMD-SNTA1', 'DMD-SNTB1', 'DES-PLEC'], flu: ['PB1-PB2', 'PA-PB1'] };
  for (const k in D.small) {
    const S = D.small[k], n = S.nodes.length;
    if (OWN[k]) { const by = J[k].links.filter(l => /^UniProt/.test(l[2])).map(l => l.slice(0, 2).join('-')).filter(l => !OWN[k].includes(l)); ok(!by.length, `${k}: a link whose word is UniProt's rests on an experiment of its own (read the entry: a sentence that ends "By similarity" is not one): ${by}`); }
    if (J[k].links) {
      // (each link by the word of its own source)
      const at = new Map(S.nodes.map((q, i) => [q[0], i])), key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b), mine = new Map(S.links.map(l => [key(l[0], l[1]), l[3]])); ok(at.size === n && mine.size === S.links.length && S.links.length === J[k].links.length, `${k}: each protein and each link once`);
      ok(J[k].links.every(([a, b, by]) => mine.get(key(at.get(a), at.get(b))) === by && /^(UniProt [A-Z]\d\w{4,8}|Complex Portal CPX-\d+|PubMed \d{7,8})$/.test(by)), `${k}: all ${S.links.length} links have a source`);
      const both = J[k].links.filter(([a, b]) => id.has(a) && id.has(b) && has.has(key(id.get(a), id.get(b)))).length; if (V) console.log(`    (${both} of them are in the map of the other machines too)`);
    } else {
    const at = S.nodes.map(q => id.get(q[0])); ok(at.every(i => i !== undefined) && new Set(at).size === n, `${k}: all ${n} proteins are in the map, each once`);
    const link = (a, b) => Math.min(at[a], at[b]) + '-' + Math.max(at[a], at[b]), mine = new Set(S.links.map(([a, b]) => link(a, b))), no = S.links.filter(l => !has.has(link(l[0], l[1])) && !(J[k].more || []).some(([x, y, by]) => l[3] === by && [x, y].includes(S.nodes[l[0]][0]) && [x, y].includes(S.nodes[l[1]][0]))); ok(!no.length, `${k}: all ${S.links.length} links are in the map ${no.map(([a, b]) => S.nodes[a][0] + '-' + S.nodes[b][0])}`);
    let left = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (has.has(link(a, b)) && !mine.has(link(a, b))) left++; ok(!left, `${k}: none of theirs is left out (${left})`);
    }
    lone(k, S, J); ok(S.nodes.every(q => N.ROOMS[k][q[7]]), `${k}: every room has a colour`); { const C = N.card(k, F, {}); ok(C.dots.length > 2 && C.dots.every(d => /^#/.test(d[0])) && new Set(C.dots.map(d => d[0])).size === new Set(S.nodes.map(q => N.ROOMS[k][q[7]])).size, `${k}: the card says what each colour means`); }
    { const at = new Map(S.nodes.map((q, i) => [q[0], i])), Q = N.PLAIN[k], W = N.PATH[k], held = (a, b) => S.links.some(l => (l[0] === at.get(a) && l[1] === at.get(b)) || (l[0] === at.get(b) && l[1] === at.get(a))); ok(Object.keys(Q).every(c => at.has(c)) && Object.values(Q).every(w => w.length <= 24) && Object.keys(Q).length <= 8, `${k}: a handful have plain names`);
      if (W) ok(W.who.every(c => at.has(c) && Q[c]) && W.also.every(c => at.has(c)) && W.who.every((c, i) => !i || held(W.who[i - 1], c) !== W.over.includes(i)), `${k}: each step of its path is a link of the map, or drawn as one that goes over others`); }
    ok(S.nodes.every(q => /^PubMed \d{5,8}$|^UniProt \w{6,10}$/.test(q[2]) && q[1].length > 20), `${k}: everybody's place has a source and words`);
    const gap = J[k].gap, tight = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.hypot(S.nodes[a][3] - S.nodes[b][3], S.nodes[a][4] - S.nodes[b][4]) < .45 * gap) tight.push(S.nodes[a][0] + '-' + S.nodes[b][0]); ok(!tight.length, `${k}: nobody stands on another ${tight}`);
  }
}
// ---- at the closest width of its way every ball with a name is in the picture, and behind neither the panel nor the scale
{
  // (seen from the seat in a headset: the net's frame in view units there, measured with src/look.mjs --headset on 31 December 2026, and the key of the way it was measured at. A key that is not there any more: measure anew. The boards and the picture: view units, at the seat's distance)
  const SEAT = 2.8, BOARDS = [[-3.58, -2.59, -1.25, -.01], [1.18, -2.82, 1.97, -.6]], PIC = [-2.1, -1.8, 2.1, 1.9], AT = {
    seam: ['heart', '[-6.75, SEAM(.06, .11, 0), -15, 28]', [.0047276, .0010096, -.0028729, -.0015176, .0053807, -.00060638, .00264, .0012851, .004796, -.11672, -.93281, .23908]],
    skin: ['muscle', '[-7.05, SK(-.010, .004, .002), ...from(8, -16)], [-7.45, SK(-.003, -.002, .004), ...from(8, -14)]', [-.000018746, .022183, .0030137, -.020579, .0011695, -.0087368, -.0088147, -.0027776, .020391, -.033702, -.13951, -.071951]],
    flu: ['nose', '[-7.45, at(18 * NM, 80 * NM, -20 * NM), 8]', [.028184, 0, 0, 0, .028182, -.00027827, 0, .00027827, .028182, -.50149, .029711, -.079863]] };
  for (const k in AT) {
    const [way, key, m] = AT[k], S = D.small[k], out = []; ok(fs.readFileSync(path.join(here, 'ways', way + '.js'), 'utf8').includes(key), `${k}: its way still ends where the view was measured`);
    S.nodes.forEach((q, i) => { if (!N.PLAIN[k][q[0]]) return; const p = S.close ? S.close.at[i] : q.slice(3, 6), v = [0, 1, 2].map(j => m[j] * p[0] + m[3 + j] * p[1] + m[6 + j] * p[2] + m[9 + j]), f = SEAT / (SEAT - v[2]), x = v[0] * f, y = v[1] * f; if (V) console.log(`    ${k} ${q[0]} ${x.toFixed(2)} ${y.toFixed(2)}`); if (x < PIC[0] || x > PIC[2] || y < PIC[1] || y > PIC[3] || BOARDS.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) out.push(q[0]); });
    ok(!out.length, `${k}: at the closest width every ball with a name is where one can look at it: ${out}`);
  }
}
// ---- the map of proteins
{
  const { unpack } = await import('../../../tools/forms/models.mjs').catch(() => ({})), f = path.join(here, '..', 'data', 'net_map.bin'); ok(fs.existsSync(f) && fs.statSync(f).size < 1.2e6, `the map's file is there (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`);
  if (unpack) {
    const Z = unpack(fs.readFileSync(f)), M = Z.meta || Z.header || {}, A = Z.arrays || Z; const g = k => { const v = A[k]; return v && v.data ? v.data : v; }, names = new TextDecoder().decode(g('names')).split('|'), links = g('links'), m = g('kinds').length, a = [], b = []; for (let i = 0, p = 0; i < names.length; i++) { let last = i; for (;;) { let d = 0, s = 0, c; do { c = links[p++]; d |= (c & 127) << s; s += 7; } while (c > 127); if (!d) break; last += d; a.push(i); b.push(last); } }
    const P = require('../../ppicell/src/sets/pdata.js'), id = new Map(); P.sym.forEach((s, i) => { if (P.pl[i] & 8191) id.set(s, i); }); const has = new Set();      // (two names stand for two genes each; only one of either has an address)
    for (let e = 0; e < P.E; e++) if (P.contact(e)) has.add(Math.min(P.la[e], P.lb[e]) * 1e5 + Math.max(P.la[e], P.lb[e])); const key = i => { const x = id.get(names[a[i]]), y = id.get(names[b[i]]); return Math.min(x, y) * 1e5 + Math.max(x, y); };
    ok(a.length === m && a.every((_, i) => has.has(key(i))), `the cell's ${m} links are all in the map`);
    const home = g('home'); ok(names.every((s, i) => P.pl[id.get(s)] >> home[i] & 1), 'every protein stands at one of its own addresses');
    const W = N.WAY.who.map(q => id.get(q[0])), kinds = g('kinds'), sure = new Map(a.map((_, i) => [key(i), i])), many = v => { let c = 0; for (; v; v &= v - 1) c++; return c; }; ok(W.every(i => i !== undefined) && W.every((x, i) => { if (!i) return true; const l = sure.get(Math.min(W[i - 1], x) * 1e5 + Math.max(W[i - 1], x)); return l !== undefined && many(kinds[l]) >= 3; }), 'each step of the message in the cell is a link of the map, by three kinds of evidence'); ok(N.WAY.who.every(q => (q[0] + ': ' + q[1]).length <= 24), 'its names are short');
  }
}
// ---- the brain's regions and bundles: an average only, the rule asked anew, and that it lies the right way round in our brain
{
  const { unpack } = await import('../../../tools/forms/models.mjs'), f = path.join(here, '..', 'data', 'net_regions.bin'), Z = unpack(fs.readFileSync(f)), M = Z.meta, of = k => Z.arrays[k].data || Z.arrays[k], Q = of('str'), who = of('who'), B = of('ball'), L = M.links, n = M.n, S = who.length, nb = M.names.length, W = N.REGIONS, name = i => M.names[i] + (M.side[i] < 0 ? ' L' : M.side[i] > 0 ? ' R' : '');
  ok(fs.statSync(f).size < 1.2e6, `the brain's file is small (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`); ok(Object.keys(M).sort().join() === 'atlas,drawn,found,known,links,n,names,own,pairs,people,regions,sheet,side,step' && Object.keys(Z.arrays).sort().join() === 'ball,str,who', 'the brain: only averages are in the file, nothing of one person');
  const own = L.filter(l => l[3] > 0 && !l[6]), loops = L.filter(l => l[6]), more = L.filter(l => !l[3]), dens = own.map(l => l[2]), key = ([a, b]) => Math.min(a, b) + '-' + Math.max(a, b), R = new Set([...own, ...loops].flatMap(l => [l[0], l[1]])); ok(own.length === M.drawn && R.size === M.regions && new Set(L.map(key)).size === L.length && L.every(l => l[0] !== l[1]), `the brain: ${own.length} bundles between ${R.size} regions, each once`);
  ok(own.every(l => l[3] >= M.found && l[3] <= M.people) && M.drawn <= M.known && M.known <= M.pairs, `the brain: every bundle is found in at least ${M.found} of the ${M.people}`);
  // (the rule: the hundred densest, and of the rest only what is one of some region's own two densest, or a way of speech)
  { const D = own.slice().sort((a, b) => b[2] - a[2]), top = i => D.filter(l => l[0] === i || l[1] === i).slice(0, 2), talk = l => /^(parsopercularis superiortemporal|superiortemporal parsopercularis|parsopercularis supramarginal|supramarginal parsopercularis)$/.test(M.names[l[0]] + ' ' + M.names[l[1]]); ok(D.slice(100).every(l => top(l[0]).includes(l) || top(l[1]).includes(l) || talk(l)), `the brain: past the hundredth only a region's own two strongest, and speech (${D.length - 100})`); ok(Math.min(...dens) > 0, 'the brain: no bundle without its strength'); }
  // (what everybody who knows a brain looks for: speech is joined to understanding, and what sees first to what sees further)
  { const i = (k, s) => M.names.findIndex((q, j) => q === k && M.side[j] === s), J = (a, b, s) => L.find(l => key(l) === key([i(a, s), i(b, s)])), T = J('parsopercularis', 'superiortemporal', -1); ok(T && !T[6] && T[5] === 'AF_L' && T[3] >= M.found, 'the brain: "Speaks" and "Understands speech" are joined, by the atlas\'s own arch'); ok([-1, 1].every(s => J('pericalcarine', 'lateraloccipital', s) && J('transversetemporal', 'superiortemporal', s) && J('superiortemporal', 'supramarginal', s)), 'the brain: "Sees" is joined to "Sees shapes", "Hears" to "Understands speech"');
    ok(loops.length === M.own && loops.every(l => l[3] >= 67 && l[5] === 'ours' && M.side[l[0]] === M.side[l[1]]), `the brain: ${loops.length} short loops are ours, each found in 67 of the ${M.people} or more`); }
  ok(more.length === 4 && more.every(l => { const a = M.names[l[0]] + ' ' + M.names[l[1]]; return a === 'precentral stem' || (/cerebellum/.test(a) && /superiorfrontal/.test(a) && M.side[l[0]] === -M.side[l[1]]); }), 'the brain: four ways more, from the hands down and from the little brain across');
  // (each thread runs from one of its balls to the other, and turns nowhere back)
  let far = 0, kink = 1; let arch = 0; for (let s = 0; s < S; s++) { if (who[s] === 255) { arch++; continue; } const l = L[who[s]], at = i => [0, 1, 2].map(c => Q[3 * (s * n + i) + c] * M.step), d = (p, i) => Math.hypot(p[0] - B[3 * i], p[1] - B[3 * i + 1], p[2] - B[3 * i + 2]), p = at(0), q = at(n - 1); far = Math.max(far, Math.min(Math.max(d(p, l[0]), d(q, l[1])), Math.max(d(p, l[1]), d(q, l[0])))); for (let i = 1; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - b[k]); kink = Math.min(kink, u.reduce((o, x, k) => o + x * v[k], 0) / Math.max(1e-6, Math.hypot(...u) * Math.hypot(...v))); } }
  ok(far < 17 && arch === M.sheet && arch > 40, `the brain: ${S - arch} threads, each from about the one ball to about the other (${far.toFixed(1)} mm), ${arch} of the bridge`); ok(kink > -.5, `the brain: no thread turns back on itself (${kink.toFixed(2)})`); ok(L.every((l, k) => { let c = 0; for (const w of who) if (w === k) c++; return c === l[4] && c >= 6; }), 'the brain: every bundle has its threads');
  // (which way round: the person's left is +x, up +y, the face +z, as in models/organs_brain)
  { const i = (k, s) => M.names.findIndex((q, j) => q === k && M.side[j] === s), P = (k, s) => { const j = i(k, s); return [B[3 * j], B[3 * j + 1], B[3 * j + 2]]; }, all = [...Array(nb).keys()], side = all.every(j => !M.side[j] || Math.sign(B[3 * j]) === -M.side[j]); ok(side, 'the brain: left is left: ' + all.filter(j => M.side[j] && Math.sign(B[3 * j]) !== -M.side[j]).map(name));
    for (const s of [1, -1]) { const eye = P('pericalcarine', s), hand = P('precentral', s), felt = P('postcentral', s), ear = P('transversetemporal', s), plan = P('rostralmiddlefrontal', s), low = P('cerebellum', s); ok(eye[2] < felt[2] && felt[2] < hand[2] && hand[2] < plan[2] && hand[1] > ear[1] && low[1] < ear[1] && low[2] < ear[2], `the brain: front, back, top and bottom, ${s < 0 ? 'left' : 'right'}`); }
    // (a bundle through the bridge between the halves is red, a long one within a half is not: the colour is the way it runs. One or two go over it aslant)
    const way = k => { let x = 0, a = 0; for (let s = 0; s < S; s++) if (who[s] === k) { let m = 1; for (let i = 1; i < n - 1; i++) if (Math.abs(Q[3 * (s * n + i)]) < Math.abs(Q[3 * (s * n + m)])) m = i; const u = [0, 1, 2].map(c => Q[3 * (s * n + m + 1) + c] - Q[3 * (s * n + m - 1) + c]); x += Math.abs(u[0]); a += Math.hypot(...u); } return x / a; }, cc = own.map((l, k) => [k, l]).filter(([, l]) => M.side[l[0]] * M.side[l[1]] < 0); ok(cc.length > 5 && cc.every(([k]) => way(k) > .5) && cc.filter(([k]) => way(k) > .8).length >= .9 * cc.length, `the brain: ${cc.length} bundles cross from side to side, and run so where they do (${Math.min(...cc.map(([k]) => way(k))).toFixed(2)})`); ok(own.every(l => (/_[LR]$/.test(l[5]) ? M.side[l[0]] === M.side[l[1]] && (l[5].slice(-1) === 'L') === (M.side[l[0]] < 0) : M.side[l[0]] !== M.side[l[1]])), 'the brain: a bundle of one half joins regions of that half');
  }
  // (the words)
  for (let i = 0; i < nb; i++) { const [a, b] = W.say(M.names[i], M.side[i] || 1); ok(a && b && a.length <= 26 && b.length <= 100 && !BAN.test(a + b) && !/undefined|\{/.test(a + b), `the brain: ${name(i)} has its words`); }
  ok(W.first.length === 9 && W.first.every(([k, s]) => { const i = M.names.findIndex((q, j) => q === k && M.side[j] === s); return i >= 0 && L.some(l => l[0] === i || l[1] === i); }), 'the brain: the nine named at rest have bundles');
  { const Q = ['parsopercularis', 'superiortemporal']; ok(Q.every(k => W.say(k, -1)[0] !== W.say(k, 1)[0]), 'the brain: speech is said of the left half alone'); }
}
// ---- the finger
{
  { const R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), n = 4000, Q = new Float32Array(3 * n).map((_, i) => (R() - .5) * (i % 3 === 2 ? 6 : 24)), B = (g => { let r; do r = g.next(); while (!r.done); return r.value; })(N.balls(Q, n, 2.5)); let same = 0; for (let k = 0; k < 400; k++) { const o = [(R() - .5) * 30, (R() - .5) * 30, 20 * (R() - .2)], d = [R() - .5, R() - .5, -R()]; same += N.pick(o, d, Q, n, .02) === N.pick(o, d, Q, n, .02, null, B); } ok(same === 400 && B.list.length === n, 'by the balls the finger finds the same node as by asking each'); }
  const P = [0, 0, -2, .1, 0, -1, 0, .5, -3], G = N.graph(3, [0, 0], [1, 2]); ok(N.pick([0, 0, 0], [0, 0, -1], P, 3) === 0 && N.pick([0, 0, 0], [.1, 0, -1], P, 3) === 1 && N.pick([0, 0, 0], [0, 0, 1], P, 3) === -1, 'the finger finds the nearest, and none behind it'); const p = N.partners(G, 0); ok(p.all === 2 && G.deg[1] === 1, 'partners');
}
// ---- the arm: its nerves and muscles, and the fibres of one nerve cell
{
  const L = D.limb, kind = Object.fromEntries(L.nodes.map(q => [q[0], q[3]])); ok(L.nodes.every(q => /^PubMed \d{7,8}$/.test(q[4]) && q[2].length > 20), 'limb: every nerve and muscle has words and a source');
  ok(L.links.every(([a, b, k, by]) => /^PubMed \d{7,8}(, \d{7,8})*$/.test(by) && (k > 0 ? kind[a] === 'nerve' && kind[b] !== 'nerve' : [kind[a], kind[b]].sort().join() === 'bends,stretches')), 'limb: a nerve drives a muscle, and those that bend pull against the one that stretches'); ok(L.nodes.every(q => kind[q[0]] === 'nerve' || L.links.filter(l => l[2] > 0 && l[1] === q[0]).length === 1), 'limb: one nerve to each muscle');
  const u = D.unit; let near = 1e9; for (let i = 0; i < u.at.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot(u.at[i][0] - u.at[j][0], u.at[i][2] - u.at[j][2])); ok(u.at.length === 209 && u.here > 0 && u.here < 40 && near > 100, `unit: ${u.at.length} fibres as measured, ${u.here} of them in the one bundle, none beside another: the nearest two lie ${Math.round(near)} thousandths of a millimetre apart, a fibre is fifty thick`); ok(u.tips.length === u.at.length - u.here && u.tree.filter(q => q[0] === 1).length === u.tips.length && Math.max(...u.tree.map(q => q[0])) === u.at.length, 'unit: every fibre hangs on the one branch, and the branch carries them all');
}
console.log(bad ? `${bad} wrong` : 'the networks: all as they should be'); process.exit(bad ? 1 : 0);
