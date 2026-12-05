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
const _xqi = new THREE.Quaternion(), _xpn = new THREE.Vector3();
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
function xrPlace(v) {
  if (xrPlaceLife(v)) return;   // (the engine's default: false)
  const d = Math.max(v[2], 0.05), w = XR.inW;
  _xq.setFromAxisAngle(_xX, clamp(v[1], -85, 85) * D2R).multiply(_xq2.setFromAxisAngle(_xY, -v[0] * D2R));
  // (explore's zoom: as close as its default view, the default size; closer views bigger)
  const d0 = (GL.sets.net.cam.default || [0, 0, 4.4])[2];
  let R = XR_UNIT * XR.size * (APP.mode === 'story' ? 1 : clamp(Math.pow(d0 / d, 0.6), 0.3, 6));
  XR.target.set(v[3], v[4], v[5]);
  // a little right of centre and below eye level, leaving room for the panel on the left
  const dc = 1.2, cx = 0.3, cy = -0.2, B = xrBound();
  XR.hitR = B;
  // plus wherever you have moved it with the grip; the story's focus side keeps facing you (moving freely, it keeps
  // the turn its home place gives it, times the turn you gave it, XR.rot)
  const gx = cx + XR.globeOff.x, gy = cy + XR.globeOff.y, gz = -dc + XR.globeOff.z;
  XR.globeBase.set(cx, cy, -dc);
  xrFace(_xq2, gx, gy, gz);
  GL.world.quaternion.copy(_xq2).multiply(_xq);
  // the target lands on the placement point
  _xb.copy(XR.target).applyQuaternion(GL.world.quaternion).multiplyScalar(R);
  GL.world.position.set(gx - _xb.x, gy - _xb.y, gz - _xb.z);
  if (w > 0.001) {
    // standing inside: upright, the side the inside view looks at in front, where its camera stands (the map's middle)
    // at your eyes (the rig's origin: where your head was as it was placed)
    const vi = XR.inV, Ri = XR_IN * XR.size;
    _xqi.setFromAxisAngle(_xY, -vi[0] * D2R);
    viewDir(vi, _xb).multiplyScalar(vi[2]).add(_xpn.set(vi[3], vi[4], vi[5])).applyQuaternion(_xqi).multiplyScalar(Ri);
    GL.world.quaternion.slerp(_xqi, w);
    GL.world.position.lerp(_xb.negate(), w);
    R = Math.exp(Math.log(R) + (Math.log(Ri) - Math.log(R)) * w);
    XR.hitR = B * (1 - w) + 3 * w;
    if (w > 0.5) viewDir(vi, XR.target).multiplyScalar(vi[2]).add(_xpn.set(vi[3], vi[4], vi[5]));   // (the ray's ball round your head)
  }
  XR.R = R;
  GL.world.scale.setScalar(R);
}
//#use xrPlaceLife
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere
//#use xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH xrTip
//#use _prc pickMemo pickRay xrController xrLetGo buzz rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit
//#use xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate xrExtraAlpha xrClickPick
//#use xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
