// The who-takes-what tables of tools/engine/SPEC.md, written from the builds' own sources (7 December 2026), as
// tools/docs/toc.mjs writes the detail files' tables of contents: what each story and each template takes is read as its
// build reads it (tools/engine/story.mjs storyFiles: its own engine files, the defaults or a default an //#extend file adds
// to, groups resolved, and the parts the build adds for the rows of PANES; the parts' report tools/engine/parts.mjs reads
// them the same way) and, for another story's sets, from every build's --uses
// (tools/engine/uses.mjs). No list of who takes what is kept by hand.
// usage (from anywhere): node tools/engine/takenby.mjs [--check] [file.md ...]   (default file: tools/engine/SPEC.md)
//   rewrites only what stands between a marker line <!-- takenby: <kind> [args] (tools/engine/takenby.mjs) --> and the
//   next <!-- /takenby -->; everything else in the file is left as it is. --check writes nothing and exits 1 when a region
//   is not current (or a marker is not one), naming it.
// The kinds:
//   groups    the table of groups there: each row's Area, Parts (how many) and Named by cells written (by the row's first
//             cell, `@name`; its other cells, the words, kept); a group with no row gets one (its words "(to write)"), a
//             row of a group that is gone goes. Named by: the stories and templates whose engine files name the group on
//             a //#use line (with their -drops), and those that take it through a default file (tools/engine/defaults/).
//   parts     the table of parts there (columns Area and Part, a Part cell `a` or `a`, `b`): each row's Taken by cell
//             written: the groups that bring the part, each with who takes it through them, then who names it alone.
//   list <area>:<name>,<name> ...   a table written whole: a row a part or group (@name) of that area in that order, rows
//             with the same takers in a row of one area joined into one.
//   defaults  a table written whole: each default engine file, who takes it, who extends it (an own file beginning
//             //#extend, F2, with its -drops), whose own file reads the same (it may go) and whose differs only in
//             comment and blank lines.
//   uses      a table written whole: each story file another story's build takes, and who takes it (uses.mjs --json),
//             with the line of counts uses.mjs prints, and a comment line naming every story the file's tables cover
//             (COVERS). --check reads that line back: a story not on it is new (a story's branch touches only its folder
//             and the index), and the file is current but for it when the tables, written without it, are as they stand.
// The takers: every packages/<key>/src/engine (the built stories on the shared engine, drawlab among them) and the two
// templates, tools/packages/template ("the template"), template-globe ("the globe template"), template-net ("the network
// template"), template-cell ("the cell template", S1, 9 December 2026) and template-protein ("the protein template",
// S2, 9 December 2026), template-body ("the body template", S3, 9 December 2026), template-zoom ("the zoom template",
// S4, 9 December 2026) and template-data ("the data template", S5, 9 December 2026). Not the
// studio, which takes its parts through tools/studio/taken.txt (docs/agents/studio.md, "Shared engine parts").
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GROUPS, groupNames, engineFile, hasEngine, resolve, DEFAULTABLE, DEFAULTS } from './groups.mjs';
import { parts } from './parts.mjs';
import { usesTable } from './uses.mjs';
import { storyFiles } from './story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const ARGS = process.argv.slice(2), check = ARGS.includes('--check');
const files = ARGS.filter(a => !a.startsWith('--'));
const OPEN = /^<!-- takenby: (\S+)(.*?) \(tools\/engine\/takenby\.mjs\) -->$/, CLOSE = '<!-- /takenby -->';
const isGroup = g => Object.prototype.hasOwnProperty.call(GROUPS, g);
const USE = /^\/\/#use (.+)$/;

