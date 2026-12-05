// Do the shared text helpers give today's results? (slice T1, 5 December 2026: the studio's text memo moved into the shared
// parts.) Today's wrapLines, textBlock, fitText, fitTitle and vButton, frozen below as they were at e7a93b80 (networks-v288),
// against the ones in tools/engine/e6_panels.js of a checkout (this one, or --new <dir>), side by side in headless Chromium
// with the app's own font (B612 from fonts/, regular and bold). The same call goes to both: the lines (wrapLines), the
// string (fitText: its type too), and for the helpers that draw (textBlock, fitTitle, vButton) every fillText with its
// text, place and the font it was drawn in, and what the helper returns; a throw is compared by its kind and message.
// 0 differences required (exit 1 otherwise; the first 12 printed). The cases:
// - --from <dir>: every distinct call the four helpers received in panelsame's moments (node tools/engine/panelsame.mjs
//   <base> <base> --harvest <dir>: every story, the pass story in English and German, the click-through), each also at
//   the true width of every line it gave and of every line with the next word, and 0.01 px either side;
// - every string in the stories' sources and data (packages/*/src: engine/, sets/, data/, story.json) at six of the fonts
//   the panels use, in turn through all of them (the vfont calls in tools/engine and the stories' sources, and the fonts harvested), at the widths the
//   panels use (the commonest harvested widths) and at the true width of each line and line-plus-word, 0.01 px either side;
//   fitText at the width of four of its cut forms, 0.01 px either side;
// - edge cases: empty, spaces only, one word, a no-break space, a soft hyphen, long German compounds, Greek, an emoji
//   sequence joined by zero-width joiners, a combining accent, a width that is NaN, undefined, Infinity, 0 or negative,
//   a number as text (one that fits and one that does not), null; soft hyphens, combining marks and other scripts (Chinese,
//   Devanagari, Arabic, Cyrillic), fitText at the width of every cut form of each edge text, 0.01 px either side.
// Each new call is made one of three ways in turn: on a context the memo knows (setFont), on that context with its font set
// directly (ctx.font, the tagged setter), and on a context it has never seen; one call in five is made twice (the memo's
// answer); one in seven is made again with the memo switched off (TXW.on = 0, as the bench's switch engine.text 0).
// usage: node tools/engine/textsame.mjs [--new <dir>] [--from <harvest dir>] [--quick] [--strings n] [--fonts n] [--dry]
//   --new <dir>: the checkout whose tools/engine/e6_panels.js is the new side (default: this one; the base itself
//   against the frozen copy proves the harness: 0 differences); --quick: one string in eight; --strings n: at most n
//   strings from the sources; --fonts n: the fonts each source string is tried at (default 6, in turn through all of
//   them, so every font meets thousands of strings); --dry: only count the strings. Prints how many cases of each kind it
//   ran. Needs Playwright with Chromium.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : null; };
const NEW = path.resolve(opt('--new') || ROOT), FROM = opt('--from') ? path.resolve(opt('--from')) : null, QUICK = ARGS.includes('--quick');
const MAXS = opt('--strings') ? +opt('--strings') : Infinity;
const t00 = Date.now();

