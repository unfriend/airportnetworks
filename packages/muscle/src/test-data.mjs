// The numbers The living muscle quotes, counted again from the first story's data, and what its scenes and the sets' seams stand on:
// node packages/muscle/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(here, f), 'utf8');
const [D, M] = new Function(`${read('../../nmd/src/sets/data.js')}\n${read('sets/data.js')}\nreturn [NMD_DATA, MUSCLE_DATA];`)(), F = M.facts, N = D.genes.length;
let bad = 0, n = 0; const is = (what, a, b) => { n++; if (a !== b) { bad++; console.log(`FAIL ${what}: ${a}, not ${b}`); } }, near = (what, a, b, e) => { n++; if (!(Math.abs(a - b) <= e)) { bad++; console.log(`FAIL ${what}: ${a}, not ${b} within ${e}`); } };

// ---- counted again, another way than sets/data.js does: rows of text for the genes, sets of pairs for the links
const rows = D.genes.map(r => r.split('|')), seed = rows.map(r => +r[2]), added = rows.map(r => +r[3]), endo = rows.map(r => r[1].split('.').map(Number)), G = D.groups, bit = (m, g) => Math.floor(m / 2 ** g) % 2 === 1;
const site = k => rows.filter((r, i) => G.some((x, g) => x.site === k && bit(seed[i], g))).length;
is('known genes by place', ['neuron', 'nerve', 'junction', 'muscle', 'heart'].map(site).join(), F.sites.join()); is('... as the brief has them', F.sites.join(), '244,110,35,258,115');
is('known genes in all', seed.filter(Boolean).length, F.known); is('... as the brief has them', F.known, 670);
is('groups', G.length, F.groups); is('genes', N, F.genes); is('layers', D.layers.length, F.layers); is('groups, genes, layers', [F.groups, F.genes, F.layers].join(), '13,1182,71');
is('symbols, each once', new Set(rows.map(r => r[0])).size, N);
const buf = s => { const b = Buffer.from(s, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, E = new Uint32Array(buf(D.edges)), X = new Uint16Array(buf(D.extra)), L = D.layers.map(() => new Set());
for (let k = 0; k < E.length; k += 2) D.ppi.forEach((l, p) => { if (bit(E[k + 1], p)) L[l].add((E[k] >>> 16) * 4096 + (E[k] & 65535)); }); for (let k = 0; k < X.length; k += 3) L[X[k + 2]].add(X[k] * 4096 + X[k + 1]);
const at = k => D.layers.findIndex(l => l.key === k), A = L[at('ppi_skeletal_muscle')], B = L[at('ppi_heart')], both = [...A].filter(e => B.has(e)).length;
is('layers with links', L.filter(s => s.size).length, F.layersFull); is('layers with links, as the brief has them', F.layersFull, 38);
is('links muscle and heart share', both, F.linksBoth); is('links of the heart alone', B.size - both, F.linksHeart); is('... as the brief has them', `${F.linksBoth},${F.linksHeart}`, '3797,1443');
is('links a layer', L.map(s => s.size).join(), Array.from(M.count).join()); is('no link twice, none to itself', L.every((s, l) => [...s].every(e => Math.floor(e / 4096) !== e % 4096) && M.links(l).length === 2 * s.size), true);
const five = rows.map((r, i) => i).filter(i => bit(seed[i], 5) || bit(added[i], 5)), eleven = rows.map((r, i) => i).filter(i => bit(seed[i], 11) || bit(added[i], 11)), S11 = new Set(eleven), S5 = new Set(five);
is('congenital myopathies: known', five.filter(i => bit(seed[i], 5)).length, F.seeds); is('... added', five.filter(i => !bit(seed[i], 5)).length, F.added); is('... the module', five.length, F.module); is('40, 200, 240', [F.seeds, F.added, F.module].join(), '40,200,240');
is('cardiomyopathies', eleven.length, F.heartGenes); is('genes in both', five.filter(i => S11.has(i)).length, F.shared); is('116, 29', [F.heartGenes, F.shared].join(), '116,29');
is('the two groups are the two the story means', /congenital myopath/i.test(G[5].name) && /cardiomyopath/i.test(G[11].name), true); is('endotypes', G.reduce((s, g) => s + g.endo.length, 0), F.endotypes); is('strands', new Set(five.map(i => endo[i][5])).size, F.strands); is('107, 14', [F.endotypes, F.strands].join(), '107,14');
const pairs = new Set(D.ppi.flatMap(l => [...L[l]])), side = (i, m5, m11) => (m5 && m11 ? 0 : m5 ? 1 : m11 ? 2 : 0), across = f => [...pairs].filter(e => { const a = f(Math.floor(e / 4096)), b = f(e % 4096); return a && b && a !== b; }).length;
is('links across, known genes', across(i => side(i, bit(seed[i], 5), bit(seed[i], 11))), F.crossKnown); is('links across, all', across(i => side(i, S5.has(i), S11.has(i))), F.crossAll); is('60, 484', [F.crossKnown, F.crossAll].join(), '60,484');
is('the two strands that share most: 7 genes', five.filter(i => S11.has(i) && endo[i][5] === M.PICKS[0] && endo[i][11] === M.MATCH).length, F.matched); is('... 7', F.matched, 7);
{ let most = 0; for (const a of G[5].endo) for (const b of G[11].endo) most = Math.max(most, five.filter(i => S11.has(i) && endo[i][5] === a.c && endo[i][11] === b.c).length); is('... and no other two share more', most, F.matched); }
is('home, times out of ten', F.homeInTen, 10 * D.walk.restart);
// ---- from papers (their sources stand beside them in sets/data.js): here only that nobody changes one unseen
is('from papers', [F.speed, F.unitFrom, F.unitTo, F.bubblesFrom, F.bubblesTo, F.molecules, F.beats].join(), '60,209,750,20,30,10000,100000');

// ---- the walk
const w = M.steps, R = M.known[5], mine = new Set(M.members[5]); let ok = true, kinds = [0, 0, 0];
for (let k = 0; k < w.n; k++) { const a = w.gene[k], b = w.gene[k + 1], l = w.layer[k], m = w.layer[k + 1], q = w.kind[k]; kinds[q]++; if (!mine.has(b)) ok = false; if (q === 0 && (l !== m || !(L[l].has(a * 4096 + b) || L[l].has(b * 4096 + a)))) ok = false; if (q === 1 && (a !== b || l === m)) ok = false; if (q === 2 && !R.includes(b)) ok = false; }
is('every step along a link, to the same gene elsewhere, or home', ok, true); near('home, of all moves (a step across and the line after it are one)', kinds[2] / (kinds[2] + kinds[0]), 0.7, 0.06); is('the first twelve steps', [...w.kind.slice(0, 12)].join(''), '010202102222');
const got = M.score(R, M.weights(5)); is('the visits: 1 at the known genes, less elsewhere', R.every(i => got.heat[i] === 1) && got.top.every(i => got.heat[i] < 1 && !R.includes(i)), true); near('the most visited 200, of the module', got.top.slice(0, 200).filter(i => mine.has(i)).length, 143, 0);
// ---- the ropes
for (const [k, g, m] of [['muscle', 5, F.strands], ['heart', 11, G[11].endo.length]]) { const r = M.ropes[k], p = [0, 0]; is(`${k}'s rope: a thread a gene`, r.genes.length, M.members[g].length); is(`${k}'s rope: strands`, r.n, m); let far = 0; for (let i = 0; i < r.genes.length; i++) for (const u of [-1, -0.3, 0, 0.8]) { M.ropeAt(r, i, u, p); far = Math.max(far, Math.hypot(p[0], p[1])); } is(`${k}'s rope: within its radius`, far <= 1.001, true); }

// ---- the seams: what the timeline names of a set is there by name in the set's file (a scene made anew keeps them)
const T = JSON.parse(read('timeline.json')), words = JSON.parse(read('text.json')).strings, SETS = ['arm', 'cord', 'gap', 'sarco', 'head', 'heart', 'stack', 'twin', 'places'];
for (const s of SETS) { const src = read(`sets/${s}.js`), has = k => new RegExp(`(^|[\\s{,'"])${k}['"]?\\s*:`, 'm').test(src), miss = new Set(); for (const e of T.ev) { if (e.set === s && e.what === 'cam' && !has(e.view)) miss.add('view ' + e.view); if (e.set === s && e.what === 'cue' && e.at && !has(e.at)) miss.add('anchor ' + e.at); if (e.what === 'ramp' && e.on.startsWith(s + '_') && !has(e.on)) miss.add('param ' + e.on); }
  for (const m of src.matchAll(/T\('([\w.]+)'\)/g)) if (!words[m[1]]) miss.add('word ' + m[1]); is(`${s}: nothing missing that the timeline names`, [...miss].join(', '), ''); if (/MUSCLE_DATA\.(genes|ropes|members|known|strands|sites|both|cross|steps)|\bM\.(genes|ropes|members|known|strands|sites|both|cross|steps|links)\b/.test(src)) is(`${s}: lets the load work the genes out (SETS.${s}.prep)`, new RegExp(`SETS\\.${s}\\.prep\\s*=`).test(src), true); }
console.log(`${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
