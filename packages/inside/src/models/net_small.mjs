// The six machines (net_small.json: who, where, by whose word): their links, and where each stands. The links: those written there, each with its source (arm, ending); the heart's from the map and those it lacks from the same source; else from the map alone (contacts among them in packages/ppicell's interactome: Menche and others, Science 2015).
// Each machine's frame, nanometres (the set that hangs it says where that is: sets/net_small.js):
//   heart, arm   x along a rod of muscle, 0 its middle line, the discs at minus x; y across it; z towards you. The last number of a room: 1 it goes with the disc as the muscle pulls, 0 it stays with the middle line
//   gate         y along the channel, up out of the nucleus; x and z across it, z towards the eye. Each protein of the gate itself by hand on the part it is of (measured on the drawn gate, packages/infection/data/core.bin: its threads, ring and basket), the carriers beside it, outside and inside
//   gene         x along the DNA, 0 where the reading starts, y up in the picture, z towards the eye (sets hang it so): what holds the DNA by hand on it, each about as far before the start as its own site in the albumin gene of the rat (Maire and others 1989: a third of a
//                nanometre a letter), save FOXA2, whose piece of DNA lies ten thousand letters off: the DNA is drawn broken there;   ending   y up out of the muscle's skin, 0 on it;   synapse   y across the gap, 0 its middle, the sending side above
// A protein stands anywhere in its room: where, is worked out here so that links are short and nobody stands on another. Ours, not measured.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), J = JSON.parse(fs.readFileSync(new URL('net_small.json', import.meta.url), 'utf8'));
// How high the heart's rod stands over the end of the fall, nm (models/ht_cell.py: its round, .72 um, its top .10 over the fall; between its discs planed flat at 72: sets/flesh_unit.js, TOP): a room's z is counted from there, so everybody stands on it
const TOP = { heart: (x, y) => Math.min(Math.abs(x) < 1000 ? 72 : 100, -620 + Math.sqrt(Math.max(720 * 720 - y * y, 0))) };
export function small() {
  const P = require('../../../ppicell/src/sets/pdata.js'), id = new Map(P.sym.map((s, i) => [s, i])), out = {}, r1 = v => Math.round(v * 10) / 10, D = Math.PI / 180;
  for (const k in J) {
    if (k === 'about') continue; const M = J[k], n = M.nodes.length, at = new Map(M.nodes.map((q, i) => { if (!M.links && !id.has(q[0])) throw Error(`${k}: the map has no ${q[0]}`); if (!M.rooms[q[1]]) throw Error(`${k}: ${q[0]} stands in no room (${q[1]})`); if (!/^\d{5,8}$|^UniProt \w+$/.test(q[3])) throw Error(`${k}: ${q[0]} has no source`); return [M.links ? q[0] : id.get(q[0]), i]; })), links = [], deg = new Uint8Array(n);
    if (M.links) for (const [x, y, by] of M.links) { const a = at.get(x), b = at.get(y); if (a === undefined || b === undefined || a === b || !/^(UniProt \w{6,10}|Complex Portal CPX-\d+|PubMed \d{5,8})$/.test(by)) throw Error(`${k}: the link ${x} to ${y}`); links.push([Math.min(a, b), Math.max(a, b), 2, by]); deg[a]++; deg[b]++; }
    else for (let e = 0; e < P.E; e++) { const a = at.get(P.la[e]), b = at.get(P.lb[e]); if (a === undefined || b === undefined || a === b || !P.contact(e)) continue; let c = 0; for (let q = P.kind[e]; q; q &= q - 1) c++; links.push([Math.min(a, b), Math.max(a, b), c]); deg[a]++; deg[b]++; }
    // (what the map lacks, each by its own source: the heart's motor and its threads)
    if (M.more) for (const [x, y, by] of M.more) { const i = M.nodes.findIndex(q => q[0] === x), j = M.nodes.findIndex(q => q[0] === y), a = Math.min(i, j), b = Math.max(i, j); if (a < 0 || a === b || !/^UniProt \w{6,10}$/.test(by) || links.some(l => l[0] === a && l[1] === b)) throw Error(`${k}: the link ${x} to ${y}`); links.push([a, b, 2, by]); deg[a]++; deg[b]++; }
    links.sort((x, y) => y[2] - x[2] || x[0] - y[0] || x[1] - y[1]); M.nodes.forEach((q, i) => { if (!deg[i] && !(M.alone || []).includes(q[0])) throw Error(`${k}: ${q[0]} has no link here`); });
    // where: drawn together by the links, pushed apart up to a gap, each held in its room
    let s = 7; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, R = M.nodes.map(q => M.rooms[q[1]]), mix = (a, b, t) => a + (b - a) * t;
    const T = M.nodes.map(q => (M.stand || {})[q[0]]);      // (stand: between which x of its room one is held, so that a path reads in its order)
    const hold = (p, i) => { const b = R[i]; if (!M.round) { for (let c = 0; c < 3; c++) p[c] = Math.max(b[2 * c], Math.min(b[2 * c + 1], p[c])); const t = T[i]; if (t) p[0] = Math.max(t[0], Math.min(t[1], p[0])); return p; } let r = Math.hypot(p[0], p[2]), a = Math.atan2(p[0], p[2]) / D; r = Math.max(b[0], Math.min(b[1], r)); a = Math.max(b[4], Math.min(b[5], a)); p[0] = r * Math.sin(a * D); p[2] = r * Math.cos(a * D); p[1] = Math.max(b[2], Math.min(b[3], p[1])); return p; };
    const E = M.eye || [[1, 0, 0], [0, 1, 0]], on = (p, d) => p[0] * E[d][0] + p[1] * E[d][1] + p[2] * E[d][2];      // (the picture's right and up in the machine's frame, where one does not look at it straight on)
    const G = M.gap, many = R.map(b => R.filter(c => c === b).length), far = (a, b) => (R[a] === R[b] && !M.round ? Math.max(G, .82 * Math.max(R[a][1] - R[a][0], R[a][3] - R[a][2]) / (M.rows && many[a] > 7 ? many[a] / M.rows : many[a])) : G);
    let best = null, least = 1e9; for (let go = 0; go < 24; go++) {
      const p = R.map((b, i) => (M.round ? (() => { const a = mix(b[4], b[5], rnd()) * D, r = mix(b[0], b[1], rnd()); return [r * Math.sin(a), mix(b[2], b[3], rnd()), r * Math.cos(a)]; })() : [mix(b[0], b[1], rnd()), mix(b[2], b[3], rnd()), mix(b[4], b[5], rnd())]));
      for (let q = 0; q < 900; q++) {
        const f = p.map(() => [0, 0]), cool = 1 - q / 900; for (const [a, b, c] of links) for (let d = 0; d < 2; d++) { const v = (on(p[b], d) - on(p[a], d)) * .010 * (1 + .3 * c); f[a][d] += v / Math.sqrt(deg[a]); f[b][d] -= v / Math.sqrt(deg[b]); }
        // (seen from the front, places part in the picture's plane; those who share a room share out its whole length, in two rows where they are many and one sees its depth)
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const x = on(p[b], 0) - on(p[a], 0) || .1, y = on(p[b], 1) - on(p[a], 1) || .1, l = Math.hypot(x, y), g = far(a, b); if (l < 1.6 * g) { const v = l < g ? .5 * (g - l) / l : .05 * (1.6 * g - l) / l; f[a][0] -= x * v; f[a][1] -= y * v; f[b][0] += x * v; f[b][1] += y * v; } }
        // (nor do they meet when the muscle is shortest: the disc and all that hangs on it come so far nearer to the middle line)
        if (M.swing) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (R[a][6] && !R[b][6]) { const s = M.swing, x = on(p[b], 0) - on(p[a], 0) - s * E[0][0] || .1, y = on(p[b], 1) - on(p[a], 1) - s * E[1][0] || .1, l = Math.hypot(x, y); if (l < .8 * G) { const v = .5 * (.8 * G - l) / l; f[a][0] -= x * v; f[a][1] -= y * v; f[b][0] += x * v; f[b][1] += y * v; } }
        for (let i = 0; i < n; i++) { for (let d = 0; d < 2; d++) { const v = Math.max(-G, Math.min(G, f[i][d])) + (rnd() - .5) * G * .3 * cool * cool; for (let c = 0; c < 3; c++) if (E[d][c]) p[i][c] += v * E[d][c]; } hold(p[i], i); }
      }
      let e = 0; for (const [a, b] of links) e += Math.hypot(on(p[a], 0) - on(p[b], 0), on(p[a], 1) - on(p[b], 1)) / G; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const l = Math.hypot(on(p[b], 0) - on(p[a], 0), on(p[b], 1) - on(p[a], 1)) / far(a, b); if (l < 1) e += 60 * (1 - l) ** 2; } if (M.swing) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (R[a][6] && !R[b][6]) { const l = Math.hypot(on(p[b], 0) - on(p[a], 0) - M.swing * E[0][0], on(p[b], 1) - on(p[a], 1) - M.swing * E[1][0]) / (.8 * G); if (l < 1) e += 60 * (1 - l) ** 2; } if (e < least) { least = e; best = p; }
    }
    if (M.at) for (const [i, q] of M.nodes.entries()) { if (!M.at[q[0]]) throw Error(`${k}: ${q[0]} has no place`); best[i] = M.at[q[0]]; }      // (at: laid by hand on the thing as it is drawn)
    // (ours: how many of our own proteins each of the virus's was caught holding on to, and how many all together: counted in that list)
    const O = M.ours && Object.values(JSON.parse(fs.readFileSync(new URL('../../../' + M.ours, import.meta.url), 'utf8')).genes), held = c => O.filter(v => v[0].includes(c)).length;
    out[k] = { ...(O ? { ours: O.filter(v => v[0].some(c => M.nodes.some(q => q[0] === c))).length } : {}), ...(M.eye ? { eye: M.eye } : {}), ...(M.at ? { hand: 1 } : {}), nodes: M.nodes.map(([a, room, what, src, where], i) => [a, `${what.charAt(0).toUpperCase() + what.slice(1)}. ${where || R[i][7] || R[i][R[i].length - 1]}.`, /^\d/.test(src) ? 'PubMed ' + src : src, r1(best[i][0]), r1(best[i][1]), r1(best[i][2] + (TOP[k] ? TOP[k](best[i][0], best[i][1]) : 0)), M.round ? 0 : R[i][6], room, ...(O ? [held(a)] : [])]), links };
  }
  return out;
}
