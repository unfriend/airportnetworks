// data/net_map.bin: the map of proteins: names, addresses, who meets whom, which the flu's proteins hold on to; and where each protein stands in our liver cell and in our airway cell.
//   node packages/inside/src/models/net_map.mjs
// The map: Menche and others, Science 347, 1257601 (2015); the addresses: Human Protein Atlas; both as packages/ppicell has them (its test-data.mjs checks them). The flu's partners: IntAct (Del Toro and others, Nucleic Acids
// Res. 50, D648, 2022, CC BY 4.0) through packages/infection. The rooms: dive3's own cell (cell-place.mjs: the same lines its model is made with), infection's own.
// Measured: which protein has which address, which meet. Ours: where in its room a protein stands. Those who meet are set near each other, as far as their rooms allow, so that a link is no longer than it must be.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { story } from '../../../../tools/forms/models.mjs';
const require = createRequire(import.meta.url), P = require('../../../ppicell/src/sets/pdata.js'), S = story(import.meta.url), J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { max, min, hypot, sqrt, abs, cos, sin, PI, floor } = Math, RNG = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- who: the proteins with an address, by their main one; and the links between them that are contacts (all 99,479 the protein story judges; those between two rooms that do not meet are kept, a partner is a partner, but never drawn unasked)
const low = m => 31 - Math.clz32(m & -m), main = i => (P.main[i] & 8191 ? low(P.main[i] & 8191) : P.pl[i] & 8191 ? low(P.pl[i] & 8191) : -1);
const who = []; for (let i = 0; i < P.N; i++) if (P.pl[i] & 8191) who.push(i); who.sort((a, b) => main(a) - main(b) || (P.sym[a] < P.sym[b] ? -1 : 1));
const N = who.length, of = new Int32Array(P.N).fill(-1); who.forEach((p, i) => { of[p] = i; }); const home = Uint8Array.from(who, main), bits = k => { let c = 0; for (; k; k &= k - 1) c++; return c; };
const E = [], own = new Uint8Array(N); let self = 0, gone = 0; for (let i = 0; i < P.E; i++) { const a = of[P.la[i]], b = of[P.lb[i]]; if (a < 0 || b < 0 || !P.contact(i)) continue; if (a === b) { self++; own[a] = 1; continue; } const no = P.judge(P.pl[P.la[i]], P.pl[P.lb[i]]) === 2; gone += no; E.push([min(a, b), max(a, b), P.kind[i], no ? 0 : bits(P.kind[i])]); }
E.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const deg = new Uint32Array(N); for (const e of E) { deg[e[0]]++; deg[e[1]]++; }
const flu = J('../../../infection/src/models/flu-partners.json').genes, held = Uint8Array.from(who, p => +(P.sym[p] in flu));
console.log(`${N} proteins with an address, ${E.length} links between two of them (and ${self} of a protein with itself, kept as a mark; ${gone} between rooms that do not meet, never drawn unasked); held by the flu ${Object.keys(flu).length}, with an address ${held.reduce((s, v) => s + v, 0)}`);

