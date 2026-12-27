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
const NAMED = new Map();
function stopsOf(end) {
  const id = end + (BODY.xr ? '*' : ''); let L = NAMED.get(id); if (L) return L; const [w, o, f] = endOf(end), W = o && WAYS[o]; L = OUTSTOPS.map(([k, lw]) => ({ key: k, end: 'hall', lw: Math.min(lw, TREE.TOP), name: () => T('stop.' + k) }));
  if (BODY.xr) L.push({ key: 'figurines', end: 'hall', lw: TREE.figurines, name: () => T('stop.figurines') }); L.push({ key: 'hall', end: 'hall', lw: TREE.home, name: () => T('stop.hall') });
  if (W) { L.push({ key: o, end: w + '.' + o, lw: restOf(o), name: () => bodyOf(w, o) }); if (!W.building && !W.short) for (const k in W.stops) { const p = k.split('/'), n = p.pop(); if (p.length && p[0] !== f) continue; L.push({ key: o + '.' + n, end: p.length || !f ? end : w + '.' + o, lw: W.stops[k], name: () => T('stop.' + o + '.' + n) }); } }
  L.sort((a, b) => b.lw - a.lw); NAMED.set(id, L); return L;
}
// what is on its way, by name: the next place of the way there that is not on show yet
const comes = to => { const L = stopsOf(to[0]), lw = HAND.lw, down = to[1] < lw; let s = null; for (const x of L) if (down ? x.lw < lw - .05 : x.lw > lw + .05) { s = x; if (down) break; } return (s || L[BODY.stop]).name(); };
const stopAt = (L, lw) => { let i = 0; while (i + 1 < L.length && lw < (L[i].lw + L[i + 1].lw) / 2) i++; return i; };
function stopGo(s) { bodyGo(s.end === 'hall' ? 'hall' : HAND.end.startsWith(s.end) ? HAND.end : s.end, s.lw); }
// Out and In: to the next named place
function bodyStep1(d) {
  const L = stopsOf(HAND.end), at = HAND.riding ? HAND.goal : HAND.lw; let to = null; if (d < 0) { for (const s of L) if (s.lw > at + .04) to = s; } else to = L.find(s => s.lw < at - .04) || null;
  if (!to && d > 0 && HAND.end === 'hall') return goPress(X.sel && WAYS[X.sel] ? X.sel : DEEP5[0]); if (to) stopGo(to);
}
const DEEP5 = Object.keys(WAYS).filter(o => !WAYS[o].short), DOWN = DEEP5.filter(o => !WAYS[o].building), CLOSE = Object.keys(WAYS).filter(o => WAYS[o].building || WAYS[o].short);   // (a way that is not built past its organ counts as seen close)
// the card: from which width down, and whose; the way file's own where it gives them (cards: [[lw, key, fork], ..])
const CARDS = [[99, 'earth'], [6.2, 'austria'], [4.7, 'vienna'], [3.05, 'park'], [1, 'hall']];
function cardNow() {
  const lw = TRIP.own.lw, [, o, f] = endOf(HAND.rail.id); let k = 'hall'; for (const [l, c] of CARDS) if (lw < l) k = c; if (o && lw < -.3) k = WAYS[o].short ? 'close' : o; if (o) for (const [l, c, g] of WAYS[o].cards || []) if (lw < l && (!g || g === f)) k = c;
  return k;
}
// what the panel and its twin show of it: the title, the words, the numbers (card.<key>.n1 .. 'a name | the number | a note'), what is measured and what is drawn
const card = (c, n) => { const R = [{ title: c[0], px: 40, lh: 50, lines: 1, gap: 8 }]; if (c[1]) R.push({ sub: c[1], px: 29, lh: 41, lines: 5, col: 'ink', gap: n.length ? 14 : 10 }); if (n.length) R.push({ stats: n, kw: 330, gap: 4 }); if (hasT(`card.${c[2]}.is`)) R.push({ note: T(`card.${c[2]}.is`), px: 23, lh: 32, lines: 3, gap: 24 }); for (const r of R) r.only = 'xr'; return R; };
function cardRows() {
  if (X.net && !NETSHOW.off) { const N = NETCARD.rows(X.sel, netPress); if (N) return N; }      // (a network on show, or one of its nodes: sets/net_card.js)
  const k = BODY.card || 'hall', o = endOf(X.at)[1], c = k === 'close' ? [bodyOf(X.who, o), T('card.close.text'), hasT(`card.close.${o}.is`) ? 'close.' + o : 'close'] : [hasT(`card.${k}.title`) ? T(`card.${k}.title`) : WAYS[k] ? bodyOf(X.who, k) : hasT('stop.' + k) ? T('stop.' + k) : '', hasT(`card.${k}.text`) ? T(`card.${k}.text`) : '', k], n = [1, 2, 3].filter(i => hasT(`card.${k}.n${i}`)).map(i => T(`card.${k}.n${i}`).split('|').map(s => s.trim()));
  const R = [{ only: 'page', html: () => `<h3 style="margin-bottom:6px">${esc(c[0])}</h3>${c[1] ? `<p style="margin:0 0 12px;line-height:1.5">${esc(c[1])}</p>` : ''}${n.length ? statsHtml(n) : ''}${hasT(`card.${c[2]}.is`) ? `<p style="margin:0 0 18px;font-size:12.5px;line-height:1.45;color:var(--muted)">${esc(T(`card.${c[2]}.is`))}</p>` : ''}` }, ...card(c, n)];
  const lost = WINGS.failed(o); if (lost) R.push({ note: T('x.failed', o ? bodyOf(X.who, o) : T('stop.' + (lost === 'globe' ? 'earth' : 'vienna'))), px: 23, lh: 32, lines: 2, gap: 6 }, { chips: [{ id: 'again', label: T('x.retry'), act: () => { WINGS.again(lost); paneled(); } }], px: 26, h: 56 });
  const off = X.net && NETSHOW.off; if (off) { R.push({ note: T('x.net.none') + ' ' + (off.why || ''), px: 22, lh: 30, lines: 3, gap: 8 }); if (off.near && off.near.at) R.push({ chips: [{ id: 'near', label: T('x.net.near', off.near.label || ''), act: () => bodyNear(off.near) }], px: 22, h: 46 }); }
  return R;
}
// to the nearest place that has a network
function bodyNear(n) { const [, o] = endOf(HAND.end), at = n.at === 'hall' ? 'hall' : (X.who + '.' + n.at + (n.fork ? '.' + n.fork : '')); try { bodyGo(at, n.w - .30); } catch (e) { bodyGo('hall', TREE.home); } }
// where one is, each word a way back
const crumbs = () => { const L = stopsOf(X.at), i = Math.min(BODY.stop, L.length - 1); return L.slice(0, i + 1).filter(s => s.key !== 'austria' && s.key !== 'park' && s.key !== 'figurines' || s === L[i]); };
const crumbRow = {
  html: () => `<div class="crumbs" style="display:flex;flex-wrap:wrap;gap:2px 5px;align-items:baseline;font-size:13px;margin:2px 0 10px">${crumbs().map((s, i, A) => (i === A.length - 1 ? `<b style="color:var(--cyan,#46d9ff)">${esc(s.name())}</b>` : `<button type="button" data-act="crumb" data-v="${i}" style="all:unset;cursor:pointer;color:var(--muted);padding:3px 0;text-decoration:underline;text-decoration-color:rgba(149,166,189,.35);text-underline-offset:3px">${esc(s.name())}</button><span style="opacity:.5">\u203a</span>`)).join('')}<span style="margin-left:auto;color:var(--muted);white-space:nowrap">${esc(T('x.across', BODY.wide))}</span></div>`,
  get acts() { const o = {}; crumbs().forEach((s, i) => { o[`data-act="crumb" data-v="${i}"`] = () => stopGo(s); }); return o; },
  draw(ctx, P, x, y, W) {
    const L = crumbs(), wide = T('x.across', BODY.wide); setFont(ctx, vfont(26)); const room = textW(ctx, wide) + 26; ctx.textAlign = 'right'; ctx.fillStyle = VC.muted; ctx.fillText(wide, x + W, y + 6); ctx.textAlign = 'left'; let cx = x, cy = y;
    L.forEach((s, i) => { const last = i === L.length - 1; setFont(ctx, vfont(26, last ? 700 : 400)); const t = s.name(), w = textW(ctx, t); if (cx + w > x + W - (cy === y ? room : 0) && cx > x) { cx = x; cy += 46; } const id = 'crumb:' + i; ctx.fillStyle = last ? VC.cyan : P.hover === id ? '#ffffff' : VC.muted; ctx.fillText(t, cx, cy + 6); if (!last) { ctx.fillStyle = 'rgba(149,166,189,0.4)'; ctx.fillRect(cx, cy + 40, w, 1); P.regions.push({ id, x: cx - 6, y: cy - 6, w: w + 12, h: 52, fn: () => stopGo(s) }); cx += w + 12; ctx.fillStyle = VC.faint; ctx.fillText('\u203a', cx, cy + 5); cx += 24; } });
    return cy - y + 66;
  },
};
// a group of choices: on a page its label over them or beside them (row: chips or seg, as every story's), in a headset its label in a column of its own at the left, the choices beside it, as many lines as they need
const group = (label, items, row, o = {}) => [{ ...row, items, chips: row.head ? items : undefined, when: o.when, only: 'page' }, { only: 'xr', when: o.when, items, gap: o.gap || 18, draw(ctx, P, x, y, W) {
  const px = o.px || 28, h = o.h || 62, x0 = x + 204; let bx = x0, by = y; setFont(ctx, vfont(25)); ctx.fillStyle = VC.muted; ctx.fillText(fitText(ctx, T(label), 198), x, y + h / 2 - 13);
  for (const it of items()) { setFont(ctx, vfont(px)); const w = textW(ctx, it.label) + 44; if (bx + w > x + W && bx > x0) { bx = x0; by += h + 10; } vButton(ctx, P, it.id, bx, by, w, h, it.label, it.act, { on: it.on, px }); bx += w + 10; } return by - y + h; } }];
