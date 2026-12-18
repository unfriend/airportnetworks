// --datanet only the studio's data networks shared (dnetRound, slice N2, also in the main run after Small World: a relay of
// its own with --scenes on the datanet test scene; three pages at a studio circle, one given another pack: a selection
// reaches the second, the third ignores it and says the network changed; sync own stays on the first);
import path from 'path';
import fs from 'fs';
import os from 'os';
import { FORMAT, browser, check, def, errors, fromRoot, ready, relayOff, relayOn, root, until } from './head.mjs';
// ---- data networks shared (dnetRound; --datanet runs only it, also in the main run after Small World; docs/agents/studio.md
// "Data networks", slice N2): a relay of its own with --scenes on a copy of the datanet test scene alone, a studio circle at
// the room's origin, three pages following it: A and B, and C whose net.bin the test answers with another pack (the test
// scene's small tables packed by NETK in Node), so its fingerprint is another. A selects a node: B has the same selection
// (wr.<id>: A's pack's fingerprint, the node, the moment), drawn and its card shown; C keeps it but draws none, its card
// saying the network changed; the relay holds it in the station's state only. A clear on B reaches A, and C's card goes
// too. A fourth page, D, joining after A's next selection sees it at once. Sync own on A: the key gone from the room, A
// keeps its selection, B shows none; A's next selection stays on A, B's own on B; a selection A holds for the room while
// each person's own is never sent; shared again, what A shows reaches B and C ignores it again. The look (networks-73). Outside
// editing (V2, networks-75): B with editing off carries the network, changes its view and moves its card to a shared place,
// each reaching A and C; Back on A reaches B; a view made editing's only refuses B's change; the card of your own stays on
// its device (in no state, not in the room)
async function dnetRound() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-datanet-'));
  fs.cpSync(path.join(root, 'tools', 'studio', 'test', 'scenes', 'datanet'), path.join(tmp, 'datanet'), { recursive: true });
  const { NETK } = await import(fromRoot('tools/nets/netk.mjs'));
  const small = f => fs.readFileSync(path.join(root, 'tools', 'studio', 'test', 'scenes', 'datanet', 'originals', 'small', f), 'utf8');
  const alt = Buffer.from(NETK.pack(NETK.tables({ nodes: small('nodes.tsv'), edges: small('edges.tsv'), config: small('config.json') }), { pics: false }));
  const pages = [];
  let R = null;
  const sopen = async (url, name, other) => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
    await ctx.addInitScript(n => { try { localStorage.setItem('collabName', n); } catch (e) { /* storage blocked */ } }, name);
    if (other) await ctx.route('**/scenes/datanet/net/net.bin*', r => r.fulfill({ status: 200, contentType: 'application/octet-stream', body: alt }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('datanet round: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|WebSocket connection/.test(m.text())) errors.push('datanet round: ' + m.text()); });
    await p.goto(url, { timeout: 90000 });
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(p);
    return p;
  };
  const sp = (p, s) => p.evaluate(s => HOST.cur.peek(s), s);
  const sUntil = (p, s, ms) => until(p, s => { try { return !!HOST.cur.peek(s); } catch (e) { return false; } }, s, ms || 10000);
  const ID = 'dnet01', S = p => sp(p, `(() => { const s = STUDIO.dnet('${ID}'); return s && { state: s.state, fp: s.fp, n: s.n, sel: s.sel, card: s.card, lit: s.stats ? s.stats.lit : -1, own: s.own, room: s.room, sync: s.rec.sync || '' }; })()`);
  const press = (p, i) => sp(p, `dnetPress({ id: '${ID}', i: ${i}, part: 'node', dist: 1, point: new THREE.Vector3() }, null, false)`);
  const roomX = async (rc, sid) => { const keys = (await (await fetch(`http://127.0.0.1:${R.port}/api/rooms/${rc}`)).json()).keys; return { x: keys['st.' + sid + '.x'] && keys['st.' + sid + '.x'].v, keys: Object.keys(keys) }; };
  try {
    R = await relayOn(['--static', '.', '--scenes', tmp, '--scenes-readonly', '--quiet'], {});
    const sb = `http://127.0.0.1:${R.port}/`;
    const A = await sopen(sb + 'index.html#stories', 'Pia');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code), fmt = await A.evaluate(() => HOST.collab.format);
    const sid = await A.evaluate(() => HOST.collab.add('studio', { x: 0, z: 0, yaw: 0 }));
    await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
    const B = await sopen(sb + 'index.html#s=' + rc, 'Bo'), C = await sopen(sb + 'index.html#s=' + rc, 'Cy', true);
    for (const p of [B, C]) await until(p, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.stations().length === 1, rc, 20000);
    for (const p of [A, B, C]) { await p.evaluate(id => HOST.collab.follow(id), sid); await ready(p, 'studio', 90000); }
    const loaded = [];
    for (const p of [A, B, C]) loaded.push(await sUntil(p, `STU.scene === 'datanet' && STUDIO.ready() && atStation() && STUDIO.dnet('${ID}') && STUDIO.dnet('${ID}').state === 'ready'`, 90000));
    const [a0, b0, c0] = await Promise.all([A, B, C].map(S));
    // (the pages' FORMAT: shared.js's own, networks-67 or later, the data network's record with its kinds and layers; not a
    // number written here, which went red at every later bump)
    check(`datanet: three pages follow a studio circle with the datanet scene (FORMAT ${FORMAT}, networks-67 or later); A and B read the same pack, C another (its fingerprint another)`,
      fmt === FORMAT && +FORMAT.split('-')[1] >= 67 && loaded.every(Boolean) && a0 && b0 && c0 && a0.fp === b0.fp && /^[0-9a-f]{16}$/.test(a0.fp) && c0.fp !== a0.fp && a0.n === 2000 && c0.n === 300, JSON.stringify({ fmt, loaded, a0, b0, c0 }));
    const FP = a0 && a0.fp;
    // ---- A selects: B the same, drawn, its card; C keeps it, draws none, its card says the network changed
    const pa = await press(A, 5);
    const seenB = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.join() === '5' && s.card && s.stats.lit > 0; })()`, 10000);
    const seenC = await sUntil(C, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.join() === '5' && s.card; })()`, 10000);
    const [a1, b1, c1] = await Promise.all([A, B, C].map(S));
    const cSaid = await sp(C, `(() => { const B = []; dnetBlocks(STU.items.get('${ID}'), B, true, true); return B.filter(b => b.p).map(b => b.p).join(' | '); })()`);
    check('datanet: A selects node 5: B has the same selection (A\'s pack\'s fingerprint, the node, the moment), drawn, its card shown',
      pa === true && seenB && a1.sel && b1.sel && a1.sel.fp === FP && JSON.stringify(b1.sel) === JSON.stringify(a1.sel) && a1.room && b1.room && b1.lit > 0, JSON.stringify({ pa, seenB, a1, b1 }));
    check('datanet: C, whose pack is another, keeps the room\'s selection but draws none, its card saying the network changed',
      seenC && c1.sel && c1.sel.fp === FP && c1.lit === 0 && c1.card && /the network changed/.test(cSaid), JSON.stringify({ seenC, c1, cSaid: cSaid.slice(0, 160) }));
    const r1 = await roomX(rc, sid), w1 = r1.x && r1.x['wr.' + ID];
    check('datanet: the room holds the selection only in the station\'s state (wr.dnet01: fp, n, at), the record beside it',
      !!w1 && w1.fp === FP && JSON.stringify(w1.n) === '[5]' && Object.keys(w1).sort().join() === 'at,fp,n' && !!r1.x['w.' + ID] && !r1.keys.some(k => /wr\.|dnet/.test(k)), JSON.stringify({ w1, keys: r1.keys }));
    // ---- a clear on B (its card's Clear) reaches A
    await sp(B, `(act('dnClear', '${ID}'), 0)`);
    const clearA = await sUntil(A, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.length === 0 && !s.card; })()`, 10000);
    // (C, whose pack is another: the clear reaches it too, its card gone, not left saying the network changed)
    const clearC = await sUntil(C, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.length === 0 && !s.card; })()`, 10000);
    check('datanet: a clear on B reaches A (its card gone, the room\'s selection an empty list), and C (its card, of another pack, gone too)', clearA && clearC, JSON.stringify({ A: await S(A), C: await S(C) }));
    // ---- a late joiner: D follows the circle after A selects node 7, and sees it at once (its card)
    await press(A, 7);
    await sUntil(B, `STUDIO.dnet('${ID}').sel && STUDIO.dnet('${ID}').sel.n.join() === '7'`, 10000);
    const D = await sopen(sb + 'index.html#s=' + rc, 'Di');
    await until(D, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.stations().length === 1, rc, 20000);
    await D.evaluate(id => HOST.collab.follow(id), sid); await ready(D, 'studio', 90000);
    const lateD = await sUntil(D, `STU.scene === 'datanet' && STUDIO.ready() && (() => { const s = STUDIO.dnet('${ID}'); return s && s.state === 'ready' && s.sel && s.sel.n.join() === '7' && s.card && s.stats.lit > 0; })()`, 90000);
    check('datanet: a fourth page joining after A selected node 7 sees it at once (drawn, its card)', lateD, JSON.stringify(await S(D)));
    await D.context().close().catch(() => {});
    // ---- sync own on A: the key gone, A keeps what it had, B shows none; A's next selection stays on A
    await sp(A, `(change(() => ITEM_ACT.dnSync(STU.items.get('${ID}'), 'own')), 0)`);
    const ownB = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return s.rec.sync === 'own' && !s.sel && !s.card; })()`, 10000);
    await press(A, 9);
    await Promise.all([A, B, C].map(p => p.waitForTimeout(1500)));
    const [a2, b2] = await Promise.all([A, B].map(S)), r2 = await roomX(rc, sid);
    check('datanet: sync own on A: the room\'s key gone, B shows no selection; A keeps its own (node 7, then 9), never sent',
      ownB && a2.own && a2.sel && a2.sel.n.join() === '9' && !a2.room && !b2.sel && !b2.card && b2.sync === 'own' && r2.x && !('wr.' + ID in r2.x), JSON.stringify({ ownB, a2, b2, x: r2.x && Object.keys(r2.x) }));
    // ---- each person's own: B's press stays on B; a selection A holds for the room meanwhile (as a late echo would leave
    // it) is never sent (roomState leaves it out)
    await press(B, 13);
    const heldA = await sp(A, `(STU.wr.set('${ID}', { fp: '${FP}', n: [3], at: 1 }), dirty(), 'wr.${ID}' in roomState())`);
    await Promise.all([A, B].map(p => p.waitForTimeout(1500)));
    const [a2b, b2b] = await Promise.all([A, B].map(S)), r2b = await roomX(rc, sid);
    await sp(A, `(STU.wr.delete('${ID}'), 0)`);
    check('datanet: each person\'s own: B\'s press (node 13) stays on B, A keeps node 9; a selection A holds for the room meanwhile is never sent (not in its state, not in the room)',
      b2b.own && b2b.sel && b2b.sel.n.join() === '13' && !b2b.room && a2b.sel && a2b.sel.n.join() === '9' && heldA === false && r2b.x && !('wr.' + ID in r2b.x), JSON.stringify({ heldA, a2b, b2b, x: r2b.x && Object.keys(r2b.x) }));
    // ---- everyone here again: what A shows (node 9) becomes the circle's, never the room's old one (node 7); A's next
    // selection reaches B; C ignores it again
    await sp(A, `(change(() => ITEM_ACT.dnSync(STU.items.get('${ID}'), 'all')), 0)`);
    const back = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return !s.rec.sync && s.sel && s.sel.n.join() === '9' && s.card; })()`, 10000);
    await Promise.all([A, B].map(p => p.waitForTimeout(800)));
    const [a3, b3] = await Promise.all([A, B].map(S));
    await press(A, 11);
    const seenB3 = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.join() === '11' && s.card; })()`, 10000);
    const seenC3 = await sUntil(C, `(() => { const s = STUDIO.dnet('${ID}'); return s.sel && s.sel.n.join() === '11' && s.card && s.stats.lit === 0; })()`, 10000);
    check('datanet: everyone here again: what A showed (node 9) is the circle\'s on B, not the room\'s old node 7; A\'s next selection (node 11) reaches B; C ignores it again',
      back && a3.sel && a3.sel.n.join() === '9' && a3.room && !a3.own && b3.sel && b3.sel.n.join() === '9' && seenB3 && seenC3, JSON.stringify({ back, a3, b3, seenB3, seenC3 }));
    // ---- the look (NA, networks-73): node size x1.5 and links 2 px on A reach B and C, each drawing it in place (the same
    // network, not made again: a mark put on it before is still there), links thick; x1 again reaches them too
    const LK = p => sp(p, `(() => { const s = STUDIO.dnet('${ID}'), net = STU.items.get('${ID}').dn.net; return s && s.look && { nodeK: s.rec.nodeK || 1, linkW: s.rec.linkW || 1, node: s.look.node, w: s.look.linkW, thick: s.look.thick > 0, same: !!net && net.__na === 1 }; })()`);
    for (const p of [B, C]) await sp(p, `(STU.items.get('${ID}').dn.net.__na = 1, 0)`);
    const [bl0, cl0] = await Promise.all([B, C].map(LK));
    await sp(A, `(change(() => { const it = STU.items.get('${ID}'); ITEM_ACT.dnLk(it, 'nodeK:1'); ITEM_ACT.dnLk(it, 'linkW:1'); }), 0)`);
    const lkB = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return s.rec.nodeK === 1.5 && s.rec.linkW === 2 && s.look && s.look.node === 1.5 && s.look.linkW === 2 && s.look.thick > 0; })()`, 10000);
    const lkC = await sUntil(C, `(() => { const s = STUDIO.dnet('${ID}'); return s.rec.nodeK === 1.5 && s.rec.linkW === 2 && s.look && s.look.node === 1.5 && s.look.thick > 0; })()`, 10000);
    const [bl1, cl1] = await Promise.all([B, C].map(LK));
    await sp(A, `(change(() => { const it = STU.items.get('${ID}'); ITEM_ACT.dnLk(it, 'nodeK:0'); ITEM_ACT.dnLk(it, 'linkW:0'); }), 0)`);
    const lkB2 = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return !('nodeK' in s.rec) && !('linkW' in s.rec) && s.look && s.look.node === 1 && s.look.linkW === 1 && !s.look.thick; })()`, 10000);
    check('datanet: the look (networks-73): node size and link thickness set on A reach B and C, drawn in place (the same network, links thick), and x1 again reaches B',
      lkB && lkC && lkB2 && bl0 && bl1 && cl0 && cl1 && !bl0.thick && bl1.same && cl1.same && bl1.thick && cl1.thick, JSON.stringify({ lkB, lkC, lkB2, bl0, bl1, cl0, cl1 }));
    // ---- outside editing (V2, networks-75): B with editing off (as a visitor's page) carries the network, changes its view
    // and moves its card to a shared place, each reaching A and C (C's pack another: the record's the same); Back on A
    // reaches B; with the view editing's only (A, an editor's), B's change refused; the card of your own (the node each
    // device pressed last) stays on its device: B's press of node 17 is the room's selection on A, A's own still node 11,
    // and no own card in any state or the room
    await sp(B, `(setEdit(false), 0)`);
    const RC = p => sp(p, `(() => { const s = STUDIO.dnet('${ID}'); return { p: s.rec.p, look: s.rec.look || '', card: s.rec.card || null, pose: s.cardPose, view: s.rec.view || '', own: NETV.own() }; })()`);
    const gB = await sp(B, `STUDIO.dnet('${ID}').gates`), v0 = await RC(A);
    const cv = await sp(B, `(() => { const it = STU.items.get('${ID}'); if (!visitMove(it)) return null; it.holder.position.x += 0.4; wkTouch(it.holder); carryWrite(it, true); return it.rec.p; })()`);
    const carA = await sUntil(A, `JSON.stringify(STU.items.get('${ID}').rec.p) === ${JSON.stringify(JSON.stringify(cv || 0))}`, 10000);
    const carC = await sUntil(C, `JSON.stringify(STU.items.get('${ID}').rec.p) === ${JSON.stringify(JSON.stringify(cv || 0))}`, 10000);
    const look1 = v0.look === 'discs' ? 'glow' : 'discs';
    await sp(B, `(itemAct('dnLook', '${look1}', '${ID}'), 0)`);
    const lookA = await sUntil(A, `STU.items.get('${ID}').rec.look === '${look1}'`, 10000), lookC = await sUntil(C, `STU.items.get('${ID}').rec.look === '${look1}'`, 10000);
    check('datanet: outside editing (V2, networks-75): B with editing off may move and change the view (anyone by default); its carry (the record\'s place) and its view change reach A and C',
      gB && gB.grab && gB.view && !gB.edit && !!cv && Math.abs(cv[0] - v0.p[0] - 0.4) < 1e-6 && carA && carC && lookA && lookC, JSON.stringify({ gB, p0: v0.p, cv, carA, carC, look1, lookA, lookC }));
    // the card: B's hand grips it, lifts it 0.2 m and lets go (the viewer's own grip, as a headset's); Back on A
    await sUntil(B, `STUDIO.dnet('${ID}').card`, 10000);
    const cm = await sp(B, `(() => { const it = STU.items.get('${ID}'), D = it.dn; GL.world.updateMatrixWorld(true); D.card.updateMatrixWorld(true);
      const M = D.card.matrixWorld.clone(), off = D.cardGrip(M); if (!off) return null; const d0 = STUDIO.dnet('${ID}').cardDraws;
      D.cardCarry(new THREE.Matrix4().makeTranslation(0, 0.2, 0).multiply(M), off); const held = it.rec.card && it.rec.card.h; D.cardLetGo();
      return { card: it.rec.card, held, draws: STUDIO.dnet('${ID}').cardDraws - d0 }; })()`);
    const cardQ = cm && cm.card ? JSON.stringify(JSON.stringify({ p: cm.card.p, q: cm.card.q })) : '0';
    const cardA = await sUntil(A, `(() => { const s = STUDIO.dnet('${ID}'); return !!s.rec.card && !s.rec.card.h && JSON.stringify({ p: s.rec.card.p, q: s.rec.card.q }) === ${cardQ} && !!s.cardPose && JSON.stringify(s.cardPose.p) === JSON.stringify(s.rec.card.p); })()`, 10000);
    const cardC = await sUntil(C, `(() => { const s = STUDIO.dnet('${ID}'); return !!s.rec.card && JSON.stringify({ p: s.rec.card.p, q: s.rec.card.q }) === ${cardQ}; })()`, 10000);
    const [ca, cc] = await Promise.all([A, C].map(RC));
    check('datanet: outside editing (V2): B\'s hand carries the card 0.2 m up to a shared place (h: 1 while held, ts, no h once let go, never drawn again); the place reaches A (drawn there) and C',
      !!cm && cm.held === 1 && cm.card && !('h' in cm.card) && cm.card.ts > 0 && cm.draws === 0 && cardA && cardC, JSON.stringify({ cm, ca: [ca.card, ca.pose], cc: cc.card }));
    await sp(A, `(act('dnBack', '${ID}'), 0)`);
    const backB = await sUntil(B, `(() => { const s = STUDIO.dnet('${ID}'); return !('card' in s.rec) && !s.cardPose; })()`, 10000);
    // the view editing's only (A, an editor's change): B's change refused, B may still move it
    await sp(A, `(change(() => setRec('${ID}', { view: 'edit' })), 0)`);
    const vB = await sUntil(B, `STUDIO.dnet('${ID}').rec.view === 'edit' && !STUDIO.dnet('${ID}').gates.view`, 10000);
    await sp(B, `(itemAct('dnLook', '${v0.look || 'pictures'}', '${ID}'), 0)`);
    await B.waitForTimeout(600);
    const [vb, va] = await Promise.all([B, A].map(RC)), gB2 = await sp(B, `STUDIO.dnet('${ID}').gates`);
    check('datanet: outside editing (V2): Back on A reaches B (the card beside the network again); the view made editing\'s only on A refuses B\'s change (B may still move it)',
      backB && vB && vb.look === look1 && va.look === look1 && gB2.grab && !gB2.view, JSON.stringify({ backB, vB, vb: vb.look, va: va.look, gB2 }));
    // the card of your own: B presses node 17 (the room's selection, A's too); each device's own its own, in no state
    await press(B, 17);
    const sel17 = await sUntil(A, `STUDIO.dnet('${ID}').sel && STUDIO.dnet('${ID}').sel.n.join() === '17'`, 10000);
    const [oa, ob, oc] = await Promise.all([A, B, C].map(p => sp(p, `(() => { const o = NETV.own(); return { own: o && { id: o.id, i: o.i }, state: /"own"|netcard/.test(JSON.stringify(HOST.cur.collab.state())) }; })()`)));
    const r9 = await roomX(rc, sid), roomOwn = /netcard|"own"/.test(JSON.stringify(r9.x || {}));
    check('datanet: the card of your own (V2): B\'s press of node 17 is the room\'s selection on A, B\'s own node 17, A\'s own still its own last (node 11), C none; never in a state or the room',
      sel17 && ob.own && ob.own.i === 17 && oa.own && oa.own.i === 11 && !oc.own && !oa.state && !ob.state && !roomOwn, JSON.stringify({ sel17, oa, ob, oc, roomOwn }));
    // (the room as it was: the view anyone's, its look, the network's place)
    await sp(A, `(change(() => setRec('${ID}', { view: undefined, look: ${JSON.stringify(v0.look || undefined) || 'undefined'}, p: ${JSON.stringify(v0.p)} })), 0)`);
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(R);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
// ------------------------------ the studio's data networks shared (a relay of its own, with --scenes) --
def('dnetRound', { flag: 'datanet', about: 'only the studio\'s data networks shared: dnetRound, a relay of its own with --scenes (main)', main: true, stories: false }, () => dnetRound());
