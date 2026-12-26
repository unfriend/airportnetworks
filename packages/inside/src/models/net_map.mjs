// data/net_map.bin: the map of proteins: names, addresses, who meets whom, which the flu's proteins hold on to; and where each protein stands in our liver cell and in our airway cell.
//   node packages/inside/src/models/net_map.mjs
// The map: Menche and others, Science 347, 1257601 (2015); the addresses: Human Protein Atlas; both as packages/ppicell has them (its test-data.mjs checks them). The flu's partners: IntAct (Del Toro and others, Nucleic Acids
// Res. 50, D648, 2022, CC BY 4.0) through packages/infection. The rooms: dive3's own cell (cell-place.mjs: the same lines its model is made with), infection's own.
// Measured: which protein has which address, which meet. Ours: where in its room a protein stands. Those who meet are set near each other, as far as their rooms allow, so that a link is no longer than it must be.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { story, unpack } from '../../../../tools/forms/models.mjs';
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
function seat(cell, rooms, seed, near) {
  const R = RNG(seed), pos = new Float64Array(3 * N), mid = new Float64Array(2 * N), slot = [], own = []; let i = 0;
  for (let h = 0; h < 13; h++) { let n = 0; while (i + n < N && home[i + n] === h) n++; const L = rooms[h]; if (!L || L.length < n) throw Error(`${cell}: ${P.places[h]} has ${L ? L.length : 0} places for ${n}`); for (let k = 0; k < n; k++) { slot[i + k] = L[k]; own[i + k] = [i, n]; } i += n; }
  // (the drawn links count most: they are what one sees. A partner wants to be near, not on top of one; and those one sees best, the drawn and the best known, keep away from each other, so that the net fills its cell and is no knot)
  const nb = Array.from({ length: N }, () => []), drawn = new Set(take), big = Uint8Array.from(has); [...deg.keys()].sort((a, b) => deg[b] - deg[a]).slice(0, 1200).forEach(i => { big[i] = 1; });
  E.forEach((e, k) => { const d = drawn.has(k), w = (d ? 5 : .5) / sqrt(sqrt(deg[e[0]] * deg[e[1]])), l = d ? near * (home[e[0]] === home[e[1]] ? .8 : 1.2) : 0; nb[e[0]].push([e[1], w, l]); nb[e[1]].push([e[0], w, l]); });
  const S = .9 * near, cells = new Map(), kk = p => floor(p[0] / (2 * S)) * 4096 * 4096 + floor(p[1] / (2 * S)) * 4096 + floor(p[2] / (2 * S)), put = (i, p) => { const c = kk(p); if (!cells.has(c)) cells.set(c, new Set()); cells.get(c).add(i); }, out = (i, p) => cells.get(kk(p)).delete(i); for (let i = 0; i < N; i++) if (big[i]) put(i, slot[i]);
  const crowd = (a, p, not) => { let s = 0; const x = floor(p[0] / (2 * S)), y = floor(p[1] / (2 * S)), z = floor(p[2] / (2 * S)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const c = cells.get((x + i) * 4096 * 4096 + (y + j) * 4096 + z + l); if (c) for (const b of c) if (b !== a && b !== not) { const q = slot[b]; s += Math.exp(-((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2) / (S * S)); } } return s; };
  const cost = (a, p, not) => { let s = 0; for (const [b, w, l] of nb[a]) if (b !== not) { const q = slot[b], d = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); s += w * (d < l ? .6 * (l - d) : d - l); } return s + (big[a] ? .55 * crowd(a, p, not) : 0); }, total = () => { let s = 0; for (const e of take) { const p = slot[E[e][0]], q = slot[E[e][1]]; s += hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } return s / take.length; }, before = total();
  for (let round = 0; round < 70; round++) { const T = .9 * (1 - round / 60); for (let a = 0; a < N; a++) { const [o, n] = own[a]; if (n < 2) continue; const b = o + floor(R() * n); if (b === a) continue; const p = slot[a], q = slot[b], d = cost(a, q, b) + cost(b, p, a) - cost(a, p, b) - cost(b, q, a); if (d < 0 || (T > 0 && R() < Math.exp(-d / T))) { if (big[a]) { out(a, p); put(a, q); } if (big[b]) { out(b, q); put(b, p); } slot[a] = q; slot[b] = p; } } }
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
  return { seat: seat('liver cell', rooms, 7, 1.9), ball: [...NUC, NR] };
}

