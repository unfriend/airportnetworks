// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
// (The function stands in brackets for a reason: the browser then compiles all of it with the script, off the main thread, where the
// default head's bare function is only looked over there and compiled when the shell calls it. The rest of this file is the
// default's, tools/engine/defaults/e1_head.js, but for the turns)
HOST.register('@@KEY@@', (function STORY(HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = '@@KEY@@';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ---- turns (engine/e7_app.js): whatever works long at the load does it a turn at a time. late(): whether this turn is over
// (late8, for loops in loops, asks the clock at every eighth call at most, and at each while the pieces between are long). inSlices: what the build makes of SETS.<name> = function (K) (src/slices.mjs):
// a set made in one go when it is called, as ever, and by its .bits a turn at a time (engine/e7_app.js)
const TURN = { end: Infinity, n: 0, k: 1, at: 0 };
const late = () => { const t = performance.now(), d = t - TURN.at; TURN.k = d > 0.25 ? 1 : d < 0.06 && TURN.k < 8 ? TURN.k + 1 : TURN.k; TURN.n = TURN.k; TURN.at = t; return t > TURN.end; }, late8 = () => (--TURN.n > 0 ? false : late());
// bitsOf(f)(..): f's own turns, or f in one go where it has none
const inSlices = bits => Object.assign((...a) => { const g = bits(...a); let r; do r = g.next(); while (!r.done); return r.value; }, { bits }), bitsOf = f => f.bits || function* (...a) { return f(...a); };
function* inTurn(l, f) { if (l.length === undefined) { const q = []; l.forEach((v, k) => q.push([v, k])); for (const [v, k] of q) { yield* f(v, k, l); if (late()) yield; } } else for (let i = 0; i < l.length; i++) { if (i in l) yield* f(l[i], i, l); if (late()) yield; } }   // (l.forEach(f), f a generator)
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
//@@SETS@@
const SETS_END = true;   // (a twin's program stops here: loadTwins, engine/e7_app.js)
