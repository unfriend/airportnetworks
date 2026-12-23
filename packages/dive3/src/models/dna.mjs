// The DNA of "All the way in 3": the bead, the chain it is strung on, the reader and the double helix (docs/history/
// all-the-way-in-3/04-cell.md, 5 and 6; notes/S9.md). A model unit is a nanometre, measured from the story's focus (the first
// copied letter of the albumin gene): x right, y up, z towards you; s counts letters along the gene from there. The parts:
// dna-way (the letters and the way), dna-carve (the double helix), dna-bead, dna-cloud (the chain), dna-cards (clumps as
// pictures), dna-reader, dna-turns (the helix in pieces). Real shapes: the bead from PDB 1KX5, the reader from 5FLM, the helix's measures from 1BNA; the
// archive's files are CC0, what is taken from them stands, reduced, in dna-shapes.mjs (node dna.mjs --pdb <folder>).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEQ, letter, PAIR, RISE, TURN, W, D, RIGHT, LEFT, home, thread, phase, SEND, FIRST, WAY, RAT } from './dna-way.mjs';
import { ribbon, inner, rowsOf, straight, OUT, SIDE } from './dna-carve.mjs';
import { ON, S0, wound, core, tails, coil, cordOf, openly, grown, strayed, shaded, hull, lay, net, netFrom, skin, NETS, HUB, AX } from './dna-bead.mjs';
import { chain, over, clumps, bez, joinUp, proofs as cloudProofs } from './dna-cloud.mjs';
import { sheet } from './dna-cards.mjs';
import { reader } from './dna-reader.mjs';
import { turns, stand, wayNumbers } from './dna-turns.mjs';
import { TAU, D2R, add, sub, mul, mad, dot, cross, len, dist, norm, mix, mix3, clamp, smooth, lin, rng, quatRot, quatInv } from '../../../../tools/forms/math.mjs';

