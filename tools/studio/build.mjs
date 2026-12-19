// Assembles stories/studio.js (the studio: your own scenes, a page that is not a story) from the tour's kit
// (tools/engine/kit.js), three.js r128's own add-ons vendored in vendor/ (pasted with their licence lines, each wrapped so
// nothing of them shows outside the story but THREE.*: fflate's UMD sees no module, exports, define or global self), and
// two of three.js r133's, KTX2Loader.js and WorkerPool.js (the last plain-script KTX2Loader that needs nothing r128 lacks:
// the scene's KTX2 textures transcoded to what the GPU keeps compressed; vendor/README.md),
// meshoptimizer's simplifier (vendor/), the sets and the engine parts in this folder.
// Since v226 the built files carry no comments (the sources keep theirs; a comment that names a licence stays: strip
// below), and what only converting or editing needs is in parts of their own, loaded on demand (PARTS, partLoad in the
// built file): stories/studio-convert.js (the loaders of FBX, OBJ, PLY, STL and TGA, the GLTFExporter, meshoptimizer's
// simplifier) the first time a model of those kinds is read, converted or made lighter; stories/studio-edit.js (the
// page's arrows, TransformControls) while the studio loads, never with &visit. Both are in sw.js's SHELL.
// Per copy of three.js (three.js stage 1, plan row TJ): the add-ons above are r128's and run only on r128. On r187 the
// studio takes r187's own (vendor-r187/, written by node tools/three/vendor.mjs addons 0.187.0) from three more parts,
// stories/studio-core187.js (what showing a scene needs: SkeletonUtils, GLTFLoader, WorkerPool, KTX2Loader; fetched as the
// studio starts and waited for before its first model: coreWait, engine/e10_app.js), studio-convert187.js and
// studio-edit187.js; partLoad(name) takes <name>187 when THREE.REVISION is '187'. Since the flip (step 10: three.min.js is
// r187) all five parts are in sw.js's SHELL (an offline device runs r187); served from stories/ (relay/api/files.mjs APP_DIRS).
// usage (from the repository root): node tools/studio/build.mjs        -> writes stories/studio.js and its parts
//                                   node tools/studio/build.mjs --check -> exits 1 if any of them is out of date
//                                   node tools/studio/build.mjs --raw <dir> -> also writes them with their comments to
//                                   <dir> (to compare: the same tokens; docs/agents/studio.md)
//                                   node tools/studio/build.mjs --taken -> prints the parts the build takes in taken.txt's
//                                   format (writes nothing: redirect it by hand, `> tools/studio/taken.txt`)
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { expand } from '../engine/parts.mjs';
import { resolve } from '../engine/groups.mjs';
import { declared, topClash } from './top.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..');
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
const SET_FILES = ['stage', 'looks'];
// (images: the pictures the browser cannot show, and texture names; ktx2: compressed textures, KTX2 written in workers and
// read back; convert: the converter; modules that tools/studio/convert.mjs loads in its headless page too)
const ENGINE = ['e2_scene', 'e3_story', 'records', 'kinds', 'e4_files', 'images', 'ktx2', 'netconv', 'convert', 'ik', 'e5_models', 'e6_items', 'e6b_cuts', 'e6c_groups', 'prefab', 'e6d_shapes', 'e6e_motion', 'e6f_path', 'e6g_behave', 'e6h_ghost', 'e6i_tex', 'e6j_voice', 'e6k_trk', 'e6l_puppet', 'e6m_anim', 'e6n_plays', 'e6o_walls', 'e6p_scan', 'e6q_screens', 'e6r_paint', 'e6s_seq', 'e6t_press', 'e6u_send', 'e6v_stream', 'e6w_loops', 'e6x_trails', 'e6y_walks', 'e6z_goggles', 'e6zn_net', 'e6zo_board', 'e6zp_link', 'e6zp_dnet', 'e6zq_prefab', 'e7_explore', 'e7b_upload', 'e7c_direct', 'e7d_lite', 'e7e_pics', 'e7f_viewer', 'e7g_examples', 'e7h_colour', 'e7h_seqview', 'e7i_timing', 'e8_xr', 'e9_panels', 'e10_app'];
// (e6e_motion: simple motions, and the pipeline that draws an item's pose; e6f_path: recorded paths, the recorder;
// e6g_behave: behaviours, shared from the headset they react to; e6m_anim: a selected model's timeline while editing; e6n_plays: trigger cubes that start things (a clip, a sound, a recorded path, a motion) as you walk in or out; e6o_walls: things on the room's walls (a behaviour's kind 'wall', on the walls this headset's room scan finds); e6p_scan: the headset's room scan saved as a model of the scene; e6q_screens: screens, video and audio players with a playlist, shared or each person's own (kind v); e6r_paint: paintings, strokes drawn in the air with a ribbon, a tube, a glow pen or a spray can (kind d); e6h_ghost: the ghost where a moving item is placed, the
// page's arrows on it, and Pause; e6i_tex: trigger cubes that change pictures on objects; e6j_voice: recordings past 2
// minutes kept as files of the scene, and a voice recorded with the movement; ik: the trackers' solver, a module as convert is
// (tools/studio/test-ik.mjs runs it in Node); e6k_trk: props that follow one of the PC's Vive trackers; e6l_puppet: a Mixamo
// character worn with trackers, lined up with its performer, and its takes. e7c_direct: a relay that keeps its scenes in R2, signed
// links and uploads straight into the bucket; after the Upload pane, whose uploads it takes over. e7d_lite: an object's
// Fewer triangles and Change texture, and the Upload pane's share and preview per model. e7e_pics: the Add pane's
// pictures of the models, made with every GLB and by Make pictures. e7f_viewer: a model looked at over the whole window,
// from an Upload row's Preview, Fewer triangles' Look closer and an Add card's Look. e7g_examples: the scenes that ship with
// the app, opened read only or copied to the relay; e7h_colour: the shared colour picker, page popover and headset block; e6s_seq: sequences, timelines of events on items, kind q; e7h_seqview: a sequence's lane view on a page; e7i_timing: a story copy's timing (its timeline as data) retimed in the lane view and saved into the copy's arrangement (step 16); e6x_trails: trails of light behind items and people's hands, v158; e6y_walks: an object's clip played by the distance it covers, As it moves, v164; e6u_send: sends to the output page (MIDI and OSC: a cube's, a press's and a sequence's send entries, the effect 'send', the room's sw and bt, HOST.cur.out); e6zn_net: networks, Small World (kind n: people and stand-ins as nodes, threads, islands, the spark, shortcuts; the room's outcome nr.<id>); e6zo_board: canvas screens (the goggles' GameScreen and a network's board), a network's board and its card's editing rows)
// e6zp_link: link cards, kind k, a card like a story's that opens a web page through the shell's gate (HOST.link), v297.
// prefab: the prefabs' tables (every field of a record that names an item, a file or a folder), remap, refsOut, files and
// the frame's quarter turns (slice P0, 7 December 2026; e6zq_prefab.js uses it); a module as images is, after the groups
// (tools/studio/test-prefab.mjs runs it in Node and holds its tables against norm, taken from stories/studio.js as built).
// records: the studio's records described once (the kinds in layout.json's order, their limits, the save's order, the
// fields never in a file or kept by Undo), and the tables derived from it (RECS: LIMITS, LAYOUT_LISTS, the room's item keys);
// before e4_files, which reads them first; a module as prefab is (tools/studio/test-records.mjs runs it in Node; plan row MR,
// row 12, step 1a).
// kinds: the registry of kinds (KIND, kindOn): an entry a kind, filled by the kind's own file with its hooks as the studio
// loads; after records, whose RECS.KINDS it reads, and before e4_files and every kind's file (plan row MR, row 12, step 3a).
// netconv: a dataset (a wwiznet folder or ZIP) made a Data network's set in the page, for the Upload pane (slice N3: a
// module as ktx2 is, tools/nets/convert.mjs and pages.mjs run it in Node).
// e6zp_dnet: data networks, kind w, a network of up to 100,000 nodes from the scene's files drawn by NETD (slice N2).
// e6zq_prefab: prefabs (slices P1 and P2, 7 December 2026): Save as prefab... on a group's or an item's card, the Add pane's
// shelf (this scene's and every other scene's), placing one (its files brought from another scene first), Remove.
// the app's add-ons, in the order they need each other (WorkerPool and KTX2Loader are r133's, not r128's: the KTX2Loader
// needs the pool, and nothing else of r133). VENDOR: in stories/studio.js, what showing a scene needs; PARTS: the parts
// loaded on demand, each add-on in the order they need each other (the NURBS curve before the FBX loader that asks for it)
const VENDOR = ['GLTFLoader', 'WorkerPool', 'KTX2Loader', 'SkeletonUtils'];
const PARTS = {
  convert: { say: 'the converter\'s: the loaders of FBX, OBJ, PLY, STL and TGA, the GLTFExporter and meshoptimizer\'s simplifier', vendor: ['NURBSUtils', 'NURBSCurve', 'TGALoader', 'FBXLoader', 'OBJLoader', 'MTLLoader', 'PLYLoader', 'STLLoader', 'GLTFExporter'], meshopt: true },
  edit: { say: 'the page\'s arrows (TransformControls)', vendor: ['TransformControls'] },
};
// (three.js stage 1) the same add-ons, r187's own (vendor-r187/, bundled by tools/three/vendor.mjs), in parts of their own,
// <name>187, which partLoad takes on r187: core187 holds VENDOR's four, SkeletonUtils first (r187's GLTFLoader reads its
// clone, as THREE.SkeletonUtils.clone when it is defined: every r187 add-on is pasted after the siblings it reads, checked
// below); convert187 and edit187 as their r128 parts, their add-ons in the same order
const R187 = 'vendor-r187';
PARTS.core187 = { say: 'r187\'s add-ons that showing a scene needs (SkeletonUtils, GLTFLoader, WorkerPool, KTX2Loader), loaded as the studio starts on r187', vendor: ['SkeletonUtils', 'GLTFLoader', 'WorkerPool', 'KTX2Loader'], dir: R187 };
PARTS.convert187 = Object.assign({}, PARTS.convert, { say: PARTS.convert.say + ', r187\'s', dir: R187 });
PARTS.edit187 = Object.assign({}, PARTS.edit, { say: PARTS.edit.say + ', r187\'s', dir: R187 });
if (PARTS.core187.vendor.slice().sort().join() !== VENDOR.slice().sort().join()) throw new Error('the r187 core part must hold VENDOR\'s add-ons, r187\'s');

