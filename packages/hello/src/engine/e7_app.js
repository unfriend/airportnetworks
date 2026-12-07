//#use AUD
// ------------------------------------------------------------- narration --
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
const narrationFile = () => pkgUrl('audio/narration.mp3');
const hasNarration = () => { const m = pkgMeta(); return !!(m && m.files && m.files['audio/narration.mp3']); };
// (the shared audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it
// do nothing, as in the design room)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go)
  }
}
//#use @audio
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
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    // the story's two people carry over (shown at once), or the pair across the ring
    if (S.path_a > 0.5) { X.a = Math.round(S.path_from); X.b = Math.round(S.path_to); } else { X.a = A0; X.b = B0; }
    X.pickT = 0;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
// (frame: nothing life size, low or on a floor; frameFloor, the frame's hook before the sets, reads the bench's switch)
const frameLife = () => false, frameLow = () => {}, frameFloor = () => manyStep();
// the headset bench's example switch (tools/bench/SPEC.md 23.2; README, "Switches for the bench"): hello.many, 0 to 200
// more cubes under the ring, default 0 (the story as shipped: none). Read every frame; outside a bench job that set it,
// HOST.bench.ab gives the default. A higher count builds the cubes it lacks, 25 a frame, saying GL.jobPend meanwhile, so
// the bench's build wait sees a switch that rebuilds. Each cube is drawn always (no culling): one draw call an eye
const MANY = { made: [], g: null, geo: null, mat: null };
function manyStep() {
  const v = HOST.bench && HOST.bench.ab ? +HOST.bench.ab('hello.many', 0) : 0, n = Number.isFinite(v) ? Math.max(0, Math.min(200, Math.round(v))) : 0;
  if (!n && !MANY.g) return;
  if (!MANY.g) { MANY.g = new THREE.Group(); GL.world.add(MANY.g); MANY.geo = new THREE.BoxGeometry(0.04, 0.04, 0.04); MANY.mat = new THREE.MeshStandardMaterial({ color: '#ffb43b', roughness: 0.6 }); }
  for (let k = 0; k < 25 && MANY.made.length < n; k++) {
    const i = MANY.made.length, m = new THREE.Mesh(MANY.geo, MANY.mat);
    m.position.set(((i % 20) - 9.5) * 0.08, -0.6 - Math.floor(i / 20) * 0.08, 0.3); m.frustumCulled = false;
    MANY.g.add(m); MANY.made.push(m);
  }
  GL.jobPend = MANY.made.length < n;
  for (let i = 0; i < MANY.made.length; i++) MANY.made[i].visible = i < n;
}
//#use pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start: the theme, the buttons, the space bar, playing or paused, hp (the address) and its &t
//#use @init
  if (hp.has('explore')) {
    APP.enterExplore();
    // #hello&explore&rw=0.1 (or 10%: the rewired links)&view=top, &a=1&b=31 (the two people), &tab=network, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    // &a=1&b=31: the two people, by their number on the ring (1 to 60; 0 none)
    if (hp.has('a') || hp.has('b')) setPair(parseInt(hp.get('a'), 10) - 1, parseInt(hp.get('b'), 10) - 1, false);
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story: the inputs, the caption, the shared room's hooks (no effects), arrangements,
// peek and dispose
//#use storyReturn
});
