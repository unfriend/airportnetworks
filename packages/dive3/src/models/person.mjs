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
import { FO, J } from './person-body.mjs';
import { hemY } from './person-cloth.mjs';
import { PART, POSE, FR, sleeveCut } from './person-parts.mjs';
import { cut } from './person-make.mjs';
import { parts } from './person-work.mjs';
import { SIDES, HC } from './organs-base.mjs';

const U = 850, S = Math.SQRT1_2, WOOL = (PL.body.blanketTop * 1000 - FO[2]) / U;
export const toStory = p => { const x = p[0] - FO[0], y = p[1] - FO[1], z = p[2] - FO[2]; return [S * (x - y) / U, z / U, -S * (x + y) / U]; };
export const toBody = q => { const a = q[0] * U / S, b = -q[2] * U / S; return [(a + b) / 2 + FO[0], (b - a) / 2 + FO[1], q[1] * U + FO[2]]; };
const heavy = (p, n, i, m) => (m.pig ? m.pig[i] * 12 : 1), THICK = 0.030, plain = m => { for (const c of [...(m.uv && m.kind[0] === PART.hair ? [] : ['tan', 'uv']), 'cut', 'face', 'from', 'fromN', 'map']) delete m[c]; return m; };   // (only the hair has a uv: its strands run along it)
const noLocks = (part, pig) => !(part === PART.hair && pig > 0.1);   // (far off, the hair is its shell alone)
const fewLocks = (part, pig) => !(part === PART.hair && pig > 0.1 && pig < 0.29);   // (nearer, every third lock)
const LINING = 2, noLining = (part, pig) => pig < LINING;   // (from the second level on a cloth is its outer side alone: its open inner edges would eat up the few triangles the belly and the shorts are to have)
const place = (F, m) => { const o = F.moved(m, toStory); if (m.pig) o.pig = m.pig; return o; };
const ENDS = ['right', 'left'].map(k => sleeveCut(J(k, 'shoulder'), J(k, 'elbow'), k)), edgeOf = p => 0.32 * Math.max(smooth(30, 4, Math.abs(p[1] - hemY(p[0]) + 9)), ...ENDS.map((f, i) => (i ? p[0] > 250 : p[0] < -140) ? smooth(30, 4, Math.abs(9 - f(p))) : 0));
// the light that stands still. Skin is lit without the clothes (their edges would comb it into spikes); the narrow shade a hem
// throws came with the part, in ao (person-make.mjs, hemShade), and is multiplied in here
const lightIt = (F, m, others, even = 2) => {   // (even: how often it is evened out; a cloth's more, or one fold too narrow for its corners is a dark hole)
  const hem = m.ao.slice(), bvh = F.bvh([m, ...others]); m.ao.fill(1);
  F.light(m, { bvh, reach: 0.17, rays: 60, ground: WOOL - 0.004, sun: F.D3_SUN, spread: 2.5, thick: THICK, bounce: 0.1, skin: 0.0012, even });
  for (let i = 0; i < F.count(m); i++) {
    const k = m.kind[4 * i]; let a = 0.24 + 0.76 * m.ao[i];
    if (k === PART.skin) {
      const p = toBody(F.at(m.pos, i)), [x, y, z] = FR.L(p), eyes = F.bell(Math.hypot((Math.abs(x) - 31) / 1.35, y - 4) / 27) * F.smooth(52, 66, z); a = mix(a, Math.max(a, 0.62), eyes); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.52), eyes);   // (sockets under dark glasses are soft and warm, not two pits)
      const lip = F.bell(x / 13) * F.smooth(-33, -38, y) * F.smooth(-62, -54, y) * F.smooth(78, 88, z); a = mix(a, Math.max(a, 0.7), lip); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.5), lip);   // (the nose's shadow on the lip is soft)
      if (p[1] < -690) a = Math.max(a, 0.6);
      if (x > 34 && z < 74 && y < 14 && y > -110 && p[2] > -80) m.sun[i] *= 1 - 0.8 * F.smooth(34, 48, x) * F.smooth(74, 60, z) * F.smooth(1, 0, eyes) * F.smooth(80, 68, Math.abs(x));
      { const u = F.smooth(-66, -84, y) * F.smooth(-20, 6, z) * F.smooth(560, 590, p[1]); a = mix(a, Math.max(a, 0.70), u); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.26), u); }   // (under the chin: the chest's skin and the pale shirt light it from below; without that it is a grey band across the neck)   // (the shaded side of the neck: no crumbs of sun through the hair and the arm)
        // soles and toes: the bright grass lights them from below
      { const h = POSE.left.place, w = F.smooth(170, 120, Math.hypot(p[0] - h.at[0], p[1] - h.at[1], p[2] - h.at[2])); a = mix(a, Math.max(a, 0.56), w); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.34), w); }   // (the hand under the head: a palm in soft shade, not a dark lump)
      a = Math.max(a, 0.40);
    } else m.thick[i] = THICK * (1 - (k === PART.shirt && !m.kind[4 * i + 3] ? edgeOf(toBody(F.at(m.pos, i))) : 0));   // only thin flesh lets the sun through, and the shirt's two layers at its hems; other cloth and hair do not
    m.ao[i] = a * hem[i]; m.sun[i] *= 0.25 + 0.75 * hem[i];
  }
  return m;
};
// the levels of a mesh whose finest one is already made
const list = (e, m) => e.levels.map((l, i) => (i ? l : { ...l, mesh: m })), own = m => { delete m.keep; return m; };
// a level's vertex starts on the coarser one; where that has nothing near (a limb across a gap), it stays where it is
const grown = (F, L) => { for (const m of L) if (m.from) for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i); if (F.dist(p, F.at(m.from, i)) > 0.036) { F.put(m.from, i, p); F.put(m.fromN, i, F.at(m.nrm, i)); } } return L; };
// what of a cloth looks at the skin under it is lining too, whichever way it lies (the band's inner side by the hip)
const faceIn = (F, m, skin) => { const B = F.bvh([skin]); for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i), a = toBody(p), b = toBody(p.map((v, k) => v + 0.01 * n[k])), hip = m.kind[4 * i] === PART.shorts && a[1] > 60 && (b[0] - a[0]) * (a[0] - 30) + (b[2] - a[2]) * (a[2] + 12) < -0.3 * 8.5 * Math.hypot(a[0] - 30, a[2] + 12); if (hip || B.ray(p[0] + n[0] * 1e-3, p[1] + n[1] * 1e-3, p[2] + n[2] * 1e-3, n[0], n[1], n[2], 0.4, false) < 0.4) m.kind[4 * i + 3] = 255; if (m.kind[4 * i + 3]) m.pig[i] = LINING; } };

