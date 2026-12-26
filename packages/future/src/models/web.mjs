// The night Earth's data (data/web.bin): what sets/web.js draws. Offline: node packages/future/src/models/web.mjs, with FUTURE_SRC the
// folder of downloads (src/notes/web.md says where each came from). Everything is on a map of 360 by 180 degrees, north on top.
// The planet they lie on is planet.js with its own maps (src/notes/planet.md).
//   arrays    lamp* (points of light: the strongest places on the lamps' map, bright ones first), line* (the cables' and
//             the land lines' routes, with the time the light reaches each point), port (the towns where cables come ashore), town, tieOf,
//             tie (friendships: how many each town has with towns of higher number, and with which)
//   --only lamps|cables|ties   does that part again and takes the others from the work folder
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { story } from '../../../../tools/forms/models.mjs';
const { src, write } = story(import.meta.url);
const D = Math.PI / 180, args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '', WORK = process.env.FUTURE_WORK || path.join(os.tmpdir(), 'future-web'); fs.mkdirSync(WORK, { recursive: true });
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const dir = (la, lo) => [Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D), Math.cos(la * D) * Math.cos(lo * D)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], arc = (a, b) => Math.acos(clamp(dot(a, b), -1, 1)), norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, back = d => [Math.asin(clamp(d[1], -1, 1)) / D, Math.atan2(d[0], d[2]) / D];
const KM = 6371;
// ------------------------------------------------------------------ files
// a picture as bytes (ImageMagick reads and writes them): w x h x n
const pic = (f, w, h, n = 1, more = []) => new Uint8Array(execFileSync('convert', [f, ...more, '-resize', `${w}x${h}!`, '-depth', '8', n === 1 ? 'gray:-' : 'rgb:-'], { maxBuffer: 1 << 30 }));
// rings of a shapefile of areas: [[x, y, ...], ...]
function rings(f) {
  const b = fs.readFileSync(f), out = []; let p = 100;
  while (p < b.length) { const len = b.readInt32BE(p + 4) * 2, q = p + 8; if (b.readInt32LE(q) === 5) { const np = b.readInt32LE(q + 36), n = b.readInt32LE(q + 40), at = i => (i < np ? b.readInt32LE(q + 44 + 4 * i) : n), P = q + 44 + 4 * np; for (let i = 0; i < np; i++) { const r = []; for (let k = at(i); k < at(i + 1); k++) r.push(b.readDoubleLE(P + 16 * k), b.readDoubleLE(P + 16 * k + 8)); out.push(r); } } p = q + len; }
  return out;
}
function table(f) {   // a dBASE table: [{ field: text }]
  const b = fs.readFileSync(f), n = b.readUInt32LE(4), hl = b.readUInt16LE(8), rl = b.readUInt16LE(10), F = []; let o = 1;
  for (let p = 32; b[p] !== 13; p += 32) { F.push([b.toString('latin1', p, p + 11).replace(/\0.*$/, '').toLowerCase(), o, b[p + 16]]); o += b[p + 16]; }
  return Array.from({ length: n }, (_, i) => Object.fromEntries(F.map(([k, a, l]) => [k, b.toString('utf8', hl + i * rl + a, hl + i * rl + a + l).trim()])));
}
// areas filled, 1 inside (each ring turns its inside over: lakes and holes come out by themselves)
function fill(rs, W, H) {
  const m = new Uint8Array(W * H), rows = Array.from({ length: H }, () => []);
  for (const r of rs) for (let i = 0; i < r.length - 2; i += 2) {
    let x0 = (r[i] + 180) / 360 * W, y0 = (90 - r[i + 1]) / 180 * H, x1 = (r[i + 2] + 180) / 360 * W, y1 = (90 - r[i + 3]) / 180 * H; if (y0 === y1) continue; if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
    for (let j = Math.max(0, Math.ceil(y0 - .5)); j < H && j + .5 < y1; j++) rows[j].push(x0 + (x1 - x0) * (j + .5 - y0) / (y1 - y0));
  }
  rows.forEach((X, j) => { X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.ceil(X[k] - .5)); i < W && i + .5 <= X[k + 1]; i++) m[j * W + i] = 1; });
  return m;
}
// how far each point is from the nearest one of the other kind (exact; W wraps round)
function far(m, W, H, kind, most) {
  const INF = 1e9, d = new Float32Array(W * H).fill(INF), lim = Math.ceil(most);
  for (let j = 0; j < H; j++) { let c = INF; for (let i = -lim; i < W + lim; i++) { const k = j * W + (i + W) % W; c = m[k] === kind ? 0 : c + 1; if (c < d[k]) d[k] = c; } c = INF; for (let i = W + lim - 1; i >= -lim; i--) { const k = j * W + (i + W) % W; c = m[k] === kind ? 0 : c + 1; if (c < d[k]) d[k] = c; } }
  const o = new Float32Array(W * H);
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { let b = most * most; for (let e = Math.max(0, j - lim); e <= Math.min(H - 1, j + lim); e++) { const v = d[e * W + i], q = v * v + (e - j) * (e - j); if (q < b) b = q; } o[j * W + i] = Math.sqrt(b); }
  return o;
}

const kept = (k, make) => { const f = path.join(WORK, k + '.json'); if (only && only !== k && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f), (n, v) => (v && v.b64 ? (v.t ? new ({ u8: Uint8Array, u16: Uint16Array, s16: Int16Array })[v.t](new Uint8Array(Buffer.from(v.b64, 'base64')).buffer) : Buffer.from(v.b64, 'base64')) : v)); console.log(k); const t = Date.now(), r = make(), T = a => (a instanceof Uint16Array ? 'u16' : a instanceof Int16Array ? 's16' : 'u8'); fs.writeFileSync(f, JSON.stringify(r, function (n, v) { const x = this[n]; return Buffer.isBuffer(x) ? { b64: x.toString('base64') } : ArrayBuffer.isView(x) ? { t: T(x), b64: Buffer.from(x.buffer, x.byteOffset, x.byteLength).toString('base64') } : v; })); console.log(`  ${((Date.now() - t) / 1000).toFixed(1)} s`); return r; };

const land8 = () => { const f = path.join(WORK, 'land8.bin'); if (fs.existsSync(f)) return new Uint8Array(fs.readFileSync(f)); const m = fill([...rings(src('web/ne_10m_land/ne_10m_land.shp')), ...rings(src('web/ne_50m_lakes/ne_50m_lakes.shp')).filter(r => { let a = 0; for (let i = 0; i < r.length - 2; i += 2) a += r[i] * r[i + 3] - r[i + 2] * r[i + 1]; return Math.abs(a) > .25; })], 8192, 4096); fs.writeFileSync(f, m); return m; };
const GREY = 'web/BlackMarble_2016_3km_gray.jpg';
const places = table(src('web/ne_10m_populated_places_simple/ne_10m_populated_places_simple.dbf')).map(r => ({ name: r.name, land: r.adm0name, la: +r.latitude, lo: +r.longitude, pop: +r.pop_max }));
const put16 = (la, lo) => [Math.round((90 - la) / 180 * 65535), Math.round((lo + 180) / 360 * 65535) & 65535];

