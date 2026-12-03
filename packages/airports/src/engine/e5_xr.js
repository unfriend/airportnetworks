//#use WEBXR XR
// the Paths tab's two ends picked on the globe (pf, pt; pick: the one the next press fills), an airport's reach and the
// network's connectedness, worked out once for the panes while the closures stay as they are (aiKey, ai; ccKey, cc)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null, ccKey: '', cc: null });
//#use _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR
//#use xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick
// how close the thumbstick brings the globe (the engine's xrPoint): 0.9 above its surface, as the hand-written story's
const xrMinD = () => 1.9;
// and how far: 5 above its surface, as the hand-written story's thumbstick (the engine's default, 40 from the middle, is far
// beyond it)
const XR_MAX_D = 6;
// explore mode's view placed no nearer than the thumbstick brings it (a view shared from a page may be closer: the
// globe would come to your face), and a drag turning east-west over cos(latitude), as the hand-written story's
const XR_MIN_PLACE = 1.9, XR_DRAG_LAT = true;
// the footer's Zoom: the distance above the surface times f, within 0.9 and 5 (the hand-written story's)
function xrZoom(f) {
  const c = orbit.cur;
  orbit.from = c.slice();
  orbit.to = c.slice(); orbit.to[2] = 1 + clamp((c[2] - 1) * f, 0.9, 5);
  orbit.t0 = performance.now();
}
//#use xrMsg xrStart xrOnReset xrEnterScene
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker
function xrOnEnter() {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.globe.hlScale(1.4);
}
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
// the session is over: the tubes as thin as the page has them
function xrOnEnd() { GL.sets.globe.hlScale(1); }
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