// ---- what each taker takes
// takers: [{ name, label, src, story }] (label: as a table writes it)
export function takers(root = ROOT) {
  const P = path.join(root, 'packages'), out = [];
  for (const k of fs.readdirSync(P).sort()) {
    const src = path.join(P, k, 'src');
    if (fs.existsSync(path.join(src, 'engine'))) out.push({ name: k, label: k, src, story: true });
  }
  for (const [k, label] of [['template', 'the template'], ['template-globe', 'the globe template'], ['template-net', 'the network template'], ['template-cell', 'the cell template'], ['template-protein', 'the protein template'], ['template-body', 'the body template'], ['template-zoom', 'the zoom template'], ['template-data', 'the data template']]) {
    const src = path.join(root, 'tools', 'packages', k);
    if (fs.existsSync(path.join(src, 'engine'))) out.push({ name: k, label, src, story: false });
  }
  return out;
}
// what every taker takes: { takes: Map('area name' -> [{ who, group, def }]), named: Map(group -> [{ who, drops, def }]) }
// (group: the group on the //#use line that brings the part, null for a part named alone; def: the engine file is a
// default's)
export function survey(T = takers()) {
  const takes = new Map(), named = new Map(Object.keys(GROUPS).map(g => [g, []]));
  const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); const L = m.get(k); if (!L.some(x => x.who === v.who)) L.push(v); };
  for (const t of T) {
    const own = fs.readdirSync(path.join(t.src, 'engine')).filter(f => /^e\d.*\.js$/.test(f)).map(f => f.slice(0, -3));
    const areas = [...new Set([...own, ...DEFAULTABLE.filter(f => hasEngine(t.src, f))])].sort();
    // (as the build reads them, F2: the parts the build adds for the rows of PANES among them; a taker without the seven
    // engine files, which no build takes, is read file by file)
    let F = null;
    try { F = new Map(storyFiles(t.src, t.name).map(e => [e.area, e])); } catch (e) { /* read each alone below */ }
    for (const area of areas) {
      const ef = (F && F.get(area)) || engineFile(t.src, area);
      for (const u of ef.uses) {
        let group = null;
        if (u.via) { const gs = USE.exec(u.via)[1].trim().split(/\s+/).filter(n => n[0] === '@').map(n => n.slice(1)); group = gs.find(g => isGroup(g) && groupNames(g).includes(u.name)) || null; }
        add(takes, area + ' ' + u.name, { who: t, group, def: ef.isDefault });
      }
      ef.raw.split('\n').forEach((l, i) => {
        const m = USE.exec(l.replace(/\r$/, ''));
        if (!m) return;
        const toks = m[1].trim().split(/\s+/), drops = toks.filter(n => n[0] === '-').map(n => n.slice(1));
        // (a group line of the default an //#extend file adds to counts as taken through the default)
        const def = ef.isDefault || !!(ef.lines && ef.lines[i] && ef.lines[i][2]);
        for (const n of toks) if (n[0] === '@' && named.has(n.slice(1))) add(named, n.slice(1), { who: t, drops: drops.filter(d => groupNames(n.slice(1)).includes(d)), def });
      });
    }
  }
  return { takes, named };
}

