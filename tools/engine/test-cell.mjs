// The cell parts' test (S1, 9 December 2026; tools/engine/SPEC.md, "The cell (S1)"): e1_head.js's CELLK (@cell-data) and
// e2_scene.js's BALLD, CELLD and cellSet (@cell), in Node, the parts' text as the builds and engine.js paste it (parts.mjs),
// three.js and the kit as the stories have them:
// - the model: CELLK.model() is ppicell's cell (packages/ppicell/src/sets/cell.js, its CELL) to the last bit, and
//   CELLK.model({ axes: 'spatial' }) spatial's (packages/spatial/src/sets/model.js, its CELL, pores and all), their
//   numbers, erMask and eScale alike; the organelles inside the membrane and clear of the nucleus;
// - the proteins: CELLK.parse reads the template's list and spatial's whole list (its hints too) and refuses, naming the
//   line, a line of the wrong form, a place or hint it does not know, a symbol twice and a place twice;
// - placements by compartment: every ball of spatial's list and the template's where its place and hint say (on the
//   membrane, inside or outside it, in the cytosol clear of the nucleus, in the nucleus clear of the nucleolus, on the
//   envelope or in a pore, on an ER sheet where the sheet is, in a Golgi cisterna, on, in or around a mitochondrion, a
//   lysosome, an endosome or a peroxisome, on a microtubule or under the membrane on actin), none outside the cell that
//   is not outside or on the membrane's outer face; the same layout twice, and a protein added changes no other's spots;
// - the moves: a move starts where its protein is (else refused), crosses the envelope through the nearest pore, is at
//   its start at 0 and on its ends at 1, and is a function of its param alone (any order of seeks gives the same balls);
// - the set: cellSet's params (the seven, with their rest values), update(S) seekable (the same params give the same balls,
//   colours and shares whatever came before), the organelles revealed one by one (<k>_org), a place alone (<k>_iso) and a
//   protein selected (<k>_sel), its anchors (sel and mover follow), views and controls, keepClear (the skins kept clear,
//   the balls not sampled), explore(), cellv.hit and pos;
// - the counts within DRAW (tools/packages/DRAWING.md): the skins' triangles as CELLK.tris says and three.js makes them
//   (28,024 at the default detail, 115,584 at 1), the draws, the template's balls (216) and spatial's whole list as real
//   spheres (within DRAW.spheres80), the template's whole cell within 50,000 triangles;
// - the template's data and move (tools/packages/template-cell/sets/data.js): its facts are its proteins' and the move's.
// usage: node tools/engine/test-cell.mjs   (exits 1 on a failure)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const J = x => JSON.stringify(x);

// ---- the parts, as a story takes them: the groups' names in their order (@cell-data, @cell), DRAW beside them
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const N1 = names('cell-data', 'e1_head'), N2 = names('cell', 'e2_scene');
ok(J(N1) === J(['CELLK']) && J(N2) === J(['BALLD', 'CELLD', 'cellSet']), 'the groups: @cell-data is CELLK, @cell BALLD, CELLD and cellSet', J([N1, N2]));
const text = take('e1_head', N1) + '\n' + take('e2_scene', ['DRAW', ...N2]);
const { CELLK, BALLD, CELLD, cellSet, DRAW } = new Function('THREE', 'K', text + '\nreturn { CELLK, BALLD, CELLD, cellSet, DRAW };')(THREE, K);
const { CELLK: NODE } = await import('./cellk.mjs');
ok(J(NODE.model({ axes: 'spatial' }).mitos) === J(CELLK.model({ axes: 'spatial' }).mitos) && NODE.PLACES.length === 13, 'tools/engine/cellk.mjs runs the same text in Node');

