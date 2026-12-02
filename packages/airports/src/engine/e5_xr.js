//#use WEBXR XR
// the Paths tab's two ends picked on the globe (pf, pt; pick: the one the next press fills), an airport's reach and the
// network's connectedness, worked out once for the panes while the closures stay as they are (aiKey, ai; ccKey, cc)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null, ccKey: '', cc: null });
//#use _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR
// the engine's placeLabelXR, and each label (not the pointer's tip) faded as it slips behind the globe, as on a screen
// (XR.camLocal: your head in the globe's frame)
function placeLabelXR(L, alpha, S) {
  // on top (a sprite), in 3D (a sign) or hidden, as the shell's setting says; the pointer's tip is always a sprite
  const m = L === XR.tip ? 'face' : XR.lm, fixed = m === 'fixed';
  if (alpha <= 0.001 || m === 'hidden') { hideLabelXR(L); return; }
  if (fixed ? L.sprite : L.sign) (fixed ? L.sprite : L.sign).visible = false;
  const sp = fixed ? labelSign(L) : labelSprite(L), o = L === XR.tip ? alpha : alpha * labelShows(L, XR.camLocal);
  sp.visible = o > 0.01;
  sp.material.opacity = o;
  labelPos(L, sp.position);
  const hm = xrLabelH(sp);
  sp.scale.set(hm * sp.userData.aspect, hm, 1);
  if (fixed) {
    // upright and turned to you, about the vertical only (the rig's frame): a sign in the scene, not a sprite on top
    _fv.copy(sp.position).applyMatrix4(GL.world.matrix);
    sp.quaternion.copy(XR.signL).multiply(_fq.setFromAxisAngle(_xY, Math.atan2(XR.signH.x - _fv.x, XR.signH.z - _fv.z)));
  }
}
//#use xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick
// how close the thumbstick brings the globe (the engine's xrPoint): 0.9 above its surface, as the hand-written story's
const xrMinD = () => 1.9;
// and how far: 5 above its surface, as the hand-written story's thumbstick (the engine's default, 40 from the middle, is far
// beyond it)
const XR_MAX_D = 6;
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
