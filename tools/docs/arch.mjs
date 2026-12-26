// The architecture page (8 December 2026): architecture.html at the app's root, a regular page of the site beside the app
// (GitHub Pages serves it with the rest of main; the relay names it in APP_FILES and sends it with a policy that allows no
// script, ARCH_HEAD), and its figures as SVG files of their own, docs/architecture/<name>.svg, in the light colours, for
// README.md on GitHub. Not part of the app: not in sw.js's SHELL, so no VERSION bump and no offline copy.
// usage (from anywhere): node tools/docs/arch.mjs [--check]
//   writes the page and the figures from the repository as it is. --check writes nothing and exits 1 when one of them is
//   not what this would write: the page is stale (run it after each release, docs/setup-and-release.md, step 6).
// Every number and list is read, never copied by hand: the release (sw.js VERSION, whatsnew.json's date); the shell's
// files (tools/app-files.mjs, with each one's role; index.html's script tags) and their
// sizes (bytes, and gzip by node:zlib at level 6; KB = 1,000 bytes); the packages (packages/index.json, each story.json);
// what each story's program is made of (its main.js put together with the shared parts as the shell does,
// tools/engine/late.mjs and pack.mjs; the other stories' files its src/program.json says it takes, found in its main.js
// in runs of at least three lines); the framework's features (the parts each src/program.json names, FEATURES); the HOST
// members the shared story code names (tools/engine/e*.js, kit.js); the parts pasted into the studio
// (tools/studio/taken.txt) and into home.js (the //#use lines of tools/home/*.js); what is left (docs/plan.md,
// "Left for later", its bullets; the plan rewritten in place since 14 December 2026, plan row RP). Only the one-line roles of things are text here (TILES, GLOSS, FEATURES; the files' roles are tools/app-files.mjs's).
// The three hand-drawn maps (docs/maps/<name>.svg, 19 December 2026) go in inline, with their style read from
// docs/maps/kit.css and scoped to them, their captions read from docs/maps/README.md and the seams' table from
// docs/maps/seams.json (below, "the hand-drawn maps"); after redrawing a map run node tools/docs/maps.mjs --render, then this.
// The page is static: no script (the relay's policy allows none), its font B612 from fonts/, code in the system's
// monospace, light and dark by the system's setting. The developer logbook is internal and never named here.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { packed, AWAY } from '../engine/pack.mjs';
import { assemble } from '../engine/late.mjs';
import { groupNames } from '../engine/groups.mjs';
import { useFile } from '../engine/story.mjs';
import { swShell, relayFiles, RELAY_DIRS, MODULES, roles } from '../lib/app-files.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const check = process.argv.includes('--check');
const PAGE = 'architecture.html', FIGS = 'docs/architecture';
const R = f => path.join(root, f);
const read = f => fs.readFileSync(R(f), 'utf8');
const bytes = f => fs.statSync(R(f)).size;
const gzip = f => zlib.gzipSync(fs.readFileSync(R(f)), { level: 6 }).length;
const fail = m => { console.log(m); process.exit(1); };
const warn = [];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n3 = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const KB = n => (n < 9950 ? (n / 1000).toFixed(1) : n3(n / 1000)) + ' KB';
const MB = n => (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + ' MB';
const size = n => (n >= 1e6 ? MB(n) : KB(n));
const pct = (a, b) => Math.round(a / b * 100) + '%';
const f1 = n => Math.round(n * 10) / 10;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// (text widths for laying out the figures: B612 at its measured advances, about half an em for lower case, digits and
// capitals wider; a monospace 0.61 em. On a page without B612 (the SVG files on GitHub) the text only gets narrower)
const tw = (s, px, mono = false) => (mono ? String(s).length * 0.61 : [...String(s)].reduce((a, c) => a + (/[0-9]/.test(c) ? 0.63
  : /[A-Z]/.test(c) ? 0.66 : /[a-z]/.test(c) ? 0.55 : c === ' ' ? 0.4 : 0.42), 0)) * px;

// ---- what the repository says
const sw = read('sw.js'), index = read('index.html');
const REL = (() => {
  const v = /const VERSION = 'networks-v(\d+)'/.exec(sw);
  if (!v) fail('sw.js has no VERSION = \'networks-vN\'');
  const w = JSON.parse(read('whatsnew.json')), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w.date || '');
  if (w.version !== `networks-v${v[1]}` || !m) fail(`whatsnew.json names ${w.version} (${w.date}), sw.js networks-v${v[1]}: write the release first (docs/setup-and-release.md, step 5c)`);
  return { n: +v[1], name: `networks-v${v[1]}`, date: `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` };
})();
const strings = t => [...t.replace(/\/\/[^\n]*/g, '').matchAll(/'([^']+)'/g)].map(x => x[1]);
// (17 December 2026: the app's files from tools/app-files.mjs, the one list, which release.mjs --check holds sw.js's SHELL,
// the page's HOST.mods FILES and the relay's lists to)
const SHELL = swShell(root).filter(Boolean);
const APP_FILES = relayFiles();
const APP_DIRS = RELAY_DIRS;
const AT_START = (() => {
  // (three.min.js keeps its plain tag since v364, plan row TJ: the chooser writes another copy before it where developer
  // mode asks for one, and hides it: three-r187.min.js until the flip, three-r128.min.js since, step 10)
  return [...index.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(x => x[1]);
})();
const MODS = MODULES.map(m => ({ name: m.key, file: m.file }));
const INTERNAL = f => /^logbook\./.test(f) || f === PAGE;   // (the relay's own pages, not the app's: the logbook is internal, never named here)

// (--keys a,b,...: the page as it would be with only those packages, the check's second look below)
const KEYS = (i => (i > 0 && process.argv[i + 1] ? new Set(process.argv[i + 1].split(',')) : null))(process.argv.indexOf('--keys'));
// (only with --check: a write would put a page of some stories in the place of the whole one)
if (process.argv.includes('--keys') && !check) { console.error('arch.mjs: --keys works only with --check (a page of some stories is never written)'); process.exit(2); }
const IX = (x => (KEYS ? Object.assign({}, x, { packages: x.packages.filter(p => KEYS.has(p.key)) }) : x))(JSON.parse(read('packages/index.json')));
const PK = IX.packages.map(p => {
  const sj = JSON.parse(read(`packages/${p.key}/story.json`));
  return { key: p.key, title: sj.title, kick: sj.kick, list: sj.list || 'stories', engine: Number.isInteger(sj.engine) && sj.engine >= 1, needs: sj.needs, intro: !!sj.intro };
});
const LISTS = [['stories', 'on the Stories screen'], ['experiments', 'Experiments'], ['hidden', 'hidden']];
const count = l => PK.filter(p => p.list === l).length;
const ENG = packed();
const awayNames = new Set(Object.values(AWAY).flatMap(m => Object.values(m.parts).flat()));
const NPARTS = Object.values(ENG.parts).reduce((a, P) => a + Object.keys(P).length, 0);
const NAREAS = Object.keys(ENG.parts).length;

// each story's program: the whole as the shell puts it together, its own text (main.js without the //#from and //#use
// lines), and of that the other stories' files its build takes (runs of three lines or more of the taken file found in
// main.js; a value read and written anew, as endo's shim of the muscle story's groups, counts as its own)
const B = s => Buffer.byteLength(s, 'utf8');
for (const p of PK) {
  const main = read(`packages/${p.key}/main.js`), rec = JSON.parse(read(`packages/${p.key}/src/program.json`));
  const own = main.replace(/^\/\/#from \S+[ \t]*\n/gm, '').replace(/^\/\/#use .+$/gm, '');
  const full = p.engine ? assemble(main, ENG.parts, ENG.kit, ENG.alias) : main;
  const ln = own.split('\n'), at = new Map(), used = new Set();
  ln.forEach((l, i) => { const t = l.trim(); if (t.length >= 4) { if (!at.has(t)) at.set(t, []); at.get(t).push(i); } });
  let taken = 0;
  p.takes = rec.takes.map(t => { const spec = t.replace(/ \(cut\)$/, ''), u = useFile(spec); return { from: u.key, set: u.set, rel: u.rel, cut: spec !== t }; });
  for (const t of p.takes) {
    const tl = read(t.rel).split('\n').map(l => l.trim());
    for (let i = 0; i < tl.length;) {
      let best = 0, bj = -1;
      for (const j of (at.get(tl[i]) || []).slice(0, 64)) {
        let n = 0;
        while (i + n < tl.length && j + n < ln.length && tl[i + n] === ln[j + n].trim()) n++;
        if (n > best) { best = n; bj = j; }
      }
      if (best >= 3) { for (let k = bj; k < bj + best; k++) if (!used.has(k)) { used.add(k); taken += B(ln[k]) + 1; } i += best; } else i++;
    }
  }
  p.full = B(full); p.shared = p.engine ? B(full) - B(own) : 0; p.taken = taken; p.own = B(own) - taken; p.main = bytes(`packages/${p.key}/main.js`);
  p.defaults = rec.defaults;
  p.parts = Object.fromEntries(Object.entries(rec.parts).map(([a, ns]) => [a, ns.map(n => n.replace(/~\d+$/, ''))]));
  p.timeline = fs.existsSync(R(`packages/${p.key}/src/timeline.json`));
}
const TOT = PK.reduce((a, p) => ({ shared: a.shared + p.shared, taken: a.taken + p.taken, own: a.own + p.own, full: a.full + p.full }), { shared: 0, taken: 0, own: 0, full: 0 });

// the framework's features: a test of a story's program record (its parts by area, names without their ~N) and story.json;
// 1 where it takes the feature, 0.5 where it takes a part of it (the globe's look alone), 0 where not
const has = (p, area, ...ns) => ns.some(n => (p.parts[area] || []).includes(n));
const FEATURES = [
  { id: 'engine', name: 'Put together at opening', how: 'story.json\'s <code>engine</code>: its <code>main.js</code> is joined with the shell\'s <code>engine.js</code> when it opens', test: p => +p.engine },
  { id: 'xr', name: 'Headset parts', how: '<code>@xr-core</code> and the rest of the headset (<code>xrSetup</code>, e5_xr)', test: p => +has(p, 'e5_xr', 'xrSetup') },
  { id: 'panel', name: 'Panel parts', how: '<code>@panel</code>: a headset panel\'s drawing and fades (<code>makePanel</code>, e6_panels)', test: p => +has(p, 'e6_panels', 'makePanel') },
  { id: 'audio', name: 'audioInit', how: 'the narration\'s start, one part (<code>audioInit</code>, e7_app)', test: p => +has(p, 'e7_app', 'audioInit') },
  { id: 'init', name: 'Start and end block', how: '<code>@init</code>, <code>initGo</code>, <code>storyReturn</code> (e7_app)', test: p => +has(p, 'e7_app', 'initStart', 'initKeys', 'initPlay', 'initGo', 'storyReturn') },
  { id: 'chapters', name: 'Chapter block', how: '<code>@chapters</code>: <code>chapterSections</code>, <code>chapterItems</code> (e3_story)', test: p => +has(p, 'e3_story', 'chapterSections', 'chapterItems') },
  { id: 'explore', name: 'Explore helpers', how: '<code>exploreStep</code> and its family (e4_explore)', test: p => +has(p, 'e4_explore', 'exploreStep') },
  { id: 'head', name: 'Default head', how: 'no <code>e1_head.js</code> of its own: <code>tools/engine/defaults/</code>\'s', test: p => +p.defaults.includes('e1_head') },
  { id: 'xrfile', name: 'Default headset file', how: 'no <code>e5_xr.js</code> of its own: <code>tools/engine/defaults/</code>\'s', test: p => +p.defaults.includes('e5_xr') },
  { id: 'panes', name: 'PANES and XDEF', how: 'panes and shared state described once (<code>renderPane</code>, <code>xApply</code>; <code>src/shape.json</code>)', test: p => +(has(p, 'e4_explore', 'renderPane') && has(p, 'e4_explore', 'xApply')) },
  { id: 'globe', name: 'Globe parts', how: '<code>@globe</code>, <code>@globecam</code>, <code>@globe-orbit</code>; a half dot: <code>@globe-look</code> alone, the globe\'s look without its camera', test: p => (has(p, 'e2_scene', 'globeSet', 'globePose') || has(p, 'e3_story', 'globeCam') ? 1 : has(p, 'e2_scene', 'globeOptions') ? 0.5 : 0) },
  { id: 'timeline', name: 'Timeline as data', how: '<code>src/timeline.json</code> (<code>tlBuild</code>, e3_story)', test: p => +has(p, 'e3_story', 'tlBuild') },
  { id: 'maths', name: 'Shared maths', how: '<code>MATHS</code> (e1_head)', test: p => +has(p, 'e1_head', 'MATHS') },
  { id: 'narration', name: 'Narration as data', how: '<code>tlNarration</code> (e3_story)', test: p => +has(p, 'e3_story', 'tlNarration') },
  { id: 'net', name: 'Network kit', how: '<code>NETG</code>, <code>NETK</code>, <code>NETD</code> (e1_head, e2_scene)', test: p => +(has(p, 'e1_head', 'NETG', 'NETK') || has(p, 'e2_scene', 'NETD')) },
  { id: 'draw', name: 'Drawing parts', how: '<code>BALLD</code>, <code>MOLC</code>, <code>LABELD</code>, <code>molCoarse</code>, <code>SLICE</code>', test: p => +(has(p, 'e2_scene', 'BALLD', 'MOLC', 'LABELD', 'molCoarse') || has(p, 'e1_head', 'SLICE')) },
];
for (const p of PK) { p.f = Object.fromEntries(FEATURES.map(f => [f.id, f.test(p)])); p.nf = FEATURES.filter(f => p.f[f.id] > 0).length; }
const COLS = FEATURES.map((f, i) => ({ ...f, i, count: PK.filter(p => p.f[f.id] > 0).length, half: PK.filter(p => p.f[f.id] === 0.5).length }))
  .sort((a, b) => b.count - a.count || a.i - b.i);
const FC = Object.fromEntries(COLS.map(c => [c.id, c.count]));

// who takes whose files: { from, to, set, cut }
const EDGES = PK.flatMap(p => p.takes.map(t => ({ from: t.from, to: p.key, set: t.set, cut: t.cut })));
const TAKERS = PK.filter(p => p.takes.length), PROVIDERS = [...new Set(EDGES.map(e => e.from))];
const FILES_TAKEN = new Set(EDGES.map(e => e.from + '/' + e.set));

// the HOST members the shared story code names
const HOSTUSE = (() => {
  const c = {}, dir = R('tools/engine');
  for (const f of fs.readdirSync(dir).filter(f => /^e\d.*\.js$/.test(f) || f === 'kit.js').sort())
    for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\bHOST\.([A-Za-z_$][\w$]*)/g)) c[m[1]] = (c[m[1]] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
})();
const GLOSS = { room: 'the shared room', xr: 'the headset session', collab: 'room publishing', sfx: 'sound effects', anchor: 'placement', slides: 'the slideshow',
  arrange: 'arrangements', bench: 'the headset bench', home: 'the Stories screen', panels: 'panels mode', extras: 'the extras (spaceships)', menu: 'page cards', audio: 'narration',
  progress: 'the loading card', session: 'VR or AR', picking: 'cards shown', landingVR: 'cards in a headset', focus: 'focus mode', mode: 'VR or AR',
  list: 'the stories', listRev: 'the list changed', go: 'switching story', ended: 'the story\'s end', makeRenderer: 'the one renderer' };

// the parts pasted at build time into the studio and into home.js
const STUDIO_PARTS = read('tools/studio/taken.txt').split('\n').filter(l => l.trim() && !l.startsWith('#')).length;
const HOME_PARTS = (() => {
  const s = new Set();
  for (const f of fs.readdirSync(R('tools/home')).filter(f => f.endsWith('.js')).sort())
    for (const m of read('tools/home/' + f).matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) for (const x of n[0] === '@' ? groupNames(n.slice(1)) : [n]) s.add(x);
  return s.size;
})();
const NARRATION = PK.reduce((a, p) => {
  const d = R(`packages/${p.key}/audio`);
  return a + (fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.mp3')).reduce((b, f) => b + fs.statSync(path.join(d, f)).size, 0) : 0);
}, 0);

// the shell's files by when they load; every file of SHELL in one group (a file this does not know goes to the last, and
// the run says so: give it a role in tools/app-files.mjs)
const ROLE = roles();   // (each file's role is in tools/app-files.mjs)
// (the developer tools, extras/<key>/ with dev: true in extras/index.json since the developer tools as folders, plan row MR,
// row 10: not in SHELL, fetched by name from their folder; each its entry file, its role from its extra.json)
const DEVX = (() => { try { return JSON.parse(fs.readFileSync(R('extras/index.json'), 'utf8')).extras.filter(m => m && m.dev === true && typeof m.entry === 'string' && fs.existsSync(R('extras/' + m.key + '/' + m.entry))); } catch (e) { return []; } })();
for (const m of DEVX) ROLE['extras/' + m.key + '/' + m.entry] = [esc(m.title) + ' (<code>HOST.' + esc(m.global) + '</code>)', 'when asked for (<code>HOST.mods.load</code>), from <code>extras/' + esc(m.key) + '/</code>; offline once fetched'];
const SHELLGROUPS = (() => {
  const seen = new Set(), row = (files, key = files[0]) => { files.forEach(f => seen.add(f)); const r = ROLE[key] || ['', '']; return { label: key.endsWith('/') ? key : files.join(', '), dir: key.endsWith('/'), files, bytes: files.reduce((a, f) => a + bytes(f), 0), gz: files.reduce((a, f) => a + gzip(f), 0), gives: r[0], when: r[1] }; };
  const inShell = f => SHELL.includes(f);
  const icons = SHELL.filter(f => f.startsWith('icons/')), fonts = SHELL.filter(f => f.startsWith('fonts/'));
  const G = [
    { name: 'At start', rows: [row(['index.html']), row(['sw.js']), ...AT_START.filter(inShell).map(f => row([f])), row(['manifest.webmanifest']), row(icons, 'icons/'), row(fonts, 'fonts/')] },
    { name: 'Instead of three.min.js, where developer mode asks', rows: APP_FILES.includes('three-r128.min.js') && fs.existsSync(R('three-r128.min.js')) ? [row(['three-r128.min.js'])] : [] },
    { name: 'Kept for the pages from before the flip', rows: APP_FILES.includes('three-r187.min.js') && fs.existsSync(R('three-r187.min.js')) ? [row(['three-r187.min.js'])] : [] },
    // (the studio's r187 parts: in SHELL since the flip, so in the studio's group below; this group only while one is not)
    { name: 'The studio on r187, where developer mode asks', rows: ['stories/studio-core187.js', 'stories/studio-convert187.js', 'stories/studio-edit187.js'].filter(f => !inShell(f) && fs.existsSync(R(f))).map(f => row([f])) },
    { name: 'When needed, through HOST.mods', rows: MODS.filter(m => inShell(m.file)).map(m => row([m.file])) },
    { name: 'Developer tools, from extras/ when asked for', rows: DEVX.map(m => row(['extras/' + m.key + '/' + m.entry])) },
  ];
  const left = SHELL.filter(f => !seen.has(f));
  G.push({ name: 'When needed, by the shell or shared.js', rows: left.filter(f => f.endsWith('.js') && !f.startsWith('stories/studio')).map(f => row([f])) });
  G.push({ name: 'The studio', rows: left.filter(f => f.startsWith('stories/studio')).map(f => row([f])) });
  G.push({ name: 'Old links', rows: [row(left.filter(f => /^(proteins|spatial)\.html$/.test(f)), 'proteins.html')] });
  const rest = SHELL.filter(f => !seen.has(f));
  if (rest.length) { G.push({ name: 'Not sorted yet', rows: rest.map(f => row([f])) }); warn.push(`SHELL files with no group here: ${rest.join(' ')} (give each a role in tools/app-files.mjs)`); }
  for (const g of G) for (const r of g.rows) if (!r.gives) warn.push(`no role for ${r.label} (tools/app-files.mjs)`);
  for (const g of G) { g.bytes = g.rows.reduce((a, r) => a + r.bytes, 0); g.gz = g.rows.reduce((a, r) => a + r.gz, 0); }
  return G.filter(g => g.rows.length && g.rows.every(r => r.files.length));
})();
const START = SHELLGROUPS[0];
const RELAY_ONLY = APP_FILES.filter(f => !SHELL.includes(f) && f !== 'sw.js' && f !== 'three-r187.min.js' && f !== 'three-r128.min.js' && !INTERNAL(f));   // (the two: their own rows above)

// what is left: the plan's "Left for later", its bullets (docs/plan.md, rewritten in place; the dated plan pages before
// 14 December 2026 are frozen and no longer read)
const LEFT = (() => {
  const f = 'docs/plan.md', t = read(f), m = /^## Left for later\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(t);
  if (!m) fail('docs/plan.md has no "## Left for later" section');
  const items = [];
  for (const l of m[1].split('\n')) { if (/^- /.test(l)) items.push(l.slice(2)); else if (/^ {2}\S/.test(l) && items.length) items[items.length - 1] += ' ' + l.trim(); }
  if (!items.length) fail('docs/plan.md\'s "Left for later" has no bullets');
  return { file: f, items };
})();
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');

// ---- the figures: each { name, w, h, label, body }; the page draws them with its own colours (light or dark), the SVG
// files with the light ones
const LIGHT = '--bg:#f5f7fb;--surface:#ffffff;--fg:#17202e;--muted:#566376;--line:#cdd5e1;--shell:#1466ad;--shell-bg:#e2effb;--story:#a85a04;--story-bg:#fdf0db;'
  + '--studio:#7440ab;--studio-bg:#f1e8fa;--relay:#17755a;--relay-bg:#e0f3ec;--host-bg:#ebeff5;';
const DARK = '--bg:#0f1622;--surface:#172131;--fg:#e6ecf5;--muted:#9aa8bc;--line:#2d3b51;--shell:#6fc2ff;--shell-bg:#13304b;--story:#ffb766;--story-bg:#3b2a13;'
  + '--studio:#c9a0f2;--studio-bg:#2d2142;--relay:#62d4aa;--relay-bg:#113528;--host-bg:#1c2738;';
const FONT = '--font:\'B612\',\'Segoe UI\',\'Helvetica Neue\',Arial,sans-serif;--mono:ui-monospace,\'SF Mono\',Menlo,Consolas,\'DejaVu Sans Mono\',monospace;';
const SVGCSS = `svg text{font-family:var(--font);font-size:12px;fill:var(--fg)}
svg .h{font-size:12px;fill:var(--muted)} svg .th{font-size:14px;font-weight:700} svg .tt{font-size:12.5px;font-weight:700}
svg .m{font-family:var(--mono);font-size:10.5px;fill:var(--muted)} svg .mb{font-family:var(--mono);font-size:11.5px;font-weight:700}
svg .q{fill:var(--muted);font-size:11.5px} svg .lb{font-size:11px;fill:var(--muted)} svg .n{font-size:12px;font-weight:700;fill:var(--shell)}
svg .c-shell{fill:var(--shell)} svg .c-story{fill:var(--story)} svg .c-studio{fill:var(--studio)} svg .c-relay{fill:var(--relay)}
svg .b-shell{fill:var(--shell-bg);stroke:var(--shell)} svg .b-story{fill:var(--story-bg);stroke:var(--story)}
svg .b-studio{fill:var(--studio-bg);stroke:var(--studio)} svg .b-relay{fill:var(--relay-bg);stroke:var(--relay)} svg .b-host{fill:var(--host-bg);stroke:var(--muted)}
svg .tile{fill:var(--surface);stroke:var(--shell);stroke-opacity:.45} svg .chip{fill:var(--surface);stroke:var(--line)}
svg .frame{fill:none;stroke:var(--line);stroke-width:1.5} svg .slot{fill:none;stroke:var(--muted);stroke-dasharray:5 4}
svg .a{fill:none;stroke:currentColor;stroke-width:1.4} svg .ad{fill:none;stroke:currentColor;stroke-width:1.2;stroke-dasharray:4 4;opacity:.7}
svg .s-shared{fill:var(--shell)} svg .s-taken{fill:var(--story-bg);stroke:var(--story);stroke-width:1} svg .s-own{fill:var(--story)}
svg .row{fill:var(--host-bg);opacity:.55} svg .dot{fill:var(--shell)} svg .nodot{fill:none;stroke:var(--line);stroke-width:1.2}
svg .l-stories{fill:var(--story)} svg .l-experiments{fill:var(--story-bg);stroke:var(--story);stroke-width:1.5}
svg .l-hidden{fill:none;stroke:var(--story);stroke-width:1.2;stroke-dasharray:2 2}
svg .node{fill:var(--story-bg);stroke:var(--story)} svg .e{fill:none;stroke:var(--story);stroke-width:1.3;opacity:.75}`;
const marker = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker></defs>`;
const T = (x, y, s, cls = '', more = '') => `<text${cls ? ` class="${cls}"` : ''} x="${f1(x)}" y="${f1(y)}"${more}>${esc(s)}</text>`;
const Rect = (x, y, w, h, cls, rx = 8, more = '') => `<rect class="${cls}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}"${more}/>`;

// 1. what runs on a device, and who provides each part
const TILES = [
  ['Renderer, VR and AR', 'one of each, kept', 'index.html'],
  ['Loading stories', 'open, swap, update', 'index.html · sw.js'],
  ['Stories screens', 'page cards, headset cards', 'home.js'],
  ['Sound', 'narration and effects', 'index.html · sfx.js'],
  ['Menu and settings', 'subtitles, placement', 'index.html'],
  ['Shared rooms', 'circles, people, talk', 'shared.js'],
  ['Story assembly', 'joins parts at opening', 'engine.js · film-layer'],
  ['Occlusion, extras', 'real walls, spaceships', 'occlusion · extras/'],
  ['Developer tools', 'notes, takes, runs, bench', 'extras/ · bench'],
];
function figDevice() {
  const tiles = TILES.map((t, i) => {
    const x = 278 + (i % 3) * 170, y = 96 + Math.floor(i / 3) * 82;
    return Rect(x, y, 162, 72, 'tile', 7) + T(x + 12, y + 22, t[0], 'tt') + T(x + 12, y + 40, t[1], 'q') + T(x + 12, y + 59, t[2], 'm');
  }).join('\n');
  const body = `${marker('ar-device')}
${T(16, 28, 'Where the files come from', 'h')}${T(250, 28, 'On one device: a laptop\'s, phone\'s or headset\'s browser', 'h')}${T(880, 28, 'A server a group hosts', 'h')}
${Rect(16, 48, 180, 218, 'b-host', 10)}${T(30, 72, 'Plain files over HTTPS', 'tt')}${T(30, 90, 'nothing built on a server', 'q')}
${Rect(28, 104, 156, 44, 'chip', 7)}${T(40, 122, 'GitHub Pages', 'tt')}${T(40, 139, 'the main site, main', 'q')}
${Rect(28, 156, 156, 44, 'chip', 7)}${T(40, 174, 'The relay', 'tt')}${T(40, 191, 'the test place, dev', 'q')}
${Rect(28, 208, 156, 44, 'chip', 7)}${T(40, 226, 'Any HTTPS host', 'tt')}${T(40, 243, 'a copy of the folder', 'q')}
<line class="a" x1="196" y1="132" x2="246" y2="132" marker-end="url(#ar-device)"/>${T(221, 124, 'files', 'lb', ' text-anchor="middle"')}
${Rect(250, 40, 556, 588, 'frame', 14)}${Rect(266, 52, 524, 296, 'b-shell', 10)}
${T(280, 78, 'The shell', 'th c-shell')}${T(360, 78, 'loads first, stays for the whole visit · index.html holds HOST', 'q')}
${tiles}
<line class="a" x1="300" y1="350" x2="300" y2="402" marker-end="url(#ar-device)"/>${T(312, 372, 'HOST.start · HOST.go', 'mb')}${T(312, 389, 'loads one into the slot, gives it HOST', 'lb')}
<line class="a" x1="772" y1="402" x2="772" y2="352" marker-end="url(#ar-device)"/>${T(760, 372, 'returns its hooks:', 'lb', ' text-anchor="end"')}${T(760, 389, 'panels, caption, room state', 'lb', ' text-anchor="end"')}
${Rect(266, 404, 524, 212, 'slot', 10)}${T(280, 424, 'The slot: one runs at a time', 'h')}
${Rect(290, 436, 242, 166, 'b-story', 8, ' opacity=".4"')}${Rect(284, 442, 242, 166, 'b-story', 8, ' opacity=".7"')}${Rect(278, 448, 242, 160, 'b-story', 8)}
${T(292, 472, 'A story', 'th c-story')}${T(358, 472, 'packages/<key>/', 'm')}
${T(292, 496, 'its scene, sets and data')}${T(292, 514, 'chapters timed to narration')}${T(292, 532, 'explore mode and its panels')}${T(292, 550, 'a small record for rooms')}
${T(292, 576, `${PK.length} packages: ${count('stories')} on the Stories`, 'q')}${T(292, 593, `screen, ${count('experiments')} Experiments, ${count('hidden')} hidden`, 'q')}
${Rect(548, 448, 230, 160, 'b-studio', 8)}${T(562, 472, 'The studio', 'th c-studio')}${T(648, 472, 'stories/studio.js', 'm')}
${T(562, 496, 'your models, cubes, sounds')}${T(562, 514, 'placed life size in the room')}${T(562, 532, 'editing, converting, saving')}${T(562, 550, 'prefabs from any scene')}
${T(562, 576, 'a page: no chapters, on no', 'q')}${T(562, 593, 'Stories screen; #studio', 'q')}
${Rect(880, 40, 224, 588, 'b-relay', 14)}${T(894, 66, 'The relay', 'th c-relay')}${T(972, 66, 'relay/server.mjs', 'm')}
${Rect(892, 80, 200, 88, 'chip', 8)}${T(904, 100, 'Serves the app', 'tt')}${T(904, 118, 'the test place\'s files,', 'q')}${T(904, 136, 'tagged by content (v295),', 'q')}${T(904, 154, 'and this page', 'q')}
${Rect(892, 182, 200, 124, 'chip', 8)}${T(904, 202, 'Rooms', 'tt')}${T(904, 220, 'a room\'s keys, live: who', 'q')}${T(904, 238, 'stands where, play, jumps,', 'q')}${T(904, 256, 'each story\'s state; everyone', 'q')}${T(904, 274, 'into one story (v321);', 'q')}${T(904, 292, 'peer-to-peer introductions', 'q')}
${Rect(892, 320, 200, 74, 'chip', 8)}${T(904, 340, 'Bench and notes', 'tt')}${T(904, 358, 'headset jobs from the cloud,', 'q')}${T(904, 376, 'the owner\'s logs', 'q')}
${Rect(892, 440, 200, 106, 'chip', 8)}${T(904, 460, 'Scenes', 'tt')}${T(904, 478, 'the studio\'s models,', 'q')}${T(904, 496, 'layouts, uploads and', 'q')}${T(904, 514, 'prefabs (v322), behind', 'q')}${T(904, 532, 'its password', 'q')}
${T(894, 572, 'Node, no packages.', 'q')}${T(894, 590, 'A story plays alone', 'q')}${T(894, 608, 'without a relay.', 'q')}
<line class="a" x1="790" y1="226" x2="888" y2="226" marker-start="url(#ar-device)" marker-end="url(#ar-device)"/>${T(843, 218, 'room keys', 'lb', ' text-anchor="middle"')}
<line class="a" x1="790" y1="340" x2="888" y2="340" marker-start="url(#ar-device)" marker-end="url(#ar-device)"/>${T(843, 332, 'jobs, logs', 'lb', ' text-anchor="middle"')}
<line class="a" x1="778" y1="492" x2="888" y2="492" marker-start="url(#ar-device)" marker-end="url(#ar-device)"/>${T(843, 484, 'scenes', 'lb', ' text-anchor="middle"')}`;
  return { name: 'device', w: 1120, h: 640, body, label: `The shell, loaded first, provides nine things: renderer and VR/AR, loading stories, the Stories screens, sound, the menu and settings, shared rooms, story assembly, occlusion and the extras (spaceships, from extras/), developer tools. Below it a slot runs one story (${PK.length} packages) or the studio. The relay beside it holds rooms, scenes, bench jobs and serves the test place's files.` };
}

// 2. built once, or put together when it opens
function figAssembly() {
  const eng = bytes('engine.js'), land = Object.values(AWAY).map(m => m.file).filter(f => fs.existsSync(R(f)));
  const landB = land.reduce((a, f) => a + bytes(f), 0), mid = 430, right = 800;
  const body = `${marker('ar-assembly')}
${T(16, 26, 'Sources, in tools/ and src/', 'h')}${T(mid, 26, 'Built files, in git and served', 'h')}${T(right, 26, 'On the device', 'h')}
${Rect(16, 44, 270, 92, 'b-host', 10)}${T(30, 68, 'Shared engine parts', 'tt')}${T(30, 86, 'tools/engine/ e1 to e7, kit.js', 'm')}${T(30, 106, 'controllers, panels, timeline, sound', 'q')}${T(30, 124, `${NPARTS} parts in ${NAREAS} files, and the kit`, 'q')}
${Rect(16, 154, 270, 76, 'b-story', 10)}${T(30, 178, 'A story\'s own code', 'tt c-story')}${T(30, 196, 'packages/<key>/src/', 'm')}${T(30, 216, 'plus sets taken from other stories', 'q')}
${Rect(16, 266, 270, 70, 'b-studio', 10)}${T(30, 290, 'The studio\'s source', 'tt c-studio')}${T(30, 308, 'tools/studio/', 'm')}${T(30, 326, 'its own engine files', 'q')}
${Rect(16, 356, 270, 70, 'b-shell', 10)}${T(30, 380, 'The headset Stories screen', 'tt c-shell')}${T(30, 398, 'tools/home/', 'm')}${T(30, 416, 'the shell\'s own cards', 'q')}
<line class="a" x1="286" y1="90" x2="${mid - 4}" y2="90" marker-end="url(#ar-assembly)"/>${T(356, 82, 'pack.mjs', 'm', ' text-anchor="middle"')}
<line class="a" x1="286" y1="192" x2="${mid - 4}" y2="192" marker-end="url(#ar-assembly)"/>${T(356, 184, 'build.mjs', 'm', ' text-anchor="middle"')}
<line class="a" x1="286" y1="301" x2="${mid - 4}" y2="301" marker-end="url(#ar-assembly)"/>${T(356, 293, 'build.mjs', 'm', ' text-anchor="middle"')}
<line class="a" x1="286" y1="391" x2="${mid - 4}" y2="391" marker-end="url(#ar-assembly)"/>${T(356, 383, 'build.mjs', 'm', ' text-anchor="middle"')}
<line class="ad" x1="300" y1="136" x2="300" y2="184"/><line class="ad" x1="300" y1="200" x2="300" y2="297"/>
<line class="ad" x1="314" y1="136" x2="314" y2="184"/><line class="ad" x1="314" y1="200" x2="314" y2="387"/>
${T(324, 250, `parts pasted in at build: studio ${STUDIO_PARTS}, home ${HOME_PARTS}`, 'lb')}
${Rect(mid, 44, 300, 92, 'b-shell', 10)}${T(mid + 14, 68, 'engine.js', 'mb')}${T(mid + 90, 68, `${KB(eng)}, a shell file`, 'q')}${T(mid + 14, 88, 'every part and the kit, packed;', 'q')}${T(mid + 14, 106, land.length ? `${land.join(', ')} (${KB(landB)}) beside it,` : 'a change here is a shell release', 'q')}${T(mid + 14, 124, land.length ? 'only for globe and film stories' : '', 'q')}
${Rect(mid, 154, 300, 76, 'b-story', 10)}${T(mid + 14, 178, 'packages/<key>/main.js', 'mb')}${T(mid + 14, 200, 'its own code only, with //#use lines', 'q')}${T(mid + 14, 218, 'naming the parts it needs', 'q')}
${Rect(mid, 266, 300, 70, 'b-studio', 10)}${T(mid + 14, 290, 'stories/studio.js', 'mb')}${T(mid + 14, 312, 'complete as built, parts inside', 'q')}
${Rect(mid, 356, 300, 70, 'b-shell', 10)}${T(mid + 14, 380, 'home.js', 'mb')}${T(mid + 14, 402, 'complete as built, parts inside', 'q')}
${Rect(right, 60, 312, 150, 'b-story', 10, ' style="stroke-width:2"')}${T(right + 16, 86, 'When a story opens', 'tt')}${T(right + 16, 108, 'HOST.engine.assemble', 'mb')}
${T(right + 16, 130, 'puts each named part in place', 'q')}${T(right + 16, 148, 'of its //#use line, adds the kit,', 'q')}${T(right + 16, 166, 'and runs the whole as one script:', 'q')}${T(right + 16, 184, 'the same program as a full build', 'q')}
<polyline class="a" points="${mid + 300},90 766,90 766,118 ${right - 4},118" marker-end="url(#ar-assembly)"/>
<polyline class="a" points="${mid + 300},192 766,192 766,160 ${right - 4},160" marker-end="url(#ar-assembly)"/>
<line class="a" x1="${mid + 300}" y1="301" x2="${right - 4}" y2="301" marker-end="url(#ar-assembly)"/>${T(right + 6, 306, 'runs as it was built', 'q')}
<line class="a" x1="${mid + 300}" y1="391" x2="${right - 4}" y2="391" marker-end="url(#ar-assembly)"/>${T(right + 6, 396, 'runs as it was built', 'q')}`;
  return { name: 'assembly', w: 1120, h: 446, body, label: 'Engine parts are packed into the shell\'s engine.js. A story is built with its own code only and is joined with those parts on the device when it opens. The studio and the headset Stories screen are built with the parts pasted in.' };
}

// 3. what each story's program is made of
function figStories() {
  const rows = PK.slice().sort((a, b) => b.full - a.full || (a.key < b.key ? -1 : 1));
  const top = 84, rh = 24, x0 = 262, x1 = 1000, max = rows[0].full, sc = v => v / max * (x1 - x0);
  const leg = [['s-shared', `Shared parts from the shell's engine.js (and globe-land.js, film-layer.js): ${MB(TOT.shared)}, ${pct(TOT.shared, TOT.full)}`],
    ['s-taken', `Sets taken from other stories, pasted at build: ${MB(TOT.taken)}, ${pct(TOT.taken, TOT.full)}`],
    ['s-own', `The story's own code and data: ${MB(TOT.own)}, ${pct(TOT.own, TOT.full)}`]];
  let body = leg.map(([c, s], i) => Rect(16, 12 + i * 20, 14, 14, c, 2) + T(38, 24 + i * 20, s)).join('');
  body += T(x1, 64, `the whole program of each, ${MB(TOT.full)} in all`, 'lb', ' text-anchor="end"');
  rows.forEach((p, i) => {
    const y = top + i * rh, a = sc(p.shared), b = sc(p.taken), c = sc(p.own);
    body += `\n<g><title>${esc(`${p.title} (${p.key}): ${KB(p.full)} in all: shared parts ${p.shared ? KB(p.shared) : 'none'}, ${p.taken ? `taken from other stories ${KB(p.taken)}` : 'nothing taken from other stories'}, its own ${KB(p.own)}`)}</title>`
      + (i % 2 ? '' : Rect(8, y, x1 + 104, rh, 'row', 3))
      + T(16, y + 16, p.title) + T(250, y + 16, p.key, 'm', ' text-anchor="end"')
      + Rect(x0, y + 5, a, 14, 's-shared', 0) + (p.taken ? Rect(x0 + a, y + 5, b, 14, 's-taken', 0) : '') + Rect(x0 + a + b, y + 5, c, 14, 's-own', 0)
      + T(x1 + 8, y + 16, KB(p.full), 'q') + '</g>';
  });
  return { name: 'stories', w: 1120, h: top + rows.length * rh + 12, body, label: `What each of the ${PK.length} story programs is made of, largest first: the shared parts from engine.js, the sets taken from other stories, and the story's own code and data, in KB.` };
}

// 4. where the framework stands
function figFramework() {
  const rows = PK.map((p, i) => ({ p, i })).sort((a, b) => b.p.nf - a.p.nf || a.i - b.i).map(r => r.p);
  const LW = 232, CW = 48, x0 = LW + 14, rh = 22, head = 168, ang = 52, cos = Math.cos(ang * Math.PI / 180);
  const cx = k => x0 + k * CW + CW / 2, last = cx(COLS.length) + 8;
  const w = Math.max(1120, Math.ceil(Math.max(...COLS.map((c, k) => cx(k) + 6 + tw(c.name, 12.5) * cos), last + 6 + tw('Taken', 12.5) * cos) + 16));
  let body = COLS.map((c, k) => T(cx(k) + 4, head - 8, c.name, 'tt', ` transform="rotate(-${ang} ${f1(cx(k) + 4)} ${head - 8})"`)).join('')
    + T(last + 4, head - 8, 'Taken', 'tt', ` transform="rotate(-${ang} ${f1(last + 4)} ${head - 8})"`);
  // (the key, in the corner left free by the slanted column names, so the SVG file explains itself on GitHub)
  const dotKey = (x, m, v) => (v === 1 ? `<circle class="dot" cx="${x}" cy="${m}" r="6"/>` : v ? `<circle class="nodot" cx="${x}" cy="${m}" r="6"/><path class="dot" d="M${x} ${m - 6} A6 6 0 0 0 ${x} ${m + 6} Z"/>` : `<circle class="nodot" cx="${x}" cy="${m}" r="3"/>`);
  const key = [...LISTS.map(([l, s]) => [Rect(16, -5, 10, 10, 'l-' + l, 2), `${s} (${count(l)})`]),
    [dotKey(21, 0, 1), 'takes the feature'], ...(COLS.some(c => c.half) ? [[dotKey(21, 0, 0.5), 'the globe\'s look only']] : []),
    [dotKey(21, 0, 0), 'does not take it']];
  body += key.map(([mk, s], i) => `<g transform="translate(0 ${18 + i * 19})">${mk}${T(34, 4, s, 'q')}</g>`).join('')
    + `<text class="q" x="16" y="${22 + key.length * 19}"><tspan class="tt">Taken</tspan>: how many of the ${COLS.length} it takes</text>`;
  rows.forEach((p, i) => {
    const y = head + i * rh, mid = y + rh / 2;
    body += '\n' + (i % 2 ? '' : Rect(8, y, last + 24, rh, 'row', 3))
      + Rect(16, mid - 5, 10, 10, 'l-' + p.list, 2) + T(34, mid + 4, p.title) + T(LW, mid + 4, p.key, 'm', ' text-anchor="end"')
      + COLS.map((c, k) => {
        const v = p.f[c.id], x = cx(k);
        return dotKey(x, mid, v);
      }).join('') + T(last, mid + 4, p.nf, 'n', ' text-anchor="middle"');
  });
  const yc = head + rows.length * rh + 22;
  body += `\n<line x1="8" y1="${yc - 16}" x2="${last + 32}" y2="${yc - 16}" style="stroke:var(--line)"/>` + T(34, yc, `stories taking it, of ${PK.length}`, 'q')
    + COLS.map((c, k) => T(cx(k), yc, c.count, 'n', ' text-anchor="middle"')).join('');
  return { name: 'framework', w, h: yc + 12, body, label: `A grid of the ${PK.length} story packages against ${COLS.length} features of the shared framework: a filled dot where a story takes one, the count under each column.` };
}

// 5. who takes whose sets: a layered drawing, left to right (a story in the first column takes nothing from the others;
// each other one stands right of every story it takes from), long arrows through gaps kept for them, the order in each
// column by the mean place of its neighbours (a few sweeps), every step deterministic
function figUses() {
  const keys = [...new Set(EDGES.flatMap(e => [e.from, e.to]))], meta = Object.fromEntries(PK.map(p => [p.key, p]));
  const pairs = [...new Set(EDGES.map(e => e.from + '>' + e.to))].map(s => s.split('>'));
  const L = {}, layer = k => (L[k] !== undefined ? L[k] : (L[k] = Math.max(0, ...pairs.filter(([, t]) => t === k).map(([f]) => layer(f) + 1))));
  keys.forEach(layer);
  const NL = Math.max(...Object.values(L)) + 1, W = 1120, NW = 214, step = (W - 32 - NW) / Math.max(1, NL - 1);
  const items = [], cols = Array.from({ length: NL }, () => []), links = [];
  const gives = k => [...new Set(EDGES.filter(e => e.from === k).map(e => e.set.replace(/\.json$/, '')))];
  const wrap = (s, px, max) => { const out = []; let cur = ''; for (const w of s.split(' ')) { if (cur && tw(cur + ' ' + w, px) > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) out.push(cur); return out; };
  for (const k of keys.slice().sort()) {
    const g = gives(k), nt = new Set(EDGES.filter(e => e.to === k).map(e => e.from + '/' + e.set)).size;
    const lines = g.length ? wrap('gives ' + g.join(', '), 11.5, NW - 24) : [];
    const it = { k, kind: 'node', layer: L[k], h: 44 + lines.length * 16 + (lines.length ? 4 : 0), lines, sub: k + (nt ? ` · takes ${plural(nt, 'file')}` : '') };
    items.push(it); cols[it.layer].push(it);
  }
  const byKey = Object.fromEntries(items.map(it => [it.k, it]));
  for (const [f, t] of pairs.sort()) {
    let prev = byKey[f]; const path = [prev];
    for (let l = L[f] + 1; l < L[t]; l++) { const d = { k: `${f}>${t}@${l}`, kind: 'dummy', layer: l, h: 12 }; items.push(d); cols[l].push(d); path.push(d); prev = d; }
    path.push(byKey[t]); links.push({ f, t, path });
  }
  const up = new Map(items.map(it => [it, []])), down = new Map(items.map(it => [it, []]));
  for (const { path } of links) for (let i = 1; i < path.length; i++) { down.get(path[i - 1]).push(path[i]); up.get(path[i]).push(path[i - 1]); }
  const pos = () => { const P = new Map(); cols.forEach(c => c.forEach((it, i) => P.set(it, i / Math.max(1, c.length - 1)))); return P; };
  // (the crossings of the order as it stands, between each pair of neighbouring columns; the best order seen is kept)
  const crossings = () => {
    let c = 0;
    for (let l = 0; l < NL - 1; l++) {
      const ix = new Map(); cols[l].forEach((it, i) => ix.set(it, i)); cols[l + 1].forEach((it, i) => ix.set(it, i));
      const S = cols[l].flatMap(it => down.get(it).map(d => [ix.get(it), ix.get(d)]));
      for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) if ((S[i][0] - S[j][0]) * (S[i][1] - S[j][1]) < 0) c++;
    }
    return c;
  };
  cols[0].sort((a, b) => down.get(b).length - down.get(a).length || (a.k < b.k ? -1 : 1));
  const mean = (n, P, it) => (n.length ? n.reduce((a, x) => a + P.get(x), 0) / n.length : P.get(it));
  let best = cols.map(c => c.slice()), bestX = Infinity;
  for (let s = 0; s < 8; s++) {
    for (let l = 1; l < NL; l++) { const P = pos(); cols[l].sort((a, b) => mean(up.get(a), P, a) - mean(up.get(b), P, b)); }
    for (let l = NL - 2; l >= 0; l--) { const P = pos(); cols[l].sort((a, b) => mean(down.get(a), P, a) - mean(down.get(b), P, b)); }
    // (then neighbours swapped wherever that crosses less)
    for (let again = true, n = 0; again && n < 20; n++) {
      again = false;
      for (const c of cols) for (let i = 0; i + 1 < c.length; i++) { const x0 = crossings(); [c[i], c[i + 1]] = [c[i + 1], c[i]]; if (crossings() < x0) again = true; else [c[i], c[i + 1]] = [c[i + 1], c[i]]; }
    }
    const x = crossings();
    if (x < bestX) { bestX = x; best = cols.map(c => c.slice()); }
  }
  best.forEach((c, l) => { cols[l] = c; });
  // (heights: each column in its order, every box as near the mean height of its neighbours as the gaps allow (the least
  // squares under the order, by pooling neighbours that press on each other), a few rounds, then all moved down to the top)
  const gap = (a, b) => (a.kind === 'node' && b.kind === 'node' ? 18 : 8), top = 34;
  const cy = it => it.y + it.h / 2;
  cols.forEach((c, l) => { let y = 0; c.forEach((it, i) => { if (i) y += gap(c[i - 1], it); it.x = 16 + l * step; it.y = y; y += it.h; }); });
  const settle = c => {
    const off = []; let o = 0;
    c.forEach((it, i) => { if (i) o += c[i - 1].h + gap(c[i - 1], it); off.push(o); });
    const want = c.map((it, i) => { const n = up.get(it).concat(down.get(it)); return (n.length ? n.reduce((a, x) => a + cy(x), 0) / n.length : cy(it)) - it.h / 2 - off[i]; });
    const blocks = [];
    for (const w of want) { blocks.push({ v: w, n: 1 }); while (blocks.length > 1 && blocks[blocks.length - 2].v > blocks[blocks.length - 1].v) { const b = blocks.pop(), a = blocks[blocks.length - 1]; a.v = (a.v * a.n + b.v * b.n) / (a.n + b.n); a.n += b.n; } }
    let i = 0; for (const b of blocks) for (let k = 0; k < b.n; k++, i++) c[i].y = b.v + off[i];
  };
  for (let s = 0; s < 12; s++) { for (let l = 0; l < NL; l++) settle(cols[l]); for (let l = NL - 1; l >= 0; l--) settle(cols[l]); }
  const minY = Math.min(...items.map(it => it.y)), H = Math.max(...items.map(it => it.y + it.h)) - minY;
  items.forEach(it => { it.y = f1(it.y - minY + top); });
  // (ports: a node's arrows leave its right side and reach its left side spread over its height, in the order of the
  // other ends, so that they do not cross at the box)
  const port = (it, list, side) => { const o = list.slice().sort((a, b) => cy(a) - cy(b)); return x => (it.kind === 'dummy' ? cy(it) : it.y + 12 + (it.h - 24) * (o.length < 2 ? 0.5 : o.indexOf(x) / (o.length - 1))); };
  const out = new Map(items.map(it => [it, port(it, down.get(it))])), inn = new Map(items.map(it => [it, port(it, up.get(it))]));
  const C = (ax, ay, bx, by) => { const d = (bx - ax) / 2; return ` C${f1(ax + d)} ${f1(ay)} ${f1(bx - d)} ${f1(by)} ${f1(bx)} ${f1(by)}`; };
  let body = marker('ar-uses');
  for (let l = 0; l < NL; l++) body += T(16 + l * step, 20, l === 0 ? 'Takes from none of these' : 'Takes from columns to the left', 'h');
  for (const { f, t, path } of links) {
    let d = '', x = 0, y = 0;
    path.forEach((it, i) => {
      if (i === 0) { x = it.x + NW; y = out.get(it)(path[1]); d = `M${f1(x)} ${f1(y)}`; return; }
      const ex = it.kind === 'dummy' ? it.x : it.x - 3, ey = inn.get(it)(path[i - 1]);
      d += C(x, y, ex, ey);
      if (it.kind === 'dummy') { d += ` L${f1(it.x + NW)} ${f1(ey)}`; x = it.x + NW; y = ey; }
    });
    const sets = EDGES.filter(e => e.from === f && e.to === t).map(e => e.set + (e.cut ? ' (part)' : ''));
    body += `\n<path class="e" d="${d}" marker-end="url(#ar-uses)"><title>${esc(`${f} to ${t}: ${sets.join(', ')}`)}</title></path>`;
  }
  for (const it of items.filter(i => i.kind === 'node')) {
    const p = meta[it.k];
    body += `\n<g><title>${esc(`${p.title} (${p.key})`)}</title>` + Rect(it.x, it.y, NW, it.h, 'node', 8) + T(it.x + 12, it.y + 20, p.title, 'tt c-story') + T(it.x + 12, it.y + 36, it.sub, 'm')
      + it.lines.map((s, i) => T(it.x + 12, it.y + 54 + i * 16, s, 'q')).join('') + '</g>';
  }
  return { name: 'uses', w: W, h: top + H + 16, body, label: `Which stories take which other stories' set files: ${TAKERS.length} stories take ${FILES_TAKEN.size} files of ${PROVIDERS.length} others, an arrow from the owner to each that takes one.` };
}

const FIG = [figDevice(), figAssembly(), figStories(), figFramework(), figUses()];
const FIGBY = Object.fromEntries(FIG.map(f => [f.name, f]));
const inline = f => `<svg viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(f.label)}">\n${f.body}\n</svg>`;
const standalone = f => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.w} ${f.h}" width="${f.w}" height="${f.h}" role="img" aria-label="${esc(f.label)}">
<!-- Written by node tools/docs/arch.mjs from the repository at ${REL.name} (${REL.date}): do not edit by hand. The figure of ${PAGE}, in its light colours. -->
<title>${esc(f.label)}</title>
<style>:root{${LIGHT}${FONT}color:var(--fg)}
${SVGCSS}</style>
<rect x="0" y="0" width="${f.w}" height="${f.h}" style="fill:var(--surface)"/>
${f.body}
</svg>
`;
const figure = (f, caption) => `  <figure>
    <div class="scroll">${inline(f)}</div>
    <div class="hint">Scroll the picture sideways to see all of it.</div>
    <figcaption>${caption}</figcaption>
  </figure>`;

// ---- the hand-drawn maps (docs/maps/, 19 December 2026; docs/maps/README.md): each inline as its svg file holds it, so
// sharp at any width and light or dark with the page. Their one style, docs/maps/kit.css, is read and scoped to svg.map
// (its :root tokens declared on svg.map, its dark set under the page's own prefers-color-scheme query, its data-theme
// form left out: this page has no switch), and the page's own figure rules skip svg.map, so neither style reaches the
// other. Each map's ids get its name in front (three maps on one page). Its caption is the last paragraph of its section
// in docs/maps/README.md, the one place it is written; the seams' rows are docs/maps/seams.json.
const MAPS = 'docs/maps';
const MAP_PLACED = ['overview', 'story', 'studio'];   // (where each stands: the page below)
const KIT = (() => {
  const src = read(`${MAPS}/kit.css`).replace(/\/\*[\s\S]*?\*\//g, ''), out = [];
  const decls = b => b.trim().replace(/\s+/g, ' ');
  const scope = (sel, dark) => {
    const s = sel.trim().replace(/\s+/g, ' ');
    if (s === ':root' || (dark && s === ':root:not([data-theme="light"])')) return 'svg.map';
    if (s === ':root[data-theme="dark"]') return null;
    if (s.split(',').every(x => /^svg\.map(?![\w-])/.test(x.trim()))) return s;
    fail(`${MAPS}/kit.css: the rule "${s}" cannot be scoped to the maps (each rule starts svg.map, or is the kit's :root tokens): change kit.css or tools/docs/arch.mjs`);
  };
  const rules = (text, dark) => {
    const r = [];
    for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const s = scope(m[1], dark); if (s) r.push(`${s} { ${decls(m[2])} }`); }
    if (text.replace(/([^{}]+)\{([^{}]*)\}/g, '').trim()) fail(`${MAPS}/kit.css: text outside a rule this tool cannot read`);
    return r;
  };
  let i = 0;
  for (const m of src.matchAll(/@media([^{]*)\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)) {
    out.push(...rules(src.slice(i, m.index), false));
    if (m[1].trim() !== '(prefers-color-scheme: dark)') fail(`${MAPS}/kit.css: @media${m[1]} is not the page's dark query`);
    out.push(`@media (prefers-color-scheme: dark) { ${rules(m[2], true).join(' ')} }`);
    i = m.index + m[0].length;
  }
  out.push(...rules(src.slice(i), false));
  return out.join('\n');
})();
const README_MAPS = read(`${MAPS}/README.md`);
const MAPBY = Object.fromEntries(fs.readdirSync(R(MAPS)).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4)).sort().map(name => {
  if (!MAP_PLACED.includes(name)) fail(`${MAPS}/${name}.svg has no place on ${PAGE}: give it one in tools/docs/arch.mjs (MAP_PLACED and the page)`);
  let s = read(`${MAPS}/${name}.svg`).replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*\n/gm, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  if (!/^<svg class="map" /.test(s) || /\shref=|<script|<style|<foreignObject/i.test(s)) fail(`${MAPS}/${name}.svg: not a map as docs/maps/README.md draws one (run node tools/docs/maps.mjs --check)`);
  for (const id of [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])) s = s.split(`id="${id}"`).join(`id="${name}-${id}"`).split(`url(#${id})`).join(`url(#${name}-${id})`);
  s = s.replace('<svg class="map" ', `<svg class="map" data-map="${name}" `);
  const title = (/<text class="h"[^>]*>([^<]*)<\/text>/.exec(s) || [])[1];
  const sec = README_MAPS.split(/^## /m).find(x => x.includes(`](${name}.png)`));
  const paras = sec ? sec.trim().split(/\n\s*\n/) : [];
  if (paras.length !== 4 || paras[1].trim() !== `![${paras[0].trim()}](${name}.png)` || !paras[2].startsWith('What it is for:'))
    fail(`${MAPS}/README.md: the section of ${name} must be its heading, its picture, "What it is for: ..." and the caption, one paragraph each`);
  if (paras[0].trim() !== title) fail(`${MAPS}/README.md calls ${name} "${paras[0].trim()}", the map's own title is "${title}"`);
  const caption = paras[3].replace(/\s+/g, ' ').trim();
  if (/\d/.test(caption)) fail(`${MAPS}/README.md: the caption of ${name} holds a number, which nothing checks there: say it in words (the map's numbers are its facts)`);
  return [name, { svg: s, title, caption }];
}));
for (const n of MAP_PLACED) if (!MAPBY[n]) fail(`${MAPS}/${n}.svg is missing (${PAGE} places it)`);
const mapFigure = name => `  <figure>
    <div class="mapwrap">${MAPBY[name].svg}</div>
    <div class="hint">Scroll the map sideways to see all of it.</div>
    <figcaption>${md(MAPBY[name].caption)}</figcaption>
  </figure>`;