const rule = { only: 'xr', gap: 22, draw(ctx, P, x, y, W) { ctx.fillStyle = VC.line; ctx.fillRect(x, y, W, 1); return 1; } };
const zooms = () => [{ id: 'out', label: T('x.out'), act: () => bodyStep1(-1) }, { id: 'in', label: T('x.in'), act: () => bodyStep1(1) }], goes = L => L.map(o => ({ id: 'go:' + o, label: T('organ.' + o), on: endOf(X.at)[1] === o, act: () => goPress(o) }));
const PANES = {
  body: () => [
    crumbRow, ...cardRows(), rule,
    ...group('x.deep', () => goes(DOWN), { head: T('x.deep') }, { gap: 12 }),
    ...group('x.deeper', () => { const [, o, f] = endOf(X.at), F = Object.keys(WAYS[o].forks || {}); return F.length ? F.map(k => ({ id: 'deep:' + k, label: T('x.down.' + k), on: f === k, act: () => bodyDown(k) })) : [{ id: 'deep', label: T('x.down'), act: () => bodyDown() }]; }, { head: T('x.deeper') }, { when: () => { const o = endOf(X.at)[1]; return !!o && DOWN.includes(o) && HAND.goal > TREE.rail(HAND.end).bottom + .05; }, px: 26, h: 58, gap: 12 }),
    ...group('x.close', () => goes(CLOSE.filter(o => !WAYS[o].figs || WAYS[o].figs.includes(X.who))), { head: T('x.close') }, { when: () => HAND.lw > -1.45, px: 24, h: 54, gap: 22 }), rule,
    ...group('x.who', () => ['w', 'm'].map(w => ({ id: 'who:' + w, label: T('x.who.' + w), on: X.who === w, act: () => bodyWho(w) })), { seg: T('x.who') }, { gap: 12 }),
    ...group('x.step', zooms, { seg: T('x.step') }, { gap: 12, when: () => XR.on }),
    ...group('x.pace', () => PACES.map(k => ({ id: 'pace:' + k, label: T('x.pace.' + k), on: HAND.speed === k, act: () => { HAND.speed = k; sfxAct('step', 'trip', null); paneled(); } })), { seg: T('x.pace') }),
  ],
  // the strip that is always in reach: under the picture on a page, the panel's foot in a headset
  bar: () => [
    ...group('x.look', () => LOOKS.map(k => ({ id: 'look:' + k, label: T('x.look.' + k), on: lookSeen() === k, act: () => bodyLook(k) })), { seg: T('x.look') }, { gap: 8 }),
    ...group('x.net', () => [['on', true], ['off', false]].map(([k, v]) => ({ id: 'net:' + k, label: T('x.net.' + k), on: X.net === v, act: () => bodyNet(v) })), { seg: T('x.net') }),
    { seg: T('x.step'), same: true, items: zooms, only: 'page' },
  ],
};
//#use statsHtml~2 segHtml itemAttrs
//#use @explore-std -pickWith -pickPos -pickText -choosePick -bindCanvas -X -collabState -collabApply -collabView -collabSetView
const X = { tw: 0, tm: 0, tab: TABS[0][0], scene: SCENES[0][0], ctl: {}, t0: 0, turn: 'off', ...xFirst() };

