// data/person.bin: the person on the blanket (S4; docs/history/all-the-way-in-3/03-body.md): a made-up adult asleep on the
// back in the sun, one arm behind the head. Everything is worked in millimetres of the body's frame P and turned here to the
// story's axes about the focus, one unit = 0.85 m (ZF('size_person') / 2, sets/body.js).
//   person.body   what never turns to glass: the head, the hair, the glasses, the arms, the legs, the jumper under the head
//   person.trunk  what does: the shirt, the bare belly, the shorts. Its finest level has the window's hole, the others are whole
//   person.lid    the window's lid, the skin inside PL.body.rim('skin'): it has the very same edge as the hole
//   person.far    the figure from above, 512; box: the anchor person.far
//   person.blanket, person.things, wool, the anchor blanket: the place kept for the blanket's builder, below
// The parts: person-head, -body, -pose, -parts, -cloth; the workshop: person-make; the threads: person-work.
import { dot, mix, smooth } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { FO } from './person-body.mjs';
import { PART, POSE, FR } from './person-parts.mjs';
import { cut } from './person-make.mjs';
import { parts } from './person-work.mjs';

const U = 850, S = Math.SQRT1_2, WOOL = (PL.body.blanketTop * 1000 - FO[2]) / U;
export const toStory = p => { const x = p[0] - FO[0], y = p[1] - FO[1], z = p[2] - FO[2]; return [S * (x - y) / U, z / U, -S * (x + y) / U]; };
export const toBody = q => { const a = q[0] * U / S, b = -q[2] * U / S; return [(a + b) / 2 + FO[0], (b - a) / 2 + FO[1], q[1] * U + FO[2]]; };
const heavy = (p, n, i, m) => (m.pig ? m.pig[i] * 12 : 1), THICK = 0.030, plain = m => { for (const c of ['tan', 'uv', 'cut', 'face', 'from', 'fromN', 'map']) delete m[c]; return m; };
const noLocks = (part, pig) => !(part === PART.hair && pig > 0.1);   // (far off, the hair is its shell alone)
const fewLocks = (part, pig) => !(part === PART.hair && pig > 0.1 && pig < 0.29);   // (nearer, every third lock)
const place = (F, m) => { const o = F.moved(m, toStory); if (m.pig) o.pig = m.pig; return o; };
const lightIt = (F, m, others) => {
  F.light(m, { bvh: F.bvh([m, ...others]), reach: 0.17, rays: 60, ground: WOOL - 0.004, sun: F.D3_SUN, spread: 2.5, thick: THICK, bounce: 0.1, skin: 0.0012 });
  // only thin flesh lets the sun through: ears, the nose's wings, fingers. Cloth and hair do not, nor what has a bone in it
  for (let i = 0; i < F.count(m); i++) if (m.kind[4 * i] !== PART.skin) m.thick[i] = THICK;
  for (let i = 0; i < F.count(m); i++) m.ao[i] = 0.16 + 0.84 * m.ao[i];   // (under a hem it is shade, not ink)
  return m;
};
// the window's edge in plan: under 0 inside it
const inRim = q => Math.hypot(q[0], q[2]) * U - PL.body.rim('skin', Math.atan2(q[0], -q[2]) * 180 / Math.PI);   // (bearings: from north by east; mm)

