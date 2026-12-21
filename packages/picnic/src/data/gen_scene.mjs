// The picnic's generator (stage A of the build spec: docs/history/cloud-forest-picnic-design-2026-12-20.md, "Build spec"):
// the person (skin, hair, clothes and the jumper), the blanket with its fringe and the picnic things, meshed from fields
// by sparse surface nets (nets.mjs), cut to their triangle budgets by quadric decimation with region weights (qem.mjs),
// their normals from the fine field's gradient (never from the cut faces), uv and tangents per region, then baked over a
// BVH (bake.mjs: occlusion, sun, thickness, curvature, the discs between body parts, both shade maps) and packed into
// packages/picnic/data/scene.bin (pack.mjs). Our own code throughout; the look's techniques follow Cloud Forest by Robin
// Witzner (MIT), none of its code.
// usage (from the repository's root):
//   node packages/picnic/src/data/gen_scene.mjs                 every part (each cached), then scene.bin
//   node packages/picnic/src/data/gen_scene.mjs --part <name>   one part (and what it needs, from the cache), no scene.bin:
//                                                               skin hair cloth rug things bake maps
//   node packages/picnic/src/data/gen_scene.mjs --check         exits 1 when scene.bin's hash is not the sources' (the
//                                                               generator's files, sets/data.js and PARAMS): run it again
//   --cache <dir>   where the parts are kept between runs (the system's temporary folder's picnic-gen-cache unless said;
//                   never in the repository)
// Each run of a part fits well inside the 590 s a command may take here; the whole is about 2 to 4 minutes.
import fs from 'fs';
import os from 'os';
import path from 'path';
import v8 from 'v8';
import crypto from 'crypto';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { compile, prims, gradient, union, ellipsoid, norm, sub, dot, cross, add, mul, rng } from './sdf.mjs';
import { nets } from './nets.mjs';
import { decimate } from './qem.mjs';
import { buildBVH } from './bvh.mjs';
import { vertexBakes, blanketMap, groundMap, blur } from './bake.mjs';
import { writeScene, readScene } from './pack.mjs';
import { personFields } from './person.mjs';
import { hairField } from './hair.mjs';
import { clothFields } from './cloth.mjs';
import { REG, makeBlanket, makeFringe, makeThings } from './props.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(here, '..'), PKG = path.join(SRC, '..');
const require = createRequire(import.meta.url);
const D = require(path.join(SRC, 'sets', 'data.js'));
const OUT = path.join(PKG, 'data', 'scene.bin');
// the generator's numbers: cell sizes (metres), triangle budgets, region weights for the decimation
export const PARAMS = {
  h: { skin: 0.002, hair: 0.002, cloth: 0.003, jumper: 0.003 },
  tris: { skin: 30000, hair: 5000, cloth: 9000, jumper: 3000, blanket: 8000 },
  weight: { face: 16, nose: 16, lip: 16, ear: 4, hand: 7.5, foot: 1.1, body: 0.35 },
};
const A = process.argv.slice(2), arg = f => { const i = A.indexOf(f); return i >= 0 ? A[i + 1] : null; };
const CACHE = path.resolve(arg('--cache') || path.join(os.tmpdir(), 'picnic-gen-cache'));
// the hash of what makes scene.bin: the generator's files, the scene's numbers and PARAMS
export function sourceHash() {
  const h = crypto.createHash('sha256');
  for (const f of fs.readdirSync(here).filter(f => f.endsWith('.mjs')).sort()) h.update(f).update(fs.readFileSync(path.join(here, f)));
  h.update(fs.readFileSync(path.join(SRC, 'sets', 'data.js'))).update(JSON.stringify(PARAMS));
  return h.digest('hex').slice(0, 16);
}
const HASH = sourceHash();
const log = (...a) => console.log(`[${(performance.now() / 1000).toFixed(1)}s]`, ...a);