// ----------------------------------------------------- where one stands --
const handOn = t => handOf(t, { gate: WINGS.gate, wide: WINGS.wide, clock: () => performance.now() < HANDS.till }), HANDS = { till: 0 }; let TREE = TREES.page, HAND = handOn(TREE);
// open, glass: how far the switch has got (0 to 1); kind: how much each figure's own opening (round the organ one goes to) counts; dark: the short dark of a skip; next: what it hides
const BODY = { xr: false, eye: 0, open: 0, glass: 0, net: 0, kind: {}, dark: 0, next: null, veil: null, told: '', sent: 0, hands: { page: HAND }, first: true, waited: 0, say: {}, mode: '' };
BODY.stop = 0; BODY.card = 'hall'; BODY.opened = false; BODY.wide = ''; BODY.lwas = 0; BODY.near = ''; BODY.names = { w: 0, m: 0 }; BODY.goes = 0; BODY.lit = 0; BODY.ring = 0; const KINDS = ['open', 'head', 'skull', 'arm']; for (const w of ['w', 'm']) for (const k of KINDS) BODY.kind[w + k] = 0;
const sm01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), toward = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));
// a headset has a tree of its own (its places at life size, at one's own eyes' height): the place stays
function bodyHand() {
  const xr = !!(XR.on || GL.seat), up = XR.on ? GL.rig.position.y : BODY.xr && BODY.eye || 1.6, eye = !xr ? 0 : up > .9 && up < 2.1 ? Math.round(up * 20) / 20 : 1.6;   // (your eyes over the real floor as the scene was placed; where nothing is known of the floor, a standing person's; the pretend headset of the tools is on only while it draws)
  if (xr === BODY.xr && eye === BODY.eye) return;
  const end = HAND.end, home = end === 'hall' && Math.abs(HAND.goal - TREE.home) < .02, lw = HAND.goal, pace = HAND.speed, ride = HAND.riding && !home, now = HAND.lw; BODY.xr = xr; BODY.eye = eye; TREE = TREES.of(xr, eye); HAND = handOn(TREE); HAND.speed = pace; HAND.jump(end, home ? TREE.home : ride ? now : lw); if (ride) HAND.go(end, lw); told(true);
}
// what the room and the panel are told: the outcome of what the hand does (hand: 1 let go, 2 held)
function told(quiet) { X.at = HAND.end; X.lw = Math.round(1000 * HAND.goal) / 1000; if (X.at !== 'hall') X.who = X.at[0]; if (!quiet) paneled(); }
// (the page's own panel cannot be seen in a headset, which draws its panel from the same PANES: written again as one takes it off)
function paneled() { WINGS.view.turned = performance.now() + 1500; if (XR.on) { BODY.unsaid = true; updateExtraLabels(); return; } const t0 = performance.now(); BODY.unsaid = false; renderAll(); STALLS.did('the panel told', t0); }
function bodyGo(end, lw, sound = 'whoosh') { const t0 = performance.now(); HAND.go(end, lw); STALLS.did('the way to ' + end, t0); told(); if (sound) sfxAct(sound, 'trip', null, { dur: .8 }); }
// there at once, behind a short dark
function bodySkip(end, lw) { BODY.next = [end, lw]; }
function bodyJump(end, lw) { const t0 = performance.now(); HAND.jump(end, lw); BODY.unmet = true; STALLS.did('there at once, ' + end, t0); for (const k in BODY.kind) BODY.kind[k] = 0; const [w, o] = endOf(end); if (o) BODY.kind[w + (WAYS[o].opens || 'open')] = 1; told(); }
// (for a picture, look.mjs: stood at a place, everything as it is there; twist: the base turned by so many degrees and the view with it)
function bodyStand(end, lw, twist) { bodyHand(); HAND.twist = twist || 0; bodyJump(end, lw); BODY.dark = 0; BODY.next = null; }
// an organ pressed: there, so that it fills the picture; pressed again on the way: there at once; pressed when there: all the way down
function goPress(o, w = X.who) {
  const end = w + '.' + o, lw = restOf(o), here = endOf(HAND.end)[0] === w && endOf(HAND.end)[1] === o;
  if (here && HAND.riding) { bodySkip(HAND.end, HAND.goal); return; }
  if (here && Math.abs(HAND.lw - lw) < .06) { bodyDown(); return; } bodyGo(end, lw);
}
function bodyDown(fork) { const [w, o, f] = endOf(HAND.end); if (!DOWN.includes(o)) return; const F = Object.keys(WAYS[o].forks || {}), end = F.length ? `${w}.${o}.${fork || f || F[0]}` : HAND.end; bodyGo(end, TREE.rail(end).bottom); }
function bodyNet(v) { if (X.net === v) return; X.net = v; X.sel = ''; sfxAct(v ? 'rise' : 'whoosh', 'trip', null, { dur: 1.2 }); paneled(); }
function bodyWho(w) { if (X.who === w) return; X.who = w; const [a, o, f] = endOf(HAND.end); if (o && !FITS[w].site[o]) bodyGo('hall', TREE.home); else if (o) bodyGo([w, o, f].filter(Boolean).join('.'), HAND.goal); else { sfxAct('step', 'trip', null); paneled(); } }
// (what one sees: on the way into an organ the body opens round it whatever the switch says; Closed there means out again, and shut)
// (and with the network on a closed body is of glass; Closed there means the network off)
const lookSeen = () => (X.look !== 'closed' ? X.look : BODY.opened ? 'open' : X.net ? 'glass' : 'closed');
function bodyLook(k) { if (k === 'closed' && X.look === k && X.net && !BODY.opened) return bodyNet(false); if (k === 'closed' && BODY.opened) { X.look = k; bodyGo('hall', TREE.home); return; } if (X.look === k) return; X.look = k; sfxAct(k === 'glass' ? 'rise' : 'whoosh', 'trip', null, { dur: 1.6 }); paneled(); }
function bodyNudge(d, at) { if (BODY.next || BODY.dark > .3) return; if (d > 0) bodyAim(at); HAND.nudge(d, at); told(true); }
// zooming in from the hall goes to the organ nearest to where one points (at: view units from the middle of the picture; none: the one chosen last), until the picture is a figure's upper half: then it stays
const _ac = [0, 0, 0], _am = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 };
function bodyAim(at) {
  const lw = HAND.lw, o0 = endOf(HAND.end)[1]; if (lw > .55 || lw < -.28 || (o0 && lw < TREE.home - .12)) return; let best = '', least = 1e9;
  if (!at) { if (!o0) best = X.who + '.' + (X.sel && WAYS[X.sel] ? X.sel : BODY.was || 'heart'); }
  else for (const w of ['w', 'm']) for (const o of DEEP5) { mountOf(w, o, _am); seen(_am.at, _ac); const e = w + '.' + o, d = Math.hypot(_ac[0] - at[0], _ac[1] - at[1]) * (e === HAND.end ? .7 : 1); if (d < least) { least = d; best = e; } }
  if (best && !HAND.end.startsWith(best)) { HAND.aim(best); X.who = best[0]; }
}

