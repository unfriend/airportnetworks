// node tools/forms/test-models.mjs        (some seconds; Node alone: no network, no Python, no browser)
// The model kit the stories share (tools/forms/README.md), as far as it can be seen without making a story's models:
// - one kit: no story keeps a copy of it, and every script that takes it finds it; a story whose reader knows no steps says so (settings), no other does;
// - the setup: python.toml, python.lock and README.md name the same libraries at the same versions, every file in the lock has its sha256, and
//   what comes only as source is what README.md says; python.mjs says "not set up" with exit 3, never 0, and sets nothing up inside the repository;
// - the raw files' list; a fetched file that is not the one it was is refused;
// - the worked example: made from made-up atoms, packed, read back, and read by the engine's own reader (MODELS), number for number;
// - the ties between the stories' scripts (tools/engine/ties.mjs): all named, and a made-up story's faults refused.
// By hand, with Python (docs/agents/testing.md): python.mjs --setup, first.py, and one small model of a story against its committed file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { story, pack, unpack, fetched, molecule, readPDB, F, MAGIC } from './models.mjs';
import { wanted, locked, closure, norm } from './python.mjs';
import { make } from './example/models/first.mjs';
import { scriptReads, tiesList, tieFaults } from '../engine/ties.mjs';
import { loadThree } from '../lib/three.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..', '..'), P = path.join(ROOT, 'packages'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'models-'));
let fails = 0, checks = 0; const t0 = Date.now(), read = (...f) => fs.readFileSync(path.join(...f), 'utf8');
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined && more !== '' ? ': ' + String(more).slice(0, 700) : '')); } };
const walk = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []), rel = f => path.relative(ROOT, f).split(path.sep).join('/');
const thrown = fn => { try { fn(); return ''; } catch (e) { return e.message; } };

// ---- one kit
const scripts = fs.readdirSync(P).flatMap(k => walk(path.join(P, k, 'src')).filter(f => /\.(py|mjs)$/.test(f)));
{
  // (a copy is known by its text, whatever its file is called: whole long lines of the kit; the fifteen old ones had 51 to 122 of them each, no script has more than one)
  const long = s => new Set(s.split('\n').map(l => l.trim()).filter(l => l.length > 60 && !/^(import|from|#|\/\/)/.test(l))), KIT = { '.py': long(read(HERE, 'kit.py')), '.mjs': long(read(HERE, 'models.mjs')) }, copied = s => e => [...long(s)].filter(l => KIT[e].has(l)).length;
  const copies = scripts.filter(f => copied(fs.readFileSync(f, 'utf8'))(path.extname(f)) > 5);
  ok(['.py', '.mjs'].every(e => copied(read(HERE, e === '.py' ? 'kit.py' : 'models.mjs').split('\n').filter((l, i) => i % 3).join('\n').replace(/\bmolecule\b/g, 'blob'))(e) > 20), 'a copy of the kit with a third of its lines gone would be seen');
  ok(!copies.length, 'no story keeps a copy of the kit: take tools/forms/kit.py or models.mjs (README.md)', copies.map(rel).join(', '));
  const py = scripts.filter(f => f.endsWith('.py') && /^(from kit import|import (.*\b)?kit\b)/m.test(fs.readFileSync(f, 'utf8'))), lost = [];
  for (const f of py) { const m = /__file__\)\), '([./]+tools\/forms)'\)\)/.exec(fs.readFileSync(f, 'utf8')); if (!m || path.resolve(path.dirname(f), m[1]) !== HERE) lost.push(f); }
  ok(py.length > 40 && !lost.length, `the ${py.length} Python scripts that take the kit say where it is`, lost.map(rel).join(', '));
  const js = scripts.filter(f => f.endsWith('.mjs')).flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/'((?:\.\.\/)+tools\/forms\/[\w./-]+)'/g)].map(m => [f, m[1]])), gone = js.filter(([f, m]) => !fs.existsSync(path.resolve(path.dirname(f), m)));
  ok(js.length > 40 && !gone.length, `the ${js.length} places a Node script takes from the kit are there`, gone.map(([f, m]) => `${rel(f)} ${m}`).join(', '));
  // (CEL1's two ways to write a triangle's corners: a story's reader, sets/look.js, knows steps or it does not; one that does not must have its scripts say so)
  // (the same four were simplified by their edges: a script that writes says both settings, or, where the reader knows steps, neither)
  const both = s => /simplify='edges'/.test(s) && /corners='numbers'/.test(s), says = f => { const seen = new Set(), go = g => { if (seen.has(g) || !fs.existsSync(g)) return ''; seen.add(g); const t = fs.readFileSync(g, 'utf8'), m = /^(?:Q\.)?settings\(([^)]*)\)/m.exec(t); if (m) return m[1]; for (const q of t.matchAll(/^\s*(?:import|from) ([\w, ]+?)(?: import .*)?$/gm)) for (const n of q[1].split(',')) { const s = go(path.join(path.dirname(g), n.trim().split(' ')[0] + '.py')); if (s) return s; } return ''; }; return go(f); };
  const wrong = [], packs = py.filter(f => /\bpack\(/.test(fs.readFileSync(f, 'utf8')) && fs.existsSync(path.join(P, rel(f).split('/')[1], 'src/sets/look.js')));
  const fault = (k, steps, s) => (steps ? !!s : !both(s)) && `${k}'s reader ${steps ? `knows steps, but the script says settings(${s})` : `knows no steps: Q.settings(simplify='edges', corners='numbers'), the script says ${s ? `settings(${s})` : 'nothing'}`}`;
  for (const f of packs) { const k = rel(f).split('/')[1], e = fault(k, /\bcorners = \(f, m\) =>/.test(read(P, k, 'src/sets/look.js')), says(f)); if (e) wrong.push(`${rel(f)}: ${e}`); }
  ok(!fault('x', false, "simplify='edges', corners='numbers'") && fault('x', false, "corners='numbers'") && fault('x', false, "simplify='edges'") && fault('x', false, '') && fault('x', true, "simplify='edges'") && !fault('x', true, ''), 'one of the two settings left out, or said where none belongs, would be seen');
  ok(packs.length > 15 && !wrong.length, `the ${packs.length} scripts that write a CEL1 file write what their story's reader knows`, wrong.join('; '));
}

