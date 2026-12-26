// Makes data/leaf.bin, the story's models: a leaf's cell, its chloroplasts, their piles of plates and the skins between them, from formulas; the protein that catches the light, with every
// chlorophyll in it, from its measured atoms.
// usage: node packages/greenleaf/src/models/leaf.mjs        (some half a minute; the first run fetches one file from the Protein Data Bank)
// The cell (micrometres): a palisade cell, 60 tall and 20 wide, some 40 chloroplasts along its wall: textbooks (Taiz and Zeiger, Plant Physiology; Campbell Biology). A chloroplast: a lens 5.6
// across and 2.5 thick (3 to 10 and 1 to 3: Wise 2007). Piles: 0.46 across, 10 to 20 plates, 17.5 nanometres from plate to plate (Mustardy and Garab, Trends Plant Sci 8:117, 2003).
// The protein (Angstrom): light-harvesting complex II of spinach, Protein Data Bank 1RWT (Liu et al., Nature 428:287, 2004): its chains C, E and H are one threefold protein.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { F, story, fetched, readCIF, molecule, finish, pick } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);

// ---- the cell: a round body with flat ends (a superellipse turned round its axis), a little uneven, as its neighbours press on it
export const CELL = { r: 10, h: 30, p: 4 }, side = y => CELL.r * Math.pow(Math.max(0, 1 - Math.abs(y / CELL.h) ** CELL.p), 1 / CELL.p);
function wall(rows, sides, tris) {
  const n = F.noise3(11), m = F.lathe(Array.from({ length: rows }, (_, i) => { const a = Math.PI * i / (rows - 1), c = -Math.cos(a), s = Math.sin(a), k = Math.pow(Math.abs(c) ** CELL.p + s ** CELL.p, -1 / CELL.p); return [CELL.r * s * k, CELL.h * c * k]; }), sides);
  const o = F.moved(m, p => { const k = 1 + .035 * n(p[0] * .12, p[1] * .07, p[2] * .12); return [p[0] * k, p[1], p[2] * k]; }); F.paint(o, () => ({ col: [1, 1, 1], rough: .2 }));
  return finish(o, { tris, reach: 6, thick: 1 });
}
// where the chloroplasts lie: pressed to the wall, spread evenly over its side (the middle one, the story's own, is at the top end: sets/world.js, GRAIN)
function places(n) {
  const P = [], r = F.rng(5);
  for (let i = 0; i < n; i++) { const y = -25.5 + 48 * (i + .5) / n, a = i * F.GOLDEN + .5 * (r() - .5), d = side(y) - 1.9; P.push([d * Math.cos(a), y + 1.2 * (r() - .5), d * Math.sin(a), a]); }
  return P;
}

