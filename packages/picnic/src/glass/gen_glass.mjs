// Writes data/glass.bin: what the picnic's glass test (bench switch picnic.glass; stage 2b of the plan for All the way in at
// the Cloud Forest fidelity, the Cloud Forest test scene, plan row CF) draws besides scene.bin's meshes. Two meshes in
// scene.bin's own layout (data/pack.mjs): organs (the liver, the bones and the carved slab of wall round the window, one
// merged mesh, drawn solid inside the glass skin) and under (the skin under the shirt, which scene.bin never meshes: seen
// through the shirt when the shirt turns to glass too, picnic.glass 2). Made with the picnic's own generator (sdf.mjs,
// nets.mjs, qem.mjs, bvh.mjs, bake.mjs) from organs.mjs; occlusion and sun baked over the organs alone (the glass skin
// casts nothing). A file of its own, its own hash: scene.bin and its hash never change for it.
// usage: node packages/picnic/src/glass/gen_glass.mjs           writes packages/picnic/data/glass.bin (about a minute)
//        node packages/picnic/src/glass/gen_glass.mjs --check   exits 1 when glass.bin's hash is not the sources' (this
//                                                               folder's files, src/data's, sets/data.js and PARAMS)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { compile, prims, gradient, union, inter, plane, ellipsoid, norm, sub, dot, cross, add, mul, noise3 } from '../data/sdf.mjs';
import { nets } from '../data/nets.mjs';
import { decimate } from '../data/qem.mjs';
import { buildBVH } from '../data/bvh.mjs';
import { vertexBakes } from '../data/bake.mjs';
import { writeScene, readScene } from '../data/pack.mjs';
import { personFields } from '../data/person.mjs';
import { clothFields } from '../data/cloth.mjs';
import { REG } from '../data/props.mjs';
import { WALL, WINDOW, glassFields, bones, glassChecks } from './organs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(here, '..'), PKG = path.join(SRC, '..');
const require = createRequire(import.meta.url);
const D = require(path.join(SRC, 'sets', 'data.js'));
const OUT = path.join(PKG, 'data', 'glass.bin');
// cell sizes (metres) and triangle budgets
export const PARAMS = { h: { liver: 0.003, slab: 0.0007, under: 0.003 }, tris: { liver: 3600, slab: 5600, under: 4600 } };
export function sourceHash() {
  const h = crypto.createHash('sha256');
  for (const dir of [here, path.join(SRC, 'data')]) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.mjs')).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f)));
  h.update(fs.readFileSync(path.join(SRC, 'sets', 'data.js'))).update(JSON.stringify(PARAMS));
  return h.digest('hex').slice(0, 16);
}
const HASH = sourceHash(), A = process.argv.slice(2);
const log = (...a) => console.log(`[${(performance.now() / 1000).toFixed(1)}s]`, ...a);
if (A.includes('--check')) {
  let ok = false, got = '(none)';
  try { got = readScene(fs.readFileSync(OUT)).header.hash; ok = got === HASH; } catch (e) { got = '(' + e.message + ')'; }
  console.log(ok ? `glass.bin is current (${HASH})` : `glass.bin is out of date: its hash ${got}, the sources' ${HASH}: run node packages/picnic/src/glass/gen_glass.mjs`);
  process.exit(ok ? 0 : 1);
}

