#!/usr/bin/env node
// node tools/logbook/chart.mjs steps|gpu|whole <id|file.json> [...] --out <file.png> [--labels "a,b"] [--steps ...] [--title ...] [--hz n]
// Frame-time charts for the developer logbook (tools/logbook/README.md, "Charts"), one command a picture and no tokens
// (the owner, 8 December 2026: "The developer blog could do with some cool graphs for frametimes comparisons etc but only
// if its cheap to create them", "by cheap i mean we should use some terminal tool or something so no tokens are wasted").
// It reads headset bench jobs (an id at the test relay, read as tools/bench/bench.mjs reads it, through its call() with
// NOTES_RELAY and NOTES_TOKEN; or a file `bench.mjs show <id> --json` wrote), draws the chart as SVG here and takes a PNG
// of it with Playwright's Chromium (1,200 px wide, scale 1), the SVG kept beside the PNG. It only reads: it never posts a
// job. The password goes only into call()'s Authorization header, never into a file, a line it prints or the picture.
//   steps  two to four jobs (one works too) compared step by step: a row a measured step, a bar a job for the mean ms, a tick
//          for the 95th percentile, a dot for the worst frame, the frame budget (1000 / Hz) dashed red; beside it, as a
//          chart of its own on the same rows, the missed frames.
//   gpu    the same, with a third chart on the rows: the headset's GPU busy (%) over each step (adb VrApi, adb.vrapi.per).
//   whole  one or two `bench.mjs whole <key>` jobs: the mean ms of each 5 s slice over story time, chapter starts as faint
//          lines with their numbers, the budget; under it the missed frames of each slice.
// Colours: the categorical order blue, orange, aqua, yellow for jobs 1 to 4, never cycled; text in dark grey; the light
// surface. The numbers are printed as a Markdown table too (the picture's table view). --out must end in .png and lie
// outside the repository (charts go into a logbook folder in a scratch place, as tools/logbook/pull.mjs's folder).
// Exits 0 done, 1 a job without the figures asked for or a failed render, 2 a usage error.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '..', '..');
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600'];
const C = { ink: '#1f2933', ink2: '#4b5563', grid: '#e5e9ef', axis: '#b9c1cc', zebra: '#f5f7fa', surface: '#ffffff', red: '#dc3c3d', chapter: '#d3d9e1' };
export const W = 1200;
const FONT = 'B612, DejaVu Sans, Arial, sans-serif';
export const USAGE = `usage: node tools/logbook/chart.mjs <kind> <id|file.json> [<id|file.json> ...] --out <file.png> [options]
  kinds:
    steps   2 to 4 jobs (1 works) compared step by step: mean ms (bar), 95th percentile (tick), worst frame (dot),
            the frame budget (dashed red), and the missed frames beside it
    gpu     the same, with the headset's GPU busy (%) per step as a third chart
    whole   1 or 2 "bench.mjs whole <key>" jobs: ms over story time, chapter starts, missed frames under it
  <id>      a bench job's id at the test relay (NOTES_RELAY, NOTES_TOKEN as bench.mjs; in a cloud session
            NODE_USE_ENV_PROXY=1), or a file "bench.mjs show <id> --json" wrote
  --out <file.png>     where the PNG goes (the SVG beside it); never inside the repository
  --labels "a,b"       each job's name in the legend (default: its release, as the job's report gives it)
  --steps "a,b"|/re/   steps and gpu: only these measured steps (names as the plan gives them, with or without the
                       words every name shares), or those a regular expression /.../i matches (default: every one)
  --title "..."        the chart's title (default from the first job's label)
  --hz <n>             the refresh rate for the budget line (default: the job's own, else 120)
  --help               this`;

