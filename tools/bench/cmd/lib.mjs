// What tools/bench/bench.mjs and its commands in this folder share (tools/bench/SPEC.md 8, 21): the relay's address and
// password, a call to it, small formatting. Node 22, no packages. NOTES_TOKEN is never printed, written or put in an address.
import { existsSync, readFileSync, createWriteStream, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGunzip } from 'node:zlib';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { MAIN_HOSTS, MAX_STEPS, MAX_PICS, MAX_JOB, MAX_QUEUED, parseJob, MAX_SYSTEXT, MAX_SYSNAMESTEXT } from '../../../relay/bench.mjs';
import { stories as storiesOf } from '../../stories.mjs';

export const RELAY = (process.env.NOTES_RELAY || 'https://stories.lab.lbi-netmed.com').replace(/\/+$/, '');
export const TOKEN = process.env.NOTES_TOKEN || '';
export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..'), ROOT = resolve(HERE, '..', '..');
export const die = (m, code = 1) => { console.error(m); process.exit(code); };
export const sleep = ms => new Promise(r => setTimeout(r, ms));
// (SPEC 40.1) a gzip body unpacked into a file, its text counted as it comes: past cap (the relay's own limits, MAX_SYSTEXT for a raw
// trace, MAX_SYSNAMESTEXT for its names, which the relay checks before it keeps one) it stops and the part written is deleted,
// whatever a relay sends. '' when whole, else why not
export const SYSRAW_TEXT_MAX = MAX_SYSTEXT, SYSNAMES_TEXT_MAX = MAX_SYSNAMESTEXT;
export async function gunzipTo(buf, file, cap) {
  let n = 0;
  const count = new Transform({ transform(c, enc, cb) { n += c.length; if (n > cap) cb(new Error(`it unpacks to more than ${cap >= 1 << 30 ? cap / (1 << 30) + ' GB' : cap >= 1 << 20 ? (cap >> 20) + ' MB' : cap + ' bytes'} (the relay's own limit): stopped, nothing kept`)); else cb(null, c); } });
  try { await pipeline(Readable.from([buf]), createGunzip(), count, createWriteStream(file)); return ''; }
  catch (e) { try { rmSync(file, { force: true }); } catch (x) { /* left as it is */ } return e.message || String(e); }
}
// (SPEC 21.5, 32.1: never through the main site or its relay, by the address's host, so a path, a port, upper case or
// http:// does not get past it; the one list is relay/bench.mjs's MAIN_HOSTS, which the relay's bench rooms refuse by too)
export const MAIN = MAIN_HOSTS;
export const hostOf = u => { try { return new URL(u).hostname.toLowerCase().replace(/\.$/, ''); } catch (e) { return String(u).toLowerCase(); } };
export const onMain = u => MAIN.includes(hostOf(u));

export async function call(path, body, o = {}) {
  let r;
  const bin = Buffer.isBuffer(body);
  const headers = { ...(TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}), ...(body !== undefined ? { 'Content-Type': bin ? 'application/octet-stream' : 'application/json' } : {}) };
  const go = () => fetch(RELAY + path, { method: body !== undefined ? 'POST' : 'GET', headers, body: body !== undefined ? (bin ? body : JSON.stringify(body)) : undefined });
  try { try { r = await go(); } catch (e) { await sleep(1000); r = await go(); } } catch (e) { die('Could not reach ' + RELAY + ': ' + e.message); }
  if (r.status === 401) die('The relay wants its password: set NOTES_TOKEN.', 2);
  if (r.status === 404 && /^\/api\/bench(\/next|\/hello)?$/.test(path.split('?')[0])) die('This relay has no bench (it was not started with --bench): ' + RELAY, 2);
  if (o.raw) { if (!r.ok) { if (o.soft) return null; die('The relay answered ' + r.status + ' for ' + path.split('?')[0]); } return Buffer.from(await r.arrayBuffer()); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* not JSON */ }
  if (r.status === 404 && j && j.error === 'this relay has no bench') die('This relay has no bench (it was not started with --bench): ' + RELAY, 2);
  if (!r.ok && !o.soft) die('The relay answered ' + r.status + (j && j.error ? ': ' + j.error : '') + ' (' + path.split('?')[0] + ')');
  return o.soft ? { status: r.status, j } : j;
}

