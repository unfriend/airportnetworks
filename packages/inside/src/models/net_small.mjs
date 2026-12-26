// The six machines (net_small.json: who, where, by whose word): their links, from the map alone (contacts among them in packages/ppicell's interactome: Menche and others, Science 2015), and where each stands.
// Each machine's frame, nanometres (the set that hangs it says where that is: sets/net_small.js):
//   heart, arm   x along a rod of muscle, 0 its middle line, the discs at minus x; y across it; z towards you. The last number of a room: 1 it goes with the disc as the muscle pulls, 0 it stays with the middle line
//   gate         y along the channel, up out of the nucleus; x and z across it: a room is [nearest, farthest from the axis, y0, y1, degrees round it]
//   gene         x along the DNA, 0 where the reading starts, y up in the picture, z towards the eye (sets hang it so);   ending   y up out of the muscle's skin, 0 on it;   synapse   y across the gap, 0 its middle, the sending side above
// A protein stands anywhere in its room: where, is worked out here so that links are short and nobody stands on another. Ours, not measured.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), J = JSON.parse(fs.readFileSync(new URL('net_small.json', import.meta.url), 'utf8'));
// How high the broken rod of the heart stands over the end of the fall (models/ht_cell.py, notch() and the rod's own round), nm: a room's z is counted from there, so everybody stands on it
const TOP = { heart: (x, y) => Math.min(950 * Math.max(Math.abs(x + 410) / 1000 - .33, 0), -800 + Math.sqrt(Math.max(950 * 950 - y * y, 0))) };
export function small() {
  const P = require('../../../ppicell/src/sets/pdata.js'), id = new Map(P.sym.map((s, i) => [s, i])), out = {}, r1 = v => Math.round(v * 10) / 10, D = Math.PI / 180;
  for (const k in J) {
    if (k === 'about') continue; const M = J[k], n = M.nodes.length, at = new Map(M.nodes.map((q, i) => { if (!id.has(q[0])) throw Error(`${k}: the map has no ${q[0]}`); if (!M.rooms[q[1]]) throw Error(`${k}: ${q[0]} stands in no room (${q[1]})`); if (!/^\d{5,8}$|^UniProt \w+$/.test(q[3])) throw Error(`${k}: ${q[0]} has no source`); return [id.get(q[0]), i]; })), links = [], deg = new Uint8Array(n);
    for (let e = 0; e < P.E; e++) { const a = at.get(P.la[e]), b = at.get(P.lb[e]); if (a === undefined || b === undefined || a === b || !P.contact(e)) continue; let c = 0; for (let q = P.kind[e]; q; q &= q - 1) c++; links.push([Math.min(a, b), Math.max(a, b), c]); deg[a]++; deg[b]++; }
    links.sort((x, y) => y[2] - x[2] || x[0] - y[0] || x[1] - y[1]); M.nodes.forEach((q, i) => { if (!deg[i] && !(M.alone || []).includes(q[0])) throw Error(`${k}: ${q[0]} has no link here`); });
    // where: drawn together by the links, pushed apart up to a gap, each held in its room
    let s = 7; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, R = M.nodes.map(q => M.rooms[q[1]]), mix = (a, b, t) => a + (b - a) * t;
    const hold = (p, i) => { const b = R[i]; if (!M.round) { for (let c = 0; c < 3; c++) p[c] = Math.max(b[2 * c], Math.min(b[2 * c + 1], p[c])); return p; } let r = Math.hypot(p[0], p[2]), a = Math.atan2(p[0], p[2]) / D; r = Math.max(b[0], Math.min(b[1], r)); a = Math.max(b[4], Math.min(b[5], a)); p[0] = r * Math.sin(a * D); p[2] = r * Math.cos(a * D); p[1] = Math.max(b[2], Math.min(b[3], p[1])); return p; };
    const G = M.gap, many = R.map(b => R.filter(c => c === b).length), far = (a, b) => (R[a] === R[b] && !M.round ? Math.max(G, .82 * Math.max(R[a][1] - R[a][0], R[a][3] - R[a][2]) / many[a]) : G);
    let best = null, least = 1e9; for (let go = 0; go < 24; go++) {
      const p = R.map((b, i) => (M.round ? (() => { const a = mix(b[4], b[5], rnd()) * D, r = mix(b[0], b[1], rnd()); return [r * Math.sin(a), mix(b[2], b[3], rnd()), r * Math.cos(a)]; })() : [mix(b[0], b[1], rnd()), mix(b[2], b[3], rnd()), mix(b[4], b[5], rnd())]));
      for (let q = 0; q < 900; q++) {
        const f = p.map(() => [0, 0]), cool = 1 - q / 900; for (const [a, b, c] of links) for (let d = 0; d < 2; d++) { const v = (p[b][d] - p[a][d]) * .010 * (1 + .3 * c); f[a][d] += v / Math.sqrt(deg[a]); f[b][d] -= v / Math.sqrt(deg[b]); }
        // (seen from the front, places part in the picture's plane; those who share a room share out its whole length)
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const x = p[b][0] - p[a][0] || .1, y = p[b][1] - p[a][1] || .1, l = Math.hypot(x, y), g = far(a, b); if (l < 1.6 * g) { const v = l < g ? .5 * (g - l) / l : .05 * (1.6 * g - l) / l; f[a][0] -= x * v; f[a][1] -= y * v; f[b][0] += x * v; f[b][1] += y * v; } }
        for (let i = 0; i < n; i++) { for (let d = 0; d < 2; d++) p[i][d] += Math.max(-G, Math.min(G, f[i][d])) + (rnd() - .5) * G * .3 * cool * cool; hold(p[i], i); }
      }
      let e = 0; for (const [a, b] of links) e += Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) / G; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const l = Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1]) / far(a, b); if (l < 1) e += 60 * (1 - l) ** 2; } if (e < least) { least = e; best = p; }
    }
    out[k] = { nodes: M.nodes.map(([a, room, what, src], i) => [a, `${what.charAt(0).toUpperCase() + what.slice(1)}. ${R[i][7] || R[i][R[i].length - 1]}.`, /^\d/.test(src) ? 'PubMed ' + src : src, r1(best[i][0]), r1(best[i][1]), r1(best[i][2] + (TOP[k] ? TOP[k](best[i][0], best[i][1]) : 0)), M.round ? 0 : R[i][6], room]), links };
  }
  return out;
}
