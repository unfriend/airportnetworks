// tools/packages/new.mjs, the scaffolder (F5, 8 December 2026), on a made-up app folder in the temporary folder (--root):
// - refused, writing nothing: a key that is not one, one the app has (hello), a page's (studio), a word the address uses,
//   a folder there already, a set's name that is no name, a word JavaScript keeps, a word the timeline keeps or
//   constructor, a key whose set's name (made from it) is such a word (the message says to keep the key and give --set),
//   a switch it does not know;
// - from the template, with --build and --title: story.json (the key, the title, hidden, engine 1, needs the build's floor:
//   the plain build then says nothing on needs, and the floor is no higher than the shell's release, index.html's stamp), README.md, src/ with the key
//   and the set's name put in everywhere (no orb left, the set's file and params, SCENES, the timeline, SETS: the build
//   writes SET_ORDER from SETS since F3, so main.js has it and the engine files do not), the data as <KEY>_DATA read as
//   FACTS; main.js built, the build's --check passing, the index written and current
//   (scan.mjs --root --check), its own test-data.mjs passing, check.mjs without --load ok with its FILL IN warnings;
//   (F8) src/shape.json a draft, under which a field added keeps COLLAB_V (recorded again, the draft kept);
//   (F6) its timeline holding the narration's timing, the story's own clock, which main.js takes (tlNarration, through
//   @story-std) and its TIMELINE holds; the build refusing chapters that end after the narration's last pair and a
//   timeline without the narration, each saying what to write;
// - from the globe template (--globe --set world): the same, no earth left, the globe's places the data's;
// - (V3) from the network template (--net --set web): the same, no net left, needs the network parts' floor (PART_FLOOR's
//   highest of NET_PARTS, netViewX's since F8: above the shell's release, index.html's stamp, until F8's release stamps it), main.js taking the network's parts (netGen, @netset,
//   @netview-pane) and the Network tab as PANES' function (netRows), the data's recipe netGen's options, its test passing
//   with the made network's checks (F8: tools/nets/netgen.mjs, madeFacts merged into FACTS and quoted);
// - (S1) from the cell template (--cell --set body): the same, no cell left where the code names the set (the word stays in
//   the prose: a cell story is about one), needs the cell parts' floor (PART_FLOOR's highest of CELL_PARTS), main.js taking
//   the cell's parts (@cell-data, @cell, @cell-pane) and the Cell tab (its key parts, PANES' function cellRows), the params
//   renamed (body_iso ...), the narration its four chapters' clock ([[0, 0], [66, 66]]), its test passing with the proteins
//   read and placed as the story does and the made cell's numbers (tools/engine/cellk.mjs), which e3_story.js merges into
//   FACTS and quotes; --cell refused beside --net;
// - (S2) from the protein template (--protein --set mol): the same, no prot left where the code names the set, needs the
//   protein parts' floor (PART_FLOOR's highest of PROT_PARTS), main.js taking the proteins' parts (@prot-data, @prot,
//   @prot-pane) and the Protein tab (PANES' function protRows), the params renamed (mol_look ...), the four structure files
//   and their index.json entries copied from packages/ppicell/models/ byte for byte, src/models.json the template's recipe,
//   the narration its four chapters' clock ([[0, 0], [64, 64]]), its test passing with the proteins read, their files and
//   credits found and the crowd packed as the story packs it (tools/engine/protk.mjs); --protein refused beside --cell;
// - (S3) from the body template (--body --set fig): the same, no body left where the code names the set (the word stays in
//   the prose: a body story is about one), needs the body parts' floor (PART_FLOOR's highest of BODY_PARTS), main.js taking
//   the body's parts (@body-data, @body, @body-pane) and the Body tab (its key organs, PANES' function bodyRows), the params
//   renamed (fig_sys ...), the narration its five chapters' clock ([[0, 0], [66, 66]]), its test passing with the organs
//   read as the story reads them and each one's model built with its pick spheres (tools/engine/bodyk.mjs), the numbers
//   e3_story.js counts from them merged into FACTS and quoted; --body refused beside --protein;
// - (S4) from the zoom template (--zoom --set trip): the same, no zoom left where the code names the set (the word stays in
//   the prose), needs the zoom parts' floor (PART_FLOOR's highest of ZOOM_PARTS), main.js taking the zoom's parts (@zoom-data,
//   @zoom, @zoom-pane) and every level's (the globe's, the body's, the cell's, the proteins'), the Zoom tab (its key scales,
//   PANES' function zoomRows), the params renamed (trip_z, trip_glide; NARROW), its structure files copied as the protein
//   story's, the narration its five chapters' clock ([[0, 0], [82, 82]]), its test passing with its five levels chained as
//   the story chains them (tools/engine/zoomk.mjs), the one protein's unit read off its file; --zoom refused beside --body
//   and with a level's name for its set (mol);
// - (S5) from the data template (--data --set map): the same, no island left where the code names the set, needs the data
//   parts' floor (PART_FLOOR's highest of DATA_PARTS), main.js taking the data's parts (@data-data, @data, @data-pane) and the
//   Sources tab (PANES' sources: dataRows), the params renamed (map_month, map_sel ...; NARROW), its generator copied to
//   src/data/gen_data.mjs and current (--check), the narration its five chapters' clock ([[0, 0], [64, 64]]), its test
//   passing with every field read with its sources and the quoted numbers looked up again (tools/engine/datak.mjs); --data
//   refused beside --zoom;
// - (26 December 2026) from the film template (--film): its script, brief, voice's lengths, model script and own test with the
//   key put in, the model file copied from packages/starter-film, no key or title of the template left, needs the film
//   layer's floor, its engine files the film layer's (//#extend film), built and listed, its test passing, a CHANGE: line in
//   every file a maker writes; packages/starter-film/src is what it writes, file for file; --film refused beside --data and
//   with --set;
// - a set's name, made from the key, that the template's code also uses as a name (step: STEP, exploreStep, the step sound):
//   built and listed (the set's name is never a name the code binds; the review of F5);
// - (T1) the story's words as data (src/text.json, English only, from the template): a second language added builds, a key
//   without it refused (the message names the key and the language), a T('<key>') the words lack refused, words named
//   nowhere warned by check.mjs; every template's needs at least the words parts' floor (LANG_PARTS);
// - (browser) check.mjs --load on each: loaded, played, explored, the headset's panel painted (the two-language story: its
//   switch on the page and the headset's panel, each language put on and painted); skipped with --no-browser,
//   and for a story whose needs are above this shell (the network story before F8's release: said, not failed).
// usage: node tools/packages/test-new.mjs [--no-browser]   (exits 1 on a failure, a throw too; its made-up app in the
// temporary folder, removed when every check passed, else kept and named)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { shellRelease } from '../lib/shell.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + String(more).slice(0, 1500) : '')); } };
const node = (args, o = {}) => { const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: o.timeout || 120000 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const NEW = path.join(here, 'new.mjs');
// a made-up app folder: what the scan reads of one (stories/list.js, tools/packages/SPEC.md) and packages/
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'new-test-')), R = path.join(TMP, 'app');
// (a throw ends the test before its last line: the made-up app is kept then too, and named; the review of F5)
let summed = false;
process.on('exit', () => { if (!summed) console.log(`FAIL test-new.mjs ended by a throw (above): the made-up app kept: ${R}`); });
for (const f of ['stories/list.js', 'tools/packages/SPEC.md']) { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(R, f)); }
fs.mkdirSync(path.join(R, 'packages'));
// (the shell's release a page of this checkout runs, HOST.shell.n: index.html's stamp, never sw.js's VERSION, which can be
// ahead of it: tools/release.mjs moves the stamp only when a shell file changes; tools/lib/shell.mjs, null in a copy never
// stamped, whose page holds no needs, so no ceiling then)
const shell = shellRelease(ROOT), ceiling = shell === null ? Infinity : shell;
const has = k => fs.existsSync(path.join(R, 'packages', k));
// (V3) the network parts' floor: a --net story's needs, which may be above this shell until V3's release (F8: the highest of
// NET_PARTS', netViewX's since it changed in place, above netSet's)
const { PART_FLOOR, NET_PARTS, LANG_PARTS, CELL_PARTS, PROT_PARTS, BODY_PARTS, ZOOM_PARTS, DATA_PARTS } = await import(pathToFileURL(path.join(ROOT, 'tools', 'engine', 'story.mjs')).href), NETF = Math.max(...NET_PARTS.map(n => PART_FLOOR[n]));
// (S1) the cell parts' floor: a --cell story's needs, above this shell until S1's release stamps it
const CELLF = Math.max(...CELL_PARTS.map(n => PART_FLOOR[n]));
// (S2) the protein parts' floor: a --protein story's needs, above this shell until S2's release stamps it
const PROTF = Math.max(...PROT_PARTS.map(n => PART_FLOOR[n]));
// (S3) the body parts' floor: a --body story's needs, above this shell until S3's release stamps it
const BODYF = Math.max(...BODY_PARTS.map(n => PART_FLOOR[n]));
// (S4) the zoom parts' floor: a --zoom story's needs, above this shell until S4's release stamps it
const ZOOMF = Math.max(...ZOOM_PARTS.map(n => PART_FLOOR[n]));
// (S5) the data parts' floor: a --data story's needs, above this shell until S5's release stamps it
const DATAF = Math.max(...DATA_PARTS.map(n => PART_FLOOR[n]));
// (T1) the words parts' floor: every template's needs since the story's words are data (LANG_PARTS), above this shell until
// T1's release stamps it
const LANGF = Math.max(...LANG_PARTS.map(n => PART_FLOOR[n]));
const textOf = dir => { const out = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|mjs|json)$/.test(e.name) && !['program.json', 'shape.json'].includes(e.name)) out.push([path.relative(dir, p), fs.readFileSync(p, 'utf8')]); } })(dir); return out; };

