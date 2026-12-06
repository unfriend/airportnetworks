// What tools/bench/bench.mjs and its commands in this folder share (tools/bench/SPEC.md 8, 21): the relay's address and
// password, a call to it, small formatting. Node 22, no packages. NOTES_TOKEN is never printed, written or put in an address.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAIN_HOSTS } from '../../../relay/bench.mjs';

export const RELAY = (process.env.NOTES_RELAY || 'https://stories.lab.lbi-netmed.com').replace(/\/+$/, '');
export const TOKEN = process.env.NOTES_TOKEN || '';
export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..'), ROOT = resolve(HERE, '..', '..');
export const die = (m, code = 1) => { console.error(m); process.exit(code); };
export const sleep = ms => new Promise(r => setTimeout(r, ms));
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
// a plan's steps cut into jobs of at most PICS pictures each, only before an open step (a story's steps stay together)
export const PICS = 20;
export function splitPics(steps) {
  const groups = [];
  for (const s of steps) { if (!groups.length || (s && s.cmd === 'open')) groups.push([]); groups[groups.length - 1].push(s); }
  const pics = g => g.filter(s => s && s.cmd === 'pic').length, parts = [];
  for (const g of groups) { const last = parts[parts.length - 1]; if (last && pics(last) + pics(g) <= PICS) last.push(...g); else parts.push(g.slice()); }
  return parts.length ? parts : [steps];
}
// (SPEC 32.5) a reload ends a page job, so a plan is cut after each reload that is not its last step; the part after one is
// held (after: true): sent only once the job before it is done and its headset, reloaded, asks again (bench.mjs run). A plan
// with room or peer steps is cut nowhere else (a bench room lives through its job: more than PICS pictures in one part is an
// error); any other part is then cut by its pictures as before. [{ steps, after }], or { error }
export function cutPlan(steps) {
  const segs = [[]];
  steps.forEach((s, i) => { segs[segs.length - 1].push(s); if (s && s.cmd === 'reload' && i < steps.length - 1) segs.push([]); });
  const rooms = steps.some(s => s && (s.cmd === 'room' || s.cmd === 'peer'));
  const pics = g => g.filter(s => s && s.cmd === 'pic').length;
  if (rooms) {
    const big = segs.findIndex(g => pics(g) > PICS);
    if (big >= 0) return { error: `part ${big + 1} of the plan holds ${pics(segs[big])} pictures: a plan with room or peer steps is cut only after a reload, at most ${PICS} pictures a part` };
    return segs.map((g, k) => ({ steps: g, after: k > 0 }));
  }
  return segs.flatMap((g, k) => splitPics(g).map((p, j) => ({ steps: p, after: k > 0 && j === 0 })));
}

// ---- small formatting
// (SPEC 21.5: anything printed from a note or a record has its control characters stripped)
export const clean = s => String(s).replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '');
export const cell = v => (v === null || v === undefined || v === '' ? '-' : clean(typeof v === 'object' ? JSON.stringify(v) : String(v)));
export const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map((h, i) => (i ? '---:' : '---')).join('|') + '|', ...rows.map(r => '| ' + r.map(cell).join(' | ').replace(/\n/g, ' ') + ' |')].join('\n');
export const parseVal = v => { try { return JSON.parse(v); } catch (e) { return v; } };
export const r1 = v => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 10) / 10);
export const r2 = v => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 100) / 100);
// index.html's HOST.fingerprint (tools/packages/scan.mjs's, the relay's)
export function fingerprint(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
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
