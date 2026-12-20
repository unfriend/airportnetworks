#!/usr/bin/env node
// HOST's groups as tables a person reads (the modularity and code review, plan row MR, row 8; docs/spec/README.md, "HOST's
// groups"): the story group of tools/spec/surface.json written into tools/packages/SPEC.md ("What a story may use of
// HOST", each name with what it does), the member table of a story's return (surface.json's returns) into SPEC.md too
// ("What a story returns"), and HOST.collab's members by group into docs/agents/shared-rooms.md ("Which HOST.collab
// members a story may use"), each between its marks. surface.json itself is edited by hand and never written here.
// (the second modularity review's row 7, plan row MR2: every story name says what it does, its arguments and return and
// when a story may call it, so a shell rewrite has written behaviour to keep)
//   node tools/spec/surface.mjs           write the three tables
//   node tools/spec/surface.mjs --check   exits 1 when one differs from surface.json, or a story name, story form or
//                                         story member has no does (or one under 30 characters), or a returns row lacks
//                                         its type, need, sig or reads
//                                         (node tools/checks.mjs runs it)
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
export const R_START = '<!-- returns (tools/spec/surface.mjs: written from tools/spec/surface.json, never by hand) -->', R_END = '<!-- /returns -->';

const code = s => '`' + s + '`';
const who = e => (e.only ? 'only ' + e.only.join(', ') : 'every story') + (e.w ? ' (may write it)' : '');
const cell = s => String(s || '').replace(/\|/g, '\\|');
// a name's row: its does, then its why where it has one (a name with rest says in its does that its other members are not a story's)
const doesOf = e => cell((e.does || '') + (e.why ? ' (' + e.why + ')' : ''));
// the story group as SPEC.md shows it: a row a name (a split name: a row each story form), who may use it, what it does
export function storyTable(surf) {
  const rows = [];
  for (const [n, e] of Object.entries(surf.host || {}).sort()) {
    if (e.g === 'story') rows.push([code('HOST.' + n), who(e), doesOf(e)]);
    for (const [b, f] of Object.entries(e.forms || {}).sort()) { const fe = typeof f === 'string' ? { g: f } : f; if (fe.g === 'story') rows.push([code(`HOST.${n}.${b}`), who(fe), doesOf(fe)]); }
  }
  for (const [m, e] of Object.entries(surf.collab || {}).sort()) if (e.g === 'story') rows.push([code('HOST.collab.' + m), who(e), doesOf(e)]);
  return '| Name | Who may use it | What it does |\n| --- | --- | --- |\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
}
// the story names, story forms and story members with no does, or one too short to say what it is, its arguments and return
// and when to call it (under MIN_DOES characters: a guard against a placeholder, not a judge of the text; surface.mjs
// --check fails each)
export const MIN_DOES = 30;
export function undescribed(surf) {
  const out = [], none = e => typeof e.does !== 'string' || e.does.trim().length < MIN_DOES;
  for (const [n, e] of Object.entries(surf.host || {}).sort()) {
    if (e.g === 'story' && none(e)) out.push('HOST.' + n);
    for (const [b, f] of Object.entries(e.forms || {}).sort()) { const fe = typeof f === 'string' ? { g: f } : f; if (fe.g === 'story' && none(fe)) out.push(`HOST.${n}.${b}`); }
  }
  for (const [m, e] of Object.entries(surf.collab || {}).sort()) if (e.g === 'story' && none(e)) out.push('HOST.collab.' + m);
  return out;
}
// the member table of a story's return (surface.json's returns: a row a member, collab.<m> and info.<m> for those
// objects' members): its type, whether every story returns it, what it is and gives, who reads it
export const NEEDS = ['every', 'optional'], RTYPES = ['function', 'object', 'number', 'boolean', 'string'];
export function returnsBad(surf) {
  const out = [];
  for (const [k, r] of Object.entries(surf.returns || {})) {
    if (!/^(?:(?:collab|info)\.)?[A-Za-z_$][\w$]*$/.test(k)) out.push(`returns.${k}: a member is a name, collab.<name> or info.<name>`);
    if (!r || typeof r !== 'object') { out.push(`returns.${k} is no object`); continue; }
    if (!RTYPES.includes(r.t)) out.push(`returns.${k}: t is ${JSON.stringify(r.t)}, not one of ${RTYPES.join(', ')}`);
    if (!NEEDS.includes(r.need)) out.push(`returns.${k}: need is ${JSON.stringify(r.need)}, not every or optional`);
    for (const f of ['sig', 'reads']) if (typeof r[f] !== 'string' || !r[f].trim()) out.push(`returns.${k} has no ${f}`);
  }
  if (!Object.keys(surf.returns || {}).length) out.push('surface.json has no returns (the member table of a story\'s return)');
  return out;
}
export function returnsTable(surf) {
  const rows = Object.entries(surf.returns || {}).map(([k, r]) => [code(k), r.t, r.need === 'every' ? 'every story' : 'optional', cell(r.sig), cell(r.reads)]);
  return '| Member | Type | Returned by | What it is (signature and what it gives) | Who reads it |\n| --- | --- | --- | --- | --- |\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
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
const TARGETS = [['tools/packages/SPEC.md', storyTable], ['tools/packages/SPEC.md', returnsTable, R_START, R_END], ['docs/agents/shared-rooms.md', collabTable]];
// the text with its table between the marks put in, or null when the marks are not there
export function put(text, table, start = START, end = END) {
  const a = text.indexOf(start), b = text.indexOf(end, a + 1);
  if (a < 0 || b < 0) return null;
  return text.slice(0, a + start.length) + '\n' + table + text.slice(b);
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
      for (const [f, make, a = START, b = END] of TARGETS) {
        const had = fs.readFileSync(path.join(ROOT, f), 'utf8'), out = put(had, make(surf), a, b), which = a === START ? 'table' : a.slice(5, a.indexOf(' (')) + ' table';
        if (out === null) { console.log(`${f} has no ${a} ... ${b} marks`); bad++; continue; }
        if (CHECK) { if (out !== had) { console.log(`${f}'s ${which} is out of step with tools/spec/surface.json: run node tools/spec/surface.mjs, then node tools/docs/toc.mjs`); stale++; } else console.log(`${f}'s ${which} is current`); }
        else if (out !== had) { fs.writeFileSync(path.join(ROOT, f), out); console.log(`wrote ${f}'s ${which}`); } else console.log(`${f}'s ${which} is current`);
      }
      // (MR2 row 7) a story name with no does, or a returns row short of a field: refused in both modes
      const un = undescribed(surf), rb = returnsBad(surf);
      if (un.length) { console.log(`${un.length} story name${un.length === 1 ? '' : 's'} in tools/spec/surface.json say${un.length === 1 ? 's' : ''} nothing of what ${un.length === 1 ? 'it does' : 'they do'} (each needs does, at least ${MIN_DOES} characters: what it is, its arguments and return, when a story may call it): ${un.join(', ')}`); bad++; }
      for (const l of rb) { console.log('tools/spec/surface.json ' + l); bad++; }
      process.exitCode = stale || bad ? 1 : 0;
    }
  }
}