const BEADS = 4, PIC = [512, 256];   // four makes of bead; a make's picture (every second one lies upside down in it, so that like meets like at their borders)
const gene = s => { const f = thread(s); return { ...f, w: phase(s) }; };
// ---- the bead: near you the body itself; the nets; the pictures ----------------------------------------------------------------
function beads(F) {
  const hero = shaded(F, F.merge([core(F, 2300), ...tails(F, 5, 0.9), ...coil(F, 1, 6, 2)])), on = lay(F, hull(F)), N = NETS.map(([c, r], i) => net(F, on, c, r, [1, 1.01, 1.05, 1.1][i])); for (let i = 0; i < 3; i++) netFrom(N[i], N[i + 1]);
  grown(hero); return { mesh: [hero, ...N] };
}
function skins(F) {
  const w = PIC[0], h = PIC[1], nrm = new Uint8Array(4 * w * h * BEADS), col = new Float32Array(3 * w * h * BEADS);
  const body = core(F, 3600), cord = cordOf(F, 1.5, 8);
  for (let k = 0; k < BEADS; k++) { const s = skin(F, shaded(F, F.merge([strayed(F, body, k), ...cord]), 2.6, 32), w, h, k % 2 === 1); nrm.set(s.nrm.data, 4 * w * h * k); col.set(s.col, 3 * w * h * k); }
  return { maps: { 'dna.skin': { col: F.image(w, h * BEADS, (u, v, x, y) => { const o = 3 * (y * w + x); return [col[o], col[o + 1], col[o + 2]]; }), nrm: { w, h: h * BEADS, data: nrm }, q: 0.88 } } };
}
// ---- the thread's own picture, for a cord that faces you: across, once round it from the middle of the wide groove; down, four
// letters. r the skin's lean round the cord, g along it, b how far out and how open it lies: strands light, what lies between them deeper
function cordPicture(F) {
  const at = straight(0), m = F.merge([ribbon(F, at, 0, rowsOf(-8, 12, 4), 14), ribbon(F, at, 1, rowsOf(-8, 12, 4), 14), inner(F, at, rowsOf(-8, 12, 1), 24)]); F.light(m, { reach: 1.2, rays: 96, thick: 1 });
  const B = F.bvh([m]), L = B.last, w = 128, h = 64, data = new Uint8Array(4 * w * h), S = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0; for (let q = 0; q < S * S; q++) {
      const s = (y + (Math.floor(q / S) + 0.5) / S) / h * 4, a = (x + (q % S + 0.5) / S) / w * TAU + W * s, e = [Math.cos(a), Math.sin(a), 0], t = B.ray(e[0] * 1.6, e[1] * 1.6, s * RISE, -e[0], -e[1], 0, 1.6, false);
      if (!(t < 1.6)) { b += 0.1; continue; } const V = [0, 1, 2].map(k => m.idx[3 * L.f + k]), w3 = [1 - L.u - L.v, L.u, L.v], N = norm([0, 1, 2].map(k => V.reduce((z, c, j) => z + m.nrm[3 * c + k] * w3[j], 0))), ao = V.reduce((z, c, j) => z + m.ao[c] * w3[j], 0), strand = m.kind[4 * V[0]] === 0;
      r += dot(N, [-e[1], e[0], 0]); g += N[2]; b += strand ? 0.55 + 0.45 * ao : 0.5 * ao; }
    const k = 4 * (y * w + x), n = S * S; data[k] = Math.round(127.5 + 127.5 * clamp(r / n, -1, 1)); data[k + 1] = Math.round(127.5 + 127.5 * clamp(g / n, -1, 1)); data[k + 2] = Math.round(255 * clamp(b / n)); data[k + 3] = 255;
  } return { nrm: { w, h, data }, q: 0.95 };
}
// ---- the links as numbers for the set, 17 a piece: four points of a bent line, a direction to count the turn from, how far
// round from it the wide groove looks at the start (radians) and how much it turns in all; and what it is: 0 a link from disc to disc, 1 the bare stretch, 2 the gene's own way
// round to the reader, 4 on from there, 5 from the last bead to the left spool, 3 a disc's own end while the disc is a net
const HOLD = 9;
// how a link leaves its two discs: straight on for how long at each end, so that its tightest bend is as wide as may be (round a disc the
// thread bends at 4.2 nm) and it runs through no disc. p, t: an end's place and its way out; o the discs near it
const bendOf = P => { let m = 1e9; for (let j = 0; j <= 20; j++) { const t = j / 20, u = 1 - t, d = [0, 1, 2].map(k => 3 * (u * u * (P[1][k] - P[0][k]) + 2 * u * t * (P[2][k] - P[1][k]) + t * t * (P[3][k] - P[2][k]))), e = [0, 1, 2].map(k => 6 * (u * (P[2][k] - 2 * P[1][k] + P[0][k]) + t * (P[3][k] - 2 * P[2][k] + P[1][k]))); m = Math.min(m, len(d) ** 3 / Math.max(1e-9, len(cross(d, e)))); } return m; };
function eased(p0, t0, p3, t3, o) {
  // (its first way out may lean from the disc's rim by up to 35 degrees, towards the other end or straight off the rim: hidden in the groove, where a hairpin in the open is not)
  const l = dist(p0, p3), H = [3, 5, 7, 9, 12, 15, 19, 24, 30, 0.36 * l], near = o.filter(q => dist(q, p0) < 34 || dist(q, p3) < 34); let best = null;
  const lean = (p, t, to) => { const h = o.reduce((a, q) => (!a || dist(q, p) < dist(a, p) ? q : a), null), off = h && dist(h, p) < 7 ? norm(sub(p, h)) : to; return [[t, 0], ...[0.35, 0.7].flatMap(k => [[norm(mad(t, to, k)), k], [norm(mad(t, off, k)), k], [norm(mad(mad(t, to, 0.6 * k), off, 0.6 * k)), k]])]; };
  const A = lean(p0, t0, norm(sub(p3, p0))), B = lean(p3, t3, norm(sub(p0, p3))); for (const both of [false, true]) if (!best || best.c - 0.1 * l > 1.2) for (const [u0, k0] of A) for (const [u3, k3] of B) if (both === k0 + k3 > 0) for (const a of H) for (const b of H) {
    const P = [p0, mad(p0, u0, a), mad(p3, u3, b), p3], m = bendOf(P), c0 = 5 * Math.max(0, 4.6 - m) + 1.2 * (k0 + k3); if (best && c0 + 0.1 * l >= best.c) continue; let L = 0, hit = 0, q = p0; for (let i = 1; i <= 16; i++) { const p = bez(P, i / 16); L += dist(p, q); q = p; if (i > 1 && i < 15) for (const c of near) hit += Math.max(0, 5.6 - dist(p, c)); }
    const c = c0 + 0.1 * L + 0.9 * hit; if (!best || c < best.c) best = { c, P };
  } return best.P;
}
function links(T = chain(), whole = true, only = null) {
  const out = [], put = (P, N, w0, turn, kind) => { const r = v => +v.toFixed(2); out.push(...P.flat().map(r), ...N.map(v => +v.toFixed(3)), +(((w0 % TAU) + TAU) % TAU).toFixed(3), +turn.toFixed(3), kind); }, IN = wound(HOLD), GO = wound(ON - HOLD), wide = f => add(mul(f.N, Math.cos(f.w)), mul(f.B, Math.sin(f.w))), VI = wide(IN), VO = wide(GO);
  const hubs = T.S.map(s => add(s.at, quatRot(s.q, mul(HUB, s.k))));
  // carried along the line without turning: how far round the wide groove has to come to meet the next bead's
  for (const l of only ? [only] : T.L) {
    // (it runs on for some letters round each disc: a disc as a net ends just inside where its thread comes on)
    const on = (i, f, way) => { const s = T.S[i], q = add(s.at, quatRot(s.q, mul(f.p, s.k))); return [q, mul(quatRot(s.q, f.T), -way)]; };
    const to = (p, q) => norm(sub(q, p)), A = l.a >= 0 ? on(l.a, GO, -1) : [l.P[0], to(l.P[0], l.P[1])], Z = l.b >= 0 ? on(l.b, IN, 1) : [l.P[3], to(l.P[3], l.P[2])], n = 24, P = eased(...A, ...Z, hubs), pt = i => bez(P, i / n), t = i => norm(sub(bez(P, Math.min(1, i / n + 0.01)), bez(P, Math.max(0, i / n - 0.01)))); let N = norm(mad([0.3, 1, 0.2], t(0), -dot([0.3, 1, 0.2], t(0)))), L = 0; const N0 = N; for (let i = 1; i <= n; i++) { N = norm(mad(N, t(i), -dot(N, t(i)))); L += dist(pt(i), pt(i - 1)); }
    const a = l.a >= 0 ? quatRot(T.S[l.a].q, VO) : l.a === -2 ? [0, 1, 0] : wide(gene(SEND)), b = l.b >= 0 ? quatRot(T.S[l.b].q, VI) : l.b === -2 ? [0, 1, 0] : wide(gene(FIRST)), ang = (v, F_, T_) => Math.atan2(dot(v, cross(T_, F_)), dot(v, F_)), w0 = ang(a, N0, t(0)), w1 = ang(b, N, t(n)), pure = L / RISE * W; let turn = w1 - w0; turn += TAU * Math.round((pure - turn) / TAU); put(P, N0, w0, turn, whole && l.b === -1 ? 5 : 0);
  }
  if (!whole || only) return out;
  // the gene's own way in pieces of some 14 letters
  const own = (s0, s1, kind) => { const n = Math.max(1, Math.round((s1 - s0) / 14)); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n, f = thread(a), g = thread(b), h = (b - a) * RISE / 3; put([f.p, mad(f.p, f.T, h), mad(g.p, g.T, -h), g.p], f.N, phase(a), phase(b) - phase(a), kind); } };
  own(D.bare[0], D.bare[1], 1); own(S0 + ON, WAY.IN, 2); own(WAY.OUT, SEND, 4); own(FIRST, LEFT.s1 - ON, 5);
  // the two discs beside the bare stretch: while they are nets their thread, too, ends just inside; there it runs on for some letters (kind 3: until the disc itself is there)
  for (const q of [RIGHT, LEFT]) { const a = q.back ? q.s1 - ON : q.s0, b = a + ON; own(a - 1.5, a + HOLD, 3); own(b - HOLD, b + 1.5, 3); } return out;
}
// ---- what must be true of it -----------------------------------------------------------------------------------------------------
function proofs() {
  const out = [], note = (ok, say) => out.push({ ok, say }), P = (s, i) => { const f = gene(s), w = f.w + (i ? -1 : 1) * SIDE; return mad(mad(f.p, f.N, OUT * Math.cos(w)), f.B, OUT * Math.sin(w)); };
  let least = 99, most = 0; for (let s = D.bare[0]; s < D.bare[1]; s++) { const f = thread(s), a = sub(P(s, 0), f.p), b = sub(P(s + 1, 0), thread(s + 1).p), w = Math.atan2(dot(cross(a, b), f.T), dot(a, b)) / D2R; least = Math.min(least, w); most = Math.max(most, w); }
  note(least > 27 && most < 42, `the double helix turns to the right, ${least.toFixed(1)} to ${most.toFixed(1)} degrees a letter on the bare stretch (${TURN} letters a turn: ${(360 / TURN).toFixed(1)})`);
  const wind = S => { let w = 0; const k = [...Array(ON + 1)].map((_, i) => home(S, D.path(S.back ? S.s1 - i : S.s0 + i).p)), ax = norm(D.crystal.axis), f = p => { const d = sub(p, HUB); return mad(d, ax, -dot(d, ax)); }; for (let i = 0; i < ON; i++) { const a = f(k[i]), b = f(k[i + 1]); w += Math.atan2(dot(cross(a, b), ax), dot(a, b)); } return { turns: w / TAU, rise: dot(sub(k[ON], k[0]), ax) }; };
  for (const [n, S] of [['right', RIGHT], ['left', LEFT]]) { const q = wind(S); note(q.turns * q.rise < 0 && Math.abs(q.turns) > 1.5 && Math.abs(q.turns) < 1.85, `round the ${n} spool the thread goes ${Math.abs(q.turns).toFixed(2)} turns, left-handed`); }
  let wrong = 0; for (let s = D.bare[0]; s <= D.bare[1]; s++) if (PAIR[PAIR[letter(s)]] !== letter(s)) wrong++; note(!wrong && SEQ.length === 800, `${D.bare[1] - D.bare[0] + 1} letters spelt with their partners, ${wrong} wrong`);
  { const mid = s => P(s, 0), a = mid(0); let n = 9, w = 9; for (let s = -12; s <= 12; s += 0.05) { const d = dist(a, P(s, 1)); if (s > 0) n = Math.min(n, d); else w = Math.min(w, d); } const [lo, hi] = [Math.min(n, w), Math.max(n, w)]; note(lo > 1.05 && lo < 1.35 && hi > 1.65 && hi < 2, `from strand to strand ${lo.toFixed(2)} nm over the narrow groove and ${hi.toFixed(2)} over the wide one (their breadth 0.66)`); }
  const wide = s => { const f = gene(s); return add(mul(f.N, Math.cos(f.w)), mul(f.B, Math.sin(f.w))); }, y = wide(0), eye = norm([0, 1.944, 3.333]); note(dot(y, eye) > 0.9, `the first copied letter (${letter(0)} with ${PAIR[letter(0)]}) turns its wide side to you (${(Math.acos(Math.min(1, dot(y, eye))) / D2R).toFixed(0)} degrees off)`);
  { const turn = v => { const a = (8 * (7.3 + 8.4) - 121.6) * D2R, c = Math.cos(a), k = Math.sin(a); return [c * v[0] + k * v[2], v[1], -k * v[0] + c * v[2]]; }, e = [0, Math.sin(55 * D2R), Math.cos(55 * D2R)], o = Math.acos(Math.min(1, dot(turn(y), e))) / D2R, h = turn(thread(0).T), up = [0, Math.cos(55 * D2R), -Math.sin(55 * D2R)], lean = Math.abs(Math.atan2(dot(h, up), Math.abs(h[0]))) / D2R; note(o < 30 && lean < 12, `and to a page's eye (${o.toFixed(0)} degrees off), where the helix lies across, ${lean.toFixed(0)} degrees from level`); }
  return [...out, ...cloudProofs()];
}
// the thread from the last bead to the left spool, letter by letter (carved near you as the gene's is): the link's own line and turn, then the last letters before the spool
const tail = (() => { let t = null; return () => {
  if (t) return t; const T = chain(), a = links(T, true, T.L[T.L.length - 1]), P = [0, 3, 6, 9].map(i => a.slice(i, i + 3)), M = 400, L = [0]; for (let i = 1; i <= M; i++) L.push(L[i - 1] + dist(bez(P, i / M), bez(P, (i - 1) / M)));
  const more = LEFT.s1 - ON - FIRST, n0 = Math.round(L[M] / RISE), n = n0 + more, side = T => norm(mad(a.slice(12, 15), T, -dot(a.slice(12, 15), T))), F = []; let w = null;
  for (let j = 0; j <= n; j++) {
    let f; if (j <= n0) { const x = L[M] * j / n0; let i = 1; while (i < M && L[i] < x) i++; const u = (i - 1 + (x - L[i - 1]) / (L[i] - L[i - 1])) / M, v = 1 - u, T = norm([0, 1, 2].map(c => v * v * (P[1][c] - P[0][c]) + 2 * u * v * (P[2][c] - P[1][c]) + u * u * (P[3][c] - P[2][c]))); f = { p: bez(P, u), T, N: side(T), w: a[15] + a[16] * u }; }
    else { const g = gene(FIRST + j - n0), e = add(mul(g.N, Math.cos(g.w)), mul(g.B, Math.sin(g.w))), N = side(g.T); f = { p: g.p, T: g.T, N, w: Math.atan2(dot(e, cross(g.T, N)), dot(e, N)) }; }
    if (w !== null) f.w += TAU * Math.round((w + W - f.w) / TAU); w = f.w; F.push(f);
  }
  return (t = { n, at: j => F[Math.round(j)] });
}; })();
export const parts = { beads, links, turns, proofs, cordPicture };
export default { file: 'dna', unit: 1e-9, uses: ['../sets/places-data.js'], sun: null, models: {
  // every bead in the order in which the chain strings them (the nucleus lays its strands along them: nucleus-chrom.mjs); the two beside the bare stretch last
  'dna.spool': {
    mat: { family: 'dry', crowd: false }, close: { px: 420, seat: 1.39, Z: -7.6 }, facets: 100,
    levels: [{ tris: 10800, px: 260 }, { tris: 400, px: 260 }, { tris: 170, px: 160 }, { tris: 66, px: 55 }, { tris: 24, px: 8 }],
    seen: ['eight proteins, each a lobe of its own, creases between them', 'nearly two turns of the thread in its groove, left-handed', 'both strands and the steps between them', 'its two ends apart on one side', 'short tails'],
    build(F) {
      const T = chain(), r = rng(21), own = k => { const v = 0.89 + 0.11 * r(), w = r() - 0.5; return [v * (1 + 0.1 * Math.min(0, w)), v * (0.97 - 0.05 * r()), v * (1 - 0.14 * Math.max(0, w))].map(x => Math.min(1, x * k)); };
      const all = [...T.S.map((s, i) => ({ p: s.at, q: s.q, s: s.k, make: (i * 3 + Math.floor(3 * r())) % 4 })), { p: LEFT.at, q: LEFT.q, s: 1, make: 0 }, { p: RIGHT.at, q: RIGHT.q, s: 1, make: 0 }];
      return { ...beads(F), crowds: { 'dna.spools': F.crowd(all.map((s, i) => ({ p: s.p, q: s.q, s: s.s, tint: i < T.S.length ? own(1) : [1, 0.97, 0.95], ao: 1 - s.make / 4 })), { of: 'dna.spool' }),
        'dna.over': F.crowd(over().S.map((s, i) => ({ p: s.at, q: s.q, s: s.k, tint: own(1), ao: 1 - (i * 3 + Math.floor(3 * r())) % 4 / 4 })), { of: 'dna.spool' }) }, anchors: { 'dna.links': links(), 'dna.over.links': links(over(), false) }, checks: proofs() };
    },
  },
  'dna.skin': { build: F => skins(F) },   // (what the four nets wear: a picture of their own, since it takes as long again)
  'dna.reader': {
    mat: { family: 'dry' }, close: { px: 380, seat: 1.39, Z: -7.6 }, facets: 100,
    levels: [{ tris: 10800, px: 215 }, { tris: 3000, px: 70 }, { tris: 760, px: 30 }, { tris: 92, px: 10 }],
    seen: ['a deep cleft between two jaws', 'knobbly as a protein is', 'the thread in at one end and out at the other, its strands parted in the middle', 'its copy, a thin strand with letters, trailing'],
    build: F => ({ mesh: reader(F), crowds: { 'dna.readers': F.crowd([{ p: RAT, q: [0, 0, 0, 1] }], { of: 'dna.reader' }) } }),
  },
  // the double helix, two turns of it, laid end to end along the bare stretch by sets/helix.js; px: how wide the thread is
  'dna.turn': {
    mat: { family: 'gloss', crowd: false }, close: { px: 1330, seat: 1.39, Z: -8.4 }, facets: 100, closed: undefined,
    levels: [{ tris: 9000, px: 225 }, { tris: 2250, px: 115 }, { tris: 940, px: 33 }],
    seen: ['two smooth ribbons, one long light along each', 'a wide and a narrow groove', 'letters as thick slabs, a spiral stair, the two of a pair meeting past the middle', 'it turns to the right'],
    build: F => ({ mesh: turns(F), maps: { 'dna.cord': cordPicture(F) }, crowds: { 'dna.turns': F.crowd(stand(tail()).map(t => ({ p: t.p, s: t.s, q: [0, 0, 0, 1] })), { of: 'dna.turn' }) }, anchors: { 'dna.way': wayNumbers(tail()) } }),
  },
  'dna.clump': {
    build(F) {
      const m = shaded(F, F.merge([core(F, 700, 0, 0.24), ...cordOf(F, 0.6, 4)]), 2.6, 40); for (let i = 0; i < m.ao.length; i++) m.ao[i] = openly(m.kind[4 * i], m.ao[i]);
      return { maps: { 'dna.clumps': { ...sheet(F, m), q: 0.86 } }, anchors: { 'dna.far': clumps().flatMap(c => [...c.p.map(v => Math.round(v)), +c.k.toFixed(2), c.pic, +c.roll.toFixed(2), +c.tone.toFixed(2), +c.way.toFixed(2)]) } }; },
  },
} };
// ---- the shapes out of the three files: node packages/dive3/src/models/dna.mjs --pdb <folder> writes dna-shapes.mjs ------------
function reduce(dir) {
  const read = f => { const A = {}; for (const l of fs.readFileSync(path.join(dir, f + '.pdb'), 'utf8').split('\n')) if (l.startsWith('ATOM') && ' A1'.includes(l[16]) && !/^\s*\d*H/.test(l.slice(12, 16))) { const c = A[l[21]] = A[l[21]] || {}, r = +l.slice(22, 26), q = c[r] = c[r] || { b: l.slice(17, 20).trim(), a: {} }; q.a[l.slice(12, 16).trim()] = [+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)].map(v => v / 10); } return A; };
  const mean = l => mul(l.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / l.length), r3 = v => v.map(x => +x.toFixed(3)), six = ['N1', 'C2', 'N3', 'C4', 'C5', 'C6'];
  // 1BNA: each inner pair in its own frame (x to the wide groove), the axis 0.23 nm from the line between the two C1' atoms
  const A = read('1BNA'), face = a => { const P = six.map(k => a[k]), c = mean(P); return norm(P.reduce((n, p, i) => add(n, cross(sub(p, c), sub(P[(i + 1) % 6], c))), [0, 0, 0])); }, fr = [];
  for (let i = 1; i <= 12; i++) { const a = A.A[i], b = A.B[25 - i], y = norm(sub(a.a["C1'"], b.a["C1'"])), up = sub(A.A[Math.min(12, i + 1)].a["C1'"], A.A[Math.max(1, i - 1)].a["C1'"]); let z = [face(a.a), face(b.a)].map(n => (dot(n, up) < 0 ? mul(n, -1) : n)).reduce((p, q) => add(p, q)); z = norm(mad(z, y, -dot(z, y))); fr.push({ x: cross(y, z), y, z, o: mul(add(a.a["C1'"], b.a["C1'"]), 0.5), a, b }); }
  const loc = (f, p, i) => { const d = sub(p, f.o), v = [dot(d, f.x) - 0.23, dot(d, f.y), dot(d, f.z)]; return i ? [v[0], -v[1], -v[2]] : v; }, back = {}, base = {}, both = (i, k) => [loc(fr[i], fr[i].a.a[k]), loc(fr[i], fr[i].b.a[k], 1)];
  for (const k of ['P', 'OP1', 'OP2', "O5'", "C5'", "C4'", "O4'", "C3'", "O3'", "C2'", "C1'"]) { const L = []; for (let i = 2; i < 10; i++) L.push(...both(i, k)); const m = mean(L), r = L.reduce((s, p) => s + Math.hypot(p[0], p[1]), 0) / L.length, w = Math.atan2(m[1], m[0]); back[k] = r3([r * Math.cos(w), r * Math.sin(w), m[2]]); }
  for (const t of 'ATGC') { const S = []; for (let i = 1; i < 11; i++) for (const q of [0, 1]) { const u = q ? fr[i].b : fr[i].a; if (u.b === 'D' + t) S.push(Object.fromEntries(Object.entries(u.a).filter(([k]) => !k.includes("'") && !back[k]).map(([k, p]) => [k, loc(fr[i], p, q)]))); } base[t] = Object.fromEntries(Object.keys(S[0]).map(k => [k, r3(mean(S.map(s => s[k])))])); }
  // 1KX5, about its own middle: the way each pair's wide groove looks; each histone's core (two or three points a residue, r
  // the ball it stands for) and the tails' own ways
  const K = read('1KX5'), C0 = mul(D.crystal.centre, 0.1), ax = D.crystal.axis, ki = Object.keys(K.I).map(Number).sort((a, b) => a - b), kj = Object.keys(K.J).map(Number).sort((a, b) => b - a), C1 = ki.map((k, i) => [K.I[k].a["C1'"], K.J[kj[i]].a["C1'"]]), M = C1.map(p => mean(p));
  const major = C1.map(([a, b], i) => { const t = norm(sub(M[Math.min(146, i + 2)], M[Math.max(0, i - 2)])), y = sub(a, b); return r3(norm(cross(norm(mad(y, t, -dot(y, t))), t))); });
  const KIND = { A: 'H3', E: 'H3', B: 'H4', F: 'H4', C: 'H2A', G: 'H2A', D: 'H2B', H: 'H2B' }, FROM = { H3: [39, 135], H4: [23, 102], H2A: [16, 117], H2B: [32, 122] }, bone = ['N', 'CA', 'C', 'O'], histones = [], tails = [];
  for (const c of 'ABCDEFGH') {
    const k = KIND[c], [a, b] = FROM[k], R = Object.keys(K[c]).map(Number).sort((x, y) => x - y), P = [];
    for (const r of R) { if (r < a || r > b) continue; const q = K[c][r].a, side = Object.keys(q).filter(x => !bone.includes(x)), s = side.map(x => q[x]), put = (l, w) => P.push(...r3(sub(mean(l), C0)), +w.toFixed(2)); put(bone.map(x => q[x]).filter(Boolean), 1); if (s.length > 4) { put(s.slice(0, s.length >> 1), 0.85); put(s.slice(s.length >> 1), 0.9); } else if (s.length) put(s, 0.6 + 0.09 * s.length); }
    histones.push({ kind: k, p: P });
    for (const l of [R.filter(r => r < a + 2).reverse(), k === 'H2A' ? R.filter(r => r > b - 2) : []]) if (l.length) tails.push({ kind: k, p: l.map(r => r3(sub(K[c][r].a.CA, C0))).flat() });
  }
  // 5FLM, about the middle of its protein: a point a residue, by chain; its DNA's pair middles and its RNA
  const Q = read('5FLM'), all = [], who = []; 'ABCDEFGHIJKL'.split('').forEach((c, i) => { for (const r in Q[c]) { all.push(mean(Object.values(Q[c][r].a))); who.push(i); } });
  const o = mean(all), one = v => Math.round(v * 100), strand = c => Object.keys(Q[c] || {}).map(Number).sort((a, b) => a - b).map(r => [r, ...r3(sub((Q[c][r].a["C1'"]), o))]);
  void ax; return { back, base, major: major.map(v => v), histones, tails, reader: { p: all.flatMap(p => sub(p, o).map(one)), who: who.join(',').split(',').map(Number).reduce((s, v) => { const l = s[s.length - 1]; if (l && l[0] === v) l[1]++; else s.push([v, 1]); return s; }, []), N: strand('N'), T: strand('T'), P: strand('P') } };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--pdb')) {
  const S = reduce(process.argv[process.argv.indexOf('--pdb') + 1]), wrap = s => s.replace(/(.{1,220}),/g, '$1,\n').replace(/\n$/, '');
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'dna-shapes.mjs'), `// Written by node packages/dive3/src/models/dna.mjs --pdb <folder>: never edited by hand. Shapes reduced from three files of
// the Protein Data Bank (CC0; the files themselves stay out of the repository), nanometres. back, base: a letter's atoms in
// the frame of its pair, 1BNA's inner pairs averaged. major: 1KX5, the way the wide groove looks at each of its 147 pairs.
// histones: x, y, z and size, two or three points a residue; tails: x, y, z a residue. reader: 5FLM, a point a residue in
// hundredths, how many a chain (who), and [residue, x, y, z] of its two DNA strands (N, T) and its RNA (P).
export const SHAPES = {
${Object.keys(S).map(k => `${k}: ${wrap(JSON.stringify(S[k]))}`).join(',\n')},
};
`); console.log('wrote dna-shapes.mjs');
}
void joinUp; void mix; void mix3; void smooth; void lin; void quatInv; void AX;
