// The headset bench's endpoints (--bench; tools/bench/SPEC.md 4, relay/bench.mjs): /api/bench/... and the overlay's
// /api/overlay/... (--bench-overlay), a family of the relay's API (relay/README.md, "The relay's files"). Its state is made
// by makeBenchApi(ctx), called once by relay/server.mjs; nothing runs on import. ctx: the server's options and helpers
// (relay/server.mjs, where the families are made). The pure rules stay in relay/bench.mjs, which laptop tools import.
import crypto from 'node:crypto';
import path from 'node:path';
import { MAX_JOB, MAX_JOBS, MAX_QUEUED, MAX_BYTES, MAX_HEADS, MAX_POLLS, MAX_HELLO, MAX_PROGRESS, MAX_RESULT, MAX_PIC, MAX_PICS, MAX_ADB, MAX_DEVSHOT, MAX_DEVSHOTS, BENCH_DIR, ENDED, HS as BENCH_HS,
  parseJob, parseHello, parseProgress, parseResult, parseAdb, summary as benchSummary, fits as benchFits, order as benchOrder, prune as benchPrune, picName, devshotName,
  benchFolderStore, benchR2Store, benchMemoryStore, benchJobs, KINDS as BENCH_KINDS, HELPER_NAME as BENCH_NAME, parseCare as benchCare, MAIN_HOSTS, parseBenchRoom, lost as benchLost, LOST_WHY as BENCH_LOST_WHY,
  LOST_MS as BENCH_LOST_MS, GID as BENCH_GID, GROUP_MAX, MAX_LOOK, parseGroup, parseArrive,
  MAX_SYSRAW, MAX_SYSNAMES, KEEP_SYSRAW, sysrawName, isGzip, sysrawPrune, parsePreflight, mergePreflight, MAX_PREFLIGHT, PREFLIGHT_ID, PREFLIGHT_FILE,
  SYSRAW_ALL, SYSRAW_MEM, MAX_SYSTEXT, MAX_SYSNAMESTEXT, gzipCheck, OVERVIEW_GAP } from '../bench.mjs';
import { R2Error } from '../r2.mjs';
import { makeOverlay } from '../overlay.mjs';
import { NOTE_ID, newId } from '../notes.mjs';
import { json, noStore, answerEarly, smallBody, binBody, sendBytes, makeRouter, NEXT } from '../http.mjs';

