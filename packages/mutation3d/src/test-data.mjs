// The story's numbers held against the first story's maths and the authors' test (packages/mutation/src/sets/mmath.js and data.js), the crowds in the three
// beds counted again, and the model file against what the sets ask of it. usage: node packages/mutation3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const ctx = vm.createContext({}); vm.runInContext(S('../../mutation/src/sets/data.js') + '\n' + S('../../mutation/src/sets/mmath.js') + '\nthis.D = MUT_DATA; this.M = MMATH;', ctx);
const { D, M } = ctx, T = JSON.parse(S('text.json')).strings, words = k => T[k].en, near = (a, b, d) => Math.abs(a - b) <= d, L4 = ['A', 'C', 'G', 'T'];
// the authors' test
const t = D.test; ok(t.n === 2000 && /two thousand attempts/i.test(words('test.b.say')) && t.pairs === 6 && /all six pairs/.test(words('test.b.say')), '2,000 attempts, six pairs');
ok(t.intact.indep === .10 && /one out of ten/.test(words('test.b.say')) && t.intact.exact === .20 && /two in ten/.test(words('test.c.say')) && t.intact.coupled === .43 && /more than four in ten/i.test(words('test.d.say')) && /too many/.test(words('test.d.say')), 'the shares: 10 % letter by letter, 20 % exact, 43 % linked (too many)');
for (const w of ['indep', 'exact', 'coupled']) { const c = M.crowd(w, t.intact[w], t.n, 3); let good = 0; for (let i = 0; i < t.n; i++) { let all = true; for (let k = 0; k < 6; k++) { const s = c.samples[i * 6 + k]; if (!M.ok(s >> 2, s & 3)) all = false; } if (all !== !!c.good[i]) bad.push('a stem lit against its letters'); if (all) good++; } ok(good === Math.round(t.intact[w] * t.n), `the bed "${w}": ${good} of ${t.n} have all their pairs, by their own letters`); }
// the shader's own rule for a pair (sets/fields.js), against the maths': a + b with A 0, C 1, G 2, T 3
{ let same = true; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const g = (a + b > 2.5 && a + b < 3.5) || (Math.min(a, b) > 1.5 && a + b > 4.5 && a + b < 5.5 && a !== b); if (g !== !!M.ok(a, b)) same = false; } ok(same, 'which pairs hold: the picture and the maths agree (A-T, C-G, G-T)'); }
for (const [k, s] of [...Object.entries(t.species), ['truth', t.truth]]) { const br = []; for (let i = 0; i < 6; i++) if (!M.ok(L4.indexOf(s.top[i]), L4.indexOf(s.bottom[i]))) br.push(i + 1); ok(br.join() === s.broken.join(), `${k}: its broken pairs are ${br.join(', ') || 'none'}`); }
// what linked letters cost
ok(M.combos(2) === 16 && /sixteen/.test(words('pairs.d.say')) && M.combos(3) === 64 && /sixty-four/.test(words('pairs.d.say')) && M.combos(10) === 1048576 && /more than a million/i.test(words('pairs.d.say')) && M.qubits(10) === 20 && /twenty/.test(words('pairs.e.say')), 'combinations 16, 64, 1,048,576; 20 needles for ten letters');
// the rule: big for big and small for small the easier swap (A-G and C-T), every start ends in the same mix, twelve turns
{ const m = M.model(M.DEFAULT), r = m.r, ts = Math.min(r[1], r[4]), tv = Math.max(r[0], r[2], r[3], r[5]); ok(ts > tv, `the easier swaps: ${ts} against ${tv} at most`); }
{ const end = [0, 1, 2, 3].map(l => Array.from(M.path(M.DEFAULT, l, 40))), d = Math.max(...end.map(e => Math.max(...e.map((v, i) => Math.abs(v - end[0][i]))))); ok(d < 1e-3 && near(end[0].reduce((a, b) => a + b, 0), 1, 1e-6), `whichever letter it starts with, the same mix in the end (${end[0].map(v => v.toFixed(2)).join(', ')})`); }
{ const g = M.circuit(M.DEFAULT, .45).gates.filter(q => q.part === 'turn').flatMap(M.decompose), n = k => g.filter(q => q.type === k).length; ok(M.angles(M.DEFAULT, .45).length === 12 && n('RY') === 12 && n('CNOT') === 12 && /a dozen turns, and a dozen links/.test(words('machine.c.say')), 'twelve turns and twelve links'); }
{ let far = 0; for (let l = 0; l < 4; l++) for (const x of [.05, .45, 1.6]) { const st = new Float64Array(16); st[l << 2] = 1; M.run(M.circuit(M.DEFAULT, x).gates, st); const p = M.path(M.DEFAULT, l, x); for (let c = 0; c < 4; c++) far = Math.max(far, Math.abs(st[(l << 2) | c] ** 2 - p[c])); } ok(far < 1e-12, 'the circuit the cams are cut from gives the rule\'s own chances'); }
// the tree the story grows
{ const seed = +S('sets/tree.js').match(/SEED = (\d+)/)[1], tr = M.familyTree(seed), n = tr.branches.reduce((a, b) => a + b.muts.length, 0); ok(tr.branches.length === 14 && tr.nodes.filter(q => q.tip >= 0).length === 8, `the tree: 14 branches, 8 tips, ${n} swaps`); ok(S('engine/e4_explore.js').includes(`familyTree(${seed})`), 'explore mode reads the same tree');
  let right = true; for (const B of tr.branches) { const s = [...tr.nodes[B.from].seq]; for (const m of [...B.muts].sort((a, b) => a.at - b.at)) { if (s[m.site] !== L4[m.from]) right = false; s[m.site] = L4[m.to]; } if (s.join('') !== tr.nodes[B.to].seq) right = false; } ok(right, 'every text is its parent\'s with the branch\'s swaps'); }
