// Writes engine.js, the engine in the shell (v276, docs/agents/shell.md, "Stories put together when they open"): every part
// of every tools/engine/e*.js (all variants, name~2 ...) and the kit as the builds paste it, with assemble() from late.mjs
// here, its source taken as it is (Function.prototype.toString), so the shell and Node put a story together with the same
// text. engine.js sets HOST.engine = { api, parts, kit, assemble } and nothing else: no listener, no timer.
// usage (from anywhere): node tools/engine/pack.mjs          -> writes engine.js (and globe-land.js and film-layer.js, AWAY) at the app's root
//                        node tools/engine/pack.mjs --check  -> exits 1 if one of them is out of date
//                        node tools/engine/pack.mjs --keep   -> adds the names every packages/*/main.js takes to the kept
//                                                               list (KEPT_FILE; tools/release.mjs runs it at each release)
// The engine contract (plan row EC, 16 December 2026; tools/engine/SPEC.md, "The engine contract"): a write and --check
// both refuse (exit 1, nothing written) an engine that drops or renames a part that a story's main.js names on a //#use
// line, or that a released story named (the kept list, tools/engine/kept-names.json), unless ALIAS below maps the old
// name to the part it became; assemble() (late.mjs) reads an alias as that part, and engine.js carries ALIAS.
// (Not named build.mjs: the relay's --build takes every tools/<dir>/build.mjs for a story's.) engine.js is a shell file
// loaded on demand (HOST.mods, 'engine'): a change to it, so to any tools/engine/e*.js or kit.js, is a release (a VERSION
// bump in sw.js, then node tools/release.mjs, which stamps its fingerprint into index.html).
// A few parts are kept out of engine.js, each set in a file of its own beside it (AWAY below; 7 December 2026: the globe's
// land, globe-land.js, 133 KB of base64 that only the globe stories draw; 25 December 2026: the film layer, film-layer.js, 148 KB
// of load, reader, lens, light and makers that only the film stories run): the shell fetches such a file beside engine.js
// only for a story whose //#use lines name one of its parts, and adds its parts to HOST.engine.parts (index.html's
// HOST.mods, whose AWAY lists the same names: checked here). Written and checked with engine.js.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { assemble, kitText, partsOf } from './late.mjs';
import { parts as partsMap } from './parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
// the engine's api: a story's story.json engine (a whole number) asks for at least this; raise it when a story could need
// what an older engine.js lacks (a new parts file, a new marker)
export const API = 1;
// the engine contract's aliases: { <area>: { <old name>: <the part's name now> } }, written by hand when a part a story
// named is renamed or folded into another (the same area; never an away part: the shell fetches those by name). An alias
// whose old name is a part again, or whose part is gone, is refused; drop an alias only when no story's main.js and no
// kept name needs it
export const ALIAS = {};
// the kept list: every name a released story's main.js took, by area; only ever added to (--keep), so a story copy that
// is still out there (an author's package on the relay, a device's cache) finds its parts in a later engine. A name
// may be taken out by hand only when no released story ever named it (one added on dev and dropped before a release)
export const KEPT_FILE = path.join(here, 'kept-names.json');
// the parts kept out of engine.js, by the name of the shell's module (HOST.mods: HOST.<name>) that holds them: its file and
// its parts by area. A part's name here is no other area's (the shell finds the file by the names on a story's //#use lines).
// Few and large parts here: the shell looks for every one of these names in every story it opens, and none can ever be
// renamed (contract(): an away part takes no alias)
export const AWAY = { globeLand: { file: 'globe-land.js', parts: { e2_scene: ['GLOBE_LAND'] } },
  filmLayer: { file: 'film-layer.js', parts: { e1_head: ['CARD', 'TURN', 'MODELS', 'LENS', 'FXK', 'fxMakers', 'FXMELT', 'fxLight', 'wayPath', 'wayRuler', 'wayHand'], e2_scene: ['LOOK'],
    e3_story: ['FIT~2', 'DEF_MORE~2'], e5_xr: ['xrZoom~2'], e7_app: ['loadTurns', 'loadSend', 'loadFilm', 'frameSets', 'frameDraw', 'labelEnd', 'benchHide'] } } };