// each frame, after the sticks and buttons have moved the view (orbit, as in every story) and before the camera is set
function bodyMove(dt) {
  STALLS.frame(BODY.xr, HAND.lw, WINGS.plan && WINGS.plan.w ? WINGS.plan.w.name : '');
  { const r = HAND.rail; BODY.opened = !!r.organ && HAND.lw < -.3; }
  bodyHand(); if (BODY.unsaid && !XR.on) paneled(); const c = orbit.cur; orbit.to = null;
  if (Math.abs(c[2] - 3.6) > 1e-5 && dt > 0) { const v = clamp(-Math.log(c[2] / 3.6) / (1.5 * dt), -1, 1); if (v > 0) bodyAim(null); HAND.push(v); BODY.pushed = true; c[2] = 3.6; } else if (BODY.pushed) { BODY.pushed = false; HAND.let(); told(); }
  if (c[0] || c[1]) { WINGS.view.turned = performance.now(); HAND.turn(-c[0], c[1]); c[0] = c[1] = 0; } c[3] = c[4] = c[5] = 0; if (HAND.lw < .4) X.tw = X.tm = Math.round(HAND.user.azT);   // (indoors a turn by hand is the bases')
  if (!BODY.veil) { BODY.veil = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x05070b, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); BODY.veil.renderOrder = 2000; BODY.veil.frustumCulled = false; BODY.veil.visible = false; GL.scene.add(BODY.veil); }
  const ar = LOOK.o.ar, to = BODY.next || [HAND.end, HAND.riding ? HAND.goal : HAND.lw], [, o1, f1] = endOf(to[0]), Q = WINGS.view; BODY.waits = BODY.next ? WINGS.busy(to[0], to[1]) : HAND.held !== null ? Math.max(.01, WINGS.making(HAND.end, HAND.goal), WINGS.busy(HAND.end, HAND.held - .02), WINGS.busy('hall', HAND.held + .02)) : 0;
  if (BODY.unmet && !BODY.next && !BODY.test) { const b = WINGS.busy(HAND.end, HAND.lw); if (b) { BODY.waits = b; BODY.dark = 1; } else BODY.unmet = false; }   // (stood at once where nothing is yet: the dark, till it is there)
  Q.organ = o1 || ''; Q.fork = f1 || ''; Q.from = HAND.rail.organ || ''; Q.fromFork = HAND.rail.fork || ''; Q.lw = HAND.lw; Q.skip = !!BODY.next; Q.net = X.net; Q.moves = Math.abs(HAND.v) > 1e-3; Q.goes = BODY.next ? to[1] : HAND.goal; Q.goal = BODY.next ? to[1] : HAND.held !== null ? HAND.held + ((Math.abs(HAND.held - HAND.lw) < .01 ? HAND.goal < HAND.lw : HAND.held < HAND.lw) ? -.4 : .4) : HAND.riding ? HAND.goal : Math.abs(HAND.lw - BODY.lwas) > 1e-4 ? HAND.lw + 1.5 * Math.sign(HAND.lw - BODY.lwas) : HAND.lw; BODY.lwas = HAND.lw;
  STALLS.part('the shell and the story, before the view'); if (!HAND.riding) { const t0 = performance.now(), t1 = t0 + (BODY.xr ? .7 : 3); while (TREE.warm(1) && performance.now() < t1); STALLS.did('ways worked out ahead', t0); }   // (the ways to the other places, before anybody asks for them)
  WINGS.step(dt, BODY.xr, BODY.waits > 0, BODY.dark >= 1);
  if (BODY.next && (BODY.dark >= 1 || ar) && !BODY.waits) { const [e, lw] = BODY.next; BODY.next = null; bodyJump(e, lw); }
  BODY.dark = clamp(BODY.dark + (BODY.next && !BODY.waits ? dt / .22 : -dt / .5), 0, 1); BODY.veil.visible = BODY.dark > .002 && !ar; BODY.veil.material.opacity = sm01(BODY.dark); if (BODY.veil.visible) { BODY.veil.position.setFromMatrixPosition(GL.camera.matrixWorld); BODY.veil.scale.setScalar(Math.max(1, 3 * GL.camera.near)); }
  { const t0 = performance.now(); HANDS.till = t0 + (BODY.xr ? 1.5 : 5); HAND.step(Math.min(dt, .05)); STALLS.did('the hand', t0); }
  const n = performance.now(); if (BODY.wheel && n - BODY.wheel > 200) { BODY.wheel = 0; told(); } 
  // what the panel says of where one is: drawn anew only as it changes; the ladder beside it, and what one waits for
  const L = stopsOf(HAND.end); BODY.stop = stopAt(L, HAND.lw); BODY.card = cardNow(); const said = HAND.end + '|' + HAND.rail.id + '|' + BODY.stop + '|' + BODY.card + '|' + (X.net ? (NETSHOW.off ? NETSHOW.off.why : NETCARD.net() + X.sel) : '') + '|' + BODY.opened + WINGS.failed(HAND.rail.organ) + '|' + (Math.abs(HAND.v) < .02 ? (BODY.wide = LADDER.long(Math.pow(10, HAND.lw + .3))) : ''); if (BODY.told !== said && n - BODY.sent > 150) { BODY.sent = n; BODY.told = said; if (X.at !== HAND.end && !HAND.riding) { if (HAND.end === 'hall') BODY.was = endOf(X.at)[1] || ''; told(true); } paneled(); }
  const fail = WINGS.failed(endOf(to[0])[1]), wait = BODY.waits > 0 && (BODY.waited += dt) > .35; if (!(BODY.waits > 0)) BODY.waited = 0; const o = BODY.say; o.stops = L; o.now = BODY.stop; o.end = HAND.end === 'hall' ? TREE.home : TREE.rail(HAND.end).bottom; o.lw = HAND.lw; o.on = APP.mode === 'explore' ? 1 : 0; o.say = (fail && (BODY.next || HAND.held !== null)) || wait ? T(fail ? 'x.failed' : 'x.coming', upper(comes(to))) : ''; o.share = fail ? 0 : BODY.waits; LADDER.step(o);
  // (the short chapter again: from the hall, both closed)
  if (APP.mode !== BODY.mode) { if (APP.mode === 'story' && BODY.mode) { X.look = 'closed'; X.net = false; X.sel = ''; if (HAND.end !== 'hall' || Math.abs(HAND.lw - TREE.home) > .02) bodySkip('hall', TREE.home); } BODY.mode = APP.mode; if (APP.mode === 'explore') $('#btnMode').textContent = T('x.again'); }
}
// ... and before the world is laid: the pose for every level, and what is open, by the place alone where one zooms, by time where the switch moves it
const MELT = [-1.35, -1.6];
function bodyStep(S, dt) {
  const P = HAND.pose, lw = P[3], O = TRIP.own, V = TRIP.view, r = HAND.rail, a = P[4] * D2R / 2, b = P[5] * D2R / 2, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
  O.u = 1; O.n++; O.f[0] = P[0]; O.f[1] = P[1]; O.f[2] = P[2]; O.lw = lw; O.q[0] = sa * cb; O.q[1] = ca * sb; O.q[2] = sa * sb; O.q[3] = ca * cb;
  V.P = P; V.end = HAND.end; V.who = r.who; V.organ = r.organ; V.fork = r.fork; V.lw = lw; V.xr = BODY.xr; V.ar = !!LOOK.o.ar; V.tip = r.tip(lw); V.look = X.look; V.net = X.net;
  BODY.open = toward(BODY.open, X.look === 'open' ? 1 : 0, dt / (X.look === 'open' ? 2.4 : 1.8)); BODY.glass = toward(BODY.glass, X.look === 'glass' || (X.net && X.look === 'closed') ? 1 : 0, BODY.glass < .02 || X.look === 'open' || (X.look === 'closed' && !X.net) || WINGS.sent('organs_glass') ? dt / 1.8 : 0);   // (once begun it waits, in a headset, till the organs in glass are on the card)
    // (the network shines through glass: on porcelain it would be a smear)
  BODY.net = toward(BODY.net, X.net ? 1 : 0, dt / 2.2); V.netOn = sm01(BODY.net);
  // (the body goes where the way inside begins to fill the picture: melt, src/ways/<organ>)
  { const m = r.organ && r.W.melt || MELT; for (const k of ['shell', 'organs']) { const l = SETS[k].world.lw; l[2] = m[0]; l[3] = m[1]; } }
  const kind = r.organ ? r.who + (r.W.opens || 'open') : '', deep = sm01((-.15 - lw) / .4), leave = sm01((-.5 - lw) / .15), glass = sm01(BODY.glass), open = sm01(BODY.open);
  ['w', 'm'].forEach((w, i) => {
    const R = ROOT[w], on = P[8 + i], other = P[9 - i]; R.turn = P[6 + i]; R.y = FITS.plinth + P[10]; R.q[1] = Math.sin(R.turn * D2R / 2); R.q[3] = Math.cos(R.turn * D2R / 2); R.on = lw > 1.21 ? 0 : 1 - leave * sm01(other * 1.2);   // (over the shut roof nobody sees them, and they are a third of what a headset draws there)
    // (opened is the part one goes to: on the way into the head or the arm the trunk shuts as that opens, whatever the switch says)
    let shut = 0; for (const k of KINDS) { const n = w + k; BODY.kind[n] = toward(BODY.kind[n], n === kind ? 1 : 0, dt / 1.2); const by = S[w + '_' + k] = sm01(BODY.kind[n]) * deep * sm01(on * 1.25); if (k !== 'open') shut = Math.max(shut, by); }
    S[w + '_open'] = Math.max(open * (1 - shut), S[w + '_open']);
    S[w + '_glass'] = glass; S['plinth_' + w] = R.turn;
  });
  NETSHOW.glass = glass; V.nets = NETSHOW.step(V, X.net, X.net ? X.sel || (BODY.over && (!BODY.xr || performance.now() - BODY.overAt < 250) ? BODY.over : '') : '', dt); Object.assign(S, V.nets);
  WINGS.drive(S, V, dt); S.hall_glass = glass; S.hall_roof = sm01((lw - .1) / .25) * (1 - sm01((lw - .8) / .4)); bodyPick(S, r, lw, dt);
  // the names beside the figure one points at, or whose body it is: while one stands before the two
  const h = Math.min(TREE.home, .02), shown = APP.mode === 'explore' ? sm01((lw - h + .22) / .12) * (1 - sm01((lw - .28) / .2)) * (1 - (V.nets.net_body || 0)) : 0;      // (the body's network has its organs' names itself)
  if (r.organ && lw < h - .05) BODY.near = ''; for (const w of ['w', 'm']) { BODY.names[w] = toward(BODY.names[w], (BODY.near || X.who) === w ? 1 : 0, dt / .3); S['names_' + w] = sm01(BODY.names[w]) * shown; }
  // the organ one is on the way to: lit at the press, a ring round it while one waits, until its inside is there
  const to = BODY.next && BODY.next[0] !== 'hall' ? BODY.next[0] : HAND.end, [w1, o1] = endOf(to), i1 = o1 ? NAMES.list.indexOf(o1) : -1, going = i1 >= 0 && APP.mode === 'explore' && lw > -.5 && (HAND.held !== null || !!BODY.next || (HAND.riding && HAND.goal < lw - .02)); if (going) BODY.goes = (i1 + 1) * (w1 === 'm' ? -1 : 1); else if (BODY.lit <= 0) BODY.goes = 0;
  BODY.lit = toward(BODY.lit, going ? 1 : 0, dt / (going ? .12 : .4)); BODY.ring = toward(BODY.ring, going && BODY.waits > 0 ? 1 : 0, dt / .25); S.names_go = BODY.goes; S.names_lit = sm01(BODY.lit) * sm01((lw + .6) / .15); S.names_ring = sm01(BODY.ring);
}

