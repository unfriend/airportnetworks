// The two friends' bodies as they stand, and their clothes laid over them: MakeHuman's CC0 body, skeleton and outfits in the hands of The future's crowd
// (packages/future/src/models/crowd.mjs: the pose, the cloth solver, scarf, rucksack). Heads, hair, the fine folds and the file itself: hall-two.py, which reads what this writes.
//   HALL_SRC=<downloads>/crowd/makehuman FUTURE_SRC=<downloads> HALL_TMP=<folder> node packages/infection/src/models/hall-two.mjs [you|friend]
// Lengths are metres; a person faces +z, their left is +x, their soles stand on y = 0.
import fs from 'node:fs';
import path from 'node:path';
import { person, rig } from '../../../future/src/models/crowd.mjs';
const TMP = process.env.HALL_TMP, only = process.argv[2]; if (!TMP) throw new Error('set HALL_TMP to a folder for what lies between the two programs');
const stand = (w, o = {}) => { const g = w === 'L' ? 1 : -1, b = w === 'L' ? 'R' : 'L'; return { foot: { [w]: [.078 * g, -.02, 10], [b]: [-.115 * g, o.step ?? .09, 22] }, hip: { x: .040 * g, z: .01, roll: 3 * g, turn: -3 * g, tip: 0 }, spine: o.spine || [3, -3 * g, 0], neck: o.neck || [0, 0, 0], knee: [8, 8], arm: o.arm }; };
export const TWO = {
  you: { who: { sex: .12, age: 31, muscle: .5, weight: .47, kin: [.08, .3, .62] }, tall: 1.670, pose: stand('R', { arm: { L: 'pocket', R: 'pocket' }, spine: [1, 3, 0], neck: [-1, 0, 0] }), wear: [['slim', 'legs'], ['sweater', 'top', { ease: 1.03 }], ['parka', 'coat', { down: .30, flare: .35 }]], shoes: 'shoes03', hair: { style: 'short' } },
  friend: { who: { sex: .92, age: 36, muscle: .6, weight: .55, kin: [.62, 0, .38] }, tall: 1.715, pose: stand('L', { arm: { L: 'talk', R: 'hang' }, spine: [3, -3, 0], neck: [-1, 0, 3] }), wear: [['trousers', 'legs'], ['sweater', 'top'], ['parka', 'coat', { down: .12, flare: .2 }]], shoes: 'shoes05', hair: { style: 'short' }, hat: { style: 'beanie' }, carry: [['scarf'], ['backpack']] },
};
for (const [n, S] of Object.entries(TWO)) {
  if (only && only !== n) continue;
  const t = Date.now(), p = person(S, n === 'you' ? 4 : 3), out = [], head = []; let off = 0;
  const put = (k, a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); out.push(b); head.push([k, a.constructor.name, off, a.length]); off += b.length; const pad = (8 - off % 8) % 8; if (pad) { out.push(Buffer.alloc(pad)); off += pad; } };
  put('body', Float64Array.from(p.body.pos)); p.parts.forEach((q, i) => { put(`p${i}.v`, Float32Array.from(q.m.pos)); put(`p${i}.f`, Uint32Array.from(q.m.idx)); if (q.rest) put(`p${i}.rest`, Float32Array.from(q.rest)); if (q.rim) put(`p${i}.rim`, Float32Array.from(q.rim)); });
  fs.writeFileSync(path.join(TMP, n + '.bin'), Buffer.concat(out)); fs.writeFileSync(path.join(TMP, n + '.json'), JSON.stringify({ who: S.who, parts: p.parts.map(q => ({ name: q.name, part: q.part, cloth: !!q.cloth })), names: rig().names, R: p.q.R, y0: p.y0, k: p.k, chest: p.chest, hands: p.hands, arrays: head }));
  console.log(n, ((Date.now() - t) / 1000).toFixed(1) + ' s', p.parts.map(q => `${q.name}:${q.m.idx.length / 3}`).join(' '));
}
