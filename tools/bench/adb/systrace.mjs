// The headset's system trace (plan row M5's tool, tools/bench/SPEC.md 38): atrace's text and a sampler of the GPU's kgsl
// files, reduced on the helper's computer to numbers whose names come from a fixed list: no arguments, addresses or
// strings of the headset's go to the relay. Pure (no adb, no files): adb.mjs runs the capture and feeds the lines in;
// tools/bench/adb/test.mjs feeds a made-up trace and lines shaped as the first real run's.
// First run on a Quest 3 on 9 December 2026 (q3x, 18 traces; SPEC 38.7 has what it answered): atrace keeps no ring by default,
// so each CPU's 5 MB buffer filled, the busiest at about 5 s, and every figure after that was a ghost (threads shown running or
// runnable for seconds). The reduction now stops where the first busy CPU's buffer stopped (`full`), says so, and the step asks
// a larger buffer without the gfx category.

// atrace's categories asked for, those the headset lists (sched: who ran where and the waits; freq: CPU and GPU clocks;
// thermal; memreclaim: direct reclaim). (No gfx since the first run: it read none of its events and every app's graphics marks
// came with it into the buffer. No idle: its cpu_idle events were never read; a CPU's idle share is the windows' busy share's rest.)
export const SYS_CATS = ['sched', 'freq', 'thermal', 'memreclaim'];
export const KGSL = '/sys/class/kgsl/kgsl-3d0';
export const KGSL_FILES = ['gpubusy', 'gpu_busy_percentage', 'gpuclk'];
const WIN = 10000;          // µs: the windows' width (coarser when the record would pass its size)
const LONG = 20000;         // µs: a frame over this is listed with what ran in it
const WAKE_GAP = 1500;      // µs: the renderer's main thread waking after at least this asleep starts a frame
const ST_MAX = 6e6;         // the threads' states kept (five numbers each) for the figures, the windows and the long frames
const OUT_MAX = 120000;     // bytes: the step's record at most
const CUT_MIN = 50000;      // µs: a busy CPU whose events stop more than this before the trace's end may have filled its buffer
const QUIET_X = 4;          // ... when that stretch is also more than this many times its longest quiet stretch before (else it is idle)
const BUSY_SHARE = 0.6;     // a CPU with at least this share of the busiest CPU's events is a busy one (a full buffer holds about as many)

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
// toybox `ps -A -T -o USER,PID,PPID,TID,NAME,CMD`: threads (tid -> pid, comm) and processes (pid -> user, ppid, name). (First run:
// a Quest 3's toybox gives NAME as the process's name and CMD as the thread's under -T, as AOSP's does: the processes came out
// as browser, renderer, gpu, vrshell, surfaceflinger, system_server, adbd and the like.)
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
// two listings as one, the later one first: ps before the capture and after it (first run: 310 to 357 threads that ended before
// the one ps after it were unknown in every trace, most of them the sampler's own short processes). A thread only the listing
// before names is marked old: that listing is taken as the helper arms, up to the wait for the step (minutes) before the capture,
// so its tid may have been given to a new thread since; the reducer takes an old entry only where the trace agrees (the L5 and
// M5 review: the thread's name in the trace is the one ps gave, and its tgid, when the trace has one, the same pid)
export function mergePs(before, after) {
  if (!before) return after || null;
  const threads = new Map(), procs = new Map(before.procs);
  for (const [k, v] of before.threads) threads.set(k, Object.assign({}, v, { old: true }));
  if (after) { for (const [k, v] of after.threads) threads.set(k, v); for (const [k, v] of after.procs) procs.set(k, v); }
  return { threads, procs };
}

// ---------- names: only from fixed lists (default deny, SPEC 38.4) ----------

// a name's shape before it is looked up (letters first; letters, digits, _ . : - and spaces), digit runs written # (a thread's
// number, a binder's pool, a CPU's): '' when it does not fit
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
  [/^com\.oculus\.systemdriver$|^(?:\/\S+\/)?(?:compositor|vrcompositor|timewarp)\w*$/i, 'compositor'],
];
// the other system processes named by themselves: Android's own daemons and system packages and the Quest's own system
// packages, a fixed list (a name not on it is system, or app; the list grows by hand after a real run, SPEC 38.7)
const SYS_PROCS = new Set(['init', 'ueventd', 'logd', 'lmkd', 'servicemanager', 'hwservicemanager', 'vndservicemanager', 'vold', 'netd',
  'installd', 'zygote', 'zygote64', 'webview_zygote', 'audioserver', 'cameraserver', 'mediaserver', 'media.codec', 'media.extractor',
  'media.swcodec', 'media.metrics', 'mediadrmserver', 'statsd', 'incidentd', 'traced', 'traced_probes', 'heapprofd', 'perfetto', 'adbd',
  'keystore2', 'gatekeeperd', 'storaged', 'tombstoned', 'wificond', 'thermal-engine', 'thermalserviced', 'android.process.media',
  'android.process.acore', 'com.android.systemui', 'com.android.phone', 'com.android.bluetooth', 'com.android.networkstack.process',
  'com.oculus.horizon', 'com.oculus.vrruntimeservice', 'com.oculus.guardian', 'com.oculus.vrguardianservice', 'com.oculus.ocms',
  'com.oculus.shellenv', 'com.oculus.os.vrlockscreen', 'com.oculus.os.clearactivity']);
// the hardware services (android.hardware.graphics.composer@2.4-service and the like): these kinds by name, any other as hal
const HAL_KINDS = new Set(['graphics.composer', 'graphics.allocator', 'sensors', 'audio', 'power', 'thermal', 'camera.provider', 'health',
  'memtrack', 'usb', 'wifi', 'bluetooth', 'gnss', 'vibrator', 'light', 'gatekeeper', 'keymaster', 'drm']);