// an organ seen close comes a little forward out of its neighbours, and goes back as one leaves
function bodyPick(S, r, lw, dt) { const K = BODY.keys || (BODY.keys = MODELS.meta('organs').keys), o = r.organ && r.W.short ? r.organ : '', up = o ? sm01((-.35 - lw) / .3) : 0; if (up > 0) BODY.pick = K.indexOf(o) + 1; S.org_lift = up; S.org_pick = up > 0 ? BODY.pick : 0; }

// the address: #inside&at=w.liver&lw=-4&look=open&turn=20; a name alone (at=liver) is the woman's; nothing: the hall
// (whether what shows here is still on its way: for look.mjs and the measurements; what holds a visitor's hand is BODY.waits, for the levels of the way itself, never for those below)
BODY.wait = () => !!BODY.next || BODY.waits > 0 || (!WINGS.failed(endOf(HAND.end)[1]) && WINGS.busy(HAND.end, HAND.lw) > 0);
function bodyFirst() {
  const h = new URLSearchParams(location.hash.slice(1)), num1 = (k, d) => { const v = parseFloat(h.get(k)); return Number.isFinite(v) ? v : d; };
  let at = h.get('at') || 'hall'; if (WAYS[at.split('.')[0]]) at = 'w.' + at; try { TREES.page.rail(at); } catch (e) { at = 'hall'; }
  const o = endOf(at)[1]; if (LOOKS.includes(h.get('look'))) { X.look = h.get('look'); BODY.open = +(X.look === 'open'); BODY.glass = +(X.look === 'glass'); }
  if (PACES.includes(h.get('pace'))) HAND.speed = h.get('pace'); if (h.get('at') || h.get('lw')) { const l = num1('lw', o ? restOf(o) : TREE.home); bodyJump(at, l); if (WINGS.busy(at, l)) { bodyJump('hall', TREE.home); BODY.next = [at, l]; } }
  if (h.get('turn') || h.get('tilt')) { HAND.turn(num1('turn', 0), num1('tilt', 0)); for (let i = 0; i < 60; i++) HAND.step(1 / 60); }
  if (!h.get('t')) NEXT_OPEN = () => APP.enterExplore();
}
let NEXT_OPEN = null;

