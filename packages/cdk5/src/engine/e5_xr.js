//#use WEBXR XR
// standing inside the map: its weight (0..1) and the view it faces; the scene on show (xrPlace)
Object.assign(XR, { inW: 0, inV: [0, 0, 1, 0, 0, 0], scene: 0 });
//#use _xd _xq2 _xa _xX
// Here the story keeps the map at its default size (1 unit is XR_UNIT m: the sphere about 1.2 m across, placed 1.2 m in
// front as every story's scene), and explore's views make it bigger as they come closer, with no limit near your head
// (the owner, 5 December 2026, as in the other stories). In the first chapter, and with Stand inside in explore, it
// blends (XR.inW) to standing inside the map instead: its middle at your eyes, XR_IN m a unit (the sphere about 3 m
// across round you), turned so the inside view's side (CDK5's) is in front of you.
const XR_UNIT = 0.5, XR_IN = 1.25;
// (S2, read by the shared parts) the proteins are drawn in the net's frame whatever the scene (X.scene names a layout):
// the tip hangs there and a pick is marked there (xrTip, xrBallHit); the headset zooms as close as the net's closest view
// other than standing inside it (xrMinD; standing inside, the zoom does nothing)
const XR_PICK_SET = 'net', XR_MIN_SET = 'net', XR_MIN_SKIP = 'inside';
// how far the map reaches from its middle now (the layouts' bounds, eased with the scene on show): the controller ray's ball
function xrBound() {
  if (!XR_BOUND.length) return 1.25;
  const s = clamp(XR.scene || 0, 0, XR_BOUND.length - 1), k = Math.floor(s), f = s - k;   // (XR.scene: the frame's net_scene)
  return XR_BOUND[k] + ((XR_BOUND[Math.min(k + 1, XR_BOUND.length - 1)] || 0) - XR_BOUND[k]) * f;
}
// (the engine's xrPlace places the map and xrStandIn stands you inside it: this story states its size law, its ray's
// ball and whether it stands inside now; no limit near your head, the engine's xrCap)
// the map's size: in the story XR_UNIT m a unit; explore's zoom as close as its default view the default size, closer
// views bigger (xrPlace multiplies it by XR.size)
function xrSize(d) { return XR_UNIT * (APP.mode === 'story' ? 1 : clamp(Math.pow((GL.sets.net.cam.default || [0, 0, 4.4])[2] / d, 0.6), 0.3, 6)); }
// the controller ray's ball: the map's reach now
function xrHitR() { return xrBound(); }
// standing inside: the weight XR.inW and the inside view XR.inV, both brought up to date by the frame (on a page too:
// collabView reads the weight); the view to stand in while the weight is on
function xrStand() { return XR.inW > 0.001 && XR.inV; }
//#use xrPlace xrStandIn xrPlaceLife xrCap
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere
//#use xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH xrTip
//#use _prc pickMemo pickRay xrController xrLetGo buzz rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
//#use xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha xrClickPick
//#use xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
