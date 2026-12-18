// --reload only rooms across updates and Update the room (reloadRound, v136, also in the main run after the areas round: a
// relay of its own on a free port, restarted on it serving another copy of the app as a deploy; copies old (this code), new (its
// FORMAT one more) and v135 (git 7c32b37) made by tools/release.mjs in a temporary folder: a deploy bumping FORMAT with old
// pages in a room, the new page waiting and everyone back once the old ones reload; the switch for the same version (the
// order of reloading, a pretend headset back at its station without walking in); across FORMAT from a refused page, with
// old pages of this code and v135 pages, which ignore it; the relay restarted between press and reloads; peer to peer; two
// presses at once, an old order, a stale shell; a few minutes; --cases 2,5 runs only those of its eleven cases; 11: v383, the order's lines in the log a headset sends; 7: v330, a refused page keeps its copy, a camera never brings a room back;
// 8 to 10: the wait for a busy studio, an upload held back by the test);
import { execFileSync, spawn } from 'child_process';
import http from 'http';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { FORMAT, OPT, browser, check, def, errors, freePort, relayOff, relayOn, root, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, walk, xrInstall } from './kit.mjs';

// ---- rooms across updates (v136; reloadRound, --reload): a relay that serves a copy of the app restarted serving
// another, as a deploy on Coolify, and Update the room. Three copies made in a temporary folder by tools/release.mjs (as
// tools/live.mjs does): old (this code, its FORMAT F), new (this code, F + 1) and v135 (the release before, git 7c32b37,
// its FORMAT made F: an older app that knows nothing of the order). Service workers blocked (each page fetches the files
// the relay serves now; every page on a story, not the Stories screen, where a waiting new version is taken by itself);
// every case in a room of its own:
// (1) a deploy that bumps FORMAT with two old pages in a room: they make it again under F (as before v136); a new page
//     joining waits ('older'), not refused; the old pages reloaded by hand: all three in the same room, its stations and
//     explore state kept, the room moved on to F + 1 (the relay's takeOver);
// (2) Update the room, the same version: three pages and a pretend headset at a station; each reloads in its turn (ranks
//     0..2, the presser last, a headset at least 3 s), all back in the room, the page that followed the station following
//     it again at its clock, the headset showing Enter AR to continue and, entered, at its station without walking in;
// (3) across FORMAT: a new page refused by the old room presses, the endpoint reaches the old pages (this code), all come
//     back new, the room moves; then with v135 pages, which ignore the order: the room moves all the same once the new page
//     comes back, they are refused (4006) and, reloaded by hand (as their own live updates ask them), come back new;
// (4) the relay restarted between the press and the reloads: the presser brings the room back first, then everyone is in it;
// (5) peer to peer (no relay: /api aborted, the relay's /peerjs): an order from a guest, host and guests reload into F + 1,
//     one room on the new id with every station (a station added just before the press too), no split;
// (6) a v135 page in a room with a page of this code ignores the order; two people pressing at once give one reload per
//     device; an order older than 2 minutes is ignored; a reload that comes back with a stale shell (the page's
//     index.html served old through page.route, as a service worker's cache would) reloads once more, twice at most, then
//     says so;
// (7) (v330) a page of the new version refused by the old room right after each welcome keeps its own copy of the room
//     (the welcome's mirror called off) and, the old page gone and the relay restarted, brings the room back from that copy,
//     not the refused room's keys; a camera (the preview camera) alone in a lost room never brings it back: it waits until a
//     page with a copy has, then is in it again;
// (8) to (10) (the small faults, plan row MR, row 6) the wait for a busy studio, on a relay of their own with --scenes: a
//     studio page really busy (an upload whose sending the test holds back) obeys the order only once the upload is let
//     through (8), or 30 s on if it never is (9); a story page and a studio page not busy go at once after their wait (10)
async function reloadRound() {
  const fmtN = v => +((/^networks-(\d+)$/.exec(v || '') || [])[1] || 0), J = v => JSON.stringify(v);
  // (RP: the relay's one port, restarted on it as a deploy: a free one the system gives at the start, not 8712 as before)
  const F = FORMAT, G = 'networks-' + (fmtN(F) + 1), RP = await freePort();
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-reload-'));
  // (FILES also names root files older releases had, such as ships.js and notes.js, for the copy from git below, v135's;
  // perfrun.js, bench.js and takes.js are not named: they came later than v135, v228 and after, so that copy never had them;
  // today's copy takes them from extras/)
  const FILES = ['index.html', 'sfx.js', 'occlusion.js', 'ships.js', 'notes.js', 'shared.js', 'home.js', 'sw.js', 'manifest.webmanifest', 'three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js', 'peerjs.min.js', 'lowpoly.js', 'version.json', 'whatsnew.json'];
  const copy = (name, format, v, git) => {
    const d = path.join(T, name);
    fs.mkdirSync(d, { recursive: true });
    // (of FILES, those that release had: occlusion.js, ships.js and others came later, and git archive refuses a path it
    // does not have, so the v135 cases were skipped in every run before this)
    if (git) { const had = new Set(execFileSync('git', ['-C', root, 'ls-tree', '--name-only', git], { encoding: 'utf8' }).split('\n')); execFileSync('sh', ['-c', `git -C "${root}" archive ${git} ${[...FILES, 'stories', 'icons'].filter(f => had.has(f)).join(' ')} | tar -x -C "${d}"`]); }
    else {
      // (this code: every file sw.js's SHELL names and the story packages, without their sources and narrations: since
      // v185 the stories are packages, and tools/release.mjs --root refuses a copy without packages/; v226 and before
      // copied only FILES, stories/ and icons/, so the round stopped there)
      const shell = [...((/const SHELL = \[([^\]]*)\]/.exec(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')) || [])[1] || '').matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
      for (const f of new Set([...FILES, ...shell])) if (fs.existsSync(path.join(root, f))) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(d, f)); }
      for (const x of ['stories', 'icons']) fs.cpSync(path.join(root, x), path.join(d, x), { recursive: true });
      // (the extras, v373: their folders and index, as the relay serves them; a copy without them runs with none)
      if (fs.existsSync(path.join(root, 'extras'))) fs.cpSync(path.join(root, 'extras'), path.join(d, 'extras'), { recursive: true });
      fs.cpSync(path.join(root, 'packages'), path.join(d, 'packages'), { recursive: true, filter: f => !/[\\/]packages[\\/][^\\/]+[\\/](src|audio)$/.test(f) });
    }
    const ed = (f, re, to) => fs.writeFileSync(path.join(d, f), fs.readFileSync(path.join(d, f), 'utf8').replace(re, to));
    ed('shared.js', /const FORMAT = '[^']+'/, `const FORMAT = '${format}'`);
    ed('sw.js', /const VERSION = '[^']+'/, `const VERSION = 'networks-v${v}'`);
    fs.rmSync(path.join(d, 'version.json'), { force: true });
    // (a copy from git made by that release's own tools/release.mjs: today's wants the story packages, which v135 had not,
    // and refused its copy, so its cases were skipped)
    let rel = path.join(root, 'tools/release.mjs');
    if (git) { rel = path.join(d, '.release-' + git + '.mjs'); fs.writeFileSync(rel, execFileSync('git', ['-C', root, 'show', git + ':tools/release.mjs'], { encoding: 'utf8' })); }
    execFileSync(process.execPath, [rel, '--root', d], { encoding: 'utf8' });
    return d;
  };
  const OLD = copy('old', F, 9001), NEW = copy('new', G, 9002);
  let V135 = '';
  try { V135 = copy('v135', F, 9000, '7c32b37'); } catch (e) { console.log('     (reload: the v135 copy could not be made from git 7c32b37: its cases are skipped) ' + (e.message || '').split('\n')[0]); }
  const shellOf = d => (/shell: \{ n: (\d+), id: '([0-9a-f]*)'/.exec(fs.readFileSync(path.join(d, 'index.html'), 'utf8')) || []).slice(1);
  // ---- the relay, on one port, restarted on it as a deploy (its log kept)
  let RLY = null;
  const rlog = [];
  const serve = async dir => {
    for (let k = 0; k < 40; k++) {
      const r = { proc: null, out: '' };
      const ok = await new Promise(res => {
        r.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(RP), '--host', '127.0.0.1', '--static', dir], { cwd: root, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
        const t = setTimeout(() => res(false), 15000);
        r.proc.stdout.on('data', d => { r.out += d; for (const l of String(d).split('\n')) if (l.trim()) rlog.push(l.trim()); if (/listening on/.test(r.out)) { clearTimeout(t); res(true); } });
        r.proc.stderr.on('data', d => { r.out += d; });
        r.proc.on('exit', () => { clearTimeout(t); res(false); });
      });
      if (ok) { RLY = r; r.dir = dir; return; }
      if (!/EADDRINUSE/.test(r.out)) throw new Error('the relay did not start: ' + r.out);
      await sleep(300);
    }
    throw new Error('port ' + RP + ' stayed taken');
  };
  const unserve = () => new Promise(res => { if (!RLY || RLY.proc.exitCode !== null) { RLY = null; return res(); } RLY.proc.once('exit', res); RLY.proc.kill('SIGTERM'); RLY = null; });
  const deploy = async dir => { await unserve(); await sleep(400); await serve(dir); };
  const serving = async dir => { if (!RLY || RLY.dir !== dir) await deploy(dir); };
  // (--cases 2,5: only those cases, for a builder's own runs)
  const CASES = OPT.cases ? String(OPT.cases).split(',') : null, want = k => !CASES || CASES.includes(String(k));
  const info = async c => { try { const r = await fetch(`http://127.0.0.1:${RP}/api/rooms/${c}`); return r.ok ? r.json() : { status: r.status }; } catch (e) { return null; } };
  // ---- pages (each a device; its loads counted in its tab, sessionStorage __loads)
  const ctxs = [];
  const ropen = async (name, hash, o = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 200 }, serviceWorkers: 'block' });
    ctxs.push(ctx);
    // (an old page takes a new FORMAT by itself after a countdown while in a room, v136: off here, so the cases decide when
    // a page reloads; live.mjs checks the countdown)
    await ctx.addInitScript(n => { try { localStorage.setItem('collabName', n); localStorage.setItem('liveCountdown', 'off'); sessionStorage.setItem('__loads', String(+(sessionStorage.getItem('__loads') || 0) + 1)); } catch (e) { /* storage blocked */ } }, name);
    // (o.seed [key, value]: a copy of a room kept on this device before it ever loads, once per context: case 7)
    if (o.seed) await ctx.addInitScript(([k, v]) => { try { if (!localStorage.getItem('__seeded')) { localStorage.setItem(k, v); localStorage.setItem('__seeded', '1'); } } catch (e) { /* storage blocked */ } }, o.seed);
    const page = await ctx.newPage();
    if (o.peer) await page.route(/\/api\//, r => r.abort());   // (as on GitHub Pages: no relay, peer to peer through /peerjs)
    page.on('pageerror', e => errors.push('reload ' + name + ': ' + (e.stack || e.message)));
    page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|WebSocket|ERR_FAILED/.test(m.text())) errors.push('reload ' + name + ': ' + m.text()); });
    await page.goto(`http://127.0.0.1:${o.port || RP}/index.html${hash}`, { timeout: 90000 });
    await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    return page;
  };
  const closeAll = async () => { for (const c of ctxs.splice(0)) await c.close().catch(() => {}); };
  // a value from a page that may be reloading meanwhile (fn guards against a page not booted yet)
  const ev = async (p, fn, arg) => {
    for (let i = 0; i < 60; i++) {
      try { return await p.evaluate(fn, arg); } catch (e) { if (!/context|navigat|Target|destroyed/i.test(String(e && e.message))) throw e; await sleep(250); }
    }
    return undefined;
  };
  const S = p => ev(p, () => {
    if (typeof HOST === 'undefined' || !HOST.collab || !HOST.collab.internals) return null;
    const C = HOST.collab, I = C.internals(), rr = sessionStorage.getItem('roomReload');
    return { fmt: (HOST.shell && HOST.shell.format) || '', shell: HOST.shell && HOST.shell.id, code: C.code, status: C.status, note: I.note || '', want: !!I.want, st: C.stations().map(s => s.id).sort().join(),
      id: C.id, via: C.via || '', members: C.members.length, hosts: C.members.filter(m => m.host).length, loads: +sessionStorage.getItem('__loads'), rr: rr ? JSON.parse(rr) : null };
  });
  const until2 = async (p, pred, ms) => { const t0 = Date.now(); let s = null; while (Date.now() - t0 < ms) { s = await S(p); if (s && pred(s)) return s; await sleep(300); } return null; };
  const every = async (ps, pred, ms) => { const t0 = Date.now(); let ss = []; while (Date.now() - t0 < ms) { ss = await Promise.all(ps.map(S)); if (ss.every(s => s && pred(s))) return ss; await sleep(300); } return null; };
  const sAll = ps => Promise.all(ps.map(S)).then(ss => JSON.stringify(ss.map(s => s && { fmt: s.fmt, code: s.code, status: s.status, via: s.via, members: s.members, hosts: s.hosts, st: s.st, loads: s.loads, note: s.note.slice(0, 80), rank: s.rr && s.rr.rank })));
  // a reload by hand (as Reload now): after this evaluate has returned
  const byHand = p => p.evaluate(() => { setTimeout(() => HOST.live.reload('asked'), 50); });
  const press = p => p.evaluate(() => { HOST.collab.roomReload.ask('test'); return HOST.collab.roomReload.ask('test'); });
  const pending = p => ev(p, () => new Promise(r => { const t0 = performance.now(); const k = () => (!HOST.collab.internals().pending.size || performance.now() - t0 > 5000 ? r() : setTimeout(k, 50)); k(); }));
  const room = async (P, pairs) => {
    await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until2(P, s => s.status === 'open' && /^[A-Z]{3}$/.test(s.code), 20000);
    const c = (await S(P)).code;
    await P.evaluate(st => HOST.collab.publish(st), pairs);
    await pending(P);
    return c;
  };
  const ST = [['st.t1', { story: 'flock', x: 0, z: -2, yaw: 0 }], ['st.t1.x', { birds: 300 }], ['st.t2', { story: 'robots', x: 2.4, z: -2, yaw: 0 }]];
  const xrOpts = { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] };
  const lineUp = async H => {
    await ev(H, () => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    for (let k = 0; k < 30 && !(await ev(H, () => HOST.room.aligned)); k++) await frames(H, 250);
    return ev(H, () => HOST.room.aligned);
  };
  try {
    // ------------------------------------------------------------------ (1)
    if (want(1)) {
    await serving(OLD);
    const P1 = await ropen('P1', '#airports');
    const c1 = await room(P1, ST);
    const P2 = await ropen('P2', '#airports&s=' + c1);
    await until2(P2, s => s.status === 'open' && s.st === 't1,t2', 20000);
    await deploy(NEW);
    const back = await every([P1, P2], s => s.status === 'open' && s.st === 't1,t2', 25000), i0 = await info(c1);
    check(`reload (1): a deploy bumping FORMAT (${F} to ${G}), two old pages in a room: they make it again under ${F}, as ever`, !!back && !!i0 && i0.version === F, JSON.stringify({ i0: i0 && i0.version, s: await sAll([P1, P2]) }));
    const P3 = await ropen('P3', '#airports&s=' + c1);
    const p3 = await until2(P3, s => s.status === 'older', 20000);
    check('reload (1): a page of the new version joining it waits (status older, trying again: its note says the room still runs the old version), not refused', !!p3 && p3.want && /still runs version/.test(p3.note), JSON.stringify(await S(P3)));
    await byHand(P1);
    const p1 = await until2(P1, s => s.loads === 2 && s.fmt === G && s.status === 'older', 40000);
    check('reload (1): one old page reloaded into the new version waits too (the other old one is still there)', !!p1, JSON.stringify(await S(P1)));
    await byHand(P2);
    const t0 = Date.now();
    const p2n = await until2(P2, s => s.loads === 2 && s.fmt === G, 40000), t1 = Date.now();
    const ok1 = await every([P1, P2, P3], s => s.fmt === G && s.status === 'open' && s.code === c1 && s.st === 't1,t2', 20000), t2 = Date.now(), i1 = await info(c1);
    check(`reload (1): once the last old page has reloaded, all three open in the same room (${t2 - t1} ms after it came back, ${t2 - t0} ms after it reloaded), stations and explore state kept, the room on ${G}`,
      !!p2n && !!ok1 && i1.version === G && i1.keys['st.t1.x'] && i1.keys['st.t1.x'].v.birds === 300 && rlog.some(l => l.includes(`${c1} version ${F} -> ${G}`)), JSON.stringify({ v: i1 && i1.version, s: await sAll([P1, P2, P3]) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (2)
    if (want(2)) {
    await serving(NEW);
    const A = await ropen('A', '#airports');
    const c2 = await room(A, [['st.s1', { story: 'airports', x: 0, z: -2, yaw: 0 }], ['st.t2', { story: 'robots', x: 2.4, z: -2, yaw: 0 }], ['st.s1.play', { mode: 'story', t: 5, playing: false, at: Date.now() }]]);
    const B = await ropen('B', '#airports&s=' + c2);
    await until2(B, s => s.status === 'open' && s.st === 's1,t2', 20000);
    const Cp = await ropen('C', '#airports&s=' + c2);
    await until2(Cp, s => s.status === 'open' && s.st === 's1,t2', 20000);
    await B.evaluate(() => { HOST.collab.follow('s1'); HOST.collab.dialog(false); });
    await until(B, () => HOST.curKey === 'airports' && HOST.collab.following() === 's1' && HOST.cur && HOST.collab.internals().ready, null, 30000);
    const H = await ropen('H', '#proteins&s=' + c2);   // (on another story: walking into s1 switches it, as walk() checks)
    await until2(H, s => s.status === 'open' && s.st === 's1,t2', 20000);
    const aId = await A.evaluate(() => HOST.collab.id);
    await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
    await pending(A);
    await xrInstall(H, xrOpts);
    await H.evaluate(() => { HOST.room.sharedAlign(true); window.__xr.begin(); });
    const al = await lineUp(H), S1 = await A.evaluate(() => HOST.collab.station('s1'));
    const atS1 = al && await walk(H, S1, 'airports');
    check('reload (2): set up: three pages in a room, B following its station s1 (paused at 5 s), a pretend headset lined up and walked into it', al && atS1 && (await ev(H, () => (HOST.collab.live() || {}).id)) === 's1', JSON.stringify({ al, atS1 }));
    const ids2 = await Promise.all([A, B, Cp, H].map(p => p.evaluate(() => HOST.collab.id)));
    const armed = await A.evaluate(() => { const a = HOST.collab.roomReload.ask('test'); return [a, HOST.collab.roomReload.armed(), HOST.collab.roomReload.label()]; });
    const fired = await A.evaluate(() => HOST.collab.roomReload.ask('test'));
    // (the headset says so as the order comes, and reloads 3 s later: looked at every 150 ms until then)
    let hn = false;
    for (let k = 0; k < 50 && !hn; k++) {
      hn = await H.evaluate(() => typeof HOST !== 'undefined' && (HOST.collab.notes() || []).some(n => n.title === 'Updating the room' && /reloads in 3 s\. Then press Enter AR to continue/.test(n.text))).catch(() => null);
      if (hn === null) break;   // (reloaded meanwhile)
      if (!hn) await sleep(150);
    }
    check('reload (2): the first press arms it (Reload every device? Press again), the second sends the order; the headset says it reloads and how to go back in', !armed[0] && armed[1] && armed[2] === 'Reload every device? Press again' && fired && hn,
      JSON.stringify({ armed, fired, hn }));
    const ok2 = await every([A, B, Cp, H], s => s.loads === 2 && s.status === 'open' && s.code === c2 && s.st === 's1,t2', 60000);
    const rr = ok2 ? ok2.map(s => s.rr && [s.rr.rank, s.rr.wait]) : null;
    check('reload (2): every device reloaded once in its turn (B, C, the headset: ranks 0, 1, 2 by when they came in; the presser last, rank 3), the headset at least 3 s, and all are back in the room with its stations',
      !!ok2 && J(rr) === J([[3, 1900], [0, 400], [1, 900], [2, 3000]]), JSON.stringify({ rr, s: await sAll([A, B, Cp, H]) }));
    const ids2b = await Promise.all([A, B, Cp, H].map(p => ev(p, () => HOST.collab.id)));
    const bt = await until(B, () => HOST.collab.following() === 's1' && HOST.cur && HOST.collab.internals().ready && Math.abs(HOST.cur.collab.APP.t - 5) < 1, null, 40000);
    check('reload (2): each a new member (its id made afresh); B follows its station again, at the station\'s clock (paused at 5 s, within 1 s)', bt && ids2b.every((x, i) => x && x !== ids2[i]), JSON.stringify({ bt, t: await ev(B, () => [HOST.collab.following(), HOST.cur && HOST.cur.collab.APP.t]) }));
    const xg = await ev(H, () => { const b = document.getElementById('xrgo'); return b && !b.hidden ? b.textContent : ''; });
    await xrInstall(H, xrOpts);
    await H.evaluate(() => { HOST.room.sharedAlign(true); window.__xr.begin(); });
    const al2 = await lineUp(H);
    await frames(H, 600);
    const hk = await ev(H, () => ({ live: (HOST.collab.live() || {}).id || '', kept: window.__collabLog.some(e => e.ev === 'station kept after the reload'), rr: sessionStorage.getItem('roomReload'), shown: !HOST.room.away() }));
    check('reload (2): the headset shows Enter AR to continue; entered (and lined up), it is at its station without walking in (station kept after the reload), its place in the room forgotten after',
      xg === 'Enter AR to continue' && al2 && hk.live === 's1' && hk.kept && !hk.rr && hk.shown, JSON.stringify({ xg, al2, hk }));
    await ev(H, () => window.__xr && window.__xr.end());
    await closeAll();
    }
    // ------------------------------------------------------------------ (3)
    if (want(3)) {
    await deploy(OLD);
    const Q1 = await ropen('Q1', '#airports'), c3 = await room(Q1, ST), Q2 = await ropen('Q2', '#airports&s=' + c3);
    await until2(Q2, s => s.status === 'open' && s.st === 't1,t2', 20000);
    await deploy(NEW);
    await every([Q1, Q2], s => s.status === 'open' && s.st === 't1,t2', 25000);
    const Q3 = await ropen('Q3', '#airports&s=' + c3);
    const q3 = await until2(Q3, s => s.status === 'older', 20000);
    const lab3 = await Q3.evaluate(() => HOST.collab.roomReload.can() ? HOST.collab.roomReload.label() : '');
    await press(Q3);
    // (the presser's own count, read before its reload clears the log: its members, the endpoint's, and the rank it took)
    let ask3 = null;
    for (let k = 0; k < 20 && !(ask3 && ask3.some(e => e.ev === 'room reload')); k++) { ask3 = await ev(Q3, () => (window.__collabLog || []).filter(e => /^room reload/.test(e.ev)).slice(-3)); if (!(ask3 && ask3.some(e => e.ev === 'room reload'))) await sleep(100); }
    const ok3 = await every([Q1, Q2, Q3], s => s.loads === 2 && s.fmt === G && s.status === 'open' && s.code === c3 && s.st === 't1,t2', 60000), i3 = await info(c3);
    // (the two old pages reload first, in the order the restarted relay saw them come back, shared.js reloadIn: by since,
    // then id; this check had wanted Q1 first, so it failed whenever Q2 reconnected first. The presser last, rank 2 exactly:
    // refused by the old room it is not in it, so its rank is the relay's count of the room's members (shared.js ask: the
    // endpoint's members, less one only for a presser in the room), the 2 the relay's log line names. A 3 (seen in runs of
    // 27 November under load, and let pass by d68fa04 until the review round) would be a member that is not there: the
    // detail then prints the presser's own 'room reload asked' and 'room reload' log entries, which say where it came from)
    check(`reload (3): a new page refused by the old room (older) offers Update the room, presses it: the relay's endpoint reaches the old pages, they reload (ranks 0, 1) and come back new, the presser too (rank 2), the room on ${G} with its stations`,
      !!q3 && lab3 === 'Update the room' && !!ok3 && i3.version === G && J(ok3.slice(0, 2).map(s => s.rr && s.rr.rank).sort()) === J([0, 1]) && ok3[2].rr && ok3[2].rr.rank === 2 && rlog.some(l => l.includes(`${c3} reload to ${G} (2 members)`)), JSON.stringify({ lab3, v: i3 && i3.version, s: await sAll([Q1, Q2, Q3]), ask3 }));
    await closeAll();
    if (V135) {
      await deploy(V135);
      const W1 = await ropen('W1', '#airports'), c4 = await room(W1, ST), W2 = await ropen('W2', '#airports&s=' + c4);
      await until2(W2, s => s.status === 'open' && s.st === 't1,t2', 20000);
      await deploy(NEW);
      await every([W1, W2], s => s.status === 'open' && s.st === 't1,t2', 25000);
      const N = await ropen('N', '#airports&s=' + c4);
      await until2(N, s => s.status === 'older', 20000);
      await press(N);
      const nb = await until2(N, s => s.loads === 2 && s.status === 'open' && s.code === c4, 40000);
      const wr = await every([W1, W2], s => s.loads === 1 && s.status === 'refused', 20000), i4 = await info(c4);
      check(`reload (3): v135 pages ignore the order (they do not reload); the new page that pressed it comes back and the room moves on to ${G} all the same; the v135 pages are refused (4006) 3 s later`,
        !!nb && !!wr && i4.version === G && rlog.some(l => l.includes(`${c4} version ${F} -> ${G} (2 on ${F} told to reload)`)), JSON.stringify({ v: i4 && i4.version, s: await sAll([W1, W2, N]) }));
      for (const W of [W1, W2]) await byHand(W);
      const ok4 = await every([W1, W2, N], s => s.loads === 2 && s.fmt === G && s.status === 'open' && s.code === c4 && s.st === 't1,t2', 60000);
      check('reload (3): reloaded by hand (as their own live updates ask them), the v135 pages come back new into the room, its stations kept', !!ok4, await sAll([W1, W2, N]));
      await closeAll();
    }
    }
    // ------------------------------------------------------------------ (4)
    if (want(4)) {
    await serving(NEW);
    const R1 = await ropen('R1', '#airports'), c5 = await room(R1, ST), R2 = await ropen('R2', '#airports&s=' + c5);
    await until2(R2, s => s.status === 'open' && s.st === 't1,t2', 20000);
    for (const p of [R1, R2]) await p.evaluate(() => { HOST.collab.internals().tries = 10; });   // (after the restart they come back only after 15 s)
    await deploy(NEW);
    await sleep(300);
    const gone = await info(c5);
    await press(R1);
    const r1b = await until2(R1, s => s.loads === 2 && s.status === 'open' && s.code === c5 && s.st === 't1,t2', 40000);
    const r2b = await until2(R2, s => s.status === 'open' && s.code === c5 && s.st === 't1,t2', 30000);
    check('reload (4): the relay restarted between the press and the reloads (the room gone there): the presser brings it back first (its copy), then gives the order and reloads; the other page is back in it too',
      gone && gone.status === 404 && !!r1b && !!r2b && rlog.some(l => l.includes(`${c5} reload to ${G} (1 member)`)), JSON.stringify({ gone, s: await sAll([R1, R2]) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (5)
    if (want(5)) {
    await deploy(OLD);
    const peer = '&peer=127.0.0.1:' + RP + '/peerjs';
    const H1 = await ropen('H1', '#airports' + peer, { peer: true });
    await H1.evaluate(() => HOST.collab.create());
    await until2(H1, s => s.status === 'open' && s.via === 'peer', 30000);
    const c6 = (await S(H1)).code;
    await H1.evaluate(st => HOST.collab.publish(st), ST.slice(0, 2));
    const G1 = await ropen('G1', '#airports&s=' + c6 + peer, { peer: true }), G2 = await ropen('G2', '#airports&s=' + c6 + peer, { peer: true });
    const p5 = await every([H1, G1, G2], s => s.status === 'open' && s.members === 3 && s.st === 't1', 40000);
    await deploy(NEW);
    await sleep(3000);
    await H1.evaluate(() => HOST.collab.publish([['st.t2', { story: 'robots', x: 2.4, z: -2, yaw: 0 }]]));
    // (asked: the station must be on every page before the press. PeerJS emits open again when the host reconnects to the
    // restarted introduction server; before v227 shared.js claim() ran host() on it, so the host made a second, empty hub
    // (members 1) while its guests stayed on the first, and the station it added then reached neither guest)
    const pre5 = await every([H1, G1, G2], s => s.st === 't1,t2', 20000);
    const preS = pre5 ? '' : await sAll([H1, G1, G2]);
    await press(G2);
    const ok5 = await every([H1, G1, G2], s => s.loads === 2 && s.fmt === G && s.status === 'open' && s.code === c6 && s.via === 'peer' && s.members === 3 && s.hosts === 1 && s.st === 't1,t2', 90000);
    const plog = p => ev(p, () => window.__collabLog.filter(e => /peer|host|guest|local|take|join|welcome|close/.test(e.ev)).slice(-10).map(e => e.ev + (e.code ? ' ' + e.code : '') + (e.reason ? ' ' + e.reason : '')));
    check(`reload (5): peer to peer, an order from a guest: host and guests reload into ${G}, one room on the new id with every station (one added just before the press too), one host, no split`,
      !!p5 && !!pre5 && !!ok5, (await sAll([H1, G1, G2])) + ' ' + JSON.stringify({ p5: !!p5, pre5: !!pre5, preS, logs: await Promise.all([H1, G1, G2].map(plog)) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (6)
    // (a) a v135 page in a room with a page of this code (the same FORMAT): it ignores the order
    if (V135 && want(6)) {
      await deploy(V135);
      const srv = http.createServer((req, res) => {   // (the old copy of this code, from another origin: it joins the relay by &relay=)
        const f = path.join(OLD, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
        fs.readFile(f, (err, body) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': /\.html$/.test(f) ? 'text/html' : /\.js$/.test(f) ? 'text/javascript' : /\.json$/.test(f) ? 'application/json' : 'application/octet-stream' }); res.end(body); });
      });
      await new Promise(r => srv.listen(0, '127.0.0.1', r));
      const OP = srv.address().port;   // (a free port, not 8713 as before)
      try {
        const V = await ropen('V', '#airports'), c7 = await room(V, ST);
        const O = await ropen('O', `#airports&s=${c7}&relay=ws://127.0.0.1:${RP}`, { port: OP });
        await every([V, O], s => s.status === 'open' && s.code === c7 && s.st === 't1,t2' && s.members === 2, 30000);
        await press(O);
        const ob = await until2(O, s => s.loads === 2 && s.status === 'open' && s.code === c7, 40000);
        await sleep(2500);
        const vs = await S(V);
        check('reload (6): a v135 page in the room ignores the order (stays, open, not reloaded); the page of this code that pressed it reloads and is back', !!ob && vs.loads === 1 && vs.status === 'open', JSON.stringify({ vs, ob }));
      } finally { await new Promise(r => srv.close(r)); await closeAll(); }
    }
    // (b) two people pressing at once: one order, one reload per device; (c) an order older than 2 minutes: ignored
    if (want(6)) {
    await deploy(NEW);
    const D1 = await ropen('D1', '#airports'), c8 = await room(D1, ST), D2 = await ropen('D2', '#airports&s=' + c8), D3 = await ropen('D3', '#airports&s=' + c8);
    await every([D1, D2, D3], s => s.status === 'open' && s.members === 3, 30000);
    const old = await D3.evaluate(() => [HOST.collab.reloadIn({ n: 'old00001', at: HOST.collab.now() - 180000, by: 'x' }, 'x'), window.__collabLog.filter(e => e.ev === 'room reload skipped').map(e => e.why)]);
    const n0 = rlog.filter(l => l.includes(`${c8} reload to`)).length;
    await Promise.all([D1, D2].map(p => p.evaluate(() => { HOST.collab.roomReload.now('test'); })));   // (not waited for: the other's order may reload it first)
    const ok8 = await every([D1, D2, D3], s => s.loads === 2 && s.status === 'open' && s.code === c8, 60000);
    await sleep(4000);
    const once = await Promise.all([D1, D2, D3].map(S));
    check('reload (6): an order older than 2 minutes is ignored (too old); two people pressing at once: one order (the relay takes the first, 429 for the second), one reload per device',
      old[0] === false && old[1].includes('too old') && !!ok8 && once.every(s => s.loads === 2) && rlog.filter(l => l.includes(`${c8} reload to`)).length - n0 === 1, JSON.stringify({ old, s: await sAll([D1, D2, D3]) }));
    await closeAll();
    // (d) a reload that comes back with a stale shell (its index.html old, as a service worker's cache would give it)
    const E = await ropen('E', '#airports'), c9 = await room(E, ST);
    const [nn] = shellOf(NEW), staleIdx = fs.readFileSync(path.join(NEW, 'index.html'), 'utf8').replace(/shell: \{ n: \d+, id: '[0-9a-f]*'/, `shell: { n: ${+nn - 1}, id: 'ffffffffffffffff'`);
    // (the page's address is the app's root, its index.html dropped: both served stale)
    await E.route(u => /^\/(index\.html)?$/.test(new URL(u).pathname), r => r.fulfill({ status: 200, contentType: 'text/html', body: staleIdx }));
    await press(E);
    const e9 = await until2(E, s => s.loads === 4 && s.status === 'open' && s.code === c9 && s.rr && s.rr.tries === 2 && s.rr.checked, 60000);
    const en = await ev(E, () => [HOST.live.state().note, HOST.shell.id]);
    check('reload (6): a reload that came back with a stale shell (its index.html old) reloads once more, twice at most, then says so (This device could not fetch the new version) and joins the room again',
      !!e9 && en[1] === 'ffffffffffffffff' && /could not fetch the new version/.test(en[0] || ''), JSON.stringify({ e9, en, s: await S(E) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (7)
    if (want(7)) {
    await serving(OLD);
    const Q1 = await ropen('Q1', '#airports'), c7 = await room(Q1, ST);
    await deploy(NEW);
    const q1 = await until2(Q1, s => s.status === 'open' && s.st === 't1,t2', 25000), i7 = await info(c7);
    const mine = J({ f: G, seq: 1, at: Date.now(), keys: { 'st.m1': { v: { story: 'flock', x: 1, z: -3, yaw: 0 }, seq: 1, by: 'mine' } } });
    const N7 = await ropen('N7', '#airports&s=' + c7, { seed: ['collabRoom.' + c7, mine] }), ctx7 = N7.context();
    const n7 = await until2(N7, s => s.status === 'older', 20000);
    await sleep(5000);   // (more tries, each a welcome and a refusal: a mirror would write the room's keys within 2 s of one)
    const copyOf = p => ev(p, c => { try { const o = JSON.parse(localStorage.getItem('collabRoom.' + c) || 'null'); return o && Object.keys(o.keys).sort().join(); } catch (e) { return 'unreadable'; } }, c7);
    const copy7 = await copyOf(N7);
    check('reload (7): a page of the new version refused by the old room right after each welcome (older) keeps its own copy of the room, not the refused room\'s keys',
      !!q1 && !!i7 && i7.version === F && !!n7 && copy7 === 'st.m1', J({ i7: i7 && i7.version, copy7, s: await S(N7) }));
    await Q1.context().close();
    await N7.evaluate(() => { HOST.collab.internals().tries = 0; });
    await deploy(NEW);
    const n7b = await until2(N7, s => s.status === 'open' && s.code === c7, 40000), i7b = await info(c7);
    check('reload (7): the old page gone and the relay restarted (the room lost there), that page brings the room back from its own copy (its station st.m1, nothing of the refused room) on the new version',
      !!n7b && !!i7b && i7b.version === G && !!(i7b.keys || {})['st.m1'] && !(i7b.keys || {})['st.t1'], J({ i7b: i7b && { v: i7b.version, keys: Object.keys(i7b.keys || {}) }, s: await S(N7) }));
    // a camera: the preview camera on a page in the room
    const K7 = await ropen('K7', '#flock&s=' + c7);
    await until2(K7, s => s.status === 'open' && s.code === c7, 20000);
    const k7up = await until(K7, () => typeof HOST !== 'undefined' && !!HOST.renderer && !!HOST.cur && HOST.curKey === 'flock' && !!document.getElementById('btnVR'), null, 60000);
    let pcOn = false;
    for (let k = 0; k < 3 && !pcOn; k++) {   // (the story may still be loading: pcStart says so, and is pressed again)
      await K7.evaluate(() => HOST.collab.previewStart('test'));
      pcOn = await until(K7, () => HOST.collab.previewOn() && !!HOST.session, null, 15000);
    }
    await pending(N7);
    await sleep(2500);   // (N7's copy written: 2 s after the room's last change)
    await N7.close();
    await K7.evaluate(() => { HOST.collab.internals().tries = 0; });
    await deploy(NEW);
    await sleep(9000);   // (the camera's tries after 1, 2 and 4 s: each a 4004)
    const gone7 = await info(c7), k7 = await S(K7);
    check('reload (7): a camera (the preview camera) alone in the room when the relay restarted never brings it back: no room there 9 s later, its note says it waits for a device in the room',
      pcOn && !!gone7 && gone7.status === 404 && /this camera waits for a device in the room/.test(k7.note), J({ k7up, pcOn, gone7, k7, log: await ev(K7, () => (window.__collabLog || []).filter(e => /preview|revive/.test(e.ev)).map(e => JSON.stringify(e)).slice(-8)) }));
    const N7b = await ctx7.newPage();
    N7b.on('pageerror', e => errors.push('reload N7b: ' + (e.stack || e.message)));
    await N7b.goto(`http://127.0.0.1:${RP}/index.html#airports&s=${c7}`, { timeout: 90000 });
    const back7 = await every([N7b, K7], s => s.status === 'open' && s.code === c7, 45000), i7c = await info(c7);
    check('reload (7): a page with a copy brings the room back (its station), and the waiting camera is in it again',
      !!back7 && !!i7c && !!(i7c.keys || {})['st.m1'], J({ i7c: i7c && Object.keys(i7c.keys || {}), s: await sAll([N7b, K7]) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (11)
    // the order's lines in the log a headset sends to the relay (v383: they passed the order's id as n over the line's
    // number, so upload(), which sends the lines past the last number sent, never sent them). The headset presses Update
    // the room itself, a test hook stands in for its reload, and its session's end sends the log at once; the relay's
    // answer is the test's (this round's relay keeps no logs)
    if (want(11)) {
    await serving(NEW);
    const A = await ropen('A', '#airports'), c11 = await room(A, ST), H = await ropen('H', '#airports&s=' + c11);
    await until2(H, s => s.status === 'open' && s.code === c11 && s.st === 't1,t2', 20000);
    await until(H, () => !!HOST.renderer && !!HOST.cur && HOST.curKey === 'airports' && HOST.collab.internals().ready, null, 60000);
    const ups = [];
    await H.route(/\/api\/log(\?|$)/, r => { try { ups.push(JSON.parse(r.request().postData() || 'null')); } catch (e) { ups.push(null); } return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
    for (const p of [A, H]) await p.evaluate(() => { window.__rl11 = []; HOST.collab.reloadTest(v => window.__rl11.push(v && v.n)); });
    await xrInstall(H, xrOpts);
    await H.evaluate(() => { window.__xr.begin(); });
    await frames(H, 500);
    const sent = await press(H);
    const heard = await until(H, () => window.__rl11.length > 0, null, 30000);
    await H.evaluate(() => window.__xr.end());
    const id = await H.evaluate(() => window.__rl11[0] || '');
    const mine = await H.evaluate(() => window.__collabLog.filter(e => /^room reload/.test(e.ev)).map(e => ({ ev: e.ev, n: e.n, order: e.order })));
    let got = [];
    for (let k = 0; k < 40; k++) { got = ups.filter(Boolean).flatMap(b => b.entries || []); if (mine.length && mine.every(m => got.some(e => e.n === m.n && e.ev === m.ev))) break; await sleep(250); }
    const ord = got.filter(e => /^room reload/.test(e.ev)).map(e => ({ ev: e.ev, n: e.n, order: e.order })), ns = got.map(e => e.n);
    const rising = ns.length > 0 && ns.every((n, i) => typeof n === 'number' && (!i || n > ns[i - 1]));
    check('reload (11): a headset\'s own order: its lines (room reload asked, room reload, room reload now) are in the log it sends to the relay, each with its number and the order\'s id as order; the numbers of all it sent only rise',
      sent === true && heard && !!id && ['room reload asked', 'room reload', 'room reload now'].every(ev => ord.some(e => e.ev === ev && typeof e.n === 'number' && e.order === id)) && rising,
      J({ sent, heard, id, mine, ord, posts: ups.length, entries: ns.length, rising, bad: ns.filter((n, i) => typeof n !== 'number' || (i && n <= ns[i - 1])).slice(0, 5) }));
    await closeAll();
    }
    // ------------------------------------------------------------------ (8) (9) (10)
    // the wait for a busy studio (the small faults, plan row MR, row 6): a page in the studio waits while it is busy, 30 s at
    // most, before it obeys Update the room. A relay of its own (--scenes: a copy of the generated test scene only); every
    // case two pages in a room of its own, a story page (A, the presser) and a studio page (S); the reload seen through
    // HOST.collab.reloadTest, never done. The true busy state: an upload whose sending to the relay a route of the test holds
    // back (UP.busy, one of the studio's busy() states), let through when the case says
    if (want(8) || want(9) || want(10)) {
      const SCB = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-busy-'));
      fs.cpSync(path.join(root, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(SCB, 'test'), { recursive: true });
      const RB = await relayOn(['--static', '.', '--scenes', SCB, '--quiet'], {});
      // (each page's room reload lines, by its own clock; __rlGo: what reloadTest was handed, when)
      const rlines = p => ev(p, () => window.__collabLog.filter(e => /^room reload/.test(e.ev)).map(e => ({ ev: e.ev, t: e.t, in: e.in, order: e.order })));
      const watchRl = p => ev(p, () => { window.__rlGo = null; HOST.collab.reloadTest(v => { window.__rlGo = { t: Math.round(performance.now()), n: v.n }; }); return true; });
      const lineOf = (L, ev) => (L || []).find(e => e.ev === ev) || null;
      const busyOf = p => ev(p, () => !!(HOST.cur && HOST.cur.busy && HOST.cur.busy()));
      // two pages in a fresh room: A on a story, S in the studio with the relay's scenes listed and New scene allowed there
      const busyPair = async tag => {
        const A = await ropen('A' + tag, '#airports', { port: RB.port });
        const code = await room(A, [['st.b1', { story: 'airports', x: 0, z: -2, yaw: 0 }]]);
        const S = await ropen('S' + tag, '#studio&scene=test&s=' + code, { port: RB.port });
        const inRoom = !!await until2(S, s => s.status === 'open' && s.code === code, 20000);
        const up = await until(S, () => HOST.curKey === 'studio' && !!HOST.cur && HOST.cur.peek(`SRC.state === 'ok' && SRC.kind === 'relay' && canMake()`), null, 60000);
        for (const p of [A, S]) await watchRl(p);
        return { A, S, code, ok: inRoom && up };
      };
      // an upload on S (tone.wav of the test scene into the scene test, through its Upload pane) whose sending to the relay
      // the test holds back (every request but a GET under /api/scenes/test/): resolves once S says it is busy (UP.busy, one
      // of the studio's busy() states); held.go() lets it through
      const holdBusy = async S => {
        const held = { rs: [], n: 0, open: false, go: async () => { held.open = true; for (const r of held.rs.splice(0)) await r.continue().catch(() => {}); } };
        await S.route(u => new URL(u).pathname.startsWith('/api/scenes/test/'), r => { if (r.request().method() !== 'GET' && !held.open) { held.n++; held.rs.push(r); } else r.continue().catch(() => {}); });
        await S.evaluate(() => HOST.cur.peek(`(APP.mode !== 'explore' && APP.enterExplore(), pickTab('upload'), upPick('test'), 0)`));
        await until(S, () => HOST.cur.peek(`UP.scene === 'test' && !!UP.have && !!document.querySelector('#stuFiles')`), null, 10000);
        await S.setInputFiles('#stuFiles', [path.join(root, 'tools', 'studio', 'test', 'scenes', 'test', 'tone.wav')]);
        const planned = await until(S, () => HOST.cur.peek(`!UP.planning && UP.rows.length === 1`), null, 20000);
        await S.evaluate(() => HOST.cur.peek('(upRun(), 0)'));
        const on = await until(S, () => !!(HOST.cur.busy() && HOST.cur.peek('UP.busy')), null, 10000);
        for (let k = 0; k < 50 && !held.rs.length; k++) await sleep(100);
        const why = await S.evaluate(() => HOST.cur.peek(`[UP.busy, UP.note, UP.rows.map(r => r.state + ' ' + r.msg).join(), HOST.cur.busy()]`));
        return Object.assign(held, { on: planned && on && held.rs.length > 0, why });
      };
      // a page's room reload line, waited for (up to ms)
      const lineSoon = async (p, ev, ms) => { const t0 = Date.now(); let L = null; while (Date.now() - t0 < ms) { L = await rlines(p); if (lineOf(L, ev)) return L; await sleep(200); } return L; };
      try {
        if (want(8)) {
          const { A, S, ok } = await busyPair('8');
          const held = await holdBusy(S);
          await press(A);
          const L0 = await lineSoon(S, 'room reload', 10000), r0 = lineOf(L0, 'room reload');
          // (held 4 s past the page's own wait: no room reload now meanwhile)
          await sleep((r0 ? r0.in : 0) + 4000);
          const L1 = await rlines(S), still = await busyOf(S), early = lineOf(L1, 'room reload now');
          // (when busy() turns false, by the page's own clock: looked at every 10 ms from just before the release)
          const tRel = await ev(S, () => { window.__free = 0; const i = setInterval(() => { if (!HOST.cur.busy()) { window.__free = Math.round(performance.now()); clearInterval(i); } }, 10); return Math.round(performance.now()); });
          await held.go();
          for (let k = 0; k < 100 && !(await ev(S, () => window.__free)); k++) await sleep(50);
          const tFree = await ev(S, () => window.__free);
          const L2 = await lineSoon(S, 'room reload now', 10000), r2 = lineOf(L2, 'room reload now'), go = await ev(S, () => window.__rlGo);
          const dFree = r2 && tFree ? r2.t - tFree : null, dRel = r2 ? r2.t - tRel : null;
          check(`reload (8): a studio page REALLY busy (an upload, its sending held by the test) logs room reload at once (wait ${r0 && r0.in} ms) and still waits ${r0 ? r0.in + 4000 : '?'} ms later; let through, room reload now ${dRel} ms after the release, ${dFree} ms after busy() turned false (at most 2000 ms: one poll of 500 ms, and a page drawing in software is slow to its timers here), and it reloads (reloadTest)`,
            ok && held.on && !!r0 && still && !early && !!r2 && !!go && go.n === r2.order && dFree !== null && dFree >= -15 && dFree <= 2000 && dRel <= 6000,
            J({ ok, held: held.on, sends: held.n, why: held.why, r0, still, early, tRel, tFree, r2, go, L2 }));
          await closeAll();
        }
        if (want(9)) {
          const { A, S, ok } = await busyPair('9');
          const held = await holdBusy(S);
          await press(A);
          const L0 = await lineSoon(S, 'room reload', 10000), r0 = lineOf(L0, 'room reload');
          const L1 = await lineSoon(S, 'room reload now', 45000), r1 = lineOf(L1, 'room reload now'), go = await ev(S, () => window.__rlGo), still = await busyOf(S);
          // (from the end of its own wait, r0.in after the room reload line, to room reload now: 60 polls of 500 ms)
          const waited = r0 && r1 ? r1.t - r0.t - r0.in : null;
          check(`reload (9): a studio page busy for good (an upload whose sending is never answered) waits ${waited} ms past its own wait (${r0 && r0.in} ms) and then reloads all the same (between 28 and 36 s: 60 polls of 500 ms), still busy`,
            ok && held.on && !!r0 && !!r1 && waited >= 28000 && waited <= 36000 && !!go && go.n === r1.order && still, J({ ok, held: held.on, why: held.why, r0, r1, waited, go, still }));
          await held.go();
          await closeAll();
        }
        if (want(10)) {
          const { A, S, ok } = await busyPair('10');
          const idle = !(await busyOf(S)), story = await ev(A, () => HOST.curKey + ' ' + typeof (HOST.cur && HOST.cur.busy));
          await press(A);
          const LS = await lineSoon(S, 'room reload now', 20000), LA = await lineSoon(A, 'room reload now', 20000);
          const d = L => { const a = lineOf(L, 'room reload'), b = lineOf(L, 'room reload now'); return a && b ? b.t - a.t - a.in : null; };
          const dS = d(LS), dA = d(LA), gos = await Promise.all([A, S].map(p => ev(p, () => window.__rlGo)));
          check(`reload (10): the control: a story page (${story}: no busy) and a studio page not busy each reload at once after their own wait (${dA} and ${dS} ms past it, at most 3000 ms: a page drawing in software is slow to its timers here, a busy wait is 30 s)`,
            ok && idle && /^airports undefined$/.test(story) && dS !== null && dA !== null && dS >= -5 && dS <= 3000 && dA >= -5 && dA <= 3000 && gos.every(g => !!g), J({ ok, idle, story, LS, LA, gos }));
          await closeAll();
        }
      } finally {
        await closeAll();
        await relayOff(RB);
        fs.rmSync(SCB, { recursive: true, force: true });
      }
    }
  } finally {
    await closeAll();
    await unserve();
    fs.rmSync(T, { recursive: true, force: true });
  }
}
// -------------------------- rooms across updates and Update the room (a relay of its own, restarted as a deploy) --
def('reloadRound', { flag: 'reload', about: 'only rooms across updates and Update the room: reloadRound, a relay of its own on a free port (main)', main: true, stories: false, options: [['--cases <a,b>', 'with --reload: only those of its eleven cases']] }, () => reloadRound());