// ---- the vendored add-ons
const fflate = read('vendor/fflate.min.js').trim();
const iife = (f, dir = 'vendor') => {
  const src = read(`${dir}/${f}.js`).trim();
  if (!/^\( function \(\) \{/.test(src) || !/THREE\.\w+ = \w+;\s*\} \)\(\);$/.test(src)) throw new Error(dir === R187 ? `${dir}/${f}.js is not in the shape tools/three/vendor.mjs bundles r187's add-ons into (it would leak names): run node tools/three/vendor.mjs addons 0.187.0 (${dir}/README.md)` : `vendor/${f}.js is not the IIFE three.js r128 (or r133) ships (it would leak names): check vendor/README.md`);
  return src;
};
// (r187's add-ons) the siblings one reads as it is defined (= THREE.<add-on>, as vendor.mjs bundles them: the README's
// Reads column) are set before it: earlier in its part, or in core187, which the studio has before any other part
const ADDON_NAMES = new Set(Object.values(PARTS).flatMap(P => P.vendor));
for (const [name, P] of Object.entries(PARTS)) {
  if (P.dir !== R187) continue;
  const before = new Set(name === 'core187' ? [] : PARTS.core187.vendor);
  for (const f of P.vendor) {
    for (const m of iife(f, R187).matchAll(/= THREE\.(\w+)\b/g)) if (ADDON_NAMES.has(m[1]) && m[1] !== f && !before.has(m[1])) throw new Error(`${R187}/${f}.js reads THREE.${m[1]} as it is defined, and the part ${name} pastes it before ${m[1]}: put ${m[1]} first`);
    before.add(f);
  }
}
// (three.js stage 1) r128's, run only on r128: on r187 the part core187 sets r187's own before the studio's first model
const three = 'if (THREE.REVISION !== \'187\') {   // (r128\'s add-ons: on r187, r187\'s own come from the part core187, partLoad)\n' + VENDOR.map(f => `// ---- ${f}.js\n${iife(f)}\n`).join('\n') + '}\n\n';
// meshoptimizer's simplifier (1.3.0, MIT, its WASM inside the file), unchanged but for its last line, an ES module's export:
// pasted, in the convert part, inside a function the studio calls the first time it makes a model lighter (Fewer
// triangles: meshoptLoad), so its WASM is made only then and nothing of it shows outside that function but what it returns
const meshoptSrc = () => {
  const src = read('vendor/meshopt_simplifier.js').trimEnd(), tail = '\nexport { MeshoptSimplifier };';
  if (!src.endsWith(tail) || !/^\/\/ This file is part of meshoptimizer library and is distributed under the terms of MIT License\.\n/.test(src) || !/\nvar MeshoptSimplifier = \(function \(\) \{/.test(src)) throw new Error('vendor/meshopt_simplifier.js is not the file meshoptimizer 1.3.0 ships (one var and its export at the end): check vendor/README.md');
  return src.slice(0, -tail.length);
};
const meshopt = () => `// ---- meshopt_simplifier.js: defined only when the studio first makes a model lighter (Fewer triangles, the Upload
// pane's share), its WebAssembly made then too (await meshoptLoad().ready)
function meshoptLoad() {
if (meshoptLoad.s) return meshoptLoad.s;
${meshoptSrc()}
return (meshoptLoad.s = MeshoptSimplifier);
}
`;
const vendor = [
  '// three.js r128\'s own add-ons (three@0.128.0, examples/js; MIT, as three.min.js: three.LICENSE.txt), and r133\'s',
  '// KTX2Loader and WorkerPool (three@0.133.0, examples/js: the KTX2 textures; MIT likewise), unchanged, and',
  '// fflate 0.6.9 (MIT, Arjun Barrett, https://github.com/101arrowz/fflate), which the FBX loader needs to unpack',
  '// compressed binary arrays. Each add-on is its own function that sets THREE.<name> only; fflate is kept in this',
  '// story\'s closure (its UMD wrapper finds no module, exports, define or global self).',
  'const fflate = (function () {',
  '  const module = undefined, exports = undefined, define = undefined, self = {};   // (only self.fflate is set)',
  fflate,
  '  return self.fflate;',
  '})();',
  three,
].join('\n');

// ---- the comments taken out of the built files (v226: about a fifth of the studio's bytes). A small scanner that knows
// strings, template literals (and the code inside their ${}), regular expressions and comments; a comment that names a
// licence, or a /*! block, stays. A line that held only a comment goes, line and all; a comment after code goes with the
// spaces before it; a block comment inside a line becomes a space (a newline if it held one, for the semicolons the
// browser inserts); blank lines go too. Checked once against acorn's tokens (the same tokens before and after: --raw).
// A '/' is a regular expression's start unless the token before it ends an operand (a name, a number, a string, ')' or
// ']', and '++' or '--', v226's review: i++ / 2); after '}' it is read as a regular expression, which no source here
// divides after. Every build, --check among them, also proves each built file parses (vm.Script) and that stripping it
// again changes nothing, so a misread '/' that swallows code fails the build rather than reaching a page.
const KEEP = /licen[cs]e|copyright|\bMIT\b/i;
const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
function strip(src) {
  let i = 0, prev = '';   // prev: the last token's kind ('id', 'kw', 'num', 'str', or the punctuator itself)
  const n = src.length, tpl = [], o = [];   // tpl: for each template literal whose ${} we are in, the braces open inside it
  const put = t => { o.push(t); };          // (o: the output in pieces, so taking spaces off its end never copies all of it)
  const lineHead = () => {   // nothing but spaces before it on its line
    for (let k = o.length - 1; k >= 0; k--) { const m = /\n?([^\n]*)$/.exec(o[k]); if (!/^[ \t]*$/.test(m[1])) return false; if (m[0].startsWith('\n')) return true; }
    return true;
  };
  const trimTail = () => { while (o.length) { const t = o[o.length - 1].replace(/[ \t]+$/, ''); if (t) { o[o.length - 1] = t; return; } o.pop(); } };
  const template = () => {   // from just after a backtick, or a ${}'s closing brace, to the closing backtick or the next ${
    while (i < n) {
      const c = src[i];
      if (c === '\\') { put(src.slice(i, i + 2)); i += 2; continue; }
      if (c === '`') { put(c); i++; prev = 'str'; return; }
      if (c === '$' && src[i + 1] === '{') { put('${'); i += 2; tpl.push(0); prev = '{'; return; }
      put(c); i++;
    }
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') {
      let e = src.indexOf('\n', i); if (e < 0) e = n;
      const text = src.slice(i, e);
      if (KEEP.test(text)) { put(text); i = e; continue; }
      if (lineHead()) { trimTail(); i = e < n ? e + 1 : e; } else { trimTail(); i = e; }
      continue;
    }
    if (c === '/' && d === '*') {
      let e = src.indexOf('*/', i + 2); if (e < 0) throw new Error('an unclosed block comment');
      e += 2;
      const text = src.slice(i, e);
      if (src[i + 2] === '!' || KEEP.test(text)) { put(text); i = e; continue; }
      const after = /^[ \t]*(\n|$)/.exec(src.slice(e, e + 200));
      if (lineHead() && after) { trimTail(); i = e + after[0].length; }
      else { put(text.includes('\n') ? '\n' : ' '); i = e; }
      continue;
    }
    if (c === '\'' || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; else if (src[j] === '\n') throw new Error('a string that runs past its line at ' + i); j++; }
      put(src.slice(i, j + 1)); i = j + 1; prev = 'str'; continue;
    }
    if (c === '`') { put(c); i++; template(); continue; }
    if (c === '/') {
      const re = prev === '' || prev === 'kw' || (prev !== 'id' && prev !== 'num' && prev !== 'str' && prev !== ')' && prev !== ']');
      if (re) {
        let j = i + 1, cls = false;
        while (j < n) { const x = src[j]; if (x === '\\') { j += 2; continue; } if (x === '\n') throw new Error('a regular expression that runs past its line at ' + i); if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        j++;
        while (j < n && /[a-z]/i.test(src[j])) j++;
        put(src.slice(i, j)); i = j; prev = 'str'; continue;
      }
      put(c); i++; prev = '/'; continue;
    }
    if (/[A-Za-z_$\u0080-\uffff]/.test(c)) {
      let j = i + 1; while (j < n && /[\w$\u0080-\uffff]/.test(src[j])) j++;
      const w = src.slice(i, j); put(w); i = j; prev = KW.has(w) ? 'kw' : 'id'; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) {
      let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++;
      put(src.slice(i, j)); i = j; prev = 'num'; continue;
    }
    if ((c === '+' || c === '-') && d === c) { put(c + d); i += 2; prev = 'num'; continue; }   // (++ and --: an operand's end for a '/' after them)
    if (c === '\n' && lineHead()) { trimTail(); i++; continue; }   // (a blank line, outside strings: gone)
    if (/\s/.test(c)) { put(c); i++; continue; }
    if (c === '{' && tpl.length) tpl[tpl.length - 1]++;
    if (c === '}' && tpl.length) {
      if (tpl[tpl.length - 1] === 0) { tpl.pop(); put(c); i++; template(); continue; }
      tpl[tpl.length - 1]--;
    }
    put(c); i++; prev = c;
  }
  if (tpl.length) throw new Error('an unclosed template literal');
  return o.join('');
}
const hash = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 12);

