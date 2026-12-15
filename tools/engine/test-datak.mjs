// The data and sources parts' test (S5, 9 December 2026; tools/engine/SPEC.md, "Data and sources (S5)"): e1_head.js's
// DATAK (@data-data), e2_scene.js's dataSpots (@data) and e4_explore.js's Sources tab parts (@data-pane), in Node, the
// parts' text as the builds and engine.js paste it (parts.mjs), three.js and the kit as the stories have them:
// - the groups and tools/engine/datak.mjs (the same text in Node);
// - the proof: the shared decoder gives the values the three stories' own lookups decode, to the last bit, for a sample of
//   their fields, their data.js and their lookups run here and left as they are (topo's TDATA: the cells' places, types,
//   local log-odds, the complex's edges, the bundle's curves and each cell's own bars, deflated, read by zlib and by
//   DecompressionStream alike; soil's SDATA: the cloud's ranks, a running sum, and abundances, the network's places,
//   weights and degrees, the common kinds' indices; cdk5's CDATA: a layout, the GO colours' indices, the biological
//   process bits, the diseases' gene lists, sorted varints, and each protein's degree from the interactome's varints).
//   The sample is partial: one field or a few of each encoding the three stories use (not every cloud of soil's nor every
//   layout of cdk5's), and each field's recipe (its t, sum, x) is written here, so it shows that DATAK can give what
//   their lookups give, not that their packs describe themselves so. It proves the decoding only, never a source record:
//   a story that moves onto DATAK carries its own recipes and runs this proof again for its fields, and takes each
//   source's permission from docs/data-and-permissions.md;
// - a pack made with tools/engine/datak.mjs (packField, packText): every type, x undone and done again within half a step,
//   deflated fields read after ready (DecompressionStream) or at once (zlib), the lookups (get, text, label, sourceOf per
//   item and per value, sourcesOf, sources, shown), open(null), packField's refusals;
// - check(): the faults it names (a source without its words, an unknown how or kind, a path, an id twice, a field without
//   a source, one naming a source not listed, si too short or past its list, items of the wrong length, cols, n, bytes that
//   are no whole values, a varint unfinished) and none for a good pack; advice() (a large plain field, long words);
// - the words: how a number was got (made up said for an example source whatever its how), the shell's colour, fmt (dp
//   unsaid, never -0);
// - dataSpots: a ray through a spot meets it, the nearest first, none through empty space or while the set is hidden, a
//   moved set's frame followed, pos, sig bumped only by a move (a spot not a number taken out, and no move after);
// - the Sources tab's rows (dataRows) and its four picks with a pretend story round them;
// - the template (tools/packages/template-data): its generator gives its sets/data.js back byte for byte (--check), the
//   pack has no fault, its facts agree with the numbers looked up, every source in it made up and said so.
// usage: node tools/engine/test-datak.mjs   (exits 1 on a failure)
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import zlib from 'zlib';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + String(more).slice(0, 800) : '')); } };
const J = x => JSON.stringify(x);
const bytes = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
// (the same type, by name: the stories' lookups run in contexts of their own, whose Float32Array is not this one)
const same = (a, b) => !!a && !!b && a.constructor.name === b.constructor.name && a.length === b.length && bytes(a).equals(bytes(b));

// ---- the parts, as a story takes them
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const N1 = names('data-data', 'e1_head'), N2 = names('data', 'e2_scene'), N4 = names('data-pane', 'e4_explore');
ok(J(N1) === J(['DATAK']) && J(N2) === J(['dataSpots'])
  && J(N4) === J(['dataLook', 'dataOk', 'dataOf', 'dataPress', 'dataRows', 'dataSig', 'itemAttrs', 'listHtml', 'pickWith~7', 'pickPos~7', 'pickText~7', 'choosePick~7']),
'the groups: @data-data is DATAK; @data dataSpots; @data-pane the tab, the pick\'s memo key, the list\'s page parts and its four picks', J([N1, N2, N4]));
// (a DATAK of its own, with no zlib given: its deflated fields read by DecompressionStream, as in a browser)
const fresh = () => new Function(take('e1_head', N1) + '\nreturn DATAK;')();
const DK = fresh();
const { DATAK, packField, packText } = await import('./datak.mjs');
ok(DATAK.open.toString() === DK.open.toString() && DATAK.check.toString() === DK.check.toString(), 'tools/engine/datak.mjs runs the same text in Node');

