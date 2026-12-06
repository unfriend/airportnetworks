// Pictures of one set of any built story, drawn by itself (slice P1-4): the story's build writes its set program (the kit,
// the head's parts, every set and its data as the build gives them, the parts of the engine the sets name: --sets,
// tools/engine/story.mjs setProgram), this serves the app's folder and opens tools/engine/harness.html in headless
// Chromium with software graphics, once a picture.
// usage: node tools/engine/shot.mjs <key> <set>[,<set>...] [options]     (from anywhere; the app's folder is found from here)
//        node tools/engine/shot.mjs <key> --list                          (the story's sets)
//   --t <s>[,<s>...]          story time in seconds (0); several: a picture each
//   --cam <view>[|<view>...]  a view the set names (its cam.default unless given) or six numbers az,el,dist,tx,ty,tz;
//                             several, split by |: a picture each (with several times too: every time at every view)
//   --params '<json>'         params over the sets' defaults; --p name:value,... the same, short
//   --size <W>x<H>            the picture (640x400)
//   --out <file.png>          where (packages/<key>/src/shots/<set>.png, which git ignores); several pictures: -1, -2 ...
//                             before .png
//   --build finish|slices|none   the set's finish() at once (the default, as the story harnesses), the engine's slices
//                             within the build budget, or neither (tools/engine/harness.html says which does what)
//   --fov <deg> --near <m> --far <m>   the camera (32, 0.01, 200)
//   --sim <s>                 run the sets s seconds first, in steps of 1/60 s (a live simulation; the same picture each run)
//   --anim <s>                run in real time for s seconds before the picture (a live simulation, as it plays)
//   --call '<code>'           run once before the first frame, with set (the first), sets, S, K and peek in scope
//   --see cam|<x,y,z>         where a live simulation is told the viewer is, every frame (its see(head, hands))
//   --no-labels --no-info --bg <rrggbb>
//   --no-build                take the set program already written (packages/<key>/src/shots/set-program.js)
//   --port <n>                the server's port (a free one by default)
// Prints each picture's file and its numbers (build ms, draws, triangles, points, lines, the sets' params and views), then
// the page's errors; exits 1 on any error. Playwright with Chromium: PLAYWRIGHT_MODULE, CHROMIUM_PATH as the smoke test.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { serve, portArg } from '../lib/serve.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
const args = process.argv.slice(2), fail = m => { console.log(m); process.exit(1); };
const opt = n => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : null; }, flag = n => args.includes(n);
const VALUED = ['--t', '--cam', '--params', '--p', '--size', '--out', '--build', '--fov', '--near', '--far', '--anim', '--sim', '--call', '--see', '--bg', '--port'];
const pos = args.filter((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]));
const [key, sets] = pos;
if (!key || (!sets && !flag('--list'))) fail('usage: node tools/engine/shot.mjs <key> <set>[,<set>...] [--t s] [--cam view] [--params json] [--size WxH] [--out file.png] (or <key> --list)');
const src = path.join(root, 'packages', key, 'src');
if (!fs.existsSync(path.join(src, 'build.mjs'))) fail(`packages/${key}/src/build.mjs not found: the harness draws a built story's sets`);
const prog = path.join(src, 'shots', 'set-program.js');
if (!flag('--no-build')) {
  const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--sets', prog], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0 || !fs.existsSync(prog)) fail(`the build could not write the set program:\n${(r.stdout || '') + (r.stderr || '')}`);
  console.log((r.stdout || '').trim().split('\n').pop());
} else if (!fs.existsSync(prog)) fail(`no set program: run node packages/${key}/src/build.mjs --sets (or leave out --no-build)`);
const [W, H] = (opt('--size') || '640x400').split('x').map(Number);
if (!(W > 0 && H > 0)) fail('--size is <width>x<height>, as 640x400');
const build = opt('--build') || 'finish';
if (!['finish', 'slices', 'none'].includes(build)) fail('--build is finish, slices or none');
if (opt('--params')) try { JSON.parse(opt('--params')); } catch (e) { fail(`--params is not JSON: ${e.message}`); }
// the addresses: every time at every view
const times = (opt('--t') || '0').split(','), cams = opt('--cam') ? opt('--cam').split('|') : [null];
const base = new URLSearchParams({ key });
if (sets) base.set('set', sets);
for (const [o, q] of [['--p', 'p'], ['--params', 'params'], ['--fov', 'fov'], ['--near', 'near'], ['--far', 'far'], ['--sim', 'sim'], ['--call', 'call'], ['--see', 'see'], ['--bg', 'bg']]) if (opt(o) !== null) base.set(q, opt(o));
base.set('build', build);
if (opt('--anim')) base.set('anim', '1');
if (flag('--no-labels')) base.set('labels', '0');
if (flag('--no-info')) base.set('info', '0');
const shots = flag('--list') ? [new URLSearchParams({ key })] : times.flatMap(t => cams.map(c => { const q = new URLSearchParams(base); q.set('t', t); if (c) q.set('cam', c); return q; }));
const outOf = k => {
  const o = opt('--out') || path.join(src, 'shots', `${sets.split(',').join('+')}.png`);
  return shots.length > 1 ? o.replace(/(\.png)?$/i, `-${k + 1}.png`) : o;
};
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const srv = await serve(root, { port: portArg(args) || 0 });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  pg.on('pageerror', e => errs.push(e.stack || e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); else if (m.type() === 'warning' && !/GPU stall due to ReadPixels/.test(m.text())) console.log('warning: ' + m.text()); });
  for (let k = 0; k < shots.length; k++) {
    await pg.goto('about:blank');
    await pg.goto(`${srv.url}tools/engine/harness.html?${shots[k]}`);
    try { await pg.waitForFunction('window.__ready === true', null, { timeout: 180000 }); } catch (e) { errs.push(`no picture within 180 s: ${shots[k]}`); continue; }
    if (opt('--anim')) await pg.waitForTimeout(1000 * +opt('--anim'));
    const [list, st, pe] = await pg.evaluate(() => [window.__list, window.__stats, window.__errors]);
    errs.push(...pe);
    if (flag('--list')) { console.log(list ? list.map(s => s.set + (s.prep ? ' (prep)' : '')).join('\n') : '(no list)'); break; }
    if (!st) continue;
    const f = path.resolve(outOf(k));
    fs.mkdirSync(path.dirname(f), { recursive: true });
    await pg.screenshot({ path: f });
    const { params, cams: views, ...num } = st;
    const rel = path.relative(process.cwd(), f);
    console.log(rel.startsWith('..') ? f : rel, JSON.stringify(num));
    if (k === 0) console.log('params', JSON.stringify(params), 'views', JSON.stringify(views));
  }
} finally {
  await b.close();
  await srv.close();
}
console.log('errors:', JSON.stringify(errs));
process.exit(errs.length ? 1 : 0);
