  // (the modularity and code review, plan row MR, row 11, step 1) Talk and live sound are an inner closure: their names
  // are their own, and the code outside reaches only what the table gives, through the alias line after it (from that
  // line on each is a const; tools/shell/units.json, docs/agents/shared-rooms.md "The units of shared.js")
  const TALK = (() => {
    // ============================================== talk: shared ==
    // (v178; docs/agents/shared-rooms.md "Talk") Talk: voice between the people in a room on a relay who are not in the
    // same physical room. This device's own (localStorage talkOn, talkMic, talkRoom; never in state() or collab.state()),
    // off until turned on. Talk on: this device hears the others who talk, and its microphone is open unless muted (open
    // mic, with a voice gate). The two halves meet here: the settings, what this browser lacks, and the hooks that "talk:
    // sending" fills (TKH); "talk: hearing" and the rows read TK and call only what is here
    const TALK_RATES = [8000, 12000, 16000, 24000, 48000], TALK_HANG = 300;
    const TK = { on: false, mic: true, room: '', held: '', phase: 'off', err: '', full: false, max: 8, askAt: 0, started: false, st: null, loudAt: 0, level: 0, frames: 0, drops: 0 };
    const TKH = { open: null, step: null, halt: null, st: null };   // ("talk: sending": open(why), step(), halt(why), st(st))
    // (the room Talk was turned on for: '' none)
    HOST.settings.def({ key: 'talk', store: 'talkOn', def: false, kind: 'bool', on: '1', off: '0', get: () => TK.on, set: v => setTalk(!!v, 'settings') });
    HOST.settings.def({ key: 'talkMic', store: 'talkMic', def: true, kind: 'bool', on: '1', off: '0', get: () => TK.mic, set: v => { if (TK.on) setTalkMic(!!v, 'settings'); else { TK.mic = !!v; talkSave(); } } });
    HOST.settings.def({ key: 'talkRoom', store: 'talkRoom', def: '', kind: 'text', get: () => TK.room, set: v => { TK.room = typeof v === 'string' ? v : ''; talkSave(); } });
    TK.on = HOST.settings.load('talk'); TK.mic = HOST.settings.load('talkMic'); TK.room = HOST.settings.load('talkRoom');
    function talkSave() { HOST.settings.save('talk', TK.on); HOST.settings.save('talkMic', TK.mic); HOST.settings.save('talkRoom', TK.room); }
    // what this browser lacks for Talk, by name: the first three to talk, AudioDecoder to hear
    function talkLacks() {
      const out = [];
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) out.push('getUserMedia');
      if (typeof window.MediaStreamTrackProcessor !== 'function') out.push('MediaStreamTrackProcessor');
      if (typeof window.AudioEncoder !== 'function') out.push('AudioEncoder');
      if (typeof window.AudioDecoder !== 'function' || typeof window.EncodedAudioChunk !== 'function') out.push('AudioDecoder');
      return out;
    }
    // a room on a relay that knows Talk (never peer to peer, on this device, an old relay, the output page or a camera)
    const talkAvail = () => !!(C.code && C.via === 'relay' && C.talk && !OUT.on && !CAM.on);
    function talkWhy() {
      if (OUT.on) return 'Not on the output page';
      if (CAM.on) return 'Not in camera mode';
      if (!C.code) return 'Not in a room';
      if (C.via !== 'relay') return 'Not available: rooms on a relay only';
      if (C.talk) return '';
      return C.welcomed && C.status === 'open' ? 'This relay is too old for Talk' : 'Not connected to the room';
    }
    // Talk on or off (a press, or HOST.collab.setTalk): on turns this device's Sound on too (no talking without hearing)
    // and the microphone on (open mic); a browser that cannot hear refuses it
    function setTalk(on, why) {
      on = !!on;
      if (on === TK.on) return TK.on;
      if (on && talkLacks().includes('AudioDecoder')) return false;
      Object.assign(TK, { on, held: '', full: false, err: '' });
      if (on) { TK.mic = true; TK.room = C.code || TK.room; if (HOST.audio.muted && HOST.audio.mute) HOST.audio.mute(false); }
      talkSave();
      log('talk ' + (on ? 'on' : 'off'), { why: why || '' });
      if (on) { if (TKH.open) TKH.open('press'); } else if (TKH.halt) TKH.halt('off');
      changed();
      return TK.on;
    }
    // the microphone on or muted while Talk is on (muted: closed, nothing sent; the others are still heard)
    function setTalkMic(on, why) {
      on = !!on;
      if (!TK.on) return false;
      Object.assign(TK, { mic: on, held: '', full: false, err: '' });
      if (on) TK.room = C.code || TK.room;
      talkSave();
      log('talk mic ' + (on ? 'on' : 'muted'), { why: why || '' });
      if (on) { if (TKH.open) TKH.open('press'); } else if (TKH.halt) TKH.halt('muted');
      changed();
      return TK.mic;
    }
    // this device's side, for the rows and tests (talkState adds the others)
    function talkMic() {
      const st = TK.st && TK.st.on ? TK.st : null;
      return { on: TK.on, mic: TK.mic, avail: talkAvail(), why: talkWhy(), ask: askHere(), lacks: talkLacks(), phase: TK.phase, err: TK.err, held: TK.held, full: TK.full, max: TK.max,
        askMs: TK.phase === 'asking' ? Math.round(performance.now() - TK.askAt) : 0, open: TK.started, sid: st ? st.sid : 0, subs: st ? st.subs : 0,
        sending: TK.phase === 'live' && TK.started && performance.now() - TK.loudAt <= TALK_HANG, level: Math.round(TK.level * 1000) / 1000, sent: TK.frames, drops: TK.drops };
    }

    // ============================================== live sound: sending ==
    // (v162; tools/output/SPEC.md "v162") the output page's half: it captures and encodes (output.js), and hands each Opus
    // packet here as one binary frame on the room's own socket, 16 bytes of header (tag 1, ch, sid 0: the relay writes it,
    // seq, at on the relay's clock), then the packet. Relay rooms only. A frame the socket cannot take at once is dropped,
    // never queued: late audio is worth nothing. The stream's start is sent again on a new socket (a reconnect: the relay
    // stopped it when the old socket went)
    const SND = { cfg: null, kbps: 0, ws: null, rates: [8000, 12000, 16000, 24000, 48000] };
    const sndCan = () => !!(OUT.on && C.code && C.via === 'relay' && C.snd && C.ws && C.ws.readyState === 1);
    function sndWhy() {
      if (sndCan()) return '';
      if (!OUT.on) return 'Only the output page streams sound.';
      if (C.code && C.via !== 'relay') return 'Live sound needs a room on a relay: not peer to peer or on this device.';
      if (!C.code || !C.ws || C.ws.readyState !== 1 || !C.welcomed) return 'Not connected to the room.';
      return 'This relay is too old for live sound.';
    }
    const sndOkCfg = c => !!(c && c.codec === 'opus' && SND.rates.includes(c.sampleRate) && (c.numberOfChannels === 1 || c.numberOfChannels === 2) &&
      (c.description === undefined || (typeof c.description === 'string' && c.description.length <= 512 && /^[A-Za-z0-9+/]*={0,2}$/.test(c.description))));
    function sndStart(cfg, kbps) {
      if (!sndCan() || !sndOkCfg(cfg)) return false;
      const c = { codec: 'opus', sampleRate: cfg.sampleRate, numberOfChannels: cfg.numberOfChannels, ...(cfg.description !== undefined ? { description: cfg.description } : {}) };
      const k = Number.isFinite(+kbps) && +kbps >= 8 && +kbps <= 256 ? Math.round(+kbps) : undefined;
      if (!send({ t: 'snd-start', cfg: c, ...(k ? { kbps: k } : {}) })) return false;
      SND.cfg = c; SND.kbps = k || 0; SND.ws = C.ws;
      return true;
    }
    function sndStop() {
      SND.cfg = null; SND.ws = null;
      return sndCan() ? send({ t: 'snd-stop' }) : false;
    }
    function sndSend(seq, at, ch, bytes) {
      if (!sndCan() || !SND.cfg || C.ws.bufferedAmount > 65536) return false;
      if (SND.ws !== C.ws && !sndStart(SND.cfg, SND.kbps)) return false;   // (a new socket: the stream starts again there)
      const b = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : null;
      if (!b || !b.length || b.length > 4000) return false;
      const buf = new ArrayBuffer(16 + b.length), dv = new DataView(buf);
      dv.setUint8(0, 1); dv.setUint8(1, ch === 1 ? 1 : 2); dv.setUint16(2, 0); dv.setUint32(4, seq >>> 0); dv.setFloat64(8, +at || 0);
      new Uint8Array(buf, 16).set(b);
      try { C.ws.send(buf); return true; } catch (e) { return false; }
    }

    // ============================================== talk: sending ==
    // (v178; docs/agents/shared-rooms.md "Talk") this device's microphone for Talk: getUserMedia with a voice's settings
    // (echo cancellation, noise suppression, gain control), its AudioData read through MediaStreamTrackProcessor, encoded
    // by WebCodecs' AudioEncoder as Opus (mono, 20 ms, 24 kbit/s, voip), each packet one binary frame on the room's own
    // socket, 16 bytes of header (tag 2, fl, sid 0: the relay writes it, seq, at on the relay's clock), then the packet.
    // A voice gate: packets go only while the voice is loud (and TALK_HANG after), the TALK_PRE before it first; silence
    // sends nothing. No AudioContext here (sound is the shell's): the gate reads the AudioData itself. A frame the socket or
    // the encoder cannot take at once is dropped, never queued: late audio is worth nothing. The stream starts again on
    // each new socket (the relay stopped it when the old one went). Opened by a press (the user gesture); by itself only
    // in the room it was last opened in and only when the browser already allows the microphone
    const TALK_GATE = 0.01, TALK_PRE = 2, TALK_KBPS = 24, TALK_SEND_MAX = 8192, TALK_QUEUE = 10;
    const TKS = { gen: 0, stream: null, reader: null, enc: null, cfg: null, startWs: null, seq: 0, pre: [], spurt: true, gateMin: TALK_GATE, perm: '', permBusy: false };
    const talkCapOk = () => !talkLacks().some(x => x === 'getUserMedia' || x === 'MediaStreamTrackProcessor' || x === 'AudioEncoder');
    const talkCan = () => !!(talkAvail() && C.ws && C.ws.readyState === 1 && C.status === 'open');
    // the microphone asked for (a press, or by itself from talkMicStep): getUserMedia within the caller's turn, so a press
    // is the user gesture; gen tells a late answer that it is no longer wanted
    function talkMicOpen(why) {
      if (!(TK.on && TK.mic && talkAvail() && talkCapOk() && !askHere()) || TK.phase === 'asking' || TK.phase === 'live') return false;
      const gen = ++TKS.gen;
      Object.assign(TK, { phase: 'asking', err: '', askAt: performance.now() });
      log('talk: asking for the microphone', { why: why || '' });
      let p;
      try {
        p = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: 48000 } });
      } catch (e) { p = Promise.reject(e); }
      p.then(stream => talkGot(gen, stream), e => talkFail(gen, talkErr(e)));
      changed();
      return true;
    }
    function talkErr(e) {
      const n = e && e.name;
      return n === 'NotAllowedError' || n === 'SecurityError' ? 'The microphone was not allowed: allow it for this site'
        : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'This device has no microphone'
        : n === 'NotReadableError' || n === 'AbortError' ? 'The microphone is busy: another app may have it'
        : 'The microphone could not be opened (' + (n || 'error') + ')';
    }
    function talkGot(gen, stream) {
      if (gen !== TKS.gen || !(TK.on && TK.mic && talkAvail())) { for (const t of stream.getTracks()) try { t.stop(); } catch (e) { /* gone */ } return; }   // (stale)
      TKS.perm = 'granted';
      TKS.stream = stream;
      const track = stream.getAudioTracks()[0];
      if (!track) { talkFail(gen, 'The microphone gave no sound track'); return; }
      quiet(() => { track.onended = () => { if (gen === TKS.gen) talkFail(gen, 'The microphone went away'); }; });
      let reader;
      try { reader = TKS.reader = new window.MediaStreamTrackProcessor({ track }).readable.getReader(); } catch (e) { talkFail(gen, 'This browser cannot read the microphone'); return; }
      Object.assign(TK, { phase: 'live', started: false, st: null, loudAt: 0, level: 0, frames: 0, drops: 0 });
      Object.assign(TKS, { cfg: null, startWs: null, seq: 0, pre: [], spurt: true });
      log('talk: microphone open');
      talkPump(gen, reader);   // (not waited for: it runs until the microphone closes)
      changed();
    }
    // as output.js's sndPump: each piece of sound measured (the gate and the level), then encoded, gate open or not (Opus
    // keeps its state; silence costs CPU, not bandwidth), unless the encoder is behind
    async function talkPump(gen, reader) {
      let enc = null;
      try {
        for (;;) {
          const r = await reader.read();
          if (gen !== TKS.gen || r.done) { if (r.value) r.value.close(); break; }
          const data = r.value;
          let mono = null;
          try {
            const n = data.numberOfFrames, rate = data.sampleRate, f = new Float32Array(n);
            data.copyTo(f, { planeIndex: 0, format: 'f32-planar' });
            let sum = 0;
            for (let i = 0; i < n; i++) sum += f[i] * f[i];
            const rms = n ? Math.sqrt(sum / n) : 0;
            TK.level = rms > TK.level ? rms : TK.level * 0.9 + rms * 0.1;
            if (rms >= TKS.gateMin) TK.loudAt = performance.now();
            if (!enc) {
              if (!TALK_RATES.includes(rate)) { talkFail(gen, 'The microphone runs at ' + rate + ' Hz: Talk needs 48 kHz'); break; }
              const cfg = { codec: 'opus', sampleRate: rate, numberOfChannels: 1, bitrate: TALK_KBPS * 1000, opus: { frameDuration: 20000, application: 'voip' } };
              const can = c => window.AudioEncoder.isConfigSupported(c).then(x => !!(x && x.supported), () => false);
              let ok = await can(cfg);
              if (!ok && gen === TKS.gen) { cfg.opus = { frameDuration: 20000 }; ok = await can(cfg); }
              if (gen !== TKS.gen) break;
              if (!ok) { talkFail(gen, 'This browser cannot encode the microphone as Opus'); break; }
              enc = TKS.enc = new window.AudioEncoder({ output: (c, meta) => talkChunk(gen, c, meta), error: e => talkFail(gen, 'The encoder stopped (' + ((e && e.message) || e) + ')') });
              enc.configure(cfg);
            }
            if (enc.state !== 'configured') break;
            if (enc.encodeQueueSize > TALK_QUEUE) TK.drops++;   // (the encoder behind: this piece dropped, never queued)
            else if (data.numberOfChannels > 1) {   // (the first channel only: Talk is mono)
              mono = new window.AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 1, timestamp: data.timestamp, data: f });
              enc.encode(mono);
            } else enc.encode(data);
          } finally { data.close(); if (mono) mono.close(); }
        }
      } catch (e) { talkFail(gen, 'The microphone stopped (' + ((e && e.message) || e) + ')'); }
    }
    // one encoded packet: the stream started at the relay (the first packet's decoderConfig) before anything is sent; held
    // back while the gate is shut (the last TALK_PRE kept, sent first when it opens: the start of a word is not lost)
    function talkChunk(gen, chunk, meta) {
      if (gen !== TKS.gen) return;
      if (meta && meta.decoderConfig && !TKS.cfg) {   // (as output.js: the description, if any, as base64)
        const d = meta.decoderConfig;
        if (d.numberOfChannels !== 1 || !TALK_RATES.includes(d.sampleRate)) { talkFail(gen, 'This browser cannot encode the microphone as Opus'); return; }
        TKS.cfg = { codec: 'opus', sampleRate: d.sampleRate, numberOfChannels: 1 };
        if (d.description) {
          try {
            const b = new Uint8Array(ArrayBuffer.isView(d.description) ? d.description.buffer.slice(d.description.byteOffset, d.description.byteOffset + d.description.byteLength) : d.description);
            let s = '';
            for (const x of b) s += String.fromCharCode(x);
            const b64 = btoa(s);
            if (b64.length <= 512) TKS.cfg.description = b64;   // (the relay takes at most 512 characters)
          } catch (e) { /* none */ }
        }
      }
      if (!TKS.cfg) { TK.drops++; return; }
      if (!TK.started || TKS.startWs !== C.ws) talkStart();   // (the stream starts before anyone speaks, and again on each new socket)
      const b = new Uint8Array(chunk.byteLength); chunk.copyTo(b);
      const x = { b, at: now() - (chunk.duration || 20000) / 1000 };
      if (!TK.started || performance.now() - TK.loudAt > TALK_HANG) {   // the gate shut: kept as pre-roll (40 ms)
        TKS.pre.push(x); if (TKS.pre.length > TALK_PRE) TKS.pre.shift(); TKS.spurt = true; return;
      }
      const go = TKS.spurt ? TKS.pre.concat([x]) : [x];
      go.forEach((y, i) => { if (talkSend(TKS.seq++, y.at, TKS.spurt && i === 0 ? 1 : 0, y.b)) TK.frames++; else TK.drops++; });
      TKS.pre = []; TKS.spurt = false;
    }
    // the stream started on this socket (talk-start with the encoder's cfg); the relay answers with its status (TKH.st)
    function talkStart() {
      if (!talkCan() || !TKS.cfg) return false;
      if (!send({ t: 'talk-start', cfg: TKS.cfg })) return false;
      TK.started = true; TKS.startWs = C.ws; TKS.seq = 0; TKS.spurt = true; TK.st = null;
      log('talk: stream started', { rate: TKS.cfg.sampleRate });
      return true;
    }
    // one packet as one binary frame (1 to 1,000 bytes); dropped, never queued, while the socket is backed up
    function talkSend(seq, at, fl, bytes) {
      if (!talkCan() || !TK.started || TKS.startWs !== C.ws || C.ws.bufferedAmount > TALK_SEND_MAX) return false;
      const b = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : null;
      if (!b || !b.length || b.length > 1000) return false;
      const buf = new ArrayBuffer(16 + b.length), dv = new DataView(buf);
      dv.setUint8(0, 2); dv.setUint8(1, fl & 1); dv.setUint16(2, 0); dv.setUint32(4, seq >>> 0); dv.setFloat64(8, +at || 0);
      new Uint8Array(buf, 16).set(b);
      try { C.ws.send(buf); return true; } catch (e) { return false; }
    }
    // the microphone closed (Talk off, Mic muted, the room left or not available, full, an error): the reader cancelled, the
    // encoder closed, the tracks stopped, the relay told (on the socket the stream started on)
    function talkHalt(why) {
      const was = TK.phase === 'asking' || TK.phase === 'live';
      TKS.gen++;
      const r = TKS.reader, e = TKS.enc, st = TKS.stream;
      TKS.reader = TKS.enc = TKS.stream = null;
      if (r) try { r.cancel().catch(() => {}); } catch (x) { /* gone */ }
      if (e && e.state !== 'closed') try { e.close(); } catch (x) { /* gone */ }
      if (st) for (const t of st.getTracks()) try { t.stop(); } catch (x) { /* gone */ }
      if (TK.started && talkCan() && TKS.startWs === C.ws) send({ t: 'talk-stop' });
      Object.assign(TK, { phase: 'off', started: false, level: 0, loudAt: 0, st: null });
      TKS.cfg = TKS.startWs = null; TKS.pre = [];
      if (was) log('talk: microphone closed', { why: why || '' });
      changed();
    }
    // (TK.mic false is not saved: the row says Mic: muted, and one press tries again; no loop of prompts)
    function talkFail(gen, text) {
      if (gen !== TKS.gen) return;
      talkHalt('error');
      Object.assign(TK, { phase: 'error', err: text, mic: false });
      log('talk: failed', { err: text });
      changed();
    }
    // the relay's status for this talker ({ on, sid, subs, frames, bytes, dropped, bad, why, max }); full: the microphone
    // closed, Mic muted (not saved) until a press tries again
    function talkSt(st) {
      if (!st || typeof st !== 'object') return;
      const n = x => (Number.isFinite(+x) && +x >= 0 ? Math.round(+x) : 0);
      TK.st = { on: st.on === true, sid: n(st.sid), subs: n(st.subs), frames: n(st.frames), bytes: n(st.bytes), dropped: n(st.dropped), bad: n(st.bad),
        why: typeof st.why === 'string' ? st.why.slice(0, 16) : '', max: n(st.max) };
      if (TK.st.why === 'full') {
        TK.max = TK.st.max || 8;
        talkHalt('full');
        Object.assign(TK, { full: true, mic: false });
        log('talk: the room is full', { max: TK.max });
      }
      changed();
    }
    // (from "talk: hearing"'s talkStep, 5 times a second) the microphone closed when no longer wanted, and opened by itself
    // when wanted: only in the room it was last opened in, and only when the browser already allows it (no prompt by itself)
    function talkMicStep() {
      const want = TK.on && TK.mic && talkAvail() && talkCapOk() && !askHere();   // (a VR headset that has not said where it is waits)
      if (!want && (TK.phase === 'asking' || TK.phase === 'live')) talkHalt(!TK.on ? 'off' : !TK.mic ? 'muted' : 'away');
      if (TK.phase === 'live' && TK.started && TKS.startWs !== C.ws) TK.started = false;   // (a new socket: the next frame starts it there)
      if (!want || TK.phase !== 'off' || TKS.permBusy) return;
      // by itself (no press): only in the room it was last opened in, and only when the browser already allows the microphone
      if (TK.room !== C.code) { Object.assign(TK, { mic: false, held: 'room' }); changed(); return; }
      if (TKS.perm === 'granted') { talkMicOpen('auto'); return; }
      if (!(navigator.permissions && navigator.permissions.query)) { Object.assign(TK, { mic: false, held: 'reload' }); changed(); return; }
      TKS.permBusy = true;
      navigator.permissions.query({ name: 'microphone' }).then(p => p && p.state, () => '').then(s => {
        TKS.permBusy = false; TKS.perm = s || '';
        if (s === 'granted') talkMicOpen('auto'); else { Object.assign(TK, { mic: false, held: 'reload' }); changed(); }
      });
    }
    // (tests) the gate's threshold (0: always open), back to TALK_GATE with anything else
    function talkGate(x) {
      TKS.gateMin = Number.isFinite(+x) && +x >= 0 ? +x : TALK_GATE;
      return TKS.gateMin;
    }
    Object.assign(TKH, { open: why => talkMicOpen(why), step: () => talkMicStep(), halt: why => talkHalt(why), st: st => talkSt(st) });

    // ============================================== live sound: hearing ==
    // (v162, tools/output/SPEC.md "v162" 3b) The room's live sound: the output page streams one sound input of its computer
    // through the relay as Opus frames (binary, a 16-byte header: tag, ch, sid, seq, at). A device that wants it (liveWant:
    // never the output page, never while its Sound button is off; 'auto' when it is elsewhere, not in the room) subscribes
    // (snd-sub), decodes with WebCodecs' AudioDecoder and plays through the shell's one context (HOST.audio.fx(); never a
    // context of its own) with a 0.25 s jitter buffer into one GainNode, LV.out: to the destination at LIVE_LEVEL, or to a
    // studio item that claims it (liveClaim: heard from where it stands). This device's own setting ('liveSound' in
    // localStorage), never in state(); not a story's background: the owner asked for it, and it plays only while the output
    // page streams
    const LIVE_LEVEL = 0.8, LIVE_AHEAD = 0.25, LIVE_MIN = 0.03, LIVE_MAX = 0.6, LIVE_MODES = ['auto', 'on', 'off'];
    const LV = { mode: 'auto', sub: false, subWs: null, on: false, sid: 0, cfg: null, by: '', kbps: 0, dec: null, gen: 0, ctx: null, out: null, gt: -1, claim: '', claimKey: '', next: 0, anchor: null,
      seq: -1, ats: new Map(), frames: 0, lost: 0, late: 0, skipped: 0, level: 0, lagMs: 0, heardAt: 0, why: '', cant: '', sig: '', fails: [] };
    HOST.settings.def({ key: 'live', store: 'liveSound', def: 'auto', kind: 'pick', values: ['auto', 'on', 'off'], get: () => LV.mode, set: v => setLiveMode(v) });
    LV.mode = HOST.settings.load('live');
    const LIVE_CANT = 'This browser cannot play the room\'s live sound.';
    // (a room on a relay that knows live sound: never peer to peer, on this device or an old relay)
    const liveAvail = () => !!(C.code && C.via === 'relay' && C.snd);
    function liveWant() {
      if (OUT.on || !liveAvail() || LV.cant || LV.mode === 'off' || HOST.audio.muted) return false;
      return LV.mode === 'on' || !here();
    }
    // (from the pump, at most 5 times a second, in a room or not): subscribed or not, again on each new socket (a reconnect
    // starts unsubscribed), a claim of a story no longer on show let go, the fade while muted
    function liveStep() {
      const want = liveWant(), open = !!(C.ws && C.ws.readyState === 1 && C.status === 'open' && C.via === 'relay');
      if (LV.sub && LV.subWs !== C.ws) { LV.sub = false; LV.subWs = null; liveDrop('', false); }   // (another socket: the stream is announced again on it)
      if (want && open && !LV.sub) { if (send({ t: 'snd-sub', on: true })) { LV.sub = true; LV.subWs = C.ws; } }
      else if (!want && LV.sub) { if (open) send({ t: 'snd-sub', on: false }); LV.sub = false; LV.subWs = null; liveDrop('', true); }
      if (LV.claim && LV.claimKey !== (HOST.curKey || '')) liveRelease(LV.claim);
      liveGain();
      const s = liveSound(), sig = [s.want, s.on, s.playing, s.why, s.avail].join('|');
      if (sig !== LV.sig) { LV.sig = sig; if (C.code) changed(); }   // (the dialog's and the menu's line)
    }
    // the decoder and the schedule go (a stream stopped, another socket); nodes: LV.out and any claim too (unsubscribed, left)
    function liveDrop(why, nodes) {
      LV.gen++;
      if (LV.dec) { try { if (LV.dec.state !== 'closed') LV.dec.close(); } catch (e) { /* closed */ } }
      Object.assign(LV, { dec: null, on: false, sid: 0, cfg: null, by: '', kbps: 0, anchor: null, seq: -1, level: 0, lagMs: 0 });
      LV.ats.clear();
      if (typeof why === 'string') LV.why = ['', 'stopped', 'gone', 'taken'].includes(why) ? '' : why.slice(0, 120);
      if (nodes) {
        if (LV.out) try { LV.out.disconnect(); } catch (e) { /* gone */ }
        Object.assign(LV, { out: null, ctx: null, gt: -1, claim: '', claimKey: '' });
      }
    }
    function liveLeave() { LV.sub = false; LV.subWs = null; liveDrop('', true); LV.sig = ''; }
    // the relay's @snd for a member: a stream announced (its cfg) or stopped
    function liveFx(v) {
      if (!v || typeof v !== 'object') return;
      if (v.on === true) {
        const cfg = v.cfg, sid = v.sid;
        if (!Number.isInteger(sid) || sid < 1 || sid > 65535 || !cfg || typeof cfg !== 'object' || cfg.codec !== 'opus' || ![8000, 12000, 16000, 24000, 48000].includes(cfg.sampleRate) || ![1, 2].includes(cfg.numberOfChannels)) return;
        liveDrop('', false); LV.fails = []; LV.why = '';
        Object.assign(LV, { on: true, sid, by: typeof v.by === 'string' ? v.by.slice(0, 40) : '', kbps: Number.isFinite(v.kbps) ? Math.round(v.kbps) : 0 });
        const c = { codec: 'opus', sampleRate: cfg.sampleRate, numberOfChannels: cfg.numberOfChannels };
        if (typeof cfg.description === 'string' && cfg.description && cfg.description.length <= 512) {
          try { c.description = Uint8Array.from(atob(cfg.description), ch => ch.charCodeAt(0)); } catch (e) { return; }
        }
        LV.cfg = c;
        if (typeof AudioDecoder === 'undefined' || typeof EncodedAudioChunk === 'undefined') { LV.cant = LV.why = LIVE_CANT; log('live sound: no AudioDecoder'); return; }
        const gen = LV.gen;
        const go = () => {
          if (gen !== LV.gen) return;
          try {
            liveDecoder(c);
          } catch (e) { LV.cant = LV.why = LIVE_CANT; log('live sound: decoder refused', { e: e && e.message }); }
        };
        if (AudioDecoder.isConfigSupported) AudioDecoder.isConfigSupported(c).then(r => { if (gen !== LV.gen) return; if (r && r.supported) go(); else { LV.cant = LV.why = LIVE_CANT; log('live sound: cfg not supported'); } }, () => go());
        else go();
      } else if (v.on === false && v.sid === LV.sid) liveDrop(typeof v.why === 'string' ? v.why : '', false);
    }
    // the decoder for a stream's cfg; one that fails (a bad packet closes it) is made again from the same cfg, at most 3 times
    // in 10 s, then live sound says so until the stream starts again
    function liveDecoder(c) {
      const dec = new AudioDecoder({ output: d => liveOutData(d, dec), error: e => {
        log('live sound: decoder failed', { e: e && e.message });
        if (LV.dec !== dec) return;
        LV.dec = null; LV.anchor = null;
        const t = performance.now();
        LV.fails = LV.fails.filter(x => t - x < 10000); LV.fails.push(t);
        if (LV.fails.length > 3 || !LV.on || LV.cfg !== c) { if (LV.on) LV.why = 'The room\'s live sound could not be decoded here.'; return; }
        try { liveDecoder(c); } catch (err) { LV.why = 'The room\'s live sound could not be decoded here.'; }
      } });
      dec.configure(c);
      LV.dec = dec;
    }
    // a binary frame from the relay: checked, gaps counted (the decoder simply goes on), decoded
    function liveIn(buf) {
      if (buf && ArrayBuffer.isView(buf)) buf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      if (!(buf instanceof ArrayBuffer) || buf.byteLength < 17 || buf.byteLength > 4016) return;
      const dv = new DataView(buf);
      if (dv.getUint8(0) !== 1 || !LV.on || dv.getUint16(2) !== LV.sid) return;
      const seq = dv.getUint32(4), at = dv.getFloat64(8);
      if (LV.seq >= 0 && seq <= LV.seq) return;   // (late or twice: the schedule has moved on)
      if (LV.seq >= 0 && seq > LV.seq + 1) LV.lost += seq - LV.seq - 1;
      LV.seq = seq; LV.frames++;
      const dec = LV.dec;
      if (!dec || dec.state !== 'configured') return;   // (still being set up: this frame missed)
      if (LV.ats.size > 200) LV.ats.clear();
      LV.ats.set(seq, at);
      try { dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: seq, data: new Uint8Array(buf, 16) })); } catch (e) { LV.lost++; }
    }
    // the node everything plays into, on the shell's context (made again on a new one): to the destination unless claimed
    function liveNode() {
      const ctx = HOST.audio && HOST.audio.fx ? HOST.audio.fx() : null;
      if (!ctx || (LV.out && LV.ctx === ctx)) return LV.out;
      if (LV.out) { try { LV.out.disconnect(); } catch (e) { /* gone */ } LV.claim = ''; LV.claimKey = ''; }   // (a claim on the old context goes with it)
      try {
        const g = ctx.createGain();
        g.gain.value = 0; LV.gt = -1;
        g.connect(ctx.destination);
        Object.assign(LV, { out: g, ctx, anchor: null });
        liveGain();
      } catch (e) { LV.out = null; LV.ctx = null; }
      return LV.out;
    }
    // its level: 0 while this device's Sound button is off (a 0.1 s fade; not Sound effects, not Narration), 1 for a claimer
    // (it has its own gain), else LIVE_LEVEL
    function liveGain() {
      if (!LV.out) return;
      const tg = HOST.audio.muted ? 0 : LV.claim ? 1 : LIVE_LEVEL;
      if (tg === LV.gt) return;
      LV.gt = tg;
      try { LV.out.gain.setTargetAtTime(tg, LV.out.context.currentTime, 0.03); } catch (e) { /* closed */ }
    }
    // a story's item that plays it from where it stands (the studio): the link to the destination cut, the claimer links
    // liveNode() to its own nodes; only the claimer releases (the shell does too: leaving, another story)
    function liveClaim(owner) {
      if (typeof owner !== 'string' || !owner) return false;
      const out = liveNode();
      if (!out) return false;
      if (LV.claim !== owner) { try { out.disconnect(out.context.destination); } catch (e) { /* not linked */ } }
      LV.claim = owner.slice(0, 24); LV.claimKey = HOST.curKey || '';
      liveGain();
      return true;
    }
    function liveRelease(owner) {
      if (!LV.claim || owner !== LV.claim) return false;
      LV.claim = ''; LV.claimKey = '';
      if (LV.out) { try { LV.out.disconnect(); LV.out.connect(LV.out.context.destination); } catch (e) { /* closed */ } }   // (the claimer's own link goes too)
      liveGain();
      return true;
    }
    // a decoded frame: copied to an AudioBuffer on the shell's context and scheduled LIVE_AHEAD behind, each next one at the end
    // of the one before; one due too soon moves the schedule back to LIVE_AHEAD, one too far ahead is dropped (late)
    function liveOutData(d, dec) {
      try {
        const ctx = HOST.audio && HOST.audio.fx ? HOST.audio.fx() : null, at = LV.ats.get(d.timestamp);
        LV.ats.delete(d.timestamp);
        if (dec !== LV.dec || !ctx) { LV.skipped++; return; }   // (no context: dropped, nothing kept)
        const out = liveNode();
        if (!out) { LV.skipped++; return; }
        const n = d.numberOfFrames, nc = Math.max(1, Math.min(2, d.numberOfChannels)), b = ctx.createBuffer(nc, n, d.sampleRate);
        let sum = 0;
        for (let c = 0; c < nc; c++) {
          const f = new Float32Array(n);
          try { d.copyTo(f, { planeIndex: c, format: 'f32-planar' }); } catch (e) {
            // (a decoder that gives interleaved samples only: taken apart here)
            const all = new Float32Array(n * d.numberOfChannels);
            d.copyTo(all, { planeIndex: 0 });
            for (let i = 0; i < n; i++) f[i] = all[i * d.numberOfChannels + c];
          }
          b.copyToChannel(f, c);
          if (c === 0) for (let i = 0; i < n; i++) sum += f[i] * f[i];
        }
        LV.level = LV.level * 0.8 + Math.min(1, Math.sqrt(sum / Math.max(1, n))) * 0.2;
        const t = ctx.currentTime;
        if (LV.anchor !== ctx) { LV.next = t + LIVE_AHEAD; LV.anchor = ctx; }
        else if (LV.next < t + LIVE_MIN) { LV.next = t + LIVE_AHEAD; LV.late++; }   // (ran dry: starts again LIVE_AHEAD behind)
        else if (LV.next > t + LIVE_MAX) { LV.late++; LV.skipped++; return; }   // (too far ahead, after a burst or a faster sender: this frame dropped so the queue drains; moving the schedule back would play over what is already queued)
        const src = ctx.createBufferSource();
        src.buffer = b; src.connect(out); src.start(LV.next);
        src.onended = () => { try { src.disconnect(); } catch (e) { /* gone */ } };
        if (Number.isFinite(at)) LV.lagMs = Math.round(now() - at + (LV.next - t) * 1000);
        LV.next += b.duration; LV.heardAt = performance.now();
      } finally { try { d.close(); } catch (e) { /* closed */ } }
    }
    function liveSound() {
      return { mode: LV.mode, want: liveWant(), on: LV.on, playing: LV.heardAt > 0 && performance.now() - LV.heardAt < 500, level: Math.round(LV.level * 1000) / 1000, lagMs: LV.lagMs,
        frames: LV.frames, lost: LV.lost, late: LV.late, skipped: LV.skipped, src: LV.cfg ? 'cfg' : '', by: LV.by, claimed: LV.claim, why: LV.why, avail: liveAvail(), sub: LV.sub };
    }
    function setLiveMode(m) {
      if (!LIVE_MODES.includes(m) || m === LV.mode) return;
      LV.mode = m;
      HOST.settings.save('live', m);
      liveStep(); changed();
    }
    // the settings rows' words (the Shared dialog, the headset menu, the phone sheet)
    const LIVE_NOTE = { auto: 'Plays here when this device is elsewhere, not in the room', on: 'Plays here even in the room', off: 'Never plays here' };
    const LIVE_SHORT = { auto: 'Plays when you are elsewhere', on: 'Plays even in the room', off: 'Never plays' };
    const liveNext = () => LIVE_MODES[(LIVE_MODES.indexOf(LV.mode) + 1) % LIVE_MODES.length];
    function liveState() {
      if (!liveAvail()) return C.via === 'relay' && C.status === 'open' ? 'Not available: this relay is too old for live sound' : 'Not available: rooms on a relay only';
      if (LV.cant) return LV.cant;
      const s = liveSound();
      return s.playing ? 'Playing now' : s.on ? (s.want ? 'Starting...' : 'The output page is streaming') : 'The output page is not streaming';
    }

    // ============================================== talk: hearing ==
    // (v178; docs/agents/shared-rooms.md "Talk") The others' voices. The relay sends every member the room's list of
    // talkers (@talk: sid, id, cfg, here) and, while this device hears (talk-sub: Talk on, Sound on, a room on a relay, a VR
    // headset that has said where it is), their Opus frames (binary, tag 2: fl, sid, seq, at). One AudioDecoder a talker, a
    // short jitter buffer that follows the spread of the frames' lateness (TALK_TMIN to TALK_TMAX), a GainNode each on the
    // shell's one context (HOST.audio.fx(); never a context of its own, never live sound's LV.out), and in a headset an
    // HRTF PannerNode at the talker's drawn head (never further than TALK_FAR). Nobody here hears someone here through
    // Talk: they hear each other in the air
    const TALK_T0 = 0.08, TALK_TMIN = 0.06, TALK_TMAX = 0.3, TALK_SOON = 0.01, TALK_SLACK = 0.1, TALK_LEVEL = 1, TALK_REF = 1.5, TALK_ROLL = 0.5, TALK_FAR = 6, TALK_JW = 50;
    const TH = { sub: false, subWs: null, test: false, list: [], listWs: null, talkers: new Map(), stray: 0, sig: '' };
    const _tk = new THREE.Vector3(), _tk2 = new THREE.Vector3(), _tk3 = new THREE.Vector3();
    const TALK_TITLE = 'Talk: your voice goes through the relay to everyone in this room who is elsewhere, and theirs comes to you. People in the same place hear each other in person. A screen always counts as elsewhere: next to the headsets, keep Talk off. Headphones help.';
    // (hearing follows only the Sound button: never Sound effects or Narration)
    const talkHearWant = () => !!(TK.on && talkAvail() && !askHere() && !talkLacks().includes('AudioDecoder') && !HOST.audio.muted);
    // (from the pump, at most 5 times a second, in a room or not): the microphone's step ("talk: sending"), the list
    // forgotten off a Talk room or from an older socket, subscribed or not (again on each new socket: a reconnect starts
    // unsubscribed), the records kept in step, and the rows' line
    function talkStep() {
      if (TKH.step) TKH.step();
      if (!talkAvail() && !TH.test) { TH.list = []; TH.listWs = null; }
      if (!TH.test && TH.listWs && TH.listWs !== C.ws) { TH.list = []; TH.listWs = null; }   // (the relay sends a list after a welcome only when someone talks)
      const want = talkHearWant(), open = !!(C.ws && C.ws.readyState === 1 && C.status === 'open' && C.via === 'relay');
      if (TH.sub && TH.subWs !== C.ws) { TH.sub = false; TH.subWs = null; }
      if (want && open && !TH.sub) { if (send({ t: 'talk-sub', on: true })) { TH.sub = true; TH.subWs = C.ws; } }
      else if (!want && TH.sub) { if (open) send({ t: 'talk-sub', on: false }); TH.sub = false; TH.subWs = null; }
      talkSync();
      const sig = J([TK.on, TK.mic, TK.phase, talkLine(talkState())]);
      if (sig !== TH.sig) { TH.sig = sig; if (C.code) changed(); }   // (the dialog's, the menu's and the phone sheet's line)
    }
    const talkB64 = s => typeof s === 'string' && s.length <= 512 && /^[A-Za-z0-9+/]*={0,2}$/.test(s);
    // the relay's list of talkers (to every member, Talk on or not): each entry checked, at most 16
    function talkFx(v) {
      if (!v || typeof v !== 'object' || !Array.isArray(v.list)) return;
      const list = [], sids = new Set();
      for (const e of v.list) {
        if (list.length >= 16) break;
        if (!e || typeof e !== 'object' || !Number.isInteger(e.sid) || e.sid < 1 || e.sid > 65535 || sids.has(e.sid) || typeof e.id !== 'string' || !e.id || e.id.length > 64) continue;
        const c = e.cfg;
        if (!c || typeof c !== 'object' || c.codec !== 'opus' || !TALK_RATES.includes(c.sampleRate) || c.numberOfChannels !== 1 || (c.description !== undefined && !talkB64(c.description))) continue;
        sids.add(e.sid);
        list.push({ sid: e.sid, id: e.id, here: e.here === true, cfg: { codec: 'opus', sampleRate: c.sampleRate, numberOfChannels: 1, ...(c.description ? { description: c.description } : {}) } });
      }
      TH.list = list; TH.listWs = C.ws;
      talkSync();
    }
    // a record for every talker this device hears (not itself, not here while it is here), while it hears; each one's level
    function talkSync() {
      const hearing = TH.sub || TH.test, me = here(), keep = new Set();
      if (hearing) {
        for (const e of TH.list) {
          if (e.id === C.id || (me && e.here)) continue;
          let T = TH.talkers.get(e.sid);
          if (T && (T.id !== e.id || J(T.cfg) !== J(e.cfg))) { talkDrop(T); T = null; }   // (a sid used again by another stream)
          if (!T) T = talkNew(e);
          T.here = e.here; keep.add(e.sid);
        }
      }
      for (const T of [...TH.talkers.values()]) if (!keep.has(T.sid)) talkDrop(T);
      for (const T of TH.talkers.values()) { talkGain(T); if (!HOST.session && T.panned) talkWire(T, null); }
    }
    // a talker's record and its decoder (as live sound's: the config checked first)
    function talkNew(e) {
      const T = { sid: e.sid, id: e.id, here: e.here, cfg: e.cfg, dec: null, gen: 0, fails: [], ctx: null, g: null, p: null,
        panned: false, gt: -1, pt: 0, pos: null, next: 0, anchor: null, target: TALK_T0, js: [], jn: 0, seq: -1, meta: new Map(), frames: 0, lost: 0, late: 0, skipped: 0, level: 0, lagMs: 0, heardAt: 0, why: '' };
      TH.talkers.set(T.sid, T);
      const c = { codec: 'opus', sampleRate: e.cfg.sampleRate, numberOfChannels: 1 };
      if (e.cfg.description) { try { c.description = Uint8Array.from(atob(e.cfg.description), ch => ch.charCodeAt(0)); } catch (err) { T.why = 'not supported'; return T; } }
      if (typeof AudioDecoder !== 'function' || typeof EncodedAudioChunk !== 'function') { T.why = 'not supported'; return T; }
      const gen = T.gen, go = () => {
        if (gen !== T.gen) return;
        try { talkDecoder(T, c); } catch (err) { T.why = 'not supported'; log('talk: decoder refused', { e: err && err.message }); }
      };
      if (AudioDecoder.isConfigSupported) AudioDecoder.isConfigSupported(c).then(r => { if (gen !== T.gen) return; if (r && r.supported) go(); else { T.why = 'not supported'; log('talk: cfg not supported'); } }, () => go());
      else go();
      return T;
    }
    // a decoder that fails (a bad packet closes it) is made again, at most 3 times in 10 s
    function talkDecoder(T, c) {
      const dec = new AudioDecoder({ output: d => talkOut(T, d, dec), error: e => {
        log('talk: decoder failed', { e: e && e.message });
        if (T.dec !== dec) return;
        T.dec = null; T.anchor = null;
        const t = performance.now();
        T.fails = T.fails.filter(x => t - x < 10000); T.fails.push(t);
        if (T.fails.length > 3 || TH.talkers.get(T.sid) !== T) { T.why = 'cannot decode'; return; }
        try { talkDecoder(T, c); } catch (err) { T.why = 'cannot decode'; }
      } });
      dec.configure(c);
      T.dec = dec;
    }
    // a record goes: its decoder closed, its nodes let go
    function talkDrop(T) {
      T.gen++;
      if (T.dec) { try { if (T.dec.state !== 'closed') T.dec.close(); } catch (e) { /* closed */ } }
      for (const n of [T.g, T.p]) if (n) { try { n.disconnect(); } catch (e) { /* gone */ } }
      Object.assign(T, { dec: null, g: null, p: null, ctx: null, panned: false, anchor: null });
      T.meta.clear();
      if (TH.talkers.get(T.sid) === T) TH.talkers.delete(T.sid);
    }
    // a binary frame with tag 2 from the relay: checked, gaps counted, its lateness kept for the jitter target, decoded
    function talkIn(buf) {
      if (buf && ArrayBuffer.isView(buf)) buf = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      if (!(buf instanceof ArrayBuffer) || buf.byteLength < 17 || buf.byteLength > 1016) return;
      const dv = new DataView(buf);
      if (dv.getUint8(0) !== 2) return;
      const fl = dv.getUint8(1), seq = dv.getUint32(4), at = dv.getFloat64(8), T = TH.talkers.get(dv.getUint16(2));
      if (!T) { TH.stray++; return; }
      if (here() && T.here) { T.skipped++; return; }   // (the relay never sends it: checked again)
      if (T.seq >= 0 && seq <= T.seq) return;   // (late or twice: the schedule has moved on)
      if (T.seq >= 0 && seq > T.seq + 1) T.lost += seq - T.seq - 1;
      T.seq = seq; T.frames++;
      if (Number.isFinite(at)) {
        T.js.push(now() - at); if (T.js.length > TALK_JW) T.js.shift();
        if (++T.jn % 25 === 0 && T.js.length >= 25) {   // (the spread of the last frames' lateness, the 90th percentile over the earliest)
          const v = T.js.slice().sort((a, b) => a - b);
          T.target = Math.min(TALK_TMAX, Math.max(TALK_TMIN, 0.04 + (v[Math.floor(0.9 * (v.length - 1))] - v[0]) / 1000));
        }
      }
      const dec = T.dec;
      if (!dec || dec.state !== 'configured') return;   // (still being set up: this frame missed)
      if (T.meta.size > 200) T.meta.clear();
      T.meta.set(seq, { at, s: (fl & 1) === 1 });
      try { dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: seq, data: new Uint8Array(buf, 16) })); } catch (e) { T.lost++; }
    }
    // a decoded frame: a mono AudioBuffer on the shell's context, scheduled the target behind (again at each new spurt), each
    // next one at the end of the one before; one due too soon starts the schedule again, one too far ahead is dropped
    function talkOut(T, d, dec) {
      try {
        const ctx = HOST.audio && HOST.audio.fx ? HOST.audio.fx() : null, m = T.meta.get(d.timestamp);
        T.meta.delete(d.timestamp);
        if (!ctx || dec !== T.dec || TH.talkers.get(T.sid) !== T) { T.skipped++; return; }   // (no context: dropped, nothing kept)
        const g = talkNode(T, ctx);
        if (!g) { T.skipped++; return; }
        const n = d.numberOfFrames, b = ctx.createBuffer(1, n, d.sampleRate), f = new Float32Array(n);
        try { d.copyTo(f, { planeIndex: 0, format: 'f32-planar' }); } catch (e) {
          // (a decoder that gives interleaved samples only: the first channel taken out)
          const all = new Float32Array(n * d.numberOfChannels);
          d.copyTo(all, { planeIndex: 0 });
          for (let i = 0; i < n; i++) f[i] = all[i * d.numberOfChannels];
        }
        b.copyToChannel(f, 0);
        let sum = 0;
        for (let i = 0; i < n; i++) sum += f[i] * f[i];
        T.level = T.level * 0.8 + Math.min(1, Math.sqrt(sum / Math.max(1, n))) * 0.2;
        const t = ctx.currentTime, s = !!(m && m.s);
        if (T.anchor !== ctx) { T.next = t + T.target; T.anchor = ctx; }
        else if (s) T.next = Math.max(T.next, t + T.target);                       // (a new spurt: the target's delay again)
        else if (T.next < t + TALK_SOON) { T.next = t + T.target; T.late++; }       // (ran dry inside a spurt)
        else if (T.next > t + T.target + TALK_SLACK) { T.late++; T.skipped++; return; }   // (too far ahead: dropped, the queue drains)
        const src = ctx.createBufferSource();
        src.buffer = b; src.connect(g); src.start(T.next);
        src.onended = () => { try { src.disconnect(); } catch (e) { /* gone */ } };
        if (m && Number.isFinite(m.at)) T.lagMs = Math.round(now() - m.at + (T.next - t) * 1000);
        T.next += b.duration; T.heardAt = performance.now();
      } finally { try { d.close(); } catch (e) { /* closed */ } }
    }
    // the record's GainNode on the shell's context (made again on a new one: the watchdog swaps contexts), to the destination
    function talkNode(T, ctx) {
      if (T.g && T.ctx === ctx) return T.g;
      for (const n of [T.g, T.p]) if (n) { try { n.disconnect(); } catch (e) { /* gone */ } }
      Object.assign(T, { g: null, p: null, ctx: null, panned: false, gt: -1, anchor: null });
      try {
        const g = ctx.createGain();
        g.gain.value = 0;
        g.connect(ctx.destination);
        Object.assign(T, { g, ctx });
        talkGain(T);
      } catch (e) { T.g = null; T.ctx = null; }
      return T.g;
    }
    // its level: 0 while this device's Sound button is off (a 0.1 s fade; not Sound effects, not Narration), else TALK_LEVEL
    function talkGain(T) {
      if (!T.g) return;
      const tg = HOST.audio.muted ? 0 : TALK_LEVEL;
      if (tg === T.gt) return;
      T.gt = tg;
      try { T.g.gain.setTargetAtTime(tg, T.g.context.currentTime, 0.03); } catch (e) { /* closed */ }
    }
    // the person's drawn head in the reference space, in a headset only (a body drawn in its place is at the same place)
    function talkHead(id) {
      if (!(HOST.session && !CAM.on && OV.room && OV.room.visible)) return null;
      const o = OV.people.get(id);
      return o && o.e && o.g.visible && o.avatar.visible ? _tk.copy(o.e.p).applyMatrix4(OV.room.matrix) : null;
    }
    // through an HRTF panner (a drawn head) or flat (a page, a phone, a talker with no head drawn here)
    function talkWire(T, pos) {
      if (!T.g || !T.ctx) return;
      if (pos && !T.panned) {
        try {
          if (!T.p || T.p.context !== T.ctx) {
            const p = T.ctx.createPanner();
            Object.assign(p, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: TALK_REF, rolloffFactor: TALK_ROLL, maxDistance: 10000 });
            p.connect(T.ctx.destination);
            T.p = p;
          }
          T.g.disconnect(); T.g.connect(T.p);
          T.panned = true; T.pt = 0;
        } catch (e) { /* closed */ }
      } else if (!pos && T.panned) {
        try { T.g.disconnect(); T.g.connect(T.ctx.destination); } catch (e) { /* closed */ }
        T.panned = false; T.pos = null;
      }
    }
    // (v299, as the shell's sound zone: index.html setP) a param's automation events cleared before each write, so they never
    // pile up in a context that does not render (a "running" one whose clock stands still, an unworn headset): each write
    // walks them all. The listener: cleared whole, then set (.value: only instant settings are written to it, the sound the
    // same); a voice's place: only the events from now on (none, while the clock runs), then its glide (the same glide)
    const talkSet = (P, v) => { P.cancelScheduledValues(0); P.value = v; };
    const talkTo = (P, v, t) => { P.cancelScheduledValues(t); P.setTargetAtTime(v, t, 0.02); };
    // (every frame from the headset's tick while there are records) each voice from its talker's head, no further than
    // TALK_FAR (a remote voice never fades away), and the listener at this head
    function talkPlace(t) {
      const ctx = HOST.audio && HOST.audio.fx ? HOST.audio.fx() : null;
      if (!ctx || !HOST.session || !HD.ok) return;
      let any = false;
      for (const T of TH.talkers.values()) {
        if (!T.g || T.ctx !== ctx) continue;
        const h = talkHead(T.id);
        talkWire(T, h);
        if (!T.panned || !h) continue;
        any = true;
        if (t - T.pt < 33) continue;
        T.pt = t;
        _tk2.copy(h).sub(HD.p);
        const d = _tk2.length();
        if (d > TALK_FAR) _tk2.multiplyScalar(TALK_FAR / d);
        _tk2.add(HD.p);
        const P = T.p;
        try {
          if (P.positionX) { const c = ctx.currentTime; talkTo(P.positionX, _tk2.x, c); talkTo(P.positionY, _tk2.y, c); talkTo(P.positionZ, _tk2.z, c); }
          else P.setPosition(_tk2.x, _tk2.y, _tk2.z);
        } catch (e) { /* closed */ }
        T.pos = [_tk2.x, _tk2.y, _tk2.z].map(v => Math.round(v * 1000) / 1000);
      }
      if (!any) return;
      // (as sfx.js's listener(), which sets the same values, but only while it runs)
      const L = ctx.listener, f = _tk3.set(0, 0, -1).applyQuaternion(HD.q), u = _tk2.set(0, 1, 0).applyQuaternion(HD.q);
      try {
        if (L.positionX) {
          talkSet(L.positionX, HD.p.x); talkSet(L.positionY, HD.p.y); talkSet(L.positionZ, HD.p.z);
          talkSet(L.forwardX, f.x); talkSet(L.forwardY, f.y); talkSet(L.forwardZ, f.z);
          talkSet(L.upX, u.x); talkSet(L.upY, u.y); talkSet(L.upZ, u.z);
        } else { L.setPosition(HD.p.x, HD.p.y, HD.p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
      } catch (e) { /* an old engine: the listener stays */ }
    }
    // leaving the room: the microphone closed ("talk: sending"), unsubscribed, the list and every record gone
    function talkLeave() {
      if (TKH.halt) TKH.halt('left');
      TH.sub = false; TH.subWs = null; TH.list = []; TH.listWs = null;
      for (const T of [...TH.talkers.values()]) talkDrop(T);
      TH.sig = '';
    }
    // (tests) hearing without a room: records from talkFx, decoding in talkIn
    function talkTest(on) { TH.test = !!on; talkSync(); return TH.test; }
    // which of the two buttons a press may use (Talk can always be turned off)
    const talkBtns = s => ({ talk: s.on || (s.avail && !s.lacks.includes('AudioDecoder')), mic: s.on && s.avail && !s.lacks.some(x => x !== 'AudioDecoder') });
    // this device's side and the talkers it would hear (open microphones, not this device, not here while it is here)
    function talkState() {
      const me = here(), ts = performance.now(), r3 = v => Math.round(v * 1000) / 1000;
      const talkers = TH.list.filter(e => e.id !== C.id && !(me && e.here)).map(e => {
        const T = TH.talkers.get(e.sid);
        return { id: e.id, name: (member(e.id) || {}).name || 'Someone', sid: e.sid, here: e.here, rec: !!T, frames: T ? T.frames : 0, lost: T ? T.lost : 0, late: T ? T.late : 0,
          skipped: T ? T.skipped : 0, level: T ? r3(T.level) : 0, lagMs: T ? T.lagMs : 0, target: T ? Math.round(T.target * 1000) : 0, playing: !!T && T.heardAt > 0 && ts - T.heardAt < 500,
          panned: !!T && T.panned, gain: T ? T.gt : 0, pos: T ? T.pos : null, why: T ? T.why : '' };
      });
      return Object.assign(talkMic(), { hear: TH.sub, test: TH.test, soundOff: !!HOST.audio.muted, session: !!HOST.session, here: me,
        ear: HOST.session && HD.ok ? [r3(HD.p.x), r3(HD.p.y), r3(HD.p.z)] : null, stray: TH.stray, talkers });
    }
    // the rows' line (the Shared dialog, the headset menu's Circles tab, the phone sheet)
    function talkLine(s) {
      if (!s.avail) return s.why;
      if (s.lacks.includes('AudioDecoder')) return 'This browser cannot use Talk (no ' + s.lacks.join(', no ') + ')';
      const n = s.talkers.length, names = s.talkers.slice(0, 3).map(t => t.name).join(', ') + (n > 3 ? ' and ' + (n - 3) + ' more' : '');
      if (!s.on) return n ? (n === 1 ? '1 person is' : n + ' people are') + ' talking: turn Talk on to hear them' : 'Off: no microphone, nothing heard';
      if (s.ask) return 'First answer the menu: are you in the same room as the others?';
      const lt = s.lacks.filter(x => x !== 'AudioDecoder');
      const you = lt.length ? 'Listening only: this browser cannot talk (no ' + lt.join(', no ') + ')'
        : s.full ? 'The room is full for Talk (' + s.max + ' microphones): press Mic to try again'
        : s.phase === 'error' && s.err ? s.err
        : s.phase === 'asking' ? (s.session && s.askMs > 8000 ? 'Allow the microphone for this site: the question may show outside VR' : 'Waiting for the microphone')
        : !s.mic ? (s.held === 'room' ? 'Mic muted in this new room: press Mic to talk' : s.held === 'reload' ? 'Mic muted after the reload: press Mic to talk' : 'Mic muted: you only listen')
        : s.phase === 'live' && s.open ? (s.subs === 1 ? '1 person hears you' : s.subs > 1 ? s.subs + ' people hear you' : 'Nobody hears you yet')
        : 'Opening the microphone';
      return you + '. ' + (!n ? 'Nobody else is talking' : s.soundOff ? 'Sound is off: turn it on to hear ' + names : 'Talking: ' + names);
    }
    return Object.freeze({ LIVE_NOTE, LIVE_SHORT, LV, TALK_TITLE, TH, TK, TKH, liveAvail, liveClaim, liveFx, liveIn, liveLeave, liveNext, liveNode, liveRelease, liveSound, liveState, liveStep, setLiveMode, setTalk, setTalkMic, sndCan, sndSend, sndStart, sndStop, sndWhy, talkBtns, talkFx, talkGate, talkIn, talkLacks, talkLeave, talkLine, talkMic, talkPlace, talkSave, talkSend, talkState, talkStep, talkTest });
  })();
  const { LIVE_NOTE, LIVE_SHORT, LV, TALK_TITLE, TH, TK, TKH, liveAvail, liveClaim, liveFx, liveIn, liveLeave, liveNext, liveNode, liveRelease, liveSound, liveState, liveStep, setLiveMode, setTalk, setTalkMic, sndCan, sndSend, sndStart, sndStop, sndWhy, talkBtns, talkFx, talkGate, talkIn, talkLacks, talkLeave, talkLine, talkMic, talkPlace, talkSave, talkSend, talkState, talkStep, talkTest } = TALK;

  const SHM = { cv: null, mesh: null, nd: 0, nv: 0, f: 1 };   // (sharpMenu's answer, kept)
  HOST.collab = {
    get id() { return C.id; }, get code() { return C.code; }, get joined() { return !!C.code; }, get status() { return C.status; },
    // (v279, the run log's room events) how the room was joined ('auto' a rejoin, 'place' its place, 'link' the address,
    // 'hand'), whether it has taken this device in, why the last one ended ('' not known), the rooms not joined by
    // themselves again on this page ([[code, why]]), and this page's joins so far (n, the last one's code and how)
    get joinHow() { return C.code ? C.joinHow || 'hand' : ''; }, get welcomed() { return !!(C.code && C.welcomed); }, get endWhy() { return C.endWhy || ''; },
    autoFailed: () => [...AJ.failed], joins: () => ({ n: C.joinN || 0, code: C.joinCode || '', how: C.joinHow || '' }),
    get relay() { return C.relay; }, get members() { return C.members; }, get name() { return C.name; }, get color() { return C.color; },
    get local() { return C.local; }, kept: () => localRooms(),   // a room on this device (no relay reached); the rooms kept here
    // how the room runs ('relay', 'peer' or 'local'), this page's part in a peer-to-peer room ('host' or 'guest') and the
    // introduction server ('' PeerJS's public one, 'off', or host[:port][/path])
    get via() { return C.via; }, get role() { return (C.ws && C.ws.role) || ''; }, get peer() { return C.peer; }, setPeer: s => setPeer(s, 'typed'),
    stations: () => C.st, station: id => C.stById.get(id) || null, mine: () => C.mine, live: () => liveSt(), following: () => C.follow,
    // (index.html's boot, under a room's address with no story named: the first story it starts is no one's pick, allPick)
    booting: key => { C.boot = String(key || ''); },
    arc: () => arcSt(),   // the room's arc (its first All stories circle while it has no other: everyone at it), or null
    // a person followed from this page (their member id; '' none): whichever station they stand at, switching as they walk
    followPerson: id => followPerson(id), followingWho: () => C.who,
    val, now, publish: pairs => publish(pairs), fx, setRelay: s => setRelay(s, 'typed'), detect, list: listRooms, create, join,
    // the studio's relay ({ base, token } or null) and what a call to it answered (a 401 brings up the password prompts)
    relayFind: () => relayFind(), relaySaw: (base, status, sent, j) => relaySaw(base, status, sent, j),
    leave: () => leave(false, true),   // (on purpose: not joined again by itself until joined again by hand)
    // the headset bench (bench.js, v239): leave a room, not on purpose (benchOut); the room an address named and the boot did
    // not join, once
    bench: { out: why => benchOut(why), skipped: () => { const c = C.benchSkip || ''; C.benchSkip = ''; return c; },
      // (R1, tools/bench/SPEC.md 32.3) the bench room by its code: only the code bench.js allows, only through the relay its
      // job came from (base), as the menu's join by code; its via ('' refused). keep: left not on purpose, its one copy written
      // for the rejoin after the job's reload (the code, '' refused). forget: left on purpose and forgotten (what went); held:
      // what of it is still here; is: a bench room; codes: the codes this device holds in any form (the relay avoids them)
      join: (code, base) => {
        code = String(code || '').toUpperCase();
        const norm = u => String(u || '').replace(/\/+$/, '').toLowerCase();
        if (!/^[A-Z]{3}$/.test(code) || !benchOk(code) || !C.relay || !base || norm(C.relay) !== norm(base)) return '';
        if (C.code !== code) join(code);
        return C.code === code ? C.via : '';
      },
      keep: code => {
        if (!code || C.code !== code || BN.code !== code || !benchOk(code) || !C.welcomed) return '';
        BN.keep = code;
        log('bench keep', { code });
        // (written while still in it, so the copy has this network and relay, as a rejoin wants; then left as by a reload)
        try { locLoad(code); LOC.mirror = true; locFlush(); leave(false, false, 'bench keep'); } finally { BN.keep = ''; }
        return roomsRaw().some(r => r.code === code && r.bench) ? code : '';
      },
      forget: (code, why) => benchForget(code, why || 'bench'), held: code => benchHeld(String(code || '').toUpperCase()), is: code => benchIs(code), codes: () => benchHeldCodes(),
      // (v295, SPEC 32.10) the bench's two spots handed to the calibration without the hand: only in the job's own room
      marks: (a, b) => benchMarks(a, b) },
    // a page that is not a story at your feet as a circle (the menu's Studio button in a room), or the room's one moved
    // there: its station's id ('' refused: no room, or the circles locked; design, the design room's, until v217)
    arrange, add, move, remove, studio: b => pageHere('studio', b), follow: id => choose(id, 'follow'), pick: id => choose(id, 'pick'), unfollow, me: setMe, nameAs: s => { C.name = String(s).slice(0, 32); hello(); changed(); }, freeName: (used, not) => freeName(new Set(used || []), not), setHere,
    // this device in the real room with the others (a headset in AR, VR answered "In this room", a camera, any headset in a
    // room on this device alone) or elsewhere (a page, VR answered "Somewhere else" or not yet): moving with the sticks in
    // VR (index.html) applies in a room only elsewhere
    here: () => here(),
    mapView: () => MAP.tf,   // the room map's room <-> pixel transform (X, Y, ix, iz), once drawn
    mapCam: () => MAP.pc,   // where the room map drew the preview camera ({ x, y, hx, hy }: its place and its handle, in pixels), or null
    // the circles lock (no circle moved, added or removed) and a station's own lock (its scene and panels, at its circle)
    lock: on => setLock(on), get locked() { return circlesLocked(); },
    // (stationLock: the lock that holds there, the room's story lock over the circle's own; stationLockOwn: the circle's own
    // as written; storyLock: the room's story lock, 'all', 'panels', 'scenes' or '' for off, set with storyLock(mode))
    stationLock: id => lockedAt(C.stById.get(id)), stationLockOwn: id => stLocked(C.stById.get(id)), setStationLock: (id, on) => setStLock(id, on),
    storyLock: mode => { if (mode !== undefined) setRoomLock(mode); return roomLock(); },
    // a station's copy of its story ({ v: the copy's name on the relay, at, by } or null) and setting it ('' / null: none)
    arrOf: id => arrOf(id), setArr: (id, name) => setArr(id, name),
    // whose figures this headset draws: false, the people at its circle (or everyone before any circle); true, everyone
    seeAll: on => { if (on !== undefined) setPeopleAll(on); return peopleAll(); },
    // how it draws them (v164): Bodies on (whole bodies, bodies.js) or off (heads and hands), this headset's own; and for
    // tests where bodies stand ({ on, my, ready, can, drawing, err, stats: bodies.js's, self: your own body's info })
    bodies: on => { if (on !== undefined) setBodiesOn(on); return bodiesOn(); },
    bodyState: () => ({ on: bodiesOn(), my: myBody(), ready: BOD.ready, can: BOD.can, drawing: BOD.drawing, err: BOD.err, loading: !!BOD.lib,
      stats: BOD.ready ? HOST.bodies.stats() : null, self: BOD.ready && SELF.B ? HOST.bodies.info(SELF.B) : null, selfFloor: SELF.I.floor }),
    // (v296, the bench's room people: what the last frame drew of the others: shown (at this circle, or everyone), heads,
    // hands, dots, rays and signs as instances, bodies (posed in place of a head: those out of view counted, never drawn),
    // unsigned (no atlas slot), still (v329: hands whose rays hung still and were shrunk away, STILL); pres, members: the
    // people heard and listed; cap the overlay's; age: ms since that frame,
    // null before any (the overlay draws only in a session, lined up, its room shown: past that the counts are old ones)
    peopleDrawn: () => Object.assign({ pres: C.pres.size, members: C.members.length, cap: PPL.cap, slots: PPL.slots ? PPL.slots.length : 0 }, PPL.n, { age: PPL.at ? Math.round(performance.now() - PPL.at) : null }),
    allRings: on => { if (on !== undefined) setRingsAll(on); return ringsAll(); },   // Show all rings (this headset's own)
    menuShare: on => { if (on !== undefined) setMenuShare(on); return menuShareOn(); },   // My menu: my circle (this headset's own)
    // for tests: what this headset sent of its menu (got: the pictures it took from others), and the others' menus it
    // holds (lit: the share of a sample of the picture's pixels that are not dark, low: below its top quarter and inside
    // its edges; hit: pointable, which they never are; full: each picture as a PNG too, url; px false: no lit and low, so
    // a test polling whether one is there reads no pixels back)
    menuShot: master => menuPicture().then(u => (master && MSH.master ? MSH.master.toDataURL('image/png') : u)),   // (the picture as made now; master: before the JPEG)
    // (cur: the last picture made shows what the menu shows now, the light of what is pointed at aside, and none is being made)
    menuSent: () => ({ on: MSH.on, st: MSH.st, n: MSH.n, step: MSH.step, img: MSH.img.length, pics: MSH.sent.pics, poses: MSH.sent.poses, closed: MSH.sent.closed, most: MSH.sent.most, bytes: MSH.sent.bytes, at: MSH.sent.at.slice(), ns: MSH.sent.ns.slice(), cv: MSH.sent.cv.slice(), got: MSH.got, same: MSH.same || 0,
      cur: !!OV.panel && !MSH.busy && MSH.sig === menuSig() }),
    menus: (full, px = true) => [...MENUS].map(([id, E]) => {
      const o = E.o, g = o && o.g;
      let lit = 0, low = 0;
      if (px && E.cv && E.cv.width) {
        const W = E.cv.width, H = E.cv.height, d = E.cv.getContext('2d').getImageData(0, 0, W, H).data;
        let n = 0, k = 0, nl = 0, kl = 0;
        for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
          const i = 4 * (y * W + x), on = d[i + 3] > 0 && d[i] + d[i + 1] + d[i + 2] > 150;
          n++; if (on) k++;
          if (y >= H / 4 && x >= W * 0.05 && x <= W * 0.95) { nl++; if (on) kl++; }   // (inside its edges)
        }
        lit = n ? k / n : 0; low = nl ? kl / nl : 0;
      }
      return { id, st: E.st, n: E.n, want: E.nWant, pics: E.pics, bytes: E.bytes, drawn: !!(g && g.visible), p: g ? g.position.toArray() : null, q: g ? g.quaternion.toArray() : null,
        pose: E.pose, w: o ? o.front.scale.x : 0, h: o ? o.front.scale.y : 0, iw: E.iw || 0, ih: E.ih || 0, lit, low, order: o ? o.front.renderOrder : null, gorder: g ? g.renderOrder : null, depth: o ? o.front.material.depthTest : null,
        hit: !!(o && OV.hit.some(x => x === o.front || x === o.back)), name: o ? o.name : null, age: Math.round(performance.now() - E.at), url: full && E.cv ? E.cv.toDataURL('image/png') : undefined };
    }),
    // for tests: the menu's tab (and its first page), how long it waits unused before it closes, and a button by its id
    // on whichever tab has it (that tab shown; null when none has it, or it is greyed: a greyed button has no region)
    menuTab: t => { if (t !== undefined) { setTab(t); OV.panel && (OV.panel.sig = ''); } return PNL.tab; },
    // (V2) the pages HOST.menuPage added, by id; menuPageOpen(id): its page in the limited menu (as its row's press)
    menuPages: () => [...MP.keys()], menuPageOpen: id => { if (MP.has(id)) { PNL.page = 'pg:' + id; if (OV.panel) OV.panel.sig = ''; } return PNL.page; },
    menuIdle: ms => { if (ms !== undefined) IDLE.ms = +ms; return IDLE.ms; },
    // for tests (v136): the frame rate as measured (FPS.v set as a second's count would set it), and the Debug tab's
    // read-outs drawn on their own (rows drawn again, rows sent to the menu's texture alone, the lines shown, the
    // texture's version: a whole upload moves it on; at: their row's top on the canvas)
    // the headset tick's own profile (v252): prf(true) starts it (prf(true, false): the whole tick timed alone, without the
    // steps' marks), prf() reads it ({ on, steps, frames, sec, tick: the whole tick's ms a frame, marked: the steps' sum, ms:
    // { step: ms a frame }, the costliest first }), prf(false) reads it and stops it. Off, it costs one test a step
    prf: (on, steps) => tickPrf(on, steps),
    fpsTest: v => { if (v !== undefined) { FPS.v = +v; FPS.t0 = FPS.last = performance.now(); FPS.n = FPS.k = FPS.sum = FPS.wmax = 0; } return FPS.v; },
    // true while the menu's Story tab shows the story's own panels on its planes (v137: the story keeps drawing them then)
    mirroring: () => !!(OV.panelG && OV.panelG.visible && OV.mirror && Object.values(OV.mirror).some(m => m.visible)),
    strip: () => ({ rows: STRIP.rows, patched: OV.panel ? OV.panel.patched || 0 : 0, lines: PNL.strip ? PNL.strip.lines.slice() : null, at: PNL.strip ? PNL.strip.y : -1, x: PNL.strip ? PNL.strip.x : 0, w: PNL.strip ? PNL.strip.w : 0, lh: STRIP.lh, ver: OV.panel ? OV.panel.tex.version : 0 }),
    stripMs: ms => { if (ms !== undefined) STRIP.ms = +ms; return STRIP.ms; },
    gpuInfo: () => { const I = gpuInfo(); return { max: I.max, gl2: I.gl2, formats: (I.formats || []).slice(), astc: (I.astc || []).slice(), name: I.name, short: I.short, lines: I.lines.slice() }; },
    menuFind: id => {
      if (!PNL.open || !OV.panel) return null;
      const S = OV.panel, find = () => { S.sig = ''; drawPanel(); return S.regions.find(r => r.id === id) || null; };
      let r = find();
      if (r) return r;
      const tab = PNL.tab, page = PNL.page, code = PNL.code;
      for (const [k] of tabsAll()) { if (k === tab) continue; PNL.tab = k; PNL.page = 'main'; if ((r = find())) return r; }
      // (v328: the Debug tab's Places and areas, a page of rows that stood on the tab until then)
      if (TABS.some(t => t[0] === 'debug')) { PNL.tab = 'debug'; PNL.page = 'places'; if ((r = find())) return r; }
      PNL.tab = tab; PNL.page = page; PNL.code = code; find();
      return null;
    },
    // for tests: the ids of every button the open menu has, on the page shown and on the other tabs' first pages
    menuIds: () => {
      if (!PNL.open || !OV.panel) return [];
      const S = OV.panel, draw = () => { S.sig = ''; drawPanel(); return S.regions.map(r => r.id); }, tab = PNL.tab, page = PNL.page, code = PNL.code;
      const ids = new Set(draw());
      for (const [k] of tabsAll()) { if (k === tab) continue; PNL.tab = k; PNL.page = 'main'; for (const i of draw()) ids.add(i); }
      if (TABS.some(t => t[0] === 'debug') && !(tab === 'debug' && page === 'places')) { PNL.tab = 'debug'; PNL.page = 'places'; for (const i of draw()) ids.add(i); }   // (v328: its Places and areas page)
      PNL.tab = tab; PNL.page = page; PNL.code = code; draw();
      return [...ids];
    },
    // the room's headset settings and sound switches ({ labels, cards, free, subs: the subtitles' default, sfx, voice, ask }; null outside a room),
    // set for everyone there (HOST.xr calls these)
    look, lookKept, setLook,
    // the room's circles walked into (false) or asked first (true: walking in does nothing, a press on a circle asks), set
    // for everyone in the room (false outside a room: nothing is set); the question a headset shows now ({ id, left: ms }
    // or null) and how long it shows (tests). askDefault(on): what a room that never wrote ask does here (true, asked
    // first, since v120; tests that walk into circles turn it off, also by localStorage collabAskDefault = walk)
    askFirst: () => askFirst(), setAsk: on => setAsk(on), stAsk: (id, mode) => mode === undefined ? (C.stById.get(id) && C.stById.get(id).ask) || '' : setStAsk(id, mode), askFor: id => askFor(C.stById.get(id)), circlesMode: () => circlesMode(), setVoiceAll: on => setVoiceAll(on),
    // the welcome (Getting around, once a session in a headset): { shown: on show now, at: when it showed this session (0
    // not yet), text: what it says, mode: 'ask', 'walk', 'arc' or '' (no circles), hands: for tracked hands, done }; its
    // opening by itself (tests turn it off: autoWelcome(false), which also closes one on show)
    welcome: () => ({ shown: welShown(), at: WEL.at, text: WEL.text, mode: WEL.mode, hands: WEL.hands, phone: !!WEL.phone, done: WEL.done }),
    autoWelcome: on => { if (on !== undefined) { WEL.auto = !!on; if (!on) welClose('off'); } return WEL.auto; }, welcomeMs: ms => { if (ms > 0) WEL.ms = +ms; return WEL.ms; },
    // what is new in a headset (developer mode, HOST.dev): { shown: the menu on its page now, fl: this session's flow (0 not
    // yet, 1 on show, 2 done, 3 later), menu: the flow opened the menu }; devOpen(): the page by hand, as the Debug tab's
    // button does
    // the notebook's Notes page (developer mode): { shown, st: the list's fetch ('', busy, ok, relay, pass, err), n: notes
    // listed, fl: the filter, id: the note shown ('' the list), dSt, pics: pictures drawn, au: its sound ('', busy, play,
    // paused, ended, err), playing, max: how far it scrolls }; notesOpen(): the page, as the Debug tab's Notes button opens it
    notesView: () => ({ shown: notesShown(), st: NB.st, n: NB.list.length, fl: NB.fl, id: NB.id, dSt: NB.dSt, pics: NB.pics.filter(Boolean).length, au: NB.auSt, playing: !!(NB.au && !NB.au.paused), max: Math.round(NB.max || 0), msg: NB.msg }),
    notesOpen: () => notesOpen(),
    // the release's test list page (developer mode, tools/bench/SPEC.md 28.4): { shown, pg, ask }; checksOpen(): the page, as
    // the Debug tab's Test list button opens it
    checksView: () => ({ shown: !!(PNL.open && PNL.tab === 'debug' && PNL.page === 'checks'), pg: CKP.pg, ask: CKP.ask }), checksOpen: () => checksOpen(),
    whatsNew: () => ({ shown: devShown(), fl: NEWS.fl, menu: NEWS.menu, sc: Math.round(NEWS.sc || 0), max: Math.round(NEWS.max || 0) }), devOpen: () => devOpen('hand'), askDefault: on => { if (on !== undefined) { LOOK0.ask = !!on; changed(); } return LOOK0.ask; },
    // the other stations' rings, cards and icons hidden while this headset is at a studio station (the studio's switch;
    // it lapses when the live station or its story changes); without an argument, whether they are hidden now
    hideOthers: on => (on === undefined ? hidingOthers() : hideOthers(on)),
    asking: () => (ASK.id ? { id: ASK.id, left: Math.round(ASK.until - performance.now()) } : null), askMs: ms => { if (ms > 0) ASK.ms = +ms; return ASK.ms; },
    // a keypad for a word in the headset's menu (headsets cannot type): a promise of the text typed, or null when cancelled
    // or when no headset menu can show it ({ title, hint, value, max })
    keypad: o => keypad(o),
    keypadState: () => (PNL.kp ? { title: PNL.kp.title, hint: PNL.kp.hint, value: PNL.kp.value, caps: PNL.kp.caps, empty: PNL.kp.empty, sh: PNL.kp.sh } : null),
    menuTitle: () => PNL.head || '',
    // the studio relay's scenes (a promise of their names, asked again at most every 3 s), a studio circle for one of them
    // (its station's id; '' refused), and the scene a studio station's state names ('' none)
    scenes: () => scenesFetch(), addScene: (name, b) => addScene(name, b), sceneOf: id => sceneOf(C.stById.get(id)),
    // panels per story (HOST.panels calls the first two): at a station of the story, the station's (null elsewhere), set for
    // everyone at its circle; any station's, read and set by its id (the page's dialog)
    panels: key => (CAM.on && !CAM.panels ? 'hidden' : panelsAt(key)), setPanels,   // (a camera may hide them for itself: camera mode)
    stationPanels: id => stPanels(C.stById.get(id)), setStationPanels: (id, v) => setStPanels(id, v),
    freshSpace: () => freshAsk(), get gen() { return SG; },   // a fresh shared space (two calls: the first arms it); this page's generation
    // (not fresh(): that name is the room's Defaults on joining key below, v328, which took it over in the one object)
    ray, press, effect, detach, hash, dialog, people: () => C.pres, log,
    // the heads of the people in a headset at this device's live station, its own among them, in room coordinates with the
    // relay's time of each (the studio's behaviours react to one of them): { st, list } or null
    heads: () => heads(),
    // a person's head and hands in room coordinates (the studio's puppet worn with a Quest's head and hands): { head, hands:
    // [left, right], at } for a member in a headset, smoothed from presence (this headset's own: its poses now), or null
    body: id => body(id),
    // the PC's trackers (v126): each in room coordinates now ({ id, name, kind: 't' a tracker, 'h' the Index, 'l' and 'r' its
    // controllers, p, q, ok, age: ms since it was last heard of }), one by its serial (out: filled in; null never seen), the
    // room's key trk with the last l, whether the relay has trackers and whether this room uses them now, the room's key
    // written (on, m, names; a write keeps what it does not change) and a name. For tests: a @trk message fed in as the relay
    // sends it (by: as a member would send it, which is ignored), the relay's time held for them (null: live), the relay asked
    // whether it has trackers, the pucks (Trackers: shown in a headset)
    trackers: () => trackers(), tracker: (id, out) => tracker(id, out), trk: () => trkState(), setTrk: o => setTrk(o || {}), trkName: (id, n) => setTrkName(id, n),
    trkIn: (v, by) => onFx({ t: 'fx', k: TRK.type, v, by: by || '' }), trkTime: ms => { if (ms !== undefined) TRK.hold = ms === null ? null : +ms; return TRK.hold; }, trkPing: () => trkPing(true),
    trackersShown: on => { if (on !== undefined) trkShow(on); return TRK.show; },
    pucks: () => [...TRK.pucks].map(([id, o]) => ({ id, name: o.name, ok: o.ok, p: o.g.position.toArray(), q: o.body.quaternion.toArray(), shown: !!(TRK.grp && TRK.grp.visible && TRK.grp.parent === OV.room),
      depth: o.ring.material.depthTest && o.body.children[0].material.depthTest && o.sign.children[0].material.depthTest })),
    mapTrackers: () => MAP.trk || 0,
    // rooms on this network: this device's network (its id, never the address; '' unknown), the rooms found on it (null:
    // looking), looked for again; whether this room shows there (the room's switch); the room to rejoin by itself and the
    // one offered again; a pretend network (tests: #net=<word>); the page's hash of an address (tests: as the relay's)
    get net() { return C.net; }, nearby: () => C.near, findNear: () => nearFind('api'), get nearOn() { return nearShown(); }, setNear: on => setNear(on),
    roomName: () => roomName(), setRoomName: v => setRoomName(v), roomSay: (c, n) => roomSay(c, n), roomNameClean: v => roomNameClean(v),
    rejoinable: () => rejoinable(), offer: () => offer(), netAgain: why => netAgain(why || 'api'), pretendNet: w => pretendNet(w), netHash: a => netHash(netName(a)),
    panelOpen(on) { menuOpen(on, 'api'); }, get menu() { return PNL.open; },   // the headset's menu, open or closed
    // the menu's level (v214): { level: 'limited' | 'full', why: 'room' (limited) or 'no room', 'camera', 'phone', 'test'
    // (collabMenus), 'room' (the room's switch), 'unlocked' (staff's hold), room: the switch, unlocked, force, hold: the
    // two sticks' hold now ({ ms, since, eat }), last: the last lock's why }. o.force: the test override (true: full);
    // o.holdMs: how long the hold takes (tests). setMenus(on): the room's switch, as the dialog's
    menuLevel: o => {
      if (o && o.force !== undefined) { ML.force = !!o.force; if (OV.panel) OV.panel.sig = ''; }
      if (o && o.limited !== undefined) { ML.lim = !!o.limited; if (OV.panel) OV.panel.sig = ''; }   // (V2: the limited menu with no room, a page's row tried)
      if (o && o.holdMs > 0) HOLD.ms = +o.holdMs;
      if (o && o.unlock) Object.assign(ML, { full: true, code: C.code, s: R.session, at: performance.now(), why: 'test' });   // (as staff's hold would)
      return Object.assign(menuLevel(), { full: ML.full, room: roomMenusFull(), unlocked: mlUnlocked(), force: ML.force, hold: { ms: HOLD.ms, since: HOLD.since, eat: HOLD.eat }, last: ML.why });
    },
    setMenus: on => setMenusFull(on),
    // subtitles in a room (v215): this headset's own choice (null: none, the room's default applies), set; the room's default, set
    subsOwn: () => subsOwn(), setSubsOwn: on => setSubsOwn(on), subsDefault: () => subsDefault(), setSubsDefault: on => setSubsDefault(on),
    // the relay's password: whether one is wanted ({ state, at, kept: one kept here for this relay }), one tried, forgotten
    auth: () => ({ state: AUTH.state, at: AUTH.at, kept: !!(C.relay && tokens()[originOf(C.relay)]), waiting: C.status === 'auth', create: !!C.wantCreate, home: HOME.state, offer: homeOffer() }),
    // the relay this page offers (HOME_RELAY), for tests: homeRelay(url) offers another (null: the table's again); its
    // address while offered, else ''
    homeRelay(u) { if (u !== undefined) { HOME.o = u === null ? null : String(u); HOME.state = ''; changed(); } return homeOffer(); },
    authTry: t => authTry(t), authForget: () => authForget(),
    notes: () => NOTES.slice(),   // (for tests: the last few notices, oldest first)
    notice: (title, text, ms) => notice(title, text, ms),   // (a notice in front of you in a headset: real-world occlusion's)
    get menuGrab() { return !!MG.src; }, menuPos: () => Object.assign({ pinned: FLOAT.pinned }, FLOAT.pos),   // (the menu carried by the grip; where it opens)
    menuVis: () => (OV.panel ? OV.panel.vis : 0),   // (the height of the canvas the tab shown uses, px)
    // the menu for Sharp text (index.html, v177): its canvas, mesh, a count that moves whenever the canvas was drawn or
    // patched (nd: the texture's version and the patches; nv: the version alone, a whole new drawing, written at once),
    // and the part of the canvas shown (f: its top rows, showTop); null while it is closed (one object, set each call)
    sharpMenu: () => {
      if (!OV.panel || !OV.panelG || !OV.panelG.visible || !PNL.open) return null;
      const S = OV.panel, M = SHM;
      M.cv = S.cv; M.mesh = S.mesh; M.nd = S.tex.version + (S.patched || 0); M.nv = S.tex.version; M.f = Math.max(1, Math.min(S.h, S.vis)) / S.h;
      return M;
    },
    // the room setup guide: what it shows ({ open, step, status: how this headset lines up, check: what the check says,
    // lined: [headsets lined up, headsets, checked], flow: the startup flow this session ('' not yet, 'on', 'done',
    // 'skipped'), case: what Line up says to do (lineCase), ok: this session's check that stood, red: the last one out,
    // spots: the room's spots as this headset puts them, menu: the flow opened the menu }), opened at a step (the menu
    // too), Check here armed or not (spot 'a' or 'b': on its own at that spot), and (tests) its windows shortened:
    // { win: ms two checks pair within, late: ms before not lined up opens it }
    guide: () => ({ open: guideShown(), step: PNL.gs, status: lineUp(), check: checkState(), lined: linedUp(), flow: ['', 'on', 'done', 'skipped', 'eye'][GD.fl],
      case: lineCase(), ok: GD.ok, red: GD.red, spots: mkLegacy(roomMk()), menu: GD.menu }),
    guideOpen: k => guideOpen(k, 'api'), checkArm: (on, spot, pk) => checkArm(on !== false, spot, pk), autoGuide: on => { if (on !== undefined) GD.auto = !!on; return GD.auto; },
    // areas (v131), for tests: the room's (spots A and B first, as n 1), what is being added, the area Calibrate takes;
    // areaAdd(name) starts adding one (as the guide's button after the keypad), areaPick(id) picks it for Calibrate,
    // areaWrite() presses Replace, areaForget(id) is Forget area, areaStop() Stop adding
    areas: () => ({ list: areasAll().map(A => ({ id: A.id, n: A.n, name: A.name, L: A.L, a: A.a, b: A.b, d: A.d, base: A.base, by: A.by, stale: areaStale(A) })),
      adding: AD.on ? { step: AD.on.step, name: AD.on.name, L: AD.on.L, k: AD.on.k || '' } : null, pk: guidePk(), spots: roomMk(), letters: MKL.L.slice(), side: !!AD.side, want: !!AD.want }),
    areaAdd: name => areaAdd(name), areaPick: id => { GD.pk = typeof id === 'string' ? id : null; return guidePk(); }, areaWrite: () => areaWrite(), areaForget: id => areaForget(id), areaStop: () => areaStop(),
    guideTimes: o => { if (o && o.win > 0) CK.win = +o.win; if (o && o.late > 0) CK.late = +o.late; return { win: CK.win, late: CK.late }; },
    // the check by eye (for tests): whether it asks, is on show, why, and when it is due; its two times (ms) to shorten
    eye: () => ({ ask: EYEQ.ask, shown: eyeShown(), why: EYEQ.why, due: EYEQ.due ? Math.round(EYEQ.due - performance.now()) : 0, can: eyeCan() }),
    eyeTimes: o => { if (o && o.quiet > 0) EYEQ.quiet = +o.quiet; if (o && o.most > 0) EYEQ.most = +o.most; return { quiet: EYEQ.quiet, most: EYEQ.most }; },
    // asked from the laptop (L1), for tests: a headset's open ask, its last and whether the Re-align question shows (staff);
    // a page's asks sent (asks: { sent [{ to, how, n, t }], queue }), askSend(id, how, force: past this page's 10 s),
    // askUnchecked(), and the times shortened (askTimes: gap and wait on a headset, every, stagger and wait on a page)
    staff: () => ({ cur: SQ.cur && { n: SQ.cur.n, how: SQ.cur.how, q: SQ.cur.q, shown: !!SQ.cur.shown }, last: SQ.last && Object.assign({}, SQ.last), follow: SQ.follow, shown: staffShown(), mode: OV.eye ? OV.eye.mode || '' : '', lu: luOut() }),
    asks: () => ({ sent: SAP.log.slice(), queue: SAP.queue.slice(), unchecked: uncheckedIds() }),
    askSend: (id, how, force) => staffAsk(id, how, 'api', !!force), askUnchecked: () => askUnchecked(),
    askTimes: o => { if (o && o.gap >= 0) SQ.gap = +o.gap; if (o && o.wait > 0) { SQ.wait = +o.wait; SAP.wait = +o.wait; } if (o && o.every >= 0) SAP.every = +o.every; if (o && o.stagger > 0) SAP.gap = +o.stagger;
      return { gap: SQ.gap, wait: SQ.wait, every: SAP.every, stagger: SAP.gap }; },
    eyeHint,   // (the crosses lit, their beams and letters, and the arrows to them, while the check by eye asks)
    overlay: () => OV,   // for tests: the overlay's objects (panel, cards, rings and their icons, people)
    subtitles: { split: s => subSplit(s), state: () => SUB },   // for tests: how a line is cut into captions, and where the strip is
    // the caption on show now ({ text, id }: '' none), the headsets' subtitles' words: the page's subtitles in focus mode
    // (HOST.focus in index.html) show these
    caption: () => { const r = captionNow(performance.now()); return { text: r[0], id: r[1] }; },
    // a station's icon on its own (tools/icons.html, after HOST.lowpoly('*')): { g, lean, spin, mesh, see, halo, model: its
    // miniature's key ('' the fallback) }, posed with pose(yaw, lean, t in s)
    icon: key => { const I = makeIcon(key); I.pose = (yaw, lean, t) => poseIcon(I, yaw, lean, t); return I; },
    // a story is about to start (HOST.start): in a headset at its station, it takes the station's place and panel
    starting,
    // All stories circles: HOST.start asks allPick first (a person's story there is the circle's pick, for everyone at it);
    // any one's story picked by its id ('all': back to its cards), its switch; the shell's own kinds (their look); the
    // first headset's circle and a page's arc (tests turn both off: autoAll(false), or localStorage collabAutoAll = off)
    allPick: key => allPick(key), allPickAt, setAllSync, session: () => sesSt(), kinds: () => KINDS, autoAll: on => { if (on !== undefined) C.autoAll = !!on; return C.autoAll; },
    // Everyone into one story (developer mode): same() the room's key while it holds (null when off), sameSet(key) and
    // sameRelease() as the Debug tab's page and the dialog's row (false without developer mode or a room), sameOpen() that page
    same: () => sameKey(), sameSet: (key, o) => sameSet(key, o), sameRelease: () => sameRelease(), sameOpen: () => sameOpen(),
    // presenter mode (PR, developer mode, while one story holds): pres() the room's key with me (this device presents), here
    // (the presenter is in the room) and blocked (this headset's hands act on its own menu only) while it holds (null when
    // off); presSet(on, id) the switch (this device presenting, or id), presWho(id) hands it to someone in the room (both
    // false without developer mode or one story); presBlocked(); presOpen() the headset's page of who presents; sameSet(key,
    // { pres }) switches it with one story
    // the stories switched off at a room's All stories circles (AC, developer mode, in a room): storiesOff() the room's key ({ off,
    // by, at }, or null), storiesOffSet(key, off) one story off or on again, or storiesOffSet([keys]) the whole list (both false
    // without developer mode or a room), storiesOffAll() Show all, storiesOffList() every card a circle can show ({ key, title,
    // set }), storiesOffOpen() the headset's Debug page (in a menu already open: opening it shows a tab's first page); cardsOff() the Set this device leaves out now (index.html's HOST.menu
    // reads it: null outside such a room, and on a page at no All stories circle, soffAt)
    storiesOff: () => soffKey(), storiesOffSet: (key, off) => soffSet(key, off), storiesOffAll: () => soffSet([], false), storiesOffList: () => soffList(),
    storiesOffOpen: () => soffOpen(), cardsOff: () => SOFF.set,
    pres: () => { const P = presNow(); return P ? Object.assign({}, P.v, { me: P.id === C.id, here: !!member(P.id), blocked: presBlocked() }) : null; },
    presSet: (on, id) => presSet(on, id), presWho: id => presWho(id), presBlocked: () => presBlocked(), presOpen: () => { sameOpen(); if (PNL.page === 'same' && presNow()) PNL.page = 'pres'; },
    // everyone's settings back to the defaults (v328, developer mode, in a room): resetAsk() as the Debug tab's and the
    // dialog's button (the first press arms it: 'armed'; false without developer mode or a room), resetAll() at once,
    // freshSet(on) Defaults on joining, fresh() the room's switch (or null), defaults() this device back to the defaults
    // now (as a device that the reset reaches), defaultsList() what is reset ([{ what, keys }]: the docs say the same),
    // defaultsSkip() the two settings it never reaches ([{ key, why }]), defaultsState() for tests ({ headset, reached: the
    // reset reaches this device, last, due, base, armed, mine, link })
    // the room's join and leave sounds (v329, developer mode, in a room): hush() the room's key while they are off (or null),
    // hushSet(on) on: off for everyone (hushed), hushed() whether this device plays none now
    // a pick's clock held until the presser's copy has loaded (v329): held(id) its hold { by, at } or null; holdMs(ms, any)
    // for tests (30,000 and 3,000 ms by default)
    held: id => { const s = C.stById.get(id); return s ? holdOf(playOf(s)) : null; }, holdMs: (ms, any) => { if (Number.isFinite(ms)) PKH.ms = ms; if (Number.isFinite(any)) PKH.any = any; return Object.assign({}, PKH); },
    hush: () => hushKey(), hushSet: (on, why) => hushSet(on, why || 'api'), hushed: () => hushOn(),
    // Record every device (v330, developer mode, in a room): rec() the room's key while on (or null), recSet(on), recState()
    // for tests ({ on, code, at, why, pos, gap }), recGap(ms) the stagger for tests; handLog('on') keeps the hand logs'
    // sampling on (3 s), handLog() the two lines for the time since the last call ({ sent, drawn }, either null)
    rec: () => recKey(), recSet: (on, why) => recSet(on, why || 'api'), recState: () => ({ on: RECD.on, code: RECD.code, at: RECD.at, why: RECD.why, pos: RECD.pos, gap: RECD.gap }),
    recGap: ms => { if (Number.isFinite(ms) && ms >= 0) RECD.gap = ms; return RECD.gap; }, handLog: arg => handLog(arg),
    resetAsk: why => resetAsk(why || 'api'), resetAll: why => resetAll(why || 'api'), freshSet: (on, why) => freshSet(on, why || 'api'), fresh: () => freshKey(),
    defaults: why => settingsDefaults(why || 'reset'), defaultsList: () => SETTINGS_DEFAULTS.map(([what, keys]) => ({ what, keys: keys ? keys.split(' ') : [] })),
    defaultsSkip: () => SETTINGS_SKIP.map(([key, why]) => ({ key, why })),
    roomLink: () => link(),   // (the Shared dialog's Copy link)
    defaultsState: () => ({ headset: headsetDev(), reached: resetDev(), last: DEF.last, due: DEF.due, base: DEF.base, armed: resetArmed(), mine: freshMine(freshKey()), link: DEF.link, held: DEF.held, top: DEF.top.get(C.code) || 0, now: Math.round(now()) }),
    debug(on) { DEBUG = !!on; put('collabDebug', on ? '1' : null); },
    // links: #s=XYZ joins room XYZ (&relay=wss://host:port when the relay is elsewhere; &peer=host[:port][/path] another
    // introduction server for peer to peer, &peer=off none); #net=<word> pretends a network (tests, no relay); #debug logs to
    // the console. With no room in the link, a room used on this network in the last week is joined again by itself
    boot(hp) {
      // (R1, tools/bench/SPEC.md 32.3: first of all, with or without bench.js, bench mode or developer mode, every bench room's
      // copy and marker go but the one whose rejoin after its job's reload is due; a worn headset never meets one)
      { const g = benchSweep(); if (g.length) log('boot: bench rooms forgotten', { count: g.length }); }
      if (hp.has('debug')) DEBUG = true;
      if (reloadBack()) return;   // (back from Update the room with the old release: once more before anything joins)
      if (hp.has('camera')) { if (DEV === 'screen') PC.link = true; else CAM.link = true; }   // (camera mode's link: one big button, Start the camera; a computer's, the preview camera's)
      if (hp.has('output') && DEV === 'screen') OUT.link = true;   // (the output page's link: MIDI and OSC; a phone's or a headset's: ignored)
      if (hp.get('relay')) setRelay(hp.get('relay'), 'link');
      if (hp.has('peer')) setPeer(hp.get('peer'), 'link');
      if (hp.has('net')) pretendNet(hp.get('net'));   // (a pretend network, for tests: #net=<word>, off)
      const code = (hp.get('s') || '').toUpperCase();
      // (v328: #s=XYZ&fresh, the headset that opens it starts from the defaults as it joins that room, once: defStep)
      if (hp.has('fresh') && /^[A-Z]{3}$/.test(code)) { DEF.link = code; log('boot: defaults on joining', { code }); }
      // no room in the link: a room this device used on this network in the last week is joined again by itself
      if (!/^[A-Z]{3}$/.test(code)) { if (localRooms().some(r => Date.now() - r.at < WEEK)) detect().then(() => netAgain('load')); return; }
      log('boot', { code });
      // (no relay known: peer to peer, else the room on this device, as last kept here; it goes to a relay once one is entered)
      detect().then(() => {
        // (v239: bench mode on, or about to be: the address's room is not joined, and bench.js says so)
        // (R1: the bench room allowed is joined by its address too, as after a reload in it; any other bench room never)
        if (benchBars(code) || (benchIs(code) && !benchOk(code))) { C.benchSkip = code; log('boot: bench mode, room not joined', { code }); if (HOST.curKey || HOST.picking) HOST.setUrl(HOST.picking); return; }
        if (join(code)) C.joinHow = 'link';
        if (CAM.link) { camShow(); return; }   // (camera mode's link: its own page, no dialog)
        // (the preview camera's link, &camera on a computer: its own page, Start; a reload of that address, by hand, a new
        // release or Update the room: it starts by itself. v161: only the address says so, never the tab's memory, so a
        // plain #s=XYZ reloads as a plain page)
        if (DEV === 'screen' && PC.link) { if (navReload()) pcResume(code); else pcShow(); return; }   // (a link opened afresh: its page, Start)
        // (the output page's link, &output, also a reload while it ran: it starts by itself once the room is open)
        if (DEV === 'screen' && OUT.link) { outResume(code, 'link'); return; }
        if (!HOST.session && !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent)) setTimeout(() => { if (C.code && !C.follow) dialog(true); }, 600);
      });
    },
    // Update the room (v136): the switch (two presses: ask; now: the order at once), what it says; and for tests an order
    // heard as from the room, where it stands, what would reload instead of reloading (fn(order, why)), and a fresh start
    roomReload: { ask: why => reloadAsk(why || 'api'), now: why => roomUpdate(why || 'api'), armed: () => reloadArmed(), label: () => reloadLabel(), can: () => reloadCan() },
    reloadIn: (v, by) => reloadIn(v, by || ''),
    reloadState: () => ({ armed: reloadArmed(), busy: RL.busy, pend: RL.pend, mine: RL.mine, back: RL.back, keep: RL.keep, note: RL.note, roomVer: C.roomVer, older: C.olderAt > 0, status: C.status, seen: seenGet(), caps: C.caps }),
    reloadTest: fn => { RL.test = typeof fn === 'function' ? fn : null; },
    reloadClear: () => { RL.at = 0; RL.pend = null; RL.arm = 0; sesPut('roomReloadSeen', null); },
    format: FORMAT,
    internals: () => C,
    smooth: () => ({ SMOOTH, BUF, RT }),   // (for tests: others' moves, smoothed)
    // camera mode (a phone filming the room in AR): whether this device is in it now (other parts of the shell guard on it),
    // where it stands for tests ({ on, lined, follow, station, hidden, panels, people, ... }), offered here, and started (within
    // a tap, as Enter AR is)
    cameraMode: () => CAM.on, camera: () => camState(), cameraOffered: () => camOffered(), cameraStart: why => camStart(why || 'api'),
    // the desktop preview camera (a computer's screen showing the room from one fixed spot): offered here, started, stopped,
    // where it stands for tests ({ on, pose, key, def, edit, idle, follow, station, cam: the three.js camera's pose and field
    // of view, canvas, quiet, ... }); its place (the room's key pcam, read: { p, q, fov, ts, by } or null), written ({ p, q,
    // fov }: false with no room or in camera mode), and from a headset, the next trigger press (place(true); false: stop)
    previewOn: () => CAM.pc, previewOffered: () => pcOffered(), previewStart: why => pcStart(why || 'api'), previewStop: () => pcStop('api'), preview: () => pcState(),
    pcam: () => pcamVal(), setPcam: (P, why) => pcamWrite(P, why || 'api'), pcamPlace: on => pcamPlace(on !== false), pcamPlacing: () => PCP.on,
    // the output page (MIDI and OSC, output.js: HOST.out): whether this page runs as it, offered here (the dialog's button),
    // started (a promise: true when it runs) and stopped; output.js's own: outMark(on) (its hello and presence), osc(msgs)
    // (to the relay's UDP targets: false off a relay or not open), oscCfg({ trk }) (the trackers as OSC by the relay),
    // oscPing() (what the relay's /api/ping says of OSC, or null), persons() (the people in a headset: [{ id, name, color,
    // kind, st, body }]; people() stays the presence Map). For tests: presIn(id, v) a presence as if heard from member id
    outOn: () => OUT.on, outOffered: () => outOffered(), outStart: why => outStart(why || 'api'), outStop: why => outStop(why || 'api'), outMark: on => outMark(on),
    osc: msgs => osc(msgs), oscCfg: o => oscCfg(o), oscPing: () => oscPing(), persons: () => persons(),
    sndCan: () => sndCan(), sndWhy: () => sndWhy(), sndStart: (cfg, kbps) => sndStart(cfg, kbps), sndStop: () => sndStop(), sndSend: (seq, at, ch, bytes) => sndSend(seq, at, ch, bytes),
    // Talk (v178, docs/agents/shared-rooms.md "Talk"): this device's side ("talk: shared"; talkSend and talkGate for
    // tests: "talk: sending") and the others ("talk: hearing"; talkIn, talkFx and talkTest for tests)
    talkMic: () => talkMic(), setTalk: (on, why) => setTalk(on, why || 'api'), setTalkMic: (on, why) => setTalkMic(on, why || 'api'), talkLacks: () => talkLacks(),
    talkSend: (seq, at, fl, bytes) => talkSend(seq, at, fl, bytes), talkGate: x => talkGate(x),
    talkState: () => talkState(), talkLine: s => talkLine(s), talkIn: buf => talkIn(buf), talkFx: v => talkFx(v), talkTest: on => talkTest(on),
    presIn: (id, v) => onFx({ t: 'fx', k: 'p.' + id, v, by: id }),
    // the room's live sound, heard here (v162: "live sound: hearing"); liveIn and liveFx for tests
    liveSound: () => liveSound(), liveMode: () => LV.mode, setLiveMode: m => setLiveMode(m), liveNode: () => liveNode(),
    liveClaim: owner => liveClaim(owner), liveRelease: owner => liveRelease(owner), liveIn: buf => liveIn(buf), liveFx: v => liveFx(v),
    // a phone's AR session (v125): its menu button and sheet ({ ar, shown, overlaid, button, open, sheet, menu, rect, rows }),
    // and the sheet opened or closed as the button does (tests)
    phone: () => phState(), phoneSheet: on => { PH.open = !!on && phShown(); PH.sig = ''; phStep(); return PH.open; },
  };
  // the developer notebook's link (extras/notebook/notes.js, a developer tool of the extras' slot since the developer tools as
  // folders, plan row MR, row 10: extra.json's link 'notes'): the relay, notices, sounds, the log, the room and what a press
  // hit. The slot hands it over, once: as the notebook comes when this link is here, else in HOST.extras.link below
  HOST.notesLink = {
    relayFind: () => relayFind(), relaySaw: (b, st, sent, j) => relaySaw(b, st, sent, j), notice: (t, x, ms) => notice(t, x, ms), sfx: n => sfx(n, null),
    log: (e, o) => log(e, o), name: () => C.name, room: () => noteRoom(), pinHit: i => recHit(i), fps: () => FPS.v || 0,
    pulse: (src, v, ms) => pulse(src, v, ms),
  };
  // the extras (HOST.extras: each gets this link with send for its own effects' key, x.<key>) and the shell's modules are
  // linked in: the relay's clock and render time, who we are, the room's frame (room coordinates -> the renderer's space,
  // while a headset here is lined up), notices, presenter mode's hold on this headset
  const LINK = {
    now, rt: () => (C.code && RT.at ? RT.t : now() - SMOOTH.DELAY), id: () => C.id, name: () => C.name, colour: () => C.color, member: id => member(id) || null,
    code: () => C.code || '', room: () => !!(C.code && R.session && R.aligned), roomM: () => R.m,
    xsend: (key, v) => (C.code && !CAM.on && /^[a-z][a-z0-9-]{1,30}$/.test(key) ? fx('x.' + key, v) : false), notice: (t, x, ms) => notice(t, x, ms), log: (e, o) => log(e, o),
    camera: () => CAM.on, phone: () => phoneDev(), changed: () => changed(), pres: () => presBlocked(), presSay: () => presSay(-1),
    // (v304: takes.js opens the menu at a take's Keep or Drop; v405: chooser.js closes one that is open as it opens)
    menu: (on, why) => { if (on || PNL.open) menuOpen(!!on, why || 'takes'); },
  };
  if (HOST.extras) HOST.extras.link(LINK);
  // (the same link for the shell's modules loaded later, on demand: the VR goggles' flight.js, v197)
  HOST.shellLink = LINK;
})();
