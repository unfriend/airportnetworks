//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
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
//#use xrGrab xrGrabScene _gq carry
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
function xrCap(R0, gx, gy, gz) {
  ZXR.h.copy(XR.head); GL.rig.worldToLocal(ZXR.h);
  const d = Math.hypot(gx - ZXR.h.x, gy - ZXR.h.y, gz - ZXR.h.z);
  return Math.max(0.02, Math.min(R0, (d - ZXR.near) / ZXR.reach));
}
