#!/usr/bin/env node
// Test of the cloud's tool's shorter loop (tools/bench/SPEC.md 30.1, builder R): no browser, about a minute. Starts the relay
// (--bench --bench-overlay, a password, notes in a scratch folder, serving this checkout) on a free port and runs
// tools/bench/bench.mjs against it: overlay put from a scratch copy (only the changed file sent), status, clear, refused
// through a main-site address, when the copy's shell differs and when a shell file changed there (the overlay's list of
// them the relay's APP_FILES less the licences, README.txt and the logbook's page), --dry; a job without --hs refused while two bench pages
// are listed (and an adb job while two helpers listen); helpers by name (status, --hs q3a, L3); each helper's fleet care in status (L5, SPEC 39.4);
// send --trace and --systrace (the trace or system trace job for the page job's measure step) and their refusals; preflight, send
// preflight (--hs a name or all, refused while a page job runs) and systrace-raw (SPEC 40); ab --read (the verdict's order), budget --read --against --write
// (a chapter list NOT COMPARABLE for the run's row), budget --stale, replay --read, checks (control characters stripped)
// and show of a trace, a system trace, a phone's rows and a recording, on records this test writes; every shipped plan cut into jobs the
// relay's parseJob takes, and a plan it would refuse stopped by run (--dry too) and send before anything is posted. Exits 1 on a failure.
// The scratch folder is made under the system's temporary folder (TMPDIR) and removed at the end.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { appFiles } from '../lib/app-files.mjs';
import { fingerprint, sleep, gpuOf, cutPlan, planJobs, refusal, scriptSteps, STEPS, gunzipTo, SYSRAW_TEXT_MAX, SYSNAMES_TEXT_MAX, withOthers } from './cmd/lib.mjs';
import { stories as storiesOf } from '../stories.mjs';
import { lineId } from './cmd/checks.mjs';
import { groupBody, groupRefusal, pickScenes, sceneNote } from './cmd/group.mjs';
import { systraceReducer, parsePs, parsePolicies } from './adb/systrace.mjs';
import { makeSystrace } from './adb/shim/systrace.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..'), TOOL = path.join(HERE, 'bench.mjs');
const PASS = 'toolpass' + crypto.randomBytes(4).toString('hex');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-tool-'));
let passed = 0, failed = 0;
const ok = (c, what) => { if (c) passed++; else { failed++; console.log('  FAIL', what); } };
async function step(name, fn) {
  const before = failed;
  try { await fn(); } catch (err) { failed++; console.log('  FAIL', name, '-', err.stack || err); }
  console.log(failed === before ? 'ok  ' : 'FAIL', name);
}

