// Pictures of one set of this story by itself, in its own light (src/README.md, "Looking at it"): the set harness (tools/engine/harness.html) with
// FX.demo round it. One browser for all the pictures of a run; the set program is written under its own name, so two people
// may look at two sets at once.
// usage: node packages/ovary3d/src/look.mjs <set>[,<set>] [options]
//   --p a:0.5,b:1            params over the set's own defaults; again for another picture
//   --sweep param:from:to:n  n pictures, the param run from one to the other; with --t a:b:n the time instead
//   --cam <view>             a view the set names, or az,el,dist,x,y,z; again for another picture
//   --t <s>                  the time; again for another picture
//   --size 900x600           --cols 4 (the sheet's columns)   --fov 32
//   --lens 0.4               the page's lens, focused on the view's middle, with this aperture (without: as a headset shows it)
//   --ar [rrggbb]            as over a real room of this brightness
//   --labels                 the set's labels too
//   --film                   the sweep as a film's frames: says between which the picture jumps most (mean change a pixel)
//   --out <file.png>         one picture or, for several, one contact sheet (default: the scratch folder's look-<set>.png); --keep: the single ones too
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawnSync, execFileSync } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
if (!process.env.PLAYWRIGHT_MODULE) {
  try { process.env.PLAYWRIGHT_MODULE = pathToFileURL(createRequire(import.meta.url).resolve('playwright')).href; } catch (e) { const f = path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'playwright', 'index.mjs'); if (fs.existsSync(f)) process.env.PLAYWRIGHT_MODULE = pathToFileURL(f).href; }
}
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), key = path.basename(path.join(here, '..'));
const { serve } = await import('../../../tools/lib/serve.mjs'), { launch } = await import('../../../tools/lib/browser.mjs');
const args = process.argv.slice(2), all = n => args.flatMap((a, i) => (a === n ? [args[i + 1]] : [])), one = (n, d) => all(n)[0] ?? d, has = n => args.includes(n);
const set = args[0]; if (!set || set.startsWith('--')) { console.log('usage: node packages/ovary3d/src/look.mjs <set> [--p a:1] [--sweep param:0:1:8] [--cam view] [--t s] [--size WxH] [--lens 0.4] [--ar] [--film] [--out file.png]'); process.exit(1); }
const [W, H] = one('--size', '900x600').split('x').map(Number), prog = path.join(here, 'shots', `look-${set.replace(/,/g, '-')}-${process.pid % 5}.js`);
fs.mkdirSync(path.dirname(prog), { recursive: true });
const r = spawnSync(process.execPath, [path.join(here, 'build.mjs'), '--sets', prog], { cwd: root, encoding: 'utf8' }); if (r.status !== 0) { console.log((r.stdout || '') + (r.stderr || '')); process.exit(1); }
for (const l of (r.stdout || '').split('\n')) if (/^warning/.test(l)) console.log(l);
// the other sets out of the program: a picture of one set is quicker without them, and does not break on a neighbour's file being written
{ let P = fs.readFileSync(prog, 'utf8'); const dir = path.join(here, 'sets'), mine = set.split(',');
  for (const f of fs.readdirSync(dir)) { const k = f.replace(/\.js$/, ''), src = fs.readFileSync(path.join(dir, f), 'utf8').trim(), names = [...src.matchAll(/^SETS\.(\w+) = /gm)].map(m => m[1]); if (names.length && !mine.includes(k) && P.includes(src)) P = P.replace(src, () => names.map(n => `SETS.${n} = K => K.newSet('${n}');`).join('\n')); }
  fs.writeFileSync(prog, P); }