export default {
  file: 'person', unit: 0.85, uses: [], sun: null,
  models: {
    'person.body': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0, 1, 3, 4],
      levels: [{ tris: 36500, px: 354 }, { tris: 10300, px: 151, keep: fewLocks }, { tris: 2300, px: 30, keep: noLocks }, { tris: 720, px: 10, keep: (part, pig) => noLocks(part, pig) && part !== PART.nail && part !== PART.frame }],
      seen: ['two arms, two legs, a head turned a little aside, resting on a hand and a rolled jumper', 'five fingers apart with wool between them, nails, knuckles', 'five toes, the nails, the arch, two ankle bones a foot', 'lips, a lip line, nostrils, brows over the glasses, a jaw apart from the neck, two folded ears free of the hair', 'waved locks of hair, a parting, a hairline that is no edge', 'curved lenses, the arms going over the ears'],
      async build(F) {
        // (each part comes with the triangles it is worth, FINE in person-parts.mjs: the finest level is they, put together)
        const q = await parts({ head: 0, legR: 0, legL: 0, armR: 0, armL: 0, hair: 0, brows: 0, glasses: 2400, jumper: 0, belly0: 2500, shirt0: 4000, shorts0: 3000 });
        const skin = place(F, F.merge(['head', 'armR', 'armL', 'legR', 'legL'].map(k => plain(q[k])))), rest = place(F, F.merge(['hair', 'brows', 'glasses', 'jumper'].map(k => plain(q[k])))), P = k => place(F, plain(q[k]));
        lightIt(F, skin, [rest, P('belly0')]); lightIt(F, rest, [skin, P('shirt0')]); const m = boned(F, F.merge([skin, rest])); const L = grown(F, F.levels(m, list(this, m), { weight: heavy })); L[0] = going(F, L[0], ['belly0', 'shirt0', 'shorts0'].map(P)); return { mesh: L };
      },
    },
    'person.trunk': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0],
      levels: [{ tris: 16900, px: 354 }, { tris: 3700, px: 151, keep: noLining }, { tris: 800, px: 30, keep: noLining }, { tris: 520, px: 10, keep: noLining }],
      seen: ['a T-shirt that has ridden up, hung on the body: its folds are its own', 'the edge of the ribs, the navel, the hip points', 'cloth edges with a thickness and a shade under them', 'shorts with a band and its loops, a fly, pockets, open legs'],
      async build(F) {
        const q = await parts({ shirt: 0, belly: 0, patch: 0, closed: 0, shorts: 0, head0: 5000, armR0: 3000, armL0: 3000, legR0: 3000, legL0: 3000, jumper0: 1500, hair0: 0, glasses: 0 }), P = k => place(F, plain(q[k])), near = ['head0', 'armR0', 'armL0', 'legR0', 'legL0', 'jumper0'].map(P);
        // (the cloths are lit by what lies round them, the skin without them: see lightIt)
        const from = q.patch.from, fromN = q.patch.fromN; const cloth = place(F, F.merge([plain(q.shirt), plain(q.shorts)])), bare = place(F, F.merge(['belly', 'closed'].map(k => plain(q[k])))), lidT = F.tris(q.closed); lightIt(F, cloth, [bare, ...near], 5); lightIt(F, bare, near);
        faceIn(F, cloth, bare);
        // the coarser levels are of the whole closed belly; the finest is without the piece that draws apart, which has the light of its closed places
        const m = F.merge([cloth, bare]), L = grown(F, F.levels(m, list(this, m), { weight: heavy })), T = L[0].idx, n = T.length - 3 * lidT, open = own(F.picked(L[0], T.subarray(0, n)));
        const patch = place(F, plain(q.patch)), k0 = F.count(bare) - F.count(patch); { const O = place(F, F.mesh(from, q.patch.idx, { nrm: fromN })); patch.from = O.pos; patch.fromN = O.nrm; } for (const k of ['ao', 'sun', 'thick']) for (let i = 0; i < F.count(patch); i++) patch[k][i] = bare[k][k0 + i];
        const all = [m, ...near, P('hair0'), P('glasses')], far = F.tile(all.map(F.clone), { size: 512, box: FAR, ss: 2, shade: 0.7, ao: 0.7, back: [0.16, 0.035, 0.03] });
        calm(patch); const loose = skirted(F, patch);
        return { mesh: [going(F, open, near), L[1], L[2], L[3]], meshes: { 'person.patch': loose }, maps: { 'person.far': { col: far.col } }, anchors: { 'person.far': { box: FAR } }, checks: [edge(F, open, patch)] };
      },
    },
  },
};
export const FAR = [-1.25, -1.25, 1.25, 1.25];