// ---- reading a job's record
const fail = (m, code = 1) => { const e = new Error(m); e.code = code; throw e; };
export function metaOf(rec) {
  const R = (rec.result && rec.result.report) || {}, at = rec.ended || (rec.result && rec.result.t1) || rec.taken || rec.at;
  return { id: rec.id || '', label: rec.label || '', release: R.release || '', model: R.model || R.device || '', hs: rec.hs || (rec.result && rec.result.hs) || '', at: at || 0, hz: +(rec.with && rec.with.hz) || 0, state: rec.state || '' };
}
// the steps that measured frames (a measure step's out: n, mean, p95, max, miss), each with its plan name and GPU busy
export function measuredSteps(rec) {
  const S = (rec.result && rec.result.steps) || [], plan = rec.steps || [], per = (rec.adb && rec.adb.vrapi && rec.adb.vrapi.per) || [];
  const out = [], seen = {};
  S.forEach((s, k) => {
    const o = s && s.out, i = s && typeof s.i === 'number' ? s.i : k;
    if (!o || typeof o.mean !== 'number' || typeof o.n !== 'number' || !o.n) return;
    const p = plan[i] || {}, base = String(p.name || o.key || p.label || (s.cmd + ' ' + (i + 1))).replace(/\s+/g, ' ').trim();
    seen[base] = (seen[base] || 0) + 1;
    const g = per.find(x => x && x.i === i);
    out.push({ i, key: seen[base] > 1 ? base + ' (' + seen[base] + ')' : base, mean: o.mean, p95: o.p95, max: o.max, miss: o.miss || 0, hz: o.hz, gpu: g && typeof g.gpuPct === 'number' ? Math.round(g.gpuPct * 100) : null });
  });
  return out;
}
// a whole-story run's script step (tools/bench/whole-step.js): its slices [t, chapter, mean, missed, worst] and chapters
export function wholeOf(rec) {
  const st = ((rec.result && rec.result.steps) || []).find(s => s && s.cmd === 'script' && s.out && Array.isArray(s.out.chapters) && Array.isArray(s.out.slices));
  if (!st) return null;
  const w = st.out;
  return { story: w.story, sl: w.sl || 5, slices: w.slices.map(x => ({ t: x[0], ch: x[1], mean: x[2], miss: x[3], max: x[4] })).filter(x => typeof x.t === 'number' && typeof x.mean === 'number'),
    chapters: w.chapters.map(c => ({ ch: c.ch, from: c.from, sec: c.sec, mean: c.mean, miss: c.miss })).sort((a, b) => a.from - b.from) };
}

// ---- small SVG helpers
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// a text's width in B612 (about 0.5 em measured; 0.54 so a label never runs into the next), for the layout only
export const tw = (s, size) => String(s).length * size * 0.54;
const fit = (s, size, w) => { s = String(s); if (tw(s, size) <= w) return s; let n = Math.max(1, Math.floor(w / (size * 0.54)) - 1); return s.slice(0, n).trimEnd() + '…'; };
const T = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.size || 12}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.weight ? ` font-weight="${o.weight}"` : ''} fill="${o.fill || C.ink}">${esc(s)}</text>`;
const L = (x1, y1, x2, y2, stroke, o = {}) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}/>`;
// a horizontal bar from the baseline x0 to x1, its data end rounded (at most 4 px), square at the baseline
function hbar(x0, x1, y, h, fill) {
  const w = x1 - x0;
  if (w < 0.5) return '';
  const r = Math.min(4, h / 2, w);
  return `<path class="bar" d="M${r1(x0)} ${r1(y)}H${r1(x1 - r)}Q${r1(x1)} ${r1(y)} ${r1(x1)} ${r1(y + r)}V${r1(y + h - r)}Q${r1(x1)} ${r1(y + h)} ${r1(x1 - r)} ${r1(y + h)}H${r1(x0)}Z" fill="${fill}"/>`;
}
// round ticks from lo to hi (steps of 1, 2, 2.5 or 5 times a power of ten)
export function ticks(lo, hi, n = 5) {
  if (!(hi > lo)) hi = lo + 1;
  const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step, list = [];
  for (let v = a; v <= b + step / 1e6; v += step) list.push(+v.toFixed(6));
  return { lo: a, hi: b, list };
}
const tickText = v => (Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : String(r2(v)));
const dateOf = ms => (ms ? new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '');
const uniq = a => [...new Set(a.filter(Boolean))];
// the font: the app's own B612 (fonts/, OFL), put into the SVG so it looks the same wherever it is opened
function fontFaces() {
  const face = (file, weight) => { try { return `@font-face{font-family:B612;font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(REPO, 'fonts', file)).toString('base64')}) format('woff2')}`; } catch (e) { return ''; } };
  return face('B612-Regular.woff2', 400) + face('B612-Bold.woff2', 700);
}
const svgDoc = (w, h, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}" role="img" aria-label="${esc(title)}">\n` +
  `<style>${fontFaces()}</style>\n<rect width="${w}" height="${h}" fill="${C.surface}"/>\n${body}\n</svg>\n`;

