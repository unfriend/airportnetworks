// Takes (HOST.takes, v303; slice T1 of docs/details-to-agree-2026-12-06.md, section 5). The owner, 6 December 2026: a take
// is "record your head, hands and voice in the headset while a story plays; plays back in step as a mannequin standing where
// you stood, its body following your head and hands (the room's people's bodies)"; and, asked whether one can watch it
// while recording: yes, a mirror figure in front of the recorder shows the take live (only on the recording headset).
// - A take lives in a copy of the story on the relay (HOST.arrange): recordings/takes.json (the list, a file of its own so
//   the copy's editor never drops a take), recordings/take-<n>.json (the poses), sounds/take-<n>.mp3 (the voice, made an
//   MP3 by the relay's ffmpeg through its sound route). A story without a copy is given one as the take is kept.
// - Recorded in a headset session in developer mode (the menu's Story tab: Record a take, With my voice): the head and both
//   grips (a tracked hand's wrist made a grip, as shared.js's own body does) 30 times a second on the story's clock (APP.t,
//   story mode only), in the frame of the floor under the story's frame (the rig plus the scene's grip offset, turned as
//   the rig is; never the scene's size, zoom or turn), rounded as the studio's records are (mm, 4 decimals a turn); the
//   voice by MediaRecorder at 48 kbit/s, as the notebook records (notes.js), with pairs of take time and voice time at its
//   start and at every resume (they take up the microphone's late start and its pauses). It stops when the menu opens, at
//   the story's end, at a seek, in explore mode, at a change of story and at the session's end, the last 0.5 s trimmed;
//   then Keep or Drop on the menu. At most 10 minutes a take, 30 takes a copy.
// - Played by every device that plays the copy: in a headset as the room's mannequin (bodies.js, a draw set of its own in
//   the story's scene) in the recorder's colour, at their eye height, on the floor under the story's frame (read from the
//   story's xrPose() ten times a second at most: it allocates), with a small "recorded" sign; dimmed within 0.6 m of the
//   viewer's head and hidden within 0.35 m (as the tutorial's guide); at most 4 at once; paused with the story, planted
//   again at a seek; hidden and silent in explore mode, behind the Stories cards and away from the story. The voice through
//   the shell's sound (HOST.audio.fx(): no audio context of its own) at the figure's head, kept within 80 ms of the take's
//   clock (as the studio keeps a voice on its path), following the Sound and Narration switches; a take recorded with the
//   narration off quiets the narration while it plays (hush(), read by HOST.audio's narration). Laptops and phones hear
//   the voice only.
// - Nothing of a take is in a room's keys, state() or collab.state() (no FORMAT change): a station already names its copy,
//   and a kept or deleted take writes that key again (HOST.arrange.touch), so every device there reads the list again.
// Loaded on demand (HOST.mods, index.html) where a copy plays or a headset in developer mode may record; run with
// HOST.quiet set (its listeners are the shell's), linked to shared.js through HOST.shellLink; called from the session's
// frame hook beside the spaceships (frame) and detached before a story is disposed (detach).
// - While recording, a mirror figure about 1.5 m in front of the recorder shows the take live, only on the recording headset
//   (mirrorStep: the draw set's last row), put to the side where the story's scene stands in front; gone as it stops.
// - inject(doc, at): a take given whole (the bench's probe bench/probes/takes.js, tests; tools/takes/make.mjs writes such
//   takes), played as a copy's take on this device only. state() is for tests (tools/smoke.mjs, block takes).
HOST.takes = (HOST.quietly || (fn => fn()))(function () {
  'use strict';
  const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
  // the numbers of section 5: samples a second, the longest take (s), takes a copy, at once, the last part trimmed (s), the
  // viewer's head dims within dim and hides within hide (m), the voice set again when further than sync (s) off its clock,
  // checked every chk ms once it has played for 150 ms; the frame from xrPose() at most every frameMs; the voice's bit rate
  const TK = { hz: 30, most: 600, perCopy: 30, play: 4, trim: 0.5, dim: 0.6, hide: 0.35, sync: 0.08, chk: 500, frameMs: 100, bits: 48000,
    // the sign over the head (m), the voice's panner (its reference distance, m), a take of fewer samples than this is dropped
    sign: 0.24, ref: 1.2, least: 30, page: 4, list: 60000, ahead: 10 };
  const MIRROR_SLOT = TK.play;   // (the draw set's fifth row: the live mirror's)
  const LISTF = 'recordings/takes.json';
  let L = null;   // (shared.js's link: colour, name, the room's frame, notices, the log, the menu)
  const log = (e, o) => { try { if (L && L.log) L.log('takes ' + e, o || {}); } catch (err) { /* no log */ } };
  const notice = (t, x, ms) => { try { if (L && L.notice) L.notice(t, x || '', ms || 4000); } catch (err) { /* none */ } };
  const changed = () => { try { if (L && L.changed) L.changed(); } catch (e) { /* none */ } };
  const dev = () => !!(HOST.dev && HOST.dev.on && HOST.dev.on());
  const r3 = v => Math.round(v * 1000) / 1000, r4 = v => Math.round(v * 10000) / 10000;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lenWords = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), x = s % 60; return m ? m + ' min' + (x ? ' ' + x + ' s' : '') : x + ' s'; };

  // ------------------------------------------------------------------------------------------ the story and its clock
  const app = () => { const c = HOST.cur && HOST.cur.collab; return c && c.APP && typeof c.APP.t === 'number' ? c.APP : null; };
  const built = () => !!(HOST.cur && (!HOST.loading || !HOST.loading.built || HOST.loading.built()));
  const hasArrange = () => !!(HOST.cur && HOST.cur.arrange && HOST.arrange);
  const away = () => { try { return !!(HOST.room && HOST.room.away && HOST.room.away()); } catch (e) { return false; } };
  const immersive = () => !!HOST.session && (HOST.mode === 'immersive-vr' || HOST.mode === 'immersive-ar');
  const pageOnly = () => !!(L && ((L.camera && L.camera()) || (L.phone && L.phone())));   // (camera mode, a phone's AR: the voice only)

  // ------------------------------------------------------------------------------------------ the story's frame
  // The floor under the story's frame: the rig's place plus the scene's grip offset (turned as the rig is), at the floor
  // (a room lined up: the room's floor; else the reference space's, local-floor's y = 0), turned as the rig is about the
  // vertical. Read from the story's xrPose() at most every TK.frameMs (it allocates); m: take frame -> the world
  const FR = { ok: false, at: -1e9, o: new V3(), yaw: 0, m: new M4(), q: new Q4(), cur: null };
  const _fo = new V3(), _fz = new V3(), _fq = new Q4(), _one = new V3(1, 1, 1), YAX = new V3(0, 1, 0);
  function floorY() {
    try { if (L && L.room && L.room()) { const m = L.roomM(); return m && m.elements ? m.elements[13] : 0; } } catch (e) { /* not lined up */ }
    return 0;
  }
  function frameRead(force) {
    const now = performance.now();
    if (!force && now - FR.at < TK.frameMs && FR.cur === HOST.cur) return FR.ok;
    FR.at = now; FR.cur = HOST.cur;
    let P = null;
    try { P = HOST.session && HOST.cur && built() ? HOST.cur.xrPose() : null; } catch (e) { P = null; }
    if (!P || !P.rp || !P.rq) { FR.ok = false; return false; }
    _fq.set(P.rq.x, P.rq.y, P.rq.z, P.rq.w);
    _fo.set(P.off ? P.off.x : 0, P.off ? P.off.y : 0, P.off ? P.off.z : 0).applyQuaternion(_fq).add(_fz.set(P.rp.x, P.rp.y, P.rp.z));
    _fz.set(0, 0, 1).applyQuaternion(_fq);
    FR.yaw = Math.hypot(_fz.x, _fz.z) > 1e-6 ? Math.atan2(_fz.x, _fz.z) : 0;
    FR.o.set(_fo.x, floorY(), _fo.z);
    FR.q.setFromAxisAngle(YAX, FR.yaw);
    FR.m.compose(FR.o, FR.q, _one);
    FR.ok = true;
    return true;
  }

  // ------------------------------------------------------------------------------------------ this frame's poses
  // the viewer's head (the world: the renderer's reference space) and, while recording or mirroring, both grips (a tracked
  // hand with no grip space: its wrist made the grip it would have, as shared.js's selfGrips: tools/trackers/SPEC.md)
  const VW = { ok: false, p: new V3(), q: new Q4() };
  const LIVE = { ok: false, head: [0, 0, 0, 0, 0, 0, 1], g: [[0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]], gOK: [false, false] };   // (the world's frame)
  const WRIST_G = [0, 1].map(k => new M4().makeRotationZ(k ? Math.PI / 2 : -Math.PI / 2).setPosition(0, -0.015, -0.055));
  const _wg = new M4(), _wp = new V3(), _wq = new Q4(), _ws = new V3();
  function sense(f, ref, grips) {
    VW.ok = false; LIVE.ok = false;
    let vp = null;
    try { vp = f.getViewerPose(ref); } catch (e) { /* not this frame */ }
    if (vp) {
      const p = vp.transform.position, o = vp.transform.orientation, H = LIVE.head;
      VW.p.set(p.x, p.y, p.z); VW.q.set(o.x, o.y, o.z, o.w); VW.ok = true;
      H[0] = p.x; H[1] = p.y; H[2] = p.z; H[3] = o.x; H[4] = o.y; H[5] = o.z; H[6] = o.w; LIVE.ok = true;
    }
    LIVE.gOK[0] = LIVE.gOK[1] = false;
    if (!grips) return;
    let src = null;
    try { src = HOST.session ? HOST.session.inputSources : null; } catch (e) { src = null; }
    if (!src) return;
    for (let i = 0; i < src.length; i++) {
      const x = src[i], k = !x ? -1 : x.handedness === 'left' ? 0 : x.handedness === 'right' ? 1 : -1;
      if (k < 0 || LIVE.gOK[k]) continue;
      let p = null, wr = false;
      try { p = x.gripSpace ? f.getPose(x.gripSpace, ref) : x.hand ? (wr = true, f.getJointPose(x.hand.get('wrist'), ref)) : null; } catch (e) { p = null; }
      if (!p) continue;
      let P = p.transform.position, Q = p.transform.orientation;
      if (wr) { _wg.fromArray(p.transform.matrix).multiply(WRIST_G[k]).decompose(_wp, _wq, _ws); P = _wp; Q = _wq; }
      const a = LIVE.g[k];
      a[0] = P.x; a[1] = P.y; a[2] = P.z; a[3] = Q.x; a[4] = Q.y; a[5] = Q.z; a[6] = Q.w;
      LIVE.gOK[k] = true;
    }
  }

  // ------------------------------------------------------------------------------------------ recording
  // REC: null, or { phase: 'arm' (asked for: starts once the menu is closed and the microphone, if asked, answered), 'rec',
  // 'ask' (Keep or Drop), 'saving' }, its story, the frame it is recorded in, the samples (flat: t, head 7, left ok + 7,
  // right ok + 7), the voice and its pairs
  const STRIDE = 24;
  let REC = null;
  const MIC = { busy: false };
  const micThere = () => typeof MediaRecorder !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  // why a take cannot be recorded here now ('' it can)
  function whyNot() {
    if (!dev()) return 'Developer mode only.';
    if (!immersive() || pageOnly()) return 'Only in a headset, in VR or AR.';
    if (!HOST.cur || !built()) return 'No story on show.';
    if (!hasArrange()) return 'This story has no copies, so it takes no takes.';
    if (away()) return 'Walk into a circle first.';
    const A = app();
    if (!A || A.mode !== 'story') return 'Only while the story plays: Replay story first.';
    if (LIST.key === HOST.curKey && LIST.takes.length >= TK.perCopy) return 'This copy holds ' + TK.perCopy + ' takes: delete one first.';
    if (RS.known && !RS.ok) return RS.why === 'auth' ? 'The relay wants its password (under Shared).' : 'It needs a relay that keeps scenes.';
    if (RS.known && !RS.save) return 'This relay keeps no files (--scenes-readonly).';
    return '';
  }
  // Record a take (the menu's row): armed now, recording from the first frame with the menu closed
  function record(o) {
    o = o || {};
    if (REC && REC.phase !== 'ask') return false;
    if (REC && REC.phase === 'ask') REC = null;   // (an earlier take not kept: dropped)
    const why = whyNot();
    if (why) { notice('No take', why); return false; }
    const key = HOST.curKey, cur = HOST.arrange.current(key);
    REC = { phase: 'arm', key, cur: HOST.cur, copy: cur ? cur.name : '', voice: !!o.voice && voiceCan(), stream: null, micErr: '', mr: null, chunks: [], blob: null, type: '',
      flat: [], eyes: [], pairs: [], t0: 0, t1: 0, lt: 0, lastS: -1e9, lastE: -1e9, pn: 0, end: 0, playing: true, narr: true, frame: null,
      v0: 0, vp: 0, vps: 0, vOn: false, done: null, why: '', err: '', made: '' };
    if (REC.voice) micAsk(REC);
    log('armed', { key, voice: REC.voice });
    changed();
    return true;
  }
  function micAsk(R) {
    if (!micThere()) { R.micErr = 'no microphone here'; return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(s => {
      if (REC !== R || R.phase === 'ask') { for (const t of s.getTracks()) try { t.stop(); } catch (e) { /* gone */ } return; }
      R.stream = s;
    }, e => { if (REC === R) { R.micErr = (e && e.name) || 'refused'; log('microphone', { err: R.micErr }); } });
  }
  function micClose(R) {
    if (R && R.stream) for (const t of R.stream.getTracks()) try { t.stop(); } catch (e) { /* gone */ }
    if (R) R.stream = null;
  }
  // the voice's clock: seconds the recorder has recorded (its start's moment, less its pauses)
  const vClock = R => (R.vOn ? Math.max(0, (performance.now() - R.v0 - R.vps - (R.mr && R.mr.state === 'paused' && R.vp ? performance.now() - R.vp : 0)) / 1000) : 0);
  function recStart(R, A) {
    R.phase = 'rec'; R.frame = { o: FR.o.toArray(), yaw: FR.yaw, mi: new M4().copy(FR.m).invert() };
    R.t0 = R.lt = A.t; R.lastS = -1e9; R.pn = performance.now(); R.playing = !!A.playing;
    R.narr = !(HOST.audio && HOST.audio.muted) && !(HOST.xr && HOST.xr.voice && !HOST.xr.voice());   // (what you hear now: the narration as recorded)
    let end = NaN;
    try { end = +HOST.cur.peek('T_END'); } catch (e) { /* not this story's */ }
    if (!(end > 0)) { const m = HOST.meta && HOST.meta(R.key); end = m && +m.len > 0 ? +m.len : 0; }
    R.end = end;
    R.made = new Date().toISOString();
    if (R.stream) {
      try {
        const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) || '';
        const mr = R.mr = new MediaRecorder(R.stream, Object.assign({ audioBitsPerSecond: TK.bits }, type ? { mimeType: type } : {}));
        R.type = mr.mimeType || type || 'audio/webm';
        R.done = new Promise(res => {
          mr.ondataavailable = e => { if (e.data && e.data.size) R.chunks.push(e.data); };
          mr.onstop = () => { R.blob = R.chunks.length ? new Blob(R.chunks, { type: R.type }) : null; R.chunks = []; res(R.blob); };
          mr.onerror = () => res(null);
        });
        // (the pairs: take time and voice time as the recorder starts, and as it resumes after each pause of the story)
        mr.onstart = () => { const a = app(); R.v0 = performance.now(); R.vOn = true; R.pairs.push([r3(a && REC === R ? a.t : R.lt), 0]); };
        mr.onpause = () => { R.vp = performance.now(); };
        mr.onresume = () => { if (R.vp) R.vps += performance.now() - R.vp; R.vp = 0; const a = app(); R.pairs.push([r3(a && REC === R ? a.t : R.lt), r3(vClock(R))]); };
        mr.start(1000);
        if (!R.playing) try { mr.pause(); } catch (e) { /* not yet */ }
      } catch (e) { R.mr = null; R.micErr = (e && e.name) || 'recorder'; micClose(R); log('recorder', { err: R.micErr }); }
    }
    log('recording', { key: R.key, t: r3(R.t0), voice: !!R.mr, end: R.end });
    notice('Recording a take', (R.mr ? 'Your head, hands and voice' : 'Your head and hands' + (R.voice ? ' (no voice: ' + (R.micErr || 'no microphone') + ')' : '')) + '. Open the menu to stop.', 3500);
    changed();
  }
  const _rp = new V3(), _rq = new Q4(), _rf = new Q4();
  // a pose of the world (p 7 numbers at k) into the take's frame, rounded, pushed onto out
  function pushLocal(out, a, mi) {
    _rp.set(a[0], a[1], a[2]).applyMatrix4(mi);
    _rq.set(a[3], a[4], a[5], a[6]).premultiply(_rf).normalize();
    out.push(r3(_rp.x), r3(_rp.y), r3(_rp.z), r4(_rq.x), r4(_rq.y), r4(_rq.z), r4(_rq.w));
  }
  function recFrame(A) {
    const R = REC;
    if (R.phase === 'arm') {
      if (MENU.open || (HOST.collab && HOST.collab.menu)) return;   // (the menu shared.js shows: open before this file came too)
      if (R.voice && !R.stream && !R.micErr) return;   // (the microphone still to answer)
      if (HOST.cur !== R.cur) { stop('another story'); return; }
      if (!A || A.mode !== 'story') { stop('not in story mode'); return; }
      if (!frameRead(true)) { stop('the story\'s place is not known yet'); return; }
      recStart(R, A);
    }
    if (R.phase !== 'rec') return;
    if (HOST.cur !== R.cur) { stop('story'); return; }
    if (!A || A.mode !== 'story') { stop('explore'); return; }
    const t = A.t, now = performance.now(), rdt = Math.max(0, (now - R.pn) / 1000);
    R.pn = now;
    if (t < R.lt - 0.1 || t > R.lt + 0.5 + rdt * 1.5) { stop('seek'); return; }
    if (R.end > 0 && t >= R.end - 0.05) { stop('end'); return; }
    if (t - R.t0 > TK.most) { stop('long'); return; }
    if (!!A.playing !== R.playing) {
      R.playing = !!A.playing;
      if (R.mr) try { if (R.playing) R.mr.resume(); else R.mr.pause(); } catch (e) { /* not now */ }
    }
    R.lt = t;
    if (!LIVE.ok || t - R.lastS < 1 / TK.hz - 1e-4) return;
    R.lastS = t;
    const F = R.flat, mi = R.frame.mi;
    _rf.setFromAxisAngle(YAX, -R.frame.yaw);
    F.push(r3(t));
    pushLocal(F, LIVE.head, mi);
    for (let k = 0; k < 2; k++) { if (LIVE.gOK[k]) { F.push(1); pushLocal(F, LIVE.g[k], mi); } else F.push(0, 0, 0, 0, 0, 0, 0, 1); }
    if (t - R.lastE >= 0.5) { R.lastE = t; R.eyes.push(F[F.length - STRIDE + 2]); }   // (the head's height over the floor, twice a second)
  }
  // stop recording (why: 'menu', 'end', 'seek', 'explore', 'story', 'session', 'long'): the last TK.trim s cut, then Keep or
  // Drop on the menu. An armed take that never began is let go
  function stop(why) {
    const R = REC;
    if (!R || (R.phase !== 'rec' && R.phase !== 'arm')) return false;
    if (R.phase === 'arm') { micClose(R); REC = null; log('not begun', { why }); if (why !== 'menu') notice('No take', 'It did not begin: ' + why + '.'); changed(); return true; }
    R.why = why;
    const F = R.flat, n = Math.floor(F.length / STRIDE), last = n ? F[(n - 1) * STRIDE] : R.t0, cut = last - TK.trim;
    let k = n;
    while (k > 0 && F[(k - 1) * STRIDE] > cut) k--;
    F.length = k * STRIDE;
    R.t1 = k ? F[(k - 1) * STRIDE] : R.t0;
    if (R.mr) { try { if (R.mr.state !== 'inactive') R.mr.stop(); } catch (e) { /* stopped */ } }
    const close = () => micClose(R);
    if (R.done) R.done.then(close, close); else close();
    log('stopped', { why, samples: k, t0: r3(R.t0), t1: r3(R.t1), voice: !!R.mr });
    if (k < TK.least) { REC = null; notice('Take dropped', 'It was too short (' + why + ').'); changed(); return true; }
    const E = R.eyes.slice().sort((a, b) => a - b);
    R.eye = r3(clamp(E.length ? E[Math.floor(0.9 * (E.length - 1))] : 1.6, 1.0, 2.05));
    R.phase = 'ask';
    notice('Take recorded: ' + lenWords(R.t1 - R.t0), 'Keep or Drop it on the menu (Story tab).', 5000);
    // (stopped by anything but the menu: the menu opens on it, at the Story tab)
    if (why !== 'menu' && HOST.session && L && L.menu) setTimeout(() => { try { if (REC === R && R.phase === 'ask') L.menu(true); } catch (e) { /* none */ } }, 0);
    changed();
    return true;
  }
  function drop() {
    if (!REC || REC.phase !== 'ask') return false;
    micClose(REC); REC = null; log('dropped', {}); changed();
    return true;
  }
  // the colour and the name the recorder has now (the room's settings: You, colour)
  function look() {
    let rgb = [0.27, 0.85, 1];
    try { const c = new THREE.Color(L && L.colour ? L.colour() || '#46d9ff' : '#46d9ff'); rgb = [r3(c.r), r3(c.g), r3(c.b)]; } catch (e) { /* the default */ }
    let by = '';
    try { by = String((L && L.name && L.name()) || '').slice(0, 40); } catch (e) { by = ''; }
    return { rgb, by };
  }
  // Keep: into the copy (made first where none plays: as Copy to relay does), the poses, the voice, then the list
  async function keep() {
    const R = REC;
    if (!R || R.phase !== 'ask') return false;
    R.phase = 'saving'; R.err = ''; changed();
    try {
      const A = HOST.arrange, here = HOST.curKey === R.key, cur = here ? A.current(R.key) : null;
      let name = (cur && cur.name) || R.copy;
      if (!name) {
        name = await A.copy(R.key);
        if (HOST.curKey === R.key) A.open(R.key, name, false);
        notice('A copy for the take', 'The story now plays its copy ' + name + ' on the relay.', 4000);
      }
      if (R.done) await R.done;
      const list = (await readList(name)) || { v: 1, takes: [], next: 1 };
      if (list.takes.length >= TK.perCopy) throw new Error('this copy holds ' + TK.perCopy + ' takes: delete one first');
      const n = Math.max(+list.next || 1, ...list.takes.map(x => x.n + 1));
      const lk = look(), from = (HOST.fp && HOST.fp[R.key]) || '';
      let voice = '';
      if (R.blob && R.blob.size) {
        const ext = /ogg/.test(R.type) ? 'ogg' : /mp4/.test(R.type) ? 'm4a' : 'webm';
        voice = await A.upload(name, new File([R.blob], 'take-' + n + '.' + ext, { type: R.type }));
      }
      const F = R.flat, s = [];
      for (let i = 0; i < F.length; i += STRIDE) s.push([F[i], F.slice(i + 1, i + 8), F[i + 8] ? F.slice(i + 9, i + 16) : 0, F[i + 16] ? F.slice(i + 17, i + 24) : 0]);
      const meta = { n, t0: r3(R.t0), t1: r3(R.t1), len: r3(R.t1 - R.t0), made: R.made, by: lk.by, rgb: lk.rgb, eye: R.eye, from, narr: R.narr, voice, hz: TK.hz };
      const doc = Object.assign({ v: 1, kind: 'take', key: R.key }, meta, { pairs: voice ? R.pairs : [], s });
      if (JSON.stringify(doc).length > (4 << 20) - 4096) throw new Error('its poses are more than the relay keeps (4 MB): a shorter take');
      const file = await A.put(name, 'recordings/take-' + n + '.json', doc);
      // (the list read again just before it is written: another headset may have kept one meanwhile)
      const list2 = (await readList(name)) || list;
      list2.takes = list2.takes.filter(x => x.n !== n).concat([Object.assign({ file }, meta)]);
      list2.next = n + 1;
      await A.put(name, LISTF, { v: 1, key: R.key, next: list2.next, takes: list2.takes });
      A.touch(name);
      REC = null;
      log('kept', { name, n, samples: s.length, voice });
      notice('Take kept', 'Take ' + n + ' in ' + name + (voice ? ', with your voice' : '') + '.', 4000);
      LIST.at = -1; LIST.readAt = -1e9;   // (read again at the next tick)
    } catch (e) {
      if (REC === R) { R.phase = 'ask'; R.err = (e && e.message) || 'not kept'; }
      log('not kept', { err: (e && e.message) || String(e) });
    }
    changed();
    return true;
  }

  // ------------------------------------------------------------------------------------------ the copy's takes
  // LIST: the takes of the copy the story on show plays (read when the copy changes, its station's key moves on, or a
  // minute on); OFF: this device's own (takesOff in localStorage: '<copy>#<n>' of each take switched off here)
  const LIST = { name: '', key: '', at: -1, readAt: -1e9, busy: false, err: '', takes: [], page: 0 };
  let OFF = {};
  try { OFF = JSON.parse(localStorage.getItem('takesOff') || '{}') || {}; } catch (e) { OFF = {}; }
  const offKey = (name, n) => name + '#' + n;
  const isOn = T => !OFF[offKey(LIST.name, T.n)];
  function setOn(T, on) {
    const k = offKey(LIST.name, T.n);
    if (on) delete OFF[k]; else OFF[k] = 1;
    try { localStorage.setItem('takesOff', JSON.stringify(OFF)); } catch (e) { /* storage blocked */ }
    changed();
  }
  const okRgb = a => Array.isArray(a) && a.length === 3 && a.every(v => Number.isFinite(+v)) ? a.map(v => clamp(+v, 0, 1)) : [0.27, 0.85, 1];
  // one entry of the list, checked (null: not a take of ours)
  function entry(x) {
    if (!x || typeof x !== 'object' || !(Number.isInteger(x.n) && x.n > 0 && x.n < 10000)) return null;
    const file = typeof x.file === 'string' && /^recordings\/[A-Za-z0-9_-]{1,60}\.json$/.test(x.file) ? x.file : 'recordings/take-' + x.n + '.json';
    const voice = typeof x.voice === 'string' && /^sounds\/[^/]{1,80}\.mp3$/.test(x.voice) ? x.voice : '';
    const t0 = +x.t0, t1 = +x.t1;
    if (!Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0) return null;
    return { n: x.n, file, voice, t0, t1, len: t1 - t0, made: typeof x.made === 'string' ? x.made : '', by: typeof x.by === 'string' ? x.by.slice(0, 40) : '', rgb: okRgb(x.rgb),
      eye: clamp(+x.eye || 1.6, 1.0, 2.05), from: typeof x.from === 'string' ? x.from : '', narr: x.narr !== false };
  }
  async function readList(name) {
    const j = await HOST.arrange.get(name, LISTF);
    if (!j || typeof j !== 'object') return null;
    const takes = (Array.isArray(j.takes) ? j.takes : []).map(entry).filter(Boolean).slice(0, TK.perCopy);
    return { v: 1, key: typeof j.key === 'string' ? j.key : '', next: Number.isInteger(j.next) ? j.next : 1, takes };
  }
  function listStep(now) {
    const key = HOST.curKey, c = HOST.cur && HOST.arrange && HOST.arrange.current ? HOST.arrange.current(key) : null, name = c ? c.name : '', at = c ? c.at || 0 : 0;
    if (name !== LIST.name || key !== LIST.key) {
      Object.assign(LIST, { name, key, at: -1, readAt: -1e9, err: '', takes: [], page: 0 });
      dropAll();
    }
    if (!name || LIST.busy) return;
    if (LIST.at === at && now - LIST.readAt < TK.list && !(LIST.err && now - LIST.readAt > 15000)) return;
    LIST.busy = true;
    const want = name;
    readList(name).then(l => {
      if (LIST.name !== want) return;
      LIST.takes = l ? l.takes.slice().sort((a, b) => b.n - a.n) : []; LIST.err = ''; LIST.at = at;
      for (const n of [...POSE.keys()]) if (!LIST.takes.some(T => T.n === n)) POSE.delete(n);
      changed();
    }, e => { if (LIST.name === want) { LIST.err = (e && e.message) || 'not read'; LIST.at = at; } })
      .finally(() => { LIST.busy = false; LIST.readAt = performance.now(); });
  }
  // Delete (developer mode): out of the list (its files stay in the copy's folder: the relay deletes no file of a scene)
  async function del(n) {
    const name = LIST.name;
    if (!name || !dev()) return false;
    try {
      const l = (await readList(name)) || { takes: [], next: 1 };
      const next = Math.max(l.next || 1, ...l.takes.map(x => x.n + 1));
      await HOST.arrange.put(name, LISTF, { v: 1, key: LIST.key, next, takes: l.takes.filter(x => x.n !== n) });
      HOST.arrange.touch(name);
      LIST.at = -1; LIST.readAt = -1e9;
      log('deleted', { name, n });
    } catch (e) { LIST.err = 'Not deleted: ' + ((e && e.message) || 'refused'); }
    changed();
    return true;
  }

  // ------------------------------------------------------------------------------------------ the poses of a take
  // POSE: n -> { s: [[t, head 7, left 7 or 0, right 7 or 0]...], pairs, err, busy, used }: read as a take comes within
  // TK.ahead s of playing (at most 8 kept, the least used go)
  const POSE = new Map();
  function poseLoad(T) {
    if (T.P) return T.P;   // (a take given whole: inject)
    let P = POSE.get(T.n);
    if (P && P.err && !P.busy && performance.now() - P.errAt > 30000) { POSE.delete(T.n); P = null; }   // (again 30 s after a failure)
    if (P) { P.used = performance.now(); return P.s ? P : null; }
    P = { s: null, pairs: [], err: '', busy: true, used: performance.now() };
    POSE.set(T.n, P);
    const name = LIST.name;
    HOST.arrange.get(name, T.file).then(j => {
      if (LIST.name !== name) return;
      const s = j && Array.isArray(j.s) ? j.s.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && Array.isArray(x[1]) && x[1].length === 7) : [];
      if (s.length < 2) throw new Error('no poses in it');
      P.s = s; P.pairs = Array.isArray(j.pairs) ? j.pairs.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) : [];
    }).catch(e => { P.err = (e && e.message) || 'not read'; P.errAt = performance.now(); log('poses', { n: T.n, err: P.err }); }).finally(() => { P.busy = false; });
    if (POSE.size > 8) { const old = [...POSE.entries()].filter(([, v]) => !v.busy).sort((a, b) => a[1].used - b[1].used)[0]; if (old) POSE.delete(old[0]); }
    return null;
  }
  const poseOf = T => T.P || POSE.get(T.n);
  // INJ: a take given whole (inject: the bench's probe, tests), played as the copy's are, on this device only, at the story
  // it was given at; never written anywhere
  let INJ = null;
  function inject(doc, at) {
    INJ = null; changed();
    if (!doc || typeof doc !== 'object') return null;
    const sh = Number.isFinite(+at) && Number.isFinite(+doc.t0) ? +at - +doc.t0 : 0;
    const e = entry(Object.assign({}, doc, { n: 9999, t0: +doc.t0 + sh, t1: +doc.t1 + sh, voice: '' }));
    const s = e && Array.isArray(doc.s) ? doc.s.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && Array.isArray(x[1]) && x[1].length === 7).map(x => [x[0] + sh, x[1], x[2], x[3]]) : [];
    if (!e || s.length < 2) return null;
    INJ = Object.assign(e, { key: HOST.curKey, P: { s, pairs: [], err: '', busy: false, used: 0 } });
    for (const F of FIG.values()) F.lt = -1;
    log('injected', { key: INJ.key, t0: r3(INJ.t0), t1: r3(INJ.t1), samples: s.length });
    return { n: INJ.n, t0: INJ.t0, t1: INJ.t1, key: INJ.key };
  }
  // the take's pose at t (between the two samples round it: places along, turns the shorter way, normalised) into out
  // ({ h, l, r: 7 numbers each, lOK, rOK }); nothing is made
  function sampleAt(S, t, out) {
    let lo = 0, hi = S.length - 1;
    if (t <= S[0][0]) hi = 0; else if (t >= S[hi][0]) lo = hi;
    else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][0] <= t) lo = m; else hi = m; }
    const a = S[lo], b = S[hi], f = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0;
    mix(a[1], b[1], f, out.h);
    out.lOK = mixHand(a[2], b[2], f, out.l);
    out.rOK = mixHand(a[3], b[3], f, out.r);
    return out;
  }
  function mix(a, b, f, o) {
    for (let k = 0; k < 3; k++) o[k] = a[k] + (b[k] - a[k]) * f;
    const sg = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1;
    let n = 0;
    for (let k = 3; k < 7; k++) { o[k] = a[k] + (sg * b[k] - a[k]) * f; n += o[k] * o[k]; }
    n = Math.sqrt(n) || 1;
    for (let k = 3; k < 7; k++) o[k] /= n;
  }
  function mixHand(a, b, f, o) {
    const ha = Array.isArray(a) && a.length === 7, hb = Array.isArray(b) && b.length === 7;
    if (ha && hb) { mix(a, b, f, o); return true; }
    const c = ha && (f < 0.5 || !hb) ? a : hb ? b : null;
    if (!c) return false;
    for (let k = 0; k < 7; k++) o[k] = c[k];
    return true;
  }
  // the voice's moment for take time t (its pairs: the last one at or before t), -1 before the first
  function voiceAt(P, t) {
    const Pp = P.pairs;
    if (!Pp || !Pp.length || t < Pp[0][0] - 1e-6) return -1;
    let k = 0;
    while (k + 1 < Pp.length && Pp[k + 1][0] <= t + 1e-6) k++;
    return Pp[k][1] + (t - Pp[k][0]);
  }

  // ------------------------------------------------------------------------------------------ what plays now
  // ACT: the takes that play now (on here, their span about now, at most TK.play, the newest first); SHOW: their figures
  // drawn (a headset in story mode at the story, no cards, not away); HEAR: their voices heard (story mode, at the story)
  let ACT = [], SHOW = false, HEAR = false, HUSH = false, CARDS = false;
  const _act = [];
  function actStep(A) {
    _act.length = 0;
    const t = A ? A.t : 0;
    if (A && LIST.key === HOST.curKey && LIST.name) {
      for (const T of LIST.takes) {
        if (!isOn(T)) continue;
        if (t >= T.t0 - TK.ahead && t <= T.t1) poseLoad(T);   // (read ahead of its start)
        if (_act.length < TK.play && t >= T.t0 - 0.05 && t <= T.t1 && POSE.has(T.n) && POSE.get(T.n).s) _act.push(T);
      }
    }
    if (A && INJ && INJ.key === HOST.curKey && _act.length < TK.play && t >= INJ.t0 - 0.05 && t <= INJ.t1) _act.push(INJ);
    const was = ACT.map(T => T.n).join();
    ACT = _act.slice();
    if (ACT.map(T => T.n).join() !== was) {
      changed();
      for (const [n, F] of FIG) if (!ACT.some(T => T.n === n)) { F.lt = -1; F.shown = false; }   // (out of play: planted again when it comes back)
    }
  }

  // ------------------------------------------------------------------------------------------ the figures
  // one draw set of bodies.js (cap TK.play + 1: the takes', and the live mirror's row), hung in the story's scene (HOST.stage):
  // FIG: n -> { B (the figure), lt (the take time last drawn), I (add's input, kept), W (the warm-up's), smp, head (the
  // world) }; the signs: a small "recorded" plate over each head, one texture
  let SET = null, SETP = null, SETWHY = '';
  const FIG = new Map();
  const SIGNS = { g: null, m: [], tex: null, texM: null };
  function setNeed() {
    if (SET || SETP || !HOST.needBodies) return;
    SETP = HOST.needBodies().then(ok => {
      if (!ok || !HOST.bodies || !HOST.bodies.set) { SETWHY = 'bodies cannot be drawn here'; return; }
      HOST.quietly(() => { SET = HOST.bodies.set(TK.play + 1); });
      if (!SET) SETWHY = 'no draw set';
    }, () => { SETWHY = 'bodies did not load'; }).finally(() => { SETP = null; });
  }
  // a sign's plate: a dot and a word on a dark rounded plate (the takes' "Recorded", the mirror's "Recording")
  function plate(word, dot) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgba(8,15,28,0.85)'; c.beginPath();
    if (c.roundRect) c.roundRect(2, 2, 252, 60, 18); else c.rect(2, 2, 252, 60);
    c.fill(); c.strokeStyle = dot; c.lineWidth = 3; c.stroke();
    c.fillStyle = dot; c.beginPath(); c.arc(36, 32, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eef3fa'; c.font = '700 30px B612, sans-serif'; c.textBaseline = 'middle'; c.fillText(word, 58, 33);
    return new THREE.CanvasTexture(cv);
  }
  function signsMake() {
    if (SIGNS.g) return;
    SIGNS.tex = plate('Recorded', 'rgba(255,190,90,0.95)');
    SIGNS.texM = plate('Recording', '#ff4d4d');
    SIGNS.g = new THREE.Group(); SIGNS.g.name = 'takes-signs';
    const geo = new THREE.PlaneGeometry(0.16, 0.04);
    for (let i = 0; i < TK.play + 1; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: i === MIRROR_SLOT ? SIGNS.texM : SIGNS.tex, transparent: true, depthWrite: false }));
      m.visible = false; m.renderOrder = 57; m.frustumCulled = false;
      SIGNS.g.add(m); SIGNS.m.push(m);
    }
  }
  function attach(st) {
    if (!SET || !st) return false;
    const ms = SET.meshes();
    if (ms.body && ms.body.parent !== st) SET.attach(st);
    signsMake();
    if (SIGNS.g.parent !== st) st.add(SIGNS.g);
    return true;
  }
  // out of the story's scene before it is disposed (HOST.teardown): the next story's frame hangs them in its own
  function detach() {
    if (SET) { const ms = SET.meshes(); for (const m of [ms.body, ms.halo]) if (m && m.parent) m.parent.remove(m); }
    if (SIGNS.g && SIGNS.g.parent) SIGNS.g.parent.remove(SIGNS.g);
    for (const F of FIG.values()) F.lt = -1;   // (planted again in the next scene)
  }
  function figOf(T) {
    let F = FIG.get(T.n);
    if (F) return F;
    const B = HOST.bodies.person('take:' + LIST.name + '#' + T.n);
    if (!B) return null;
    HOST.bodies.size(B, T.eye);
    const I = () => ({ head: null, g: [null, null], floor: 0, toWorld: FR.m, rgb: T.rgb, dt: 0, jump: false, hide: 0, dark: 0, power: 1, ease: 0.1, warm: false });
    F = { B, lt: -1, I: I(), W: Object.assign(I(), { warm: true }), smp: { h: [0, 0, 0, 0, 0, 0, 1], l: [0, 0, 0, 0, 0, 0, 1], r: [0, 0, 0, 0, 0, 0, 1], lOK: false, rOK: false },
      head: new V3(), shown: false, d: 9, power: 1, hidden: false };
    FIG.set(T.n, F);
    return F;
  }
  // the draw set's next row for a figure (the takes', and the mirror's), its pose in I
  const figAdd = (B, I) => !!SET && SET.add(B, I);
  const _hw = new V3();
  function drawTake(T, P, t, slot) {
    const F = figOf(T);
    if (!F) return false;
    const jump = F.lt < 0 || t < F.lt - 1e-6 || t - F.lt > 0.5;
    let first = true;
    if (jump) {   // (a seek, a start, a gap: the feet planted again, the solver warmed over the second before, as the guide does)
      for (let k = 0; k < 30; k++) {
        const tk = t - 1 + k / 30;
        if (tk < T.t0) continue;
        sampleAt(P.s, tk, F.smp);
        const W = F.W;
        W.head = F.smp.h; W.g[0] = F.smp.lOK ? F.smp.l : null; W.g[1] = F.smp.rOK ? F.smp.r : null;
        W.toWorld = FR.m; W.dt = first ? 0 : 1 / 30; W.jump = first; first = false;
        SET.add(F.B, W);
      }
    }
    sampleAt(P.s, t, F.smp);
    const I = F.I;
    I.head = F.smp.h; I.g[0] = F.smp.lOK ? F.smp.l : null; I.g[1] = F.smp.rOK ? F.smp.r : null;
    I.toWorld = FR.m; I.dt = jump ? 1 / 30 : Math.max(0, t - F.lt); I.jump = jump && first;   // (planted here when no warm-up came: at its first moment)
    // (the viewer's head near: dimmed within TK.dim, hidden within TK.hide)
    _hw.set(I.head[0], I.head[1], I.head[2]).applyMatrix4(FR.m);
    F.head.copy(_hw);
    const d = VW.ok ? _hw.distanceTo(VW.p) : 9;
    F.d = d; F.hidden = d < TK.hide; F.power = d < TK.dim ? 0.3 : 1;
    I.hide = F.hidden ? 511 : 0; I.power = F.power;
    const ok = SET.add(F.B, I);
    F.lt = t; F.shown = ok && !F.hidden;
    const sg = SIGNS.m[slot];
    if (sg) {
      sg.visible = F.shown;
      if (F.shown) {
        sg.position.set(_hw.x, _hw.y + TK.sign, _hw.z);
        sg.rotation.set(0, VW.ok ? Math.atan2(VW.p.x - _hw.x, VW.p.z - _hw.z) : 0, 0);
        sg.material.opacity = F.power < 1 ? 0.4 : 1;
      }
    }
    return ok;
  }
  // ------------------------------------------------------------------------------------------ the live mirror
  // While recording, only on the recording headset: the room's mannequin in the recorder's colour, driven by this frame's
  // head and grips (LIVE) reflected in an upright mirror 0.75 m ahead (so the figure stands about 1.5 m away, facing you,
  // left and right swapped as a mirror swaps them), with a small "Recording" sign; through figAdd into the draw set's row
  // MIRROR_SLOT; gone when the recording stops. The mirror is placed as the recording starts and again once the recorder has
  // walked more than MR.walk from where it was placed: ahead along the head's level heading, turned to the side (the side
  // away from the scene first) where the figure would stand in or behind the story's scene or its panel (their places and
  // the scene's size read once a placing from the story's XR.globeBase, XR.globeOff, XR.R and XR.panelGroup, else a scene
  // 1.2 m ahead of the story's frame). It never moves the rig or the scene. Nothing here allocates per frame
  const MR = { on: false, B: null, at: new V3(), c: new V3(), n: new V3(), rgb: [0.27, 0.85, 1], lt: 0, first: true, shown: false, hidden: false, d: 9, power: 1,
    head: new V3(), turn: 0, clear: 0, scene: null, walk: 1.0, dist: 1.5,
    I: { head: [0, 0, 0, 0, 0, 0, 1], g: [null, null], floor: 0, toWorld: null, rgb: null, dt: 0, jump: true, hide: 0, dark: 0, power: 1, ease: 0.1 },
    gl: [0, 0, 0, 0, 0, 0, 1], gr: [0, 0, 0, 0, 0, 0, 1] };
  const _mR = new M4(), _mS = new M4().makeScale(-1, 1, 1), _mm = new M4(), _mp = new V3(), _mq = new Q4(), _mf = new V3(), _ms = new V3(), _md = new V3();
  // what the mirror must not stand in or behind, read once a placing (peek allocates): [x, z, radius] in the world, the
  // story's scene (its centre and size, with room round it) and its panel; else a scene 1.2 m ahead of the story's frame
  function obstacles() {
    let a = null;
    try { a = HOST.cur.peek("(typeof XR === 'object' && XR && XR.globeBase && XR.globeOff && typeof GL === 'object' && GL && GL.rig) ? [GL.rig.localToWorld(XR.globeBase.clone().add(XR.globeOff)).toArray().concat([+XR.R || 0]), XR.panelGroup && XR.panelGroup.visible !== false ? XR.panelGroup.getWorldPosition(new THREE.Vector3()).toArray() : null] : null"); } catch (e) { a = null; }
    const out = [];
    if (Array.isArray(a) && Array.isArray(a[0]) && a[0].every(Number.isFinite)) out.push([a[0][0], a[0][2], clamp(a[0][3] * 1.1, 0.25, 1.6) + 0.3]);
    else if (FR.ok) { const c = Math.cos(FR.yaw), sn = Math.sin(FR.yaw); out.push([FR.o.x + 0.3 * c - 1.2 * sn, FR.o.z - 0.3 * sn - 1.2 * c, 0.7]); }   // (where xrPlace puts a scene)
    if (Array.isArray(a) && Array.isArray(a[1]) && a[1].every(Number.isFinite)) out.push([a[1][0], a[1][2], 0.45]);
    return out;
  }
  // how far the nearest obstacle keeps from the way from your head to the figure (less its radius; below 0: in the way)
  function clearOf(O, x0, z0, x1, z1) {
    let m = 9;
    const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1;
    for (const o of O) {
      const f = clamp(((o[0] - x0) * dx + (o[1] - z0) * dz) / l2, 0, 1);
      m = Math.min(m, Math.hypot(x0 + f * dx - o[0], z0 + f * dz - o[1]) - o[2]);
    }
    return m;
  }
  function mirrorPlace() {
    _mf.set(0, 0, -1).applyQuaternion(VW.q); _mf.y = 0;
    if (_mf.lengthSq() < 1e-6) _mf.set(-Math.sin(FR.yaw), 0, -Math.cos(FR.yaw));
    _mf.normalize();
    MR.at.copy(VW.p);
    const O = MR.scene = obstacles(), S = O[0];
    // (the side the scene is on: positive to the left of the heading; the other side is tried first)
    const left = S ? (_mf.z * (S[0] - VW.p.x) - _mf.x * (S[1] - VW.p.z)) : 0, sg = left > 0 ? -1 : 1;
    let best = 0, bestC = -1e9;
    for (const a of [0, 45, -45, 70, -70, 95, -95, 120, -120]) {
      const th = sg * a * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
      const dx = _mf.x * c + _mf.z * sn, dz = -_mf.x * sn + _mf.z * c;   // (turned by th about +y)
      const cl = clearOf(O, VW.p.x + 0.3 * dx, VW.p.z + 0.3 * dz, VW.p.x + MR.dist * dx, VW.p.z + MR.dist * dz);
      if (cl > bestC + 1e-6) { bestC = cl; best = th; }
      if (cl >= 0.05) { best = th; bestC = cl; break; }
    }
    const c = Math.cos(best), sn = Math.sin(best);
    MR.n.set(_mf.x * c + _mf.z * sn, 0, -_mf.x * sn + _mf.z * c).normalize();
    MR.turn = best; MR.clear = bestC;
    MR.c.set(VW.p.x, 0, VW.p.z).addScaledVector(MR.n, MR.dist / 2);
    // (the reflection in the vertical plane through c with normal n: p - 2 ((p - c) . n) n)
    const nx = MR.n.x, nz = MR.n.z, k = 2 * (MR.c.x * nx + MR.c.z * nz);
    _mR.set(1 - 2 * nx * nx, 0, -2 * nx * nz, k * nx, 0, 1, 0, 0, -2 * nx * nz, 0, 1 - 2 * nz * nz, k * nz, 0, 0, 0, 1);
    MR.first = true;
    log('mirror', { turn: Math.round(best * 180 / Math.PI), clear: r3(bestC) });
  }
  // a pose of the world (7 numbers) reflected into out: its place through the mirror, its turn reflected and its own x
  // flipped back (a proper turn again: the figure faces you, its left where your right is)
  function reflect(a, out) {
    _mp.set(a[0], a[1], a[2]).applyMatrix4(_mR);
    _mm.makeRotationFromQuaternion(_mq.set(a[3], a[4], a[5], a[6])).premultiply(_mR).multiply(_mS);
    _mq.setFromRotationMatrix(_mm).normalize();
    out[0] = _mp.x; out[1] = _mp.y; out[2] = _mp.z; out[3] = _mq.x; out[4] = _mq.y; out[5] = _mq.z; out[6] = _mq.w;
    return out;
  }
  function mirrorOff() {
    MR.on = false; MR.shown = false; MR.first = true;
    const sg = SIGNS.m[MIRROR_SLOT];
    if (sg) sg.visible = false;
  }
  function mirrorStep() {
    if (!(mirrorWants() && LIVE.ok && VW.ok && SET && immersive() && !pageOnly())) { if (MR.on) mirrorOff(); return; }
    if (!HOST.bodies || !HOST.bodies.person) return;
    if (!MR.B) { MR.B = HOST.bodies.person('take:mirror'); if (!MR.B) return; }
    if (!MR.on) { MR.on = true; MR.rgb = look().rgb; MR.first = true; mirrorPlace(); }
    else if (Math.hypot(VW.p.x - MR.at.x, VW.p.z - MR.at.z) > MR.walk) mirrorPlace();
    const now = performance.now(), I = MR.I;
    reflect(LIVE.head, I.head);
    I.g[0] = LIVE.gOK[1] ? reflect(LIVE.g[1], MR.gl) : null;   // (your right hand is the mirror figure's left)
    I.g[1] = LIVE.gOK[0] ? reflect(LIVE.g[0], MR.gr) : null;
    I.floor = floorY(); I.rgb = MR.rgb;
    I.dt = MR.first ? 0 : clamp((now - MR.lt) / 1000, 0, 0.25); I.jump = MR.first;
    MR.lt = now; MR.first = false;
    MR.head.set(I.head[0], I.head[1], I.head[2]);
    const d = MR.d = MR.head.distanceTo(VW.p);
    MR.hidden = d < TK.hide; MR.power = d < TK.dim ? 0.3 : 1;
    I.hide = MR.hidden ? 511 : 0; I.power = MR.power;
    const ok = figAdd(MR.B, I);
    MR.shown = ok && !MR.hidden;
    const sg = SIGNS.m[MIRROR_SLOT];
    if (sg) {
      sg.visible = MR.shown;
      if (MR.shown) {
        sg.position.set(MR.head.x, MR.head.y + TK.sign, MR.head.z);
        sg.rotation.set(0, Math.atan2(VW.p.x - MR.head.x, VW.p.z - MR.head.z), 0);
        sg.material.opacity = MR.power < 1 ? 0.4 : 1;
      }
    }
  }
  const mirrorWants = () => !!(REC && REC.phase === 'rec');
  let DRAWN = false;   // (the set or a sign may show: hidden once nothing is to be drawn, without asking the set each frame)
  function drawFrame(A) {
    if (!SET) return;
    const st = HOST.stage ? HOST.stage() : null;
    if (!st || !attach(st)) return;
    DRAWN = true;
    SET.begin(A ? A.t * 1000 : performance.now());
    for (let i = 0; i < SIGNS.m.length; i++) SIGNS.m[i].visible = false;
    if (SHOW && A && FR.ok) {
      const t = A.t;
      for (let i = 0; i < ACT.length; i++) { const T = ACT[i], P = poseOf(T); if (P && P.s) drawTake(T, P, t, i); }
    }
    mirrorStep();
    SET.end();
  }
  function hideAll() {
    DRAWN = false;
    if (MR.on) mirrorOff();
    if (SET) { SET.begin(0); SET.end(); }
    for (let i = 0; i < SIGNS.m.length; i++) SIGNS.m[i].visible = false;
    for (const F of FIG.values()) { F.lt = -1; F.shown = false; }
  }

  // ------------------------------------------------------------------------------------------ each session frame
  const MENU = { open: false };
  function frame(s, t, f) {
    if (!f || typeof f !== 'object' || s !== HOST.session) return;
    const rec = !!(REC && (REC.phase === 'rec' || REC.phase === 'arm'));
    if (!rec && !(SHOW && ACT.length) && !mirrorWants()) { if (DRAWN) hideAll(); return; }
    const r = HOST.renderer;
    let ref = null;
    try { ref = r ? r.xr.getReferenceSpace() : null; } catch (e) { ref = null; }
    if (!ref) return;
    const A = app();
    sense(f, ref, rec || mirrorWants());
    if (rec) recFrame(A);
    drawFrame(A);
  }

  // ------------------------------------------------------------------------------------------ the voices
  // VOX: n -> { el, node, gain, pan, ctx, url, playAt, chk, lag, fixAt, drift, fixes, want, at }: an <audio> element of the
  // take's MP3 (fetched whole as a blob: a take's voice is a few MB) through the shell's sound (HOST.audio.fx()'s context:
  // element -> gain -> panner -> out), at the figure's head in a headset, ahead of the listener on a page
  const VOX = new Map();
  const setP = (P, v) => { try { P.cancelScheduledValues(0); P.value = v; } catch (e) { /* an old engine */ } };
  function voxDrop(n) {
    const V = VOX.get(n);
    if (!V) return;
    VOX.delete(n);
    try { V.el.pause(); V.el.removeAttribute('src'); V.el.load(); } catch (e) { /* gone */ }
    for (const x of [V.node, V.gain, V.pan]) try { if (x) x.disconnect(); } catch (e) { /* gone */ }
    if (V.url) URL.revokeObjectURL(V.url);
  }
  function dropAll() { for (const n of [...VOX.keys()]) voxDrop(n); POSE.clear(); FIG.clear(); ACT = []; HUSH = false; }
  function voxMake(T, ctx) {
    const V = { el: null, node: null, gain: null, pan: null, ctx, url: '', busy: true, err: '', playAt: 0, chk: 0, lag: 0.05, fixAt: 0, drift: 0, fixes: 0, want: false, at: -1, name: LIST.name };
    VOX.set(T.n, V);
    HOST.arrange.blob(LIST.name, T.voice).then(b => {
      if (VOX.get(T.n) !== V || !b) { if (!b) V.err = 'no voice file'; return; }
      HOST.quietly(() => {
        const el = new Audio();
        el.preload = 'auto';
        V.url = URL.createObjectURL(b); el.src = V.url;
        const g = ctx.createGain(), p = ctx.createPanner();
        g.gain.value = 0;
        p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = TK.ref; p.rolloffFactor = 1; p.maxDistance = 50;
        const node = ctx.createMediaElementSource(el);
        node.connect(g); g.connect(p); p.connect(ctx.destination);
        el.addEventListener('playing', () => { if (VOX.get(T.n) === V) V.playAt = performance.now(); });
        Object.assign(V, { el, node, gain: g, pan: p });
      });
    }, e => { V.err = (e && e.message) || 'not read'; }).finally(() => { V.busy = false; });
    return V;
  }
  const _vp = new V3();
  function voxStep(A) {
    const ctx = HOST.audio && HOST.audio.fx ? HOST.audio.fx() : null, now = performance.now();
    const loud = !!ctx && HEAR && !(HOST.audio && HOST.audio.muted) && !(HOST.xr && HOST.xr.voice && !HOST.xr.voice()) && !!(A && A.playing);
    for (const [n, V] of VOX) if (!ACT.some(T => T.n === n) || (ctx && V.ctx !== ctx)) voxDrop(n);   // (out of play, or the shell's sound made anew)
    for (const T of ACT) {
      if (!T.voice) continue;
      const P = poseOf(T), at = P && A ? voiceAt(P, A.t) : -1;
      let V = VOX.get(T.n);
      const want = loud && at >= 0 && A.t <= T.t1 && !(V && V.el && V.el.duration > 0 && at >= V.el.duration - 0.05);   // (past its file's end: quiet)
      if (!V) { if (!ctx) continue; V = voxMake(T, ctx); }
      V.want = want; V.at = r3(at);
      if (!V.el) continue;
      const el = V.el;
      if (!want) { if (!el.paused) try { el.pause(); } catch (e) { /* gone */ } V.playAt = 0; setP(V.gain.gain, 0); continue; }
      // (where it sounds from: the figure's head in a headset, else a metre ahead of the page's listener)
      const F = FIG.get(T.n);
      if (SHOW && F && F.shown) _vp.copy(F.head); else if (HOST.session && VW.ok) _vp.set(0, 0, -1).applyQuaternion(VW.q).add(VW.p); else _vp.set(0, 0, -1);
      const pn = V.pan;
      if (pn.positionX) { setP(pn.positionX, _vp.x); setP(pn.positionY, _vp.y); setP(pn.positionZ, _vp.z); } else try { pn.setPosition(_vp.x, _vp.y, _vp.z); } catch (e) { /* none */ }
      setP(V.gain.gain, 1);
      if (el.paused) {
        if (el.readyState < 1) continue;   // (its metadata first: before it an element ignores a new moment)
        try { el.currentTime = Math.max(0, at + V.lag); } catch (e) { /* not seekable yet */ }
        V.playAt = 0; V.chk = 0;
        const pr = el.play();
        if (pr && pr.catch) pr.catch(() => { /* not allowed yet: the next tick */ });
        continue;
      }
      // (kept on the take's clock, as the studio keeps a voice on its path: more than TK.sync off, set there again, ahead
      // by how late its last setting came in; a jump of the story (over half a second) at once)
      if (el.seeking || el.readyState < 3 || !V.playAt || now - V.playAt < 150) continue;
      const d = V.drift = at - el.currentTime;
      if (Math.abs(d) < 0.5 && now - V.chk < TK.chk) continue;
      V.chk = now;
      if (Math.abs(d) <= TK.sync) continue;
      if (V.fixAt && now - V.fixAt < 3000 && Math.abs(d) < 0.5) V.lag = clamp(V.lag + d, 0, 0.5);
      V.fixAt = now; V.fixes++;
      try { el.currentTime = Math.max(0, at + V.lag); } catch (e) { /* not now */ }
    }
  }

  // ------------------------------------------------------------------------------------------ ten times a second
  // the relay as HOST.arrange knows it (asked at most every 5 s while the record row could show): its ffmpeg greys or
  // offers With my voice
  const RS = { known: false, ok: false, save: false, ffmpeg: false, why: '', at: -1e9, busy: false };
  function relayStep(now) {
    if (RS.busy || now - RS.at < 5000 || !HOST.arrange || !HOST.arrange.relayState) return;
    RS.busy = true; RS.at = now;
    HOST.arrange.relayState(!RS.known).then(r => { const was = RS.ok + '' + RS.ffmpeg; Object.assign(RS, r, { known: true }); if (was !== RS.ok + '' + RS.ffmpeg) changed(); }).finally(() => { RS.busy = false; });
  }
  const voiceCan = () => micThere() && RS.known && RS.ok && RS.ffmpeg;
  const OPT = { voice: true };
  try { OPT.voice = localStorage.getItem('takesVoice') !== 'off'; } catch (e) { /* storage blocked */ }
  function tick() {
    const now = performance.now(), A = built() ? app() : null;
    if (DRAWN && !HOST.session) hideAll();   // (the session over: nothing of the takes left standing in a page's scene)
    // (a recording: the session's end, a change of story stop it; its frames stop with the session)
    if (REC && (REC.phase === 'rec' || REC.phase === 'arm')) {
      if (!HOST.session) stop('session');
      else if (HOST.cur !== REC.cur) stop('story');
    }
    if (HOST.cur && HOST.arrange) listStep(now);
    if (dev() && HOST.session) relayStep(now);
    // (the Stories cards up in a story: read through the story's scope, ten times a second, only in a session)
    CARDS = false;
    if (HOST.session && HOST.cur && built()) { try { CARDS = !!HOST.cur.peek('XR.stories'); } catch (e) { CARDS = false; } }
    const inStory = !!A && A.mode === 'story' && !away() && !CARDS;
    actStep(inStory ? A : null);
    SHOW = inStory && immersive() && !pageOnly() && frameRead(false);
    HEAR = inStory;
    if ((SHOW && ACT.length) || mirrorWants()) setNeed();
    voxStep(inStory ? A : null);
    // (the narration as it was recorded: a take whose recording had it off quiets it while its voice plays)
    HUSH = HEAR && ACT.some(T => T.voice && !T.narr && A && A.t >= T.t0 && A.t <= T.t1);
  }
  setInterval(tick, 100);

  // ------------------------------------------------------------------------------------------ the menu's rows
  // the Story tab's rows (shared.js takeRows): { text, warn } a line, or { b: [{ id, label, fn, on }], note }
  const DEL = { n: 0, at: 0 };
  function rows(devMode) {
    const out = [];
    if (!HOST.cur || !hasArrange()) return out;
    const R = REC;
    if (R && R.phase === 'ask') {
      out.push({ text: 'A take of ' + lenWords(R.t1 - R.t0) + (R.mr ? ', with your voice' : '') + ' (stopped: ' + ({ menu: 'the menu', end: 'the story\'s end', seek: 'a jump', explore: 'explore mode', story: 'another story', session: 'the session\'s end', long: 'ten minutes' }[R.why] || R.why) + ').' });
      out.push({ b: [{ id: 'keep', label: 'Keep', fn: () => { keep(); } }, { id: 'drop', label: 'Drop', fn: () => drop() }] });
      if (R.err) out.push({ text: 'Not kept: ' + R.err, warn: true });
    } else if (R && R.phase === 'saving') out.push({ text: 'Keeping the take...' });
    else if (devMode) {
      const why = whyNot(), vc = voiceCan(), vOn = OPT.voice && vc;
      out.push({ b: [{ id: 'rec', label: 'Record a take', fn: why ? null : () => { record({ voice: vOn }); if (L && L.menu) L.menu(false); } },
        { id: 'voice', label: 'With my voice: ' + (vOn ? 'on' : 'off'), fn: vc ? () => { OPT.voice = !OPT.voice; try { localStorage.setItem('takesVoice', OPT.voice ? 'on' : 'off'); } catch (e) { /* storage blocked */ } changed(); } : null, on: vOn }] });
      out.push({ text: why || (!vc ? (RS.known && RS.ok && !RS.ffmpeg ? 'This relay has no ffmpeg: takes without a voice. ' : !micThere() ? 'No microphone here. ' : '') : '') +
        (why ? '' : 'Your head and hands' + (vOn ? ' and voice' : '') + ' while the story plays; the menu, a jump or the story\'s end stops it.') });
    }
    if (LIST.name && LIST.key === HOST.curKey) {
      const n = LIST.takes.length, pages = Math.max(1, Math.ceil(n / TK.page)), pg = Math.min(LIST.page, pages - 1);
      if (n || devMode) out.push({ text: n ? 'Takes of ' + LIST.name + ': ' + n + (n === 1 ? '' : ', at most ' + TK.play + ' at once') : 'No takes in ' + LIST.name + ' yet.' });
      const fp = (HOST.fp && HOST.fp[LIST.key]) || '';
      for (const T of LIST.takes.slice(pg * TK.page, pg * TK.page + TK.page)) {
        const on = isOn(T), old = !!(T.from && fp && T.from !== fp), sure = DEL.n === T.n && performance.now() - DEL.at < 4000;
        const b = [{ id: 'on' + T.n, label: 'Take ' + T.n + ': ' + (on ? 'on' : 'off'), fn: () => setOn(T, !on), on }];
        if (devMode) b.push({ id: 'del' + T.n, label: sure ? 'Delete: sure?' : 'Delete', fn: () => { if (sure) { DEL.n = 0; del(T.n); } else { DEL.n = T.n; DEL.at = performance.now(); changed(); setTimeout(changed, 4100); } } });
        out.push({ b, note: lenWords(T.len) + (T.voice ? ', voice' : '') + (T.by ? ', ' + T.by : '') + (old ? '. An older version of the story' : '') });
      }
      if (pages > 1) out.push({ b: [{ id: 'newer', label: 'Newer', fn: pg > 0 ? () => { LIST.page = pg - 1; changed(); } : null }, { id: 'older', label: 'Older', fn: pg < pages - 1 ? () => { LIST.page = pg + 1; changed(); } : null }] });
      if (LIST.err) out.push({ text: 'Takes not read: ' + LIST.err, warn: true });
    }
    return out;
  }
  // what the rows show, for the menu's signature (redrawn when it changes)
  function sig() {
    const R = REC;
    return [R ? R.phase + R.err + (R.why || '') : '', LIST.name, LIST.err, LIST.page, LIST.takes.map(T => T.n + (isOn(T) ? '+' : '-')).join(), RS.ok, RS.ffmpeg, OPT.voice, DEL.n && performance.now() - DEL.at < 4000 ? DEL.n : 0,
      dev() ? whyNot() : '', HOST.curKey].join('|');
  }
  // the menu opens (on) or closes: an open menu stops a take being recorded; true while one waits for Keep or Drop
  function menu(on) {
    MENU.open = !!on;
    if (on && REC && (REC.phase === 'rec' || REC.phase === 'arm')) stop('menu');
    return !!(REC && (REC.phase === 'ask' || REC.phase === 'saving'));
  }

  // ------------------------------------------------------------------------------------------ for tests
  function state() {
    const R = REC;
    return {
      rec: R ? { phase: R.phase, key: R.key, copy: R.copy, voice: !!R.mr, samples: Math.floor(R.flat.length / STRIDE), t0: R.t0, t1: R.t1, pairs: R.pairs.slice(), why: R.why, err: R.err, eye: R.eye || 0, narr: R.narr, micErr: R.micErr,
        frame: R.frame ? { o: R.frame.o, yaw: R.frame.yaw } : null } : null,
      list: { name: LIST.name, key: LIST.key, err: LIST.err, takes: LIST.takes.map(T => ({ n: T.n, on: isOn(T), t0: T.t0, t1: T.t1, voice: T.voice, narr: T.narr, eye: T.eye, from: T.from })) },
      act: ACT.map(T => T.n), show: SHOW, hear: HEAR, hush: HUSH, cards: CARDS,
      frame: FR.ok ? { o: FR.o.toArray().map(r3), yaw: r4(FR.yaw) } : null,
      figs: [...FIG.entries()].map(([n, F]) => ({ n, shown: F.shown, hidden: F.hidden, power: F.power, d: r3(F.d), head: F.head.toArray().map(r3) })),
      // (off: the take's clock now less the element's time now, read together; at and drift are the last tick's)
      vox: [...VOX.entries()].map(([n, V]) => { const T = ACT.find(x => x.n === n), P = T && poseOf(T), A = app(), at = P && A ? voiceAt(P, A.t) : -1;
        return { n, want: V.want, at: V.at, el: V.el ? r3(V.el.currentTime) : -1, off: V.el && at >= 0 ? r3(at - V.el.currentTime) : null, paused: V.el ? V.el.paused : true, drift: r3(V.drift), fixes: V.fixes, lag: r3(V.lag), err: V.err }; }),
      set: SET ? SET.stats() : null, setWhy: SETWHY, relay: Object.assign({}, RS), menu: MENU.open,
      mirror: { on: MR.on, shown: MR.shown, hidden: MR.hidden, d: r3(MR.d), head: MR.head.toArray().map(r3), at: MR.at.toArray().map(r3), c: MR.c.toArray().map(r3), n: MR.n.toArray().map(r4),
        turn: r3(MR.turn), clear: r3(MR.clear), scene: MR.scene ? MR.scene.map(o => o.map(r3)) : null, g: MR.I.g.map(a => (a ? a.slice(0, 3).map(r3) : null)) },
      inj: INJ ? { n: INJ.n, t0: INJ.t0, t1: INJ.t1, key: INJ.key } : null,
    };
  }

  return {
    link(o) { L = o || null; },
    frame, detach, tick, record, stop, keep, drop, del, menu, rows, sig, state, inject,
    hush: () => HUSH,
    // (tests and the bench: the list read again at once; a take's pose at a time, in its own frame)
    reload: () => { LIST.at = -1; LIST.readAt = -1e9; tick(); },
    poseAt: (n, t) => { const P = INJ && INJ.n === n ? INJ.P : POSE.get(n); return P && P.s ? JSON.parse(JSON.stringify(sampleAt(P.s, t, { h: [], l: [], r: [], lOK: false, rOK: false }))) : null; },
    // (tests: this frame's head and grips in the world, the draw set's add, the mirror's row and the signs)
    live: () => LIVE, figAdd, MIRROR_SLOT, signs: () => SIGNS.m,
  };
});
