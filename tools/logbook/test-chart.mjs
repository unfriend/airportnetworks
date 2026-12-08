// node tools/logbook/test-chart.mjs
// tools/logbook/chart.mjs's own test: the SVG built from tiny made-up job records (no relay, no browser): the steps chart's
// bars, ticks, dots, budget line and labels, a step filter, the whole chart's lines and chapter marks, and the refusal of an
// --out inside the repository. Exits 1 on a failed check.
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { stepsChart, wholeChart, jobsOf, measuredSteps, checkOut, parseArgs, insideRepo, SERIES } from './chart.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let bad = 0;
const ok = (c, what) => { if (!c) { bad++; console.log('FAIL ' + what); } else console.log('ok   ' + what); };
const count = (s, re) => (s.match(re) || []).length;
const throwsCode = (f, code) => { try { f(); return false; } catch (e) { return e.code === code; } };

// a job of a report and three measure steps, as `bench.mjs show <id> --json` gives it (only the fields chart.mjs reads)
const job = (id, release, means, hz = 120) => ({
  id, label: 'made-up plan', hs: 'abcd1234', state: 'done', ended: Date.UTC(2026, 11, 8, 20), with: { hz },
  steps: [{ cmd: 'report' }, { cmd: 'measure', name: 'demo fixed' }, { cmd: 'measure', name: 'demo near' }, { cmd: 'wait' }, { cmd: 'measure', name: 'demo top' }],
  result: { report: { release, model: 'Quest 3' }, steps: [
    { i: 0, cmd: 'report', out: { release } },
    { i: 1, cmd: 'measure', out: { n: 1200, mean: means[0], p95: 9.1, max: 17, miss: 1, hz } },
    { i: 2, cmd: 'measure', out: { n: 1200, mean: means[1], p95: 9.4, max: 21, miss: 4, hz } },
    { i: 3, cmd: 'wait', out: {} },
    { i: 4, cmd: 'measure', out: { n: 1200, mean: means[2], p95: 15.2, max: 60, miss: 300, hz } }] },
  adb: { vrapi: { per: [{ i: 1, gpuPct: 0.6 }, { i: 2, gpuPct: 0.7 }, { i: 4, gpuPct: 0.98 }] } },
});
const A = job('20261208-000000-aaaa', 'networks-v336', [8.34, 8.36, 10.7]), B = job('20261208-000001-bbbb', 'networks-v337', [8.33, 8.35, 13.6]);

ok(measuredSteps(A).length === 3 && measuredSteps(A)[2].key === 'demo top' && measuredSteps(A)[2].gpu === 98, 'measured steps: three, named from the plan, GPU % from adb.vrapi.per');
const jobs = jobsOf([{ rec: A, name: 'q3x' }, { rec: B, name: 'q3x' }], 'before,after');
const c = stepsChart(jobs, {});
ok(c.svg.startsWith('<svg') && c.w === 1200 && c.h > 200, 'steps: an SVG 1,200 px wide');
ok(count(c.svg, /class="bar"/g) === 12, 'steps: a mean bar and a missed bar for each of 2 jobs x 3 steps (12)');
ok(count(c.svg, /class="p95"/g) === 6 && count(c.svg, /class="worst"/g) === 6, 'steps: a 95th-percentile tick and a worst-frame dot for each bar');
ok(count(c.svg, /class="budget"/g) === 1 && c.svg.includes('stroke="#dc3c3d"') && c.svg.includes('budget 8.33 ms (120 Hz)'), 'steps: the budget line, red and dashed, labelled 8.33 ms at 120 Hz');
ok(c.svg.includes('fill="' + SERIES[0] + '"') && c.svg.includes('fill="' + SERIES[1] + '"') && !c.svg.includes(SERIES[2]), 'steps: jobs 1 and 2 in blue and orange, no third colour');
ok(c.svg.includes('>before<') && c.svg.includes('>after<') && c.svg.includes('Quest 3 q3x (page abcd1234)') && c.svg.includes('8 December 2026'), 'steps: the legend labels, the device and the date');
ok(c.rows.join(',') === 'fixed,near,top' && c.svg.includes('(&quot;demo&quot;)'), 'steps: row labels without the shared first word, said in the foot');
ok(c.svg.includes('mean 13.6 ms') && c.svg.includes('>300<'), 'steps: the values written on the slowest row only');
ok(c.svg.includes('60 ms') && c.tmax <= 35, 'steps: a worst frame past four budgets drawn at the edge with its value');
ok(c.svg.includes('Jobs: 20261208-000000-aaaa (before), 20261208-000001-bbbb (after)'), 'steps: the job ids in the foot');
ok(!/<text[^>]*fill="#(257de0|f47230|00b894|f2a600)"/.test(c.svg), 'steps: no text in a series colour');
ok(c.table.split('\n').length === 5 && c.table.includes('| top | 10.7 |'), 'steps: the table view');
const f = stepsChart(jobs, { steps: 'near,demo top' });
ok(f.rows.join(',') === 'near,top', '--steps by names, with or without the shared word');
ok(stepsChart(jobs, { steps: '/^demo (fixed|top)$/' }).rows.join(',') === 'fixed,top', '--steps by a regular expression');
ok(throwsCode(() => stepsChart(jobs, { steps: 'nothing' }), 2), '--steps with no such step: a usage error');
const g = stepsChart(jobs, { gpu: true });
ok(g.svg.includes('GPU busy (%)') && count(g.svg, /class="bar"/g) === 18 && g.svg.includes('98 %'), 'gpu: a third chart of GPU busy per step');
const h90 = stepsChart(jobs, { hz: 90 });
ok(h90.svg.includes('budget 11.11 ms (90 Hz)'), '--hz 90: the budget at 11.11 ms');
ok(throwsCode(() => stepsChart(jobsOf([{ rec: { id: 'x', result: { steps: [] } } }]), {}), 1), 'a job with no measured step is refused');
ok(throwsCode(() => stepsChart(jobsOf([A, A, A, A, A].map(rec => ({ rec }))), {}), 2), 'five jobs are refused (four colours, never cycled)');

