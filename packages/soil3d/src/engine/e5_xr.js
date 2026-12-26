//#extend film -xrZoom~2
// (the Zoom buttons: on the lift a step along the way at once, in a view of its own the view itself)
function xrZoom(f) { if (stands(PX.tab)) flyTo([orbit.cur[0], orbit.cur[1], orbit.cur[2] * f, 0, 0, 0], .4); else { liftBy(-Math.log10(f) / LIFT_GEAR * 2); renderAll(); } }
