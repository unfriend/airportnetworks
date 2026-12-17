// Slideshow: a story waits at the end of each chapter, all its text shown, until Next goes on. On or off for every
// story (the Stories screen, the headset's menu: setGlobal, which also clears each story's own choice) or for one
// (its story panel, page and headset: set). Stories read on(key) every frame and put sig() in their panels'
// signatures; nothing is sent to them. Remembered on this device and never shared in a room (each person reads at
// their own pace; a stop still pauses a station for everyone at it, like a pause by hand).
// #slides=on or #slides=off in a link sets it for every story.
HOST.slides = (function () {
  let all = false, per = {}, sig = '';
  // (each story's own choice: its key's true or false, of the stories in the list)
  const perOf = p => { const o = {}; for (const s of HOST.list) if (p && typeof p[s.key] === 'boolean') o[s.key] = p[s.key]; return o; };
  HOST.settings.def({ key: 'slides', store: 'slideshow', def: false, kind: 'bool', on: 'on', off: 'off', link: 'slides', get: () => all, set: v => HOST.slides.setGlobal(v) });
  HOST.settings.def({ key: 'slidesPer', store: 'slideshowStories', def: {}, kind: 'json',
    parse: w => { const p = JSON.parse(w), o = {}; if (p) for (const k of Object.keys(p)) if (typeof p[k] === 'boolean') o[k] = p[k]; return o; },
    get: () => Object.assign({}, per), set: v => { per = perOf(v); save(); } });
  all = HOST.settings.load('slides'); per = perOf(HOST.settings.load('slidesPer'));
  const shown = () => {
    sig = (all ? 'A' : 'a') + Object.keys(per).sort().map(k => k + (per[k] ? 1 : 0)).join(',');
    const b = document.getElementById('btnSlidesAll');
    if (b) b.setAttribute('aria-pressed', all ? 'true' : 'false');
  };
  const save = () => {
    HOST.settings.save('slides', all); HOST.settings.save('slidesPer', per);
    shown();
  };
  shown();
  return {
    global: () => all,
    setGlobal(on) { all = !!on; per = {}; save(); },
    on: key => ((HOST.perfRun && HOST.perfRun.hold && HOST.perfRun.hold()) || (HOST.bench && HOST.bench.hold && HOST.bench.hold()) ? false : typeof per[key] === 'boolean' ? per[key] : all),   // (no stops while the performance run runs: perfrun.js)
    set(key, on) { per[key] = !!on; save(); },
    sig: () => sig,
  };
})();
// Panels per story in the headset (the owner, 29 October 2026: "i would want that for every story as an independent per
// story toggle maybe inside the clock menu"): 'shown' (the text and explore panel and the foot bar, as ever), 'controls'
// (only the foot bar: play and pause, the chapter arrows, the clock, Next; good with subtitles on) or 'hidden' (no story
// panel; the menu's Story tab still plays and pauses, and the menu stays, to switch back). Each story (and the studio)
// keeps its own. Outside a shared room this device's (xrPanels in localStorage); at a station in a room the station's, for everyone
// at that circle (shared.js, key st.<id>.ui; a station without it: shown). The menu's Panels row sets it for the story on
// show (each press the next), the page's Shared dialog per station. Stories read get(key) every frame in xrUpdate, beside
// the cards mode (cards hidden still hides both panels: the two are independent), and put sig(key) in their panels'
// signatures. #panels=shown|controls|hidden in a link sets it for the story the link opens. The Stories screen never
// changes with it.
HOST.panels = (function () {
  const MODES = ['shown', 'controls', 'hidden'], per = {};
  // (this device's own, a story's key and its mode; at a station in a room the station's shows over it)
  HOST.settings.def({ key: 'panels', store: 'xrPanels', def: {}, kind: 'json', scope: 'room', link: 'panels',
    parse: w => { const p = JSON.parse(w), o = {}; if (p && typeof p === 'object') for (const k of Object.keys(p)) if (['shown', 'controls', 'hidden'].includes(p[k])) o[k] = p[k]; return o; },
    get: () => Object.assign({}, per),
    set: v => { for (const k of Object.keys(per)) delete per[k]; if (v && typeof v === 'object') for (const k of Object.keys(v)) if (MODES.includes(v[k]) && v[k] !== 'shown') per[k] = v[k]; HOST.settings.save('panels', Object.keys(per).length ? per : null); } });
  Object.assign(per, HOST.settings.load('panels'));
  // at a station of this story in a shared room: the station's ('shown' when it has none); else null (this device's own)
  const room = key => (HOST.collab && HOST.collab.panels ? HOST.collab.panels(key) : null);
  const get = key => room(key) || per[key] || 'shown';
  return {
    MODES,
    get,
    set(key, v) {
      if (!key || !MODES.includes(v)) return false;
      if (HOST.collab && HOST.collab.setPanels && HOST.collab.setPanels(key, v)) return true;   // at its station: for everyone at that circle
      if (v === 'shown') delete per[key]; else per[key] = v;
      HOST.settings.save('panels', per);
      return true;
    },
    next: key => MODES[(MODES.indexOf(get(key)) + 1) % MODES.length],   // (each press of the menu's row: the next)
    // (v328, the room's settings reset) this device's own choices forgotten: every story's panels shown again (a station's
    // in a room are the room's)
    defaults() { HOST.settings.set('panels', null); },
    own: key => per[key] || 'shown',   // (this device's own, also in a room)
    sig: key => get(key),
  };
})();
