// Builds the models of one model file and writes its data file.
//   node tools/forms/run.mjs <model file> [--only <name>] [--check] [--jobs 2] [--cache <dir>] [--src <dir>] [--out <file>] [--limit 300]
// Each model is built in its own process, checked, and kept under a hash of its own text, the text of the file outside the
// other models, its `uses`, the kit's parts it names and the source files it reads, so an edit builds one model again.
// --only: builds that one and writes the data file only where all the others are kept already. --check: builds nothing;
// says whether the data file is that of today's sources, and adds up its size against the budget. How round a model's outline is
// (facets) is a figure, with a warning over the model's own number, never a failure. --src: where a model's
// source files lie (F.src(name)); --out: another data file than ../../data/<file>.bin, seen from the model file. --limit: the
// seconds a model may take. A model that throws, crashes, is stopped or runs over is named at the end with why; the others are
// still built and kept, no data file is written, and the exit code is 1 (so it is where one asked for is not right).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import v8 from 'node:v8';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as F from './kit.mjs';
import { write, read, packMesh } from './pack.mjs';
import { webps, grey } from './maps.mjs';
import { D2R } from './math.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), SELF = fileURLToPath(import.meta.url), MODEL_S = 90;
// MB a data file may weigh (01, "The data budget"): target, limit, maps of it
export const BUDGET = { earth: [4.3, 5.7, 3.2], city: [2.4, 3.2, 1.1], park: [1.7, 2.6, 1.4], person: [1.6, 2.1, 0.1], organs: [1.2, 1.6, 0], tissue: [2.4, 3.2, 0.6], cells: [0.7, 0.9, 0.2], cell: [1.4, 1.9, 0.4], nucleus: [1.4, 1.9, 0.1], dna: [1.1, 1.5, 0.1], blanket: [0.55, 0.75, 0.12] };
// view units a model unit at a model's closest moment: close.px wide on the screen (25 px a degree) at `seat` metres, on a
// scene of 0.36 m a unit
export const drawnAt = (close, size) => (close ? 2 * close.seat * Math.tan(close.px / 50 * D2R) / 0.36 / size : 0);

