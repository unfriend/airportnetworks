//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// Around you (src/SPEC.md, "Surround"; diveSur, e2_scene.js): the dive fills the room. The focus 1.2 m ahead of your eyes
// and 0.7 m under them (about 0.9 m over the floor of someone 1.6 m to the eyes), a view unit XR.baseR metres (Z keeps its
// meaning: the view at the focus 0.72 m wide), level, turned only to face you (the rig's turn), never resized or turned by
// hand: the grip moves the panel only (xrGrabScene) and xrCap's work is the chamber's (diveOut, src/sets/dive.js)
function xrPlaceLife() {
  if (!diveSur()) return false;
  const R = DIVE.sur;
  R.m = XR.baseR; XR.R = R.m; XR.hitR = 1.15; XR.target.set(0, 0, 0);
  GL.world.quaternion.identity(); GL.world.scale.setScalar(XR.R);
  GL.world.position.set(0, -R.below, -R.ahead);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress
// the trigger on the ladder of powers of ten (explore mode): held, the bead follows the ray; let go unmoved, a
// landmark's name glides there (diveLadderHit, e4_explore.js); anywhere else as every story (dragging turns the scene)
function xrPressScene(c, h) {
  if (h.kind === 'ladder') { if (APP.mode === 'explore') { c.press = { kind: 'ladder', h, y0: h.z, moved: false }; buzz(c, 0.2, 12); } return; }
  c.press = Object.assign(startDrag(c), { kind: 'globe', i: h.i, pk: h.pk }); orbit.held = true;
}
//#use xrRelease
function xrReleaseScene(c, p) {
  if (p.kind === 'ladder') { if (p.moved) { diveTarget(X.ze, 1); renderAll(); } else { buzz(c); diveLadderClick(p.h); } return; }
  if (p.kind === 'globe') orbit.held = false;
  if (!p.moved && p.pk) { buzz(c); xrClickPick(p.pk); }
}
//#use xrGrab
// around you the grip holds the panel only: the world is the room (src/SPEC.md, "Surround")
function xrGrabScene() { return diveSur(); }
//#use _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
// what a controller points at: the ladder (beside the core), else the scene as every story
function xrSceneHit(c) { return diveLadderHit(c.o, c.d) || xrBallHit(c); }
function xrDrag(c) {
  const p = c.press;
  if (p && p.kind === 'globe') dragGlobe(c, p);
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

// the dive's cap on the scene's size (src/SPEC.md, section 7): its sets keep no keepClear (a sampled cap would fight the
// zoom: a level growing past you would shrink the world), so the world's scale is capped here instead: nothing within
// ZXR.reach units of the focus (the core's rim, radius 1.5 view units and 1.5 down, and the scale) comes nearer your eyes than 0.35 m.
const ZXR = { near: 0.35, reach: 2.1, h: new THREE.Vector3() };   // (2.1: the core's lower rim, review of the code)
// (v282) Your eyes are taken where they were when the scene was placed (the rig's origin), and the focus where the
// story puts it (XR.globeBase), never where your head or your hands have since taken them: a head that comes close
// changes nothing, and the size your hands gave the scene multiplies the capped scale.
function xrCap(R0) {
  const s = XR.size, d = XR.globeBase.length();
  return s * Math.max(0.02, Math.min(R0 / s, (d - ZXR.near) / ZXR.reach));
}
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
