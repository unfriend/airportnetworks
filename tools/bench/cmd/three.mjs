// The bench's three.js commands (tools/bench/SPEC.md 44, three.js stage 1, plan row TJ): the arms of three-ab, the state
// file each call reads and writes whole, and the --read tables (each row's mean an arm, B minus A, the spread). Pure: no
// relay, no files; bench.mjs does the asking and the writing. Node 22, no packages.
import { table, cell, r2 } from './lib.mjs';

// (arm A is r128, B is r187; abba: A B B A, baab: B A A B)
export const ORDERS = { abba: 'ABBA', baab: 'BAAB' };
export const ARM_REV = { A: '128', B: '187' };
export const REVS = ['128', '187', 'default'];
// what three-ab measures: a plan's file, or whole:k1,k2,... (whole-story runs of those stories)
export function whatOf(arg) {
  const m = /^whole:([a-z][a-z0-9-]{0,31}(,[a-z][a-z0-9-]{0,31})*)$/.exec(String(arg || ''));
  return m ? { kind: 'whole', keys: m[1].split(',') } : { kind: 'plan', file: String(arg || '') };
}
// a new state, or an error in words when the one on disk is another run's
export function stateNew(o) { return { v: 1, what: o.what, hs: o.hs, order: o.order, pics: o.pics || 0, view: o.view || '', arms: [], reset: null, done: false }; }
export function stateClash(st, o) {
  if (!st || st.v !== 1 || !Array.isArray(st.arms)) return 'not a three-ab state file';
  for (const k of ['what', 'hs', 'order']) if (o[k] !== undefined && st[k] !== o[k]) return `it is another run's (its ${k} is ${cell(st[k])}, not ${cell(o[k])})`;
  return '';
}
// the next due thing: { do: 'done' } | { do: 'wait', arm } (the arm before still has a job queued or running) | { do: 'arm', k,
// arm, rev } | { do: 'reset' } (after the fourth arm: three default, then done). states: the arm before's jobs' states
export function nextDue(st, states) {
  if (st.done) return { do: 'done' };
  const n = st.arms.length, last = st.arms[n - 1];
  if (last && (states || []).some(s => s === 'queued' || s === 'running')) return { do: 'wait', arm: last, states };
  if (n < 4) { const arm = ORDERS[st.order][n]; return { do: 'arm', k: n, arm, rev: ARM_REV[arm] }; }
  return { do: 'reset' };
}

