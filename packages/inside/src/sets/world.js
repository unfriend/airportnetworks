// The one world, in metres (SPEC.md, section 2), and the way of the view through it. A file of helpers, not a set.
//   FITS         what the figures share (models/fit.json): FITS.w, FITS.m: x (the axis), tall, site
//   TRIP        the view as every level reads it (the engine's wayPath: TRIP.level, TRIP.pose, TRIP.drive ...): explore mode writes where it stands into TRIP.own each frame (engine/e4_explore.js), and
//   TRIP.view   beside it, for the sets: { P: the pose (tree.js), end: 'w.liver', who, organ, fork, lw, xr, root: { w, m }, look }, brought up to date before any set's update
//   ROOT.w, .m  where a figure stands now: { x, y, z (the middle under its feet), turn (degrees, its base's), q (the same as [x, y, z, w]), on: how much of it is there (the other one leaves as one comes close) }
//   figureAt(w, group)      puts a group that holds a figure in its own frame (feet at 0, metres) there; the one whose brain one goes into leans as one comes near
//   mountOf(w, organ, out)  where a branch hangs now: { at, q, k }: its SITE in the world, the turn of its frame, its size
const ROOT = { w: null, m: null };
for (const w of ['w', 'm']) ROOT[w] = { x: FITS[w].x, y: FITS.plinth, z: 0, turn: 0, q: [0, 0, 0, 1], on: 1 };
// (a story needs a way from the script's side too: it stands still in the hall)
const TRIP = wayPath([[0, [0, .97, 0], Math.pow(10, .02), wayPath.ground(3.5)], [10, [0, .97, 0], Math.pow(10, .02), wayPath.ground(3.5)]], { far: 40 });
TRIP.view = { P: null, end: 'hall', who: '', organ: '', fork: '', lw: .02, netOn: 0, xr: false, root: ROOT, lent: new Set() };
const figureAt = (() => {
  // (one who goes into the brain comes to stand upright over the folds: from lw -1.15 to -2.1 the whole figure leans about the place one goes to, head and brain and all, sets/br.js, lean, turned round: its last bit is far out of the picture)
  const n = [0, 0, 0, 1], v = [0, 0, 0]; return (w, g) => {
    const r = ROOT[w], V = TRIP.view, q = g.quaternion; g.position.set(r.x, r.y, r.z); q.set(r.q[0], r.q[1], r.q[2], r.q[3]); if (V.organ !== 'brain' || V.who !== w || V.lw >= -1.15) return;
    const e = Math.min(1, (-1.15 - V.lw) / .95), l = FITS[w].lean, C = FITS[w].site.brain, h = Math.acos(Math.min(1, Math.abs(l[3]))), k = -Math.sign(l[3]) * Math.sin(h * e * e * (3 - 2 * e)) / Math.max(1e-6, Math.sin(h)); n[0] = l[0] * k; n[1] = l[1] * k; n[2] = l[2] * k; n[3] = Math.sqrt(Math.max(0, 1 - n[0] * n[0] - n[1] * n[1] - n[2] * n[2]));
    wayPath.turn(n, C, v); v[0] = C[0] - v[0]; v[1] = C[1] - v[1]; v[2] = C[2] - v[2]; wayPath.turn(r.q, v, v); g.position.x += v[0]; g.position.y += v[1]; g.position.z += v[2]; const [x, y, z, a] = r.q; q.set(a * n[0] + x * n[3] + y * n[2] - z * n[1], a * n[1] - x * n[2] + y * n[3] + z * n[0], a * n[2] + x * n[1] - y * n[0] + z * n[3], a * n[3] - x * n[0] - y * n[1] - z * n[2]);
  };
})();
const mountOf = (() => {
  const v = [0, 0, 0], D = Math.PI / 180;
  return (w, organ, o) => { const W = WAYS[organ], r = ROOT[w], a = (r.turn + (W.face || 0)) * D / 2; TREES.page.intoFig(w, W, organ, [0, 0, 0], v); TREES.page.intoWorld(w, v, r.turn, o.at, r.y - FITS.plinth); o.q[0] = o.q[2] = 0; o.q[1] = Math.sin(a); o.q[3] = Math.cos(a); o.k = (W.size && W.size[w]) || 1; return o; };
})();
// the trees of ways (sets/tree.js): a page's; a headset's is made as one enters, for the height one's eyes are at
const TREES = { page: treeOf({ fit: FITS, ways: WAYS, trunk: OUTSIDE.keys }), xr: null, of(xr, eye) { if (!xr) return TREES.page; if (!TREES.xr || Math.abs(TREES.xr.eye - eye) > .02) TREES.xr = treeOf({ fit: FITS, ways: WAYS, trunk: OUTSIDE.keys, xr: true, eye }); return TREES.xr; } };
