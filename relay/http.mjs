// The relay's HTTP answers, shared by relay/server.mjs and its families of endpoints (relay/api/): pure helpers, no state
// and nothing run on import (relay/README.md, "The relay's files").

// an answer: its status, body and type, never kept by a cache (extra: more headers)
export function reply(res, status, body, type, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', ...extra });
  res.end(body);
}
export const json = (res, status, obj, extra) => reply(res, status, JSON.stringify(obj), 'application/json', extra);
export const plain = (res, status, text, extra) => reply(res, status, text + '\n', 'text/plain; charset=utf-8', extra);
export const noStore = { 'Cache-Control': 'no-store' };
// one Server-Sent Event to a page's stream (--watch's /api/watch, the scenes' /api/scenes/watch); a stream already gone is let be
export const sse = (res, event, data) => { try { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); } catch { /* gone */ } };

// the API and the introduction server, for pages on another origin (GitHub Pages): cors(req, res) true when answered. rule:
// --origin or --public (those origins alone); allowed(origin, req) the server's originAllowed; tally its count of refusals
export function makeCors({ rule: ORIGIN_RULE, allowed: originAllowed, tally }) {
  return function cors(req, res) {   // the API and the introduction server, for pages on another origin (GitHub Pages); true: answered
    if (ORIGIN_RULE) {   // (--origin, --public: those origins alone, the one asking named; another origin is refused outright)
      res.setHeader('Vary', 'Origin');
      const o = req.headers.origin;
      if (o !== undefined && !originAllowed(o, req)) { tally('requests refused: origin not allowed'); json(res, 403, { error: 'origin not allowed' }); return true; }
      if (o !== undefined) res.setHeader('Access-Control-Allow-Origin', o);
    } else res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.method !== 'OPTIONS') return false;
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, Range, X-Log-Token', 'Access-Control-Max-Age': '600',
      ...(req.headers['access-control-request-private-network'] ? { 'Access-Control-Allow-Private-Network': 'true' } : {}) });
    res.end();
    return true;
  };
}

const DRAIN = 16 << 20;
// an answer given before the body is read (or past its limit): the rest of the body read and thrown away, so the answer
// reaches the page (a socket closed with unread data may lose it on the way), but not for ever
export function answerEarly(req, res, status, body, extra) {
  if (!res.headersSent) json(res, status, body, extra);
  if (req.complete || req.destroyed) return;
  let n = 0;
  const stop = () => { clearTimeout(t); req.socket.destroy(); };
  const t = setTimeout(stop, 10000);
  req.on('data', c => { if ((n += c.length) > DRAIN) stop(); });
  req.on('end', () => clearTimeout(t));
  req.on('close', () => clearTimeout(t));
  req.resume();
}
// a small body (JSON) as text, or null when it was too big (answered) or cut short
export function smallBody(req, res, max, error = 'body too big') {
  return new Promise(done => {
    const parts = [];
    let n = 0, over = false;
    req.on('data', c => { if (over) return; if ((n += c.length) <= max) parts.push(c); else { over = true; answerEarly(req, res, 413, { error }); done(null); } });
    req.on('end', () => { if (!over) done(Buffer.concat(parts).toString()); });
    req.on('error', () => done(null));
    req.on('close', () => { if (!req.complete) done(null); });
  });
}
// a binary body (a picture) as a Buffer, or null when it was too big (answered) or cut short
export function binBody(req, res, max, error) {
  return new Promise(done => {
    const parts = [];
    let n = 0, over = false;
    req.on('data', c => { if (over) return; if ((n += c.length) <= max) parts.push(c); else { over = true; answerEarly(req, res, 413, { error }); done(null); } });
    req.on('end', () => { if (!over) done(Buffer.concat(parts)); });
    req.on('error', () => done(null));
    req.on('close', () => { if (!req.complete) done(null); });
  });
}
// bytes as a note's file: its type, one byte range (the audio element asks for them), no-store, nosniff
export function sendBytes(req, res, buf, type) {
  const head = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length' };
  const r = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim());
  let status = 200, out = buf;
  if (r && (r[1] || r[2])) {
    const start = r[1] ? +r[1] : Math.max(0, buf.length - +r[2]), end = r[1] && r[2] ? Math.min(+r[2], buf.length - 1) : buf.length - 1;
    if (start >= buf.length || start > end || (!r[1] && +r[2] === 0)) { res.writeHead(416, { ...head, 'Content-Range': `bytes */${buf.length}`, 'Content-Length': 0 }); return res.end(); }
    status = 206; out = buf.subarray(start, end + 1);
    head['Content-Range'] = `bytes ${start}-${end}/${buf.length}`;
  }
  res.writeHead(status, { ...head, 'Content-Length': out.length });
  res.end(req.method === 'HEAD' ? undefined : out);
}