const isAway = (area, n) => Object.values(AWAY).some(m => (m.parts[area] || []).includes(n));
// a part's name escaped, and the test of a //#use line naming it: index.html's HOST.mods has these two lines as they are
// here (const esc = ...; const named = ...;), which drift() checks by their text (the smoke block engine also compares
// the page's choice with awayFor's for every story)
const esc = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const named = n => new RegExp('^//#use\\b[^\\n]*[ \\t]' + esc(n) + '(?=[ \\t]|$)', 'm');
// the modules of AWAY whose parts a story's text (its main.js) names on a //#use line: as index.html's HOST.mods.away finds
// them
export const awayFor = txt => Object.keys(AWAY).filter(m => Object.values(AWAY[m].parts).flat().some(n => named(n).test(txt)));
// the parts and the kit from the sources: { parts: { <area>: { <name>: <text> } }, kit }
export function packed() {
  const parts = {};
  for (const f of fs.readdirSync(here).filter(f => /^e\d.*\.js$/.test(f)).sort()) parts[f.slice(0, -3)] = partsOf(fs.readFileSync(path.join(here, f), 'utf8'), f.slice(0, -3));
  return { parts, kit: kitText(fs.readFileSync(path.join(here, 'kit.js'), 'utf8')), alias: ALIAS };
}
// the names each main.js under packages/ takes, by area, read off its //#from and //#use lines: [{ key, area, name }]
export function storyNames(dir = root) {
  const out = [], P = path.join(dir, 'packages');
  for (const k of fs.existsSync(P) ? fs.readdirSync(P).sort() : []) {
    const f = path.join(P, k, 'main.js');
    if (!fs.existsSync(f)) continue;
    let area = null;
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = /^\/\/#from (\S+)[ \t]*$/.exec(l), u = /^\/\/#use (.+)$/.exec(l);
      if (m) area = m[1];
      else if (u && area) for (const n of u[1].trim().split(/\s+/)) out.push({ key: k, area, name: n });
    }
  }
  return out;
}
// the kept list as { <area>: [names] } ({} with none)
export function kept() {
  try { const j = JSON.parse(fs.readFileSync(KEPT_FILE, 'utf8')), o = {}; for (const [a, v] of Object.entries(j)) if (Array.isArray(v)) o[a] = v; return o; }
  catch (e) { return {}; }
}
export function keptText(K) {
  const about = 'Every part name a released story\'s main.js took, by parts file: tools/engine/pack.mjs refuses an engine that '
    + 'drops one unless its ALIAS maps it to a part. Only added to, by node tools/engine/pack.mjs --keep (tools/release.mjs runs it at each release).';
  return `{\n  "about": ${JSON.stringify(about)},\n${Object.keys(K).sort().map(a => `  "${a}": ${JSON.stringify([...new Set(K[a])].sort())}`).join(',\n')}\n}\n`;
}
// the engine contract: what an engine made from these sources would break, [] when nothing. Every name a main.js under
// packages/ takes and every kept name must be a part of its area, or an alias of one; each alias must be needed (its old
// name no part) and lead to a part that engine.js holds (not an away one)
export function contract(P = packed(), dir = root, K = kept()) {
  const bad = [], parts = P.parts, alias = P.alias || {};
  const has = (a, n) => !!parts[a] && Object.prototype.hasOwnProperty.call(parts[a], n);
  const finds = (a, n) => has(a, n) || (!!alias[a] && Object.prototype.hasOwnProperty.call(alias[a], n) && has(a, alias[a][n]));
  const how = (a, n) => `put the part back, or map ${n} to the part it became in tools/engine/pack.mjs's ALIAS (${a}: { ${n}: '<part>' }; tools/engine/SPEC.md, "The engine contract")`;
  const lost = new Map(), SN = storyNames(dir);
  for (const u of SN) if (!finds(u.area, u.name)) { const id = u.area + ' ' + u.name; if (!lost.has(id)) lost.set(id, []); lost.get(id).push(u.key); }
  for (const [id, ks] of lost) { const [a, n] = id.split(' '); bad.push(`${ks.map(k => `packages/${k}/main.js`).join(', ')} take${ks.length > 1 ? '' : 's'} ${n} from ${a}, which tools/engine/${a}.js no longer has: ${how(a, n)}`); }
  // (a main.js naming both an old name and the part it is aliased to, or two old names of one part, in one parts file:
  // assemble() would paste the part twice, a declaration twice when the program runs)
  const twice = new Map();
  for (const u of SN) {
    const to = has(u.area, u.name) ? u.name : finds(u.area, u.name) ? alias[u.area][u.name] : null, id = `${u.key} ${u.area} ${to}`;
    if (to === null) continue;
    if (!twice.has(id)) twice.set(id, new Set());
    twice.get(id).add(u.name);
  }
  for (const [id, ns] of twice) if (ns.size > 1) { const [k, a, to] = id.split(' '); bad.push(`packages/${k}/main.js takes ${[...ns].join(' and ')} from ${a}, which ALIAS makes one part (${to}): it would be pasted twice; take ${to} once`); }
  for (const [a, ns] of Object.entries(K)) for (const n of ns) if (!finds(a, n) && !lost.has(a + ' ' + n)) bad.push(`a released story took ${n} from ${a} (tools/engine/kept-names.json), which tools/engine/${a}.js no longer has: ${how(a, n)}`);
  for (const [a, A] of Object.entries(alias)) for (const [o, to] of Object.entries(A)) {
    if (!parts[a]) bad.push(`ALIAS names the parts file ${a}, which tools/engine/ does not have`);
    else if (has(a, o)) bad.push(`ALIAS maps ${a} ${o} to ${to}, but ${o} is a part of ${a} again: drop the alias`);
    else if (!has(a, to)) bad.push(`ALIAS maps ${a} ${o} to ${to}, which tools/engine/${a}.js does not have`);
    else if (isAway(a, to)) bad.push(`ALIAS maps ${a} ${o} to ${to}, a part kept out of engine.js (AWAY): the shell fetches its file by the names on a story's //#use lines, so it would not for ${o}; keep the old name a part instead`);
  }
  return bad;
}
// (packed() is every part, the away ones too: what the builds paste, check.mjs and all.mjs put together; engine.js leaves
// the away ones out)
export function engineText() {
  const { parts: all, kit } = packed(), parts = {};
  for (const [area, P] of Object.entries(all)) { parts[area] = {}; for (const [n, t] of Object.entries(P)) if (!isAway(area, n)) parts[area][n] = t; }
  return `// Built by tools/engine/pack.mjs from tools/engine/ (the parts files e*.js, kit.js, late.mjs): do not edit by hand.
// The engine in the shell (v276): the shared parts the built stories use and the kit, and assemble(), which puts a story
// whose story.json says engine together from its main.js (its own code with //#from and //#use lines) when it opens
// (HOST.load; docs/agents/shell.md, "Stories put together when they open"). Nothing runs at load but setting HOST.engine.
(function () {
'use strict';
${assemble.toString()}
const alias = ${JSON.stringify(ALIAS)};
HOST.engine = { api: ${API}, parts: ${JSON.stringify(parts)}, kit: ${JSON.stringify(kit)}, alias, assemble: (text, parts, kit, a) => assemble(text, parts, kit, a || alias) };
})();
`;
}
// a file of parts kept out of engine.js (AWAY): HOST.<name> = { parts: { <area>: { <name>: <text> } } } and nothing else
export function awayText(name) {
  const { parts: all } = packed(), m = AWAY[name], parts = {};
  for (const [area, names] of Object.entries(m.parts)) { parts[area] = {}; for (const n of names) parts[area][n] = all[area][n]; }
  const list = Object.entries(m.parts).map(([a, ns]) => ns.join(', ') + ' of tools/engine/' + a + '.js').join('; ');
  return `// Built by tools/engine/pack.mjs from tools/engine/ (${list}): do not edit by hand.
// Parts the shell keeps out of engine.js (tools/engine/pack.mjs, AWAY): fetched beside engine.js only for a story whose
// //#use lines name one of them, then added to HOST.engine.parts (HOST.mods in index.html; docs/agents/shell.md, "Stories
// put together when they open"). Nothing runs at load but setting HOST.${name}.
HOST.${name} = { parts: ${JSON.stringify(parts)} };
`;
}
// late.mjs's split of a parts file and its kit are copies of what parts.mjs and the builds do: proved the same here, for
// every area and every build that pastes the kit, so neither can drift from them unnoticed (the v276 review). The list of
// what differs, empty when they agree
export function drift() {
  const bad = [], { parts } = packed();
  for (const [area, P] of Object.entries(parts)) {
    const M = partsMap(area), names = Object.keys(P);
    if (names.length !== M.size || names.some(n => M.get(n) !== P[n])) bad.push(`tools/engine/${area}.js: late.mjs's partsOf differs from parts.mjs`);
  }
  // (the parts kept out of engine.js: each one there, its name no other area's, and index.html's HOST.mods knowing its file
  // (FILES) and its names (AWAY) as here, or the shell would fetch it for no story or put a story together without it)
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), shellAway = index.match(/^  const AWAY = (\{[^\n]*\});/m);
  let SA = null;
  try { SA = shellAway && JSON.parse(shellAway[1]); } catch (e) { /* said below */ }
  if (!SA) bad.push('index.html\'s HOST.mods has no line const AWAY = {...}; (JSON) naming the parts kept out of engine.js');
  for (const [name, m] of Object.entries(AWAY)) {
    const names = [];
    for (const [area, ns] of Object.entries(m.parts)) for (const n of ns) {
      names.push(n);
      if (!parts[area] || !Object.prototype.hasOwnProperty.call(parts[area], n)) bad.push(`AWAY's ${name}: tools/engine/${area}.js has no part ${n}`);
      for (const a of Object.keys(parts)) if (a !== area && Object.prototype.hasOwnProperty.call(parts[a], n)) bad.push(`AWAY's ${name}: ${n} is a part of tools/engine/${a}.js too (the shell finds the file by the name alone)`);
    }
    if (!new RegExp(`[{ ,]${name}: '${m.file.replace(/\./g, '\\.')}'`).test(index)) bad.push(`index.html's HOST.mods FILES has no ${name}: '${m.file}'`);
    if (SA && JSON.stringify((SA[name] || []).slice().sort()) !== JSON.stringify(names.slice().sort())) bad.push(`index.html's AWAY names ${JSON.stringify(SA[name] || [])} for ${name}, pack.mjs ${JSON.stringify(names)}`);
  }
  if (SA) for (const name of Object.keys(SA)) if (!AWAY[name]) bad.push(`index.html's AWAY names ${name}, which pack.mjs does not keep apart`);
  // (and the same test of a //#use line, word for word: a regular expression changed in one copy alone would have the page
  // fetch the land for other stories than Node's proof put together with it)
  for (const [k, fn] of [['esc', esc], ['named', named]]) if (!index.includes(`\n  const ${k} = ${fn.toString()};\n`)) bad.push(`index.html's HOST.mods has no line const ${k} = ${fn.toString()}; (pack.mjs's, word for word)`);
  // (kitText's two replaces, as its source has them, are in every build that reads kit.js)
  const calls = kitText.toString().split('.replace(').slice(1).map(c => '.replace(' + c.split('\n')[0].replace(/[;\s]*$/, ''));
  // (every build that reads the kit, however it names the path: 'kit.js', '../engine/kit.js', path.join(..., 'kit.js');
  // a story's, the template's and each tools/<dir>/build.mjs (the studio; the design room's until it was deleted, 7
  // December 2026). Until v283 only a quoted
  // 'kit.js' was seen, so lbi's '../engine/kit.js' under a head comment of its own went unnoticed.)
  const builds = fs.readdirSync(path.join(root, 'packages')).map(k => path.join(root, 'packages', k, 'src', 'build.mjs'))
    .concat(path.join(root, 'tools', 'packages', 'template', 'build.mjs'))
    .concat(fs.readdirSync(path.join(root, 'tools')).map(d => path.join(root, 'tools', d, 'build.mjs'))).filter(f => fs.existsSync(f));
  const code = t => t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');   // (comment lines out: a build that only names the kit in words)
  for (const f of builds) {
    const t = fs.readFileSync(f, 'utf8');
    if (/kit\.js['"`]/.test(code(t)) && calls.some(c => !t.includes(c))) bad.push(path.relative(root, f) + ' pastes the kit otherwise than late.mjs\'s kitText');
  }
  return bad;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  if (process.argv.includes('--keep')) {
    // (the kept list: the names every main.js takes now added to it, never one taken out)
    const K = kept(), had = Object.values(K).reduce((a, v) => a + v.length, 0);
    for (const u of storyNames()) (K[u.area] = K[u.area] || []).includes(u.name) || K[u.area].push(u.name);
    const out = keptText(K), now = Object.values(K).reduce((a, v) => a + v.length, 0), was = fs.existsSync(KEPT_FILE) ? fs.readFileSync(KEPT_FILE, 'utf8') : null;
    if (was !== out) { fs.writeFileSync(KEPT_FILE, out); console.log(`wrote tools/engine/kept-names.json (${now} names kept, ${now - had} new)`); }
    else console.log(`tools/engine/kept-names.json is current (${now} names kept)`);
    process.exit(0);
  }
  const bad = drift().concat(contract());
  if (bad.length) { for (const b of bad) console.log(b); console.log('nothing written: the engine would break a story (above)'); process.exit(1); }
  // engine.js, then each file of parts kept out of it
  const files = [['engine.js', engineText()]].concat(Object.entries(AWAY).map(([name, m]) => [m.file, awayText(name)]));
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [f, out] of files) {
    const file = path.join(root, f), had = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (check) { console.log(had === out ? `${f} is current` : `${f} is out of date: run node tools/engine/pack.mjs`); if (had !== out) stale++; }
    else if (had !== out) { fs.writeFileSync(file, out); console.log(`wrote ${f} (${Math.round(out.length / 1024)} KB)`); } else console.log(`${f} is current`);
  }
  if (check) process.exit(stale ? 1 : 0);
}
