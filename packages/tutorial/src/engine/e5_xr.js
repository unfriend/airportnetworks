//#use WEBXR XR _xd _xq2 _xa _xX xrPlace
// The guide stands on your floor, life size: the set's frame hangs under the rig (set from your head when the place was
// set, level), its floor the floor plane's height where the session reports planes (the plane labelled floor, the
// largest; else the lowest large plane facing up over a metre below your head; read once a second until found, kept,
// moved only if it moves more than 5 cm), else a standing eye height (1.6 m) below where your head was. The same in VR
// and AR; views do not move it, and this never moves GL.rig itself (xrPlace's life size: true, the floating placing
// skipped).
const XRF = { y: null, t: 0 };
function xrPlaceLife(v) {
  XR.R = 1; XR.hitR = 1; XR.target.set(0, 0, 0);
  const y = XRF.y === null ? -1.6 : XRF.y - GL.rig.position.y;
  GL.world.quaternion.identity();
  GL.world.scale.setScalar(1);
  GL.world.position.set(0, y, 0);
  XR.globeBase.set(0, y, 0);
  return true;
}
//#use xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode xrFreeOn xrSig xrWalking xrPanels
//#use xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf xrQ xrSceneRot xrPanelPose
//#use xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw labelSprite labelSign
//#use dropSprite hideLabelXR placeLabelXR xrLabelH~2 xrTip~2 xrController xrLetGo buzz xrPress xrPressScene
// the trigger on a node sends a signal from it (the target only lights while your ray is on it) (S3: the shared
// xrPressScene asks this first; every press is the guide's, so it says true to all: no globe to turn here)
function xrPressOwn(c, h) {
  if (h.kind !== 'node' || XR.stories) return true;
  c.press = { kind: 'node' };
  if (sendSignal(h.id)) buzz(c, 0.5, 40);
  return true;
}
//#use xrRelease xrReleaseScene~2 xrGrab xrGrabScene~2 _gq carry xrCarryScene xrResize
// the guide's network and target, in the set's frame; else where the ray meets the floor (the guide's visor follows it)
// (S4: the shared xrPoint asks this once no panel is nearer; a node names its tick key, hk, and the floor the ray's
// length, dist, in the set's frame)
const _xgo = new THREE.Vector3(), _xdd = new THREE.Vector3(), _xgm = new THREE.Matrix4();
function xrSceneHit(c) {
  if (!GL.sets.guide) return null;
  const s = GL.sets.guide;
  _xgm.copy(s.group.matrixWorld).invert();
  _xgo.copy(c.o).applyMatrix4(_xgm); _xdd.copy(c.d).transformDirection(_xgm);
  const sh2 = s.hit(_xgo.toArray(), _xdd.toArray());
  if (sh2) return { kind: sh2.kind, id: sh2.id, point: _xp.fromArray(sh2.point).applyMatrix4(s.group.matrixWorld).clone(), hk: sh2.kind === 'node' ? 'n' + sh2.id : '' };
  if (_xdd.y < -0.05) {
    const k = -_xgo.y / _xdd.y;
    if (k > 0 && k < 8) return { kind: 'floor', point: _xp.copy(_xdd).multiplyScalar(k).add(_xgo).applyMatrix4(s.group.matrixWorld).clone(), dist: k };
  }
  return null;
}
//#use xrPoint xrDrag
// the thumbsticks spin and zoom nothing here: the guide stands on your floor, life size (S4)
function xrSticks() { return false; }

//#use _xUp xrBegin
// once the head's pose is read: the floor from the session's planes (once a second until found)
function xrPosed(frame, ref, pose) {
  if (!pose || !frame || !ref) return;
  const now = performance.now();
  if (XRF.y !== null && now - XRF.t < 1000) return;
  XRF.t = now;
  let planes = null;
  try { planes = frame.detectedPlanes; } catch (e) { planes = null; }   // (Chromium throws where the feature is off)
  if (!planes || typeof planes.forEach !== 'function') return;
  const headY = XR.head.y;
  let best = null;
  planes.forEach(pl => {
    let pose2 = null, poly = null, lab = '';
    try { pose2 = frame.getPose(pl.planeSpace, ref); poly = pl.polygon; lab = String(pl.semanticLabel || '').toLowerCase(); } catch (e) { return; }
    if (!pose2 || !poly || poly.length < 3 || pl.orientation === 'vertical') return;
    const y = pose2.transform.position.y;
    let a = 0;
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p.x * q.z - q.x * p.z; }
    a = Math.abs(a) / 2;
    const score = lab === 'floor' ? 1e6 + a : y < headY - 1 && a > 1 ? -y : -Infinity;
    if (score > -Infinity && (!best || score > best.s)) best = { s: score, y };
  });
  if (best && (XRF.y === null || Math.abs(best.y - XRF.y) > 0.05)) XRF.y = best.y;
}
//#use xrPointed xrUpdate xrExtraAlpha xrMsg xrStart xrOnReset xrEnterScene xrOn
// a session begins: its floor is found afresh
xrOn('enter', () => { XRF.y = null; XRF.t = 0; });
//#use xrOnEnter
// the stars in the headset: only in VR, faint (a tenth); never on the page
//#use xrStars~3
//#use XR_AWAY_MS xrVisibility xrFreshStart xrAdopt xrEnded
// it is over: found afresh next time
xrOn('end', () => { XRF.y = null; });
//#use xrOnEnd
//#use xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
