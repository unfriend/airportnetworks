// The story's numbers held against the study's own (packages/micro/src/sets/data.js), the shares the drawn organs show counted again tile by tile, and the
// model files against what the sets ask of them. usage: node packages/micro3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const ctx = vm.createContext({}); vm.runInContext(S('../../micro/src/sets/data.js') + '\nthis.D = MICRO_DATA;', ctx);
const D = ctx.D, F = D.facts, E = Object.fromEntries(D.examples.map(e => [e.domain, e])), T = JSON.parse(S('text.json')).strings, words = k => T[k].en, near = (a, b, d) => Math.abs(a - b) <= d;
const dir = path.join(here, '..', 'data'), HEAD = f => { const b = fs.readFileSync(path.join(dir, f + '.bin')), l = b.readUInt32LE(4); return { h: JSON.parse(b.toString('utf8', 8, 8 + l)), b, at: 8 + l + ((4 - (8 + l) % 4) % 4) }; };
// the numbers the voice says
ok(F.slides === 24945 && /nearly twenty-five thousand/i.test(words('towers.b.say')) && F.tissues === 40 && /forty kinds of tissue/i.test(words('towers.b.say')), '24,945 slides of 40 tissues, and the voice says so');
ok(F.ages[0] === 20 && F.ages[1] === 70 && /twenties/.test(words('towers.c.say')) && /seventy/.test(words('towers.c.say')), 'people from 20 to 70');
ok(F.donors === 983 && /nearly a thousand people/i.test(words('towers.d.say')), '983 people');
ok(F.organs === 29 && /twenty-nine organs/i.test(words('atlas.a.say')) && F.types === 74 && /seventy-four/i.test(words('atlas.d.say')) && F.specific === 69, '29 organs, 74 kinds of district, 69 of 100 in one tissue only');
ok(near(E.submucosa.from, 42.9, .05) && near(E.submucosa.to, 34.5, .05) && /more than four tenths/.test(words('years.b.say')) && /about a third/.test(words('years.b.say')), `the soft layer: ${E.submucosa.from} % at 20, ${E.submucosa.to} % at 70`);
ok(Math.round(E['corpus albicans'].from) === 1 && Math.round(E['corpus albicans'].to) === 12 && /one part in a hundred/.test(words('years.d.say')) && /it's twelve/.test(words('years.d.say')), `scars: ${E['corpus albicans'].from} % to ${E['corpus albicans'].to} %`);
// what is drawn shows what was counted
for (const s of ['', '_hi']) { const A = HEAD('aged' + s).h.share, W = HEAD('wall' + s).h.share, e = (a, x, m) => ok(near(a[0] * 100, x.from, .35) && near(a.at(-1) * 100, x.to, .35), `${m}: drawn ${(a[0] * 100).toFixed(1)} % and ${(a.at(-1) * 100).toFixed(1)} %, the study's ${x.from} and ${x.to} %${s ? ' (fine)' : ''}`); e(A.ovary.scar, E['corpus albicans'], 'the ovary\'s scars'); e(A.pituitary.front, E.adenohypophysis, 'the front lobe'); e(W, E.submucosa, 'the soft layer'); }
// the 29 islands: each organ's districts by the tiles they take, against the study's map; connective tissue in all but the brain
{ const h = HEAD('slides').h, ty = h.doms.map(d => h.types[d[1] - 1]), no = h.organs.filter((o, i) => !h.doms.some((d, j) => d[2] === i && /connective/.test(ty[j]))); ok(no.join() === 'Brain', `connective tissue in ${h.organs.length - no.length} of ${h.organs.length}: all but the ${no.join(', ').toLowerCase()}`); let off = 0; for (const o in h.share) off = Math.max(off, Math.abs(Object.values(h.share[o]).reduce((a, b) => a + b, 0) - 1)); ok(off < .021, `every organ's shares make a whole (off by ${off.toFixed(2)} at most, rounding in the study's own)`); }
ok(near(HEAD('city').h.n, F.tiles / F.slides, 500) && /more than six thousand/i.test(words('city.a.say')), `${HEAD('city').h.n} squares in the slice, ${Math.round(F.tiles / F.slides)} in the study's average one`);
// every word the story asks for is there, and no line is left without its voice
const src = ['engine/e3_story.js', 'engine/e4_explore.js'].map(S).join('\n'), asked = [...src.matchAll(/\bT\('([a-z]+(?:\.[a-z0-9]+)*)'[,)]/gi)].map(m => m[1]).filter(k => !k.endsWith('.')); ok(asked.every(k => T[k]), `${asked.length} words asked for by name, all there${asked.filter(k => !T[k]).map(k => ' ' + k)}`);
const tl = JSON.parse(S('timeline.json')), lines = tl.ev.filter(e => e.what === 'line').map(e => e.line); const SILENT = ['end.go', 'end.credits'];   // (the button and the credits: shown, not read out)
const talk = lines.filter(l => !l.endsWith('.h') && !SILENT.includes(l)); ok(talk.every(l => T[l] && T[l + '.say']), `${talk.length} lines, each with its spoken words`);
{ const own = [...S('engine/e3_story.js').matchAll(/data-line="([a-z.]+)"/g)].map(m => m[1]), all = own.concat(talk.filter(l => !own.includes(l))); ok(SILENT.every(l => lines.includes(l) && own.includes(l)) && new Set(lines).size === lines.length && new Set(all).size === all.length && !own.some(l => talk.includes(l)), 'the button and the credits have a line of their own each, and no line is there twice (two under one name: only the last one ever shows)'); }
ok(Math.abs(tl.narration.sync.at(-1)[1] - Math.max(...tl.chapters.map(c => c.b))) < .01, 'the voice\'s timing ends with the story');
// the model files: their heads, their sizes, no broken number
const KIND = { int16: 2, uint8: 1, float32: 4, uint16: 2, int32: 4, uint32: 4, int8: 1 }; let mb = 0;
const corners = (b, at, m) => { let p = at + m.ix, hi = 0; for (let i = 0; i < m.i; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); if (x < 0) return -1; if (x >= hi) hi = x + 1; } return p === at + m.ix + m.ib ? hi : -1; };
for (const f of fs.readdirSync(dir)) { const b = fs.readFileSync(path.join(dir, f)), l = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + l)); mb += b.length; const M = Object.entries(h.meshes || {}), off = M.filter(([, m]) => m.i % 3 || corners(b, 8 + l, m) !== m.n).map(x => x[0]); ok(!off.length && b.length < 16 << 20, `${f}: ${M.length} meshes, ${Math.round(M.reduce((n, [, m]) => n + m.i / 3, 0))} triangles, every corner there, ${(b.length / 1048576).toFixed(1)} MB${off.map(k => ' ' + k)}`); if (/^(body|fig)/.test(f)) for (const [k, m] of M) ok(m.n < 1 << 24, `${f} ${k}: ${m.n} corners`); }
for (const f of ['wall', 'wallpic', 'slides', 'aged']) ok(fs.existsSync(path.join(dir, f + '.bin')) && fs.existsSync(path.join(dir, f + '_hi.bin')), `${f}: a light file and a fine one`);
ok(mb < 64 << 20, `${(mb / 1048576).toFixed(1)} MB of models`);
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
