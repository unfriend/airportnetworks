// All the way in (the dive story, a story package: tools/packages/SPEC.md): one continuous zoom from the whole Earth down
// through a river in Europe, a city, a park and one person, through the skin into the liver, its lobules and cells, one
// cell's nucleus, chromatin and the double helix, with a scale always on screen. One number falls smoothly for four
// minutes (Z, log10 of the view's width in metres: src/sets/dive.js); every level sits inside the one before at its true
// place and size about one fixed point, a base pair of the albumin gene. Every number from src/sets/facts.js (FACTS) or
// computed from data at load. Made by the app's authors. Runs inside index.html, which owns the page, the renderer and
// the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/) and the sets and
// engine files in src/: edit those, not this file.
HOST.register('@@KEY@@', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = '@@KEY@@';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one level of the dive (or the scale), built about the focus; the contract is src/SPEC.md (sections 3 to
// 5) and each set's interface README.md, "The sets".
const SETS = {};
//@@SETS@@
