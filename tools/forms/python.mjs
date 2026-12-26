#!/usr/bin/env node
// The Python the model scripts run with (tools/forms/README.md, "Setup"): exactly python.lock (every library's version and sha256, uv checks
// each; the tools that build the two that come as source are held to a version alone), in a folder outside the repository, once a lock: networks-models-<hash> in the system's temporary folder, or the
// one --dir or $MODELS_PYTHON names. Nothing of it reaches the app.
//   node tools/forms/python.mjs --setup [--with bpy,rdkit]    sets it up (some 20 s on a good line, 0.5 GB); --with: heavy or rare ones too, by name
//   node tools/forms/python.mjs --check [--with ..]           what is there, in a few seconds: exit 0 all of it, 3 not set up, 1 not as the lock says
//   node tools/forms/python.mjs <script.py> [its arguments]   runs a script with it (its compiled files stay in the same folder)
//   node tools/forms/python.mjs --lock                        python.lock written again from python.toml (uv, network); --upgrade: with newer versions
// Offline, without uv or without a C++ compiler nothing is set up and the exit code is 3: never a pass.
// python.toml and python.lock are uv's pyproject.toml and uv.lock under other names, so that no tool takes this folder for a Python project.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..', '..'), SELF = fileURLToPath(import.meta.url), WIN = process.platform === 'win32';
export const TOML = path.join(HERE, 'python.toml'), LOCK = path.join(HERE, 'python.lock');
export const norm = n => n.toLowerCase().replace(/[-_.]+/g, '-');
// python.toml's own lists: { python, base: [names], more: { name: [names] } }
export function wanted(text = fs.readFileSync(TOML, 'utf8')) {
  const list = s => [...s.matchAll(/"([\w.-]+)[^"]*"/g)].map(m => norm(m[1])), more = {};
  for (const m of (/\[project\.optional-dependencies\]\n([\s\S]*?)(?=\n\[|$)/.exec(text) || ['', ''])[1].matchAll(/^([\w-]+) = \[([^\]]*)\]/gm)) more[m[1]] = list(m[2]);
  return { python: /requires-python = "==([\d.]+)\.\*"/.exec(text)[1], base: list(/^dependencies = \[([\s\S]*?)\]/m.exec(text)[1]), more };
}
// python.lock's packages: { name: { version, hashes, wheels, needs: [names] } } (the project itself left out)
export function locked(text = fs.readFileSync(LOCK, 'utf8')) {
  const out = {};
  for (const b of text.split(/^\[\[package\]\]$/m).slice(1)) {
    const name = norm(/^name = "([^"]+)"/m.exec(b)[1]); if (/^source = \{ virtual/m.test(b)) continue;
    const own = b.split(/^\[package\./m)[0], files = [...own.matchAll(/\{ url = "([^"]+)"([^}]*)\}/g)], deps = /^dependencies = \[([\s\S]*?)^\]/m.exec(own);
    out[name] = { version: /^version = "([^"]+)"/m.exec(b)[1], files: files.length, hashes: files.filter(m => /hash = "sha256:[0-9a-f]{64}"/.test(m[2])).length, wheels: files.filter(m => m[1].endsWith('.whl')).length, needs: deps ? [...deps[1].matchAll(/name = "([^"]+)"/g)].map(m => norm(m[1])) : [] };
  }
  return out;
}
// everything these names bring with them
export function closure(names, L = locked()) { const all = new Set(), go = n => { if (all.has(n) || !L[n]) return; all.add(n); L[n].needs.forEach(go); }; names.forEach(go); return [...all].sort(); }
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
export const folder = dir => path.resolve(dir || process.env.MODELS_PYTHON || path.join(os.tmpdir(), 'networks-models-' + sha(fs.readFileSync(LOCK)).slice(0, 12)));
const python = dir => path.join(dir, 'venv', ...(WIN ? ['Scripts', 'python.exe'] : ['bin', 'python'])), note = dir => path.join(dir, 'set-up.json');
const said = dir => { try { return JSON.parse(fs.readFileSync(note(dir), 'utf8')); } catch (e) { return null; } };
// what is there: { ok, lines, code }
export function state(dir, extra = []) {
  const s = said(dir), W = wanted(), L = locked(), none = why => ({ ok: false, code: 3, lines: [`${why} (${dir}): node tools/forms/python.mjs --setup${extra.length ? ' --with ' + extra.join(',') : ''}`] });
  if (!s) return none('not set up');
  if (!fs.existsSync(python(dir))) return none('not set up: only the record of it is left, its Python is gone');
  if (s.lock !== sha(fs.readFileSync(LOCK))) return none('set up from another lock');
  const lack = extra.filter(x => !s.with.includes(x)); if (lack.length) return none(`${lack.join(', ')} not set up`);
  // (each library's own record of its version, then every one of them taken in once: a library that does not load is found here)
  const names = closure([...W.base, ...s.with.flatMap(x => W.more[x])], L), r = spawnSync(python(dir), ['-I', '-c', `
import importlib, importlib.metadata as M, json, re, sys
AS = {'scikit-image': 'skimage', 'pillow': 'PIL', 'fast-simplification': 'fast_simplification', 'scikit-fmm': 'skfmm'}; W = json.loads(sys.argv[1]); out = {}
for n in W['all']:
    try: v = M.version(n)
    except Exception: v = None
    out[n] = [v, '']
for n in W['own']:
    try: importlib.import_module(AS.get(n, n))
    except Exception as e: out[n][1] = str(e).split('\\n')[0]
print(json.dumps({'python': sys.version.split()[0], 'out': out}))`, JSON.stringify({ all: names, own: [...W.base, ...s.with.flatMap(x => W.more[x])] })], { encoding: 'utf8', timeout: 120000, env: envFor(dir) });
  let got = null; try { got = JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { return { ok: false, code: 1, lines: [`its Python does not run: ${String(r.stderr || r.error || '').trim().split('\n').pop()}`] }; }
  const bad = names.filter(n => (got.out[n][0] || '').toLowerCase() !== L[n].version || got.out[n][1]).map(n => `${n} ${got.out[n][0] || 'is not there'}, the lock says ${L[n].version}${got.out[n][1] ? `; it does not load: ${got.out[n][1]}` : ''}`), show = x => `${x} ${L[x].version}`;
  return { ok: !bad.length, code: bad.length ? 1 : 0, lines: [`Python ${got.python}, ${names.length} libraries as python.lock says, in ${dir}`, `  ${W.base.map(show).join(', ')}`, ...Object.keys(W.more).map(x => `  ${x}: ${s.with.includes(x) ? W.more[x].map(show).join(', ') : `not asked for (--setup --with ${x})`}`), ...bad.map(b => 'NOT RIGHT: ' + b)] };
}
// (compiled files, numba's and Python's own, go beside the libraries, never into the repository)
const envFor = dir => ({ ...process.env, NUMBA_CACHE_DIR: process.env.NUMBA_CACHE_DIR || path.join(dir, 'numba'), PYTHONPYCACHEPREFIX: path.join(dir, 'pycache') });
const uv = (a, cwd, more = {}) => spawnSync('uv', a, { cwd, encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...more } });
const NOUV = 'uv is not here (https://docs.astral.sh/uv/, one file; or: python3 -m pip install uv)';
const lastLines = r => (r.error ? String(r.error.message) + '\n' : '') + String(r.stderr || '').trim().split('\n').filter(l => /error|×|├|╰|failed|hint/i.test(l)).slice(0, 8).join('\n');

