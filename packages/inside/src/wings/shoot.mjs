// Pictures of the outer wings, from the driver page (outside.html): one browser, one page, software graphics.
//   node packages/inside/src/wings/shoot.mjs --out <folder> --name g --z 7.2,6.5,6.2 [--xr] [--size 1280x800] [--only vienna|globe] [--o '{"look":"eye"}'] [--jpg] [--sheet 3] [--lg page] [--keep] [--js <file>]
//   --list <file>: a JSON list of [name, Z, options] instead of --z, each with its own options (and, with --sheet, one sheet of them all)
//   --keep: do not build the wings again; --js: a file whose text is run on the page once it stands (an experiment); --o: put()'s options, JSON
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bundle } from './bundle.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..', '..'), A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, has = n => A.includes('--' + n);
const out = opt('out', path.join(here, '..', 'shots')), name = opt('name', 'o'), [w, h] = opt('size', '1280x800').split('x').map(Number), zs = opt('z', '7.2').split(',').map(Number), O = JSON.parse(opt('o', '{}')), jpg = has('jpg'), cols = +opt('sheet', 0);
if (has('xr')) O.xr = true;
if (!has('keep')) await bundle();
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href), chromium = await (await import(pathToFileURL(path.join(root, 'tools', 'lib', 'browser.mjs')).href)).chromium();
fs.mkdirSync(out, { recursive: true });
const srv = await serve(root), b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|GL Driver|GPU stall/.test(m.text())) errs.push(m.text().slice(0, 900)); });
const T0 = Date.now(); await pg.goto(`${srv.url}packages/inside/src/wings/outside.html?${opt('only') ? 'only=' + opt('only') + '&' : ''}${opt('lg') ? 'lgq=' + opt('lg') + '&' : ''}${opt('q', '')}`);
try { await pg.waitForFunction('window.__ready === true', null, { timeout: +opt('wait', 150) * 1000 }); } catch (e) { console.log('the page did not stand', errs.join('\n'), await pg.evaluate(() => JSON.stringify([window.__errors, window.__at]))); await b.close(); await srv.close(); process.exit(1); } if (opt('js')) console.log(await pg.evaluate(() => (window.__dbg ? window.__dbg() : '')));
errs.push(...await pg.evaluate(() => window.__errors)); if (errs.length) console.log(errs.splice(0).join('\n')); console.log(`stood after ${((Date.now() - T0) / 1000).toFixed(1)} s`);
if (opt('js')) { await pg.evaluate(fs.readFileSync(opt('js'), 'utf8')); await pg.waitForFunction('!window.HALL || window.HALL.ready !== false', null, { timeout: 120000 }); }
const list = opt('list') ? JSON.parse(fs.readFileSync(opt('list'), 'utf8')) : zs.map(z => ['', z, {}]);
const pics = []; for (const [as, z, own] of list) {
  const s = await pg.evaluate(([z, o]) => window.__shot(z, o), [z, Object.assign({}, O, own)]), url = await pg.evaluate(([t]) => window.__pic(t, .9), [jpg || cols ? 'image/jpeg' : 'image/png']); console.log(`Z ${z}: ${s.calls} draws, ${s.tris} triangles ${s.points ? s.points + ' points ' : ''}${s.vienna ? JSON.stringify(s.vienna) : ''}`);
  if (cols) pics.push([as ? as + ' ' + z : z, url]); else fs.writeFileSync(path.join(out, `${name}-${as ? as + '-' : ''}${z.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}.${jpg ? 'jpg' : 'png'}`), Buffer.from(url.split(',')[1], 'base64'));
}
if (cols) { const url = await pg.evaluate(async ([pics, cols, w, h, sc]) => { const c = document.createElement('canvas'), n = Math.ceil(pics.length / cols), W = Math.round(w * sc), H = Math.round(h * sc); c.width = W * cols; c.height = H * n; const x = c.getContext('2d'); x.font = '13px sans-serif'; for (const [i, [z, u]] of pics.entries()) { const m = new Image(); m.src = u; await m.decode(); const X = W * (i % cols), Y = H * Math.floor(i / cols); x.drawImage(m, X, Y, W, H); x.fillStyle = '#000a'; x.fillRect(X, Y, 62, 18); x.fillStyle = '#fff'; x.fillText('Z ' + z, X + 4, Y + 13); } return c.toDataURL('image/jpeg', .88); }, [pics, cols, w, h, +opt('scale', 1)]); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); }
if (opt('js')) console.log(await pg.evaluate(() => (window.__dbg ? window.__dbg() : '')));
errs.push(...await pg.evaluate(() => window.__errors)); if (errs.length) console.log([...new Set(errs)].slice(0, 12).join('\n'));
await b.close(); await srv.close();
