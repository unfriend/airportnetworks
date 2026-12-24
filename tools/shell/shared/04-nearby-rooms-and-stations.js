  // ------------------------------------------------- rooms on this network --
  // Browsers cannot search the local network, so devices meet through the address they share on the internet (the owner,
  // 29 October 2026). A network's id is a short hash of it, never the address itself (kept only on this device, with the
  // rooms it keeps, and never logged): with a relay the relay's (it hashes the address it sees, /api/ping and /api/near; a
  // private address stands for its /24); without one the hash, with the relay's salt, of the public address Cloudflare's
  // STUN server reports (a throwaway connection's own address as seen from outside), so the two agree; for tests a pretend
  // one (#net=<word>, as a link: no internet). None found: nothing listed and nothing joined by itself.
  //  - Rooms on this network (the Shared dialog and the headset's menu; one press joins): the relay lists the rooms with
  //    someone on this network; peer to peer, a room's host holds one of eight slots named after the network on the
  //    introduction server (slotId) and answers whoever asks there (its code and name, people, stations). A room shows
  //    there unless it says otherwise (key near, { on, by, at }: Show on this network, on by default).
  //  - Rejoin by itself, never join something new by itself (the owner's priority): a device in no room joins again by
  //    itself the room it used last on this network (through the same relay, or none) within a week, at page load and when
  //    the network or the relay becomes known. With a relay by its code (a relay that forgot it gets it back from this
  //    device's copy: revive); peer to peer by its id, which is unique: linked to whoever holds it, else hosted here from
  //    this device's copy, so the others find it (two at once never split it: the second links to the first). Not after
  //    Leave until it is joined again by hand, and never a room this device was never in. Used last on another network
  //    (or none found): nothing by itself, but one button, Start room XYZ again.
  const NET_SALT = 'networks-near-1', WEEK = 7 * 86400000, SLOTS = 8;
  const NET_RE = /^[0-9a-f]{6}$/;
  const slotId = (net, k) => PEER_PREFIX + 'near-' + FORMAT + '-' + net + '-' + k;
  const LOBBY = { slot: null, slotAt: 0, seeker: null };
  try { C.pretend = sessionStorage.getItem('collabNet') || ''; } catch (e) { /* storage blocked */ }
  // a network's name, as the relay makes it from an address (server.mjs, netName): the address itself, a private one's
  // /24, an IPv6 address's /64
  function netName(a) {
    a = String(a || '').trim().replace(/^\[|\](:\d+)?$/g, '').replace(/%.*$/, '').replace(/^::ffff:(?=\d+\.)/i, '').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1');
    const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a);
    if (v4) {
      const b0 = +v4[1], b1 = +v4[2];
      if (b0 === 127) return 'loopback';
      if (b0 === 10 || (b0 === 172 && b1 >= 16 && b1 < 32) || (b0 === 192 && b1 === 168) || (b0 === 169 && b1 === 254)) return `${+v4[1]}.${+v4[2]}.${+v4[3]}.0/24`;
      return v4.slice(1).map(Number).join('.');
    }
    if (!a.includes(':')) return '';
    if (a === '::1') return 'loopback';
    const [h, t] = a.split('::'), hs = h ? h.split(':') : [], ts = t === undefined ? [] : t ? t.split(':') : [];
    const all = t === undefined ? hs : hs.concat(Array(Math.max(0, 8 - hs.length - ts.length)).fill('0'), ts);
    if (all.length !== 8 || !all.every(g => /^[0-9a-f]{1,4}$/i.test(g))) return '';
    return all.slice(0, 4).map(g => parseInt(g, 16).toString(16)).join(':') + '::/64';
  }
  // the id: the first 24 bits of SHA-256 of the salt and the name (one id stands for about 256 public addresses)
  async function netHash(name) {
    if (!name || !(window.crypto && crypto.subtle)) return '';
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(NET_SALT + '|' + name)));
    return [...d.slice(0, 3)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // this page's public address as the STUN server sees it: a throwaway connection's srflx candidate (IPv4 first), '' none
  function stunAddr(ms) {
    return new Promise(res => {
      let pc = null, v6 = '', done = false;
      const end = a => { if (done) return; done = true; clearTimeout(to); try { if (pc) pc.close(); } catch (e) { /* closed */ } res(a || v6); };
      const to = setTimeout(() => end(''), ms);
      try {
        pc = new RTCPeerConnection({ iceServers: ICE });
        quiet(() => pc.addEventListener('icecandidate', e => {
          if (!e.candidate) { end(''); return; }   // (all gathered)
          const c = e.candidate, m = / typ srflx /.test(c.candidate + ' ') ? /^\S+ \d+ \S+ \d+ (\S+) /.exec(c.candidate) : null, a = m ? c.address || m[1] : '';
          if (a && a.includes(':')) v6 = v6 || a; else if (a) end(a);
        }));
        pc.createDataChannel('n');
        pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => end(''));
      } catch (e) { end(''); }
    });
  }
  // the network this device is on (C.net): the relay's word for it, else (no relay, or it does not answer) a pretend one,
  // else the STUN server's address hashed. One question at a time; asked again when the relay changes
  function netFind(why) {
    if (C.netBusy) return C.netBusy;
    const relay = C.relay;
    C.netState = 'finding'; changed();
    return (C.netBusy = (async () => {
      if (relay) {
        const r = await api('ping', undefined, 5000).catch(() => null);
        C.unlisted = !!(r && r.ok && r.j && r.j.unlisted);   // (a public relay lists no rooms: joined by code, link or network)
        if (r && r.ok) return r.j && NET_RE.test(r.j.net || '') ? [r.j.net, 'relay'] : ['', ''];   // (an older relay does not say)
        if (r && r.status === 401) return ['', ''];   // (it wants its password: asked again once it is given, authResume)
      }
      C.unlisted = false;
      if (C.pretend) return [await netHash('pretend:' + C.pretend), 'pretend'];
      if (!peerOn()) return ['', ''];
      return [await netHash(netName(await stunAddr(6000))), 'stun'];
    })().catch(() => ['', '']).then(([net, src]) => {
      C.netBusy = null;
      if (C.relay !== relay) return netFind(why);   // (another relay meanwhile: asked again)
      netSet(net, src, why);
      return C.net;
    }));
  }
  function netSet(net, src, why) {
    const was = C.net;
    Object.assign(C, { net: net || '', netSrc: net ? src : '', netState: net ? 'found' : 'none', netAt: performance.now() });
    if (net !== was) {
      log('network', { found: !!net, src, why });   // (never the id: this log goes to the relay with a headset's)
      C.near = null;
      if (C.code && C.welcomed && LOC.code === C.code) locSave();   // (the room kept with this network)
    }
    changed();
  }
  // the relay or the network may have changed: in a room, the network is found again (kept with the room); in none, a
  // room kept here may be joined again by itself (only asked when one was used in the last week)
  function netAgain(why) {
    if (C.code) { if (C.welcomed) netFind(why); return; }
    if (!localRooms().some(r => Date.now() - r.at < WEEK)) return;
    netFind(why).then(() => { rejoin(why); changed(); });
  }
  // the room this device would join again by itself: the one it used last on this network (through this relay, or none),
  // within a week, unless it was left on purpose, and only when its copy here has the room's own id (rid): without it
  // another room given the same code could not be told from it, so it is offered instead (a page that went before its
  // id came back)
  const sameHere = r => !!C.net && r.net === C.net && r.relay === C.relay;
  function rejoinable() {
    if (!C.net) return null;
    const r = localRooms().find(o => sameHere(o) && Date.now() - o.at < WEEK);
    return r && !r.left && !r.gone && r.rid && !AJ.failed.has(r.code) ? r : null;
  }
  // the room to offer again (Start room XYZ again): the one used last, within a week, when it is not joined by itself here
  // (not one whose code turned out to be another room's: gone)
  function offer() {
    if (C.code) return null;
    const r = localRooms().find(o => Date.now() - o.at < WEEK);
    return r && !r.left && !r.gone && !(sameHere(r) && r.rid && !AJ.failed.has(r.code)) ? r : null;
  }
  // with a relay the room is looked at first: one there under this code with another id (rid) is another room (the relay
  // forgot this one and gave its code again), never joined by itself; none there: joined, and it comes back from this
  // device's copy (revive). Peer to peer the first answer is the welcome (welcome: notMine)
  function rejoin(why) {
    if (C.code || C.creating || C.rejoining) return false;
    const r = rejoinable();
    if (benchBars(r && r.code)) { if (r) log('rejoin: not while bench mode is on', { why }); return false; }   // (v239; R1: but the bench room allowed)
    if (!r) return false;
    log('rejoin', { code: r.code, why });
    const go = () => {
      C.rejoining = false;
      if (C.code || C.creating || !rejoinable() || rejoinable().code !== r.code) return;
      join(r.code, 'auto', r.rid);
      if (HOST.session) notice('Back in ' + roomSay(r.code, r.name), 'This headset was in it on this network, so it joined it again. To leave it, open the menu (' + menuWhere() + '): Leave is under Circles.', 9000, 'Back in room');
      else toast(r.code, r.name);
    };
    if (!C.relay) { go(); return true; }
    C.rejoining = true;
    api('rooms/' + r.code, undefined, 5000).then(x => {
      // (a public relay holding this network back: the room's id cannot be checked, so not joined now: again in a minute)
      if (x.status === 429) { C.rejoining = false; log('rejoin: relay busy', { code: r.code }); setTimeout(() => rejoin('again'), 60000); return; }
      if (x.status === 401) { C.rejoining = false; log('rejoin: the relay wants its password', { code: r.code }); return; }   // (again once it is given: authResume)
      // (R1: a bench room gone (410), or a bench copy whose room the relay no longer has: forgotten, never made again)
      // (fixer: an ordinary copy whose code a bench room had since: kept, never joined by itself, as a code now another's)
      if (x.status === 410 && !benchIs(r.code)) { C.rejoining = false; notMine(r.code); return; }
      if (x.status === 410 || (benchIs(r.code) && !(x.ok && x.j && x.j.bench))) { C.rejoining = false; benchForget(r.code, 'rejoin: bench room gone'); return; }
      const there = x.ok && x.j && x.j.keys && x.j.keys.rid ? x.j.keys.rid.v : '';
      if (there && there !== r.rid) { C.rejoining = false; notMine(r.code); return; }
      go();
    }, go);
    return true;
  }
  // a room kept here whose code is now another room's: not joined by itself again, nor offered (still kept, and opened by hand)
  function notMine(code) {
    log('rejoin: another room', { code });
    if (C.code === code && C.auto === code) leave(false, false, 'another room');
    keptMark(code, { gone: true });
    autoFailed(code, 'another room');   // (a place whose room's copy is not kept here: keptMark has nothing to mark)
    C.note = cap(roomSay(code, keptName(code))) + ', which this device was in, is not there any more: its code is another room\'s now, so it was not joined by itself.';
    changed();
  }
  const ago = at => { const h = (Date.now() - at) / 3600000; return h < 1 ? 'less than an hour ago' : h < 24 ? Math.floor(h) + (h < 2 ? ' hour ago' : ' hours ago') : h < 48 ? 'yesterday' : Math.floor(h / 24) + ' days ago'; };
  // why a room kept here is offered rather than joined by itself
  const offerWhy = r => (!C.net ? 'this device\'s network is not known' : r.relay !== C.relay ? (r.relay ? 'it was on another relay' : 'it was used without a relay') :
    r.net !== C.net ? (r.net ? 'it was used on another network' : 'its network is not known') : 'this device did not keep its id');
  // the room's own switch (key near): shown on its network unless switched off; anyone in the room sets it
  const nearShown = () => { const v = val('near'); return !(v && typeof v === 'object' && v.on === false); };
  function setNear(on) {
    if (!C.code || C.local) return false;
    publish([['near', { on: !!on, by: C.id, at: now() }]]);
    log('near', { on: !!on });
    return true;
  }
  // the room's name (key name, { v, by, at }): a label for people; the three-letter code stays the address. One cleaner for
  // everything read or written (the relay's titleOf has the same rules): control, zero-width and bidi characters out, spaces
  // collapsed, at most 40 characters counted by code point. Never in a log line (headset logs go to the relay).
  const roomNameClean = s => {
    const t = String(s === undefined || s === null ? '' : s).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '').replace(/\s+/g, ' ').trim();
    return [...t].slice(0, 40).join('').trim();
  };
  const roomName = () => { const v = val('name'); return roomNameClean(v && typeof v === 'object' && typeof v.v === 'string' ? v.v : ''); };
  const nmHtml = (name, code) => (name ? `<strong class="nm">${esc(name)}</strong><b class="cd">${esc(code)}</b>` : `<b>${esc(code)}</b>`);
  const roomSay = (code, name) => (name ? name + ' (room ' + code + ')' : 'room ' + code);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const keptName = code => (localRooms().find(r => r.code === code) || {}).name || '';
  function setRoomName(v) {
    if (!C.code || camMode()) return false;
    v = roomNameClean(v);
    if (v === roomName()) return true;
    publish([['name', { v, by: C.id, at: Math.round(now()) }]]);
    log('room name', { len: [...v].length });
    changed();
    return true;
  }
  // the rooms on this network, for the dialog and the menu (C.near: [{ code, name, members, stations }]; null: looking)
  function nearFind(why) {
    if (C.code) return;
    C.nearAt = performance.now(); C.nearErr = '';
    // (a page the relay may serve asks first whether it does: a headset's menu can open before that is known)
    if (!C.relay && C.served === null) { C.nearBusy = true; changed(); detect().then(() => { C.nearBusy = false; nearFind(why); }); return; }
    if (C.relay) {
      C.nearBusy = true; changed();
      api('near', undefined, 6000).then(r => {
        C.nearBusy = false;
        if (C.code) return;
        if (!r.ok || !r.j || !Array.isArray(r.j.rooms)) { C.near = []; C.nearErr = r.status === 404 ? 'This relay does not list rooms by network (an older relay).' : r.status === 401 ? AUTH_TEXT : 'The relay answered ' + r.status + '.'; changed(); return; }
        // (v136: a room of another version too, marked: an older one moves on as this device joins it, the last of its old
        // devices gone; a newer one: this device needs the update. One not networks-<n>: left out, as ever)
        const verOf = o => (!o.version || o.version === FORMAT ? '' : fmtN(o.version) && fmtN(FORMAT) ? (fmtN(o.version) < fmtN(FORMAT) ? 'older' : 'newer') : 'other');
        const list = r.j.rooms.filter(o => o && /^[A-Z]{3}$/.test(o.code) && verOf(o) !== 'other')
          .map(o => Object.assign({ code: o.code, name: String(o.name || '').slice(0, 32), title: roomNameClean(o.title || ''), members: +o.members || 0, stations: +o.stations || 0 }, verOf(o) ? { ver: verOf(o) } : {}));
        const net = NET_RE.test(r.j.net || '') ? r.j.net : '';
        if (net !== C.net || C.netState !== 'found') netSet(net, 'relay', why);   // (the network as the relay sees it: known now)
        C.near = list;
        if (rejoin('near')) return;
        changed();
      }, () => { C.nearBusy = false; C.near = []; C.nearErr = unreachable(); changed(); });
      return;
    }
    if (!peerOn()) { C.near = []; changed(); return; }
    C.nearBusy = true; changed();
    (C.net && performance.now() - C.netAt < 300000 ? Promise.resolve(C.net) : netFind(why))   // (a network found lately stands)
      .then(net => { if (net && !C.code) seek(); else { C.nearBusy = false; C.near = []; changed(); } });
  }
  // peer to peer: whoever holds one of this network's slots says who it is (a throwaway peer asks all eight at once; a slot
  // nobody holds answers after the introduction server's 5 s)
  function seek() {
    if (LOBBY.seeker || C.code || !C.net || !peerOn()) { C.nearBusy = !!LOBBY.seeker; changed(); return; }
    const net = C.net, found = new Map(), waiting = new Set([...Array(SLOTS).keys()].map(k => slotId(net, k)));
    const S = LOBBY.seeker = { p: null, t: 0 };
    C.nearBusy = true; changed();
    const show = () => { if (!C.code && C.net === net) { C.near = [...found.values()]; changed(); } };
    const done = () => {
      if (LOBBY.seeker !== S) return;
      LOBBY.seeker = null; clearTimeout(S.t);
      try { if (S.p) S.p.destroy(); } catch (e) { /* gone */ }
      C.nearBusy = false; show();
    };
    S.t = setTimeout(done, 9000);
    const one = id => { waiting.delete(id); if (!waiting.size) done(); };
    peerLib().then(() => {
      if (LOBBY.seeker !== S) return;
      const p = S.p = new Peer(peerOpts());
      p.on('open', () => {
        if (LOBBY.seeker !== S) return;
        for (const id of [...waiting]) {
          const c = p.connect(id, { reliable: true, serialization: 'raw', metadata: { seek: 1 } });
          c.on('data', d => {
            let o = null;
            try { o = JSON.parse(d); } catch (e) { /* not JSON */ }
            if (o && /^[A-Z]{3}$/.test(o.code) && o.version === FORMAT) { found.set(o.code, { code: o.code, name: String(o.name || '').slice(0, 32), title: roomNameClean(o.title || ''), members: +o.members || 0, stations: +o.stations || 0 }); show(); }
            try { c.close(); } catch (e) { /* gone */ }
            one(id);
          });
          c.on('close', () => one(id));
          c.on('error', () => one(id));
        }
      });
      p.on('error', e => { const m = e && e.type === 'peer-unavailable' && /(\S+)$/.exec(String(e.message || '')); if (m) one(m[1]); else if (!p.open) done(); });
    }, done);
  }
  // a peer-to-peer room's host holds the first free slot of its network while the room shows on it (all taken, or no
  // introduction server: again in half a minute), and lets go when it no longer hosts, the room is hidden or left, or the
  // page goes (pump, pagehide)
  function slotStep(t) {
    const base = hosting() && C.welcomed && C.net && nearShown() ? slotId(C.net, '') : '';
    if (LOBBY.slot && LOBBY.slot.base !== base) slotDrop();
    if (!base || LOBBY.slot || t < LOBBY.slotAt || !window.Peer) return;
    slotTake(base, 0);
  }
  function slotTake(base, k) {
    let p = null;
    try { p = new Peer(base + k, peerOpts()); } catch (e) { LOBBY.slotAt = performance.now() + 30000; return; }
    const S = LOBBY.slot = { base, k, p, open: false };
    p.on('open', () => { if (LOBBY.slot === S) { S.open = true; log('shown on this network', { slot: k }); } });
    p.on('connection', c => {
      if (LOBBY.slot !== S) { try { c.close(); } catch (e) { /* gone */ } return; }
      c.on('open', () => {
        try { c.send(J(Object.assign({ code: C.code, name: C.name, members: C.members.length, stations: C.st.length, version: FORMAT }, roomName() ? { title: roomName() } : {}))); } catch (e) { /* gone */ }
        setTimeout(() => { try { c.close(); } catch (e) { /* gone */ } }, 3000);
      });
      c.on('error', () => {});
    });
    p.on('error', e => {
      if (LOBBY.slot !== S) return;
      const taken = !!e && e.type === 'unavailable-id';
      if (taken && k + 1 < SLOTS) { slotDrop(); slotTake(base, k + 1); return; }
      if (taken || !S.open) { slotDrop(); LOBBY.slotAt = performance.now() + 30000; }
    });
    p.on('disconnected', () => setTimeout(() => { if (LOBBY.slot === S && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) { /* not yet */ } }, 3000));
  }
  function slotDrop() { const S = LOBBY.slot; LOBBY.slot = null; if (S) try { S.p.destroy(); } catch (e) { /* gone */ } }
  // pretend to be on a network (#net=<word>, kept for this tab; off: the real one), for tests without the internet
  function pretendNet(w) {
    w = String(w || '').trim();
    C.pretend = /^[\w-]{1,32}$/.test(w) && w !== 'off' ? w : '';
    try { if (C.pretend) sessionStorage.setItem('collabNet', C.pretend); else sessionStorage.removeItem('collabNet'); } catch (e) { /* storage blocked */ }
    if (!C.relay) { C.net = ''; C.netState = ''; C.near = null; }
  }
  // the page's notice after a rejoin (a headset in a session gets the shell's notice instead): Leave at hand. Shown and
  // hidden by its display (its own display: flex outranks the hidden attribute, so that alone left it up for good)
  const TOAST = { el: null, timer: 0 };
  function toast(code, name) {
    if (!toastEl()) return;
    TOAST.el.innerHTML = `<span style="flex:1 1 240px">Back in ${name ? '<b>' + esc(name) + '</b> (room ' + esc(code) + ')' : 'room <b>' + esc(code) + '</b>'}: this device was in it on this network, so it joined it again by itself.</span>` +
      '<button class="btn" type="button" data-toast="open">Shared</button><button class="btn" type="button" data-toast="leave">Leave</button>' +
      '<button class="btn" type="button" data-toast="close" aria-label="Close" title="Close">\u00d7</button>';
    TOAST.el.hidden = false; TOAST.el.style.display = 'flex';
    log('notice', { title: 'Back in room' });
    sfx('notice');
    clearTimeout(TOAST.timer); TOAST.timer = setTimeout(toastOff, 20000);
  }
  function toastEl() {
    if (!document.body) return null;
    if (!TOAST.el) {
      const el = TOAST.el = document.createElement('div');
      el.id = 'shToast'; el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top, 0px) + 62px);transform:translateX(-50%);z-index:13;display:flex;flex-wrap:wrap;align-items:center;' +
        'gap:8px 12px;width:max-content;max-width:min(560px, calc(100% - 32px));box-sizing:border-box;padding:10px 14px;background:rgba(8,15,28,0.96);color:#e7eef8;' +
        'border:1px solid rgba(70,217,255,0.55);border-radius:10px;font:14px/1.4 B612, "Segoe UI", Arial, sans-serif;box-shadow:0 8px 28px rgba(0,0,0,0.45)';
      quiet(() => el.addEventListener('click', ev => {
        const b = ev.target.closest('[data-toast]');
        if (!b) return;
        if (b.dataset.toast === 'leave') leave(false, true); else if (b.dataset.toast === 'open') dialog(true);
        toastOff();
      }));
      document.body.appendChild(el);
    }
    return TOAST.el;
  }
  function toastOff() { clearTimeout(TOAST.timer); if (TOAST.el) { TOAST.el.hidden = true; TOAST.el.style.display = 'none'; } }

  // ------------------------------------------------ the menu shown to your circle --
  // My menu: my circle (the menu's Settings tab; this headset's own, kept as xrMenuShare, off by default, never the room's;
  // the owner, 6 November 2026: "the menu window of each person should optionally be visible for everyone so that i can
  // explain it easier", then "menu shown to others in my circle"). While it is on, the menu open and this headset lined up
  // at a live station in a shared room, the other headsets at that station see a picture of the menu where it floats here.
  // It goes to them as quiet effects on the station's channel (e.<station>, type MSH.type: the shell's own, never passed
  // to the story): the menu's pose in room coordinates (its top edge's middle, which it hangs from, its turn, its width and
  // height), at most every MSH.poseMs while it moves, once more as it comes to rest and every MSH.beat while still; a
  // picture of what it shows (the drawn part of its canvas, the Story tab's copies of the story's panels drawn in) as a
  // JPEG, made smaller and coarser step by step (MSH.steps) until it fits MSH.max (the relay refuses effects over 64 KB),
  // only when what it shows changed and at most every MSH.picMs, or when only the light of the button pointed at changed
  // at most every MSH.hovMs (a ray moving over the buttons redraws the menu all the time, and the relay sends every
  // effect to everyone in the room: about 45 KB each); and 'closed' once when the menu closes, the setting goes off, the
  // station changes or the session ends. A headset at the station that lacks the picture a pose names asks for it
  // ('want', at most every MSH.ask) and gets the last one made without its being made again (also when a newer one did
  // not fit). Only a headset at that station keeps a picture (the others ask once they come). Drawn by drawMenus; pages
  // draw nothing (the Shared dialog's people list says who shows their menu)
  const MSH = { type: '@menu', on: false, max: 48 * 1024 - 1024, picMs: 1500, hovMs: 4000, poseMs: 200, beat: 1000, gone: 3000, ask: 1500, order: 49.5,
    steps: [[540, 0.75], [480, 0.66], [420, 0.58], [360, 0.5], [300, 0.42], [240, 0.35], [180, 0.3]],
    st: '', sig: '', full: '', picAt: 0, busy: false, n: 0, img: '', step: 0, want: false, poseAt: 0, last: null, moving: false, master: null, cv: null, failed: '', bad: 0, how: '',
    sent: { pics: 0, poses: 0, closed: 0, most: 0, bytes: 0, at: [], ns: [], cv: [] }, got: 0 };   // (got: pictures taken from others, for tests; at, ns and cv: when each picture went, its number, a want's answer an old one, and the menu's cver it shows)
  HOST.settings.def({ key: 'menuShare', store: 'xrMenuShare', def: false, kind: 'bool', on: 'circle', off: null, get: () => MSH.on, set: v => setMenuShare(v) });
  MSH.on = HOST.settings.load('menuShare');
  const MENUS = new Map();   // others' menus shown to their circle, by member: { code, st, at, n, nWant, img, dec, buf, pose, o, ... }
  const menuShareOn = () => MSH.on;
  function setMenuShare(on) { MSH.on = !!on; HOST.settings.save('menuShare', MSH.on); log('menu share', { on: MSH.on }); changed(); }
  // where this headset's menu goes: its live station's id, or '' (off, closed, no room, not lined up, no station; and while
  // the relay's password page is open, which shows the password as it is typed: closed for the others meanwhile)
  function menuShareTo() {
    const L = liveSt();
    return MSH.on && PNL.open && PNL.page !== 'pass' && OV.panelG && OV.panelG.visible && HOST.session && C.code && R.aligned && L && !away() ? L.id : '';
  }
  function menuOut(st, data) {
    const v = { type: MSH.type, data, q: 1 }, n = J(v).length;
    MSH.sent.most = Math.max(MSH.sent.most, n); MSH.sent.bytes += n;
    return fx('e.' + st, v);
  }
  // the menu's pose in room coordinates: its top edge's middle, its turn, its width and height (m)
  function menuPose() {
    const G = OV.panelG;
    _v.copy(G.position).applyMatrix4(R.mi);
    _q.setFromRotationMatrix(_m.extractRotation(R.mi)).multiply(G.quaternion);
    return { p: [r3(_v.x), r3(_v.y), r3(_v.z)], q: qOut([_q.x, _q.y, _q.z, _q.w]), w: r3(OV.panel.mw * G.scale.x), h: r3(menuH()) };
  }
  // what the menu shows now: its canvas as drawn (cver: the light of what is pointed at aside, drawPanel), the part
  // shown, and the Story tab's copies of the story's panels
  function menuSig() {
    const ms = Object.values(OV.mirror).map(m => (m.visible && m.material.map ? m.material.map.uuid + ':' + m.material.map.version : ''));
    return (OV.panel.cver || 0) + '|' + OV.panel.vis + '|' + ms.join('|');
  }
  // each frame (the shell's tick, after the overlay is drawn, so the menu stands where it shows): the pose, the picture,
  // or 'closed'
  // the Settings row's note while My menu is on in a room (v139): who sees it now, or why nobody does
  function menuShareSays() {
    const L = liveSt();
    if (!R.aligned) return 'Not shown yet: this headset is not lined up with the room';
    if (!L || away()) return 'Not shown: go into a circle first';
    if (MSH.bad >= 2 && !MSH.img) return 'Not shown: this headset could not make a picture of it';
    const names = [];
    for (const P of C.pres.values()) if (P.st === L.id && P.head && !P.cam && member(P.id)) names.push(member(P.id).name || 'someone');
    return !names.length ? 'Nobody else is in this circle now' : 'Shown to ' + names.join(', ');
  }
  function menuShareStep(t) {
    const to = menuShareTo();
    if (!C.code) { MSH.st = ''; MSH.last = null; }
    if (MSH.st && MSH.st !== to) menuShareEnd(!MSH.on ? 'off' : !PNL.open ? 'closed' : PNL.page === 'pass' ? 'password' : 'station');
    if (!to) return;
    if (!MSH.st) { MSH.st = to; MSH.want = !!MSH.img; MSH.poseAt = 0; MSH.last = null; MSH.moving = false; log('menu share', { to }); }
    // the picture: what it shows changed, at most every picMs, or only what is lit where a ray points, at most every
    // hovMs (full: as drawn, with that light); or someone at the station lacks it
    const sig = menuSig(), full = sig + '|' + OV.panel.tex.version + '.' + (OV.panel.draws || 0) + '.' + (OV.panel.hv || 0);
    if (!MSH.busy && t - MSH.picAt >= MSH.picMs) {
      const due = sig !== MSH.sig || (full !== MSH.full && t - MSH.picAt >= MSH.hovMs);
      if (due && full !== MSH.failed) {
        menuPicture().then(P => {
          if (!P) { MSH.failed = full; return; }
          // (the same picture as the last one: nothing goes out. What the menu draws from, people walking between
          // circles among it, changes more often than what a tab shows, and each picture goes to everyone in the room)
          if (P === MSH.img) { MSH.sig = sig; MSH.full = full; MSH.same = (MSH.same || 0) + 1; return; }
          MSH.n++; MSH.img = P; MSH.sig = sig; MSH.full = full;
          if (MSH.st && menuShareTo() === MSH.st) picOut();
        });
        return;
      }
      if (MSH.want && MSH.img) { picOut(); return; }   // (asked for again: the last one made, also when a newer one did not fit)
    }
    // the pose: while it moves at most every poseMs (held), once more as it comes to rest, and now and then while still
    const ps = menuPose(), L = MSH.last;
    const moved = !L || Math.hypot(ps.p[0] - L.p[0], ps.p[1] - L.p[1], ps.p[2] - L.p[2]) > 0.003 || qAng(ps.q, L.q) > 0.005 || Math.abs(ps.h - L.h) > 0.002 || ps.w !== L.w;
    if (moved ? t - MSH.poseAt >= MSH.poseMs : MSH.moving ? t - MSH.poseAt >= MSH.poseMs : t - MSH.poseAt >= MSH.beat) {
      MSH.moving = moved && !!L;
      MSH.last = ps; MSH.poseAt = t; MSH.sent.poses++;
      menuOut(MSH.st, Object.assign({ k: 'pose', n: MSH.n }, ps, { ts: Math.round(now()) }, MSH.moving ? { m: 1 } : {}));
    }
  }
  function picOut() {
    const t = performance.now(), ps = menuPose();
    MSH.picAt = t; MSH.want = false; MSH.last = ps; MSH.poseAt = t; MSH.moving = false;
    const S = MSH.sent;   // (cv: the cver the picture shows, the first field of its menuSig)
    S.pics++; S.at.push(t); S.ns.push(MSH.n); S.cv.push(parseInt(MSH.sig, 10) || 0); if (S.at.length > 40) { S.at.shift(); S.ns.shift(); S.cv.shift(); }
    menuOut(MSH.st, Object.assign({ k: 'pic', n: MSH.n, img: MSH.img }, ps, { ts: Math.round(now()) }));
  }
  // 'closed' to the station it went to (the menu closed, the setting off, another station, the session's end)
  function menuShareEnd(why) {
    if (!MSH.st) return;
    if (C.code) menuOut(MSH.st, { k: 'closed' });
    MSH.sent.closed++;
    log('menu share', { closed: MSH.st, why });
    MSH.st = ''; MSH.last = null; MSH.moving = false; MSH.want = false;
  }
  // the picture: the menu's canvas (the part shown) with the story's panels drawn in where the Story tab shows them, onto a
  // dark ground (a JPEG has no see-through corners: the others cut them round), then a JPEG at each step until one fits
  // (the next starts at the step that fitted, a step finer when it came well under). A data URL, or '' when none fits
  // (v139: toBlob given 2 s, as one that never calls back would hold every later picture; the FileReader the same. Where
  // either fails, menuPicture falls back to toDataURL: Quest Browser's toBlob in a session is untested, and the owner's
  // first try of My menu on Quests, at a studio circle, showed the others nothing)
  const inTime = (p, ms, v) => Promise.race([p, new Promise(res => setTimeout(() => res(v), ms))]);
  const jpeg = (cv, q) => inTime(new Promise(res => { try { cv.toBlob(b => res(b), 'image/jpeg', q); } catch (e) { MSH.how = 'toBlob: ' + (e && e.name || e); res(null); } }), 2000, null);
  const dataUrl = b => inTime(new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.onerror = () => res(''); r.readAsDataURL(b); }), 2000, '');
  const jpegUrl = (cv, q) => { try { return cv.toDataURL('image/jpeg', q); } catch (e) { MSH.how = 'toDataURL: ' + (e && e.name || e); return ''; } };
  async function menuPicture() {
    MSH.busy = true;
    try {
      const S = OV.panel, vis = Math.max(1, Math.min(S.h, Math.round(S.vis))), M = MSH.master || (MSH.master = document.createElement('canvas'));
      M.width = S.w; M.height = vis;
      const c = M.getContext('2d'), g = PNL.mirror;
      c.fillStyle = '#080f1c'; c.fillRect(0, 0, S.w, vis);
      c.drawImage(S.cv, 0, 0, S.w, vis, 0, 0, S.w, vis);
      if (g) for (const which of ['main', 'foot']) {
        const m = OV.mirror[which], img = m.visible && m.material.map && m.material.map.image;
        if (!img) continue;
        const h = which === 'main' ? g.hm : g.hf, top = which === 'main' ? g.y0 : g.y0 + g.hm + g.gap;
        try { c.drawImage(img, g.x, top, g.w, h); } catch (e) { /* not drawable */ }
      }
      const cv = MSH.cv || (MSH.cv = document.createElement('canvas'));
      for (let k = Math.min(MSH.step, MSH.steps.length - 1); k < MSH.steps.length; k++) {
        const [W, q] = MSH.steps[k];
        cv.width = W; cv.height = Math.max(1, Math.round(vis * W / S.w));
        const x = cv.getContext('2d');
        x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        x.drawImage(M, 0, 0, cv.width, cv.height);
        const b = await jpeg(cv, q);
        let u = '', len = 0;
        if (b) {
          len = 23 + 4 * Math.ceil(b.size / 3);   // (its data URL's length: 'data:image/jpeg;base64,' and the bytes)
          if (len > MSH.max) continue;
          u = await dataUrl(b);
        }
        // (no blob, or no data URL from it: the canvas encoded at once instead)
        if (!u.startsWith('data:image/jpeg;base64,')) { u = jpegUrl(cv, q); len = u.length; if (u.startsWith('data:image/jpeg;base64,') && len > MSH.max) continue; if (!MSH.how && !b) MSH.how = 'toBlob gave nothing'; }
        if (!u.startsWith('data:image/jpeg;base64,') || u.length > MSH.max) break;
        MSH.step = k > 0 && len < MSH.max * 0.45 ? k - 1 : k;
        MSH.bad = 0;
        return u;
      }
      MSH.bad++;
      log('menu share', { picture: 'none fits', how: MSH.how || '' });
      if (MSH.bad === 2) changed();   // (the Settings row's note says so)
      return '';
    } finally { MSH.busy = false; }
  }
  // someone's menu, as it comes (every page keeps it, for the Shared dialog's people list; only a headset at that station
  // draws it, and only it asks for a picture it lacks)
  const v3 = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite) && a.every(x => Math.abs(x) < 1e4);
  function menuIn(st, d, by) {
    if (!by || by === C.id || !d || typeof d !== 'object') return;
    let E = MENUS.get(by);
    // ('closed' for another station than the copy's, or with no copy here: said in the log, so a copy that stays after its
    // closed can be told from one that never heard it)
    if (d.k === 'closed') { if (E && E.st === st) menuDrop(by, 'closed'); else log('menu closed ignored', { by, st, have: E ? E.st : null }); return; }
    if (d.k === 'want') { if (d.to === C.id && MSH.st === st && MSH.img) MSH.want = true; return; }
    if (d.k !== 'pose' && d.k !== 'pic') return;
    if (!v3(d.p) || !validQ(d.q) || !(d.w > 0.05 && d.w < 4) || !(d.h > 0.02 && d.h < 8)) return;
    if (!E) { MENUS.set(by, (E = { code: C.code, st, at: 0, n: 0, nWant: 0, img: '', dec: '', buf: { s: [], seed: false }, pose: null, o: null, asked: 0, pics: 0, bytes: 0 })); changed(); }
    if (E.st !== st || E.code !== C.code) { E.st = st; E.code = C.code; E.buf = { s: [], seed: false }; E.n = 0; E.img = ''; E.dec = ''; E.drawn = false; }   // (another station: anew)
    E.at = performance.now();
    E.pose = { p: d.p.slice(), q: d.q.slice(), w: d.w, h: d.h };
    if (Number.isFinite(d.ts)) bufPush(E.buf, d.ts, E.pose, d.m === 1); else E.buf.s.length = 0;
    if (Number.isInteger(d.n)) E.nWant = d.n;
    // (the picture kept only by a headset at that station, which draws it: drawMenus; one that comes later asks for it)
    const L = liveSt();
    if (d.k === 'pic' && Number.isInteger(d.n) && typeof d.img === 'string' && d.img.startsWith('data:image/jpeg;base64,') && d.img.length <= 64 * 1024 && HOST.session && L && L.id === st) {
      E.n = d.n; E.img = d.img; E.pics++; E.bytes = d.img.length; MSH.got++;
    }
  }
  // (why, in the log: 'closed' as they said, 'quiet' after MSH.gone without a sample, 'room' another room)
  function menuDrop(id, why) {
    const E = MENUS.get(id);
    if (!E) return;
    MENUS.delete(id);
    log('menu gone', { by: id, why: why || '' });
    if (E.o) { E.o.g.parent && E.o.g.parent.remove(E.o.g); E.o.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); E.o.tex.dispose(); E.o.tagTex.dispose(); }
    changed();
  }
  // gone MSH.gone after its last sample (a headset taken off, gone from the room), or once the room is another
  function menusExpire(t) {
    for (const [id, E] of MENUS) if (t - E.at > MSH.gone || E.code !== C.code) menuDrop(id, E.code !== C.code ? 'room' : 'quiet');
  }
  // who shows their menu at a station now (the Shared dialog's people list)
  const showsMenu = id => { const E = MENUS.get(id); return !!E && E.code === C.code && performance.now() - E.at <= MSH.gone; };

  // ----------------------------------------------------------- ephemeral --
  // the extras' effects (HOST.extras: the spaceships' bolts, hits and pickups): one room-wide key an extra, x.<key>, kept
  // for the shell (the relay's KEY rule; only e.<station> ever reaches a story's effect hook)
  function fx(k, v) {
    if (CAM.on && k !== 'p.' + C.id) { camQuiet([k]); return false; }   // (a camera sends its presence only: camera mode)
    return send({ t: 'fx', k, v });
  }
  // a throw in the room's calls into the extras (presIn, fxIn) goes into this log once for each extra's key and hook, so
  // one that throws on every message cannot fill its 1000 entries (an extra's own hook that throws is caught by
  // HOST.extras itself, index.html, and put in this log through LINK.log under the same name, once a key and hook)
  const XFAIL = new Set();
  function extraFailed(hook, key, e) {
    const k = hook + ' ' + String(key || '').slice(0, 40);
    if (XFAIL.has(k) || XFAIL.size >= 64) return;
    XFAIL.add(k);
    log('extra hook failed', { hook, key: String(key || '').slice(0, 40), e: e && e.message });
  }
  function onFx(m) {
    if (typeof m.k !== 'string') return;
    if (m.k.startsWith('p.')) {
      const id = m.k.slice(2), v = m.v || {};
      if (id === C.id) return;
      let P = C.pres.get(id);
      if (!P) {
        // (v329: someone the members list dropped a moment ago, presGone: a late presence of theirs is not drawn again)
        const off = C.presOff.get(id);
        if (off !== undefined) {
          if (performance.now() - off < PRES_OFF && C.members.length && !C.members.some(x => x.id === id)) return;
          C.presOff.delete(id);
        }
        C.pres.set(id, (P = { id }));
      }
      const prevAt = P.at || 0;
      P.at = performance.now(); P.st = typeof v.st === 'string' ? v.st : '';
      P.cam = v.kind === 'cam';   // (a phone in camera mode: never drawn, never a person in a headset)
      P.pc = P.cam && v.pc === 1;   // (the desktop preview camera: on the room map as its place, pcam)
      P.out = v.out === 1;   // (the output page: never a person, never drawn, never a head)
      P.bv = typeof v.bv === 'string' ? v.bv.slice(0, 8) : '';   // its Quest Browser version (versionNote)
      P.sp = typeof v.sp === 'string' ? v.sp.slice(0, 64) : ''; P.al = typeof v.al === 'string' ? v.al.slice(0, 8) : '';   // its shared space and what aligns it (alignedHere)
      P.head = Array.isArray(v.head) && v.head.length === 7 && v.head.every(Number.isFinite) ? v.head : null;
      P.hands = Array.isArray(v.hands) ? v.hands.filter(h => Array.isArray(h) && h.length === 7 && h.every(Number.isFinite)).slice(0, 2) : [];
      // (v126: the controllers' grips, or the tracked hands' wrists, as poses [x, y, z, qx, qy, qz, qw] in room coordinates,
      // the left's first and the right's second, null where there is none: a performer's hands for the studio's puppet,
      // HOST.collab.body; an older headset sends none)
      const g7 = h => (Array.isArray(h) && h.length === 7 && h.every(Number.isFinite) ? h : null);
      P.g = Array.isArray(v.g) ? [g7(v.g[0]), g7(v.g[1])] : [null, null];
      stillIn(P, P.at);   // (v329: how long each ray has not moved, for drawPeople's fade)
      if (HL.on) hlIn(P, prevAt);   // (v330: the hand logs, while a run log records here)
      // (where the head and hands were when it was sent: drawn smoothly from the samples, drawPeople; always moving, so held)
      if (P.head && Number.isFinite(v.ts)) bufPush(P.buf || (P.buf = { s: [], seed: false }), v.ts, { head: P.head, hands: P.hands, g: P.g }, true); else P.buf = null;
      // how it lines up with the room (the room setup guide's lineUp), for the pages' list; an older headset sends none
      // (and one before v109 no ck: this session's check that stood, kept undefined then, so nothing is said about it)
      const lu = v.lu && typeof v.lu === 'object' ? v.lu : null, s8 = s => (typeof s === 'string' ? s.slice(0, 8) : '');
      if (!lu) P.lu = null;
      else {   // (v222: the one kept while it says the same, 15 times a second per person)
        const k = s8(lu.k), h = s8(lu.h), w = s8(lu.w), c = Number.isFinite(lu.c) ? Math.round(lu.c) : null, ck = typeof lu.ck === 'string' ? lu.ck.slice(0, 2) : undefined, o = P.lu;
        // (asked from the laptop, L1: qn the last ask's number, null from an app that takes none, and qt when it was sent; qh
        // while it is open, qa, qw and qe (when it ended) once it ended; cm and cb: how far the shared space puts another's
        // calibration from its own, and whose)
        const qn = Number.isFinite(lu.qn) ? Math.round(lu.qn) : null, qh = lu.qh === 'c' || lu.qh === 'r' ? lu.qh : '', qt = Number.isFinite(lu.qt) ? Math.round(lu.qt) : 0;
        const qa = s8(lu.qa), qw = s8(lu.qw), qe = Number.isFinite(lu.qe) ? Math.round(lu.qe) : 0, cm = Number.isFinite(lu.cm) ? Math.round(lu.cm) : null, cb = typeof lu.cb === 'string' ? lu.cb.slice(0, 64) : '';
        // (pk, the area its check was made at or that lines it up, an area's id as luOut writes it, '' spots A and B: kept
        // since M1, 8 December 2026; dropped here before, so the list never said *at spot C* or *Lab's spots*)
        const pk = typeof lu.pk === 'string' && AREA_ID.test(lu.pk) ? lu.pk : '';
        if (!o || o.k !== k || o.h !== h || o.w !== w || o.c !== c || o.ck !== ck || o.pk !== pk || o.qn !== qn || o.qh !== qh || o.qt !== qt || o.qa !== qa || o.qw !== qw || o.qe !== qe || o.cm !== cm || o.cb !== cb) P.lu = { k, h, w, c, ck, pk, qn, qh, qt, qa, qw, qe, cm, cb };
      }
      // (their extras' part, x: { <key>: ... }, a spaceship flying among them; a presence without one has landed; a camera
      // flies none. An extra heard but not here is fetched: their presences come again, HOST.extras)
      if (HOST.extras && !P.cam) { try { HOST.extras.presIn(id, v.x, v.ts); } catch (e) { extraFailed('presIn', '', e); } }
    } else if (m.k.startsWith('x.')) { if (HOST.extras && m.by) { try { HOST.extras.fxIn(m.k.slice(2), m.v, m.by); } catch (e) { extraFailed('fxIn', m.k.slice(2), e); } }   // (an extra's effects, the spaceships' bolts, hits and pickups among them: the shell's, never a story's)
    } else if (m.k === '@osc') { if (!m.by && OUT.on && HOST.out && HOST.out.oscFx) { try { HOST.out.oscFx(m.v); } catch (e) { log('osc in failed', { e: e && e.message }); } }   // (the relay's OSC in and its status: the shell's, never a story's, only the output page's)
    } else if (m.k === '@snd') {   // (the room's live sound, the relay's own (v162): its status for the output page, else a stream announced or stopped)
      if (!m.by && m.v && typeof m.v === 'object') {
        if (m.v.st) { if (OUT.on && HOST.out && HOST.out.sndFx) { try { HOST.out.sndFx(m.v.st); } catch (e) { log('snd status failed', { e: e && e.message }); } } }
        else liveFx(m.v);
      }
    } else if (m.k === '@talk') {   // (Talk, the relay's own (v178): its list of talkers, or this talker's status)
      if (!m.by && m.v && typeof m.v === 'object') { if (m.v.st) { if (TKH.st) TKH.st(m.v.st); } else talkFx(m.v); }
    } else if (m.k === TRK.type) { if (!m.by) trkIn(m.v);   // (the PC's trackers: the relay's own message, never a member's; the shell's, never a story's)
    } else if (m.k === 'q.reload') { reloadIn(m.v, m.by);   // Update the room: this device reloads in its turn (v136)
    } else if (m.k === 'q.frame') { R.asked(m.v, m.by);   // someone's Re-align: the room's frame written into the space again
    } else if (m.k === 'q.check') { checkIn(m.v, m.by);   // someone's Touch the spot: where their room puts the spot
    } else if (m.k === 'q.ask') { askIn(m.v, m.by);   // a page asks one headset to check by eye or to line up again (L1)
    } else if (m.k.startsWith('e.')) {
      const L = sesSt(), v = m.v || {};   // (the station's session: an All stories circle in sync mode shares its effects)
      if (v.type === MSH.type) { menuIn(m.k.slice(2), v.data, m.by); return; }   // (someone's menu shown to their circle: the shell's)
      if (!v.q) log('effect in', { st: m.k.slice(2), type: v.type, by: m.by });
      if (L && m.k === 'e.' + L.id && C.ready && L.story === HOST.curKey && C.hook && C.hook.effect) {
        if (!effOK(L, v)) return;   // (another copy's state version: its data may mean something else here)
        try { C.hook.effect(v.type, v.data, m.by); } catch (e) { log('effect failed', { e: e.message }); if (HOST.storyFault) HOST.storyFault('collab.effect', e); }   // (by: who sent it, as the relay says)
      }
    }
  }
  // a one-shot effect the story caused here (a falcon sent, crumbs spilled): the others at the station play it too.
  // quiet: one sent often (where the flock is, twice a second), kept out of the log on both sides.
  // (the second modularity review's row 7, plan row MR2) Its envelope carries the story's state version, sv (COLLAB_V, as
  // svHere reads it from the story's last state()): two copies of a story can be at one station (a package changes on its
  // own), and an effect's data means the same only within one version (a story whose effects change shape raises COLLAB_V,
  // tools/packages/AUTHORING.md). Sent only above 0, so a story at version 0 sends the same bytes as before (a copy of
  // networks-v397 or older hears it as ever); no FORMAT: e.<station> is ephemeral, and the room's keys keep their shape. A story
  // whose state() cannot give its version now (it threw) sends nothing: sent as 0, every copy at 1 or above would drop it
  // and blame the version (said once in the log, as a drop is)
  function effect(type, data, quiet) {
    const L = sesSt();
    if (!L || L.story !== HOST.curKey || !C.code) return false;
    const sv = svHere(L.story);
    if (sv === null && C.hook && C.hook.state) { effSay('out|' + L.id + '|' + L.story, 'effects not sent', { st: L.id, story: L.story, type, why: 'its state version cannot be read (state() threw)' }); return false; }
    if (!quiet) log('effect out', { st: L.id, type });
    return fx('e.' + L.id, Object.assign({ type, data: data === undefined ? null : data }, sv ? { sv } : {}, quiet ? { q: 1 } : {}));
  }
  // an effect heard: played only when its version is this copy's (none is 0; a copy that cannot read its own, a state()
  // that threw, takes 0). Another version, newer or older, is dropped, as a room's state of another version is never
  // applied (svCmp, part 06): said once in the log for each station, story and pair of versions, never once an effect
  // (EFX.said is kept for the page's life, at most 50 lines: a mismatch seen again after leaving the station and coming
  // back is not said again)
  const EFX = { said: new Set() };
  const effSay = (k, ev, o) => { if (EFX.said.has(k)) return; if (EFX.said.size > 50) EFX.said.clear(); EFX.said.add(k); log(ev, o); };
  function effOK(L, v) {
    const theirs = svInt(v.sv), h = svHere(L.story), mine = h === null ? 0 : h;
    if (theirs === mine) return true;
    effSay(L.id + '|' + L.story + '|' + theirs + '|' + mine, 'effects dropped', { st: L.id, story: L.story, theirs, mine, type: v.type, why: theirs > mine ? 'newer' : 'older' });
    return false;
  }

  // ------------------------------------------------------------ stations --
  // a station's entry in C.st from its record (null: not shown)
  function stEntry(id, v) {
    if (!v || typeof v !== 'object' || !meta(v.story)) return null;
    // (the shell's own kinds: the lobby shows only itself; an All stories circle its cards or a story of the list)
    const kd = v.kind === LOBBY_ST || v.story === LOBBY_ST ? LOBBY_ST : v.kind === ALL || v.story === ALL ? ALL : '';
    if (kd === LOBBY_ST ? v.story !== LOBBY_ST : kd === ALL ? v.story !== ALL && KINDS[v.story] : false) return null;
    // (a studio circle made for a scene by Add's scene entries is marked so in its record, sc: never the room's plain one)
    return Object.assign({ id, story: v.story, x: +v.x || 0, z: +v.z || 0, yaw: +v.yaw || 0 }, kd ? { kind: kd } : {}, kd === ALL ? { sync: v.sync === true, arc: v.arc === true } : {},
      !kd && v.sc === true && (HOST.page(v.story) || {}).many ? { sc: true } : {}, kd !== LOBBY_ST && ASKS.includes(v.ask) ? { ask: v.ask } : {});
  }
  // v222: a circle carried (15 writes a second) changes only where stations stand: their entries are swapped in place
  // (the list's order, the live station and its session cannot change with x, z and yaw); anything else: false, and the
  // list is built again
  const ST_POS = new Set(['x', 'z', 'yaw']);
  function stationsMoved(keys) {
    const sw = [];
    for (const k of keys) {
      const m = ST_RE.exec(k);
      if (!m) continue;
      const o = C.stById.get(m[1]), e = o && stEntry(m[1], val(k)), i = e ? C.st.indexOf(o) : -1;
      if (i < 0) return false;
      const ko = Object.keys(o), ke = Object.keys(e);
      if (ko.length !== ke.length || ke.some(f => !ST_POS.has(f) && e[f] !== o[f])) return false;
      sw.push([i, e]);
    }
    for (const [i, e] of sw) { C.st[i] = e; C.stById.set(e.id, e); }
    return true;
  }
  function stationsChanged() {
    const out = [];
    for (const k of new Set([...C.keys.keys(), ...C.pending.keys()])) {
      const m = ST_RE.exec(k), e = m && stEntry(m[1], val(k));
      if (e) out.push(e);
    }
    // (the pages that are not stories after the stories, in their list's order: the studio's; then the
    // All stories circles and the lobby)
    const extra = k => { const e = (self.STORY_EXTRA || []).findIndex(x => x && x.key === k); return e < 0 || e > 8 ? 0.9 : e / 10; };
    // (the Experiments set's stories after the main set's: HOST.stories)
    const SL = HOST.stories(), order = s => { if (s.kind) return SL.length + (s.kind === ALL ? 1 : 2); const i = SL.findIndex(x => x.key === s.story); return i < 0 ? SL.length + extra(s.story) : i; };
    out.sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
    C.st = out; C.stById = new Map(out.map(s => [s.id, s]));
    // a station that is missing for a moment (a relay restart: the room comes back empty, then refilled) stays
    // chosen here; while it is missing it is simply not live
    for (const f of ['zone', 'cand']) if (C[f] && !C.stById.has(C[f])) C[f] = '';
    // someone gave the live station another story: it changes here too
    const L = liveSt();
    if (L && L.story !== HOST.curKey && (C.mine === L.id || C.follow === L.id)) goTo(L);
    // the live station's story or its session changed with the story already here (an All stories circle given the story
    // on show, or its switch turned): the room's clock and state apply at once, as on arriving
    const S = sesSt(), ls = L ? [L.id, L.story, S.id].join('|') : '';
    if (ls !== C.liveSig) {
      const was = C.liveSig.split('|');
      C.liveSig = ls;
      // (an All stories circle whose linked circle went, was removed or given another story: its own keys go on from where
      // the story is here, so the people at it stay together; each of them may write it, the same values)
      if (L && L.kind === ALL && S.id === L.id && was[0] === L.id && was[1] === L.story && was[2] && was[2] !== L.id && !playOf(L) &&
        C.ready && C.hook && C.hook.APP && HOST.curKey === L.story && (C.mine === L.id || C.follow === L.id)) {
        const A = C.hook.APP, playing = A.mode === 'story' && !!A.playing, pairs = [[kPlay(L.id), { mode: A.mode, t: r3(A.t), playing, at: playing ? Math.round(now()) : 0 }]];
        try { const x = C.hook.state ? C.hook.state() : null; if (x !== undefined && x !== null) pairs.push([kX(L.id), x]); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.state', e); }
        publish(pairs, true);
        log('all stories alone again', { st: L.id, was: was[2] });
      }
      pageCards();
      if (synced(S) && C.ready) { clockApply(true); stateApply(); PL.id = ''; VW.id = ''; }
    }
  }
  // The session a station runs (whose keys hold its clock, explore state, view, scene place, panel, panels and lock, and
  // its effects): the station's own, or for an All stories circle with its switch on (sync: "With the room's circles"),
  // the room's circle of the story picked there (not another All stories circle; the first by id), so the people at both
  // circles see the same moment and what one changes the others see. The people at the All stories circle still stand
  // at its own spot (their rig, the sound zone, their presence's station)
  function sessOf(s) {
    if (!s || s.kind !== ALL || !s.sync || !runs(s)) return s;
    // (C.st: by the list's order, then by id; v329: the studio the room's plain studio circle, never one made for a scene)
    const O = (HOST.page(s.story) || {}).many ? pageOne(s.story) : C.st.find(o => !o.kind && o.story === s.story);
    return O ? Object.assign({}, s, { id: O.id, at: s.id }) : s;
  }
  const sesSt = () => sessOf(liveSt());
  // a page following an All stories circle: its Stories screen while the circle shows its cards (a pick there is the
  // circle's), closed again once a story is picked
  function pageCards() {
    if (HOST.session) { C.cardsOpen = false; return; }
    const L = liveSt(), on = !!(L && C.follow === L.id && L.kind === ALL && !runs(L));
    if (on && !C.cardsOpen) { C.cardsOpen = true; log('cards', { st: L.id }); HOST.openPicker(); }
    else if (!on && C.cardsOpen) { C.cardsOpen = false; HOST.closePicker(); }
  }
  // the room asks for a story here (HOST.go): remembered, so HOST.start can tell it from a person's own choice
  function goTo(s) {
    if (!runs(s) || HOST.curKey === s.story) return;   // (an All stories circle's cards and the lobby run nothing)
    log('switch', { st: s.id, story: s.story });
    C.going.set(s.story, C.goAt = performance.now());
    HOST.go(s.story);
  }
  // HOST.start is about to run a story: one the person picked themselves (the Stories screen, a headset's
  // menu) takes them away from their station, which stops following it here. Not a story whose load was under way when the
  // room asked for another, which waits behind it (HOST.queued, a story the room asked for: a page's first story still
  // loading as it follows a circle, 8 December 2026): that one runs next, at the station; dropping it here left the page
  // in the circle's story without the circle (collab --smallworld's and --datanet's late page, and --follow's own check)
  function starting(key) {
    const boot = !!C.boot && C.boot === key, asked = C.going.has(key) || boot, t = performance.now(), behind = !asked && !!HOST.queued && HOST.queued !== key && C.going.has(HOST.queued);
    C.boot = '';   // (the boot's first story, or anything after it: the next start is a person's or the room's again)
    C.going.delete(key);
    for (const [k, at] of C.going) if (t - at > 60000) C.going.delete(k);
    const L = liveSt();
    if (behind) log('story before the room\'s', { story: key, next: HOST.queued, st: L ? L.id : '' });
    else if (!asked && L && L.story !== key && (C.mine === L.id || C.follow === L.id || C.live === L.id)) {
      log('own story', { story: key, st: L.id });
      if (L.arc) C.arcOff = C.code + '|' + L.id;   // (the room's arc: not followed again by itself)
      C.follow = ''; C.mine = ''; C.live = ''; C.picked = false; C.liveSig = ''; C.cardsOpen = false;
      changed();
    }
    // (following a person not yet at a station: a story picked by hand stops it too)
    if (!asked && !behind && C.who && key !== HOST.curKey) whoStop('own story');
    return adopt(key);
  }
  // back to the lobby: this headset's live station ends (no story: away, the room as before any circle). Walking into a
  // Back to the lobby circle (st: its id), or the menu's Back to the lobby (v142; the owner, 13 November 2026: "add a
  // back to the lobby button in the menu"), which needs no such circle in the room
  function toLobby(st) {
    if (sameHolds('lobby')) return;   // (Everyone into one story: nobody leaves it by themselves)
    log('lobby', { st: st || 'menu', was: C.live });
    C.mine = ''; C.live = ''; C.picked = false; VW.id = '';
    // the story loaded hears it (the studio forgets what this headset has seen there: its cubes start afresh), and this
    // headset's own narration in the room goes: the room's again (v124)
    try { if (HOST.cur && typeof HOST.cur.lobby === 'function') HOST.cur.lobby(); } catch (e) { log('lobby hook failed', { e: e && e.message }); if (HOST.storyFault) HOST.storyFault('lobby', e); }
    if (HOST.xr && HOST.xr.voiceDrop) HOST.xr.voiceDrop('lobby');
    changed();
  }
  // make a station yours (walking into its circle in a headset, Follow on a page, or the station of a person this page
  // follows: 'person'): its story runs live here
  function choose(id, how) {
    const s = C.stById.get(id);
    if (!s) return;
    // ('arc': the room's arc, taken without walking in or following by hand: arcStep; 'same': Everyone into one story's
    // circle, sameStep, likewise)
    const fol = how === 'follow' || how === 'person' || ((how === 'arc' || how === 'same') && (!HOST.session || CAM.on));   // (a camera follows, as a page)
    // Back to the lobby: walking into it ends the headset's station (no story: away, the room as before any circle);
    // never a station of its own, so nothing follows it
    if (s.kind === LOBBY_ST) {
      if (how !== 'walk') return;
      toLobby(id);
      return;
    }
    if (how !== 'person' && how !== 'arc') { C.whoLeft = ''; if (C.who) whoStop(how === 'follow' ? 'a station followed by hand' : how); }
    C.mine = id; C.live = id; C.picked = how === 'pick';
    C.arcd = how === 'arc' || how === 'same' ? id : '';   // (taken without walking in: its ring shows while you stand outside it)
    if (how === 'follow') C.arcOff = '';
    VW.id = '';   // (the room's view is taken again on arriving: one turned here while away is not the room's)
    if (fol) C.follow = id;
    log('station', { st: id, story: s.story, how });
    // following from a page shows the station: its Stories screen closes (while it shows, the pump stands still); an All
    // stories circle's cards open it again just below (pageCards: not taken for open already)
    if (fol) { HOST.closePicker(); C.cardsOpen = false; }
    C.liveSig = [s.id, s.story, sesSt().id].join('|');
    pageCards();
    if (runs(s) && HOST.curKey !== s.story) goTo(s);
    else if (C.ready) { clockApply(true); stateApply(); PL.id = ''; }
    changed();
  }
  // A story picked at an All stories circle (its cards, on a headset there or on a page following it; the page's dialog):
  // the circle's pick, for everyone there. Its story, and with its own keys (Own stories, or no circle of that story in
  // the room) its clock from the start, playing, in the same batch (the relay drops the circle's other keys as its story
  // changes), so every headset and page there switches to it from its start, as a story starts in single player. In sync
  // mode with a circle of that story, only its story: it joins that circle's session (never restarts its clock). 'all':
  // back to its cards
  // (v329: the studio too, a page that is not a story, picked from the Experiments set's Studio card there: it opens at that
  // circle as a story does, at its start, which for the studio is explore with nothing playing (startClock), as at a studio
  // circle; before, HOST.start went on and the person was taken out of the circle: the owner, 8 December 2026, headset
  // Barbara: "it throws me out of the all-stories circle even". v329 too: the presser's own pick waits at 0, paused, until
  // its own copy has loaded (pickPlay, holdStep)
  // The clock a story picked at a circle starts with (v329, FORMAT networks-71; the owner, 8 December 2026, headset Emmy, the
  // dive at an All stories circle: "It looks like stories start before they actually load it in the current version, which
  // means this story was actually at 0.11 instead of 0.0 when I actually loaded into it"). The presser (mine: it opens the
  // story itself, at that circle) writes it held: at 0, paused, with hold { by, at }, unless its copy is loaded already; its
  // holdStep starts it from 0, playing, once its own copy has loaded (HOST.curKey, the story's hooks attached and its frame
  // loop given: HOST.loading.built). Every other device there waits at 0 meanwhile (clockApply: paused), and one that
  // loads later joins at the room's time, as ever. Never held for ever: the presser starts it HOLD_MS after the pick
  // whatever its load does; one that left or fell silent, the other devices one by one (by id, HOLD_ANY apart) after
  // HOLD_MS + HOLD_ANY, so twenty headsets write it once or twice, not twenty times. A camera never holds (it writes nothing,
  // publish, and its holdStep starts nothing)
  const PKH = { ms: 30000, any: 3000 };   // (HOLD_MS, HOLD_ANY: the pick's hold; tests shorten them: HOST.collab.holdMs)
  const storyBuilt = () => !HOST.loading || !HOST.loading.built || !!HOST.loading.built();
  function pickPlay(key, mine) {
    const at = Math.round(now());
    if (mine && !CAM.on && !(HOST.curKey === key && C.ready && storyBuilt())) return { mode: 'story', t: 0, playing: false, at: 0, hold: { by: C.id, at } };
    return { mode: 'story', t: 0, playing: true, at };
  }
  const holdOf = P => (P && P.mode === 'story' && !P.playing && P.hold && typeof P.hold === 'object' && typeof P.hold.by === 'string' && Number.isFinite(P.hold.at) ? P.hold : null);
  // from the pump: every station's held clock, started when it is this device's to start
  function holdStep() {
    if (!C.welcomed || CAM.on) return;
    const t = now();
    for (const s of C.st) {
      if (!runs(s) || C.pending.has(kPlay(s.id))) continue;
      const P = playOf(s), h = holdOf(P);
      if (!h) continue;
      const age = t - h.at, mine = h.by === C.id;
      let why = '';
      if (mine && HOST.curKey === s.story && !HOST.busy && C.ready && storyBuilt()) why = 'loaded';
      else if (mine && age > PKH.ms) why = 'time';
      else if (!mine && age > PKH.ms) {
        // (the others in id order after the presser's own turn, cameras and the output page left out, as they write nothing)
        const ids = C.members.filter(m => m.kind !== 'cam' && !m.out && m.id !== h.by).map(m => m.id).sort(), k = ids.indexOf(C.id);
        if (k >= 0 && age > PKH.ms + PKH.any * (k + 1)) why = 'time, the presser silent';
      }
      if (!why) continue;
      log('clock held: start', { st: s.id, why, ms: Math.round(age) });
      publish([[kPlay(s.id), { mode: 'story', t: 0, playing: true, at: Math.round(now()) }]], true);
      const L = sesSt();
      if (L && L.id === s.id && synced(L)) clockApply(true);   // (this device's own copy too: the five-a-second check leaves a pause alone)
    }
  }
  const pickable = key => HOST.stories().some(m => m.key === key) || (!!(HOST.page(key) || {}).pick && !!meta(key) && !meta(key).unknown);
  function allPickAt(id, key) {
    const s = C.stById.get(id), cur = s && val('st.' + id);
    if (!C.code || !s || s.kind !== ALL || !cur || (key !== ALL && !pickable(key))) return false;
    const N = sameNow();
    if (N && N.s.id === id && key !== N.v.story) { sameSay('pick'); return false; }   // (Everyone into one story: its circle keeps its story)
    if (key !== ALL && soffHas(key)) { soffSay('pick', key); return false; }   // (AC: switched off at this room's circles)
    const v = Object.assign({}, bare(cur), { story: key, kind: ALL, sync: s.sync === true }), next = Object.assign({}, s, { story: key });
    delete v.ts; delete v.h;
    const pairs = [['st.' + id, v]];
    if (key !== ALL && sessOf(next).id === id) pairs.push([kPlay(id), (HOST.page(key) || {}).pick ? startClock(key) : pickPlay(key, C.mine === id || C.follow === id)]);
    log('all stories', { st: id, story: key, sync: v.sync });
    publish(pairs, true);
    changed();
    return true;
  }
  // HOST.start asks first: a person's story at an All stories circle (a card, the page's Stories screen) is its pick; a
  // story the room asked for (goTo), the one it runs already, or no such circle here: false, and HOST.start goes on
  function allPick(key) {
    // (the page's own first story, index.html's boot: once the room has given this page a station or a person to follow, it is
    // not started, the room's choice stands; before that it goes on as no one's pick, never this circle's: starting)
    if (C.boot && C.boot === key) {
      if (!(C.follow || C.live || C.mine || C.who)) return false;
      log('boot story dropped', { story: key, st: C.follow || C.live || C.mine });
      C.boot = '';
      return true;
    }
    // (Everyone into one story: a headset starts no story of its own, nor a page at its circle, but the one its circle runs;
    // a request of the room's that the circle no longer runs, C.going, is dropped quietly: it put its story back meanwhile)
    const N = sameNow();
    if (N && key !== N.s.story && ((HOST.session && !CAM.on) || C.follow === N.s.id)) { if (C.going.has(key)) C.going.delete(key); else sameSay('own story'); return true; }
    const L = liveSt();
    // (the room only ever asks for the circle's own story, so L.story === key covers its switches: an older request that
    // never ran, C.going, must not turn a person's pick into this device's alone)
    if (!L || L.kind !== ALL || L.story === key || (C.mine !== L.id && C.follow !== L.id) || !pickable(key)) return false;
    // (AC: a story switched off at this room's circles, its card stale: refused there, never this device's own story instead)
    if (soffHas(key)) { soffSay('own story', key); return true; }
    return allPickAt(L.id, key);
  }
  // the switch (Own stories, or With the room's circles): never refused by either lock. Turned off with a story running in
  // a linked session, the circle's own clock and explore state start where that session is, so the story goes on
  function setAllSync(id, on) {
    const s = C.stById.get(id), cur = s && val('st.' + id);
    if (!C.code || !s || s.kind !== ALL || !cur) return false;
    const v = Object.assign({}, bare(cur), { sync: !!on }), pairs = [['st.' + id, v]], O = sessOf(s);
    delete v.ts; delete v.h;
    if (!on && O.id !== id) {
      const P = playOf(O), x = val(kX(O.id));
      if (P) pairs.push([kPlay(id), { mode: P.mode, t: r3(expected(P)), playing: !!P.playing, at: P.playing ? Math.round(now()) : 0 }]);
      if (x !== undefined && x !== null) pairs.push([kX(id), x]);
      // (and where its scene, panel and view are, its panels and its lock, so nothing jumps as it goes on alone; what the
      // other circle does not have, the circle's own earlier values, goes)
      for (const k of [kPlace, kPanel, kView, kUi]) {
        const w = val(k(O.id)), own = val(k(id));
        if (w !== undefined && w !== null && typeof w === 'object') { const c = Object.assign({}, w, 'story' in w ? { story: s.story } : {}); delete c.ts; delete c.h; pairs.push([k(id), c]); }
        else if (own !== undefined && own !== null) pairs.push([k(id), null]);
      }
    }
    log('all stories sync', { st: id, on: !!on });
    publish(pairs, true);
    changed();
    return true;
  }
  // Everyone into one story (the owner, 7 December 2026: "i have for example 20 headsets in one physical room and i want to
  // put them all in the same story as if they clicked the card and entered it", "put in developer menu so not everyone can
  // access it easily", "locked until i release and the other rooms cards are not even visible during that"). The room's key
  // same ({ on, st, story, by, at }, FORMAT networks-69), written only by a device in developer mode (the Debug tab's page of
  // a full menu, the Shared dialog's row) and never refused by either lock. On: the room's All stories circle (the arc, else
  // all01, else the first; with none, one made where a page makes the arc, in the same batch) gets the story, from its start,
  // playing, on its own keys (its switch off), as a pick there; every headset in the room takes that circle as its live
  // station at once, wherever it is, and keeps it (sameStep, from the pump and every headset frame: late joiners, a reload
  // and a relay restart too); a page follows it once for each write (it may follow another station by hand after). While on,
  // walking into a circle does nothing (zoneStep), and Back to all stories, the Stories button, Go in, the lobby, Leave the
  // circle, another story picked at that circle (allPickAt), a story started by hand in a headset (allPick) and removing the
  // circle are refused with a notice; nothing of the other circles is drawn in a headset (hidingOthers). The story's own
  // play, pause and explore are as ever. Release writes on: false: everything as before, people staying at that circle
  const HERD = { took: '', pick: '', pg: 'main', fix: '', pres: false }, HERD_T = 'Everyone is in one story', HERD_X = 'Everyone is in this story until the host releases it.';
  function sameKey() { const v = val('same'); return v && typeof v === 'object' && v.on === true && typeof v.st === 'string' && typeof v.story === 'string' ? v : null; }
  // on, and its circle in the room ({ v: the key, s: the circle }), or null
  function sameNow() { const v = C.code ? sameKey() : null, s = v && C.stById.get(v.st); return s && s.kind === ALL ? { v, s } : null; }
  const sameCircle = () => arcSt() || [C.stById.get(ARC.id)].find(s => s && s.kind === ALL) || C.st.find(s => s.kind === ALL) || null;
  // (o.pres, plan row PR: presenter mode with it, true on with this device presenting, false off; without it presenter mode
  // stays as it is while one story holds already, and one left on from before goes)
  function sameSet(key, o) {
    if (!C.code || !devOn() || !HOST.stories().some(m => m.key === key)) return false;
    const s = sameCircle(), cur = s && s.kind === ALL ? val('st.' + s.id) : null, at = Math.round(now()), pairs = [];
    let id = s && s.kind === ALL ? s.id : '';
    if (id && cur && typeof cur === 'object') { const v = Object.assign({}, bare(cur), { story: key, kind: ALL, sync: false }); delete v.ts; delete v.h; pairs.push(['st.' + id, v]); }
    else {   // (none in the room: one where a page makes the room's arc, the arc itself when the room has no circle)
      id = C.stById.has(ARC.id) ? 'all' + rid(5) : ARC.id;
      const arc = !C.st.length;
      pairs.push(['st.' + id, { story: key, kind: ALL, sync: false, arc, x: 0, z: 0, yaw: 0 }]);
      if (val('allp') === undefined) pairs.push(['allp', Object.assign({ by: C.id, at }, arc ? { pg: 1 } : {})]);
    }
    const pk = presKey(), pw = o && typeof o.pres === 'boolean' ? o.pres : sameKey() ? null : false;
    pairs.push([kPlay(id), pickPlay(key, !OUT.on)], ['same', { on: true, st: id, story: key, by: C.id, at }]);   // (v329: held until this device's own copy has loaded)
    if (pw === true || (pw === false && pk)) pairs.push(['pres', presVal(pw, pw ? C.id : pk.id)]);
    log('one story', { on: true, st: id, story: key, pres: pw === null ? (pk ? 'kept' : 'off') : pw ? 'on' : 'off' });
    publish(pairs, true);
    changed();
    return true;
  }
  function sameRelease() {
    const v = sameKey();
    if (!C.code || !devOn() || !v) return false;
    const pk = presKey();   // (presenter mode ends with it, in the same batch)
    publish([['same', Object.assign({}, v, { on: false, by: C.id, at: Math.round(now()) })]].concat(pk ? [['pres', presVal(false, pk.id)]] : []));
    log('one story', { on: false, st: v.st, pres: pk ? 'off' : '' });
    changed();
    return true;
  }
  // from the pump and every headset frame: a headset at the circle whatever it did (a camera and a page: followed once a write)
  function sameStep() {
    presStep();   // (presenter mode: its notices and a presenter's page back after a reload, whether one story holds or not)
    const N = sameNow();
    if (!N) return;
    const s = N.s;
    // (its circle's story changed by another way meanwhile, not allPickAt, which refuses it: the device that set it puts it
    // back, from its start, once for each change; while that device is away the circle's story is followed as it is)
    if (s.story === N.v.story) HERD.fix = ''; else if (N.v.by === C.id) sameFix(N);
    if (ASK.id && ASK.id !== s.id) askClose('one story');
    if (HOST.session && !CAM.on) {
      if (R.session && C.live !== s.id) { log('one story: here', { st: s.id, was: C.live }); C.zone = s.id; C.cand = ''; choose(s.id, 'same'); }
      return;
    }
    const sig = C.code + '|' + s.id + '|' + N.v.at;
    if (HERD.took !== sig) { HERD.took = sig; if (C.follow !== s.id) choose(s.id, 'same'); }
  }
  function sameFix(N) {
    const id = N.s.id, cur = val('st.' + id), sig = C.code + '|' + id + '|' + N.s.story + '|' + N.v.at;
    if (HERD.fix === sig || C.pending.has('st.' + id) || !cur || typeof cur !== 'object' || !HOST.stories().some(m => m.key === N.v.story)) return;
    HERD.fix = sig;
    const v = Object.assign({}, bare(cur), { story: N.v.story, kind: ALL, sync: false });
    delete v.ts; delete v.h;
    log('one story: put back', { st: id, was: N.s.story, story: N.v.story });
    publish([['st.' + id, v], [kPlay(id), pickPlay(N.v.story, !OUT.on)]], true);
    changed();
  }
  // refused while it is on: a notice in a headset, the toast on a page
  function sameSay(what) {
    log('one story: refused', { what });
    if (HOST.session && !CAM.on) notice(HERD_T, HERD_X, 3500); else toastSay(HERD_X, 4000, HERD_T);
  }
  // a headset leaving the story by itself (the lobby, Go in): refused while it is on
  function sameHolds(what) { if (!HOST.session || CAM.on || !sameNow()) return false; sameSay(what); return true; }

