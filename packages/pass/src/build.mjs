// Assembles packages/pass/main.js from the tour's kit (tools/engine/kit.js), the airports story's globe and the cell map story's
// cell (taken from packages/airports/src/sets/model.js, with its sets/graph.js pasted at //@@GRAPH@@ as the protein story's
// build does, and packages/spatial/src/sets/model.js as they are, see ORIGINALS), the sets and the engine parts in this folder.
// usage (from the repository root): node packages/pass/src/build.mjs        -> writes packages/pass/main.js (and gen/, for the harness)
//                                   node packages/pass/src/build.mjs --check -> exits 1 if packages/pass/main.js is out of date
//                                   node packages/pass/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// Rebuild after any change to packages/airports/src/sets/model.js, its sets/graph.js or packages/spatial/src/sets/model.js too: the globe and
// the cell come from there.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build, use, useFile, buildFlags } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const SET_FILES = ['fish', 'globe', 'cell'];
const ENGINE = ['e2_scene', 'e2_text', 'e3_story', 'e4_explore', 'e5_xr', 'e6_panels', 'e7_app'];

// ---------------------------------------------------------------- the originals
// Each original story is cut into whole sections (from a line that starts with `from` up to the line that starts with
// `to`, not included) and whole top-level declarations by name (`function name` or `const name`), pasted in its own
// order inside a function of their own, so their names (GL, NET, buildScene ...) never meet the engine's or each
// other's. Nothing in them is changed: the sets wrap them (see sets/globe.js and sets/cell.js). `glue` is the little
// the cut-out code still needs from the parts left out, and `out` what the function returns. The airports story's globe and
// the cell map's cell are source files of those stories' own (since their rewrites on the shared engine, December 2026):
// `rest` takes each whole, from the line that starts with it to the end (its own header above that line left out), as
// those stories' builds do. Each is taken by use('<key>/<set>') (tools/engine/story.mjs's uses: recorded for the
// who-takes-what table, a missing one refused); the wrap is this build's own (the escape: tools/engine/SPEC.md, "uses").
const ORIGINALS = [
  { name: 'PASS_AIRPORTS', use: 'airports/model', what: "the airports story's globe: its data, airports, pillars, routes, shaders and scene",
    // the routes, the land and the lakes; D2R, LIFT; network, maths, geometry, shaders, scene; matches, findAirport
    rest: 'const NET_B64=', sections: [], names: [],
    // (its graph maths: the airports story's sets/graph.js, in place of model.js's line //@@GRAPH@@, as the protein story's
    // build does; the airports story's own build pastes sets/netk.js there since 7 December 2026, the same answers on the
    // shared NETG and MATHS: packages/airports/src/test-globe.mjs)
    fill: { '//@@GRAPH@@': 'airports/graph' },
    glue: '',
    out: 'NET, A, GL, buildScene, matches, findAirport, setHighlight, setPathAttribute, arcPoints, tubeGeometry, mulberry, bfs, bestPath, connectivity, km, LIFT, D2R, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS, INTER_COLOR, PATH_COL, PATH_A' },
  { name: 'PASS_SPATIAL', use: 'spatial/model', what: "the cell map story's cell: its places, proteins, links, moves, layout, shaders and scene",
    // data, network, cell, layout, curves, shaders, scene; present, proteinReach, placeStats, TRV, travelPoint, _tp, setActors, bestPath,
    // reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces
    rest: '// Spatial interactome data', sections: [], names: [],
    // (the explore section's isThere reads how far each move has gone from its own state: here SCEN, set by the cell set)
    glue: 'const SCEN = new Array(8).fill(0);\nconst isThere = c => present(c, SCEN);\n',
    out: 'PLACES, CONTACTS, MOVES, NET, A, CP, CELL, LAYOUT, POS, cpos, latLonOf, PLACE_COL, placeCss, travelCurve, linkCurve, GL, ORGS, ORG_OF_PLACE, buildScene, setHighlight, setFocus, SIG, SIG_A, SIG_DOT, TRV, travelPoint, setActors, present, proteinReach, placeStats, bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, SCEN, isThere, mulberry, v3' },
];

