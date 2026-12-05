// Do the text memo's fonts and widths stay true? (slice T1's fix round, 5 December 2026: the review's own tests kept.) The
// memo (the part vfont in tools/engine/e6_panels.js: setFont, the tagged ctx.font setter, textW, wrapLines' and fitText's
// memos, TXW) skips a font set that sets what the context already has and remembers widths and lines. A fault in what makes
// it forget (ctx.restore(), ctx.reset(), a canvas's width or height set, a font coming in late) would draw a wrong font or
// a stale line break that panelsame, xrsame and textsame do not see: they paint each moment afresh with the fonts loaded.
// Four parts, all in one checkout (no base needed; 0 bad required, exit 1 otherwise):
// - ops: on a story's real main panel (tagged by makePanel) and two canvases tagged by setFont, about 21,000 random
//   operations (setFont, a direct ctx.font set, save, restore, reset, a width or height set, a string the browser refuses,
//   a string it rewrites), each mirrored on a plain canvas; every few operations a word is drawn and measured (textW
//   against measureText, the pixels by a hash), and a sentence wrapped and cut (wrapLines and fitText against the old
//   loops measured on the plain canvas). Then the caps: 30,000 new strings through textW and 6,000 through wrapLines,
//   TXW.n at most 20,000 and TXW.wn at most 3,000, and widths still right after.
// - story (modes enter and event): the font files held back until after a first paint of the main panel and footer
//   (the memo fills with the fallback font's widths), then let through; 'enter' then runs xrEnterScene (its font check
//   clears the memo in the tick it sets XR.fontOK), 'event' only waits (document.fonts' loadingdone clears it). Both
//   panels painted afresh must equal a page that had the fonts from the start; the panels as the ticks left them too.
// - home: the shell's Stories screen in a pretend headset (FPS_FAKE from tools/smoke.mjs), fonts held back until it has
//   drawn its cards, then let through; every card must equal a page that had the fonts.
// - studio (modes event and enter): the same for the studio's panels.
// Each late case must also be sensitive: the paint with the fonts held must differ from the reference (else it proves
// nothing, and counts as bad).
// usage: node tools/engine/fontsame.mjs [dir] [--only ops,story,home,studio] [--key airports] [--seqs 1500]
//   dir: the checkout to test (default this one). About 3 minutes in all. Needs Playwright with Chromium.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
import { serve } from '../lib/serve.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : null; };
const DIR = path.resolve(ARGS[0] && !ARGS[0].startsWith('--') ? ARGS[0] : path.join(here, '..', '..'));
const ONLY = (opt('--only') || 'ops,story,home,studio').split(','), KEY = opt('--key') || 'airports', NSEQ = +(opt('--seqs') || 1500);
const t00 = Date.now(), sec = () => ((Date.now() - t00) / 1000).toFixed(0) + ' s';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = await serve(DIR), URL0 = `http://127.0.0.1:${srv.port}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const md5 = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
let bad = 0, ran = 0;
const report = (name, ok, line) => { ran++; if (!ok) bad++; console.log(`   ${ok ? 'ok ' : 'BAD'} ${name}: ${line}`); };
// a page; hold: the font files held back until rel() lets them through
async function page(hash, { hold = false, init = [], viewport = { width: 960, height: 600 } } = {}) {
  const cx = await browser.newContext({ viewport, serviceWorkers: 'block' });
  await cx.addInitScript(() => { let s = 987654321; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; });
  for (const s of init) await cx.addInitScript(s);
  const held = []; let open = !hold;
  await cx.route('**/fonts/*.woff2', r => { if (open) r.continue(); else held.push(r); });
  const pg = await cx.newPage(); pg.on('pageerror', e => console.log('   page error: ' + e.message.slice(0, 200)));
  await pg.goto(URL0 + 'index.html?nosw' + hash, { waitUntil: 'commit' });
  return { pg, cx, rel: async () => { open = true; for (const r of held.splice(0)) await r.continue().catch(() => {}); await pg.evaluate(() => document.fonts.ready); } };
}
const peek = (pg, s) => pg.evaluate(x => HOST.cur.peek(x), s);
const storyUp = (pg, key) => pg.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), key, { timeout: 240000 });

// ---- ops: random operations on tagged canvases against plain ones, then the caps
if (ONLY.includes('ops')) {
  const { pg, cx } = await page(`#${KEY}&t=0`);
  await storyUp(pg, KEY);
  await pg.evaluate(() => Promise.all([document.fonts.load('400 22px B612'), document.fonts.load('700 22px B612')]));
  const r = JSON.parse(await peek(pg, `(() => {
    const FS = [vfont(22), vfont(22, 700), vfont(30), vfont(19), vfont(25, 700), vfont(22.5), '12px serif', 'bogus', '', 'inherit', '2em B612',
      'x-large serif', 'italic 20px monospace', '700 22px B612', '22px "Nope Font", sans-serif'];
    const WD = ['Hamburg', 'ΩαβT', 'ACTA1 → B', 'fi ff', 'Wavy Text'];
    const SN = ['A network does not care what its nodes are.', 'People, web pages, power stations and proteins all follow the same rules.', 'Netzwerkmedizin und Krankheitsmodule im Interaktom'];
    let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)];
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
    const tagged = () => { const x = canvas(300, 120); setFont(x, vfont(22)); return x; };
    const plain = (w, h, f) => { const x = canvas(w, h); x.font = f; return x; };
    const pool = [XR.main.ctx, tagged(), tagged()];
    const ref = [plain(XR.main.cv.width, XR.main.cv.height, XR.main.ctx.font), plain(300, 120, vfont(22)), plain(300, 120, vfont(22))];
    const oldWrap = (c, text, maxW) => { const words = String(text).split(/\\s+/).filter(Boolean), lines = []; let cur = '';
      for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && c.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur); return lines; };
    const oldFit = (c, text, maxW) => { if (c.measureText(text).width <= maxW) return text; let t = text; while (t.length > 1 && c.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t + '…'; };
    const hash = c => { const cv = c.canvas, d = c.getImageData(0, 0, Math.min(cv.width, 400), Math.min(cv.height, 140)).data; let h = 2166136261;
      for (let i = 0; i < d.length; i += 4) h = Math.imul(h ^ (d[i] | d[i + 1] << 8 | d[i + 3] << 16), 16777619); return h >>> 0; };
    const bad = [], saves = [0, 0, 0]; let n = 0, ops = 0;
    const on0 = TXW.on; TXW.on = 1;
    try {
      for (let s = 0; s < ${NSEQ}; s++) {
        const log = [];
        for (let k = 0; k < 14; k++) {
          const i = Math.floor(rnd() * 3), t = pool[i], r = ref[i], op = Math.floor(rnd() * 15), F = pick(FS);
          log.push([i, op, F]); ops++;
          if (op < 3) { setFont(t, F); r.font = F; }
          else if (op < 5) { t.font = F; r.font = F; }
          else if (op === 5) { t.save(); r.save(); saves[i]++; }
          else if (op === 6) { if (saves[i] > 0) { t.restore(); r.restore(); saves[i]--; } }
          else if (op === 7 && i > 0) { if (typeof t.reset === 'function') { t.reset(); r.reset(); saves[i] = 0; } }
          else if (op === 8) { const w = pick([t.canvas.width, t.canvas.width, 300]); t.canvas.width = w; r.canvas.width = w; saves[i] = 0; }
          else if (op === 9) { const h = pick([t.canvas.height, t.canvas.height, 120]); t.canvas.height = h; r.canvas.height = h; saves[i] = 0; }
          else if (op === 14) {   // a sentence wrapped and cut, against the old loops on the plain canvas
            const sn = pick(SN), w = pick([120, 180, 260, 400]);
            const a = JSON.stringify(wrapLines(t, sn, w)), b = JSON.stringify(oldWrap(r, sn, w)), fa = fitText(t, sn, w), fb = oldFit(r, sn, w);
            n++;
            if (a !== b || fa !== fb) { bad.push({ log: log.slice(-8), why: a !== b ? 'lines ' + a + ' ' + b : 'cut ' + fa + ' ' + fb }); log.length = 0; }
          } else {   // a word drawn and measured
            const wd = pick(WD);
            for (const c of [t, r]) { c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#000'; c.fillRect(0, 0, 300, 120); c.fillStyle = '#fff'; c.fillText(wd, 4, 4); }
            const m1 = textW(t, wd), m2 = r.measureText(wd).width;
            n++;
            if (hash(t) !== hash(r) || m1 !== m2) { bad.push({ log: log.slice(-8), why: m1 !== m2 ? 'width ' + m1 + ' ' + m2 : 'pixels', wd }); log.length = 0; }
          }
          if (bad.length > 6) break;
        }
        if (bad.length > 6) break;
      }
      // the caps: new strings past them, the memo cut back, and the widths still those measured
      const c = pool[1], cr = ref[1]; setFont(c, vfont(22)); cr.font = vfont(22);
      let capBad = 0;
      for (let i = 0; i < 30000; i++) { const s = 'count ' + i + ' items'; if (textW(c, s) !== cr.measureText(s).width) capBad++; }
      for (let i = 0; i < 6000; i++) { const s = 'unique ' + i + ' words in a line that wraps over and over to make lines ' + i; if (JSON.stringify(wrapLines(c, s, 300)) !== JSON.stringify(oldWrap(cr, s, 300))) capBad++; }
      for (const s of ['count 7 items', 'count 29999 items']) if (textW(c, s) !== cr.measureText(s).width) capBad++;
      return JSON.stringify({ n, ops, bad, tagged: pool.map(x => !!x.__vt), cap: { n: TXW.n, wn: TXW.wn, capBad } });
    } finally { TXW.on = on0; }
  })()`));
  report('ops', !r.bad.length && r.tagged.every(Boolean), `${r.ops} operations, ${r.n} draws, measures, wraps and cuts against plain canvases on ${KEY}'s main panel and two canvases (tagged: ${r.tagged.join(', ')}); ${r.bad.length} bad`);
  for (const b of r.bad) console.log('      ' + JSON.stringify(b).slice(0, 600));
  report('caps', r.cap.n <= 20000 && r.cap.wn <= 3000 && !r.cap.capBad, `30,000 new widths and 6,000 new wraps: TXW.n ${r.cap.n} (at most 20,000), TXW.wn ${r.cap.wn} (at most 3,000), ${r.cap.capBad} wrong after the cut`);
  await cx.close();
  console.log(`   (ops done, ${sec()})`);
}

