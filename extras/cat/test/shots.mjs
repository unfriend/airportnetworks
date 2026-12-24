// Pictures of the cat on its own (view.html): film strips and close looks. node extras/cat/test/shots.mjs <out.png> <plan.json>
// plan: { w, h, cols, shells, a2c, bg, floor, cam: {...}, start: "js", frames: [{ t: seconds on, js: "...", cam: {...} }] }
import { chromium } from 'playwright';
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'), [out, planF] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.bin': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(b); } }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const plans = JSON.parse(fs.readFileSync(planF, 'utf8')), list = Array.isArray(plans) ? plans : [plans];
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ok = true;
await Promise.all(list.map(async (P, n) => {
  const w = P.w || 480, h = P.h || 360, pg = await br.newPage({ viewport: { width: w, height: h } });
  pg.on('pageerror', e => { ok = false; console.log('page error', e.stack || e.message); }); pg.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1500)); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/extras/cat/test/view.html?w=${w}&h=${h}&bg=${encodeURIComponent(P.bg || '#8d8f92')}&floor=${encodeURIComponent(P.floor || '#a39c92')}`);
  await pg.evaluate(o => VIEW.start(o), { shells: P.shells, a2c: P.a2c });
  if (P.cam) await pg.evaluate(c => Object.assign(VIEW.cam, c), P.cam);
  const cols = P.cols || 4, rows = Math.ceil(P.frames.length / cols);
  const url = await pg.evaluate(async ([P, cols, rows, w, h]) => {
    const c = document.createElement('canvas'); c.width = cols * w; c.height = rows * h; const x = c.getContext('2d'); let drive = null;
    let sd = (P.seed || 1) * 7919 + 1; Math.random = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; if (P.start) { drive = new Function('b', 'now', 'CAT', P.start); }
    for (let i = 0; i < P.frames.length; i++) {
      const F = P.frames[i]; if (F.cam) Object.assign(VIEW.cam, F.cam); if (F.js) { const f = new Function('b', 'V', 'CAT', F.js); f(VIEW.b, VIEW, CAT); }
      VIEW.sim(F.t || 0, drive ? (b, t) => drive(b, t, CAT) : null); VIEW.draw(); x.drawImage(document.querySelector('canvas'), (i % cols) * w, Math.floor(i / cols) * h);
      if (F.label) { x.font = '14px sans-serif'; x.fillStyle = '#fff'; x.fillText(F.label + (VIEW.dev ? ' ' + VIEW.said1() : VIEW.n ? ' ' + VIEW.n.k + VIEW.n.step + ' ' + VIEW.b.pose + (VIEW.b.act ? '/' + VIEW.b.act.k : '') : ''), (i % cols) * w + 6, Math.floor(i / cols) * h + 16); }
    }
    return c.toDataURL('image/png');
  }, [P, cols, rows, w, h]);
  fs.writeFileSync(list.length > 1 ? out.replace(/(\.\w+)$/, n + '$1') : out, Buffer.from(url.split(',')[1], 'base64')); await pg.close();
}));
await br.close(); srv.close(); process.exit(ok ? 0 : 1);