// ---- reading the four arms back
// a job's three.js as its report at the start said it ('' none: a page before v364)
export const revOf = r => String((r && r.result && r.result.report && r.result.report.three && r.result.report.three.rev) || '');
const perSec = (miss, sec) => (sec ? miss / sec : null);
// a job's figures, one row each: whole-story jobs by story (mean ms, missed/s, longest ms, frames over 25 ms, GL errors);
// a plan's measured steps by their place in the arm (job k, step i) and name
export function rowsOf(r, kind, k) {
  const out = [], steps = (r && r.result && r.result.steps) || [];
  if (kind === 'whole') {
    const st = steps.find(s => s && s.cmd === 'script' && s.out && Array.isArray(s.out.chapters)), w = st && st.out;
    if (!w) return out;
    const C = w.chapters, n = C.reduce((a, c) => a + c.n, 0), sec = C.reduce((a, c) => a + c.sec, 0), miss = C.reduce((a, c) => a + c.miss, 0);
    const key = w.story || String(r.label || '').replace(/^whole story: /, '');
    out.push([key + ': mean ms', n ? C.reduce((a, c) => a + (c.mean || 0) * c.n, 0) / n : null]);
    out.push([key + ': missed/s', perSec(miss, sec)]);
    out.push([key + ': longest ms', C.length ? Math.max(...C.map(c => c.max || 0)) : null]);
    out.push([key + ': over 25 ms', C.some(c => c.h25 !== undefined) ? C.reduce((a, c) => a + (c.h25 || 0), 0) : null]);
    out.push([key + ': GL errors', C.some(c => c.gl !== undefined) ? C.reduce((a, c) => a + (c.gl || 0), 0) : null]);
    return out;
  }
  for (const s of steps) {
    // (an ab step's stretches, each arm's in turn: hello.many at 0 and at 200 in three-gate)
    if (s && s.cmd === 'ab' && s.out && Array.isArray(s.out.segs)) {
      for (const g of s.out.segs) {
        const key = `job ${k + 1} step ${s.i + 1} ${s.out.name || 'ab'}=${g.arm === 'a' ? s.out.a : s.out.b} (${g.arm}${g.k + 1})`;
        out.push([key + ': mean ms', g.mean]);
        out.push([key + ': missed/s', perSec(g.miss || 0, g.dur)]);
        out.push([key + ': p95 ms', g.p95]);
      }
      continue;
    }
    const g = s && s.cmd === 'measure' ? s.out : s && s.cmd === 'rays' && s.out ? s.out.seg : null;
    if (!g || g.n === undefined) continue;
    const key = `job ${k + 1} step ${s.i + 1}${s.label ? ' ' + s.label : g.key ? ' ' + g.key : ''}${g.story ? ' (' + g.story + ')' : ''}`;
    out.push([key + ': mean ms', g.mean]);
    out.push([key + ': missed/s', perSec(g.miss || 0, g.dur)]);
    out.push([key + ': p95 ms', g.p95]);
    out.push([key + ': over 25 ms', g.h25 === undefined ? null : g.h25]);
    out.push([key + ': GL errors', g.three ? g.three.glErr : null]);
  }
  return out;
}
const mean2 = (a, b) => (a == null && b == null ? null : a == null ? b : b == null ? a : (a + b) / 2);
const sign = v => (v == null ? null : (v > 0 ? '+' : '') + r2(v));
// the --read tables: recs { [id]: record } as the relay or a file has them. { md, rows, out } (out: jobs left out, each
// named: its rev is not its arm's, or it did not end done)
export function threeAbMd(st, recs) {
  const kind = st.what && /^whole:/.test(st.what) ? 'whole' : 'plan';
  const L = [`# three-ab: ${cell(st.what)} on ${cell(st.hs)}, order ${cell(st.order)}${st.done ? '' : ' (not done: ' + st.arms.length + ' of 4 arms)'}`, ''];
  const jobRows = [], left = [], runs = { A: [], B: [] };
  for (const a of st.arms) {
    const vals = {};
    for (const [k, id] of (a.jobs || []).entries()) {
      const r = recs[id], rev = revOf(r), state = r ? (r.lost ? 'lost' : r.state) : 'not read';
      const bad = !r ? 'not read' : state !== 'done' ? state : rev !== ARM_REV[a.arm] ? `runs r${rev || '?'}, not its arm's r${ARM_REV[a.arm]}` : '';
      jobRows.push([a.k + 1, a.arm, 'r' + ARM_REV[a.arm], id, state, rev ? 'r' + rev : '-', r && r.result && r.result.report && r.result.report.three ? r.result.report.three.repairs : null, bad ? 'left out: ' + bad : '']);
      if (bad) { left.push(`${id} (arm ${a.k + 1}, ${a.arm}): ${bad}`); continue; }
      for (const [key, v] of rowsOf(r, kind, k)) vals[key] = v;
    }
    runs[a.arm].push(vals);
  }
  L.push('## Each job\'s three.js', '', table(['arm', 'A or B', 'asked', 'job', 'state', 'ran', 'repairs', ''], jobRows), '');
  const keys = [...new Set([...runs.A, ...runs.B].flatMap(v => Object.keys(v)))];
  const rows = keys.map(key => {
    const [a1, a2] = [0, 1].map(i => (runs.A[i] ? runs.A[i][key] : null)), [b1, b2] = [0, 1].map(i => (runs.B[i] ? runs.B[i][key] : null));
    const A = mean2(a1 ?? null, a2 ?? null), B = mean2(b1 ?? null, b2 ?? null);
    const sp = [a1 != null && a2 != null ? Math.abs(a1 - a2) : null, b1 != null && b2 != null ? Math.abs(b1 - b2) : null].filter(v => v != null);
    return { key, a1, a2, b1, b2, A, B, d: A != null && B != null ? B - A : null, spread: sp.length ? Math.max(...sp) : null };
  });
  L.push('## Each row: r128 (A) against r187 (B)', '', table(['row', 'A run 1', 'A run 2', 'B run 1', 'B run 2', 'A', 'B', 'B - A', 'spread'],
    rows.map(x => [x.key, r2(x.a1), r2(x.a2), r2(x.b1), r2(x.b2), r2(x.A), r2(x.B), sign(x.d), r2(x.spread)])));
  L.push('', '(A, B: the mean of the arm\'s two runs; spread: the larger of |A1 - A2| and |B1 - B2|, the noise a B - A is read against. A job whose three.js is not its arm\'s, or that did not end done, is left out and named.)');
  if (left.length) L.push('', 'Left out: ' + left.join('; ') + '.');
  return { md: L.join('\n') + '\n', rows, out: left };
}