// ================================================================== the lamps
// how white a country's street lamps look from above (0 sodium gold, 1 white; roughly, from station photographs: drawn, not measured)
const WHITE = { Germany: .72, Netherlands: .45, Belgium: .12, 'United Kingdom': .38, Ireland: .3, France: .28, Italy: .62, Spain: .22, Portugal: .16, Japan: 1, 'South Korea': .8, Taiwan: .6, China: .5, India: .66, Pakistan: .6, Bangladesh: .7, Egypt: .4, Israel: .6, 'Saudi Arabia': .5, 'United Arab Emirates': .55, Iran: .5, Russia: .28, Ukraine: .35, Poland: .3, Denmark: .5, Sweden: .42, Norway: .4, Finland: .4, 'United States of America': .42, Canada: .3, Mexico: .4, Brazil: .25, Argentina: .35, Chile: .3, Australia: .4, 'South Africa': .3, Nigeria: .5, Turkey: .36, Switzerland: .4, Austria: .4, Indonesia: .55, Vietnam: .6, Thailand: .6, Philippines: .6, Malaysia: .4, Singapore: .5 };
const lamps = kept('lamps', () => {
  const PW = 13500, PH = 6750, G = pic(src(GREY), PW, PH), R = rng(5), K = .0266667;
  // the light round each place, and what stands out of it. Taken brightest first, each keeping others off for a chance distance: closer where the story looks closest
  const list = []; for (let j = 600; j < 5550; j++) for (let i = 0; i < PW; i++) if (G[j * PW + i] > 26) list.push(j * PW + i);
  const val = new Float32Array(list.length); for (let q = 0; q < list.length; q++) { const k = list[q], j = Math.floor(k / PW), i = k % PW; let s = 0; for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) s += G[(j + e) * PW + (i + f + PW) % PW] * (e || f ? .5 : 1); val[q] = s / 5; }
  const key = val.map(v => v * (.62 + .76 * R()) ), ord = Uint32Array.from(list, (e, i) => i).sort((a, b) => key[b] - key[a]), off = new Uint8Array(PW * PH), got = [];
  const close = (la, lo) => { const near = step(16, 7, Math.max(Math.abs(la - 48) * .8 - 2, Math.abs(lo - 5) * .55 - 3)), us = step(20, 8, Math.max(Math.abs(la - 39), Math.abs(lo + 80) * .7)); return Math.max(near, .35 * us); };
  for (const q of ord) {
    const k = list[q]; if (off[k]) continue; const j = Math.floor(k / PW), i = k % PW, la = 90 - (j + .5) * K, lo = (i + .5) * K - 180, c = close(la, lo), v = val[q]; if (v < 34 - 12 * c) continue;
    const r = (1.5 + 3.6 * (1 - c)) * (.7 + .9 * R()) * (v > 200 ? .85 : 1), n = Math.ceil(r), kx = 1 / Math.max(.2, Math.cos(la * D));
    for (let e = -n; e <= n; e++) for (let f = -Math.ceil(n * kx); f <= n * kx; f++) if (e * e + f * f / (kx * kx) <= r * r) off[(j + e) * PW + (i + f + PW) % PW] = 1;
    let s = 0; for (let e = -4; e < 5; e++) for (let f = -4; f < 5; f++) s += G[(j + e) * PW + (i + f + PW) % PW]; got.push({ la, lo, v, round: s / 81, c });
  }
  console.log('  strong places:', list.length, 'taken:', got.length, 'near Europe:', got.filter(g => g.c > .5).length);
  // how much light each one gives: steep, as it really is
  for (const g of got) g.l = Math.pow(g.v / 255, 1.9) * (.45 + .55 * g.round / 255) * (.75 + .5 * R()); got.sort((a, b) => b.l - a.l);
  const N = Math.min(26000, got.length), take = got.slice(0, N), cell = new Map(); for (const p of places) { const k = Math.floor(p.la / 4) * 100 + Math.floor(p.lo / 4); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(p); }
  const at = new Uint16Array(2 * N), li = new Uint8Array(4 * N);
  take.forEach((g, i) => {
    let b = 1e9, who = null; const a = Math.floor(g.la / 4), o = Math.floor(g.lo / 4); for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) for (const p of cell.get((a + e) * 100 + o + f) || []) { const d = (p.la - g.la) ** 2 + ((p.lo - g.lo) * Math.cos(g.la * D)) ** 2; if (d < b) { b = d; who = p; } }
    const w = who ? (WHITE[who.land] ?? .35) : .35, town = who ? (Math.sin(who.la * 91.7 + who.lo * 37.3) * 43758.5453 % 1 + 1) % 1 : .5, white = clamp(w + .42 * (town - .5) + .22 * (R() - .5) + .10 * g.v / 255);
    at.set(put16(g.la, g.lo), 2 * i); li.set([Math.round(255 * Math.sqrt(clamp(g.l * 1.15))), Math.round(255 * white), 0, Math.round(255 * R())], 4 * i);
  });
  return { at, li, near: take.filter(g => g.c > .5).length };
});
console.log('lamps', lamps.at.length / 2, 'near', lamps.near);

