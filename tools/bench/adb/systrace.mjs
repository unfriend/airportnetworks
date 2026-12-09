// The headset's system trace (plan row M5's tool, tools/bench/SPEC.md 38): atrace's text and a sampler of the GPU's kgsl
// files, reduced on the helper's computer to numbers whose names come from a fixed list: no arguments, addresses or
// strings of the headset's go to the relay. Pure (no adb, no files): adb.mjs runs the capture and feeds the lines in;
// tools/bench/adb/test.mjs feeds a made-up trace.
// Untested on a headset: written against AOSP's atrace and the kernel's ftrace text; no Quest build has run it yet.

// atrace's categories asked for, those the headset lists (sched: who ran where and the waits; freq: CPU and GPU clocks;
// idle; thermal; memreclaim: direct reclaim; gfx: the GPU's memory events where a build has them). Userspace slices that
// come with them are never read.
export const SYS_CATS = ['sched', 'freq', 'idle', 'thermal', 'memreclaim', 'gfx'];
export const KGSL = '/sys/class/kgsl/kgsl-3d0';
export const KGSL_FILES = ['gpubusy', 'gpu_busy_percentage', 'gpuclk'];
const WIN = 10000;          // µs: the windows' width (coarser when the record would pass its size)
const LONG = 20000;         // µs: a frame over this is listed with what ran in it
const WAKE_GAP = 1500;      // µs: the renderer's main thread waking after at least this asleep starts a frame
const IV_MAX = 4e6;         // run intervals kept (three numbers each) for the long frames
const OUT_MAX = 120000;     // bytes: the step's record at most