// ---- what a model hangs on ----
const text = f => fs.readFileSync(f, 'utf8');
// the text between a bracket and its partner, strings, comments and patterns skipped: [from, to] of each entry of `models`
export function entries(s) {
  const m = /\bmodels\s*:\s*\{/.exec(s); if (!m) return null; const E = {}; let i = m.index + m[0].length, depth = 0, start = i, key = null, prev = '{';
  const skip = q => { for (i++; i < s.length && s[i] !== q; i++) { if (s[i] === '\\') i++; else if (q === '`' && s[i] === '$' && s[i + 1] === '{') { let d = 1; for (i += 2; i < s.length && d; i++) { if (s[i] === '{') d++; else if (s[i] === '}') d--; else if ('\'"`'.includes(s[i])) skip(s[i]); } i--; } } };
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i) + 1; continue; }
    if (c === '\'' || c === '"' || c === '`') { const a = i; skip(c); if (!depth && key === null) key = s.slice(a + 1, i); prev = c; continue; }
    if (c === '/' && '(,=:[!&|?{};+-*<>'.includes(prev)) { let cls = false; for (i++; i < s.length && (cls || s[i] !== '/'); i++) { if (s[i] === '\\') i++; else if (s[i] === '[') cls = true; else if (s[i] === ']') cls = false; } prev = '/'; continue; }
    if ('{[('.includes(c)) depth++;
    else if ('}])'.includes(c)) { if (!depth) { if (key !== null) E[key] = [start, i]; return E; } depth--; }
    else if (!depth && c === ',') { if (key !== null) E[key] = [start, i + 1]; key = null; start = i + 1; }
    else if (!depth && key === null && /[A-Za-z_$]/.test(c)) { const w = /^[\w$]+/.exec(s.slice(i))[0]; key = w; i += w.length - 1; }
    if (!/\s/.test(c)) prev = c;
  }
  return null;
}
// the kit's files with what each gives and takes
function kitParts() {
  const P = {}; for (const f of fs.readdirSync(HERE).filter(n => n.endsWith('.mjs') && !['run.mjs', 'kit.mjs', 'render.mjs', 'test-forms.mjs', 'check.mjs', 'maps.mjs', 'models.mjs', 'python.mjs'].includes(n) && !n.startsWith('test'))) { const t = text(path.join(HERE, f)); P[f] = { t, gives: [...t.matchAll(/export (?:async )?(?:function|const|class) ([\w$]+)/g)].map(m => m[1]), takes: [...t.matchAll(/from '\.\/([\w-]+\.mjs)'/g)].map(m => m[1]) }; }
  const m = text(path.join(HERE, 'maps.mjs')); P['maps.mjs'] = { t: m, gives: ['tile', 'relief', 'image'], takes: ['math.mjs'] }; return P;
}
const relative = (f, seen = new Set()) => { if (seen.has(f)) return seen; seen.add(f); for (const m of text(f).matchAll(/(?:from|import)\s*\(?\s*'(\.{1,2}\/[^']+)'/g)) { const g = path.resolve(path.dirname(f), m[1]); if (path.dirname(g) !== HERE && fs.existsSync(g)) relative(g, seen); } return seen; };
export function hashes(file, def, src) {
  const s = text(file), E = entries(s), names = Object.keys(def.models), kit = kitParts(), out = {}, rest = [...relative(file)].filter(f => f !== file); for (const u of def.uses || []) { const f = path.resolve(path.dirname(file), u); if (!fs.existsSync(f)) throw new Error(`${u} (in uses) is not there`); if (!rest.includes(f)) rest.push(f); }
  const whole = !E || names.some(n => !E[n]);
  for (const n of names) {
    let own = s; if (!whole) for (const k of names.filter(k => k !== n).sort((a, b) => E[b][0] - E[a][0])) own = own.slice(0, E[k][0]) + own.slice(E[k][1]);
    // (levels may be changed without building the mesh again only by building it: they are part of the text)
    const h = crypto.createHash('sha1').update('1').update(own), words = new Set([...own.matchAll(/[\w$]+/g)].map(m => m[0])); for (const f of rest.sort()) { const t = fs.readFileSync(f); h.update(t); if (f.endsWith('.mjs')) for (const m of t.toString('utf8').matchAll(/[\w$]+/g)) words.add(m[0]); }
    const need = new Set(['mesh.mjs', 'lod.mjs', 'qem.mjs', 'bvh.mjs', 'leave.mjs', 'math.mjs']), add = f => { need.add(f); for (const t of kit[f] ? kit[f].takes : []) if (!need.has(t)) add(t); }; for (const f in kit) if (kit[f].gives.some(g => words.has(g))) add(f); [...need].forEach(add);
    for (const f of [...need].sort()) if (kit[f]) h.update(f).update(kit[f].t);
    for (const f of def.models[n].src || []) { const p = src && path.join(src, f); if (p && fs.existsSync(p)) h.update(f).update(fs.readFileSync(p)); else h.update(f + ' is not here'); }
    out[n] = h.digest('hex').slice(0, 16);
  }
  return out;
}

// ---- one model ----
const wrap = (name, t) => (!t ? {} : t.col && t.col.data ? { [name + '.far']: t } : t.data ? { [name + '.far']: { col: t } } : t);
export async function buildOne(def, name, src) {
  const t0 = Date.now(), e = def.models[name], kit = Object.assign({}, F, { sun: def.sun, src: f => { if (!(e.src || []).includes(f)) throw new Error(`${name}: name '${f}' in src: [..], or its hash does not know of it`); if (!src) throw new Error(`${name} reads ${f}: give its folder with --src <dir>`); return fs.readFileSync(path.join(src, f)); } });
  const r = await e.build(kit); if (!r) throw new Error(`${name}: build gave nothing`);
  const L = Array.isArray(r.mesh) ? r.mesh : r.mesh ? F.levels(r.mesh, e.levels || [{ tris: Infinity, px: 12 }], { weight: r.weight }) : [], more = r.meshes || {}, say = [], bad = []; let facets = null;   // (its outline: percent of the edges over half a pixel, the worst, the percent from which run warns)
  if (Array.isArray(r.mesh) && r.morph !== false) for (let i = 0; i + 1 < L.length; i++) if (!L[i].from) F.onto(L[i], L[i + 1]);
  const note = (ok, s) => { say.push((ok ? '  ' : '! ') + s); if (!ok) bad.push(s); };
  if (L.length) {
    const b = F.bounds(L), wide = b.size, drawn = drawnAt(e.close, wide); L.forEach(m => { m.drawn = drawn; if (def.f32 || e.f32) m.f32 = true; });
    if (e.levels) L.forEach((m, i) => note(F.tris(m) <= e.levels[i].tris * 1.02 + 2, `level ${i}: ${F.tris(m)} triangles of ${e.levels[i].tris} from ${e.levels[i].px} px${m.leave ? ', ' + m.leave.length + ' clusters' : ''}`));
    if (e.close) { const m = L[0], f = F.facets(e.outline ? F.picked(m, m.idx.filter((v, j) => e.outline.includes(m.kind[4 * m.idx[j - j % 3]]))) : m, e.close.px / wide), most = e.facets === undefined ? 1 : e.facets, pct = 100 * f.over / (f.all || 1); facets = [+pct.toFixed(1), +f.worst.toFixed(2), most]; say.push(`${pct <= most ? '  ' : '~ '}${f.say}${pct <= most ? '' : `: a warning, over this model's ${most} % (facets: in its entry)`}`); }
    if (e.closed !== false) { const c = F.closed(L[0]); note(c.ok || e.closed === undefined, 'level 0 is ' + (c.ok ? 'closed' : 'open: ' + c.say)); }
    if (e.gaps && r.parts) { const g = F.gaps(r.parts, e.gaps, r.names); note(g.ok, g.say); }
    for (const c of r.checks || []) note(c.ok, c.say);
  }
  L.forEach((m, i) => { try { packMesh(m, { drawn: m.drawn, f32: m.f32, name: `${name}, level ${i}` }); } catch (x) { note(false, x.message); } });
  const s = (Date.now() - t0) / 1000; note(s < MODEL_S, `built in ${s.toFixed(1)} s`);
  const keep = m => { const o = {}; for (const k in m) if (ArrayBuffer.isView(m[k]) || ['drawn', 'f32', 'thickMax', 'patched'].includes(k)) o[k] = m[k]; delete o.map; delete o.ring; return o; };
  const stats = { tris: L.map(F.tris), px: (e.levels || []).map(l => l.px), close: e.close || null, wide: L.length ? +F.bounds(L).size.toPrecision(5) : 0, unit: e.unit || def.unit, ...(facets ? { facets } : {}) };
  return { meshes: { ...(L.length ? { [name]: L.map(keep) } : {}), ...Object.fromEntries(Object.entries(more).map(([k, m]) => [k, (Array.isArray(m) ? m : [m]).map(keep)])) }, crowds: r.crowds || (r.crowd ? { [name]: r.crowd } : {}), maps: { ...wrap(name, r.tile), ...(r.maps || {}) }, anchors: r.anchors || {}, stats, say, bad, s };
}
const kept = (cache, file, name, h) => path.join(cache, `${file}.${name}.${h}.d3m`), put = (f, r) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.part', zlib.deflateSync(v8.serialize(r), { level: 1 })); fs.renameSync(f + '.part', f); };
export const get = f => v8.deserialize(zlib.inflateSync(fs.readFileSync(f)));

// what is wrong with a model as built (the outline's facets were a fault once and are a figure now: a kept model may still say so)
const wrong = l => (l || []).filter(s => !s.startsWith('facets:'));

// ---- the file ----
export async function assemble(def, built, hash, out, cache) {
  const all = { meshes: {}, crowds: {}, maps: {}, anchors: {}, stats: {} }, list = [], place = [];
  for (const [n, r] of Object.entries(built)) { for (const k of ['meshes', 'crowds', 'anchors']) for (const [a, v] of Object.entries(r[k])) { if (a in all[k] || (k === 'crowds' && a in all.meshes)) throw new Error(`${n}: '${a}' is there already`); all[k][a] = v; } all.stats[n] = r.stats; for (const [a, p] of Object.entries(r.maps)) { const c = p.data ? { col: p } : p, o = all.maps[a] = { w: (c.col || c.nrm).w, h: (c.col || c.nrm).h, col: null, alpha: null, nrm: null }, add = (k, img, q) => { list.push([img, q]); place.push([o, k]); }; if (c.col) { add('col', c.col, c.q || 0.86); if (c.col.alpha) add('alpha', grey(c.col), 0.9); } if (c.nrm) { if (c.nrm.w !== o.w) o.nw = c.nrm.w; add('nrm', c.nrm, c.qn || 0.92); } } }
  if (list.length) (await webps(list, cache)).forEach((b, i) => { place[i][0][place[i][1]] = b; });
  fs.mkdirSync(path.dirname(out), { recursive: true }); return { ...write(out, { ...all, hash }), maps: list.length };
}
// the file's hash: its models' and what writes them, the packer and this file's assemble (with the pictures' own part where the
// file has pictures). A change there makes the file stale; the models kept under hashes of their own are only packed again
const writer = maps => [text(path.join(HERE, 'pack.mjs')), ...(maps ? [text(path.join(HERE, 'maps.mjs'))] : []), assemble.toString()].join('\n');
export const fileHash = (H, maps = false, how = writer(maps)) => crypto.createHash('sha1').update(Object.keys(H).map(k => k + H[k]).join()).update(how).digest('hex').slice(0, 16);
function weigh(name, file) {
  const b = fs.readFileSync(file), q = read(b), mb = b.length / 1e6, m = Object.values(q.maps).reduce((s, p) => s + ['col', 'alpha', 'nrm'].reduce((t, k) => t + (p[k] ? p[k].length : 0), 0), 0) / 1e6, B = BUDGET[name];
  return { q, mb, line: `${name}: ${mb.toFixed(2)} MB${m ? `, ${m.toFixed(2)} of it maps` : ''}${B ? ` (target ${B[0]}, limit ${B[1]})` : ''}`, ok: !B || mb <= B[1] };
}
// one model in a process of its own; gives why it did not build, or null
const child = (args, limit) => new Promise(done => {
  const t0 = Date.now(), p = spawn(process.execPath, [SELF, ...args], { stdio: ['ignore', 'inherit', 'pipe'], timeout: limit * 1000, killSignal: 'SIGKILL' }); let said = '';
  p.stderr.on('data', b => { process.stderr.write(b); said = (said + b).slice(-9000); }); p.on('error', e => done(e.message));
  p.on('close', (code, sig) => { const L = said.trim().split('\n'), last = L.find(l => /FATAL ERROR/.test(l)) || (code && L[L.length - 1]) || ''; done(code === 0 ? null : !sig ? last || `it ended with code ${code}` : Date.now() - t0 >= limit * 1000 ? `it ran over ${limit} s` : `it was stopped or crashed (${sig}${last ? ', ' + last.trim() : ''})`); });
});

async function main() {
  const A = process.argv.slice(2), flag = k => A.includes('--' + k), val = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, file = path.resolve(A.find((a, i) => !a.startsWith('--') && !(i && ['--only', '--jobs', '--cache', '--src', '--out', '--hash', '--limit'].includes(A[i - 1]))) || '');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { console.log('node tools/forms/run.mjs <model file> [--only <name>] [--check] [--jobs 2] [--cache <dir>] [--src <dir>] [--out <file>] [--limit 300]'); process.exit(2); }
  const def = (await import(pathToFileURL(file))).default, only = val('only'), src = val('src') && path.resolve(val('src')), cache = path.resolve(val('cache', path.join(os.tmpdir(), 'forms-cache'))), out = path.resolve(val('out') || path.join(path.dirname(file), '../../data', def.file + '.bin')), names = Object.keys(def.models);
  if (only && !names.includes(only)) throw new Error(`${def.file} has no model '${only}' (${names.join(', ')})`);
  if (flag('child')) { const r = await buildOne(def, only, src); put(kept(cache, def.file, only, val('hash')), r); return; }
  const H = hashes(file, def, src);
  if (flag('check')) {
    if (!fs.existsSync(out)) { console.log(`${out} is not there: run it without --check`); process.exit(1); }
    const w = weigh(def.file, out), same = w.q.hash === fileHash(H, !!Object.keys(w.q.maps).length); console.log(w.line + (w.ok ? '' : ': OVER')); console.log(same ? 'the data file is that of these sources' : 'STALE: the sources have changed since the data file was written');
    for (const [n, s] of Object.entries(w.q.stats)) console.log(`  ${n}: ${s.tris.join(' / ')} triangles from ${s.px.join(' / ')} px${s.facets ? `; ${s.facets[0]} % of its outline's edges over 0.5 px, the worst ${s.facets[1]}${s.facets[0] > s.facets[2] ? ` (a warning: over its ${s.facets[2]} %)` : ''}` : ''}${wrong(s.bad).length ? '; NOT RIGHT: ' + wrong(s.bad).join('; ') : ''}`);
    process.exit(same && w.ok && !Object.values(w.q.stats).some(s => wrong(s.bad).length) ? 0 : 1);
  }
  const todo = (only ? [only] : names).filter(n => !fs.existsSync(kept(cache, def.file, n, H[n]))), jobs = Math.max(1, +val('jobs', 2)), limit = +val('limit', 300), failed = {}; if (todo.length) console.log(`building ${todo.join(', ')}`);
  let i = 0; await Promise.all(Array.from({ length: jobs }, async () => { while (i < todo.length) { const n = todo[i++]; const why = await child([file, '--child', '--only', n, '--hash', H[n], '--cache', cache, ...(src ? ['--src', src] : [])], limit); if (why || !fs.existsSync(kept(cache, def.file, n, H[n]))) failed[n] = why || 'it ended without giving a model'; } }));
  const built = {}, bad = []; for (const n of names) { const f = kept(cache, def.file, n, H[n]); if (!fs.existsSync(f)) continue; const r = built[n] = get(f); r.bad = wrong(r.bad); if (r.bad.length) r.stats.bad = r.bad; if (!only || n === only) { console.log(`${n} (${H[n]})`); r.say.forEach(s => console.log('  ' + s)); if (r.bad.length) bad.push(n); } }
  const miss = names.filter(n => !built[n]);
  if (miss.length) console.log(`no data file written: ${miss.join(', ')} not built${Object.keys(failed).length ? '' : ' yet (run without --only)'}`);
  else { const all = fileHash(H, Object.values(built).some(r => Object.keys(r.maps).length)), w = await assemble(def, built, all, out, cache), q = weigh(def.file, out); console.log(`${out}: ${q.line}${w.maps ? `, ${w.maps} pictures` : ''}`); if (!q.ok) bad.push('its weight'); }
  if (bad.length) { console.log('NOT RIGHT: ' + bad.join(', ')); process.exitCode = 1; }
  for (const n in failed) { console.log(`NOT BUILT: ${n}: ${failed[n]}`); process.exitCode = 1; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === SELF) main().catch(e => { console.error(e.message || e); process.exit(1); });
