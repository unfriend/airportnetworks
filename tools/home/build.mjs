// Builds home.js, the shell's own headset Stories screen (HOST.home, v268; hosted in a story's frame since v270:
// docs/stories-screen/plan-step2.md, plan-slice2.md): the cards' drawing and the panel kit pasted from the shared engine
// parts (tools/engine/e5_xr.js, e6_panels.js: e5.js and e6.js here name them with //#use), with home.src.js, the home's own
// code, after them, all in one function so nothing leaks.
// usage (from anywhere): node tools/home/build.mjs          -> writes home.js at the app's root
//                        node tools/home/build.mjs --check  -> exits 1 if home.js is out of date
// (Named build.mjs on purpose: the relay's --watch --build runs every tools/<dir>/build.mjs as a source's build, so an
// engine part's edit rebuilds home.js on dev; tools/engine/all.mjs runs it too.) home.js is a shell file: a change to it is
// a release (a VERSION bump in sw.js, then node tools/release.mjs, which stamps home.js?v=<fingerprint> into index.html).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { expand } from '../engine/parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
const check = process.argv.includes('--check');
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
// what the pasted parts expect of a story, stood in for here (2.4 of the plan): the headset state they read and write, the
// frame (GL.renderer, GL.rig: the home's), the story's place in the cards (XR_HERE: none), and what the cards never reach
const STAND_INS = `// ---- stand-ins for what the pasted parts expect of a story (tools/home/build.mjs)
const XR = { landN: 0, fontOK: 0, clear: true, inStory: false, stories: true, main: null, foot: null, panels: [],
  land: [], landGroup: null, landRev: -1, panelMeshes: [] };
const GL = { get renderer() { return HOST.renderer; }, get rig() { return H.rig; } };
let XR_HERE = '';
// (Back to the story, and a press on its own card: v270, hosted in a story's frame, that story's way back (its hook's back,
// xrLandingClose); bare, no story behind the cards: nothing. The cards set no P.fb or P.tick, so panelTick never fades;
// (v273) their light alone is sent as bands (P.hb: the pasted panelSend and panelPatch)
function xrLandingClose() { if (H.mode === 'hosted' && typeof H.back === 'function') H.back(); }
function panelFade() { return null; }
// (the kit's K.pix, tools/engine/kit.js, as it is there: the home pastes no kit, and the pasted panelPatch sets its pixel
// store through it, where r187's renderer.state keeps its record)
const K = { pix(r, name, value) { if (r.state && r.state.pixelStorei) r.state.pixelStorei(name, value); else r.getContext().pixelStorei(name, value); } };
`;
const out = [
  '// Built by tools/home/build.mjs from tools/home/ and the shared engine parts (tools/engine/): do not edit by hand.',
  '// The shell\'s own headset Stories screen, HOST.home (docs/agents/shell.md; docs/stories-screen/plan-step2.md).',
  '(function () {',
  '\'use strict\';',
  'const H = {};   // (the home\'s own state, home.src.js; named here so the stand-ins can read its rig)',
  STAND_INS.trimEnd(),
  expand(read('e5.js'), 'e5_xr').trimEnd(),
  expand(read('e6.js'), 'e6_panels').trimEnd(),
  read('home.src.js').trimEnd(),
  '})();',
  '',
].join('\n');
const file = path.join(root, 'home.js');
let had = '';
try { had = fs.readFileSync(file, 'utf8'); } catch (e) { /* none yet */ }
if (check) {
  if (had === out) { console.log('home.js is current'); process.exit(0); }
  console.log('home.js is out of date: run node tools/home/build.mjs');
  process.exit(1);
}
if (had !== out) { fs.writeFileSync(file, out); console.log(`wrote home.js (${Math.round(out.length / 1024)} KB)`); } else console.log('home.js is current');
