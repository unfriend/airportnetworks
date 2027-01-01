// ================================================================ EXPLORE ==
// The whole story is explore mode: one view that goes from the living globe to a molecule, through the woman or the man. Where one may stand and how the view goes there: sets/tree.js and sets/hand.js.
// X holds outcomes alone, what everyone in a room shares (src/SPEC.md, section 9); BODY is each device's own: how far things have got on the way there.
//   X.who 'w' or 'm'; X.at the end the view goes towards ('hall', 'w.liver', 'm.nose.virus' ...); X.lw where on that way; X.look 'closed', 'open', 'glass'; X.net the network switch; X.sel an organ picked ('')
const SCENES = [['trip', T('scene.trip'), T('scene.trip.about')]];
const TABS = [['body', T('tab.body')]];
const LOOKS = ['closed', 'open', 'glass'], PACES = ['calm', 'normal', 'quick'], ORGANS = Object.keys(WAYS), REST = [0, 0, 3.6, 0, 0, 0];
const XDEF = {
  who: { first: 'w', kind: 'str', in: ['w', 'm'] }, look: { first: 'closed', kind: 'str', in: LOOKS }, net: { first: false, kind: 'bool' }, sel: { first: '', kind: 'str' },
  at: { first: 'hall', kind: 'str' }, lw: { first: .02, kind: 'str' },
};
const COLLAB_V = 2;
const restOf = o => WAYS[o].rest || (WAYS[o].hand + .22), endOf = id => id.split('.');
// ------------------------------------------------------- places by name --
// the way's named places, from the wide to the narrow: the trunk's, the organ, and what its way file names (stops); each { key, end, lw, name(), card }. now: which of them one is at: half way between two it changes
const OUTSTOPS = [['earth', 99], ['austria', 5.7], ['vienna', 3.9], ['park', 2.3]], hasT = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), upper = s => s.charAt(0).toUpperCase() + s.slice(1), bodyOf = (w, o) => T('x.the.' + w, T('organ.' + o).toLowerCase());
// (a side way that leaves a trunk which itself goes on further in, as to the nerve's end beside the rods: the trunk's own places from there on are not on it)
const NAMED = new Map(), past = (W, f, lw) => !!f && lw < W.forks[f].from - .15, beside = (W, f) => Object.keys(W.stops || {}).some(k => !k.includes('/') && past(W, f, W.stops[k]));
// (a page has its card before a part of the picture: these places stand a little wider there, so that all the card speaks of lies in the free part: the two marks of the motor's swing and its head)
const ROOMY = { motor: .3 };
function stopsOf(end) {
  const id = end + (BODY.xr ? '*' : '') + (X.net ? pageIs() + X.who : ''); let L = NAMED.get(id); if (L) return L; const [w, o, f] = endOf(end), W = o && WAYS[o]; L = OUTSTOPS.map(([k, lw]) => ({ key: k, end: 'hall', lw: Math.min(lw, TREE.TOP), name: () => T('stop.' + k) }));
  if (BODY.xr) L.push({ key: 'figurines', end: 'hall', lw: TREE.figurines, name: () => T('stop.figurines') }); L.push({ key: 'hall', end: 'hall', lw: TREE.home, name: () => T('stop.hall') });
  // (with the network on: her trunk or his with all of it, between the hall and the organs; an organ seen from farther off than that, as the nose, has it on show itself)
  if (X.net) { const b = o ? w : X.who, l = NETMAP.bestOf('body', 'hall', pageIs()) - .30; if (l < TREE.home - .08 && !(o && restOf(o) > l)) L.push({ key: 'body', end: b + '.heart', lw: l, name: () => T('x.body.' + b) }); }
  if (W) { L.push({ key: o, end: w + '.' + o, lw: restOf(o), name: () => bodyOf(w, o), short: () => T('organ.' + o) }); if (!W.building && !W.short) for (const k in W.stops) { const p = k.split('/'), n = p.pop(); if (p.length ? p[0] !== f : past(W, f, W.stops[k])) continue; L.push({ key: o + '.' + n, end: p.length || !f ? end : w + '.' + o, lw: W.stops[k] + (BODY.xr ? 0 : ROOMY[n] || 0), name: () => T('stop.' + o + '.' + n) }); } }
  L.sort((a, b) => b.lw - a.lw); NAMED.set(id, L); return L;
}
// what is on its way, by name: the next place of the way there that is not on show yet
const comes = to => { const L = stopsOf(to[0]), lw = HAND.lw, down = to[1] < lw; let s = null; for (const x of L) if (down ? x.lw < lw - .05 : x.lw > lw + .05) { s = x; if (down) break; } return (s || L[BODY.stop]).name(); };
// (the place that the card is about; between two cards' places, the nearer one)
const stopOf = (L, card, o, lw) => { const k = card === 'close' ? o : card, i = k === 'hall' ? -1 : L.findIndex(s => s.key === k); return i < 0 ? stopAt(L, lw) : i; };
// whose way the view stands on: the hand's, but while it goes over from one organ to another and is stopped there, the one still on show
const hereEnd = () => { const r = HAND.rail, [w, o] = endOf(HAND.end); return r.organ && (r.organ !== o || r.who !== w) ? r.id : HAND.end; };
const stopAt = (L, lw) => { let i = 0; while (i + 1 < L.length && lw < (L[i].lw + L[i + 1].lw) / 2) i++; return i; };
// (with the network on, a stop is where its network fills the view: a little on or back from the place itself, never nearer to another stop than to its own)
function lwOf(s) {
  if (!X.net || s.end === 'hall' || s.key === 'body') return s.lw; const e = HAND.end.startsWith(s.end) ? HAND.end : s.end, [, o, f] = endOf(e), R = NETMAP.at({ at: o, fork: f || '', organ: '' }, s.lw + .30), p = R.on.find(q => q[1] >= .5), n = R.off && R.off.near, k = p ? p[0] : n && n.at === o && (n.fork || '') === (f || '') ? n.net : ''; if (!k || k === 'body') return s.lw; if (k === 'unit' && s.lw < -3.3) return s.lw + (pageIs() ? .17 : 0);     // (five fibres with a nerve's end on each, side by side: a page has its card and its scale before two of them)
 
  const b = NETMAP.bestOf(k, o, pageIs(), f) - .30, d = Math.abs(b - s.lw); return d < .45 && !stopsOf(e).some(q => q !== s && Math.abs(q.lw - b) < d) ? b : s.lw;
}
function stopGo(s) { bodyGo(s.end === 'hall' ? 'hall' : HAND.end.startsWith(s.end) ? HAND.end : s.end, lwOf(s)); }
// Out and In: to the next named place
function bodyStep1(d) {
  const L = stopsOf(HAND.riding ? HAND.end : hereEnd()), at = HAND.riding ? HAND.goal : HAND.lw; let to = null; if (d < 0) { for (const s of L) if (lwOf(s) > at + .04) to = s; } else to = L.find(s => lwOf(s) < at - .04) || null;
  if (!to && d > 0 && HAND.end === 'hall') return goPress(X.sel && WAYS[X.sel] ? X.sel : DEEP5[0]); if (to) stopGo(to);
}
const DEEP5 = Object.keys(WAYS).filter(o => !WAYS[o].short), DOWN = DEEP5.filter(o => !WAYS[o].building), CLOSE = Object.keys(WAYS).filter(o => WAYS[o].building || WAYS[o].short);   // (a way that is not built past its organ counts as seen close)
// to the nearest place that has a network
const nearTo = n => [n.at === 'hall' ? 'hall' : X.who + '.' + n.at + (n.fork ? '.' + n.fork : ''), (NETMAP.NETS[n.net] ? NETMAP.bestOf(n.net, n.at, pageIs(), n.fork) : n.w) - .30];
function bodyNear(n) { try { bodyGo(...nearTo(n)); } catch (e) { bodyGo('hall', TREE.home); } }

