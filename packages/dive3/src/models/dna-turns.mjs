// The DNA of "All the way in 3", seventh part: the double helix as pieces of two turns, 21 letters, all alike, so that the story lays
// them end to end round the two spools, along the bare stretch between them and on to the reader (sets/helix.js) and bends each to the thread's own way. A piece is straight: its axis
// is z, letter j stands at z = 0.34 j, its wide groove looks along x at letter 0. Every letter has the long outline (A, G); the story
// draws a short one in by 0.2 nm and gives each its colour: aUv says which letter of the piece (y) and how far a corner goes with it (x).
import { add, mul, dot, clamp } from '../../../../tools/forms/math.mjs';
import { RISE, D, WAY, SEND, thread, phase, W, letter } from './dna-way.mjs';
import { ribbon, slab, rowsOf, straight } from './dna-carve.mjs';

export const PIECE = 21, FROM = -273, WAY0 = FROM - 4;
// the stretches laid in pieces: from the left spool's far end round it, along the bare stretch, round the right one and the gene's own way to the reader; and on from there (the reader brings its own)
export const DRAWN = [[D.spools[1].s1 - 138, WAY.IN - 1], [WAY.OUT + 1, SEND]];
const at = straight(0), way = j => [-Math.sin(W * j), Math.cos(W * j), 0];
// (two pieces meet ring on ring, corner on corner; OVER: how far, in letters, a strand's lip runs on beneath the next piece's, which may be a coarser one: no gap opens between them)
const OVER = 0.12;
// lv: the letters' level; per: rings a letter; sides of a ribbon
// as: its letters as the next coarser piece has them, corner for corner
function piece(F, lv, per, sides, as) {
  const o = [0, 1].map(i => {
    // (it is as round at a joint as if it ran on: the way it looks there is that of a longer one)
    const r = e => ribbon(F, at, i, [-e, ...rowsOf(0, PIECE, per), PIECE + e], sides, { caps: false, tuck: e === OVER ? 0.12 : 0, even: per < 3 }), m = r(OVER); m.nrm.set(r(1 / per).nrm); m.uv = new Float32Array(2 * m.pos.length / 3); return m; });
  for (let j = 0; j < PIECE; j++) for (let i = 0; i < 2; i++) {
    const m = slab(F, at(j), i, 'A', lv, as), n = m.pos.length / 3, y = mul(way(j), i ? -1 : 1); m.uv = new Float32Array(2 * n); for (let k = 0; k < n; k++) { const h = dot([m.pos[3 * k], m.pos[3 * k + 1], 0], y); m.uv[2 * k] = m.kind[4 * k] === 2 ? clamp((0.29 - h) / 0.36) : 0; m.uv[2 * k + 1] = (2 * j + i + 0.5) / (2 * PIECE); } o.push(m);
  } return F.merge(o);
}
// how a strand lies in its piece: [corners, corners a ring, rings]. The two strands come first, ring by ring
const laid = (m, per) => { let one = 0; while (m.kind[4 * one] === 0) one++; one /= 2; const rings = Math.round(PIECE * per) + 3; if (!Number.isInteger(one / rings)) throw new Error('dna.turn: a strand is not laid ring by ring'); return [one, one / rings, rings]; };
// each shut in by the pieces before and after it as well
const lit = (F, m, rays, per) => {
  const L = PIECE * RISE, near = [-L, L].map(z => F.moved(m, p => add(p, [0, 0, z]))); F.light(m, { bvh: F.bvh([m, ...near]), reach: 1.15, rays, thick: 0.5, skin: 0.012 });
  // (a strand's last rings touch the next piece's skin and would be dark: they are lit as the same place one letter further in)
  const [one, n, rings] = laid(m, per), to = [[0, 1 + per], [1, 1 + per], [rings - 1, rings - 2 - per], [rings - 2, rings - 2 - per]];
  for (const o of [0, one]) for (const [a, b] of to) for (let k = 0; k < n; k++) for (const A of [m.ao, m.sun, m.thick]) A[o + a * n + k] = A[o + b * n + k]; return m;
};
// corners that lie in one point (along a seam, an edge) start from one point too, or gaps of a pixel open between them while they grow
export function shut(m) {
  const at = new Map(), n = m.pos.length / 3; let far = 0;
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(c => Math.round(m.pos[3 * i + c] * 5000)).join() + ',' + m.kind[4 * i], a = at.get(k); if (a === undefined) { at.set(k, i); continue; } far = Math.max(far, Math.hypot(...[0, 1, 2].map(c => m.from[3 * a + c] - m.from[3 * i + c]))); for (let c = 0; c < 3; c++) m.from[3 * i + c] = m.from[3 * a + c]; }
  return far;
}
export function turns(F) {
  const L = [piece(F, 0, 5, 12), piece(F, 1, 3, 8), piece(F, 2, 2, 5), piece(F, 3, 1, 4)]; L.forEach((m, i) => lit(F, m, [140, 96, 64, 64][i], [5, 3, 2, 1][i]));
  // (a strand starts on the coarser one, at the same letter and as far round it, so its joints with the next piece stay shut while it grows; a letter as the coarser letter)
  [[0, 5, 12], [1, 3, 8], [2, 2, 5]].forEach((q, l) => {
    const m = L[l], c = L[l + 1], a = piece(F, ...q, l + 1), n = m.pos.length / 3; if (a.pos.length !== m.pos.length) throw new Error('dna.turn: a letter has other corners than the one it grows out of'); m.from = Float64Array.from(a.pos); m.fromN = Float32Array.from(a.nrm);
    const [one, w, rings] = laid(m, q[1]), pc = [5, 3, 2, 1][l + 1], [oneC, wc] = laid(c, pc);
    for (let i = 0; i < 2 * one; i++) {
      const o = i < one ? 0 : 1, j = Math.floor((i % one) / w), k = i % w, r = clamp((j - 1) / q[1], 0, PIECE) * pc, r0 = Math.min(PIECE * pc - 1, Math.floor(r)), e = k / w * wc, e0 = Math.floor(e), at4 = [[r0, e0, (1 - r + r0) * (1 - e + e0)], [r0 + 1, e0, (r - r0) * (1 - e + e0)], [r0, e0 + 1, (1 - r + r0) * (e - e0)], [r0 + 1, e0 + 1, (r - r0) * (e - e0)]], lip = j === 0 ? i + w : j === rings - 1 ? i - w : i;
      for (const [to, of] of [[m.from, c.pos], [m.fromN, c.nrm]]) for (let x = 0; x < 3; x++) to[3 * i + x] = at4.reduce((v, [R, E, f]) => v + f * of[3 * (o * oneC + (R + 1) * wc + E % wc) + x], 0) + (to === m.from ? m.pos[3 * i + x] - m.pos[3 * lip + x] : 0);
      const h = Math.hypot(...[0, 1, 2].map(x => m.fromN[3 * i + x])); for (let x = 0; x < 3; x++) m.fromN[3 * i + x] /= h;
    }
    shut(m);
  });
  // (the plainest grows out of nothing: before it the same thread stands there as a picture of itself, sets/chromatin.js)
  L[3].from = Float64Array.from(L[3].pos); L[3].fromN = Float32Array.from(L[3].nrm); return L;
}
// where the pieces stand (their middles) with the letter each begins at, and the thread's way letter by letter, seven numbers each: its
// place, the direction the turn is counted from, how far the wide groove is turned from a straight piece's; and which letter (0 A, 1 T, 2 G,
// 3 C; 4 more where a piece is drawn)
// tail: { n, at(j) }: the thread on the left spool's other side, up to the next bead; its letters are counted on from TAIL0, a whole
// number of pieces from the first
export const TAIL0 = FROM + PIECE * Math.ceil((SEND + 10 - FROM) / PIECE);
const drawn = s => DRAWN.some(([a, b]) => s >= a - 0.5 && s <= b + 0.5);
export const stand = tail => { const o = []; for (let s = FROM; s < SEND; s += PIECE) if ([...Array(PIECE)].some((_, j) => drawn(s + j))) o.push({ p: thread(s + PIECE / 2).p, s }); for (let j = 0; j < tail.n; j += PIECE) o.push({ p: tail.at(Math.min(tail.n, j + PIECE / 2)).p, s: TAIL0 + j }); return o; };
export const wayNumbers = tail => {
  const o = [], r = (v, n) => +v.toFixed(n), put = (f, w, s, on) => o.push(...f.p.map(v => r(v, 3)), ...f.N.map(v => r(v, 4)), r(w - W * (s - FROM), 3), 'ATGC'.indexOf(letter(s > SEND ? (s - TAIL0) % 200 - 100 : s)) + (on ? 4 : 0));   // (the tail's letters: borrowed from the bare stretch, they stand for any)
  for (let k = 0; k < TAIL0 + tail.n + 4 - WAY0; k++) { const s = WAY0 + k, j = s - TAIL0; if (s <= SEND + 5) put(thread(s), phase(s), s, drawn(s)); else { const f = tail.at(clamp(j, 0, tail.n)); put(f, f.w, s, j >= 0 && j <= tail.n); } } return o;
};
