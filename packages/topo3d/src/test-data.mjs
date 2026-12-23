// The story's data in Node: the lands against topocyte's stored numbers (the story The shape of tissue: packages/topo/src/sets/data.js)
// and against what the picture claims: that the ground is as high as it is far to the nearest cell, so that the water at a height
// covers exactly the circles of that radius. usage: node packages/topo3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), topo = path.join(here, '..', '..', 'topo', 'src', 'sets'), t0 = Date.now();
const ctx = { Buffer, console, require: createRequire(import.meta.url) }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(topo, 'data.js'), 'utf8') + '\nthis.TOPO_DATA = TOPO_DATA;', ctx);
vm.runInContext(fs.readFileSync(path.join(topo, 'tdata.js'), 'utf8').replace(/if \(typeof module !== 'undefined'\)[^\n]*/, '') + '\nthis.TDATA = TDATA;', ctx);
const { TOPO_DATA: D, TDATA: T } = ctx, bad = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FAIL  ') + m); if (!c) bad.push(m); }; await T.ready;
const file = n => { const b = fs.readFileSync(path.join(here, '..', 'data', n + '.bin')), l = b.readUInt32LE(4), h = JSON.parse(b.toString('utf8', 8, 8 + l)); return { h, arr: k => { const a = h.arrays[k], C = { float32: Float32Array, uint16: Uint16Array, uint8: Uint8Array }[a.t], o = 8 + l + a.o; return new C(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + a.n * C.BYTES_PER_ELEMENT)); } }; };
const far = (a, b) => (a.length === b.length ? Math.max(0, ...a.map((v, i) => Math.abs(v - b[i]))) : Infinity), up = a => [...a].sort((x, y) => x - y), pairs = a => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]]);

// one land: its passes against the stored joins, its islands against the stored loops, its ground against the nearest cell
function land(name, f, pre, lo, side, all, h0, h1, tol) {
  const s = f.arr(pre + 'site'), n = s.length / 2, J = f.arr(pre + 'joins'), L = f.arr(pre + 'loops'), joins = [], loops = []; for (let i = 0; i < J.length; i += 5) joins.push(J[i]); for (let i = 0; i < L.length; i += 4) loops.push([L[i], L[i + 1]]);
  const a = far(up(joins), up(h0)); ok(a < tol, `${name}: ${joins.length} passes at topocyte's heights (off by at most ${a.toFixed(4)} µm)`);
  let w = 0; for (const p of loops) w = Math.max(w, Math.min(...h1.map(q => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]))))); ok(loops.length === h1.length && w < tol, `${name}: ${loops.length} islands born and gone at topocyte's heights (${w.toFixed(4)} µm)`);
  const count = f.arr(pre + 'count'), ring = f.arr(pre + 'ring'); let q = 0, worst = 0, m = 0; for (let i = 0; i < n; i++) for (let k = 0; k < count[i]; k++, q++) { if (q % 3) continue; const x = lo[0] + ring[2 * q] / 65535 * side, z = lo[1] + ring[2 * q + 1] / 65535 * side, d = Math.hypot(x - s[2 * i], z - s[2 * i + 1]); let e = 1e9; for (const [X, Y] of all) e = Math.min(e, Math.hypot(X - x, Y - z)); worst = Math.max(worst, d - e); m++; }
  ok(worst < .02, `${name}: at ${m} points of the regions' edges the cell whose ground it is is the nearest (off by at most ${worst.toFixed(4)} µm)`); return { joins, loops };
}
const cells = c => Array.from({ length: c.n }, (_, i) => [c.x[i], c.y[i]]), l = file('land'), P = D.patch, sites = pairs(l.arr('site')), A = land('the patch', l, '', l.h.lo, l.h.side, sites, P.h0, pairs(P.h1), .006);
{ let w = 0; sites.forEach((p, i) => { w = Math.max(w, Math.hypot(p[0] - T.patch.x[i], P.side - p[1] - T.patch.y[i])); }); ok(sites.length === T.patch.n && w < .11, `the patch's ${T.patch.n} cells where the study has them (its y runs up, the slide's down; off by at most ${w.toFixed(3)} µm)`); }
ok(P.snaps.every((r, k) => A.joins.filter(v => v > r + .0005).length + 1 === P.betti[k][0] && T.betti(P.h1, r) === P.betti[k][1]), `lakes and islands at ${P.snaps.join(', ')} µm: ${P.betti.map(b => b.join(' and ')).join(', ')}`);
const long = pairs(P.h1).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a)); ok(Math.hypot(long[0] - P.loop[0], long[1] - P.loop[1]) < .02, `the longest life is the study's own loop: ${long.join(' to ')} µm`);
const s = file('slice'), c = s.arr('cell'), S = T.tile; { let w = 0; for (let i = 0; i < S.n; i++) w = Math.max(w, Math.hypot(c[3 * i] - S.x[i], c[3 * i + 1] - S.y[i])); ok(c.length === 3 * S.n && w < .11, `the slice: ${S.n} cells where the cell finder found them (off by at most ${w.toFixed(3)} µm)`); }
const g = file('scar'), Q = T.slide, gs = g.arr('site'); { let w = 0; for (let i = 0; i < Q.n; i++) w = Math.max(w, Math.hypot(gs[2 * i] - Q.x[i], gs[2 * i + 1] - Q.y[i])); ok(gs.length === 2 * Q.n && w < .11, `the new slide: ${Q.n} cells (off by at most ${w.toFixed(3)} µm)`); }
const v = D.slide.e.cell, own = [...g.arr('own')].sort((a, b) => a - b), by = cells(Q).map((p, i) => [Math.hypot(p[0] - Q.x[v], p[1] - Q.y[v]), i]).filter(p => p[0] <= 50).map(p => p[1]); ok(g.h.cell === v && own.join() === by.join(), `the story's cell ${v + 1} with every cell within 50 µm: ${own.length}`);
land('its piece', g, 'o_', g.h.o.lo, g.h.o.side, own.map(i => [Q.x[i], Q.y[i]]), T.slide.localH0(v), pairs(T.slide.localH1(v)), .3);
ok(Math.abs(Q.lo50[v] - D.slide.e.logOdds) < .01, `its score as stored: ${Q.lo50[v].toFixed(2)}`);
console.log(`${bad.length ? bad.length + ' failed' : 'all well'}, ${Date.now() - t0} ms`); process.exit(bad.length ? 1 : 0);
