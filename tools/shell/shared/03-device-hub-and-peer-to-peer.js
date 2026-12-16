  // ----------------------------------------------------- a room on this device --
  // A room works without a relay too: peer to peer (below), or on this device alone when that cannot be had either (no
  // introduction server answers, or peer to peer is off). Then the relay's part is played in the page (a Hub with only
  // this page in it: the same messages and the same rules for keys, a station's epoch and stale writes; nobody else gets
  // presence or effects). Its keys are kept in localStorage (collabRoom.<code>), so the stations, their layout, the lock
  // and the room's floor survive a reload, and a room joined through a relay or peer to peer is kept there too (as last
  // seen), so its layout is still there on a day nobody else is. A room on this device goes to the relay when one
  // answers (probe): made there from this copy when the relay has no such room, else joined as the relay has it; with no
  // relay, it goes peer to peer once the introduction server answers (when that is what failed).
  // Each room kept also says when it was last used, on which network (net, a hash) and through which relay ('' none), and
  // whether it was left on purpose: what rejoin needs (a room used within a week on this network is joined again by itself).
  const LR = 'collabRoom.', LR_MAX = 8;   // the last few rooms are kept
  const LKEY = /^[\w-]+(?:\.[\w:-]+)*$/, LST = /^st\.([\w-]{1,32})(?:\.|$)/;   // as the relay's KEY and STATION
  const LOC = { code: '', seq: 0, keys: new Map(), timer: 0, mirror: false, held: false, list: null, net: '', relay: '', left: false, gone: false };
  function locLoad(code) {
    if (LOC.code === code) return LOC;
    locFlush();
    let o = null;
    try { o = JSON.parse(get(LR + code) || 'null'); } catch (e) { o = null; }
    let keys = new Map();
    if (o && o.keys && typeof o.keys === 'object') {
      for (const [k, e] of Object.entries(o.keys)) if (LKEY.test(k) && e && typeof e === 'object' && e.v !== undefined && e.v !== null) keys.set(k, { v: e.v, seq: +e.seq || 0, by: String(e.by || '') });
    }
    // (v136: a copy says the format it was written in, f; one an older app wrote is brought to this one: MIGRATE)
    if (o && typeof o.f === 'string' && o.f !== FORMAT) keys = migrate(keys, o.f);
    Object.assign(LOC, { code, seq: (o && +o.seq) || 0, keys, mirror: false, held: false, kept: !!o, net: o && typeof o.net === 'string' ? o.net : '',
      relay: o && typeof o.relay === 'string' ? o.relay : '', left: !!(o && o.left), gone: !!(o && o.gone) });
    return LOC;
  }
  // (v222: ms, a later write: a relay's room mirrored here waits 2 s, so a carry writes it a few times, not 2.5 a second;
  // leaving the page writes it at once)
  function locSave(ms) { if (!LOC.timer) LOC.timer = setTimeout(locFlush, ms || 400); }
  function locFlush() {
    clearTimeout(LOC.timer); LOC.timer = 0;
    if (!LOC.code) return;
    if (LOC.mirror && !C.local && !hosting() && C.code === LOC.code) {   // a relay's room or a guest's: as this page has it now
      LOC.keys = new Map([...C.keys].map(([k, e]) => [k, { v: e.v, seq: +e.seq || 0, by: e.by || '' }]));
      for (const e of LOC.keys.values()) if (e.seq > LOC.seq) LOC.seq = e.seq;
    }
    LOC.mirror = LOC.held = false;
    // in the room now: used now, on this network, through this relay, and no longer left (joined again by hand)
    if (C.code === LOC.code && C.want && C.welcomed && C.stranger !== C.code) { LOC.left = LOC.gone = false; LOC.relay = C.relay; if (C.net) LOC.net = C.net; }
    // (R1: the bench room is kept in memory only, but for the copy room keep writes for the rejoin after its reload, marked
    // bench; it never counts toward the last few nor pushes one out)
    const bn = !!BN.code && LOC.code === BN.code;
    // (and that copy goes once the rejoin it was for is welcomed: none outlives the reload it bridges)
    if (bn && BN.keep !== LOC.code) { if (C.code === LOC.code && C.welcomed && get(LR + LOC.code) !== null) { put(LR + LOC.code, null); LOC.list = null; } return; }
    put(LR + LOC.code, J({ f: FORMAT, seq: LOC.seq, at: Date.now(), keys: Object.fromEntries(LOC.keys), net: LOC.net || undefined, relay: LOC.relay || undefined, left: LOC.left || undefined, gone: LOC.gone || undefined, bench: bn ? 1 : undefined }));
    LOC.list = null;
    // (only a room new here can push the oldest out: the kept rooms are read and parsed then, not at every write; v222)
    if (!LOC.kept && !bn) { LOC.kept = true; for (const r of roomsRaw().filter(o => !o.bench).slice(LR_MAX)) put(LR + r.code, null); LOC.list = null; }
  }
  // a room kept here, marked (left on purpose): only one this device has kept
  function keptMark(code, o) {
    if (LOC.code === code) { Object.assign(LOC, o); locSave(); return; }
    let r = null;
    try { r = JSON.parse(get(LR + code) || 'null'); } catch (e) { r = null; }
    if (!r || typeof r !== 'object' || !r.keys) return;
    put(LR + code, J(Object.assign(r, o, { at: Date.now() })));
    LOC.list = null;
  }
  // the rooms kept on this device, the last used first: [{ code, stations, at, net, relay, left }]; a bench room's copy (R1)
  // only while it is the bench room allowed (benchOk), so no list, offer, rejoin or place ever names one by itself
  function localRooms() {
    const L = roomsRaw();
    return L.some(r => r.bench) ? L.filter(r => !r.bench || benchOk(r.code)) : L;
  }
  function roomsRaw() {
    if (LOC.list) return LOC.list;
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i), code = k && k.startsWith(LR) ? k.slice(LR.length) : '';
        if (!/^[A-Z]{3}$/.test(code)) continue;
        let o = null;
        try { o = JSON.parse(localStorage.getItem(k)); } catch (e) { /* broken */ }
        if (o && o.keys && typeof o.keys === 'object') out.push({ code, stations: Object.keys(o.keys).filter(x => ST_RE.test(x)).length, at: +o.at || 0,
          net: typeof o.net === 'string' ? o.net : '', relay: typeof o.relay === 'string' ? o.relay : '', left: !!o.left, gone: !!o.gone, bench: !!o.bench, rid: o.keys.rid && typeof o.keys.rid.v === 'string' ? o.keys.rid.v : '',
          name: roomNameClean(o.keys.name && o.keys.name.v && typeof o.keys.name.v.v === 'string' ? o.keys.name.v.v : '') });
      }
    } catch (e) { /* storage blocked */ }
    return (LOC.list = out.sort((a, b) => b.at - a.at));
  }
  // a code for a new room on this device: none of the kept ones (peer to peer, also none whose id someone holds: 4009)
  function freeCode() {
    const kept = new Set(roomsRaw().map(r => r.code));
    let code = '';
    do { code = ''; for (const b of crypto.getRandomValues(new Uint8Array(3))) code += String.fromCharCode(65 + b % 26); } while (kept.has(code));
    return code;
  }
  // a relay's room (or a peer-to-peer guest's) is kept here as it changes (written 2 s after a change); a host's hub
  // keeps its own
  // (held: a move still held only marks the copy out of date; its release, or leaving the page, writes it)
  function mirror(held) {
    if (C.local || hosting() || !C.code || !C.welcomed || C.stranger === C.code) return;
    locLoad(C.code);
    LOC.mirror = true;
    if (!held) locSave(2000);
  }
  // the page goes: its copy is written, and a peer-to-peer host lets go of the room's id at once (the others take over)
  window.addEventListener('pagehide', () => { locFlush(); slotDrop(); for (const s of [C.ws, C.spare]) if (s && s.bye) s.bye(); });
  window.addEventListener('pageshow', e => { if (e.persisted) wake('page'); });
  // (hidden: a headset taken off, a tab left; pagehide may never come: a copy out of date is written now)
  document.addEventListener('visibilitychange', () => { if (document.hidden && (LOC.timer || LOC.mirror || LOC.held)) locFlush(); });
  // another tab wrote a room kept here: the list is read again, and a room on this device open here takes its copy
  // (its own writes still on their way win)
  window.addEventListener('storage', e => {
    if (!e.key || !e.key.startsWith(LR)) return;
    LOC.list = null;
    if (C.local && C.code && e.key === LR + C.code && LOC.code === C.code && !LOC.timer && !LOC.held) {
      LOC.code = '';
      const ws = C.ws;
      C.ws = null;
      if (ws) try { ws.close(1000); } catch (er) { /* closed */ }
      log('local room from another tab', { code: C.code });
      connect();
    }
    changed();
  });

  // --------------------------------------------------------------- the hub --
  // The relay's part played in a page (relay/server.mjs): for a room on this device (this page alone) and for a
  // peer-to-peer room's host (its own page through an in-page socket, every guest through its link). The relay's rules:
  // a welcome with the keys and the members; a batch stored as one seq; a station's state keys need the station (and its
  // story, when they name one); a station given another story, or removed, loses its state keys in the same seq;
  // refusals that name the keys; members on every hello and leave; fx passed on to the others with by; pong with the
  // room's time; and the relay's limits on sizes and rates. Its keys are LOC: kept in localStorage as a room on this
  // device is.
  const LIM = { value: 256 << 10, fx: 64 << 10, batch: 500, keys: 5000, fxRate: 60, setRate: 120 };
  const over = (r, cap) => { const t = Date.now(); if (t - r.t0 >= 1000) { r.t0 = t; r.n = 0; } return ++r.n > cap; };   // a one-second window
  class Hub {
    // off: the room's clock against this page's (a host taking over keeps the old host's, so stations play on without a
    // jump); since: when the members came (kept across a host change: the order in which they take over)
    constructor(code, L, off, since) {
      Object.assign(this, { code, L, off: off || 0, since: since || new Map(), members: new Map(), host: '', stopped: false, mute: false, tickAt: Date.now() });
      L.mirror = false;
      this.iv = setInterval(() => this.tick(), 2000);
    }
    now() { return Date.now() + this.off; }
    people() { return [...this.members.values()].map(m => Object.assign({ id: m.id, name: m.name, color: m.color, kind: m.kind, here: m.here, version: m.version, since: m.since }, m.id === this.host ? { host: true } : {}, m.outp ? { out: 1 } : {})); }
    to(m, msg) { if (!this.mute) m.out(JSON.stringify(msg)); }
    cast(msg, except) { if (this.mute) return; const s = JSON.stringify(msg); for (const m of this.members.values()) if (m !== except) m.out(s); }
    // w: { id, out(text), end() }. The same page again (a new link while its old one hangs on): the new one wins
    join(w) {
      const old = this.members.get(w.id);
      if (old) { this.to(old, { t: 'error', code: 'replaced', text: 'connected again elsewhere' }); this.members.delete(w.id); old.end(); }
      const m = Object.assign(w, { name: '', color: '', kind: 'desktop', here: false, version: '', dev: '', since: this.since.get(w.id) || this.now(), fx: { n: 0, t0: 0 }, sets: { n: 0, t0: 0 }, heard: Date.now() });
      this.since.set(m.id, m.since);
      this.members.set(m.id, m);
      this.to(m, { t: 'welcome', you: m.id, room: this.code, app: 'networks', version: FORMAT, seq: this.L.seq, keys: Object.fromEntries(this.L.keys), members: this.people(), now: this.now(), proto: PROTO });
      this.cast({ t: 'members', members: this.people() }, m);
      return m;
    }
    leave(m) {
      if (this.members.get(m.id) !== m) return;
      this.members.delete(m.id);
      if (!this.stopped) this.cast({ t: 'members', members: this.people() });
    }
    kick(m, code, text) { this.to(m, { t: 'error', code, text }); this.leave(m); m.end(); }
    refuse(m, cid, keys, text, code) { this.to(m, { t: 'error', code: code || 'refused', text, cid, keys }); }
    message(m, text) {
      if (this.stopped || this.mute || this.members.get(m.id) !== m) return;
      m.heard = Date.now();
      let msg = null;
      try { msg = JSON.parse(text); } catch (e) { /* not JSON */ }
      if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return this.refuse(m, null, [], 'bad message', 'bad');
      if (msg.t === 'set') return this.set(m, msg);
      if (msg.t === 'fx') {
        if (typeof msg.k !== 'string' || msg.k.length > 128 || !LKEY.test(msg.k) || msg.v === undefined || text.length > LIM.fx) return this.refuse(m, null, [], 'bad fx', 'bad');
        if (!over(m.fx, LIM.fxRate)) this.cast({ t: 'fx', k: msg.k, v: msg.v, by: m.id }, m);
        return;
      }
      if (msg.t === 'ping') return this.to(m, { t: 'pong', c: Number.isFinite(msg.c) ? msg.c : null, now: this.now() });
      if (msg.t === 'hello') {
        if (msg.proto !== undefined && msg.proto !== PROTO) return this.kick(m, 'proto', 'this room speaks protocol ' + PROTO);
        const version = typeof msg.version === 'string' ? msg.version.slice(0, 64) : '';
        if (version && version !== FORMAT) return this.kick(m, 'version', 'the room runs version ' + FORMAT);
        Object.assign(m, { name: typeof msg.name === 'string' ? msg.name.trim().slice(0, 32) : '', color: /^#[0-9a-f]{3,8}$/i.test(msg.color) ? msg.color : '',
          kind: ['ar', 'vr', 'desktop', 'cam'].includes(msg.kind) ? msg.kind : 'desktop', here: msg.here === true, version, dev: typeof msg.dev === 'string' ? msg.dev.slice(0, 8) : '', outp: msg.out === 1 });   // (outp: the output page; m.out is its link's own)
        this.cast({ t: 'members', members: this.people() });
        if (this.onhello) this.onhello(m);
        return;
      }
      this.refuse(m, null, [], 'bad message: unknown t', 'bad');
    }
    // a batch as the relay stores it: one seq; a station's state keys need the station (and its story, when they name
    // one); a station given another story, or removed, loses its state keys in the same seq
    set(m, msg) {
      const L = this.L, cid = typeof msg.cid === 'string' || Number.isFinite(msg.cid) ? msg.cid : null, all = msg.batch;
      if (!Array.isArray(all) || !all.length || all.length > LIM.batch) return this.refuse(m, cid, [], 'bad batch', 'bad');
      const named = all.map(p => (Array.isArray(p) ? String(p[0]).slice(0, 128) : '?'));
      if (over(m.sets, LIM.setRate)) return this.refuse(m, cid, named, 'more than ' + LIM.setRate + ' writes a second', 'rate');
      const good = [], bad = [], st = new Map();
      for (const p of all) {
        const [k, v] = Array.isArray(p) && p.length === 2 ? p : [], s = typeof k === 'string' ? LST.exec(k) : null;
        const bare = !!s && k === 'st.' + s[1];
        const why = typeof k !== 'string' || k.length > 128 || !LKEY.test(k) || (k.startsWith('st.') && !s) || v === undefined ? 'bad' :
          v === null ? (/^(st|pose)\./.test(k) ? '' : 'bad') : bare && !(typeof v === 'object' && !Array.isArray(v) && typeof v.story === 'string' && v.story) ? 'bad' :
            J(v).length > LIM.value ? 'too big' : '';
        if (why) { bad.push(typeof k === 'string' ? k.slice(0, 128) : '?'); continue; }
        good.push([k, v]);
        if (bare) st.set(s[1], v);
      }
      const ok = good.filter(([k, v]) => {
        const s = LST.exec(k);
        if (!s || k === 'st.' + s[1] || v === null) return true;
        const station = st.has(s[1]) ? st.get(s[1]) : (L.keys.get('st.' + s[1]) || {}).v;
        const fine = !!station && !(v && typeof v === 'object' && typeof v.story === 'string' && v.story !== station.story);
        if (!fine) bad.push(k);
        return fine;
      });
      const gone = [];
      for (const [id, v] of st) {
        const old = L.keys.get('st.' + id);
        if (old && v && old.v.story === v.story) continue;
        for (const k of L.keys.keys()) if (k.startsWith('st.' + id + '.')) gone.push(k);
      }
      const more = ok.filter(([k, v]) => v !== null && !L.keys.has(k)).length;
      if (more && L.keys.size + more > LIM.keys) return this.refuse(m, cid, named, 'the room is full');
      if (ok.length) {
        const seq = ++L.seq, out = [];
        for (const k of gone) { L.keys.delete(k); out.push([k, null]); }
        for (const [k, v] of ok) { if (v === null) L.keys.delete(k); else L.keys.set(k, { v, seq, by: m.id }); out.push([k, v]); }
        this.cast({ t: 'set', batch: out, seq, by: m.id, cid });
        if (!heldOnly(ok)) locSave(); else LOC.held = true;   // (a move still held: kept when it is let go, or the page goes or hides)
      }
      if (bad.length) this.refuse(m, cid, bad, 'not stored');
    }
    // a guest silent for 30 s is dropped (guests ping every 2 s; a page busy loading a story pings late); after a busy
    // spell here (or a hidden tab) none is
    tick() {
      const t = Date.now(), busy = t - this.tickAt > 5000;
      this.tickAt = t;
      for (const m of [...this.members.values()]) {
        if (busy || m.id === this.host) m.heard = t;
        else if (t - m.heard > 30000) { this.leave(m); m.end(); }
      }
    }
    stop() {
      if (this.stopped) return;
      this.stopped = true; clearInterval(this.iv);
      for (const m of [...this.members.values()]) if (m.id !== this.host) m.end();
      this.members.clear();
    }
    // a guest's link (PeerJS): its member id is in the link's metadata; long texts come in pieces
    link(c) {
      const id = String((c.metadata && c.metadata.id) || ''), rx = { buf: '', skip: false };
      if (this.stopped || this.mute || !/^[\w-]{1,64}$/.test(id) || id === this.host) { try { c.close(); } catch (e) { /* gone */ } return; }
      let m = null;
      const w = { id, out: s => pieces(c, s), end: () => { try { c.close(); } catch (e) { /* gone */ } } };
      c.on('open', () => { if (!this.stopped && !this.mute) m = this.join(w); });
      c.on('data', d => { const s = whole(rx, d, 1 << 20); if (m && s !== null) this.message(m, s); });
      c.on('close', () => { if (m) this.leave(m); });
      c.on('error', () => w.end());
    }
  }
  // a page's own link to the hub in it (a room on this device; a peer-to-peer host's own page), with a WebSocket's face.
  // owns: the hub is this socket's alone (a room on this device), and stops with it
  class LocalSocket {
    constructor(hub, id, owns) {
      Object.assign(this, { readyState: 0, hub, owns });
      hub.host = hub.host || id;
      this.me = { id, out: s => setTimeout(() => { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: s }); }, 0), end: () => this.close(1000) };
      setTimeout(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1;
        hub.join(this.me);   // (its welcome comes next)
        if (this.onopen) this.onopen();
      }, 0);
    }
    send(text) { if (this.readyState !== 1) throw new Error('not open'); this.hub.message(this.me, text); }
    close(code, reason) {
      if (this.readyState > 1) return;
      this.readyState = 3;
      if (this.owns) this.hub.stop(); else this.hub.leave(this.me);
      setTimeout(() => { if (this.onclose) this.onclose({ code: code || 1000, reason: reason || '' }); }, 0);
    }
  }

  // --------------------------------------------------------- peer to peer --
  // Without a relay (a copy on GitHub Pages, or a relay that cannot be reached as a room is joined) a room runs peer to
  // peer: PeerJS (vendored, loaded only then) and its introduction server (PeerJS's public one, or &peer=host[:port][/path]
  // in a link, such as the relay's own at /peerjs) introduce the devices, which then talk directly (WebRTC data channels).
  // The room's id there is peerId(code): the device that holds it hosts the room (a Hub, with the relay's rules) and the
  // others link to it as guests with the relay's messages (PeerSocket), so the rest of the shell hardly knows the
  // difference.
  //  - The host goes (Leave, the page closed): it lets go of the id at once, the guests' links close, and the one longest
  //    in the room takes the id over with its copy of the room and its measure of the room's clock (so stations play on
  //    without a jump); the others wait a moment each, find the id taken and link to whoever took it. Meanwhile the room
  //    stays as it is on every page and writes wait.
  //  - A host not heard from for 6 s (a headset taken off and asleep): the guests keep their link and try now and then to
  //    take the id over the same way, which works once the introduction server lets go of it (PeerJS's public server: up
  //    to about a minute after the host vanished; until then the id is taken and the host cannot be reached).
  //  - A headset that hosts hands the room to the first screen that joins (a laptop or desktop page: a headset sleeps
  //    when taken off).
  //  - What needs the relay stays off: a fresh shared space and the headsets' logs. A room that runs peer to peer stays
  //    so until everyone has left it (a relay found later is used for the next room).
  const hosting = () => !!(C.ws && C.ws.role === 'host' && C.ws.readyState === 1);
  const peerOn = () => C.peer !== 'off' && typeof RTCPeerConnection === 'function';
  // the introduction server: '' (PeerJS's public one; also typed as public), 'off' (no peer to peer: this device only),
  // or host[:port][/path] (kept like the relay's address; a room's link carries it)
  function setPeer(s, why) {
    s = String(s || '').trim().replace(/^peer:\s*/i, '');
    if (/^(public|default|0\.peerjs\.com)$/i.test(s)) s = '';
    if (/^off$/i.test(s)) s = 'off';
    if (s === C.peer) return;
    C.peer = s; put('collabPeer', s);
    log('peer server', { peer: s || 'public', why });
    changed();
  }
  // the introduction server as PeerJS takes it ({} for its public one), and its name; a page on https needs wss
  function peerServer() {
    const m = C.peer && C.peer !== 'off' ? /^(?:(https?|wss?):\/\/)?(\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9.-]+)(?::(\d{1,5}))?(\/[^?#\s]*)?$/.exec(C.peer) : null;
    if (!m) return { name: '0.peerjs.com', opts: {} };
    const secure = m[1] ? /s$/.test(m[1]) : location.protocol === 'https:', port = m[3] ? +m[3] : secure ? 443 : 80, path = m[4] || '/peerjs';
    return { name: m[2] + (m[3] ? ':' + m[3] : '') + path, opts: { host: m[2], port, path, secure } };
  }
  // the introduction server's origin ('' PeerJS's public one): a relay's own, at /peerjs, takes the relay's password as
  // PeerJS's key (its default, peerjs, is refused while the relay has one)
  const peerBase = () => { const o = peerServer().opts; return o.host ? (o.secure ? 'https://' : 'http://') + o.host + ':' + o.port : ''; };
  const peerKey = () => (peerBase() && tokenFor(peerBase())) || '';
  const peerOpts = () => Object.assign({}, peerServer().opts, peerKey() ? { key: peerKey() } : {}, { config: { iceServers: ICE }, debug: 0 });
  // does the introduction server answer? (a room on this device asks before it goes peer to peer again)
  function peerUp() {
    const o = Object.assign({ host: '0.peerjs.com', port: 443, path: '/', secure: true }, peerServer().opts), ab = new AbortController(), to = setTimeout(() => ab.abort(), 5000);
    const url = (o.secure ? 'https://' : 'http://') + o.host + ':' + o.port + o.path.replace(/\/?$/, '/') + encodeURIComponent(peerKey() || 'peerjs') + '/id?ts=' + Date.now();
    return fetch(url, { cache: 'no-store', signal: ab.signal }).then(r => r.ok, () => false).finally(() => clearTimeout(to));
  }
  // PeerJS, loaded the first time a room goes peer to peer. Its links must outlive every story: the shell removes the
  // listeners added while a story is current when it goes, and PeerJS adds its links' own (a data channel's messages)
  // later, from the network's callbacks, so these two classes add theirs as the shell's (HOST.quiet)
  let PJ = null;
  function peerLib() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (PJ) return PJ;
    for (const K of [window.RTCPeerConnection, window.RTCDataChannel]) {
      if (!K || Object.prototype.hasOwnProperty.call(K.prototype, 'addEventListener')) continue;
      const add = K.prototype.addEventListener;
      K.prototype.addEventListener = function () { return quiet(() => add.apply(this, arguments)); };
    }
    return (PJ = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = appRoot() + 'peerjs.min.js'; s.async = true;
      s.onload = () => (window.Peer ? res(window.Peer) : rej(new Error('PeerJS did not load')));
      s.onerror = () => rej(new Error('PeerJS did not load'));
      document.head.appendChild(s);
    }).catch(e => { PJ = null; throw e; }));
  }
  // a link carries texts of any length: one longer than PIECE goes in pieces, '+' before each but the last and '=' before
  // the last (the relay's messages are JSON objects, which start with neither)
  const PIECE = 16000;
  function pieces(c, s) {
    if (s.length <= PIECE) { c.send(s); return; }
    for (let i = 0; i < s.length; i += PIECE) c.send((i + PIECE >= s.length ? '=' : '+') + s.slice(i, i + PIECE));
  }
  function whole(rx, d, max) {
    if (typeof d !== 'string') return null;
    if (d[0] !== '+' && d[0] !== '=') { rx.buf = ''; rx.skip = false; return d; }
    if (!rx.skip) { rx.buf += d.slice(1); if (rx.buf.length > max) { rx.buf = ''; rx.skip = true; } }   // (too long: dropped whole)
    if (d[0] === '+') return null;
    const s = rx.skip ? null : rx.buf;
    rx.buf = ''; rx.skip = false;
    return s;
  }
  // A peer-to-peer room's link, with a WebSocket's face (readyState, send, close, onopen, onmessage, onclose) and the
  // relay's messages. It takes the room's id and hosts (role 'host': this page through its own socket to the hub), or
  // finds the id taken and links to whoever holds it (role 'guest'). o: id (this page's member id), create (a new room: a
  // taken id fails with 4009), wait (ms before it starts), retake (more tries for the id, 0.4 s apart, before linking: a
  // host that has just let go of it), take (taking over: this page's copy of the room and its measure of the clock)
  class PeerSocket {
    constructor(code, o) {
      Object.assign(this, { readyState: 0, code, o, role: '', peer: null, conn: null, hub: null, inner: null, rx: { buf: '', skip: false }, kick: 0, tries: 0, handT: 0, hush: false,
        spent: 0, last: performance.now(), limit: (o.wait || 0) + PEER_LIMIT, why: 'no introduction server' });
      this.timer = setInterval(() => this.tick(), 250);
      this.waitT = setTimeout(() => peerLib().then(() => this.claim(), e => this.fail(1006, e.message)), o.wait || 0);
    }
    // how long it has tried, counting only the time this page was awake (a page busy loading a story links slowly)
    tick() {
      const t = performance.now(), d = t - this.last;
      this.last = t;
      if (d < 1500) this.spent += d;
      if (this.spent > this.limit) this.fail(1006, this.why);
    }
    mine(p) { return this.readyState < 2 && this.peer === p; }
    drop() { const p = this.peer; this.peer = null; if (p) try { p.destroy(); } catch (e) { /* gone */ } }
    claim() {
      if (this.readyState !== 0) return;
      this.drop();
      let p;
      try { p = this.peer = new Peer(peerId(this.code), peerOpts()); } catch (e) { this.fail(1006, 'PeerJS: ' + e.message); return; }
      // (PeerJS says open again after lost()'s reconnect: the room is hosted once, and its hub and links go on unchanged)
      p.on('open', () => { if (!this.mine(p)) return; if (this.hub) log('peer server back', { role: this.role }); else this.host(); });
      p.on('connection', c => { if (this.mine(p) && this.hub) this.hub.link(c); else try { c.close(); } catch (e) { /* gone */ } });
      p.on('error', e => this.error(p, e));
      p.on('disconnected', () => this.lost(p));
    }
    error(p, e) {
      if (!this.mine(p)) return;
      const t = (e && e.type) || 'error';
      log('peer error', { type: t, role: this.role, open: this.readyState === 1 });
      if (t === 'invalid-key') return this.fail(4401, 'password');   // (an introduction server that wants the relay's password)
      // (the relay's introduction server holding this address back for a minute: its limit, as on the relay's own socket)
      if (t === 'server-error' && /too many failed attempts/.test((e && e.message) || '')) return this.fail(4429, 'limit');
      if (t === 'unavailable-id') {
        if (this.role === 'host') return this.fail(4010, 'superseded');   // (its id lapsed while the server was away, and someone took it)
        if (this.o.create) return this.fail(4009, 'taken');
        if (this.tries++ < (this.o.retake || 0)) { this.drop(); setTimeout(() => this.claim(), 400); return; }
        return this.guest();
      }
      if (this.readyState === 0) this.fail(1006, t === 'peer-unavailable' ? 'no host' : t);   // (once open, the links go on without the server)
    }
    // the host lost the introduction server: the links go on, and it asks again every few seconds (new guests need it)
    lost(p) {
      if (!this.mine(p) || this.role !== 'host' || this.hush) return;
      log('peer server lost');
      setTimeout(() => { if (this.mine(p) && !this.hush && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) { /* not yet */ } }, 3000);
    }
    host() {
      const t = this.o.take && this.o.take(), L = locLoad(this.code);
      if (t) { L.keys = new Map([...t.keys].map(([k, e]) => [k, { v: e.v, seq: +e.seq || 0, by: e.by || '' }])); for (const e of L.keys.values()) L.seq = Math.max(L.seq, e.seq); L.seq = Math.max(L.seq, t.seq); locSave(); }
      const H = this.hub = new Hub(this.code, L, t ? t.off : 0, t ? t.since : null);
      H.host = this.o.id;
      H.onhello = m => this.handover(m);
      this.role = 'host';
      log('hosting', { code: this.code, took: !!t, keys: L.keys.size, off: Math.round(H.off) });
      const S = this.inner = new LocalSocket(H, this.o.id, false);
      S.onopen = () => this.opened();
      S.onmessage = ev => { if (this.readyState === 1 && this.onmessage) this.onmessage(ev); };
      S.onclose = ev => this.fail(ev.code, ev.reason);
    }
    guest() {
      if (this.readyState !== 0) return;
      this.drop(); this.role = 'guest';
      this.limit = this.spent + 15000; this.why = 'no link to the host';   // (the server answered: the host may be busy, or slow to reach)
      let p;
      try { p = this.peer = new Peer(peerOpts()); } catch (e) { this.fail(1006, 'PeerJS: ' + e.message); return; }
      p.on('open', () => {
        if (!this.mine(p)) return;
        const c = this.conn = p.connect(peerId(this.code), { reliable: true, serialization: 'raw', metadata: { id: this.o.id } });
        c.on('open', () => { if (this.conn === c) this.opened(); });
        c.on('data', d => {
          if (this.conn !== c || this.readyState > 1) return;
          if (this.readyState === 0) this.opened();
          const s = whole(this.rx, d, 16 << 20);
          if (s === null) return;
          if (s.startsWith('{"t":"error"')) this.fatal(s);
          if (this.onmessage) this.onmessage({ data: s });
        });
        c.on('close', () => { if (this.conn === c) this.fail(this.kick || 1006, this.readyState === 1 ? 'host gone' : 'no host'); });
        c.on('error', () => { if (this.conn === c && this.readyState === 0) this.fail(1006, 'no link'); });
      });
      p.on('error', e => this.error(p, e));
    }
    // the hub's last word before it closes the link (as the relay's close codes)
    fatal(s) { try { this.kick = { proto: 4005, version: 4006, replaced: 4008 }[JSON.parse(s).code] || this.kick; } catch (e) { /* not JSON */ } }
    opened() {
      if (this.readyState !== 0) return;
      clearInterval(this.timer);
      this.readyState = 1;
      if (this.onopen) this.onopen();
    }
    send(text) {
      if (this.readyState !== 1) throw new Error('not open');
      if (this.inner) this.inner.send(text); else pieces(this.conn, text);
    }
    close(code, reason) { this.fail(code || 1000, reason || ''); }
    bye() { this.fail(1001, 'page gone'); }   // (pagehide: a host's id goes at once)
    fail(code, reason) {
      if (this.readyState > 1) return;
      this.readyState = 3;
      clearInterval(this.timer); clearTimeout(this.waitT); clearTimeout(this.handT);
      const S = this.inner, H = this.hub, c = this.conn;
      this.inner = this.hub = this.conn = null;
      if (S) { S.onclose = null; S.close(); }
      if (H) H.stop();
      if (c) try { c.close(); } catch (e) { /* gone */ }
      this.drop();   // (a host's id: let go of at once)
      log('peer link closed', { role: this.role, code, reason });
      setTimeout(() => { if (this.onclose) this.onclose({ code, reason }); }, 0);
    }
    // a headset that hosts gives the room to the first screen that joins (a laptop or desktop page stays awake, a headset
    // sleeps when taken off): it says who is next, lets go of the id, and that screen takes it over at once with its copy
    handover(m) {
      if (!IS_HEADSET || m.dev !== 'screen' || this.handT || this.readyState !== 1) return;
      log('hand over', { to: m.id });
      this.handT = setTimeout(() => {
        if (this.readyState !== 1 || !this.hub || this.hub.members.get(m.id) !== m) { this.handT = 0; return; }
        this.hub.cast({ t: 'host', to: m.id });
        this.handT = setTimeout(() => this.fail(4011, 'handed over'), 600);
      }, 1500);
    }
    vanish() { this.hush = true; if (this.hub) this.hub.mute = true; }   // (for tests: a host gone without a word, its id still held)
  }
  // what this page hands a hub when it takes a peer-to-peer room over: its copy of the room, the highest seq seen, its
  // measure of the room's clock and when the others came
  const takeCopy = () => ({ keys: C.keys, seq: C.seqMax, off: C.offset, since: new Map(C.members.map(m => [m.id, +m.since || 0])) });
  // the order in which pages take a room over: those longest in it first (a page that let go of it last; the screen a
  // headset hands it to first)
  function takeRank() {
    if (C.lastRole === 'host') return C.members.length;
    const me = member(C.id), since = m => +m.since || 0;
    const r = me ? C.members.filter(m => !m.host && m.id !== C.id && (since(m) < since(me) || (since(m) === since(me) && m.id < C.id))).length : 0;
    return C.next ? (C.next === C.id ? 0 : r + 1) : r;
  }
  // a peer-to-peer room's link has closed (its host has gone, or this page let go of the room): the first try takes the
  // room over in order, or links to whoever did; later tries back off. True when handled here
  function peerLost(code) {
    if (code === 1001) { changed(); return true; }   // (this page goes: back with it, pageshow)
    if (C.spare) { changed(); return true; }         // (a try is on its way already: the host had fallen silent)
    if (C.takeover) return false;
    const r = takeRank();
    Object.assign(C, { takeover: true, peerWait: r * TAKE, peerRetake: r ? 0 : 4 });
    if (C.lastRole !== 'host') C.note = 'The host has gone: taking over. The room stays as it is meanwhile.';
    log('take over', { rank: r, code });
    connect(); changed();
    return true;
  }
  // a guest that has not heard its host for 6 s keeps its link and tries now and then (in takeRank's order, then backing
  // off) to take the room's id over, or to link to whoever holds it now: a new link that opens replaces the old one, and
  // its welcome brings the room as it is there
  function spareTry(t) {
    if (C.spare || !C.want || t < C.spareAt) return;
    const first = !C.takeover, r = first ? takeRank() : 0;
    if (first) { C.takeover = true; C.note = 'The host is not answering: taking over if it has gone. The room stays as it is meanwhile.'; changed(); }
    log('host silent', { rank: r, tries: C.spareN });
    const S = C.spare = new PeerSocket(C.code, { id: C.id, wait: r * TAKE, retake: first && !r ? 4 : 0, take: takeCopy });
    S.onopen = () => {
      if (C.spare !== S) return;
      C.spare = null;
      const old = C.ws;
      if (old) { old.onopen = old.onmessage = old.onclose = null; try { old.close(); } catch (e) { /* gone */ } }
      log('link replaced', { role: S.role });
      C.ws = S; C.heard = clock(); wire(S); S.onopen();
    };
    S.onclose = () => {
      if (C.spare !== S) return;
      C.spare = null; C.spareAt = performance.now() + Math.min(15000, 1000 * Math.pow(2, Math.min(4, C.spareN++)));
      if (!C.ws && C.want) later();   // (the old link closed meanwhile)
    };
  }
  // the host answers again (it was busy): a try not yet linked is called off
  function spareOff() {
    const S = C.spare;
    if (!S || S.readyState !== 0) return;
    C.spare = null; S.onopen = S.onclose = null; S.close();
    C.takeover = false; C.spareAt = 0; C.spareN = 0;
    if (/^The host/.test(C.note)) C.note = '';
    log('host answers again'); changed();
  }
  // the relay cannot be reached as the room is joined: peer to peer, else on this device (as last kept here)
  // (R1: a bench room is the relay's only: never peer to peer or on this device, left on purpose and forgotten instead)
  const fallback = why => (benchIs(C.code) ? benchGone('relay only: ' + why) : peerOn() ? goPeer(why) : goLocal(why));
  function goPeer(why) {
    log('peer to peer', { code: C.code, why });
    rline('fallback', () => ({ to: 'peer', why: String(why || '').slice(0, 40) }));
    clearTimeout(C.openTimer);
    Object.assign(C, { via: 'peer', local: false, note: '', tries: 0 });
    connect(); changed();
  }
  // failed: peer to peer could not be had (asked again, probe)
  function goLocal(why, failed) {
    log('local room', { code: C.code, why });
    rline('fallback', () => ({ to: 'local', why: String(why || '').slice(0, 40) }));
    clearTimeout(C.openTimer);
    Object.assign(C, { via: 'local', local: true, peerNew: false, peerFail: !!failed && peerOn(), note: '', tries: 0, probeAt: performance.now() });
    connect(); changed();
  }
  // a room on this device: does a relay answer now? Asked every 15 s, and at once when an address is entered. Then
  // the room goes there: made from this device's copy when the relay has no such room, else joined as it is there
  // (a room there of another version of the app is left alone). With no relay, peer to peer once its introduction
  // server answers (when that is what failed)
  function probe(t, now) {
    if (!C.local || !C.code || C.probing || (!now && t - C.probeAt < 15000)) return;
    C.probeAt = t; C.probing = true;
    const code = C.code;
    if (!C.relay) C.detecting = null;   // a page from a relay that was away: is it back?
    (C.relay ? Promise.resolve() : detect()).then(async () => {
      if (C.relay && await relayBack(code)) return;
      if (C.peerFail && peerOn() && await peerUp() && C.local && C.code === code) toPeer();
    }).catch(e => log('probe failed', { e: e && e.message })).then(() => { C.probing = false; });
  }
  // true when the relay answered (and the room went there, or stays here: another version of the app there)
  async function relayBack(code) {
    if (benchIs(code)) { if (C.code === code) benchGone('no relay back for a bench room'); else benchForget(code, 'no relay back'); return true; }   // (R1: never made again from a copy)
    const p = await api('ping').catch(() => null);
    if (p && p.status === 401) return true;   // (it answered, and wants its password: this room goes there once it is given)
    if (!p || !p.ok || !p.j || !p.j.proto) return false;
    const r = await api('rooms/' + code);
    if (r.ok && r.j && r.j.version && r.j.version !== FORMAT) {   // another version of the app there: asked again in 2 minutes
      log('relay back', { code, other: r.j.version }); rline('back', () => ({ other: r.j.version })); C.probeAt = performance.now() + 105000;
      C.note = 'The relay has a room ' + code + ' of another version of the app: this one stays on this device.'; changed(); return true;
    }
    let made = false;
    if (r.status === 404) {
      // (v330: a camera never makes a lost room again, revive; it stays here and asks again)
      if (CAM.on) { rline('back', () => ({ cam: true, status: 404 })); return true; }
      const c = await api('rooms', { app: 'networks', version: FORMAT, code });
      if (!c.ok && c.status !== 409) return true;
      made = c.ok;
    } else if (!r.ok) return true;
    // a room there with no stations (made by an earlier try that did not get through) gets this device's copy too
    else if (!Object.keys((r.j && r.j.keys) || {}).some(k => ST_RE.test(k))) made = true;
    if (C.local && C.code === code) toRelay(made);
    return true;
  }
  function toRelay(made) {
    log('relay back', { code: C.code, made });
    rline('back', () => ({ made, keys: made ? C.keys.size : 0 }));
    locFlush();
    C.refill = made ? new Map(C.keys) : null;   // a room made there gets this device's keys (welcome)
    const ws = C.ws;
    C.ws = null; Object.assign(C, { via: 'relay', local: false, peerFail: false, welcomed: false, tries: 0 });
    if (C.hereSet === null) C.hereSet = true;   // (placed in this room alone so far: not asked whether it is with the others)
    if (ws) try { ws.close(1000); } catch (e) { /* closed */ }
    connect(); changed();   // (the placement stays: a 'floor' frame gives way once the shared space gives one, align)
  }
  // the introduction server answers again: the room goes peer to peer (this copy hosts it, or the host's room is joined)
  function toPeer() {
    log('peer to peer again', { code: C.code });
    locFlush();
    const ws = C.ws;
    C.ws = null; Object.assign(C, { via: 'peer', local: false, peerFail: false, peerNew: false, welcomed: false, tries: 0 });
    if (C.hereSet === null) C.hereSet = true;
    if (ws) try { ws.close(1000); } catch (e) { /* closed */ }
    connect(); changed();
  }

  // ------------------------------------------------------- updating the room --
  // Update the room (v136; the owner, 11 November 2026: "It needs a: update this room on the relay switch that just tells
  // everyone to reload, after updates rooms otherwise get lost sometimes"). Two presses (as Remove: the first arms it for
  // 3 s), on the page's Shared dialog (the room's row), the headset menu's Circles tab (under the room's heading) and the
  // update bar and panel (HOST.live, while in a room); anyone in the room, never refused by either lock (it moves nothing),
  // never from a camera; one order a room every 20 s from here. The presser asks the release (version.json) for the version
  // and shell to come back with, writes its own copy of the room (locFlush), then sends the order, { n, to, shell, by,
  // name, at }, as the quiet effect q.reload: through the relay's endpoint (POST /api/rooms/<code>/reload), which reaches
  // every member whatever its version and lets the room move on to the new version as soon as the first device comes back
  // with it, even while others of the old one are still there (relay/server.mjs: takeOver); on an older relay, peer to peer
  // and from a device the relay refuses, as an effect in the room; a room on this device tells its other tabs (localStorage
  // collabReload). A relay that lost the room (restarted) gets it back from here first (revive). Never stored: no FORMAT
  // change; an older app ignores the key. Each device then reloads in turn (by when it came into the room, the presser
  // last: 0.4 s, then 0.5 s more each, at most 8 s; a headset at least 3 s, with a notice), its place kept (HOST.live's
  // livePlace) and its station too (roomReload in sessionStorage: a headset at its circle again in its next session, without
  // walking in); it comes back by the code in its address. Back, it checks it got the release the order named (the service
  // worker answers from its cache after 4 s or a network error): once more, twice at most, else it says so
  const RL = { arm: 0, at: 0, busy: false, pend: null, mine: '', back: null, keep: false, note: '', test: null };
  const RL_KEY = 'collabReload';   // (a room on this device: its order, for the other tabs)
  const sesGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const sesPut = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } };
  const reloadArmed = () => performance.now() < RL.arm;
  const reloadCan = () => !!C.code && !CAM.on;   // (a camera writes nothing: never)
  const reloadLabel = () => (RL.busy ? 'Sending the order...' : reloadArmed() ? (C.local ? 'Reload this device? Press again' : 'Reload every device? Press again') : C.local ? 'Reload this device' : 'Update the room');
  const reloadWhat = () => (C.local ? 'This device reloads into the newest version of the app and comes back into this room.' :
    'Every device here reloads into the newest version of the app, one after another, and comes back into this room.');
  function reloadAsk(why) {
    if (!reloadCan() || RL.busy) return false;
    if (reloadArmed()) { RL.arm = 0; roomUpdate(why); changed(); return true; }
    RL.arm = performance.now() + 3000;
    setTimeout(changed, 3050);
    changed();
    return false;
  }
  // the orders seen here (this tab: their ids, the last 8) and when this device last obeyed one
  const seenGet = () => { try { const o = JSON.parse(sesGet('roomReloadSeen') || 'null'); return o && Array.isArray(o.seen) ? o : { seen: [], at: 0 }; } catch (e) { return { seen: [], at: 0 }; } };
  const seenPut = o => { o.seen = o.seen.slice(-8); sesPut('roomReloadSeen', J(o)); };
  // a studio upload, conversion, save or recording under way: waited for before reloading (30 s at most)
  const studioBusy = () => { try { return HOST.curKey === 'studio' && !!HOST.cur && !!HOST.cur.peek('!!((typeof UP !== "undefined" && UP.busy) || (typeof CV !== "undefined" && CV.busy) || (typeof REC !== "undefined" && REC) || (typeof FT !== "undefined" && FT.saving) || (typeof CT !== "undefined" && CT.saving))'); } catch (e) { return false; } };
  async function roomUpdate(why) {
    if (!reloadCan() || RL.busy) return false;
    const t = performance.now(), code = C.code;
    if (RL.at && t - RL.at < 20000) { log('room reload dropped', { why: 'an order went out from here ' + Math.round((t - RL.at) / 1000) + ' s ago' }); return false; }
    RL.at = t; RL.busy = true; changed();
    const done = ok => { RL.busy = false; changed(); return ok; };
    let v = null;
    try {
      const ab = new AbortController(), to = setTimeout(() => ab.abort(), 3000);
      const r = await fetch(appRoot() + 'version.json?t=' + Date.now(), { cache: 'no-store', signal: ab.signal }).finally(() => clearTimeout(to));
      if (r.ok) v = await r.json();
    } catch (e) { /* offline, or no version file: this device's own release */ }
    if (C.code !== code) return done(false);
    const me = HOST.shell || {};
    const to = { format: (v && typeof v.format === 'string' && v.format) || FORMAT,
      shell: v && v.shell && typeof v.shell.id === 'string' ? { n: +v.shell.n || 0, id: v.shell.id } : { n: +me.n || 0, id: String(me.id || '') } };
    locFlush();
    const order = { n: rid(8), to: to.format, shell: to.shell, by: C.id, name: C.name, at: C.local ? Date.now() : now() };
    RL.mine = order.n;
    let via = C.via, revived = false, endpoint = false, members = C.members.length, inIt = C.status === 'open';
    if (C.local) { put(RL_KEY, J({ code, order })); via = 'tabs'; members = 1; }
    else if (C.via === 'relay') {
      const caps = await capsGet();
      // (a relay that lost the room, restarted meanwhile: brought back from here first, and its welcome waited for)
      const g = await api('rooms/' + code).catch(() => null);
      if (g && (g.status === 404 || g.status === 410) && C.code === code && benchIs(code)) { benchGone('no revive of a bench room'); return done(false); }   // (R1)
      if (g && g.status === 404 && C.code === code) {
        revived = true; log('room reload: the relay lost the room, bringing it back first', { code });
        revive();
        for (let k = 0; k < 30 && !(C.status === 'open' && C.ws) && C.code === code; k++) await new Promise(r => setTimeout(r, 200));
        inIt = C.status === 'open'; members = C.members.length;
      }
      if (C.code !== code) return done(false);
      if (caps && caps.reload) {
        const r = await api('rooms/' + code + '/reload', { n: order.n, to: order.to, shell: order.shell, from: C.id }).catch(() => null);
        if (r && r.ok && r.j) { endpoint = true; members = +r.j.members || 0; inIt = inIt && members > 0; }
        else if (r && r.status === 429) { log('room reload dropped', { why: 'another order went to the room just now' }); return done(false); }
      }
      if (!endpoint) {
        if (C.status !== 'open') { C.note = 'Could not update the room: the relay did not take the order. Try again in a moment.'; log('room reload failed', { code }); return done(false); }
        fx('q.reload', order);
      }
    } else fx('q.reload', order);   // (peer to peer: the host's hub passes it to every member, from a guest or the host)
    log('room reload asked', { n: order.n, to: order.to, via, members, revived, endpoint, why });
    done(true);
    reloadIn(order, C.id, Math.max(0, members - (inIt ? 1 : 0)));   // (this device last)
    return true;
  }
  // why an order is not obeyed here ('' it is)
  function reloadSkip(v) {
    const S = seenGet();
    if (S.seen.includes(v.n)) return 'seen';
    if (RL.pend) return 'one under way';
    if (Date.now() - (+S.at || 0) < 30000) return 'one obeyed just now';
    if (!(Math.abs(v.at - (C.local ? Date.now() : now())) <= 120000)) return 'too old';
    if (CAM.on && !C.who && !C.live) return 'a camera following nothing';
    return '';
  }
  // an order heard (q.reload; from the relay by '', from a member by its id; a room on this device's other tab), or this
  // device's own (rank: the presser's, last)
  function reloadIn(v, by, rank) {
    if (!v || typeof v !== 'object' || typeof v.n !== 'string' || !/^[\w-]{1,16}$/.test(v.n)) return false;
    if (rank === undefined && v.n === RL.mine) return false;   // (this device's own, as the relay sends it to everyone: obeyed in its turn)
    const why = reloadSkip(v);
    if (why) { log('room reload skipped', { n: v.n, why }); return false; }
    const S = seenGet(); S.seen.push(v.n); seenPut(S);
    // the order of reloading: by when each came into the room (the relay's since), then by id, the presser left out (last)
    const presser = (typeof v.from === 'string' && v.from) || (typeof v.by === 'string' && v.by) || by || '';
    const ms = C.members.filter(m => m.id !== presser).sort((a, b) => (+a.since || 0) - (+b.since || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (rank === undefined) { rank = ms.findIndex(m => m.id === C.id); if (rank < 0) rank = ms.length; }
    const wait = Math.max(HOST.session ? 3000 : 0, Math.min(8000, 400 + rank * 500)), sec = Math.max(1, Math.round(wait / 1000));
    RL.pend = { n: v.n, until: performance.now() + wait };
    log('room reload', { n: v.n, by: presser, rank, in: wait, session: !!HOST.session });
    if (HOST.session) notice('Updating the room', `This headset reloads in ${sec} s. Then press Enter ${HOST.mode === 'immersive-ar' ? 'AR' : 'VR'} to continue.`, wait + 2000);
    else toastSay(`Updating the room: reloading in ${sec} s.`, wait + 3000);
    setTimeout(() => reloadGo(v, rank, wait), wait);
    changed();
    return true;
  }
  async function reloadGo(v, rank, wait) {
    for (let k = 0; k < 60 && studioBusy(); k++) await new Promise(r => setTimeout(r, 500));   // (an upload or a recording first)
    locFlush();
    const S = seenGet(); S.at = Date.now(); seenPut(S);
    const sh = v.shell && typeof v.shell === 'object' && typeof v.shell.id === 'string' ? { n: +v.shell.n || 0, id: v.shell.id } : null;
    sesPut('roomReload', J({ code: C.code, n: v.n, to: typeof v.to === 'string' ? v.to : '', shell: sh, live: C.live, zone: C.zone, from: (HOST.shell && HOST.shell.id) || '', at: Date.now(), tries: 0, rank, wait }));
    log('room reload now', { n: v.n, live: C.live });
    if (RL.test) { RL.pend = null; RL.test(v); return; }   // (tests: what would reload)
    if (HOST.live && HOST.live.reload) HOST.live.reload('room'); else location.reload();
  }
  // Back from a reload by an order (roomReload, at the boot, before anything joins): did it bring the release the order
  // named? (the service worker answers from its old cache after 4 s or a network error, file by file: ten headsets reloading
  // together on one router can come back old). Not: once more (its place kept), twice at most, then it says so. true: it
  // reloads again (nothing joins meanwhile)
  function reloadBack() {
    let o = null;
    try { o = JSON.parse(sesGet('roomReload') || 'null'); } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || !(Date.now() - (+o.at || 0) < 600000)) { if (o) sesPut('roomReload', null); return false; }
    RL.back = o;
    if (o.checked) return false;   // (a reload by hand since: checked already)
    const me = HOST.shell || {}, sh = o.shell && typeof o.shell === 'object' ? o.shell : null;
    const ok = !sh || !sh.id || sh.id === me.id || +me.n > +sh.n;
    if (!ok && (+o.tries || 0) < 2) {
      o.tries = (+o.tries || 0) + 1;
      sesPut('roomReload', J(o));
      log('room reload again', { n: o.n, want: sh.id, got: me.id || '', tries: o.tries });
      const lp = sesGet('livePlace');   // (the boot goes on meanwhile and takes it: put back for the next load)
      setTimeout(() => { if (lp) sesPut('livePlace', lp); if (RL.test) RL.test(o, 'again'); else location.reload(); }, 600 * o.tries);
      return true;
    }
    o.checked = true; sesPut('roomReload', J(o));
    log('room reload back', { n: o.n, from: o.from || '', to: (sh && sh.id) || '', ok, ms: Date.now() - (+o.at || 0) });
    if (!ok) { RL.note = 'This device could not fetch the new version: reload it by hand.'; setTimeout(() => { if (HOST.live && HOST.live.note) HOST.live.note(RL.note); }, 0); }
    return false;
  }
  // a headset's first session after such a reload, in that room within 10 minutes: its station kept (it had walked into
  // it), not dropped as for any new session; the room not in yet: as it comes (welcome). Alignment comes back as for any
  // session (the marks by their anchors, places, the check by eye)
  function reloadKeep() {
    const o = RL.back;
    if (!o || !HOST.session || CAM.on) return false;
    if (!(Date.now() - (+o.at || 0) < 600000)) { reloadDone(); return false; }
    if (!C.code || !C.welcomed) { RL.keep = true; return false; }
    if (o.code !== C.code) { reloadDone(); return false; }
    const s = o.live && C.stById.get(o.live);
    if (s && !s.arc) { choose(s.id, 'reload'); if (o.zone && C.stById.has(o.zone)) C.zone = o.zone; log('station kept after the reload', { st: s.id }); }
    reloadDone();
    return !!s;
  }
  function reloadDone() { RL.back = null; RL.keep = false; sesPut('roomReload', null); }
  // another tab of a room on this device gave the order
  window.addEventListener('storage', e => {
    if (e.key !== RL_KEY || !e.newValue || !C.local || !C.code) return;
    let o = null;
    try { o = JSON.parse(e.newValue); } catch (er) { return; }
    if (o && o.code === C.code && o.order) reloadIn(o.order, o.order.by || '');
  });
  // the page's notice for an order (the rejoin toast's box, with only its words; title: what the log says it was)
  function toastSay(text, ms, title) {
    if (!toastEl()) return;
    TOAST.el.innerHTML = `<span style="flex:1 1 240px">${esc(text)}</span>`;
    TOAST.el.hidden = false; TOAST.el.style.display = 'flex';
    log('notice', { title: title || 'Updating the room' });
    sfx('notice');
    clearTimeout(TOAST.timer); TOAST.timer = setTimeout(toastOff, ms || 6000);
  }

