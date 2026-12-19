// The relay's WebSocket side (RFC 6455; relay/README.md, "The relay's files"): the frames both ways (Ws) and the upgrade of
// an HTTP request to a socket, a room's (/api/ws) or the introduction server's (/peerjs). Made once by relay/server.mjs:
// makeWs(ctx) for the frames, makeUpgrade(ctx) for the upgrade (made later, with what it checks); nothing runs on import.
import http from 'node:http';
import crypto from 'node:crypto';
import { PEER_PATH, PEER_KEY } from './peer.mjs';

export function makeWs(ctx) {
  const { MAX_MSG } = ctx;
  const EMPTY = Buffer.alloc(0);
  // ---- WebSocket (RFC 6455): handshake, frames both ways, fragmentation, ping/pong, close
  const UTF8 = new TextDecoder('utf-8', { fatal: true });
  const okCode = c => (c >= 1000 && c <= 1003) || (c >= 1007 && c <= 1014) || (c >= 3000 && c <= 4999);
  // (the sockets holding a tick's messages, flushed together every CORK.ms: Ws.later)
  const CORKED = new Set(), CORK = { t: 0, ms: 20, max: 256 << 10 };
  function corkFlush() { CORK.t = 0; for (const w of [...CORKED]) w.flush(); }
  class Ws {
    constructor(socket) {
      Object.assign(this, { socket, buf: EMPTY, parts: null, partLen: 0, closing: false, dead: false, last: Date.now(), pinged: Date.now(), cn: 0 });
      this.onmessage = () => {}; this.onclose = () => {};
      socket.setNoDelay(true);
      socket.on('data', d => this.data(d));
      socket.on('end', () => socket.end());
      socket.on('error', () => socket.destroy());
      socket.on('close', () => { clearTimeout(this.kill); this.dead = true; CORKED.delete(this); this.corked = false; this.cn = 0; this.onclose(); });
    }
    static frame(op, data) {   // server frames are never masked
      const n = data.length, head = Buffer.alloc(n < 126 ? 2 : n < 65536 ? 4 : 10);
      head[0] = 0x80 | op;
      if (n < 126) head[1] = n;
      else if (n < 65536) { head[1] = 126; head.writeUInt16BE(n, 2); }
      else { head[1] = 127; head.writeUInt32BE(Math.floor(n / 2 ** 32), 2); head.writeUInt32BE(n >>> 0, 6); }
      return Buffer.concat([head, data]);
    }
    // what waits to reach the member: the socket's queue less the bytes held by the cork this tick (v220: they count in
    // writableLength, so one large set made every member look backed up until the flush, and its presence, trackers, OSC,
    // live sound and talk were passed by; corked bytes are not late, they leave within CORK.ms)
    backlog() { return Math.max(0, this.socket.writableLength - this.cn); }
    write(buf) {
      if (this.socket.destroyed) return;
      if (this.backlog() > 16 * MAX_MSG) return this.socket.destroy();   // a reader that cannot keep up
      if (this.corked) this.flush();   // (what waits goes first, in order, and this at once: talk, live sound, replies)
      this.socket.write(buf);
    }
    // a room's message to every member (broadcast): held a moment with the others of its tick, so they leave in one
    // packet rather than one each (v219: presence at 15 a second from 30 headsets was about 13,000 packets a second with
    // Nagle off); written in order with everything else, and flushed at once by any other write
    later(buf) {
      if (this.socket.destroyed) return;
      if (this.backlog() > 16 * MAX_MSG) return this.socket.destroy();
      if (!this.corked) { this.corked = true; this.socket.cork(); CORKED.add(this); if (!CORK.t) CORK.t = setTimeout(corkFlush, CORK.ms); }
      this.socket.write(buf);
      this.cn += buf.length;
      if (this.cn > CORK.max) this.flush();   // (big writes fill their packets anyway: never more than this held per socket)
    }
    flush() { if (!this.corked) return; this.corked = false; this.cn = 0; CORKED.delete(this); if (!this.socket.destroyed) this.socket.uncork(); }
    send(op, data) { this.write(Ws.frame(op, data)); }
    text(s) { if (!this.closing) this.send(1, Buffer.from(s)); }
    close(code, reason = '') {
      if (this.closing) return;
      this.closing = true;
      const r = Buffer.from(String(reason).slice(0, 120)), p = Buffer.alloc(2 + r.length);
      p.writeUInt16BE(code); r.copy(p, 2);
      this.send(8, p);
      this.kill = setTimeout(() => this.socket.destroy(), 2000);   // in case the other side never answers
    }
    fail(code, reason) { this.close(code, reason); this.dead = true; this.buf = EMPTY; this.socket.end(); return false; }
    data(chunk) {
      this.last = Date.now();
      if (this.dead) return;
      this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
      while (!this.dead && this.parse());
    }
    parse() {   // one frame from the buffer, if it is complete
      const b = this.buf;
      if (b.length < 2) return false;
      const fin = b[0] & 0x80, op = b[0] & 0x0f;
      let len = b[1] & 0x7f, at = 2;
      if (len === 126) { if (b.length < 4) return false; len = b.readUInt16BE(2); at = 4; }
      else if (len === 127) { if (b.length < 10) return false; len = b.readUInt32BE(2) * 2 ** 32 + b.readUInt32BE(6); at = 10; }
      if (b[0] & 0x70) return this.fail(1002, 'reserved bits set');
      if (!(b[1] & 0x80)) return this.fail(1002, 'client frames must be masked');
      if (op >= 8 && (!fin || len > 125)) return this.fail(1002, 'bad control frame');
      if (len > MAX_MSG || (op === 0 && this.partLen + len > MAX_MSG)) return this.fail(1009, 'message too big');
      if (b.length < at + 4 + len) return false;
      const mask = b.subarray(at, at + 4), payload = Buffer.from(b.subarray(at + 4, at + 4 + len));
      for (let i = 0; i < len; i++) payload[i] ^= mask[i & 3];
      this.buf = b.subarray(at + 4 + len);
      this.frame(fin, op, payload);
      return true;
    }
    frame(fin, op, payload) {
      if (op === 8) {   // close: answer it (unless it answers ours), then hang up
        const code = payload.length >= 2 ? payload.readUInt16BE(0) : 0;
        if (payload.length === 1 || (code && !okCode(code))) return this.fail(1002, 'bad close frame');
        if (!this.closing) { this.closing = true; this.send(8, payload.subarray(0, code ? 2 : 0)); }
        this.dead = true;
        return this.socket.end();
      }
      if (op === 9) return this.send(10, payload);   // ping -> pong
      if (op === 10) return;                         // pong: only proves the member is there
      if (op === 0) {
        if (!this.parts) return this.fail(1002, 'continuation without a first frame');
        this.parts.push(payload); this.partLen += payload.length;
        if (!fin) return;
        payload = Buffer.concat(this.parts); op = this.partOp; this.parts = null; this.partLen = 0;
      } else if (op === 1 || op === 2) {
        if (this.parts) return this.fail(1002, 'a new message inside a fragmented one');
        if (!fin) { this.parts = [payload]; this.partOp = op; this.partLen = payload.length; return; }
      } else return this.fail(1002, 'unknown opcode');
      if (op === 2) {   // binary: only where a handler takes it (a room's member: live sound, v162); else as before
        if (!this.onbinary) return this.fail(1003, 'text messages only');
        if (!this.closing) this.onbinary(payload);
        return;
      }
      let text;
      try { text = UTF8.decode(payload); } catch { return this.fail(1007, 'invalid UTF-8'); }
      if (!this.closing) this.onmessage(text);
    }
  }
  return { Ws };
}

