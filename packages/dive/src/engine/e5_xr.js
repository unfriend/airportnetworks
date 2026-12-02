//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup

// the dive's cap on the scene's size (src/SPEC.md, section 7): its sets keep no keepClear (a sampled cap would fight the
// zoom: a level growing past you would shrink the world), so the world's scale is capped here instead: nothing within
// ZXR.reach units of the focus (the core, radius 1.5 view units, and the scale) comes nearer your eyes than 0.35 m.
const ZXR = { near: 0.35, reach: 1.5, h: new THREE.Vector3() };
function xrCap(R0, gx, gy, gz) {
  ZXR.h.copy(XR.head); GL.rig.worldToLocal(ZXR.h);
  const d = Math.hypot(gx - ZXR.h.x, gy - ZXR.h.y, gz - ZXR.h.z);
  return Math.max(0.02, Math.min(R0, (d - ZXR.near) / ZXR.reach));
}
