// data/bust.bin: the head and the brain the signal comes from, in the opening (sets/bust.js, notes/arm.md): what models/arm.py ("bust") cut out of BodyParts3D, made light, its shade worked
// out, and the light's own way: from the hand's place in the left half of the brain, down through its stem, across to the right side, into the cord where the arm set's own begins.
//   BUST_RAW=<arm.py's work folder>/raw node packages/muscle/src/models/bust.mjs
// In units of the set, standing where the arm set stands, about the shoulder's joint. kind: [0 bronze 1 bone 2 brain 3 artery, a number of its own, -, -]
import fs from 'node:fs';
import path from 'node:path';
import { F, finish, story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
const RAW = process.env.BUST_RAW; if (!RAW) throw new Error('set BUST_RAW to the folder raw that models/arm.py wrote');
const { clamp, smooth, mix, noise3 } = F, f32 = k => { const b = fs.readFileSync(path.join(RAW, `bust-${k}.f32`)); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, u32 = k => { const b = fs.readFileSync(path.join(RAW, `bust-${k}.u32`)); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const SC = 2.9 / 1000, GH = [-160.7, -74.8, 1315.5], q3 = Math.sqrt(3) / 2;   // (the shoulder's joint in BodyParts3D; the body's front looks along (.866, 0, .5): MUSCLE_DATA.join.front)
const set = ([x, y, z]) => { x -= GH[0]; y -= GH[1]; z -= GH[2]; return [SC * (.5 * x + q3 * -y), SC * z, SC * (-q3 * x + .5 * -y)]; }, all = a => { const o = new Float64Array(a.length); for (let i = 0; i < a.length; i += 3) o.set(set([a[i], a[i + 1], a[i + 2]]), i); return o; };
const n1 = noise3(5), n2 = noise3(6), kinds = (m, f) => { for (let i = 0; i < m.pos.length / 3; i++) { const k = f(F.at(m.pos, i), i); m.kind[4 * i] = k[0]; m.kind[4 * i + 1] = Math.round(255 * clamp(k[1] || 0)); } m.kinds = true; return m; };
const say = (k, m) => console.log(k, F.tris(m), 'triangles');
// the bust
const bone = f32('bone'); let bust = F.mesh(all(f32('v')), u32('f')); F.paint(bust, (p, N, i) => ({ col: [bone[i], bone[i], bone[i]], rough: .5 })); bust = F.decimate(bust, 6500, undefined, { paint: .004 }); say('bust', bust); kinds(bust, (p, i) => [0, bust.col[3 * i]]);
// the brain, and its arteries
let brain = F.decimate(F.mesh(all(f32('bv')), u32('bf')), 14500); const art = F.decimate(F.mesh(all(f32('av')), u32('af')), 2600); say('brain', brain); say('arteries', art);
F.light(bust, { reach: .16, rays: 72, spread: 16, bvh: F.bvh([bust, brain]) }); F.light(brain, { reach: .045, rays: 80, spread: 16, bvh: F.bvh([bust, brain]) }); F.light(art, { reach: .03, rays: 40, spread: 16, bvh: F.bvh([bust, brain]) });
// (deep between the folds nobody looks, nor further down in the cast than a finger's width under its rim: those triangles stay behind. over: how far a point lies over the cut, mm, as in models/arm.py)
{ const T = [], over = v => { const [X, Y, Z] = F.at(brain.pos, v).map(q => q / SC), y = GH[1] - (q3 * X + .5 * Z); return Y + GH[2] - (1577 - (y + 60) * .10); }; for (let i = 0; i < brain.idx.length; i += 3) { const t = [0, 1, 2].map(k => brain.idx[i + k]); if (Math.max(...t.map(v => brain.ao[v])) > .035 && Math.max(...t.map(over)) > -10) T.push(...t); } brain = F.picked(brain, Uint32Array.from(T)); say('brain seen', brain); }
kinds(brain, p => [2, .5 + .5 * n1(p[0] * 30, p[1] * 30, p[2] * 30)]); kinds(art, () => [3, 0]);
F.paint(bust, () => ({ col: [1, 1, 1], rough: .5 })); F.paint(brain, () => ({ col: [1, 1, 1], rough: .5 })); F.paint(art, () => ({ col: [1, 1, 1], rough: .4 }));
const m = F.merge([bust, brain, art]); m.kinds = true; m.thick.fill(1); m.tan = null;
// the way
const W = f32('way'), P = []; for (let i = 0; i < W.length; i += 3) P.push(set([W[i], W[i + 1], W[i + 2]])); let L = 0; const D = [0]; for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(...P[i].map((v, k) => v - P[i - 1][k])));
const way = F.sweep(P, { sides: 6, rows: 40, section: u => .0085 * mix(1.5, 1, smooth(0, .2, u)), taper: 0, uv: true }); F.paint(way, () => ({ col: [1, 1, 1], rough: .5 })); F.light(way, { reach: .01, rays: 8 });
write('bust', { meshes: { head: m, way }, meta: { knob: P[0], len: L, line: P.map(p => p.map(v => +v.toFixed(4))), at: D.map(d => +(d / L).toFixed(4)) } });
