// How this story's page lies, at every size: one card, one bar and a scale, laid in two ways.
//   side    a window wider than it is high (a laptop's, a phone held sideways): the card stands at the left, from the lower edge up as far as its words need, the bar beside it, and the picture's middle in what is left free
//   sheet   an upright one (a phone, a small tablet): the card comes up from the lower edge, the bar's buttons lie on the picture just over it (no band of their own: at most places it held nothing but the sound's sign, which stands at the
//           picture's upper right), and the picture's middle stands above that
// The card has two parts (.in-mid, .in-foot; engine/e4_explore.js, PANES.body): its words, cut after a whole word where there is no room for them, with Read on at their head (LEAF.fit), and its foot with what one presses next, which is always whole, always in sight and always in the same
// place, so that one can go on and on without aiming anew. The scale is a map's or a microscope's: a bar in the picture as long as the round number beside it.
// A file of helpers, not a set; all of it is the page's: a headset has its panel (engine/e6_panels.js) and its ladder (sets/ladder.js).
//   LEAF.step()        each frame, before the camera is set (engine/e4_explore.js, pageSeat): the way it lies, the scale
//   LEAF.fit()         as many whole lines of the words as there is room for, and never half a button
//   LEAF.kept(draw)    the panes written anew by draw(): the words stay scrolled where they were while the card is the same one, and who goes by the keyboard keeps the button (or gets the one to press next)
//   LEAF.side()        does the card stand at the side?; LEAF.tall(): and with room for more buttons?; LEAF.touch(): is it a finger that presses?;  LEAF.free(el): the part of the picture that nothing of ours lies on, [left, top, right, bottom] in pixels;  LEAF.gone()
const LEAF = (() => {
  const AT = '[data-inside]:not(.picking):not(.arr-ed)', SIDE = `body[data-inside=side]${AT}`, SHEET = `body[data-inside=sheet]${AT}`, ANY = `body${AT}`, OPEN = ':is(:not(.focus),.fc-drawer,.fc-text)', CARD = `${OPEN} #top ~ #panel`, GO = '.exploring';
  const css = `
#explore .tabs{display:none!important}
${ANY}{--edge:max(14px,env(safe-area-inset-left,0px));--foot:max(12px,env(safe-area-inset-bottom,0px));--card:clamp(272px,38vw,340px)}
@media (min-width:900px){${ANY}{--edge:max(22px,env(safe-area-inset-left,0px));--foot:16px;--card:min(29rem,37vw)}}
${ANY}${CARD}{display:flex;flex-direction:column;overflow:hidden;padding:0;top:auto;height:auto;scrollbar-width:none}
${ANY}:not(${GO})${CARD}{display:block;overflow-y:auto;padding:22px 24px}
${SIDE}${CARD}{left:var(--edge);right:auto;width:var(--card);bottom:var(--foot);max-height:calc(100dvh - 66px - var(--foot));border-radius:12px}
${SHEET}${CARD}{left:0;right:0;width:auto;bottom:0;padding-bottom:env(safe-area-inset-bottom,0px);max-height:min(62%,calc(100dvh - 280px));border-radius:14px 14px 0 0}
${SHEET}:not(${GO})${CARD}{bottom:0;max-height:62%;padding-bottom:26px}
@media (max-height:480px){${SIDE}${CARD}{max-height:calc(100dvh - 50px - var(--foot))}}
${SIDE}.focus #fcHandle{display:none!important}
${ANY}${GO} #explore,${ANY}${GO} #explore .pane.on{display:flex;flex-direction:column;flex:0 1 auto;min-height:0}
#explore .in-mid{flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px 4px;scrollbar-width:thin}
#explore .in-mid.more{-webkit-mask-image:linear-gradient(to top,transparent,#000 40px);mask-image:linear-gradient(to top,transparent,#000 40px)}
#explore .in-foot{flex:none;padding:10px 22px 14px}
${SHEET} #explore .in-mid{padding:6px 18px 2px}
${SHEET}:not(.focus) #explore .in-mid{padding-top:16px}
${SHEET} #explore .in-foot{padding:8px 18px 14px}
@media (max-height:480px){#explore .in-mid{padding:12px 16px 2px}#explore .in-foot{padding:8px 16px 10px}}
#explore .kick{margin:0 0 3px;font-size:13px;font-weight:700;color:var(--cyan)}
#explore .in-mid h3{margin:0 0 7px;font-size:25px;line-height:1.18;overflow-wrap:anywhere}
#explore .in-mid p{margin:0 0 10px;font-size:16px;line-height:1.48}
#explore .in-mid p.fact{padding:1px 0 1px 11px;border-left:3px solid var(--cyan);font-weight:700;line-height:1.36}
#explore .in-mid p.key{display:flex;gap:10px;align-items:center;font-size:15px;margin-bottom:6px}
#explore .in-mid p.is{font-size:13.5px;line-height:1.4;color:var(--muted)}
#explore .in-mid .dots{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14.5px}
#explore .ask{margin:0 0 8px;font-size:15px;line-height:1.35;font-weight:700}
#explore .row{display:grid;gap:8px;margin:0 0 8px}
#explore .row:last-child{margin-bottom:0}
#explore .row .btn,#explore .row .btn.big{margin:0}
#explore .row .btn{min-height:42px;padding:6px 8px;border-radius:9px;font-size:15px;line-height:1.2;white-space:normal;overflow-wrap:break-word;-webkit-backdrop-filter:none;backdrop-filter:none}
#explore .row .btn.big{min-height:50px;font-size:16.5px}
#explore .row .btn.small{min-height:38px;font-size:14px;background:none;color:var(--ink)}
#explore .row .btn[aria-pressed=true]{border-color:var(--cyan);box-shadow:inset 0 0 0 1px var(--cyan);color:var(--cyan);font-weight:700}
#explore .row .btn:active,#viewctl .btn:active,#viewctl .seg button:active{filter:brightness(.86)}
@media (hover:hover){#explore .row .btn.primary:hover{filter:brightness(1.12)}#explore .row .btn:not(.primary):hover{border-color:var(--cyan)}}
@media (max-height:480px){#explore .in-foot .ask{display:none}#explore .in-mid.more{-webkit-mask-image:linear-gradient(to top,transparent,#000 22px);mask-image:linear-gradient(to top,transparent,#000 22px)}#explore .in-mid h3{font-size:21px;margin-bottom:5px}#explore .in-mid p{font-size:15px;line-height:1.42;margin-bottom:8px}#explore .kick{font-size:12.5px}#explore .row{gap:7px;margin-bottom:7px}#explore .row .btn{min-height:40px;font-size:14px;padding:4px 6px}#explore .row .btn.big{min-height:44px;font-size:15px}#explore .row .btn.small{min-height:36px}}
@media (max-width:899px){${SIDE} #explore .in-mid{padding-left:15px;padding-right:15px}${SIDE} #explore .in-foot{padding-left:12px;padding-right:12px}${SIDE} #explore .row{gap:6px;margin-bottom:6px}${SIDE} #explore .row .btn{padding:4px 3px;font-size:14px}${SIDE} #explore .row .btn.small{font-size:13.5px}}
#explore .said{position:relative}
#explore .read{display:none;position:absolute;top:-5px;right:0;margin:0;min-height:34px;padding:4px 13px;font-size:14px;border-radius:9px;background:none;color:var(--ink)}
#explore .read::after{content:'';position:absolute;inset:-6px -14px -4px -14px}
#explore .said:is(.cut,.all) .read{display:block}
#explore .said:is(.cut,.all) .kick{padding-right:104px;min-height:27px}
#explore .said.cut{cursor:pointer}
#explore .said.cut.whole{cursor:auto}
#explore .said.cut.whole:not(.all) .read{display:none}
#explore .said.cut.whole:not(.all) .kick{padding-right:0}
#explore .said.cut :is(.is,.dots),#explore .said.bare :is(.key,.fact),#explore .in-mid.few>:not(.said),#explore .in-mid.lean>.off{display:none}
#explore .grp{display:flex;align-items:center;gap:10px;margin:0 0 12px;flex-wrap:wrap}
#explore .grp>span{color:var(--ink);font-size:14.5px;min-width:84px}
#explore .pane .seg,${ANY}${GO} #viewctl .seg{background:#f3f6fb;border-radius:9px;-webkit-backdrop-filter:none;backdrop-filter:none}
#explore .pane .seg button,${ANY}${GO} #viewctl .seg button{color:#0c1626;font-size:14px;padding:0 12px;min-height:40px}
#explore .pane .seg button+button,${ANY}${GO} #viewctl .seg button+button{border-left:1px solid rgba(12,22,38,.16)}
#explore .pane .seg button[aria-pressed=true],${ANY}${GO} #viewctl .seg button[aria-pressed=true]{background:#00769f;color:#fff}
${ANY}${GO} #viewctl{gap:10px;flex-wrap:nowrap}
${ANY}${GO} #viewctl .grp{gap:9px;font-size:14px;flex:none}
${ANY}${GO} #viewctl .grp>span{background:rgba(5,10,18,.80);color:#fff;font-weight:700;padding:5px 10px;border-radius:8px;text-shadow:none}
#viewctl .netsw{flex:0 1 auto;min-width:0;display:inline-flex;align-items:center;gap:9px;min-height:40px;padding:4px 13px 4px 11px;border-radius:9px;background:#f3f6fb;color:#0c1626;border-color:transparent;font-size:14px;line-height:1.15;text-align:left;-webkit-backdrop-filter:none;backdrop-filter:none}
#viewctl .netsw i{flex:none;position:relative;width:34px;height:20px;border-radius:10px;background:#8794a8;transition:background .15s}
#viewctl .netsw i::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .15s}
#viewctl .netsw[aria-pressed=true]{background:#00769f;color:#fff;font-weight:700}
#viewctl .netsw[aria-pressed=true] i{background:#46d9ff}
#viewctl .netsw[aria-pressed=true] i::after{transform:translateX(14px)}
#viewctl .grp.zoom{margin-left:auto}
@keyframes inside-lit{0%,55%{box-shadow:inset 0 0 0 3px #fff}100%{box-shadow:inset 0 0 0 3px rgba(255,255,255,0)}}
#viewctl .look.flash button[aria-pressed=true]{animation:inside-lit 1.5s ease-out}
${SIDE}${OPEN} #bar{left:calc(var(--edge) + var(--card));padding-left:14px}
@media (max-width:1199px){${ANY}${GO} #viewctl .grp.look>span{display:none}}
@media (max-width:1099px){${ANY}${GO} #viewctl .grp.look>span,${ANY}${GO} #viewctl .grp.zoom{display:none}}
@media (max-width:899px){${ANY}${GO} #viewctl{gap:7px}${ANY}${GO} #viewctl .seg button{padding:0 10px;font-size:13.5px}#viewctl .netsw{padding:3px 10px 3px 8px;gap:7px;font-size:13.5px}}
${SHEET}${GO}.focus #viewctl,${SIDE}${GO}.focus #viewctl{overflow:visible;-webkit-mask-image:none!important;mask-image:none!important}
:is(${SHEET},${SIDE})${GO}.focus.fc-drawer #fcCtl{display:none}
${SHEET}${GO}${OPEN} #bar{bottom:var(--sheet-h,0px);height:auto;min-height:0;padding:0 12px;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none}
${SHEET}${GO}${OPEN} #bar>*{pointer-events:auto}
${SHEET}${GO}${OPEN} #viewctl:not(:empty){padding-bottom:8px}
${SIDE}${GO}.focus #bar{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
${SIDE}${GO}.focus #fcSound{width:40px;height:40px;border-radius:50%;background:rgba(5,10,18,.62)}
${SHEET}${GO}${OPEN} #fcSound{position:fixed;top:calc(var(--fc-top,60px) + 8px);right:10px;width:42px;height:42px;border-radius:50%;background:rgba(5,10,18,.62)}
${SHEET}${GO}.focus #viewctl .netsw{padding:3px 9px 3px 7px;gap:6px;font-size:12.5px}
${SHEET}${GO}.focus #viewctl .netsw span{min-width:84px}
${SHEET}${GO}.focus #viewctl .seg button{padding:0 7px;font-size:13px}
${SHEET}${GO}.focus:not(.fc-drawer) #bar{flex-wrap:wrap;height:auto;padding-top:8px;padding-bottom:calc(8px + env(safe-area-inset-bottom,0px));justify-content:flex-end}
${SHEET}${GO}.focus:not(.fc-drawer) #viewctl{flex:1 0 100%}
${ANY}:not(${GO}) :is(#bar,#slides,#btnMode){display:none!important}
${ANY}:not(${GO}) #btnGoExplore{font-size:19px;padding:14px 34px;min-height:54px}
${ANY}:not(${GO}) .credits{font-size:14px}
${SIDE}:not(${GO}) #story h1{font-size:clamp(30px,5.2vw,56px);margin-top:0}
@media (max-height:480px){${ANY}:not(${GO})${CARD}{padding:14px 18px}${SIDE}:not(${GO}) #story h1{font-size:28px;margin-bottom:6px}${SIDE}:not(${GO}) #story .lede{font-size:16px;margin-bottom:10px}${SIDE}:not(${GO}) #story p{font-size:15px;margin-bottom:10px}${ANY}:not(${GO}) #btnGoExplore{min-height:46px;padding:8px 28px;font-size:17px}}
#inscale{position:fixed;z-index:4;right:18px;bottom:76px;padding:4px 9px 8px;border-radius:8px;background:rgba(5,10,18,.62);color:#fff;font:700 15px/1.25 B612,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .3s,bottom .2s;pointer-events:none;white-space:nowrap}
#inscale i{display:block;height:6px;margin:2px auto 0;box-sizing:border-box;border:2px solid #fff;border-top:0;min-width:8px}
#explore .gone{height:6px;border-radius:3px;background:rgba(12,22,38,.16);overflow:hidden;margin:0 0 2px}
#explore .gone i{display:block;height:100%;background:#00769f;transform-origin:0 50%;transform:scaleX(0);transition:transform .12s linear}
#insidesay{position:fixed;left:12px;bottom:92px;max-width:46vw;z-index:5;font:14px B612,system-ui,sans-serif;color:#eaf6ff;background:rgba(6,12,22,.82);border-radius:18px;padding:8px 16px 8px 12px;display:flex;gap:10px;align-items:center;opacity:0;transition:opacity .25s;pointer-events:none}
#insidesay svg{width:18px;height:18px;flex:none}
body:not(.exploring) #ladder,body:not(.exploring) #insidesay,body:not(.exploring) #inscale{display:none}
#explore :focus-visible{outline:3px solid #0c5bd8;outline-offset:2px}
${ANY}${GO} #bar :focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  const FULL = new WeakMap(); let style = null, scale = null, bar = null, num = null, lies = '', said = '', wide = 0, on = -1, at = 0, seen = 0, key = '', high = -1;
  const el = id => document.getElementById(id), box = id => { const e = el(id), r = e && e.getBoundingClientRect(); return r && r.width > 8 && r.height > 8 ? r : null; }, coarse = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : null;
  const side = () => window.innerWidth >= 900 || window.innerWidth >= 1.15 * window.innerHeight;
  function begin() {
    style = document.createElement('style'); style.textContent = css; document.head.appendChild(style); scale = document.createElement('div'); scale.id = 'inscale'; scale.setAttribute('aria-hidden', 'true'); scale.innerHTML = '<span></span><i></i>'; GL.canvas.parentNode.appendChild(scale); num = scale.firstChild; bar = scale.lastChild;
  }
  // (the engine's own two ways of framing: a card at the side from 900 pixels on. Here a small window held sideways has one too, and its picture is framed as such)
  function lie() { const s = side(); if (s && !GL.wide && !GL.bare) { GL.wide = true; GL.fit = Math.max(1, 1.55 * window.innerHeight / window.innerWidth); } const k = s ? 'side' : 'sheet'; if (k !== lies || document.body.dataset.inside !== k) { lies = k; document.body.dataset.inside = k; key = ''; } }
  // what is free of the picture: beside the card or above it, over the bar, left of the ladder
  function free() {
    const w = window.innerWidth, h = window.innerHeight, p = GL.bare ? null : box('panel'), b = box('bar'), l = side() && APP.mode === 'explore' && box('ladder'), o = [0, h < 480 ? 48 : 60, l && +el('ladder').style.opacity > .5 ? l.left : w, b ? Math.min(h, b.top) : h]; if (p) { if (side()) o[0] = p.right; else o[3] = Math.min(o[3], p.top); } return o;
  }
  // how high the sheet stands: what lies on the picture just over it
  function stand() { const p = side() || APP.mode !== 'explore' ? null : box('panel'), h = p ? Math.round(window.innerHeight - p.top) : 0; if (h !== high) { high = h; document.body.style.setProperty('--sheet-h', h + 'px'); } }
  // the words of the card: all of them where there is room; else first the small print goes, then the text's end, word by word, down to two lines of it (an upright phone shows three, or four where that is all of it, and never more than half a page of card, so that the picture keeps its room), then what the lines mean, and last
  // the rows of small buttons under them; Read on, or a press on the words, has it all, and the card scrolls. FULL: the text as it was written
  function fit() {
    const x = el('explore'), m = x && x.querySelector('.in-mid'), s = m && m.querySelector('.said'); if (!s) return; const p = s.querySelector('.text'), sheet = !side(), q = el('panel'), room = Math.max(350, .5 * window.innerHeight), over = () => m.scrollHeight - m.clientHeight > 2 || (sheet && q.offsetHeight > room);
    s.classList.remove('cut', 'bare', 'whole'); m.classList.remove('few', 'lean'); delete s.dataset.act; if (p) { if (!FULL.has(p)) FULL.set(p, p.textContent); if (p.textContent !== FULL.get(p)) p.textContent = FULL.get(p); } if (s.classList.contains('all') || !s.querySelector('.read')) return; const lh = p ? parseFloat(getComputedStyle(p).lineHeight) || 23 : 1, has = p ? Math.round(p.clientHeight / lh) : 0, small = !!s.querySelector('.is, .dots');
    if (!over() && !(sheet && (has > 3 || small))) return; s.classList.add('cut'); s.dataset.act = 'long'; const few = window.innerHeight < 700 ? 2 : 3, most = sheet && has > few + 1 ? few : has, W = p ? FULL.get(p).split(' ') : [], put = k => { p.textContent = k < W.length ? W.slice(0, k).join(' ').replace(/[\s,;:.(–-]+$/, '') + ' …' : FULL.get(p); };
    // (as many whole words as fit n lines)
    const lines = n => { if (!p) return; put(W.length); if (n >= has) return; let a = 1, b = W.length; while (a < b) { const k = (a + b + 1) >> 1; put(k); if (p.clientHeight < (n + .5) * lh) a = k; else b = k - 1; } put(a); }, down = to => { let n = most; lines(n); while (n > to && over()) lines(--n); };
    lines(most); if (over()) m.classList.add('lean'); down(Math.min(2, most)); if (over()) { s.classList.add('bare'); down(1); } if (over()) { m.classList.add('few'); down(1); }
    // (Read on only where more of the words is hidden, or what the colours mean: for the one line of small print alone it was a press for nothing, and that line stands in Sources as well)
    const whole = !s.classList.contains('bare') && !s.querySelector('.dots') && (!p || p.textContent === FULL.get(p)); s.classList.toggle('whole', whole); if (whole) delete s.dataset.act;
  }
  // the scale: the longest of 1, 2, 5, 10 ... that is no longer on the screen than `most`; how many pixels a metre is at what one looks at: the camera's own numbers
  const NICE = [1, 2, 5, 10];
  function measure(lw) {
    const v = GL.camera.view, h = v && v.enabled ? v.fullHeight : window.innerHeight, z = v && v.enabled ? v.height / v.fullHeight : 1, unit = h / 2 / Math.tan(GL.camera.fov * D2R / 2) / (GL.camera.position.length() || 3.6) / z, m = Math.pow(10, lw) / unit, most = Math.min(150, .3 * window.innerWidth), top = most * m, e = Math.pow(10, Math.floor(Math.log10(top) + 1e-9)); let L = e; for (const k of NICE) if (k * e <= top * (1 + 1e-9)) L = k * e;
    const t = LADDER.long(L), px = Math.round(L / m); if (t !== said) { said = t; num.textContent = t; } if (px !== wide) { wide = px; bar.style.width = px + 'px'; }
  }
  return {
    side, free, fit, tall: () => window.innerHeight >= 620 && side(), touch: () => !!(coarse && coarse.matches), get lies() { return lies; },
    step(lw) {
      if (!style) begin(); lie(); const a = APP.mode === 'explore' && !GL.bare ? 1 : APP.mode === 'explore' ? .999 : 0; if (a !== on) { on = a; scale.style.opacity = a; } if (!a) return; measure(lw); const n = performance.now(), size = 1e4 * window.innerWidth + window.innerHeight; if (n - at < 200 && size === seen) return; at = n; if (size !== seen) { seen = size; fit(); } stand();   // (a window turned or drawn larger: at once)
      const f = free(), y = Math.round(window.innerHeight - f[3] + 10), l = f[2] < window.innerWidth && el('ladder').getBoundingClientRect().bottom > f[3] - 56, r = l ? Math.round(window.innerWidth - f[2] + 8) : side() ? 18 : 12, k = r + '|' + y + '|' + Math.round((f[0] + f[2]) / 2); if (k !== key) { key = k; scale.style.right = r + 'px'; scale.style.bottom = y + 'px'; const s = el('insidesay'); if (s) { s.style.left = Math.round(f[0] + 12) + 'px'; s.style.bottom = y + 'px'; s.style.maxWidth = Math.round(.94 * (f[2] - f[0]) - 200) + 'px'; } }
      const m = document.querySelector('#explore .in-mid'); if (m) { if (m.scrollHeight - m.clientHeight > 2 && !m.querySelector('.all')) fit(); m.classList.toggle('more', m.scrollHeight - m.clientHeight - m.scrollTop > 8); }
    },
    kept(draw) {
      const x = el('explore'), c = document.activeElement, had = c && c !== document.body && c.closest && c.closest('#explore, #viewctl'), id = had && c.dataset.act, m0 = x && x.querySelector('.in-mid'), was = m0 && [m0.dataset.of, m0.scrollTop]; draw(); at = 0; fit(); stand();
      const m = x && x.querySelector('.in-mid'); if (m && was && was[0] === m.dataset.of && was[1]) m.scrollTop = was[1]; if (m) m.classList.toggle('more', m.scrollHeight - m.clientHeight - m.scrollTop > 8);
      if (had && !document.contains(c)) { const b = (id && [...document.querySelectorAll('#explore [data-act], #viewctl [data-act]')].find(e => e.dataset.act === id && (e.dataset.v || '') === (c.dataset.v || ''))) || x.querySelector('.in-foot .btn.primary') || x.querySelector('.in-foot .btn'); if (b) b.focus({ preventScroll: true }); }
    },
    gone() { if (style) { style.remove(); scale.remove(); style = scale = null; } delete document.body.dataset.inside; document.body.style.removeProperty('--sheet-h'); lies = ''; on = high = -1; },
  };
})();