// ---- the fields
const P = personFields(D), CL = clothFields(P, D), G = glassFields(D, P);
const skinF = compile(P.skin), shirtF = compile(CL.shirt);
const vAt = (m, i) => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const g2 = c => c.map(v => Math.sqrt(Math.max(0, v)));
// the breathing weight (gen_scene.mjs's breathW, the same numbers): the chest and the belly, 1 the belly's 6 mm
const breathW = p => {
  const [a, r, n] = G.local(p);
  const ch = sstep(-0.10, -0.02, a) * (1 - sstep(0.14, 0.22, a)), be = sstep(-0.38, -0.27, a) * (1 - sstep(-0.08, 0.0, a));
  return Math.max(0.667 * ch, be) * sstep(0.04, 0.11, n) * (1 - sstep(0.15, 0.23, Math.abs(r)));
};
// what lies inside breathes with the wall over it, straight up, by its share of the height from the back to the skin
// above it (the back on the blanket still, the slab's top with the skin): the skin above found up the vertical, the
// window's skin near the window, the trunk's three ellipsoids elsewhere (cheap; the ribs' own surface)
const { parts: boneParts, trunk } = bones(D, G);
const inWeight = p => {
  const f = Math.hypot(...sub(p, G.winC)) < 0.08 ? G.skinWin : trunk;
  let y = p[1];
  while (y < 0.40 && f(p[0], y, p[2]) < 0) y += 0.002;
  let lo = y - 0.002, hi = y;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (f(p[0], m, p[2]) < 0) lo = m; else hi = m; }
  const top = (lo + hi) / 2, t = Math.min(1, Math.max(0, (p[1] - D.PERSON.back) / Math.max(1e-3, top - D.PERSON.back)));
  return breathW([p[0], top, p[2]]) * t;
};

// ---- the meshes from fields: onto the surface (five steps along the field's gradient), normals from the field, the
// winding turned to face the normals, a tangent upright to the normal (no tiles: any will do)
function onto(m, f, gh) {
  const n = m.pos.length / 3, pos = new Float64Array(3 * n), nrm = new Float64Array(3 * n), tan = new Float64Array(3 * n);
  for (let i = 0; i < n; i++) {
    let p = vAt(m, i);
    for (let it = 0; it < 5; it++) { const d = f(...p), g = gradient(f, ...p, gh); p = sub(p, mul(g, d)); }
    const nn = gradient(f, ...p, gh);
    let t = norm(cross(nn, [0.3, 1, 0.2])); if (!isFinite(t[0])) t = [1, 0, 0];
    pos.set(p, 3 * i); nrm.set(nn, 3 * i); tan.set(t, 3 * i);
  }
  const T = Uint32Array.from(m.tri);
  for (let q = 0; q < T.length; q += 3) {
    const a = vAt({ pos }, T[q]), fn = cross(sub(vAt({ pos }, T[q + 1]), a), sub(vAt({ pos }, T[q + 2]), a));
    let d = 0;
    for (let k = 0; k < 3; k++) d += dot(fn, [nrm[3 * T[q + k]], nrm[3 * T[q + k] + 1], nrm[3 * T[q + k] + 2]]);
    if (d < 0) { const t = T[q + 1]; T[q + 1] = T[q + 2]; T[q + 2] = t; }
  }
  return { pos, nrm, tan, uv: new Float64Array(2 * n), tri: T };
}
// the misc and tint bytes per vertex: region, roughness, breathing weight, up flag (1: straight up); albedo as its square root
function paint(m, at) {
  const n = m.pos.length / 3; m.misc = new Uint8Array(4 * n); m.tint = new Uint8Array(4 * n);
  for (let i = 0; i < n; i++) {
    const o = at(vAt(m, i), i);
    m.misc.set([o.reg, Math.round(o.rough * 255), Math.round(Math.min(1, o.w) * 255), o.up ? 255 : 0], 4 * i);
    m.tint.set([...g2(o.tint).map(v => Math.round(Math.min(1, v) * 255)), 0], 4 * i);
  }
  return m;
}
const boxAround = (pts, m) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - m); hi[i] = Math.max(hi[i], p[i] + m); } return [lo, hi]; };
const dropTris = (m, keep) => { const T = []; for (let q = 0; q < m.tri.length; q += 3) if (keep(m.tri[q], m.tri[q + 1], m.tri[q + 2])) T.push(m.tri[q], m.tri[q + 1], m.tri[q + 2]); return { pos: m.pos, tri: Uint32Array.from(T) }; };

