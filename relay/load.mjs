// The relay under a crowd of real sockets (v296, tools/bench/SPEC.md 33.8): node relay/load.mjs [--n 10,20,40,60,80]
// [--sec 10] [--warm 3] [--workers <k>] [--json <file>]
// The relay's presence path was built for about 30 headsets (server.mjs: broadcast, PRES_BACKLOG; ws.mjs: the cork; v219); this
// tries that design at 10 to 80. For each n: a relay of its own on this machine (--bench, for GET /api/bench's cpu; a
// random password), one ordinary room, n WebSocket clients in worker threads, each a member that says hello and sends its
// presence 15 times a second, as a headset's presenceOut does, from relay/crowd.mjs's people (the ring, so any n has a
// place). After a warm-up it measures sec seconds: the relay's CPU (its own process, from /api/bench's cpu: user and
// system ms), its memory, what each client received (messages, bytes, presences), the presences missing against what the
// others sent, the relay's own "passed by" lines (a member's socket backed up past 64 KB), the delay from a presence's ts
// to its arrival (both on this machine's clock), and this process's own CPU (the clients: a figure near its cores' worth
// says the clients, not the relay, set the limit). The cloud only: nothing here talks to a headset or the test place.
// Node's own modules only. Exits 1 when a step fails (a client not welcomed, the relay gone). It ends the relay it started
// and removes its own notes folder (os.tmpdir()) itself, so whoever runs it has nothing to stop or clean up afterwards;
// node relay/test.mjs --bench runs it once for 2 s with 4 clients, so it cannot rot unseen.
import { spawn } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { crowdPose, CROWD_DEFAULTS, CROWD_HZ } from './crowd.mjs';

const FMT = 'networks-64', EVERY = 1000 / CROWD_HZ;
const idOf = i => 'load-' + String(i + 1).padStart(2, '0');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- a worker: its share of the clients, each a member sending its presence and counting what it hears
function worker() {
  const { port, code, pass, ids, n, t0 } = workerData;
  const cfg = { ...CROWD_DEFAULTS, n, at: [0, 0], yaw: 0, st: 'c1', mine: 1, walk: 0.3, here: 0, layout: 'ring', seed: 1 };
  const C = ids.map(i => ({ i, id: idOf(i), ws: null, open: false, welcomed: false, members: 0, msgs: 0, bytes: 0, pres: 0, sent: 0, next: Date.now() + ((i * 0.618034) % 1) * EVERY, k: 0 }));
  let delays = [], closing = false;
  for (const c of C) {
    const ws = c.ws = new WebSocket(`ws://127.0.0.1:${port}/api/ws?room=${code}&id=${c.id}&token=${encodeURIComponent(pass)}`);
    ws.onopen = () => { c.open = true; ws.send(JSON.stringify({ t: 'hello', name: 'Load ' + String(c.i + 1).padStart(2, '0'), kind: c.i % 2 ? 'ar' : 'vr', here: false, version: FMT, proto: 1 })); };
    ws.onmessage = ev => {
      const d = typeof ev.data === 'string' ? ev.data : '';
      c.msgs++; c.bytes += d.length;
      if (d.startsWith('{"t":"fx","k":"p.')) {
        c.pres++;
        // (one presence in eight read for its delay: the clock is this machine's, the relay's and the sender's alike)
        if ((++c.k & 7) === 0) { const m = /"ts":(\d+)/.exec(d); if (m) delays.push(Date.now() - +m[1]); }
      } else if (d.startsWith('{"t":"welcome"')) c.welcomed = true;
      else if (d.startsWith('{"t":"members"')) { try { c.members = JSON.parse(d).members.length; } catch (e) { /* not JSON */ } }
    };
    ws.onclose = () => { c.open = false; };
    ws.onerror = () => {};
  }
  const timer = setInterval(() => {
    if (closing) return;
    const now = Date.now(), t = (now - t0) / 1000;
    for (const c of C) {
      if (!c.open || !c.welcomed || now < c.next) continue;
      c.next += EVERY;
      if (c.next < now) c.next = now + EVERY;
      c.ws.send(JSON.stringify({ t: 'fx', k: 'p.' + c.id, v: crowdPose(cfg, c.i, t, now) }));
      c.sent++;
    }
  }, 5);
  parentPort.on('message', m => {
    if (m === 'snap') {
      const sum = k => C.reduce((s, c) => s + c[k], 0);
      parentPort.postMessage({ snap: { msgs: sum('msgs'), bytes: sum('bytes'), pres: sum('pres'), sent: sum('sent'), welcomed: C.filter(c => c.welcomed && c.open).length,
        members: Math.min(...C.map(c => c.members)), perClient: C.map(c => ({ msgs: c.msgs, bytes: c.bytes, pres: c.pres, sent: c.sent })), delays } });
      delays = [];
    } else if (m === 'stop') {
      closing = true; clearInterval(timer);
      for (const c of C) try { c.ws.close(); } catch (e) { /* closed */ }
      setTimeout(() => parentPort.postMessage({ closed: true }), 300);
    }
  });
}

