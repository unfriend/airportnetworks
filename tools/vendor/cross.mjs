#!/usr/bin/env node
// Our hand-written science maths against pinned libraries (plan row VL, 16 December 2026; tools/vendor/README.md,
// docs/agents/testing.md "Cross-checks with pinned libraries"). The libraries are never a dependency of the repository and
// never vendored: npm ci installs exactly tools/vendor/cross-lock.json (every package's version and sha512 integrity, npm
// checks each) into a folder of the system's temporary one (kept between runs, one a lock: networks-cross-<hash>), and
// the checks require them from there. Offline (npm cannot fetch them, nor its cache give them) every check is SKIPPED,
// exit 3: never a pass.
//   node tools/vendor/cross.mjs [--only airports,mutation,qubits] [--cache <dir>]   (about 15 s once fetched)
//   node tools/vendor/cross.mjs --lock     tools/vendor/cross-lock.json written again from PINS (npm, network)
// What each compares (exit 1 when one disagrees; a KNOWN disagreement is printed, not failed):
//   airports  the network decoded from NET_B64 (packages/airports/src/sets/model.js) as the story decodes it:
//             its stored degrees and betweenness against graphology-metrics' (both scaled by their largest: the
//             largest difference within float32's 1e-6, the top ten the same airports in the same order); NETG
//             (tools/engine/e1_head.js, through tools/nets/netk.mjs) against graphology: bfs distances from twenty
//             airports (graphology-shortest-path), path's and best's lengths and steps, components (graphology-
//             components), and components and joined with the fifty largest hubs closed (a copy with them dropped).
//             Not Louvain against the stored communities: graphology's Louvain finds 35, the stored 10 (another
//             algorithm, not a check)
//   mutation  MMATH.P(t) (packages/mutation/src/sets/mmath.js, e^(Qt) from the symmetric eigen-decomposition) against
//             mathjs' expm for every model at seven times, and the 16-state pair model's Ppair likewise: within 1e-12
//   qubits    QMATH.modes (packages/qubits/src/sets/qmath.js, subspace iteration) against ml-matrix's full eigen-
//             decomposition of (I + D^-1/2 A D^-1/2) / 2: each of the eight modes' share inside the library's eight
//             leading eigenvectors' span at least 0.99. Clear and mixed agree; blurred and random do not (eigen gaps
//             0.003 and 0.002: 100 rounds of iteration do not settle): KNOWN, plan row QC fixes it
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ROOT, sha256 } from './manifest.mjs';

const PINS = { graphology: '0.26.0', 'graphology-metrics': '2.4.2', 'graphology-shortest-path': '2.1.0', 'graphology-components': '1.5.4', mathjs: '15.3.0', 'ml-matrix': '6.15.1' };
// (the known disagreements: name -> why; a check named here that agrees says so, so the entry can go)
const KNOWN = { 'qubits blurred': 'plan row QC: QMATH.modes does not settle where the eigen gap is small', 'qubits random': 'plan row QC: likewise' };
const LOCK = path.join(ROOT, 'tools', 'vendor', 'cross-lock.json');
const A = process.argv.slice(2);
const val = (f, d) => { const i = A.indexOf(f); return i >= 0 && A[i + 1] !== undefined ? A[i + 1] : d; };
const ONLY = val('--only', '') ? val('--only', '').split(',') : null;
const npm = (args, cwd, timeout = 300000) => spawnSync('npm', args, { cwd, encoding: 'utf8', timeout, maxBuffer: 1 << 26 });
const lockDeps = text => JSON.parse(text).packages[''].dependencies;
const pkgJson = deps => JSON.stringify({ name: 'networks-cross-checks', private: true, dependencies: deps }, null, 2) + '\n';

