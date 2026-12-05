//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// The flock is life size round you: the land under your feet (the frame hangs at your head, so the land is a
// standing eye height below it: the reference space is 'local', so the floor is not known), the sunset ahead of
// where you faced when the place was set; views do not move it (xrPlace's life size: true, the floating placing skipped).
function xrPlaceLife(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const eye = 1.6;
  GL.world.quaternion.identity();
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, -eye, 0);
  XR.globeBase.set(0, -eye, 0);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels
//#use xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose
//#use xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH~2 xrTip~2 xrController xrLetGo buzz xrPress xrPressScene
// the trigger on the sky sends a falcon where you point (S3: the shared xrPressScene asks this first; every press is
// the flock's, so it says true to all: no globe to turn here)
function xrPressOwn(c, h) {
  if (h.kind !== 'sky' || XR.stories) return true;
  c.press = { kind: 'sky' };
  _sm.copy(GL.sets.flock.group.matrixWorld).invert();
  if (sendFalcon(_xb.copy(c.d).transformDirection(_sm).toArray())) buzz(c, 0.5, 40);
  return true;
}
//#use xrRelease xrReleaseScene~2 xrGrab xrGrabScene~2 _gq carry xrCarryScene xrResize
// anywhere but a panel is the sky: the dot sits far out along the ray, the ray 6 m long (S4: the shared xrPoint draws a
// hit with dist that long)
function xrSceneHit(c) { return { kind: 'sky', point: _xp.copy(c.d).multiplyScalar(6).add(c.o).clone(), dist: 6 }; }
//#use xrPoint xrDrag
// the thumbsticks spin and zoom nothing here: a live room on the floor round you (S4)
function xrSticks() { return false; }

//#use _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars~2
//#use XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