if (A.includes('--check')) {
  let ok = false, got = '(none)';
  try { got = readScene(fs.readFileSync(OUT)).header.hash; ok = got === HASH; } catch (e) { got = '(' + e.message + ')'; }
  console.log(ok ? `scene.bin is current (${HASH})` : `scene.bin is out of date: its hash ${got}, the sources' ${HASH}: run node packages/picnic/src/data/gen_scene.mjs`);
  process.exit(ok ? 0 : 1);
}
fs.mkdirSync(CACHE, { recursive: true });
const cached = (name, fn) => {
  const f = path.join(CACHE, name + '.v8');
  if (fs.existsSync(f)) { const v = v8.deserialize(fs.readFileSync(f)); if (v.hash === HASH) { log(name, 'from the cache'); return v.data; } }
  const t = performance.now(), data = fn();
  fs.writeFileSync(f, v8.serialize({ hash: HASH, data }));
  log(name, 'made in', ((performance.now() - t) / 1000).toFixed(1), 's');
  return data;
};

// ---- the fields (cheap to make: every run)
const P = personFields(D), HAIR = hairField(P), CL = clothFields(P, D);
// the buttons on the shirt's top: each moved down its place until it meets the shirt
{ const sf = compile(CL.shirt); CL.buttons = CL.buttons.map(b => { const c = b.c; let y = 0.45; while (y > 0 && sf(c[0], y, c[2]) > 0) y -= 0.0005; return ellipsoid([c[0], y + 0.0012, c[2]], [P.U, P.Rv, [0, 1, 0]], [0.0055, 0.0055, 0.0025], 'button'); }); }
const shirtB = union(0.0015, CL.shirt, CL.buttons);
const F = { skin: compile(P.skin), hair: compile(HAIR.hair), shirt: compile(shirtB), shorts: compile(CL.shorts), jumper: compile(CL.jumper), core: compile(P.core) };
const cover = (x, y, z) => Math.min(F.shirt(x, y, z), F.shorts(x, y, z), F.hair(x, y, z) + 0.001, F.jumper(x, y, z));
const skinPrims = prims(P.skin).filter(p => p.rad < 1e8), clothPrims = prims(CL.shirt).concat(prims(CL.shorts));
const boxOf = (ps, m = 0.03) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of ps) if (p.rad < 1e8) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.c[i] - p.rad - m); hi[i] = Math.max(hi[i], p.c[i] + p.rad + m); } lo[1] = Math.max(lo[1], -0.01); return [lo, hi]; };
const tagAt = list => (x, y, z) => { let best = 1e9, tag = 'body'; for (const p of list) { const d = p.f(x, y, z); if (d < best) { best = d; tag = p.tag; } } return tag; };
const skinTag = tagAt(skinPrims);
const local = CL.local, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- shared finishing for the meshes made from fields: onto the surface, normals from the field, uv and tangents on
// a cylinder about the nearest part's axis (the seam on the back, against the blanket), regions, roughness, tint, motion
function cylUV(p, a, b, ref, R) {
  const d = norm(sub(b, a)), q = sub(p, a), t = dot(q, d), rad = sub(q, mul(d, t)), rp = norm(sub(ref, mul(d, dot(ref, d)))), side = cross(d, rp);
  const x = dot(rad, rp), y = dot(rad, side), ang = Math.atan2(y, x), ru = norm(rad);
  return { u: ang * R, v: t, tan: cross(d, isFinite(ru[0]) ? ru : rp) };
}
const AXES = Object.entries(P.axes);
function nearestAxis(p) {
  let best = 1e9, k = null;
  for (const [name, [a, b, r]] of AXES) { const d = norm(sub(b, a)), q = sub(p, a), t = Math.max(0, Math.min(Math.hypot(...sub(b, a)), dot(q, d))), e = Math.hypot(...sub(q, mul(d, t))) - r; if (e < best) { best = e; k = name; } }
  return P.axes[k];
}
const breathW = p => {
  const [a, r, n] = local(...p);
  const ch = sstep(-0.10, -0.02, a) * (1 - sstep(0.14, 0.22, a)), be = sstep(-0.38, -0.27, a) * (1 - sstep(-0.08, 0.0, a));
  return Math.max(0.667 * ch, be) * sstep(0.04, 0.11, n) * (1 - sstep(0.15, 0.23, Math.abs(r)));
};
const g2 = c => c.map(v => Math.sqrt(Math.max(0, v)));   // (albedo stored as its square root: more steps in the darks)
function finish(m, f, kind) {
  const n = m.pos.length / 3, out = { pos: new Float64Array(n * 3), nrm: new Float64Array(n * 3), tan: new Float64Array(n * 3), uv: new Float64Array(n * 2), misc: new Uint8Array(n * 4), tint: new Uint8Array(n * 4), tri: m.tri, regions: {} };
  for (let i = 0; i < n; i++) {
    let p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]];
    for (let it = 0; it < 3; it++) { const d = f(...p), g = gradient(f, ...p); p = sub(p, mul(g, d)); }
    const nn = gradient(f, ...p);
    let reg = 'body', uvT, rough = 0.45, tint = [0.60, 0.42, 0.33], wet = 0, up = 0, w = 0;
    const hl = sub(p, P.HC), hs = dot(hl, P.hs), hr = dot(hl, P.hr), hf = dot(hl, P.hf);
    if (kind === 'skin') {
      reg = skinTag(...p);
      if (reg === 'face' || reg === 'nose' || reg === 'lip' || reg === 'ear') {
        uvT = cylUV(p, add(P.HC, mul(P.hs, -0.12)), add(P.HC, mul(P.hs, 0.12)), P.hf, 0.09);
        rough = reg === 'lip' ? 0.28 : reg === 'nose' || (hs > 0.03 && hf > 0.04) || hs < -0.09 ? 0.32 : 0.42;
        tint = reg === 'lip' ? [0.50, 0.22, 0.21] : reg === 'ear' ? [0.60, 0.37, 0.30] : [0.58, 0.40, 0.31];
        if (reg === 'lip') wet = 0.55;
        // the cheeks' and the nose's flush, cooler under the eyes, the brows painted
        const ck = Math.exp(-(((hs + 0.012) / 0.03) ** 2) - (((Math.abs(hr) - 0.045) / 0.022) ** 2)) * (hf > 0.04 ? 1 : 0);
        tint = [tint[0] + 0.05 * ck, tint[1] - 0.04 * ck, tint[2] - 0.02 * ck];
        if (reg === 'nose' && hs < -0.02) tint = [tint[0] + 0.03, tint[1] - 0.04, tint[2] - 0.02];
        if (Math.abs(hs + 0.004) < 0.008 && Math.abs(Math.abs(hr) - 0.033) < 0.016 && hf > 0.08) tint = [tint[0] - 0.05, tint[1] - 0.03, tint[2] + 0.01];
        if (Math.abs(hs - 0.041) < 0.006 && Math.abs(hr) > 0.012 && Math.abs(hr) < 0.05 && hf > 0.075) tint = [0.10, 0.07, 0.045];
      } else {
        const ax = reg === 'hand' ? null : nearestAxis(p);
        if (reg === 'hand') { const fr = Math.hypot(...sub(p, P.frames.handL[0])) < Math.hypot(...sub(p, P.frames.handR[0])) ? P.frames.handL : P.frames.handR; const q = sub(p, fr[0]); uvT = { u: dot(q, fr[1]), v: dot(q, fr[3]), tan: fr[1] }; rough = 0.5; tint = [0.60, 0.41, 0.33]; up = 1; }
        else { uvT = cylUV(p, ax[0], ax[1], [0, 1, 0], ax[2]); rough = reg === 'foot' ? 0.5 : 0.45; tint = reg === 'foot' ? [0.62, 0.43, 0.34] : [0.60, 0.42, 0.33]; }
      }
      w = breathW(p);
    } else if (kind === 'hair') {
      reg = 'hair'; uvT = cylUV(p, add(P.HC, mul(P.hs, -0.12)), add(P.HC, mul(P.hs, 0.12)), P.hf, 0.09); uvT.tan = HAIR.flow(p);
      rough = 0.35; tint = [0.075, 0.05, 0.035];
    } else {
      const ds = F.shirt(...p), dh = F.shorts(...p), dj = F.jumper(...p), db = Math.min(...CL.buttons.map(b => b.f(...p)));
      reg = dj < Math.min(ds, dh) - 0.001 ? 'jumper' : db < 0.0015 ? 'button' : ds <= dh ? 'shirt' : 'shorts';
      if (reg === 'jumper') { uvT = cylUV(p, add(CL.jc, mul(P.Rv, -0.25)), add(CL.jc, mul(P.Rv, 0.25)), [0, 1, 0], 0.056); rough = 0.95; tint = [0.62, 0.40, 0.06]; }
      else { const ax = nearestAxis(p); uvT = cylUV(p, ax[0], ax[1], [0, 1, 0], ax[2] + 0.01); rough = reg === 'button' ? 0.2 : reg === 'shirt' ? 0.8 : 0.7; tint = reg === 'button' ? [0.80, 0.76, 0.66] : reg === 'shirt' ? [0.42, 0.52, 0.66] : [0.45, 0.37, 0.24]; w = breathW(p); }
    }
    // the tangent upright to the normal
    let t = uvT.tan; t = norm(sub(t, mul(nn, dot(t, nn)))); if (!isFinite(t[0])) t = norm(cross(nn, [0, 1, 0.01]));
    out.pos.set(p, 3 * i); out.nrm.set(nn, 3 * i); out.tan.set(t, 3 * i); out.uv.set([uvT.u, uvT.v], 2 * i);
    out.misc.set([REG[reg], Math.round(rough * 255), Math.round(Math.min(1, w) * 255), up ? 255 : 0], 4 * i);
    out.tint.set([...g2(tint).map(v => Math.round(Math.min(1, v) * 255)), Math.round(wet * 255)], 4 * i);
    out.regions[reg] = (out.regions[reg] || 0) + 1;
  }
  // a triangle the decimation or the projection left facing against the field's normals (folds in the hair's clumps and
  // the knit) is turned over: it is shaded by those normals either way, and back faces are culled when drawn
  const T = Uint32Array.from(out.tri);
  for (let q = 0; q < T.length; q += 3) {
    const a = vAt(out, T[q]), e1 = sub(vAt(out, T[q + 1]), a), e2 = sub(vAt(out, T[q + 2]), a), fn = cross(e1, e2);
    let d = 0;
    for (let k = 0; k < 3; k++) d += dot(fn, [out.nrm[3 * T[q + k]], out.nrm[3 * T[q + k] + 1], out.nrm[3 * T[q + k] + 2]]);
    if (d < 0) { const t = T[q + 1]; T[q + 1] = T[q + 2]; T[q + 2] = t; }
  }
  out.tri = T;
  // triangles a region (each counted by its first vertex)
  out.triRegions = {};
  const names = Object.fromEntries(Object.entries(REG).map(([k, v]) => [v, k]));
  for (let q = 0; q < out.tri.length; q += 3) { const r = names[out.misc[4 * out.tri[q]]]; out.triRegions[r] = (out.triRegions[r] || 0) + 1; }
  return out;
}
const dropTris = (m, keep) => { const T = []; for (let q = 0; q < m.tri.length; q += 3) if (keep(m.tri[q], m.tri[q + 1], m.tri[q + 2])) T.push(m.tri[q], m.tri[q + 1], m.tri[q + 2]); return { pos: m.pos, tri: Uint32Array.from(T) }; };
const vAt = (m, i) => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]];

