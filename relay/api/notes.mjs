// The developer notebook's endpoints (tools/notes/SPEC.md, "The relay") and the run logs' (tools/notes/SPEC.md, "Run logs"):
// /api/notes/... and /api/logs/..., a family of the relay's API (relay/README.md, "The relay's files"). Its state is made by
// makeNotesApi(ctx), called once by relay/server.mjs; nothing runs on import. The pure rules stay in relay/notes.mjs, which
// tools/notes/notes.mjs imports.
import path from 'node:path';
import { R2Error } from '../r2.mjs';
import { MAX_BODY as NOTE_BODY, MAX_NOTES, MAX_UPDATE, NOTE_ID, newId, parseNote, parseUpdate, folderStore as notesFolder, r2Store as notesR2,
  LOGS_DIR, MAX_LOGS, AUTO_KEEP, AUTO_DAYS, ROOM_KEEP, ROOM_DAYS, MAX_LOG_START, MAX_PART, parseLogStart, parseLogPart, logFolderStore, logR2Store } from '../notes.mjs';
import { json, noStore, answerEarly, smallBody, sendBytes } from '../http.mjs';

export function makeNotesApi(ctx) {
  const { OPT, LIM, log, tally, clientOf, fill, wait, NOTES_ON, NOTES_DIR, R2C, RX, SCENES, storeSays } = ctx;
  // ---- the developer notebook (tools/notes/SPEC.md, "The relay"; relay/notes.mjs): POST /api/notes keeps a note, GET lists
  // them (newest first) or reads one, its audio and its pictures (with byte ranges), POST /api/notes/<id> sets its status and
  // transcript, POST /api/notes/<id>/delete removes it. GET and POST only (CORS). Never a note's words, a name or a
  // transcript in a log line: `note <id> <bytes>` at most.
  const NOTES = !NOTES_ON ? null : NOTES_DIR ? notesFolder(NOTES_DIR) : R2C ? notesR2(RX, R2C.prefix + '.notes/') : notesFolder(path.join(SCENES, '.notes'));
  // nonce -> { id, pending }, built from the store's notes on first use (both backends)
  let NONCES = null;
  const nonceIndex = () => (NONCES ||= NOTES.list().then(rows => { const m = new Map(); for (const s of rows) if (s.nonce) m.set(s.nonce, { id: s.id, pending: false }); return m; }).catch(err => { NONCES = null; throw err; }));
  async function notesApi(req, res, url) {
    const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
    if (!NOTES) return no(404, 'this relay keeps no notes');
    const p = url.pathname, m = /^\/api\/notes(?:\/([^/]+)(?:\/(audio|delete|shot\/([12])))?)?$/.exec(p);
    if (!m) return no(404, 'no such endpoint');
    const [, id, sub, shot] = m;
    const fail = err => {
      log('notes: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the notes' });
    };
    try {
      if (!id) {
        if (req.method === 'GET') return json(res, 200, { notes: await NOTES.list() }, noStore);
        if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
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
      if (!NOTE_ID.test(id)) return no(404, 'no such note');
      if (sub === 'delete') {
        if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
        if (!await NOTES.del(id)) return no(404, 'no such note');
        return json(res, 200, { ok: true }, noStore);
      }
      if (!sub) {
        if (req.method === 'GET') {
          const n = await NOTES.get(id);
          return n ? json(res, 200, n, noStore) : no(404, 'no such note');
        }
        if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
        const text = await smallBody(req, res, MAX_UPDATE, 'at most 256 KB');
        if (text === null) return;
        let b = null;
        try { b = JSON.parse(text); } catch { /* said below */ }
        const u = parseUpdate(b);
        if (u.error) return json(res, 400, { error: u.error });
        const n = await NOTES.update(id, u.patch);
        return n ? json(res, 200, n, noStore) : no(404, 'no such note');
      }
      // audio and pictures: the bytes with their type, one byte range, never kept
      if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'method not allowed', { Allow: 'GET, HEAD' });
      const n = await NOTES.get(id);
      if (!n) return no(404, 'no such note');
      const meta = shot ? (n.shots || [])[+shot - 1] : n.audio;
      if (!meta || !meta.file) return no(404, shot ? 'no such picture' : 'this note has no recording');
      const f = await NOTES.file(id, meta.file);
      if (!f) return no(404, 'the file is gone');
      return sendBytes(req, res, f.buf, shot ? 'image/jpeg' : meta.type);
    } catch (err) { fail(err); }
  }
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
  async function logsApi(req, res, url) {
    const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
    if (!LOGS) return no(404, 'this relay keeps no notes');
    const m = /^\/api\/logs(?:\/([^/]+)(?:\/(delete))?)?$/.exec(url.pathname);
    if (!m) return no(404, 'no such endpoint');
    const [, id, sub] = m;
    try {
      if (!id) {
        if (req.method === 'GET') return json(res, 200, { logs: await LOGS.list() }, noStore);
        if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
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
      if (!NOTE_ID.test(id)) return no(404, 'no such run');
      if (sub === 'delete') {
        if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
        if (!await LOGS.del(id)) return no(404, 'no such run');
        return json(res, 200, { ok: true }, noStore);
      }
      if (req.method === 'GET') {
        const g = await LOGS.full(id);
        return g ? json(res, 200, g, noStore) : no(404, 'no such run');
      }
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      const text = await smallBody(req, res, MAX_PART, `a part is at most ${MAX_PART >> 10} KB`);
      if (text === null) return;
      let b = null;
      try { b = JSON.parse(text); } catch { /* said below */ }
      const u = parseLogPart(b);
      if (u.error) return json(res, 400, { error: u.error });
      const r = await LOGS.append(id, u.seq, u.rows, u.end);
      if (!r) return no(404, 'no such run');
      if (r.error) return json(res, r.status, { error: r.error });
      if (u.end) log(`log ${id} ended ${r.log.size}`);
      return json(res, 200, { ok: true, parts: r.log.parts.length, rows: r.log.rows, events: r.log.events, size: r.log.size, ended: r.log.ended }, noStore);
    } catch (err) {
      log('logs: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the run logs' });
    }
  }
  // /api/notes/... and /api/logs/... (the paths api() hands this family); store: the notes' (the bench keeps its jobs beside it)
  function handle(req, res, url) {
    const p = url.pathname;
    if (p === '/api/logs' || p.startsWith('/api/logs/')) return logsApi(req, res, url);
    return notesApi(req, res, url);
  }
  return { prefix: ['/api/notes', '/api/logs'], handle, store: NOTES };
}
