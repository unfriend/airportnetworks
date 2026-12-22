// The living network's own test (no browser): the network as the build cuts it out of the airports story's model, the
// numbers the story quotes (sets/data.js, AIRPORTS3D_DATA, each worked out again here another way), the sun over its clock,
// a place's position on the globe, the camera's and the light's keys, and the narration's timing against the airports
// story's, whose recording this story plays. Exits 1 on a failure; the last line sums it up.
// usage: node packages/airports3d/src/test-data.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), pkg = path.join(here, '..'), old = path.join(pkg, '..', 'airports');
let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const near = (a, b, e) => Math.abs(a - b) <= e;
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8'), json = (...p) => JSON.parse(read(...p));

// ---- the network, out of the built story (src/build.mjs cuts it from packages/airports/src/sets/model.js)
const { parts } = await import(pathToFileURL(path.join(here, '../../../tools/engine/parts.mjs')).href);
const shared = (file, ...names) => names.map(k => parts(file).get(k)).join('\n');
const main = read(pkg, 'main.js'), a = main.indexOf('const AIRNET = (() => {'), b = main.indexOf('\n})();', main.indexOf('\nreturn { NET, A', a)) + 6;
ok(a > 0 && b > a, 'main.js holds the network (AIRNET; node packages/airports3d/src/build.mjs if not)');
const head = shared('e1_head', 'MATHS', 'NETG', 'D2R') + '\nconst clamp = (x, a, b) => Math.min(b, Math.max(a, x));';
const load = (src, name, more = {}) => new Function('atob', 'document', ...Object.keys(more), `${head}\n${src}\nreturn ${name};`)(s => Buffer.from(s, 'base64').toString('binary'), {}, ...Object.values(more));
const AIRNET = load(main.slice(a, b), 'AIRNET'), { NET, A, bestPath, connectivity, km, matches, findAirport, permutation, STATS, HOP_DIST, COMM_NAMES } = AIRNET;
const D = load(read(here, 'sets', 'data.js').replace(/^if \(typeof module.*$/m, ''), 'AIRPORTS3D_DATA', { AIRNET });
const model = read(old, 'src/sets/model.js'), b64 = /^const NET_B64=.*$/m.exec(model)[0];
ok(main.includes(b64), 'its data is the airports story\'s, byte for byte');
ok(NET.N === 3214 && NET.E === 18858, `3,214 airports and 18,858 routes (${NET.N}, ${NET.E})`);
ok(STATS.nComm === 25 && COMM_NAMES.length === 10, `25 communities, shown as 9 and the smaller clusters (${STATS.nComm})`);
let twice = 0, loops = 0, lone = 0;
const seen = new Set();
for (let e = 0; e < NET.E; e++) { const u = NET.eu[e], v = NET.ev[e], k = Math.min(u, v) * NET.N + Math.max(u, v); if (u === v) loops++; if (seen.has(k)) twice++; seen.add(k); }
for (let i = 0; i < NET.N; i++) if (NET.adjS[i + 1] === NET.adjS[i]) lone++;
ok(!twice && !loops && !lone, 'every route once, none from an airport to itself, no airport without one', [twice, loops, lone].join());

// ---- the numbers the story quotes
const deg = new Int32Array(NET.N);
for (let e = 0; e < NET.E; e++) { deg[NET.eu[e]]++; deg[NET.ev[e]]++; }
ok(deg.every((d, i) => d === NET.deg[i]), 'each airport\'s degree is its number of routes');
ok(deg[A('AMS')] === 248 && deg.every(d => d <= 248), `Amsterdam has the most, 248 (${deg[A('AMS')]})`);
const count = f => deg.reduce((s, d) => s + (f(d) ? 1 : 0), 0);
ok(D.small === 1364 && D.small === count(d => d <= 2), `1,364 airports with one or two routes (${D.small})`);
ok(D.big === 39 && D.big === count(d => d > 128), `39 hubs with more than 128 (${D.big})`);
let touch = 0;
for (let e = 0; e < NET.E; e++) if (Math.max(deg[NET.eu[e]], deg[NET.ev[e]]) > 128) touch++;
ok(near(D.touch, touch / NET.E, 1e-9) && Math.round(D.touch * 100) === 32, `which take part in 32% of all routes (${(D.touch * 100).toFixed(2)}%)`);
ok(D.bins.reduce((s, x) => s + x.n, 0) === NET.N && D.bins.every((x, i) => !i || x.lo === D.bins[i - 1].hi + 1) && D.bins.every(x => x.n === count(d => d >= x.lo && d <= x.hi)),
  `the bars of the Hubs chapter count every airport once (${D.bins.map(x => x.n).join(', ')})`);
ok(near(D.top, Array.from(deg).sort((x, y) => y - x).slice(0, 32).reduce((s, d) => s + d, 0) / (2 * NET.E), 1e-9), `the 32 busiest hold ${(D.top * 100).toFixed(1)}% of all route ends`);
const nb = i => Array.from(NET.adj.subarray(NET.adjS[i], NET.adjS[i + 1]));
ok(nb(A('LHR')).includes(A('JFK')), 'London Heathrow to New York JFK is one route');
// the long flight, by a plain search of its own
const hops = s => { const d = new Int32Array(NET.N).fill(-1); d[s] = 0; let q = [s]; while (q.length) { const w = []; for (const i of q) for (const j of nb(i)) if (d[j] < 0) { d[j] = d[i] + 1; w.push(j); } q = w; } return d; };
const codes = D.path.map(i => NET.code[i]).join(' ');
ok(D.path.length === 6 && hops(A('USH'))[A('IKS')] === 5 && D.path.every((p, k) => !k || nb(D.path[k - 1]).includes(p)), `Ushuaia to Tiksi needs 5 flights, each a route (${codes})`);
ok(codes === 'USH EZE AMS PEK YKS IKS' && D.pathKm === 17970 && near(km(A('USH'), A('IKS')), 17970, 5), `they are 17,970 km apart (${km(A('USH'), A('IKS')).toFixed(0)})`);
ok(bestPath(A('USH'), A('IKS')).count === 41, 'and 41 routings are as short');
const rank = c => NET.btwRank[A(c)];
ok(deg[A('ATL')] === 217 && rank('ATL') === 19 && deg[A('ANC')] === 34 && rank('ANC') === 3, `Atlanta 217 routes and #19 by betweenness, Anchorage 34 and #3 (${rank('ATL')}, ${rank('ANC')})`);
ok(rank('CDG') === 1 && rank('LAX') === 2 && rank('FRA') === 5, 'Paris, Los Angeles and Frankfurt #1, #2 and #5');
// every pair of airports that can reach each other, by the flights it needs (the panel's bars and its sentence)
{
  const by = [], far = [];
  for (let i = 0; i < NET.N; i++) { const { dist, order, n: m } = AIRNET.bfs(i, null); for (let q = 1; q < m; q++) { const d = dist[order[q]]; by[d] = (by[d] || 0) + 1; if (d === STATS.diameter) far.push(NET.city[i]); } }
  const all = by.reduce((s, x) => s + x, 0), mean = by.reduce((s, x, d) => s + x * d, 0) / all, in6 = by.slice(1, 7).reduce((s, x) => s + x, 0) / all;
  ok(near(mean, STATS.avgHops, 0.005) && near(in6, STATS.within6, 0.0005) && by.length - 1 === STATS.diameter && STATS.diameter === 12, `on average ${mean.toFixed(2)} flights, ${(in6 * 100).toFixed(1)}% of pairs within 6, the most remote pair 12`);
  ok(STATS.diamPair.every(p => far.some(c => p.startsWith(c) || c.startsWith(p.split(',')[0]))), `which is ${STATS.diamPair.join(' to ')}`, far.join());
  ok(HOP_DIST.every((x, d) => near(x, (by[d + 1] || 0) / all, 2e-5)), 'and the bars\' shares are these');
}
const pct = x => Math.round(x * 100);
ok(pct(D.rob.base) === 98 && pct(D.rob.rnd) === 90, `airport pairs connected: 98% with all open, ${pct(D.rob.rnd)}% with 100 at random closed`);
ok(D.rob.tgt.every((x, k) => x < (k ? D.rob.tgt[k - 1] : D.rob.base)) && D.rob.tgt[3] < 0.6, `and falling with the 25, 50, 75 and 100 most central closed (${D.rob.tgt.map(pct).join(', ')}%)`);
ok(NET.rndFlag.reduce((s, x) => s + x, 0) === 100, '100 airports closed at random');
const p7 = permutation(7);
ok(new Set(p7).size === NET.N, 'the Closures tab\'s random order holds each airport once');
ok(findAirport('amsterdam') === A('AMS') && matches('york', 9).includes(A('JFK')), 'the search finds Amsterdam and New York by their cities');

// ---- where the sun stands
const sun = D.sun;
ok(near(sun(80, 12)[1], 0, 0.6) && near(sun(172, 12)[1], 23.44, 0.1) && near(sun(266, 12)[1], 0, 0.6) && near(sun(355, 12)[1], -23.44, 0.1), 'over the equator at the equinoxes, 23.4 degrees north and south at the solstices');
ok(near(sun(307, 12)[0], -4.1, 0.3) && near(sun(42, 12)[0], 3.6, 0.3), 'noon at Greenwich up to 16 minutes early in November and 14 late in February (the equation of time)');
ok(near(sun(100, 18)[0] - sun(100, 12)[0], -90, 0.2) && near(sun(100, 0)[0], 180, 1), 'a quarter of a turn west in six hours');
// a day of the year and an hour against a slower, independent formula (the mean anomaly and the ecliptic's tilt)
{
  let worst = 0;
  for (let d = 1; d <= 365; d += 7) for (const h of [0, 9, 15]) {
    const J = Date.UTC(2023, 0, d, h) / 864e5 - 10957.5, g = (357.529 + 0.98560028 * J) * Math.PI / 180, q = 280.459 + 0.98564736 * J, L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI / 180, e = 23.439 * Math.PI / 180;
    const dec = Math.asin(Math.sin(e) * Math.sin(L)) * 180 / Math.PI, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) * 180 / Math.PI, eq = ((q - ra) % 360 + 540) % 360 - 180;
    const s = sun(d, h);
    worst = Math.max(worst, Math.abs(s[1] - dec), Math.abs(((s[0] - (-15 * (h - 12) - eq)) % 360 + 540) % 360 - 180));
  }
  ok(worst < 0.6, `the sun's place within 0.6 of a degree of the Astronomical Almanac's formula all year (${worst.toFixed(2)})`);
}

