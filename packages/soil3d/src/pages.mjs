// The built story in the app's own page, for pictures (src/shot.mjs) and films (src/film.mjs): a server on a free port, one browser,
// pages that stand still until they are told to draw. Works from a fresh clone with Playwright installed (tools/lib/browser.mjs:
// PLAYWRIGHT_MODULE, CHROMIUM_PATH; without them node_modules, then the global folder beside this node).
//   const app = await start();   const pg = await app.page({ w, h, noUi, lens, scale });   await pg.at(storySeconds)   await app.end()
// pg.at(s) draws the story at s (story seconds, not the recording's) and gives { calls, tris, points }; pg.explore(set, ctl, turn) a
// scene of explore mode; pg.draw(s, dt) one frame and no waiting (film); pg.errors what the page said was wrong
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..', '..'), key = path.basename(path.join(here, '..'));
if (!process.env.PLAYWRIGHT_MODULE) {
  try { process.env.PLAYWRIGHT_MODULE = pathToFileURL(createRequire(import.meta.url).resolve('playwright')).href; } catch (e) { const f = path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'playwright', 'index.mjs'); if (fs.existsSync(f)) process.env.PLAYWRIGHT_MODULE = pathToFileURL(f).href; }
}
const { serve } = await import('../../../tools/lib/serve.mjs'), { launch, setTestPage } = await import('../../../tools/lib/browser.mjs');
export const args = (argv => ({
  opt: (n, d = null) => { const i = argv.indexOf(n); return i >= 0 ? argv.splice(i, 2)[1] : d; },
  flag: n => { const i = argv.indexOf(n); if (i >= 0) argv.splice(i, 1); return i >= 0; }, rest: argv,
}))(process.argv.slice(2));