// ------------------------------------------------- shared rooms --
// What everyone at a station sees alike: the place one goes to and what is switched on there; the way, its speed and the looking round are each device's own.
function collabState() { const o = { v: COLLAB_V, who: X.who, at: X.at, lw: X.lw, look: X.look, net: X.net, sel: X.sel, tw: X.tw || 0, tm: X.tm || 0 }; if (X.ts) o.ts = X.ts; if (X.h) o.h = 1; return o; }
function collabApply(v) {
  if (!v || typeof v !== 'object' || v.v !== COLLAB_V) return; const at = typeof v.at === 'string' && (v.at === 'hall' || TREE.ends().includes(v.at)) ? v.at : X.at, lw = Number.isFinite(v.lw) ? v.lw : X.lw;
  if (v.who === 'w' || v.who === 'm') X.who = v.who; if (LOOKS.includes(v.look)) X.look = v.look; if (typeof v.net === 'boolean') X.net = v.net; if (typeof v.sel === 'string') X.sel = v.sel; X.ts = Number.isFinite(v.ts) && v.ts > 0 ? Math.round(v.ts) : 0; X.h = v.h === 1 ? 1 : 0;
  if (at !== X.at || Math.abs(lw - X.lw) > 5e-4) { HAND.go(at, lw); X.at = at; X.lw = lw; } const t = at[0] === 'm' ? v.tm : v.tw; if (Number.isFinite(t) && Math.abs(t) <= 360 && Math.abs(t - HAND.user.azT) >= 1) { HAND.user.azT = t; X.tw = X.tm = Math.round(t); } paneled();
}
const collabView = () => null; function collabSetView() {}

