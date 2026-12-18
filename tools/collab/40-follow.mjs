// The room test's round followOnly (--follow): what it checks, docs/agents/testing.md ("Shared rooms").
import fs from 'fs';
import { base, browser, check, def, errors, open, ready, shots, sleep, stationOf, until } from './head.mjs';
import { OTHER_STORY, PICK_STORY } from './stories.mjs';
import { personFollow } from './kit.mjs';
// --follow: only following a person, in a room of its own with the two stations it needs (and --shots its pictures); first, a
// page following a circle while its first story still loads (this round only, not the main run)
async function followOnly() {
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const c = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => { k.forEach((s, i) => HOST.collab.add(s, { x: i ? 1.2 : -1.2, z: -1.2, yaw: 0 })); }, [PICK_STORY, OTHER_STORY]);
  await until(A, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  // a page that follows a circle while its first story still loads (the boot's own story under a room's address naming
  // none; its main.js held back here until the follow is made, so the order is sure): that start is no one's pick and keeps
  // the station; the circle's story, waiting behind it (HOST.queued), runs next at the station (shared.js starting; until 8
  // December 2026 the page dropped the station there and ended in the circle's story without the circle: --smallworld's and
  // --datanet's late page). Checked by the outcome, not by which log line said why
  {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), E = await ctx.newPage();
    E.on('pageerror', e => errors.push(e.stack || e.message));
    E.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    let held = '', go = null;
    const gate = new Promise(r => { go = r; }), cap = setTimeout(() => go(), 60000);
    await E.route(/\/packages\/[^/]+\/main\.js/, async r => {
      const k = (/\/packages\/([^/]+)\/main\.js/.exec(r.request().url()) || [])[1];
      if (!held && k !== OTHER_STORY) { held = k; await gate; }
      await r.continue().catch(() => {});
    });
    try {
      await E.goto(base() + 'index.html#s=' + c, { timeout: 90000 });
      await E.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
      const listed = await until(E, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 30000);
      const sid = await stationOf(E, OTHER_STORY);
      await E.evaluate(i => HOST.collab.follow(i), sid);
      const queued = await until(E, k => HOST.queued === k, OTHER_STORY, 10000), mid = await E.evaluate(() => [!!HOST.busy, HOST.curKey || '']);
      go();
      const ok = await until(E, ([i, k]) => HOST.collab.following() === i && HOST.curKey === k && !HOST.busy, [sid, OTHER_STORY], 90000) && await ready(E, OTHER_STORY, 60000);
      await sleep(2000);
      const f = await E.evaluate(() => [HOST.collab.following(), HOST.curKey, (window.__collabLog || []).filter(e => /story/.test(e.ev) && e.story).map(e => e.ev + ': ' + e.story)]);
      check('a page that follows a circle while its first story still loads stays at the circle: the circle\'s story runs next at its station (that first story\'s start is no one\'s pick)',
        listed && !!held && queued && mid[0] && !mid[1] && ok && f[0] === sid && f[1] === OTHER_STORY && !f[2].some(x => /^own story/.test(x)), JSON.stringify({ listed, held, queued, mid, ok, f }));
    } finally { clearTimeout(cap); go(); await ctx.close().catch(() => {}); }
  }
  if (shots) fs.mkdirSync(shots, { recursive: true });
  await personFollow(c, shots);
}
def('followOnly', { flag: 'follow', about: 'only following a person: personFollow, in a room of its own (main); first, a page that follows a circle while its first story still loads (not in the main run)', main: false, stories: false }, () => followOnly());