// ---- the setup: what is asked for, what is locked, what README.md says
{
  const W = wanted(), L = locked(), R = read(HERE, 'README.md'), asked = [...W.base, ...Object.values(W.more).flat()], names = Object.keys(L);
  ok(W.base.length > 8 && Object.keys(W.more).length > 4 && names.length > 25, 'python.toml and python.lock are read', JSON.stringify(W));
  ok(new RegExp(`^requires-python = "==${W.python.replace('.', '\\.')}\\.\\*"$`, 'm').test(read(HERE, 'python.lock')), 'the lock is for the Python python.toml asks for');
  ok(asked.every(n => L[n]) && closure(asked, L).length === names.length, 'the lock holds what python.toml asks for and what that needs, nothing else', asked.filter(n => !L[n]).concat(names.filter(n => !closure(asked, L).includes(n))).join(', '));
  const bare = names.filter(n => !L[n].files || L[n].hashes !== L[n].files); ok(!bare.length, 'every file in the lock has its sha256', bare.join(', '));
  ok(/^build-constraint-dependencies = \[/m.test(read(HERE, 'python.toml')) && names.filter(n => !L[n].wheels).join() === 'meshoptimizer', 'the one library of the base that comes only as source is meshoptimizer (README.md, "Setup"), and what builds it is pinned', names.filter(n => !L[n].wheels).join(', '));
  const S = R.slice(R.indexOf('## Setup'), R.indexOf('## Raw files')), told = [...S.matchAll(/^\| ([^|]+) \|/gm)].flatMap(m => [...m[1].matchAll(/([a-z][\w-]*) (\d[\w.]*)/g)].map(q => `${norm(q[1])} ${q[2]}`)).sort(), lock = asked.map(n => `${n} ${L[n].version}`).sort();
  ok(told.join() === lock.join(), "README.md's tables name each library at the lock's version", `README ${told.filter(x => !lock.includes(x)).join(', ') || '-'}; lock ${lock.filter(x => !told.includes(x)).join(', ') || '-'}`);
  ok(names.every(n => S.includes(n)), 'and name what these bring with them', names.filter(n => !S.includes(n)).join(', '));
  const imp = new Set(asked.map(n => ({ 'scikit-image': 'skimage', pillow: 'PIL', 'fast-simplification': 'fast_simplification', 'scikit-fmm': 'skfmm' })[n] || n)), miss = new Set();
  const std = new Set('argparse ast atexit base64 bisect collections concurrent contextlib copy csv ctypes datetime difflib functools glob gzip hashlib heapq importlib io itertools json math multiprocessing operator os pathlib pickle random re resource shutil struct subprocess sys tempfile textwrap threading time typing urllib warnings zipfile zlib'.split(' '));
  // (mathutils and bmesh come with bpy; a script may lay out modules of its own, each under a line '#@ name' or '#=== name': muscle's arm.py and heart.py)
  // (nor is a script of another story one, where the story's ties.json names the file or the folder it is taken from: tools/engine/ties.mjs)
  const lent = f => { const m = /^packages\/([^/]+)\/src\/(.+)$/.exec(rel(f)), t = m && path.join(P, m[1], 'src', 'ties.json'); return !t || !fs.existsSync(t) ? [] : JSON.parse(fs.readFileSync(t, 'utf8')).ties.filter(x => x.file === m[2]).flatMap(x => x.from).map(d => path.join(P, '..', d)).filter(d => fs.existsSync(d)).flatMap(d => (fs.statSync(d).isDirectory() ? walk(d) : [d])).filter(g => g.endsWith('.py')).map(g => path.basename(g, '.py')); };
  for (const f of scripts.filter(f => f.endsWith('.py') && /\/src\/models\//.test(rel(f)))) {
    const text = fs.readFileSync(f, 'utf8'), near = new Set([...walk(path.dirname(f)).filter(g => g.endsWith('.py')).map(g => path.basename(g, '.py')), ...lent(f), ...[...text.matchAll(/^#(?:@|=+) (\w+)/gm)].map(m => m[1]), 'kit', 'mathutils', 'bmesh']);
    for (const m of text.replace(/"""[\s\S]*?"""/g, '').matchAll(/(?:^|;)\s*(?:import ([\w.]+(?: as \w+)?(?:, *[\w.]+(?: as \w+)?)*)|from ([\w.]+) import)/gm)) for (const n of (m[1] || m[2]).split(',').map(s => s.trim().split(/[ .]/)[0])) if (n && !std.has(n) && !imp.has(n) && !near.has(n)) miss.add(`${n} (${rel(f)})`);
  }
  ok(!miss.size, "every library a story's model script takes can be set up", [...miss].slice(0, 8).join(', '));
  const run = (...a) => spawnSync(process.execPath, [path.join(HERE, 'python.mjs'), ...a], { encoding: 'utf8', env: { ...process.env, PATH: path.dirname(process.execPath), MODELS_PYTHON: path.join(TMP, 'none') } });
  let r = run('--check'); ok(r.status === 3 && /not set up/.test(r.stdout), '--check with nothing there: not set up, exit 3', r.status + r.stdout);
  r = run(path.join(HERE, 'example/models/first.py')); ok(r.status === 3 && /not set up/.test(r.stdout), 'a script with nothing there: not set up, exit 3', r.status + r.stdout);
  r = run('--setup', '--dir', path.join(ROOT, 'packages', 'x')); ok(r.status === 2 && /outside/.test(r.stdout) && !fs.existsSync(path.join(ROOT, 'packages', 'x')), 'no setup inside the repository', r.status + r.stdout);
  r = run('--check', '--with', 'nosuch'); ok(r.status === 2 && /there is bpy/.test(r.stdout), 'a library it does not know: exit 2, the names it knows', r.status + r.stdout);
  if (spawnSync('uv', ['--version'], { env: { PATH: path.dirname(process.execPath) } }).error) { r = run('--setup'); ok(r.status === 3 && /uv is not here/.test(r.stdout) && !fs.existsSync(path.join(TMP, 'none')), 'without uv: said, exit 3', r.status + r.stdout); }
  fs.mkdirSync(path.join(TMP, 'none')); fs.writeFileSync(path.join(TMP, 'none', 'set-up.json'), JSON.stringify({ lock: crypto.createHash('sha256').update(fs.readFileSync(path.join(HERE, 'python.lock'))).digest('hex'), with: [] }));
  r = run(path.join(HERE, 'example/models/first.py')); ok(r.status === 3 && /its Python is gone.*--setup/.test(r.stdout), 'the record there, its Python gone: said, exit 3', r.status + r.stdout);
  // (another setup in the same folder, as this process: nothing is begun, so no network)
  fs.writeFileSync(path.join(TMP, 'none', 'setting-up'), String(process.pid)); if (!spawnSync('uv', ['--version']).error) { r = spawnSync(process.execPath, [path.join(HERE, 'python.mjs'), '--setup', '--dir', path.join(TMP, 'none')], { encoding: 'utf8' }); ok(r.status === 3 && r.stdout.includes(`another setup (process ${process.pid})`) && !fs.existsSync(path.join(TMP, 'none', 'uv.lock')), 'two setups at once in one folder: the second one waits its turn, exit 3', r.status + r.stdout); }
}

// ---- the raw files
{
  const L = JSON.parse(read(HERE, 'raw.json')).files, bad = Object.entries(L).filter(([u, h]) => u !== u.toLowerCase() || !/^https:\/\//.test(u) || u.endsWith('.gz') || !/^[0-9a-f]{64}$/.test(h)); ok(Object.keys(L).length > 50 && !bad.length, 'raw.json: each address in small letters, without .gz, with a sha256', bad.join(' '));
  ok(L['https://files.rcsb.org/download/1crn.cif'], "the example's entry is in it");
  const by = scripts.filter(f => f.endsWith('.py') && /\/src\/models\//.test(rel(f)) && /urlretrieve|urlopen/.test(fs.readFileSync(f, 'utf8'))); ok(!by.length, "a script fetches with the kit's fetch, which holds the file to its sha256", by.map(rel).join(', '));
  const from = path.join(TMP, 'a.txt'), url = pathToFileURL(from).href, key = url.toLowerCase(); fs.writeFileSync(from, 'a raw file\n');
  if (!spawnSync('curl', ['--version']).error) {
    const sum = '7f0d5b1a'; ok(/is not the file it was/.test(thrown(() => fetched(url, path.join(TMP, 'got', 'b.txt'), { list: { [key]: sum } }))) && !fs.existsSync(path.join(TMP, 'got', 'b.txt')), 'a file with another sha256 is refused, and not left as if it were right');
    ok(/could not be fetched/.test(thrown(() => fetched(url + '.none', path.join(TMP, 'got', 'c.txt'), { list: {} }))) && !fs.readdirSync(path.join(TMP, 'got')).some(n => n.startsWith('c.txt')), 'a file that cannot be had: said, nothing left behind');
    const half = path.join(TMP, 'got', 'half.txt'), right = crypto.createHash('sha256').update('a raw file\n').digest('hex'); fs.writeFileSync(half, 'a raw'); const e = thrown(() => fetched(url, half, { list: { [key]: right } }));
    ok(/lies there already.*Move it away and run this again/.test(e) && fs.readFileSync(half, 'utf8') === 'a raw', 'half a file that lies there already is refused, and left as it is', e); ok(fetched(url, path.join(TMP, 'got', 'd.txt'), { list: { [key]: right } }) && !thrown(() => fetched(url, from, { list: { [key]: right } })), 'the right one passes, fetched or there');
  }
}

// ---- a story's own list of hashes, and what a structure file holds
{
  // (a story's script in a folder of the test's own, run as a script is: the address is in no list, then in the story's own, then wrong there)
  const D = path.join(TMP, 'packages', 'shapes', 'src', 'models'), from = path.join(TMP, 'own.txt'), url = pathToFileURL(from).href, sum = crypto.createHash('sha256').update('its own\n').digest('hex'), run = () => { const r = spawnSync(process.execPath, [path.join(D, 'one.mjs')], { cwd: TMP, encoding: 'utf8' }); return r.stdout + r.stderr; };
  fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(from, 'its own\n'); fs.writeFileSync(path.join(D, 'one.mjs'), `import { fetched } from ${JSON.stringify(pathToFileURL(path.join(HERE, 'models.mjs')).href)}; fetched(${JSON.stringify(url)}, ${JSON.stringify(from)}); console.log('there');\n`);
  const own = h => fs.writeFileSync(path.join(D, 'raw.json'), JSON.stringify({ files: { [url.toLowerCase()]: h } })), r1 = run(); own(sum); const r2 = run(); own(sum.replace(/^./, c => (c === '0' ? '1' : '0'))); const r3 = run(); fs.writeFileSync(path.join(D, 'raw.json'), '{}'); const r4 = run();
  ok(r1.includes(`new here: put "${url.toLowerCase()}": "${sum}" into ${path.join('packages', 'shapes', 'src', 'models', 'raw.json')} (a new file`) && r2 === 'there\n' && /is not the file raw\.json knows/.test(r3) && /raw\.json: \{ "files"/.test(r4), "a story keeps the hashes of its own downloads beside its scripts, and they hold", [r1, r2, r3, r4].join('\n').slice(0, 1500));
  // (two chains alike and one small molecule, made up)
  const head = ['data_X', '_struct.title', "'Made up'", '#', '_pdbx_struct_assembly.id 1', '_pdbx_struct_assembly.oligomeric_count 24', '#', 'loop_', ...['group_PDB', 'id', 'type_symbol', 'label_atom_id', 'label_comp_id', 'auth_asym_id', 'auth_seq_id', 'Cartn_x', 'Cartn_y', 'Cartn_z', 'B_iso_or_equiv'].map(c => '_atom_site.' + c)], rows = [];
  for (const [c, x] of [['A', 0], ['B', 30]]) for (let i = 0; i < 4; i++) rows.push(`ATOM ${rows.length + 1} C CA ${['GLY', 'ALA'][i % 2]} ${c} ${i + 1} ${x + 3 * i} 0 0 10`); for (const x of [0, 2]) rows.push(`HETATM ${rows.length + 1} O O${x} OXY A 90 ${x} 5 0 10`); fs.writeFileSync(path.join(TMP, 'made.cif'), [...head, ...rows, '#', ''].join('\n'));
  const t = spawnSync(process.execPath, [path.join(HERE, 'structure.mjs'), path.join(TMP, 'made.cif')], { encoding: 'utf8' }).stdout; ok(/made\.cif: Made up/.test(t) && /10 atoms .*, 39 x 5 x 0 Angstrom, 2 chains/.test(t) && /chains A B: 4 residues, 4 atoms, 9 x 0 x 0 Angstrom each/.test(t) && /ligand OXY: 1, 2 atoms each, 2 x 0 x 0 Angstrom, in chain A/.test(t) && /1: 24 chains\. That is a shell/.test(t), 'structure.mjs tells its chains, its ligands, its size and how large the whole is', t);
  // (a soft body reaches further than any atom's colour)
  const at = { n: 27, x: [], y: [], z: [], el: Array(27).fill('C') }; for (let i = 0; i < 27; i++) { at.x.push(3 * (i % 3)); at.y.push(3 * (Math.floor(i / 3) % 3)); at.z.push(3 * Math.floor(i / 9)); } const white = m => { let q = 0; for (let v = 0; v < m.col.length; v += 3) if (Math.abs(m.col[v] - .6) < 1e-6) q++; return q; }, o = { cell: 1.6, blur: 3.4, col: i => (at.x[i] < 3 ? [.2, 0, 0] : [0, .2, 0]) }, log = console.log, heard = []; let a, b; console.log = (...x) => heard.push(x.join(' ')); try { a = molecule(at, o); b = molecule(at, { ...o, far: true }); } finally { console.log = log; }
  let wrong = 0; for (let v = 0; v < b.near.length; v++) { const d = i => (b.pos[3 * v] - at.x[i]) ** 2 + (b.pos[3 * v + 1] - at.y[i]) ** 2 + (b.pos[3 * v + 2] - at.z[i]) ** 2; if (Math.sqrt(d(b.near[v])) > Math.sqrt(Math.min(...at.x.map((x, i) => d(i)))) + 1e-3 && Math.abs(a.col[3 * v] - .6) < 1e-6) wrong++; }
  ok(white(a) > 20 && white(b) === 0 && !wrong && heard.length === 1 && heard[0].includes(`${white(a)} of `) && /far: true/.test(heard[0]), 'a body so soft that its skin stands far from every atom: said, and coloured with far: true', [white(a), white(b), wrong, heard]);
}

// ---- the example, through the packer and back
{
  // (a made-up chain of 40 residues in a helix, two of them with sulphur, as a structure file writes it: no network, and nobody's protein)
  const row = (n, a, r, i, x, y, z, e) => `ATOM  ${String(n).padStart(5)}  ${a.padEnd(3)} ${r} A${String(i).padStart(4)}    ${[x, y, z].map(v => v.toFixed(3).padStart(8)).join('')}  1.00 10.00          ${e.padStart(2)}`, pdb = [];
  for (let i = 0; i < 40; i++) [['N', 1.6, -.5, -.9, 'N'], ['CA', 2.3, 0, 0, 'C'], ['C', 1.7, .55, .9, 'C'], ['O', 2, .95, 1.9, 'O'], [i % 20 ? 'CB' : 'SG', 3.6, -.25, .3, i % 20 ? 'C' : 'S']].forEach(([a, r, q, z, e]) => { const w = i * 100 * Math.PI / 180 + q; pdb.push(row(pdb.length + 1, a, i % 20 ? 'ALA' : 'CYS', i + 1, r * Math.cos(w), r * Math.sin(w), 1.5 * i + z, e)); });
  fs.writeFileSync(path.join(TMP, 'helix.pdb'), pdb.join('\n') + '\nEND\n'); const atoms = readPDB(path.join(TMP, 'helix.pdb')); ok(atoms.n === 200 && atoms.el.filter(e => e === 'S').length === 2, 'the made-up atoms are read', atoms.n);
  const parts = { ...make(atoms), arrays: { pos: Int16Array.from([-3, 0, 32767]), odd: Uint8Array.from([1, 2, 3, 4, 5]), far: Float32Array.from([.5, -1e9]) }, images: { dot: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') } };
  const { data, raw } = pack(parts), again = pack(parts).data, b = zlib.gunzipSync(data), D = unpack(data), n = b.readUInt32LE(4), head = JSON.parse(b.toString('utf8', 8, 8 + n));
  ok(data.equals(again) && b.length === raw && b.toString('latin1', 0, 4) === MAGIC && MAGIC === 'FUT1', 'the same parts give the same file, FUT1');
  ok(Object.values(head.meshes).flat().every(l => Object.values(l.arrays).every(a => a[0] % 4 === 0)) && Object.values(head.arrays).every(a => a[0] % 4 === 0), 'every array lies on a 4-byte boundary');
  ok(JSON.stringify(D.meta) === JSON.stringify(parts.meta) && ['pos', 'odd', 'far'].every(k => D.arrays[k].constructor === parts.arrays[k].constructor && D.arrays[k].join() === parts.arrays[k].join()) && Buffer.from(D.images.dot).equals(parts.images.dot) && head.images.dot[2] === 'image/png', 'numbers, arrays and pictures come back as they went in');
  // (the packer sets corners and triangles in an order of its own: each corner is looked for by its place, each triangle by its three corners)
  let worst = 0, col = 0, open = true;
  for (const [k, L] of Object.entries(parts.meshes)) L.forEach((m, i) => {
    const l = D.meshes[k][i], [lo, size] = l.box, big = Math.max(...size), G = new Map(), key = p => p.map(v => Math.round(v / big * 60)), n0 = F.count(m), first = new Map(), id = v => { const s = F.at(m.pos, v).join(); if (!first.has(s)) first.set(s, v); return first.get(s); };
    for (let v = 0; v < n0; v++) { const c = key(F.at(m.pos, v)).join(); if (!G.has(c)) G.set(c, []); G.get(c).push(v); }
    const back = Array.from({ length: l.arrays.position.length / 3 }, (_, v) => {
      const p = [0, 1, 2].map(q => lo[q] + l.arrays.position[3 * v + q] / 65535 * size[q]), c = key(p); let b = 1, at = -1;
      for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const u of G.get([c[0] + x, c[1] + y, c[2] + z].join()) || []) { const e = F.dist(p, F.at(m.pos, u)) / big; if (e < b) { b = e; at = u; } }
      worst = Math.max(worst, b); if (at >= 0) for (let q = 0; q < 3; q++) col = Math.max(col, Math.abs((l.arrays.aCol[4 * v + q] / 255) ** 2 - m.col[3 * at + q])); return at < 0 ? -1 : id(at);
    });
    const tri = (idx, to) => { const o = []; for (let q = 0; q < idx.length; q += 3) { const a = [to(idx[q]), to(idx[q + 1]), to(idx[q + 2])], s = a.indexOf(Math.min(...a)); o.push([a[s], a[(s + 1) % 3], a[(s + 2) % 3]].join()); } return o.sort().join(' '); };
    open = open && l.tris === F.tris(m) && l.arrays.aBake.length === 4 * back.length && tri(l.arrays.index, v => back[v]) === tri(m.idx, id);
  });
  ok(open && worst < 3e-5 && col < .01, "the meshes' corners, colours and triangles come back within a step, each triangle the way round it was", `${open} ${worst} of the size, colour ${col}`);
  ok(D.meshes.cell.map(l => l.tris).every((t, i, a) => !i || t < a[i - 1] / 3) && Math.abs(D.meshes.cell[0].box[1][0] - 7.82) < .02 && Math.abs(D.meshes.cell[0].box[1][1] - 2.57) < .03, 'the red cell is 7.82 micrometres across and 2.57 thick, as its formula says, and each level is lighter', JSON.stringify(D.meshes.cell.map(l => [l.tris, l.box[1]])));
  // (the engine's own reader, as a set asks it)
  const T = read(ROOT, 'tools/engine/e1_head.js'), at = T.indexOf('//#part MODELS'), text = T.slice(at, T.indexOf('\n//#part ', at + 9)), THREE = loadThree(null), pic = [];
  const M = new Function('THREE', 'pkgUrl', 'fetch', 'createImageBitmap', text + '\nreturn MODELS;')(THREE, f => f, async f => ({ ok: f === 'data/first.bin', status: 404, arrayBuffer: async () => data.buffer.slice(data.byteOffset, data.byteOffset + data.length) }), async q => { pic.push(q.type); return { width: 1, height: 1 }; });
  for (let i = 0; i < 200 && !M.prep('first'); i++) await new Promise(r => setTimeout(r, 10));
  const g = M.prep('first') ? M.geo('first', 'protein', 1) : null, d = D.meshes.protein[1]; ok(g && g.index.count === 3 * d.tris && g.attributes.position.array.join() === d.arrays.position.join() && g.attributes.aCol.array.join() === d.arrays.aCol.join() && M.levels('first', 'cell') === 3 && M.meta('first').protein.atoms === 200 && M.arr('first', 'pos')[2] === 32767 && pic.join() === 'image/png', "the engine's reader (MODELS) gives a set the same numbers");
  const S = read(HERE, 'example/sets/first.js'); ok(/^SETS\.first = /m.test(S) && [...S.matchAll(/stand\('(\w+)'/g)].every(m => parts.meshes[m[1]]) && [...S.matchAll(/\bM\.(\w+)\.(\w+)/g)].every(m => parts.meta[m[1]] && m[2] in parts.meta[m[1]]), 'the set asks for meshes and numbers the file has');
  // where a story's file goes, and its own four letters
  const to = path.join(TMP, 'packages', 'a-b', 'src', 'models', 'x.mjs'), own = story(pathToFileURL(to).href, { magic: 'OWN1' }), log = console.log; console.log = () => {}; try { own.write('x', { meta: { a: 1 } }); } finally { console.log = log; }
  ok(own.DATA === path.join(TMP, 'packages', 'a-b', 'data').split(path.sep).join('/') && own.read('x').meta.a === 1 && /not a model file/.test(thrown(() => story(pathToFileURL(to).href).read('x'))), "a story's file goes into its data/, under its own letters where it says so");
  ok(/A_B_SRC/.test(thrown(() => own.src('raw.cif'))) && /in no story's folder/.test(thrown(() => story(pathToFileURL(path.join(TMP, 'x.mjs')).href))), 'a download that is not there and a script outside a story: said');
}

// ---- the ties between the stories' scripts
{
  const L = tiesList(ROOT), real = tieFaults(ROOT); ok(L.length > 10 && scriptReads(ROOT).length > 15 && !real.length, `the ${L.length} ties of the stories' offline scripts are named and true`, real.join('; '));
  const A = path.join(TMP, 'app'), put = (f, t) => { fs.mkdirSync(path.dirname(path.join(A, f)), { recursive: true }); fs.writeFileSync(path.join(A, f), t); }, list = ties => put('packages/taker/src/ties.json', JSON.stringify({ ties }));
  for (const k of ['giver', 'taker']) put(`packages/${k}/story.json`, '{}'); put('packages/giver/src/sets/data.js', ''); put('packages/giver/data/a.bin', '');
  put('packages/taker/src/models/a.mjs', "// as packages/giver/src/sets/other.js does\nimport path from 'path';\nconst f = path.join('..', 'giver', 'src', 'sets', 'data.js');\n"); put('packages/taker/src/models/b.py', '"""reads packages/giver/data/a.bin"""\nX = 1   # ../giver/data/a.bin\nY = open("../../../giver/data/a.bin")\n');
  const R = scriptReads(A); ok(R.map(r => `${r.file}:${r.line} ${r.path}`).join() === 'models/a.mjs:3 packages/giver/src/sets/data.js,models/b.py:3 packages/giver/data/a.bin', 'a tie is found in code, in both languages, and not in a comment', JSON.stringify(R));
  ok(tieFaults(A).length === 2 && tieFaults(A).every(t => /name it in packages\/taker\/src\/ties\.json/.test(t)), 'a tie that is not named is refused', tieFaults(A).join('; '));
  const good = [{ file: 'models/a.mjs', from: ['packages/giver/src/sets/data.js'], what: 'numbers' }, { file: 'models/b.py', from: ['packages/giver/data'], what: 'a file' }]; list(good); ok(!tieFaults(A).length, 'named, it passes', tieFaults(A).join('; '));
  list([...good, { file: 'models/gone.mjs', from: ['packages/giver/data'], what: 'x' }]); ok(/is not there/.test(tieFaults(A).join()), 'a tie of a script that is gone is refused'); list([good[0], { ...good[1], from: ['packages/giver/data', 'packages/giver/data/z.bin'] }]); ok(/z\.bin, which is not there/.test(tieFaults(A).join()), 'and one to a file that is gone');
  put('packages/taker/src/models/b.py', 'X = 1   # packages/giver/data/a.bin\n'); list(good); ok(/no longer names packages\/giver\/data in its code/.test(tieFaults(A).join()), 'and one its script has in a comment alone');
  const given = [good[0], { ...good[1], given: true }]; list(given); ok(!tieFaults(A).length, 'unless it says that it is given the path', tieFaults(A).join('; ')); put('packages/taker/src/models/b.py', 'X = 1\n'); ok(/no longer names packages\/giver\/data: /.test(tieFaults(A).join()), 'and its first lines name it');
  // each way a script can say it, one after the other in a script of its own: refused, and the path it is refused for
  const one = (f, text, want, ties = [good[0]]) => { put(`packages/taker/src/${f}`, text); list(ties); const E = tieFaults(A); ok(want ? E.length === 1 && E[0].startsWith(`packages/taker/src/${f}:`) && E[0].includes(want) : !E.length, `${f}: ${text.trim().slice(0, 90)}`, E.join('; ') || 'nothing said'); put(`packages/taker/src/${f}`, ''); };
  one('models/c.mjs', "const d = root + '/packages/giver';\n", 'reads packages/giver,'); one('models/c.mjs', "import { x } from '../../../giver';\n", 'reads packages/giver,'); one('models/c.mjs', "const d = path.join(root,\n  'packages',\n  'giver');\n", 'reads packages/giver,');
  one('tables.mjs', "const d = '../../giver/data/a.bin';\n", 'tables.mjs:1 reads packages/giver/data/a.bin'); one('notes/run.sh', '#!/bin/sh\n# packages/giver/data/b.bin\ncat $ROOT/packages/giver/data/a.bin   # and out\n', 'run.sh:3 reads packages/giver/data/a.bin'); one('models/c.py', "p = os.path.join(HERE, '..', '..', '..', 'giver', 'data', 'a.bin')\n", 'reads packages/giver/data/a.bin');
  for (const [f, text] of [['models/c.py', "open(f'../../../{k}/data/a.bin')\n"], ['models/c.py', "p = os.path.join(HERE, '..', '..', '..', k, 'data', 'a.bin')\n"], ['models/c.mjs', 'read(`${root}/packages/${k}/src/sets/data.js`);\n'], ['models/c.mjs', "path.join(root, 'packages', k, 'src');\n"], ['models/c.mjs', "read('packages/' + k + '/data/a.bin');\n"], ['models/c.mjs', "read('../../../' + k + '/data/a.bin');\n"], ['models/c.sh', 'cat packages/$k/data/a.bin\n']]) one(f, text, 'cannot be told');
  one('models/c.mjs', "path.join(root, 'packages', k, 'src');\n", '', [good[0], { file: 'models/c.mjs', from: ['packages'], what: 'every story, one after the other' }]); one('models/c.mjs', "const d = 'packages/giver/data/' + name;\n", 'names only a file in it', [good[0], { file: 'models/c.mjs', from: ['packages/giver/data/a.bin'], what: 'x' }]);
  one('models/c.mjs', "/* as packages/giver/src/sets/data.js\n   and packages/giver/data/a.bin */\n// packages/giver\nconst a = '../../data/a.bin', b = `packages/taker/data/${n}.bin`;\n", ''); one('test-c.mjs', "const d = '../../giver/data/a.bin';\n", ''); one('sets/c.js', "// giver/data/a.bin\nconst d = 'giver/data/a.bin';\n", '');
  // (what all.mjs --check lets through of uses.mjs's words: every one of these lines)
  const pass = /filter\(l => \/(.+?)\/\.test\(l\)\)\.join\('\\n'\) \|\| 'uses\.mjs --check failed'/.exec(read(ROOT, 'tools/engine/all.mjs')); put('packages/taker/src/models/c.py', "open('../../../giver/data/a.bin'); open(f'../../../{k}/data/a.bin')\n"); list([{ file: 'models/gone.mjs', from: ['packages/giver/data'], what: 'x' }, { file: 'models/a.mjs', from: ['packages/giver/data/z.bin'], what: '' }]);
  const E = tieFaults(A); ok(pass && E.length > 5 && E.every(l => new RegExp(pass[1]).test(l)), 'all.mjs --check prints every fault of a tie', E.filter(l => !pass || !new RegExp(pass[1]).test(l)).join('; '));
}
fs.rmSync(TMP, { recursive: true, force: true });      // (this run's own temporary folder)
console.log(`${fails ? fails + ' of ' + checks + ' checks failed' : 'all ' + checks + ' checks passed'}, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(fails ? 1 : 0);