// ------------------------------------------------------------ the panel --
// One thing at a time: what one sees here (a title, at most three short sentences, one fact in one line, what is measured and what is drawn), then one large button for what comes next. All the rest stands behind a
// button of its own and takes the words' place while it is open (BODY.sheet, each device's own: 'more' the other organs, 'options', 'sources').
// On a ride the panel stands still: from the press on it says where one is going, and it is drawn again there. Moved by hand, its title follows (BODY.head) and the rest once the hand rests (engine/e6_panels.js).
// the card: from which width down, and whose; the way file's own where it gives them (cards: [[lw, key, fork], ..])
const ABOVE = .28, CARDS = [[99, 'earth'], [6.2, 'austria'], [4.7, 'vienna'], [3.05, 'park'], [1, 'above'], [ABOVE, 'hall']], big = s => ({ ...s, big: true });
function cardOf(id, lw) {
  const [, o, f] = endOf(id); let k = 'hall'; for (const [l, c] of CARDS) if (lw < l) k = c; if (o && lw < -.3) k = WAYS[o].short ? 'close' : o; if (o) for (const [l, c, g] of WAYS[o].cards || []) if (lw < l && (!g || g === f)) k = c;
  return k;
}
// where one is, or on the ride's way to
// (not the small way back into the hall that a page takes by itself, BODY.quiet: its card stays as it is)
const goingTo = () => BODY.next || (HAND.riding && !BODY.quiet && (HAND.left > .03 || Math.abs(HAND.goal - HAND.lw) > .03) ? [HAND.end, HAND.goal] : null), sheet = k => () => { BODY.sheet = BODY.sheet === k ? '' : k; BODY.knows = true; sfxAct('step', 'trip', null); paneled(); };
// (the card of a place; with the network on her trunk or his has one of its own, where that is nearer than the organ or the hall)
const cardAt = (id, lw) => { const c = cardOf(id, lw), o = endOf(id)[1]; if (!X.net || lw > TREE.home - .04 || !(c === 'hall' || c === 'close' || (o && c === o))) return c; const L = stopsOf(id); return L[stopAt(L, lw)].key === 'body' ? 'body' : c; };
// (the organ chosen on the body's network, by the way that leads into it: '' none, null one that has no way)
const chosen = () => { if (!X.net || !X.sel.startsWith('body:') || NETCARD.net() !== 'body') return ''; const o = { intestine: 'gut' }[X.sel.slice(5)] || X.sel.slice(5); return WAYS[o] && (!WAYS[o].figs || WAYS[o].figs.includes(X.who)) ? o : null; };
// (where the network that shows here fills the view: { closer, act }, or null: near enough as it is)
function fullNet() {
  const [e, lw] = placed(), [, o, f] = endOf(e), p = NETMAP.at({ at: o || 'hall', fork: f || '', organ: '' }, lw + .30).on.find(q => q[1] >= .5), k = p && p[0]; if (!k || k === 'routes' || k === 'vienna' || (o && k === 'body' && BODY.card !== 'body')) return null;
  const to = k === 'body' ? stopsOf(e).find(s => s.key === 'body') : null, at = to ? to.lw : NETMAP.bestOf(k, o || 'hall', pageIs(), f) - .30; return Math.abs(at - lw) < .13 || (k === 'body' && !to) ? null : { closer: at < lw, act: () => bodyGo(to ? to.end : e, at) };
}
const goName = s => (hasT('go.' + s.key) ? T('go.' + s.key) : T('go.on', hasT('to.' + s.key) ? T('to.' + s.key) : s.name().charAt(0).toLowerCase() + s.name().slice(1)));
const ownStops = L => L.filter(s => s.end !== 'hall' && s.key !== 'body');
// what comes next: { kind, main, alt, side, more }, each a button { id, label, act } (more: a list of them). kind: 'ride' (on the way: there at once, or stop), 'out' (outside, on the way to the hall), 'hall' (one chooses an organ), 'way',
// 'end' (nothing further in)
const AWAY = .2;   // (Back goes to a place at least so far off, in tenfolds: nearer than that one sees no difference, and the button seems dead)
function nextNow() {
  const id = hereEnd(), [w, o, f] = endOf(id), go = goingTo(), at = HAND.lw, L = stopsOf(id), here = L[BODY.stop], F0 = s => s.key !== 'austria' && s.key !== 'figurines';
  if (go) return { kind: 'ride', main: { id: 'skip', label: T('x.skip'), act: () => { const t = goingTo(); if (t && performance.now() - (BODY.went || 0) > 400) { bodySkip(t[0], t[1]); paneled(); } } }, side: { id: 'stop', label: T('x.stop'), act: bodyStop } };
  const to = s => ({ id: 'next:' + s.key, to: s, label: s === here ? T('go.closer') : goName(s), act: () => stopGo(s) }), hall = { id: 'hall', label: T('go.back.hall'), act: () => bodyGo('hall', TREE.home) }, earth = { id: 'earth', label: T('go.earth'), act: () => bodyGo('hall', TREE.TOP) };
  const N = X.net ? fullNet() : null, more = N && !(N.closer && here && here.lw < at - .35 && here.end === id) ? [{ id: 'fill', label: T(N.closer ? 'x.net.closer' : 'x.net.all'), act: N.act }] : [], so = chosen(), bodies = BODY.card === 'body' || (BODY.card === 'hall' && at < ABOVE);
  // (an organ chosen on the network of a body, and one is not before it: into it, if there is a way)
  if (so && so !== o || (so && bodies)) return { kind: 'way', main: { id: 'into:' + so, label: T('go.on', bodyOf(X.who, so).toLowerCase()), act: () => goPress(so) }, side: { id: 'mate:all', label: T('x.net.whole'), act: () => netPress('') } };
  if (BODY.card === 'body') return { kind: 'hall', net: true, side: hall, more };
  // (at the place itself, though a little wide of it: what comes after it; from farther off, nearer to it first)
  const close = here && here.lw < at - .35 && F0(here), down = L.find(s => lwOf(s) < at - .06 && F0(s) && (s !== here || close)), up = L.filter(s => lwOf(s) > at + AWAY - .001 && F0(s) && s.key !== 'body' && s !== here).pop();
  const back = !up ? null : up.key === 'hall' && o ? hall : { id: 'back', label: T('x.back'), act: () => stopGo(up) };
  // (wherever the two stand whole before one, one chooses an organ: in the hall, a little back from it, and as figurines; there a step into the hall is one button more, and nothing lies behind one)
  // (a step back from them they are too small to choose an organ on: there one goes in or out)
  if (at >= ABOVE && at < CARDS[4][0]) return { kind: 'out', main: { id: 'next:hall', label: T('go.hall'), act: () => bodyGo('hall', TREE.home) }, side: earth, more };
  // (stopped a little way in from there it is still the hall that one sees)
  if (at < ABOVE && (!o || BODY.card === 'hall')) return { kind: 'hall', net: X.net && NETCARD.net() === 'body', main: !o && down && down.key !== 'body' ? to(down) : null, side: at < TREE.home - .1 ? hall : earth, more };
  if (!o && down) return { kind: 'out', main: to(down), side: back || { id: 'straight', label: T('go.straight'), act: () => bodySkip('hall', TREE.home) }, more };
  // (where a side way leaves the trunk, at the first place after it: the choice between the two)
  if (down) { const W = o && WAYS[o], own = !f && here && here.end !== 'hall' && !close ? Object.keys((W && W.forks) || {}).find(k => beside(W, k) && here.lw < W.forks[k].from + .01 && !L.some(s => s !== here && s.end === here.end && s.lw < W.forks[k].from + .01 && s.lw > here.lw)) : '', e = own && `${w}.${o}.${own}`, s = own && stopsOf(e).find(s => s.end === e); return { kind: 'way', main: to(down), alt: s ? { id: 'next:' + s.key, label: goName(s), act: () => bodyGo(e, s.lw) } : undefined, side: back, more }; }
  const F = o && !f && !WAYS[o].building ? Object.keys(WAYS[o].forks || {}).filter(k => !beside(WAYS[o], k)) : []; if (F.length) { const B = F.map(k => { const e = w + '.' + o + '.' + k, s = stopsOf(e).find(s => s.end === e && s.lw < at - .06); return s && { id: 'next:' + s.key, label: goName(s), act: () => bodyGo(e, s.lw) }; }).filter(Boolean); if (B.length) return { kind: 'way', main: B[0], alt: B[1], side: back, more }; }
  return { kind: 'end', main: hall, side: back === hall ? null : back, more };
}
// the words: { kick (where on the way), title, text, keys (what the drawn lines of a network mean: [[colour, dashed, words]]), fact, is, src }
const cardTitle = (k, w) => (hasT('card.' + k + '.title') ? T('card.' + k + '.title') : hasT('stop.' + k) ? T('stop.' + k) : WAYS[k] ? bodyOf(w, k) : '');
function wordsNow() {
  const go = goingTo(), id = go ? go[0] : hereEnd(), [w, o] = endOf(id);
  // (on the way: where to, and no more; what there is to say of it is said when one is there)
  if (go) { const k = BODY.card; return { kick: T('x.going'), title: k === 'body' ? T('x.body.' + w) : k === 'close' ? bodyOf(w, o) : cardTitle(k, w), text: '', fact: '', is: '', src: '' }; }
  const S = ownStops(stopsOf(id)), i = S.findIndex(s => s === stopsOf(id)[BODY.stop]), out = OUTSTOPS.filter(s => s[0] !== 'austria'), j = out.findIndex(s => BODY.card === s[0]), so = X.net && X.sel.startsWith('body:');
  // (where the trunk ends in side ways alone, the count goes on to the end of the longest: the last place is reached)
  const more = o && !endOf(id)[2] ? Math.max(0, ...Object.keys(WAYS[o].forks || {}).filter(k => !beside(WAYS[o], k)).map(k => ownStops(stopsOf(`${w}.${o}.${k}`)).length - S.length)) : 0, kick = BODY.card === 'body' || (so && chosen() !== '' && chosen() !== o) ? T('x.body.' + (o ? w : X.who)) : o && i >= 0 ? (S.length > 1 ? T('x.of', bodyOf(w, o), i + 1, S.length + more) : T('x.body.' + w)) : j >= 0 ? T('x.of', T('x.wayin'), j + 1, out.length + 1) : T(BODY.card === 'austria' ? 'x.wayin' : 'stop.hall');
  const N = X.net && !NETSHOW.off && !(o && NETCARD.net() === 'body' && BODY.card === 'close' && !inBody(o)) && NETCARD.words(X.sel); if (N) return { kick, ...N };      // (a network on show, or one of its nodes: sets/net_card.js. Never the bodies' before an organ that has no part in it)
  const k = BODY.card || 'hall', c = 'card.' + k, t = (...K) => { for (const x of K) if (hasT(x)) return T(x); return ''; };
  if (k === 'close') { const x = 'card.close.' + o; const own = SHAPED.includes(o) ? '' : 'card.close.own'; return { kick, title: bodyOf(X.who, o), text: t(x + '.text', 'card.close.text'), fact: t(x + '.fact'), is: t(x + '.is', own + '.is', 'card.close.is'), src: t(x + '.src', own + '.src', 'card.close.src') }; }
  if (k === 'hall' && (stopsOf(id)[BODY.stop] || {}).key === 'figurines') return { kick: T('stop.figurines'), title: T(c + '.title'), text: T('card.figurines.text'), fact: '', is: T(c + '.is'), src: T(c + '.src') };
  return { kick, title: cardTitle(k, X.who), text: t(c + '.text'), fact: t(c + '.fact'), is: t(c + '.is'), src: t(c + '.src') };
}
// ---- its rows, each twice: for the page (html, acts) and for the headset (draw: 1,024 wide, a pixel is a 38th of a degree there: 50 of them, what every line is set in, are 1.3 degrees, and a button is nearly three)
// (the first two sentences: what a headset's card says of a network, and of anything whose words are too long for it; Read on has the rest)
const FIRST = [/$^/, /^(?:[\s\S]*?[.!?](?=\s|$)\s*){1,2}/, /^[\s\S]*?[.!?](?=\s|$)/], firstOf = t => { const m = LAID.cut && FIRST[LAID.cut].exec(t || ''); return m ? m[0].trim() : t || ''; }, factOut = () => LAID.cut > 1 || (LAID.cut && X.net), cutNow = c => !!LAID.cut && (firstOf(c.text) !== c.text || (LAID.cut > 1 && !!c.fact));
const SHAPED = ['stomach', 'gut', 'colon'];   // (of the organs one only sees close: those whose shape is a measured one; the others are our own shapes, notes/organs.md)
const LIGHT = '#c9d4e3', fits = (ctx, t, W, px, least, weight) => { while (px > least && (setFont(ctx, vfont(px, weight)), textW(ctx, t) > W)) px -= 2; return px; };
const oneLine = (ctx, t, x, y, W, px, least, col, weight) => { px = fits(ctx, t, W, px, least, weight); return textBlock(ctx, t, x, y, W, px, Math.round(px * 1.32), col, weight, 2); };
const LAID = { z: 1, bare: false, cut: 0, gap: 0 };   // (how the headset's card is laid just now: drawExplorePane, engine/e6_panels.js)
const wordsRow = {
  html() {
    const c = wordsNow(), line = (col, dash) => `<svg width="34" height="8" style="flex:none"><line x1="2" y1="4" x2="32" y2="4" stroke="${col}" stroke-width="3" stroke-linecap="round"${dash ? ' stroke-dasharray="6 6"' : ''}/></svg>`;
    // (where there is no room for all of it: as many whole lines of the words as fit, and Read on under them; the small print waits behind it: LEAF.fit, sets/page.js)
    const rest = !!(c.text || c.is || c.dots);
    return `<div class="said${BODY.long ? ' all' : ''}"><p class="kick">${esc(c.kick)}</p><h3>${esc(c.title)}</h3>${c.text ? `<p class="text">${esc(c.text)}</p>` : ''}${rest ? `<button type="button" class="btn read" data-act="long" aria-expanded="${!!BODY.long}">${esc(T(BODY.long ? 'x.less' : 'x.read'))}</button>` : ''}${(c.keys || []).map(([col, dash, t]) => `<p class="key">${line(col, dash)}${esc(t)}</p>`).join('')}${c.dots ? `<p class="rest dots">${c.dots.map(([col, t]) => `<span style="white-space:nowrap"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${col};box-shadow:0 0 0 1px rgba(0,0,0,.35);margin-right:7px;vertical-align:-1px"></span>${esc(t)}</span>`).join('')}</p>` : ''}${c.fact ? `<p class="fact">${esc(c.fact)}</p>` : ''}${c.is ? `<p class="rest is">${esc(c.is)}</p>` : ''}</div>`;
  },
  get acts() { return { 'data-act="long"': () => { BODY.long = !BODY.long; sfxAct('step', 'trip', null); renderAll(); } }; },
  draw(ctx, P, x, y, W) {
    const c = wordsNow(), y0 = y, z = LAID.z, cut = cutNow(c); if (XR.main && P === XR.main) P.tick = [40, Math.round(y) - 8, 944, 140];
    // (Read on stands at the end of the line over the title: there it costs the card no line of its own; the words themselves answer to a press too)
    let wr = 0; if (cut) { setFont(ctx, vfont(TYPE.kick, 700)); wr = Math.round(textW(ctx, T('x.read'))) + 44; tileB(ctx, P, { id: 'words', label: T('x.read'), act: sheet('words') }, x + W - wr, y - 14, wr, 62, TYPE.kick); }      // (clear of a title that runs the whole width under it)
    setFont(ctx, vfont(fits(ctx, c.kick, W - wr - 20, Math.round(TYPE.kick * z), 40, 700), 700)); ctx.fillStyle = VC.cyan; ctx.fillText(fitText(ctx, c.kick, W - wr - 20), x, y); y += 64 * z; oneLine(ctx, c.title, x, y, W, Math.round(TYPE.title * z), 46, VC.ink, 700); y += 86 * z;
    if (c.text) { const h = textBlock(ctx, firstOf(c.text), x, y, W, Math.round(TYPE.text * z), Math.round(TYPE.text * 1.32 * z), VC.ink, 400, 7); if (cut) P.regions.push({ id: 'words', x: x - 6, y: y - 4, w: W + 12, h: h + 4, fn: sheet('words') }); y += h + 18 * z; }
    for (const [col, dash, t] of c.keys || []) { ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash(dash ? [14, 15] : []); ctx.beginPath(); ctx.moveTo(x + 4, y + 28); ctx.lineTo(x + 92, y + 28); ctx.stroke(); ctx.setLineDash([]); y += oneLine(ctx, t, x + 116, y, W - 116, Math.round(TYPE.text * z), 46, VC.ink, 400) + 8 * z; }
    if (c.dots) { let u = x; const h = 64 * z; setFont(ctx, vfont(Math.round(TYPE.text * z), 400)); for (const [col, t] of c.dots) { const w = 48 + textW(ctx, t); if (u > x && u + w > x + W) { u = x; y += h; } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(u + 15, y + 26, 14, 0, 2 * Math.PI); ctx.fill(); ctx.fillStyle = VC.ink; ctx.fillText(t, u + 44, y); u += w + 34; } y += h + 8 * z; }
    if (c.fact && !factOut()) { ctx.fillStyle = VC.cyan; ctx.fillRect(x, y + 2, 7, 60 * z); y += Math.max(64 * z, oneLine(ctx, c.fact, x + 26, y + 4, W - 26, Math.round(TYPE.text * z), 46, VC.ink, 700)) + 14 * z; }
    if (c.is && !LAID.bare) y += oneLine(ctx, c.is, x, y, W, Math.round(TYPE.text * z), 48, LIGHT, 400) + 6;
    return y - y0;
  }, gap: 22,
};
// (the button to press next keeps its place from card to card, so that one can press it again without aiming anew)
// buttons on one line, each as wide as its share (part); big: the one to press next. n: that many a line, all alike
// (big: the one to press next, the only one filled bright; every other is a line round its words, and filled softly where it is the one that is on)
const TYPE = { kick: 50, title: 64, text: 50, btn: 50 };
function tileB(ctx, P, b, x, y, w, h, px = TYPE.btn) {
  const pad = b.pad || 0, w1 = w - pad; let L = [b.label], p = fits(ctx, b.label, w1 - 30, px, Math.min(px, 48), 700); if (textW(ctx, b.label) > w1 - 30 && b.label.includes(' ')) { const Q = b.label.split(' '); let best = 1e9; for (let i = 1; i < Q.length; i++) { const s = [Q.slice(0, i).join(' '), Q.slice(i).join(' ')], m = Math.max(textW(ctx, s[0]), textW(ctx, s[1])); if (m < best) { best = m; L = s; } } p = fits(ctx, textW(ctx, L[0]) > textW(ctx, L[1]) ? L[0] : L[1], w1 - 24, Math.min(px, Math.floor((h - 8) / 2.14)), 30, 700); } else if (textW(ctx, b.label) > w1 - 30) p = fits(ctx, b.label, w1 - 24, px, 30, 700);
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = b.big ? VC.cyan : b.on ? 'rgba(70,217,255,0.26)' : 'rgba(149,166,189,0.10)'; ctx.fill(); if (!b.big) { ctx.lineWidth = b.flash ? 7 : b.on ? 4 : 2.5; ctx.strokeStyle = b.flash ? '#ffffff' : b.on ? VC.cyan : 'rgba(201,212,227,0.50)'; ctx.stroke(); }
  setFont(ctx, vfont(p, 700)); ctx.fillStyle = b.big ? '#04131c' : VC.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; L.forEach((t, i) => ctx.fillText(fitText(ctx, t, w1 - 12), x + pad + w1 / 2, y + h / 2 + 2 + (i - (L.length - 1) / 2) * p * 1.08)); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  P.regions.push({ id: b.id, x, y, w, h, fn: b.act });
}
const buttons = (items, o = {}) => ({
  gap: o.gap === undefined ? 16 : o.gap, only: o.only, items,
  html() { const L = items(); return L.length ? `<div class="row" style="grid-template-columns:${o.n ? `repeat(${o.n},minmax(0,1fr))` : L.map(b => `minmax(0,${b.part || 1}fr)`).join(' ')}">${L.map((b, i) => `<button type="button"${o.from && !i ? ` style="grid-column:${o.from}"` : ''} class="btn${b.big ? ' primary big' : b.tall ? ' big' : ''}${b.small ? ' small' : ''}" data-act="${esc(b.id)}"${b.on === undefined ? '' : ` aria-pressed="${!!b.on}"`}>${esc(b.label)}</button>`).join('')}</div>` : ''; },
  get acts() { const A = {}; for (const b of items()) A[`data-act="${esc(b.id)}"`] = b.act; return A; },
  draw(ctx, P, x, y, W) {
    const L = items(), h = o.h || 104, g = 14, n = o.n || L.length, all = L.reduce((s, b) => s + (b.part || 1), 0); let bx = x, by = y; if (!L.length) return -(this.gap);
    L.forEach((b, i) => { if (o.n && i && i % n === 0) { bx = x; by += h + g; } const w = o.n ? (W - g * (n - 1)) / n : (W - g * (L.length - 1)) * (b.part || 1) / all; tileB(ctx, P, b, bx, by, w, h, o.px); bx += w + g; });
    return by - y + h;
  },
});
const says = (text, o = {}) => ({ gap: 14, only: o.only, when: o.when, html: () => (o.head ? `<h3>${esc(text())}</h3>` : `<p class="${o.cls || (o.weight ? 'ask' : o.col ? 'is' : '')}">${esc(text())}</p>`), draw: (ctx, P, x, y, W) => (o.skip && o.skip()) ? -14 : textBlock(ctx, text(), x, y, W, Math.round((o.px || TYPE.text) * LAID.z), Math.round((o.px || TYPE.text) * 1.32 * LAID.z), o.col || VC.ink, o.weight || 400, o.lines || 3) });
// a choice: its name at the left, its answers beside it
const choice = (label, items) => ({ gap: 22, html: () => segHtml({ seg: T(label), items }, new Map()), get acts() { const A = {}; for (const b of items()) A[itemAttrs(b)] = b.act; return A; },
  draw(ctx, P, x, y, W) { const h = 96, L = items(), a = 284, w = (W - a - 12 * (L.length - 1)) / L.length; setFont(ctx, vfont(fits(ctx, T(label), a - 14, TYPE.text, 40, 400))); ctx.fillStyle = VC.ink; ctx.fillText(T(label), x, y + 22); L.forEach((b, i) => tileB(ctx, P, b, x + a + i * (w + 12), y, w, h)); return h; } });
