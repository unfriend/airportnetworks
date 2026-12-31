//#extend film -xrZoom~2 -xrPlaceLife -xrLifeHome -xrLabelH
// (the Zoom buttons, out and in: a step along the way)
function xrZoom(f) { bodyNudge(-Math.log10(f) * 2, null); }
// (outdoors all of it stands further off and is larger by as much, seen from where your eyes were: the same picture, but behind the panel: OUTSIDE.stands)
// What is looked at stands straight ahead of you, 1.26 m off and as high as your eyes were when the scene was placed (a view unit is .45 m: the seat of every level, src/SPEC.md 5), and the world stands level: its
// floor is yours. (The shared placing keeps a scene a little to the right and lower, leaning towards you; a hall may not lean.) The panel gives way, to the left and lower
function xrPlaceLife(v) {
  const cx = 0, cy = 0, dc = 1.26, gx = cx + XR.globeOff.x, gy = cy + XR.globeOff.y, gz = -dc + XR.globeOff.z; _xq.setFromAxisAngle(_xX, 0); XR.hitR = 1.15; XR.target.set(0, 0, 0); XR.globeBase.set(cx, cy, -dc);
  xrFace(_xq2, gx, 0, gz); GL.world.quaternion.copy(_xq2).multiply(_xq); XR.far = OUTSIDE.stands(HAND.lw); XR.R = xrCap(1.25 * XR.baseR * XR.size, gx, gy, gz, 0) * XR.far; GL.world.scale.setScalar(XR.R); GL.world.position.set(gx, gy, gz).multiplyScalar(XR.far); return true;
}
// (a name is as large to the eye as ever, however far off the view stands)
function xrLabelH() { return .021 * (XR.far || 1) / XR.R; }
// the panel's own place, at your left hand and a little under your eyes: its middle 28 degrees to the left and 14 under them, square to them (LEAN), a metre off. It is 27 degrees wide, so it ends some 14 to the left of what one looks at (which is 20
// wide), its lowest button lies 32 under your eyes and it grows upwards from there: no higher than your eyes. (38 to the left and 23 under them, as it was, its outer buttons were 53 off and 43 down: past what one sees well without turning)
const LEAN = 14 * D2R;
function xrLifeHome() { const a = 28 * D2R, d = 1.02, c = Math.cos(LEAN); XR.panelHome.p.set(-Math.sin(a) * c * d, -Math.sin(LEAN) * d, -Math.cos(a) * c * d); XR.panelHome.yaw = a; XR.panelGroup.scale.setScalar(.78); }