// the users that are the system's (Android's fixed ids below 10000, by the names toybox's ps gives them, or as a number below
// 10000): any other user (an app's u0_a.., an isolated u0_i.., a number from 10000, a name not on this list) is an app's
const SYS_USERS = /^(?:root|system|shell|radio|bluetooth|graphics|input|audio|camera|log|wifi|media\w*|drm\w*|nfc|keystore|logd|statsd|incidentd|lmkd|llkd|gpu_service|network_stack|audioserver|cameraserver|mediacodec|mediaex|tombstoned|nobody|credstore|gsid|artd|secure_element|webview_zygote|sdcard_\w+|dns\w*|clat|vpn|usb|mtp|install|adb|dhcp|gps|mount|hsm|lowpan|uwb|keymaster|context_hub|ext_\w+|external_storage|prng_seeder|virtualizationservice|diced|dmesgd|bpf|wakelock|uhid|readproc|everybody|misc|traced\w*|heapprofd|vendor_\w+|oem_\d+)$/;
const sysUser = (u) => { const x = String(u || ''); return SYS_USERS.test(x) || (/^\d+$/.test(x) && +x < 10000); };
export function procLabel(p) {
  if (!p) return 'unknown';
  if (p.pid === 0) return 'idle';
  if (p.pid === 2 || p.ppid === 2) return 'kernel';
  const n = String(p.name || '').replace(/^\[|\]$/g, '');
  for (const [re, l] of PROC_FIXED) if (re.test(n)) return l;
  if (/^com\.oculus\.browser:/.test(n)) return 'browser child';
  const base = n.split('/').pop(), pkg = base.split(':')[0];
  if (SYS_PROCS.has(pkg)) return pkg;
  if (!sysUser(p.user)) return 'app';          // (never an app's name, nor of a process ps names no system user for)
  const hal = base.match(/^(?:android|vendor)\.hardware\.([a-z_.]+?)@[\d.]+-service/);
  if (hal) return HAL_KINDS.has(hal[1]) ? 'hal ' + hal[1] : 'hal';
  return p.user === 'shell' ? 'adb shell' : 'system';   // (adb's shell: this helper's sampler, ps, dumpsys ...)
}
// the threads named by themselves, a fixed list (as safeName writes them): Chromium's, Android's runtime and system ones, the
// compositor's; any other thread is other, whoever's process it is
const T_FIXED = new Set(['CrRendererMain', 'CrGpuMain', 'CrBrowserMain', 'CrUtilityMain', 'VizCompositorTh', 'Compositor', 'CompositorTileW',
  'Chrome_ChildIOT', 'Chrome_IOThread', 'Chrome_InProcGp', 'ThreadPoolForeg', 'ThreadPoolBackg', 'ThreadPoolServi', 'ThreadPoolSingl',
  'DedicatedWorker', 'ServiceWorker t', 'RenderThread', 'Media', 'AudioOutputDevi', 'GpuMemoryThread', 'GpuWatchdog', 'VizWebView',
  'MemoryInfra', 'NetworkService', 'binder:#_#', 'HwBinder:#_#', 'RenderEngine', 'surfaceflinger', 'system_server', 'app', 'sf',
  'android.display', 'android.anim', 'android.anim.lf', 'android.ui', 'android.fg', 'android.bg', 'android.io', 'ActivityManager',
  'PowerManagerSer', 'HeapTaskDaemon', 'FinalizerDaemon', 'ReferenceQueueD', 'FinalizerWatchd', 'Signal Catcher', 'Jit thread pool',
  'hwuiTask#', 'GPU completion', 'main', 'TimeWarp', 'VrApi', 'kgsl_worker_thr']);