// ---- the piles in a chloroplast: placed by chance, none in another, all inside the lens; the first is the story's own
const LENS = [2.8, 1.25, 2.3], PILE = { r: .23, step: .0175 }, HERO = [.25, .348, .8, 15];
function piles() {
  const r = F.rng(21), P = [HERO];
  for (let k = 0; k < 60000 && P.length < 64; k++) {
    const n = [11, 15, 19][Math.floor(3 * r())], h = n * PILE.step, p = [(2 * r() - 1) * LENS[0], (2 * r() - 1) * LENS[1], (2 * r() - 1) * LENS[2], n];     // (its upper plate's place, and how many plates)
    if ((Math.hypot(p[0], p[2] * LENS[0] / LENS[2]) + .3) ** 2 / LENS[0] ** 2 + ((Math.abs(p[1] - h / 2) + h / 2 + .08) / LENS[1]) ** 2 > .86) continue;
    // (one's own pile stays free to look at: none between it and the way the view comes from)
    const v = [p[0] - HERO[0], p[1] - HERO[1], p[2] - HERO[2]], along = v[2] * .88 + v[1] * .38 - v[0] * .29, off = Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - along ** 2)); if (along > .1 && off < .42 + .4 * along) continue;
    if (P.some(q => { const d = Math.hypot(p[0] - q[0], p[2] - q[2]), gap = p[1] > q[1] ? p[1] - h - q[1] : q[1] - q[3] * PILE.step - p[1]; return d < .5 && gap < .07; })) continue;
    P.push(p);
  }
  return P;
}
// one pile of n plates: a round body turned round its axis, each plate with a rounded rim, each a little off the one below it
function pile(n, rows, sides, tris) {
  const r = F.rng(3), off = Array.from({ length: n }, () => [.012 * (r() - .5), .012 * (r() - .5), 1 - .05 * r()]), prof = [[0, -n, 0]];
  for (let i = n - 1; i >= 0; i--) for (let j = 0; j < rows; j++) { const a = -Math.PI / 2 + Math.PI * j / (rows - 1); prof.push([1 - .09 * (1 - Math.cos(a)), -i - .5 + .42 * Math.sin(a), i]); if (j === rows - 1 && i) prof.push([.8, -i, i]); }
  prof.push([0, -.08, 0]);
  const m = F.loft({ rows: prof.map((_, j) => j / (prof.length - 1)), sides, at: (t, a, j) => { const [q, y, i] = prof[j], o = off[i], w = PILE.r * q * o[2]; return [w * Math.sin(a) + o[0], y * PILE.step, w * Math.cos(a) + o[1]]; } });
  F.paint(m, p => ({ col: F.mul(F.lin('#4fa032'), .8 + .2 * F.smooth(.17, .23, Math.hypot(p[0], p[2]))), rough: .45 }));
  return finish(m, { tris, reach: .12, thick: .02 });
}
// the thin skins that run from pile to pile (stroma thylakoids): bands from one pile's rim to its neighbour's, at the height of a plate both have
function skins(P, tris) {
  const L = [], r = F.rng(8);
  P.forEach((p, i) => P.forEach((q, j) => {
    const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (j <= i || d > .98 || d < .4) return;
    const top = Math.min(p[1], q[1]), low = Math.max(p[1] - p[3] * PILE.step, q[1] - q[3] * PILE.step), n = Math.floor((top - low) / PILE.step); if (n < 2) return;
    for (let k = 0; k < Math.min(3, n); k++) {
      const y = top - PILE.step * (Math.floor((k + r()) * n / Math.min(3, n)) + .5), wide = .1 + .09 * r(), x = [(q[0] - p[0]) / d, (q[2] - p[2]) / d], sag = .05 * (r() - .5), a0 = .17, a1 = d - .17;
      L.push(F.loft({ rows: 9, sides: 16, at: (t, a) => { const u = a0 + (a1 - a0) * t, w = wide * (1 + .5 * (2 * t - 1) ** 2) * Math.sin(a), h = .0062 * Math.cos(a) + sag * Math.sin(Math.PI * t); return [p[0] + x[0] * u - x[1] * w, y + h, p[2] + x[1] * u + x[0] * w]; } }));
    }
  }));
  const m = F.merge(L); F.paint(m, () => ({ col: F.lin('#6fb04a'), rough: .5 })); return finish(m, { tris, reach: .1, thick: .01 });
}
// the chloroplast from outside: a lens, a little uneven, the piles dark under its skin (as one sees them in a light microscope)
function lens(P, rows, sides, list) {
  const n = F.noise3(4), m0 = F.lathe(Array.from({ length: rows }, (_, i) => { const a = Math.PI * i / (rows - 1); return [Math.sin(a), -Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 1.15]; }), sides);
  const m = F.normals(F.moved(m0, p => { const k = 1 + .05 * n(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6); return [p[0] * LENS[0] * k, p[1] * LENS[1] * (1 + .06 * n(p[0] * 2.2 + 7, 0, p[2] * 2.2)), p[2] * LENS[2] * k]; }), true);
  const pale = F.lin('#7fbf4c'), dark = F.lin('#2f7a24');
  F.paint(m, p => { let k = 0; for (const q of P) { const s = Math.sign(p[1]) || 1, deep = Math.max(0, s > 0 ? p[1] - q[1] : q[1] - q[3] * PILE.step - p[1]); k = Math.max(k, F.smooth(.34, .16, Math.hypot(p[0] - q[0], p[2] - q[2])) * Math.exp(-1.6 * deep)); } return { col: F.mix3(pale, dark, Math.min(1, 1.15 * k)), rough: .42 }; });
  return list.map(tris => finish(m, { tris, reach: 1.2, thick: .8 }));
}