// ---- refused, nothing written
const word = [...(/never a word the address already uses \(([^)]*)\)/.exec(fs.readFileSync(path.join(here, 'SPEC.md'), 'utf8')) || [])[1].matchAll(/`([a-z0-9-]+)`/g)].map(m => m[1]).find(w => /^[a-z][a-z0-9-]{1,30}$/.test(w));
for (const [args, re, what] of [
  [['Bad'], /is not a key/, 'a key with a capital'],
  [['x'], /is not a key/, 'a key of one letter'],
  [['hello'], /is a story the app has/, 'a story the app has (hello)'],
  [['studio'], /stories\/list\.js/, 'a page of the app\'s own (studio)'],
  [[word], /a word the app's address uses/, `a word the address uses (${word})`],
  [['newx', '--set', 'Big'], /a set's name is a lower-case letter/, 'a set\'s name that is no name'],
  [['newx', '--set', 'class'], /a word JavaScript keeps/, 'a set\'s name JavaScript keeps'],
  [['newx', '--set', 'camera'], /--set camera: a word the timeline or the data names for itself/, 'a set\'s name the timeline keeps'],
  [['newx', '--set', 'constructor'], /--set constructor: a name every object has/, 'a set\'s name every object has (constructor)'],
  [['panel'], /the key panel is fine, but the first set's name is made from it \(panel: the key without its dashes\), and that is a word the timeline .*--set <name>/, 'a key whose set\'s name (made from it) the timeline keeps: keep the key, give --set'],
  [['newx', '--frob'], /--frob: no such switch/, 'a switch it does not know'],
  [['newx', '--cell', '--net'], /--net and --cell: one template at a time/, '--cell beside --net'],
  [['newx', '--protein', '--cell'], /--cell and --protein: one template at a time/, '--protein beside --cell'],
  [['newx', '--body', '--protein'], /--protein and --body: one template at a time/, '--body beside --protein'],
  [['newx', '--zoom', '--body'], /--body and --zoom: one template at a time/, '--zoom beside --body'],
  [['newx', '--data', '--zoom'], /--zoom and --data: one template at a time/, '--data beside --zoom'],
  [['newx', '--data', '--film'], /--data and --film: one template at a time/, '--film beside --data'],
  [['newx', '--film', '--set', 'web'], /--set: a film story's scenes are files of their own/, '--film with a set\'s name'],
  [['newx', '--zoom', '--set', 'mol'], /--set mol: the name of one of the zoom template's levels/, '--zoom with a level\'s name for its set (mol)'],
]) {
  const r = node([NEW, ...args, '--root', R]);
  // (a switch it does not know is a usage error: exit 2, the second modularity review's row 1; a story refused: 1)
  ok(r.code === (args.includes('--frob') ? 2 : 1) && re.test(r.out), `refused: ${what}${args.includes('--frob') ? ', exit 2' : ''}`, r.out);
}
ok(fs.readdirSync(path.join(R, 'packages')).length === 0, 'the refused runs wrote nothing', fs.readdirSync(path.join(R, 'packages')).join(' '));

// ---- a title of any signs, in each starter: story.json, the index and the headings say it as it is, every file still reads as what it is, and the film's build (its words hold the title) passes. In an app
// of its own, with a package in it that is broken, so that the scan fails: the message says that the folder is there and what to do
{
  const R2 = path.join(TMP, 'titles'), TITLE = `He said "no\way", it's <b>1 & 2</b> *Grüße* &lt;`; fs.mkdirSync(path.join(R2, 'packages', 'broken'), { recursive: true }); fs.writeFileSync(path.join(R2, 'packages', 'broken', 'story.json'), '{');
  for (const f of ['stories/list.js', 'tools/packages/SPEC.md']) { fs.mkdirSync(path.dirname(path.join(R2, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(R2, f)); }
  const inCode = fs.readdirSync(here).filter(d => /^template(-|$)/.test(d)).flatMap(d => textOf(path.join(here, d)).filter(([f, t]) => !f.endsWith('.json') && t.includes('YOURTITLE')).map(([f]) => d + '/' + f));
  ok(!inCode.length, 'no template puts the title into code (new.mjs writes it for JSON and Markdown)', inCode.join(' '));
  for (const [i, f] of [[], ['--globe'], ['--net'], ['--cell'], ['--protein'], ['--body'], ['--zoom'], ['--data'], ['--film']].entries()) {
    const key = 'title' + i, r = node([NEW, key, ...f, '--root', R2, '--title', TITLE, ...(f[0] === '--film' ? ['--build'] : [])]), pkg = path.join(R2, 'packages', key), T = p => fs.readFileSync(path.join(pkg, p), 'utf8'), bad = [];
    const plain = t => t.replace(/\\([\\`*_<>&[\]])/g, '$1');
    if (JSON.parse(T('story.json')).title !== TITLE) bad.push('story.json');
    for (const [p, end] of [['README.md', ''], ['src/README.md', ': its sources']]) { const h = T(p).split('\n')[0]; if (plain(h) !== `# ${TITLE}${end}` || /(?<!\\)<|&lt;(?<!\\&lt;)/.test(h)) bad.push(p + ': ' + h); }
    for (const [p, t] of textOf(path.join(pkg, 'src'))) if (p.endsWith('.json')) { try { JSON.parse(t); } catch (e) { bad.push(p + ': ' + e.message); } }
    if (f[0] === '--film') {
      if (!JSON.parse(T('src/text.json')).about.startsWith(TITLE + ': ')) bad.push('src/text.json');
      if (!/wrote packages\/title8\/main\.js/.test(r.out) || r.code !== 1 || !/the scan failed \(exit 1\).* is written and stays there: mend what is named, then node \S+build\.mjs/.test(r.out)) bad.push('the build: ' + r.out);
      const x = JSON.parse(fs.readFileSync(path.join(R2, 'packages', 'index.json'), 'utf8')); if (!JSON.stringify(x).includes(JSON.stringify(TITLE))) bad.push('packages/index.json');
    }
    ok(!bad.length, `a title with a quote, a backslash, an apostrophe, a tag, & and umlauts: new.mjs ${f[0] || '(the plain starter)'}${f[0] === '--film' ? ' --build, and what it says when the scan after it fails' : ''}`, bad.join('\n'));
  }
  const two = node([NEW, 'title9', '--title', 'one\ntwo', '--root', R2]); ok(two.code === 1 && /one line of words/.test(two.out) && !fs.existsSync(path.join(R2, 'packages', 'title9')), 'a title of two lines is refused', two.out);
}

// ---- one from each template
const made = [];
for (const [key, extra, set, data, gone] of [['trialn', ['--title', 'Trial network'], 'trialn', 'TRIALN_DATA', 'orb'], ['globex', ['--globe', '--set', 'world'], 'world', 'GLOBEX_DATA', 'earth'],
  ['netx', ['--net', '--set', 'web'], 'web', 'NETX_DATA', 'net'], ['cellx', ['--cell', '--set', 'body'], 'body', 'CELLX_DATA', 'cell'],
  ['protx', ['--protein', '--set', 'mol'], 'mol', 'PROTX_DATA', 'prot'], ['bodyx', ['--body', '--set', 'fig'], 'fig', 'BODYX_DATA', 'body'], ['zoomx', ['--zoom', '--set', 'trip'], 'trip', 'ZOOMX_DATA', 'zoom'],
  ['datax', ['--data', '--set', 'map'], 'map', 'DATAX_DATA', 'island']]) {
  const r = node([NEW, key, ...extra, '--root', R, '--build']), pkg = path.join(R, 'packages', key), src = path.join(pkg, 'src');
  ok(r.code === 0 && /^wrote \S*packages\/\w+\/: story\.json \(needs \d+: the lowest the template's parts allow\)/m.test(r.out) && new RegExp(`wrote \\S*packages/${key}/main\\.js`).test(r.out) && /packages\/index\.json written/.test(r.out), `${key}: written, built and listed (--build)`, r.out);
  if (!has(key)) continue;
  made.push(key);
  const sj = JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8'));
  // (338: the template's plumbing is the standard story and explore mode's parts since F3, tools/engine/story.mjs STD_PARTS;
  // 341: its controls described once in XDEF since F4, CTL_PARTS)
  // (V3: a network story needs the network parts' floor, NETF, which is above this shell until V3's release stamps it; a copy
  // never stamped holds no needs, so no ceiling then)
  const top = Math.max(ceiling, LANGF, key === 'netx' ? NETF : key === 'cellx' ? CELLF : key === 'protx' ? PROTF : key === 'bodyx' ? BODYF : key === 'zoomx' ? ZOOMF : key === 'datax' ? DATAF : 0), END = key === 'cellx' || key === 'bodyx' ? 66 : key === 'protx' || key === 'datax' ? 64 : key === 'zoomx' ? 82 : 40;
  ok(sj.key === key && sj.api === 1 && sj.list === 'hidden' && sj.engine === 1 && Number.isInteger(sj.needs) && sj.needs >= 341 && sj.needs <= top, `${key}: story.json's key, list, engine and needs (341 to ${top === Infinity ? 'any: index.html never stamped' : top})`, JSON.stringify(sj));
  ok(key !== 'netx' || sj.needs === Math.max(NETF, LANGF), `${key}: needs the network parts' floor (PART_FLOOR's highest of NET_PARTS, ${NETF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'cellx' || sj.needs === Math.max(CELLF, LANGF), `${key}: needs the cell parts' floor (PART_FLOOR's highest of CELL_PARTS, ${CELLF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'protx' || sj.needs === Math.max(PROTF, LANGF), `${key}: needs the protein parts' floor (PART_FLOOR's highest of PROT_PARTS, ${PROTF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'bodyx' || sj.needs === Math.max(BODYF, LANGF), `${key}: needs the body parts' floor (PART_FLOOR's highest of BODY_PARTS, ${BODYF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'zoomx' || sj.needs === Math.max(ZOOMF, LANGF), `${key}: needs the zoom parts' floor (PART_FLOOR's highest of ZOOM_PARTS, ${ZOOMF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'datax' || sj.needs === Math.max(DATAF, LANGF), `${key}: needs the data parts' floor (PART_FLOOR's highest of DATA_PARTS, ${DATAF}; T1's words parts, ${LANGF}, where higher)`, sj.needs);
  ok(key !== 'trialn' || sj.title === 'Trial network', `${key}: --title is story.json's title`, sj.title);
  for (const f of ['README.md', 'src/README.md', 'src/build.mjs', 'src/timeline.json', 'src/engine/e3_story.js', 'src/engine/e4_explore.js', 'src/sets/data.js', `src/sets/${set}.js`, 'src/test-data.mjs', 'main.js'])
    ok(fs.existsSync(path.join(pkg, f)), `${key}: ${f} is there`);
  // (as written, a new story's engine files are its template's, the //#extend ones among them; its author adds to them from
  // here on: tools/engine/test-extend.mjs holds what a story extends to what it needs)
  const tplE = path.join(here, ['template', ...extra.filter(a => a !== '--set' && a !== '--title' && a.startsWith('--')).map(a => a.slice(2))].join('-'), 'engine'), engOf = d => fs.readdirSync(d).sort().map(f => `${f}${/^\/\/#extend.*/.exec(fs.readFileSync(path.join(d, f), 'utf8')) || ''}`).join(' ');
  ok(engOf(path.join(src, 'engine')) === engOf(tplE), `${key}: its engine files are its template's, extended alike`, `${engOf(path.join(src, 'engine'))} (template: ${engOf(tplE)})`);
  ok(!fs.existsSync(path.join(src, 'sets', gone + '.js')) && !fs.existsSync(path.join(src, 'minis.js')), `${key}: no example set (sets/${gone}.js) and no minis.js left to delete`);
  // (S1: "cell" is also the cell story's subject, in its words and comments: only where the code names the set)
  const goneRe = key === 'cellx' ? /'cell'|"cell"|\bcell_|SETS\.cell\b|sets\/cell\.js|\{ cell: \{|scene\.cell\b|YOURKEY/
    : key === 'protx' ? /'prot'|"prot"|\bprot_|SETS\.prot\b|sets\/prot\.js|\{ prot: \{|scene\.prot\b|YOURKEY/
    : key === 'bodyx' ? /'body'|"body"|\bbody_|SETS\.body\b|sets\/body\.js|\{ body: \{|scene\.body\b|YOURKEY/
    : key === 'zoomx' ? /'zoom'|"zoom"|\bzoom_|SETS\.zoom\b|sets\/zoom\.js|\{ zoom: \{|scene\.zoom\b|YOURKEY/
    : key === 'datax' ? /'island'|"island"|\bisland_|SETS\.island\b|sets\/island\.js|\{ island: \{|scene\.island\b|YOURKEY/ : new RegExp(`\\b${gone}\\b|\\b${gone}_|YOURKEY`);
  const left = textOf(src).filter(([, t]) => goneRe.test(t)).map(([f]) => f);
  ok(!left.length, `${key}: the template's set's name (${gone}) and YOURKEY gone from every source`, left.join(' '));
  const T = f => fs.readFileSync(path.join(src, f), 'utf8');
  const M = fs.existsSync(path.join(pkg, 'main.js')) ? fs.readFileSync(path.join(pkg, 'main.js'), 'utf8') : '';
  ok(new RegExp(`^const SETS = \\['data', '${set}'\\];$`, 'm').test(T('build.mjs')) && new RegExp(`^const SET_ORDER = \\['${set}'\\];$`, 'm').test(M) && !/^const SET_ORDER/m.test(T('engine/e3_story.js'))
    && new RegExp(`^SETS\\.${set} = `, 'm').test(T(`sets/${set}.js`)) && new RegExp(`\\['${set}', `).test(T('engine/e4_explore.js')) && new RegExp(`"set": "${set}"`).test(T('timeline.json')),
  `${key}: the set ${set} in build.mjs's SETS, the SET_ORDER the build writes from it (main.js), SETS.${set}, SCENES and the timeline`);
  ok(new RegExp(`^const ${data} = \\(\\(\\) => \\{$`, 'm').test(T('sets/data.js')) && new RegExp(`^if \\(typeof module !== 'undefined'\\) module\\.exports = ${data};$`, 'm').test(T('sets/data.js'))
    && new RegExp(`^const FACTS = ${data}\\.facts;$`, 'm').test(T('engine/e3_story.js')) && /\$\{[^}]*FACTS\./.test(T('engine/e3_story.js')), `${key}: the data ${data} with its export line, read as FACTS and quoted in the text`);
  ok(key !== 'globex' || /places: GLOBEX_DATA\.places/.test(T('engine/e2_scene.js')), `${key}: the globe's places are the data's`);
  // (V3) the network story: its options NET the data's recipe, its set on netSet and netPrep, main.js taking the network's
  // parts and the Network tab (PANES' function netRows), the set's params renamed in XDEF's sliders and STEP
  if (key === 'netx') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
    ok(/^const NET = \{ gen: NETX_DATA\.gen,/m.test(T('engine/e2_scene.js')) && /^SETS\.web = K => netSet\(K, NET, 'web'\);$/m.test(T('sets/web.js')) && /^SETS\.web\.prep = \(\) => netPrep\(NET\);/m.test(T('sets/web.js')),
      `${key}: NET the data's recipe, SETS.web on netSet and netPrep`);
    const miss = ['netGen', 'NETK', 'NETVS', 'NETD', 'NETV', 'netSet', 'netPrep', 'netRows', 'netPress', 'pickWith~2', 'choosePick~2'].filter(n => !uses.includes(n));
    ok(!miss.length && /network: netRows/.test(T('engine/e4_explore.js')) && /param: 'web_node'/.test(T('engine/e4_explore.js')) && /'web_la', 'web_lb', 'web_sel', 'web_view'/.test(T('engine/e4_explore.js')),
      `${key}: main.js takes the network's parts (netGen, @netset, @netview-pane), PANES.network is netRows, the params renamed (web_node, web_la ...)`, miss.join(' '));
  }
  // (S1) the cell story: its set on cellSet with the data's proteins and moves, main.js taking the cell's parts and the Cell
  // tab (key parts, PANES' function cellRows), the set's params renamed in XDEF's fields, STEP and the timeline
  if (key === 'cellx') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
    ok(/^SETS\.body = K => cellSet\(K, \{ proteins: CELLX_DATA\.proteins, moves: CELLX_DATA\.moves, /m.test(T('sets/body.js')) && /'body'\);$/m.test(T('sets/body.js')),
      `${key}: SETS.body on cellSet, the data's proteins and moves`);
    const miss = ['CELLK', 'BALLD', 'CELLD', 'cellSet', 'cellOk', 'cellOf', 'cellPress', 'cellRows', 'pickWith~3', 'pickPos~3', 'pickText~3', 'choosePick~3'].filter(n => !uses.includes(n));
    const e4 = T('engine/e4_explore.js');
    ok(!miss.length && /\['parts', T\('tab\.parts'\)\]/.test(e4) && /parts: cellRows \}/.test(e4) && /param: v => \(\{ body_iso: CELLK\.ix\(v\) \}\)/.test(e4) && /param: 'body_sel'/.test(e4) && /param: 'body_shell'/.test(e4)
      && /param: 'body_move'/.test(e4) && /new Set\(\['body_iso', 'body_sel'\]\)/.test(e4) && /"body_org"/.test(T('timeline.json')) && /^const NARROW = \{ body: \{/m.test(T('engine/e3_story.js')),
      `${key}: main.js takes the cell's parts (@cell-data, @cell, @cell-pane), the Cell tab keeps its key (parts: cellRows), the params renamed (body_iso, body_sel, body_shell, body_move, body_org; NARROW)`, miss.join(' '));
  }
  // (S2) the protein story: its set on protSet with the data's proteins and crowd, main.js taking the proteins' parts and the
  // Protein tab (PANES' function protRows), the params renamed in XDEF's fields, STEP and the timeline; its structure files
  // copied from packages/ppicell/models/ with their index.json entries, its recipe src/models.json
  if (key === 'protx') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)), e4 = T('engine/e4_explore.js');
    ok(/^const PROT = \{ proteins: PROTX_DATA\.proteins, crowd: PROTX_DATA\.crowd, /m.test(T('sets/mol.js')) && /^SETS\.mol = K => protSet\(K, PROT, 'mol'\);$/m.test(T('sets/mol.js')) && /^SETS\.mol\.prep = ms => protPrep\(PROT, ms\);/m.test(T('sets/mol.js')),
      `${key}: SETS.mol on protSet and protPrep, the data's proteins and crowd`, T('sets/mol.js'));
    const miss = [...PROT_PARTS, 'MOLS', 'molLoad', 'molParse', 'molMaterial', 'molCoarse', 'BALLD', 'MOLC'].filter(n => !uses.includes(n));
    ok(!miss.length && /\['protein', T\('tab\.protein'\)\]/.test(e4) && /protein: protRows \}/.test(e4) && /param: v => protKindP\('mol', v\)/.test(e4) && /param: 'mol_sel'/.test(e4) && /param: 'mol_look'/.test(e4)
      && /mol_one: v \? 1 : 0, mol_open: v \? 0 : 1/.test(e4) && /new Set\(\['mol_kind', 'mol_hero', 'mol_sel', 'mol_chain'\]\)/.test(e4) && /"mol_look"/.test(T('timeline.json')) && /^const NARROW = \{ mol: \{/m.test(T('engine/e3_story.js')),
      `${key}: main.js takes the proteins' parts (@prot-data, @prot, @prot-pane), the Protein tab (protein: protRows), the params renamed (mol_kind, mol_hero, mol_sel, mol_look, mol_one; NARROW)`, miss.join(' '));
    const PM = path.join(ROOT, 'packages', 'ppicell', 'models'), pidx = JSON.parse(fs.readFileSync(path.join(PM, 'index.json'), 'utf8')).models;
    const mine = fs.existsSync(path.join(pkg, 'models', 'index.json')) ? JSON.parse(fs.readFileSync(path.join(pkg, 'models', 'index.json'), 'utf8')).models : [];
    ok(mine.length === 4 && mine.every(m => JSON.stringify(m) === JSON.stringify(pidx.find(q => q.name === m.name)) && fs.readFileSync(path.join(pkg, 'models', m.file)).equals(fs.readFileSync(path.join(PM, m.file))))
      && T('models.json') === fs.readFileSync(path.join(here, 'template-protein', 'models.json'), 'utf8'),
      `${key}: its four structure files and their index.json entries copied from packages/ppicell/models/ byte for byte, src/models.json the template's recipe`, JSON.stringify(mine));
  }
  // (S3) the body story: its set on bodySet and bodyPrep with the data's organs, main.js taking the body's parts and the Body
  // tab (its key organs, PANES' function bodyRows), the set's params renamed in XDEF's fields, STEP and the timeline
  if (key === 'bodyx') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)), e4 = T('engine/e4_explore.js');
    ok(/^const BODY = \{ organs: BODYX_DATA\.organs, /m.test(T('sets/fig.js')) && /^SETS\.fig = K => bodySet\(K, BODY, 'fig'\);$/m.test(T('sets/fig.js')) && /^SETS\.fig\.prep = ms => bodyPrep\(BODY, ms\);/m.test(T('sets/fig.js')),
      `${key}: SETS.fig on bodySet and bodyPrep, the data's organs`, T('sets/fig.js'));
    const miss = BODY_PARTS.filter(n => !uses.includes(n));
    ok(!miss.length && /\['organs', T\('tab\.organs'\)\]/.test(e4) && /organs: bodyRows \}/.test(e4) && /param: v => \(\{ fig_sys: BODYK\.sysIx\(v\) \}\)/.test(e4) && /param: 'fig_sel'/.test(e4) && /param: 'fig_scan'/.test(e4)
      && /param: 'fig_focus'/.test(e4) && /new Set\(\['fig_sys', 'fig_sel'\]\)/.test(e4) && /"fig_org"/.test(T('timeline.json')) && /"fig_pet"/.test(T('timeline.json')) && /^const NARROW = \{ fig: \{/m.test(T('engine/e3_story.js'))
      && /T\('organs\.count', num\(FACTS\.organs\), num\(FACTS\.systems\)\)/.test(T('engine/e3_story.js')),
      `${key}: main.js takes the body's parts (@body-data, @body, @body-pane), the Body tab keeps its key (organs: bodyRows), the params renamed (fig_sys, fig_sel, fig_scan, fig_focus, fig_org, fig_pet; NARROW), FACTS' counted systems quoted`, miss.join(' '));
  }
  // (S4) the zoom story: its set on zoomSet and zoomPrep with its five levels, main.js taking the zoom's parts and every
  // level's, the Zoom tab (scales: zoomRows), the zoom's params renamed in XDEF's fields, STEP and the timeline, the levels'
  // params kept (body_, cell_, prot_, mol_); its structure files copied as the protein story's
  if (key === 'zoomx') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)), e4 = T('engine/e4_explore.js'), zs = T('sets/trip.js');
    ok(/^SETS\.trip = K => zoomSet\(K, ZOOM, 'trip'\);$/m.test(zs) && /^SETS\.trip\.prep = ms => zoomPrep\(ZOOM, ms\);/m.test(zs) && /globeSet\(K, GLOBE, 'earth'\)/.test(zs) && /bodySet\(K, BODY, 'body'\)/.test(zs)
      && /cellSet\(K, CELL, 'cell'\)/.test(zs) && /protSet\(K, PROT, 'prot'\)/.test(zs) && /protSet\(K, MOL, 'mol'\)/.test(zs) && /proteins: ZOOMX_DATA\.proteins/.test(zs),
      `${key}: SETS.trip on zoomSet and zoomPrep, its levels' sets keeping their names (earth, body, cell, prot, mol), the data's lines`, zs);
    const miss = [...ZOOM_PARTS, 'globeSet', 'globePrep', 'BODYK', 'bodySet', 'CELLK', 'cellSet', 'PROTK', 'protSet', 'MOLC', 'BALLD'].filter(n => !uses.includes(n));
    ok(!miss.length && /\['scales', T\('tab\.scales'\)\]/.test(e4) && /scales: zoomRows \}/.test(e4) && /param: 'trip_z'/.test(e4) && /param: v => zoomSelP\(v\)/.test(e4)
      && /new Set\(\['trip_z', 'trip_glide', 'body_sys', 'body_sel'/.test(e4) && /'mol_sel'\]\)/.test(e4) && /"trip_z"/.test(T('timeline.json')) && /"mol_look"/.test(T('timeline.json'))
      && /^const NARROW = \{ trip: \{/m.test(T('engine/e3_story.js')) && /T\('prot\.one', FACTS\.hero, molLong\(\)\)/.test(T('engine/e3_story.js')) && /T\('cell\.size', FACTS\.cell, num\(FACTS\.perMm\), FACTS\.intoName\)/.test(T('engine/e3_story.js')),
      `${key}: main.js takes the zoom's parts (@zoom-data, @zoom, @zoom-pane) and every level's, the Zoom tab (scales: zoomRows), the params renamed (trip_z, trip_glide; NARROW), the levels' kept, the sizes quoted from the levels`, miss.join(' '));
    const mine = fs.existsSync(path.join(pkg, 'models', 'index.json')) ? JSON.parse(fs.readFileSync(path.join(pkg, 'models', 'index.json'), 'utf8')).models : [];
    ok(mine.length === 4 && mine.every(m => fs.existsSync(path.join(pkg, 'models', m.file))) && T('models.json') === fs.readFileSync(path.join(here, 'template-zoom', 'models.json'), 'utf8'),
      `${key}: its four structure files copied from packages/ppicell/models/, src/models.json the template's recipe`, JSON.stringify(mine));
  }
  // (S5) the data story: its pack looked up by DATAK.open, its set drawing each number where it belongs (dataSpots), main.js
  // taking the data's parts and the Sources tab (PANES' sources: dataRows), the set's params renamed in XDEF's fields, STEP
  // and the timeline; its generator copied to src/data/ and current
  if (key === 'datax') {
    const uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)), e4 = T('engine/e4_explore.js');
    ok(/^const LOOK = DATAK\.open\(DATAX_DATA\);$/m.test(T('engine/e3_story.js')) && /^SETS\.map = function \(K\) \{$/m.test(T('sets/map.js')) && /dataSpots\(set, 'map', /.test(T('sets/map.js'))
      && /^SETS\.map\.prep = \(\) => LOOK\.done;$/m.test(T('sets/map.js')), `${key}: LOOK the data's lookup (DATAK.open), SETS.map drawing its numbers with dataSpots, ready once the lookup is`, T('sets/map.js').slice(0, 400));
    const miss = DATA_PARTS.filter(n => !uses.includes(n));
    ok(!miss.length && /\['sources', T\('tab\.sources'\)\]/.test(e4) && /sources: dataRows \}/.test(e4) && /param: 'map_sel'/.test(e4) && /map_month: v - 1/.test(e4) && /param: 'map_year'/.test(e4)
      && /new Set\(\['map_sel'\]\)/.test(e4) && /"map_month"/.test(T('timeline.json')) && /"map_src"/.test(T('timeline.json')) && /^const NARROW = \{ map: \{/m.test(T('engine/e3_story.js')),
      `${key}: main.js takes the data's parts (@data-data, @data, @data-pane), the Sources tab (sources: dataRows), the params renamed (map_sel, map_month, map_year, map_src; NARROW)`, miss.join(' '));
    const g = node([path.join(src, 'data', 'gen_data.mjs'), '--check', '--root', ROOT]);
    ok(g.code === 0 && /DATAX_DATA/.test(T('data/gen_data.mjs')), `${key}: its generator copied to src/data/gen_data.mjs (the data DATAX_DATA), sets/data.js what it writes (--check)`, g.out);
  }
  let b = node([path.join(src, 'build.mjs'), '--root', ROOT, '--check']);
  ok(b.code === 0 && /is up to date/.test(b.out) && /byte for byte/.test(b.out), `${key}: the build's --check passes`, b.out);
  b = node([path.join(src, 'build.mjs'), '--root', ROOT]);
  ok(b.code === 0 && !/needs/.test(b.out), `${key}: a plain build says nothing on needs (new.mjs wrote the floor)`, b.out);
  b = node([path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', R, '--check']);
  ok(b.code === 0, `${key}: the index is current (scan.mjs --root --check)`, b.out);
  // (F6: the narration's timing is the timeline's data from the start, the story's own clock until a voice is written
  // there; the group @story-std reads it, tlNarration, and the build pastes it into TIMELINE)
  {
    const tl = JSON.parse(T('timeline.json')), n = tl.narration || {};
    ok(JSON.stringify(n.sync) === `[[0,0],[${END},${END}]]` && JSON.stringify(n.ends) === '{}' && n.about.includes(`node tools/voice/narrate.mjs ${key} writes`) && !/<key>/.test(T('timeline.json')),
      `${key}: its timeline holds the narration's timing, the story's own clock ([[0, 0], [${END}, ${END}]], no ends), its words naming the story's key`, JSON.stringify(n));
    const tlm = /^const TIMELINE = (\{.*\});$/m.exec(M), uses = [...M.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
    ok(tlm && JSON.stringify(JSON.parse(tlm[1]).narration) === `{"sync":[[0,0],[${END},${END}]],"ends":{}}` && uses.includes('tlNarration') && !uses.includes('NARRATION_SYNC') && !/^const NARRATION_(SYNC|ENDS)/m.test(T('engine/e3_story.js')),
      `${key}: main.js takes tlNarration (the group @story-std) and its TIMELINE holds the narration; e3_story.js no table`);
    // the build refuses a narration whose last pair is not the story's end (the chapters lengthened, the pairs not), and a
    // timeline without one, saying what to write; the file put back as it was
    const file = path.join(src, 'timeline.json'), was = T('timeline.json');
    const longer = JSON.parse(was), LONG = END + 10; longer.chapters[longer.chapters.length - 1].b = LONG;
    fs.writeFileSync(file, JSON.stringify(longer));
    let f = node([path.join(src, 'build.mjs'), '--root', ROOT]);
    ok(f.code !== 0 && new RegExp(`narration\\.sync ends at story ${END} s, the last chapter \\(\\w+\\) at ${LONG} s: the last pair is the story's end \\(with no recording yet, the story's own clock: \\[\\[0, 0\\], \\[${LONG}, ${LONG}\\]\\]`).test(f.out),
      `${key}: the build refuses chapters that end after the narration's last pair, saying the pair to write`, f.out);
    const none = JSON.parse(was); delete none.narration;
    fs.writeFileSync(file, JSON.stringify(none));
    f = node([path.join(src, 'build.mjs'), '--root', ROOT]);
    ok(f.code !== 0 && f.out.includes(`src/timeline.json holds none: write its "narration" between "start" and "ev", "narration": { "sync": [[0, 0], [${END}, ${END}]], "ends": {} }`),
      `${key}: the build refuses a timeline without the narration, saying what to write`, f.out);
    fs.writeFileSync(file, was);
    f = node([path.join(src, 'build.mjs'), '--root', ROOT, '--check']);
    ok(f.code === 0 && T('timeline.json') === was, `${key}: the file put back, the build current again`, f.out);
  }
  b = node([path.join(src, 'test-data.mjs')]);
  ok(b.code === 0 && /^(\d+) of \1 checks passed$/m.test(b.out), `${key}: its own test-data.mjs passes`, b.out);
  // (F8) a network story's test makes the same network in Node (tools/nets/netgen.mjs) and checks madeFacts on it; its
  // words quote a number of the made network, merged into FACTS as buildStory begins
  if (key === 'netx') ok(/^ok {3}the made network has as many nodes as the recipe$/m.test(b.out) && /^ok {3}madeFacts: hubLinks is the most links any node has \(the hub\)$/m.test(b.out)
    && /^ {2}if \(NET\.deg\) Object\.assign\(FACTS, NETX_DATA\.madeFacts\(NET\.deg, NET\.hub\)\);$/m.test(T('engine/e3_story.js')) && /T\('title\.hub', FACTS\.hubLinks\)/.test(T('engine/e3_story.js')),
    `${key}: its test checks the made network's numbers (madeFacts), which e3_story.js merges into FACTS and quotes`, b.out);
  // (S1) a cell story's test reads and places its proteins and makes the cell in Node (tools/engine/cellk.mjs); its words
  // quote the made cell's numbers, merged into FACTS as buildStory begins
  if (key === 'cellx') ok(/^ok {3}the proteins read as the story reads them \(CELLK\.parse\): 26$/m.test(b.out) && /^ok {3}the moves start where their proteins are \(1\)$/m.test(b.out) && /^ok {3}madeFacts: pores counts the nuclear pores of the made cell$/m.test(b.out)
    && /^ {2}Object\.assign\(FACTS, CELLX_DATA\.madeFacts\(CELLK\.model\(\)\)\);$/m.test(T('engine/e3_story.js')) && /num\(FACTS\.pores\)/.test(T('engine/e3_story.js')),
    `${key}: its test reads and places the proteins as the story does and checks the made cell's numbers (madeFacts), which e3_story.js merges into FACTS and quotes`, b.out);
  // (S2) a protein story's test reads its proteins, finds each one's file and credit, and packs the crowd as the story does
  // (tools/engine/protk.mjs)
  if (key === 'protx') ok(/^ok {3}the proteins read as the story reads them \(PROTK\.parse\): 4$/m.test(b.out) && /^ok {3}tub: its credit is its file's$/m.test(b.out)
    && /^ok {3}the crowd: every molecule it wants fits \(600 of 600\)$/m.test(b.out) && /^ok {3}the complex: its structure has the chains the data names \(facts\.chains\)$/m.test(b.out),
    `${key}: its test reads the proteins, finds their files and credits and packs the crowd as the story does (600 of 600)`, b.out);
  // (S3) a body story's test reads its organs as the story does and builds each one's model with its pick spheres
  // (tools/engine/bodyk.mjs)
  if (key === 'bodyx') ok(/^ok {3}the organs read as the story reads them \(BODYK\.parse\): 12$/m.test(b.out) && /^ok {3}heart: its model \(heart\) built, \d+ triangles, \d+ pick spheres$/m.test(b.out)
    && /^ok {3}facts\.selIx, selName and selWhat: the organ brought out, by number, name and what it does$/m.test(b.out) && /^ok {3}the organs' triangles, a pair's two copies counted \(\d+\), within 60,000/m.test(b.out),
    `${key}: its test reads the organs as the story does, builds each model with its pick spheres and checks the quoted numbers`, b.out);
  // (S4) a zoom story's test reads its levels with the data and chains them as the story does (tools/engine/zoomk.mjs), the
  // one protein's unit read off its structure file
  if (key === 'zoomx') ok(/^ok {3}the levels chain \(ZOOMK\.chain\): earth 12,700 km, body 1\.8 m, cell 20 µm, prot 55 nm, mol 4\.6 nm$/m.test(b.out) && /^ok {3}mol: its unit, a function of its made set, worked out here/m.test(b.out)
    && /^ok {3}at most two levels drawn at any view, on a page and in a headset \(ZOOMK\.weights\)$/m.test(b.out) && /^ok {3}the crowd: every molecule it wants fits \(600 of 600\)$/m.test(b.out),
    `${key}: its test chains the five levels as the story does (two drawn at most), works out the one protein's unit and packs the crowd`, b.out);
  // (S5) a data story's test reads every field with its sources as the story does (tools/engine/datak.mjs) and looks the
  // numbers it quotes up again
  if (key === 'datax') ok(/^ok {3}the pack has no fault \(DATAK\.check\)$/m.test(b.out) && /^ok {3}rain: 8 items of 12, from log and chart$/m.test(b.out)
    && /^ok {3}every number shown has its source \(rain, year\)$/m.test(b.out) && /^ok {3}facts\.wettest and wettestName: the gauge with the most rain in the year \(Ridge Top, 1,671\.3 mm\)$/m.test(b.out),
    `${key}: its test reads every field with its sources as the story does and looks the quoted numbers up again`, b.out);
  // (F8) the shared state's shape starts as a draft: a field added under the same COLLAB_V is recorded again, not refused,
  // until the story's first publication seals the record (publish.mjs); the file put back, the build current again
  {
    const e4f = path.join(src, 'engine', 'e4_explore.js'), was = T('engine/e4_explore.js');
    ok(JSON.parse(T('shape.json')).draft === true && JSON.parse(T('shape.json')).v === 1, `${key}: src/shape.json is a draft, v 1`, T('shape.json'));
    fs.writeFileSync(e4f, was.replace(/^const XDEF = \{\n/m, "const XDEF = {\n  zz: { first: 0, kind: 'int' },\n"));
    let f = node([path.join(src, 'build.mjs'), '--root', ROOT]);
    ok(f.code === 0 && /a draft: changed \(field zz \(int\) new\) and recorded again under the same v/.test(f.out) && JSON.parse(T('shape.json')).draft === true,
      `${key}: a field added under the same COLLAB_V while the record is a draft: built, recorded again, the draft kept`, f.out);
    fs.writeFileSync(e4f, was);
    f = node([path.join(src, 'build.mjs'), '--root', ROOT]);
    ok(f.code === 0 && node([path.join(src, 'build.mjs'), '--root', ROOT, '--check']).code === 0, `${key}: the file put back, built and current again`, f.out);
  }
  b = node([path.join(here, 'check.mjs'), pkg]);
  ok(b.code === 0 && /story\.json: kick still says "FILL IN/.test(b.out) && /story\.json: authors still says "FILL IN/.test(b.out), `${key}: check.mjs ok, warning on the fields to fill`, b.out);
  // the refusal of a folder there already, now that there is one
  b = node([NEW, key, '--root', R]);
  ok(b.code === 1 && /is there already/.test(b.out), `${key}: a second new.mjs ${key} refused (the folder is there)`, b.out);
}
// ---- one from the film template: a script, two scenes, one way of the view
{
  const key = 'filmy', r = node([NEW, key, '--film', '--title', 'Some title', '--root', R, '--build']), pkg = path.join(R, 'packages', key), src = path.join(pkg, 'src'), at = f => path.join(src, f);
  ok(r.code === 0 && /story\.json \(needs 408: the lowest/.test(r.out) && /data\/blood\.bin \(from packages\/starter-film\)/.test(r.out) && /packages\/index\.json written/.test(r.out) && /src\/BRIEF\.md, then src\/script\.mjs/.test(r.out), `${key}: written, built and listed (--build), and it says what to write first`, r.out);
  if (has(key)) {
    made.push(key); const T = f => fs.readFileSync(at(f), 'utf8'), sj = JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8')), M = fs.readFileSync(path.join(pkg, 'main.js'), 'utf8'), HAND = ['BRIEF.md', 'README.md', 'script.mjs', 'text.json', 'build.mjs', 'test-data.mjs', 'models/blood.mjs', 'engine/e3_story.js', 'engine/e4_explore.js', 'sets/data.js', 'sets/world.js', 'sets/trip.js', 'sets/look.js', 'sets/cell.js', 'sets/globin.js'];
    ok(sj.key === key && sj.title === 'Some title' && sj.list === 'hidden' && sj.needs === 408, `${key}: story.json's key, title, list and needs`, JSON.stringify(sj));
    const gone = [...HAND, 'voice.json', 'timeline.json', 'sets/way.js', 'engine/e1_head.js'].filter(f => !fs.existsSync(at(f))), left = textOf(src).filter(([, t]) => /YOURKEY|YOURTITLE|starter-film/.test(t)).map(([f]) => f);
    ok(!gone.length && !left.length && T('README.md').includes(`packages/${key}/`), `${key}: every file there, the key and the title put in`, `missing: ${gone.join(' ')}; still the template's: ${left.join(' ')}`);
    const mute = ['script.mjs', 'build.mjs', 'test-data.mjs', 'models/blood.mjs', 'engine/e3_story.js', 'engine/e4_explore.js', 'sets/data.js', 'sets/world.js', 'sets/trip.js', 'sets/look.js', 'sets/cell.js', 'sets/globin.js'].filter(f => !T(f).includes('CHANGE:')); ok(!mute.length, `${key}: every file a maker writes says what to change (CHANGE:)`, mute.join(' '));
    ok(/^\/\/#extend film$/m.test(T('engine/e1_head.js')) && ['wayPath', 'wayRuler', 'wayHand', 'fxLight', 'LOOK', 'storyHTML', 'loadFilm', 'frameSets'].every(n => new RegExp(`^//#use (?:.* )?${n}(?= |$)`, 'm').test(M)), `${key}: main.js takes the film layer's parts, from one line of its own head`);
    ok(fs.readFileSync(path.join(pkg, 'data', 'blood.bin')).equals(fs.readFileSync(path.join(ROOT, 'packages', 'starter-film', 'data', 'blood.bin'))), `${key}: its model file is the starter's`);
    let b = node([at('build.mjs'), '--root', ROOT, '--check']); ok(b.code === 0, `${key}: its build is current`, b.out);
    b = node([at('test-data.mjs')]); ok(b.code === 0 && /^(\d+) of \1 checks passed$/m.test(b.out), `${key}: its own test-data.mjs passes`, b.out);
    b = node([path.join(here, 'check.mjs'), pkg]); ok(b.code === 0 && /story\.json: kick still says "FILL IN/.test(b.out), `${key}: check.mjs ok, warning on the fields to fill`, b.out);
    const starter = path.join(ROOT, 'packages', 'starter-film', 'src'), all = (d, p = '') => fs.readdirSync(path.join(d, p), { withFileTypes: true }).flatMap(e => e.name === 'shots' ? [] : e.isDirectory() ? all(d, p + e.name + '/') : [p + e.name]).filter(f => !/^(program|shape|state-shape)\.json$/.test(f)).sort();
    const off = [...new Set([...all(src), ...all(starter)])].filter(f => { const b = path.join(starter, f); return !fs.existsSync(at(f)) || !fs.existsSync(b) || T(f).split(key).join('starter-film').split('Some title').join('Starter: a film') !== fs.readFileSync(b, 'utf8'); });
    ok(!off.length, 'packages/starter-film/src is what --film writes, file for file', `${off.join(' ')}: change the template (tools/packages/template-film/) and the starter alike`);
  }
}

// ---- a set's name, made from the key, that the template's code also uses as a name (STEP, exploreStep, the step sound):
// no clash, since the set's name is only ever a property, a key, a string or its params' start
{
  const r = node([NEW, 'step', '--root', R, '--build']), src = path.join(R, 'packages', 'step', 'src');
  ok(r.code === 0 && /the set step, the data STEP_DATA/.test(r.out) && /wrote \S*packages\/step\/main\.js/.test(r.out), 'step: a set named step (from the key) written, built and listed', r.out);
  const b = has('step') ? node([path.join(src, 'build.mjs'), '--root', ROOT, '--check']) : { code: -1, out: 'not written' };
  ok(b.code === 0 && /byte for byte/.test(b.out), 'step: its build\'s --check passes', b.out);
  const c = node([path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', R, '--check']);
  ok(c.code === 0, 'step: the index is current (scan.mjs --root --check)', c.out);
}
// ---- (T1) the story's words as data: the template's text.json copied (src/text.json, English only, the set's name put in),
// a second language added (every key's words in it) built, main.js's TEXT holding both; one key without it refused, the
// message naming the key and the language; a T('<key>') the words lack refused; words named nowhere warned by check.mjs;
// the files put back. In the browser (below) the switch on the page's story panel and the headset's panel, each language
// put on and painted (check.mjs --load)
{
  const key = 'duo', r = node([NEW, key, '--root', R, '--build']), src = path.join(R, 'packages', key, 'src'), file = path.join(src, 'text.json');
  ok(r.code === 0 && has(key), `${key}: made from the template and built`, r.out);
  if (has(key)) {
    const T = f => fs.readFileSync(path.join(src, f), 'utf8'), was = T('text.json'), d = JSON.parse(was), build = () => node([path.join(src, 'build.mjs'), '--root', ROOT]);
    ok(JSON.stringify(d.langs) === '["en"]' && Object.keys(d.strings).length > 10 && d.strings['ch.title'] && d.strings['scene.duo'] && !/orb/i.test(was) && /\{lbl\.set\}/.test(T('timeline.json'))
      && /\$\{T\('title\.lede'\)\}/.test(T('engine/e3_story.js')), `${key}: src/text.json English only, the chapters' names (ch.*), the scene's words under the set's name, a label's words by {key}, the panel's words T('<key>')`, was.slice(0, 300));
    const two = JSON.parse(was); two.langs = ['en', 'de'];
    for (const k in two.strings) two.strings[k].de = '[de] ' + two.strings[k].en;
    fs.writeFileSync(file, JSON.stringify(two, null, 2));
    let b = build();
    const tx = /^const TEXT = (\{.*\});$/m.exec(fs.readFileSync(path.join(R, 'packages', key, 'main.js'), 'utf8')), TX = tx ? JSON.parse(tx[1]) : null;
    ok(b.code === 0 && TX && JSON.stringify(TX.langs) === '["en","de"]' && TX.strings['title.lede'].de === '[de] ' + two.strings['title.lede'].en,
      `${key}: a second language (de) builds, main.js's TEXT holding both`, b.out);
    const gap = JSON.parse(JSON.stringify(two)); delete gap.strings['title.lede'].de;
    fs.writeFileSync(file, JSON.stringify(gap, null, 2));
    b = build();
    ok(b.code !== 0 && b.out.includes('"title.lede" has no "de", a language the story lists (langs: en, de): write its words in de'),
      `${key}: a key without the second language refused, naming the key and the language`, b.out);
    fs.writeFileSync(file, JSON.stringify(two, null, 2));
    const e3 = path.join(src, 'engine', 'e3_story.js'), e3was = T('engine/e3_story.js');
    fs.writeFileSync(e3, e3was.replace("${T('grow.spread')}", "${T('grow.spread')} ${T('grow.nowhere')}"));
    b = build();
    ok(b.code !== 0 && b.out.includes('T(\'grow.nowhere\') in the story\'s text: src/text.json has no "grow.nowhere"'), `${key}: a T('<key>') the words lack refused`, b.out);
    fs.writeFileSync(e3, e3was);
    const extra = JSON.parse(JSON.stringify(two)); extra.strings['zz.spare'] = { en: 'spare', de: 'übrig' };
    fs.writeFileSync(file, JSON.stringify(extra, null, 2));
    b = build();
    const c = node([path.join(here, 'check.mjs'), path.join(R, 'packages', key)]);
    ok(b.code === 0 && c.code === 0 && /src\/text\.json has words the story names nowhere: zz\.spare \(/.test(c.out) && !/names nowhere: [^(]*\b(ch|tab|scene|title|grow|lbl|x)\./.test(c.out),
      `${key}: words the story names nowhere warned by check.mjs (and none of the template's)`, c.out);
    fs.writeFileSync(file, JSON.stringify(two, null, 2));
    b = build();
    ok(b.code === 0 && node([path.join(src, 'build.mjs'), '--root', ROOT, '--check']).code === 0, `${key}: in two languages again, built and current`, b.out);
    made.push(key);
  }
}
// (browser) the story loads, plays, explores, and its headset panel paints
if (!process.argv.includes('--no-browser')) {
  for (const key of made) {
    // (V3: a story needing a shell above this one is refused by it: said, not failed; tools/packages/check.mjs --load on a
    // copy whose sw.js says that release meanwhile, or after the release)
    const need = JSON.parse(fs.readFileSync(path.join(R, 'packages', key, 'story.json'), 'utf8')).needs;
    if (shell !== null && need > shell) { console.log(`(${key} needs ${need}, this shell is ${shell}: its check.mjs --load waits for that release)`); continue; }
    const r = node([path.join(here, 'check.mjs'), path.join(R, 'packages', key), '--load'], { timeout: 280000 });
    ok(r.code === 0 && new RegExp(`loaded ${key} on a desktop page: \\d+ s of story, played, explored; the headset's panel painted [2-9]`).test(r.out), `${key} (browser): check.mjs --load passes, the headset's panel painted`, r.out);
    // (T1) the two-language story: the switch on the page and the headset's panel, each language put on and painted; (plan
    // row PL) the returned object's langs hook, which the headset menu's language buttons read, the same and its set both ways
    if (key === 'duo') ok(/the language switch on the page and the headset's panel, en, de, each put on and painted, the langs hook the same and its set both ways/.test(r.out), `${key} (browser): the language switch shows on the page and the headset's panel, de put on and painted; the langs hook gives en and de and its set switches`, r.out);
  }
} else console.log('(--no-browser: check.mjs --load left out)');

summed = true;
if (!bad) fs.rmSync(TMP, { recursive: true, force: true });
console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED (the made-up app kept: ${R})` : `${checks} of ${checks} checks passed (a made-up app in ${R}, removed)`);
process.exit(bad ? 1 : 0);
