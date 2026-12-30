// The one world, in metres (SPEC.md, section 2), and the way of the view through it. A file of helpers, not a set.
//   FITS         what the figures share (models/fit.json): FITS.w, FITS.m: x (the axis), tall, site
//   TRIP        the view as every level reads it (the engine's wayPath: TRIP.level, TRIP.pose, TRIP.drive ...): explore mode writes where it stands into TRIP.own each frame (engine/e4_explore.js), and
//   TRIP.view   beside it, for the sets: { P: the pose (tree.js), end: 'w.liver', who, organ, fork, lw, xr, root: { w, m }, look }, brought up to date before any set's update
//   ROOT.w, .m  where a figure stands now: { x, y, z (the middle under its feet), turn (degrees, its base's), q (the same as [x, y, z, w]), on: how much of it is there (the other one leaves as one comes close) }
//   figureAt(w, group)      puts a group that holds a figure in its own frame (feet at 0, metres) there
//   mountOf(w, organ, out)  where a branch hangs now: { at, q, k }: its SITE in the world, the turn of its frame, its size
const ROOT = { w: null, m: null };
for (const w of ['w', 'm']) ROOT[w] = { x: FITS[w].x, y: FITS.plinth, z: 0, turn: 0, q: [0, 0, 0, 1], on: 1 };
// (a story needs a way from the script's side too: it stands still in the hall)
const TRIP = wayPath([[0, [0, .97, 0], Math.pow(10, .02), wayPath.ground(3.5)], [10, [0, .97, 0], Math.pow(10, .02), wayPath.ground(3.5)]], { far: 40 });
TRIP.view = { P: null, end: 'hall', who: '', organ: '', fork: '', lw: .02, netOn: 0, xr: false, root: ROOT, lent: new Set() };
const figureAt = (w, g) => { const r = ROOT[w]; g.position.set(r.x, r.y, r.z); g.quaternion.set(r.q[0], r.q[1], r.q[2], r.q[3]); };
const mountOf = (() => {
  const v = [0, 0, 0], D = Math.PI / 180;
  return (w, organ, o) => { const W = WAYS[organ], r = ROOT[w], a = (r.turn + (W.face || 0)) * D / 2; TREES.page.intoFig(w, W, organ, [0, 0, 0], v); TREES.page.intoWorld(w, v, r.turn, o.at, r.y - FITS.plinth); o.q[0] = o.q[2] = 0; o.q[1] = Math.sin(a); o.q[3] = Math.cos(a); o.k = (W.size && W.size[w]) || 1; return o; };
})();
// the trees of ways (sets/tree.js): a page's; a headset's is made as one enters, for the height one's eyes are at
const TREES = { page: treeOf({ fit: FITS, ways: WAYS, trunk: OUTSIDE.keys }), xr: null, of(xr, eye) { if (!xr) return TREES.page; if (!TREES.xr || Math.abs(TREES.xr.eye - eye) > .02) TREES.xr = treeOf({ fit: FITS, ways: WAYS, trunk: OUTSIDE.keys, xr: true, eye }); return TREES.xr; } };
