// Budgets (tools/bench/SPEC.md 25.3): the counts a headset really draws, a story and chapter at a time, kept as a baseline
// per device model (tools/bench/budgets/<device>.json, not served) and compared with a new run.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { die, table, r1, stepOut, cell, ROOT } from './lib.mjs';

export const BASE = join(ROOT, 'tools', 'bench', 'budgets', 'quest-3.json');
// one job a story: open, the budget step (fair settings, the fixed view, expect: the caller adds them), 6 h in the queue
export function budgetJob(key, O) {
  const st = { cmd: 'budget' };
  if (O.sec !== undefined) { const s = +O.sec; if (!(s >= 1 && s <= 10)) die('Usage: --sec 1 to 10'); st.sec = s; }
  if (O.settle !== undefined) { const s = +O.settle; if (!(s >= 0 && s <= 10)) die('Usage: --settle 0 to 10'); st.settle = s; }
  if (O.chapters !== undefined) { const c = String(O.chapters).split(',').map(Number); if (!c.length || !c.every(x => Number.isInteger(x) && x >= 0 && x < 200)) die('Usage: --chapters 0,1,2 (indices from 0)'); st.chapters = c; }
  if (O.why) st.why = true;
  return { v: 1, label: ('budget: ' + key).slice(0, 80), steps: [{ cmd: 'open', story: key }, st], adb: true, limit: 1800, ttl: 6 * 3600 };
}

