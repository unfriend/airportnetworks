// The shared networks' endpoints (relay/nets.mjs; packages/ppicell/src/SPEC.md, "Stage 3"): /api/nets/..., a family of the
// relay's API (relay/README.md, "The relay's files"). Its state is made by makeNetsApi(ctx), called once by relay/server.mjs;
// nothing runs on import. The pure rules stay in relay/nets.mjs.
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { R2Error } from '../r2.mjs';
import { MAX_BODY as NET_BODY, MAX_NETS, NET_ID, parseNet, gzip as netGzip, folderStore as netsFolder, r2Store as netsR2 } from '../nets.mjs';
import { json, noStore, answerEarly, smallBody, makeRouter } from '../http.mjs';

const gunzip = promisify(zlib.gunzip);

export function makeNetsApi(ctx) {
  const { auth, LIM, log, tally, clientOf, fill, wait, NETS_ON, NETS_DIR, NETS_MAX, R2C, RX, SCENES, storeSays } = ctx;
  // ---- shared networks (relay/nets.mjs; packages/ppicell/src/SPEC.md, "Stage 3"): POST /api/nets keeps one (201 { id };
  // the same network again: 200 { id, again: true }, never written twice), GET /api/nets lists them (newest first), GET
  // /api/nets/<id> is one (the JSON, gzipped when the asker takes it), POST /api/nets/<id>/delete removes it. GET and POST
  // only (CORS). Never a network's name or a protein in a log line: `net <id> <bytes>` at most.
  const NETS = !NETS_ON ? null : NETS_DIR ? netsFolder(NETS_DIR) : R2C ? netsR2(RX, R2C.prefix + '.nets/') : netsFolder(path.join(SCENES, '.nets'));
  let NETS_Q = Promise.resolve();
  const netsOne = f => { const p = NETS_Q.then(f); NETS_Q = p.catch(() => {}); return p; };
  const no = (req, res, status, error, extra) => answerEarly(req, res, status, { error }, extra);
  // (a storage error, of any route: said in the log by its code, never a network's name)
  const safe = run => async (req, res, x) => {
    try { return await run(req, res, x); } catch (err) {
      log('nets: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
      if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the shared networks' });
    }
  };
  // POST /api/nets: one kept (the body read after the limit per address)
  async function netNew(req, res) {
    // (the token taken before the body is read, so a refused or failed try counts too; given back only for a network
    // already kept, which writes nothing)
    const who = LIM.nets ? clientOf(req) : null;
    if (who && fill(who, 'w', LIM.nets) < 1) { tally('requests refused: too many shared networks from one address'); return answerEarly(req, res, 429, { error: 'too many networks from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'w', LIM.nets)) }); }
    if (who) who.w = Math.max(0, fill(who, 'w', LIM.nets) - 1);
    const text = await smallBody(req, res, NET_BODY, `a shared network is at most ${NET_BODY >> 20} MB`);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const r = parseNet(b);
    if (r.error) return json(res, 400, { error: r.error });
    const gz = await netGzip(r.canon);
    r.meta.gz = gz.length;
    // (one put at a time: the caps are checked and the network written in one turn, so a burst cannot pass them)
    const out = await netsOne(async () => {
      if (await NETS.meta(r.id)) return 'again';
      const all = await NETS.list();
      if (all.length >= MAX_NETS) return { error: `at most ${MAX_NETS} shared networks are kept: remove some` };
      const used = all.reduce((t, m) => t + (m.gz || 0), 0);
      if (used + gz.length > NETS_MAX) return { error: `this relay keeps at most ${Math.round(NETS_MAX / (1 << 20))} MB of shared networks and is full: remove some` };
      await NETS.put(r.id, r.meta, gz);
      return 'new';
    });
    if (out === 'again') { if (who) who.w = Math.min(2 * LIM.nets, fill(who, 'w', LIM.nets) + 1); return json(res, 200, { id: r.id, again: true }, noStore); }
    if (out.error) return json(res, 507, { error: out.error });
    log(`net ${r.id} ${r.canon.length}`);
    return json(res, 201, { id: r.id }, noStore);
  }
  // GET /api/nets/<id>: the JSON, gzipped when the asker takes it
  async function netGet(req, res, id) {
    const gz = await NETS.data(id);
    if (!gz) return no(req, res, 404, 'no such network');
    const takes = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
    const body = takes ? gz : await gunzip(gz);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Length': body.length, ...(takes ? { 'Content-Encoding': 'gzip' } : {}), Vary: 'Accept-Encoding' });
    return res.end(req.method === 'HEAD' ? undefined : body);
  }
  // /api/nets/... (the paths api() hands this family), behind the password: GET and POST /api/nets, GET (and HEAD, though its
  // Allow says GET) /api/nets/<id>, POST /api/nets/<id>/delete; an id of another shape 404 whatever the method. Every refusal
  // through answerEarly, 405 with Allow (the router, relay/http.mjs)
  const ID_PATH = /^\/api\/nets\/([^/]+)(?:\/delete)?$/;
  const handle = makeRouter(!NETS ? [{ method: '*', path: p => [p], run: (req, res) => no(req, res, 404, 'this relay keeps no shared networks') }] : [
    { method: 'GET', path: '/api/nets', run: safe(async (req, res) => json(res, 200, { nets: await NETS.list(), max: { bytes: NET_BODY, nets: MAX_NETS, store: NETS_MAX } }, noStore)) },
    { method: 'POST', path: '/api/nets', run: safe(netNew) },
    { method: '*', path: p => { const m = ID_PATH.exec(p); return m && !NET_ID.test(m[1]) ? m : null; }, run: (req, res) => no(req, res, 404, 'no such network') },
    { method: 'POST', path: /^\/api\/nets\/([^/]+)\/delete$/, run: safe(async (req, res, x) => ((await netsOne(() => NETS.del(x.m[1]))) ? json(res, 200, { ok: true }, noStore) : no(req, res, 404, 'no such network'))) },
    { method: ['GET', 'HEAD'], path: /^\/api\/nets\/([^/]+)$/, allow: 'GET', run: safe((req, res, x) => netGet(req, res, x.m[1])) },
  ], { auth, missing: (req, res) => no(req, res, 404, 'no such endpoint'), refuse: (req, res, allow) => no(req, res, 405, 'method not allowed', allow ? { Allow: allow } : undefined) });
  // (store: the networks', the start's line says where they are kept)
  return { prefix: ['/api/nets'], routed: true, handle, store: NETS };
}