// The finest level in the order it goes: over the opened belly the evening takes what is far (sets/body.js, BODY_OUT: the farther of its two
// distances is 46 view units), and what is all behind it is not drawn. The two must agree. The body moves over the focus by up to 65 mm meanwhile
const goes = mm => Math.min(-0.72, Math.log10(Math.max(mm - 65, 1) / (46 * 500)));
// And from Z -1.15 on, when one is as low as the belly itself, what no eye on the way can see: the legs behind the hips, the backs of things. Eyes as far to
// each side, and up, as a head goes; the last of these Z at which a corner is seen from any of them, and it stays till the next. Whole patches round each
const WAY = [-1.15, -1.22, -1.29, -1.36, -1.43], HEADS = [[0, 0, 0], [1, 0.2, 0], [-1, 0.2, 0], [0, 1.2, 0.3], [0, 0.3, -1], [0, 0.2, 1]];
const seenTo = (F, m, others) => {
  const bvh = F.bvh([m, ...others]), n = F.count(m), last = new Float32Array(n).fill(WAY[0]), done = new Uint8Array(n), T = m.idx;
  for (let k = WAY.length - 1; k >= 0; k--) {
    const u = 500 * 10 ** WAY[k] / U, d = PL.body.lift(WAY[k], true, []).map(v => v / U), eyes = HEADS.map(w => [w[0] * u - d[0], (1.9444 + w[1]) * u - d[1], (3.3333 + w[2]) * u - d[2]]), now = [];
    for (let i = 0; i < n; i++) { if (done[i]) continue; const p = F.at(m.pos, i), N = F.at(m.nrm, i), o = p.map((v, q) => v + N[q] * 0.0012); if (eyes.some(e => { const c = F.sub(e, o), l = Math.hypot(...c), r = c.map(v => v / l); return F.dot(r, N) > -0.1 && !bvh.hit(o, r, l); })) now.push(i); }
    for (const i of now) done[i] = 1; for (let ring = 0; ring < 2; ring++) { const add = []; for (let f = 0; f < T.length; f += 3) { const s = done[T[f]] + done[T[f + 1]] + done[T[f + 2]]; if (s && s < 3) add.push(T[f], T[f + 1], T[f + 2]); } for (const i of add) if (!done[i]) { done[i] = 1; now.push(i); } }
    for (const i of now) last[i] = k === WAY.length - 1 ? -3 : WAY[k + 1];
  }
  return last;
};
const going = (F, m, others) => { const last = seenTo(F, m, others); return F.clusters(own(m), (p, n, i) => Math.max(goes(Math.hypot(...p) * U), last[i])); };
// the light on the piece that opens, made even: its long thin wedges would show every ray that was missed as a star about its middle
function calm(m) {
  const n = SIDES, R = m.ao.length / n, G = 12; for (const k of ['ao', 'sun', 'thick']) for (let t = 0; t < 60; t++) { const a = m[k].slice(); for (let j = 1; j < G; j++) for (let i = 0; i < n; i++) { const g = (q, w) => a[q * n + (w + n) % n]; m[k][j * n + i] = (g(j, i - 1) + g(j, i + 1) + g(j, i - 2) + g(j, i + 2) + g(j - 1, i) + g(j + 1, i)) / 6; } for (let j = G; j < R; j++) { let v = 0; for (let i = 0; i < n; i++) v += a[(G - 1) * n + i] / n; for (let i = 0; i < n; i++) m[k][j * n + i] = v; } }
}
// its border has a narrow skirt that goes down under the skin round it: packed in two files' boxes the two edges are not the very same to the last bit. And it lies LIFT mm
// higher than that skin: were it the lower one, a look along the belly would go in under the other's edge, where nothing is, and dark pixels would blink along the line
const LIFT = 0.05;
function skirted(F, m) {
  const n = SIDES, c = F.count(m), T = [], take = (k, w) => { const a = new m[k].constructor(w * (c + n)); a.set(m[k]); for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) a[w * (c + i) + q] = m[k][w * i + q]; return a; }, out = { idx: null };
  for (const [k, w] of [['pos', 3], ['nrm', 3], ['from', 3], ['fromN', 3], ['col', 3], ['kind', 4], ['rough', 1], ['ao', 1], ['sun', 1], ['thick', 1]]) if (m[k]) out[k] = take(k, w);
  for (let i = 0; i < n; i++) { const p = F.at(m.pos, i), o = [p[0] - HC[0] / U, 0, p[2] - HC[1] / U], r = Math.hypot(...o) || 1, N = F.at(m.nrm, i), q = [0, 1, 2].map(k => p[k] + o[k] / r * 1.6 / U - N[k] * 0.9 / U); F.put(out.pos, c + i, q); F.put(out.from, c + i, q); F.put(out.pos, i, F.at(m.pos, i).map((v, k) => v + N[k] * LIFT / U)); F.put(out.from, i, F.at(m.from, i).map((v, k) => v + N[k] * LIFT / U)); const j = (i + 1) % n; T.push(i, c + i, c + j, i, c + j, j); }
  // (turned as the piece itself is)
  { const [a, b, e] = [T[0], T[1], T[2]].map(i => F.at(out.pos, i)), f = F.cross(F.sub(b, a), F.sub(e, a)), N = F.at(m.nrm, 0); if (F.dot(f, N) < 0) for (let i = 0; i < T.length; i += 3) { const t = T[i]; T[i] = T[i + 1]; T[i + 1] = t; } }
  out.idx = Uint32Array.from([...m.idx, ...T]); if (m.thickMax) out.thickMax = m.thickMax; return out;
}

