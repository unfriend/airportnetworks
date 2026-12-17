#!/usr/bin/env node
// HOST's groups as tables a person reads (the modularity and code review, plan row MR, row 8; docs/spec/README.md, "HOST's
// groups"): the story group of tools/spec/surface.json written into tools/packages/SPEC.md ("What a story may use of
// HOST") and HOST.collab's members by group into docs/agents/shared-rooms.md ("Which HOST.collab members a story may
// use"), each between its marks. surface.json itself is edited by hand and never written here.
//   node tools/spec/surface.mjs           write both tables
//   node tools/spec/surface.mjs --check   exits 1 when either differs from surface.json (node tools/checks.mjs runs it)
//   node tools/spec/surface.mjs --seed    print a first surface.json read from the code as it is (writes nothing: the
//                                         file was seeded once on 17 December 2026; compare, never overwrite by hand edits)
// After writing, run node tools/docs/toc.mjs (shared-rooms.md's table of contents counts the lines). Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scan.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const args = process.argv.slice(2), CHECK = args.includes('--check'), SEED = args.includes('--seed');
const SURF = path.join(HERE, 'surface.json');
export const START = '<!-- surface (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->', END = '<!-- /surface -->';

const code = s => '`' + s + '`';
const who = e => (e.only ? 'only ' + e.only.join(', ') : 'every story');
// the story group as SPEC.md shows it: a row a name (a split name: a row each story form), who may use it, why
export function storyTable(surf) {
  const rows = [];
  for (const [n, e] of Object.entries(surf.host || {}).sort()) {
    if (e.g === 'story') rows.push([code('HOST.' + n), who(e), e.why || '']);
    for (const [b, f] of Object.entries(e.forms || {}).sort()) { const fe = typeof f === 'string' ? { g: f } : f; if (fe.g === 'story') rows.push([code(`HOST.${n}.${b}`), who(fe), fe.why || '']); }
  }
  for (const [m, e] of Object.entries(surf.collab || {}).sort()) if (e.g === 'story') rows.push([code('HOST.collab.' + m), who(e), e.why || '']);
  return '| Name | Who may use it | Why |\n| --- | --- | --- |\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
}
// HOST.collab's members by group as shared-rooms.md shows them: a row a group (a story member with only: its stories),
// then the members no code calls
export function collabTable(surf) {
  const C = Object.entries(surf.collab || {}).sort(), rows = [];
  const of = g => C.filter(([, e]) => e.g === g);
  rows.push(['story', of('story').length, of('story').map(([m, e]) => code(m) + (e.only ? ' (' + e.only.join(', ') + ')' : '')).join(', ')]);
  for (const g of ['shell', 'tools']) rows.push([g, of(g).length, of(g).map(([m]) => code(m)).join(', ')]);
  const un = (surf.unused && surf.unused.collab) || [];
  rows.push(['no caller (unused)', un.length, un.map(code).join(', ')]);
  return '| Group | Members | Which |\n| --- | --- | --- |\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
}
const TARGETS = [['tools/packages/SPEC.md', storyTable], ['docs/agents/shared-rooms.md', collabTable]];
// the text with its table between the marks put in, or null when the marks are not there
export function put(text, table) {
  const a = text.indexOf(START), b = text.indexOf(END, a + 1);
  if (a < 0 || b < 0) return null;
  return text.slice(0, a + START.length) + '\n' + table + text.slice(b);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (SEED) {
    const host = (() => { try { return JSON.parse(fs.readFileSync(path.join(HERE, 'host.json'), 'utf8')).types || {}; } catch (e) { return {}; } })();
    process.stdout.write(JSON.stringify(S.seedSurface(S.groupUses(ROOT, S.FILES_SEED), S.FILES_SEED, host), null, 1) + '\n');
  } else {
    let surf = null;
    try { surf = JSON.parse(fs.readFileSync(SURF, 'utf8')); } catch (e) { console.log(`tools/spec/surface.json is missing or not JSON: ${e.message}`); process.exitCode = 1; }
    if (surf) {
      let stale = 0, bad = 0;
      for (const [f, make] of TARGETS) {
        const had = fs.readFileSync(path.join(ROOT, f), 'utf8'), out = put(had, make(surf));
        if (out === null) { console.log(`${f} has no ${START} ... ${END} marks`); bad++; continue; }
        if (CHECK) { if (out !== had) { console.log(`${f}'s table is out of step with tools/spec/surface.json: run node tools/spec/surface.mjs, then node tools/docs/toc.mjs`); stale++; } else console.log(`${f}'s table is current`); }
        else if (out !== had) { fs.writeFileSync(path.join(ROOT, f), out); console.log(`wrote ${f}'s table`); } else console.log(`${f}'s table is current`);
      }
      process.exitCode = stale || bad ? 1 : 0;
    }
  }
}
