//#extend film
// (where the whole picture stands further back to fit, the haze does too)
function lookMore(o, xr) { if (!xr) o.back *= Math.max(1, GL.fit || 1); }