// ------------------------------------------------- pointed at and pressed --
// an organ of a figure, or the figure itself: a ball about its place, in the picture's own units
const _pm = new THREE.Matrix4(), _po = new THREE.Vector3(), _pd = new THREE.Vector3(), _pq = [0, 0, 0], _pt = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, SPOT = { liver: .085, heart: .06, nose: .08, brain: .085, muscle: .07 };
// (a place of the world, metres, in view units)
function seen(p, o) { const Q = TRIP.own, w = Math.pow(10, Q.lw); _pq[0] = (p[0] - Q.f[0]) / w; _pq[1] = (p[1] - Q.f[1]) / w; _pq[2] = (p[2] - Q.f[2]) / w; return TRIP.turn(Q.q, _pq, o); }
// (while the network is on, one of its nodes: { net: 'map:GRB2' }; an organ only pointed at lights its own links on this device, BODY.over, and nothing of it is in the state)
function pickWith(rc) {
  if (BODY.dark > .2) return null; const g = GL.sets.trip.group; g.updateWorldMatrix(true, false); _pm.copy(g.matrixWorld).invert(); if (X.net) { const h = NETCARD.hit(rc.ray); if (h) { if (h.sel.startsWith('body:')) { BODY.over = h.sel; BODY.overAt = performance.now(); } h.at.applyMatrix4(_pm); return { net: h.sel, at: [h.at.x, h.at.y, h.at.z] }; } }
  if (!BODY.xr) BODY.over = '';
  if (TRIP.own.lw > .9 || TRIP.own.lw < -1) return null; _po.copy(rc.ray.origin).applyMatrix4(_pm); _pd.copy(rc.ray.direction).transformDirection(_pm);
  const c = [0, 0, 0], w0 = Math.pow(10, TRIP.own.lw); let best = null, least = 1, by = 1e9; const off = (c, r) => { const x = c[0] - _po.x, y = c[1] - _po.y, z = c[2] - _po.z, t = x * _pd.x + y * _pd.y + z * _pd.z; return t > 0 ? Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)) / r : 9; };
  for (const w of ['w', 'm']) if (ROOT[w].on > .5) {
    // (the figure one points at shows its names)
    const r = ROOT[w]; _pt.at[0] = r.x; _pt.at[1] = r.y + 1; _pt.at[2] = r.z; seen(_pt.at, c); const t = (c[2] - _po.z) / (_pd.z || -1), dx = Math.abs(_po.x + t * _pd.x - c[0]) * w0; if (dx < by && dx < .5 && Math.abs(_po.y + t * _pd.y - c[1]) * w0 < 1.1) { by = dx; if (dx < .3) BODY.near = w; }
    for (const o of DEEP5) { mountOf(w, o, _pt); seen(_pt.at, c); let e = off(c, Math.max(SPOT[o] / w0, .05)); if (NAMES.on[w] > .5) { const p = NAMES.at[w + o]; c[0] = p[0] + .16; c[1] = p[1]; c[2] = p[2]; for (let k = 0; k < 3; k++) { e = Math.min(e, off(c, .055)); c[0] += k ? -.2 : .1; } } if (e < least) { least = e; seen(_pt.at, c); best = { who: w, organ: o, at: c.slice() }; } }
  }
  return best;
}
const pickPos = p => p.at, pickText = p => p.net ? NETCARD.name(p.net) || ['', ''] : (WINGS.fore(p.organ), [T('organ.' + p.organ), ' ' + T('x.of.' + p.who)]);
// (a node pressed shows its own links; an organ pressed a second time is gone to; a press beside all of them shows the whole network again)
function netPress(sel) { if (X.sel === sel) return; X.sel = sel; sfxAct('step', 'trip', null); paneled(); }
function choosePick(p) {
  if (!p) { if (X.net && X.sel) netPress(''); return; } $('#tip').style.opacity = 0; if (p.net) { const o = p.net.slice(5); if (p.net === X.sel && p.net.startsWith('body:') && WAYS[o]) goPress(o); else netPress(p.net); return; } if (X.who !== p.who) X.who = p.who; goPress(p.organ, p.who); }
