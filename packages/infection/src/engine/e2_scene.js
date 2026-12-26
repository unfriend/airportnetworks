//#extend film
// (in explore mode the whole Earth stands further back where the free part of the picture is small: wayRoom, engine/e4_explore.js; the haze with it)
function lookMore(o, xr) { if (!xr && APP.mode === 'explore') o.back *= TRIP.room.k; }
