// The engine parts the built stories share (step 1 of the packages plan, docs/agents/stories.md, "Shared engine
// parts"). A story's engine file (tools/<key>/engine/e5_xr.js ...) keeps its own code and, where a stretch of it is the
// same as in other stories, a line `//#use name name ...` that the build replaces by those parts of
// tools/engine/<the same file name>.js, in that order, joined by newlines. A parts file is a header comment, then each
// part as a line `//#part name` followed by its text. A part is a declaration with the comment block above it; a name
// with more than one shared version has the others as name~2, name~3 ...
// A story's engine file may also name a group of parts (//#use @xr) and drop parts of it (-name): tools/engine/groups.mjs
// resolves those into plain //#use lines before expand() sees the text (the story build, tools/engine/story.mjs); expand()
// itself refuses them.
// usage, from a build:  import { expand } from '../engine/parts.mjs';  out += expand(read('engine/e5_xr.js'), 'e5_xr');
//        report:        node tools/engine/parts.mjs   (which stories use each part, their engine files read as their
//                       builds read them: groups resolved, a missing file the default; parts no story uses)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
// (for the report only: groups.mjs imports this file too, and neither runs the other's functions while it loads)
import { engineFile, hasEngine, DEFAULTABLE } from './groups.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map();
export function parts(area) {
  if (cache.has(area)) return cache.get(area);
  const f = path.join(here, area + '.js'), P = new Map();
  if (fs.existsSync(f)) {
    const bits = fs.readFileSync(f, 'utf8').split(/^\/\/#part (\S+)\n/m);
    for (let i = 1; i < bits.length; i += 2) {
      if (P.has(bits[i])) throw new Error(`tools/engine/${area}.js names the part ${bits[i]} twice`);
      P.set(bits[i], bits[i + 1].slice(0, -1));   // each part's text ends with one newline of its own
    }
  }
  cache.set(area, P);
  return P;
}
export function expand(text, area) {
  const P = parts(area);
  return text.replace(/^\/\/#use (.+)$/gm, (_, names) => names.trim().split(/\s+/).map(n => {
    if (/^[@-]/.test(n)) throw new Error(`//#use ${names.trim()}: ${n} is a group or a -name, which tools/engine/groups.mjs resolves before the parts are pasted (a story's build does; here they are not)`);
    if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`);
    return P.get(n);
  }).join('\n'));
}
// (F2: the report reads the stories as the build does, tools/engine/story.mjs storyFiles: an //#extend file's default and
// own lines, and the parts the build adds for the rows of PANES. story.mjs imports this file, so it is imported once this
// one has run, not awaited at its top level, where the two would wait for each other)
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) import('./story.mjs').then(({ storyFiles }) => {
  const tools = path.join(here, '..'), pk = path.join(here, '..', '..', 'packages'), used = new Map();
  const note = (area, n, k) => { const key = area + ' ' + n; if (!used.has(key)) used.set(key, []); if (!used.get(key).includes(k)) used.get(key).push(k); };
  // (the stories, packages/<key>/src/engine/, as their builds read them; then any tools/<dir>/engine/ but the engine's and
  // the studio's: none since the design room's, tools/design/engine/, was deleted on 7 December 2026)
  for (const k of fs.readdirSync(pk).sort()) {
    const src = path.join(pk, k, 'src'), d = path.join(src, 'engine');
    if (!fs.existsSync(d)) continue;
    const areas = new Set([...fs.readdirSync(d).filter(f => /^e\d.*\.js$/.test(f)).map(f => f.slice(0, -3)), ...DEFAULTABLE.filter(f => hasEngine(src, f))]);
    let F = null;
    try { F = new Map(storyFiles(src, k).map(e => [e.area, e])); } catch (e) { /* each file alone */ }
    for (const area of areas) for (const u of ((F && F.get(area)) || engineFile(src, area)).uses) note(area, u.name, k);
  }
  for (const k of fs.readdirSync(tools).sort()) {
    const d = path.join(tools, k, 'engine');
    if (k === 'engine' || k === 'studio' || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter(f => /^e\d.*\.js$/.test(f))) {
      const area = f.slice(0, -3);
      for (const m of fs.readFileSync(path.join(d, f), 'utf8').matchAll(/^\/\/#use (.+)$/gm))
        for (const n of m[1].trim().split(/\s+/)) note(area, n, k);
    }
  }
  let unused = 0;
  for (const f of fs.readdirSync(here).filter(f => /^e\d.*\.js$/.test(f)).sort()) {
    const area = f.slice(0, -3);
    console.log(`${f}:`);
    for (const n of parts(area).keys()) {
      const who = used.get(area + ' ' + n) || [];
      if (!who.length) unused++;
      console.log(`  ${n.padEnd(24)} ${who.length ? who.join(' ') : '(no story uses it)'}`);
    }
  }
  if (unused) console.log(`${unused} parts no story uses`);
});
