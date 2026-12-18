// The room test's round codeRound (--code): what it checks, docs/agents/testing.md ("Shared rooms").
import { check, def, open, ready, until } from './head.mjs';
import { FLOOR, LOCAL, SHARED, frames, xrInstall } from './kit.mjs';
// ---- a room by its code from a headset's menu (the owner, 30 October 2026: "Joining a room with code not possible in
// ar/vr?"; --code runs only this, a minute): a pretend headset in no room opens the menu's Join with a code, types the
// room's three letters on its keypad (Join greyed until then, Delete taking one back) and joins; in the room the menu's
// Another room opens the keypad again, the room's own code greyed, and a code with no room behind it says so
async function codeRound() {
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  const H = await open('#airports', { width: 320, height: 200 });
  await ready(H, 'airports');
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] });
  await H.evaluate(() => { window.__xr.begin(); HOST.collab.panelOpen(true); });
  await frames(H, 300);
  // a press on the menu (a region's own function, as a ray or a fingertip gives it), then a frame so it draws again
  const tap = id => H.evaluate(async id => { const X = window.__xr, r = HOST.collab.menuFind(id), ok = !!(r && r.fn); if (ok) r.fn();
    for (let k = 0; k < 2; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } return ok; }, id);
  const has = id => H.evaluate(id => { const r = HOST.collab.menuFind(id); return r ? !!r.fn : null; }, id);
  const page = await tap('codepage'), join0 = await has('code:join');
  let typed = true;
  for (const ch of rc) typed = (await tap('key:' + ch)) && typed;
  const typo = await tap('key:Q'), del = await tap('code:del');   // (a fourth letter refused; Delete takes the third back)
  for (const ch of rc.slice(2)) typed = (await tap('key:' + ch)) && typed;
  const ready3 = await has('code:join'), joined = (await tap('code:join')) && await until(H, c => HOST.collab.code === c && HOST.collab.status === 'open', rc, 10000);
  check('a headset in no room joins one by its code: the menu\'s Join with a code, its keypad (Join greyed until three letters, a fourth refused, Delete), then Join',
    page && join0 === null && typed && !typo && del && ready3 === true && joined, JSON.stringify({ page, join0, typed, typo, del, ready3, joined, code: await H.evaluate(() => [HOST.collab.code, HOST.collab.status]) }));
  // in the room: Another room opens the keypad again; its own code greyed; a code with no room says so
  await frames(H, 300);
  const again = await tap('codepage');
  for (const ch of rc) await tap('key:' + ch);
  const same = await has('code:join');
  for (let k = 0; k < 3; k++) await tap('code:del');
  const bad = rc === 'QQZ' ? 'QQY' : 'QQZ';
  for (const ch of bad) await tap('key:' + ch);
  await tap('code:join');
  const out = await until(H, () => !HOST.collab.joined && /no room/i.test(HOST.collab.internals().note), null, 8000);
  check('in a room the menu\'s Another room opens the keypad (the room\'s own code greyed), and a code with no room behind it says so',
    again && same === null && out, JSON.stringify({ again, same, out, note: await H.evaluate(() => HOST.collab.internals().note) }));
  await H.evaluate(() => window.__xr.end());
  await H.context().close(); await A.context().close();
}
// ------------------------------------------- a room by its code, from a headset's menu --
def('codeRound', { flag: 'code', about: 'only a room joined by its code from a headset\'s menu: codeRound (main)', main: true, stories: false }, () => codeRound());
