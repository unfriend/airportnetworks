// The cell map's own test (no browser): its model cell as the story and the pass story paste it (sets/model.js, from its
// line '// Spatial interactome data' on), run in Node: the counts the story is about (13 places, 249 proteins, 252 links,
// 7 moves), the stored layout used as it is (its signature current: LAYOUT_DATA, src/layout.mjs), every copy inside the
// cell, the growth signal's path of 10 steps; and the chapters and the narration's timing (e3_story.js) as the recording
// packages/spatial/audio/narration.mp3 was made for (its chapters' starts on the recording's clock, to the millisecond).
// usage: node packages/spatial/src/test-cell.mjs
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const bad = [], ok = m => console.log('ok   ' + m), no = m => { bad.push(m); console.log('FAIL ' + m); };
const check = (c, m) => (c ? ok(m) : no(m));

// ---- the model
const src = fs.readFileSync(path.join(here, 'sets/model.js'), 'utf8'), at = src.search(/^\/\/ Spatial interactome data/m);
check(at > 0, 'sets/model.js has its line "// Spatial interactome data"');
const THREE = new Proxy({}, { get: () => function () { return {}; } });   // (the scene is never built here)
const body = src.slice(at) + '\nconst SCEN = new Array(8).fill(0);\nconst isThere = c => present(c, SCEN);\n' +
  'return { PLACES, MOVES, NET, CP, A, LAYOUT, LAYOUT_DATA, layoutSig, POS, bestPath, placeStats };';
const M = vm.runInNewContext(`(function (HOST) {\n${body}\n})`, { THREE, Math, console, Float32Array, Int32Array, Int16Array, Float64Array, Uint8Array, Uint16Array, Uint32Array, Map, Set, Array, Object, JSON, Number, String, atob: s => Buffer.from(s, 'base64').toString('binary'), document: {}, getComputedStyle: () => ({}) })({});
const { NET } = M;
check(M.PLACES.length === 13, `13 places (${M.PLACES.length})`);
check(NET.P === 249, `249 proteins (${NET.P})`);
check(NET.E === 252, `252 links (${NET.E})`);
check(M.MOVES.length === 7, `7 moves (${M.MOVES.length})`);
check(M.LAYOUT_DATA.sig === M.layoutSig(), `the stored layout is current (${M.LAYOUT_DATA.sig}): node packages/spatial/src/layout.mjs if not`);
let out = 0;
for (let c = 0; c < NET.NC; c++) if (!(Math.hypot(M.POS[3 * c] / 1.0, M.POS[3 * c + 1] / 0.8, M.POS[3 * c + 2] / 0.94) < 1.25)) out++;
check(out === 0, `every one of the ${NET.NC} copies in or at the cell (${out} far out)`);
const r = M.bestPath(M.A('EGF'), M.A('SRF'));
check(r && r.path.length - 1 === 10, `EGF to SRF: 10 steps in the resting cell (${r ? r.path.length - 1 : 'none'})`);

// ---- the chapters and the narration's timing
const e3 = fs.readFileSync(path.join(here, 'engine/e3_story.js'), 'utf8');
const sync = vm.runInNewContext(e3.match(/const NARRATION_SYNC = (\[[\s\S]*?\n\]);/)[1]);
const ch = vm.runInNewContext(e3.match(/const CH = (\[[\s\S]*?\n\]);/)[1]);
const ends = vm.runInNewContext('(' + e3.match(/const NARRATION_ENDS = (\{[^\n]*\});/)[1] + ')');
const narrT = o => { for (let i = 1; i < sync.length; i++) if (o <= sync[i][1]) { const [n0, o0] = sync[i - 1], [n1, o1] = sync[i]; return n0 + (n1 - n0) * (o - o0) / (o1 - o0); } return sync[sync.length - 1][0] + (o - sync[sync.length - 1][1]); };
const WANT = [['title', 0, 12, 0], ['rooms', 12, 36, 21.75], ['address', 36, 56, 59.96], ['local', 56, 80, 91.14], ['multi', 80, 104, 130.17],
  ['signal', 104, 132, 165.44], ['move', 132, 158, 205.6], ['prox', 158, 180, 244.32], ['disease', 180, 206, 280.45], ['outro', 206, 220, 319.04]];
