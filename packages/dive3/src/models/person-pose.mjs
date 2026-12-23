// How the person lies: the directions the bones and the feet look in (person-body.mjs makes the flesh). Degrees, P's frame.
import { norm, cross, D2R } from '../../../../tools/forms/math.mjs';
import { leg, foot, J } from './person-body.mjs';

// the foot of a lying body: toes up, drawn down by `down`, the whole turned outwards by `out`; roll: onto its outer edge
const footDir = (side, out, down) => { const s = side === 'right' ? -1 : 1, o = out * D2R, d = down * D2R, turn = ([x, y, z]) => [x * Math.cos(o) + s * z * Math.sin(o), y, -s * x * Math.sin(o) + z * Math.cos(o)]; return { t: turn([0, -Math.sin(d), Math.cos(d)]), u: turn([0, Math.cos(d), Math.sin(d)]), m: turn([-s, 0, 0]) }; };
const front = (side, out, y = 0) => { const s = side === 'right' ? -1 : 1, o = out * D2R; return norm([s * Math.sin(o), y, Math.cos(o)]); };
export const legs = () => ({
  right: leg('right', { front: front('right', 14), shinFront: front('right', 24), ankle: [-105, -807, -58] }),
  left: leg('left', { front: front('left', 40, 0.1), shinFront: front('left', 66, 0.1), ankle: [205, -770, -88] }),
});
export const feet = L => Object.fromEntries([['right', 36, 28], ['left', 80, 24]].map(([k, o, d]) => { const dir = footDir(k, o, d); return [k, Object.assign(foot(L[k].N, dir.t, dir.u, dir.m), { dir })]; }));
export { cross, J };