// ================================================================== the cables
// Real systems and their landing towns (cables.json); how each lies between them is worked out here: the shortest way over a grid of the
// sea, a little dearer close to a shore and where a slow chance field is high (another one for each system, so that those that share a
// way lie a few kilometres apart), across Egypt by land as they really go
const GW = 3600, GH = 1800, CELL = .1;
const heap = () => { const k = [], v = []; return { get n() { return k.length; }, push(a, b) { let i = k.length; k.push(a); v.push(b); while (i) { const p = (i - 1) >> 1; if (k[p] <= a) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = a; v[i] = b; }, pop() { const r = v[0], a = k.pop(), b = v.pop(), n = k.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= a) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = a; v[i] = b; } return r; } }; };
const noise = seed => { const R = rng(seed), T = Array.from({ length: 24 }, () => { const f = 3 + 22 * R() ** 1.5; return [dir(180 * R() - 90, 360 * R()).map(v => v * f), 6.283 * R(), 1 / Math.sqrt(f)]; }); let s = 0; T.forEach(t => (s += t[2] ** 2)); s = 1 / Math.sqrt(s / 2); return p => { let v = 0; for (const [d, o, a] of T) v += a * Math.sin(dot(d, p) + o); return v * s; }; };
const noise3 = (seed, f0, f1) => { const R = rng(seed), T = Array.from({ length: 9 }, () => { const f = f0 + (f1 - f0) * R(); return [norm([R() - .5, R() - .5, R() - .5]).map(v => v * f), 6.283 * R(), 1 / f]; }); let s = 0; T.forEach(t => (s += t[2] ** 2)); s = 1 / Math.sqrt(s / 2); return p => { let v = 0; for (const [d, o, a] of T) v += a * Math.sin(dot(d, p) + o); return v * s; }; };
const STEP = []; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const g = (a, b) => (b ? g(b, a % b) : a); if ((i || j) && g(Math.abs(i), Math.abs(j)) === 1) STEP.push([i, j]); }
// the cheapest way over the grid from a to b ([la, lo]); cost(k): what a cell costs, Infinity: not at all; least: the smallest cost there is
const G0 = new Float64Array(GW * GH), FROM = new Int32Array(GW * GH), SEEN = new Int32Array(GW * GH), DONE = new Int32Array(GW * GH); let RUN = 0;
const cellAt = (la, lo) => clamp(Math.floor((90 - la) / CELL), 0, GH - 1) * GW + (Math.floor((lo + 180) / CELL) % GW + GW) % GW, atCell = k => [90 - (Math.floor(k / GW) + .5) * CELL, (k % GW + .5) * CELL - 180];
function way(a, b, cost, least = 1) {
  const D3 = k => dir(...atCell(k)); RUN++;
  // (a landing town may lie a little inland on the grid: it begins at the nearest cell that is open)
  const open = p => { const k = cellAt(...p); if (cost(k) < 1e6) return k; let q = -1, best = 1e9; const j0 = Math.floor(k / GW), i0 = k % GW; for (let e = -14; e <= 14; e++) for (let f = -20; f <= 20; f++) { const c = clamp(j0 + e, 0, GH - 1) * GW + (i0 + f + GW) % GW, d = e * e + (f * Math.cos(p[0] * D)) ** 2; if (d < best && cost(c) < 1e6) { best = d; q = c; } } return q; };
  const s = open(a), t = open(b), T = D3(t), h = heap(); if (s < 0 || t < 0) return null; G0[s] = 0; SEEN[s] = RUN; FROM[s] = -1; h.push(0, s);
  while (h.n) {
    const k = h.pop(); if (k === t) break; if (DONE[k] === RUN) continue; DONE[k] = RUN; const j = Math.floor(k / GW), i = k % GW, p = D3(k), gk = G0[k];
    for (const [f, e] of STEP) {
      const y = j + e; if (y < 60 || y >= GH - 60) continue; const c = y * GW + (i + f + GW) % GW; if (DONE[c] === RUN) continue; let co = cost(c); if (co > 1e6) continue;
      const n = Math.max(Math.abs(e), Math.abs(f)); let bad = false; for (let q = 1; q < n; q++) { const z = cost(Math.round(j + e * q / n) * GW + (Math.round(i + f * q / n) + GW) % GW); if (z > 1e6) { bad = true; break; } co += z; } if (bad) continue; co /= n;
      const q = D3(c), v = gk + arc(p, q) * co; if (SEEN[c] !== RUN || v < G0[c]) { SEEN[c] = RUN; G0[c] = v; FROM[c] = k; h.push(v + arc(q, T) * least * .98, c); }
    }
  }
  if (SEEN[t] !== RUN) return null; const P = []; for (let k = t; k !== -1; k = FROM[k]) P.unshift(atCell(k)); P[0] = a; P[P.length - 1] = b; return P;
}
// a way made a chain of points this far apart (km), and a chain thinned to as few as show it to within off
function chain(P, km) { const Q = [dir(...P[0])]; let left = km; for (let i = 1; i < P.length; i++) { const a = dir(...P[i - 1]), b = dir(...P[i]), d = arc(a, b) * KM; let x = left; while (x < d) { Q.push(norm(a.map((v, e) => v + (b[e] - v) * x / d))); x += km; } left = x - d; } if (left < km * .5 || Q.length < 2) Q.push(dir(...P[P.length - 1])); else Q[Q.length - 1] = dir(...P[P.length - 1]); return Q; }
function thin(Q, off, most) {
  const keep = new Uint8Array(Q.length), S = [[0, Q.length - 1]], step = Q.length > 1 ? arc(Q[Q.length >> 1], Q[(Q.length >> 1) - 1] || Q[1]) * KM : 1; keep[0] = keep[Q.length - 1] = 1;
  while (S.length) { const [a, b] = S.pop(); if (b - a < 2) continue; const n = norm([Q[a][1] * Q[b][2] - Q[a][2] * Q[b][1], Q[a][2] * Q[b][0] - Q[a][0] * Q[b][2], Q[a][0] * Q[b][1] - Q[a][1] * Q[b][0]]); let m = 0, at = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs(dot(n, Q[i])); if (d > m) { m = d; at = i; } } if (m * KM > off || (b - a) * step > most) { if (at < 0 || m * KM <= off) at = (a + b) >> 1; keep[at] = 1; S.push([a, at], [at, b]); } }
  return Q.filter((p, i) => keep[i]);
}
// All the cables' chains laid at once, as ropes lie: drawn straight, kept off the shores (as far as the water and the way to the landing leave
// room), and where several run the same way side by side: close together along a coast, further apart on the open sea. Then the ocean's slow bends.
// field(p): [km to the nearest shore, + over water, its slope along east, north]
const side = (p, t) => [p[1] * t[2] - p[2] * t[1], p[2] * t[0] - p[0] * t[2], p[0] * t[1] - p[1] * t[0]], east = p => { const l = Math.hypot(p[0], p[2]) || 1; return [p[2] / l, 0, -p[0] / l]; };
const tanAt = (q, k) => norm(q[Math.min(q.length - 1, k + 1)].map((v, e) => v - q[Math.max(0, k - 1)][e]));
function ropes(C, field, rounds) {
  const N = C.map(c => c.q.length), run = C.map((c, i) => c.q.map((p, k) => Math.min(k, N[i] - 1 - k) * c.step)); let near = null;
  const look = () => {      // (who lies beside whom, and which way: of every other chain its nearest point, if it runs the same way)
    const cell = new Map(), R = 150 / KM, key = p => Math.floor(p[0] / R) * 4e6 + Math.floor(p[1] / R) * 2e3 + Math.floor(p[2] / R); C.forEach((c, i) => c.q.forEach((p, k) => { const e = key(p); if (!cell.has(e)) cell.set(e, []); cell.get(e).push([i, k]); }));
    near = C.map((c, i) => c.q.map((p, k) => {
      if (!k || k === N[i] - 1) return null; const t = tanAt(c.q, k), by = new Map();
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const [j, m] of cell.get((Math.floor(p[0] / R) + a) * 4e6 + (Math.floor(p[1] / R) + b) * 2e3 + Math.floor(p[2] / R) + d) || []) { if (j === i) continue; const g = arc(p, C[j].q[m]) * KM; if (g > 140) continue; const o = by.get(j); if (!o || g < o[0]) by.set(j, [g, m]); }
      const L = []; for (const [j, [, m]] of by) if (m && m < N[j] - 1 && Math.abs(dot(t, tanAt(C[j].q, m))) > .88) L.push(j, m); return L.length ? L : null;
    }));
  };
  const even = c => { const q = c.q, n = q.length; if (n < 4) return; const L = [0]; for (let k = 1; k < n; k++) L.push(L[k - 1] + arc(q[k - 1], q[k])); let j = 1; const o = [q[0]]; for (let k = 1; k < n - 1; k++) { const x = L[n - 1] * k / (n - 1); while (L[j] < x) j++; const u = (x - L[j - 1]) / ((L[j] - L[j - 1]) || 1); o.push(norm(q[j - 1].map((v, e) => v + (q[j][e] - v) * u))); } o.push(q[n - 1]); c.q = o; };
  for (let r = 0; r < rounds; r++) {
    if (r % 6 === 0) C.forEach(even); if (r % 12 === 0 && r > 50) look(); const str = r > rounds - 40 ? .5 : .4;
    C.forEach((c, i) => {
      const q = c.q, O = q.slice(), n = N[i], fo = new Float64Array(n), FD = O.map(field), S = O.map((p, k) => { if (!k || k === n - 1) return null; let t = tanAt(O, k); if (dot(t, east(p)) + .35 * t[1] < 0) t = t.map(x => -x); return side(p, t); });
      for (let k = 1; k < n - 1; k++) { const L = near && near[i][k]; if (!L) continue; const open = step(70, 380, FD[k][0]), gap = (13 + 62 * open) * (.3 + .7 * Math.min(1, run[i][k] / (300 + 500 * open))); let f = 0, m1 = 0; for (let m = 0; m < L.length; m += 2) { const o = C[L[m]].q[L[m + 1]], u = dot(S[k], o) * KM, g = Math.abs(u) < 1.5 ? (i < L[m] ? 1 : -1) * 1.5 : u, a = Math.abs(g); if (a < gap) { f -= Math.sign(g) * (gap - a) * .30; m1++; } else f += (1 - open) * Math.sign(g) * Math.min(1.2, (a - gap) * .03); } fo[k] = Math.max(-9, Math.min(9, f / Math.sqrt(1 + m1))); }
      for (let e = 0; e < 4; e++) { const T = fo.slice(); for (let k = 1; k < n - 1; k++) fo[k] = .25 * T[k - 1] + .5 * T[k] + .25 * T[k + 1]; }
      for (let k = 1; k < n - 1; k++) {
        const p = O[k], v = [0, 0, 0], [d, gx, gy] = FD[k], m = Math.max(1, Math.min(k, n - 1 - k, 15, Math.floor((d - 50) / 40))); for (let e = 0; e < 3; e++) v[e] = str * (.5 * (O[k - m][e] + O[k + m][e]) - p[e]);      // (far from land the pull reaches further: a long leg is soon straight)
        if (m > 1) { const l = dot(v, p); for (let e = 0; e < 3; e++) v[e] -= l * p[e]; }
        const want = Math.min(85, 6 + .42 * run[i][k]); if (d < want) { const E = east(p), F = side(p, E), a = Math.min(8, .16 * (want - d)) / KM; for (let e = 0; e < 3; e++) v[e] += a * (gx * E[e] + gy * F[e]); }
        for (let e = 0; e < 3; e++) v[e] += fo[k] / KM * S[k][e];
        q[k] = norm([p[0] + v[0], p[1] + v[1], p[2] + v[2]]);
      }
    });
  }
  // the open sea: slow bends of some hundred kilometres, nearly the same field for all, so that those side by side stay so
  const bx = noise3(41, 1.5, 5), by = noise3(97, 1.5, 5); C.forEach((c, i) => { const own = noise3(500 + c.s, 3, 8), wx = c.s * 1.7; c.q = c.q.map((p, k) => { if (!k || k === N[i] - 1) return p; const w = step(60, 700, field(p)[0]) * step(60, 1200, run[i][k]) / KM, E = east(p), F = side(p, E), a = bx(p) * 120 + 28 * own(p), b = by(p) * 120 + 28 * own([p[1], p[2] + wx, p[0]]); return norm(p.map((v, e) => v + w * (a * E[e] + b * F[e]))); }); });
  for (let r = 0; r < 52; r++) C.forEach((c, i) => { if (r === 40) even(c); const O = c.q.slice(), n = N[i]; for (let k = 1; k < n - 1; k++) { const m = r < 18 ? Math.max(1, Math.min(k, n - 1 - k, 9, Math.floor((field(O[k])[0] - 60) / 25))) : 1; let p = norm(O[k].map((v, e) => .5 * v + .25 * (O[k - m][e] + O[k + m][e]))); const F = field(p), want = Math.min(62 - 1.4 * r, .35 * run[i][k]); if (F[0] < want && r < 44) { const E = east(p), S = side(p, E), a = Math.min(10, .28 * (want - F[0])) / KM; p = norm(p.map((v, e) => v + a * (F[1] * E[e] + F[2] * S[e]))); } c.q[k] = p; } });
  let on = 0, all = 0; C.forEach((c, i) => c.q.forEach((p, k) => { if (run[i][k] > 40) { all++; if (field(p)[0] < -8) on++; } })); console.log('  over land', on, 'of', all, 'points');
}
// twenty-three more systems, so that the picture is as full as the seas are: landing towns from each one's page on Wikipedia (read 23
// December 2026), places typed in by hand, good to about 20 km, like those of cables.json. A leg that crosses land ends before it
const P_ = s => s.split(';').map(x => { const [n, a, b] = x.split(','); return { place: n, lat: +a, lon: +b }; });
const MORE = [
  ['Apollo', ['Bude,50.83,-4.56;Shirley NY,40.79,-72.87', 'Lannion,48.76,-3.55;Manasquan NJ,40.11,-74.04']], ['Havfrue', ['Wall NJ,40.15,-74.03;Lecanvey,53.78,-9.7', 'Wall NJ,40.15,-74.03;Kristiansand,58.1,8.0;Blaabjerg,55.75,8.15']],
  ['TGN Atlantic', ['Wall NJ,40.15,-74.03;Highbridge,51.22,-2.99']], ['FARICE-1', ['Seydisfjordur,65.26,-13.9;Funningsfjordur,62.24,-6.93;Dunnet Bay,58.62,-3.35']], ['DANICE', ['Landeyjasandur,63.6,-20.2;Blaabjerg,55.75,8.15']],
  ['SAm-1', ['Boca Raton,26.36,-80.07;Isla Verde,18.44,-66.0;Fortaleza,-3.72,-38.52;Salvador,-12.97,-38.45;Rio de Janeiro,-22.98,-43.2;Santos,-23.98,-46.3;Las Toninas,-36.48,-56.7', 'Boca Raton,26.36,-80.07;Puerto Barrios,15.73,-88.6', 'Puerto San Jose,13.92,-90.82;Salinas,-2.2,-80.97;Mancora,-4.1,-81.05;Lurin,-12.28,-76.9;Arica,-18.48,-70.32;Valparaiso,-33.03,-71.64']],
  ['PC-1', ['Shima,34.3,136.8;Ajigaura,36.38,140.61;Harbour Pointe,47.89,-122.33', 'Grover Beach,35.12,-120.63;Shima,34.3,136.8', 'Harbour Pointe,47.89,-122.33;Grover Beach,35.12,-120.63']],
  ['APCN-2', ['Katong,1.3,103.9;Kuantan,3.8,103.36;Batangas,13.7,121.0;Lantau,22.23,113.93;Shantou,23.35,116.68;Chongming,31.5,121.85;Busan,35.17,129.15;Kitaibaraki,36.8,140.76;Chikura,34.95,139.95', 'Chikura,34.95,139.95;Tamsui,25.17,121.44;Katong,1.3,103.9']],
  ['SAT-3/WASC', ['Sesimbra,38.44,-9.1;Chipiona,36.74,-6.43;Alta Vista,28.12,-15.42;Dakar,14.68,-17.46;Abidjan,5.32,-4.02;Accra,5.57,-0.1;Cotonou,6.35,2.42;Lagos,6.42,3.42;Douala,3.9,9.5;Libreville,0.4,9.44;Cacuaco,-8.78,13.37;Melkbosstrand,-33.72,18.44']],
  ['ARCOS-1', ['North Miami,25.93,-80.12;Cancun,21.16,-86.83;Ladyville,17.55,-88.28;Puerto Cortes,15.84,-87.95;Puerto Cabezas,14.03,-83.38;Puerto Limon,9.99,-83.03;Cartagena,10.42,-75.55;Willemstad,12.11,-68.93;San Juan,18.47,-66.1;Punta Cana,18.58,-68.37;Puerto Plata,19.8,-70.69;Nassau,25.06,-77.35;North Miami,25.93,-80.12']],
  ['Australia-Japan Cable', ['Shima,34.3,136.8;Maruyama,35.0,139.97;Tumon Bay,13.51,144.8;Oxford Falls,-33.73,151.3']],
  ['Atlantic Crossing 1', ['Shirley NY,40.79,-72.87;Whitesand Bay,50.08,-5.7;Beverwijk,52.49,4.6;Westerland,54.91,8.31;Shirley NY,40.79,-72.87']], ['Amitie', ['Lynn MA,42.46,-70.95;Bude,50.83,-4.56', 'Lynn MA,42.46,-70.95;Le Porge,44.87,-1.21']], ['EXA Express', ['Halifax,44.6,-63.5;Cork,51.8,-8.3;Brean,51.29,-3.01']],
  ['Europe India Gateway', ['Bude,50.83,-4.56;Sesimbra,38.44,-9.1;Gibraltar,36.14,-5.34;Marseille,43.3,5.37;Monaco,43.73,7.43;Tripoli (Libya),32.9,13.18;Alexandria,31.2,29.9;Suez,29.97,32.55;Jeddah,21.49,39.18;Djibouti,11.59,43.15;Muscat,23.61,58.59;Fujairah,25.12,56.33;Mumbai,19.08,72.88']],
  ['I-ME-WE', ['Marseille,43.3,5.37;Catania,37.5,15.09;Tripoli (Lebanon),34.45,35.81;Alexandria,31.2,29.9;Jeddah,21.49,39.18;Fujairah,25.12,56.33;Karachi,24.86,67.01;Mumbai,19.08,72.88']],
  ['AAE-1', ['Marseille,43.3,5.37;Bari,41.13,16.87;Chania,35.52,24.02;Abu Talat,31.03,29.69;Jeddah,21.49,39.18;Djibouti,11.59,43.15;Aden,12.8,45.03;Al Bustan,23.57,58.61;Fujairah,25.12,56.33;Karachi,24.86,67.01;Mumbai,19.08,72.88;Ngwe Saung,16.86,94.4;Satun,6.62,100.07', 'Fujairah,25.12,56.33;Doha,25.3,51.55', 'Songkhla,7.2,100.6;Sihanoukville,10.63,103.5;Vung Tau,10.35,107.08;Hong Kong,22.24,114.17']],
  ['PEACE', ['Marseille,43.3,5.37;Bizerte,37.27,9.87;Mellieha,35.96,14.36;Geroskipou,34.75,32.45;Abu Talat,31.03,29.69;Jeddah,21.49,39.18;Djibouti,11.59,43.15;Karachi,24.86,67.01;Kulhudhuffushi,6.62,73.07;Singapore (Tuas),1.3,103.65', 'Djibouti,11.59,43.15;Berbera,10.44,45.01;Bosaso,11.28,49.18;Mogadishu,2.04,45.34;Mombasa,-4.04,39.67;Victoria (Seychelles),-4.62,55.45']],
  ['Equiano', ['Sesimbra,38.44,-9.1;Lome,6.13,1.22;Lekki,6.44,3.55;Ruperts (St Helena),-15.92,-5.72;Swakopmund,-22.68,14.53;Melkbosstrand,-33.72,18.44']], ['EASSy', ['Mtunzini,-28.95,31.75;Maputo,-25.97,32.57;Toliary,-23.35,43.67;Moroni,-11.7,43.25;Dar es Salaam,-6.8,39.29;Mombasa,-4.04,39.67;Mogadishu,2.04,45.34;Djibouti,11.59,43.15;Massawa,15.61,39.45;Port Sudan,19.6,37.22']],
  ['Africa Coast to Europe', ['Penmarch,47.8,-4.37;Carcavelos,38.68,-9.33;Tenerife,28.4,-16.3;Nouakchott,18.1,-16.03;Dakar,14.68,-17.46;Banjul,13.45,-16.58;Conakry,9.51,-13.71;Freetown,8.48,-13.23;Monrovia,6.3,-10.8;Abidjan,5.32,-4.02;Accra,5.57,-0.1;Cotonou,6.35,2.42;Lagos,6.42,3.42;Kribi,2.94,9.91;Bata,1.86,9.77;Libreville,0.4,9.44;Sao Tome,0.34,6.73;Duynefontein,-33.7,18.44']],
  ['Asia Pacific Gateway', ['Katong,1.3,103.9;Kuantan,3.8,103.36;Songkhla,7.2,100.6;Da Nang,16.07,108.22;Hong Kong,22.24,114.17;Toucheng,24.86,121.82;Nanhui,31.0,121.9;Chongming,31.5,121.85;Busan,35.17,129.15;Shima,34.3,136.8;Maruyama,35.0,139.97']], ['C-Lion1', ['Helsinki,60.15,25.04;Hanko,59.82,22.97;Rostock,54.15,12.1']],
];
const cables = kept('cables', () => {
  const L8 = land8(), sea = new Uint8Array(GW * GH), shore = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { let n = 0; for (let e = 0; e < 3; e++) for (let f = 0; f < 3; f++) n += L8[Math.floor((j + (e + .5) / 3) / GH * 4096) * 8192 + Math.floor((i + (f + .5) / 3) / GW * 8192)]; sea[j * GW + i] = n < 5 ? 1 : 0; }
  const isle = (la, lo, r) => { const j = Math.floor((90 - la) / CELL), i = Math.floor((lo + 180) / CELL); for (let e = -r; e <= r; e++) for (let f = -r; f <= r; f++) sea[(j + e) * GW + i + f] = 1; };
  isle(35.95, -5.5, 1); isle(35.95, -5.8, 1); isle(12.5, 43.35, 1); isle(12.7, 43.2, 1); isle(1.2, 103.75, 1); isle(1.22, 103.95, 1); isle(1.2, 104.1, 1); isle(51, 1.45, 1); isle(29.8, 32.55, 1); isle(29.6, 32.55, 1);
  for (let la = 29.8; la <= 31.35; la += .05) isle(la, 32.35, 0); for (let u = 0; u <= 1; u += .01) isle(31.25 - 1.35 * u, 29.9 + 2.6 * u, 0);   // (Egypt, by land: Port Said and Alexandria to Suez)
  const wet = far(sea, GW, GH, 0, 66), dry = far(sea, GW, GH, 1, 24); for (let k = 0; k < wet.length; k++) shore[k] = Math.round(255 * clamp(1 - wet[k] / 6));
  // how far off the shore a place is (km, under 0 on land), smooth, and which way that grows
  const sd = (la, lo) => { const x = (lo + 180) / CELL - .5, y = clamp((90 - la) / CELL - .5, 0, GH - 2), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, g = (e, f) => { const k = (j + f) * GW + ((i + e) % GW + GW) % GW; return wet[k] ? wet[k] - .5 : .5 - dry[k]; }; return ((g(0, 0) * (1 - a) + g(1, 0) * a) * (1 - b) + (g(0, 1) * (1 - a) + g(1, 1) * a) * b) * 9.5; };
  const field = p => { const [la, lo] = back(p), c = Math.max(.2, Math.cos(la * D)), e = .16, gx = sd(la, lo + e / c) - sd(la, lo - e / c), gy = sd(la + e, lo) - sd(la - e, lo), l = Math.hypot(gx, gy) || 1; return [sd(la, lo), gx / l, gy / l]; };
  const okSea = p => sea[cellAt(...back(p))] === 1;
  const sys = [...JSON.parse(fs.readFileSync(src('web/cables.json'))).cables.map(c => [c.name, c.legs]), ...MORE.map(([n, l]) => [n, l.map(P_)])], lines = [], stops = [], node = (la, lo, name) => { const p = dir(la, lo); let b = -1; stops.forEach((s, i) => { if (arc(s.p, p) * KM < 55) b = b < 0 || arc(s.p, p) < arc(stops[b].p, p) ? i : b; }); if (b < 0) { stops.push({ p, la, lo, name, sys: new Set(), n: 0 }); b = stops.length - 1; } return b; };
  // Each system's way from its first landing to its last is one rope that passes the towns between them at sea, with a branch to each, as they are
  // really built. (Near the coasts, cells a cable already runs through are a little cheaper: those that go the same way go together)
  const used = new Float32Array(GW * GH).fill(1), LEAST = .84, C = []; let bad = 0; sys.forEach(([name, legs], s) => {
    const nz = noise(100 + s * 7), memo = new Map(), cost = k => { if (!sea[k]) return Infinity; let c = memo.get(k); if (c === undefined) memo.set(k, c = 1 + .9 * shore[k] / 255 + .025 * (1 + nz(dir(...atCell(k))))); return c * used[k]; };
    for (const leg of legs) {
      const at = [], W = []; for (let i = 0; i < leg.length; i++) {
        const b = leg[i], B = node(b.lat, b.lon, b.place); if (at.length && at[at.length - 1] === B) continue; stops[B].sys.add(s); stops[B].n++; if (at.length) { const a = leg[i - 1], w = way([a.lat, a.lon], [b.lat, b.lon], cost, LEAST); if (!w) { bad++; console.log('  no way', name, a.place, b.place); continue; } W.push(chain(w, 10)); } at.push(B);
      }
      for (const w of W) for (const p of w) { const k = cellAt(...back(p)), o = 1 - step(500, 150, wet[k] * 9.5); for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) { const z = k + e * GW + f; if (z >= 0 && z < used.length) used[z] = Math.min(used[z], (e || f ? .90 : LEAST) * (1 - o) + o); } }
      let Q = W[0]; for (let i = 1; i < W.length; i++) {      // (where the way in and the way out run through the same water, the rope turns off before it)
        const a = Q, b = W[i], na = Math.min(45, a.length - 2), nb = Math.min(45, b.length - 2); let x = Math.min(5, na), y = Math.min(5, nb); for (let u = 6; u <= na; u++) for (let v = 6; v <= nb; v++) if (u + v > x + y && Math.abs(u - v) < 14 && arc(a[a.length - 1 - u], b[v]) * KM < 45) { x = u; y = v; }
        Q = [...a.slice(0, a.length - x), ...b.slice(y)];
      }
      let q = chain(Q.map(back), 20); if (q.length < 5) q = chain(Q.map(back), 4); q[0] = stops[at[0]].p; q[q.length - 1] = stops[at[at.length - 1]].p; C.push({ s, at, q, step: arc(q[1], q[2] || q[1]) * KM });
    }
    process.stdout.write(`  ${name}`);
  });
  ropes(C, field, 300);
  // ---- how a cable comes ashore: every one that lands at a town comes in along the same line, straight in from the open water, so that those from left
  // and right run together before it, as they do on a chart, and none meets another there in a notch
  const move = (p, d, km) => norm(p.map((v, e) => v + d[e] * km / KM)), offs = new Map(), open = L => { const k = L.map(v => v.toFixed(5)).join(); let o = offs.get(k); if (o) return o; const E = east(L), F = side(L, E), v = [0, 0, 0]; for (const [r, w] of [[25, .6], [55, 1], [95, .8]]) for (let i = 0; i < 32; i++) { const a = i / 32 * 2 * Math.PI, d = E.map((x, e) => x * Math.cos(a) + F[e] * Math.sin(a)), s = clamp(field(move(L, d, r))[0] / 30, -1, 1) * w; for (let e = 0; e < 3; e++) v[e] += d[e] * s; } offs.set(k, o = Math.hypot(...v) > .5 ? norm(v) : null); return o; };
  // a bend from P, leaving along T, to a town L: of many the one that stays in the water, turns most gently and is not much longer than it need be
  const curl = q => { let m = 0; for (let i = 1; i < q.length - 1; i++) { const a = arc(q[i - 1], q[i]) * KM, b = arc(q[i], q[i + 1]) * KM, g = arc(norm(q[i].map((v, e) => v - q[i - 1][e])), norm(q[i + 1].map((v, e) => v - q[i][e]))); m = Math.max(m, g / ((a + b) / 2)); } return m; };      // (the sharpest turn, radians a km)
  const inland = q => { let n = 0; for (let i = 1; i < q.length - 1; i++) if (arc(q[i], q[q.length - 1]) * KM > 14 && field(q[i])[0] < 1) n++; return n / q.length; };
  const land1 = (P, T, L) => {
    const d = arc(P, L) * KM, n = Math.max(7, Math.min(22, Math.round(d / 9))), straight = norm(P.map((v, e) => v - L[e])), S = open(L) || straight; let best = null;
    for (const w of [0, .35, .7, 1]) { const t3 = norm(S.map((v, e) => v * (1 - w) + straight[e] * w)); for (const k0 of [.2, .35, .5, .7]) for (const k3 of [.15, .3, .45, .6]) {
      const a = P.map((v, e) => v + T[e] * k0 * d / KM), b = L.map((v, e) => v + t3[e] * k3 * d / KM), q = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return norm(P.map((x, e) => v * v * v * x + 3 * v * v * u * a[e] + 3 * v * u * u * b[e] + u * u * u * L[e])); });
      let len = 0; for (let i = 1; i <= n; i++) len += arc(q[i - 1], q[i]) * KM; const c = 9 * inland(q) + 30 * Math.max(0, curl(q) - .006) + 8 * curl(q) + .5 * (len / d - 1) + .12 * w; if (!best || c < best.c) best = { c, q, wet: inland(q) < .02 };
    } } return best; };
  const runs = (q, from, to) => { const L = [0]; for (let k = from + 1; k <= to; k++) L.push(L[L.length - 1] + arc(q[k - 1], q[k]) * KM); return L; };
  // (the ropes' own two ends)
  for (const c of C) for (const end of [0, 1]) { let q = end ? c.q.slice().reverse() : c.q.slice(); const n = q.length; let best = null; if (n < 9) continue; for (const km of [70, 110, 160, 230, 320]) { const k = Math.round(km / c.step); if (k < 3 || k > n * .45) continue; const T = norm(q[k - 1].map((v, e) => v - q[k + 1][e])), b = land1(q[k], T, q[0]); if (!b) continue; const cost = b.c + km * 1e-4; if (!best || cost < best.cost) best = { cost, k, q: b.q }; } if (best) { q = [...best.q.slice().reverse(), ...q.slice(best.k + 1)]; c.q = end ? q.reverse() : q; } }
  // (no turn sharper than the sea lets it be: where one is, the rope is drawn smoother there until it is not)
  for (const c of C) { let q = c.q = chain(c.q.map(back), 9), n = q.length; c.step = 9; if (n < 9) continue; for (let r = 0; r < 400; r++) { const O = q.slice(), wt = new Float32Array(n); let any = 0; for (let k = 2; k < n - 2; k++) { const m = Math.min(4, k, n - 1 - k), a = norm(O[k].map((v, e) => v - O[k - m][e])), b = norm(O[k + m].map((v, e) => v - O[k][e])), g = arc(a, b) / (m * 9), F = field(O[k]), most = F[0] > 150 ? .0035 : .0075; if (g < most) continue; any++; for (let z = -m; z <= m; z++) { const i = k + z; if (i < 1 || i > n - 2) continue; wt[i] = Math.max(wt[i], .9 * (1 - Math.abs(z) / (m + 1))); } } for (let i = 1; i < n - 1; i++) if (wt[i]) q[i] = norm(O[i].map((v, e) => v + wt[i] * (.5 * (O[i - 1][e] + O[i + 1][e]) - v))); for (let k = 1; k < n - 1; k++) { if (!wt[k]) continue; const F = field(q[k]), want = Math.min(6, 1.2 * Math.min(k, n - 1 - k)); if (F[0] < want) { const E = east(q[k]), S = side(q[k], E), a = Math.min(4, .3 * (want - F[0])) / KM; q[k] = norm(q[k].map((v, e) => v + a * (F[1] * E[e] + F[2] * S[e]))); } } if (!any) break; } c.q = q; }
  // points where a line must have one: never further than off from the way itself (nearer the shore less), never a turn of more than some 9 degrees at one of them
  const pick = q => { const n = q.length, o = [q[0]]; let i = 0; while (i < n - 1) { let j = i + 1; for (let k = i + 2; k < n; k++) { const g = arc(norm(q[i + 1].map((v, e) => v - q[i][e])), norm(q[k].map((v, e) => v - q[k - 1][e]))) / D, d = arc(q[i], q[k]) * KM, N = side(q[i], norm(q[k].map((v, e) => v - q[i][e]))); let off = 0; for (let m = i + 1; m < k; m++) off = Math.max(off, Math.abs(dot(N, q[m])) * KM); const at = field(q[k])[0]; if (g > 9 || off > (at > 250 ? 2.4 : 1.1) || d > 330) break; j = k; } o.push(q[j]); i = j; } return o; };
  let turn = 0; const lay1 = (s, A, B, q) => { const t = pick(q); for (let i = 1; i < t.length - 1; i++) { const g = arc(norm(t[i].map((v, e) => v - t[i - 1][e])), norm(t[i + 1].map((v, e) => v - t[i][e]))) / D; if (g > 25) console.log('  bend', g.toFixed(0), sys[s][0], back(t[i]).map(v => v.toFixed(1)).join(','), i, t.length); turn = Math.max(turn, g); } lines.push({ kind: 0, s, A, B, q: t }); };
  // (a branch that would cross land goes round it instead, by water, and is drawn smooth again)
  const plain = k => (sea[k] ? 1 + .9 * shore[k] / 255 : Infinity), round = (P, L) => {
    const w = way(back(P), back(L), plain); if (!w) return null; let q = chain(w, 9), n = q.length; q[0] = P; q[n - 1] = L; if (n < 5) return q;
    for (let r = 0; r < 260; r++) { const O = q.slice(); for (let k = 1; k < n - 1; k++) { let p = norm(O[k].map((v, e) => .5 * v + .25 * (O[k - 1][e] + O[k + 1][e]))); const F = field(p), want = Math.min(40, 4 + 4 * Math.min(k, n - 1 - k)); if (F[0] < want) { const E = east(p), T = side(p, E), a = Math.min(8, .3 * (want - F[0])) / KM; p = norm(p.map((v, e) => v + a * (F[1] * E[e] + F[2] * T[e]))); } q[k] = p; } } return q; };
  let rounds = 0; for (const c of C) {      // (cut where a branch leaves it; the branch turns off as a slip road does)
    const q = c.q, n = q.length; let from = 0, A = c.at[0]; for (let i = 1; i < c.at.length - 1; i++) {
      const L = stops[c.at[i]].p; let b = -1, best = 1e9; for (let k = from + 2; k < n - 2; k++) { const d = arc(q[k], L) + Math.max(0, k - from) * 1e-6; if (d < best) { best = d; b = k; } } if (b < 0) continue;
      if (best * KM < 12) { const Z = L.map((v, e) => v - q[b][e]), m = 22; for (let k = -m; k <= m; k++) if (b + k > from && b + k < n - 1) { const w = .5 + .5 * Math.cos(Math.PI * k / (m + 1)); q[b + k] = norm(q[b + k].map((v, e) => v + w * Z[e])); } q[b] = L; lay1(c.s, A, c.at[i], q.slice(from, b + 1)); A = c.at[i]; from = b; continue; }
      let go = null; for (const km of [.5 * best * KM + 20, 1.0 * best * KM + 40, 1.6 * best * KM + 60, 2.4 * best * KM + 90, 3.4 * best * KM + 120]) { const at = Math.max(from + 1, b - Math.max(1, Math.round(km / c.step))), T = norm(q[at + 1].map((v, e) => v - q[at - 1][e])), l = land1(q[at], T, L), cost = l.c + km * 2.5e-4; if (!go || cost < go.cost) go = { cost, at, q: l.q, wet: l.wet }; if (at === from + 1) break; }
      if (!go.wet) { const w = round(q[go.at], L); if (w && inland(w) < inland(go.q)) { go.q = w; rounds++; } }
      const at = go.at; stops.push({ p: q[at], la: 0, lo: 0, name: '', sys: new Set(), n: 0, branch: true }); const J = stops.length - 1; lay1(c.s, A, J, q.slice(from, at + 1)); lay1(c.s, J, c.at[i], go.q); A = J; from = at;
    } lay1(c.s, A, c.at[c.at.length - 1], q.slice(from));
  }
  console.log('  branches led round land', rounds);
  console.log('\n  sharpest bend', turn.toFixed(0), 'degrees; points', lines.reduce((s, l) => s + l.q.length, 0));
  console.log(`\n  ${sys.length} systems, ${lines.length} legs, ${stops.filter(s => !s.branch).length} landings, ${bad} without a way`);
  // ---- the lines over land: between towns that have no other between them, along the lights
  const G = pic(src(GREY), GW, GH), towns = places.filter(p => p.pop > (Math.abs(p.la - 48) < 9 && p.lo > -11 && p.lo < 25 ? 9e5 : p.lo < -60 && p.la > 25 ? 1.5e6 : 2.8e6) && Math.abs(p.la) < 62).sort((a, b) => b.pop - a.pop), T = [];
  for (const p of towns) { const v = dir(p.la, p.lo), gap = Math.abs(p.la - 48) < 9 && p.lo > -11 && p.lo < 25 ? 140 : 230; if (!T.some(q => arc(q.v, v) * KM < gap)) T.push({ v, la: p.la, lo: p.lo, name: p.name, town: true }); }
  stops.forEach((s, i) => { if (!s.branch && !T.some(t => arc(t.v, s.p) * KM < 45)) T.push({ v: s.p, la: s.la, lo: s.lo, stop: i, name: s.name }); });
  const at = T.map(t => { if (t.stop !== undefined) return t.stop; const b = stops.findIndex(s => !s.branch && arc(s.p, t.v) * KM < 45); if (b >= 0) return b; stops.push({ p: t.v, la: t.la, lo: t.lo, name: t.name, sys: new Set(), n: 0, town: true }); return stops.length - 1; });
  const costL = k => (sea[k] ? 9 : 1 / (.12 + Math.min(1, G[k] / 60))), LEASTL = 1 / 1.12; let nt = 0;
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const d = arc(T[i].v, T[j].v); if (d * KM > (T[i].town && T[j].town ? 1500 : 500) || (!T[i].town && !T[j].town) || at[i] === at[j]) continue; if (T.some((t, k) => k !== i && k !== j && Math.max(arc(t.v, T[i].v), arc(t.v, T[j].v)) < d * .985)) continue;
    const w = way([T[i].la, T[i].lo], [T[j].la, T[j].lo], costL, LEASTL); if (!w) continue; let wet = 0; for (const p of w) if (okSea(dir(...p))) wet++; if (wet * CELL * 111 > 90) continue; const Q = chain(w, 12); for (let r = 0; r < 14; r++) { const O = Q.slice(); for (let k = 1; k < Q.length - 1; k++) Q[k] = norm(O[k].map((v, e) => .5 * v + .25 * (O[k - 1][e] + O[k + 1][e]))); } Q[0] = stops[at[i]].p; Q[Q.length - 1] = stops[at[j]].p; const q = thin(Q, 2.2, 290); lines.push({ kind: 1, s: 99, A: at[i], B: at[j], q }); nt++;
  }
  console.log(`  ${nt} lines over land between ${T.length} towns`);
  // ---- when the light gets there: out from the places where most systems meet, as far along every line as it can in the time
  const len = l => { let s = 0; for (let i = 1; i < l.q.length; i++) s += arc(l.q[i - 1], l.q[i]) * KM * (l.kind ? 1.5 : 1); return s; }, nb = stops.map(() => []); lines.forEach(l => { l.km = len(l); nb[l.A].push([l.B, l.km]); nb[l.B].push([l.A, l.km]); });
  // a hub: a shore with several systems' towns within 95 km of each other, called by the town with the most of them
  const by = stops.map((s, i) => i).filter(i => stops[i].sys.size).sort((a, b) => stops[b].sys.size - stops[a].sys.size || stops[b].n - stops[a].n), hubs = [], all = stops.map(s => new Set(s.sys)); for (const i of by) { const h = hubs.find(h => arc(stops[h].p, stops[i].p) * KM < 95); if (h === undefined) hubs.push(i); else for (const x of stops[i].sys) all[h].add(x); }
  for (let i = hubs.length; i--;) if (all[hubs[i]].size < 2) hubs.splice(i, 1); hubs.sort((a, b) => all[b].size - all[a].size || stops[b].n - stops[a].n);
  const t = stops.map(() => 1e9), h = heap(); hubs.slice(0, 14).forEach((i, k) => { t[i] = 110 * k; h.push(t[i], i); });
  const seen = new Set(); while (h.n) { const i = h.pop(); if (seen.has(i)) continue; seen.add(i); for (const [j, d] of nb[i]) if (t[i] + d < t[j]) { t[j] = t[i] + d; h.push(t[j], j); } }
  const top = Math.max(...t.filter(v => v < 1e8)); let most = 0; lines.forEach(l => { const a = t[l.A] > 1e8 ? top : t[l.A], b = t[l.B] > 1e8 ? top : t[l.B]; let s = 0; l.t = l.q.map((p, i) => { if (i) s += arc(l.q[i - 1], p) * KM * (l.kind ? 1.5 : 1); const v = Math.min(a + s, b + l.km - s); most = Math.max(most, v); return v; }); });
  const n = lines.reduce((s, l) => s + l.q.length, 0), pt = new Uint16Array(3 * n), from = new Uint16Array(lines.length + 1), li = new Uint8Array(4 * lines.length); let o = 0;
  lines.forEach((l, i) => { from[i] = o; const c = Math.max(stops[l.A].sys.size, stops[l.B].sys.size); li.set([l.kind, l.s, Math.min(255, c * 12), Math.round(255 * (((l.kind ? i : l.s) * .618034) % 1))], 4 * i); l.q.forEach((p, k) => { pt.set([...put16(...back(p)), Math.round(65535 * Math.pow(l.t[k] / most, .8))], 3 * o); o++; }); }); from[lines.length] = o;
  console.log(`  ${n} points; hubs: ${hubs.slice(0, 26).map(i => `${stops[i].name} ${all[i].size}`).join(', ')}`);
  const ports = stops.map((x, i) => i).filter(i => stops[i].sys.size && t[i] < 1e8), port = new Uint16Array(4 * ports.length); ports.forEach((i, k) => port.set([...put16(stops[i].la, stops[i].lo), stops[i].sys.size, Math.round(65535 * Math.pow(t[i] / most, .8))], 4 * k));      // (where they come ashore: how many of them, and when the light gets there)
  return { pt, from, li, port, meta: { systems: sys.map(s => s[0]), legs: lines.filter(l => !l.kind).length, landings: stops.filter(s => s.sys.size).length, km: Math.round(lines.filter(l => !l.kind).reduce((s, l) => s + l.km, 0)), hubs: hubs.filter((i, k) => all[i].size >= 5 && !hubs.slice(0, k).some(j => arc(stops[i].p, stops[j].p) * KM < 1000)).map(i => ({ name: stops[i].name.replace(/ \(.*/, ''), la: +stops[i].la.toFixed(2), lo: +stops[i].lo.toFixed(2), n: all[i].size, t: +Math.pow(t[i] / most, .8).toFixed(3) })) } };
});
console.log('cables', cables.from.length - 1, 'lines', cables.pt.length / 3, 'points', cables.meta.km, 'km');

