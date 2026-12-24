// Tests of the model kit and of the story's loader (packages/dive3/src/sets/forms.js). About a minute:
//   node tools/forms/test-forms.mjs [part ..]      parts: axes balls units rings sheets levels outline pack cut letgo leaving hash runs proofs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { loadThree } from '../lib/three.mjs';
import * as F from './kit.mjs';
import { write, read } from './pack.mjs';
import { clusters } from './leave.mjs';
import { hashes, entries, buildOne, fileHash } from './run.mjs';
import { custom } from './field.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../..'), want = process.argv.slice(2), t00 = Date.now(); let bad = 0;
const ok = (c, s) => { console.log((c ? '  ok  ' : '  BAD ') + s); if (!c) bad++; }, throws = (f, s) => { let t = false; try { f(); } catch (e) { t = e.message; } ok(!!t, s + (t ? ` (${t.slice(0, 70)})` : ': nothing thrown')); };
const part = async (name, f) => { if (want.length && !want.includes(name)) return; const t = Date.now(); console.log(name); await f(); console.log(`  ${((Date.now() - t) / 1000).toFixed(1)} s`); };
const volume = m => { let v = 0; for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])); v += F.dot(a, F.cross(b, c)) / 6; } return v; };
// triangles whose vertices' normals look the other way
const turned = m => { let n = 0; for (let f = 0; f < m.idx.length; f += 3) { const v = [0, 1, 2].map(k => m.idx[f + k]), [a, b, c] = v.map(i => F.at(m.pos, i)), N = F.cross(F.sub(b, a), F.sub(c, a)); if (F.len(N) < 1e-14) continue; if (v.reduce((s, i) => s + F.dot(F.at(m.nrm, i), N), 0) < 0) n++; } return n; };
const ball = (n = 48) => F.loft({ rows: n / 2, sides: n, at: (t, a) => [Math.sin(Math.PI * t) * Math.cos(a), -Math.cos(Math.PI * t), Math.sin(Math.PI * t) * Math.sin(a)] });
const soft = (s = 1, o = [0, 0, 0]) => F.surface(F.union(0.15 * s, F.sphere(o, s), F.ellipsoid([o[0] + s, o[1], o[2]], null, [0.8 * s, 0.4 * s, 0.3 * s]), F.roundCone(o, [o[0], o[1] + 1.8 * s, o[2]], 0.4 * s, 0.2 * s)), { cell: 0.07 * s });

