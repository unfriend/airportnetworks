import { base, block, browser, errors, step } from './head.mjs';
import { setTestPage } from '../lib/browser.mjs';
import { LAYOUT_AUDIT, NAMES_LOOK, REACH_LOOK, SHEET_LOOK, contrastOf } from '../lib/layout.mjs';
// layout (25 December 2026, the owner's review of the pages): what the shared page keeps on every story, on four of them
// (airports: long names in the timeline; nmd: seven tabs; soil: long tabs and small print; infection: a bright scene), at
// 1366 and 1024 on a desktop and 390 on a phone, story and explore: no text over text and none cut short, no control
// covered or past an edge without a hint, the timeline's names apart and, with the clock and the title, readable on the
// picture, the panel opened by Text showing its heading whole and its newest line, another tab starting at the top, and no
// "Explore now" in More on the Stories screen with no story open; the slideshow's row in a low window (airports3d); and the two German stories' names in the bar and the tab. Judged only when it stands still and shows fully; the labels in the 3D are
// left out (tools/layout.mjs measures those).
block('layout', async () => {
  const blank = await (await browser.newContext()).newPage();
  // (three frames: what is measured on a change is told in the next one; fades and smooth scrolls are at once here, below)
  const still = p => p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 20))))));
  const go = (p, t) => p.evaluate(t => { const A = HOST.cur.collab.APP; A.enterStory(t); A.playing = false; }, t);
  const open = async (k, opts, hash = '#' + k + '&t=0') => {
    const ctx = await browser.newContext({ serviceWorkers: 'block', ...opts }); await setTestPage(ctx);
    await ctx.addInitScript(() => { localStorage.setItem('arInvite', '1'); localStorage.setItem('homeTip', '1');
      const to = Element.prototype.scrollTo; Element.prototype.scrollTo = function (o, y) { return o && typeof o === 'object' ? to.call(this, { ...o, behavior: 'instant' }) : to.call(this, o, y); };
      let drawn = null; window.__draw = on => { const r = HOST.renderer; drawn = drawn || r.render; r.render = on ? drawn : () => {}; }; });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(`${k}: ${(e.stack || e.message).slice(0, 300)}`));
    await p.goto(base + 'index.html' + hash); await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
    if (k) { await p.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), k, { timeout: 180000 }); await p.evaluate(() => { HOST.renderer.setPixelRatio(0.25); window.__draw(false); return document.fonts.ready.then(() => 0); }); }
    return { ctx, p };
  };
  const chapters = p => p.evaluate(() => HOST.cur.info.chapters().map(c => ({ key: c.key, a: c.na ?? c.a, b: c.nb ?? c.b })));   // (on the narration's clock, as enterStory takes it)
  // the audit of the page's own texts (tools/lib/layout.mjs), and the contrast of the bars' on a picture of the page: the
  // only moments the 3D is drawn (__draw: in software a frame of these scenes takes up to half a second)
  const audit = async (p, say) => {
    const m = await p.evaluate(LAYOUT_AUDIT, {}), lab = s => /^#labels\b/.test(s || '');
    for (const f of m.finds) if (f.kind !== 'faint' && !lab(f.a) && !lab(f.b)) say(`${{ overlap: 'text over text', cut: 'text cut short', off: 'text off the page', covered: 'text partly covered', wide: 'wider than its box' }[f.kind] || f.kind}: ${f.a} "${(f.text || '').slice(0, 40)}"${f.b ? ` / ${f.b} "${(f.other || '').slice(0, 40)}"` : ''} (${f.px})`);
    const bars = m.units.filter(u => /^#(track|clock|top)\b/.test(u.a) && !u.off && u.op > 0.99);
    await p.evaluate(() => __draw(true)); await still(p); const pic = await p.screenshot({ scale: 'css' }); await p.evaluate(() => __draw(false));
    const con = await contrastOf(blank, pic, 'image/png', bars);
    bars.forEach((u, i) => { if (con[i] !== null && con[i] < 3) say(`too faint on the picture (${con[i]}): ${u.a} "${u.text.slice(0, 40)}"`); });
  };
  const list = async (p, look, say) => { for (const s of await p.evaluate(look)) say(s); };
  const explore = async (p, say, touch) => {
    await p.evaluate(() => HOST.cur.collab.APP.enterExplore()); await still(p);
    if (touch) { await list(p, REACH_LOOK, say); await p.evaluate(() => { const v = document.getElementById('viewctl'); v.scrollLeft = 1e5; }); await still(p); await list(p, REACH_LOOK, s => say('view controls at their end: ' + s)); await p.tap('#fcCtl'); await still(p); }
    const n = await p.evaluate(() => document.querySelectorAll('#explore .tabs button').length);
    for (let i = 0; i < n; i++) {
      // (from the foot of the tab before)
      const at = await p.evaluate(i => { const q = document.getElementById('panel'); q.scrollTop = 1e5; const from = Math.round(q.scrollTop), b = document.querySelectorAll('#explore .tabs button')[i]; const same = b.getAttribute('aria-selected') === 'true'; b.click(); return { from, same, name: b.textContent }; }, i);
      await still(p);
      const top = await p.evaluate(() => Math.round(document.getElementById('panel').scrollTop));
      if (!at.same && top > 1) say(`the tab ${at.name} starts ${top} px down its page (the one before was ${at.from} px down)`);
      await list(p, REACH_LOOK, s => say(`${at.name}: ${s}`));
      if (i < 2) await audit(p, s => say(`${at.name}: ${s}`));
    }
  };
  for (const k of ['airports', 'nmd', 'soil', 'infection']) await step(`layout: ${k} on a desktop (1366, 1024) and a phone (390), story and explore: nothing over, cut, covered, faint or out of reach`, async () => {
    const say = w => { const seen = new Set(); return s => { if (!seen.has(w + s)) { seen.add(w + s); errors.push(`layout: ${k}, ${w}: ${s}`); } }; };
    await Promise.all([(async () => {
      const { ctx, p } = await open(k, { viewport: { width: 1366, height: 768 } }), ch = await chapters(p);
      for (const w of [1366, 1024]) {
        await p.setViewportSize({ width: w, height: 768 });
        const S = say(w + ' wide');
        for (const [i, c] of ch.entries()) { await go(p, c.a + (c.b - c.a) * 0.6); await still(p); await list(p, NAMES_LOOK, s => S(`${c.key}: ${s}`)); if (i === 1 || i === ch.length - 2) { await audit(p, s => S(`${c.key}: ${s}`)); await list(p, REACH_LOOK, s => S(`${c.key}: ${s}`)); } }
        // (the panel scrolled by steps: the slideshow's row is whole or unseen at each)
        for (const f of [0.35, 0.7, 1]) { await p.evaluate(f => { const q = document.getElementById('panel'); q.scrollTop = f * (q.scrollHeight - q.clientHeight); }, f); await still(p); await list(p, REACH_LOOK, S); }
        if (await p.evaluate(() => { const r = document.getElementById('slides'); return r.getClientRects().length > 0 && +getComputedStyle(r).opacity < 0.99; })) S('the slideshow\'s row is unseen with the panel scrolled to its end');
        await explore(p, S, false);
      }
      await ctx.close();
    })(), (async () => {
      const { ctx, p } = await open(k, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), ch = await chapters(p), S = say('phone');
      for (const [i, c] of ch.entries()) {
        await go(p, c.a + (c.b - c.a) * 0.6); await still(p);
        if (i === 1) { await list(p, REACH_LOOK, s => S(`${c.key}: ${s}`)); await audit(p, s => S(`${c.key}: ${s}`)); }
        await p.tap('#fcText'); await still(p); await list(p, SHEET_LOOK, s => S('Text: ' + s)); if (i === 1) await list(p, REACH_LOOK, s => S(`${c.key}, Text: ${s}`));
        await p.tap('#fcText');
      }
      await explore(p, S, true);
      await ctx.close();
    })()]);
  });
  // (the living stories' panel on a low window has its own, smaller foot, and a chapter there can be taller than its card)
  await step('layout: airports3d in a low window (1280 by 560, 1024 by 500): the slideshow\'s row shows and takes a press with the panel scrolled to its end, in every chapter', async () => {
    const { ctx, p } = await open('airports3d', { viewport: { width: 1280, height: 560 } }), ch = await chapters(p); let long = 0;
    for (const [w, h] of [[1280, 560], [1024, 500]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const c of ch) {
        await go(p, c.a + (c.b - c.a) * 0.8); await still(p); await p.evaluate(() => { document.getElementById('panel').scrollTop = 1e5; }); await still(p);
        const r = await p.evaluate(() => { const q = document.getElementById('panel'), r = document.getElementById('slides'), s = getComputedStyle(r); return { there: r.getClientRects().length > 0, op: +s.opacity, pe: s.pointerEvents, long: q.scrollHeight > q.clientHeight + 1, gap: Math.round(q.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom) }; });
        if (r.long) long++;
        if (r.there && (r.op < 0.99 || r.pe === 'none')) errors.push(`layout: airports3d, ${w} by ${h}, ${c.key}: the slideshow's row is unseen with the panel at its end (${r.gap} px from its edge)`);
      }
    }
    if (!long) errors.push('layout: airports3d in a low window: no chapter was taller than its card, so nothing was tried');
    await ctx.close();
  });
  await step('layout: the Stories screen on a phone: no Explore now in More with no story open, the cards scroll away under a bar of its own ground', async () => {
    const { ctx, p } = await open('', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, '');
    await p.waitForFunction(() => HOST.picking && document.querySelectorAll('#picker .card').length > 3, null, { timeout: 60000 });
    await p.tap('#fcMore'); await still(p);
    const r = await p.evaluate(() => ({ more: [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent.trim()), ground: getComputedStyle(document.getElementById('top'), '::before').backgroundImage }));
    if (!r.more.length || r.more.some(t => /explore|story/i.test(t) && !/stories/i.test(t))) errors.push(`layout: More on the Stories screen offers ${r.more.join(', ') || 'nothing'}`);
    if (!/gradient/.test(r.ground)) errors.push(`layout: the Stories screen's bar has no ground of its own (${r.ground}): the cards show through it`);
    await ctx.close();
  });
  await step('layout: a story in German (pass, pass3d) has its German name in the top bar and the browser\'s tab, its own words on the Turn bar, and story.json\'s name again in English', async () => {
    for (const k of ['pass', 'pass3d']) {
      const { ctx, p } = await open(k, { viewport: { width: 1366, height: 768 } }, '#' + k + '&lang=de&t=0');
      const look = () => p.evaluate(() => { const T = HOST.cur.peek('T'), m = HOST.meta(HOST.curKey), b = document.querySelector('#top .brand'), w = (k, en) => (T(k) === k ? en : T(k));
        return { tab: document.title, brand: b.firstChild.textContent, own: document.title === m.page && b.innerHTML === `${m.brand}<span>${m.sub}</span>`, name: T(HOST.curKey === 'pass' ? 'title' : 'name'),
          bar: [...document.querySelectorAll('#viewctl .grp:first-child span, #viewctl .grp:first-child button')].map(e => e.textContent).join(' '), want: HOST.curKey === 'pass' ? '' : [w('bar.turn', 'Turn'), w('bar.on', 'On'), w('bar.off', 'Off')].join(' ') }; });
      const say = (when, r, de) => { if (de ? r.own || r.brand !== r.name || !r.tab.startsWith(r.name) : !r.own) errors.push(`layout: ${k} ${when}: the bar says "${r.brand}", the tab "${r.tab}"`); if (r.want && r.bar !== r.want) errors.push(`layout: ${k} ${when}: the Turn bar says "${r.bar}", not "${r.want}"`); };
      say('opened in German', await look(), true);
      for (const l of ['en', 'de']) { await p.evaluate(l => HOST.cur.peek('setLang')(l), l); await still(p); say('changed to ' + l, await look(), l === 'de'); }
      await ctx.close();
    }
  });
  await blank.context().close();
});