// ---- story: the fonts late, then xrEnterScene (enter) or only document.fonts' loadingdone (event)
if (ONLY.includes('story')) {
  const WRAP = body => `(() => {
    const W = window.__ps || (window.__ps = { T: 1e7, seed: 12345 }), pn0 = performance.now, mr0 = Math.random;
    performance.now = () => W.T; Math.random = () => { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return W.seed / 4294967296; };
    const frames = n => { const rr = GL.renderer.render; GL.renderer.render = () => {}; try { for (let i = 0; i < n; i++) { W.T += 1000 / 60; frame(W.T, null); if (XR.main) { panelTick(XR.main, W.T); panelTick(XR.foot, W.T); } } } finally { GL.renderer.render = rr; } };
    try { ${body} } finally { performance.now = pn0; Math.random = mr0; } })()`;
  const PREP = WRAP(`HOST.renderer.setAnimationLoop(null); lastNow = 0; if (typeof X.t0 === 'number') X.t0 = W.T; if (typeof X.sway === 'number') X.sway = 0; frames(30); return 1;`);
  const PAINT = `(() => { const out = {}; for (const [n, P] of [['main', XR.main], ['foot', XR.foot]]) { const ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; P.regions = []; panelPaint(ctx, P); out[n] = P.cv.toDataURL(); } return JSON.stringify(out); })()`;
  const TICK = WRAP('frames(6); return JSON.stringify([XR.main, XR.foot].map(P => P.cv.toDataURL()));');
  const ENTER = `(XR.session = { environmentBlendMode: 'opaque' }, XR.mode = 'immersive-vr', xrEnterScene(), 0)`;
  const SETS = [`XR.stories = false; APP.mode === "story" || APP.enterStory(0); APP.playing = false; APP.t = T_END * 0.2; frames(4); return 0;`,
    `XR.stories = false; APP.playing = false; APP.mode === "explore" || APP.enterExplore(); frames(4); return 0;`];
  for (const mode of ['enter', 'event']) {
    const mk = async hold => { const P = await page(`#${KEY}&t=0`, { hold }); await storyUp(P.pg, KEY);
      await P.pg.waitForFunction(() => HOST.cur.peek('!GL.jobPend'), null, { timeout: 90000, polling: 250 }).catch(() => {});
      await sleep(1500); await peek(P.pg, PREP); return P; };
    const A = await mk(false), B = await mk(true);
    if (mode === 'enter') { await peek(A.pg, ENTER); await sleep(800); }
    for (const [si, sc] of SETS.entries()) {
      await peek(A.pg, WRAP(sc)); await peek(B.pg, WRAP(sc));
      const ref = JSON.parse(await peek(A.pg, PAINT));
      const before = JSON.parse(await peek(B.pg, PAINT));   // (the fallback font: the memo fills with its widths)
      const sens = before.main !== ref.main || before.foot !== ref.foot;
      if (si === 0) {
        await B.rel(); await sleep(800);
        await peek(B.pg, mode === 'enter' ? ENTER : 'Promise.all([document.fonts.load(vfont(30, 700)), document.fonts.load(vfont(30))]).then(() => { XR.fontOK = 1; }), 0');   // (event: XR.fontOK set with no clear of its own)
        await sleep(800); await peek(B.pg, WRAP(sc));
      }
      const ticked = JSON.parse(await peek(B.pg, TICK)), after = JSON.parse(await peek(B.pg, PAINT));
      const eq = after.main === ref.main && after.foot === ref.foot, tk = ticked[0] === ref.main && ticked[1] === ref.foot;
      report(`story ${KEY} ${mode} ${si ? 'explore' : 'story'}`, (si > 0 || sens) && eq && tk, `${si ? '' : `held fonts seen: ${sens}; `}a fresh paint equals the fonts' page: ${eq}; the panels as ticked: ${tk}`);
    }
    await A.cx.close(); await B.cx.close();
  }
  console.log(`   (story done, ${sec()})`);
}