await part('axes', () => {
  const r = Math.SQRT1_2, good = [[r, r, 0], [-r, r, 0], [0, 0, 1]], skew = [[r, r, 0], [0, 1, 0], [0, 0, 1]], long = [[1.2, 0, 0], [0, 1, 0], [0, 0, 1]];
  throws(() => F.ellipsoid([0, 0, 0], skew, [1, 0.5, 0.5]), 'an ellipsoid on skewed axes throws'); throws(() => F.roundBox([0, 0, 0], skew, [1, 1, 1], 0.1), 'a box on skewed axes throws'); throws(() => F.ellipsoid([0, 0, 0], long, [1, 1, 1]), 'axes that are not one long throw');
  ok(F.axes(F.union(0, F.ellipsoid([0, 0, 0], good, [1, 0.4, 0.2]), F.roundBox([1, 0, 0], good, [1, 0.5, 0.2], 0.1))).ok, 'sound axes pass');
  ok(!F.axes(custom((x, y, z) => 3 * (Math.hypot(x, y, z) - 1), [0, 0, 0], 1, 'steep')).ok, 'a field steeper than it says is found');
});
await part('balls', () => {
  const r = Math.SQRT1_2, ax = [[r, 0, r], [0, 1, 0], [-r, 0, r]], all = F.union(0, F.sphere([1, 2, 3], 0.7), F.capsule([0, 0, 0], [1, 1, 0], 0.2), F.roundCone([0, 0, 0], [0, 2, 0], 0.5, 0.1), F.ellipsoid([0, 1, 0], ax, [1, 0.3, 0.2]), F.roundBox([3, 0, 0], ax, [1, 0.5, 0.2], 0.1), F.revolve([[0, 0], [0.6, 0], [0.4, 1], [0, 1.1]]), F.extrude([[0, 0], [1, 0], [1, 1], [0.2, 0.7]], 0.3, 0.05), F.atoms([{ p: [0, 0, 0], r: 0.2 }, { p: [0.3, 0, 0], r: 0.2 }], { sigma: 0.2 }));
  const b = F.balls(all); ok(b.ok, b.say); ok(!F.balls(custom((x, y, z) => Math.hypot(x, y, z) - 1, [0, 0, 0], 0.6, 'liar')).ok, 'a ball too small for its surface is found');
});
await part('units', () => {
  const a = soft(1), b = soft(1000), c = soft(1, [0, -7, 0]); ok(F.tris(a) === F.tris(b), `the same solid a thousand times larger has the same ${F.tris(a)} triangles (${F.tris(b)})`);
  for (const m of [a, b, c]) F.light(m, { reach: m === b ? 600 : 0.6, rays: 32 });
  const far = (p, q) => { let d = 0; for (let i = 0; i < Math.min(p.length, q.length); i++) d = Math.max(d, Math.abs(p[i] - q[i])); return d; }; ok(far(a.ao, b.ao) < 0.07, `and the same shade (at most ${far(a.ao, b.ao).toFixed(3)} apart)`);
  const mean = m => m.ao.reduce((s, v) => s + v, 0) / m.ao.length; ok(Math.abs(mean(a) - mean(c)) < 0.004, `under y = 0 it is as light as over it: no hidden ground (${mean(a).toFixed(3)}, ${mean(c).toFixed(3)})`);
  F.light(c, { reach: 1, rays: 32, ground: -8.05 }); ok(mean(c) < mean(a) - 0.03, 'a ground that is given darkens it');
  const d = F.decimate(a, 400), e = F.decimate(b, 400); ok(F.tris(d) === F.tris(e), `decimated alike (${F.tris(d)}, ${F.tris(e)})`);
});
await part('rings', () => {
  const near = (m, v, s, tol = 0.02) => { const c = F.closed(m), t = turned(m); ok(c.ok && !t && Math.abs(volume(m) / v - 1) < tol, `${s}: ${c.say}, ${t} turned triangles, volume ${volume(m).toFixed(4)} (true ${v.toFixed(4)})`); };
  near(ball(), 4 / 3 * Math.PI, 'a loft of a ball'); near(F.lathe([[1, 0], [1, 2]], 64, { caps: [1, 1] }), 2 * Math.PI, 'a lathe with lids'); near(F.lathe([[0, 0], [1, 0], [1, 2], [0, 2]], 64, { hard: [1, 2] }), 2 * Math.PI, 'a lathe with sharp edges');
  near(F.sweep([[0, 0, 0], [0, 3, 0]], { sides: 32, section: () => 0.5, rows: 8, ends: 8 }), Math.PI * 0.25 * 3 + 0, 'a sweep with round ends', 0.25);
  const rod = F.sweep([[0, 0, 0], [1, 0, 0]], { sides: 12, section: () => 0.1, taper: 0 }); ok(!F.ends([rod], [ball()]).ok && F.ends([F.sweep([[-0.5, 0, 0], [0.5, 0, 0]], { sides: 12, section: () => 0.1, taper: 0 })], [ball()]).ok, 'an open end in mid air is found, one held by another part is not');
  const box = { v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]] }, s = F.sphere([0, 0, 0], 1), sh = F.skin(F.shrink(F.subdivide(box, 3), s), s); near(sh, 4 / 3 * Math.PI, 'a cage shrunk onto a ball', 0.03);
  near(soft(), volume(soft()), 'nets'); const sl = F.slice(ball(96), 0.3), A = sl.lid; let q = 0; for (let f = 0; f < A.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(A.pos, A.idx[f + k])); q += F.cross(F.sub(b, a), F.sub(c, a))[1] / 2; } ok(Math.abs(q / (Math.PI * 0.91) - 1) < 0.01, `a ball cut open has a lid of the right size (${q.toFixed(3)}, true ${(Math.PI * 0.91).toFixed(3)})`);
});
await part('sheets', () => {
  const m = F.sheet((u, v) => [u * 2, 0.1 * Math.sin(3 * u), v], { nu: 24, nv: 12, thick: 0.05, rim: 0.12 }), b = F.bounds(m); ok(F.closed(m).ok && !turned(m), `a sheet is a closed solid (${F.tris(m)} triangles)`); ok(b.lo[2] < -0.04 && b.hi[2] > 1.04, 'its rim is rolled out over the edge');
  const flat = F.sheet((u, v) => [u, 0, v], { nu: 8, nv: 8, thick: 0.05 }), up = F.moved(flat, p => [p[0], p[1] + 0.08, p[2]]), g = F.gaps([flat, up], 0.05), h = F.gaps([flat, up], 0.02); ok(!g.ok && Math.abs(g.least - 0.03) < 1e-6 && h.ok, `gaps: two sheets 0.03 apart fail a gap of 0.05 and pass one of 0.02 (${g.say})`);
  ok(!F.gaps([ball(), F.scaled(ball(), 0.3)], 0.05).ok, 'gaps: one part inside another is found');
});
await part('levels', () => {
  const m = soft(), L = F.levels(m, [{ tris: 4000, px: 200 }, { tris: 900, px: 60 }, { tris: 200, px: 12 }]); let out = 0, off = 0;
  for (const i of [0, 1]) { const S = new Set(); for (let v = 0; v < F.count(L[i]); v++) S.add(F.at(L[i].pos, v).join()); for (let v = 0; v < F.count(L[i + 1]); v++) if (!S.has(F.at(L[i + 1].pos, v).join())) out++; const B = F.bvh(L[i + 1]); for (let v = 0; v < F.count(L[i]); v++) off = Math.max(off, B.closest(F.at(L[i].from, v)).d); }
  { const P = F.clone(m); F.paint(P, p => ({ col: Math.abs(p[0]) < 0.08 ? [1, 1, 1] : [0.2, 0.02, 0.02] })); const Q = F.levels(P, [{ tris: 4000 }, { tris: 200 }]), sum = q => { let a = 0, s = 0; for (let f = 0; f < q.idx.length; f += 3) { const [x, y, z] = [0, 1, 2].map(k => F.at(q.pos, q.idx[f + k])), w = F.len(F.cross(F.sub(y, x), F.sub(z, x))); a += w; for (let k = 0; k < 3; k++) s += w * q.col[3 * q.idx[f + k]] / 3; } return s / a; }; ok(Math.abs(sum(Q[1]) - sum(Q[0])) < 0.02, `a stripe thinner than a face keeps its share of the colour (${sum(Q[0]).toFixed(3)}, ${sum(Q[1]).toFixed(3)})`); }
  ok(L.map(F.tris).join() === '4000,900,200' && !out, `levels of ${L.map(F.tris).join(', ')} triangles nest (${out} vertices of their own)`); ok(off < 1e-9, 'every fine vertex knows a place that lies on the next level');
  ok(L.every(q => F.closed(q).ok && !turned(q)), 'all closed, none turned');
  { const out = ball(64), inn = F.scaled(ball(32), 0.9); F.paint(inn, () => ({ part: 1 })); const Q = F.levels(F.merge([out, inn]), [{ tris: 4000 }, { tris: 300, keep: p => p !== 1 }]), B = F.bvh(Q[1]); let near = 9, all = 0; for (let i = 0; i < F.count(Q[0]); i++) if (Q[0].kind[4 * i] === 1) { near = Math.min(near, B.closest(F.at(Q[0].from, i)).d); all++; } ok(all > 100 && near > 0.02, `a part the coarse level leaves out starts under its skin, never on it (${near.toFixed(3)})`); }
});
await part('outline', () => {
  const f = F.facets(ball(160), 120), c = F.facets(ball(16), 120); ok(f.ok && !c.ok, `facets: a fine ball passes, a coarse one does not (${f.worst.toFixed(2)}, ${c.worst.toFixed(2)} px)`); ok(Math.abs(c.worst - 120 * (1 - Math.cos(Math.PI / 16))) < 0.6, `and the coarse one's mistake is the true one (${(120 * (1 - Math.cos(Math.PI / 16))).toFixed(2)} px)`);
  const a = F.black(ball(), 60), b = F.black(F.scaled(ball(), [1, 0.4, 1]), 60); ok(a.like(a) === 1 && a.like(b) < 0.6, `black: a ball and a lens are told apart (${a.like(b).toFixed(2)} alike)`);
  const same = { of: 'x', list: Array.from({ length: 50 }, (_, i) => ({ p: [i, 0, 0], q: [0, 0, 0, 1], s: 1, tint: [1, 1, 1, 1] })) }, r = F.rng(3), other = same.list.map(e => ({ ...e, q: F.quatRandom(r), s: 0.8 + 0.4 * r() })); ok(!F.unique(F.crowd(same.list, { of: 'x', leave: () => [9, -9] })).ok && F.unique(F.crowd(other, { of: 'x', leave: () => [9, -9] })).ok, 'unique: copies in rank and file are found');
});

