//#extend -updateSets~2 -applyCamera
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, what a globe needs: its options, its camera on a page and the clock its planes and clouds run on. The Earth, the
// airports, the routes and the planes are the story's one set, world (src/SPEC.md).
// The globe's options (tools/engine/SPEC.md, "The globe parts"): explore mode's first view, [lat, lon, height over the
// surface in radii, tilt, heading], where the story ends (timeline.json's last camera event); the heights a page's wheel
// and a pinch allow; how near and far the globe comes in a headset. The rest of its look is the set's own
const GLOBE = globeOptions({ explore: [27, 392, 3.2, 0, 0], zoom: [0.1, 5] });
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
// the whole globe a little more, so that it fills the width, but close to the ground only by the height, or a phone would
// never see a place from near by. Near the ground explore mode's view stands on the land it looks at and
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
  const f = GL.fit || 1, { C, T, up } = globePose(c[0], c[1], c[2] * f + 0.15 * (f - 1) * smooth((c[2] - 0.9) / 1.6), c[3], c[4]);
  if (x) { C.addScaledVector(T, HAND.g); T.multiplyScalar(1 + HAND.g); }
  GL.camera.position.copy(C); GL.camera.up.copy(up); GL.camera.lookAt(T);
}
// The page's own look (the engine's part pageCard: dark glass, a card as tall as what its chapter has said so far, the
// chapters' names), since what stands behind it is always space: nearly black in both of the shell's looks, as in a
// photograph from orbit. Its own rules here are for its bars, its tabs, its panes and the pointer's tip. (A bar's number
// and name take no height of their own, so that a bar is as tall as its number says)
//#use pageCard
const PAGECARD = pageCard({ back: 0x02040a, shade: [0.86, 0.74, 0.32, 0.6, 0.34], css: `
#panel .bars { box-sizing: content-box; height: 114px; padding: 18px 0; margin: 10px 0 6px; } #panel .bar .v, #panel .bar .k { height: 0; margin: 0; padding: 0; line-height: 1; transform: translateY(-15px); } #panel .bar .k { transform: translateY(5px); }
@media (min-width: 900px) {
  #story p { margin-bottom: 12px; } #story .big { font-size: 52px; } #story .big small { font-size: 19px; } #story .bars { height: 88px; margin: 8px 0 12px; } #panel .bar .k { font-size: clamp(9.5px, 0.74vw, 11.5px); letter-spacing: -0.04em; }
  #story .legend li { font-size: 14px; padding: 2px 0; } #story .caption { margin-bottom: 8px; }
  .pane .curve { height: 96px; margin-top: 6px; } .pane .caption:has(+ div > .curve) { margin: 2px 0 0; } .pane h3 { font-size: 23px; } .pane .result { font-size: 38px; margin-top: 12px; }
}
@media (min-width: 900px) and (max-height: 730px) {
  #story p { margin-bottom: 9px; } #story .big { font-size: 40px; } #story .bars { height: 54px; margin: 3px 0 7px; } #story .legend li { font-size: 13px; padding: 0; } #story .route-mark { height: 34px; } #story .credits { font-size: 11px; line-height: 1.35; }
}
#explore .tabs button { padding-left: clamp(4px, 1.2vw, 10px); padding-right: clamp(4px, 1.2vw, 10px); }
#explore .tabs.two { display: grid; grid-template-columns: repeat(3, 1fr); }
.lbl > .ld { position: absolute; left: 0; top: 50%; height: 1.5px; transform-origin: 0 50%; background: currentColor; opacity: 0.75; border-radius: 1px; pointer-events: none; }
.lbl > .ld { top: 50%; margin-top: -0.75px; }
.lbl > .bk { display: none; } .lbl.off > .bk { display: inline; } .lbl.off { background: rgba(3, 8, 16, 0.5); }
` });