// ---- home: the shell's Stories screen in a pretend headset
if (ONLY.includes('home')) {
  const SMOKE = fs.readFileSync(path.join(here, '..', 'smoke.mjs'), 'utf8');
  const at = SMOKE.indexOf('function FPS_FAKE() {'), FPS = SMOKE.slice(at, SMOKE.indexOf('\n}\n', at) + 2);
  const STEP = () => { setInterval(() => { const F = window.__fp; if (F && F.session && !F.session.ended) try { F.step(1); } catch (e) {} }, 15); };
  const imgs = pg => pg.evaluate(() => HOST.home.parts().land.map(P => P.cv.toDataURL()));
  const run = async hold => {
    const P = await page('', { hold, init: ['(' + FPS + ')()', STEP], viewport: { width: 640, height: 400 } });
    await P.pg.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 60000 });
    await P.pg.click('#btnVR');
    await P.pg.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards, null, { timeout: 90000 });
    await sleep(1500);
    const pre = (await imgs(P.pg)).map(md5);
    let post = pre;
    if (hold) { await P.rel(); await sleep(4000); post = (await imgs(P.pg)).map(md5); }
    await P.cx.close(); return { pre, post };
  };
  const ref = await run(false), late = await run(true);
  const sens = late.pre.join() !== ref.post.join(), eq = late.post.join() === ref.post.join();
  report('home', sens && eq && ref.post.length > 0, `${ref.post.length} cards; held fonts seen: ${sens}; after the fonts came: ${eq ? 'the same as the fonts\' page' : 'DIFFERENT ' + late.post.join(' ') + ' against ' + ref.post.join(' ')}`);
  console.log(`   (home done, ${sec()})`);
}

