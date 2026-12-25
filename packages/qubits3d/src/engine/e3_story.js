// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use @story-std -labelPos
// On a page a cube's name, a corner's tag and a brick's stand over their own cube or corner (or under it: the lower ones), centred on it, and not beside it, where it would lie over the next cube:
// placeLabels writes a tag 9 px to the right of its point and 11 above, so the point goes that and half the tag to the left. In a headset as everywhere
const ON_CORNER = /^([chb]\d+|topL?)$/, _lm = new THREE.Matrix4();
function labelPos(L, out) {
  const p = anchorOf(L.set, L.at); out.set(p[0], p[1], p[2]).applyMatrix4(GL.sets[L.set].group.matrix);
  const k = L.on || L.at; if (XR.on || L.set !== 'cube' || !L.el || !ON_CORNER.test(k)) return out;   // (on: explore mode's own tags, updateExtraLabels)
  if (!L.w) { L.w = L.el.offsetWidth || 120; L.h = L.el.offsetHeight || 22; }
  const up = k[0] === 't' || k[0] !== 'b' && QW.corner(+k.slice(1))[1] > 0; if (!up && k[0] !== 'b' && GL.wide) return out;   // (a big cube's lower corners: under one stands the next one's ball)
  out.applyMatrix4(GL.world.matrixWorld).project(GL.camera);
  if (out.z < 1) { out.x -= (L.w + 18) / window.innerWidth; out.y += (up ? 1 : -1) * 18 / window.innerHeight; }
  return out.unproject(GL.camera).applyMatrix4(_lm.copy(GL.world.matrixWorld).invert());
}
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { map: { default: 1.5, read: 1.5, over: 1.5, hills: 1.3, fold: 1.45, tube: 1.3 }, cube: { default: 1.42, near: 1.85, round: 1.42, side: 1.42, two: 1.75, parts: 1.7 }, chip: { default: 1.3, cubeUp: 1.35, work: 1.35 }, fridge: { default: 1.4 } };
FIT.map = { default: [0, 0, 0, -.2, 0, 0], read: [0, 0, 0, -.2, 0, 0], over: [0, 0, 0, -.2, 0, 0] }; FIT.cube = { two: [0, 0, 0, -.24, 0, 0], parts: [0, 0, 0, -.12, 0, 0] };   // (beside the page's panel, a little to the right)
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';

// the numbers the story quotes: the example network's worked out here (QW, QMATH), the real run's looked up (QUBITS_DATA), none typed
// into the text. WAVE_T: the moment of the walk the story stops at
const WAVE_T = 12;
for (const k of ['map_walk', 'map_fan', 'cube_t', 'cube_looks', 'fridge_pulse', 'chip_t']) LIN.add(k);   // (clocks: they pass at an even pace)
const FACTS = (() => {
  const net = QMATH.network(QW.DEFAULT), A = QW.net(QW.DEFAULT), R = QUBITS_DATA, f2 = v => v.toFixed(2), pc = v => String(Math.round(100 * v)), o = QW.moment(), M = QW.of(A), at = (T, t, c) => { QW.at(T, t, o); return o.p[c]; }; let inn = 0; for (let e = 0; e < net.m; e++) if (A.code[net.edges[2 * e]] === A.code[net.edges[2 * e + 1]]) inn++;
  const far = 7 - QW.START, last = QW.rounds(A.trotter.odd, QW.START, CUBE_ROUNDS), looks = 1000; QW.at(last, last.n * last.dt, o); const seen = QW.looks(o.p, looks, 9).filter(c => c === far).length;
  return [num(R.network.genes), num(Math.round(QMATH.pairs(R.network.genes) / 1e6)), num(net.n), num(net.m), pc(inn / net.m), pc(A.cubeShare), String(R.cubeShare), pc(at(QW.walk(M, QW.START), WAVE_T, far)), pc(at(QW.hop(M, QW.START), WAVE_T, far)), f2(A.errors[10]), f2(A.fits.odd.residual), f2(R.residual.ours[R.residual.bits.indexOf(3)]), String(A.trotter.odd.length), String(CUBE_ROUNDS), num(looks), num(seen)];
})();

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line's name,
// data-line="<chapter>.<name>", is its line event's in timeline.json. The panel holds the key points and the exact numbers, the
// voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
for (const k in TEXT.strings) if (k.startsWith('lbl.')) for (const l in TEXT.strings[k]) TEXT.strings[k][l] = TEXT.strings[k][l].replace(/\{(\d+)\}/g, (m, i) => FACTS[+i]);   // (a label's numbers)
function storyHTML() {
  const o = {}; for (const c of CH) { const h = `<h${c.key === 'title' ? 1 : 2} data-line="${c.key}.h" data-say="">${T(c.key + '.h')}</h${c.key === 'title' ? 1 : 2}>`; o[c.key] = h + ['a', 'b', 'c', 'd', 'e', 'f'].filter(k => TEXT.strings[c.key + '.' + k] || TEXT.strings[c.key + '.' + k + '.say']).map(k => TEXT.strings[c.key + '.' + k] ? line(c.key + '.' + k, FACTS, 'p', c.key === 'title' && k === 'a' ? 'lede' : '') : `<p data-line="${c.key}.${k}" data-say="${esc(T(c.key + '.' + k + '.say'))}" hidden></p>`).join(''); }
  o.end += `<p data-line="end.d" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p><p class="credits" data-line="end.e" data-say="">${T('credits')}</p>`; return o;
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use @story-end
}
