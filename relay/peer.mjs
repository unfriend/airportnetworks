// The introduction server for peer to peer (PeerJS's server protocol, at /peerjs; relay/README.md, "The relay's files";
// relay/docs/protocol.md). Made once by relay/server.mjs (ctx); its sockets come from relay/ws.mjs's upgrade, its HTTP
// side (peerHttp) from the server's request, its sweep from the server's timer. Nothing runs on import.
import crypto from 'node:crypto';
import { reply, json } from './http.mjs';

export const PEER_PATH = '/peerjs/', PEER_KEY = 'peerjs';

export function makePeer(ctx) {
  const { OPT, TOKEN, log, over, cors, authOk, givenToken, EMPTY } = ctx;
  // ---- an introduction server for peer to peer: what PeerJS 1.5.5's client expects of a PeerServer, at /peerjs
  // (so a client passes { host, port, path: '/peerjs', secure } and the default key 'peerjs'). Devices that link to
  // each other directly (WebRTC) meet here by id, swap their offers, answers and candidates, and then talk without it.
  // For tests, and for an event's own when the public one (0.peerjs.com) is down or not wanted. Nothing is stored:
  // an id lives while its socket does (or until it is silent for --timeout), and messages for an id not yet connected
  // wait PEER_WAIT, then each sender hears EXPIRE (as from PeerJS's own server).
  const PEER_ID = /^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/;   // (PeerJS's own id rule)
  const PEER_MAX = 5000, PEER_WAIT = 5000, PEER_RATE = 200, PEER_MSG = 64 << 10, PEER_HELD = 128 << 10, PEER_QUEUES = 500;
  const PEER_PASS = new Set(['OFFER', 'ANSWER', 'CANDIDATE', 'LEAVE']);   // passed on from src to dst; HEARTBEAT is life only
  const peers = new Map(), waiting = new Map();   // id -> { id, token, ws }; an absent id -> { msgs, size, from, timer }
  const peerOut = (ws, type, payload) => ws.text(JSON.stringify(payload ? { type, payload } : { type }));
  // an id as the log shows it: a slot of rooms on this network (shared.js, slotId) carries the network's hash, never logged
  const pid = id => String(id).replace(/^(\w+-near-.+-)[0-9a-f]{6}(-\d+)$/, '$1******$2');

  function peerJoin(ws, q) {
    const id = q.get('id') || '', token = q.get('token') || '', key = q.get('key') || '';
    const shut = (type, msg, code, why) => { if (why) log(`peer refused ${pid(id.slice(0, 64)) || '(no id)'} (${why})`); peerOut(ws, type, { msg }); ws.close(code, why || msg); };
    if (!id || !token || !key) return shut('ERROR', 'No id, token, or key supplied to websocket server', 4000, 'no id, token or key');
    if (!TOKEN && key !== PEER_KEY) return shut('INVALID-KEY', 'Invalid key provided', 4003, 'another key');   // (with a password: checked as the socket opened)
    if (id.length > 64 || !PEER_ID.test(id) || token.length > 64) return shut('ERROR', 'Invalid id or token', 4000, 'a bad id or token');
    let p = peers.get(id);
    if (p && p.token !== token) return shut('ID-TAKEN', 'ID is taken', 4001, 'id taken');
    const back = !!p;
    if (p) {   // the same device again (it reconnects while its old socket hangs on): the new socket wins
      const old = p.ws;
      old.onmessage = old.onclose = () => {};
      old.close(4008, 'replaced');
      p.ws = ws;
    } else {
      if (peers.size >= PEER_MAX) return shut('ERROR', 'Server has reached its concurrent user limit', 4013, 'full');
      peers.set(id, p = { id, token, ws, rate: { n: 0, t0: 0 }, dropped: 0 });
    }
    ws.onmessage = text => peerMessage(p, text);
    ws.onclose = () => peerLeave(p);
    peerOut(ws, 'OPEN');
    log(`peer ${back ? 'back' : 'join'} ${pid(id)} (${peers.size} connected)`);
    const w = waiting.get(id);   // what came for it meanwhile, in order
    if (w) { clearTimeout(w.timer); waiting.delete(id); for (const m of w.msgs) ws.text(m); }
  }
  function peerLeave(p, why = 'leave') {
    if (peers.get(p.id) !== p) return;
    p.ws.onmessage = p.ws.onclose = () => {};
    peers.delete(p.id);   // the id is free at once
    log(`peer ${why} ${pid(p.id)} (${peers.size} connected)`);
  }
  function peerMessage(p, text) {   // anything else is ignored, as PeerJS's own server does (a reply of ERROR would end the client)
    if (peers.get(p.id) !== p || text.length > PEER_MSG) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object' || !PEER_PASS.has(m.type) || typeof m.dst !== 'string' || !m.dst || m.dst.length > 64) return;
    if (over(p.rate, PEER_RATE)) { p.dropped++; return; }   // counted, logged once a tick
    const out = JSON.stringify({ type: m.type, src: p.id, dst: m.dst, payload: m.payload });   // src is always the sender's id
    const to = peers.get(m.dst);
    if (to) return to.ws.text(out);
    if (m.type === 'LEAVE') return;   // nobody there to tell
    let w = waiting.get(m.dst);
    if (!w) {
      if (waiting.size >= PEER_QUEUES) return;
      const dst = m.dst;
      waiting.set(dst, w = { msgs: [], size: 0, from: new Set(), timer: setTimeout(() => peerExpire(dst), PEER_WAIT) });
    }
    if (w.size + out.length > PEER_HELD) return;
    w.msgs.push(out); w.size += out.length; w.from.add(p.id);
  }
  function peerExpire(dst) {   // nobody came for these: each sender hears it once, as from that id
    const w = waiting.get(dst);
    if (!w) return;
    waiting.delete(dst);
    for (const src of w.from) { const p = peers.get(src); if (p) p.ws.text(JSON.stringify({ type: 'EXPIRE', src: dst, dst: src })); }
    log(`peer ${pid(dst)} never came (${w.msgs.length} messages for it from ${[...w.from].map(pid).join(' ')})`);
  }
  // (the server's timer: a silent peer times out, every peer gets a WebSocket ping)
  function sweep(now) {
    for (const p of peers.values()) {   // a browser answers pings by itself, so only a device that has gone falls silent
      if (now - p.ws.last > OPT.timeout * 1000) { p.ws.close(4009, 'timeout'); peerLeave(p, 'timeout'); continue; }
      if (now - p.ws.pinged >= OPT.ping * 1000) { p.ws.send(9, EMPTY); p.ws.pinged = now; }
      if (p.dropped) { log(`peer dropped ${p.dropped} messages from ${pid(p.id)} (more than ${PEER_RATE} a second)`); p.dropped = 0; }
    }
  }
  // the introduction server's HTTP side: PeerJS asks {path}{key}/id for a new id (a page that brings its own id does not)
  function peerHttp(req, res, url) {
    if (cors(req, res)) return;
    if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });
    const p = url.pathname, k = /^\/peerjs\/([^/]+)\/(?:id|peers)$/.exec(p);
    // with a password PeerJS's key is the password (its own default, peerjs, is refused), in the path or the socket's query
    if (TOKEN) {
      let key = '';
      try { key = k ? decodeURIComponent(k[1]) : givenToken(req, url); } catch { /* a bad escape: no key */ }
      if (!authOk(req, res, key)) return;
    }
    if (p === '/peerjs' || p === PEER_PATH) return json(res, 200, { name: 'Introduction server for peer to peer (PeerJS 1.5 protocol)', ...(TOKEN ? {} : { key: PEER_KEY }), path: '/peerjs' });
    const mine = !!k && (TOKEN || k[1] === PEER_KEY);   // (another key than PeerJS's default, with no password: not found)
    if (mine && p.endsWith('/id')) {
      let id;
      do id = crypto.randomUUID(); while (peers.has(id) || waiting.has(id));
      return reply(res, 200, id, 'text/plain; charset=utf-8');   // (no newline: the page takes the text as it is)
    }
    if (mine && p.endsWith('/peers')) return json(res, 401, { error: 'listing peers is off' });
    json(res, 404, { error: 'not found' });
  }
  // (the relay stopping: every peer told)
  function stop() {
    for (const p of peers.values()) p.ws.close(1001, 'relay stopping');
  }
  return { peerJoin, peerOut, peerHttp, sweep, stop };
}
