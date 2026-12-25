//#extend -init -loadStep -warm
// The default app (tools/engine/defaults/e7_app.js) with the film layer's load in place of its init and loadStep, warm left out: a load that keeps a
// headset's frames (tools/engine/SPEC.md, "The film layer"). The frame is the engine's, this story's lines in its openings
// (tools/engine/SPEC.md, "The openings in frame and init").
// on a page the whole Earth stands in the part of the picture that is free (wayRoom, wayShift: engine/e4_explore.js); a headset's view is left as it is
function frameView(v, dt, xr) {
  if (xr) return v;
  const O = APP.mode === 'story' ? wayRoom(storyOwn().trip_at || 0, storyOwn(), true) : wayRoom(PX.at, PX.S); wayShift(O.x, O.y); if (O.k === 1) return v;
  for (let i = 0; i < v.length; i++) _wv[i] = v[i]; _wv.length = v.length; _wv[2] *= O.k; return _wv;
}
// before the sets are laid: explore mode's way through the same world (engine/e4_explore.js), and which scales of the one world show
// now (sets/world.js); after: the bench's switch (benchHide, below)
function frameSets(at, S, t, dt, xr) {
  if (at === 'before') { if (APP.mode === 'explore') wayStep(S, dt); TRIP.drive(S); }
  else if (HOST.bench && HOST.bench.ab) benchHide(HOST.bench.ab('infection.hide', ''));
}
// the picture: the light and the backdrop, then on the page the lens, unless it is off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }

// A switch for the headset bench (tools/bench/SPEC.md 23): names of sets, or of one drawing of a set, that are not drawn, with commas between:
// 'carpet,virus.skin'. Nothing outside a bench job
function benchHide(list) {   // (what it hid is kept on itself: the load's own frames come before a variable down here is there)
  if (!list && !benchHide.last) return; const L = (',' + list + ',').toLowerCase();
  for (const k of SET_ORDER) { const g = GL.sets[k] && GL.sets[k].group; if (!g) continue; g.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { const off = !!list && (L.includes(',' + k + ',') || L.includes(',' + k + '.' + (o.name || '').toLowerCase() + ',')); o.layers.mask = off ? 0 : o.userData.lay0 || (o.userData.lay0 = o.layers.mask || 1); } }); }
  benchHide.last = list;
}

//#use loadTurns loadSend loadFilm
// (the bracket engine/e1_head.js opens closed here; the default's own last line closes an empty function)
})), void (function () {