// the upgrade: a room's socket or the introduction server's, its origin, password and limits per address checked before
// anything is sent
export function makeUpgrade(ctx) {
  const { PEER, LIM, TOKEN, Ws, tally, clientOf, originOk, failId, blocked, failed, tokenMatches, FAIL_TEXT, TOKEN_TEXT, netOf, parseUrl, join, peerJoin, peerOut } = ctx;
  const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
  function upgrade(req, socket, head) {
    socket.on('error', () => socket.destroy());
    const deny = (status, extra = '') => socket.end(`HTTP/1.1 ${status} ${http.STATUS_CODES[status]}\r\n${extra}Connection: close\r\nContent-Length: 0\r\n\r\n`);
    const url = parseUrl(req), key = req.headers['sec-websocket-key'];
    const peer = PEER && url && url.pathname === PEER_PATH + 'peerjs';   // (PeerJS asks for {path}peerjs)
    if (!url || (url.pathname !== '/api/ws' && !peer)) return deny(404);
    if (req.method !== 'GET' || !/^websocket$/i.test(req.headers.upgrade || '') || !/^[A-Za-z0-9+/]{22}==$/.test(key || '')) return deny(400);
    if (req.headers['sec-websocket-version'] !== '13') return deny(426, 'Sec-WebSocket-Version: 13\r\n');
    // only the app's pages (and the relay's own): a page elsewhere is refused before it gets a socket, as is a client
    // that sends no Origin at all (not a browser) unless --allow-no-origin
    if (!originOk(req, true)) { tally('sockets refused: origin not allowed'); return deny(403); }
    const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    const ws = new Ws(socket), who = LIM.sockets || LIM.guesses ? clientOf(req) : null;
    // refused before anything of a room is sent: told why in the protocol's own error (PeerJS's for the introduction
    // server), then closed (4429 a limit, as asdf10k-collab-backend's; 4401 no or a wrong password)
    const no = (code, type, text, close) => { if (peer) peerOut(ws, type, { msg: text }); else ws.text(JSON.stringify({ t: 'error', code, text })); ws.close(close, code); };
    const fid = TOKEN ? failId(req) : '';
    if (fid && blocked(fid)) { tally('sockets refused: too many failed attempts from one address'); return no('limit', 'ERROR', FAIL_TEXT, 4429); }
    const given = fid && url.searchParams.get(peer ? 'key' : 'token');
    if (fid && !tokenMatches(given)) {
      if (given && given !== PEER_KEY) failed(fid);   // (PeerJS's default key: no password yet, as none at all)
      tally('sockets refused: missing or wrong token');
      return peer ? no('token', 'INVALID-KEY', 'Invalid key provided', 4401) : no('token', 'ERROR', TOKEN_TEXT, 4401);
    }
    if (who && LIM.sockets && who.socks >= LIM.sockets) {   // (told why, as the page logs it; not counted: it closes at once)
      tally('sockets refused: too many from one address');
      return no('busy', 'ERROR', 'too many connections from your network', 4429);
    }
    if (who) { who.socks++; who.at = Date.now(); socket.once('close', () => { who.socks--; who.at = Date.now(); }); }
    if (peer) peerJoin(ws, url.searchParams); else join(ws, url.searchParams, netOf(req), who, fid);
    if (head && head.length) ws.data(head);
  }
  return upgrade;
}
