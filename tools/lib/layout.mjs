// What is wrong with how a page is laid out, measured in the page (tools/layout.mjs and the smoke block layout): text over
// text, text cut off, text off the screen, labels and text partly under a panel or a bar, buttons too small to tap, and
// text too faint on what is behind it. LAYOUT_AUDIT runs in the page (it holds no name from outside itself) and gives
// { units, finds }; contrastOf reads a screenshot of the same moment, in a blank page of the same browser (no packages).
//   finds: [{ kind, a, b, text, other, px, rect }]   kind: overlap | cut | off | covered | small | wide | faint
// What it cannot see: words drawn on the canvas (a set's own lettering), and whether a crowd of labels reads well.

export const LAYOUT_AUDIT = (o = {}) => {
  const W = innerWidth, H = innerHeight, finds = [], units = new Map(), cs = new Map();
  const style = e => { let s = cs.get(e); if (!s) cs.set(e, s = getComputedStyle(e)); return s; };
  const alphaIn = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? +p[3] : 1; };
  // how far an element shows: its own opacity and its ancestors', 0 when hidden
  const shown = new Map();
  const show = e => {
    if (!e || e === document.documentElement) return 1;
    if (shown.has(e)) return shown.get(e);
    const s = style(e), v = s.display === 'none' ? 0 : show(e.parentElement) * +s.opacity;
    shown.set(e, v); return v;
  };
  const UNIT = '.lbl, button, a, .name, #clock, #fcName, #chtitle, #subs, h1, h2, h3, h4, p, li, td, th, label, legend, summary, input, select';
  const nameOf = e => {
    const id = e.closest('[id]'), c = (typeof e.className === 'string' && e.className.trim().split(/\s+/)[0]) || '';
    return (id ? '#' + id.id : '') + (id === e ? '' : ' ' + e.tagName.toLowerCase() + (c ? '.' + c : ''));
  };
  // the part of a box its scrolling and clipping ancestors leave in view
  const clip = (r, e) => {
    let [l, t, rr, b] = [r.left, r.top, r.right, r.bottom];
    for (let p = e; p && p !== document.body; p = p.parentElement) {
      const s = style(p);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const q = p.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); rr = Math.min(rr, q.right); b = Math.min(b, q.bottom); }
      if (s.position === 'fixed') break;
    }
    return rr - l > 1 && b - t > 1 ? { l, t, r: rr, b } : null;
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement;
    if (!n.nodeValue.trim() || !e || /^(SCRIPT|STYLE|NOSCRIPT|TITLE|OPTION)$/.test(e.tagName) || e.closest('svg defs')) continue;
    const op = show(e); if (op < 0.35 || style(e).visibility !== 'visible') continue;
    const u = e.closest(UNIT) || e, label = !!e.closest('#labels');
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      if (q.width < 1 || q.height < 1) continue;
      const v = clip(q, e);
      let k = units.get(u); if (!k) units.set(u, k = { el: u, label, op, text: '', lines: [], raw: [], inks: [] });
      k.raw.push([q.left, q.top, q.right, q.bottom]); if (v) k.lines.push(v);
      if (v && !k.inks.some(i => i.col === style(e).color && i.fs === parseFloat(style(e).fontSize))) k.inks.push({ col: style(e).color, fs: parseFloat(style(e).fontSize), bold: +style(e).fontWeight >= 600, op, line: [v.l, v.t, v.r, v.b].map(Math.round), text: n.nodeValue.trim().slice(0, 60) });
    }
    const k = units.get(u); if (k) k.text = (k.text + ' ' + n.nodeValue.trim()).trim().slice(0, 90);
  }
  const box = ls => ls.reduce((a, q) => ({ l: Math.min(a.l, q.l), t: Math.min(a.t, q.t), r: Math.max(a.r, q.r), b: Math.max(a.b, q.b) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
  const rnd = q => [q.l, q.t, q.r, q.b].map(Math.round);
  const add = (kind, u, more) => finds.push(Object.assign({ kind, a: nameOf(u.el), text: u.text, rect: rnd(box(u.lines.length ? u.lines : u.raw.map(q => ({ l: q[0], t: q[1], r: q[2], b: q[3] })))) }, more));
  // what lies over a point of a unit: the first element above it that hides it (its ground more than half solid)
  const st = document.createElement('style'); st.textContent = '* { pointer-events: auto !important; }'; document.head.append(st);
  const over = (u, x, y) => {
    for (const e of document.elementsFromPoint(x, y)) {
      if (e === u.el || u.el.contains(e) || e.contains(u.el)) return null;
      const s = style(e);
      if (e.tagName === 'IMG' || (alphaIn(s.backgroundColor) * show(e) > 0.5)) return e;
    }
    return null;
  };
  const list = [];
  for (const u of units.values()) {
    if (!u.lines.length) { u.gone = true; continue; }
    const pts = [];
    for (const q of u.lines) for (const f of [0.08, 0.5, 0.92]) { const x = q.l + (q.r - q.l) * f, y = (q.t + q.b) / 2; if (x > 0 && y > 0 && x < W && y < H) pts.push([x, y]); }
    const hid = pts.map(p => over(u, p[0], p[1])), n = hid.filter(Boolean).length;
    if (pts.length && n === pts.length) { u.gone = true; continue; }   // (behind a dialog or a panel altogether: not on show)
    if (n) add('covered', u, { b: nameOf(hid.find(Boolean)), other: '', px: n + '/' + pts.length });
    list.push(u);
  }
  st.remove();
  // off the screen (what a scroller holds is not: clip has cut it away)
  for (const u of list) {
    const b = box(u.lines), out = Math.max(-b.l, b.r - W, -b.t, b.b - H);
    if (out > 2) add('off', u, { px: Math.round(out) });
  }
  // text over text, line by line: at least 2 px each way and 12 % of the smaller line
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const u = list[i], v = list[j];
    if (u.el.contains(v.el) || v.el.contains(u.el)) continue;
    let best = 0, at = null;
    for (const p of u.lines) for (const q of v.lines) {
      const w = Math.min(p.r, q.r) - Math.max(p.l, q.l), h = Math.min(p.b, q.b) - Math.max(p.t, q.t);
      if (w < 2 || h < 3) continue;
      const sh = w * h / Math.min((p.r - p.l) * (p.b - p.t), (q.r - q.l) * (q.b - q.t));
      if (sh > best) { best = sh; at = [w, h]; }
    }
    if (best >= 0.12 || (best && at[0] >= 6 && at[1] >= 6)) add('overlap', u, { b: nameOf(v.el), other: v.text, px: at.map(Math.round).join('x') });
  }
  // cut off: a box that clips, narrower or lower than its words (an ellipsis says so itself, but the words are gone);
  // a pane or a bar wider than itself
  for (const e of document.querySelectorAll('body *')) {
    if (show(e) < 0.35 || !e.clientWidth || e.closest('svg, canvas')) continue;
    const s = style(e), clipX = s.overflowX === 'hidden' || s.overflowX === 'clip', u = units.get(e.closest(UNIT) || e);
    if (e.textContent.trim() && !e.children.length && clipX && e.scrollWidth > e.clientWidth + 1 && u && !u.gone) add('cut', u, { px: e.scrollWidth - e.clientWidth, other: s.textOverflow === 'ellipsis' ? 'ellipsis' : '' });
    else if (e.tagName === 'BUTTON' && u && !u.gone && e.scrollWidth > e.clientWidth + 1) add('cut', u, { px: e.scrollWidth - e.clientWidth, other: '' });
    if (/^(panel|explore|story|top|bar|picker|shared|viewctl)$/.test(e.id) && e.scrollWidth > e.clientWidth + 1) finds.push({ kind: 'wide', a: '#' + e.id, text: '', px: e.scrollWidth - e.clientWidth, other: s.overflowX, rect: rnd(box([{ l: e.getBoundingClientRect().left, t: e.getBoundingClientRect().top, r: e.getBoundingClientRect().right, b: e.getBoundingClientRect().bottom }])) });
  }
  // a finger's target: under 28 px either way (WCAG 2.2 asks for 24 at least, Apple for 44)
  if (o.touch) for (const e of document.querySelectorAll('button, a[href], select, input:not([type=hidden]), [role=button], [role=tab]')) {
    if (show(e) < 0.35 || style(e).visibility !== 'visible') continue;
    const q = e.getBoundingClientRect(), v = q.width && clip(q, e); if (!v) continue;
    const x = (v.l + v.r) / 2, y = (v.t + v.b) / 2, top = document.elementFromPoint(x, y);
    if (!top || !(top === e || e.contains(top) || top.contains(e))) continue;
    if (Math.min(q.width, q.height) < 28 && !(e.type === 'range' || e.type === 'checkbox')) finds.push({ kind: 'small', a: nameOf(e), text: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 40), px: Math.round(q.width) + 'x' + Math.round(q.height), rect: [q.left, q.top, q.right, q.bottom].map(Math.round) });
  }
  return { finds, units: list.flatMap(u => u.inks.map(i => ({ ...i, a: nameOf(u.el), label: u.label, off: u.el.disabled === true }))) };
};

