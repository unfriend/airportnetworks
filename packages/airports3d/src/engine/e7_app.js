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
// The page's own look: a soft shade along its foot and a lighter one along its top, over the picture and under the shell's
// words, since here the bright Earth stands behind the bar (it goes with the story: the shell empties #labels); six tabs in
// a row on a phone; and the Communities chapter's name in the middle of its tick, as the next one begins too soon after it
function pageLook() {
  const el = document.createElement('div');
  el.style.cssText = 'position: absolute; inset: 0; background: linear-gradient(to top, rgba(2, 4, 10, 0.86), rgba(2, 4, 10, 0.74) 44px, rgba(2, 4, 10, 0.32) 92px, rgba(2, 4, 10, 0) 150px), linear-gradient(to bottom, rgba(2, 4, 10, 0.6), rgba(2, 4, 10, 0.34) 40px, rgba(2, 4, 10, 0) 90px)';
  $('#labels').prepend(el);
  for (const b of $('#explore .tabs').children) { b.style.paddingLeft = b.style.paddingRight = 'clamp(4px, 1.2vw, 10px)'; }
  const name = $('#track .name[data-k="communities"]'); if (name) name.style.transform = 'translateX(-50%)';
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar and the '/' key to the search
  // (SEARCH_KEY), playing or paused, and hp, the address's fields (&t read)
//#use @init
  pageLook();
  // Back to the story: where it was left (the shared button would begin it again)
  $('#btnMode').addEventListener('click', ev => { if (APP.mode === 'explore' && APP.left) { ev.stopImmediatePropagation(); APP.enterStory(APP.left); } }, true);
  // (a page turned, or its focus view on or off: the bar's and the Globe tab's controls change places)
  const placed = () => {
    renderPane('bar'); renderPane('globe'); keyDraw();
    for (const b of $('#explore .tabs').children) b.style.fontSize = window.innerWidth < 480 ? '13.5px' : '';   // (all six in sight)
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
