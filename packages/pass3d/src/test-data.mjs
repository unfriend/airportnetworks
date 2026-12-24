// The story's words held against what the page works out: the school (sets/school.js), the outbreak (sets/spread.js) with its airports (data/net.bin), the crowd (sets/you.js),
// and the data files against what the sets ask of them. usage: node packages/pass3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), S = f => fs.readFileSync(path.join(here, f), 'utf8'), bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); };
const plain = f => S(f).replace(/if \(typeof module[^\n]*/, ''), T = JSON.parse(S('text.json')).strings, both = (k, en, de) => en.test(T[k].en) && de.test(T[k].de), pct = v => (100 * v).toFixed(0);
const bin = f => { const b = fs.readFileSync(path.join(here, '..', 'data', f)), l = b.readUInt32LE(4), at = 8 + l; return { b, head: JSON.parse(b.toString('utf8', 8, at)), ok: b.toString('utf8', 0, 4) === 'CEL1', at }; };

// the school: who hears the warning with seven neighbours, with three, with one; how fast it runs
const N = 3214, warn = (k, seed) => {
  const Q = new Function(plain('sets/school.js') + '; return SCHOOL;')(); Q.k = k; Q.reset(seed); for (let i = 0; i < 900; i++) Q.step(1 / 60);
  let far = 0; for (let i = 0; i < Q.N; i++) if (Q.P[3 * i] > Q.P[3 * far]) far = i; const P0 = Float32Array.from(Q.P), o = [0, 1, 2].map(j => P0[3 * far + j]), at = new Float32Array(Q.N).fill(-1); Q.warn(far, 1);
  for (let q = 1; q <= 300; q++) { Q.step(1 / 120); for (let i = 0; i < Q.N; i++) if (at[i] < 0 && Q.al[i] < .02) at[i] = q / 120; }
  const sp = []; let n = 0; for (let i = 0; i < Q.N; i++) if (at[i] >= 0) { n++; const d = Math.hypot(P0[3 * i] - o[0], P0[3 * i + 1] - o[1], P0[3 * i + 2] - o[2]); if (d > 3) sp.push(d / at[i]); } sp.sort((a, b) => a - b);
  let big = 0; for (let i = 0; i < Q.N; i++) if (!Number.isFinite(Q.P[3 * i] + Q.D[3 * i])) big++; return { n, all: Q.N, v: sp[sp.length >> 1] || 0, wrong: big };
};
{ const a = warn(7, 41), b = warn(7, 42); ok(a.all === N && a.n >= .995 * N && b.n >= .995 * N && a.wrong + b.wrong === 0 && both('few.c', /everyone/, /alle/), `seven neighbours: the warning reaches ${a.n} and ${b.n} of ${N}`);
  ok([a, b].every(q => q.v > 6 && q.v < 9) && both('shark.c', /7\.5 metres/, /7,5 Metern/), `it runs at ${a.v.toFixed(1)} and ${b.v.toFixed(1)} metres a second in our school (7.5 measured in schools of anchovies)`); }
{ const a = warn(1, 41), b = warn(1, 42); ok(a.n < 60 && b.n < 60 && both('few.b', /handful/, /Handvoll/), `one neighbour: stuck after ${a.n} and ${b.n} fish`); }

// the outbreak: the airports, the story's days, the two cities it names
const net = bin('net.bin'), arr = k => { const a = net.head.arrays[k], C = { int16: Int16Array, uint16: Uint16Array, uint8: Uint8Array }[a.t], p = net.at + a.o; return new C(net.b.buffer.slice(net.b.byteOffset + p, net.b.byteOffset + p + a.n * C.BYTES_PER_ELEMENT)); };
const SPREAD = new Function(plain('sets/spread.js') + '; return SPREAD;')(), G = SPREAD.net(N, arr('edges')), code = new TextDecoder().decode(arr('text')).split('\0')[0].split('\n'), ll = arr('ll'), R = Math.PI / 18000;
ok(net.ok && net.head.n === N && code.length === N && net.head.e === 18858 && both('world.b.say', /nearly nineteen thousand/i, /fast neunzehntausend/i), `${net.head.n} airports, ${net.head.e} routes`);
const run = SPREAD.run(G, net.head.vie, 1), day = arr('day'); ok(code[net.head.vie] === 'VIE' && day.every((d, i) => d === Math.min(65535, run.at[i])), 'the story\'s outbreak is the one the page would work out from Vienna');
ok([10, 20, 30].map(d => SPREAD.count(run.at, d)).join() === '181,1065,1795', `after 10, 20 and 30 days: ${[10, 20, 30].map(d => SPREAD.count(run.at, d)).join(', ')} airports`);
const km = c => { const a = net.head.vie, b = code.indexOf(c); return 6371 * Math.acos(Math.min(1, Math.sin(ll[2 * a] * R) * Math.sin(ll[2 * b] * R) + Math.cos(ll[2 * a] * R) * Math.cos(ll[2 * b] * R) * Math.cos((ll[2 * a + 1] - ll[2 * b + 1]) * R))); };
{ const w = run.at[code.indexOf('IAD')], b = run.at[code.indexOf('BTS')]; ok(w === 6 && b === 15 && Math.round(km('IAD') / 100) === 72 && Math.round(km('BTS') / 10) === 5 && both('near.a.say', /seven thousand.*day six.*day fifteen/s, /siebentausend.*sechsten.*fünfzehnten/s) && both('lbl.iad', /day 6/, /Tag 6/) && both('lbl.bts', /day 15/, /Tag 15/), `Washington ${km('IAD').toFixed(0)} km, day ${w}; Bratislava ${km('BTS').toFixed(0)} km, day ${b}`); }
{ const m = arr('mean'), hit = [0, 0, 0, 0]; for (let i = 0; i < N; i++) { const inr = m[i] / 500 <= 22, got = run.at[i] <= 20; hit[(inr ? 0 : 2) + (got ? 0 : 1)]++; } ok(hit[0] / (hit[0] + hit[1]) > .8 && hit[2] / (hit[2] + hit[3]) < .15, `by days it is a ball that grows: on day 20, ${pct(hit[0] / (hit[0] + hit[1]))} in 100 of those inside its front are reached, ${pct(hit[2] / (hit[2] + hit[3]))} of those outside`); }

// the crowd: everybody gets the flame, the rumour goes out
{ const y = S('sets/you.js'), a = y.indexOf('  let sd'), src = y.slice(y.indexOf('SETS.you = '), y.indexOf('  // the table the shaders read')), body = src.slice(src.indexOf('{') + 1), hill = (y.match(/hill = \(x, z\) =>/) || []).length;
  let C = null; try { C = new Function('K', 'LK', 'THREE', 'SCHOOL', 'DOTS', `const GL = {}; ${body}; return { P, nb, spread, edge, kind };`)({ clamp: (v, a_, b) => Math.min(b, Math.max(a_, v)), newSet: () => ({ group: { add() {} } }) }, { hi: () => true, file: () => ({ kinds: [], flames: [] }) }, { Vector3: class {}, Group: class { constructor() { this.position = { set() {} }; } add() {} } }, { N }, {}); } catch (e) { ok(false, 'the crowd: ' + e.message); }
  if (C) { const l = C.spread(0, 1, 7), r = C.spread(C.edge, +y.match(/SHARE = (\.\d+)/)[1], 5); let near = 1e9; for (let i = 1; i < C.P.length; i++) near = Math.min(near, Math.hypot(C.P[i][0] - C.P[0][0], C.P[i][1] - C.P[0][1])); ok(C.P.length === N && l.count === N, `the flame gets to ${l.count} of ${C.P.length} people`); ok(r.count < .1 * N && both('end.b', /goes out/, /geht aus/), `the rumour goes out after ${r.count}`); ok(near > .8 && C.nb.every(q => q.length > 0 && q.length <= 7), `nobody stands in anybody (the nearest to you ${near.toFixed(2)} m), everyone has one to seven to give it to`); } }

// the words: the same number everywhere, both languages complete, each line with its voice
{ const say = ['title.a.say', 'world.a.say', 'skin.a.say', 'end.a.say']; ok(say.every(k => both(k, /three thousand, two hundred and fourteen/i, /dreitausendzweihundertvierzehn/i)), '3,214 is said four times, in both languages'); }
{ const empty = Object.entries(T).filter(([k, v]) => !['end.go', 'end.credits'].includes(k) && !(v.en && v.de)).map(([k]) => k), slots = Object.entries(T).filter(([, v]) => (String(v.en).match(/\{\d\}/g) || []).sort().join() !== (String(v.de).match(/\{\d\}/g) || []).sort().join()).map(([k]) => k); ok(!empty.length && !slots.length, `${Object.keys(T).length} texts in both languages, with the same numbers in them ${[...empty, ...slots].join(' ')}`); }
{ const src = fs.readdirSync(path.join(here, 'engine')).map(f => S('engine/' + f)).join('\n'), asked = [...src.matchAll(/\bT\('([a-z]+(?:\.[a-z0-9]+)*)'[,)]/gi)].map(m => m[1]); ok(asked.every(k => T[k]), `${asked.length} texts asked for by name, all there ${asked.filter(k => !T[k]).join(' ')}`); }
const tl = JSON.parse(S('timeline.json')), lines = tl.ev.filter(e => e.what === 'line').map(e => e.line), SILENT = ['end.go', 'end.credits'], talk = lines.filter(l => !l.endsWith('.h') && !SILENT.includes(l)); ok(talk.every(l => T[l] && T[l + '.say']), `${talk.length} lines, each with its voice`);
ok(both('credits', /11 structures/, /11 Strukturen/) && (S('models/relay.py').match(/\b\d[A-Z0-9]{3}\b/g) || []).filter((v, i, a) => a.indexOf(v) === i && /[A-Z]/.test(v)).length === 11, 'eleven entries of the Protein Data Bank');

// the files
for (const f of ['net.bin', 'sea.bin', 'relay.bin', 'people.bin']) { const q = bin(f); ok(q.ok && q.b.length > 1e4, `${f}: ${(q.b.length / 1e6).toFixed(2)} MB`); }
{ const h = bin('people.bin').head; ok(h.kinds.length === 5 && h.flames.length === 5 && h.kinds.every(k => [0, 1, 2, 3].every(l => h.meshes[k + l])), 'five kinds of people, each at four levels'); }
{ const miss = ['col', 'dat', 'sky'].flatMap(k => [0, 1, 2, 3, 4, 5].map(i => `${k}1024-${i}.avif`)).filter(f => !fs.existsSync(path.join(here, '..', 'data', f))); ok(!miss.length, 'the Earth: three maps of six faces'); }
console.log(bad.length ? `${bad.length} FAILED` : 'all well'); process.exit(bad.length ? 1 : 0);
