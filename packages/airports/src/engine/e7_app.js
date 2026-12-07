//#use AUD
// ------------------------------------------------------------- narration --
// The story's recording, audio/narration.mp3 (a human voice, recorded for this story: the clock runs on the recording's
// time, and NARRATION_SYNC in e3_story.js maps it to story time, piecewise, 38 pairs, as in the hand-written story), played as soon as the index lists it (node tools/packages/scan.mjs).
const narrationFile = () => pkgUrl('audio/narration.mp3');
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
// (audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it do nothing)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
//#use @audio -sfxPos
// a sound's place (sound effects): an airport (its index, or its code) on the globe, or [x, y, z] in the globe's frame;
// none: the globe's middle (the hand-written story's own: the engine's sfxPos knows only a set's anchors)
function sfxPos(set, at, out) {
  const i = typeof at === 'string' ? A(at) : at;
  if (Number.isInteger(i) && i >= 0 && i < NET.N) out.set(NET.P[3 * i], NET.P[3 * i + 1], NET.P[3 * i + 2]).multiplyScalar(1 + LIFT);
  else if (Array.isArray(at)) out.fromArray(at);
  else out.set(0, 0, 0);
  out.applyMatrix4(GL.world.matrixWorld);
  return isFinite(out.x + out.y + out.z);
}
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from the story's camera (its tilt and heading too) and look: every airport and route shown, the story's
    // highlights gone, explore's closures and path on the globe
    const c = camAt(storyT(this.t));
    orbit.cur = toView(c).concat([c[3], c[4]]); orbit.to = null;
    // (in a headset a tilted chapter's globe was turned by the camera's own direction, storyCam, and xrPlace reads no
    // tilt: that turn kept, untilted, or the globe turns at the press; a page keeps lat, lon and the tilt, its picture)
    if (XR.on && GL.renderer.xr.isPresenting && (c[3] || c[4])) { const v = storyCam(storyT(this.t)); orbit.cur[0] = v[0]; orbit.cur[1] = v[1]; orbit.cur[6] = orbit.cur[7] = 0; }
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { globe_nodes: 1, globe_routes: 1, globe_xrm: 1, globe_focus: 0, globe_path: 0, globe_selp: 0, globe_x: 1, globe_a: 1 });
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    setPathAttribute(X.path);
    setClosedAttributes(removed);
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    setClosedAttributes(new Uint8Array(NET.N));
    setPathAttribute(ST.path);
    LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = [];
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
const frameLife = () => false, frameLow = () => {}, frameFloor = () => {};   // (frame: nothing life size, low or on a floor)
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initPlay): the theme, the buttons, playing or paused, and hp, the address's fields (&t
  // read); the space bar and '/' to the search (the story's own keys, in place of initKeys)
//#use @init -initKeys
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
    if (ev.key === '/' && APP.mode === 'explore') { $('#q').focus(); ev.preventDefault(); }
  });
  // the story's path on the globe (explore mode puts its own there: enterExplore)
  setPathAttribute(ST.path);
  if (hp.has('explore')) {
    // #airports&explore&tab=<tab>&color=<plain|deg|btw|comm>&pillars=<off|deg|btw>&k=<airports closed>&iso=<community>
    // &q=<an airport, or A to B>, &nofly (no flight to a pick)
    APP.enterExplore();
    if (hp.get('color')) setView('color', hp.get('color'));
    if (hp.get('pillars')) setView('pillars', hp.get('pillars'));
    if (hp.get('tab')) showTab(hp.get('tab'));
    if (hp.get('k')) { X.closeK = +hp.get('k'); $('#kslider').value = X.closeK; updateClosures(); }
    if (hp.get('iso')) { X.iso = +hp.get('iso'); renderCommunities(); }
    if (hp.get('q')) { $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
    if (hp.get('nofly')) { orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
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