export function setup(dir, extra = []) {
  const W = wanted(), L = locked(), t = Date.now(), inTree = path.relative(ROOT, dir);
  if (!inTree.startsWith('..') && !path.isAbsolute(inTree)) return { code: 2, lines: [`${dir} is in the repository: give a folder outside it`] };
  if (uv(['--version']).status !== 0) return { code: 3, lines: [`NOT SET UP: ${NOUV}`] };
  fs.mkdirSync(dir, { recursive: true }); const other = takeTurn(dir); if (other) return { code: 3, lines: [`NOT SET UP: another setup (process ${other}) is at work in ${dir}: wait until it has ended, then run this again`] };
  try { return install(dir, extra, L, W, t); } finally { fs.rmSync(turn(dir), { force: true }); }
}
// one setup at a time in a folder: a file with the process's number, made only where none is (one that a stopped setup left does not count)
const turn = dir => path.join(dir, 'setting-up');
function takeTurn(dir) {
  for (let i = 0; i < 2; i++) {
    try { fs.writeFileSync(turn(dir), String(process.pid), { flag: 'wx' }); return 0; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    let pid = 0; try { pid = +fs.readFileSync(turn(dir), 'utf8'); } catch (e) { continue; }
    let runs = true; try { if (pid) process.kill(pid, 0); else runs = false; } catch (e) { runs = e.code === 'EPERM'; }   // (signal 0: only asks whether it is there)
    if (runs) return pid; fs.rmSync(turn(dir), { force: true });
  }
  return 'unknown';
}
function install(dir, extra, L, W, t) {
  const was = said(dir), all = [...new Set([...(was ? was.with : []), ...extra])].sort();   // (what was asked for before stays)
  fs.copyFileSync(TOML, path.join(dir, 'pyproject.toml')); fs.copyFileSync(LOCK, path.join(dir, 'uv.lock'));
  // (only the two libraries that come as source alone may run a build of theirs; every other one is a ready wheel or nothing)
  const source = Object.keys(L).filter(n => L[n].wheels === 0 || n === 'scikit-fmm'), ready = Object.keys(L).filter(n => !source.includes(n));
  const r = uv(['sync', '--frozen', '--python', W.python, ...all.flatMap(x => ['--extra', x]), ...ready.flatMap(n => ['--no-build-package', n])], dir, { UV_PROJECT_ENVIRONMENT: path.join(dir, 'venv') });
  if (r.status !== 0) return { code: 3, lines: [`NOT SET UP (offline, or no C++ compiler for ${source.join(' and ')}?): nothing can be made with it yet`, lastLines(r)] };
  fs.writeFileSync(note(dir), JSON.stringify({ lock: sha(fs.readFileSync(LOCK)), with: all }) + '\n');
  const s = state(dir, extra); return { code: s.code, lines: [`set up in ${((Date.now() - t) / 1000).toFixed(0)} s`, ...s.lines] };
}
export function relock(upgrade) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'models-lock-')); fs.copyFileSync(TOML, path.join(tmp, 'pyproject.toml')); if (!upgrade) fs.copyFileSync(LOCK, path.join(tmp, 'uv.lock'));
  const r = uv(['lock', ...(upgrade ? ['--upgrade'] : [])], tmp); if (r.status !== 0) return { code: 3, lines: [`python.lock not written: ${r.error ? NOUV : lastLines(r)}`] };
  const text = fs.readFileSync(path.join(tmp, 'uv.lock'), 'utf8'); fs.writeFileSync(LOCK, text); fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  return { code: 0, lines: [`wrote tools/forms/python.lock: ${Object.keys(locked(text)).length} libraries`] };
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const A = process.argv.slice(2), at = A.findIndex(a => a.endsWith('.py')), own = at < 0 ? A : A.slice(0, at), flag = f => own.includes(f), val = f => { const i = own.indexOf(f); return i < 0 ? undefined : own[i + 1]; };
  const usage = fs.readFileSync(SELF, 'utf8').split('\nimport ')[0].split('\n').slice(1).map(l => l.replace(/^\/\/ ?/, '')).join('\n'), end = r => { console.log(r.lines.filter(Boolean).join('\n')); process.exit(r.code); };
  const strange = own.find((a, i) => !['--setup', '--check', '--lock', '--upgrade', '--with', '--dir', '--help', '-h'].includes(a) && !['--with', '--dir'].includes(own[i - 1]));
  if (strange || ['--with', '--dir'].some(f => flag(f) && (!val(f) || val(f).startsWith('--')))) { console.log(strange ? `${strange}: unknown` : '--with and --dir need a value'); console.log(usage); process.exit(2); }
  if (flag('--help') || flag('-h') || !A.length) { console.log(usage); process.exit(A.length ? 0 : 2); }
  const dir = folder(val('--dir')), extra = (val('--with') || '').split(',').filter(Boolean), no = extra.find(x => !wanted().more[x]);
  if (no) { console.log(`--with ${no}: there is ${Object.keys(wanted().more).join(', ')}`); process.exit(2); }
  if (flag('--lock')) end(relock(flag('--upgrade')));
  if (flag('--setup')) end(setup(dir, extra));
  if (flag('--check')) end(state(dir, extra));
  if (at < 0) { console.log(usage); process.exit(2); }
  const s = said(dir); if (!s || !fs.existsSync(python(dir)) || s.lock !== sha(fs.readFileSync(LOCK)) || extra.some(x => !s.with.includes(x))) end(state(dir, extra));
  const r = spawnSync(python(dir), A.slice(at), { stdio: 'inherit', env: envFor(dir) }); if (r.error) console.log(`${python(dir)} does not start (${r.error.message}): node tools/forms/python.mjs --setup`); process.exit(r.status === null ? 1 : r.status);
}