// a whole-story job: the script step's out as tools/bench/whole-step.js returns it
const whole = (id, rel, d) => ({ id, label: 'whole story: demo', hs: 'abcd1234', state: 'done', ended: Date.UTC(2026, 11, 8, 22), with: { hz: 120 },
  result: { report: { release: rel, model: 'Quest 3' }, steps: [{ cmd: 'open', out: {} }, { cmd: 'script', out: { story: 'demo', sl: 5,
    chapters: [{ ch: 0, from: 1, sec: 15, mean: 8.4, miss: 3 }, { ch: 1, from: 20, sec: 10, mean: 8.5, miss: 6 }],
    slices: [[1, 0, 8.36 + d, 1, 12], [7, 0, 8.4 + d, 1, 16], [13, 0, 8.45, 1, 17], [20, 1, 8.5 + d, 3, 20], [26, 1, 8.5, 3, 18]] } }] } });
const wj = jobsOf([{ rec: whole('20261208-000002-cccc', 'networks-v337', 0) }, { rec: whole('20261208-000003-dddd', 'networks-v338', 0.05) }]);
const w = wholeChart(wj, {});
ok(count(w.svg, /class="series"/g) === 4 && count(w.svg, /class="chapter"/g) === 4 && count(w.svg, /class="budget"/g) === 1, 'whole: two lines in each chart, chapter marks in both, the budget line');
ok(w.svg.includes('>v337<') && w.svg.includes('>v338<') && w.svg.includes('story time (s)'), 'whole: the legend (releases by default) and the axis');
ok(throwsCode(() => wholeChart(jobsOf([{ rec: A }]), {}), 1), 'whole: a job with no whole-story run is refused');

// --out: a PNG, outside the repository
ok(throwsCode(() => checkOut(path.join(REPO, 'tools', 'logbook', 'x.png')), 2) && insideRepo(path.join(REPO, 'x.png')), '--out inside the repository is refused');
ok(throwsCode(() => checkOut(path.join(os.tmpdir(), 'chart.jpg')), 2), '--out must end in .png');
ok(checkOut(path.join(os.tmpdir(), 'logbook-test', 'chart.png')).endsWith('chart.png'), '--out outside the repository is taken');
ok(throwsCode(() => parseArgs(['steps', 'a', '--bogus']), 2) && parseArgs(['whole', 'a', 'b', '--labels', 'x,y']).refs.length === 2, 'the command line: unknown options refused, jobs and labels read');

console.log(bad ? `${bad} check(s) failed` : 'all checks passed');
process.exit(bad ? 1 : 0);