// ---- the words of a cell
const code = s => '`' + s + '`';
// a list of takers: the stories by key (every story but a few, where only a few are missing), then the templates
function who(list, T, opts = {}) {
  const all = T.filter(t => t.story).map(t => t.name), st = list.filter(x => x.who.story), tp = list.filter(x => !x.who.story);
  const name = x => x.who.label + (opts.drops && x.drops && x.drops.length ? ` (${x.drops.map(d => code('-' + d)).join(' ')})` : '');
  const keys = new Set(st.map(x => x.who.name)), miss = all.filter(k => !keys.has(k));
  const dropped = opts.drops ? st.filter(x => x.drops && x.drops.length) : [];
  let s;
  if (st.length && miss.length && miss.length <= 3 && st.length >= all.length / 2) {
    s = `every story but ${miss.join(', ')} (${st.length})` + (dropped.length ? `; ${dropped.map(name).join(', ')}` : '');
  } else s = st.length ? (st.length >= 5 ? `${st.length}: ` : '') + st.sort((a, b) => (a.who.name < b.who.name ? -1 : 1)).map(name).join(', ') : '';
  if (tp.length) s += (s ? '; ' : '') + tp.map(name).join(', ');
  return s || 'none';
}
// a part's takers: the groups that bring it (each with its takers), then who names it alone
function partCell(area, n, S, T) {
  const L = S.takes.get(area + ' ' + n) || [], by = new Map();
  for (const x of L) { const g = x.group ? '@' + x.group : ''; if (!by.has(g)) by.set(g, []); by.get(g).push(x); }
  const out = [];
  for (const [g, xs] of [...by].sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : a[0] < b[0] ? -1 : 1))) out.push(g ? `${code(g)} (${who(xs, T)})` : who(xs, T));
  return out.length ? out.join(', ') : 'none';
}
// a group's Named by: who names it in its own files, and who takes it through a default file
function groupCell(g, S, T) {
  const L = S.named.get(g) || [], own = L.filter(x => !x.def), def = L.filter(x => x.def), out = [];
  if (own.length) out.push(who(own, T, { drops: true }));
  if (def.length) out.push(`through ${code(`defaults/${GROUPS[g].area}.js`)} (${who(def, T, { drops: true })})`);
  return out.length ? out.join('; ') : 'none (inside another group only)';
}

