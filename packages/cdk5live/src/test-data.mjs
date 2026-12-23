// The story's numbers counted again from the map's own data (packages/cdk5/src/sets), and the model files held against what the sets ask of
// them. usage: node packages/cdk5live/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const ctx = vm.createContext({ atob, Buffer }); vm.runInContext(S('../../cdk5/src/sets/data.js') + '\n' + S('../../cdk5/src/sets/cdata.js') + '\n' + S('sets/data.js') + '\nthis.C = CDATA; this.N = NEURON_DATA;', ctx);
const C = ctx.C, N = ctx.N, F = N.facts, T = JSON.parse(S('text.json')).strings, words = k => T[k].en, P = [...N.partners];
// the numbers
let links = 0; for (let i = 0; i < C.n; i++) links += C.deg(i);
ok(F.n === C.n && C.sym.length === C.n && F.n === 16376, `${F.n} proteins`);
ok(F.partners === P.length && P.every(p => C.linked(p, C.cdk5)) && !P.includes(C.cdk5) && new Set(P).size === 205, `${F.partners} partners of CDK5, each a link of the data`);
ok(/two hundred and five/i.test(words('map.c.say')) && /sixteen thousand/i.test(words('map.a.say')), 'the voice says the same: sixteen thousand, two hundred and five');
const pk = C.terms.find(t => /^parkinson/i.test(t.name)), have = P.filter(p => pk.genes.includes(p)).length, an = i => C.dis(i), all = [...Array(C.n).keys()].filter(an).length, exp = P.filter(an).length * pk.n / all;
ok(F.park === have && have === 9, `${have} partners tied to Parkinson's disease`);
ok(Math.abs(F.parkExp - exp) < .12, `chance would give ${exp.toFixed(2)} (the authors' count: ${F.parkExp.toFixed(2)})`);
const near = [...C.diseases.near].slice(0, 30), of = near.filter(i => C.termsOf(i).some(j => /lissencephal|hydranencephal|microcephal|pontocerebellar/i.test(C.terms[j].name))).length; ok(of >= 15, `${of} of CDK5's 30 nearest on the landscape are tied to a brain that does not fold or grow as it should`);
// every word the story asks for is there, and no line is left without its voice
const src = ['engine/e3_story.js', 'engine/e4_explore.js'].map(S).join('\n'), asked = [...src.matchAll(/\bT\('([a-z]+(?:\.[a-z0-9]+)*)'[,)]/gi)].map(m => m[1]).filter(k => !k.endsWith('.')); ok(asked.every(k => T[k]), `${asked.length} words asked for by name, all there${asked.filter(k => !T[k]).map(k => ' ' + k)}`);
const tl = JSON.parse(S('timeline.json')), lines = tl.ev.filter(e => e.what === 'line').map(e => e.line); const SILENT = ['end.go', 'end.credits'];   // (the button and the credits: shown, not read out)
const talk = lines.filter(l => !l.endsWith('.h') && !SILENT.includes(l)); ok(talk.every(l => T[l] && T[l + '.say']), `${talk.length} lines, each with its spoken words`);
{ const own = [...S('engine/e3_story.js').matchAll(/data-line="([a-z.]+)"/g)].map(m => m[1]), all = own.concat(talk.filter(l => !own.includes(l))); ok(SILENT.every(l => lines.includes(l) && own.includes(l)) && new Set(lines).size === lines.length && new Set(all).size === all.length && !own.some(l => talk.includes(l)), 'the button and the credits have a line of their own each, and no line is there twice (two under one name: only the last one ever shows)'); }
ok(tl.narration.sync.length > 2 && Math.abs(tl.narration.sync.at(-1)[1] - Math.max(...tl.chapters.map(c => c.b))) < .01, 'the voice\'s timing ends with the story');
// the model files: their heads, their sizes, no broken number
const dir = path.join(here, '..', 'data'), KIND = { int16: 2, uint8: 1, float32: 4, uint16: 2, int32: 4, uint32: 4, int8: 1 }; let mb = 0;
// (a mesh's corners as sets/look.js reads them: how far behind or before the next new one, 7 bits a byte)
const corners = (b, at, m) => { const a = new Uint32Array(m.i); let p = at + m.ix, hi = 0; for (let i = 0; i < m.i; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); a[i] = x; if (x >= hi) hi = x + 1; } return p === at + m.ix + m.ib ? a : null; };
for (const f of fs.readdirSync(dir)) { const b = fs.readFileSync(path.join(dir, f)), l = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + l)); mb += b.length; const end = b.length - 8 - l, M = Object.entries(h.meshes || {}), off = M.filter(([, m]) => { if (m.i % 3 || m.ix + m.ib > end) return true; const a = corners(b, 8 + l, m); let top = -1; if (a) for (const x of a) if (x > top) top = x; return top !== m.n - 1; }).map(x => x[0]), short = Object.entries(h.arrays || {}).filter(([, a]) => a.o + a.n * KIND[a.t] > end).map(x => x[0]);
  ok(M.length > 0 && !off.length && !short.length && b.length < 16 << 20, `${f}: ${M.length} meshes, ${Math.round(M.reduce((n, [, m]) => n + m.i / 3, 0))} triangles, every corner there, ${(b.length / 1048576).toFixed(1)} MB${off.concat(short).map(k => ' ' + k)}`); }
for (const f of ['brain', 'neuron', 'wood', 'synapse', 'cone', 'track']) ok(fs.existsSync(path.join(dir, f + '.bin')) && fs.existsSync(path.join(dir, f + '_hi.bin')), `${f}: a light file and a fine one`);
ok(mb < 64 << 20, `${(mb / 1048576).toFixed(1)} MB of models`);
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