// `atrace --list_categories`: the category names ("         sched - CPU Scheduling")
export function parseCats(text) {
  const out = new Set();
  for (const l of String(text || '').split(/\r?\n/)) { const m = l.match(/^\s*([a-z_0-9]+) - \S/); if (m) out.add(m[1]); }
  return out;
}
// the cpufreq policies, from the helper's one line each: "policy0 0 1 2 3 / 2016000 1785600" (related CPUs / max kHz, current kHz)
export function parsePolicies(text) {
  const out = [];
  for (const l of String(text || '').split(/\r?\n/)) {
    const m = l.trim().match(/^policy(\d+)\s+([\d ]+?)\s*\/\s*(\d+)?\s*(\d+)?$/);
    if (!m) continue;
    const cpus = m[2].trim().split(/\s+/).map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x < 64);
    if (cpus.length) out.push({ id: +m[1], cpus, maxKHz: m[3] ? +m[3] : null, curKHz: m[4] ? +m[4] : null });
  }
  return out.sort((a, b) => a.cpus[0] - b.cpus[0]);
}
// toybox `ps -A -T -o USER,PID,PPID,TID,NAME,CMD`: threads (tid -> pid, comm) and processes (pid -> user, ppid, name)
export function parsePs(text) {
  const threads = new Map(), procs = new Map();
  for (const l of String(text || '').split(/\r?\n/)) {
    const m = l.match(/^\s*(\S+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s*(.*)$/);
    if (!m) continue;
    const pid = +m[2], ppid = +m[3], tid = +m[4];
    threads.set(tid, { pid, comm: m[6].trim() });
    if (!procs.has(pid) || tid === pid) procs.set(pid, { user: m[1], ppid, name: m[5] });
  }
  return { threads, procs };
}

// ---------- names: a fixed list, or a system name of a checked shape ----------

// a name of a fixed shape (letters first; letters, digits, _ . : - and spaces), digit runs written # (a thread's number, a
// binder's pool, a CPU's): '' when it does not fit, so the caller says 'other'
export function safeName(s, max = 32) {
  const t = String(s || '').replace(/\d+/g, '#').trim();
  return t.length <= max && /^[A-Za-z_][\w#.:\- ]*$/.test(t) ? t : '';
}
// the processes named by a fixed label (M5: Quest Browser's renderer and GPU processes, the compositor and VR shell,
// surfaceflinger, system_server), on the process's name (argv[0]) as ps gives it
const PROC_FIXED = [
  [/^com\.oculus\.browser$/, 'browser'],
  [/^(?:\/system\/bin\/)?surfaceflinger$/, 'surfaceflinger'],
  [/^system_server$/, 'system_server'],
  [/^com\.oculus\.vrshell$/, 'vrshell'],
  [/^com\.oculus\.systemux$/, 'systemux'],
  [/compositor|^com\.oculus\.systemdriver$|timewarp/i, 'compositor'],
];
// Chromium's own thread names (the browser's processes; and for a thread whose process ended before ps looked)
const KNOWN_THREADS = new Set(['CrRendererMain', 'CrGpuMain', 'VizCompositorTh', 'Compositor', 'CompositorTileW', 'Chrome_ChildIOT',
  'Chrome_IOThread', 'ThreadPoolForeg', 'ThreadPoolBackg', 'ThreadPoolServi', 'ThreadPoolSingl', 'DedicatedWorker', 'RenderThread',
  'Media', 'AudioOutputDevi', 'GpuMemoryThread', 'VizWebView', 'CrBrowserMain']);
const isAppUser = (u) => /^u\d+_[ai]\d+$/.test(String(u || ''));
const SYS_PKG = /^(?:com\.oculus\.|com\.meta\.|com\.android\.|android\.)/;
export function procLabel(p) {
  if (!p) return 'unknown';
  if (p.pid === 0) return 'idle';
  if (p.pid === 2 || p.ppid === 2) return 'kernel';
  const n = String(p.name || '').replace(/^\[|\]$/g, '');
  for (const [re, l] of PROC_FIXED) if (re.test(n)) return l;
  if (/^com\.oculus\.browser:/.test(n)) return 'browser child';
  const base = n.split('/').pop();
  // (a third-party app: never its name, only `app`; an app's isolated process likewise)
  if (isAppUser(p.user) && !SYS_PKG.test(base)) return 'app';
  return safeName(base.split(':')[0], 48) || 'system';
}
export function threadLabel(comm, plabel) {
  if (plabel === 'idle') return 'idle';
  if (plabel === 'kernel') return safeName(String(comm || '').split('/')[0]) || 'kernel';
  if (plabel === 'app' || plabel === 'unknown') return KNOWN_THREADS.has(comm) ? comm : 'other';
  return safeName(comm) || 'other';
}
const zoneClass = (z) => (/gpu/i.test(z) ? 'gpu' : /cpu|apc|cluster|silver|gold/i.test(z) ? 'cpu' : /batt/i.test(z) ? 'battery' : /skin|xo|quiet|case|shell|therm/i.test(z) ? 'skin' : 'other');

// ---------- the ftrace text ----------

// "<comm>-<tid> (<tgid>) [<cpu>] <flags> <seconds>: <event>: <body>" (the tgid column and the flags are optional)
const LINE = /^\s*(.+)-(\d+)\s+(?:\(\s*(\d+|-+)\s*\)\s+)?\[(\d{1,3})\]\s+(?:[a-zA-Z.][^\s]{3,5}\s+)?(\d+\.\d+):\s+(\w+):\s?(.*)$/;
const SWITCH = /^prev_comm=(.*) prev_pid=(\d+) prev_prio=(-?\d+) prev_state=(\S+) ==> next_comm=(.*) next_pid=(\d+) next_prio=(-?\d+)/;
const WAKE = /^comm=(.*) pid=(\d+) prio=(-?\d+)/;
const KEEP_STATE = new Set(['CrRendererMain', 'CrGpuMain', 'VizCompositorTh']);
const ST = { R: 0, W: 1, S: 2, D: 3 };

export function systraceReducer({ cpus = 0, policies = [] } = {}) {
  const T = new Map();
  const cpu = [];                       // per CPU: { tid, since } (tid 0: idle)
  let first = null, last = 0, events = 0, lost = 0, sync = null, seen = new Set(), maxCpu = cpus - 1;
  const ivS = [], ivE = [], ivT = [];   // run intervals (µs), in the order they ended
  let ivFull = false, ivLen = 0;
  const freqEv = [], gpuF = [], gpuB = [], samples = [], rc = [];
  const heat = {}, blocked = new Map(), callers = [''], callerIx = new Map([['', 0]]);
  const thr = (tid, comm) => {
    let t = T.get(tid);
    if (!t) { t = { tid, tgid: 0, comm: '', st: -1, since: 0, run: 0, runs: 0, longest: 0, wait: 0, waits: 0, waitMax: 0, sS: 0, sD: 0, reclaim: 0, rcSince: 0, fs: null, keep: null, caller: 0 }; T.set(tid, t); }
    if (comm && comm !== '<...>' && comm !== t.comm) {
      t.comm = comm;
      if (KEEP_STATE.has(comm) && !t.keep) t.keep = [];
      if (comm === 'CrRendererMain' && !t.fs) t.fs = [];
    }
    return t;
  };
  const setState = (t, s, ts) => {
    if (t.st >= 0 && ts >= t.since) {
      const d = ts - t.since;
      if (t.st === ST.R) {
        t.run += d; t.runs++; if (d > t.longest) t.longest = d;
        if (!ivFull) { ivS.push(t.since); ivE.push(ts); ivT.push(t.tid); if (d > ivLen) ivLen = d; if (ivS.length >= IV_MAX) ivFull = true; }
      } else if (t.st === ST.W) { t.wait += d; t.waits++; if (d > t.waitMax) t.waitMax = d; }
      else if (t.st === ST.S) t.sS += d;
      else if (t.st === ST.D) { t.sD += d; if (t.caller) { const b = blocked.get(t.caller); if (b) b.us += d; } }
      if (t.keep && d > 0) t.keep.push(t.st, t.since, ts, t.st === ST.D ? t.caller : 0);
    }
    if (t.st === ST.D && s !== ST.D) t.caller = 0;
    t.st = s; t.since = ts;
  };
  const wake = (t, ts) => {
    if (t.st === ST.R || t.st === ST.W) return;
    if (t.fs && t.st >= 0 && ts - t.since >= WAKE_GAP) t.fs.push(ts);
    setState(t, ST.W, ts);
  };
  function feedLine(line) {
    const s = String(line);
    if (s.length < 20) return;
    if (s.charCodeAt(0) === 35) return;   // (# comments and the header)
    const lo = s.match(/^CPU:?\s*(\d+)\s*\[LOST (\d+) EVENTS\]/);
    if (lo) { lost += +lo[2]; return; }
    const m = s.match(LINE);
    if (!m) return;
    const ts = Math.round(parseFloat(m[5]) * 1e6), c = +m[4], ev = m[6];
    let body = m[7];
    if (first == null) first = ts;
    if (ts > last) last = ts;
    if (c > maxCpu) maxCpu = c;
    events++;
    seen.add(ev);
    const htid = +m[2];
    if (m[3] && /^\d+$/.test(m[3]) && htid) { const t = thr(htid, ''); if (!t.tgid) t.tgid = +m[3]; }
    switch (ev) {
      case 'sched_switch': {
        const w = body.match(SWITCH);
        if (!w) return;
        const pp = +w[2], np = +w[6], ps = w[4];
        if (pp !== 0) {
          const p = thr(pp, w[1]);
          // (a task running when the trace began: running from the trace's first moment)
          if (p.st < 0) { p.st = ST.R; p.since = cpu[c] && cpu[c].tid === pp ? cpu[c].since : first; }
          setState(p, /^R/.test(ps) ? ST.W : /^D/.test(ps) ? ST.D : ST.S, ts);
        }
        if (np !== 0) {
          const n = thr(np, w[5]);
          if (n.st === ST.S || n.st === ST.D) wake(n, ts);   // (no waking seen: switched in straight from asleep)
          setState(n, ST.R, ts);
        }
        cpu[c] = { tid: np, since: ts };
        return;
      }
      case 'sched_waking': case 'sched_wakeup': case 'sched_wakeup_new': {
        const w = body.match(WAKE);
        if (!w || +w[2] === 0) return;
        wake(thr(+w[2], w[1]), ts);
        return;
      }
      case 'sched_blocked_reason': {
        const w = body.match(/pid=(\d+) iowait=\d+ caller=([A-Za-z_][\w.]{0,47})/);
        if (!w) return;
        const t = thr(+w[1], ''), name = w[2];
        let ix = callerIx.get(name);
        if (ix == null) { if (callers.length >= 256) return; ix = callers.length; callers.push(name); callerIx.set(name, ix); }
        t.caller = ix;
        const b = blocked.get(ix) || { n: 0, us: 0 };
        b.n++; blocked.set(ix, b);
        return;
      }
      case 'mm_vmscan_direct_reclaim_begin': { thr(htid, '').rcSince = ts; return; }
      case 'mm_vmscan_direct_reclaim_end': {
        const t = thr(htid, '');
        if (t.rcSince) { t.reclaim += ts - t.rcSince; rc.push(t.rcSince, ts); t.rcSince = 0; }
        return;
      }
      case 'cpu_frequency': {
        const w = body.match(/state=(\d+) cpu_id=(\d+)/);
        if (w) freqEv.push(ts, +w[2], +w[1]);
        return;
      }
      case 'gpu_frequency': {
        const w = body.match(/state=(\d+)/);
        if (w) gpuF.push(ts, +w[1] / 1000);   // (kHz)
        return;
      }
      case 'kgsl_pwrlevel': {
        const w = body.match(/\bfreq=(\d+)/);
        if (w) gpuF.push(ts, +w[1] / 1e6);    // (Hz)
        return;
      }
      case 'kgsl_gpubusy': {
        const w = body.match(/busy=(\d+) elapsed=(\d+)/);
        if (w && +w[2] > 0) gpuB.push(ts - +w[2], ts, Math.min(1, +w[1] / +w[2]));
        return;
      }
      case 'thermal_temperature': {
        const w = body.match(/thermal_zone=(\S+) id=\d+ temp_prev=-?\d+ temp=(-?\d+)/);
        if (!w) return;
        const k = zoneClass(w[1]), v = Math.round(+w[2] / 100) / 10;
        if (v > -40 && v < 200 && (heat[k] == null || v > heat[k])) heat[k] = v;
        return;
      }
      case 'print': if (!/^tracing_mark_write: /.test(body)) return; body = body.slice(20); // falls through
      case 'tracing_mark_write': {
        // (only atrace's own clock marker: every other userspace mark is left unread)
        const w = body.match(/^trace_event_clock_sync: realtime_ts=(\d+)/);
        if (w) sync = { ts, real: +w[1] };
        return;
      }
      default:
    }
  }
  // the sampler's lines: "s <uptime s> <gpubusy busy> <gpubusy total> <gpu_busy_percentage> <gpuclk Hz>", - where a file is missing
  function feedSample(line) {
    const p = String(line).trim().split(/\s+/);
    if (p[0] !== 's' || p.length < 6) return;
    const n = (x) => (/^\d+(\.\d+)?$/.test(x) ? +x : null);
    const u = n(p[1]);
    if (u == null) return;
    samples.push([Math.round(u * 1e6), n(p[2]), n(p[3]), n(p[4]), n(p[5])]);
  }

  function finish({ ps = null, policies: pol = policies, sec = 0 } = {}) {
    const notes = [];
    if (first == null || !seen.has('sched_switch')) {
      notes.push(first == null ? 'atrace gave no events' : 'no sched_switch events (atrace could not trace scheduling)');
      if (first == null) return { events: 0, lost, notes };
    }
    for (const t of T.values()) setState(t, -2, last);
    const span = Math.max(1, last - first), ncpu = Math.max(1, maxCpu + 1);
    // the processes and threads by label
    const P = ps || { threads: new Map(), procs: new Map() };
    const procOf = (t) => { const e = P.threads.get(t.tid), pid = e ? e.pid : t.tgid || 0; return pid ? Object.assign({ pid }, P.procs.get(pid) || {}) : null; };
    const children = new Map();   // browser child pid -> its threads' comms
    // (a thread whose process ps no longer lists: 'unknown', its thread named only from Chromium's own list)
    for (const t of T.values()) { const p = procOf(t); t.p = p; t.pl = p && p.name ? procLabel(p) : 'unknown'; }
    for (const t of T.values()) if (t.pl === 'browser child') { const s = children.get(t.p.pid) || new Set(); s.add(t.comm); children.set(t.p.pid, s); }
    // the page's renderer: the CrRendererMain with the most frame starts (a browser child's when ps says)
    const cands = [...T.values()].filter((t) => t.fs && t.fs.length > 1);
    cands.sort((a, b) => (b.pl === 'browser child') - (a.pl === 'browser child') || b.fs.length - a.fs.length);
    const rend = cands[0] || null, rendPid = rend && rend.p ? rend.p.pid : 0;
    for (const t of T.values()) {
      if (t.pl !== 'browser child') continue;
      const s = children.get(t.p.pid);
      t.pl = s && s.has('CrGpuMain') ? 'gpu' : t.p.pid === rendPid ? 'renderer' : s && s.has('CrRendererMain') ? 'other renderer' : 'browser child';
    }
    if (rend && !rend.p) rend.pl = 'renderer';
    for (const t of T.values()) t.tl = threadLabel(t.comm, t.pl);
    // per process and per thread
    const procs = new Map(), threads = new Map();
    for (const t of T.values()) {
      if (!t.run && !t.wait) continue;
      const a = procs.get(t.pl) || { ms: 0, longest: 0, tids: 0 };
      a.ms += t.run; a.longest = Math.max(a.longest, t.longest); a.tids++; procs.set(t.pl, a);
      const k = t.pl + '\u0000' + t.tl, b = threads.get(k) || { proc: t.pl, thread: t.tl, ms: 0, longest: 0, runs: 0, wait: 0, waitMax: 0, d: 0, tids: 0 };
      b.ms += t.run; b.longest = Math.max(b.longest, t.longest); b.runs += t.runs; b.wait += t.wait; b.waitMax = Math.max(b.waitMax, t.waitMax); b.d += t.sD; b.tids++;
      threads.set(k, b);
    }
    const ms = (us) => Math.round(us / 100) / 10;
    const procRows = [...procs.entries()].map(([k, a]) => [k, ms(a.ms), ms(a.longest), a.tids, Math.round(a.ms / span / ncpu * 1000) / 10]).sort((x, y) => y[1] - x[1]);
    const threadRows = [...threads.values()].sort((x, y) => y.ms - x.ms).slice(0, 40).map((b) => [b.proc, b.thread, ms(b.ms), ms(b.longest), b.runs, ms(b.wait), ms(b.waitMax), ms(b.d), b.tids]);
    // the policies: from the helper's read, else from which CPUs change clock together
    let pl = (pol || []).filter((p) => p.cpus.length);
    if (!pl.length) {
      const sig = new Map();
      for (let i = 0; i < freqEv.length; i += 3) { const k = freqEv[i + 1]; sig.set(k, (sig.get(k) || '') + Math.round(freqEv[i] / 1000) + ':' + freqEv[i + 2] + ','); }
      const groups = new Map();
      for (const [c, s] of [...sig.entries()].sort((a, b) => a[0] - b[0])) { const g = groups.get(s) || []; g.push(c); groups.set(s, g); }
      pl = [...groups.values()].map((cpusOf, i) => ({ id: i, cpus: cpusOf, maxKHz: null, curKHz: null }));
      if (pl.length) notes.push('the CPU clusters were told apart by their clock changes (the cpufreq policies were not read)');
    }
    // the windows
    const build = (W) => {
      const n = Math.max(1, Math.ceil(span / W)), busy = new Float64Array(n);
      const add = (arr, s, e, v) => { // (v per µs over [s, e), clipped to the windows)
        s = Math.max(s, first); e = Math.min(e, last); if (e <= s) return;
        for (let i = Math.floor((s - first) / W), j = Math.min(n - 1, Math.floor((e - 1 - first) / W)); i <= j; i++) {
          const a = Math.max(s, first + i * W), b = Math.min(e, first + (i + 1) * W);
          if (b > a) arr[i] += (b - a) * v;
        }
      };
      for (let i = 0; i < ivS.length; i++) add(busy, ivS[i], ivE[i], 1);
      // a step function's average per window: events [ts, value] in order, the value before the first given
      const steps = (ev, v0) => {
        const sum = new Float64Array(n), cov = new Float64Array(n);
        let v = v0, at = first;
        for (const [ts, val] of ev) { if (ts > at && v != null) { add(sum, at, ts, v); add(cov, at, ts, 1); } if (ts > at) at = ts; v = val; }
        if (v != null && last > at) { add(sum, at, last + 1, v); add(cov, at, last + 1, 1); }
        return Array.from(sum, (x, i) => (cov[i] > 0 ? x / cov[i] : null));
      };
      // (a sampled value holds at most 100 ms past the last sample: a sampler that stopped early leaves the windows after it empty)
      const tail = (ev) => (ev.length ? ev.concat([[ev[ev.length - 1][0] + 100000, null]]) : ev);
      const polCols = pl.map((p) => {
        const ev = [];
        for (let i = 0; i < freqEv.length; i += 3) if (p.cpus.includes(freqEv[i + 1])) ev.push([freqEv[i], freqEv[i + 2] / 1000]);
        return steps(ev, p.curKHz != null ? p.curKHz / 1000 : null);
      });
      // the GPU's busy share: kgsl's own events, else gpu_busy_percentage, else gpubusy's two counters
      let gpuFrom = '', gpu = null;
      if (gpuB.length) {
        gpuFrom = 'kgsl_gpubusy events';
        const sum = new Float64Array(n), cov = new Float64Array(n);
        for (let i = 0; i < gpuB.length; i += 3) { add(sum, gpuB[i], gpuB[i + 1], gpuB[i + 2] * 100); add(cov, gpuB[i], gpuB[i + 1], 1); }
        gpu = Array.from(sum, (x, i) => (cov[i] > 0 ? x / cov[i] : null));
      } else if (samples.some((s) => s[3] != null)) {
        gpuFrom = 'gpu_busy_percentage';
        gpu = steps(tail(samples.filter((s) => s[3] != null).map((s) => [s[0], Math.min(100, s[3])])), null);
      } else if (samples.some((s) => s[1] != null && s[2] != null)) {
        gpuFrom = 'gpubusy';
        const ev = [];
        let prev = null;
        for (const s of samples) {
          if (s[1] == null || !(s[2] > 0)) continue;
          // (its counters grow over kgsl's own window and start again with the next: a fall is a new window. A growth is the
          // share between the two samples, so it holds from the earlier one; a fresh window's own share from this sample on)
          const grew = prev && s[2] > prev[2] && s[1] >= prev[1];
          const pct = grew ? (s[1] - prev[1]) / (s[2] - prev[2]) * 100 : prev && s[2] === prev[2] && s[1] === prev[1] ? null : s[1] / s[2] * 100;
          if (pct != null) ev.push([grew ? prev[0] : s[0], Math.min(100, Math.max(0, pct))]);
          prev = s;
        }
        gpu = steps(tail(ev), null);
      }
      // (the GPU's clock: its frequency events, else gpuclk as sampled; the value applies from its moment on)
      const gEv = [];
      for (let i = 0; i < gpuF.length; i += 2) gEv.push([gpuF[i], gpuF[i + 1]]);
      const gclk = gEv.length ? steps(gEv, null) : samples.some((s) => s[4] != null) ? steps(tail(samples.filter((s) => s[4] != null).map((s) => [s[0], s[4] / 1e6])), null) : null;
      const rows = [];
      const r0 = (x) => (x == null ? null : Math.round(x));
      for (let i = 0; i < n; i++) {
        const w = Math.min(W, span - i * W);
        rows.push([Math.round(i * W / 1000), w > 0 ? Math.min(100, Math.round(busy[i] / (w * ncpu) * 100)) : 0, ...polCols.map((c) => r0(c[i])), gpu ? r0(gpu[i]) : null, gclk ? r0(gclk[i]) : null]);
      }
      return { ms: W / 1000, cols: ['ms', 'cpu %', ...pl.map((p) => 'cpu' + p.cpus[0] + '-' + p.cpus[p.cpus.length - 1] + ' MHz'), 'gpu %', 'gpu MHz'], rows, gpuFrom: gpuFrom || (gclk ? '' : 'none') };
    };
    // the frames of the page's renderer
    let frame = null;
    const long = [];
    const winAt = (win, a, b, col) => { const i0 = Math.floor((a - first) / (win.ms * 1000)), i1 = Math.floor((b - first) / (win.ms * 1000)); let s = 0, k = 0; for (let i = Math.max(0, i0); i <= Math.min(win.rows.length - 1, i1); i++) { const v = win.rows[i][col]; if (v != null) { s += v; k++; } } return k ? Math.round(s / k) : null; };
    const w10 = build(WIN);
    if (rend) {
      const fs = rend.fs, d = [];
      for (let i = 1; i < fs.length; i++) d.push(fs[i] - fs[i - 1]);
      const srt = d.slice().sort((a, b) => a - b), q = (p) => srt[Math.min(srt.length - 1, Math.floor(p * srt.length))];
      frame = { thread: 'CrRendererMain', n: d.length, median: ms(q(0.5)), p95: ms(q(0.95)), over20: d.filter((x) => x > 20000).length, over33: d.filter((x) => x > 33333).length, longest: ms(srt[srt.length - 1] || 0) };
      const gpuMains = [...T.values()].filter((t) => t.comm === 'CrGpuMain' && t.keep);
      const inKeep = (k, a, b) => { const o = [0, 0, 0, 0], cal = new Map(); for (let i = 0; i < k.length; i += 4) { const s = Math.max(a, k[i + 1]), e = Math.min(b, k[i + 2]); if (e > s) { o[k[i]] += e - s; if (k[i] === ST.D && k[i + 3]) cal.set(k[i + 3], (cal.get(k[i + 3]) || 0) + e - s); } } return { o, cal }; };
      const waitMaxIn = (k, a, b) => { let m = 0; for (let i = 0; i < k.length; i += 4) if (k[i] === ST.W) { const s = Math.max(a, k[i + 1]), e = Math.min(b, k[i + 2]); if (e - s > m) m = e - s; } return m; };
      const lowE = (x) => { let lo = 0, hi = ivE.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ivE[mid] < x) lo = mid + 1; else hi = mid; } return lo; };
      const picks = [];
      for (let i = 0; i < d.length; i++) if (d[i] > LONG) picks.push(i);
      picks.sort((x, y) => d[y] - d[x]);
      for (const i of picks.slice(0, 20).sort((x, y) => x - y)) {
        const a = fs[i], b = fs[i + 1], { o, cal } = inKeep(rend.keep || [], a, b);
        const top = new Map();
        // (the runs ended at or after a, in the order they ended, up to the longest run past b)
        for (let j = lowE(a); j < ivE.length && ivE[j] <= b + ivLen; j++) {
          const s = Math.max(a, ivS[j]), e = Math.min(b, ivE[j]);
          if (e <= s) continue;
          const t = T.get(ivT[j]), k = t.pl + '\u0000' + t.tl;
          top.set(k, (top.get(k) || 0) + e - s);
        }
        let gm = 0;
        for (const t of gpuMains) gm += inKeep(t.keep, a, b).o[ST.R];
        let rcl = 0;
        for (let j = 0; j < rc.length; j += 2) { const s = Math.max(a, rc[j]), e = Math.min(b, rc[j + 1]); if (e > s) rcl += e - s; }
        const dIn = [...cal.entries()].sort((x, y) => y[1] - x[1])[0];
        long.push({
          at: ms(a - first), ms: ms(b - a), run: ms(o[ST.R]), wait: ms(o[ST.W]), waitMax: ms(waitMaxIn(rend.keep || [], a, b)), s: ms(o[ST.S]), d: ms(o[ST.D]),
          dIn: dIn ? callers[dIn[0]] : '', gpuMain: ms(gm),
          top: [...top.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => { const [p, t] = k.split('\u0000'); return [p, t, ms(v)]; }),
          mhz: pl.map((_, c) => winAt(w10, a, b, 2 + c)), cpuPct: winAt(w10, a, b, 1), gpuPct: winAt(w10, a, b, 2 + pl.length), gpuMHz: winAt(w10, a, b, 3 + pl.length), reclaim: ms(rcl),
        });
      }
      notes.push("frames: the page renderer's main thread waking after " + WAKE_GAP / 1000 + ' ms or more asleep (a guess from scheduling; a frame may be split where it waits mid-frame)');
    } else notes.push("no frames: no renderer main thread (CrRendererMain) woke repeatedly in the trace (is a page running?)");
    const policiesOut = pl.map((p) => ({ cpus: p.cpus.length > 1 ? p.cpus[0] + '-' + p.cpus[p.cpus.length - 1] : String(p.cpus[0]), maxMHz: p.maxKHz ? Math.round(p.maxKHz / 1000) : null }));
    const dBlocked = [...blocked.entries()].sort((x, y) => y[1].us - x[1].us).slice(0, 8).map(([k, v]) => [callers[k], v.n, ms(v.us)]);
    if (lost) notes.push('the kernel lost ' + lost + ' events (its buffer filled): the busy times are low by that much');
    if (ivFull) notes.push('over ' + IV_MAX + ' runs: the later ones are left out of the windows and the long frames');
    const out = {
      sec: sec || Math.round(span / 1e5) / 10, span: ms(span), events, lost, cpus: ncpu, policies: policiesOut,
      procs: { cols: ['process', 'busy ms', 'longest run ms', 'threads', '% of the CPUs'], rows: procRows },
      threads: { cols: ['process', 'thread', 'busy ms', 'longest run ms', 'runs', 'runnable ms', 'longest wait ms', 'D sleep ms', 'threads'], rows: threadRows },
      frame, long, win: w10, heatTrace: heat, dBlocked, sync: sync ? { offset: sync.real - Math.round(sync.ts / 1000) } : null, first, last, notes,
    };
    // (at most OUT_MAX bytes: coarser windows first, then fewer threads)
    for (const W of [20000, 50000, 100000, 250000]) { if (JSON.stringify(out).length <= OUT_MAX) break; out.win = build(W); }
    while (JSON.stringify(out).length > OUT_MAX && out.threads.rows.length > 5) out.threads.rows.pop();
    return out;
  }
  return { feedLine, feedSample, finish, seen: () => seen, events: () => events };
}