// ---- a table's lines
const cells = l => l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map(c => c.trim());
const row = cs => '| ' + cs.join(' | ') + ' |';
const names = c => [...c.matchAll(/`([^`]+)`/g)].map(m => m[1]);
function table(lines) {
  const at = lines.findIndex(l => /^\|/.test(l));
  if (at < 0 || !/^\|[\s|:-]+\|$/.test(lines[at + 1] || '')) throw new Error('no table (a header row and its | --- | row)');
  let end = at + 2;
  while (end < lines.length && /^\|/.test(lines[end])) end++;
  return { at, end, head: cells(lines[at]), rows: lines.slice(at + 2, end).map(cells) };
}
function rewrite(lines, t, head, rows) { return [...lines.slice(0, t.at), row(head), row(head.map(() => '---')), ...rows.map(row), ...lines.slice(t.end)]; }

// ---- each kind: the region's lines -> its lines as they should be
const KINDS = {
  groups(lines, args, ctx) {
    const t = table(lines), H = t.head, col = re => H.findIndex(h => re.test(h));
    const ci = { g: 0, area: col(/^Area$/), n: col(/^Parts$/), by: col(/^Named by/) };
    if (ci.area < 0 || ci.n < 0 || ci.by < 0) throw new Error('the groups table needs the columns Area, Parts and Named by');
    H[ci.by] = 'Named by (`takenby.mjs`)';
    const want = Object.keys(GROUPS), rows = [];
    for (const g of want) {
      const r = t.rows.find(r => names(r[0])[0] === '@' + g) || H.map((h, i) => (i === 0 ? code('@' + g) : '(to write)'));
      r[ci.area] = code(GROUPS[g].area); r[ci.n] = String(groupNames(g).length); r[ci.by] = groupCell(g, ctx.S, ctx.T);
      rows.push(r);
    }
    return rewrite(lines, t, H, rows);
  },
  parts(lines, args, ctx) {
    const t = table(lines), H = t.head, ai = H.findIndex(h => /^Area$/.test(h)), pi = H.findIndex(h => /^Part$/.test(h)), ti = H.findIndex(h => /^Taken by/.test(h));
    if (ai < 0 || pi < 0 || ti < 0) throw new Error('the parts table needs the columns Area, Part and Taken by');
    H[ti] = 'Taken by (`takenby.mjs`)';
    for (const r of t.rows) {
      const area = names(r[ai])[0], ns = names(r[pi]);
      for (const n of ns) if (!parts(area).has(n)) throw new Error(`tools/engine/${area}.js has no part ${n} (the row ${r[pi]})`);
      const cs = ns.map(n => partCell(area, n, ctx.S, ctx.T));
      r[ti] = new Set(cs).size <= 1 ? cs[0] || 'none' : ns.map((n, i) => `${code(n)}: ${cs[i]}`).join('; ');
    }
    return rewrite(lines, t, H, t.rows);
  },
  list(lines, args, ctx) {
    const rows = [];
    for (const a of args) {
      const m = /^(e\d\w*):(.+)$/.exec(a);
      if (!m) throw new Error(`${a}: write <area>:<name>,<name>`);
      const [, area, list] = m;
      for (const n of list.split(',')) {
        let cell;
        if (n[0] === '@') {
          if (!isGroup(n.slice(1)) || GROUPS[n.slice(1)].area !== area) throw new Error(`${n} is no group of ${area}`);
          cell = groupCell(n.slice(1), ctx.S, ctx.T);
        } else {
          if (!parts(area).has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`);
          cell = partCell(area, n, ctx.S, ctx.T);
        }
        const last = rows[rows.length - 1];
        if (last && last.area === area && last.cell === cell) last.ns.push(n); else rows.push({ area, ns: [n], cell });
      }
    }
    return ['', row(['Area', 'Parts', 'Taken by']), row(['---', '---', '---']), ...rows.map(r => row([code(r.area), r.ns.map(code).join(', '), r.cell])), ''];
  },
  defaults(lines, args, ctx) {
    const norm = t => t.split('\n').filter(l => /\S/.test(l) && !/^\s*\/\/(?!#use |@@)/.test(l)).join('\n');
    const rows = [];
    for (const f of DEFAULTABLE) {
      const def = path.join(DEFAULTS, f + '.js');
      if (!fs.existsSync(def)) continue;
      const want = resolve(fs.readFileSync(def, 'utf8'), f).text, take = [], ext = [], same = [], near = [];
      for (const t of ctx.T) {
        if (!fs.existsSync(path.join(t.src, 'engine', f + '.js'))) { take.push({ who: t }); continue; }
        // (the story's own file as written, deliberately not storyFiles: whether that file may go is a question of its
        // text. The row parts the build adds stay the same without it: an //#extend file's go to the default's text in
        // its place, and a whole copy that builds lacks none, so the default gets none added either)
        const e = engineFile(t.src, f), own = e.text;
        if (own === want) same.push({ who: t });
        else if (e.extends) ext.push({ who: t, drops: e.drops });
        else if (norm(own) === norm(want)) near.push({ who: t });
      }
      rows.push([code(`defaults/${f}.js`), who(take, ctx.T), ext.length ? who(ext, ctx.T, { drops: true }) : 'none', same.length ? who(same, ctx.T) : 'none', near.length ? who(near, ctx.T) : 'none']);
    }
    return ['', row(['Default', 'Taken by', 'Extended by (`//#extend`, with its drops)', 'Its own file the same (it may go)', 'Its own file the same but for comment and blank lines']), row(['---', '---', '---', '---', '---']), ...rows.map(row), ''];
  },
  async uses(lines, args, ctx) {
    const { table: U, errors } = await usesTable(ROOT);
    if (errors.length) throw new Error(`a build's --uses failed: ${errors.map(e => e.key + ': ' + e.error).join('; ')}`);
    // (ctx.skip: the new stories a --check leaves out, below)
    for (const k of ctx.skip || []) delete U[k];
    const by = new Map();
    for (const [k, L] of Object.entries(U)) for (const u of L) { if (!by.has(u.rel)) by.set(u.rel, []); const s = by.get(u.rel); if (!s.includes(k)) s.push(k); }
    const takersN = Object.values(U).filter(L => L.length).length, owners = new Set([...by.keys()].map(f => f.split('/')[1]));
    // (and the stories these tables cover, recorded: --check knows a new story from it, below)
    return ['', `${takersN} of ${Object.keys(U).length} built stories take ${by.size} files of ${owners.size} others (each build's \`--uses\`, \`node tools/engine/uses.mjs\`):`, '',
      row(['File taken', 'Taken by (besides its own story)']), row(['---', '---']), ...[...by.keys()].sort().map(f => row([code(f), by.get(f).sort().join(', ')])), '',
      `${COVERS}${ctx.T.filter(t => t.story).map(t => t.name).join(' ')} -->`, ''];
  },
};

// (the line the uses table ends with: every story the file's tables cover, as they were last written)
const COVERS = '<!-- the stories these tables cover (tools/engine/takenby.mjs; a story not named here is new): ';
// ---- a file: its regions found, each made afresh
export async function current(text, ctx) {
  const L = text.split('\n'), out = [], bad = [];
  let i = 0, n = 0;
  while (i < L.length) {
    const m = OPEN.exec(L[i]);
    if (!m) { if (/^<!-- \/?takenby/.test(L[i])) bad.push(`line ${i + 1}: ${L[i].slice(0, 80)} is no marker (<!-- takenby: <kind> ... (tools/engine/takenby.mjs) --> ... <!-- /takenby -->)`); out.push(L[i++]); continue; }
    const end = L.indexOf(CLOSE, i + 1);
    if (end < 0) { bad.push(`line ${i + 1}: no ${CLOSE} after it`); out.push(L[i++]); continue; }
    const [, kind, rest] = m, args = rest.trim() ? rest.trim().split(/\s+/) : [];
    let body = L.slice(i + 1, end);
    if (!KINDS[kind]) bad.push(`line ${i + 1}: no kind ${kind} (${Object.keys(KINDS).join(', ')})`);
    else { try { body = await KINDS[kind](body, args, ctx); } catch (e) { bad.push(`line ${i + 1} (${kind}): ${e.message}`); } }
    out.push(L[i], ...body, CLOSE);
    n++; i = end + 1;
  }
  return { text: out.join('\n'), n, bad };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const T = takers(), ctx = { T, S: survey(T) };
  let stale = 0;
  for (const f of files.length ? files : ['tools/engine/SPEC.md']) {
    const p = path.resolve(files.length ? process.cwd() : ROOT, f);
    if (!fs.existsSync(p)) { console.log(`${f}: not there`); stale++; continue; }
    const text = fs.readFileSync(p, 'utf8'), r = await current(text, ctx);
    for (const b of r.bad) console.log(`${f}: ${b}`);
    if (r.bad.length) { stale++; continue; }
    if (r.text === text) { console.log(`${f}: current (${r.n} tables of who takes what)`); continue; }
    // (the second modularity review, row 5) a new story is named in these tables at the next release, as the other files
    // brought up to date then (AGENTS.md: a story's branch touches only its folder and the index): a story not in the list
    // of those the tables cover (COVERS, recorded when they were last written), left out, and the tables then current, is
    // a note, not a failure. A file without that line has no allowance
    if (check) {
      const L = text.split('\n').find(l => l.startsWith(COVERS)), had = L ? L.slice(COVERS.length).replace(/ -->$/, '').trim().split(/\s+/).filter(Boolean) : null;
      const fresh = had ? ctx.T.filter(t => t.story && !had.includes(t.name)).map(t => t.name) : [];
      if (fresh.length) {
        const T2 = ctx.T.filter(t => !fresh.includes(t.name)), r2 = await current(text, { T: T2, S: survey(T2), skip: fresh });
        if (!r2.bad.length && r2.text === text) { console.log(`${f}: current but for the new ${fresh.length > 1 ? 'stories' : 'story'} ${fresh.join(', ')}, named in its tables at the next release (node tools/engine/takenby.mjs)`); continue; }
      }
    }
    if (check) {
      const a = text.split('\n'), b = r.text.split('\n'), at = a.findIndex((l, k) => l !== b[k]);
      console.log(`${f}: out of date from line ${at + 1}: run node tools/engine/takenby.mjs${files.length ? ' ' + f : ''}`); stale++; continue;
    }
    fs.writeFileSync(p, r.text); console.log(`${f}: wrote its ${r.n} tables of who takes what`);
  }
  process.exit(stale ? 1 : 0);
}
