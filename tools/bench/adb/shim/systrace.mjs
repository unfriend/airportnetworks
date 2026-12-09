// The adb helper's made-up system trace (tools/bench/SPEC.md 38), for its tests (tools/bench/adb/test.mjs, tools/bench/test-tool.mjs):
// atrace's text as `atrace -t` prints it, the kgsl sampler's lines and a ps listing. Eight CPUs in two clusters; the page's renderer
// waking every 11.1 ms, one frame of 50 ms in which an app's thread holds its CPU (with a direct reclaim) and the GPU is busier; a
// thread blocked in D; an app's userspace mark with a secret and a path, which must never leave the reducer; 12 events lost.
// The secrets: the app com.secret.game (its thread SecretGameThr), the mark's SECRET-42 and /data/ path.
export function makeSystrace() {
  const ev = [], F = 11.111, T0 = 100;   // ms
  const comm = { 5000: 'CrRendererMain', 4005: 'CrGpuMain', 600: 'surfaceflinger', 150: 'kworker/u16:3', 1250: 'binder:1200_5', 905: 'TimeWarp', 7000: 'secret.game', 7001: 'SecretGameThr', 3010: 'Chrome_IOThread' };
  const tg = { 5000: 5000, 4005: 4000, 600: 600, 150: 150, 1250: 1200, 905: 900, 7000: 7000, 7001: 7000, 3010: 3000 };
  const runs = [[], [], [], [], [], [], [], []];   // per CPU: [start ms, end ms, tid, prev_state]
  const wakes = [];                               // [ms, tid]
  const blocked = [];
  const starts = [];
  for (let k = 0, t = T0; t < 2000; k++) { starts.push(t); t += k === 100 ? 50 : F; }
  starts.forEach((t, k) => {
    wakes.push([t, 5000]);
    if (k === 100) {
      runs[2].push([t - 5, t + 30, 7001, 'R'], [t + 30, t + 45, 5000, 'S']);
      runs[3].push([t + 45.2, t + 47.2, 4005, 'S']);
    } else if (k === 50) {
      runs[2].push([t + 0.1, t + 2, 5000, 'D']); blocked.push([t + 2, 5000]); wakes.push([t + 2.9, 5000]); runs[2].push([t + 3, t + 5, 5000, 'S']);
      runs[3].push([t + 5.2, t + 7.2, 4005, 'S']);
    } else {
      runs[2].push([t + 0.1, t + 4.1, 5000, 'S']);
      runs[3].push([t + 4.2, t + 6.2, 4005, 'S']);
    }
    runs[0].push([t + 7, t + 7.5, 600, 'S'], [t + 8, t + 8.2, 150, 'S']);
    runs[1].push([t + 1, t + 1.5, 1250, 'S'], [t + 9, t + 10, 905, 'S']);
  });
  for (let x = T0; x < 2000; x += 10) runs[5].push([x, x + 9, 7000, 'R']);
  runs[6].push([T0 + 3, T0 + 4, 3010, 'S']);
  const line = (ms, c, who, tid, name, body) => ev.push([ms, c, `${who.padStart(16)}-${tid} (${tid ? tg[tid] || tid : '-----'}) [00${c}] d..2 ${(ms / 1000).toFixed(6)}: ${name}: ${body}`]);
  const sw = (ms, c, p, ps, n) => line(ms, c, p ? comm[p] : '<idle>', p, 'sched_switch',
    `prev_comm=${p ? comm[p] : 'swapper/' + c} prev_pid=${p} prev_prio=120 prev_state=${p ? ps : 'R'} ==> next_comm=${n ? comm[n] : 'swapper/' + c} next_pid=${n} next_prio=120`);
  runs.forEach((list, c) => {
    list.sort((a, b) => a[0] - b[0]);
    let cur = 0, curEnd = -1, curPs = 'R';
    for (const [s, e, tid, ps] of list) {
      if (cur && curEnd < s - 1e-9) { sw(curEnd, c, cur, curPs, 0); cur = 0; }
      sw(s, c, cur, curPs, tid);
      cur = tid; curEnd = e; curPs = ps;
    }
    if (cur) sw(curEnd, c, cur, curPs, 0);
  });
  for (const [ms, tid] of wakes) line(ms, 0, '<idle>', 0, 'sched_waking', `comm=${comm[tid]} pid=${tid} prio=120 target_cpu=002`);
  for (const [ms, tid] of blocked) line(ms + 0.01, 2, comm[tid], tid, 'sched_blocked_reason', `pid=${tid} iowait=0 caller=__lock_page_killable+0x1c/0x40`);
  // (a direct reclaim inside the long frame, on the app's thread)
  const L = starts[100];
  line(L + 2, 2, comm[7001], 7001, 'mm_vmscan_direct_reclaim_begin', 'order=0 may_writepage=1 gfp_flags=GFP_HIGHUSER_MOVABLE');
  line(L + 7, 2, comm[7001], 7001, 'mm_vmscan_direct_reclaim_end', 'nr_reclaimed=32');
  for (let c = 0; c < 8; c++) line(T0 - 1, c, '<idle>', 0, 'cpu_frequency', `state=${c < 4 ? 1785600 : 2016000} cpu_id=${c}`);
  for (let c = 4; c < 8; c++) line(1000, c, '<idle>', 0, 'cpu_frequency', `state=2265600 cpu_id=${c}`);
  line(T0 - 2, 0, 'atrace', 0, 'tracing_mark_write', 'trace_event_clock_sync: realtime_ts=1765280000000');
  line(T0 - 2, 0, 'atrace', 0, 'tracing_mark_write', 'B|7000|com.secret.game: level SECRET-42 loaded from /data/user/0/com.secret.game');
  line(500, 4, '<idle>', 0, 'thermal_temperature', 'thermal_zone=cpu-1-0-usr id=13 temp_prev=45100 temp=46300');
  line(600, 4, '<idle>', 0, 'thermal_temperature', 'thermal_zone=gpuss-0-usr id=20 temp_prev=50100 temp=51200');
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const text = ['capturing trace... done', 'TRACE:', '# tracer: nop', '#', '#           TASK-PID    TGID   CPU#  ||||    TIMESTAMP  FUNCTION',
    ...ev.map((e) => e[2]).slice(0, 500), 'CPU:3 [LOST 12 EVENTS]', ...ev.map((e) => e[2]).slice(500)].join('\n') + '\n';
  const kgsl = [];
  for (let ms = 90; ms < 2200; ms += 10) {
    const hot = ms >= L && ms < L + 50;
    kgsl.push(`s ${(ms / 1000).toFixed(2)} - - ${hot ? 90 : 40} ${hot ? 587000000 : 492000000}`);
  }
  const ps = ['USER PID PPID TID NAME CMD',
    'u0_i9 5000 700 5000 com.oculus.browser:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0 CrRendererMain',
    'u0_a60 4000 700 4000 com.oculus.browser:privileged_process0 rocess0:privileged',
    'u0_a60 4000 700 4005 com.oculus.browser:privileged_process0 CrGpuMain',
    'u0_a60 3000 700 3000 com.oculus.browser oculus.browser',
    'u0_a60 3000 700 3010 com.oculus.browser Chrome_IOThread',
    'u0_a150 7000 700 7000 com.secret.game secret.game',
    'u0_a150 7000 700 7001 com.secret.game SecretGameThr',
    'system 600 1 600 /system/bin/surfaceflinger surfaceflinger',
    'system 1200 700 1250 system_server binder:1200_5',
    'system 900 700 905 com.oculus.systemdriver TimeWarp',
    'root 150 2 150 [kworker/u16:3] kworker/u16:3'].join('\n') + '\n';
  return { text, kgsl: kgsl.join('\n') + '\n', ps, longAt: L - (T0 - 2) };
}

