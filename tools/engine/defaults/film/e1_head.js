// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/film/) and the sets and engine files in src/: edit those, not this file.
// (The function stands in brackets for a reason: the browser then compiles all of it with the script, off the main thread, where the
// default head's bare function is only looked over there and compiled when the shell calls it.)
HOST.register('@@KEY@@', (function STORY(HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = '@@KEY@@';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// the film layer (tools/engine/SPEC.md): what the load's turns share with the sets (late, inTurn ...), the reader of data/*.bin (MODELS) and the page's
// lens (LENS), the light and the makers of things (fxLight), the one way of the view (wayPath) with its ruler (wayRuler) and explore mode along it (wayHand); before the sets, so that a twin's
// program has them too
//#use CARD TURN MODELS LENS FXK fxMakers FXMELT wayPath wayRuler wayHand fxLight
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
//@@SETS@@
const SETS_END = true;   // (a twin's program stops here: loadTwins, the film layer)