// ---- today's helpers, frozen (tools/engine/e6_panels.js at e7a93b80: the parts VC, vfont, rr, wrapLines, textBlock,
// fitText, fitTitle, vButton); never edit this block
const OLD = `// ------------------------------------------------------------ VR panels --
// The HTML side panel can't be shown inside a headset, so it is redrawn on a
// canvas texture. Each draw records clickable regions for the controller ray.
const VC = { bg: 'rgba(8,15,28,0.95)', ink: '#e7eef8', muted: '#95a6bd', faint: '#6c7d94', line: 'rgba(149,166,189,0.22)',
  chip: 'rgba(149,166,189,0.13)', chipHi: 'rgba(149,166,189,0.30)', on: 'rgba(70,217,255,0.20)', cyan: '#46d9ff',
  magenta: '#ff5ad9', violet: '#b3a4ff', teal: '#38e6c7', amber: '#ffb43b', red: '#ff5a4b', green: '#3ee08f' };
const vfont = (px, w) => \`\${w || 400} \${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif\`;
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function wrapLines(ctx, text, maxW) {
  const words = String(text).split(/\\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
// draws wrapped text (textBaseline top), returns its height
function textBlock(ctx, text, x, y, maxW, px, lh, color, weight, maxLines) {
  ctx.font = vfont(px, weight);
  ctx.fillStyle = color || VC.ink;
  let L = wrapLines(ctx, text, maxW);
  if (maxLines && L.length > maxLines) { L = L.slice(0, maxLines); L[maxLines - 1] += '…'; }
  L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
  return L.length * lh;
}
function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
// a title (textBaseline top): its own size when it fits, else smaller to fit, down to min, on the same baseline;
// below that, with two, on two lines split where they are most even (as large as fits); else cut short at min.
// Returns its height: lh for one line, lh plus a line for two.
function fitTitle(ctx, text, x, y, maxW, px, lh, color, weight, min, two) {
  text = String(text); ctx.fillStyle = color || VC.ink;
  const size = L => {   // the largest size from px down to min at which every line fits, else 0
    ctx.font = vfont(px, weight);
    let s = Math.min(px, Math.floor(px * maxW / Math.max(...L.map(l => ctx.measureText(l).width))));
    for (; s >= min; s--) { ctx.font = vfont(s, weight); if (L.every(l => ctx.measureText(l).width <= maxW)) return s; }
    return 0;
  };
  let s = size([text]);
  if (!s && two) {
    const wd = text.split(' ');
    let L = null, m = Infinity;
    ctx.font = vfont(px, weight);
    for (let k = 1; k < wd.length; k++) {
      const p = [wd.slice(0, k).join(' '), wd.slice(k).join(' ')], v = Math.max(...p.map(l => ctx.measureText(l).width));
      if (v < m) { m = v; L = p; }
    }
    if (L && (s = size(L))) {
      const y0 = y + Math.round((px - s) * 0.8), l2 = Math.round(lh * s / px);
      L.forEach((l, k) => ctx.fillText(l, x, y0 + k * l2));
      return lh + l2;
    }
  }
  s = s || min; ctx.font = vfont(s, weight);
  ctx.fillText(fitText(ctx, text, maxW), x, y + Math.round((px - s) * 0.8));   // (B612's baseline is 0.8 of its size down)
  return lh;
}
function vButton(ctx, P, id, x, y, w, h, label, fn, o = {}) {
  const hov = P.hover === id;
  rr(ctx, x, y, w, h, o.r !== undefined ? o.r : 10);
  ctx.fillStyle = o.primary ? (hov ? '#8ce9ff' : VC.cyan) : o.on ? VC.on : hov ? VC.chipHi : VC.chip;
  ctx.fill();
  if (o.on || (hov && !o.primary)) { ctx.lineWidth = 2; ctx.strokeStyle = o.on ? VC.cyan : 'rgba(149,166,189,0.55)'; ctx.stroke(); }
  if (label) {
    ctx.font = vfont(o.px || 25, o.bold || o.on || o.primary ? 700 : 400);
    ctx.fillStyle = o.primary ? '#04131c' : o.color || VC.ink;
    ctx.textBaseline = 'middle';
    if (o.left) ctx.fillText(fitText(ctx, label, w - 28), x + 16, y + h / 2 + 1);
    else { ctx.textAlign = 'center'; ctx.fillText(fitText(ctx, label, w - 16), x + w / 2, y + h / 2 + 1); ctx.textAlign = 'left'; }
    ctx.textBaseline = 'top';
  }
  if (fn) P.regions.push({ id, x, y, w, h, fn });
}`;

