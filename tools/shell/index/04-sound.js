// ------------------------------------------------------------------ settings --
// HOST.settings: the shell's headset settings, one table (the modularity and code review, plan row MR, row 9;
// docs/agents/shell.md, "Settings (HOST.settings)"). Each true setting is declared once, beside its owner, with def(): its
// name (key), its localStorage key (store, the words unchanged since before the table, so installed devices, the bench's
// put-back and the tests' keys set before a page loads keep working), its default (def: a value, or a function where it
// depends on the device), kind ('bool': the words on and off, null for a removed key; 'pick': one of values; 'num': min
// to max, round, clamp; 'json'; 'text'; parse(word) and word(value) where the words are the owner's own), scope ('device',
// 'room': a shared room's look or a station's for everyone there, 'ownOverRoom': this device's own over the room's
// default), link (the address's word that sets it, or false) and get and set (the owner's getter and setter, whose
// names stay). The owners keep their values in memory (labels() and their like are read a dozen times a frame); only
// their read at boot (load) and their write on a change (save) come here. One try/catch for storage: a blocked storage
// reads nothing and drops a write; raw() and put() for the remembered keys and test switches that are no settings (null
// or '' removes; put(k, v, true) keeps a copy for this page, read first, for when storage is blocked). Not here: the
// three.js chooser (it reads threeRev before HOST exists), the stories' language keys, the studio's store, output.js,
// the bench and the developer tools' own switches. The room's reset (shared.js, SETTINGS_DEFAULTS) names every def's
// store key in one row, or in SETTINGS_SKIP (anchors, the copy of three.js); tools/shell/test-settings.mjs checks both
HOST.settings = (function () {
  const DEFS = new Map(), STORES = new Map(), MEM = new Map();
  function raw(store) { if (MEM.has(store)) return MEM.get(store); try { return localStorage.getItem(store); } catch (e) { return null; } }
  function put(store, v, mem) {
    const gone = v === null || v === undefined || v === '';
    if (mem) { if (gone) MEM.delete(store); else MEM.set(store, String(v)); }
    try { if (gone) localStorage.removeItem(store); else localStorage.setItem(store, String(v)); return true; } catch (e) { return false; /* storage blocked */ }
  }
  const spec = key => { const d = DEFS.get(key); if (!d) throw new Error('HOST.settings: no setting ' + key); return d; };
  const dflt = d => (typeof d.def === 'function' ? (() => { try { return d.def(); } catch (e) { return null; } })() : d.def);
  // a stored word as the setting's value: the default unless it is a word the setting writes
  function decode(d, w) {
    if (d.parse) { let v; try { v = w === null ? undefined : d.parse(w); } catch (e) { v = undefined; } return v === undefined ? dflt(d) : v; }
    if (d.kind === 'bool') return d.on !== null && w === d.on ? true : d.off !== null && w === d.off ? false : dflt(d);
    if (d.kind === 'pick') return d.values.includes(w) ? w : dflt(d);
    if (d.kind === 'text') return w === null ? dflt(d) : w;
    if (d.kind === 'num') {
      const x = w === null || w === '' ? NaN : d.round ? Math.round(+w) : parseFloat(w);
      return !Number.isFinite(x) ? dflt(d) : d.clamp ? Math.min(d.max, Math.max(d.min, x)) : x >= d.min && x <= d.max ? x : dflt(d);
    }
    if (d.kind === 'json') { if (w === null) return dflt(d); try { const v = JSON.parse(w); return v === null ? dflt(d) : v; } catch (e) { return dflt(d); } }
    return dflt(d);
  }
  // a value as its word (null: the key removed)
  function encode(d, v) {
    if (v === null || v === undefined) return null;
    if (d.word) return d.word(v);
    if (d.kind === 'bool') return v ? d.on : d.off;
    if (d.kind === 'json') return JSON.stringify(v);
    return String(v);
  }
  return {
    def(s) {
      if (!s || !s.key || !s.store || DEFS.has(s.key) || STORES.has(s.store)) throw new Error('HOST.settings: a setting declared twice, or without its key: ' + (s && (s.key || s.store)));
      const d = Object.assign({ kind: 'text', on: null, off: null, scope: 'device', link: false }, s);
      DEFS.set(d.key, d); STORES.set(d.store, d);
      return d;
    },
    load: key => { const d = spec(key); return decode(d, raw(d.store)); },
    save(key, v) { const d = spec(key); return put(d.store, encode(d, v), d.mem); },
    raw, put,
    byDefault: key => dflt(spec(key)),
    get(key) { const d = spec(key); return d.get ? d.get() : decode(d, raw(d.store)); },
    set(key, v) { const d = spec(key); return d.set ? d.set(v) : put(d.store, encode(d, v), d.mem); },
    has: key => DEFS.has(key),
    // every def ({ key, store, def (the default now), kind, on, off, values, min, max, scope, link, value, stored }): for the
    // reset's check, the tests and the Debug tab
    list: () => [...DEFS.values()].map(d => {
      let value; try { value = d.get ? d.get() : decode(d, raw(d.store)); } catch (e) { value = null; }
      return { key: d.key, store: d.store, def: dflt(d), kind: d.kind, on: d.on, off: d.off, values: d.values ? d.values.slice() : null, min: d.min, max: d.max, scope: d.scope, link: d.link, value, stored: raw(d.store) };
    }),
  };
})();
// the settings of two shell modules loaded later (sfx.js, occlusion.js), declared here so list() is the same before they
// load: their values and setters stay theirs, the stored word until then
HOST.settings.def({ key: 'volume', store: 'sfxVolume', def: 0.75, kind: 'num', min: 0, max: 1, clamp: true, word: v => String(Math.round(v * 100) / 100),
  get: () => (HOST.sfx && HOST.sfx.volume ? HOST.sfx.volume() : HOST.settings.load('volume')), set: v => (HOST.sfx && HOST.sfx.setVolume ? HOST.sfx.setVolume(v) : HOST.settings.save('volume', v)) });
HOST.settings.def({ key: 'occl', store: 'xrOccl', def: 'depth', kind: 'pick', values: ['both', 'room', 'depth', 'off'], link: 'occl',
  get: () => (HOST.occlusion && HOST.occlusion.own ? HOST.occlusion.own() : HOST.settings.load('occl')), set: v => (HOST.occlusion && HOST.occlusion.set ? HOST.occlusion.set(v) : HOST.settings.save('occl', v)) });
