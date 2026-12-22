// data/person.bin: the person on the blanket (S4; docs/history/all-the-way-in-3/03-body.md): a made-up adult asleep on the
// back in the sun, one arm behind the head. Everything is worked in millimetres of the body's frame P and turned here to the
// story's axes about the focus, one unit = 0.85 m (ZF('size_person') / 2, sets/body.js).
//   person.body   the head, the hair, the glasses, the arms, the legs, the jumper under the head
//   person.trunk  the shirt, the bare belly, the shorts. Its finest level is without the piece of skin where the opening will be
//   person.patch  that piece: its `from` is the closed belly, its own place the skin drawn apart to the opening's edge (organs-base.mjs)
//   person.far    the figure from above, 512; box: the anchor person.far
// The blanket under the figure and what stands on it are the picnic's (picnic-things.mjs, data/blanket.bin), pressed by this one: build
// that file again after this.
// The parts: person-head, -body, -pose, -parts, -cloth; the workshop: person-make; the threads: person-work.
import { dot, mix, smooth } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { FO } from './person-body.mjs';
import { PART, POSE, FR } from './person-parts.mjs';
import { cut } from './person-make.mjs';
import { hemY } from './person-cloth.mjs';
import { parts } from './person-work.mjs';
import { SIDES } from './organs-base.mjs';

