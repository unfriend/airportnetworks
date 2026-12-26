// data/atp.bin: human ATP synthase as it was measured (PDB 8H9S and its three other states), the membrane it stands in, its
// neighbours, the small molecules it works on, and the contacts between its parts. Lengths in nanometres.
//   FUTURE_SRC=<downloads> node packages/future/src/models/atp.mjs [--cache <folder> [--fresh <stage,...>]]        (about a minute; with a cache, less)
// Two frames. The machine's: y up the rotor's axis towards the head, x towards the side stalk, origin in the middle of the ring of
// eight; a positive turn about y is the way it turns when it makes ATP. The scene's: the same place, the machine turned by YAW about
// its axis (so that a stands at the ring's edge and not before it) and leaning by LEAN to the left, away from the ridge it stands on.
// The machine's parts are meshes, with the places of their outer atoms beside them (the set bends its light by the nearest one); a, and the
// 6.8PL before it, a second time with the wall before the protons' way taken off. What stands and drifts round the machine is one mesh of
// measured proteins, softer the fewer triangles they have. A lipid is a head (a place, a size, a colour, its light) and two tails (six places each).
// What each thing is made from, what is drawn by hand and what is weak: src/notes/atp.md.
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import { F, KEY, RADIUS, readCIF, readPDB, pick, molecule, gridSurface, story } from '../../../../tools/forms/models.mjs';
const { write, src } = story(import.meta.url);
import { clusters } from '../../../../tools/forms/leave.mjs';
const { dot, cross, sub, add, mul, norm, dist, clamp, mix, rng } = F, D2R = Math.PI / 180, arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CACHE = arg('--cache'), FRESH = (arg('--fresh') || '').split(','), kept = (name, make) => { if (!CACHE) return make(); const f = path.join(CACHE, 'atp-' + name + '.v8'); if (fs.existsSync(f) && !FRESH.includes(name)) return v8.deserialize(fs.readFileSync(f)); const t = Date.now(), r = make(); fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, v8.serialize(r)); console.log(`${name}: ${((Date.now() - t) / 1000).toFixed(0)} s`); return r; };
const YAW = 14 * D2R, LEAN = 8 * D2R;

// ================================================================ frames ==
// 8H9S's own frame: the ring's centre, the rotor's axis (the eight c subunits superposed on each other) and the way to the side stalk
const AXIS = { o: [164.76, 181.95, 254.72], x: [.99054, -.03082, .13373], y: [.13547, .06407, -.98871] }; AXIS.z = cross(AXIS.x, AXIS.y);
const toM = p => { const d = sub(p, AXIS.o); return [dot(d, AXIS.x) / 10, dot(d, AXIS.y) / 10, dot(d, AXIS.z) / 10]; };
const Q = { yaw: F.quatAxis([0, 1, 0], YAW), lean: F.quatAxis([0, 0, 1], LEAN) }; Q.scene = F.quatMul(Q.lean, Q.yaw);
const toS = p => F.quatRot(Q.scene, p), KEYM = F.quatRot(F.quatInv(Q.scene), KEY);
// the least-squares turn and shift that lay the points P on Q0 (Horn 1987: the largest eigenvector, by squaring)
function superpose(P, Q0) {
  const n = P.length, cp = [0, 0, 0], cq = [0, 0, 0], S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { cp[c] += P[i][c] / n; cq[c] += Q0[i][c] / n; }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) S[a][b] += (P[i][a] - cp[a]) * (Q0[i][b] - cq[b]);
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S; let M = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]];
  const up = M.flat().reduce((s, v) => s + Math.abs(v), 0); for (let i = 0; i < 4; i++) M[i][i] += up;
  for (let k = 0; k < 40; k++) { const m = M.map(r => [0, 1, 2, 3].map(j => r[0] * M[0][j] + r[1] * M[1][j] + r[2] * M[2][j] + r[3] * M[3][j])), big = Math.max(...m.flat().map(Math.abs)); M = m.map(r => r.map(v => v / big)); }
  const w = M.map(r => r[0] + .1 * (r[1] + r[2] + r[3])), l = Math.hypot(...w), q = [w[1] / l, w[2] / l, w[3] / l, w[0] / l], t = sub(cq, F.quatRot(q, cp)); return { q, t, f: p => add(F.quatRot(q, p), t) };
}

// ============================================================= what was measured ==
const STATE = ['8H9S', '8H9T', '8H9U', '8H9V'].map(k => readCIF(src(`atp/${k}.cif`)));
{ const a = STATE[0]; for (let i = 0; i < a.n; i++) { const p = toM([a.x[i], a.y[i], a.z[i]]); a.x[i] = 10 * p[0]; a.y[i] = 10 * p[1]; a.z[i] = 10 * p[2]; } }
const cas = (a, c) => { const m = new Map(); for (let i = 0; i < a.n; i++) if (a.chain[i] === c && a.name[i] === 'CA' && !a.het[i]) m.set(a.seq[i], [a.x[i], a.y[i], a.z[i]]); return m; };
const both = (A, B, ok = () => true) => { const P = [], R = []; for (const [k, p] of A) if (B.has(k) && ok(k)) { P.push(p); R.push(B.get(k)); } return [P, R]; };
// the other states laid on the first by what stands still in the membrane: a, protein 8, f
for (const a of STATE.slice(1)) { const P = [], R = []; for (const c of 'NQR') { const [p, r] = both(cas(a, c), cas(STATE[0], c)); P.push(...p); R.push(...r); } const s = superpose(P, R); for (let i = 0; i < a.n; i++) [a.x[i], a.y[i], a.z[i]] = s.f([a.x[i], a.y[i], a.z[i]]); }
const chain = (c, s = 0) => pick(STATE[s], i => STATE[s].chain[i] === c && !STATE[s].het[i]);
const middle = m => { let s = [0, 0, 0]; for (const p of m.values()) s = add(s, p); return mul(s, 1 / m.size); };
// which chain stands in a place of the head in each state (its letter follows the shape of its site, not the place)
const HERE = Object.fromEntries([...'ABCDEF'].map(c => [c, STATE.map(a => { const o = middle(cas(STATE[0], c)); return [...('ABC'.includes(c) ? 'ABC' : 'DEF')].map(k => [dist(middle(cas(a, k)), o), k]).sort((p, q) => p[0] - q[0])[0][1]; })]));
console.log('chains in the places of the head, state by state:', JSON.stringify(HERE));