// ---- the protein: its threefold axis upright, the side that faces the outside of the plate (where each chain begins) up, the middle of its two layers of chlorophyll at 0
const raw = readCIF(fetched('https://files.rcsb.org/download/1RWT.cif')), CH = ['C', 'E', 'H'], lhc = pick(raw, i => CH.includes(raw.chain[i])), at = i => [lhc.x[i], lhc.y[i], lhc.z[i]], mean = l => F.mul(l.reduce(F.add, [0, 0, 0]), 1 / l.length), all = [...Array(lhc.n).keys()];
const heart = CH.map(c => mean(all.filter(i => lhc.chain[i] === c && !lhc.het[i]).map(at))), mid = mean(heart), first = mean(CH.map(c => at(all.find(i => lhc.chain[i] === c && !lhc.het[i]))));
let up = F.norm(F.cross(F.sub(heart[1], heart[0]), F.sub(heart[2], heart[0]))); if (F.dot(up, F.sub(first, mid)) < 0) up = F.mul(up, -1);
const ex = F.norm(F.sub(heart[0], F.add(mid, F.mul(up, F.dot(F.sub(heart[0], mid), up))))), ez = F.cross(ex, up);
for (const i of all) { const d = F.sub(at(i), mid); lhc.x[i] = F.dot(d, ex); lhc.y[i] = F.dot(d, up); lhc.z[i] = F.dot(d, ez); }
const mg = all.filter(i => lhc.name[i] === 'MG'), ys = mg.map(i => lhc.y[i]).sort((a, b) => a - b), cut = ys.slice(1).reduce((b, y, i) => (y - ys[i] > b[0] ? [y - ys[i], (y + ys[i]) / 2] : b), [0, 0])[1], layer = s => mean(mg.filter(i => (lhc.y[i] > cut) === s).map(at))[1], zero = (layer(true) + layer(false)) / 2;
for (const i of all) lhc.y[i] -= zero;
const seqs = [...new Set(mg.map(i => lhc.seq[i]))].sort((a, b) => a - b), kind = seqs.map(s => lhc.res[mg.find(i => lhc.seq[i] === s)]), yellow = ['LUT', 'XAT', 'NEX'];
// (blur: how soft; the copies softer, or so few triangles look like splinters)
const prot = pick(lhc, i => !lhc.het[i]), tone = ['#5f9a3f', '#6da548', '#538d3b'].map(F.lin);
function body(blur, levels) { const m = molecule(prot, { cell: blur * .6, blur }); F.paint(m, (p, n, i) => ({ col: tone[CH.indexOf(prot.chain[m.near[i]])], rough: .5 })); return levels.map(tris => finish(m, { tris, reach: 14, thick: 12 })); }
// (one third of the pigments is made, the other two thirds are it turned by 120 and 240 degrees about the axis: turn says which way round chain E lies)
const turn = Math.sign(Math.atan2(-F.dot(F.sub(heart[1], mid), ez), F.dot(F.sub(heart[1], mid), ex))), pigment = (test, tris) => { const m = molecule(pick(lhc, i => lhc.chain[i] === 'C' && test(i)), { cell: .36, blur: .62, col: () => [1, 1, 1] }); m.rough.fill(.35); return finish(m, { tris, reach: 5, thick: 3 }); };
// the neighbours in the plate: placed by chance, as close as they fit
function crowd(n) { const r = F.rng(17), P = [[0, 0]], W = 7.6; for (let k = 0; k < 6e5 && P.length < n; k++) { const R = 214 * Math.sqrt(r()), a = F.TAU * r(), p = [R * Math.cos(a) - 30, R * Math.sin(a) - 40]; if (P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > W)) P.push(p); } return P.slice(1).sort((p, q) => Math.hypot(p[0] - 1, p[1] - 5) - Math.hypot(q[0] - 1, q[1] - 5)); }                 // (nearest to where one stands first)

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const P = piles(), near = crowd(1800), i16 = (l, k) => Int16Array.from(l.flat(), v => Math.round(k * v)), centre = CH.map(c => seqs.map(s => at(mg.find(i => lhc.chain[i] === c && lhc.seq[i] === s))));
  const off = CH.map((c, j) => Math.max(...seqs.map((s, i) => { const [x, y, z] = centre[0][i], a = turn * j * F.TAU / 3; return Math.hypot(x * Math.cos(a) + z * Math.sin(a) - centre[j][i][0], y - centre[j][i][1], z * Math.cos(a) - x * Math.sin(a) - centre[j][i][2]); })));
  console.log(`piles ${P.length}, neighbours ${near.length}, chlorophylls ${kind.join(' ')}, layers at ${layer(true).toFixed(1)} and ${layer(false).toFixed(1)}, a third turned onto the others within ${off.map(v => v.toFixed(2)).join(' ')} Angstrom`);
  write('leaf', {
    meshes: {
      wall: [wall(64, 96, 9000), wall(24, 32, 900)], lens: lens(P, 72, 128, [9000, 900, 220]), pile: [pile(15, 5, 72, 9000), pile(15, 4, 28, 1500), pile(15, 3, 14, 420)], low: [pile(11, 4, 28, 1200), pile(11, 3, 14, 340)], high: [pile(19, 4, 28, 1800), pile(19, 3, 14, 500)], skins: skins(P, 14000),
      body: body(1.5, [11000]), copy: [...body(2, [2400]), ...body(3, [800, 220, 32])], yellow: pigment(i => yellow.includes(lhc.res[i]), 1800), ...Object.fromEntries(seqs.map((s, k) => ['chl' + k, pigment(i => lhc.seq[i] === s && lhc.het[i], 800)])),
    },
    arrays: { grains: i16(places(40), 100), piles: i16(P, 1000), crowd: i16(near, 100) },
    meta: { cell: CELL, pile: PILE, kind, centre: centre[0].map(p => p.map(v => +v.toFixed(2))), turn, chains: CH, yellow: yellow.reduce((s, y) => s + new Set(all.filter(i => lhc.chain[i] === 'C' && lhc.res[i] === y).map(i => lhc.seq[i])).size, 0) },
  });
}
