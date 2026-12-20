//#extend -FRAME
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and this story's own lines
// after it. FRAME: the default says no set is drawn in another's frame; here the path lies on the ring, so the two always
// turn together
const FRAME = { path: 'ring' };
// The frame's three hooks (the default's frameLife line, which declares them empty, is dropped in engine/e7_app.js; they
// stand here because e7_app.js's own lines come after the story's return, where a const is never reached): nothing life
// size or low; frameFloor, the frame's hook before the sets, reads the headset bench's example switch
const frameLife = () => false, frameLow = () => {}, frameFloor = () => manyStep();
// The bench's example switch (tools/bench/SPEC.md 23.2; README, "Switches for the bench"): hello.many, 0 to 200 more cubes
// under the ring, default 0 (the story as shipped: none). Read every frame; outside a bench job that set it, HOST.bench.ab
// gives the default. A higher count builds the cubes it lacks, 25 a frame, saying GL.jobPend meanwhile, so the bench's build
// wait sees a switch that rebuilds. Each cube is drawn always (no culling): one draw call an eye
const MANY = { made: [], g: null, geo: null, mat: null };
function manyStep() {
  const v = HOST.bench && HOST.bench.ab ? +HOST.bench.ab('hello.many', 0) : 0, n = Number.isFinite(v) ? Math.max(0, Math.min(200, Math.round(v))) : 0;
  if (!n && !MANY.g) return;
  if (!MANY.g) { MANY.g = new THREE.Group(); GL.world.add(MANY.g); MANY.geo = new THREE.BoxGeometry(0.04, 0.04, 0.04); MANY.mat = new THREE.MeshStandardMaterial({ color: '#ffb43b', roughness: 0.6 }); }
  for (let k = 0; k < 25 && MANY.made.length < n; k++) {
    const i = MANY.made.length, m = new THREE.Mesh(MANY.geo, MANY.mat);
    m.position.set(((i % 20) - 9.5) * 0.08, -0.6 - Math.floor(i / 20) * 0.08, 0.3); m.frustumCulled = false;
    MANY.g.add(m); MANY.made.push(m);
  }
  GL.jobPend = MANY.made.length < n;
  for (let i = 0; i < MANY.made.length; i++) MANY.made[i].visible = i < n;
}
