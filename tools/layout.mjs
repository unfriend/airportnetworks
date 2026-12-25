// Does every story's page read well on a desktop and a phone: opens each story once a view, stops in every chapter and
// every explore tab, and measures the layout there (tools/lib/layout.mjs: text over text, cut off, off the screen, under
// a panel, too small to tap, too faint), then at a few more sizes. A measuring tool: it exits 0 whatever it finds.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args } from './lib/args.mjs';
import { serve } from './lib/serve.mjs';
import { launch, setTestPage } from './lib/browser.mjs';
import { LAYOUT_AUDIT, contrastOf } from './lib/layout.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { values: V } = args({
  tool: 'tools/layout.mjs',
  usage: 'node tools/layout.mjs --keys <a,b> [--views desk,phone] [--out <dir>] [-j <k>]',
  about: 'Measures the layout of stories on the page: overlaps, cut-off and faint text, small buttons.',
  flags: {
    keys: { type: 'string', value: '<a,b>', help: 'the stories ' },
    views: { type: 'string', value: '<desk,phone>', default: 'desk,phone', help: 'the views' },
    out: { type: 'string', value: '<dir>', help: 'keeps <key>-<view>.json and a picture a stop there' },
    j: { type: 'number', short: 'j', value: '<k>', default: 3, help: 'browsers at a time' },
  },
});
const VIEWS = {
  desk: { opts: { viewport: { width: 1366, height: 768 } }, more: [[1024, 768], [1920, 1080]] },
  phone: { opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, more: [[360, 740], [844, 390], [820, 1180]] },
};
const srv = await serve(root), base = srv.url;
if (V.out) fs.mkdirSync(V.out, { recursive: true });
// frames held: nothing is drawn while the page is measured and photographed (in software a frame of a heavy story takes
// up to a second, and every question to the page waits behind one)
// (a held frame has an id of its own, as a real one, and can be cancelled: focus mode's loop takes an id of 0 for a loop
// that is not running and starts another)
const HOLD = () => {
  const raf = window.requestAnimationFrame.bind(window), stop = window.cancelAnimationFrame.bind(window), given = new Map(); let held = null, id = 1e9;
  window.requestAnimationFrame = f => { if (!held) return raf(f); held.set(++id, f); return id; };
  window.cancelAnimationFrame = i => { if (held && held.delete(i)) return; stop(given.get(i) || i); given.delete(i); };
  window.__hold = on => { if (on) held = held || new Map(); else if (held) { const h = held; held = null; given.clear(); for (const [i, f] of h) given.set(i, raf(f)); } };
};
// still: the labels where they were two frames before, 0.35 s at least for the panel's fades; explore mode, where the
// camera glides to its place, 0.7 s at least, and 2.5 s at most (a turning scene never stands still)
const STILL = () => new Promise(done => {
  const t0 = performance.now(), ex = document.body.classList.contains('exploring'); let n = 0, was = '', same = 0;
  const f = () => {
    const now = [...document.querySelectorAll('#labels > *')].map(e => e.style.opacity + e.style.transform).join();
    same = now === was ? same + 1 : 0; was = now; n++;
    const t = performance.now() - t0;
    (n > 3 && t > (ex ? 700 : 350) && same > 1) || t > 2500 ? done(Math.round(t)) : requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
});
const LOOK = r => new Promise(done => { HOST.renderer.setPixelRatio(r); requestAnimationFrame(() => requestAnimationFrame(done)); });
async function measure(browser, blank, name, vn) {
  const [key, lang] = name.split(':'), file = `${key}${lang ? '_' + lang : ''}-${vn}`;
  const view = VIEWS[vn], ctx = await browser.newContext(view.opts), t0 = Date.now(), stops = [], errs = []; let slow = 0;
  await setTestPage(ctx); await ctx.addInitScript(HOLD); await ctx.addInitScript(() => { try { localStorage.setItem('arInvite', '1'); localStorage.setItem('homeTip', '1'); } catch (e) { /* blocked */ } });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  const run = (f, a) => p.evaluate(f, a);
  const stop = async at => {
    const s0 = Date.now();
    // (settled with the 3D drawn at a third of its resolution, far quicker in software and every label in the same
    // place; the picture and the contrast at 0.6)
    await run(LOOK, 0.3); await run(STILL); await run(LOOK, 0.6); await run(() => __hold(true));
    const touch = vn === 'phone', m = await run(LAYOUT_AUDIT, { touch }), size = p.viewportSize();
    const buf = await p.screenshot({ type: 'jpeg', quality: 82, scale: 'css' }), con = await contrastOf(blank, buf, 'image/jpeg', m.units);
    m.units.forEach((u, i) => { const c = con[i], big = u.fs >= 24 || (u.bold && u.fs >= 18.6); if (c !== null && c < (big ? 2.5 : 3) && !u.off) m.finds.push({ kind: 'faint', a: u.a, text: u.text, px: c, rect: u.line }); });
    const pic = `${file}-${String(stops.length).padStart(2, '0')}-${at.replace(/[^\w.-]+/g, '_')}.jpg`;
    if (V.out) fs.writeFileSync(path.join(V.out, pic), buf);
    stops.push({ name: at, size: size.width + 'x' + size.height, pic, texts: m.units.length, labels: m.units.filter(u => u.label).length, finds: m.finds });
    await run(() => __hold(false)); slow = Math.max(slow, Date.now() - s0);
  };
  try {
    await p.goto(`${base}index.html?nosw#${key}&t=0${lang ? '&lang=' + lang : ''}`);
    await p.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && !!HOST.cur && !!HOST.cur.peek('LOAD.done'), key, { timeout: 180000 });
    await run(() => document.fonts.ready);
    // (on the narration's clock, as enterStory takes it)
    const CH = await run(() => HOST.cur.info.chapters().map(c => ({ key: c.key, name: c.name, a: c.na ?? c.a, b: c.nb ?? c.b })));
    const go = t => run(t => { const A = HOST.cur.collab.APP; A.enterStory(t); A.playing = false; }, t);
    for (const [i, c] of CH.entries()) for (const f of [0.55, 0.92]) {
      const t = c.a + (c.b - c.a) * f; await go(t); await stop(`${i + 1}.${c.key}.${Math.round(t)}s`);
      if (vn === 'phone' && f < 0.9) { await run(() => HOST.focus.text(true)); await stop(`${i + 1}.${c.key}.text`); await run(() => HOST.focus.text(false)); }
    }
    const sizes = async name => { for (const [w, h] of view.more) { await p.setViewportSize({ width: w, height: h }); await stop(`${name}.${w}x${h}`); } await p.setViewportSize(view.opts.viewport); };
    const mid = CH[Math.min(CH.length - 1, CH.length >> 1)]; await go(mid.a + (mid.b - mid.a) * 0.55); await sizes('story');
    await run(() => HOST.cur.collab.APP.enterExplore());
    await stop('explore');
    const tabs = await run(() => [...document.querySelectorAll('#explore .tabs button')].map(b => b.textContent.trim()));
    for (const [i, n] of tabs.entries()) {
      if (vn === 'phone') await run(() => HOST.focus.drawer(true));
      await run(i => document.querySelectorAll('#explore .tabs button')[i].click(), i); await stop(`explore.${n}`);
    }
    if (vn === 'phone') await run(() => HOST.focus.drawer(false));
    await sizes('explore');
  } catch (e) { errs.push('STOPPED: ' + String(e.message).split('\n')[0].slice(0, 240)); }
  await ctx.close();
  const by = {}; for (const st of stops) for (const f of st.finds) by[f.kind] = (by[f.kind] || 0) + 1;
  if (V.out) fs.writeFileSync(path.join(V.out, `${file}.json`), JSON.stringify({ key: name, view: vn, secs: (Date.now() - t0) / 1000, errs, stops }, null, 1));
  console.log(name, vn, ((Date.now() - t0) / 1000).toFixed(0) + ' s', stops.length + ` stops (the slowest ${(slow / 1000).toFixed(1)} s)`, JSON.stringify(by), errs.length ? 'ERR ' + errs.slice(0, 2).join(' / ') : '');
}
const jobs = V.keys.split(',').flatMap(k => V.views.split(',').map(v => [k, v]));
await Promise.all(Array.from({ length: Math.min(V.j, jobs.length) }, async () => {
  const browser = await launch('soft'), blank = await (await browser.newContext()).newPage();
  for (let j = jobs.shift(); j; j = jobs.shift()) await measure(browser, blank, ...j);
  await browser.close();
}));
await srv.close();
