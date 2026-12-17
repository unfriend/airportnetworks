import { SMOKE_URL, base, block, browser, errors, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
// The studio's data networks (kind w, slice N2, e6zp_dnet.js; docs/agents/studio.md "Data networks"; tools/nets/SPEC.md):
// the generated test scene's datanet (a 2,000-node pack with two picture pages and a bundle of 512-pixel pictures, and a
// 300-node tables folder under originals/): its record, layout.json's datanets and the limit of 4; the pack loaded (its
// pages read), a node pointed at shows its name, a click selects it (the room's wr.<id>: fp, at most 12 nodes, the moment)
// and opens its card with its picture by one byte-range request (a bundle answered whole read up to the picture's end, one
// refused said); the card's link through HOST.link (a refused address and the bench open nothing; no address in a log
// line); Shift-click to 12, the same node again clears; a selection of another pack ignored (the network changed); sync
// own keeps it here; never in layout.json, Undo or the draft; tables packed here, too large or without coordinates to
// convert on a laptop; moved, sized, locked, duplicated, grouped, Undo; editing on selects the item; a visitor selects;
// a pretend headset off the origin: each hand's ray finds a node and its name shows, a press selects, the card's link
// asks first and opens on the second press as the trigger comes up
block('studio datanet', async () => {
  const fs = await import('node:fs'), path = await import('node:path'), { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(SMOKE_URL)), '..');
  const SCN = base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=datanet', ID = 'dnet01', NODE_SITE = 'https://example.org/n/';
  const dctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await dctx.route('https://example.org/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>a node</title><p>the test\'s node page</p>' }));
  const dp = await dctx.newPage();
  const derr = [], dcons = [], bigReq = [];
  dp.on('pageerror', e => derr.push(e.stack || e.message));
  dp.on('console', m => { dcons.push(m.text()); if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) derr.push(m.text()); });
  dp.on('response', r => { if (/\/big\/big-\d+\.bin/.test(r.url())) bigReq.push({ range: r.request().headers().range || '', status: r.status() }); });
  const bad = (list, who) => { if (list.length) errors.push(...list.map(b => 'studio datanet: ' + (who ? who + ': ' : '') + b)); };
  const J = JSON.stringify, P = (pg, src) => pg.evaluate(s => HOST.cur.peek(s), src), S = (pg, id) => P(pg, `STUDIO.dnet(${J(id || ID)})`);
  const open = async (pg, hash) => {
    await pg.goto('about:blank');
    await pg.goto(SCN + (hash || ''));
    await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    return pg.waitForFunction(id => HOST.cur.peek(`STUDIO.ready() && (() => { const s = STUDIO.dnet(${JSON.stringify(id)}); return s && (s.state === 'ready' || s.state === 'failed') && (!s.stats || s.stats.loaded + s.stats.failed >= s.stats.pages); })()`), ID, { timeout: 60000 }).then(() => true, () => false);
  };
  const facing = async pg => { await P(pg, '(orbit.cur = [0, 8, 3.2, 0.25, 1.4, -2.2], orbit.to = null, 0)'); await pg.waitForTimeout(350); };
  const popup = (ctx, ms) => ctx.waitForEvent('page', { timeout: ms || 6000 }).catch(() => null);
  // nodes a click at their place on the page finds themselves (front-most, 24 px apart), k of them
  const fronts = (pg, k, id) => P(pg, `(() => { GL.world.updateMatrixWorld(true); const it = STU.items.get(${J(id || ID)}), out = [];
    for (let i = 0; i < it.dn.P.n && out.length < ${k}; i += 7) { const a = dnetNodeOnPage(it.id, i); if (!a || a.x < 40 || a.y < 40 || a.x > innerWidth - 40 || a.y > innerHeight - 40) continue;
      if (out.some(o => Math.hypot(o.x - a.x, o.y - a.y) < 24)) continue; const h = dnetHit(pointerRay(a.x, a.y)); if (h && h.part === 'node' && h.i === i) out.push({ i, x: a.x, y: a.y }); }
    return out; })()`);
  // the card on the page: its words' link row (the bottom); its top band (V2: the studio's card is shared), the cross at
  // the band's right end and Back beside it
  const cardSpot = (pg, part) => P(pg, `(() => { const L = STU.items.get(${J(ID)}).dn; GL.world.updateMatrixWorld(true); L.card.updateMatrixWorld(true);
    const v = (${part === 'link'} ? L.text.localToWorld(new THREE.Vector3(0, -0.4, 0)) : L.card.localToWorld(new THREE.Vector3(${part === 'close' ? 0.47 : part === 'back' ? 0.203 : -0.2}, 0.805, 0.004))).project(GL.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; })()`);
  const atCard = async pg => { await P(pg, '(orbit.cur = [0, 8, 3.8, 0.7, 1.4, -2.2], orbit.to = null, 0)'); await pg.waitForTimeout(350); };
  let FP = '';

  await step('studio datanet: the record: defaults (2 m wide, pictures), its width held at 0.2 to 20 m, its folder without a trailing /, a bad look, folder or field a bad record, optional fields kept only when good (the record read again the same); layout.json\'s datanets read back the same; at most 4 a scene (Add stops, a layout\'s fifth dropped)', async () => {
    const out = [];
    if (!await open(dp, '&edit')) { bad(['the datanet scene did not load']); return; }
    const r = await P(dp, `(() => { const C = v => Array.isArray(v) ? '[' + v.map(C) + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + C(v[k])) + '}' : JSON.stringify(v);
      const d = norm('w', { p: [0, 1, 0], src: 'net/' }), big = norm('w', { p: [0, 1, 0], src: 'net', w: 99 }), small = norm('w', { p: [0, 1, 0], src: 'net', w: 0.01 });
      const full = norm('w', { p: [0, 1, 0], src: 'net', links: 2000.5, size: 'score_n', color: '', label: 'x'.repeat(65), lay: 'ring', sync: 'all' });
      const keep = norm('w', { p: [0, 1, 0], src: 'net', links: 99999999, size: 'score_n', color: 'group_c', label: 'id', lay: 'ring', sync: 'own', locked: true, shows: 'ar' });
      return { d, big: big.w, small: small.w, full, keep, again: C(norm('w', JSON.parse(JSON.stringify(keep)))) === C(keep), linksMax: DRAW.linksMax,
        bads: [norm('w', { p: [0, 1, 0] }), norm('w', { p: [0, 1, 0], src: '../x' }), norm('w', { p: [0, 1, 0], src: 'a'.repeat(161) }), norm('w', { p: [0, 1, 0], src: 'net', look: 'neon' }), norm('w', { p: [0, 1, 0], src: 'net', w: 'wide' }), norm('w', { p: [0, 1, 0], src: 'net', name: 5 }), norm('w', { p: [0, 1, 0], src: 'net', q: [0, 0, 0, 0] })].map(x => x === null) }; })()`);
    if (J(r.d) !== J({ name: 'Data network', p: [0, 1, 0], q: [0, 0, 0, 1], w: 2, src: 'net', look: 'pictures' })) out.push('defaults: ' + J(r.d));
    if (r.big !== 20 || r.small !== 0.2) out.push('the width held: ' + J([r.big, r.small]));
    if (!r.full || 'links' in r.full || r.full.size !== 'score_n' || 'color' in r.full || 'label' in r.full || r.full.lay !== 'ring' || 'sync' in r.full) out.push('optional fields: ' + J(r.full));
    if (!r.keep || r.keep.links !== r.linksMax || r.keep.sync !== 'own' || !r.keep.locked || r.keep.shows !== 'ar' || r.keep.label !== 'id' || !r.again) out.push('kept fields: ' + J(r.keep));
    if (!r.bads.every(Boolean)) out.push('bad records taken: ' + J(r.bads));
    const L = await P(dp, `(() => { const C = v => Array.isArray(v) ? '[' + v.map(C) + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + C(v[k])) + '}' : JSON.stringify(v);
      const L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L))), w = back.items.filter(x => x.kind === 'w');
      return { n: (L.datanets || []).length, same: C(w.map(x => Object.assign({ id: x.id }, x.rec))) === C(L.datanets), bad: back.bad, key: Object.keys(HOST.cur.collab.state()).filter(k => /^w\\./.test(k)), max: LIMITS.w, nets: NETK.LIMITS.nets }; })()`);
    if (L.n !== 1 || !L.same || L.bad || J(L.key) !== J(['w.' + ID]) || L.max !== 4 || L.nets !== 4) out.push('layout.json and the room: ' + J(L));
    const lim = await P(dp, `(() => { const ids = []; let id; while (ids.length < 6 && (id = addDnet('net'))) ids.push(id); const n = countOf('w'), more = addDnet('originals/small'), full = !canAdd('w');
      const Lo = layoutOut(), one = Lo.datanets[0], datanets = []; for (let i = 0; i < 5; i++) datanets.push(Object.assign({}, one, { id: 'lim' + String(i).padStart(3, '0') }));
      const back = readLayout(Object.assign({}, JSON.parse(JSON.stringify(Lo)), { datanets })), said = paneBlocks('add').some(b => b.p && /4 data networks: the most/.test(b.p));
      for (let k = 0; k < ids.length; k++) undo();
      return { added: ids.length, n, more, full, read: back.items.filter(x => x.kind === 'w').length, said, left: countOf('w') }; })()`);
    if (lim.added !== 3 || lim.n !== 4 || lim.more || !lim.full || lim.read !== 4 || !lim.said || lim.left !== 1) out.push('at most 4 data networks: ' + J(lim));
    bad(out);
  });

  await step('studio datanet: the pack read and drawn (2,000 nodes, 6,000 links, both picture pages read, pictures, its description); a node pointed at shows its name over it (the page\'s pick), none while editing; a click selects it alone: lit, the room\'s wr.<id> (its pack\'s fingerprint, the node, the moment), its card with its 512-pixel picture by one byte-range request (206), drawn once and not again while nothing changes; nothing of it in Undo, layout.json or the draft', async () => {
    const out = [];
    if (!await open(dp)) { bad(['the datanet scene did not load']); return; }
    await facing(dp);
    const s0 = await S(dp);
    FP = s0.fp;
    if (s0.state !== 'ready' || s0.n !== 2000 || s0.m !== 6000 || !/^[0-9a-f]{16}$/.test(s0.fp) || J(s0.layouts) !== J(['default', 'ring', 'flat']) || !s0.stats || s0.stats.mode !== 'pictures' || s0.stats.pages !== 2 || s0.stats.loaded !== 2 || s0.stats.failed || !/made-up test network/.test(s0.desc) || !s0.usable)
      out.push('loaded: ' + J({ state: s0.state, why: s0.why, n: s0.n, m: s0.m, fp: s0.fp, layouts: s0.layouts, stats: s0.stats, desc: s0.desc.slice(0, 40), usable: s0.usable }));
    // (its long stages timed for the bench: the fingerprint a share a frame, the pack read, NETD made)
    if (!s0.stages || !(s0.stages.verifyFrames >= 1) || !(s0.stages.verifyMost >= 0) || !('read' in s0.stages) || !('make' in s0.stages)) out.push('its stages\' times: ' + J(s0.stages));
    const F = await fronts(dp, 16);
    if (F.length < 14) { bad(out.concat(['too few nodes to point at: ' + F.length])); return; }
    // pointing: the pick every 100 ms (two moves, a pause between), its name over it
    await dp.mouse.move(F[0].x + 3, F[0].y); await dp.waitForTimeout(150); await dp.mouse.move(F[0].x, F[0].y); await dp.waitForTimeout(250);
    const h = await S(dp), nm = await P(dp, `dnName(STU.items.get(${J(ID)}), ${F[0].i})`), cur = await P(dp, 'GL.canvas.style.cursor');
    if (h.hov !== F[0].i || h.tip !== nm || !/^Node \d+$/.test(nm) || cur !== 'pointer') out.push('pointing: ' + J({ want: F[0].i, hov: h.hov, tip: h.tip, nm, cur }));
    // what the page points at let go: the mouse leaving the canvas; editing on and off with the mouse still; the view moved
    // under a still mouse (each time pointed at again first)
    const hoverAt = async f => { await dp.mouse.move(f.x + 3, f.y); await dp.waitForTimeout(150); await dp.mouse.move(f.x, f.y); await dp.waitForTimeout(250); return (await S(dp)).hov; };
    const gone = [];
    await P(dp, '(GL.canvas.dispatchEvent(new PointerEvent("pointerleave")), 0)'); await dp.waitForTimeout(150);
    let g = await S(dp); if (g.hov !== -1 || g.tip || g.page !== -1) gone.push('left: ' + J({ hov: g.hov, tip: g.tip }));
    if ((await hoverAt(F[0])) !== F[0].i) gone.push('not pointed at again');
    await P(dp, '(setEdit(true), 0)'); await dp.waitForTimeout(150); await P(dp, '(setEdit(false), 0)'); await dp.waitForTimeout(200);
    g = await S(dp); if (g.hov !== -1 || g.tip || g.page !== -1) gone.push('editing on and off: ' + J({ hov: g.hov, tip: g.tip }));
    if ((await hoverAt(F[0])) !== F[0].i) gone.push('not pointed at again');
    await P(dp, '(orbit.cur = [0, 8, 3.6, 0.25, 1.4, -2.2], orbit.to = null, 0)'); await dp.waitForTimeout(300);
    g = await S(dp); if (g.hov !== -1 || g.tip || g.page !== -1) gone.push('the view moved: ' + J({ hov: g.hov, tip: g.tip }));
    await facing(dp);
    if (gone.length) out.push('the page\'s pointing let go: ' + gone.join('; '));
    // a click: selected, in the room, its card and picture
    const st0 = await P(dp, 'JSON.stringify(Object.keys(HOST.cur.collab.state()).sort())'), u0 = await P(dp, 'UNDO.length'), log0 = dcons.length, req0 = bigReq.length;
    await dp.mouse.click(F[0].x, F[0].y);
    await dp.waitForFunction(() => HOST.cur.peek('["ready", "failed", "none"].includes(STUDIO.dnet("dnet01").picture)'), null, { timeout: 15000 }).catch(() => out.push('its picture never came'));
    const s1 = await S(dp), room = await P(dp, `HOST.cur.collab.state()['wr.${ID}']`), now = await P(dp, 'Math.round(behNow())');
    if (!s1.sel || J(s1.sel.n) !== J([F[0].i]) || s1.sel.fp !== FP || !s1.room || !s1.card || s1.picture !== 'ready' || !s1.stats || s1.stats.lit < 2) out.push('selected: ' + J({ sel: s1.sel, room: s1.room, card: s1.card, picture: s1.picture, stats: s1.stats }));
    if (!room || J(Object.keys(room).sort()) !== J(['at', 'fp', 'n']) || room.fp !== FP || J(room.n) !== J([F[0].i]) || !(Math.abs(room.at - now) < 5000)) out.push('the room\'s wr: ' + J(room) + ' now ' + now);
    const rq = bigReq.slice(req0);
    if (rq.length !== 1 || !/^bytes=\d+-\d+$/.test(rq[0].range) || rq[0].status !== 206) out.push('its picture\'s requests: ' + J(rq));
    const lg = s1.log[s1.log.length - 1];
    if (!lg || lg.id !== ID || lg.i !== F[0].i || lg.what !== 'selected' || J(Object.keys(lg).sort()) !== J(['at', 'i', 'id', 'what'])) out.push('its log: ' + J(lg));
    const st1 = await P(dp, 'JSON.stringify(Object.keys(HOST.cur.collab.state()).filter(k => k !== "wr.dnet01").sort())');
    if (st1 !== st0) out.push('other room keys changed: ' + st0 + ' -> ' + st1);
    if ((await P(dp, 'UNDO.length')) !== u0) out.push('a selection made an Undo step');
    // (a change, so a draft is written: the records, never the selection; then taken back)
    const lj = await P(dp, 'JSON.stringify(layoutOut())'), dr = await P(dp, `(() => { change(() => setRec(${J(ID)}, { w: 1.7 })); draftNow(); const d = store.get(draftKey()) || ''; undo(); draftNow(); return d; })()`);
    if (lj.includes(FP) || /"wr|wr\./.test(lj)) out.push('the selection in layout.json');
    if (!dr.includes(ID) || dr.includes(FP) || /wr\./.test(dr)) out.push('the draft: ' + (dr ? 'holds the selection' : 'none written'));
    if (dcons.slice(log0).some(t => /example\.org|n\/n0/.test(t))) out.push('a log line names its address');
    await dp.waitForTimeout(300);
    const d0 = (await S(dp)).cardDraws;
    await dp.waitForTimeout(1200);
    const d1 = (await S(dp)).cardDraws;
    if (d1 !== d0) out.push(`its card drawn again while nothing changed (${d0} -> ${d1})`);
    // editing on: no node pointed at, a press selects the item and selects no node
    await P(dp, '(setEdit(true), 0)'); await dp.waitForTimeout(250);
    await dp.mouse.move(F[1].x + 2, F[1].y); await dp.waitForTimeout(150); await dp.mouse.move(F[1].x, F[1].y); await dp.waitForTimeout(250);
    const e1 = await S(dp);
    if (e1.tip || e1.hov !== -1 || e1.usable) out.push('editing: a node pointed at: ' + J({ tip: e1.tip, hov: e1.hov, usable: e1.usable }));
    await dp.mouse.click(F[1].x, F[1].y); await dp.waitForTimeout(300);
    const e2 = await S(dp), sel = await P(dp, 'STU.sel');
    if (sel !== ID || J(e2.sel.n) !== J([F[0].i])) out.push('editing: a press: ' + J({ sel, n: e2.sel.n }));
    await P(dp, '(select(""), setEdit(false), 0)'); await dp.waitForTimeout(250);
    bad(out);
  });

  await step('studio datanet: the card\'s link: a click opens the node\'s page in a new tab through HOST.link (its opener cleared), the log ids and indices only; an address the gate refuses is said on the card and opens nothing; the bench opens nothing and says so; the cross closes the card for everyone', async () => {
    const out = [];
    await atCard(dp);
    const s0 = await S(dp), i = s0.sel && s0.sel.n[0], log0 = dcons.length;
    if (!s0.card) { bad(['no card to press']); return; }
    const L = await cardSpot(dp, 'link');
    await dp.mouse.move(L.x, L.y); await dp.waitForTimeout(250);
    const [pop] = await Promise.all([popup(dctx), dp.mouse.click(L.x, L.y)]);
    const want = await P(dp, `STU.items.get(${J(ID)}).dn.P.url(${i})`);
    if (!want.startsWith(NODE_SITE)) out.push('its address: ' + want);
    if (!pop) out.push('no page opened');
    else {
      await pop.waitForLoadState('domcontentloaded').catch(() => {});
      if (pop.url() !== want) out.push('it opened ' + pop.url());
      if (await pop.evaluate(() => window.opener !== null).catch(() => true)) out.push('the new page has an opener');
      await pop.close();
    }
    const s1 = await S(dp);
    if (!s1.log.length || s1.log[s1.log.length - 1].what !== 'opened') out.push('its log: ' + J(s1.log.slice(-2)));
    if (/example\.org|https?:/.test(J(s1.log))) out.push('the log names an address');
    if (dcons.slice(log0).some(t => /example\.org/.test(t))) out.push('a log line names the address');
    // an address the gate refuses (as its url column might hold): said on the card, nothing opened
    await P(dp, `(() => { const P = STU.items.get(${J(ID)}).dn.P, u = P.url; P.__url = u; P.url = j => j === ${i} ? 'https://example.org/n/?token=abc' : u.call(P, j); return 0; })()`);
    const [p2] = await Promise.all([popup(dctx, 2500), dp.mouse.click(L.x, L.y)]);
    if (p2) { out.push('a refused address opened a page'); await p2.close(); }
    const said = await P(dp, `(STU.items.get(${J(ID)}).dn.said || {}).text || ''`);
    if (said !== 'Its address is not one a card opens') out.push('a refused address: ' + J(said));
    await P(dp, `(() => { const P = STU.items.get(${J(ID)}).dn.P; P.url = P.__url; delete P.__url; STU.items.get(${J(ID)}).dn.said = null; STU.items.get(${J(ID)}).dn.cardK = ''; return 0; })()`);
    // the bench: HOST.link opens nothing there
    await dp.evaluate(() => { HOST.benchSoon = true; });
    const [p3] = await Promise.all([popup(dctx, 2500), dp.mouse.click(L.x, L.y)]);
    await dp.evaluate(() => { HOST.benchSoon = false; });
    if (p3) { out.push('the bench opened a page'); await p3.close(); }
    const b = await S(dp), bs = await P(dp, `(STU.items.get(${J(ID)}).dn.said || {}).text || ''`);
    if (b.log[b.log.length - 1].what !== 'refused: bench' || bs !== 'Links open nothing on the bench') out.push('the bench: ' + J({ log: b.log.slice(-1), said: bs }));
    // the cross: nothing selected, the card gone, the room's wr an empty list (so the clear reaches everyone)
    const X = await cardSpot(dp, 'close');
    await dp.mouse.click(X.x, X.y); await dp.waitForTimeout(300);
    const c = await S(dp), room = await P(dp, `HOST.cur.collab.state()['wr.${ID}']`);
    if (c.card || !c.sel || c.sel.n.length || !room || room.n.length !== 0) out.push('the cross: ' + J({ card: c.card, sel: c.sel, room }));
    bad(out);
  });

  await step('studio datanet: Shift-click adds nodes (12 at most, the last 12) and takes one out again; a click on the one node selected clears; a selection of another pack (the room\'s) is not drawn and the card says the network changed; one of this pack is drawn; sync own: the room\'s key goes, the selection stays on this device; Undo unaffected by a selection; the scene opened again has none', async () => {
    const out = [];
    await facing(dp);
    const F = await fronts(dp, 16);
    if (F.length < 14) { bad(['too few nodes to point at: ' + F.length]); return; }
    await dp.mouse.click(F[0].x, F[0].y); await dp.waitForTimeout(150);
    await dp.keyboard.down('Shift');
    for (const f of F.slice(1, 14)) { await dp.mouse.click(f.x, f.y); await dp.waitForTimeout(120); }
    let s = await S(dp);
    const last12 = F.slice(2, 14).map(f => f.i);
    if (!s.sel || J(s.sel.n) !== J(last12)) out.push('Shift to 13 nodes: ' + J({ n: s.sel && s.sel.n, want: last12 }));
    await dp.mouse.click(F[5].x, F[5].y); await dp.waitForTimeout(150);
    await dp.keyboard.up('Shift');
    s = await S(dp);
    if (!s.sel || s.sel.n.length !== 11 || s.sel.n.includes(F[5].i)) out.push('Shift on a selected one: ' + J(s.sel && s.sel.n));
    await dp.mouse.click(F[3].x, F[3].y); await dp.waitForTimeout(150);
    s = await S(dp);
    if (J(s.sel.n) !== J([F[3].i])) out.push('a click: that node alone: ' + J(s.sel.n));
    await dp.mouse.click(F[3].x, F[3].y); await dp.waitForTimeout(150);
    s = await S(dp);
    if (s.sel.n.length || s.card) out.push('the same node again: ' + J({ n: s.sel.n, card: s.card }));
    // the room's selection of another pack: not drawn, the card says so (and the item's pane)
    await P(dp, `(collabApply(Object.assign({}, roomState(), { 'wr.${ID}': { fp: '0123456789abcdef', n: [5], at: 1 } })), 0)`);
    await dp.waitForTimeout(400);
    s = await S(dp);
    const said = await P(dp, `(() => { const B = []; dnetBlocks(STU.items.get(${J(ID)}), B, true, true); return B.filter(b => b.p).map(b => b.p).join(' | '); })()`);
    if (!s.card || !s.sel || s.sel.fp !== '0123456789abcdef' || s.stats.lit !== 0 || !/the network changed/.test(said)) out.push('another pack: ' + J({ card: s.card, sel: s.sel, lit: s.stats && s.stats.lit, said: said.slice(0, 200) }));
    // and a bad one ignored, a good one drawn
    await P(dp, `(collabApply(Object.assign({}, roomState(), { 'wr.${ID}': { fp: 'xyz', n: [5], at: 1 } })), 0)`);
    s = await S(dp);
    if (!s.sel || s.sel.fp !== '0123456789abcdef') out.push('a bad one taken: ' + J(s.sel));
    await P(dp, `(collabApply(Object.assign({}, roomState(), { 'wr.${ID}': { fp: ${J(FP)}, n: [7, 9, 7, -1, 2.5, 1e9], at: 2 } })), 0)`);
    await dp.waitForTimeout(400);
    s = await S(dp);
    if (!s.card || J(s.sel.n) !== J([7, 9]) || !(s.stats.lit >= 2) || s.picture === '') out.push('this pack\'s from the room: ' + J({ card: s.card, n: s.sel.n, lit: s.stats.lit, picture: s.picture }));
    // another column for its names: the card drawn again (nothing else of the record changed)
    const cd0 = (await S(dp)).cardDraws;
    await P(dp, `(change(() => setRec(${J(ID)}, { label: 'id' })), 0)`); await dp.waitForTimeout(250);
    const cd1 = (await S(dp)).cardDraws;
    await P(dp, `(change(() => setRec(${J(ID)}, { label: undefined })), 0)`); await dp.waitForTimeout(250);
    if (!(cd1 > cd0)) out.push(`names from another column: the card not drawn again (${cd0} -> ${cd1})`);
    // the room's list of 14 nodes, two past the pack's 2,000: the first 12 kept, those past its nodes not drawn
    await P(dp, `(collabApply(Object.assign({}, roomState(), { 'wr.${ID}': { fp: ${J(FP)}, n: [2000, 5000, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], at: 3 } })), 0)`);
    await dp.waitForTimeout(400);
    s = await S(dp);
    const drawnSel = await P(dp, `STU.items.get(${J(ID)}).dn.sel`);
    if (!s.sel || s.sel.n.length !== 12 || J(drawnSel) !== J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) || !s.card) out.push('the room\'s 14 nodes, two past the pack: ' + J({ n: s.sel && s.sel.n, drawn: drawnSel, card: s.card }));
    // Undo: a change, then a selection: Undo takes back the change, the selection stays
    const w0 = (await S(dp)).rec.w;
    await P(dp, `(change(() => setRec(${J(ID)}, { w: 1.8 })), 0)`);
    const u0 = await P(dp, 'UNDO.length');
    await dp.mouse.click(F[4].x, F[4].y); await dp.waitForTimeout(200);
    const u1 = await P(dp, 'UNDO.length');
    await P(dp, '(undo(), 0)'); await dp.waitForTimeout(200);
    s = await S(dp);
    if (u1 !== u0 || s.rec.w !== w0) out.push('Undo: ' + J({ u0, u1, w: s.rec.w, w0 }));
    // sync own: the room's key gone, the selection still here (this device's); a change of the room's not taken
    await P(dp, '(setEdit(true), 0)');
    await P(dp, `(itemAct('dnSync', 'own', ${J(ID)}), 0)`);
    await P(dp, '(setEdit(false), 0)');
    await dp.waitForTimeout(300);
    const o = await S(dp), keys = await P(dp, 'Object.keys(roomState()).filter(k => /^wr\\./.test(k))');
    if (o.rec.sync !== 'own' || !o.own || keys.length || !o.sel || !o.sel.n.length) out.push('sync own: ' + J({ sync: o.rec.sync, own: o.own, keys, sel: o.sel }));
    await dp.mouse.click(F[6].x, F[6].y); await dp.waitForTimeout(200);
    const o2 = await S(dp), keys2 = await P(dp, 'Object.keys(roomState()).filter(k => /^wr\\./.test(k))');
    if (J(o2.sel.n) !== J([F[6].i]) || keys2.length) out.push('sync own, a click: ' + J({ n: o2.sel.n, keys2 }));
    // Undo of Selection for, each way: what this device shows stays (each person's own back to everyone here: it becomes
    // the room's; everyone here back to each person's own: the room's key goes, kept here)
    await P(dp, '(undo(), 0)'); await dp.waitForTimeout(200);
    const un1 = await S(dp), uk1 = await P(dp, `roomState()['wr.${ID}'] || null`);
    if (un1.rec.sync || !un1.sel || J(un1.sel.n) !== J([F[6].i]) || un1.own || !un1.room || !uk1 || J(uk1.n) !== J([F[6].i])) out.push('Undo, back to everyone here: ' + J({ sync: un1.rec.sync, sel: un1.sel, own: un1.own, room: uk1 }));
    await P(dp, `(setEdit(true), itemAct('dnSync', 'own', ${J(ID)}), itemAct('dnSync', 'all', ${J(ID)}), undo(), setEdit(false), 0)`); await dp.waitForTimeout(200);
    const un2 = await S(dp), uk2 = await P(dp, 'Object.keys(roomState()).filter(k => /^wr\\./.test(k))');
    if (un2.rec.sync !== 'own' || !un2.sel || J(un2.sel.n) !== J([F[6].i]) || !un2.own || un2.room || uk2.length) out.push('Undo, back to each person\'s own: ' + J({ sync: un2.rec.sync, sel: un2.sel, own: un2.own, keys: uk2 }));
    // a late echo of the room's selection while it is each person's own: not taken, never sent
    await P(dp, `(collabApply(Object.assign({}, roomState(), { 'wr.${ID}': { fp: ${J(FP)}, n: [3], at: 4 } })), 0)`);
    const un3 = await S(dp), uk3 = await P(dp, 'Object.keys(roomState()).filter(k => /^wr\\./.test(k))');
    if (un3.room || uk3.length || J(un3.sel.n) !== J([F[6].i])) out.push('the room\'s selection while each person\'s own: ' + J({ room: un3.room, keys: uk3, sel: un3.sel }));
    const lj = await P(dp, 'JSON.stringify(layoutOut())');
    if (/"wr|wr\./.test(lj) || lj.includes(FP)) out.push('the selection in layout.json');
    // the scene opened again: no selection, sync as saved (the file's: shared)
    if (!await open(dp)) { bad(out.concat(['the datanet scene did not load again'])); return; }
    const r = await S(dp);
    if (r.sel || r.card || r.own || r.rec.sync) out.push('opened again: ' + J({ sel: r.sel, card: r.card, own: r.own, sync: r.rec.sync }));
    bad(out);
  });

  await step('studio datanet: its picture from a bundle sent whole (200) read up to its end, one refused (500) said as unread; a new layout glides and nothing is picked meanwhile; discs and glow, size and colour by a column (a ramp for numbers, a palette for words), names from a column', async () => {
    const out = [];
    await facing(dp);
    const F = await fronts(dp, 6);
    let mode = 200;
    const big = fs.readFileSync(path.join(root, 'tools/studio/test/scenes/datanet/net/big/big-00.bin'));
    await dctx.route('**/scenes/datanet/net/big/big-00.bin*', r => (mode === 200 ? r.fulfill({ status: 200, contentType: 'application/octet-stream', body: big }) : r.fulfill({ status: 500, body: 'no' })));
    const req0 = bigReq.length;
    await dp.mouse.click(F[1].x, F[1].y);
    await dp.waitForFunction(() => HOST.cur.peek('["ready", "failed", "none"].includes(STUDIO.dnet("dnet01").picture)'), null, { timeout: 15000 }).catch(() => 0);
    const a = await S(dp), rq = bigReq.slice(req0);
    if (a.picture !== 'ready' || !rq.length || rq[0].status !== 200) out.push('a bundle sent whole: ' + J({ picture: a.picture, rq }));
    mode = 500;
    await dp.mouse.click(F[2].x, F[2].y);
    await dp.waitForFunction(() => HOST.cur.peek('["ready", "failed", "none"].includes(STUDIO.dnet("dnet01").picture)'), null, { timeout: 15000 }).catch(() => 0);
    const b = await S(dp);
    if (b.picture !== 'failed' || !b.card) out.push('a bundle refused: ' + J({ picture: b.picture, card: b.card }));
    // a part (206) cut short, and one whose Content-Range names another range (its bytes this node's): neither its picture
    // (picOf: node i selected anew, its picture once this selection is the one drawn)
    const picOf = async i => {
      await P(dp, `(wrSet(STU.items.get(${J(ID)}), [${i}]), window.__dnW = STU.wr.get(${J(ID)}), 0)`);
      await dp.waitForFunction(k => HOST.cur.peek(`(() => { const it = STU.items.get('dnet01'); return it.dn.selW === window.__dnW && it.dn.pic && it.dn.pic.i === ${k} && ['ready', 'failed', 'none'].includes(it.dn.pic.state); })()`), i, { timeout: 15000 }).catch(() => 0);
      return P(dp, `(() => { const it = STU.items.get('dnet01'); return it.dn.pic && it.dn.pic.i === ${i} ? it.dn.pic.state : 'not drawn'; })()`);
    };
    const BG = await P(dp, `[3, 4].map(i => STU.items.get(${J(ID)}).dn.P.bigOf(i))`), parts = [];
    await dctx.unroute('**/scenes/datanet/net/big/big-00.bin*');
    for (const [k, cut, shift] of [[0, 10, 0], [1, 0, 1]]) {
      const B = BG[k];
      await dctx.route('**/scenes/datanet/net/big/big-00.bin*', r => r.fulfill({ status: 206, headers: { 'Content-Type': 'application/octet-stream', 'Content-Range': `bytes ${B.off + shift}-${B.off + shift + B.len - 1}/${big.length}` }, body: big.subarray(B.off, B.off + B.len - cut) }));
      parts.push(await picOf(3 + k));
      await dctx.unroute('**/scenes/datanet/net/big/big-00.bin*');
    }
    if (J(parts) !== J(['failed', 'failed'])) out.push('a part cut short, one of another range: ' + J(parts));
    // the node whose picture failed selected again (anew, as by another press): fetched again, read; its bundle not in the
    // scene's listing: none
    const again = await picOf(4);
    const missing = await P(dp, `(() => { const k = 'net/big/big-00.bin', f = STU.fileMap.get(k); STU.fileMap.delete(k); wrSet(STU.items.get(${J(ID)}), [6]); const it = STU.items.get(${J(ID)}); dnetsStep(false, performance.now()); const st = it.dn.pic ? it.dn.pic.state : ''; STU.fileMap.set(k, f); return st; })()`);
    if (again !== 'ready' || missing !== 'none') out.push('a failed picture again, no bundle file: ' + J({ again, missing }));
    // net.bin refused (500) or cut short: its network failed, said
    const nb = fs.readFileSync(path.join(root, 'tools/studio/test/scenes/datanet/net/net.bin')), packs = [];
    for (const how of [500, 'cut']) {
      await dctx.route('**/scenes/datanet/net/net.bin*', r => (how === 500 ? r.fulfill({ status: 500, body: 'no' }) : r.fulfill({ status: 200, contentType: 'application/octet-stream', body: nb.subarray(0, nb.length >> 1) })));
      await P(dp, `(setEdit(true), change(() => putItem('dnet07', 'w', norm('w', { p: [3, 1.4, -2.2], src: 'net' }))), setEdit(false), 0)`);
      await dp.waitForFunction(() => HOST.cur.peek('["ready", "failed"].includes(STUDIO.dnet("dnet07").state)'), null, { timeout: 15000 }).catch(() => 0);
      const x = await S(dp, 'dnet07');
      packs.push({ how, state: x.state, why: x.why });
      await P(dp, '(setEdit(true), change(() => removeItem("dnet07")), setEdit(false), 0)');
      await dctx.unroute('**/scenes/datanet/net/net.bin*');
    }
    if (packs[0].state !== 'failed' || !/500/.test(packs[0].why) || packs[1].state !== 'failed' || !/fingerprint|cut short/.test(packs[1].why)) out.push('net.bin refused, cut short: ' + J(packs));
    // another layout: it glides (1.5 s), no pick meanwhile, then picks again
    await P(dp, `(change(() => setRec(${J(ID)}, { lay: 'ring' })), 0)`);
    await dp.waitForTimeout(300);
    const g = await P(dp, `(() => { const it = STU.items.get(${J(ID)}), a = dnetNodeOnPage(it.id, 3); GL.world.updateMatrixWorld(true); return { gliding: it.dn.net.gliding(), hit: dnetHit(pointerRay(a.x, a.y)) }; })()`);
    if (!g.gliding || (g.hit && g.hit.part === 'node')) out.push('gliding: ' + J({ gliding: g.gliding, hit: g.hit && g.hit.part }));
    await dp.waitForTimeout(1700);
    const g2 = await S(dp), F2 = await fronts(dp, 2);
    if (g2.layout !== 1 || !F2.length) out.push('the ring: ' + J({ layout: g2.layout, picks: F2.length }));
    // looks: discs (V3: a network of 2,000 nodes or fewer has its discs drawn as spheres, NETD's balls), glow coloured and
    // sized by columns, names from a column
    for (const [patch, want] of [[{ look: 'discs' }, 'balls'], [{ look: 'glow', color: 'score_n', size: 'score_n' }, 'glow'], [{ look: 'discs', color: 'group_c', size: 'degree', label: 'group_c' }, 'balls']]) {
      await P(dp, `(change(() => setRec(${J(ID)}, ${J(patch)})), 0)`);
      await dp.waitForFunction(w => HOST.cur.peek(`(() => { const s = STUDIO.dnet("dnet01"); return s.state === 'ready' && s.stats && s.stats.mode === ${JSON.stringify(w)}; })()`), want, { timeout: 15000 }).catch(() => 0);
      const s = await S(dp);
      if (s.state !== 'ready' || !s.stats || s.stats.mode !== want) out.push(J(patch) + ': ' + J({ state: s.state, why: s.why, mode: s.stats && s.stats.mode }));
    }
    const nm = await P(dp, `[dnName(STU.items.get(${J(ID)}), 0), STU.items.get(${J(ID)}).dn.P.str(STU.items.get(${J(ID)}).dn.P.head.cols.find(c => c.name === 'group_c').f, 0)]`);
    if (nm[0] !== nm[1] || !/^cluster \d$/.test(nm[0])) out.push('names from group_c: ' + J(nm));
    const cols = await P(dp, `(() => { const Q = STU.items.get(${J(ID)}).dn.net; const c = [...STU.items.get(${J(ID)}).dn.P.head.cols]; return c.map(x => x.name + (x.a ? ':n' : ':t')); })()`);
    if (!cols.includes('score_n:n') || !cols.includes('group_c:t')) out.push('its columns: ' + J(cols));
    await P(dp, `(change(() => setRec(${J(ID)}, { look: 'pictures', color: undefined, size: undefined, label: undefined, lay: undefined })), 0)`);
    bad(out);
  });

  await step('studio datanet: tables (wwiznet\'s nodes.tsv and edges.tsv under originals/) packed in the page as discs (300 nodes: spheres since V3), a card\'s picture its image column\'s own file (nodes 0 to 2), none for the rest; tables without coordinates, of more than 20,000 nodes, or over 32 MB: to convert on a laptop; an empty folder: none', async () => {
    const out = [];
    await P(dp, '(setEdit(true), 0)');
    await P(dp, `(change(() => putItem('dnet02', 'w', norm('w', { name: 'Small', p: [2.2, 1.4, -2.2], q: [0, 0, 0, 1], w: 1.2, src: 'originals/small' }))), setEdit(false), 0)`);
    await dp.waitForFunction(() => HOST.cur.peek('(() => { const s = STUDIO.dnet("dnet02"); return s && ["ready", "failed", "convert"].includes(s.state); })()'), null, { timeout: 30000 }).catch(() => 0);
    const t = await S(dp, 'dnet02');
    if (t.state !== 'ready' || t.n !== 300 || !t.stats || t.stats.mode !== 'balls' || t.stats.pages !== 0 || !t.stats.balls || t.stats.balls.detail !== 2 || !/^[0-9a-f]{16}$/.test(t.fp)) out.push('tables: ' + J({ state: t.state, why: t.why, n: t.n, stats: t.stats, fp: t.fp }));
    await P(dp, '(orbit.cur = [0, 8, 3.2, 2.45, 1.4, -2.2], orbit.to = null, 0)'); await dp.waitForTimeout(400);
    const pics = [];
    for (const i of [0, 1, 2, 150]) {
      await P(dp, `(wrSet(STU.items.get('dnet02'), [${i}]), 0)`);
      await dp.waitForFunction(() => HOST.cur.peek('["ready", "failed", "none"].includes(STUDIO.dnet("dnet02").picture)'), null, { timeout: 10000 }).catch(() => 0);
      pics.push((await S(dp, 'dnet02')).picture);
    }
    if (J(pics) !== J(['ready', 'ready', 'ready', 'none'])) out.push('tables\' pictures (0, 1, 2, 150): ' + J(pics));
    // folders the listing names and the test serves: no coordinates; 20,001 nodes; over 32 MB (never fetched); nothing there
    const nodes = n => 'id\tname\tx\ty\tz\n' + Array.from({ length: n }, (_, i) => `a${i}\tA ${i}\t${i % 50}\t${(i / 50) | 0}\t0`).join('\n') + '\n';
    const bodies = { 'noxy/nodes.tsv': 'id\tname\nb0\tB 0\nb1\tB 1\n', 'noxy/edges.tsv': 'source\ttarget\nb0\tb1\n', 'many/nodes.tsv': nodes(20001), 'many/edges.tsv': 'source\ttarget\na0\ta1\n', 'huge/nodes.tsv': '', 'huge/edges.tsv': '' };
    let fetchedHuge = 0;
    await dctx.route('**/scenes/datanet/fake/**', r => { const k = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^.*\/fake\//, ''); if (k.startsWith('huge/')) fetchedHuge++; return bodies[k] === undefined ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: 'text/plain', body: bodies[k] }); });
    await P(dp, `(() => { const add = Object.entries(${J(Object.fromEntries(Object.entries(bodies).map(([k, v]) => [k, v.length])))}).map(([k, n]) => ({ path: 'fake/' + k, bytes: k.startsWith('huge/') ? 20 * 1048576 : n, at: 1, kind: 'other' }));
      STU.files = STU.files.concat(add); for (const f of add) STU.fileMap.set(f.path, f);
      setEdit(true); change(() => { putItem('dnet03', 'w', norm('w', { p: [-2, 1.4, -2], src: 'fake/noxy' })); putItem('dnet04', 'w', norm('w', { p: [-2, 1.4, -4], src: 'fake/many' })); });
      setEdit(false); return 0; })()`);
    await dp.waitForFunction(() => HOST.cur.peek('["convert", "failed", "ready"].includes(STUDIO.dnet("dnet03").state) && ["convert", "failed", "ready"].includes(STUDIO.dnet("dnet04").state)'), null, { timeout: 30000 }).catch(() => 0);
    const c3 = await S(dp, 'dnet03'), c4 = await S(dp, 'dnet04');
    if (c3.state !== 'convert' || !/no coordinates/.test(c3.why)) out.push('no coordinates: ' + J({ state: c3.state, why: c3.why }));
    if (c4.state !== 'convert' || !/20,001 nodes/.test(c4.why)) out.push('20,001 nodes: ' + J({ state: c4.state, why: c4.why }));
    // (two more there would pass the limit of 4: the tables and the many go first)
    await P(dp, `(setEdit(true), change(() => { removeItem('dnet02'); removeItem('dnet04'); putItem('dnet05', 'w', norm('w', { p: [-2, 1.4, -6], src: 'fake/huge' })); putItem('dnet06', 'w', norm('w', { p: [2, 1.4, -6], src: 'nothing/here' })); }), setEdit(false), 0)`);
    await dp.waitForTimeout(800);
    const c5 = await S(dp, 'dnet05'), c6 = await S(dp, 'dnet06');
    if (c5.state !== 'convert' || !/over 32 MB/.test(c5.why) || fetchedHuge) out.push('over 32 MB: ' + J({ state: c5.state, why: c5.why, fetched: fetchedHuge }));
    if (c6.state !== 'none' || !/No network in nothing\/here/.test(c6.why)) out.push('nothing there: ' + J({ state: c6.state, why: c6.why }));
    const pane = await P(dp, `(() => { const B = []; dnetBlocks(STU.items.get('dnet03'), B, false, false); return B.filter(b => b.p).map(b => b.p).join(' | '); })()`);
    if (!/convert it on a laptop/i.test(pane)) out.push('the card says nothing of converting: ' + pane.slice(0, 200));
    await dctx.unroute('**/scenes/datanet/fake/**');
    bad(out);
  });

  await step('studio datanet: step 17, the scene\'s own record without the step\'s fields on a version 1 pack (one kind, no hints, no step-17 rows); tables with link kinds and hints (packed in the page as version 2): the kinds as the hints start them (looks off), a layout\'s own kinds (ring: series alone, a selection the rest too), a kind switched on (the record names the kinds on; one Undo step), the hubs hidden one kind and all (their nodes and links gone; the default layout glides to flat, the one made without them), the extra layer off at first and on (nothing moves), the map\'s labels (a time layout\'s years and lanes, the legend) and off; locked, a kind still switches; editing off refuses; the pane\'s rows (layouts by their names); this device\'s names and sharp pictures in its storage, never the record; the record and layout.json read back the same', async () => {
    const out = [], W2 = 'dnet02';
    if (!await open(dp, '&edit')) { bad(['the datanet scene did not load']); return; }
    // (the scene's own network: a record without step 17's fields on a pack without kinds (version 1, made before it): one
    // kind, every link of it drawn as before, no hints, the pane without the step's rows)
    const o1 = await S(dp, ID), r1 = await P(dp, `(() => { const it = STU.items.get(${J(ID)}), B = []; dnetBlocks(it, B, false, false); return { v: it.dn.P.head.v, show: !!it.dn.P.head.show, rows: B.filter(b => b.label).map(b => b.label.replace(/:.*/, '')) }; })()`);
    if (o1.state !== 'ready' || o1.kinds !== null || !o1.stats || o1.stats.kinds.length !== 1 || !o1.stats.kinds[0].drawn || r1.v !== 1 || r1.show || ['kinds', 'hide', 'layers', 'marks'].some(k => k in o1.rec) || o1.marks || r1.rows.some(l => /^(Links of each kind|Hubs|Layers|Labels on the map)$/.test(l)))
      out.push('an old record on a version 1 pack: ' + J({ state: o1.state, kinds: o1.kinds, sk: o1.stats && o1.stats.kinds, rec: o1.rec, marks: o1.marks, r1 }));
    await P(dp, `(change(() => putItem('${W2}', 'w', norm('w', { name: 'Small', p: [2.2, 1.4, -2.2], q: [0, 0, 0, 1], w: 1.2, src: 'originals/small' }))), 0)`);
    await dp.waitForFunction(() => HOST.cur.peek('(() => { const s = STUDIO.dnet("dnet02"); return s && ["ready", "failed", "convert"].includes(s.state); })()'), null, { timeout: 30000 }).catch(() => 0);
    const s0 = await S(dp, W2);
    const hints = s0.hints || {};
    if (s0.state !== 'ready' || J(s0.kinds) !== J(['mention', 'series', 'looks']) || J(hints.kindsOff) !== J(['looks']) || J(hints.hubs) !== J(['cluster 0', 'cluster 1']) || J(hints.layers) !== J(['main', 'extra']) || J(hints.layersOff) !== J(['extra']) || !hints.time || hints.time.l !== 2 || hints.legend !== 'score_n')
      out.push('packed with kinds and hints: ' + J({ state: s0.state, why: s0.why, kinds: s0.kinds, hints }));
    // (what the page knows of the small tables: the clusters' and the layers' nodes, the links of each kind)
    const T = await P(dp, `(() => { const P = STU.items.get('${W2}').dn.P, g = P.codes('group_c'), l = P.codes('set_c'), n = P.n; let c0 = 0, c01 = 0, ex = 0, ex01 = 0;
      for (let i = 0; i < n; i++) { const c = g.names[g.of[i]], x = l.names[l.of[i]] === 'extra'; if (c === 'cluster 0') c0++; if (c === 'cluster 0' || c === 'cluster 1') { c01++; if (x) ex01++; } if (x) ex++; }
      const k = [0, 0, 0]; for (let e = 0; e < P.m; e++) k[P.k[e]]++; return { n, c0, c01, ex, ex01, k, v: P.head.v }; })()`);
    if (T.v !== 2 || !T.c0 || !T.ex) out.push('the small tables: ' + J(T));
    const sh = s => s && s.show ? J([s.show.lay, s.show.on, s.show.sel, s.show.hiddenNodes]) : 'none';
    if (sh(s0) !== J([0, [1, 1, 0], [1, 1, 0], T.ex]) || s0.stats.kinds[2].drawn !== 0 || !s0.stats.kinds[0].drawn) out.push('as the hints start it (looks off, the extra layer hidden): ' + sh(s0) + ' ' + J(s0.stats.kinds));
    if (!(s0.marks > 0) || s0.stats.axes.n !== s0.marks) out.push('the map\'s labels: ' + J([s0.marks, s0.stats.axes]));
    await P(dp, `(select('${W2}'), act('i:dnLay', 'ring'), 0)`);
    await dp.waitForTimeout(1900);
    const s1 = await S(dp, W2);
    if (s1.rec.lay !== 'ring' || sh(s1) !== J([1, [0, 1, 0], [1, 1, 0], T.ex]) || s1.layout !== 1) out.push('ring draws series alone, a selection the others on too: ' + sh(s1) + ' ' + J(s1.rec));
    await P(dp, '(undo(), 0)'); await dp.waitForTimeout(1900);
    const s2 = await S(dp, W2);
    if ('lay' in s2.rec || s2.layout !== 0) out.push('Undo of the layout: ' + J(s2.rec));
    await P(dp, `(act('i:dnKind', 'looks'), 0)`);
    const s3 = await S(dp, W2);
    if (J(s3.rec.kinds) !== J(['mention', 'series', 'looks']) || sh(s3) !== J([0, [1, 1, 1], [1, 1, 1], T.ex]) || !s3.stats.kinds[2].drawn) out.push('looks switched on: ' + J(s3.rec) + ' ' + sh(s3));
    await P(dp, '(undo(), 0)');
    const s4 = await S(dp, W2);
    if ('kinds' in s4.rec || sh(s4) !== sh(s0)) out.push('Undo of a kind: ' + J(s4.rec) + ' ' + sh(s4));
    await P(dp, `(act('i:dnHub', 'cluster 0'), 0)`);
    const s5 = await S(dp, W2);
    if (J(s5.rec.hide) !== J(['cluster 0']) || s5.show.hiddenNodes !== T.c0 + T.ex - (await P(dp, `(() => { const P = STU.items.get('${W2}').dn.P, g = P.codes('group_c'), l = P.codes('set_c'); let b = 0; for (let i = 0; i < P.n; i++) if (g.names[g.of[i]] === 'cluster 0' && l.names[l.of[i]] === 'extra') b++; return b; })()`)) || s5.show.lay !== 0)
      out.push('a hub kind hidden: ' + J(s5.rec) + ' ' + sh(s5));
    await P(dp, `(act('i:dnHubs', 'off'), 0)`);
    await dp.waitForTimeout(1900);
    const s6 = await S(dp, W2);
    if (J(s6.rec.hide) !== J(['cluster 0', 'cluster 1']) || s6.show.lay !== 2 || s6.show.base !== 0 || s6.layout !== 2 || s6.show.hiddenNodes !== T.c01 + T.ex - T.ex01) out.push('every hub kind hidden: the default glides to flat: ' + J(s6.rec) + ' ' + J(s6.show) + ' ' + s6.layout);
    const pick = await P(dp, `(() => { const it = STU.items.get('${W2}'), P = it.dn.P, g = P.codes('group_c'); let bad = 0; for (let i = 0; i < P.n; i++) if ((g.names[g.of[i]] === 'cluster 0') !== it.dn.net.hidden(i) && g.names[g.of[i]] === 'cluster 0') bad++; return bad; })()`);
    if (pick) out.push('cluster 0\'s nodes not hidden in NETD: ' + pick);
    await P(dp, `(act('i:dnHubs', 'on'), 0)`); await dp.waitForTimeout(1900);
    const s7 = await S(dp, W2);
    if ('hide' in s7.rec || s7.layout !== 0) out.push('the hubs shown again: ' + J(s7.rec) + ' ' + s7.layout);
    const at0 = await P(dp, `STUDIO.dnetNode('${W2}', 3).world`);
    await P(dp, `(act('i:dnLayer', 'extra'), 0)`);
    const s8 = await S(dp, W2), at1 = await P(dp, `STUDIO.dnetNode('${W2}', 3).world`);
    if (J(s8.rec.layers) !== J(['main', 'extra']) || s8.show.hiddenNodes !== 0 || s8.stats.hidden !== 0 || J(at0) !== J(at1) || s8.stats.mode !== s7.stats.mode) out.push('the extra layer on, nothing moved: ' + J([s8.rec.layers, s8.show.hiddenNodes, at0, at1]));
    await P(dp, `(act('i:dnLayer', 'extra'), 0)`);
    const s9 = await S(dp, W2);
    if ('layers' in s9.rec || s9.show.hiddenNodes !== T.ex) out.push('the extra layer off again (as the hints say: the field goes): ' + J(s9.rec));
    await P(dp, `(act('i:dnLay', 'flat'), 0)`); await dp.waitForTimeout(1900);
    const sa = await S(dp, W2);
    await P(dp, `(act('i:dnMarks', 'off'), 0)`); await dp.waitForTimeout(100);
    const sb = await S(dp, W2);
    if (!(sa.stats.axes.shown > 1) || sb.rec.marks !== false || sb.stats.axes.shown !== 0) out.push('the time layout\'s labels, then off: ' + J([sa.stats.axes, sb.rec.marks, sb.stats.axes]));
    await P(dp, `(act('i:dnMarks', 'on'), act('i:dnLay', 'default'), 0)`);
    // (locked: a kind still switches; editing off: refused)
    await P(dp, `(change(() => setRec('${W2}', { locked: true })), act('i:dnKind', 'mention'), 0)`);
    const sc = await S(dp, W2);
    if (J(sc.rec.kinds) !== J(['series'])) out.push('locked, a kind switched: ' + J(sc.rec));
    // (V2: refused with editing off only where only editing changes its view, view 'edit'; the item selected meanwhile)
    await P(dp, `(change(() => setRec('${W2}', { view: 'edit' })), setEdit(false), select('${W2}'), act('i:dnKind', 'looks'), act('i:dnHubs', 'off'), 0)`);
    const sd = await S(dp, W2);
    if (J(sd.rec.kinds) !== J(['series']) || 'hide' in sd.rec) out.push('editing off, only editing changes its view: an item\'s switch refused: ' + J(sd.rec));
    // (the pane: editing off, only this device's row; editing on, every row, the layouts by their names)
    const rows = await P(dp, `(() => { const it = STU.items.get('${W2}'), lab = dis => { const B = []; dnetBlocks(it, B, dis, dis); return B.filter(b => b.label).map(b => b.label.replace(/:.*/, '') + (b.row ? '=' + b.row.map(x => x.label).join('/') : '')); }; return { off: lab(true), on: lab(false) }; })()`);
    const has = (l, re) => l.some(x => re.test(x));
    if (!has(rows.off, /^Near you, on this device=Names$/) || has(rows.off, /^Links of each kind|^Hubs|^Layers/) || !has(rows.on, /^Layout=default\/round\/flat$/) || !has(rows.on, /^Links of each kind=mention\/series\/looks\/As the data says$/) || !has(rows.on, /^Hubs=cluster 0\/cluster 1\/All on\/All off$/) || !has(rows.on, /^Layers=main\/extra$/) || !has(rows.on, /^Labels on the map=/))
      out.push('the pane\'s rows: ' + J(rows));
    // (V2: anyone's view, the default: editing off, a kind switched (an Undo step) and the view's rows on its card, not its
    // folder, Selection for, width or who may; Undo takes the kind back)
    const any = await P(dp, `(() => { setEdit(true); change(() => setRec('${W2}', { view: undefined })); setEdit(false); select('${W2}'); const it = STU.items.get('${W2}'), u0 = UNDO.length; act('i:dnKind', 'looks');
      const B = []; dnetBlocks(it, B, true, true); const o = { kinds: it.rec.kinds, undo: UNDO.length - u0, rows: B.filter(b => b.label).map(b => b.label.replace(/:.*/, '') + (b.row && b.row.every(x => x.dis) ? '!' : '')) };
      setEdit(true); undo(); o.back = it.rec.kinds; return o; })()`);
    if (J(any.kinds) !== J(['series', 'looks']) || any.undo !== 1 || J(any.back) !== J(['series']) || !any.rows.includes('Links of each kind') || !any.rows.includes('Hubs') || any.rows.some(x => /^(Data folder|Selection for|Width|Who can)/.test(x)))
      out.push('editing off, anyone\'s view (V2): ' + J(any));
    // (this device's: the names near the eye off and on again, kept in its storage; the record the same object)
    const dv = await P(dp, `(() => { const it = STU.items.get('${W2}'), r0 = it.rec, k0 = JSON.stringify(HOST.cur.collab.state()['w.${W2}']); act('dnNearNames'); const a = [DN.dev.names, localStorage.getItem('studioDnetNames'), it.dn.net.stats().names.on, it.rec === r0, JSON.stringify(HOST.cur.collab.state()['w.${W2}']) === k0];
      act('dnNearNames'); return a.concat([DN.dev.names, localStorage.getItem('studioDnetNames'), it.dn.net.stats().names.on]); })()`);
    if (J(dv) !== J([false, '0', false, true, true, true, null, true])) out.push('this device\'s names switch: ' + J(dv));
    // (the record with its step-17 fields: read again the same, in layout.json and the room)
    const rr = await P(dp, `(() => { const C = v => Array.isArray(v) ? '[' + v.map(C) + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + C(v[k])) + '}' : JSON.stringify(v);
      setEdit(true); change(() => setRec('${W2}', { locked: undefined, hide: ['cluster 1', 'nope'], layers: ['main', 'extra'], marks: false })); const r = STU.items.get('${W2}').rec;
      const L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L))).items.find(x => x.id === '${W2}');
      const odd = norm('w', { p: [0, 1, 0], src: 'net', kinds: [5, '', 'a', 'a', 'x'.repeat(65)], hide: [], layers: 'main', marks: 0 });
      return { r, again: C(norm('w', JSON.parse(JSON.stringify(r)))) === C(r), file: back && C(back.rec) === C(r), room: C(HOST.cur.collab.state()['w.${W2}']) === C(r), odd }; })()`);
    if (!rr.again || !rr.file || !rr.room || J(rr.r.hide) !== J(['cluster 1', 'nope']) || rr.r.marks !== false || J(rr.odd.kinds) !== J(['a']) || 'hide' in rr.odd || 'layers' in rr.odd || 'marks' in rr.odd) out.push('the record: ' + J(rr));
    await P(dp, `(change(() => removeItem('${W2}')), setEdit(false), 0)`);
    bad(out);
  });

  await step('studio datanet: the look (NA): node size and brightness, picture size, link thickness and brightness, name size as record fields kept only when not 1 and held in their range (read again the same, in layout.json and the room); the pane\'s rows with editing on, and off while anyone may change its view (V2; Picture size only for pictures); a press steps along its row\'s ladder, one Undo step, x1 back; NETD\'s look follows in place (the same network, not made again); links past one pixel thick and back; locked it still changes; editing off refuses; STUDIO.dnet reports it; the bench\'s steps', async () => {
    const out = [];
    if (!await open(dp, '&edit')) { bad(['the datanet scene did not load']); return; }
    const C = 'const C = v => Array.isArray(v) ? \'[\' + v.map(C) + \']\' : v && typeof v === \'object\' ? \'{\' + Object.keys(v).sort().map(k => k + \':\' + C(v[k])) + \'}\' : JSON.stringify(v);';
    const n0 = await P(dp, `(() => { ${C} const d = norm('w', { p: [0, 1, 0], src: 'net', nodeK: 1, nodeB: 9, picK: 0.1, linkW: 2.5, linkB: 'x', nameK: 1.234 }); return { d, again: C(norm('w', JSON.parse(JSON.stringify(d)))) === C(d) }; })()`);
    if (!n0.d || 'nodeK' in n0.d || n0.d.nodeB !== 3 || n0.d.picK !== 0.5 || n0.d.linkW !== 2.5 || 'linkB' in n0.d || n0.d.nameK !== 1.23 || !n0.again) out.push('the record\'s look fields: ' + J(n0));
    // (V2's fields: a bad gate or card makes the record bad, null is absent, a held card kept and read again the same; a
    // layout read drops its h)
    const n1 = await P(dp, `(() => { ${C} const b = { p: [0, 1, 0], src: 'net' }, w = x => norm('w', Object.assign({}, b, x)), g = w({ grab: 'edit', view: 'edit', card: { p: [0.5, 1.2, -1], q: [0, 0, 0, 2], ts: 5, h: 1 } });
      const L = readLayout({ studio: 1, datanets: [Object.assign({ id: 'dnetz1' }, g)] }).items[0];
      return { bad: [w({ grab: 'any' }), w({ view: 1 }), w({ card: { p: [0, 1] } }), w({ card: { p: [0, 1, 0], q: [0, 0, 0, 1], h: 2 } })], nul: w({ grab: null, view: null, card: null }), g, again: C(norm('w', JSON.parse(JSON.stringify(g)))) === C(g), file: L && L.rec.card }; })()`);
    if (n1.bad.some(x => x !== null) || !n1.nul || ['grab', 'view', 'card'].some(k => k in n1.nul) || !n1.g || n1.g.grab !== 'edit' || n1.g.view !== 'edit' || J(n1.g.card) !== J({ p: [0.5, 1.2, -1], q: [0, 0, 0, 1], ts: 5, h: 1 }) || !n1.again || !n1.file || 'h' in n1.file || n1.file.ts !== 5)
      out.push('the record\'s gates and card (V2): ' + J(n1));
    const rows = await P(dp, `(() => { const it = STU.items.get(${J(ID)}), lab = dis => { const B = []; dnetBlocks(it, B, dis, dis); return B.filter(b => b.label).map(b => b.label + (b.row ? '=' + b.row.map(x => x.label).join('/') : '')); };
      const o = { off: lab(true), on: lab(false) }; setRec(${J(ID)}, { view: 'edit' }); o.offEdit = lab(true); setRec(${J(ID)}, { view: undefined }); return o; })()`);
    const want = ['Node size: ×1=Smaller/Larger/×1', 'Node brightness: ×1=Dimmer/Brighter/×1', 'Picture size: ×1=Smaller/Larger/×1', 'Link thickness: 1 px=Thinner/Thicker/1 px', 'Link brightness: ×1=Dimmer/Brighter/×1', 'Name size: ×1=Smaller/Larger/×1'];
    // (V2: with editing off too while anyone may change its view, the default; none where only editing does)
    if (!want.every(w => rows.on.includes(w) && rows.off.includes(w)) || rows.offEdit.some(l => /^(Node size|Node brightness|Picture size|Link thickness|Link brightness|Name size)/.test(l))) out.push('the pane\'s look rows: ' + J(rows));
    // (presses along the ladders: each one Undo step; the network the same object, its look in place)
    const pr = await P(dp, `(() => { const it = STU.items.get(${J(ID)}), net0 = it.dn.net, make0 = it.dn.ms.make, u0 = UNDO.length; select(${J(ID)});
      act('i:dnLk', 'nodeK:1'); act('i:dnLk', 'nodeK:1'); const a = { rec: it.rec.nodeK, undo: UNDO.length - u0 };
      act('i:dnLk', 'nodeB:-1'); act('i:dnLk', 'picK:1'); act('i:dnLk', 'linkB:1'); act('i:dnLk', 'nameK:1'); act('i:dnLk', 'linkW:1');
      for (let k = 0; k < 9; k++) act('i:dnLk', 'linkW:1');   // (past its top: nothing more)
      const s = STUDIO.dnet(${J(ID)}), b = { rec: { nodeK: it.rec.nodeK, nodeB: it.rec.nodeB, picK: it.rec.picK, linkB: it.rec.linkB, nameK: it.rec.nameK, linkW: it.rec.linkW }, look: s.look, links: s.stats.links, undo: UNDO.length - u0, same: it.dn.net === net0 && it.dn.ms.make === make0, draws: s.stats.draws };
      act('i:dnLk', 'linkW:0'); const c = { linkW: 'linkW' in it.rec, thick: STUDIO.dnet(${J(ID)}).look.thick };
      undo(); const d = { linkW: it.rec.linkW, thick: STUDIO.dnet(${J(ID)}).look.thick };
      act('i:dnLk', 'nodeK:0'); const e = { nodeK: 'nodeK' in it.rec, node: STUDIO.dnet(${J(ID)}).look.node };
      const rowsNow = []; { const B = []; dnetBlocks(it, B, false, false); for (const x of B) if (x.label && /^(Node size|Link thickness)/.test(x.label)) rowsNow.push(x.label + '=' + x.row.map(y => (y.dis ? '-' : '') + y.label).join('/')); }
      return { a, b, c, d, e, rowsNow }; })()`);
    if (pr.a.rec !== 2 || pr.a.undo !== 2) out.push('node size larger twice: x2, two Undo steps: ' + J(pr.a));
    const b = pr.b;
    if (J(b.rec) !== J({ nodeK: 2, nodeB: 0.75, picK: 1.5, linkB: 2, nameK: 1.5, linkW: 6 }) || b.undo !== 10 || !b.same || !b.look || b.look.node !== 2 || b.look.nodeB !== 0.75 || b.look.pics !== 1.5 || b.look.linkA !== 2 || b.look.names !== 1.5 || b.look.linkW !== 6 || b.look.thick !== b.links || !(b.links > 0))
      out.push('the look in the record and in NETD, in place (one Undo step a press, none past a ladder\'s top): ' + J(b));
    if (pr.c.linkW || pr.c.thick !== 0 || pr.d.linkW !== 6 || pr.d.thick !== b.links || pr.e.nodeK || pr.e.node !== 1) out.push('x1 back, and its Undo: ' + J([pr.c, pr.d, pr.e]));
    if (!pr.rowsNow.some(x => /^Link thickness: 6 px=Thinner\/-Thicker\/1 px$/.test(x)) || !pr.rowsNow.some(x => /^Node size: ×1=Smaller\/Larger\/×1$/.test(x))) out.push('the rows at a ladder\'s top and back at x1: ' + J(pr.rowsNow));
    // (locked: it still changes; editing off: refused; the record read again the same, in layout.json and the room)
    const lr = await P(dp, `(() => { ${C} const it = STU.items.get(${J(ID)});
      change(() => setRec(${J(ID)}, { locked: true })); act('i:dnLk', 'nameK:1'); const locked = it.rec.nameK;
      setEdit(false); select(${J(ID)}); act('i:dnLk', 'nameK:1'); const any = it.rec.nameK; setEdit(true); undo();
      change(() => setRec(${J(ID)}, { view: 'edit' })); setEdit(false); select(${J(ID)}); act('i:dnLk', 'nameK:1'); const off = it.rec.nameK; setEdit(true); select(${J(ID)});
      change(() => setRec(${J(ID)}, { locked: undefined, view: undefined }));
      const r = it.rec, L = layoutOut(), back = readLayout(JSON.parse(JSON.stringify(L))).items.find(x => x.id === ${J(ID)});
      return { locked, any, off, again: C(norm('w', JSON.parse(JSON.stringify(r)))) === C(r), file: !!back && C(back.rec) === C(r), room: C(HOST.cur.collab.state()['w.' + ${J(ID)}]) === C(r) }; })()`);
    if (lr.locked !== 2 || lr.any !== 3 || lr.off !== 2 || !lr.again || !lr.file || !lr.room) out.push('locked, editing off (anyone\'s view: stepped; editing\'s: refused), the record read again: ' + J(lr));
    // (the bench's steps: a value times 100 held in range, look and reset back to 1; the discs look: no Picture size row (selected
    // again: editing off and on above let it go))
    const bn = await P(dp, `(() => { const it = STU.items.get(${J(ID)}), F = ['nodeK', 'nodeB', 'picK', 'linkW', 'linkB', 'nameK'];
      const x = STUDIO.dnetBench('nodeK', 1000, ${J(ID)}), y = STUDIO.dnetBench('linkW', 400, ${J(ID)}), z = STUDIO.dnetBench('look', 0, ${J(ID)});
      STUDIO.dnetBench('linkB', 400, ${J(ID)}); const w = STUDIO.dnetBench('reset', 0, ${J(ID)});
      select(${J(ID)}); act('i:dnLook', 'discs'); const B = []; dnetBlocks(it, B, false, false); const pics = B.some(b => b.label && /^Picture size/.test(b.label)); act('i:dnLook', 'pictures');
      return { pics, x: x && [x.rec.nodeK, x.look.node], y: y && [y.rec.linkW, y.look.linkW, y.look.thick > 0], z: z && F.filter(k => k in z.rec), w: w && F.filter(k => k in w.rec) }; })()`);
    if (bn.pics || J(bn.x) !== J([4, 4]) || J(bn.y) !== J([4, 4, true]) || J(bn.z) !== '[]' || J(bn.w) !== '[]') out.push('the bench\'s steps; discs: no picture row: ' + J(bn));
    await P(dp, '(setEdit(false), 0)');
    bad(out);
  });

  await step('studio datanet: editing: added from the Add pane (named after its folder, 1.4 m up, 2 m across, one Undo step, selected; its folder listed as a pack or tables), moved, sized, turned; locked it refuses moving, sizing, turning and deleting, its look still changes; Duplicate beside it (its width and 0.3 m), not locked; in a group turned about the group\'s pivot and duplicated with it, a fifth refused; Undo takes it all back', async () => {
    const out = [];
    if (!await open(dp, '&edit')) { bad(['the datanet scene did not load with &edit']); return; }
    const pane = await P(dp, `(() => { const B = []; dnAddBlocks(B, () => false); return B[0] && B[0].list ? B[0].list.map(x => x.label + ' ' + x.sub) : []; })()`);
    if (pane.length !== 2 || !/^net a pack · /.test(pane[0]) || !/^originals\/small tables · /.test(pane[1])) out.push('the Add pane\'s folders: ' + J(pane));
    const u0 = await P(dp, 'UNDO.length');
    await P(dp, '(act("dnetAdd", "originals/small"), 0)');
    const id = await P(dp, 'STU.sel'), UNDO_ONE = (await P(dp, 'UNDO.length')) - u0;
    const r0 = await P(dp, `STU.items.get(${J(id)}) && STU.items.get(${J(id)}).rec`);
    // (on a page in orbit view where the view looks, frontAt, which the scene's framing still moves here; in a headset 1.5 m
    // in front)
    if (!r0 || id === ID || r0.src !== 'originals/small' || r0.name !== 'small' || r0.w !== 2 || r0.p[1] !== 1.4 || r0.look !== 'pictures' || UNDO_ONE !== 1) out.push('added: ' + J({ id, r0 }));
    await P(dp, `(change(() => setRec(${J(id)}, { p: [1.5, 1.2, -3], q: [0, 0, 0, 1] })), itemAct('dnWidthD', 0.2, ${J(id)}), itemAct('dnWidth', 2, ${J(id)}), itemAct('turn', null, ${J(id)}), itemAct('dnLook', 'glow', ${J(id)}), 0)`);
    const r1 = await P(dp, `STU.items.get(${J(id)}).rec`);
    if (J(r1.p) !== J([1.5, 1.2, -3]) || r1.w !== 4.4 || Math.abs(Math.abs(r1.q[1]) - Math.SQRT1_2) > 1e-3 || r1.look !== 'glow') out.push('moved, sized, turned: ' + J(r1));
    // locked: it refuses moving, sizing, turning, deleting; a copy beside it, not locked
    const lk = await P(dp, `(() => { change(() => setRec(${J(id)}, { locked: true })); const r = JSON.stringify(STU.items.get(${J(id)}).rec);
      itemAct('dnWidthD', 0.2, ${J(id)}); itemAct('dnWidth', 0.5, ${J(id)}); itemAct('turn', null, ${J(id)}); itemAct('del', null, ${J(id)});
      const kept = STU.items.has(${J(id)}) && JSON.stringify(STU.items.get(${J(id)}).rec) === r; itemAct('dnLook', 'discs', ${J(id)}); const look = STU.items.get(${J(id)}).rec.look;
      dnCardMove(STU.items.get(${J(id)}), { p: [1, 1.5, -2], q: [0, 0, 0, 1], ts: 2 }); const had = 'card' in STU.items.get(${J(id)}).rec;   // (V2: its card left somewhere; the copy's beside the copy)
      const n0 = countOf('w'); itemAct('dup', null, ${J(id)}); const cp = [...STU.items.values()].find(x => x.kind === 'w' && x.id !== ${J(id)} && x.id !== ${J(ID)});
      return { kept, look, had, n: countOf('w') - n0, copy: cp && { p: cp.rec.p, w: cp.rec.w, src: cp.rec.src, locked: !!cp.rec.locked, card: 'card' in cp.rec } }; })()`);
    if (!lk.kept || lk.look !== 'discs' || !lk.had || lk.n !== 1 || !lk.copy || lk.copy.locked || lk.copy.card || lk.copy.src !== 'originals/small' || Math.abs(lk.copy.p[0] - (1.5 + 4.4 + 0.3)) > 1e-6) out.push('locked and duplicated: ' + J(lk));
    // a group with the test network: turned about its pivot together, duplicated with both (the copy taken back first:
    // four a scene)
    const gr = await P(dp, `(() => { undo(); change(() => setRec(${J(id)}, { locked: undefined })); const gid = newId(), a0 = JSON.stringify(STU.items.get(${J(id)}).rec.p), b0 = JSON.stringify(STU.items.get(${J(ID)}).rec.p);
      change(() => putItem(gid, 'g', norm('g', { name: 'Two networks', items: [${J(id)}, ${J(ID)}] }))); itemAct('turn', null, gid);
      const turned = JSON.stringify(STU.items.get(${J(id)}).rec.p) !== a0 && JSON.stringify(STU.items.get(${J(ID)}).rec.p) !== b0;
      dnCardMove(STU.items.get(${J(ID)}), { p: [0.4, 1.5, -2], q: [0, 0, 0, 1], ts: 3 });   // (V2: the copies' cards beside them)
      const n0 = countOf('w'); itemAct('dup', null, gid); const n = countOf('w') - n0, n1 = countOf('w'), cards = [...STU.items.values()].filter(x => x.kind === 'w' && x.id !== ${J(id)} && x.id !== ${J(ID)} && 'card' in x.rec).map(x => x.id); itemAct('dup', null, ${J(ID)});
      dnCardMove(STU.items.get(${J(ID)}), null);
      return { turned, n, member: !!groupOf(${J(ID)}), past: countOf('w') - n1, cards }; })()`);
    if (!gr.turned || gr.n !== 2 || !gr.member || gr.past !== 0 || gr.cards.length) out.push('in a group (and a fifth refused; the copies\' cards beside them): ' + J(gr));
    // Undo all of it: the scene as it was opened
    await P(dp, `(() => { while (UNDO.length > ${u0}) undo(); return 0; })()`);
    const back = await P(dp, `({ w: countOf('w'), g: countOf('g'), rec: STU.items.get(${J(ID)}).rec })`);
    if (back.w !== 1 || back.g !== 0 || J(back.rec.p) !== J([0, 1.4, -2.2])) out.push('Undo: ' + J(back));
    bad(out);
  });

  await step('studio datanet: a visitor (&visit) points at a node and selects it (its card shows), is offered no editing (no Add; its folder, Selection for and width refused; its view changed, V2: anyone\'s by default; where only editing changes its view, step 17\'s kinds, hubs, layers, labels and layouts refused), and may clear the selection', async () => {
    const out = [];
    if (!await open(dp, '&visit')) { bad(['the datanet scene did not load with &visit']); return; }
    await facing(dp);
    const v = await P(dp, '({ edit: editOn(), add: canAdd("w"), visit: !!OPT.visit })');
    if (v.edit || v.add || !v.visit) out.push('editing offered: ' + J(v));
    const F = await fronts(dp, 3);
    if (!F.length) { bad(['no node to point at']); return; }
    await dp.mouse.move(F[0].x + 3, F[0].y); await dp.waitForTimeout(150); await dp.mouse.move(F[0].x, F[0].y); await dp.waitForTimeout(250);
    const hv = await S(dp), vnm = await P(dp, `dnName(STU.items.get(${J(ID)}), ${F[0].i})`);
    if (hv.hov !== F[0].i || hv.tip !== vnm) out.push('a visitor points: ' + J({ hov: hv.hov, tip: hv.tip, want: vnm }));
    await dp.mouse.click(F[0].x, F[0].y); await dp.waitForTimeout(300);
    const s = await S(dp);
    if (!s.sel || J(s.sel.n) !== J([F[0].i]) || !s.card) out.push('a visitor\'s click: ' + J({ sel: s.sel, card: s.card }));
    // the card's link opens its page for a visitor too
    await atCard(dp);
    const VL = await cardSpot(dp, 'link');
    await dp.mouse.move(VL.x, VL.y); await dp.waitForTimeout(250);
    const [vpop] = await Promise.all([popup(dctx), dp.mouse.click(VL.x, VL.y)]);
    const vwant = await P(dp, `STU.items.get(${J(ID)}).dn.P.url(${F[0].i})`);
    if (!vpop) out.push('a visitor\'s link opened no page'); else { if (vpop.url() !== vwant) out.push('a visitor\'s link opened ' + vpop.url()); await vpop.close(); }
    await facing(dp);
    await P(dp, `(select(${J(ID)}), itemAct('dnLook', 'discs', ${J(ID)}), itemAct('dnSync', 'own', ${J(ID)}), itemAct('dnWidthD', 1, ${J(ID)}), 0)`);
    const r = await P(dp, `STU.items.get(${J(ID)}).rec`);
    if (r.look !== 'discs' || r.sync || r.w !== 1.6) out.push('a visitor edited its folder, Selection for or width, or did not change its view (V2): ' + J(r));
    await P(dp, `(itemAct('dnLook', 'pictures', ${J(ID)}), 0)`);
    await P(dp, `(act('dnClear', ${J(ID)}), 0)`);
    const c = await S(dp);
    if (c.sel.n.length || c.card) out.push('a visitor\'s Clear: ' + J(c.sel));
    // (step 17's switches refused too: a network with kinds, hubs and layers placed here as the room would place it, then
    // a kind, the hubs, a layer, the map's labels and a layout pressed; the record and what is drawn unchanged)
    await P(dp, `(change(() => putItem('dnet03', 'w', norm('w', { name: 'Small', p: [2.2, 1.4, -2.2], q: [0, 0, 0, 1], w: 1.2, src: 'originals/small', view: 'edit' }))), 0)`);
    await dp.waitForFunction(() => HOST.cur.peek('(() => { const s = STUDIO.dnet("dnet03"); return s && ["ready", "failed", "convert"].includes(s.state); })()'), null, { timeout: 30000 }).catch(() => 0);
    const v0 = await S(dp, 'dnet03');
    await P(dp, `(itemAct('dnKind', 'looks', 'dnet03'), itemAct('dnHubs', 'off', 'dnet03'), itemAct('dnLayer', 'extra', 'dnet03'), itemAct('dnMarks', 'off', 'dnet03'), itemAct('dnLay', 'ring', 'dnet03'), itemAct('dnKinds', '', 'dnet03'), 0)`);
    const v1 = await S(dp, 'dnet03');
    if (v0.state !== 'ready' || !v0.kinds || J(v1.rec) !== J(v0.rec) || J(v1.show) !== J(v0.show) || v1.layout !== v0.layout) out.push('a visitor switched a kind, the hubs, a layer, the labels or the layout: ' + J([v0.state, v0.rec, v1.rec, v0.show, v1.show]));
    await P(dp, `(change(() => removeItem('dnet03')), 0)`);
    bad(out);
  });

  // V2 (docs/plan-2026-12-08.md): the network outside editing, a visitor (&visit) on a page
  await step('studio datanet: outside editing (V2), a visitor: the gates anyone\'s by default and the view\'s rows with editing off; a press on a node let go under 2 px selects, at 4 px nothing, dragged it moves the network along the floor (the room\'s record, no Undo step); the card dragged by its band to a shared place (the record\'s card with ts, no h once let go, never drawn again), Back beside its cross; an Undo keeps the card; editing\'s only: no drag, no view change; the card of your own kept through another\'s selection, its panel on the page, Forget it', async () => {
    const out = [], m = dp.mouse;
    await dp.waitForFunction(id => HOST.cur.peek(`(() => { const s = STUDIO.dnet(${JSON.stringify(id)}); return s && s.state === 'ready'; })()`), ID, { timeout: 30000 }).catch(() => out.push('not ready again after the look'));
    await facing(dp);
    const g = await S(dp);
    if (!g.gates.grab || !g.gates.view || g.gates.edit) out.push('a visitor\'s gates: ' + J(g.gates));
    const rows = await P(dp, `(() => { const B = []; dnetBlocks(STU.items.get(${J(ID)}), B, true, true); return B.filter(b => b.label).map(b => b.label.replace(/:.*/, '') + (b.row && b.row.every(x => x.dis) ? '!' : '')); })()`);
    if (!rows.includes('Look') || !rows.some(x => /^Node size/.test(x)) || rows.some(x => /^(Data folder|Who can|Selection for|Width|Place)/.test(x))) out.push('a visitor\'s view rows: ' + J(rows));
    // (as a visitor reaches them: the network's card pressed under Items, its Item pane with the view's rows, a row's
    // buttons clicked: the record changed for everyone, then back)
    const ip = [], pane = () => P(dp, `(renderPanes(), [STU.sel, X.tab, document.querySelector('#pane-item').textContent.includes('Its view, for everyone here'), STU.items.get(${J(ID)}).rec.nodeB === undefined ? 1 : STU.items.get(${J(ID)}).rec.nodeB, (HOST.cur.collab.state()['w.${ID}'] || {}).nodeB])`);
    await P(dp, `(select(''), X.tab = 'items', renderPanes(), 0)`);
    await dp.click(`#pane-items .stu-ic[data-card="${ID}"] .cm`, { timeout: 5000 }).catch(e => out.push('the Items card: ' + String(e).slice(0, 120)));
    ip.push(await pane());
    await dp.click('#pane-item [data-id="dn:nodeB:+"]', { timeout: 5000 }).catch(e => out.push('Node brightness, Brighter: ' + String(e).slice(0, 120)));
    await dp.waitForTimeout(100); ip.push(await pane());
    await dp.click('#pane-item [data-id="dn:nodeB:1"]', { timeout: 5000 }).catch(e => out.push('Node brightness, x1: ' + String(e).slice(0, 120)));
    await dp.waitForTimeout(100); ip.push(await pane());
    if (J(ip[0].slice(0, 4)) !== J([ID, 'item', true, 1]) || !(ip[1][3] > 1) || ip[1][4] !== ip[1][3] || ip[2][3] !== 1 || ip[2][4] != null) out.push('a visitor\'s Items card and view rows clicked: ' + J(ip));
    // a click, a 4 px press, a drag, each on a node
    await P(dp, `(act('dnClear', ${J(ID)}), 0)`);
    const F = await fronts(dp, 2);
    if (F.length < 2) { bad(['no node to press']); return; }
    const p0 = await P(dp, `STU.items.get(${J(ID)}).rec.p.slice()`), u0 = await P(dp, 'UNDO.length');
    await m.move(F[0].x, F[0].y); await m.down(); await m.move(F[0].x + 1, F[0].y); await m.up(); await dp.waitForTimeout(250);
    const c1 = await S(dp);
    await m.move(F[1].x, F[1].y); await m.down(); await m.move(F[1].x + 4, F[1].y, { steps: 2 }); await m.up(); await dp.waitForTimeout(250);
    const c2 = await S(dp);
    await m.move(F[1].x, F[1].y); await m.down(); await m.move(F[1].x + 60, F[1].y + 20, { steps: 6 });
    const c3m = await S(dp);
    await m.up(); await dp.waitForTimeout(300);
    const c3 = await S(dp), rr = await P(dp, `({ p: STU.items.get(${J(ID)}).rec.p, room: (HOST.cur.collab.state()['w.${ID}'] || {}).p, undo: UNDO.length })`);
    if (!c1.sel || J(c1.sel.n) !== J([F[0].i]) || J(c1.rec.p) !== J(p0)) out.push('a press let go under 2 px: ' + J({ sel: c1.sel, p: c1.rec.p }));
    if (!c2.sel || J(c2.sel.n) !== J([F[0].i]) || J(c2.rec.p) !== J(p0)) out.push('a press moved 4 px: ' + J({ sel: c2.sel, p: c2.rec.p }));
    if (!c3m.drag || c3m.drag.kind !== 'net' || !c3m.drag.go || J(rr.p) === J(p0) || rr.p[1] !== p0[1] || J(rr.room) !== J(rr.p) || rr.undo !== u0 || J(c3.sel.n) !== J([F[0].i]))
      out.push('a node dragged 60 px: ' + J({ drag: c3m.drag, p0, rr, u0, sel: c3.sel }));
    // the card by its band: dragged, a shared place; Back beside its cross (the network where it was first, so the card and
    // its Back stay on the page: dragged 20 px down along a floor seen this flat, it came 2 m nearer)
    await P(dp, `(change(() => setRec(${J(ID)}, { p: ${J(p0)} })), 0)`);
    // (a second finger while a node is pressed, the network not moving yet: the press let go, both fingers a pinch, the
    // view zoomed; nothing selected or moved; pointer events of a touch, as a phone sends them)
    const pz = await P(dp, `(() => { const cv = GL.canvas, ev = (t, id, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, pointerType: 'touch', button: 0, buttons: t === 'pointerup' ? 0 : 1, isPrimary: id === 71 }));
      const z0 = orbit.cur[2], q0 = JSON.stringify(STU.items.get(${J(ID)}).rec.p), s0 = JSON.stringify(STUDIO.dnet(${J(ID)}).sel), x = ${F[0].x}, y = ${F[0].y};
      ev('pointerdown', 71, x, y); const took = !!(DNDRAG && DNDRAG.kind === 'net'); ev('pointermove', 71, x + 1, y);
      ev('pointerdown', 72, x + 100, y); const gone = !DNDRAG;
      ev('pointermove', 72, x + 160, y); ev('pointermove', 71, x - 60, y); const z1 = orbit.cur[2];
      ev('pointerup', 72, x + 160, y); ev('pointerup', 71, x - 60, y);
      return { took, gone, z: [z0, z1], moved: JSON.stringify(STU.items.get(${J(ID)}).rec.p) !== q0, sel: JSON.stringify(STUDIO.dnet(${J(ID)}).sel) === s0, held: orbit.held, drag: !!DNDRAG }; })()`);
    if (!pz.took || !pz.gone || !(pz.z[1] < pz.z[0] * 0.6) || pz.moved || !pz.sel || pz.held || pz.drag) out.push('a pinch begun on a node: ' + J(pz));
    await atCard(dp);
    const d0 = (await S(dp)).cardDraws, B = await cardSpot(dp, 'band');
    const hb = await P(dp, `(() => { GL.world.updateMatrixWorld(true); const h = dnetHit(pointerRay(${B.x}, ${B.y})); return h && h.part; })()`);
    await m.move(B.x, B.y); await m.down(); await m.move(B.x - 120, B.y - 30, { steps: 5 });
    const mid = await S(dp);
    await m.up(); await dp.waitForTimeout(250);
    const c4 = await S(dp), r4 = await P(dp, `({ card: STU.items.get(${J(ID)}).rec.card, room: (HOST.cur.collab.state()['w.${ID}'] || {}).card })`);
    if (hb !== 'band' || !mid.drag || mid.drag.kind !== 'card' || mid.cardHeld !== 1 || !r4.card || !Array.isArray(r4.card.p) || !Array.isArray(r4.card.q) || !(r4.card.ts > 0) || 'h' in r4.card || J(r4.room) !== J(r4.card) || !c4.cardPose || J(c4.cardPose.p) !== J(r4.card.p) || c4.cardDraws !== d0 || c4.cardHeld)
      out.push('the card dragged by its band: ' + J({ hb, mid: [mid.drag, mid.cardHeld], r4, pose: c4.cardPose, draws: [d0, c4.cardDraws] }));
    const K = await cardSpot(dp, 'back');
    if (!(K.x > 10 && K.x < 1270 && K.y > 10 && K.y < 790)) out.push('Back off the page: ' + J(K));
    const hk = await P(dp, `(() => { GL.world.updateMatrixWorld(true); const h = dnetHit(pointerRay(${K.x}, ${K.y})); return h && h.part; })()`);
    await dp.mouse.click(K.x, K.y); await dp.waitForTimeout(400);
    const c5 = await S(dp), r5 = await P(dp, `'card' in STU.items.get(${J(ID)}).rec`);
    if (hk !== 'back' || r5 || c5.cardPose || c5.cardDraws !== d0 || !c5.card) out.push('Back: ' + J({ hk, r5, pose: c5.cardPose, draws: [d0, c5.cardDraws], card: c5.card }));
    // an Undo of a view change made before the card moved keeps the card where it is
    const uk = await P(dp, `(() => { const it = STU.items.get(${J(ID)}); select(${J(ID)}); act('i:dnLk', 'nodeK:1'); const k1 = it.rec.nodeK; dnCardMove(it, { p: [0.5, 1.6, -1.5], q: [0, 0, 0, 1], ts: 1 }); undo();
      return { k1, k: it.rec.nodeK === undefined, card: it.rec.card }; })()`);
    // (and Back beside the network, the row on its Item pane clicked)
    await P(dp, `(select(${J(ID)}), X.tab = 'item', renderPanes(), 0)`);
    await dp.click('#pane-item [data-id="dn:back"]', { timeout: 5000 }).catch(e => out.push('Back beside the network, its row: ' + String(e).slice(0, 120)));
    await dp.waitForTimeout(100);
    uk.gone = await P(dp, `!('card' in STU.items.get(${J(ID)}).rec)`);
    if (uk.k1 !== 1.5 || !uk.k || !uk.card || J(uk.card.p) !== J([0.5, 1.6, -1.5]) || !uk.gone) out.push('an Undo and the card, Back on its pane: ' + J(uk));
    // only editing moves it and changes its view: neither
    await facing(dp);
    const eo = await P(dp, `(() => { change(() => setRec(${J(ID)}, { grab: 'edit', view: 'edit' })); const it = STU.items.get(${J(ID)}), B = []; dnetBlocks(it, B, true, true); select(${J(ID)}); act('i:dnLook', 'glow');
      return { gates: STUDIO.dnet(${J(ID)}).gates, look: it.rec.look, rows: B.filter(b => b.label).map(b => b.label.replace(/:.*/, '')) }; })()`);
    const F3 = await fronts(dp, 1), q0 = await P(dp, `STU.items.get(${J(ID)}).rec.p.slice()`);
    if (F3.length) { await m.move(F3[0].x, F3[0].y); await m.down(); await m.move(F3[0].x + 60, F3[0].y + 20, { steps: 6 }); await m.up(); await dp.waitForTimeout(250); }
    const q1 = await P(dp, `STU.items.get(${J(ID)}).rec.p.slice()`);
    if (eo.gates.grab || eo.gates.view || eo.look !== 'pictures' || eo.rows.includes('Look') || !F3.length || J(q1) !== J(q0)) out.push('only editing: ' + J({ eo, F3: F3.length, q0, q1 }));
    await P(dp, `(change(() => setRec(${J(ID)}, { grab: undefined, view: undefined })), 0)`);
    await facing(dp);
    // the card of your own: the node clicked here last, kept through the room's selection of another, its panel; Forget it
    await P(dp, `(act('dnClear', ${J(ID)}), 0)`);
    const F4 = await fronts(dp, 2);
    if (F4.length < 2) { bad(['no nodes for the card of your own']); return; }
    await dp.mouse.click(F4[0].x, F4[0].y); await dp.waitForTimeout(300);
    const o1 = await S(dp);
    await P(dp, `(STU.wr.set(${J(ID)}, { fp: STU.items.get(${J(ID)}).dn.P.fp, n: [${F4[1].i}], at: Math.round(behNow()) }), 0)`); await dp.waitForTimeout(300);
    const o2 = await S(dp), txt = await dp.evaluate(() => { const e = document.querySelector('.netv-own'); return e && e.style.display !== 'none' ? e.textContent : ''; });
    const nm = await P(dp, `dnName(STU.items.get(${J(ID)}), ${F4[0].i})`), room = await P(dp, 'JSON.stringify(HOST.cur.collab.state())');
    await dp.click('.netv-own button[title="Forget it"]'); await dp.waitForTimeout(200);
    const o3 = await S(dp);
    if (!o1.mine || o1.mine.i !== F4[0].i || !o1.ownEl || !o2.sel || J(o2.sel.n) !== J([F4[1].i]) || !o2.mine || o2.mine.i !== F4[0].i || !txt.includes(nm) || o3.mine || o3.ownEl || /netcard|"own"/.test(room))
      out.push('the card of your own: ' + J({ o1: o1.mine, el: o1.ownEl, sel: o2.sel, o2: o2.mine, txt, nm, o3: [o3.mine, o3.ownEl] }));
    bad(out);
  });
  bad(derr, 'page');
  await dctx.close();

  // a pretend headset off the origin (its seat: newContext), AR
  const hctx = await browser.newContext({ viewport: { width: 900, height: 600 } });
  await hctx.addInitScript(FPS_FAKE);
  await hctx.route('https://example.org/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>a node</title>' }));
  const hp = await hctx.newPage();
  const herr = [];
  hp.on('pageerror', e => herr.push(e.stack || e.message));
  hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) herr.push(m.text()); });
  // hand k (0 right, 1 left) 0.8 m in front of node i (along the network's facing), pointing at it, or at the card's link
  // row; xrPoint then: what it found
  const AIM = (k, at) => `(() => { const it = STU.items.get(${J(ID)}), a = XR.ctrls[${k}]; GL.world.updateMatrixWorld(true); it.dn.card.updateMatrixWorld(true);
    const w = ${at === 'link' ? 'it.dn.text.localToWorld(new THREE.Vector3(0, -0.4, 0))' : `dnNodeAt(it, ${at}, new THREE.Vector3())`}, n = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.getWorldQuaternion(new THREE.Quaternion()));
    a.src = a.src || { targetRayMode: 'tracked-pointer', handedness: ${k ? "'left'" : "'right'"}, gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; a.g.visible = true;
    a.g.matrix.compose(w.clone().addScaledVector(n, 0.8), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1));
    a.dnT = 0; xrPoint(a, 0.1); return a.hover && a.hover.kind === 'dnet' ? { part: a.hover.part, i: a.hover.i } : { none: a.hover && a.hover.kind }; })()`;

  await step('studio datanet: a pretend headset off the origin: each hand\'s ray finds a node (a hit of kind dnet) and its name shows over it, the pick held 100 ms; the trigger selects it (the room\'s wr); the card\'s link: the first press asks on the card and opens nothing, the second opens the node\'s page as the trigger comes up, the session ended by the shell', async () => {
    const out = [];
    if (!await open(hp)) { bad(['the datanet scene did not load'], 'headset'); return; }
    if (!await hp.evaluate(() => window.__xrSeat && !window.__xrSeat.origin)) out.push('the pretend headset stands at the origin');
    await hp.evaluate(() => HOST.cur.peek('xrStart("immersive-ar")'));
    await hp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    // (its controllers announced, as a browser does at a session's start: r187 moves only the controllers an inputsourceschange
    // connected, and hides the rest each frame; r128 moved them by index from session.inputSources)
    await hp.evaluate(() => { const s = window.__fp.session, e = new Event('inputsourceschange'); e.added = Array.from(s.inputSources); e.removed = []; e.session = s; s.dispatchEvent(e); });
    await hp.evaluate(() => window.__fp.runUntil(null, 400));
    await hp.evaluate(() => HOST.cur.peek('(XR.stories = false, XR.inStory = true, 0)'));
    await hp.evaluate(() => window.__fp.runUntil(null, 300));
    // two nodes a hand finds by themselves (front-most along the hand's ray)
    const nodes = [];
    for (let i = 0; i < 2000 && nodes.length < 2; i += 37) {
      const h = await hp.evaluate(s => HOST.cur.peek(s), AIM(0, i));
      if (h.part === 'node' && h.i === i) nodes.push(i);
    }
    if (nodes.length < 2) { bad(['a hand\'s ray found too few nodes: ' + J(nodes)], 'headset'); return; }
    // each hand: its tip, the node's name
    for (const [k, i] of [[0, nodes[0]], [1, nodes[1]]]) {
      // (the other hand held on nothing for this frame: its own pick kept, none, as within its 100 ms)
      const tip = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const o = XR.ctrls[${1 - k}]; o.dnH = null; o.dnT = performance.now() + 1e6; const h = ${AIM(k, i)}; window.__fp.step(1); const s = STUDIO.dnet(${J(ID)}); o.dnT = 0; return { h, tip: s.tip, hov: s.hov, name: dnName(STU.items.get(${J(ID)}), ${i}) }; })()`);
      if (tip.h.part !== 'node' || tip.h.i !== i || tip.hov !== i || tip.tip !== tip.name) out.push(`hand ${k}: ` + J(tip));
      await hp.evaluate(s => HOST.cur.peek(s), `(XR.ctrls[${k}].dnH = null, XR.ctrls[${k}].hover = null, 0)`);
    }
    // the pick held 100 ms: the hand moved to another node at once still finds the first
    const held = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const a = XR.ctrls[0]; ${AIM(0, nodes[0])}; const w = dnNodeAt(STU.items.get(${J(ID)}), ${nodes[1]}, new THREE.Vector3()); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(STU.items.get(${J(ID)}).holder.getWorldQuaternion(new THREE.Quaternion()));
      a.g.matrix.compose(w.clone().addScaledVector(n, 0.8), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1)); xrPoint(a, 0.01); return a.hover && a.hover.i; })()`);
    if (held !== nodes[0]) out.push('the pick within 100 ms: ' + J(held));
    // the trigger then (the tip's pick still the first node's): the node the ray is on now is pressed, picked again
    const fresh = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const a = XR.ctrls[0], was = a.hover && a.hover.i; xrPress(a); a.g.dispatchEvent({ type: 'selectend' }); const s = STUDIO.dnet(${J(ID)}); return { was, n: s.sel ? s.sel.n : null }; })()`);
    if (fresh.was !== nodes[0] || J(fresh.n) !== J([nodes[1]])) out.push('the trigger just after the ray moved on: ' + J(fresh));
    // the trigger: selected, in the room
    const sel = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const h = ${AIM(0, nodes[0])}; xrPress(XR.ctrls[0]); XR.ctrls[0].g.dispatchEvent({ type: 'selectend' }); return h; })()`);
    await hp.evaluate(() => window.__fp.runUntil(null, 200));
    const s1 = await S(hp);
    if (sel.part !== 'node' || !s1.sel || J(s1.sel.n) !== J([nodes[0]]) || !s1.room || !s1.card) out.push('the trigger: ' + J({ sel, n: s1.sel && s1.sel.n, room: s1.room, card: s1.card }));
    // V2: the card of your own (the node this hand picked) on the menu's page (HOST.menuPage: its tab, Show it and Forget it;
    // the limited menu's row opening it, Back), none of it on the page's panel in a session; a page of the test's own: its
    // button pressed, drawn again as its signature changes, one that throws said in a line, taken away (the Story tab again)
    const mp = await hp.evaluate(async () => {
      const C = HOST.collab, F = window.__fp, o = {}, OV = C.overlay(), got = [];
      o.pages = C.menuPages();
      C.menuIdle(1e9); C.panelOpen(true); await F.runUntil(null, 250);
      const ids = C.menuIds(); o.tab = ids.includes('tab:pg:netcard'); o.rows = ids.filter(k => /^pg:netcard:/.test(k)).sort();
      C.menuLevel({ limited: true }); await F.runUntil(null, 250);
      const li = C.menuIds(); o.lim = li.includes('lim:pg:netcard'); o.limTabs = li.some(k => /^tab:/.test(k));
      o.need = [OV.panel.need, OV.panel.h]; o.closeRow = li.includes('close');   // (the limited menu with the page's row: within the panel, Close drawn)
      C.menuPageOpen('netcard'); OV.panel.sig = ''; await F.runUntil(null, 250);
      const lp = C.menuIds(); o.limPage = ['pg:netcard:forget', 'pg:netcard:show', 'lim:back'].every(k => lp.includes(k));
      o.need.push(OV.panel.need);   // (and the page itself, Back at its foot)
      const bk = C.menuFind('lim:back'); if (bk) bk.fn();
      C.menuLevel({ limited: false }); await F.runUntil(null, 250);
      window.__t1 = 'a';
      const drop = HOST.menuPage({ id: 't1', label: 'Test', draw: K => { K.button('a', K.x, K.y, K.bw, 60, 'A ' + window.__t1); return K.y + 70; }, sig: () => window.__t1, press: id => got.push(id) });
      const n0 = window.__collabLog.n;   // (the log keeps its last 1000: counted by number, from before the page that throws)
      const drop2 = HOST.menuPage({ id: 't2', label: 'Bad', draw: () => { throw new Error('the test\'s'); } });
      OV.panel.sig = ''; await F.runUntil(null, 250);
      o.t1 = C.menuIds().filter(k => /^(tab:pg:t|pg:t1:)/.test(k)).sort();
      C.menuTab('pg:t1'); await F.runUntil(null, 250);
      const r = C.menuFind('pg:t1:a'); if (r) r.fn();
      const d0 = OV.panel.draws; window.__t1 = 'b'; await F.runUntil(null, 350);
      o.t1press = [got.slice(), OV.panel.draws > d0];
      C.menuTab('pg:t2'); await F.runUntil(null, 250); OV.panel.sig = ''; await F.runUntil(null, 250);
      o.t2 = window.__collabLog.filter(e => e.n > n0 && e.ev === 'menu page failed' && e.id === 't2').length;   // (once, however often it is drawn)
      drop(); drop2(); await F.runUntil(null, 150);
      o.dropped = [C.menuPages(), C.menuTab()];
      C.panelOpen(false); await F.runUntil(null, 150);
      return o;
    });
    const own = await S(hp);
    if (JSON.stringify(mp.pages) !== '["netcard"]' || !mp.tab || J(mp.rows) !== J(['pg:netcard:forget', 'pg:netcard:show']) || !mp.lim || mp.limTabs || !mp.limPage || !own.mine || own.mine.i !== nodes[0] || own.ownEl
      || !(mp.need[0] > 0 && mp.need[0] <= mp.need[1] && mp.need[2] > 0 && mp.need[2] <= mp.need[1]) || !mp.closeRow)
      out.push('the card of your own on the menu: ' + J({ mp, own: own.mine, el: own.ownEl }));
    if (J(mp.t1) !== J(['pg:t1:a', 'tab:pg:t1', 'tab:pg:t2']) || J(mp.t1press) !== J([['a'], true]) || mp.t2 !== 1 || J(mp.dropped) !== J([['netcard'], 'story'])) out.push('HOST.menuPage: ' + J(mp));
    // V2: the grip on the card (its band) carries it, its place written held (h: 1) and let go (ts, no h), never drawn again;
    // the grip on a node carries the network (anyone: no Undo step); only editing moving it: the grip takes nothing
    const cg = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const it = STU.items.get(${J(ID)}), a = XR.ctrls[1], D = it.dn; GL.world.updateMatrixWorld(true); D.card.updateMatrixWorld(true);
      const w = D.card.localToWorld(new THREE.Vector3(-0.2, 0.805, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(D.card.getWorldQuaternion(new THREE.Quaternion()));
      a.src = a.src || { targetRayMode: 'tracked-pointer', handedness: 'left', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; a.g.visible = true;
      a.g.matrix.compose(w.clone().addScaledVector(n, 0.6), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate()), new THREE.Vector3(1, 1, 1));
      a.dnT = 0; xrPoint(a, 0.1); const hov = a.hover && a.hover.part, d0 = STUDIO.dnet(${J(ID)}).cardDraws, y0 = D.card.position.y, u0 = UNDO.length;
      xrGrab(a, true); const took = !!a.dnC;
      a.g.matrix.elements[13] += 0.2; xrPoint(a, 0.1);
      const held = JSON.parse(JSON.stringify(it.rec.card || null));
      xrGrab(a, false);
      const s = STUDIO.dnet(${J(ID)});
      return { hov, took, held, up: held ? Math.round((held.p[1] - y0) * 100) / 100 : null, card: it.rec.card, room: HOST.cur.collab.state()['w.${ID}'].card, draws: [d0, s.cardDraws], left: !a.dnC, undo: UNDO.length - u0 }; })()`);
    if (cg.hov !== 'band' || !cg.took || !cg.held || cg.held.h !== 1 || cg.up !== 0.2 || !cg.card || 'h' in cg.card || !(cg.card.ts > 0) || J(cg.room) !== J(cg.card) || cg.draws[0] !== cg.draws[1] || !cg.left || cg.undo)
      out.push('the grip on the card\'s band: ' + J(cg));
    const ng = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const it = STU.items.get(${J(ID)}), a = XR.ctrls[0], h = ${AIM(0, nodes[1])}, p0 = it.rec.p.slice(), u0 = UNDO.length;
      xrGrab(a, true); const took = !!(a.grab && a.grab.target === 'item' && a.grab.id === ${J(ID)} && a.grab.vis);
      a.g.matrix.elements[12] += 0.3; xrPoint(a, 0.1); xrGrab(a, false);
      const p1 = it.rec.p.slice(), moved = Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 100) / 100;
      change(() => setRec(${J(ID)}, { grab: 'edit' })); const h2 = ${AIM(0, nodes[1])}; xrGrab(a, true); const none = !a.grab && !a.dnC; xrGrab(a, false);
      change(() => setRec(${J(ID)}, { grab: undefined }));
      return { h, took, moved, undo: UNDO.length - u0 - 2, none, h2 }; })()`);
    if (ng.h.part !== 'node' || !ng.took || ng.moved !== 0.3 || ng.undo || !ng.none) out.push('the grip on a node carries the network: ' + J(ng));
    // the card's link: asked first, then opened as the trigger comes up
    await hp.waitForTimeout(150);
    const opened1 = popup(hctx, 2500);
    const a1 = await hp.evaluate(s => HOST.cur.peek(s), `(() => { const h = ${AIM(0, 'link')}; if (h.part === 'link') { xrPress(XR.ctrls[0]); XR.ctrls[0].g.dispatchEvent({ type: 'selectend' }); } return h; })()`);
    await hp.evaluate(() => window.__fp.runUntil(null, 150));
    const s2 = await S(hp);
    if (a1.part !== 'link' || !s2.armed || s2.log[s2.log.length - 1].what !== 'asked') out.push('the first press on its link: ' + J({ a1, armed: s2.armed, log: s2.log.slice(-1) }));
    const o1 = await opened1;
    if (o1) { out.push('the first press opened a page'); await o1.close(); }
    if (!await hp.evaluate(() => !!HOST.session)) out.push('the first press ended the session');
    await hp.waitForTimeout(150);
    const [pop] = await Promise.all([popup(hctx), hp.evaluate(s => HOST.cur.peek(s), `(() => { const h = ${AIM(0, 'link')}; if (h.part === 'link') { xrPress(XR.ctrls[0]); XR.ctrls[0].g.dispatchEvent({ type: 'selectend' }); } return h; })()`)]);
    const want = await hp.evaluate(s => HOST.cur.peek(s), `STU.items.get(${J(ID)}).dn.P.url(${nodes[0]})`);
    if (!pop) out.push('the second press opened no page'); else { if (pop.url() !== want) out.push('it opened ' + pop.url()); await pop.close(); }
    await hp.waitForFunction(() => !HOST.session, null, { timeout: 8000 }).catch(() => out.push('the session did not end'));
    const s3 = await S(hp);
    if (!s3.log.some(e => e.what === 'opened, session ended')) out.push('its log: ' + J(s3.log.slice(-3)));
    bad(out, 'headset');
  });
  bad(herr, 'headset page');
  await hctx.close();
});
// The laptop's conversion in the studio's Upload pane (slice N3, e7b_upload.js's Data network rows, engine/netconv.js;
// docs/agents/studio.md "The upload page", tools/nets/SPEC.md "The conversion (slice N3)"): a small generated dataset
// (gen.mjs makeDataset: 300 nodes, no layout, 2 pictures missing, 1 file that is no picture, 3 links naming unknown ids)
// given to the pane's folder chooser with a relay of the block's own (--scenes, a temporary folder; no R2): one row, Data
// network memes, its counts and skips in words; Cancel stops it with nothing read; Convert and upload puts the set into
// data/memes/ and its tables into originals/data/memes/ (replacing), the pack last; Place it puts the network in front and
// a click on a node selects it; converting the same name again replaces its files under the same folder. Then a page
// without a relay that takes uploads given a ZIP of the dataset: the same row from the ZIP, Convert offers a ZIP to
// download holding the same files at the same paths, byte for byte
block('studio dnetconv', async () => {
  const { spawn } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
  const { makeDataset } = await import('../nets/gen.mjs'), { NETC } = await import('../nets/netc.mjs'), { NETK } = await import('../nets/netk.mjs');
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-dnconv-')), DS = path.join(TMP, 'memes'), SC = path.join(TMP, 'scenes');
  const DSET = makeDataset(DS, { n: 300, deg: 5, seed: 3, layout: false, missing: 2, broken: 1, badLinks: 3 });
  fs.mkdirSync(path.join(SC, 'dn'), { recursive: true });
  const bad = (list, who) => { if (list.length) errors.push(...list.map(b => 'studio dnetconv: ' + (who ? who + ': ' : '') + b)); };
  const J = JSON.stringify;
  // (the dataset's folder as a ZIP, written by the converter's own ZIP writer: stored entries)
  const walk = (d, r = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name), r + e.name + '/') : [r + e.name])).sort();
  const zipList = walk(DS).map(p => { const data = fs.readFileSync(path.join(DS, p)); return { path: 'memes/' + p, size: data.length, crc: NETC.crc32(data, 0), data }; });
  const ZIP = path.join(TMP, 'memes.zip');
  fs.writeFileSync(ZIP, Buffer.concat(NETC.zipParts(zipList).map(x => (typeof x === 'number' ? zipList[x].data : Buffer.from(x)))));
  let RL = null;
  for (let p = 8960; p < 8990 && !RL; p++) {
    const R = { proc: null, port: 0, out: '' };
    const ok = await new Promise(res => {
      R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(p), '--host', '127.0.0.1', '--static', '.', '--scenes', SC, '--quiet'],
        { cwd: ROOT, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
      const t = setTimeout(() => res(false), 15000);
      R.proc.stdout.on('data', d => { R.out += d; if (!R.port && /listening on http:\/\/[^:]+:\d+/.test(R.out)) { R.port = p; clearTimeout(t); res(true); } });
      R.proc.stderr.on('data', d => { R.out += d; });
      R.proc.on('exit', () => { clearTimeout(t); res(false); });
    });
    if (ok) RL = R; else if (R.proc.exitCode === null) R.proc.kill();
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); } catch (e) { /* storage blocked */ } });
  const up = await ctx.newPage(), perr = [], sends = [];
  up.on('pageerror', e => perr.push(e.stack || e.message));
  up.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) perr.push(m.text()); });
  up.on('request', r => { const m = /\/api\/scenes\/dn\/file\?path=([^&]+)(&replace=1)?/.exec(r.url()); if (m && r.method() === 'POST') sends.push({ path: decodeURIComponent(m[1]), replace: !!m[2] }); });
  const ss = s => up.evaluate(s => HOST.cur.peek(s), s), until = (src, ms) => up.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const onDisk = rel => path.join(SC, 'dn', ...rel.split('/'));
  const ROW = `UP.rows.find(r => r.kind === 'dnet')`;
  const row = () => ss(`(() => { const r = ${ROW}; return r ? { state: r.state, msg: r.msg, title: r.title, words: dnRowPlan(r), notes: r.notes.slice(), out: r.out.slice(), folder: r.folder || '', placed: r.placed || '', dl: r.dl.map(d => d.name), ok: r.plan.ok, n: r.plan.n, m: r.plan.m, pics: r.plan.pictures, layout: r.plan.layout, failed: r.failed.length } : null; })()`);
  const give = async (sel, files) => { await ss(`(APP.mode !== 'explore' && APP.enterExplore(), X.tab = 'upload', renderPanes(), 0)`); await up.setInputFiles(sel, files); return until(`!UP.planning && !!${ROW}`, 60000); };
  const press = act => ss(`(renderPanes(), (b => b ? (b.click(), true) : false)(document.querySelector('#explore [data-act="${act}"]:not([disabled])')))`);
  try {
    await step('studio dnetconv: a dataset folder given to the Upload pane is one row (Data network memes: 300 nodes, its links and pictures; the pack laid out here, pages, a bundle, about so many MB, into data/memes/); its skips in words (3 links naming an unknown id, 2 pictures not found); Cancel stops it with nothing read', async () => {
      const out = [];
      if (!RL) { bad(['no relay of its own started']); return; }
      await up.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=dn&edit`);
      await up.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      if (!await until(`STUDIO.ready() && STU.listing === 'ok' && upRelay() && canUpload()`, 120000)) { bad(['the scene did not load from the relay: ' + J(await ss('[SRC.kind, SRC.upload, SRC.state, STU.listing]').catch(e => e.message))]); return; }
      if (!await give('#stuFolder', DS)) { bad(['no Data network row: ' + J(await ss('UP.rows.map(r => r.kind + " " + r.title)'))]); return; }
      const r = await row(), kinds = await ss('UP.rows.map(r => r.kind)');
      if (J(kinds) !== J(['dnet'])) out.push('the plan\'s rows: ' + J(kinds));
      if (!r.ok || r.n !== 300 || r.pics !== 298 || r.layout !== 'seeded' || J(r.out) !== J(['data/memes'])) out.push('its plan: ' + J(r));
      if (!/^Data network memes: 300 nodes, [\d,]+ links, 298 pictures\. Makes the pack \(net\.bin, laid out here.*\d+ picture pages? \(64-pixel thumbnails\), about 1 bundle of 512-pixel pictures, about [\d.]+ MB, into data\/memes\//.test(r.words)) out.push('its words: ' + r.words);
      if (!r.notes.some(n => /^3 links naming an id the nodes lack: left out\./.test(n)) || !r.notes.some(n => /^2 pictures not found, their nodes drawn as discs: n\d{6} \(img\/n\d{6}\.png: not in the folder\)/.test(n))) out.push('its notes: ' + J(r.notes));
      // (Cancel at its first pictures: nothing in data/memes/ read, since its pack never went)
      sends.length = 0;
      await press('up:run');
      if (!await until(`(r => r && r.state === 'work' && /Reading its pictures/.test(r.msg))(${ROW})`, 60000)) out.push('it never read its pictures: ' + J(await row()));
      if (!await press('up:dnstop')) out.push('no Cancel button while it converts');
      if (!await until(`!UP.busy`, 60000)) out.push('Cancel did not end it');
      const c = await row();
      if (c.state !== 'failed' || !/^Cancelled/.test(c.msg)) out.push('cancelled: ' + J(c));
      if (fs.existsSync(onDisk('data/memes/net.bin')) || sends.some(s => /net\.bin$/.test(s.path))) out.push('its pack was sent though cancelled');
      bad(out);
    });
    await step('studio dnetconv: Convert and upload: every file into the scene (the pack, pages and bundle in data/memes/, the tables in originals/data/memes/, each replacing, the pack last); nodes.tsv given its seeded x, y, z; the pack reads back with 300 nodes; the 3 missing or unreadable pictures counted, named, not fatal; Place it puts the network 1.5 m in front and a click on a node selects it; again: the same folder, its files replaced', async () => {
      const out = [];
      sends.length = 0;
      await press('up:run');
      if (!await until(`!UP.busy && (r => r && r.state !== 'work')(${ROW})`, 180000)) { bad(['it never ended: ' + J(await row())]); return; }
      const r = await row();
      if (r.state !== 'done' || r.folder !== 'data/memes' || !/^Made data\/memes\/ \(\d+ pages?, 1 bundle, /.test(r.msg)) out.push('made: ' + J(r));
      if (r.failed !== 1 || !r.notes.some(n => /^1 picture could not be read, its node drawn as discs: n\d{6} \(img\/n\d{6}\.png: /.test(n))) out.push('the unreadable picture: ' + J({ failed: r.failed, notes: r.notes }));
      const paths = sends.map(s => s.path), want = ['originals/data/memes/nodes.tsv', 'originals/data/memes/edges.tsv', 'originals/data/memes/config.json', 'originals/data/memes/data_description.txt'];
      if (J(paths.slice(0, 4)) !== J(want) || paths[paths.length - 1] !== 'data/memes/net.bin' || paths.filter(p => /net\.bin$/.test(p)).length !== 1 || !paths.includes('data/memes/pages/page-00.bin') || !paths.includes('data/memes/big/big-00.bin') || sends.some(s => !s.replace)) out.push('what was sent, in order: ' + J(sends));
      for (const p of paths) if (!fs.existsSync(onDisk(p))) out.push('not on the relay: ' + p);
      if (fs.existsSync(onDisk('data/memes/net.bin'))) {
        const P = NETK.load(fs.readFileSync(onDisk('data/memes/net.bin'))), head = fs.readFileSync(onDisk('originals/data/memes/nodes.tsv'), 'utf8').split('\n')[0].split('\t');
        if (P.n !== 300 || !(P.m > 300) || !P.head.pics || !head.includes('x') || !head.includes('z')) out.push('the pack or nodes.tsv: ' + J({ n: P.n, m: P.m, pics: !!P.head.pics, head }));
      }
      // (placed: the Add list offers it, Place it puts it in front; editing off, a click on a node selects it)
      await until(`dnFolders().some(f => f.path === 'data/memes')`, 20000);
      const offered = await ss(`dnFolders().map(f => f.path)`);
      if (J(offered) !== J(['data/memes'])) out.push('the Add list\'s data folders: ' + J(offered));
      await press('up:dnplace');
      if (!await until(`(r => r && !!r.placed)(${ROW}) && (s => s && s.state === 'ready')(STUDIO.dnet(${ROW}.placed))`, 60000)) { bad(out.concat('not placed and read: ' + J(await row()))); return; }
      const id = (await row()).placed, s0 = await ss(`STUDIO.dnet(${J(id)})`);
      if (s0.rec.src !== 'data/memes' || s0.n !== 300 || !s0.desc) out.push('placed: ' + J({ rec: s0.rec, n: s0.n, desc: s0.desc }));
      // (the view kept where it was when it was placed: the network 1.5 m in front, facing it)
      await ss(`(setEdit(false), 0)`);
      await up.waitForTimeout(400);
      const F = await ss(`(() => { GL.world.updateMatrixWorld(true); const it = STU.items.get(${J(id)}); for (let i = 0; i < it.dn.P.n; i += 3) { const a = dnetNodeOnPage(it.id, i); if (!a || a.x < 60 || a.y < 60 || a.x > innerWidth - 60 || a.y > innerHeight - 60) continue; const h = dnetHit(pointerRay(a.x, a.y)); if (h && h.part === 'node' && h.i === i) return { i, x: a.x, y: a.y }; } return null; })()`);
      if (!F) out.push('no node to click on the page: ' + J(await ss(`STUDIO.dnet(${J(id)}).rec`)));
      else {
        await up.mouse.click(F.x, F.y);
        await until(`(s => s && s.sel && s.sel.n.length === 1)(STUDIO.dnet(${J(id)}))`, 10000);
        const s1 = await ss(`STUDIO.dnet(${J(id)})`);
        if (!s1.sel || J(s1.sel.n) !== J([F.i]) || !s1.card) out.push('a click on a node: ' + J({ sel: s1.sel, card: s1.card, i: F.i }));
      }
      // (converted again, Replace off: the same folder, its files replaced, never numbered)
      await ss(`(setEdit(true), 0)`);
      sends.length = 0;
      await ss(`(UP.replace = false, upClear(), 0)`);
      if (!await give('#stuFolder', DS)) out.push('no row the second time');
      else {
        const r2 = await row();
        if (J(r2.out) !== J(['data/memes'])) out.push('the second time it goes to ' + J(r2.out));
        await press('up:run');
        if (!await until(`!UP.busy && (r => r && r.state !== 'work')(${ROW})`, 180000) || (await row()).state !== 'done') out.push('the second conversion: ' + J(await row()));
        if (sends.some(s => !s.replace || / 2(\.|\/)/.test(s.path)) || sends[sends.length - 1]?.path !== 'data/memes/net.bin') out.push('the second time sent: ' + J(sends.slice(-6)));
        // (a set there already: its pack without pictures goes before any new page or bundle, the whole pack last)
        const pk = sends.map((s, k) => (/net\.bin$/.test(s.path) ? k : -1)).filter(k => k >= 0), pg = sends.findIndex(s => /\/(pages|big)\//.test(s.path));
        if (pk.length !== 2 || !(pg > pk[0])) out.push('the second time, the pack without pictures first: ' + J(sends.map(s => s.path)));
        const files = walk(path.join(SC, 'dn')).filter(p => /^(data|originals)\//.test(p));
        if (files.some(p => / 2[./]/.test(p))) out.push('numbered copies: ' + J(files));
      }
      bad(out);
    });
    await step('studio dnetconv: a page without a relay that takes uploads given a ZIP of the dataset: the same row from the ZIP; Convert offers memes.zip, holding the same files at the same paths as the relay got, byte for byte', async () => {
      const out = [];
      const zp = await ctx.newPage();
      zp.on('pageerror', e => perr.push(e.stack || e.message));
      zp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) perr.push(m.text()); });
      const zs = s => zp.evaluate(s => HOST.cur.peek(s), s), zuntil = (src, ms) => zp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
      await zp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test');
      await zp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      await zuntil('STUDIO.ready()', 120000);
      await zs(`(APP.mode !== 'explore' && APP.enterExplore(), X.tab = 'upload', renderPanes(), 0)`);
      // (a nodes.tsv loose among other files: the dataset takes its tables and the pictures it names, nothing else)
      fs.writeFileSync(path.join(TMP, 'notes.txt'), 'not a table\n');
      await zp.setInputFiles('#stuFiles', ['nodes.tsv', 'edges.tsv', 'config.json'].map(f => path.join(DS, f)).concat(path.join(TMP, 'notes.txt')));
      if (!await zuntil(`!UP.planning && !!${ROW}`, 60000)) out.push('no row for a loose nodes.tsv: ' + J(await zs('UP.rows.map(r => r.kind + " " + r.title)')));
      else {
        const lo = await zs(`UP.rows.map(r => r.kind + ' ' + r.title)`);
        if (J(lo) !== J(['dnet the dropped files', 'keep notes.txt'])) out.push('a loose nodes.tsv beside another file: ' + J(lo));
      }
      await zp.setInputFiles('#stuFiles', ZIP);
      if (!await zuntil(`!UP.planning && !!${ROW}`, 60000)) { bad(['no Data network row from the ZIP: ' + J(await zs('UP.rows.map(r => r.kind + " " + r.title)'))]); await zp.close(); return; }
      const r0 = await zs(`(r => ({ ok: r.plan.ok, n: r.plan.n, pics: r.plan.pictures, out: r.out, kinds: UP.rows.map(x => x.kind), relay: upRelay() }))(${ROW})`);
      if (!r0.ok || r0.n !== 300 || r0.pics !== 298 || J(r0.kinds) !== J(['dnet']) || r0.relay) out.push('from the ZIP: ' + J(r0));
      await zs(`(renderPanes(), document.querySelector('#explore [data-act="up:run"]').click(), 0)`);
      if (!await zuntil(`!UP.busy && (r => r && r.state !== 'work')(${ROW})`, 180000)) { bad(out.concat('it never ended')); await zp.close(); return; }
      const z = await zs(`(r => ({ state: r.state, msg: r.msg, dl: r.dl.slice() }))(${ROW})`);
      if (z.state !== 'done' || J(z.dl.map(d => d.name)) !== J(['memes.zip'])) out.push('converted: ' + J(z));
      else {
        const b64 = await zp.evaluate(async u => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }, z.dl[0].url);
        const buf = Buffer.from(b64, 'base64'), S = await NETC.zipSource('z', async (o, l) => new Uint8Array(buf.buffer, buf.byteOffset + o, Math.min(l, buf.length - o)), buf.length).open();
        const relay = walk(path.join(SC, 'dn')).filter(p => /^(data|originals)\//.test(p));
        // (the relay keeps pages past a second set's counts; this set made the same counts, so the lists are the same)
        if (J([...S.list].sort()) !== J(relay)) out.push('the ZIP holds ' + J(S.list) + ', the relay ' + J(relay));
        for (const p of S.list) if (relay.includes(p) && !Buffer.from(await S.bytes(p)).equals(fs.readFileSync(onDisk(p)))) out.push('other bytes in the ZIP: ' + p);
      }
      await zp.close();
      bad(out);
    });
    await step('studio dnetconv: an upload the relay answers 503 once is sent again and the set made (no worker left open); one it keeps refusing waits to try again, said on the row, and Cancel ends that wait at once: the row cancelled, saying the set holds its new tables and a pack without pictures', async () => {
      const out = [], tries = {};
      const hit = (u, f) => /\/api\/scenes\/dn\/file\?/.test(u) && decodeURIComponent(u).includes(f), onBig = u => hit(String(u), 'big/big-00.bin'), onPage = u => hit(String(u), 'pages/page-00.bin');
      await up.route(onBig, async rt => { tries.big = (tries.big || 0) + 1; if (tries.big === 1) await rt.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"busy"}' }); else await rt.continue(); });
      await ss(`(UP.replace = false, upClear(), 0)`);
      if (!await give('#stuFolder', DS)) { bad(['no row the third time']); return; }
      sends.length = 0;
      await press('up:run');
      if (!await until(`!UP.busy && (r => r && r.state !== 'work')(${ROW})`, 180000)) { bad(['the third conversion never ended: ' + J(await row())]); return; }
      const r3 = await row(), bigs = sends.filter(s => s.path === 'data/memes/big/big-00.bin').length;
      if (r3.state !== 'done' || tries.big !== 2 || bigs !== 2 || sends[sends.length - 1].path !== 'data/memes/net.bin') out.push('a 503 once: ' + J({ state: r3.state, msg: r3.msg, tries, bigs }));
      if (await ss('dnConv().open()') !== 0) out.push('worker pools left open after it: ' + await ss('dnConv().open()'));
      await up.unroute(onBig);
      await up.route(onPage, rt => rt.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"busy"}' }));
      await ss(`(UP.replace = false, upClear(), 0)`);
      if (!await give('#stuFolder', DS)) { bad(out.concat('no row the fourth time')); return; }
      await press('up:run');
      if (!await until(`(r => r && r.state === 'work' && /page-00\\.bin again in \\d+ s/.test(r.msg))(${ROW})`, 120000)) out.push('no wait to try again said: ' + J(await row()));
      const t0 = Date.now();
      if (!await press('up:dnstop')) out.push('no Cancel button while it waits');
      const ended = await until(`!UP.busy`, 10000), ms = Date.now() - t0, c = await row();
      if (!ended || ms > 3000) out.push(`Cancel during a wait to try again took ${ms} ms`);
      if (c.state !== 'failed' || !/^Cancelled\. data\/memes\/ now holds its new tables and a pack without pictures/.test(c.msg)) out.push('cancelled while waiting: ' + J(c));
      if (await ss('dnConv().open()') !== 0) out.push('worker pools left open after Cancel: ' + await ss('dnConv().open()'));
      await up.unroute(onPage);
      bad(out);
    });
  } finally {
    bad(perr, 'the page');
    await ctx.close();
    if (RL && RL.proc.exitCode === null) RL.proc.kill();
  }
});
