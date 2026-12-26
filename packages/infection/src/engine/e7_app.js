//#extend film -labelEnd
// on a page the whole Earth stands in the part of the picture that is free (wayRoom, wayShift: engine/e4_explore.js); a headset's view is left as it is
function frameView(v, dt, xr) {
  if (xr) return v;
  const O = APP.mode === 'story' ? wayRoom(storyOwn().trip_at || 0, storyOwn(), true) : wayRoom(HAND.at, HAND.S); wayShift(O.x, O.y); if (O.k === 1) return v;
  for (let i = 0; i < v.length; i++) _wv[i] = v[i]; _wv.length = v.length; _wv[2] *= O.k; return _wv;
}
// the page's labels keep left of the ladder of sizes, unless explore mode has it step back
function labelEnd() { return GL.wide && TRIP.ladder && !(APP.mode === 'explore' && TRIP.room.hide > .5) ? TRIP.ladder : window.innerWidth; }