// the relay (and, for one refusal, a second one without --bench-overlay)
async function startRelay(args) {
  const p = spawn(process.execPath, [path.join(REPO, 'relay', 'server.mjs'), '--port', '0', '--host', '127.0.0.1', '--static', REPO, '--token', PASS, ...args],
    { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
  p.out = '';
  p.port = await new Promise((res, rej) => {
    p.stdout.on('data', d => { p.out += d; const m = /listening on https?:\/\/[^\s]+:(\d+)/.exec(p.out); if (m) res(+m[1]); });
    p.on('exit', c => rej(new Error('relay exited with ' + c)));
    setTimeout(() => rej(new Error('relay did not start')), 5000);
  });
  return p;
}
const relay = await startRelay(['--bench', '--bench-overlay', '--notes', path.join(T, 'notes')]), port = relay.port;
// (Connection: close, a connection a request: the tool calls below run by spawnSync, which holds this event loop for seconds,
// past the relay's 5 s keep-alive; the relay closed the idle connection meanwhile, and Node's fetch, not having seen the close
// yet, sent the next request on it: "fetch failed" (UND_ERR_SOCKET), once in a while. A fresh connection each time cannot be)
const BASE = 'http://127.0.0.1:' + port, H = { Authorization: 'Bearer ' + PASS, Connection: 'close' };
const api = async (p, body) => { const r = await fetch(BASE + p, { method: body === undefined ? 'GET' : 'POST', headers: { ...H, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }); let j = null; try { j = await r.json(); } catch (e) { /* none */ } return { status: r.status, j }; };
// the tool, as the cloud runs it (its own process; the relay's password in the environment)
const tool = (args, env = {}) => {
  const r = spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8', timeout: 60000, env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS, ...env } });
  return { code: r.status, out: r.stdout || '', err: r.stderr || '', all: (r.stdout || '') + (r.stderr || '') };
};
// (SPEC 38: the adb test's made-up system trace, reduced as the helper reduces it, with the fields its step adds)
const sysOut = (() => {
  const G = makeSystrace(), pol = parsePolicies('policy0 0 1 2 3 / 2016000 1785600\npolicy4 4 5 6 7 / 2841600 2016000\n'), r = systraceReducer({ cpus: 8, policies: pol });
  for (const l of G.text.split('\n')) r.feedLine(l);
  for (const l of G.kgsl.split('\n')) r.feedSample(l);
  const o = r.finish({ ps: parsePs(G.ps), policies: pol, sec: 2 });
  delete o.first; delete o.last; delete o.sync;
  return Object.assign({ tool: 'atrace', cats: ['sched', 'freq', 'thermal', 'memreclaim'], bufKB: 4096, kgsl: ['gpubusy', 'gpu_busy_percentage', 'gpuclk'], t0: 1765280000000, t1: 1765280001900 }, o,
    { heat: { before: { status: 1, cpu: 36.4, gpu: null, battery: 33.1, skin: null }, after: { status: 1, cpu: 41.2, gpu: null, battery: 33.4, skin: null } }, notes: (o.notes || []).join('; ') });
})();
const write = (name, obj) => { const f = path.join(T, name); fs.writeFileSync(f, JSON.stringify(obj)); return f; };

try {
  // ---- the overlay from a scratch copy: packages/hello, stories/list.js, tools/packages/SPEC.md, version.json; hello's main.js changed and scanned
  const C = path.join(T, 'copy');
  fs.cpSync(path.join(REPO, 'packages', 'hello'), path.join(C, 'packages', 'hello'), { recursive: true });
  for (const f of ['stories/list.js', 'tools/packages/SPEC.md', 'version.json']) { fs.mkdirSync(path.dirname(path.join(C, f)), { recursive: true }); fs.copyFileSync(path.join(REPO, f), path.join(C, f)); }
  fs.appendFileSync(path.join(C, 'packages', 'hello', 'main.js'), '\n// changed for the overlay test ' + crypto.randomBytes(4).toString('hex') + '\n');
  const sc = spawnSync(process.execPath, [path.join(REPO, 'tools', 'packages', 'scan.mjs'), '--root', C], { encoding: 'utf8' });
  const local = JSON.parse(fs.readFileSync(path.join(C, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'hello');
  const deployed = JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'hello');
  await step('overlay put --dry: says what it would send, sends nothing', async () => {
    ok(sc.status === 0 && local && local.fp !== deployed.fp, 'the copy scanned: hello\'s fingerprint changed (' + sc.stdout.trim() + ')');
    const r = tool(['overlay', 'put', 'hello', '--root', C, '--dry']);
    ok(r.code === 0 && /would send main\.js \|/.test(r.out) && /--dry: nothing sent/.test(r.out), 'put --dry: main.js only (' + r.all.slice(0, 300) + ')');
    const s = tool(['overlay', 'status']);
    ok(s.code === 0 && /No overlay holds \(uploads waiting: 0\)/.test(s.out), 'status: none, nothing uploaded (' + s.all.slice(0, 200) + ')');
  });
  await step('overlay put: only the changed file sent; status; put again; clear', async () => {
    const r = tool(['overlay', 'put', 'hello', '--root', C, '--ttl', '30m']);
    ok(r.code === 0 && /\| hello \| sent main\.js \|/.test(r.out) && r.out.includes(local.fp.slice(0, 8)) && r.out.includes(deployed.fp.slice(0, 8)), 'put: sent main.js, both fingerprints (' + r.all.slice(0, 400) + ')');
    const o = (await api('/api/overlay')).j;
    ok(o.keys.hello && o.keys.hello.sent.join() === 'main.js' && o.keys.hello.fp === local.fp && o.keys.hello.until - Date.now() < 1801e3 && o.keys.hello.until - Date.now() > 1700e3, 'the relay: hello on with the copy\'s fingerprint, only main.js sent, 30 minutes');
    const s = tool(['overlay', 'status']);
    ok(s.code === 0 && /\| hello \| [0-9a-f]{8} \| [0-9a-f]{8} \|/.test(s.out) && /no headset yet/.test(s.out) && /uploads waiting: 0\)/.test(s.out), 'status: hello, the overlay\'s and the deploy\'s fingerprints, no headset running it, no upload left waiting (' + s.out.slice(0, 300) + ')');
    const again = tool(['overlay', 'put', 'hello', '--root', C]);
    ok(again.code === 0 && /already overlaid/.test(again.out), 'put again: already overlaid');
    const send = tool(['send', 'report', '--no-wait'], {});
    ok(/Overlay: hello \(until \d\d:\d\d\)/.test(send.err) || /No headset is listening/.test(send.err), 'send names the overlay before posting (' + send.err.slice(0, 200) + ')');
    // (the Quest's first run: a page that ran the overlay's main.js reports it as loaded[key], main.js's own fingerprint)
    await api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', phase: 'idle', story: 'hello', loaded: { hello: local.files['main.js'] }, packages: { hello: local.fp } } });
    const s2 = tool(['overlay', 'status']);
    ok(s2.code === 0 && /\| pagea001 \|/.test(s2.out), 'status: the page that ran the overlay\'s main.js is running it (' + s2.out.slice(0, 300) + ')');
    await api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', phase: 'idle', story: 'hello', loaded: { hello: deployed.files['main.js'] }, packages: { hello: deployed.fp } } });
    const c = tool(['overlay', 'clear']);
    ok(c.code === 0 && /Cleared: hello/.test(c.out) && (await api('/api/ping')).j.overlay === null, 'clear: none holds');
    const s3 = tool(['overlay', 'status']);
    ok(/No overlay holds \(uploads waiting: 0\)/.test(s3.out), 'status after the clear: no upload left waiting (' + s3.out.trim() + ')');
    const same = tool(['overlay', 'put', 'hello', '--root', REPO, '--dry']);
    ok(same.code === 0 && /already served/.test(same.out), 'this checkout\'s own hello: already served (the deploy\'s)');
    const re = tool(['overlay', 'put', 'hello', '--root', C]), back = tool(['overlay', 'put', 'hello', '--root', REPO]);
    ok(re.code === 0 && back.code === 0 && /already served \(the deploy's\); its overlay cleared/.test(back.out) && (await api('/api/ping')).j.overlay === null, 'put of a key whose files are the deploy\'s again: its overlay still held is cleared (' + back.all.slice(0, 300) + ')');
  });
  await step('overlay put of a story the deploy does not have: refused without --new; with it checked, sent whole, called new', async () => {
    const N = path.join(T, 'copy-new'), K = path.join(N, 'packages', 'newtale');
    fs.cpSync(C, N, { recursive: true });
    fs.mkdirSync(K, { recursive: true });
    for (const f of ['main.js', 'icon.png', 'README.md']) fs.copyFileSync(path.join(REPO, 'packages', 'hello', f), path.join(K, f));
    const sj = JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'hello', 'story.json'), 'utf8')); delete sj.minis; delete sj.icon; sj.key = 'newtale';
    const scan = () => spawnSync(process.execPath, [path.join(REPO, 'tools', 'packages', 'scan.mjs'), '--root', N], { encoding: 'utf8' });
    fs.writeFileSync(path.join(K, 'story.json'), JSON.stringify(sj, null, 2) + '\n'); scan();
    const no = tool(['overlay', 'put', 'newtale', '--root', N]);
    ok(no.code === 1 && /not a package of the test place's deploy .*--new/.test(no.err), 'without --new: refused, the flag named (' + no.all.slice(0, 200) + ')');
    const bad = tool(['overlay', 'put', 'newtale', '--new', '--root', N]);
    ok(bad.code === 1 && /check\.mjs packages\/newtale failed/.test(bad.err) && (await api('/api/ping')).j.overlay === null, 'a story that breaks a story\'s rules (its main.js registers hello): refused, nothing held (' + bad.all.slice(0, 200) + ')');
    fs.writeFileSync(path.join(K, 'main.js'), fs.readFileSync(path.join(K, 'main.js'), 'utf8').replace("HOST.register('hello'", "HOST.register('newtale'")); scan();
    const dry = tool(['overlay', 'put', 'newtale', '--new', '--root', N, '--dry']);
    ok(dry.code === 0 && /\| newtale \| would send .*main\.js.* \| new \|/.test(dry.out) && (await api('/api/ping')).j.overlay === null, '--dry: would send it, nothing sent (' + dry.all.slice(0, 300) + ')');
    const r = tool(['overlay', 'put', 'newtale', '--new', '--root', N]), o = (await api('/api/overlay')).j;
    ok(r.code === 0 && /\| newtale \| sent .* \| new \|/.test(r.out) && o.keys.newtale && o.keys.newtale.base === '' && o.keys.newtale.sent.includes('main.js') && o.keys.newtale.sent.includes('story.json'), 'put --new: every file sent, the deploy\'s fingerprint said as new (' + r.all.slice(0, 400) + ')');
    fs.appendFileSync(path.join(K, 'main.js'), '\n// changed once more\n'); scan();
    const r2 = tool(['overlay', 'put', 'newtale', '--new', '--root', N]);
    ok(r2.code === 0 && /\| newtale \| sent main\.js \| new \|/.test(r2.out), 'put again after a change: only the changed file sent (' + r2.all.slice(0, 300) + ')');
    const s = tool(['overlay', 'status']);
    ok(s.code === 0 && /\| newtale \| [0-9a-f]{8} \| new \|/.test(s.out), 'status: new (' + s.out.slice(0, 300) + ')');
    const both = tool(['overlay', 'put', 'hello', '--new', '--root', C]);
    ok(both.code === 0 && /\| hello \| sent main\.js \|/.test(both.out), '--new on a story the deploy has: as without it, only what changed is sent');
    ok(/Cleared: .*newtale/.test(tool(['overlay', 'clear']).out), 'cleared');
  });
  await step('overlay put never uploads a file git ignores: left out of the entry, said', async () => {
    const G = path.join(T, 'copy-git');
    fs.cpSync(C, G, { recursive: true });
    const git = (...a) => spawnSync('git', ['-C', G, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
    git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'copy');
    fs.writeFileSync(path.join(G, '.gitignore'), 'packages/hello/own-scene.bin\n');
    fs.writeFileSync(path.join(G, 'packages', 'hello', 'own-scene.bin'), crypto.randomBytes(256));
    spawnSync(process.execPath, [path.join(REPO, 'tools', 'packages', 'scan.mjs'), '--root', G], { encoding: 'utf8' });
    const gi = JSON.parse(fs.readFileSync(path.join(G, 'packages', 'index.json'), 'utf8')).packages.find(p => p.key === 'hello');
    ok(gi && gi.files['own-scene.bin'], 'the scan lists the ignored file (it walks the folder)');
    const r = tool(['overlay', 'put', 'hello', '--root', G]);
    const o = (await api('/api/overlay')).j;
    ok(r.code === 0 && /\| hello \| sent main\.js \|/.test(r.out) && /Left out, as git ignores them .*hello: own-scene\.bin/.test(r.out) && o.keys.hello && o.keys.hello.sent.join() === 'main.js' && o.keys.hello.files === Object.keys(gi.files).length - 1 && o.keys.hello.fp === local.fp,
      'put: main.js sent, the ignored file left out of the entry and said (' + r.all.slice(0, 500) + ')');
    tool(['overlay', 'clear']);
  });
  await step('overlay put after tools/release.mjs: a version.json that differs only in the put package\'s entry is no shell change', async () => {
    const G = path.join(T, 'copy-release');
    fs.cpSync(C, G, { recursive: true });
    const git = (...a) => spawnSync('git', ['-C', G, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
    git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'copy');
    const v = JSON.parse(fs.readFileSync(path.join(REPO, 'version.json'), 'utf8'));
    v.packages = Object.assign({}, v.packages, { hello: { fp: local.fp, needs: 185 } });
    fs.writeFileSync(path.join(G, 'version.json'), JSON.stringify(v, null, 2) + '\n');
    const r = tool(['overlay', 'put', 'hello', '--root', G]);
    ok(r.code === 0 && /\| hello \| sent main\.js \|/.test(r.out), 'put: accepted, main.js sent (' + r.all.slice(0, 300) + ')');
    tool(['overlay', 'clear']);
    const k = Object.keys(v.packages).find(x => x !== 'hello') || 'airports';   // (no packages block since 4 December 2026: one made here)
    v.packages[k] = Object.assign({}, v.packages[k], { fp: '0123456789abcdef' });
    fs.writeFileSync(path.join(G, 'version.json'), JSON.stringify(v, null, 2) + '\n');
    const r2 = tool(['overlay', 'put', 'hello', '--root', G]);
    ok(r2.code === 1 && /version\.json changed here: shell files are not overlaid/.test(r2.err) && (await api('/api/overlay')).j.on === false, 'another package\'s entry changed too: refused, nothing on (' + r2.all.slice(0, 300) + ')');
  });
  await step('overlay refused when a shell file changed here (occlusion.js, a module the shell loads on demand), and its list the relay\'s', async () => {
    // (overlay.mjs's APP_TOP: relay/api/files.mjs's APP_FILES less what no story's page loads, as its comment says; takes.js was
    // missing from it until 8 December 2026, so a changed takes.js was overlaid over without a word. takes.js is a developer
    // tool in extras/takes/ since the developer tools as folders, plan row MR, row 10, step 4: this tries occlusion.js)
    const set = (file, name) => { const m = new RegExp('const ' + name + ' = new Set\\(\\[([\\s\\S]*?)\\]\\)').exec(fs.readFileSync(path.join(REPO, file), 'utf8')); return new Set(m ? [...m[1].replace(/\/\/[^\n]*/g, '').matchAll(/'([^']+)'/g)].map(x => x[1]) : []); };
    // (since the app's one list of files, 17 December 2026, overlay.mjs's APP_TOP is new Set(appFiles()) from
    // tools/lib/app-files.mjs, which the text read of it found empty: the list itself is compared with the relay's text)
    const top = new Set(appFiles()), files = set('relay/api/files.mjs', 'APP_FILES');
    if (!/const APP_TOP = new Set\(appFiles\(\)\)/.test(fs.readFileSync(path.join(REPO, 'tools/bench/cmd/overlay.mjs'), 'utf8'))) top.clear();   // (overlay.mjs no longer from the list: said below as everything missing)
    const NOT = new Set(['three.LICENSE.txt', 'PEERJS-LICENSE.txt', 'LICENSE', 'NOTICE.md', 'README.txt', 'logbook.html', 'logbook.js', 'logbook.css', 'architecture.html', 'headsets.html', 'headsets.js', 'headsets.css']);   // (architecture.html: a public page beside the app since v334, no story's page loads it; headsets.*: the headset overview's page, networks-v361, neither)
    const missing = [...files].filter(f => !top.has(f) && !NOT.has(f)), extra = [...top].filter(f => !files.has(f));
    ok(top.size > 10 && files.size > 10 && !missing.length && !extra.length, 'APP_TOP is the relay\'s APP_FILES less the licences, README.txt and the logbook\'s page (missing: ' + (missing.join(', ') || 'none') + '; not the relay\'s: ' + (extra.join(', ') || 'none') + ')');
    const G = path.join(T, 'copy-shell');
    fs.cpSync(C, G, { recursive: true });
    const git = (...a) => spawnSync('git', ['-C', G, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
    git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'copy');
    fs.appendFileSync(path.join(G, 'occlusion.js'), '// changed here, not pushed\n');
    const r = tool(['overlay', 'put', 'hello', '--root', G]);
    ok(r.code === 1 && /occlusion\.js changed here: shell files are not overlaid/.test(r.err) && (await api('/api/overlay')).j.on === false, 'a changed occlusion.js: refused, nothing on (' + r.all.slice(0, 300) + ')');
    if (r.code === 0) tool(['overlay', 'clear']);   // (put through all the same: cleared, so the next steps start with none)
  });
  await step('overlay refused through a main-site address, when the shell differs, and on a relay without it', async () => {
    for (const m of ['https://main.lab.lbi-netmed.com', 'https://stories.lbi-netmed.com', 'https://Stories.LBI-netmed.com/', 'http://main.lab.lbi-netmed.com:8443/s/1']) {
      const r = tool(['overlay', 'put', 'hello', '--root', C], { NOTES_RELAY: m });
      ok(r.code === 1 && /Never through/.test(r.err), 'refused through ' + m);
    }
    const v = JSON.parse(fs.readFileSync(path.join(C, 'version.json'), 'utf8'));
    v.shell.n += 1; v.shell.id = '0123456789abcdef';
    fs.writeFileSync(path.join(C, 'version.json'), JSON.stringify(v, null, 2) + '\n');
    const r = tool(['overlay', 'put', 'hello', '--root', C]);
    ok(r.code === 1 && /serves shell \d+ .*this checkout \d+ .*push to dev first/.test(r.err) && (await api('/api/overlay')).j.on === false, 'the copy\'s shell differs: refused, nothing on (' + r.err.slice(0, 200) + ')');
    v.shell.n -= 2;
    fs.writeFileSync(path.join(C, 'version.json'), JSON.stringify(v, null, 2) + '\n');
    const rb = tool(['overlay', 'put', 'hello', '--root', C]);
    ok(rb.code === 1 && /this checkout is behind, pull first/.test(rb.err) && !/push to dev/.test(rb.err), 'the copy\'s shell older than the test place\'s: pull first, not push (' + rb.err.slice(0, 200) + ')');
    fs.copyFileSync(path.join(REPO, 'version.json'), path.join(C, 'version.json'));
    const stale = path.join(T, 'copy-stale');
    fs.cpSync(C, stale, { recursive: true });
    fs.appendFileSync(path.join(stale, 'packages', 'hello', 'main.js'), '// not scanned\n');
    const s = tool(['overlay', 'put', 'hello', '--root', stale]);
    ok(s.code === 1 && /not current here/.test(s.err), 'an index not current: refused (--build to build and scan)');
    const R2 = await startRelay(['--bench', '--notes', path.join(T, 'notes2')]);
    const n = tool(['overlay', 'status'], { NOTES_RELAY: 'http://127.0.0.1:' + R2.port });
    ok(n.code === 2 && /This relay has no overlay: start it with --bench-overlay \(the test place only\)/.test(n.err), 'a relay without --bench-overlay: exit 2 saying so (' + n.code + ' ' + n.err.trim() + ')');
    R2.kill();
    await new Promise(r => R2.once('exit', r));
  });
  await step('a job without --hs refused while two bench pages are listed; an adb job while two helpers listen', async () => {
    await api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', phase: 'idle' } });
    await api('/api/bench/hello', { hs: 'pageb002', report: { model: 'Pixel 8', phase: 'idle' } });
    const r = tool(['send', 'report', '--no-wait']);
    ok(r.code === 1 && /2 bench pages are listed/.test(r.err) && /pagea001/.test(r.err) && /pageb002/.test(r.err) && /Pixel 8/.test(r.err) && /--hs/.test(r.err), 'send without --hs: refused, naming both pages and models (' + r.err.trim() + ')');
    const g = tool(['send', 'report', '--hs', 'pagea001', '--no-wait']);
    ok(g.code === 0 && /^\d{8}-\d{6}-[a-z0-9]{4}$/.test(g.out.trim()), 'with --hs: posted');
    await api('/api/bench/jobs/' + g.out.trim() + '/delete', {});
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&wait=0', { headers: H });
    await fetch(BASE + '/api/bench/next?role=adb&hs=pageb002&kind=phone&wait=0', { headers: H });
    const a = tool(['send', 'devshot', '--to', 'adb', '--no-wait']);
    ok(a.code === 1 && /--hs <id> \(or its helper's name\) or --phone/.test(a.err), 'an adb job without --hs or --phone: refused (' + a.err.trim() + ')');
    const p = tool(['send', 'devshot', '--to', 'adb', '--phone', '--no-wait']);
    ok(p.code === 0, 'with --phone: posted (' + p.err.trim() + ')');
    const rec = (await api('/api/bench/jobs/' + p.out.trim())).j;
    ok(rec.kind === 'phone', 'its kind: phone');
    await api('/api/bench/jobs/' + p.out.trim() + '/delete', {});
    const st = tool(['status']);
    ok(/\(quest\)/.test(st.out) && /\(phone\)/.test(st.out), 'status names each helper\'s kind');
    ok(tool(['send', 'report', '--phone', '--no-wait']).code === 1, '--phone on a page job: a usage error');
  });
  // (L3, SPEC 36.4: helpers named by fleet watch, the name in status and taken by --hs)
  await step('helpers by name: status names each page\'s helper, --hs takes the name, an unknown name or one not beside a page refused', async () => {
    await api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', phase: 'idle' } });
    await api('/api/bench/hello', { hs: 'pagec003', report: { model: 'Quest 2', phase: 'idle' } });
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&name=q3a&wait=0', { headers: H });
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagec003&kind=quest&name=q2a&wait=0', { headers: H });
    await fetch(BASE + '/api/bench/next?role=adb&kind=quest&name=q2b&wait=0', { headers: H });
    const st = tool(['status']);
    ok(/\| pagea001 \| q3a \|/.test(st.out) && /\| pagec003 \| q2a \|/.test(st.out) && /\| name \|/.test(st.out) && /q2b asking as adb/.test(st.out) && /q3a beside pagea001/.test(st.out), 'status: a name column, each page\'s helper by its name; a named helper still asking as adb said (' + st.out.slice(0, 900) + ')');
    const g = tool(['send', 'report', '--hs', 'q2a', '--no-wait']);
    const rec = g.code === 0 ? (await api('/api/bench/jobs/' + g.out.trim())).j : null;
    ok(g.code === 0 && rec && rec.hs === 'pagec003' && /--hs q2a: the page pagec003/.test(g.err), '--hs q2a: the job goes to that helper\'s page (' + g.all.trim().slice(0, 300) + ')');
    if (rec) await api('/api/bench/jobs/' + rec.id + '/delete', {});
    const a = tool(['send', 'devshot', '--to', 'adb', '--hs', 'q3a', '--no-wait']);
    const ra = a.code === 0 ? (await api('/api/bench/jobs/' + a.out.trim())).j : null;
    ok(a.code === 0 && ra && ra.hs === 'pagea001' && ra.to === 'adb', 'an adb job --hs q3a: to that helper (' + a.all.trim().slice(0, 300) + ')');
    if (ra) await api('/api/bench/jobs/' + ra.id + '/delete', {});
    const u = tool(['send', 'report', '--hs', 'q9z', '--no-wait']);
    ok(u.code === 3 && /no adb helper goes by that name/.test(u.err) && /q3a = pagea001/.test(u.err) && /q2b \(no page read yet\)/.test(u.err), 'an unknown name: exit 3, the names listed (' + u.err.trim() + ')');
    const w = tool(['send', 'report', '--hs', 'q2b', '--no-wait']);
    ok(w.code === 3 && /has not read its page's id yet/.test(w.err) && /opens the bench page by itself/.test(w.err) && /adb\.mjs open --serial/.test(w.err), 'a name whose helper has read no page yet: exit 3, said, with how the page gets opened (' + w.err.trim() + ')');
    // (fix round: q2b reads its page's id: listed beside it alone, --hs q2b that page; its page's id changes: the new one)
    await fetch(BASE + '/api/bench/next?role=adb&hs=paged004&kind=quest&name=q2b&wait=0', { headers: H });
    const s2 = tool(['status']), w2 = tool(['send', 'report', '--hs', 'q2b', '--dry']);
    ok(!/q2b asking as adb/.test(s2.out) && /q2b beside paged004/.test(s2.out) && /--hs q2b: the page paged004/.test(w2.err), 'a named helper that has read its page since: beside it alone, --hs takes it (' + s2.out.slice(-400) + ' / ' + w2.err.trim() + ')');
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagee005&kind=quest&name=q2b&wait=0', { headers: H });
    const w3 = tool(['send', 'report', '--hs', 'q2b', '--dry']);
    ok(/--hs q2b: the page pagee005/.test(w3.err) && !/two pages|serve/.test(w3.err), 'its page\'s id changed: --hs takes the new page, not refused as two (' + w3.err.trim() + ')');
    ok(tool(['send', 'report', '--hs', 'Bad Name', '--no-wait']).code === 1, '--hs neither an id nor a name: a usage error');
    const p = tool(['send', 'report', '--no-wait']);
    ok(p.code === 1 && /pagea001 \(q3a, Quest 3\)/.test(p.err) && /its helper's name/.test(p.err), 'without --hs among several pages: refused, each page with its helper\'s name (' + p.err.trim() + ')');
  });
  await step('status: each helper\'s fleet care, its numbers and fixed words, flagged where they need a look (L5, SPEC 39.4)', async () => {
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&name=q3a&heat=52&therm=2&rssi=-75&free=1.5&front=other&prox=open&wait=0', { headers: H });
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagec003&kind=quest&name=q2a&heat=38&soc=88&therm=0&rssi=-52&free=41.3&front=page&prox=none&ssid=BenchNet&wait=0', { headers: H });
    const st = tool(['status']);
    ok(/Fleet care \(each helper's last look, L5\): /.test(st.out) && /q3a: 52 C \(thermal 2\) HOT, Wi-Fi -75 dBm weak, 1\.5 GB free LOW, NOT in front: another app, proximity NOT held/.test(st.out) &&
      /q2a: 38 C, CPU\/GPU 88 C \(thermal 0\), Wi-Fi -52 dBm, 41\.3 GB free, the bench page in front, proximity not reported/.test(st.out) && !/BenchNet/.test(st.all),
      'status: a line of each helper\'s heat (HOT from the thermal status 2 or more alone: 88 C CPU/GPU at status 0 shown, not flagged, SPEC 39.3), Wi-Fi, storage, the app in front and the proximity override, flagged; never a network\'s name (' + (st.out.match(/Fleet care[^\n]*/) || [''])[0] + ')');
  });
  // (the developer tools as folders, plan row MR, row 10, step 6: the bench in extras/bench/; status's last column, bench, the
  // bench each page runs, from its report's mods, HOST.mods.loaded(): <global>@<the folder's fingerprint>)
  await step('status: the bench column, last, shows the bench each page runs (its folder\'s fingerprint), shell for a page from before the move', async () => {
    await api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', phase: 'idle', release: 'networks-v381', mods: ['occlusion', 'notes@d2c7025589812cea', 'bench@82f19f40120955f6', 'perfRun@89e81d4c0fbefe0a'] } });
    await api('/api/bench/hello', { hs: 'pagec003', report: { model: 'Quest 2', phase: 'idle', release: 'networks-v380', mods: ['occlusion', 'bench'] } });
    await api('/api/bench/hello', { hs: 'pagef006', report: { model: 'Quest 3', phase: 'idle', release: 'networks-v381' } });
    const st = tool(['status']), row = hs => (st.out.split('\n').find(l => l.startsWith('| ' + hs + ' |')) || ''), head = st.out.split('\n').find(l => /^\| headset \|/.test(l)) || '';
    ok(/\| adb helper \| bench \|$/.test(head) && /\| networks-v381 \|/.test(row('pagea001')) && / 82f19f40 \|$/.test(row('pagea001')) && / shell \|$/.test(row('pagec003')) && / - \|$/.test(row('pagef006')),
      'status: bench the last column, after adb helper (the others in their order); 82f19f40 for a page that runs extras/bench/, shell for one that runs the shell\'s bench.js, - for none (' + [head, row('pagea001'), row('pagec003'), row('pagef006')].join(' / ').slice(0, 900) + ')');
  });
  // ---- records the test writes, read back as the tool reads a job's record
  await step('send --trace: the trace job posted for the page job\'s measure step, to the helper beside the page that took it', async () => {
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&wait=0', { headers: H });
    const p = spawn(process.execPath, [TOOL, 'send', 'measure', 'sec=5', '--hs', 'pagea001', '--need', 'page', '--trace'], { env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS } });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    const done = new Promise(r => p.on('exit', r));
    let J = null, Tj = null;
    for (let i = 0; i < 20 && !J; i++) { const n = await fetch(BASE + '/api/bench/next?hs=pagea001&xr=&wait=1', { headers: H }); if (n.status === 200) J = (await n.json()).job; }
    ok(J && J.steps[0].cmd === 'wait' && J.steps[0].sec === 25 && J.steps[1].cmd === 'measure', 'the page takes the measure job, a 25 s wait put before the traced step (' + JSON.stringify(J && J.steps) + ')');
    if (J) await api(`/api/bench/jobs/${J.id}/progress`, { hs: 'pagea001', step: 0, of: 2, note: 'wait' });
    for (let i = 0; i < 20 && J && !Tj; i++) { const n = await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&wait=1', { headers: H }); if (n.status === 200) Tj = (await n.json()).job; }
    ok(Tj && Tj.to === 'adb' && Tj.hs === 'pagea001' && Tj.steps[0].cmd === 'trace' && Tj.steps[0].job === J.id && Tj.steps[0].step === 1 && Tj.steps[0].sec === 5, 'as the page begins the wait the helper beside it is handed the trace of step 1 (the measure), 5 s (' + JSON.stringify(Tj && Tj.steps) + ')');
    await sleep(2500);   // (the tool sees the trace job taken while the page is still in its wait)
    if (J) await api(`/api/bench/jobs/${J.id}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'wait', ok: true, out: { waited: 25 } }, { i: 1, cmd: 'measure', ok: true, out: { n: 600, mean: 8.3, p95: 9, miss: 0 } }] });
    if (Tj) await api(`/api/bench/jobs/${Tj.id}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'trace', ok: true, out: { sec: 5, events: 1000, lost: 0, threads: [{ proc: 'Renderer', name: 'CrRendererMain', busyMs: 2000, pct: 40, top: [] }], frame: { raf: 300, rafMs: 5, rafP95: 7, gcMs: 20, gpuPct: 18 } } }] });
    const code = await Promise.race([done, sleep(20000).then(() => 'timeout')]);
    ok(code === 0 && out.includes('# Bench job ' + (J && J.id)) && out.includes('# Bench job ' + (Tj && Tj.id)) && /main thread 40 % busy \(an older helper's table: no script share\)/.test(out) && /Trace job \S+ queued \(step 2 of job/.test(err) && /Trace job \S+ taken \d+ s after it was posted, before the step began/.test(err), 'the tool shows both jobs and says the trace was taken before the step, exit 0 (' + code + ' ' + err.slice(0, 300) + ')');
  });
  await step('send --systrace: the system trace job posted for the page job\'s measure step, its tables shown; the refusals (SPEC 38.3)', async () => {
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&name=q3a&wait=0', { headers: H });
    const p = spawn(process.execPath, [TOOL, 'send', 'measure', 'sec=5', '--hs', 'pagea001', '--need', 'page', '--systrace'], { env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS } });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    const done = new Promise(r => p.on('exit', r));
    let J = null, Tj = null;
    for (let i = 0; i < 20 && !J; i++) { const n = await fetch(BASE + '/api/bench/next?hs=pagea001&xr=&wait=1', { headers: H }); if (n.status === 200) J = (await n.json()).job; }
    ok(J && J.steps[0].cmd === 'wait' && J.steps[0].sec === 25 && J.steps[1].cmd === 'measure', 'the page takes the measure job, the 25 s wait before it (' + JSON.stringify(J && J.steps) + ')');
    if (J) await api(`/api/bench/jobs/${J.id}/progress`, { hs: 'pagea001', step: 0, of: 2, note: 'wait' });
    for (let i = 0; i < 20 && J && !Tj; i++) { const n = await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&wait=1', { headers: H }); if (n.status === 200) Tj = (await n.json()).job; }
    ok(Tj && Tj.to === 'adb' && Tj.hs === 'pagea001' && Tj.steps[0].cmd === 'systrace' && Tj.steps[0].job === J.id && Tj.steps[0].step === 1 && Tj.steps[0].sec === 5, 'the helper beside the page is handed a systrace of step 1 (the measure), 5 s (' + JSON.stringify(Tj && Tj.steps) + ')');
    await sleep(2500);
    if (J) await api(`/api/bench/jobs/${J.id}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'wait', ok: true, out: { waited: 25 } }, { i: 1, cmd: 'measure', ok: true, out: { n: 600, mean: 8.3, p95: 9, miss: 0 } }] });
    if (Tj) await api(`/api/bench/jobs/${Tj.id}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'systrace', ok: true, out: sysOut }] });
    const code = await Promise.race([done, sleep(20000).then(() => 'timeout')]);
    ok(code === 0 && out.includes('# Bench job ' + (Tj && Tj.id)) && /## System trace \(step 1\): 2 s, 2589 events, 12 LOST, atrace sched freq thermal memreclaim, 4096 KB a CPU/.test(out) && /\| app \| other \| 1745 \|/.test(out) && /Frames over 20 ms/.test(out) &&
      /System trace job \S+ queued \(step 2 of job \S+, step=1, which the page begins in 25 s at most\)/.test(err) && /System trace job \S+ taken \d+ s after it was posted, before the step began/.test(err), 'the tool shows both jobs, the system trace\'s tables, exit 0 (' + code + ' ' + err.slice(0, 300) + ')');
    const r1 = tool(['send', 'measure', '--hs', 'pagea001', '--trace', '--systrace', '--dry']);
    const r2 = tool(['send', 'systrace', '--to', 'adb', '--hs', 'q3a', '--systrace', '--dry']);
    const r3 = tool(['send', 'measure', '--hs', 'pagea001', '--phone', '--systrace', '--dry']);
    const r4 = tool(['send', 'measure', '--hs', 'pagea001', '--systrace', '--no-wait']);
    ok(r1.code === 1 && /one at a time/.test(r1.err) && r2.code === 1 && /send systrace --to adb/.test(r2.err) && r3.code === 1 && /the Quest's helper's only|--phone is for an adb job/.test(r3.err) && r4.code === 1 && /--systrace waits for the page job/.test(r4.err),
      '--systrace refused beside --trace, on an adb job, for a phone and with --no-wait (' + [r1, r2, r3, r4].map(x => x.code + ' ' + x.err.trim()).join(' / ') + ')');
    const d = tool(['send', 'systrace', '--to', 'adb', '--hs', 'q3a', 'sec=8', '--no-wait']);
    const rec = d.code === 0 ? (await api('/api/bench/jobs/' + d.out.trim())).j : null;
    ok(d.code === 0 && rec && rec.to === 'adb' && rec.hs === 'pagea001' && rec.steps[0].cmd === 'systrace' && rec.steps[0].sec === 8, 'send systrace --to adb --hs q3a sec=8: posted to that helper (' + d.all.trim().slice(0, 300) + ')');
    if (rec) await api('/api/bench/jobs/' + rec.id + '/delete', {});
    // (SPEC 38.1, the first run: step= counts from 0, so the step it names is said before the capture, with its job's state)
    const n1 = tool(['send', 'systrace', '--to', 'adb', '--hs', 'q3a', 'job=' + (J && J.id), 'step=1', '--no-wait']), n2 = tool(['send', 'systrace', '--to', 'adb', '--hs', 'q3a', 'job=' + (J && J.id), 'step=5', '--no-wait']);
    ok(n1.code === 0 && new RegExp(`step=1 is job ${J && J.id}'s step 2 of 2: measure 5 s; the job is done\\.`).test(n1.err) && n2.code === 0 && new RegExp(`Job ${J && J.id} has no step=5 \\(its 2 steps count from 0\\): the trace would wait for nothing\\.`).test(n2.err),
      'send systrace --to adb job= step=: the step named first, counted from 0 (step=1 is the second), or said to be none (' + n1.err.trim() + ' / ' + n2.err.trim() + ')');
    for (const x of [n1, n2]) if (x.code === 0) await api('/api/bench/jobs/' + x.out.trim() + '/delete', {});
    // (SPEC 38.1: run --systrace puts the wait before the steps leading into the measure, --trace right before it)
    const pf = write('lead.json', { label: 'lead', steps: [{ cmd: 'report' }, { cmd: 'open', story: 'hello' }, { cmd: 'seek', t: 2 }, { cmd: 'wait', sec: 1 }, { cmd: 'measure', sec: 3 }] });
    const ds = tool(['run', pf, '--systrace', '--dry', '--any-fp']), dt = tool(['run', pf, '--trace', '--dry', '--any-fp']);
    ok(ds.code === 0 && /steps: report, wait \(the trace gate\), open, seek, wait, measure/.test(ds.out) && dt.code === 0 && /steps: report, open, seek, wait, wait \(the trace gate\), measure/.test(dt.out),
      'run --systrace: the 25 s wait before open, seek and the plan\'s own wait (the story reaches the measured stretch as untraced); --trace: right before the measure (' + ds.out.trim() + ' / ' + dt.out.trim() + ')');
    // (the L5 and M5 review: a plan cut before the open that leads into the measure keeps the wait in the measured job, before that open)
    const pc = write('lead-cut.json', { label: 'lead cut', steps: [{ cmd: 'open', story: 'flock' }, ...Array.from({ length: 20 }, () => ({ cmd: 'pic' })), { cmd: 'open', story: 'hello' }, { cmd: 'seek', t: 2 }, { cmd: 'measure', sec: 3 }, { cmd: 'pic' }] });
    const dc = tool(['run', pc, '--systrace', '--dry', '--any-fp']), dcj = dc.out.split(/\n(?=job )/);
    ok(dc.code === 0 && dcj.length === 2 && /^job 1 of 2: 21 steps, 20 pictures/.test(dcj[0]) && !/trace gate/.test(dcj[0]) && /^job 2 of 2: 5 steps, 1 pictures/.test(dcj[1]) && /steps: wait \(the trace gate\), open, seek, measure, pic/.test(dcj[1]),
      'run --systrace with a plan cut before the open leading into the measure: the 25 s wait in the measured job, before its open, none at the end of the job before (' + dc.out.trim().replace(/\n/g, ' / ') + ')');
    // (the page job ended before the gate: said with both counts and the relay's last progress, the first run's t0ea)
    const pe = spawn(process.execPath, [TOOL, 'send', 'measure', 'sec=5', '--hs', 'pagea001', '--need', 'page', '--systrace'], { env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS } });
    let eerr = '';
    pe.stderr.on('data', d => { eerr += d; }); pe.stdout.on('data', () => {});
    const edone = new Promise(r => pe.on('exit', r));
    let JE = null;
    for (let i = 0; i < 20 && !JE; i++) { const n = await fetch(BASE + '/api/bench/next?hs=pagea001&xr=&wait=1', { headers: H }); if (n.status === 200) JE = (await n.json()).job; }
    if (JE) await api(`/api/bench/jobs/${JE.id}/result`, { hs: 'pagea001', ok: false, why: 'the page gave up', steps: [] });
    await Promise.race([edone, sleep(20000)]);
    ok(JE && new RegExp(`--systrace: job ${JE.id} ended \\(failed\\) before the relay heard it reach step 1 \\(step=0, the wait put before step 2\\); the relay had no progress from it: no trace`).test(eerr),
      'a page job that ended before the gate: said with the step the system trace waited for (both counts) and the relay\'s last progress (' + eerr.trim().slice(0, 300) + ')');
  });
  // (SPEC 40: the helper's output at the relay: preflight's table, the preflight step sent from here, a system trace's raw text)
  await step('preflight: the relay\'s table (SPEC 40.2); send preflight --to adb --hs <name>|all, refused while a page job runs (40.3); systrace-raw and show\'s line (40.1)', async () => {
    // (the review: the usage text names the three commands, so the help alone finds them)
    const hu = tool([]);
    ok(hu.code === 1 && /^\s+preflight \[--json\]\s/m.test(hu.err) && /preflight \[fix=true\]: fleet preflight for that headset/.test(hu.err) && /^\s+systrace-raw <id> \[--step <i>\] --out <dir>/m.test(hu.err),
      'the usage text names preflight, send preflight [fix=true] and systrace-raw (' + hu.code + ')');
    const ask = async () => { for (const [hs, n] of [['pagea001', 'q3a'], ['pagec003', 'q2a'], ['pagee005', 'q2b']]) await fetch(BASE + `/api/bench/next?role=adb&hs=${hs}&kind=quest&name=${n}&wait=0`, { headers: H }); };
    const e = tool(['preflight']);
    ok(e.code === 3 && /No preflight table at the relay yet/.test(e.out), 'none kept yet: said, exit 3 (' + e.all.trim().slice(0, 200) + ')');
    const row = (name, o = {}) => ({ name, at: Date.now() - 120000, fix: false, how: 'fleet', dnd: { ok: true, say: 'off' }, vol: { ok: false, say: '1/15 (7 %, LOW)' }, timeout: { ok: true, say: '240 min' }, saver: { ok: true, say: 'off' },
      camera: { ok: true, say: 'CAMERA, HEADSET_CAMERA' }, prox: { ok: true, say: 'held' }, browser: { ok: true, say: '39.2.0.10.65' }, guardian: { ok: null, say: 'on' }, wifi: { ok: true, on: true, connected: true, rssi: -55, same: true },
      problems: ['vol'], fixed: [], refused: [], unknown: [], ...o });
    const pp = await api('/api/bench/preflight', { rows: [row('q3a'), row('q2a', { fix: true, fixed: ['dnd'], vol: { ok: true, say: '5/15 (33 %)' }, browser: { ok: false, say: '38.1.0.7.52' }, wifi: { ok: false, on: true, connected: true, rssi: -74, same: false }, problems: ['wifi', 'browser'] })] });
    ok(pp.status === 200, 'two rows posted (' + pp.status + ')');
    const p = tool(['preflight']);
    ok(p.code === 5 && /\| q3a \| 2 min ago \| fleet preflight \| off \| 1\/15 \(7 %, LOW\) \| 240 min \|/.test(p.out) && /\| q2a \| 2 min ago \| fleet preflight, with fixes \| off \(fixed\) \| 5\/15 \(33 %\) \|/.test(p.out) && /-74 dBm weak, ANOTHER network/.test(p.out) &&
      /\| Wi-Fi, Quest Browser \|/.test(p.out) && /Quest Browser differs between the headsets: q3a 39\.2\.0\.10\.65, q2a 38\.1\.0\.7\.52/.test(p.out) && /set by hand/.test(p.out),
      'preflight: a row a headset, when and how it was read, a fix beside its cell, the Wi-Fi as its signal, the problems, the browsers that differ; exit 5 (' + p.out.slice(0, 900) + ')');
    const pj = tool(['preflight', '--json']);
    let J = null; try { J = JSON.parse(pj.out); } catch {}
    ok(pj.code === 0 && J && J.rows.length === 2 && J.now > 0, 'preflight --json: the relay\'s rows');
    // send preflight: one job for that helper, its field; the refusals
    await ask();
    const s1 = tool(['send', 'preflight', '--to', 'adb', '--hs', 'q3a', '--no-wait']), r1 = s1.code === 0 ? (await api('/api/bench/jobs/' + s1.out.trim())).j : null;
    ok(r1 && r1.to === 'adb' && r1.hs === 'pagea001' && r1.steps.length === 1 && r1.steps[0].cmd === 'preflight' && r1.steps[0].fix === undefined && r1.steps[0].name === 'q3a' && r1.label === 'preflight q3a',
      'send preflight --to adb --hs q3a: one adb job to that helper, read only, with the name the relay lists for it (its row kept under it) (' + s1.all.trim().slice(0, 300) + ')');
    const s2 = tool(['send', 'preflight', 'fix=true', '--to', 'adb', '--hs', 'q3a', '--no-wait']), r2 = s2.code === 0 ? (await api('/api/bench/jobs/' + s2.out.trim())).j : null;
    ok(r2 && r2.steps[0].fix === true && r2.label === 'preflight q3a with fixes', 'fix=true: the step with fix, said in its label');
    for (const r of [r1, r2]) if (r) await api('/api/bench/jobs/' + r.id + '/delete', {});
    const u1 = tool(['send', 'preflight', 'fix=maybe', '--to', 'adb', '--hs', 'q3a', '--no-wait']), u2 = tool(['send', 'preflight', '--hs', 'q3a', '--no-wait']), u3 = tool(['send', 'preflight', 'ssid=x', '--to', 'adb', '--hs', 'q3a', '--no-wait']), u4 = tool(['send', 'report', '--hs', 'all', '--no-wait']);
    ok(u1.code === 1 && /fix=true or fix=false/.test(u1.err) && u2.code === 1 && /--to adb/.test(u2.err) && u3.code === 1 && /fix is its only key/.test(u3.err) && u4.code === 1 && /--hs all is for send preflight --to adb only/.test(u4.err),
      'refused: fix not true or false, without --to adb, another key, --hs all for another command (' + [u1, u2, u3, u4].map(x => x.code + ' ' + x.err.trim()).join(' / ') + ')');
    // (a page job running on q2a's headset: --hs all sends to the others and says so; --hs q2a alone: nothing sent, exit 1)
    const busy = (await api('/api/bench/jobs', { hs: 'pagec003', need: 'page', steps: [{ cmd: 'wait', sec: 5 }] })).j.id;
    await fetch(BASE + '/api/bench/next?hs=pagec003&xr=&wait=1', { headers: H });
    await api(`/api/bench/jobs/${busy}/progress`, { hs: 'pagec003', step: 0, of: 1, note: 'wait' });
    await ask();
    const a = tool(['send', 'preflight', '--to', 'adb', '--hs', 'all', '--no-wait']), ids = a.out.trim().split('\n').filter(Boolean), recs = [];
    for (const id of ids) recs.push((await api('/api/bench/jobs/' + id)).j);
    ok(a.code === 1 && ids.length >= 2 && recs.every(r => r && r.to === 'adb' && r.steps[0].cmd === 'preflight' && r.hs !== 'pagec003') && recs.some(r => r.hs === 'pagea001') && recs.some(r => r.hs === 'pagee005') &&
      new RegExp(`Not sent to q2a: its page runs job ${busy} \\(a measuring job: preflight waits until it has ended; send it again then\\)\\.`).test(a.err),
      '--hs all: one job each listening Quest\'s helper beside a page, not the phone\'s; the one whose page runs a job left out and said, exit 1 (' + a.all.trim().slice(0, 500) + ')');
    for (const id of ids) await api('/api/bench/jobs/' + id + '/delete', {});
    const b = tool(['send', 'preflight', 'fix=true', '--to', 'adb', '--hs', 'q2a', '--no-wait']);
    ok(b.code === 1 && /Nothing sent: every headset named runs a job\./.test(b.err) && !b.out.trim(), '--hs q2a while its page runs a job: nothing sent, exit 1 (' + b.err.trim() + ')');
    await api(`/api/bench/jobs/${busy}/result`, { hs: 'pagec003', ok: true, steps: [] });
    // (waiting: the helper's row back, shown as preflight shows it; exit 5 for a problem left)
    await ask();
    const sp = spawn(process.execPath, [TOOL, 'send', 'preflight', '--to', 'adb', '--hs', 'q3a', '--wait', '30'], { env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS } });
    let sout = '', serr = '';
    sp.stdout.on('data', d => { sout += d; }); sp.stderr.on('data', d => { serr += d; });
    const sdone = new Promise(r => sp.on('exit', r));
    let Pj = null;
    for (let i = 0; i < 20 && !Pj; i++) { const n = await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&name=q3a&wait=1', { headers: H }); if (n.status === 200) Pj = (await n.json()).job; }
    if (Pj) await api(`/api/bench/jobs/${Pj.id}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'preflight', ok: true, t0: 1, t1: 2, out: Object.assign(row('q3a', { at: Date.now(), how: 'job', job: Pj.id }), { sent: true }) }] });
    const scode = await Promise.race([sdone, sleep(20000).then(() => 'timeout')]);
    ok(Pj && Pj.steps[0].cmd === 'preflight' && scode === 5 && /\| q3a \| now \| from the cloud \| off \| 1\/15 \(7 %, LOW\) \|/.test(sout) && /set by hand/.test(sout) && /queued: preflight q3a/.test(serr),
      'send preflight waits for the helper\'s row and prints it as preflight does; exit 5 for the volume left (' + scode + ' ' + sout.slice(0, 400) + ' / ' + serr.slice(0, 200) + ')');
    const sh = Pj ? tool(['show', Pj.id]) : { out: '' };
    ok(/q3a: problems: volume; sent to the relay/.test(sh.out) && /## Preflight \(step 1\)/.test(sh.out), 'show of a preflight job: its line in the steps\' table and its table (' + sh.out.slice(0, 400) + ')');
    // systrace-raw: an adb job's raw trace at the relay, fetched and unpacked; show's line
    const sj = (await api('/api/bench/jobs', { to: 'adb', hs: 'pagea001', steps: [{ cmd: 'systrace', sec: 2 }] })).j.id;
    let took = false;
    for (let i = 0; i < 10 && !took; i++) { const n = await fetch(BASE + '/api/bench/next?role=adb&hs=pagea001&kind=quest&name=q3a&wait=1', { headers: H }); took = n.status === 200 && (await n.json()).job.id === sj; }
    const rawText = 'tracer: nop\n  RenderThread-1  [001] ...1 1.000: sched_switch: prev_comm=SecretApp\n'.repeat(50), namesText = 'app\tcom.secret.game\t1234\n';
    const up = async (part, text) => (await fetch(BASE + `/api/bench/jobs/${sj}/systrace/0/${part}`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/gzip' }, body: zlib.gzipSync(Buffer.from(text)) })).status;
    const u = [await up('raw', rawText), await up('names', namesText)];
    await api(`/api/bench/jobs/${sj}/result`, { hs: 'pagea001', ok: true, steps: [{ i: 0, cmd: 'systrace', ok: true, t0: 1, t1: 2, out: Object.assign({}, sysOut, { raw: { sent: true, bytes: 100, names: 40 } }) }] });
    ok(took && u.join() === '200,200', 'the helper\'s raw trace and names at the relay (' + took + ' ' + u.join() + ')');
    const OUTD = path.join(T, 'raw'), n0 = tool(['systrace-raw', sj]), n1 = tool(['systrace-raw', sj, '--step', '1', '--out', OUTD]), n2 = tool(['systrace-raw', sj, '--out', OUTD]);
    const f1 = path.join(OUTD, sj + '-0.systrace.txt'), f2 = path.join(OUTD, sj + '-0.systrace-names.txt');
    // (the review: an id of another shape is refused before anything is asked; the unpacking counted, past its limit nothing kept)
    const n3 = tool(['systrace-raw', '../../x', '--out', OUTD]), n4 = tool(['systrace-raw', sj + '/../y', '--out', OUTD]);
    const gb = path.join(T, 'bomb.txt'), gw = path.join(T, 'whole.txt'), gz2 = zlib.gzipSync(Buffer.alloc(5000, 97));
    const gx = await gunzipTo(gz2, gb, 4096), gy = await gunzipTo(gz2, gw, 5000), gc = await gunzipTo(gz2.subarray(0, gz2.length - 8), path.join(T, 'cut.txt'), 1 << 20);
    ok(n3.code === 1 && /a bench job's id/.test(n3.err) && n4.code === 1 && /a bench job's id/.test(n4.err) && !fs.existsSync(path.join(T, 'x-0.systrace.txt')) &&
      /unpacks to more than 4096 bytes \(the relay's own limit\): stopped, nothing kept/.test(gx) && !fs.existsSync(gb) && gy === '' && fs.readFileSync(gw, 'utf8') === 'a'.repeat(5000) && gc && !fs.existsSync(path.join(T, 'cut.txt')) &&
      SYSRAW_TEXT_MAX === 1 << 30 && SYSNAMES_TEXT_MAX === 64 << 20,
      'systrace-raw: an id of another shape refused before anything is asked; unpacking counted: past its limit (the relay\'s, 1 GB and 64 MB) or cut short, the file deleted (' + [n3.err.trim().slice(0, 80), gx, gc].join(' / ') + ')');
    ok(n0.code === 1 && /--out <folder>/.test(n0.err) && n1.code === 1 && /step 1 is no systrace step/.test(n1.err) &&
      n2.code === 0 && n2.out.trim().split('\n').length === 2 && fs.existsSync(f1) && fs.readFileSync(f1, 'utf8') === rawText && fs.readFileSync(f2, 'utf8') === namesText && /never commit or share them/.test(n2.err),
      'systrace-raw: --out required, a step that is no systrace refused; the raw text and the names unpacked into <id>-<i>.systrace.txt and -names.txt, said not to be shared (' + [n0, n1, n2].map(x => x.code + ' ' + x.all.trim().slice(0, 160)).join(' / ') + ')');
    const sw = tool(['show', sj]);
    ok(new RegExp(`Raw trace at the relay: 0\\.0 MB compressed, the names behind its labels beside it \\(0\\.0 MB\\), kept until \\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d UTC: node tools/bench/bench\\.mjs systrace-raw ${sj} --step 0 --out <folder>`).test(sw.out) && !/SecretApp|secret\.game/.test(sw.out),
      'show of the system trace: a line saying the raw trace is at the relay, until when and the command; never its names (' + (sw.out.match(/Raw trace[^\n]*/) || [''])[0] + ')');
    const old = { id: '20261209-120000-sy02', label: 'systrace, an older relay', state: 'done', to: 'adb', steps: [{ cmd: 'systrace' }], result: { ok: true, steps: [{ i: 0, cmd: 'systrace', ok: true, out: Object.assign({}, sysOut, { raw: { sent: false, why: 'the relay takes none yet (an older relay)' } }) }] } };
    const so = tool(['show', write('sy-old.json', old)]);
    ok(/Raw trace not at the relay: the relay takes none yet \(an older relay\)\./.test(so.out), 'a raw trace the relay did not take: show says why (' + (so.out.match(/Raw trace[^\n]*/) || [''])[0] + ')');
  });
  await step('ab --read: the table and the verdict in its order (missed, GPU, script)', async () => {
    const t0 = 1796100000000, order = 'ABBAABBA', segs = [], rows = [];
    for (let k = 0; k < 8; k++) {
      const arm = order[k].toLowerCase(), w0 = t0 + k * 12000, w1 = w0 + 10000;
      segs.push({ arm, k, w0, w1, n: 1200, mean: arm === 'a' ? 8.4 : 9.6, p50: 8.3, p95: arm === 'a' ? 9 : 12, max: arm === 'a' ? 15 : 30, miss: arm === 'a' ? 2 + k % 2 : 40 + k % 3, js: arm === 'a' ? 1.2 + k * 0.01 : 2.5 + k * 0.01, calls: arm === 'a' ? 60 : 160, tri: arm === 'a' ? 400000 : 900000, view: { applied: true, mode: 'fixed' } });
      for (let t = w0 - 500; t <= w1 + 500; t += 1000) rows.push([t, 120, 0, 4, 4, 0.4, arm === 'a' ? 0.5 + (k % 2) * 0.01 : 0.7 + (k % 2) * 0.01, 35]);
    }
    const rec = { id: '20261130-100000-abab', label: 'ab hello.many', state: 'done', steps: [{ cmd: 'open' }, { cmd: 'ab' }],
      result: { ok: true, steps: [{ i: 0, cmd: 'open', ok: true, out: { key: 'hello' } }, { i: 1, cmd: 'ab', ok: true, out: { name: 'hello.many', a: 0, b: 200, order, sec: 10, settle: 2, segs, arms: { a: { mean: 8.4, missPerSec: 0.25 }, b: { mean: 9.6, missPerSec: 4.1 } } } }] },
      adb: { vrapi: { cols: ['t', 'fps', 'stale', 'cpuLvl', 'gpuLvl', 'cpuPct', 'gpuPct', 'tempC'], rows } } };
    const r = tool(['ab', '--read', write('ab.json', rec)]);
    const iM = r.out.indexOf('- Missed frames'), iG = r.out.indexOf('- GPU busy'), iS = r.out.indexOf('- Script');
    ok(r.code === 0 && iM > 0 && iM < iG && iG < iS, 'the verdict: missed, then GPU, then script (' + [iM, iG, iS] + ')');
    ok(/B misses [\d.]+ more frames a second, more than either arm's spread/.test(r.out) && /B's GPU is 20 % more busy/.test(r.out) && /B takes [\d.]+ ms more script a frame/.test(r.out), 'B worse in each, beyond the spread (' + r.out.slice(iM, iM + 400) + ')');
    ok(/- Mean frame time: B is 1\.2 ms a frame slower/.test(r.out), 'mean ms in the verdict as either arm misses');
    ok(/\| A \(0\) \|/.test(r.out) && /\| B \(200\) \|/.test(r.out) && /\| B - A \|/.test(r.out) && (r.out.match(/\| (A|B) \| 1200 \|/g) || []).length === 8, 'a row for A, B, B - A, then a row a stretch');
    const same = JSON.parse(JSON.stringify(rec));
    for (const g of same.result.steps[1].out.segs) { g.miss = 0; g.js = 1.2 + (g.k % 2) * 0.1; g.mean = 8.33; }
    same.adb = null;
    const s = tool(['ab', '--read', write('ab2.json', same)]);
    ok(/- Missed frames: within the spread/.test(s.out) && /- GPU busy: not measured \(no VrApi rows/.test(s.out) && /- Script: within the spread/.test(s.out) && !/Mean frame time/.test(s.out), 'no difference: within the spread; no GPU rows said; mean ms left out with no misses');
    const part = JSON.parse(JSON.stringify(rec));
    part.adb.vrapi.rows = part.adb.vrapi.rows.filter(x => x[0] < t0 + 36000);   // (VrApi rows for the first three stretches only: A, B, B)
    const p1 = tool(['ab', '--read', write('ab4.json', part)]);
    ok(/- GPU busy: not enough stretches measured \(A 1, B 2; two an arm at least\): no verdict/.test(p1.out), 'GPU known for one A stretch only: no verdict, said (' + p1.out.slice(p1.out.indexOf('- GPU'), p1.out.indexOf('- GPU') + 160) + ')');
    const gr = { adb: { vrapi: { cols: ['t', 'gpuPct'], rows: [[1000, 0.5], [2000, 0.9], [3000, 0.6]] } } };
    ok(gpuOf(gr, 1000, 3000, true) === 90 && gpuOf(gr, 1000, 2000, true) === null && gpuOf(gr, 1000, 2000) === 70, 'gpuOf: three rows inside, the middle one; two, all edge rows: not measured; without drop, both');
    const uns = JSON.parse(JSON.stringify(rec));
    Object.assign(uns.result.steps[1].out.segs[0], { settled: false, mean: 50, js: 20 });   // (an A stretch before the builds were done)
    const u = tool(['ab', '--read', write('ab5.json', uns)]);
    ok(/- Mean frame time: B is 1\.2 ms a frame slower/.test(u.out) && /\| A \(0\) \|[^\n]*\| 8\.4 \| 9 \|/.test(u.out) && /1 stretch measured before the story's builds were done \(settled: NO\): left out of the arms and the verdict/.test(u.out), 'an unsettled stretch: shown, left out of the arms and the verdict (' + u.out.slice(0, 700) + ')');
    const sh = tool(['show', write('ab3.json', rec)]);
    ok(sh.code === 0 && /## A\/B: hello\.many/.test(sh.out), 'show of the job includes the A/B section');
    const two = JSON.parse(JSON.stringify(rec));
    two.steps.push({ cmd: 'ab' }); two.result.steps.push(Object.assign(JSON.parse(JSON.stringify(rec.result.steps[1])), { i: 2 }));
    const sh2 = tool(['show', write('ab6.json', two)]);
    ok(sh2.code === 0 && (sh2.out.match(/## A\/B: hello\.many/g) || []).length === 1, 'show of a job with two ab steps: the A/B section once (it reads the first)');
  });
  await step('budget --read --against --write; a chapter list NOT COMPARABLE for the run\'s row; budget --stale', async () => {
    const dev = { device: 'quest-3', views: 2, eyeW: 2064, eyeH: 2208, scale: 1, view: 'fixed', sec: 3, settle: 2 };
    const ch = (c, calls, tri) => ({ ch: c, n: 216, calls, callsMax: calls + 3, tri, triMax: tri + 2, pts: 0, lines: 51.5 });
    const rec = (id, out) => ({ id, state: 'done', with: { occl: 'off', auto: false, hz: 120, fps: false, fov: 'story' }, steps: [{ cmd: 'open' }, { cmd: 'budget' }], result: { ok: true, report: { release: 'networks-v250' }, steps: [{ i: 1, cmd: 'budget', ok: true, out }] } });
    const full = rec('20261201-101500-ab3x', { story: 'hello', fp: deployed.fp, ...dev, chapters: [ch(0, 61, 412.3), ch(1, 70, 500)], explore: ch(null, 54, 300), run: { upKB: 20480, progs: 14, tex: 31, geo: 120 } });
    const base = path.join(T, 'budgets', 'quest-3.json');
    const w = tool(['budget', '--read', write('b1.json', full), '--write', base]);
    const B = JSON.parse(fs.readFileSync(base, 'utf8'));
    ok(w.code === 0 && B.v === 1 && B.device === 'quest-3' && B.release === 'networks-v250' && B.jobs[0] === full.id && B.eyeW === 2064 && B.views === 2 && B.with.hz === 120 && B.stories.hello.chapters.length === 2 && B.stories.hello.run.upKB === 20480 && !('tex' in B.stories.hello.run), '--write: the baseline as SPEC 25.3 shows it');
    // (7 December 2026, SPEC 25.2) the uploads by kind and a row's up: printed by --read, never written into a baseline
    const upr = rec('20261201-102500-ab3u', Object.assign({}, full.result.steps[0].out, { chapters: [Object.assign(ch(0, 61, 412.3), { up: 9216 }), Object.assign(ch(1, 70, 500), { up: 1024 })], explore: Object.assign(ch(null, 54, 300), { up: 512 }),
      run: { upKB: 20480, progs: 14, tex: 31, geo: 120, kinds: 9, by: [{ fn: 'texImage2D', src: 'canvas', w: 1024, h: 1024, n: 3, objs: 1, KB: 12288, at: 'drawPanel (main.js:812:9)' }, { fn: 'bufferData', src: 'Float32Array', bytes: 1048576, n: 4, objs: 4, KB: 3600 }] } }));
    const ub = path.join(T, 'budgets', 'up.json');
    const ur = tool(['budget', '--read', write('b1u.json', upr), '--write', ub]), UB = JSON.parse(fs.readFileSync(ub, 'utf8'));
    ok(ur.code === 0 && /Uploads of hello by kind \(the top 2 of 9 by bytes, of 20480 KB/.test(ur.out) && /\| texImage2D \| canvas \| 1024 x 1024 \| 3 \| 1 \| 12288 \| drawPanel \(main\.js:812:9\) \|/.test(ur.out) && /\| bufferData \| Float32Array \| 1 MB \| 4 \| 4 \| 3600 \| - \|/.test(ur.out) && /Uploads of hello by chapter, KB from its seek to the end of its measure: 1: 9216, 2: 1024, explore: 512\./.test(ur.out),
      '--read prints the uploads by kind under the table and the chapters\' up (' + ur.out.slice(-700) + ')');
    const US = UB.stories.hello;
    ok(US && US.run && US.run.upKB === 20480 && !('by' in US.run) && !('kinds' in US.run) && US.chapters.every(c => !('up' in c)) && !('up' in US.explore), '--write leaves by, kinds and up out of the baseline (' + JSON.stringify(US && { run: US.run, ch: US.chapters[0], ex: US.explore }) + ')');
    const shu = tool(['show', write('b1v.json', upr)]);
    ok(shu.code === 0 && /top: texImage2D canvas 1024 x 1024 3 calls 12288 KB/.test(shu.out), 'show\'s one-line summary names the top row (' + shu.out.slice(0, 400) + ')');
    const same = tool(['budget', '--read', write('b2.json', full), '--against', base]);
    ok(same.code === 0 && !/OVER \(/.test(same.out) && /\| hello \| chapter 1 \| 61 \| 61 \| 0 \|/.test(same.out) && !/warming/.test(same.out), 'the same counts: nothing OVER, exit 0');
    // (v313) the Stories cards' warming held: a note against a baseline that counted it, warm false in a baseline written from it
    const held = rec('20261201-111500-ab3w', Object.assign({}, full.result.steps[0].out, { warm: { held: true, was: 'on', done: 3, of: 17 } }));
    const hn = tool(['budget', '--read', write('b2w.json', held), '--against', base]);
    ok(hn.code === 0 && /- hello: the Stories cards' warming \(v271\) counted in the baseline \(written before v313\), not here/.test(hn.out), 'a run with the warming held against a baseline that counted it: said (' + hn.out.slice(-500) + ')');
    const hb = path.join(T, 'budgets', 'held.json');
    const hw = tool(['budget', '--read', write('b2x.json', held), '--write', hb]), HB = JSON.parse(fs.readFileSync(hb, 'utf8'));
    const hs = tool(['budget', '--read', write('b2y.json', held), '--against', hb]), hf = tool(['budget', '--read', write('b2z.json', full), '--against', hb]);
    ok(hw.code === 0 && HB.stories.hello.warm === false && !('warm' in B.stories.hello) && !/warming/.test(hs.out) && /- hello: the Stories cards' warming \(v271\) counted here, not in the baseline/.test(hf.out), '--write of a held run: warm false in the baseline; held against it says nothing, a run that counted the warming is said');
    const more = rec('20261202-101500-ab3y', { story: 'hello', fp: deployed.fp, ...dev, chapters: [ch(0, 70, 412.3), ch(1, 72, 600)], explore: ch(null, 54, 300), run: { upKB: 30000, progs: 17, tex: 31, geo: 120 } });
    const o = tool(['budget', '--read', write('b3.json', more), '--against', base]);
    ok(o.code === 1 && /\| hello \| chapter 1 \|[^\n]*OVER \(calls\)/.test(o.out) && /\| hello \| chapter 2 \|[^\n]*OVER \(triangles\)/.test(o.out) && /\| hello \| run \|[^\n]*OVER \(uploads, programs\)/.test(o.out), 'calls +9 (15 %), triangles +20 %, uploads and programs up: OVER, exit 1 (' + o.out.slice(0, 900) + ')');
    const few = rec('20261202-111500-ab3z', { story: 'hello', fp: deployed.fp, ...dev, chapters: [ch(1, 70, 500)], explore: null });
    const c = tool(['budget', '--read', write('b4.json', few), '--against', base]);
    ok(c.code === 0 && /\| hello \| run \|[^\n]*NOT COMPARABLE \(a chapter list: no run\)/.test(c.out) && /\| hello \| chapter 2 \|[^\n]*\| ok \|/.test(c.out), 'a run with a chapter list: its chapters compared, the run\'s row NOT COMPARABLE');
    const eye = rec('20261202-121500-ab4a', { story: 'hello', fp: deployed.fp, ...dev, eyeW: 1832, chapters: [ch(0, 99, 900)], run: { upKB: 1, progs: 1 } });
    const e = tool(['budget', '--read', write('b5.json', eye), '--against', base]);
    ok(e.code === 0 && /NOT COMPARABLE: eyeW 1832 here, 2064 in the baseline/.test(e.out) && !/OVER \(/.test(e.out), 'another eye size: NOT COMPARABLE, never OVER');
    const st = tool(['budget', '--stale', '--against', base]);
    ok(st.code === 0 && !/\| hello \|/.test(st.out) && /\| airports \|[^\n]*not in the baseline/.test(st.out), '--stale: hello as measured, the others not in the baseline');
    B.stories.hello.fp = '0000000000000000'; fs.writeFileSync(base, JSON.stringify(B));
    const st2 = tool(['budget', '--stale', '--against', base]);
    ok(/\| hello \| [0-9a-f]{8} \| 00000000 \| changed since its counts were measured on the headset \|/.test(st2.out), '--stale: hello changed since');
    // (a count not measured is never a change; other settings NOT COMPARABLE; a --write merges into a baseline of the same kind)
    const nul = rec('20261202-131500-ab4b', { story: 'hello', fp: deployed.fp, ...dev, chapters: [ch(0, null, null)], run: { upKB: null, progs: 14, tex: 31, geo: 120 } });
    const nm = tool(['budget', '--read', write('b6.json', nul), '--against', base]);
    ok(nm.code === 0 && /\| hello \| chapter 1 \| - \| 61 \| - \| - \| 412\.3 \| - \|[^\n]*NOT MEASURED/.test(nm.out) && /\| hello \| run \|[^\n]*\| - \|[^\n]*NOT MEASURED/.test(nm.out) && !/-61|-20480/.test(nm.out), 'no count now: the change -, NOT MEASURED, never a drop (' + nm.out.slice(0, 700) + ')');
    const asis = Object.assign(rec('20261202-141500-ab4c', { story: 'hello', fp: deployed.fp, ...dev, chapters: [ch(0, 99, 900)], run: { upKB: 1, progs: 1 } }), { with: {} });
    const wa = tool(['budget', '--read', write('b7.json', asis), '--against', base]);
    ok(wa.code === 0 && /NOT COMPARABLE: with occl=own,auto=own,hz=own,fps=own,fov=own here, occl=off,auto=false,hz=120,fps=false,fov=story in the baseline/.test(wa.out) && !/OVER \(/.test(wa.out), 'other settings (--with asis): NOT COMPARABLE, never OVER (' + wa.out.slice(0, 600) + ')');
    const air = rec('20261203-101500-ab4d', { story: 'airports', fp: 'abcdef0123456789', ...dev, chapters: [ch(0, 10, 20)], run: { upKB: 5, progs: 2 } });
    const mw = tool(['budget', '--read', write('b8.json', air), '--write', base]), M = JSON.parse(fs.readFileSync(base, 'utf8'));
    ok(mw.code === 0 && M.stories.hello && M.stories.hello.release === 'networks-v250' && M.stories.airports && M.stories.airports.chapters[0].calls === 10 && M.jobs.includes(full.id) && M.jobs.includes(air.id), '--write of one story: merged, the others kept with their release (' + Object.keys(M.stories) + ')');
    const rw = tool(['budget', '--read', write('b9.json', eye), '--write', base]);
    ok(rw.code === 1 && /holds a baseline of another kind \(eyeW 1832 here, 2064 in the baseline\)/.test(rw.err) && Object.keys(JSON.parse(fs.readFileSync(base, 'utf8')).stories).length === 2, '--write of another eye size over it: refused, the file kept');
  });
  await step('replay --read: same state (exit 0), or the keys that differ (exit 1)', async () => {
    const rec = same => ({ id: '20261201-120000-rp01', state: 'done', pics: [{ n: 1, bytes: 9000 }], steps: [{ cmd: 'replay' }], result: { ok: true, steps: [{ i: 0, cmd: 'replay', ok: true, out: { note: '20261201-115900-nt01', story: 'cdk5', fp: '1a2b3c4d5e6f7a8b', fpSame: same, mode: 'explore', chapter: 3, t: 212.4, err: { mm: 0.42, deg: 0.13 }, same, diff: same ? [] : ['sel', 'tab'], seg: { n: 300, mean: 8.3, p95: 9.1, max: 14, miss: 0, calls: 61, tri: 412000, js: 1.2 }, pic: { n: 1 } } }] } });
    const a = tool(['replay', '--read', write('r1.json', rec(true))]);
    ok(a.code === 0 && /same as recorded/.test(a.out) && /State: same state/.test(a.out) && /0\.42 mm and 0\.13 degrees/.test(a.out) && /\| 300 \| 8\.3 \|/.test(a.out) && /bench\.mjs pic 20261201-120000-rp01/.test(a.out), 'same: the story, the fingerprint, the gap, the measure row, the picture (' + a.out.slice(0, 300) + ')');
    const b = tool(['replay', '--read', write('r2.json', rec(false))]);
    ok(b.code === 1 && /DIFFERS in sel, tab/.test(b.out) && /NOT the one recorded/.test(b.out), 'differing: the keys named, exit 1');
    ok(tool(['replay', '../x']).code === 1, 'replay of something not a note\'s id: a usage error');
  });
  await step('checks: the release\'s lines and the notes for a failed one, control characters stripped', async () => {
    const W = JSON.parse(fs.readFileSync(path.join(REPO, 'whatsnew.json'), 'utf8')), id = lineId(W.test[0], 0);
    ok(id === '0-' + fingerprint(W.test[0]).slice(0, 6), 'a line\'s id: its index and six hex digits of its fingerprint');
    const n = await api('/api/notes', { v: 1, at: Date.now(), dur: 3, kind: 'headset', audio: null, shots: [], pins: [], context: { device: 'Quest\u001b[31m 3', release: W.version }, check: { version: W.version, id } });
    ok(n.status === 201, 'a note for a failed line posted');
    await api('/api/notes/' + n.j.id, { transcript: { text: 'the menu\u0007 did not open\u001b[0m', lang: 'en', segments: [] } });
    const r = tool(['checks']);
    ok(r.code === 0 && r.out.includes('The test list of ' + W.version) && r.out.includes('(' + id + ')') && r.out.includes('FAILED: note ' + n.j.id) && /Quest\[31m 3/.test(r.out) && /"the menu did not open\[0m"/.test(r.out), 'checks: the line with its id, the note under it (' + r.out.slice(0, 400) + ')');
    ok(!/[\u0000-\u0008\u000b-\u001f\u007f]/.test(r.out), 'no control character printed');
    const j = tool(['checks', '--json']);
    ok(j.code === 0 && JSON.parse(j.out).lines[0].notes[0].id === n.j.id, '--json: the same');
    ok(tool(['checks', '--version', 'v1']).code === 1, '--version not networks-vN: a usage error');
  });
  await step('a lost job said as lost; the long run in status (SPEC 34)', async () => {
    const lj = { id: '20261206-200000-lst1', label: 'lost one', state: 'failed', lost: true, why: 'lost: the headset dropped it (a reload or a relay restart), no step failed', at: 1, taken: 2, ended: 3, hs: 'pagel001', progress: { step: 2, of: 5, note: 'measure', at: 2 }, steps: [{ cmd: 'report' }, { cmd: 'open', story: 'hello' }, { cmd: 'measure', sec: 5 }, { cmd: 'pic' }, { cmd: 'report' }] };
    const a = tool(['show', write('lost.json', lj)]);
    ok(a.code === 0 && /- State: \*\*lost\*\* \(lost: the headset dropped it/.test(a.out) && /- Lost at step 3 of 5 \(measure\): the page dropped it, no step failed/.test(a.out), 'show of a lost job: lost, at the step it had reached (' + a.out.split('\n').slice(2, 4).join(' / ') + ')');
    await api('/api/bench/hello', { hs: 'pagel002', report: { model: 'Quest 3', phase: 'idle', long: { plan: 'dev', n: '297', k: 2, of: 7, done: false, why: '', left: 610 } } });
    await api('/api/bench/hello', { hs: 'pagel003', report: { model: 'Quest 3', phase: 'idle', long: { plan: 'dev', n: '297', k: 7, of: 7, done: true, why: '' } } });
    const st = tool(['status']);
    ok(/The long run \(posted by itself only when the headset is quiet, SPEC 34\): /.test(st.out) && /pagel002: dev after shell 297, 2 of 7 parts posted, waits 11 more min of quiet/.test(st.out) && /pagel003: dev after shell 297, all 7 parts posted/.test(st.out), 'status: each headset\'s long run (' + (st.out.split('\n').find(l => /The long run/.test(l)) || st.all.slice(-300)) + ')');
  });
  await step('show of a trace, a phone\'s rows and a recording', async () => {
    const sr = { id: '20261209-120000-sy01', label: 'systrace of x', state: 'done', to: 'adb', steps: [{ cmd: 'systrace' }], result: { ok: true, steps: [{ i: 0, cmd: 'systrace', ok: true, out: sysOut }] } };
    const sy = tool(['show', write('sy.json', sr)]);
    ok(sy.code === 0 && /8 CPUs, 2 s, 2589 events \(12 LOST\); renderer frames: 166, median 11\.1 ms/.test(sy.out) && /### Processes/.test(sy.out) && /\| renderer \| 682\.9 \| 15 \|/.test(sy.out) && /### Threads/.test(sy.out) &&
      /\| 1113\.1 \| 50 \| 15 \| 30 \|/.test(sy.out) && /Windows around the 50 ms frame/.test(sy.out) && !/secret/i.test(sy.out),
      'show of a system trace: its line, the processes, threads, the frame over 20 ms and the windows around it (' + sy.out.slice(0, 300) + ')');
    const tr = { id: '20261201-130000-tr01', label: 'trace of x', state: 'done', to: 'adb', steps: [{ cmd: 'trace' }], result: { ok: true, steps: [{ i: 0, cmd: 'trace', ok: true, out: { sec: 10, t0: 1, t1: 2, events: 182345, lost: 0, cats: ['devtools.timeline', 'v8'],
      threads: [{ proc: 'Renderer', name: 'CrRendererMain', busyMs: 4123.4, pct: 41.2, top: [['FireAnimationFrame', 3900.1, 720], ['MajorGC', 110.3, 2], ['other', 12, 40]] }],
      frame: { raf: 720, rafMs: 5.41, rafP95: 8.1, gcMs: 150.2, gpuMainMs: 2100.4, gpuPct: 21, vizMs: 300.2 }, notes: 'Quest Browser: no GPU process thread named' } }] } };
    const a = tool(['show', write('t.json', tr)]);
    ok(a.code === 0 && /main thread 41\.2 % busy \(an older helper's table: no script share\), rAF 5\.4 ms a frame \(p95 8\.1\), GC 150\.2 ms, GPU process 21 % busy/.test(a.out) && /An older helper's table: a name's ms include/.test(a.out) && /\| Renderer \| CrRendererMain \| 4123\.4 \|/.test(a.out) && /FireAnimationFrame 3900\.1 \(720\)/.test(a.out), 'an older helper\'s trace: its line and its table, said to be inclusive (' + a.out.slice(0, 300) + ')');
    const xr = JSON.parse(JSON.stringify(tr));
    xr.result.steps[0].out.frame = { kind: 'xr', anim: 0, xr: 3609, raf: 3609, rafMs: 4.2, rafP95: 6.3, gcMs: 80, gpuMainMs: 900, gpuPct: 3, vizMs: 100 };
    const x = tool(['show', write('tx.json', xr)]);
    ok(x.code === 0 && /% busy \(an older helper's table: no script share\), 3609 XR frames, GC 80 ms/.test(x.out) && !/4\.2 ms a frame/.test(x.out) && /Frames: 3609 XR frames \(XRFrameProvider::ProcessScheduledFrame, the immersive session's; 0 animation frames\)/.test(x.out), 'an older helper\'s trace in an immersive session: its XR frames counted, the hand-off\'s own time not called a frame\'s cost (' + x.out.slice(0, 300) + ')');
    // (a helper with self times and script by itself, SPEC 27.2: the Quest's second trace, reduced afresh)
    const nw = JSON.parse(JSON.stringify(tr)), no = nw.result.steps[0].out;
    no.self = true;
    no.threads = [{ proc: 'Renderer', name: 'CrRendererMain', busyMs: 5872.1, pct: 58.7, scriptMs: 3139.4, top: [['v8.callFunction', 2990.2, 2937], ['other', 1500.3, 38752], ['MinorGC', 15.8, 6]] }];
    no.frame = { kind: 'xr', anim: 0, xr: 1204, raf: 1204, rafMs: 0.09, rafP95: 0.1, mainMs: 5872.1, mainPct: 58.7, scriptMs: 3139.4, scriptPct: 31.4, scriptFrameMs: 2.61, scriptFrameP95: 3.12, busyFrameMs: 4.88, busyFrameP95: 6.2, intervals: 1203, gcMs: 15.8, gpuMainMs: 1390, gpuPct: 13.9, vizMs: 200 };
    const y = tool(['show', write('ty.json', nw)]);
    ok(y.code === 0 && /main thread 58\.7 % busy, script 31\.4 % \(2\.6 ms a frame interval, p95 3\.1, over 1203 XR frame intervals\), GC 15\.8 ms, GPU process 13\.9 % busy/.test(y.out) && /\| script ms \| largest by self time \(ms, count\) \|/.test(y.out) &&
      /\| Renderer \| CrRendererMain \| 5872\.1 \| 58\.7 \| 3139\.4 \| v8\.callFunction 2990\.2 \(2937\)/.test(y.out) && /A frame: script 2\.6 ms \(p95 3\.1\), the main thread busy 4\.9 ms \(p95 6\.2\)/.test(y.out) && /by self time \(what ran nested/.test(y.out) && !/0\.1 ms a frame/.test(y.out),
      'a trace with self times: the main thread\'s busy share and script each named, script a frame interval (mean and p95 over the same intervals), the hand-off\'s own time not shown (' + y.out.slice(0, 400) + ')');
    // (discovery, SPEC 27.2: the unlisted names after the listed ones, marked, and what was not sendable; a table before it
    // prints as before)
    ok(!/UNLISTED|Unlisted names|not sendable/.test(y.out), 'a table from before discovery: no unlisted part');
    const dv = JSON.parse(JSON.stringify(nw)), dt = dv.result.steps[0].out.threads;
    dt[0].unl = [['XRSession::SomethingNew', 812.4, 1200], ['Receive mojo message', 300.2, 2400]];
    dt[0].unlRest = [7, 40.5];
    dt[0].unsafe = [3, 12.5, 2];
    dt.push({ proc: 'GPU Process', name: 'CrGpuMain', busyMs: 1390, pct: 13.9, scriptMs: 0, top: [['CommandBufferService:PutChanged', 1022.9, 2400], ['other', 197.6, 15603]], unl: [['GLES2DecoderImpl::NewThing', 150.1, 9000], ['Receive mojo message', 20, 100]] });
    const z = tool(['show', write('tz.json', dv)]);
    ok(z.code === 0 && /\| CrRendererMain \|[^\n]*v8\.callFunction 2990\.2 \(2937\)[^\n]*MinorGC 15\.8 \(6\); UNLISTED: XRSession::SomethingNew 812\.4 \(1200\), Receive mojo message 300\.2 \(2400\), 7 more 40\.5 ms; other \(not sendable\): 3 names, 12\.5 ms \(2 by their category\) \|/.test(z.out) &&
      /\| CrGpuMain \|[^\n]*other 197\.6 \(15603\); UNLISTED: GLES2DecoderImpl::NewThing 150\.1 \(9000\), Receive mojo message 20 \(100\) \|/.test(z.out) &&
      /Unlisted names \(in other above; add them to TRACE_NAMES in tools\/bench\/adb\/adb\.mjs\): XRSession::SomethingNew, Receive mojo message, GLES2DecoderImpl::NewThing\./.test(z.out) && /UNLISTED: the largest names in other that the helper could send/.test(z.out),
      'a table with discovery: each row\'s unlisted names after its listed ones, marked, the rest and the names not sendable counted, and every unlisted name once to add to the list (' + z.out.slice(0, 900) + ')');
    ok(!/cpu ms|Inside /.test(z.out), 'a table before CPU time and in: no cpu column, no Inside line');
    // (CPU time and what ran inside OnFrame, SPEC 27.2, 1 December 2026: the Quest's v251 trace with the figures the helper
    // now adds; rows of [name, ms, count, cpu], a row without CPU figures printed as before)
    const cv = JSON.parse(JSON.stringify(dv)), ct = cv.result.steps[0].out.threads;
    ct[0].cpuMs = 2650.2; ct[0].top = [['FunctionCall', 2431, 2950, 2390.4], ['OnFrame', 1832, 1197, 310], ['CommandBufferProxyImpl::WaitForGetOffset', 355, 2400, 12.1]];
    ct[0].in = { name: 'OnFrame', own: [1832, 1197, 310], top: [['ScopedBlockingCallWithBaseSyncPrimitives', 900.5, 1197, 20.2], ['device.mojom.XRFrameDataProvider', 40, 1197]], rest: [3, 2.5], unsafe: [0.4, 6] };
    const cz = tool(['show', write('tc.json', cv)]);
    ok(cz.code === 0 && /\| process \| thread \| busy ms \| cpu ms \| busy % \| script ms \| largest by self time \(ms, count; cpu ms\) \|/.test(cz.out) &&
      /\| CrRendererMain \| 5872\.1 \| 2650\.2 \| 58\.7 \|[^\n]*FunctionCall 2431 \(2950; cpu 2390\.4\), OnFrame 1832 \(1197; cpu 310\)/.test(cz.out) && /\| CrGpuMain \| 1390 \| - \|[^\n]*CommandBufferService:PutChanged 1022\.9 \(2400\)/.test(cz.out) &&
      /Inside OnFrame \(CrRendererMain; its own time 1832 ms over 1197, cpu 310\): ScopedBlockingCallWithBaseSyncPrimitives 900\.5 \(1197; cpu 20\.2\), device\.mojom\.XRFrameDataProvider 40 \(1197\), 3 more 2\.5 ms, names not sendable 0\.4 ms \(6 events\)\./.test(cz.out) &&
      /a name whose CPU time is far below its time was mostly waiting/.test(cz.out),
      'CPU time beside the time where sent, a dash where not, and what ran inside OnFrame on a line of its own (' + cz.out.slice(0, 1400) + ')');
    ok(!/Blocked/.test(cz.out), 'a table before blocked: no Blocked table');
    // (blocked, SPEC 27.2: which calls held the main thread's waits, and when in the frame; the Quest's figures of 1 December
    // 2026 as a record would carry them)
    const bv = JSON.parse(JSON.stringify(cv)), bo = bv.result.steps[0].out;
    bo.threads[0].blocked = { ms: 2216.5, n: 4806, top: [['OnFrame > device.mojom.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives', 1650.3, 2396, 0.69, 7.4, 30.2, [0.42, 2396, 0, 0, 0]],
      ['script > GLES2::GetError > CommandBufferProxyImpl::WaitForGetOffset > ScopedBlockingCallWithBaseSyncPrimitives', 410.1, 1198, 0.34, 3.1, 20, [4.9, 0, 1100, 98, 0]]], rest: [3, 156.1, 1212] };
    bo.frame.anchor = 'OnFrame'; bo.frame.anchorN = 1198;
    const bz = tool(['show', write('tb.json', bv)]);
    ok(bz.code === 0 && /Blocked \(CrRendererMain\): 2216\.5 ms over 4806 waits; 3 more chains 156\.1 ms \(1212 waits\)\./.test(bz.out) && /\| chain \| ms \| a frame \| count \| mean \| longest \| cpu \| when \|/.test(bz.out) &&
      /\| OnFrame > device\.mojom\.XRFrameDataProvider > ScopedBlockingCallWithBaseSyncPrimitives \| 1650\.3 \| 2 \| 2396 \| 0\.69 \| 7\.4 \| 30\.2 \| \+0\.4 ms; before 100 %, during 0 %, after 0 % \|/.test(bz.out) &&
      /\| script > GLES2::GetError [^\n]*\| 410\.1 \| 1 \| 1198 \|[^\n]*\+4\.9 ms; before 0 %, during 92 %, after 8 % \|/.test(bz.out) && /\(Blocked: the wall time a thread waited/.test(bz.out) && bz.out.indexOf('Blocked (') > bz.out.indexOf('| CrRendererMain |'),
      'blocked: a short table under the trace table, each chain with its ms, waits a frame, count, mean, longest, cpu and when in the frame, and one legend sentence (' + bz.out.slice(bz.out.indexOf('Blocked'), bz.out.indexOf('Blocked') + 900) + ')');
    const ph = { id: '20261201-131000-ph01', label: 'measure', state: 'done', steps: [{ cmd: 'measure' }], result: { ok: true, steps: [] }, adb: { vrapi: null, phone: { from: 1796100000000, to: 1796100060000, n: 12, cols: ['t', 'level', 'tempC', 'thermal'], rows: [], all: { tempC0: 31.5, tempC1: 36.2, thermalMax: 2, level0: 80, level1: 78 } }, notes: 'phone: 12 rows' } };
    const b = tool(['show', write('p.json', ph)]);
    ok(b.code === 0 && /The phone's own statistics/.test(b.out) && /\| start \| 31\.5 \|/.test(b.out) && /\| end \| 36\.2 \| at most 2 \| 78 \|/.test(b.out) && !/VrApi/.test(b.out), 'a phone\'s rows: start and end, its thermal status');
    const rc = { id: '20261201-132000-rc01', label: 'record', state: 'done', to: 'adb', steps: [{ cmd: 'record' }], devshots: [{ n: 1, bytes: 9000, type: 'image/jpeg' }], result: { ok: true, steps: [{ i: 0, cmd: 'record', ok: true, out: { tried: [{ how: 'metacam', ok: false, ms: 300, bytes: 0, err: 'Error: no service\u001b[0m' }, { how: 'screenrecord', ok: true, ms: 9100, bytes: 812000 }], used: 'screenrecord', bytes: 812000, file: '20261201-132000-rc01.mp4', w: 1280, h: 720, sec: 8, still: 1, luma: 34, notes: '' } }] } };
    const c = tool(['show', write('rc.json', rc)]);
    ok(c.code === 0 && /tried metacam failed \(Error: no service\[0m\); screenrecord ok 793 KB; used screenrecord, 1280 x 720, 8 s; still: devshot 1 \(luma 34\)/.test(c.out) && /## Screen recording/.test(c.out) && /devshot 20261201-132000-rc01 1/.test(c.out) && !/\u001b/.test(c.out), 'a recording: its tries, the still named, control characters stripped (' + c.out.slice(0, 400) + ')');
  });
  // ---- SPEC 32.5: a plan cut after a reload in the middle, the part after it held until the headset has reloaded
  await step('run rooms: cut after the reload into two jobs, the second held until the first is done and its headset, reloaded, asks again', async () => {
    // (v296: the parts' sizes read from the shipped plan, not written here: v295's calibrate steps left 28 and 32 behind)
    const RP = JSON.parse(fs.readFileSync(path.join(REPO, 'bench', 'plans', 'rooms.json'), 'utf8')).steps, RC = RP.findIndex(x => x.cmd === 'reload') + 1;
    const n1 = RC, n2 = RP.length - RC, pics = L => L.filter(x => x.cmd === 'pic').length, p1 = pics(RP.slice(0, RC)), p2 = pics(RP.slice(RC));
    const d = tool(['run', 'rooms', '--dry']);
    ok(d.code === 0 && new RegExp(`^job 1 of 2: ${n1} steps, ${p1} pictures, view asis`, 'm').test(d.out) && new RegExp(`^job 2 of 2: ${n2} steps, ${p2} pictures, view asis`, 'm').test(d.out) && /room keep, reload$/m.test(d.out) && /held: sent once job 1 is done/.test(d.out), '--dry shows the cut and the hold (' + d.out.slice(0, 300) + ')');
    ok(tool(['run', 'rooms', '--no-wait']).code === 1, '--no-wait refused for a plan cut at a reload');
    for (const m of ['https://main.lab.lbi-netmed.com', 'https://Stories.LBI-netmed.com/']) {
      const r = tool(['run', 'rooms', '--dry'], { NOTES_RELAY: m });
      ok(r.code === 1 && /Never through/.test(r.err), 'a room plan refused through ' + m);
    }
    const P = n => Array.from({ length: n }, () => ({ cmd: 'pic' }));
    const a = cutPlan([{ cmd: 'report' }, { cmd: 'reload' }, { cmd: 'open', story: 'hello' }, ...P(25), { cmd: 'open', story: 'flock' }, ...P(5)]);
    ok(a.length === 3 && !a[0].after && a[1].after && !a[2].after && a[0].steps.length === 2 && a[1].steps.length === 26, 'a plan without room steps: cut after the reload (held) and by its pictures after it (not held) (' + JSON.stringify(a.map(x => [x.steps.length, x.after])) + ')');
    const b = cutPlan([{ cmd: 'room', do: 'state' }, ...P(21)]);
    ok(b.error && /cut only after a reload/.test(b.error), 'a room plan with more than 20 pictures in a part: an error, never cut elsewhere');
    const c = cutPlan([{ cmd: 'report' }, { cmd: 'reload' }]);
    ok(c.length === 1 && !c[0].after, 'a reload as the last step cuts nothing');
    // (live: a page pretended by hand takes job 1; job 2 is posted only after job 1's result and a hello from the reloaded page)
    const queued = async () => (await api('/api/bench/jobs?state=queued&limit=100')).j.jobs.filter(r => /^rooms: /.test(r.label));
    const hi = report => api('/api/bench/hello', { hs: 'pagea001', report: { model: 'Quest 3', ...report } });
    const runOnce = async (good) => {
      await hi({ phase: 'idle', xr: 'ar', boot: Date.now() - 60000 });
      const p = spawn(process.execPath, [TOOL, 'run', 'rooms', '--hs', 'pagea001', '--hold', '30'], { env: { ...process.env, NOTES_RELAY: BASE, NOTES_TOKEN: PASS } });
      let out = '', err = '';
      p.stdout.on('data', x => { out += x; }); p.stderr.on('data', x => { err += x; });
      const done = new Promise(r => p.on('exit', r));
      let J1 = null;
      for (let i = 0; i < 20 && !J1; i++) { const n = await fetch(BASE + '/api/bench/next?hs=pagea001&xr=ar&wait=1', { headers: H }); if (n.status === 200) J1 = (await n.json()).job; }
      ok(J1 && J1.steps.length === n1 && J1.view === 'asis' && J1.need === 'ar' && J1.ttl === 1800 && J1.steps[n1 - 1].cmd === 'reload', 'job 1 taken: ' + n1 + ' steps ending with the reload, asis, ar, ttl 1800');
      ok((await queued()).length === 0, 'while job 1 runs, job 2 is not queued');
      const t1 = Date.now();
      if (J1) await api(`/api/bench/jobs/${J1.id}/result`, { hs: 'pagea001', ok: good, why: good ? '' : 'room wait: timed out', t0: t1 - 5000, t1, steps: [{ i: 0, cmd: 'report', ok: true, out: {} }] });
      return { p, done, J1, t1, out: () => out, err: () => err };
    };
    const R = await runOnce(true);
    await hi({ phase: 'idle', xr: 'ar', boot: R.t1 - 30000 });
    await sleep(4500);
    ok((await queued()).length === 0, 'the result in, the page not reloaded (its boot before the result): job 2 still not queued');
    await hi({ phase: 'held', why: 'rejoining the bench room', xr: '', boot: R.t1 + 300 });
    await sleep(4500);
    ok((await queued()).length === 0, 'reloaded but held, with no session: still not queued');
    const at = Date.now();
    await hi({ phase: 'idle', xr: 'ar', boot: R.t1 + 300 });
    let q = [];
    for (let i = 0; i < 20 && !q.length; i++) { await sleep(500); q = await queued(); }
    ok(q.length === 1 && q[0].hs === 'pagea001' && q[0].steps === n2 && q[0].at >= at - 50, 'reloaded, idle in AR: job 2 queued then (its ttl from then), for the same headset (' + JSON.stringify(q.map(r => [r.hs, r.steps, r.at - at])) + ')');
    let J2 = null;
    for (let i = 0; i < 20 && !J2 && q.length; i++) { const n = await fetch(BASE + '/api/bench/next?hs=pagea001&xr=ar&wait=1', { headers: H }); if (n.status === 200) J2 = (await n.json()).job; }
    ok(J2 && J2.steps[0].cmd === 'room' && J2.steps[0].until === 'idle' && J2.ttl === 1800, 'job 2 taken: it begins with the wait for the shell to be idle');
    if (J2) await api(`/api/bench/jobs/${J2.id}/result`, { hs: 'pagea001', ok: true, t0: Date.now() - 1000, t1: Date.now(), steps: [{ i: 0, cmd: 'room', ok: true, out: { do: 'wait', until: 'idle', ms: 120, state: { story: 'airports', home: 'off', joined: true, welcomed: true } } }] });
    const code = await Promise.race([R.done, sleep(60000).then(() => 'timeout')]);
    ok(code === 0 && /held until pagea001 has reloaded/.test(R.err()) && /room wait, until idle, 120 ms; story airports, home off, joined yes/.test(R.out()), 'the tool ends 0 with both records, the room step\'s line (' + code + ' ' + R.err().slice(-300) + ')');
    // (job 1 failed: job 2 never sent)
    const F = await runOnce(false);
    const fc = await Promise.race([F.done, sleep(60000).then(() => 'timeout')]);
    ok(fc === 1 && /Job 2 of 2 was not sent: the job before it \(\S+\) ended failed/.test(F.err()) && (await queued()).length === 0, 'job 1 failed: job 2 not sent, said, exit 1 (' + fc + ' ' + F.err().slice(-200) + ')');
  });
  // ---- SPEC 8: a job holds at most 200 steps, cut only before an open; every job checked as the relay checks it (7 December 2026)
  await step('plans the relay takes: every shipped plan cut into jobs its parseJob takes, a stretch over 200 steps refused, run --dry says the relay\'s words', async () => {
    const dir = path.join(REPO, 'bench', 'plans');
    for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.json')).sort()) {
      const plan = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      scriptSteps(plan.steps, dir); scriptSteps(plan.page, dir);   // (as run reads a script step's file in)
      // (L4, SPEC 37: a plan with a group goes as a group, of two and of four headsets, each checked by the relay's parseGroup)
      if (plan.group) {
        const no = [2, 4].map(n => { const g = groupBody(plan, Array.from({ length: n }, (_, k) => ({ id: 'grpq000' + k, name: 'h' + k }))); return g.error || groupRefusal(g.body); }).filter(Boolean);
        ok(!no.length, `bench/plans/${f}: a group of two and of four taken (${no.join('; ').slice(0, 300)})`);
        continue;
      }
      const pj = planJobs(plan);
      const no = pj.error ? [pj.error] : pj.jobs.map(j => refusal(j.body) && j.name + ': ' + refusal(j.body)).filter(Boolean);
      ok(!no.length && pj.jobs.every(j => j.body.steps.length <= STEPS && j.body.steps.filter(x => x.cmd === 'pic').length <= 20), `bench/plans/${f}: every job taken (${no.join('; ').slice(0, 300)})`);
    }
    const M = n => Array.from({ length: n }, () => ({ cmd: 'measure', sec: 1 }));
    const big = cutPlan([{ cmd: 'report' }, { cmd: 'open', story: 'hello' }, ...M(5), { cmd: 'open', story: 'flock' }, ...M(STEPS)]);
    ok(big.error && /steps 8 to 208 of the plan \(from its open of flock/.test(big.error) && /at most 200/.test(big.error), 'a stretch between two opens over 200 steps: an error naming it (' + (big.error || JSON.stringify(big)).slice(0, 200) + ')');
    const many = [{ cmd: 'report' }];
    for (let g = 0; g < 60; g++) many.push({ cmd: 'open', story: 'hello' }, ...M(8), ...(g % 7 === 0 ? [{ cmd: 'pic' }] : []));
    const cm = cutPlan(many);
    ok(Array.isArray(cm) && cm.length >= 3 && cm.every(c => c.steps.length <= STEPS && !c.after) && cm.slice(1).every(c => c.steps[0].cmd === 'open') && cm.flatMap(c => c.steps).length === many.length, 'many small open-groups: every part at most 200 steps, each after the first begins with its open, none lost (' + JSON.stringify(Array.isArray(cm) ? cm.map(c => c.steps.length) : cm) + ')');
    const rb = cutPlan([{ cmd: 'room', do: 'state' }, ...M(STEPS)]);
    ok(rb.error && /at most 200 steps a part/.test(rb.error), 'a room plan with a part over 200 steps: an error, never cut elsewhere');
    // (the drawlab plan: cut into jobs of at most 200 steps, each opening the lab, the measures and pictures as written)
    const DL = JSON.parse(fs.readFileSync(path.join(dir, 'drawlab.json'), 'utf8')), dj = planJobs(DL).jobs || [];
    ok(dj.length > 1 && dj.every(j => j.body.steps.some(x => x.cmd === 'open' && x.story === 'drawlab') && j.body.label.length <= 80) && dj.flatMap(j => j.body.steps).filter(x => x.cmd === 'measure').length === DL.steps.filter(x => x.cmd === 'measure').length, 'drawlab: ' + dj.length + ' jobs, each opens the lab, every measure kept');
    // (run --dry of plans the relay would refuse: its own words, exit 1, nothing posted, not even without --dry)
    const before = (await api('/api/bench/jobs?limit=1000')).j.jobs.length;
    const bad = write('bad-plan.json', { v: 1, label: 'a plan the relay refuses', need: 'xr', steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'measure', sec: 0 }] });
    for (const args of [['run', bad, '--dry'], ['run', bad, '--no-wait']]) {
      const r = tool(args);
      ok(r.code === 1 && /The relay would refuse the job \(the plan as one job\): steps\[1\]\.sec: 1 to 600\. Nothing was posted\./.test(r.err), args.join(' ') + ': the relay\'s words (' + r.err.trim().slice(0, 200) + ')');
    }
    const long = write('long-plan.json', { v: 1, label: 'a plan with too long a stretch', need: 'xr', steps: [{ cmd: 'open', story: 'hello' }, ...M(STEPS + 1)] });
    const lr = tool(['run', long, '--dry']);
    ok(lr.code === 1 && /steps 1 to 202 of the plan \(from its open of hello, no open between\) are 202 steps: a job takes at most 200/.test(lr.err), 'run --dry: a stretch over 200 steps named (' + lr.err.trim().slice(0, 200) + ')');
    const pg = write('page-plan.json', { v: 1, label: 'a page part the relay refuses', need: 'xr', page: [{ cmd: 'wait', sec: 999 }], steps: [{ cmd: 'open', story: 'hello' }, { cmd: 'measure', sec: 1 }] });
    const pr = tool(['run', pg, '--dry']);
    ok(pr.code === 1 && /The relay would refuse the page part: steps\[0\]\.sec: 0 to 600/.test(pr.err), 'run --dry: the page part checked too (' + pr.err.trim().slice(0, 200) + ')');
    const sr = tool(['send', 'measure', 'sec=0', '--no-wait']);
    ok(sr.code === 1 && /The relay would refuse the job: steps\[0\]\.sec: 1 to 600/.test(sr.err), 'send: refused before anything is asked (' + sr.err.trim().slice(0, 200) + ')');
    ok((await api('/api/bench/jobs?limit=1000')).j.jobs.length === before, 'nothing was posted');
    // (the page's own cut of an automatic plan, bench.js's splitPics and shortSteps read out of its file as they are: it has
    // no step cap of its own (a change of the bench's file), so the shipped automatic plans, after.json and dev.json, whole
    // and as the short run after an update of each story, are held to the relay's check here, as the page posts them; the
    // file is in extras/bench/ since the developer tools as folders, plan row MR, row 10, step 6)
    const BJ = fs.readFileSync(path.join(REPO, 'extras', 'bench', 'bench.js'), 'utf8');
    const fnSrc = name => (new RegExp('\\n  function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}\\n').exec(BJ) || [''])[0];
    const AO = +((/AUTO_OPENS = (\d+)/.exec(BJ) || [])[1]);
    let PG = null;
    try { PG = new Function('PICS', fnSrc('splitPics') + fnSrc('shortSteps') + fnSrc('withOthers') + 'return { splitPics, shortSteps, withOthers };')(20); } catch (e) { /* below */ }
    ok(PG && AO > 0, 'bench.js: the page\'s splitPics, shortSteps, withOthers and AUTO_OPENS read out of extras/bench/bench.js');
    if (PG && AO > 0) {
      const auto = { from: 'auto', why: 'update: shell 999', hs: 'pagel001' }, no = [];
      // (the plans' others, the second modularity review, row 5: put in for every story on a set of cards and a new one
      // besides, as the page and the cloud put them in, the same either way)
      const KEYS = storiesOf(REPO).listedKeys.concat(['newstory']);
      for (const name of ['after', 'dev']) {
        const plan = JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8')), base = Object.assign({}, plan, auto);
        delete base.page; delete base.others; delete base.skip;
        const steps = PG.withOthers(plan, KEYS);
        if (JSON.stringify(steps) !== JSON.stringify(withOthers(plan, KEYS))) no.push(name + ': the page and the cloud put its others in differently');
        if (!steps.some(x => x && x.cmd === 'open' && x.story === 'newstory')) no.push(name + ': a new story is not in it');
        const label = String(plan.label || name), bodies = [];
        if (Array.isArray(plan.page) && plan.page.length) bodies.push(Object.assign({}, base, { label: label.slice(0, 68) + ' (page part)', need: 'page', steps: plan.page }));
        const parts = PG.splitPics(steps, AO);
        parts.forEach((p, k) => bodies.push(Object.assign({}, base, { label: parts.length > 1 ? label.slice(0, 64) + ' (' + (k + 1) + ' of ' + parts.length + ')' : label.slice(0, 80), steps: p })));
        const keys = [...new Set(steps.filter(x => x && x.cmd === 'open' && x.story).map(x => x.story))];
        for (const ks of [...keys.map(k => [k]), keys]) {
          const sp = PG.splitPics(PG.shortSteps(steps, ks), AO), sl = ('after an update: ' + ks.join(', ')).slice(0, 64);
          sp.forEach((p, k) => bodies.push(Object.assign({}, base, { label: sp.length > 1 ? sl.slice(0, 64) + ' (' + (k + 1) + ' of ' + sp.length + ')' : sl.slice(0, 80), steps: p })));
        }
        for (const b of bodies) { const e = refusal(b); if (e) no.push(name + ' ' + b.label + ': ' + e); }
      }
      ok(!no.length, 'the page\'s own cut of the automatic plans (after, dev, and dev\'s short runs): every job taken (' + no.join('; ').slice(0, 300) + ')');
    }
    // (a plan of several jobs whose later ones would not fit the relay's queue (at most 50 waiting): none posted, nothing half)
    const queued = async () => (await api('/api/bench/jobs?state=queued&limit=1000')).j.jobs;
    const fill = [];
    for (let n = (await queued()).length; n < 49; n++) { const r = await api('/api/bench/jobs', { label: 'filler', need: 'xr', hs: 'zzzzzzz9', steps: [{ cmd: 'wait', sec: 1 }] }); if (r.j && r.j.id) fill.push(r.j.id); }
    const two = write('two-plan.json', { v: 1, label: 'a plan of two jobs', need: 'xr', steps: [{ cmd: 'open', story: 'hello' }, ...Array.from({ length: 11 }, () => ({ cmd: 'pic' })), { cmd: 'open', story: 'flock' }, ...Array.from({ length: 11 }, () => ({ cmd: 'pic' }))] });
    const q0 = (await queued()).length, qr = tool(['run', two, '--no-wait', '--hs', 'zzzzzzz9']);
    ok(q0 === 49 && qr.code === 1 && /The relay's queue holds 49 waiting jobs, at most 50: these 2 jobs do not fit\. Nothing was posted\./.test(qr.err) && (await queued()).length === 49, 'run: a plan whose jobs do not fit the queue posts none (' + q0 + ' queued; ' + qr.err.trim().slice(-200) + ')');
    for (const id of fill) await api('/api/bench/jobs/' + id + '/cancel', {});
    ok((await queued()).length === q0 - fill.length, 'the fillers cancelled');
  });
  // ---- L4, SPEC 37: several headsets in one bench room: run together's checks, its group posted and read back as one report
  await step('run together: --dry a job a headset, a list --hs only for a group, posted as one group, jobs and show by the group', async () => {
    const d = tool(['run', 'together', '--hs', 'grpt0001,grpt0002,grpt0003', '--dry']);
    ok(d.code === 0 && /^grpt0001 \(grpt0001, acts\): \d+ steps/m.test(d.out) && /^grpt0003 \(grpt0003, sees\): \d+ steps/m.test(d.out) && /group same, room wait/.test(d.out) && /passes the relay's own check \(relay\/bench\.mjs parseGroup\)/.test(d.err), 'run together --dry: each member\'s steps, the actor\'s own among them (' + d.all.slice(0, 300) + ')');
    ok(tool(['run', 'together', '--hs', 'grpt0001', '--dry']).code === 1, 'a plan with a group and one headset: refused');
    const five = tool(['run', 'together', '--hs', 'grpt0001,grpt0002,grpt0003,grpt0004,grpt0005', '--dry']);
    ok(five.code === 1 && /two to four headsets/.test(five.err), 'five headsets: refused (' + five.err.trim().slice(0, 120) + ')');
    ok(/only for run of a plan with a group|--hs takes a list only for a plan with a group/.test(tool(['run', 'rooms', '--hs', 'grpt0001,grpt0002', '--dry']).err), 'a list --hs for a plan with no group: refused');
    ok(/only for run/.test(tool(['send', 'report', '--hs', 'grpt0001,grpt0002']).err), 'a list --hs for send: refused');
    const m = tool(['run', 'together', '--hs', 'grpt0001,grpt0002', '--dry'], { NOTES_RELAY: 'https://main.lab.lbi-netmed.com' });
    ok(m.code === 1 && /Never through/.test(m.err), 'never through the main site');
    for (const h of ['grpt0001', 'grpt0002']) await api('/api/bench/hello', { hs: h, report: { phase: 'idle', xr: 'ar', model: h === 'grpt0001' ? 'Quest 3' : 'Quest 2' } });
    const r = tool(['run', 'together', '--hs', 'grpt0001,grpt0002', '--no-wait']), gid = r.out.trim();
    ok(r.code === 0 && /^g\d{8}-\d{6}-[a-z0-9]{4}$/.test(gid) && /Group \S+ queued: grpt0001 \S+, grpt0002 \S+/.test(r.err), 'posted as one group: its id (' + r.all.slice(0, 200) + ')');
    // (L4's fix, SPEC 37.8: the studio pick's scene asked of the relay's listing before posting; this relay keeps no scenes)
    const tj = JSON.parse(fs.readFileSync(path.join(REPO, 'bench', 'plans', 'together.json'), 'utf8')), pw = pickScenes(tj), lst = n => ({ status: 200, j: { scenes: n.map(name => ({ name, files: 1 })) } });
    ok(pw.join() === 'bliss-xp' && /Note: the relay lists no scenes \(it answered 404 for its listing\): the plan's studio part \(soft\) will fail at its room wait/.test(r.err)
      && sceneNote(pw, lst(['a', 'bliss-xp'])) === '' && /^Note: the relay has no scene "bliss-xp": /.test(sceneNote(pw, lst(['test']))) && sceneNote([], null) === '',
      'run together asks the relay for the studio pick\'s scene before posting: bliss-xp in the plan, a note where the listing lacks it or the relay keeps none, none where it is there (' + ((/Note: .*/.exec(r.err) || ['no note'])[0]).slice(0, 200) + ')');
    const take = async hs => { const n = await fetch(BASE + `/api/bench/next?hs=${hs}&xr=ar&wait=1`, { headers: H }); return n.status === 200 ? (await n.json()).job : null; };
    const a = await take('grpt0001'), b = await take('grpt0002');
    ok(a && b && a.group.role === 'act' && b.group.role === 'see' && a.steps.some(x => x.cmd === 'group' && x.do === 'same') && !b.steps.some(x => x.cmd === 'group' && x.do === 'same'), 'each headset takes its own member\'s job: the actor\'s steps with group same, the other\'s without');
    // (the members' results, as their pages would post them: the room, a sync point with looks, a measure each)
    const si = j => j.steps.findIndex(x => x.cmd === 'group' && x.do === 'sync' && x.name === 'seek-seen'), ri = j => j.steps.findIndex(x => x.cmd === 'group' && x.do === 'room'), mi = j => j.steps.findIndex(x => x.cmd === 'measure'), pi = j => j.steps.findIndex(x => x.cmd === 'report');
    const look = (id, t) => ({ id, members: ['x'], heard: ['x'], shown: 1, st: 'all01', story: 'hello', mode: 'story', t, playing: false, state: { fp: 'abcd1234', bytes: 40, parts: {} }, item: null, moved: '' });
    // (L4's fix: the report before the job read 72 Hz, the job's own rate is its report step's, else its measured stretches':
    // grpt0001 reports 120 Hz in its report step, grpt0002 posts no report step and measured at 90 Hz)
    const res = (j, hs, t, ok2) => api(`/api/bench/jobs/${j.id}/result`, { hs, ok: true, t0: Date.now() - 9000, t1: Date.now(), report: { model: hs === 'grpt0001' ? 'Quest 3' : 'Quest 2', hz: 72, release: 'networks-v999', xr: 'ar' }, steps: [
      ...(hs === 'grpt0001' ? [{ i: pi(j), cmd: 'report', ok: true, t0: 0, t1: 1, out: { hz: 120, xr: 'ar' } }] : []),
      { i: ri(j), cmd: 'group', ok: true, t0: 1, t1: 2, out: { do: 'room', n: 2, ms: 900, wait: 850, members: [] } },
      { i: si(j), cmd: 'group', ok: ok2, err: ok2 ? undefined : 'sync seek-seen: t: at 21 s, the actor\'s 20 s (tolerance 0.5 s)', t0: 3, t1: 4, out: { do: 'sync', name: 'seek-seen', n: 2, ms: 120, wait: 100, at: hs === 'grpt0001' ? 0 : 100, members: [], look: look(hs, t), checks: { t: ok2 }, diff: ok2 ? [] : ['t: at 21 s, the actor\'s 20 s (tolerance 0.5 s)'], hands: { sent: { pn: 300, rate: 30, worn: 0 }, drawn: null } } },
      { i: mi(j), cmd: 'measure', ok: true, t0: 5, t1: 6, out: { n: 1200, dur: 10, mean: hs === 'grpt0001' ? 8.34 : 11.1, p95: 9, max: 20, miss: 3, calls: 50, tri: 90000, js: 1.2, hz: hs === 'grpt0001' ? 120 : 90 } }] });
    await res(a, 'grpt0001', 20, true); await res(b, 'grpt0002', 21, false);
    const sh = tool(['show', gid]);
    ok(sh.code === 0 && /# Bench group g\S+: together/.test(sh.out) && /## Sync point seek-seen/.test(sh.out) && /\| grpt0002 \| see \| NO \| 100 \| 120 \| hello \| story \| 21 \| no \| all01 \| 1\/1\/1 \| abcd1234 \| - \| t NO \| pn 300, 30\/s \| t: at 21 s/.test(sh.out) &&
      /## Frame time while together/.test(sh.out) && /\| hello together \| grpt0002 \| see \| Quest 2, 90 Hz \| 1200 \| 11\.1 \|/.test(sh.out) && /\| hello together \| grpt0001 \| act \| Quest 3, 120 Hz \| 1200 \| 8\.34 \|/.test(sh.out) && /## Sync point joined[\s\S]*not reached/.test(sh.out), 'show <group>: a table a sync point, a row a headset, its checks; the frame time each measured, at the rate it ran (' + sh.out.slice(0, 1600) + ')');
    ok(/- Devices: grpt0001: Quest 3, 120 Hz \(72 Hz before the job borrowed its settings\); grpt0002: Quest 2, 90 Hz \(72 Hz before the job borrowed its settings\)/.test(sh.out) && /AR at 72 Hz before the job, 120 Hz in it/.test(tool(['show', a.id]).out),
      'the rate each member ran at in the job, not the one read before the job borrowed its settings: the report step\'s, else the measured stretches\'; the job\'s own header says both (' + ((/- Devices: .*/.exec(sh.out) || [''])[0]) + ')');
    const one = tool(['show', b.id]);
    ok(/- Group: g\S+, member 2 of 2, sees: node tools\/bench\/bench\.mjs show g/.test(one.out) && /sync seek-seen: 2 met in 100 ms/.test(one.out), 'show <member>: its group named, its sync step\'s line');
    const js = tool(['jobs']);
    ok(new RegExp(`\\| ${gid} 2/2 see \\|`).test(js.out), 'jobs: the group column');
  });
  // (HO fix 2, SPEC 41.5: a helper holding its reopen since bench mode was switched off from the overview, held=1. Last, so its
  // extra helpers change no step before it)
  await step('a held helper: the hint without a page\'s id says the page stays closed and how to open it; status says held; a job by its name reaches the saved id; not heard for 30 s, held no more', async () => {
    await fetch(BASE + '/api/bench/next?role=adb&kind=quest&name=q2h&held=1&wait=0', { headers: H });
    const wh = tool(['send', 'open', '--to', 'adb', '--hs', 'q2h', '--no-wait']);
    ok(wh.code === 3 && /keeps the bench page closed since bench mode was switched off from the overview \(held\)/.test(wh.err) && !/opens the bench page by itself/.test(wh.err) && /adb\.mjs open --serial/.test(wh.err),
      'a held helper with no page\'s id: exit 3, the page kept closed said, how to open it on the owner\'s computer, no promise that it opens by itself (' + wh.err.trim() + ')');
    await fetch(BASE + '/api/bench/next?role=adb&hs=pageh006&kind=quest&name=q3h&held=1&wait=0', { headers: H });
    await api('/api/bench/hello', { hs: 'pagei007', report: { model: 'Quest 3', phase: 'off', why: 'switched off from the overview' } });
    await fetch(BASE + '/api/bench/next?role=adb&hs=pagei007&kind=quest&name=q3i&held=1&wait=0', { headers: H });
    const sh = tool(['status']);
    ok(/q2h asking as adb \(it has not read the page's id\) \(quest\), [^;]*, held: it keeps the bench page closed [^;]*adb\.mjs open --serial/.test(sh.out) &&
      /q3h beside pageh006 \(no page of that id listed\) \(quest\), [^;]*, held: it keeps the bench page closed [^;]*send open --to adb --hs q3h, or the overview's Bench mode on/.test(sh.out) &&
      /\| pagei007 \| q3i \|[^\n]*\| \d+ s \(held\) \|/.test(sh.out), 'status: each held helper said, with how its page is opened; held in the adb column (' + sh.out.slice(-900) + ')');
    const oh = tool(['send', 'open', '--to', 'adb', '--hs', 'q3h', '--no-wait']);
    const rh = oh.code === 0 ? (await api('/api/bench/jobs/' + oh.out.trim())).j : null;
    ok(rh && rh.hs === 'pageh006' && rh.to === 'adb' && rh.steps[0].cmd === 'open', 'send open --to adb --hs q3h: to the page\'s id its held helper asks as, no page of that id listed (' + oh.all.trim().slice(0, 300) + ')');
    if (rh) await api('/api/bench/jobs/' + rh.id + '/delete', {});
    // (HO fix round, SPEC 41.5: held counts only while the helper was heard within 30 s, the overview's limit: q2h, not heard
    // since its one ask over 30 s ago, may have stopped: said, never that it holds; status no longer says held)
    await sleep(31000);
    const ws = tool(['send', 'open', '--to', 'adb', '--hs', 'q2h', '--no-wait']);
    ok(ws.code === 3 && /was last heard \d+ s ago: it may have stopped or lost the relay/.test(ws.err) && !/keeps the bench page closed/.test(ws.err) && !/opens the bench page by itself/.test(ws.err) && /fleet list/.test(ws.err),
      'a held helper not heard for over 30 s, with no page\'s id: exit 3, it may have stopped, no word that it holds or opens the page by itself (' + ws.err.trim() + ')');
    const ss = tool(['status']), hl = (/The adb helpers?: [^\n]*/.exec(ss.out) || [''])[0];
    ok(/q2h asking as adb/.test(hl) && !/held/.test(hl) && !/\(held\)/.test(ss.out), 'status: none of the three quiet helpers said held any more (' + hl.slice(0, 400) + ')');
  });
  await step('the log never says the password or the overlay\'s token', async () => {
    ok(!relay.out.includes(PASS) && /overlay hello on [0-9a-f]{8} \(1 files/.test(relay.out) && /overlay hello cleared/.test(relay.out), 'the relay\'s log: the overlay\'s lines, no password');
  });
} finally {
  relay.kill();
  await new Promise(r => relay.once('exit', r));
  fs.rmSync(T, { recursive: true, force: true });
}
console.log(`\n${passed} checks passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