// ============================================================== the friendships
// Drawn, after Paul Butler's picture of 2010 and its rule: how many friends two towns share grows with their sizes and falls with the way
// between them; more where they share a country or a language. Towns and their sizes are real, the ties are drawn by chance from that rule
const TONGUE = { en: ['United States of America', 'United Kingdom', 'Ireland', 'Canada', 'Australia', 'New Zealand', 'South Africa', 'India', 'Nigeria', 'Ghana', 'Kenya', 'Philippines', 'Singapore', 'Jamaica'], es: ['Spain', 'Mexico', 'Argentina', 'Colombia', 'Peru', 'Chile', 'Venezuela', 'Ecuador', 'Guatemala', 'Cuba', 'Bolivia', 'Dominican Republic', 'Honduras', 'Paraguay', 'Uruguay', 'Costa Rica', 'Panama', 'United States of America'], pt: ['Portugal', 'Brazil', 'Angola', 'Mozambique'], fr: ['France', 'Belgium', 'Switzerland', 'Algeria', 'Morocco', 'Tunisia', 'Senegal', 'Ivory Coast', 'Cameroon', 'Canada'], ar: ['Egypt', 'Saudi Arabia', 'Morocco', 'Algeria', 'Tunisia', 'Jordan', 'Lebanon', 'Iraq', 'United Arab Emirates', 'Kuwait'], de: ['Germany', 'Austria', 'Switzerland'] };
const PAIR = { lead: [[40.71, -74.0, 51.5, -.12], [-23.55, -46.63, 38.72, -9.14]] };   // (the two that leave the globe: New York and London, São Paulo and Lisbon)
const ties = kept('ties', () => {
  const R = rng(77), big = places.filter(p => p.pop >= 3e4).sort((a, b) => b.pop - a.pop), T = [], grid = new Map();
  for (const p of big) { const v = dir(p.la, p.lo), k = Math.floor(p.la / 2) * 1000 + Math.floor(p.lo / 2); let ok = true; for (let e = -1; e < 2 && ok; e++) for (let f = -2; f < 3 && ok; f++) for (const q of grid.get(k + e * 1000 + f) || []) if (arc(q, v) * KM < 27) { ok = false; break; } if (!ok) continue; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(v); T.push({ v, la: p.la, lo: p.lo, m: Math.pow(p.pop / 1e6, .60), land: p.land, tongue: Object.keys(TONGUE).filter(t => TONGUE[t].includes(p.land)) }); if (T.length >= 4400) break; }
  // (numbered along a winding way over the map, so that neighbours have near numbers: the file is smaller for it)
  const cell = t => { const j = Math.floor((90 - t.la) / 3), i = Math.floor((t.lo + 180) / 3); return j * 1e4 + (j & 1 ? 200 - i : i); }; T.sort((a, b) => cell(a) - cell(b) || a.lo - b.lo);
  const NEAR = 27000, FAR = 5200, n = T.length, sum = new Float64Array(n); let s = 0; T.forEach((t, i) => { s += t.m; sum[i] = s; }); const pickIn = (o, x) => { let a = 0, b = o.length - 1; while (a < b) { const c = (a + b) >> 1; if (o[c] < x) a = c + 1; else b = c; } return a; }, any = () => pickIn(sum, R() * s);
  const got = new Set(), rows = new Map(), akin = (a, b) => (a.land === b.land ? 3.2 : a.tongue.some(t => b.tongue.includes(t)) ? 2.2 : 1);
  const row = i => { let o = rows.get(i); if (o) return o; const a = T[i]; o = new Float64Array(n); let q = 0; for (let j = 0; j < n; j++) { const b = T[j]; if (j !== i) { const d = arc(a.v, b.v); if (d < .7) q += b.m * akin(a, b) / (Math.pow(d + .009, 2.0) * (1 + Math.pow(d / .10, 1.5))); } o[j] = q; } rows.set(i, o); return o; };
  let guard = 0; while (got.size < NEAR && guard++ < 2e6) { const i = any(), o = row(i), j = pickIn(o, R() * o[n - 1]); if (i !== j) got.add(Math.min(i, j) * 5000 + Math.max(i, j)); }
  // the long ones, so few by that rule that none would be seen: drawn by the towns' sizes, most of them between two that share a tongue
  let far = 0; guard = 0; while (far < FAR && guard++ < 4e7) { const i = any(), j = any(), a = T[i], b = T[j]; if (i === j || a.land === b.land) continue; const d = arc(a.v, b.v); if (d < .30 || d > 2.3) continue; if (R() > (a.tongue.some(t => b.tongue.includes(t)) ? 1 : .10) * Math.min(1, a.m * b.m / 3) * Math.pow(.30 / d, .8)) continue; const k = Math.min(i, j) * 5000 + Math.max(i, j); if (!got.has(k)) { got.add(k); far++; } }
  const L = [...got].sort((a, b) => a - b), town = new Uint16Array(2 * n), count = new Uint16Array(n), to = new Uint16Array(L.length); T.forEach((t, i) => town.set(put16(t.la, t.lo), 2 * i));
  let was = -1, at = 0; L.forEach((k, q) => { const i = Math.floor(k / 5000), j = k % 5000; count[i]++; if (i !== was) { was = i; at = i; } to[q] = j - at; at = j; });      // (each town's friends of higher number, each by how much further on it is than the last)
  const len = L.map(k => arc(T[Math.floor(k / 5000)].v, T[k % 5000].v)), h = [.03, .06, .12, .25, .5, 1, 4].map((e, i, a) => len.filter(d => d < e && d >= (a[i - 1] || 0)).length); console.log('  towns', n, 'ties', L.length, 'by length (radii) under .03 .06 .12 .25 .5 1 4:', h.join(' '), 'sum', len.reduce((s, d) => s + d, 0).toFixed(0));
  return { town, count, to };
});

