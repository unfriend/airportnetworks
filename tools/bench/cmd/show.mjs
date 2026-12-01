// show's parts for the shorter loop's outs (tools/bench/SPEC.md 26.4, 27.3, 29.2): a trace's table, a phone's statistics, a
// screen recording's tries; each a figures line for the steps' table and a section of its own.
import { table, cell, r1 } from './lib.mjs';

const main = o => (o.threads || []).find(t => t && t.name === 'CrRendererMain');
// (a table from a helper that sums each name's self time and counts script by itself, SPEC 27.2; an older one's names are
// inclusive, overlap, and its only share is the main thread's busy one)
const fresh = o => !!(o.self || (o.frame && 'scriptPct' in o.frame));
const kindOf = F => (F.kind === 'xr' ? 'XR' : 'animation');
// a trace in a line: main thread 58.7 % busy, script 31.4 % (2.6 ms a frame interval, p95 3.1, over 1203 XR frame
// intervals), GC 15.8 ms, GPU process 13.9 % busy (the mean and the p95 over the same intervals, SPEC 27.2)
export function traceLine(o) {
  if (!o) return '';
  const m = main(o), F = o.frame || {}, gpu = `GC ${cell(r1(F.gcMs))} ms, GPU process ${cell(r1(F.gpuPct))} % busy`;
  if (!fresh(o)) {
    // (the frame event's own time is a frame's cost only for animation frames; in a session it is the browser's hand-off)
    const fr = F.kind === 'xr' ? `${cell(F.raf)} XR frames` : `rAF ${cell(r1(F.rafMs))} ms a frame (p95 ${cell(r1(F.rafP95))})`;
    return `main thread ${m ? cell(r1(m.pct)) : '-'} % busy (an older helper's table: no script share), ${fr}, ${gpu}`;
  }
  const per = F.intervals ? `${cell(r1(F.scriptFrameMs))} ms a frame interval, p95 ${cell(r1(F.scriptFrameP95))}, over ${F.intervals} ${kindOf(F)} frame intervals`
    : F.raf ? `${F.raf} ${kindOf(F)} frames, no whole interval between them` : 'no frames counted';
  return `main thread ${cell(r1(F.mainPct ?? (m && m.pct)))} % busy, script ${cell(r1(F.scriptPct))} % (${per}), ${gpu}`;
}
// (the Quest's first run: in an immersive session the frames are the XR frame provider's; kind says which were counted, an
// older helper's table has none and counted animation frames)
const framesOf = F => (F.kind === 'xr'
  ? `${cell(F.raf)} XR frames (XRFrameProvider::ProcessScheduledFrame, the immersive session's; ${cell(F.anim)} animation frames)`
  : `${cell(F.raf)} animation frames${F.xr ? ` (${F.xr} XR frames)` : ''}`);
export function traceMd(o, i) {
  const L = [`## Trace (step ${i + 1}): ${cell(o.sec)} s, ${cell(o.events)} events${o.lost ? ', ' + o.lost + ' LOST' : ''}`, '', traceLine(o) + '.', ''];
  const T = o.threads || [], nw = fresh(o), names = L2 => (L2 || []).map(x => `${x[0]} ${r1(x[1])} (${x[2]})`).join(', '), top = t => names(t.top);
  // (discovery, SPEC 27.2: after the listed names, the row's largest unlisted ones, marked, and what of other was not sent;
  // a helper before it has none)
  const disc = T.some(t => Array.isArray(t.unl));
  const unl = t => {
    const P = [];
    if (t.unl && t.unl.length) P.push(`UNLISTED: ${names(t.unl)}${t.unlRest ? `, ${t.unlRest[0]} more ${r1(t.unlRest[1])} ms` : ''}`);
    if (t.unsafe) P.push(`other (not sendable): ${t.unsafe[0]} name${t.unsafe[0] === 1 ? '' : 's'}, ${r1(t.unsafe[1])} ms${t.unsafe[2] ? ` (${t.unsafe[2]} by their category)` : ''}`);
    return P.join('; ');
  };
  if (T.length && nw) L.push(table(['process', 'thread', 'busy ms', 'busy %', 'script ms', 'largest by self time (ms, count)'], T.map(t => [t.proc, t.name, r1(t.busyMs), r1(t.pct), r1(t.scriptMs), top(t) + (unl(t) ? '; ' + unl(t) : '')])), '');
  else if (T.length) L.push(table(['process', 'thread', 'busy ms', 'busy %', 'largest (ms, count)'], T.map(t => [t.proc, t.name, r1(t.busyMs), r1(t.pct), top(t)])), '');
  const F = o.frame || {};
  const per = nw && F.intervals ? ` A frame: script ${cell(r1(F.scriptFrameMs))} ms (p95 ${cell(r1(F.scriptFrameP95))}), the main thread busy ${cell(r1(F.busyFrameMs))} ms (p95 ${cell(r1(F.busyFrameP95))}): the main thread's script and busy time in a frame interval, mean and p95 over the same ${cell(F.intervals)} intervals (from one frame event to the next, a task counted in the one it starts in; what runs before the first frame or after the last is in neither).` : '';
  L.push(`Frames: ${framesOf(F)}; GPU process main thread ${cell(r1(F.gpuMainMs))} ms (the CPU's side of the GPU's work), viz ${cell(r1(F.vizMs))} ms.${per}`);
  if (o.cats) L.push(`Categories: ${o.cats.map(cell).join(', ')}.`);
  // (every unlisted name named, once, largest first: what to add to TRACE_NAMES in tools/bench/adb/adb.mjs)
  if (disc) {
    const all = new Map();
    for (const t of T) for (const x of t.unl || []) all.set(x[0], (all.get(x[0]) || 0) + (+x[1] || 0));
    L.push(all.size ? `Unlisted names (in other above; add them to TRACE_NAMES in tools/bench/adb/adb.mjs): ${[...all.entries()].sort((a, b) => b[1] - a[1]).map(x => cell(x[0])).join(', ')}.` : 'Unlisted names: none (every name was on the list, or none was sendable).');
  }
  if (o.notes) L.push(cell(o.notes));
  L.push('', nw
    ? "(Busy: the time a thread ran anything; script: its time inside script, counted once however nested, GC in it included; largest: its names by self time (what ran nested inside a name is not that name's), so they add up to busy; other: the names outside the helper's list" + (disc ? "; UNLISTED: the largest names in other that the helper could send (Chromium's own shape, in its own categories), the rest counted" : '') + ". A traced stretch pays tracing's own cost: its times are not compared with untraced ones.)"
    : "(An older helper's table: a name's ms include what ran nested inside it, so names overlap and may pass busy, and nothing says script. A traced stretch pays tracing's own cost: its times are not compared with untraced ones.)");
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