// ---- the 900 that are drawn: the best attested (three kinds of evidence or more), one connected net that reaches every room, no protein with more than nine of them
const DRAWN = 900, MOST = 9, good = E.map((e, i) => i).filter(i => E[i][3] >= 3), has = new Uint8Array(N), used = new Uint8Array(N), take = [], per = new Map(), key = i => { const a = home[E[i][0]], b = home[E[i][1]]; return min(a, b) * 13 + max(a, b); };
{
  const at = Array.from({ length: N }, () => []); for (const i of good) { at[E[i][0]].push(i); at[E[i][1]].push(i); }
  const inn = new Set(), add = i => { const [a, b] = E[i]; take.push(i); inn.add(i); has[a] = has[b] = 1; used[a]++; used[b]++; per.set(key(i), (per.get(key(i)) || 0) + 1); };
  const start = good.slice().sort((x, y) => E[y][3] - E[x][3] || deg[E[y][0]] + deg[E[y][1]] - deg[E[x][0]] - deg[E[x][1]])[0]; add(start);
  // (grown from one: what it takes next is the best attested link to somebody new, a pair of rooms that has few before one that has many; every third closes a ring of what is there)
  for (let k = 1; k < DRAWN; k++) {
    let best = -1, bs = -1e9; const ring = k % 3 === 2; for (const i of good) { if (inn.has(i)) continue; const [a, b, , e] = E[i]; if (ring ? !(has[a] && has[b]) : has[a] === has[b]) continue; if (used[a] >= MOST || used[b] >= MOST) continue; const s = e - (home[a] === home[b] ? .004 : .016) * (per.get(key(i)) || 0) - (home[a] === home[b] ? 0 : .25) - .12 * max(used[a], used[b]) + .02 * sqrt(min(deg[a], deg[b])); if (s > bs) { bs = s; best = i; } }
    if (best < 0) { let any = false; for (const i of good) if (!inn.has(i) && used[E[i][0]] < MOST && used[E[i][1]] < MOST && (has[E[i][0]] || has[E[i][1]])) { add(i); any = true; break; } if (!any) break; } else add(best);
  }
}
take.sort((x, y) => E[y][3] - E[x][3] || deg[E[y][0]] + deg[E[y][1]] - deg[E[x][0]] - deg[E[x][1]]);
console.log(`drawn ${take.length}: ${has.reduce((s, v) => s + v, 0)} proteins; between rooms: ${[...per].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${P.places[floor(k / 13)]}-${P.places[k % 13]} ${n}`).join(', ')}`);

// ---- into a cell's rooms: each room gives many places no nearer to each other than a step; then neighbours change places as long as that shortens the links
//   rooms[place] = [[x, y, z, mx, mz], ...] (mx, mz: the middle of the thing it stands on, for a cell that is drawn bent)
function seat(cell, rooms, seed) {
  const R = RNG(seed), pos = new Float64Array(3 * N), mid = new Float64Array(2 * N), slot = [], own = []; let i = 0;
  for (let h = 0; h < 13; h++) { let n = 0; while (i + n < N && home[i + n] === h) n++; const L = rooms[h]; if (!L || L.length < n) throw Error(`${cell}: ${P.places[h]} has ${L ? L.length : 0} places for ${n}`); for (let k = 0; k < n; k++) { slot[i + k] = L[k]; own[i + k] = [i, n]; } i += n; }
  // (the drawn links count ten times: they are what one sees)
  const nb = Array.from({ length: N }, () => []), drawn = new Set(take); E.forEach((e, k) => { const w = (drawn.has(k) ? 10 : 1) / sqrt(sqrt(deg[e[0]] * deg[e[1]])); nb[e[0]].push([e[1], w]); nb[e[1]].push([e[0], w]); });
  const cost = (a, p, not) => { let s = 0; for (const [b, w] of nb[a]) if (b !== not) { const q = slot[b], d = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); s += w * d; } return s; }, total = () => { let s = 0; for (const e of take) { const p = slot[E[e][0]], q = slot[E[e][1]]; s += hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } return s / take.length; }, before = total();
  for (let round = 0; round < 60; round++) { const T = .9 * (1 - round / 50); for (let a = 0; a < N; a++) { const [o, n] = own[a]; if (n < 2) continue; const b = o + floor(R() * n); if (b === a) continue; const p = slot[a], q = slot[b], d = cost(a, q, b) + cost(b, p, a) - cost(a, p, b) - cost(b, q, a); if (d < 0 || (T > 0 && R() < Math.exp(-d / T))) { slot[a] = q; slot[b] = p; } } }
  console.log(`${cell}: a drawn link is ${before.toFixed(2)} um long at first, ${total().toFixed(2)} at last`);
  for (let a = 0; a < N; a++) { const p = slot[a]; pos.set(p.slice(0, 3), 3 * a); mid.set([p[3] === undefined ? p[0] : p[3], p[4] === undefined ? p[2] : p[4]], 2 * a); } return { pos, mid };
}
// places no nearer than a step: tried in turn, kept if free; the step narrows until there are enough
function spread(n, step, make) {
  for (let s = step, t = 0; t < 40; t++, s *= .92) { const out = [], grid = new Map(), k = (x, y, z) => floor(x / s) * 73856093 ^ floor(y / s) * 19349663 ^ floor(z / s) * 83492791; for (let tries = 0; tries < 60 * n && out.length < n; tries++) { const p = make(); if (!p) continue; let ok = true; for (let i = -1; ok && i < 2; i++) for (let j = -1; ok && j < 2; j++) for (let l = -1; ok && l < 2; l++) for (const q of grid.get(k(p[0] + i * s, p[1] + j * s, p[2] + l * s)) || []) if ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < s * s) { ok = false; break; } if (!ok) continue; const c = k(p[0], p[1], p[2]); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(p); out.push(p); } if (out.length >= n) return out; }
  throw Error('no room for ' + n);
}
const count = h => home.reduce((s, v) => s + (v === h), 0), CYT = 0, NPL = 1, NOL = 2, ER = 3, GOL = 4, MIT = 5, LYS = 6, END = 7, PER = 8, PMB = 9, NEN = 10, SKE = 11, VES = 12;

// ---- our liver cell (dive3): micrometres from the focus, y up, as its model is made
async function liver() {
  const C = await import('../../../dive3/src/models/cell-place.mjs'), R = RNG(41), u = (a, b) => a + (b - a) * R(), ball = () => { for (;;) { const p = [u(-1, 1), u(-1, 1), u(-1, 1)], l = hypot(...p); if (l < 1 && l > 1e-3) return p; } }, { NUC, NR } = C, bodies = C.mito(), { lines, off } = C.sheets();
  // (what lies over the hollow in sight of the seat, and never in the seat's own way of looking)
  const X = () => u(C.AT[0] - C.BOX[0], C.AT[0] + C.BOX[0]), Zz = () => u(C.AT[2] - C.BOX[2], C.AT[2] + C.BOX[2]), sight = p => !(p[1] > max(.10, .25 * hypot(p[0], p[2])) + .30 && p[2] > 1 && p[2] > abs(p[0])), clear = (p, gap = .05) => { for (const b of bodies) { if (hypot(p[0] - b.at[0], p[2] - b.at[2]) > b.h + b.r + .2) continue; for (const c of b.balls) if (hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < c[3] + gap) return false; } return true; };
  // the nucleus, and in it three nucleoli: balls near its middle, seen through its dome
  const NO = [[.9, 1.5, .8, .95], [-1.6, 1.0, -.9, .75], [.4, .7, -2.1, .65]], inNo = p => NO.some(o => hypot(p[0] - NUC[0] - o[0], p[1] - NUC[1] - o[1], p[2] - NUC[2] - o[2]) < o[3] + .12);
  const rooms = [];
  rooms[NPL] = spread(count(NPL), .42, () => { const b = ball(), p = b.map((v, k) => NUC[k] + (NR - .16) * v); return inNo(p) || p[1] < NUC[1] - .6 ? null : [...p, NUC[0], NUC[2]]; });
  rooms[NOL] = spread(count(NOL), .20, () => { const o = NO[floor(R() * 3)], b = ball(); return [NUC[0] + o[0] + o[3] * b[0], NUC[1] + o[1] + o[3] * b[1], NUC[2] + o[2] + o[3] * b[2], NUC[0], NUC[2]]; });
  rooms[NEN] = spread(count(NEN), .5, () => { const b = ball(), l = hypot(...b), y = b[1] / l; return y < .05 ? null : [NUC[0] + NR * b[0] / l, NUC[1] + NR * y, NUC[2] + NR * b[2] / l, NUC[0], NUC[2]]; });
  const onBody = kind => { const L = bodies.filter(b => b.kind === kind); return () => { const b = L[floor(R() * L.length)], t = u(-1.1, 1.1), c = C.spine(b, max(-1, min(1, t))), q = ball(), l = hypot(...q); if (b.open) return null; const n = q.map(v => v / l); if (n[1] * b.U[1] + n[0] * b.U[0] + n[2] * b.U[2] < .15) return null; const r = C.girth(b, max(-1, min(1, t))) * 1.0, p = [c[0] + r * n[0], c[1] + r * n[1], c[2] + r * n[2]]; return [...p, b.at[0], b.at[2]]; }; };
  rooms[MIT] = spread(count(MIT), .34, onBody(0)); rooms[LYS] = spread(count(LYS), .16, onBody(1)); rooms[PER] = spread(count(PER), .16, onBody(2));
  rooms[ER] = spread(count(ER), .5, () => { const L = lines[floor(R() * lines.length)]; if (!L.p.length) return null; const p = L.p[floor(R() * L.p.length)]; return hypot(...p) > 11.5 || C.inside(...p) < .6 ? null : [p[0], C.top(...p) + .05, p[1]]; });
  rooms[GOL] = spread(count(GOL), .16, () => { const s = C.GOLGI[R() < .6 ? 0 : 1], a = 2 * PI * R(), r = s.r * 1.05 * sqrt(R()), x = s.at[0] + r * cos(a), z = s.at[1] + r * sin(a); return [x, C.top(x, z) + u(.02, .16), z]; });
  rooms[PMB] = spread(count(PMB), .34, () => { const x = X(), z = Zz(), d = C.inside(x, z); if (d < .03 || d > .34) return null; const y = u(C.top(x, z) + .2, C.PLANE + C.rise(x, z) - .1); return [x, y, z]; });
  // (bubbles: about the Golgi stacks, and on the way from there to the skin)
  rooms[VES] = spread(count(VES), .24, () => { const x = X(), z = Zz(), r = hypot(x - C.GOLGI[0].at[0], z - C.GOLGI[0].at[1]), q = hypot(x - C.GOLGI[1].at[0], z - C.GOLGI[1].at[1]); if (C.inside(x, z) < .5 || R() > .10 + .9 * Math.exp(-min(r, q) / 1.6)) return null; const p = [x, C.top(x, z) + u(.10, .55), z]; return sight(p) && clear(p) && C.nucAway(p) > .15 ? p : null; });
  rooms[END] = spread(count(END), .5, () => { const x = X(), z = Zz(), d = C.inside(x, z); if (d < .7 || d > 2.2) return null; const p = [x, C.top(x, z) + .3, z]; return clear(p) ? p : null; });
  // (threads of the skeleton: rows of beads that run on between things, sixteen of them)
  const rows = []; for (let g = 0; rows.length < 24 && g < 4000; g++) { let x = X(), z = Zz(); const L = []; let a = C.way(x, z) + (R() < .5 ? 0 : PI); for (let k = 0; k < 90; k++) { const y = C.top(x, z) + .34 + .10 * sin(k * .11 + g), p = [x, y, z]; if (C.inside(x, z) < .4 || C.nucAway(p) < .22 || !sight(p) || !clear(p, .03)) break; L.push(p); let d = C.way(x, z) - a; d = Math.atan2(sin(d), cos(d)); if (abs(d) > PI / 2) d -= Math.sign(d) * PI; a += .10 * d; x += .15 * cos(a); z += .15 * sin(a); } if (L.length > 26 && !rows.some(r => r.some((p, i) => i % 6 === 0 && L.some((q, j) => j % 6 === 0 && hypot(p[0] - q[0], p[2] - q[2]) < .55)))) rows.push(L); }
  { const all = rows.flat(); if (all.length < count(SKE)) throw Error('rows too short: ' + all.length); rooms[SKE] = all.slice(0, count(SKE)); }
  rooms[CYT] = spread(count(CYT), .40, () => { const x = X(), z = Zz(); if (C.inside(x, z) < .4) return null; const p = [x, C.top(x, z) + u(.10, .60), z]; return sight(p) && clear(p) && C.nucAway(p) > .2 ? p : null; });
  return { seat: seat('liver cell', rooms, 7), ball: [...NUC, NR] };
}
const L = await liver();
{ // (the gates: places on the ball, the real pores' own where the file gives them)
  const [x, y, z, r] = L.ball, R = RNG(5), g = spread(64, 1.0, () => { const a = 2 * PI * R(), h = .12 + .86 * R(), q = sqrt(1 - h * h); return [x + r * q * cos(a), y + r * h, z + r * q * sin(a)]; }); L.gates = g;
}
const i16 = (a, k) => Int16Array.from(a, v => { const q = Math.round(v * k); if (abs(q) > 32767) throw Error('too far out: ' + v); return q; });
// ---- the file: names by '|', home place, all places, held; links as the step from one partner to the next (a varint a link), their kinds; the drawn ones first by their number
const steps = []; let k = 0; for (let a = 0; a < N; a++) { let last = a; while (k < E.length && E[k][0] === a) { let d = E[k][1] - last; last = E[k][1]; k++; while (d > 127) { steps.push(d & 127 | 128); d >>= 7; } steps.push(d); } steps.push(0); }
const names = Buffer.from(who.map(p => P.sym[p]).join('|'));
S.write('net_map', { arrays: { names: new Uint8Array(names), home, own, all: Uint16Array.from(who, p => P.pl[p] & 8191), held, links: Uint8Array.from(steps), kinds: Uint8Array.from(E, e => e[2]), drawn: Uint32Array.from(take), liver: i16(L.seat.pos, 1500), liverMid: i16(L.seat.mid, 1500), liverGates: i16(L.gates.flat(), 1500) }, meta: { n: N, links: E.length + self, held: held.reduce((s, v) => s + v, 0), places: P.places, kinds: P.D.kinds, scale: 1 / 1500, liver: { ball: L.ball } } });