// ---- the model: ppicell's and spatial's cells
const plain = C => J(Object.fromEntries(Object.entries(C).filter(([, v]) => typeof v !== 'function')));
const ppiText = fs.readFileSync(path.join(ROOT, 'packages', 'ppicell', 'src', 'sets', 'cell.js'), 'utf8');
const pm = /\n  const mul = seed[\s\S]*?\n  const CELL = \(\(\) => \{[\s\S]*?\n  \}\)\(\);\n/.exec(ppiText);
ok(!!pm, "ppicell's cell found (packages/ppicell/src/sets/cell.js: mul, perp and CELL)");
const PPI = pm && new Function('v3', 'clamp', pm[0] + '\nreturn CELL;')(K.v3, K.clamp);
const spText = fs.readFileSync(path.join(ROOT, 'packages', 'spatial', 'src', 'sets', 'model.js'), 'utf8');
const sh = [/\nconst clamp = .*\n/, /\nfunction mulberry\(seed\) \{[\s\S]*?\n\}\n/, /\nconst v3 = \{[\s\S]*?\n\};\n/, /\nconst perp = .*\n/, /\nconst CELL = \(\(\) => \{[\s\S]*?\n\}\)\(\);\n/].map(r => r.exec(spText));
ok(sh.every(Boolean), "spatial's cell found (packages/spatial/src/sets/model.js: clamp, mulberry, v3, perp and CELL)");
const SPA = sh.every(Boolean) && new Function(sh.map(m => m[0]).join('') + '\nreturn CELL;')();
const C0 = CELLK.model(), CS = CELLK.model({ axes: 'spatial' });
if (PPI) {
  const { pores, ...rest } = C0;
  ok(plain(rest) === plain(PPI), "CELLK.model() is ppicell's cell, every number (its pores aside: ppicell draws none)");
}
if (SPA) ok(plain(CS) === plain(SPA), "CELLK.model({ axes: 'spatial' }) is spatial's cell, every number, its 44 pores too");
ok(plain(C0) !== plain(CS) && J(C0.lysos) === J(CS.lysos) && J(C0.mitos.map(m => m.c)) === J(CS.mitos.map(m => m.c)), "the two cells differ only in the mitochondria's axes");
const dirs = [];
for (let i = 0; i < 200; i++) { const z = 1 - 2 * (i + 0.5) / 200, s = Math.sqrt(1 - z * z), t = i * 2.39996; dirs.push([s * Math.cos(t), z, s * Math.sin(t)]); }
if (PPI && SPA) ok(dirs.every(d => [0, 1, 2].every(k => C0.erMask(d, k) === PPI.erMask(d, k) && C0.erMask(d, k) === SPA.erMask(d, k)) && C0.eScale(d) === PPI.eScale(d) && C0.eScale(d) === SPA.eScale(d)),
  "erMask and eScale are both cells', 200 directions, the three sheets");
ok(C0.mitos.length === 7 && C0.lysos.length === 7 && C0.endos.length === 8 && C0.peroxs.length === 5 && C0.pores.length === 44 && C0.mts.length > 10,
  `the organelles: 7 mitochondria, 7 lysosomes, 8 endosomes, 5 peroxisomes, 44 pores, ${C0.mts.length} microtubules`);
