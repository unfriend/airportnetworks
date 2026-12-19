// The developer notebook's endpoints (tools/notes/SPEC.md, "The relay") and the run logs' (tools/notes/SPEC.md, "Run logs"):
// /api/notes/... and /api/logs/..., a family of the relay's API (relay/README.md, "The relay's files"). Its state is made by
// makeNotesApi(ctx), called once by relay/server.mjs; nothing runs on import. The pure rules stay in relay/notes.mjs, which
// tools/notes/notes.mjs imports.
import path from 'node:path';
import { R2Error } from '../r2.mjs';
import { MAX_BODY as NOTE_BODY, MAX_NOTES, MAX_UPDATE, NOTE_ID, newId, parseNote, parseUpdate, folderStore as notesFolder, r2Store as notesR2,
  LOGS_DIR, MAX_LOGS, AUTO_KEEP, AUTO_DAYS, ROOM_KEEP, ROOM_DAYS, MAX_LOG_START, MAX_PART, parseLogStart, parseLogPart, logFolderStore, logR2Store } from '../notes.mjs';
import { json, noStore, answerEarly, smallBody, sendBytes, makeRouter } from '../http.mjs';

export function makeNotesApi(ctx) {
  const { auth, OPT, LIM, log, tally, clientOf, fill, wait, NOTES_ON, NOTES_DIR, R2C, RX, SCENES, storeSays } = ctx;
  // ---- the developer notebook (tools/notes/SPEC.md, "The relay"; relay/notes.mjs): POST /api/notes keeps a note, GET lists
  // them (newest first) or reads one, its audio and its pictures (with byte ranges), POST /api/notes/<id> sets its status and
  // transcript, POST /api/notes/<id>/delete removes it. GET and POST only (CORS). Never a note's words, a name or a
  // transcript in a log line: `note <id> <bytes>` at most.
  const NOTES = !NOTES_ON ? null : NOTES_DIR ? notesFolder(NOTES_DIR) : R2C ? notesR2(RX, R2C.prefix + '.notes/') : notesFolder(path.join(SCENES, '.notes'));
  // nonce -> { id, pending }, built from the store's notes on first use (both backends)
  let NONCES = null;
  const nonceIndex = () => (NONCES ||= NOTES.list().then(rows => { const m = new Map(); for (const s of rows) if (s.nonce) m.set(s.nonce, { id: s.id, pending: false }); return m; }).catch(err => { NONCES = null; throw err; }));
  // the family's refusals, through answerEarly; a storage error of any route said in the log by its code (never a note's
  // words or a row)
  const no = (req, res, status, error, extra) => answerEarly(req, res, status, { error }, extra);
  const safe = (what, words) => run => async (req, res, x) => {
    try { return await run(req, res, x); } catch (err) {
      log(what + ': storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : words });
    }
  };
  const noted = safe('notes', 'cannot read or write the notes');
  // POST /api/notes: a note kept (its body read after the limit per address)
  async function noteNew(req, res) {
    const who = LIM.notes ? clientOf(req) : null;
    if (who && fill(who, 'n', LIM.notes) < 1) { tally('requests refused: too many notes from one address'); return answerEarly(req, res, 429, { error: 'too many notes from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'n', LIM.notes)) }); }
    const text = await smallBody(req, res, NOTE_BODY, `a note is at most ${NOTE_BODY >> 20} MB`);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const got = Date.now(), r = parseNote(b, got, { bench: !!OPT.bench });   // (a replay snapshot only on the bench's relay, tools/bench/SPEC.md 24.3)
    if (r.error) return json(res, 400, { error: r.error });
    // a note sent twice (a retry after an answer was lost) is kept once: by the client's nonce
    const nx = r.note.nonce ? await nonceIndex() : null, was = nx && nx.get(r.note.nonce);
    if (was && (was.pending || await NOTES.exists(was.id))) return json(res, 200, { id: was.id, again: true }, noStore);
    if (await NOTES.count() >= MAX_NOTES) return json(res, 507, { error: `at most ${MAX_NOTES} notes are kept: delete some` });
    let nid = newId(got);
    for (let i = 0; i < 5 && await NOTES.exists(nid); i++) nid = newId(got);
    r.note.id = nid;
    if (nx) nx.set(r.note.nonce, { id: nid, pending: true });
    r.note.size = (r.audio ? r.audio.buf.length : 0) + r.shots.reduce((n, s) => n + s.buf.length, 0) + text.length;
    try { await NOTES.put(nid, r.note, r.audio, r.shots); } catch (err) { if (nx) nx.delete(r.note.nonce); throw err; }
    if (nx) nx.set(r.note.nonce, { id: nid, pending: false });
    if (who) who.n = Math.max(0, fill(who, 'n', LIM.notes) - 1);
    log(`note ${nid} ${r.note.size}`);
    return json(res, 201, { id: nid, ...(r.warn ? { warn: r.warn } : {}) }, noStore);
  }
  // a note's audio or picture: the bytes with their type, one byte range, never kept
  async function noteFile(req, res, id, shot) {
    const n = await NOTES.get(id);
    if (!n) return no(req, res, 404, 'no such note');
    const meta = shot ? (n.shots || [])[+shot - 1] : n.audio;
    if (!meta || !meta.file) return no(req, res, 404, shot ? 'no such picture' : 'this note has no recording');
    const f = await NOTES.file(id, meta.file);
    if (!f) return no(req, res, 404, 'the file is gone');
    return sendBytes(req, res, f.buf, shot ? 'image/jpeg' : meta.type);
  }
  const NOTE_PATH = /^\/api\/notes\/([^/]+)(?:\/(audio|delete|shot\/([12])))?$/;
  const NOTE_ROUTES = [
    { method: 'GET', path: '/api/notes', run: noted(async (req, res) => json(res, 200, { notes: await NOTES.list() }, noStore)) },
    { method: 'POST', path: '/api/notes', run: noted(noteNew) },
    { method: '*', path: p => { const m = NOTE_PATH.exec(p); return m && !NOTE_ID.test(m[1]) ? m : null; }, run: (req, res) => no(req, res, 404, 'no such note') },
    { method: 'POST', path: /^\/api\/notes\/([^/]+)\/delete$/, run: noted(async (req, res, x) => (!await NOTES.del(x.m[1]) ? no(req, res, 404, 'no such note') : json(res, 200, { ok: true }, noStore))) },
    { method: 'GET', path: /^\/api\/notes\/([^/]+)$/, run: noted(async (req, res, x) => { const n = await NOTES.get(x.m[1]); return n ? json(res, 200, n, noStore) : no(req, res, 404, 'no such note'); }) },
    { method: 'POST', path: /^\/api\/notes\/([^/]+)$/, body: { max: MAX_UPDATE, error: 'at most 256 KB' }, run: noted(async (req, res, x) => {
      let b = null;
      try { b = JSON.parse(x.body); } catch { /* said below */ }
      const u = parseUpdate(b);
      if (u.error) return json(res, 400, { error: u.error });
      const n = await NOTES.update(x.m[1], u.patch);
      return n ? json(res, 200, n, noStore) : no(req, res, 404, 'no such note');
    }) },
    { method: ['GET', 'HEAD'], path: /^\/api\/notes\/([^/]+)\/(audio|shot\/([12]))$/, run: noted((req, res, x) => noteFile(req, res, x.m[1], x.m[3])) },
  ];
  // ---- run logs (tools/notes/SPEC.md, "Run logs"; relay/notes.mjs): kept beside the notes (their .logs/), on and off with them.
  // POST /api/logs begins a run (201 { id }; a nonce sent again: 200 { id, again }), POST /api/logs/<id> { seq, rows, end? }
  // adds a part (sent again under the same seq, it replaces itself), GET /api/logs lists the runs (newest first), GET
  // /api/logs/<id> is one with all its rows, POST /api/logs/<id>/delete removes it. Never a row in a log line: `log <id>
  // <part> <bytes>` at most (and only for the start and the end)
  const LOGS = !NOTES ? null : NOTES_DIR ? logFolderStore(path.join(NOTES_DIR, LOGS_DIR)) : R2C ? logR2Store(RX, R2C.prefix + '.notes/' + LOGS_DIR + '/') : logFolderStore(path.join(SCENES, '.notes', LOGS_DIR));
  let LOG_NONCES = null;
  const logNonces = () => (LOG_NONCES ||= LOGS.list().then(rows => { const m = new Map(); for (const s of rows) if (s.nonce) m.set(s.nonce, s.id); return m; }).catch(err => { LOG_NONCES = null; throw err; }));
  // (v237) the runs recorded by themselves kept bounded, as one more begins: the newest AUTO_KEEP - 1 kept (the new one makes
  // AUTO_KEEP), none whose last part is older than AUTO_DAYS; a run still being sent (not ended, a part in the last ten
  // minutes) is left. Runs recorded by hand and performance runs (no auto) are never touched. room (v330): the runs the room's
  // switch started (why 'room') instead, ROOM_KEEP and ROOM_DAYS
  async function logsPrune(now = Date.now(), room = false) {
    const [keep, days, what] = room ? [ROOM_KEEP, ROOM_DAYS, 'room'] : [AUTO_KEEP, AUTO_DAYS, 'automatic'];
    const mine = (await LOGS.list()).filter(s => (room ? s.why === 'room' : s.auto));   // (newest first)
    let n = 0;
    for (const [i, s] of mine.entries()) {
      const last = s.upd || s.got || 0;
      if (!(i >= keep - 1 || now - last > days * 86400000) || (!s.ended && now - last < 600000)) continue;
      if (await LOGS.del(s.id)) n++;
    }
    if (n) log(`logs: ${n} ${what} run${n === 1 ? '' : 's'} pruned`);
    return n;
  }
  const logged = safe('logs', 'cannot read or write the run logs');
  // POST /api/logs: a run begun (its body read after the limit per address)
  async function logNew(req, res) {
    const who = LIM.notes ? clientOf(req) : null;
    if (who && fill(who, 'n', LIM.notes) < 1) { tally('requests refused: too many notes from one address'); return answerEarly(req, res, 429, { error: 'too many notes from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'n', LIM.notes)) }); }
    const text = await smallBody(req, res, MAX_LOG_START, `a run's start is at most ${MAX_LOG_START >> 10} KB`);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const got = Date.now(), r = parseLogStart(b, got);
    if (r.error) return json(res, 400, { error: r.error });
    // a start sent again with its nonce gets the first one's run. (v331) The nonce is taken before anything is awaited
    // (a pending start's entry is { p }, its run's id once written): two starts of one run at once were two runs (room
    // FJV, 8 December 2026: 20261208-145302-nfoq and -uhse, one nonce, 145 ms apart), as each missed the other's
    const nx = r.log.nonce ? await logNonces() : null;
    for (let was; nx && (was = nx.get(r.log.nonce));) {
      const id = typeof was === 'string' ? (await LOGS.exists(was) ? was : null) : await was.p;
      if (id) return json(res, 200, { id, again: true }, noStore);
      if (nx.get(r.log.nonce) === was) { nx.delete(r.log.nonce); break; }   // (a pruned or deleted run's, or a start that failed: free again)
    }
    let settle = null;
    if (nx) {
      let done; const p = new Promise(go => { done = go; }), mine = { p };
      nx.set(r.log.nonce, mine);
      settle = id => { if (!settle) return; settle = null; if (id) nx.set(r.log.nonce, id); else if (nx.get(r.log.nonce) === mine) nx.delete(r.log.nonce); done(id); };
    }
    let nid;
    try {
      if (r.log.auto || r.log.why === 'room') await logsPrune(got, r.log.why === 'room');   // (a nonce of a pruned run left in nx is harmless: was is checked to exist)
      if (await LOGS.count() >= MAX_LOGS) { if (settle) settle(null); return json(res, 507, { error: `at most ${MAX_LOGS} run logs are kept: delete some` }); }
      nid = newId(got);
      for (let i = 0; i < 5 && await LOGS.exists(nid); i++) nid = newId(got);
      r.log.id = nid;
      await LOGS.put(nid, r.log);
    } catch (err) { if (settle) settle(null); throw err; }
    if (settle) settle(nid);
    if (who) who.n = Math.max(0, fill(who, 'n', LIM.notes) - 1);
    log(`log ${nid} begun${r.log.auto ? ' (auto)' : ''}`);
    return json(res, 201, { id: nid }, noStore);
  }
  const LOG_PATH = /^\/api\/logs\/([^/]+)(?:\/delete)?$/;
  const LOG_ROUTES = [
    { method: 'GET', path: '/api/logs', run: logged(async (req, res) => json(res, 200, { logs: await LOGS.list() }, noStore)) },
    { method: 'POST', path: '/api/logs', run: logged(logNew) },
    { method: '*', path: p => { const m = LOG_PATH.exec(p); return m && !NOTE_ID.test(m[1]) ? m : null; }, run: (req, res) => no(req, res, 404, 'no such run') },
    { method: 'POST', path: /^\/api\/logs\/([^/]+)\/delete$/, run: logged(async (req, res, x) => (!await LOGS.del(x.m[1]) ? no(req, res, 404, 'no such run') : json(res, 200, { ok: true }, noStore))) },
    { method: 'GET', path: /^\/api\/logs\/([^/]+)$/, run: logged(async (req, res, x) => { const g = await LOGS.full(x.m[1]); return g ? json(res, 200, g, noStore) : no(req, res, 404, 'no such run'); }) },
    { method: 'POST', path: /^\/api\/logs\/([^/]+)$/, body: { max: MAX_PART, error: `a part is at most ${MAX_PART >> 10} KB` }, run: logged(async (req, res, x) => {
      const id = x.m[1];
      let b = null;
      try { b = JSON.parse(x.body); } catch { /* said below */ }
      const u = parseLogPart(b);
      if (u.error) return json(res, 400, { error: u.error });
      const r = await LOGS.append(id, u.seq, u.rows, u.end);
      if (!r) return no(req, res, 404, 'no such run');
      if (r.error) return json(res, r.status, { error: r.error });
      if (u.end) log(`log ${id} ended ${r.log.size}`);
      return json(res, 200, { ok: true, parts: r.log.parts.length, rows: r.log.rows, events: r.log.events, size: r.log.size, ended: r.log.ended }, noStore);
    }) },
  ];
  // /api/notes/... and /api/logs/... (the paths api() hands this family), behind the password: each list GET, a new one POST;
  // a note GET, its update POST, its audio and pictures GET and HEAD, its delete POST; a run GET, a part POST, its delete
  // POST. An id of another shape 404 whatever the method; 405 with Allow, every refusal through answerEarly (the router,
  // relay/http.mjs). store: the notes' (the bench keeps its jobs beside it)
  const handle = makeRouter(!NOTES ? [{ method: '*', path: p => [p], run: (req, res) => no(req, res, 404, 'this relay keeps no notes') }] : [...NOTE_ROUTES, ...LOG_ROUTES],
    { auth, missing: (req, res) => no(req, res, 404, 'no such endpoint'), refuse: (req, res, allow) => no(req, res, 405, 'method not allowed', allow ? { Allow: allow } : undefined) });
  return { prefix: ['/api/notes', '/api/logs'], routed: true, handle, store: NOTES };
}