// ---- our airway cell (packages/infection): micrometres, the skin y 0, the cut z 0, seen from +z. Where its things lie its own text says (sets/cell.js: the lines are read there and run here), their shapes its data file
async function airway() {
  const file = f => fs.readFileSync(new URL('../../../infection/' + f, import.meta.url)), text = file('src/sets/cell.js').toString(), from = (a, b) => { const i = text.indexOf(a), j = text.indexOf(b, i); if (i < 0 || j < 0) throw Error(`packages/infection/src/sets/cell.js has no longer what this reads there: ${a}`); return text.slice(i, j); };
  const G = new Function(`${from('const CELL = (() => {', 'SETS.cell = function')}; const { c01, sm, mix, rnd, curve, rail, S0, S1, GO } = CELL; ${from('const NUC = {', 'railGeo.actinEnd')} const tube = () => {}; ${from('const RAILS = [rail];', 'railGeo.actin = ')} } const ${from('H = (x, y) =>', 'for (let j = 0; j <= ny')} ${from('const LIE = [', '// the hairs')} return { NUC, edgeL, edgeR, RAILS, H, LIE };`)();
  const { NUC, edgeL, edgeR, RAILS, H, LIE } = G, cell = unpack(file('data/cell.bin')).meshes, R = RNG(43), u = (a, b) => a + (b - a) * R(), ball = () => { for (;;) { const p = [u(-1, 1), u(-1, 1), u(-1, 1)], l = hypot(...p); if (l < 1 && l > 1e-3) return p; } }, rooms = [], LOW = 27;
  LIE.splice(LIE.findIndex(l => l[0] === 'er' && l[1] === 2.4), 1);
  // the faces of a thing one sees from before the cut, each with its share of the whole
  const face = (L, z0 = .25) => { const T = []; let all = 0; for (const [k, x, y, z, turn, lean, size] of L) { const m = cell[k][cell[k].length > 1 ? 1 : 0], P = m.arrays.position, I = m.arrays.index, [lo, hi] = m.box, ct = cos(turn), st = sin(turn), cl = cos(lean), sl = sin(lean), at = i => { const q = [0, 1, 2].map(c => (lo[c] + P[3 * i + c] / 65535 * (hi[c] - lo[c])) * .001 * size), b = q[1] * cl - q[2] * sl, d = q[1] * sl + q[2] * cl; return [x + q[0] * ct - b * st, y + q[0] * st + b * ct, z + d]; };
      for (let t = 0; t < I.length; t += 3) { const a = at(I[t]), b = at(I[t + 1]), c = at(I[t + 2]), e = b.map((v, k) => v - a[k]), f = c.map((v, k) => v - a[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = hypot(...n); if (!l || n[2] / l < z0) continue; all += l * n[2] / l; T.push([all, a, e, f, n.map(v => v / l), x, y]); } }
    return () => { const q = R() * all; let i = 0, j = T.length - 1; while (i < j) { const m = (i + j) >> 1; if (T[m][0] < q) i = m + 1; else j = m; } const [, a, e, f, n] = T[i]; let s = R(), t = R(); if (s + t > 1) { s = 1 - s; t = 1 - t; } return [0, 1, 2].map(k => a[k] + s * e[k] + t * f[k] + .03 * n[k]); }; };
  const inView = p => p[1] > -LOW && p[1] < -.05 && p[0] > edgeL(-p[1]) + .03 && p[0] < edgeR(-p[1]) - .03, some = (L, k) => face(LIE.filter(l => k.test(l[0]) && l[2] > -LOW)), keep = make => () => { const p = make(); return inView(p) ? p : null; };
  const NO = [[-.7, 1.4, .9, .75], [.9, -.4, 1.2, .62], [-.5, -1.9, .8, .5]], e3 = [NUC.a, NUC.b, NUC.c], inNo = p => NO.some(o => hypot(p[0] - NUC.x - o[0], p[1] - NUC.y - o[1], p[2] - NUC.z - o[2]) < o[3] + .1), C = [NUC.x, NUC.y, NUC.z], away = (p, m) => hypot(...p.map((v, k) => (v - C[k]) / (e3[k] + m))) > 1;
  rooms[NPL] = spread(count(NPL), .34, () => { const b = ball(), p = b.map((v, k) => C[k] + (e3[k] - .15) * v); return inNo(p) || p[2] < C[2] - .8 ? null : p; });
  rooms[NOL] = spread(count(NOL), .17, () => { const o = NO[floor(R() * 3)]; return ball().map((v, k) => C[k] + o[k] + o[3] * v); });
  rooms[NEN] = spread(count(NEN), .5, () => { const b = ball(), l = hypot(...b); return b[2] / l < .05 ? null : b.map((v, k) => C[k] + (e3[k] + .02) * v / l); });
  rooms[MIT] = spread(count(MIT), .3, keep(some(LIE, /^mito/))); rooms[ER] = spread(count(ER), .4, keep(some(LIE, /^er/))); rooms[GOL] = spread(count(GOL), .2, keep(some(LIE, /^golgi/)));
  const things = LIE.map(l => [l[1], l[2], l[3], l[0] === 'er' ? .8 : .6]), clear = (p, d = 0) => things.every(e => hypot(e[0] - p[0], e[1] - p[1], 1.6 * (e[2] - p[2])) > e[3] + d);
  // (little bodies our cell does not draw: where these proteins are at home they stand together on a ball)
  const balls = (n, r) => { const L = []; for (let g = 0; L.length < n && g < 9000; g++) { const y = u(-24, -1.5), x = u(edgeL(-y) + .7, edgeR(-y) - .7), p = [x, y, u(-.7, -.35)]; if (clear(p, .0) && away(p, .7) && L.every(q => hypot(q[0] - x, q[1] - y) > 2.2)) L.push(p); } return L; }, onBalls = (L, r) => () => { const o = L[floor(R() * L.length)], b = ball(), l = hypot(...b); return b[2] / l < 0 ? null : b.map((v, k) => o[k] + r * v / l); };
  const LB = balls(9); rooms[LYS] = spread(count(LYS), .2, onBalls(LB.slice(0, 5), .26)); rooms[PER] = spread(count(PER), .2, onBalls(LB.slice(5), .22));
  const wall = off => () => { const top = R() < .22; if (top) { const x = u(edgeL(0) + .1, edgeR(0) - .1), z = u(-1.0, -.02); return [x, -off - .02, z]; } const y = u(-LOW, -.1), left = R() < .5, z = -2.2 * R() * R() - .02; return [left ? edgeL(-y) + off : edgeR(-y) - off, y, z]; };
  rooms[PMB] = spread(count(PMB), .3, wall(.05)); rooms[END] = spread(count(END), .4, () => { const y = u(-LOW, -.4), l = edgeL(-y), r = edgeR(-y), d = u(.4, 1.3), x = R() < .5 ? l + d : r - d, p = [x, y, u(-.8, -.1)]; return clear(p) ? p : null; });
  const GO = LIE.filter(l => l[0] === 'golgi' && l[2] > -LOW), hollow = p => p[2] > H(p[0], p[1]) + .15 && away(p, .12);
  rooms[VES] = spread(count(VES), .22, () => { const g = GO[floor(R() * GO.length)], b = ball(), p = [g[1] + 1.7 * b[0], g[2] + 1.7 * b[1], -.05 - 1.1 * R()]; return p[0] > edgeL(-p[1]) + .3 && p[0] < edgeR(-p[1]) - .3 && hollow(p) && clear(p, -.2) && inView(p) ? p : null; });
  const along = RAILS.map(r => r.all), sum = along.reduce((a, b) => a + b, 0), o6 = [0, 0, 0, 0, 0, 0]; rooms[SKE] = spread(count(SKE), .16, () => { let q = R() * sum, i = 0; while (q > along[i]) q -= along[i++]; RAILS[i].at(q, o6); return inView(o6) && away(o6.slice(0, 3), .02) ? [o6[0], o6[1], o6[2] + .04] : null; });
  // (few stand before the nucleus: they would hide what is in it)
  const before = p => hypot((p[0] - C[0]) / (e3[0] + .3), (p[1] - C[1]) / (e3[1] + .3)) < 1 && p[2] > C[2]; rooms[CYT] = spread(count(CYT), .40, () => { const y = u(-LOW, -.3), x = u(edgeL(-y) + .3, edgeR(-y) - .3), p = [x, y, u(H(x, y) + .2, -.06)]; return hollow(p) && clear(p) && !(before(p) && R() < .93) ? p : null; });
  const g = spread(64, .9, () => { const a = 2 * PI * R(), h = .10 + .88 * R(), q = sqrt(1 - h * h); return [C[0] + e3[0] * q * cos(a), C[1] + e3[1] * q * sin(a), C[2] + e3[2] * h]; });
  return { seat: seat('airway cell', rooms, 9, 1.4), ball: [...C, NUC.a], tall: NUC.b / NUC.a, gates: g };
}
// ---- the drawn links' ways: a link gathers with those that run its way into a cord, and leaves it again: the middles of like links (the same way, near each other, about as long) draw together. Links between the
// nucleus and the rest meet in a few of its gates. Ours: a real contact has no way, the two simply touch. Gives for each a place it passes and the way it runs there
function ways(cell, c, up, lid) {
  const V = i => [c.seat.pos[3 * i], c.seat.pos[3 * i + 1], c.seat.pos[3 * i + 2]], sub = (a, b) => a.map((v, k) => v - b[k]), len = a => hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); }, C = c.ball, inn = i => home[i] === NPL || home[i] === NOL, tall = c.tall, out = p => [p[0] - C[0], (p[1] - C[1]) / tall, p[2] - C[2]], L = take.map(e => { const a = V(E[e][0]), b = V(E[e][1]); return { a, b, d: unit(sub(b, a)), l: len(sub(b, a)), ia: inn(E[e][0]), ib: inn(E[e][1]) }; });
  // the gates used: of all of them the fourteen that serve the crossing links best, one after the other
  const X = L.filter(q => q.ia !== q.ib), cost = (q, g) => len(sub(q.a, g)) + len(sub(q.b, g)), best = X.map(() => 1e9), open = []; for (let n = 0; n < 14; n++) { let g = null, s = 1e18; for (const x of c.gates) { let t = 0; X.forEach((q, i) => { t += min(best[i], cost(q, x)); }); if (t < s) { s = t; g = x; } } open.push(g); X.forEach((q, i) => { best[i] = min(best[i], cost(q, g)); }); }
  for (const q of L) {
    if (q.ia !== q.ib) { q.g = open.reduce((a, g) => (cost(q, g) < cost(q, a) ? g : a)); q.m = q.g; q.w = unit(out(q.g)).map(v => (q.ia ? v : -v)); continue; }
    const m = q.a.map((v, k) => (v + q.b[k]) / 2), o = out(m), h = up[0] * m[0] + up[1] * m[1] + up[2] * m[2]; let rise = q.ia ? 0 : max(.05, min(.16 * q.l + .05, lid - h)); q.m = m.map((v, k) => v + rise * up[k]); if (q.ia) q.m = q.m.map((v, k) => v - .10 * q.l * unit(o)[k]); q.w = q.d;
  }
  const H = c.reach, near = L.filter(q => !q.g); for (const q of near) q.m0 = q.m;
  for (let r = 0; r < 14; r++) { const N = near.map(q => { let W = 0; const m = [0, 0, 0], w = [0, 0, 0]; for (const p of near) { if (p.ia !== q.ia) continue; const dx = p.m[0] - q.m[0], dy = p.m[1] - q.m[1], dz = p.m[2] - q.m[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > 9 * H * H) continue; const u = p.d[0] * q.d[0] + p.d[1] * q.d[1] + p.d[2] * q.d[2], l = Math.log(p.l / q.l), k = u ** 4 * Math.exp(-d2 / (2 * H * H) - l * l / .5) * p.l; W += k; for (let c = 0; c < 3; c++) { m[c] += k * p.m[c]; w[c] += k * p.d[c] * Math.sign(u); } } return [m.map(v => v / W), unit(w)]; }); near.forEach((q, i) => { const pull = .75 * min(1, max(0, (q.l - .8) / 1.6)); { let e = q.m.map((v, k) => v + pull * (N[i][0][k] - v) - q.m0[k]), r = len(e), far = .22 * q.l; if (r > far) e = e.map(v => v * far / r); q.m = e.map((v, k) => v + q.m0[k]); } q.w = unit(q.d.map((v, k) => v * (1.02 - pull) + pull * N[i][1][k])); }); }
  const R = RNG(77); let cords = 0; for (const q of L) { const j = q.g ? .05 : .035 + .03 * q.l; q.m = q.m.map(v => v + j * (R() + R() - 1)); if (!q.ia && !q.ib) { const o = out(q.m), r = len(o), need = C[3] + .3; if (r < need) { const u = unit(o); q.m = q.m.map((v, k) => v + (need - r) * u[k] * (k === 1 ? tall : 1)); } } }
  { const seen = []; for (const q of near) if (!seen.some(p => len(sub(p, q.m)) < .3)) { seen.push(q.m); cords++; } } console.log(`${cell}: ${near.length} links gather in ${cords} places, ${X.length} go through ${open.length} gates`);
  return { m: L.flatMap(q => q.m), w: L.flatMap(q => q.w) };
}
const L = await liver();
{ // (the gates: places on the ball, the real pores' own where the file gives them)
  const [x, y, z, r] = L.ball, R = RNG(5), g = spread(64, 1.0, () => { const a = 2 * PI * R(), h = .12 + .86 * R(), q = sqrt(1 - h * h); return [x + r * q * cos(a), y + r * h, z + r * q * sin(a)]; }); L.gates = g; L.tall = 1; L.reach = .9;
}
const A = await airway(); A.reach = .7;
const i16 = (a, k) => Int16Array.from(a, v => { const q = Math.round(v * k); if (abs(q) > 32767) throw Error('too far out: ' + v); return q; });
// ---- the file: names by '|', home place, all places, held; links as the step from one partner to the next (a varint a link), their kinds; the drawn ones first by their number
const steps = []; let k = 0; for (let a = 0; a < N; a++) { let last = a; while (k < E.length && E[k][0] === a) { let d = E[k][1] - last; last = E[k][1]; k++; while (d > 127) { steps.push(d & 127 | 128); d >>= 7; } steps.push(d); } steps.push(0); }
const names = Buffer.from(who.map(p => P.sym[p]).join('|')), K = 1000, seats = (n, c, up, lid) => { const W = ways(n, c, up, lid); return { [n]: i16(c.seat.pos, K), [n + 'Via']: i16(W.m, K), [n + 'Run']: Int8Array.from(W.w, v => Math.round(127 * v)), [n + 'Gates']: i16(c.gates.flat(), K) }; };
S.write('net_map', { arrays: { names: new Uint8Array(names), home, own, all: Uint16Array.from(who, p => P.pl[p] & 8191), held, links: Uint8Array.from(steps), kinds: Uint8Array.from(E, e => e[2]), drawn: Uint32Array.from(take), ...seats('liver', L, [0, 1, 0], 1.7), liverMid: i16(L.seat.mid, K), ...seats('airway', A, [0, 0, 1], .9) },
  meta: { n: N, links: E.length + self, held: held.reduce((s, v) => s + v, 0), places: P.places, kinds: P.D.kinds, scale: 1 / K, liver: { ball: L.ball, tall: 1, up: [0, 1, 0], lid: 1.9 }, airway: { ball: A.ball, tall: A.tall, up: [0, 0, 1], lid: 1.4 } } });
