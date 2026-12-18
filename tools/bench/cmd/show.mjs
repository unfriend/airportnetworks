// show's parts for the shorter loop's outs (tools/bench/SPEC.md 26.4, 27.3, 29.2): a trace's table, a phone's statistics, a
// screen recording's tries; each a figures line for the steps' table and a section of its own.
import { table, cell, r1, clean } from './lib.mjs';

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
  // (a name: its ms and count, and its CPU (thread) time beside them when the helper sent it, SPEC 27.2: an older row is
  // [name, ms, count])
  const T = o.threads || [], nw = fresh(o), one = x => `${x[0]} ${r1(x[1])} (${x[2]}${x[3] != null ? `; cpu ${r1(x[3])}` : ''})`, names = L2 => (L2 || []).map(one).join(', '), top = t => names(t.top);
  const cpu = T.some(t => t.cpuMs != null || [...(t.top || []), ...(t.unl || [])].some(x => x && x[3] != null));
  // (discovery, SPEC 27.2: after the listed names, the row's largest unlisted ones, marked, and what of other was not sent;
  // a helper before it has none)
  const disc = T.some(t => Array.isArray(t.unl));
  const unl = t => {
    const P = [];
    if (t.unl && t.unl.length) P.push(`UNLISTED: ${names(t.unl)}${t.unlRest ? `, ${t.unlRest[0]} more ${r1(t.unlRest[1])} ms` : ''}`);
    if (t.unsafe) P.push(`other (not sendable): ${t.unsafe[0]} name${t.unsafe[0] === 1 ? '' : 's'}, ${r1(t.unsafe[1])} ms${t.unsafe[2] ? ` (${t.unsafe[2]} by their category)` : ''}`);
    return P.join('; ');
  };
  if (T.length && nw && cpu) L.push(table(['process', 'thread', 'busy ms', 'cpu ms', 'busy %', 'script ms', 'largest by self time (ms, count; cpu ms)'], T.map(t => [t.proc, t.name, r1(t.busyMs), t.cpuMs != null ? r1(t.cpuMs) : '-', r1(t.pct), r1(t.scriptMs), top(t) + (unl(t) ? '; ' + unl(t) : '')])), '');
  else if (T.length && nw) L.push(table(['process', 'thread', 'busy ms', 'busy %', 'script ms', 'largest by self time (ms, count)'], T.map(t => [t.proc, t.name, r1(t.busyMs), r1(t.pct), r1(t.scriptMs), top(t) + (unl(t) ? '; ' + unl(t) : '')])), '');
  else if (T.length) L.push(table(['process', 'thread', 'busy ms', 'busy %', 'largest (ms, count)'], T.map(t => [t.proc, t.name, r1(t.busyMs), r1(t.pct), top(t)])), '');
  // (SPEC 27.2: what ran inside a main thread's largest name that is not script nor a wrapper, its descendants by self time)
  for (const t of T) {
    const I = t.in;
    if (!I || !I.name || !Array.isArray(I.top)) continue;
    const O = Array.isArray(I.own) ? I.own : null, own = O ? `; its own time ${r1(O[0])} ms over ${O[1]}${O[2] != null ? `, cpu ${r1(O[2])}` : ''}` : '';
    const more = [I.rest ? `${I.rest[0]} more ${r1(I.rest[1])} ms` : '', I.unsafe ? `names not sendable ${r1(I.unsafe[0])} ms (${I.unsafe[1]} events)` : ''].filter(Boolean).join(', ');
    L.push(`Inside ${cell(I.name)} (${cell(t.name)}${own}): ${I.top.length ? I.top.map(one).map(cell).join(', ') : 'nothing named'}${more ? ', ' + more : ''}.`);
  }
  const F = o.frame || {};
  // (SPEC 27.2: where a thread was blocked, by the chain of callers holding each wait, and when in the page's frame it came;
  // a table before it has none)
  const fN = F.anchorN || F.raf || 0, pc = (k, n) => (n ? Math.round(k * 100 / n) + ' %' : '-');
  const when = w => {
    if (!Array.isArray(w)) return '-';
    const n = (w[1] || 0) + (w[2] || 0) + (w[3] || 0) + (w[4] || 0);
    return `+${r1(w[0])} ms; before ${pc(w[1], n)}, during ${pc(w[2], n)}, after ${pc(w[3], n)}${w[4] ? `, no script ${pc(w[4], n)}` : ''}`;
  };
  const blk = T.filter(t => t.blocked && Array.isArray(t.blocked.top));
  for (const t of blk) {
    const B = t.blocked;
    L.push('', `Blocked (${cell(t.name)}): ${r1(B.ms)} ms over ${cell(B.n)} waits${B.rest ? `; ${B.rest[0]} more chains ${r1(B.rest[1])} ms (${B.rest[2]} waits)` : ''}.`, '');
    L.push(table(['chain', 'ms', 'a frame', 'count', 'mean', 'longest', 'cpu', 'when'], B.top.map(x => [x[0], r1(x[1]), fN ? Math.round(x[2] * 100 / fN) / 100 : '-', x[2], x[3], x[4], x[5] != null ? r1(x[5]) : '-', when(x[6])])));
  }
  if (blk.length) L.push('', `(Blocked: the wall time a thread waited, in Chromium's blocking markers (ScopedBlockingCall...) or in any name at least 0.2 ms long with under 20 % of it on the CPU, by its chain: the waiting name last, after its nearest three callers (script as script, names not sendable as such, scopes and command-buffer plumbing left out); a frame: waits per ${cell(F.anchor || 'frame')} frame (${cell(fN)}); when: the mean start after that frame event began, and the share of waits that end before the frame's first script, come during its script (from its first script to the end of its last) or start after it.)`, '');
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
    ? "(Busy: the time a thread ran anything; script: its time inside script, counted once however nested, GC in it included; largest: its names by self time (what ran nested inside a name is not that name's), so they add up to busy; other: the names outside the helper's list" + (disc ? "; UNLISTED: the largest names in other that the helper could send (Chromium's own shape, in its own categories), the rest counted" : '') + (cpu ? "; cpu: the thread's own CPU time in the same events (thread time, where the browser gives it): a name whose CPU time is far below its time was mostly waiting" : '') + (T.some(t => t.in) ? "; Inside: what ran nested inside a main thread's largest name by its whole time (neither script nor a task's or message's wrapper), each by its self time" : '') + ". A traced stretch pays tracing's own cost: its times are not compared with untraced ones.)"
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
// (v296, SPEC 33.5) a crowd job's stretches in one table: each measure with the crowd it ran beside (the last peer crowd
// before it: n, layout, at this circle, here), what the headset drew of them (the last room people between the two),
// its frame figures, the headset's own GPU and CPU (adb, VrApi), the messages handled outside the frame (rx), and the
// relay's figures for the stretch (the next peer crowd's answer: its CPU, what each member got, presences passed by)
export function crowdLine(o) {
  if (!o) return '';
  if (o.do === 'crowd') {
    const S = o.stats;
    return `crowd ${cell(o.n)}${o.n ? ` ${cell(o.layout)}, at this circle ${cell(o.mine)}, walking ${cell(o.walk)}, here ${cell(o.here)}, seed ${cell(o.seed)}; at ${cell(o.st || 'no circle')}` : ''}; ${cell(o.members)} members listed in ${cell(o.ms)} ms`
      + (S ? `; the stretch before: ${cell(S.sec)} s, ${cell(S.n)} people, relay cpu ${cell(S.cpuPct)} %, ${cell(S.kbps)} KB/s a member, ${cell(S.skipped)} passed by, lateness p95 ${cell(S.lagP95)} ms` : '');
  }
  if (o.do === 'people') {
    const D = o.drawn || {}, Bo = o.bodies || {}, P = o.prf || {}, X = P.rx || {};
    return `people ${cell(o.sec)} s: ${cell(o.members)} members, ${cell(o.crowd)} of the crowd, ${cell(o.heard)} heard; drawn ${cell(D.shown)} (heads ${cell(D.heads)}, bodies ${cell(D.bodies)}, signs ${cell(D.signs)}, unsigned ${cell(D.unsigned)}, rays ${cell(D.rays)}); bodies ${Bo.on ? 'on' : 'off'} ${cell(Bo.n)} of ${cell(Bo.cap)}, ${cell(Bo.calls)} calls, ${Bo.tris != null ? Math.round(Bo.tris / 1000) + 'k' : '-'} tris; tick ${cell(P.tick)} ms a frame; rx ${cell(X.perSec)}/s, ${cell(X.msPerSec)} ms/s, ${cell(X.kbPerSec)} KB/s`;
  }
  return '';
}
export function crowdMd(r) {
  const steps = (r.result && r.result.steps) || [], defs = r.steps || [];
  if (!steps.some(s => s && s.cmd === 'peer' && s.out && s.out.do === 'crowd')) return '';
  const per = new Map((((r.adb && r.adb.vrapi) || {}).per || []).map(p => [p.i, p]));
  let crowd = null, people = null, bodies = r.with && r.with.bodies !== undefined ? r.with.bodies : null;
  const rows = [];
  for (const [k, s] of steps.entries()) {
    if (!s || !s.out) continue;
    const o = s.out;
    if (s.cmd === 'peer' && o.do === 'crowd') { crowd = o; people = null; continue; }
    if (s.cmd === 'room' && o.do === 'people') { people = o; continue; }
    if (s.cmd === 'set' && o.name === 'bodies') { bodies = o.now; continue; }
    if (s.cmd !== 'measure' || o.n === undefined) continue;
    const nx = steps.slice(k + 1).find(x => x && x.cmd === 'peer' && x.out && x.out.do === 'crowd'), S = nx && nx.out.stats, V = per.get(s.i) || {};
    const D = people && people.drawn, X = people && people.prf && people.prf.rx, def = defs[s.i] || {};
    rows.push([s.i + 1, o.key || def.name || s.label || '', crowd ? crowd.n : 0, crowd && crowd.n ? `${crowd.layout}${crowd.mine < 1 ? ' mine ' + crowd.mine : ''}${crowd.here ? ' here ' + crowd.here : ''}` : '-', bodies === false ? 'off' : 'on',
      D ? D.shown : null, D ? D.bodies : null, D ? D.signs : null, o.mean, o.p95, o.dur ? r1(o.miss / o.dur) : null, o.calls, o.tri != null ? Math.round(o.tri / 1000) : null,
      V.gpuPct != null ? Math.round(V.gpuPct * 100) : null, V.cpuPct != null ? Math.round(V.cpuPct * 100) : null, X ? X.msPerSec : null, crowd && crowd.n && S ? S.cpuPct : null, crowd && crowd.n && S ? S.kbps : null, crowd && crowd.n && S ? S.skipped : null]);
  }
  const L = ['## The crowd (SPEC 33)', '', table(['step', 'stretch', 'people', 'layout', 'bodies', 'drawn', 'as bodies', 'signs', 'mean', 'p95', 'missed/s', 'calls', 'tris k', 'gpu %', 'cpu %', 'rx ms/s', 'relay cpu %', 'relay KB/s a member', 'passed by'], rows)];
  L.push('', 'drawn, as bodies, signs: the last room people before the measure (since its crowd step; - where none ran). rx: the messages this page handled outside the frame, from that room people. The relay\'s figures: the whole stretch to the next peer crowd step (its answer), the room people and waits in it too.');
  return L.join('\n');
}