const demo = { lens: has('--lens'), aperture: +one('--lens', 0) || 0, ar: has('--ar') }; if (demo.ar && /^[0-9a-f]{6}$/i.test(one('--ar', ''))) demo.room = parseInt(one('--ar'), 16);
const base = { key, set, program: path.relative(root, prog), build: 'finish', info: '0', labels: has('--labels') ? '1' : '0', fov: one('--fov', '32') }, list = [];
const times = all('--t').length ? all('--t') : ['0'], ps = all('--p').length ? all('--p') : [''], cams = all('--cam').length ? all('--cam') : [''], sw = one('--sweep') && one('--sweep').split(':');
const steps = sw ? Array.from({ length: +sw[3] || 6 }, (e, i) => +sw[1] + (+sw[2] - +sw[1]) * i / Math.max(1, (+sw[3] || 6) - 1)) : [null];
for (const t0 of times) for (const p of ps) for (const cam of cams) for (const s of steps) { let P = p, t = t0; if (s !== null) { if (sw[0] === 't') t = s; else P = [p, `${sw[0]}:${s.toFixed(5)}`].filter(Boolean).join(','); } list.push({ p: P, cam, t }); }
const srv = await serve(root), b = await launch('soft'), tmp = fs.mkdtempSync(path.join(process.env.OVARY3D_OUT || os.tmpdir(), 'look-')), files = [], errs = new Set();
const n = Math.min(3, list.length); let next = 0, first = true;
await Promise.all(Array.from({ length: n }, async () => {
  const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); pg.on('pageerror', e => errs.add(e.stack || e.message)); pg.on('console', m => { if (m.type() === 'error') errs.add(m.text().slice(0, 1500)); });
  for (;;) {
    const i = next++; if (i >= list.length) break; const L = list[i], c = L.cam && /^-?[\d.]+,/.test(L.cam) ? L.cam.split(',').map(Number) : null, q = new URLSearchParams({ ...base, t: String(L.t), call: `peek('FX').demo(GL, ${JSON.stringify({ ...demo, at: c ? c.slice(3, 6) : [0, 0, 0] })})` }); if (L.p) q.set('p', L.p); if (L.cam) q.set('cam', L.cam);
    await pg.goto('about:blank'); await pg.goto(`${srv.url}tools/engine/harness.html?${q}`);
    try { await pg.waitForFunction('window.__ready === true', null, { timeout: 180000 }); } catch (e) { errs.add('no picture within 180 s: ' + JSON.stringify(L)); continue; }
    const [st, pe] = await pg.evaluate(() => [window.__stats, window.__errors]); for (const e of pe) errs.add(e); if (!st) continue;
    const f = path.join(tmp, String(i).padStart(3, '0') + '.png'); await pg.screenshot({ path: f }); files[i] = f;
    if (first) { first = false; console.log(`built in ${Math.round(st.buildMs)} ms, ${st.calls} draws, ${st.tris} triangles; params ${JSON.stringify(st.drawn || st.params)}; views ${JSON.stringify(st.cams)}`); }
  }
}));
await b.close(); await srv.close();
const F = files.filter(Boolean), out = path.resolve(one('--out', path.join(process.env.OVARY3D_OUT || os.tmpdir(), `look-${set.replace(/,/g, '-')}.png`))); fs.mkdirSync(path.dirname(out), { recursive: true });
if (F.length === 1) fs.copyFileSync(F[0], out);
else if (F.length) { const cols = +one('--cols', F.length <= 4 ? 2 : F.length <= 9 ? 3 : 4); execFileSync('montage', [...F.flatMap((f, i) => ['-label', [list[i].cam, list[i].p.slice(-46), list[i].t !== '0' ? 't ' + (+list[i].t).toFixed(2) : ''].filter(Boolean).join('  ').replace(/%/g, '%%') || '-', f]), '-tile', `${cols}x`, '-geometry', `${Math.min(W, Math.round(1800 / cols))}x+4+4`, '-background', '#15171c', '-fill', '#c8ccd4', '-pointsize', '13', out]); }
if (has('--film')) {
  const px = F.map(f => execFileSync('convert', [f, '-resize', '320x', '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 28 })), d = px.slice(1).map((p, i) => { let s = 0, top = 0; for (let k = 0; k < p.length; k++) { const e = Math.abs(p[k] - px[i][k]); s += e; if (e > top) top = e; } return [s / p.length, top]; }), mean = d.reduce((s, x) => s + x[0], 0) / d.length;
  console.log('change a step (mean, most):', d.map((x, i) => `${i}>${i + 1}: ${x[0].toFixed(2)}, ${x[1]}${x[0] > 2.5 * mean && x[0] > .4 ? '  <-- a jump' : ''}`).join('\n  '));
}
if (has('--keep')) console.log('single pictures in ' + tmp);
console.log(out); if (errs.size) { console.log('ERRORS\n' + [...errs].join('\n').slice(0, 4000)); process.exit(1); }
process.exit(0);