// the kernel's own threads (children of kthreadd: names the kernel gives), by their first word from a fixed list, else kernel
const K_THREADS = /^(?:kworker|ksoftirqd|migration|rcu_\w+|rcuo\w*|irq|kswapd#?|kcompactd#?|kgsl\w*|crtc_\w+|cpuhp|watchdog\w*|kthreadd|kblockd|writeback|khungtaskd|oom_reaper|kauditd|f#fs_\w+|jbd#|loop#|kverityd|psimon|devfreq\w*|hwrng|ufs\w*|scsi_\w+|spi#|mmc\w*|ion\w*|msm\w*|sde\w*|qmi\w*)/;
export function threadLabel(comm, plabel) {
  if (plabel === 'idle') return 'idle';
  if (plabel === 'kernel') { const m = safeName(String(comm || '').split('/')[0]).match(K_THREADS); return m ? m[0] : 'kernel'; }
  const n = safeName(comm);
  return n && T_FIXED.has(n) ? n : 'other';
}
const zoneClass = (z) => (/gpu/i.test(z) ? 'gpu' : /cpu|apc|cluster|silver|gold/i.test(z) ? 'cpu' : /batt/i.test(z) ? 'battery' : /skin|xo|quiet|case|shell|therm/i.test(z) ? 'skin' : 'other');
// a process made during the capture and gone before ps ran: named by the process that made it (task_newtask), as one of a few
// fixed words: the kernel's, adb's shell (adbd's children and this helper's sampler's), an app's (zygote's children too: whose
// they were is unknown, so never named), any other system process's child as system
export const forkLabel = (l) => (l === 'kernel' ? 'kernel' : l === 'adb shell' || l === 'adbd' ? 'adb shell' : l === 'unknown' || l === 'idle' ? 'unknown'
  : /^(?:app|browser|browser child|renderer|gpu|other renderer|zygote|zygote64|webview_zygote)$/.test(l) ? 'app' : 'system');
// the events counted by kind (what fills the buffer: the first run's 595,000 events in every trace): the kernel's tracepoint names
// read here and their families' first word from a fixed list (sde_*, clk_* ...); any other kind as other
const EV_READ = new Set(['sched_switch', 'sched_waking', 'sched_wakeup', 'sched_wakeup_new', 'sched_blocked_reason', 'task_newtask', 'cpu_frequency',
  'gpu_frequency', 'kgsl_pwrlevel', 'kgsl_gpubusy', 'thermal_temperature', 'mm_vmscan_direct_reclaim_begin', 'mm_vmscan_direct_reclaim_end', 'tracing_mark_write', 'print']);
const EV_FAMILIES = new Set(['sched', 'task', 'cpu', 'cpuhp', 'clock', 'clk', 'gpu', 'thermal', 'cdev', 'mm', 'oom', 'cgroup', 'irq', 'softirq', 'ipi',
  'workqueue', 'binder', 'ion', 'dma', 'kgsl', 'sde', 'mdss', 'dpu', 'mali', 'g2d', 'regulator', 'rpm', 'ufshcd', 'scm', 'cam', 'msm', 'rcu', 'timer',
  'hrtimer', 'block', 'f2fs', 'ext4', 'power', 'suspend', 'devfreq', 'bw', 'memlat', 'lmh', 'sugov', 'walt', 'rwmmio', 'tracing', 'signal', 'alarmtimer']);
const evKind = (e) => (EV_READ.has(e) ? e : EV_FAMILIES.has(e.split('_')[0]) ? e.split('_')[0] + '_*' : 'other');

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
  const cN = [], cF = [], cL = [], cG = [];   // per CPU: its events, its first and its last (µs): where its buffer began and stopped;
  // and its longest stretch without an event between them (a tickless CPU is quiet for a while as often as it likes)
  let first = null, last = 0, events = 0, lost = 0, late = 0, sync = null, seen = new Set(), maxCpu = cpus - 1, header = null, samplerPid = 0;
  const kinds = new Map(), zones = new Map();
  // the states the threads left, in the order they ended: thread, state, start and end (µs from the first line), a D sleep's
  // reason. The figures are summed from them in finish, only where the trace is whole (first run: past the first full buffer
  // every thread on that CPU ran or waited on to the end)
  let sN = 0, sCap = 1 << 15, sT = new Int32Array(sCap), sA = new Int32Array(sCap), sB = new Int32Array(sCap), sK = new Uint8Array(sCap), sC = new Uint16Array(sCap), sFull = false;
  const sPush = (tid, k, a, b, c) => {
    if (sN >= ST_MAX) { sFull = true; return -1; }
    if (sN === sCap) {
      sCap *= 2;
      const g = (A, C) => { const x = new C(sCap); x.set(A); return x; };
      sT = g(sT, Int32Array); sA = g(sA, Int32Array); sB = g(sB, Int32Array); sK = g(sK, Uint8Array); sC = g(sC, Uint16Array);
    }
    const r = (x) => (x > 2e9 ? 2e9 : x < -2e9 ? -2e9 : x);   // (µs from the first line, in 32 bits: a bad timestamp is held at the edge)
    sT[sN] = tid; sA[sN] = r(a - first); sB[sN] = r(b - first); sK[sN] = k; sC[sN] = c;
    return sN++;
  };
  const freqEv = [], gpuF = [], gpuB = [], samples = [], rc = [];
  const heat = {}, callers = [''], callerIx = new Map([['', 0]]);
  const thr = (tid, comm) => {
    let t = T.get(tid);
    if (!t) { t = { tid, tgid: 0, mate: 0, parent: 0, comm: '', st: -1, since: 0, run: 0, runs: 0, longest: 0, wait: 0, waits: 0, waitMax: 0, sS: 0, sD: 0, rcSince: 0, fs: null, keep: null, caller: 0, dIx: -1, dEnd: -1, dKeep: -1 }; T.set(tid, t); }
    if (comm && comm !== '<...>' && comm !== t.comm) {
      t.comm = comm;
      if (KEEP_STATE.has(comm) && !t.keep) t.keep = [];
      if (comm === 'CrRendererMain' && !t.fs) t.fs = [];
    }
    return t;
  };
  // (a time older than the state's start, out of order between CPUs: the state changes, nothing is counted, its start stays)
  const setState = (t, s, ts) => {
    if (t.st >= 0 && ts >= t.since) {
      const d = ts - t.since;
      // (a run is kept even when it took no time, as a run; any other state only with a length)
      const ix = d > 0 || t.st === ST.R ? sPush(t.tid, t.st, t.since, ts, t.st === ST.D ? t.caller : 0) : -1;
      // (the D sleep just ended, for a reason that comes after the wake)
      if (t.st === ST.D && s !== ST.D) { t.dIx = t.caller ? -1 : ix; t.dEnd = ts; t.dKeep = t.keep && d > 0 ? t.keep.length : -1; }
      if (t.keep && d > 0) t.keep.push(t.st, t.since, ts, t.st === ST.D ? t.caller : 0);
    }
    if (t.st === ST.D && s !== ST.D) t.caller = 0;   // (a reason belongs to one D sleep: never carried to a later one)
    t.st = s; if (ts >= t.since) t.since = ts;
  };
  const wake = (t, ts) => {
    if (t.st === ST.R || t.st === ST.W) return;
    if (t.fs && t.st >= 0 && ts - t.since >= WAKE_GAP) t.fs.push(ts);
    setState(t, ST.W, ts);
  };
  function feedLine(line) {
    const s = String(line);
    if (s.length < 20) return;
    if (s.charCodeAt(0) === 35) {
      // (# comments and the header; of it only the entries the buffers held and the entries written, and the CPUs: more written
      // than held is a ring that overwrote its oldest)
      const h = s.match(/entries-in-buffer\/entries-written:\s*(\d+)\/(\d+)\s+#P:(\d+)/);
      if (h) header = { held: +h[1], written: +h[2], cpus: +h[3] };
      return;
    }
    const lo = s.match(/^CPU:?\s*(\d+)\s*\[LOST (\d+) EVENTS\]/);
    if (lo) { lost += +lo[2]; return; }
    const m = s.match(LINE);
    if (!m) return;
    const ts = Math.round(parseFloat(m[5]) * 1e6), c = +m[4], ev = m[6];
    let body = m[7];
    if (first == null) first = ts;
    if (ts > last) last = ts; else if (ts < last - 1000) late++;
    if (c > maxCpu) maxCpu = c;
    events++;
    cN[c] = (cN[c] || 0) + 1; if (cF[c] == null) cF[c] = ts; if (!(cL[c] >= ts)) { if (cL[c] != null && ts - cL[c] > (cG[c] || 0)) cG[c] = ts - cL[c]; cL[c] = ts; }
    const kd = evKind(ev); kinds.set(kd, (kinds.get(kd) || 0) + 1);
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
        // (the kernel's function a D sleep waited in, never its offsets. Said at the wake, as the kernel enqueues the task, so
        // after sched_waking: it names the D sleep that just ended; one said while the thread is still in D names that one.
        // First run: on a Quest 3 the callers charged about 95 % of the D sleep and each was a plausible kernel function)
        const w = body.match(/pid=(\d+) iowait=\d+ caller=([A-Za-z_][\w.]{0,47})/);
        if (!w) return;
        const t = thr(+w[1], ''), name = w[2];
        let ix = callerIx.get(name);
        if (ix == null) { if (callers.length >= 256) return; ix = callers.length; callers.push(name); callerIx.set(name, ix); }
        if (t.st === ST.D) t.caller = ix;
        else if (t.dEnd >= 0 && ts >= t.dEnd && ts - t.dEnd <= 2000 && t.dIx >= 0) {
          sC[t.dIx] = ix;
          if (t.keep && t.dKeep >= 0 && t.keep[t.dKeep] === ST.D) t.keep[t.dKeep + 3] = ix;
          t.dIx = -1;
        }
        return;
      }
      case 'task_newtask': {
        // (a task made during the capture, by the line's own thread: a thread of the same process (CLONE_THREAD, 0x10000), or a
        // process of its own whose parent is the maker's: so a task gone before ps ran is still named by whose it was)
        const w = body.match(/^pid=(\d+) comm=(.*?) clone_flags=([0-9a-fA-Fx]+)/);
        if (!w || !htid) return;
        // (its comm here is still the maker's, copied at the clone: kept only as a name until a line of its own names it, so a
        // thread the renderer makes is never taken for a renderer)
        const n = thr(+w[1], ''), maker = thr(htid, ''), fl = parseInt(w[3], 16);
        if (!n.comm && w[2] && w[2] !== '<...>') n.comm = w[2];
        if (fl & 0x10000) { if (maker.tgid && !n.tgid) n.tgid = maker.tgid; n.mate = htid; } else n.parent = htid;
        return;
      }
      case 'mm_vmscan_direct_reclaim_begin': { thr(htid, '').rcSince = ts; return; }
      case 'mm_vmscan_direct_reclaim_end': {
        const t = thr(htid, '');
        if (t.rcSince) { rc.push(t.rcSince, ts); t.rcSince = 0; }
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
        // (busy and elapsed in µs, the share over the elapsed time before the event. First run: no atrace category asked turns
        // kgsl's events on, so a Quest never sends them here; gpu_busy_percentage is read instead. Kept for a build that has them)
        const w = body.match(/busy=(\d+) elapsed=(\d+)/);
        if (w && +w[2] > 0) gpuB.push(ts - +w[2], ts, Math.min(1, +w[1] / +w[2]));
        return;
      }
      case 'thermal_temperature': {
        // (temp in millidegrees: the first run's cpu and gpu zones matched dumpsys's within 1 to 2 C, its battery zone the cell's)
        const w = body.match(/thermal_zone=(\S+) id=\d+ temp_prev=-?\d+ temp=(-?\d+)/);
        if (!w) return;
        const k = zoneClass(w[1]), v = Math.round(+w[2] / 100) / 10;
        if (!(v > -40 && v < 200)) return;
        if (heat[k] == null || v > heat[k]) heat[k] = v;
        // (each zone by its name, for the names file on the owner's computer only)
        if (zones.size < 128 || zones.has(w[1])) { const z = zones.get(w[1]) || { k, max: v }; if (v > z.max) z.max = v; zones.set(w[1], z); }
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
  // the sampler's lines: "p <its shell's pid>" first, then "s <uptime s> <gpubusy busy> <gpubusy total> <gpu_busy_percentage>
  // <gpuclk Hz>", - where a file is missing
  function feedSample(line) {
    const p = String(line).trim().split(/\s+/);
    if (p[0] === 'p' && /^\d{1,7}$/.test(p[1] || '')) { samplerPid = +p[1]; return; }
    if (p[0] !== 's' || p.length < 6) return;
    const n = (x) => (/^\d+(\.\d+)?$/.test(x) ? +x : null);
    const u = n(p[1]);
    if (u == null) return;
    samples.push([Math.round(u * 1e6), n(p[2]), n(p[3]), n(p[4]), n(p[5])]);
  }

  let fin = null;   // (the last finish's labels, for names())
  function finish({ ps = null, policies: pol = policies, sec = 0 } = {}) {
    const notes = [];
    if (first == null || !seen.has('sched_switch')) {
      notes.push(first == null ? 'atrace gave no events' : 'no sched_switch events (atrace could not trace scheduling)');
      if (first == null) return { events: 0, lost, notes };
    }
    const sN0 = sN;   // (the states before the ones still open, which end now)
    for (const t of T.values()) setState(t, -2, last);
    // where the trace is whole (first run, 9 December 2026: atrace keeps no ring unless asked, so a CPU whose buffer filled records
    // nothing more, and a thread switched in there before shows running, one woken for it runnable, to the trace's end; a ring
    // would lose each CPU's start instead). The busy CPUs, those with at least BUSY_SHARE of the busiest one's events (a full
    // buffer holds about as many), are whole from their first event to their last; the figures keep to where all of them are,
    // when that cuts more than CUT_MIN off either end. A busy CPU counts as full (or as begun late) only when its silence at that
    // end is also more than QUIET_X times its longest quiet stretch in between (the L5 and M5 review: a busy tickless CPU merely
    // idle for the last 50 ms was taken for a full buffer, and every figure lost the tail); one quiet no longer than it had been
    // before is idle, said, and nothing is cut for it
    let busyMax = 0;
    for (let c = 0; c < cN.length; c++) if (cN[c] > busyMax) busyMax = cN[c];
    let begin = first, end = last, endCpu = -1, beginCpu = -1;
    const quiet = [];
    for (let c = 0; c < cN.length; c++) {
      if (!(cN[c] >= busyMax * BUSY_SHARE)) continue;
      const gEnd = last - cL[c], gBegin = cF[c] - first, gIn = cG[c] || 0;
      if (gEnd > CUT_MIN && gEnd <= QUIET_X * gIn) quiet.push('CPU ' + c + ' has no events in the last ' + Math.round(gEnd / 1e4) / 100 + ' s, no more than ' + QUIET_X + ' times its longest quiet stretch before (' + Math.round(gIn / 100) / 10 + ' ms): taken as idle, not a full buffer');
      else if (cL[c] < end) { end = cL[c]; endCpu = c; }
      if (gBegin > CUT_MIN && gBegin <= QUIET_X * gIn) quiet.push('CPU ' + c + "'s events begin " + Math.round(gBegin / 1e4) / 100 + ' s in, no more than ' + QUIET_X + ' times its longest quiet stretch after (' + Math.round(gIn / 100) / 10 + ' ms): taken as idle, nothing cut');
      else if (cF[c] > begin) { begin = cF[c]; beginCpu = c; }
    }
    notes.push(...quiet);
    if (last - end <= CUT_MIN) { end = last; endCpu = -1; }
    if (begin - first <= CUT_MIN) { begin = first; beginCpu = -1; }
    if (end - begin < 2 * CUT_MIN) { begin = first; end = last; endCpu = beginCpu = -1; notes.push('no stretch in which every busy CPU recorded: nothing cut'); }
    const span = Math.max(1, end - begin), ncpu = Math.max(1, maxCpu + 1), B = begin - first, E = end - first;
    const ms = (us) => Math.round(us / 100) / 10;
    // the figures, summed from the states inside [begin, end] (finish may be asked twice: summed afresh)
    for (const t of T.values()) { t.run = t.runs = t.longest = t.wait = t.waits = t.waitMax = t.sS = t.sD = 0; }
    const blocked = new Map();
    let ivLen = 0;
    for (let j = 0; j < sN; j++) {
      const a = Math.max(sA[j], B), d = Math.min(sB[j], E) - a;
      if (d < 0 || (d === 0 && sK[j] !== ST.R) || sA[j] > E) continue;
      const t = T.get(sT[j]), k = sK[j];
      if (k === ST.R) { t.run += d; t.runs++; if (d > t.longest) t.longest = d; if (d > ivLen) ivLen = d; }
      else if (k === ST.W) { t.wait += d; t.waits++; if (d > t.waitMax) t.waitMax = d; }
      else if (k === ST.S) t.sS += d;
      else if (k === ST.D) { t.sD += d; if (sC[j]) { const b = blocked.get(sC[j]) || { n: 0, us: 0 }; b.n++; b.us += d; blocked.set(sC[j], b); } }
    }
    // the processes and threads by label
    const P = ps || { threads: new Map(), procs: new Map() };
    // (a ps entry the trace contradicts is not taken: its tgid, when the trace has one, another pid; or, for an entry only the
    // listing before the wait names (old, mergePs), its name another: a tid given to a new thread since)
    const psFits = (t, e) => (t.tgid ? t.tgid === e.pid : !e.old || !t.comm || !e.comm || t.comm === e.comm);
    let psOff = 0;
    const pidOf = (t, depth = 0) => { const e = P.threads.get(t.tid); if (e && psFits(t, e)) return e.pid; if (t.tgid) return t.tgid; const m = t.mate && depth < 8 ? T.get(t.mate) : null; return m ? pidOf(m, depth + 1) : 0; };
    for (const t of T.values()) { const e = P.threads.get(t.tid); if (e && !psFits(t, e) && (t.run || t.wait)) psOff++; }
    const procOf = (t) => { const pid = pidOf(t); return pid ? Object.assign({ pid }, P.procs.get(pid) || {}) : null; };
    // (a thread whose process neither listing names: this helper's sampler's (its shell's pid said in its first line), a thread
    // of or a process made by a task the trace saw make it (task_newtask), its process's first thread's; else 'unknown')
    const lab = new Map();
    const labelOf = (t, depth = 0) => {
      if (lab.has(t.tid)) return lab.get(t.tid);
      lab.set(t.tid, 'unknown');   // (a loop of makers ends here)
      let l = 'unknown';
      const p = procOf(t);
      if (p && p.name) l = procLabel(p);
      else if (samplerPid && (t.tid === samplerPid || (p && p.pid === samplerPid))) l = 'adb shell';
      else if (depth < 8 && t.mate && T.get(t.mate)) l = labelOf(T.get(t.mate), depth + 1);
      else if (depth < 8 && t.parent && T.get(t.parent)) l = forkLabel(labelOf(T.get(t.parent), depth + 1));
      else if (depth < 8 && p && p.pid !== t.tid && T.get(p.pid)) l = labelOf(T.get(p.pid), depth + 1);
      lab.set(t.tid, l);
      return l;
    };
    for (const t of T.values()) { const p = procOf(t); t.p = p && p.name ? p : null; t.pl = labelOf(t); }
    const children = new Map();   // browser child pid -> its threads' comms
    for (const t of T.values()) if (t.pl === 'browser child' && t.p) { const s = children.get(t.p.pid) || new Set(); s.add(t.comm); children.set(t.p.pid, s); }
    // the page's renderer: the CrRendererMain with the most frame starts inside the whole stretch (a browser child's when ps says)
    const fsOf = (t) => t.fs.filter((x) => x >= begin && x <= end);
    const cands = [...T.values()].filter((t) => t.fs).map((t) => [t, fsOf(t)]).filter(([, f]) => f.length > 1);
    cands.sort(([a, fa], [b, fb]) => (b.pl === 'browser child') - (a.pl === 'browser child') || fb.length - fa.length);
    const rend = cands.length ? cands[0][0] : null, rendFs = cands.length ? cands[0][1] : null, rendPid = rend && rend.p ? rend.p.pid : 0;
    for (const t of T.values()) {
      if (t.pl !== 'browser child' || !t.p) continue;
      const s = children.get(t.p.pid);
      t.pl = s && s.has('CrGpuMain') ? 'gpu' : t.p.pid === rendPid ? 'renderer' : s && s.has('CrRendererMain') ? 'other renderer' : 'browser child';
    }
    if (rend && !rend.p) rend.pl = 'renderer';
    for (const t of T.values()) t.tl = threadLabel(t.comm, t.pl);
    // per process and per thread
    const procs = new Map(), threads = new Map();
    let unkN = 0, unkMs = 0;
    for (const t of T.values()) {
      if (!t.run && !t.wait) continue;
      if (t.pl === 'unknown') { unkN++; unkMs += t.run; }
      const a = procs.get(t.pl) || { ms: 0, longest: 0, tids: 0 };
      a.ms += t.run; a.longest = Math.max(a.longest, t.longest); a.tids++; procs.set(t.pl, a);
      const k = t.pl + '\u0000' + t.tl, b = threads.get(k) || { proc: t.pl, thread: t.tl, ms: 0, longest: 0, runs: 0, wait: 0, waitMax: 0, d: 0, tids: 0 };
      b.ms += t.run; b.longest = Math.max(b.longest, t.longest); b.runs += t.runs; b.wait += t.wait; b.waitMax = Math.max(b.waitMax, t.waitMax); b.d += t.sD; b.tids++;
      threads.set(k, b);
    }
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
    // the windows, from begin to end
    const build = (W) => {
      const n = Math.max(1, Math.ceil(span / W)), busy = new Float64Array(n);
      const add = (arr, s, e, v) => { // (v per µs over [s, e), clipped to the windows)
        s = Math.max(s, begin); e = Math.min(e, end); if (e <= s) return;
        for (let i = Math.floor((s - begin) / W), j = Math.min(n - 1, Math.floor((e - 1 - begin) / W)); i <= j; i++) {
          const a = Math.max(s, begin + i * W), b = Math.min(e, begin + (i + 1) * W);
          if (b > a) arr[i] += (b - a) * v;
        }
      };
      for (let j = 0; j < sN; j++) if (sK[j] === ST.R) add(busy, sA[j] + first, sB[j] + first, 1);
      // a step function's average per window: events [ts, value] in order, the value before the first given
      const steps = (ev, v0) => {
        const sum = new Float64Array(n), cov = new Float64Array(n);
        let v = v0, at = begin;
        for (const [ts, val] of ev) { if (ts > at && v != null) { add(sum, at, ts, v); add(cov, at, ts, 1); } if (ts > at) at = ts; v = val; }
        if (v != null && end > at) { add(sum, at, end + 1, v); add(cov, at, end + 1, 1); }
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
    const long = [], gaps = [];
    const winAt = (win, a, b, col) => { const i0 = Math.floor((a - begin) / (win.ms * 1000)), i1 = Math.floor((b - begin) / (win.ms * 1000)); let s = 0, k = 0; for (let i = Math.max(0, i0); i <= Math.min(win.rows.length - 1, i1); i++) { const v = win.rows[i][col]; if (v != null) { s += v; k++; } } return k ? Math.round(s / k) : null; };
    const w10 = build(WIN);
    if (rend) {
      const fs = rendFs, d = [];
      for (let i = 1; i < fs.length; i++) d.push(fs[i] - fs[i - 1]);
      // (a keep list's states inside [a, b): its entries end in order, so the first that ends past a is found by halves)
      const inKeep = (k, a, b) => {
        const o = [0, 0, 0, 0], cal = new Map();
        let lo = 0, hi = k.length / 4;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (k[mid * 4 + 2] <= a) lo = mid + 1; else hi = mid; }
        for (let i = lo * 4; i < k.length && k[i + 1] < b; i += 4) { const s = Math.max(a, k[i + 1]), e = Math.min(b, k[i + 2]); if (e > s) { o[k[i]] += e - s; if (k[i] === ST.D && k[i + 3]) cal.set(k[i + 3], (cal.get(k[i + 3]) || 0) + e - s); } }
        return { o, cal };
      };
      // (L5 review: a gap over 20 ms is a long frame only when the renderer's main thread was busy for most of it: running,
      // runnable or in D sleep. Asleep for most of it, it is counted apart: an idle page, or one waiting on the GPU or the
      // compositor, which scheduling alone cannot tell apart)
      const asleep = new Set();
      for (let i = 0; i < d.length; i++) if (d[i] > LONG) { const { o } = inKeep(rend.keep || [], fs[i], fs[i + 1]); if (o[ST.R] + o[ST.W] + o[ST.D] < d[i] / 2) asleep.add(i); }
      const fr = d.filter((_, i) => !asleep.has(i)), gp = d.filter((_, i) => asleep.has(i));
      const srt = fr.slice().sort((a, b) => a - b), q = (p) => srt[Math.min(srt.length - 1, Math.floor(p * srt.length))];
      frame = { thread: 'CrRendererMain', n: fr.length, median: ms(q(0.5) || 0), p95: ms(q(0.95) || 0), over20: fr.filter((x) => x > LONG).length, over33: fr.filter((x) => x > 33333).length, longest: ms(srt[srt.length - 1] || 0),
        asleep: gp.length, asleepLongest: ms(Math.max(0, ...gp)) };
      const gpuMains = [...T.values()].filter((t) => t.comm === 'CrGpuMain' && t.keep);
      const waitMaxIn = (k, a, b) => { let m = 0; for (let i = 0; i < k.length; i += 4) if (k[i] === ST.W) { const s = Math.max(a, k[i + 1]), e = Math.min(b, k[i + 2]); if (e - s > m) m = e - s; } return m; };
      // (the states that ended before the open ones were closed, in the order they ended: the first that ends at or past x)
      const lowE = (x) => { let lo = 0, hi = sN0; while (lo < hi) { const mid = (lo + hi) >> 1; if (sB[mid] < x) lo = mid + 1; else hi = mid; } return lo; };
      const busyPicks = [], sleepPicks = [];
      for (let i = 0; i < d.length; i++) if (d[i] > LONG) (asleep.has(i) ? sleepPicks : busyPicks).push(i);
      busyPicks.sort((x, y) => d[y] - d[x]); sleepPicks.sort((x, y) => d[y] - d[x]);
      const picks = busyPicks.slice(0, 20).concat(sleepPicks.slice(0, 5)).sort((x, y) => x - y);
      for (const i of picks) {
        const a = fs[i], b = fs[i + 1], { o, cal } = inKeep(rend.keep || [], a, b);
        const top = new Map();
        const take = (j) => {
          if (sK[j] !== ST.R) return;
          const s = Math.max(a, sA[j] + first), e = Math.min(b, sB[j] + first);
          if (e <= s) return;
          const t = T.get(sT[j]), k = t.pl + '\u0000' + t.tl;
          top.set(k, (top.get(k) || 0) + e - s);
        };
        // (the runs that ended at or after a, up to the longest run past b; then the runs still open at the end)
        for (let j = lowE(a - first); j < sN0 && sB[j] <= b - first + ivLen; j++) take(j);
        for (let j = sN0; j < sN; j++) take(j);
        let gm = 0;
        for (const t of gpuMains) gm += inKeep(t.keep, a, b).o[ST.R];
        let rcl = 0;
        for (let j = 0; j < rc.length; j += 2) { const s = Math.max(a, rc[j]), e = Math.min(b, rc[j + 1]); if (e > s) rcl += e - s; }
        const dIn = [...cal.entries()].sort((x, y) => y[1] - x[1])[0];
        (asleep.has(i) ? gaps : long).push({
          at: ms(a - begin), ms: ms(b - a), run: ms(o[ST.R]), wait: ms(o[ST.W]), waitMax: ms(waitMaxIn(rend.keep || [], a, b)), s: ms(o[ST.S]), d: ms(o[ST.D]),
          dIn: dIn ? callers[dIn[0]] : '', gpuMain: ms(gm),
          top: [...top.entries()].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => { const [p, t] = k.split('\u0000'); return [p, t, ms(v)]; }),
          mhz: pl.map((_, c) => winAt(w10, a, b, 2 + c)), cpuPct: winAt(w10, a, b, 1), gpuPct: winAt(w10, a, b, 2 + pl.length), gpuMHz: winAt(w10, a, b, 3 + pl.length), reclaim: ms(rcl),
        });
      }
      notes.push("frames: the page renderer's main thread waking after " + WAKE_GAP / 1000 + ' ms or more asleep (a guess from scheduling; a frame may be split where it waits mid-frame); a gap over 20 ms it slept through for the most part is counted apart, not as a long frame');
    } else notes.push("no frames: no renderer main thread (CrRendererMain) woke repeatedly in the trace (is a page running?)");
    const policiesOut = pl.map((p) => ({ cpus: p.cpus.length > 1 ? p.cpus[0] + '-' + p.cpus[p.cpus.length - 1] : String(p.cpus[0]), maxMHz: p.maxKHz ? Math.round(p.maxKHz / 1000) : null }));
    const dBlocked = [...blocked.entries()].sort((x, y) => y[1].us - x[1].us).slice(0, 8).map(([k, v]) => [callers[k], v.n, ms(v.us)]);
    const cut = endCpu >= 0 || beginCpu >= 0 ? { from: ms(B), to: ms(E), of: ms(last - first), end: endCpu >= 0 ? endCpu : null, start: beginCpu >= 0 ? beginCpu : null } : null;
    if (endCpu >= 0) notes.push('CPU ' + endCpu + "'s trace buffer filled " + Math.round(E / 1e5) / 10 + ' s into the ' + Math.round((last - first) / 1e5) / 10 + ' s trace (atrace keeps no ring: a full CPU records nothing more, and the threads it ran would show running or runnable to the end): every figure stops there');
    if (beginCpu >= 0) notes.push('CPU ' + beginCpu + "'s events begin " + Math.round(B / 1e5) / 10 + ' s into the trace (a ring that overwrote its oldest, or a CPU that came on late): every figure starts there');
    if (header && header.written > header.held) notes.push('the kernel wrote ' + header.written + ' events and its buffers held ' + header.held + ': ' + (header.written - header.held) + ' overwritten (a ring)');
    if (late) notes.push(late + ' lines came over 1 ms out of time order (atrace merges the CPUs\' buffers by time: these are a CPU\'s text out of order)');
    if (lost) notes.push('the kernel lost ' + lost + ' events (its buffer filled): the busy times are low by that much');
    if (sFull) notes.push('over ' + ST_MAX + ' thread states: the later ones are left out of the figures, the windows and the long frames');
    if (unkN) notes.push(unkN + ' threads (' + ms(unkMs) + ' ms busy) of processes neither ps listing names nor the trace saw made: unknown');
    if (psOff) notes.push(psOff + ' threads whose ps entry the trace contradicts (another tgid, or another name in the listing from before the wait): that entry not taken');
    if (samplerPid) notes.push("this helper's sampler (its shell and the short processes it starts) is in adb shell");
    const out = {
      sec: sec || Math.round((last - first) / 1e5) / 10, span: ms(span), events, lost, cpus: ncpu, policies: policiesOut, cut,
      cpuSpan: { cols: ['cpu', 'events', 'first ms', 'last ms'], rows: cN.map((n, c) => (n ? [c, n, ms(cF[c] - first), ms(cL[c] - first)] : null)).filter(Boolean) },
      kinds: [...kinds.entries()].sort((x, y) => y[1] - x[1]).slice(0, 24), buffer: header,
      procs: { cols: ['process', 'busy ms', 'longest run ms', 'threads', '% of the CPUs'], rows: procRows },
      threads: { cols: ['process', 'thread', 'busy ms', 'longest run ms', 'runs', 'runnable ms', 'longest wait ms', 'D sleep ms', 'threads'], rows: threadRows },
      frame, long, gaps, win: w10, heatTrace: heat, dBlocked, sync: sync ? { offset: sync.real - Math.round(sync.ts / 1000) } : null, first: begin, last: end, notes,
    };
    // (at most OUT_MAX bytes: coarser windows first, then fewer threads)
    for (const W of [20000, 50000, 100000, 250000]) { if (JSON.stringify(out).length <= OUT_MAX) break; out.win = build(W); }
    while (JSON.stringify(out).length > OUT_MAX && out.threads.rows.length > 5) out.threads.rows.pop();
    fin = { span };
    return out;
  }
  // The names behind the labels, for the owner's computer only (adb.mjs writes it beside the raw text with --keep-traces; never
  // to the relay): each label's processes as ps names them, the threads labelled other or kernel by their own names, the thermal
  // zones by name. So the fixed lists can grow by hand (SPEC 38.4, 38.7). After finish; '' before.
  function names() {
    if (!fin) return '';
    const pm = new Map(), tm = new Map();
    for (const t of T.values()) {
      if (!t.run && !t.wait) continue;
      const pn = t.p && t.p.name ? t.p.name : samplerPid && t.pl === 'adb shell' ? "(this helper's sampler, or a process it started)" : '(gone before ps ran' + (t.parent ? ', made during the capture' : '') + ')';
      const k = t.pl + '\t' + pn, a = pm.get(k) || [0, 0];
      a[0] += t.run; a[1]++; pm.set(k, a);
      if (t.tl === 'other' || t.tl === 'kernel') { const k2 = t.pl + '\t' + (t.comm || '?'), b = tm.get(k2) || [0, 0]; b[0] += t.run; b[1]++; tm.set(k2, b); }
    }
    const rows = (m) => [...m.entries()].sort((x, y) => y[1][0] - x[1][0]).slice(0, 1500).map(([k, v]) => k + '\t' + Math.round(v[0] / 100) / 10 + '\t' + v[1]);
    return ["# The names behind a system trace's labels: on this computer only, never sent (tools/bench/SPEC.md 38.4).", '',
      '## Processes (label, the process as ps names it, busy ms, threads)', '', ...rows(pm), '',
      '## Threads labelled other or kernel (label, the thread\'s own name, busy ms, threads)', '', ...rows(tm), '',
      '## Thermal zones (kind, zone, hottest C)', '', ...[...zones.entries()].sort((x, y) => y[1].max - x[1].max).map(([z, v]) => v.k + '\t' + z + '\t' + v.max), ''].join('\n');
  }
  return { feedLine, feedSample, finish, names, seen: () => seen, events: () => events };
}
