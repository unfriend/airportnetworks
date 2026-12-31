// Inside us on a page, at every kind of window: every place of every way, the network off and on, and what one may open there. Asked of the page as a visitor has it, card, bar and picture together:
//   - every button is in the window, clear of all else, and what does not stand in sight comes into it by scrolling its own card; what one presses next always stands in sight
//   - no line is cut, no word broken in two, no card over the bar, no scale over card, bar or ladder; a name in the picture is in it whole, and on no other name and on nothing of ours
//   - and pressed by hand, with real clicks, taps, keys and the wheel, where a visitor once met a fault (PLAYED, below)
// The scene itself is not painted: what is asked here needs no picture. All windows with their cards, and one played by hand: a minute. --only <size>: one window, with its cards, the names in its picture at every place, and played: a minute too.
//   node packages/inside/src/test-page.mjs [--only 844x390] [-v]
import { args } from '../../../tools/lib/args.mjs';
import { root } from '../../../tools/story/lib.mjs';
const { serve } = await import('../../../tools/lib/serve.mjs'), { launch, setTestPage } = await import('../../../tools/lib/browser.mjs');
// (touch: a finger's window. zoom: a laptop's window of 1280 x 800 seen at 150 per cent)
const SIZES = [['1280x800'], ['960x600'], ['1100x640'], ['853x533', { zoom: 1 }], ['700x500'], ['390x844', { touch: 1 }], ['844x390', { touch: 1, played: 1 }]];
const { values: V } = args({ tool: 'packages/inside/src/test-page.mjs', usage: ['node packages/inside/src/test-page.mjs [--only <size>]'], about: 'The page of Inside us: every button in reach, no text cut, at every size.', flags: { only: { type: 'string', value: '<size>', help: 'one window: ' + SIZES.map(s => s[0]).join(', ') }, all: { type: 'boolean', short: 'v', help: 'say every place' }, played: { type: 'boolean', help: 'only what is played by hand (with --only <size>)' } } });
let bad = 0, asked = 0; const said = new Map(), t0 = Date.now(), no = (size, what, where) => { bad++; const k = `${size}: ${what}`; if (!said.has(k)) said.set(k, []); said.get(k).push(where); }, ok = (c, size, t, more) => { asked++; if (!c) no(size, t, more === undefined ? '' : String(more)); else if (V.all) console.log(`ok  ${size}: ${t}`); };
const srv = await serve(root), browser = await launch('soft'), errors = [];