// ============================================================== the proteins ==
// name (gene symbol), chain, triangles. J, the inhibitor, is left out: it only sits in a machine at rest
const PARTS = [
  ['ATP5F1A', 'B', 5100], ['ATP5F1B', 'D', 5000], ['ATPAF1', null, 1900], ['ATPAF2', null, 1900], ['ATP5F1C', 'G', 4800], ['ATP5F1D', 'H', 2100], ['ATP5F1E', 'I', 1000],
  ['ATP5PB', 'K', 4600], ['ATP5PO', 'O', 4000], ['MT-ATP6', 'N', 3900], ['ATP5MC1', '1', 1700], ['ATP5PF', 'L', 1700], ['ATP5PD', 'M', 3300], ['ATP5MJ', 'P', 800], ['MT-ATP8', 'Q', 1000], ['ATP5MF', 'R', 1500], ['ATP5MG', 'S', 1500], ['ATP5ME', 'T', 900],
];
const TRIM = { ATPAF1: 'pLDDT', ATPAF2: 'pLDDT' };
// the predicted shapes of the two helpers, without the ends the prediction is not sure of
const helper = s => { const a = readCIF(src(`dna/alphafold/${s}.cif`)), ok = new Set(); const ca = []; for (let i = 0; i < a.n; i++) if (a.name[i] === 'CA') ca.push([a.seq[i], a.b[i]]); let lo = ca.findIndex(c => c[1] > 72), hi = ca.length - 1; while (ca[hi][1] < 72) hi--; for (let i = lo; i <= hi; i++) if (ca[i][1] > 45) ok.add(ca[i][0]); return pick(a, i => ok.has(a.seq[i])); };
const atomsOf = Object.fromEntries(PARTS.map(([s, c]) => [s, c ? chain(c) : helper(s)]));
const others = c => pick(STATE[0], i => STATE[0].chain[i] !== c && STATE[0].chain[i] !== 'J' && !STATE[0].het[i]);
// baked light, and then every point against its neighbours: a point at the bottom of a sliver of a triangle is black by itself, and
// seen along the surface it is a black fleck. It is lifted towards the middle value of those round it (never darkened)
const lit = (m, o) => {
  F.light(m, o); const n = F.count(m), near = Array.from({ length: n }, () => new Set()); for (let i = 0; i < m.idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = m.idx[i + e], b = m.idx[i + (e + 1) % 3]; near[a].add(b); near[b].add(a); }
  for (const k of ['ao', 'sun']) if (m[k]) for (let q = 0; q < 2; q++) { const was = Float32Array.from(m[k]); for (let v = 0; v < n; v++) { const l = [...near[v]].map(j => was[j]).sort((x, y) => x - y); if (l.length > 2) { const mid = l[l.length >> 1]; if (was[v] < .8 * mid) m[k][v] = .8 * mid; } } }
  return m;
};
const grid = (a, C) => { const H = new Map(), key = (x, y, z) => Math.floor(x / C) + 4096 * (Math.floor(y / C) + 4096 * Math.floor(z / C)); for (let i = 0; i < a.n; i++) { const k = key(a.x[i], a.y[i], a.z[i]), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); } return (p, fn) => { for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (let h = -1; h < 2; h++) for (const i of H.get(key(p[0] + e * C, p[1] + f * C, p[2] + h * C)) || []) fn(i, (p[0] - a.x[i]) ** 2 + (p[1] - a.y[i]) ** 2 + (p[2] - a.z[i]) ** 2); }; };
// A chain's surface, soft atoms, thinned. Its colour is kept as a change of its role's colour (.5: none): each residue a little its own,
// the charged ones lighter, the greasy ones deeper, and a slow drift from one end of the chain to the other
const KIND = { ASP: 1, GLU: 1, LYS: 1.05, ARG: 1.05, HIS: .5, SER: .3, THR: .2, ASN: .4, GLN: .4, GLY: .1, PRO: 0, ALA: -.2, CYS: -.3, MET: -.5, VAL: -.6, ILE: -.7, LEU: -.7, PHE: -.8, TYR: -.4, TRP: -.8 };
const FINE = { ATP5MC1: 1.05, ATP5F1C: 1.15 };   // (the ring's helices and the shaft's two stay apart)
function toner(name, tris) {
  const a = atomsOf[name], r = rng(name.length * 7919 + tris), own = new Map(), lo = Math.min(...a.seq), hi = Math.max(...a.seq);
  return i => { const s = a.seq[i]; if (!own.has(s)) own.set(s, [r() - .5, r() - .5]); const [u, v] = own.get(s), k = KIND[a.res[i]] || 0, t = (s - lo) / (hi - lo) - .5, l = .5 * (1 + .10 * k + .16 * u + .05 * t); return [l * (1 + .05 * v + .10 * t), l, l * (1 - .05 * v - .12 * t + .03 * k)]; };
}
function protein(name, c, tris) {
  const a = atomsOf[name], tone = toner(name, tris);
  const fine = FINE[name] || 1.35, m = molecule(a, { cell: fine < 1.2 ? .9 : 1.1, blur: fine, col: tone }), near = c ? grid(others(c), 7) : null, hid = new Float32Array(m.near.length);
  if (near) for (let v = 0; v < hid.length; v++) { let b = 49; near(F.at(m.pos, v), (i, d) => { if (d < b) b = d; }); hid[v] = b < 16 ? 1 : b < 36 ? .4 : 0; }
  const skin = [...new Set(m.near)].sort((p, q) => p - q).map(i => [a.x[i] / 10, a.y[i] / 10, a.z[i] / 10]);
  const o = F.decimate(m, tris, (p, n, i) => 1 - .72 * hid[i], { paint: .001 }), k = clusters(o); k.patched = true; k.rough.fill(.5); return [F.scaled(k, .1), skin];
}
const MADE = kept('meshes', () => Object.fromEntries(PARTS.map(([s, c, t]) => [s, protein(s, c, t)]))), MESH = Object.fromEntries(Object.entries(MADE).map(([k, [m]]) => [k, m])), SKIN = Object.fromEntries(Object.entries(MADE).map(([k, [, s]]) => [k, s]));
for (const k in MESH) MESH[k].patched = true;
console.log('the proteins:', PARTS.map(([s]) => `${s} ${F.tris(MESH[s])} (${SKIN[s].length} atoms outside)`).join(', '));
const nm = m => new Map([...m].map(([k, p]) => [k, mul(p, .1)])), CA = (c, s = 0) => nm(cas(STATE[s], c)), rigid = (P, R, ok) => { const [p, r] = both(P, R, ok); return superpose(p, r); };
// how far each point of a mesh goes when its residues go from A to B (evened out over .5 nm)
function morph(m, A, B) {
  const L = []; for (const [k, p] of A) if (B.has(k)) L.push([p, sub(B.get(k), p)]); const n = F.count(m), o = new Float32Array(3 * n);
  for (let v = 0; v < n; v++) { const p = F.at(m.pos, v); let W = 1e-9; const s = [0, 0, 0]; for (const [q, d] of L) { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (e > 6) continue; const w = Math.exp(-e / .28); W += w; for (let k = 0; k < 3; k++) s[k] += w * d[k]; } for (let k = 0; k < 3; k++) o[3 * v + k] = s[k] / W; } return o;
}
const MOVE = 2.4, s8 = (m, D1, D2, free) => { const n = F.count(m), o = new Int8Array(8 * n); for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) { o[8 * v + k] = Math.round(127 * clamp((D1 ? D1[3 * v + k] : 0) / MOVE, -1, 1)); o[8 * v + 4 + k] = Math.round(127 * clamp((D2 ? D2[3 * v + k] : 0) / MOVE, -1, 1)); } } return o; };
// ---- the head: where each alpha and beta stands in the three states a third of a turn apart (the two substates of the third taken
// together), and how a beta changes: shape 0 holds ADP (chain D), shape 1 is open (E), shape 2 has made ATP (F)
const BARREL = k => k < 340, base = { A: CA('B'), B: CA('D') }, qmid = (a, b) => F.quatNorm(a.map((v, i) => v + b[i] * (a.reduce((s, w, j) => s + w * b[j], 0) < 0 ? -1 : 1)));
const pose = (c, s) => { const one = st => rigid('ABC'.includes(c) ? base.A : base.B, CA(HERE[c][st], st), BARREL); if (s < 2) { const r = one(s); return [...r.q, ...r.t]; } const p = one(2), q = one(3); return [...qmid(p.q, q.q), ...mul(add(p.t, q.t), .5)]; };
const HEAD = Object.fromEntries([...'ABCDEF'].map(c => [c, [0, 1, 2].map(s => pose(c, s))])), SHAPE = Object.fromEntries([...'DEF'].map(c => [c, [0, 1, 2].map(s => 'DEF'.indexOf(HERE[c][s]))]));
const shape = c => { const s = rigid(CA(c), base.B, BARREL); return new Map([...CA(c)].map(([k, p]) => [k, s.f(p)])); };
// ---- the side stalk bends with the head
const bend = c => [1, 2].map(s => (s === 1 ? CA(c, 1) : new Map([...CA(c, 2)].filter(([k]) => CA(c, 3).has(k)).map(([k, p]) => [k, mul(add(p, CA(c, 3).get(k)), .5)]))));
const MOVES = kept('moves', () => { const o = { ATP5F1B: s8(MESH.ATP5F1B, morph(MESH.ATP5F1B, base.B, shape('E')), morph(MESH.ATP5F1B, base.B, shape('F'))) }; for (const [s, c] of [['ATP5PB', 'K'], ['ATP5PF', 'L'], ['ATP5PD', 'M'], ['ATP5PO', 'O']]) { const [p, q] = bend(c); o[s] = s8(MESH[s], morph(MESH[s], CA(c), p), morph(MESH[s], CA(c), q)); } return o; });
// ---- the ring: one c, laid on the other seven
const RING = [...'12345678'].map(c => { const s = rigid(CA('1'), CA(c)); return [...s.q, ...s.t]; });
const at = (m, q) => F.moved ? { ...m, pos: Float64Array.from(m.pos), nrm: Float32Array.from(m.nrm) } : m;
const put = (m, q, t) => { const o = at(m); for (let i = 0; i < o.pos.length; i += 3) { const p = add(F.quatRot(q, [m.pos[i], m.pos[i + 1], m.pos[i + 2]]), t), n = F.quatRot(q, [m.nrm[i], m.nrm[i + 1], m.nrm[i + 2]]); for (let k = 0; k < 3; k++) { o.pos[i + k] = p[k]; o.nrm[i + k] = n[k]; } } for (const k of ['ao', 'sun', 'thick', 'col', 'rough']) o[k] = m[k].slice(); return o; };
const shaped = (m, mv, w1, w2) => { const o = at(m); for (let v = 0; v < o.pos.length / 3; v++) for (let k = 0; k < 3; k++) o.pos[3 * v + k] += MOVE / 127 * (w1 * mv[8 * v + k] + w2 * mv[8 * v + 4 + k]); return o; };
const I4 = [0, 0, 0, 1], O3 = [0, 0, 0], pq = p => [p.slice(0, 4), p.slice(4)];
// the whole machine as it stands in state 1: { name of the copy, mesh in the machine's frame }
const STILL = [...[...'ABC'].map(c => ['ATP5F1A', c, put(MESH.ATP5F1A, ...pq(HEAD[c][0]))]), ...[...'DEF'].map(c => ['ATP5F1B', c, put(shaped(MESH.ATP5F1B, MOVES.ATP5F1B, SHAPE[c][0] === 1 ? 1 : 0, SHAPE[c][0] === 2 ? 1 : 0), ...pq(HEAD[c][0]))]), ...PARTS.filter(([s, c]) => c && !'BDGHI1'.includes(c)).map(([s, c]) => [s, c, at(MESH[s])])];
const SPIN = [...['ATP5F1C', 'ATP5F1D', 'ATP5F1E'].map(s => [s, '', at(MESH[s])]), ...RING.map((r, i) => ['ATP5MC1', String(i + 1), put(MESH.ATP5MC1, ...pq(r))])];
console.log('the machine:', [...STILL, ...SPIN].reduce((s, e) => s + F.tris(e[2]), 0), 'triangles');

