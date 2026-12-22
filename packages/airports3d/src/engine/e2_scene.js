//#extend -updateSets~2 -applyCamera
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, what a globe needs: its options, its camera on a page and the clock its planes and clouds run on. The Earth, the
// airports, the routes and the planes are the story's one set, world (src/SPEC.md).
// The globe's options (tools/engine/SPEC.md, "The globe parts"): explore mode's first view, [lat, lon, height over the
// surface in radii, tilt, heading], where the story ends (timeline.json's last camera event); the heights a page's wheel
// and a pinch allow; how near and far the globe comes in a headset. The rest of its look is the set's own
const GLOBE = globeOptions({ explore: [27, 392, 3.2, 0, 0], zoom: [0.05, 5] });
//#use globeOptions globeShows globeXYZ globeLL globeKm globePose
// The world's clock (seconds), for what moves by itself: the planes, the clouds, the sea. In the story it is the
// recording's, not the story's own, which is stretched to the voice (up to eight times faster in one place than in
// another), so a plane keeps its speed; explore mode goes on from where the story stopped
const WORLD = { t: 0 };
function updateSets(S, t, dt, story) {
  const s = GL.sets.world;
  WORLD.t = story ? narrT(t) : WORLD.t + dt;
  s.setAlpha(S.world_a);
  s.update(S, WORLD.t, dt);
}
// The camera on a page: the story's view carries its globe view whole (storyCam: v[12] to v[16]), explore mode's has the
// tilt and the heading in orbit.cur[6] and [7]. Where the screen is narrow (GL.fit over 1) the camera stands back: from
// the whole globe by the distance to its middle, so all of it still fits, but close to the ground only by the height, or a
// phone would never see a place from near by. Near the ground explore mode's view stands on the land it looks at and
// leans no farther than the mountains allow (HAND: engine/e4_explore.js)
const _acC = [0, 0, 0, 0, 0];
// (on a wide page the globe stands in the middle of what the panel leaves free: the shared resize puts it a little left of that)
function freeMiddle() {
  const c = GL.camera, v = c.view, p = LRECT.pr;
  if (!GL.wide || GL.bare || !v || !p || !p.width) return;
  const x = -Math.round(clamp(p.right / 2, 0.14 * v.fullWidth, 0.22 * v.fullWidth));
  if (v.offsetX !== x) c.setViewOffset(v.fullWidth, v.fullHeight, x, v.offsetY, v.width, v.height);
}
function applyCamera(v) {
  freeMiddle();
  const c = _acC, x = v === EXV;
  if (v.length > 16 && !x) for (let k = 0; k < 5; k++) c[k] = v[12 + k];
  else { c[0] = v[1]; c[1] = v[0] - 90; c[2] = v[2] - 1; c[3] = x ? Math.min(orbit.cur[6] || 0, HAND.free) : 0; c[4] = x ? orbit.cur[7] || 0 : 0; }
  const f = GL.fit || 1, { C, T, up } = globePose(c[0], c[1], c[2] * f + (f - 1) * smooth((c[2] - 0.9) / 1.6), c[3], c[4]);
  if (x) { C.addScaledVector(T, HAND.g); T.multiplyScalar(1 + HAND.g); }
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
