  // ------------------------------------------------------- the relay's password --
  // A relay may want a password (relay/server.mjs: COLLAB_TOKEN or --token, as asdf10k-collab-backend's; the owner, 3
  // November 2026: "one word ... that i can use and enter on each client if i want it to be able to use the relay, no other
  // way to use it"). Each device enters it once (the page's Shared dialog, or the headset menu's Relay password): kept
  // here per relay origin (localStorage relayTokens = { origin: password }), never in a room's keys, a link, the address or
  // a log. It goes with every call to that relay: Authorization: Bearer on its API, ?token= on its socket and /api/watch,
  // PeerJS's key on its introduction server. A relay that wants one (401, a socket closed 4401) is not unreachable: the
  // room meant for it never goes peer to peer or onto this device instead, nothing is joined by itself, and while it waits
  // the relay is asked at most once a minute (authWait) until a password is given. Accepted once a call with it succeeds.
  // AUTH.state: '' (none wanted), 'need', 'wrong' (the one tried is not it), 'stale' (the one kept here is no longer it),
  // 'checking', 'limit' (too many wrong ones from this network), 'away' (the relay did not answer the check)
  const originOf = u => { try { return new URL(u).origin; } catch (e) { return ''; } };
  const tokens = () => { try { const o = JSON.parse(get('relayTokens') || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
  function tokenKeep(o, t) { const all = tokens(); if (t) all[o] = t; else delete all[o]; put('relayTokens', Object.keys(all).length ? JSON.stringify(all) : ''); KNOWN_T = null; }
  // the password for a relay's address ('' none): the one being tried, else the one kept for its origin
  const tokenFor = base => { const o = originOf(base); if (!o) return ''; if (AUTH.tryT && AUTH.tryAt === o) return AUTH.tryT; const t = tokens()[o]; return typeof t === 'string' ? t : ''; };
  // the relay at base wants a password this device has not got (the dialog and the menu ask for it)
  const authAsk = () => !!AUTH.state && !!AUTH.at;
  // ... and has said so within the last minute: not asked again meanwhile (each answer would only say it again)
  const authWait = base => !!AUTH.state && AUTH.state !== 'checking' && AUTH.at === originOf(base) && performance.now() - AUTH.t401 < 60000;
  const AUTH_TEXT = 'This relay needs its password.';
  // what a relay answered (status: an HTTP status, 401 also for a socket closed 4401; sent: the password sent, '' none)
  function authSaw(base, status, sent, j) {
    const o = originOf(base);
    if (!o) return;
    if (status === 401) {
      const now = tokenFor(base);
      if (now && sent !== now) return;   // (an answer to a call sent before the password it has now)
      const was = AUTH.at === o ? AUTH.state : '';
      let st = 'need';
      if (sent && AUTH.tryT === sent && AUTH.tryAt === o) { st = 'wrong'; AUTH.tryT = ''; }
      else if (sent && tokens()[o] === sent) { tokenKeep(o, ''); st = 'stale'; }   // (the relay's password changed: entered again)
      else if (was === 'wrong' || was === 'stale' || was === 'limit') st = was;
      Object.assign(AUTH, { at: o, base: was ? AUTH.base || base : base, state: st, t401: performance.now() });
      if (st !== was) { log('relay password', { state: st }); changed(); }
      return;
    }
    if (AUTH.at !== o) return;
    if (status === 429 && j && /failed attempts/.test(j.error || '')) {
      if (AUTH.tryT === sent) AUTH.tryT = '';
      Object.assign(AUTH, { state: 'limit', t401: performance.now() });
      log('relay password', { state: 'limit' }); changed(); return;
    }
    if (status < 200 || status >= 300) return;
    const t = sent && AUTH.tryT === sent && AUTH.tryAt === o ? sent : '';
    if (t) tokenKeep(o, t);   // (accepted: kept for this relay)
    const ho = t ? homeOffer() : '';   // (the relay this page offers, its password given where its 401 asked: used from now on)
    Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '', t401: 0 });
    if (ho && originOf(ho) === o) setRelay(ho, 'offered');
    log('relay password', { state: t ? 'accepted' : 'not needed' });
    if (PNL.page === 'pass') { PNL.page = 'main'; PNL.pass = ''; }
    const f = document.getElementById('shPass');
    if (f) f.value = '';
    if (t && HOST.live && HOST.live.watch) HOST.live.watch();   // (a relay that watches the app's files: followed now)
    setTimeout(authResume, 0);
    changed();
  }
  // a password typed in (the dialog's Use, the menu's keypad): tried on the relay that asked; kept once it is accepted
  function authTry(t) {
    t = String(t || '').trim();
    if (!t || !AUTH.at || AUTH.state === 'checking') return false;
    const base = AUTH.base || AUTH.at, ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000);
    Object.assign(AUTH, { tryT: t, tryAt: AUTH.at, state: 'checking' });
    log('relay password', { state: 'checking' });
    changed();
    fetch(base.replace(/\/+$/, '') + '/api/ping', { cache: 'no-store', headers: { Authorization: 'Bearer ' + t }, signal: ab.signal }).finally(() => clearTimeout(to))
      .then(async r => { let j = null; try { j = await r.json(); } catch (e) { /* not JSON */ } authSaw(base, r.status, t, j); if (AUTH.state === 'checking') { AUTH.state = 'away'; AUTH.tryT = ''; changed(); } },
        () => { if (AUTH.tryT === t) { Object.assign(AUTH, { tryT: '', state: 'away' }); changed(); } });
    return true;
  }
  // the relay this page offers (HOME_RELAY), its address without a trailing slash, while no relay is in use here (none
  // known, none serving the page); '' otherwise
  const homeOffer = () => (!C.relay && !C.served && homeRelay() ? norm(homeRelay()) : '');
  const homeLine = () => ({ wrong: 'That is not the relay\'s password.', limit: 'Too many wrong passwords from this network: wait a minute, then try again.',
    checking: 'Checking...', away: 'The relay did not answer: try again in a moment. Rooms run peer to peer meanwhile.' }[HOME.state] || '');
  // the offered relay's password typed in (the dialog's field, the menu's keypad): tried on its /api/ping; accepted, this
  // device keeps it for that relay and uses the relay from now on (setRelay, kept as a relay typed in is); else it says why
  // and rooms stay peer to peer. A room joined meanwhile stays as it runs (a peer-to-peer room never moves to a relay)
  function homeTry(t) {
    t = String(t || '').trim();
    const base = homeOffer();
    if (!t || !base || HOME.state === 'checking') return false;
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000);
    HOME.state = 'checking';
    log('relay password', { state: 'checking', offered: true });
    changed();
    fetch(base + '/api/ping', { cache: 'no-store', headers: { Authorization: 'Bearer ' + t }, signal: ab.signal }).finally(() => clearTimeout(to))
      .then(async r => {
        let j = null;
        try { j = await r.json(); } catch (e) { /* not JSON */ }
        if (r.ok && j && j.proto) {
          tokenKeep(originOf(base), t);
          HOME.state = '';
          log('relay password', { state: 'accepted', offered: true });
          const f = document.getElementById('shHome');
          if (f) f.value = '';
          if (PNL.page === 'pass') { PNL.page = 'main'; PNL.pass = ''; PNL.home = false; }
          setRelay(base, 'offered');
        } else HOME.state = r.status === 401 ? 'wrong' : r.status === 429 ? 'limit' : 'away';
        changed();
      }, () => { HOME.state = 'away'; changed(); });
    return true;
  }
  // Forget the password (the dialog's relay part): this device asks for it again; for the offered relay, out of a room,
  // it also stops using it (rooms peer to peer again, the offer back)
  function authForget() {
    const o = originOf(C.relay) || AUTH.at;
    if (!o) return false;
    tokenKeep(o, '');
    Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '', t401: 0 });
    log('relay password', { state: 'forgotten' });
    if (!C.code && C.relay && homeRelay() && C.relay === norm(homeRelay()) && !C.served) { C.linked = false; setRelay('', 'forget'); }
    if (!C.code && C.relay) { listRooms(); nearFind('forget'); }
    changed();
    return true;
  }
  // accepted: what waited for it goes on (the room's socket, a room to start, rooms joined again by itself, the lists)
  function authResume() {
    if (C.code && C.want && !C.ws && C.status === 'auth') { C.tries = 0; connect(); }
    else if (C.code && C.local) probe(performance.now(), true);
    if (C.wantCreate && !C.code) { C.wantCreate = false; create(); return; }
    C.wantCreate = false;
    if (!C.code) { netAgain('password'); if (C.listing.dialog || C.listing.menu) { listRooms(); nearFind('password'); } }
    changed();
  }
  // what is said about it (the dialog and the menu)
  const authLine = () => ({ need: 'Whoever runs the relay has it. This device keeps it for this relay, so it is entered once.',
    wrong: 'That is not this relay\'s password.', stale: 'The password this device kept is no longer this relay\'s: enter the new one.',
    limit: 'Too many wrong passwords from this network: wait a minute, then try again.', checking: 'Checking...',
    away: 'The relay did not answer: try again in a moment.' }[AUTH.state] || '');
  // never a password in a log line (the passwords known here, ?token= and key= in a URL, a Bearer header)
  function secretless(data) {
    // (every log line passes here: the kept passwords parsed once, not at each line; the one being tried read live)
    if (KNOWN_T === null) KNOWN_T = Object.values(tokens()).filter(t => typeof t === 'string' && t.length >= 3);
    const known = typeof AUTH.tryT === 'string' && AUTH.tryT.length >= 3 ? KNOWN_T.concat(AUTH.tryT) : KNOWN_T;
    const one = v => {
      if (typeof v !== 'string') return v;
      v = v.replace(/([?&](?:token|key)=)[^&#\s"']*/gi, '$1***').replace(/(Bearer\s+)\S+/gi, '$1***');
      for (const t of known) if (v.includes(t)) v = v.split(t).join('***');
      return v;
    };
    if (typeof data !== 'object' || Array.isArray(data)) return data;
    let out = null;
    for (const k in data) {
      const v = data[k];
      if (typeof v === 'string') { const w = one(v); if (w !== v) (out = out || Object.assign({}, data))[k] = w; }
      else if (v && typeof v === 'object' && !Array.isArray(v)) for (const k2 in v) if (typeof v[k2] === 'string' && one(v[k2]) !== v[k2]) { out = out || Object.assign({}, data); out[k] = Object.assign({}, v, { [k2]: one(v[k2]) }); }
    }
    return out || data;
  }

  window.addEventListener('storage', e => { if (!e.key || e.key === 'relayTokens') KNOWN_T = null; });   // (another tab kept or forgot one; a clear has no key)
  // the relay's address: http(s)://host[:port][/path]; typed as wss://..., https://... or host:port
  function norm(s) {
    s = String(s || '').trim();
    if (!s) return '';
    if (!/^[a-z]+:\/\//i.test(s)) s = (location.protocol === 'https:' ? 'https://' : 'http://') + s;
    return s.replace(/^ws(s?):\/\//i, 'http$1://').replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/api(\/ws)?$/, '');
  }
  function setRelay(s, why) {
    s = norm(s);
    if (why === 'link') C.linked = !!s;
    if (s === C.relay) return;
    C.relay = s; C.rooms = null; C.roomsErr = '';
    Object.assign(C, { net: '', netSrc: '', netState: '', near: null, nearErr: '' });   // (the network as this relay sees it: asked again)
    if (AUTH.at && AUTH.at !== originOf(s)) Object.assign(AUTH, { at: '', base: '', state: '', tryT: '', tryAt: '', t401: 0 });   // (another relay: asked afresh)
    if (why !== 'served') put('collabRelay', s);
    log('relay', { relay: s, why });
    if (C.local && C.code && s) setTimeout(() => probe(performance.now(), true), 0);   // a room on this device: to this relay?
    // a room kept here to rejoin through it? And the rooms on this network as this relay sees them, if they show
    setTimeout(() => { netAgain('relay'); if (!C.code && (C.listing.dialog || C.listing.menu)) { listRooms(); nearFind('relay'); } }, 0);
    changed();
  }
  // does the relay serve this page? Asked once, and only when the shared space is used
  function detect() {
    if (C.detecting) return C.detecting;
    // (a relay that wants a password answers 401 with its own words: it serves the page, and asks for it)
    const base = appRoot(), t = tokenFor(base);
    C.detecting = fetch(base + 'api/ping', { cache: 'no-store', headers: t ? { Authorization: 'Bearer ' + t } : {} })
      // (and one holding this address back for a minute, 429 with its own JSON: still the relay that serves the page, so a
      // room started here waits for it rather than going peer to peer, which would split it)
      .then(async r => { const j = await r.json().catch(() => null); return r.ok ? j : r.status === 401 && j && j.error === 'missing or wrong token' ? { proto: PROTO, auth: true } :
        r.status === 429 && j && typeof j.error === 'string' ? { proto: PROTO, limited: true } : null; })
      .catch(() => null).then(j => {
      C.served = !!(j && j.proto);
      if (C.served && !C.linked) setRelay(base, 'served');
      if (j && !j.limited) authSaw(base, j.auth ? 401 : 200, t);
      log('served', { served: C.served, password: !!(j && j.auth), limited: !!(j && j.limited) });
      changed();
      return C.served;
    });
    return C.detecting;
  }
  // The studio's relay (stories/studio.js: its scenes, files and saved layouts come from the relay's --scenes): the relay
  // this page knows, else the page's own server when it is a relay; { base: its address without a trailing slash, token:
  // its password ('' none) }, or null when no relay is known or found. A page the relay serves may not know it yet: asked
  // first (5 s at most); a page that found none asks again next time (a relay started since)
  async function relayFind() {
    if (!C.linked && C.served !== true) {
      if (C.served === false && !C.relay) C.detecting = null;
      await Promise.race([detect(), new Promise(r => setTimeout(r, 5000))]);
    }
    const base = C.relay ? norm(C.relay) : homeOffer();   // (the relay this page offers: a 401 there asks for its password)
    return base ? { base, token: tokenFor(base) } : null;
  }
  // what a call to that relay answered (the studio's scenes and their files: they want the password when the API does), so
  // a 401 brings up the shell's own prompts (the Shared dialog's field, the menu's Relay password row), and an answer
  // with it accepted keeps it; sent: the password the call carried ('' none); j: its JSON, when it had any
  function relaySaw(base, status, sent, j) {
    status = +status;
    if (!base || !Number.isFinite(status)) return;
    authSaw(norm(base), status, typeof sent === 'string' ? sent : '', j || null);
  }
  const mixed = () => (location.protocol === 'https:' && /^http:/.test(C.relay) && !/^http:\/\/(localhost|127\.)/.test(C.relay)
    ? ' This page is on https, so the relay must be too (wss://).' : '');
  async function api(path, body, ms) {
    const base = C.relay;
    if (authWait(base)) return { ok: false, status: 401, j: null, held: true };   // (it wants a password not given yet)
    // (an address nobody answers at can take half a minute to fail: given up after 8 s)
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), ms || 8000), t = tokenFor(base), auth = t ? { Authorization: 'Bearer ' + t } : {};
    const r = await fetch(base + '/api/' + path, body === undefined ? { cache: 'no-store', headers: auth, signal: ab.signal } :
      { method: 'POST', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, auth), body: JSON.stringify(body), signal: ab.signal }).finally(() => clearTimeout(to));
    let j = null;
    try { j = await r.json(); } catch (e) { /* not JSON */ }
    authSaw(base, r.status, t, j);
    return { ok: r.ok, status: r.status, j };
  }
  const host = () => C.relay.replace(/^https?:\/\//, '');
  const unreachable = () => 'The relay at ' + host() + ' cannot be reached.' + mixed();
  // the open rooms, those with people first (an empty room stays listed for 6 hours)
  function listRooms() {
    if (!C.relay) return Promise.resolve(null);
    C.roomsAt = performance.now();
    return api('rooms').then(r => {
      C.rooms = r.ok && Array.isArray(r.j) ? r.j.filter(o => o && typeof o === 'object').map(o => Object.assign({}, o, { title: roomNameClean(o.title || '') })).sort((a, b) => (b.members > 0) - (a.members > 0)) : [];
      C.roomsErr = r.ok ? '' : r.status === 401 ? AUTH_TEXT : 'The relay at ' + host() + ' answered ' + r.status + '.';
      changed(); return C.rooms;
    }, () => { C.rooms = []; C.roomsErr = unreachable(); changed(); return null; });
  }
  const peopleIn = r => (r.members ? `${r.members} ${r.members === 1 ? 'person' : 'people'}${r.names && r.names.length ? ': ' + r.names.join(', ') : ''}` : 'empty');
  // a room on this network: who started it (the relay: the first one in it; peer to peer: its host), people, stations
  const nearLine = r => [r.name ? (C.relay ? 'with ' : 'hosted by ') + r.name : '', r.members ? `${r.members} ${r.members === 1 ? 'person' : 'people'}` : 'empty',
    r.stations ? `${r.stations} station${r.stations === 1 ? '' : 's'}` : '', r.ver === 'older' ? 'older: it updates as you join' : r.ver === 'newer' ? 'newer: this device needs the update' : ''].filter(Boolean).join(' · ');
  // no room on this network to show: why
  function nearNone() {
    if (C.relay && authAsk()) return AUTH_TEXT;
    if (C.nearErr) return C.nearErr;
    if (!C.relay && !peerOn()) return 'No relay is known and peer to peer is off, so no rooms are found on this network.';
    if (C.netState === 'none') return C.relay ? 'The relay did not say which network this is, so no rooms are listed here and none is joined again by itself.' :
      'This device\'s network could not be found (the STUN server did not answer), so no rooms are listed here and none is joined again by itself.';
    if (C.near === null || C.nearBusy || C.netState === 'finding') return 'Looking for rooms on this network...';
    return C.relay ? 'No rooms on this network yet.' : 'No rooms on this network yet: a room shows here while its host\'s page is open.';
  }
  // a new room: on the relay; peer to peer when no relay is known or it cannot be reached (or this device only, when
  // peer to peer cannot be had either)
  async function create() {
    // a page the relay serves may not know it yet (a quick click, or a test): asked first (5 s at most), else the
    // room starts without it
    if (C.creating) return;
    C.creating = true; C.newTries = 0;
    if (!C.relay && C.served === null) await Promise.race([detect(), new Promise(r => setTimeout(r, 5000))]);
    if (!C.relay) { C.creating = false; join(freeCode(), 'new'); return; }
    C.note = 'Asking the relay for a room...'; changed();
    let r = null;
    try { r = await api('rooms', { app: 'networks', version: FORMAT }, 5000); } catch (e) { log('create failed', { e: e.message }); C.creating = false; join(freeCode(), 'new'); return; }
    C.creating = false; C.note = '';
    if (r.status === 401) { C.wantCreate = true; log('create: the relay wants its password'); changed(); return; }   // (started once it is given)
    if (!r.ok || !r.j || !r.j.code) { C.note = 'Could not start a room: the relay answered ' + r.status + '.'; changed(); return; }
    log('created', { code: r.j.code });
    C.made = r.j.code;   // (this page made it: it gives the room its id, rid)
    join(r.j.code);
  }
  // how: none (a room by its code or a link: on the relay when one is known, else peer to peer, else this device only),
  // 'new' (a room started without a relay: peer to peer under a code nobody holds, else this device only), true (a room
  // kept on this device: opened here when a relay is known, and taken to it once it answers; else peer to peer) or 'auto'
  // (joined again by itself, as by its code: rejoin)
  // rid: a room joined by itself (how 'auto') is known by its own id, set before the socket opens (welcome checks it)
  function join(code, how, rid) {
    code = String(code || '').trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) return false;
    if (C.code) leave(true);
    if (benchOk(code)) BN.code = code;   // (R1: the bench room allowed: kept in memory only, relay only, never revived)
    // (how 'place': joined by itself as this headset stands in the room's place, placesStep; checked by the room's own id
    // as a rejoin is, when the place knows it)
    const self = how === 'auto' || (how === 'place' && typeof rid === 'string' && !!rid);
    C.auto = self ? code : ''; C.autoRid = self && typeof rid === 'string' ? rid : ''; C.stranger = ''; C.byPlace = how === 'place' ? code : '';
    C.joinHow = how === 'auto' ? 'auto' : how === 'place' ? 'place' : 'hand'; C.endWhy = ''; C.joinN = (C.joinN || 0) + 1; C.joinCode = code;   // (the run log's room events: notes.js)
    if (how === 'new') C.made = code;
    const h = heres()[code], via = how === 'new' ? (peerOn() ? 'peer' : 'local') : C.relay ? (how === true ? 'local' : 'relay') : peerOn() ? 'peer' : 'local';
    Object.assign(C, { code, via, local: via === 'local', peerNew: how === 'new' && via === 'peer', peerFail: false, takeover: false, next: '', seqMax: 0, lastRole: '', spareN: 0, roomVer: '', olderAt: 0,
      probeAt: 0, want: true, welcomed: false, took: false, note: '', tries: 0, status: 'connecting', keys: new Map(), synced: new Map(), pending: new Map(),
      members: [], st: [], stById: new Map(), mine: '', live: '', picked: false, follow: '', zone: '', cand: '', stood: new Set(), xb: null, rm: null,
      hereSet: typeof h === 'boolean' ? h : null });
    C.pres.clear(); C.presOff.clear();
    log('join', { code, relay: C.relay, via });
    menuLock('joined');   // (a staff unlock never carries into a room: its limited menu again, developer mode or not)
    subsForget('joined');   // (subtitles: the room's default again)
    HOST.setUrl(HOST.picking);
    connect();
    R.joined();
    changed();
    return true;
  }
  // purpose: left on purpose (Leave: the dialog, the menu, the notice, HOST.collab.leave): not joined again by itself until
  // it is joined again by hand (rejoin)
  function leave(switching, purpose, why) {
    if (!C.code) return;
    log('leave', { code: C.code, purpose: !!purpose, why: why || undefined });
    C.endWhy = purpose ? 'left' : why || (switching ? 'another room' : '');
    menuLock('left'); subsForget('left');
    C.want = false; clearTimeout(C.timer); clearTimeout(C.openTimer);
    const ws = C.ws, sp = C.spare;
    C.ws = null; C.spare = null;
    for (const s of [ws, sp]) if (s) try { s.close(1000); } catch (e) { /* closed */ }   // (a host lets go of the room's id at once)
    slotDrop();
    if (purpose) keptMark(C.code, { left: true });
    C.auto = ''; C.byPlace = ''; toastOff();
    if (C.stranger === C.code) LOC.mirror = false;   // (another room under this code: nothing of it kept)
    locFlush();
    Object.assign(C, { code: '', status: 'off', local: false, via: '', peerNew: false, peerFail: false, takeover: false, next: '', welcomed: false, took: false, keys: new Map(), synced: new Map(), pending: new Map(), members: [], st: [], stById: new Map(),
      mine: '', live: '', follow: '', zone: '', cand: '', stood: new Set(), refill: null, xb: null, rm: null, hereSet: null, who: '', whoSt: '', whoGone: 0, whoLeft: '', liveSig: '', allpAt: 0, arcOff: '' });   // (arcOff: the arc left by hand, for this visit only)
    C.cardsOpen = false;   // (the page's Stories screen an All stories circle opened stays: in no room it is the landing page)
    C.pres.clear();
    if (HOST.collab) { liveLeave(); talkLeave(); }   // (the room's live sound: unsubscribed with the socket, its decoder and node gone, any claim let go; Talk's microphone closed, its records gone)
    R.left();
    HOST.audio.zone(null);
    if (HOST.xr && HOST.xr.voiceDrop) HOST.xr.voiceDrop('leave');   // (this headset's own narration in the room goes with it)
    if (!switching) { HOST.setUrl(HOST.picking); changed(); }
  }
  // the headset bench (bench.js, v239; the owner: "make it exit a room when bench mode starts"): while bench mode is on (or
  // about to be: index.html's HOST.benchSoon until bench.js has booted) this page joins no room by itself: no rejoin, no join
  // by place, not the room an address names (kept for bench.js to say: benchSkip). Bench mode leaves a room it finds with
  // benchOut: as Leave, but not on purpose, so the room kept here is not marked left (once bench mode is off, rejoin and the
  // places treat it as before). A room joined by hand meanwhile is left by bench mode too (bench.js says so)
  // (R1, tools/bench/SPEC.md 32: the bars lift for the bench room alone, code, which bench.js allows (HOST.bench.allows: the
  // code the test relay gave its job), or which index.html's HOST.benchRoomSoon names while bench mode is on its way after
  // that job's room keep and reload)
  const benchOk = code => { try { return !!code && ((!!HOST.benchSoon && HOST.benchRoomSoon === code) || !!(HOST.bench && HOST.bench.allows && HOST.bench.allows(code))); } catch (e) { return false; } };
  const benchBars = code => !benchOk(code) && !!(HOST.benchSoon || (HOST.bench && HOST.bench.bars && HOST.bench.bars()));
  // a bench room: the one joined as such, one allowed, or one whose copy here says bench (written by room keep alone)
  const benchIs = code => !!code && (code === BN.code || BN.swept.has(code) || benchOk(code) || roomsRaw().some(r => r.code === code && r.bench));
  const benchMark = () => { try { const m = JSON.parse(get('benchRoom') || 'null'); return m && typeof m === 'object' && /^[A-Z]{3}$/.test(m.code) ? m : null; } catch (e) { return null; } };
  // a bench room left and forgotten: its copy, its collabHere entry, its places (with their anchors, as Forget does), its
  // AJ entry and the marker; the in-memory copy (LOC) reset, so no later write brings it back. What went, as a list
  function benchForget(code, why) {
    code = String(code || '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) return [];
    const out = [];
    if (BN.keep === code) BN.keep = '';
    BN.code = code;   // (while it is left: no copy written)
    if (C.code === code) { leave(false, true, why || 'bench'); out.push('joined'); }
    if (LOC.code === code) { clearTimeout(LOC.timer); Object.assign(LOC, { code: '', seq: 0, keys: new Map(), timer: 0, mirror: false, held: false, net: '', relay: '', left: false, gone: false }); }
    LOC.list = null;
    if (get(LR + code) !== null) { put(LR + code, null); out.push('copy'); }
    const H = heres();
    if (Object.prototype.hasOwnProperty.call(H, code)) { delete H[code]; put('collabHere', Object.keys(H).length ? J(H) : null); out.push('here'); }
    const ps = PLC.list.filter(p => p.code === code);
    for (const p of ps) placeForget(code + (p.pair ? '|' + p.pair : ''));
    if (ps.length) out.push('places');
    if (AJ.failed.delete(code)) out.push('auto');
    const m = benchMark();
    if (m && m.code === code) { put('benchRoom', null); out.push('marker'); }
    if (C.benchSkip === code) C.benchSkip = '';
    log('bench forget', { code, why: String(why || '').slice(0, 60), removed: out });
    BN.code = '';
    LOC.list = null;
    return out;
  }
  // what of a code is still here (room clean looks again): the same names as benchForget's
  function benchHeld(code) {
    const out = [];
    if (C.code === code) out.push('joined');
    if (get(LR + code) !== null) out.push('copy');
    if (Object.prototype.hasOwnProperty.call(heres(), code)) out.push('here');
    if (PLC.list.some(p => p.code === code) || (() => { try { const S = JSON.parse(get('roomFrames') || 'null'); return !!(S && Array.isArray(S.places) && S.places.some(p => p && p.code === code)); } catch (e) { return false; } })()) out.push('places');
    if (AJ.failed.has(code)) out.push('auto');
    if (R.saved && R.saved.code === code) out.push('saved');   // (v295: a bench calibration, in memory until the room is left)
    const m = benchMark();
    if (m && m.code === code) out.push('marker');
    return out;
  }
  // a bench room the relay says is gone (a 4004 'bench', a 410), or one that would be brought back (revive, a relay back, the
  // room reload's revive) or taken peer to peer or onto this device (fallback): never; left on purpose and forgotten, quietly
  function benchGone(why) {
    const c = C.code;
    benchForget(c, why);
    C.note = '';
    changed();
  }
  // (the codes this device holds in any form: the relay never gives a bench room one of them, POST /api/bench/rooms avoid)
  const benchHeldCodes = () => [...new Set([...roomsRaw().map(r => r.code), ...Object.keys(heres()), ...PLC.list.map(p => p.code), ...AJ.failed.keys()].filter(c => /^[A-Z]{3}$/.test(c)))].slice(0, 64);
  // the sweep at the very top of the boot (SPEC 32.3): every bench copy and the marker go, unless bench mode is on its way
  // (index.html's HOST.benchSoon: bench.js is not needed, nor developer mode) and the marker is live for that copy's code
  function benchSweep() {
    const m = benchMark(), live = !!(m && +m.until > Date.now() && HOST.benchSoon && HOST.benchRoomSoon === m.code);
    const gone = roomsRaw().filter(r => r.bench && !(live && r.code === m.code)).map(r => r.code);
    if (m && !live && !gone.includes(m.code)) gone.push(m.code);
    for (const c of gone) { benchForget(c, 'boot sweep'); BN.swept.add(c); }
    if (m && !live) put('benchRoom', null);
    if (live) BN.code = m.code;
    return gone;
  }
  // A room joined by itself (a rejoin, or the place this headset stands in) that never took this device in: not on the relay
  // with nothing here to bring it back (4004), another room under its code, refused (another version, the code, the
  // protocol). It is left, and on this page not joined by itself again (rejoinable, placeBarred): offered instead, joined by
  // hand. Until it is welcomed such a join is no room (HOST.room.inRoom): the story plays on. v279: the worn Quest of 4
  // December 2026, bench mode off for the first time in weeks, kept the place of a room the relay had forgotten and whose
  // copy it no longer kept; every 10 s its survey joined it, the relay answered 4004, and the story was hidden, paused and
  // then sent back to its Stories cards. The owner: "it also said it lined up from some spots when it happened twice"
  const AJ = { failed: new Map() };   // code: why (this page only; a welcome takes it off)
  function autoFailed(code, why) {
    if (!code || AJ.failed.has(code)) return;
    AJ.failed.set(code, String(why || '').slice(0, 60));
    log('auto join failed', { code, why });
  }
  // an automatic join refused before its welcome: left, not again by itself on this page (true: done here)
  function autoGiveUp(why) {
    if (!C.code || C.welcomed || !byItself()) return false;
    const c = C.code;
    leave(false, false, why);
    autoFailed(c, why);
    C.note = cap(roomSay(c, keptName(c))) + ' was not joined by itself: ' + why + '.';
    changed();
    return true;
  }
  function benchOut(why) {
    if (!C.code) return '';
    const code = C.code;
    log('bench leave', { code, why: String(why || '').slice(0, 60) });
    if (benchIs(code)) { benchForget(code, why); return code; }   // (R1: a bench room bench mode leaves is forgotten)
    leave(false);
    return code;
  }
  function send(m) {
    if (!C.ws || C.ws.readyState !== 1) return false;
    try { C.ws.send(JSON.stringify(m)); return true; } catch (e) { return false; }
  }
  function connect() {
    if (!C.want || !C.code || (C.via === 'relay' && !C.relay) || (C.ws && C.ws.readyState < 2) || C.spare) return;
    clearTimeout(C.timer); clearTimeout(C.openTimer);
    let ws;
    if (C.via === 'local') ws = new LocalSocket(new Hub(C.code, locLoad(C.code)), C.id, true);
    else if (C.via === 'peer') {
      // (a page that has the room takes it over with its copy, should it get the id)
      if (peerBase() && authWait(peerBase())) { C.status = 'auth'; changed(); return; }   // (its introduction server wants a password)
      C.peerTok = peerBase() ? tokenFor(peerBase()) : '';
      ws = new PeerSocket(C.code, { id: C.id, create: C.peerNew, wait: C.peerWait, retake: C.peerRetake, take: C.welcomed ? takeCopy : null });
      C.peerWait = C.peerRetake = 0;
    } else {
      // a relay that wants a password: the room waits for it (never peer to peer or on this device: it is the relay's)
      if (authWait(C.relay)) { C.status = 'auth'; changed(); return; }
      const t = C.wsTok = tokenFor(C.relay);
      // (R1: the bench room's socket says bench=1; the relay lets such a socket into a bench room alone, and no other in)
      try { ws = new WebSocket(C.relay.replace(/^http/, 'ws') + '/api/ws?room=' + C.code + '&id=' + C.id + '&proto=' + PROTO + (BN.code && C.code === BN.code ? '&bench=1' : '') + (t ? '&token=' + encodeURIComponent(t) : '')); } catch (e) {
        log('socket failed', { e: e.message });
        if (!C.welcomed) { fallback('socket failed'); return; }
        C.note = 'Could not reach the relay.' + mixed(); later(); return;
      }
      // a relay that does not answer as the room is joined: the room goes on, peer to peer or on this device (closed)
      if (!C.welcomed) C.openTimer = setTimeout(() => { if (C.ws !== ws || C.welcomed || ws.readyState !== 0) return; log('no answer', {}); drop('no answer'); }, 6000);
    }
    if (C.via === 'relay') ws.binaryType = 'arraybuffer';   // (the room's live sound comes as binary frames: liveIn, v162)
    C.ws = ws; C.status = 'connecting'; C.heard = clock();
    log('connect', { code: C.code, via: C.via });
    wire(ws);
    changed();
  }
  // a socket's events (the relay's WebSocket, a room on this device, a peer-to-peer link)
  function wire(ws) {
    // pings: a few at once, then every 2 s for 20 s (a page that is busy loading a story delays them all), then every 15 s
    ws.onopen = () => {
      if (C.ws !== ws) return;
      log('open', { role: ws.role || '' }); hello(); ping(); C.openAt = performance.now();
      for (const ms of [300, 900]) setTimeout(() => { if (C.ws === ws) ping(); }, ms);
    };
    ws.onmessage = ev => {
      if (C.ws !== ws) return;
      C.heard = clock();
      if (typeof ev.data !== 'string') { const b = ev.data; if (b instanceof ArrayBuffer && b.byteLength && new Uint8Array(b, 0, 1)[0] === 2) talkIn(b); else liveIn(b); return; }   // (a frame of live sound (tag 1) or Talk (tag 2), never JSON)
      const q = TP.on ? performance.now() : 0;   // (v296: the tick's profile on, each message's parse and handling timed: prf's rx)
      let m = null;
      try { m = JSON.parse(ev.data); } catch (e) { /* not JSON */ }
      if (m && m.t) recv(m);
      if (q) { TP.rxN++; TP.rxMs += performance.now() - q; TP.rxB += ev.data.length; }
    };
    ws.onclose = ev => { if (C.ws !== ws) return; C.ws = null; C.lastRole = ws.role || ''; closed(ev.code, ev.reason); };
  }
  // give up on the socket now (it would not say so itself): one that did not answer in time, or fell silent
  function drop(why) {
    const ws = C.ws;
    C.ws = null; C.lastRole = (ws && ws.role) || '';
    if (ws) try { ws.close(); } catch (e) { /* gone */ }
    closed(1006, why);
  }
  // reconnect with backoff: 1, 2, 4, 8, 15 s (and at once when the page or the headset comes back)
  function later() {
    if (!C.want) return;
    clearTimeout(C.timer);
    const ms = Math.min(15000, 1000 * Math.pow(2, Math.min(4, C.tries++)));
    rline('reconnect', () => ({ in: ms, tries: C.tries }));
    C.timer = setTimeout(connect, ms);
  }
  function closed(code, reason) {
    log('close', { code, reason, via: C.via });
    rline('close', () => ({ close: code, reason: String(reason || '').slice(0, 40) }));
    if (!C.want) { C.status = 'off'; changed(); return; }
    C.status = 'connecting';
    // the relay (or its introduction server) wants its password: asked for, and the room waits (no peer to peer, no room on
    // this device: it is the relay's), until it is given (authResume)
    if (code === 4401) {
      clearTimeout(C.openTimer);
      const peer = C.via === 'peer';
      authSaw(peer ? peerBase() : C.relay, 401, peer ? C.peerTok : C.wsTok);
      C.status = 'auth';
      if (!HOST.session && !C.welcomed) dialog(true);
      changed(); return;
    }
    // no such room: after a relay restart (this page was in it) bring it back; on a first join (a mistyped code,
    // an old link) say so and stop, rather than making an empty room of that name
    if (code === 4004) {
      // (R1: a bench room, or the relay's word that this code was one, is never brought back: left on purpose and forgotten)
      // (a code this page never knew as one, an old address of it say: left, quietly, and not joined by itself again here)
      if (benchIs(C.code)) { benchGone(reason === 'bench' ? 'bench room gone' : 'no bench room'); return; }
      if (reason === 'bench') { const c = C.code; leave(false, false, 'a bench room'); autoFailed(c, 'a bench room'); changed(); return; }
      // (a room this device keeps a copy of: the relay forgot it, overnight or in a restart, and it comes back from here)
      const copy = C.welcomed || localRooms().some(r => r.code === C.code);
      rline('no room', () => ({ copy, cam: !!CAM.on }));
      if (copy) { revive(); return; }
      const c = C.code, self = byItself();
      leave(false, false, 'no room');
      // (one joined by itself, by its place: the relay forgot it and nothing here brings it back; not again by itself, v279)
      if (self) autoFailed(c, 'not on the relay, no copy here');
      C.note = self ? cap(roomSay(c, keptName(c))) + ', whose place this headset keeps, is not on this relay any more, so it was not joined. Start a room, or join one from the list.' :
        'There is no room ' + c + ' on this relay (any more). Start a room, or join one from the list.';
      listRooms();
      if (!HOST.session) dialog(true);
      changed(); return;
    }
    if (code === 4006) { versionRefused(); return; }
    if (code === 4005 || code === 4000) {
      if (autoGiveUp(code === 4000 ? 'code refused' : 'another protocol')) return;
      C.want = false; C.status = 'refused';
      C.note = code === 4000 ? 'The relay refused this room code.' : 'This relay speaks another version of the protocol: the devices need the same release.';
      changed(); return;
    }
    // a relay's limits (4429, as asdf10k-collab-backend's; 4029 from a relay of v109: --public): too many wrong passwords,
    // unknown codes or new rooms from this network in a minute, too many sockets from it: the relay again a little later,
    // never peer to peer (the room would split in two)
    if ((code === 4029 || code === 4429) && (C.via === 'relay' || C.via === 'peer')) {
      C.note = reason === 'busy' ? 'Too many devices on this network are connected to the relay: trying again in a moment.' :
        'The relay is holding this network back for a minute (too many wrong passwords or room codes tried): trying again in a moment.';
      log('relay limit', { reason });
      changed(); later(); return;
    }
    if (C.via === 'relay') {
      // never reached the relay in this room: peer to peer, else on this device (the relay is asked again, probe)
      if (!C.welcomed) { fallback(reason || 'no relay'); return; }
    } else if (C.via === 'peer') {
      if (!C.welcomed) {
        // a new room under a code someone holds: another code. No introduction server (or no PeerJS): this device only
        // (asked again, probe)
        if (code === 4009 && C.peerNew && C.newTries++ < 5) { log('code taken', { code: C.code }); join(freeCode(), 'new'); return; }
        // the server answered, but no link to the room's host opened (it is busy, or the networks block direct links), or
        // its holder has just gone (the next try takes the id): again, later and later
        if (reason === 'no link to the host' || reason === 'no host') {
          if (reason !== 'no host') C.note = 'No link to the room\'s host yet: trying again. Devices on networks that block direct links cannot meet peer to peer.';
          later(); changed(); return;
        }
        goLocal(reason || 'no introduction server', true); return;
      }
      if (peerLost(code)) return;
    }
    later(); changed();
  }
  // Refused for another version (4006, v136). Until then a device stopped trying for good, and a room made again by the old
  // app after a deploy locked every updated device out. Now an older room is waited for (its old devices have not reloaded
  // yet: the relay moves it on to this version as the last of them goes, takeOver), trying again every 3 s; a newer room
  // means this device missed the update, so it reloads (outside a headset at once, in one the Update panel asks: HOST.live);
  // a version that is not networks-<n>: as before, refused
  const olderNote = () => `Room ${C.code} still runs version ${C.roomVer} on a device that has not updated: joining as soon as it has.`;
  function versionRefused() {
    const rv = C.roomVer, a = fmtN(rv), b = fmtN(FORMAT), code = C.code;
    // (v330) refused right after a welcome, before the relay answered the hello (no members list with this device's version
    // since: helloOk): the relay sends the welcome before it checks the hello's version, so welcome() has already taken
    // C.refill and armed mirror() to write the refused room's keys over this device's copy within 2 s. That write is called off (the copy is written, if at
    // all, as it was) and the refill kept for the next try, so a device of another version keeps its own copy of the room
    const kept = !C.helloOk && LOC.code === code && LOC.mirror;
    if (!C.helloOk) { if (LOC.code === code) LOC.mirror = LOC.held = false; if (C.welRefill && !C.refill) C.refill = C.welRefill; }
    C.welRefill = null;
    rline('version', () => ({ was: a && b ? (a < b ? 'older' : a > b ? 'newer' : 'same') : 'other', room: rv || '', mine: FORMAT, kept, refill: C.refill ? C.refill.size : 0 }));
    if (a && b && a < b) {
      const t = performance.now();
      if (!C.olderAt) { C.olderAt = t; log('room older', { room: rv, mine: FORMAT }); }
      capsGet();
      // (an older relay cannot move a room on, and each try keeps its old room from expiring: given up after 2 minutes)
      if (C.caps && C.capsFor === C.relay && !C.caps.versions && t - C.olderAt > 120000) {
        C.want = false; C.status = 'refused'; C.olderAt = 0;
        C.note = `Room ${code} runs version ${rv} on this relay, which cannot move it on: reload every device on the older version, or start a new room.`;
        changed(); return;
      }
      C.status = 'older'; C.note = olderNote();
      clearTimeout(C.timer); C.timer = setTimeout(connect, 3000);
      changed(); return;
    }
    C.olderAt = 0;
    if (a && b && a > b) {
      log('room newer', { room: rv, mine: FORMAT });
      C.want = false; C.status = 'newer';
      // (a reload order counting down here: this device reloads in its turn as it was going to, neither at once nor asked
      // in a headset mid-countdown, so the stagger that spares the router holds; a reload that has not come 40 s after its
      // turn, which the studio's wait for an upload stays within, falls back to what follows)
      const P = RL.pend, left = P ? P.until + 40000 - performance.now() : 0;
      if (left > 0) {
        log('room newer: reloading in turn', { order: P.n, in: Math.max(0, Math.round(P.until - performance.now())) });
        C.note = `Room ${code} has moved to a newer version of the app (${rv}): this device reloads in its turn.`;
        clearTimeout(C.newerTimer);
        C.newerTimer = setTimeout(() => { if (C.status === 'newer' && C.code === code && RL.pend === P) { log('room newer: no reload in turn'); RL.pend = null; versionRefused(); } }, left);
        changed(); return;
      }
      const goes = !!(HOST.live && HOST.live.roomNewer && HOST.live.roomNewer(code));
      C.note = `Room ${code} has moved to a newer version of the app (${rv}): ` + (goes ? 'this device reloads to go back in.' : 'reload this device to go back in.');
      changed(); return;
    }
    if (autoGiveUp('another version')) return;
    C.want = false; C.status = 'refused';
    C.note = 'This room runs another version of the app' + (rv ? ' (' + rv + ')' : '') + ': the devices need the same release.';
    changed();
  }
  // an older room took this device in after all (its last old device has gone: the relay moved it on)
  function movedOn() {
    log('room moved on', { from: C.roomVer, to: FORMAT, waited: Math.round(performance.now() - C.olderAt) });
    C.status = 'open'; C.note = ''; C.roomVer = FORMAT; C.olderAt = 0;
  }
  // what the relay can do (its /api/ping, asked once per relay; a relay that said it cannot move rooms on asked again after
  // a minute, since a deploy may bring one that can): versions (it moves a room on to a newer version), reload (the reload
  // order's endpoint, POST /api/rooms/<code>/reload); null: not known (no relay, or it did not answer)
  function capsGet() {
    if (!C.relay) return Promise.resolve(null);
    if (C.capsFor === C.relay && C.caps && (C.caps.versions || performance.now() - C.capsAt < 60000)) return Promise.resolve(C.caps);
    if (C.capsBusy) return C.capsBusy;
    const base = C.relay;
    return (C.capsBusy = api('ping', undefined, 5000).then(r => {
      C.capsBusy = null;
      if (r.ok && r.j && r.j.proto) { C.caps = { versions: !!r.j.versions, reload: !!r.j.reload }; C.capsFor = base; C.capsAt = performance.now(); }
      return C.capsFor === C.relay ? C.caps : null;
    }, () => { C.capsBusy = null; return null; }));
  }
  // the relay restarted and forgot the room: bring it back under its code, with what this page knew
  async function revive() {
    if (benchIs(C.code)) { benchGone('no revive of a bench room'); return; }   // (R1: a relay restarted without --keep would make it an ordinary room)
    // (v330) a camera never brings a lost room back: it writes nothing to the room (camera mode), so a room it made again
    // would be empty and the first device back with a copy would find it there (409) and fill only what it lacks. It asks
    // again later, as after a lost connection, until a device that can write has brought the room back
    // (with no end, as designed: a camera left filming waits for its room as long as it is on; at most one lookup every
    // 15 s, 4 a minute against a --public relay's 30 unknown codes a minute per address)
    if (CAM.on) {
      C.note = 'Room ' + C.code + ' is not on the relay just now: this camera waits for a device in the room to bring it back.';
      rline('revive', () => ({ status: 0, cam: true }));
      later(); changed(); return;
    }
    try {
      const r = await api('rooms', { app: 'networks', version: FORMAT, code: C.code });
      if (!r.ok && r.status !== 409) throw new Error('answer ' + r.status);   // 409: someone else brought it back first
      // (v136: the relay says which version came back first; joining settles it, versionRefused)
      if (r.status === 409 && r.j && typeof r.j.version === 'string' && r.j.version) { C.roomVer = r.j.version; if (r.j.version !== FORMAT) log('revive: there already', { version: r.j.version }); }
      // what this page knew goes back in where the room lacks it (a page that was never in it: this device's copy). A page
      // whose last welcome the relay refused for its version (helloOk false: versionRefused) holds the refused room's keys,
      // never its own: its kept refill, else its copy
      C.refill = new Map(C.helloOk === false ? (C.refill && C.refill.size ? C.refill : locLoad(C.code).keys) : C.keys.size ? C.keys : locLoad(C.code).keys);
      log('revived', { code: C.code, keys: C.refill.size, first: r.ok });
      rline('revive', () => ({ status: r.status, keys: C.refill.size, st: [...C.refill.keys()].filter(k => ST_RE.test(k)).length }));
    } catch (e) { log('revive failed', { e: e.message }); rline('revive', () => ({ status: -1, err: String(e.message).slice(0, 60) })); later(); return; }
    if (!C.want) return;
    C.tries = 0; connect();
  }
  // the page, the headset or the network comes back: a socket that still looks open may be dead (a sleep), so
  // it must answer a ping within 3 s or a new one is opened
  function wake(why) {
    if (!C.code || !C.want) return;
    C.tries = 0;
    const ws = C.ws;
    if (!ws || ws.readyState > 1) { connect(); return; }
    if (ws.readyState !== 1) return;
    const h = C.heard;
    ping();
    setTimeout(() => {
      if (C.ws !== ws || C.heard !== h) return;
      log('no answer after waking', { why });
      drop('no answer');
    }, 3000);
  }
  // (dev: a headset, a phone or a screen; a headset hosting a peer-to-peer room hands it to a screen; reload: 1, this app
  // obeys the room's reload orders in its turn, so a relay that moves the room on refuses it only after its turn, v136)
  function hello() {
    send(Object.assign({ t: 'hello', name: CAM.on ? (CAM.pc ? 'Preview camera' : 'Camera') : OUT.on ? 'Output page' : C.name, color: C.color, kind: kind(), here: here(), version: FORMAT, proto: PROTO, dev: DEV, reload: 1 },
      OUT.on ? { out: 1 } : {}));   // (a camera, the output page: named so in the lists; out: the relay takes its OSC)
  }
  function ping() { if (send({ t: 'ping', c: clock() })) C.pingAt = performance.now(); }
  // the relay's clock: of the last few round trips, the shortest gives the offset (half of it each way). A
  // long one was held up somewhere (a busy page, a slow network), most likely on one side only.
  function pong(m) {
    if (typeof m.c !== 'number' || typeof m.now !== 'number') return;
    const t = clock(), rtt = t - m.c;
    if (rtt < 0 || rtt > 10000) return;
    C.samples.push([rtt, m.now + rtt / 2 - t]);
    if (C.samples.length > 8) C.samples.shift();
    const best = C.samples.reduce((a, b) => (b[0] < a[0] ? b : a));
    C.offset = best[1]; C.rtt = best[0];
  }
  function recv(m) {
    if (m.t === 'welcome') welcome(m);
    else if (m.t === 'set') onSet(m);
    else if (m.t === 'fx') onFx(m);
    else if (m.t === 'members') {
      const was = C.members; C.members = m.members || []; comeGo(was, C.members); presGone(was);
      // (the relay took the hello: this device listed with its version, versionRefused. Not any members list: the relay
      // sends one to everyone, this device too, right after the welcome and before the hello, its version still empty)
      if (C.members.some(x => x.id === C.id && x.version === FORMAT)) { C.helloOk = true; C.welRefill = null; nameFree(); }
      if (C.status === 'older' && C.members.some(x => x.id === C.id && x.version === FORMAT)) movedOn();   // (the relay moved the room on with this device)
      changed();
    }
    else if (m.t === 'pong') pong(m);
    else if (m.t === 'error') onError(m);
    else if (m.t === 'host') { C.next = typeof m.to === 'string' ? m.to : ''; log('handing over', { to: C.next }); }   // (peer to peer: who takes the room next)
  }
  // (v329, the note "pretend hands in the air", 8 December 2026) someone who left the room (a reload is a leave and a join
  // under a new id): their presence goes at once, and with it their head, rays, dots, hands and name next frame, not 3 s
  // later when their presences stop (pump); after comeGo, which plays the leave where they were last seen. Without was
  // (a new socket's welcome): everyone the room no longer lists. presOff: when each went, so that a last presence of
  // theirs still on its way (peer to peer, where the host's members and the presences travel apart) draws nobody again
  // (onFx, PRES_OFF ms, while the members list does not have them)
  const PRES_OFF = 10000;
  function presGone(was) {
    const n = new Set(C.members.map(m => m.id)), gone = [], t = performance.now();
    for (const [id, at] of C.presOff) if (t - at > PRES_OFF || n.has(id)) C.presOff.delete(id);
    for (const id of was ? was.map(m => m.id) : [...C.pres.keys()]) if (id !== C.id && !n.has(id)) { C.presOff.set(id, t); if (C.pres.delete(id)) gone.push(id); }
    if (gone.length) log('presence gone', { count: gone.length, why: was ? 'left' : 'welcome' });
  }
  // someone joined or left the room (not this page; at most three sounds at once): soft notes from where they stand in a
  // headset (a newcomer's place once its presence has come, a second later; one who left where they were last seen)
  // (v329: none while the room's Join and leave sounds are off, hush; checked again as each note is due)
  function comeGo(was, is) {
    if (!C.welcomed || !HOST.sfx) return;
    if (hushOn()) { log('join and leave sounds: off', { came: is.length - was.length }); return; }
    const ids = a => new Set(a.map(m => m.id)), w = ids(was), n = ids(is);
    const at = id => { const P = C.pres.get(id); return P && P.head ? roomAt(P.head[0], P.head[1], P.head[2]) : null; };
    is.filter(m => m.id !== C.id && !w.has(m.id)).slice(0, 3).forEach((m, k) => setTimeout(() => { if (C.members.some(x => x.id === m.id) && !hushOn()) sfx('join', at(m.id)); }, 1000 + k * 450));
    was.filter(m => m.id !== C.id && !n.has(m.id)).slice(0, 3).forEach((m, k) => { const p = at(m.id); setTimeout(() => { if (!hushOn()) sfx('leave', p); }, k * 450); });
  }
  // dependencies first: stations, then their clocks, their explore states, their panels, then the rest
  const rank = k => (ST_RE.test(k) ? 0 : /\.play$/.test(k) ? 1 : /\.x$/.test(k) ? 2 : /\.panel$/.test(k) ? 3 : 4);
  // the whole room, first on every socket (a reconnect refetches everything): the room's values win
  function welcome(m) {
    iconIdleKick();
    if (C.via === 'relay' && C.wsTok) authSaw(C.relay, 200, C.wsTok);
    else if (C.via === 'peer' && C.peerTok) authSaw(peerBase(), 200, C.peerTok);
    C.status = 'open'; C.tries = 0; C.note = ''; C.welcomed = true; C.takeover = false; C.next = ''; C.spareN = 0; C.peerNew = false; C.lastRole = '';
    C.seqMax = Math.max(C.seqMax, +m.seq || 0);
    if (FRESH.page) { FRESH.page = false; C.note = FRESH_TEXT; }
    // (v136: the room's version as the relay has it; an older room waited for stays 'older' until the relay takes this
    // device in after all, its members then saying so, or refuses it again: no flicker every 3 s)
    C.roomVer = typeof m.version === 'string' ? m.version : '';
    const older = fmtN(C.roomVer) > 0 && fmtN(C.roomVer) < fmtN(FORMAT);
    if (older && C.olderAt) { C.status = 'older'; C.note = olderNote(); }
    C.keys = new Map(Object.entries(m.keys || {}));
    AREAS.rev++;
    if (older) C.keys = migrate(C.keys, C.roomVer);   // (an older room's keys, as this version reads them)
    // a room joined by itself that turns out to be another room under the same code (its rid), or one joined by itself
    // with no id to tell it by (never: rejoinable asks for one): left at once, and nothing of it is kept here (this
    // device's copy of its own room stays). No rid there yet is the room come back from a copy (revive): joined
    const rk0 = C.keys.get('rid');
    if (C.auto === C.code && (!C.autoRid || (rk0 && rk0.v !== C.autoRid))) { C.stranger = C.code; LOC.mirror = false; const c = C.code; setTimeout(() => notMine(c), 0); return; }
    // (took: taken in once in this join, only past the check above, so the stories never count another room under this
    // code as a room for the moment before notMine leaves it; a move between the relay and peer to peer (toRelay, toPeer)
    // leaves it as it is, so a room joined by itself does not drop the story to its cards until the next welcome: v280)
    C.took = true;
    AJ.failed.delete(C.code);   // (in it now: joined by itself again later, as before)
    placeTold();   // (joined by its place: said once the room has taken this headset in, v279)
    C.pending.clear();
    C.synced = new Map();
    for (const [k, e] of C.keys) C.synced.set(k, sig(k, e.v));
    BUF.clear();   // (others' moves start again from what comes next)
    C.members = m.members || [];
    presGone(null);   // (v329: a presence of someone who left while this socket was away goes at once too)
    // a new socket (perhaps after a sleep, or to another relay): the clock is measured again from its pings
    C.samples = [];
    if (typeof m.now === 'number') C.offset = m.now - clock();
    log('welcome', { seq: m.seq, keys: C.keys.size, members: C.members.length });
    // after a relay restart every page back fills in what the room lacks of what it knew, stations first (kept for
    // the relay's welcome: a room on this device that failed to reach it keeps it for the next try)
    const old = C.local ? null : C.refill;
    if (!C.local) C.refill = null;
    // (v330: the refill kept until the relay has answered the hello, helloOk on a members list with this device's version: a
    // version refusal gives it back for the next try, versionRefused)
    C.welRefill = old && old.size ? old : null; C.helloOk = false;
    let ref = null;
    if (old && old.size) {
      const pairs = [...old].filter(([k]) => !C.keys.has(k)).map(([k, e]) => [k, e.v]).sort((a, b) => rank(a[0]) - rank(b[0]));
      for (let i = 0; i < pairs.length; i += 400) publish(pairs.slice(i, i + 400), true);
      log('refilled', { keys: pairs.length });
      ref = pairs;
    }
    rline('welcome', () => ({ st: Object.keys(m.keys || {}).filter(k => ST_RE.test(k)).length, keys: Object.keys(m.keys || {}).length, members: C.members.length, refilled: ref ? ref.length : 0, refilledSt: ref ? ref.filter(p => ST_RE.test(p[0])).length : 0 }));
    roomChanged(null, false);
    mirror();
    if (RL.keep && HOST.session) reloadKeep();   // (a headset back from Update the room, in its session before the room came)
    // the network this room is used on, kept with it (rejoin): found once per room, or again a minute after none was
    if (!C.net && !C.netBusy && (C.netState !== 'none' || performance.now() - C.netAt > 60000)) netFind('room');
    // the room's own id (key rid), written once by the page that made it or holds it: a room joined again by itself can be
    // told from another room under the same code (a code given again by a relay that forgot the room; someone elsewhere
    // peer to peer). One joined by itself that turns out to be another room is left at once
    const rk = C.keys.get('rid');
    if (!rk && !C.pending.has('rid') && (C.made === C.code || C.local || hosting())) publish([['rid', rid(10)]]);
    C.snd = m.snd === 1;   // (the relay forwards live sound, v162; peer to peer and on this device never say so)
    C.talk = m.talk === 1;   // (the relay forwards Talk, v178; peer to peer and on this device never say so)
  }
  // stored writes: one batch, one seq; the value shown here at once (optimistic), acknowledged when it comes back
  function publish(pairs, force) {
    // (a camera writes nothing to the room: camera mode; the desktop preview camera only its own place, pcam)
    if (CAM.on && !(CAM.pc && pairs.every(p => p[0] === 'pcam'))) { camQuiet(pairs.map(p => p[0])); return false; }
    const out = [];
    for (const [k, v, s0] of pairs) {
      const s = s0 !== undefined ? s0 : sig(k, v);   // (s0: its text, given by statePoll)
      // echo suppression by value; also while our own write of this same value waits for its acknowledgement (v221: before,
      // sent again at every poll, a busy page's ack for one cid came after the next was sent, so it never ended, and a resend
      // landing after someone else's change started a merge war between the two pages). Nothing is lost: on one socket every
      // set is acknowledged or refused, and a new socket's welcome clears what was pending
      const p = C.pending.get(k);
      if (!force && C.synced.get(k) === s && (!p || (p.s !== undefined ? p.s : sig(k, p.v)) === s)) continue;   // (p.s: its text kept, v222: a studio's whole scene not turned into text twice a poll)
      if (v === null) C.synced.delete(k); else C.synced.set(k, s);
      out.push([k, v, s]);
    }
    if (!out.length) return false;
    const cid = ++C.cid;
    for (const [k, v, s] of out) C.pending.set(k, { cid, v, s });
    for (const o of out) o.length = 2;
    const sent = send({ t: 'set', batch: out, cid });
    if (!out.every(p => p[1] && p[1].h === 1)) log('publish', { cid, keys: out.map(p => p[0]), sent });   // (a move still held, 15 a second: not logged)
    roomChanged(out.map(p => p[0]), true);
    return true;
  }
  const X_RE = /^st\.[\w-]+\.x$/;
  // a batch of moves still held (15 a second while someone carries something): its release follows
  const heldOnly = b => b.length > 0 && b.every(p => p && p[1] && p[1].h === 1);
  function onSet(m) {
    const me = m.by === C.id, keys = [];
    C.seqMax = Math.max(C.seqMax, +m.seq || 0);
    for (const [k, v] of m.batch || []) {
      if (v === null) C.keys.delete(k); else C.keys.set(k, { v, seq: m.seq, by: m.by });
      if (k.startsWith('rp.')) AREAS.rev++;
      const p = C.pending.get(k);
      if (me && p) {   // our acknowledgement: the room now has our value (an explore state's new base)
        if (p.cid === m.cid && (p.s !== undefined && !SM_RE.test(k) && k !== 'pcam' ? p.s : J(p.v)) === J(v)) { C.pending.delete(k); const L = sesSt(); if (L && k === kX(L.id)) C.xb = { id: L.id, v }; }
        continue;
      }
      // our own later write is on its way: it wins everywhere. Not for an explore state: that merges (stateApply),
      // or the other person's change to another control would be lost
      if (p && !X_RE.test(k)) { log('kept', { k, seq: m.seq, by: m.by }); continue; }
      if (!p) { if (v === null) C.synced.delete(k); else C.synced.set(k, sig(k, v)); }
      if (!me) smoothIn(k, v);   // (someone else's move: its samples, drawn smoothly)
      keys.push(k);
    }
    if (!(m.batch || []).every(p => p && p[1] && p[1].h === 1)) log('recv', { seq: m.seq, by: m.by, keys: (m.batch || []).map(p => p[0]) });
    if (keys.length) roomChanged(keys, false);
    mirror(heldOnly(m.batch || []));
  }
  // writes the relay did not store: drop them here, and show the room's value again
  function onError(m) {
    log('error', { code: m.code, text: m.text, cid: m.cid, keys: m.keys });
    // (refused for another version: which, from the relay's words, "the room runs version networks-42": versionRefused)
    if (m.code === 'version' && typeof m.text === 'string') { const v = /version (\S+)/.exec(m.text); if (v) C.roomVer = v[1]; }
    if (!Array.isArray(m.keys) || (m.code !== 'refused' && m.code !== 'rate')) return;
    const back = [];
    for (const k of m.keys) {
      const p = C.pending.get(k);
      if (!p || (m.cid != null && p.cid !== m.cid)) continue;
      C.pending.delete(k);
      const e = C.keys.get(k);
      if (e) C.synced.set(k, sig(k, e.v)); else C.synced.delete(k);
      back.push(k);
    }
    if (back.length) roomChanged(back, false, true);   // shown as the room has them (no merge: ours was refused)
  }
  // a change of the room's keys (null: all of them), applied in order: stations, clock, explore state, panel, frame
  function roomChanged(keys, local, plain) {
    const all = !keys, has = re => all || keys.some(k => re.test(k));
    iconIdleKick();   // (a station or the room's look changed: miniatures to build, perhaps)
    if (has(/^st\.[\w-]+$/) && (all || !stationsMoved(keys))) stationsChanged();
    const L = sesSt();
    if (!local && L && C.ready && L.story === HOST.curKey) {
      // (not while our own clock write waits for its turn: it follows, and wins as an unacknowledged write would)
      if ((all || keys.includes(kPlay(L.id))) && !C.clockT) clockApply(true);
      if (all || keys.includes(kX(L.id))) stateApply(!all && !plain);
    }
    if (!local && has(/^r[fs]\./)) R.recAt = 0;   // a frame published for a shared space, or one found split: checked on the next frame
    if (has(/^sg$/)) spaceMove();
    if (has(/^look$/)) { const L = look(); if (L && HOST.xr && HOST.xr.keep) HOST.xr.keep(L); }   // (kept after leaving the room)
    // (a move still held, 15 a second, changes nothing the dialog says: the room map follows it from the pump)
    if (all || !keys.every(k => { const v = SM_RE.test(k) && val(k); return v && v.h === 1; })) changed();
  }

