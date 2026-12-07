// Draw lab, a hidden story package (tools/packages/SPEC.md): a test bench for drawing in a headset, one scene for each
// kind of drawing the stories do (balls, molecules far, middle and near, labels, meshes, lines, points and picture
// points), each with a ladder of counts and the ways it can be drawn, and what each rung draws (draws, triangles,
// points, bytes) computed from its own geometry. The bench's plan bench/plans/drawlab.json climbs every ladder on a
// headset (src/README.md). Nothing is data: the layouts are seeded random draws, the molecules ppicell's.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('@@KEY@@', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp MATHS SLICE
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = '@@KEY@@';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
//@@SETS@@