const press = (id, label, act, o) => ({ id, label, act: () => { BODY.knows = true; act(); }, ...o });
// (the organs: the one that one is at, or on the way to, is lit)
const goes = (L, at) => L.map(o => press('go:' + o, T('organ.' + o), () => { BODY.sheet = ''; goPress(o); }, at === undefined ? {} : { on: at === o })), CLOSED = () => CLOSE.filter(o => !DEEP5.includes(o) && (!WAYS[o].figs || WAYS[o].figs.includes(X.who)));
const zooms = () => [press('out', T('x.out'), () => bodyStep1(-1)), press('in', T('x.in'), () => bodyStep1(1))], shut = () => buttons(() => [big(press('shut', T('x.shut'), sheet(BODY.sheet)))], { gap: 0 });
// (whether a network belongs here, whatever the switch says; and whether the bodies are in sight)
const pageIs = () => (BODY.xr ? 0 : LEAF.side() ? 1 : 2), placed = () => goingTo() || [HAND.rail.id, HAND.lw], netHere = () => { const [e, lw] = placed(), [, o, f] = endOf(e); return NETMAP.at({ at: o || 'hall', fork: f || '', organ: '' }, lw + .30).on.some(p => p[1] >= .5); }, atBodies = () => { const [e, lw] = placed(), o = endOf(e)[1]; return lw < ABOVE && lw > (o ? WAYS[o].hand || -1.1 : -1.1) - .02; };
const netItems = () => [['on', true], ['off', false]].map(([k, v]) => press('net:' + k, T('x.net.' + k), () => bodyNet(v), { on: X.net === v }));
const inOrgan = () => !!endOf(goingTo() ? goingTo()[0] : hereEnd())[1] && BODY.card !== 'body' && BODY.card !== 'hall';
const SHEETS = {
  // (from an organ's own card all of them; the hall's has the five itself)
  more: () => [says(() => T(inOrgan() ? 'x.others' : 'x.more'), { head: true, px: 60, weight: 700, lines: 1 }), buttons(() => goes(inOrgan() ? [...DEEP5, ...CLOSED()] : CLOSED(), endOf(hereEnd())[1] || ''), { n: 3, h: 100, gap: 26 }), shut()],
  options: () => [says(() => T('x.options'), { head: true, px: 60, weight: 700, lines: 1 }),
    choice('x.who', () => ['w', 'm'].map(w => press('who:' + w, T('x.who.' + w), () => bodyWho(w), { on: X.who === w }))),
    choice('x.pace', () => PACES.map(k => press('pace:' + k, T('x.pace.' + k), () => { HAND.speed = k; sfxAct('step', 'trip', null); paneled(); }, { on: HAND.speed === k }))),
    choice('x.step', zooms), ...(X.net && !netHere() ? [choice('x.net', netItems)] : []), ...(HAND.lw < ABOVE && !netHere() && !X.net ? [says(() => T('x.net.not'), { col: LIGHT })] : []), says(() => T(BODY.xr ? 'x.stick' : LEAF.touch() ? 'x.fingers' : 'x.wheel'), { col: LIGHT }), shut()],
  // (a headset's: all the words of the place, where its card had room for the first two sentences)
  words: () => { const c = wordsNow(); return [says(() => c.title, { head: true, px: 60, weight: 700, lines: 2 }), says(() => c.text, { lines: 12 }), ...[c.fact, c.is].filter(Boolean).map((t, i) => says(() => t, { lines: 3, col: i ? LIGHT : '' })), shut()]; },
  sources: () => { const c = wordsNow(); return [says(() => T('x.sources'), { head: true, px: 60, weight: 700, lines: 1 }), ...[...(X.net ? [c.fact] : []), c.is, ...String(c.src || '').split('\n')].filter(Boolean).map((t, i) => says(() => t, { px: 46, lines: 14, col: i ? LIGHT : '' })), shut()]; },
};
// what could not be fetched, and why no network shows here, with where one does
function troubles() {
  const o = endOf(HAND.end)[1], lost = WINGS.failed(o), off = X.net && !goingTo() && NETSHOW.off, R = { lost: [], off: [] };
  if (lost) R.lost.push(says(() => T('x.failed', o ? bodyOf(X.who, o) : T('stop.' + (lost === 'globe' ? 'earth' : 'vienna')))), buttons(() => [press('again', T('x.retry'), () => { WINGS.again(lost); paneled(); })], { h: 90 }));
  // (the reason in a line or two, the way there under it: where there is no network the switch itself is left out)
  // (no button to it where Go on leads to that very place)
  const m = off && off.near && off.near.at && nextNow().main, there = m && m.to && (([e, l]) => m.to.end === e && Math.abs(lwOf(m.to) - l) < .4)(nearTo(off.near));
  if (off) R.off.push(...(off.why ? [says(() => off.why, { cls: 'off', skip: () => LAID.cut && !!(off.near && off.near.at) })] : []), ...(off.near && off.near.at && !there ? [buttons(() => [press('near', T('x.net.near', off.near.label || ''), () => bodyNear(off.near))], { h: 96, gap: 24 })] : []));
  return R;
}
// (on a ride: how much of it is behind one. A page's line is moved by sets/ladder.js, and a headset's is a small mesh there, laid where this leaves room, so that no panel is drawn for it)
const goneRow = { gap: 16, html: () => '<div class="gone" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>', draw(ctx, P, x, y, W) { P.gone = [x, y, W]; return 14; } };
// (until the first press: how one presses, first of all and large, with the hand's ray and its trigger drawn beside it)
const aimRow = { only: 'xr', gap: 26, when: () => !BODY.knows && !goingTo(), draw(ctx, P, x, y, W) {
  const h = 84, m = y + h / 2; rr(ctx, x - 4, y, W + 8, h, 18); ctx.fillStyle = 'rgba(70,217,255,0.15)'; ctx.fill(); ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = VC.cyan;
  ctx.beginPath(); ctx.ellipse(x + 48, m - 9, 23, 13, -.25, 0, 7); ctx.moveTo(x + 38, m + 4); ctx.lineTo(x + 29, m + 28); ctx.moveTo(x + 56, m + 2); ctx.lineTo(x + 46, m + 27); ctx.stroke(); ctx.setLineDash([1, 12]); ctx.beginPath(); ctx.moveTo(x + 84, m - 17); ctx.lineTo(x + 122, m - 26); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = VC.cyan; ctx.beginPath(); ctx.moveTo(x + 57, m + 6); ctx.lineTo(x + 74, m + 10); ctx.lineTo(x + 62, m + 21); ctx.fill();
  const px = fits(ctx, T('x.aim'), W - 164, 50, 40, 700); setFont(ctx, vfont(px, 700)); ctx.fillStyle = VC.ink; ctx.textBaseline = 'middle'; ctx.fillText(T('x.aim'), x + 146, m + 2); ctx.textBaseline = 'top'; return h; } };
