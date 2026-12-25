import { BLOCK, base, block, browser, errors, group, runs, smokeStep, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
// Focus mode (HOST.focus): on by default on a phone and an iPad (touch), the 3D on its own between two slim bars (nothing
// overlapping, also on a 360 px phone), the subtitles the shell's own captions changing with the clock, a chapter's title
// as it starts, the chapter arrows, Next at a slideshow stop, Text opening the panel (HOST.focus() false, a resize sent)
// and closing it, explore's drawer closed by default then open and closed, nothing on the Stories screen; #focus=off
// giving the layout as ever, and a desktop page off and unchanged. (With --only: 'focus mode', 'phones', 'tablets' or
// 'iPhone' runs these two blocks, each step by its name)
group('focus mode', async () => { if (!((BLOCK || ['focus mode', 'phones', 'tablets', 'iPhone'].some(runs)))) return;
  const ready = () => HOST.cur && HOST.cur.collab.scene() && document.getElementById('loading').classList.contains('gone');
  const watch = p => {
    p.on('pageerror', e => errors.push(e.stack || e.message));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  };
  // the bars' parts on show: none overlapping another, all inside the page
  const bars = p => p.evaluate(() => {
    const out = [], vw = innerWidth;
    for (const id of ['top', 'bar']) {
      const rs = [...document.getElementById(id).children].filter(e => e.id !== 'track' && e.id !== 'fcMenu' && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0)
        .map(e => [e.id || e.className, e.getBoundingClientRect()]);
      for (const [n, r] of rs) if (r.left < -0.5 || r.right > vw + 0.5) out.push(`${n} outside the page (${Math.round(r.left)} to ${Math.round(r.right)} of ${vw})`);
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const [a, A] = rs[i], [b, B] = rs[j];
        if (A.left < B.right - 0.5 && B.left < A.right - 0.5 && A.top < B.bottom - 0.5 && B.top < A.bottom - 0.5) out.push(`${a} overlaps ${b}`);
      }
    }
    return out;
  });
  for (const [dev, opts] of [['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['iPad', { viewport: { width: 1180, height: 820 }, hasTouch: true }]]) {
    const ctx = await browser.newContext(opts), fp = await ctx.newPage();
    watch(fp);
    const ev = (f, a) => fp.evaluate(f, a);
    await step(`focus mode on a ${dev}: on by default, the panel hidden, two slim bars, nothing overlapping`, async () => {
      await fp.goto(base + 'index.html#airports&t=1');
      await fp.waitForFunction(ready, null, { timeout: 60000 });
      const r = await ev(() => {
        const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
        return { focus: HOST.focus(), on: HOST.focus.on(), body: document.body.classList.contains('focus'), panel: vis('panel'),
          top: document.getElementById('top').getBoundingClientRect().height, bar: document.getElementById('bar').getBoundingClientRect().height,
          shown: ['play', 'fcPrev', 'fcNext', 'fcText', 'track', 'btnOther', 'btnShared', 'fcMore'].filter(vis),
          gone: ['fcCtl', 'btnSound', 'btnVoice', 'btnVR', 'btnAR', 'btnInstall'].filter(vis), voice: vis('fcVoice') };
      });
      if (!r.focus || !r.on || !r.body || r.panel) errors.push(`${dev}: focus mode not on by default (${JSON.stringify(r)})`);
      if (Math.abs(r.top - 48) > 1 || Math.abs(r.bar - 56) > 1) errors.push(`${dev}: the bars are ${r.top} and ${r.bar} px high, not 48 and 56`);
      if (r.shown.length !== 8 || r.gone.length) errors.push(`${dev}: the bars show ${r.shown.join(', ')}; and ${r.gone.join(', ') || 'nothing'} that should not show`);
      if (!r.voice) errors.push(`${dev}: no Narration button in the foot bar`);
      for (const b of await bars(fp)) errors.push(`${dev}: ${b}`);
      if (dev === 'phone') {
        await fp.setViewportSize({ width: 360, height: 740 }); await fp.waitForTimeout(300);
        for (const b of await bars(fp)) errors.push(`a 360 px phone: ${b}`);
        await ev(() => document.getElementById('fcMore').click()); await fp.waitForTimeout(200);
        const m = await ev(() => [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent));
        if (!m.includes('Explore now') || !m.includes('Focus view: on') || !m.includes('Narration off')) errors.push(`a 360 px phone: More holds ${m.join(', ')}`);
        await ev(() => document.getElementById('fcMore').click());
        await fp.setViewportSize(opts.viewport); await fp.waitForTimeout(300);
      }
    });
    await step(`focus mode on a ${dev}: the subtitles are the shell's captions and change with the clock; a chapter's title as it starts`, async () => {
      // the line on show in the strip, once faded in (a frame or two in software)
      const strip = () => fp.waitForFunction(() => {
        const s = document.querySelector('#subs > div'), c = HOST.collab.caption().text;
        return c && s.textContent === c && +getComputedStyle(document.getElementById('subs')).opacity > 0.9;
      }, null, { timeout: 20000 }).then(() => true, () => false);
      const at = await ev(() => {
        const A = HOST.cur.collab.APP, h = HOST.cur.peek('CH').find(c => c.key === 'hubs');
        A.playing = false; A.seek(h.na + 2.5);
        const first = HOST.collab.caption().text;
        for (let d = 3; d < 20; d += 0.5) { A.seek(h.na + d); const c = HOST.collab.caption().text; if (c && c !== first) { A.seek(h.na + 2.5); return { first, second: c, t2: h.na + d }; } }
        return { first, second: '', t2: 0 };
      });
      if (!at.first || !at.second) errors.push(`${dev}: no two captions in the Hubs chapter (${JSON.stringify(at)})`);
      // (the title shows for about 3 s: looked for first, as frames come slowly in software)
      await fp.waitForFunction(() => HOST.focus.state().title === document.querySelector('#story .ch[data-ch="hubs"] h2').textContent, null, { timeout: 10000 }).catch(() => {});
      const t = await ev(() => ({ title: HOST.focus.state().title, h2: document.querySelector('#story .ch[data-ch="hubs"] h2').textContent, o: +getComputedStyle(document.getElementById('chtitle')).opacity }));
      if (!t.title || t.title !== t.h2) errors.push(`${dev}: no chapter title as Hubs starts (${JSON.stringify(t)})`);
      if (!await strip()) errors.push(`${dev}: the strip does not show the caption (${await ev(() => document.querySelector('#subs > div').textContent)} / ${JSON.stringify(await ev(() => HOST.collab.caption()))})`);
      const lines = await ev(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#subs > div')); return new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top))).size; });
      if (lines > 2) errors.push(`${dev}: the caption takes ${lines} lines`);
      await ev(t2 => HOST.cur.collab.APP.seek(t2), at.t2);
      if (!await strip() || await ev(() => document.querySelector('#subs > div').textContent) !== at.second) errors.push(`${dev}: the strip did not change with the clock (${await ev(() => document.querySelector('#subs > div').textContent)})`);
      // playing: still the caption on show
      await ev(() => { HOST.cur.collab.APP.playing = true; });
      await fp.waitForTimeout(2500);
      if (!await strip()) errors.push(`${dev}: while playing the strip is not the caption on show`);
      await ev(() => { HOST.cur.collab.APP.playing = false; });
      // the chapter arrows (as the headset's): on to the next chapter's start, back to this one's, then the one before
      const arrows = await ev(() => {
        const A = HOST.cur.collab.APP, ch = HOST.cur.peek('CH'), i = ch.findIndex(c => c.key === 'hubs');
        A.seek(ch[i].na + 5); document.getElementById('fcPrev').click(); const back = A.t === ch[i].na;
        document.getElementById('fcPrev').click(); const before = A.t === ch[i - 1].na;
        document.getElementById('fcNext').click(); document.getElementById('fcNext').click(); const on = A.t === ch[i + 1].na;
        return { back, before, on };
      });
      const want = await ev(() => { const ch = HOST.cur.peek('CH'); return ch[ch.findIndex(c => c.key === 'hubs') + 1].name; });
      // (the bar shows no chapter's name since 25 December 2026, the owner: the timeline still says it to a screen reader)
      const said = () => String(document.getElementById('track').getAttribute('aria-valuetext'));
      await fp.waitForFunction(w => String(document.getElementById('track').getAttribute('aria-valuetext')).startsWith(w + ', '), want, { timeout: 10000 }).catch(() => {});
      const name = await ev(said);
      if (!arrows.back || !arrows.before || !arrows.on || !name.startsWith(want + ', ')) errors.push(`${dev}: the chapter arrows (${JSON.stringify(arrows)}, the timeline says ${name}, not ${want})`);
    });
    await step(`focus mode on a ${dev}: Next in the bar at a slideshow stop`, async () => {
      await ev(() => { HOST.slides.set('airports', true); const A = HOST.cur.collab.APP; A.seek(HOST.cur.peek('slideStop(2)') - 0.05); A.playing = true; });
      const stopped = await fp.waitForFunction(() => !HOST.cur.peek('APP.playing') && HOST.cur.peek('SLIDE.at') >= 0, null, { timeout: 30000 }).then(() => true, () => false);
      await fp.waitForTimeout(300);
      const r = await ev(() => { const b = document.getElementById('btnNextBar'), q = b.getBoundingClientRect(); return { next: !!b.offsetParent, whole: b.scrollWidth <= b.clientWidth + 1 && q.left >= 0 && q.right <= innerWidth }; });
      if (!stopped || !r.next || !r.whole) errors.push(`${dev}: at a slideshow stop (${stopped}) Next is not in the bar, whole (${JSON.stringify(r)})`);
      for (const b of await bars(fp)) errors.push(`${dev}, at a slideshow stop: ${b}`);
      await ev(() => document.getElementById('btnNextBar').click());
      if (!await fp.waitForFunction(() => HOST.cur.peek('APP.playing'), null, { timeout: 10000 }).then(() => true, () => false)) errors.push(`${dev}: Next in the bar did not go on`);
      await ev(() => { HOST.cur.collab.APP.playing = false; HOST.slides.set('airports', false); });
    });
    await step(`focus mode on a ${dev}: Text opens the story's panel (a resize sent) and closes it`, async () => {
      await ev(() => { window.__fcResize = 0; addEventListener('resize', () => window.__fcResize++); });
      await fp.click('#fcText');
      await fp.waitForFunction(() => !HOST.focus() && window.__fcResize >= 1, null, { timeout: 8000 }).catch(() => {});   // (what it measures, not a fixed time: a slow page)
      const o = await ev(() => {
        const p = document.getElementById('panel'), r = p.getBoundingClientRect();
        return { focus: HOST.focus(), resize: window.__fcResize, pressed: document.getElementById('fcText').getAttribute('aria-pressed'), shown: getComputedStyle(p).display !== 'none' && r.height > 100,
          left: r.left, w: r.width, bottom: r.bottom, barTop: document.getElementById('bar').getBoundingClientRect().top, subs: getComputedStyle(document.getElementById('subs')).display, title: getComputedStyle(document.getElementById('chtitle')).display };
      });
      if (o.focus || o.resize < 1 || o.pressed !== 'true' || !o.shown || o.subs !== 'none' || o.title !== 'none') errors.push(`${dev}: Text did not open the panel alone (${JSON.stringify(o)})`);
      if (dev === 'iPad' && !(o.left < 40 && o.w < 0.5 * 1180)) errors.push(`${dev}: the panel is not the side panel (${JSON.stringify(o)})`);
      if (dev === 'phone' && !(o.w > 380 && o.bottom <= o.barTop + 1)) errors.push(`${dev}: the panel is not the bottom sheet over the bar (${JSON.stringify(o)})`);
      await fp.click('#fcText');
      await fp.waitForFunction(() => HOST.focus() && window.__fcResize >= 2, null, { timeout: 8000 }).catch(() => {});
      const c = await ev(() => ({ focus: HOST.focus(), resize: window.__fcResize, panel: getComputedStyle(document.getElementById('panel')).display }));
      if (!c.focus || c.resize < 2 || c.panel !== 'none') errors.push(`${dev}: Text did not close the panel (${JSON.stringify(c)})`);
    });
    await step(`focus mode on a ${dev}: explore's drawer closed by default, opened and closed; no subtitles there`, async () => {
      await ev(() => HOST.cur.collab.APP.enterExplore());
      await fp.waitForFunction(() => !!document.getElementById('fcCtl').offsetParent && HOST.focus(), null, { timeout: 8000 }).catch(() => {});
      const s = await ev(() => ({ focus: HOST.focus(), drawer: HOST.focus.drawer(), panel: getComputedStyle(document.getElementById('panel')).display, subs: getComputedStyle(document.getElementById('subs')).display, sub: HOST.focus.state().sub,
        ctl: !!document.getElementById('fcCtl').offsetParent, text: !!document.getElementById('fcText').offsetParent, play: !!document.getElementById('play').offsetParent }));
      if (!s.focus || s.drawer || s.panel !== 'none' || s.subs !== 'none' || s.sub || !s.ctl || s.text || s.play) errors.push(`${dev}: explore mode does not start with the drawer closed and the 3D on its own (${JSON.stringify(s)})`);
      const n = await ev(() => window.__fcResize);
      await fp.click('#fcCtl');
      await fp.waitForFunction(n => HOST.focus.drawer() && !HOST.focus() && window.__fcResize > n, n, { timeout: 8000 }).catch(() => {});
      await fp.waitForTimeout(300);   // (the drawer's slide up)
      const o = await ev(() => { const p = document.getElementById('panel'), r = p.getBoundingClientRect(); return { focus: HOST.focus(), drawer: HOST.focus.drawer(), resize: window.__fcResize, h: r.height, bottom: r.bottom, barTop: document.getElementById('bar').getBoundingClientRect().top, H: innerHeight, tabs: !!p.querySelector('#explore .tabs, #explore [role="tablist"], #explore button') }; });
      if (o.focus || !o.drawer || o.resize <= n || !(o.h > 80 && o.h <= 0.6 * o.H + 1) || o.bottom > o.barTop + 1 || !o.tabs) errors.push(`${dev}: Controls did not pull the drawer up (${JSON.stringify(o)})`);
      await fp.click('#fcHandle');
      await fp.waitForFunction(() => HOST.focus() && !HOST.focus.drawer(), null, { timeout: 8000 }).catch(() => {});
      const c = await ev(() => ({ focus: HOST.focus(), drawer: HOST.focus.drawer(), panel: getComputedStyle(document.getElementById('panel')).display }));
      if (!c.focus || c.drawer || c.panel !== 'none') errors.push(`${dev}: the handle did not close the drawer (${JSON.stringify(c)})`);
      // opened again, then explore mode left and begun again: closed again
      await fp.click('#fcCtl');
      await ev(() => { HOST.cur.collab.APP.enterStory(0); HOST.cur.collab.APP.enterExplore(); });
      await fp.waitForFunction(() => HOST.focus() && !HOST.focus.drawer(), null, { timeout: 8000 }).catch(() => {});
      if (await ev(() => HOST.focus.drawer() || !HOST.focus())) errors.push(`${dev}: explore mode begun again with the drawer open`);
      await ev(() => HOST.cur.collab.APP.enterStory(0));
    });
    await step(`focus mode on a ${dev}: nothing of it on the Stories screen`, async () => {
      await ev(() => HOST.openPicker());
      await fp.waitForFunction(() => !HOST.focus(), null, { timeout: 8000 }).catch(() => {});
      await fp.waitForTimeout(200);
      const s = await ev(() => ({ focus: HOST.focus(), subs: getComputedStyle(document.getElementById('subs')).display, title: getComputedStyle(document.getElementById('chtitle')).display, more: getComputedStyle(document.getElementById('fcMore')).display, top: document.getElementById('top').getBoundingClientRect().height, btn: document.getElementById('btnFocus').getAttribute('aria-pressed') }));
      // (a phone's narrow top bar keeps its More there: HOST.handheld)
      if (s.focus || s.subs !== 'none' || s.title !== 'none' || s.more !== (dev === 'phone' ? 'grid' : 'none') || Math.abs(s.top - 58) > 1 || s.btn !== 'true') errors.push(`${dev}: the Stories screen is not as ever (${JSON.stringify(s)})`);
      await ev(() => HOST.closePicker());
    });
    if (dev === 'phone') await step('focus mode: #focus=off gives the layout as ever, and Focus view on the Stories screen brings it back', async () => {
      await fp.goto(base + 'index.html#airports&t=20&focus=off');
      await fp.waitForFunction(ready, null, { timeout: 60000 });
      await fp.waitForTimeout(300);
      const s = await ev(() => ({ on: HOST.focus.on(), focus: HOST.focus(), body: document.body.classList.contains('focus'), panel: getComputedStyle(document.getElementById('panel')).display,
        h: document.getElementById('panel').getBoundingClientRect().height, fc: [...document.querySelectorAll('.fc:not(#fcMore), #subs, #chtitle')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id), kept: localStorage.getItem('pageFocus') }));   // (More: the narrow top bar's)
      if (s.on || s.focus || s.body || s.panel === 'none' || s.h < 100 || s.fc.length || s.kept !== 'off') errors.push(`#focus=off: ${JSON.stringify(s)}`);
      await ev(() => HOST.openPicker()); await fp.click('#btnFocus'); await ev(() => HOST.closePicker());
      await fp.waitForFunction(() => HOST.focus(), null, { timeout: 8000 }).catch(() => {});
      if (!await ev(() => HOST.focus() && localStorage.getItem('pageFocus') === 'on')) errors.push('Focus view on the Stories screen did not turn focus mode on');
    });
    await ctx.close();
  }
  // Phones and tablets (HOST.handheld, HOST.hist): the top bar fits at 320, 360, 390 and 430 px and on an iPad either way
  // round (no overflow, no button's text clipped, nothing overlapping) on the Stories screen, in a story with focus mode
  // on and off and in explore mode; AR in focus mode's top bar where the phone has it and not where it has none; the AR
  // invitation once per device (not again after a reload); the back button (a story opened from the Stories screen is an
  // entry of its own; back closes Text first; forward goes back in); full screen asked for within the tap that opens a
  // story (a stub counts it), never with a pretend headset session, its toggle in More only where the browser has full
  // screen; the iPhone's Home Screen tip once (an iPhone without full screen) and never when opened from the Home Screen;
  // the timeline's touch strip at least 20 px from the screen's edges
  {
    const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
    const fakeXR = (ar, vr) => `Object.defineProperty(navigator, 'xr', { configurable: true, value: { isSessionSupported: m => Promise.resolve(m === 'immersive-ar' ? ${ar} : m === 'immersive-vr' ? ${vr} : false), requestSession: () => Promise.reject(new DOMException('a pretend phone', 'NotSupportedError')), addEventListener() {}, removeEventListener() {} } });`;
    const fsStub = 'Element.prototype.requestFullscreen = function () { window.__fs = (window.__fs || 0) + 1; return Promise.resolve(); };';
    const noFs = "Object.defineProperty(Document.prototype, 'fullscreenEnabled', { configurable: true, get: () => false }); delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen;";
    const open = async (opts, init, hash) => {
      const ctx = await browser.newContext(opts);
      for (const s of init) await ctx.addInitScript(s);
      const p = await ctx.newPage();
      watch(p);
      await p.goto(base + 'index.html' + hash);
      // (v219: the start page starts no story; these steps go into one behind the Stories screen, as the boot made until
      // v218: the first story run there without closing it)
      await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.handheld && (HOST.cur || (HOST.picking && HOST.list.length)), null, { timeout: 60000 });
      await p.evaluate(async () => { if (!HOST.cur) { const m = HOST.list.find(s => !s.intro); await HOST.load(m.key); HOST.run(m); } });
      await p.waitForFunction(() => HOST.cur, null, { timeout: 60000 });
      return { ctx, p };
    };
    const frames = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const topBad = p => p.evaluate(() => {
      const t = document.getElementById('top'), out = [], vw = innerWidth;
      if (t.scrollWidth > t.clientWidth + 0.5) out.push(`the bar is ${t.scrollWidth} px wide in ${t.clientWidth}`);
      for (const e of t.children) {
        if (e.id === 'fcMenu' || getComputedStyle(e).display === 'none') continue;
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > vw + 0.5) out.push(`${e.id || e.className} outside the page`);
        if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 0.5) out.push(`${e.id}'s text clipped ("${e.textContent}")`);
      }
      const b = t.querySelector('.brand');
      if (b.clientWidth + 0.5 < Math.min(b.scrollWidth, 60)) out.push(`the title squeezed to ${b.clientWidth} px`);
      return out;
    });
    const shown = (p, id) => p.evaluate(id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; }, id);
    const modes = [['the Stories screen', () => { HOST.openPicker(); }], ['a story, focus mode on', () => { HOST.closePicker(); HOST.focus.set(true); HOST.cur.collab.APP.enterStory(20); }],
      ['a story, focus mode off', () => { HOST.focus.set(false); }], ['explore mode, focus mode off', () => { HOST.cur.collab.APP.enterExplore(); }],
      ['explore mode, focus mode on', () => { HOST.focus.set(true); }]];
    await step('phones: the top bar fits at 320, 360, 390 and 430 px (AR and VR, Install, the sound), AR always in it', async () => {
      const { ctx, p } = await open(phone, [fakeXR(true, true)], '#stories');
      await p.waitForFunction(() => HOST.picking && HOST.handheld.state().ar && !document.getElementById('btnVR').hidden, null, { timeout: 30000 }).catch(() => {});
      await p.evaluate(() => { document.getElementById('btnInstall').hidden = false; });   // (as when the browser offers to install)
      for (const [name, f] of modes) {
        await p.evaluate(f);
        for (const w of [320, 360, 390, 430]) {
          await p.setViewportSize({ width: w, height: 800 }); await frames(p);
          for (const b of await topBad(p)) errors.push(`${w} px, ${name}: ${b}`);
          if (!await shown(p, 'btnAR')) errors.push(`${w} px, ${name}: AR is not in the top bar`);
          if (/focus mode on/.test(name)) for (const b of await bars(p)) errors.push(`${w} px, ${name}: ${b}`);
        }
      }
      // More: what has no room, and Focus view in a story; on the Stories screen it opens there
      await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { HOST.focus.set(false); HOST.cur.collab.APP.enterStory(20); }); await frames(p);
      await p.click('#fcMore');
      const m = await p.evaluate(() => [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent));
      for (const want of ['Explore now', 'Install', 'Focus view: off']) if (!m.includes(want)) errors.push(`More holds ${m.join(', ')}: no ${want}`);
      await p.click('#fcMore');
      await p.evaluate(() => HOST.openPicker()); await frames(p);
      await p.click('#fcMore');
      const pk = await p.evaluate(() => ({ picking: HOST.picking, open: !document.getElementById('fcMenu').hidden, items: [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent) }));
      if (!pk.picking || !pk.open || !pk.items.includes('Explore now') || pk.items.includes('Focus view: off')) errors.push(`More on the Stories screen: ${JSON.stringify(pk)}`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);   // (back there leaves the page: nothing of ours is under it)
      if (await p.evaluate(() => !document.getElementById('fcMenu').hidden || !HOST.picking)) errors.push('Escape on the Stories screen did not close More first');
      await ctx.close();
    });
    await step('tablets: the top bar fits on an iPad (1180 x 820 and 820 x 1180)', async () => {
      const { ctx, p } = await open({ viewport: { width: 1180, height: 820 }, hasTouch: true }, [], '#stories');
      await p.waitForFunction(() => HOST.picking, null, { timeout: 30000 });
      for (const [name, f] of modes) {
        await p.evaluate(f);
        for (const [w, h] of [[1180, 820], [820, 1180]]) {
          await p.setViewportSize({ width: w, height: h }); await frames(p);
          for (const b of await topBad(p)) errors.push(`iPad ${w} x ${h}, ${name}: ${b}`);
        }
      }
      await ctx.close();
    });
    await step('phones: AR in focus mode\'s top bar only where the phone has it; the invitation once', async () => {
      const { ctx, p } = await open(phone, [fakeXR(true, false)], '#airports&t=1');
      await p.waitForFunction(ready, null, { timeout: 60000 });
      await p.waitForFunction(() => HOST.handheld.state().ar, null, { timeout: 10000 }).catch(() => {});
      const a = await p.evaluate(() => ({ focus: HOST.focus(), text: document.getElementById('btnAR').innerText.trim() }));
      if (!a.focus || !await shown(p, 'btnAR') || a.text !== 'AR') errors.push(`AR is not in focus mode's top bar (${JSON.stringify(a)})`);
      const card = () => p.waitForFunction(() => !document.getElementById('hhCard').hidden, null, { timeout: 15000 }).then(() => true, () => false);
      if (!await card()) errors.push('no AR invitation as the story opened');
      else {
        const c = await p.evaluate(() => ({ title: document.getElementById('hhTitle').textContent, go: document.getElementById('hhGo').textContent, kept: localStorage.getItem('arInvite') }));
        if (c.title !== 'See it in your room' || c.go !== 'Enter AR' || !c.kept) errors.push(`the invitation: ${JSON.stringify(c)}`);
        await p.click('#hhNo');
        if (!await p.evaluate(() => document.getElementById('hhCard').hidden)) errors.push('Not now did not close the invitation');
      }
      await p.reload();
      await p.waitForFunction(ready, null, { timeout: 60000 });
      await p.waitForTimeout(5000);
      if (!await p.evaluate(() => document.getElementById('hhCard').hidden)) errors.push('the invitation came again after a reload');
      await ctx.close();
      const n = await open(phone, [fakeXR(false, false)], '#airports&t=1');
      await n.p.waitForFunction(ready, null, { timeout: 60000 });
      await n.p.waitForTimeout(5000);
      if (await shown(n.p, 'btnAR') || !await n.p.evaluate(() => document.getElementById('hhCard').hidden)) errors.push('a phone without AR shows AR or the invitation');
      await n.ctx.close();
    });
    await step('phones: back returns to the Stories screen and closes Text first; full screen asked for within the tap, not in a headset session', async () => {
      const { ctx, p } = await open(phone, [fsStub, fakeXR(false, false)], '#stories');   // (Enter VR below asks a pretend WebXR)
      await p.waitForFunction(() => HOST.picking, null, { timeout: 30000 });
      const st = () => p.evaluate(() => ({ picking: HOST.picking, key: HOST.curKey, hash: location.hash, up: !!(history.state && history.state.nwUp), text: HOST.focus.text(), fs: window.__fs || 0 }));
      await p.click('#picker [data-story="spatial"]');
      await p.waitForFunction(() => HOST.curKey === 'spatial' && !HOST.picking && HOST.cur.collab.scene(), null, { timeout: 60000 });
      let s = await st();
      if (!s.up || s.hash !== '#spatial' || s.fs !== 1) errors.push(`a story from the Stories screen: ${JSON.stringify(s)} (an entry of its own, full screen asked for once)`);
      await p.evaluate(() => history.back());
      await p.waitForFunction(() => HOST.picking, null, { timeout: 5000 }).catch(() => {});
      s = await st();
      if (!s.picking || s.hash !== '#stories' || s.up) errors.push(`back did not return to the Stories screen (${JSON.stringify(s)})`);
      await p.evaluate(() => history.forward());
      await p.waitForFunction(() => !HOST.picking, null, { timeout: 5000 }).catch(() => {});
      s = await st();
      if (s.picking || s.key !== 'spatial' || s.hash !== '#spatial' || s.fs !== 1) errors.push(`forward did not go back into the story (${JSON.stringify(s)})`);
      await p.click('#fcText');
      await p.evaluate(() => history.back()); await p.waitForTimeout(600);
      s = await st();
      if (s.picking || s.text || !s.up || s.hash !== '#spatial') errors.push(`back with Text open: ${JSON.stringify(s)} (Text closed, still in the story)`);
      // the Stories button goes back to the Stories screen's entry: no entries pile up
      const len = await p.evaluate(() => history.length);
      for (const k of ['airports', 'spatial']) {
        await p.click('#btnOther');
        await p.click(`#picker [data-story="${k}"]`);
        await p.waitForFunction(k => HOST.curKey === k && !HOST.picking && !HOST.busy && HOST.cur.collab.scene(), k, { timeout: 60000 });
      }
      await p.waitForTimeout(600);
      s = await st();
      if (await p.evaluate(() => history.length) !== len || !s.up) errors.push(`the history grew with Stories and a card (${len} entries, then ${await p.evaluate(() => history.length)}; ${JSON.stringify(s)})`);
      // a pretend headset session, and Enter VR just pressed (a session being asked for): no full screen asked for
      await p.evaluate(() => { HOST.session = { visibilityState: 'visible', renderState: {}, addEventListener() {}, removeEventListener() {} }; HOST.openPicker(); });
      await p.click('#picker [data-story="spatial"]');
      await p.evaluate(() => { HOST.session = null; HOST.openPicker(); document.getElementById('btnVR').click(); });
      await p.click('#picker [data-story="spatial"]');
      await p.waitForFunction(() => !HOST.picking, null, { timeout: 10000 }).catch(() => {});
      const fs = await p.evaluate(() => window.__fs);
      if (fs !== 3) errors.push(`full screen asked for ${fs} times (3 taps on a card outside a headset session, then 2 with one or with Enter VR just pressed)`);
      // its toggle in More
      await p.click('#fcMore');
      if (!await p.evaluate(() => [...document.querySelectorAll('#fcMenu button')].some(b => b.textContent === 'Full screen'))) errors.push('no Full screen in More');
      await p.click('#fcMore');
      // the timeline's touch strip clear of the edges, focus mode on and off
      for (const on of [true, false]) {
        await p.evaluate(on => HOST.focus.set(on), on); await frames(p);
        const r = await p.evaluate(() => { const r = document.getElementById('track').getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, h: r.height }; });
        if (r.l < 20 || r.r < 20 || r.h < 24) errors.push(`the timeline (focus mode ${on ? 'on' : 'off'}) is ${Math.round(r.l)} and ${Math.round(r.r)} px from the edges, ${Math.round(r.h)} px tall`);
      }
      await ctx.close();
      const n = await open(phone, [noFs], '#airports&t=1');
      await n.p.waitForFunction(ready, null, { timeout: 60000 });
      await n.p.click('#fcMore');
      if (await n.p.evaluate(() => [...document.querySelectorAll('#fcMenu button')].some(b => /full screen/i.test(b.textContent)))) errors.push('Full screen in More where the browser has none');
      await n.ctx.close();
    });
    await step('iPhone: the Home Screen tip once, not again, never when opened from the Home Screen', async () => {
      const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
      const noXR = "Object.defineProperty(navigator, 'xr', { configurable: true, value: undefined });";
      const { ctx, p } = await open({ ...phone, userAgent: ua }, [noFs, noXR], '#airports&t=1');
      await p.waitForFunction(ready, null, { timeout: 60000 });
      const tip = await p.waitForFunction(() => !document.getElementById('hhCard').hidden, null, { timeout: 15000 }).then(() => true, () => false);
      const t = await p.evaluate(() => ({ text: document.getElementById('hhText').textContent, go: document.getElementById('hhGo').hidden, kept: localStorage.getItem('homeTip'), ar: getComputedStyle(document.getElementById('btnAR')).display }));
      if (!tip || !/Share, then Add to Home Screen/.test(t.text) || !t.go || !t.kept || t.ar !== 'none') errors.push(`the iPhone tip: ${tip} ${JSON.stringify(t)}`);
      await p.evaluate(() => HOST.handheld.close());
      await p.reload();
      await p.waitForFunction(ready, null, { timeout: 60000 });
      await p.waitForTimeout(5000);
      if (!await p.evaluate(() => document.getElementById('hhCard').hidden)) errors.push('the iPhone tip came again after a reload');
      await ctx.close();
      const s = await open({ ...phone, userAgent: ua }, [noFs, noXR, "Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });"], '#airports&t=1');
      await s.p.waitForFunction(ready, null, { timeout: 60000 });
      await s.p.waitForTimeout(5000);
      if (!await s.p.evaluate(() => document.getElementById('hhCard').hidden)) errors.push('the iPhone tip shows on the Home Screen app');
      await s.ctx.close();
    });
  }
  await step('focus mode: a desktop page is off and as ever', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 } }), dp = await ctx.newPage();
    watch(dp);
    await dp.goto(base + 'index.html#airports&t=20');
    await dp.waitForFunction(ready, null, { timeout: 60000 });
    await dp.waitForTimeout(300);
    const s = await dp.evaluate(() => {
      const r = id => document.getElementById(id).getBoundingClientRect();
      return { on: HOST.focus.on(), focus: HOST.focus(), body: document.body.classList.contains('focus'), top: r('top').height, panel: [r('panel').left, r('panel').top, r('panel').width > 300],
        fc: [...document.querySelectorAll('.fc, #subs, #chtitle')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id), names: [...document.querySelectorAll('#track .name')].filter(e => getComputedStyle(e).display !== 'none').length };
    });
    if (s.on || s.focus || s.body || Math.abs(s.top - 58) > 1 || s.panel[0] !== 22 || s.panel[1] !== 66 || !s.panel[2] || s.fc.length || s.names < 5) errors.push(`a desktop page: ${JSON.stringify(s)}`);
    await ctx.close();
  });
});
// The narration off by default everywhere (v404; the owner, 24 December 2026: "please put narration sounds to default off
// everywhere"), on a fresh device, also one whose old keys said on: Sound pressed gives the effects and no voice (its
// recording not decoded), the bar's Narration button beside it the voice, kept over a reload; with the sound off a press
// of it turns both on; a fresh headset session has the sound on and no voice; a phone's foot bar has it as an icon and
// More in words. What is heard and how the switches work together in full: tools/audio.mjs
block('narration off', async () => {
  const up = () => HOST.cur && HOST.cur.collab.scene() && document.getElementById('loading').classList.contains('gone');
  const make = async (opts, hash = 'airports') => {
    const ctx = await browser.newContext(opts), p = await ctx.newPage();
    await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('narrationOn', 'on'); localStorage.setItem('xrNarration', 'on'); } } catch (e) { /* storage blocked */ } });
    p.on('pageerror', e => errors.push(e.stack || e.message));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.goto(base + 'index.html#' + hash);
    await p.waitForFunction(up, null, { timeout: 60000 });
    await p.waitForFunction(() => HOST.cur.peek('!!AUD && AUD.state') === 'ok' && !!HOST.sfx.state, null, { timeout: 30000 });
    return { ctx, p };
  };
  // [the sound off, the two buttons' words, the narration's switch, an effect plays, the voice is heard, decoded or not]
  const now = p => p.evaluate(() => { const s = document.getElementById('btnSound'), v = document.getElementById('btnVoice');
    return [HOST.audio.muted, s.textContent, v.hidden ? 'hidden' : v.textContent, v.getAttribute('aria-pressed'), HOST.xr.voice(), !!HOST.sfx.play('notice', { force: true }), HOST.audio.speaking(), HOST.cur.peek('AUD.decode') === 'idle'].join(); });
  const voice = (p, on) => p.waitForFunction(on => HOST.audio.speaking() === on, on, { timeout: 30000 }).then(() => true, () => false);
  await step('narration off: a fresh page, Sound gives the effects and no voice, Narration the voice, kept over a reload; both on by one press', async () => {
    const { ctx, p } = await make({ viewport: { width: 1280, height: 800 } }), out = [];
    try {
      out.push(await now(p));
      await p.click('#btnSound');
      await p.waitForFunction(() => document.getElementById('btnSound').textContent === 'Sound on', null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(1500);
      out.push(await now(p));
      await p.click('#btnVoice');
      if (!await voice(p, true)) errors.push('Narration pressed: no voice');
      out.push(await now(p));
      await p.reload();
      await p.waitForFunction(up, null, { timeout: 60000 });
      // (both saved on, no tap yet: Sound waits for one, nothing sounds and Narration says so; the first press of it only starts
      // the sound, the next turns the voice off: the review of v404)
      const both = () => p.evaluate(() => [HOST.audio.muted, HOST.xr.voice(), document.getElementById('btnSound').textContent, document.getElementById('btnVoice').textContent, document.getElementById('btnVoice').getAttribute('aria-pressed'), localStorage.getItem('narrationOn'), localStorage.getItem('narrationOn2')].join());
      out.push((await both()).replace('Sound loading', 'Play sound'));   // (the recording still coming in, or in: nothing sounds either way)
      await p.click('#btnVoice');
      if (!await voice(p, true)) errors.push('Narration pressed after a reload with both on: no voice');
      out.push(await both());
      await p.waitForTimeout(1000);
      await p.click('#btnVoice');
      out.push(await p.evaluate(() => [HOST.audio.muted, HOST.xr.voice(), document.getElementById('btnVoice').textContent].join()));
      await p.evaluate(() => HOST.audio.mute(true));
      await p.click('#btnVoice');
      if (!await voice(p, true)) errors.push('Narration pressed with the sound off: no voice');
      out.push(await p.evaluate(() => [HOST.audio.muted, HOST.xr.voice(), document.getElementById('btnSound').textContent, document.getElementById('btnVoice').textContent].join()));
      const want = ['true,Sound off,Narration off,false,false,false,false,true', 'false,Sound on,Narration off,false,false,true,false,true', 'false,Sound on,Narration on,true,true,true,true,false',
        'false,true,Play sound,Narration off,false,,on', 'false,true,Sound on,Narration on,true,,on', 'false,false,Narration off', 'false,true,Sound on,Narration on'];
      want.forEach((w, i) => { if (out[i] !== w) errors.push(`narration off, look ${i + 1}: ${out[i]}, not ${w}`); });
    } finally { await ctx.close(); }
  });
  await step('narration off: a fresh headset session has the sound on and no voice', async () => {
    const { ctx, p } = await make({ viewport: { width: 640, height: 400 } });
    try {
      await p.mouse.click(320, 200);   // (Enter VR is a tap: the engines start)
      const r = await p.evaluate(async () => {
        const s = new EventTarget(); s.visibilityState = 'visible'; HOST.session = s;
        HOST.cur.peek('APP.playing || APP.togglePlay()');
        await new Promise(r => setTimeout(r, 2000));
        const out = [HOST.audio.muted, HOST.xr.voice(), HOST.xr.voiceWhy(), HOST.cur.peek('AUD.label()'), HOST.audio.speaking(), localStorage.getItem('xrNarration')].join();
        HOST.session = null; s.dispatchEvent(new Event('end')); return out;
      });
      if (r !== 'false,false,own,Narration off,false,') errors.push('a fresh headset session: ' + r);
    } finally { await ctx.close(); }
  });
  // (the two stories with a recording in each language: the button beside Sound in both, the voice the language's own, and a
  // change of language with the voice off leaves it off, with it on goes over to the other recording)
  await step('narration off: a story in two languages (pass, pass3d), in each its own voice and only once Narration is on; a change of language keeps the switch', async () => {
    for (const key of ['pass', 'pass3d']) for (const lang of ['en', 'de']) {
      const { ctx, p } = await make({ viewport: { width: 1280, height: 800 } }, `${key}&lang=${lang}`), other = lang === 'en' ? 'de' : 'en', out = [];
      try {
        const look = () => p.evaluate(() => { const v = document.getElementById('btnVoice');
          return [v.hidden ? 'hidden' : v.textContent, HOST.xr.voice(), HOST.audio.speaking(), HOST.cur.peek('LANG'), (HOST.cur.peek('narrationFile()').match(/narration[^/?]*\.mp3/) || [''])[0], HOST.cur.peek('AUD.decode') === 'idle'].join(); });
        const file = l => l === 'en' ? 'narration.mp3' : 'narration-de.mp3';
        const loaded = () => p.waitForFunction(() => HOST.cur.peek('AUD.state') === 'ok', null, { timeout: 30000 });
        await p.click('#btnSound');
        await p.waitForFunction(() => document.getElementById('btnSound').textContent === 'Sound on', null, { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(1000);
        out.push(await look());
        await p.evaluate(l => { HOST.cur.peek(`setLang('${l}')`); }, other); await loaded(); await p.waitForTimeout(500);
        out.push(await look());
        await p.evaluate(l => { HOST.cur.peek(`setLang('${l}')`); }, lang); await loaded();
        await p.click('#btnVoice');
        if (!await voice(p, true)) errors.push(`${key} in ${lang}: Narration pressed, no voice`);
        out.push(await look());
        await p.evaluate(l => { HOST.cur.peek(`setLang('${l}')`); }, other); await loaded();
        if (!await voice(p, true)) errors.push(`${key} from ${lang} to ${other}: no voice`);
        out.push(await look());
        const want = [`Narration off,false,false,${lang},${file(lang)},true`, `Narration off,false,false,${other},${file(other)},true`, `Narration on,true,true,${lang},${file(lang)},false`, `Narration on,true,true,${other},${file(other)},false`];
        want.forEach((w, i) => { if (out[i] !== w) errors.push(`${key} in ${lang}, look ${i + 1}: ${out[i]}, not ${w}`); });
      } finally { await ctx.close(); }
    }
  });
  await step('narration off: a phone has it in the foot bar and, in words, in More', async () => {
    const { ctx, p } = await make({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      const look = () => p.evaluate(() => { const f = document.getElementById('fcVoice'), b = document.getElementById('bar').getBoundingClientRect(), r = f.getBoundingClientRect();
        return [getComputedStyle(f).display !== 'none' && r.width >= 30 && r.left >= b.left && r.right <= b.right, f.dataset.s, f.getAttribute('aria-label'), HOST.audio.muted, HOST.xr.voice()].join(); });
      const a = await look();
      await p.click('#fcMore');
      const m = await p.evaluate(() => [...document.querySelectorAll('#fcMenu button')].map(b => b.textContent));
      await p.click('#fcMore');
      await p.click('#fcVoice');
      const heard = await voice(p, true), b = await look();
      if (a !== 'true,off,Narration off,true,false' || !m.includes('Narration off') || !heard || b !== 'true,on,Narration on,false,true') errors.push('a phone: ' + JSON.stringify([a, m, heard, b]));
      await p.evaluate(() => HOST.openPicker());
      await p.click('#fcMore');
      const pk = await p.evaluate(() => [getComputedStyle(document.getElementById('btnVoice')).display, [...document.querySelectorAll('#fcMenu button')].some(b => /Narration/.test(b.textContent))].join());
      if (pk !== 'none,false') errors.push('Narration on a phone\'s Stories screen: ' + pk);
    } finally { await ctx.close(); }
  });
});
// Controllers after standby (v130, HOST.inputsGuard in index.html; the owner, 10 November 2026: "Sometimes the right
// controller cannot click after standby and only going quest menu and back lets it click again"). A pretend Quest's VR
// session through three.js r128's own WebXR path (the airports story's own xrStart; its frames driven by the test through
// the session's requestAnimationFrame, so the shell's guard runs before the story's frame as on a headset): two Touch
// controllers with gamepads, whose presses the session announces as a browser does (selectstart before the frame's
// callbacks; select and selectend as it comes up), or does not. What reaches three.js's controllers (the story's) and the
// session's listeners after the shell's is recorded
function CTRL_FAKE() {
  try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('arInvite', 'shown'); } catch (e) { /* storage blocked */ }
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const tr = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov * Math.PI / 360); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const F = window.__ctl = { session: null, got: [], sess: [] };
  // (the head, its views and the controllers' rays and grips, in the head's frame, through the seat: window.__xrSeat, see XR_SEAT)
  const seat = () => window.__xrSeat || { m: m => m, H: 0, pose: null };
  const pose = (m, q) => { const S = seat(); return { transform: S.pose ? S.pose(m) : { matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: q || { x: 0, y: 0, z: 0, w: 1 } } }; };
  const head = m => { const S = seat(); return S.m(m, S.H); };
  const space = o => Object.assign({ addEventListener() {}, removeEventListener() {} }, o);
  class Session extends EventTarget {
    constructor(mode, feats) {
      super(); this.mode = mode; this.renderState = { depthNear: 0.1, depthFar: 1000, baseLayer: null }; this.inputSources = []; this.visibilityState = 'visible';
      this.environmentBlendMode = 'opaque'; this.enabledFeatures = feats; this.cbs = new Map(); this.n = 0;
    }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(type) { return space({ type, floor: type === 'local-floor' }); }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.set(id, cb); return id; }
    cancelAnimationFrame(id) { this.cbs.delete(id); }
    async end() { if (this.ended) return; this.ended = true; this.dispatchEvent(new Event('end')); }
  }
  window.XRSession = Session;
  WebGL2RenderingContext.prototype.makeXRCompatible = function () { return Promise.resolve(); };
  window.XRWebGLLayer = class { constructor(s, gl) { this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.framebuffer = null; this.antialias = true; }
    getViewport(v) { const w = this.framebufferWidth / 2; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: this.framebufferHeight }; } };
  const views = [-0.032, 0.032].map((x, i) => ({ eye: i ? 'right' : 'left', projectionMatrix: persp(90, 0.5, 0.05, 100), transform: null, x }));
  F.frame = () => (views.forEach(v => { v.transform = pose(head(tr(v.x, 0, 0))).transform; }), {
    session: F.session,
    getViewerPose: () => Object.assign(pose(head(ident())), { views }),
    getPose: s => (s && s.ray ? pose(head(s.ray), s.q) : s && s.floor ? pose(tr(0, seat().H - 1.6, 0)) : null),
    getJointPose: () => null,
  });
  F.step = (n = 1) => { for (let i = 0; i < n; i++) { const cbs = [...F.session.cbs.values()]; F.session.cbs.clear(); const fr = F.frame(); for (const cb of cbs) cb(performance.now(), fr); } };
  // a Touch controller held in front of you, a little down, pointing at the floor (nothing of the story there; its ray
  // and grip at x)
  F.down = x => new Float32Array([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, x, -0.4, -0.3, 1]);
  const DOWN = { x: -Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };
  F.mk = (hand, x) => ({ handedness: hand, targetRayMode: 'tracked-pointer', profiles: ['oculus-touch-v3', 'generic-trigger-squeeze-thumbstick'],
    gamepad: { id: '', mapping: 'xr-standard', axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] },
    targetRaySpace: space({ ray: F.down(x), q: DOWN }), gripSpace: space({ ray: F.down(x), q: DOWN }) });
  // a session event as the browser fires it (here: before the frame's callbacks)
  F.ev = (type, o) => { const e = new Event(type); Object.assign(e, o); F.session.dispatchEvent(e); };
  F.sources = list => { const s = F.session, old = s.inputSources; s.inputSources = list; F.ev('inputsourceschange', { session: s, added: list.filter(x => !old.includes(x)), removed: old.filter(x => !list.includes(x)) }); };
  F.vis = v => { F.session.visibilityState = v; F.ev('visibilitychange', { session: F.session }); };
  // a button down or up (k: 0 the trigger, 1 the grip); real: the session says so too (its start, or its select and end)
  F.btn = (x, k, down, real) => {
    const b = x.gamepad.buttons[k]; b.pressed = down; b.value = down ? 1 : 0;
    if (!real) return;
    const n = k ? 'squeeze' : 'select', o = { inputSource: x, frame: F.frame() };
    if (down) F.ev(n + 'start', o); else { F.ev(n, o); F.ev(n + 'end', o); }
  };
  // what reaches three.js's two controllers (the story's), and the session's listeners after the shell's (a synthetic one
  // marked *)
  F.listen = () => {
    const T = ['connected', 'disconnected', 'selectstart', 'select', 'selectend', 'squeezestart', 'squeeze', 'squeezeend'];
    for (const i of [0, 1]) { const g = HOST.renderer.xr.getController(i); for (const t of T) g.addEventListener(t, () => F.got.push(i + ' ' + t)); }
    for (const t of T.slice(2)) F.session.addEventListener(t, e => F.sess.push(t + (e.synthetic ? '*' : '')));
  };
  Object.defineProperty(navigator, 'xr', { configurable: true, value: {
    isSessionSupported: async m => m === 'immersive-vr', addEventListener() {}, removeEventListener() {},
    requestSession: async (mode, init) => { const s = new Session(mode, ['viewer', 'local', ...(init.optionalFeatures || [])]); F.session = s; return s; } } });
}
block('controllers after standby', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const cp = await ctx.newPage();
  cp.on('pageerror', e => errors.push('controllers after standby: ' + (e.stack || e.message)));
  cp.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && /a press given again|announcing the controllers/.test(m.text())) errors.push('controllers after standby: ' + m.text()); else if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('controllers after standby: ' + m.text()); });
  await cp.addInitScript(CTRL_FAKE);
  const bad = [], fail = s => bad.push(s);
  // frames (n), or frames for ms of real time (a press unheard for 300 ms is missed)
  const fr = n => cp.evaluate(n => window.__ctl.step(n), n || 1);
  const wait = async ms => { await cp.waitForTimeout(ms); await fr(1); };
  const st = () => cp.evaluate(() => HOST.inputsGuard.state());
  const seen = () => cp.evaluate(() => { const F = window.__ctl; return { got: F.got.splice(0), sess: F.sess.splice(0) }; });
  const logs = ev => cp.evaluate(ev => window.__collabLog.filter(e => e.ev === ev), ev);
  const btn = (who, k, down, real) => cp.evaluate(([who, k, down, real]) => window.__ctl.btn(window.__ctl[who], k, down, real), [who, k, down, !!real]);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // a press: down, frames, up, frames (real: the session announces it)
  const press = async (who, k, real) => { await btn(who, k, true, real); await fr(2); await btn(who, k, false, real); await fr(2); };
  const R1 = ['1 selectstart', '1 select', '1 selectend'], Q1 = ['1 squeezestart', '1 squeeze', '1 squeezeend'];
  // the menu open at Settings, the right controller's ray on its Subtitles row (what the ray hits: 'subs'); and back
  const aimSubs = () => cp.evaluate(() => {
    const F = window.__ctl, V = THREE.Vector3;
    HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); F.step(3);
    const r = HOST.collab.menuFind('subs'), S = HOST.collab.overlay().panel;
    if (!r) return 'no subs row';
    F.step(2);
    // (the ray is held in the head's frame, which the seat puts off the origin and turned: aimed in the world from the hand
    // where the headset has it, then given back in the head's frame)
    const Z = window.__xrSeat, Sm = new THREE.Matrix4().fromArray(Z.m(new THREE.Matrix4().elements, Z.H));
    const p = S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.vis) * S.mw * S.h / S.w, 0)), o = new V(0.2, -0.3, -0.2).applyMatrix4(Sm);
    const m = Sm.clone().invert().multiply(new THREE.Matrix4().lookAt(o, p, new V(0, 1, 0)).setPosition(o)), q = new THREE.Quaternion().setFromRotationMatrix(m);
    F.R.targetRaySpace.ray = Float32Array.from(m.elements); F.R.targetRaySpace.q = { x: q.x, y: q.y, z: q.z, w: q.w };
    F.step(3);
    const h = HOST.collab.internals().hov.get(1), hit = h && h.target.kind === 'panel' ? S.at(h.x, h.y) : null;
    return hit ? hit.id : 'pointed at ' + JSON.stringify(h && h.target);
  });
  const aimDown = () => cp.evaluate(() => { HOST.collab.panelOpen(false); const F = window.__ctl; F.R.targetRaySpace.ray = F.down(0.2); F.R.targetRaySpace.q = { x: -Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }; F.step(2); });
  const flush = async () => { if (bad.length) errors.push(...bad.splice(0).map(b => 'controllers after standby: ' + b)); };

  await step('controllers after standby: a VR session through three.js\'s own path; the controllers the browser announces reach the story; real presses (trigger and grip, an event a frame before the gamepad shows it) are given once and nothing is ever given again', async () => {
    await cp.goto(base + 'index.html#airports');
    await cp.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 40000 });
    await cp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
    await cp.waitForFunction(() => window.__ctl.session && window.__ctl.session.cbs.size && HOST.session === window.__ctl.session, null, { timeout: 20000 });
    await cp.evaluate(() => { const F = window.__ctl; F.step(3); F.listen(); F.L = F.mk('left', -0.2); F.R = F.mk('right', 0.2); F.sources([F.L, F.R]); F.step(2); });
    const c0 = await seen(), src = await cp.evaluate(() => { const c = HOST.cur.peek('XR.ctrls'); return [c[0].src === window.__ctl.L, c[1].src === window.__ctl.R]; });
    if (!same(c0.got.sort(), ['0 connected', '1 connected']) || src.join() !== 'true,true') fail('the controllers announced: ' + JSON.stringify({ c0, src }));
    await press('R', 0, true); await press('R', 1, true); await press('L', 0, true);
    await wait(350);
    const c1 = await seen();
    if (!same(c1.got, [...R1, ...Q1, '0 selectstart', '0 select', '0 selectend']) || c1.sess.some(t => t.endsWith('*'))) fail('real presses: ' + JSON.stringify(c1));
    // the session's event a frame before the gamepad shows the press
    await cp.evaluate(() => { const F = window.__ctl; F.ev('selectstart', { inputSource: F.R, frame: F.frame() }); F.step(1); F.btn(F.R, 0, true); F.step(1); });
    await wait(350); await btn('R', 0, false, true); await fr(2);
    const c2 = await seen(), s2 = await st();
    if (!same(c2.got, R1) || s2.missed || s2.synth || s2.fixes || s2.armed.length) fail('an event a frame before the gamepad shows the press: ' + JSON.stringify({ c2, s2 }));
    await flush();
  });

  await step('controllers after standby: a controller replaced without an event two minutes after waking is announced once the change has stood a frame (logged), and a select on it reaches the story\'s controller; one the browser announces a frame late is not announced again', async () => {
    await cp.evaluate(() => { const F = window.__ctl; F.vis('hidden'); F.vis('visible'); F.step(2); HOST.inputsGuard.wokeAgo(120000); F.R2 = F.mk('right', 0.2); F.session.inputSources = [F.L, F.R2]; F.step(1); });
    const s0 = await st();
    await fr(1);
    const s1 = await st(), c1 = await seen(), lg = (await logs('inputs replaced')).slice(-1)[0] || {};
    const src = await cp.evaluate(() => HOST.cur.peek('XR.ctrls')[1].src === window.__ctl.R2);
    if (s0.fixes !== 0 || s1.fixes !== 1 || !same(c1.got, ['1 disconnected', '1 connected']) || !src || lg.added !== 1 || lg.removed !== 1 || !(lg.woke >= 119 && lg.woke < 130))
      fail('replaced two minutes after waking: ' + JSON.stringify({ s0, s1, c1, src, lg }));
    await cp.evaluate(() => { window.__ctl.R = window.__ctl.R2; });
    await press('R', 0, true); await wait(350);
    const c2 = await seen(), s2 = await st();
    if (!same(c2.got, R1) || s2.missed || s2.synth) fail('a select on the controller announced again: ' + JSON.stringify({ c2, s2 }));
    // replaced again, the browser's own event a frame late: nothing announced here
    await cp.evaluate(() => { const F = window.__ctl, R3 = F.mk('right', 0.2), old = F.R; F.session.inputSources = [F.L, R3]; F.step(1); F.ev('inputsourceschange', { session: F.session, added: [R3], removed: [old] }); F.R = R3; F.step(2); });
    const s3 = await st(), c3 = await seen();
    if (s3.fixes !== 1 || !same(c3.got, ['1 disconnected', '1 connected'])) fail('announced by the browser a frame late: ' + JSON.stringify({ s3, c3 }));
    await flush();
  });

  await step('controllers after standby: a trigger press with no selectstart is a missed press (logged, that controller armed); its next presses are given once each (selectstart, select and selectend at the story\'s controller, the menu\'s button pressed once); a real selectstart disarms it, that press not doubled, also when it comes after the frame that gave it', async () => {
    await btn('R', 0, true); await fr(1); await wait(350);
    const s0 = await st(), lg = (await logs('press missed')).slice(-1)[0] || {};
    await btn('R', 0, false); await fr(2);
    const c0 = await seen();
    if (s0.missed !== 1 || !same(s0.armed, ['right select']) || c0.got.length || lg.hand !== 'right' || lg.kind !== 'select' || lg.came !== 'event' || !(lg.woke >= 119) || lg.vis !== 'visible' || !/oculus-touch-v3/.test(lg.profiles) || lg.mapped !== true)
      fail('the missed press: ' + JSON.stringify({ s0, c0, lg }));
    // given: its start as it goes down, its select and end as it comes up, once
    await btn('R', 0, true); await fr(1);
    const c1 = await seen();
    await btn('R', 0, false); await fr(1);
    const c2 = await seen(), s2 = await st();
    if (!same(c1.got, ['1 selectstart']) || !same(c1.sess, ['selectstart*']) || !same(c2.got, ['1 select', '1 selectend']) || !same(c2.sess, ['select*', 'selectend*']) || s2.synth !== 1 || !same(s2.armed, ['right select']))
      fail('the next press given: ' + JSON.stringify({ c1, c2, s2 }));
    // a given press on the menu's Subtitles button: toggled once
    const aim = await aimSubs();
    const subs0 = await cp.evaluate(() => HOST.xr.subs());
    await press('R', 0); await fr(2);
    const subs1 = await cp.evaluate(() => HOST.xr.subs()), c3 = await seen();
    if (aim !== 'subs' || subs1 === subs0 || !same(c3.got, R1)) fail('a given press on the menu\'s Subtitles: ' + JSON.stringify({ aim, subs0, subs1, c3 }));
    // the session's own selectstart again: armed no more, that press given once (by the session)
    await press('R', 0, true); await fr(2);
    const subs2 = await cp.evaluate(() => HOST.xr.subs()), c4 = await seen(), s4 = await st(), back = (await logs('press back')).slice(-1)[0] || {};
    if (subs2 === subs1 || !same(c4.got, R1) || c4.sess.some(t => t.endsWith('*')) || s4.armed.length || s4.synth !== 2 || back.given !== 2 || back.kind !== 'select')
      fail('a real press disarms it, not doubled: ' + JSON.stringify({ subs1, subs2, c4, s4, back }));
    // armed again; a browser whose selectstart comes after the frame that gave the press: stopped (not twice), its own
    // select and end end the press, and it is armed no more
    await btn('R', 0, true); await fr(1); await wait(350); await btn('R', 0, false); await fr(2);
    const s5 = await st(); await seen();
    await btn('R', 0, true); await fr(1);
    await cp.evaluate(() => { const F = window.__ctl; F.ev('selectstart', { inputSource: F.R, frame: F.frame() }); F.step(2); });
    await btn('R', 0, false, true); await fr(2);
    const subs3 = await cp.evaluate(() => HOST.xr.subs()), c5 = await seen(), s6 = await st();
    if (s5.missed !== 2 || !same(s5.armed, ['right select']) || subs3 === subs2 || !same(c5.got, R1) || !same(c5.sess, ['selectstart*', 'select', 'selectend']) || s6.armed.length || s6.synth !== 3)
      fail('a real selectstart after the given one: ' + JSON.stringify({ s5, subs2, subs3, c5, s6 }));
    await aimDown();
    await seen();
    await flush();
  });

  await step('controllers after standby: the grip the same way (a missed squeeze arms it, the next given once: squeezestart, squeeze, squeezeend; a real one disarms it, not doubled)', async () => {
    await btn('R', 1, true); await fr(1); await wait(350); await btn('R', 1, false); await fr(2);
    const s0 = await st(), lg = (await logs('press missed')).slice(-1)[0] || {}, c0 = await seen();
    await press('R', 1);
    const c1 = await seen(), s1 = await st();
    await press('R', 1, true);
    const c2 = await seen(), s2 = await st();
    if (!same(s0.armed, ['right squeeze']) || lg.kind !== 'squeeze' || c0.got.length || !same(c1.got, Q1) || !same(c1.sess, ['squeezestart*', 'squeeze*', 'squeezeend*']) || s1.synth !== 4 ||
      !same(c2.got, Q1) || c2.sess.some(t => t.endsWith('*')) || s2.armed.length)
      fail('the grip: ' + JSON.stringify({ s0, lg, c0, c1, s1, c2, s2 }));
    await flush();
  });

  await step('controllers after standby: a given press\'s own events coming late (select and selectend, or all three, after the frame that ended it) are stopped, the story and the menu getting it once; a real press with the trigger down again at once is its own', async () => {
    const arm = async () => { await btn('R', 0, true); await fr(1); await wait(350); await btn('R', 0, false); await fr(2); };
    const subs = () => cp.evaluate(() => HOST.xr.subs());
    // the session's own events for the press, fired as the next task (after the frame that gave its end)
    const lateEv = types => cp.evaluate(types => { const F = window.__ctl, o = { inputSource: F.R, frame: F.frame() }; for (const t of types) F.ev(t, o); }, types);
    const given = async () => { await btn('R', 0, true); await fr(1); await btn('R', 0, false); await fr(1); };
    // (the window made long here: a story's frame drawn in software can take longer than 250 ms between the frame that
    // gives the end and the events)
    const ms0 = await cp.evaluate(() => { const m = HOST.inputsGuard.lateMs(); HOST.inputsGuard.lateMs(5000); return m; });
    await arm();
    const s0 = await st(), aim = await aimSubs(); await seen();
    const v0 = await subs();
    // given, then the session's select and selectend late: stopped, still armed
    await given(); await lateEv(['select', 'selectend']); await fr(2);
    const v1 = await subs(), c1 = await seen(), s1 = await st();
    // given again, then the session's whole press late (the trigger up): stopped, its start disarming it
    await given(); await lateEv(['selectstart', 'select', 'selectend']); await fr(2);
    const v2 = await subs(), c2 = await seen(), s2 = await st();
    // armed again: given, then at once a real press (the trigger down again as the session says so): its own, once
    await arm(); await seen();
    await given(); await press('R', 0, true); await fr(2);
    const v3 = await subs(), c3 = await seen(), s3 = await st();
    // after the window, a stray select and selectend reach three.js as before (nothing armed, nothing given)
    await aimDown(); await seen();
    await cp.evaluate(ms => HOST.inputsGuard.lateMs(ms), ms0);
    await cp.evaluate(() => new Promise(r => setTimeout(r, 300))); await lateEv(['select', 'selectend']); await fr(2);
    const c4 = await seen(), s4 = await st();
    const G1 = ['selectstart*', 'select*', 'selectend*'];
    if (aim !== 'subs' || v1 === v0 || !same(c1.got, R1) || !same(c1.sess, G1) || s1.synth !== s0.synth + 1 || !same(s1.armed, ['right select']) || s1.stopped !== s0.stopped + 2)
      fail('a late select and selectend: ' + JSON.stringify({ aim, v0, v1, c1, s0, s1 }));
    if (v2 === v1 || !same(c2.got, R1) || !same(c2.sess, G1) || s2.synth !== s0.synth + 2 || s2.armed.length || s2.stopped !== s0.stopped + 5)
      fail('a late selectstart, select and selectend: ' + JSON.stringify({ v1, v2, c2, s2 }));
    if (v3 !== v2 || !same(c3.got, [...R1, ...R1]) || !same(c3.sess, [...G1, 'selectstart', 'select', 'selectend']) || s3.synth !== s0.synth + 3 || s3.armed.length || s3.stopped !== s2.stopped)
      fail('a real press right after a given one: ' + JSON.stringify({ v2, v3, c3, s3 }));
    if (ms0 !== 250 || !same(c4.got, ['1 select', '1 selectend']) || s4.stopped !== s3.stopped || s4.synth !== s3.synth) fail('after the window: ' + JSON.stringify({ ms0, c4, s4 }));
    await flush();
  });

  await step('controllers after standby: a tracked hand untouched; nothing missed or given while the session is not visible, nor for a press held as it comes back', async () => {
    const s0 = await st();
    await cp.evaluate(() => { const F = window.__ctl; F.H = Object.assign(F.mk('left', -0.2), { hand: new Map() }); F.sources([F.H, F.R]); F.step(2); F.btn(F.H, 0, true); F.step(1); });
    await wait(350); await cp.evaluate(() => { window.__ctl.btn(window.__ctl.H, 0, false); window.__ctl.step(2); });
    await cp.evaluate(() => { const F = window.__ctl; F.vis('visible-blurred'); F.step(1); F.btn(F.R, 0, true); F.step(1); });
    await wait(350);
    await cp.evaluate(() => { const F = window.__ctl; F.vis('visible'); F.step(1); });
    await wait(350); await btn('R', 0, false); await fr(2);
    const s1 = await st(), c1 = await seen();
    if (s1.missed !== s0.missed || s1.synth !== s0.synth || s1.armed.length || c1.got.some(t => /select|squeeze/.test(t))) fail('a hand, and a press while not visible: ' + JSON.stringify({ s0, s1, c1 }));
    await cp.evaluate(() => window.__ctl.session.end());
    await flush();
  });
  await ctx.close();
});
// The performance run (v228, perfrun.js, HOST.perfRun; docs/agents/shell.md "The performance run"): a much shortened run;
// v230: developer mode's two cards on the Experiments set (a third page, page and pretend headset). The run itself:
// On a page (#perfrun&prgo=page): two stories and one that fails to load (HOST.load refused for it), one chapter each, a
// second or two a segment, one example scene (the test scene, tiny); the result's shape, the failing story recorded and
// passed over, the settings put back (automatic quality pinned off for the run, xrAuto as it was after), and a reload in
// the middle picked up (the item that was going recorded as failed, the rest run). Then in a pretend headset (FPS_FAKE):
// the run-through in the session (VR in its facts, the read-out drawn, its card's buttons pointable), and the hands-on
// part with one step done, one skipped and an AR step passed over in VR. In pages of their own
block('perf run', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const seed = () => { try { localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('collabAskDefault', 'walk'); } catch (e) { /* storage blocked */ } };
  const SHORT = { chapters: 1, ch: 1.5, ex: 1, tabs: 1, load: 1, settle: 0.5, scene: 1.5, scenes: 'tiny', examples: 'tools/studio/test/examples' };
  const J = JSON.stringify;
  await step('perf run: on a page, two stories, one that fails and a scene: the result\'s shape, the failure passed over, the settings put back, a reload picked up', async () => {
    const bad = [], ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), pp = await ctx.newPage();
    await ctx.addInitScript(seed);
    pp.on('pageerror', e => bad.push('page error: ' + (e.stack || e.message)));
    pp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) bad.push('console: ' + m.text()); });
    try {
      // (automatic quality on as the person has it; the run pins it off)
      await pp.goto(base + 'index.html#airports&aq=on');
      await pp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur, null, { timeout: 60000, polling: 250 });
      const q = new URLSearchParams(Object.assign({ prstories: 'airports,proteins,flock', prchapters: '1', prch: '1.5', prex: '1', prtabs: '1', prload: '1', prsettle: '0.5', prscene: '1.5', prscenes: 'tiny', prexamples: 'tools/studio/test/examples', praq: 'off' })).toString();
      await pp.goto('about:blank');
      await pp.goto(base + 'index.html#perfrun&prgo=page&' + q);
      await pp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.perfRun && HOST.perfRun.state().on, null, { timeout: 60000, polling: 250 });
      // (proteins does not load: its file refused)
      await pp.evaluate(() => { const ld = HOST.load; HOST.load = function (k, ...a) { return k === 'proteins' ? Promise.reject(new Error('a test failure')) : ld.call(this, k, ...a); }; });
      // (on is set as begin() starts; the plan and the pin of automatic quality come after its awaits, together in one task
      // (perfrun.js, begin: plan() fetches the examples' index): under load the run was on before either, so the step waits for
      // the plan, polled by time, with a bound; a run that never makes its plan or never pins still fails on the lines below)
      await pp.waitForFunction(() => HOST.perfRun.plan().length > 0, null, { timeout: 30000, polling: 100 }).catch(() => {});
      const mid = await pp.evaluate(() => ({ auto: HOST.xr.auto(), raw: localStorage.getItem('xrAuto'), muted: HOST.audio.muted, slides: HOST.slides.on('airports'), ended: (() => { const r = HOST.repeat; HOST.repeat = 'all'; const e = HOST.ended(); HOST.repeat = r; return e; })(), plan: HOST.perfRun.plan().map(p => p.key || p.name) }));
      if (mid.auto !== false || !mid.muted || mid.slides !== false || mid.ended !== false) bad.push('while it runs: ' + J(mid));
      if (J(mid.plan) !== J(['airports', 'proteins', 'flock', 'tiny'])) bad.push('the plan: ' + J(mid.plan));
      // a reload as flock (the third) is going: picked up, flock recorded as failed, the scene run
      await pp.waitForFunction(() => HOST.perfRun.state().i >= 2 && HOST.curKey !== 'proteins', null, { timeout: 180000, polling: 250 });
      const kept = await pp.evaluate(() => JSON.parse(localStorage.getItem('perfRun') || 'null'));
      if (!kept || kept.i !== 2 || kept.cur !== 2 || !kept.segs.length) bad.push('not kept for a reload: ' + J(kept && { i: kept.i, cur: kept.cur, segs: kept.segs.length }));
      // (the run kept is resumed 1.5 s after perfrun.js boots on the new page; under load the rest of it, flock passed over and
      // the tiny scene, can be over between two polls of a page that is busy loading the scene: so the step waits for this
      // run's result, by its id, not to see it on; a reload not picked up leaves none, and says what the page holds)
      await pp.reload();
      await pp.waitForFunction(id => typeof HOST !== 'undefined' && HOST.perfRun && !HOST.perfRun.state().on && !!HOST.perfRun.result() && HOST.perfRun.result().id === id, kept && kept.id, { timeout: 240000, polling: 500 })
        .catch(async () => { throw new Error('the reload was not picked up: ' + J(await pp.evaluate(() => ({ now: location.hash.slice(0, 60), here: typeof HOST !== 'undefined' && !!HOST.perfRun, st: typeof HOST !== 'undefined' && HOST.perfRun ? HOST.perfRun.state() : null, res: typeof HOST !== 'undefined' && HOST.perfRun && HOST.perfRun.result() ? HOST.perfRun.result().id : null, kept: (localStorage.getItem('perfRun') || '').length, why: typeof HOST !== 'undefined' && HOST.extras ? HOST.extras.why('perfRun') : '' })).catch(x => String(x)))); });
      await pp.waitForTimeout(500);
      const r = await pp.evaluate(() => ({ res: HOST.perfRun.result(), auto: HOST.xr.auto(), raw: localStorage.getItem('xrAuto'), kept: localStorage.getItem('perfRun'), last: !!localStorage.getItem('perfRunLast'), card: HOST.perfRun.state().card, dom: !document.getElementById('perfCard').hidden && document.getElementById('perfCard').textContent }));
      const R = r.res, S = R.segs, find = (story, kind) => S.filter(g => g.story === story && g.kind === kind);
      if (R.kind !== 'perfrun' || R.part !== 'run' || !R.id || !R.info || R.info.xr !== '' || !R.totals || !Array.isArray(R.worst) || !R.worst.length) bad.push('the result: ' + J(Object.keys(R)) + ' ' + J(R.totals));
      const a = find('airports', 'chapter')[0];
      if (!a || !(a.n > 0) || !['mean', 'p50', 'p95', 'p99', 'max', 'miss', 'stall', 'calls', 'tri', 'q', 'errs'].every(k => k in a) || !(a.calls > 0) || !(a.tri > 0)) bad.push('the airports chapter: ' + J(a));
      if (!find('airports', 'load').some(g => g.load > 0 || g.load === null) || !find('airports', 'explore').length) bad.push('airports load or explore: ' + J(S.filter(g => g.story === 'airports')));
      if (!S.some(g => g.story === 'proteins' && /test failure/.test(g.why))) bad.push('proteins\' failure not recorded: ' + J(S.filter(g => g.story === 'proteins')));
      if (!S.some(g => g.story === 'flock' && /reloaded/.test(g.why))) bad.push('flock not recorded as cut by the reload: ' + J(S.filter(g => g.story === 'flock')));
      if (!S.some(g => g.kind === 'scene' && g.key === 'tiny' && g.n > 0 && !g.why)) bad.push('the scene: ' + J(S.filter(g => g.story === 'studio')));
      if (R.totals.failed !== 2 || R.failed.length !== 2) bad.push('failed: ' + J(R.failed));
      if (r.auto !== true || r.raw !== 'on' || r.kept !== null || !r.last) bad.push('after: ' + J({ auto: r.auto, raw: r.raw, kept: !!r.kept, last: r.last }));
      if (!r.card || !r.card.buttons.includes('json') || !/results/.test(r.card.title) || !/The five worst/.test(r.dom || '')) bad.push('the results card: ' + J(r.card) + ' ' + String(r.dom).slice(0, 200));
    } catch (e) { bad.push(String(e && e.stack || e)); }
    await ctx.close();
    errors.push(...bad.map(b => 'perf run (page): ' + b));
  });
  await step('perf run: in a pretend headset, the run-through in the session (its read-out, its card pressed by the ray\'s region) and the hands-on part (one step done, one skipped, an AR step passed over in VR)', async () => {
    const bad = [], ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), xp = await ctx.newPage();
    await xp.addInitScript(FPS_FAKE);
    xp.on('pageerror', e => bad.push('page error: ' + (e.stack || e.message)));
    xp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) bad.push('console: ' + m.text()); });
    const frames = (fn, ms) => xp.evaluate(([fn, ms]) => window.__fp.runUntil(fn ? new Function('return (' + fn + ')')() : null, ms), [fn ? String(fn) : '', ms]);
    const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await xp.evaluate(fn)) return true; await frames(fn, 1500); } return false; };
    try {
      await xp.goto(base + 'index.html#airports');
      await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000, polling: 250 });
      await xp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
      await xp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000, polling: 250 });
      await frames(null, 300);
      await xp.evaluate(() => HOST.mods.load('perfRun'));
      await xp.evaluate(o => HOST.perfRun.start(Object.assign({ part: 'run', stories: ['airports'] }, o)), SHORT);
      let hud = '';
      const done = await until(() => { const s = HOST.perfRun.state(), H = HOST.collab.overlay().perfHud; if (H.mesh.visible && H.text) window.__prHud = H.text; return !s.on && s.i > 0; }, 240000);
      hud = await xp.evaluate(() => window.__prHud || '');
      await frames(null, 800);
      const r = await xp.evaluate(() => ({ res: HOST.perfRun.result(), vis: HOST.collab.overlay().perf.mesh.visible, hit: HOST.collab.overlay().hit.includes(HOST.collab.overlay().perf.mesh), regions: HOST.collab.overlay().perf.regions.map(x => x.id) }));
      if (!done || r.res.info.xr !== 'vr' || !(r.res.info.hz > 0) || r.res.totals.failed || !r.res.segs.some(g => g.kind === 'scene' && g.n > 0)) bad.push('the run in the session: ' + J({ done, info: r.res.info, totals: r.res.totals, failed: r.res.failed }));
      if (!/^Performance run · \d of 2 · /.test(hud)) bad.push('the read-out did not show: ' + J(hud));
      if (!r.vis || !r.hit || J(r.regions) !== J(['close', 'hands'])) bad.push('the results card in the headset: ' + J(r));
      // Hands-on test from the card (its region pressed, as the ray presses it): the panel done, the menu skipped, occlusion only in AR
      await xp.evaluate(() => HOST.collab.overlay().perf.regions.find(x => x.id === 'hands').fn());
      await frames(null, 200);
      // (the card's Hands-on test starts it with the defaults: stopped and started again with the test's short ones)
      await xp.evaluate(() => HOST.perfRun.stop('test'));
      await until(() => !HOST.perfRun.state().on, 30000);
      await xp.evaluate(o => HOST.perfRun.start(Object.assign({ part: 'hands', story: 'airports', hands: ['panel', 'menu', 'occlon'], hand: 30, handScene: 'tiny' }, o)), SHORT);
      const seen = [];
      for (let k = 0; k < 200; k++) {
        const s = await xp.evaluate(() => HOST.perfRun.state());
        if (!s.on && s.i > 0) break;
        if (s.card && s.card.buttons.includes('done') && !seen.includes(s.card.title)) {
          seen.push(s.card.title);
          await frames(null, 400);
          const id = seen.length === 1 ? 'done' : 'skip';
          await xp.evaluate(id => HOST.collab.overlay().perf.regions.find(x => x.id === id).fn(), id);
        }
        await frames(null, 300);
      }
      await frames(null, 600);
      const h = await xp.evaluate(() => HOST.perfRun.result());
      const hs = h.segs.filter(g => g.kind === 'hand').map(g => [g.key, g.why, g.n > 0]);
      if (h.part !== 'hands' || J(hs) !== J([['panel', '', true], ['menu', 'skipped', true], ['occlon', 'only in AR', false]])) bad.push('the hands-on part: ' + J({ part: h.part, hs, seen }));
      if (J(seen) !== J(['The story panel (1 of 3)', 'The menu (2 of 3)'])) bad.push('its cards: ' + J(seen));
      await xp.evaluate(() => window.__fp.session.end());
    } catch (e) { bad.push(String(e && e.stack || e)); }
    await ctx.close();
    errors.push(...bad.map(b => 'perf run (headset): ' + b));
  });
  // (v230) developer mode's two cards on the earlier experiments (v404; the Experiments set before): absent with it off, after the links and before the card
  // back with it on (the page's and the pretend headset's arch alike), their length perfrun.js's, a press opening the
  // start card (on the page) or starting the part (in the session); HOST.stories() never changes
  await step('perf run: developer mode\'s cards on the earlier experiments (page and pretend headset): absent when off, a press opens the start card, HOST.stories() unchanged', async () => {
    const bad = [], ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), xp = await ctx.newPage();
    await xp.addInitScript(FPS_FAKE);
    await xp.addInitScript(() => { try { localStorage.setItem('devMode', 'off'); } catch (e) { /* storage blocked */ } });
    xp.on('pageerror', e => bad.push('page error: ' + (e.stack || e.message)));
    xp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) bad.push('console: ' + m.text()); });
    const frames = (fn, ms) => xp.evaluate(([fn, ms]) => window.__fp.runUntil(fn ? new Function('return (' + fn + ')')() : null, ms), [fn ? String(fn) : '', ms]);
    const TWO = ['perfrun-card', 'handson-card'], ALL = TWO.concat('bench-card');   // (v232: the headset bench's card after them)
    try {
      await xp.goto(base + 'index.html#earlier');
      // (headless Chromium fires no requestAnimationFrame for about 30 s after this block's second step, the pretend headset's
      // run-through, on a fresh blank page too; Playwright's click (its "stable" check) and waitForFunction's default polling
      // both wait on a frame, so this step timed out or found no length on the card. It waits here until frames run, polled
      // by time (polling: 1000, a timer in the page, which needs no frame) and answered by a frame. A stall came after that
      // first frame too (18 December): so every wait in this block is polled by time and the presses are clicks dispatched on
      // the card (no stable check): no frame is waited on but this first one and the pretend headset's: docs/agents/testing.md)
      await xp.waitForFunction(() => new Promise(r => requestAnimationFrame(() => r(true))), null, { timeout: 120000, polling: 1000 });
      await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.dev && HOST.picking && HOST.menu.at === 'earlier' && document.querySelector('#picker .card[data-story="experiments"]'), null, { timeout: 60000, polling: 250 });
      const page = () => xp.evaluate(() => [...document.querySelectorAll('#picker .card')].map(c => c.dataset.story));
      const st0 = await xp.evaluate(() => HOST.stories().map(m => m.key).join());
      const off = await page();
      if (off.some(k => TWO.includes(k)) || (await xp.evaluate(() => HOST.menu.cards().map(c => c.key))).some(k => TWO.includes(k))) bad.push('with developer mode off: ' + J(off));
      const rev = await xp.evaluate(() => { const r = HOST.listRev; HOST.dev.set(true); return r; });
      // (the length comes with perfrun.js: developer mode on rebuilds the cards (HOST.cards), whose tools() asks HOST.mods.load
      // ('perfRun'): the extras' index read (at boot), then extras/perfrun/perfrun.js fetched and run, then the cards rebuilt
      // with its minutes(), all in tasks and no frame. So it is polled by time (a timer in the page: the default polling waits
      // on a frame, which headless Chromium may hold back here) and the card may be missing until the file has come)
      const len = () => xp.evaluate(() => { const e = document.querySelector('#picker .card[data-story="perfrun-card"] em'); return e ? e.textContent : null; });
      await xp.waitForFunction(() => { const e = document.querySelector('#picker .card[data-story="perfrun-card"] em'); return !!HOST.perfRun && !!e && /^About \d+ minutes?, by itself$/.test(e.textContent); }, null, { timeout: 90000, polling: 250 })
        .catch(async () => bad.push('no length from perfrun.js on the card: ' + J({ em: await len(), here: await xp.evaluate(() => !!HOST.perfRun), why: await xp.evaluate(() => HOST.extras && HOST.extras.why ? HOST.extras.why('perfRun') : '') })));
      const on = await page(), at = on.indexOf('perfrun-card');
      if (J(on.slice(-4)) !== J(ALL.concat('experiments')) || on[at - 1] !== 'tracker-guide') bad.push('with developer mode on, the cards: ' + J(on));
      const pic = await xp.evaluate(() => [...document.querySelectorAll('#picker .card[data-story$="-card"] i.pk.svg svg')].length);
      if (pic < 2) bad.push('their pictures: ' + pic);
      if (!(await xp.evaluate(r => HOST.listRev > r, rev))) bad.push('HOST.listRev did not move on as developer mode was switched');
      const hands = await xp.evaluate(() => [HOST.perfRun.minutes('hands'), document.querySelector('#picker .card[data-story="handson-card"] em').textContent]);
      if (!(hands[0] > 0) || hands[1] !== 'About ' + hands[0] + (hands[0] === 1 ? ' minute' : ' minutes') + ', with you') bad.push('the hands-on length: ' + J(hands));
      // a press on the page: the run-through's start card (Enter VR or this page), nothing started; Not now closes it
      await xp.dispatchEvent('#picker .card[data-story="perfrun-card"]', 'click');
      await xp.waitForFunction(() => HOST.perfRun.state().card && !document.getElementById('perfCard').hidden, null, { timeout: 10000, polling: 250 }).catch(() => {});
      const c1 = await xp.evaluate(() => ({ s: HOST.perfRun.state(), dom: document.getElementById('perfCard').textContent, cur: HOST.curKey }));
      if (!c1.s.card || c1.s.card.title !== 'Performance run' || !c1.s.card.buttons.includes('page') || !c1.s.card.buttons.includes('close') || c1.s.on || !c1.s.want || c1.cur) bad.push('the page\'s press: ' + J({ card: c1.s.card, on: c1.s.on, want: c1.s.want, cur: c1.cur }));
      await xp.evaluate(() => HOST.perfRun.press('close'));
      await xp.dispatchEvent('#picker .card[data-story="handson-card"]', 'click');
      await xp.waitForFunction(() => HOST.perfRun.state().card && HOST.perfRun.state().card.title === 'Hands-on test', null, { timeout: 10000, polling: 250 }).catch(() => bad.push('the hands-on card\'s press: no start card'));
      await xp.evaluate(() => HOST.perfRun.press('close'));
      // in a shared room (HOST.collab.joined faked for the moment, put back after) a press refuses: nothing starts and no
      // start card waits, only the refusal's own card (Close)
      for (const key of TWO) {
        await xp.evaluate(() => { const d = Object.getOwnPropertyDescriptor(HOST.collab, 'joined'); window.__prJoined = d; Object.defineProperty(HOST.collab, 'joined', { get: () => true, configurable: true }); });
        await xp.dispatchEvent('#picker .card[data-story="' + key + '"]', 'click');
        await xp.waitForFunction(() => HOST.perfRun.state().card, null, { timeout: 10000, polling: 250 }).catch(() => {});
        const r = await xp.evaluate(() => { const s = HOST.perfRun.state(); Object.defineProperty(HOST.collab, 'joined', window.__prJoined); return { on: s.on, want: s.want, card: s.card, cur: HOST.curKey }; });
        if (r.on || r.want || !r.card || J(r.card.buttons) !== J(['close']) || r.cur) bad.push('the ' + key + ' press in a shared room: ' + J(r));
        await xp.evaluate(() => HOST.perfRun.press('close'));
      }
      if (await xp.evaluate(() => HOST.collab.joined)) bad.push('HOST.collab.joined not put back');
      if (await xp.evaluate(() => HOST.stories().map(m => m.key).join()) !== st0 || (await xp.evaluate(() => HOST.stories().some(m => /-card$/.test(m.key))))) bad.push('HOST.stories() changed');
      await xp.evaluate(() => HOST.dev.set(false));
      if ((await page()).some(k => TWO.includes(k))) bad.push('still there after developer mode went off: ' + J(await page()));
      // the pretend headset: a story's arch on the earlier set, the cards added and gone as developer mode is switched
      await xp.goto(base + 'index.html#airports');
      await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000, polling: 250 });
      await xp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
      await xp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000, polling: 250 });
      await frames(null, 300);
      const arch = async () => { await xp.evaluate(() => { HOST.menu.open('earlier'); HOST.cur.peek('(XR.stories = true, XR.inStory = true, 1)'); }); await frames(null, 900); return xp.evaluate(() => ({ cards: HOST.menu.cards().map(c => c.key), n: HOST.home.cards().length - 1, rev: HOST.home.cards().length > 1 && HOST.home.cards().every(c => c.key) })); };   // (v270, T-6: the shell's hosted cards; a card's key is '' until they follow HOST.listRev)
      const a0 = await arch();
      if (a0.cards.some(k => TWO.includes(k)) || a0.n !== a0.cards.length || !a0.rev) bad.push('the arch with developer mode off: ' + J(a0));
      await xp.evaluate(() => HOST.dev.set(true));
      const a1 = await arch();
      if (J(a1.cards.slice(-4)) !== J(ALL.concat('experiments')) || a1.n !== a1.cards.length || !a1.rev) bad.push('the arch with developer mode on: ' + J(a1));
      // pressed on the arch (the card's region, as the ray presses it): in a session the run-through begins at once (with
      // airports, the story on show, first: no story loads before the stop)
      const k = a1.cards.indexOf('perfrun-card') + 1;
      const pressed = await xp.evaluate(k => { const P = HOST.home.parts().land[k], r = P && P.regions.find(x => x.id === 'card'); if (!r) return false; r.fn(); return true; }, k);
      await frames(null, 300);
      await xp.waitForFunction(() => HOST.perfRun.state().on && HOST.perfRun.state().part === 'run', null, { timeout: 15000, polling: 250 }).catch(() => {});
      const s2 = await xp.evaluate(() => HOST.perfRun.state());
      if (!pressed || !s2.on || s2.part !== 'run') bad.push('the arch\'s press: ' + J({ pressed, on: s2.on, part: s2.part, want: s2.want }));
      await xp.evaluate(() => HOST.perfRun.stop('test'));
      await xp.waitForFunction(() => !HOST.perfRun.state().on, null, { timeout: 30000, polling: 250 }).catch(() => {});
      await xp.evaluate(() => HOST.dev.set(false));
      const a2 = await arch();
      if (a2.cards.some(k => TWO.includes(k)) || a2.n !== a2.cards.length) bad.push('the arch after developer mode went off: ' + J(a2));
      await xp.evaluate(() => window.__fp.session.end());
    } catch (e) { bad.push(String(e && e.stack || e)); }
    await ctx.close();
    errors.push(...bad.map(b => 'perf run (cards): ' + b));
  });
});
// Developer mode (v125, HOST.dev in index.html; NEWS in shared.js): this device's own, off by default. While on, what is
// new in this release (whatsnew.json, served by the test server; a stand-in served instead where a step says so) shows as
// a card over the Stories screen or the story a link opened, once a page load until Got it for that version (devSeen);
// Later until the next page load. In a headset session the menu opens by itself at its page (the Debug tab's) after the
// welcome, Got it or Later closing it again; Got it for that version: not again; off: never. The menu's Settings row and
// the Debug tab's What is new. In a page of its own (its own storage, as a new device)
// the headset bench (bench.js, v232; tools/bench/SPEC.md; a developer tool in extras/bench/ since the developer tools as
// folders, plan row MR, row 10, step 6: HOST.mods.loaded() names it bench@<its folder's fingerprint>): with developer mode,
// #bench=on loads it and shows its bar;
// on a plain server (no relay) it is held saying so; its seam in the frame wrapper is idle (no pretend rays, no job);
// the bar's Switch off ends it and keeps nothing. Its jobs are tools/bench/test.mjs's
block('bench', async () => {
  await step('bench: #dev=on&bench=on loads bench.js, the bar shows, held without a relay, the seam idle, Switch off', async () => {
    const bad = [], ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), bp = await ctx.newPage();
    bp.on('pageerror', e => bad.push('page error: ' + (e.stack || e.message)));
    bp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) bad.push('console: ' + m.text()); });
    try {
      await bp.goto(base + 'index.html#airports&dev=on&bench=on&benchplan=none');
      await bp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.bench && HOST.bench.state().phase === 'held' && HOST.curKey === 'airports' && HOST.cur, null, { timeout: 60000 });
      const r = await bp.evaluate(async () => {
        const s = HOST.bench.state(), bar = document.getElementById('benchBar');
        await new Promise(res => setTimeout(res, 500));
        const idle = HOST.bench.state().job === null && HOST.bench.hold() === false && HOST.bench.hush() === false, shown = !!bar && !bar.hidden, line = bar ? bar.textContent : '';
        document.getElementById('benchOff').click();
        return { s, bar: shown, line, idle, mods: HOST.mods.loaded(), off: HOST.bench.state(), kept: localStorage.getItem('benchOn'), barAfter: bar && bar.hidden };
      });
      if (!r.s.on || !/^(no relay|the relay has no bench)$/.test(r.s.why) || !r.bar || !/waiting/.test(r.line) || !r.idle || !r.mods.some(m => /^bench@[0-9a-f]{16}$/.test(m))) bad.push('on: ' + JSON.stringify(r));
      if (r.off.on || r.off.phase !== 'off' || r.kept || !r.barAfter) bad.push('off: ' + JSON.stringify(r.off));
    } finally { await ctx.close(); }
    if (bad.length) errors.push(...bad.map(b => 'bench: ' + b));
  });
});