// Contrast of each ink's (a unit's colour and size) first line on what the screenshot shows behind it (WCAG's ratio): the middle value of the
// pixels of its box that are not the letters' own colour. In the page: a blank one, given the picture as base64
const CONTRAST = async ({ b64, type, units, scale }) => {
  const bmp = await createImageBitmap(await (await fetch(`data:${type};base64,${b64}`)).blob()), c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0);
  const lin = v => (v /= 255, v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = p => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
  return units.map(u => {
    const [l, t, r, b] = u.line.map(v => Math.round(v * scale)), x = Math.max(0, l), y = Math.max(0, t), w = Math.min(bmp.width, r) - x, h = Math.min(bmp.height, b) - y;
    const m = /rgba?\(([^)]+)\)/.exec(u.col); if (w < 4 || h < 4 || !m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number), a = (p.length > 3 ? p[3] : 1) * u.op, d = g.getImageData(x, y, w, h).data, bg = [];
    for (let i = 0; i < d.length; i += 4) if (Math.hypot(d[i] - p[0], d[i + 1] - p[1], d[i + 2] - p[2]) > 60) bg.push([d[i], d[i + 1], d[i + 2]]);
    const n = d.length / 4;
    if (bg.length < n * 0.25) return 1;   // (nearly every pixel is the letters' colour: nothing to read them on)
    const s = bg.map(lum).sort((q, z) => q - z), back = s[s.length >> 1], k = bg[bg.length >> 1], ink = lum(p) * a + back * (1 - a);
    return +((Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05)).toFixed(2);
  });
};
export const contrastOf = (blank, buf, type, units, scale = 1) => blank.evaluate(CONTRAST, { b64: buf.toString('base64'), type, units, scale });