// where in the picture the pointer is: view units from its middle, at the depth of what is looked at
function bodyPoint(mx, my) { _m2.set(mx / window.innerWidth * 2 - 1, -(my / window.innerHeight) * 2 + 1); _rc.setFromCamera(_m2, GL.camera); const r = _rc.ray, t = -r.origin.z / (r.direction.z || -1); return [clamp(r.origin.x + t * r.direction.x, -2.5, 2.5), clamp(r.origin.y + t * r.direction.y, -1.5, 1.5)]; }

function bindCanvas() {
  const cv = GL.canvas, tip = $('#tip'), pts = new Map(); let down = null, pinch = 0;
  cv.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, [ev.clientX, ev.clientY]); cv.setPointerCapture(ev.pointerId); down = { x: ev.clientX, y: ev.clientY, moved: false, went: HAND.riding || Math.abs(HAND.v) > .03 }; HAND.touch(); told(true);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); down.moved = true; }
  });
  cv.addEventListener('pointermove', ev => {
    if (pts.has(ev.pointerId)) {
      const p = pts.get(ev.pointerId), dx = ev.clientX - p[0], dy = ev.clientY - p[1]; pts.set(ev.pointerId, [ev.clientX, ev.clientY]); tip.style.opacity = 0;
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0 && d > 0) bodyNudge(Math.log10(d / pinch), bodyPoint((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); pinch = d; return; }
      if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 4) down.moved = true; if (down && down.moved) HAND.turn(dx * .25, dy * .2); return;
    }
    if (ev.pointerType === 'touch') return; const p = pickAt(ev.clientX, ev.clientY); cv.style.cursor = p ? 'pointer' : 'grab';
    if (p) { const [b, r] = pickText(p); tip.innerHTML = `<b>${esc(b)}</b>${esc(r)}`; tip.style.transform = `translate(${ev.clientX + 14}px, ${ev.clientY + 12}px)`; tip.style.opacity = 1; } else tip.style.opacity = 0;
  });
  // (a press while the view goes only stops it; a press on an organ goes there)
  const end = ev => { pts.delete(ev.pointerId); if (pts.size < 2 && pinch) { pinch = 0; told(); } if (down && !down.moved && !down.went && ev.type === 'pointerup') choosePick(pickAt(ev.clientX, ev.clientY)); else if (down) told(); if (!pts.size) down = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', () => { tip.style.opacity = 0; BODY.over = ''; });
  // (a notch of the wheel, 100 or 120 of its units, is a tenth of a tenfold; a touchpad's many small ones add up alike)
  cv.addEventListener('wheel', ev => { ev.preventDefault(); const u = ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 100 : 1; bodyNudge(-clamp(ev.deltaY * u, -150, 150) / 1100, bodyPoint(ev.clientX, ev.clientY)); BODY.wheel = performance.now(); }, { passive: false });
  document.addEventListener('keydown', ev => { if (ev.target.closest('input, textarea')) return; if (ev.key === '+' || ev.key === '=') bodyNudge(.1, null); else if (ev.key === '-' || ev.key === '_') bodyNudge(-.1, null); });
}