// ============================================================== the membrane ==
// The ridge of a fold, as rows of this enzyme make it (Hahn 2016, Jiko 2015: about 43 degrees an enzyme): across it (s, along the sheet
// from the ring) the sheet climbs to a round crest beyond the ring and falls away the same on the other side; along it (w, towards you)
// it runs on into the dark. Where the finished pairs stand, further back, they have bent it more sharply.
const RIDGE = -12 * D2R, EU = [Math.cos(RIDGE), Math.sin(RIDGE)], EW = [-Math.sin(RIDGE), Math.cos(RIDGE)], CREST = 5.6;   // (x, z) of the ways s and w
const PROF = [[34, 7], [58, 7.5]].map(([top, wide]) => {
  const S0 = -46, S1 = 58, d = .05, n = Math.round((S1 - S0) / d), z = Math.round(-S0 / d), U = new Float64Array(n + 1), Y = new Float64Array(n + 1), ang = s => { const q = s - CREST; return -top * Math.tanh(q / wide) * (1 - .45 * F.smooth(14, 44, Math.abs(q))) * D2R; };
  for (let i = z + 1; i <= n; i++) { const a = ang(S0 + (i - .5) * d); U[i] = U[i - 1] + d * Math.cos(a); Y[i] = Y[i - 1] + d * Math.sin(a); } for (let i = z - 1; i >= 0; i--) { const a = ang(S0 + (i + .5) * d); U[i] = U[i + 1] - d * Math.cos(a); Y[i] = Y[i + 1] - d * Math.sin(a); }
  return { ang, at: s => { const q = clamp((s - S0) / d, 0, n - 1e-6), i = Math.floor(q), f = q - i; return [U[i] + f * (U[i + 1] - U[i]), Y[i] + f * (Y[i + 1] - Y[i])]; } };
});
const MID = [toS([0, -.75, 0])[0], toS([0, -.75, 0])[1]], wave = F.noise3(41);
// a place in the sheet: s across, w along, h over its middle; it swells a little everywhere, and the crest wanders
const swell = (s, w) => { const far = F.smooth(4, 16, Math.hypot(Math.max(0, Math.abs(s - 2) - 5), Math.min(0, w + 4))); return 1.5 * far * wave(s * .055, w * .055, 1) + .26 * wave(s * .2, w * .2, 7) * (.3 + .7 * far); };
const curl = w => (w < 0 ? -.006 * w * w : 0), sharp = w => F.smooth(7, 26, -w);
const mid0 = (s, w) => { const k = sharp(w), a = PROF[0].at(s), b = PROF[1].at(s), u = mix(a[0], b[0], k) + curl(w), y = mix(a[1], b[1], k) + swell(s, w); return [MID[0] + u * EU[0] + w * EW[0], MID[1] + y, u * EU[1] + w * EW[1]]; };
const upAt = (s, w) => { const e = .25, a = sub(mid0(s + e, w), mid0(s - e, w)), b = sub(mid0(s, w + e), mid0(s, w - e)); return norm(cross(b, a)); };
const sheet = (s, w, h) => F.mad(mid0(s, w), upAt(s, w), h);
{ const u = upAt(0, 0), m = toS([-.258, .964, .067]); console.log('the sheet at the ring, its own up:', u.map(v => v.toFixed(2)).join(' '), ' measured round the whole foot (OPM):', m.map(v => v.toFixed(2)).join(' ')); }
// where it is cut open, towards you: straight through the foot of the machine, so that the ring and a stand in the cut as they stand in
// the sheet, half of them before it, and the lipids close up to them on either side
const rag = F.noise3(5), front = s => 1.15 + 1.7 * F.smooth(8, 26, -s) + 1.0 * F.smooth(14, 32, s) + .40 * rag(s * .14, 0, 2) + .24 * rag(s * .55, 3, 0) + .12 * rag(s * 1.7, 0, 9);
const EDGE = { s0: -40, s1: 50, back: -46 }, wall = (() => { const P = [], a = STATE[0]; for (let i = 0; i < a.n; i++) if (a.y[i] < 45 && a.chain[i] !== 'J' && !a.het[i]) P.push(mul(toS([a.x[i] / 10, a.y[i] / 10, a.z[i] / 10]), 10)); return { n: P.length, x: P.map(p => p[0]), y: P.map(p => p[1]), z: P.map(p => p[2]) }; })(), nearWall = grid(wall, 8);
const away = p => { let b = 64; nearWall(mul(p, 10), (i, d) => { if (d < b) b = d; }); return Math.sqrt(b) / 10; };   // (nm to the nearest atom of the machine, .8 at most)

// ---- what stands in the sheet further off: the rows of this enzyme along the ridge, in pairs whose heads lean apart (Strauss 2008), and
// on the flanks complexes I, III and IV of the breathing chain. Their feet keep the lipids off
const whole = pick(STATE[0], i => STATE[0].chain[i] !== 'J' && !STATE[0].het[i]), qa = F.quatAxis, qm = F.quatMul;
const opm = f => { const a = readPDB(src(`atp/crowd/opm_${f}.pdb`)), b = pick(a, i => !a.het[i] && a.res[i] !== 'DUM'), z = b.z; b.z = b.y; b.y = z.map(v => -v); return b; };
// (the machine's own other half: the two of a pair stand foot to foot; drawn a little further off than they are, so that both are seen)
const PARTNER = [15, -3.5], STAND = (() => {
  const l = [], r = rng(61), upright = (s, w, yaw) => { const u = upAt(s, w); return qm(F.quatFrom([0, 1, 0], u), qa([0, 1, 0], yaw)); };
  // (a pair: the second is the first turned half round about the crest's own up; the sheet's slope sets how far each leans out. l: how fine, dim: how much light)
  const one = (side, s, w, l0, dim) => { const u = upAt(s + (side ? -2.6 : 2.6), w), lean = F.quatFrom(norm([-.258, .964, .067]), [0, 1, 0]), face = (side ? Math.PI : 0) - RIDGE + .16 * (r() - .5), q = qm(F.quatFrom([0, 1, 0], u), qm(qa([0, 1, 0], face), lean)); l.push({ n: 'atp', at: F.mad(sheet(s, w, 0), u, .75 + .3 * (r() - .5)), q, k: l0, dim }); };
  one(1, PARTNER[0], PARTNER[1], 0, .35); [-27, -41.5].forEach((w, k) => { for (const side of [0, 1]) one(side, side ? 2 * CREST + .4 : -.4, w, 1 + k, [.60, .80][k]); });
  const put1 = (n, s, w, yaw) => l.push({ n, at: sheet(s, w, 0), q: upright(s, w, yaw), k: 0, dim: .5 });
  put1('ci', -19, -19, 2.5); put1('ciii', -31, -10, .7); put1('ciii', 30, -14, 2.1); return l;
})();
const FEET = (() => { const P = [], kinds = { atp: null, ci: opm('5xtd'), ciii: opm('5xte'), civ: opm('5z62') }; for (const e of STAND) { const a = kinds[e.n]; if (!a) { for (let i = 0; i < whole.n; i += 3) if (whole.y[i] < 40) P.push(mul(add(F.quatRot(e.q, [whole.x[i] / 10, whole.y[i] / 10, whole.z[i] / 10]), e.at), 10)); } else for (let i = 0; i < a.n; i += 4) if (Math.abs(a.y[i]) < 32) P.push(mul(add(F.quatRot(e.q, [a.x[i] / 10, a.y[i] / 10, a.z[i] / 10]), e.at), 10)); } return { n: P.length, x: P.map(p => p[0]), y: P.map(p => p[1]), z: P.map(p => p[2]) }; })(), nearFeet = grid(FEET, 9);
const clear = p => { let b = 81; nearFeet(mul(p, 10), (i, d) => { if (d < b) b = d; }); return Math.sqrt(b) / 10; };