// the card of a page in its two parts: the words, which scroll, and the foot, which stays (sets/page.js); of: what it is about (the same card written anew stays scrolled where it was)
const card = (of, mid, foot) => { const H = L => L.filter(r => r && r.html && !(r.when && !r.when())).map(r => r.html()).join(''); return { only: 'page', html: () => `<div class="in-mid" data-of="${esc(of)}">${H(mid)}</div><div class="in-foot">${H(foot)}</div>`, get acts() { const A = {}; for (const r of [...mid, ...foot]) if (r && r.acts) Object.assign(A, r.acts); return A; } }; };
// (wherever there is a network to see, from the globe on; where there is none no switch: lit, it said that one was on that nobody saw. What is on and shows nothing here says the card, with the way to the nearest)
const netOffered = () => netHere();
const netSwitch = { only: 'page', html: () => `<button type="button" class="btn netsw" data-act="net" aria-pressed="${X.net}"><i></i><span>${esc(netWord())}</span></button>`, get acts() { return { 'data-act="net"': () => bodyNet(!X.net) }; } };
const PANES = {
  body: () => {
    const xr = L => L.map(r => ({ ...r, only: 'xr' })), S = SHEETS[BODY.sheet]; if (S) { const L = S(); return [card(BODY.sheet, L.slice(0, -1), L.slice(-1)), ...xr(L)]; }
    const N = nextNow(), go = goingTo(), o = endOf(go ? go[0] : hereEnd())[1], b2 = (b, x) => press(b.id, b.label, b.act, x), T1 = troubles(), more = N.more || [], small = b => ({ ...b, small: true });
    const mates = X.net && !NETSHOW.off && !go ? NETCARD.more(X.sel, netGo).filter(r => !(N.side && N.side.id === 'mate:all' && r.items && r.items[0].id === 'mate:all')).map(r => (r.words ? says(() => r.words, { col: LIGHT }) : buttons(() => r.items.map(b => b2(b, { on: b.on })), { n: r.n, h: r.h || 84 }))) : [];
    const ask = says(() => T(N.net ? (LEAF.touch() && !BODY.xr ? 'x.choose.tap' : 'x.choose.net') : BODY.figure ? 'x.choose.' + X.who : 'x.choose'), { weight: 700, lines: 2 }), five = [...goes(DEEP5), press('more', T('x.more'), sheet('more'))];
    // (where a way forks, the main way first and filled, the side way after it, as large and with a line round it)
    const main = [N.main, N.alt].filter(Boolean).map((b, i) => ({ ...b2(b), big: N.kind !== 'ride' && !i, tall: true, part: 2 })), side = N.side && b2(N.side, { part: 1, tall: true });
    // on a page the button for what comes next stands in one place, whatever else the foot has: over the last line of small ones, what there is to choose over it. On the way: the organs, should one want another
    const five5 = N.kind === 'end' && LEAF.tall(), line = (L, x) => buttons(() => L.map(b => ({ ...b, tall: false, small: true })), x), out = N.kind === 'hall' ? [...more.map(b => b2(b)), ...(N.main ? [b2(N.main)] : []), ...(side ? [side] : [])] : [], last = [...(out.length === 1 ? out : []), ...lastItems(five5)];
    const foot = N.kind === 'hall' ? [ask, buttons(() => five.map(b => ({ ...b, big: false, tall: true })), { n: 3 }), ...(out.length > 1 ? [line(out)] : [])]
      : [...(go || five5 ? [buttons(() => goes(DEEP5, o), { n: 3 })] : []), ...(more.length ? [line(more.map(b => b2(b)))] : []), buttons(() => [...main, ...(side ? [side] : [])])];
    const page = card(go ? 'go' : BODY.card + BODY.stop + X.net + X.sel, [...T1.lost, wordsRow, ...mates, ...T1.off], [...(go ? [goneRow] : []), ...foot, line(last, go ? { n: 3, from: 3 } : {})]);   // (Options stands where it stands on an organ's card: a press as one arrives meets no other button)
    // in a headset
    const R = [aimRow, wordsRow, ...mates];
    // (how they stand and the network, over what one presses next; in the hall the way out to the Earth stands in the foot)
    R.push(...T1.lost, ...T1.off); if (go) R.push(goneRow, buttons(() => [...main, side], { h: 124, gap: 0 }));
    else if (N.kind === 'hall') R.push(...(N.net || !BODY.knows ? [] : [ask]), buttons(() => five, { n: 3, h: 98 }), switches, ...(out.length > 1 ? [buttons(() => out, { h: 92, gap: 0 })] : []));
    else {
      // (what one presses next last of all, so that it stands in one place from card to card: the panel grows upwards, drawMain)
      if (N.kind === 'end' && !(X.net && X.sel)) R.push(buttons(() => goes(DEEP5.filter(k => k !== o)), { n: 4, h: 92 })); R.push(switches);
      // (where a way forks, the two stand side by side, the main way where the next step always stands, and Back over them)
      const fork = main.length > 1, over = [...(fork && side ? [side] : []), ...more.map(b => b2(b))]; if (over.length) R.push(buttons(() => over, { h: 88 }));
      R.push(buttons(() => (fork ? main : side ? [main[0], N.kind === 'out' ? { ...side, part: 2 } : side] : main.slice(0, 1)), { h: 124, gap: 0 }));
    }
    return [page, ...xr(R)];
  },
  // the strip that is always in reach: under the picture on a page, the panel's foot in a headset. How they stand where one sees them, the network where there is one
  bar: () => [
    { seg: T('x.look'), items: looks, only: 'page', cls: flashed() ? 'look flash' : 'look', when: atBodies }, { ...netSwitch, when: netOffered }, { seg: T('x.step'), items: zooms, only: 'page', cls: 'zoom' },
    { only: 'xr', items: footItems, draw(ctx, P, x, y, W) {
      const L = footItems(), h = 96, g = 14; let px = TYPE.btn + 2, w; do { px -= 2; setFont(ctx, vfont(px, 700)); w = L.map(b => textW(ctx, b.label) + 40); } while (px > 28 && w.reduce((s, v) => s + v + g, -g) > W); const more = (W - w.reduce((s, v) => s + v + g, -g)) / L.length; let a = x;
      L.forEach((q, i) => { tileB(ctx, P, q, a, y, w[i] + more, h, px); a += w[i] + more + g; }); return h; } },
  ],
};
// the last line of the card, on a page and in a headset alike (there it is the panel's foot, so that a sheet that opens leaves it standing)
const lastItems = all => { const go = goingTo(), o = endOf(go ? go[0] : hereEnd())[1]; return [...(go || !o || nextNow().kind === 'hall' ? [] : [press('more', T(all ? 'x.more' : 'x.others'), sheet('more'), { on: BODY.xr && BODY.sheet === 'more' ? true : undefined })]), ...(go ? [] : [press('sources', T('x.sources'), sheet('sources'), { on: BODY.xr && BODY.sheet === 'sources' ? true : undefined })]), press('options', T('x.options'), sheet('options'), { on: BODY.xr && BODY.sheet === 'options' ? true : undefined })]; };
// a headset's twin of the page's bar: how they stand where one sees them, and the network where there is one, with a switch's own mark
const switches = { only: 'xr', gap: 16, when: () => atBodies() || netOffered(), draw(ctx, P, x, y, W) {
  const A = atBodies() ? looks() : [], N = netOffered(), h = 104, wn = N ? (A.length ? 384 : W) : 0, wa = A.length ? (W - (N ? wn + 14 : 0) - 8 * (A.length - 1)) / A.length : 0; A.forEach((b, i) => tileB(ctx, P, { ...b, flash: b.on && flashed() }, x + i * (wa + 8), y, wa, h, 48));
  if (N) { const a = x + W - wn, m = y + h / 2; tileB(ctx, P, { id: 'net', label: netWord(), act: press('net', '', () => bodyNet(!X.net)).act, on: X.net, pad: 84 }, a, y, wn, h, 48); rr(ctx, a + 16, m - 21, 70, 42, 21); ctx.fillStyle = X.net ? VC.cyan : '#6c7d94'; ctx.fill(); ctx.beginPath(); ctx.arc(a + (X.net ? 65 : 37), m, 16, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } return h; } };
// (the switch of the network can change how they stand, a brain's bundles want a head of glass: the answer that is lit now says so for a moment)
const flashed = () => BODY.flash > 0;
// (what kind of network one would see: no newcomer can know what "Network" shows)
const netWord = () => { const [e, lw] = placed(), [, o, f] = endOf(e), N = NETMAP.at({ at: o || 'hall', fork: f || '', organ: '' }, lw + .30), on = N.on.reduce((a, b) => (a && a[1] >= b[1] ? a : b), null), k = 'x.net.is.' + (on ? on[0] : ''); return T(hasT(k) ? k : 'x.net'); };
function looks() { return LOOKS.map(k => press('look:' + k, T('x.look.' + k), () => bodyLook(k), { on: lookSeen() === k })); }
// (a headset set to show the controls alone has no card over its foot: then how they stand and the network are in it)
function footItems() { if (xrPanels() !== 'shown') return [...(atBodies() ? looks() : []), ...(netOffered() ? [press('net', netWord(), () => bodyNet(!X.net), { on: X.net })] : [])]; const N = nextNow(), one = N.kind === 'hall' ? [...(N.more || []), N.main, N.side].filter(Boolean) : []; return [...(one.length === 1 ? [press(one[0].id, one[0].label, one[0].act)] : []), ...lastItems(N.kind === 'end' && !!endOf(hereEnd())[1])]; }
//#use segHtml itemAttrs
//#use @explore-std -pickWith -pickPos -pickText -choosePick -bindCanvas -X -collabState -collabApply -collabView -collabSetView
const X = { tw: 0, tm: 0, tab: TABS[0][0], scene: SCENES[0][0], ctl: {}, t0: 0, turn: 'off', ...xFirst() };

// ----------------------------------------------------- where one stands --
const handOn = t => handOf(t, { gate: WINGS.gate, wide: WINGS.wide, clock: () => performance.now() < HANDS.till }), HANDS = { till: 0 }; let TREE = TREES.page, HAND = handOn(TREE);
// open, glass: how far the switch has got (0 to 1); kind: how much each figure's own opening (round the organ one goes to) counts; dark: the short dark of a skip; next: what it hides
const BODY = { xr: false, eye: 0, open: 0, glass: 0, net: 0, kind: {}, dark: 0, next: null, veil: null, told: '', sent: 0, hands: { page: HAND }, first: true, waited: 0, say: {}, mode: '', lift: 0, up: '', snap: false, netAt: '' };
BODY.stop = 0; BODY.card = 'hall'; BODY.head = ''; BODY.sheet = ''; BODY.knows = false; BODY.looked = 0; BODY.going = false; BODY.opened = false; BODY.lwas = 0; BODY.near = ''; BODY.names = { w: 0, m: 0 }; BODY.goes = 0; BODY.lit = 0; BODY.ring = 0; BODY.figure = ''; BODY.auto = ''; BODY.flash = 0; BODY.rest = 0; BODY.keyed = 0; BODY.long = false; const KINDS = ['open', 'head', 'skull', 'arm']; for (const w of ['w', 'm']) for (const k of KINDS) BODY.kind[w + k] = 0;
const sm01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), toward = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));
// a headset has a tree of its own (its places at life size, at one's own eyes' height): the place stays
function bodyHand() {
  const xr = !!(XR.on || GL.seat), up = XR.on ? GL.rig.position.y : BODY.xr && BODY.eye || 1.6, eye = !xr ? 0 : up > .9 && up < 2.1 ? Math.round(up * 20) / 20 : 1.6;   // (your eyes over the real floor as the scene was placed; where nothing is known of the floor, a standing person's; the pretend headset of the tools is on only while it draws)
  if (xr === BODY.xr && eye === BODY.eye) return;
  const end = HAND.end, home = end === 'hall' && Math.abs(HAND.goal - TREE.home) < .02, lw = HAND.goal, pace = HAND.speed, ride = HAND.riding && !home, now = HAND.lw; BODY.xr = xr; BODY.eye = eye; TREE = TREES.of(xr, eye); HAND = handOn(TREE); HAND.speed = pace; HAND.jump(end, home ? TREE.home : ride ? now : lw); if (ride) HAND.go(end, lw); told(true);
}
// all that the panel shows, as one line: it is drawn anew when this changes
const saidNow = go => [go ? go.join() : hereEnd() + (N => [N.kind, N.main?.id, N.side?.id, N.more && N.more.length].join())(nextNow()), BODY.stop, BODY.card, X.who, X.look, X.net ? X.sel + (go ? '' : NETSHOW.off ? NETSHOW.off.why + (NETSHOW.off.near ? NETSHOW.off.near.net : '') : NETCARD.net()) : '', atBodies(), netHere(), lookSeen(), WINGS.failed(endOf(HAND.end)[1])].join('|');
// what the room and the panel are told: the outcome of what the hand does (hand: 1 let go, 2 held). While one still waits in the dark or in the hall for a place, that place is the outcome: the hall one stands in meanwhile is never told
function told(quiet) { const n = BODY.next; X.at = n ? n[0] : HAND.end; X.lw = Math.round(1000 * (n ? n[1] : HAND.goal)) / 1000; if (X.at !== 'hall') X.who = X.at[0]; arrives(); leaves(); if (!quiet) paneled(); }
// (the organ one stood before was chosen on the body's network by itself, and is let go as one leaves it: farther off the whole network is on show again. One that was pressed stays)
function leaves() { if (!BODY.auto) return; const o = endOf(X.at)[1]; if (X.sel !== BODY.auto) BODY.auto = ''; else if (inBody(o) !== BODY.auto.slice(5) || X.lw > restOf(o) + .16 || cardAt(X.at, X.lw) === 'body') { X.sel = BODY.auto = ''; BODY.over = ''; $('#tip').style.opacity = 0; } }
// (the page's own panel cannot be seen in a headset, which draws its panel from the same PANES: written again as one takes it off)
// (which card and which stop: worked out anew with every telling too, for the network switch changes the list of the stops, and by the old count the card offered a place one stood at)
function standing(go, at) { const L = stopsOf(at), lw = go ? go[1] : HAND.lw; BODY.card = cardAt(at, lw); BODY.stop = stopOf(L, BODY.card, endOf(at)[1], lw); return L; }
function paneled() { { const go = goingTo(); standing(go, go ? go[0] : hereEnd()); } WINGS.view.turned = performance.now() + 1500; if (XR.on) { BODY.unsaid = true; updateExtraLabels(); return; } const t0 = performance.now(); BODY.unsaid = false; LEAF.kept(renderAll); STALLS.did('the panel told', t0); }
function bodyGo(end, lw, sound = 'whoosh', quiet = false) { const t0 = performance.now(); BODY.quiet = quiet; BODY.went = t0; BODY.long = false; BODY.rest = 0; HAND.go(end, lw); STALLS.did('the way to ' + end, t0); told(); if (sound) sfxAct(sound, 'trip', null, { dur: .8 }); }
// stopped where one is: a press on Stop, Escape
function bodyStop() { BODY.next = null; HAND.touch(); told(); BODY.rest = -performance.now(); }
// there at once, behind a short dark
function bodySkip(end, lw) { BODY.next = [end, lw]; BODY.long = false; BODY.rest = 0; }
// a page, moved by hand or stopped between the hall and an organ, where there is nothing to see and nothing to press: once the hand rests the view goes on to the nearer of the two. Two notches of the wheel towards an organ and it goes in, one alone and
// it is the hall again; the same on the way out. In a headset nothing moves by itself: there the card has the way back and the way out (nextNow)
function bodyRest(n) {
  if (!BODY.rest || BODY.xr || APP.mode !== 'explore' || goingTo() || Math.abs(HAND.v) > .02 || n - Math.abs(BODY.rest) < (BODY.rest < 0 ? 350 : 850)) return; const cut = BODY.rest < 0, lw = HAND.lw, h = TREE.home, end = hereEnd(), o = endOf(end)[1]; BODY.rest = 0;
  if (lw > h + .18 || lw < h + .02 && lw > h - .02 && !o || !(BODY.card === 'hall' || lw > h - .3) || BODY.test) return; if (o && restOf(o) > lw - .04) return; const s = o && lw < h - .14 && !cut && BODY.wheels > 0 && stopsOf(end).find(s => s.lw < lw - .04); if (s) stopGo(s); else bodyGo('hall', h, '', true);
}
function bodyJump(end, lw) { const t0 = performance.now(); HAND.jump(end, lw); BODY.unmet = BODY.snap = true; STALLS.did('there at once, ' + end, t0); for (const k in BODY.kind) BODY.kind[k] = 0; const [w, o] = endOf(end); if (o) BODY.kind[w + (WAYS[o].opens || 'open')] = 1; told(); }
// (for a picture, look.mjs: stood at a place, everything as it is there, a network that is on as if switched on there; twist: the base turned by so many degrees and the view with it)
function bodyStand(end, lw, twist) { bodyHand(); HAND.twist = twist || 0; BODY.next = null; if (X.net) BODY.netAt = endOf(end)[1] || ''; bodyJump(end, lw); BODY.dark = 0; }
// an organ pressed: to its first stop, always; one is there already, or on the way there: nothing more
const samePlace = (end, lw, to = .06) => { const g = goingTo(), e = g ? g[0] : hereEnd(), l = g ? g[1] : HAND.lw; return e === end && Math.abs(l - lw) < to; };
// (an organ by its name in the body's network: the gut and the large bowel are measured as one)
const inBody = o => { const n = { gut: 'intestine', colon: 'intestine', muscle: '' }[o]; return n === undefined ? (NETDATA.body.organs.includes(o) ? o : '') : n; }, noNet = () => { X.net = false; X.sel = BODY.auto = BODY.over = BODY.netAt = ''; $('#tip').style.opacity = 0; };
// (one seen from so near that neither its own ball, which lies before the skin, nor any other organ is in the picture: the spleen, the pancreas)
const tight = o => !!inBody(o) && restOf(o) < -.95;
// (the network is on in the organ it was switched on in, and for the whole bodies if it was in the hall: BODY.netAt. By hand or by the buttons, at another organ's own card it is put away)
function arrives() {
  const o = endOf(X.at)[1]; if (!X.net || !o) return; const c = cardAt(X.at, X.lw); if (c === 'body' || c === 'hall' || X.lw >= -.3) return; if (BODY.netAt !== o || (tight(o) && (c === o || c === 'close'))) return noNet(); if ((c === o || c === 'close') && inBody(o) && (!X.sel.startsWith('body:') || X.sel === BODY.auto)) X.sel = BODY.auto = 'body:' + inBody(o);
}
// (what is bright while nothing is chosen: before an organ its own links, before the whole bodies everybody's)
function ownLinks() { const [e, lw] = placed(), o = endOf(e)[1], c = cardAt(e, lw); return X.net && o && BODY.netAt === o && (c === o || c === 'close') && inBody(o) ? 'body:' + inBody(o) : ''; }
function goPress(o, w = X.who) {
  // (whoever goes to an organ meets that organ first, its own card and its own picture: the network one had on is put away, and the switch stands there for the organ's own links)
  if (X.net && BODY.netAt !== o) noNet(); if (X.who !== w) X.who = w; const end = w + '.' + o, s = stopsOf(end).find(q => q.key === o), lw = s ? lwOf(s) : restOf(o);
  if (samePlace(end, lw)) { sfxAct('step', 'trip', null); paneled(); return; } bodyGo(end, lw);
}
// (the network of the place one stands at, lit there: nobody is moved by it, but from the two organs named above. Where it would fill the picture better from somewhat nearer or farther off, the card has a button for that: fullNet. Before an organ its own links are bright)
function bodyNet(v) {
  if (X.net === v) return; const was = lookSeen(); X.net = v; X.sel = BODY.auto = ''; BODY.netAt = ''; sfxAct(v ? 'rise' : 'whoosh', 'trip', null, { dur: 1.2 }); if (v) { const [e, lw] = placed(), [, o, f] = endOf(e), on = NETMAP.at({ at: o || 'hall', fork: f || '', organ: '' }, lw + .30).on.find(p => p[1] >= .5); if (o && lw < -.3 && cardAt(e, lw) !== 'body') BODY.netAt = o; if (on && on[0] === 'body') X.sel = BODY.auto = ownLinks();
    // (from such an organ one step back to her whole trunk or his, its own links bright there)
    const s = BODY.netAt === o && tight(o) && stopsOf(e).find(q => q.key === 'body'); if (s) { BODY.netAt = BODY.auto = ''; X.sel = 'body:' + inBody(o); bodyGo(s.end, s.lw); } }
  if (atBodies() && lookSeen() !== was) BODY.flash = performance.now() + 1600; paneled();
}
// (hers and his at the same place: there at once, behind a short dark, for on the way from one to the other there is nothing to see; one who has no such place: the hall)
function bodyWho(w) {
  BODY.figure = BODY.near = w; if (X.who === w) { paneled(); return; } X.who = w; const [, o, f] = endOf(HAND.riding ? HAND.end : hereEnd()); sfxAct('step', 'trip', null); if (o && !FITS[w].site[o]) bodyGo('hall', TREE.home); else if (o) { X.sel = ''; bodySkip([w, o, f].filter(Boolean).join('.'), HAND.riding ? HAND.goal : HAND.lw); } paneled();
}
// (what one sees: on the way into an organ the body opens round it whatever the switch says; Closed there means out again, and shut)
// (and with the network on a closed body is of glass; Closed there means the network off)
const openedNow = () => { const go = BODY.next || [HAND.end, HAND.riding ? HAND.goal : HAND.lw]; return !!endOf(go[0])[1] && go[1] < -.3; };      // (on the way there already: the switch says from the press on what one is about to see)
// (with the body's network on, a figure stays shut and of glass down to where the network ends, though one stands before an organ: goal, where one is going)
// (and the brain's own network stands in a head of glass, whatever the switch says: the brain sits where it belongs, and one sees into it)
const bareNow = (goal, o) => X.net && o === 'brain' && goal < -.2;
const stillNow = (goal, o) => X.net && X.look !== 'open' && !!o && (WAYS[o].short ? !!inBody(o) : goal > -1.02 && (o === 'muscle' || !!inBody(o))), lookSeen = () => { const [e, lw] = placed(); return bareNow(lw, endOf(e)[1]) ? 'glass' : X.look !== 'closed' ? X.look : openedNow() && !stillNow(lw, endOf(e)[1]) ? 'open' : X.net ? 'glass' : 'closed'; };
function bodyLook(k) { if (k === 'open' && bareNow(placed()[1], endOf(placed()[0])[1])) { X.look = k; return bodyNet(false); } if (k === 'closed' && X.look === k && X.net && !openedNow()) return bodyNet(false); if (k === 'closed' && openedNow()) { X.look = k; bodyGo('hall', TREE.home); return; } if (X.look === k) return; X.look = k; sfxAct(k === 'glass' ? 'rise' : 'whoosh', 'trip', null, { dur: 1.6 }); paneled(); }
function bodyNudge(d, at) { if (BODY.next || BODY.dark > .3) return; if (d > 0) bodyAim(at); HAND.nudge(d, at); told(true); }
// zooming in from the hall goes to the organ nearest to where one points (at: view units from the middle of the picture; none: the one chosen last), until the picture is a figure's upper half: then it stays
const _ac = [0, 0, 0], _am = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 };
function bodyAim(at) {
  const lw = HAND.lw, o0 = endOf(HAND.end)[1]; if (at && BODY.locked && performance.now() - BODY.wheel < 700) return; BODY.locked = false; if (lw > .55 || lw < -.28 || (o0 && lw < TREE.home - .12)) return; let best = '', least = 1e9;
  if (!at) { if (!o0) best = X.who + '.' + (X.sel && WAYS[X.sel] ? X.sel : BODY.was || 'heart'); }
  else for (const w of ['w', 'm']) for (const o of DEEP5) { mountOf(w, o, _am); seen(_am.at, _ac); const e = w + '.' + o, d = Math.hypot(_ac[0] - at[0], _ac[1] - at[1]) * (e === HAND.end ? .7 : 1); if (d < least) { least = d; best = e; } }
  // (on the figure under the pointer, and once in one breath: what one went for stays, though the picture slides under a hand that rests)
  if (best && at) BODY.locked = lw < TREE.home; if (best && !HAND.end.startsWith(best)) { HAND.aim(best); X.who = best[0]; }
}