// ---- the parts loaded on demand: stories/studio-<name>.js, each a function of THREE and fflate registered as
// self.STUDIO_PARTS[name] with this build's hash (v), which stories/studio.js checks (a part of another build is refused,
// never used: the page and its parts always of one release)
const partRaw = {}, partOut = {}, partV = {};
for (const [name, P] of Object.entries(PARTS)) {
  const body = P.vendor.map(f => `// ---- ${f}.js\n${iife(f, P.dir)}\n`).join('\n') + (P.meshopt ? '\n' + meshopt() : '');
  const wrap = v => [
    `// The studio's ${name} part, ${P.say}: built by tools/studio/build.mjs with stories/studio.js, which loads it on`,
    '// demand (partLoad) and refuses one of another build. Edit the sources in tools/studio/, not this file.',
    (P.dir === R187 ? '// three.js r187\'s own add-ons (three@0.187.0, examples/jsm; MIT, as three-r187.min.js), bundled by tools/three/vendor.mjs into tools/studio/vendor-r187/ (its README.md: the licences)' : '// three.js r128\'s own add-ons (three@0.128.0, examples/js; MIT, as three.min.js: three.LICENSE.txt), unchanged') + (P.meshopt ? ', and' : ''),
    ...(P.meshopt ? ['// meshoptimizer 1.3.0\'s simplifier (MIT, as its first line says), unchanged but for its last line (an ES module\'s export)'] : []),
    `(self.STUDIO_PARTS = self.STUDIO_PARTS || {})[${JSON.stringify(name)}] = { v: '${v}', make: function (THREE, fflate) {`,
    '\'use strict\';',
    body,
    `return {${P.meshopt ? ' meshoptLoad ' : ''}};`,
    '} };',
    '',
  ].join('\n');
  const stripped = strip(wrap('0'));
  partV[name] = hash(stripped);
  partOut[name] = stripped.replace(`v: '0'`, `v: '${partV[name]}'`);
  partRaw[name] = wrap(partV[name]);
}
// what stories/studio.js holds to load them: partLoad(name) -> a promise of what the part's function gave back (made
// once a page, whichever studio asked first); exporterLoad (the GLTFExporter defined) and meshoptLoad (the simplifier)
// as before, but promises now
const loader = `
// ---- the parts loaded on demand (v226, tools/studio/build.mjs): stories/studio-<name>.js of this very build (PART_V); on
// r187 (three.js stage 1) stories/studio-<name>187.js, whose add-ons are r187's own (coreWait: the part core187)
const PART_V = ${JSON.stringify(partV)}, PART_187 = THREE.REVISION === '187';
function partLoad(name) {
  if (PART_187) name += '187';
  const v = PART_V[name], key = name + '@' + v, W = self.STUDIO_PARTS || (self.STUDIO_PARTS = {});
  if (W[key]) return W[key];
  const p = new Promise((res, rej) => {
    const made = () => { const P = W[name]; if (!P || P.v !== v) return false; try { res(P.out || (P.out = P.make(THREE, fflate))); } catch (e) { rej(e); } return true; };
    if (made()) return;
    const s = document.createElement('script');
    s.src = 'stories/studio-' + name + '.js?v=' + v; s.async = true;
    s.onload = () => { if (!made()) rej(new Error('the studio\\'s ' + name + ' part is of another release: reload the page')); };
    s.onerror = () => rej(new Error('the studio\\'s ' + name + ' part did not load (stories/studio-' + name + '.js): check the connection'));
    document.head.appendChild(s);
  });
  p.catch(() => { if (W[key] === p) delete W[key]; });   // (a failed load is tried again next time)
  return (W[key] = p);
}
function exporterLoad() { return partLoad('convert').then(() => {}); }
function meshoptLoad() { return partLoad('convert').then(P => P.meshoptLoad()); }
`;