const U = 850, S = Math.SQRT1_2, WOOL = (PL.body.blanketTop * 1000 - FO[2]) / U;
export const toStory = p => { const x = p[0] - FO[0], y = p[1] - FO[1], z = p[2] - FO[2]; return [S * (x - y) / U, z / U, -S * (x + y) / U]; };
export const toBody = q => { const a = q[0] * U / S, b = -q[2] * U / S; return [(a + b) / 2 + FO[0], (b - a) / 2 + FO[1], q[1] * U + FO[2]]; };
const heavy = (p, n, i, m) => (m.pig ? m.pig[i] * 12 : 1), THICK = 0.030, plain = m => { for (const c of ['tan', 'uv', 'cut', 'face', 'from', 'fromN', 'map']) delete m[c]; return m; };
const noLocks = (part, pig) => !(part === PART.hair && pig > 0.1);   // (far off, the hair is its shell alone)
const fewLocks = (part, pig) => !(part === PART.hair && pig > 0.1 && pig < 0.29);   // (nearer, every third lock)
const place = (F, m) => { const o = F.moved(m, toStory); if (m.pig) o.pig = m.pig; return o; };
// the light that stands still. Skin is lit without the clothes (their edges would comb it into spikes); the narrow shade a hem
// throws came with the part, in ao (person-make.mjs, hemShade), and is multiplied in here
const lightIt = (F, m, others, only) => {
  const hem = m.ao.slice(), bvh = F.bvh([m, ...others]); m.ao.fill(1);
  F.light(m, { bvh, reach: 0.17, rays: 60, ground: WOOL - 0.004, sun: F.D3_SUN, spread: 2.5, thick: THICK, bounce: 0.1, skin: 0.0012, even: 2 });
  for (let i = 0; i < F.count(m); i++) {
    const k = m.kind[4 * i]; let a = 0.24 + 0.76 * m.ao[i];
    if (k === PART.skin) {
      const p = toBody(F.at(m.pos, i)), [x, y, z] = FR.L(p), eyes = F.bell(Math.hypot((Math.abs(x) - 31) / 1.35, y - 4) / 27) * F.smooth(52, 66, z); a = mix(a, Math.max(a, 0.62), eyes); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.52), eyes);   // (sockets under dark glasses are soft and warm, not two pits)
      const lip = F.bell(x / 13) * F.smooth(-33, -38, y) * F.smooth(-62, -54, y) * F.smooth(78, 88, z); a = mix(a, Math.max(a, 0.7), lip); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.5), lip);   // (the nose's shadow on the lip is soft)
      if (p[1] < -690) a = Math.max(a, 0.6);
      if (x > 34 && z < 74 && y < 14 && y > -110 && p[2] > -80) m.sun[i] *= 1 - 0.8 * F.smooth(34, 48, x) * F.smooth(74, 60, z) * F.smooth(1, 0, eyes) * F.smooth(80, 68, Math.abs(x)) ;   // (the shaded side of the neck: no crumbs of sun through the hair and the arm)
        // soles and toes: the bright grass lights them from below
      { const h = POSE.left.place, w = F.smooth(170, 120, Math.hypot(p[0] - h.at[0], p[1] - h.at[1], p[2] - h.at[2])); a = mix(a, Math.max(a, 0.56), w); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.34), w); }   // (the hand under the head: a palm in soft shade, not a dark lump)
      a = Math.max(a, 0.40);
    } else m.thick[i] = THICK;   // only thin flesh lets the sun through; cloth and hair do not
    m.ao[i] = a * hem[i]; m.sun[i] *= 0.25 + 0.75 * hem[i];
  }
  void only; return m;
};
// the levels of a mesh whose finest one is already made
const list = (e, m) => e.levels.map((l, i) => (i ? l : { ...l, mesh: m })), own = m => { delete m.keep; return m; };
// a level's vertex starts on the coarser one; where that has nothing near (a limb across a gap), it stays where it is
const grown = (F, L) => { for (const m of L) if (m.from) for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i); if (F.dist(p, F.at(m.from, i)) > 0.036) { F.put(m.from, i, p); F.put(m.fromN, i, F.at(m.nrm, i)); } } return L; };
// what of a cloth looks at the skin under it is lining too, whichever way it lies (the band's inner side by the hip)
const faceIn = (F, m, skin) => { const B = F.bvh([skin]); for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i), a = toBody(p), b = toBody(p.map((v, k) => v + 0.01 * n[k])), hip = m.kind[4 * i] === PART.shorts && a[1] > 60 && (b[0] - a[0]) * (a[0] - 30) + (b[2] - a[2]) * (a[2] + 12) < -0.3 * 8.5 * Math.hypot(a[0] - 30, a[2] + 12); if (hip || B.ray(p[0] + n[0] * 1e-3, p[1] + n[1] * 1e-3, p[2] + n[2] * 1e-3, n[0], n[1], n[2], 0.4, false) < 0.4) m.kind[4 * i + 3] = 255; } };
// of a cloth's inner faces only what one can look at stays: the turn-in at the front hem, and what a sleeve's and a leg's opening
// shows. That is marked (aKind.w). Slivers across the neck's opening go too
const unlined = (F, m, keep) => { const f = m.idx.length / 3, out = [], seen = new Set(); for (let i = 0; i < f; i++) { const v = [0, 1, 2].map(k => m.idx[3 * i + k]), P = v.map(j => F.at(m.pos, j)), c = [0, 1, 2].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3), n = v.reduce((s, j) => s + m.nrm[3 * j] * (c[0] - 30) + m.nrm[3 * j + 2] * (c[2] + 12), 0); if (c[1] > 595 && Math.max(F.dist(P[0], P[1]), F.dist(P[1], P[2]), F.dist(P[0], P[2])) > 90) continue; if (i < m.outer || n > 0) for (const j of v) seen.add(j); if (i < m.outer || n > 0 || keep(c)) out.push(...v); } m.idx = Uint32Array.from(out); for (let j = 0; j < F.count(m); j++) m.kind[4 * j + 3] = seen.has(j) ? 0 : 255; return m; };
// a cloth's outer faces before its inner ones (hems, linings)
const outside = (F, m) => { const f = m.idx.length / 3, B = F.bvh([m]), a = [], b = []; for (let i = 0; i < f; i++) { const v = [0, 1, 2].map(k => m.idx[3 * i + k]), c = [0, 1, 2].map(k => v.reduce((s, j) => s + m.pos[3 * j + k], 0) / 3), n = F.norm([0, 1, 2].map(k => v.reduce((s, j) => s + m.nrm[3 * j + k], 0))); (B.ray(c[0] + n[0] * 0.3, c[1] + n[1] * 0.3, c[2] + n[2] * 0.3, n[0], n[1], n[2], 14, false) < 14 ? b : a).push(...v); } m.outer = a.length / 3; m.idx = Uint32Array.from([...a, ...b]); return m; };

