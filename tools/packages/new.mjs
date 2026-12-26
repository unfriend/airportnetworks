// A new story package from the template (F5, 8 December 2026: the trial of that day copied the template by hand, renamed
// its example set in five places of four files and could delete nothing; tools/packages/AUTHORING.md, "Start here").
// usage (from anywhere): node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body | --zoom | --data | --film] [--set <name>] [--title "<title>"] [--build] [--root <dir>]
// It writes packages/<key>/ in the app's folder (the folder this tool is in, or --root's: a copy elsewhere, a test's):
//   story.json   the key, the title (--title, else FILL IN), "list": "hidden", "engine": 1, needs the lowest the
//                template's parts allow (the build's floor, tools/engine/story.mjs needsFloor; the shell's release,
//                index.html's stamp, if it cannot be read), the fields only you know saying FILL IN (check.mjs warns while one does)
//   README.md    who made it, what it shows, its data and the permission to show it: FILL IN
//   src/         the template's (tools/packages/template, template-globe with --globe, template-net with --net: V3, 9
//                December 2026, a network on the shared viewer made from a seed; template-cell with --cell: S1, 9
//                December 2026, a cell on the shared parts with proteins placed where each is documented; template-protein
//                with --protein: S2, 9 December 2026, proteins from their structure files, one at three distances and a
//                crowd of them; template-body with --body: S3, 9 December 2026, a body as a whole-body PET scan with organ
//                models placed by anatomy; template-zoom with --zoom: S4, 9 December 2026, one zoom across scales from the
//                Earth to a person, a cell and a protein, a scale bar always on screen; template-data with --data: S5, 9
//                December 2026, a data pack looked up with each number's source and a Sources tab, its generator in
//                src/data/; template-film with --film: 26 December 2026, a story told as one film, from a script: three
//                chapters, two scenes, one way of the view through both) build.mjs, timeline.json and
//                engine files, its set as sets/<set>.js and its data as sets/data.js, with the story's key and the set's
//                name put in everywhere (build.mjs's SETS, from which the build writes SET_ORDER, NARROW, SCENES, the
//                timeline, the set's params, the data's <KEY>_DATA): nothing left to rename or delete; src/README.md (what each file is for) and
//                src/test-data.mjs (the story's own test of its data, a start); with --protein or --zoom also src/models.json (the
//                structures' recipe, tools/mol/build.py's) and models/ (the structure files themselves, copied from
//                packages/ppicell/models/ with their entries of its index.json, so the story runs before anyone builds one);
//                with --film also src/BRIEF.md (one page to fill in first), src/script.mjs (the story, line by line),
//                src/models/ and the file it makes, data/blood.bin (copied from packages/starter-film/data/)
// --set <name>: the first set's name (a lower-case letter, then letters or digits; unsaid: the key without its dashes, or
// earth with --globe, net with --net, cell with --cell, prot with --protein, body with --body, zoom with --zoom, island with
// --data; with --zoom never
// a level's name, earth, body, cell or prot; not with --film, whose two sets are files of their own, sets/cell.js and
// sets/globin.js). --build: then builds it (src/build.mjs) and writes the index (tools/packages/scan.mjs, --root's with
// --root), the only file it writes outside packages/<key>/. It refuses, writing nothing: a key that is not one (a lower-case
// letter, then 1 to 30 lower-case letters, digits or -), one the app has (stories/list.js, a story in packages/: the app
// this tool is in, with --root too, since a story made in a copy is meant to come into the app, where that key is taken),
// a word the address uses (SPEC.md's list), a folder packages/<key> that is there already (--root's); a set name that is
// not one (exit 1); a switch it does not know, or one without its value (exit 2).
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { shellRelease } from '../lib/shell.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), APP = path.join(here, '..', '..');
const A = process.argv.slice(2), val = f => { const i = A.indexOf(f); return i >= 0 ? A[i + 1] : null; };
const VALUED = ['--set', '--title', '--root'], FLAGS = ['--globe', '--net', '--cell', '--protein', '--body', '--zoom', '--data', '--film', '--build', '--help', '-h'];
const fail = m => { console.log(m); process.exit(1); };
if (A.includes('--help') || A.includes('-h') || !A.length) {
  const t = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(t.slice(0, t.findIndex(l => !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(A.length ? 0 : 1);
}
// (the second modularity review, row 1) a switch it does not know, or one without its value, exits 2, as the other author's
// tools do (tools/lib/args.mjs): a usage error, not a refused story
const usage = m => { console.log(m); process.exit(2); };
for (let i = 0; i < A.length; i++) {
  if (VALUED.includes(A[i])) { if (A[i + 1] === undefined || A[i + 1].startsWith('--')) usage(`${A[i]} wants a value`); i++; continue; }
  if (A[i].startsWith('-') && !FLAGS.includes(A[i])) usage(`${A[i]}: no such switch (${[...VALUED, ...FLAGS.slice(0, 9)].join(' ')})`);
}
const key = A.find((a, i) => !a.startsWith('-') && !VALUED.includes(A[i - 1]));
const GLOBE = A.includes('--globe'), NETT = A.includes('--net'), CELLT = A.includes('--cell'), PROTT = A.includes('--protein'), BODYT = A.includes('--body'), ZOOMT = A.includes('--zoom'), DATAT = A.includes('--data'), FILMT = A.includes('--film'), ROOT = path.resolve(val('--root') || APP);
if (GLOBE + NETT + CELLT + PROTT + BODYT + ZOOMT + DATAT + FILMT > 1) fail(`${['--globe', '--net', '--cell', '--protein', '--body', '--zoom', '--data', '--film'].filter(f => A.includes(f)).join(' and ')}: one template at a time (a globe story, a network story, a cell story, a protein story, a body story, a zoom story, a data story or a film story)`);
if (FILMT && A.includes('--set')) fail('--set: a film story\'s scenes are files of their own, sets/cell.js and sets/globin.js; rename them once the story is yours (tools/packages/AUTHORING.md, "From a working story to a finished one")');
const TPL_DIR = GLOBE ? 'template-globe' : NETT ? 'template-net' : CELLT ? 'template-cell' : PROTT ? 'template-protein' : BODYT ? 'template-body' : ZOOMT ? 'template-zoom' : DATAT ? 'template-data' : FILMT ? 'template-film' : 'template', TPL = path.join(here, TPL_DIR);
const TPL_SET = GLOBE ? 'earth' : NETT ? 'net' : CELLT ? 'cell' : PROTT ? 'prot' : BODYT ? 'body' : ZOOMT ? 'zoom' : DATAT ? 'island' : FILMT ? 'cell' : 'orb';

// ---- the key and the set's name, checked before anything is written
if (!key) fail('usage: node tools/packages/new.mjs <key> [--globe | --net | --cell | --protein | --body | --zoom | --data | --film] [--set <name>] [--title "<title>"] [--build] [--root <dir>]');
if (!/^[a-z][a-z0-9-]{1,30}$/.test(key)) fail(`${key} is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or - (tools/packages/SPEC.md, "story.json")`);
const ctx = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(APP, 'stories', 'list.js'), 'utf8'), ctx, { filename: 'stories/list.js' });
const taken = new Set([...(ctx.self.STORY_LIST || []), ...(ctx.self.STORY_EXTRA || [])].map(m => m && m.key));
const words = (/never a word the address already uses \(([^)]*)\)/.exec(fs.readFileSync(path.join(here, 'SPEC.md'), 'utf8')) || [])[1] || '';
const reserved = new Set([...words.matchAll(/`([a-z0-9-]+)`/g)].map(m => m[1]));
if (taken.has(key)) fail(`${key} is a key of the app's own pages (stories/list.js): pick another`);
if (reserved.has(key)) fail(`${key} is a word the app's address uses (tools/packages/SPEC.md, "story.json"): pick another`);
if (fs.existsSync(path.join(APP, 'packages', key, 'story.json'))) fail(`${key} is a story the app has (packages/${key}/story.json): pick another`);
// (paths said from the app's folder, where the commands below run; one outside it, whole)
const pkg = path.join(ROOT, 'packages', key), rel = p => { const r = path.relative(APP, p); return !r ? '.' : r.startsWith('..') || path.isAbsolute(r) ? p : r; };
if (fs.existsSync(pkg)) fail(`${rel(pkg)} is there already: new.mjs writes only a new folder (pick another key, or move that folder away first)`);
// the set's name: a set's key is the start of each of its params (<set>_a, its fade) and SETS.<set>, so a plain name; not
// one the timeline's events name for themselves (camera, panel, labels, sound, globe) nor the data's file, nor constructor
// (every object has one: SETS.constructor, GL.sets.constructor would be Object's). In the template's text the set's name
// is only ever a property (SETS.orb), a key (NARROW's), a string (build.mjs's SETS, SCENES, the timeline) or its params' start
// (orb_grow), never a name the code binds, so it cannot clash with one (step, scene, main ...: test-new.mjs builds one)
const JS_WORDS = new Set(('break case catch class const continue debugger default delete do else enum export extends false finally for function if '
  + 'import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package '
  + 'private protected public await arguments eval').split(' '));