export default {
  file: 'person', unit: 0.85, uses: [], sun: null,
  models: {
    'person.body': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0, 1, 3, 4],
      levels: [{ tris: 31000, px: 354 }, { tris: 10300, px: 151, keep: fewLocks }, { tris: 2200, px: 30, keep: noLocks }, { tris: 240, px: 10, keep: (part, pig) => noLocks(part, pig) && [PART.skin, PART.hair].includes(part) }],
      seen: ['two arms, two legs, a head turned a little aside, resting on a hand and a rolled jumper', 'five fingers apart with wool between them, nails, knuckles', 'five toes, the nails, the arch, two ankle bones a foot', 'lips, a lip line, nostrils, a jaw apart from the neck, a folded ear', 'locks of hair, a hairline that is no edge', 'curved lenses, the arms going under the hair'],
      async build(F) {
        const q = await parts({ head: 17000, legR: 9000, legL: 9000, armR: 17000, armL: 7000, hair: 0, jumper: 3600, glasses: 0, shirt0: 5000, shorts0: 4000 }), near = [q.shirt0, q.shorts0].map(m => place(F, m));
        const m = place(F, F.merge(['head', 'hair', 'glasses', 'armR', 'armL', 'legR', 'legL', 'jumper'].map(k => plain(q[k])))); lightIt(F, m, near); boned(F, m);
        return { mesh: m, weight: heavy };
      },
    },
    'person.trunk': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0],
      levels: [{ tris: 14000, px: 354 }, { tris: 3700, px: 151 }, { tris: 800, px: 30 }, { tris: 90, px: 10 }],
      seen: ['a shirt that has ridden up, its folds coming from the raised arm', 'the edge of the ribs, the navel, the hip points', 'cloth edges with a thickness and a shade under them', 'shorts with a band, a fly, pockets, open legs'],
      async build(F) {
        const q = await parts({ shirt: 17000, belly: 9000, shorts: 11000, head0: 5000, armR0: 3000, armL0: 3000, legR0: 3000, legL0: 3000, jumper: 1500 }), near = ['head0', 'armR0', 'armL0', 'legR0', 'legL0', 'jumper'].map(k => place(F, plain(q[k])));
        const m = place(F, F.merge(['shirt', 'belly', 'shorts'].map(k => plain(q[k])))); lightIt(F, m, near);
        // the finest level is thinned whole, then cut along the window's edge: the hole and the lid keep one edge between them
        const L = F.levels(m, [{ tris: 13600, px: 1 }, { tris: 3700, px: 1 }, { tris: 800, px: 1 }, { tris: 90, px: 1 }], { weight: heavy }), isSkin = i => L[0].kind[4 * i] === PART.skin;
        const [lid, open] = cut(L[0], (p, i) => (p[1] > -0.10 && isSkin(i) ? inRim(p) / U : 1)); for (const o of [lid, open]) F.onto(o, L[1]);
        const all = [m, ...near], far = F.tile(all.map(F.clone), { size: 512, box: FAR, ss: 2, shade: 0.7, ao: 0.7, back: [0.16, 0.035, 0.03] });
        return { mesh: [open, L[1], L[2], L[3]], meshes: { 'person.lid': lid }, maps: { 'person.far': { col: far.col } }, anchors: { 'person.far': { box: FAR } }, checks: [edge(F, open, lid)] };
      },
    },

    // ---- THE PLACE OF THE BLANKET'S BUILDER -------------------------------------------------------------------------------
    // src/models/picnic-things.mjs (worktree dive3-blanket) brings the real cloth, basket and things: the integrator
    // takes its entries in here instead of the two below (`...things.models`), and its wool picture. The anchor stays.
    'person.blanket': { mat: { family: 'dry' }, levels: [{ tris: 800, px: 10 }], closed: undefined, build: F => { const [l, w, t] = PL.geo.blanket.map(v => v * 1000), top = PL.body.blanketTop * 1000, m = F.sheet((u, v) => [(u - 0.5) * w, (0.5 - v) * l, top - t / 2], { nu: 18, nv: 20, thick: t, rimRows: 2 }); if (dot(F.at(m.nrm, 0), [0, 0, 1]) < 0) F.flipped(m); F.paint(m, () => ({ col: F.lin('#8a2f2a'), rough: 0.9, wet: 0 })); const o = place(F, m); return { mesh: o, anchors: { blanket: blanket() }, maps: { wool: { col: F.image(512, 512, (u, v) => { const k = 0.82 + 0.18 * Math.sin(u * 402.1) * Math.sin(v * 402.1); return [0.27 * k, 0.045 * k, 0.04 * k, 1]; }) } } }; } },
    'person.things': { mat: { family: 'dry' }, levels: [{ tris: 60, px: 10 }], closed: undefined, build: F => { const m = F.loft({ rows: [0, 0.01, 0.99, 1], sides: 9, at: (t, a) => { const r = t === 0 || t === 1 ? 0 : 90 + 20 * t; return [r * Math.cos(a), 200 * t, r * Math.sin(a)]; } }), o = F.moved(m, p => [630 + p[0], 615 - p[2], PL.body.blanketTop * 1000 + p[1]]); F.paint(o, () => ({ col: F.lin('#a5763c'), rough: 0.8, wet: 0 })); return { mesh: place(F, o) }; } },
  },
};
export const FAR = [-1.25, -1.25, 1.25, 1.25];

// the palm and the foot are full of bone (hand.mjs, bones): the light goes only through the fingers' edges, the ears and the nose
function boned(F, m) {
  const R = POSE.right.place, L = POSE.left.place; for (let i = 0; i < F.count(m); i++) { if (m.kind[4 * i] !== PART.skin) continue; const p = toBody(F.at(m.pos, i)); let b = 1; for (const h of [R, L]) { const d = [0, 1, 2].map(k => p[k] - h.at[k]), z = dot(d, h.Z) + 88; if (Math.hypot(...d) < 260) b = Math.min(b, smooth(-14, 26, z)); } const [x, y, z] = FR.L(p); if (Math.abs(x) > 66 && y > -36 && y < 42 && z > -34 && z < 16) b = 0; m.thick[i] = mix(m.thick[i], THICK, b); } return m;
}
// the hole's rim and the lid's are one line
function edge(F, a, b) {
  const near = m => F.rims(m).map(l => l.map(i => F.at(m.pos, i))).sort((p, q) => Math.min(...p.map(v => Math.abs(inRim(v)))) - Math.min(...q.map(v => Math.abs(inRim(v)))))[0], A = near(a), B = near(b); const worst = Math.max(...B.map(p => Math.min(...A.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])))));
  return { ok: worst < 1e-6 && A.length === B.length, say: `the window's edge: ${A.length} and ${B.length} points, at most ${(worst * U).toFixed(4)} mm apart` };
}
// the blanket's edge on the grass, metres [east, north] of the spot: 2.0 along the person (head to 315) by 1.6, corners
// rounded by .06 (the same line as models/standins.mjs)
export function blanket() {
  const c = Math.SQRT1_2, out = [], [a, b, r] = [1.0, 0.8, 0.06];
  for (const [x, y, t0] of [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]]) for (let k = 0; k <= 6; k++) { const t = (t0 + k / 6) * Math.PI / 2, u = x + r * Math.cos(t), v = y + r * Math.sin(t); out.push([-u * c - v * c, u * c - v * c].map(q => Math.round(q * 1e4) / 1e4)); }
  return { head: 315, size: [2.0, 1.6], outline: out };
}