// the liver: a dark red-brown, mottled a little, wet (glossy)
function liverMesh() {
  const W = G.W, corners = [];
  for (const a of [-0.18, 0.06]) for (const r of [-0.13, 0.15]) for (const n of [0.02, 0.21]) corners.push(W(a, r, n));
  let m = nets(G.liverN, boxAround(corners, 0.01), PARAMS.h.liver, { levels: 3 });
  log('liver nets', m.tri.length / 3, 'triangles');
  m = decimate(m, PARAMS.tris.liver);
  const out = onto(m, G.liver), nz = noise3(53);
  return paint(out, p => { const k = 0.85 + 0.3 * (0.5 + 0.5 * nz(p[0] * 90, p[1] * 90, p[2] * 90)); return { reg: 50, rough: 0.22, tint: [0.30 * k, 0.075 * k, 0.055 * k], w: inWeight(p), up: 1 }; });
}
// the slab: the wall round the window, its cut faces carved (organs.mjs); fine cells, the cut faces kept in the decimation
function slabMesh() {
  const W = G.W, e = WINDOW.ha + WINDOW.M + 0.004, f = WINDOW.hr + WINDOW.M + 0.004, corners = [];
  for (const a of [WINDOW.a - e, WINDOW.a + e]) for (const r of [WINDOW.r - f, WINDOW.r + f]) {
    const c = W(a, r, 0.4); let y = 0.4; while (y > 0 && G.skinWin(c[0], y, c[2]) > 0) y -= 0.0005;
    corners.push([c[0], y + 0.003, c[2]], [c[0], y - WALL.deep - 0.008, c[2]]);
  }
  let m = nets(G.slabN, boxAround(corners, 0.002), PARAMS.h.slab, { levels: 3, lip: 2.5 });
  log('slab nets', m.tri.length / 3, 'triangles');
  const wt = new Float64Array(m.pos.length / 3);
  for (let i = 0; i < wt.length; i++) { const p = vAt(m, i), b = G.bw(p), d = -G.skinWin(...p); wt[i] = b < 0.0025 ? 6 : d < 0.003 ? 2 : 0.4; }
  m = decimate(m, PARAMS.tris.slab, i => wt[i]);
  const out = onto(m, G.slabF, 0.0002);
  return paint(out, p => Object.assign(G.layerAt(p), { w: inWeight(p), up: 1 }));
}
// the bones (organs.mjs's tubes): the plain mesh's bytes
function boneMesh() {
  const pos = [], nrm = [], tan = [], tri = [], regs = [], ro = [], ti = [];
  for (const b of boneParts) {
    const base = pos.length / 3;
    pos.push(...b.pos); nrm.push(...b.nrm); tan.push(...b.tan);
    for (const q of b.tri) tri.push(q + base);
    for (let i = 0; i < b.pos.length / 3; i++) { regs.push(b.reg); ro.push(b.rough); ti.push(b.tint); }
  }
  const m = { pos: Float64Array.from(pos), nrm: Float64Array.from(nrm), tan: Float64Array.from(tan), uv: new Float64Array(2 * pos.length / 3), tri: Uint32Array.from(tri) };
  return paint(m, (p, i) => ({ reg: regs[i], rough: ro[i], tint: ti[i], w: inWeight(p), up: 1 }));
}
// the skin under the shirt (and the sleeves): scene.bin's skin meshes none of it; 1 mm more than scene.bin leaves out, so
// the two meet with an overlap at the hems and never a gap; the paint's region, tint and roughness, the skin's breathing
function underMesh() {
  const W = G.W, corners = [];
  for (const a of [-0.47, 0.25]) for (const r of [-0.34, 0.34]) for (const n of [0.0, 0.32]) corners.push(W(a, r, n));
  const skip = (c, hd) => shirtF(...c) > hd * 1.3 + 0.004;
  let m = nets(P.skin, boxAround(corners, 0), PARAMS.h.under, { levels: 3, skip });
  const sv = new Float64Array(m.pos.length / 3); for (let i = 0; i < sv.length; i++) sv[i] = shirtF(...vAt(m, i));
  const n0 = m.tri.length / 3;
  m = dropTris(m, (a, b, c) => sv[a] < -0.0015 && sv[b] < -0.0015 && sv[c] < -0.0015);
  log('under the shirt', m.tri.length / 3, 'triangles of', n0);
  m = decimate(m, PARAMS.tris.under);
  const out = onto(m, skinF);
  const sp = prims(P.skin).filter(p => p.rad < 1e8), tagAt = (x, y, z) => { let best = 1e9, tag = 'body'; for (const p of sp) { const d = p.f(x, y, z); if (d < best) { best = d; tag = p.tag; } } return tag; };
  return paint(out, p => { const pt = P.paint(p, tagAt(...p)); return { reg: REG[pt.reg] || 0, rough: pt.rough, tint: pt.tint, w: breathW(p), up: 0 }; });
}
function merge(list) {
  const cat = (k, C) => { const n = list.reduce((s, m) => s + m[k].length, 0), o = new C(n); let at = 0; for (const m of list) { o.set(m[k], at); at += m[k].length; } return o; };
  const out = { pos: cat('pos', Float64Array), nrm: cat('nrm', Float64Array), tan: cat('tan', Float64Array), uv: cat('uv', Float64Array), misc: cat('misc', Uint8Array), tint: cat('tint', Uint8Array) };
  const tri = []; let base = 0;
  for (const m of list) { for (const q of m.tri) tri.push(q + base); base += m.pos.length / 3; }
  out.tri = Uint32Array.from(tri);
  return out;
}
const bvhOf = list => { const pos = [], tri = []; for (const m of list) { const base = pos.length / 3; for (const v of m.pos) pos.push(v); for (const q of m.tri) tri.push(q + base); } return buildBVH(Float64Array.from(pos), Uint32Array.from(tri)); };

