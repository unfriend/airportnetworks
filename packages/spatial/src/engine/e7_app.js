//#use AUD
// ------------------------------------------------------------- narration --
// The story's recording, audio/narration.mp3 (a synthetic voice: Kokoro, tools/voice/; NARRATION_SYNC in e3_story.js
// matches it), played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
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
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
// a sound's place (sound effects): a protein's copy (its index, or 'SYM' or 'SYM@place') or an organelle ({ org: k }: its
// anchor) in the cell, or [x, y, z] in the cell's frame; none: the cell's middle. The story's own, as before the rebuild
// (the shared sfxPos knows only a set's anchors, and this story's cues name a protein or an organelle, never a set). The
// cell's frame is the model's own world (CM.GL.world, inside the cell set's group), its anchors the model's (CM.GL)
function sfxPos(set, at, out) {
  const c = typeof at === 'string' ? CP(at) : at, M = CM.GL;
  if (Number.isInteger(c) && c >= 0 && c < NET.NC) out.set(POS[3 * c], POS[3 * c + 1], POS[3 * c + 2]);
  else if (at && at.org !== undefined && M.orgAnchor && M.orgAnchor[at.org]) out.fromArray(M.orgAnchor[at.org]);
  else if (Array.isArray(at)) out.fromArray(at);
  else out.set(0, 0, 0);
  out.applyMatrix4((M.world || GL.world).matrixWorld);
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
    // carry on from the story's camera and look: every organelle, protein and link shown, the story's highlights gone
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    const S = storyState(storyT(this.t));
    for (const n in DEF) XS[n] = S[n];
    Object.assign(XS, { cell_org: ORGS.length, cell_nodes: 1, cell_routes: 1, cell_ids: 1, cell_id_a: 1, cell_focus: 0, cell_path: 0, cell_selp: 0, cell_prox: 0,
      cell_ex_a: 0, cell_cue_a: 0, cell_path_a: 1, cell_x: 1, cell_a: 1 });
    // a move that was under way in the story finishes; the explore cell starts at rest otherwise
    MOVES.forEach((m, k) => { X.scen[k] = XS['cell_s' + k] > 0.5 ? 1 : 0; X.moveT[k] = -1; XS['cell_s' + k] = X.scen[k]; });
    syncScen();
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    setFocus(X.path, true);
    renderMoves();
    updateExtraLabels();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    setFocus(null);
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
  setFocus(null);
  LBL.storyAll = ST.labels.concat(LBL.sets);
  LBL.exploreAll = () => LBL.sets.concat(LBL.extra);
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  (GL.mo = new MutationObserver(applyTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('#btnMode').addEventListener('click', () => (APP.mode === 'story' ? APP.enterExplore() : APP.enterStory(0)));
  document.addEventListener('click', ev => { if (ev.target.id === 'btnGoExplore') APP.enterExplore(); });
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea')) return;
    if (ev.key === ' ' && APP.mode === 'story' && !ev.target.closest('button')) { APP.togglePlay(); ev.preventDefault(); }
    if (ev.key === '/' && APP.mode === 'explore') { $('#q').focus(); ev.preventDefault(); }
  });
  APP.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start screen pauses the story; picking this story again starts it from the top
  if (HOST.picking) APP.playing = false;
  window.addEventListener('storypause', () => { APP.playing = false; });
  window.addEventListener('storyrestart', () => { APP.enterStory(0); APP.playing = true; });
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.has('t')) { APP.t = clamp(parseFloat(hp.get('t')) || 0, 0, T_END - 0.01); APP.playing = false; }
  if (hp.has('explore')) {
    // #spatial&explore&tab=<tab>&color=<place|multi|deg|plain>&cell=<on|faint|off>&iso=<place>&q=<a protein, or A to B>
    // &move=<key,key>&bait=<SYM or SYM@place>, &now (moves done at once), &nofly (no flight to a pick)
    APP.enterExplore();
    if (hp.get('color')) setView('color', hp.get('color'));
    if (hp.get('cell')) setView('cell', hp.get('cell'));
    if (hp.get('tab')) showTab(hp.get('tab'));
    if (hp.get('iso')) { X.iso = +hp.get('iso'); renderPlaces(); }
    if (hp.get('q')) { $('#q').value = hp.get('q'); runQuery(hp.get('q')); }
    if (hp.get('move')) hp.get('move').split(',').forEach(m => { if (MV[m] !== undefined) { setMove(MV[m], true); if (hp.has('now')) { X.moveT[MV[m]] = -1e9; XS['cell_s' + MV[m]] = 1; syncScen(); } } });
    if (hp.get('bait')) setBait(CP(hp.get('bait')));
    if (hp.get('nofly')) { orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
  }
  GL.renderer.setAnimationLoop(frame); // also drives the headset's frame loop
  if (HOST.session && GL.renderer.xr.isPresenting) xrAdopt();
  LOAD.t = setTimeout(() => $('#loading').classList.add('gone'), 120);   // (dispose clears it: a story picked meanwhile keeps its loading screen)
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state the explore tabs and controls (no one-shot effects)
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // for tests and the browser console: HOST.cur.peek('NET.P')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t); clearTimeout(setMove.t);
    if (GL.mo) GL.mo.disconnect();
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
  },
};
});
