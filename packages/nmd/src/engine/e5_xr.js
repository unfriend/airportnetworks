//#use WEBXR XR
XR.room = false;   // standing inside the tower (xrRoom)
//#use _xd _xq2 _xa _xX xrPlace
// standing inside the tower (explore mode, the tower on show)
function xrLife() { return XR.room && APP.mode === 'explore' && X.scene === 'tower'; }
function xrPlaceLife(v) {
  // standing inside the tower: life size, its middle where you stand, turned by the thumbstick
  if (!xrLife()) return false;
  XR.R = 1; XR.hitR = 1.3; XR.target.set(0, 0, 0);
  GL.world.quaternion.setFromAxisAngle(_xY, -v[0] * D2R); XR.cap = 0;   // (no cap: you stand inside it)
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, -0.2, 0);
  return true;
}
//#use xrCap~2 XR_NEAR _xsm xrKey xrDrawn xrSampler _xjob xrPrep xrClear xrRecenterAsk xrRecenter xrLifeHome xrLabelMode
//#use xrCardMode xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere
//#use xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint
//#use labelTex labelRedraw labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH
function xrTip(S) {
  let i = -1;
  if (APP.mode === 'explore') for (const c of XR.ctrls) if (c.hover && c.hover.kind === 'globe' && c.hover.i >= 0) { i = c.hover.i; break; }
  const now = performance.now();
  // (v236) new words at most every 100 ms (XR.tipT): a fast sweep changed them about 45 times a second, each a redraw and
  // upload of the tip's canvas and a missed frame; held, the tip keeps its last words (a hidden one stays hidden) and
  // takes the pointer's once the time is up
  if (i !== XR.tipI && (i < 0 || now - XR.tipT >= 100)) {
    XR.tipI = i;
    if (i >= 0) XR.tipT = now;
    // (v235) one tip kept and drawn again in place (the shared xrTip, tools/engine/e5_xr.js); nothing pointed at hides it
    const g = i >= 0 ? ND.genes[i] : null, at = g ? () => TW().anchors.gene(i) : null;
    const txt = g ? [g.sym, groupsOf(i).map(k => ND.groups[k].short).slice(0, 2).join(', '), 'tip'] : null;
    if (!g) { if (XR.tip) hideLabelXR(XR.tip); }
    else if (!XR.tip) XR.tip = { set: 'tower', at, txt, fn: true };
    else { XR.tip.at = at; XR.tip.txt = txt; labelRedraw(XR.tip); }
  }
  if (XR.tipI >= 0 && XR.tip) placeLabelXR(XR.tip, 1, S);
}

// ------------------------------------------------------ picking a gene --
// The gene nearest a ray given in the world's own coordinates (explore mode, tower on show); a ray that has not moved,
// over a tower that has not changed, is not tested again (pickMemo, pickSig)
const _pinv = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3();
//#use pickMemo
function pickRay(o, d) {
  if (APP.mode !== 'explore' || X.scene !== 'tower' || !TW().pick) return -1;
  return pickMemo(o, d, pickTower, o, d);
}
function pickTower(o, d) {
  _pinv.copy(TW().group.matrix).invert();
  return TW().pick(_po.copy(o).applyMatrix4(_pinv), _pd.copy(d).transformDirection(_pinv));
}
// what can be picked (pickMemo's key): the tower's params and its selection's look, once it has settled (still: no
// cross-fade or layer fading, which follow the clock)
function pickSig(out) {
  const T = TW();
  if (!T.settled || !T.settled()) return false;
  out.push(T.pickState());
  for (const n in XS) out.push(XS[n]);
}

//#use xrController xrLetGo buzz rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease
function xrReleaseScene(c, p) {
  if (p.kind === 'globe') orbit.held = false;
  if (!p.moved && p.i >= 0) { buzz(c); xrClickGene(p.i); }
}
//#use xrGrab
function xrGrabScene() { return xrLife(); }   // standing inside the tower: life size round you
//#use _gq carry xrCarryScene xrResize xrPoint
// the scene counts as a ball around the view's target; a gene counts if the ray passes close
function xrSceneHit(c) {
  const oL = _xa.copy(c.o).applyMatrix4(_xinv), dL = _xb.copy(c.d).transformDirection(_xinv);
  _xc.copy(oL).sub(XR.target);
  const b = _xc.dot(dL), disc = b * b - (_xc.lengthSq() - XR.hitR * XR.hitR);
  const t = disc > 0 ? -b - Math.sqrt(disc) : -1;
  const i = pickRay(oL, dL);
  if (!(t > 0 || i >= 0)) return null;
  if (i >= 0) { const q = TW().anchors.gene(i); _xp.set(q[0], q[1], q[2]).applyMatrix4(TW().group.matrix); }
  else _xp.copy(dL).multiplyScalar(t).add(oL);
  _xp.applyMatrix4(GL.world.matrixWorld);
  return { kind: 'globe', i, point: _xp.clone() };
}
//#use xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha
// ---------------------------------------------------------- explore glue --
function xrClickGene(i) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  $('#q').value = ND.genes[i].sym; showTab('genes'); selectGene(i, false);
}
function xrPickSuggestion(i) {
  XR.kbd.open = false; XR.kbd.q = '';
  $('#q').value = ND.genes[i].sym; showTab('genes'); selectGene(i);
}
// Stand inside: in the headset the tower is shown at about life size around you, centred where you stand
function xrRoom(on) { XR.room = on; }
// how close the headset may zoom: as close as the scene's own closest view, else 0.9 (closer, the scene would surround your head)
const xrMinD = () => (XR.room ? 0.05 : Math.min(0.9, ...Object.values(GL.sets[X.scene].cam || {}).map(v => +v[2] || 9)));
//#use xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOn
// a headset session begins: inside the tower as the page has it
xrOn('enter', () => { XR.room = !!X.room; });
//#use xrOnEnter
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd~2 xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