export async function start() {
  const srv = await serve(root), b = await launch('soft');
  async function page({ w = 1280, h = 720, noUi = false, lens = 3, scale = 1, hs = false } = {}) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), p = await ctx.newPage(), errors = [];
    await setTestPage(ctx);
    const say = e => { if (!/favicon|Failed to load resource|GL Driver Message|narration|net::ERR_ABORTED/.test(e) && !errors.includes(e)) errors.push(e.slice(0, 1500)); };
    p.on('pageerror', e => say(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') say(m.text()); else if (m.type() === 'warning' && /lens|Shader|WebGL/.test(m.text())) say(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !/favicon|api\/ping/.test(r.url())) say(`${r.status()} ${r.url().replace(srv.url, '')}`); });
    p.setDefaultTimeout(240000);
    await p.goto(`${srv.url}index.html#${key}&t=0`);
    const threw = () => errors.some(e => /factory threw|failed while it was built|could not be built/.test(e)); let over = false;
    const early = (async () => { while (!over && !threw()) await new Promise(r => setTimeout(r, 200)); return 'threw'; })();   // (a story that throws as it starts is not waited for)
    await Promise.race([early, p.waitForFunction(() => { try { return HOST.cur && HOST.cur.peek('LOAD.done && APP.t >= 0 && !!GL.camera'); } catch (e) { return false; } }, null, { timeout: 240000 }).catch(() => say('the story did not load within 240 s'))]); over = true; if (threw()) return { p, errors, dead: true };
    if (errors.some(e => /did not load/.test(e))) return { p, errors, dead: true };
    await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' + (noUi ? 'body > *:not(#gl):not(#stage), #labels, #top, #panel, #bar, #tip, #caps, #subs { visibility: hidden !important; } :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card), :is(#labels, #top, #panel, #bar, #tip, #caps, #subs, #card) * { visibility: hidden !important; backdrop-filter: none !important; } #gl { visibility: visible !important; }' : '') });
    // the loop is ours: nothing moves between two pictures; the lens keeps its step (no measuring of a slow machine)
    await p.evaluate(({ noUi, lens, hs }) => {
      window.__now = performance.now();
      window.__k = HOST.cur.peek(`(() => {
        GL.renderer.setAnimationLoop(null); APP.playing = false; LENS.auto = false; if (LENS.can) LENS.set(${lens}, false);
        if (${noUi}) { GL.bare = true; GL.camera.clearViewOffset(); GL.fit = Math.max(1, 1.2 / GL.aspect); GL.camera.updateProjectionMatrix(); }
        if (${hs}) Object.defineProperty(LOOK.o, 'hs', { get: () => true, set() {} });   // (the lighter drawing a headset gets: uHs)
        const st = () => { const r = GL.renderer.info.render; return { calls: r.calls, tris: r.triangles, points: r.points, lens: LENS.step }; };
        return {
          draw(s, dt) { if (s !== null) { if (APP.mode !== 'story') APP.enterStory(0); APP.playing = false; APP.t = narrT(s); } PAGE.wake = 1; window.__now += 1000 * (dt || 0.033); frame(window.__now); return st(); },
          busy: () => pageBusy(),
          explore(set, ctl, turn, tab) {
            if (APP.mode !== 'explore') APP.enterExplore();
            openScene(set, false); X.ctl[set] = {}; for (const k in ctl) { const c = ctlsOf(set).find(x => x.key === k), o = c && c.options.find(o => String(o[0]) === ctl[k] || String(o[1]) === ctl[k]); if (!o) throw Error('no control ' + k + '=' + ctl[k] + ' in ' + set + ': ' + ctlsOf(set).map(c => c.key + '=' + c.options.map(o => o[0]).join('|')).join('  ')); setCtl(set, k, o[0]); }
            if (tab) pickTab(tab);
            Object.assign(XS, exploreTargets()); const v = view(set, viewCam(set) || 'default').slice(0, 6); v[0] += turn; orbit.cur = v; orbit.to = null; for (let i = 0; i < 3; i++) EXV[7 + i] = GL.bare ? 0 : fitShift(set, viewCam(set) || 'default')[i];
          },
        };
      })()`);
    }, { noUi, lens: hs ? 0 : lens, hs });
    const wait = ms => p.evaluate(ms => new Promise(r => setTimeout(r, ms)), ms);
    const settle = async s => { let st; for (let i = 0; i < 400; i++) { const o = await p.evaluate(s => { const st = window.__k.draw(s); return { st, busy: window.__k.busy() }; }, s); st = o.st; if (!o.busy && i >= 1) break; await wait(20); } return st; };
    return { p, errors, w, h,
      at: s => settle(s),
      async explore(set, ctl = {}, turn = 0, tab = '') { await p.evaluate(a => window.__k.explore(...a), [set, ctl, turn, tab]); return settle(null); },
      close: () => ctx.close() };
  }
  // pictures side by side, each with a line of words: tiles [{ file, label }], cols across, each cw wide
  async function sheet(tiles, file, cols, cw) {
    const ctx = await b.newContext(), p = await ctx.newPage(); await p.goto(srv.url + 'version.json');
    const data = tiles.map(t => ({ label: t.label, url: `data:image/${/\.jpe?g$/.test(t.file) ? 'jpeg' : 'png'};base64,` + fs.readFileSync(t.file).toString('base64') }));
    const url = await p.evaluate(async ([ts, cols, cw]) => {
      const im = await Promise.all(ts.map(async t => { const i = new Image(); i.src = t.url; await i.decode(); return i; })), ch = Math.round(cw * im[0].height / im[0].width), c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(ts.length / cols) * ch;
      const x = c.getContext('2d'); x.fillStyle = '#15171b'; x.fillRect(0, 0, c.width, c.height); x.font = '13px sans-serif'; x.textBaseline = 'top'; x.imageSmoothingQuality = 'high';
      im.forEach((m, k) => { const X = k % cols * cw, Y = Math.floor(k / cols) * ch; x.drawImage(m, X, Y, cw, ch); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(X, Y, x.measureText(ts[k].label).width + 10, 18); x.fillStyle = '#ffe2a8'; x.fillText(ts[k].label, X + 5, Y + 3); });
      return c.toDataURL('image/jpeg', .92);
    }, [data, cols, cw]);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); await ctx.close(); return file;
  }
  return { page, sheet, end: async () => { await b.close(); await srv.close(); } };
}