// ---- the system trace (SPEC 38): atrace and kgsl, reduced by the helper; each name from its fixed list ----
const sysFrame = o => (o.frame ? `renderer frames: ${cell(o.frame.n)}, median ${cell(o.frame.median)} ms, p95 ${cell(o.frame.p95)}, ${cell(o.frame.over20)} over 20 ms (longest ${cell(o.frame.longest)} ms)` +
  (o.frame.asleep ? `, ${cell(o.frame.asleep)} gap${o.frame.asleep === 1 ? '' : 's'} over 20 ms it slept through (longest ${cell(o.frame.asleepLongest)} ms)` : '') : 'no renderer frames');
const colStat = (rows, c) => { const v = rows.map(r => r[c]).filter(x => x != null).sort((a, b) => a - b); return v.length ? [Math.round(v.reduce((a, b) => a + b, 0) / v.length), v[0], v[Math.min(v.length - 1, Math.floor(v.length * 0.95))], v[v.length - 1]] : [null, null, null, null]; };
export function systraceLine(o) {
  if (!o) return '';
  const top = ((o.procs && o.procs.rows) || []).slice(0, 3).map(r => `${cell(r[0])} ${cell(r[1])} ms`).join(', ');
  const W = o.win || {}, gi = (W.cols || []).indexOf('gpu %'), g = gi >= 0 ? colStat(W.rows || [], gi) : null;
  return `${cell(o.cpus)} CPUs, ${cell(o.sec)} s, ${cell(o.events)} events${o.lost ? ' (' + o.lost + ' LOST)' : ''}${sysCut(o)}; ${sysFrame(o)}; busiest ${top || '-'}` +
    (g && g[0] != null ? `; GPU ${g[0]} % busy on average, ${g[3]} % at most (${cell(W.gpuFrom)})` : '; no GPU busy figures');
}
// (SPEC 38.3: where every busy CPU recorded; a full buffer cuts the figures short)
const sysCut = o => (o.cut ? `, the figures ${cell(o.cut.from)} to ${cell(o.cut.to)} ms of ${cell(o.cut.of)} (${o.cut.end != null ? `CPU ${cell(o.cut.end)}'s buffer filled` : ''}${o.cut.end != null && o.cut.start != null ? ', ' : ''}${o.cut.start != null ? `CPU ${cell(o.cut.start)} began late` : ''})` : '');
export function systraceMd(o, i) {
  const L = [`## System trace (step ${i + 1}): ${cell(o.sec)} s, ${cell(o.events)} events${o.lost ? ', ' + o.lost + ' LOST' : ''}, atrace ${cell((o.cats || []).join(' '))}${o.bufKB ? ', ' + cell(o.bufKB) + ' KB a CPU' : ''}`, '', systraceLine(o) + '.', ''];
  if (o.policies && o.policies.length) L.push('CPU clusters: ' + o.policies.map(p => `CPUs ${cell(p.cpus)}${p.maxMHz ? ' up to ' + p.maxMHz + ' MHz' : ''}`).join('; ') + '.', '');
  if (o.kgsl) L.push(`The GPU's kgsl files read: ${o.kgsl.length ? o.kgsl.map(cell).join(', ') : 'none'}.`, '');
  if (o.cpuSpan && o.cpuSpan.rows && o.cpuSpan.rows.length) L.push(`### Each CPU's events (ms from the trace's first line${o.cut ? `; the figures keep to ${cell(o.cut.from)} to ${cell(o.cut.to)} ms, where every busy CPU recorded, and the frames' and windows' ms count from ${cell(o.cut.from)}` : ''})`, '', table(o.cpuSpan.cols, o.cpuSpan.rows), '');
  if (o.kinds && o.kinds.length) L.push('Events by kind (what fills the buffer): ' + o.kinds.map(k => `${cell(k[0])} ${cell(k[1])}`).join(', ') + (o.buffer ? `; the buffers held ${cell(o.buffer.held)} of ${cell(o.buffer.written)} written` : '') + '.', '');
  if (o.procs) L.push('### Processes', '', table(o.procs.cols, o.procs.rows || []), '');
  if (o.threads) L.push('### Threads (the busiest, at most 40)', '', table(o.threads.cols, o.threads.rows || []), '');
  const long = o.long || [], W = o.win || { cols: [], rows: [] }, pc = (W.cols || []).filter(c => / MHz$/.test(c) && c !== 'gpu MHz');
  const frameCols = ['at ms', 'ms', 'ran ms', 'runnable ms', 'longest wait ms', 'asleep ms', 'D sleep ms', 'D in', 'CrGpuMain ms', 'CPU %', ...pc, 'GPU %', 'GPU MHz', 'reclaim ms', 'what ran (ms on any CPU)'];
  const frameRow = f => [f.at, f.ms, f.run, f.wait, f.waitMax, f.s, f.d, f.dIn, f.gpuMain, f.cpuPct, ...(f.mhz || []), f.gpuPct, f.gpuMHz, f.reclaim, (f.top || []).map(t => `${t[0]}/${t[1]} ${t[2]}`).join(', ')];
  if (long.length) {
    L.push('### Frames over 20 ms (the page renderer\'s main thread, CrRendererMain, busy for most of it: running, runnable or in D sleep)', '');
    L.push(table(frameCols, long.map(frameRow)), '');
  } else L.push(o.frame ? 'No frame over 20 ms.' : 'No frames counted.', '');
  if (o.gaps && o.gaps.length) L.push('### Gaps over 20 ms the renderer slept through for the most part (an idle page, or waiting on the GPU or the compositor; the five longest)', '', table(frameCols, o.gaps.map(frameRow)), '');
  if (W.rows && W.rows.length) {
    L.push(`### The ${cell(W.ms)} ms windows (${W.rows.length}; GPU busy from ${cell(W.gpuFrom)})`, '');
    L.push(table(['column', 'mean', 'least', 'p95', 'most'], W.cols.slice(1).map((c, k) => [c, ...colStat(W.rows, k + 1)])), '');
    // (the windows of the three longest frames, two windows either side; every window: show --json)
    const ms = W.ms || 10, picks = long.slice().sort((a, b) => b.ms - a.ms).slice(0, 3).sort((a, b) => a.at - b.at);
    for (const f of picks) {
      const a = Math.max(0, Math.floor(f.at / ms) - 2), b = Math.min(W.rows.length - 1, Math.floor((f.at + f.ms) / ms) + 2);
      L.push(`Windows around the ${f.ms} ms frame at ${f.at} ms:`, '', table(W.cols, W.rows.slice(a, b + 1)), '');
    }
    L.push('(Every window: node tools/bench/bench.mjs show <id> --json, the step\'s win.rows.)', '');
  }
  // (the surface estimate first where the headset names one; then the skin kind is a board sensor, said so)
  const ht = h => (h ? [['surface', 'surface'], ['cpu', 'cpu'], ['gpu', 'gpu'], ['skin', h.surface != null ? 'board' : 'skin'], ['battery', 'battery'], ['power', 'power chip']].filter(([k]) => h[k] != null).map(([k, w]) => `${w} ${h[k]} C`).join(', ') + (h.from === 'cached' ? ' (cached)' : '') + (h.status != null ? `, thermal status ${h.status}` : '') : 'unknown');
  if (o.heat) L.push(`Heat before: ${ht(o.heat.before)}; after: ${ht(o.heat.after)}${o.heatTrace && Object.keys(o.heatTrace).length ? '; the hottest the trace saw: ' + Object.entries(o.heatTrace).map(([k, v]) => `${cell(k)} ${cell(v)} C`).join(', ') : ''}.`, '');
  if (o.dBlocked && o.dBlocked.length) L.push('Blocked in the kernel (D sleep, by where): ' + o.dBlocked.map(d => `${cell(d[0])} ${cell(d[1])} times, ${cell(d[2])} ms`).join('; ') + '.', '');
  if (o.notes) L.push(cell(o.notes), '');
  L.push("(Busy: the time a thread ran on any CPU; runnable: ready but waiting for a CPU; D sleep: waiting in the kernel, often for memory or a disk. Names only from fixed lists: Quest Browser's processes (browser, renderer, gpu), compositor, vrshell, systemux, surfaceflinger, system_server, Android's and the Quest's own system processes on the list, hal and its kind, adb shell (this helper's own commands), any other system process as system and any other process as app; threads on the list (Chromium's, Android's, the kernel's, digits as #), any other as other. First run on a Quest 3 on 9 December 2026: tools/bench/SPEC.md 38.7.)");
  return L.join('\n');
}
// ---- fleet care (L5, SPEC 39.4): a helper's last numbers in one line, a flag where one needs a look ----
export function careLine(a, now) {
  const c = a.care || {}, P = [];
  // (heat: the skin or the battery; soc: the CPU or the GPU: shown, never judged. HOT: the thermal status 2 or more alone, SPEC 39.3:
  // on 9 December 2026 idle headsets at status 0 read 53 to 64 C and CPU/GPU 58 to 87 C)
  if (c.heat != null || c.soc != null || c.therm != null) P.push(([c.heat != null ? c.heat + ' C' : '', c.soc != null ? `CPU/GPU ${c.soc} C` : ''].filter(Boolean).join(', ') || 'heat ?') + (c.therm != null ? ` (thermal ${c.therm})` : '') + (c.therm >= 2 ? ' HOT' : ''));
  if (c.rssi != null) P.push(`Wi-Fi ${c.rssi} dBm${c.rssi < -70 ? ' weak' : ''}`);
  if (c.free != null) P.push(`${c.free} GB free${c.free < 2 ? ' LOW' : ''}`);
  if (c.front) P.push(c.front === 'page' ? 'the bench page in front' : c.front === 'browser' ? 'Quest Browser in front, NO bench page' : c.front === 'shell' ? 'NOT in front: only the system shell' : 'NOT in front: another app');
  if (c.prox) P.push(c.prox === 'close' ? 'proximity held' : c.prox === 'open' ? 'proximity NOT held' : 'proximity not reported');
  if (!P.length) return '';
  const old = now && c.at ? Math.round((now - c.at) / 60000) : 0;
  return `${clean(a.name || a.hs)}: ${P.join(', ')}${old >= 3 ? ` (${old} min old)` : ''}`;
}

// ---- SPEC 40: the helper's output at the relay ----
// (40.1) a system trace step's raw text at the relay, in a line: its size, the names beside it, until when it is kept and the
// command that fetches it; or why it is not there ('' for a step from a helper before SPEC 40)
const KEEP_RAW_MS = 7 * 24 * 3600 * 1000;
const mbOf = n => (n / 1048576).toFixed(1) + ' MB';
export function sysrawLine(r, s) {
  const mine = (Array.isArray(r.sysraw) ? r.sysraw : []).filter(e => e && e.i === s.i), raw = mine.find(e => e.part === 'raw'), names = mine.find(e => e.part === 'names');
  const said = s.out && s.out.raw;
  if (raw) return `Raw trace at the relay: ${mbOf(raw.bytes)} compressed${names ? `, the names behind its labels beside it (${mbOf(names.bytes)})` : ''}, kept until ${new Date(+raw.at + KEEP_RAW_MS).toISOString().slice(0, 16).replace('T', ' ')} UTC: node tools/bench/bench.mjs systrace-raw ${r.id} --step ${s.i} --out <folder> (it names every process and thread, and holds any text a program wrote into the trace: keep it on your own computer).`;
  if (said && said.sent === true) return 'Raw trace: sent, no longer at the relay (it keeps them 7 days, and lets the oldest go first past its total).';
  if (said && said.sent === false) return `Raw trace not at the relay: ${clean(String(said.why || '?'))}${names ? `; the names behind its labels are (${mbOf(names.bytes)}): node tools/bench/bench.mjs systrace-raw ${r.id} --step ${s.i} --out <folder>` : ''}.`;
  return '';
}
// (40.2) preflight's rows as the relay keeps them (one a headset, newest first), or a preflight step's own row: a table with when
// and how each was read, the cells (a fix made or refused said beside its cell), the Wi-Fi as its signal alone (never a network's
// name) and the problems; under it a line for Quest Browser's versions when they differ between the rows
export const PF_COLS = ['dnd', 'vol', 'timeout', 'saver', 'camera', 'prox', 'wifi', 'browser', 'guardian'];
export const PF_WORD = { dnd: 'Do Not Disturb', vol: 'volume', timeout: 'screen timeout', saver: 'battery saver', camera: 'camera', prox: 'proximity', wifi: 'Wi-Fi', browser: 'Quest Browser', guardian: 'guardian' };
const pfWifi = w => (!w ? 'unknown' : w.on === false ? 'OFF' : w.connected === false ? 'NOT connected' : (w.rssi != null ? w.rssi + ' dBm' : 'connected') + (w.rssi != null && w.rssi < -70 ? ' weak' : '') + (w.same === false ? ', ANOTHER network' : ''));
const pfAgo = (now, at) => { const m = Math.round((now - at) / 60000); return !(at > 0) ? '-' : m < 1 ? 'now' : m < 120 ? m + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
const pfWords = l => l.map(k => PF_WORD[k] || clean(k)).join(', ');
export function preflightMd(rows, now) {
  const fixed = (x, k) => ((x.fixed || []).includes(k) ? ' (fixed)' : (x.refused || []).includes(k) ? ' (fix REFUSED)' : '');
  const cellOf = (x, k) => (k === 'wifi' ? pfWifi(x.wifi) : x[k] ? clean(String(x[k].say || '')) || '?' : '-') + fixed(x, k);
  const L = [table(['name', 'read', 'how', ...PF_COLS.map(k => PF_WORD[k]), 'problems'], rows.map(x => [clean(x.name), pfAgo(now, x.at), (x.how === 'job' ? 'from the cloud' : 'fleet preflight') + (x.fix ? ', with fixes' : ''),
    ...PF_COLS.map(k => cellOf(x, k)), (x.problems || []).length ? pfWords(x.problems) : 'none']))];
  const vers = rows.filter(x => x.browser && /^\d/.test(String(x.browser.say || ''))).map(x => [clean(x.name), clean(String(x.browser.say))]);
  if (new Set(vers.map(v => v[1])).size > 1) L.push('', `Quest Browser differs between the headsets: ${vers.map(v => v[0] + ' ' + v[1]).join(', ')} (update the older ones: Library, Updates).`);
  const unk = rows.filter(x => (x.unknown || []).length).map(x => `${clean(x.name)}: ${pfWords(x.unknown)}`);
  if (unk.length) L.push('', `Not readable on the headset (not counted): ${unk.join('; ')}.`);
  if (rows.some(x => (x.problems || []).includes('vol'))) L.push('', 'The volume is set by hand (the volume buttons, about a third): a Quest keeps its own against adb, so preflight only reads it.');
  return L.join('\n');
}
// a preflight step in a line (the steps' table)
export function preflightLine(o) {
  if (!o || !o.name) return '';
  return `${clean(o.name)}: ${(o.problems || []).length ? 'problems: ' + pfWords(o.problems) : 'ready'}${(o.fixed || []).length ? '; fixed ' + pfWords(o.fixed) : ''}${(o.refused || []).length ? '; fix REFUSED: ' + pfWords(o.refused) : ''}; ${o.sent ? 'sent to the relay' : 'NOT sent to the relay'}`;
}