// ---- a place on the globe: the network's positions (NET.P), the globe parts' and the sets' own frame are one
const G = load(shared('e2_scene', 'globeXYZ', 'globeLL'), '{ globeXYZ, globeLL }');
let off = 0;
for (let i = 0; i < NET.N; i++) {
  const la = NET.lat[i] * Math.PI / 180, lo = NET.lon[i] * Math.PI / 180, w = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)], g = G.globeXYZ(NET.lat[i], NET.lon[i], 0), l = G.globeLL(w);
  for (let k = 0; k < 3; k++) off = Math.max(off, Math.abs(NET.P[3 * i + k] - w[k]), Math.abs(g[k] - w[k]));
  off = Math.max(off, Math.abs(l[0] - NET.lat[i]), Math.abs(l[1] - NET.lon[i]));
}
ok(off < 1e-5, `every airport's place is (cos lat cos lon, sin lat, -cos lat sin lon) in the network, the camera and the sets (${off.toExponential(1)})`);

// ---- the timeline: the recording's clock, the camera and the light
const TL = json(here, 'timeline.json'), OT = json(old, 'src/timeline.json');
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
ok(same(TL.narration.sync, OT.narration.sync) && same(TL.narration.ends, OT.narration.ends), 'the narration\'s timing is the airports story\'s');
ok(same(TL.chapters.map(c => [c.key, c.a, c.b]), OT.chapters.map(c => [c.key, c.a, c.b])), 'and so are the chapters and their times');
ok(fs.readFileSync(path.join(pkg, 'audio/narration.mp3')).equals(fs.readFileSync(path.join(old, 'audio/narration.mp3'))), 'and the recording itself');
const keys = on => TL.ev.filter(e => e.on === on), end = TL.chapters[TL.chapters.length - 1].b;
const order = on => keys(on).every((e, k, l) => !k || e.t > l[k - 1].t);
ok(order('camera') && order('world_sun') && order('world_sunl') && keys('camera')[0].t === 0 && keys('camera').at(-1).t === end, 'the camera\'s and the sun\'s keys in time order, the camera\'s from the story\'s start to its end');
ok(keys('camera').every(e => { const [la, lo, h, tilt] = e.ll; return Math.abs(la) <= 80 && Number.isFinite(lo) && h >= 0.35 && h <= 3.2 && tilt >= 0 && tilt <= 60; }), 'every view 0.35 to 3.2 radii up, leaning back at most 60 degrees');
const s0 = keys('world_sun');
const back = s0.filter((e, k) => k && e.v > s0[k - 1].v);
ok(!back.length, `the day passes one way${back.length ? ` (not at ${back.map(e => e.t).join(', ')} s)` : ''}`);
const src = read(here, 'engine', 'e4_explore.js'), hour = +/\bhour: \{ first: ([\d.]+)/.exec(src)[1], day = +/\bday: \{ first: (\d+)/.exec(src)[1], first = sun(day, hour);
const left = ((s0.at(-1).v - first[0]) % 360 + 540) % 360 - 180, leftN = keys('world_sunl').at(-1).v - first[1];
ok(Math.abs(left) < 1.5 && Math.abs(leftN) < 1.5, `the story ends in the light explore mode's clock opens with (${left.toFixed(1)}, ${leftN.toFixed(1)} degrees apart)`);
const view = /explore: \[([^\]]+)\]/.exec(read(here, 'engine', 'e2_scene.js'))[1].split(',').map(Number);
ok(same(view, keys('camera').at(-1).ll), 'and in the view it opens with');

// ---- the camera's way (engine/e3_story.js: the glide, the long flight), a tenth of a second at a time
{
  const code = read(here, 'engine', 'e3_story.js'), cut = (a, b) => code.slice(code.indexOf(a), code.indexOf(b)), sync = TL.narration.sync;
  const along = (i, o) => x => { let k = 1; while (k < sync.length - 1 && x > sync[k][i]) k++; const p = sync[k - 1], q = sync[k]; return p[o] + (x - p[i]) / (q[i] - p[i]) * (q[o] - p[o]); };
  // (each longitude at the turn nearest the one before, as buildCamera has them)
  const way = new Function('NET', 'km', 'globeXYZ', 'globeLL', 'narrT', 'storyT', 'rows', 'p', `const D2R = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), GLOBE = {}, ST = { wp: rows }, TLX = { wp: rows }, TR = { world_path: [] };
    const globeCam = (wp, t, v) => wp.push([t, ...v]);
    ${cut('const glideV =', '// the params at story time t')}${cut('const SOFT =', '// ----------------------------------------------------------------- labels --')}${cut('const FLY =', '// where the story')}
    const legs = flyLegs(p); legs.forEach(({ r, d }, k) => { for (const [s, x] of FLY_PACE) TR.world_path.push([storyT(r + d * s), k + x]); });
    flyCam(p, legs); rows.sort((a, b) => a[0] - b[0]);
    rows.forEach((r, k) => { if (k) r[2] += 360 * Math.round((rows[k - 1][2] - r[2]) / 360); });
    return { at: r => globeCamAt(storyT(r)), rows, legs };`)(NET, km, G.globeXYZ, G.globeLL, along(1, 0), along(0, 1), keys('camera').map(e => [e.t, ...e.ll]), D.path);
  // (the way it looks: at the place from its height, leaning back, turned by its heading)
  const look = r => {
    const [la, lo, h, ti, he] = way.at(r), R = Math.PI / 180, T = G.globeXYZ(la, lo, 0), a = la * R, b = lo * R, N = [-Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], E = [-Math.sin(b), 0, -Math.cos(b)];
    return T.map((x, k) => -(x * Math.cos(ti * R) - (N[k] * Math.cos(he * R) + E[k] * Math.sin(he * R)) * Math.sin(ti * R))).concat(h);
  };
  let top = 0, jerk = 0, at = 0, v0 = null, p = look(0);
  for (let i = 1; i <= sync.at(-1)[0] * 10; i++) {
    const q = look(i / 10), v = Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) / Math.PI * 1800;
    if (v > top) { top = v; at = i / 10; } if (v0 !== null) jerk = Math.max(jerk, Math.abs(v - v0)); v0 = v; p = q;
  }
  ok(top < 15.5, `the camera turns at most 15 degrees a second of the recording (${top.toFixed(1)} at ${at} s)`);
  ok(jerk < 1, `and that speed changes by less than a degree a second from one tenth to the next (${jerk.toFixed(2)})`);
  // (how far nine places about the picture's middle go over it from moment to moment, percent of its height a second)
  const pose = r => {
    const [la, lo, h, ti, he] = way.at(r), R = Math.PI / 180, a = la * R, b = lo * R, T = G.globeXYZ(la, lo, 0), N = [-Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], E = [-Math.sin(b), 0, -Math.cos(b)];
    const F = N.map((n, k) => n * Math.cos(he * R) + E[k] * Math.sin(he * R)), L = T.map((x, k) => F[k] * Math.sin(ti * R) - x * Math.cos(ti * R)), U = F.map((f, k) => f * Math.cos(ti * R) + T[k] * Math.sin(ti * R));
    return { la, lo, L, U, X: [L[1] * U[2] - L[2] * U[1], L[2] * U[0] - L[0] * U[2], L[0] * U[1] - L[1] * U[0]], eye: T.map((x, k) => x - L[k] * h) };
  };
  const seen = (P, q) => { const v = q.map((x, k) => x - P.eye[k]), by = w => v[0] * w[0] + v[1] * w[1] + v[2] * w[2], z = by(P.L) * 2 * Math.tan(16 * Math.PI / 180); return [by(P.X) / z, by(P.U) / z]; };
  let least = 1e9, still = 0;
  for (let r = 2; r < sync.at(-1)[0] - 3; r += 0.5) {
    const P = pose(r - 0.1), Q = pose(r + 0.1); let sum = 0;
    for (const a of [-20, 0, 20]) for (const b of [-25, 0, 25]) { const g = G.globeXYZ(Math.max(-85, Math.min(85, P.la + a)), P.lo + b / Math.max(0.35, Math.cos((P.la + a) * Math.PI / 180)), 0), u = seen(P, g), v = seen(Q, g); sum += Math.hypot(u[0] - v[0], u[1] - v[1]); }
    if (sum / 9 / 0.2 * 100 < least) { least = sum / 9 / 0.2 * 100; still = r; }
  }
  ok(least > 0.9, `and the view never comes to a stop before the end (its slowest, at ${still} s: ${least.toFixed(1)}% of the picture's height a second)`);
  ok(way.rows.every((r, k, l) => !k || r[0] > l[k - 1][0]), 'the long flight\'s way fits between the timeline\'s camera keys');
}

// a searched path's flight: its camera is a number at every time a frame can have, one a moment before the click's too
{
  const src = read(here, 'engine/e4_explore.js'), fn = src.match(/function tourStep\(now\) \{[\s\S]*?\n\}/)[0], c = [0, 0, 3, 0, 0, 0, 0, 0], T = { rows: new Float32Array(40).map((_, i) => i), n: 10, t0: 100 };
  const step = new Function('orbit', 'TOUR', fn + '\nreturn tourStep;')({ cur: c }, T);
  ok([60, 99.9, 100, 450, 980].every(x => step(x) && c.every(Number.isFinite)) && step(1100) === false, 'the flight along a path keeps its numbers from before its first frame to its last');
}

console.log(bad ? `${n - bad} of ${n} checks passed, ${bad} FAILED` : `${n} of ${n} checks passed`);
process.exit(bad ? 1 : 0);