// in the page: how it is stood somewhere, and what of it is wrong there
function ASK() {
  /* global APP, BODY, X, HAND, TREE, WAYS, GL, WINGS, NETDATA, NETCARD, NETSHOW, NETSAY, NAMES, TAGS, TAGWORD, TRIP, XS, THREE, LEAF, stopsOf, stopGo, lwOf, bodyStand, bodyGo, bodyNet, paneled, endOf, goingTo, netOffered, frame, nextNow, hereEnd, orbit */
  HOST.swap = () => {}; const r = GL.renderer; r.render = (s, c) => { if (s === GL.scene) { s.updateMatrixWorld(); c.updateMatrixWorld(); } };
  if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; const css = document.createElement('style'); css.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(css);
  const box = e => e.getBoundingClientRect(), $ = q => document.querySelector(q), shown = e => { const b = box(e); return b.width > 4 && b.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]'); }, name = e => (e.textContent.trim() || e.getAttribute('aria-label') || e.id).slice(0, 40), over = (a, b, m = 1) => a.right > b.left + m && a.left < b.right - m && a.bottom > b.top + m && a.top < b.bottom - m;
  let now = performance.now(); const step = (n, dt = 33) => { for (let i = 0; i < n; i++) frame(now += dt); };
  // (all that is wrong with what stands on the page now: [what, which])
  function wrong() {
    const L = [], W = innerWidth, H = innerHeight, panel = $('#panel'), mid = $('#explore .in-mid'), foot = $('#explore .in-foot'), P = box(panel), bar = [...document.querySelectorAll('#viewctl > *, #fcCtl')].filter(shown), was = mid ? mid.scrollTop : 0;
    if (!mid || !foot) return [['no card', '']];
    if (P.left < -1 || P.right > W + 1 || P.top < 0 || P.bottom > H + 1) L.push(['the card is not in the window', `${Math.round(P.left)} ${Math.round(P.top)} ${Math.round(P.right)} ${Math.round(P.bottom)}`]);
    for (const b of [...document.querySelectorAll('#panel button, #viewctl button, #top button')].filter(shown)) {
      const own = b.closest('.in-mid'); if (own) { const a = box(own), q = box(b); own.scrollTop += q.top - a.top - (a.height - q.height) / 2; } const q = box(b), pts = [[.5, .5], [.12, .5], [.88, .5]];
      if (q.left < -.5 || q.top < -.5 || q.right > W + .5 || q.bottom > H + .5) L.push(['a button leaves the window', name(b)]);
      else if (!pts.every(([x, y]) => { const e = document.elementFromPoint(q.left + x * q.width, q.top + y * q.height); return e && (e === b || b.contains(e)); })) L.push(['a button lies under something', name(b) + ' (' + (e => e && (e.id || e.className || e.tagName))(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)) + ')']);
      if (b.closest('#explore, #viewctl') && Math.min(q.width, q.height) < (LEAF.touch() ? 34 : 30)) L.push(['a button is too small to press', `${name(b)} ${Math.round(q.width)} x ${Math.round(q.height)}`]);
    }
    if (mid) mid.scrollTop = was;
    // (words: none cut by its box, none broken in two)
    const T = document.createRange(), W1 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let t; (t = W1.nextNode());) {
      const e = t.parentElement; if (!t.data.trim() || !e.closest('#panel, #viewctl, #inscale, #insidesay') || !shown(e) || e.closest('#insidesay') && +getComputedStyle($('#insidesay')).opacity < .1) continue; T.selectNodeContents(t); const q = box(T), h = (e.closest('button, p, h3, #inscale') || e), b = box(h);
      const near = h.closest('button') ? 3 : -1; if (q.left < b.left + near || q.right > b.right - near || q.top < b.top - 2 || q.bottom > b.bottom + 2) L.push(['a text runs out of its box', t.data.trim().slice(0, 40)]);
      if (h.matches('.netsw') && q.height > 38) L.push(['the switch says it in three lines', t.data.trim()]);
      if (h.closest('button, h3')) for (const m of t.data.matchAll(/\S+/g)) { T.setStart(t, m.index); T.setEnd(t, m.index + m[0].length); if (new Set([...T.getClientRects()].map(r => Math.round(r.top))).size > 1 && !/[-–/]/.test(m[0]) && m[0].length < 20) L.push(['a word is broken in two', m[0]]); }
    }
    // (what lies over what)
    const parts = [['the card', P], ['the bar', null, bar], ['the scale', shown($('#inscale')) ? box($('#inscale')) : null], ['the ladder', shown($('#ladder')) ? box($('#ladder')) : null], ['the top', null, [...document.querySelectorAll('#top button')].filter(shown)]]; const rects = parts.flatMap(([n, b, l]) => (l ? l.map(e => [n, box(e)]) : b ? [[n, b]] : []));
    for (let i = 0; i < rects.length; i++) for (let j = 0; j < i; j++) if (rects[i][0] !== rects[j][0] && over(rects[i][1], rects[j][1])) L.push([`${rects[j][0]} lies over ${rects[i][0]}`, '']);
    if (new Set(bar.map(e => Math.round((box(e).top + box(e).bottom) / 16))).size > 1) L.push(['the bar stands in two rows', bar.map(name).join(', ').slice(0, 60)]);
    // (the picture keeps room of its own)
    const F = LEAF.free(), share = (F[2] - F[0]) * (F[3] - F[1]) / (W * H); if (share < .30 && !BODY.sheet && !BODY.long) L.push(['little is left for the picture', Math.round(100 * share) + ' %']); if (innerWidth < innerHeight && !BODY.long && !BODY.sheet && P.height > .52 * H) L.push(['the sheet is more than half of the page', Math.round(100 * P.height / H) + ' %']);
    return L;
  }
  return {
    step, wrong, box: q => { const e = $(q), b = e && box(e); return b && [b.left, b.top, b.width, b.height]; },
    places: () => { X.net = true; const L = [], ends = ['hall', ...Object.keys(WAYS).flatMap(o => (WAYS[o].short ? ['w.' + o] : ['w.' + o, ...Object.keys(WAYS[o].forks || {}).map(f => `w.${o}.${f}`)]))].filter(e => { try { TREE.rail(e); return WAYS[endOf(e)[1]] === undefined || !WAYS[endOf(e)[1]].figs || WAYS[endOf(e)[1]].figs.includes('w'); } catch (x) { return false; } }); for (const e of ends) for (const s of stopsOf(e)) if (s.end === e || (e === 'hall' && s.end === 'hall') || (e === 'w.heart' && s.key === 'body')) L.push([e, s.lw, s.key]); X.net = false; return L; },
    // stood there, and everything asked: as it is, with the network, all of the words open (a sheet), each thing one may open
    at(e, lw, key, more) {
      const out = [], look = w => { for (const [a, b] of wrong()) out.push([a, `${e} ${key}${w}: ${b}`]); }; let n = 0; const all = (w, f) => { if (f) f(); paneled(); step(1, 16); n++; look(w); };
      BODY.sheet = ''; BODY.long = false; X.sel = ''; X.net = false; X.who = 'w'; X.look = 'open'; if (key !== 'body') { bodyStand(e, lw); step(2); all(''); if (LEAF.lies === 'sheet') { all(', all words', () => { BODY.long = true; }); BODY.long = false; } }
      if (more) { for (const s of ['more', 'options', 'sources']) all(', ' + s, () => { BODY.sheet = s; }); BODY.sheet = ''; }
      X.net = true; bodyStand(e, lw); step(2); if (netOffered()) { all(', the network on'); const L = NETSHOW.off ? [] : [...(NETCARD.net() === 'body' ? ['body:lungs', 'body:heart'] : [])]; for (const s of L) all(', ' + s, () => { X.sel = s; }); }
      X.net = false; X.sel = ''; paneled(); return [n, out];
    },
    // the names in the picture, each [words, left, top, right, bottom] in pixels: an organ's in the hall, those of a place (TAGS), a network's plates (NETSAY)
    names() {
      const L = [], g = GL.sets.trip.group.matrixWorld, v = new THREE.Vector3(), W = innerWidth, H = innerHeight, at = (x, y, z) => { v.set(x, y, z).applyMatrix4(g).project(GL.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }, put = (n, x0, y0, x1, y1, z) => { const a = at(x0, y0, z), b = at(x1, y1, z); L.push([n, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]); };
      for (const w of ['w', 'm']) if ((NAMES.on[w] || 0) > .6 && TRIP.view.lw > -.2) for (const o of NAMES.list) { const p = NAMES.at[w + o], x = NAMES.to[w + o], x0 = p[0] + (w === 'm' ? .30 : 0); put(o, Math.min(x0, x), p[1] - .7 * NAMES.half, Math.max(x0, x), p[1] + .7 * NAMES.half, p[2]); }
      const t = TAGS.now, K1 = TAGS.want.split('.'), T1 = ((WAYS[K1[0]] || {}).tags || {})[K1[1] || K1[0]] || []; if ((XS.tags_on || 0) > .5) T1.slice(0, 4).forEach((q, i) => { if (t.SEEN[i] > .6 && TAGS.at.length) { const b = t.BOX.slice(4 * i, 4 * i + 4); L.push([TAGWORD(q), (b[0] + 1) / 2 * W, (1 - b[3]) / 2 * H, (b[2] + 1) / 2 * W, (1 - b[1]) / 2 * H]); } });
      const z = NETSAY.now; if (X.net && !NETSHOW.off && z && performance.now() - z.t < 400) for (let i = 0; i < z.n; i++) if (z.SEEN[i] > .6) { const x0 = z.rows ? z.X[i] - z.W[i] / 2 : z.SIDE[i] > 0 ? z.X[i] : z.X[i] - z.W[i], h = .34 * z.H; put('plate ' + i, x0, z.Y[i] - h, x0 + z.W[i], z.Y[i] + h, 0); }
      return L;
    },
    // stood there until all of it is there and the names have found their places; what is wrong with them
    async named(e, lw, key, net) {
      BODY.sheet = ''; BODY.long = false; X.sel = ''; X.who = 'w'; X.look = 'open'; X.net = net; BODY.net = +net; BODY.open = 1; bodyStand(e, lw); step(2); if (net && (!netOffered() || NETSHOW.off)) return []; if (net && NETCARD.net() === 'body' && NETDATA.body.organs.includes(key)) X.sel = 'body:' + key; paneled();
      const end = performance.now() + 20000; for (let i = 0; i < 6; i++) { step(8, 60); await new Promise(r => setTimeout(r, i ? 45 : 5)); while ((BODY.waits > 0 || BODY.wait()) && performance.now() < end) { step(1, 60); await new Promise(r => setTimeout(r, 4)); i = 0; } }
      const N = this.names(), L = [], W = innerWidth, H = innerHeight, id = `${e} ${key}${net ? ', the network on' : ''}: `; const B = [['the card', '#panel'], ['the scale', '#inscale'], ['the ladder', '#ladder']].map(([n, q]) => [n, $(q)]).filter(q => shown(q[1])).map(([n, q]) => [n, box(q)]).concat([...document.querySelectorAll('#viewctl > *, #top button')].filter(shown).map(q => ['a button', box(q)]));
      N.forEach(([n, l, t, r, b], i) => { const R = { left: l, top: t, right: r, bottom: b }; if (l < -2 || r > W + 2 || t < -2 || b > H + 2) L.push(['a name leaves the picture', id + n]); for (const [q, Q] of B) if (over(R, Q, 4)) L.push(['a name lies under ' + q, id + n]); for (let j = 0; j < i; j++) { const o = N[j]; if (over(R, { left: o[1], top: o[2], right: o[3], bottom: o[4] }, 3)) L.push(['a name lies on another', id + n + ' and ' + o[0]]); } }); L.n = N.length; return [N.length, L];
    },
    // a card with the longest words there might be in another language
    long() { const h = $('#explore h3'), b = $('#explore .in-foot .btn'); h.textContent = 'Die Donaudampfschifffahrtsgesellschaft'; b.textContent = 'Weiter: Herzmuskelfaserbündel'; LEAF.kept(() => 0); step(1); const w = wrong(); paneled(); return w; },
    ride(e, lw) { BODY.sheet = ''; X.net = false; bodyStand('hall', TREE.home); step(2); bodyGo(e, lw, ''); step(2); const w = wrong(); HAND.touch(); step(2); return w; },
    ball() { const z = NETSAY.now, v = new THREE.Vector3(z.P[0], z.P[1], 0).applyMatrix4(GL.sets.trip.group.matrixWorld).project(GL.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
    // (Back from every place of every way: [the place, what is wrong with it])
    backs() { const L = []; for (const [e, lw, k] of this.places()) if (e !== 'hall' && k !== 'body') for (const net of [false, true]) { X.net = net; X.sel = ''; bodyStand(e, lw); step(2); paneled(); const N = nextNow(), t = document.querySelector('#explore h3').textContent, b = N.side && /back|hall/.test(N.side.id) ? N.side : N.main && N.main.id === 'hall' ? N.main : null; if (!b) { L.push([e + ' ' + k, 'no way back']); continue; } b.act(); const g = goingTo(); if (!g) { L.push([e + ' ' + k, 'it goes nowhere']); continue; } if (Math.abs(g[1] - lw) < .19) L.push([e + ' ' + k, 'only ' + Math.abs(g[1] - lw).toFixed(2)]); bodyStand(g[0], g[1]); step(2); paneled(); if (document.querySelector('#explore h3').textContent === t && !net) L.push([e + ' ' + k, 'the same card, ' + t]); } X.net = false; return L; },
    // (time made to run: until the ride is over)
    async run() { const end = performance.now() + 20000; while ((BODY.next || HAND.riding || BODY.waits > 0) && performance.now() < end) { const n = !!BODY.next || BODY.waits > 0; step(n ? 2 : 12, 50); if (n) await new Promise(r => setTimeout(r, 8)); } step(3); return performance.now() < end; },
  };
}
const peek = (p, js) => p.evaluate(s => HOST.cur.peek(s), js);
async function open(w, h, touch) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }); await setTestPage(ctx); const p = await ctx.newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', e => errors.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await p.goto(srv.url + 'index.html#inside'); await p.waitForFunction(() => HOST.curKey === 'inside' && HOST.cur && HOST.cur.peek('LOAD.done && typeof HAND !== "undefined" && !!GL.camera'), null, { polling: 50 }); await peek(p, `(() => { window.__q = (${ASK.toString()})(); GL.renderer.setAnimationLoop(null); return 1; })()`); return p;
}
// PLAYED: what a visitor once met, with the hand's own events
async function played(p, size, touch, w, h) {
  const st = () => peek(p, '({ end: HAND.end, lw: HAND.lw, goal: HAND.goal, ride: HAND.riding, next: !!BODY.next, who: X.who, net: X.net, sel: X.sel, sheet: BODY.sheet, card: BODY.card, kick: document.querySelector("#explore .kick")?.textContent || "", title: document.querySelector("#explore h3")?.textContent || "" })'), step = (n, dt) => p.evaluate(([n, dt]) => window.__q.step(n, dt), [n, dt || 33]), run = () => p.evaluate(() => window.__q.run());
  const find = t => p.evaluate(t => { const re = new RegExp('^\\s*' + t + '\\s*$'), b = [...document.querySelectorAll('#explore button, #viewctl button')].find(b => re.test(b.textContent) && b.getBoundingClientRect().width > 4); if (!b) return null; if (b.closest('.in-mid')) b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, t);
  const press = async t => { const at = await find(t); if (!at) { no(size, 'no such button when it was wanted', t + ' (' + (await st()).title + ', where there are: ' + (await p.evaluate(() => [...document.querySelectorAll('#explore button, #viewctl button')].filter(b => b.getBoundingClientRect().width > 4).map(b => b.textContent.trim()).join(' | '))) + ')'); return false; } if (touch) await p.touchscreen.tap(...at); else await p.mouse.click(...at); return true; };
  const home = async net => { await peek(p, `(() => { X.net = ${!!net}; X.sel = ''; BODY.sheet = ''; X.who = 'w'; X.look = 'closed'; bodyStand('hall', TREE.home); return 1; })()`); await step(3); await peek(p, '(() => { paneled(); return 1; })()'); };
  let a, b; await home(); await press('Heart'); a = await st(); ok(a.kick === 'On the way to' && a.end === 'w.heart', size, 'an organ pressed: the card says at once where one is going', a.kick + ' ' + a.title); await step(6); await press('Heart'); b = await st(); ok((b.ride || b.next) && b.end === a.end && Math.abs(b.goal - a.goal) < .001, size, 'pressed again on the way: nothing changes', `${a.goal} ${b.goal} ${b.ride} ${b.next}`);
  await press('Stop'); await step(12); b = await st(); ok(!b.ride && b.kick !== 'On the way to', size, 'Stop: the card tells of what is there', b.kick);
  if (!touch) { await press('Heart'); await step(8); await p.mouse.move(.7 * w, .5 * h); await p.mouse.wheel(0, 240); await step(25); b = await st(); ok(!b.ride && b.kick !== 'On the way to', size, 'the wheel on the way: one goes by hand from there', b.kick); }
  await press('Heart'); await run(); a = await st(); await press('Organ network'); await step(60, 50); b = await st(); ok(b.net && Math.abs(a.lw - b.lw) < 1e-6 && a.end === b.end, size, 'the network switch moves nobody', `${a.lw} ${b.lw}`); ok(b.sel === 'body:heart', size, 'before an organ its own links are bright', b.sel); await press('Organ network'); await step(4);
  await press('Go on: the wall'); await run(); a = await st(); await press('Options'); await press('His'); let went = 0; for (let i = 0; i < 40; i++) { await step(2); b = await st(); went = Math.max(went, Math.abs(b.lw - a.lw)); if (!b.next && b.end === 'm.heart') break; await new Promise(r => setTimeout(r, 25)); } ok(b.who === 'm' && b.end === 'm.heart' && went < .01, size, 'his in place of hers: the same place, at once', `${b.end} ${went}`);
  await p.keyboard.press('Escape'); b = await st(); ok(!b.sheet, size, 'Escape shuts what is open on the card', b.sheet); await step(30);
  await press('Other organs'); await press('Liver'); await step(14); a = await st(); await p.keyboard.press('Escape'); await step(15); b = await st(); ok(a.end === 'm.liver' && !b.ride && /heart/.test(b.kick + b.title), size, 'stopped between two organs: the card is the one on show', `${b.kick} / ${b.title}`);
  // (with the network: its own button leads to where it fills the view, and there the organs are again; and an organ is named once)
  await home(true); await step(40, 50); await press('See it closer'); await run(); await step(30); b = await st(); ok(b.kick === 'Her body' && b.card === 'body', size, 'See it closer: her body', b.kick + ' ' + b.card); ok(await find('Brain') && await find('Arm muscle'), size, 'and an organ can be chosen there'); await press('Heart'); await step(4); ok(await peek(p, 'XS.names_lit < .02'), size, 'on the way with the network on, an organ is named once'); await run(); b = await st(); ok(/^Her heart/.test(b.kick), size, 'the first place of the heart', b.kick);
  // (from the keyboard: the focus is on the button that takes its place)
  await home(); await p.evaluate(() => [...document.querySelectorAll('#explore .in-foot button')].find(b => /Liver/.test(b.textContent)).focus()); await p.keyboard.press('Enter'); await step(4); ok(await p.evaluate(() => { const e = document.activeElement; return !!e && !!e.closest('#explore') && e.tagName === 'BUTTON'; }), size, 'pressed with Enter, the focus stays on the card');
  await p.setViewportSize({ width: h, height: w }); await step(4); a = await st(); const L = await p.evaluate(() => { window.__q.step(2); return window.__q.wrong(); }); ok(a.ride && a.end === 'w.liver', size, 'turned on the way, one goes on'); for (const [x, y] of L) no(size, 'turned on the way: ' + x, y); await p.setViewportSize({ width: w, height: h }); await step(4); await run();
  // (a drag that begins on a ball of the network presses nothing)
  await home(true); await press('See it closer'); await run(); await step(40, 50); const ball = await p.evaluate(() => window.__q.ball()); if (ball && !touch) { await p.mouse.move(...ball); await p.mouse.down(); await p.mouse.move(ball[0] + 60, ball[1] + 8, { steps: 5 }); await p.mouse.up(); await step(5); b = await st(); ok(b.sel === '', size, 'a drag that begins on a ball chooses nothing', b.sel); await p.mouse.click(...ball); await step(5); }
  // (Back, from every end: another card, and far enough off to be seen)
  for (const [e, x] of await p.evaluate(() => window.__q.backs())) no(size, 'Back leads nowhere', e + ': ' + x);
}
// (one page for a mouse and one for a finger, each made smaller and turned: to open one takes as long as to ask it everything)
const pages = {};
for (const [size, o = {}] of SIZES) {
  if (V.only && V.only !== size) continue; const [w, h] = size.split('x').map(Number), t = Date.now(), k9 = o.touch ? 'finger' : 'mouse', p = pages[k9] || (pages[k9] = await open(w, h, o.touch)); await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => { window.__q.step(2); r(); }))));
  const places = V.played ? [] : await p.evaluate(() => window.__q.places()); let n = 0;
  const all = await p.evaluate(L => L.map(([e, lw, k]) => window.__q.at(e, lw, k, /^(hall|heart|heart\.motor|lungs)$/.test(k))), places); all.forEach(([m, L]) => { n += m; asked += m; for (const [a, b] of L) no(size, a, b); });
  if (!V.played) for (const [e, lw] of [['w.heart', -.75], ['w.muscle.nerve', -4.5], ['hall', 6.9]]) for (const [a, b] of await p.evaluate(([e, lw]) => window.__q.ride(e, lw), [e, lw])) no(size, a, `on the way to ${e}: ${b}`);
  for (const [a, b] of await p.evaluate(() => window.__q.long())) no(size, a, 'long words: ' + b);
  const t1 = Date.now(); let names = 0; if (V.only) for (const [e, lw, k] of places) for (const net of k === 'body' ? [true] : [false, true]) { const [m = 0, L = []] = await p.evaluate(a => window.__q.named(...a), [e, lw, k, net]); names += m; asked += m; for (const [a, b] of L) no(size, a, b); }
  if (V.only && !V.played) ok(names > 150, size, 'the names of the places and of the networks are there', names); const t2 = Date.now(); if (V.only || o.played) await played(p, size, !!o.touch, w, h);
  if (V.all) console.log(`    ${size}: ${n} cards, ${((t1 - t) / 1000).toFixed(1)} s; ${names} names, ${((t2 - t1) / 1000).toFixed(1)} s; played ${((Date.now() - t2) / 1000).toFixed(1)} s`);
}
await browser.close(); await srv.close?.();
for (const [k, L] of said) console.log(`NO  ${k}${L.filter(Boolean).length ? ` (${L.length}): ` + L.slice(0, 5).join('; ') : ''}`);
if (errors.length) { bad += errors.length; console.log('THE PAGE SAID\n' + [...new Set(errors)].join('\n').slice(0, 2000)); }
console.log(bad ? `test-page: ${bad} wrong` : `test-page: ok (${asked} asked, ${Math.round((Date.now() - t0) / 1000)} s)`); process.exit(bad ? 1 : 0);