// the title, the line under it (device, refresh rate, date) and the legend; returns its SVG and the y below it
function header(title, sub, items, x0, x1) {
  const out = [T(x0, 36, fit(title, 21, x1 - x0), { size: 21, weight: 700 })];
  let y = 60;
  for (const s of sub) { out.push(T(x0, y, fit(s, 13, x1 - x0), { size: 13, fill: C.ink2 })); y += 19; }
  y += 8;
  let x = x0;
  for (const it of items) {
    const w = 18 + tw(it.label, 13) + 20;
    if (x > x0 && x + w > x1) { x = x0; y += 22; }
    out.push(it.mark(x, y - 9), T(x + 18, y, it.label, { size: 13 }));
    x += w;
  }
  return { svg: out.join('\n'), y: y + 14 };
}
const swatch = c => (x, y) => `<rect x="${x}" y="${y - 1}" width="12" height="12" rx="3" fill="${c}"/>`;
const keyBudget = (x, y) => L(x, y + 5, x + 14, y + 5, C.red, { w: 2, dash: '4 3' });
const keyTick = (x, y) => L(x + 6, y - 2, x + 6, y + 12, C.ink, { w: 2 });
const keyDot = (x, y) => `<circle cx="${x + 6}" cy="${y + 5}" r="4" fill="${C.ink2}" stroke="${C.surface}" stroke-width="2"/>`;
const keyChapter = (x, y) => L(x + 6, y - 2, x + 6, y + 12, '#9aa5b4', { w: 1 });
function foot(lines, x0, x1, y) {
  const out = [];
  for (const s of lines) {
    let line = '';
    for (const w of s.split(' ')) { if (line && tw(line + ' ' + w, 11) > x1 - x0) { out.push(T(x0, y, line, { size: 11, fill: C.ink2 })); y += 16; line = w; } else line = line ? line + ' ' + w : w; }
    if (line) { out.push(T(x0, y, line, { size: 11, fill: C.ink2 })); y += 16; }
  }
  return { svg: out.join('\n'), y };
}
function deviceLine(jobs, hzs) {
  const devs = uniq(jobs.map(j => [j.meta.model || 'headset', j.name ? j.name : '', j.meta.hs ? '(page ' + j.meta.hs + ')' : ''].filter(Boolean).join(' ')));
  return [devs.join('; '), hzs.map(h => h + ' Hz').join(', '), uniq(jobs.map(j => dateOf(j.meta.at))).join(', ')].filter(Boolean).join(' · ');
}
const idLine = jobs => 'Jobs: ' + jobs.map(j => j.meta.id + (j.label !== j.meta.id ? ' (' + j.label + ')' : '')).join(', ') + '. Drawn by tools/logbook/chart.mjs from the headset bench\'s records.';
// a Markdown table (the picture's table view, printed)
const mdTable = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => ' --- |').join(''), ...rows.map(r => '| ' + r.map(v => (v == null || v === '' ? '-' : String(v))).join(' | ') + ' |')].join('\n');