export default {
  file: 'person', unit: 0.85, uses: [], sun: null,
  models: {
    'person.body': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0, 1, 3, 4],
      levels: [{ tris: 33000, px: 354 }, { tris: 10300, px: 151, keep: fewLocks }, { tris: 2300, px: 30, keep: noLocks }, { tris: 720, px: 10, keep: (part, pig) => noLocks(part, pig) && part !== PART.nail && part !== PART.frame }],
      seen: ['two arms, two legs, a head turned a little aside, resting on a hand and a rolled jumper', 'five fingers apart with wool between them, nails, knuckles', 'five toes, the nails, the arch, two ankle bones a foot', 'lips, a lip line, nostrils, brows over the glasses, a jaw apart from the neck, two folded ears free of the hair', 'waved locks of hair, a parting, a hairline that is no edge', 'curved lenses, the arms going over the ears'],
      async build(F) {
        // (each part comes with the triangles it is worth, FINE in person-parts.mjs: the finest level is they, put together)
        const q = await parts({ head: 0, legR: 0, legL: 0, armR: 0, armL: 0, hair: 0, brows: 0, glasses: 0, jumper: 0, belly0: 2500, shirt0: 4000, shorts0: 3000 });
        const skin = place(F, F.merge(['head', 'armR', 'armL', 'legR', 'legL'].map(k => plain(q[k])))), rest = place(F, F.merge(['hair', 'brows', 'glasses', 'jumper'].map(k => plain(q[k])))), P = k => place(F, plain(q[k]));
        lightIt(F, skin, [rest, P('belly0')]); lightIt(F, rest, [skin, P('shirt0')]); const m = boned(F, F.merge([skin, rest])); const L = grown(F, F.levels(m, list(this, m), { weight: heavy })); L[0] = going(F, L[0]); return { mesh: L };
      },
    },
    'person.trunk': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0],
      levels: [{ tris: 16000, px: 354 }, { tris: 3700, px: 151 }, { tris: 800, px: 30 }, { tris: 520, px: 10 }],
      seen: ['a shirt that has ridden up, its folds coming from the raised arm', 'the edge of the ribs, the navel, the hip points', 'cloth edges with a thickness and a shade under them', 'shorts with a band, a fly, pockets, open legs'],
      async build(F) {
        const q = await parts({ shirt: 0, belly: 0, patch: 0, closed: 0, shorts: 0, head0: 5000, armR0: 3000, armL0: 3000, legR0: 3000, legL0: 3000, jumper0: 1500, hair0: 0, glasses: 0 }), P = k => place(F, plain(q[k])), near = ['head0', 'armR0', 'armL0', 'legR0', 'legL0', 'jumper0'].map(P);
        // (the cloths are lit by what lies round them, the skin without them: see lightIt)
        const from = q.patch.from, fromN = q.patch.fromN; const cloth = place(F, F.merge([unlined(F, outside(F, plain(q.shirt)), c => (c[2] > 0 && c[1] < hemY(c[0]) + 36) || c[1] > 590 || c[0] < -190 || c[0] > 230), unlined(F, outside(F, plain(q.shorts)), c => c[1] < -90 || (c[2] > 0 && c[1] > 84))])), bare = place(F, F.merge(['belly', 'closed'].map(k => plain(q[k])))), lidT = F.tris(q.closed); lightIt(F, cloth, [bare, ...near]); lightIt(F, bare, near);
        faceIn(F, cloth, bare);
        // the coarser levels are of the whole closed belly; the finest is without the piece that draws apart, which has the light of its closed places
        const m = F.merge([cloth, bare]), L = grown(F, F.levels(m, list(this, m), { weight: heavy })), T = L[0].idx, n = T.length - 3 * lidT, open = own(F.picked(L[0], T.subarray(0, n)));
        { const l = L[3]; L[3] = own(F.picked(l, l.idx.filter((v, j) => l.idx.subarray(j - j % 3, j - j % 3 + 3).every(w => !l.kind[4 * w + 3])))); }   // (from far off the linings go: there they come through the folds)
        const patch = place(F, plain(q.patch)), k0 = F.count(bare) - F.count(patch); { const O = place(F, F.mesh(from, q.patch.idx, { nrm: fromN })); patch.from = O.pos; patch.fromN = O.nrm; } for (const k of ['ao', 'sun', 'thick']) for (let i = 0; i < F.count(patch); i++) patch[k][i] = bare[k][k0 + i];
        const all = [m, ...near, P('hair0'), P('glasses')], far = F.tile(all.map(F.clone), { size: 512, box: FAR, ss: 2, shade: 0.7, ao: 0.7, back: [0.16, 0.035, 0.03] });
        calm(patch); const loose = skirted(F, patch);
        return { mesh: [going(F, open), L[1], L[2], L[3]], meshes: { 'person.patch': loose }, maps: { 'person.far': { col: far.col } }, anchors: { 'person.far': { box: FAR } }, checks: [edge(F, open, patch)] };
      },
    },
  },
};
export const FAR = [-1.25, -1.25, 1.25, 1.25];