// ---- the main thread: the relay, the rooms, the workers, the figures
async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const NS = String(arg('--n', '10,20,40,60,80')).split(',').map(Number).filter(n => Number.isInteger(n) && n >= 2 && n <= 200);
  const SEC = Math.max(2, +arg('--sec', 10) || 10), WARM = Math.max(1, +arg('--warm', 3) || 3);
  const W = Math.max(1, Math.min(8, +arg('--workers', 0) || Math.max(1, os.cpus().length - 2)));
  const JSON_OUT = arg('--json', '');
  const HERE = path.dirname(fileURLToPath(import.meta.url)), PASS = 'load' + crypto.randomBytes(8).toString('hex');
  const ND = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-load-'));
  // (the password in the relay's environment, never on its command line, where any user of the machine reads it in ps)
  const R = spawn(process.execPath, [path.join(HERE, 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--bench', '--notes', ND],
    { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: PASS, COLLAB_SCENES: '', RELAY_LOG_TOKEN: '' } });
  R.out = '';
  R.stderr.on('data', d => { R.out += d; });
  const port = await new Promise((res, rej) => {
    R.stdout.on('data', d => { R.out += d; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(R.out); if (m) res(+m[1]); });
    R.on('exit', c => rej(new Error('the relay exited with ' + c + ': ' + R.out.slice(-300))));
    setTimeout(() => rej(new Error('the relay did not start')), 8000);
  });
  const H = { Authorization: 'Bearer ' + PASS, 'Content-Type': 'application/json' }, base = `http://127.0.0.1:${port}`;
  const cpu = async () => (await (await fetch(base + '/api/bench', { headers: H })).json()).cpu;
  const pct = (a, n) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * n))]; };
  const r1 = v => Math.round(v * 10) / 10;
  const rows = [];
  let bad = 0;
  console.log(`relay/load.mjs: a relay on ${base}, ${W} worker thread(s) of clients, ${os.cpus().length} cores (${os.cpus()[0].model.trim()}), Node ${process.version}; ${SEC} s measured after ${WARM} s`);
  try {
    for (const n of NS) {
      const code = (await (await fetch(base + '/api/rooms', { method: 'POST', headers: H, body: JSON.stringify({ app: 'networks', version: FMT }) })).json()).code;
      const mark = R.out.length, t0 = Date.now();
      const ws = Array.from({ length: W }, (_, k) => new Worker(fileURLToPath(import.meta.url), { workerData: { port, code, pass: PASS, ids: Array.from({ length: n }, (_, i) => i).filter(i => i % W === k), n, t0 } }));
      const ask = (w, what) => new Promise(res => { const f = m => { if (what === 'snap' ? m.snap : m.closed) { w.off('message', f); res(m.snap || m); } }; w.on('message', f); w.postMessage(what); });
      const snap = async () => { const s = await Promise.all(ws.map(w => ask(w, 'snap'))); return { msgs: s.reduce((t, x) => t + x.msgs, 0), bytes: s.reduce((t, x) => t + x.bytes, 0), pres: s.reduce((t, x) => t + x.pres, 0), sent: s.reduce((t, x) => t + x.sent, 0), welcomed: s.reduce((t, x) => t + x.welcomed, 0), members: Math.min(...s.map(x => x.members)), per: s.flatMap(x => x.perClient), delays: s.flatMap(x => x.delays) }; };
      // (every client welcomed and listing all n before the warm-up)
      let s = null;
      for (let k = 0; k < 100; k++) { await sleep(100); s = await snap(); if (s.welcomed === n && s.members === n) break; }
      if (!s || s.welcomed !== n || s.members !== n) { bad++; console.log(`  n ${n}: FAILED, ${s && s.welcomed} of ${n} welcomed, the members list at least ${s && s.members}`); }
      await sleep(WARM * 1000);
      const a = await snap(), ca = await cpu(), la = process.cpuUsage(), ta = performance.now();
      await sleep(SEC * 1000);
      const b = await snap(), cb = await cpu(), lb = process.cpuUsage(), tb = performance.now();
      const sec = (tb - ta) / 1000, relayMs = cb.ms - ca.ms, loadMs = (lb.user - la.user + lb.system - la.system) / 1000;
      const sent = b.sent - a.sent, want = (n - 1) * sent, got = b.pres - a.pres;
      const perMsgs = (b.msgs - a.msgs) / n / sec, perKB = (b.bytes - a.bytes) / n / sec / 1024;
      const lows = b.per.map((p, k) => (p.pres - a.per[k].pres) / sec), lo = Math.min(...lows);
      await Promise.all(ws.map(w => ask(w, 'stop')));
      await Promise.all(ws.map(w => w.terminate()));
      await sleep(1500);
      const passed = [...R.out.slice(mark).matchAll(/passed by (\d+) presence fx/g)].reduce((t, m) => t + +m[1], 0);
      const row = { n, sec: r1(sec), relayCpuPct: r1(relayMs / sec / 10), relayMsPerSec: r1(relayMs / sec), rssMB: cb.rss, sentPerSec: r1(sent / sec), perClientMsgs: r1(perMsgs), perClientKBps: r1(perKB),
        outMBps: r1(perKB * n / 1024), presPerClient: r1(got / n / sec), lowestClient: r1(lo), wantPerClient: r1((n - 1) * CROWD_HZ), missingPct: want ? r1(100 * (want - got) / want) : 0, passedBy: passed,
        delayP50: pct(b.delays, 0.5), delayP95: pct(b.delays, 0.95), delayMax: pct(b.delays, 1), loadCpuPct: r1(loadMs / sec / 10), secTotal: r1((Date.now() - t0) / 1000) };
      rows.push(row);
      console.log(`  n ${String(n).padStart(2)}: relay cpu ${row.relayCpuPct} % of a core, ${row.rssMB} MB; each client ${row.perClientMsgs} messages/s, ${row.perClientKBps} KB/s, ${row.presPerClient} presences/s (of ${row.wantPerClient}, the lowest ${row.lowestClient}); missing ${row.missingPct} %, passed by ${row.passedBy}; delay p50 ${row.delayP50} ms, p95 ${row.delayP95} ms, max ${row.delayMax} ms; the clients' own cpu ${row.loadCpuPct} %`);
      if (R.exitCode !== null) { bad++; break; }
    }
  } finally {
    R.kill();
    fs.rmSync(ND, { recursive: true, force: true });
  }
  const head = ['n', 'relay cpu % of a core', 'relay MB', 'each client: messages/s', 'KB/s', 'presences/s (of)', 'lowest client', 'missing %', 'passed by', 'delay p50 ms', 'p95', 'max', 'clients\' cpu %'];
  console.log('\n| ' + head.join(' | ') + ' |\n|' + head.map((h, i) => (i ? '---:' : '---')).join('|') + '|');
  for (const r of rows) console.log('| ' + [r.n, r.relayCpuPct, r.rssMB, r.perClientMsgs, r.perClientKBps, `${r.presPerClient} (${r.wantPerClient})`, r.lowestClient, r.missingPct, r.passedBy, r.delayP50, r.delayP95, r.delayMax, r.loadCpuPct].join(' | ') + ' |');
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ at: new Date().toISOString(), node: process.version, cores: os.cpus().length, cpu: os.cpus()[0].model.trim(), workers: W, sec: SEC, warm: WARM, rows }, null, 1));
  process.exit(bad ? 1 : 0);
}

if (isMainThread) await main(); else worker();