// ---- the new side: the same parts of that checkout's e6_panels.js, as one story pastes them
const partsOf = f => { const bits = fs.readFileSync(f, 'utf8').split(/^\/\/#part (\S+)\n/m), P = new Map(); for (let i = 1; i < bits.length; i += 2) P.set(bits[i], bits[i + 1].slice(0, -1)); return P; };
const NP = partsOf(path.join(NEW, 'tools', 'engine', 'e6_panels.js'));
const NEWT = ['VC', 'vfont', 'rr', 'wrapLines', 'textBlock', 'fitText', 'fitTitle', 'vButton'].map(n => { if (!NP.has(n)) throw new Error('no part ' + n + ' in ' + NEW); return NP.get(n); }).join('\n');

// ---- the strings: the stories' sources and data
const STR = new Set();
const lit = /'((?:[^'\\\n]|\\.){1,400})'|"((?:[^"\\\n]|\\.){1,400})"|`((?:[^`\\]|\\.){1,600})`/g;
const unesc = s => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\n/g, ' ').replace(/\\(.)/g, '$1');
function harvest(f) {
  const s = fs.readFileSync(f, 'utf8');
  if (s.length > 4e6) return;
  for (const m of s.matchAll(lit)) {
    const raw = unesc(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3].replace(/\$\{[^}]*\}/g, 'x'));
    for (const t of [raw, raw.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()])
      if (t.length >= 2 && t.length <= 400 && /\p{L}/u.test(t)) STR.add(t);
  }
}
const walk = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|json|html)$/.test(e.name)) harvest(p); } };
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) {
  const d = path.join(ROOT, 'packages', k);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const sub of ['engine', 'sets', 'data']) walk(path.join(d, 'src', sub));
  if (fs.existsSync(path.join(d, 'story.json'))) harvest(path.join(d, 'story.json'));
}
let strings = [...STR];
if (ARGS.includes("--dry")) { console.log(strings.length + " strings"); process.exit(0); }
if (QUICK) strings = strings.filter((_, i) => i % 8 === 0);
if (strings.length > MAXS) strings = strings.filter((_, i) => i % Math.ceil(strings.length / MAXS) === 0);
// the fonts the panels use: vfont(px) and vfont(px, w) with numbers, in the shared parts and the stories' sources
const FONTS = new Set();
const fontsIn = f => { for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bvfont\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)/g)) FONTS.add(m[1] + ':' + (m[2] || 400)); };
for (const f of fs.readdirSync(path.join(ROOT, 'tools', 'engine')).filter(f => /^e\d.*\.js$/.test(f))) fontsIn(path.join(ROOT, 'tools', 'engine', f));
for (const k of fs.readdirSync(path.join(ROOT, 'packages'))) { const d = path.join(ROOT, 'packages', k, 'src', 'engine'); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.js')) fontsIn(path.join(d, f)); }
// the harvested calls, and the fonts and widths they used
const HARV = [];
const widthN = new Map();
if (FROM) for (const f of fs.readdirSync(FROM).filter(f => f.endsWith('.json')).sort()) {
  for (const r of JSON.parse(fs.readFileSync(path.join(FROM, f), 'utf8'))) {
    HARV.push(r);
    const w = r[0] === 'w' || r[0] === 'f' ? r[3] : r[2];
    if (typeof w === 'number') widthN.set(w, (widthN.get(w) || 0) + 1);
    if (r[0] === 'b' || r[0] === 't') FONTS.add(r[3] + ':' + (r[5] || 400));
    if (r[0] === 'w' || r[0] === 'f') { const m = /^(?:(bold) )?(\d+)px B612/.exec(r[1]); if (m) FONTS.add(m[2] + ':' + (m[1] ? 700 : 400)); }
  }
}
const fonts = [...FONTS].map(s => s.split(':').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const widths = [...widthN].sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
for (const w of [120, 264, 400, 640, 936]) if (!widths.includes(w)) widths.push(w);
console.log(`textsame: today's helpers (frozen, e7a93b80) against ${path.relative(process.cwd(), path.join(NEW, 'tools', 'engine', 'e6_panels.js')) || NEW}; ${strings.length} strings from the stories' sources, ${fonts.length} fonts, ${widths.length} panel widths, ${HARV.length} harvested calls${FROM ? '' : ' (none: no --from)'}`);

// ---- the page
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end('<!doctype html><meta charset="utf-8"><body></body>'); return; }
  const p = path.join(ROOT, u);
  if (!p.startsWith(path.join(ROOT, 'fonts')) || !fs.existsSync(p)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': 'font/woff2' }); fs.createReadStream(p).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch();
// a page of its own for each stretch of cases (the browser's text caches grow with millions of distinct strings): its
// totals added to the run's as it closes
const TOT = { cases: {}, n: 0, diffs: [], bad: 0 };
let page = null;
async function fresh() {
  if (page) await done();
  page = await browser.newPage();
  page.on('pageerror', e => console.log('page error: ' + e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  const ok = await page.evaluate(async () => {
    for (const [w, f] of [[400, 'Regular'], [700, 'Bold']]) { const ff = new FontFace('B612', `url(/fonts/B612-${f}.woff2)`, { weight: String(w) }); await ff.load(); document.fonts.add(ff); }
    await document.fonts.ready;
    return document.fonts.check('700 30px B612') && document.fonts.check('30px B612');
  });
  if (!ok) { console.log('textsame: B612 did not load'); process.exit(2); }
  await page.evaluate(([OLDT, NEWT]) => {
    const names = 'return { VC, vfont, wrapLines, textBlock, fitText, fitTitle, vButton, TXW: typeof TXW === "object" ? TXW : null, setFont: typeof setFont === "function" ? setFont : null, fontTag: typeof fontTag === "function" ? fontTag : null };';
    const O = new Function(OLDT + '\n' + names)(), N = new Function(NEWT + '\n' + names)();
    const FD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
    const mk = () => document.createElement('canvas').getContext('2d');
    const cO = mk(), cN = mk(), cU = mk();
    if (N.fontTag) N.fontTag(cN);
    // every fillText logged with its place and the font it is drawn in (nothing is drawn: only what would be)
    let L = [];
    for (const c of [cO, cN, cU]) { c.textBaseline = 'top'; c.fillText = function (t, x, y) { L.push([typeof t === 'string' ? t : typeof t + ':' + String(t), x, y, FD.get.call(this), this.textAlign, this.textBaseline]); }; }
    const res = v => (Array.isArray(v) ? 'a:' + JSON.stringify(v) : typeof v + ':' + String(v));
    const call = f => { L = []; let v; try { v = f(); } catch (e) { return 'throws ' + (e && e.name) + ': ' + (e && e.message); } return res(v) + ' ' + JSON.stringify(L); };
    const mw = (c, s) => c.measureText(s).width;
    const S = window.__ts = { cases: {}, diffs: [], n: 0 };
    const count = k => { S.cases[k] = (S.cases[k] || 0) + 1; S.n++; };
    // one call to both sides; i picks the new side's way (memo context with setFont, its font set directly, a fresh context)
    S.one = (kind, a) => {
      const i = S.n, way = i % 3, ctxN = way === 2 ? cU : cN;
      const setO = f => { cO.font = f; }, setN = f => { if (way === 0 && N.setFont) N.setFont(ctxN, f); else ctxN.font = f; };
      const run = (side, ctx, set) => {
        const H = side;
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        if (kind === 'w') return call(() => { set(a[0]); return H.wrapLines(ctx, a[1], a[2]); });
        if (kind === 'f') return call(() => { set(a[0]); return H.fitText(ctx, a[1], a[2]); });
        if (kind === 'b') return call(() => H.textBlock(ctx, a[0], 0, 0, a[1], a[2], a[3], undefined, a[4], a[5]));
        if (kind === 't') return call(() => H.fitTitle(ctx, a[0], 0, 0, a[1], a[2], a[3], undefined, a[4], a[5], a[6]));
        if (kind === 'v') return call(() => { const P = { hover: a[4] ? 'b' : null, regions: [] }; H.vButton(ctx, P, 'b', 0, 0, a[1], a[2], a[0], null, a[3]); return P.regions.length; });
      };
      count(kind);
      const o = run(O, cO, setO);
      const reps = [run(N, ctxN, setN)];
      if (i % 5 === 0) reps.push(run(N, ctxN, setN));   // (the memo's answer)
      if (i % 7 === 0 && N.TXW) { N.TXW.on = 0; try { reps.push(run(N, ctxN, setN)); } finally { N.TXW.on = 1; } }   // (the memo off)
      for (const n of reps) if (n !== o && S.diffs.length < 12) S.diffs.push([kind, JSON.stringify(a).slice(0, 200), o.slice(0, 300), n.slice(0, 300)]);
      for (const n of reps) if (n !== o) S.bad = (S.bad || 0) + 1;
      return o;
    };
    // a wrap or a cut, and the same again at the widths where its answer turns: each line's true width and each line with
    // the next word's, 0.01 px either side (measured on today's side, in that font)
    const D = [-0.01, 0, 0.01];
    S.wrapAround = (font, text, maxW) => {
      S.one('w', [font, text, maxW]);
      cO.font = font;
      let lines; try { lines = O.wrapLines(cO, text, maxW); } catch (e) { return; }
      const at = new Set();
      lines.forEach((l, k) => { at.add(mw(cO, l)); if (k + 1 < lines.length) at.add(mw(cO, l + ' ' + lines[k + 1].split(' ')[0])); });
      for (const w of at) for (const d of D) S.one('w', [font, text, w + d]);
    };
    S.fitAround = (font, text, maxW) => {
      S.one('f', [font, text, maxW]);
      if (typeof text !== 'string' || text.length < 2) return;
      cO.font = font;
      const at = new Set([mw(cO, text)]);
      for (const q of [0.25, 0.5, 0.75]) at.add(mw(cO, text.slice(0, Math.max(1, Math.round(text.length * q))) + '…'));
      at.add(mw(cO, text.slice(0, text.length - 1) + '…'));
      for (const w of at) for (const d of D) S.one('f', [font, text, w + d]);
    };
    // every cut form's width, 0.01 px either side (a cut need not get longer as the width grows: a soft hyphen before the
    // ellipsis kerns narrower than none)
    S.fitEvery = (font, text) => {
      if (typeof text !== 'string' || text.length > 120) return;
      cO.font = font;
      for (let n = 1; n <= text.length; n++) { const w = mw(cO, text.slice(0, n) + '…'); for (const d of D) S.one('f', [font, text, w + d]); }
    };
    S.vfontSame = (px, w) => { count('vfont'); if (O.vfont(px, w) !== N.vfont(px, w)) { S.bad = (S.bad || 0) + 1; if (S.diffs.length < 12) S.diffs.push(['vfont', px + ',' + w, O.vfont(px, w), N.vfont(px, w)]); } };
    S.O = O;
  }, [OLD, NEWT]);
}
async function done() {
  const o = await page.evaluate(() => ({ cases: window.__ts.cases, n: window.__ts.n, diffs: window.__ts.diffs, bad: window.__ts.bad || 0 }));
  for (const [k, v] of Object.entries(o.cases)) TOT.cases[k] = (TOT.cases[k] || 0) + v;
  TOT.n += o.n; TOT.bad += o.bad; for (const d of o.diffs) if (TOT.diffs.length < 12) TOT.diffs.push(d);
  await page.close(); page = null;
}
await fresh();

const big = 400, PER = Math.min(fonts.length, +(opt('--fonts') || 6));   // (strings a call to the page; fonts a string, in turn, so every font meets many strings)
// ---- 1: the harvested calls
for (let i = 0; i < HARV.length; i += 2000) {
  if (i && i % 6000 === 0) await fresh();
  await page.evaluate(B => {
    const S = window.__ts;
    const num = v => (v && typeof v === 'object' && 'n' in v ? (v.n === 'undefined' ? undefined : Number(v.n)) : v);
    const txt = v => (v && typeof v === 'object' && 't' in v ? (v.t === 'number' ? Number(v.v) : v.t === 'undefined' ? undefined : v.t === 'object' && v.v === 'null' ? null : v.v) : v);
    for (const r of B) {
      if (r[0] === 'w') S.wrapAround(r[1], txt(r[2]), num(r[3]));
      else if (r[0] === 'f') S.fitAround(r[1], txt(r[2]), num(r[3]));
      else if (r[0] === 'b') { S.one('b', [txt(r[1]), num(r[2]), r[3], r[4], r[5] === null ? undefined : r[5], r[6] === null ? undefined : r[6]]); S.one('b', [txt(r[1]), num(r[2]), r[3], r[4], r[5] === null ? undefined : r[5], 2]); }
      else if (r[0] === 't') S.one('t', [txt(r[1]), num(r[2]), r[3], r[4], r[5] === null ? undefined : r[5], r[6], r[7]]);
    }
  }, HARV.slice(i, i + 2000));
}
if (HARV.length) console.log(`   harvested calls done (${((Date.now() - t00) / 1000).toFixed(0)} s)`);
// ---- 2: the sources' strings at every font, at the panels' widths and where the answers turn
for (let i = 0; i < strings.length; i += big) {
  if (i && i % 3000 === 0) await fresh();
  await page.evaluate(([B, fonts, widths, PER]) => {
    const S = window.__ts, O = S.O;
    for (const [j, t] of B.entries()) for (let q = 0; q < PER; q++) {
      const [px, w] = fonts[(j * PER + q + t.length) % fonts.length];
      const f = O.vfont(px, w);
      const wl = widths[(t.length + px) % widths.length];   // (one panel width a string and font, in turn; the turning widths around it)
      S.wrapAround(f, t, wl);
      S.fitAround(f, t, widths[(t.length * 7 + px) % widths.length]);
    }
    // textBlock, fitTitle and vButton on each string at one font each (they set their own)
    for (const t of B) {
      const [px, w] = fonts[t.length % fonts.length];
      S.one('b', [t, widths[t.length % widths.length], px, Math.round(px * 1.3), w, 2]);
      S.one('t', [t, widths[(t.length + 3) % widths.length] / 2, px + 8, px + 16, w, Math.max(14, px - 6), t.length % 2 === 0]);
      S.one('v', [t, 120 + (t.length * 13) % 400, 56, { px, bold: w === 700, left: t.length % 2 === 0 }, t.length % 3 === 0]);
    }
  }, [strings.slice(i, i + big), fonts, widths, PER]);
  if ((i / big) % 10 === 9) console.log(`   strings ${i + big} of ${strings.length} (${((Date.now() - t00) / 1000).toFixed(0)} s)`);
}
// ---- 3: the edge cases
await page.evaluate(([fonts]) => {
  const S = window.__ts, O = S.O, f = O.vfont(25), fb = O.vfont(30, 700);
  const T = ['', ' ', '   ', 'word', 'Netzwerkmedizin', 'a b c d', 'two words and more words here', 'Soft­hyphen­ated words in a line',
    'Die Geschwindigkeitsbegrenzungsverordnung und die Donaudampfschifffahrtsgesellschaftskapitänsmütze', 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz',
    'α-synuclein and β-catenin bind μ-opioid receptors', '👩‍👩‍👧‍👦 a family of four 👨‍💻 at work', 'café café naïve naïve', 'AVAVAVAV TATATA WAWAWA Yo To Ty',
    'line\none\ttab', '…', 'x'.repeat(300), 'word '.repeat(80),
    '*=   Post-Transcriptional den cell_focus a\u00adb\u00adc', 'a\u00adb\u00adc\u00add AV\u00adAV', 'cafe\u0301 nai\u0308ve re\u0301sume\u0301 Ka\u0308se',
    'Netzwerk 网络医学 疾病模块', 'नेटवर्क चिकित्सा शब्द', 'شبكة الطب الحيوي', 'Сеть белков и генов', 'AVA To Ty Yo WA LT P. F. V.'];
  const W = [NaN, undefined, Infinity, -Infinity, 0, -5, 1, 12.5, 80, 200, 1e6];
  for (const t of T) for (const w of W) { S.one('w', [f, t, w]); S.one('w', [fb, t, w]); S.one('f', [f, t, w]); S.one('f', [fb, t, w]); S.one('b', [t, w, 25, 32, 400, 2]); S.one('t', [t, w, 30, 36, 700, 22, true]); }
  for (const t of T) { S.wrapAround(f, t, 150); S.fitAround(f, t, 150); S.fitAround(fb, t, 90); for (const ff of [f, fb, O.vfont(22.5)]) S.fitEvery(ff, t); }
  for (const v of [12345, 5, 0, -1.5, true, null, undefined, NaN]) for (const w of [NaN, undefined, 1000, 30, 3, 0]) { S.one('f', [f, v, w]); S.one('w', [f, v, w]); S.one('b', [v, w, 25, 32, 400, 2]); }
  S.one('t', [12345, 40, 30, 36, 700, 22, false]); S.one('t', [12345, 1000, 30, 36, 700, 22, false]);
  for (const [px, w] of fonts) S.vfontSame(px, w);
  for (const [px, w] of [[25, undefined], [25, 400], [25, 700], [22.5, 400], [25, 'bold'], [25, 900], [0, 400]]) S.vfontSame(px, w);
}, [fonts]);
await done(); const out = TOT;
await browser.close(); srv.close();
console.log(`textsame: ${out.n} cases (${Object.entries(out.cases).map(([k, v]) => `${{ w: 'wrapLines', f: 'fitText', b: 'textBlock', t: 'fitTitle', v: 'vButton' }[k] || k} ${v}`).join(', ')}): ${out.bad} differences; ${((Date.now() - t00) / 1000).toFixed(0)} s`);
for (const d of out.diffs) console.log('   ' + d.join(' | '));
process.exit(out.bad ? 1 : 0);