export function makeBenchApi(ctx) {
  const { auth, OPT, TOKEN, LIM, log, tally, clientOf, originAllowed, rooms, makeRoom, wasBench, benchLive, BENCH_ROOMS, MAX_ROOMS, canCreate, created, wait, tooMany,
    NOTES, NOTES_DIR, R2C, RX, SCENES, REAL, fingerprint, TYPES, storeSays } = ctx;
  // ---- the headset bench (--bench; tools/bench/SPEC.md 4, relay/bench.mjs): the cloud posts jobs, a page in bench mode asks for
  // them by long poll (GET /api/bench/next, its heartbeat too) and posts its progress, result and pictures; the adb helper
  // asks for its own jobs and attaches its frame statistics and device screenshots. Kept beside the notes (.notes/.bench/),
  // in memory when the relay keeps none. A headset (its id, phase and last report) and the helper's last ask live in memory
  // only. Log lines say ids, states, counts of steps and ms; never a step's fields, a result, a report or the password
  const BENCH_SCRIPTS = !!(OPT.bench && OPT['bench-scripts']);
  const BENCH = !OPT.bench ? null : benchJobs(!NOTES ? benchMemoryStore() : NOTES_DIR ? benchFolderStore(path.join(NOTES_DIR, BENCH_DIR)) : R2C ? benchR2Store(RX, R2C.prefix + '.notes/' + BENCH_DIR + '/') : benchFolderStore(path.join(SCENES, '.notes', BENCH_DIR)));
  const BH = { heads: new Map(), adb: new Map(), waiters: new Set(), polls: 0, timer: null, ovAt: new Map() };   // (ovAt: the last overview job asked for each headset, HO)
  // (--bench-overlay, tools/bench/SPEC.md 22: a package's uncommitted files for a page in bench mode, in memory only; the
  // checkout the relay serves is its base)
  const OVERLAY = OPT.bench && OPT['bench-overlay'] ? makeOverlay({ root: REAL || path.resolve('.'), log, fingerprint, typeOf: f => TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' }) : null;
  async function overlayApi(req, res, url) {
    if (!OVERLAY) return answerEarly(req, res, 404, { error: 'this relay has no overlay' });
    if (!TOKEN && req.headers.origin !== undefined && !originAllowed(req.headers.origin, req)) return answerEarly(req, res, 403, { error: 'origin not allowed: only the relay\'s own pages may use the overlay' });
    try {
      await OVERLAY.api(req, res, url, { json: (r, st, o, extra) => json(r, st, o, { ...noStore, ...(extra || {}) }), body: (rq, rs, max, error) => binBody(rq, rs, max, error) });
    } catch (err) {
      log('overlay: error (' + (err.code || err.message) + ')');
      if (!res.headersSent) json(res, 500, { error: 'cannot read or write the overlay' });
    }
  }
  const benchWake = () => { for (const w of [...BH.waiters]) w(); };
  // queued past its ttl, or running past its limit and a minute with no word from the headset: expired
  async function benchSweep() {
    const now = Date.now();
    // (the headsets and helpers not heard from in ten minutes are forgotten: GET /api/bench shows only those heard since)
    for (const [k, h] of BH.heads) if (now - h.seen > 600000) BH.heads.delete(k);
    for (const [k, a] of BH.adb) if (now - a.seen > 600000) BH.adb.delete(k);
    if (OVERLAY) OVERLAY.sweep(now);
    // (ended jobs past their fortnight, or past the jobs' bytes, are deleted with their pictures)
    await benchDrop(benchPrune(await BENCH.list(), now).ids);
    // (SPEC 40.1: the raw system traces past their 7 days, or past their own bytes, deleted; looked at once a minute)
    if (now - (BH.sysAt || 0) > 60000) { BH.sysAt = now; await benchOne(async () => sysrawDrop(sysrawPrune(await BENCH.list(), Date.now(), 0, null, SYSRAW_CAP))); }
    for (const r of await BENCH.list()) {
      let why = '';
      if (r.state === 'queued' && now - r.at > r.ttl * 1000) why = `not taken within ${r.ttl} s`;
      else if (r.state === 'running' && now - Math.max(r.taken || 0, (r.progress && r.progress.at) || 0) > (r.limit + 60) * 1000) why = 'no word from the headset';
      if (!why) continue;
      const u = await BENCH.update(r.id, x => { if (x.state !== r.state) return false; x.state = 'expired'; x.why = why; x.ended = now; });
      if (u && u.state === 'expired') { log(`bench job ${r.id} expired ${now - r.at}`); benchWake(); }
    }
    // (L4, SPEC 37.2: a group's sync points are forgotten ten minutes after its last member ended, or once its jobs are gone)
    for (const gid of [...BG.keys()]) {
      const recs = (await BENCH.list()).filter(r => r.group && r.group.id === gid);
      if (!recs.length || recs.every(r => ENDED.has(r.state) && now - (r.ended || r.at) > 600000)) BG.delete(gid);
    }
  }
  let BENCH_Q = Promise.resolve();
  const benchOne = f => { const p = BENCH_Q.then(f); BENCH_Q = p.catch(() => {}); return p; };
  async function benchDrop(ids) {
    for (const id of ids) { await BENCH.del(id); log(`bench job ${id} deleted (old)`); }
  }
  // a headset's or helper's last word, in a table of at most MAX_HEADS (the one heard from longest ago makes room)
  function benchRoom(map, key, seen) {
    if (map.has(key) || map.size < MAX_HEADS) return;
    let old = null, t = Infinity;
    for (const [k, v] of map) { const s = seen(v); if (s < t) { t = s; old = k; } }
    if (old !== null) map.delete(old);
  }
  // (the helpers by their page's id and their kind together, SPEC 26.3: two helpers still asking as adb, a Quest's and a phone's,
  // are both kept; L3, SPEC 36.4: and by their name, so several named helpers still asking as adb are each listed; a name is
  // kept once, its newest ask dropping the same name's other entries: a helper that has read its page's id since, or whose
  // page's id changed, is listed beside that page alone, never still as adb or beside the old page)
  // (L5, SPEC 39.4: care, the helper's last fleet care numbers, kept from its newest ask that sent any; HO fix, SPEC 41.5: held is
  // said with every ask while the helper holds its reopen, so a new ask without it ends it, even one that keeps the last numbers
  // (care null: parseCare found none); the same ask's long poll seen again (care not given) keeps it)
  const benchHelper = (hs, kind, t, name, care) => {
    const k = hs + ' ' + kind + (name ? ' ' + name : ''), prev = BH.adb.get(k);
    if (name) for (const [k2, v] of BH.adb) if (k2 !== k && v.name === name) BH.adb.delete(k2);
    const kept = !care && prev && prev.care ? Object.assign({}, prev.care) : null;
    if (kept && care === null) delete kept.held;
    const c = care ? Object.assign({ at: t }, care) : kept;
    benchRoom(BH.adb, k, v => v.seen); BH.adb.set(k, Object.assign({ hs, kind, seen: t }, name ? { name } : {}, c ? { care: c } : {}));
  };
  // a JSON body: its limit and the words past it (lim, a route's body), read and parsed (benchJson; parsed: a body the router
  // read), undefined when answered (413, 400)
  const lim = (max, what) => ({ max, error: `${what} is at most ${max >= 1 << 20 ? (max >> 20) + ' MB' : (max >> 10) + ' KB'}` });
  const parsed = (res, text) => { try { return JSON.parse(text); } catch { json(res, 400, { error: 'the body is not JSON' }); return undefined; } };
  const benchJson = async (req, res, max, what) => {
    const text = await smallBody(req, res, max, lim(max, what).error);
    if (text === null) return undefined;
    return parsed(res, text);
  };
  const noOf = (req, res) => (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  function benchSeen(hs, o) {
    const now = Date.now(), h = BH.heads.get(hs) || { hs, seen: 0, phase: '', why: '', xr: '', job: '', report: null };
    if (!h.seen || now - h.seen > 600000) log(`bench ${hs} listening`);
    benchRoom(BH.heads, hs, v => v.seen);
    h.seen = now;
    Object.assign(h, o);
    BH.heads.set(hs, h);
    return h;
  }
  // POST /api/bench/rooms { hs, version, avoid? } (tools/bench/SPEC.md 32.1): a shared room for the page in bench mode that
  // asks, made on this relay and marked as the bench's (r.bench): in no list, gone --bench-expire after it empties, at most
  // BENCH_ROOMS at once. Its code is in the answer only, never in a log line but the ordinary 'created' one. Never on the main
  // site's relay, whatever it was started with: by the host the request was sent to (Host, X-Forwarded-Host) and its Origin
  const bareHost = h => { const t = String(h).trim().toLowerCase(); try { return new URL(/^[a-z][a-z0-9+.-]*:\/\//.test(t) ? t : 'http://' + t).hostname.replace(/\.$/, ''); } catch { return t; } };
  async function benchRoomMake(req, res, no) {
    const hosts = [req.headers.host, ...String(req.headers['x-forwarded-host'] || '').split(','), req.headers.origin].filter(Boolean).map(bareHost);
    if (hosts.some(h => MAIN_HOSTS.includes(h))) return no(403, 'never on the main site\'s relay: a bench room is for the test place only');
    const b = await benchJson(req, res, MAX_HELLO, 'a bench room\'s asking');
    if (b === undefined) return;
    const r = parseBenchRoom(b);
    if (r.error) return json(res, 400, { error: r.error });
    const who = LIM.creates ? clientOf(req) : null;
    if (who && !canCreate(who)) { tally('requests refused: too many new rooms from one address'); return tooMany(res, 'too many new rooms from your network: wait a minute', wait(who, 'c', LIM.creates)); }
    if (benchLive() >= BENCH_ROOMS) return tooMany(res, `at most ${BENCH_ROOMS} bench rooms at once: each goes ${OPT['bench-expire']} s after it empties`, 60);
    if (rooms.size >= MAX_ROOMS) return json(res, 503, { error: 'too many rooms' });
    if (who) created(who);
    const m = benchRoomNew(r.version, r.avoid, r.hs, '');
    if (m.error) return json(res, m.status, { error: m.error });
    return json(res, 201, { code: m.code, version: r.version, bench: true, expire: OPT['bench-expire'], life: OPT['bench-life'] }, noStore);
  }
  // a bench room made (for one job's page, or for a group: L4, SPEC 37.2, gid), avoiding the codes given: { code } or { status, error }
  function benchRoomNew(version, avoidList, hs, gid) {
    if (benchLive() >= BENCH_ROOMS) return { status: 429, error: `at most ${BENCH_ROOMS} bench rooms at once: each goes ${OPT['bench-expire']} s after it empties` };
    if (rooms.size >= MAX_ROOMS) return { status: 503, error: 'too many rooms' };
    const avoid = new Set(avoidList), pick = () => Array.from({ length: 3 }, () => String.fromCharCode(65 + crypto.randomInt(26))).join('');
    let code = '';
    for (let k = 0; k < 2000 && (!code || rooms.has(code) || wasBench(code) || avoid.has(code)); k++) code = pick();
    if (rooms.has(code) || wasBench(code) || avoid.has(code)) return { status: 503, error: 'no free code' };
    const x = makeRoom(code, 'networks', version);
    x.bench = Object.assign({ at: Date.now(), hs }, gid ? { group: gid } : {});
    log(`${code} created (a bench room for ${gid ? 'group ' + gid + ', ' : ''}${hs}, ${version})`);
    return { code };
  }
  // ---- (L4, tools/bench/SPEC.md 37) groups: two to four page jobs, one a headset, posted together and tied here. Their members
  // are the job records (r.group = { id, k, n, role, name, label }); their sync points and room in memory (BG), rebuilt empty
  // after a restart. A sync point holds every member's long poll until all have come (done), until one cannot come any more
  // (failed: a member's job ended other than done, which breaks the group, or one sent no word for LOST_MS) or until sec
  // seconds have passed since the first came (failed). The group's room is the sync point 'room': made once, as all have come,
  // its code in the answers to that sync point only (never in a job record, a log line but the 'created' one, or a listing)
  const BG = new Map();
  const gName = r => (r.group && r.group.name) || r.hs || 'member ' + (r.group ? r.group.k + 1 : '?');
  const gEnded = r => `${gName(r)} ended ${r.lost ? 'lost' : r.state}${r.why && r.why !== r.state ? ': ' + String(r.why).slice(0, 160) : ''}`;
  async function groupOf(gid) {
    const recs = (await BENCH.list()).filter(r => r.group && r.group.id === gid).sort((a, b) => a.group.k - b.group.k);
    if (!recs.length) { BG.delete(gid); return null; }
    let G = BG.get(gid);
    if (!G) { G = { id: gid, syncs: new Map(), room: null, seen: new Map() }; BG.set(gid, G); }
    G.recs = recs;
    return G;
  }
  // why the group cannot go on: the first member to end other than done (failed, lost, cancelled, expired), or ''; a running
  // member the cloud cancelled counts at once (its page learns it only at its next progress, up to 10 s later)
  const gBroken = G => {
    const r = G.recs.filter(x => (ENDED.has(x.state) && x.state !== 'done') || (x.state === 'running' && x.cancel)).sort((a, b) => (a.ended || 9e15) - (b.ended || 9e15))[0];
    return !r ? '' : r.state === 'running' ? gName(r) + ' was cancelled' : gEnded(r);
  };
  // why a member that has not come to a sync point will not come: its job ended (done before it: a soft sync's time-out), or it
  // sent no word for LOST_MS (its page posts progress every 10 s, and asks again every 20 s while it waits at a sync point)
  function gGone(G, r, now) {
    if (ENDED.has(r.state)) return gEnded(r) + (r.state === 'done' ? ' before this sync point' : '');
    if (r.state === 'running' && now - Math.max(+r.taken || 0, (r.progress && +r.progress.at) || 0, G.seen.get(r.group.k) || 0) > BENCH_LOST_MS) return `${gName(r)} sent no word for ${BENCH_LOST_MS / 1000} s`;
    return '';
  }
  // a sync point settled when it can be: done, or failed with why (broken: by a member's end). The room's sync point makes the
  // room as it is done: every member's format the same, the codes any member holds avoided
  function gSettle(G, S, now) {
    if (S.done || S.failed) return false;
    const brk = gBroken(G), missing = G.recs.filter(r => !S.arr.has(r.group.k));
    if (brk) { S.failed = 'the group broke: ' + brk; S.broken = true; }
    else if (!missing.length) {
      if (S.name === 'room' && !G.room) {
        const vs = [...new Set([...S.arr.values()].map(a => a.version))];
        if (vs.length > 1) S.failed = 'the members run different formats: ' + G.recs.map(r => gName(r) + ' ' + S.arr.get(r.group.k).version).join(', ');
        else {
          const act = G.recs.find(r => r.group.role === 'act') || G.recs[0], m = benchRoomNew(vs[0], [...S.arr.values()].flatMap(a => a.avoid || []), act.hs, G.id);
          if (m.error) S.failed = 'no bench room for the group: ' + m.error; else G.room = { code: m.code, version: vs[0] };
        }
      }
      if (!S.failed) S.done = now;
    } else {
      const gone = missing.map(r => gGone(G, r, now)).filter(Boolean);
      if (gone.length) S.failed = gone.join('; ');
      else if (now > S.deadline) S.failed = `${missing.map(r => gName(r) + (r.state === 'queued' ? ' (not taken yet)' : '')).join(', ')} did not come within ${S.sec} s`;
    }
    if (!S.done && !S.failed) return false;
    log(`bench group ${G.id} sync ${S.i} ${S.done ? 'done' : 'failed'} ${now - S.first}`);
    return true;
  }
  // a sync point's answer: each member with its arrival (ms after the first) and its look; never the room's code (added by the
  // caller to the room's done answer for the asking member alone)
  function gAnswer(G, S) {
    const mem = G.recs.map(r => { const a = S.arr.get(r.group.k); return Object.assign({ k: r.group.k, hs: r.hs, name: r.group.name || '', role: r.group.role }, a ? { ms: a.at - S.first, look: a.look || null } : { missing: true, state: r.state }); });
    if (S.failed) return { state: 'failed', name: S.name, why: S.failed, broken: !!S.broken, members: mem };
    if (S.done) return { state: 'done', name: S.name, n: G.recs.length, ms: S.done - S.first, members: mem };
    const miss = G.recs.filter(r => !S.arr.has(r.group.k));
    return { state: 'wait', name: S.name, have: S.arr.size, of: G.recs.length, missing: miss.map(gName), left: Math.max(0, Math.round((S.deadline - Date.now()) / 1000)) };
  }
  // a group as GET /api/bench/groups/<gid> lists it: its members' jobs and states, its sync points so far, whether its room was made
  function gView(G) {
    const r0 = G.recs[0];
    return { id: G.id, label: (r0.group && r0.group.label) || r0.label, at: Math.min(...G.recs.map(r => r.at)), n: G.recs.length, broken: gBroken(G), room: !!G.room, roomAlive: !!(G.room && rooms.has(G.room.code)),
      members: G.recs.map(r => ({ k: r.group.k, id: r.id, hs: r.hs, name: r.group.name || '', role: r.group.role, state: r.state, why: r.why || '', step: r.progress ? r.progress.step : -1, of: r.steps.length, ended: r.ended || 0, ...(r.lost ? { lost: true } : {}) })),
      syncs: [...G.syncs.values()].map(S => ({ name: S.name, state: S.done ? 'done' : S.failed ? 'failed' : 'wait', have: S.arr.size, of: G.recs.length, ms: (S.done || 0) && S.done - S.first, why: S.failed || '', broken: !!S.broken })) };
  }
  // ---- the groups' part of /api/bench/ (L4, SPEC 37): its runs, each a branch of the old benchGroups as it was
  async function groupsList(req, res, X) {
    const q = X.url.searchParams;
    const by = new Map();
    for (const r of await BENCH.list()) if (r.group) { const g = by.get(r.group.id) || { id: r.group.id, label: r.group.label || r.label, at: r.at, n: r.group.n, states: [] }; g.at = Math.min(g.at, r.at); g.states[r.group.k] = r.state; by.set(r.group.id, g); }
    const lim = Math.max(1, Math.min(200, +q.get('limit') || 20));
    return json(res, 200, { groups: [...by.values()].sort((a, b) => b.at - a.at).slice(0, lim) }, noStore);
  }
  async function groupNew(req, res, X) {
    const now = X.now;
    const b = parsed(res, X.body);
    if (b === undefined) return;
    if (!BENCH_SCRIPTS && b && Array.isArray(b.members) && b.members.some(x => x && x.job && Array.isArray(x.job.steps) && x.job.steps.some(s => s && s.cmd === 'script'))) return json(res, 403, { error: 'this relay runs no scripts: a script step needs a relay started with --bench-scripts' });
    const g = parseGroup(b);
    if (g.error) return json(res, 400, { error: g.error });
    const n = g.group.members.length;
    const out = await benchOne(async () => {
      const pr = benchPrune(await BENCH.list(), now, n);
      await benchDrop(pr.ids);
      const all = await BENCH.list();
      if (all.length + n > MAX_JOBS) return [507, { error: `at most ${MAX_JOBS} jobs are kept, and too few have ended for ${n} more: cancel some (tools/bench/bench.mjs cancel)` }];
      if (all.filter(x => x.state === 'queued').length + n > MAX_QUEUED) return [429, { error: `at most ${MAX_QUEUED} jobs wait at once` }];
      let id = 'g' + newId(now);
      for (let i = 0; i < 5 && (BG.has(id) || all.some(r => r.group && r.group.id === id)); i++) id = 'g' + newId(now);
      const ids = [];
      for (const [k, mm] of g.group.members.entries()) {
        let nid = newId(now);
        for (let i = 0; i < 20 && (ids.includes(nid) || await BENCH.get(nid)); i++) nid = newId(now);
        const at = BH.lastAt = Math.max(now, (BH.lastAt || 0) + 1), asked = mm.job.why;
        const rec = Object.assign(mm.job, { id: nid, state: 'queued', why: '', at, taken: 0, ended: 0, progress: null, result: null, pics: [], devshots: [], group: { id, k, n, role: mm.role, name: mm.name, label: g.group.label } });
        rec.asked = asked; rec.why = '';
        await BENCH.add(rec);
        ids.push(nid);
      }
      BG.set(id, { id, syncs: new Map(), room: null, seen: new Map() });
      log(`bench group ${id} queued ${n} jobs ${ids.join(' ')}`);
      return [201, { group: id, ids }];
    });
    if (out[0] === 201) benchWake();
    return json(res, out[0], out[1], out[0] === 201 ? noStore : undefined);
  }
  async function groupCancel(req, res, X) {
    const G = X.G;
    const states = [];
    for (const r of G.recs) {
      const u = await BENCH.update(r.id, x => { if (x.state === 'queued') { x.state = 'cancelled'; x.ended = Date.now(); x.why = 'cancelled'; } else if (x.state === 'running') x.cancel = true; else return false; });
      if (u && u.state === 'cancelled' && r.state === 'queued') log(`bench job ${r.id} cancelled ${Date.now() - r.at}`);
      states.push(u ? u.state : r.state);
    }
    benchWake();
    return json(res, 200, { ok: true, states }, noStore);
  }
  async function groupArrive(req, res, X) {
    const no = noOf(req, res), now = X.now, gid = X.m[1], sub = X.m[2], G = X.G;
    // sync and room: a member's arrival, then its long poll until the sync point settles or wait seconds pass (state wait: it
    // asks again). The room's only from a host that is not the main site's, as POST /api/bench/rooms
    if (sub === 'room') {
      const hosts = [req.headers.host, ...String(req.headers['x-forwarded-host'] || '').split(','), req.headers.origin].filter(Boolean).map(bareHost);
      if (hosts.some(h => MAIN_HOSTS.includes(h))) return no(403, 'never on the main site\'s relay: a bench room is for the test place only');
    }
    const b = await benchJson(req, res, MAX_LOOK + 4096, sub === 'room' ? 'a group room\'s asking' : 'a sync');
    if (b === undefined) return;
    const a = parseArrive(b, sub === 'room');
    if (a.error) return json(res, 400, { error: a.error });
    const me = G.recs.find(r => r.id === a.job);
    if (!me || me.hs !== a.hs) return json(res, 409, { error: 'not a member of this group on that headset' });
    if (me.state !== 'running') return json(res, 409, { error: `the job is ${me.state}` });
    const k = me.group.k, si = me.steps.filter(s => s.cmd === 'group' && (s.do === 'room' || s.do === 'sync')).findIndex(s => (sub === 'room' ? s.do === 'room' : s.do === 'sync' && s.name === a.name));
    if (si < 0) return json(res, 400, { error: sub === 'room' ? 'this job holds no group room' : 'name: not a sync point of this job' });
    G.seen.set(k, now);
    let S = G.syncs.get(a.name);
    if (!S) { S = { name: a.name, i: si, first: now, sec: a.sec, deadline: now + a.sec * 1000, arr: new Map(), done: 0, failed: '', broken: false }; G.syncs.set(a.name, S); }
    if (!S.arr.has(k) && !S.done && !S.failed) { S.arr.set(k, { at: now, look: a.look || null, version: a.version || '', avoid: a.avoid || [] }); benchWake(); }
    // (the members' records are read again only after a wake: every change of a job's state wakes the waiters (benchWake), and a
    // pass by the 2 s timer looks only at the time, a silent member's LOST_MS and the deadline)
    let gone = false, wake = null, timer = null, woke = false;
    req.on('close', () => { gone = true; if (wake) wake(); });
    const held = BH.polls < MAX_POLLS, until = now + (held ? a.wait * 1000 : 0);
    if (held) BH.polls++;
    try {
      for (;;) {
        if (woke && !(await groupOf(gid))) break;
        woke = false;
        if (gSettle(G, S, Date.now())) benchWake();
        if (S.done || S.failed || gone || Date.now() >= until) break;
        await new Promise(r => { wake = () => { woke = true; r(); }; BH.waiters.add(wake); timer = setTimeout(r, Math.max(50, Math.min(until - Date.now(), S.deadline + 50 - Date.now(), 2000))); });
        BH.waiters.delete(wake); clearTimeout(timer); wake = null;
        G.seen.set(k, Date.now());
      }
    } finally { if (held) BH.polls--; }
    if (gone) return;
    const ans = gAnswer(G, S);
    if (sub === 'room' && S.done && G.room) Object.assign(ans, { code: G.room.code, version: G.room.version, bench: true, expire: OPT['bench-expire'], life: OPT['bench-life'] });
    return json(res, 200, ans, noStore);
  }
  // ---- the helper's output straight to the relay (tools/bench/SPEC.md 40; the owner, 9 December 2026). Log lines: a job's id,
  // a step's index, a part's name and its bytes, a count of rows; never a row's cells, a name or a trace's text
  // (40.1) a system trace's raw text or its names file, gzip-compressed, beside the adb job's systrace step that made it: posted
  // by the helper while that job runs, read by the cloud (bench.mjs systrace-raw). Kept apart from the jobs' bytes: at most
  // SYSRAW_ALL in all, the oldest going first, and KEEP_SYSRAW (the sweep's sysrawDrop). The path's id, step and part are each
  // checked before anything is read: the id a job's (NOTE_ID) that the relay holds, the step that job's own systrace step, the
  // part raw or names; the file's name is the relay's own (sysrawName), never the request's. The body is unpacked once and counted
  // before it is kept (gzipCheck: whole, and at most MAX_SYSTEXT or MAX_SYSNAMESTEXT of text). A relay that keeps no notes holds
  // them in memory, SYSRAW_MEM in all (BENCH_SYSRAW_ALL, in bytes, lowers the total: only the tests set it). The record names a
  // file before it is written and after it is deleted (a put that fails takes its entry back), so no file is ever kept that no
  // record counts
  const SYSRAW_CAP = Math.min(NOTES ? SYSRAW_ALL : SYSRAW_MEM, +process.env.BENCH_SYSRAW_ALL > 0 ? +process.env.BENCH_SYSRAW_ALL : Infinity);
  async function sysrawDrop(list) {
    for (const e of list) {
      await BENCH.dropFile(e.id, sysrawName(e.i, e.part));
      await BENCH.update(e.id, x => { if (!Array.isArray(x.sysraw)) return false; x.sysraw = x.sysraw.filter(y => !(y.i === e.i && y.part === e.part)); });
      log(`bench job ${e.id} systrace ${e.i} ${e.part} deleted (old)`);
    }
  }
  // the job and its step looked up before the method (X.sr), as they always were
  async function sysrawFind(req, res, X) {
    const no = noOf(req, res), [, id, si, part] = X.m, i = +si;
    if (!NOTE_ID.test(id)) return no(404, 'no such job');
    const rec = await BENCH.get(id);
    if (!rec) return no(404, 'no such job');
    if (rec.to !== 'adb' || !Array.isArray(rec.steps) || !(i < rec.steps.length) || !rec.steps[i] || rec.steps[i].cmd !== 'systrace') return no(404, 'not a system trace step of this job');
    const name = sysrawName(i, part);
    X.sr = { id, i, part, rec, name };
    return NEXT;
  }
  async function sysrawGet(req, res, X) {
    const no = noOf(req, res), id = X.sr.id, i = X.sr.i, part = X.sr.part, rec = X.sr.rec, name = X.sr.name;
    // (past its 7 days it is no longer read, though the sweep, once a minute, may not have deleted it yet)
    const e = (Array.isArray(rec.sysraw) ? rec.sysraw : []).find(x => x.i === i && x.part === part && Date.now() - (+x.at || 0) <= KEEP_SYSRAW), buf = e ? await BENCH.getFile(id, name) : null;
    if (!buf) return no(404, `no raw trace ${part === 'names' ? 'names file ' : ''}of that step here (the helper sends it as the step ends; kept ${KEEP_SYSRAW / 86400000} days)`);
    return sendBytes(req, res, Buffer.from(buf), 'application/gzip');
  }
  async function sysrawPut(req, res, X) {
    const no = noOf(req, res), id = X.sr.id, i = X.sr.i, part = X.sr.part, rec = X.sr.rec, name = X.sr.name;
    const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/gzip') return no(415, 'a raw trace is application/gzip');
    if (rec.state !== 'running') return no(409, `the job is ${rec.state}, not running`);
    const max = part === 'raw' ? MAX_SYSRAW : MAX_SYSNAMES;
    const buf = await binBody(req, res, max, `a raw trace's ${part === 'raw' ? 'text' : 'names file'} is at most ${max >> 20} MB compressed`);
    if (buf === null) return;
    if (!isGzip(buf)) return json(res, 400, { error: 'the body is not gzip' });
    if (buf.length > SYSRAW_CAP) return json(res, 413, { error: `this relay keeps at most ${SYSRAW_CAP >= 1 << 20 ? Math.floor(SYSRAW_CAP / 1048576) + ' MB' : Math.ceil(SYSRAW_CAP / 1024) + ' KB'} of raw traces in all${NOTES ? '' : ' (in memory: it keeps no notes)'}` });
    const chk = await gzipCheck(buf, part === 'raw' ? MAX_SYSTEXT : MAX_SYSNAMESTEXT);
    if (chk.error) return json(res, chk.over ? 413 : 400, { error: `the raw trace's ${part === 'raw' ? 'text' : 'names file'}: ${chk.error}` });
    const kept = await benchOne(async () => {
      if (!(await BENCH.get(id))) return false;   // (deleted while the body came: nothing written)
      await sysrawDrop(sysrawPrune(await BENCH.list(), Date.now(), buf.length, { id, i, part }, SYSRAW_CAP));
      // (the entry first, then the file: a put that fails deletes what it may have left and takes the entry back; one that cannot is
      // left to the sweep, which deletes the file by its entry)
      const put = (x, e) => { const L = Array.isArray(x.sysraw) ? x.sysraw : (x.sysraw = []), k = L.findIndex(y => y.i === i && y.part === part); if (!e) { if (k < 0) return false; L.splice(k, 1); } else if (k >= 0) L[k] = e; else L.push(e); };
      if (!(await BENCH.update(id, x => put(x, { i, part, bytes: buf.length, at: Date.now() })))) return false;
      try { await BENCH.putFile(id, name, buf); }
      catch (err) {
        try { await BENCH.dropFile(id, name); await BENCH.update(id, x => put(x, null)); } catch { /* the sweep deletes it by its entry */ }
        throw err;
      }
      return true;
    });
    if (!kept) return no(404, 'no such job');
    log(`bench job ${id} systrace ${i} ${part} ${buf.length}`);
    return json(res, 200, { ok: true, bytes: buf.length, days: KEEP_SYSRAW / 86400000 }, noStore);
  }
  const sysrawSafe = run => async (req, res, X) => {
    try { return await run(req, res, X); } catch (err) {
      log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the bench\'s raw traces' });
    }
  };
  // (40.2) preflight's last row of each headset: GET lists them (newest first), POST { rows } puts each in, as fleet preflight on
  // the owner's computer or a helper's preflight step sends them (parsePreflight: numbers, true or false and fixed words; the
  // Wi-Fi's signal, never its name). One file beside the jobs (preflight/last.json), read once
  let PF_KEPT = null;
  async function pfKept() {
    if (PF_KEPT) return PF_KEPT;
    let k = {};
    try { const b = await BENCH.getFile(PREFLIGHT_ID, PREFLIGHT_FILE); if (b) k = JSON.parse(String(b)); } catch { k = {}; }
    return (PF_KEPT = mergePreflight(k, [], Date.now()));
  }
  async function benchPreflight(req, res, no) {
    try {
      if (req.method === 'GET') return json(res, 200, { now: Date.now(), rows: Object.values(mergePreflight(await pfKept(), [], Date.now())) }, noStore);
      const b = await benchJson(req, res, MAX_PREFLIGHT, 'preflight\'s table');
      if (b === undefined) return;
      const u = parsePreflight(b, Date.now());
      if (u.error) return json(res, 400, { error: u.error });
      const n = await benchOne(async () => {
        const k = mergePreflight(await pfKept(), u.rows, Date.now());
        await BENCH.putFile(PREFLIGHT_ID, PREFLIGHT_FILE, Buffer.from(JSON.stringify(k)));
        PF_KEPT = k;
        return Object.keys(k).length;
      });
      log(`bench preflight ${u.rows.length} row${u.rows.length === 1 ? '' : 's'}`);
      return json(res, 200, { ok: true, rows: u.rows.length, kept: n }, noStore);
    } catch (err) {
      log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write preflight\'s table' });
    }
  }
  // ---- the jobs' part of /api/bench/ (its runs below, the routes in handle): each branch of the old benchApi, its text as it
  // was; a storage error said as before
  async function benchList(req, res, X) {
    const now = X.now;
    const all = await BENCH.list(), heads = [];
    // (v238: a helper that has not read the page's id asks as 'adb'; with one headset listed it is that headset's helper,
    // said as such, so status does not show none while it takes jobs)
    const listed = [...BH.heads.values()].filter(h => now - h.seen <= 600000), helpers = [...BH.adb.values()].filter(a => now - a.seen <= 600000);
    // (v251: an anonymous helper of the page's own kind only, a phone page's a phone helper, a headset's a Quest's: a phone's
    // helper was shown beside a Quest; a desktop page none, any helper only for a page that names no device, an older one)
    const kindOf = h => { const d = h.report && h.report.device; return d === 'phone' || d === 'tablet' ? 'phone' : d === 'headset' ? 'quest' : d ? null : ''; };
    const anonFor = k => k === null ? null : helpers.filter(a => a.hs === 'adb' && (!k || a.kind === k)).sort((x, y) => y.seen - x.seen)[0] || null;
    for (const h of listed) {
      const own = helpers.filter(a => a.hs === h.hs).sort((x, y) => y.seen - x.seen)[0], a = own || (listed.length === 1 ? anonFor(kindOf(h)) : null);
      heads.push({ hs: h.hs, seen: h.seen, ago: Math.round((now - h.seen) / 1000), phase: h.phase, why: h.why, xr: h.xr, job: h.job, adb: a ? Object.assign({ seen: a.seen, ago: Math.round((now - a.seen) / 1000), kind: a.kind }, a.name ? { name: a.name } : {}, a.care ? { care: a.care } : {}, own ? {} : { as: 'adb' }) : null, report: h.report });
    }
    const helper = helpers.map(a => Object.assign({ hs: a.hs, kind: a.kind, seen: a.seen, ago: Math.round((now - a.seen) / 1000) }, a.name ? { name: a.name } : {}, a.care ? { care: a.care } : {}));
    // (v296, SPEC 33: the crowds playing now, by their headset, never a room's code; the relay's CPU so far (user and system
    // ms since it started, its memory), read twice for a stretch's share)
    const cpu = process.cpuUsage(), crowds = [...rooms.values()].filter(r => r.crowd).map(r => { const c = r.crowd; return { hs: r.bench ? r.bench.hs : '', n: c.cfg.n, layout: c.cfg.layout, mine: c.cfg.mine, walk: c.cfg.walk, here: c.cfg.here, sec: Math.round((now - c.t0) / 1000), left: Math.max(0, Math.round((c.until - now) / 1000)), frames: c.tot.frames + c.s.frames, skipped: c.tot.skipped + c.s.skipped }; });
    return json(res, 200, { now, headsets: heads.sort((a, b) => b.seen - a.seen), adb: helper, queued: all.filter(r => r.state === 'queued').length, running: all.filter(r => r.state === 'running').length, scripts: BENCH_SCRIPTS, rooms: benchLive(),
      crowds, cpu: { ms: Math.round((cpu.user + cpu.system) / 1000), up: Math.round(process.uptime() * 1000), rss: Math.round(process.memoryUsage().rss / 1048576) } }, noStore);
  }
  async function benchHello(req, res, X) {
    const now = X.now;
    const b = parsed(res, X.body);
    if (b === undefined) return;
    const r = parseHello(b);
    if (r.error) return json(res, 400, { error: r.error });
    const R = r.report;
    benchSeen(r.hs, { report: R, phase: typeof R.phase === 'string' ? R.phase.slice(0, 20) : '', why: typeof R.why === 'string' ? R.why.slice(0, 80) : '', xr: R.xr === 'ar' || R.xr === 'vr' ? R.xr : '' });
    return json(res, 200, { ok: true, now }, noStore);
  }
  async function benchNext(req, res, X) {
    const q = X.url.searchParams, now = X.now;
    const role = q.get('role') === 'adb' ? 'adb' : 'page', xr = /^(vr|ar)$/.test(q.get('xr') || '') ? q.get('xr') : '';
    // (SPEC 34.3: when the asking page was loaded, ms on the headset's clock; 0 from a page that names none)
    const boot = role === 'page' && /^\d{1,15}$/.test(q.get('boot') || '') ? +q.get('boot') : 0;
    // (the adb helper asks as 'adb' until it has read the page's id: it takes the jobs for no headset in particular,
    // an open for a headset with no page of the site among them)
    const hs = role === 'adb' && !q.get('hs') ? 'adb' : q.get('hs') || '';
    if (!BENCH_HS.test(hs) && !(role === 'adb' && hs === 'adb')) return json(res, 400, { error: 'hs: the headset\'s id (eight letters and digits)' + (role === 'adb' ? ', or adb' : '') });
    // (SPEC 26.3: the helper's device, quest or phone; none is quest, an older helper)
    const kind = role === 'adb' ? q.get('kind') || 'quest' : '';
    if (role === 'adb' && !BENCH_KINDS.includes(kind)) return json(res, 400, { error: 'kind: quest or phone' });
    // (L3, SPEC 36.4: a named helper's name, listed beside it; none from an older one)
    const hname = role === 'adb' ? q.get('name') || '' : '';
    if (hname && !BENCH_NAME.test(hname)) return json(res, 400, { error: 'name: the helper\'s name for its headset (a letter, then up to 15 letters, digits or -)' });
    // (SPEC 22.2: every answer to a page carries the overlay, with its token, while --bench-overlay is on; an empty one is
    // then 200 { job: null, ov } instead of 204, which can carry nothing)
    const ov = role === 'page' && !!OVERLAY;
    // (at most MAX_POLLS held at once: one more is answered after a single look)
    const held = BH.polls < MAX_POLLS;
    const wait = held ? Math.max(0, Math.min(25, +q.get('wait') || 0)) * 1000 : 0, ask = { hs, role, xr, kind };
    if (role === 'adb') benchHelper(hs, kind, now, hname, benchCare(q)); else benchSeen(hs, { xr });
    // (a running job of this headset's that was cancelled ends as it asks again; SPEC 34.3: one it no longer runs is lost,
    // failed at once, so nobody waits for it until its limit and a minute)
    if (role === 'page') for (const r of await BENCH.list()) {
      if (r.state === 'running' && r.hs === hs && r.cancel && r.to === 'page') await BENCH.update(r.id, x => { if (x.state !== 'running') return false; x.state = 'cancelled'; x.ended = Date.now(); x.why = x.why || 'cancelled'; });
      else if (r.hs === hs && benchLost(r, boot, now)) {
        const u = await BENCH.update(r.id, x => { if (x.hs !== hs || !benchLost(x, boot, Date.now())) return false; x.state = 'failed'; x.lost = true; x.ended = Date.now(); x.why = BENCH_LOST_WHY; });
        if (u && u.lost && u.state === 'failed') { log(`bench job ${r.id} lost ${u.ended - u.at}`); const h = BH.heads.get(hs); if (h && h.job === r.id) h.job = ''; benchWake(); }
      }
    }
    let gone = false, wake = null, timer = null;
    req.on('close', () => { gone = true; if (wake) wake(); });
    const until = now + wait;
    if (wait) BH.polls++;
    try { for (;;) {
      const queue = (await BENCH.list()).filter(r => benchFits(r, ask)).sort(benchOrder);   // (the cloud's first, then first in, first out: v240)
      for (const c of queue) {
        // (L4, SPEC 37.2: a group's member is never begun once its group broke: cancelled, saying why)
        if (c.group) {
          const GR = await groupOf(c.group.id), why = GR ? gBroken(GR) : '';
          if (why) { const u = await BENCH.update(c.id, x => { if (x.state !== 'queued') return false; x.state = 'cancelled'; x.ended = Date.now(); x.why = 'not begun: ' + why.slice(0, 200); }); if (u && u.state === 'cancelled') log(`bench job ${c.id} cancelled ${Date.now() - c.at}`); continue; }
        }
        const r = await BENCH.update(c.id, x => { if (!benchFits(x, ask)) return false; x.own = !!x.hs; x.state = 'running'; x.hs = hs; x.taken = Date.now(); x.boot = boot; });   // (own: asked for this headset, kept as it is handed back; boot: the page's, SPEC 34.3)
        if (r && r.state === 'running' && r.hs === hs && r.taken >= now) {
          if (gone) { await BENCH.update(r.id, x => { x.state = 'queued'; x.taken = 0; if (!c.hs) x.hs = ''; }); benchWake(); return; }   // (the asker went meanwhile: back in the queue)
          log(`bench job ${r.id} taken by ${role === 'adb' ? (hs === 'adb' ? 'the adb helper' : 'the adb helper of ' + hs) + (hname ? ' named ' + hname : '') + (kind === 'phone' ? ' (phone)' : '') : hs}`);
          if (role === 'page') { const h = BH.heads.get(hs); if (h) h.job = r.id; }
          return json(res, 200, { job: r, ...(ov ? { ov: OVERLAY.next() } : {}) }, noStore);
        }
      }
      if (gone) return;
      const left = until - Date.now();
      if (left <= 0) {
        // (jobs queued for this headset that wait for a headset session: said, so a page without one shows Enter AR)
        const waiting = role === 'page' ? (await BENCH.list()).filter(r => r.state === 'queued' && r.to === 'page' && (!r.hs || r.hs === hs) && !benchFits(r, ask)).length : 0;
        if (ov) return json(res, 200, { job: null, waiting, ov: OVERLAY.next() }, { ...noStore, 'X-Bench-Waiting': String(waiting), 'Access-Control-Expose-Headers': 'X-Bench-Waiting' });
        res.writeHead(204, { 'Cache-Control': 'no-store', 'X-Bench-Waiting': String(waiting), 'Access-Control-Expose-Headers': 'X-Bench-Waiting' });
        return res.end();
      }
      await new Promise(r => { wake = r; BH.waiters.add(r); timer = setTimeout(r, Math.min(left, 5000)); });
      BH.waiters.delete(wake); clearTimeout(timer); wake = null;
      if (role === 'adb') benchHelper(hs, kind, Date.now(), hname); else { const h = BH.heads.get(hs); if (h) h.seen = Date.now(); }
    } } finally { if (wait) BH.polls--; }
  }
  async function jobsList(req, res, X) {
    const q = X.url.searchParams;
    const want = (q.get('state') || '').split(',').filter(s => s), lim = Math.max(1, Math.min(1000, +q.get('limit') || 50));
    const grp = q.get('group') || '';   // (L4, SPEC 37: a group's members only)
    const rows = (await BENCH.list()).filter(r => (!want.length || want.includes(r.state) || (want.includes('ended') && ENDED.has(r.state))) && (!grp || (r.group && r.group.id === grp)));
    return json(res, 200, { jobs: rows.slice(0, lim).map(benchSummary) }, noStore);
  }
  async function jobNew(req, res, X) {
    const now = X.now;
    const b = parsed(res, X.body);
    if (b === undefined) return;
    // (a script step: only with --bench-scripts; never in an automatic plan, which parseJob refuses)
    if (!BENCH_SCRIPTS && b && Array.isArray(b.steps) && b.steps.some(s => s && s.cmd === 'script')) return json(res, 403, { error: 'this relay runs no scripts: a script step needs a relay started with --bench-scripts' });
    const r = parseJob(b);
    if (r.error) return json(res, 400, { error: r.error });
    // (room made by deleting the oldest ended jobs; 507 only when every kept job is still queued or running. One post at a
    // time from the prune to the add: two at once freed the same one place, and the second found the store full, 7 December 2026)
    const out = await benchOne(async () => {
      // (HO, SPEC 41.3: an overview job is refused while a job runs on its headset (the page's or the helper's: one taken
      // for that hs), while another overview job of that headset waits or runs, and within OVERVIEW_GAP of the last one asked
      // for it; queued jobs of the cloud's or the headset's own plan do not block it, it goes first)
      if (r.job.from === 'overview') {
        const all0 = await BENCH.list(), hs = r.job.hs;
        // (a headset nobody has heard from in ten minutes is refused at once, not left to wait out its minute: a page job needs
        // its page listed, a helper's step a helper that asks with that page's id)
        const fresh = x => x && now - x.seen <= 600000;
        if (r.job.to === 'adb' ? ![...BH.adb.values()].some(a => a.hs === hs && fresh(a)) : !fresh(BH.heads.get(hs)))
          return [404, { error: `no ${r.job.to === 'adb' ? 'adb helper' : 'bench page'} with the id ${hs} has asked in the last ten minutes` }];
        const run = all0.find(x => x.state === 'running' && x.hs === hs && x.from !== 'overview');
        if (run) return [409, { error: `a job runs on this headset (${run.id}, ${String(run.label || '').slice(0, 60)}): try again when it has ended`, job: run.id }];
        const mine = all0.find(x => (x.state === 'queued' || x.state === 'running') && x.hs === hs && x.from === 'overview');
        if (mine) return [409, { error: `an overview job for this headset is still ${mine.state} (${mine.id}): one at a time`, job: mine.id }];
        const last = BH.ovAt.get(hs) || 0;
        if (now - last < OVERVIEW_GAP) return [429, { error: `at most one overview job every ${OVERVIEW_GAP / 1000} s for a headset: try again in ${Math.ceil((OVERVIEW_GAP - (now - last)) / 1000)} s` }, { 'Retry-After': String(Math.ceil((OVERVIEW_GAP - (now - last)) / 1000)) }];
      }
      const pr = benchPrune(await BENCH.list(), now, 1);
      await benchDrop(pr.ids);
      const all = await BENCH.list();
      if (all.length >= MAX_JOBS) return [507, { error: `at most ${MAX_JOBS} jobs are kept, and none has ended: cancel some (tools/bench/bench.mjs cancel)` }];
      if (all.filter(x => x.state === 'queued').length >= MAX_QUEUED) return [429, { error: `at most ${MAX_QUEUED} jobs wait at once` }];
      let nid = newId(now);
      for (let i = 0; i < 5 && await BENCH.get(nid); i++) nid = newId(now);
      // (adb: the job's true or false, whether the helper should attach its lines, until they come and take its place)
      // (at: the ms it was asked, one later than the last when two come in the same ms: the queue's order, v240)
      const at = BH.lastAt = Math.max(now, (BH.lastAt || 0) + 1), asked = r.job.why;
      const rec = Object.assign(r.job, { id: nid, state: 'queued', why: '', at, taken: 0, ended: 0, progress: null, result: null, pics: [], devshots: [] });
      rec.asked = asked; rec.why = '';   // (the job's own why, an automatic plan's reason, kept apart from the state's; v240: read before the
      // record took the state's empty why, which until then left asked empty)
      await BENCH.add(rec);
      // (deleted first, so the Map's order is the order of the last ask and the one dropped is the longest ago)
      if (rec.from === 'overview') { BH.ovAt.delete(rec.hs); BH.ovAt.set(rec.hs, now); if (BH.ovAt.size > MAX_HEADS * 4) BH.ovAt.delete(BH.ovAt.keys().next().value); }
      log(`bench job ${nid} queued ${rec.steps.length} steps${rec.from === 'overview' ? ' (overview)' : ''}`);
      return [201, { id: nid }];
    });
    if (out[0] === 201) benchWake();
    return json(res, out[0], out[1], out[0] === 201 ? noStore : { ...noStore, ...(out[2] || {}) });
  }
  async function jobPic(req, res, X) {
    const no = noOf(req, res), id = X.m[1], sub = X.m[2], nth = X.m[3], rec = X.rec;
    const n = +nth, list = sub === 'pic' ? rec.pics : rec.devshots, e = list.find(x => x.n === n);
    if (!e) return no(404, 'no such picture');
    const buf = await BENCH.getFile(id, sub === 'pic' ? picName(n) : devshotName(n, e.type));
    if (!buf) return no(404, 'no such picture');
    return sendBytes(req, res, Buffer.from(buf), sub === 'pic' ? 'image/jpeg' : e.type);
  }
  async function jobCancel(req, res, X) {
    const id = X.m[1];
    const r = await BENCH.update(id, x => { if (x.state === 'queued') { x.state = 'cancelled'; x.ended = Date.now(); x.why = 'cancelled'; } else if (x.state === 'running') x.cancel = true; else return false; });
    if (r.state === 'cancelled') log(`bench job ${id} cancelled ${Date.now() - r.at}`);
    benchWake();
    return json(res, 200, { ok: true, state: r.state, cancel: !!r.cancel }, noStore);
  }
  async function jobBack(req, res, X) {
    const id = X.m[1];
    const b = parsed(res, X.body);
    if (b === undefined) return;
    const hs = b && typeof b.hs === 'string' && BENCH_HS.test(b.hs) ? b.hs : '';
    // (SPEC 34.3: one taken for lost meanwhile too, a newer loop of the same page having asked before the older one's
    // hand-back came: queued again, its loss taken back)
    let was = false;
    const r = await BENCH.update(id, x => { if (!(x.state === 'running' || (x.state === 'failed' && x.lost)) || !hs || x.hs !== hs || x.to !== 'page' || x.progress) return false; was = !!x.lost; x.state = 'queued'; x.taken = 0; if (!x.own) x.hs = ''; if (was) { delete x.lost; x.ended = 0; x.why = ''; } });
    if (!r || r.state !== 'queued') return json(res, 409, { error: 'the job is not running for that headset, or it has begun' });
    log(`bench job ${id} handed back by ${hs}${was ? ' (its loss taken back)' : ''}`);
    benchWake();
    return json(res, 200, { ok: true }, noStore);
  }
  async function jobProgress(req, res, X) {
    const id = X.m[1], rec = X.rec;
    const b = parsed(res, X.body);
    if (b === undefined) return;
    const u = parseProgress(b);
    if (u.error) return json(res, 400, { error: u.error });
    if (rec.state !== 'running' || (rec.to === 'page' && rec.hs !== u.hs)) return json(res, 200, { ok: false, cancel: rec.state === 'cancelled', state: rec.state }, noStore);
    const r = await BENCH.update(id, x => { x.progress = { step: u.step, of: u.of, note: u.note, at: Date.now() }; });
    if (rec.to === 'page') benchSeen(u.hs, { job: id });
    // (L4, SPEC 37.2: a member with a sync point still ahead stops once its group broke: it would wait there for nobody)
    let stop = '';
    if (r.group) { const GR = await groupOf(r.group.id), why = GR ? gBroken(GR) : ''; if (why && r.steps.some((s, i) => i >= u.step && s.cmd === 'group' && (s.do === 'sync' || s.do === 'room'))) stop = 'the group broke: ' + why; }
    return json(res, 200, { ok: true, cancel: !!r.cancel, ...(stop ? { stop } : {}) }, noStore);
  }
  async function jobResult(req, res, X) {
    const id = X.m[1];
    const b = parsed(res, X.body);
    if (b === undefined) return;
    const u = parseResult(b);
    if (u.error) return json(res, 400, { error: u.error });
    let late = false, was = false;
    const r = await BENCH.update(id, x => {
      // (SPEC 34.3: a job taken for lost whose page still ends it, its result here after all: the result stands, the loss is
      // taken back)
      if (!(x.state === 'running' || (x.state === 'failed' && x.lost)) || (x.to === 'page' && x.hs !== u.result.hs)) { late = true; return false; }
      was = !!x.lost; delete x.lost;
      x.result = u.result; x.ended = Date.now(); x.rb = JSON.stringify(u.result).length;
      x.state = x.cancel ? 'cancelled' : u.result.ok ? 'done' : 'failed';
      x.why = x.cancel ? 'cancelled' : u.result.why;
    });
    if (late) return json(res, 409, { error: `the job is ${r.state}, not running for ${u.result.hs}` });
    log(`bench job ${id} ${r.state} ${r.ended - r.at}${was ? ' (its loss taken back)' : ''}`);
    const h = BH.heads.get(u.result.hs);
    if (h && h.job === id) h.job = '';
    if (r.group) benchWake();   // (L4: its group's sync points learn a member's end at once)
    return json(res, 200, { ok: true }, noStore);
  }
  async function jobAdb(req, res, X) {
    const id = X.m[1];
    const b = parsed(res, X.body);
    if (b === undefined) return;
    const u = parseAdb(b);
    if (u.error) return json(res, 400, { error: u.error });
    await BENCH.update(id, x => { x.adb = u.adb; x.ab = JSON.stringify(u.adb).length; });
    return json(res, 200, { ok: true }, noStore);
  }
  // pic and devshot: a picture as the body (image/jpeg; a devshot image/png too), n in the query
  async function jobShot(req, res, X) {
    const no = noOf(req, res), q = X.url.searchParams, id = X.m[1], sub = X.m[2], rec = X.rec;
    const pic = sub === 'pic', n = +q.get('n'), max = pic ? MAX_PICS : MAX_DEVSHOTS, type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!(Number.isInteger(n) && n >= 1 && n <= max)) return no(400, `n: 1 to ${max}`);
    if (type !== 'image/jpeg' && !(type === 'image/png' && !pic)) return no(415, pic ? 'a picture is image/jpeg' : 'a device screenshot is image/png or image/jpeg');
    if (pic && rec.state !== 'running') return no(409, `the job is ${rec.state}, not running`);
    const buf = await binBody(req, res, pic ? MAX_PIC : MAX_DEVSHOT, `a picture is at most ${pic ? '1' : '4'} MB`);
    if (buf === null) return;
    if (!buf.length) return json(res, 400, { error: 'the picture is empty' });
    // (the jobs' bytes: the oldest ended jobs make room; 507 when the queued and running ones alone fill it)
    const pr = benchPrune(await BENCH.list(), Date.now(), 0, buf.length, id);
    await benchDrop(pr.ids);
    if (pr.bytes + buf.length > MAX_BYTES) return json(res, 507, { error: `the bench keeps at most ${MAX_BYTES >> 20} MB of jobs, and none that has ended is left to delete` });
    await BENCH.putFile(id, pic ? picName(n) : devshotName(n, type), buf);
    await BENCH.update(id, x => {
      const L = pic ? x.pics : x.devshots, e = { n, bytes: buf.length, ...(pic ? {} : { type }) };
      const i = L.findIndex(y => y.n === n);
      if (i >= 0) L[i] = e; else L.push(e);
      L.sort((a, b) => a.n - b.n);
    });
    return json(res, 200, { ok: true, n }, noStore);
  }
  // the jobs' part fails as it always did: in the log by its code, 502 with R2's words or 500
  const jobsSafe = run => async (req, res, X) => {
    try { return await run(req, res, X); } catch (err) {
      log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the bench\'s jobs' });
    }
  };
  // /api/bench/... and /api/overlay/... (the paths api() hands this family), behind the password; the overlay's own routes in
  // relay/overlay.mjs. Every refusal through answerEarly, 405 with the Allow words each path always said, every other path 404
  // 'no such endpoint' (the router, relay/http.mjs). Before the routes: no bench, 404; a bench with no password refuses a page of
  // another origin (on loopback only: no web page the owner opens can post jobs or read results with ACAO *; with a password a
  // page needs it anyway); a job's, a group's and a raw trace's ids are looked up before the method, so an unknown one is 404
  const JOB = /^\/api\/bench\/jobs\/([^/]+)(?:\/(progress|result|pic|adb|devshot|cancel|delete|back)(?:\/(\d{1,2}))?)?$/;
  const jobSub = what => new RegExp('^\\/api\\/bench\\/jobs\\/([^/]+)\\/(' + what + ')$');
  const OVERLAY_ROUTE = { method: '*', path: p => (p === '/api/overlay' || p.startsWith('/api/overlay/') ? [p] : null), run: (req, res, X) => overlayApi(req, res, X.url) };
  const handle = makeRouter(!BENCH ? [OVERLAY_ROUTE, { method: '*', path: p => [p], run: (req, res) => noOf(req, res)(404, 'this relay has no bench') }] : [
    OVERLAY_ROUTE,
    { method: '*', path: p => [p], run: (req, res, X) => {
      if (!TOKEN && req.headers.origin !== undefined && !originAllowed(req.headers.origin, req)) return noOf(req, res)(403, 'origin not allowed: this bench has no password, so only its own pages may use it');
      X.now = Date.now();
      return NEXT;
    } },
    { method: 'POST', path: '/api/bench/rooms', run: (req, res) => benchRoomMake(req, res, noOf(req, res)) },
    { method: 'GET', path: '/api/bench/groups', run: groupsList },
    { method: 'POST', path: '/api/bench/groups', body: lim(MAX_JOB * GROUP_MAX, 'a group'), run: groupNew },
    { method: '*', path: /^\/api\/bench\/groups\/([^/]+)(?:\/(sync|room|cancel))?$/, run: async (req, res, X) => {
      const no = noOf(req, res), gid = X.m[1];
      if (!BENCH_GID.test(gid)) return no(404, 'no such group');
      const G = await groupOf(gid);
      if (!G) return no(404, 'no such group');
      X.G = G;
      return NEXT;
    } },
    { method: 'GET', path: /^\/api\/bench\/groups\/([^/]+)$/, run: (req, res, X) => json(res, 200, gView(X.G), noStore) },
    { method: 'POST', path: /^\/api\/bench\/groups\/([^/]+)\/(cancel)$/, run: groupCancel },
    { method: 'POST', path: /^\/api\/bench\/groups\/([^/]+)\/(sync|room)$/, run: groupArrive },
    // (SPEC 40: preflight's table, a system trace's raw text)
    { method: 'GET', path: '/api/bench/preflight', run: (req, res) => benchPreflight(req, res, noOf(req, res)) },
    { method: 'POST', path: '/api/bench/preflight', run: (req, res) => benchPreflight(req, res, noOf(req, res)) },
    { method: '*', path: /^\/api\/bench\/jobs\/([^/]+)\/systrace\/(\d{1,3})\/(raw|names)$/, run: sysrawSafe(sysrawFind) },
    { method: 'GET', path: /^\/api\/bench\/jobs\/([^/]+)\/systrace\/(\d{1,3})\/(raw|names)$/, run: sysrawSafe(sysrawGet) },
    { method: 'POST', path: /^\/api\/bench\/jobs\/([^/]+)\/systrace\/(\d{1,3})\/(raw|names)$/, run: sysrawSafe(sysrawPut) },
    { method: 'GET', path: '/api/bench', run: jobsSafe(benchList) },
    { method: 'POST', path: '/api/bench/hello', body: lim(MAX_HELLO, 'a hello'), run: jobsSafe(benchHello) },
    { method: 'GET', path: '/api/bench/next', run: jobsSafe(benchNext) },
    { method: 'GET', path: '/api/bench/jobs', run: jobsSafe(jobsList) },
    { method: 'POST', path: '/api/bench/jobs', body: lim(MAX_JOB, 'a job'), run: jobsSafe(jobNew) },
    { method: '*', path: JOB, run: jobsSafe(async (req, res, X) => {
      const no = noOf(req, res), id = X.m[1];
      if (!NOTE_ID.test(id)) return no(404, 'no such job');
      const rec = await BENCH.get(id);
      if (!rec) return no(404, 'no such job');
      X.rec = rec;
      return NEXT;
    }) },
    { method: 'GET', path: /^\/api\/bench\/jobs\/([^/]+)$/, run: (req, res, X) => json(res, 200, X.rec, noStore) },
    // (a picture GET; HEAD and the rest 405 with Allow POST alone, the words it always said)
    { method: 'GET', path: /^\/api\/bench\/jobs\/([^/]+)\/(pic|devshot)(?:\/(\d{1,2}))?$/, allow: 'POST', run: jobsSafe(jobPic) },
    { method: '*', path: /^\/api\/bench\/jobs\/([^/]+)\/([a-z]+)\/(\d{1,2})$/, run: (req, res) => noOf(req, res)(404, 'no such endpoint') },
    { method: 'POST', path: jobSub('cancel'), run: jobsSafe(jobCancel) },
    // (v240) a page hands back a job it has just taken and not begun (no progress yet): it must reload first, its shell
    // being older than the one the site serves; the job is queued again, for any headset unless it was asked for this one
    { method: 'POST', path: jobSub('back'), body: lim(MAX_PROGRESS, 'a hand-back'), run: jobsSafe(jobBack) },
    { method: 'POST', path: jobSub('delete'), run: jobsSafe(async (req, res, X) => { await BENCH.del(X.m[1]); return json(res, 200, { ok: true }, noStore); }) },
    { method: 'POST', path: jobSub('progress'), body: lim(MAX_PROGRESS, 'a progress'), run: jobsSafe(jobProgress) },
    { method: 'POST', path: jobSub('result'), body: lim(MAX_RESULT, 'a result'), run: jobsSafe(jobResult) },
    { method: 'POST', path: jobSub('adb'), body: lim(MAX_ADB, 'the helper\'s lines'), run: jobsSafe(jobAdb) },
    { method: 'POST', path: jobSub('pic|devshot'), run: jobsSafe(jobShot) },
  ], { auth, missing: (req, res) => noOf(req, res)(404, 'no such endpoint'), refuse: (req, res, allow) => noOf(req, res)(405, 'method not allowed', allow ? { Allow: allow } : undefined) });
  // (start: the sweep, every 5 s, as the relay starts; store, scripts, overlay: what /api/ping, the app's files and the start's
  // lines read)
  return { prefix: ['/api/bench', '/api/overlay'], routed: true, handle, start() { if (BENCH) { BH.timer = setInterval(() => benchSweep().catch(() => {}), 5000); BH.timer.unref(); } }, store: BENCH, scripts: BENCH_SCRIPTS, overlay: OVERLAY };
}
