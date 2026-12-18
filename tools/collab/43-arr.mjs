// --arr only a story's copy on the relay (arrRound, v170, not in the main run: a relay of its own with --scenes on a
// temporary folder; tools/engine/SPEC.md): developer mode's Copy to relay on a story's bar makes <key>-copy and opens the
// editor, a chapter's length changed in it reaches the story, Save writes layout.json { studio: 1, story }, a reload
// with &arr= reads it back, a missing copy says Copy not found; two pages following a station: the copy opened there
// (st.<id>.arr) is played on both and never in collab.state(), a save there reaches the other, Own story ends it for both.
import path from 'path';
import fs from 'fs';
import os from 'os';
import { browser, check, def, errors, relayOff, relayOn, roomInfo2, until } from './head.mjs';

// ---- a story's copy on the relay (v170, HOST.arrange in index.html, tools/engine/SPEC.md): the bar's Copy to relay, the
// editor, Save, &arr= read back, a missing copy, and a station running a copy (st.<id>.arr) on two pages
const ARR_KEY = 'qubits';
// a story without arrange (before its engine has one): a stand-in from its own CH, NARRATION_SYNC and TR, keeping what it is
// given (_S.A) and counting the calls (_S.n)
const ARR_STANDIN = `(() => {
  const cur = HOST.cur, P = e => cur.peek(e);
  if (cur.arrange && !cur.arrange._S) { const ar = cur.arrange, S = { A: ar.get(), n: 0 }; cur.arrange = { model: () => ar.model(), apply(A, n) { S.n++; S.A = A; return ar.apply(A, n); }, get: () => ar.get(), _S: S }; return 'real'; }
  const CHs = P('CH.map(c => ({ key: c.key, name: c.name, a: c.a, b: c.b }))'), sets = P('SET_ORDER.slice()');
  const M = { v: 1, key: HOST.curKey, len: CHs[CHs.length - 1].b, chapters: CHs, sync: P('NARRATION_SYNC.map(p => p.slice())'), narration: null,
    tracks: P('Object.entries(TR).map(([n, ks]) => ({ n, ks: ks.map(k => [k[0], k[1]]) }))').map(({ n, ks }) => ({ id: 'p:' + n, name: n, set: sets.find(k => n.startsWith(k)) || '',
      kind: sets.some(k => n === k + '_a') ? 'show' : 'param', keys: ks.map((k, i) => ({ i, t: k[0], v: k[1] })) })),
    camera: [], captions: CHs.map(c => ({ id: c.key + ':0', ch: c.key, i: 0, at: c.a + 2, text: 'In this map, 12 genes.', tokens: ['12'] })), labels: [], cues: [],
    sets: sets.map(k => ({ key: k, name: k })) };
  const S = { A: null, n: 0 };
  cur.arrange = { model: () => JSON.parse(JSON.stringify(M)), apply(A) { S.n++; S.A = A; return { dropped: [] }; }, get: () => S.A, _S: S };
  return 'stand-in';
})()`;
async function arrRound() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-arr-'));
  const R = await relayOn(['--static', '.', '--scenes', tmp, '--quiet'], {});
  const b = `http://127.0.0.1:${R.port}/`, pages = [];
  const aopen = async (hash, size) => {
    const ctx = await browser.newContext({ viewport: size || { width: 1280, height: 760 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('collabAskDefault', 'walk'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* none */ } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('arr round: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('arr round: ' + m.text()); });
    await p.goto(b + 'index.html' + hash, { timeout: 90000 });
    pages.push(p);
    return p;
  };
  const built = p => until(p, k => typeof HOST !== 'undefined' && HOST.curKey === k && !!HOST.cur && HOST.loading.built(), ARR_KEY, 90000);
  try {
    // developer mode: Copy to relay, the editor, a chapter's length, Save
    const A = await aopen('#' + ARR_KEY + '&dev=on');
    await built(A);
    const how = await A.evaluate(ARR_STANDIN);
    await A.evaluate(() => HOST.dev.close());
    const shown = await until(A, () => !!document.querySelector('#arrBar [data-arr="copy"]'), null, 20000);
    if (shown) await A.click('#arrBar [data-arr="copy"]');
    const opened = await until(A, () => !!HOST.arrange.state().editing, null, 20000);
    const name = await A.evaluate(() => HOST.arrange.state().editing), hash = await A.evaluate(() => location.hash);
    check(`arr: developer mode's Copy to relay makes ${ARR_KEY}-copy and opens it in the editor, the address saying &arr= and &edit (${how})`,
      shown && opened && name === ARR_KEY + '-copy' && hash === '#' + ARR_KEY + '&arr=' + name + '&edit', JSON.stringify({ shown, opened, name, hash }));
    await A.locator('#arrEd [data-k="ch"]').first().click();
    await A.locator('#arrEd input[data-ae="chlen"]').fill('41');
    await A.locator('#arrEd input[data-ae="chlen"]').press('Enter');
    const first = await A.evaluate(() => HOST.cur.peek('CH[0].key'));
    const given = await until(A, k => { const S = HOST.cur.arrange._S; return !!(S.A && S.A.chapters && S.A.chapters[k] && S.A.chapters[k].len === 41); }, first, 5000);
    await A.click('#arrEd [data-ae="save"]');
    const saved = await until(A, () => !HOST.arrange.state().dirty, null, 10000);
    let lay = null;
    try { lay = JSON.parse(fs.readFileSync(path.join(tmp, name, 'layout.json'), 'utf8')); } catch (e) { lay = null; }
    check('arr: a chapter\'s length set in the editor reaches the story, and Save writes layout.json { studio: 1, story } on the relay',
      given && saved && !!lay && lay.studio === 1 && lay.story && lay.story.key === ARR_KEY && lay.story.chapters[first].len === 41, JSON.stringify({ given, saved, lay }));
    // a reload with &arr= reads it back (no Copy to relay without developer mode); a missing copy says so
    const B = await aopen('#' + ARR_KEY + '&arr=' + name);
    await built(B);
    await B.evaluate(ARR_STANDIN);
    const back = await until(B, ([n, k]) => { const S = HOST.cur.arrange._S; return HOST.arrange.state().applied === n && !!(S.A && S.A.chapters && S.A.chapters[k]); }, [name, first], 20000);
    const barB = await B.evaluate(() => document.getElementById('arrBar').textContent);
    check('arr: a page opened with &arr=<name> reads the copy back and lays it over the story; its bar names the copy, no Copy to relay',
      back && /Copy: /.test(barB) && !/Copy to relay/.test(barB), JSON.stringify({ back, barB }));
    const C = await aopen('#' + ARR_KEY + '&arr=no-such-copy', { width: 900, height: 700 });
    await built(C);
    check('arr: a copy that is not there: the story plays as its own and the bar says Copy not found',
      await until(C, () => /Copy not found/.test(document.getElementById('arrBar').textContent), null, 20000), await C.evaluate(() => document.getElementById('arrBar').textContent));
    // a shared room: two pages following a station; the copy opened there is played on both
    await C.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(C, () => HOST.collab.status === 'open', null, 20000);
    const rc = await C.evaluate(() => HOST.collab.code), sid = await C.evaluate(k => HOST.collab.add(k, { x: 0, z: -2, yaw: 0 }), ARR_KEY);
    const D = await aopen('#s=' + rc, { width: 900, height: 700 });
    await until(D, i => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.status === 'open' && !!HOST.collab.station(i), sid, 30000);
    for (const p of [C, D]) await p.evaluate(i => HOST.collab.follow(i), sid);
    await built(C); await built(D);
    for (const p of [C, D]) await p.evaluate(ARR_STANDIN);
    await C.evaluate(([k, n]) => HOST.arrange.open(k, n), [ARR_KEY, name]);
    const both = (await Promise.all([C, D].map(p => until(p, n => HOST.arrange.state().applied === n && !!HOST.cur.arrange._S.A, name, 20000)))).every(Boolean);
    const key = (await roomInfo2(b, rc)).keys['st.' + sid + '.arr'], st = await D.evaluate(() => JSON.stringify(HOST.cur.collab.state ? HOST.cur.collab.state() : null));
    // (each page's station, the copy it lays over and any 'own story' in its log: red on v320 to v323, the page joined by #s=
    // left the station when its own first story, airports, started after the follow, and so never played the copy)
    const at = await Promise.all([C, D].map(p => p.evaluate(() => { const l = HOST.collab.live ? HOST.collab.live() : null; return { st: l ? l.id : '', applied: HOST.arrange.state().applied, own: (window.__collabLog || []).filter(e => e.ev === 'own story').map(e => e.story) }; })));
    check('arr: a copy opened at a station is the station\'s key st.<id>.arr { v, story, by, at } and both pages following it play it; it is not in collab.state()',
      both && !!key && key.v.v === name && key.v.story === ARR_KEY && !String(st).includes(name), JSON.stringify({ both, key, at }));
    const n0 = await D.evaluate(() => HOST.cur.arrange._S.n);
    await C.evaluate(async n => { const A = HOST.arrange.current().A; A.place = { [HOST.cur.peek('SET_ORDER[0]')]: [0, 0.2, 0, 0, 1] }; await HOST.arrange.save(n, A); }, name);
    const again = await until(D, n0 => HOST.cur.arrange._S.n > n0 && !!(HOST.cur.arrange._S.A && HOST.cur.arrange._S.A.place), n0, 20000);
    await D.evaluate(() => HOST.arrange.own());
    const own = (await Promise.all([C, D].map(p => until(p, () => HOST.cur.arrange._S.A === null && !HOST.arrange.state().applied, null, 20000)))).every(Boolean);
    check('arr: a save at the station reaches the other page; Own story there ends the copy for both', again && own, JSON.stringify({ again, own }));
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(R);
  }
}
def('arrRound', { flag: 'arr', about: 'only a story\'s copy on the relay: arrRound, a relay of its own with --scenes (not in the main run)', main: false, stories: false }, () => arrRound());