// ---- the proof: the three stories' own lookups, run here as they are, against the shared decoder
const load = (key, file, name, extra) => {
  const ctx = vm.createContext(Object.assign({ Buffer, console }, extra || {}));
  const src = fs.readFileSync(path.join(ROOT, 'packages', key, 'src', 'sets', 'data.js'), 'utf8') + '\n' + (file ? fs.readFileSync(path.join(ROOT, 'packages', key, 'src', 'sets', file), 'utf8') : '');
  vm.runInContext(src + `\nthis.D = ${name};` + (file ? `\nthis.L = ${file === 'tdata.js' ? 'TDATA' : file === 'sdata.js' ? 'SDATA' : 'CDATA'};` : ''), ctx, { filename: key + '/data.js' });
  return ctx;
};
// topo (TDATA rewrites its curves in place, so the raw data is read from a copy of its own)
{
  const T = load('topo', 'tdata.js', 'TOPO_DATA', { require }).L, D = load('topo', null, 'TOPO_DATA').D;
  const xy = DATAK.decode({ t: 'i16', b: D.tile.xy, x: [['/', 10]] }), n = xy.length / 2;
  const x = new Float32Array(n), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { x[i] = xy[2 * i]; y[i] = xy[2 * i + 1]; }
  ok(n === T.tile.n && same(x, T.tile.x) && same(y, T.tile.y), `topo: the tile's ${n} cells' places, i16 / 10 (x [['/', 10]]), TDATA's to the bit`);
  const sx = DATAK.decode({ t: 'i16', b: D.slide.xy, x: [['/', 10]] }), sxs = new Float32Array(sx.length / 2);
  for (let i = 0; i < sxs.length; i++) sxs[i] = sx[2 * i + 1];
  ok(same(sxs, T.slide.y), `topo: the slide's ${sxs.length} cells' places, TDATA's to the bit`);
  ok(same(DATAK.decode({ t: 'u8', b: D.slide.type }), T.slide.type), 'topo: the slide\'s cell types (u8), TDATA\'s');
  ok(same(DATAK.decode({ t: 'f32', b: D.slide.lo50 }), T.slide.lo50) && same(DATAK.decode({ t: 'f32', b: D.slide.lo100 }), T.slide.lo100),
    'topo: the slide\'s local log-odds (f32, NaN where none), TDATA\'s byte for byte');
  const ij = DATAK.decode({ t: 'u16', b: D.slide.edges.ij, d: 2 }), ei = new Uint16Array(ij.length / 2), ej = new Uint16Array(ij.length / 2);
  for (let e = 0; e < ei.length; e++) { ei[e] = ij[2 * e]; ej[e] = ij[2 * e + 1]; }
  ok(ei.length === T.slide.edges.n && same(ei, T.slide.edges.i) && same(ej, T.slide.edges.j), `topo: the complex's ${ei.length} edges (u16 pairs), TDATA's`);
  let cur = true, nc = 0;
  for (const dim of ['h0', 'h1']) {
    const off = DATAK.decode({ t: 'u32', b: D[dim].curves.off }), uy = DATAK.decode({ t: 'u16', b: D[dim].curves.uy, x: [['/', 65535]] });
    for (let i = 0; i + 1 < off.length; i++, nc++) cur = cur && same(uy.slice(2 * off[i], 2 * off[i + 1]), T.D[dim].curves[i]);
  }
  ok(cur && nc > 0, `topo: the bundle's ${nc} curves (u16 / 65535), TDATA's to the bit`);
  // each cell's own bars: deflated; TDATA read them with zlib here (no DecompressionStream in its context); the shared
  // inflate with zlib (datak.mjs) and with DecompressionStream (a DATAK with none given), each unpacked as TDATA unpacks them
  const L = D.slide.local, sn = T.slide.n;
  for (const [K, how] of [[DATAK, 'zlib'], [DK, 'DecompressionStream']]) {
    const b = await K.inflate(K.bytes(L.z)), c0 = K.typed(b.slice(0, 2 * sn), Uint16Array), c1 = K.typed(b.slice(2 * sn, 4 * sn), Uint16Array);
    const h0 = b.subarray(4 * sn, 4 * sn + L.n0), h1 = b.subarray(4 * sn + L.n0, 4 * sn + L.n0 + 2 * L.n1);
    let s0 = 0, s1 = 0, all = true;
    for (let i = 0; i < sn; i++) {
      const a0 = [], a1 = [];
      for (let k = s0; k < s0 + c0[i]; k++) a0.push(T.r(h0[k]));
      for (let k = 2 * s1; k < 2 * (s1 + c1[i]); k++) a1.push(T.r(h1[k]));
      all = all && J(a0) === J(T.slide.localH0(i)) && J(a1) === J(T.slide.localH1(i));
      s0 += c0[i]; s1 += c1[i];
    }
    ok(all && T.localReady, `topo: each of the ${sn} cells' own bars, deflated, inflated by ${how}: TDATA's`);
  }
}
// soil
{
  const ctx = load('soil', 'sdata.js', 'SOIL_DATA'), S = ctx.L, D = ctx.D, C = D.cloud, N = D.net, [a0, a1] = C.abRange;
  ok(same(DATAK.decode({ t: 'u8', b: C.rank, sum: true, out: 'i32' }), S.cloud.rank), `soil: the cloud's ${C.n} ranks, u8 steps summed (sum, out i32), SDATA's`);
  ok(same(DATAK.decode({ t: 'u8', b: C.ab, x: [['*', a1 - a0], ['/', 255], ['+', a0]] }), S.cloud.ab), 'soil: the cloud\'s abundances, lo + (hi - lo) * q / 255, SDATA\'s to the bit');
  ok(same(DATAK.decode({ t: 'i16', b: N.xyz, x: [['*', N.xyzScale]] }), S.net.xyz), `soil: the network's ${N.n} places, i16 * scale, SDATA's to the bit`);
  ok(same(DATAK.decode({ t: 'i8', b: N.w, x: [['*', N.wScale]] }), S.net.rho), 'soil: the network\'s link weights, i8 * scale, SDATA\'s to the bit');
  ok(same(DATAK.decode({ t: 'u16', b: N.deg }), S.net.deg) && same(DATAK.decode({ t: 'u16', b: D.common.idx }), S.common.idx), 'soil: the degrees and the common kinds\' indices (u16), SDATA\'s');
}
// cdk5
{
  const ctx = load('cdk5', 'cdata.js', 'CDK5_DATA'), C = ctx.L, D = ctx.D, n = C.n;
  ok(same(DATAK.decode({ t: 'u16', b: D.pos.sphere, x: [['/', 65535], ['-', 0.5], ['*', C.SCALE]] }), C.base('sphere')), `cdk5: the sphere layout's ${n} places, (u / 65535 - 0.5) * SCALE, CDATA's to the bit`);
  ok(same(DATAK.decode({ t: 'u8', b: D.gidx }), C.gidx), 'cdk5: the GO colours\' indices (u8), CDATA\'s');
  const bp = DATAK.decode({ t: 'bits', b: D.bp, n }), dz = DATAK.decode({ t: 'bits', b: D.dis, n });
  let bits = true;
  for (let i = 0; i < n; i++) bits = bits && bp[i] === C.bp(i) && dz[i] === C.dis(i);
  ok(bits, `cdk5: the biological process and disease bits of ${n} proteins, CDATA's`);
  let gl = true;
  D.diseases.terms.forEach((t, k) => { gl = gl && same(DATAK.decode({ t: 'varint', b: t.genes, sum: true, out: 'u16' }), C.terms[k].genes); });
  ok(gl, `cdk5: the ${D.diseases.terms.length} diseases' gene lists, sorted varints (varint, sum, out u16), CDATA's`);
  const v = DATAK.decode({ t: 'varint', b: D.adj }), deg = new Uint32Array(n);
  let p = 0;
  for (let i = 0; i < n; i++) { const k = v[p++]; let a = i; for (let j = 0; j < k; j++) { a += v[p++]; deg[i]++; deg[a]++; } }
  let dg = p === v.length;
  for (let i = 0; i < n; i++) dg = dg && deg[i] === C.deg(i);
  ok(dg, `cdk5: each protein's degree from the interactome's ${v.length} varints, CDATA's`);
}

