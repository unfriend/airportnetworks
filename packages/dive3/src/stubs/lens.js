// LENS, a stand-in for src/sets/lens.js (the laptop's camera effects): off, so the story's frame draws straight.
// src/build.mjs takes this file only while that one is absent. Pasted in a scope of its own: LENS is what comes out.
const LENS = {
  stub: true, step: 0,
  draw: () => false,          // (renderer, scene, camera, Z, t, dt): true when it drew the frame
  set() {},                   // the switch in explore: 3 full, 2, 1, 0 off
  fail() { LENS.step = 0; D3.u.uFin.value = 1; },
  dispose() {},
};