// ---- the steps (and gpu) chart: a row a step, the panels beside each other on the same rows
export function stepsChart(jobs, o = {}) {
  if (!jobs.length || jobs.length > 4) fail('steps: one to four jobs', 2);
  jobs.forEach(j => { if (!j.steps.length) fail(`${j.meta.id || j.label}: no measured steps in this record` + (j.meta.state && j.meta.state !== 'done' ? ` (the job is ${j.meta.state})` : ''), 1); });
  // rows: the first job's order, then any step only a later job has
  const keys = [];
  for (const j of jobs) for (const s of j.steps) if (!keys.includes(s.key)) keys.push(s.key);
  // the words every name shares at its start (the plan's "memes ..."), left out of the row labels and said in the foot
  const words = keys.map(k => k.split(' '));
  let common = 0;
  while (keys.length > 1 && words.every(w => w.length > common + 1 && w[common] === words[0][common])) common++;
  const short = k => k.split(' ').slice(common).join(' ');
  let rows = keys;
  if (o.steps) {
    const m = /^\/(.+)\/([a-z]*)$/.exec(o.steps);
    if (m) { const re = new RegExp(m[1], m[2] || 'i'); rows = keys.filter(k => re.test(k)); }
    else { const want = o.steps.split(',').map(s => s.trim().toLowerCase()).filter(Boolean); rows = keys.filter(k => want.includes(k.toLowerCase()) || want.includes(short(k).toLowerCase())); }
    if (!rows.length) fail(`--steps ${o.steps}: no measured step by that name (the steps: ${keys.join(', ')})`, 2);
  }
  const n = jobs.length, gpu = !!o.gpu;
  const hzs = o.hz ? [+o.hz] : uniq(jobs.map(j => j.meta.hz || (j.steps[0] && j.steps[0].hz) || 120)).map(Number);
  const budgets = hzs.map(h => ({ hz: h, ms: 1000 / h }));
  const val = (j, k) => j.steps.find(s => s.key === k);
  const cells = rows.map(k => jobs.map(j => val(j, k)));
  const all = cells.flat().filter(Boolean);
  // the scales: frame time from 0 to the worst frame (at most four budgets: a longer one is drawn at the edge, its value said)
  const bmax = Math.max(...budgets.map(b => b.ms));
  const tmax = ticks(0, Math.max(bmax * 1.25, ...all.map(s => s.p95 || s.mean), Math.min(bmax * 4, Math.max(...all.map(s => s.max || 0)))), 8).hi;
  const mmax = ticks(0, Math.max(4, ...all.map(s => s.miss))).hi;
  // the layout
  const ML = 20, MR = 30, gap = 60;
  const labelW = Math.min(330, Math.max(110, ...rows.map(k => tw(short(k), 12))) + 16);
  const avail = W - ML - MR - labelW - gap * (gpu ? 2 : 1);
  const fr = gpu ? [0.56, 0.22, 0.22] : [0.72, 0.28];
  const P = fr.map(f => avail * f);
  const px = [ML + labelW]; for (let k = 1; k < P.length; k++) px.push(px[k - 1] + P[k - 1] + gap);
  const items = [...jobs.map((j, k) => ({ label: j.label, mark: swatch(SERIES[k]) })),
    { label: 'bar: mean', mark: swatch('#c9d1dc') }, { label: 'tick: 95th percentile', mark: keyTick }, { label: 'dot: worst frame', mark: keyDot },
    { label: 'frame budget', mark: keyBudget }];
  const head = header(o.title || 'Frame time by step: ' + (jobs[0].meta.label || jobs[0].meta.id), [deviceLine(jobs, hzs)], items, ML, W - MR);
  const out = [head.svg];
  const top = head.y + 46;
  const bh = n === 1 ? 12 : n === 2 ? 9 : 7, bgap = 2, rowH = n * bh + (n - 1) * bgap + 12;
  const bottom = top + rows.length * rowH;
  const X = (k, v, max) => px[k] + Math.max(0, Math.min(1, v / max)) * P[k];
  // panel titles and tick labels
  const titles = ['Frame time (ms)', 'Missed frames', 'GPU busy (%)'];
  const scales = [tmax, mmax, 100];
  for (let k = 0; k < P.length; k++) {
    out.push(T(px[k], top - 30, titles[k], { size: 13, weight: 700 }));
    for (const v of ticks(0, scales[k], k ? 4 : 6).list) {
      if (v > scales[k] + 1e-9) continue;
      out.push(T(X(k, v, scales[k]), bottom + 16, tickText(v), { size: 11, anchor: 'middle', fill: C.ink2 }));
    }
  }
  // zebra bands and row labels first, under the marks
  rows.forEach((k, r) => {
    const y = top + r * rowH;
    if (r % 2) out.push(`<rect x="${ML}" y="${r1(y)}" width="${r1(W - ML - MR)}" height="${rowH}" fill="${C.zebra}"/>`);
    out.push(T(ML, y + rowH / 2 + 4, fit(short(k), 12, labelW - 12), { size: 12 }));
  });
  // the gridlines over the zebra (hairlines, under the marks)
  for (let k = 0; k < P.length; k++) for (const v of ticks(0, scales[k], k ? 4 : 6).list) { if (v <= scales[k] + 1e-9) { const x = X(k, v, scales[k]); out.push(L(x, top - 4, x, bottom, v === 0 ? C.axis : C.grid)); } }
  // the budget line(s), dashed red, labelled above the plot in dark text
  budgets.forEach((b, i) => {
    const x = X(0, b.ms, tmax), s = `budget ${r2(b.ms)} ms (${b.hz} Hz)`, y = top - 10 - i * 14;
    out.push(L(x, y + 4, x, bottom, C.red, { w: 1.5, dash: '5 4', cls: 'budget' }));
    out.push(T(x + tw(s, 11) + 6 > px[0] + P[0] ? x - 5 : x + 5, y, s, { size: 11, anchor: x + tw(s, 11) + 6 > px[0] + P[0] ? 'end' : undefined }));
  });
  // the marks; the values written only on the row with the longest mean (when it is 5 % over the budget) and the row with
  // the most missed frames
  const hiMean = cells.reduce((b, c, r) => (Math.max(...c.filter(Boolean).map(s => s.mean)) > Math.max(...cells[b].filter(Boolean).map(s => s.mean)) ? r : b), 0);
  const stand = Math.min(...budgets.map(b => b.ms)) * 1.05;
  const hiMiss = cells.reduce((b, c, r) => (Math.max(...c.filter(Boolean).map(s => s.miss)) > Math.max(...cells[b].filter(Boolean).map(s => s.miss)) ? r : b), 0);
  const hiGpu = gpu ? cells.reduce((b, c, r) => (Math.max(-1, ...c.filter(s => s && s.gpu != null).map(s => s.gpu)) > Math.max(-1, ...cells[b].filter(s => s && s.gpu != null).map(s => s.gpu)) ? r : b), 0) : -1;
  cells.forEach((c, r) => c.forEach((s, j) => {
    if (!s) return;
    const y = top + r * rowH + 6 + j * (bh + bgap), cy = y + bh / 2, col = SERIES[j];
    out.push(hbar(px[0], X(0, s.mean, tmax), y, bh, col));
    if (s.p95 != null) { const x = X(0, s.p95, tmax); out.push(L(x, y - 1.5, x, y + bh + 1.5, C.ink, { w: 2, cls: 'p95' })); }
    let end = X(0, Math.max(s.mean, s.p95 || 0), tmax), xw = end;
    if (s.max != null) {
      const x = xw = X(0, s.max, tmax), lab = r1(s.max) + ' ms';
      out.push(`<circle class="worst" cx="${r1(x)}" cy="${r1(cy)}" r="4" fill="${col}" stroke="${C.surface}" stroke-width="2"/>`);
      end = Math.max(end, x + 4);
      if (s.max > tmax) { out.push(T(x + 7, cy + 3.5, lab, { size: 10 })); end = x + 7 + tw(lab, 10); }
    }
    if (r === hiMean && s.mean >= stand) {
      const lab = 'mean ' + r2(s.mean) + ' ms';
      out.push(end + 6 + tw(lab, 10) <= px[0] + P[0] + gap - 10 ? T(end + 6, cy + 3.5, lab, { size: 10 }) : T(xw - 8, cy + 3.5, lab, { size: 10, anchor: 'end' }));
    }
    const xm = X(1, s.miss, mmax);
    out.push(hbar(px[1], xm, y, bh, col));
    if (r === hiMiss && s.miss) out.push(T(xm + 5, cy + 3.5, String(s.miss), { size: 10 }));
    if (gpu && s.gpu != null) {
      const xg = X(2, s.gpu, 100);
      out.push(hbar(px[2], xg, y, bh, col));
      if (r === hiGpu) out.push(T(Math.min(xg + 5, W - 4 - tw(s.gpu + ' %', 10)), cy + 3.5, s.gpu + ' %', { size: 10 }));
    }
  }));
  if (gpu && !all.some(s => s.gpu != null)) out.push(T(px[2], top + 14, 'no VrApi rows in these jobs', { size: 11, fill: C.ink2 }));
  const notes = [idLine(jobs)];
  if (common) notes.push(`Step names without the words they all start with ("${words[0].slice(0, common).join(' ')}"). Bars and dots of one row are the jobs in the legend's order.`);
  if (all.some(s => s.max > tmax)) notes.push(`A worst frame past ${tickText(tmax)} ms is drawn at the edge with its value.`);
  const ft = foot(notes, ML, W - MR, bottom + 44);
  out.push(ft.svg);
  const H = Math.ceil(ft.y + 6);
  const title = o.title || 'Frame time by step';
  const table = mdTable(['step', ...jobs.flatMap(j => [j.label + ' mean', 'p95', 'worst', 'missed'].concat(gpu ? ['GPU %'] : []))],
    rows.map((k, r) => [short(k), ...cells[r].flatMap(s => (s ? [s.mean, s.p95, s.max, s.miss].concat(gpu ? [s.gpu] : []) : ['', '', '', ''].concat(gpu ? [''] : [])))]));
  return { svg: svgDoc(W, H, out.join('\n'), title), w: W, h: H, table, rows: rows.map(short), tmax, budgets };
}

