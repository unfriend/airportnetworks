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
//#use labelTex labelRedraw labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip~3
// (S2, read by the shared xrTip~3 and xrSceneHit~2) the genes are picked by index in the tower: the tip and a pick hang
// in its frame; gene i's tip (its symbol and its first two disease groups, or null) and where it is drawn
const XR_PICK_SET = 'tower';
function xrTipText(i) { const g = ND.genes[i]; return g ? [g.sym, groupsOf(i).map(k => ND.groups[k].short).slice(0, 2).join(', '), 'tip'] : null; }
function xrPickAt(i) { return TW().anchors.gene(i); }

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

//#use xrController xrLetGo buzz rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene
// (S3) a press let go unmoved: the shared xrReleaseScene asks this; the pick is by index (xrSceneHit~2: p.i, -1 for none)
function xrClick(c, p) { if (p.i >= 0) { buzz(c); xrClickGene(p.i); } }
//#use xrGrab
function xrGrabScene() { return xrLife(); }   // standing inside the tower: life size round you
//#use _gq carry xrCarryScene xrResize xrPoint xrSceneHit~2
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
// (S2, read by the shared xrMinD) standing inside (as the page has it: XR.room), the headset zooms to 5 cm; else 0, the
// shared law (as close as the scene's own closest view, else 0.9)
function xrMinNear() { return XR.room ? 0.05 : 0; }
//#use xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOn
// a headset session begins: inside the tower as the page has it
xrOn('enter', () => { XR.room = !!X.room; });
//#use xrOnEnter
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd~2 xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
