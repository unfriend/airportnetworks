// What src/shot.mjs (pictures and picture tests) and src/film.mjs (frame by frame) share: the harness's bundle built, the
// app's folder served on a free port, one browser page in software graphics, pictures saved, and the walk that finds where
// what is drawn changes. Nothing here runs by itself.
//   const T = await harness({ w, h, bundle, pkg, out, stdio });   T.pg, T.errs, T.real(), T.open(query), T.sheet(..), T.savePic(url, name), T.end(code)
//   SCAN: the page's side as text: dvSig(z), dvWhat(a, b), dvScan(z0, z1), over dvSet(z), which each tool gives
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
export const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..');

// the harness's bundle, built to src/shots/bundle.js (or to `to`)
export const makeBundle = (to, stdio = 'inherit') => execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--harness', ...(to ? ['--out', to] : [])], { stdio });

export async function harness({ w, h, bundle = null, pkg = null, out, stdio = 'inherit' }) {
  if (bundle) { if (!fs.existsSync(bundle)) { console.log(`no bundle at ${bundle}`); process.exit(1); } }
  else makeBundle(null, stdio);
  const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
  let chromium;
  try { chromium = await (await import(pathToFileURL(path.join(root, 'tools', 'lib', 'browser.mjs')).href)).chromium(); }
  catch (e) { console.log('Playwright not found: set PLAYWRIGHT_MODULE (or link node_modules, CLAUDE.md)'); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(root);
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  // a private bundle: the harness asks for /dive-private-bundle.js, answered from the file
  if (pkg) await pg.route(u => /\/packages\/dive3\/data\/[\w-]+\.bin$/.test(new URL(u).pathname), r => { const f = path.join(path.resolve(pkg), 'data', path.basename(new URL(r.request().url()).pathname)); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); });
  if (bundle) await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.resolve(bundle), 'utf8') }));
  const errs = [];
  pg.on('pageerror', e => errs.push(e.stack || e.message));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  const real = () => errs.filter(e => !/favicon|GL Driver/.test(e));
  const address = q => `${srv.url}packages/dive3/src/harness.html?${q}${bundle ? '&bundle=/dive-private-bundle.js' : ''}`;
  const open = async q => {
    await pg.goto('about:blank'); await pg.goto(address(q));
    try { await pg.waitForFunction('window.__ready === true', null, { timeout: 100000 }); } catch (e) { errs.push('timeout waiting for the first frame: ' + q); return false; }
    for (const e of await pg.evaluate(() => window.__errors)) errs.push(e);
    return true;
  };
  const end = async code => { await b.close(); await srv.close(); process.exit(code); };
  const savePic = (url, name) => { const f = path.join(out, name); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
  // pictures side by side with a line under each, one PNG: tiles [{ url, label, w, h, x, y }] in a sheet W x H
  const sheet = (W, H, tiles) => pg.evaluate(async ([W, H, tiles]) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#15171b'; x.fillRect(0, 0, W, H); x.font = '12px sans-serif'; x.textBaseline = 'bottom';
    for (const t of tiles) { const im = new Image(); im.src = t.url; await im.decode(); x.drawImage(im, t.x, t.y, t.w, t.h); if (t.label) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(t.x, t.y + t.h - 16, x.measureText(t.label).width + 8, 16); x.fillStyle = '#e8ecf2'; x.fillText(t.label, t.x + 4, t.y + t.h - 2); } }
    return c.toDataURL('image/png');
  }, [W, H, tiles]);
  return { srv, b, pg, errs, real, open, end, savePic, sheet };
}

// where what is drawn changes, found without drawing; dvSet(z) puts the fall at z
export const SCAN = String.raw`
  // what is drawn at z: how much each mesh draws (its range times its copies), by its place in the tree
  const dvSig = z => {
    dvSet(z); const m = new Map();
    for (const k of DIVE_CHAIN) {
      const g = GL.sets[k].group; if (!g.visible) continue;
      const walk = (o, p) => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isLine) { const G = o.geometry, all = G.index ? G.index.count : G.attributes.position.count, n = Math.min(G.drawRange.count, all) * (G.isInstancedBufferGeometry ? Math.min(G.instanceCount, 1e7) : 1) * (o.isInstancedMesh ? o.count : 1); if (n) m.set(p + (o.name ? ':' + o.name : ''), n); } o.children.forEach((c, j) => walk(c, p + '.' + j)); };
      walk(g, k);
    }
    return m;
  };
  // which of them came, went or changed by over a tenth
  const dvWhat = (a, b) => { const d = []; for (const [k, n] of a) { const q = b.get(k) || 0; if (!q) d.push('-' + k); else if (Math.abs(q - n) > .1 * n) d.push((q > n ? '>' : '<') + k); } for (const k of b.keys()) if (!a.has(k)) d.push('+' + k); return d; };
  const dvScan = (z0, z1) => {
    const n = Math.max(1, Math.round((z0 - z1) / 0.005)), out = []; let pz = z0, ps = dvSig(z0);
    for (let i = 1; i <= n; i++) {
      const z = z0 - (z0 - z1) * i / n, s = dvSig(z);
      let a = pz, sa = ps, guard = 0;
      while (dvWhat(sa, s).length && guard++ < 12) {   // (several changes in one step: each found in turn)
        let lo = a, hi = z; for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; if (dvWhat(sa, dvSig(m)).length) hi = m; else lo = m; }
        const sb = dvSig(hi); out.push({ za: lo, zb: hi, what: dvWhat(sa, sb).slice(0, 5).join(' ') }); a = hi; sa = sb;
      }
      pz = z; ps = s;
    }
    return out;
  };`;