// ---- where each lipid stands: scattered, never two too close, wider apart far off; those at the cut settle with their tails
const LIPIDS = kept('lipids', () => {
  const r = rng(2024), G0 = .70, seeds = [];
  for (const side of [1, -1]) {
    const gap = (s, w) => { const d = Math.hypot(Math.max(0, Math.abs(s - 3) - 13), Math.min(0, w + 7)); return G0 * (side > 0 ? 1 + .42 * F.smooth(0, 30, d) : 1 + .75 * F.smooth(2.4, 5, front(clamp(s, -20, 20)) - w) + .3 * F.smooth(5, 30, d)); };
    const C = G0, G = new Map(), key = (s, w) => Math.floor(s / C) + 5000 * Math.floor(w / C), list = [], free = (s, w, g) => { const i = Math.floor(s / C), j = Math.floor(w / C), m = Math.ceil(g / C) + 1; for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (const q of G.get(i + a + 5000 * (j + b)) || []) if ((q[0] - s) ** 2 + (q[1] - w) ** 2 < Math.min(g, q[2]) ** 2) return false; return true; };
    const ok = (s, w) => { if (s < EDGE.s0 || s > EDGE.s1 || w < EDGE.back || w > front(s)) return false; const p2 = sheet(s, w, side * 2.1), p1 = sheet(s, w, side * 1.3), p0 = sheet(s, w, side * .6); return away(p2) > .42 && away(p1) > .46 && away(p0) > .40 && clear(p1) > .7 && clear(p2) > .55; };
    const put = q => { const k = key(q[0], q[1]); if (!G.has(k)) G.set(k, []); G.get(k).push(q); list.push(q); go.push(q); }, go = []; put([-12, -6, G0]);
    while (go.length) { const i = Math.floor(r() * go.length), p = go[i]; let got = false; for (let k = 0; k < 26; k++) { const a = r() * F.TAU, d = p[2] * (1 + .45 * r()), s = p[0] + d * Math.cos(a), w = p[1] + d * Math.sin(a), g = gap(s, w); if (free(s, w, g) && ok(s, w)) { put([s, w, g]); got = true; break; } } if (!got) { go[i] = go[go.length - 1]; go.pop(); } }
    for (const q of list) seeds.push([...q, side]);
  }
  // fourteen beads a lipid while they settle: two in the head, two under it, two tails of five
  const B = 14, L = seeds.map(([s, w, gap, side]) => ({ s, w, gap, side, deep: front(s) - w, rise: .15 * (r() + r() + r() - 1.5), sort: r() })); for (const l of L) l.full = l.deep < 3.1 && l.s > -30 && l.s < 36;
  const full = L.filter(l => l.full), N = full.length * B, X = new Float64Array(3 * N), goal = new Float64Array(3 * N), up = new Float64Array(3 * full.length), rad = [2.5, 2.5, 2.1, 2.1, ...Array(10).fill(1.95)], H0 = [2.24, 2.05, 1.62, 1.62, 1.3, 1.0, .7, .4, .12, 1.3, 1.0, .7, .4, .12];
  full.forEach((l, i) => { const n = mul(upAt(l.s, l.w), l.side); up.set(n, 3 * i); const [e, f] = F.onb(n), t = r() * F.TAU, dx = add(mul(e, Math.cos(t)), mul(f, Math.sin(t))); for (let k = 0; k < B; k++) { const off = k === 0 ? .4 : k < 2 ? 0 : (k === 2 || (k > 3 && k < 9) ? -.24 : .24), p = add(add(sheet(l.s, l.w, l.side * (H0[k] + (k < 4 ? l.rise : 0))), mul(dx, off)), [.05 * (r() - .5), .05 * (r() - .5), .05 * (r() - .5)]); for (let c = 0; c < 3; c++) { X[3 * (i * B + k) + c] = 10 * p[c]; goal[3 * (i * B + k) + c] = 10 * p[c]; } } });
  const BOND = [[0, 1, 4.4], [1, 2, 4.4], [1, 3, 4.6], [2, 3, 4.0], [2, 4, 3.8], [4, 5, 4], [5, 6, 4], [6, 7, 4], [7, 8, 4], [3, 9, 3.8], [9, 10, 4], [10, 11, 4], [11, 12, 4], [12, 13, 4]], KEEP = [[2, 5], [4, 6], [5, 7], [6, 8], [3, 10], [9, 11], [10, 12], [11, 13]];
  const pull = (a, b, d, only) => { let e = 0; const v = [0, 0, 0]; for (let c = 0; c < 3; c++) { v[c] = X[3 * b + c] - X[3 * a + c]; e += v[c] * v[c]; } e = Math.sqrt(e) || 1e-6; if (only && e > d) return; const k = .5 * (e - d) / e; for (let c = 0; c < 3; c++) { X[3 * a + c] += k * v[c]; X[3 * b + c] -= k * v[c]; } };
  const TURNS = 260; for (let it = 0; it < TURNS; it++) {
    const heat = 1.15 * (1 - it / TURNS) ** 1.4; for (let i = 0; i < N; i++) { const k = i % B, l = Math.floor(i / B); for (let c = 0; c < 3; c++) { if (k > 3) X[3 * i + c] += heat * (r() + r() + r() - 1.5) * .9 + .022 * (goal[3 * i + c] - X[3 * i + c]); else X[3 * i + c] += (k === 0 ? .02 : .12) * (goal[3 * i + c] - X[3 * i + c]) + (k === 0 ? heat * (r() - .5) : 0); }
      if (k > 3) { let h = 0; for (let c = 0; c < 3; c++) h += (X[3 * i + c] - goal[3 * (l * B + 1) + c]) * up[3 * l + c]; h += 20.5; const e = h < -4 ? -4 - h : h > 14 ? 14 - h : 0; if (e) for (let c = 0; c < 3; c++) X[3 * i + c] += .5 * e * up[3 * l + c]; } }
    for (let q = 0; q < 2; q++) for (let l = 0; l < full.length; l++) { for (const [a, b, d] of BOND) pull(l * B + a, l * B + b, d); for (const [a, b] of KEEP) pull(l * B + a, l * B + b, 5.6, true); }
    const at = c => Array.from({ length: N }, (e, i) => X[3 * i + c]), g = grid({ n: N, x: at(0), y: at(1), z: at(2) }, 5.2);
    for (let i = 0; i < N; i++) { const p = [X[3 * i], X[3 * i + 1], X[3 * i + 2]], k = i % B, l = Math.floor(i / B); g(p, j => { if (j <= i || (Math.floor(j / B) === l && Math.abs((j % B) - k) < 3)) return; const d = rad[k] + rad[j % B]; let e = 0; for (let c = 0; c < 3; c++) e += (X[3 * j + c] - X[3 * i + c]) ** 2; if (e > d * d) return; pull(i, j, d, true); }); nearWall(p, (j, d) => { const m = rad[k] + 1.9; if (d > m * m) return; const e = Math.sqrt(d) || 1e-6, f = .8 * (m - e) / e; X[3 * i] += f * (p[0] - wall.x[j]); X[3 * i + 1] += f * (p[1] - wall.y[j]); X[3 * i + 2] += f * (p[2] - wall.z[j]); }); }
  }
  full.forEach((l, i) => { l.pts = Array.from({ length: B }, (e, k) => [0, 1, 2].map(c => X[3 * (i * B + k) + c] / 10)); });
  console.log(`${L.length} lipids, ${full.length} of them settled with their tails`); return L;
});

// ================================================================= the beads ==
// { p, r, c: which colour, up: the way it faces (for its light), id, dim: how much of its light is left, deep in the cut }: the heads. A tail
// is six places from under the head to the middle of the sheet: { P, c, up, id, dim }, drawn as one round strand
const PAL = [/* the end of a head */ '#8a8679', '#7d8078', '#93897a', '#757a76', '#83796a', /* 5, 6: its phosphate */ '#8a6a50', '#77604f', /* 7: where the tails begin */ '#6f6252', /* 8 to 12: tails */ '#7c6d57', '#6c604f', '#887860', '#62584a', '#756650'];
const BEADS = [], TAILS = [], bead = (p, r, c, up, id = 0, dim = 1) => BEADS.push({ p, r, c, up, id, dim }), patch = F.noise3(77);
{
  const r = rng(99); let own = 0, one = 0;
  LIPIDS.forEach((l, id) => {
    const u = mul(upAt(l.s, l.w), l.side), j = () => .9 + .2 * r(), q = patch(l.s * .16, l.w * .16, l.side) * 1.6 + l.sort * 2.6, h = q < .55 ? 1 : q < 1.1 ? 3 : q < 1.75 ? 0 : q < 2.3 ? 4 : 2, ph = l.sort * 7 % 1 < .6 ? 5 : 6;   // (like heads stand together in loose patches)
    // (a head is one draw: three atoms' groups and its phosphate, which the set lays out round its middle, each head in its own way)
    if (l.full && l.deep < 2.5) {   // at the cut: the head, where the tails begin, two tails
      own++; const P = l.pts, d = norm(sub(P[0], P[1])), deep = 1 - .5 * clamp((l.deep + .2) / 2.4);
      bead(F.mad(P[0], d, .04), .40 * j(), h, u, id); bead(F.mix3(P[1], P[2], .6), .17, 7, u, id, .8); bead(F.mix3(P[1], P[3], .6), .17, 7, u, id, .8);
      for (const w of [[2, 4, 5, 6, 7, 8], [3, 9, 10, 11, 12, 13]]) TAILS.push({ P: w.map((k, i) => (i ? P[k] : F.mix3(P[1], P[k], .45))), c: 8 + Math.floor(5 * r()), up: norm([EW[0], .15 * l.side, EW[1]]), id, dim: deep });
    } else { one++; bead(sheet(l.s, l.w, l.side * (2.06 + 1.6 * l.rise)), .485 * (l.gap / .70) * (.86 + .28 * r()), h, u, id); }
  });
  console.log(`${own} lipids at the cut with their tails, ${one} of which only the head is seen: ${BEADS.length} beads, ${TAILS.length} tails`);
}