HOST.settings.def({ key: 'occlSmooth', store: 'xrOcclSmooth', def: true, kind: 'bool', on: 'on', off: 'off', link: 'occlsmooth',
  get: () => (HOST.occlusion && HOST.occlusion.smooth ? HOST.occlusion.smooth() : HOST.settings.load('occlSmooth')), set: v => (HOST.occlusion && HOST.occlusion.setSmooth ? HOST.occlusion.setSmooth(v) : HOST.settings.save('occlSmooth', !!v)) });
// ------------------------------------------------------------------ sound --
// One sound system for the whole app, owned by the shell; stories only say what should play.
// Browsers start sound only after a tap or click, and the first one anywhere (Enter VR is
// one) unlocks two engines for the life of the page:
//  - Web Audio (first choice): one AudioContext, never closed. While a headset session runs it
//    plays an inaudible hum, so its output never goes idle: browsers swap a silent output for a
//    dummy one after a while, and opening the real one again inside a headset (Meta Quest) can
//    fail. This is how it worked when the narration started right at Enter VR.
//  - an <audio> element (fallback): plays the same bytes from memory (a blob URL, so it needs
//    no decoding, no AudioContext, no network and no service worker); it also plays while
//    Web Audio is still decoding the file.
// A watchdog checks once a second that the engine in use really runs (state, clock), reopens
// a stuck Web Audio output, and moves to the <audio> element when Web Audio reports device
// errors, stalls, will not start after a tap or cannot decode the file. Sound check (on the
// Stories screen, page and headset) shows what happens, plays test beeps and can pick an engine.
// Stories: AUD = HOST.audio.narration(url, { ready, error }); AUD.sync(playing, t) and
// t = AUD.follow(t) every frame; AUD.seeked() after a jump; AUD.label(), AUD.on() for panels.
// A headset session runs (VR or AR, on any device: a Quest, a phone's AR): the sound's defaults there are the
// session's own (HOST.audio's mute, HOST.xr's narration), kept apart from the page's
HOST.inXR = () => !!HOST.session || !!(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting);
HOST.audio = (function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  const S = HOST.settings;
  // the Sound button's two mutes (the page's, a headset session's) and the engine chosen in Sound check, this device's own
  S.def({ key: 'pageMute', store: 'narrationMuted3', def: true, kind: 'bool', on: '1', off: '0', link: 'sound', get: () => A.pmuted, set: v => muteSet(false, v) });
  S.def({ key: 'xrMute', store: 'xrMuted', def: false, kind: 'bool', on: '1', off: '0', link: 'sound', get: () => A.xmuted, set: v => muteSet(true, v) });
  S.def({ key: 'engine', store: 'soundEngine', def: 'auto', kind: 'pick', values: ['auto', 'webaudio', 'media'], get: () => A.pref, set: v => { if (v !== A.pref) setEngine(v); } });
  const A = {
    ctx: null, gain: null, hum: null, el: null, elFor: '', elBlob: '', primed: false, priming: false, starting: false, blocked: '', blockedAt: 0,
    // the mute (the Sound button: this device's quick mute of everything), one for the page and one for a headset session
    // (the owner, 8 November 2026: "On mobile and desktop default to no sounds and no narration until manually enabled, in
    // ar and vr default to sounds but no narration"). The page's (pmuted) is on until this device turns the sound on
    // (v109's "Default to sound off in all modes", kept for pages; a new key then, so every device started muted once:
    // narrationMuted saved a mute when "Play sound" was pressed in the headset; narrationMuted2, sound on by default). A
    // session's (xmuted, v124) is off until it is turned off there (the menu's Sound row), kept as xrMuted; the narration is
    // off by default all the same, in a session and (v404) on a page (HOST.xr.voice)
    pmuted: S.load('pageMute'), xmuted: S.load('xrMute'), pref: S.load('engine'), bad: { webaudio: '', media: '' },
    cur: null, session: null, files: new Map(), mediaOn: false, tapped: false, tapAt: -1e9, lastTap: '', ranAt: -1e9,
    tryAt: 0, tryWhy: '', resumeAt: 0, cycleAt: 0, errorAt: 0,
    shown: '', on: 0, checkAt: 0, ct: null, rate: null, stalls: 0, errors: 0, cycling: false, mt: null, mrate: null, mStalls: 0,
    log: [], t0: performance.now(), beep: '', zone: null, pan: null, vo: -1,
  };
  HOST.settings.put('narrationMuted', null); HOST.settings.put('narrationMuted2', null);   // (the old mutes, v109 and before)
  // iPhones: play even when the ring switch is on silent
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
  // a short log for Sound check, in seconds since the page opened
  function note(s) {
    A.log.push(((performance.now() - A.t0) / 1000).toFixed(1) + ' s  ' + s);
    if (A.log.length > 8) A.log.shift();
  }
  // listeners added here belong to the shell, not to the story that happens to be running
  const quiet = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
  const running = () => !!A.ctx && A.ctx.state === 'running';
  // the mute that applies now: a headset session's own, else the page's
  // (v228: quiet too while the performance run runs, perfrun.js: never stored, the setting comes back as it was)
  const muted = () => (HOST.perfRun && HOST.perfRun.hush && HOST.perfRun.hush()) || (HOST.bench && HOST.bench.hush && HOST.bench.hush()) || (HOST.inXR() ? A.xmuted : A.pmuted);   // (v232: and while a bench job runs, unless it asks for sound: bench.js)
  // the Narration switch (HOST.xr.voice(): in a shared room this device's own choice there, else the room's; else this device's) turned off: the
  // narration is silent on both engines and the story runs on its own clock, as when muted; the effects and subtitles go on
  const voiceOff = () => !!(HOST.xr && HOST.xr.voice && !HOST.xr.voice());
  // (v304) a take recorded with the narration off quiets the narration while it plays (takes.js, HOST.takes.hush: worked
  // out ten times a second there, read here each frame); the Narration switch and the story's button stay as they are
  const takeHush = () => !!(HOST.takes && HOST.takes.hush && HOST.takes.hush());
  // the headset's view when a session is on, else the page's
  const away = () => (A.session ? A.session.visibilityState === 'hidden' : document.hidden);
  const activated = () => A.tapped || !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
  // the hum is only needed in a headset (on a phone it could also stop other apps' audio)
  const humWanted = () => !!A.session && !away() && A.pref !== 'media' && !A.bad.webaudio;

  // ---- engine 1: Web Audio. 'playback' asks for larger, sturdier output buffers (no need for low latency)
  function makeContext() {
    if (!AC) return;
    quiet(() => {
      let c;
      try { c = new AC({ latencyHint: 'playback' }); } catch (e) { try { c = new AC(); } catch (e2) { return; } }
      A.ctx = c; A.hum = null; A.ct = null; A.rate = null; A.stalls = 0; A.pan = null;
      A.gain = c.createGain(); A.gain.connect(c.destination);
      c.addEventListener('statechange', () => {
        if (c !== A.ctx) return;
        note('Web Audio ' + c.state);
        if (c.state === 'running') {
          A.ranAt = performance.now(); A.tryAt = 0;
          if (/would not start/.test(A.bad.webaudio)) { A.bad.webaudio = ''; note('Web Audio runs after all'); if (A.cur) A.cur.seek = true; }
        }
        changed();
      });
      // the output device failed (Chromium then suspends the context): reopen it, give up on the second time
      c.addEventListener('error', () => {
        if (c !== A.ctx) return;
        note('Web Audio: error from the output device');
        A.errorAt = performance.now();
        if (++A.errors >= 2) fail('webaudio', 'output device errors'); else cycle();
      });
    });
  }
  makeContext();
  // the hum: noise at about three hundred-thousandths of full scale, far below hearing, but not silence
  function hum(on) {
    const c = A.ctx;
    if (!c) return;
    if (on && !A.hum) {
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 3e-5;
      const s = c.createBufferSource();
      s.buffer = b; s.loop = true; s.connect(c.destination); s.start();
      A.hum = s;
    } else if (!on && A.hum) {
      try { A.hum.stop(); } catch (e) { /* already stopped */ }
      A.hum.disconnect(); A.hum = null;
    }
  }
  // ask a paused engine to run again; allowed without a new tap once the page has had one
  function resume() {
    const c = A.ctx;
    if (!c || c.state === 'running' || c.state === 'closed' || A.cycling || !activated()) return;
    if (performance.now() - A.resumeAt < 900) return;
    A.resumeAt = performance.now();
    const r = c.resume();
    if (r && r.then) r.then(changed, e => note('Web Audio would not resume: ' + (e && e.name)));
  }
  // suspend and resume: reopens the output stream
  function cycle() {
    const c = A.ctx;
    if (!c || A.cycling) return;
    A.cycling = true; A.cycleAt = performance.now(); note('Web Audio: reopening the output');
    if (A.cur) stopSource(A.cur);
    const done = () => { A.cycling = false; A.ct = null; changed(); };
    try { c.suspend().then(() => c.resume()).catch(e => note('reopen failed: ' + (e && e.name))).then(done); } catch (e) { done(); }
  }
  // a new AudioContext (decoded files work with any context)
  function renew() {
    note('Web Audio: starting a new engine');
    const old = A.ctx;
    A.tryAt = performance.now(); A.tryWhy = 'stuck, and a new engine would not start';
    if (A.cur) stopSource(A.cur);
    hum(false);
    makeContext();
    if (activated()) { hum(humWanted()); resume(); }
    try { old.close(); } catch (e) { /* already closed */ }
  }
  // sources fade in and out over a few hundredths of a second, so jumps and pauses do not click
  function play(N, t) {
    stopSource(N);
    const c = A.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = N.buf; s.connect(g); g.connect(A.gain);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 0.03);
    s.start(0, Math.max(0, t));
    N.src = s; N.fade = g; N.ctx = c; N.from = t; N.at = c.currentTime;
  }
  function stopSource(N) {
    if (!N || !N.src) return;
    const c = N.ctx, s = N.src, g = N.fade, end = c.currentTime + 0.04;
    N.src = null;
    s.onended = () => { s.disconnect(); g.disconnect(); };
    try {
      g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(g.gain.value, c.currentTime);
      g.gain.linearRampToValueAtTime(0, end); s.stop(end);
    } catch (e) { try { s.stop(); } catch (e2) { /* already stopped */ } }
  }

  // ---- engine 2: one <audio> element for the life of the page (play() inside a tap unlocks it for good)
  A.el = new Audio();
  A.el.preload = 'auto';
  for (const t of ['playing', 'waiting', 'error']) A.el.addEventListener(t, () => {
    const e = A.el.error;
    if (t !== 'waiting' || A.mediaOn) note('audio element: ' + t + (e ? ' (code ' + e.code + ')' : ''));
    if (t === 'error' && A.elFor) fail('media', 'cannot play the file' + (e ? ' (code ' + e.code + ')' : ''));
    changed();
  });
  A.el.addEventListener('loadedmetadata', () => { const N = A.cur; if (N && N.url === A.elFor) known(N, A.el.duration); });
  function prime() {
    const el = A.el;
    if (A.primed || A.priming || !A.elFor || A.bad.media) return;
    A.priming = true; el.muted = true;
    let p;
    try { p = el.play(); } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).then(() => {
      A.priming = false; A.primed = true; note('audio element unlocked');
      if (!A.mediaOn) el.pause();
      el.muted = false; changed();
    }, e => { A.priming = false; el.muted = false; note('audio element stayed locked: ' + (e && e.name)); });
  }
  function mediaPlay(N, t) {
    const el = A.el;
    if (A.elFor !== N.url || A.priming) return;
    if (!A.mediaOn || N.seek) {
      if (Math.abs(el.currentTime - t) > 0.3) { try { el.currentTime = t; } catch (e) { /* not loaded yet */ } A.mt = null; }
    }
    A.mediaOn = true;
    // refused without a tap: wait for the next one instead of asking every frame
    if (!el.paused || A.starting || (A.blocked && A.tapAt < A.blockedAt)) return;
    A.starting = true; el.muted = false;
    const at = performance.now();
    let p;
    try { p = el.play(); } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).then(() => { A.starting = false; A.primed = true; A.blocked = ''; changed(); }, e => {
      A.starting = false;
      if (e && e.name === 'AbortError') return; // paused before it started: not a refusal
      A.blocked = (e && e.name) || 'refused'; A.blockedAt = at;
      note('audio element would not play: ' + A.blocked);
      if (A.blocked !== 'NotAllowedError' && A.blocked !== 'AbortError') fail('media', A.blocked);
      changed();
    });
  }
  function mediaStop() {
    A.mediaOn = false; A.mt = null;
    if (!A.el.paused && !A.priming) A.el.pause();
  }
  const hush = () => { if (A.cur) stopSource(A.cur); mediaStop(); };

  // ---- taps, headset clicks and visibility
  // every tap, click, key press and controller click: unlock both engines and start the hum
  function unlock(ev) {
    const ua = navigator.userActivation;
    // only what the browser counts as a tap can start sound (not Esc, Tab or a bare Shift)
    const real = ua ? ua.isActive : !ev || /^(click|pointerup|touchend|keydown|select|squeeze)/.test(ev.type);
    if (ev && ev.type) {
      A.lastTap = ev.type + (ua ? (ua.isActive ? ' (counted as a tap)' : ' (not counted as a tap)') : '');
      if (ev.type === 'select' || ev.type === 'squeeze') note('headset ' + A.lastTap);
    }
    if (!real) return;
    A.tapped = true; A.tapAt = performance.now();
    const c = A.ctx;
    if (c && c.state !== 'running' && c.state !== 'closed' && !A.cycling) {
      if (!A.tryAt) { A.tryAt = A.tapAt; A.tryWhy = 'would not start after a tap'; }
      try { // a silent blip started inside the gesture: some browsers want a sound, not only resume()
        const s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, c.sampleRate); s.connect(c.destination); s.start(0);
      } catch (e) { /* engine not ready */ }
      const r = c.resume();
      if (r && r.then) r.then(changed, e => note('Web Audio would not start: ' + (e && e.name)));
    }
    hum(humWanted());
    prime();
    changed();
  }
  for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(t, unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (away()) { hush(); hum(false); } else if (A.tapped) { hum(humWanted()); resume(); }
    changed();
  });
  // a headset session (stories set HOST.session). Chromium counts a controller's select and squeeze
  // as a tap (selectend follows select; selectstart does not count). Taking the headset off stops
  // the sound (the frame loop stops too); putting it on again restarts the hum and the engine.
  function watch(s) {
    if (!s || s === A.session) return;
    A.session = s;
    quiet(() => {
      for (const t of ['select', 'selectend', 'squeeze', 'squeezeend']) s.addEventListener(t, unlock);
      s.addEventListener('visibilitychange', () => {
        note('headset ' + s.visibilityState);
        if (s.visibilityState === 'hidden') { hush(); hum(false); } else { hum(humWanted()); resume(); }
        A.ct = null; A.mt = null; changed();
      });
      s.addEventListener('end', () => { if (A.session === s) { A.session = null; hum(false); } note('headset session ended'); setTimeout(changed, 0); });   // (the page's own mute and narration again)
    });
    note('headset session started');
    unlock(); // still close to the Enter VR click, which browsers count for a few seconds
    if (activated()) { hum(humWanted()); resume(); }
  }

  // ---- the watchdog, about once a second while a story runs
  function check() {
    const now = performance.now(), dt = (now - A.checkAt) / 1000;
    if (dt < 1) return;
    A.checkAt = now;
    if (away() || !A.tapped) { A.ct = null; A.mt = null; return; }
    if (A.cycling && now - A.cycleAt > 3000) { A.cycling = false; note('Web Audio: reopening took too long'); renew(); }
    const c = A.ctx;
    if (c && A.pref !== 'media' && !A.bad.webaudio && !A.cycling) {
      hum(humWanted());
      if (c.state !== 'running') {
        A.ct = null; A.rate = null;
        resume();
        // a tap (or a new engine) tried to start it over 3 s ago and it has not run since: it will not start here
        if (A.pref === 'auto' && A.tryAt && now - A.tryAt > 3000) fail('webaudio', A.tryWhy);
      } else {
        const ct = c.currentTime;
        if (A.ct !== null) {
          A.rate = (ct - A.ct) / dt;
          if (A.rate < 0.5) {
            A.stalls++; note('Web Audio clock at x' + A.rate.toFixed(2));
            if (A.stalls === 2) cycle(); else if (A.stalls === 4) renew(); else if (A.stalls >= 6) fail('webaudio', 'its clock stopped');
          } else {
            A.stalls = 0;
            if (A.errors && now - A.errorAt > 60000) A.errors = 0;
          }
        }
        A.ct = ct;
      }
    }
    // the <audio> element: playing, loaded, but its clock does not move
    const el = A.el;
    if (A.mediaOn && !el.paused && !el.seeking && el.readyState >= 3) {
      if (A.mt !== null) {
        A.mrate = (el.currentTime - A.mt) / dt;
        if (A.mrate < 0.3) { if (++A.mStalls >= 4) fail('media', 'its clock stopped'); } else A.mStalls = 0;
      }
      A.mt = el.currentTime;
    } else A.mt = null;
  }
  // an engine is out for this page (until Reset in Sound check); the other one takes over
  function fail(e, why) {
    if (A.bad[e]) return;
    A.bad[e] = why;
    note((e === 'webaudio' ? 'Web Audio' : 'audio element') + ' is out: ' + why);
    if (A.cur) { A.cur.seek = true; if (e === 'webaudio') stopSource(A.cur); else mediaStop(); }
    if (e === 'webaudio') hum(false);
    changed();
  }
  // the engine that plays: the one chosen in Sound check, else Web Audio unless it is out
  function engine(N) {
    if (A.pref === 'webaudio' || A.pref === 'media') return A.pref;
    if (!A.ctx || A.bad.webaudio || (N && N.decode === 'failed')) return A.bad.media && A.ctx ? 'webaudio' : 'media';
    // while Web Audio is still decoding the file, the <audio> element plays it
    if (N && N.decode !== 'ok' && !A.bad.media && A.elFor === N.url) return 'media';
    return 'webaudio';
  }

  // ---- the sound zone, in a shared room only (shared.js): the narration comes from its station's content and
  // fades with distance (inverse distance, full volume within 1.5 m, so at your own station's spot, 1.4 m from
  // its content; a fifth as loud at 4 m). Web Audio through an HRTF panner, the listener moving with your head;
  // the <audio> element by its volume. zone(null): everything as without a room. The hum and Sound check's beeps
  // do not go through it.
  const ROLL = 2.5, REF = 1.5;
  // (v299) a param set as .value sets it, its automation events cleared first: Chromium's .value is setValueAtTime(v,
  // currentTime), and a context that does not render (suspended before a tap, an unworn headset's stopped audio clock,
  // Web Audio failed) keeps every one, each write walking them all: 12 a frame made this 1.5 ms a frame slower each minute
  // in a room on a Quest (v297). Only instant settings are ever written to these params, so nothing heard is cancelled:
  // the sound is the same, sample for sample. Talk (shared.js), sfx.js and the studio's emitters write theirs so too. Never
  // give the panner or the listener a ramp or glide while this writes them: the next setP would cancel it unheard
  const setP = (P, v) => { P.cancelScheduledValues(0); P.value = v; };
  const setXYZ = (n, k, v) => { if (n[k + 'X']) { setP(n[k + 'X'], v[0]); setP(n[k + 'Y'], v[1]); setP(n[k + 'Z'], v[2]); } else return false; return true; };
  function zone(z) {
    if (!z && !A.zone) return;
    A.zone = z || null;
    const c = A.ctx;
    if (c && A.gain) {
      if (z && !A.pan) {
        try {
          const p = c.createPanner();
          p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = REF; p.rolloffFactor = ROLL; p.maxDistance = 10000;
          A.gain.disconnect(); A.gain.connect(p); p.connect(c.destination); A.pan = p;
          note('sound zone on');
        } catch (e) { note('no sound zone: ' + (e && e.message)); }
      } else if (!z && A.pan) {
        try { A.gain.disconnect(); A.pan.disconnect(); } catch (e) { /* already apart */ }
        A.gain.connect(c.destination); A.pan = null;
        note('sound zone off');
      }
      if (z && A.pan) {
        try {
          if (!setXYZ(A.pan, 'position', z.p)) A.pan.setPosition(z.p[0], z.p[1], z.p[2]);
          const L = c.listener;
          if (!setXYZ(L, 'position', z.head)) L.setPosition(z.head[0], z.head[1], z.head[2]);
          if (!setXYZ(L, 'forward', z.f) || !setXYZ(L, 'up', z.u)) L.setOrientation(z.f[0], z.f[1], z.f[2], z.u[0], z.u[1], z.u[2]);
        } catch (e) { /* an old engine: positions stay */ }
      }
    }
    const d = z ? Math.hypot(z.p[0] - z.head[0], z.p[1] - z.head[1], z.p[2] - z.head[2]) : 0;
    const v = z ? Math.min(1, REF / (REF + ROLL * Math.max(0, d - REF))) : 1;   // as the panner's inverse model
    if (Math.abs(A.el.volume - v) > 0.01 || (v === 1 && A.el.volume !== 1)) A.el.volume = v;
  }

  // ---- narration files: fetched once (a missing file is normal), decoded for Web Audio with a time limit
  function decode(data) {
    return new Promise((res, rej) => {
      const t0 = performance.now(), timer = setTimeout(() => rej(new Error('decoding took too long')), 30000);
      const ok = b => { clearTimeout(timer); note('decoded ' + Math.round(b.duration) + ' s of sound in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s'); res(b); };
      const bad = e => { clearTimeout(timer); rej(new Error('could not decode' + (e && e.message ? ': ' + e.message : ''))); };
      try { const q = A.ctx.decodeAudioData(data, ok, bad); if (q && q.catch) q.catch(bad); } catch (e) { bad(e); }
    });
  }
  // (a worker from before story packages, main's networks-v135 among them, looks after a page of this release until this
  // release's worker takes over: it takes every .../audio/narration<-name>.mp3 for the app's own narration in audio/ and
  // answers the copy its narrations' cache holds there, airports' old recording or the story's played last, whatever story
  // asks. That copy goes first, so it asks the network for this file; a worker that knows packages never answers a
  // package's file from that cache, and this release's empties it at activate, sw.js narrPrune. The update test from main's
  // v135, 8 December 2026)
  function oldNarr(url) {
    try {
      const sw = navigator.serviceWorker, ctl = sw && sw.controller, m = /\/audio\/(narration(-[a-z]+)*\.mp3)$/.exec(new URL(url, location.href).pathname);
      if (!ctl || !m || !window.caches) return Promise.resolve();
      const at = new URL('audio/' + m[1], ctl.scriptURL).href;
      return caches.has('networks-narration').then(h => h && caches.open('networks-narration').then(c => c.delete(at))).catch(() => {});
    } catch (e) { return Promise.resolve(); }
  }
  // (M1, 8 December 2026: a package's narration played while an older worker looks after the page is kept for offline use.
  // A worker from before story packages (main's v135) kept it only in its narrations' cache, which this release's worker
  // empties at activate (sw.js narrPrune), so after the update it was gone. The page keeps its own copy where this release's
  // worker looks for it, the packages' cache at the address it asked (one version a file, as the worker's pkgPut), if none
  // is there a moment later: with a worker that knows packages its own copy is there by then and nothing is written. Only
  // while a worker of an older release looks after the page: a release's cache older than this shell's (networks-vN, N
  // under HOST.shell.n) says one is still in charge, as this release's worker drops them at activate; under this release's
  // worker, or a newer one, nothing is held, timed or written (the review of M1). The update test from main's v135 proves
  // it, tools/update.mjs)
  function narrKeep(url, blob) {
    try {
      const sw = navigator.serviceWorker, n = +(HOST.shell && HOST.shell.n) || 0;
      if (!sw || !sw.controller || !window.caches || !n) return;
      const u = new URL(url, location.href);
      if (u.origin !== location.origin || !/\/packages\/[^/]+\/audio\/narration(-[a-z]+)*\.mp3$/.test(u.pathname) || !u.searchParams.has('v')) return;
      u.searchParams.delete('fresh');
      const key = u.href, older = k => { const m = /^networks-v(\d+)$/.exec(k); return !!m && +m[1] < n; };
      caches.keys().then(ks => {
        if (!ks.some(older)) return;
        setTimeout(() => caches.open('networks-packages').then(async c => {
          if (await c.match(key)) return;
          await c.delete(key, { ignoreSearch: true });
          await c.put(key, new Response(blob, { headers: { 'Content-Type': blob.type || 'audio/mpeg' } }));
          note('kept ' + u.pathname + ' for offline use (the worker had not)');
        }).catch(() => {}), 3000);
      }).catch(() => {});
    } catch (e) { /* not kept: fetched again next time */ }
  }
  // one file at a time (a decoded narration is tens of MB, which a headset feels)
  function load(url) {
    let f = A.files.get(url);
    if (f) return f;
    f = { data: null, buf: null, blob: '' };
    // the bytes also become a blob URL for the <audio> element, before decoding uses them up
    f.data = oldNarr(url).then(() => fetch(url)).then(r => {
      if (!r.ok) throw new Error(r.status === 404 ? 'missing' : 'not loaded (' + r.status + ')');
      return r.arrayBuffer().then(b => { const bl = new Blob([b], { type: r.headers.get('Content-Type') || 'audio/mpeg' }); f.blob = URL.createObjectURL(bl); narrKeep(url, bl); return b; });
    }, () => { throw new Error('not loaded (offline?)'); });
    f.data.catch(() => A.files.delete(url)); // try again next time (offline now, or the file added later)
    A.files.set(url, f);
    while (A.files.size > 1) {
      const k = A.files.keys().next().value, old = A.files.get(k);
      A.files.delete(k);
      if (old.blob && old.blob !== A.elBlob) URL.revokeObjectURL(old.blob);
      old.buf = null;
    }
    return f;
  }
  // decoding for Web Audio, started unless the <audio> element was chosen in Sound check
  function startDecode(N) {
    const f = A.files.get(N.url);
    if (!f || N.decode !== 'idle' || A.pref === 'media') return;
    N.decode = 'loading';
    if (!f.buf) {
      f.buf = f.data.then(d => (A.ctx ? decode(d) : Promise.reject(new Error('no Web Audio'))));
      f.buf.catch(() => A.files.delete(N.url)); // decoding used up the bytes: fetch again next time
    }
    f.buf.then(buf => { N.buf = buf; N.decode = 'ok'; if (A.cur === N) { known(N, buf.duration); changed(); } }, err => {
      if (N.state === 'none' || err.message === 'missing') return;
      N.decode = 'failed';
      if (A.cur !== N) return;
      note(N.url + ': ' + err.message);
      if (N.hooks.error && (A.bad.media || A.pref === 'webaudio')) N.hooks.error();
      changed();
    });
  }
  function known(N, d) {
    if (!isFinite(d) || d <= N.duration) return;
    N.duration = d;
    if (N.hooks.ready) N.hooks.ready(d);
  }
  // a story's narration: second t of the recording plays at story time t
  function narration(url, hooks) {
    hush();
    if (A.cur) A.cur.buf = null;   // (v145: the old story's decoded narration, tens of MB, goes with it)
    const N = { url, hooks: hooks || {}, state: 'loading', decode: 'idle', duration: 0, buf: null,
      src: null, fade: null, ctx: null, from: 0, at: 0, seek: true, want: false, t: 0 };
    A.cur = N;
    const f = load(url);
    f.data.then(() => {
      if (A.cur !== N) return;
      N.state = 'ok';
      if (A.elFor !== url && f.blob) {
        mediaStop();
        const was = A.elBlob;
        A.el.src = f.blob; A.elFor = url; A.elBlob = f.blob;
        if (was && ![...A.files.values()].some(x => x.blob === was)) URL.revokeObjectURL(was);
      }
      changed();
    }, err => {
      N.state = 'none';
      if (A.cur !== N) return;
      if (err.message !== 'missing') note(url + ': ' + err.message);
      changed();
    });
    // (v145: not decoded here: a story's narration is 17 to 121 MB once decoded, and a page or headset with the sound
    // off, or the narration switched off, never plays it. N.sync decodes it the first time it is wanted and audible;
    // until then the <audio> element has the bytes)
    // where in the recording the sound is now, or null while silent
    N.pos = () => {
      if (N.src) return N.from + (N.ctx.currentTime - N.at);
      if (A.cur === N && A.mediaOn && !A.el.paused) return A.el.currentTime;
      return null;
    };
    // play from second t while want is true (the story is playing), else stay silent
    N.sync = (want, t) => {
      N.want = want; N.t = t;
      if (A.cur !== N) return;
      const v = (voiceOff() ? 1 : 0) + (inRoom() ? 2 : 0);   // (the Narration switch turned elsewhere, or a room joined or left: the bar's buttons say so)
      if (v !== A.vo) { A.vo = v; changed(); }
      check();
      if (N.state !== 'ok') return;
      if (N.decode === 'idle' && !muted() && !voiceOff() && !away()) startDecode(N);   // (the first time it could be heard: now it is decoded, paused or playing)
      want = want && !muted() && !voiceOff() && !takeHush() && !away() && (!N.duration || t < N.duration - 0.05);
      const e = engine(N);
      if (!want || e !== 'webaudio' || !running()) stopSource(N);
      if (!want || e !== 'media') { if (A.mediaOn) mediaStop(); }
      if (!want) return;
      if (e === 'webaudio') {
        if (!running() || !N.buf || A.cycling) return;
        if (!N.src || (N.seek && Math.abs(N.pos() - t) > 0.15)) play(N, t);
      } else mediaPlay(N, t);
      N.seek = false;
    };
    // the story jumped (seek, chapter, play or pause): move the sound on the next sync
    N.seeked = () => { N.seek = true; };
    // while it plays, the recording is the clock: pull the story's time gently toward it.
    // Only a clock that is known to move counts, so a stuck engine never freezes the story.
    N.follow = t => {
      if (A.cur !== N) return t;
      const el = A.el;
      let p = null;
      if (N.src && running() && A.stalls === 0) p = N.pos();
      else if (A.mediaOn && !el.paused && !el.seeking && el.readyState >= 3 && A.mStalls === 0) p = el.currentTime;
      if (p === null) return t;
      const d = p - t;
      return Math.abs(d) < 0.6 ? t + d * 0.2 : p;
    };
    // (in a headset session the story panel's Sound button is this headset's narration switch: Narration on or off, and
    // a press, toggle(), turns it on or off; the menu's Sound row is the session's mute)
    // (the session's sound turned off in the menu: the button says so, and a press turns the sound on again: the review of v124)
    N.label = () => (HOST.inXR() && label(N) && !muted() ? (voiceOff() ? 'Narration off' : 'Narration on') : label(N));
    N.on = () => (HOST.inXR() ? !!label(N) && !muted() && !voiceOff() : label(N) === 'Sound on');
    changed();
    return N;
  }
  function label(N) {
    if (!N || N.state === 'none') return '';
    if (muted()) return 'Sound off';   // (also while loading: off is what it is until a press)
    // (v404: the narration off, the default: the sound is the effects, and nothing is said of a recording nobody asked for)
    if (voiceOff()) return running() || (engine(N) === 'media' && A.primed && !A.blocked) ? 'Sound on' : 'Play sound';
    if (N.state === 'loading') return 'Sound loading';
    if (engine(N) === 'webaudio') {
      if (A.bad.webaudio && A.pref === 'auto') return 'Sound unavailable'; // both engines are out
      if (N.decode === 'idle') return running() ? 'Sound on' : 'Play sound';   // (not decoded until it is wanted and audible)
      if (N.decode === 'loading') return 'Sound loading';
      if (N.decode !== 'ok') return 'Sound unavailable';
      return running() ? 'Sound on' : 'Play sound';
    }
    if (A.bad.media) return 'Sound unavailable';
    return A.primed && !A.blocked ? 'Sound on' : 'Play sound';
  }
  // the Sound button's label: the narration's, or with none (a story without a recording, the studio) the sound as a
  // whole, since the button silences the effects too and the sound starts off: off, on, or waiting for a tap
  const shown = () => label(A.cur) || (!AC ? '' : muted() ? 'Sound off' : running() ? 'Sound on' : 'Play sound');
  // the page's Sound button (headset panels read label() every frame) and Sound check
  function changed() {
    const l = shown();
    if (l === 'Sound on' && A.shown !== l) A.on = performance.now();
    A.shown = l;
    const b = document.getElementById('btnSound');
    b.hidden = !l;
    b.textContent = l || 'Sound on';
    b.setAttribute('aria-pressed', l === 'Sound on' ? 'true' : 'false');
    const has = !!A.cur && A.cur.state !== 'none', what = !has ? '' : voiceOff() ? ' (the effects; the narration has its own button)' : ' (narration and effects)';
    b.title = muted() ? 'Turn the sound on' + what : l === 'Sound on' ? 'Turn the sound off' + (has && !voiceOff() ? what : '') : 'Start the sound';
    voiceShown(has, l);
    if (HOST.soundCheckShown) HOST.soundCheckShown();
    if (HOST.focus && HOST.focus.sound) HOST.focus.sound();   // (focus mode's Sound and a narrow bar's icon follow it)
  }
  // The bar's Narration button (v404; the owner, 24 December 2026: "please put narration sounds to default off everywhere"),
  // beside Sound in a story that has a recording: on while the narration is on and the sound with it, so it says what you
  // hear. Off, a press turns it on, and the sound too where that is off (you hear what you asked for); on, a press turns
  // the narration alone off and the effects go on. Both saved on and no tap yet (after a reload: Sound says Play sound, or Sound loading),
  // nothing sounds, so it says off too, and the press only starts the sound, as Sound's own does. In a shared room the press
  // is this device's alone (HOST.xr.setVoice: an override, never the room's), and the title says so
  const inRoom = () => !!(HOST.collab && HOST.collab.look && HOST.collab.look());
  const waiting = l => l === 'Play sound' || (l === 'Sound loading' && !running() && !A.primed);   // (for a tap, the recording still coming in or not)
  function voiceShown(has, l) {
    const b = document.getElementById('btnVoice'), off = voiceOff(), wait = !muted() && !off && waiting(l), on = !muted() && !off && !wait;
    const here = inRoom() ? 'Narration on this device only: turn it ' : '';
    const t = on ? 'Narration on' : 'Narration off', p = on ? 'true' : 'false';
    if (b.hidden === has) b.hidden = !has;
    if (b.textContent !== t) b.textContent = t;
    if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p);
    b.title = wait ? 'Start the sound (narration and effects)' : on ? (here ? here + 'off' : 'Turn the narration off (the effects go on)') :
      !off ? 'Turn the sound on (narration and effects)' : (here ? here + 'on' : 'Turn the narration on') + (muted() ? ', and the sound' : '');
  }
  function voiceToggle() {
    const on = muted() || voiceOff();
    if (!on && (waiting(shown()) || performance.now() - A.on < 800)) { unlock(); return; }   // (this press, or the one just now, starts the sound: toggle)
    if (HOST.xr && HOST.xr.setVoice && voiceOff() === on) HOST.xr.setVoice(on);
    note(on ? 'narration turned on' : 'narration turned off');
    if (on && muted()) mute(false); else { if (on) unlock(); changed(); }
  }
  // the Sound button: "Play sound" (or loading) only starts the engines, and so does the press
  // that just started them; "Sound on" turns the sound off, "Sound off" on again (saved: this device's choice).
  // In a headset session (the story panel's Sound button) it is this headset's narration switch instead (v124)
  function toggle() {
    if (HOST.inXR()) {
      unlock();   // (a press: it starts the engines too)
      if (muted()) { mute(false); return; }   // (Sound off in the session: the press turns the sound on first)
      const on = !(HOST.xr && HOST.xr.voice && HOST.xr.voice());
      if (HOST.xr && HOST.xr.setVoice) HOST.xr.setVoice(on);
      note(on ? 'narration turned on in the headset' : 'narration turned off in the headset');
      changed(); return;
    }
    const l = shown();
    if (!muted() && (l !== 'Sound on' || performance.now() - A.on < 800)) { unlock(); return; }
    mute(!muted());
  }
  // the mute set as such (the headset menu's Sound row, #sound=on|off in a link), saved as a press of the Sound button is:
  // in a headset session the session's (xrMuted), else the page's (narrationMuted3)
  function mute(on) {
    on = !!on;
    const xr = HOST.inXR();
    if (on !== muted()) {
      if (xr) { A.xmuted = on; S.save('xrMute', on); } else { A.pmuted = on; S.save('pageMute', on); }
      note((on ? 'sound turned off' : 'sound turned on') + (xr ? ' in the headset' : ''));
    }
    if (on) hush(); else unlock();
    changed();
  }
  // (the settings' table: HOST.settings.set) one of the two mutes as such: the one in use now as the Sound button sets it,
  // the other kept for its next time
  function muteSet(xr, on) {
    on = !!on;
    if (xr === HOST.inXR()) { mute(on); return; }
    if (xr) A.xmuted = on; else A.pmuted = on;
    S.save(xr ? 'xrMute' : 'pageMute', on);
    changed();
  }

  // ---- Sound check: test beeps through each engine, engine choice, and what is going on
  function beepUrl() {
    if (A.beep) return A.beep;
    const sr = 22050, n = Math.round(sr * 0.45), v = new DataView(new ArrayBuffer(44 + n * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * 880 * i / sr) * 12000 * Math.min(1, i / 300, (n - i) / 3000), true);
    return (A.beep = URL.createObjectURL(new Blob([v], { type: 'audio/wav' })));
  }
  // call inside a tap or controller click
  function beep(kind) {
    unlock();
    if (kind === 'webaudio') {
      const c = A.ctx;
      if (!c) { note('beep: no Web Audio in this browser'); return; }
      const t0 = c.currentTime + 0.03, o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.45);
      o.onended = () => { o.disconnect(); g.disconnect(); };
      note('beep through Web Audio (engine ' + c.state + ')');
    } else {
      const a = new Audio(beepUrl());
      let p;
      try { p = a.play(); } catch (e) { p = Promise.reject(e); }
      Promise.resolve(p).then(() => note('beep through an audio element: playing'), e => note('beep through an audio element: ' + (e && e.name)));
    }
    changed();
  }
  function setEngine(p) {
    A.pref = /^(webaudio|media)$/.test(p) ? p : 'auto';
    S.save('engine', A.pref);
    if (A.cur) { A.cur.seek = true; stopSource(A.cur); mediaStop(); }
    note('play through: ' + { auto: 'automatic', webaudio: 'Web Audio', media: 'audio element' }[A.pref]);
    if (A.cur) startDecode(A.cur);
    unlock();
  }
  // (v328, the room's settings reset: shared.js) a headset session's sound on again, its default; the page's own mute kept
  function xrDefault() {
    if (!A.xmuted) return;
    A.xmuted = false; S.save('xrMute', false);
    note('sound on: settings back to the defaults');
    if (HOST.inXR()) unlock();
    changed();
  }
  function reset() {
    A.pmuted = false; A.xmuted = false; A.pref = 'auto'; A.bad = { webaudio: '', media: '' };
    A.stalls = 0; A.mStalls = 0; A.errors = 0; A.blocked = '';
    S.save('pageMute', false); S.save('xrMute', false); S.save('engine', 'auto');
    note('sound settings reset');
    if (A.ctx && A.ctx.state === 'closed') makeContext();
    if (A.cur) startDecode(A.cur);
    unlock();
  }
  // the lines Sound check shows, on the page and in the headset (why the narration is off: the room's, a headset session's
  // own, or this headset's own in the room until the lobby)
  const WHY_OFF = { room: ', for everyone in this room', mine: ', this device\'s own in this room', 'room+': ', for everyone in this room', 'own+': ', this headset\'s own', 'mine+': ', this headset\'s own in this room until the lobby' };
  function report() {
    const c = A.ctx, el = A.el, N = A.cur, ua = navigator.userActivation, e = engine(N);
    const num = x => (x == null || !isFinite(x) ? '-' : x.toFixed(1));
    const out = why => (why ? ' - out: ' + why : '');
    return [
      'Narration plays through ' + (e === 'webaudio' ? 'Web Audio' : 'the audio element') + (A.pref === 'auto' ? ' (chosen automatically)' : ' (chosen here)') +
        ': ' + (label(N) || 'this story has no narration'),
      'Web Audio: ' + (c ? c.state + ', clock ' + (A.rate == null ? '-' : 'x' + A.rate.toFixed(2)) + ', ' + c.sampleRate + ' Hz, hum ' + (A.hum ? 'on' : 'off') : 'not in this browser') + out(A.bad.webaudio),
      'Audio element: ' + (A.primed ? 'unlocked' : 'locked') + ', ' + (el.paused ? 'paused' : 'playing') + ' at ' + num(el.currentTime) + ' s' +
        (A.blocked ? ', refused: ' + A.blocked : '') + out(A.bad.media),
      'File: ' + (N ? N.url + ' - ' + ({ loading: 'loading', none: 'none for this story', ok: 'found' }[N.state]) +
        (N.state === 'ok' ? ', decoding ' + ({ idle: 'not needed', loading: 'running', ok: 'done', failed: 'failed' }[N.decode] || '-') : '') +
        (N.duration ? ', ' + Math.round(N.duration) + ' s long' : '') : 'no story'),
      'Narration ' + (muted() ? 'turned off here: the sound is off on this ' + (HOST.inXR() ? 'headset (the menu\'s Sound row)' : 'device (the Sound button)') : voiceOff() ? 'switched off (Narration: off' + (WHY_OFF[HOST.xr && HOST.xr.voiceWhy ? HOST.xr.voiceWhy() + (HOST.inXR() ? '+' : '') : ''] || '') + ')' : 'on') + '. Taps: ' + (A.tapped ? 'yes, last ' + (A.lastTap || '-') : 'none yet') +
        (ua ? '. Page has had a tap: ' + (ua.hasBeenActive ? 'yes' : 'no') : ''),
      'Page ' + document.visibilityState + (A.session ? ', headset view ' + A.session.visibilityState : ', no headset session'),
      ...(HOST.xr ? [HOST.xr.line()] : []),
      ...(HOST.sfx ? [HOST.sfx.line()] : []),
      ...A.log.slice(-4),
    ];
  }
  // the shell calls this when a story is swapped out
  function drop() { hush(); A.cur = null; changed(); }
  // the sound effects (HOST.sfx, sfx.js) play through this engine's one context: it, while Web Audio may play (running
  // after a tap, the page or the headset in view, not out, not set aside for the audio element in Sound check, not being
  // reopened), else null: silent before the first tap and while only the <audio> element plays
  const fx = () => (A.ctx && running() && activated() && !away() && !A.bad.webaudio && A.pref !== 'media' && !A.cycling ? A.ctx : null);
  // the narration sounds now, through either engine (the effects duck under it)
  const speaking = () => !!A.cur && !muted() && !voiceOff() && (!!(A.cur.src && running()) || (A.mediaOn && !A.el.paused && A.elFor === A.cur.url));
  document.getElementById('btnSound').addEventListener('click', toggle);
  document.getElementById('btnVoice').addEventListener('click', voiceToggle);
  // (v227: shown once now, so the start page, with no story yet, has the Sound button with this device's choice; it
  // starts nothing: the context made above stays as it is until a press)
  changed();
  return {
    get ctx() { return A.ctx; }, get el() { return A.el; }, get muted() { return muted(); }, get pref() { return A.pref; },
    running, narration, unlock, toggle, mute, watch, drop, beep, setEngine, reset, xrDefault, report, zone, fx, speaking, engine: () => engine(A.cur), state: () => A,
  };
})();
