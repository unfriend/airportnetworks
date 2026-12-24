// ------------------------------------------------------------- the look and the narration in a headset --
// (added to HOST.xr, made in 05-headset-session.js: the labels, cards, free moving, subtitles, sound effects, narration,
// the frame-rate read-out and my body, each a setting of HOST.settings)
Object.assign(HOST.xr, (function () {
  // Four settings for every story in the headset (the menu's Labels, Cards, Moving and Subtitles rows). Labels, the small
  // labels inside the scenes: 'face' (on top: sprites turned to you, drawn over everything; the default), 'fixed' (in 3D:
  // upright signs in the scene, turned to you and hidden by what stands in front of them) or 'hidden'. Cards, the larger
  // ones (the story's text panel and its play and pause bar, the station cards over the circles, people's name tags), in
  // the same three ways: 'fixed' (in 3D, standing in the scene; the default), 'face' (on top) or 'hidden' (no story panel,
  // no station card, no name tag; the menu's Story tab still plays). The two are independent (the owner, 30 October
  // 2026: "an independent switch for the small labels ... and one for the larger ones like the play pause cards"); the Stories
  // screen, the menu, its clock, the notices and the subtitles stay on top in every mode, so a setting can be changed back.
  // Free moving on (the grip holds what it takes like a real object, turning it with the hand) or off (it moves things but
  // they keep facing you); subtitles on (the narration's words in a strip low in your view, drawn by shared.js from the
  // story's caption hook) or off, the default. One setting each for the whole system: in a shared room the room's, for
  // everyone in it (shared.js, key look), else this device's own (xrLabels2, xrCards, xrFree; the labels under a new key,
  // so every device starts once on the new defaults), which keeps a room's last value after leaving it. Subtitles (v215;
  // the owner, 26 November 2026: "make subtitles per headset", "add a room default for subtitles too"): outside a room this
  // device's own (xrSubs, #subs=on|off); in a room the room's default (look's subs) unless this headset chose its own
  // there (shared.js, SUBO: never sent or stored, gone on rejoining and when the default changes). Stories
  // read labels(), cards() and free() every frame and put sig() in their panels' signatures.
  // #labels=face|fixed|hidden, #cards=face|fixed|hidden, #free=on|off and #subs=on|off in a link set them.
  // Two sound switches go the same way, for pages and headsets alike (the owner, 30 October 2026: "a switch for sound
  // effects and one for narration, both global in the clock menu and the shared menu on the desktop"): sfx() (the sound
  // effects, sfx.js; this device's own is sfxOn) and voice() (the narration: off, it is silent on both engines and the
  // story runs on its own clock, as when muted; the effects and subtitles go on; this device's own is narrationOn2). The
  // effects are on unless turned off, the narration off until it is turned on (v404; the owner, 24 December 2026: "please put
  // narration sounds to default off everywhere"; on a page the bar's Narration button beside Sound: HOST.audio); a room that
  // never wrote one leaves it to each device; #sfx=on|off and #voice=on|off in a link.
  // The Sound button (the bar's) stays this device's quick mute of everything, and the effects' volume this device's own.
  // The narration in a headset session (v124; the owner, 8 November 2026: "in ar and vr default to sounds but no
  // narration", "narration in headsets should stay on when its turned on once but should also have a global setting where
  // i can turn it off or on for every headset in the room at once (each headset could still turn it on or off
  // individually and this would then reset once the headset goes into the lobby"): its own value (xvoice, kept as
  // xrNarration2), off until it is turned on there (the menu's Narration row, the story panel's button), and remembered;
  // in a room the room's (look's voice, once written) unless this headset changed its own there: an override for that
  // room ({ code, vg, on }, xrNarrRoom), never written to the room, dropped when the room's vg moves on (a press of
  // Narration for everyone: the menu's On for all / Off for all, the page's Shared dialog), when this headset goes to Back
  // to the lobby (voiceDrop, from shared.js) and when it leaves the room. Pages keep narrationOn2 and, in a room, the room's
  // (OWN0: the defaults, also what the room's settings reset puts back: defaults() below, v328)
  // (the defs: this device's own values; in a room the room's look shows over labels, cards, free moving and the sound
  // effects, and its default over the subtitles and the narration; the effects on by default, only a device that turned them
  // off keeps them off; the narration off by default, on a page and in a headset session, only a device that turned it on
  // keeps it on)
  const S = HOST.settings, LABELS = ['face', 'fixed', 'hidden'];
  const ownSet = (k, ok) => v => { if (!ok(v)) return; own[k] = v; keepOwn(); }, isL = v => LABELS.includes(v), isB = v => typeof v === 'boolean';
  S.def({ key: 'labels', store: 'xrLabels2', def: 'face', kind: 'pick', values: ['face', 'fixed', 'hidden'], scope: 'room', link: 'labels', get: () => own.labels, set: ownSet('labels', isL) });
  S.def({ key: 'cards', store: 'xrCards', def: 'fixed', kind: 'pick', values: ['face', 'fixed', 'hidden'], scope: 'room', link: 'cards', get: () => own.cards, set: ownSet('cards', isL) });
  S.def({ key: 'free', store: 'xrFree', def: true, kind: 'bool', on: 'on', off: 'off', scope: 'room', link: 'free', get: () => own.free, set: ownSet('free', isB) });
  S.def({ key: 'subs', store: 'xrSubs', def: false, kind: 'bool', on: 'on', off: 'off', scope: 'ownOverRoom', link: 'subs', get: () => own.subs, set: ownSet('subs', isB) });
  S.def({ key: 'sfx', store: 'sfxOn', def: true, kind: 'bool', on: 'on', off: 'off', scope: 'room', link: 'sfx', get: () => own.sfx, set: ownSet('sfx', isB) });
  S.def({ key: 'voice', store: 'narrationOn2', def: false, kind: 'bool', on: 'on', off: 'off', scope: 'ownOverRoom', link: 'voice', get: () => own.voice, set: ownSet('voice', isB) });
  S.def({ key: 'xvoice', store: 'xrNarration2', def: false, kind: 'bool', on: 'on', off: 'off', scope: 'ownOverRoom', link: 'voice', get: () => own.xvoice, set: ownSet('xvoice', isB) });
  // (their old names, until v403: keepOwn below had written the old default, on, on devices whose person never chose it, so
  // every device starts once on the new one)
  S.put('narrationOn', null); S.put('xrNarration', null);
  // (this headset's narration chosen in a room, { code, vg, on }: kept until the room's vg moves on or it leaves)
  S.def({ key: 'narrRoom', store: 'xrNarrRoom', def: null, kind: 'json', scope: 'ownOverRoom',
    parse: w => { const o = JSON.parse(w); return o && typeof o.code === 'string' && typeof o.on === 'boolean' && Number.isFinite(o.vg) ? { code: o.code, vg: o.vg, on: o.on } : null; },
    get: () => (ovr ? Object.assign({}, ovr) : null), set: v => { ovr = v && typeof v.code === 'string' && typeof v.on === 'boolean' && Number.isFinite(v.vg) ? { code: v.code, vg: v.vg, on: v.on } : null; keepOvr(); } });
  const OWN0 = {}, own = {};
  for (const k of ['labels', 'cards', 'free', 'subs', 'sfx', 'voice', 'xvoice']) { OWN0[k] = S.byDefault(k); own[k] = S.load(k); }
  let ovr = S.load('narrRoom');
  // The frame-rate read-out (the menu's Frame rate row; the owner, 5 November 2026): this headset's own, never a room's,
  // off by default, kept as xrFps; #fps=on|off in a link. While on, in a headset session, the shell draws a small read-out
  // low in the view (shared.js, drawFps) with the frame rate and HOST.perf's counts of the story's frame
  S.def({ key: 'fps', store: 'xrFps', def: false, kind: 'bool', on: 'on', off: 'off', link: 'fps', get: () => fps, set: v => HOST.xr.setFps(v) });
  let fps = S.load('fps');
  // My body (v164; the owner, 18 November 2026: your own legs when you look down, "off by default"): your own body drawn
  // from your head and controllers in VR (shared.js's people's bodies, bodies.js), never sent. This headset's own, never a
  // room's and not in sig(): xrBody, off by default, #body=on|off in a link
  S.def({ key: 'body', store: 'xrBody', def: false, kind: 'bool', on: 'on', off: 'off', link: 'body', get: () => body, set: v => HOST.xr.setBody(v) });
  let body = S.load('body');
  const keepOwn = () => { for (const k of Object.keys(OWN0)) S.save(k, own[k]); };
  const keepOvr = () => S.save('narrRoom', ovr);
  // in a shared room the room's ({ labels, cards, free, subs, sfx, voice }), else null
  const room = () => (HOST.collab && HOST.collab.lookKept ? HOST.collab.lookKept() : HOST.collab && HOST.collab.look ? HOST.collab.look() : null);   // (as last known while the room is away a moment)
  // subtitles now: outside a room this device's own; in a room this headset's own choice there, else the room's default
  function subsNow() {
    const L = room();
    if (!L) return !!own.subs;
    const o = HOST.collab.subsOwn ? HOST.collab.subsOwn() : null;
    return o === null || o === undefined ? !!L.subs : !!o;
  }
  const look = () => room() || own;
  function setLook(o) {
    if (HOST.collab && HOST.collab.setLook && HOST.collab.setLook(o)) return;   // in a room: written for everyone there
    Object.assign(own, o); keepOwn();
  }
  // the narration: this headset's override in the room L (or null: none, or one for another room, or one the room's vg has
  // moved past, which is dropped: a press for everyone since), and what decides it now ('room', 'own' or 'mine': the
  // override; on a page 'room' or 'own')
  function override(L) {
    if (!ovr || !L || !L.code) return null;
    if (ovr.code !== L.code || ovr.vg !== (L.vg || 0)) { ovr = null; keepOvr(); return null; }
    return ovr;
  }
  function voiceWhy() {
    const L = room();
    if (!HOST.inXR()) return L && L.vset ? 'room' : 'own';
    if (L && override(L)) return 'mine';
    return L && L.vset ? 'room' : 'own';
  }
  function voice() {
    const why = voiceWhy(), L = room();
    if (!HOST.inXR()) return look().voice !== false;
    return why === 'mine' ? ovr.on : why === 'room' ? L.voice !== false : own.xvoice;
  }
  // this device's own narration (the menu's Narration row, the story panel's button, Sound check): in a headset session
  // its own (outside a room) or its override for this room; on a page in a room the room's, for everyone (a page follows
  // the room's narration, so its press is the room's), else narrationOn2
  function setVoice(on) {
    on = !!on;
    const L = room();
    if (HOST.inXR()) {
      if (L && L.code) { ovr = { code: L.code, vg: L.vg || 0, on }; keepOvr(); } else { own.xvoice = on; keepOwn(); }
      return;
    }
    if (L && HOST.collab.setVoiceAll && HOST.collab.setVoiceAll(on)) return;
    own.voice = on; keepOwn();
  }
  return {
    labels: () => look().labels,
    setLabels(m) { if (LABELS.includes(m)) setLook({ labels: m }); },
    cards: () => look().cards,
    setCards(m) { if (LABELS.includes(m)) setLook({ cards: m }); },
    free: () => look().free,
    setFree(on) { setLook({ free: !!on }); },
    // subtitles (v215): now; set for this device (in a room: this headset's own choice there, never sent or stored); the
    // room's default (outside a room: this device's own); and this device's own outside rooms (#subs=on|off)
    subs: subsNow,
    setSubs(on) { if (room() && HOST.collab.setSubsOwn) { HOST.collab.setSubsOwn(!!on); return; } own.subs = !!on; keepOwn(); },
    subsDefault: () => { const L = room(); return L ? !!L.subs : !!own.subs; },
    setSubsDefault(on) { if (room() && HOST.collab.setSubsDefault) { HOST.collab.setSubsDefault(!!on); return; } own.subs = !!on; keepOwn(); },
    setSubsDevice(on) { own.subs = !!on; keepOwn(); },
    // the sound switches (absent, as from an older shared.js: on)
    sfx: () => look().sfx !== false,
    setSfx(on) { setLook({ sfx: !!on }); },
    // the narration that applies to this device now (a headset session's, else the page's), this device's own setting,
    // the room's for every headset and page in it (a press for everyone: vg moves on, so every headset's own goes), both
    // own values at once (#voice=on|off in a link), why it is what it is ('room', 'own', 'mine'), and this headset's
    // override dropped (shared.js: 'lobby', 'leave')
    voice, setVoice, voiceWhy,
    setVoiceAll(on) { if (HOST.collab && HOST.collab.setVoiceAll && HOST.collab.setVoiceAll(!!on)) return; setVoice(on); },
    setVoiceOwn(on) { own.voice = own.xvoice = !!on; keepOwn(); },
    voiceDrop(why) { if (ovr) { ovr = null; keepOvr(); if (HOST.collab && HOST.collab.log) HOST.collab.log('narration own dropped', { why }); } },
    sig: () => { const L = look(); return L.labels + '/' + L.cards + (L.free ? '+' : '-') + (subsNow() ? 's' : ''); },
    fps: () => fps,
    setFps(on) { fps = !!on; S.save('fps', fps); },
    body: () => body,
    setBody(on) { body = !!on; S.save('body', body); },
    // this device's own value (shared.js: a sound switch a room never wrote stays each device's)
    mine: k => own[k],
    // the room's value, kept as this device's own (shared.js, when the room's changes): it stays after leaving (a sound
    // switch the room never wrote comes back as this device's own, so nothing changes)
    keep(o) {
      if (!o || !LABELS.includes(o.labels) || !LABELS.includes(o.cards)) return;
      const n = { labels: o.labels, cards: o.cards, free: !!o.free, subs: own.subs, sfx: o.sfx !== false, voice: o.voice !== false };
      if (Object.keys(n).every(k => n[k] === own[k])) return;
      Object.assign(own, n); keepOwn();
    },
    // (v328) this device's own labels, cards, free moving, subtitles, sound effects and narration back to the app's
    // defaults, and its narration chosen for a room forgotten (shared.js, everyone's settings back to the defaults:
    // SETTINGS_DEFAULTS, which resets the rest through their own setters). A room's own values (look) stay the room's
    ownDefaults() { Object.assign(own, OWN0); keepOwn(); ovr = null; keepOvr(); },
  };
})());
