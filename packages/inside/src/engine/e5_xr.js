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
// the panel's own place: small, its middle 38 degrees to the left and its top under your eyes, turned to you; so the way straight ahead stays free of it for 24 degrees
function xrLifeHome() { const a = 38 * D2R, d = 1.02; XR.panelHome.p.set(-Math.sin(a) * d, -.30, -Math.cos(a) * d); XR.panelHome.yaw = a; XR.panelGroup.scale.setScalar(.82); }