// ================================================================ what is round it ==
// Everything that is not this machine, as measured too: its other half and the rows of its like, complexes I, III and IV in the sheet, and
// what drifts in the matrix and under the sheet. Each a soft surface of the measured atoms, coarser the further off it stands, in quiet tones
// soft atoms (as in molecule(), tools/forms/models.mjs) as a picture in space: the logarithm of how much of them is there
const cloud = (a, cell, blur, iso = .42) => {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.n; i++) [a.x[i], a.y[i], a.z[i]].forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); const pad = 4 + 3 * blur, o = lo.map(v => v - pad), n = hi.map((v, k) => Math.ceil((v + pad - o[k]) / cell) + 1), g = new Float32Array(n[0] * n[1] * n[2]), s2 = 1 / (2 * blur * blur);
  for (let q = 0; q < a.n; q++) { const r0 = RADIUS[a.el[q]] || 1.7, w = Math.exp(r0 * r0 * s2) * iso, R = Math.sqrt(Math.log(w / 1e-3) / s2), p = [a.x[q], a.y[q], a.z[q]], P = p.map((v, k) => Math.max(0, Math.ceil((v - R - o[k]) / cell))), B = p.map((v, k) => Math.min(n[k] - 1, Math.floor((v + R - o[k]) / cell))); for (let k = P[2]; k <= B[2]; k++) for (let j = P[1]; j <= B[1]; j++) for (let i = P[0]; i <= B[0]; i++) { const d = (o[0] + i * cell - p[0]) ** 2 + (o[1] + j * cell - p[1]) ** 2 + (o[2] + k * cell - p[2]) ** 2; if (d < R * R) g[i + n[0] * (j + n[1] * k)] += w * Math.exp(-d * s2); } }
  for (let i = 0; i < g.length; i++) g[i] = g[i] > 0 ? Math.log(g[i] / iso + 1e-6) : -14; return { g, n, o, cell };
};
// (what has few triangles is made softer first, so that they can follow it; each of its corners then faces as the fine surface round it does on the whole)
const soft = (a, blur, tones, t, weight) => {
  const g = cloud(a, Math.min(3.2, .8 * blur + .4), blur), x = 2 / blur, m = gridSurface(g.g, g.n, g.o, g.cell, Math.max(0, Math.log(.055 * 15.75 * blur ** 3 * .5 * Math.exp(-.717 * x - .416 * x * x)))), M = F.count(m), by = grid(a, 9); let area = 0;   // (its skin two Angstrom off the outer atoms' middles, however soft it is)
  for (let v = 0; v < M; v++) { const c = [0, 0, 0]; let W = 0; by(F.at(m.pos, v), (i, d) => { const w = Math.exp(-d / 14), t = tones(a.chain[i]); W += w; for (let e = 0; e < 3; e++) c[e] += w * t[e]; }); for (let e = 0; e < 3; e++) m.col[3 * v + e] = W ? c[e] / W : .1; }
  for (let f = 0; f < m.idx.length; f += 3) { const [p, q, r] = [0, 1, 2].map(e => F.at(m.pos, m.idx[f + e])); area += .5 * Math.hypot(...cross(sub(q, p), sub(r, p))); }
  const k = clusters(F.decimate(m, t, weight)), N = F.count(m), R = .75 * Math.sqrt(area / t * 2.3), near = grid({ n: N, x: { length: N }, y: 0, z: 0, ...Object.fromEntries('xyz'.split('').map((c, e) => [c, Array.from({ length: N }, (q, v) => m.pos[3 * v + e])])) }, R);
  for (let v = 0; v < F.count(k); v++) { const n0 = F.at(k.nrm, v), n = [0, 0, 0], c = [0, 0, 0]; let W = 0; near(F.at(k.pos, v), (i, d) => { if (d > R * R) return; const w = Math.exp(-2.2 * d / (R * R)), u = F.at(m.nrm, i); if (dot(u, n0) < -.2) return; W += w; for (let e = 0; e < 3; e++) { n[e] += w * u[e]; c[e] += w * m.col[3 * i + e]; } }); if (W > 0 && Math.hypot(...n) > 1e-3) { const u = norm(n); for (let e = 0; e < 3; e++) { k.nrm[3 * v + e] = u[e]; k.col[3 * v + e] = c[e] / W; } } }
  k.patched = true; k.rough.fill(.62); return F.scaled(k, .1);
};
const shades = L => { const m = new Map(); let k = 0; return c => { if (!m.has(c)) m.set(c, F.lin(L[(k++ * 5) % L.length])); return m.get(c); }; };
const ROLES = { A: '#8d766a', D: '#74463a', G: '#5f6c80', H: '#6b7580', c0: '#4b5c72', c1: '#71808f', K: '#8b7b5f', O: '#7e6647', L: '#77694f', M: '#83755a', N: '#6f6a7d', s: '#5f5c59' }, roleOf = c => F.lin('ABC'.includes(c) ? ROLES.A : 'DEF'.includes(c) ? ROLES.D : +c ? (+c % 2 ? ROLES.c1 : ROLES.c0) : ROLES[c === 'I' ? 'H' : c] || ROLES.s);
const SOFTS = kept('softs', () => {
  const free = (f, chains, tris, blur, tone) => { const a = readCIF(src('atp/crowd/' + f)), b = pick(a, i => !a.het[i] && chains.includes(a.chain[i])); for (const k of 'xyz') { let m = 0; for (let i = 0; i < b.n; i++) m += b[k][i] / b.n; b[k] = b[k].map(v => v - m); } return [soft(b, blur, shades(tone), tris)]; };
  return { atp: [[6500, 2.5], [3500, 2.6], [1600, 3.6]].map(([t, b], i) => soft(whole, b, roleOf, t, i ? undefined : p => (p[1] < 34 ? 16 : 1))), ci: [soft(opm('5xtd'), 4.0, shades(['#59646d', '#4b5660', '#636a68', '#545a66']), 2300)], ciii: [soft(opm('5xte'), 3.6, shades(['#6b5d54', '#5b5048', '#66584a']), 1500)], civ: [soft(opm('5z62'), 3.4, shades(['#61645a', '#515549', '#5b5f5f']), 1200)],
    mdh2: free('2DFD.cif', 'AB', 1000, 2.6, ['#6f6a5c', '#625f56']), dld: free('1ZMD.cif', 'AB', 1300, 2.8, ['#566465', '#4d5a5e']), cs: free('5UZQ.cif', 'A', 800, 2.6, ['#73614f']), aco2: free('1ACO.cif', 'A', 1000, 2.6, ['#5b6270']), cycs: free('3ZCF.cif', 'A', 400, 2.2, ['#66493f']) };
});
// what drifts, to scale: [which, x, y, z]
const DRIFT = [['mdh2', -25, 18, -17, .46], ['dld', -34, 27, -34, .7], ['cs', 27, 25, -24, .55], ['aco2', -11, 31, -36, .7], ['mdh2', 14, 33, -44, .7], ['dld', 43, 13, -34, .7], ['cs', 4, 40, -34, .7], ['aco2', 41, 30, -26, .55], ['cycs', -9, -12, -5, .42], ['cycs', 13, -13, -12, .46], ['cycs', 2, -17, -15, .46], ['cycs', -3, -22, -26, .7]];
const balls = list => { const P = [], I = [], D = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], T = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]; for (const b of list) { const f = P.length / 3; for (const d of D) P.push(...F.mad(b.p, d, 1.12 * b.r)); for (const t of T) I.push(...t.map(i => i + f)); } return F.mesh(P, I); };
// (all of them in one mesh, each about its own middle; aKind's first number says whose it is)
const NEARBY = [...STAND.map(e => ({ n: e.n, at: e.at, q: e.q, k: Math.min(e.k, SOFTS[e.n].length - 1), dim: e.dim, still: 1 })), ...DRIFT.map(([n, x, y, z, dim], j) => ({ n, at: [x, y, z], q: F.quatNorm([Math.sin(j * 2.1), Math.cos(j * 1.3), Math.sin(j * 3.7 + 1), .9]), k: 0, dim, still: 0 }))];
const AROUND = kept('around', () => {
  const L = NEARBY.map(e => put(SOFTS[e.n][e.k], e.q, e.at)), still = F.bvh([...L.filter((m, i) => NEARBY[i].still), balls(BEADS.filter(b => Math.hypot(b.p[0], b.p[2]) < 60))]);
  L.forEach((m, i) => { lit(m, { reach: 5, rays: 48, sun: KEY, spread: 16, skin: .05, ...(NEARBY[i].still ? { bvh: still } : {}) }); for (let v = 0; v < m.pos.length; v++) m.pos[v] -= NEARBY[i].at[v % 3]; });
  const m = F.merge(L, { part: true }); m.kinds = true; m.patched = true; return m;
}); AROUND.kinds = AROUND.patched = true;
console.log('round it:', F.tris(AROUND), 'triangles,', NEARBY.map(e => e.n + ' ' + F.tris(SOFTS[e.n][e.k])).join(', '));

// ---- the sheet's dark middle, seen only between the lipids: a surface under the heads of either side, closed where it is cut
const FLOOR = kept('floor', () => {
  const P = [], N = [], I = [], C = F.lin('#43392c'), id = new Map(), ds = 1.9, dw = 1.9, I0 = Math.ceil(EDGE.s0 / ds), I1 = Math.floor(EDGE.s1 / ds), J1 = 4, J0 = Math.ceil((EDGE.back + 1) / dw), in1 = (s, w) => w < front(s) - 2.1, pt = (i, j, side) => { const k = i + ',' + j + ',' + side; if (id.has(k)) return id.get(k); const s = i * ds, w = Math.min(j * dw, front(s) - 2.1), u = mul(upAt(s, w), side), p = sheet(s, w, 1.5 * side); id.set(k, P.length / 3); P.push(...p); N.push(...u); return P.length / 3 - 1; };
  const has = (i, j) => { const s = (i + .5) * ds, w = (j + .5) * dw; if (!in1(s, j * dw)) return false; for (const h of [-1.5, 0, 1.5]) { const p = sheet(s, Math.min(w, front(s) - 2.1), h); if (away(p) < .75 || clear(p) < .85) return false; } return true; };
  for (let j = J0; j <= J1; j++) for (let i = I0; i < I1; i++) if (has(i, j)) { for (const e of [1, -1]) { const a = pt(i, j, e), b = pt(i + 1, j, e), c = pt(i + 1, j + 1, e), d = pt(i, j + 1, e); if (e > 0) I.push(a, d, c, a, c, b); else I.push(a, c, d, a, b, c); }
    for (const [x, y, p, q] of [[i, j + 1, [i, j + 1], [i + 1, j + 1]], [i, j - 1, [i + 1, j], [i, j]], [i + 1, j, [i + 1, j + 1], [i + 1, j]], [i - 1, j, [i, j], [i, j + 1]]]) if (!has(x, y)) { const v = [pt(...p, 1), pt(...q, 1), pt(...q, -1), pt(...p, -1)].map(k => { const g = [P[3 * k], P[3 * k + 1], P[3 * k + 2]]; P.push(...g); N.push(0, 0, 0); return P.length / 3 - 1; }), f = norm(cross(sub(F.at(P, v[2]), F.at(P, v[0])), sub(F.at(P, v[1]), F.at(P, v[0])))); for (const k of v) for (let c = 0; c < 3; c++) N[3 * k + c] = f[c]; I.push(v[0], v[2], v[1], v[0], v[3], v[2]); } }
  const m = F.mesh(P, I, { nrm: N }); for (let v = 0; v < F.count(m); v++) for (let c = 0; c < 3; c++) m.col[3 * v + c] = C[c]; m.rough.fill(.9); return m;
}); FLOOR.patched = true;
console.log('the dark middle:', F.tris(FLOOR), 'triangles');