// ---- the whole-story chart: ms over story time, chapters, budget; missed frames under it
export function wholeChart(jobs, o = {}) {
  if (!jobs.length || jobs.length > 2) fail('whole: one or two jobs', 2);
  jobs.forEach(j => { if (!j.whole || !j.whole.slices.length) fail(`${j.meta.id || j.label}: no whole-story run in this record (a job of "bench.mjs whole <key>", done)` + (j.meta.state && j.meta.state !== 'done' ? `; the job is ${j.meta.state}` : ''), 1); });
  const hzs = o.hz ? [+o.hz] : uniq(jobs.map(j => j.meta.hz || 120)).map(Number);
  const budgets = hzs.map(h => ({ hz: h, ms: 1000 / h }));
  const ML = 64, MR = 30, x0 = ML, x1 = W - MR;
  const S = jobs.flatMap(j => j.whole.slices), sl = jobs[0].whole.sl;
  const tx = ticks(0, Math.max(...S.map(s => s.t + sl)), 10);
  const lo = Math.min(...S.map(s => s.mean), ...budgets.map(b => b.ms)), hi = Math.max(...S.map(s => s.mean), ...budgets.map(b => b.ms));
  const pad = Math.max(0.12, (hi - lo) * 0.1), ty = ticks(lo - pad, hi + pad, 6), tm = ticks(0, Math.max(4, ...S.map(s => s.miss)), 4);
  const stories = uniq(jobs.map(j => j.whole.story));
  const items = [...(jobs.length > 1 ? jobs.map((j, k) => ({ label: j.label, mark: swatch(SERIES[k]) })) : []), { label: 'frame budget', mark: keyBudget }, { label: 'chapter starts', mark: keyChapter }];
  const head = header(o.title || 'Frame time over the whole story: ' + stories.join(', '), [deviceLine(jobs, hzs) + (jobs.length === 1 ? ' · ' + jobs[0].label : '')], items, 20, x1);
  const out = [head.svg];
  const X = t => x0 + (t - tx.lo) / (tx.hi - tx.lo) * (x1 - x0);
  // one panel: title, y gridlines and labels, chapter marks, x labels; returns its Y
  function panel(top, h, t, ys, chapters, numbers) {
    const Y = v => top + h - (v - ys.lo) / (ys.hi - ys.lo) * h;
    out.push(T(20, top - 14, t, { size: 13, weight: 700 }));
    for (const v of ys.list) out.push(L(x0, Y(v), x1, Y(v), v === ys.lo ? C.axis : C.grid), T(x0 - 8, Y(v) + 4, tickText(v), { size: 11, anchor: 'end', fill: C.ink2 }));
    for (const v of tx.list) out.push(T(X(v), top + h + 16, tickText(v), { size: 11, anchor: 'middle', fill: C.ink2 }));
    if (chapters) {
      let last = -1e9;
      for (const c of chapters) {
        const x = X(c.from);
        out.push(L(x, top, x, top + h, C.chapter, { cls: 'chapter' }));
        if (numbers && x - last >= 16) { out.push(T(x + 3, top + 12, String(c.ch + 1), { size: 10, fill: C.ink2 })); last = x; }
      }
    }
    return Y;
  }
  const line = (pts, col) => `<polyline class="series" points="${pts.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const t1 = head.y + 34, h1 = 360;
  const Y1 = panel(t1, h1, `Frame time (ms), the mean of each ${sl} s slice`, ty, jobs[0].whole.chapters, true);
  budgets.forEach(b => out.push(L(x0, Y1(b.ms), x1, Y1(b.ms), C.red, { w: 1.5, dash: '5 4', cls: 'budget' })));
  jobs.forEach((j, k) => out.push(line(j.whole.slices.map(s => [X(s.t + sl / 2), Y1(s.mean)]), SERIES[k])));
  // (the budget's label under its line: a mean between frames is hardly ever shorter than the refresh, so no line runs there)
  budgets.forEach((b, i) => out.push(T(x1 - 6, Y1(b.ms) + 15 + i * 14, `budget ${r2(b.ms)} ms (${b.hz} Hz)`, { size: 11, anchor: 'end' })));
  const t2 = t1 + h1 + 62, h2 = 130;
  const Y2 = panel(t2, h2, `Missed frames in each ${sl} s slice`, tm, jobs[0].whole.chapters);
  jobs.forEach((j, k) => out.push(line(j.whole.slices.map(s => [X(s.t + sl / 2), Y2(s.miss)]), SERIES[k])));
  out.push(T((x0 + x1) / 2, t2 + h2 + 36, 'story time (s)', { size: 12, anchor: 'middle', fill: C.ink2 }));
  const ft = foot([idLine(jobs), `Each point is one ${sl} s slice the story played (about one second in six falls between two slices); a chapter's line is where its first slice began.`], 20, x1, t2 + h2 + 64);
  out.push(ft.svg);
  const H = Math.ceil(ft.y + 6);
  const chs = uniq(jobs.flatMap(j => j.whole.chapters.map(c => c.ch))).sort((a, b) => a - b);
  const table = mdTable(['chapter', ...jobs.flatMap(j => [j.label + ' from s', 'mean ms', 'missed'])],
    chs.map(ch => [ch + 1, ...jobs.flatMap(j => { const c = j.whole.chapters.find(x => x.ch === ch); return c ? [Math.round(c.from), c.mean, c.miss] : ['', '', '']; })]));
  return { svg: svgDoc(W, H, out.join('\n'), o.title || 'Frame time over the whole story'), w: W, h: H, table };
}

