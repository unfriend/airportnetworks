//#extend film -frameSets
// explore mode turns the world, not the camera (engine/e4_explore.js): the camera is always at rest
function frameView(v, dt, xr) { bodyMove(dt); return REST; }
// before the sets are laid: where one stands and what is open there, then which scales of the one world show; after: the bench's switch (benchHide, below)
function frameSets(at, S, t, dt, xr) {
  if (at === 'before') { bodyStep(S, dt); TRIP.drive(S); STALLS.part('the view'); }
  else { STALLS.part('the levels laid'); GL.scene.onBeforeRender = STALLS.drawn; NETSHOW.lay(GL.sets); if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab(KEY + '.hide', '')); }
}
// this story opens in explore mode, at the address's place if it names one (#inside&at=w.liver&lw=-4)
function loadAlso(at) { if (at === 'explore') bodyFirst(); else if (at === 'gone') { STALLS.gone(); WINGS.dispose(); LADDER.gone(); } }