// ================================================== the light that stands on them ==
// (in the scene's frame, so that the key light is the studio's: the machine is turned into it). Where two parts meet a seam is left darker
const inScene = m => put(m, Q.scene, O3), REACH = 4.6, SOFT = { reach: REACH, rays: 72, sun: KEY, spread: 16, skin: .03 };
const bytes = (m, k = null, o = new Uint8Array(2 * F.count(m)), at0 = 0, step = 2) => { for (let v = 0; v < F.count(m); v++) { const s = k ? k[v] : 1; o[at0 + step * v] = Math.round(255 * clamp(m.ao[v] * s)); o[at0 + step * v + 1] = Math.round(255 * clamp(m.sun[v] * (.4 + .6 * s))); } return o; };
const nearIn = b => Math.hypot(b.p[0], b.p[2]) < 15, along = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
const STRANDS = TAILS.flatMap(t => [0, .2, .4, .6, .8, 1].map(k => ({ p: along(t.P, k), r: .17 }))), SHEET = balls([...BEADS.filter(nearIn), ...STRANDS.filter(nearIn)]);
const BAKE = kept('bake', () => {
  const still = STILL.map(e => inScene(e[2])), spin = SPIN.map(e => inScene(e[2])), all = F.bvh([...still, ...spin, FLOOR, SHEET]), o = {};
  const a = whole, g = grid(a, 9), seam = (m, c) => { const k = new Float32Array(F.count(m)); for (let v = 0; v < k.length; v++) { let b = 81; g(mul(F.at(m.pos, v), 10), (i, d) => { if (a.chain[i] !== c && d < b) b = d; }); k[v] = .34 + .66 * F.smooth(2.4, 7.5, Math.sqrt(b)); } return k; };
  still.forEach((m, i) => { lit(m, { ...SOFT, bvh: all }); o[STILL[i][1]] = bytes(m, seam(STILL[i][2], STILL[i][1])); });
  // the ring's eight places, and what hangs on it at each eighth of a turn: the shade that falls on the rotor stands still while it turns
  spin.forEach((m, i) => { if (SPIN[i][1]) { lit(m, { ...SOFT, bvh: all }); o['c' + SPIN[i][1]] = bytes(m, seam(SPIN[i][2], SPIN[i][1])); } });
  const own = SPIN.slice(0, 3).map((e, i) => seam(e[2], 'GHI'[i]));
  for (let k = 0; k < 8; k++) { const q = F.quatMul(Q.scene, F.quatAxis([0, 1, 0], k * F.TAU / 8)), s = SPIN.map(e => put(e[2], q, O3)), b = F.bvh([...still, ...s, FLOOR, SHEET]); for (let i = 0; i < 3; i++) { lit(s[i], { ...SOFT, bvh: b }); const n = SPIN[i][0]; o[n] = bytes(s[i], own[i], o[n] || new Uint8Array(16 * F.count(s[i])), 2 * k, 16); } }
  return o;
});
// each head's light, and a tail's at its top, its middle and its end, over the whole ball of directions
const GLOW = kept('beadlight', () => {
  const still = STILL.map(e => inScene(e[2])), spin = SPIN.map(e => inScene(e[2])), placed = F.clone(AROUND), D = F.golden(44), cone = F.golden(300).filter(d => dot(d, KEY) > .97), nt = TAILS.length, head = new Uint8Array(2 * BEADS.length), tail = new Uint8Array(4 * nt);
  for (let v = 0; v < F.count(placed); v++) { const e = NEARBY[placed.kind[4 * v]]; for (let k = 0; k < 3; k++) placed.pos[3 * v + k] += e.still ? e.at[k] : 1e4; }
  const B = F.bvh([...still, ...spin, FLOOR, placed, balls([...BEADS, ...STRANDS])]), b8 = v => Math.round(255 * clamp(v)), at = (p, r, R) => { let free = 0, sun = 0; for (const d of D) { const t = B.ray(...F.mad(p, d, 1.25 * r), ...d, R, false); free += t < R ? (t / R) ** 2 : 1; } for (const d of cone) if (!B.hit(F.mad(p, d, 1.25 * r), d, 60)) sun++; return [free / D.length, sun / cone.length]; };
  BEADS.forEach((b, i) => { const [o, k] = at(b.p, b.r, 3.2); head[2 * i] = b8(1.75 * o * b.dim); head[2 * i + 1] = b8(1.15 * k * b.dim); });
  TAILS.forEach((t, i) => { let k = 0; [.08, .5, .95].forEach((e, j) => { const [o, z] = at(along(t.P, e), .2, 3.2); tail[4 * i + j] = b8(2.1 * o * t.dim); k += z / 3; }); tail[4 * i + 3] = b8(1.2 * k * t.dim); });
  return { head, tail };
});
{ const m = F.clone(FLOOR); lit(m, { ...SOFT, reach: 3, bvh: F.bvh([...STILL.map(e => inScene(e[2])), ...SPIN.map(e => inScene(e[2])), FLOOR]) }); FLOOR.ao = m.ao; FLOOR.sun = m.sun; }

// ================================================ the thirteen, as they stand in the hall ==
// each turned with its longest side up and its broad side to you, as large as fits its place (sizes drawn together: length to the .62);
// the light in its own mesh is baked for that pose, alone
const HALLTURN = F.quatMul(Q.lean, F.quatAxis([0, 1, 0], -22 * D2R)), HALL = {}; for (const [s] of PARTS) {   // (HALLTURN: which of its two broad sides a part shows, as the hall was first hung)
  const m = MESH[s], n = F.count(m); let c = [0, 0, 0]; for (let i = 0; i < n; i++) c = add(c, mul(F.at(m.pos, i), 1 / n)); const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) { const d = sub(F.at(m.pos, i), c); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b] / n; }
  const turn = v => C.map(r => dot(r, v)); let e1 = [.3, 1, .2]; for (let k = 0; k < 200; k++) e1 = norm(turn(e1)); let e2 = norm(cross(e1, [.2, .1, 1])); for (let k = 0; k < 200; k++) { e2 = turn(e2); e2 = norm(sub(e2, mul(e1, dot(e1, e2)))); } if (e1[1] < 0) e1 = mul(e1, -1); if (F.quatRot(HALLTURN, e2)[0] < 0) e2 = mul(e2, -1); const e3 = cross(e2, e1).map(v => -v);
  const lean = { ATP5PB: -13, ATP5F1C: 9, ATP5MC1: 7, ATP5F1B: -5, ATP5F1A: 5, 'MT-ATP6': 24, ATP5PO: -10, ATPAF1: 8, ATPAF2: -9 }[s] || 0, q0 = F.quatInv(F.quatBasis(e2, e1, e3)), q = F.quatNorm(F.quatMul(F.quatAxis([0, 0, 1], lean * D2R), q0));
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) { const p = F.quatRot(q, sub(F.at(m.pos, i), c)); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }
  const size = hi.map((v, k) => v - lo[k]), L = Math.max(...size), scale = Math.min(.385 * (L / 10) ** .55 / L, .405 / size[0], .43 / size[1]), ctr = add(c, F.quatRot(F.quatInv(q), mul(add(lo, hi), .5)));
  HALL[s] = { q, c: ctr, scale, size: size.map(v => v * scale) };
}
const ALONE = kept('alonebake', () => Object.fromEntries(PARTS.map(([s]) => { const m = F.clone(MESH[s]); lit(m, { reach: REACH, rays: 64, spread: 16, skin: .03, thick: .8, sun: F.quatRot(F.quatInv(HALL[s].q), KEY) }); return [s, [m.ao, m.sun, m.thick]]; }))); for (const s in ALONE) [MESH[s].ao, MESH[s].sun, MESH[s].thick] = ALONE[s];

// ===================================================== where the parts touch ==
// every pair of residues of two chains nearer than .5 nm in state 1, counted for each pair of chains: what a link of its network stands for
const COPY = ['A', 'B', 'C', 'D', 'E', 'F', 'af1', 'af2', 'G', 'H', 'I', 'K', 'O', 'N', '1', '2', '3', '4', '5', '6', '7', '8', 'L', 'M', 'P', 'Q', 'R', 'S', 'T'];
const TIES = kept('ties', () => {
  const a = pick(STATE[0], i => STATE[0].chain[i] !== 'J' && !STATE[0].het[i]), g = grid(a, 5), pairs = new Map(), seen = new Set();
  for (let i = 0; i < a.n; i++) g([a.x[i], a.y[i], a.z[i]], (j, d) => { if (d > 25 || a.chain[j] <= a.chain[i]) return; const k = a.chain[i] + a.chain[j], r = k + a.seq[i] + '/' + a.seq[j]; if (seen.has(r)) return; seen.add(r); pairs.set(k, (pairs.get(k) || 0) + 1); });
  const list = [...pairs].filter(e => e[1] > 3); console.log(`${seen.size} pairs of residues touch, in ${list.length} pairs of chains`); return { list };
});

// the middle of each part, as a node of the network: the residue nearest to the mean of all its residues (a long bent one's mean lies beside it)
const MIDDLE = Object.fromEntries(PARTS.map(([s]) => { const a = atomsOf[s], P = []; for (let i = 0; i < a.n; i++) if (a.name[i] === 'CA') P.push([a.x[i] / 10, a.y[i] / 10, a.z[i] / 10]); const m = mul(P.reduce((q, p) => add(q, p), [0, 0, 0]), 1 / P.length); return [s, F.mix3(m, P.sort((p, q) => dist(p, m) - dist(q, m))[0], .7)]; }));