// what is compared: the device, the eye's size, the view's scale, the views and the view (25.1); '' when the same
const COMP = ['device', 'eyeW', 'eyeH', 'scale', 'views', 'view'];
const differ = (o, b) => COMP.filter(k => b[k] !== undefined && o[k] !== undefined && o[k] !== b[k]).map(k => `${k} ${cell(o[k])} here, ${cell(b[k])} in the baseline`);
// the run's settings (the job's `with`) against the baseline's, when both say: [] when the same (asis is {}: none set)
function withDiff(r, base) {
  const bw = base && base.with, rw = r && r.with;
  if (!bw || !rw || typeof bw !== 'object' || typeof rw !== 'object') return [];
  const ks = [...new Set([...Object.keys(bw), ...Object.keys(rw)])].filter(k => JSON.stringify(rw[k]) !== JSON.stringify(bw[k]));
  const w = x => ks.map(k => k + '=' + (x[k] === undefined ? 'own' : cell(x[k]))).join(',');
  return ks.length ? [`with ${w(rw)} here, ${w(bw)} in the baseline`] : [];
}
const pct = (n, o) => (o ? (n - o) / o * 100 : n ? Infinity : 0);
const sign = v => (v === null || v === undefined ? null : (v > 0 ? '+' : '') + v);
// a change only between two measured numbers (a null is not measured, never 0)
const fin = v => typeof v === 'number' && isFinite(v);
const chg = (n, b) => (fin(n) && fin(b) ? n - b : null);
const unmeasured = (n, b, ks) => ks.some(k => !fin(n[k]) && fin(b[k]));
// (v313, SPEC 25.2) whether the Stories cards' warming was counted: an out's warm (held, or already off, or no Stories
// screen: not counted; an out before v313 has none: counted), a baseline story's warm (false: not counted; none: counted)
const warmCounted = o => !(o && o.warm && (o.warm.held || o.warm.was === 'off' || o.warm.was === 'none'));
// a row's flags against its baseline row: OVER when calls an eye grew more than 5 % and 4 draws, or triangles more than 10 %
function overRow(n, b) {
  const f = [];
  if (n.calls != null && b.calls != null && n.calls - b.calls > 4 && pct(n.calls, b.calls) > 5) f.push('calls');
  if (n.tri != null && b.tri != null && pct(n.tri, b.tri) > 10) f.push('triangles');
  return f;
}
// the run's row: uploads more than 25 % and 256 KB, or programs by more than 2
function overRun(n, b) {
  const f = [];
  if (n.upKB != null && b.upKB != null && n.upKB - b.upKB > 256 && pct(n.upKB, b.upKB) > 25) f.push('uploads');
  if (n.progs != null && b.progs != null && n.progs - b.progs > 2) f.push('programs');
  return f;
}
// the records' budget outs as one table against a baseline (or none): { md, over }
export function budgetMd(recs, base) {
  const rows = [], notes = [];
  let over = false;
  for (const r of recs) {
    const st = stepOut(r, 'budget'), o = st && st.out;
    if (!o || !Array.isArray(o.chapters)) { notes.push(`- job ${r.id || '?'}: no budget out (${r.state || '-'}${st && st.err ? ': ' + st.err : r.why ? ': ' + r.why : ''})`); continue; }
    const B = base && base.stories && base.stories[o.story], dif = base ? differ(o, base).concat(withDiff(r, base)) : [];
    const rel = r.result && r.result.report && r.result.report.release, brel = (B && B.release) || (base && base.release);
    if (B && rel && brel && rel !== brel) notes.push(`- ${o.story}: measured in ${rel}, the baseline in ${brel}.`);
    const nc = dif.length ? 'NOT COMPARABLE' : '';
    if (dif.length) notes.push(`- ${o.story} (job ${r.id || '-'}): NOT COMPARABLE: ${dif.join(', ')}.`);
    if (base && !B) notes.push(`- ${o.story}: not in the baseline.`);
    if (B && warmCounted(o) !== (B.warm !== false)) notes.push(`- ${o.story}: the Stories cards' warming (v271) counted ${warmCounted(o) ? 'here, not in the baseline' : 'in the baseline (written before v313), not here'}: its draws and uploads make the rows differ by that much (write a new baseline from a run of the same kind).`);
    if (B && B.fp && o.fp && !String(B.fp).startsWith(o.fp) && !String(o.fp).startsWith(B.fp)) notes.push(`- ${o.story}: its fingerprint ${String(o.fp).slice(0, 8)} differs from the baseline's ${String(B.fp).slice(0, 8)} (changed since then).`);
    const line = (what, n, b) => {
      const f = b && !nc ? overRow(n, b) : [];
      if (f.length) over = true;
      const nm = b && unmeasured(n, b, ['calls', 'tri']) ? 'NOT MEASURED' : '';
      rows.push([o.story, what, r1(n.calls), b ? r1(b.calls) : null, b ? sign(r1(chg(n.calls, b.calls))) : null, r1(n.tri), b ? r1(b.tri) : null, b ? sign(r1(chg(n.tri, b.tri))) : null, r1(n.pts), r1(n.lines), nc || (f.length ? 'OVER (' + f.join(', ') + ')' : nm || (b ? 'ok' : '-'))]);
    };
    const bch = {}; for (const c of (B && B.chapters) || []) bch[c.ch] = c;
    for (const c of o.chapters) line('chapter ' + (c.ch + 1), c, bch[c.ch]);
    if (o.explore) line('explore', o.explore, B && B.explore && Object.keys(B.explore).length ? B.explore : null);
    // (the run's row: programs, uploads, textures and geometries depend on what was visited before; a run with a chapter list has none)
    const R = o.run, BR = B && B.run;
    const why = !R ? 'NOT COMPARABLE (a chapter list: no run)' : B && !BR ? 'NOT COMPARABLE (the baseline\'s run had a chapter list)' : nc;
    const f = R && BR && !why ? overRun(R, BR) : [];
    if (f.length) over = true;
    const nmR = R && BR && unmeasured(R, BR, ['upKB', 'progs']) ? 'NOT MEASURED' : '';
    rows.push([o.story, 'run', R ? 'up ' + cell(R.upKB) + ' KB' : null, BR ? 'up ' + cell(BR.upKB) + ' KB' : null, R && BR ? sign(chg(R.upKB, BR.upKB)) : null, R ? cell(R.progs) + ' programs' : null, BR ? cell(BR.progs) + ' programs' : null, R && BR ? sign(chg(R.progs, BR.progs)) : null, R ? cell(R.tex) + ' tex' : null, R ? cell(R.geo) + ' geo' : null, why || (f.length ? 'OVER (' + f.join(', ') + ')' : nmR || (BR ? 'ok' : '-'))]);
  }
  const L = ['# Budgets: what the headset draws' + (base ? ` (against ${base.device || '?'}, ${base.release || '?'}, ${base.at || '?'})` : ''), ''];
  L.push(rows.length ? table(['story', 'chapter', 'calls an eye', 'baseline', 'change', 'tris k', 'baseline', 'change', 'points', 'lines k', 'flag'], rows) : 'No budget runs.');
  if (notes.length) L.push('', ...notes);
  L.push('', '(calls an eye, tris k, points, lines k: what one eye draws, a mean over the segment; OVER: calls more than 5 % and 4 draws, triangles more than 10 %, the run\'s uploads more than 25 % and 256 KB, or its programs by more than 2; NOT COMPARABLE: another device, eye size, scale, views, view or settings (with), or for the run a chapter list; NOT MEASURED: no count now where the baseline has one.)');
  // (7 December 2026, SPEC 25.2) what was uploaded: each run's top rows by kind and its chapters' up, never in a baseline
  for (const r of recs) { const o = (stepOut(r, 'budget') || {}).out; if (o && Array.isArray(o.chapters)) L.push(...upMd(o)); }
  return { md: L.join('\n') + '\n', over };
}
// a budget out's uploads: the run's top rows by kind (out.run.by) and a line of each row's up; [] when it has neither
const r2s = x => String(Math.round(x * 100) / 100);
export const sizeOf = b => (b.bytes !== undefined ? (b.bytes >= 1048576 ? r2s(b.bytes / 1048576) + ' MB' : b.bytes >= 1024 ? r2s(b.bytes / 1024) + ' KB' : cell(b.bytes) + ' B') : cell(b.w) + ' x ' + cell(b.h) + (b.d ? ' x ' + b.d : ''));
export function upMd(o) {
  const L = [], by = o.run && Array.isArray(o.run.by) ? o.run.by : null, ups = o.chapters.filter(c => c.up != null).map(c => `${c.ch + 1}: ${c.up}`);
  if (o.explore && o.explore.up != null) ups.push('explore: ' + o.explore.up);
  if (by && by.length) {
    const at = by.some(b => b.at);
    L.push('', `Uploads of ${o.story} by kind (the top ${by.length} of ${cell(o.run.kinds)} by bytes, of ${cell(o.run.upKB)} KB; size: a texture's width x height, a buffer's bytes up to a power of two):`, '');
    L.push(table(['call', 'source', 'size', 'calls', 'objects', 'KB'].concat(at ? ['first from'] : []), by.map(b => [b.fn, b.src, sizeOf(b), b.n, b.objs, b.KB].concat(at ? [b.at ? String(b.at).replace(/\|/g, '/') : null] : []))));
  }
  if (ups.length) L.push('', `Uploads of ${o.story} by chapter, KB from its seek to the end of its measure: ${ups.join(', ')}.`);
  return L;
}
// a baseline written from the runs (the integrator commits it): one device, eye size, scale, views and view for all;
// merged into the file's own when it has one of the same, so a story measured again replaces only its own entry
export function budgetWrite(recs, file) {
  const outs = recs.map(r => ({ r, o: (stepOut(r, 'budget') || {}).out })).filter(x => x.o && Array.isArray(x.o.chapters));
  if (!outs.length) die('No budget runs to write a baseline from.');
  const f = outs[0].o, bad = outs.filter(x => differ(x.o, f).length);
  if (bad.length) die(`Not one baseline: ${bad.map(x => x.o.story + ' ' + differ(x.o, f).join(', ')).join('; ')}.`);
  const R0 = (outs[0].r.result && outs[0].r.result.report) || {};
  const pick = c => ({ ch: c.ch, calls: c.calls, callsMax: c.callsMax, tri: c.tri, triMax: c.triMax, pts: c.pts, lines: c.lines });
  const b = { v: 1, device: f.device, release: R0.release || '', at: new Date().toISOString().slice(0, 10), jobs: outs.map(x => x.r.id).filter(Boolean), view: f.view || 'fixed', with: outs[0].r.with || {},
    eyeW: f.eyeW, eyeH: f.eyeH, scale: f.scale, views: f.views, stories: {} };
  for (const { r, o } of outs) b.stories[o.story] = { fp: o.fp, release: ((r.result && r.result.report) || {}).release || b.release, at: b.at, chapters: o.chapters.map(pick), explore: o.explore ? pick(o.explore) : {}, ...(warmCounted(o) ? {} : { warm: false }), ...(o.run ? { run: { upKB: o.run.upKB, progs: o.run.progs } } : {}) };
  const old = readBase(file);
  if (old && old.stories && Object.keys(old.stories).length) {
    const dif = differ(f, old);
    if (dif.length) die(`${file} holds a baseline of another kind (${dif.join(', ')}): write to another file, or move that one aside by hand first.`);
    // (its other stories kept, each with the release and date it was measured in)
    for (const [k, v] of Object.entries(old.stories)) if (!b.stories[k]) b.stories[k] = Object.assign({ release: old.release, at: old.at }, v);
    b.jobs = [...new Set([...(old.jobs || []), ...b.jobs])];
  }
  mkdirSync(dirname(resolve(file)), { recursive: true });
  writeFileSync(file, JSON.stringify(b, null, 2) + '\n');
  return b;
}
export function readBase(file) {
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { die(file + ' is not JSON: ' + e.message); }
}
// the stories whose checkout fingerprint differs from the baseline's, or that it lacks (no relay)
export function budgetStale(file, root = ROOT) {
  const base = readBase(file);
  let idx = null;
  try { idx = JSON.parse(readFileSync(join(root, 'packages', 'index.json'), 'utf8')); } catch (e) { die('No packages/index.json: node tools/packages/scan.mjs'); }
  const L = [], S = (base && base.stories) || {};
  for (const p of (idx.packages || []).filter(p => p && p.key && p.list !== 'hidden')) {
    const b = S[p.key];
    if (!b) L.push([p.key, String(p.fp).slice(0, 8), '-', 'not in the baseline']);
    else if (!String(p.fp).startsWith(b.fp) && !String(b.fp).startsWith(p.fp)) L.push([p.key, String(p.fp).slice(0, 8), String(b.fp).slice(0, 8), 'changed since its counts were measured on the headset']);
  }
  const head = base ? `Against ${file} (${base.device || '?'}, ${base.release || '?'}, ${base.at || '?'}).` : `No baseline yet (${file}): every story is unmeasured.`;
  return head + '\n\n' + (L.length ? table(['story', 'checkout fp', 'baseline fp', ''], L) + '\n\nMeasure them: node tools/bench/bench.mjs budget ' + L.map(x => x[0]).join(' ') : 'Every story is as measured.') + '\n';
}