if (A.includes('--help') || A.includes('-h')) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
if (A.includes('--lock')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cross-lock-'));
  fs.writeFileSync(path.join(tmp, 'package.json'), pkgJson(PINS));
  const r = npm(['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], tmp);
  if (r.status !== 0) { console.log(`npm install --package-lock-only failed (offline?):\n${(r.stdout || '') + (r.stderr || '')}`); process.exit(3); }
  fs.copyFileSync(path.join(tmp, 'package-lock.json'), LOCK);
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  console.log(`wrote tools/vendor/cross-lock.json: ${Object.keys(JSON.parse(fs.readFileSync(LOCK, 'utf8')).packages).length - 1} packages for ${Object.entries(PINS).map(([n, v]) => n + '@' + v).join(', ')}`);
  process.exit(0);
}

// ---- the libraries: exactly the lock, installed once a lock
const lockText = fs.readFileSync(LOCK, 'utf8');
if (JSON.stringify(lockDeps(lockText)) !== JSON.stringify(Object.fromEntries(Object.keys(PINS).sort().map(k => [k, PINS[k]])))) {
  console.log('FAIL tools/vendor/cross-lock.json is not PINS\' lock: node tools/vendor/cross.mjs --lock'); process.exit(1);
}
const CACHE = path.resolve(val('--cache', path.join(os.tmpdir(), 'networks-cross-' + sha256(lockText).slice(0, 12))));
const DONE = path.join(CACHE, 'node_modules', '.networks-cross-ok');
if (!fs.existsSync(DONE) || fs.readFileSync(DONE, 'utf8') !== sha256(lockText)) {
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(path.join(CACHE, 'package.json'), pkgJson(lockDeps(lockText)));
  fs.writeFileSync(path.join(CACHE, 'package-lock.json'), lockText);
  const t = Date.now(), r = npm(['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'], CACHE);
  if (r.status !== 0) {
    const why = ((r.stderr || '') + (r.stdout || '') + (r.error ? String(r.error) : '')).split('\n').filter(l => /ERR|error/i.test(l)).slice(0, 3).join(' / ') || 'npm ci failed';
    console.log(`SKIPPED every cross-check: the pinned libraries could not be installed (${why.slice(0, 300)}).\nNothing was compared: offline is never a pass. (folder ${CACHE})`);
    process.exit(3);
  }
  fs.writeFileSync(DONE, sha256(lockText));
  console.log(`installed the pinned libraries (npm ci, every integrity checked against tools/vendor/cross-lock.json) into ${CACHE} in ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
const lib = createRequire(path.join(CACHE, 'package.json'));
const here = createRequire(import.meta.url);
for (const [n, v] of Object.entries(PINS)) { const got = JSON.parse(fs.readFileSync(path.join(CACHE, 'node_modules', n, 'package.json'), 'utf8')).version; if (got !== v) { console.log(`FAIL ${n} is ${got} in ${CACHE}, not the pinned ${v}`); process.exit(1); } }

let bad = 0, known = 0, oks = 0;
const ok = (cond, what, name) => {
  if (name && KNOWN[name]) {
    if (cond) console.log(`ok   ${what} (KNOWN said it disagrees: ${KNOWN[name]}; it agrees now: take '${name}' out of KNOWN in tools/vendor/cross.mjs)`);
    else { known++; console.log(`known ${what} (${KNOWN[name]})`); }
    return;
  }
  console.log((cond ? 'ok   ' : 'FAIL ') + what); if (cond) oks++; else bad++;
};
const want = k => !ONLY || ONLY.includes(k);

// ---- airports: the stored betweenness and degrees, and NETG
if (want('airports')) {
  const t0 = Date.now();
  const Graph = lib('graphology'), betweenness = lib('graphology-metrics/centrality/betweenness');
  const { singleSourceLength } = lib('graphology-shortest-path/unweighted'), { connectedComponents } = lib('graphology-components');
  const { NETG } = await import('../nets/netk.mjs');
  // NET_B64 decoded as packages/airports/src/sets/model.js decodes it (NET): N, E, K; lat, lon, deg; btw; comm; the routes
  const m = /const NET_B64="([A-Za-z0-9+/=]+)"/.exec(fs.readFileSync(path.join(ROOT, 'packages', 'airports', 'src', 'sets', 'model.js'), 'utf8'));
  const u8 = new Uint8Array(Buffer.from(m[1], 'base64')), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const N = dv.getUint32(0, true), E = dv.getUint32(4, true);
  let o = 12 + N * 4;
  const deg = [], btw = [], eu = [], ev = [];
  for (let i = 0; i < N; i++, o += 2) deg.push(dv.getUint16(o, true));
  for (let i = 0; i < N; i++, o += 4) btw.push(dv.getFloat32(o, true));
  o += N;   // (the communities: not checked)
  for (let e = 0; e < E; e++, o += 4) { eu.push(dv.getUint16(o, true)); ev.push(dv.getUint16(o + 2, true)); }
  const G = new Graph({ type: 'undirected', multi: false, allowSelfLoops: false });
  for (let i = 0; i < N; i++) G.addNode(i);
  for (let e = 0; e < E; e++) G.mergeEdge(eu[e], ev[e]);
  ok(G.size === E, `airports: the ${N.toLocaleString('en-US')} airports' ${E.toLocaleString('en-US')} routes are ${G.size.toLocaleString('en-US')} distinct links in graphology (no repeat, no loop)`);
  let dd = 0; for (let i = 0; i < N; i++) if (G.degree(i) !== deg[i]) dd++;
  ok(dd === 0, `airports: every stored degree is graphology's (${dd} differ)`);
  const t1 = Date.now(), b = betweenness(G, { normalized: true }), tb = Date.now() - t1;
  const lb = Array.from({ length: N }, (_, i) => b[i]), mo = Math.max(...btw), ml = Math.max(...lb);
  let worst = 0; for (let i = 0; i < N; i++) worst = Math.max(worst, Math.abs(btw[i] / mo - lb[i] / ml));
  const top = v => Array.from({ length: N }, (_, i) => i).sort((p, q) => v[q] - v[p] || p - q).slice(0, 10);
  const [to, tl] = [top(btw), top(lb)];
  ok(worst <= 1e-6, `airports: the stored betweenness against graphology-metrics' (${tb} ms), both scaled by their largest: largest difference ${worst.toExponential(1)} (float32 keeps about 1e-7)`);
  ok(to.join() === tl.join(), `airports: the ten most between airports the same, in the same order (${to.join(', ')})`);
  // NETG on the same routes
  const e2 = new Uint32Array(2 * E); for (let k = 0; k < E; k++) { e2[2 * k] = eu[k]; e2[2 * k + 1] = ev[k]; }
  const C = NETG.csr(N, e2, E);
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const sources = [...to, ...Array.from({ length: 10 }, () => Math.floor(rnd() * N))];
  let dBad = 0, pBad = 0, bBad = 0, pairs = 0;
  for (const a of sources) {
    const d = NETG.bfs(C, a), L = singleSourceLength(G, String(a));
    for (let i = 0; i < N; i++) if ((d[i] < 0 ? undefined : d[i]) !== L[i]) dBad++;
    // path and best to five targets: as long as the distance, each step a route (best weighed by log routes, as the story)
    for (let k = 0; k < 5; k++) {
      const t = Math.floor(rnd() * N), p = NETG.path(C, a, t), q = NETG.best(C, a, t, { weight: i => Math.log(deg[i]) });
      const steps = x => x.every((v, j) => j === 0 || G.hasEdge(x[j - 1], v)) && x[0] === a && x[x.length - 1] === t;
      pairs++;
      if (L[t] === undefined ? p.length !== 0 : p.length !== L[t] + 1 || !steps(p)) pBad++;
      if (L[t] === undefined ? q !== null : !q || q.path.length !== L[t] + 1 || !steps(q.path) || !(q.count >= 1)) bBad++;
    }
  }
  ok(dBad === 0, `airports: NETG.bfs from ${sources.length} airports gives graphology-shortest-path's distances to all ${N.toLocaleString('en-US')} (${dBad} differ)`);
  ok(pBad === 0 && bBad === 0, `airports: NETG.path and NETG.best for ${pairs} pairs: as long as graphology's distance, every step a route (${pBad} and ${bBad} not)`);
  const partition = (of, comps, skip) => {   // NETG's parts against the library's: the same count, and each one NETG part
    let wrong = 0; const seen = new Set();
    for (const c of comps) { const id = of[c[0]]; if (seen.has(id) || c.some(v => of[v] !== id)) wrong++; seen.add(id); }
    for (let i = 0; i < N; i++) if (!(skip && skip[i]) && !seen.has(of[i])) wrong++;
    return wrong;
  };
  const cN = NETG.components(C), cL = connectedComponents(G).map(c => c.map(Number));
  ok(cN.count === cL.length && partition(cN.of, cL) === 0, `airports: NETG.components: ${cN.count} parts, graphology-components ${cL.length}, the same airports in each`);
  const skip = new Uint8Array(N), hubs = Array.from({ length: N }, (_, i) => i).sort((p, q) => btw[q] - btw[p] || p - q).slice(0, 50);
  for (const h of hubs) skip[h] = 1;
  const G2 = G.copy(); for (const h of hubs) G2.dropNode(h);
  const cS = NETG.components(C, { skip }), lS = connectedComponents(G2).map(c => c.map(Number)), j = NETG.joined(C, skip);
  const sizes = lS.map(c => c.length), big = Math.max(...sizes), pr = sizes.reduce((x, t) => x + t * (t - 1), 0) / (N * (N - 1));
  ok(cS.count === lS.length && partition(cS.of, lS, skip) === 0, `airports: the fifty largest hubs closed: NETG.components ${cS.count} parts, graphology ${lS.length} on a copy without them, the same airports in each`);
  ok(j.parts === lS.length && j.lcc === big / N && Math.abs(j.pairs - pr) < 1e-15 && j.lost === E - G2.size,
    `airports: NETG.joined with them closed: ${j.parts} parts, the largest ${(j.lcc * 100).toFixed(2)} %, pairs still joined ${(j.pairs * 100).toFixed(2)} %, ${j.lost} routes lost: as graphology's copy (${lS.length}, ${(big / N * 100).toFixed(2)} %, ${(pr * 100).toFixed(2)} %, ${E - G2.size})`);
  console.log(`     (airports: ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}

// ---- mutation: P(t) = e^(Qt)
if (want('mutation')) {
  const { expm, matrix } = lib('mathjs'), M = here('../../packages/mutation/src/sets/mmath.js');
  const times = [0.01, 0.15, 0.45, 1, 1.6, 3, 10];
  const worstOf = (Q, n, P) => { let w = 0; for (const t of times) { const X = expm(matrix(Array.from({ length: n }, (_, i) => Array.from(Q.slice(i * n, i * n + n), v => v * t)))).toArray(), p = P(t); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) w = Math.max(w, Math.abs(X[i][j] - p[i * n + j])); } return w; };
  let w4 = 0, w16 = 0;
  for (const mo of M.MODELS) {
    w4 = Math.max(w4, worstOf(M.Q(mo.key), 4, t => M.P(mo.key, t)));
    w16 = Math.max(w16, worstOf(M.pairModel(mo.key).Q, 16, t => M.Ppair(mo.key, 8, t)));
  }
  ok(w4 <= 1e-12, `mutation: MMATH.P(t) against mathjs' expm, ${M.MODELS.length} models at ${times.length} times: largest difference ${w4.toExponential(1)}`);
  ok(w16 <= 1e-12, `mutation: MMATH.Ppair(t), the 16-state pair model, against mathjs' expm likewise: largest difference ${w16.toExponential(1)}`);
}

// ---- qubits: the slowest modes
if (want('qubits')) {
  const { Matrix, EigenvalueDecomposition } = lib('ml-matrix'), Q = here('../../packages/qubits/src/sets/qmath.js'), k = 8;
  for (const { key } of Q.NETS) {
    const net = Q.network(key), { n, off, adj, deg } = net, B = Q.modes(net, k);
    const X = Matrix.zeros(n, n);
    for (let i = 0; i < n; i++) { X.set(i, i, 0.5); for (let e = off[i]; e < off[i + 1]; e++) { const j = adj[e]; X.set(i, j, X.get(i, j) + 0.5 / Math.sqrt(deg[i] * deg[j])); } }
    const ev = new EigenvalueDecomposition(X, { assumeSymmetric: true }), vals = ev.realEigenvalues, V = ev.eigenvectorMatrix;
    const ord = vals.map((v, i) => i).sort((a, b) => vals[b] - vals[a]), lead = ord.slice(0, k);
    let worst = 1;
    for (let c = 0; c < k; c++) { let sh = 0; for (const j of lead) { let d = 0; for (let i = 0; i < n; i++) d += B[c * n + i] * V.get(i, j); sh += d * d; } worst = Math.min(worst, sh); }
    ok(worst >= 0.99, `qubits ${key}: QMATH.modes' ${k} modes inside ml-matrix's ${k} leading eigenvectors' span: the least share ${worst.toFixed(4)} (eigen gap after the ${k}th ${(vals[ord[k - 1]] - vals[ord[k]]).toFixed(4)})`, 'qubits ' + key);
  }
}

console.log(`${oks} agree, ${bad} disagree${known ? `, ${known} known to disagree (KNOWN)` : ''}${ONLY ? ` (--only ${ONLY.join(',')})` : ''}`);
process.exit(bad ? 1 : 0);
