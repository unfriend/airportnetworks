// --studio-scenes only the studio's scenes as circles (scenesRound, also in the main run after the studio round: a relay of
// its own with --scenes on the test scenes, read only; the page's Add listing "Studio: <scene>" after the studio, adding
// one writing the station and its state with the scene, two at once, their titles, Studio here's rule);
import path from 'path';
import { browser, check, def, errors, relayOff, relayOn, roomInfo2, root, sleep, until } from './head.mjs';
// ---- studio scenes as circles (scenesRound; --studio-scenes runs only it, also in the main run after the studio round): a
// relay of its own with --scenes on the test scenes (read only). The page's Add lists, after the studio, one entry per
// scene ("Studio: <scene>"); adding one makes a studio station whose state names that scene, in one batch, for every page;
// two studio circles stand at once (and a third, plain); their titles in the dialog's rows are "Studio: <scene>"; Studio
// here adds the room's plain studio circle, then moves it, also once a scene is picked there (plain or not is how a circle
// was made, its record's sc, never its state); a scene circle moved keeps its sc
async function scenesRound() {
  const R = await relayOn(['--static', '.', '--scenes', path.join(root, 'tools', 'studio', 'test', 'scenes'), '--scenes-readonly', '--quiet'], {});
  const b = `http://127.0.0.1:${R.port}/`, pages = [];
  const sopen = async hash => {
    const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('scenes round: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('scenes round: ' + m.text()); });
    await p.goto(b + 'index.html' + hash, { timeout: 90000 });
    await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(p);
    return p;
  };
  try {
    const list = await (await fetch(b + 'api/scenes')).json(), names = list.scenes.map(s => s.name).sort();
    const A = await sopen('#stories');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code), B = await sopen('#s=' + rc);
    await until(B, () => HOST.collab.status === 'open', null, 20000);
    // the dialog's Add: after the studio, one entry per scene, then All stories and Back to the lobby
    const opts = await A.evaluate(async () => {
      HOST.collab.dialog(true);
      for (let k = 0; k < 50 && ![...document.querySelectorAll('#shAdd option')].some(o => /^scene:/.test(o.value)); k++) await new Promise(r => setTimeout(r, 100));
      return [...document.querySelectorAll('#shAdd option')].map(o => [o.value, o.textContent]);
    });
    const vals = opts.map(o => o[0]), si = vals.indexOf('studio'), sc = opts.filter(o => /^scene:/.test(o[0]));
    check('scenes: the page\'s Add lists, after the studio, one entry per scene of the studio\'s relay ("Studio: <scene>"), then All stories and Back to the lobby',
      si > 0 && sc.map(o => o[0].slice(6)).sort().join() === names.join() && sc.every(o => o[1] === 'Studio: ' + o[0].slice(6)) && vals.indexOf(sc[0][0]) === si + 1 &&
      vals.slice(si + 1 + sc.length).join() === 'all,lobby', JSON.stringify({ opts: opts.slice(si), names }));
    // adding "Studio: test": a studio station whose state names the scene, in one batch, for every page
    const add = v => A.evaluate(async v => {
      const n0 = HOST.collab.stations().length, sel = document.querySelector('#shAdd'); sel.value = v; document.querySelector('[data-sh="add"]').click();
      for (let k = 0; k < 30 && HOST.collab.stations().length === n0; k++) await new Promise(r => setTimeout(r, 100));
      return HOST.collab.stations().slice(n0).map(s => s.id)[0] || '';
    }, v);
    const id1 = await add('scene:test');
    const seen1 = !!id1 && await until(B, id => { const s = HOST.collab.station(id), x = HOST.collab.val('st.' + id + '.x'); return !!s && s.story === 'studio' && JSON.stringify(x) === '{"scene":"test"}'; }, id1, 5000);
    const k1 = (await roomInfo2(b, rc)).keys, st1 = k1['st.' + id1], x1 = k1['st.' + id1 + '.x'];
    check('scenes: adding "Studio: test" makes a studio station whose state names the scene (st.<id> and st.<id>.x, written together), for every page',
      seen1 && !!st1 && !!x1 && JSON.stringify(x1.v) === '{"scene":"test"}' && st1.v.story === 'studio' && st1.v.sc === true && Object.keys(st1.v).sort().join() === 'sc,story,x,yaw,z', JSON.stringify({ id1, st1, x1 }));
    // two studio circles at once, each titled by its scene (the dialog's rows, on both pages)
    const id2 = await add('scene:' + names.find(n => n !== 'test'));
    const rows = p => p.evaluate(async () => { HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 300)); const t = [...document.querySelectorAll('#shared .sh-stations li b')].map(e => e.textContent); return t; });
    await until(B, id => !!HOST.collab.station(id) && !!HOST.collab.val('st.' + id + '.x'), id2, 5000);
    const rA = await rows(A), rB = await rows(B), want = ['Studio: test', 'Studio: ' + names.find(n => n !== 'test')];
    check('scenes: two studio circles stand at once, each titled "Studio: <scene>" in every page\'s dialog', !!id2 && want.every(t => rA.includes(t) && rB.includes(t)), JSON.stringify({ rA, rB, want }));
    // Studio here: with no plain studio circle it adds one at your feet; with that one alone (no scene), it moves it
    const h1 = await A.evaluate(() => HOST.collab.studio({ x: 3, z: 1, yaw: 0.2 })), n3 = await A.evaluate(() => HOST.collab.stations().filter(s => s.story === 'studio').length);
    await sleep(400);
    const h2 = await A.evaluate(() => HOST.collab.studio({ x: 3.5, z: 1.5, yaw: 0.4 })), n4 = await A.evaluate(() => HOST.collab.stations().filter(s => s.story === 'studio').length);
    const moved = await until(B, ([id]) => { const s = HOST.collab.station(id); return !!s && Math.abs(s.x - 3.5) < 1e-6 && Math.abs(s.z - 1.5) < 1e-6; }, [h1], 5000);
    const rB2 = await rows(B);
    check('scenes: Studio here adds a plain studio circle beside the scenes\' (titled "Studio") and then moves that one, the only plain one', !!h1 && ![id1, id2].includes(h1) && n3 === 3 && h2 === h1 && n4 === 3 && moved &&
      rB2.includes(await B.evaluate(() => HOST.meta('studio').title)), JSON.stringify({ h1, h2, n3, n4, moved, rB2 }));
    // a scene picked at that plain circle (its state names it, as the studio writes it there): still the room's plain one,
    // so Studio here moves it again rather than adding a fourth (plain or not is how a circle was made, never its state)
    await A.evaluate(id => HOST.collab.publish([['st.' + id + '.x', { scene: 'test' }]]), h1);
    const picked = await until(B, id => HOST.collab.sceneOf(id) === 'test', h1, 5000), rB3 = await rows(B);
    const h3 = await A.evaluate(() => HOST.collab.studio({ x: 4, z: 2, yaw: 0.6 })), n5 = await A.evaluate(() => HOST.collab.stations().filter(s => s.story === 'studio').length);
    const moved3 = await until(B, ([id]) => { const s = HOST.collab.station(id); return !!s && Math.abs(s.x - 4) < 1e-6 && Math.abs(s.z - 2) < 1e-6; }, [h1], 5000);
    check('scenes: a scene picked at the plain studio circle (titled "Studio: test" then) and Studio here still moves that one, no fourth circle', picked && h3 === h1 && n5 === 3 && moved3 &&
      rB3.filter(t => t === 'Studio: test').length === 2, JSON.stringify({ picked, h3, n5, moved3, rB3 }));
    // a scene circle moved keeps its mark (every move writes it again), and Studio here then still moves the plain one
    await A.evaluate(id => HOST.collab.move(id, { x: -3, z: 2, yaw: 0.3 }), id1);
    const kept = await until(B, id => { const s = HOST.collab.station(id); return !!s && Math.abs(s.x + 3) < 1e-6 && s.sc === true; }, id1, 5000);
    const st1b = (await roomInfo2(b, rc)).keys['st.' + id1];
    const h4 = await A.evaluate(() => HOST.collab.studio({ x: 4.5, z: 2.5, yaw: 0.8 })), n6 = await A.evaluate(() => HOST.collab.stations().filter(s => s.story === 'studio').length);
    check('scenes: a scene circle moved keeps its mark (sc), and Studio here then still moves the plain one', kept && !!st1b && st1b.v.sc === true && Math.abs(st1b.v.x + 3) < 1e-6 &&
      h4 === h1 && n6 === 3, JSON.stringify({ kept, st1b, h4, n6 }));
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(R);
  }
}
// ----------------------------- the studio's scenes as circles (a relay of its own, with --scenes) --
def('scenesRound', { flag: 'studio-scenes', about: 'only the studio\'s scenes as circles: scenesRound, a relay of its own with --scenes (main)', main: true, stories: false }, () => scenesRound());