// ---- a plan cut into jobs (SPEC 8, 32.5)
// The relay's own limits and check (relay/bench.mjs: no folders, no timers on import): a job holds at most STEPS steps (the
// relay refuses more) and PICS pictures (the page fails the next), and its body is at most MAX_JOB bytes
export const PICS = MAX_PICS, STEPS = MAX_STEPS;
// (the relay keeps at most QUEUED jobs waiting at once; more are refused with 429: bench.mjs run reads the queue first)
export const QUEUED = MAX_QUEUED;
const isPic = s => s && s.cmd === 'pic';
// a plan's steps cut into jobs of at most PICS pictures and STEPS steps each, only before an open step (a story's steps stay
// together, and each part starts where it can stand by itself); at: the first step's place in the whole plan (for the words).
// A stretch between two opens of more than STEPS steps: { error } naming it (one of more than PICS pictures still goes as a
// part of its own, as before: the page fails its 21st picture). [steps, ...] or { error }
export function splitPics(steps, at = 0) {
  const groups = [];
  steps.forEach((s, i) => { if (!groups.length || (s && s.cmd === 'open')) groups.push({ i: at + i, steps: [] }); groups[groups.length - 1].steps.push(s); });
  const pics = g => g.filter(isPic).length, parts = [];
  for (const { i, steps: g } of groups) {
    const what = `steps ${i + 1} to ${i + g.length} of the plan (${g[0] && g[0].cmd === 'open' ? 'from its open of ' + (g[0].story || g[0].scene) : 'from its start'}, no open between)`;
    if (g.length > STEPS) return { error: `${what} are ${g.length} steps: a job takes at most ${STEPS}, and a plan is cut only before an open step (put one in)` };
    const last = parts[parts.length - 1];
    if (last && pics(last) + pics(g) <= PICS && last.length + g.length <= STEPS) last.push(...g); else parts.push(g.slice());
  }
  return parts.length ? parts : [steps];
}
// (SPEC 32.5) a reload ends a page job, so a plan is cut after each reload that is not its last step; the part after one is
// held (after: true): sent only once the job before it is done and its headset, reloaded, asks again (bench.mjs run). A plan
// with room or peer steps is cut nowhere else (a bench room lives through its job: more than PICS pictures or STEPS steps in
// one part is an error); any other part is then cut by its pictures and steps as before. [{ steps, after }], or { error }
export function cutPlan(steps) {
  const segs = [[]], at = [0];
  steps.forEach((s, i) => { segs[segs.length - 1].push(s); if (s && s.cmd === 'reload' && i < steps.length - 1) { segs.push([]); at.push(i + 1); } });
  const rooms = steps.some(s => s && (s.cmd === 'room' || s.cmd === 'peer'));
  const pics = g => g.filter(isPic).length;
  if (rooms) {
    const big = segs.findIndex(g => pics(g) > PICS), long = segs.findIndex(g => g.length > STEPS);
    if (big >= 0) return { error: `part ${big + 1} of the plan holds ${pics(segs[big])} pictures: a plan with room or peer steps is cut only after a reload, at most ${PICS} pictures a part` };
    if (long >= 0) return { error: `part ${long + 1} of the plan (steps ${at[long] + 1} to ${at[long] + segs[long].length}) holds ${segs[long].length} steps: a plan with room or peer steps is cut only after a reload, at most ${STEPS} steps a part` };
    return segs.map((g, k) => ({ steps: g, after: k > 0 }));
  }
  const out = [];
  for (const [k, g] of segs.entries()) {
    const ps = splitPics(g, at[k]);
    if (ps.error) return ps;
    ps.forEach((p, j) => out.push({ steps: p, after: k > 0 && j === 0 }));
  }
  return out;
}
// a plan's script steps that name a file beside it (or absolute) given its code instead (SPEC 8)
export function scriptSteps(steps, dir) {
  for (const st of steps || []) {
    if (!st || st.cmd !== 'script' || st.file === undefined) continue;
    const f = resolve(dir, String(st.file));
    if (!existsSync(f)) die('No such script file: ' + f);
    if (st.code !== undefined) die('A script step has a file or code, not both: ' + st.file);
    st.code = readFileSync(f, 'utf8');
    if (st.call !== undefined) {   // (a file that only declares its function, whole-step.js: the call put after it, as whole does)
      if (!/^[a-zA-Z]\w{0,40}$/.test(String(st.call)) || !st.code.includes('function ' + st.call + '(')) die('No function ' + st.call + ' in ' + f);
      st.code += `\nreturn ${st.call}(api, args);\n`; delete st.call;
    }
    delete st.file;
  }
}
// (the second modularity review, row 5) a plan's others, as the bench page puts them in (extras/bench/bench.js withOthers,
// the same lines): the steps it gives every story on a set of cards (tools/stories.mjs listedKeys: the package index's
// order, then the Experiments' by key) that its own steps do not open and its skip does not name, each with its key in the
// open step, before the plan's first opening of something not a story; so a new story is measured without a hand-written line
export function withOthers(plan, keys = storiesOf(ROOT).listedKeys) {
  const steps = Array.isArray(plan.steps) ? plan.steps : [], T = Array.isArray(plan.others) ? plan.others : [];
  if (!T.length) return steps;
  const opened = new Set(steps.filter(x => x && x.cmd === 'open' && x.story).map(x => x.story)), skip = new Set(Array.isArray(plan.skip) ? plan.skip : []);
  const add = keys.filter(k => !opened.has(k) && !skip.has(k)).flatMap(k => T.map(x => Object.assign({}, x, x && x.cmd === 'open' ? { story: k } : {})));
  const at = steps.findIndex(x => x && x.cmd === 'open' && !x.story);
  return at < 0 ? steps.concat(add) : steps.slice(0, at).concat(add, steps.slice(at));
}
// the job bodies bench.mjs run posts for a plan, in order: its page part first (page: true), then each part of its cut
// (labelled "(k of n)" when there are several; after: held, SPEC 32.5). The plan as run has made it (its label at most 80
// characters, its script files read in, hs, view, expect); page: its page steps, never a field of a job. { jobs } or { error }
export function planJobs(plan, page = plan.page) {
  const p = Object.assign({}, plan);
  delete p.page;
  // (its others put in for the stories it does not name; neither others nor skip is a field of a job)
  p.steps = withOthers(p);
  delete p.others; delete p.skip;
  // (the relay takes a label of at most 80 characters: a longer one of a plan sent as one job was refused, drawlab 7 December 2026)
  if (typeof p.label === 'string' && p.label.length > 80) p.label = p.label.slice(0, 79) + '…';
  const cut = cutPlan(p.steps || []);
  if (cut.error) return { error: cut.error };
  const jobs = [];
  if (Array.isArray(page) && page.length) jobs.push({ body: Object.assign({}, p, { label: (p.label || 'plan').slice(0, 68) + ' (page part)', need: 'page', steps: page }), after: false, page: true, name: 'the page part' });
  cut.forEach((c, k) => jobs.push({ body: Object.assign({}, p, cut.length > 1 ? { label: (p.label || 'plan').slice(0, 64) + ` (${k + 1} of ${cut.length})` } : {}, { steps: c.steps }), after: c.after, page: false, name: cut.length > 1 ? `job ${k + 1} of ${cut.length}` : 'the job' }));
  return { jobs };
}
// what the relay would answer a job's body: '' (taken) or its own words, from relay/bench.mjs's parseJob on the very JSON
// call() sends, and the body's size (MAX_JOB). The relay's other refusals (a script step without --bench-scripts, a full
// queue) depend on the relay and are not checked here
export function refusal(job) {
  const text = JSON.stringify(job), n = Buffer.byteLength(text);
  if (n > MAX_JOB) return `a job is at most ${MAX_JOB >> 10} KB (this one is ${Math.ceil(n / 1024)} KB)`;
  return parseJob(JSON.parse(text)).error || '';
}

