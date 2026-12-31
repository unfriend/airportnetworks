// The way into the liver: our own cut, plates one inside the other from the organ's skin to the DNA in a cell's nucleus, and the copying of a gene (src/sets/lv_cut.js, mol_*.js), under the light of All the way in 3 (packages/dive3),
// whose way this once was: of that story only its light, the stuff of what stands behind everything, and what these name is taken. A giver like this comes as a whole (program, gives; SPEC 9.3): what drives it is
// src/wings/liver.js, pasted at its end.
import { slim, pick, names } from '../../../../tools/engine/slim.mjs';
import { move } from '../../../dive3/src/tables.mjs';
import fs from 'node:fs';
import path from 'node:path';
const MODULES = { places: 'PL', forms: 'FORMS', look: 'D3' };
// what is changed as it is pasted: [file, its text, the text instead]
const EDITS = [
  // (its turns are the story's: a level's build stops where ours ends)
  ['dive', 'const DIVE_TURN = { end: Infinity },', 'const DIVE_TURN = TURN,'],
  // (no evening sky stands over an opened belly here: the dark of the body from the start)
  ['look', 'HELD = .2, WINDOW = [-1.43, -1.53, .95, -1.6, -1.8]', 'HELD = 0, WINDOW = [-1.43, -1.53, 0, -1.6, -1.8]'],
  // (the number format by hand, as that story's own build has it)
  ['dive/facts', "const fmt = n => Math.round(n).toLocaleString('en-GB');", "const fmt = n => String(Math.round(n)).replace(/\\B(?=(?:\\d{3})+$)/g, ',');"],
];
export default {
  organ: 'liver', giver: 'dive3', light: 'own', gives: 'LIVER',
  // (names the build takes for free ones: each is a loop's own, with an if and an else after it; require stands behind a test for node)
  allow: ['x', 'g', 'r', 'p', 'require'],
  data: ['places', 'shaders'],
  // where each level is wanted: lw
  widths: { lv_cut: { lw: [-.98, -1.08, -6.4, -6.5] }, mol_nuc: { lw: [-4.3, -4.55, -12, -12], after: 'lv_cut' }, mol_fibre: { lw: [-5.98, -6.06, -12, -12] }, mol_gene: { lw: [-6.7, -6.95, -12, -12] },
    // (the switch's networks here: src/wings/liver.js, NETS)
    net_cells: { lw: [-3.1, -3.3, -4.6, -4.8], net: true }, net_map: { lw: [-4.1, -4.3, -6.35, -6.55], net: true, after: 'lv_cut' }, net_small: { lw: [-6.95, -7.15, -8.05, -8.25], net: true, after: 'mol_gene' } },
  program({ root, read }) {
    const used = new Set(), text = f => EDITS.filter(e => e[0] === f).reduce((s, e) => { used.add(e); if (s.split(e[1]).length !== 2) throw Error(`packages/dive3 no longer has this line once, in ${f}: ${e[1]}`); return s.replace(e[1], () => e[2]); }, read(f));
    const code = t => slim(t.replace(/^\/\/(?:#|@@).*$/gm, '')), scope = (n, t) => `const ${MODULES[n]} = (function () {\n${t.trimEnd()}\nreturn ${MODULES[n]};\n})();\n`;
    const places = move(read('places-data'), 'places').program, mods = Object.keys(MODULES).map(n => scope(n, (n === 'places' ? places + '\n' : '') + text(n))), glue = read('own:mol_file') + read('own:mol_gene') + read('own:mol_fibre') + read('own:plates') + read('own:mol_nuc') + read('own:lv_cut') + read('wing:liver');
    // (of the rest what is named: the places' numbers, the chain, a few helpers of the opened body)
    const all = [...mods, glue], want = new Set(all.flatMap(t => [...names(t)])), some = (t, w) => pick(t, w).text;
    const body = ['body', 'inner', 'scale'].map(f => text(f).replace(/^SETS\.\w+ = function[\s\S]*?^\};\n/gm, '')).join('\n\n'), help = some(body, want); for (const n of names(help)) want.add(n);
    const dive = some(text('dive'), want); for (const n of names(dive)) want.add(n); const facts = some(text('dive/facts'), want);
    for (const e of EDITS) if (!used.has(e)) throw Error(`liver.mjs: an edit of ${e[0]}, which is not read`);
    const licence = path.join(root, 'packages', 'dive3', 'LICENSE-cloud-forest.txt'); if (!fs.existsSync(licence)) throw Error('dive3\'s licence note is gone');
    return `// The light follows methods of Cloud Forest by Robin Witzner (MIT), written anew: LICENSE-cloud-forest.txt in packages/dive3\nconst SETS = {};\n` + code([facts, dive.replace(/^/, ''), ...mods, help, glue].join('\n\n'));
  },
};
