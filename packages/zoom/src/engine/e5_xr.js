//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup

// the zoom's cap on the scene's size (src/SPEC.md, "Headset"): its sets keep no keepClear (a sampled cap would fight the
// zoom: a stop growing past you would shrink the world), so the world's scale is capped here instead: nothing within
// ZXR.reach units of the focus (a stop's radius-1 ball and the thread's ladder) comes nearer your eyes than XR_NEAR. A
// stop growing past you on its way out is see-through, writes no depth and is gone by 10^0.5 times its size (zoomEval).
const ZXR = { near: 0.35, reach: 1.45, h: new THREE.Vector3() };
// (v282) Your eyes are taken where they were when the scene was placed (the rig's origin), and the focus where the
// story puts it (XR.globeBase), never where your head or your hands have since taken them: a head that comes close
// changes nothing, and the size your hands gave the scene multiplies the capped scale.
function xrCap(R0) {
  const s = XR.size, d = XR.globeBase.length();
  return s * Math.max(0.02, Math.min(R0 / s, (d - ZXR.near) / ZXR.reach));
}
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