// what the page leaves free: under its bar of buttons, beside the card or above it, left of the ruler. In the hall the two people stand whole in the middle of that, with air round them; further in, what a stop is about stands
// in its middle above the card of a narrow page (a wide one has room enough, as the shell sets it). A page only. Measured four times a second, followed softly; how much of the hall's seat counts goes by the width of the view
const SEAT = { at: 0, w: 0, h: 0, to: [0, 0, 1, 0, 0], now: null, P: new Float64Array(11), z: 1 };
function pageSeat(dt) {
  LEAF.step(HAND.lw); const c = GL.camera, v = c.view, Q = SEAT; if (GL.bare || !v || !v.enabled) { Q.now = null; Q.z = 1; return; }
  const n = performance.now(), w = v.fullWidth, h = v.fullHeight, to = Q.to, fresh = !Q.now || w !== Q.w || h !== Q.h; if (fresh || n - Q.at > 250) {
    Q.at = n; Q.w = w; Q.h = h; const wide = LEAF.side(), B = LEAF.free(), x0 = B[0] + .015 * w, x1 = B[2] - .012 * w, y1 = wide ? Math.min(.92 * h, B[3] + .02 * h) : B[3], y0 = wide ? Math.max(.08 * h, B[1]) : 56 + .035 * (y1 - 56), y2 = wide ? y1 : y1 - .035 * (y1 - 56);
    // (the box round both, as the camera would see them at the hall's own place with the whole canvas for it)
    const P = Q.P; TREES.page.rail('hall').at(TREES.page.home, P); const u = Math.pow(10, P[3]), sa = Math.sin(P[4] * D2R), ca = Math.cos(P[4] * D2R), D = c.position.length() || orbit.cur[2] /* (before its first frame the camera stands at nought: the page opened on bare floor and slid up) */, t = Math.tan(c.fov * D2R / 2); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    const see = (x, y, z) => { x = (x - P[0]) / u; y = (y - P[1]) / u; z = (z - P[2]) / u; const Y = y * ca - z * sa, d = (D - y * sa - z * ca) * t, X = w / 2 * (1 + x / (d * c.aspect)), Y1 = h / 2 * (1 - Y / d); a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Y1); b1 = Math.max(b1, Y1); };
    for (const k of ['w', 'm']) { const F = FITS[k]; see(F.x, FITS.plinth + F.tall, 0); see(F.x - .45, 0, 0); see(F.x + .45, 0, 0); see(F.x, 0, .45); }
    const Z = clamp(Math.max((a1 - a0) / Math.max(80, x1 - x0), (b1 - b0) / Math.max(80, y2 - y0)), .8, 2); to[0] = (a0 + a1) / 2 - Z * (x0 + x1) / 2; to[1] = (b0 + b1) / 2 - Z * (y0 + y2) / 2; to[2] = Z; to[3] = wide ? 0 : APP.mode === 'explore' ? clamp(.5 - (52 + y1) / (2 * h), 0, .3) * h : .21 * h; to[4] = wide ? w / 2 - (B[0] + B[2]) / 2 : 0;
  }
  if (fresh || BODY.test) Q.now = to.slice(); else { const e = 1 - Math.exp(-Math.min(dt, .1) / .22); for (let i = 0; i < 5; i++) Q.now[i] += (to[i] - Q.now[i]) * e; }
  const k = sm01((HAND.lw + .55) / .38) * (1 - sm01((HAND.lw - .12) / .4)), N = Q.now, xn = N[4], x = xn + (N[0] - xn) * k, y = N[3] + (N[1] - N[3]) * k, Z = Q.z = 1 + (N[2] - 1) * k;
  if (Math.abs(v.offsetX - x) > .3 || Math.abs(v.offsetY - y) > .3 || Math.abs(v.width - Z * w) > .3) { c.setViewOffset(w, h, x, y, Z * w, Z * h); c.updateProjectionMatrix(); }
}
// each frame, after the sticks and buttons have moved the view (orbit, as in every story) and before the camera is set
function bodyMove(dt) {
  if (!XR.on) pageSeat(dt);
  BODY.age = (BODY.age || 0) + dt; STALLS.frame(BODY.xr, HAND.lw, WINGS.plan && WINGS.plan.w ? WINGS.plan.w.name : '');
  BODY.opened = openedNow();
  bodyHand(); if (BODY.unsaid && !XR.on) paneled(); const c = orbit.cur; orbit.to = null;
  if (Math.abs(c[2] - 3.6) > 1e-5 && dt > 0) { const v = clamp(-Math.log(c[2] / 3.6) / (1.5 * dt), -1, 1); if (v > 0) bodyAim(null); HAND.push(v); BODY.pushed = true; c[2] = 3.6; } else if (BODY.pushed) { BODY.pushed = false; BODY.knows = true; HAND.let(); told(); }
  if (c[0] || c[1]) { WINGS.view.turned = performance.now(); HAND.turn(-c[0], c[1]); c[0] = c[1] = 0; } c[3] = c[4] = c[5] = 0; if (HAND.lw < .4) X.tw = X.tm = Math.round(HAND.user.azT);   // (indoors a turn by hand is the bases')
  if (!BODY.veil) { BODY.veil = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x05070b, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); BODY.veil.renderOrder = 2000; BODY.veil.frustumCulled = false; BODY.veil.visible = false; GL.scene.add(BODY.veil); }
  const ar = LOOK.o.ar, to = BODY.next || [HAND.end, HAND.riding ? HAND.goal : HAND.lw], [, o1, f1] = endOf(to[0]), Q = WINGS.view; BODY.waits = BODY.next ? WINGS.busy(to[0], to[1]) : HAND.held !== null ? Math.max(.01, WINGS.making(HAND.end, HAND.goal), WINGS.busy(HAND.end, HAND.held - .02), WINGS.busy('hall', HAND.held + .02)) : 0;
  if (BODY.unmet && !BODY.next && !BODY.test) { const b = WINGS.busy(HAND.end, HAND.lw); if (b) { BODY.waits = b; BODY.dark = 1; } else BODY.unmet = false; }   // (stood at once where nothing is yet: the dark, till it is there)
  Q.organ = o1 || ''; Q.fork = f1 || ''; Q.from = HAND.rail.organ || ''; Q.fromFork = HAND.rail.fork || ''; Q.lw = HAND.lw; Q.skip = !!BODY.next; Q.net = X.net; Q.moves = Math.abs(HAND.v) > 1e-3; Q.goes = BODY.next ? to[1] : HAND.goal; Q.goal = BODY.next ? to[1] : HAND.held !== null ? HAND.held + ((Math.abs(HAND.held - HAND.lw) < .01 ? HAND.goal < HAND.lw : HAND.held < HAND.lw) ? -.4 : .4) : HAND.riding ? HAND.goal : Math.abs(HAND.lw - BODY.lwas) > 1e-4 ? HAND.lw + 1.5 * Math.sign(HAND.lw - BODY.lwas) : HAND.lw; BODY.lwas = HAND.lw;
  STALLS.part('the shell and the story, before the view'); if (!HAND.riding) { const t0 = performance.now(), t1 = t0 + (BODY.xr ? .7 : 3); while (TREE.warm(1) && performance.now() < t1); STALLS.did('ways worked out ahead', t0); }   // (the ways to the other places, before anybody asks for them)
  WINGS.step(dt, BODY.xr, BODY.waits > 0 || (!HAND.riding && BODY.late()), BODY.dark >= 1);     // (an organ of the list stands deeper than what comes softly does: one waits for it, or it never came)
  if (BODY.next && (BODY.dark >= 1 || ar) && !BODY.waits) { const [e, lw] = BODY.next; BODY.next = null; bodyJump(e, lw); }
  BODY.dark = clamp(BODY.dark + (BODY.next && !BODY.waits ? dt / .22 : -dt / .5), 0, 1); BODY.veil.visible = BODY.dark > .002 && !ar; BODY.veil.material.opacity = sm01(BODY.dark); if (BODY.veil.visible) { BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld); BODY.veil.scale.setScalar(Math.max(1, 3 * GL.camera.near)); }
  { const t0 = performance.now(); HANDS.till = t0 + (BODY.xr ? 1.5 : 5); HAND.step(Math.min(dt, .05)); STALLS.did('the hand', t0); }
  const n = performance.now(); if (BODY.wheel && !BODY.rests && n - BODY.wheel > 200) { BODY.rests = true; BODY.rest = n; told(); } bodyRest(n); if (BODY.flash && n > BODY.flash) { BODY.flash = 0; paneled(); }
  // what the panel says of where one is: drawn anew only as it changes; the ladder beside it, and what one waits for
  // (on a ride: where it goes, told once at its start and again there; moved by hand: the title, twice a second at most, and all of it once the hand rests)
  const go = goingTo(), moves = !go && !BODY.going && Math.abs(HAND.v) >= .02, at = go ? go[0] : hereEnd(), L = standing(go, at);
  if (n - BODY.looked > (moves ? 500 : 90) || !!go !== BODY.going) {
    BODY.looked = n; BODY.going = !!go; const said = moves && BODY.told ? BODY.told : saidNow(go), head = X.net && !go && !NETSHOW.off ? 'net ' + NETCARD.net() : BODY.card + BODY.stop, fresh = said !== BODY.told;
    if (fresh || head !== BODY.head) { BODY.told = said; BODY.head = head; if (fresh && X.at !== HAND.end && !HAND.riding) { if (HAND.end === 'hall') BODY.was = endOf(X.at)[1] || ''; told(true); } if (fresh || !XR.on) paneled(); }
  }
  const fail = WINGS.failed(endOf(to[0])[1]), wait = BODY.waits > 0 && (BODY.waited += dt) > .35; if (!(BODY.waits > 0)) BODY.waited = 0; const o = BODY.say; o.stops = L; o.now = BODY.stop; o.end = at === 'hall' ? TREE.home : TREE.rail(at).bottom; o.lw = HAND.lw; o.on = APP.mode === 'explore' ? 1 : 0; o.say = (fail && (BODY.next || HAND.held !== null)) || (wait && (XR.on || !go)) ? T(fail ? 'x.failed' : 'x.coming', upper(comes(to))) : ''; o.share = fail ? 0 : BODY.waits; o.ready = go && !fail && BODY.waited > .15 ? Math.max(.02, BODY.waits) : 0; o.gone = go ? Math.max(.01, HAND.gone) : 0; LADDER.step(o);
  // (the short chapter again: from the hall, both closed)
  if (APP.mode !== BODY.mode) { if (APP.mode === 'story' && BODY.mode) { anew(); if (HAND.end !== 'hall' || Math.abs(HAND.lw - TREE.home) > .02) bodySkip('hall', TREE.home); } BODY.mode = APP.mode; if (APP.mode === 'explore') { $('#btnMode').textContent = T('x.again'); if (!XR.on && n - BODY.keyed < 2500) BODY.focus = 3; }
    // (a phone's page shows the picture alone, with no word of what one can do: the shell's focus view. This story's card stands open there from the start; its handle shuts it, Controls opens it again)
    const F = HOST.focus; if (!XR.on && F && F.on && F.on()) { if (APP.mode === 'story') F.text(true); else F.drawer(true); } }
  // (the first card waits until one begins: its seven seconds would take it away while it is read. In a headset there is no such card: one stands in the hall, and its panel says the same. In a shared room its clock runs as the room's)
  // (who began by the keyboard finds it on the first of the organs)
  else if (BODY.focus && APP.mode === 'explore' && !--BODY.focus) { const b = document.querySelector('#explore .in-foot .btn'); if (b) b.focus({ preventScroll: true }); }
  else if (APP.mode === 'story' && !(HOST.room && HOST.room.inRoom && HOST.room.inRoom())) { if (XR.on) APP.enterExplore(); else if (APP.playing && APP.t > 2.4) APP.playing = false; }
}
// (Start again: all as it was at first, not the place alone: hers, shut, no network, the usual speed, nothing open on the card)
function anew() { X.look = 'closed'; X.net = false; X.sel = ''; X.who = 'w'; HAND.speed = 'normal'; Object.assign(BODY, { sheet: '', long: false, figure: '', near: '', auto: '', over: '', flash: 0, rest: 0, was: '' }); }
// ... and before the world is laid: the pose for every level, and what is open, by time (a lid is never left hanging half way)
// In a headset the panel hangs at the left, low, from 42 to 14 degrees, and the scale at the right from 22: the middle of what is free lies some four degrees right of straight ahead, over the panel's upper edge. So far the whole picture moves over,
// in view units (one is twenty degrees), to the right and up, by the width of the view alone and softly: most of it a little, and more where what a card speaks of lay behind that card: [[lw, right, up], ...] down each way; 'heart.seam': from its fork on.
// (a page has its own way to the same: pageSeat)
const ASIDES = {
  all: [[-.2, .16, 0], [-.9, .12, .04], [-1.3, .16, .08], [-9, .16, .08]], nose: [[-1.5, 0, 0], [-2.2, .46, .62], [-2.8, .46, .62], [-3.2, .25, .30], [-3.9, 0, 0]], heart: [[-.95, 0, 0], [-1.3, .32, .12], [-2, .1, .05], [-3.6, 0, 0], [-5.8, 0, 0], [-6.12, .12, .10], [-6.7, .05, .05], [-7.7, .2, .15], [-8.3, .28, .2]], 'heart.seam': [[-5.3, .05, .1], [-5.9, .05, .1], [-6.6, .12, .12]],
  'muscle.nerve': [[-4.9, .05, .05], [-5.4, .25, .2], [-5.8, .25, .2], [-6.6, 0, 0]], 'muscle.skin': [[-5.6, 0, 0], [-6.8, .2, .05], [-7.2, .2, .05], [-7.9, 0, 0]], liver: [[-4.4, 0, 0], [-4.95, .15, .1], [-6.4, .1, .05], [-7.2, .18, .25], [-8.1, .22, .2]], 'nose.virus': [[-6.8, 0, 0], [-7.2, .1, .06]], 'nose.nucleus': [[-6.3, 0, 0], [-6.9, .15, .15]], brain: [[-6.5, 0, 0], [-7.1, .05, .1]],
};
const _as = [0, 0, ''], asideAt = (L, lw, i) => { let k = 0; while (k < L.length && L[k][0] > lw) k++; if (!k) return L[0][i]; if (k === L.length) return L[k - 1][i]; const a = L[k - 1], b = L[k]; return a[i] + (b[i] - a[i]) * sm01((a[0] - lw) / (a[0] - b[0])); };
function aside(r, lw, dt) {
  let x = 0, y = 0; if (BODY.xr && APP.mode === 'explore' && lw < .3) { const k = sm01((.3 - lw) / .5), o = r.organ, f = r.fork, S = f && ASIDES[o + '.' + f], T = o && ASIDES[o]; x = asideAt(ASIDES.all, lw, 1); y = asideAt(ASIDES.all, lw, 2); const L = S && lw < S[0][0] + .3 ? S : T; if (L) { x += asideAt(L, lw, 1); y += asideAt(L, lw, 2); } x *= k; y *= k; }
  const e = BODY.snap || BODY.test || !dt ? 1 : 1 - Math.exp(-dt / .3); _as[0] += (x - _as[0]) * e; _as[1] += (y - _as[1]) * e; if (Math.abs(_as[0]) < 1e-4 && !x) _as[0] = 0; if (Math.abs(_as[1]) < 1e-4 && !y) _as[1] = 0; return _as;
}
const _ln = [0, 0, 0], _lq = [0, 0, 0, 1], MELT = [-1.35, -1.6], BARE = [-1.12, -1.23], LEAVE = [-1.15, -1.35], LIDS = .95, ASIDE = 1.1, OPENS = { open: [-.45, -.74], head: [-.62, -.84], skull: [-.45, -.70], arm: [-.45, -.70] };   // (ASIDE: how far, metres, the one of the two whom one does not go to glides out of the picture on its plinth as one comes near the other: solid all the way, and gone once no eye at the seat can turn that far; LIDS: seconds of an opening, its line and its lid, sets/shell.js)
function bodyStep(S, dt) {
  const P = HAND.pose, lw = P[3], O = TRIP.own, V = TRIP.view, r = HAND.rail, a = P[4] * D2R / 2, b = P[5] * D2R / 2, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  O.u = 1; O.n++; O.f[0] = P[0]; O.f[1] = P[1]; O.f[2] = P[2]; O.lw = lw; O.q[0] = sa * cb; O.q[1] = ca * sb; O.q[2] = sa * sb; O.q[3] = ca * cb;
  // (a network and its plates stand in the middle of what the panel leaves free: the view goes over sideways as far as that takes, sets/net_say.js)
  // (and in a headset what a place is about stands in the middle of what panel and scale leave free, not behind the panel: ASIDES)
  { const L = NETSAY.step(dt, X.net ? 1 : 0), A = aside(r, lw, dt); if (L[0] || L[1] || A[0] || A[1]) { const w = Math.pow(10, lw); _ln[0] = (L[0] + A[0]) * w; _ln[1] = (L[1] + A[1]) * w; _ln[2] = 0; _lq[0] = -O.q[0]; _lq[1] = -O.q[1]; _lq[2] = -O.q[2]; _lq[3] = O.q[3]; TRIP.turn(_lq, _ln, _ln); for (let i = 0; i < 3; i++) O.f[i] -= _ln[i]; } }
  V.P = P; V.end = HAND.end; V.who = r.who; V.organ = r.organ; V.fork = r.fork; V.lw = lw; V.xr = BODY.xr; V.ar = !!LOOK.o.ar; V.tip = r.tip(lw); V.look = X.look; V.net = X.net;
  const goal = BODY.next ? BODY.next[1] : HAND.riding ? HAND.goal : lw, bare = bareNow(goal, r.organ), clear = X.look === 'glass' || bare || (X.net && X.look === 'closed'); if (bare && lw < -.66) BODY.open = 0; BODY.open = toward(BODY.open, X.look === 'open' && !bare && BODY.glass < .02 ? 1 : 0, dt / LIDS); BODY.glass = clear && BODY.open > .02 ? BODY.glass : toward(BODY.glass, clear ? 1 : 0, BODY.glass < .02 || X.look === 'open' || (X.look === 'closed' && !X.net) || WINGS.sent('organs_glass') ? dt / 1.4 : 0);   // (once begun it waits, in a headset, till the organs in glass are on the card; the lid is back before the clay clears, and the clay before a lid comes off)
    // (the network shines through glass: on porcelain it would be a smear)
  BODY.net = toward(BODY.net, X.net ? 1 : 0, dt / 2.2); V.netOn = sm01(BODY.net);
  // (the body goes where the way inside begins to fill the picture: melt, src/ways/<organ>. The brain's own network stands in a head of glass, and glass and network leave together: V.bare, how far)
  BODY.bare = toward(BODY.bare || 0, X.net && r.organ === 'brain' ? 1 : 0, dt / 1.2); V.bare = sm01(BODY.bare);
  { const m = r.organ && r.W.melt || MELT, b = V.bare; for (const k of ['shell', 'organs']) { const l = SETS[k].world.lw; l[2] = m[0] + (BARE[0] - m[0]) * b; l[3] = m[1] + (BARE[1] - m[1]) * b; } const h = r.organ && r.W.leave || LEAVE, l = SETS.hall.world.lw; l[2] = h[0]; l[3] = h[1]; }
  // (a body opens once it fills the picture, not while it still stands across the hall: a trunk from OPENS[0] on, a head from OPENS[1]; on a ride out it is shut again before one has gone back so far, and by hand a little further off than it opened)
  const still = stillNow(goal, r.organ), kind = r.organ ? r.who + (r.W.opens || 'open') : '', by = r.organ ? OPENS[r.W.opens] || OPENS.open : OPENS.open, near = !still && lw < (HAND.riding && HAND.goal >= -.3 ? by[1] : BODY.kind[kind] > 0 ? by[0] + .08 : by[0]), leave = sm01((-.24 - lw) / .34), glass = sm01(BODY.glass);
  // (a head opens only once its side is turned to us: before that one saw the cut face beside the half of her face that stays. `faced`: within 14 degrees of it, and 40 to shut it again)
  const faced = r.W && r.W.opens === 'head' ? Math.abs((((P[r.who === 'm' ? 7 : 6] - HAND.twist - r.W.turn) % 360) + 540) % 360 - 180) < (BODY.kind[kind] > 0 ? 40 : 14) : true;
  ['w', 'm'].forEach((w, i) => {
    const R = ROOT[w], on = P[8 + i], other = P[9 - i]; R.turn = P[6 + i]; R.y = FITS.plinth + P[10]; R.q[1] = Math.sin(R.turn * D2R / 2); R.q[3] = Math.cos(R.turn * D2R / 2); { const g = leave * sm01(other * 1.2); R.x = FITS[w].x + Math.sign(FITS[w].x - FITS[w === 'w' ? 'm' : 'w'].x) * ASIDE * g; R.on = lw > 1.21 || (g > .999 && lw < -.62) ? 0 : 1; }   // (over the shut roof nobody sees them, and they are a third of what a headset draws there)
    // (opened is the part one goes to: on the way into the head or the arm the trunk shuts as that opens, whatever the switch says)
    let shut = 0; for (const k of KINDS) { const n = w + k; if (!(bare && n === kind && BODY.glass < .999)) BODY.kind[n] = toward(BODY.kind[n], n === kind && near && faced ? 1 : 0, dt / LIDS);   // (a head that turns to glass keeps its lid as it is: shut it stays shut, open the glass closes round what one sees)
      const by = S[w + '_' + k] = BODY.kind[n]; if (k !== 'open') shut = Math.max(shut, by); }
    S[w + '_open'] = Math.max(BODY.open * (1 - shut), S[w + '_open']);
    S[w + '_glass'] = glass; S['plinth_' + w] = R.turn;
  });
  NETSHOW.glass = glass; V.nets = NETSHOW.step(V, X.net, X.net ? X.sel || (BODY.over && (!BODY.xr || performance.now() - BODY.overAt < 250) ? BODY.over : '') : '', dt); Object.assign(S, V.nets);
  { const go = goingTo(), s = stopsOf(HAND.end)[BODY.stop], only = r.organ && r.W.short ? r.organ : '', here = X.net || APP.mode !== 'explore' ? '' : only ? (lw < -.12 && BODY.lift > .5 && r.organ === BODY.up ? only : '') : !go && s && s.end !== 'hall' && Math.abs(lw - s.lw) < .16 ? s.key : ''; if (here !== BODY.tagged || BODY.waits > 0) { BODY.tagged = here; BODY.tagsFor = 0; } else BODY.tagsFor += Math.min(dt, .1); if (here) { TAGS.want = here; TAGS.lw = only ? restOf(only) : s.lw; } { S.tags_on = here && BODY.tagsFor > .35 ? 1 : 0; } }   // (they stay as long as one stands there: who reads the card first finds them still; a third of a second late: the panel is painted anew in the frame one arrives)
  // (behind its closed walls the hall leaves the backdrop out; who leaps from it is asked by no hall any more to bring it back)
  { const away = lw < SETS.hall.world.lw[3] || lw > 3.34; if (away && !BODY.away) FX.hide(false); BODY.away = away; }
  WINGS.drive(S, V, dt); S.hall_glass = glass; S.hall_roof = sm01((lw - .1) / .25) * (1 - sm01((lw - .8) / .4)); bodyPick(S, r, lw, dt);
  // the names beside the figure one points at, or whose body it is: while one stands before the two (gone where the first organ's stop is, the liver's at -.55: half there they were ghosts)
  const h = Math.min(TREE.home, .02), shown = APP.mode === 'explore' ? sm01((lw - h + .16) / .10) * (1 - sm01((lw - .12) / .13)) * (1 - (V.nets.net_body || 0)) : 0;      // (the body's network has its organs' names itself)
  if (r.organ && lw < h - .05) BODY.near = ''; for (const w of ['w', 'm']) { BODY.names[w] = toward(BODY.names[w], (BODY.near || X.who) === w ? 1 : 0, dt / .3); S['names_' + w] = sm01(BODY.names[w]) * shown * (1 - sm01(BODY.lift * 2)); }
  // the organ one is on the way to: lit at the press, a ring round it while one waits, until its inside is there
  const to = BODY.next && BODY.next[0] !== 'hall' ? BODY.next[0] : HAND.end, [w1, o1] = endOf(to), i1 = o1 ? NAMES.list.indexOf(o1) : -1, going = i1 >= 0 && APP.mode === 'explore' && lw > -.5 && (HAND.held !== null || !!BODY.next || (HAND.riding && HAND.goal < lw - .02)); if (going) BODY.goes = (i1 + 1) * (w1 === 'm' ? -1 : 1); else if (BODY.lit <= 0) BODY.goes = 0;
  BODY.lit = toward(BODY.lit, going ? 1 : 0, dt / (going ? .12 : .4)); BODY.ring = toward(BODY.ring, going && BODY.waits > 0 ? 1 : 0, dt / .25); S.names_go = BODY.goes; S.names_lit = sm01(BODY.lit) * sm01((lw + .6) / .15) * (1 - (V.nets.net_body || 0)); S.names_ring = sm01(BODY.ring);
}