// The finest level in the order it goes: over the opened belly the air closes in (sets/body.js, BODY_FAR: the farther of its two
// distances here in mm of the body), and what is all behind it is not drawn. The two tables must agree
const AWAY = [[-1.0, 24 * 50], [-1.25, 14.5 * 28.12], [-1.5, 11 * 15.81], [-3, 11 * 0.5]];
const goes = mm => { if (mm >= AWAY[0][1]) return -0.98; for (let i = 0; i + 1 < AWAY.length; i++) { const [a, x] = AWAY[i], [b, y] = AWAY[i + 1]; if (mm >= y) { let lo = b, hi = a; for (let j = 0; j < 30; j++) { const z = (lo + hi) / 2, t = (a - z) / (a - b), e = i === 2 ? 11 * 500 * 10 ** z : x * (y / x) ** (t * t * (3 - 2 * t)); if (e > mm) hi = z; else lo = z; } return lo - 0.01; } } return -3; };
const going = (F, m) => F.clusters(own(m), p => goes(Math.hypot(...p) * U));
// the light on the piece that opens, made even: its long thin wedges would show every ray that was missed as a star about its middle
function calm(m) {
  const n = SIDES, R = m.ao.length / n, G = 12; for (const k of ['ao', 'sun', 'thick']) for (let t = 0; t < 60; t++) { const a = m[k].slice(); for (let j = 1; j < G; j++) for (let i = 0; i < n; i++) { const g = (q, w) => a[q * n + (w + n) % n]; m[k][j * n + i] = (g(j, i - 1) + g(j, i + 1) + g(j, i - 2) + g(j, i + 2) + g(j - 1, i) + g(j + 1, i)) / 6; } for (let j = G; j < R; j++) { let v = 0; for (let i = 0; i < n; i++) v += a[(G - 1) * n + i] / n; for (let i = 0; i < n; i++) m[k][j * n + i] = v; } }
}
// its border has a narrow skirt that goes down under the skin round it: packed in two files' boxes the two edges are not the very same to the last bit
function skirted(F, m) {
  const n = SIDES, c = F.count(m), T = [], take = (k, w) => { const a = new m[k].constructor(w * (c + n)); a.set(m[k]); for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) a[w * (c + i) + q] = m[k][w * i + q]; return a; }, out = { idx: null };
  for (const [k, w] of [['pos', 3], ['nrm', 3], ['from', 3], ['fromN', 3], ['col', 3], ['kind', 4], ['rough', 1], ['ao', 1], ['sun', 1], ['thick', 1]]) if (m[k]) out[k] = take(k, w);
  for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), r = Math.hypot(p[0], p[2]) || 1, N = F.at(m.nrm, i), q = [0, 1, 2].map(k => p[k] + (k === 1 ? 0 : p[k] / r * 1.6 / U) - N[k] * 0.9 / U); F.put(out.pos, c + i, q); F.put(out.from, c + i, q); const j = (i + 1) % n; T.push(i, c + i, c + j, i, c + j, j); }
  // (turned as the piece itself is)
  { const [a, b, e] = [T[0], T[1], T[2]].map(i => F.at(out.pos, i)), f = F.cross(F.sub(b, a), F.sub(e, a)), N = F.at(m.nrm, 0); if (F.dot(f, N) < 0) for (let i = 0; i < T.length; i += 3) { const t = T[i]; T[i] = T[i + 1]; T[i + 1] = t; } }
  out.idx = Uint32Array.from([...m.idx, ...T]); if (m.thickMax) out.thickMax = m.thickMax; return out;
}

// the palm and the foot are full of bone (hand.mjs, bones): the light goes only through the fingers' edges, the ears and the nose
function boned(F, m) {
  const R = POSE.right.place, L = POSE.left.place; for (let i = 0; i < F.count(m); i++) { if (m.kind[4 * i] !== PART.skin) continue; const p = toBody(F.at(m.pos, i)); let b = 1; if (p[1] > 640) { const [x, y, z] = FR.L(p); if (z > 92 && y < -22 && y > -36 && Math.abs(x) > 9) b = 0.5; } for (const [k, h] of [R, L].entries()) { const d = [0, 1, 2].map(k => p[k] - h.at[k]), z = dot(d, h.Z) + 88; if (Math.hypot(...d) < 260 && k === 0) b = Math.min(b, smooth(-14, 26, z)); } const [x, y, z] = FR.L(p); if (Math.abs(x) > 66 && y > -36 && y < 42 && z > -34 && z < 16) b = 0.55; m.thick[i] = mix(m.thick[i], THICK, b); } return m;
}
// the skin's edge at the opening's piece and that piece's own are one line, open and closed
function edge(F, a, b) {
  const n = SIDES, A = F.rims(a).map(l => l.map(i => F.at(a.pos, i))), far = (p, l) => Math.min(...l.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))); let worst = 0; for (const from of [b.pos, b.from]) for (let i = 0; i < n; i++) worst = Math.max(worst, Math.min(...A.filter(l => l.length === n).map(l => far(F.at(from, i), l))));
  return { ok: worst < 1e-5, say: `the edge of the piece that opens: ${n} points, at most ${(worst * U).toFixed(4)} mm apart` };
}