// ============================================================ what it works on ==
// ATP, ADP and phosphate atom by atom: [x, y, z, which element]; the site of each beta, and the way out of it when it is open: the
// direction with the most room round it, tried out on the atoms
const EL = 'CNOP', lig = (c, res, want) => pick(STATE[0], i => STATE[0].chain[i] === c && STATE[0].het[i] && STATE[0].res[i] === res && (!want || want.test(STATE[0].name[i])));
const tiny = a => { let c = [0, 0, 0]; for (let i = 0; i < a.n; i++) c = add(c, mul([a.x[i], a.y[i], a.z[i]], 1 / a.n)); return [Array.from({ length: a.n }, (e, i) => [(a.x[i] - c[0]) / 10, (a.y[i] - c[1]) / 10, (a.z[i] - c[2]) / 10, EL.indexOf(a.el[i])]), mul(c, .1)]; };
const [ATP] = tiny(lig('A', 'ATP')), [ADP, SITE] = tiny(lig('D', 'ADP')), [PI] = tiny(lig('D', 'ADP', /^(PB|O1B|O2B|O3B|O3A)$/));
const SITES = kept('sites', () => Object.fromEntries([...'DEF'].map(c => {
  const s = HERE[c].indexOf('E'), st = STATE[s], a = pick(st, i => !st.het[i] && st.chain[i] !== 'J'), g = grid(a, 9), pB = rigid(CA('D'), base.B, BARREL).f(SITE), o = rigid(base.B, CA(HERE[c][s], s), BARREL).f(pB); let best = null;
  for (const d of F.golden(900)) { const out = dot(d, norm([o[0], 0, o[2]])); if (out < .35) continue; let room = 9; for (let t = .5; t < 7; t += .25) { const p = mul(add(o, mul(d, t)), 10); let b = 81; g(p, (i, e) => { if (e < b) b = e; }); room = Math.min(room, Math.sqrt(b)); } const w = room + .6 * out - .5 * Math.abs(d[1]); if (!best || w > best[0]) best = [w, d, room]; }
  console.log(`site ${c}: the way out has ${best[2].toFixed(1)} Angstrom to the nearest atom's middle`); return [c, [...pB, ...o, ...best[1]]];
})));
// the two half ways of a proton through a: from the ring's glutamates either side of a's arginine, the way with the most room between
// the atoms, down to the water below or up to the water above (Dijkstra on a grid of .1 nm, never far from a protein: beside it is oil)
const WAYS = kept('ways', () => {
  const a = whole, g = grid(a, 6), C = .1, lo = [-1, -5, -4], n = [80, 110, 80], at = i => [lo[0] + C * (i % n[0]), lo[1] + C * (Math.floor(i / n[0]) % n[1]), lo[2] + C * Math.floor(i / (n[0] * n[1]))], idx = p => { const q = p.map((v, k) => Math.round((v - lo[k]) / C)); return q[0] + n[0] * (q[1] + n[1] * q[2]); }, total = n[0] * n[1] * n[2];
  const room = new Float32Array(total); for (let i = 0; i < total; i++) { const p = at(i); let b = 36, own = 36; g(mul(p, 10), (j, d) => { if (d < b) b = d; if ('NKQPR12345678'.includes(a.chain[j]) && d < own) own = d; }); room[i] = own < 30 && Math.hypot(p[0], p[2]) > 2.1 ? Math.sqrt(b) / 10 : 0; }
  const way = (turn, up) => {
    const from = idx([2.3 * Math.cos(turn), .12, -2.3 * Math.sin(turn)]), D = new Float32Array(total).fill(1e9), prev = new Int32Array(total).fill(-1), done = new Uint8Array(total), heap = [[0, from]]; D[from] = 0; let end = -1;
    const push = e => { let i = heap.length; heap.push(e); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; };
    while (heap.length) { const [d, i] = pop(); if (done[i]) continue; done[i] = 1; const p = at(i); if (up ? p[1] > 3.3 : p[1] < -3.5) { end = i; break; } for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { const j = i + x + n[0] * (y + n[1] * z); if (j < 0 || j >= total || done[j]) continue; const back = (up ? y < 0 : y > 0) ? 1.6 : 1, w = d + Math.hypot(x, y, z) * back / Math.max(.02, room[j]) ** 3; if (w < D[j]) { D[j] = w; prev[j] = i; push([w, j]); } } }
    let P = []; for (let i = end; i >= 0; i = prev[i]) P.unshift(at(i)); const least = Math.min(...P.map(p => room[idx(p)]).filter(v => v > 0)); for (let k = 0; k < 12; k++) P = P.map((p, i) => (i && i < P.length - 1 ? mul(add(add(P[i - 1], P[i + 1]), mul(p, 2)), .25) : p));
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + dist(P[i], P[i - 1])); const o = []; for (let k = 0; k <= 9; k++) { const t = L[L.length - 1] * k / 9; let i = 1; while (i < L.length - 1 && L[i] < t) i++; o.push(F.mix3(P[i - 1], P[i], clamp((t - L[i - 1]) / (L[i] - L[i - 1] || 1)))); } console.log(`${up ? 'out, above' : 'in, below'}: ${L[L.length - 1].toFixed(1)} nm, at its narrowest ${(10 * least).toFixed(1)} Angstrom to an atom's middle:`, o.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' | ')); return o;
  };
  const mid = Math.atan2(-.73, 2.01); return { in: way(mid + .36, false), out: way(mid - .42, true), mid };
});

// ================================================== a, with the wall before its way taken off ==
// So that the way of a proton is seen, a (and the small 6.8PL before it) stands a second time, cut open towards you as the sheet is: from
// every place of the two half ways a cone opens to the front. The cut is a real face with its own light; every point of it knows the
// place on the whole surface before it, so that the set can sink the cut in from there (to, 0 to 1). The lower way is followed as far as a's
// own mouth and from there straight down, where nothing stands (at least .4 nm to any atom)
const WAY = { in: [...WAYS.in.slice(0, 4), [2.35, -2.0, 1.1], [2.4, -2.4, 1.2], [2.4, -3.3, 1.5]], out: WAYS.out }, OPEN = 4 * D2R, CUTN = F.quatRot(F.quatInv(Q.scene), [Math.sin(OPEN), 0, Math.cos(OPEN)]);
const GATE = kept('gate', () => {
  const Wp = []; for (const L of [WAY.in, WAY.out]) for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < 4; k++) Wp.push(F.mix3(L[i], L[i + 1], k / 4)); Wp.push(WAY.out[WAY.out.length - 1], F.mix3(WAY.in[0], WAY.out[0], .5));
  const slope = .34, open = p => { let b = 9; for (const q of Wp) { const v = sub(p, q), t = dot(v, CUTN), r = Math.sqrt(Math.max(0, dot(v, v) - t * t)); b = F.smin(b, t > 0 ? (r - .26 - slope * t) * .947 : Math.hypot(r, t) - .26, .10); } return b; };
  const A = [atomsOf['MT-ATP6'], atomsOf.ATP5MJ], n0 = A[0].n, a = { n: n0 + A[1].n }; for (const k of ['x', 'y', 'z', 'el', 'res', 'seq']) a[k] = [...A[0][k], ...A[1][k]]; const T = [toner('MT-ATP6', 3900), toner('ATP5MJ', 800)], tone = i => (i < n0 ? T[0](i) : T[1](i - n0));
  // (the same soft atoms as the whole's, and of them only what the cut leaves)
  const { g, n, o, cell } = cloud(a, .9, 1.35), c = g.slice(); for (let i = 0; i < g.length; i++) if (g[i] > -3) c[i] = Math.min(g[i], 9.3 * open([0, 1, 2].map(k => (o[k] + cell * (k === 0 ? i % n[0] : k === 1 ? Math.floor(i / n[0]) % n[1] : Math.floor(i / (n[0] * n[1])))) / 10)));
  const inside = p => { const q = p.map((v, k) => clamp((v - o[k]) / cell, 0, n[k] - 1.001)), f = q.map(Math.floor), e = q.map((v, k) => v - f[k]); let v = 0; for (let b = 0; b < 8; b++) v += (b & 1 ? e[0] : 1 - e[0]) * (b & 2 ? e[1] : 1 - e[1]) * (b & 4 ? e[2] : 1 - e[2]) * g[f[0] + (b & 1) + n[0] * (f[1] + (b >> 1 & 1) + n[1] * (f[2] + (b >> 2)))]; return v; };
  let m = gridSurface(c, n, o, cell, 0); { const near = grid(a, 6); for (let v = 0; v < F.count(m); v++) { const p = F.at(m.pos, v), s = [0, 0, 0]; let W = 0, b = 1e9, of = 0; near(p, (i, d) => { if (d < b) { b = d; of = i; } if (d < 30) { const w = Math.exp(-d / 5), t = tone(i); W += w; for (let k = 0; k < 3; k++) s[k] += w * t[k]; } }); const k = F.smooth(.25, 1.3, inside(p)); for (let e = 0; e < 3; e++) m.col[3 * v + e] = mix(W ? s[e] / W : .5, .5, .6 * k); m.rough[v] = k; m.kind[4 * v] = of < n0 ? 0 : 1; } }
  // (the two proteins are one mesh here: a triangle between them would be drawn in a mixed colour, so each keeps its own corners)
  const near = grid(a, 6), whose = p => { let b = 1e9, of = 0; near(p, (i, d) => { if (d < b) { b = d; of = i; } }); return of < n0 ? 0 : 1; };
  m = clusters(F.decimate(m, 6200, (p, q, i) => (m.rough[i] > .3 ? 2.2 : 1), { paint: .001 })); m.patched = true;
  { const n1 = F.count(m), id = [new Map(), new Map()], P = [], N = [], C = [], R = [], K = [], I = []; const get = (v, k) => { if (!id[k].has(v)) { id[k].set(v, K.length); K.push(k); P.push(...F.at(m.pos, v)); N.push(...F.at(m.nrm, v)); C.push(...F.at(m.col, v)); R.push(m.rough[v]); } return id[k].get(v); }; for (let t = 0; t < m.idx.length; t += 3) { const v = [0, 1, 2].map(e => m.idx[t + e]), q = v.map(e => F.at(m.pos, e)), k = whose([0, 1, 2].map(e => (q[0][e] + q[1][e] + q[2][e]) / 3)); I.push(...v.map(e => get(e, k))); } const f = F.mesh(P, I, { nrm: N }); f.col.set(C); f.rough.set(R); K.forEach((k, v) => { f.kind[4 * v] = k; }); f.patched = true; console.log(`a cut open: ${n1} points, ${K.length} with the seam`); m = f; }
  const sure = m.rough.slice(); m = F.scaled(m, .1); m.patched = true; const N = F.count(m), whole2 = F.bvh([MESH['MT-ATP6'], MESH.ATP5MJ]), to = new Int16Array(4 * N), nrm = new Int16Array(2 * N), was = F.clone(m), back = mul(CUTN, -1);
  for (let v = 0; v < N; v++) { const p = F.at(m.pos, v); let q = p, k = F.at(m.nrm, v); if (sure[v] > .02) { const t = whole2.ray(...F.mad(p, CUTN, 8), ...back, 8, false); if (t < 7.98) { q = F.mad(p, CUTN, 8 - t); const h = whole2.face(whole2.last.f), L = whole2.last; k = norm([0, 1, 2].map(e => h.m.nrm[3 * h.v[0] + e] * (1 - L.u - L.v) + h.m.nrm[3 * h.v[1] + e] * L.u + h.m.nrm[3 * h.v[2] + e] * L.v)); } } const d = sub(q, p); for (let e = 0; e < 3; e++) { to[4 * v + e] = Math.round(32767 * clamp(d[e] / 4.5, -1, 1)); was.pos[3 * v + e] = q[e]; was.nrm[3 * v + e] = k[e]; } to[4 * v + 3] = Math.round(32767 * sure[v]); nrm.set(F.oct(k), 2 * v); }
  const rest = [...STILL.filter(e => !'NP'.includes(e[1])), ...SPIN].map(e => inScene(e[2])), light = new Uint8Array(2 * N), seen = m0 => { const s = inScene(m0); s.patched = true; lit(s, { ...SOFT, bvh: F.bvh([...rest, s, FLOOR, SHEET]) }); return s; }, l1 = seen(m), l0 = seen(was); m.ao = l1.ao; m.sun = l1.sun; for (let v = 0; v < N; v++) { light[2 * v] = Math.round(255 * l0.ao[v]); light[2 * v + 1] = Math.round(255 * l0.sun[v]); }
  m.rough.fill(.5); return { m, to, nrm, light };
}); GATE.m.patched = GATE.m.kinds = true;
console.log('a cut open:', F.tris(GATE.m), 'triangles');

