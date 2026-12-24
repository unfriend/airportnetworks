// The story's numbers counted again from the study's own data (packages/pet/src/sets/data.js), and the model files held against what the sets ask
// of them. usage: node packages/pet3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const ctx = vm.createContext({}); vm.runInContext(S('../../pet/src/sets/data.js') + '\nthis.D = PET_DATA;', ctx);
const D = ctx.D, N = Object.fromEntries(D.nets.map(n => [n.id, n])), T = JSON.parse(S('text.json')).strings, words = k => T[k].en, r = (a, b) => { const s = D.synth, i = s.organs.indexOf(a), j = s.organs.indexOf(b), m = k => s.rows.reduce((q, z) => q + z[k], 0) / s.n, d = (k, l) => s.rows.reduce((q, z) => q + (z[k] - m(k)) * (z[l] - m(l)), 0) / s.n; return d(i, j) / Math.sqrt(d(i, i) * d(j, j)); }, link = (n, a, b) => (N[n].edges.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) || [0, 0, 0])[2];
// the numbers the voice says
ok(D.cohort.scans === 658 && D.cohort.subjects === 548 && D.synth.n === 658 && /six hundred and fifty-eight/i.test(words('many.a.say')), '658 scans of 548 people, one small figure each, and the voice says so');
ok(D.organs.length - 1 === 13 && /thirteen/i.test(words('organs.a.say')) && /thirteen/i.test(words('organs.d.say')), 'thirteen organs and tissues beside the aorta');
ok(N.full.edges.length === 25 && N.full.edges.filter(e => e[2] < 0).length === 8 && /twenty-five/i.test(words('many.f.say')), '25 links, 8 of them red');
ok(N.A_low.density === 27 && N.A_high.density === 7 && N.B_low.density === 18 && N.B_high.density === 8 && N.full.density === 12, 'the densities: 27 and 7 %, 18 and 8 %, 12 % for everyone');
ok(N.A_high.hubs.join() === 'brain' && N.B_high.hubs.join() === 'muscle', 'what is left hangs on the brain, and on the muscles');
ok(24.4 === +N.A_low.title.match(/[\d.]+/)[0] && /24\.4/.test(words('health.a')), 'split at a body mass index of 24.4');
// what the crowd shows is what the network says
ok(r('liver', 'spleen') > .3 && link('full', 'liver', 'spleen') > .3, `liver and spleen rise together: ${r('liver', 'spleen').toFixed(2)} in the crowd, a link of ${link('full', 'liver', 'spleen')} in the network`);
ok(r('liver', 'lungs') < -.2 && link('full', 'liver', 'lungs') < -.3, `liver and lungs go opposite ways: ${r('liver', 'lungs').toFixed(2)}, ${link('full', 'liver', 'lungs')}`);
// the decays: 250 to 300 MBq, an hour of decay (half-life 109.8 min), at most a quarter passed
ok(D.protocol.dose[0] * 1e6 * Math.pow(.5, D.protocol.rest / 109.8) * .75 > 1e8, `more than 100 million decays a second an hour later (${Math.round(D.protocol.dose[0] * Math.pow(.5, D.protocol.rest / 109.8) * .75)} million at the least)`);
// every word the story asks for is there, and no line is left without its voice
const src = ['engine/e3_story.js', 'engine/e4_explore.js'].map(S).join('\n'), asked = [...src.matchAll(/\bT\('([a-z]+(?:\.[a-z0-9]+)*)'[,)]/gi)].map(m => m[1]).filter(k => !k.endsWith('.')); ok(asked.every(k => T[k]), `${asked.length} words asked for by name, all there${asked.filter(k => !T[k]).map(k => ' ' + k)}`);
const tl = JSON.parse(S('timeline.json')), lines = tl.ev.filter(e => e.what === 'line').map(e => e.line); const SILENT = ['end.go', 'end.credits'];   // (the button and the credits: shown, not read out)
const talk = lines.filter(l => !l.endsWith('.h') && !SILENT.includes(l)); ok(talk.every(l => T[l] && T[l + '.say']), `${talk.length} lines, each with its spoken words`);
{ const own = [...S('engine/e3_story.js').matchAll(/data-line="([a-z.]+)"/g)].map(m => m[1]), all = own.concat(talk.filter(l => !own.includes(l))); ok(SILENT.every(l => lines.includes(l) && own.includes(l)) && new Set(lines).size === lines.length && new Set(all).size === all.length && !own.some(l => talk.includes(l)), 'the button and the credits have a line of their own each, and no line is there twice (two under one name: only the last one ever shows)'); }
ok(Math.abs(tl.narration.sync.at(-1)[1] - Math.max(...tl.chapters.map(c => c.b))) < .01, 'the voice\'s timing ends with the story');
// the model files: their heads, their sizes, no broken number
const dir = path.join(here, '..', 'data'), KIND = { int16: 2, uint8: 1, float32: 4, uint16: 2, int32: 4, uint32: 4, int8: 1 }; let mb = 0;
const corners = (b, at, m) => { let p = at + m.ix, hi = 0; for (let i = 0; i < m.i; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); if (x < 0) return -1; if (x >= hi) hi = x + 1; } return p === at + m.ix + m.ib ? hi : -1; };
for (const f of fs.readdirSync(dir)) { const b = fs.readFileSync(path.join(dir, f)), l = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + l)); mb += b.length; const M = Object.entries(h.meshes || {}), off = M.filter(([, m]) => m.i % 3 || corners(b, 8 + l, m) !== m.n).map(x => x[0]); ok(!off.length && b.length < 16 << 20, `${f}: ${M.length} meshes, ${Math.round(M.reduce((n, [, m]) => n + m.i / 3, 0))} triangles, every corner there, ${(b.length / 1048576).toFixed(1)} MB${off.map(k => ' ' + k)}`); if (/^(body|fig)/.test(f)) for (const [k, m] of M) ok(m.n < 1 << 24, `${f} ${k}: ${m.n} corners`); }
for (const f of ['body', 'light', 'fig', 'mols']) ok(fs.existsSync(path.join(dir, f + '.bin')) && fs.existsSync(path.join(dir, f + '_hi.bin')), `${f}: a light file and a fine one`);
ok(mb < 64 << 20, `${(mb / 1048576).toFixed(1)} MB of models`);
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
