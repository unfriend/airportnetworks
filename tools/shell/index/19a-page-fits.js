// ------------------------------------------------------------------ the page's rows fitted --
// (the owner's review of the pages, 25 December 2026) What no story's page may cut or run together, seen to once for
// every story, from what stands on its page:
//  - names: the timeline's chapter names never run into each other. Each stands at its tick, or a little left of it where
//    the next one needs the room; where there is still none, the later one goes (.out). The chapter on show always keeps
//    its name, whole; the mouse over a chapter brings that one's (.hov). A story that places its names itself (its own
//    #track .name { transform: none }) is left alone.
//  - tabs: explore mode's tabs all in sight: in one row where they fit whichever is picked (its name is bold), else in two
//    or more (.tabs.two). Another tab picked, by hand or by a room, starts at the panel's top.
//  - edges: focus mode's view controls, a row that scrolls sideways, fade out at an end that has more (.more-l, .more-r);
//    a mouse's wheel moves it too.
//  - heights: the bar's (--bar-h, and .bar-high on the page when its controls take two lines), which the panel ends above;
//    the update notice's (--live-h: 0 while it is hidden), which a chapter's title and the Stories screen make room for.
//  - the slideshow's row at the panel's foot: marked while the panel's edge cuts it (.part: unseen until it shows whole).
// Measured when something changes (the fonts in, a size, a chapter, the row's own words), never a frame; in a headset
// session nothing is measured, and all of it once after (the body's xr class goes).
(function () {
  const el = id => document.getElementById(id), root = document.documentElement, away = () => !!HOST.session;
  const GAP = 9;   // (px between two names)
  let mouse = '', tb = null, tab = '';

  function names() {
    const tr = el('track'), W = away() ? 0 : tr.clientWidth, E = W ? [...tr.querySelectorAll('.name')].filter(e => e.offsetWidth) : [];
    if (!E.length) return;
    const f = E[0], t = f.style.transform;
    f.style.transform = ''; const own = getComputedStyle(f).transform === 'none'; f.style.transform = t;
    if (own) { for (const e of E) e.classList.remove('out', 'hov'); named.takeRecords(); return; }
    const n = E.length, w = E.map(e => Math.ceil(e.getBoundingClientRect().width)), x = E.map(e => parseFloat(e.style.left) / 100 * W + 4);
    const cur = E.findIndex(e => e.classList.contains('cur')), hov = E.findIndex(e => e.dataset.k === mouse), on = E.map(() => true), at = x.slice();
    for (;;) {
      // from the last to the first: at its tick, or left of it by what the next one needs: at most two fifths of its own
      // width (the chapter on show and the mouse's: all of it), never off the track
      for (let i = n - 1, end = W; i >= 0; i--) if (on[i]) { at[i] = Math.max(0, x[i] - w[i] * (i === cur || i === hov ? 1 : 0.4), Math.min(x[i], end - w[i])); end = at[i] - GAP; }
      // two that still touch: the later one goes, or the earlier where the later is one of those two (the chapter on show first)
      let a = -1, b = -1;
      for (let i = 0, p = -1; i < n && b < 0; i++) if (on[i]) { if (p >= 0 && at[i] < at[p] + w[p] + GAP - 1) { a = p; b = i; } p = i; }
      if (b < 0) break;
      on[b === cur || (b === hov && a !== cur) ? a : b] = false;
    }
    E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i] + 4).toFixed(1)}px)`; e.classList.toggle('out', !on[i]); e.classList.toggle('hov', i === hov); });
    named.takeRecords();   // (its own changes)
  }
  const over = k => { if (k !== mouse) { mouse = k; names(); } };
  el('track').addEventListener('pointermove', ev => {
    if (ev.pointerType !== 'mouse') return;
    const r = el('track').getBoundingClientRect(), p = 100 * (ev.clientX - r.left) / (r.width || 1);
    let k = '';
    for (const e of el('track').querySelectorAll('.name')) if (parseFloat(e.style.left) <= p) k = e.dataset.k;
    over(k);
  });
  el('track').addEventListener('pointerleave', () => over(''));
  // (the names written again, another chapter on show, or the ticks moved, when the engine says the track's length again)
  const named = new MutationObserver(names);
  named.observe(el('track'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-valuemax'] });

  function tabs() {
    if (away() || !tb || !tb.clientWidth) return;
    const B = [...tb.children].filter(b => b.offsetWidth), wide = f => { for (const b of B) b.style.fontWeight = f; return B.map(b => b.getBoundingClientRect().width); };
    tb.classList.remove('two');
    const thin = wide('400'), bold = wide('700');
    if (thin.reduce((a, v) => a + v, 2 * (B.length - 1)) + Math.max(...bold.map((v, i) => v - thin[i])) > tb.clientWidth + 0.5) {
      tb.classList.add('two');   // (measured with every name bold: the columns that fit then always do)
      for (let c = Math.ceil(B.length / 2); c > 0; c--) { tb.style.setProperty('--tabs', c); if (tb.scrollWidth <= tb.clientWidth + 1) break; }
    }
    wide('');
    tabbed.takeRecords();
  }
  function turned() {
    const b = tb && tb.querySelector('[aria-selected="true"]'), now = b ? b.dataset.tab || b.textContent : '';
    if (now !== tab && !away()) { tab = now; el('panel').scrollTop = 0; }
  }
  // (the tabs' words, another language's, or one hidden or shown; the tab picked)
  const tabbed = new MutationObserver(tabs), picked = new MutationObserver(turned);
  new MutationObserver(() => {   // (explore mode's page written: the tabs are new ones)
    const now = document.querySelector('#explore .tabs');
    if (now === tb) return;
    tabbed.disconnect(); picked.disconnect(); if (tb) sized.unobserve(tb);
    tb = now;
    if (tb) { tabbed.observe(tb, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); picked.observe(tb, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] }); sized.observe(tb); }
    tabs(); turned();
  }).observe(el('explore'), { childList: true });

  function edges() {
    const v = el('viewctl'), past = away() ? 0 : v.scrollWidth - v.clientWidth;
    v.classList.toggle('more-l', past > 1 && v.scrollLeft > 2); v.classList.toggle('more-r', past > 1 && v.scrollLeft < past - 2);
  }
  el('viewctl').addEventListener('scroll', edges, { passive: true });
  el('viewctl').addEventListener('wheel', ev => { const v = el('viewctl'); if (!ev.deltaX && v.scrollWidth > v.clientWidth + 1) v.scrollLeft += ev.deltaY; }, { passive: true });
  new MutationObserver(edges).observe(el('viewctl'), { childList: true, subtree: true });

  const put = (name, px) => { if (root.style.getPropertyValue(name) !== px + 'px') root.style.setProperty(name, px + 'px'); };
  function heights() {
    const b = el('bar'), cs = getComputedStyle(b), h = b.offsetHeight, live = el('livebar').offsetHeight;
    put('--bar-h', h); put('--live-h', live && live + 8);
    root.classList.toggle('bar-high', h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) > 50);
  }
  const sized = new ResizeObserver(rs => {
    if (away()) return;
    for (const r of rs) if (r.target === tb) tabs(); else if (r.target.id === 'track') names(); else if (r.target.id === 'viewctl') edges(); else heights();
  });
  for (const id of ['track', 'viewctl', 'bar', 'livebar']) sized.observe(el(id));
  // (whole, and clear of the panel's last 12 px, where a phone's timeline takes the finger; every panel's own padding there
  // is more, 14 px at the least (the living stories' on a low window), so scrolled to its end it shows)
  new IntersectionObserver(rs => { const r = rs[rs.length - 1]; r.target.classList.toggle('part', r.intersectionRatio < 0.98); },
    { root: el('panel'), rootMargin: '0px 0px -12px 0px', threshold: [0, 0.5, 0.98, 1] }).observe(el('slides'));
  const all = () => { if (!away()) { names(); tabs(); turned(); edges(); heights(); } };
  new MutationObserver(all).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', all);
  all();
})();
