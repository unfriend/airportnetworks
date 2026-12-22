//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// Around you, the one way in a headset: the fall fills the room. The focus 1.2 m ahead of your eyes and 0.7 m under them
// (about 0.9 m over the floor of someone 1.6 m to the eyes), a view unit XR.baseR metres (Z keeps its meaning: the view at
// the focus 0.72 m wide), level, turned only to face you (the rig's turn), never resized or turned by hand: the grip moves
// the panel only (xrGrabScene)
function xrPlaceLife() {
  if (!XR.on) return false;
  const P = DIVE.seat;
  P.m = XR.baseR; XR.R = P.m; XR.hitR = 1.15; XR.target.set(0, 0, 0);
  GL.world.quaternion.identity(); GL.world.scale.setScalar(XR.R);
  GL.world.position.set(0, -P.below, -P.ahead);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene
// the trigger on the ladder of powers of ten (explore mode): held, the bead follows the ray; let go unmoved, a
// landmark's name glides there (diveLadderHit, e4_explore.js); anywhere else as every story (dragging turns the scene:
// the shared xrPressScene, xrDrag and xrReleaseScene ask these three first, S3; true: the ladder's, in any mode)
function xrPressOwn(c, h) {
  if (h.kind === 'ladder') { if (APP.mode === 'explore') { c.press = { kind: 'ladder', h, y0: h.z, moved: false }; buzz(c, 0.2, 12); } return true; }
}
//#use xrRelease xrReleaseScene
function xrReleaseOwn(c, p) {
  if (p.kind === 'ladder') { if (p.moved) { diveTarget(X.ze, 1); renderAll(); } else { buzz(c); diveLadderClick(p.h); } return true; }
}
//#use xrGrab
// the grip holds the panel only: the world is the room
function xrGrabScene() { return true; }
//#use _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
// what a controller points at: the ladder, else the scene as every story
function xrSceneHit(c) { return diveLadderHit(c.o, c.d) || xrBallHit(c); }
//#use xrDrag
function xrDragOwn(c) {
  const p = c.press;
  if (p && p.kind === 'ladder') {
    DLAD.loose = true; const h = diveLadderHit(c.o, c.d); DLAD.loose = false;
    if (h && Math.abs(h.z - p.y0) > 0.03) p.moved = true;
    if (h && p.moved) diveTarget(h.z, 2);
  }
}
// the right stick zooms the target here (diveSticks, e2_scene.js), not the engine's orbit
function xrSticks() { return false; }
//#use _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup

// (no cap of the story's own on the scene's size: the world is the room, a view unit always XR.baseR metres)
//#use xrCap
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use @xr-home
