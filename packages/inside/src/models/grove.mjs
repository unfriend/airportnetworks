// The trees next to a headset's seat on the way down over the Prater, in the round. The giver has every tree as two pictures of itself, fine on a page; in a headset the park lies there like a model
// on a table, a tree four centimetres high an arm's length off, and a picture is seen to be flat. These are its own trees (packages/dive3/src/models/park-tree.mjs, park-place.mjs), of fewer and larger
// sprays, each standing round its picture while the seat is near it: some sixty at any height. And the five old trees of ours on the meadow (meadow.mjs), which have no picture.
//   node tools/forms/run.mjs packages/inside/src/models/grove.mjs     -> packages/inside/data/grove.bin
import fs from 'node:fs';
import vm from 'node:vm';
import { crowd } from '../../../../tools/forms/scatter.mjs';
import { smooth } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from '../../../dive3/src/models/park-sun.mjs';
import { trees, packed, path, HIGH, WIDE } from '../../../dive3/src/models/park-place.mjs';
import { tree, plan } from '../../../dive3/src/models/park-tree.mjs';
import { gone, OURS } from './meadow.mjs';
import { sprays } from './grove-leaf.mjs';
const OF = { a: ['chestnut', 21], b: ['lime', 8], c: ['poplar', 4], s: ['shrub', 3] }, FEW = { wood: 1, sides: 4, leaves: 4, size: 2.15, inner: 1, gain: 1.55, open: .8 }, MOST = 42, DOWN = [2.62, 1.50], STEP = .02;
// where the seat hangs at Z, metres east, north and up of the hall's spot (wings/outside.js has it: the trunk's own keys)
const O = vm.runInNewContext(fs.readFileSync(new URL('../wings/outside.js', import.meta.url), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*$/gm, '') + '\nOUTSIDE', { Math, Float64Array, Map, Object, Array, Error, console, Infinity, NaN });
const B = O.HEAD * Math.PI / 180, seat = Z => { const [x, y, z] = O.eyeOf(O.pose(Z, { xr: true })), c = Math.cos(B), s = Math.sin(B); return [x * c - z * s, -x * s - z * c, y]; };
let made = null;
function near() {
  if (made) return made; const T = trees().filter(t => 'abc'.includes(t.kind) && t.s > .45 && !gone(t)).concat(OURS), W = T.map(t => (OURS.includes(t) ? [2.02, .2] : null)), L = { a: [], b: [], c: [], s: [], o: [] }; let most = 0;
  for (let Z = DOWN[0]; Z >= DOWN[1]; Z -= STEP) {
    const [e, n, u] = seat(Z), D = T.map((t, i) => { const h = HIGH[t.kind] * t.s * (1 + t.tall); return [Math.hypot(t.e - e, t.n - n, u - h / 2) / h * ((t.deep || 0) > 14 ? 1.35 : 1), i]; }).filter(d => d[0] < 26 && !OURS.includes(T[d[1]])).sort((a, b) => a[0] - b[0]).slice(0, MOST); most = Math.max(most, D.length);
    for (const [, i] of D) { if (!W[i]) W[i] = [Z + .06, Z - .06]; else W[i][1] = Z - .06; }
  }
  let k = 0; const r = () => { k = (k * 1664525 + 1013904223) % 4294967296; return k / 4294967296; };
  T.concat(OURS).forEach((t, i) => { const far = i >= T.length; if (far) W[i] = [3.0, 1.72]; if (!W[i]) return; const o = OURS.includes(t), g = o ? .74 + .16 * t.tone : .70 + .30 * t.tone, h = r();   // (ours: their finer form comes at 1.72, wings/outer.mjs. The coarser stays till then: it went at 2.02, and at the park's own stop five shadows lay on the grass without a tree)
     L[OURS.includes(t) && !far ? 'o' : t.kind].push({ p: [t.e, 0, -t.n].map(v => Math.round(16 * v) / 16), s: Math.round(64 * t.s) / 64, q: packed({ ...t, shade: .15 * smooth(6, 40, t.deep || 0) }), tint: o ? [.78 * g, .64 * g, .44 * g, 1] : t.red ? [.48 * g, .25 * g, .34 * g, 1] : t.kind === 'b' ? [.60 * g * (.88 + .12 * h), .46 * g, .19 * g, 1] : t.kind === 'c' ? [.38 * g * (.92 + .08 * h), .33 * g, .12 * g, 1] : [.80 * g * (.92 + .08 * h), .69 * g, .56 * g * (.86 + .14 * h), 1], win: W[i].map(v => Math.round(128 * v) / 128) }); });
  // (limes and poplars a good deal darker than their own leaves are in the model: in a headset the few that stood in the round were white among the pictures of all the others)
  // (undergrowth, where trees stand together and a wood begins: elder and young lime round their feet, so that no crown stands on a bare stick on bare ground)
  T.forEach((t, i) => { if (!W[i] || OURS.includes(t) || (t.deep || 0) > 16) return; const by = T.filter(q => q !== t && Math.hypot(q.e - t.e, q.n - t.n) < 17).length; if (by < 2) return;
    for (let k = 0, m = 1 + Math.floor(2.4 * r()); k < m; k++) { const a = 6.283 * r(), d = t.wide * (.26 + .34 * r()), e = t.e + d * Math.cos(a), n = t.n + d * Math.sin(a), s = .55 + .95 * r() * r(), g = .62 + .34 * r(); if (path(e, n) < 3 + s || Math.hypot(e, n) < 60) continue; L.s.push({ p: [e, -.15 * s, -n].map(v => Math.round(16 * v) / 16), s: Math.round(64 * s) / 64, q: packed({ yaw: 6.283 * r(), tall: .3 * (r() - .4), shade: .12 }), tint: [.86 * g, .80 * g, .62 * g, 1], win: W[i].map(v => Math.round(128 * v) / 128) }); } });
  let all = 0, at = 0; for (let Z = DOWN[0]; Z >= DOWN[1]; Z -= STEP) { const n = Object.values(L).flat().filter(q => q.win[0] > Z && q.win[1] <= Z).length; if (n > all) { all = n; at = Z; } } console.log(`  ${Object.entries(L).map(([k, l]) => k + ' ' + l.length).join(', ')} trees, at most ${all} at once (Z ${at.toFixed(2)})`);
  return (made = L);
}
const NEAR = { wood: 1, sides: 6, leaves: 26, size: 1.0, inner: 2, gain: 1.7, open: .8 };   // (those of ours, which one passes by at thirty metres)
const leaves = (kind, how = FEW) => ({ closed: false, outline: [0], mat: { family: 'leaf', side: 'both' }, close: { px: 90, seat: 3, Z: 2 }, build() { const m = tree(plan(...OF[kind]), how), lift = (a, k) => a.forEach((v, i) => { a[i] = k + (1 - k) * v; }), r = (a, k) => a.forEach((v, i) => { a[i] = Math.round(v * k) / k; }); lift(m.ao, .22); lift(m.sun, .18); r(m.pos, 64); r(m.nrm, 16); r(m.col, 64); r(m.ao, 32); r(m.sun, 32); console.log(`  ${kind}: ${m.idx.length / 3} triangles`); return { mesh: [m], morph: false }; } });
export default {
  file: 'grove', unit: 1, uses: [], sun: D3_SUN,
  models: { 'grove.leaf': { closed: false, build(F) { const P = sprays(); return { maps: { 'grove.leaf': { col: F.image(P.w, P.h, (u, v, x, y) => { const o = y * P.w + x; return [P.C[3 * o], P.C[3 * o + 1], P.C[3 * o + 2], P.A[o]]; }), q: .55 } } }; } },
    'grove.a': leaves('a'), 'grove.b': leaves('b'), 'grove.c': leaves('c'), 'grove.s': leaves('s', { wood: -1, leaves: 4, size: 1.5, inner: 1, gain: 1.5, open: .8 }), 'grove.o': leaves('a', NEAR), 'grove.at': { build() { return { crowds: Object.fromEntries(Object.entries(near()).map(([k, l]) => ['grove.at.' + k, crowd(l, { of: 'grove.' + k })])) }; } } },
};
