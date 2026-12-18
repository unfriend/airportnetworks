// --smallworld only the studio's networks shared (smallWorldRound, Small World, v259, also in the main run after the
// behaviours: a relay of its own with --scenes; two pretend headsets and a page at a studio circle: one referee, a thread
// it alone writes, a game on every device alike, the referee's hand-over, a late joiner, Forget from the page);
import path from 'path';
import fs from 'fs';
import os from 'os';
import { browser, check, def, errors, ready, relayOff, relayOn, root, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, goRoom, walk, xrInstall } from './kit.mjs';
// ---- networks shared (smallWorldRound, Small World, v259; --smallworld runs only it, also in the main run after the
// studio's behaviours; docs/agents/studio.md "Networks"): a relay of its own with --scenes on a copy of the test scene
// alone, a studio circle at the room's origin facing -z (its scene's frame the room's), two pretend headsets in it and a page
// following it. A network put in on the page (no arch: everyone at the circle is in; one stand-in, fill 3; a weave of 60 s)
// with its stone: every device names the same referee (the lower member id of the two headsets; a page never counts) and the
// same nodes; the two headsets standing 0.8 m apart get a thread that only the referee writes; the page presses the stone:
// game 1 on every device, the same phase and board words at the same room moments, the thread again a hold after the weave
// began (its moment exact); the referee leaves the room: the other headset takes over (the page agrees) and writes the next
// thread, by the stand-in; a page joining late sees the same outcome and words; Forget on the page (not the referee) clears
// the threads everywhere and they stay cleared. The outcome lives only in the station's state (nr.<id>), no key of its own
async function smallWorldRound() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-smallworld-'));
  fs.cpSync(path.join(root, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(tmp, 'test'), { recursive: true });
  const pages = [];
  let R = null;
  const sopen = async (url, name, size) => {
    const ctx = await browser.newContext({ viewport: size || { width: 640, height: 400 } });
    await ctx.addInitScript(n => { try { localStorage.setItem('collabName', n); } catch (e) { /* storage blocked */ } }, name);
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('small world round: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|WebSocket connection/.test(m.text())) errors.push('small world round: ' + m.text()); });
    await p.goto(url, { timeout: 90000 });
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(p);
    return p;
  };
  const sp = (p, s) => p.evaluate(s => HOST.cur.peek(s), s);
  const sUntil = (p, s, ms) => until(p, s => { try { return !!HOST.cur.peek(s); } catch (e) { return false; } }, s, ms || 10000);
  try {
    R = await relayOn(['--static', '.', '--scenes', tmp, '--scenes-readonly', '--quiet'], {});
    const sb = `http://127.0.0.1:${R.port}/`;
    const A = await sopen(sb + 'index.html#stories', 'Pia');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code);
    const sid = await A.evaluate(() => HOST.collab.add('studio', { x: 0, z: 0, yaw: 0 }));
    await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
    const H1 = await sopen(sb + 'index.html#s=' + rc, 'Hana', { width: 320, height: 200 }), H2 = await sopen(sb + 'index.html#s=' + rc, 'Ivo', { width: 320, height: 200 });
    for (const p of [H1, H2]) { await until(p, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.stations().length === 1, rc, 20000); await ready(p, 'airports'); }
    // both headsets lined up through the shared space (as in the main run), each at its own spot off its origin (SPOTS)
    const aId = await A.evaluate(() => HOST.collab.id);
    await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
    await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
    for (const [H, head] of [[H1, [-1, 1.6, 2, 0.4]], [H2, [1, 1.6, 2, -0.4]]]) {
      await H.evaluate(() => HOST.room.sharedAlign(true));
      await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head });
      await H.evaluate(() => window.__xr.begin());
    }
    await Promise.all([frames(H1, 400), frames(H2, 400)]);
    for (const H of [H1, H2]) await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    await alignedAll([H1, H2]);
    const st = await A.evaluate(id => HOST.collab.station(id), sid);
    const al = (await H1.evaluate(() => HOST.room.aligned)) && (await H2.evaluate(() => HOST.room.aligned));
    const in1 = await walk(H1, st, 'studio', 0, 90000), in2 = await walk(H2, st, 'studio', 0, 90000);
    await A.evaluate(id => HOST.collab.follow(id), sid);
    await ready(A, 'studio', 90000);
    const loaded = [];
    for (const p of [A, H1, H2]) loaded.push(await sUntil(p, `STU.scene === 'test' && STUDIO.ready() && atStation()`, 90000));
    const [id1, id2] = [await H1.evaluate(() => HOST.collab.id), await H2.evaluate(() => HOST.collab.id)];
    const ref = id1 < id2 ? id1 : id2, oth = ref === id1 ? id2 : id1, HR = ref === id1 ? H1 : H2, HO = ref === id1 ? H2 : H1;
    check('small world: two pretend headsets stand in a studio circle at the room\'s origin and a page follows it, the test scene open on all three', !!sid && al && in1 && in2 && loaded.every(Boolean), JSON.stringify({ sid, al, in1, in2, loaded }));
    // the headsets 3 m apart; the network, its stand-in and its stone put in on the page
    await Promise.all([goRoom(H1, -1.5, 1.6, 0.5, 0), goRoom(H2, 1.5, 1.6, 0.5, 0)]);
    await sp(A, `(putItem('kpr001', 'p', norm('p', { name: 'Keeper', shape: 'cylinder', p: [0, 0.6, -2.5], size: [0.3, 1.2, 0.3] })),
      putItem('stn001', 'p', norm('p', { name: 'Stone', shape: 'cylinder', p: [2.5, 0.25, -2.5], size: [0.6, 0.5, 0.6], press: { do: [{ on: 'stn001', what: 'motion', how: 'once' }] }, motion: { kind: 'pulse', speed: 60, amount: 0.1, axis: 'y', start: 'always' } })),
      putItem('net001', 'n', norm('n', { name: 'Small World', fill: 3, weave: 60, nodes: ['kpr001'], start: 'stn001' }, 'net001')), 0)`);
    let all = [A, H1, H2], names = ['page', 'H1', 'H2'];
    // what each device says of the network: its referee, nodes (sorted), threads, the outcome, the phase and its writes
    const info = L => Promise.all((L || all).map(p => sp(p, `(() => { const s = STUDIO.net('net001'); return s && { ref: s.referee, nodes: s.nodes.map(n => n.id).sort().join(), links: s.links.map(l => l[0] + ' ' + l[1]).join(), out: JSON.stringify(s.out), phase: s.phase, writes: NET.log.filter(x => x[0] === 'write').length }; })()`)));
    // frames on the headsets still here, the page drawing by itself, until want(info) or ms
    const waitFor = async (want, ms, L, hs) => { const t0 = Date.now(); let I; do { await Promise.all((hs || [H1, H2]).map(h => frames(h, 400)).concat([sleep(400)])); I = await info(L); } while (!want(I) && Date.now() - t0 < ms); return I; };
    const say = I => JSON.stringify(I.map((x, k) => [names[k], x && [x.ref === id1 ? 'H1' : x.ref === id2 ? 'H2' : x.ref, x.nodes, x.links, x.phase, x.writes]]));
    const pair = (a, b) => (a < b ? a + ' ' + b : b + ' ' + a), NODES = ['@' + id1, '@' + id2, 'kpr001'].sort().join();

    // ---- the referee: the lower member id of the two headsets on every device (the page never one), the same nodes
    const r1 = await waitFor(I => I.every(x => x && x.ref === ref && x.nodes === NODES), 40000);
    check('small world: every device names the same referee (the lower member id of the two headsets, never the page) and the same nodes (both people and the stand-in)', r1.every(x => x && x.ref === ref && x.nodes === NODES), say(r1));
    await Promise.all(all.map(p => sp(p, '(NET.log.length = 0, 0)')));
    // ---- a thread: the two 0.8 m apart; only the referee writes it, every device has the same outcome
    await Promise.all([goRoom(H1, -0.4, 1.6, 0.5, 0), goRoom(H2, 0.4, 1.6, 0.5, 0)]);
    const t1 = await waitFor(I => I.every(x => x && x.links === pair('@' + id1, '@' + id2)), 30000);
    const same = I => I.every(x => x && x.out === I[0].out);
    const wr = all.map((p, k) => t1[k] && t1[k].writes);
    check('small world: the two standing 0.8 m apart get a thread on every device, the same outcome everywhere, written by the referee alone', t1.every(x => x && x.links === pair('@' + id1, '@' + id2)) && same(t1) && wr[all.indexOf(HR)] > 0 && wr[all.indexOf(HO)] === 0 && wr[0] === 0, say(t1));

    // ---- a game: the page presses the stone; game 1 everywhere, its start the press's, the same phase and words at the same
    // room moments; the thread cleared and back a hold after the weave began (the two stood together all along)
    await sp(A, `(pressFire('stn001'), 0)`);
    const g1 = await waitFor(I => I.every(x => x && x.out && JSON.parse(x.out).g === 1), 30000);
    const at = g1[0] && g1[0].out && JSON.parse(g1[0].out).at;
    const words = await Promise.all(all.map(p => sp(p, `[${at} + 500, ${at} + 2500, ${at} + 5000, ${at} + 40000].map(T => netPhase(netDerive(netRec('net001')), T) + ': ' + netBoard('net001', T).lines.join(' / '))`)));
    // (the weave's "{n} colours left." is the room's island count when the words are read: 3 before the thread is back, 2
    // after, so the count is matched, not fixed; every device must still say the same)
    const w0 = ['count: 3', 'count: 1', /^weave: WEAVE \/ Get the whole room into one colour\. \/ \d colours left\. \/ 0:58$/, /^weave: WEAVE \/ Get the whole room into one colour\. \/ \d colours left\. \/ 0:23$/];
    const wOk = w => Array.isArray(w) && w.length === w0.length && w.every((s, k) => typeof w0[k] === 'string' ? s === w0[k] : w0[k].test(s));
    check('small world: the page\'s press starts game 1 on every device at the press\'s moment, the same phase and board words at the same room moments', !!at && g1.every(x => x && x.out && JSON.parse(x.out).g === 1 && JSON.parse(x.out).at === at) && words.every(w => wOk(w) && JSON.stringify(w) === JSON.stringify(words[0])), say(g1) + ' ' + JSON.stringify(words));
    const t2 = await waitFor(I => I.every(x => x && x.links === pair('@' + id1, '@' + id2) && JSON.parse(x.out).g === 1), 30000);
    const lt = t2.map(x => x && x.out && (JSON.parse(x.out).links[0] || [])[2]);
    check('small world: the thread again a hold after the weave began (its moment the game\'s start + 4.5 s on every device)', lt.every(t => t === at + 4500), JSON.stringify(lt) + ' at ' + at);

    // ---- the referee leaves the room: the other headset takes over (the page agrees) and writes the next thread, by the
    // stand-in
    await Promise.all(all.map(p => sp(p, '(NET.log.length = 0, 0)')));
    await HR.evaluate(() => HOST.collab.leave());
    all = [A, HO]; names = ['page', ref === id1 ? 'H2' : 'H1'];
    const h1 = await waitFor(I => I.every(x => x && x.ref === oth), 30000, all, [HO]);
    check('small world: the referee leaves the room: the other headset is the referee on itself and on the page', h1.every(x => x && x.ref === oth), say(h1));
    await goRoom(HO, 0, 1.6, -2, 0);
    const h2 = await waitFor(I => I.every(x => x && x.links.split(',').includes(pair('@' + oth, 'kpr001'))), 30000, all, [HO]);
    check('small world: the new referee writes the next thread (by the stand-in), the page has it', h2.every(x => x && x.links.split(',').includes(pair('@' + oth, 'kpr001'))) && h2[1].writes > 0 && h2[0].writes === 0 && same(h2), say(h2));

    // ---- a page joining late sees the same outcome and the same words at the same room moments
    const L = await sopen(sb + 'index.html#s=' + rc, 'Lea');
    await until(L, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.stations().length === 1, rc, 20000);
    await L.evaluate(id => HOST.collab.follow(id), sid);
    await ready(L, 'studio', 90000);
    const lok = await sUntil(L, `STU.scene === 'test' && STUDIO.ready() && !!STUDIO.net('net001')`, 90000);
    all = [A, HO, L]; names.push('late');
    const l1 = await waitFor(I => I.every(x => x && x.out === I[0].out), 20000, all, [HO]);
    // (a page without the network says so, and the check fails, rather than the round throwing: 8 December 2026)
    const lw = await Promise.all(all.map(p => sp(p, `netRec('net001') ? [${at} + 5000, ${at} + 30000, Math.round(netClock())].map(T => netPhase(netDerive(netRec('net001')), T) + ': ' + netBoard('net001', T).lines.join(' / ')).slice(0, 2) : 'no network on this page'`)));
    check('small world: a page joining late sees the same outcome (nodes, threads, game) and the same phase and words at the same room moments', lok && same(l1) && JSON.parse(l1[2].out).g === 1 && lw.every(w => JSON.stringify(w) === JSON.stringify(lw[0])), say(l1) + ' ' + JSON.stringify(lw));

    // ---- Forget on the page (not the referee): the headset first walks away from the stand-in; the threads cleared on every
    // device and staying so
    await goRoom(HO, 2, 1.6, 1.5, 0);
    await Promise.all([frames(HO, 1500), sleep(1500)]);
    const fok = await sp(A, `STUDIO.netForget('net001')`);
    const f1 = await waitFor(I => I.every(x => x && x.out && JSON.parse(x.out).links.length === 0 && JSON.parse(x.out).at === 0), 20000, all, [HO]);
    await Promise.all([frames(HO, 3000), sleep(3000)]);
    const f2 = await info(all);
    check('small world: Forget on the page clears the threads and the game on every device, and they stay cleared', fok === true && f1.every(x => x && JSON.parse(x.out).links.length === 0 && JSON.parse(x.out).at === 0) && f2.every(x => x && x.links === '' && x.phase === 'idle') && same(f2), say(f1) + ' ' + say(f2));
    // the room: the outcome only in the station's state
    const keys = (await (await fetch(sb + 'api/rooms/' + rc)).json()).keys, x = keys['st.' + sid + '.x'] && keys['st.' + sid + '.x'].v;
    check('small world: the outcome is in the station\'s state (nr.net001) and nowhere else in the room\'s keys', !!x && !!x['nr.net001'] && !Object.keys(keys).some(k => /^nr|links/.test(k)), JSON.stringify(Object.keys(keys)));
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(R);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
// ------------------------------ the studio's networks shared, Small World (a relay of its own, with --scenes) --
def('smallWorldRound', { flag: 'smallworld', about: 'only the studio\'s networks shared (Small World): smallWorldRound, a relay of its own with --scenes (main)', main: true, stories: false }, () => smallWorldRound());