// every word the story asks for is there, and no line is left without its voice
const src = ['engine/e3_story.js', 'engine/e4_explore.js'].map(S).join('\n'), asked = [...src.matchAll(/\bT\('([a-z]+(?:\.[a-z0-9]+)*)'[,)]/gi)].map(m => m[1]).filter(k => !k.endsWith('.')); ok(asked.every(k => T[k]), `${asked.length} texts asked for by name, all there ${asked.filter(k => !T[k])}`);
const tl = JSON.parse(S('timeline.json')), lines = tl.ev.filter(e => e.what === 'line').map(e => e.line), SILENT = ['end.go', 'end.credits'], talk = lines.filter(l => !l.endsWith('.h') && !SILENT.includes(l)); ok(talk.every(l => T[l] && T[l + '.say']), `${talk.length} lines, each with its spoken words`);
ok(Math.abs(tl.narration.sync.at(-1)[1] - Math.max(...tl.chapters.map(c => c.b))) < .01, 'the voice\'s timing ends with the story');
// the model file: its head, its arrays inside it, small enough
const b = fs.readFileSync(path.join(here, '..', 'data', 'atoms.bin')), l = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + l)); ok(b.toString('utf8', 0, 4) === 'CEL1' && Array.isArray(h.counts) && h.counts.length === 13, `atoms.bin: ${(b.length / 1024).toFixed(0)} KB, 13 kinds of letter`);
{ const at = 8 + l + ((4 - (8 + l) % 4) % 4), A = h.arrays || {}, SZ = { int16: 2, uint8: 1, float32: 4, uint16: 2, int32: 4, uint32: 4, int8: 1 }; const over = Object.entries(A).filter(([, a]) => !SZ[a.t] || at + a.o + SZ[a.t] * a.n > b.length); ok(!over.length && Object.keys(A).length === 4, `${Object.keys(A).length} arrays, all inside the file`); }
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
