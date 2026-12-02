// Pass it on: how warnings, viruses and signals spread through networks, at three scales (an outreach story of the
// Ludwig Boltzmann Institute for Network Medicine, LBI-NetMed). A school of fish passes on a warning; the airports'
// globe carries an outbreak; the cell map's cell passes on a signal, and a protein in the wrong place stops it.
// The globe and the cell are the airports story's and the cell map story's own, taken unchanged from
// packages/airports/src/sets/model.js and packages/spatial/src/sets/model.js when this file is built (PASS_AIRPORTS, PASS_SPATIAL); the fish are new.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by packages/pass/src/build.mjs from the tour's kit, those two stories and the sets and engine parts in packages/pass/src:
// edit those, not this file.
HOST.register('pass', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades
// sets in and out and drives them through their params (see SETS.x.params).
// PASS_AIRPORTS and PASS_SPATIAL (the airports story's globe and the cell map story's cell, taken from those stories
// at build time) come first, then the sets: fish, globe, cell.
const SETS = {};
//@@SETS@@
