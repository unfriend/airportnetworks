// node tools/story/score.mjs <key> --way: where the way of the view goes too fast, turns too fast or leaps, read off the way itself (the engine's wayPath on the
// story's own places: sets/way.js and the file of src/sets that makes TRIP), in Node, without a browser. Whether it is comfortable only a headset tells.
//   speeds(TRIP, end)     every tenth of a second: [{ t, width: powers of ten a second, go: view units a second, turn: degrees a second }]
//   leaps(TRIP, end)      where, from one headset frame to the next, its speed changes by more than LEAP view units a second: [[t, by how much]]
import fs from 'node:fs';
import path from 'node:path';
import { fail, shown } from './lib.mjs';
import { partsOf } from '../engine/late.mjs';

// (what the first two of these films were flown by and looked at in a Quest 3: a tenfold change of width takes at least .8 s; a picture is not crossed in less than a second)
export const MOST = { width: 1.25, go: 2.4, turn: 14 }, LEAP = .25, FRAME = 1 / 99;
export function tripOf(src) {
  const D = path.join(src, 'sets'), read = f => fs.readFileSync(path.join(D, f), 'utf8'), f = fs.readdirSync(D).filter(f => f.endsWith('.js')).find(f => /^const TRIP = /m.test(read(f)));
  if (!f) fail(`${shown(D)}: no file there makes TRIP (const TRIP = wayPath(WAY({ ... }), { ... }): tools/story/README.md, "The way of the view")`);
  const engine = partsOf(fs.readFileSync(new URL('../engine/e1_head.js', import.meta.url), 'utf8'), 'e1_head').wayPath;
  try { return new Function(`${engine}\n${read('way.js')}\n${read(f)}\nreturn TRIP;`)(); } catch (e) { fail(`${shown(path.join(D, f))} does not run by itself with sets/way.js: ${e.message}`); }
}
// (thousands of kilometres from the world's origin a number is good to a nanometre only: what of a step that alone may be, view units)
const rough = p => 16 * 2 ** -52 * Math.max(...p.f.map(Math.abs)) / p.w;
const now = p => ({ lw: p.lw, w: p.w, f: [...p.f], q: [...p.q] });
export function speeds(TRIP, end, step = .1) {
  const out = []; let a = null;
  for (let i = 0; i * step <= end + 1e-9; i++) {
    const t = i * step, b = now(TRIP.pose(t));
    if (a) out.push({ t, width: Math.abs(b.lw - a.lw) / step, go: Math.hypot(...b.f.map((v, c) => v - a.f[c])) / Math.max(a.w, b.w) / step, turn: 2 * Math.acos(Math.min(1, Math.abs(b.q.reduce((s, v, c) => s + v * a.q[c], 0)))) * 180 / Math.PI / step });
    a = b;
  }
  return out;
}
export function leaps(TRIP, end, h = FRAME) {
  const bad = []; let a = null, v = null;
  for (let i = 0; i * h <= end; i++) {
    const b = now(TRIP.pose(i * h));
    if (a) { const n = [0, 1, 2].map(c => (b.f[c] - a.f[c]) / Math.sqrt(a.w * b.w) / h); n.push((b.lw - a.lw) * Math.LN10 * 1.5 / h); if (v) { const j = Math.hypot(...n.map((x, c) => x - v[c])); if (j > LEAP + rough(b) / h) bad.push([i * h, j]); } v = n; }
    a = b;
  }
  return bad;
}
export async function tell(St, S, L) {
  const TRIP = tripOf(St.src), V = speeds(TRIP, L.end), J = leaps(TRIP, L.end), near = t => { let w = L.way[0]; for (const x of L.way) if (x.t <= t + .05) w = x; return w.said; };
  let n = 0;
  const say = (k, what) => { let r = null; for (const x of [...V, { t: L.end, [k]: 0 }]) if (x[k] > MOST[k]) { r = r || [x.t, x.t, 0]; r[1] = x.t; r[2] = Math.max(r[2], x[k]); } else if (r) { n++; console.log(`  ${r[0].toFixed(1)} to ${r[1].toFixed(1)} s: ${what} ${r[2].toFixed(2)} a second (${MOST[k]} at most), after ${near(r[0])}`); r = null; } };
  console.log(`\n${St.key}: the way of the view, ${L.way.length} places in ${L.end} s`);
  say('width', 'it widens or narrows by powers of ten,'); say('go', 'it travels, view units,'); say('turn', 'it turns, degrees,');
  // (a leap a place: those within half a second are one)
  const at = []; for (const j of J) { const l = at[at.length - 1]; if (l && j[0] - l.to < .5) { l.to = j[0]; if (j[1] > l.most) { l.most = j[1]; l.t = j[0]; } } else at.push({ t: j[0], to: j[0], most: j[1] }); }
  if (at.length) { n += at.length; console.log(`  it leaps in ${at.length} place${at.length > 1 ? 's' : ''} (from one frame of a headset to the next its speed changes by more than ${LEAP} view units a second: two places close together that say different things, or too few steps, wayPath's steps):`); for (const l of at) console.log(`    ${l.t.toFixed(1)} s: ${l.most.toFixed(2)}, after ${near(l.t)}`); }
  if (!n) console.log('  nowhere too fast, and no leap');
}
