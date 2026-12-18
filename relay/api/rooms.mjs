// The rooms' HTTP side (docs/agents/shared-rooms.md; relay/docs/protocol.md): GET /api/health (open), /api/ping, /api/near,
// GET and POST /api/rooms, GET /api/rooms/<code> and POST /api/rooms/<code>/reload, a family of the relay's API (relay/README.md,
// "The relay's files"). The rooms themselves (members, writes, the sockets) stay in relay/server.mjs, which hands this family
// what it reads and calls (ctx); made once there, nothing runs on import.
import crypto from 'node:crypto';
import { json } from '../http.mjs';

export function makeRoomsApi(ctx) {
  const { PROTO, LIM, UNLISTED, log, tally, clientOf, rooms, makeRoom, broadcast, wasBench, benchLive, stations, idle, people, keysOut, netOf,
    canGuess, guessed, canCreate, created, wait, tooMany, GUESS_TEXT, str, CODE, ID, MAX_ROOMS, pingSays } = ctx;
  // a room shows on a network while someone in it is on that network (an empty one: while its members were), unless the
  // room says otherwise (its key near, { on: false }: Show on this network, off)
  const shownOn = (r, net) => !!net && !r.bench && !(r.keys.get('near')?.v?.on === false) &&
    (r.members.size ? [...r.members.values()].some(m => m.net === net) : r.nets.has(net));
  // the rooms on the asking device's network: code, the first member's name, how many are in it (never an address;
  // --unlisted: no name either)
  // a room's own label (its key name, { v }; the app's roomNameClean written out here: control, zero-width and bidi characters
  // out, spaces collapsed, at most 40 code points); '' none. Never in a log line.
  function titleOf(r) {
    const k = r.keys.get('name'), v = k && k.v && typeof k.v.v === 'string' ? k.v.v : '';
    const t = v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '').replace(/\s+/g, ' ').trim();
    return [...t].slice(0, 40).join('').trim();
  }
  const titled = r => { const t = titleOf(r); return t ? { title: t } : {}; };
  function nearRooms(net) {
    return [...rooms.values()].filter(r => shownOn(r, net)).sort((a, b) => (b.members.size > 0) - (a.members.size > 0) || b.seq - a.seq).slice(0, 20)
      .map(r => (UNLISTED ? { code: r.code, members: r.members.size, stations: stations(r), ...titled(r), version: r.version } :
        { code: r.code, name: ([...r.members.values()].sort((a, b) => a.since - b.since).find(m => m.name) || {}).name || '', members: r.members.size, stations: stations(r), ...titled(r), version: r.version }));
  }
  function createRoom(req, res) {
    const parts = [];
    let n = 0;
    req.on('data', c => { if ((n += c.length) <= 16384) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
    req.on('end', () => {
      if (res.headersSent) return;
      let b;
      try { b = n ? JSON.parse(Buffer.concat(parts).toString()) : {}; } catch { return json(res, 400, { error: 'body is not JSON' }); }
      if (!b || typeof b !== 'object') return json(res, 400, { error: 'body is not an object' });
      let code = typeof b.code === 'string' ? b.code.toUpperCase() : '';
      if (b.code !== undefined && !CODE.test(code)) return json(res, 400, { error: 'a code is three letters' });
      // a chosen code is a lookup too (taken says it exists): from the same budget as the others
      const who = LIM.guesses || LIM.creates ? clientOf(req) : null;
      if (code && !canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
      // (the room's version too, v136: a page bringing a room back after a restart knows what came back first)
      if (code && rooms.has(code)) { guessed(who); return json(res, 409, { error: 'taken', version: rooms.get(code).version, ...(rooms.get(code).bench ? { bench: true } : {}) }); }
      // (SPEC 32.2: a bench room's code, while remembered, is never made again as an ordinary room)
      if (code && wasBench(code)) return json(res, 410, { error: 'a bench room had this code: it is never made again as an ordinary room', bench: true });
      if (who && !canCreate(who)) { tally('requests refused: too many new rooms from one address'); return tooMany(res, 'too many new rooms from your network: wait a minute', wait(who, 'c', LIM.creates)); }
      if (rooms.size >= MAX_ROOMS) return json(res, 503, { error: 'too many rooms' });
      if (who) created(who);
      while (!code || rooms.has(code) || wasBench(code)) code = Array.from({ length: 3 }, () => String.fromCharCode(65 + crypto.randomInt(26))).join('');
      const r = makeRoom(code, str(b.app, 32), str(b.version, 64));
      log(`${code} created (${r.app || 'no app'} ${r.version || 'no version'})`);
      json(res, 201, { code });
    });
  }

  // Update the room (v136; the owner, 11 November 2026: "update this room on the relay switch that just tells everyone to
  // reload, after updates rooms otherwise get lost sometimes"): POST /api/rooms/<code>/reload { n, to, shell, from } sends
  // every member, whatever its version, the reload order (the quiet effect q.reload, by '': the relay's own), and the room
  // takes the version it names from the first newcomer of it in the next two minutes (takeOver), even while members of the
  // old one are still connected. An order is no stored key and moves nothing: anyone in the room may give it (the API's
  // password, as every call); one a room every 10 s. n: the order's id (each device obeys an id once); to: the shared
  // state's format the devices reload into; shell: the release ({ n, id }) they should come back with; from: who pressed it
  const ORDER_ID = /^[\w-]{1,16}$/;
  function reloadOrder(req, res, code) {
    const parts = [];
    let n = 0;
    req.on('data', c => { if ((n += c.length) <= 4096) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
    req.on('end', () => {
      if (res.headersSent) return;
      let b;
      try { b = n ? JSON.parse(Buffer.concat(parts).toString()) : {}; } catch { return json(res, 400, { error: 'body is not JSON' }); }
      if (!b || typeof b !== 'object' || Array.isArray(b) || typeof b.n !== 'string' || !ORDER_ID.test(b.n)) return json(res, 400, { error: 'n: the order\'s id is needed' });
      if (b.to !== undefined && (typeof b.to !== 'string' || b.to.length > 64)) return json(res, 400, { error: 'to: a version' });
      const sh = b.shell && typeof b.shell === 'object' && !Array.isArray(b.shell) && Number.isInteger(b.shell.n) && typeof b.shell.id === 'string' && b.shell.id.length <= 32 ? { n: b.shell.n, id: b.shell.id } : null;
      // (a lookup of a code: from the same budget as the others, --guesses)
      const who = LIM.guesses ? clientOf(req) : null;
      if (!canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
      const r = rooms.get(code);
      if (!r) { guessed(who); return json(res, 404, { error: 'no such room' }); }
      const t = Date.now();
      if (t - r.reloadAt < 10000) return tooMany(res, 'a reload order went to this room less than 10 s ago', Math.ceil((10000 - (t - r.reloadAt)) / 1000));
      r.reloadAt = t;
      const to = str(b.to, 64), from = typeof b.from === 'string' && ID.test(b.from) ? b.from : '';
      if (to) Object.assign(r, { next: to, nextUntil: t + 120000, nextN: b.n, nextShell: sh });
      for (const x of r.members.values()) x.toldAt = t;   // (when each was told: takeOver refuses an old one only after its turn)
      broadcast(r, { t: 'fx', k: 'q.reload', v: { n: b.n, to, shell: sh, by: '', from, at: t }, by: '' });
      log(`${code} reload to ${to || 'the same version'} (${r.members.size} member${r.members.size === 1 ? '' : 's'})`);
      json(res, 200, { ok: true, members: r.members.size, version: r.version });
    });
  }
  // GET /api/health, before the password (open, as asdf10k-collab-backend's: whether it runs, and how many rooms; nothing more):
  // true when answered
  function open(req, res, url) {
    if (url.pathname !== '/api/health' || req.method !== 'GET') return false;
    json(res, 200, { ok: true, protocol: PROTO, rooms: rooms.size - benchLive() });   // (the bench's rooms not counted: SPEC 32.2)
    return true;
  }
  // the rest of the rooms' HTTP side, behind the password (the paths api() hands this family)
  function handle(req, res, url) {
    const p = url.pathname, room = /^\/api\/rooms\/([A-Za-z]{3})$/.exec(p), order = /^\/api\/rooms\/([A-Za-z]{3})\/reload$/.exec(p);
    // (versions: a room moves on to a newer version of the app, takeOver; reload: POST /api/rooms/<code>/reload, v136)
    if (p === '/api/ping' && req.method === 'GET') return json(res, 200, { now: Date.now(), proto: PROTO, net: netOf(req), versions: 1, reload: true, ...pingSays(), snd: true, talk: true });
    if (p === '/api/near' && req.method === 'GET') { const net = netOf(req); return json(res, 200, { net, rooms: nearRooms(net) }); }
    if (p === '/api/rooms' && req.method === 'GET') {   // (--unlisted: none; a room is joined by its code, a link or on its network)
      return json(res, 200, UNLISTED ? [] : [...rooms.values()].filter(r => !r.bench).map(r => ({ code: r.code, members: r.members.size, names: [...r.members.values()].map(m => m.name), stations: stations(r), idle: idle(r), ...titled(r), version: r.version })));
    }
    if (p === '/api/rooms' && req.method === 'POST') return createRoom(req, res);
    if (order) return req.method === 'POST' ? reloadOrder(req, res, order[1].toUpperCase()) : json(res, 405, { error: 'method not allowed' });
    if (room && req.method === 'GET') {   // (a page asks before it joins a room again by itself, or brings one back)
      const who = LIM.guesses ? clientOf(req) : null;
      if (!canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
      const r = rooms.get(room[1].toUpperCase());
      // (SPEC 32.2: a bench room says so; one gone answers 410 bench, never 404, so a page never brings it back)
      if (!r && wasBench(room[1].toUpperCase())) return json(res, 410, { error: 'a bench room: gone', bench: true });
      if (!r) { guessed(who); return json(res, 404, { error: 'no such room' }); }
      return json(res, 200, { code: r.code, app: r.app, version: r.version, created: r.created, seq: r.seq, idle: idle(r), members: UNLISTED ? r.members.size : people(r), keys: keysOut(r), ...(r.bench ? { bench: true } : {}) });
    }
    if (p === '/api/ping' || p === '/api/near' || p === '/api/rooms' || p === '/api/health' || room) return json(res, 405, { error: 'method not allowed' });
    json(res, 404, { error: 'not found' });
  }
  return { prefix: ['/api/health', '/api/ping', '/api/near', '/api/rooms'], open, handle };
}
