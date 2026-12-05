//#use WEBXR XR
Object.assign(XR, { pf: -1, pt: -1, pick: 'from' });   // a route's two ends in the network, and which one a click fills
//#use _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn
//#use xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ
//#use xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip~3
// (S2, read by the shared xrTip~3 and xrSceneHit~2) the curated proteins are picked by index in the interactome: the tip
// and a pick hang in its frame; protein i's tip (its symbol and role, or null) and where it is drawn
const XR_PICK_SET = 'int';
function xrTipText(i) { const p = INT().core[i]; return p ? [p.sym, p.role || p.name, 'tip'] : null; }
function xrPickAt(i) { return INT().anchors.protein(INT().core[i].sym); }

// --------------------------------------------------- picking a protein --
// The curated protein nearest a ray given in the world's own coordinates (explore mode, interactome on show)
const _pinv = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3();
function pickRay(o, d) {
  if (APP.mode !== 'explore' || X.scene !== 'int' || !INT().pick) return -1;
  _pinv.copy(INT().group.matrix).invert();
  return INT().pick(_po.copy(o).applyMatrix4(_pinv), _pd.copy(d).transformDirection(_pinv));
}

//#use xrController xrLetGo buzz rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene
// (S3) a press let go unmoved: the shared xrReleaseScene asks this; the pick is by index (xrSceneHit~2: p.i, -1 for none)
function xrClick(c, p) { if (p.i >= 0) { buzz(c); xrClickProtein(p.i); } }
//#use xrGrab xrGrabScene _gq carry xrCarryScene xrResize xrPoint xrSceneHit~2
//#use xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha
// ---------------------------------------------------------- explore glue --
function xrClickProtein(i) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (XR.routing) { xrSetPathEnd(i); return; }
  showTab('protein'); selectProtein(i, false);
}
// while routing, clicks in the network fill the highlighted end (From, then To)
function xrSetPathEnd(i) {
  const sym = INT().core[i].sym;
  if (XR.pick === 'to') { XR.pt = i; $('#pt').value = sym; }
  else { XR.pf = i; $('#pf').value = sym; XR.pick = 'to'; }
  if (XR.pf >= 0 && XR.pt >= 0) runRoute(XR.pf, XR.pt);
}
function xrPathPreset(s, t) {
  XR.pf = s; XR.pt = t; XR.pick = 'to';
  $('#pf').value = INT().core[s].sym; $('#pt').value = INT().core[t].sym;
  runRoute(s, t);
}
function xrClearPath() {
  XR.pf = -1; XR.pt = -1; XR.pick = 'from';
  clearRoute(); updateExtraLabels();
}
function xrPickSuggestion(i) {
  XR.kbd.open = false; XR.kbd.q = '';
  if (XR.routing) xrSetPathEnd(i);
  else { $('#q').value = INT().core[i].sym; showTab('protein'); selectProtein(i); }
}
//#use xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOn
// a route already set on the page carries into the headset
xrOn('enter', () => { if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; } });
//#use xrOnEnter
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