// ---- run
const liver = liverMesh(); log('liver', liver.tri.length / 3, 'triangles');
const slab = slabMesh(); log('slab', slab.tri.length / 3, 'triangles');
const bone = boneMesh(); log('bones', bone.tri.length / 3, 'triangles');
const under = underMesh(); log('under', under.tri.length / 3, 'triangles');
const checks = glassChecks(D, skinF, G.liver, { liver, bones: bone });
log('checks', JSON.stringify(checks));
if (!checks.ok) { console.log('glass: a check failed (organs.mjs glassChecks): nothing written'); process.exit(1); }
const organs = merge([liver, bone, slab]), bo = bvhOf([liver, bone, slab]);
organs.bake = vertexBakes(organs, bo, D, null, null, 5); log('organs baked');
under.bake = vertexBakes(under, bvhOf([under]), D, skinF, null, 6); log('under baked');
const tris = { liver: liver.tri.length / 3, bones: bone.tri.length / 3, slab: slab.tri.length / 3, under: under.tri.length / 3 };
const r5 = v => Math.round(v * 1e5) / 1e5;
// the window for the glass's mask: its middle on the skin, the body's axes along and across, the half sizes
const wc = G.W(WINDOW.a, WINDOW.r, 0.4); { let y = 0.4; while (y > 0 && skinF(wc[0], y, wc[2]) > 0) y -= 0.0002; wc[1] = y; }
const tilt = Math.acos(Math.min(1, gradient(skinF, ...wc)[1])) * 180 / Math.PI;
const buf = writeScene(HASH, { organs, under }, {}, { tris, total: tris.liver + tris.bones + tris.slab + tris.under }, {
  window: { c: wc.map(r5), u: G.U.map(r5), r: G.Rv.map(r5), h: [WINDOW.ha, WINDOW.hr], tilt: Math.round(tilt * 10) / 10 },
  wall: WALL, checks,
});
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, buf);
log('wrote', path.relative(process.cwd(), OUT), (buf.length / 1048576).toFixed(2), 'MB;', JSON.stringify(tris), 'the skin at the window tilted', tilt.toFixed(1), 'degrees');
