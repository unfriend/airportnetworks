// The way into the liver: the levels of All the way in 3 (packages/dive3) from the liver's own skin down to the double helix, with that story's own light. Of its other levels (the Earth to the person)
// only what these name is taken. A giver like this comes as a whole (program, gives; SPEC 9.3): what drives it is src/wings/liver.js, pasted at its end.
import { slim, pick, names } from '../../../../tools/engine/slim.mjs';
import { move } from '../../../dive3/src/tables.mjs';
import fs from 'node:fs';
import path from 'node:path';
const LEVELS = ['liver', 'cells', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix'], MODULES = { places: 'PL', forms: 'FORMS', look: 'D3' };
// what is changed as it is pasted: [file, its text, the text instead]
const EDITS = [
  // (the chain begins at the liver)
  ['dive', "const DIVE_CHAIN = ['globe', 'region', 'city', 'park', 'picnic', 'body', 'liver',", "const DIVE_CHAIN = ['liver',"], ['dive', "const DIVE_REF = 'region';", "const DIVE_REF = 'liver';"], ['dive', '(i < 4 ? 0.5 : 0.3)', '0.3'],
  // (its turns are the story's: a level's build stops where ours ends)
  ['dive', 'const DIVE_TURN = { end: Infinity },', 'const DIVE_TURN = TURN,'],
  // (the hole in the skin opens where the way from your eyes really goes through it)
  ['cells', 'e = DIVE.xr ? this.EYE.xr : this.EYE.page, R', 'e = D3.u.uSeat.value.toArray(), R'],
  // (the hole in its skin never opens: our cut comes in over it, sets/lv_cut.js)
  ['cells', 'OPENS: -1.54,', 'OPENS: -99,'],
  // (no evening sky stands over an opened belly here: the dark of the body from the start)
  ['look', 'HELD = .2, WINDOW = [-1.43, -1.53, .95, -1.6, -1.8]', 'HELD = 0, WINDOW = [-1.43, -1.53, 0, -1.6, -1.8]'],
  // (its skin, opening, still lies under the body that goes over it: before it, which is drawn at 0)
  ['liver', 'mesh.renderOrder = open ? .05 : -1.95;', 'mesh.renderOrder = open ? -.05 : -1.95;'],
  // (how far one face yields to another is said in steps of the depth buffer, for that story's nearest distance, .05; ours is .01, and five times the way it was: its walls lay behind what they hide, and the nucleus came open in rags)
  ['look', '+ 2.6e-5 D3_YIELD;', '+ 5.2e-4 * uNearD D3_YIELD;'], ['look', '`+ ${(1.2e-5 * o.under).toFixed(7)}`', '`+ ${(2.4e-4 * o.under).toFixed(7)} * uNearD`'], ['nucleus', 'gl_FragDepth -= vBake.w;', 'gl_FragDepth -= 20.0 * uNearD * vBake.w;'],
  // (six nets of its round things made in one go were 4 ms here, 8 and more on a Quest 3; and so were five hundred of those things between two rests)
  ['cell', 'nets = TUBES.map(t => tubeNet(t.net)),', 'nets = yield* (function* () { const l = []; for (const t of TUBES) { l.push(tubeNet(t.net)); yield; } return l; })(),'], ['cell', '++turn % 500 === 0', '++turn % 150 === 0'],
  // (the number format by hand, as that story's own build has it)
  ['dive/facts', "const fmt = n => Math.round(n).toLocaleString('en-GB');", "const fmt = n => String(Math.round(n)).replace(/\\B(?=(?:\\d{3})+$)/g, ',');"],
];
export default {
  organ: 'liver', giver: 'dive3', light: 'own', gives: 'LIVER',
  // (names the build takes for free ones: each is a loop's own, with an if and an else after it; require stands behind a test for node)
  allow: ['x', 'g', 'r', 'p', 'require'],
  data: ['places', 'shaders', 'cells', 'cell', 'around'],
  // where each level is wanted: lw
  widths: { lv_cut: { lw: [-.98, -1.08, -5.6, -5.75] }, cell: { lw: [-3.6, -3.8, -6.3, -6.6] },
    // (from inside the nucleus on: our own, src/wings/liver.js, GENE)
    mol_nuc: { lw: [-4.2, -4.4, -12, -12] }, mol_fibre: { lw: [-5.98, -6.06, -12, -12] }, mol_gene: { lw: [-6.7, -6.95, -12, -12] },
    // (the switch's networks here: src/wings/liver.js, NETS)
    net_cells: { lw: [-3.1, -3.3, -4.6, -4.8], net: true }, net_map: { lw: [-4.1, -4.3, -6.35, -6.55], net: true, after: 'cell' }, net_small: { lw: [-6.95, -7.15, -8.05, -8.25], net: true, after: 'mol_gene' } },
  program({ root, read }) {
    const used = new Set(), text = f => EDITS.filter(e => e[0] === f).reduce((s, e) => { used.add(e); if (s.split(e[1]).length !== 2) throw Error(`packages/dive3 no longer has this line once, in ${f}: ${e[1]}`); return s.replace(e[1], () => e[2]); }, read(f));
    // (of what stood round that story's last levels only what the cell and the tissue take of it: the picture inside the cell's far wall, its dusk; ours stands there now)
    const rest = t => { const [m] = /reliefs = \{\}, relief = name => \{.*?\};(?=   \/\/)/.exec(t) || []; if (!m) throw Error('dive3\'s around.js no longer has relief()'); return `const AROUND = (() => { const ${m} const RED = [86, 29, 32].map(x => D3.uncurve(x / 255)), up = (a, b, z) => { const x = Math.max(0, Math.min(1, (z - a) / (b - a))); return x * x * (3 - 2 * x); }; return { files: ['around'], group: null, CYTO: [-5.50, -5.66], RED, dusk: Z => .65 * (DIVE.xr && !DIVE.ar ? up(-2.1, -2.6, Z) : up(-4.32, -4.57, Z)), relief, build: () => false, apply() {} }; })();`; };
    const code = t => slim(t.replace(/^\/\/(?:#|@@).*$/gm, '')), scope = (n, t) => `const ${MODULES[n]} = (function () {\n${t.trimEnd()}\nreturn ${MODULES[n]};\n})();\n`;
    const places = move(read('places-data'), 'places').program, mods = Object.keys(MODULES).map(n => scope(n, (n === 'places' ? places + '\n' : '') + text(n))), sets = LEVELS.map(text).concat(rest(read('around'))), glue = read('own:mol_file') + read('own:mol_gene') + read('own:mol_fibre') + read('own:mol_nuc') + read('own:plates') + read('own:lv_cut') + read('wing:liver');
    // (of the rest what is named: the places' numbers, the chain, a few helpers of the opened body)
    const all = [...mods, ...sets, glue], want = new Set(all.flatMap(t => [...names(t)])), some = (t, w) => pick(t, w).text;
    const body = ['body', 'inner', 'scale'].map(f => text(f).replace(/^SETS\.\w+ = function[\s\S]*?^\};\n/gm, '')).join('\n\n'), help = some(body, want); for (const n of names(help)) want.add(n);
    const dive = some(text('dive'), want); for (const n of names(dive)) want.add(n); const facts = some(text('dive/facts'), want);
    for (const e of EDITS) if (!used.has(e)) throw Error(`liver.mjs: an edit of ${e[0]}, which is not read`);
    const licence = path.join(root, 'packages', 'dive3', 'LICENSE-cloud-forest.txt'); if (!fs.existsSync(licence)) throw Error('dive3\'s licence note is gone');
    return `// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3\nconst SETS = {};\n` + code([facts, dive.replace(/^/, ''), ...mods, help, ...sets, glue].join('\n\n'));
  },
};
