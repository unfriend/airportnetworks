// The developer notebook (HOST.notes, v142; the owner, 13 November 2026: "a developer notebook function where i can
// directly record some spoken audio in ar or vr and then it gets transcribed somehow ... and i can also attach a
// screenshot if needed with things highlighted and then i can use the output to tell you about bugs etc, the more direct
// the better"; then "holding y or b to record, primarly i will use it from within ar or vr but sometimes i might record a
// quick note from my phone or laptop"). tools/notes/SPEC.md is the contract. Developer mode only (HOST.dev.on()): a note is
// a voice recording with two pictures (as it began and as it ended), pins (where the person pressed while talking, and what
// was there) and the context (what the app knew), sent to the relay's /api/notes and kept in an outbox (IndexedDB) until a
// relay answers. In a headset B or Y held for 0.45 s records (shared.js's sticks calls hold(), its selectstart listener
// pin()); on a page a round button does. The shell's sound rule holds: no AudioContext of its own (the level meter is an
// analyser on HOST.audio.fx()'s, connected to nothing else). Nothing of a note is in a room's keys or collab.state().
// shared.js links itself in at its end (link): the relay, notices, sounds, the log, the room, and what a controller's press
// hit. It also draws the read-out and the pins (view()).
// (loaded on demand since v226, HOST.mods: run with HOST.quiet set, so its listeners are the shell's and a story change
// never takes them)
HOST.notes = (HOST.quietly || (fn => fn()))(function () {
  'use strict';
  // (askPage: how long a page waits for the browser's microphone question; quiet: the loudest sample under which the
  // microphone counts as silent; hush: how long a recording must have stayed under it before it is said while recording,
  // 8 s, so a person who pauses first or starts speaking late is not told wrongly (the review of M1: 3 s was too soon);
  // hushEnd: the least a whole note is judged on as it stops. M1, 8 December 2026)
  const NOTE = { max: 300, holdMs: 450, micKeep: 60000, shotW: 1280, outMax: 20, bytes: 16 * 1024 * 1024, pinsHeadset: 10000, pinsPage: 4000, askHeadset: 4000, askPage: 30000, quiet: 0.002, hush: 8, hushEnd: 2 };
  let L = {};   // what shared.js gives (link)
  const T = { clock: null, noMic: false, stale: 0, hush: 0 };   // for tests
  const clock = () => (T.clock ? T.clock() : performance.now());
  const N = { rec: false, how: '', kind: '', t0: 0, at: 0, pins: [], src: null, shots: [null, null], want: '', busy: 0, sent: 0, last: { id: '', err: '' }, pinsUntil: 0,
    outN: 0, strip: '', level: 0, sess: false, endP: null, cancel: false, rel: '', seq: 0, asking: null, told: '', heard: 0, peak: 0 };
  const M = { stream: null, mr: null, type: '', chunks: [], state: 'off', timer: 0, an: null, src: null, buf: null, ctx: null, off: 0, err: '', blob: null, done: null, an2: null, buf2: null, pending: null, pendingAt: 0 };
  const quiet = fn => { const q = HOST.quiet; HOST.quiet = true; try { return fn(); } finally { HOST.quiet = q; } };
  const devOn = () => !!(HOST.dev && HOST.dev.on && HOST.dev.on());
  const G = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
  const log = (e, o) => { try { if (L.log) L.log(e, o); } catch (x) { /* no log */ } };
  const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const clean = s => String(s || '').replace(/([?&#])(token|key|password)=[^&#]*/gi, '$1$2=').replace(/(Bearer\s+)\S+/gi, '$1');
  const notice = (t, x, ms) => { if (L.notice) try { L.notice(t, x, ms); } catch (e) { /* no notice */ } };
  const inSession = () => !!HOST.session;

  // ------------------------------------------------------------------ the outbox (IndexedDB, at most 20 notes) --
  const DB = { p: null, mem: [] };
  function db() {
    if (DB.p) return DB.p;
    DB.p = new Promise(res => {
      try {
        const r = indexedDB.open('networks-notes', 1);
        r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('outbox')) r.result.createObjectStore('outbox', { keyPath: 'k', autoIncrement: true }); };
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
        r.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
    return DB.p;
  }
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function outAll() {
    const d = await db();
    if (!d) return DB.mem.slice();
    try { return await req(d.transaction('outbox').objectStore('outbox').getAll()); } catch (e) { return DB.mem.slice(); }
  }
  async function outAdd(note) {
    const d = await db();
    if (!d) { DB.mem.push({ k: Date.now() + Math.random(), note }); while (DB.mem.length > NOTE.outMax) DB.mem.shift(); return; }
    try {
      const st = d.transaction('outbox', 'readwrite').objectStore('outbox');
      await req(st.add({ note, at: Date.now() }));
      const all = await req(st.getAllKeys());
      for (const k of all.slice(0, Math.max(0, all.length - NOTE.outMax))) await req(d.transaction('outbox', 'readwrite').objectStore('outbox').delete(k));
    } catch (e) { DB.mem.push({ k: Date.now() + Math.random(), note }); while (DB.mem.length > NOTE.outMax) DB.mem.shift(); }
  }
  async function outDel(k) {
    DB.mem = DB.mem.filter(x => x.k !== k);
    const d = await db();
    if (d) try { await req(d.transaction('outbox', 'readwrite').objectStore('outbox').delete(k)); } catch (e) { /* gone */ }
  }
  async function outCount() {
    const d = await db();
    if (!d) { N.outN = DB.mem.length; return N.outN; }
    try { N.outN = await req(d.transaction('outbox').objectStore('outbox').count()); } catch (e) { N.outN = DB.mem.length; }
    return N.outN;
  }

  // ------------------------------------------------------------------ the relay --
  async function post(note) {
    const r = L.relayFind ? await L.relayFind() : null;
    if (!r || !r.base) return { ok: false, err: 'no relay' };
    // (a replay snapshot goes only to the relay whose ping said bench: true, and not once Snapshot with notes is off)
    if (note.snap && (!replayOn() || !PG.bench || PG.base !== r.base)) { note = Object.assign({}, note); delete note.snap; }
    const body = JSON.stringify(note);
    if (body.length > NOTE.bytes) return { ok: false, err: 'too big', drop: true };
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), 90000);
    try {
      const res = await fetch(r.base + '/api/notes', { method: 'POST', cache: 'no-store', signal: ab.signal,
        headers: Object.assign({ 'Content-Type': 'application/json' }, r.token ? { Authorization: 'Bearer ' + r.token } : {}), body });
      let j = null;
      try { j = await res.json(); } catch (e) { /* not JSON */ }
      try { if (L.relaySaw) L.relaySaw(r.base, res.status, r.token || '', j); } catch (e) { /* no prompt */ }
      if ((res.status === 201 || res.status === 200) && j && j.id) return { ok: true, id: j.id };   // (200: the relay had this note already, by its nonce)
      return { ok: false, err: 'the relay answered ' + res.status + (j && j.error ? ': ' + j.error : ''), drop: res.status === 400 || res.status === 413 };
    } catch (e) { return { ok: false, err: navigator.onLine === false ? 'offline' : 'the relay could not be reached' }; }
    finally { clearTimeout(to); }
  }
  const sum = n => mmss(n.dur) + ', ' + n.pins.length + (n.pins.length === 1 ? ' pin' : ' pins');
  // (a note without voice says so as it goes, M1)
  const sentT = n => 'Note sent' + (n.audioErr ? ' without voice' : '') + ' (' + sum(n) + ')', sentX = n => (n.audioErr ? 'No voice: ' + micWhy(n.audioErr) + '.' : '');
  function sentSay(n) { notice(sentT(n), sentX(n), n.audioErr ? 6000 : 2500); strip(sentT(n) + '.' + (n.audioErr ? ' ' + sentX(n) : '')); }
  async function deliver(note) {
    const r = await post(note);
    if (r.ok) { N.sent++; N.last = { id: r.id, err: '' }; ckNoted(note, r.id); log('note sent', { id: r.id, dur: note.dur, pins: note.pins.length, voice: note.audioErr ? 'none: ' + note.audioErr : 'yes' }); sentSay(note); return true; }
    N.last = { id: '', err: r.err };
    log('note not sent', { err: r.err });
    if (r.drop) { notice('Note not sent', 'The relay refused it: ' + r.err + '.', 5000); strip('The note was not sent: ' + r.err + '.'); return false; }
    await outAdd(note); await outCount();
    notice('Note kept on this device', 'It goes once a relay answers.', 4500);
    strip('Note kept on this device: it goes once a relay answers.');
    return false;
  }
  let flushing = false;
  async function flush() {
    if (flushing || !devOnOrKept()) return;
    flushing = true;
    try {
      for (const e of await outAll()) {
        const r = await post(e.note);
        if (r.ok) { await outDel(e.k); N.sent++; N.last = { id: r.id, err: '' }; ckNoted(e.note, r.id); log('note sent from outbox', { id: r.id }); sentSay(e.note); }
        else if (r.drop) {   // (refused for good: dropped, but said)
          await outDel(e.k); log('note dropped from outbox', { err: r.err });
          notice('A kept note was not sent', 'The relay refused it: ' + r.err + '.', 5000); strip('A kept note was not sent: ' + r.err + '.');
        } else break;
      }
    } catch (e) { /* the next try */ }
    flushing = false;
    await outCount();
  }
  // a note kept earlier goes even with developer mode off since (it was made with it on; nothing new is recorded)
  const devOnOrKept = () => true;

  // ------------------------------------------------------------------ the microphone --
  const micThere = () => !T.noMic && typeof MediaRecorder !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function micLive() { return !!(M.stream && M.stream.getAudioTracks().some(t => t.readyState === 'live')); }
  function micAsk(ms) {
    if (micLive()) { clearTimeout(M.timer); return Promise.resolve(M.stream); }
    // (one request at a time: one that is slow is waited for again, never asked twice; one that has not answered in
    // NOTE.askPage is given up and asked afresh, so a note after a microphone that never answered can still have voice,
    // the advice's 2D page among them; a stream it brings later is let go if another is open. M1)
    if (M.pending && performance.now() - M.pendingAt > (T.stale || NOTE.askPage)) { log('note microphone asked again', { after: Math.round(performance.now() - M.pendingAt) }); M.pending = null; }
    if (!M.pending) {
      M.pendingAt = performance.now();
      const p = M.pending = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(s => {
        if (M.pending === p) M.pending = null;
        if (micLive() && M.stream !== s) { for (const t of s.getTracks()) { try { t.stop(); } catch (e) { /* gone */ } } return M.stream; }
        M.stream = s; return s;
      }, e => { if (M.pending === p) M.pending = null; throw e; });
      p.then(() => { if (!N.rec) micKeepOpen(); }, () => {});   // (it came after all: kept for the next note)
    }
    const p = M.pending;
    return new Promise((res, rej) => {
      const to = setTimeout(() => rej(Object.assign(new Error('no answer'), { name: 'Timeout' })), ms);
      p.then(s => { clearTimeout(to); res(s); }, e => { clearTimeout(to); rej(e); });
    });
  }
  function micClose() {
    clearTimeout(M.timer); M.timer = 0;
    meterOff();
    if (M.stream) for (const t of M.stream.getTracks()) { try { t.stop(); } catch (e) { /* gone */ } }
    M.stream = null;
  }
  // open for 60 s after the last note, so the next starts at once
  function micKeepOpen() { clearTimeout(M.timer); M.timer = setTimeout(() => { if (!N.rec) micClose(); }, NOTE.micKeep); }
  function meterOn() {
    meterOff();
    try {
      const ctx = HOST.audio && HOST.audio.fx && HOST.audio.fx();
      if (!ctx || !M.stream) return;
      M.src = ctx.createMediaStreamSource(M.stream); M.an = ctx.createAnalyser(); M.an.fftSize = 512; M.buf = new Uint8Array(M.an.fftSize); M.ctx = ctx;
      M.src.connect(M.an);   // (connected to nothing else: no sound out)
      // (the silence check's own, a long window read four times a second, so no moment between two reads goes unheard)
      try { M.an2 = ctx.createAnalyser(); M.an2.fftSize = 16384; M.buf2 = new Float32Array(M.an2.fftSize); M.src.connect(M.an2); } catch (e) { M.an2 = M.buf2 = null; }
    } catch (e) { meterOff(); }
  }
  function meterOff() {
    try { if (M.src) M.src.disconnect(); } catch (e) { /* gone */ }
    M.src = M.an = M.buf = M.ctx = M.an2 = M.buf2 = null; N.level = 0;
  }
  // a note's voice heard or not (M1, 8 December 2026: the owner's note on the main site lost its voice to a microphone that
  // never answered): each recording's loudest sample, read while the shell's sound runs (a context held suspended hears
  // nothing and is not judged); a track the browser marks muted counts as silent
  function hear() {
    if (!M.mr || M.state !== 'rec' || !M.an2 || !M.ctx || M.ctx.state !== 'running') return;
    let pk = 0;
    try { M.an2.getFloatTimeDomainData(M.buf2); for (let i = 0; i < M.buf2.length; i++) { const v = Math.abs(M.buf2[i]); if (v > pk) pk = v; } } catch (e) { return; }
    if (M.stream && M.stream.getAudioTracks().every(t => t.muted)) pk = 0;
    N.heard++; N.peak = Math.max(N.peak, pk);
    if (silent()) noVoice('silence');
    else if (N.told === 'silence') {   // (a voice after the notice: the read-out's line goes by itself, a page's strip says so)
      N.told = ''; log('note voice heard', { at: +rel().toFixed(2) });
      if (N.kind === 'page') strip('Recording, the microphone hears you now: tap or click anywhere to pin it. Press again to send.');
    }
  }
  // silent so far, while recording (NOTE.hush s heard), or over the whole note as it stops (min: NOTE.hushEnd s at least)
  const silent = min => N.heard >= (min || T.hush || NOTE.hush) * 4 && N.peak < NOTE.quiet;
  // why a note has no voice, in words (its record's audioErr: 'no answer', a refusal's name, 'no microphone', 'too short',
  // 'nothing recorded', 'silence'); live: while it records, when silence is only so far
  const micWhy = (e, live) => (e === 'no answer' ? 'the microphone did not answer' : e === 'silence' ? (live ? 'the microphone has heard only silence so far' : 'the microphone heard only silence') :
    e === 'no microphone' ? 'this browser cannot record the microphone' : e === 'too short' ? 'the note was too short to record' : e === 'nothing recorded' ? 'nothing was recorded' :
    /NotAllowed|Security|Permission/i.test(e) ? 'the microphone is not allowed here' : /NotFound|Overconstrained|NotReadable/i.test(e) ? 'no microphone could be opened' : 'the microphone failed (' + String(e).slice(0, 40) + ')');
  const micErr = e => (e && e.name === 'Timeout' ? 'no answer' : String((e && e.name) || e || 'error'));
  // said at once where the person looks, once a note: a notice in front of you in a headset, the strip by the button on a page
  function noVoice(why) {
    if (!N.rec || N.told === why) return;
    N.told = why;
    log('note no voice', { why });
    const t = 'No voice: ' + micWhy(why, true);
    if (N.kind === 'headset') notice(t, why === 'silence' ? 'Is the microphone muted? The note still goes, with its pictures and pins.' : 'The note still goes, with its pictures and pins. For voice, allow the microphone once on the 2D page (its round button).', 8000);
    else strip(t + '.' + (why === 'silence' ? ' Is it muted?' : '') + ' Your note keeps its pictures and pins: tap to pin, press again to send.');
  }
  function level() {
    if (!M.an) return 0;
    try { M.an.getByteTimeDomainData(M.buf); let s = 0; for (let i = 0; i < M.buf.length; i++) { const v = (M.buf[i] - 128) / 128; s += v * v; } N.level = Math.min(1, Math.sqrt(s / M.buf.length) * 4); } catch (e) { N.level = 0; }
    return N.level;
  }
  // the recorder on the open stream: a chunk a second; the blob when it stops
  function recStart(stream) {
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
    M.chunks = []; M.blob = null;
    const mr = M.mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    M.type = mr.mimeType || type || 'audio/webm';
    M.off = Math.max(0, (clock() - N.t0) / 1000);
    M.done = new Promise(res => {
      mr.ondataavailable = e => { if (e.data && e.data.size) M.chunks.push(e.data); };
      mr.onstop = () => { M.blob = M.chunks.length ? new Blob(M.chunks, { type: M.type }) : null; M.chunks = []; M.state = 'off'; res(M.blob); };
      mr.onerror = () => res(null);
    });
    mr.start(1000); M.state = 'rec';
    meterOn();
  }

  // ------------------------------------------------------------------ pictures --
  const bar = () => (HOST.renderer ? HOST.renderer : null);
  const blank = d => { for (let i = 0; i < d.length; i += 61) if (d[i]) return false; return true; };
  // the canvas to a JPEG as base64 (toBlob, 3 s, else toDataURL)
  async function encode(cv) {
    let url = '';
    try {
      const blob = await new Promise((res, rej) => { const to = setTimeout(() => rej(new Error('slow')), 3000); cv.toBlob(b => { clearTimeout(to); b ? res(b) : rej(new Error('none')); }, 'image/jpeg', 0.82); });
      url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
    } catch (e) { url = cv.toDataURL('image/jpeg', 0.82); }
    return String(url).replace(/^data:[^,]*,/, '');
  }
  function scaled(src, w, h, maxW) {
    const k = Math.min(1, (maxW || NOTE.shotW) / w), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    cv.getContext('2d').drawImage(src, 0, 0, w, h, 0, 0, cv.width, cv.height);
    return cv;
  }
  // a headset's frame: the layer's framebuffer, the left eye's viewport, flipped; the binding it had put back
  function grabXR(maxW) {
    const r = bar(), gl = r && r.getContext && r.getContext();
    if (!gl) throw new Error('no GL context');
    const s = HOST.session || (r.xr && r.xr.getSession && r.xr.getSession()), layer = s && s.renderState && s.renderState.baseLayer, fb = layer && layer.framebuffer;
    if (!layer || !fb) throw new Error('no layer framebuffer');
    let vp = null;
    try { const c = r.xr.getCamera(G(() => HOST.cur.peek('GL.camera'), null)); const v = c && c.cameras && c.cameras[0] && c.cameras[0].viewport; if (v && v.z > 0 && v.w > 0) vp = { x: v.x, y: v.y, w: v.z, h: v.w }; } catch (e) { /* the left half */ }
    const fw = layer.framebufferWidth || 0, fh = layer.framebufferHeight || 0;
    if (!vp) { if (!fw || !fh) throw new Error('no viewport'); vp = { x: 0, y: 0, w: Math.floor(fw / 2), h: fh }; }
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, tgt = two ? gl.READ_FRAMEBUFFER : gl.FRAMEBUFFER;
    const prev = gl.getParameter(two ? gl.READ_FRAMEBUFFER_BINDING : gl.FRAMEBUFFER_BINDING);
    const px = new Uint8Array(vp.w * vp.h * 4);
    try { gl.bindFramebuffer(tgt, fb); gl.readPixels(vp.x, vp.y, vp.w, vp.h, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    finally { gl.bindFramebuffer(tgt, prev); }
    if (blank(px)) throw new Error('the frame read back empty');
    const flip = new Uint8ClampedArray(px.length), row = vp.w * 4;
    for (let y = 0; y < vp.h; y++) flip.set(px.subarray((vp.h - 1 - y) * row, (vp.h - y) * row), y * row);
    for (let i = 3; i < flip.length; i += 4) flip[i] = 255;   // (AR's cleared alpha would make it see-through)
    const cv = document.createElement('canvas'); cv.width = vp.w; cv.height = vp.h;
    cv.getContext('2d').putImageData(new ImageData(flip, vp.w, vp.h), 0, 0);
    return scaled(cv, vp.w, vp.h, maxW);
  }
  // a page's: the WebGL canvas as it is drawn (this task, right after the story's frame), pins' markers on it at the end
  function grabPage(end, maxW) {
    const r = bar(), cv = r && r.domElement;
    if (!cv || !cv.width) throw new Error('no canvas');
    const out = scaled(cv, cv.width, cv.height, maxW), c = out.getContext('2d');
    const d = c.getImageData(0, 0, out.width, out.height).data;
    if (blank(d)) throw new Error('the canvas read back empty');
    if (end && N.kind === 'page') {
      const rc = cv.getBoundingClientRect(), k = out.width / Math.max(1, rc.width);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const p of N.pins) {
        if (typeof p.x !== 'number' || p.x < rc.left || p.x > rc.right || p.y < rc.top || p.y > rc.bottom) continue;
        const x = (p.x - rc.left) * k, y = (p.y - rc.top) * k, rad = 14;
        c.beginPath(); c.arc(x, y, rad, 0, 7); c.fillStyle = 'rgba(255,60,60,0.92)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
        c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.fillText(String(p.n), x, y + 1);
      }
    }
    return out;
  }
  // the wrap's hook (index.html, outermost after the controllers' guard): only when a picture is wanted. Never throws
  function frame(t) {
    if (R.on) runFrame(t);
    heldCheck();
    const w = N.want;
    if (!w) return;
    // (Sharp text, v176: the story panel is a layer, and the eye buffer has a hole where it is; the panels drawn as ever
    // for a frame or two first, so the picture shows them)
    if (inSession() && HOST.xr && HOST.xr.sharpPause && !HOST.xr.sharpPause()) return;
    N.want = '';
    const i = w === 'start' ? 0 : 1, end = i === 1, at = w;
    let cv = null, err = '';
    try { cv = inSession() ? grabXR() : grabPage(end); } catch (e) { err = String(e && e.message || e); }
    if (cv) N.shots[i] = encode(cv).then(data => ({ at, type: 'image/jpeg', w: cv.width, h: cv.height, data }), e => ({ at, err: 'encode: ' + (e && e.message) }));
    else N.shots[i] = Promise.resolve({ at, err: err || 'no picture' });
    if (err) log('note picture failed', { at, err });
  }
  // a picture asked for: taken in the next frame (the one after the hold was taken), or given up after a while
  function wantShot(w) {
    N.want = w;
    const i = w === 'start' ? 0 : 1;
    N.shots[i] = null;
    return new Promise(res => {
      const t0 = clock();
      const wait = () => {
        if (N.shots[i]) { N.shots[i].then(res); return; }
        if (clock() - t0 > (w === 'end' ? 2500 : 4000)) { if (N.want === w) N.want = ''; N.shots[i] = Promise.resolve({ at: w, err: 'no frame was drawn' }); res(N.shots[i]); return; }
        setTimeout(wait, 40);
      };
      wait();
    });
  }

  // ------------------------------------------------------------------ the context --
  function device() {
    const ua = navigator.userAgent;
    if (/OculusBrowser|Quest|Pico|Wolvic/i.test(ua)) return 'headset';
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
    if (/iPhone|Android|Mobile/i.test(ua)) return 'phone';
    return 'desktop';
  }
  // the headset settings that bear on what a note shows (the context's, and a replay snapshot's when perfrun.js is not here)
  function settingsNow() {
    const x = HOST.xr || {}, o = {};
    for (const k of ['labels', 'cards', 'free', 'subs', 'sfx', 'voice', 'walk', 'turn', 'fps', 'hz', 'sharp']) { try { if (typeof x[k] === 'function') o[k] = x[k](); } catch (e) { /* left out */ } }
    try { if (HOST.occlusion) { o.occl = HOST.occlusion.mode(); if (HOST.occlusion.smooth) o.occlSmooth = HOST.occlusion.smooth(); } } catch (e) { /* left out */ }
    try { if (HOST.panels) o.panels = HOST.panels.get(HOST.curKey); } catch (e) { /* left out */ }
    return o;
  }
  function context() {
    const c = {}, set = (k, fn) => { try { const v = fn(); if (v !== undefined) c[k] = v; } catch (e) { /* left out */ } };
    set('release', () => N.rel || undefined);
    set('format', () => (HOST.collab && HOST.collab.format) || undefined);
    set('shell', () => (HOST.shell ? { n: HOST.shell.n, id: HOST.shell.id } : undefined));
    // (v273: in a headset session the page's address waits for the session's end, HOST.urlLater: where you are instead)
    set('url', () => clean(location.origin + location.pathname + (HOST.session && HOST.urlLater != null && HOST.addr ? HOST.addr(HOST.urlLater) : location.hash)));
    set('device', device);
    set('ua', () => navigator.userAgent);
    set('browser', () => (/OculusBrowser\/([\d.]+)/.exec(navigator.userAgent) || [])[1] || undefined);
    set('screen', () => ({ w: innerWidth, h: innerHeight, dpr: +(devicePixelRatio || 1).toFixed(2) }));
    set('xr', () => (HOST.session ? (/ar/i.test(HOST.mode || '') && !/vr/i.test(HOST.mode || '') ? 'ar' : 'vr') : ''));
    set('focus', () => (HOST.focus ? !!HOST.focus() : undefined));
    set('story', () => HOST.curKey || '');
    // (which three.js drew it, v364, plan row TJ: the revision, the repairs three-compat.js made, and what this device asked)
    set('three', () => (typeof THREE !== 'undefined' ? { rev: String(THREE.REVISION || ''), repairs: THREE.COMPAT && THREE.COMPAT.repairs ? THREE.COMPAT.repairs.length : null, asked: String(self.THREE_ASKED || '') } : undefined));
    const A = G(() => HOST.cur.collab.APP, null);
    if (A) {
      set('mode', () => A.mode);
      set('t', () => +(+A.t || 0).toFixed(2));
      set('playing', () => !!A.playing);
      set('chapter', () => {
        const ch = HOST.cur.peek('CH'), t = +A.t || 0;
        if (!Array.isArray(ch) || !ch.length) return undefined;
        let i = 0; for (let k = 1; k < ch.length; k++) if (t >= (ch[k].na !== undefined ? ch[k].na : ch[k].a)) i = k;
        const e = ch[i]; return { i, key: e.key, title: typeof e.name === 'string' ? e.name : (e.title || '') };
      });
    }
    set('state', () => {
      const s = HOST.cur && HOST.cur.collab && HOST.cur.collab.state && HOST.cur.collab.state();
      if (s === undefined) return undefined;
      const j = JSON.stringify(s);
      return j.length > 16384 ? { cut: true, text: j.slice(0, 16384) } : s;
    });
    if (HOST.curKey === 'studio') set('studio', () => {
      const s = HOST.cur.peek('STUDIO.state()') || {};
      const n = v => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : +v || 0);
      return { source: s.source, scene: s.scene, edit: s.edit, sel: s.sel, items: n(s.items), unsaved: s.unsaved };
    });
    set('room', () => (L.room ? L.room() : undefined));
    set('settings', settingsNow);
    set('run', () => (R.on ? { id: R.id, nonce: R.nonce } : undefined));   // (a note recorded during a run names it)
    set('perf', () => { const p = HOST.perf && HOST.perf.stats && HOST.perf.stats(); const f = L.fps ? L.fps() : 0; return Object.assign({}, p ? { tri: Math.round(p.tri), calls: Math.round(p.calls), js: +p.js.toFixed(2) } : {}, f ? { fps: f } : {}); });
    set('log', () => (window.__collabLog || []).slice(-60).map(e => clean('+' + e.t + ' ' + e.ev + ' ' + JSON.stringify(Object.assign({}, e, { t: undefined, n: undefined, ev: undefined })))).join('\n'));
    return c;
  }
  fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(v => { if (v && typeof v.version === 'string') N.rel = v.version; }).catch(() => {});

  // ------------------------------------------------------------------ the replay snapshot (tools/bench/SPEC.md 24.2) --
  // In developer mode a note recorded in a headset session carries what the bench needs to stand where the person stood:
  // the story, its fingerprint, mode, chapter, story time, tab, collab.state() and the head's pose in the story's frame
  // (GL.rig). Read once, as Record is pressed: no frame hook, no buffer, no movement kept. Never on the main site, in a
  // shared room or during a bench job, only with devReplay not 'off' and only while the relay's last ping said bench: true
  // (a relay without --bench drops it anyway); post() sends it only to that relay. No name, room code or address in it
  const SNAP = { deny: 'stories.lbi-netmed.com', state: 16384, every: 60000 };   // (BENCH_DENY, as bench.js's)
  const PG = { base: '', bench: false, at: 0, busy: null };   // the relay's last ping: its address and whether it runs the bench
  const replayOn = () => G(() => localStorage.getItem('devReplay') !== 'off', true);
  function ping() {
    if (PG.busy) return PG.busy;
    if (!L.relayFind) return Promise.resolve(PG.bench);
    PG.busy = (async () => {
      let base = '', j = null;
      try {
        const r = await L.relayFind();
        if (r && r.base) {
          base = r.base;
          const ab = new AbortController(), to = setTimeout(() => ab.abort(), 8000);
          try { const res = await fetch(r.base + '/api/ping', { cache: 'no-store', signal: ab.signal, headers: r.token ? { Authorization: 'Bearer ' + r.token } : {} }); if (res.ok) j = await res.json(); }
          catch (e) { /* no answer: not a bench relay for now */ } finally { clearTimeout(to); }
        }
      } catch (e) { /* no relay */ }
      Object.assign(PG, { base, bench: !!(j && j.bench === true), at: Date.now(), busy: null });
      return PG.bench;
    })();
    return PG.busy;
  }
  // (asked once a minute while developer mode and a session are on, and once as the notebook comes)
  function pingDue() { if (devOn() && L.relayFind && !PG.busy && (inSession() || !PG.at) && Date.now() - PG.at >= SNAP.every) ping(); }
  const r4 = v => Math.round(v * 1e4) / 1e4;
  function snap() {
    try {
      if (!devOn() || !inSession() || location.hostname === SNAP.deny || !replayOn() || !PG.bench) return null;
      if (G(() => !!HOST.bench.hold(), false) || G(() => !!HOST.collab.code, false) || G(() => !!(L.room && L.room()), false)) return null;
      const key = HOST.curKey || '', cur = HOST.cur, r = bar();
      if (!/^[a-z][a-z0-9-]{0,31}$/.test(key) || !cur || !r || !r.xr || typeof THREE === 'undefined') return null;
      const fp = String(G(() => HOST.packages.ran(key), '') || G(() => HOST.fp[key], '') || '').slice(0, 16);
      if (!/^[0-9a-f]{16}$/.test(fp)) return null;
      // the head in the story's frame: inverse(rig) * cam, cam as three.js last posed the XR camera (read as grabXR reads it)
      const cam = G(() => r.xr.getCamera(cur.peek('GL.camera')), null), re = G(() => cur.peek('Array.from(GL.rig.matrixWorld.elements)'), null);
      if (!cam || !cam.matrixWorld || !Array.isArray(re) || re.length !== 16) return null;
      const rig = new THREE.Matrix4().fromArray(re), m = rig.clone().invert().multiply(cam.matrixWorld);
      const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), rs = new THREE.Vector3();
      m.decompose(p, q, s); rig.decompose(new THREE.Vector3(), new THREE.Quaternion(), rs);
      const head = [p.x, p.y, p.z, q.x, q.y, q.z, q.w].map(r4), rigS = r4((rs.x + rs.y + rs.z) / 3);
      if (!head.every(Number.isFinite) || !Number.isFinite(rigS)) return null;
      const A = G(() => cur.collab.APP, null), mode = A ? String(A.mode || '').slice(0, 32) : '', t = A ? +(+A.t || 0).toFixed(2) : 0;
      let chapter = -1;   // (-1: a story without chapters)
      const ch = G(() => cur.peek('CH'), null);
      if (A && Array.isArray(ch) && ch.length) { chapter = 0; for (let k = 1; k < ch.length; k++) if (t >= (ch[k].na !== undefined ? ch[k].na : ch[k].a)) chapter = k; }
      // (the explore tab on show: the story's own panel says which, as bench.js's tab step reads it)
      const tab = mode === 'explore' ? String(G(() => { const b = document.querySelector('#explore .tabs [aria-selected="true"]'); return b && b.dataset.tab; }, '') || G(() => cur.peek("typeof X !== 'undefined' && X.tab ? String(X.tab) : ''"), '') || '').slice(0, 32) || null : null;
      // (three: the revision that posed head, v364, plan row TJ: r187's XR camera is the left eye, 3 to 4 cm off r128's)
      const o = { v: 1, at: Date.now(), release: N.rel || G(() => 'networks-v' + HOST.shell.n, ''), shell: String(G(() => HOST.shell.id, '') || ''), story: key, fp, xr: /ar/i.test(HOST.mode || '') && !/vr/i.test(HOST.mode || '') ? 'ar' : 'vr',
        mode, chapter, t, playing: !!(A && A.playing), tab, head, rigS, state: {}, big: false, settings: {}, three: String(THREE.REVISION || '').slice(0, 32) };
      const st = G(() => cur.collab.state(), undefined);
      const sj = st && typeof st === 'object' && !Array.isArray(st) ? G(() => JSON.stringify(st), '') : '{}';
      if (sj.length > SNAP.state || !sj) { delete o.state; o.big = true; } else o.state = JSON.parse(sj);
      o.settings = G(() => HOST.perfRun.rec.info().settings, null) || settingsNow();
      return o;
    } catch (e) { log('snapshot not taken', { err: String(e && e.message || e).slice(0, 80) }); return null; }
  }
  // Snapshot with notes (the Debug tab's Notes page): off keeps none, and drops it from notes still in the outbox
  async function replaySet(on) {
    try { if (on) localStorage.removeItem('devReplay'); else localStorage.setItem('devReplay', 'off'); } catch (e) { /* storage blocked */ }
    log('snapshot with notes', { on: !!on });
    if (!on) await outStrip();
    return replayOn();
  }
  async function outStrip() {
    DB.mem = DB.mem.map(e => (e.note && e.note.snap ? Object.assign({}, e, { note: Object.assign({}, e.note, { snap: undefined }) }) : e));
    const d = await db();
    if (!d) return;
    try {
      for (const e of await req(d.transaction('outbox').objectStore('outbox').getAll())) {
        if (!e || !e.note || !e.note.snap) continue;
        const n = Object.assign({}, e.note); delete n.snap;
        await req(d.transaction('outbox', 'readwrite').objectStore('outbox').put(Object.assign({}, e, { note: n })));
      }
    } catch (e) { /* the next post leaves it out anyway */ }
  }

  // ------------------------------------------------------------------ recording --
  const nonce = () => { const a = 'abcdefghijklmnopqrstuvwxyz0123456789', b = new Uint8Array(16); try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 16; i++) b[i] = Math.random() * 256; } return Array.from(b, v => a[v % 36]).join(''); };
  const b64 = blob => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).replace(/^data:[^,]*,/, '')); fr.onerror = () => res(''); fr.readAsDataURL(blob); });
  let tick = 0;
  function start(why) {
    if (N.rec || N.asking || !devOn()) return false;
    // (on a page the microphone is asked for first, as the button is pressed and never on load: the browser's question
    // comes before the person speaks, and a refusal is known before; the note then goes without voice, said. M1)
    if (!inSession() && micThere() && !micLive()) {
      const ask = N.asking = { why: why || '', ck: CKV.next };
      CKV.next = null;
      log('note asks for the microphone', { why });
      strip('Asking for the microphone: answer the browser\'s question, then speak.');
      paint(); ckBump();
      micAsk(NOTE.askPage).then(() => '', e => micErr(e)).then(err => {
        if (N.asking !== ask) return;   // (cancelled meanwhile, or developer mode turned off)
        N.asking = null; CKV.next = ask.ck;
        if (!begin(ask.why, err)) CKV.next = null;
        ckBump();
      });
      return true;
    }
    return begin(why, micThere() || inSession() ? '' : 'no microphone');
  }
  // the note itself: pre (a page's answer known before: '' the microphone is open, else why there is no voice)
  function begin(why, pre) {
    if (N.rec || !devOn()) return false;
    const headset = inSession(), seq = ++N.seq;
    N.rec = true; N.how = why || ''; N.kind = headset ? 'headset' : 'page'; N.t0 = clock(); N.at = Date.now(); N.pins = []; N.shots = [null, null]; N.cancel = false; N.pinsUntil = 0;
    N.sess = headset; N.noAudio = ''; N.told = ''; N.heard = 0; N.peak = 0; N.micP = null; N.startP = wantShot('start');
    // (a replay snapshot as Record is pressed, 24.2; a test line's tag when the test list started it, 28.2)
    N.snap = headset ? snap() : null; N.ck = CKV.next; CKV.next = null; ckBump();   // (the test list's Record off while any note records)
    log('note start', { kind: N.kind, why, snap: !!N.snap, check: N.ck ? N.ck.id : undefined });
    if (headset) { if (L.sfx) L.sfx('toggleOn'); if (L.pulse && N.src) L.pulse(N.src, 0.3, 40); }
    else strip('Recording: tap or click anywhere to pin it. Press again to send.');
    const mine = () => N.rec && N.seq === seq;
    // (a microphone that answers late, while this note still records, records the rest of it)
    const late = () => {
      const p = M.pending;
      if (p && N.noAudio === 'no answer') p.then(s => {
        if (!mine() || M.mr) return;
        N.noAudio = ''; N.told = ''; recStart(s); log('note microphone late', { after: +rel().toFixed(2) });
        if (headset) notice('The microphone answered', 'Your voice is recorded from now.', 4000); else strip('Recording, with voice from now: tap or click anywhere to pin it. Press again to send.');
      }, () => {});
    };
    if (pre) { N.noAudio = pre; noVoice(pre); late(); }
    else if (micThere()) {
      // (asked as it begins in a headset, so the first words are not clipped while it opens; a page's is open already.
      // No answer, a refusal: said at once, and the note goes on without voice)
      N.micP = micAsk(headset ? NOTE.askHeadset : NOTE.askPage).then(s => { if (!mine()) { micKeepOpen(); return; } recStart(s); }, e => {
        if (!mine()) return;
        N.noAudio = micErr(e); noVoice(N.noAudio); late();
      });
    } else { N.noAudio = 'no microphone'; noVoice(N.noAudio); }
    clearInterval(tick);
    tick = setInterval(() => { if (!N.rec) return; if ((clock() - N.t0) / 1000 >= NOTE.max) { stop(true); return; } hear(); }, 250);
    paint();
    return true;
  }
  async function stop(send) {
    if (N.asking) { N.asking = null; log('note cancelled', { asking: true }); strip('Note cancelled.'); ckBump(); paint(); return; }   // (still asking: nothing recorded)
    if (!N.rec) return;
    hear();   // (the last moments, before the recorder stops)
    const quiet = silent(NOTE.hushEnd);   // (the whole note, NOTE.hushEnd s heard at least)
    N.rec = false; clearInterval(tick);
    const dur = Math.max(0, (clock() - N.t0) / 1000), cancel = !send || N.cancel, headset = N.kind === 'headset';
    N.pinsUntil = clock() + (headset ? NOTE.pinsHeadset : NOTE.pinsPage);
    const pins = N.pins.slice(), at = N.at, kind = N.kind, startP = N.startP, offA = M.off, micP = N.micP, noAudio = N.noAudio, sn = N.snap, ck = N.ck;
    N.snap = null; N.ck = null; ckBump();
    if (headset && L.sfx) L.sfx('toggleOff');
    N.busy++;
    const endP = cancel ? Promise.resolve(null) : wantShot('end');
    if (N.src) { N.spent = N.src; N.src = null; }   // (whatever stopped it, the hold is over)
    const mr = M.mr, done = M.done;   // (a new note may begin during the awaits: its recorder is not ours to clear)
    try { if (mr && mr.state !== 'inactive') mr.stop(); } catch (e) { /* stopped */ }
    const blob = mr ? await Promise.race([done, new Promise(r => setTimeout(() => r(null), 4000))]) : null;
    if (M.mr === mr) { M.mr = null; meterOff(); }
    if (micLive() && !N.rec) micKeepOpen();
    if (cancel) { N.busy--; notice('Note cancelled', '', 2000); strip('Note cancelled.'); N.pinsUntil = 0; log('note cancelled', {}); paint(); return; }
    const shots = [await startP, await endP].filter(Boolean);
    const note = { v: 1, nonce: nonce(), at, dur: +dur.toFixed(2), kind, name: G(() => L.name(), '') || undefined, audio: null, shots, pins, context: context() };
    // (no voice: the record says why, so the cloud's list says it; a silent recording still goes, its audioErr 'silence'.
    // A note over before the microphone recorded, under 1 s or before its wait ran out, is 'too short', no fault of the
    // microphone's: the review of M1)
    if (blob && blob.size) { note.audio = { type: blob.type || 'audio/webm', data: await b64(blob), off: +offA.toFixed(2) }; if (quiet) note.audioErr = 'silence'; }
    else note.audioErr = noAudio || (mr && dur >= 1 ? 'nothing recorded' : mr || micP ? 'too short' : 'no microphone');
    if (sn && replayOn()) note.snap = sn;
    if (ck) note.check = ck;
    N.busy--;
    log('note made', { dur: note.dur, pins: pins.length, audio: !!note.audio, shots: shots.map(s => s.err ? 'err' : 'ok') });
    await deliver(note);
    paint();
  }
  const rel = () => (clock() - N.t0) / 1000;
  // a headset press while recording: a pin (the press still does what it does)
  function pin(e) {
    if (!N.rec || N.kind !== 'headset' || !e) return;
    try {
      const s = HOST.session, src = e.inputSource;
      let i = -1; try { i = [...s.inputSources].indexOf(src); } catch (x) { /* gone */ }
      const h = L.pinHit ? L.pinHit(i) : null;
      const P = { n: N.pins.length + 1, t: +rel().toFixed(3), hand: (src && src.hand ? 'hand-' : '') + ((src && src.handedness) || '') };
      if (h) { P.p = h.p.map(v => +v.toFixed(3)); if (h.room) P.room = h.room.map(v => +v.toFixed(3)); P.hit = h.hit; } else P.hit = { kind: 'none' };
      N.pins.push(P);
      log('note pin', { note: P.n, kind: P.hit && P.hit.kind });
    } catch (x) { /* never in the way */ }
  }
  const elOf = x => {
    if (!x) return { tag: '' };
    const tag = String(x.tagName || '').toLowerCase();
    if (tag === 'canvas') return { tag };
    return { tag, id: String(x.id || '').slice(0, 60), cls: String(typeof x.className === 'string' ? x.className : '').slice(0, 60), text: String(x.innerText || x.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
  };
  // a page's pointerdown anywhere (capture, never stopped)
  function pagePin(ev) {
    if (!N.rec || N.kind !== 'page') return;
    try {
      if (ev.target && ev.target.closest && ev.target.closest('#noteBtn')) return;
      const el = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target;
      N.pins.push({ n: N.pins.length + 1, t: +rel().toFixed(3), x: Math.round(ev.clientX), y: Math.round(ev.clientY), el: elOf(el) });
      marks();
    } catch (x) { /* never in the way */ }
  }


  // ------------------------------------------------------------------ run logs --
  // Record a run (the owner, 22 November 2026: "push logs right into the relay when needed, grab them from there same as the
  // developer notes, then I could do a run and you get all the frame times etc."; tools/notes/SPEC.md, "Run logs").
  // Developer mode only, this device's own, never in a room's keys or collab.state(). While on: every frame's interval
  // (the frame hook's time: the XR frame's in a session) and HOST.perf's counts of the story's frame, a row a second
  // (RUN_COLS), and events as they happen; sent to the relay in parts every 30 s, on stop and as the page is hidden.
  // (plan row OL, 16 December 2026: dage, the depth's age in AR, ms since real-world occlusion's last frame with depth: -1
  // none yet this session, null outside AR, occlusion not loaded or no depth wanted (HOST.occlusion.age()); occlusion.js adds
  // its own events, occl. 19 columns of the relay's 40, relay/notes.mjs)
  const RUN_COLS = ['w', 'story', 'mode', 't', 'ch', 'sets', 'n', 'avg', 'p95', 'max', 'over', 'tri', 'calls', 'pts', 'js', 'hz', 'q', 'xr', 'dage'];
  // (v330: recMax, a run the room's switch started, Record every device, at most 30 minutes; hands, the hand lines every 10 s)
  const RUNT = { part: 30000, max: 2 * 3600 * 1000, recMax: 30 * 60 * 1000, hands: 10000, keep: 7200, hzs: [30, 45, 48, 50, 60, 72, 75, 80, 90, 100, 120, 144, 165, 240] };
  const R = { on: false, auto: false, rec: null, recLast: null, id: '', nonce: '', at: 0, p0: 0, seq: 0, rows: [], queue: [], keep: [], sending: false, err: '', sent: 0, rowsN: 0, lastPart: 0,
    sec: null, lastT: 0, lastFrame: 0, lfN: -1, key: undefined, mode: undefined, xr: undefined, ch: undefined, q: undefined, chFor: null, CH: null, hzEst: 0, ended: null };
  const r1 = v => Math.round(v * 10) / 10;
  const runSec = () => ({ w0: Date.now(), p0: performance.now(), dts: [], js: 0, jsN: 0, tri: 0, calls: 0, pts: 0 });
  const runApp = () => G(() => HOST.cur.collab.APP, null);
  const runXr = () => (HOST.session ? (/ar/i.test(HOST.mode || '') && !/vr/i.test(HOST.mode || '') ? 'ar' : 'vr') : '');
  const runQ = () => (HOST.session && HOST.xr && HOST.xr.aq ? G(() => { const q = HOST.xr.aq(); return q.level + (q.low ? 'r' : ''); }, '') : '');
  function runEv(ev, o) {
    if (!R.on) return;
    R.rows.push(Object.assign({ w: Date.now(), ev }, o || {}));
  }
  // the chapter the story's clock is in (as context() finds it), its CH looked up once a story
  function runChapter(A) {
    if (!A) return null;
    if (R.chFor !== HOST.cur) { R.chFor = HOST.cur; R.CH = G(() => { const c = HOST.cur.peek('CH'); return Array.isArray(c) && c.length ? c : null; }, null); }
    const ch = R.CH, t = +A.t || 0;
    if (!ch) return null;
    let i = 0; for (let k = 1; k < ch.length; k++) if (t >= (ch[k].na !== undefined ? ch[k].na : ch[k].a)) i = k;
    return i;
  }
  // the story, its mode and the session, looked at every frame and every second (cheap)
  function runWatch() {
    const key = HOST.curKey || '', A = runApp(), mode = A ? String(A.mode || '') : '', xr = runXr();
    if (key !== R.key) { if (R.key !== undefined) runEv('story', { story: key, from: R.key }); R.key = key; R.ch = undefined; }
    if (mode !== R.mode) { if (R.mode !== undefined) runEv('mode', { mode, story: key }); R.mode = mode; }
    if (xr !== R.xr) { if (R.xr !== undefined) runEv('xr', { xr, hz: G(() => HOST.xr.aq().rate, 0) || undefined }); R.xr = xr; R.lastT = 0; }
  }
  function runFrame(t) {
    const now = performance.now(), tt = Number.isFinite(t) && t > 0 ? t : now;
    runWatch();
    const S = R.sec || (R.sec = runSec());
    if (R.lastT && tt > R.lastT) { const dt = tt - R.lastT; if (dt < 1000) S.dts.push(dt); else runEv('gap', { ms: Math.round(dt) }); }
    R.lastT = tt; R.lastFrame = now;
    const lf = HOST.perf && HOST.perf.last ? HOST.perf.last() : null;
    if (lf && lf.n !== R.lfN) { R.lfN = lf.n; S.js += lf.js; S.jsN++; S.tri += lf.tri; S.calls += lf.calls; S.pts += lf.pts; }
    if (now - S.p0 >= 1000) runRow(now);
  }
  // the second's row (none for a second without frames), and the chapter's and quality's events
  function runRow() {
    const S = R.sec; R.sec = runSec();
    const A = runApp(), ch = runChapter(A), q = runQ();
    if (ch !== R.ch) { if (ch !== null) runEv('chapter', { story: R.key, ch, key: G(() => R.CH[ch].key, ''), t: A ? +(+A.t || 0).toFixed(2) : null }); R.ch = ch; }
    if (q !== R.q) { if (R.q !== undefined && q) runEv('quality', { from: R.q, to: q, why: G(() => String(HOST.xr.aq().why || '').slice(0, 120), '') }); R.q = q; }
    const d = S.dts, n = d.length;
    if (!n) return;
    d.sort((a, b) => a - b);
    let sum = 0; for (const x of d) sum += x;
    // the display's rate: the session's own; on a page found from the frames (the fastest steady tenth, the highest seen)
    let hz = HOST.session ? G(() => HOST.xr.aq().rate, 0) : 0;
    if (!hz) {
      const fast = 1000 / d[Math.floor(n * 0.1)], snap = RUNT.hzs.reduce((b, h) => (Math.abs(h - fast) < Math.abs(b - fast) ? h : b), 60);
      if (n >= 10 && snap > R.hzEst) R.hzEst = snap;
      hz = R.hzEst || 60;
    }
    const lim = 1500 / hz;
    let over = 0; for (const x of d) if (x > lim) over++;
    const sets = G(() => HOST.cur.peek("typeof GL !== 'undefined' && GL.sets ? Object.keys(GL.sets).filter(k => GL.sets[k].group && GL.sets[k].group.visible).join('+') : ''"), '') || '';
    const jn = S.jsN;
    R.rows.push([S.w0, R.key || '', R.mode || '', A ? +(+A.t || 0).toFixed(2) : null, ch, String(sets).slice(0, 120), n, r1(sum / n), r1(d[Math.min(n - 1, Math.ceil(n * 0.95) - 1)]), r1(d[n - 1]), over,
      jn ? Math.round(S.tri / jn) : null, jn ? Math.round(S.calls / jn) : null, jn ? Math.round(S.pts / jn) : null, jn ? +(S.js / jn).toFixed(2) : null, hz, q, R.xr || '',
      R.xr === 'ar' ? G(() => (HOST.occlusion && HOST.occlusion.age ? HOST.occlusion.age() : null), null) : null]);
    R.rowsN++;
  }
  // the run's context as it begins: never a room's names or a story's state (a run is frame times)
  function runContext() {
    const c = context(), o = {};
    for (const k of ['release', 'format', 'shell', 'url', 'device', 'ua', 'browser', 'screen', 'xr', 'story', 'settings', 'three']) if (c[k] !== undefined) o[k] = c[k];
    try { if (HOST.xr && HOST.xr.aq) { const q = HOST.xr.aq(); o.aq = { auto: q.auto, level: q.level, rate: q.rate, rateStep: q.rateStep }; } } catch (e) { /* left out */ }
    return o;
  }
  // a call to the relay's logs API: { ok, j } or { ok: false, err, drop } (drop: refused for good)
  async function runPost(path, body, keep, hush) {
    const r = L.relayFind ? await L.relayFind() : null;
    if (!r || !r.base) return { ok: false, err: 'no relay', none: true };
    const ab = new AbortController(), to = setTimeout(() => ab.abort(), 30000);
    try {
      const res = await fetch(r.base + path, { method: 'POST', cache: 'no-store', signal: ab.signal, keepalive: !!keep && body.length < 60000,
        headers: Object.assign({ 'Content-Type': 'application/json' }, r.token ? { Authorization: 'Bearer ' + r.token } : {}), body });
      let j = null;
      try { j = await res.json(); } catch (e) { /* not JSON */ }
      // (a run recorded by itself never brings up the password prompts: a 401 is only "no relay that takes logs here")
      // (nor one the room's switch started, v330: twenty headsets asking for a password at once)
      try { if (L.relaySaw && !((hush || R.auto || R.rec || R.recLast) && res.status === 401)) L.relaySaw(r.base, res.status, r.token || '', j); } catch (e) { /* no prompt */ }
      if ((res.status === 201 || res.status === 200) && j) return { ok: true, j };
      return { ok: false, err: 'the relay answered ' + res.status + (j && j.error ? ': ' + j.error : ''), drop: res.status === 400 || res.status === 404 || res.status === 413 || res.status === 507, full: res.status === 413 || res.status === 507,
        none: res.status === 401 || res.status === 404 || res.status === 405 };
    } catch (e) { return { ok: false, err: navigator.onLine === false ? 'offline' : 'the relay could not be reached' }; }
    finally { clearTimeout(to); }
  }
  // (v330) an earlier run's unsent parts, kept as a new run began (runStart): sent before the new run's, each run under its own
  // id, at most three runs kept (a reload loses them, as it loses any unsent part). A part refused for good is let go
  async function keptSend(keep) {
    while (R.keep.length) {
      const o = R.keep[0];
      if (!o.id) {
        const x = await runPost('/api/logs', JSON.stringify(Object.assign({ v: 1, nonce: o.nonce, at: o.at, cols: RUN_COLS, context: o.ctx }, o.room ? { why: 'room' } : {})), keep, o.room);
        if (!x.ok || !x.j.id) { if (x.drop) { R.keep.shift(); log('run log kept: refused', { err: x.err }); continue; } return false; }
        o.id = String(x.j.id);
      }
      while (o.queue.length) {
        const x = await runPost('/api/logs/' + encodeURIComponent(o.id), JSON.stringify(o.queue[0]), keep, o.room);
        if (x.ok || x.drop) { o.queue.shift(); continue; }
        return false;
      }
      log('run log kept: sent', { id: o.id });
      R.keep.shift();
    }
    return true;
  }
  async function runSend(keep) {
    if (R.sending) return;
    R.sending = true;
    try {
      if (R.keep.length) await keptSend(keep);
      // (v330: a new run begun while this one's call was out (runStart, its parts kept): what came back is the kept run's)
      const nc = R.nonce, q = R.queue, gone = () => R.nonce !== nc || R.queue !== q;
      if (!R.id) {
        // (v330: a run the room's switch started says why: 'room', and is never pruned)
        const rc = R.rec || R.recLast;
        const x = await runPost('/api/logs', JSON.stringify(Object.assign({ v: 1, nonce: R.nonce, at: R.at, cols: RUN_COLS, context: runContext() }, R.auto && !rc ? { auto: true } : {}, rc ? { why: 'room' } : {})), keep);
        if (gone()) { const k = R.keep.find(o => o.nonce === nc); if (k && x.ok && x.j && x.j.id) k.id = String(x.j.id); return; }
        // (a run recorded by itself where no relay takes logs, or one that wants a password this device has not got: let go
        // without a word, its rows dropped; looked at again in ten minutes. Never the room's: it keeps its log, as by hand)
        if (R.auto && !rc && R.on && !x.ok && (x.none || x.full)) { autoDrop(x.err); return; }
        if (!x.ok || !x.j.id) { R.err = x.err || 'no id'; if (x.full) runStop('the relay is full'); return; }
        R.id = String(x.j.id); R.err = '';
        log('run log', { id: R.id });
      }
      while (q.length) {
        const p = q[0], x = await runPost('/api/logs/' + encodeURIComponent(R.id), JSON.stringify(p), keep);
        if (gone()) { if (x.ok && q[0] === p) q.shift(); return; }
        if (x.ok) { R.queue.shift(); R.sent++; R.err = ''; continue; }
        R.err = x.err;
        if (x.drop) { R.queue.shift(); log('run log part refused', { err: x.err }); if (x.full) runStop('the run is at its limit'); }
        break;
      }
    } finally { R.sending = false; bump(); }
  }
  // the rows so far as a part (end: the last), sent at once
  function runCut(end, keep) {
    if (R.rows.length || end) R.queue.push(Object.assign({ seq: R.seq++, rows: R.rows.splice(0) }, end ? { end: true } : {}));
    // (a relay that never answers: at most two hours of parts wait, the oldest go first)
    let n = R.queue.reduce((s, p) => s + p.rows.length, 0);
    while (n > RUNT.keep && R.queue.length > 1) n -= R.queue.shift().rows.length;
    R.lastPart = Date.now();
    runSend(keep);
  }
  function runStart(auto, rec) {
    if (R.on || (!devOn() && !rec)) return false;   // (v330: the room's switch records on every device, developer mode or not)
    errReset();
    // (v330: the last run's parts not sent yet are kept and sent first, not thrown away; an automatic run's go, as autoDrop's)
    if (R.queue.length && !R.auto) {
      R.keep.push({ id: R.id, nonce: R.nonce, at: R.at, room: !!R.recLast, ctx: runContext(), queue: R.queue });
      if (R.keep.length > 3) log('run log kept: dropped', { id: R.keep.shift().id || '' });
      log('run log kept', { id: R.id, parts: R.queue.length });
    }
    Object.assign(R, { on: true, auto: !!auto && !rec, rec: rec || null, recLast: null, id: '', nonce: nonce(), at: Date.now(), p0: performance.now(), seq: 0, rows: [], queue: [], err: '', sent: 0, rowsN: 0, lastPart: Date.now(),
      sec: null, lastT: 0, lastFrame: 0, lfN: -1, key: undefined, mode: undefined, xr: undefined, ch: undefined, q: undefined, chFor: null, CH: null, hzEst: 0, ended: null });
    runWatch();
    runEv('start', { story: R.key, mode: R.mode, xr: R.xr });
    log('run started', { auto: R.auto, room: !!rec });
    HT.at = Date.now();   // (the hand lines' first window starts with the run, whatever ran before)
    if (rec) {
      runEv('rec', { on: true, code: rec.code, by: rec.by, pos: rec.pos });
      notice(rec.mine ? 'Recording on every device' : 'Recording for the room', (rec.mine ? 'Every device in this room records' : rec.by + ' switched on Record every device: this device records') +
        ' a run log with its hands, for ' + recMaxSay() + ' at most, sent to the relay.', 5000);
      // (its parts each rec.pos x rec.gap later than the first in the members list: twenty headsets do not send at once)
      R.lastPart = Date.now() - RUNT.part + 1000 + rec.pos * rec.gap;
      bump();
      return true;
    }
    if (!R.auto) notice('Recording a run', 'Frame times, a row a second, sent to the relay every 30 s.', 3500);
    runCut(false);
    bump();
    return true;
  }
  function runStop(why) {
    if (!R.on) return false;
    if (R.sec && R.sec.dts.length) runRow();
    errCounts();
    runEv('stop', { why: why || '' });
    const secs = (performance.now() - R.p0) / 1000;
    const rec = R.rec;
    R.on = false; R.ended = { at: Date.now(), dur: secs, rec: !!rec }; R.recLast = rec; R.rec = null;
    // (the last part: R.on is off now, so runEv adds nothing more)
    R.queue.push({ seq: R.seq++, rows: R.rows.splice(0), end: true });
    R.lastPart = Date.now();
    log('run stopped', { why: why || '', rows: R.rowsN, auto: R.auto, room: !!rec });
    if (rec) recEnd(rec, why, secs);
    else {
      runSend();
      if (!R.auto) notice('Run recorded (' + mmss(secs) + ')', why ? 'Stopped: ' + why + '.' : 'Its log goes to the relay.', 3500);
    }
    bump();
    return true;
  }
  // ---- Record every device (v330; shared.js recStep: the room's key rec). roomRun(true, { code, by, mine, at, pos, gap })
  // as the switch is seen: a run started (developer mode or not), or the one recording here goes on as the room's; true, or
  // why not. roomRun(false, { why }) as it goes off or this device leaves the room: the run ends. Its last part is sent
  // pos x gap later (its place in the members list), and the notice then says whether the relay has it or it is kept here
  function roomRun(on, o) {
    o = o || {};
    if (on) {
      if (prOn()) return 'a performance run records here';
      if (benchOn()) return 'the headset bench is on';
      const rec = { code: String(o.code || '').slice(0, 8), by: String(o.by || 'someone').slice(0, 40), mine: !!o.mine, at: +o.at || 0, pos: Math.max(0, Math.min(29, +o.pos || 0)), gap: Math.max(0, +o.gap || 0), t0: performance.now() };
      if (R.on) {   // (a run of this device's own goes on as the room's: its relay entry marked so by the event)
        R.rec = rec; R.recLast = null; R.auto = false;
        runEv('rec', { on: true, code: rec.code, by: rec.by, pos: rec.pos, adopted: true });
        HT.at = Date.now();
        log('run log: the room\'s now', { id: R.id });
        notice(rec.mine ? 'Recording on every device' : 'Recording for the room', 'The run recording here goes on as the room\'s, with its hands, for ' + recMaxSay() + ' at most.', 5000);
        bump();
        return true;
      }
      // (the last run's parts still on their way, its last part waiting its turn: runStart keeps them, sent first)
      return runStart(false, rec) ? true : 'no run started';
    }
    if (!R.on || !R.rec) return false;
    return runStop(String(o.why || 'the room switched it off'));
  }
  // (the page hidden or closed meanwhile sends it at once: flush. A new run begun meanwhile keeps this one's parts, R.keep)
  async function recEnd(rec, why, secs) {
    const nc = R.nonce;
    await new Promise(r => setTimeout(r, rec.pos * rec.gap));
    for (let i = 0; i < 150 && R.sending; i++) await new Promise(r => setTimeout(r, 200));
    await runSend();
    for (let i = 0; i < 150 && R.sending; i++) await new Promise(r => setTimeout(r, 200));
    const k = R.nonce === nc ? null : R.keep.find(o => o.nonce === nc), id = R.nonce === nc ? R.id : k ? k.id : '';
    const sent = R.nonce === nc ? !!R.id && !R.queue.length : !k;
    log('run log: the room\'s sent', { id, sent, err: sent ? '' : R.err || '' });
    notice('Recording ended (' + mmss(secs) + ')', (why ? cap1(why) + '. ' : '') + (sent ? 'Sent to the relay' + (id ? ' as run ' + id : '') + '.' :
      'Kept on this device: ' + (R.err || 'not sent yet') + '. It is sent again every 30 s while this page is open (a reload loses it).'), 6000);
    bump();
  }
  const cap1 = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  const recMaxSay = () => (RUNT.recMax >= 60000 ? Math.round(RUNT.recMax / 60000) + ' minutes' : Math.round(RUNT.recMax / 1000) + ' s');
  // the hand lines (v330): every RUNT.hands, 'hands sent' and 'people drawn' (shared.js handLog); its sampling kept on each
  // second while a run records here (nothing sampled otherwise); never while a bench job or the performance run holds
  const HT = { at: 0 };
  function handTick() {
    const c = HOST.collab;
    if (!c || typeof c.handLog !== 'function' || pbHeld()) return;
    try {
      // (sampling that had stopped, after a bench job's or the performance run's hold, begins a new window: no line for the
      // few seconds before it)
      if (c.handLog('on') === 'new' || !HT.at) { HT.at = Date.now(); return; }
      if (Date.now() - HT.at < RUNT.hands) return;
      HT.at = Date.now();
      const o = c.handLog();
      if (o && o.sent) runEv('hands sent', o.sent);
      if (o && o.drawn) runEv('people drawn', o.drawn);
    } catch (e) { /* never in the way */ }
  }
  // a second's timer: a row when frames stop coming, the part every 30 s, developer mode, the two-hour limit
  function runTick() {
    xrVis();
    if (!R.on) { if ((R.queue.length || R.keep.length) && Date.now() - R.lastPart >= RUNT.part) { R.lastPart = Date.now(); runSend(); } autoTick(); return; }
    if (!devOn() && !R.rec) { runStop('developer mode is off'); return; }
    if ((R.auto || R.rec) && (prOn() || benchOn())) { runStop(prOn() ? 'a performance run began' : 'the headset bench is on'); return; }
    if (performance.now() - R.p0 > RUNT.max) { runStop('two hours is the most a run lasts'); return; }
    if (R.rec && performance.now() - R.rec.t0 > RUNT.recMax) { runStop(recMaxSay() + ' is the most the room\'s recording lasts'); return; }
    runWatch();
    pbTick();
    roomTick();
    handTick();
    if (R.sec && performance.now() - R.sec.p0 >= 1500) runRow();
    if (Date.now() - R.lastPart >= RUNT.part) runCut(false);
  }
  // ---- recorded by itself (v237; the owner, 29 November 2026: "i wonder if you are taking logs all the time anyway, if not
  // do so at least in developer mode, like just log everything like you would in perf tests"). In developer mode a run
  // records from the page's start (localStorage runAuto, this device's: on unless 'off'; the test pages set it off), marked
  // auto so the relay keeps only the newest of them; never while a performance run or the headset bench is on (each keeps
  // its own measurements); a relay that takes no logs here (none, 404, a password not given) lets it go quietly, and it is
  // tried again in ten minutes
  const AU = { next: 0, why: '' };
  const prOn = () => !!G(() => HOST.perfRun && HOST.perfRun.on(), false);
  const benchOn = () => !!G(() => HOST.bench && HOST.bench.on(), false);
  const autoWant = () => G(() => localStorage.getItem('runAuto') !== 'off', true);
  const autoSet = on => { try { localStorage.setItem('runAuto', on ? 'on' : 'off'); } catch (e) { /* storage blocked: this page only */ } AU.off = !on; };
  function autoTick() {
    if (R.on || AU.off || !devOn() || !autoWant() || prOn() || benchOn() || Date.now() < AU.next || !L.relayFind) return;
    // (v330: not while the last run's parts are still being sent, at most two minutes: a new run would take their place)
    if (R.sending || (R.queue.length && R.ended && Date.now() - R.ended.at < 120000)) return;
    runStart(true);
  }
  function autoDrop(why) {
    log('run by itself let go', { why: String(why || '').slice(0, 80) });
    AU.next = Date.now() + 600000; AU.why = String(why || '');
    Object.assign(R, { on: false, auto: false, rows: [], queue: [], id: '', ended: null, err: '' });
    bump();
  }
  // ---- a headset's session hidden (its system menu, taken off, asleep): the rows so far go at once, as a page's do
  // (v237: a headset going to sleep loses at most the part it was in)
  const XV = { s: null, vis: 'visible' };
  function xrVis() {
    const s = HOST.session || null;
    if (s !== XV.s) { XV.s = s; XV.vis = 'visible'; if (s) quiet(() => { s.addEventListener('visibilitychange', xrVis); s.addEventListener('inputsourceschange', pbInputs); }); }
    const v = s ? String(s.visibilityState || 'visible') : 'visible';
    if (v === XV.vis) return;
    const was = XV.vis; XV.vis = v;
    if (!R.on) { if (v === 'hidden') runFlush(); return; }
    if (v === 'visible') { if (was === 'hidden') { runEv('shown', { xr: v }); R.lastT = 0; } }
    else if (v === 'hidden') { runEv('hidden', { xr: v }); runCut(false, true); }
    // (v278: a system overlay over the session, and its end; the put-back trace below)
    else if (v === 'visible-blurred') runEv('blurred', { xr: v });
    if (v === 'visible' && was === 'visible-blurred') runEv('unblurred', { xr: v });
  }
  // a hand or controller coming or going in the session (v278, the put-back trace): 'inputs' { add, rem }, each a list such
  // as 'r-hand,l-ctrl'
  const pbSrc = l => Array.from(l || []).map(s => (s.handedness || '?').charAt(0) + '-' + (s.hand ? 'hand' : 'ctrl')).join(',').slice(0, 60);
  function pbInputs(e) { try { if (R.on && !pbHeld()) runEv('inputs', { add: pbSrc(e.added), rem: pbSrc(e.removed) }); } catch (x) { /* never in the way */ } }
  // ---- put back to the start (v278; the fault of 4 December 2026, networks-v277 on the worn Quest: a playing story went back
  // to t = 0 with the Stories cards up a few seconds after it began, inside the session, with nothing in the run's events).
  // While a run records in a session (developer mode), each story instance gets once, through its own scope (peek), wrappers
  // on xrFreshStart, APP.enterStory and APP.seek; a call that puts the story back writes 'putback' { story, t (before), to,
  // why, mode, cards, in, room, vis, hid, pick, land, s1..s4 }: s1..s4 the first four lines of the stack, a file and a line
  // each (no address, no query). The run's second (runTick, not a frame) also watches XR.stories going from false to true
  // (why 'cards') and APP.t falling back near 0 while the story plays (why 'tback'), both with no stack. Never while a
  // bench job or the performance run holds (a wrapper then only calls through); never throws into the story.
  // Every 'putback' also carries since (ms from the story instance's first second here) and btn (the buttons held at that
  // moment, e.g. 'r:0 l:1,3', a hand as 'r-hand'). (v278 also logged the Stories cards' warm-up, 'warm', and switched it off
  // after the first put-back: it was not the cause, and v279 took that out; the cause was a room joined by itself, below)
  const PB = { cur: null, probe: null, st: null, t: -1, mode: '', n: 0, n0: 0, at: 0, atFor: null };
  const pbSince = () => (PB.at ? Math.round(performance.now() - PB.at) : null);
  function pbBtn() {
    const out = [];
    try {
      for (const x of Array.from(HOST.session.inputSources || [])) {
        const h = (x.handedness || '?').charAt(0), gp = x.gamepad;
        if (!gp) { if (x.hand) out.push(h + '-hand'); continue; }
        const on = []; Array.from(gp.buttons || []).forEach((b, i) => { if (b && b.pressed) on.push(i); });
        out.push(h + ':' + on.join(','));
      }
    } catch (e) { /* gone */ }
    return out.join(' ').slice(0, 40);
  }
  const pbHeld = () => G(() => !!HOST.bench.hold(), false) || G(() => !!HOST.perfRun.hold(), false);
  const pbOn = () => R.on && !!HOST.session && devOn() && !pbHeld();
  // the stack's lines past this trace's own, as 'fn file:line' (the last two parts of the path, no query or hash)
  function pbStack() {
    const out = [];
    let st = '';
    try { st = String(new Error().stack || ''); } catch (e) { /* none */ }
    for (let l of st.split('\n')) {
      l = l.trim().replace(/^at\s+/, '');
      if (!l || /^Error\b/.test(l) || /\bpb[A-Z]\w*/.test(l) || /\/notes\.js[?#:]/.test(l) || /<computed>/.test(l)) continue;   // (and the narration's and the room's own wrappers)
      l = l.replace(/(?:blob:)?[a-z][a-z0-9+.-]*:\/\/[^\s/()]*((?:\/[^\s/()?#]*)*)(?:[?#][^\s():]*)?/gi, (m, p) => p.split('/').filter(Boolean).slice(-2).join('/'));
      out.push(G(() => cleanMsg(l), '').slice(0, 120));
      if (out.length >= 4) break;
    }
    return out;
  }
  function pbHit(why, t0, to) {
    try {
      if (!pbOn()) return;
      const A = runApp(), x = (PB.probe && G(() => PB.probe(true), null)) || [];
      const o = { story: HOST.curKey || '', t: Number.isFinite(+t0) ? +(+t0).toFixed(2) : null, to: Number.isFinite(+to) ? +(+to).toFixed(2) : null, why, mode: A ? String(A.mode || '') : '',
        cards: x[0] == null ? null : !!x[0], in: x[1] == null ? null : !!x[1], room: x[2] == null ? null : !!x[2], vis: x[3] || '', hid: +x[4] || 0, xcards: x[5] == null ? null : !!x[5],
        pick: !!G(() => HOST.picking, false), land: !!G(() => HOST.landingVR, false), since: pbSince(), btn: G(pbBtn, '') };
      pbStack().forEach((l, i) => { o['s' + (i + 1)] = l; });
      runEv('putback', o); PB.n++;
    } catch (e) { /* never in the way */ }
  }
  // once per story instance: the wrappers and the probe (a function in the story's scope, called only in runTick and pbHit)
  function pbHook(cur) {
    const A = G(() => cur.collab.APP, null);
    if (!A || typeof cur.peek !== 'function') return;   // (not ready: tried again in a second)
    PB.cur = cur; PB.probe = null; PB.st = null; PB.t = -1; PB.mode = '';
    PB.probe = G(() => cur.peek("(full) => typeof XR === 'undefined' ? null : full ? [XR.stories, XR.inStory, XR.inRoom, XR.session ? String(XR.session.visibilityState || '') : '', XR.hiddenAt ? Math.round(performance.now() - XR.hiddenAt) : 0, typeof xrCards === 'function' ? xrCards() : null] : !!XR.stories"), null);
    if (typeof PB.probe !== 'function') PB.probe = null;
    for (const name of ['enterStory', 'seek']) {
      const f = A[name];
      if (typeof f !== 'function' || f.__pb) continue;
      // (enterStory: every call in a session; seek: only one from 1 s or later back under 0.5 s)
      const w = function pbWrapped(...a) {
        const t0 = +A.t || 0, to = +a[0] || 0;
        if (name === 'enterStory' ? HOST.session : (to < 0.5 && t0 >= 1)) pbHit(name, t0, to);
        return f.apply(this, a);
      };
      w.__pb = true; A[name] = w;
    }
    const set = G(() => cur.peek("typeof xrFreshStart === 'function' ? (w => { if (!xrFreshStart.__pb) xrFreshStart = w(xrFreshStart); return true; }) : null"), null);
    if (typeof set === 'function') G(() => set(f => { const w = function pbFresh(...a) { pbHit('xrFreshStart', G(() => A.t, null), 0); return f.apply(this, a); }; w.__pb = true; return w; }), false);
  }
  // a second's look (runTick): the hooks for a new story instance; XR.stories from false to true; APP.t back near 0
  function pbTick() {
    if (!pbOn()) { PB.st = null; PB.t = -1; return; }
    const cur = HOST.cur;
    if (!cur || !HOST.curKey) return;
    if (cur !== PB.cur) { if (PB.atFor !== cur) { PB.atFor = cur; PB.at = performance.now(); } G(() => pbHook(cur), null); }
    if (cur !== PB.cur) return;
    const A = runApp(), st = PB.probe ? G(() => PB.probe(false), null) : null, mode = A ? String(A.mode || '') : '', t = A ? +A.t || 0 : -1, n = PB.n;
    if (st === true && PB.st === false) pbHit('cards', PB.t, t);
    // (a fall a wrapper has not told of this second: something set APP.t itself)
    if (mode === 'story' && PB.mode === 'story' && PB.t >= 1 && t < 0.5 && PB.n0 === n) pbHit('tback', PB.t, t);
    PB.st = st; PB.t = t; PB.mode = mode; PB.n0 = PB.n;
  }
  // ---- the shared room (v279; the fault of 4 December 2026: the put-backs were a room joined by itself every 10 s, by the
  // place this headset kept for it, that the relay had forgotten: in for about a second, then out). In the run's second,
  // under the put-back trace's gate (developer mode, a session, no bench job or performance run), a change of this device's
  // room writes 'room' { in, code, how, welcomed, room, why }: in (a room's code set, joined or joining), code (the three
  // letters), how ('auto' a rejoin, 'place' by its place, 'link' the address, 'hand'), welcomed (the room has taken it in),
  // room (HOST.room.inRoom(): the stories count it as in a room), why (as it ends: 'no room', 'another room', 'left' ...,
  // or the reason an automatic join failed). A join that came and went within the second (the shared client counts its
  // joins) is written as both rows. Nothing is done in a frame
  const RM = { sig: null, n: 0, code: '', bench: '' };
  function roomTick() {
    try {
      if (!pbOn() || !HOST.collab || typeof HOST.collab.joins !== 'function') { RM.sig = null; return; }
      const c = HOST.collab, J = G(() => c.joins(), null);
      if (!J) return;
      const code = String(G(() => c.code, '') || ''), wel = !!G(() => c.welcomed, false), inR = !!G(() => HOST.room.inRoom(), false);
      const sig = code + '|' + wel + '|' + inR;
      const why = k => { const f = G(() => c.autoFailed(), []).find(x => x && x[0] === k); return String((f && f[1]) || G(() => c.endWhy, '') || '').slice(0, 60); };
      // (R1: a room of the headset bench's own says bench: 1, so this log never takes it for a worn headset's)
      const bn = k => (k && (k === RM.bench || !!G(() => c.bench.is(k), false)) ? { bench: 1 } : null);
      const inRow = (k, how) => runEv('room', Object.assign({ in: true, code: k, how: String(how || ''), welcomed: wel, room: inR }, bn(k)));
      if (RM.sig === null) { if (code) inRow(code, J.how); }   // (the trace's first second: a room it is in already)
      else if (sig !== RM.sig || J.n !== RM.n) {
        // (joins since the last second that are not the room now: each came and went, as the worn Quest's did)
        if (J.n > RM.n && J.code && J.code !== code && J.code !== RM.code) { inRow(J.code, J.how); runEv('room', Object.assign({ in: false, code: J.code, why: why(J.code) }, bn(J.code))); }
        if (RM.code && RM.code !== code) runEv('room', Object.assign({ in: false, code: RM.code, why: why(RM.code) }, bn(RM.code)));
        if (code) inRow(code, J.how);
      }
      RM.sig = sig; RM.n = J.n; RM.code = code; RM.bench = code && bn(code) ? code : RM.bench;
    } catch (e) { /* never in the way */ }
  }
  // ---- errors and warnings (v237: in every run, as the performance run's are, perfrun.js; while a performance run is on it
  // catches them itself, so they are not caught twice). Each distinct message as 'err' { i, at, seg: '', lvl, story, msg }
  // as it first comes; repeats only counted, 'errn' { i, n } as the run ends; at most ERRMAX a run ('errcap' once). A message
  // never holds an address's query or hash, a Bearer token or a relay password this device keeps (tools/notes/SPEC.md)
  const E = { map: [], cut: 0, cap: false }, ERRMAX = 60, ERRLEN = 180;
  const CON = { error: console.error, warn: console.warn };
  const relayToks = () => G(() => { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'); return Object.values(o && typeof o === 'object' ? o : {}).filter(t => typeof t === 'string' && t.length >= 3); }, []);
  function cleanMsg(s) {
    s = String(s)
      .replace(/\b([a-z][a-z0-9+.-]*:\/\/[^\s?#'"`<>()[\]{}]*)[?#][^\s'"`<>()[\]{}]*/gi, '$1')
      .replace(/(^|[\s'"`(=:])([^\s'"`()?#]*)[?#](?=[\w%.-]+=)[^\s'"`<>()]*/g, '$1$2')
      .replace(/\b(Bearer|token|password|pw)(\s*[:=]?\s*)[^\s'"`,;)]+/gi, '$1$2…');
    for (const t of relayToks()) s = s.split(t).join('…');
    s = s.replace(/\s+/g, ' ').trim();
    return s.length > ERRLEN ? s.slice(0, ERRLEN - 1) + '…' : s;
  }
  function errReset() { E.map = []; E.cut = 0; E.cap = false; }
  function errCaught(kind, a) {
    if (!R.on || prOn()) return;
    const raw = [].map.call(a, x => (x && x.stack ? String(x.message || x) : typeof x === 'object' ? G(() => JSON.stringify(x), String(x)) : String(x))).join(' ');
    const msg = G(() => cleanMsg(raw), 'a message that could not be read'), lvl = kind === 'error' ? 'error' : 'warn', k = lvl + ' ' + msg;
    const e = E.map.find(x => x.k === k);
    if (e) { e.n++; return; }
    const at = Math.round((Date.now() - R.at) / 1000);
    if (E.map.length >= ERRMAX) { E.cut++; if (!E.cap) { E.cap = true; runEv('errcap', { at, max: ERRMAX }); } return; }
    const x = { k, i: E.map.length + 1, n: 1 };
    E.map.push(x);
    runEv('err', { i: x.i, at, seg: '', lvl, story: HOST.curKey || '', msg });
  }
  function errCounts() { for (const x of E.map) if (x.n > 1) runEv('errn', { i: x.i, n: x.n }); if (E.cut) runEv('errcut', { n: E.cut }); }
  console.error = function (...a) { try { errCaught('error', a); } catch (e) { /* never in the way */ } return CON.error.apply(console, a); };
  console.warn = function (...a) { try { errCaught('warning', a); } catch (e) { /* never in the way */ } return CON.warn.apply(console, a); };
  quiet(() => {
    window.addEventListener('error', e => errCaught('error', [e.message || e.error || 'error']));
    window.addEventListener('unhandledrejection', e => errCaught('error', [e.reason || 'a promise was rejected']));
    const cv = document.getElementById('gl'); if (cv) cv.addEventListener('webglcontextlost', () => errCaught('error', ['the WebGL context was lost']));
  });
  // the Debug tab's and the page's switch: off stops the run and keeps it off on this device; on records (by hand, never
  // pruned) and lets later pages record by themselves again
  function runSwitch() {
    if (R.on) { autoSet(false); runStop('turned off'); return false; }
    autoSet(true); AU.next = 0;
    return runStart(false);
  }
  let runSig = 0;
  const bump = () => { runSig++; paintRun(); };
  // (v330) a run ended but not yet sent (a room run's last part waiting its turn, R.keep) as the page or the headset's session
  // is hidden or closed: sent at once, keepalive, not lost with the page
  const runFlush = () => { if (!R.on && (R.queue.length || R.keep.length)) runSend(true); };
  setInterval(runTick, 1000);
  quiet(() => {
    document.addEventListener('visibilitychange', () => {
      if (!R.on) { if (document.hidden) runFlush(); return; }
      runEv(document.hidden ? 'hidden' : 'shown');
      R.lastT = 0;
      if (document.hidden) runCut(false, true);   // (best effort: the page may not come back)
    });
    window.addEventListener('pagehide', () => { if (R.on) { runEv('hidden', { pagehide: true }); runCut(false, true); } else runFlush(); });
  });
  function runState() {
    return { on: R.on, auto: R.on && R.auto, rec: R.on && R.rec ? { code: R.rec.code, by: R.rec.by, at: R.rec.at, pos: R.rec.pos } : null, want: !AU.off && autoWant(), id: R.id, nonce: R.nonce, since: R.on ? +((performance.now() - R.p0) / 1000).toFixed(1) : 0, rows: R.rowsN, waiting: R.rows.length, queued: R.queue.length, kept: R.keep.length, sent: R.sent, err: R.err, ended: R.ended ? Object.assign({}, R.ended) : null };
  }
  // ------------------------------------------------------------------ the test list (tools/bench/SPEC.md 28.2) --
  // The release's own test lines (whatsnew.json's test, written by hand at every release), marked on this device: Pass,
  // Fail or Skip, kept in localStorage devChecks ({ version, marks: { <line id>: { r, at, note } } }, one release: a new one
  // starts empty). A line's id is its index and the first six hex digits of its text's fingerprint (2-a1b2c3, as bench.mjs
  // checks makes it), so a reworded line is a new line. Nothing is sent for a pass or a skip; a fail's voice note is the
  // notebook's own recording tagged check: { version, id }, sent by its own stop, its id kept in the mark. Developer mode
  // only. The page's dialog #checksCard is built here (open()); the headset menu's page is shared.js's (view, mark, voice)
  const CKV = { next: null, data: null, busy: null, err: '', sig: 0, dlg: null, ask: '', css: false };
  const ckBump = () => { CKV.sig++; if (CKV.dlg) ckPaint(); };
  const ckRead = () => G(() => { const o = JSON.parse(localStorage.getItem('devChecks') || 'null'); return o && typeof o === 'object' && typeof o.version === 'string' && o.marks && typeof o.marks === 'object' ? o : null; }, null);
  const ckWrite = o => { try { localStorage.setItem('devChecks', JSON.stringify(o)); } catch (e) { /* storage blocked: this page only */ } };
  const ckMarks = version => { const o = ckRead(); return o && o.version === version ? o : { version, marks: {} }; };
  const ckFp = s => (HOST.fingerprint ? HOST.fingerprint(s) : '000000');
  const ckLines = () => {
    const d = CKV.data;
    if (!d) return null;
    const M = ckMarks(d.version).marks;
    return { version: d.version, lines: d.test.map((text, i) => { const id = i + '-' + ckFp(text).slice(0, 6), m = M[id] || {}; return { id, text, r: m.r || '', note: m.note || '' }; }) };
  };
  // whatsnew.json past every cache (?t=, no-store), one fetch at a time
  function ckLoad() {
    if (CKV.busy) return CKV.busy;
    CKV.busy = (async () => {
      let d = null, err = '';
      try {
        const r = await fetch('whatsnew.json?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) err = 'the server answered ' + r.status;
        else {
          const j = await r.json().catch(() => null);
          if (j && typeof j.version === 'string' && /^networks-v\d{1,5}$/.test(j.version) && Array.isArray(j.test)) d = { version: j.version, test: j.test.slice(0, 100).map(t => String(t)) };
          else err = 'it is not in the expected shape';
        }
      } catch (e) { err = navigator.onLine === false ? 'this device is offline' : 'it could not be reached'; }
      if (d) { CKV.data = d; CKV.err = ''; const o = ckRead(); if (o && o.version !== d.version) ckWrite({ version: d.version, marks: {} }); } else CKV.err = err;
      CKV.busy = null; ckBump();
      return ckLines();
    })();
    ckBump();
    return CKV.busy;
  }
  async function ckList() {
    const L2 = await ckLoad();
    return L2 || { version: '', lines: [], err: CKV.err };
  }
  // a mark kept ('pass', 'fail', 'skip'; '' clears it): stored only, never sent
  function ckMark(id, r) {
    const d = ckLines();
    if (!devOn() || !d || !['pass', 'fail', 'skip', ''].includes(r) || !d.lines.some(l => l.id === id)) return false;
    const o = ckMarks(d.version), prev = o.marks[id] || {};
    if (r) o.marks[id] = { r, at: Date.now(), note: prev.note || '' }; else delete o.marks[id];
    ckWrite(o);
    log('test list', { mark: id, r });
    ckBump();
    return true;
  }
  // a fail's voice note: the notebook's recording, tagged with the line (its own stop sends it)
  function ckVoice(id) {
    const d = ckLines();
    if (!devOn() || !d || !d.lines.some(l => l.id === id) || N.rec) return false;
    CKV.next = { version: d.version, id };
    const ok = start('check');
    if (!ok) CKV.next = null;
    ckBump();
    return !!ok;
  }
  // a note sent: a tagged one's id goes into its line's mark (a fail, if it had none)
  function ckNoted(note, id) {
    const c = note && note.check;
    if (!c || !id) return;
    const o = ckRead();
    if (!o || o.version !== c.version) return;
    o.marks[c.id] = Object.assign({ r: 'fail', at: Date.now() }, o.marks[c.id] || {}, { note: String(id) });
    ckWrite(o); ckBump();
  }
  // what shared.js's menu page draws, read without waiting: the lines (null until fetched), fetching, why not, the line a
  // note is being recorded for
  const ckView = () => { const d = ckLines(); return { version: d ? d.version : '', lines: d ? d.lines : null, busy: !!CKV.busy, err: CKV.err, rec: N.rec && N.ck ? N.ck.id : N.asking && N.asking.ck ? N.asking.ck.id : '', asking: !!N.asking }; };
  // the page's dialog (#checksCard): the lines, Pass, Fail and Skip under each (Fail asks Say what went wrong? with Record
  // and No), Close. Its one listener is the shell's (HOST.quietly) and goes with the dialog
  const CK_CSS = `#checksCard { position: fixed; z-index: 12; left: 50%; top: calc(66px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); width: min(36rem, calc(100vw - 32px)); max-height: calc(100dvh - 86px - env(safe-area-inset-top, 0px)); overflow-y: auto; overscroll-behavior: contain; background: var(--panel-solid, #0a1322); color: var(--ink, #e7eef8); border: 1px solid var(--cyan, #46d9ff); border-radius: 12px; padding: 16px 18px 18px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5); font: 15px/1.4 system-ui, sans-serif; box-sizing: border-box; }
#checksCard .head { display: flex; align-items: baseline; gap: 12px; }
#checksCard h2 { margin: 0; font-size: 20px; flex: 1; }
#checksCard .ver, #checksCard .note { color: var(--muted, #95a6bd); font-size: 13px; }
#checksCard .note { margin: 10px 0 0; }
#checksCard ol { margin: 12px 0 0; padding-left: 1.4em; }
#checksCard li { margin: 0 0 14px; }
#checksCard li p { margin: 0 0 6px; overflow-wrap: anywhere; }
#checksCard .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
#checksCard .row .btn { padding: 4px 12px; font-size: 13px; }
#checksCard .btn[aria-pressed="true"] { outline: 2px solid var(--cyan, #46d9ff); }
#checksCard .r { font-size: 13px; color: var(--muted, #95a6bd); }
#checksCard .r.fail { color: var(--amber, #ffb43b); }
#checksCard .foot { margin-top: 14px; }`;
  const ckWord = r => (r === 'pass' ? 'passed' : r === 'fail' ? 'failed' : r === 'skip' ? 'skipped' : '');
  function ckOpen() {
    if (!devOn()) return false;
    if (CKV.dlg) { ckLoad(); return true; }
    if (!CKV.css) { CKV.css = true; const st = document.createElement('style'); st.textContent = CK_CSS; document.head.appendChild(st); }
    const c = CKV.dlg = document.createElement('div');
    c.id = 'checksCard'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-labelledby', 'checksTitle');
    c.innerHTML = '<div class="head"><h2 id="checksTitle">Test list</h2><span class="ver" id="checksVer"></span></div><p class="note" id="checksMsg"></p><ol id="checksBody"></ol>' +
      '<div class="row foot"><button class="btn primary" type="button" data-ck="close">Close</button></div>';
    c.setAttribute('data-sfx', 'none');
    document.body.appendChild(c);
    const onClick = e => {
      const b = e.target && e.target.closest && e.target.closest('button[data-ck]');
      if (!b || !c.contains(b)) return;
      const a = b.dataset.ck, id = b.dataset.id || '';
      if (a === 'close') ckClose();
      else if (a === 'pass' || a === 'skip') { CKV.ask = ''; ckMark(id, a); }
      else if (a === 'fail') { ckMark(id, 'fail'); CKV.ask = id; ckPaint(); }
      else if (a === 'rec') { CKV.ask = ''; ckVoice(id); }
      else if (a === 'no') { CKV.ask = ''; ckPaint(); }
      else if (a === 'stop') { if (N.rec || N.asking) stop(true); }
    };
    quiet(() => c.addEventListener('click', onClick));
    CKV.off = () => c.removeEventListener('click', onClick);
    log('test list', { open: true });
    ckPaint(); ckLoad();
    return true;
  }
  function ckClose() {
    const c = CKV.dlg;
    if (!c) return;
    if (CKV.off) CKV.off();
    CKV.off = null; CKV.dlg = null; CKV.ask = ''; CKV.html = '';
    c.remove();
    log('test list', { open: false });
  }
  function ckPaint() {
    const c = CKV.dlg;
    if (!c) return;
    if (!devOn()) { ckClose(); return; }
    const v = ckView(), el = id => c.querySelector('#' + id), esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
    el('checksVer').textContent = v.version.replace(/^networks-/, '');
    el('checksMsg').textContent = v.asking ? 'Asking for the microphone: answer the browser\'s question, then say what went wrong.' : v.rec ? 'Recording: say what went wrong, then Stop and send (or the round button).' : !v.lines ? (v.busy ? 'Fetching the test lines...' : 'Could not fetch the test lines (whatsnew.json): ' + (v.err || 'not yet asked') + '.') :
      !v.lines.length ? 'This release has no test lines.' : 'Marks stay on this device. A fail can carry a voice note, sent to the relay as a developer note.';
    const html = (v.lines || []).map(l => {
      const rec = v.rec === l.id, ask = CKV.ask === l.id && !rec;
      const btn = (a, t, on, off) => '<button class="btn" type="button" data-ck="' + a + '" data-id="' + esc(l.id) + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + (off ? ' disabled' : '') + '>' + t + '</button>';
      const acts = rec ? '<span class="r fail">Recording...</span><button class="btn primary" type="button" data-ck="stop">Stop and send</button>' :
        ask ? '<span class="r">Say what went wrong?</span>' + btn('rec', 'Record', undefined, N.rec) + btn('no', 'No') :
        btn('pass', 'Pass', l.r === 'pass') + btn('fail', 'Fail', l.r === 'fail') + btn('skip', 'Skip', l.r === 'skip') + (l.r ? '<span class="r ' + l.r + '">' + ckWord(l.r) + (l.note ? ', note ' + esc(l.note) : '') + '</span>' : '');
      return '<li data-line="' + esc(l.id) + '"><p>' + esc(l.text) + '</p><div class="row">' + acts + '</div></li>';
    }).join('');
    if (CKV.html !== html) { CKV.html = html; el('checksBody').innerHTML = html; }   // (unchanged: left alone, so a press in progress is not lost)
  }

  // ------------------------------------------------------------------ a page's button, strip and markers --
  const UI = { btn: null, strip: null, marks: null, run: null, runTxt: '', css: false, stripT: 0 };
  const RUN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg>';
  // the page's Record a run button (over the note button): a pulse line, or the run's time while it records
  function paintRun() {
    const rb = UI.run;
    if (!rb) return;
    const on = devOn() && !inSession() && !(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting);
    rb.hidden = !on;
    if (!on) return;
    rb.classList.toggle('on', R.on);
    const txt = R.on ? mmss((performance.now() - R.p0) / 1000) : '';
    if (txt !== UI.runTxt || !rb.firstChild) { UI.runTxt = txt; if (txt) rb.textContent = txt; else rb.innerHTML = RUN_ICON; }
    const tip = R.on ? 'Stop recording runs (developer mode; ' + (R.auto ? 'recording by itself' : 'recording') + ')' + (R.err ? ': ' + R.err : '') : 'Record a run: frame times to the relay (developer mode)';
    if (rb.title !== tip) { rb.title = tip; rb.setAttribute('aria-label', R.on ? 'Stop recording the run' : 'Record a run'); }
  }
  function build() {
    if (UI.btn) return;
    const st = document.createElement('style');
    st.textContent = `#noteBtn { position: fixed; right: max(16px, env(safe-area-inset-right, 0px)); bottom: calc(var(--fc-bot, 0px) + 16px + env(safe-area-inset-bottom, 0px)); z-index: 9; width: 52px; height: 52px; border-radius: 50%; border: 1px solid #ffffff44; background: #1b2a42; color: #fff; display: grid; place-items: center; cursor: pointer; font: 600 13px/1 system-ui, sans-serif; box-shadow: 0 2px 10px #0008; padding: 0; }
#noteBtn[hidden], #noteStrip[hidden], #noteMarks[hidden] { display: none; }
#noteBtn.rec { background: #d93a3a; border-color: #fff; }
#noteBtn.ask { background: #8a6a1c; border-color: #fff; }
#noteBtn svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
#noteStrip { position: fixed; right: calc(max(16px, env(safe-area-inset-right, 0px)) + 62px); bottom: calc(var(--fc-bot, 0px) + 20px + env(safe-area-inset-bottom, 0px)); z-index: 9; max-width: min(320px, calc(100vw - 100px)); padding: 8px 12px; border-radius: 10px; background: #0b1424ee; color: #e6edf7; font: 14px/1.35 system-ui, sans-serif; border: 1px solid #ffffff22; pointer-events: none; }
#runBtn { position: fixed; right: calc(max(16px, env(safe-area-inset-right, 0px)) + 4px); bottom: calc(var(--fc-bot, 0px) + 80px + env(safe-area-inset-bottom, 0px)); z-index: 9; min-width: 44px; height: 44px; border-radius: 22px; border: 1px solid #ffffff44; background: #1b2a42; color: #fff; display: grid; place-items: center; cursor: pointer; font: 600 12px/1 system-ui, sans-serif; box-shadow: 0 2px 10px #0008; padding: 0 8px; }
#runBtn[hidden] { display: none; }
#runBtn.on { background: #b8452a; border-color: #fff; }
#runBtn svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
#noteMarks { position: fixed; inset: 0; z-index: 10; pointer-events: none; }
#noteMarks i { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; background: #ff3c3cee; border: 2px solid #fff; color: #fff; font: 700 14px/22px system-ui, sans-serif; text-align: center; font-style: normal; }`;
    document.head.appendChild(st);
    const b = UI.btn = document.createElement('button');
    b.id = 'noteBtn'; b.type = 'button'; b.hidden = true; b.setAttribute('aria-label', 'Record a developer note'); b.title = 'Record a note (developer mode)';
    b.setAttribute('data-sfx', 'none');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    const s = UI.strip = document.createElement('div'); s.id = 'noteStrip'; s.hidden = true; s.setAttribute('role', 'status');
    const m = UI.marks = document.createElement('div'); m.id = 'noteMarks'; m.hidden = true;
    const rb = UI.run = document.createElement('button');
    rb.id = 'runBtn'; rb.type = 'button'; rb.hidden = true; rb.setAttribute('data-sfx', 'none');
    document.body.append(b, s, m, rb);
    quiet(() => {
      rb.addEventListener('click', () => runSwitch());
      b.addEventListener('click', () => { if (N.rec || N.asking) stop(true); else start('button'); });
      document.addEventListener('pointerdown', pagePin, true);
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && ((N.rec && N.kind === 'page') || N.asking)) { N.cancel = true; stop(false); } }, true);
    });
  }
  function strip(text) {
    N.strip = text || '';
    if (!UI.strip) return;
    UI.strip.textContent = N.strip; UI.strip.hidden = !N.strip;
    clearTimeout(UI.stripT);
    if (N.strip && !N.rec && !/^Note kept/.test(N.strip)) UI.stripT = setTimeout(() => { if (!N.rec) { N.strip = ''; UI.strip.hidden = true; } }, 6000);
  }
  function marks() {
    if (!UI.marks) return;
    const show = N.kind === 'page' && (N.rec || clock() < N.pinsUntil) && N.pins.length && !inSession();
    UI.marks.hidden = !show;
    if (!show) { UI.marks.textContent = ''; return; }
    if (UI.marks.childElementCount !== N.pins.length) {
      UI.marks.textContent = '';
      for (const p of N.pins) { const i = document.createElement('i'); i.textContent = p.n; i.style.left = p.x + 'px'; i.style.top = p.y + 'px'; UI.marks.appendChild(i); }
    }
  }
  function paint() {
    if (!UI.btn) return;
    const on = devOn() && !inSession() && !(HOST.renderer && HOST.renderer.xr && HOST.renderer.xr.isPresenting);
    UI.btn.hidden = !on;
    const recording = on && N.rec && N.kind === 'page';
    UI.btn.classList.toggle('rec', recording); UI.btn.classList.toggle('ask', on && !!N.asking);
    if (recording) UI.btn.textContent = mmss(rel()); else if (!UI.btn.querySelector('svg')) UI.btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    paintRun();
    if (!on) { UI.strip.hidden = true; UI.marks.hidden = true; }
    else if (N.strip) UI.strip.hidden = false;
    marks();
  }
  // a held B or Y whose controller is gone (disconnected, replaced), whose session ended or with developer mode off: let go
  function heldCheck() {
    const src = N.src;
    if (!src) return;
    let gone = !inSession() || !devOn();
    if (!gone) { try { gone = ![...HOST.session.inputSources].includes(src); } catch (e) { gone = true; } }
    if (!gone) return;
    N.src = null; N.spent = null;
    log('note hold released', { dev: devOn(), session: inSession() });
    if (N.rec && N.how === 'hold') { N.cancel = false; stop(true); }
  }
  // developer mode, the session and the microphone: looked at twice a second (cheap)
  const W = { dev: false, sess: false };
  function watch() {
    const dev = devOn(), s = inSession();
    heldCheck();
    if (W.dev && !dev) {   // (developer mode turned off: a recording stops without sending, the microphone is let go)
      if (N.rec || N.asking) { N.cancel = true; stop(false); }
      micClose();
    }
    if (W.sess && !s) {   // (the session ended)
      if (N.rec && N.kind === 'headset') { N.cancel = false; stop(true); }
      micClose(); N.src = null;
    }
    W.dev = dev; W.sess = s;
    if (dev) build();
    else if (CKV.dlg) ckClose();
    pingDue();
    paint();
  }
  setInterval(watch, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { flush(); watch(); } });
  window.addEventListener('online', () => flush());
  setInterval(() => { if (N.outN) flush(); }, 60000);
  setTimeout(() => { outCount().then(n => { if (n) flush(); }); watch(); }, 3000);
  outCount();

  return {
    link(o) { L = o || {}; },
    // the headset bench's picture (bench.js, v232): the left eye's view as a note's picture is read (a page: its canvas), at
    // most maxW wide; called right after the story's frame (index.html's frame wrapper), throws when there is none
    grab: maxW => (inSession() ? grabXR(maxW) : grabPage(false, maxW)),
    // (asking: a page waiting for the browser's microphone question; voice: '' while it is heard or not yet known, else why
    // this note has none, its audioErr; M1)
    state: () => ({ rec: N.rec, since: N.rec ? +rel().toFixed(2) : 0, pins: N.pins.length, outbox: N.outN, sent: N.sent, last: Object.assign({}, N.last), mic: M.state, kind: N.kind, busy: N.busy, strip: N.strip,
      asking: !!N.asking, voice: N.rec ? N.noAudio || (silent() ? 'silence' : '') : '' }),
    can: src => !!(devOn() && src && !src.hand && HOST.session),
    // shared.js's sticks: B or Y (button 5) of a controller, its press began at dn (ms); true while it is a hold (0.45 s)
    hold(src, down, dn, t) {
      if (!devOn() || !src || src.hand) return false;
      if (N.spent === src) { if (!down) N.spent = null; return down; }   // (a stopped note's button, still down)
      if (down) {
        if (N.src === src) return true;
        // (a hold while a note the menu started records, a test line's: its stop, and the note goes)
        if (!N.src && dn > 0 && t - dn >= NOTE.holdMs) { N.src = src; if (!N.rec) start('hold'); else if (N.how !== 'hold') stop(true); return true; }
        return false;
      }
      if (N.src === src) { N.src = null; if (N.rec && N.how === 'hold') stop(true); return true; }
      return false;
    },
    pin, start, stop: send => stop(send !== false), frame, context, outbox: () => outAll(), flush,
    // Record a run (run logs): running() for HOST.perf, run(on) to start or stop, runState(), runSig() for the menu
    running: () => R.on, run: on => (on === undefined ? (R.on ? runStop() : runStart()) : on ? runStart() : runStop()), runState, runSwitch, runSig: () => runSig + (R.err ? ':' + R.err : ''),
    // (v228: another part of the shell's events in the run: the performance run's, perfrun.js; a name of letters and digits,
    // fields as the relay takes them, at most 22, each a number, a string of at most 200, a boolean or null)
    runEvent(ev, o) {
      if (!R.on || !/^[a-z][a-z0-9]{0,30}$/.test(String(ev)) || ['w', 'ev'].some(k => o && k in o)) return false;
      const x = {};
      for (const [k, v] of Object.entries(o || {}).slice(0, 22)) x[k] = typeof v === 'string' ? v.slice(0, 200) : typeof v === 'number' ? (isFinite(v) ? v : null) : typeof v === 'boolean' || v === null ? v : String(v).slice(0, 200);
      runEv(ev, x);
      return true;
    },
    // (v330: the shared client's room lines, shared.js rline: one event, 'room relay', what first; the fields as runEvent's.
    // docs/agents/shell.md, "Room lines"; node tools/notes/notes.mjs rooms <run> reads them)
    roomLine(what, o) {
      if (!R.on) return false;
      const x = { what: String(what).slice(0, 20) };
      for (const [k, v] of Object.entries(o || {}).slice(0, 20)) if (k !== 'w' && k !== 'ev' && k !== 'what') x[k] = typeof v === 'string' ? v.slice(0, 120) : typeof v === 'number' ? (isFinite(v) ? v : null) : typeof v === 'boolean' || v === null ? v : String(v).slice(0, 120);
      runEv('room relay', x);
      return true;
    },
    runRows: () => R.rows.slice(), runCols: () => RUN_COLS.slice(),
    // (v330: recMax and hands, the room's recording's cap and the hand lines' interval, shortened by tests)
    runTest(o) { if (o && o.part) RUNT.part = +o.part; if (o && o.recMax) RUNT.recMax = +o.recMax; if (o && o.hands) RUNT.hands = +o.hands; if (o && 'tick' in o) runTick(); if (o && 'autoNext' in o) AU.next = +o.autoNext || 0; return Object.assign({}, RUNT); },
    // Record every device (v330): shared.js's recStep starts and ends the room's run here
    roomRun,
    // what shared.js draws while a note is recorded (the read-out, the pins): null when nothing shows
    view() {
      const t = clock(), pinsOn = N.kind === 'headset' && N.pins.length && (N.rec || t < N.pinsUntil);
      if (!N.rec && !pinsOn) return null;
      return { rec: N.rec && N.kind === 'headset', sec: N.rec ? rel() : 0, pins: N.kind === 'headset' && pinsOn ? N.pins.filter(p => p.p).map(p => ({ n: p.n, p: p.p })) : [], held: !!N.src, hand: N.src ? N.src.handedness : '', level: N.rec ? level() : 0, count: N.pins.length, mic: N.noAudio,
        noVoice: N.rec && (N.noAudio || silent()) ? micWhy(N.noAudio || 'silence', true) : '' };   // (the read-out's second line, amber: M1)
    },
    test(o) { if (o && 'clock' in o) T.clock = o.clock; if (o && 'noMic' in o) T.noMic = !!o.noMic; if (o && 'stale' in o) T.stale = +o.stale || 0; if (o && 'hush' in o) T.hush = +o.hush || 0; return { clock: !!T.clock, noMic: T.noMic, stale: T.stale, hush: T.hush }; },
    // the replay snapshot (tools/bench/SPEC.md 24.2): snap() the snapshot now, or null; on() whether notes carry one (devReplay);
    // set(on) Snapshot with notes, off dropping it from notes in the outbox (a promise); ping() asks the relay again (a promise
    // of whether it runs the bench); bench() what its last ping said
    replay: { snap: () => snap(), on: () => replayOn(), set: on => replaySet(!!on), ping: () => ping(), bench: () => PG.bench },
    // the test list (SPEC 28.2): list() a promise of { version, lines: [{ id, text, r, note }] }; mark(id, r) ('pass', 'fail',
    // 'skip', '' to clear) kept on this device only; voice(id) a fail's voice note; open() the page's dialog #checksCard;
    // close(); for the headset menu's page (shared.js): view() what is known now, load() fetched again, sig() a change count
    checks: { list: () => ckList(), mark: (id, r) => ckMark(String(id || ''), String(r == null ? '' : r)), voice: id => ckVoice(String(id || '')), open: () => ckOpen(), close: () => ckClose(),
      view: () => ckView(), load: () => ckLoad(), sig: () => CKV.sig + (N.rec ? 'r' + N.how : '') + (N.asking ? 'a' : '') + (CKV.busy ? 'b' : '') },
  };
});