// ---- the parts
const PARTS = {
  skin: () => {
    const box = boxOf(skinPrims);
    // (cells wholly under the shirt, the shorts, the hair or the jumper are never meshed)
    const skip = (c, hd) => cover(...c) < -(hd * 1.3 + 0.004);
    let m = nets(P.skin, box, PARAMS.h.skin, { levels: 3, skip });
    log('skin nets', m.pos.length / 3, 'vertices', m.tri.length / 3, 'triangles');
    const cv = new Float64Array(m.pos.length / 3); for (let i = 0; i < cv.length; i++) cv[i] = cover(...vAt(m, i));
    m = dropTris(m, (a, b, c) => !(cv[a] < -0.0025 && cv[b] < -0.0025 && cv[c] < -0.0025));
    log('skin under cloth gone:', m.tri.length / 3, 'triangles');
    const wt = new Float64Array(m.pos.length / 3); for (let i = 0; i < wt.length; i++) wt[i] = PARAMS.weight[skinTag(...vAt(m, i))] || 1;
    const d = decimate(m, PARAMS.tris.skin, i => wt[i]);
    log('skin decimated', d.tri.length / 3);
    return finish(d, F.skin, 'skin');
  },
  hair: () => {
    const hp = prims(HAIR.hair).filter(p => p.rad < 1e8), box = boxOf(hp, 0.02);
    let m = nets(HAIR.hair, box, PARAMS.h.hair, { levels: 3, lip: 4 });   // (displaced: steeper than a distance)
    // (inside the head: never seen)
    m = dropTris(m, (a, b, c) => { const p = vAt(m, a).map((v, k) => (v + m.pos[3 * b + k] + m.pos[3 * c + k]) / 3); return F.skin(...p) > -0.002; });
    log('hair nets', m.tri.length / 3);
    const d = decimate(m, PARAMS.tris.hair);
    return finish(d, F.hair, 'hair');
  },
  cloth: () => {
    const body = union(0, shirtB, CL.shorts);
    let m = nets(body, boxOf(clothPrims.concat(skinPrims.filter(p => p.tag === 'body')), 0.04), PARAMS.h.cloth, { levels: 3 });
    m = dropTris(m, (a, b, c) => { const p = vAt(m, a).map((v, k) => (v + m.pos[3 * b + k] + m.pos[3 * c + k]) / 3); return F.skin(...p) > -0.002; });
    log('cloth nets', m.tri.length / 3);
    const d = decimate(m, PARAMS.tris.cloth);
    const fb = compile(body), a = finish(d, fb, 'cloth');
    let j = nets(CL.jumper, boxOf(prims(CL.jumper), 0.02), PARAMS.h.jumper, { levels: 3, lip: 4 });   // (the knit: steeper too)
    const dj = decimate(j, PARAMS.tris.jumper);
    const b = finish(dj, F.jumper, 'cloth');
    return merge([a, b]);
  },
  rug: () => {
    const R = rng(77), bl = makeBlanket(D, P, R);
    // (the flap's faces turned so its underside shows: each face that now faces down)
    const T = bl.tri.slice();
    for (let q = 0; q < T.length; q += 3) {
      const [a, b, c] = [T[q], T[q + 1], T[q + 2]], pa = vAt(bl, a), pb = vAt(bl, b), pc = vAt(bl, c), n = cross(sub(pb, pa), sub(pc, pa));
      if (n[1] < 0 && (bl.flapOf[a] || bl.flapOf[b] || bl.flapOf[c])) { T[q + 1] = c; T[q + 2] = b; }
    }
    const d = decimate({ pos: bl.pos, tri: T }, PARAMS.tris.blanket, () => 1, { endpoints: true, minDot: 0.1 });
    const n = d.pos.length / 3, nrm = new Float64Array(n * 3);
    for (let q = 0; q < d.tri.length; q += 3) { const [a, b, c] = [d.tri[q], d.tri[q + 1], d.tri[q + 2]], pa = vAt(d, a), fnn = cross(sub(vAt(d, b), pa), sub(vAt(d, c), pa)); for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nrm[3 * v + k] += fnn[k]; }
    const blanket = { pos: Array.from(d.pos), nrm: [], tan: [], uv: [], tri: Array.from(d.tri), reg: [], rough: 0.85, tint: [0.8, 0.8, 0.8, 0], wgt: 0 };
    for (let i = 0; i < n; i++) {
      const s = d.map[i], nn = norm([nrm[3 * i], nrm[3 * i + 1], nrm[3 * i + 2]]);
      blanket.nrm.push(...nn); blanket.tan.push(1, 0, 0); blanket.uv.push(bl.uv[2 * s], bl.uv[2 * s + 1]); blanket.reg.push(bl.flapOf[s] ? REG.flap : REG.wool);
    }
    const fr = makeFringe(D, (x, z) => bl.place(x, z).p[1], R);
    Object.assign(fr, { reg: REG.fringe, rough: 0.9, tint: [0.80, 0.74, 0.62, 0] });
    return plain([blanket, fr]);
  },
  things: () => {
    const R = rng(77), bl = makeBlanket(D, P, R), t = makeThings(D, P, (x, z) => bl.place(x, z).p[1]);
    return { gloss: plain([t.gloss]), craft: plain([t.craft]) };
  },
};
// meshes made directly (the blanket, the things): the misc and tint bytes from their regions, roughness, tint and weight
function plain(list) {
  const pos = [], nrm = [], tan = [], uv = [], tri = [], misc = [], tint = [];
  for (const m0 of list) {
    const base = pos.length / 3, n = m0.pos.length / 3;
    pos.push(...m0.pos); nrm.push(...m0.nrm); tan.push(...m0.tan); uv.push(...m0.uv);
    for (const q of m0.tri) tri.push(q + base);
    for (let i = 0; i < n; i++) {
      const r = Array.isArray(m0.reg) ? m0.reg[i] : m0.reg, ro = Array.isArray(m0.rough) ? m0.rough[i] : m0.rough === undefined ? 0.5 : m0.rough;
      const ti = Array.isArray(m0.tint) && Array.isArray(m0.tint[0]) ? m0.tint[i] : m0.tint || [0.8, 0.8, 0.8, 0], w = Array.isArray(m0.wgt) ? m0.wgt[i] : m0.wgt || 0;
      misc.push(r, Math.round(ro * 255), Math.round(Math.min(1, w) * 255), 0);
      tint.push(...g2(ti.slice(0, 3)).map(v => Math.round(Math.min(1, v) * 255)), Math.round((ti[3] || 0) * 255));
    }
  }
  return { pos: Float64Array.from(pos), nrm: Float64Array.from(nrm), tan: Float64Array.from(tan), uv: Float64Array.from(uv), tri: Uint32Array.from(tri), misc: Uint8Array.from(misc), tint: Uint8Array.from(tint) };
}
function merge(list) {
  const cat = (k, C) => { const n = list.reduce((s, m) => s + m[k].length, 0), o = new C(n); let at = 0; for (const m of list) { o.set(m[k], at); at += m[k].length; } return o; };
  const out = { pos: cat('pos', Float64Array), nrm: cat('nrm', Float64Array), tan: cat('tan', Float64Array), uv: cat('uv', Float64Array), misc: cat('misc', Uint8Array), tint: cat('tint', Uint8Array) };
  const tri = []; let base = 0;
  for (const m of list) { for (const q of m.tri) tri.push(q + base); base += m.pos.length / 3; }
  out.tri = Uint32Array.from(tri); out.regions = {}; out.triRegions = {};
  for (const m of list) for (const k of ['regions', 'triRegions']) for (const [r, c] of Object.entries(m[k] || {})) out[k][r] = (out[k][r] || 0) + c;
  return out;
}
const MESHES = ['skin', 'hair', 'cloth', 'rug', 'things'];
function meshes() {
  const o = {};
  for (const k of MESHES) { const v = cached(k, PARTS[k]); if (k === 'things') { o.gloss = v.gloss; o.craft = v.craft; } else o[k === 'rug' ? 'blanket' : k] = v; }
  return o;
}
function bvhOf(M) {
  const pos = [], tri = [];
  for (const m of Object.values(M)) { const base = pos.length / 3; for (const v of m.pos) pos.push(v); for (const q of m.tri) tri.push(q + base); }
  return buildBVH(Float64Array.from(pos), Uint32Array.from(tri));
}
PARTS.bake = () => {
  const M = meshes(), bvh = bvhOf(M), out = {};
  log('bvh over', bvh.n, 'triangles');
  // the skin's discs: spheres along each part's axis, every 4 cm
  const discs = [];
  for (const [, [a, b, r]] of AXES) { const L = Math.hypot(...sub(b, a)), k = Math.max(2, Math.ceil(L / 0.04)); for (let i = 0; i <= k; i++) discs.push([add(a, mul(sub(b, a), i / k)), r]); }
  for (const k of Object.keys(M)) {
    const t = performance.now();
    out[k] = vertexBakes(M[k], bvh, D, k === 'skin' ? F.skin : k === 'hair' ? F.hair : null, k === 'skin' ? discs : null, k.length);
    log('baked', k, M[k].pos.length / 3, 'vertices in', ((performance.now() - t) / 1000).toFixed(1), 's');
  }
  return out;
};
PARTS.maps = () => {
  const M = meshes(), bvh = bvhOf(M), bl = makeBlanket(D, P, rng(77));
  const t0 = performance.now(), bm = blur(blanketMap(bvh, D, bl.place), ...D.MAPS.blanket.n);
  log('blanket map in', ((performance.now() - t0) / 1000).toFixed(1), 's');
  // where the heroes stand (occlusion is cast there) and where their shadows may fall (sun rays cast there), on a 5 cm grid
  const G = D.MAPS.ground, cs = 0.05, gw = Math.ceil(G.w / cs), gd = Math.ceil(G.d / cs), nearG = new Uint8Array(gw * gd), shG = new Uint8Array(gw * gd);
  const mark = (g, x, z, r) => { const i0 = Math.floor((x - r - G.x0) / cs), i1 = Math.floor((x + r - G.x0) / cs), j0 = Math.floor((z - r - G.z0) / cs), j1 = Math.floor((z + r - G.z0) / cs); for (let j = Math.max(0, j0); j <= Math.min(gd - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(gw - 1, i1); i++) g[j * gw + i] = 1; };
  const s = D.SUN.dir;
  for (const m of Object.values(M)) for (let i = 0; i < m.pos.length / 3; i += 3) {
    const [x, y, z] = vAt(m, i); mark(nearG, x, z, 0.3);
    const k = y / s[1]; for (let q = 0; q <= 6; q++) mark(shG, x - s[0] * k * q / 6, z - s[2] * k * q / 6, 0.12);
  }
  const at = g => (x, z) => { const i = Math.floor((x - G.x0) / cs), j = Math.floor((z - G.z0) / cs); return i >= 0 && j >= 0 && i < gw && j < gd && g[j * gw + i] === 1; };
  const t1 = performance.now(), gm = blur(groundMap(bvh, D, at(nearG), at(shG)), ...G.n);
  log('ground map in', ((performance.now() - t1) / 1000).toFixed(1), 's');
  return { blanket: bm, ground: gm };
};

// ---- run
const only = arg('--part');
if (only) {
  if (!PARTS[only]) { console.log(`--part ${only}: no such part (${Object.keys(PARTS).join(' ')})`); process.exit(2); }
  if (MESHES.includes(only)) cached(only, PARTS[only]); else cached(only, PARTS[only]);
  log('done:', only);
  process.exit(0);
}
const M = meshes(), BK = cached('bake', PARTS.bake), MP = cached('maps', PARTS.maps);
const packed = {}, stats = { tris: {}, regions: {} };
for (const k of Object.keys(M)) { packed[k] = Object.assign({}, M[k], { bake: BK[k] }); stats.tris[k] = M[k].tri.length / 3; if (M[k].triRegions) stats.regions[k] = M[k].triRegions; }
stats.total = Object.values(stats.tris).reduce((a, b) => a + b, 0);
const G = D.MAPS.ground, B = D.MAPS.blanket;
const buf = writeScene(HASH, packed, {
  ground: { w: G.n[0], h: G.n[1], box: [G.x0, G.z0, G.w, G.d], data: MP.ground },
  blanket: { w: B.n[0], h: B.n[1], box: [B.x0, B.z0, B.w, B.d], data: MP.blanket },
}, stats);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, buf);
log('wrote', path.relative(process.cwd(), OUT), (buf.length / 1048576).toFixed(2), 'MB;', JSON.stringify(stats));
