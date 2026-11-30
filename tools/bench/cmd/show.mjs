// show's parts for the shorter loop's outs (tools/bench/SPEC.md 26.4, 27.3, 29.2): a trace's table, a phone's statistics, a
// screen recording's tries; each a figures line for the steps' table and a section of its own.
import { table, cell, r1 } from './lib.mjs';

const main = o => (o.threads || []).find(t => t && t.name === 'CrRendererMain');
// a trace in a line: script 41 % of the main thread, rAF 5.4 ms a frame (p95 8.1), GC 150 ms, GPU process 21 %
export function traceLine(o) {
  if (!o) return '';
  const m = main(o), F = o.frame || {};
  return `script ${m ? cell(r1(m.pct)) : '-'} % of the main thread, ${F.kind === 'xr' ? 'XR frame' : 'rAF'} ${cell(r1(F.rafMs))} ms a frame (p95 ${cell(r1(F.rafP95))}), GC ${cell(r1(F.gcMs))} ms, GPU process ${cell(r1(F.gpuPct))} %`;
}
// (the Quest's first run: in an immersive session the frames are the XR frame provider's; kind says which were counted, an
// older helper's table has none and counted animation frames)
const framesOf = F => (F.kind === 'xr'
  ? `${cell(F.raf)} XR frames (XRFrameProvider::ProcessScheduledFrame, the immersive session's; ${cell(F.anim)} animation frames)`
  : `${cell(F.raf)} animation frames${F.xr ? ` (${F.xr} XR frames)` : ''}`);
export function traceMd(o, i) {
  const L = [`## Trace (step ${i + 1}): ${cell(o.sec)} s, ${cell(o.events)} events${o.lost ? ', ' + o.lost + ' LOST' : ''}`, '', traceLine(o) + '.', ''];
  const T = o.threads || [];
  if (T.length) L.push(table(['process', 'thread', 'busy ms', 'busy %', 'largest (ms, count)'], T.map(t => [t.proc, t.name, r1(t.busyMs), r1(t.pct), (t.top || []).map(x => `${x[0]} ${r1(x[1])} (${x[2]})`).join(', ')])), '');
  const F = o.frame || {};
  L.push(`Frames: ${framesOf(F)}; GPU process main thread ${cell(r1(F.gpuMainMs))} ms (the CPU's side of the GPU's work), viz ${cell(r1(F.vizMs))} ms.`);
  if (o.cats) L.push(`Categories: ${o.cats.map(cell).join(', ')}.`);
  if (o.notes) L.push(cell(o.notes));
  L.push('', '(A traced stretch pays tracing\'s own cost: its frame times are not compared with untraced ones.)');
  return L.join('\n');
}
// a recording's tries in a line
export function recordLine(o) {
  if (!o) return '';
  const tr = (o.tried || []).map(t => `${t.how} ${t.ok ? 'ok' : 'failed'}${t.bytes ? ' ' + Math.round(t.bytes / 1024) + ' KB' : ''}${t.err ? ' (' + cell(t.err).slice(0, 80) + ')' : ''}`).join('; ');
  return `tried ${tr || 'nothing'}; ${o.used ? 'used ' + o.used : 'no file'}${o.w ? `, ${o.w} x ${o.h}` : ''}${o.sec ? ', ' + r1(o.sec) + ' s' : ''}${o.still ? `; still: devshot ${o.still}` : ''}${o.luma != null ? ` (luma ${Math.round(o.luma)})` : ''}`;
}
export function recordMd(o, i, id) {
  const L = [`## Screen recording (step ${i + 1})`, ''];
  L.push(table(['how', 'ok', 'ms', 'KB', 'error'], (o.tried || []).map(t => [t.how, t.ok ? 'yes' : 'NO', t.ms, t.bytes ? Math.round(t.bytes / 1024) : null, t.err])));
  L.push('', `Used: ${cell(o.used)}; the video ${o.file ? cell(o.file) + ' stays on the owner\'s computer (the helper printed where)' : 'none'}${o.w ? `, ${o.w} x ${o.h}, ${r1(o.sec)} s` : ''}.`);
  L.push(o.still ? `Its middle frame: devshot ${o.still} (mean brightness ${cell(o.luma)}): node tools/bench/bench.mjs devshot ${id || '<id>'} ${o.still}` : 'No still (no ffmpeg on the owner\'s computer, or no file).');
  if (o.notes) L.push(cell(o.notes));
  return L.join('\n');
}
// the phone's own statistics (adb: battery and thermal status every 5 s), attached to a page job as phone
export function phoneMd(P, notes) {
  const A = P.all || {};
  const L = ['## The phone\'s own statistics (adb: battery and thermal status)', ''];
  L.push(table(['', 'temp C', 'thermal status (0 to 6)', 'battery %'], [['start', A.tempC0, '-', A.level0], ['end', A.tempC1, A.thermalMax != null ? 'at most ' + A.thermalMax : '-', A.level1]]));
  L.push('', `${cell(P.n)} rows from ${P.from ? new Date(P.from).toISOString().slice(11, 19) : '-'} to ${P.to ? new Date(P.to).toISOString().slice(11, 19) : '-'} (the phone's clock, UTC).`);
  if (notes) L.push('', cell(notes));
  return L.join('\n');
}
