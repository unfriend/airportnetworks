import { base, block, browser, errors, smokeStep, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
import { PARAM_EVENTS } from './07-studio-groups-faces-tint-colour.mjs';
// The room's live sound (v162, tools/output/SPEC.md "v162" 3b and 5), on a page of its own at the test scene, no relay: the
// shell's hearing side fed Opus frames this test encodes (WebCodecs' AudioEncoder, a 440 Hz tone) through
// HOST.collab.liveFx and liveIn, decoded and scheduled through the shell's context; then a studio sound item set to Live
// sound with the shell's node stubbed (a GainNode on HOST.audio.fx(), made here; liveClaim and liveRelease counted): the
// nearer of two live items claims, its panner where it is, a move hands over, the record through state() and layout.json
// with file '@live', no request for '@live', and the claim let go when the items go and on another story; (v299) the
// emitters' places and the listener written with the clock standing still keep one automation event a param at most
block('studio live', async () => {
  const lp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const reqs = [];
  lp.on('request', r => { if (/@live/.test(r.url())) reqs.push(r.url()); });
  lp.on('pageerror', e => errors.push('studio live: ' + (e.stack || e.message)));
  lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio live: ' + m.text()); });
  const ss = s => lp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => lp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) { console.log('  studio live:', list.join('\n    ')); errors.push(...list.map(b => 'studio live: ' + b)); } };
  let ok = false;
  await step('studio live: the shell decodes the stream (liveFx, liveIn) and plays it through its context, a gap counted, a stop dropping it', async () => {
    const out = [];
    await lp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=rig&edit');
    await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    ok = await until(`STUDIO.ready()`, 120000);
    if (!ok) { bad(['the rig scene did not load']); return; }
    await lp.evaluate(() => HOST.audio.mute(false));
    await lp.click('#explore .tabs button[data-tab="scene"]');   // (a tap: the context may run)
    if (!await lp.waitForFunction(() => !!HOST.audio.fx(), null, { timeout: 15000 }).then(() => true, () => false)) { bad(['no sound context after a tap']); ok = false; return; }
    const r = await lp.evaluate(async () => {
      const o = { mode: HOST.collab.liveMode(), api: ['liveSound', 'liveMode', 'setLiveMode', 'liveNode', 'liveClaim', 'liveRelease', 'liveIn', 'liveFx'].every(k => typeof HOST.collab[k] === 'function') };
      if (typeof AudioEncoder === 'undefined') return Object.assign(o, { skip: 'no AudioEncoder in this browser' });
      // (50 frames of 20 ms, a tone, encoded here: test code may make what the app may not)
      const chunks = [];
      const enc = new AudioEncoder({ output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push(b); }, error: e => { o.encErr = e.message; } });
      enc.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 64000 });
      for (let k = 0; k < 50; k++) {
        const f = new Float32Array(960);
        for (let i = 0; i < 960; i++) f[i] = 0.5 * Math.sin(2 * Math.PI * 440 * (k * 960 + i) / 48000);
        const d = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: 960, numberOfChannels: 1, timestamp: k * 20000, data: f });
        enc.encode(d); d.close();
      }
      await enc.flush(); enc.close();
      o.chunks = chunks.length;
      const frame = (seq, bytes, sid) => { const b = new ArrayBuffer(16 + bytes.length), v = new DataView(b); v.setUint8(0, 1); v.setUint8(1, 1); v.setUint16(2, sid); v.setUint32(4, seq); v.setFloat64(8, HOST.collab.now()); new Uint8Array(b, 16).set(bytes); return b; };
      HOST.collab.liveIn(frame(0, chunks[0], 7));   // (before any stream: ignored)
      o.before = HOST.collab.liveSound().frames;
      HOST.collab.liveFx({ on: true, sid: 7, cfg: { codec: 'opus', sampleRate: 48000, numberOfChannels: 1 }, kbps: 64, by: 'outpage' });
      const t0 = performance.now();
      while ((HOST.collab.liveSound().src !== 'cfg' || performance.now() - t0 < 300) && performance.now() - t0 < 5000) await new Promise(r => setTimeout(r, 50));
      // (every frame but the 10th, in time; one with another sid: ignored)
      for (let i = 0; i < chunks.length; i++) {
        if (i !== 10) HOST.collab.liveIn(frame(i, chunks[i], 7));
        if (i === 20) HOST.collab.liveIn(frame(21, chunks[i], 9));
        await new Promise(r => setTimeout(r, 20));
      }
      await new Promise(r => setTimeout(r, 150));
      o.s = HOST.collab.liveSound();
      const n = HOST.collab.liveNode();
      o.node = !!n && n.context === HOST.audio.fx();
      HOST.collab.liveFx({ on: false, sid: 7, why: 'stopped' });
      o.stopped = HOST.collab.liveSound();
      return o;
    });
    if (!r.api || r.mode !== 'auto') out.push('the API: ' + JSON.stringify(r));
    else if (r.skip) console.log('  studio live: ' + r.skip + ' (the decode not checked)');
    else {
      const s = r.s || {};
      if (r.encErr || r.chunks < 45 || r.before !== 0) out.push('the frames made here: ' + JSON.stringify({ encErr: r.encErr, chunks: r.chunks, before: r.before }));
      if (!s.on || s.src !== 'cfg' || s.by !== 'outpage' || s.frames !== r.chunks - 1 || s.lost !== 1 || !s.playing || !(s.level > 0.05) || !(s.lagMs > 100 && s.lagMs < 1500) || s.claimed || s.want || !r.node) out.push('heard: ' + JSON.stringify(s) + ' node ' + r.node);
      if (r.stopped.on || r.stopped.src || r.stopped.why) out.push('after on: false: ' + JSON.stringify(r.stopped));
      console.log('  studio live: heard ' + JSON.stringify({ frames: s.frames, lost: s.lost, late: s.late, level: s.level, lagMs: s.lagMs }));
    }
    bad(out);
  });
  // (v299, the fix round: the room's growing sound-zone cost; before the next step, which ends on another story) the
  // studio's emitters write their places and the listener (setPos, listen; each frame an emitter sounds) clearing each
  // param's events first: 600 of each with the context's clock standing still (its currentTime held, as on an unworn
  // headset; synchronous, so nothing else writes meanwhile), every param holds at most one event (PARAM_EVENTS); before
  // v299 each held 600, and each write walked them all
  if (ok) await step('studio live: the emitters\' places and the listener with the clock standing still (v299): no param keeps more than one automation event (setPos, listen)', async () => {
    const r = await ss(`(() => {
      const ctx = HOST.audio.fx();
      if (!ctx) return { why: 'no sound context' };
      const T0 = ctx.currentTime, pan = ctx.createPanner(), L = ctx.listener, sp = (${PARAM_EVENTS})(() => ctx.currentTime), Y = new THREE.Vector3(0, 1, 0);
      Object.defineProperty(ctx, 'currentTime', { get: () => T0, configurable: true });
      try {
        for (let i = 0; i < 600; i++) {
          setPos(pan, new THREE.Vector3(Math.sin(i / 7), 1.2, -2));
          listen(ctx, new THREE.Vector3(0.1 * Math.sin(i / 5), 1.6, 0), new THREE.Quaternion().setFromAxisAngle(Y, i / 50));
        }
      } finally { sp.done(); delete ctx.currentTime; }
      return { hi: sp.hi, pan: sp.n(pan.positionX), lis: L.positionX ? Math.min(sp.n(L.positionX), sp.n(L.forwardZ), sp.n(L.upX)) : -1, params: sp.params() };
    })()`);
    const out = [];
    if (r.why) out.push(r.why);
    else {
      console.log(`  studio live: ${r.params} params written 600 times each with the clock held, at most ${r.hi} events kept on one`);
      if (r.pan !== 600 || r.lis === 0 || (r.lis > 0 && r.lis < 600)) out.push('the test\'s own: the writes ' + JSON.stringify(r) + ' (want 600 on the panner and each listener param)');
      if (r.hi > 1) out.push(`a param kept ${r.hi} automation events over 600 writes with the clock standing still (want 1: setPos and listen clear each param first)`);
    }
    bad(out);
  });
  if (ok) await step('studio live: the nearer of two live items claims the shell\'s node, its panner where it is, a move hands over, released when they go', async () => {
    const out = await ss(`(async () => {
      const out = [], J = JSON.stringify, C = HOST.collab, keep = { node: C.liveNode, claim: C.liveClaim, release: C.liveRelease };
      const ctx = HOST.audio.fx(), g = ctx.createGain(), log = [];
      C.liveNode = () => g; C.liveClaim = o => (log.push('claim:' + o), true); C.liveRelease = o => (log.push('release:' + o), true);
      const wait = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < (ms || 15000)) await new Promise(r => setTimeout(r, 30)); return f(); };
      try {
        GL.camera.updateMatrixWorld(true);
        const cam = GL.camera.getWorldPosition(new THREE.Vector3()), at = (d) => [+(cam.x + d).toFixed(3), 1.2, +cam.z.toFixed(3)];
        // the record: file '@live', named Live sound, sync dropped; no file asked for
        const n = norm('s', { file: '@live', p: [0, 1, 0], sync: 'abcdef', skip: 2, len: 3 });
        if (!n || n.name !== 'Live sound' || n.file !== '@live' || 'sync' in n || 'skip' in n || 'len' in n || n.loop !== true) out.push('norm: ' + J(n));
        setEdit(true);
        const a = addLive();
        if (!a || STU.items.get(a).rec.file !== '@live' || STU.items.get(a).F !== null) out.push('Add: ' + J(a && STU.items.get(a).rec));
        setRec(a, { p: at(1) });
        if (!await wait(() => STUDIO.live().claimer === a)) out.push('one live item did not claim: ' + J([STUDIO.live(), log, STU.items.get(a).heard, STU.items.get(a).fa]));
        await wait(() => STUDIO.live().gain > 0.9);
        const L1 = STUDIO.live(), p1 = STU.items.get(a).holder.getWorldPosition(new THREE.Vector3());
        if (!L1.node || !L1.pos || Math.hypot(L1.pos[0] - p1.x, L1.pos[1] - p1.y, L1.pos[2] - p1.z) > 0.01 || log[0] !== 'claim:studio' || !(L1.gain > 0.5)) out.push('its panner: ' + J([L1, p1, log]));
        // the panner follows the item
        setRec(a, { p: at(2) });
        await wait(() => STUDIO.live().pos && Math.abs(STUDIO.live().pos[0] - at(2)[0]) < 0.01);
        if (Math.abs(STUDIO.live().pos[0] - at(2)[0]) > 0.01) out.push('the panner did not follow: ' + J(STUDIO.live()));
        // a second one 0.3 m nearer: no handover; 1.5 m nearer: it claims
        const b = addLive();
        setRec(b, { p: at(1.7) });
        await new Promise(r => setTimeout(r, 300));
        if (STUDIO.live().claimer !== a) out.push('handed over for 0.3 m: ' + J(STUDIO.live()));
        setRec(b, { p: at(0.5) });
        if (!await wait(() => STUDIO.live().claimer === b)) out.push('no handover to the nearer: ' + J(STUDIO.live()));
        if (J(STUDIO.live().items.sort()) !== J([a, b].sort())) out.push('items: ' + J(STUDIO.live()));
        if (!paneBlocks('item').some(x => x.p === 'Only the nearest live sound plays.')) out.push('the card does not say only the nearest plays');
        // through state() and layout.json
        const st = HOST.cur.collab.state(), sj = J(st);
        if (!sj.includes('"file":"@live"')) out.push('state() has no @live');
        const back = readLayout(JSON.parse(J(layoutOut())));
        if (back.bad || back.items.filter(x => x.kind === 's' && x.rec.file === '@live').length !== 2) out.push('layout.json: ' + J(back).slice(0, 300));
        HOST.cur.collab.apply(JSON.parse(sj));
        if (J(HOST.cur.collab.state()) !== sj) out.push('apply(state()) changed it');
        // Source off: a file again (none kept: a list of the scene's sounds), then on again
        select(b); itemAct('live', 'off', b);
        if (STU.livePick !== b) out.push('Source off did not ask for a file: ' + STU.livePick);
        const f = sceneLists().sounds[0];
        if (f) { itemAct('liveFile', f.path, b); if (STU.items.get(b).rec.file !== f.path) out.push('a file picked: ' + J(STU.items.get(b).rec)); itemAct('live', 'on', b); itemAct('live', 'off', b); if (STU.items.get(b).rec.file !== f.path) out.push('the last file not kept: ' + J(STU.items.get(b).rec)); itemAct('live', 'on', b); }
        // gone: the claim let go
        deleteItem(b); deleteItem(a);
        if (!await wait(() => !STUDIO.live().claimer && log[log.length - 1] === 'release:studio')) out.push('not released when they went: ' + J([STUDIO.live(), log]));
      } finally { Object.assign(C, { liveNode: keep.node, liveClaim: keep.claim, liveRelease: keep.release }); }
      // the real shell: claimed by a live item, released on dispose (another story)
      const c = addLive();
      if (!await wait(() => C.liveSound().claimed === 'studio')) out.push('the shell was not claimed: ' + J([C.liveSound(), STUDIO.live()]));
      window.__liveKept = c;
      return out;
    })()`);
    if (reqs.length) out.push('asked for @live: ' + reqs.join(' '));
    await lp.evaluate(() => HOST.start('flock'));
    await lp.waitForFunction(() => HOST.curKey === 'flock', null, { timeout: 30000 }).catch(() => {});
    const s = await lp.evaluate(() => HOST.collab.liveSound());
    if (s.claimed) out.push('still claimed after the studio went: ' + JSON.stringify(s));
    bad(out);
  });
  await lp.close();
});
// Talk (v178; docs/agents/shared-rooms.md "Talk"): voice between the people in a room on a relay who are elsewhere, the
// shell's alone. Each step a browser context of its own (one that turns Talk on turns it off again), its pages with the
// usual test settings, getUserMedia counted (and refused: no microphone in a test) and the AudioContexts made counted.
// Off by default with no microphone asked, the API, the line's words for every state; the Shared dialog's row in a room
// on this device (Talk on there, the Mic greyed); three talkers heard from Opus frames encoded in the test (a gap counted,
// the jitter target, the Sound button's fade, a talker gone, a stray frame, no context made); in a pretend headset the
// voices from the talkers' drawn heads (an HRTF panner, never further than 6 m), someone here not heard, flat again
// when the session ends, and with the context's clock standing still Talk's voice and listener, a spatial drone and the
// effects' listener keep one automation event a param at most; (v299) the sound zone with the shell's context suspended
// keeps one at most and costs no more after 6,000 calls. The relay's side is relay/test.mjs --talk, the microphone's end
// to end tools/collab.mjs --talk
block('talk', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const TALK_INIT = () => {
    try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('collabAskDefault', 'walk'); } catch (e) { /* storage blocked */ }
    const T = window.__tk = { gum: 0, ac: 0 };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { T.gum++; throw new DOMException('no microphone in a test', 'NotFoundError'); };
    const RealAC = window.AudioContext;
    if (RealAC) window.AudioContext = class extends RealAC { constructor(...a) { super(...a); T.ac++; } };
  };
  const contexts = [];
  const open = async (hash, fake) => {
    for (const c of contexts.splice(0)) await c.close();   // (the step before's: its drawing would slow this one's timing)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 } });
    contexts.push(ctx);
    await ctx.addInitScript(TALK_INIT);
    if (fake) await ctx.addInitScript(FPS_FAKE);
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('talk: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('talk: ' + m.text()); });
    await p.goto(base + 'index.html' + hash, { timeout: 90000 });
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene() && !!HOST.collab, null, { timeout: 60000 });
    return p;
  };
  // (Sound on and a tap, so the shell's context may run: the Shared button, its dialog closed again (in a room it opens by
  // itself on the page's load and covers the button); then a small page: a slow software drawing of the globe holds the
  // page's timers up, and the frames' timing with them)
  const tap = async p => {
    await p.evaluate(() => { HOST.audio.mute(false); HOST.collab.dialog(false); });
    await p.click('#btnShared');
    await p.evaluate(() => HOST.collab.dialog(false));
    await p.setViewportSize({ width: 480, height: 300 });
    return p.waitForFunction(() => !!HOST.audio.fx(), null, { timeout: 15000 }).then(() => true, () => false);
  };
  // (n frames of 20 ms of a tone for each frequency, amplitude 0.3, encoded in the page with AudioEncoder: Opus mono 48 kHz,
  // 24 kbit/s; test code may make what the app may not), kept there as window.__tkc[i][k]; '' or why not
  const encode = (p, freqs, n) => p.evaluate(async ([freqs, n]) => {
    if (typeof AudioEncoder === 'undefined') return 'no AudioEncoder in this browser';
    window.__tkc = [];
    for (const hz of freqs) {
      const chunks = [], errs = [];
      const enc = new AudioEncoder({ output: c => { const b = new Uint8Array(c.byteLength); c.copyTo(b); chunks.push(b); }, error: e => errs.push(e.message) });
      enc.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 24000, opus: { frameDuration: 20000 } });
      for (let k = 0; k < n; k++) {
        const f = new Float32Array(960);
        for (let i = 0; i < 960; i++) f[i] = 0.3 * Math.sin(2 * Math.PI * hz * (k * 960 + i) / 48000);
        const d = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: 960, numberOfChannels: 1, timestamp: k * 20000, data: f });
        enc.encode(d); d.close();
      }
      await enc.flush(); enc.close();
      if (errs.length || chunks.length < n) return 'the frames made here: ' + JSON.stringify({ errs, chunks: chunks.length });
      window.__tkc.push(chunks);
    }
    return '';
  }, [freqs, n]);
  // (in the page: a Talk frame as the relay sends it, tag 2, fl, sid, seq, at 20 ms ago on the relay's clock, the packet)
  const FRAME = `(sid, seq, fl, bytes) => { const b = new ArrayBuffer(16 + bytes.length), v = new DataView(b); v.setUint8(0, 2); v.setUint8(1, fl); v.setUint16(2, sid); v.setUint32(4, seq); v.setFloat64(8, HOST.collab.now() - 20); new Uint8Array(b, 16).set(bytes); return b; }`;
  const CFG = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1 };

  await step('talk: off by default, no microphone asked, the API, the words for every state', async () => {
    const bad = [], p = await open('#airports');
    const NAMES = ['talkMic', 'setTalk', 'setTalkMic', 'talkLacks', 'talkSend', 'talkGate', 'talkState', 'talkLine', 'talkIn', 'talkFx', 'talkTest'];
    const r = await p.evaluate(names => {
      const C = HOST.collab, missing = names.filter(k => typeof C[k] !== 'function');
      return { missing, on: missing.length ? null : C.talkState().on, stored: localStorage.getItem('talkOn'), gum: window.__tk.gum, lacks: missing.length ? null : C.talkLacks() };
    }, NAMES);
    if (r.missing.length) bad.push('HOST.collab lacks ' + r.missing.join(', '));
    if (r.on !== false || r.stored !== null || r.gum !== 0) bad.push('not off by default, or the microphone asked: ' + JSON.stringify(r));
    if (!Array.isArray(r.lacks)) bad.push('talkLacks() is not an array: ' + JSON.stringify(r.lacks));
    console.log('      (this browser lacks for Talk: ' + (Array.isArray(r.lacks) && r.lacks.length ? r.lacks.join(', ') : 'nothing') + ')');
    // the line: a base state and each change, word for word
    const T2 = 'Talking: Anna, Ben';
    const CASES = [
      [{}, '2 people hear you. ' + T2],
      [{ subs: 1 }, '1 person hears you. ' + T2], [{ subs: 0 }, 'Nobody hears you yet. ' + T2],
      [{ avail: false, why: 'Not available: rooms on a relay only' }, 'Not available: rooms on a relay only'],
      [{ on: false }, '2 people are talking: turn Talk on to hear them'], [{ on: false, talkers: [{ name: 'Anna' }] }, '1 person is talking: turn Talk on to hear them'],
      [{ on: false, talkers: [] }, 'Off: no microphone, nothing heard'],
      [{ ask: true }, 'First answer the menu: are you in the same room as the others?'],
      [{ lacks: ['MediaStreamTrackProcessor', 'AudioDecoder'] }, 'This browser cannot use Talk (no MediaStreamTrackProcessor, no AudioDecoder)'],
      [{ lacks: ['AudioEncoder'] }, 'Listening only: this browser cannot talk (no AudioEncoder). ' + T2],
      [{ phase: 'asking', open: false }, 'Waiting for the microphone. ' + T2],
      [{ phase: 'asking', open: false, session: true, askMs: 9000 }, 'Allow the microphone for this site: the question may show outside VR. ' + T2],
      [{ phase: 'error', err: 'The microphone was not allowed: allow it for this site', mic: false }, 'The microphone was not allowed: allow it for this site. ' + T2],
      [{ full: true, mic: false, phase: 'off' }, 'The room is full for Talk (8 microphones): press Mic to try again. ' + T2],
      [{ mic: false, phase: 'off', held: '' }, 'Mic muted: you only listen. ' + T2],
      [{ mic: false, phase: 'off', held: 'reload' }, 'Mic muted after the reload: press Mic to talk. ' + T2],
      [{ mic: false, phase: 'off', held: 'room' }, 'Mic muted in this new room: press Mic to talk. ' + T2],
      [{ phase: 'off', open: false }, 'Opening the microphone. ' + T2],
      [{ talkers: [] }, '2 people hear you. Nobody else is talking'],
      [{ soundOff: true }, '2 people hear you. Sound is off: turn it on to hear Anna, Ben'],
      [{ talkers: ['A', 'B', 'C', 'D', 'E'].map(name => ({ name })) }, '2 people hear you. Talking: A, B, C and 2 more'],
    ];
    if (!r.missing.includes('talkLine')) {
      const got = await p.evaluate(cases => {
        const base = { on: true, mic: true, avail: true, why: '', lacks: [], phase: 'live', err: '', held: '', full: false, max: 8, askMs: 0, open: true, subs: 2, soundOff: false, session: false, talkers: [{ name: 'Anna' }, { name: 'Ben' }] };
        return cases.map(([c]) => HOST.collab.talkLine(Object.assign({}, base, c)));
      }, CASES);
      CASES.forEach(([c, want], i) => { if (got[i] !== want) bad.push('talkLine with ' + JSON.stringify(c) + ': "' + got[i] + '" (want "' + want + '")'); });
    }
    if (bad.length) errors.push(...bad.map(b => 'talk: ' + b));
  });

  await step('talk: the Shared dialog\'s row in a room on this device: greyed and why; Talk on there turns Sound on, never asks for the microphone; a click turns it off', async () => {
    const bad = [], p = await open('#airports&s=TLK&peer=off');
    await p.waitForFunction(() => HOST.collab.code === 'TLK' && HOST.collab.local && HOST.collab.status === 'open', null, { timeout: 30000 });
    await p.evaluate(() => HOST.collab.dialog(false));   // (open by itself on the load: opened again by the button)
    await p.click('#btnShared');
    const row = () => p.evaluate(() => {
      const r = document.querySelector('#shared .sh-talk');
      if (!r) return null;
      const b = k => { const x = r.querySelector(`[data-sh="${k}"]`); return x ? { text: x.textContent, disabled: x.disabled, pressed: x.getAttribute('aria-pressed') } : {}; };
      return { talk: b('talk'), mic: b('talkmic'), line: (r.querySelector('span') || {}).textContent || '' };
    });
    const until = (text, ms) => p.waitForFunction(t => { const b = document.querySelector('#shared .sh-talk [data-sh="talk"]'); return !!b && b.textContent === t; }, text, { timeout: ms || 5000 }).then(() => true, () => false);
    await until('Talk: off', 10000);
    const r0 = await row();
    if (!r0 || r0.talk.text !== 'Talk: off' || !r0.talk.disabled || r0.mic.text !== 'Mic: on' || !r0.mic.disabled || r0.line !== 'Not available: rooms on a relay only.') bad.push('the row before: ' + JSON.stringify(r0));
    const on = await p.evaluate(() => HOST.collab.setTalk(true));
    await until('Talk: on');
    const r1 = await row(), s1 = await p.evaluate(() => ({ stored: localStorage.getItem('talkOn'), muted: HOST.audio.muted, gum: window.__tk.gum, s: HOST.collab.talkState() }));
    if (on !== true || !r1 || r1.talk.text !== 'Talk: on' || r1.talk.disabled || r1.talk.pressed !== 'true' || !r1.mic.disabled) bad.push('Talk on: ' + JSON.stringify([on, r1]));
    if (s1.stored !== '1' || s1.muted !== false || s1.gum !== 0 || s1.s.phase !== 'off') bad.push('Talk on: ' + JSON.stringify({ stored: s1.stored, muted: s1.muted, getUserMedia: s1.gum, phase: s1.s.phase }) + ' (want stored, Sound on, no microphone asked)');
    await p.click('#shared [data-sh="talk"]');
    await until('Talk: off');
    const s2 = await p.evaluate(() => ({ on: HOST.collab.talkState().on, stored: localStorage.getItem('talkOn'), gum: window.__tk.gum }));
    if (s2.on !== false || s2.stored !== '0' || s2.gum !== 0) bad.push('a click on Talk: ' + JSON.stringify(s2) + ' (want off)');
    if (bad.length) errors.push(...bad.map(b => 'talk: ' + b));
  });

  await step('talk: three talkers heard (frames encoded here): decoded and played through the shell\'s context, a gap counted, the jitter target, the Sound button\'s fade, a talker gone, a stray frame', async () => {
    const bad = [], p = await open('#airports');
    if (!await tap(p)) { errors.push('talk: no sound context after a tap'); return; }
    const why = await encode(p, [440, 550, 660], 50);
    if (why) { console.log('      (' + why + ': the hearing not checked)'); if (!/^no AudioEncoder/.test(why)) errors.push('talk: ' + why); return; }
    const r = await p.evaluate(async ([FRAME, cfg]) => {
      const C = HOST.collab, frame = eval(FRAME), sleep = ms => new Promise(r => setTimeout(r, ms)), o = { ac0: window.__tk.ac }, sids = [11, 12, 13], ids = ['ta', 'tb', 'tc'];
      o.test = C.talkTest(true);
      C.talkFx({ list: sids.map((sid, i) => ({ sid, id: ids[i], cfg, here: false })) });
      await sleep(500);   // (each record's decoder, configured once its config was checked)
      for (let k = 0; k < 50; k++) {
        sids.forEach((sid, i) => { if (sid !== 11 || k !== 10) C.talkIn(frame(sid, k, k === 0 || k === 30 ? 1 : 0, window.__tkc[i][k])); });
        await sleep(20);
      }
      // (the last frames decoded: each talker playing, a frame scheduled in the last 0.5 s)
      const t0 = performance.now();
      do { await sleep(20); o.s = C.talkState(); } while (performance.now() - t0 < 1000 && !(o.s.talkers.length === 3 && o.s.talkers.every(t => t.playing && t.frames === (t.id === 'ta' ? 49 : 50))));
      HOST.audio.mute(true);
      await sleep(500);
      o.muted = C.talkState().talkers.map(t => t.gain);
      HOST.audio.mute(false);
      C.talkFx({ list: [11, 13].map(sid => ({ sid, id: ids[sids.indexOf(sid)], cfg, here: false })) });
      o.two = C.talkState().talkers.map(t => t.id + (t.rec ? '' : ' (no record)'));
      const s0 = C.talkState().stray;
      C.talkIn(frame(12, 50, 0, window.__tkc[1][0]));
      o.stray = C.talkState().stray - s0;
      o.ac = window.__tk.ac;
      o.off = C.talkTest(false);
      o.after = C.talkState().talkers.filter(t => t.rec).length;
      return o;
    }, [FRAME, CFG]);
    const s = r.s || {}, T = s.talkers || [], want = [[49, 1], [50, 0], [50, 0]];
    if (!r.test || s.test !== true || T.length !== 3) bad.push('three talkers: ' + JSON.stringify(s));
    else T.forEach((t, i) => {
      const [frames, lost] = want[i];
      if (!t.rec || t.frames !== frames || t.lost !== lost || !t.playing || !(t.level > 0.05) || !(t.target >= 60 && t.target <= 300) || t.gain !== 1 || !(t.lagMs >= 40 && t.lagMs <= 600) || t.panned || t.why)
        bad.push(`talker ${t.id}: ` + JSON.stringify(t) + ` (want a record, ${frames} frames, ${lost} lost, playing, level over 0.05, target 60 to 300 ms, gain 1, lag 40 to 600 ms, flat)`);
    });
    console.log('      (heard: ' + T.map(t => `${t.id} ${t.frames} frames, ${t.lost} lost, ${t.late} late, level ${t.level}, target ${t.target} ms, lag ${t.lagMs} ms`).join('; ') + ')');
    if (!r.muted || r.muted.length !== 3 || r.muted.some(g => g !== 0)) bad.push('Sound off: the gains ' + JSON.stringify(r.muted) + ' (want 0)');
    if (JSON.stringify(r.two) !== JSON.stringify(['ta', 'tc'])) bad.push('a list without tb: ' + JSON.stringify(r.two));
    if (r.stray !== 1) bad.push('a frame for tb after it went: stray up by ' + r.stray + ' (want 1)');
    if (r.ac !== r.ac0) bad.push(`AudioContexts made during the step: ${r.ac - r.ac0} (want none: the shell's context only)`);
    if (r.off !== false || r.after !== 0) bad.push('talkTest(false): ' + r.after + ' records left');
    if (bad.length) errors.push(...bad.map(b => 'talk: ' + b));
  });

  await step('talk: from their heads in a pretend headset: a talker elsewhere through an HRTF panner at their drawn head (no further than 6 m), one here not heard, one with no head flat; flat again when the session ends; (v299) with the clock standing still no param piles up automation events (Talk\'s voice and listener, a spatial drone, the effects\' listener)', async () => {
    const bad = [], p = await open('#airports&s=TLH&peer=off', true);
    await p.waitForFunction(() => HOST.collab.code === 'TLH' && HOST.collab.local && HOST.collab.status === 'open', null, { timeout: 30000 });
    const ctxOk = await tap(p);
    const why = await encode(p, [440, 550, 660], 30);
    if (why) { console.log('      (' + why + ': the voices not checked)'); if (!/^no AudioEncoder/.test(why)) errors.push('talk: ' + why); return; }
    await p.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
    await p.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await p.evaluate(() => window.__fp.runUntil(() => HOST.room.aligned, 5000));
    const r = await p.evaluate(async ([FRAME, cfg, SPY]) => {
      const C = HOST.collab, F = window.__fp, frame = eval(FRAME), sleep = ms => new Promise(r => setTimeout(r, ms)), o = { fx: !!HOST.audio.fx(), here: C.talkState().here };
      C.talkTest(true);
      C.talkFx({ list: [{ sid: 21, id: 'hx', cfg, here: false }, { sid: 22, id: 'hy', cfg, here: true }, { sid: 23, id: 'hz', cfg, here: false }] });
      F.step(2);
      // (hx's head z metres in front of this head, in the reference space: in the room's coordinates by the room's matrix)
      const inv = new THREE.Matrix4().copy(C.overlay().room.matrix).invert();
      const put = z => { const h = new THREE.Vector3(0, 0, z).applyMatrix4(inv); C.presIn('hx', { st: '', head: [h.x, h.y, h.z, 0, 0, 0, 1], hands: [], g: [null, null], ts: Math.round(C.now()) }); };
      const feed = async (z, ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { put(z); F.step(1); await sleep(4); } };
      const seen = () => { const s = C.talkState(), O = C.overlay(), P = O.people.get('hx');
        return { s, hx: s.talkers.find(t => t.id === 'hx'), head: P && P.e ? P.e.p.clone().applyMatrix4(O.room.matrix).toArray() : null }; };
      await feed(-2, 500);
      const s0 = C.talkState().stray;
      for (let k = 0; k < 30; k++) {
        [21, 22, 23].forEach((sid, i) => C.talkIn(frame(sid, k, k === 0 ? 1 : 0, window.__tkc[i][k])));
        put(-2); F.step(1);
        await sleep(20);
      }
      await feed(-2, 400);
      o.near = seen(); o.stray = o.near.s.stray - s0;
      await feed(-20, 800);
      o.far = seen();
      // (v299, the fix round) the context's clock standing still, as on an unworn headset ("running", its time not moving:
      // this page's currentTime held for 700 ms; the watchdog, which reopens such a context after 2 s, held off meanwhile):
      // hx moving within 6 m (Talk's voice, each 33 ms, and its listener, each frame), a spatial drone moving and changing
      // its level (sfx.js droneFollow) and the effects' listener (sfx.js listener(), the head given moved), the events each
      // param keeps counted as Chromium keeps them (PARAM_EVENTS)
      const ac = HOST.audio.ctx, AS = HOST.audio.state();
      if (o.fx && HOST.audio.fx() === ac && HOST.sfx) {
        const T0 = ac.currentTime, sp = eval(SPY)(() => ac.currentTime), L = ac.listener, q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
        let d = null, i = 0;
        Object.defineProperty(ac, 'currentTime', { get: () => T0, configurable: true });
        AS.checkAt = performance.now() + 1e9;
        try {
          const t0 = performance.now();
          while (performance.now() - t0 < 700) {
            i++;
            put(-2 - (i % 5) * 0.4);
            d = HOST.sfx.drone('tkz', 'vacuum', { at: [Math.sin(i / 3), 1.2, -2], gain: 0.5 + 0.3 * Math.sin(i / 2) }) || d;
            q.setFromAxisAngle(Y, Math.sin(i / 4) * 0.3);
            HOST.sfx.listen({ x: 0.2 * Math.sin(i / 2), y: 1.75, z: 0.1 }, q);
            F.step(1);
            await sleep(4);
          }
        } finally { sp.done(); delete ac.currentTime; AS.ct = null; AS.stalls = 0; AS.checkAt = performance.now(); }
        // (Talk's voice: the params glided each 33 ms that are not the drone's; the effects' listener: its height, 1.75 m, set)
        const dp = d && d.p && d.p.positionX ? [d.p.positionX, d.p.positionY, d.p.positionZ, d.lv.gain] : [];
        const talk = sp.all().filter(([P, x]) => !dp.includes(P) && x.tg >= 3).length;
        o.still = { frames: i, hi: sp.hi, params: sp.params(), drone: dp.length ? Math.min(...dp.map(P => sp.tg(P))) : -1, talk,
          listener: L.positionX ? Math.min(sp.n(L.positionX), sp.n(L.forwardZ), sp.n(L.upY)) : -1, fxListener: L.positionY ? sp.vals(L.positionY).includes(1.75) : null };
      }
      // (the 0.5 s from the page's second frame after the end: its first ones draw the whole page again, slowly here)
      const tEnd = performance.now();
      await F.session.end();
      for (let i = 0; i < 2; i++) await new Promise(r => requestAnimationFrame(r));
      const t0 = performance.now();
      while (performance.now() - t0 < 500 && (C.talkState().talkers.find(t => t.id === 'hx') || {}).panned) await sleep(20);
      o.ended = { ms: Math.round(performance.now() - t0), all: Math.round(performance.now() - tEnd), hx: C.talkState().talkers.find(t => t.id === 'hx'), session: !!HOST.session };
      C.talkTest(false);
      return o;
    }, [FRAME, CFG, PARAM_EVENTS]);
    const N = r.near, Fa = r.far, ids = N.s.talkers.map(t => t.id), hz = N.s.talkers.find(t => t.id === 'hz');
    if (!r.here) bad.push('this headset is not here in a room on this device');
    if (ids.includes('hy') || r.stray !== 30) bad.push(`hy (here, as this headset is): ${ids.includes('hy') ? 'among the talkers' : 'not among them'}, ${r.stray} frames counted stray (want not among them, 30)`);
    const d = (a, b) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : Infinity);
    if (!ctxOk || !r.fx) console.log('      (no sound context in the pretend session: only hy and the stray frames checked)');
    else {
      if (!N.hx || !N.hx.rec || !N.hx.panned || !(d(N.hx.pos, N.head) <= 0.05)) bad.push('hx 2 m in front: ' + JSON.stringify({ hx: N.hx, head: N.head, ear: N.s.ear }) + ' (want panned at its head, within 0.05 m)');
      if (!hz || !hz.rec || hz.panned) bad.push('hz (no head drawn): ' + JSON.stringify(hz) + ' (want a record, flat)');
      if (!Fa.hx || !Fa.hx.panned || Math.abs(d(Fa.hx.pos, Fa.s.ear) - 6) > 0.05) bad.push('hx 20 m away: ' + JSON.stringify({ pos: Fa.hx && Fa.hx.pos, ear: Fa.s.ear, head: Fa.head, d: d(Fa.hx && Fa.hx.pos, Fa.s.ear) }) + ' (want 6 m from the ear)');
      if (!r.ended.hx || r.ended.hx.panned || r.ended.session) bad.push('the session ended: ' + JSON.stringify(r.ended) + ' (want hx flat within 0.5 s)');
      console.log(`      (hx at ${d(N.hx && N.hx.pos, N.s.ear).toFixed(2)} m, then ${d(Fa.hx && Fa.hx.pos, Fa.s.ear).toFixed(2)} m from the ear; flat ${r.ended.ms} ms after its second frame, ${r.ended.all} ms after the session ended)`);
      const St = r.still;
      if (!St) bad.push('the clock standing still: not run (the shell\'s context not the effects\' one, or no HOST.sfx)');
      else {
        console.log(`      (the clock standing still: ${St.frames} frames, ${St.params} params written, at most ${St.hi} events kept on one; the drone's params glided ${St.drone} times or more, Talk's voice ${St.talk} params, the listener written ${St.listener} times or more, the effects' listener ${St.fxListener ? 'among them' : 'not'})`);
        if (St.drone < 3 || St.talk < 3 || (St.listener >= 0 && St.listener < 3) || St.fxListener === false) bad.push('the clock standing still, the test\'s own: too few writes ' + JSON.stringify(St) + ' (want the drone\'s 4 params and Talk\'s 3 glided 3 times or more, the listener written 3 times or more, the effects\' listener among them)');
        if (St.hi > 1) bad.push(`the clock standing still: a param kept ${St.hi} automation events (want 1: Talk's talkSet and talkTo, sfx.js's listener and droneFollow clear first)`);
      }
    }
    if (bad.length) errors.push(...bad.map(b => 'talk: ' + b));
  });

  // (v299, the room's growing sound-zone cost: v297's Quest in a room at a circle 1.3 to 1.7 ms a frame slower each minute,
  // 60 frames a second after 8) the sound zone (HOST.audio.zone, each headset frame at a circle: the narration's panner
  // and the listener, 12 params) with the shell's context suspended, as before a tap or on an unworn headset whose audio
  // clock stands still: no param keeps more than one automation event (PARAM_EVENTS: each write cleared first, from time
  // 0; Chromium's .value adds an event that only rendering removes, and each write walked them all; 600 before v299), and
  // a call costs no more after 6,000 of them than at first (3 times the first 500's mean and 20 us at most)
  await step('talk: the sound zone with the context suspended (v299): no automation events pile up, a call as cheap after 6,000 as at first', async () => {
    const bad = [], p = await open('#airports&s=TLZ&peer=off', false);
    await p.waitForFunction(() => !!HOST.audio.ctx && typeof HOST.audio.zone === 'function', null, { timeout: 30000 });
    const r = await p.evaluate(async SPY => {
      const c = HOST.audio.ctx, st0 = c.state;
      await c.suspend();
      const sp = eval(SPY)(() => c.currentTime);
      const z = { p: [0.3, 1.4, -1.2], head: [0, 1.6, 0], f: [0, 0, -1], u: [0, 1, 0] }, at = i => { z.head[0] = 0.01 * Math.sin(i / 10); z.f[0] = 0.02 * Math.sin(i / 13); };
      try { for (let i = 0; i < 600; i++) { at(i); HOST.audio.zone(z); } }
      finally { sp.done(); }
      const most = sp.hi, params = sp.params(), pan = !!HOST.audio.state().pan;
      const t = [];
      for (let i = 0; i < 6000; i++) { at(i); const a = performance.now(); HOST.audio.zone(z); t.push(performance.now() - a); }
      HOST.audio.zone(null);
      if (st0 === 'running') await c.resume();
      const mean = a => a.reduce((x, y) => x + y, 0) / a.length * 1000;
      return { state0: st0, most, params, pan, first: +mean(t.slice(0, 500)).toFixed(1), last: +mean(t.slice(-500)).toFixed(1) };
    }, PARAM_EVENTS);
    console.log(`      (the context ${r.state0} at first; ${r.params} params written in 600 calls, at most ${r.most} events kept on one; ${r.first} us a call over the first 500, ${r.last} over the last 500 of 6,000)`);
    if (!r.pan || r.params < 12) bad.push('the zone wrote no panner or fewer than 12 params: ' + JSON.stringify(r) + ' (the test\'s own fault, or no Web Audio here)');
    if (r.most > 1) bad.push(`a param kept ${r.most} automation events over 600 calls (want 1: each write cleared first, from time 0)`);
    if (!(r.last <= 3 * r.first + 20)) bad.push(`a call cost ${r.first} us at first, ${r.last} us after 6,000 (want 3 times and 20 us at most)`);
    if (bad.length) errors.push(...bad.map(b => 'talk: ' + b));
  });
  for (const c of contexts) await c.close();
});
// The studio's edit mode as fast as viewing (v136; the owner: "The edit mode still has worse framerates than not
// editing, why?"; tools/studio/SPEC.md, "Editing without the cost"), on a page of its own at the test scene: what edit mode
// no longer does every frame. The labels of what is pointed at and selected made once while their words stay (a hover and
// a selection held for 60 frames, drawn as a headset draws them: no new texture, no shader program linked, the sprites,
// their pictures and the page's HTML the same); a pick (rayPick) making no matrices of its own (a page's, pagePick, once;
// a headset's again only after the other hand moved something); the item pointed at in the scene no longer in the panel's
// signature; only the button pointed at changed: its old and new rectangles drawn again and sent (texSubImage2D, the card's
// texture version kept), the canvas exactly a full redraw's and the GPU texture (which the menu's Story tab draws) the
// same there, an Items card's whole background with its face; the tags and lines drawn together (a few draws); the page's
// panes not built while a headset presents
block('studio edit speed', async () => {
  const ep = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  ep.on('pageerror', e => errors.push('studio edit speed: ' + (e.stack || e.message)));
  ep.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio edit speed: ' + m.text()); });
  const ss = s => ep.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => ep.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio edit speed: ' + b)); };
  // (in the page: the WebGL calls counted while a function runs)
  const HELP = `window.__es = window.__es || {
    count: (f, keys) => { const gl = GL.renderer.getContext(), n = {}, keep = {};
      for (const k of keys) { n[k] = 0; n[k + 'Px'] = 0; keep[k] = gl[k]; gl[k] = function (...a) { n[k]++; const c = a.find(x => x && x.width && x.height); if (c) n[k + 'Px'] += c.width * c.height; return keep[k].apply(this, a); }; }
      try { f(); } finally { for (const k of keys) gl[k] = keep[k]; }
      return n; },
  }`;
  await step('studio edit speed: a hover and a selection held 60 frames make no label again (no texture, no program linked, the same sprites and HTML); new words draw it again in place (v254: the same sprite, one upload, no program), emptied and filled again too', async () => {
    await ep.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await ep.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model && !!STU.items.get('fig001').model`, 120000)) { errors.push('studio edit speed: the test scene did not load'); return; }
    const r = await ss(`(${HELP}, (() => {
      const out = [], [Lh, Ls] = LBL.extra;
      GL.renderer.setAnimationLoop(null);   // (the frames driven here, each as a headset's labels are drawn: on top, sprites)
      setEdit(true); select('box001'); STU.hover = 'fig001'; XR.on = true; XR.lm = 'face';
      orbit.cur = [30, 20, 6, 0, 0.6, -1.5]; orbit.to = null; applyCamera(orbit.cur); GL.camera.updateMatrixWorld();
      const step = () => { itemsStep(1 / 60, performance.now()); updateExtraLabels(); for (const L of LBL.extra) { if (L.txt) placeLabelXR(L, L.show, XS); else hideLabelXR(L); } GL.world.updateMatrixWorld(true); GL.renderer.render(GL.scene, GL.camera); };
      try {
        step(); step();
        const s0 = [Lh.sprite, Ls.sprite], m0 = s0.map(s => s && s.material.map), b0 = [Lh.el.firstChild, Ls.el.firstChild], p0 = GL.renderer.info.programs.map(p => p.id).join();
        if (!s0[0] || !s0[1] || !Lh.sprite.visible || !Ls.sprite.visible) out.push('the two labels are not drawn as sprites: ' + JSON.stringify([!!s0[0], !!s0[1], Lh.txt, Ls.txt]));
        const n = window.__es.count(() => { for (let i = 0; i < 60; i++) step(); }, ['texImage2D', 'linkProgram']);
        if (n.texImage2D || n.linkProgram) out.push('60 frames made textures or linked programs: ' + JSON.stringify(n));
        if (Lh.sprite !== s0[0] || Ls.sprite !== s0[1] || Lh.sprite.material.map !== m0[0] || Ls.sprite.material.map !== m0[1]) out.push('a label\\'s sprite or its picture was made again');
        if (Lh.el.firstChild !== b0[0] || Ls.el.firstChild !== b0[1]) out.push('a label\\'s HTML was written again');
        if (GL.renderer.info.programs.map(p => p.id).join() !== p0) out.push('the shader programs changed');
        if (!/^Figure$/.test(Lh.txt[0]) || !/^Box$/.test(Ls.txt[0]) || !/selected$/.test(Ls.txt[1])) out.push('the labels\\' words: ' + JSON.stringify([Lh.txt, Ls.txt]));
        // new words (the hover on another item): drawn again in place once (v254: its sprite, material and texture kept), then held
        // (v256) its canvas and texture kept at their size: only the columns its words use, now or before, sent (texSubImage2D),
        // never the texture made again (texImage2D) or the canvas resized; the words shown through the texture's repeat
        const sz = o => o.cv.width + 'x' + o.cv.height, wt = o => GL.renderer.properties.get(o.tex).__webglTexture, k0 = sz(Lh.ltex), w0 = wt(Lh.ltex), u0 = Lh.ltex.uw;
        STU.hover = 'snd001';
        const n2 = window.__es.count(() => { step(); }, ['texImage2D', 'texSubImage2D', 'linkProgram', 'deleteProgram']), s1 = Lh.sprite;
        const n3 = window.__es.count(() => { for (let i = 0; i < 10; i++) step(); }, ['texImage2D', 'texSubImage2D']);
        if (!/^Tone$/.test(Lh.txt[0]) || s1 !== s0[0] || s1.material.map !== m0[0] || n2.texImage2D || n2.texSubImage2D !== 1 || n2.texSubImage2DPx > Lh.ltex.cv.width * Lh.ltex.cv.height || n2.linkProgram || n2.deleteProgram || n3.texImage2D || n3.texSubImage2D || Lh.sprite !== s1 || Ls.sprite !== s0[1]) out.push('the hover on the sound: ' + JSON.stringify({ txt: Lh.txt, n2, n3, made: s1 !== s0[0], held: Lh.sprite === s1 }));
        if (sz(Lh.ltex) !== k0 || wt(Lh.ltex) !== w0) out.push('the hover label\\'s canvas or texture was made again: ' + JSON.stringify([k0, sz(Lh.ltex)]));
        if (Lh.ltex.uw === u0 || Math.abs(Lh.ltex.tex.repeat.x - (Lh.ltex.uw - 0.5) / Lh.ltex.cv.width) > 1e-9 || Math.abs(Lh.sprite.userData.aspect - Lh.ltex.uw / Lh.ltex.cv.height) > 1e-9) out.push('the hover label does not show the width its new words use: ' + JSON.stringify({ u0, uw: Lh.ltex.uw, repeat: Lh.ltex.tex.repeat.x, aspect: Lh.sprite.userData.aspect }));
        // pointing at nothing (hidden, kept), then at the figure again: no program let go or linked, the same sprite
        const n4 = window.__es.count(() => { STU.hover = ''; step(); step(); STU.hover = 'fig001'; step(); step(); }, ['texImage2D', 'texSubImage2D', 'linkProgram', 'deleteProgram']);
        if (Lh.sprite !== s0[0] || !Lh.sprite.visible || n4.linkProgram || n4.deleteProgram || n4.texImage2D || n4.texSubImage2D !== 1 || !/^Figure$/.test(Lh.txt[0]) || wt(Lh.ltex) !== w0) out.push('the hover emptied and filled again: ' + JSON.stringify({ n4, same: Lh.sprite === s0[0], txt: Lh.txt }));
      } finally { XR.on = false; STU.hover = ''; select(''); for (const L of LBL.extra) hideLabelXR(L); GL.renderer.setAnimationLoop(frame); }
      return out;
    })())`);
    bad(r);
  });
  await step('studio edit speed: a pick makes no matrices of its own (a page\'s pick once, a headset\'s again only after the other hand moved something), and still finds the box', async () => {
    const r = await ss(`(() => {
      const out = [], W = GL.world, keep = W.updateMatrixWorld;
      let n = 0;
      W.updateMatrixWorld = function (f) { n++; return keep.call(this, f); };
      try {
        setEdit(true); select('');
        GL.world.updateMatrixWorld(true);
        const at = GL.items.localToWorld(objBox(STU.items.get('box001')).getCenter(new THREE.Vector3())), from = at.clone().add(new THREE.Vector3(0, 0.2, 3)), rc = new THREE.Raycaster(from, at.clone().sub(from).normalize());
        n = 0; const h = rayPick(rc);
        if (n || !h || h.id !== 'box001') out.push('rayPick: ' + JSON.stringify({ updates: n, id: h && h.id }));
        const cv = GL.canvas.getBoundingClientRect(), v = at.clone().project(GL.camera), px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight;
        n = 0; pagePick(pointerRay(px, py));
        if (n !== 1) out.push('a page\\'s pick (pagePick) made the matrices ' + n + ' times, not once');
        // a headset: the controller at the box (xrBegin made the matrices current: none); after the other hand's carry, once
        const c = XR.ctrls[0];
        XR.on = true; APP.mode = 'explore'; XR.stories = false;
        c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null }; c.g.visible = true;
        c.g.matrix.compose(from, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), at.clone().sub(from).normalize()), new THREE.Vector3(1, 1, 1)); c.g.matrixWorldNeedsUpdate = true;
        GL.rig.updateMatrixWorld(true);
        XR.pickStale = false; n = 0; xrPoint(c, 0.016);
        const a0 = [n, c.hover && c.hover.id];
        XR.pickStale = true; n = 0; xrPoint(c, 0.016);
        const a1 = [n, c.hover && c.hover.id, XR.pickStale];
        if (a0[0] || a0[1] !== 'box001' || a1[0] !== 1 || a1[1] !== 'box001' || a1[2]) out.push('a headset\\'s pick: ' + JSON.stringify({ current: a0, stale: a1 }));
        c.src = null; c.g.visible = false; c.hover = null;
      } finally { W.updateMatrixWorld = keep; XR.on = false; }
      return out;
    })()`);
    bad(r);
  });
  await step('studio edit speed: the item pointed at is not in the panel\'s signature; only the button pointed at changed: its rectangles drawn again and sent, exactly a full redraw\'s, on the GPU as on the canvas', async () => {
    const r = await ss(`(${HELP}, (() => {
      const out = [], P = XR.main, gl = GL.renderer.getContext();
      GL.renderer.setAnimationLoop(null);
      const full = () => { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); };
      const tick = () => { P.t = -1e9; panelTick(P, performance.now() + 1e6); };
      const px = () => P.ctx.getImageData(0, 0, P.w, P.h).data;
      const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
      // the texture's pixels at a canvas point (flipped: the canvas's top row is the texture's last)
      const gpu = (x, y) => { const T = P.tex, wt = GL.renderer.properties.get(T).__webglTexture, fb = gl.createFramebuffer(), b = new Uint8Array(4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wt, 0);
        gl.readPixels(x, T.flipY ? P.h - 1 - y : y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); GL.renderer.state.reset(); return [...b]; };
      try {
        XR.on = true; setEdit(true); select(''); X.tab = 'scene'; X.scroll = {}; P.hover = null;
        // the item pointed at in the scene changes nothing the panel shows
        STU.hover = ''; const g0 = sigMain(); STU.hover = 'fig001'; const g1 = sigMain(); STU.hover = '';
        if (g0 !== g1) out.push('the panel\\'s signature follows the item pointed at in the scene');
        full(); GL.renderer.initTexture(P.tex);
        const tabs = P.regions.filter(r => /^tab:/.test(r.id) && r.fn);
        if (tabs.length < 3) { out.push('no tabs to point at: ' + P.regions.map(r => r.id).join()); return out; }
        const go = (id, what, most) => {
          const v0 = P.tex.version, f0 = P.full, h0 = P.hovPatched || 0, was = px();
          P.hover = id;
          const n = window.__es.count(tick, ['texImage2D', 'texSubImage2D', 'generateMipmap']);
          const R = P.hovRects || [], area = R.reduce((a, r) => a + r[2] * r[3], 0), got = px();
          if (P.tex.version !== v0 || P.full !== f0 || (P.hovPatched || 0) !== h0 + 1 || n.texImage2D || n.texSubImage2D !== R.length || n.texSubImage2DPx !== area || n.generateMipmap !== 1 || area > most * P.w * P.h)
            out.push(what + ': not a patch of its rectangles: ' + JSON.stringify({ n, rects: R, version: P.tex.version - v0, full: P.full - f0, area }));
          // nothing else on the canvas changed; within the rectangles it is as a full redraw with that hover makes it (to
          // a little: the patch is drawn on a canvas of its own, which may smooth edges a hair otherwise)
          const want = (full(), px()), inR = i => { const p = i >> 2, x = p % P.w, y = (p - x) / P.w; return R.some(r => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]); };
          let out1 = 0, sum = 0, worst = 0, n1 = 0;
          for (let i = 0; i < got.length; i++) { if (inR(i)) { const d = Math.abs(got[i] - want[i]); sum += d; n1++; worst = Math.max(worst, d); } else if (got[i] !== was[i]) out1++; }
          if (out1) out.push(what + ': the patch changed ' + out1 + ' bytes outside its rectangles');
          if (!n1 || sum / n1 > 1 || worst > 96) out.push(what + ': within its rectangles it is not as a full redraw makes it: ' + JSON.stringify({ mean: n1 && +(sum / n1).toFixed(2), worst }));
          GL.renderer.initTexture(P.tex);
          return R;
        };
        const R1 = go(tabs[1].id, 'pointing at a tab', 0.04);   // (a tab and its neighbours' padding: a few % of the card)
        // its pixels on the GPU: patched (a full redraw put aside: the canvas drawn without the hover, then patched)
        P.hover = null; full(); GL.renderer.initTexture(P.tex);
        const t = tabs[2], cx = Math.round(t.x + t.w / 2), cy = Math.round(t.y + 6);
        const before = gpu(cx, cy); P.hover = t.id; tick();
        const c = [...P.ctx.getImageData(cx, cy, 1, 1).data], after = gpu(cx, cy);
        if (c.some((v, i) => Math.abs(v - after[i]) > 3) || before.every((v, i) => Math.abs(v - after[i]) <= 3)) out.push('the texture where the button was sent: ' + JSON.stringify({ before, after, canvas: c }));
        if (!HOST.cur.panels || HOST.cur.panels().main.tex !== P.tex) out.push('the menu\\'s Story tab does not draw the panel\\'s own texture');
        // off the button: its rectangle again; another signature: the whole card
        P.hover = null; const v1 = P.tex.version, h1 = P.hovPatched; tick();
        if (P.hovPatched !== h1 + 1 || P.tex.version !== v1) out.push('pointing off the button was not a patch');
        // (v254) another pane: the header as it was, so only the pane under it painted and sent (a frame later), never the whole
        // card, and the canvas as a full redraw makes it
        X.tab = 'add'; const pd = P.paned || 0, f1 = P.full;
        const n5 = window.__es.count(() => { tick(); tick(); }, ['texImage2D', 'texSubImage2D']);
        if (P.tex.version !== v1 || P.full !== f1 || (P.paned || 0) !== pd + 1 || n5.texImage2D || n5.texSubImage2D !== 1 || n5.texSubImage2DPx > P.w * (P.h - P.paneY)) out.push('another pane was not sent alone: ' + JSON.stringify({ n5, version: P.tex.version - v1, full: P.full - f1, paned: (P.paned || 0) - pd }));
        const got5 = px(), want5 = (full(), px());
        if (diff(got5, want5)) out.push('another pane, sent alone: ' + diff(got5, want5) + ' bytes differ from a full redraw');
        GL.renderer.initTexture(P.tex);
        // (v258) an object's Item pane: painted and sent in ONE part a frame after the press (v256's two parts taken out: the
        // headset missed more frames with them), nothing sent the press's own frame or after; the regions and the canvas
        // exactly what one whole paint makes
        X.tab = 'item'; select('box001'); full(); GL.renderer.initTexture(P.tex); select('fig001');
        const pd6 = P.paned || 0, n6 = [];
        for (let i = 0; i < 3; i++) n6.push(window.__es.count(tick, ['texImage2D', 'texSubImage2D']));
        if ((P.paned || 0) !== pd6 + 1 || n6[0].texSubImage2D || n6[1].texSubImage2D !== 1 || n6[2].texSubImage2D || n6.some(n => n.texImage2D)) out.push('an object\\'s Item pane was not one pane patch a frame after the press: ' + JSON.stringify({ n6, paned: (P.paned || 0) - pd6 }));
        const rk = () => P.regions.map(r => [r.id, r.x, r.y, r.w, r.h].join('|')).sort().join(), got6 = px(), reg6 = rk(), want6 = (full(), px());
        if (diff(got6, want6)) out.push('the Item pane, sent alone: ' + diff(got6, want6) + ' bytes differ from a full redraw');
        if (reg6 !== rk()) out.push('the Item pane, sent alone: its pressable regions are not a whole paint\\'s');
        GL.renderer.initTexture(P.tex);
        // an Items card: its face pointed at lights its whole background (taller than its face): all of it drawn again
        select('cube01'); X.tab = 'items'; X.scroll = {}; P.hover = null; full(); GL.renderer.initTexture(P.tex);
        const face = P.regions.find(r => r.id === 'sel:box001');
        if (!face) out.push('no Items card for the box: ' + P.regions.map(r => r.id).slice(0, 30).join());
        else {
          const R = go(face.id, 'an Items card', 0.2);   // (a card, three a row: about an eighth of the panel)
          const bg = []; for (let k = 0; k < P.drawn.length; k += 5) if (P.drawn[k] === face.id) bg.push(P.drawn.slice(k + 1, k + 5));
          if (!bg.some(b => R.some(r => r[0] <= b[0] && r[1] <= b[1] && r[0] + r[2] >= b[0] + b[2] && r[1] + r[3] >= b[1] + b[3]) && b[3] > face.h)) out.push('the card\\'s background was not drawn again with its face: ' + JSON.stringify({ face: [face.x, face.y, face.w, face.h], bg, R }));
        }
      } finally { XR.on = false; P.hover = null; select(''); X.tab = 'scene'; GL.renderer.setAnimationLoop(frame); }
      return out;
    })())`);
    bad(r);
  });
  await step('studio edit speed: the tags and lines drawn together: each its own object as before but on a layer no camera sees, the tags in one draw from one canvas (each where its sprite is), the lines in their colours; ten more empties add a draw each (their dots), not three', async () => {
    const r = await ss(`(() => {
      const out = [], R = GL.renderer, B = LOOKS.BT, info = R.info, V = THREE.Vector3;
      GL.renderer.setAnimationLoop(null);
      const draws = ed => { setEdit(ed); itemsStep(1 / 60, performance.now()); updateExtraLabels(); GL.world.updateMatrixWorld(true); info.autoReset = true; R.render(GL.scene, GL.camera); return info.render.calls; };
      const ids = [];
      try {
        select('cube01'); STU.hover = '';
        orbit.cur = [30, 20, 6, 0, 0.6, -1.5]; orbit.to = null; applyCamera(orbit.cur); GL.camera.updateMatrixWorld();
        const off = draws(false), on = draws(true), st = Object.assign({}, B.stats);
        const shown = []; GL.scene.traverseVisible(o => { if (o.userData.bt) shown.push(o); });
        const tags = shown.filter(o => o.userData.bt === 'tag'), lines = shown.filter(o => o.userData.bt === 'line');
        if (st.tags !== tags.length || st.lines !== lines.length || tags.length < 3 || lines.length < 2) out.push('gathered: ' + JSON.stringify({ st, tags: tags.length, lines: lines.length }));
        const r187 = !!(THREE.COMPAT && THREE.COMPAT.rev >= 150);
        if (shown.some(o => (r187 ? o.layers.mask | 0 : o.layers.mask) !== 1 << B.layer)) out.push('a tag or a line is drawn on its own');   // (r187 keeps layer 31's mask unsigned, r128 signed: | 0 there only)
        if (!B.tagMesh || !B.tagMesh.mesh.visible || B.tagMesh.mesh.geometry.instanceCount !== tags.length) out.push('the tags\\' draw: ' + JSON.stringify(B.tagMesh && [B.tagMesh.mesh.visible, B.tagMesh.mesh.geometry.instanceCount]));
        // the figure's tag: an instance where its sprite is, its size the sprite's, its picture its own on the canvas
        const ft = STU.items.get('fig001').tag, T = ft && ft.userData.bt$;
        if (!ft || !ft.visible || !T || !T.at) out.push('the figure\\'s tag: ' + JSON.stringify(ft && [ft.visible, !!T, T && T.at]));
        else {
          const g = B.tagMesh.mesh.geometry, P = g.attributes.iPos.array, S = g.attributes.iSize.array, w = new V().setFromMatrixPosition(ft.matrixWorld);
          let k = -1; for (let i = 0; i < g.instanceCount; i++) if (Math.abs(P[i * 3] - w.x) + Math.abs(P[i * 3 + 1] - w.y) + Math.abs(P[i * 3 + 2] - w.z) < 1e-5) k = i;
          const sx = new V().setFromMatrixColumn(ft.matrixWorld, 0).length(), sy = new V().setFromMatrixColumn(ft.matrixWorld, 1).length();
          if (k < 0 || Math.abs(S[k * 2] - sx) > 1e-6 || Math.abs(S[k * 2 + 1] - sy) > 1e-6) out.push('no instance where the figure\\'s tag is, its size: ' + JSON.stringify({ k, size: k >= 0 && [S[k * 2], S[k * 2 + 1]], want: [sx, sy] }));
          const a = B.atlas.ctx.getImageData(T.at.x, T.at.y, T.cv.width, 64).data, c = T.cv.getContext('2d').getImageData(0, 0, T.cv.width, 64).data;
          let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - c[i]));
          if (d > 2) out.push('the figure\\'s tag on the tags\\' canvas is not its picture: ' + d);
        }
        // the lines: the selected cube's edges in the scene's depth, in its colour
        const cl = STU.items.get('cube01').look.line, cb = B.lines.get('d' + cl.renderOrder), col = cl.material.color;
        let found = false;
        if (cb) { const C = cb.mesh.geometry.attributes.color.array, n = cb.mesh.geometry.drawRange.count; for (let i = 0; i < n; i++) if (Math.abs(C[i * 3] - col.r) + Math.abs(C[i * 3 + 1] - col.g) + Math.abs(C[i * 3 + 2] - col.b) < 1e-6) { found = true; break; } }
        if (!cb || !cb.mesh.visible || !found || cb.mesh.material.depthTest !== true) out.push('the cube\\'s edges: ' + JSON.stringify({ batch: !!cb, shown: cb && cb.mesh.visible, found }));
        // ten more empties (each a cross, a dot and a name): only their dots add a draw each
        for (let i = 0; i < 10; i++) { const id = 'esp00' + i; ids.push(id); putItem(id, 'e', norm('e', { name: 'Spot ' + i, p: [-1 + i * 0.3, 1.2, -1.5] })); }
        for (const id of ids) STU.items.get(id).a = 1;
        const on2 = draws(true), st2 = Object.assign({}, B.stats);
        if (on2 - on > 10 || st2.tags < st.tags + 10 || st2.lines < st.lines + 10) out.push('ten more empties: ' + JSON.stringify({ draws: [off, on, on2], st, st2 }));
      } finally { for (const id of ids) removeItem(id); select(''); GL.renderer.setAnimationLoop(frame); }
      return out;
    })()`);
    bad(r);
  });
  // (three.js stage 1, plan row TJ: r187 makes a texture's room on the card once, at its first size (texStorage2D), and a
  // larger picture sent into it later is refused (GL_INVALID_VALUE), the old one kept: on both Quest 3s every tag came out
  // garbled on r187 once editing came on with the room's tags already sent (v366's headset look). Headless the picture is
  // not looked at; the texture on the GPU is read back and held against its canvas, every opaque pixel, its size too)
  await step('studio edit speed: a picture whose canvas grew after it reached the GPU is there as its canvas, at its size, with no GL error: the tags\' canvas grown taller, the hover label made wider, a label of its own size drawn wider, a screen\'s bar of a wider screen', async () => {
    const r = await ss(`(() => {
      const out = [], R = GL.renderer, gl = R.getContext(), B = LOOKS.BT, [Lh] = LBL.extra, ids = [];
      // a texture's level 0 on the GPU against its canvas, one pixel past its width and height read too (readPixels leaves
      // what lies outside the texture untouched): opaque pixels that differ, and pixels past the canvas the texture holds
      const onGpu = (tex, cv) => {
        R.initTexture(tex);   // (its latest version sent, as a draw that shows it would)
        const wt = R.properties.get(tex).__webglTexture, W = cv.width, H = cv.height;
        if (!wt) return 'not on the GPU';
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wt, 0);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE, px = new Uint8Array((W + 1) * (H + 1) * 4).fill(7);
        if (ok) gl.readPixels(0, 0, W + 1, H + 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
        if (!ok) return 'not readable';
        const c = cv.getContext('2d').getImageData(0, 0, W, H).data, S = W + 1;
        let n = 0, bad = 0, past = 0;
        for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
          const j = (y * S + x) * 4;
          if (x === W || y === H) { if (px[j] !== 7 || px[j + 1] !== 7 || px[j + 2] !== 7 || px[j + 3] !== 7) past++; continue; }
          const i = ((tex.flipY ? H - 1 - y : y) * W + x) * 4;
          if (c[i + 3] < 128) continue;
          n++; if (Math.abs(c[i] - px[j]) + Math.abs(c[i + 1] - px[j + 1]) + Math.abs(c[i + 2] - px[j + 2]) + Math.abs(c[i + 3] - px[j + 3]) > 24) bad++;
        }
        return n && !bad && !past ? 0 : { size: W + 'x' + H, opaque: n, differ: bad, past };
      };
      const glErr = () => { const e = []; for (let k = gl.getError(); k && e.length < 8; k = gl.getError()) e.push(k); return e; };
      const draw = () => { itemsStep(1 / 60, performance.now()); updateExtraLabels(); for (const L of LBL.extra) { if (XR.on && L.txt) placeLabelXR(L, L.show, XS); else hideLabelXR(L); } GL.world.updateMatrixWorld(true); R.render(GL.scene, GL.camera); };
      const check = (what, tex, cv) => { const d = onGpu(tex, cv), e = glErr(); if (d !== 0 || e.length) out.push(what + ': ' + JSON.stringify({ gpu: d, glErrors: e })); };
      const Lo = { kind: 'own', el: labelEl('', ''), set: 'stage', at: () => [0, 1.2, -1.5], txt: null, o: -1, show: 1 };
      GL.renderer.setAnimationLoop(null);
      try {
        setEdit(true); select(''); STU.hover = '';
        orbit.cur = [30, 20, 6, 0, 0.6, -1.5]; orbit.to = null; applyCamera(orbit.cur); GL.camera.updateMatrixWorld();
        draw(); draw();
        // the tags' canvas, on the GPU at its size: empties with long names (a tag each, 1,000 px wide, two a row) until it grows
        const g0 = B.stats.grew, h0 = B.atlas && B.atlas.cv.height;
        if (!B.atlas || !R.properties.get(B.atlas.tex).__webglTexture) out.push('the tags\\' canvas is not on the GPU after a draw');
        glErr();
        for (let i = 0; i < 96 && B.stats.grew === g0; i++) {
          const id = 'egrow' + String(i).padStart(2, '0'); ids.push(id);
          putItem(id, 'e', norm('e', { name: 'An empty whose long name fills the tags\\' canvas, number ' + i, p: [-1.5 + (i % 8) * 0.4, 1 + Math.floor(i / 8) * 0.2, -1.5] }));
          STU.items.get(id).a = 1;
          if (i % 8 === 7) draw();
        }
        draw(); draw();
        if (B.stats.grew === g0) out.push('the tags\\' canvas did not grow: ' + JSON.stringify({ h0, h: B.atlas.cv.height, tags: B.stats.tags }));
        else check('the tags\\' canvas grown from ' + h0 + ' to ' + B.atlas.cv.height + ' px', B.atlas.tex, B.atlas.cv);
        // the hover label (a headset's, on top): sent at its canvas's width, then made wider by longer words
        XR.on = true; XR.lm = 'face';
        STU.hover = 'fig001'; draw(); draw();
        const w0 = Lh.ltex && Lh.ltex.cv.width;
        if (!Lh.ltex || !R.properties.get(Lh.ltex.tex).__webglTexture) out.push('the hover label is not on the GPU');
        glErr();
        STU.hover = ids[0]; draw(); draw();
        if (!Lh.ltex || !(Lh.ltex.cv.width > w0)) out.push('the hover label was not made wider: ' + JSON.stringify([w0, Lh.ltex && Lh.ltex.cv.width]));
        else check('the hover label made wider, ' + w0 + ' to ' + Lh.ltex.cv.width + ' px', Lh.ltex.tex, Lh.ltex.cv);
        // a label of its own size (a sprite sized to its words): drawn again wider
        labelSet(Lo, ['Short', 'words']); labelSprite(Lo);
        const v0 = Lo.ltex.cv.width;
        glErr();
        labelSet(Lo, ['A label of its own size', 'drawn again at a much wider size than before']);
        if (!(Lo.ltex.cv.width > v0)) out.push('the label of its own size was not drawn wider: ' + JSON.stringify([v0, Lo.ltex.cv.width]));
        else check('a label of its own size drawn wider, ' + v0 + ' to ' + Lo.ltex.cv.width + ' px', Lo.ltex.tex, Lo.ltex.cv);
        XR.on = false; STU.hover = '';
        // a screen's bar (shown while it is selected): sent, then the screen made wider (its bar's canvas wider and lower)
        putItem('sgrow01', 'v', norm('v', { name: 'Growing screen', p: [0, 1.4, -1.5], w: 1.2, list: ['tone.wav'] })); ids.push('sgrow01');
        const sc = STU.items.get('sgrow01'); sc.a = 1;
        select('sgrow01'); draw(); draw();
        const L = sc.look, b0 = L.barCv.width + 'x' + L.barCv.height;
        if (!L.bar.visible || onGpu(L.barTex, L.barCv) !== 0) out.push('the screen\\'s bar is not shown and on the GPU: ' + JSON.stringify([L.bar.visible, b0]));
        glErr();
        sc.rec.w = 2; draw(); draw();
        const b1 = L.barCv.width + 'x' + L.barCv.height;
        if (b1 === b0) out.push('the wider screen\\'s bar kept its size: ' + b0);
        else check('a screen\\'s bar, ' + b0 + ' to ' + b1, L.barTex, L.barCv);
      } finally {
        XR.on = false; STU.hover = ''; select(''); for (const L of LBL.extra) hideLabelXR(L);
        dropSprite(Lo); Lo.el.remove();
        for (const id of ids) removeItem(id);
        GL.renderer.setAnimationLoop(frame);
      }
      return out;
    })()`);
    bad(r);
  });
  await step('studio edit speed: the page\'s panes are not built while a headset presents, and are once it ends', async () => {
    const r = await ss(`(() => {
      const out = [], xr = GL.renderer.xr, pane = () => document.querySelector('#pane-scene').innerHTML;
      GL.renderer.setAnimationLoop(null);
      try {
        X.tab = 'scene'; STU.note = ''; renderPanes();
        const h0 = pane(), k0 = X.skipped || 0;
        xr.isPresenting = true;
        STU.note = 'Edit speed: a note'; dirty(true); paneStep(performance.now() + 1e6);
        const r1 = [pane() === h0, X.dirty, (X.skipped || 0) > k0];
        xr.isPresenting = false;
        paneStep(performance.now() + 2e6);
        const r2 = [/Edit speed: a note/.test(pane()), X.dirty];
        if (!r1[0] || !r1[1] || !r1[2] || !r2[0] || r2[1]) out.push(JSON.stringify({ presenting: r1, after: r2 }));
      } finally { xr.isPresenting = false; STU.note = ''; dirty(true); GL.renderer.setAnimationLoop(frame); }
      return out;
    })()`);
    bad(r);
    await ep.close();
  });
});
// The studio's viewer (v125; tools/studio/SPEC.md, "The viewer"), on a page of its own at the test scene: a model over the
// whole window from an Add card's Look, an Upload row's Preview (the test originals dropped, then a dense ball made in the
// page) and Fewer triangles' Look closer on a placed model. Pixels read from the canvas as the viewer draws it (in the same
// task, before the browser shows the frame): the model in the middle, two side by side; a drag turning the camera, the
// wheel zooming, a double click framing it again; the slider making the lighter one again (its count); Wireframe,
// Textures, As scanned; Close and Esc back as it was (the scene drawn again, nothing written, Undo unchanged), the share
// back on the row or the card
block('studio viewer', async () => {
  const vp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  vp.on('pageerror', e => errors.push('studio viewer: ' + (e.stack || e.message)));
  vp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio viewer: ' + m.text()); });
  const ss = s => vp.evaluate(s => HOST.cur.peek(s), s);
  const until = (src, ms) => vp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio viewer: ' + b)); };
  // (the viewer drawn now and read back at points given as shares of the window, and the mean of a patch round each; its
  // background is 10, 17, 29)
  const PX = `(pts => { vwDraw(0); const R = GL.renderer, gl = R.getContext(), s = R.getDrawingBufferSize(new THREE.Vector2()), n = 15, b = new Uint8Array(n * n * 4);
    return pts.map(([fx, fy]) => { gl.readPixels(Math.round(fx * s.x) - 7, Math.round((1 - fy) * s.y) - 7, n, n, gl.RGBA, gl.UNSIGNED_BYTE, b); let r = 0, g = 0, bl = 0; for (let i = 0; i < b.length; i += 4) { r += b[i]; g += b[i + 1]; bl += b[i + 2]; } const k = n * n; return [Math.round(r / k), Math.round(g / k), Math.round(bl / k)]; }); })`;
  const px = pts => ss(`${PX}(${JSON.stringify(pts)})`);
  // (how many pixels the wireframe changes: drawn without it and with it, the whole window read back; in all, its left half
  // and its right half)
  const WIRE = `(() => { const R = GL.renderer, gl = R.getContext(), s = R.getDrawingBufferSize(new THREE.Vector2()), n = s.x * s.y * 4, a = new Uint8Array(n), b = new Uint8Array(n), w = VW.wire;
    VW.wire = false; vwDraw(0); gl.readPixels(0, 0, s.x, s.y, gl.RGBA, gl.UNSIGNED_BYTE, a); VW.wire = true; vwDraw(0); gl.readPixels(0, 0, s.x, s.y, gl.RGBA, gl.UNSIGNED_BYTE, b); VW.wire = w;
    const d = [0, 0, 0]; for (let i = 0; i < n; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) { d[0]++; d[(i / 4) % s.x < s.x / 2 ? 1 : 2]++; } return d; })()`;
  const sum3 = p => p[0] + p[1] + p[2], BG = [10, 17, 29], off = p => Math.abs(p[0] - BG[0]) + Math.abs(p[1] - BG[1]) + Math.abs(p[2] - BG[2]), dpx = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const before = () => ss(`[UNDO.length, JSON.stringify(collabState()), unsaved(), STU.items.size]`);
  // the dense ball (24,320 triangles, a red and green checker), made in the page as the Fewer triangles step makes it
  const ballB64 = () => ss(`(async () => {
    await exporterLoad();
    const T = THREE, g = new T.SphereGeometry(0.5, 128, 96), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.04 * Math.sin(20 * x) * Math.sin(20 * y) * Math.sin(20 * z); p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals();
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e02020' : '#20c020'; x.fillRect(i * 8, j * 8, 8, 8); }
    const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshStandardMaterial({ name: 'skin', map: new T.CanvasTexture(cv), roughness: 1, metalness: 0 })));
    const ex = new T.GLTFExporter(), glb = await (ex.parseAsync ? ex.parseAsync(root, { binary: true }) : new Promise(res => ex.parse(root, res, { binary: true })));   // (r187's exporter: parse(input, onDone, onError, options))
    const u = new Uint8Array(glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s);
  })()`);

  await step('studio viewer: an Add card\'s Look: over the whole window (the canvas raised, the overlay over it), the model in the middle (pixels), a drag turning the camera, the wheel zooming, a right drag panning, a double click framing it again, Wireframe, Textures and As scanned; the studio\'s keys kept from the scene; Esc back as it was (the scene drawn again, nothing written, Undo unchanged); none in a headset', async () => {
    await vp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await vp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready()`, 120000)) { errors.push('studio viewer: the test scene did not load'); return; }
    const out = [];
    await ss(`(setEdit(true), select('box001'), X.tab = 'add', renderPanes(), 0)`);
    const b0 = await before(), looks = await vp.evaluate(() => [...document.querySelectorAll('#pane-add .stu-cw .stu-look')].map(b => b.dataset.v).join());
    if (looks !== 'box.glb,figure.fbx') out.push('a Look on each model card of the Add pane: ' + looks);
    // none in a headset (a page's only)
    if (await ss(`(XR.on = true, act('look', 'box.glb'), XR.on = false, VW.open)`)) out.push('the viewer opened in a headset');
    await vp.click('#pane-add .stu-look[data-v="box.glb"]');
    if (!await until(`VW.open && !VW.busy && !!VW.root`, 30000)) { out.push('the viewer did not open: ' + JSON.stringify(await ss('vwState()'))); bad(out); return; }
    const lay = await vp.evaluate(() => { const o = document.getElementById('stuViewer'), c = document.getElementById('gl'), r = o.getBoundingClientRect(); return [getComputedStyle(o).zIndex, c.style.zIndex, r.width, r.height, !!o.querySelector('[data-lite]').hidden, document.activeElement && document.activeElement.dataset.vw]; });
    if (JSON.stringify(lay) !== '["14","13",1280,800,true,"close"]') out.push('over the whole window (the overlay at 14, the canvas raised to 13, no lighter row for an Add card, Close focused): ' + JSON.stringify(lay));
    const st = await ss('vwState()');
    if (st.kind !== 'add' || st.title !== 'box.glb' || st.lite || st.cur !== 12 || JSON.stringify(st.size) !== '[0.5,0.5,0.5]' || !st.spin || st.grid !== 0.05) out.push('what it shows (the box, 12 triangles, 0.5 m, grid squares of 5 cm, turning by itself): ' + JSON.stringify(st));
    const p0 = await px([[0.5, 0.5], [0.04, 0.5], [0.96, 0.5]]);
    if (off(p0[0]) < 90 || off(p0[1]) > 12 || off(p0[2]) > 12) out.push('the model in the middle of the window, the background at its sides: ' + JSON.stringify(p0));
    // a click stops it turning; a drag turns the camera (0.4 degrees a pixel round, 0.3 up), the wheel zooms, a right
    // drag pans, a double click frames it again
    await vp.mouse.click(640, 400);
    const a0 = await ss('[VW.az, VW.el, VW.dist, VW.tgt.toArray(), VW.spin]');
    await vp.mouse.move(640, 400); await vp.mouse.down(); await vp.mouse.move(740, 420, { steps: 5 }); await vp.mouse.up();
    const a1 = await ss('[VW.az, VW.el]');
    const da = ((a1[0] - a0[0]) % 360 + 540) % 360 - 180;
    if (a0[4] || Math.abs(da + 40) > 0.5 || Math.abs(a1[1] - a0[1] - 6) > 0.5) out.push('a drag of 100 by 20 px turned the camera 40 degrees round and 6 up: ' + JSON.stringify({ a0, a1, da }));
    if (off((await px([[0.5, 0.5]]))[0]) < 90) out.push('the model left the middle when turned');
    await vp.mouse.wheel(0, 200);
    await until(`Math.abs(VW.dist / ${a0[2]} - Math.exp(0.24)) < 0.01`, 3000);
    const z = await ss('VW.dist');
    if (Math.abs(z / a0[2] - Math.exp(0.24)) > 0.01) out.push('the wheel did not zoom out by e^0.24: ' + JSON.stringify([a0[2], z]));
    await vp.mouse.move(640, 400); await vp.mouse.down({ button: 'right' }); await vp.mouse.move(600, 400, { steps: 4 }); await vp.mouse.up({ button: 'right' });
    const t1 = await ss('VW.tgt.toArray()');
    if (Math.hypot(t1[0] - a0[3][0], t1[1] - a0[3][1], t1[2] - a0[3][2]) < 0.01) out.push('a right drag did not pan: ' + JSON.stringify([a0[3], t1]));
    await vp.mouse.dblclick(640, 400);
    const f = await ss('[VW.dist, VW.tgt.toArray()]');
    if (Math.abs(f[0] - a0[2]) > 1e-6 || Math.hypot(f[1][0] - a0[3][0], f[1][1] - a0[3][1], f[1][2] - a0[3][2]) > 1e-6) out.push('a double click framed it again (its distance and target as at first): ' + JSON.stringify([a0, f]));
    // Wireframe: its triangles' edges over it (the middle changes); Textures off: no pictures on its materials; As scanned
    const w0 = await px([[0.5, 0.5]]);
    await vp.click('#stuViewer [data-vw="wire"]');
    const w1 = await ss(`[VW.wire, ${WIRE}]`), wl = await vp.evaluate(() => document.querySelector('#stuViewer [data-vw="wire"]').textContent);
    await vp.click('#stuViewer [data-vw="wire"]');
    await vp.click('#stuViewer [data-vw="tex"]');
    const tx = await ss(`(vwDraw(0), [VW.tex, VW.mats.every(x => Object.keys(x.maps).every(k => x.mat[k] === null)), VW.mats.some(x => Object.keys(x.maps).length)])`), t0 = await px([[0.5, 0.5]]);
    await vp.click('#stuViewer [data-vw="tex"]');
    const tb = await ss(`(vwDraw(0), VW.mats.every(x => Object.keys(x.maps).every(k => x.mat[k] === x.maps[k])))`);
    await vp.click('#stuViewer [data-vw="light"][data-v="scan"]');
    const sc = await ss(`(vwDraw(0), [VW.light, VW.meshes.every(e => [].concat(e.m.material).every(m => m.isMeshBasicMaterial))])`);
    await vp.click('#stuViewer [data-vw="light"][data-v="lit"]');
    if (!w1[0] || w1[1][0] < 1000 || wl !== 'Wireframe: on' || await ss('VW.wire')) out.push('Wireframe: its edges over it (pixels changed), and off again: ' + JSON.stringify({ w1, wl }));
    if (JSON.stringify(tx) !== '[false,true,true]' || !tb || dpx(t0[0], w0[0]) < 20) out.push('Textures off and on again: ' + JSON.stringify({ tx, tb, t0, w0 }));
    if (JSON.stringify(sc) !== '["scan",true]') out.push('As scanned: ' + JSON.stringify(sc));
    // the studio's keys never reach the scene behind it: Delete and Ctrl+Z with the box selected change nothing
    await vp.keyboard.press('Delete'); await vp.keyboard.press('Control+z'); await vp.keyboard.press('p');
    const k = await ss(`[STU.items.has('box001'), STU.sel, UNDO.length, MPAUSE.on]`);
    if (JSON.stringify(k) !== JSON.stringify([true, 'box001', b0[0], false])) out.push('a key pressed while it is open reached the scene: ' + JSON.stringify(k));
    // Esc: back as it was
    const f0 = await vp.evaluate(() => window.__frames);
    await vp.keyboard.press('Escape');
    const gone = await ss(`[VW.open, !!document.getElementById('stuViewer'), GL.canvas.style.zIndex, VW.root, VW.meshes.length]`), d0 = await ss('VW.drew');   // (counted once it is shut: frames drawn up to the key are the viewer's own)
    await vp.waitForFunction(f0 => window.__frames > f0 + 2, f0, { timeout: 20000 }).catch(() => {});
    const after = await before(), d1 = await ss('VW.drew');
    if (JSON.stringify(gone) !== '[false,false,"",null,0]' || JSON.stringify(after) !== JSON.stringify(b0) || d1 > d0 + 1) out.push('Esc: back as it was (the overlay gone, the canvas under the page again, nothing written, Undo unchanged, the studio drawing): ' + JSON.stringify({ gone, drew: [d0, d1], same: JSON.stringify(after) === JSON.stringify(b0), b0, after }));
    await ss(`(select(''), X.tab = 'scene', renderPanes(), 0)`);
    bad(out);
  });

  await step('studio viewer: an Upload row\'s Preview (the test originals dropped: the figure; then a dense ball): All triangles, Lighter and Side by side (two drawn), the slider making the lighter one again (its count), Close back to the pane with the share and what was seen on the row', async () => {
    const out = [];
    await ss(`(X.tab = 'upload', renderPanes(), 0)`);
    await ss(`(async () => {
      const get = async p => new File([await (await fetch('tools/studio/test/scenes/test/' + p)).arrayBuffer()], p.split('/').pop());
      upTake([{ path: 'drop/figure.fbx', file: await get('figure.fbx') }, { path: 'drop/tex/figure.png', file: await get('figure.png') }, { path: 'drop/crate/crate.obj', file: await get('originals/crate.obj') },
        { path: 'drop/crate/crate.mtl', file: await get('originals/crate.mtl') }, { path: 'drop/crate/crate.png', file: await get('originals/crate.png') }]);
      return 0; })()`);
    if (!await until(`!UP.planning && UP.rows.length === 2 && UP.rows.every(r => r.how !== 'measuring')`, 20000)) { out.push('the test originals made no plan: ' + JSON.stringify(await ss('STUDIO.state().upload')).slice(0, 300)); bad(out); return; }
    const b0 = await before();
    await ss('(renderPanes(), 0)');
    await vp.click('#pane-upload [data-act="up:pv"][data-v="0"]');
    if (!await until(`VW.open && !VW.busy && !!VW.root`, 30000)) { out.push('the figure\'s Preview did not open the viewer: ' + JSON.stringify(await ss('vwState()'))); bad(out); return; }
    const fs = await ss('vwState()'), fp = await px([[0.5, 0.5], [0.04, 0.5]]), fl = await vp.evaluate(() => !document.querySelector('#stuViewer [data-lite]').hidden);
    if (fs.kind !== 'up' || !fs.lite || fs.cur !== 12 || JSON.stringify(fs.size) !== '[0.4,1.7,0.3]' || !fl || off(fp[0]) < 40 || off(fp[1]) > 12) out.push('the figure from its row (stood up, 1.7 m, its 12 triangles, the lighter row shown; drawn in the middle): ' + JSON.stringify({ fs, fp, fl }));
    await vp.click('#stuViewer [data-vw="close"]');
    if (await ss('VW.open') || !await ss(`!!UP.rows[0].pv && /^Seen in the viewer: 12 triangles/.test(UP.rows[0].pv.words)`)) out.push('Close from the figure\'s row: ' + JSON.stringify(await ss('[VW.open, UP.rows[0].pv]')));
    await ss('upClear()');
    // the ball: 24,320 triangles, 20 % to start
    const b64 = await ballB64();
    await vp.evaluate(b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); HOST.cur.peek('upTake')([{ path: 'ball.glb', file: new File([u], 'ball.glb') }]); }, b64);
    if (!await until(`!UP.planning && UP.rows.length === 1`, 20000)) { out.push('the ball made no plan'); bad(out); return; }
    await ss('(renderPanes(), 0)');
    await vp.click('#pane-upload [data-act="up:pv"][data-v="0"]');
    if (!await until(`VW.open && !VW.busy && !!VW.root && VW.n1 < VW.cur`, 60000)) { out.push('the ball\'s Preview did not make it lighter: ' + JSON.stringify(await ss('vwState()'))); bad(out); return; }
    let s = await ss('vwState()');
    if (s.cur !== 24320 || s.keep !== 0.2 || s.mode !== 'all' || Math.abs(s.n1 / 24320 - 0.2) > 0.01) out.push('the ball at 20 % (all its triangles shown first): ' + JSON.stringify(s));
    const counts = await vp.evaluate(() => document.querySelector('#stuViewer .vw-counts').textContent);
    if (!/^All: 24,320 · Lighter: 4,8\d\d$/.test(counts)) out.push('the counts: ' + counts);
    // all its triangles, the lighter one and side by side: the wireframe's edges the more, the more triangles drawn
    const eAll = await ss(WIRE);
    await vp.click('#stuViewer [data-vw="mode"][data-v="lite"]');
    const eLite = await ss(WIRE), geo = await ss(`(vwDraw(0), VW.meshes.every(e => e.m.geometry === VW.geos.get(e.g0)))`);
    await vp.click('#stuViewer [data-vw="mode"][data-v="both"]');
    const pBoth = await px([[0.25, 0.5], [0.75, 0.5], [0.02, 0.5], [0.98, 0.5]]), eBoth = await ss(WIRE), sides = await vp.evaluate(() => [...document.querySelectorAll('#stuViewer .vw-side')].map(e => (e.hidden ? '' : e.textContent)));
    if (!geo || !(eAll[0] > eLite[0] * 1.2)) out.push('Lighter draws the lighter geometry (fewer edges under the wireframe than all its triangles): ' + JSON.stringify({ eAll, eLite, geo }));
    if (off(pBoth[0]) < 40 || off(pBoth[1]) < 40 || off(pBoth[2]) > 12 || off(pBoth[3]) > 12 || !(eBoth[1] > eBoth[2] * 1.2) || !/^All triangles: 24,320$/.test(sides[0]) || !/^Lighter, 20 %: 4,8\d\d$/.test(sides[1])) out.push('Side by side: two drawn, all on the left (more edges), the lighter on the right, each said: ' + JSON.stringify({ pBoth, eBoth, sides }));
    // the slider at 50 % (let go): the lighter one made again
    await vp.evaluate(() => { const r = document.querySelector('#stuViewer [data-vw-keep]'); r.value = 50; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    if (!await until(`!VW.busy && VW.keep === 0.5`, 60000)) out.push('the slider at 50 % made nothing');
    s = await ss('vwState()');
    if (Math.abs(s.n1 / 24320 - 0.5) > 0.02 || s.mode !== 'both') out.push('the lighter one at 50 %: ' + JSON.stringify(s));
    // Close: the share and what was seen back on the row; nothing written
    await vp.click('#stuViewer [data-vw="close"]');
    const row = await ss(`(renderPanes(), [VW.open, UP.rows[0].keep, UP.rows[0].pv && UP.rows[0].pv.words, document.querySelector('#stuRangeUp0').value, /Seen in the viewer: 24,320 triangles became 1[12],\\d\\d\\d\\./.test(document.querySelector('#pane-upload .stu-plan').textContent)])`);
    if (row[0] || row[1] !== 0.5 || !/^Seen in the viewer: 24,320 triangles became 1[12],\d\d\d\.$/.test(row[2]) || row[3] !== '50' || !row[4]) out.push('Close: the share and what was seen on the row: ' + JSON.stringify(row));
    const after = await before();
    if (JSON.stringify(after) !== JSON.stringify(b0)) out.push('the Preview wrote something: ' + JSON.stringify({ b0, after }));
    await ss(`(upClear(), X.tab = 'scene', renderPanes(), 0)`);
    bad(out);
  });

  await step('studio viewer: Fewer triangles\' Look closer on a placed model (the ball): the object\'s own tint, all its triangles and the share as on its card; the share chosen there back on the card as it closes (Esc)', async () => {
    const out = [];
    const ball = Buffer.from(await ballB64(), 'base64');
    await vp.route('**/scenes/test/ball.glb*', r => r.fulfill({ body: ball, contentType: 'model/gltf-binary' }));
    const u0 = await ss('UNDO.length');
    const id = await ss(`(setEdit(true), setFiles(STU.files.concat({ path: 'ball.glb', bytes: ${ball.length}, at: 5, kind: 'model' })), addModel('ball.glb'))`);
    if (!await until(`(() => { const a = STU.items.get('${id}'); return a && a.model && a.a > 0.99; })()`, 30000)) { out.push('the ball was not placed'); bad(out); return; }
    await ss(`(setRec('${id}', { tint: '#ff5a4b' }), select('${id}'), X.tab = 'item', renderPanes(), 0)`);
    await vp.click('#pane-item [data-act="ft:open"]');
    if (!await until(`!!FT.pv && !FT.busy`, 30000)) { out.push('Fewer triangles made no preview'); bad(out); return; }
    await ss('(renderPanes(), 0)');
    const b0 = await before();
    await vp.click('#pane-item [data-act="ft:look"]');
    if (!await until(`VW.open && !VW.busy && !!VW.root && VW.n1 < VW.cur`, 60000)) { out.push('Look closer did not open the viewer: ' + JSON.stringify(await ss('vwState()'))); bad(out); return; }
    const s = await ss('vwState()'), col = await ss(`VW.mats.filter(x => !x.mat.isMeshBasicMaterial).map(x => x.mat.color.toArray().map(v => +v.toFixed(3)).join()).join(';')`);
    if (s.kind !== 'ft' || s.cur !== 24320 || s.keep !== 0.2 || Math.abs(s.n1 / 24320 - 0.2) > 0.01 || col !== '1,0.353,0.294') out.push('Look closer: the ball as placed (its tint), its triangles and the card\'s share: ' + JSON.stringify({ s, col }));
    const p = await px([[0.5, 0.5]]);
    if (!(p[0][0] > p[0][1] + 30)) out.push('the ball drawn red (its tint) in the middle: ' + JSON.stringify(p));
    await vp.evaluate(() => { const r = document.querySelector('#stuViewer [data-vw-keep]'); r.value = 30; r.dispatchEvent(new Event('change', { bubbles: true })); });
    if (!await until(`!VW.busy && VW.keep === 0.3 && VW.mode === 'both'`, 60000)) out.push('the slider at 30 %: ' + JSON.stringify(await ss('vwState()')));
    await vp.keyboard.press('Escape');
    if (!await until(`!VW.open && FT.keep === 0.3 && !!FT.pv && FT.pv.keep === 0.3 && !FT.busy`, 60000)) out.push('Esc: the card\'s share at 30 % (its preview made again): ' + JSON.stringify(await ss('[VW.open, STUDIO.state().lite.ft]')));
    const after = await before();
    if (JSON.stringify(after) !== JSON.stringify(b0)) out.push('Look closer wrote something: ' + JSON.stringify({ b0, after }));
    await ss(`(ftClose(), select(''), X.tab = 'scene', renderPanes(), 0)`);
    while (await ss('UNDO.length') > u0) await ss('undo()');
    await ss(`(setFiles(STU.files.filter(f => f.path !== 'ball.glb')), 0)`);
    await vp.unroute('**/scenes/test/ball.glb*');
    bad(out);
    await vp.close();
  });
});