// ---- studio: its panels, fonts late
if (ONLY.includes('studio')) {
  const PAINT = `(() => { const out = []; for (const P of XR.panels) { if (!P.ctx || !P.cv) continue; const ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; P.regions = []; try { panelPaint(ctx, P); } catch (e) { out.push('ERR ' + e); continue; } out.push(P.cv.toDataURL()); } return JSON.stringify(out); })()`;
  const ENTER = `(XR.session = { environmentBlendMode: 'opaque' }, XR.mode = 'immersive-vr', xrEnterScene(), 0)`;
  const run = async (hold, mode) => {
    const P = await page('#studio', { hold });
    await P.pg.waitForFunction(() => typeof HOST === 'object' && HOST.cur && HOST.curKey === 'studio' && HOST.cur.peek('typeof XR === "object" && XR.panels && XR.panels.length > 0'), null, { timeout: 120000 });
    await sleep(2500);
    const pre = JSON.parse(await peek(P.pg, PAINT)).map(md5);
    let post = pre;
    if (hold) { await P.rel(); await sleep(1000); if (mode === 'enter') { await peek(P.pg, ENTER); await sleep(1000); } post = JSON.parse(await peek(P.pg, PAINT)).map(md5); }
    await P.cx.close(); return { pre, post };
  };
  const ref = await run(false);
  for (const mode of ['event', 'enter']) {
    const late = await run(true, mode);
    const sens = late.pre.join() !== ref.post.join(), eq = late.post.join() === ref.post.join();
    report(`studio ${mode}`, sens && eq && ref.post.length > 0 && !late.post.some(s => s.startsWith('ERR')), `${ref.post.length} panels; held fonts seen: ${sens}; after the fonts came: ${eq ? 'the same as the fonts\' page' : 'DIFFERENT'}`);
  }
  console.log(`   (studio done, ${sec()})`);
}
await browser.close(); await srv.close();
console.log(`fontsame: ${ran} checks, ${bad} bad; ${sec()}`);
process.exit(bad ? 1 : 0);