// ================================================================== the sixty
// where the last chapter's sixty nodes go: each place on its ball (FUTURE_DATA's rule in sets/mac.js) to a city of the network, the way
// between them short. FACE: the longitude turned to your seat at web_spin 0
const FACE = 8, CITY = [[51.5, -.1, 3], [48.9, 2.4, 3], [52.4, 4.9, 3], [50.1, 8.7, 3], [43.3, 5.4, 3], [40.4, -3.7, 2], [38.7, -9.1, 2], [41.9, 12.5, 2], [45.5, 9.2, 2], [48.2, 16.4, 1], [52.5, 13.4, 2], [52.2, 21, 1], [59.3, 18, 2], [55.7, 12.6, 1], [59.9, 10.8, 1], [60.2, 24.9, 1], [59.9, 30.3, 1], [55.8, 37.6, 3], [50.4, 30.5, 2], [44.4, 26.1, 1], [38, 23.7, 2], [41, 29, 3], [53.3, -6.3, 1], [64.1, -21.9, 1], [41.4, 2.2, 2],
  [33.6, -7.6, 2], [36.8, 3.1, 1], [36.8, 10.2, 1], [32.9, 13.2, 1], [30, 31.2, 3], [15.6, 32.5, 1], [9, 38.7, 1], [-1.3, 36.8, 2], [14.7, -17.4, 2], [5.3, -4, 1], [5.6, -.2, 1], [6.5, 3.4, 3], [12, 8.5, 1], [4, 9.7, 1], [-4.3, 15.3, 2], [-8.8, 13.2, 1], [-6.8, 39.3, 1], [-26.2, 28, 3], [-33.9, 18.4, 2], [11.6, 43.1, 1], [12.6, -8, 1],
  [32.1, 34.8, 2], [33.3, 44.4, 1], [24.7, 46.7, 2], [21.5, 39.2, 1], [35.7, 51.4, 2], [25.3, 55.3, 2], [40.4, 49.9, 1], [-23.5, -46.6, 3], [-22.9, -43.2, 2], [-8.1, -34.9, 1], [-13, -38.5, 1], [-3.7, -38.5, 2], [40.7, -74, 3], [44.6, -63.6, 1]];   // [latitude, longitude, how large]: on the side that faces you
