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