// ---- a pack made with tools/engine/datak.mjs
const SRC = [
  { id: 'tab', label: 'A table', by: 'Someone', what: 'Counts', where: 'A paper', kind: 'paper', how: 'authors', permission: 'CC BY 4.0' },
  { id: 'fig', label: 'Figure 3', by: 'Someone', what: 'Counts with no table', kind: 'figure', how: 'read', readers: 2, permission: 'The authors\' word, 1 December 2026', note: 'Two readers' },
  { id: 'gen', label: 'The sums', by: 'The generator', what: 'Sums', how: 'computed', permission: 'As its inputs' },
];
const vals = { u8: [0, 7, 255], i8: [-128, 0, 127], u16: [1.5, 2.25, 655.35], i16: [-3.2, 0, 3.2], f32: [Math.PI, -1e-7, 1e20], u32: [0, 4e9, 12], f64: [Math.PI, 1 / 3, -0] };
const opts = { u16: { x: [['/', 100]] }, i16: { x: [['*', 0.1]] } };
const F = {};
for (const t in vals) F[t] = packField(vals[t], Object.assign({ t, src: 'tab' }, opts[t] || {}));
F.deep = packField([10, 20, 30, 40, 50, 60], { t: 'u16', d: 3, deflate: true, src: ['tab', 'fig'], si: [0, 1], name: 'Deep', unit: 'kg', dp: 1, items: 'who', cols: ['a', 'b', 'c'] });
F.per = packField([1, 2, 3, 4], { t: 'u8', d: 2, src: ['tab', 'fig'], si: [0, 1, 1, 0], name: 'Per value' });
F.sum = packField([60, 150], { t: 'u16', src: 'gen', name: 'Sum', items: 'who' });
F.who = { v: ['Ann', 'Bo'], src: 'tab' };
const PK = { about: 'A made-up pack', sources: SRC, fields: F, facts: { n: 2 } };
ok(J(DATAK.check(PK)) === '[]', 'a good pack: no fault (check)', DATAK.check(PK).join('; '));
{
  const L = DATAK.open(PK);
  ok(L.done && !L.failed, 'with zlib (tools/engine/datak.mjs) a pack opens at once: done, its deflated field read');
  let all = true;
  for (const t in vals) { const c = L.col(t); all = all && c.length === vals[t].length && vals[t].every((v, i) => (t === 'f32' || opts[t] ? c[i] === Math.fround(v) : Object.is(c[i], v))); }
  ok(all, `every type given back (${Object.keys(vals).join(' ')}), x undone and done again (u16 / 100, i16 * 0.1), f32 to its float`);
  ok(L.get('u16', 1) === Math.fround(2.25) && L.n('deep') === 2 && L.get('deep', 1, 2) === 60 && L.get('deep', 2) === null && L.get('deep', 0, 3) === null && L.get('nope', 0) === null,
    'get by item and column; past the last item or column, or a field it has not: null');
  ok(L.text('deep', 1, 0) === '40.0 kg' && L.text('sum', 1) === '150' && L.label('deep', 1, 2) === 'Deep, Bo, c' && L.label('sum', 0) === 'Sum, Ann' && L.itemName('per', 1) === '#2',
    'text (the number with its decimals and unit) and label (the field, the item\'s name, the column\'s)', J([L.text('deep', 1, 0), L.label('deep', 1, 2), L.itemName('per', 1)]));
  ok(L.sourceOf('deep', 0).id === 'tab' && L.sourceOf('deep', 1, 2).id === 'fig' && L.sourceOf('deep') === null && L.sourceOf('sum', 1).id === 'gen' && L.sourceOf('sum').id === 'gen',
    'sourceOf: by item where si gives one an item (deep); the field\'s one source whatever the item (sum); none for a field of several without an item');
  ok(L.sourceOf('per', 0, 0).id === 'tab' && L.sourceOf('per', 0, 1).id === 'fig' && L.sourceOf('per', 1, 0).id === 'fig' && L.sourceOf('per', 1, 1).id === 'tab', 'sourceOf: by value where si gives one a value (per)');
  ok(J(L.sourcesOf('deep').map(s => s.id)) === '["tab","fig"]' && J(L.shown()) === '["deep","per","sum"]' && J(L.sources().map(s => [s.id, s.fields.length])) === '[["tab",10],["fig",2],["gen",1]]',
    'sourcesOf, shown (the fields with a name) and sources (each with the fields it gives)', J(L.sources().map(s => [s.id, s.fields])));
  ok(!('fields' in PK.sources[0]) && L.source('fig').readers === 2 && L.source('none') === null && L.about === 'A made-up pack', 'the records given as they are, the pack never changed; source(id), about');
  ok(DATAK.howWords(L.source('fig')) === 'read off a figure by two readers' && DATAK.howWords(L.source('tab')) === 'the authors\' own numbers' && DATAK.colour(L.source('gen')) === '#3ee08f' && DATAK.short(L.source('fig')) === 'read off',
    'how in words (read off by its readers), in a colour and a short word');
  const ex = Object.assign({}, L.source('tab'), { example: true }), exr = Object.assign({}, L.source('fig'), { example: true });
  ok(DATAK.howWords(ex) === 'the authors\' own numbers (made up)' && DATAK.howWords(exr) === 'read off a figure by two readers (made up)' && DATAK.howWords({ how: 'example', example: true }) === 'made up, an example',
    'an example source says made up whatever its how (never "the authors\' own numbers" alone)', J([DATAK.howWords(ex), DATAK.howWords(exr)]));
  ok(J(['tab', 'gen', 'fig'].map(k => DATAK.key(L.source(k)))) === '["cyan","green","amber"]' && DATAK.key({ how: 'example' }) === '' && DATAK.key({ how: 'ours' }) === 'violet' && DATAK.colour({ how: 'ours' }) === '#b3a4ff',
    'the shell\'s colour of how a number was got (a pane row\'s key: the page\'s class, the headset\'s VC), the same as its colour');
  ok(DATAK.cap('the authors\' own') === 'The authors\' own' && DATAK.cap('"read" off') === '"Read" off' && DATAK.cap('2 readers') === '2 readers' && DATAK.cap('') === '',
    'cap: the first letter a capital, past a quotation mark; words begun by a number as they are');
  ok(J([3.7, 0.04, -0.4, 1234, -0.0001, 2.5e-4, 1 / 3].map(v => DATAK.fmt(v))) === '["3.7","0.04","-0.4","1,234","0","0","0.333"]'
    && DATAK.fmt(-0.04, 1) === '0.0' && DATAK.fmt(-0.05, 1) === '-0.1' && DATAK.fmt(-0, 0) === '0' && DATAK.fmt(2, 2) === '2.00' && DATAK.fmt(NaN) === 'none' && DATAK.fmt('x') === 'x',
    'fmt: dp unsaid, a whole number as it is and any other to at most three decimals; a number that rounds to nothing never -0',
    J([3.7, 0.04, -0.4, 1234, -0.0001, 2.5e-4, 1 / 3].map(v => DATAK.fmt(v))));
  const N = DATAK.open(null);
  ok(N.done && N.D === null && N.col('x') === null && N.get('x', 0) === null && J(N.sources()) === '[]' && N.text('x', 0) === '' && N.sourceOf('x', 0) === null, 'open(null): a lookup with no fields, done, every lookup none');
}
{
  // a DATAK with no zlib: the deflated field read after ready, by DecompressionStream
  const L = DK.open(PK);
  ok(!L.done && L.col('deep') === null && L.get('deep', 0, 0) === null && L.col('u8') !== null, 'without zlib a deflated field waits for ready (null till then), the others read at once');
  await L.ready;
  ok(L.done && !L.failed && L.get('deep', 1, 2) === 60, 'ready settled: done, the deflated field read by DecompressionStream');
  const B = DK.open({ sources: SRC, fields: { bad: { t: 'u8', z: Buffer.from('not deflated at all').toString('base64'), src: 'tab' } } });
  const warn = console.warn; console.warn = () => {};
  await B.ready;
  console.warn = warn;
  ok(B.done && !!B.failed && B.col('bad') === null, 'a field that cannot be inflated: done all the same (the story does not wait for ever), failed says why, the field none', B.failed);
}
for (const [what, f, re] of [
  ['a code outside its type', () => packField([300], { t: 'u8' }), /value 0, 300, is code 300, outside u8/],
  ['a value its codes cannot hold', () => packField([0.123], { t: 'u16', x: [['/', 10]] }), /value 0, 0.123, comes back as 0.1 \(round: true lets the codes round it\)/],
  ['a value whose code falls outside its type, even with round', () => packField([0.5], { t: 'u8', x: [['*', 2], ['+', 3]], round: true }), /value 0, 0.5, is code -1, outside u8/],
  ['a whole type given a fraction', () => packField([2.5], { t: 'u8' }), /value 0, 2.5, comes back as 3/],
  ['a type that is none', () => packField([1], { t: 'u64' }), /t u64 is no type/],
]) { try { f(); ok(false, `packField refuses ${what}`, 'no throw'); } catch (e) { ok(re.test(e.message), `packField refuses ${what}`, e.message); } }
ok(J([...DATAK.open({ sources: SRC, fields: { r: packField([0.123, 0.98], { t: 'u16', x: [['/', 10]], round: true, src: 'tab' }) } }).col('r')]) === J([Math.fround(0.1), 1]), 'packField with round: the codes round the values to their step');
const t1 = packText('X_DATA', { about: 'a', sources: [], fields: {}, facts: {} }, 'src/data/gen_data.mjs');
ok(/^\/\/ Generated by src\/data\/gen_data\.mjs; do not edit/.test(t1) && /^const X_DATA = \(\(\) => \{$/m.test(t1) && /^if \(typeof module !== 'undefined'\) module\.exports = X_DATA;\n$/m.test(t1),
  'packText: the generator named, the constant made by a function run once, its Node export line last');

// ---- check(): the faults it names
const faulty = (edit, re, what) => { const D = JSON.parse(JSON.stringify(PK)); edit(D); const out = DATAK.check(D); ok(out.some(l => re.test(l)), `check: ${what}`, out.join('; ') || 'no fault'); };
faulty(D => { delete D.sources[0].permission; }, /^source tab: permission, a line of words$/, 'a source without what it is shown under');
faulty(D => { D.sources[1].how = 'guessed'; }, /^source fig: how, one of authors, computed, read, ours, example$/, 'an unknown how');
faulty(D => { D.sources[1].kind = 'rumour'; }, /^source fig: kind, one of /, 'an unknown kind');
faulty(D => { D.sources[0].where = 'the file /home/me/data/counts.csv'; }, /^source tab: where names a file or a path/, 'a path of the authors\' files');
faulty(D => { D.sources[0].note = 'from counts.xlsx'; }, /^source tab: note names a file or a path/, 'a file of the authors\'');
faulty(D => { D.sources.push(Object.assign({}, D.sources[0])); }, /^source tab: listed twice$/, 'an id twice');
faulty(D => { D.sources[1].readers = 0; }, /^source fig: readers, a whole number from 1$/, 'readers that are none');
faulty(D => { delete D.fields.u8.src; }, /^field u8: src, the source its numbers come from$/, 'a field without a source');
faulty(D => { D.fields.u8.src = 'paper9'; }, /^field u8: src paper9 is no source listed$/, 'a field naming a source not listed');
faulty(D => { delete D.fields.deep.si; }, /^field deep: si, which of its 2 sources each item comes from$/, 'a field of several sources without si');
faulty(D => { D.fields.deep.si = Buffer.from([0, 1, 0]).toString('base64'); }, /^field deep: si has 3, one an item \(2\) or one a value \(6\)$/, 'si of the wrong length');
faulty(D => { D.fields.deep.si = Buffer.from([0, 2]).toString('base64'); }, /^field deep: si names a source past its src list$/, 'si past its list');
faulty(D => { D.fields.who.v.push('Cy'); }, /^field deep: items who has 3 names for 2 items$/, 'items of the wrong length');
faulty(D => { D.fields.deep.cols = ['a']; }, /^field deep: cols, a name for each of its 3 columns$/, 'cols of the wrong length');
faulty(D => { D.fields.u8.n = 4; }, /^field u8: n 4, but 3 items$/, 'n that is not its items');
faulty(D => { D.fields.u8.v = [1]; }, /^field u8: one of v, b or z \(it has v and b\)$/, 'two of v, b and z');
faulty(D => { D.fields.u8.t = 'u64'; }, /^field u8: t, one of /, 'a type that is none');
faulty(D => { D.fields.u16.x = [['%', 3]]; }, /^field u16: x, a list of \[op, number\]/, 'an op that is none');
faulty(D => { D.fields.deep.d = 4; }, /^field deep: 6 values, not a whole number of items of 4$/, 'values that are no whole number of items');
faulty(D => { D.fields.u16.b = Buffer.from([1, 2, 3]).toString('base64'); }, /^field u16: its 3 bytes are not whole u16 values$/, 'bytes that are no whole number of values (a pack cut short)');
faulty(D => { D.fields.deep.z = zlib.deflateRawSync(Buffer.from([1, 0, 2, 0, 3])).toString('base64'); }, /^field deep: its 5 bytes are not whole u16 values$/, 'a deflated field\'s bytes no whole number of values');
faulty(D => { D.fields.vi = { t: 'varint', b: Buffer.from([5, 200]).toString('base64'), src: 'tab' }; }, /^field vi: its last varint is unfinished/, 'a varint left unfinished');
ok(J(DATAK.check(null)) === '["no pack"]' && DATAK.check({}).length === 2, 'check: no pack, and a pack with neither sources nor fields');
{
  const D = JSON.parse(JSON.stringify(PK));
  ok(J(DATAK.advice(D)) === '[]' && J(DATAK.advice(null)) === '[]', 'advice: none for a small pack');
  D.fields.u8.b = Buffer.alloc(160 * 1024).toString('base64');
  D.sources[0].what = 'w'.repeat(200); D.sources[0].where = 'x'.repeat(40); D.sources[1].note = 'n'.repeat(240);
  const a = DATAK.advice(D);
  ok(a.length === 3 && /^field u8: 213 KB of base64 decoded when the story file runs: deflate it \(z\)/.test(a[0]) && /^source tab: its what and where \(240 characters\) are cut/.test(a[1]) && /^source fig: what it is shown under and its note/.test(a[2]) && !DATAK.check(D).some(l => /KB|characters/.test(l)),
    'advice: a large plain field, a source\'s words longer than the headset shows; no faults', a.join('; '));
}

// ---- dataSpots: the numbers a set draws, pickable
const spotsOf = new Function('THREE', take('e2_scene', N2) + '\nreturn dataSpots;')(THREE);
const set = { group: new THREE.Group() }, sp = spotsOf(set, 'isle', 3);
const sig = () => { const o = []; sp.sig(o); return J(o); };
sp.put(0, 'deep', 0, 2, 0, 0, 0, 0.1); sp.put(1, 'deep', 1, 2, 0, 0, -1, 0.1); sp.put(2, 'sum', 1, -1, 2, 0, 0, 0.1);
const s0 = sig();
sp.put(1, 'deep', 1, 2, 0, 0, -1, 0.1);
ok(sig() === s0, 'dataSpots: a put that moves nothing leaves sig as it was (a still pick is not tested again)');
const ray = (o, d) => new THREE.Raycaster(new THREE.Vector3(...o), new THREE.Vector3(...d).normalize());
let h = sp.hit(ray([0, 0, 5], [0, 0, -1]));
ok(h && h.f === 'deep' && h.i === 0 && h.j === 2 && h.k === 0, 'dataSpots: a ray through two spots meets the nearer first', J(h));
ok(sp.hit(ray([0, 5, 5], [0, 0, -1])) === null && sp.hit(ray([0, 0, 5], [0, 0, 1])) === null, 'dataSpots: none through empty space, none behind the ray');
set.group.position.set(10, 0, 0); set.group.updateMatrixWorld(true);
h = sp.hit(ray([12, 0, 5], [0, 0, -1]));
ok(h && h.f === 'sum' && h.i === 1, 'dataSpots: a moved set\'s frame followed (the ray in its own frame)', J(h));
set.group.visible = false;
ok(sp.hit(ray([12, 0, 5], [0, 0, -1])) === null && sig() !== s0, 'dataSpots: none while the set is hidden, and sig says so');
set.group.visible = true;
sp.put(2, 'sum', 1, -1, 2, 0, 0, 0);
ok(sp.hit(ray([12, 0, 5], [0, 0, -1])) === null && J(sp.pos('deep', 1, 2)) === '[0,0,-1]' && J(sp.pos('deep', 1)) === '[0,0,-1]' && sp.pos('sum', 1) === null,
  'dataSpots: a spot of radius 0 taken out; pos of a number (any column with j unsaid), none for one taken out');
{
  sp.put(2, 'sum', 1, -1, NaN, 0, 0, 0.1);
  const s1 = sig();
  sp.put(2, 'sum', 1, -1, NaN, 0, 0, 0.1); sp.put(2, 'sum', 1, -1, 1, 0, 0, NaN);
  ok(sig() === s1 && sp.pos('sum', 1) === null && sp.hit(ray([12, 0, 5], [0, 0, -1])) === null, 'dataSpots: a spot not a number (NaN) taken out, and putting it again is no move (sig as it was)');
}

// ---- the Sources tab and its picks, with a pretend story round them
const P4 = take('e4_explore', ['xOf', 'xSet', ...N4]);
function story(D, xdef) {
  const L = D === undefined ? undefined : DATAK.open(D), X = { scene: 'isle', dataField: '', dataIx: -1, dataCol: -1, dataSrc: '' }, n = { renders: 0 };
  const XDEF = xdef || { dataField: { first: '', kind: 'str' }, dataIx: { first: -1, kind: 'int' }, dataCol: { first: -1, kind: 'int' }, dataSrc: { first: '', kind: 'str' } };
  const s2 = { group: new THREE.Group() };
  s2.datav = spotsOf(s2, 'isle', 2);
  s2.datav.put(0, 'deep', 1, 0, 0, 0, 0, 0.1);
  const GL = { sets: { isle: s2 } }, APP = { mode: 'explore' };
  const args = ['DATAK', 'XDEF', 'X', 'GL', 'SET_ORDER', 'APP', 'renderAll'];
  const body = (L === undefined ? '' : 'const LOOK = arguments[7];\n') + P4 + '\nreturn { dataLook, dataOk, dataOf, dataPress, dataSrcPress, dataRows, pickSig, pickWith, pickPos, pickText, choosePick };';
  const T = new Function(...args, body)(DATAK, XDEF, X, GL, ['isle'], APP, () => { n.renders++; }, L);
  return Object.assign(T, { X, n, APP, set: s2 });
}
{
  const T = story(PK), rows = () => T.dataRows(), kinds = r => r.map(x => (x.big !== undefined ? 'big' : x.title !== undefined ? 'title' : x.chips ? 'chips' : x.list ? 'list' : x.note !== undefined ? 'note' : x.sub !== undefined ? 'sub' : '?'));
  ok(J(kinds(rows())) === '["sub","chips","list","note"]' && /Point at a number/.test(rows()[0].sub), 'the tab: how to pick, the fields as chips, the sources, the pack\'s about line', J(kinds(rows())));
  const chips = rows()[1].chips;
  ok(J(chips.map(c => c.id)) === '["dfield:deep","dfield:per","dfield:sum"]' && rows()[1].head === 'Numbers', 'the fields with a name as chips', J(chips.map(c => c.id)));
  const list = rows()[2].list();
  ok(rows()[2].head === 'Sources' && rows()[2].look === 'legend' && J(rows()[2].max) === '{"xr":4}' && J(list.map(x => [x.name, x.note, x.sw])) === '[["A table","the authors\'","#46d9ff"],["Figure 3","read off","#ffb43b"],["The sums","worked out","#3ee08f"]]',
    'the sources as a legend (every one on the page, four in the headset): each its label, how in a word and its colour', J(list.map(x => [x.name, x.note, x.sw])));
  chips[0].act();
  ok(T.X.dataField === 'deep' && T.X.dataIx === -1 && T.n.renders === 1 && J(kinds(rows()).slice(0, 2)) === '["title","sub"]' && /^6 numbers in kg, from A table and Figure 3\.$/.test(rows()[1].sub),
    'a field\'s chip pressed: the field picked, how many numbers and from which sources', rows()[1].sub);
  T.dataPress('deep');
  ok(T.X.dataField === '', 'pressed again: none');
  // a pick in the scene
  const p = T.pickWith(ray([0, 0, 5], [0, 0, -1]));
  ok(p && p.data === 'isle' && p.f === 'deep' && p.i === 1 && p.j === 0 && J(T.pickPos(p)) === '[0,0,0]', 'pickWith: the number a ray meets in explore mode, and pickPos where it is', J(p));
  ok(J(T.pickText(p)) === '["40.0 kg","Deep, Bo, a · Figure 3"]', 'pickText: the number with its unit, then what it is and its source', J(T.pickText(p)));
  T.APP.mode = 'story';
  ok(T.pickWith(ray([0, 0, 5], [0, 0, -1])) === null, 'pickWith: nothing in the story itself');
  T.APP.mode = 'explore';
  const o = []; T.pickSig(o);
  ok(o[0] === 'isle' && o.length === 3, 'pickSig: the scene and the spots\' signature', J(o));
  T.choosePick(p);
  const r = rows();
  ok(T.X.dataField === 'deep' && T.X.dataIx === 1 && T.X.dataCol === 0 && r[0].big === '40.0 kg' && r[0].col === 'amber' && r[1].sub === 'Deep, Bo, a. From Figure 3: read off a figure by two readers.',
    'choosePick: the number picked; the tab shows it big in the shell\'s colour of how it was got (a key: the page\'s class, the headset\'s VC), what it is and its source', J([r[0], r[1].sub]));
  T.X.dataCol = -1;
  ok(rows()[0].big === '40.0 kg' && rows()[1].sub === 'Deep, Bo, a. From Figure 3: read off a figure by two readers.' && J(T.pickText({ data: 'isle', f: 'deep', i: 1, j: -1 })) === '["40.0 kg","Deep, Bo, a · Figure 3"]',
    'no column picked in a field of several: its first, named in the words as in the number (the tab and the tip alike)', J([rows()[0].big, rows()[1].sub, T.pickText({ data: 'isle', f: 'deep', i: 1, j: -1 })]));
  T.X.dataCol = 0;
  T.choosePick(p);
  ok(T.X.dataField === '' && T.X.dataIx === -1 && T.X.dataCol === -1, 'choosePick again: none');
  list[1].act();
  const rs = rows(), i = rs.findIndex(x => x.list);
  ok(T.X.dataSrc === 'fig' && rs[i].list()[1].on && rs[i + 1].sub === 'Counts with no table. Read off a figure by two readers.' && rs[i + 2].sub === 'Shown under: The authors\' word, 1 December 2026. Two readers',
    'a source\'s row pressed: picked, lit, its what, where and how, what it is shown under and its note', J(rs.slice(i + 1).map(x => x.sub)));
  ok(T.dataOk.field('deep') && T.dataOk.field('') && !T.dataOk.field('nope') && T.dataOk.source('fig') && !T.dataOk.source('nope') && T.dataOk.item(-1) && !T.dataOk.item(-2) && T.dataOk.col(2),
    'dataOk: a field and a source the lookup has, an item and a column from -1');
  T.X.dataField = 'deep'; T.X.dataIx = 5;
  ok(rows()[0].title === 'Deep', 'an item past the field\'s last: the field alone');
}
{
  const T = story(PK, { dataIx: { first: -1, kind: 'int' } }), r = T.dataRows();
  ok(!r.some(x => x.chips) && r.find(x => x.list).list()[0].act === undefined && /Point at a number/.test(r[0].sub) && T.choosePick({ data: 'isle', f: 'deep', i: 0, j: 0 }) === undefined && T.X.dataField === '',
    'a tab without dataField or dataSrc in XDEF: no chips, no pick kept, a source\'s row does nothing', J(r.map(x => Object.keys(x)[0])));
  const D = { sources: SRC, fields: { late: { t: 'u8', z: zlib.deflateRawSync(Buffer.from([1])).toString('base64'), src: 'tab' } } };
  const W = story(D), Lz = DK.open(D);
  ok(/no sources to show/.test(story(undefined).dataRows()[0].sub) && /being read/.test(new Function('DATAK', 'XDEF', 'X', 'GL', 'SET_ORDER', 'APP', 'renderAll', 'const LOOK = arguments[7];\n' + P4 + '\nreturn dataRows;')(DK, {}, { scene: 'isle' }, { sets: {} }, [], {}, () => {}, Lz)()[0].sub)
    && W.dataRows().length > 0, 'no lookup: says so; a lookup not yet ready: says it is being read');
  await Lz.ready;
  // a deflated field read late: the tab drawn again once it is (renderAll), not for a story that has gone (LOAD.gone)
  const tab = (L, load) => { const n = { r: 0 }; const f = new Function('DATAK', 'XDEF', 'X', 'GL', 'SET_ORDER', 'APP', 'renderAll', 'LOAD', 'const LOOK = arguments[8];\n' + P4 + '\nreturn dataRows;')(DK, {}, { scene: 'isle' }, { sets: {} }, [], {}, () => { n.r++; }, load, L); return { f, n }; };
  const La = DK.open(D), A = tab(La, { gone: false }), Lb = DK.open(D), B2 = tab(Lb, { gone: true });
  A.f(); A.f(); B2.f();
  await La.ready; await Lb.ready; await La.repaint; await Lb.repaint;
  ok(A.n.r === 1 && B2.n.r === 0 && !/being read/.test(A.f()[0].sub || ''), 'a field read late: the tab drawn again once, when it is read (not for a story that has gone)', J([A.n.r, B2.n.r]));
  const Lf = DK.open({ sources: SRC, fields: { bad: { t: 'u8', z: Buffer.from('not deflated at all').toString('base64'), src: 'tab', name: 'Bad' }, ok: { v: [1], src: 'tab', name: 'Fine' } } });
  const warn = console.warn; console.warn = () => {};
  await Lf.ready;
  console.warn = warn;
  const rf = tab(Lf, { gone: false }).f();
  ok(!!Lf.failed && /could not be read/.test(rf[0].sub) && rf.some(x => x.list), 'a field that could not be read: the tab says so above the rest', J(rf.map(x => x.sub || x.head)));
}
{
  // more than four sources: every one on the page, four in the headset with the source picked and the picked number's
  // lifted to the top there when they would be past the fourth
  const S6 = [0, 1, 2, 3, 4, 5].map(k => ({ id: 's' + k, label: 'Source ' + k, by: 'Someone', what: 'Counts', how: 'authors', permission: 'CC BY 4.0' }));
  const D6 = { sources: S6, fields: { m: { v: [1, 2, 3, 4, 5, 6], src: S6.map(s => s.id), si: Buffer.from([0, 1, 2, 3, 4, 5]).toString('base64'), name: 'Many' } } };
  const T = story(D6), at = side => T.dataRows().find(x => x.list).list(side).map(x => x.id.slice(5)).join('');
  ok(at('page') === 's0s1s2s3s4s5' && at('xr') === 's0s1s2s3s4s5', 'more than four sources: in order on both sides while nothing is picked past the fourth');
  T.X.dataSrc = 's5';
  ok(at('page') === 's0s1s2s3s4s5' && at('xr') === 's5s0s1s2s3s4', 'the source picked past the fourth: first in the headset, the page in order', at('xr'));
  T.X.dataSrc = ''; T.X.dataField = 'm'; T.X.dataIx = 4;
  ok(at('xr') === 's4s0s1s2s3s5' && T.dataRows()[0].big === '5', 'the picked number\'s source past the fourth: first in the headset', at('xr'));
  T.X.dataSrc = 's1';
  ok(at('xr') === 's4s0s1s2s3s5', 'a source picked among the first four stays where it is', at('xr'));
  const more = T.dataRows().find(x => x.list);
  ok(more.max.page === undefined && more.more(2) === '2 more on the page.', 'no limit on the page; the headset\'s line names the page');
}

// ---- the template's pack: its generator gives it back, no fault, its facts the numbers looked up
const TPL = path.join(ROOT, 'tools', 'packages', 'template-data');
const g = spawnSync(process.execPath, [path.join(TPL, 'data', 'gen_data.mjs'), '--check'], { encoding: 'utf8' });
ok(g.status === 0, 'the template: its generator writes its sets/data.js byte for byte (--check)', g.stdout + g.stderr);
{
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(TPL, 'sets', 'data.js'), 'utf8') + '\nthis.D = YOURKEY_DATA;', ctx);
  const D = ctx.D, L = DATAK.open(D);
  ok(J(DATAK.check(D)) === '[]' && L.done, 'the template: its pack has no fault and opens', DATAK.check(D).join('; '));
  const yr = [...Array(L.n('year')).keys()].map(i => L.get('year', i));
  ok(D.facts.gauges === L.n('gauge') && D.facts.wettest === yr.indexOf(Math.max(...yr)) && L.get('gauge', D.facts.wettest) === D.facts.wettestName
    && D.facts.read === [...Array(L.n('rain')).keys()].filter(i => L.sourceOf('rain', i).how === 'read').length && D.facts.sources === L.sources().length,
  'the template: its facts are the numbers looked up (gauges, the wettest, those read off, sources)', J(D.facts));
  ok(L.shown().every(k => [...Array(L.n(k)).keys()].every(i => !!L.sourceOf(k, i))) && D.sources.every(s => s.example === true),
    'the template: every number shown has its source, every source made up and saying so (example), the sums worked out from made-up numbers too');
  ok(D.sources.every(s => /made up/.test(DATAK.howWords(s)) && !/made.up.*made.up/i.test(s.by + (s.example && !/made.up/i.test(s.by) ? ' (made up)' : ''))),
    'the template: no source of it reads as the authors\' own numbers without made up, and none says made up twice in its list line', J(D.sources.map(s => [DATAK.howWords(s), s.by])));
}

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