// ---- the route table (relay/README.md, "The relay's files"): a family's endpoints as data, and one router that answers what
// every family answers alike. A route is { method, path, open?, body?, allow?, run }:
//   method  'GET', a list (['GET', 'HEAD']), or '*', any: a family's own refusals that come before the method's (a store
//           that is off, a job looked up), whose run gives NEXT (or a promise of it) to go on down the table
//   path    the path exactly, a RegExp of it, or a function of it giving a match or null; run finds the match in x.m
//   open    answered before the password (GET /api/health alone)
//   body    { max, error, bin }: the body read before run (x.body, its text, or a Buffer with bin); past max, 413 with error
//   allow   the 405's Allow words where they are not the methods of the routes on that path (the words each family says);
//           false: none
//   run     (req, res, x), x holding url, m and body
// makeRouter(routes, { auth, missing, refuse }): the open routes first, then the password (auth(req, res, url): true when it
// may go on, else answered), then the first route whose path and method fit. A path that fits only with other methods is
// refuse(req, res, allow) (405), one that no route has missing(req, res, url) (404): each family says them in its own words
export const NEXT = Symbol('next');
const fits = (r, method) => r.method === '*' || (Array.isArray(r.method) ? r.method.includes(method) : r.method === method);
const pathOf = (r, p) => typeof r.path === 'string' ? (r.path === p ? [p] : null) : r.path instanceof RegExp ? r.path.exec(p) : r.path(p);
export function makeRouter(routes, { auth = null, missing = (req, res) => json(res, 404, { error: 'not found' }), refuse = (req, res) => json(res, 405, { error: 'method not allowed' }) } = {}) {
  return function route(req, res, url) {
    const p = url.pathname, x = { url };
    for (const r of routes) if (r.open && fits(r, req.method)) { const m = pathOf(r, p); if (m) { x.m = m; return go(r); } }
    if (auth && !auth(req, res, url)) return;
    let first = null;
    const methods = [];
    return walk(0);
    function walk(i) {
      for (; i < routes.length; i++) {
        const r = routes[i], m = pathOf(r, p);
        if (!m) continue;
        if (!fits(r, req.method)) {
          first ||= r;
          for (const k of [].concat(r.method)) if (!methods.includes(k)) methods.push(k);
          continue;
        }
        x.m = m;
        if (r.method !== '*') return go(r);
        const v = r.run(req, res, x), at = i;
        if (v === NEXT) continue;
        return v && typeof v.then === 'function' ? v.then(w => (w === NEXT ? walk(at + 1) : w)) : v;
      }
      if (first) return refuse(req, res, first.allow === false ? undefined : first.allow !== undefined ? first.allow : methods.join(', '));
      return missing(req, res, url);
    }
    function go(r) {
      if (!r.body) return r.run(req, res, x);
      return (r.body.bin ? binBody : smallBody)(req, res, r.body.max, r.body.error).then(b => { if (b === null) return; x.body = b; return r.run(req, res, x); });
    }
  };
}