// ================================================== room for the atoms ==
// the set draws a small picture in space of each part's outer atoms (which way the nearest one's middle lies), PITCH nanometres a
// point, all of them in one box: how each part is turned and where it is put so that the box is small (first fit, the biggest first)
const PITCH = .115, ATLAS = (() => {
  const L = PARTS.map(([s]) => {
    const m = MESH[s], n = F.count(m); let c = [0, 0, 0]; for (let i = 0; i < n; i++) c = add(c, mul(F.at(m.pos, i), 1 / n)); const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) { const d = sub(F.at(m.pos, i), c); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b] / n; }
    const turn = v => C.map(r => dot(r, v)), box = E => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < n; i++) { const p = F.at(m.pos, i); for (let k = 0; k < 3; k++) { const v = dot(p, E[k]); lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } } const w = hi.map((v, k) => Math.ceil((v - lo[k]) / PITCH) + 3); return { E, lo, w, vol: w[0] * w[1] * w[2] }; };
    let e1 = [.3, 1, .2]; for (let k = 0; k < 200; k++) e1 = norm(turn(e1)); let e2 = norm(cross(e1, [.2, .1, 1])); for (let k = 0; k < 200; k++) { e2 = turn(e2); e2 = norm(sub(e2, mul(e1, dot(e1, e2)))); } const a = box([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), b = box([e1, e2, cross(e1, e2)]); return { s, ...(a.vol < b.vol ? a : b) };
  }).sort((a, b) => b.vol - a.vol);
  const order = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; let best = null;
  for (const W of [112, 128, 144, 160, 184, 192]) for (const H of [96, 112, 128, 144, 160]) {
    const put = []; let D = 0, sum = 0; for (const e of L) { let got = null; const xs = [0, ...put.map(q => q.at[0] + q.n[0])], ys = [0, ...put.map(q => q.at[1] + q.n[1])], zs = [0, ...put.map(q => q.at[2] + q.n[2])]; for (const o of order) { const n = o.map(k => e.w[k]); if (n[0] > W || n[1] > H) continue; for (const z of zs) for (const y of ys) { if (y + n[1] > H) continue; for (const x of xs) { if (x + n[0] > W) continue; const top = Math.max(D, z + n[2]); if (got && (top > got.top || (top === got.top && z + n[2] >= got.z1))) continue; if (put.some(q => x < q.at[0] + q.n[0] && q.at[0] < x + n[0] && y < q.at[1] + q.n[1] && q.at[1] < y + n[1] && z < q.at[2] + q.n[2] && q.at[2] < z + n[2])) continue; got = { s: e.s, o, at: [x, y, z], n, top, z1: z + n[2] }; } } } if (!got) { D = 1e9; break; } put.push(got); D = got.top; sum += e.vol; }
    if (!best || W * H * D < best.all) best = { all: W * H * D, W, H, D, put, sum };
  }
  console.log(`the atoms' box: ${best.W} x ${best.H} x ${best.D}, ${(best.all / 1e6).toFixed(2)} million points, ${(100 * best.sum / best.all).toFixed(0)} % of it used`);
  return { pitch: PITCH, size: [best.W, best.H, best.D], parts: Object.fromEntries(best.put.map(q => { const e = L.find(x => x.s === q.s); return [q.s, { axes: q.o.map(k => e.E[k]), lo: q.o.map(k => e.lo[k]), at: q.at, n: q.n }]; })) };
})();

// ================================================================== the file ==
const arrays = {}, meshes = {}; for (const [s] of PARTS) meshes[s] = MESH[s]; meshes.ATP5MC2 = MESH.ATP5MC1; meshes.ATP5MC3 = MESH.ATP5MC1; meshes.membrane = FLOOR; meshes.around = AROUND; meshes.gate = GATE.m; arrays.gateTo = GATE.to; arrays.gateN = GATE.nrm; arrays.gateL = GATE.light; for (const k in meshes) meshes[k].patched = true;
for (const k in MOVES) arrays['move_' + k] = MOVES[k]; for (const k in BAKE) arrays['bake_' + k] = BAKE[k];
// the outer atoms, a hundredth of a nanometre a step, each as the way from the one before
for (const [s] of PARTS) { const A = SKIN[s], o = new Int16Array(3 * A.length); let was = [0, 0, 0]; A.forEach((p, i) => { const q = p.map(v => Math.round(100 * v)); for (let c = 0; c < 3; c++) o[3 * i + c] = q[c] - was[c]; was = q; }); arrays['skin_' + s] = o; }
// the heads and the tails, their places in one box
const LO = [-75, -60, -75], WIDE = 150; { const n = BEADS.length, u16 = p => p.map((v, c) => Math.round((v - LO[c]) / WIDE * 65535)), P = new Uint16Array(3 * n), B = new Uint8Array(5 * n), r = rng(17), of = new Map(), chance = id => { if (!of.has(id)) of.set(id, Math.floor(256 * r())); return of.get(id); };
  // (each kind of number by itself: it zips better. r (255 to a nanometre), which colour, open, sun, a chance number a lipid)
  BEADS.forEach((b, i) => { P.set(u16(b.p), 3 * i); [Math.min(255, 255 * b.r), b.c, GLOW.head[2 * i], GLOW.head[2 * i + 1], chance(b.id)].forEach((v, k) => { B[k * n + i] = Math.round(v); }); }); arrays.beadP = P; arrays.beadB = B;
  const m = TAILS.length, T = new Uint16Array(18 * m), L = new Uint8Array(6 * m); TAILS.forEach((t, i) => { t.P.forEach((p, k) => T.set(u16(p), 3 * (i * 6 + k))); for (let k = 0; k < 4; k++) L[k * m + i] = GLOW.tail[4 * i + k]; L[4 * m + i] = t.c; L[5 * m + i] = chance(t.id); }); arrays.tailP = T; arrays.tailB = L; }
const r5 = v => (Array.isArray(v) ? v.map(r5) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, r5(x)])) : +v.toFixed(5)), all13 = ['ATP5F1A', 'ATP5F1B', 'ATPAF1', 'ATPAF2', 'ATP5F1C', 'ATP5F1D', 'ATP5F1E', 'ATP5PB', 'ATP5PO', 'MT-ATP6', 'ATP5MC1', 'ATP5MC2', 'ATP5MC3'];
write('atp', { meshes, arrays, meta: {
  about: 'nm; the machine: y up its axis, x to the side stalk; hall: a part of the thirteen stands at its place + turn(q, (p - c) * scale)',
  copies: COPY, scene: r5(Q.scene), mid: r5(MID), crest: CREST, move: MOVE, head: r5(HEAD), shape: SHAPE, ring: r5(RING), sites: r5(SITES), touch: TIES.list, ways: r5({ ...WAY, mid: WAYS.mid }), middle: r5(MIDDLE), open: r5(CUTN), small: r5({ atp: ATP, adp: ADP, pi: PI }), atlas: r5(ATLAS), around: NEARBY.map(e => [...r5(e.at), e.dim, e.still]), pal: PAL, box: [LO, WIDE],
  hall: all13.map((s, k) => { const h = HALL[s.startsWith('ATP5MC') ? 'ATP5MC1' : s], q = k > 10 ? F.quatMul(F.quatAxis([0, 0, 1], (k === 11 ? -16 : -4) * D2R), F.quatMul(h.q, F.quatAxis(F.quatRot(F.quatInv(h.q), [0, 1, 0]), (k === 11 ? 1.9 : 3.7)))) : h.q; return { sym: s, mesh: s, q: r5(q), c: r5(h.c), scale: r5(h.scale) }; }),
} });
