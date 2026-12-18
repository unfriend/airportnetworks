// The headsets' logs (--logs <dir>, --lan): POST /api/log, what a headset logs about its room alignment, a family of the
// relay's API (relay/README.md, "The relay's files"). Made once by relay/server.mjs (ctx); nothing runs on import.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { json } from '../http.mjs';

export function makeLogsApi(ctx) {
  const { OPT, TOKEN, LOG_TOKEN, UNLISTED, log, tally, tokenMatches, givenToken, str, CODE, ID } = ctx;
  // --logs: what a headset logs about its room alignment (shared.js sends it every 10 s), one JSON line per entry in
  // <dir>/<day>-<room>-<name>-<member>.jsonl, so two headsets' numbers can be compared afterwards
  const MAX_LOG_BODY = 1 << 20, MAX_LOG_FILE = 20 << 20, LOGGED = new Map();
  // With a token (--log-token, RELAY_LOG_TOKEN; --public needs one) only a request that brings it is kept. One without
  // any is answered as if logs were off, so a page that has none stops sending (shared.js, upload); a wrong one is 403.
  // Both before the body is read.
  const tokenOk = t => { const a = Buffer.from(String(t)), b = Buffer.from(LOG_TOKEN); return a.length === b.length && crypto.timingSafeEqual(a, b); };
  // (v145: a request that brought the relay's password, which every API call needs once one is set, is kept in place of the
  // log token: the app sends Authorization with its log POSTs, so a public relay with a password needs no second secret)
  function saveLog(req, res, url) {
    if (!OPT.logs) return json(res, 404, { error: 'logs are off (start the relay with --logs <dir>, or --lan)' });
    const byPassword = !!TOKEN && tokenMatches(givenToken(req, url));
    if (LOG_TOKEN && !byPassword) {
      const t = req.headers['x-log-token'];
      if (t === undefined) { res.setHeader('Connection', 'close'); return json(res, 404, { error: 'logs are off for pages without the relay\'s log token' }); }
      if (!tokenOk(t)) { res.setHeader('Connection', 'close'); tally('logs refused: a wrong token'); return json(res, 403, { error: 'wrong log token' }); }
    }
    const parts = [];
    let n = 0;
    req.on('data', c => { if ((n += c.length) <= MAX_LOG_BODY) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
    req.on('end', () => {
      if (res.headersSent) return;
      try { keepLog(parts, res); } catch (err) { if (!res.headersSent) json(res, 400, { error: 'bad log: ' + err.message }); }
    });
  }
  function keepLog(parts, res) {
    let b;
    try { b = JSON.parse(Buffer.concat(parts).toString()); } catch { return json(res, 400, { error: 'body is not JSON' }); }
    if (!b || typeof b !== 'object' || typeof b.room !== 'string' || !CODE.test(b.room) || typeof b.id !== 'string' || !ID.test(b.id) ||
      !Array.isArray(b.entries) || b.entries.length > 2000) return json(res, 400, { error: 'room, id and entries needed' });
    const now = Date.now();
    if (now - (LOGGED.get(b.id) || 0) < 1000) return json(res, 429, { error: 'one a second' });
    LOGGED.set(b.id, now);
    if (LOGGED.size > 1000) LOGGED.delete(LOGGED.keys().next().value);
    const name = String(b.name || '').replace(/[^\w-]/g, '').slice(0, 24) || 'someone';
    const file = path.join(OPT.logs, `${new Date(now).toISOString().slice(0, 10)}-${b.room}-${name}-${b.id.slice(0, 6)}.jsonl`);
    const lines = b.entries.filter(e => e && typeof e === 'object' && !Array.isArray(e)).map(e => JSON.stringify({ at: now, kind: str(b.kind, 16), ...e }) + '\n').join('');
    try {
      fs.mkdirSync(OPT.logs, { recursive: true });
      let size = 0;
      try { size = fs.statSync(file).size; } catch { /* a new file */ }
      if (size + lines.length > MAX_LOG_FILE) return json(res, 507, { error: 'the log file is full' });
      if (!size) log(UNLISTED ? `log started (${b.room}, ${b.id.slice(0, 6)})` : `log ${path.relative(process.cwd(), file)} started (${b.room}, ${name})`);   // (--unlisted: no name, nor the file's, which holds it)
      fs.appendFileSync(file, lines);
    } catch (err) { return json(res, 500, { error: 'cannot write the log: ' + err.message }); }
    json(res, 200, { lines: lines ? lines.split('\n').length - 1 : 0 });
  }
  // /api/log (the paths api() hands this family): POST alone
  function handle(req, res, url) {
    if (url.pathname === '/api/log' && req.method === 'POST') return saveLog(req, res, url);
    if (url.pathname === '/api/log') return json(res, 405, { error: 'method not allowed' });
    json(res, 404, { error: 'not found' });
  }
  return { prefix: ['/api/log'], handle };
}