// The first real run's failure, as fixed test data (9 December 2026, q3x: tools/bench/SPEC.md 38.7): atrace keeps no ring, so
// each CPU keeps only its first `cap` events and records nothing more. Six CPUs, 3 s. CPU 3 (the page's renderer two frames in
// three, kworker/3:1 four times a frame) fills first, at about half the trace, on a kworker just switched in, which would show
// running to the end; CPU 2 (statsd's binder every 3 ms, the renderer every third frame) fills later, on statsd's binder. The
// renderer, woken from CPU 0 and switched in on the full CPU, would show runnable for the rest and its frames over 20 ms.
// Besides: a kernel worker's 30 ms D sleeps whose reason (a camera driver's function) comes after the wake; the renderer's own
// D sleep (a write lock); a thread the renderer makes (task_newtask, gone before ps); this helper's sampler (its shell's pid on
// its first line, a short process every 100 ms); logcat, listed only by the ps before; a vendor daemon with a secret name and
// thread; an app; pinned clocks; four thermal zones (one a board sensor's); 21 clk events, one of a kind nobody reads, one line
// out of time order; and the header with as many entries written as held (no ring, no overwrite).
export function makeFilled({ cap = 2500 } = {}) {
  const T0 = 200000, END = T0 + 3000, F = 25 / 3;   // ms
  const comm = { 5000: 'CrRendererMain', 5050: 'ThreadPoolForeg', 120: 'kworker/3:1', 151: 'kworker/u16:2', 1180: 'binder:1103_2', 1520: 'SensorThread', 7001: 'SecretGameThr', 9000: 'sh', 8500: 'logcat' };
  const tg = { 5000: 5000, 120: 120, 151: 151, 1180: 1103, 1520: 1500, 7001: 7000, 9000: 9000, 8500: 8500 };   // (5050 and the sampler's children: -----)
  const nm = (tid) => comm[tid] || (tid >= 9100 && tid < 9200 ? 'sleep' : '?');
  const ev = [];
  const line = (ms, c, tid, name, body, tin = 0) => ev.push([ms, c, `${(tid ? nm(tid) : '<idle>').padStart(16)}-${tid} (${tid && tg[tid] ? tg[tid] : '-----'}) [00${c}] d..2 ${(ms / 1000).toFixed(6)}: ${name}: ${body}`, tin]);
  const runs = [[], [], [], [], [], []];   // per CPU: [start, end, tid, prev_state]
  const waking = (ms, c, tid, on = c) => line(ms, c, 0, 'sched_waking', `comm=${nm(tid)} pid=${tid} prio=120 target_cpu=00${on}`);
  // the renderer: woken from CPU 0 every 8.33 ms, run on CPU 3 two frames in three, on CPU 2 the third; frame 30 with a D sleep
  // (a write lock, said after the wake); frame 60 makes a thread
  const rend2 = [];
  for (let k = 0, t = T0 + 5; t < END - 5; k++, t = T0 + 5 + k * F) {
    const c = k % 3 ? 3 : 2;
    waking(t, 0, 5000, c);
    if (k === 30) {
      runs[c].push([t + 0.1, t + 1, 5000, 'D'], [t + 2.3, t + 3.1, 5000, 'S']);
      waking(t + 2.2, 0, 5000, c);
      line(t + 2.21, 0, 0, 'sched_blocked_reason', 'pid=5000 iowait=0 caller=rwsem_down_write_slowpath+0x2a0/0x5c0');
    } else runs[c].push([t + 0.1, t + 3.1, 5000, 'S']);
    if (c === 2) rend2.push([t + 0.1, t + 3.1]);
    if (k === 60) line(t + 1, c, 5000, 'task_newtask', 'pid=5050 comm=CrRendererMain clone_flags=3d0f00 oom_score_adj=0');
    for (let j = 0; j < 4; j++) { const s = t + 3.5 + j; waking(s - 0.02, 3, 120); runs[3].push([s, s + 0.2, 120, 'S']); }
  }
  // statsd's binder every 3 ms on CPU 2 (not while the renderer runs there)
  for (let s = T0 + 1.5; s < END; s += 3) {
    if (rend2.some(([a, b]) => s + 0.35 > a && s - 0.05 < b)) continue;
    waking(s - 0.02, 2, 1180); runs[2].push([s, s + 0.3, 1180, 'S']);
  }
  // a kernel worker's D sleeps of 30 ms every 500 ms on CPU 0, the reason after the wake (a camera driver's function); logcat
  // early on, gone before the ps after the capture
  for (let x = T0 + 100; x < END - 50; x += 500) {
    waking(x, 0, 151); runs[0].push([x + 0.05, x + 0.55, 151, 'D']);
    waking(x + 30.55, 0, 151); line(x + 30.56, 0, 0, 'sched_blocked_reason', 'pid=151 iowait=0 caller=cam_isp_ul_retrieve_results+0x1a4/0x2c0');
    runs[0].push([x + 30.6, x + 30.9, 151, 'S']);
  }
  for (let j = 0; j < 20; j++) runs[0].push([T0 + 10 + 20 * j, T0 + 10.4 + 20 * j, 8500, j === 19 ? 'X' : 'S']);
  // this helper's sampler on CPU 1: its shell every 100 ms, each time a sleep of its own (a process, gone before ps)
  for (let k = 0; k < 30; k++) {
    const x = T0 + 50 + 100 * k, ch = 9101 + k;
    if (k) waking(x - 0.3, 1, 9000);
    runs[1].push([x, x + 0.3, 9000, 'S']);
    line(x + 0.2, 1, 9000, 'task_newtask', `pid=${ch} comm=sh clone_flags=1200011 oom_score_adj=0`);
    runs[1].push([x + 0.35, x + 0.55, ch, 'S']);
    waking(x + 99.5, 1, ch); runs[1].push([x + 99.55, x + 99.65, ch, 'X']);
  }
  // an app's thread on CPU 4, the renderer's new thread in its gaps for a while; a vendor daemon's thread on CPU 5 every 4 ms
  for (let x = T0; x < END; x += 10) {
    runs[4].push([x, x + 9, 7001, 'S']);
    if (x >= T0 + 510 && x <= T0 + 700) runs[4].push([x + 9.2, x + 9.8, 5050, x + 10 > T0 + 700 ? 'X' : 'S']);
  }
  for (let s = T0 + 2; s < END; s += 4) { waking(s - 0.02, 5, 1520); runs[5].push([s, s + 0.3, 1520, 'S']); }
  const sw = (ms, c, p, ps, n) => line(ms, c, p, 'sched_switch',
    `prev_comm=${p ? nm(p) : 'swapper/' + c} prev_pid=${p} prev_prio=120 prev_state=${p ? ps : 'R'} ==> next_comm=${n ? nm(n) : 'swapper/' + c} next_pid=${n} next_prio=120`, n);
  runs.forEach((list, c) => {
    list.sort((a, b) => a[0] - b[0]);
    let cur = 0, curEnd = -1, curPs = 'R';
    for (const [s, e, tid, ps] of list) {
      if (cur && curEnd < s - 1e-9) { sw(curEnd, c, cur, curPs, 0); cur = 0; }
      sw(s, c, cur, curPs, tid);
      cur = tid; curEnd = e; curPs = ps;
    }
    if (cur) sw(curEnd, c, cur, curPs, 0);
  });
  // clocks pinned (one event a CPU before the start), atrace's clock marker, thermal zones, clk events, a kind nobody reads
  for (let c = 0; c < 6; c++) line(T0 - 1, c, 0, 'cpu_frequency', `state=${c < 2 ? 1920000 : 2054400} cpu_id=${c}`);
  line(T0 - 2, 0, 0, 'tracing_mark_write', 'trace_event_clock_sync: realtime_ts=1765287000000');
  line(T0 + 500, 5, 0, 'thermal_temperature', 'thermal_zone=cpu-1-0-usr id=13 temp_prev=66000 temp=66500');
  line(T0 + 700, 5, 0, 'thermal_temperature', 'thermal_zone=gpuss-0-usr id=20 temp_prev=64100 temp=64400');
  line(T0 + 900, 5, 0, 'thermal_temperature', 'thermal_zone=battery id=40 temp_prev=41000 temp=41000');
  line(T0 + 1100, 5, 0, 'thermal_temperature', 'thermal_zone=sdr0 id=52 temp_prev=62600 temp=62800');
  line(T0 + 1500, 5, 0, 'thermal_temperature', 'thermal_zone=cpu-1-0-usr id=13 temp_prev=66500 temp=67200');
  for (let k = 0; k < 20; k++) line(T0 + 100 * k + 37, 1, 0, 'clk_enable', 'name=gcc_gpu_cfg_ahb_clk');
  line(T0 + 1234, 1, 0, 'vendor_odd_event', 'id=7 val=3');
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  // each CPU's buffer: its first events only; the two busiest stop just after a switch-in (kworker/3:1 on CPU 3, statsd's binder on CPU 2)
  const ghost = { 3: 120, 2: 1180 }, byCpu = [[], [], [], [], [], []];
  ev.forEach((e, i) => byCpu[e[1]].push(i));
  const keep = new Set(), lastAt = [];
  byCpu.forEach((ix, c) => {
    let n = Math.min(ix.length, cap);
    if (ix.length > cap && ghost[c]) { while (n > 0 && ev[ix[n - 1]][3] !== ghost[c]) n--; }
    for (let j = 0; j < n; j++) keep.add(ix[j]);
    lastAt[c] = n ? ev[ix[n - 1]][0] : null;
  });
  const out = ev.filter((_, i) => keep.has(i));
  // (a clk event 5 ms out of time order, on CPU 1, after the first line at 800 ms)
  const late = `${'<idle>'.padStart(16)}-0 (-----) [001] d..2 ${((T0 + 795) / 1000).toFixed(6)}: clk_enable: name=gcc_gpu_cfg_ahb_clk`;
  const at = out.findIndex((e) => e[0] >= T0 + 800);
  const lines = out.map((e) => e[2]);
  lines.splice(at + 1, 0, late);
  const held = lines.length;
  const text = ['capturing trace... done', 'TRACE:', '# tracer: nop', '#', `# entries-in-buffer/entries-written: ${held}/${held}   #P:6`, '#',
    '#           TASK-PID    TGID   CPU#  ||||    TIMESTAMP  FUNCTION', ...lines].join('\n') + '\n';
  const kgsl = ['p 9000'];
  for (let ms = T0 - 100; ms <= END + 100; ms += 100) kgsl.push(`s ${(ms / 1000).toFixed(2)} - - 44 456000000`);
  const ps = ['USER PID PPID TID NAME CMD',
    'u0_i9 5000 700 5000 com.oculus.browser:sandboxed_process0:org.chromium.content.app.SandboxedProcessService0:0 CrRendererMain',
    'u0_a60 4000 700 4000 com.oculus.browser:privileged_process0 rocess0:privileged',
    'u0_a60 4000 700 4005 com.oculus.browser:privileged_process0 CrGpuMain',
    'u0_a60 3000 700 3000 com.oculus.browser oculus.browser',
    'statsd 1103 1 1103 /system/bin/statsd statsd',
    'statsd 1103 1 1180 /system/bin/statsd binder:1103_2',
    'system 1500 1 1500 /vendor/bin/secretsensord secretsensord',
    'system 1500 1 1520 /vendor/bin/secretsensord SensorThread',
    'u0_a150 7000 700 7000 com.secret.game secret.game',
    'u0_a150 7000 700 7001 com.secret.game SecretGameThr',
    'root 120 2 120 [kworker/3:1] kworker/3:1',
    'root 151 2 151 [kworker/u16:2] kworker/u16:2'];
  const psAfter = ps.join('\n') + '\n', psBefore = ps.concat(['shell 8500 8400 8500 logcat logcat']).join('\n') + '\n';
  return { text, kgsl: kgsl.join('\n') + '\n', psBefore, psAfter, cap, held, fullAt: Math.round((lastAt[3] - (T0 - 2)) * 10) / 10, full2At: Math.round((lastAt[2] - (T0 - 2)) * 10) / 10 };
}