const SEAMS = JSON.parse(read(`${MAPS}/seams.json`)).rows.map((r, i) => {
  for (const k of ['seam', 'crosses', 'guard']) if (typeof r[k] !== 'string' || !r[k] || /\d/.test(r[k])) fail(`${MAPS}/seams.json, row ${i + 1}: its ${k} must be words, without numbers (counts go stale here)`);
  for (const [f] of r.tools) if (!fs.existsSync(R(f))) fail(`${MAPS}/seams.json, row ${i + 1} (${r.seam}): ${f} does not exist`);
  return `        <tr><th>${esc(r.seam)}</th><td>${esc(r.crosses)}</td><td>${esc(r.guard)}<br><span class="when">${r.tools.map(([f, a]) => `<code>${esc((f + ' ' + a).trim())}</code>`).join(', ')}</span></td></tr>`;
}).join('\n');

// ---- the page
const eng = bytes('engine.js'), engGz = gzip('engine.js'), landF = Object.values(AWAY).map(m => m.file);
const globeStories = PK.filter(p => p.f.globe > 0).map(p => p.title);
const studioFiles = SHELL.filter(f => f.startsWith('stories/studio'));
const vendored = ['three.min.js', 'peerjs.min.js'].filter(f => SHELL.includes(f)), r128 = APP_FILES.includes('three-r128.min.js') && fs.existsSync(R('three-r128.min.js'));
const shellJs = SHELL.filter(f => f.endsWith('.js') && !vendored.includes(f) && !studioFiles.includes(f)).concat(['sw.js', 'index.html']).map(f => [f.replace(/^stories\//, ''), bytes(f)]).sort((a, b) => b[1] - a[1]);
const WEIGHTS = [['The shell', 'var(--shell)', shellJs, `plus ${vendored.map(f => `${f === 'three.min.js' ? 'three.js' : 'PeerJS'} ${MB(bytes(f))}${f === 'three.min.js' && r128 ? ` (r187; r128, where developer mode asks for it, ${MB(bytes('three-r128.min.js'))})` : ''}`).join(' and ')}, vendored`],
  ['The studio', 'var(--studio)', studioFiles.map(f => [f.replace(/^stories\//, ''), bytes(f)]), 'the converter and the editing part only when needed'],
  ['The stories', 'var(--story)', PK.map(p => [p.key, p.main]).sort((a, b) => b[1] - a[1]), `each opened on its own; narration another ${MB(NARRATION)} in all`]];
const wtot = WEIGHTS.map(w => w[2].reduce((a, p) => a + p[1], 0)), wbig = Math.max(...wtot);
const weights = WEIGHTS.map((w, i) => {
  const big = Math.max(...w[2].map(q => q[1]));
  return `    <div class="wrow"><b>${esc(w[0])}</b><div class="strip" style="width:${(wtot[i] / wbig * 100).toFixed(1)}%" title="${MB(wtot[i])}">`
    + w[2].map(p => `<i style="width:${(p[1] / wtot[i] * 100).toFixed(2)}%;background:${w[1]};opacity:${(0.55 + 0.45 * p[1] / big).toFixed(2)}" title="${esc(p[0])}: ${KB(p[1])}"></i>`).join('')
    + `</div><span class="wnote">${MB(wtot[i])} · ${esc(w[3])}</span></div>`;
}).join('\n');
const HOSTTOP = HOSTUSE.slice(0, 16), hmax = HOSTTOP[0][1], HOSTREST = HOSTUSE.slice(16);
const hostBars = HOSTTOP.map(([m, n]) => `        <div class="bar"><span class="n"><code>${esc(m)}</code> ${esc(GLOSS[m] || '')}</span><span class="t"><i style="width:${(n / hmax * 100).toFixed(1)}%;background:var(--shell)"></i></span><span class="v">${n}</span></div>`).join('\n');
const shellTable = SHELLGROUPS.map(g => `        <tr class="grp"><th colspan="4">${esc(g.name)} <span>${size(g.bytes)}, ${size(g.gz)} packed</span></th></tr>\n`
  + g.rows.map(r => `        <tr><th><code>${esc(r.label)}</code>${r.dir ? ` <span>(${plural(r.files.length, 'file')})</span>` : ''}</th><td class="num">${KB(r.bytes)}</td><td class="num">${KB(r.gz)}</td><td>${r.gives}${r.when ? `<br><span class="when">${r.when}</span>` : ''}</td></tr>`).join('\n')).join('\n');
const usesList = PROVIDERS.slice().sort((a, b) => EDGES.filter(e => e.from === b).length - EDGES.filter(e => e.from === a).length || (a < b ? -1 : 1)).map(k => {
  const sets = [...new Set(EDGES.filter(e => e.from === k).map(e => e.set))];
  return `      <li><b>${esc(PK.find(p => p.key === k).title)}</b> (<code>${k}</code>): ` + sets.map(s => `<code>${esc(s)}</code> to ${EDGES.filter(e => e.from === k && e.set === s).map(e => esc(e.to) + (e.cut ? ' (part)' : '')).join(', ')}`).join('; ') + '</li>';
}).join('\n');
const colKey = COLS.map(c => `      <li><b>${esc(c.name)}</b> (${c.count}${c.half ? `, ${c.half} of them a part` : ''}): ${c.how}.</li>`).join('\n');
const relayOnly = RELAY_ONLY.map(f => `<code>${esc(f)}</code>`).join(', ');
const pageText = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Networks app architecture</title>
<!-- Written by node tools/docs/arch.mjs from the repository at ${REL.name} (${REL.date}): do not edit by hand; run it again
     after a release (its --check says when this page is stale). Static: no script, no font from another site. -->
<style>
  /* VOICE: an engineer's map, calm and exact.
     IDEA: a wiring plan: one frame (the shell) with one slot, and the server beside it.
     PICTURE: the device drawing first, then the map of the parts and their seams, the shell's files, how a story is put
       together, what each program is made of, how far each story is on the framework, who takes whose sets, the studio's
       map, then sizes as bars and what is left. The three maps keep their own style (docs/maps/kit.css, scoped to svg.map).
     COLOUR and TYPE: one hue per owner (shell blue, story amber, studio violet, relay green); B612, the app's own font,
       from fonts/; code in the system's monospace.
     LAYOUT: one column to 1100px; wide figures scroll sideways on a phone. */
  @font-face { font-family: 'B612'; font-weight: 400; font-style: normal; font-display: swap; src: url('fonts/B612-Regular.woff2') format('woff2'); }
  @font-face { font-family: 'B612'; font-weight: 700; font-style: normal; font-display: swap; src: url('fonts/B612-Bold.woff2') format('woff2'); }
  :root { color-scheme: light dark; ${LIGHT}${FONT} }
  @media (prefers-color-scheme: dark) { :root { ${DARK} } }
  * { box-sizing: border-box; min-width: 0; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.55 var(--font); overflow-x: clip; padding: 40px max(16px, 4vw) 64px; }
  a { color: var(--shell); }
  .page { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 48px; }
  header, section { display: flex; flex-direction: column; gap: 16px; }
  h1 { font-size: clamp(1.8rem, 4vw, 2.4rem); line-height: 1.1; margin: 0; text-wrap: balance; }
  h2 { font-size: 1.3rem; line-height: 1.25; margin: 0; text-wrap: balance; }
  h3 { font-size: 1rem; margin: 0; }
  p { margin: 0; max-width: 70ch; }
  .lead { font-size: 1.1rem; }
  .kick { color: var(--muted); font-size: .9rem; }
  .top { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: space-between; align-items: baseline; }
  a.open { font-weight: 700; text-decoration: none; border: 1.5px solid var(--shell); border-radius: 6px; padding: 2px 10px; }
  code { font-family: var(--mono); font-size: .86em; background: var(--host-bg); padding: .08em .35em; border-radius: 4px; overflow-wrap: anywhere; }
  .shell { color: var(--shell); } .story { color: var(--story); } .studio { color: var(--studio); } .relay { color: var(--relay); }
  figure { margin: 0; display: flex; flex-direction: column; gap: 10px; }
  .scroll { overflow-x: auto; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 12px; }
  .scroll svg { display: block; width: 100%; min-width: 940px; height: auto; color: var(--fg); }
  figcaption { color: var(--muted); font-size: .92rem; max-width: 80ch; }
  .hint { display: none; color: var(--muted); font-size: .8rem; }
  @media (max-width: 980px) { .hint { display: block; } }
${SVGCSS.replace(/(^|\s)svg (?=[.a-z])/g, '$1svg:not(.map) ').split('\n').map(l => '  ' + l).join('\n')}
  .mapwrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 12px; }
  .mapwrap svg.map { min-width: 900px; }
${KIT.split('\n').map(l => '  ' + l).join('\n')}
  .two { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px 40px; }
  .two > div { display: flex; flex-direction: column; gap: 10px; }
  ul.plain { margin: 0; padding-left: 1.1em; display: flex; flex-direction: column; gap: 6px; max-width: 80ch; }
  ul.facts { margin: 0; padding-left: 1.1em; display: flex; flex-direction: column; gap: 4px; max-width: 86ch; }
  .bars { display: flex; flex-direction: column; gap: 5px; }
  .bar { display: grid; grid-template-columns: minmax(0, 13rem) minmax(0, 1fr) 3rem; gap: 10px; align-items: center; font-size: .88rem; }
  .bar .n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar .t { height: 14px; background: var(--host-bg); border-radius: 3px; overflow: hidden; }
  .bar .t i { display: block; height: 100%; border-radius: 3px; }
  .bar .v { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--muted); }
  .weights { display: flex; flex-direction: column; gap: 12px; }
  .wrow { display: grid; grid-template-columns: 8rem minmax(0, 1fr); gap: 12px; align-items: center; }
  .wrow b { font-size: .95rem; }
  .strip { display: flex; height: 30px; border-radius: 6px; overflow: hidden; background: var(--host-bg); }
  .strip i { display: block; height: 100%; border-right: 2px solid var(--surface); }
  .wnote { grid-column: 2; font-size: .85rem; color: var(--muted); margin-top: -6px; }
  .tablewrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); }
  table { border-collapse: collapse; width: 100%; min-width: 820px; font-size: .92rem; }
  th, td { text-align: left; vertical-align: top; padding: 10px 14px; border-bottom: 1px solid var(--line); }
  thead th { font-size: .85rem; color: var(--muted); font-weight: 400; }
  tbody tr:last-child td, tbody tr:last-child th { border-bottom: 0; }
  tbody th { white-space: nowrap; }
  table.seams tbody th { white-space: normal; width: 24%; } table.seams td:nth-child(2) { width: 40%; }
  tbody th span, .grp span, .when { color: var(--muted); font-weight: 400; font-size: .85rem; }
  tr.grp th { background: var(--host-bg); font-size: .9rem; }
  td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  td ul { margin: 0; padding-left: 1.1em; }
  @media (max-width: 640px) {
    /* (a phone: each row of the two tables stacked, so nothing hides past the right edge) */
    table.owns, table.files { min-width: 0; }
    table.owns thead, table.files thead { display: none; }
    table.owns tr, table.owns th, table.owns td { display: block; }
    table.owns tr, table.files tr { border-bottom: 1px solid var(--line); }
    table.owns tbody tr:last-child, table.files tbody tr:last-child { border-bottom: 0; }
    table.owns th, table.owns td { border-bottom: 0; padding: 4px 14px; }
    table.owns tr { padding: 8px 0; }
    table.owns td[data-l]::before { content: attr(data-l); display: block; font-size: .8rem; color: var(--muted); }
    table.files tr { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; column-gap: 12px; padding: 8px 12px; }
    table.files th, table.files td { display: block; padding: 0; border-bottom: 0; }
    table.files tbody th { white-space: normal; overflow-wrap: anywhere; }
    table.files td:last-child { grid-column: 1 / -1; margin-top: 4px; }
    table.files tr.grp { display: block; background: var(--host-bg); }
    table.files td.num + td.num::after { content: ' packed'; color: var(--muted); font-size: .8rem; }
  }
  footer { color: var(--muted); font-size: .85rem; border-top: 1px solid var(--line); padding-top: 16px; display: flex; flex-direction: column; gap: 8px; }
</style>
</head>
<body>
<div class="page">

<header>
  <div class="kick top"><span>Networks, the app · as of ${REL.name}, ${REL.date}</span><a class="open" href="./">Open the app</a></div>
  <h1>The shell is the app; a story or the studio runs inside it, one at a time</h1>
  <p class="lead">The <b class="shell">shell</b> loads first and stays for the whole visit: it owns the screen, the headset, sound, the Stories screens and shared rooms, and since v276 it puts every story together when it opens. A <b class="story">story</b> is a package that brings its own scene, chapters and explore mode. The <b class="studio">studio</b> runs in the same slot as a story but is a page of your own scenes. The <b class="relay">relay</b> is a small server for rooms and the studio's scenes.</p>
  <ul class="facts">
    <li>The shell: ${SHELL.length + 1} files outside <code>packages/</code>; ${size(START.bytes)} at start (${size(START.gz)} packed), the rest only when needed.</li>
    <li>${PK.length} packages: ${count('stories')} on the Stories screen, ${count('experiments')} Experiments, ${count('hidden')} hidden. ${FC.engine === PK.length ? 'Every one is' : `${FC.engine} are`} put together when it opens, from its own <code>main.js</code> and the shell's <code>engine.js</code> (${KB(eng)}, ${KB(engGz)} packed: ${NPARTS - awayNames.size} shared parts and the kit).</li>
    <li>Of the text the ${PK.length} programs run, ${pct(TOT.shared, TOT.full)} is shared parts, ${pct(TOT.taken, TOT.full)} sets taken from other stories and ${pct(TOT.own, TOT.full)} each story's own code and data.</li>
    <li>${FC.xr === PK.length && FC.panel === PK.length ? 'Every story takes' : 'Most stories take'} the shared headset and panel parts, ${FC.audio} the narration's start, ${FC.init} the start and end block and ${FC.chapters} the chapter block; ${FC.panes} describe their panes and room state once, ${FC.timeline} keep their timeline as data and ${FC.narration} its narration's timing.</li>
    <li>${TAKERS.length} stories take ${FILES_TAKEN.size} set files of ${PROVIDERS.length} others, pasted in when they are built.</li>
  </ul>
</header>

<section>
  <h2>What runs on a device, and who provides each part</h2>
${figure(FIGBY.device, 'The shell keeps the one renderer and any VR or AR session; a story change keeps the headset session. Since v294 a shared room also uses the shell\'s own Stories screen, with no story loaded until someone walks into a circle; since v321 developer mode can put every headset in a room into one story, held there until released.')}
</section>

<section>
  <h2>Who owns what</h2>
  <div class="tablewrap">
    <table class="owns">
      <thead><tr><th>Part</th><th>Files</th><th>Provides</th><th>Never does</th></tr></thead>
      <tbody>
        <tr>
          <th class="shell">The shell</th>
          <td data-l="Files"><code>index.html</code> ${KB(bytes('index.html'))}, <code>shared.js</code> ${MB(bytes('shared.js'))}, <code>engine.js</code> ${KB(eng)}${landF.length ? ` (and ${landF.map(f => `<code>${f}</code> ${KB(bytes(f))}`).join(', ')} for the globe and the film stories)` : ''}, <code>home.js</code> ${KB(bytes('home.js'))}, <code>sfx.js</code>, <code>sw.js</code>; when needed: ${MODS.filter(m => !['engine.js', ...landF].includes(m.file)).map(m => `<code>${m.file}</code>`).join(', ')}, and the files <code>shared.js</code> loads for rooms.</td>
          <td data-l="Provides"><ul>
            <li>The one renderer, the VR or AR session, placement and anchors.</li>
            <li>Loading, swapping and updating stories; the offline copy.</li>
            <li>The Stories screens: page cards, and the headset's own (<code>home.js</code>).</li>
            <li>All sound: narration, effects, one audio engine.</li>
            <li>The headset menu, subtitles and every headset setting.</li>
            <li>Shared rooms: circles, alignment, people's bodies, talk.</li>
            <li>Putting a story together when it opens (<code>engine.js</code>).</li>
          </ul></td>
          <td data-l="Never does">Draw a story's scene or decide its chapters.</td>
        </tr>
        <tr>
          <th class="story">A story</th>
          <td data-l="Files"><code>packages/&lt;key&gt;/</code>: <code>story.json</code>, <code>main.js</code> (its own code), <code>minis.js</code>, <code>audio/narration.mp3</code>, sources in <code>src/</code> (with <code>program.json</code>, the build's record of the parts and sets it takes).</td>
          <td data-l="Provides"><ul>
            <li>Its scene: sets, one 3D thing each, driven by time.</li>
            <li>Its data, derived numbers only.</li>
            <li>Chapters on story time, following its narration.</li>
            <li>Explore mode, each pane twice: page and headset.</li>
            <li>What it shares in a room: outcomes only, plus effects.</li>
          </ul></td>
          <td data-l="Never does">Make a renderer or an audio engine, navigate the page, keep headset settings, move the scene past an anchor.</td>
        </tr>
        <tr>
          <th class="studio">The studio</th>
          <td data-l="Files">${studioFiles.map((f, i) => `<code>${f.replace(/^stories\//, i ? '' : 'stories/')}</code> ${size(bytes(f))}${i ? ' when needed' : ''}`).join(', ')}. Built from <code>tools/studio/</code>, with ${STUDIO_PARTS} shared parts pasted in.</td>
          <td data-l="Provides"><ul>
            <li>Your own models, trigger cubes and sounds, life size.</li>
            <li>Screens, sequences, motions, the networks game, trackers.</li>
            <li>Editing, converting to GLB, saving <code>layout.json</code>.</li>
            <li>Prefabs: a group or an item saved, placed in any scene (v322).</li>
            <li>Example scenes in <code>examples/</code>.</li>
          </ul></td>
          <td data-l="Never does">Appear on a Stories screen, tell chapters, edit with <code>&amp;visit</code>.</td>
        </tr>
        <tr>
          <th class="relay">The relay</th>
          <td data-l="Files"><code>relay/server.mjs</code> ${KB(bytes('relay/server.mjs'))} and its families of endpoints in <code>relay/api/</code> ${KB(fs.readdirSync(R('relay/api')).filter(f => f.endsWith('.mjs')).reduce((n, f) => n + bytes('relay/api/' + f), 0))}, its seams (<code>ws.mjs</code>, <code>keep.mjs</code>, <code>peer.mjs</code>) ${KB(['ws', 'keep', 'peer'].reduce((n, f) => n + bytes(`relay/${f}.mjs`), 0))}, Node, no packages.</td>
          <td data-l="Provides"><ul>
            <li>A shared room's keys, live; everyone into one story (v321); peer-to-peer introductions.</li>
            <li>The studio's scenes, uploads, saved layouts and prefabs.</li>
            <li>On the test place: the app's files, tagged by content (v295), this page, the bench, the notes.</li>
          </ul></td>
          <td data-l="Never does">Put its password into a link, a log or a room key.</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section>
  <h2>The parts, and the seams between them</h2>
  <p>Each part meets the shell at a seam: what may cross it is written down, and a check refuses anything else. The map shows every seam at once; the table takes them one by one.</p>
${mapFigure('overview')}
  <h3>The seams, one by one</h3>
  <div class="tablewrap">
    <table class="seams">
      <thead><tr><th>Seam</th><th>What crosses it</th><th>What refuses a breach</th></tr></thead>
      <tbody>
${SEAMS}
      </tbody>
    </table>
  </div>
</section>

<section>
  <h2>The shell's files, and when each loads</h2>
  <p>Every file of the offline copy (<code>SHELL</code> in <code>sw.js</code>) and the service worker itself, as a device fetches them; packed is gzip, as a server sends them.</p>
  <div class="tablewrap">
    <table class="files">
      <thead><tr><th>File</th><th>Size</th><th>Packed</th><th>Gives, and when it loads</th></tr></thead>
      <tbody>
${shellTable}
      </tbody>
    </table>
  </div>
  <p class="kick">The relay also serves ${relayOnly}, this page, and the folders ${APP_DIRS.map(d => `<code>${esc(d)}/</code>`).join(', ')}; the stories themselves are <code>packages/</code>.</p>
</section>

<section>
  <h2>How a story plugs into the shell</h2>
  <div class="two">
    <div>
      <h3 class="story">What a story gives the shell</h3>
      <ul class="plain">
        <li>One call: <code>HOST.register('&lt;key&gt;', factory)</code>.</li>
        <li>The factory returns its hooks: <code>inputs</code>, <code>caption</code>, <code>recenter</code>, <code>panels</code>, <code>xrPose</code>, <code>collab</code>, <code>info</code>, <code>openStories</code>, <code>peek</code>, <code>dispose</code>.</li>
        <li><code>info</code> and <code>openStories</code> are how the shell asks a story where it is (its chapters, whether it is still building) and opens its Stories screen; for an older story without them, the shell makes both from its <code>peek</code>.</li>
        <li><code>collab.state()</code> is the small plain record the shell publishes to a room for it; <code>dispose()</code> clears its timers.</li>
      </ul>
    </div>
    <div>
      <h3 class="shell">What the shell gives a story</h3>
      <p class="kick">Uses in the shared story code (<code>tools/engine/</code>), by member of <code>HOST</code>:</p>
      <div class="bars">
${hostBars}
      </div>
      ${HOSTREST.length ? `<p class="kick">and ${HOSTREST.length} more with ${Math.min(...HOSTREST.map(h => h[1]))} to ${Math.max(...HOSTREST.map(h => h[1]))} each: ${HOSTREST.map(h => `<code>${esc(h[0])}</code>`).join(', ')}.</p>` : ''}
    </div>
  </div>
${mapFigure('story')}
</section>

<section>
  <h2>Built once, or put together when it opens</h2>
${figure(FIGBY.assembly, `Since v276 every built story is put together on the device when it opens, from its own <code>main.js</code> and the shell's <code>engine.js</code>. So a fix to a shared part reaches all ${FC.engine} stories at their next opening, as one shell release, with no story rebuilt. ${landF.length ? `The globe's land, ${KB(landF.reduce((a, f) => a + bytes(f), 0))}, is kept beside it in ${landF.map(f => `<code>${f}</code>`).join(', ')} (v321) and fetched only for the stories that draw the globe (${globeStories.join(', ')}). ` : ''}The studio and the headset Stories screen carry the parts they were built with, and need a rebuild. Sets shared between stories are still pasted in at build time.`)}
</section>

<section>
  <h2>What each story's program is made of</h2>
  <p>Each bar is the whole program a story runs, in KB of text: the parts the shell's <code>engine.js</code> joins in when it opens, the files taken from other stories at build time, and its own code and data. The ${MB(TOT.shared)} of shared parts across all ${PK.length} arrive as one <code>engine.js</code> of ${KB(eng)}.</p>
${figure(FIGBY.stories, `Shared parts are counted as the program has them (the program put together as the shell does, less the story's own <code>main.js</code>); a taken file counts where it stands in <code>main.js</code> in runs of three lines or more (a value read and written anew counts as the story's own). The largest stories carry their data: ${PK.slice().sort((a, b) => b.own - a.own).slice(0, 3).map(p => p.title).join(', ')}; ${(t => (t.taken > t.full / 2 ? `${t.title} is mostly other stories' sets` : `${t.title} takes the most from other stories`))(PK.slice().sort((a, b) => b.taken - a.taken)[0])}.`)}
</section>

<section>
  <h2>Where the framework stands</h2>
  <p>A dot where a story takes a feature of the shared framework (read from the parts its <code>src/program.json</code> names). Columns run from the features every story takes to those only the pilots take; stories from the most to the fewest.</p>
${figure(FIGBY.framework, `The key is in the grid's corner; what each column counts is below.`)}
  <ul class="plain">
${colKey}
  </ul>
</section>

<section>
  <h2>Who takes whose sets</h2>
${figure(FIGBY.uses, `${TAKERS.length} of the ${PK.length} stories take ${FILES_TAKEN.size} set files of ${PROVIDERS.length} others, read from each build's record (<code>src/program.json</code>, as <code>node tools/engine/uses.mjs</code> prints it): a change to one of those files rebuilds every story that takes it.`)}
  <ul class="plain">
${usesList}
  </ul>
</section>

<section>
  <h2>How the studio is made</h2>
  <p>The studio runs in the same slot as a story, but it is a page of your own scenes, not a story with chapters.</p>
${mapFigure('studio')}
</section>

<section>
  <h2>What each part weighs</h2>
  <p>Code a device can download, in megabytes. A story's code arrives only when it is first opened; narration is extra.</p>
  <div class="weights">
${weights}
  </div>
</section>

<section>
  <h2>What is left</h2>
  <p>From <code>${LEFT.file}</code>, "Left for later":</p>
  <ul class="plain">
${LEFT.items.map(s => `    <li>${md(s)}</li>`).join('\n')}
  </ul>
</section>

<section>
  <h2>Where it runs</h2>
  <ul class="plain">
    <li><b>The main site</b> is GitHub Pages from the branch <code>main</code>: plain files, no server of ours. This page is there too, beside the app.</li>
    <li><b>The test place</b> is the branch <code>dev</code>, served by a relay that also holds rooms, scenes, the headset bench and the notes. Since v295 it tags files by their content, so an update fetches only what changed; it sends this page with a policy that allows no script.</li>
    <li><b>Anyone</b> can copy the folder to an HTTPS host, and run a relay of their own for rooms and studio scenes.</li>
    <li><b>Not served by the relay:</b> <code>tools/</code> holds the builds, tests, release step, voice and bench tools; <code>docs/</code> the running record, the plan and the measurements, and the handover pages before them.</li>
  </ul>
</section>

<!-- the packages on this page (tools/docs/arch.mjs --check): ${PK.map(p => p.key).join(' ')} -->
<footer>
  <span>Generated by <code>node tools/docs/arch.mjs</code> from <code>dev</code> at ${REL.name}, ${REL.date}: sizes by byte count (KB = 1,000 bytes), packed sizes by gzip, every list read from the files it names. Replaces the page drawn on 6 December (v295), which replaced the one of 4 December (v274).</span>
  <span><a class="open" href="./">Open the app</a></span>
</footer>
</div>
</body>
</html>
`;

// ---- write, or check
const outs = [[PAGE, pageText], ...FIG.map(f => [`${FIGS}/${f.name}.svg`, standalone(f)])];
let stale = 0;
for (const [f, text] of outs) {
  const p = R(f), cur = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (cur === text) { console.log(`${f}: current`); continue; }
  if (check) { console.log(`${f}: ${cur === null ? 'missing' : 'out of date'}: run node tools/docs/arch.mjs`); stale++; continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text); console.log(`${f}: written (${KB(Buffer.byteLength(text))})`);
}
for (const w of warn) console.log('note: ' + w);
// (the second modularity review, row 5) a new story comes onto the page at the next release, as onto the other files brought
// up to date then (AGENTS.md: a story's branch touches only its folder and the index): when the page, as it would be with
// only the packages it names (its comment above the footer), is current, a package it does not name yet is a note
if (check && stale && !KEYS) {
  const cur = fs.existsSync(R(PAGE)) ? fs.readFileSync(R(PAGE), 'utf8') : '', m = /<!-- the packages on this page \(tools\/docs\/arch\.mjs --check\): ([^>]*) -->/.exec(cur);
  const had = m ? m[1].trim().split(/\s+/).filter(Boolean) : [], now = IX.packages.map(p => p.key), fresh = now.filter(k => !had.includes(k));
  if (had.length && fresh.length && had.every(k => now.includes(k))) {
    const again = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--check', '--keys', had.join(',')], { cwd: root, encoding: 'utf8' });
    if (again.status === 0) { console.log(`${PAGE}: current but for the new ${fresh.length > 1 ? 'packages' : 'package'} ${fresh.join(', ')}, on the page at the next release (node tools/docs/arch.mjs)`); process.exit(0); }
  }
}
if (check && stale) process.exit(1);