// ---- the story
const kit = read('../engine/kit.js')
  .replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
  .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
const sets = SET_FILES.map(f => read(`sets/${f}.js`).trimEnd() + '\n\n').join('');
// ---- the stories' shared engine parts (v270: e8_xr.js; 5 December 2026: every file, docs/agents/studio.md, "Shared engine
// parts"). A studio engine file whose pieces are the same text as whole parts of tools/engine/<area>.js opens with a line
// //#from <area> (taken out, newline and all, as tools/engine/late.mjs takes a story's) and names them on //#use lines in
// their places, expanded by tools/engine/parts.mjs as a story's build does: the same text in both. A //#use line may name
// a group (tools/engine/groups.mjs, as a story's: //#use @netview, V1), resolved first into its parts' lines. One area a
// file (a story's engine file takes its parts from one area too). TAKEN: [file, area, part] of every part pasted.
const TAKEN = [];
function engine(f) {
  let t = read(`engine/${f}.js`);
  // (an indented //#use or //#from would be neither expanded nor taken out as a line: the piece lost without a word)
  t.split('\n').forEach((l, i) => { if (/^\s+\/\/#(use|from)\b/.test(l)) throw new Error(`tools/studio/engine/${f}.js line ${i + 1}: an indented //#use or //#from line; write it at column 0`); });
  const m = /^\/\/#from (\S+)[ \t]*\n/m.exec(t);
  if (!m) { if (/^\/\/#use /m.test(t)) throw new Error(`tools/studio/engine/${f}.js has a //#use line but no //#from <area> line before it`); return t; }
  const before = t.slice(0, m.index), area = m[1];
  t = before + t.slice(m.index + m[0].length);
  if (/^\/\/#use /m.test(before)) throw new Error(`tools/studio/engine/${f}.js has a //#use line before its //#from line`);
  if (/^\/\/#from /m.test(t)) throw new Error(`tools/studio/engine/${f}.js has more than one //#from line: one area a file`);
  if (!fs.existsSync(path.join(root, 'tools', 'engine', area + '.js'))) throw new Error(`tools/studio/engine/${f}.js: //#from ${area} names no tools/engine/${area}.js`);
  try { t = resolve(t, area, `tools/studio/engine/${f}.js`).text; } catch (e) { throw new Error(`tools/studio/engine/${f}.js: ${e.message}`); }
  for (const u of t.matchAll(/^\/\/#use (.+)$/gm)) for (const n of u[1].trim().split(/\s+/)) TAKEN.push([f, area, n]);
  try { return expand(t, area); } catch (e) { throw new Error(`tools/studio/engine/${f}.js: ${e.message}`); }
}
// (SEGS: where each source's text starts in out, so the top-level guard below names a name's places by file and line)
let out = '';
const SEGS = [], add = (t, from, expanded, line = 1) => { SEGS.push({ at: out.length, from, expanded, line }); out += t; };
{
  const INS = { KIT: [kit, 'tools/engine/kit.js'], VENDOR: [vendor + loader, 'the add-ons (tools/studio/vendor/, the parts\' loader in tools/studio/build.mjs)'], SETS: [sets, 'the sets (tools/studio/sets/)'] };
  const head = engine('e1_head'), done = new Set();
  let rest = head, line = 1, m;
  // (each marker's first place takes its text, as a replace would; e1_head.js's own text is named between them, its lines
  // counted on past each marker)
  while ((m = /\/\/@@(KIT|VENDOR|SETS)@@\n/.exec(rest)) && !done.has(m[1])) {
    add(rest.slice(0, m.index), 'tools/studio/engine/e1_head.js', true, line);
    line += rest.slice(0, m.index + m[0].length).split('\n').length - 1;
    add(INS[m[1]][0], INS[m[1]][1]); done.add(m[1]);
    rest = rest.slice(m.index + m[0].length);
  }
  add(rest, 'tools/studio/engine/e1_head.js', true, line);
}
// (ik: the solver is an app file at the repository's root since v164, as people's bodies pose by it too: bodies.js)
for (const f of ENGINE) { if (f === 'ik') add(fs.readFileSync(path.join(root, 'ik.js'), 'utf8'), 'ik.js'); else { const t = read(`engine/${f}.js`); add(engine(f), `tools/studio/engine/${f}.js`, /^\/\/#from /m.test(t)); } }
// the guard: no name a part the studio takes declares at top level is declared at top level again, by another part taken
// or by the studio's own text (its engine files, ik.js, the kit, the sets, the add-ons): a function declared twice would
// silently win by its place. Top level here is column 0, as every engine file writes it (after strip: no comments).
// (each line at column 0 read by top.mjs's declared, the test's and the whole-studio guard's own reader below)
const topNames = text => strip(text).split('\n').flatMap(declared);
{
  const byName = new Map(), say = (n, where) => { if (!byName.has(n)) byName.set(n, []); byName.get(n).push(where); };
  for (const [f, area, n] of TAKEN) for (const x of topNames(expand('//#use ' + n, area))) say(x, `the part ${area} ${n} (tools/studio/engine/${f}.js)`);
  const own = { 'ik.js': fs.readFileSync(path.join(root, 'ik.js'), 'utf8'), 'tools/engine/kit.js': kit, 'tools/studio/sets': sets, 'the add-ons': vendor + loader };
  for (const f of ['e1_head', ...ENGINE.filter(f => f !== 'ik')]) own[`tools/studio/engine/${f}.js`] = read(`engine/${f}.js`).replace(/^\/\/#(from|use) .*$/gm, '');
  const partNames = new Set(byName.keys());
  for (const [where, t] of Object.entries(own)) for (const x of topNames(t)) if (partNames.has(x)) say(x, where);
  const twice = [...byName].filter(([, w]) => w.length > 1);
  if (twice.length) throw new Error('a name the studio takes from the shared engine parts is declared at top level more than once: ' + twice.map(([n, w]) => `${n} in ${w.join(' and ')}`).join('; '));
}
// the whole studio: no name is declared twice at the top level of its closure (HOST.register('studio', function (HOST) {
// ... })), whoever declares it: two would fail as the page loads (const, let, class) or one function would silently win
// by its place. Read by top.mjs's statements and declared, which tools/studio/test-prefab.mjs takes the studio's code by
// (its template literals known: the workers' `let M` inside ktx2.js's and netconv.js's sources is no statement). Each
// place named by its source file and line.
{
  const OPEN = "HOST.register('studio', function (HOST) {\n", from = out.indexOf(OPEN);
  if (from < 0) throw new Error('engine/e1_head.js must open the studio with ' + JSON.stringify(OPEN.trim()));
  const twice = topClash(out, from + OPEN.length);
  if (twice.length) {
    const place = at => {
      const sg = SEGS.reduce((b, x) => (x.at <= at ? x : b), SEGS[0]), first = out.slice(at, out.indexOf('\n', at));
      let line = sg.line + out.slice(sg.at, at).split('\n').length - 1, how = '';
      if (sg.expanded) {   // (a file with a //#from line: its own line found by its text, else the part pasted by a //#use line, or the line as pasted)
        const hits = fs.readFileSync(path.join(root, sg.from), 'utf8').split('\n').map((l, i) => (l === first ? i + 1 : 0)).filter(Boolean);
        if (hits.length === 1) line = hits[0]; else how = hits.length ? ' (counted with its parts pasted)' : ' (in a part one of its //#use lines pastes; counted with its parts pasted)';
      }
      return `${sg.from} line ${line}${how}: ${first.slice(0, 80)}`;
    };
    throw new Error('the built studio declares a name at the top level of its closure more than once (rename one, or take the shared part instead of a copy): ' + twice.map(({ name, at }) => `${name}, in ${at.map(place).join(', and in ')}`).join('; '));
  }
}
const files = { 'studio.js': [out, strip(out)] };
for (const name of Object.keys(PARTS)) files[`studio-${name}.js`] = [partRaw[name], partOut[name]];
// (v246) the build's id, stamped into stories/studio.js (STUDIO_BUILD, e10_app.js: STUDIO.build): the hash of the built
// files as they are with the stamp's placeholder, so the same sources give the same id; tools/release.mjs names it in
// version.json (stories.studio.build) and the headset bench compares the studio running with it (bench.js, bench.mjs)
const BUILD_AT = "'@@STUDIO_BUILD@@'";
if (files['studio.js'].some(t => t.split(BUILD_AT).length !== 2)) throw new Error('engine/e10_app.js must hold the build stamp ' + BUILD_AT + ' exactly once');
const buildId = crypto.createHash('sha256').update(Object.values(files).map(x => x[1]).join('\0')).digest('hex').slice(0, 16);
files['studio.js'] = files['studio.js'].map(t => t.replace(BUILD_AT, `'${buildId}'`));
for (const [f, [raw, t]] of Object.entries(files)) {   // (each built file parses, as its source did, and is stripped for good)
  for (const [say, s] of [['with its comments', raw], ['without', t]]) { try { new vm.Script(s, { filename: f }); } catch (e) { throw new Error(`stories/${f} ${say} does not parse: ${e.message}`); } }
  if (strip(t) !== t) throw new Error(`stories/${f}: stripping it again changes it (the comment strip misread something)`);
}
// the list the parts taken are held to: tools/studio/taken.txt, kept by hand ("<area> <part>" a line, in the order the build
// meets them; # lines are comments), as tools/engine/hooks.mjs keeps TODO and OWN. A part added, dropped or moved (within a
// file or between files) fails here until the list says so, so the move shows in the list's diff. --taken prints the list
// as the build takes it; nothing rewrites the file by itself.
const takenNow = TAKEN.map(([, area, n]) => `${area} ${n}`);
if (process.argv.includes('--taken')) {
  process.stdout.write('# The parts the studio takes from tools/engine/ by //#use lines, in the order tools/studio/build.mjs meets them (edited by hand when a //#use line is added, removed or moved; node tools/studio/build.mjs --taken prints it)\n' + takenNow.join('\n') + '\n');
  process.exit(0);
}
{
  const listed = fs.readFileSync(path.join(here, 'taken.txt'), 'utf8').split('\n').map(l => l.trim().replace(/\s+/g, ' ')).filter(l => l && !l.startsWith('#'));
  if (listed.join('\n') !== takenNow.join('\n')) {
    const a = new Set(listed), b = new Set(takenNow), missing = takenNow.filter(x => !a.has(x)), extra = listed.filter(x => !b.has(x));
    const at = takenNow.findIndex((x, i) => x !== listed[i]);
    throw new Error('the parts the studio takes differ from tools/studio/taken.txt' + (missing.length ? `; taken but not listed: ${missing.join(', ')}` : '') + (extra.length ? `; listed but not taken: ${extra.join(', ')}` : '') + (!missing.length && !extra.length ? `; the same parts in another order, first at entry ${at + 1} (taken ${takenNow[at]}, listed ${listed[at]})` : '') + ': edit the list by hand (node tools/studio/build.mjs --taken prints it as taken)');
  }
}
if (process.argv.includes('--check')) {
  const stale = Object.entries(files).filter(([f, [, t]]) => { const p = path.join(root, 'stories', f); return !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== t; }).map(([f]) => 'stories/' + f);
  console.log(stale.length ? `${stale.join(', ')} out of date: run node tools/studio/build.mjs` : `stories/studio.js and its parts are up to date`);
  process.exit(stale.length ? 1 : 0);
}
const rawAt = process.argv.indexOf('--raw'), rawDir = rawAt > 0 ? process.argv[rawAt + 1] : '';
for (const [f, [raw, t]] of Object.entries(files)) {
  fs.writeFileSync(path.join(root, 'stories', f), t);
  if (rawDir) fs.writeFileSync(path.join(rawDir, f), raw);
  console.log(`wrote stories/${f} (${(t.length / 1024).toFixed(0)} KB${rawDir ? `; with its comments ${(raw.length / 1024).toFixed(0)} KB, in ${rawDir}` : ''})`);
}
