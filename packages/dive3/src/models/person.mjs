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
import { hemY } from './person-cloth.mjs';
import { parts } from './person-work.mjs';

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
    const k = m.kind[4 * i]; let a = 0.18 + 0.82 * m.ao[i];
    if (k === PART.skin) {
      const p = toBody(F.at(m.pos, i)), [x, y, z] = FR.L(p), eyes = F.bell(Math.hypot((Math.abs(x) - 31) / 1.35, y - 4) / 27) * F.smooth(52, 66, z); a = mix(a, Math.max(a, 0.62), eyes); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.52), eyes);   // (sockets under dark glasses are soft and warm, not two pits)
      const lip = F.bell(x / 13) * F.smooth(-33, -38, y) * F.smooth(-62, -54, y) * F.smooth(78, 88, z); a = mix(a, Math.max(a, 0.7), lip); m.sun[i] = mix(m.sun[i], Math.max(m.sun[i], 0.5), lip);   // (the nose's shadow on the lip is soft)
      if (p[1] < -690) a = Math.max(a, 0.6);
      if (x > 34 && z < 74 && y < 14 && y > -110 && p[2] > -80) m.sun[i] *= 1 - 0.8 * F.smooth(34, 48, x) * F.smooth(74, 60, z) * F.smooth(1, 0, eyes) * F.smooth(80, 68, Math.abs(x)) ;   // (the shaded side of the neck: no crumbs of sun through the hair and the arm)
        // soles and toes: the bright grass lights them from below
      a = Math.max(a, 0.26);
    } else m.thick[i] = THICK;   // only thin flesh lets the sun through; cloth and hair do not
    m.ao[i] = a * hem[i]; m.sun[i] *= 0.25 + 0.75 * hem[i];
  }
  void only; return m;
};
// the window's edge in plan: under 0 inside it
const inRim = q => Math.hypot(q[0], q[2]) * U - PL.body.rim('skin', Math.atan2(q[0], -q[2]) * 180 / Math.PI);   // (bearings: from north by east; mm)

