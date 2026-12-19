// ------------------------------------------------------------- what a headset session asks for --
// Every story asks with HOST.xr.features(mode). AR asks for everything a room needs (anchors, the room scan for the
// robot gang, the shared space); VR only for what VR uses: a Quest 3 left VR for its home at once with the full list
// (October 2026; AR fine there, VR fine on a Pico). A VR session that closes by itself within 10 s, or whose page goes
// with it, makes the next one ask for less (kept as `xrSteps` in localStorage; back to the start in another browser
// version); a session the page ends itself after its first 1.5 s is not counted (v176). Sound check shows what VR asks for. Sharp text's
// 'layers' (v175) is the first thing dropped: two VR sessions in a row that were granted it and closed by themselves
// make the next ones ask without it (noLayers, v202: one was enough until then, and it held for AR too, so a single
// reload in VR's first 10 s took sharp text from every later session, VR and AR: the owner's note of 25 November
// 2026), before the list gets shorter; VR's layers only (AR's own ladder below drops them with its first step); Sharp text
// set again on the Settings tab tries them again.
// AR has its own ladder (v249; a Pico 4's AR started, then closed): a headset's AR session (not a phone's or camera
// mode's, which ask with extras) that closes by itself within 10 s, by the same rules, makes the next AR ask for less:
// no depth, room scan, shared space or layers, then local-floor and hand-tracking, then local-floor, then nothing (X.ar).
// Sharp text set again by hand also puts AR back at the start (layersAgain), so one early close on a Quest 3 (its Meta
// button, a page gone without a pagehide) does not keep occlusion and the shared space from it for good.
// v327 (the owner, 8 December 2026: "real world occlusion was not working for me, even after a restart": a Quest 3 left
// through its Meta menu 4.7 s after entering AR, and every later AR asked for no depth): such a close is a strike
// (arFail), and only the second in a row steps AR down, as two VR sessions with layers drop them; one that lasts its
// 10 s clears the count. A session blurred or hidden (its visibilitychange) for at least 0.5 s before it ended is the
// person's own leaving through the headset's menu (the owner's: blurred 2.1 s before its end): it changes nothing (arHid
// keeps it for a page that goes with it). A step stored before v327 is forgotten once (av: 2). While AR asks for less,
// occlusion.js's note says so and the menu's Real world hides row asks for everything again (arAgain), keeping its mode.
// On any Quest (Quest Browser: 1, 2, Pro, 3, 3S) AR's ladder never steps (the owner, 8 December 2026: "if that was only
// for pico lets just not do it for quest?"; on the owner's Quest 3 it fired only on the owner's own quick exits, and the
// full list was granted with depth every frame): an early close counts nothing there, a stored step or strike is cleared
// on load, AR always asks for everything with depth. A Quest 2 or 1 has no depth sensing ("if it works it works"): it is
// simply not granted. VR's ladder is the same on every headset.
HOST.xr = (function () {
  const AR = [['local-floor', 'hand-tracking', 'anchors', 'plane-detection', 'mesh-detection', 'shared'], ['local-floor', 'hand-tracking', 'anchors'], ['local-floor', 'hand-tracking'], ['local-floor'], []];
  const VR = [['local-floor', 'hand-tracking', 'anchors'], ['local-floor', 'hand-tracking'], ['local-floor'], []];
  const KEY = 'xrSteps', ua = navigator.userAgent, SOON = 10000, BLUR = 500, quest = /OculusBrowser|Quest/.test(ua);
  const fresh = () => ({ ua, vr: 0, open: 0, note: '', lay: 0, noLayers: 0, layFail: 0, lv: 2, ar: 0, arOpen: 0, arNote: '', arFail: 0, arHid: 0, av: 2 });
  let X = fresh(), asked = '', plain = false, cur = null, last = null, reqErr = null, endMine = null;   // (endMine: a session the page ends itself whenever it ends, HOST.xr.endOwn)
  const save = () => HOST.settings.put(KEY, JSON.stringify(X));   // (remembered, not a setting: HOST.settings's raw store)
  try {
    const v = JSON.parse(HOST.settings.raw(KEY) || 'null');
    if (v && v.ua === ua) {
      X = Object.assign(fresh(), v);
      // (v202: a drop of the layers stored before is forgotten once: one close was enough then, and AR lost them too)
      if (v.lv !== 2) { if (X.noLayers && !X.vr) X.note = ''; X.noLayers = 0; X.layFail = 0; X.lv = 2; save(); }
      // (v327: an AR step stored before is forgotten once: one early close was enough then, leaving through the menu too)
      if (v.av !== 2) { X.ar = 0; X.arNote = ''; X.arFail = 0; X.av = 2; save(); }
      // (on a Quest AR's ladder never steps, the owner's word above: what an earlier release kept there is cleared)
      if (quest && (X.ar || X.arFail || X.arOpen || X.arHid || X.arNote)) { X.ar = 0; X.arNote = ''; X.arFail = 0; X.arOpen = 0; X.arHid = 0; save(); }
    }
  } catch (e) { /* none */ }
  const log = (ev, o) => { try { if (HOST.collab && HOST.collab.log) HOST.collab.log(ev, o); } catch (e) { /* no log */ } };
  const down = why => {
    if (X.lay && !X.noLayers) {   // (the layers first: once more, then not until asked for again)
      X.layFail = (X.layFail || 0) + 1; X.lay = 0; X.open = 0;
      if (X.layFail >= 2) { X.noLayers = 1; X.note = why + '; no layers in VR next time'; console.warn('VR asks for no layers next time:', why); }
      else { X.note = why + '; layers asked for once more'; console.warn('VR asks for layers once more:', why); }
      save(); return;
    }
    if (X.vr < VR.length - 1) X.vr++; X.note = why; X.open = 0; save(); console.warn('VR asks for less next time:', why, VR[X.vr]);
  };
  const arDown = why => { if (X.ar < AR.length - 1) X.ar++; X.arNote = why; X.arOpen = 0; X.arHid = 0; X.arFail = 0; save(); console.warn('AR asks for less next time:', why, AR[X.ar]); };
  // (v327) an AR session that closed by itself early is a strike; the second in a row steps AR down (each step two)
  const arStrike = why => {
    X.arFail = (X.arFail || 0) + 1;
    if (X.arFail >= 2) { arDown(why); return; }
    X.arOpen = 0; X.arHid = 0; save(); console.warn('AR asks for the same once more:', why);
  };
  // what a session of this mode asks for: the ladder's (VR) or AR's list, and 'layers' while Sharp text wants them
  const wanted = mode => { const vr = mode === 'immersive-vr', f = (vr ? VR[X.vr] : AR[X.ar]).slice(); if (!(vr ? X.noLayers : X.ar) && HOST.xr.sharpAsk && HOST.xr.sharpAsk()) f.push('layers'); return f; };
  // a VR session still young when its page last went without a pagehide: the tab went down with it
  if (X.open) down('the last VR session went down with its page');
  // (v327: one hidden by the headset's menu for 0.5 s first, arHid, was the person's own leaving: nothing counted)
  if (X.arOpen) { if (X.arHid) { X.arOpen = 0; X.arHid = 0; save(); } else arStrike('the last AR session went down with its page'); }
  addEventListener('pagehide', () => { if (X.open || X.arOpen) { X.open = 0; X.arOpen = 0; X.arHid = 0; save(); } });
  function watch(s) {
    if (!s || s === cur) return;   // a story taking over a running session sets it again
    cur = s;
    // (a new session's refresh rate, resolution and automatic quality come first: 05b-frame-rate-and-quality.js wraps watch)
    const mode = asked, ar = mode === 'immersive-ar' && plain && !quest; asked = ''; plain = false;   // (a Quest's AR: never counted)
    if (mode !== 'immersive-vr' && !ar) return;
    const t0 = performance.now();
    if (ar) {   // (a headset's AR: its own ladder, AR's step only)
      X.arOpen = 1; X.arHid = 0; save();
      const okA = setTimeout(() => { if (X.arOpen) { X.arOpen = 0; X.arHid = 0; X.arFail = 0; save(); } }, SOON);   // (one that lasted: the strikes start again, v327)
      let mineA = false, blurAt = 0, hidT = 0;
      const endA = s.end;
      if (typeof endA === 'function') s.end = function () { if (performance.now() - t0 > 1500 || endMine === s) mineA = true; return endA.apply(s, arguments); };
      // (v327) blurred or hidden by the headset's own menu: since when, kept as arHid once it has lasted BLUR (a page that
      // goes with the session is then no strike either); visible again, forgotten
      const vis = () => {
        if (s.visibilityState === 'visible') { blurAt = 0; clearTimeout(hidT); if (X.arHid) { X.arHid = 0; save(); } return; }
        if (blurAt) return;
        blurAt = performance.now();
        hidT = setTimeout(() => { if (X.arOpen && blurAt) { X.arHid = 1; save(); } }, BLUR);
      };
      { const q = HOST.quiet; HOST.quiet = true; try { s.addEventListener('visibilitychange', vis); } catch (e) { /* a session without events */ } finally { HOST.quiet = q; } }
      s.addEventListener('end', () => {
        clearTimeout(okA); clearTimeout(hidT);
        const t = performance.now() - t0, left = !!blurAt && performance.now() - blurAt >= BLUR;   // (left through the headset's menu: not counted)
        if (X.arOpen && t < SOON && !mineA && !left) arStrike('AR closed by itself after ' + (t / 1000).toFixed(1) + ' s');
        else if (X.arOpen || X.arHid) { X.arOpen = 0; X.arHid = 0; save(); }
      });
      return;
    }
    let lay = false;
    try { lay = Array.from(s.enabledFeatures || []).includes('layers'); } catch (e) { /* none */ }
    X.open = 1; X.lay = lay ? 1 : 0; save();   // (the layers this VR session was granted: the ladder drops them first)
    const ok = setTimeout(() => { if (X.open) { X.open = 0; if (lay) X.layFail = 0; save(); } }, SOON);   // (a session with layers that lasted: the count starts again)
    // (v176: a session the page ends itself after its first 1.5 s, an exit button or a story's own end, is not one that
    // closed by itself: only the others step the ladder down, so leaving VR within 10 s on purpose drops nothing; a story
    // that could not start the headset view ends it at once, and that still counts)
    let mine = false;
    const end0 = s.end;
    if (typeof end0 === 'function') s.end = function () { if (performance.now() - t0 > 1500 || endMine === s) mine = true; return end0.apply(s, arguments); };
    s.addEventListener('end', () => {
      clearTimeout(ok);
      const t = performance.now() - t0;
      if (X.open && t < SOON && !mine) down('VR closed by itself after ' + (t / 1000).toFixed(1) + ' s');
      else if (X.open) { X.open = 0; save(); }
    });
  }
  // The session itself (every story's xrStart): VR with its features as ever; AR also asks for depth sensing (real-world
  // occlusion, occlusion.js: GPU first, the formats a Quest 3 gave first, the depth seen from the eye itself), with the
  // room test's ladder: a TypeError naming a value (a browser that does not know 'unsigned-short') asks again without it,
  // any other refusal asks again without depth at all. extra ({ features, init }): what camera mode (shared.js) asks for too,
  // on every rung (hit-test and dom-overlay, with the overlay's root). With extra.drop (a phone's menu button, shared.js),
  // what extra asks for is optional: a refusal that is not about a value, nor the person's or the browser's own
  // (NotAllowedError, SecurityError: thrown at once), asks again without it, depth kept, straight after the failed request,
  // as every rung here (a tap's activation lasts only a few seconds); extra.onDrop(e) hears it
  const DEPTH = { usage: ['gpu-optimized', 'cpu-optimized'], formats: ['unsigned-short', 'luminance-alpha', 'float32'] };
  // (v174: with Sharp text on, the session also asks for WebXR layers, and gets its quad layers ready before a story
  // gives the session to three.js: HOST.xr.sharpPrep, below)
  async function request(mode, extra) {
    if (HOST.mods) HOST.mods.xr();   // (real-world occlusion and the extras on their way while the session is asked for, if not here yet)
    last = null;
    let s;
    // (v232: a refusal kept, so the headset bench's Enter AR can say why: bench.js, HOST.xr.reqErr)
    try { s = await ask(mode, extra); } catch (e) { asked = ''; plain = false; reqErr = { at: Date.now(), mode, msg: String(e && e.message || e).slice(0, 200) }; throw e; }   // (a refusal leaves no mode for the next session to be counted as)
    // (v202: what the session was asked for and what it got, in every note's log: why a session has no layers)
    try { log('xr session', { mode, asked: last || [], got: Array.from(s.enabledFeatures || []), dropped: mode === 'immersive-vr' ? (X.noLayers ? X.note : '') : X.ar ? X.arNote : '' }); } catch (e) { /* only told */ }
    if (HOST.xr.sharpPrep) try { await HOST.xr.sharpPrep(s); } catch (e) { console.warn('Sharp text was not prepared:', e); }
    try { if (HOST.live && HOST.live.unkeep) HOST.live.unkeep('link'); } catch (e) { /* only a kept place */ }   // (back in a headset: a link's kept place is done with, v297)
    // (v273) the address and the title that waited for the session's end (HOST.setUrl), once the story or the shell has
    // put the page back; nothing when something wrote them since (the page's Stories screen opening: HOST.urlLater null)
    { const q = HOST.quiet; HOST.quiet = true; try { s.addEventListener('end', () => setTimeout(() => { if (!HOST.session && HOST.urlLater !== null) HOST.setUrl(HOST.urlLater); }, 0)); } finally { HOST.quiet = q; } }
    return s;
  }
  async function ask(mode, extra) {
    const base = wanted(mode);
    let feats = base.concat((extra && extra.features) || []), more = (extra && extra.init) || {};
    asked = mode; plain = !extra;   // (a headset's own request: only these step AR's ladder)
    if (mode !== 'immersive-ar') return send(mode, { optionalFeatures: feats });
    const drop = !!(extra && extra.drop), own = e => !!e && /^(NotAllowedError|SecurityError)$/.test(e.name);
    let usage = X.ar ? [] : DEPTH.usage.slice(), formats = DEPTH.formats.slice();   // (no depth once AR's ladder has stepped down)
    for (let k = 0; k < 8 && usage.length && formats.length; k++) {
      const init = Object.assign({ optionalFeatures: feats.concat('depth-sensing'), depthSensing: { usagePreference: usage, dataFormatPreference: formats, matchDepthView: true } }, more);
      try { return await send(mode, init); } catch (e) {
        const named = v => e && e.name === 'TypeError' && String(e.message || '').includes("'" + v + "'");
        const u = usage.filter(v => !named(v)), f = formats.filter(v => !named(v));
        if (u.length === usage.length && f.length === formats.length) {   // (not about a value)
          if (drop && own(e)) throw e;
          if (drop && more !== null) {   // (the optional extras first, at once; then without depth)
            feats = base; more = null;
            try { if (extra.onDrop) extra.onDrop(e); } catch (e2) { /* only told */ }
            continue;
          }
          break;
        }
        console.warn('AR asks again without ' + usage.concat(formats).filter(v => named(v)).join(', ') + ':', e.message);
        usage = u; formats = f;
      }
    }
    asked = mode; plain = !extra;
    return send(mode, Object.assign({ optionalFeatures: feats }, more || {}));
  }
  const send = (mode, init) => { last = (init.optionalFeatures || []).slice(); return navigator.xr.requestSession(mode, init); };
  return {
    features(mode) { asked = mode; return wanted(mode); },
    request, watch,
    reqErr: () => reqErr,
    // (v297) the page ends this session itself, at any age: never counted as one that closed by itself (HOST.link)
    endOwn(s) { if (!s) return; endMine = s; return s.end(); },
    line: () => 'VR asks for: ' + (wanted('immersive-vr').join(', ') || 'nothing extra') + (X.vr || X.noLayers ? ' (less than at first: ' + X.note + ')' : '') +
      (X.ar ? '. AR asks for: ' + (wanted('immersive-ar').join(', ') || 'nothing extra') + ' (less than at first: ' + X.arNote + ')' : ''),
    // Sharp text's layers dropped after a VR session that closed by itself (the why), and tried again (setSharp)
    layersDropped: () => (X.noLayers ? X.note : ''),
    layersAgain() { if (X.noLayers || X.layFail || X.ar || X.arFail) { X.noLayers = 0; X.layFail = 0; X.ar = 0; X.arNote = ''; X.arFail = 0; save(); } },   // (AR's ladder back at the start too)
    // (v327) why AR asks for less than at first ('' at the start: occlusion.js's note and Debug line say it), and AR's
    // ladder back at the start alone (the menu's Real world hides row)
    arLess: () => (X.ar ? X.arNote || 'a session closed early' : ''),
    arAgain() { if (X.ar || X.arFail || X.arNote) { X.ar = 0; X.arNote = ''; X.arFail = 0; save(); } },
  };
})();
