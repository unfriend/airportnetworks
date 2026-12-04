//#use WEBXR XR
// the Paths tab's two ends picked in the cell (pf, pt; pick: the one the next press fills) and a protein's partners and
// reach, worked out once for the pane while the moves stay as they are (aiKey, ai)
Object.assign(XR, { pf: -1, pt: -1, pick: 'from', aiKey: '', ai: null });
//#use _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick
// what this story states to the shared headset parts instead of replacing them (docs/agents/shell.md, "What a story
// states and what it hears"): the cell's middle comes no nearer than 1.9 (0.9 above its surface) and goes no farther than
// 6 (5 above it), for the thumbstick, the footer's Zoom and where explore mode's view is placed (a view shared from a page
// may be closer: the cell would come to your face); and a drag turns east-west over cos(latitude), as on a globe
const XR_NEAREST = 1.9, XR_FARTHEST = 6, XR_DRAG_LAT = true;
//#use xrMinD xrZoom xrOn
//#use xrMsg xrStart xrOnReset xrEnterScene
// a headset session begins: the Paths tab's ends from the page's path, the highlights' tubes thicker; it is over: the
// tubes as thin as the page has them
xrOn('enter', () => {
  if (X.pathEnds) { XR.pf = X.pathEnds[0]; XR.pt = X.pathEnds[1]; }
  GL.sets.cell.hlScale(1.4);
});
xrOn('end', () => GL.sets.cell.hlScale(1));
//#use xrOnEnter
//#use xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
//#use xrOnEnd
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