// the palm and the foot are full of bone (hand.mjs, bones): the light goes only through the fingers' edges, the ears and the nose
function boned(F, m) {
  const R = POSE.right.place, L = POSE.left.place; for (let i = 0; i < F.count(m); i++) { if (m.kind[4 * i] !== PART.skin) continue; const p = toBody(F.at(m.pos, i)); let b = 1; if (p[1] > 640) { const [x, y, z] = FR.L(p); if (z > 92 && y < -22 && y > -36 && Math.abs(x) > 9) b = 0.5; } for (const [k, h] of [R, L].entries()) { const d = [0, 1, 2].map(k => p[k] - h.at[k]), z = dot(d, h.Z) + 88; if (Math.hypot(...d) < 260 && k === 0) b = Math.min(b, smooth(-14, 26, z)); } const [x, y, z] = FR.L(p); if (Math.abs(x) > 66 && y > -36 && y < 42 && z > -34 && z < 16) b = 0.25; m.thick[i] = mix(m.thick[i], THICK, b); } return m;
}
// the skin's edge at the opening's piece and that piece's own are one line, open and closed
function edge(F, a, b) {
  const n = SIDES, A = F.rims(a).map(l => l.map(i => F.at(a.pos, i))), far = (p, l) => Math.min(...l.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))); let worst = 0; for (const from of [b.pos, b.from]) for (let i = 0; i < n; i++) worst = Math.max(worst, Math.min(...A.filter(l => l.length === n).map(l => far(F.at(from, i), l))));
  return { ok: worst < 1e-5, say: `the edge of the piece that opens: ${n} points, at most ${(worst * U).toFixed(4)} mm apart` };
}