// the levels of a mesh whose finest one is already made
const list = (e, m) => e.levels.map((l, i) => (i ? l : { ...l, mesh: m })), own = m => { delete m.keep; return m; };
// a level's vertex starts on the coarser one; where that has nothing near (a limb across a gap), it stays where it is
const grown = (F, L) => { for (const m of L) if (m.from) for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i); if (F.dist(p, F.at(m.from, i)) > 0.036) { F.put(m.from, i, p); F.put(m.fromN, i, F.at(m.nrm, i)); } } return L; };
// what of a cloth looks at the skin under it is lining too, whichever way it lies (the band's inner side by the hip)
const faceIn = (F, m, skin) => { const B = F.bvh([skin]); for (let i = 0; i < F.count(m); i++) { const p = F.at(m.pos, i), n = F.at(m.nrm, i), a = toBody(p), b = toBody(p.map((v, k) => v + 0.01 * n[k])), hip = m.kind[4 * i] === PART.shorts && a[1] > 60 && (b[0] - a[0]) * (a[0] - 30) + (b[2] - a[2]) * (a[2] + 12) < -0.3 * 8.5 * Math.hypot(a[0] - 30, a[2] + 12); if (hip || B.ray(p[0] + n[0] * 1e-3, p[1] + n[1] * 1e-3, p[2] + n[2] * 1e-3, n[0], n[1], n[2], 0.4, false) < 0.4) m.kind[4 * i + 3] = 255; } };
// the faces in the order they lie behind each other as you look (from the seat, and from the page's camera over it): glass that writes
// its depth then shows its nearest layer alone. The last `rest` faces (the lid) keep their place
const nearFirst = (F, m, rest) => {
  const f = m.idx.length / 3 - rest, B = F.bvh([m]), K = new Float32Array(f), T = m.idx, U1 = [[0, 0.5, 0.866], [0, 0.9, 0.436]];
  for (let i = 0; i < f; i++) { const P = [0, 1, 2].map(k => F.at(m.pos, T[3 * i + k])); for (const w of [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]]) { const s = w[0] + w[1] + w[2], c = [0, 1, 2].map(k => (P[0][k] * w[0] + P[1][k] * w[1] + P[2][k] * w[2]) / s); for (const d of U1) { let t = 3e-4, n = 0; for (; n < 9; n++) { const h = B.ray(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t, d[0], d[1], d[2], 2, false); if (!(h < 2)) break; t += h + 3e-4; } K[i] += n; } } }
  for (let i = 0; i < f; i++) if ([0, 1, 2].every(k => m.kind[4 * T[3 * i + k] + 3])) K[i] += 100;   // (a cloth's lining after everything: whatever of the figure you see it with lies before it)
  const o = Array.from(K, (_, i) => i).sort((a, b) => K[a] - K[b] || a - b), out = new Uint32Array(T.length); o.forEach((q, i) => { for (let k = 0; k < 3; k++) out[3 * i + k] = T[3 * q + k]; }); out.set(T.subarray(3 * f), 3 * f); m.idx = out; return m;
};
// a cloth's inner faces would be seen through the glass and the opening as a second, blue garment: only the turn-in at the front hem
// stays, and what a sleeve's and a leg's opening shows. That is marked (aKind.w), so the set can let it go while the
// outer side is glass. Slivers across the neck's opening go too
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
        lightIt(F, skin, [rest, P('belly0')]); lightIt(F, rest, [skin, P('shirt0')]); const m = boned(F, F.merge([skin, rest])); return { mesh: grown(F, F.levels(m, list(this, m), { weight: heavy })) };
      },
    },
    'person.trunk': {
      mat: { family: 'wet', grain: true }, close: { px: 354, seat: 1.02, Z: 0.02 }, closed: undefined, outline: [0],
      levels: [{ tris: 12000, px: 354 }, { tris: 3700, px: 151 }, { tris: 800, px: 30 }, { tris: 330, px: 10 }],
      seen: ['a shirt that has ridden up, its folds coming from the raised arm', 'the edge of the ribs, the navel, the hip points', 'cloth edges with a thickness and a shade under them', 'shorts with a band, a fly, pockets, open legs'],
      async build(F) {
        const q = await parts({ shirt: 0, belly: 0, lid: 0, shorts: 0, head0: 5000, armR0: 3000, armL0: 3000, legR0: 3000, legL0: 3000, jumper0: 1500, hair0: 0, glasses: 0 }), P = k => place(F, plain(q[k])), near = ['head0', 'armR0', 'armL0', 'legR0', 'legL0', 'jumper0'].map(P);
        // (the cloths are lit by what lies round them, the skin without them: see lightIt)
        const cloth = place(F, F.merge([unlined(F, outside(F, plain(q.shirt)), c => (c[2] > 25 && c[1] < hemY(c[0]) + 9) || c[1] > 590 || c[0] < -190 || c[0] > 230), unlined(F, outside(F, plain(q.shorts)), c => c[1] < -90 || (c[2] > 25 && c[1] > 98))])), bare = place(F, F.merge(['belly', 'lid'].map(k => plain(q[k])))), lidT = F.tris(q.lid); lightIt(F, cloth, [bare, ...near]); lightIt(F, bare, near);
        faceIn(F, cloth, bare);
        // the finest level is cut from the whole along the window's edge: the hole and the lid keep one edge between them
        const m = nearFirst(F, F.merge([cloth, bare]), lidT), L = grown(F, F.levels(m, list(this, m), { weight: heavy })), T = L[0].idx, n = T.length - 3 * lidT, open = own(F.picked(L[0], T.subarray(0, n))), lid = own(F.picked(L[0], T.subarray(n)));
        open.patched = true;   // (packed in this very order, not sorted by when it leaves the view: the glass needs it)
        const all = [m, ...near, P('hair0'), P('glasses')], far = F.tile(all.map(F.clone), { size: 512, box: FAR, ss: 2, shade: 0.7, ao: 0.7, back: [0.16, 0.035, 0.03] });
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
  const R = POSE.right.place, L = POSE.left.place; for (let i = 0; i < F.count(m); i++) { if (m.kind[4 * i] !== PART.skin) continue; const p = toBody(F.at(m.pos, i)); let b = 1; if (p[1] > 640) { const [x, y, z] = FR.L(p); if (z > 92 && y < -22 && y > -36 && Math.abs(x) > 9) b = 0.5; } for (const [k, h] of [R, L].entries()) { const d = [0, 1, 2].map(k => p[k] - h.at[k]), z = dot(d, h.Z) + 88; if (Math.hypot(...d) < 260 && k === 0) b = Math.min(b, smooth(-14, 26, z)); } const [x, y, z] = FR.L(p); if (Math.abs(x) > 66 && y > -36 && y < 42 && z > -34 && z < 16) b = 0; m.thick[i] = mix(m.thick[i], THICK, b); } return m;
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
