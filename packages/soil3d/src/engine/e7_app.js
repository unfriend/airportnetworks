//#extend film -frameSets
// three of explore mode's views turn the world, not the camera (engine/e4_explore.js): the camera is then at rest
function frameView(v, dt, xr) { if (APP.mode !== 'explore') return v; wayMove(dt); return exploreView(); }
// before the sets are laid: explore mode's way through the same world (engine/e4_explore.js), and which scales of the one world show
// now (sets/world.js); after: the bench's switch (benchHide, below)
function frameSets(at, S, t, dt, xr) {
  if (at === 'before') { if (APP.mode === 'explore') wayStep(S, dt); else wayLeave(); TRIP.drive(S); }
  else if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab(KEY + '.hide', ''));
}
// this story's own work in the film's load (tools/engine/SPEC.md, "The film layer"): the names of the trial's feeds (sets/samples.js) over the middle of their plots, not beside it; explore mode's way
// through the world, once explore mode is made
function loadAlso(at) { if (at === 'labels') { for (const L of LBL.sets) L.mid = L.set === 'samples' && ['n7', 'n8', 'n9'].includes(L.at); } else if (at === 'explore') wayEnter(); }
