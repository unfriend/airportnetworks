//#use AUD
// ------------------------------------------------------------- narration --
// The airports story's recording, audio/narration.mp3 (a human voice): the clock runs on the recording's time, and
// NARRATION_SYNC, src/timeline.json's narration, maps it to story time, piecewise; played as soon as the index lists it
// (node tools/packages/scan.mjs)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
// the sound effects' places: an airport by its code on the globe ('LHR': the set's point), none the globe's middle (sfxPos)
//#use @audio
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true, left: 0,   // (left: where in the recording the story was left part way, 0 at its start or end)
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    // (left part way, the story waits where it was: Back to the story; from the start again: the bar's button)
    this.left = this.t > 3 && this.t < T_END - 6 ? this.t : 0;
    $('#btnMode').textContent = T(this.left ? 'back.story' : 'back.start');
    renderPane('bar');
    // carry on from the story's camera (its tilt and heading too: globeOrbitFrom) and look: every airport and route shown,
    // the story's highlights gone, explore's closures and path on the globe
    globeOrbitFrom(storyT(this.t)); handStop(); HAND.g = 0; HAND.free = 90;
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { world_a: 1, world_nodes: 1, world_routes: 1, world_focus: 0 });
    for (const k of ['ex', 'ams', 'anc', 'path']) XS['world_' + k] = 0;
    // (the airports the story has closed are open at once and the routes weave in again: opening would draw them all in red)
    if (S.world_rnd + S.world_tgt > 0) XS.world_rnd = XS.world_tgt = XS.world_routes = 0;
    X.t0 = X.pathT = X.selT = performance.now();
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    cardFit(); bigNumber(''); tabsFit();   // (what the story's own page shows goes with it: its card's height, a phone's counter)
    GL.sets.world.onPath(X.path);
    GL.sets.world.closed(removed);
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story'; handStop(); if (!XR.on) { HAND.k = 1; GL.sets.world.hlScale(1); }
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    GL.sets.world.closed(new Uint8Array(NET.N));
    GL.sets.world.onPath(ST.path);
    LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null; keyDraw();
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame LOAD init loadStep warm
// round the globe is space, nearly black in both of the page's looks, as in a photograph from orbit (passthrough AR shows
// the room)
function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0);
  else GL.renderer.setClearColor(0x02040a, 1);
}
// The page's own look, a film's: dark glass and light words whichever of the shell's looks the device has, since what stands
// behind them is always space. The card beside the globe is as narrow as its words read well and as tall as what it says so
// far (cardFit, engine/e3_story.js), smaller on a low window. The rules are for this story's own page (the bars, the card,
// the pointer's tip) and stand in #labels with the soft shades along the picture's foot and top, as the shell empties that
// when the story goes. (A bar's number and name take no height of its own, so that a bar is as tall as its number says)
const PAGE_CSS = `
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#panel .bars { box-sizing: content-box; height: 114px; padding: 18px 0; margin: 10px 0 6px; } #panel .bar .v, #panel .bar .k { height: 0; margin: 0; padding: 0; line-height: 1; transform: translateY(-15px); } #panel .bar .k { transform: translateY(5px); }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; }
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story p { margin-bottom: 12px; } #story .big { font-size: 52px; } #story .big small { font-size: 19px; } #story .bars { height: 88px; margin: 8px 0 12px; } #panel .bar .k { font-size: clamp(9.5px, 0.74vw, 11.5px); letter-spacing: -0.04em; }
  #story .legend li { font-size: 14px; padding: 2px 0; } #story .credits { font-size: 12px; margin: 0; } #story .caption { margin-bottom: 8px; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
  .pane .curve { height: 96px; margin-top: 6px; } .pane .caption:has(+ div > .curve) { margin: 2px 0 0; } .pane h3 { font-size: 23px; } .pane .result { font-size: 38px; margin-top: 12px; }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
  #story .big { font-size: 40px; } #story .bars { height: 54px; margin: 3px 0 7px; } #story .legend li { font-size: 13px; padding: 0; } #story .route-mark { height: 34px; } #story .credits { font-size: 11px; line-height: 1.35; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#explore .tabs button { padding-left: clamp(4px, 1.2vw, 10px); padding-right: clamp(4px, 1.2vw, 10px); }
#explore .tabs.two { display: grid; grid-template-columns: repeat(3, 1fr); }
#track .name { transform: none; transition: opacity 0.25s; }
.lbl > .ld { position: absolute; left: 0; top: 50%; height: 1.5px; transform-origin: 0 50%; background: currentColor; opacity: 0.75; border-radius: 1px; pointer-events: none; }
.lbl > .ld { top: 50%; margin-top: -0.75px; }
.lbl > .bk { display: none; } .lbl.off > .bk { display: inline; } .lbl.off { background: rgba(3, 8, 16, 0.5); }
`;
function pageLook() {
  const el = document.createElement('div'), css = document.createElement('style');
  css.textContent = PAGE_CSS;
  el.style.cssText = 'position: absolute; inset: 0; background: linear-gradient(to top, rgba(2, 4, 10, 0.86), rgba(2, 4, 10, 0.74) 44px, rgba(2, 4, 10, 0.32) 92px, rgba(2, 4, 10, 0) 150px), linear-gradient(to bottom, rgba(2, 4, 10, 0.6), rgba(2, 4, 10, 0.34) 40px, rgba(2, 4, 10, 0) 90px)';
  $('#labels').prepend(css, el);
  // (measured in the app's font: again once it is in)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { NAMES.at = ''; CARD.n = -1; tabsFit(); PAGE.wake = 1; });
}
// The six tabs in sight whatever the card's width: in one row where they fit, else in two of three
function tabsFit() {
  const tb = $('#explore .tabs'); if (!tb || !tb.clientWidth) return;
  tb.classList.remove('two'); tb.classList.toggle('two', tb.scrollWidth > tb.clientWidth + 1);
}
// The chapters' names under the timeline, none over another: each at its tick, moved left where the next one's needs the
// room, and left out where there is still none (the chapter on show keeps its name)
const NAMES = { k: '', at: '', els: null, w: null };
function namesFit() {
  const tr = $('#track'), W = tr.clientWidth, cur = (CH.find(c => APP.t >= c.na && APP.t < c.nb) || CH[CH.length - 1]).key;
  if (cur === NAMES.k && NAMES.at === W + LANG && NAMES.els && NAMES.els[0].isConnected) return;
  if (!W) return;
  if (NAMES.at !== W + LANG || !NAMES.els || !NAMES.els[0].isConnected) { NAMES.els = [...tr.querySelectorAll('.name')]; NAMES.w = NAMES.els.map(e => e.offsetWidth * 1.06 + 2); }   // (the one on show is bold, a little wider)
  NAMES.k = cur; NAMES.at = W + LANG;
  const E = NAMES.els, w = NAMES.w, x = E.map(e => parseFloat(e.style.left) / 100 * W), at = x.map(v => v + 4), on = E.map(() => true), gap = 9;
  for (let i = E.length - 1, end = W; i >= 0; i--) { at[i] = Math.max(x[i] - w[i] * 0.72, Math.min(at[i], end - w[i])); end = at[i] - gap; }
  const now = E.findIndex(e => e.dataset.k === cur);
  for (let i = 0, end = -1e9; i < E.length; i++) { on[i] = i === now || (at[i] >= end - 1 && !(now > i && at[i] + w[i] + gap > at[now] + 1)); if (on[i]) end = at[i] + w[i] + gap; }
  E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i]).toFixed(1)}px)`; e.style.opacity = on[i] ? '' : 0; });
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar and the '/' key to the search
  // (SEARCH_KEY), playing or paused, and hp, the address's fields (&t read)
//#use @init
  pageLook();
  // Back to the story: where it was left (the shared button would begin it again)
  $('#btnMode').addEventListener('click', ev => { if (APP.mode === 'explore' && APP.left) { ev.stopImmediatePropagation(); APP.enterStory(APP.left); } if (ev.detail) $('#btnMode').blur(); }, true);   // (clicked, not pressed: the space bar is play and pause again)
  // (a page turned, or its focus view on or off: the bar's and the Globe tab's controls change places)
  const placed = () => {
    renderPane('bar'); renderPane('globe'); keyDraw();
    for (const b of $('#explore .tabs').children) b.style.fontSize = window.innerWidth < 480 || (GL.wide && !GL.bare) ? '13.5px' : '';
    tabsFit();
  };
  window.addEventListener('resize', placed); placed();
  // the story's path on the globe (explore mode puts its own there: enterExplore)
  GL.sets.world.onPath(ST.path);
  if (hp.has('explore')) {
    // #airports3d&explore&tab=<airport|path|hubs|communities|closures|globe>&color=<plain|deg|btw|comm>&pillars=<off|deg|btw>&k=<airports closed>&iso=<community>
    // &q=<an airport, or A to B>&hour=<0 to 24, UTC>&dim (the network brought forward)&at=<lat,lon,height,tilt,heading>,
    // &nofly (no flight to a pick, the light and the look there at once)
    APP.enterExplore();
    // (a link opens on the whole globe in its own light, not on the story's first picture, low over the night)
    if (!hp.has('t')) { orbit.cur = globeToView(GLOBE.explore).concat(GLOBE.explore.slice(3)); exploreStep(1e3, performance.now()); }
    // (the tab alone, as before: pickTab's side effects, the pillars and colour a tab puts on, are for a tab picked by hand;
    // a link says its colour and pillars itself)
    const tab = { airports: 'airport', paths: 'path', groups: 'communities' }[hp.get('tab')] || hp.get('tab');   // (as the tabs are written too)
    if (TABS.some(t => t[0] === tab)) { showTab(tab); renderAll(); updateExtraLabels(); }
    if (COLORS.some(c => c[0] === hp.get('color'))) setView('color', hp.get('color'));
    if (TOWERS.some(c => c[0] === hp.get('pillars'))) setView('pillars', hp.get('pillars'));
    if (hp.get('k')) setNum('closeK', +hp.get('k') || 0);
    if (hp.get('iso')) { X.iso = clamp(Math.round(+hp.get('iso')) || 0, -1, COMM_NAMES.length - 1); renderAll(); }
    if (hp.get('q')) { if ($('#q')) $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
    if (hp.get('hour')) setNum('hour', +hp.get('hour') || 0);
    if (hp.has('dim')) { X.focus = true; renderAll(); }
    const at = (hp.get('at') || '').split(',').map(Number);
    if (at.length === 5 && at.every(Number.isFinite)) { orbit.cur = globeToView(at).concat(at.slice(3)); orbit.to = null; }
    if (hp.has('nofly')) { orbit.cur = orbit.to || orbit.cur; orbit.to = null; X.pathT = X.selT = -1e6; exploreStep(1e3, performance.now()); }
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