// ---- --out: never inside this checkout, nor the main checkout a worktree belongs to (as tools/logbook/pull.mjs guards)
const real = p => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
function realOf(p) {
  let a = path.resolve(p);
  const rest = [];
  while (!fs.existsSync(a)) { const d = path.dirname(a); if (d === a) break; rest.unshift(path.basename(a)); a = d; }
  return path.join(real(a), ...rest);
}
function guarded(repo) {
  const out = [real(repo)];
  try {
    const g = path.join(repo, '.git');
    if (fs.statSync(g).isFile()) {
      const m = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(g, 'utf8')), gd = m ? path.resolve(repo, m[1].trim()).split(path.sep) : [], i = gd.lastIndexOf('.git');
      if (i > 0) out.push(real(gd.slice(0, i).join(path.sep) || path.sep));
    }
  } catch { /* no .git: only this copy is guarded */ }
  return out;
}
const caseless = process.platform === 'win32' || process.platform === 'darwin' ? x => x.toLowerCase() : x => x;
export function insideRepo(p, repo = REPO) {
  const x = caseless(realOf(p));
  return guarded(repo).some(r => { r = caseless(r); return x === r || x.startsWith(r.endsWith(path.sep) ? r : r + path.sep); });
}

// ---- the PNG: the SVG drawn by Chromium at scale 1
async function png(svg, w, h, file) {
  let pw;
  try { pw = await import('playwright'); } catch (e) { fail('Playwright is not installed here: the SVG is written, the PNG not (open the SVG in a browser and save it)', 1); }
  const browser = await (pw.chromium || pw.default.chromium).launch();
  try {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:#fff">${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: h } });
  } finally { await browser.close(); }
}