const len = a => Math.hypot(a[0], a[1], a[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const orgs = [...C0.mitos.map(m => [m.c, m.a]), ...C0.lysos.map(o => [o.c, o.r]), ...C0.endos.map(o => [o.c, o.r]), ...C0.peroxs.map(o => [o.c, o.r])];
ok(orgs.every(([c, r]) => C0.eScale(c) < 0.95 - r * 0.5 && len(sub(c, C0.nuc.c)) > C0.nuc.r + r), 'every organelle inside the membrane and clear of the nucleus');
ok(J(CELLK.model({ seed: 5 }).mitos) !== J(C0.mitos) && CELLK.model({ pores: 12 }).pores.length === 12, 'the options: another seed, another cell; pores as many as asked');

// ---- the proteins read
const tpl = new Function(fs.readFileSync(path.join(ROOT, 'tools', 'packages', 'template-cell', 'sets', 'data.js'), 'utf8').replace(/\nif \(typeof module[^\n]*/, '') + '\nreturn YOURKEY_DATA;')();
const spList = /\nconst PROTEINS = `([\s\S]*?)`/.exec(spText)[1];
const PT = CELLK.parse(tpl.proteins), PS = CELLK.parse(spList);
ok(PT.length === 26 && PT[0].sym === 'INS' && J(PT.find(p => p.sym === 'RELA').at) === J([{ place: 'cyto', hint: '' }, { place: 'nuc', hint: '' }]), "the template's 26 proteins read, RELA in the cytosol and the nucleus", PT.length);
ok(PS.length === spList.trim().split('\n').filter(l => l.trim() && l.trim()[0] !== '#').length && PS.length > 200, `spatial's whole list read (${PS.length} proteins), its hints too (pore-in, pore-out among them)`);
const refuses = (t, re, what) => { let m = ''; try { CELLK.parse(t); } catch (e) { m = e.message; } ok(re.test(m), `CELLK.parse refuses ${what}`, m || 'no error'); };
refuses('A|a|b|pm\nB|b|c', /line 2 .*SYM\|name/, 'a line of the wrong form, naming its line');
refuses('A|a|b|pm\n\n# x\nB|b|c|golgy', /line 4 .*no place golgy/, 'a place it does not know');
refuses('A|a|b|mito:matrix', /no hint matrix/, 'a hint it does not know');
refuses('A|a|b|pm\nA|a|b|cyto', /A is there twice/, 'a symbol twice');
refuses('A|a|b|pm cyto pm:in', /a place named twice/, 'a place twice');
refuses('A|a|b|nuc:in:x', /nuc:in:x: one hint a place/, 'more than one hint on a place (nuc:in:x)');
refuses('A|a|b|nuc:pore', /the hint pore fits only ne/, 'a hint where it means nothing (nuc:pore)');
refuses('A|a|b|cyto:mt', /the hint mt fits only cytosk/, 'a hint where it means nothing (cyto:mt)');
refuses('A|a|b|lyso cyto:in', /the hint in fits only pm ne er golgi mito lyso endo perox/, 'in or out on a place with no inside (cyto:in)');
refuses('A|a|b, c|d|pm', /four fields, \| between them: no \| inside one/, 'a | inside a field, saying | is the separator');
ok(CELLK.parse('# only a comment\n\n').length === 0, 'comments and blank lines are no proteins');
ok(CELLK.ix('er') === 7 && CELLK.ix('') === -1 && CELLK.org('cyto') === -1 && CELLK.org('ne') === CELLK.org('nuc') && CELLK.hex('pm') === '#4dc7ff', 'ix, org and hex');

// ---- placements by compartment
const perpP = d => { const c = Math.abs(d[0]) < 0.9 ? [0, d[2], -d[1]] : [-d[2], 0, d[0]], l = len(c); return [c[0] / l, c[1] / l, c[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const segD = (p, a, b) => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))); return len(sub(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t])); };
const E = 1e-4;
function where(C, p, place, hint) {
  const N = C.nuc, dn = len(sub(p, N.c)), e = C.eScale(p), d = sub(p, N.c).map(x => x / dn);
  const many = { mito: C.mitos, lyso: C.lysos, endo: C.endos, perox: C.peroxs }[place];
  switch (place) {
    case 'ext': return e > 1.06 - E && e < 1.18 + E;
    case 'pm': return Math.abs(e - (hint === 'in' ? 0.972 : hint === 'out' ? 1.012 : 0.99)) < E;
    case 'cyto': return e < 0.88 && dn > 0.56;
    case 'cytosk': return hint === 'actin' ? e > 0.925 - E && e < 0.945 + E : C.mts.some(m => m.some((a, k) => k && segD(p, m[k - 1], a) < 0.0081));
    case 'nuc': return dn < N.r * 0.9 + E && len(sub(p, C.nucl.c)) > C.nucl.r * 1.15;
    case 'nucl': return len(sub(p, C.nucl.c)) < C.nucl.r * 0.85 + E;
    case 'ne': {
      if (hint && hint.startsWith('pore')) {
        const [lo, hi] = hint === 'pore-in' ? [0.955, 0.965] : hint === 'pore-out' ? [1.035, 1.045] : [0.99, 1.01];
        return C.pores.some(q => { const r = dot(sub(p, N.c), q), side = len(sub(sub(p, N.c), q.map(x => x * r))); return r > N.r * lo - E && r < N.r * hi + E && Math.abs(side - 0.0125) < E; });
      }
      return Math.abs(dn - N.r * (hint === 'in' ? 0.975 : hint === 'out' ? 1.025 : 1)) < E;
    }
    case 'er': { const off = hint === 'in' ? [0] : hint === 'out' ? [0.008] : [0.004, -0.004]; return [0, 1, 2].some(k => off.some(o => Math.abs(dn - C.er.r[k] - o) < E) && C.erMask(d, k) > 0.05); }
    case 'golgi': { const off = hint === 'in' ? [0] : hint === 'out' ? [0.008] : [0.004, -0.004]; return [0, 1, 2, 3, 4].some(k => off.some(o => Math.abs(dn - C.golgi.r[k] - o) < E) && Math.acos(Math.max(-1, Math.min(1, dot(d, C.gdir)))) < C.golgi.ang[k]); }
    case 'mito': return many.some(m => { const p1 = perpP(m.axis), p2 = cross(m.axis, p1), q = sub(p, m.c), r = Math.hypot(dot(q, m.axis) / m.a, dot(q, p1) / m.b, dot(q, p2) / m.b);
      return hint === 'in' ? r < 0.62 + E : Math.abs(r - (hint === 'out' ? 1.08 : 1)) < 1e-3; });
    default: return many.some(o => { const r = len(sub(p, o.c)) / o.r; return hint === 'in' ? r < 0.8 + E : Math.abs(r - (hint === 'out' ? 1.14 : 1)) < 1e-3; });
  }
}
for (const [label, C, P] of [['spatial\'s list in spatial\'s cell', CS, PS], ['the template\'s list in the default cell', C0, PT]]) {
  const L = CELLK.layout(C, P, { per: 6 }), wrong = [];
  let outside = 0;
  for (const [pi, q, first, count] of L.runs) {
    const at = P[pi].at.find(a => CELLK.ix(a.place) === q);
    for (let j = first; j < first + count; j++) {
      const p = [L.ball[4 * j], L.ball[4 * j + 1], L.ball[4 * j + 2]];
      if (!where(C, p, at.place, at.hint)) wrong.push(`${P[pi].sym} ${at.place}${at.hint ? ':' + at.hint : ''} ball ${j}`);
      if (C.eScale(p) > 1 && at.place !== 'ext' && !(at.place === 'pm' && at.hint === 'out')) outside++;
      if (L.place[j] !== q || L.prot[j] !== pi || L.ball[4 * j + 3] !== Math.fround(0.013) || !(L.rand[j] >= 0 && L.rand[j] < 1)) wrong.push(`${P[pi].sym}: its record`);
    }
  }
  ok(wrong.length === 0, `${label}: every ball (${L.n}) where its place and hint say`, wrong.slice(0, 6).join('; ') + (wrong.length > 6 ? ` ... (${wrong.length})` : ''));
  ok(outside === 0, `${label}: no ball outside the cell but those outside it or on the membrane's outer face`, outside);
  ok(L.n === 6 * P.reduce((a, p) => a + p.at.length, 0) && L.of.every(([f, c], i) => c === 6 * P[i].at.length && (i === 0 ? f === 0 : f === L.of[i - 1][0] + L.of[i - 1][1])), `${label}: 6 balls a protein in each of its places, each protein's together`);
  ok(J(L.used) === J(CELLK.PLACES.map(p => p[0]).filter(k => P.some(p => p.at.some(a => a.place === k)))), `${label}: the places used, in PLACES' order`, J(L.used));
}
{
  const a = CELLK.layout(C0, PT, { per: 8 }), b = CELLK.layout(C0, PT, { per: 8 });
  ok(J([...a.ball]) === J([...b.ball]) && J([...a.rand]) === J([...b.rand]), 'the same layout twice');
  const PX = CELLK.parse('NEW|new|added first|cyto mito\n' + tpl.proteins), c = CELLK.layout(C0, PX, { per: 8 });
  const same = PT.every((p, i) => { const [f, n] = a.of[i], [g] = c.of[i + 1]; for (let j = 0; j < 4 * n; j++) if (a.ball[4 * f + j] !== c.ball[4 * g + j]) return false; return true; });
  ok(same, 'a protein added (first in the list) changes no other protein\'s spots');
  const d = CELLK.layout(C0, PT, { per: 8, seed: 2 });
  ok(J([...a.ball]) !== J([...d.ball]) && CELLK.layout(C0, PT, { per: 8, size: 0.02 }).ball[3] === Math.fround(0.02), 'the options: another seed, other spots; size the balls\' radius');
}

// ---- the moves
{
  const L = CELLK.layout(C0, PT, { per: 8 }), M = CELLK.moves(C0, L, PT, tpl.moves), m = M[0], rela = PT.findIndex(p => p.sym === 'RELA');
  ok(M.length === 1 && m.prot === rela && m.first === L.of[rela][0] && m.count === 8 && m.to0 === L.of[rela][0] + 8 && m.toN === 8 && m.via, `the template's move: RELA's 8 balls in the cytosol to its 8 in the nucleus, through a pore`, J({ first: m.first, count: m.count, to0: m.to0, via: !!m.via }));
  const pick = (C, mm) => { let best = -2, v = null; const c = [0, 0, 0]; for (let j = 0; j < mm.count; j++) for (let a = 0; a < 3; a++) c[a] += L.ball[4 * (mm.first + j) + a] / mm.count;
    const n = sub(c, C.nuc.c), l = len(n); for (const q of C.pores) { const x = dot(q, n) / l; if (x > best) { best = x; v = q; } } return v; };
  ok(J(m.via) === J(pick(C0, m)), 'through the pore nearest the travellers');
  const at = u => { const o = new Float32Array(L.ball); CELLK.moveAt(C0, L, m, u, o); return o; };
  const slice = (o, f, n) => [...o.slice(4 * f, 4 * (f + n))];
  ok(J(slice(at(0), m.first, m.count)) === J(slice(L.ball, m.first, m.count)), 'at 0 the travellers are at their start');
  const end = at(1), home = [];
  for (let j = 0; j < m.count; j++) home.push(Math.max(...[0, 1, 2].map(a => Math.abs(end[4 * (m.first + j) + a] - L.ball[4 * (m.to0 + j) + a]))));
  ok(Math.max(...home) < 1e-6, 'at 1 each traveller is on its ball in the nucleus', Math.max(...home));
  const seq = [0.3, 0.8, 0.1, 0.55, 0.3], o1 = new Float32Array(L.ball);
  for (const u of seq) CELLK.moveAt(C0, L, m, u, o1);
  ok(J([...o1]) === J([...at(0.3)]), 'seekable: 0.3 after 0.8, 0.1 and 0.55 is 0.3 from the start');
  const mid = at(0.5), passes = [];
  for (let u = 0; u <= 1.0001; u += 0.02) { const o = at(u); for (let j = 0; j < m.count; j++) { const p = [o[4 * (m.first + j)], o[4 * (m.first + j) + 1], o[4 * (m.first + j) + 2]], r = len(sub(p, C0.nuc.c)); if (Math.abs(r - C0.nuc.r) < 0.01) passes.push(dot(sub(p, C0.nuc.c), m.via) / r); } }
  ok(passes.length > 0 && passes.every(c => c > 0.995), 'each traveller crosses the envelope at its pore', passes.length ? Math.min(...passes) : 'none crossed');
  ok(mid.some((x, i) => x !== L.ball[i]), 'half way they are on their way');
  ok(CELLK.moveU(m, 0, 0.5) === 0 && CELLK.moveU(m, 1, 0.99) === 1 && CELLK.moveU({ a: 0.2, b: 0.6 }, 0.1, 0) === 0 && CELLK.moveU({ a: 0.2, b: 0.6 }, 0.7, 1) === 1, 'moveU: none before its stretch, all home after it');
  const refused = list => { try { CELLK.moves(C0, L, PT, list); return ''; } catch (e) { return e.message; } };
  ok(/RELA lists no mito/.test(refused([{ sym: 'RELA', from: 'mito', to: 'nuc' }])) && /no protein XYZ/.test(refused([{ sym: 'XYZ', from: 'cyto', to: 'nuc' }])) && /no place nowhere/.test(refused([{ sym: 'RELA', from: 'cyto', to: 'nowhere' }])),
    'a move from a place the protein does not list, of a protein not there or to a place there is not: refused');
  const M2 = CELLK.moves(C0, L, PT, [{ sym: 'GAPDH', from: 'cyto', to: 'mito' }]);
  ok(M2[0].via === null && M2[0].to0 === -1 && M2[0].T.length === 3 * 8 && [...Array(8).keys()].every(j => where(C0, [M2[0].T[3 * j], M2[0].T[3 * j + 1], M2[0].T[3 * j + 2]], 'mito', '')),
    'a move to a place the protein does not list: no pore on the way, spots of its own there');
}

// ---- the set
const D = DRAW.spheres80 || BALLD.DEF.spheres80;
const set = cellSet(K, { proteins: tpl.proteins, moves: tpl.moves, per: 8, detail: 0.5 }, 'cell'), V = set.cellv;
const P0 = set.params;
ok(J(P0) === J({ cell_a: 0, cell_shell: 1, cell_org: 10, cell_prot: 1, cell_iso: -1, cell_sel: -1, cell_move: 0 }), 'the params and their rest values', J(P0));
const S = o => Object.assign({}, P0, { cell_a: 1 }, o);
const snap = () => { const B = V.balls; return J([[...B.ball], [...B.col]]); };
const steps = [S({ cell_move: 0.4 }), S({ cell_iso: CELLK.ix('er') }), S({ cell_sel: 6, cell_prot: 0.5 }), S({ cell_org: 3.5, cell_shell: 0.4 }), S({ cell_move: 1 })];
const want = steps.map(s => { const f = cellSet(K, { proteins: tpl.proteins, moves: tpl.moves, per: 8, detail: 0.5 }, 'cell'); f.update(s, 0); const B = f.cellv.balls; return J([[...B.ball], [...B.col]]); });
const order = [4, 2, 0, 3, 1, 0, 4];
ok(order.every(i => { set.update(steps[i], 0); return snap() === want[i]; }), 'seekable: the same params give the same balls and colours, whatever came before (7 seeks)');
set.update(S({ cell_org: 3.5 }), 0);
const uK = [];
set.group.traverse(o => { if (o.material && o.material.uniforms && o.material.uniforms.uK) uK.push(o.material.uniforms.uK.value); });
ok(uK.some(v => v === 1) && uK.some(v => v === 0) && uK.some(v => v > 0.49 && v < 0.51), 'the organelles revealed one by one: at 3.5 the first three whole, the fourth half, the rest not yet', J([...new Set(uK.map(v => +v.toFixed(2)))]));
{
  const shown = []; set.group.traverse(o => { if ((o.isMesh || o.isLineSegments) && !V.balls.objects().includes(o) && o.material.uniforms) shown.push([o.material.uniforms.uK.value, o.visible]); });
  ok(shown.length > 0 && shown.every(([k, v]) => v === (k > 0)), 'an organelle not yet revealed costs no draw (hidden at 0, shown above)', J(shown));
}
{
  const er = CELLK.ix('er'), L = V.L, B = V.balls;
  set.update(S({ cell_iso: er }), 0);
  let brightIn = 0, dimOut = 0, nIn = 0, nOut = 0;
  for (let i = 0; i < L.n; i++) { const c = B.col[4 * i] + B.col[4 * i + 1] + B.col[4 * i + 2]; if (L.place[i] === er) { nIn++; if (c > 1.2 * 255) brightIn++; } else { nOut++; if (c < 0.3 * 3 * 255) dimOut++; } }
  ok(nIn > 0 && brightIn === nIn && dimOut === nOut, `a place alone (cell_iso: the ER): its ${nIn} balls bright, the other ${nOut} dim`, J({ brightIn, dimOut }));
  set.update(S({ cell_sel: 6 }), 0);
  const [f, n] = L.of[6];
  ok(B.ball[4 * f + 3] > L.size * 1.5 && B.ball[4 * (f + n) + 3] === Math.fround(L.size) && J(set.anchors.sel()) === J([B.ball[4 * f], B.ball[4 * f + 1], B.ball[4 * f + 2]]), 'a protein selected (cell_sel: RELA): its balls larger, the anchor sel on it');
  set.update(S({ cell_move: 0.5 }), 0);
  const mv = set.anchors.mover();
  ok(J(mv) === J(V.pos(V.M[0].first)) && J(mv) !== J([L.ball[4 * V.M[0].first], L.ball[4 * V.M[0].first + 1], L.ball[4 * V.M[0].first + 2]]), 'the anchor mover follows the first traveller');
  set.update(S({ cell_move: 0.5, cell_sel: 0 }), 0);
  const a1 = set.anchors.sel(), a2 = set.anchors.mover();
  ok(a1 !== a2 && J(a1) === J(V.pos(L.of[0][0])) && J(a2) === J(V.pos(V.M[0].first)) && J(a1) !== J(a2), 'the anchors sel and mover each their own array: a caller holding both sees both');
  set.update(S({ cell_move: 1 }), 0);
  set.update(S({ cell_prot: 0 }), 0);
  ok(V.balls.group.visible === false, 'no proteins at cell_prot 0: their draw hidden');
}
ok(['centre', 'pm', 'nuc', 'nucl', 'ne', 'er', 'golgi', 'mito', 'lyso', 'endo', 'perox', 'cytosk', 'centro'].every(a => Array.isArray(set.anchors[a]) && set.anchors[a].length === 3 && set.anchors[a].every(Number.isFinite)) && typeof set.anchors.sel === 'function',
  'the anchors: the centre, each organelle, sel and mover');
ok(J(Object.keys(set.cam)) === J(['default', 'close', 'nucleus']) && set.cam.default.length === 6 && J(set.controls[0].options.map(o => o[0])) === J(['default', 'close', 'nucleus']), 'the views (default, close, nucleus) and the view control');
ok(J(set.explore()) === J({ cell_org: 10, cell_prot: 1 }), 'explore(): every organelle and protein shown');
{
  const skin = []; set.group.traverse(o => { if (o.isMesh && !V.balls.objects().includes(o)) skin.push(o); });
  ok(typeof set.keepClear === 'function' && V.balls.objects().every(o => typeof set.keepClear(o) === 'function' && set.keepClear(o)() === false) && skin.every(o => set.keepClear(o) === null), 'keepClear: the skins kept clear (as every mesh), the balls not sampled');
}
{
  set.update(S({}), 0);
  set.group.updateMatrixWorld(true);
  const i = V.L.of[0][0], p = V.pos(i), from = new THREE.Vector3(p[0], p[1], p[2] + 3), rc = new THREE.Raycaster(from, new THREE.Vector3(0, 0, -1));
  const h = V.hit(rc);
  ok(h && h.p === V.L.prot[h.i] && h.t > 2.9 && h.t < 3.05, 'cellv.hit: a ray down onto a ball finds a protein', J(h));
  // (the Cell tab's pick, @cell-pane's pickWith~3 as a story pastes it: the same ball pointed at from two distances is the
  // same pick, so the headset's tip, keyed on its JSON, is not drawn again while a hand shakes)
  const P4 = parts('e4_explore'), pw = new Function('SET_ORDER', 'GL', 'APP', 'X', P4.get('cellOf') + '\n' + P4.get('pickWith~3') + '\nreturn pickWith;')(['cell'], { sets: { cell: set } }, { mode: 'explore' }, { scene: 'cell' });
  const far = new THREE.Raycaster(new THREE.Vector3(p[0], p[1], p[2] + 3.2), new THREE.Vector3(0, 0, -1)), k1 = pw(rc), k2 = pw(far);
  ok(k1 && k1.i === h.i && J(k1) === J(k2) && !('t' in k1), 'the pick (pickWith~3): the same ball from 3 m and 3.2 m is the same pick, no distance in it', J([k1, k2]));
}

// ---- the counts within DRAW
const T5 = CELLK.tris(0.5), T1 = CELLK.tris(1);
ok(T5.all === 28024 && T1.all === 115584, `the skins: ${T5.all} triangles at the default detail, ${T1.all} at 1 (the segments the two cells use)`, J([T5.all, T1.all]));
{
  const sk = CELLD.skins(K, K.newSet('t'), C0, {}), sk1 = CELLD.skins(K, K.newSet('t1'), C0, { detail: 1 });
  let draws = 0; sk.group.traverse(o => { if (o.isMesh || o.isLineSegments) draws++; });
  ok(sk.tris === T5.all && sk1.tris === T1.all, 'three.js makes the skins with as many triangles as CELLK.tris says', J([sk.tris, sk1.tris]));
  // (the mitochondria's cristae: each vertex's own coordinate over its copy's length runs -1 to 1, as the two cells' shader
  // reads it; the ER's own coordinates its sheet's sphere, unscaled)
  const mg = sk.objs.mito[0].geometry, mO = mg.attributes.aO.array, mP = mg.attributes.aP.array;
  let mx = 0; for (let i = 0; i < mP.length; i++) mx = Math.max(mx, Math.abs(mO[3 * i] / mP[i]));
  ok(mx > 0.99 && mx <= 1.0001, `the mitochondria's own coordinates scaled as the two cells': max |aO.x / aP| ${mx.toFixed(4)} (1 is theirs)`);
  const eg = sk.objs.er[0].geometry, eO = eg.attributes.aO.array, eP = eg.attributes.aP.array;
  let ew = 0; for (let i = 0; i < eP.length; i++) ew = Math.max(ew, Math.abs(Math.hypot(eO[3 * i], eO[3 * i + 1], eO[3 * i + 2]) - C0.er.r[eP[i]]));
  ok(ew < 1e-5, "the ER's own coordinates on its sheets' spheres (each sheet's radius, its number in aP)", ew);
  ok(draws <= 13, `the skins in ${draws} draws (13 at most: one an organelle kind, the mitochondria's two membranes, the pores, the centrosome, the cytoskeleton)`);
  const st = V.balls.stats();
  ok(st.way === 'ico80' && st.balls === 216 && st.draws === 1 && st.tris === 216 * 80, `the template's proteins: 216 real spheres in one draw (${st.tris} triangles)`, J(st));
  const all = sk.tris + st.tris;
  ok(V.tris() === all && all < 50000, `the template's whole cell: ${all} triangles, within 50,000 (DRAWING.md, "Triangles and meshes": a shipped chapter draws up to 344,400 an eye; the exposome's skins 26,448)`);
  const LS = CELLK.layout(CS, PS, { per: 6 });
  ok(LS.n <= D, `spatial's whole list at 6 a place: ${LS.n} balls, within DRAW.spheres80 (${D}): real spheres`);
  const big = cellSet(K, { proteins: 'X|x|y|cyto', per: D + 1 }, 'big');
  ok(big.cellv.balls.stats().way === 'imp', 'past DRAW.spheres80 balls the set draws impostors');
}
ok(tpl.facts.proteins === PT.length && tpl.facts.places === new Set(PT.flatMap(p => p.at.map(a => a.place))).size && PT[tpl.facts.moverIx].sym === tpl.facts.mover && J(tpl.madeFacts(C0)) === J({ mitos: 7, lysos: 7, endos: 8, peroxs: 5, pores: 44 }),
  "the template's facts are its proteins' and its move's, its made facts the cell's");

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