check(JSON.stringify(ch.map(c => [c.key, c.a, c.b])) === JSON.stringify(WANT.map(w => w.slice(0, 3))), 'the ten chapters, their keys and story times');
const off = WANT.filter((w, i) => Math.abs(narrT(w[1]) - w[3]) > 0.0005);
check(!off.length, `each chapter starts on the recording's clock where it did (${off.map(w => w[0]).join(', ') || 'all within 1 ms'})`);
check(sync.length === 62 && sync[sync.length - 1][0] === 341.12 && sync[sync.length - 1][1] === 220, `NARRATION_SYNC: 62 pairs, ending at 341.12 s (${sync.length})`);
check(ends.outro === 336.85 && Object.keys(ends).length === 10, 'NARRATION_ENDS: each chapter\'s words end where they did');
// the tables pinned to the hand-written story's (git show e50d903:packages/spatial/main.js): a hash of each, as JSON
const pin = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
check(pin(sync) === 'e4f0769f2bddbe55' && pin(ends) === 'b744872256b89955' && pin(ch.map(c => [c.key, c.name, c.a, c.b])) === '9842a1c687967b17', 'NARRATION_SYNC, NARRATION_ENDS and CH entry for entry as in the hand-written story (e50d903)');

// ---- a sound's place (v264): the story's own sfxPos (e7_app.js), not the shared one, which knows only a set's anchors
// and put every cue in the cell's middle; a protein's copy where the copy is, an organelle at its anchor
const e7 = fs.readFileSync(path.join(here, 'engine/e7_app.js'), 'utf8'), sp = e7.match(/\nfunction sfxPos\(set, at, out\) \{[\s\S]*?\n\}/);
// a //#use line's words one by one: '-sfxPos' drops the shared one from a group (@audio), so only the bare name is a use
const useWords = [...e7.matchAll(/^\/\/#use([^\n]*)/gm)].flatMap(m => m[1].trim().split(/\s+/));
const built = fs.readFileSync(path.join(here, '../main.js'), 'utf8');
check(!useWords.some(w => w.replace(/~\d+$/, '') === 'sfxPos') && !!sp && (built.match(/\nfunction sfxPos\(/g) || []).length === 1 && built.includes(sp[0]),
  'e7_app.js defines its own sfxPos (not the shared one by //#use), and main.js holds it as the only one');
if (sp) {
  const V = () => { const v = { x: 0, y: 0, z: 0, set(x, y, z) { v.x = x; v.y = y; v.z = z; return v; }, fromArray(a) { return v.set(a[0], a[1], a[2]); }, applyMatrix4() { return v; } }; return v; };
  const GL = { world: { matrixWorld: null } }, CM = { GL: { world: { matrixWorld: null }, orgAnchor: [[0.52, 0.72, 0.36]] } };
  const f = vm.runInNewContext(`(${sp[0].trim()})`, { CP: M.CP, NET, POS: M.POS, CM, GL, isFinite });
  const c = M.CP('EGFR@pm'), a = V(), b = V(), o = V();
  f(null, 'EGFR@pm', a); f(null, { org: 0 }, b); f(null, null, o);
  check(Number.isInteger(c) && a.x === M.POS[3 * c] && a.y === M.POS[3 * c + 1] && Math.hypot(a.x, a.y, a.z) > 0.1 && b.x === 0.52 && o.x === 0 && o.y === 0 && o.z === 0,
    `sfxPos: EGFR@pm at its copy (${[a.x, a.y, a.z].map(v => v.toFixed(2))}), an organelle at its anchor, none at the middle`);
}

// ---- the built file holds the model as it is
const main = fs.readFileSync(path.join(here, '../main.js'), 'utf8');
check(main.includes(src.slice(at).trimEnd()), 'main.js holds sets/model.js unchanged (node packages/spatial/src/build.mjs if not)');
console.log(bad.length ? `${bad.length} failed` : 'all passed');
process.exit(bad.length ? 1 : 0);