const NOT_SET = new Set(['camera', 'panel', 'labels', 'sound', 'globe', 'data', 'constructor']);
const set = val('--set') || (GLOBE ? 'earth' : NETT ? 'net' : CELLT ? 'cell' : PROTT ? 'prot' : BODYT ? 'body' : ZOOMT ? 'zoom' : DATAT ? 'island' : FILMT ? 'cell' : key.replace(/-/g, ''));
if (!/^[a-z][a-z0-9]{0,23}$/.test(set)) fail(`--set ${set}: a set's name is a lower-case letter, then up to 23 lower-case letters or digits (its params are ${set}_a ...)`);
// (S4) a zoom's levels are sets of their own, named earth, body, cell and prot (their params earth_..., body_org ...): the
// zoom's own name is none of them
if (ZOOMT && ['earth', 'body', 'cell', 'prot', 'mol'].includes(set)) fail(`--set ${set}: the name of one of the zoom template's levels (earth, body, cell, prot, mol: each a set of its own, its params ${set}_...); give the zoom another name`);
if (JS_WORDS.has(set) || NOT_SET.has(set)) {
  const why = JS_WORDS.has(set) ? 'a word JavaScript keeps' : set === 'constructor' ? 'a name every object has' : 'a word the timeline or the data names for itself';
  fail(val('--set') ? `--set ${set}: ${why}; give the set another name` : `the key ${key} is fine, but the first set's name is made from it (${set}: the key without its dashes), and that is ${why}: keep the key and name the set with --set <name>`);
}
const title = val('--title') !== null ? val('--title').trim() : '';
if (val('--title') !== null && (!(title && title.length <= 120) || /[\u0000-\u001f\u2028\u2029]/.test(title))) fail('--title: one line of words, at most 120 characters');
// (the title may hold any sign, a quote, a backslash or a < too: written as each kind of file writes it. story.json's goes through JSON.stringify, and no template's code holds it: test-new.mjs)
const inJSON = t => JSON.stringify(t).slice(1, -1), inMD = t => t.replace(/[\\`*_<[\]]|&(?=#?\w+;)/g, '\\$&');
const DATA = key.toUpperCase().replace(/-/g, '_') + '_DATA';

// ---- the needs: the lowest the template's own text allows (the build's floor, read off the template as it is: putting in
// the key and the set's name changes no part it takes)
const { setsText, texts, needsFloor, withOrder, storyFiles } = await import(pathToFileURL(path.join(APP, 'tools', 'engine', 'story.mjs')).href);
const TL = await import(pathToFileURL(path.join(APP, 'tools', 'engine', 'timeline.mjs')).href);
// (the fallback: the shell's release, HOST.shell.n, index.html's stamp; never sw.js's VERSION, which can be ahead of it, as
// tools/release.mjs moves the stamp only when a shell file changes: a needs of VERSION's number can be refused by the page;
// tools/lib/shell.mjs, null in a copy never stamped)
const shellOf = () => shellRelease(APP);
const tplSets = (/const SETS = (\[[^\]]*\]);/.exec(fs.readFileSync(path.join(TPL, 'build.mjs'), 'utf8')) || [])[1];
let needs = null, needsWhy = '';
try {
  const list = JSON.parse(tplSets.replace(/'/g, '"'));
  // (with the SET_ORDER the build writes from the list, as the template declares none: F3)
  const sets = withOrder(setsText(TPL, list) + TL.pasteText(TL.read(TPL).data), storyFiles(TPL, key).map(e => e.text).join('\n'));
  needs = needsFloor(texts(TPL, key, sets).own).floor;
  needsWhy = 'the lowest the template\'s parts allow';
} catch (e) { needs = shellOf(); needsWhy = `the shell's release, index.html's stamp (the floor could not be read: ${e.message.split('\n')[0]})`; }
if (!Number.isInteger(needs)) fail('no needs: neither the build\'s floor nor the shell\'s release (index.html\'s stamp) could be read');

// ---- the files, made in memory first (nothing is written until every one is made)
const out = new Map();   // (path in the package -> text)
const read = f => fs.readFileSync(path.join(TPL, f), 'utf8');
// the template's set's name, its params and its data's constant, renamed (orb_grow -> <set>_grow; orbit stays orbit). (S1) The
// cell template's set is named cell, a word its words use too (a cell, the cell's rooms): there only where it names the set,
// its params (cell_org), a string ('cell', "cell"), SETS.cell, scene.cell's words, NARROW's key and its file, never the
// word in a sentence nor a part's name (cellSet, cellRows) or a field's (cellIso). (S2) The protein template's set, prot,
// likewise: its params (prot_one), strings, SETS.prot, scene.prot, NARROW's key and its file, never a part's name (protSet,
// protRows, protKindP) or a field's (protKind). (S3) The body template's set, body, likewise: its params (body_org), strings,
// SETS.body, scene.body, NARROW's key and its file, never the word in a sentence (the body), a part's name (bodySet,
// bodyRows) or a field's (bodySys). (S4) The zoom template's set, zoom, likewise: its params (zoom_z), strings, SETS.zoom,
// scene.zoom, NARROW's key and its file, never the word in a sentence, a part's name (zoomSet, zoomRows), a group's
// (@zoom-pane) or a field's (zoomZ); its levels' sets keep their names. (S5) The data template's set, island, likewise: its
// params (island_month), strings, SETS.island, scene.island, NARROW's key and its file, never the word in a sentence (a
// made-up island); its fields (month, year, dataField ...) and the data's keys keep their names
const rename = t => {
  let s = t.split('YOURKEY_DATA').join(DATA);
  if (set !== TPL_SET && DATAT) return s.replace(/\bisland_/g, set + '_').replace(/(['"])island\1/g, `$1${set}$1`).replace(/\bSETS\.island\b/g, 'SETS.' + set)
    .replace(/\bscene\.island\b/g, 'scene.' + set).replace(/\{ island: \{/g, `{ ${set}: {`).replace(/\bsets\/island\.js\b/g, `sets/${set}.js`);
  if (set !== TPL_SET && ZOOMT) return s.replace(/\bzoom_/g, set + '_').replace(/(['"])zoom\1/g, `$1${set}$1`).replace(/\bSETS\.zoom\b/g, 'SETS.' + set)
    .replace(/\bscene\.zoom\b/g, 'scene.' + set).replace(/\{ zoom: \{/g, `{ ${set}: {`).replace(/\bsets\/zoom\.js\b/g, `sets/${set}.js`);
  if (set !== TPL_SET && BODYT) return s.replace(/\bbody_/g, set + '_').replace(/(['"])body\1/g, `$1${set}$1`).replace(/\bSETS\.body\b/g, 'SETS.' + set)
    .replace(/\bscene\.body\b/g, 'scene.' + set).replace(/\{ body: \{/g, `{ ${set}: {`).replace(/\bsets\/body\.js\b/g, `sets/${set}.js`);
  if (set !== TPL_SET && PROTT) return s.replace(/\bprot_/g, set + '_').replace(/(['"])prot\1/g, `$1${set}$1`).replace(/\bSETS\.prot\b/g, 'SETS.' + set)
    .replace(/\bscene\.prot\b/g, 'scene.' + set).replace(/\{ prot: \{/g, `{ ${set}: {`).replace(/\bsets\/prot\.js\b/g, `sets/${set}.js`);
  if (set !== TPL_SET && CELLT) return s.replace(/\bcell_/g, set + '_').replace(/(['"])cell\1/g, `$1${set}$1`).replace(/\bSETS\.cell\b/g, 'SETS.' + set)
    .replace(/\bscene\.cell\b/g, 'scene.' + set).replace(/\{ cell: \{/g, `{ ${set}: {`).replace(/\bsets\/cell\.js\b/g, `sets/${set}.js`);
  if (set !== TPL_SET) {
    // (the code's name only: the scene's words keep "Ball", what the template's set draws, until the story draws its own)
    s = s.replace(new RegExp(`\\b${TPL_SET}_`, 'g'), set + '_').replace(new RegExp(`\\b${TPL_SET}\\b`, 'g'), set);
  }
  return s;
};
// a line of the template's own words that says what to copy, said for the new story instead (left as it is if not found)
const say = (t, from, to) => (t.includes(from) ? t.split(from).join(to) : t);
const copyLine = `Copy tools/packages/${TPL_DIR} to packages/&lt;key&gt;/src and make it yours.`;
out.set('src/build.mjs', rename(read('build.mjs')));
// (the file's words name the story's tools with <key>: the story's own key there, F6)
out.set('src/timeline.json', rename(read('timeline.json')).split('<key>').join(key));
// (T1) the story's words, by key and language (English only, as the template's), with the set's name put in and the lines
// that say what to copy said for the new story
let storyWords = say(rename(read('text.json')), copyLine, `Its sources are packages/${key}/src: make them yours.`);
storyWords = say(storyWords, '"The template\'s set: points in a ball. Grow and spread them."', '"Points in a ball. Grow and spread them."');
storyWords = say(storyWords, '"The Earth, the globe template\'s set. Drag to turn it; pick a view."', '"The Earth. Drag to turn it; pick a view."');
out.set('src/text.json', storyWords);
for (const f of fs.readdirSync(path.join(TPL, 'engine')).sort()) {
  let t = rename(read('engine/' + f));
  t = say(t, copyLine, `Its sources are packages/${key}/src: make them yours.`);
  out.set('src/engine/' + f, t);
}
let data = rename(read('sets/data.js'));
data = say(data, ` (tools/packages/new.mjs names the constant after the story's key: TRIAL_DATA for trial.)`, '');
out.set('src/sets/data.js', data);
let first = rename(read(`sets/${TPL_SET}.js`));
first = say(first, '// The template\'s set (replace it with your own): points', `// The story's first set, ${set} (the template's: replace it with your own): points`);
out.set(`src/sets/${set}.js`, first);
for (const f of fs.readdirSync(path.join(TPL, 'sets'))) if (!['data.js', TPL_SET + '.js'].includes(f)) out.set('src/sets/' + f, rename(read('sets/' + f)));
// (S5) a data story's generator, src/data/ (the template's data/): it writes sets/data.js, the constant named after the key
// in both, so its --check holds from the start
if (fs.existsSync(path.join(TPL, 'data'))) for (const f of fs.readdirSync(path.join(TPL, 'data')).sort()) out.set('src/data/' + f, rename(read('data/' + f)));
// (S2) a protein story's structures: their recipe (src/models.json, tools/mol/build.py's) and the files themselves, copied
// from packages/ppicell/models/ (the app's own, which built them from the same recipe) with their entries of its index.json,
// so the story runs before anyone builds one; refused, writing nothing, if one is missing there
const BIN = new Map();   // (path in the package -> bytes)
if (PROTT || ZOOMT) {
  const rec = read('models.json'), names = JSON.parse(rec).map(m => m.name), from = path.join(APP, 'packages', 'ppicell', 'models');
  const idx = fs.existsSync(path.join(from, 'index.json')) ? JSON.parse(fs.readFileSync(path.join(from, 'index.json'), 'utf8')) : { models: [] };
  const ent = names.map(n => idx.models.find(m => m.name === n));
  const miss = names.filter((n, i) => !ent[i] || !fs.existsSync(path.join(from, ent[i].file)));
  if (miss.length) fail(`the ${ZOOMT ? 'zoom' : 'protein'} template's structure files are not in ${rel(from)}: ${miss.join(', ')} (its index.json and its .mol files)`);
  out.set('src/models.json', rec);
  out.set('models/index.json', JSON.stringify({ v: idx.v || 1, models: ent }, null, 2) + '\n');
  for (const m of ent) BIN.set('models/' + m.file, fs.readFileSync(path.join(from, m.file)));
}
// (the template's set's name must be gone from every file the story builds from: a slip here is new.mjs's own fault)
if (set !== TPL_SET) for (const [f, t] of out) if (new RegExp(`(['"])${TPL_SET}\\1|SETS\\.${TPL_SET}\\b|\\b${TPL_SET}_`).test(t)) fail(`new.mjs's own fault: ${f} still names the template's set ${TPL_SET}`);

// (F8) the shared state's shape, a draft: the build fills it in, and while it says draft and the story is hidden (as written
// here) the v rule waits (a changed shape is recorded again under the same COLLAB_V) until the story's first publication
// (tools/packages/publish.mjs) or its first build once listed seals it (tools/engine/story.mjs, shapeCheck)
out.set('src/shape.json', '{\n  "about": "The shape of this story\'s shared state, recorded by its build (tools/engine/story.mjs, the v rule): a draft while the story is hidden and until it is first published.",\n  "draft": true\n}\n');
const sj = { key, api: 1, version: '0.1.0', title: title || 'FILL IN: the story\'s title', kick: 'FILL IN: a short line above the title', col: '#8fd3ff',
  desc: 'FILL IN: one sentence for its card', authors: 'FILL IN: who made it', list: 'hidden', needs, engine: 1 };
out.set('story.json', '{\n' + Object.entries(sj).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
const T = title ? inMD(title) : key;
out.set('README.md', `# ${T}

FILL IN: what the story shows, in a sentence or two, for someone who has not opened it.

- **Made by**: FILL IN (as \`story.json\`'s \`authors\`).
- **Data**: FILL IN: where every number comes from. Until you replace them, the numbers are the ${FILMT ? "example story's own, each from\n  the source named beside it" : "template's made-up\n  example"} (\`src/sets/data.js\`).
- **Permission**: FILL IN: who allowed the data and pictures to be shown here, and how (made-up example data needs none).

Its sources are \`src/\` (\`src/README.md\` says what each file is for). Made with \`node tools/packages/new.mjs\` from the
${GLOBE ? 'globe template (`tools/packages/template-globe/`)' : NETT ? 'network template (`tools/packages/template-net/`)' : CELLT ? 'cell template (`tools/packages/template-cell/`)' : PROTT ? 'protein template (`tools/packages/template-protein/`)' : BODYT ? 'body template (`tools/packages/template-body/`)' : ZOOMT ? 'zoom template (`tools/packages/template-zoom/`)' : DATAT ? 'data template (`tools/packages/template-data/`)' : FILMT ? 'film template (`tools/packages/template-film/`)' : 'template (`tools/packages/template/`)'}.
`);
out.set('src/README.md', `# ${T}: its sources

This folder is the \`src/\` of the story package \`packages/${key}/\`, made by \`node tools/packages/new.mjs\` from the
${GLOBE ? 'globe template, `tools/packages/template-globe/`' : NETT ? 'network template, `tools/packages/template-net/`' : CELLT ? 'cell template, `tools/packages/template-cell/`' : PROTT ? 'protein template, `tools/packages/template-protein/`' : BODYT ? 'body template, `tools/packages/template-body/`' : ZOOMT ? 'zoom template, `tools/packages/template-zoom/`' : DATAT ? 'data template, `tools/packages/template-data/`' : 'template, `tools/packages/template/`'}. The author's guide is \`tools/packages/AUTHORING.md\`: start with its
quick start. Rewrite this file as the story grows: what it shows, its sets and where its data comes from.

| File | What you write there |
| --- | --- |
${DATAT ? `| \`data/gen_data.mjs\` | the generator: it reads the numbers (the authors' files, never kept in the repository), packs each field and names its sources, and writes \`sets/data.js\` (\`node packages/${key}/src/data/gen_data.mjs\`; \`--check\` says whether it is current) |
| \`sets/data.js\` | the data pack the generator writes, \`${DATA}\`: never edited by hand; the story looks its numbers up with \`LOOK\` (\`DATAK.open\`), each with its source, and quotes its \`facts\` as \`FACTS\` |` : `| \`sets/data.js\` | the story's data and every number it quotes, \`${DATA}\` (its \`facts\` are \`FACTS\` in the text): a file that is not a set, first in \`build.mjs\`'s \`SETS\` |`}
| \`sets/${set}.js\` | ${ZOOMT ? `the zoom, \`SETS.${set}\`: its levels (the Earth, a body, a cell, the proteins: each a set of its own, its options here) and where each sits in the one before; the timeline moves \`${set}_z\`, the view's size; ` : ''}the first set, \`SETS.${set}\`: what the story draws (its params start \`${set}_\`); more sets go beside it, each listed once, in \`build.mjs\`'s \`SETS\`, in the order the story shows them (the build writes \`SET_ORDER\` from it) |
| \`timeline.json\` | the chapters and every timed change: sets shown and hidden, params eased, camera waypoints, labels, panel lines, sound cues; and the narration's timing (\`narration\`: the story's own clock until \`node tools/voice/narrate.mjs ${key}\` writes a synthetic voice's there, with \`audio/narration.mp3\`; its last pair is the last chapter's end, so it moves with that end: the build refuses the story until it does and prints the pair) |
| \`text.json\` | the story's words, each by its key in each of its languages (\`langs\`: English only to start; a language more is its words for every key, and a switch shows on the panel): the panel's lines, the chapters' names (\`ch.<chapter>\`), the labels', the tabs', the scenes' and the controls' words (\`tools/packages/AUTHORING.md\`, section 15) |
| \`engine/e3_story.js\` | \`NARROW\`, \`FACTS\`, each chapter's text as \`storyHTML()\` (its lines named for the timeline, its words \`T('<key>')\` from \`text.json\`); the rest is shared, \`//#use @story-std\` |
| \`engine/e4_explore.js\` | explore mode: the scenes, tabs and panes (\`PANES\`), the shared state (\`XDEF\`, \`COLLAB_V\`); the rest is shared, \`//#use @explore-std\` (with \`exploreMore\`, \`tabPicked\` and picking of your own) |
${GLOBE ? '| `engine/e2_scene.js` | the globe\'s options, `GLOBE` (its views; its places are the data\'s), added to the default scene (`//#extend`) |\n' : ''}${NETT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the network\'s parts, added to the default head and scene (`//#extend`), and its options, `NET` (its recipe the data\'s `gen`, its size, look and node card) |\n' : ''}${CELLT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the cell\'s parts, added to the default head and scene (`//#extend`): `@cell-data` and `@cell`; the cell\'s options are its set\'s, in `sets/' + set + '.js` (its proteins and moves the data\'s) |\n' : ''}${PROTT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the proteins\' parts, added to the default head and scene (`//#extend`): `@prot-data` and `@prot`; the proteins\' options are their set\'s, `PROT` in `sets/' + set + '.js` (its proteins and crowd the data\'s) |\n| `models.json` | the structures\' recipe (`tools/mol/README.md`): a protein of your own is an entry here, built into `../models/` by `tools/mol/build.py packages/' + key + '/src/models.json packages/' + key + '/models` (its Python and setup: `tools/mol/README.md`), then a line in `sets/data.js` |\n' : ''}${BODYT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the body\'s parts, added to the default head and scene (`//#extend`): `@body-data` and `@body`; the body\'s options are its set\'s, `BODY` in `sets/' + set + '.js` (its organs the data\'s, each one of `BODYK`\'s, placed by anatomy) |\n' : ''}${DATAT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the data\'s parts, added to the default head and scene (`//#extend`): `@data-data` (the lookup, `DATAK`) and `@data` (`dataSpots`: the numbers a set draws made pickable); the set is the story\'s own, `sets/' + set + '.js` |\n' : ''}${ZOOMT ? '| `engine/e1_head.js`, `engine/e2_scene.js` | the zoom\'s parts and its levels\', added to the default head and scene (`//#extend`): `@zoom-data` and `@zoom` beside the globe\'s, the body\'s, the cell\'s and the proteins\'; the levels\' options are the set\'s, in `sets/' + set + '.js` (`GLOBE`, its place the data\'s; `BODY`, `CELL`, `PROT`, `MOL`; and `ZOOM`, the levels) |\n| `models.json` | the crowd\'s structures\' recipe (`tools/mol/README.md`), as the protein template\'s: a protein of your own is an entry here, built into `../models/` by `tools/mol/build.py packages/' + key + '/src/models.json packages/' + key + '/models`, then a line in `sets/data.js` |\n' : ''}| \`test-data.mjs\` | your own test of the data: a check for each number the story quotes |

The other engine files are the shared defaults (\`tools/engine/defaults/\`). To add to one, write a file of its name in
\`engine/\` that begins with the line \`//#extend\`: your lines join the default's, whose later changes still reach you.
The parts your pane rows draw with in the headset (a slider's \`numRow\` ...) the build adds itself (\`AUTHORING.md\`,
section 2, "Your own engine file"). From the repository's root:

\`\`\`
node packages/${key}/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/${key}/src/test-data.mjs                               # the data's own test
node tools/packages/check.mjs packages/${key} --load                 # the rules, then the story in a page and the headset's panel
${NETT ? `node tools/packages/check.mjs packages/${key} --load --shots <dir>   # pictures of the story, explore mode and the headset's panel (the set harness, shot.mjs, cannot draw a network set alone: V3)` : `node tools/engine/shot.mjs ${key} ${set} --t 3                          # one set in a picture`}
node tools/story/shot.mjs ${key}                                     # pictures of the built story (--headset: from the seat); film, cost and seat beside it: tools/story/README.md
node tools/voice/narrate.mjs ${key} --lines                          # what a synthetic voice would read (the folder served first: tools/voice/README.md)
\`\`\`
`);
// (F8: a network story's test makes the very network the story makes, tools/nets/netgen.mjs, and checks the numbers the
// data computes from it, madeFacts; the app's folder found as the build finds it, or from where the command runs)
// (S1: a cell story's test reads its proteins, places them and makes its cell as the story does, tools/engine/cellk.mjs,
// and checks the numbers the data computes, facts and madeFacts, and the moves)
// (S2: a protein story's test reads its proteins as the story does, finds each one's structure file and its credit, and
// packs the crowd from those files as the story packs it, tools/engine/protk.mjs, checking that every molecule fits)
// (S3: a body story's test reads its organs as the story does, builds each one's model and its pick spheres,
// tools/engine/bodyk.mjs, and checks the numbers the data computes)
// (S5: a data story's test opens its pack as the story does, tools/engine/datak.mjs, checks it and its generator, and
// checks the numbers the generator worked out against the numbers looked up)
const facts = DATAT
  ? `// the data pack as the story looks it up (tools/engine/datak.mjs: DATAK's text run here): no fault (DATAK.check), the
// generator's own output (src/data/gen_data.mjs --check), every field read with its sources, every number shown with its
// source, and the numbers the generator worked out (facts) agreeing with the numbers looked up
const { DATAK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'datak.mjs')).href);
const faults = DATAK.check(D);
ok(!faults.length, 'the pack has no fault (DATAK.check)', faults.join('; '));
const g = spawnSync(process.execPath, [path.join(here, 'data', 'gen_data.mjs'), '--check', '--root', app], { encoding: 'utf8' });
ok(g.status === 0, 'sets/data.js is what src/data/gen_data.mjs writes (--check)', (g.stdout || '') + (g.stderr || ''));
const L = DATAK.open(D);
ok(L.done && !L.failed, 'the pack opens, its deflated fields read (DATAK.open)', L.failed);
for (const k of L.keys()) { const f = L.field(k), c = L.col(k); ok(f.n > 0 && !!c && c.length === f.n * f.d, \`\${k}: \${f.n} item\${f.n === 1 ? '' : 's'} of \${f.d}, from \${L.sourcesOf(k).map(s => s.id).join(' and ')}\`); }
ok(L.shown().every(k => [...Array(L.n(k)).keys()].every(i => !!L.sourceOf(k, i))), \`every number shown has its source (\${L.shown().join(', ')})\`);
ok(D.facts.gauges === L.n('gauge') && D.facts.gauges === L.n('rain') && D.facts.gauges === L.n('year'), 'facts.gauges is the number of gauges', D.facts.gauges);
ok(D.facts.months === L.field('rain').d && D.facts.months === (L.field('rain').cols || []).length, 'facts.months is the number of months a gauge (rain\\'s columns)', D.facts.months);
ok(D.facts.sources === L.sources().length, 'facts.sources is the number of sources', D.facts.sources);
const read = [...Array(L.n('rain')).keys()].filter(i => DATAK.how(L.sourceOf('rain', i))[0] === 'read').length;
ok(D.facts.read === read, \`facts.read is the number of gauges whose rain was read off a figure (\${read})\`, D.facts.read);
const yr = [...Array(L.n('year')).keys()].map(i => L.get('year', i)), w = D.facts.wettest;
ok(yr[w] === Math.max(...yr) && L.get('gauge', w) === D.facts.wettestName, \`facts.wettest and wettestName: the gauge with the most rain in the year (\${D.facts.wettestName}, \${L.text('year', w)})\`, w);
const wm = [...Array(D.facts.months).keys()].map(j => L.get('rain', w, j));
ok(wm[D.facts.wetMonth] === Math.max(...wm), \`facts.wetMonth: the wettest gauge's wettest month (\${L.colName('rain', D.facts.wetMonth)})\`, D.facts.wetMonth);
ok(yr.every((y, i) => Math.abs(y - [...Array(D.facts.months).keys()].reduce((a, j) => a + L.get('rain', i, j), 0)) < 0.06), 'each gauge\\'s year is the sum of its months, to a tenth of a millimetre (the source sum)');`
  : ZOOMT
  ? `// the zoom's levels as the story chains them (tools/engine/zoomk.mjs: ZOOMK's text run here; sets/${set}.js read with the
// data), each level's own lines read as its part reads them (the organs BODYK's, the cell's proteins CELLK's, the crowd's
// PROTK's, packed from the structure files as the story packs it), and the timeline's zoom: in range and at a scale's pace
const E = n => pathToFileURL(path.join(app, 'tools', 'engine', n)).href;
const { ZOOMK } = await import(E('zoomk.mjs')), { BODYK } = await import(E('bodyk.mjs')), { CELLK } = await import(E('cellk.mjs')), { PROTK, protMade } = await import(E('protk.mjs'));
const zc = vm.createContext({ SETS: {}, globeOptions: o => o });
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\\n' + fs.readFileSync(path.join(here, 'sets', '${set}.js'), 'utf8') + '\\nthis.Z = ZOOM;', zc, { filename: 'sets/${set}.js' });
const Z = zc.Z;
ok(Z && Array.isArray(Z.levels) && Z.levels.length >= 2, \`sets/${set}.js's ZOOM has its levels (\${Z && Z.levels ? Z.levels.length : 0})\`);
let O = [], C = [], P = [];
try { O = BODYK.parse(D.organs); ok(O.length > 0, \`the organs read as the body reads them (BODYK.parse): \${O.length}\`); } catch (e) { ok(false, 'the organs read as the body reads them (BODYK.parse)', e.message); }
ok(D.facts.organs === O.length, 'facts.organs is the number of organs', D.facts.organs);
const io = O[D.facts.intoIx];
ok(!!io && io.key === D.into && io.name.toLowerCase() === D.facts.intoName, 'facts.intoIx and intoName: the organ the zoom goes into (into), by number and name', D.facts.intoName);
try { C = CELLK.parse(D.cell); ok(C.length > 0, \`the cell's proteins read as the cell reads them (CELLK.parse): \${C.length}\`); } catch (e) { ok(false, 'the cell\\'s proteins read as the cell reads them (CELLK.parse)', e.message); }
ok(D.facts.cellProteins === C.length, 'facts.cellProteins is the number of the cell\\'s proteins', D.facts.cellProteins);
const per = +((/\\bper: (\\d+)/.exec(fs.readFileSync(path.join(here, 'sets', '${set}.js'), 'utf8')) || [])[1] || 6), CL = CELLK.layout(CELLK.model(), C, { per });
ok(CL.n <= 10000, \`the cell's balls (\${CL.n}: \${per} a protein in each of its places) within DRAW.spheres80, 10,000\`, CL.n);
try { P = PROTK.parse(D.proteins); ok(P.length > 0, \`the crowd's proteins read as the proteins read them (PROTK.parse): \${P.length}\`); } catch (e) { ok(false, 'the crowd\\'s proteins read as the proteins read them (PROTK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of the crowd\\'s proteins', D.facts.proteins);
ok(!!P[0] && P[0].name.toLowerCase() === D.facts.hero, 'facts.hero: the protein the zoom ends on, the first', D.facts.hero);
const MD = path.join(here, '..', 'models');
let idx = [];
try { idx = JSON.parse(fs.readFileSync(path.join(MD, 'index.json'), 'utf8')).models; } catch (e) { ok(false, 'models/index.json read', e.message); }
for (const p of P) {
  const m = idx.find(x => x.name === p.key);
  ok(!!m && fs.existsSync(path.join(MD, m.file)) && m.credit === p.credit, \`\${p.key}: its structure file models/\${p.key}.mol is there, listed in models/index.json with the credit the line gives\`);
}
const M = protMade(MD, { proteins: D.proteins, crowd: D.crowd });
ok(M.A.n === D.facts.molecules, \`the crowd: every molecule it wants fits (\${M.A.n} of \${D.facts.molecules})\`, M.A.n);
ok(D.facts.sideNm === D.crowd.side / 10, 'facts.sideNm is the cube\\'s side in nanometres', D.facts.sideNm);
// (the levels as zoomSet hands them to ZOOMK.chain: each its set's key, the one its make names; an anchor's name read where
// the body puts it, BODYK's points and its organs; a globe's radius GLOBE.r, 1)
const keyOf = (d, i) => (/'([a-z][a-z0-9]*)'\\s*\\)\\s*$/.exec(String(d.make)) || [])[1] || 'level' + i;
const anc = (d, a) => (/bodySet/.test(String(d.make)) ? BODYK.ANCHORS[a] || (O.find(o => o.key === a) || {}).at : null);
// (a unit given as a function of the level's made set, as the one protein's: its hero's radius read off its file here, the
// hero one of the data's proteins, as the template's MOL takes them)
const madeAs = { protv: { info: i => { const m = P[i] && M.models[P[i].key]; return m && m.head ? { radius: m.head.radius, size: m.head.size } : null; } } };
const spec = (Z.levels || []).map((d, i) => {
  const o = Object.assign({}, d, { key: keyOf(d, i) });
  if (typeof d.unit === 'function') { try { o.unit = d.unit(madeAs); } catch (e) { o.unit = NaN; } ok(o.unit > 0, \`\${o.key}: its unit, a function of its made set, worked out here (\${o.unit} m)\`); }
  if (d.globe) o.globe = { r: 1 };
  if (i && typeof d.at === 'string') { o.at = anc(Z.levels[i - 1], d.at); ok(!!o.at, \`\${o.key}: at \${d.at}, an anchor of the level before, read here (the body's points and organs)\`); }
  if (typeof d.focus === 'string') o.focus = [0, 0, 0];
  return o;
});
const F = ZOOMK.chain(spec, Z);
ok(!F.err.length, \`the levels chain (ZOOMK.chain): \${spec.map(o => o.key + ' ' + ZOOMK.words(o.size)).join(', ')}\`, F.err.join('; '));
let most = 0;
if (!F.err.length) for (let z = F.zMax; z >= F.zMin; z -= 0.01) for (const xr of [false, true]) { ZOOMK.weights(z, xr, F); most = Math.max(most, F.w.filter(w => w > 0).length); }
ok(most <= 2, 'at most two levels drawn at any view, on a page and in a headset (ZOOMK.weights)', most);
const TL = JSON.parse(fs.readFileSync(path.join(here, 'timeline.json'), 'utf8')), zs = (TL.ev || []).filter(e => e.on === '${set}_z');
const inR = v => typeof v !== 'number' || (v >= F.zMin - 1e-9 && v <= F.zMax + 1e-9);
ok(inR(TL.start && TL.start.${set}_z) && zs.every(e => inR(e.from) && inR(e.to) && inR(e.v)), \`the timeline's ${set}_z within the zoom's range, \${F.zMin.toFixed(2)} to \${F.zMax.toFixed(2)}\`);
const fast = ZOOMK.pace(TL.ev, '${set}_z');
ok(!fast.length, \`the timeline's zoom at most \${ZOOMK.RATE.max} decades a second at a ramp's peak (ZOOMK.pace; the build warns too)\`, JSON.stringify(fast));
// (the one protein's level: its size, the view's there, a number in sets/${set}.js since the slider's ends are read before any
// set is made, as large as the first protein's longest side read off its structure file, which the words quote)
const lz = (Z.levels || [])[(Z.levels || []).length - 1], hs = madeAs.protv.info(0);
if (lz && typeof lz.unit === 'function' && hs) {
  const long = 1e-10 * Math.max(hs.size[0], hs.size[1], hs.size[2]);
  ok(Math.abs(lz.size / long - 1) < 0.15, \`the last level's size, \${ZOOMK.words(lz.size)}, the first protein's longest side read off its file (\${ZOOMK.words(long)}): give it that\`, lz.size);
}
// (the labels' words name the data's place, organ and first protein: a timeline label's {lbl.*} takes no values, so they
// change with the data, by hand)
const TJ = JSON.parse(fs.readFileSync(path.join(here, 'text.json'), 'utf8')), L0 = (TJ.langs || ['en'])[0], TX = TJ.strings || {};
for (const [k, w] of [['lbl.place', D.place.name], ['lbl.into', D.facts.intoName], ['lbl.hero', D.facts.hero]])
  if (TX[k]) ok(String(TX[k][L0] || '').toLowerCase().includes(String(w).toLowerCase()), \`text.json's \${k} names the data's \${w} (change the label's words with the data)\`, TX[k][L0]);`
  : BODYT
  ? `// the organs as the story reads them (tools/engine/bodyk.mjs: BODYK's and ORGANK's text run here), each one's model built
// and its pick spheres, and the numbers the data quotes
const { BODYK, ORGANK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'bodyk.mjs')).href);
let L = [];
try { L = BODYK.parse(D.organs); ok(L.length > 0, \`the organs read as the story reads them (BODYK.parse): \${L.length}\`); } catch (e) { ok(false, 'the organs read as the story reads them (BODYK.parse)', e.message); }
ok(D.facts.organs === L.length, 'facts.organs is the number of organs', D.facts.organs);
for (const o of L) {
  const g = ORGANK.geo(o.model), b = g ? BODYK.blobs(g.pos) : [];
  ok(!!g && g.idx.length > 0 && b.length > 0, \`\${o.key}: its model (\${o.model}) built, \${g ? g.idx.length / 3 : 0} triangles, \${b.length} pick spheres\`);
}
ok(D.facts.sys === undefined || BODYK.sysIx(D.facts.sys) >= 0, 'facts.sys is one of BODYK.SYSTEMS', D.facts.sys);
ok(D.facts.sys === undefined || L.some(o => o.sys === D.facts.sys), 'the system shown alone has organs among the story\\'s', D.facts.sys);
ok(D.facts.selIx === undefined || (L[D.facts.selIx] && L[D.facts.selIx].name.toLowerCase() === D.facts.selName && L[D.facts.selIx].what === D.facts.selWhat),
  'facts.selIx, selName and selWhat: the organ brought out, by number, name and what it does', D.facts.selName);
const tris = [...new Set(L.map(o => o.model))].reduce((s, m) => s + ORGANK.geo(m).idx.length / 3, 0) + L.filter(o => o.pair).reduce((s, o) => s + ORGANK.geo(o.model).idx.length / 3, 0);
ok(tris <= 60000, \`the organs' triangles, a pair's two copies counted (\${tris}), within 60,000 (the merged mesh drawn twice at most: solid and ghosts)\`, tris);`
  : PROTT
  ? `// the proteins as the story reads them (tools/engine/protk.mjs: PROTK's text run here), each one's structure file in the
// package's models/ folder with the credit the line gives (models/index.json, tools/mol/build.py's), and the crowd packed
// from those files as the story packs it (protMade: e2_scene.js's protPrep run here)
const { PROTK, protMade } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'protk.mjs')).href);
const MD = path.join(here, '..', 'models');
let P = [];
try { P = PROTK.parse(D.proteins); ok(P.length > 0, \`the proteins read as the story reads them (PROTK.parse): \${P.length}\`); } catch (e) { ok(false, 'the proteins read as the story reads them (PROTK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of proteins', D.facts.proteins);
let idx = [];
try { idx = JSON.parse(fs.readFileSync(path.join(MD, 'index.json'), 'utf8')).models; } catch (e) { ok(false, 'models/index.json read', e.message); }
for (const p of P) {
  const m = idx.find(x => x.name === p.key);
  ok(!!m && fs.existsSync(path.join(MD, m.file)), \`\${p.key}: its structure file models/\${p.key}.mol is there, listed in models/index.json\`);
  ok(!!m && m.credit === p.credit, \`\${p.key}: its credit is its file's\`, \`\${p.credit} against \${m ? m.credit : '(no entry)'}\`);
}
const M = protMade(MD, { proteins: D.proteins, crowd: D.crowd });
ok(M.A.n === D.facts.molecules, \`the crowd: every molecule it wants fits (\${M.A.n} of \${D.facts.molecules})\`, M.A.n);
ok(M.A.n <= 20000, \`the crowd within DRAW.molFar, 20,000 molecules (\${M.A.n})\`);
ok(D.facts.sideNm === undefined || D.facts.sideNm === D.crowd.side / 10, 'facts.sideNm is the cube\\'s side in nanometres', D.facts.sideNm);
const cx = D.facts.complexIx, cm = cx >= 0 && P[cx] ? M.models[P[cx].key] : null;
ok(cx === undefined || (cm && cm.head && cm.head.chains.length === D.facts.chains && JSON.stringify(cm.head.chains) === JSON.stringify(D.complex.chains)),
  'the complex: its structure has the chains the data names (facts.chains)', cm && cm.head ? cm.head.chains.join(' ') : 'no structure');
ok(D.facts.litIx === undefined || (P[D.facts.litIx] && P[D.facts.litIx].name.toLowerCase() === D.facts.litName), 'facts.litIx and litName: the protein the crowd lights, by number and name', D.facts.litName);`
  : CELLT
  ? `// the proteins, the cell and the moves as the story makes them (tools/engine/cellk.mjs: CELLK's text run here), the balls a
// protein in each of its places as the set's file says (per)
const { CELLK } = await import(pathToFileURL(path.join(app, 'tools', 'engine', 'cellk.mjs')).href);
let P = [], M = [];
try { P = CELLK.parse(D.proteins); ok(P.length > 0, \`the proteins read as the story reads them (CELLK.parse): \${P.length}\`); } catch (e) { ok(false, 'the proteins read as the story reads them (CELLK.parse)', e.message); }
ok(D.facts.proteins === P.length, 'facts.proteins is the number of proteins', D.facts.proteins);
ok(D.facts.places === new Set(P.flatMap(p => p.at.map(a => a.place))).size, 'facts.places counts the places they are in', D.facts.places);
ok(D.facts.moverIx === undefined || (P[D.facts.moverIx] && P[D.facts.moverIx].sym === D.facts.mover), 'facts.moverIx is the number of the moving protein in the list', D.facts.moverIx);
const per = +((/\\bper: (\\d+)/.exec(fs.readFileSync(path.join(here, 'sets', '${set}.js'), 'utf8')) || [])[1] || 6);
const C = CELLK.model(), L = CELLK.layout(C, P, { per });
try { M = CELLK.moves(C, L, P, D.moves || []); ok(true, \`the moves start where their proteins are (\${M.length})\`); } catch (e) { ok(false, 'the moves start where their proteins are', e.message); }
ok(L.n <= 10000, \`its balls (\${L.n}: \${per} a protein in each of its places) within DRAW.spheres80, 10,000, so drawn as real spheres\`, L.n);
const MF = typeof D.madeFacts === 'function' ? D.madeFacts(C) : {};
for (const [k, v] of Object.entries(MF)) ok(typeof v !== 'number' || Number.isFinite(v), \`madeFacts: \${k} is a finite number where it is a number\`, v);
ok(MF.mitos === undefined || MF.mitos === C.mitos.length, 'madeFacts: mitos counts the mitochondria of the made cell', MF.mitos);
ok(MF.pores === undefined || MF.pores === C.pores.length, 'madeFacts: pores counts the nuclear pores of the made cell', MF.pores);`
  : NETT
  ? `ok(D.gen && typeof D.gen === 'object' && Number.isInteger(D.gen.n) && D.gen.n >= 4 && D.gen.n <= 10000, 'the recipe of the network (gen, the options of netGen) has 4 to 10,000 nodes', JSON.stringify(D.gen));
ok(D.facts.nodes === D.gen.n, 'facts.nodes is the number of nodes the network is made with', D.facts.nodes);
// the made network: the very network the story makes from gen (tools/nets/netgen.mjs: netGen's text run here), its links
// counted as the story counts them (deg and hub: NET.deg and NET.hub), and the numbers madeFacts gives from them (FACTS)
const { made } = await import(pathToFileURL(path.join(app, 'tools', 'nets', 'netgen.mjs')).href);
const G = made(D.gen), M = typeof D.madeFacts === 'function' ? D.madeFacts(G.deg, G.hub) : {};
ok(G.n === D.gen.n, 'the made network has as many nodes as the recipe', \`\${G.n} nodes, \${G.m} links, the hub node \${G.hub + 1} with \${G.deg[G.hub]}\`);
for (const [k, v] of Object.entries(M)) ok(typeof v !== 'number' || Number.isFinite(v), \`madeFacts: \${k} is a finite number where it is a number\`, v);
ok(M.hubLinks === undefined || M.hubLinks === G.deg[G.hub], 'madeFacts: hubLinks is the most links any node has (the hub)', M.hubLinks);
ok(M.links === undefined || M.links === G.m, 'madeFacts: links is the number of links of the made network', M.links);`
  : GLOBE
  ? `ok(D.places && typeof D.places === 'object' && D.facts.places === Object.keys(D.places).length, 'facts.places counts the places the data names', D.facts.places);
for (const [n, p] of Object.entries(D.places || {})) ok(Array.isArray(p) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180, \`the place \${n} is [latitude, longitude] in range\`, JSON.stringify(p));`
  : `ok(Number.isInteger(D.N) && D.N > 0 && D.facts.points === D.N, 'facts.points is the number of points the set draws', D.facts.points);`;
// (the tool a network's or a cell's test runs: the part's own text in Node)
const TOOL = NETT ? 'tools/nets/netgen.mjs' : DATAT ? 'tools/engine/datak.mjs' : PROTT ? 'tools/engine/protk.mjs' : BODYT ? 'tools/engine/bodyk.mjs' : ZOOMT ? 'tools/engine/zoomk.mjs' : 'tools/engine/cellk.mjs';
out.set('src/test-data.mjs', `// ${key}'s own test (tools/packages/AUTHORING.md, section 10, "Your own tests"): its data, sets/data.js, read in Node as
// the story reads it, and the numbers it quotes (${DATA}.facts, FACTS in the text). Add a check for each number the
// story quotes, computed again here from the data. Exits 1 on a failure; the last line sums it up.
// usage: node packages/${key}/src/test-data.mjs${NETT || CELLT || PROTT || BODYT || ZOOMT || DATAT ? ' [--root <the app\'s folder>]' : ''}
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath${NETT || CELLT || PROTT || BODYT || ZOOMT || DATAT ? ', pathToFileURL' : ''} } from 'url';${DATAT ? `\nimport { spawnSync } from 'child_process';` : ''}
const here = path.dirname(fileURLToPath(import.meta.url));
${NETT || CELLT || PROTT || BODYT || ZOOMT || DATAT ? `// (the app's folder, which holds ${TOOL}: --root <dir>, else the first folder up from here or from where the
// command runs)
const ri = process.argv.indexOf('--root'), up = d => { for (let p = path.resolve(d); ; p = path.dirname(p)) { if (fs.existsSync(path.join(p, ${TOOL.split('/').map(x => `'${x}'`).join(', ')}))) return p; if (path.dirname(p) === p) return null; } };
const app = ri >= 0 ? path.resolve(process.argv[ri + 1] || '.') : up(here) || up(process.cwd());
if (!app || !fs.existsSync(path.join(app, ${TOOL.split('/').map(x => `'${x}'`).join(', ')}))) { console.log('FAIL no ${TOOL} found: run it from the folder of the app, or give that folder with --root <dir>'); process.exit(1); }
` : ''}let bad = 0, n = 0;
const ok = (c, m, more) => { n++; if (c) console.log('ok   ' + m); else { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (the data file as the story has it: its Node export line finds no module here, so the constant is read back by name)
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(here, 'sets', 'data.js'), 'utf8') + '\\nthis.D = ${DATA};', ctx, { filename: 'sets/data.js' });
const D = ctx.D;
ok(D && D.facts && typeof D.facts === 'object', 'the data has its facts (FACTS in the story)');
for (const [k, v] of Object.entries((D && D.facts) || {})) ok(typeof v !== 'number' || Number.isFinite(v), \`facts.\${k} is a finite number where it is a number\`, v);
${facts}
console.log(bad ? \`\${n - bad} of \${n} checks passed, \${bad} FAILED\` : \`\${n} of \${n} checks passed\`);
process.exit(bad ? 1 : 0);
`);

// (26 December 2026) a film story's other files: its brief, its script and the voice's lengths, its own test, the scripts that make its models and the file they made, so the story runs before
// anyone makes one; and in every file the story's key and title put in
if (FILMT) {
  for (const f of ['README.md', 'BRIEF.md', 'script.mjs', 'voice.json', 'test-data.mjs', ...fs.readdirSync(path.join(TPL, 'models')).sort().map(m => 'models/' + m)]) out.set('src/' + f, rename(read(f)));
  for (const [f, t] of out) out.set(f, t.split('YOURKEY').join(key).split('YOURTITLE').join((f.endsWith('.json') ? inJSON : inMD)(title || 'FILL IN: the story\'s title')));
  const from = path.join(APP, 'packages', 'starter-film', 'data');
  for (const f of fs.existsSync(from) ? fs.readdirSync(from) : []) BIN.set('data/' + f, fs.readFileSync(path.join(from, f)));
}

// ---- written
for (const [f, t] of [...out, ...BIN]) { const p = path.join(pkg, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
const R = ROOT === APP ? '' : ` --root ${rel(ROOT)}`;
console.log(`wrote ${rel(pkg)}/: story.json (needs ${needs}: ${needsWhy}), README.md${FILMT ? (BIN.size ? `, ${[...BIN.keys()].join(' ')} (from packages/starter-film)` : `, no model file (make it: node ${rel(path.join(pkg, 'src', 'models', 'blood.mjs'))})`) : BIN.size ? `, models/ (${[...BIN.keys()].map(f => f.slice(7)).join(' ')} and index.json, from packages/ppicell/models)` : ''} and src/ (${[...out.keys()].filter(f => f.startsWith('src/')).map(f => f.slice(4)).join(' ')}) from ${path.relative(APP, TPL)}${FILMT ? '' : `; the set ${set}, the data ${DATA}`}`);
if (A.includes('--build')) {
  const run = (args, what) => { const r = spawnSync(process.execPath, args, { cwd: APP, encoding: 'utf8' }); process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || ''); if (r.status !== 0) fail(`${what} failed (exit ${r.status}), as it says above. The folder ${rel(pkg)}/ is written and stays there: mend what is named, then node ${rel(path.join(pkg, 'src', 'build.mjs'))}${ROOT === APP ? '' : ` --root ${rel(APP)}`} && node tools/packages/scan.mjs${R}; or move the folder away and make it anew (new.mjs never writes over one)`); };
  run([path.join(pkg, 'src', 'build.mjs'), '--root', APP], 'the build');
  run([path.join(APP, 'tools', 'packages', 'scan.mjs'), ...(ROOT === APP ? [] : ['--root', ROOT])], 'the scan');
}
console.log(`next, from the repository's root:
${A.includes('--build') ? '' : `  node ${rel(path.join(pkg, 'src', 'build.mjs'))}${ROOT === APP ? '' : ` --root ${rel(APP)}`} && node tools/packages/scan.mjs${R}   # after every change in src/\n`}  node ${rel(path.join(pkg, 'src', 'test-data.mjs'))}
  node tools/packages/check.mjs ${rel(pkg)} --load
  ${FILMT ? `node tools/story/all.mjs ${key}   (every check of the film: pictures, the seat, what it costs, how it opens)` : NETT ? `node tools/packages/check.mjs packages/${key} --load --shots <dir>   (pictures; shot.mjs cannot draw a network set alone)` : `node tools/engine/shot.mjs ${key} ${set} --t 3${ROOT === APP ? '' : '   (shot.mjs reads packages/ of the app\'s own folder)'}`}
${ROOT === APP && !FILMT ? `  node tools/story/shot.mjs ${key}   (the built story's pictures; what it costs and how near it comes: tools/story/README.md)\n` : ''}  node relay/server.mjs --static . --watch --build, then http://localhost:8787/#${key}
${ROOT === APP ? `  node tools/packages/publish.mjs ${key} "<what changed>" --dry   (last: every check a push asks of the story; writes src/state-shape.json, commit it)\n` : ''}and write the fields that say FILL IN in story.json and README.md (check.mjs warns while one does)${FILMT ? `\nthe first thing to write is ${rel(path.join(pkg, 'src', 'BRIEF.md'))}, then src/script.mjs (tools/packages/AUTHORING.md, "From a working story to a finished one"); every place to change: grep -rn CHANGE: ${rel(path.join(pkg, 'src'))}` : ''}`);