// an organ of the list comes forward out of its neighbours, lit alone, from the moment one is on the way to it; it goes back first where one goes to another (BODY.up: which, BODY.lift: how far)
function bodyPick(S, r, lw, dt) {
  const K = BODY.keys || (BODY.keys = MODELS.meta('organs').keys), o = r.organ && r.W.short ? r.organ : '', to = o && GL.sets.organs && GL.sets.organs.ready(r.who, o) && !(X.net && inBody(o)) ? sm01((-.08 - lw) / .2) : 0, met = !BODY.up || BODY.up === o; if (BODY.snap) { BODY.snap = false; BODY.up = o; BODY.lift = to; } if (met && to > 0) BODY.up = o;
  BODY.lift = toward(BODY.lift, met ? to : 0, dt / .7); if (BODY.lift <= 0 && !met) BODY.up = ''; S.org_lift = sm01(BODY.lift); S.org_pick = BODY.up && BODY.lift > 0 ? K.indexOf(BODY.up) + 1 : 0;
}

// the address: #inside&at=w.liver&lw=-4&look=open&turn=20; a name alone (at=liver) is the woman's; nothing: the hall
// (whether what shows here is still on its way: for look.mjs and the measurements; what holds a visitor's hand is BODY.waits, for the levels of the way itself, never for those below)
BODY.late = () => { const [who, o] = endOf(HAND.end), O = GL.sets.organs; return !!(o && WAYS[o] && WAYS[o].short && HAND.lw < -.2 && O && O.ready && !O.ready(who, o)) || !!(o && BODY.glass > .01 && !WINGS.sent('organs_glass')); };     // (an organ of the list comes forward once its own file is there; and a glass body asked for down there stood empty)
BODY.wait = () => !!BODY.next || BODY.waits > 0 || BODY.late() || (!WINGS.failed(endOf(HAND.end)[1]) && WINGS.busy(HAND.end, HAND.lw) > 0);
// (there at once; what is not made yet is waited for in the hall)
function bodyPut(at, lw) { BODY.open = +(X.look === 'open'); BODY.glass = +(X.look === 'glass'); BODY.next = null; bodyJump(at, lw); if (WINGS.busy(at, lw)) { bodyJump('hall', TREE.home); BODY.next = [at, lw]; told(true); } }
function bodyFirst() {
  orbit.cur = [0, 0, 3.6, 0, 0, 0];   // (the engine's own orbit begins 12 degrees up, and our first frame would take that for a hand's turning: the hall seen from above, or leaning in a headset)
  const h = new URLSearchParams(location.hash.slice(1)), num1 = (k, d) => { const v = parseFloat(h.get(k)); return Number.isFinite(v) ? v : d; };
  let at = h.get('at') || 'hall'; if (WAYS[at.split('.')[0]]) at = 'w.' + at; try { TREES.page.rail(at); } catch (e) { at = 'hall'; }
  const o = endOf(at)[1]; if (LOOKS.includes(h.get('look'))) { X.look = h.get('look'); BODY.open = +(X.look === 'open'); BODY.glass = +(X.look === 'glass'); }
  if (PACES.includes(h.get('pace'))) HAND.speed = h.get('pace'); if (h.get('at') || h.get('lw')) { const l = num1('lw', o ? restOf(o) : TREE.home); bodyPut(at, l); }
  if (h.get('turn') || h.get('tilt')) { HAND.turn(num1('turn', 0), num1('tilt', 0)); for (let i = 0; i < 60; i++) HAND.step(1 / 60); }
}

