// The running record's step lines: a step older than 24 hours moves out of docs/now.md into the month's history file.
// usage (from anywhere): node tools/docs/now.mjs [--check] [--dry] [--now <ISO time>] [--root <dir>]
// docs/now.md keeps, under its heading "## Steps", one line a step, newest first, each stamped in UTC:
//   - **2026-12-14 17:51 UTC** What was done (workflow id, tokens; where the detail is).
// A step may go on over lines indented by two spaces; they move with it. Any other text in the section (its intro) stays.
// A step whose stamp is more than 24 hours before now moves to docs/history/steps-<YYYY-MM>.md (the stamp's month), under
// a heading "## <D Month YYYY>" (newest day first, newest step first within a day); the file is made, with its title,
// when it is missing, and a step already there word for word is not written twice (a second run changes nothing).
// Why a month file and not docs/history.md: history.md is grouped by area (the shell, rooms, stories, studio, testing)
// and holds the owner's reasons behind the rules; a day's steps are a diary, so they go beside the other session records
// in docs/history/, one small file a month that a reader opens at the date.
// --check: writes nothing; exit 1 when a step is older than 24 hours or a bullet in the section has no stamp it can read.
// --dry: writes nothing; prints what would move. --now: the time to count from (default: the clock), for tests.
// --root: the repository folder (default: this file's, two folders up). Exit 2 on a usage error or no Steps section.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const A = process.argv.slice(2);
const val = f => { const i = A.indexOf(f); return i >= 0 ? A[i + 1] : undefined; };
const CHECK = A.includes('--check'), DRY = A.includes('--dry');
const ROOT = path.resolve(val('--root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const NOW = val('--now') ? Date.parse(val('--now')) : Date.now();
if (Number.isNaN(NOW)) { console.log('now.mjs: --now takes an ISO time, such as 2026-12-15T09:00:00Z'); process.exit(2); }
const DAY = 24 * 3600 * 1000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const STAMP = /^- \*\*(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}) UTC\*\*/;
const stampOf = l => { const m = STAMP.exec(l); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : null; };
const dayName = t => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const monthKey = t => new Date(t).toISOString().slice(0, 7);

// items of a block of lines: each bullet with its indented continuation lines; other lines as they are
function items(lines) {
  const out = [];
  for (const l of lines) {
    if (/^- /.test(l)) out.push({ bullet: true, lines: [l], t: stampOf(l) });
    else if (/^ {2}\S/.test(l) && out.length && out[out.length - 1].bullet) out[out.length - 1].lines.push(l);
    else out.push({ bullet: false, lines: [l] });
  }
  return out;
}

const nowFile = path.join(ROOT, 'docs', 'now.md');
if (!fs.existsSync(nowFile)) { console.log(`now.mjs: no ${nowFile}`); process.exit(2); }
const text = fs.readFileSync(nowFile, 'utf8'), L = text.split('\n');
const a = L.findIndex(l => /^## Steps\b/.test(l));
if (a < 0) { console.log('now.mjs: docs/now.md has no "## Steps" section'); process.exit(2); }
let b = L.findIndex((l, i) => i > a && /^## /.test(l)); if (b < 0) b = L.length;
const sec = items(L.slice(a + 1, b));
const old = sec.filter(x => x.bullet && x.t !== null && NOW - x.t > DAY), bad = sec.filter(x => x.bullet && x.t === null);

if (CHECK || DRY) {
  for (const x of bad) console.log(`no stamp it can read: ${x.lines[0].slice(0, 100)}`);
  for (const x of old) console.log(`${CHECK ? 'older than 24 hours' : 'would move'} (to docs/history/steps-${monthKey(x.t)}.md): ${x.lines[0].slice(0, 100)}`);
  if (!old.length && !bad.length) console.log('docs/now.md: every step within 24 hours');
  process.exit(CHECK && (old.length || bad.length) ? 1 : 0);
}
for (const x of bad) console.log(`left in place, no stamp it can read: ${x.lines[0].slice(0, 100)}`);
if (!old.length) { console.log('docs/now.md: nothing older than 24 hours'); process.exit(0); }

// the month files: { head: lines before the first ##, days: Map(dayName -> items) }
const byMonth = new Map();
for (const x of old) { const k = monthKey(x.t); if (!byMonth.has(k)) byMonth.set(k, []); byMonth.get(k).push(x); }
for (const [k, list] of byMonth) {
  const f = path.join(ROOT, 'docs', 'history', `steps-${k}.md`);
  const [y, m] = k.split('-').map(Number);
  let head = [`# Steps, ${MONTHS[m - 1]} ${y}`, '',
    'The step lines of `docs/now.md` once they were more than 24 hours old, moved here by `node tools/docs/now.mjs`,',
    'newest day first, newest step first within a day. Times are UTC. The detail of each step is where its line says.', ''];
  const days = new Map();
  if (fs.existsSync(f)) {
    const H = fs.readFileSync(f, 'utf8').split('\n');
    const first = H.findIndex(l => /^## /.test(l));
    head = first < 0 ? H : H.slice(0, first);
    let cur = null;
    for (const l of (first < 0 ? [] : H.slice(first))) {
      if (/^## /.test(l)) { cur = l.slice(3).trim(); if (!days.has(cur)) days.set(cur, []); continue; }
      days.get(cur).push(l);
    }
    for (const [d, ls] of days) days.set(d, items(ls).filter(x => x.bullet || x.lines[0].trim()));
  }
  for (const x of list) {
    const d = dayName(x.t);
    if (!days.has(d)) days.set(d, []);
    const have = days.get(d);
    if (!have.some(h => h.lines.join('\n') === x.lines.join('\n'))) have.push(x);
  }
  const dayT = d => Date.parse(d + ' UTC') || 0;
  const out = head.slice();
  while (out.length && out[out.length - 1] === '') out.pop();
  out.push('');
  for (const d of [...days.keys()].sort((p, q) => dayT(q) - dayT(p))) {
    const its = days.get(d).slice().sort((p, q) => (q.t ?? -Infinity) - (p.t ?? -Infinity));
    out.push(`## ${d}`, '', ...its.flatMap(x => x.lines), '');
  }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, out.join('\n'));
  console.log(`docs/history/steps-${k}.md: ${list.length} step${list.length === 1 ? '' : 's'} moved in`);
}
const gone = new Set(old);
const kept = sec.filter(x => !gone.has(x)).flatMap(x => x.lines);
fs.writeFileSync(nowFile, L.slice(0, a + 1).concat(kept, L.slice(b)).join('\n'));
console.log(`docs/now.md: ${old.length} step${old.length === 1 ? '' : 's'} older than 24 hours moved out`);