// ---- the file, and the story's own reader of it ----
async function story(bins, rev = 187, pics = []) {   // (pics: every picture the browser was asked for, .shut once closed)
  const canvas = () => { const c = { width: 1, height: 1, getContext: () => ({ drawImage(b) { c.b = b; }, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(4 * w * h).fill(c.b.fill) }) }) }; return c; };
  const ctx = vm.createContext({ console, performance, TextDecoder, Blob, Response, DecompressionStream, pkgUrl: f => f, fetch: async f => (bins[f] ? new Response(bins[f]) : new Response('', { status: 404 })), document: { createElement: canvas }, createImageBitmap: async b => { const p = { width: 8, height: 40, fill: b.size % 200, shut: 0, close() { p.shut++; } }; pics.push(p); await new Promise(r => setTimeout(r, 1)); return p; } });
  loadThree(ctx, rev, ROOT); ctx.MELT = 0; vm.runInContext('globalThis.D3 = { meltW: () => MELT, melt() {}, melting() {} };', ctx);   // (what the reader asks of sets/look.js: how long two levels melt over, decades; 0: at once)
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'packages/dive3/src/sets/forms.js'), 'utf8') + '\nglobalThis.FORMS = FORMS;', ctx); return ctx;
}
const until = async done => { for (let i = 0; i < 500; i++) { if (done()) return true; await new Promise(r => setTimeout(r, 5)); } return false; };
const rnd = F.rng(77), crowdOf = n => F.crowd(Array.from({ length: n }, () => { const zin = 1 + 2 * rnd(); return { p: [rnd() * 9, rnd(), rnd() * 9], q: F.quatRandom(rnd), s: 0.5 + rnd(), tint: [rnd(), rnd(), rnd(), rnd()], z: [zin, zin - 0.05 - 3 * rnd()] }; }), { of: 'soft', leave: e => e.z });
await part('pack', async () => {
  const m = soft(); F.paint(m, (p, n, i) => ({ col: [0.5 + 0.4 * n[0], 0.3, 0.02 + 0.5 * F.clamp(p[1])], rough: 0.4, wet: 0.3, part: i % 7, grain: 5, strength: 0.5, move: 0.2 })); m.tan = new Float32Array(m.pos.length); for (let i = 0; i < F.count(m); i++) F.put(m.tan, i, F.norm(F.cross(F.at(m.nrm, i), [0.2, 0.9, 0.3]))); F.light(m, { rays: 16, thick: 0.4 });
  const L = F.levels(m, [{ tris: 3000, px: 60 }, { tris: 300, px: 12 }]), C = crowdOf(300); L[0].drawn = 2; const r = write(null, { meshes: { soft: L }, crowds: { many: C }, anchors: { a: [1, 2] }, stats: { soft: { px: [60, 12], tris: [3000, 300] } }, hash: 'h', maps: { pic: { w: 8, h: 40, col: Buffer.from([1, 2, 3]), alpha: Buffer.from([1, 2, 3, 4, 5]), nrm: Buffer.from([1]) } } }), q = read(r.data);
  // (the writer reorders the triangles: vertices are matched by their place in the reordered mesh)
  const again = clusters(L[0]), b = q.meshes.soft[0], size = F.bounds([L[0]]).size, step = Math.max(...q.head.meshes.soft[0].box[1]) / 65535; let d = 0, dn = 0, dc = 0, dt = 0, df = 0;
  for (let i = 0; i < 3 * F.count(again); i++) { d = Math.max(d, Math.abs(again.pos[i] - b.pos[i])); df = Math.max(df, Math.abs(again.from[i] - b.from[i])); dc = Math.max(dc, Math.abs(Math.sqrt(again.col[i]) - Math.sqrt(b.col[i]))); } for (let i = 0; i < F.count(again); i++) { dn = Math.max(dn, F.dist(F.at(again.nrm, i), F.at(b.nrm, i))); dt = Math.max(dt, F.dist(F.at(again.tan, i), F.at(b.tan, i))); }
  ok(d <= step * 0.5001 && df <= step * 0.5001, `places read back within half a 16-bit step (${(d / step).toFixed(3)} of ${step.toExponential(1)})`); ok(dn < 1e-4 && dc < 0.0021 && dt < 0.0135, `normals ${dn.toExponential(1)}, colours ${dc.toFixed(4)} of 1 (as roots), tangents ${dt.toFixed(4)}`);
  ok(Object.values(q.head.meshes.soft[0].arrays).every(a => a[0] % 4 === 0), 'every array starts at a 4-byte boundary'); const nv = F.count(b), used = Object.entries(q.head.meshes.soft[0].arrays).reduce((s, [k, a]) => s + (k === 'index' || k === 'leave' ? 0 : a[1] * { u8: 1, u16: 2, s16: 2, f32: 4 }[a[2]]), 0) / nv; ok(used >= 18 && used <= 40, `${used} bytes a vertex (18 to 40)`);
  { const c = q.crowds.many; let dw = 0, dq = 0, ti = 0; for (let i = 0; i < 4 * C.n; i++) { dw = Math.max(dw, Math.abs(c.pos[i] - Math.fround(C.pos[i])), i < 2 * C.n ? Math.abs(c.win[i] - C.win[i]) : 0); dq = Math.max(dq, Math.abs(c.quat[i] - C.quat[i])); ti = Math.max(ti, i % 4 === 3 ? Math.abs(c.tint[i] - C.tint[i]) : Math.abs(Math.sqrt(c.tint[i]) - Math.sqrt(C.tint[i]))); } ok(dw === 0 && dq < 2e-5 && ti < 0.0021, `a crowd reads back: places as they were, turns ${dq.toExponential(1)}, tints ${ti.toFixed(4)}`); }
  { const k = q.arrays.meshes.soft[0].aKind; ok(k[2] === 5 + 32 * 4 && k[1] === 77 && k[3] === 51, `the kind bytes are the shader's: tile + 32 x strength (${[...k.slice(0, 4)].join(' ')})`); }
  let edge = 0; for (let i = 0; i < 40000; i++) { const [x, y] = F.oct(F.norm([rnd() - 0.5, rnd() - 0.5, (rnd() - 0.5) * 0.01])); if (Math.abs(x) + Math.abs(y) === 32767) edge++; } ok(!edge, 'no normal lands on the fold where its sign would be lost');
  throws(() => { const big = F.clone(L[0]); big.drawn = 9; write(null, { meshes: { big } }); }, 'a mesh drawn too large for 16 bits is refused'); ok(write(null, { meshes: { land: Object.assign(F.clone(L[0]), { drawn: 9, f32: true }) } }).bytes > 0 && read(write(null, { meshes: { land: Object.assign(F.clone(L[0]), { f32: true }) } }).data).arrays.meshes.land[0].position instanceof Float32Array, 'as f32 it goes in');
  for (const rev of [187, 128]) {
    let S; try { S = await story({ 'data/t.bin': r.data }, rev); } catch (e) { ok(false, `three.js r${rev}: ${e.message}`); continue; }
    const X = S.FORMS, done = X.load(['t']); ok(await until(done), `three.js r${vm.runInContext('THREE.REVISION', S)}: the story's loader is done`); const g = X.geo('soft', 0), P = g.attributes.position; ok(P.count === nv && P.normalized && g.userData.tris === 3000 && g.userData.box.length === 2 && g.userData.thickMax > 0, 'its geometry is the file\'s'); let e = 0; for (let i = 0; i < P.array.length; i++) e = Math.max(e, Math.abs(g.userData.box[0][i % 3] + P.array[i] / 65535 * g.userData.box[1][i % 3] - b.pos[i])); ok(e < 1e-9, 'places decode as the shader does');
    ok(X.anchor('a').join() === '1,2' && X.anchor('none') === null && X.crowd('many').n === 300 && X.stats('soft').px[0] === 60, 'anchors, crowds and stats are there'); const T = X.tex('pic'); ok(T.image.data && T.image.data[0] === 3 && T.image.data[3] === 5 && !T.flipY && X.tex('pic.nrm'), 'colour and alpha are joined, the slopes beside them');
    const M = () => ({ uniforms: { uBorn: { value: 0 }, uMorph: { value: 0 } }, defines: {}, vertexShader: '', dispose() {} }), fig = X.figure('soft', M), see = px => { const k = fig.at(0, px), on = fig.children.map(o => +o.visible).join(''); return k + ':' + on; }; ok(see(5) === '-1:00' && see(9) === '1:01' && see(59) === '1:01' && see(61) === '0:10', `a figure: nothing under 8 px, the coarse level to 60, then the fine one (${[5, 9, 59, 61].map(see).join(' ')})`);
    S.MELT = .015; ok(see(59) === '1:01' && see(61) === '0:11' && see(63) === '0:10' && fig.count(0, 61).draws === 2 && fig.count(0, 63).draws === 1, `where two levels melt over, both are drawn for that while and counted (${[59, 61, 63].map(see).join(' ')})`); S.MELT = 0;
    fig.at(0, 60.01); const u = fig.children[0].material.uniforms; const a0 = u.uMorph.value; fig.at(0, 60 * 10 ** 0.2); ok(a0 < 0.001 && u.uMorph.value > 0.999, 'the fine level starts on the coarse one and is itself 0.2 decades on'); fig.at(0, 8); const b0 = fig.children[1].material.uniforms.uBorn, b1 = b0.value; fig.at(0, 8 * 10 ** 0.3); ok(b1 < 0.001 && b0.value > 0.999, 'the coarse one is born over 0.3 decades from 8 px');
  }
  const S = await story({}); S.FORMS.load(['none']); let said = ''; for (let i = 0; i < 50 && !said; i++) { await new Promise(r2 => setTimeout(r2, 5)); try { S.FORMS.load([])(); } catch (e) { said = e.message; } } ok(/none\.bin/.test(said), `a file that is not there is said (${said})`);
});
// a mesh with a cut: its radii, its places and the levels' from read back, by read() and by the story's loader with the shader's
// own two lines (d3Place; aCut times the box's longest side), as 16 bit and as f32
await part('cut', async () => {
  const quad = (S, r, f32, at = 0) => { const m = F.mesh([at - S / 2, 0, -S / 2, at + S / 2, 0, -S / 2, at + S / 2, 0.01 * S, S / 2, at - S / 2, 0, S / 2], [0, 2, 1, 0, 3, 2], { nrm: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0] }); m.cut = Float32Array.from([r, r * 0.8, -r * 0.8, r, r, 0, 0, 0]); m.from = Float64Array.from(m.pos, v => v * 0.9); m.fromN = m.nrm; m.f32 = f32; return m; };
  const by = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };
  for (const [say, S, r, f32, at] of [['a slab 200 wide, radius 3, 16 bit', 200, 3, false, 0], ['the same as f32', 200, 3, true, 0], ['as f32 far off its middle', 200, 3, true, 500], ['a piece narrower than its radius, 16 bit', 0.5, 1, false, 2], ['the same as f32', 0.5, 1, true, 2]]) {
    const m = quad(S, r, f32, at), bin = write(null, { meshes: { q: m } }).data, q = read(bin), b = q.meshes.q[0], X = await story({ 'data/t.bin': bin }); await until(X.FORMS.load(['t']));
    const g = X.FORMS.geo('q'), [lo, size] = g.userData.box, w = Math.max(...size), P = g.attributes.position, C = g.attributes.aCut, k = P.normalized ? 65535 : 1, see = { pos: Array.from(P.array, (v, i) => lo[i % 3] + v / k * size[i % 3]), cut: Array.from(C.array, v => v / 32767 * w) };
    const c = clusters(m), tol = (f32 ? 2 : 1) * Math.max(S, r) / 32767, e1 = by(c.cut, b.cut), e2 = by(c.cut, see.cut), e3 = Math.max(by(c.pos, b.pos), by(c.pos, see.pos)), e4 = by(c.from, b.from); ok(e1 <= tol && e2 <= tol + 1e-9 && e3 <= (f32 ? 4e-5 : tol) && e4 <= (f32 ? 4e-5 : tol), `${say}: the radii off by ${e1.toExponential(1)} (read) and ${e2.toExponential(1)} (the story's loader), the places ${Math.max(e3, e4).toExponential(1)}, of ${S}`);
  }
  const land = quad(200, 3, true); delete land.cut; const q = read(write(null, { meshes: { land } }).data); ok(JSON.stringify(q.head.meshes.land[0].box) === '[[0,0,0],[1,1,1]]' && by(clusters(land).pos, q.arrays.meshes.land[0].position) < 1e-5, 'f32 without a cut as it was: the box 0 and 1, the places themselves');
});
// the story is left: every picture closed, those no material holds and those still on their way too; then it can load again
await part('letgo', async () => {
  const bin = write(null, { meshes: { q: ball(16) }, maps: Object.fromEntries(['a', 'b'].map(n => [n, { w: 8, h: 40, col: Buffer.from([1, 2, 3]), alpha: n === 'b' ? Buffer.from([1, 2]) : null, nrm: Buffer.from([1]) }])) }).data;
  for (const [say, stop] of [['once all is in', async d => { await until(d); }], ['while the pictures are read', async (d, p) => { await until(() => { d(); return p.length > 1; }); }], ['while they wait to be joined', async (d, p) => { await until(() => { if (!p.length) d(); return p.length === 5; }); await new Promise(r => setTimeout(r, 20)); }], ['before the file is there', async () => {}]]) {
    const pics = [], S = await story({ 'data/t.bin': bin }, 187, pics), X = S.FORMS, d = X.load(['t']); await stop(d, pics); const n = pics.length, held = pics.filter(p => !p.shut).length; X.dispose(); await new Promise(r => setTimeout(r, 30));
    ok(pics.every(p => p.shut === 1) && !X.has('mesh', 'q') && !X.has('tex', 'a') && d(), `left ${say}: ${n} pictures asked for, ${held} open, all closed once`);
    const m = pics.length; ok(await until(X.load(['t'])) && X.has('tex', 'b') && pics.length === m + 5, 'and it loads again');
  }
});
await part('leaving', async () => {
  const m = soft(), leaveOf = p => 3 * p[1] + p[0], c = F.clusters(m, leaveOf), n = c.leave.length; ok(c.leave.every((v, i) => !i || v >= c.leave[i - 1]) && F.tris(c) === F.tris(m), `${n} clusters in leaving order`);
  let wrong = 0, slowWrong = 0; for (let i = 0; i < 60; i++) { const Z = -4 + 12 * i / 60, k = F.prefix(c.leave, Z), s = c.leave.filter(v => v < Z).length; if (k !== s) wrong++; for (let f = 96 * k; f < c.idx.length; f++) if (leaveOf(F.at(c.pos, c.idx[f])) < Z - 1e-5) slowWrong++; } ok(!wrong && !slowWrong, 'the prefix is the slow count at 60 heights, and nothing left out is still wanted');
  const C = crowdOf(2500), L = F.levels(m, [{ tris: 2000, px: 250 }, { tris: 600, px: 60 }, { tris: 200, px: 12 }]), S = await story({ 'data/t.bin': write(null, { meshes: { soft: L }, crowds: { many: C }, stats: { soft: { px: [250, 60, 12], tris: [2000, 600, 200] } } }).data }), X = S.FORMS; await until(X.load(['t']));
  ok(C.win.every((v, i) => i < 3 || !(i % 2) || v >= C.win[i - 2]), '2500 copies in leaving order');
  const G = X.swarm('many', () => ({ uniforms: {}, defines: {}, vertexShader: '', userData: {} })), Wn = C.win; let miss = 0, twice = 0, lvl = 0, vert = 0, seen = 0;
  for (let q = 0; q < 160; q++) {
    const Z = 3.2 - 5.4 * q / 160 + 0.00037, hit = new Map(); G.at(Z);
    G.children.forEach((o, l) => { const g = o.geometry, w = g.attributes.iWin.array, P = g.attributes.iPos.array; if (!o.visible) return; for (let i = 0; i < g.instanceCount; i++) { if (!(Z <= w[2 * i] && w[2 * i + 1] <= Z)) continue; const k = P[4 * i] + ',' + P[4 * i + 2]; if (hit.has(k)) twice++; hit.set(k, l); } });
    // the slow count: every copy asked by itself
    for (let i = 0; i < C.n; i++) { const on = Z <= Wn[2 * i] && Wn[2 * i + 1] <= Z, k = Math.fround(C.pos[4 * i]) + ',' + Math.fround(C.pos[4 * i + 2]), h = hit.get(k); if (on !== (h !== undefined)) miss++; if (on) { seen++; const px = 8 * 10 ** (Wn[2 * i] - Z), e = px >= 250 ? 0 : px >= 60 ? 1 : 2; if (h !== e && Math.abs(Math.log10(px / [250, 60][Math.min(e, h)] || 1)) > 1e-3) lvl++; } }
    G.children.forEach(o => { if (o.visible) vert += o.geometry.instanceCount; });
  }
  ok(!miss && !twice, `at 160 heights every copy that is due is there once (${miss} wrong, ${twice} twice, ${seen} seen)`); ok(!lvl, 'each at the level its own size asks for'); ok(vert < seen * 3, `${(vert / seen).toFixed(2)} copies drawn for each one seen`);
  ok(G.children.map(o => (o.material.defines.D3_GROWN ? 1 : 0)).join() === '1,1,0', 'only the coarsest level is born; the others grow out of the one before');
  const shared = vm.runInContext('new THREE.ShaderMaterial({ uniforms: { uBox1: { value: new THREE.Vector3() }, uKey: { value: 1 } } })', S), two = X.figure('soft', () => shared).children.map(o => o.material); ok(new Set(two).size === 3 && two.every(q => q.uniforms.uKey === shared.uniforms.uKey) && two[1].uniforms.uBox1.value.x > 0, 'one material given for every level is copied: its own box, the light shared');
  const look = path.join(ROOT, 'packages/dive3/src/sets/look.js'); if (fs.existsSync(look)) { const t = fs.readFileSync(look, 'utf8'); ok(/#ifdef D3_GROWN\n  melt\.x = [^\n]*; b \*= max\(1\.0 - uFirst, smoothstep\(0\.0, 0\.3, iWin\.x - uZ\)\);\n#else\n  b \*= smoothstep\(0\.0, 0\.3, iWin\.x - uZ\);\n#endif/.test(t) && /#ifdef D3_GROWN\n  mo \*= max\(uFirst, smoothstep\(0\.0, 0\.2, iWin\.x - uZ\)\);\n#endif/.test(t), 'sets/look.js births a copy on the coarsest level alone and grows it on the others (D3_GROWN; uFirst: 1 on a coarsest level that is given it)'); }
  G.at(1.5); const a = G.children.map(o => o.geometry.instanceCount).join(); G.at(-1); G.at(1.5); ok(a === G.children.map(o => o.geometry.instanceCount).join(), 'back at the same height the same copies are drawn (seeking)');
});
await part('hash', async () => {
  const dir = path.join(os.tmpdir(), 'forms-test-' + process.pid); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, 'a.mjs'), h = path.join(dir, 'help.mjs');
  const text = (a, b, more = '') => `import { q } from './help.mjs';\n${more}export default { file: 'a', unit: 1, uses: [], models: {\n  one: { levels: [{ tris: 9, px: 12 }], build(F) { return { mesh: F.lathe([[0, 0], [${a}, 1], [0, 2]], 6), s: '}{', r: /[}/]/ }; } },   // } a brace in a comment\n  'two': { build: F => ({ mesh: F.sheet((u, v) => [u, 0, v * ${b}], { nu: 2, nv: 2, thick: .1 }), t: \`\${[1].map(x => \`}\${x}\`)}\` }) },\n} };\n`;
  fs.writeFileSync(h, 'export const q = 1;\n'); let n = 0; const get = async (a, b, more) => { fs.writeFileSync(f, text(a, b, more)); return hashes(f, (await import(pathToFileURL(f) + '?' + n++)).default); }, E = entries(text(1, 1)); ok(E && Object.keys(E).join() === 'one,two', 'each model\'s own text is found in its file');
  const a = await get(1, 1), b = await get(2, 1), c = await get(1, 3), d = await get(1, 1, 'const w = 5;\n'); ok(b.one !== a.one && b.two === a.two && c.one === a.one && c.two !== a.two, 'an edit to one model changes that one\'s hash alone'); ok(d.one !== a.one && d.two !== a.two, 'an edit outside the models changes all'); fs.writeFileSync(h, 'export const q = 2;\n'); const e = await get(1, 1); ok(e.one !== a.one, 'an edit to a file it takes from changes it');
  const H = { one: 'x' }, how = fs.readFileSync(path.join(HERE, 'pack.mjs'), 'utf8'); ok(fileHash(H, false, how) !== fileHash(H, false, how.replace('255 * clamp', '200 * clamp')) && fileHash(H) !== fileHash(H, true) && fileHash(H) === fileHash(H), 'a changed packer changes the file\'s hash, and the pictures\' part that of a file with pictures');
});
// run.mjs itself, on small model files: what does not build is named with why and the exit code says so; a changed packer is
// noticed, and nothing is built again for it
await part('runs', async () => {
  const dir = path.join(os.tmpdir(), 'forms-test-runs-' + process.pid), kit = path.join(dir, 'tools/forms'); fs.mkdirSync(dir, { recursive: true });
  const cone = '{ build(F) { return { mesh: F.lathe([[0, 0], [1, 1], [0, 2]], 12) }; } }', put = (f, models) => { fs.writeFileSync(path.join(dir, f + '.mjs'), `export default { file: '${f}', unit: 1, uses: [], models: { ${models} } };\n`); return path.join(dir, f + '.mjs'); };
  const run = (f, ...a) => { const r = spawnSync(process.execPath, [path.join(fs.existsSync(kit) ? kit : HERE, 'run.mjs'), f, '--cache', path.join(dir, 'cache'), '--out', f.replace('.mjs', '.bin'), ...a], { encoding: 'utf8', timeout: 60000 }); return { code: r.status, out: r.stdout, there: fs.existsSync(f.replace('.mjs', '.bin')) }; };
  const bad1 = put('bad', `fine: ${cone}, crash: { build() { process.abort(); } }, throws: { build() { throw new Error('no such leaf'); } }, slow: { build() { for (;;); } }, quiet: { build() { return new Promise(() => {}); } }`), a = run(bad1, '--limit', '4'), say = n => (new RegExp(`^NOT BUILT: ${n}: (.*)$`, 'm').exec(a.out) || [])[1] || 'not said';
  ok(a.code === 1 && !a.there && /^fine /m.test(a.out), 'one that crashes fails the build: exit code 1, no data file, the sound one still built'); ok(/SIGABRT/.test(say('crash')) && /no such leaf/.test(say('throws')) && /over 4 s/.test(say('slow')) && /without giving/.test(say('quiet')), `each named with why (${['crash', 'throws', 'slow', 'quiet'].map(say).join('; ')})`);
  const one = run(bad1, '--only', 'fine'), two = run(bad1, '--only', 'throws'); ok(one.code === 0 && two.code === 1, 'with --only the exit code is that one\'s');
  // (a copy of the kit whose packer is changed; --cache the same)
  const good = put('good', `one: ${cone}, two: ${cone}`), g0 = run(good), g1 = run(good, '--check'); fs.mkdirSync(kit, { recursive: true }); for (const f of fs.readdirSync(HERE).filter(n => n.endsWith('.mjs'))) fs.copyFileSync(path.join(HERE, f), path.join(kit, f)); const same = run(good, '--check'), pk = path.join(kit, 'pack.mjs'); fs.writeFileSync(pk, fs.readFileSync(pk, 'utf8').replace('Math.round(255 * clamp(v))', 'Math.round(200 * clamp(v))'));
  const g2 = run(good, '--check'), g3 = run(good), g4 = run(good, '--check'); ok(g0.code === 0 && g1.code === 0 && same.code === 0, 'a file just written is that of its sources'); ok(g2.code === 1 && /STALE/.test(g2.out), 'after a change to the packer it is stale'); ok(g3.code === 0 && !/^building/m.test(g3.out) && g4.code === 0, 'and written again without building a model');
});
await part('proofs', async () => {
  for (const f of ['hand', 'mitochondrion', 'blanket']) { const def = (await import(`./proofs/${f}.mjs`)).default; for (const n in def.models) { const r = await buildOne(def, n), B = r.meshes[n], q = r.stats.facets; ok(!r.bad.length && r.s < 90 && !(q && q[0] > q[2]), `${n}: ${B.map(F.tris).join(', ')} triangles in ${r.s.toFixed(1)} s${q ? `, ${q[0]} % of its outline over 0.5 px` : ''}${r.bad.length ? ': ' + r.bad.join('; ') : ''}`); } }
  // a rich model's outline is a figure and a warning, never a failure; the entry says from what percent on
  const coarse = facets => buildOne({ file: 'x', unit: 1, models: { ball: { mat: { family: 'dry' }, close: { px: 600, seat: 1.4, Z: 0 }, levels: [{ tris: 1e4, px: 12 }], facets, build: () => ({ mesh: ball(12) }) } } }, 'ball'), [w, f] = [await coarse(undefined), await coarse(100)], warns = r => r.say.some(l => /^~ facets: .*a warning/.test(l));
  ok(!w.bad.length && !f.bad.length && warns(w) && !warns(f) && w.stats.facets[0] > 1, `facets: a coarse ball warns (${w.stats.facets[0]} %) and is not refused; over a number of its own it says nothing`);
});
console.log(`${bad ? bad + ' BAD' : 'all ok'}, ${((Date.now() - t00) / 1000).toFixed(0)} s`); process.exitCode = bad ? 1 : 0;