// ---- the command line
export function parseArgs(argv) {
  const o = { refs: [] }, takes = new Set(['--out', '--labels', '--steps', '--title', '--hz']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') o.help = true;
    else if (takes.has(a)) { if (argv[i + 1] === undefined) fail(a + ' needs a value\n\n' + USAGE, 2); o[a.slice(2)] = argv[++i]; }
    else if (a.startsWith('--')) fail('unknown option ' + a + '\n\n' + USAGE, 2);
    else if (!o.kind) o.kind = a;
    else o.refs.push(a);
  }
  return o;
}
export function checkOut(out) {
  if (!out) fail('--out <file.png> is needed\n\n' + USAGE, 2);
  if (!/\.png$/i.test(out)) fail('--out must end in .png (the logbook takes JPEG or PNG): ' + out, 2);
  if (insideRepo(out)) fail(`${path.resolve(out)} lies inside the repository: charts go into a logbook folder outside it (pick a folder in a scratch place)`, 2);
  return path.resolve(out);
}
const ID = /^\d{8}-\d{6}-[a-z0-9]{4}$/;
async function records(refs) {
  const recs = [];
  let lib = null;
  for (const ref of refs) {
    if (fs.existsSync(ref)) { try { recs.push({ rec: JSON.parse(fs.readFileSync(ref, 'utf8')), from: 'file' }); } catch (e) { fail(ref + ' is not JSON: ' + e.message, 2); } continue; }
    if (!ID.test(ref)) fail(`${ref}: neither a file nor a bench job's id (such as 20261208-201155-m70l)`, 2);
    lib = lib || await import('../bench/cmd/lib.mjs');
    recs.push({ rec: await lib.call('/api/bench/jobs/' + encodeURIComponent(ref)), from: 'relay' });
  }
  // the headset's name, as status shows it (the adb helper's --name beside its page), when the relay was asked anyway
  const names = {};
  if (lib) {
    const s = await lib.call('/api/bench', undefined, { soft: true });
    for (const a of ((s && s.j && s.j.adb) || []).filter(a => a && a.name && a.hs).sort((x, y) => y.ago - x.ago)) names[a.hs] = String(a.name).replace(/[^a-z0-9-]/gi, '').slice(0, 16);
  }
  return recs.map(({ rec }) => ({ rec, name: names[rec.hs || (rec.result && rec.result.hs)] || '' }));
}
export function jobsOf(list, labels) {
  const L2 = labels ? labels.split(',').map(s => s.trim()) : [];
  const used = {};
  return list.map(({ rec, name }, k) => {
    const meta = metaOf(rec);
    let label = L2[k] || (meta.release ? meta.release.replace(/^networks-/, '') : meta.id || 'job ' + (k + 1));
    if (!L2[k]) { used[label] = (used[label] || 0) + 1; if (used[label] > 1) label += ' (' + used[label] + ')'; }
    return { rec, name, meta, label, steps: measuredSteps(rec), whole: wholeOf(rec) };
  });
}
async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help || !o.kind) { console.log(USAGE); return o.help ? 0 : 2; }
  if (!['steps', 'gpu', 'whole'].includes(o.kind)) fail('unknown kind ' + o.kind + '\n\n' + USAGE, 2);
  if (!o.refs.length) fail('no job given\n\n' + USAGE, 2);
  if (o.kind === 'whole' ? o.refs.length > 2 : o.refs.length > 4) fail(o.kind === 'whole' ? 'whole: at most two jobs (before and after)' : 'at most four jobs (four colours, never cycled)', 2);
  if (o.hz !== undefined && !(+o.hz >= 30 && +o.hz <= 240)) fail('--hz: a refresh rate such as 72, 90 or 120', 2);
  const out = checkOut(o.out);
  const jobs = jobsOf(await records(o.refs), o.labels);
  const c = o.kind === 'whole' ? wholeChart(jobs, o) : stepsChart(jobs, { ...o, gpu: o.kind === 'gpu' });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const svgFile = out.replace(/\.png$/i, '.svg');
  fs.writeFileSync(svgFile, c.svg);
  await png(c.svg, c.w, c.h, out);
  const bytes = fs.statSync(out).size;
  console.log(c.table + '\n');
  console.log(`Wrote ${out} (${c.w} x ${c.h} px, ${Math.round(bytes / 1024)} KB) and ${svgFile}.`);
  if (bytes >= 2 << 20) { console.error('The PNG is 2 MB or more: the logbook refuses it (fewer steps with --steps).'); return 1; }
  return 0;
}
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  main().then(code => process.exit(code), e => { console.error(e.code ? e.message : (e.stack || e.message)); process.exit(e.code || 1); });
}
