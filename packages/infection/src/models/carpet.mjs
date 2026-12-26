// Packs data/carpet.bin: what carpet.py worked out (cells, roots of the hairs, the cut face, the tissue, the hairs from above) and the things that lie
// in the slime, made here: two kinds of winter pollen, soot, flakes of skin, a textile fibre. Sizes and sources: src/notes/carpet.md.
// usage: python -I carpet.py <work>; node packages/infection/src/models/carpet.mjs --work <work>
import fs from 'node:fs';
import path from 'node:path';
import { F, gridSurface, finish, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { was: 'MUSCLE' });
const W = process.argv[process.argv.indexOf('--work') + 1], { lin, rng, noise3 } = F, hyp = Math.hypot, meta = JSON.parse(fs.readFileSync(path.join(W, 'meta.json'), 'utf8'));
const bytes = f => fs.readFileSync(path.join(W, f)), f32 = n => { const b = bytes(n + '.f32'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, u8 = n => new Uint8Array(bytes(n + '.u8'));
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// a solid from a function (inside: above 0), in a box of half side R cut n times
function solid(fn, R, n) { const c = 2 * R / n, m = n + 1, g = new Float32Array(m * m * m); for (let k = 0, o = 0; k < m; k++) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++, o++) g[o] = fn(-R + i * c, -R + j * c, -R + k * c); return gridSurface(g, [m, m, m], [-R, -R, -R], c, 0); }
function paint(m, fn) { const n = m.pos.length / 3; m.col = m.col || new Float32Array(3 * n); m.rough = m.rough || new Float32Array(n); for (let i = 0; i < n; i++) { const r = fn([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]); m.col.set(r.col, 3 * i); m.rough[i] = r.rough; } return m; }
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), na = noise3(5), nb = noise3(9), nc = noise3(21);
const made = {};
const both = (name, m, tris, reach) => { made[name] = tris.map(t => finish({ ...m, pos: m.pos.slice(), nrm: m.nrm.slice(), idx: m.idx.slice(), col: m.col.slice(), rough: m.rough.slice() }, { tris: t, reach, rays: 48 })); };
// pollen of hazel: a rounded triangle 25 um across, a pore with a raised collar at each corner; of alder: five pores, joined by thickened bands. Both flower in a mild December to March
function pollen(pores, R, flat) {
  const P = Array.from({ length: pores }, (e, i) => { const a = i / pores * 2 * Math.PI + .3; return [Math.cos(a), 0, Math.sin(a)]; });
  const m = solid((x, y, z) => {
    const l = hyp(x, y, z) || 1e-6, d = [x / l, y / l, z / l]; let best = -1; for (const p of P) best = Math.max(best, p[0] * d[0] + p[2] * d[2]); const a = Math.acos(Math.min(1, best));
    let r = R * (1 - flat * d[1] * d[1]) * (1 + (pores === 3 ? .10 : .035) * Math.exp(-((a / .62) ** 2))); r += R * .085 * Math.exp(-(((a - .20) / .085) ** 2)) - R * .17 * Math.exp(-((a / .13) ** 2));
    if (pores > 3) r += R * .03 * Math.exp(-(((Math.abs(d[1]) - .30 - .16 * Math.cos(Math.min(a, .63) * 2.4)) / .07) ** 2)) * sm(.2, .4, a);
    r += R * (.012 * na(x * 1.1, y * 1.1, z * 1.1) + .022 * nb(x * .18, y * .18, z * .18)); return r - l;
  }, R * 1.32, 74);
  return paint(m, (p, n) => { const l = hyp(...p), d = p.map(v => v / l); let best = -1; for (const q of P) best = Math.max(best, q[0] * d[0] + q[2] * d[2]); const a = Math.acos(Math.min(1, best)), t = .5 + .5 * nb(p[0] * .4, p[1] * .4, p[2] * .4); return { col: mix(mix(lin('#c9b27c'), lin('#e6d8ae'), t), lin('#7d5a34'), .75 * Math.exp(-((a / .15) ** 2))), rough: .52 + .14 * t }; });
}
both('hazel', pollen(3, 12.2, .16), [1500, 420, 110], 5); both('alder', pollen(5, 12.8, .24), [1500, 420, 110], 5);
// soot: a clump of clumps of tiny balls, loose and branched, grown by lumps that stick where they touch
{ const q = rng(31), B = [[0, 0, 0, .5]]; while (B.length < 105) { const b = B[Math.floor(q() ** .75 * B.length)], u = 2 * q() - 1, a = 6.2832 * q(), s = Math.sqrt(1 - u * u), r = .30 + .26 * q(), d = (b[3] + r) * .82, p = [b[0] + d * s * Math.cos(a), b[1] + d * u * .8, b[2] + d * s * Math.sin(a), r]; if (hyp(p[0], p[1], p[2]) < 3.4) B.push(p); }
  const m = solid((x, y, z) => { let v = 0; for (const b of B) { const d = ((x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2) / (b[3] * b[3]); if (d < 6) v += Math.exp(1.5 - 1.5 * d); } return Math.log(v + 1e-4) + .16 * na(x * 5, y * 5, z * 5); }, 4.1, 84);
  both('soot', paint(m, p => ({ col: mix(lin('#171210'), lin('#3a302b'), .5 + .5 * nb(p[0] * 2, p[1] * 2, p[2] * 2)), rough: .62 })), [1100, 320, 80], 1.6); }
// a flake of skin: a thin crumpled scale, some 30 um long, with torn edges
{ const sheet = (x, z) => 1.9 * na(x * .085 + 3, 0, z * .085) + .9 * nb(x * .2, 0, z * .2) + .045 * x * Math.sin(z * .12), rim = (x, z) => { const a = Math.atan2(z / 10.5, x / 15.5); return hyp(x / 15.5, z / 10.5) * (1 + .13 * Math.sin(3 * a + 1) + .10 * Math.sin(5 * a + 4) + .06 * Math.sin(11 * a) + .05 * nc(x * .5, 2, z * .5)); };
  const m = solid((x, y, z) => { const e = 1 - rim(x, z), t = .62 * Math.sqrt(sm(0, .10, e)) - .02 + .12 * nc(x * .8, 5, z * .8); return e < 0 ? e * 9 : t - Math.abs(y - sheet(x, z)); }, 17.6, 110);
  both('flake', paint(m, p => { const t = .5 + .5 * na(p[0] * .22, 3, p[2] * .22), e = sm(.72, 1, rim(p[0], p[2])); return { col: mix(mix(lin('#d9c6b4'), lin('#b89c8a'), t), lin('#eadccf'), .5 * e), rough: .55 }; }), [900, 280, 80], 5); }
// a bit of cotton off a sleeve: a flat, twisted ribbon, 130 um long, 13 um wide
{ const pts = Array.from({ length: 15 }, (e, i) => { const u = i / 14 - .5; return [130 * u, 3 * Math.sin(5 * u + .4) + 1.2, 17 * Math.sin(3.6 * u) + 6 * Math.sin(9 * u + 1)]; }), m = F.sweep(pts, { sides: 14, rows: 60, twist: u => 7.5 * u + 1.2 * Math.sin(9 * u), section: (u, a) => { const k = 1 - .25 * sm(.9, 1, Math.abs(2 * u - 1)); return [5.6 * k * (1 + .1 * Math.sin(17 * u)), 1.9 * k * (1 + .5 * Math.abs(Math.cos(a)) ** 3)]; } });
  if (!m.nrm) F.normals(m); m.col = null; m.rough = null; both('fibre', paint(m, p => { const t = .5 + .5 * na(p[0] * .12, p[1] * .3, p[2] * .3); return { col: mix(lin('#8795ab'), lin('#b9c4d3'), t), rough: .6 }; }), [1100, 420, 140], 8); }
const arrays = {}; for (const k of ['near', 'full', 'mid', 'far', 'stubs']) { arrays[k] = f32(k); arrays[k + 'B'] = u8(k); }
const images = Object.fromEntries(['cells', 'face', 'tissue', 'fur'].map(k => [k, bytes(k + '.img')]));
const say = write('carpet', { meshes: made, arrays, images, meta: { P: meta.P, faceDeep: meta.faceDeep, tissue: meta.tissue, fur: meta.fur, furTall: meta.furTall, goblets: meta.goblets } }); if (say) console.log(say);