const sixty = (() => {
  const n = CITY.length, S = Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [q * Math.cos(a), y, q * Math.sin(a)]; }), C = CITY.map(c => dir(c[0], c[1] - FACE)), go = S.map((_, i) => i), d = (i, c) => arc(S[i], C[c]) ** 1.6;
  for (let r = 0; r < 60; r++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (d(i, go[i]) + d(j, go[j]) > d(i, go[j]) + d(j, go[i]) + 1e-9) [go[i], go[j]] = [go[j], go[i]];
  console.log('the sixty: farthest', (Math.max(...go.map((c, i) => arc(S[i], C[c]))) / D).toFixed(0), 'degrees'); return go.map(c => CITY[c]);
})();

{ const C = CITY.map(c => dir(c[0], c[1])), n = lamps.at.length / 2; for (let i = 0; i < n; i++) { const p = dir(90 - lamps.at[2 * i] / 65535 * 180, lamps.at[2 * i + 1] / 65535 * 360 - 180); lamps.li[4 * i + 2] = Math.round(255 * Math.min(1, Math.min(...C.map(c => arc(c, p))) / 1.2)); } }   // (in the picture the lights spread from the sixty)
write('web', { arrays: { lampAt: lamps.at, lamp: lamps.li, lineAt: cables.pt, lineFrom: cables.from, line: cables.li, port: cables.port, town: ties.town, tieOf: ties.count, tie: ties.to },
  meta: { face: FACE, sixty, lead: PAIR.lead, ...cables.meta } });