// ------------------------------------------------- shared rooms --
// What everyone at a station sees alike: the place one goes to and what is switched on there; the way, its speed and the looking round are each device's own.
function collabState() { const o = { v: COLLAB_V, who: X.who, at: X.at, lw: X.lw, look: X.look, net: X.net, sel: X.sel, tw: X.tw || 0, tm: X.tm || 0 }; if (X.ts) o.ts = X.ts; if (X.h) o.h = 1; return o; }
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return; const at = typeof v.at === 'string' && (v.at === 'hall' || TREE.ends().includes(v.at)) ? v.at : X.at, lw = Number.isFinite(v.lw) && v.lw >= -12 && v.lw <= TREE.TOP + .001 ? v.lw : X.lw;   // (a width no way has is a broken one)
  if (v.who === 'w' || v.who === 'm') X.who = v.who; if (LOOKS.includes(v.look)) X.look = v.look; if (typeof v.net === 'boolean') { X.net = v.net; BODY.netAt = v.net ? endOf(at)[1] || '' : ''; } if (typeof v.sel === 'string') X.sel = v.sel; X.ts = Number.isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0; X.h = v.h === 1 ? 1 : 0;
  if (at !== X.at || Math.abs(lw - X.lw) > 5e-4) {
    // (a story put back where it was, after an update in place, or a room one comes into: one stands there; from then on one rides)
    if (!BODY.put && !(BODY.age > 5)) bodyPut(at, lw); else if (BODY.next) BODY.next = [at, lw]; else HAND.go(at, lw); X.at = at; X.lw = lw; } const t = at[0] === 'm' ? v.tm : v.tw; if (Number.isFinite(t) && Math.abs(t) <= 360 && Math.abs(t - HAND.user.azT) >= 1) { HAND.user.azT = t; X.tw = X.tm = Math.round(t); } BODY.put = true; paneled();
}
const collabView = () => null; function collabSetView() {}