// the end of a top-level declaration that starts at i: its closing ';' (const) or the brace that closes its body
// (function), skipping strings, template literals (with ${} inside), comments and regular expressions
function declEnd(src, i) {
  const isFn = src.startsWith('function', i);
  let depth = 0, body = false, prev = '';
  const tpl = [];   // template nesting: the brace depth at each ${
  while (i < src.length) {
    const ch = src[i], nx = src[i + 1];
    if (ch === '/' && nx === '/') { i = src.indexOf('\n', i); continue; }
    if (ch === '/' && nx === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (ch === "'" || ch === '"') { i++; while (src[i] !== ch) i += src[i] === '\\' ? 2 : 1; i++; prev = 'a'; continue; }
    if (ch === '`' || (ch === '}' && tpl.length && tpl[tpl.length - 1] === depth)) {
      if (ch === '}') tpl.pop();
      i++;
      while (src[i] !== '`') { if (src[i] === '\\') { i += 2; continue; } if (src[i] === '$' && src[i + 1] === '{') { tpl.push(depth); i += 2; break; } i++; }
      if (src[i] === '`') { i++; prev = 'a'; }
      continue;
    }
    if (ch === '/' && /[(,=:[!&|?{};+\-*%<>~^]/.test(prev || ';')) {   // a regular expression
      i++; let cls = false;
      while (cls || src[i] !== '/') { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; i++; }
      i++; while (/[a-z]/.test(src[i])) i++; prev = 'a'; continue;
    }
    if ('([{'.includes(ch)) { if (ch === '{' && depth === 0) body = true; depth++; }
    else if (')]}'.includes(ch)) { depth--; if (isFn && body && depth === 0) return i + 1; }
    else if (ch === ';' && depth === 0 && !isFn) return i + 1;
    if (!/\s/.test(ch)) prev = ch;
    i++;
  }
  throw new Error('unterminated declaration');
}
const lineStart = (src, s, file) => {
  const at = [];
  for (let i = src.indexOf(s); i >= 0; i = src.indexOf(s, i + 1)) if (i === 0 || src[i - 1] === '\n') at.push(i);
  if (at.length !== 1) throw new Error(`${file}: "${s}" starts ${at.length} lines (expected one): update ORIGINALS in packages/pass/src/build.mjs`);
  return at[0];
};
function original(o) {
  o.file = useFile(o.use).rel;
  let src = use(o.use);
  // (fill: a line of the original that its own build replaces by another file of that story, the same here)
  for (const [line, u] of Object.entries(o.fill || {})) {
    if (src.split(line + '\n').length !== 2) throw new Error(`${o.file}: no line ${line}, or more than one: update ORIGINALS in packages/pass/src/build.mjs`);
    src = src.replace(line + '\n', () => use(u));
  }
  const parts = o.rest ? [src.slice(lineStart(src, o.rest, o.file)).trimEnd() + '\n'] : [];
  parts.push(...o.sections.map(([a, b]) => {
    const i = lineStart(src, a, o.file), j = lineStart(src, b, o.file);
    if (j <= i) throw new Error(`${o.file}: "${b}" comes before "${a}"`);
    return src.slice(i, j).trimEnd() + '\n';
  }));
  for (const n of o.names) {
    const i = (() => { try { return lineStart(src, `function ${n}(`, o.file); } catch (e) { return lineStart(src, `const ${n} =`, o.file); } })();
    parts.push(src.slice(i, declEnd(src, i)) + '\n');
  }
  // (the header names each fill: what is pasted is the original with those lines replaced, nothing else changed)
  const fills = Object.entries(o.fill || {}).map(([line, u]) => `${useFile(u).rel} in place of its line ${line}`);
  return `// Generated by packages/pass/src/build.mjs from ${o.file} (${o.what}), ${fills.length ? `with ${fills.join(' and ')}, otherwise ` : ''}unchanged: never edit this, edit the original${fills.length ? 's' : ''} and
// rebuild. ${o.rest ? `From "${o.rest}" to the end` : `Sections: ${o.sections.map(s => `"${s[0]}" to "${s[1]}"`).join('; ')}`}${o.names.length ? `; and ${o.names.join(', ')}` : ''}.
const ${o.name} = function (HOST) {
'use strict';
${parts.join('')}
// ---- glue (packages/pass/src/build.mjs)
${o.glue}return { ${o.out} };
};
`;
}
const gen = ORIGINALS.map(original);

// ---------------------------------------------------------------- the story
const sets = [{ text: gen.join('\n') + '\n' }, ...SET_FILES];
// (the harness loads the cut-out originals from gen/, which is not committed: a plain build writes them, for the harness;
// a misspelt flag refused first, so --chek writes nothing: tools/engine/story.mjs, buildFlags)
buildFlags(here, process.argv.slice(2));
if (!['--check', '--full', '--uses'].some(a => process.argv.includes(a))) {
  fs.mkdirSync(path.join(here, 'gen'), { recursive: true });
  ORIGINALS.forEach((o, k) => fs.writeFileSync(path.join(here, `gen/${o.name.toLowerCase().replace('pass_', '')}.js`), gen[k]));
  console.log('wrote packages/pass/src/gen/');
}
build({ src: here, sets, engine: ENGINE });
