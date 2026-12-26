// Pictures of one set of any built story, drawn by itself (slice P1-4): the story's build writes its set program (the kit,
// the head's parts, every set and its data as the build gives them, the parts of the engine the sets name: --sets,
// tools/engine/story.mjs setProgram), this serves the app's folder and opens tools/engine/harness.html in headless
// Chromium with software graphics, once a picture.
// usage: node tools/engine/shot.mjs <key> <set>[,<set>...] [options]     (from anywhere; the app's folder is found from here)
//        node tools/engine/shot.mjs <key> --list                          (the story's sets, read from its build: nothing
//                                                                          written, no browser)
//   --t <s>[,<s>...]          story time in seconds (0); several (or --t again): a picture each
//   --cam <view>              a view the set names (its cam.default unless given) or six numbers az,el,dist,tx,ty,tz;
//                             several: --cam again, or 'top|low' quoted (the shell reads a bare | as a pipe); a picture
//                             each (with several times too: every time at every view)
//   --params '<json>'         params over the sets' defaults; --p name:value,... the same, short (numbers only; --p again: a
//                             picture each); a name that no set declares and none reads is an error
//   --sweep <param>:<from>:<to>:<n>   n pictures, the param run from one to the other (t for the param: the time)
//   --size <W>x<H>            the picture (640x400)
//   --out <file.png>          where (packages/<key>/src/shots/<set>.png, which git ignores; several sets: <a>+<b>.png; every
//                             run writes the same file again); several pictures: -1, -2 ... before .png, and all of them on
//                             one contact sheet, -sheet.jpg (--cols: how many across)
//   --film                    of several: how much each differs from the one before, and where the picture jumps
//   --ar --room <rrggbb> --lens <aperture> --unlit   a story with the film layer's light (FX.demo, tools/engine/SPEC.md) is
//                             drawn in it, with its backdrop and its moods, as a headset shows it in the dark; over a real
//                             room (of this brightness); through the page's lens, focused on the view's middle (0.4); not at
//                             all, the materials bare
//   --jobs <n>                pages side by side (3; one with --anim)
//   --build finish|slices|none   the set's finish() at once (the default, as the story harnesses), the engine's slices
//                             within the build budget, or neither (tools/engine/harness.html says which does what)
//   --fov <deg> --near <m> --far <m>   the camera (32, 0.01, 200)
//   --sim <s>                 run the sets s seconds first, in steps of 1/60 s (a live simulation; the same picture each run)
//   --anim <s>                the time runs on in real time from --t, and the picture is taken s seconds after the page is
//                             ready (a live simulation as it plays; not the same picture each run)
//   --call '<code>'           run once before the first frame, with set (the first), sets, S, K and peek in scope
//   --see cam|<x,y,z>         where a live simulation is told the viewer is, every frame (its see(head, hands))
//   --no-labels --no-info --bg <rrggbb>
//   --no-build                take the set program already written (packages/<key>/src/shots/set-program.js)
//   --port <n>                the server's port (a free one by default)
//   --three <rev>             three.js stage 1: the harness on that copy (128; the page's ?three=, tools/three/pick.js;
//                             187, the default since the flip)
// Prints the build's line (and its warning, where the sets name a name the program leaves out), each picture's file and
// its numbers (build ms, draws, triangles, points, lines, the sets' params as drawn and their views), the page's notes, then its errors;
// exits 1 on any error. Playwright with Chromium: PLAYWRIGHT_MODULE, CHROMIUM_PATH as the smoke test.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { serve, portArg } from '../lib/serve.mjs';
import { sheet, steps } from '../lib/sheet.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
process.stdout.on('error', e => { if (e.code === 'EPIPE') process.exit(1); throw e; });   // (the output piped to a command that ended)
const args = process.argv.slice(2), fail = m => { console.log(m); process.exit(1); };
const VALUED = ['--t', '--cam', '--params', '--p', '--size', '--out', '--build', '--fov', '--near', '--far', '--anim', '--sim', '--call', '--see', '--bg', '--port', '--three', '--sweep', '--cols', '--room', '--lens', '--jobs'];
const FLAGS = ['--list', '--no-labels', '--no-info', '--no-build', '--film', '--ar', '--unlit'];
// every value a switch is given (--cam top --cam low), and its first
const opts = n => args.flatMap((a, i) => (a === n && i + 1 < args.length ? [args[i + 1]] : [])), opt = n => opts(n)[0] ?? null, flag = n => args.includes(n);
for (const [i, a] of args.entries()) {
  if (VALUED.includes(args[i - 1])) continue;   // (a switch's value)
  if (a.startsWith('--') && !VALUED.includes(a) && !FLAGS.includes(a)) fail(`no switch ${a} (the switches: ${[...VALUED, ...FLAGS].join(' ')})`);
  if (VALUED.includes(a) && i + 1 >= args.length) fail(`${a} needs a value`);
}
const pos = args.filter((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]));
const [key, sets] = pos;
if (!key || (!sets && !flag('--list'))) fail('usage: node tools/engine/shot.mjs <key> <set>[,<set>...] [--t s] [--cam view] [--params json] [--sweep param:0:1:8] [--size WxH] [--out file.png] (or <key> --list)');
if (pos.length > 2) fail(`unexpected ${pos.slice(2).join(' ')}: several sets go in one word (ring,path), several views as --cam top --cam low (or quoted: --cam 'top|low')`);
if (!/^[a-z][a-z0-9-]{1,30}$/.test(key)) fail(`${key} is not a story's key`);
const src = path.join(root, 'packages', key, 'src');
if (!fs.existsSync(path.join(src, 'build.mjs'))) fail(`packages/${key}/src/build.mjs not found: the harness draws a built story's sets`);
if (flag('--list')) {   // the story's sets, as its build gives them (nothing written)
  const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--sets', '--list'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) fail(`the build could not list the sets:\n${(r.stdout || '') + (r.stderr || '')}`);
  process.stdout.write(r.stdout.split('\n').filter(l => !/^wrote /.test(l)).join('\n'));   // (pass's build says it wrote its gen/)
  process.exit(0);
}
// the numbers, checked before anything is built
const finite = (n, v, ok = () => true, say = 'a number') => { if (v !== null && !(v.trim() !== '' && Number.isFinite(+v) && ok(+v))) fail(`${n} ${v}: not ${say}`); };
for (const t of opts('--t').flatMap(v => v.split(','))) finite('--t', t);
finite('--fov', opt('--fov'), x => x > 0 && x < 180, 'a field of view in degrees (above 0, below 180)');
finite('--near', opt('--near'), x => x > 0, 'a distance above 0');
finite('--far', opt('--far'), x => x > (opt('--near') !== null ? +opt('--near') : 0.01), 'a distance beyond --near');
finite('--sim', opt('--sim'), x => x >= 0, 'seconds (0 or more)');
finite('--anim', opt('--anim'), x => x >= 0, 'seconds (0 or more)');
if (opt('--port') !== null && portArg(args) === null) fail(`--port ${opt('--port')}: not a port number`);
for (const kv of opts('--p').flatMap(v => v.split(',')).filter(Boolean)) {
  const m = /^([^:]+):(.*)$/.exec(kv);
  if (!m) fail(`--p ${kv}: give name:value`);
  if (!(m[2].trim() !== '' && Number.isFinite(+m[2]))) fail(`--p ${kv}: ${m[2]} is not a number (other values go in --params as JSON)`);
}
if (opt('--params') !== null) {
  let P;
  try { P = JSON.parse(opt('--params')); } catch (e) { fail(`--params is not JSON: ${e.message}`); }
  if (!P || typeof P !== 'object' || Array.isArray(P)) fail('--params is a JSON object of params, as \'{"ring_rw":0.05}\'');
}
const sw = opt('--sweep') === null ? null : /^([^:]+):([^:]+):([^:]+):(\d+)$/.exec(opt('--sweep'));
if (opt('--sweep') !== null && !(sw && Number.isFinite(+sw[2]) && Number.isFinite(+sw[3]) && +sw[4] > 1)) fail(`--sweep ${opt('--sweep')}: give it as param:from:to:n (two pictures or more), as snap:0:1:8, or t:0:6:8 for the time`);
finite('--lens', opt('--lens'), x => x > 0, 'an aperture above 0'); finite('--cols', opt('--cols'), x => Number.isInteger(x) && x > 0, 'a whole number'); finite('--jobs', opt('--jobs'), x => Number.isInteger(x) && x > 0, 'a whole number');
if (opt('--room') !== null && !/^[0-9a-f]{6}$/i.test(opt('--room'))) fail(`--room ${opt('--room')}: a colour as six hex digits, as 9a958c`);
if (flag('--unlit') && (flag('--ar') || opt('--room') !== null || opt('--lens') !== null)) fail('--unlit draws without the light that --ar, --room and --lens belong to');
if (opt('--see') !== null && opt('--see') !== 'cam' && !/^-?[\d.]+(e-?\d+)?,-?[\d.]+(e-?\d+)?,-?[\d.]+(e-?\d+)?$/i.test(opt('--see'))) fail(`--see ${opt('--see')}: cam, or three numbers x,y,z`);
if (opt('--bg') !== null && !/^[0-9a-f]{6}$/i.test(opt('--bg'))) fail(`--bg ${opt('--bg')}: a colour as six hex digits, as 040912`);
if (opt('--three') !== null && !['128', '187'].includes(opt('--three'))) fail(`--three ${opt('--three')}: a three.js copy, 128 or 187`);
const [W, H] = (opt('--size') || '640x400').split('x').map(Number);
if (!(Number.isInteger(W) && Number.isInteger(H) && W > 0 && H > 0)) fail('--size is <width>x<height>, as 640x400');
const build = opt('--build') || 'finish';
if (!['finish', 'slices', 'none'].includes(build)) fail('--build is finish, slices or none');
const prog = path.join(src, 'shots', 'set-program.js');
if (!flag('--no-build')) {
  const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--sets', prog], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0 || !fs.existsSync(prog)) fail(`the build could not write the set program:\n${(r.stdout || '') + (r.stderr || '')}`);
  for (const l of (r.stdout || '').trim().split('\n')) if (/^(wrote|warning|note)/.test(l)) console.log(l);
} else if (!fs.existsSync(prog)) fail(`no set program: run node packages/${key}/src/build.mjs --sets (or leave out --no-build)`);
// the addresses: every time at every view, with every --p, at every step of the sweep
const times = opts('--t').length ? opts('--t').flatMap(v => v.split(',')) : ['0'], cams = opts('--cam').length ? opts('--cam').flatMap(v => v.split('|')) : [null], ps = opts('--p').length ? opts('--p') : [''];
const sweep = sw ? Array.from({ length: +sw[4] }, (_, i) => +sw[2] + (+sw[3] - +sw[2]) * i / (+sw[4] - 1)) : [null];
const base = new URLSearchParams({ key, set: sets });
for (const [o, q] of [['--params', 'params'], ['--fov', 'fov'], ['--near', 'near'], ['--far', 'far'], ['--sim', 'sim'], ['--see', 'see'], ['--bg', 'bg']]) if (opt(o) !== null) base.set(q, opt(o));
if (opt('--three') === '128') base.set('three', '128');   // (tools/three/pick.js: r128, three-r128.min.js, and three-compat.js)
base.set('build', build);
if (opt('--anim')) base.set('anim', '1');
if (flag('--no-labels')) base.set('labels', '0');
if (flag('--no-info')) base.set('info', '0');
// (a film story's own light round every frame it draws, focused on the view's middle; asked for in a story that has none, it says so)
const asked = flag('--ar') || opt('--room') !== null || opt('--lens') !== null, light = { lens: opt('--lens') !== null, aperture: +opt('--lens') || 0, ar: flag('--ar') || opt('--room') !== null, ...(opt('--room') !== null ? { room: parseInt(opt('--room'), 16) } : {}) };
const lit = c => (flag('--unlit') ? '' : `{ const F = (() => { try { return peek('FX'); } catch (e) { return null; } })(); if (F && F.demo) F.demo(GL, ${JSON.stringify({ ...light, at: c && /^-?[\d.]+,/.test(c) ? c.split(',').map(Number).slice(3, 6) : [0, 0, 0] })}); else if (${asked}) throw new Error('no light of the film layer in this story (FX.demo): --ar, --room and --lens are its'); }\n`);
const shots = times.flatMap(t0 => ps.flatMap(p0 => cams.flatMap(c => sweep.map(x => {
  const q = new URLSearchParams(base), t = x !== null && sw[1] === 't' ? String(+x.toFixed(5)) : t0, p = x !== null && sw[1] !== 't' ? [p0, `${sw[1]}:${+x.toFixed(5)}`].filter(Boolean).join(',') : p0, call = lit(c) + (opt('--call') || '');
  q.set('t', t); if (p) q.set('p', p); if (c) q.set('cam', c); if (call) q.set('call', call); q.label = [cams.length > 1 && c, (ps.length > 1 || p !== p0) && p.slice(-46), (times.length > 1 || t !== t0) && `${+(+t).toFixed(2)} s`].filter(Boolean).join('  '); return q;
}))));
const outOf = k => {
  const o = opt('--out') || path.join(src, 'shots', `${sets.split(',').join('+')}.png`);
  return shots.length > 1 ? o.replace(/(\.png)?$/i, `-${k + 1}.png`) : o;
};
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const shown = f => { const rel = path.relative(process.cwd(), f); return rel.startsWith('..') ? f : rel; };
const srv = await serve(root, { port: portArg(args) || 0 });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], notes = new Set(), said = [], files = [], warned = new Set(); let next = 0, told = 0;
const tell = () => { for (; said[told]; told++) for (const l of said[told]) console.log(l); };   // (in the pictures' order, whichever page was first)
try {
  await Promise.all(Array.from({ length: Math.min(shots.length, opt('--anim') ? 1 : +opt('--jobs') || 3) }, async () => {
    const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    pg.on('pageerror', e => { const t = e.stack || e.message; if (!errs.includes(t)) errs.push(t); });
    pg.on('console', m => { const t = m.text(); if (m.type() === 'error') { if (!errs.includes('console: ' + t)) errs.push('console: ' + t); } else if (m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(t) && !warned.has(t)) { warned.add(t); console.log('warning: ' + t); } });
    while (next < shots.length) {
      const k = next++, L = [];
      await pg.goto('about:blank');
      await pg.goto(`${srv.url}tools/engine/harness.html?${shots[k]}`);
      try { await pg.waitForFunction('window.__ready === true', null, { timeout: 180000 }); } catch (e) { errs.push(`no picture within 180 s: ${shots[k]}`); said[k] = L; tell(); continue; }
      if (opt('--anim')) await pg.waitForTimeout(1000 * +opt('--anim'));
      const [st, pe, pn] = await pg.evaluate(() => [window.__stats, window.__errors, window.__notes || []]);
      for (const e of pe) if (!errs.includes(e)) errs.push(e);
      for (const n of pn) notes.add(n);
      if (st) {
        const f = path.resolve(outOf(k));
        fs.mkdirSync(path.dirname(f), { recursive: true });
        await pg.screenshot({ path: f }); files[k] = f;
        const { params, cams: views, drawn, ...num } = st;
        L.push(`${shown(f)} ${JSON.stringify(num)}`);
        // (the params as drawn, --p and --params over the sets' defaults: F1, 8 December 2026; a harness of before, its defaults)
        if (k === 0) L.push(`params ${JSON.stringify(drawn || params)} views ${JSON.stringify(views)}`);
        if (k === 0 && opt('--three') !== null) L.push('three.js r' + await pg.evaluate(() => THREE.REVISION + (THREE.COMPAT ? ' with three-compat.js' : '')));
      }
      said[k] = L; tell();
    }
  }));
  const F = files.map((file, k) => ({ file, label: shots[k].label })).filter(x => x.file);
  if (F.length > 1) {
    const cols = Math.min(F.length, +opt('--cols') || (F.length <= 4 ? 2 : F.length <= 9 ? 3 : 4));
    console.log(shown(await sheet(b, F, path.resolve((opt('--out') || outOf(0).replace(/-1\.png$/, '')).replace(/\.png$/i, '') + '-sheet.jpg'), cols, Math.min(W, Math.round(1800 / cols)))));
    if (flag('--film')) { const d = await steps(b, F.map(x => x.file)), mean = d.reduce((a, x) => a + x.mean, 0) / d.length; console.log('change a step (mean, most):\n' + d.map((x, i) => `  ${i + 1}>${i + 2}: ${x.mean.toFixed(2)}, ${x.most}${x.mean > 2.5 * mean && x.mean > .4 ? '  <-- a jump' : ''}`).join('\n')); }
  }
} finally {
  await b.close();
  await srv.close();
}
for (const n of notes) console.log('note: ' + n);
console.log('errors:', JSON.stringify(errs));
process.exit(errs.length ? 1 : 0);