// ------------------------------------------------- pointed at and pressed --
// an organ of a figure, or the figure itself: a ball about its place, in the picture's own units
const _ray = new THREE.Ray(), _pm = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3(), _pq = [0, 0, 0], _pt = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, SPOT = { liver: .085, heart: .06, nose: .08, brain: .085, muscle: .07 };
// (a place of the world, metres, in view units)
function seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw); _pq[0] = (p[0] - Q.f[0]) / w; _pq[1] = (p[1] - Q.f[1]) / w; _pq[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, _pq, o); }
// (while the network is on, one of its nodes: { net: 'map:GRB2' }; an organ only pointed at lights its own links on this device, BODY.over, and nothing of it is in the state)
function pickWith(rc) {
  if (BODY.dark > .2) return null; const g = GL.sets.trip.group; g.updateWorldMatrix(true, false); _pm.copy(g.matrixWorld).invert(); if (X.net) { const h = NETCARD.hit(rc.ray); if (h) { if (h.sel.startsWith('body:')) { BODY.over = h.sel; BODY.overAt = performance.now(); } h.at.applyMatrix4(_pm); return { net: h.sel, at: [h.at.x, h.at.y, h.at.z] }; } }
  if (!BODY.xr) BODY.over = '';
  if (TRIP.own.lw > ABOVE || TRIP.own.lw < -1) return null; _po.copy(rc.ray.origin).applyMatrix4(_pm); _pd.copy(rc.ray.direction).transformDirection(_pm);
  const c = [0, 0, 0], w0 = Math.pow(10, TRIP.own.lw); let best = null, least = 1, by = 1e9; const off = (c, r) => { const x = c[0] - _po.x, y = c[1] - _po.y, z = c[2] - _po.z, t = x * _pd.x + y * _pd.y + z * _pd.z; return t > 0 ? Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)) / r : 9; };
  for (const w of ['w', 'm']) if (ROOT[w].on > .5) {
    // (the figure one points at shows its names)
    const r = ROOT[w]; _pt.at[0] = r.x; _pt.at[1] = r.y + 1; _pt.at[2] = r.z; seen(_pt.at, c); const t = (c[2] - _po.z) / (_pd.z || -1), dx = Math.abs(_po.x + t * _pd.x - c[0]) * w0; if (dx < by && dx < .5 && Math.abs(_po.y + t * _pd.y - c[1]) * w0 < 1.1) { by = dx; if (dx < .3) BODY.near = w; }
    for (const o of DEEP5) { mountOf(w, o, _pt); seen(_pt.at, c); let e = off(c, Math.max(SPOT[o] / w0, .05)); if (NAMES.on[w] > .5) { const p = NAMES.at[w + o], x0 = p[0] + (w === 'm' ? .30 : 0), x1 = NAMES.to[w + o], t = (p[2] - _po.z) / (_pd.z || -1), x = _po.x + t * _pd.x; if (t > 0 && x > Math.min(x0, x1) - .05 && x < Math.max(x0, x1) + .05) e = Math.min(e, Math.abs(_po.y + t * _pd.y - p[1]) / NAMES.half); } if (e < least) { least = e; seen(_pt.at, c); best = { who: w, organ: o, at: c.slice() }; } }
  }
  // (a body itself, where no organ is under the pointer: chosen by a press, sets its names beside it)
  if (!best && by < .24 && BODY.near) { const r = ROOT[BODY.near]; _pt.at[0] = r.x; _pt.at[1] = r.y + 1; _pt.at[2] = r.z; seen(_pt.at, c); best = { who: BODY.near, organ: '', at: c.slice() }; }
  return best;
}
const pickPos = p => p.at, pickText = p => p.net ? NETCARD.name(p.net) || ['', ''] : !p.organ ? [T('x.body.' + p.who), ''] : (WINGS.fore(p.organ), [T('organ.' + p.organ), ' ' + T('x.of.' + p.who)]);
// (a node pressed shows its own links; an organ pressed a second time is gone to; a press beside all of them shows the whole network again)
function netPress(sel) { if (!sel) sel = BODY.auto = ownLinks(); if (X.sel === sel) return; X.sel = sel; sfxAct('step', 'trip', null); paneled(); }
// (and all of it: before an organ that is a step back, where her whole trunk or his stands in the picture)
function netWhole() { const s = ownLinks() && stopsOf(placed()[0]).find(q => q.key === 'body'); if (!s) return netPress(''); BODY.netAt = ''; X.sel = BODY.auto = ''; bodyGo(s.end, s.lw); }
const netGo = sel => (sel ? netPress(sel) : netWhole());
function choosePick(p) {
  BODY.knows = true; if (!p) { if (X.net && X.sel) netPress(''); return; } $('#tip').style.opacity = 0; if (!p.net && !p.organ) return X.net && X.sel ? netPress('') : bodyFace(p.who); if (p.net) { const o = p.net.slice(5); if (p.net === X.sel && p.net.startsWith('body:') && WAYS[o]) goPress(o); else netPress(p.net); return; } if (X.who !== p.who) X.who = p.who; goPress(p.organ, p.who); }
// (a body pressed: turned to face you, its names beside it, and the card asks which of its organs)
function bodyFace(w) { BODY.figure = BODY.near = w; X.who = w; const U = HAND.user; U.azT = 360 * Math.round(U.azT / 360); U.elT = 0; X.tw = X.tm = 0; sfxAct('step', 'trip', null); paneled(); }
// where in the picture the pointer is: view units from its middle, at the depth of what is looked at
function bodyPoint(mx, my) { _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1); _rc.setFromCamera(_m2, GL.camera); const r = _rc.ray, t = -r.origin.z / (r.direction.z || -1); return [clamp(r.origin.x + t * r.direction.x, -2.5, 2.5), clamp(r.origin.y + t * r.direction.y, -1.5, 1.5)]; }

function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map(); let down = null, pinch = 0;
  // (Escape: shuts what is open on the card, else stops the ride, else lets go of what is chosen on a network)
  // (one thing a press: before the shell's own, which on a phone puts the whole card away, and not while a window of the shell's is open)
  // (at a place, with nothing open: Escape and the left arrow are Back, the right arrow is what comes next)
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') BODY.keyed = performance.now(); const D = document.getElementById('shared'), k = ev.key, left = k === 'ArrowLeft', right = k === 'ArrowRight'; if (!(k === 'Escape' || left || right) || APP.mode !== 'explore' || XR.on || HOST.picking || (D && !D.hidden) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (left || right) { if (ev.target.closest && ev.target.closest('input, textarea, select, [role=slider], #top')) return; const N = goingTo() || BODY.sheet ? null : nextNow(), b = N && (right ? (N.kind === 'way' || N.kind === 'out') && N.main : N.side && /^(back|hall)/.test(N.side.id) ? N.side : null); if (b) { b.act(); ev.preventDefault(); } return; }
    if (BODY.sheet) sheet(BODY.sheet)(); else if (BODY.long) { BODY.long = false; renderAll(); } else if (goingTo()) bodyStop(); else if (X.net && X.sel && X.sel !== BODY.auto) netPress(''); else { const s = nextNow().side; if (!s || !/^(back|hall)/.test(s.id)) return; s.act(); } ev.stopPropagation();
  }, true);
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]); cv.setPointerCapture(ev.pointerId); down = { x: ev.clientX, y: ev.clientY, moved: false, went: HAND.riding || Math.abs(HAND.v) > .03 }; HAND.touch(); told(true);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); down.moved = true; }
  });
  cv.addEventListener('pointermove', ev => {
    if (pts.has(ev.pointerId)) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1]; pts.set(ev.pointerId, [ev.clientX, ev.clientY]); tip.style.opacity = 0;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0 && d > 0) { BODY.wheels = Math.sign(d - pinch) || BODY.wheels; BODY.rest = 0; } if (pinch > 0 && d > 0) bodyNudge(Math.log10(d / pinch), bodyPoint((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); pinch = d; return; }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true; if (down && down.moved) HAND.turn(dx * .25, dy * .2); return;
    }
    if (ev.pointerType === 'touch') return; const p = pickAt(ev.clientX, ev.clientY); cv.style.cursor = p ? 'pointer' : 'grab';
    // (what has its name on a plate already needs no second one at the pointer)
    if (p && !(p.net && NETSAY.says(pickText(p)[0]))) { const [b, r] = pickText(p); tip.innerHTML = `<b>${esc(b)}</b>${esc(r)}`; tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`; tip.style.opacity = 1; } else tip.style.opacity = 0;
  });
  // (a press while the view goes only stops it; a press on an organ goes there)
  const end = ev => { pts.delete(ev.pointerId); if (pts.size < 2 && pinch) { pinch = 0; told(); BODY.rest = performance.now(); } if (down && !down.moved && !down.went && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY)); else if (down) told(); if (!pts.size) down = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; BODY.over = ''; });
  // (a notch of the wheel, 100 or 120 of its units, is a tenth of a tenfold; a touchpad's many small ones add up alike)
  cv.addEventListener('wheel', ev => { ev.preventDefault(); const u = ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 100 : 1; BODY.wheels = -Math.sign(ev.deltaY) || BODY.wheels; tip.style.opacity = 0; bodyNudge(-clamp(ev.deltaY * u, -150, 150) / 1100, bodyPoint(ev.clientX, ev.clientY)); BODY.wheel = performance.now(); BODY.rests = false; BODY.rest = 0; }, { passive: false });
  // (the shell takes a closed story's listeners off, but never a webglcontext* one: this goes by our own hand, loadAlso. Left on the canvas it held all of the story it came from, some 12 to 15 MB of arrays an opening)
  const glc = GL.renderer.domElement, back = () => WINGS.anew(); glc.addEventListener('webglcontextrestored', back); BODY.deaf = () => glc.removeEventListener('webglcontextrestored', back);
  document.addEventListener('keydown', ev => { if (ev.target.closest('input, textarea')) return; const v = ev.key === '+' || ev.key === '=' ? 1 : ev.key === '-' || ev.key === '_' ? -1 : 0; if (v) { bodyNudge(.1 * v, null); BODY.wheels = v; BODY.wheel = performance.now(); BODY.rests = false; BODY.rest = 0; } });
}
