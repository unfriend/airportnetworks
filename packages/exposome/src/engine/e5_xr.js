//#use WEBXR XR _xd _xq2 _xa _xX xrPlaceLife xrCap~2 XR_NEAR _xsm xrKey xrDrawn xrSampler _xjob xrPrep xrClear xrRecenterAsk
//#use xrRecenter xrLifeHome xrLabelMode xrCardMode
// (builder B) The scene's pose: the engine's xrPlace (the view's side facing you, floating in front, closer views
// bigger), blended (XR.inW) by the engine's xrStandIn to standing inside the substances' cloud: its middle at your eyes
// (the rig's origin), XR_IN m a unit, the cloud's inside view in front of you, as the CDK5 story stands you inside its
// map (v287: one shared part for both; this story states xrStand). In the story by story time alone (ST.stand: chapters
// cloud and end, standB in e3b_substances.js), so everyone at a station sees the same; in explore with the cloud's From
// inside view (eased). The sets that keep clear (cell, ppi, globe: keepClear) cap the scale (xrCap~2, eased by the
// frame's time), so a view never brings them nearer than 0.35 m to where your head was as the scene was placed; the
// cloud, which you stand inside, fades nothing near your head (the owner, 3 December 2026: the networks are to be seen
// up close; sets/cloud.js).
// (the engine's frame, which this story takes for its narrow and wide framing, passes xrPlace its dt (v287: before, this
// story's own xrPlace kept its own clock) but does not sample the sets that keep clear: frameFloor, called every frame,
// runs the sampling)
const XR_IN = 1.25;
Object.assign(XR, { inW: 0 });
//#use xrPlace xrStandIn
// standing inside (xrPlace, last): the weight brought up to date, by story time in the story, eased in explore with
// the cloud's From inside view; the view to stand in (the story's yaw on view()'s fresh copy) while the weight is on
function xrStand(dt) {
  const story = APP.mode === 'story';
  const want = story ? standB(storyT(APP.t)) : X.scene === 'cloud' && viewIs('cloud', 'inside') ? 1 : 0;
  XR.inW = story ? want : XR.inW + (want - XR.inW) * (1 - Math.exp(-(dt || 0) * 2.5));
  if (XR.inW < 0.002 && !want) XR.inW = 0;
  const w = XR.inW;
  if (!(w > 0.001 && GL.sets.cloud)) return false;
  const vi = view('cloud', 'inside');
  if (story) vi[0] += setYaw('cloud', storyT(APP.t));
  return vi;
}
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd~2 xrSetup

// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
