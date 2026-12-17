// The start page runs no story (v219; the owner, 26 November 2026: "the start page should load nothing in the
// background, just have the cards there"). Enter VR or AR with no story started asks for the session here, within the
// tap (a request needs it), and gives it to the renderer made with the stories' own settings (every story asks
// makeRenderer for the same). (v268, the owner, 3 December 2026: "do the shell owning the headset layer") The shell then
// draws the headset's Stories screen itself, with no story loaded: HOST.home (home.js, built from tools/home/), 'bare'.
// (v294, R2; the owner, 6 December 2026: "Should a shared room use the Stories screen why not?") In a joined shared room
// too, where until v293 the first story loaded as a hidden carrier: the cards hide away from every station and show at an
// All stories circle (the home's loop), and walking into a circle loads its story (shared.js goTo, HOST.go), handed over
// as from a card. A card pressed there starts its story, which takes the session over as after any change of story
// (HOST.run hands it over: HOST.home.leave, then xrAdopt with the place and the controllers from HOST.xrPose and
// HOST.inputs); a story that fails or is refused leaves the cards up, the reason on their header (failed). When the session
// ends on the home the start page shows again with no story (leave), in a room as outside one (still joined). Where the
// home cannot be used (home.js missing or of another release, useHome) the first story opens, playing, with no Stories
// button (v270, D6). Once a story has started, its own buttons do it, and this
// stands aside: a story's Stories button shows the home's cards hosted in its frame (HOST.home.hosted), and HOST.teardown
// takes them off its rig (HOST.home.detach). (v292: the landing, the hidden package that drew this screen before the
// home, removed; unused since v270)
HOST.bare = (function () {
  const B = { busy: false };
  const el = id => document.getElementById(id);
  // the start page's own words where HOST.run puts a story's (leave puts them back)
  const PAGE = { ar: el('btnAR').title, gl: el('gl').getAttribute('aria-label'), nogl: el('nogl').textContent };
  const first = () => { const f = HOST.list.find(s => !s.intro) || HOST.list[0]; return f ? f.key : ''; };
  // (v268) the shell's own Stories screen: home.js here, run, of an api this shell knows, with every member it calls; in a
  // joined room too since v294 (R2) (home.js, like shared.js, is a plain tag: a cache could answer it from another release, D1b)
  const useHome = () => !!(HOST.home && HOST.home.ok && HOST.home.api >= 1 && ['enterBare', 'leave', 'exit', 'xrPose', 'say'].every(k => typeof HOST.home[k] === 'function'));
  // the session ended on the home with no story (or while a story picked there loaded, HOST.start)
  const homeBare = () => !!(!HOST.curKey && HOST.home && HOST.home.mode === 'bare');
  const ends = () => !HOST.session && homeBare();
  // the buttons, as a story shows them: VR where a headset can, AR only beside it (a phone's AR is its own card)
  function offer() {
    if (!navigator.xr || HOST.curKey) return;
    navigator.xr.isSessionSupported('immersive-vr').then(vr => {
      if (vr && !HOST.curKey) el('btnVR').hidden = false;
      return navigator.xr.isSessionSupported('immersive-ar').then(ar => { if (ar && vr && !HOST.curKey) el('btnAR').hidden = false; });
    }).catch(() => {});
  }
  function say(t) { const m = el('xrmsg'); m.textContent = t; m.style.display = 'block'; clearTimeout(B.t); B.t = setTimeout(() => { m.style.display = 'none'; }, 6000); }
  async function enter(mode) {
    if (HOST.curKey || HOST.busy || HOST.session || B.busy || !navigator.xr) return;
    const home = useHome(), key = home ? '' : first();   // (the first story when the home cannot be used, v270)
    if (!home && !key) return;
    B.busy = true;
    let s = null;
    try {
      const r = HOST.makeRenderer({ canvas: el('gl'), antialias: true, alpha: true, powerPreference: 'high-performance' });
      s = await HOST.xr.request(mode);
      HOST.mode = mode; HOST.landingVR = !(HOST.collab && HOST.collab.joined);   // (the no-home path only, the first story: in a shared room the stations, as #top's click says; the home clears it)
      HOST.session = s;
      r.xr.setReferenceSpaceType('local');
      // (v220: three.js r128 hands a select or squeeze only to a controller it mapped on inputsourceschange, and maps only
      // the controllers it has; Quest announces the controllers a moment after the session starts, long before the first
      // story makes its controllers (getController), so the trigger reached nothing until the next change of controllers:
      // no menu, no calibration marks. Made here first, as a story change finds them; the story takes the same ones)
      for (let i = 0; i < 2; i++) r.xr.getController(i);
      // (a session that ends inside setSession's await never reaches the end listener below: the failure's way out instead)
      let gone = false;
      { const q0 = HOST.quiet; HOST.quiet = true; try { s.addEventListener('end', () => { gone = true; }, { once: true }); } finally { HOST.quiet = q0; } }
      await r.xr.setSession(s);
      if (gone) throw new Error('the session ended as it started');
      // (the controllers that come before the story listens: handed over as a story change hands them, HOST.inputs)
      const take = () => { if (!HOST.curKey && HOST.session === s) HOST.inputs = Array.from(s.inputSources || []).slice(0, 2); };
      const q = HOST.quiet; HOST.quiet = true;
      try {
        s.addEventListener('inputsourceschange', take);
        // (left before the story took it over: nobody else ends it; a story that took it ends it itself, xrEnded)
        s.addEventListener('end', () => {
          if (HOST.session === s) { HOST.session = null; HOST.mode = null; HOST.landingVR = false; HOST.inputs = []; }
          setTimeout(leave, 0);   // (ended on the home: the start page again; a story that took the session over stays)
        });
      } finally { HOST.quiet = q; }
      take();
      // (v268: the shell's own Stories screen in this session, no story loaded; else the loading scene until the first story
      // takes it over)
      // (v294, R2: a story that ran while the session was asked for, in a room a station's through goTo, never saw the
      // session (a story takes one over only as it runs, xrAdopt): it runs again, here, and takes it over, the loading scene
      // until then, instead of the home refusing it and the session ending. One still loading needs nothing: its run hands
      // the home over as a card's. One already run while another loads, both set, still ends the session below; R2 review:
      // a run again that does not run, or throws, puts the cards up, or with its key left ends the session, never the
      // loading scene left on)
      const ran = home && !!HOST.cur && !!HOST.curKey && !HOST.busy && HOST.meta(HOST.curKey);
      if (ran) {
        r.setAnimationLoop(HOST.loading.start(true));
        const back = why => { if (HOST.session !== s || HOST.cur || HOST.busy || HOST.home.mode === 'bare') return; if (!HOST.curKey && HOST.home.enterBare(s)) return; failed(ran, why); };
        HOST.rerun(ran).then(ok => { if (!ok) back(''); }, e => { console.warn(e); back(e && e.message); });
      }
      else if (home) { HOST.landingVR = false; if (!HOST.home.enterBare(s)) throw new Error('the Stories screen did not open'); }
      else r.setAnimationLoop(HOST.loading.start(true));
    } catch (e) {
      HOST.landingVR = false;
      if (s && HOST.session === s) { HOST.session = null; HOST.mode = null; try { await s.end(); } catch (e2) { /* ended */ } }
      say(`Could not start ${mode === 'immersive-ar' ? 'AR' : 'VR'}: ${e && e.message ? e.message : e}`);
      B.busy = false;
      return;
    }
    B.busy = false;
    // (v270 review: that first story, outside a room, goes when the session ends while it loads, the start page again: took;
    // marked only once the session is on, and unmarked however start ends, so a refused try leaves no mark on the page)
    if (!home) {
      B.first = (HOST.collab && HOST.collab.joined) ? '' : key;
      const done = () => { B.first = ''; };
      Promise.resolve(HOST.start(key)).then(done, done);
    }
  }
  // HOST.start: a story did not load inside a session: on the shell's Stories screen the reason on its cards; the first
  // story enter asked for with no home: the session ends, the start page says why
  function failed(meta, why) {
    const s = HOST.session;
    if (!s) return;
    // (v268: a card on the shell's own Stories screen whose story did not load or was refused: the cards stay, the session
    // too, the reason on their header for a while; v270 review: so in a story, hosted, the story behind it staying)
    const home = homeBare() || !!(HOST.cur && HOST.home && HOST.home.mode === 'hosted');
    if (home && typeof HOST.home.say === 'function') { HOST.home.say(String(why || `Could not load the ${meta ? meta.title : ''} story`).replace(/\.$/, '') + '.'); return; }
    if (HOST.cur) return;
    HOST.session = null; HOST.mode = null; HOST.landingVR = false; HOST.inputs = [];
    if (HOST.renderer) HOST.renderer.setAnimationLoop(null);
    s.end().catch(() => {});
    if (!HOST.picking) HOST.openPicker();
    say(`${why || `Could not load the ${meta.title} story`}. The headset view ended: try again.`);
  }
  const q = HOST.quiet; HOST.quiet = true;
  try {
    el('btnVR').addEventListener('click', () => enter('immersive-vr'));
    el('btnAR').addEventListener('click', () => enter('immersive-ar'));
  } finally { HOST.quiet = q; }
  // the session ended on the home (or while a story picked there loaded: HOST.start), or the first story enter asked for
  // goes (took): unloaded, and the start page with no story, as at the boot (v219); deferred by the callers
  function leave(k) {
    const home = homeBare();
    if (!(home || (!!k && k === HOST.curKey)) || HOST.session || HOST.busy) return;
    if (home && typeof HOST.home.exit === 'function') HOST.home.exit();   // (v268: the shell's own Stories screen let go: its listeners, the overlay, the cards)
    const m = el('xrmsg'), said = m.style.display === 'block';   // (a reason just said, 'Could not start VR: ...', stays over the teardown)
    HOST.teardown();
    if (said) m.style.display = 'block';
    const r = HOST.renderer;
    if (r) { r.setAnimationLoop(null); try { r.setRenderTarget(null); r.clear(); } catch (e) { /* nothing drawn */ } }   // (the page's canvas shows no stars left behind)
    HOST.curKey = ''; HOST.inputs = []; HOST.xrPose = null; HOST.landingVR = false;
    el('btnAR').title = PAGE.ar; el('gl').setAttribute('aria-label', PAGE.gl); el('nogl').textContent = PAGE.nogl;
    el('loading').classList.add('gone');
    document.querySelectorAll('#picker .card.here').forEach(c => c.classList.remove('here'));
    if (el('picker').hidden) HOST.openPicker(); else HOST.setUrl(true);
    HOST.chrome(true);
    offer();
  }
  // HOST.run, HOST.start: a story ran (or did not load, ''); true when it is the first story enter asked for with no home
  // and its session ended while it loaded: it goes (leave(key)), the start page again
  function took(key) { const f = B.first; B.first = ''; return !!key && key === f && !HOST.session; }
  return { offer, enter, failed, leave, took, ends, useHome, state: () => ({ busy: B.busy }) };
})();