// ---- small formatting
// (SPEC 21.5: anything printed from a note or a record has its control characters stripped)
export const clean = s => String(s).replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '');
export const cell = v => (v === null || v === undefined || v === '' ? '-' : clean(typeof v === 'object' ? JSON.stringify(v) : String(v)));
export const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map((h, i) => (i ? '---:' : '---')).join('|') + '|', ...rows.map(r => '| ' + r.map(cell).join(' | ').replace(/\n/g, ' ') + ' |')].join('\n');
export const parseVal = v => { try { return JSON.parse(v); } catch (e) { return v; } };
export const r1 = v => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 10) / 10);
export const r2 = v => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 100) / 100);
// index.html's HOST.fingerprint (tools/packages/scan.mjs's, the relay's): the one in tools/lib/fingerprint.mjs
export { fingerprint } from '../../lib/fingerprint.mjs';
// a time of day on this computer's clock
export const hhmm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
// a step's out in a record (an id at the relay or a file a show --json wrote): the first step of cmd that has one
export const stepOut = (r, cmd) => (((r && r.result && r.result.steps) || []).find(s => s && s.cmd === cmd && s.out) || null);
// the headset's own GPU busy (adb VrApi rows, the headset's clock) between two of its times, as a percentage; drop: leave
// out the first and the last row inside (their clock may be up to a second off the page's, SPEC 9.5); with fewer than three
// rows inside, every one is such an edge row: null, not measured (v251)
export function gpuOf(r, a, b, drop = false) {
  const V = r && r.adb && r.adb.vrapi;
  if (!V || !Array.isArray(V.rows) || !Array.isArray(V.cols)) return null;
  const it = V.cols.indexOf('t'), ig = V.cols.indexOf('gpuPct');
  let rows = V.rows.filter(x => x[it] >= a && x[it] <= b && x[ig] != null).sort((x, y) => x[it] - y[it]);
  if (drop) rows = rows.length >= 3 ? rows.slice(1, -1) : [];
  return rows.length ? Math.round(rows.reduce((s, x) => s + x[ig], 0) / rows.length * 1000) / 10 : null;
}
