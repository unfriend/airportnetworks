// One thread (the zoom story, a story package: tools/packages/SPEC.md): one continuous zoom from the Earth's friendship
// network down through a city, a person, the liver, a lobule, a liver cell and its protein network, a mitochondrion and
// ATP synthase, then across the cell into the nucleus, its chromatin and one gene, ATP5F1A, and the way its protein goes
// back into the machine; then all the way out. Each stop is a network of its own, joined by one lit thread; measured links
// (protein contacts, ppicell's data; the machine's subunit contacts, lbi's atp.js) look different from those drawn for
// illustration. Every number from src/sets/facts.js (FACTS) or computed from data at load. Made by the app's authors.
// Runs inside index.html, which owns the page, the renderer and the headset session.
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
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
//@@SETS@@
