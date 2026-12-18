// --token only the relay's password (tokenRound, not in the main run: a relay of its own with COLLAB_TOKEN; a page
// without it sees the dialog's field and nothing starts or is joined peer to peer; a wrong one refused; the right one
// starts the room and is kept; a second page joins by the link, which has no password; a pretend headset uses the menu's
// keypad page and joins; the password in no log, address, room key or relay line; Forget the password; with --shots
// token-*.png);
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { base, browser, check, def, errors, port, ready, root, shots, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, SHARED, frames, xrInstall } from './kit.mjs';

// ---- the relay's password (--token runs only this part; a relay of its own with COLLAB_TOKEN, a minute or two). A page
// without it sees the dialog's field, and nothing starts or is joined peer to peer or on the device meanwhile; a wrong one
// is refused with its note; the right one starts the room on the relay and is kept for the relay's origin; a page that has
// it joins by the link, which carries none; a pretend headset without it gets the menu's Relay password row and its keypad
// page (letters and digits, Delete, Use greyed while empty, a wrong one refused) and joins; the password is in no log, no
// address, no room key and none of the relay's lines or files; Forget the password asks for it again
async function tokenRound() {
  const PASS = 'networks' + Math.floor(1000 + Math.random() * 9000) + 'future';   // (made here: no password is kept in the repository)
  const logs = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-pass-'));
  const T = { proc: null, port: 0, out: '' };
  T.proc = spawn(process.execPath, ['relay/server.mjs', '--port', '0', '--host', '127.0.0.1', '--static', '.', '--logs', logs], { cwd: root, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: PASS } });
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('the relay with a password did not start: ' + T.out)), 10000);
    T.proc.stdout.on('data', d => { T.out += d; const m = /listening on http:\/\/[^:]+:(\d+)/.exec(T.out); if (m && !T.port) { T.port = +m[1]; clearTimeout(t); res(); } });
    T.proc.stderr.on('data', d => { T.out += d; });
  });
  const tb = `http://127.0.0.1:${T.port}/`, origin = `http://127.0.0.1:${T.port}`, pages = [];
  const topen = async (hash, o = {}) => {
    const ctx = await browser.newContext({ viewport: o.size || { width: 900, height: 700 } });
    if (o.token) await ctx.addInitScript(([k, t]) => { try { localStorage.setItem('relayTokens', JSON.stringify({ [k]: t })); } catch (e) { /* storage blocked */ } }, [origin, o.token]);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    page.on('console', m => { if (m.type() === 'error' && !/404|401|Failed to load resource|WebSocket connection/.test(m.text())) errors.push(m.text()); });
    await page.goto(tb + 'index.html' + hash, { timeout: 90000 });
    await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(page);
    return page;
  };
  const auth = p => p.evaluate(() => HOST.collab.auth());
  const kept = p => p.evaluate(o => { try { return (JSON.parse(localStorage.getItem('relayTokens') || '{}') || {})[o] || ''; } catch (e) { return ''; } }, origin);
  const peerish = p => p.evaluate(() => window.__collabLog.filter(e => /^(peer to peer|local room|hosting)/.test(e.ev)).map(e => e.ev));
  const shot = async (page, file) => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, file) }); } };
  try {
    // a page without the password: the relay serves it, and the dialog asks for its password; nothing starts meanwhile
    const A = await topen('#stories');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.dialog(true); });
    const need = await until(A, () => HOST.collab.auth().state === 'need', null, 10000);
    const field = await until(A, () => { const d = document.querySelector('#shared .sh-pass'); return !!d && !d.hidden && getComputedStyle(d).display !== 'none' && /needs its password/.test(d.textContent); }, null, 5000);
    await A.evaluate(() => HOST.collab.create());
    await sleep(2500);
    const a0 = await A.evaluate(() => ({ code: HOST.collab.code, via: HOST.collab.via, a: HOST.collab.auth(), relay: HOST.collab.relay }));
    await A.evaluate(() => HOST.collab.join('QQJ'));
    await sleep(2500);
    const j0 = await A.evaluate(() => ({ code: HOST.collab.code, via: HOST.collab.via, status: HOST.collab.status, local: HOST.collab.local }));
    await A.evaluate(() => HOST.collab.leave());
    const p0 = await peerish(A);
    await shot(A, 'token-1-field.png');
    check('password: a page without the relay\'s password sees the dialog\'s field (This relay needs its password); Start a room waits for it, a join by code waits for it on the relay, nothing peer to peer or on this device',
      need && field && !a0.code && a0.a.create && a0.relay === origin && j0.code === 'QQJ' && j0.via === 'relay' && j0.status === 'auth' && !j0.local && !p0.length,
      JSON.stringify({ need, field, a0, j0, p0, a: await auth(A) }));
    // a wrong one: refused, said so, nothing kept
    await A.fill('#shPass', 'wrong' + PASS.slice(5, 9));
    await A.click('[data-sh="pass"]');
    const wrong = await until(A, () => HOST.collab.auth().state === 'wrong' && /not this relay's password/.test(document.querySelector('#shared .sh-passnote').textContent), null, 8000);
    await shot(A, 'token-2-wrong.png');
    check('password: a wrong one is refused with "That is not this relay\'s password", and nothing is kept', wrong && !(await kept(A)) && !(await A.evaluate(() => HOST.collab.code)),
      JSON.stringify({ wrong, a: await auth(A), note: await A.evaluate(() => document.querySelector('#shared .sh-passnote').textContent) }));
    // the right one: the room waiting to start starts on the relay; the password kept for the relay's origin
    await A.fill('#shPass', PASS);
    await A.press('#shPass', 'Enter');
    const opened = await until(A, () => HOST.collab.status === 'open' && HOST.collab.via === 'relay' && !!HOST.collab.code, null, 15000);
    const rc = await A.evaluate(() => HOST.collab.code), aDone = await auth(A), aKept = await kept(A);
    // (the dialog redraws through changed(), 60 ms after the password is accepted: the room is open about 45 ms before the
    // field goes, so a read at once saw it still shown on a busy machine. Waited for, up to 5 s: a field left showing fails)
    const hidden = await until(A, () => document.querySelector('#shared .sh-pass').hidden, null, 5000);
    check('password: the right one is accepted, kept under the relay\'s origin (relayTokens), the field goes, and the room that waited starts on the relay',
      opened && aKept === PASS && !aDone.state && aDone.kept && hidden, JSON.stringify({ opened, rc, aDone, kept: aKept === PASS, hidden, st: await A.evaluate(() => [HOST.collab.status, HOST.collab.via]) }));
    // a second device that has it joins by the link, which carries no password
    const link = await A.evaluate(() => location.href.replace(/#.*$/, '') + HOST.collab.hash());
    const B = await topen(link.slice(link.indexOf('#')), { token: PASS });
    const bIn = await until(B, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.via === 'relay', rc, 20000);
    check('password: a second page that has it joins by the room\'s link; the link and the address carry no password', bIn && !link.includes(PASS) && link.includes('s=' + rc) &&
      !(await B.evaluate(() => location.href)).includes(PASS) && !(await A.evaluate(() => location.href)).includes(PASS), JSON.stringify({ bIn, link: link.replace(PASS, '<the password>') }));
    // a pretend headset without it: the menu's Relay password row, its keypad page, a wrong one refused, then the right one
    const H = await topen('#airports', { size: { width: 320, height: 200 } });
    await ready(H, 'airports');
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] });
    // (the menu kept open while the keys are typed: a tap here calls the row's own function, which does not count as use,
    // so the menu closed by itself 20 s after opening, and on a busy machine that came in the middle of the password)
    await H.evaluate(async () => { window.__xr.begin(); await HOST.collab.detect(); HOST.collab.menuIdle(600000); HOST.collab.panelOpen(true); HOST.collab.menuTab('circles'); });
    await frames(H, 300);
    const tap = id => H.evaluate(async id => { const X = window.__xr, r = HOST.collab.menuFind(id), ok = !!(r && r.fn); if (ok) r.fn();
      for (let k = 0; k < 2; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } return ok; }, id);
    const has = id => H.evaluate(id => { const r = HOST.collab.menuFind(id); return r ? !!r.fn : null; }, id);
    const hNeed = await until(H, () => HOST.collab.auth().state === 'need', null, 10000);
    const row = await has('pass'), page = await tap('pass'), use0 = await has('pass:use'), keys = await H.evaluate(() => HOST.collab.menuIds().filter(i => /^pk:/.test(i)).map(i => i.slice(3)).join(''));
    if (shots) { const u = await H.evaluate(() => HOST.collab.overlay().panel.ctx.canvas.toDataURL('image/png')); fs.writeFileSync(path.join(shots, 'token-3-keypad.png'), Buffer.from(u.split(',')[1], 'base64')); }
    let typed = true;
    for (const ch of 'nope1') typed = (await tap('pk:' + ch)) && typed;
    const use1 = await has('pass:use');
    await tap('pass:use');
    const hWrong = await until(H, () => HOST.collab.auth().state === 'wrong', null, 8000);
    await frames(H, 200);
    const stillPage = await has('pass:del');
    for (let k = 0; k < 5; k++) await tap('pass:del');
    const emptied = await has('pass:use');
    for (const ch of PASS + 'z') typed = (await tap('pk:' + ch)) && typed;
    const del = await tap('pass:del');
    await tap('pass:use');
    const hOk = await until(H, () => !HOST.collab.auth().state && HOST.collab.auth().kept, null, 10000);
    await frames(H, 200);
    const rowGone = await has('pass');
    await H.evaluate(c => HOST.collab.join(c), rc);
    const hIn = await until(H, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.via === 'relay', rc, 20000);
    check('password: a pretend headset without it gets the menu\'s Relay password row; its keypad page (26 letters and 10 digits, Use greyed while empty, Delete) refuses a wrong one and takes the right one; the row goes and it joins the room',
      hNeed && row === true && page && use0 === null && keys === 'abcdefghijklmnopqrstuvwxyz0123456789' && typed && use1 === true && hWrong && stillPage === true && emptied === null && del && hOk && rowGone === null && hIn && (await kept(H)) === PASS,
      JSON.stringify({ hNeed, row, page, use0, keys, typed, use1, hWrong, stillPage, emptied, del, hOk, rowGone, hIn, a: await auth(H) }));
    // nowhere else: the pages' logs and addresses, the room's keys, the relay's lines and its log files
    await frames(H, 11000);   // (a headset in a room sends its log to the relay every 10 s)
    const inLog = [];
    for (const p of [A, B, H]) if (await p.evaluate(t => JSON.stringify(window.__collabLog).includes(t) || location.href.includes(t) || JSON.stringify([...HOST.collab.internals().keys]).includes(t), PASS)) inLog.push(pages.indexOf(p));
    const room = await (await fetch(tb + 'api/rooms/' + rc, { headers: { Authorization: 'Bearer ' + PASS } })).text();
    const files = fs.readdirSync(logs).map(f => fs.readFileSync(path.join(logs, f), 'utf8')).join('\n');
    check('password: in no page\'s log (window.__collabLog), address or room key, not in the room the relay keeps, nor in the relay\'s lines or its log files',
      !inLog.length && room.includes(rc) && !room.includes(PASS) && !T.out.includes(PASS) && files.length > 0 && !files.includes(PASS) && /A password is needed/.test(T.out),
      JSON.stringify({ inLog, room: room.length, out: T.out.includes(PASS), files: files.length, inFiles: files.includes(PASS) }));
    // Forget the password (the dialog's relay part): asked for again
    await A.evaluate(() => { HOST.collab.leave(); HOST.collab.dialog(true); });
    const fb = await until(A, () => { const b = document.querySelector('[data-sh="forget"]'); return !!b && !b.hidden && !b.closest('[hidden]'); }, null, 5000);
    await A.click('[data-sh="forget"]');
    const forgot = await until(A, () => HOST.collab.auth().state === 'need' && !document.querySelector('#shared .sh-pass').hidden, null, 10000);
    check('password: Forget the password in the dialog\'s relay part takes it off this device, and the field asks for it again', fb && forgot && !(await kept(A)),
      JSON.stringify({ fb, forgot, a: await auth(A) }));
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    // ---- the relay a page offers (v115, HOME_RELAY: the main site on GitHub Pages offers the Coolify relay): a page whose
    // own server is no relay (the main test relay's /api turned away for it, as GitHub Pages has none), offered this
    // relay by the test hook. Without the password its rooms are not on the relay (here, with &peer=off, on this device);
    // a wrong one changes nothing; the right one makes it this device's relay (kept), and a room then starts there;
    // Forget the password, out of a room, gives the offer back. A pretend headset takes it through the menu's keypad
    const hopen = async (hash, o = {}) => {
      const ctx = await browser.newContext({ viewport: o.size || { width: 900, height: 700 } });
      await ctx.route(base() + 'api/**', r => r.abort());   // (the page's own server is no relay here)
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(e.stack || e.message));
      page.on('console', m => { if (m.type() === 'error' && !/404|401|Failed to load resource|ERR_FAILED|WebSocket connection/.test(m.text())) errors.push(m.text()); });
      await page.goto(base() + 'index.html' + hash, { timeout: 90000 });
      await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
      pages.push(page);
      return page;
    };
    const O = await hopen('#stories&peer=' + `127.0.0.1:${port}/peerjs`);   // (peer to peer through the test relay's introduction server, never the internet)
    const offered = await O.evaluate(async u => { await HOST.collab.detect(); const o = HOST.collab.homeRelay(u); HOST.collab.dialog(true); return o; }, tb);
    const box = () => O.evaluate(() => { const d = document.querySelector('#shared .sh-home'); return !!d && !d.hidden && getComputedStyle(d).display !== 'none' && !d.closest('[hidden]'); });
    for (const p of [A, B, H]) await p.context().close().catch(() => {});   // (three pages drawing in software slow the next one down)
    const shown0 = await until(O, () => { const d = document.querySelector('#shared .sh-home'); return !!d && !d.hidden; }, null, 15000);
    const said = await O.evaluate(() => [document.querySelector('#shared .sh-homewhat').textContent, document.querySelector('#shared .sh-status').textContent]);
    await O.evaluate(() => HOST.collab.create());
    const local = await until(O, () => !!HOST.collab.code && HOST.collab.via === 'peer' && HOST.collab.status === 'open', null, 20000);
    const o0 = await O.evaluate(() => ({ code: HOST.collab.code, via: HOST.collab.via, relay: HOST.collab.relay }));
    await O.evaluate(() => { HOST.collab.leave(); HOST.collab.dialog(true); });
    check('the relay a page offers: shown in the Shared dialog while no relay is in use (out of a room), saying rooms run peer to peer without it; a room started then is not on the relay',
      offered === tb.replace(/\/$/, '') && shown0 && await box() && /peer to peer/.test(said[0]) && /relay's password/.test(said[1]) && local && o0.via === 'peer' && !o0.relay,
      JSON.stringify({ offered, shown0, box: await box(), said, o0 }));
    await O.fill('#shHome', 'wrong' + PASS.slice(5, 9));
    await O.click('[data-sh="home"]');
    const oWrong = await until(O, () => HOST.collab.auth().home === 'wrong' && /not the relay's password/.test(document.querySelector('#shared .sh-homenote').textContent), null, 8000);
    const oStill = await O.evaluate(() => ({ relay: HOST.collab.relay, offer: HOST.collab.auth().offer }));
    check('the relay a page offers: a wrong password is refused and said so; the device keeps no password and no relay, and the offer stays',
      oWrong && !oStill.relay && !!oStill.offer && !(await kept(O)), JSON.stringify({ oWrong, oStill }));
    await O.fill('#shHome', PASS);
    await O.press('#shHome', 'Enter');
    const oOk = await until(O, o => HOST.collab.relay === o && !HOST.collab.auth().offer && document.querySelector('#shared .sh-home').hidden, origin, 10000);
    const oKept = await kept(O), oStored = await O.evaluate(() => localStorage.getItem('collabRelay'));
    await O.evaluate(() => HOST.collab.create());
    const oRoom = await until(O, () => HOST.collab.status === 'open' && HOST.collab.via === 'relay' && !!HOST.collab.code, null, 15000);
    check('the relay a page offers: the right password makes it this device\'s relay (kept, as one typed in, with its password), the offer goes, and a room then starts on it',
      oOk && oKept === PASS && oStored === origin && oRoom, JSON.stringify({ oOk, kept: oKept === PASS, oStored, oRoom, a: await auth(O) }));
    await O.evaluate(() => { HOST.collab.leave(); HOST.collab.dialog(true); });
    await O.click('[data-sh="forget"]');
    const oBack = await until(O, () => !HOST.collab.relay && !!HOST.collab.auth().offer && !document.querySelector('#shared .sh-home').hidden && document.querySelector('#shared .sh-pass').hidden, null, 8000);
    check('the relay a page offers: Forget the password, out of a room, takes the password and the relay off this device, and the offer is back',
      oBack && !(await kept(O)) && !(await O.evaluate(() => localStorage.getItem('collabRelay'))), JSON.stringify({ oBack, a: await auth(O), relay: await O.evaluate(() => HOST.collab.relay) }));
    // the studio asks the offered relay for its scenes (relayFind gives it, with no password yet); its 401 brings up This
    // relay needs its password (the offer's own box giving way to it), and the password given there makes it this device's
    const rf = await O.evaluate(() => HOST.collab.relayFind());
    await O.evaluate(b => { HOST.collab.relaySaw(b, 401, '', { error: 'missing or wrong token' }); HOST.collab.dialog(true); }, rf && rf.base);
    const asked = await until(O, () => !document.querySelector('#shared .sh-pass').hidden && document.querySelector('#shared .sh-home').hidden, null, 8000);
    await O.fill('#shPass', PASS);
    await O.click('[data-sh="pass"]');
    const viaPass = await until(O, o => HOST.collab.relay === o && !HOST.collab.auth().state, origin, 10000);
    check('the relay a page offers: the studio asks it for its scenes (relayFind gives it, no password yet); a 401 there brings up This relay needs its password in place of the offer, and the password given there makes it this device\'s relay',
      !!rf && rf.base === tb.replace(/\/$/, '') && !rf.token && asked && viaPass && (await kept(O)) === PASS, JSON.stringify({ rf, asked, viaPass, a: await auth(O) }));
    // a pretend headset: the menu's Circles tab offers it (Relay password), its keypad takes the password
    const G = await hopen('#airports&peer=off', { size: { width: 320, height: 200 } });
    await ready(G, 'airports');
    await xrInstall(G, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] });
    await G.evaluate(async u => { window.__xr.begin(); await HOST.collab.detect(); HOST.collab.homeRelay(u); HOST.collab.panelOpen(true); HOST.collab.menuTab('circles'); }, tb);
    await frames(G, 300);
    const gtap = id => G.evaluate(async id => { const X = window.__xr, r = HOST.collab.menuFind(id), ok = !!(r && r.fn); if (ok) r.fn();
      for (let k = 0; k < 2; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } return ok; }, id);
    const ghas = id => G.evaluate(id => { const r = HOST.collab.menuFind(id); return r ? !!r.fn : null; }, id);
    const gRow = await ghas('homepass'), gPage = await gtap('homepass'), gKeys = await ghas('pk:a');
    let gTyped = true;
    for (const ch of PASS) gTyped = (await gtap('pk:' + ch)) && gTyped;
    await gtap('pass:use');
    const gOk = await until(G, o => HOST.collab.relay === o && !HOST.collab.auth().offer, origin, 10000);
    await frames(G, 200);
    const gGone = await ghas('homepass');
    check('the relay a page offers: a pretend headset\'s menu (Circles) has a Relay password row for it; its keypad takes the password, and the headset uses the relay from then on (the row gone)',
      gRow === true && gPage && gKeys === true && gTyped && gOk && gGone === null && (await kept(G)) === PASS, JSON.stringify({ gRow, gPage, gKeys, gTyped, gOk, gGone, a: await auth(G) }));
    await G.evaluate(() => window.__xr.end()).catch(() => {});
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await new Promise(r => { T.proc.once('exit', r); T.proc.kill(); });
    fs.rmSync(logs, { recursive: true, force: true });
  }
}
def('tokenRound', { flag: 'token', about: 'only the relay\'s password: tokenRound, a relay of its own with COLLAB_TOKEN (not in the main run)', main: false, stories: false }, () => tokenRound());
