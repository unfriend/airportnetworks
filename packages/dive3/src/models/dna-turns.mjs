// The DNA of "All the way in 3", seventh part: the double helix as pieces of two turns, 21 letters, all alike, so that the story lays
// nine of them end to end along the bare stretch (sets/helix.js) and bends each to the thread's own way. A piece is straight: its axis
// is z, letter j stands at z = 0.34 j, its wide groove looks along x at letter 0. Every letter has the long outline (A, G); the story
// draws a short one in by 0.2 nm and gives each its colour: aUv says which letter of the piece (y) and how far a corner goes with it (x).
import { TAU, add, sub, mul, mad, dot, len, norm, clamp } from '../../../../tools/forms/math.mjs';
import { RISE, D, WAY, SEND, thread, phase, W, letter } from './dna-way.mjs';
import { ribbon, slab, rowsOf, straight } from './dna-carve.mjs';

export const PIECE = 21, FROM = -126, WAY0 = -130;
// the stretches laid in pieces: the bare one, and the gene's own way from the spool to the reader and on (the spools and the reader bring their own)
export const DRAWN = [D.bare, [D.spools[0].s0 + 138, WAY.IN - 1], [WAY.OUT + 1, SEND]];
const at = straight(0), way = j => [-Math.sin(W * j), Math.cos(W * j), 0];
// (OVER: how far, in letters, a ribbon runs on into the next piece's, which may be a coarser one: no gap opens between them)
const OVER = 0.12;
// lv: the letters' level; per: rings a letter; sides of a ribbon
// as: its letters as the next coarser piece has them, corner for corner
function piece(F, lv, per, sides, as) {
  const o = [0, 1].map(i => { const R = rowsOf(0, PIECE, per); R[0] -= OVER; R[R.length - 1] += OVER; const m = ribbon(F, at, i, R, sides, { caps: false, tuck: 0.05 }); m.uv = new Float32Array(2 * m.pos.length / 3); return m; });
  for (let j = 0; j < PIECE; j++) for (let i = 0; i < 2; i++) {
    const m = slab(F, at(j), i, 'A', lv, as), n = m.pos.length / 3, y = mul(way(j), i ? -1 : 1); m.uv = new Float32Array(2 * n); for (let k = 0; k < n; k++) { const h = dot([m.pos[3 * k], m.pos[3 * k + 1], 0], y); m.uv[2 * k] = m.kind[4 * k] === 2 ? clamp((0.29 - h) / 0.36) : 0; m.uv[2 * k + 1] = (2 * j + i + 0.5) / (2 * PIECE); } o.push(m);
  } return F.merge(o);
}
// each shut in by the pieces before and after it as well
const lit = (F, m, rays) => {
  const L = PIECE * RISE, near = [-L, L].map(z => F.moved(m, p => add(p, [0, 0, z]))), n = m.pos.length / 3; F.light(m, { bvh: F.bvh([m, ...near]), reach: 1.15, rays, thick: 0.5, skin: 0.012 });
  // (a ribbon's last ring lies in the next piece's skin and would be dark: it is lit as the place beside it)
  const at = i => [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], end = i => m.kind[4 * i] === 0 && (m.pos[3 * i + 2] < 0 || m.pos[3 * i + 2] > L), own = Array.from({ length: n }, (_, i) => i).filter(i => m.kind[4 * i] === 0 && !end(i) && (m.pos[3 * i + 2] < 1.1 * RISE || m.pos[3 * i + 2] > L - 1.1 * RISE));
  for (let i = 0; i < n; i++) if (end(i)) { const p = at(i); let b = -1, d = 1e9; for (const j of own) { const e = len(sub(at(j), p)); if (e < d) { d = e; b = j; } } m.ao[i] = m.ao[b]; m.sun[i] = m.sun[b]; m.thick[i] = m.thick[b]; } return m;
};
// corners that lie in one point (along a seam, an edge) start from one point too, or gaps of a pixel open between them while they grow
export function shut(m) {
  const at = new Map(), n = m.pos.length / 3; let far = 0;
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(c => Math.round(m.pos[3 * i + c] * 5000)).join() + ',' + m.kind[4 * i], a = at.get(k); if (a === undefined) { at.set(k, i); continue; } far = Math.max(far, Math.hypot(...[0, 1, 2].map(c => m.from[3 * a + c] - m.from[3 * i + c]))); for (let c = 0; c < 3; c++) m.from[3 * i + c] = m.from[3 * a + c]; }
  return far;
}
export function turns(F) {
  const L = [piece(F, 0, 4, 14), piece(F, 1, 2, 8), piece(F, 2, 1, 5)]; L.forEach((m, i) => lit(F, m, [140, 96, 64][i])); 
  // (a ribbon starts on the coarser one's nearest place, a letter as the coarser letter)
  [[0, 4, 14], [1, 2, 8]].forEach((q, l) => {
    const m = L[l], a = piece(F, ...q, l + 1), n = m.pos.length / 3; F.onto(m, L[l + 1]); if (a.pos.length !== m.pos.length) throw new Error('dna.turn: a letter has other corners than the one it grows out of');
    for (let i = 0; i < n; i++) if (m.kind[4 * i] === 2) for (let c = 0; c < 3; c++) { m.from[3 * i + c] = a.pos[3 * i + c]; m.fromN[3 * i + c] = a.nrm[3 * i + c]; }
    shut(m);
  });
  // what the plainest grows out of: the round cord the links are. (That stays a while and shrinks away inside: a letter starts under its
  // skin, a ribbon in it: sets/chromatin.js, DNA_SHED)
  const m = L[2], n = m.pos.length / 3; m.from = new Float64Array(3 * n); m.fromN = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { const p = [m.pos[3 * i], m.pos[3 * i + 1], 0], l = len(p) || 1, R = m.kind[4 * i] ? Math.min(0.72, l) : 0.97 + 0.25 * (l - 0.9); m.from.set([p[0] / l * R, p[1] / l * R, m.pos[3 * i + 2]], 3 * i); m.fromN.set([p[0] / l, p[1] / l, 0], 3 * i); } return L;
}
// where the pieces stand (their middles) with the letter each begins at, and the thread's way letter by letter, seven numbers each: its
// place, the direction the turn is counted from, how far the wide groove is turned from a straight piece's; and which letter (0 A, 1 T, 2 G,
// 3 C; 4 more where a piece is drawn)
// tail: { n, at(j) }: the thread on the left spool's other side, up to the next bead; its letters are counted on from TAIL0, a whole
// number of pieces from the first
const TAIL0 = FROM + PIECE * Math.ceil((SEND + 10 - FROM) / PIECE);
const drawn = s => DRAWN.some(([a, b]) => s >= a - 0.5 && s <= b + 0.5);
export const stand = tail => { const o = []; for (let s = FROM; s < SEND; s += PIECE) if ([...Array(PIECE)].some((_, j) => drawn(s + j))) o.push({ p: thread(s + PIECE / 2).p, s }); for (let j = 0; j < tail.n; j += PIECE) o.push({ p: tail.at(Math.min(tail.n, j + PIECE / 2)).p, s: TAIL0 + j }); return o; };
export const wayNumbers = tail => {
  const o = [], r = (v, n) => +v.toFixed(n), put = (f, w, s, on) => o.push(...f.p.map(v => r(v, 3)), ...f.N.map(v => r(v, 4)), r(w - W * (s - FROM), 3), 'ATGC'.indexOf(letter(s > SEND ? s - 640 : s)) + (on ? 4 : 0));   // (the tail's letters: borrowed from the bare stretch, they stand for any)
  for (let k = 0; k < TAIL0 + tail.n + 4 - WAY0; k++) { const s = WAY0 + k, j = s - TAIL0; if (s <= SEND + 5) put(thread(s), phase(s), s, drawn(s)); else { const f = tail.at(clamp(j, 0, tail.n)); put(f, f.w, s, j >= 0 && j <= tail.n); } } return o;
};
void TAU; void sub; void mad; void norm;
