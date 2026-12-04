// a material made after a text switch is on: does it take the switch after the next build step?
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [root, bundle] = process.argv.slice(2);
const { serve } = await import(pathToFileURL(path.join(root, 'tools', 'lib', 'serve.mjs')).href);
const pw = await import('/opt/node22/lib/node_modules/playwright/index.js'); const chromium = pw.chromium || pw.default.chromium;
const srv = await serve(root);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 320, height: 240 } });
await pg.route(u => new URL(u).pathname === '/dive-private-bundle.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(bundle, 'utf8') }));
await pg.goto(`${srv.url}packages/dive/src/harness.html?z=-3.2&t=126&noscale&nofocus&xr&sur&bundle=/dive-private-bundle.js`);
await pg.waitForFunction('window.__ready === true', null, { timeout: 300000 });
console.log(JSON.stringify(await pg.evaluate(() => {
  const line = DIVE.sets.lobule.mats.map(m => m.fragmentShader).join('').match(/float vis = smoothstep\([0-9.]+, [0-9.]+, 2\.0 \* DL_MA \* pxum\);/)[0];
  window.HOST = { bench: { ab: (n, d) => (n === 'dive.mitoin' ? 7 : d) } };
  diveDx();   // the switch turns on: every material built so far takes it
  const m = new THREE.ShaderMaterial({ vertexShader: 'void main(){}', fragmentShader: 'void main(){ ' + line + ' }' });
  DIVE.sets.lobule.mats.push(m);
  diveDx(); const before = m.fragmentShader.indexOf('7.00') >= 0;   // no build step yet: not found
  DIVE.sets.__t = {}; diveBuild(K, '__t'); delete DIVE.sets.__t;      // a build step (a set without build: returns false)
  diveDx(); const after = m.fragmentShader.indexOf('7.00') >= 0;
  window.HOST = { bench: { ab: (n, d) => d } }; diveDx(); const back = m.fragmentShader.indexOf('7.00') < 0 && m.fragmentShader.indexOf(line) >= 0;
  return { line, before, after, back, on: DIVE_DX.on };
})));
await b.close(); srv.close();
