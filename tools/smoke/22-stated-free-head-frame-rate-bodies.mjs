import { SMOKE_URL, base, block, browser, errors, page, smokeStep, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
import { AIM_OK } from './20-studio-xp-tour-guide-repeat.mjs';
// stated (v277; docs/agents/shell.md, "What a story states and what it hears"): airports, proteins and spatial replace no
// part of the headset code; they state XR_NEAREST 1.9, XR_FARTHEST 6 and XR_DRAG_LAT, and hear 'enter' and 'end' through
// xrOn. In a page of its own, at a seat off the origin, each driven in explore mode in a pretend session in one call (no
// page frame between its steps; the drive is the parked layer-airports branch's, 0beba5a2): a path chosen on the page
// first (airports AMS to SYD, proteins TP53 to BRCA1, spatial EGF to SRF); at the session's start the tubes' scale is 1.4
// and (airports, spatial) the Paths tab's ends are the page's; the stick driven in stops at 1.9 and out at 6; the footer's
// Zoom multiplies the distance from the middle by its factor (3 / 1.3, 2.5 * 1.3) and stops at 1.9 and 6; a view at 1.2
// is placed as at 1.9; a drag sideways turns more than twice as far at latitude 70 as at 0; after the end the scale is 1.
// Then the example story (states nothing): xrMinD is the scenes' own rule, xrZoom stops at it and at 40, it keeps no
// listeners (XR.ons unset)
block('stated', async () => {
  await step('stated: airports, proteins and spatial state their zoom limits and the globe flag and hear the session through xrOn', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [];
    lp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text().slice(0, 200)); });
    try {
      await lp.goto(base + 'index.html?nosw#tutorial&t=0');
      const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), k, { timeout: 180000 });
      const open = async k => { await lp.evaluate(k => HOST.start(k), k); await built(k); };
      await built('tutorial');
      const seat = await lp.evaluate(() => ({ x: window.__xrSeat.x, z: window.__xrSeat.z, origin: window.__xrSeat.origin }));
      if (seat.origin || (Math.abs(seat.x) < 1 && Math.abs(seat.z) < 1)) out.push(`the pretend headset stands at the origin (${JSON.stringify(seat)})`);
      const DRIVE = set => `(() => {
        const S = window.__xrSeat, V = (x, y, z) => new THREE.Vector3(x, y, z), D = [], xr = GL.renderer.xr, getRef = xr.getReferenceSpace;
        const m = a => Array.from(a.elements), G = GL.sets.${set}.model.GL;
        const hl = () => { const h = G.highlights && G.highlights.xpath, p = h && h.geometry.attributes.position; return [G.hlScale || 1, p ? Array.from(p.array.slice(0, 6)) : null]; };
        const dig = (what, n) => { GL.rig.updateMatrixWorld(true); D.push({ what, n: n || 0, on: XR.on, hitR: XR.hitR, cur: orbit.cur.slice(), to: orbit.to ? orbit.to.slice() : null,
          pf: XR.pf, pt: XR.pt, hl: hl(), mode: APP.mode, ons: XR.ons ? Object.keys(XR.ons).map(k => k + ':' + XR.ons[k].length).join(' ') : '' }); };
        const head = { x: S.x, y: 1.6, z: S.z };
        const frame = { getViewerPose: () => ({ transform: { position: { x: head.x, y: head.y, z: head.z }, orientation: S.q({ x: 0, y: 0, z: 0, w: 1 }) } }) };
        xr.getReferenceSpace = () => ({});
        const tick = () => { xrBegin(frame, 1 / 60); xrPlace(orbit.cur, 1 / 60); xrUpdate({}); };
        lastNow = 5;
        orbit.to = null; orbit.cur = [30, 20, 3.5, orbit.cur[3], orbit.cur[4], orbit.cur[5]];
        try {
          XR.session = { environmentBlendMode: 'opaque', renderState: {}, addEventListener() {}, removeEventListener() {} }; XR.mode = 'immersive-vr';
          dig('page');
          xrEnterScene(); XR.stories = false; XR.inStory = true; dig('enter');
          for (let i = 0; i < 20; i++) tick();
          const c = XR.ctrls[0];
          c.src = { gamepad: { axes: [0, 0, 0, 0], buttons: [], hapticActuators: [] }, targetRayMode: 'tracked-pointer', handedness: 'right' };
          c.g.visible = true; c.g.matrixAutoUpdate = false;
          const p0 = S.p({ x: 0.2, y: 0, z: -0.3 }), at = V(p0.x, 1.3, p0.z);
          const aim = t => { c.g.matrix.lookAt(at, t, V(0, 1, 0)); c.g.matrix.setPosition(at); c.g.matrixWorld.copy(c.g.matrix); };
          const ring = () => V(0, 0, 0).setFromMatrixPosition(GL.world.matrixWorld);
          aim(V(at.x, 3, at.z)); tick();
          // the stick in, then out, each until it stops
          const stick = (ay, what) => { c.src.gamepad.axes = [0, 0, 0, ay]; let n = 0, last; do { last = orbit.cur[2]; tick(); n++; } while (orbit.cur[2] !== last && n < 600); c.src.gamepad.axes = [0, 0, 0, 0]; tick(); dig(what, n); };
          orbit.cur[2] = 3; stick(-1, 'stick in'); stick(1, 'stick out');
          // the footer's Zoom buttons, pressed as the panels' regions hold them (drawn first)
          for (const P of XR.panels) { P.last = ''; panelTick(P, performance.now() + 1e6, true); }
          const zb = id => { const P = XR.panels.find(P => (P.regions || []).some(r => r.id === id)); if (!P) { D.push({ what: 'no button ' + id }); return; } P.regions.find(r => r.id === id).fn(); };
          orbit.to = null; orbit.cur[2] = 3; zb('z+'); dig('footer + at 3');
          orbit.to = null; orbit.cur[2] = 2.5; zb('z-'); dig('footer - at 2.5');
          orbit.to = null; orbit.cur[2] = 2.2; zb('z+'); dig('footer + at 2.2');
          orbit.to = null; orbit.cur[2] = 5.5; zb('z-'); dig('footer - at 5.5');
          orbit.to = null;
          // a view nearer than the stick goes (as one shared from a page): placed as at 1.9
          orbit.cur[2] = 1.2; for (let i = 0; i < 8; i++) tick(); dig('placed at 1.2');
          orbit.cur[2] = 3; for (let i = 0; i < 8; i++) tick();
          // a drag sideways by the same ray angles at latitude 0 and at 70
          const drag = (lat, what) => {
            orbit.to = null; orbit.cur[0] = 30; orbit.cur[1] = lat; tick();
            const d0 = ring().sub(at).normalize(), tgt = a => at.clone().add(d0.clone().applyAxisAngle(V(0, 1, 0), a));
            aim(tgt(0)); tick(); const st = startDrag(c), was = orbit.cur.slice();
            for (const a of [0.05, 0.1]) { aim(tgt(a)); tick(); dragGlobe(c, st); }
            dig(what); D[D.length - 1].was = was;
            aim(V(at.x, 3, at.z)); tick();
          };
          drag(0, 'drag at 0'); drag(70, 'drag at 70');
          xrEnded(); dig('ended');
        } finally { xr.getReferenceSpace = getRef; }
        return JSON.stringify(D);
      })()`;
      // the fifth: the page's own XR.pf already holds the path's start (airports on the template: one Paths pane, page and headset)
      const STORIES = [['airports', 'globe', 'A("AMS"), A("SYD")', true, true], ['proteins', 'cell', 'codeIndex("TP53"), codeIndex("BRCA1")', false],
        ['spatial', 'cell', 'NET.sym.indexOf("EGF"), NET.sym.indexOf("SRF")', true]];
      const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-6, said = [];
      for (const [k, set, ends, paths, pageEnds] of STORIES) {
        await open(k);
        await lp.evaluate(() => HOST.cur.peek('(APP.enterStory(0), APP.playing = false, APP.t = 0, APP.enterExplore())'));
        await lp.waitForTimeout(600);
        const E = await lp.evaluate(e => HOST.cur.peek(`(runPath(${e}), [X.pathEnds[0], X.pathEnds[1], !!X.path])`), ends);
        await lp.waitForTimeout(300);
        const R = JSON.parse(await lp.evaluate(src => HOST.cur.peek(src), DRIVE(set))), g = w => R.find(d => d.what === w) || {}, bad = [];
        for (const d of R) if (/^no button/.test(d.what)) bad.push(d.what);
        if (E[0] < 0 || E[1] < 0) bad.push(`the page's path ends ${JSON.stringify(E)}`);
        if (g('page').ons !== 'enter:1 end:1') bad.push(`the listeners ${JSON.stringify(g('page').ons)}, want enter:1 end:1`);
        if (paths && (g('page').pf !== (pageEnds ? E[0] : -1) || g('enter').pf !== E[0] || g('enter').pt !== E[1])) bad.push(`the Paths ends: page ${g('page').pf}, at enter ${g('enter').pf} to ${g('enter').pt}, want ${E[0]} to ${E[1]}`);
        if (!paths && g('enter').pf !== -1) bad.push(`the Paths ends taken at enter (${g('enter').pf}), as this story never did`);
        const hs = w => (g(w).hl || [])[0];
        if (hs('page') !== 1 || hs('enter') !== 1.4 || hs('ended') !== 1) bad.push(`the tubes' scale ${hs('page')} -> ${hs('enter')} -> ${hs('ended')}, want 1, 1.4, 1`);
        if (E[2] && JSON.stringify((g('page').hl || [])[1]) === JSON.stringify((g('enter').hl || [])[1])) bad.push('the path\'s tube kept its vertices as the session began');
        if (!near(g('stick in').cur[2], 1.9) || g('stick in').n < 5) bad.push(`the stick in stopped at ${g('stick in').cur[2]} after ${g('stick in').n} frames, want 1.9`);
        if (!near(g('stick out').cur[2], 6) || g('stick out').n < 5) bad.push(`the stick out stopped at ${g('stick out').cur[2]} after ${g('stick out').n} frames, want 6`);
        const zt = w => (g(w).to || [])[2], zw = [['footer + at 3', 3 / 1.3], ['footer - at 2.5', 2.5 * 1.3], ['footer + at 2.2', 1.9], ['footer - at 5.5', 6]];
        for (const [w, v] of zw) if (!near(zt(w), v)) bad.push(`${w} gave ${zt(w)}, want ${v}`);
        if (!near(g('placed at 1.2').hitR, 1.15 * 1.9 / 3.6)) bad.push(`a view at 1.2 placed as at ${g('placed at 1.2').hitR * 3.6 / 1.15}, want 1.9`);
        const dl = w => g(w).cur && g(w).was ? g(w).cur[0] - g(w).was[0] : 0, d0 = dl('drag at 0'), d70 = dl('drag at 70');
        if (!(Math.abs(d0) > 0.5 && Math.abs(d70) > 2 * Math.abs(d0))) bad.push(`a drag turned ${d0} at latitude 0 and ${d70} at 70, want at least twice as much at 70`);
        if (bad.length) out.push(`${k}: ` + bad.join('; '));
        said.push(`${k}: stick ${g('stick in').cur && +g('stick in').cur[2].toFixed(4)} to ${g('stick out').cur && +g('stick out').cur[2].toFixed(4)}, zoom ${zw.map(([w]) => +(zt(w) || 0).toFixed(4)).join(' ')}, placed ${+(g('placed at 1.2').hitR * 3.6 / 1.15).toFixed(4)}, drag ${+d0.toFixed(2)} / ${+d70.toFixed(2)}, scale ${hs('page')} ${hs('enter')} ${hs('ended')}, ends ${g('enter').pf} ${g('enter').pt}`);
      }
      // the example story, which states nothing: the shared parts as they always were
      await open('hello');
      const H = await lp.evaluate(() => HOST.cur.peek(`(() => { APP.enterExplore(); const own = Math.min(0.9, ...Object.values(GL.sets[X.scene].cam || {}).map(v => +v[2] || 9));
        orbit.to = null; xrZoom(1e-6); const lo = orbit.to[2]; orbit.to = null; xrZoom(1e6); const hi = orbit.to[2]; orbit.to = null;
        return { own, min: xrMinD(), lo, hi, ons: XR.ons === undefined, near: typeof XR_NEAREST, far: typeof XR_FARTHEST }; })()`));
      if (!(near(H.min, H.own) && near(H.lo, H.own) && H.hi === 40 && H.ons && H.near === 'undefined' && H.far === 'undefined')) out.push(`hello (states nothing): ${JSON.stringify(H)}, want xrMinD ${H.own}, xrZoom within it and 40, no listeners`);
      said.push(`hello: xrMinD ${H.min}, xrZoom ${H.lo} to ${H.hi}, listeners ${H.ons ? 'none' : 'some'}`);
      for (const s of said) console.log('  stated: ' + s);
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'stated: ' + o));
  });
});
// free head (v282; the owner, 4 December 2026: "i do not want visual changes, just in some cases the story model moved
// away when ones head got close"; docs/agents/stories.md, "A free head"): a close view is fitted to where the
// wearer's head was when the scene was placed (the rig's origin), as before v280, and a head that then comes close
// changes nothing. The six stories with a fit (endo, nmd and the exposome by the sampled keep-clear, xrCap~2 and
// xrClear; dive, its copy dive2 and zoom by caps of their own), and cdk5, whose own cap went in v287 (the owner, 5 December 2026: "make
// it 1.2m, remove the keeping it 0.35 from head as we already removed in the other stories"), and dive3, which stands
// round you at one fixed size (a view unit XR.baseR metres, whatever the view or the hands: no fit at all), each in explore mode in a
// pretend session placed at this context's seat (off the origin, turned), at its scene's closest view: (a) at the seat
// the scale is the fitted one, below nine tenths of what the view alone asks (the engine's XR.baseR (3.6 / d)^0.85):
// fails on v281, which had no fit; for cdk5 it is exactly what the view alone asks (its XR_UNIT (d0 / d)^0.6, no limit
// near the head: fails on v286, whose cap held it at about 2 m across); (b) the head brought 0.3, 0.8 and 1.5 m from the seat towards the view's target and
// past it (40 frames each, a quarter second apart, so the fit's own refresh runs too) leaves GL.world's scale and place
// as at the seat, within 1e-5: fails on v279 for all but cdk5, whose cap never read the head; (c) the size the hands give (XR.size 2)
// doubles the fitted scale (the fit never takes it back; cdk5's unfitted scale too; dive3's stays XR.baseR)
block('free head', async () => {
  await step('free head: a close view fitted to where the scene was placed, and a head coming in changes nothing (endo, nmd, exposome, dive, dive2, zoom; cdk5 unfitted, dive3 one size)', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [], said = [];
    lp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text().slice(0, 200)); });
    try {
      await lp.goto(base + 'index.html?nosw#tutorial&t=0');
      const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), k, { timeout: 180000 });
      await built('tutorial');
      const SCENE = { endo: 'syn', nmd: 'motor', exposome: 'cell' };
      for (const k of ['endo', 'nmd', 'exposome', 'dive', 'dive2', 'zoom', 'cdk5', 'dive3']) {
        await lp.evaluate(k => HOST.start(k), k); await built(k);
        await lp.evaluate(s => HOST.cur.peek(`(APP.mode === 'explore' || APP.enterExplore(), ${s ? `typeof openScene === 'function' && openScene('${s}', false)` : '1'})`), SCENE[k] || '');
        await lp.waitForTimeout(2500);
        const r = JSON.parse(await lp.evaluate(() => HOST.cur.peek(`(async () => {
          const S = window.__xrSeat; X.turn = 'off';
          XR.session = { environmentBlendMode: 'opaque', renderState: {}, addEventListener() {}, removeEventListener() {} }; XR.mode = 'immersive-vr';
          xrEnterScene(); XR.stories = false;
          XR.head.set(S.x, 1.6, S.z); XR.headQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), S.yaw); xrRecenter(); GL.rig.updateMatrixWorld(true);
          if (typeof xrPrep === 'function') { const t = performance.now(); while (xrPrep(50) && performance.now() - t < 20000); }
          const cams = GL.sets[X.scene] && GL.sets[X.scene].cam ? Object.entries(GL.sets[X.scene].cam).filter(([n, c]) => n !== 'inside' && Array.isArray(c)) : [];
          let best = cams.sort((a, b) => a[1][2] - b[1][2])[0]; if (best && best[1][2] > 1) best = null;
          const v = best ? best[1].slice(0, 6) : (cams.length ? view(X.scene, 'default') : orbit.cur).slice(0, 6); if (!best) v[2] = xrMinD();
          orbit.cur = v.slice(); orbit.to = null;
          const want = HOST.curKey === 'dive3' ? XR.baseR : typeof XR_UNIT === 'number' ? XR_UNIT * XR.size * Math.min(6, Math.max(0.3, Math.pow((GL.sets.net.cam.default || [0, 0, 4.4])[2] / Math.max(v[2], 0.05), 0.6)))
            : XR.baseR * Math.min(10, Math.max(0.12, Math.pow(3.6 / Math.max(v[2], 0.05), 0.85))) * XR.size;
          const wait = ms => new Promise(f => setTimeout(f, ms));
          // the head at a point of the rig's frame (the seat is its origin), then 40 frames of the headset's placing
          const at = async (x, y, z, ms) => { await wait(ms || 250); for (let i = 0; i < 40; i++) { XR.head.set(x, y, z); GL.rig.localToWorld(XR.head); xrPlace(v, 1 / 72); } GL.world.updateMatrixWorld(true); return [XR.R, GL.world.scale.x, ...GL.world.position.toArray()]; };
          if ('cap' in XR) XR.cap = 0;
          await at(0, 0, 0, 1500);   // (a set still settling after its scene opened, as nmd's sarcomere does by a few millionths)
          const seat = await at(0, 0, 0), L = Math.hypot(0.3, 0.2, 1.2), P = {};
          for (const m of [0.3, 0.8, 1.5]) P[m] = await at(0.3 * m / L, -0.2 * m / L, -1.2 * m / L);
          P.back = await at(0, 0, 0);
          XR.size = 2; const big = await at(0, 0, 0); XR.size = 1;
          return JSON.stringify({ view: X.scene + ':' + (best ? best[0] : 'closest zoom ' + v[2].toFixed(3)), want, seat, P, big, origin: S.origin });
        })()`)));
        const R = r.seat[0], moved = Object.entries(r.P).filter(([, a]) => a.some((x, i) => Math.abs(x - r.seat[i]) > 1e-5 * Math.max(1, Math.abs(r.seat[i]))));
        if (r.origin) out.push(`${k}: the pretend headset stands at the origin`);
        if (k === 'cdk5' || k === 'dive3' ? Math.abs(R - r.want) > 1e-9 * r.want || Math.abs(r.seat[1] - R) > 1e-9 : !(R < 0.9 * r.want) || Math.abs(r.seat[1] - R) > 1e-9) out.push(`${k} (${r.view}): at the seat the scale is ${+R.toFixed(4)}, ${k === 'dive3' ? 'not its one size,' : k === 'cdk5' ? 'not what the view alone asks,' : 'not fitted below the view\'s'} ${+r.want.toFixed(4)}`);
        if (moved.length) out.push(`${k} (${r.view}): a head coming in moves or resizes the scene: seat ${JSON.stringify(r.seat.map(x => +x.toPrecision(9)))}, ${moved.map(([n, a]) => `${n} m ${JSON.stringify(a.map(x => +x.toPrecision(9)))}`).join(', ')}`);
        const by = k === 'dive3' ? 1 : 2;   // (dive3: the room is the scene, the hands never size it)
        if (Math.abs(r.big[0] - by * R) > 1e-5 * R) out.push(`${k} (${r.view}): the hands' size 2 gives ${+r.big[0].toFixed(4)}, not ${by === 2 ? 'twice the fitted' : 'the same'} ${+R.toFixed(4)}`);
        said.push(`${k} ${r.view}: ${+R.toFixed(4)} at the seat and 0.3, 0.8, 1.5 m in (the view alone ${+r.want.toFixed(4)})`);
      }
      for (const s of said) console.log('  free head: ' + s);
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'free head: ' + o));
  });
});
// packages order (v190; docs/packages-migration.md): the Stories screens follow the order each story.json names (4
// December 2026; packages/order.json before), which the index carries. The main set (the
// page's cards, HOST.list, which the headset's Stories screen and Arrange all read) is its keys whose package is on the
// main set, in its order, the tutorial (intro) last; the Experiments set is the index's experiments in the index's order
// (the ordered first, then other packages by key) whose story.json does not say earlier, then the card Earlier experiments and
// the card back; the earlier set (v404) is those that do, then the link cards (HOST.menu's LINKS), then the card back to Experiments
block('packages order', async () => {
  await step('packages order: the three sets of cards in the order of each story.json\'s order, the tutorial last', async () => {
    const fs = await import('fs');
    // (the order from each story.json, by tools/packages/scan.mjs's rule: by order, ties by key, an introduction last)
    const sjOf = k => { try { return JSON.parse(fs.readFileSync(new URL(`../packages/${k}/story.json`, SMOKE_URL), 'utf8')); } catch (e) { return null; } };
    const order = fs.readdirSync(new URL('../packages/', SMOKE_URL)).map(k => [k, sjOf(k)]).filter(([, m]) => m && Number.isInteger(m.order))
      .sort(([a, x], [b, y]) => (!!x.intro - !!y.intro) || x.order - y.order || (a < b ? -1 : 1)).map(([k]) => k);
    const ix = JSON.parse(fs.readFileSync(new URL('../packages/index.json', SMOKE_URL), 'utf8')), of = k => ix.packages.find(m => m.key === k);
    const wantMain = order.filter(k => of(k) && (of(k).list || 'stories') === 'stories'), exps = ix.packages.filter(m => m.list === 'experiments');
    const early = k => (sjOf(k) || {}).earlier === true, wantExp = exps.map(m => m.key), wantNew = wantExp.filter(k => !early(k)), wantOld = wantExp.filter(early);
    const got = await page.evaluate(async () => {
      if (!HOST.picking) HOST.openPicker();
      const dom = () => [...document.querySelectorAll('#picker .cards .card[data-story]')].filter(c => !c.classList.contains('hid')).map(c => c.dataset.story);
      const was = HOST.menu.at;
      HOST.menu.open('main'); await new Promise(r => setTimeout(r, 100));
      const main = { dom: dom(), list: HOST.list.map(s => s.key), intro: HOST.list.filter(s => s.intro).map(s => s.key) };
      HOST.menu.open('experiments'); await new Promise(r => setTimeout(r, 100));
      const exp = { dom: dom(), list: HOST.packages.experiments().map(s => s.key) };
      HOST.menu.open('earlier'); await new Promise(r => setTimeout(r, 100));
      const old = { dom: dom() };
      old.links = old.dom.filter(k => HOST.menu.link(k));   // (the link cards, HOST.menu's LINKS: the studio and the tracker guide)
      HOST.menu.open(was);
      return { main, exp, old };
    });
    const J = JSON.stringify;
    if (J(ix.order) !== J(order)) errors.push(`packages order: the index's order ${J(ix.order)}, the story.json files' ${J(order)} (node tools/packages/scan.mjs)`);
    if (J(got.main.list) !== J(wantMain)) errors.push(`packages order: HOST.list ${J(got.main.list)}, the story.json files' main set ${J(wantMain)}`);
    if (J(got.main.dom) !== J(wantMain.concat(wantExp.length ? ['experiments'] : []))) errors.push(`packages order: the main set's cards ${J(got.main.dom)}`);
    if (got.main.list[got.main.list.length - 1] !== 'tutorial' || J(got.main.intro) !== '["tutorial"]') errors.push(`packages order: the tutorial is not last (intro ${J(got.main.intro)})`);
    // (v220: the link cards, then the card back, end the set they are on: the earlier one since v404)
    if (J(got.exp.list) !== J(wantExp) || J(got.exp.dom) !== J(wantNew.concat(['earlier', 'stories']))) errors.push(`packages order: the Experiments set ${J(got.exp)}, want ${J(wantNew)} then the card Earlier experiments and the card back`);
    if (!wantNew.length || !wantOld.length || !got.old.links.length || J(got.old.dom) !== J(wantOld.concat(got.old.links, ['experiments']))) errors.push(`packages order: the earlier set ${J(got.old)}, want ${J(wantOld)} then the link cards and the card back`);
  });
});
// take all (v190; sw.js takeAll, HOST.offline): in a page of its own (its own service worker and caches), *Take all
// stories* takes every file of every listed package (each main.js, minis.js, narration and data, at the addresses the
// app asks for) into the packages' cache; then, offline, a story never opened here starts and its narration and
// miniatures are answered from the cache. Since v264 the take is started from the headset menu's Settings tab (takeall,
// v263) in a pretend Quest (FPS_FAKE, at its seat): its idle label, a press greys it (Taking all) or ends on All stories
// here; the page's own button only if that press found nothing
block('take all', { timeout: 1200 }, async () => {
  await step('take all: Take all stories (pressed in the headset menu) takes every package\'s files and narration; then a story opens offline', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } }), tp = await ctx.newPage(), out = [];
    tp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    await tp.addInitScript(FPS_FAKE);
    try {
      await tp.goto(base + 'index.html');
      await tp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.offline && navigator.serviceWorker && navigator.serviceWorker.controller !== undefined, null, { timeout: 60000 });
      await tp.evaluate(() => navigator.serviceWorker.ready);
      await tp.goto(base + 'index.html#airports');
      await tp.waitForFunction(() => typeof HOST !== 'undefined' && !!navigator.serviceWorker.controller && HOST.packages.state().read && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
      await tp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
      await tp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
      const hs = await tp.evaluate(async () => {
        await window.__fp.runUntil(null, 300);
        HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('settings');
        const r0 = HOST.collab.menuFind('takeall'), idle = r0 ? r0.label : null, tab = HOST.collab.menuTab();
        if (r0 && r0.fn) r0.fn();
        await window.__fp.runUntil(null, 200);
        const r1 = HOST.collab.menuFind('takeall');
        return { idle, tab, pressed: !!(r0 && r0.fn), after: r1 ? r1.label : null, want: HOST.offline.state().want };
      });
      // (taking, the button is greyed: menuFind finds no region for it; done already, it says so)
      if (hs.idle !== 'Take all stories' || hs.tab !== 'settings' || !hs.pressed || !((hs.after === null && hs.want) || hs.after === 'All stories here')) out.push('headset menu: ' + JSON.stringify(hs));
      if (!hs.pressed) await tp.click('#btnTakeAll').catch(() => tp.evaluate(() => HOST.offline.take(true)));
      await tp.waitForFunction(() => { const m = HOST.offline.state().msg; return !!m && (m.state === 'done' || m.state === 'full' || m.state === 'off'); }, null, { timeout: 600000, polling: 1000 });
      const hs2 = await tp.evaluate(async () => { await window.__fp.runUntil(null, 120); const r = HOST.collab.menuFind('takeall'); const s = HOST.session; if (s) { await s.end(); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } return r ? r.label : null; });
      if (hs2 !== 'All stories here') out.push('headset menu, after the take: ' + JSON.stringify(hs2));
      // (v265: no tab drawn taller than the menu's 1920 px canvas, shared.js finish: its last rows would be lost)
      const tall = await tp.evaluate(() => window.__collabLog.filter(e => e.ev === 'menu too tall').map(e => e.tab + ' ' + e.y));
      if (tall.length) out.push('a menu tab taller than its canvas: ' + tall.join(', '));
      const r = await tp.evaluate(async () => {
        const m = HOST.offline.state().msg, ix = await (await fetch('packages/index.json', { cache: 'no-store' })).json(), c = await caches.open('networks-packages');
        const miss = [], keys = [];
        for (const p of ix.packages.filter(p => p.list !== 'hidden')) for (const f of Object.keys(p.files)) {
          const u = new URL(`packages/${p.key}/${f}?v=${f === 'main.js' ? p.fp : p.files[f]}`, location.href).href;
          if (!(await c.match(u))) miss.push(p.key + '/' + f); else keys.push(p.key + '/' + f);
        }
        return { msg: m, miss, n: keys.length, narr: keys.filter(k => /audio\/narration/.test(k)).length, minis: keys.filter(k => /\/minis\.js$/.test(k)).length, label: document.getElementById('btnTakeAll').textContent };
      });
      if (r.msg.state !== 'done' || r.msg.failed || r.miss.length || !r.narr || !r.minis || !/All stories on this device/.test(r.label)) out.push('taken: ' + JSON.stringify(r).slice(0, 600));
      // offline: a story not opened in this page (with a narration), its narration and miniatures from the cache
      const key = await tp.evaluate(() => { const ok = HOST.packages.all().filter(m => m.list !== 'hidden' && m.files['audio/narration.mp3'] && m.minis && m.key !== HOST.curKey && !HOST.packages.ran(m.key)); return (ok.find(m => m.key === 'soil') || ok[ok.length - 1] || {}).key || ''; });
      await ctx.setOffline(true);
      const off = await tp.evaluate(async k => {
        const get = async u => { try { const r = await fetch(u); return r.status + ':' + (await r.arrayBuffer()).byteLength; } catch (e) { return 'failed'; } };
        const narr = await get(HOST.pkgUrl(k, 'audio/narration.mp3')), minis = await get(HOST.pkgUrl(k, HOST.meta(k).minis)), net = await get('version.json?x=' + Date.now());
        HOST.go(k);
        for (let i = 0; i < 240 && !(HOST.curKey === k && HOST.cur); i++) await new Promise(r => setTimeout(r, 250));
        return { key: k, narr, minis, net, started: HOST.curKey === k && !!HOST.cur };
      }, key);
      if (!key || !off.started || !/^200:[1-9]/.test(off.narr) || !/^200:[1-9]/.test(off.minis) || off.net !== 'failed') out.push('offline: ' + JSON.stringify(off));
      await ctx.setOffline(false);
    } catch (e) { out.push(String(e && e.message || e)); }
    await ctx.close();
    errors.push(...out.map(o => 'take all: ' + o));
  });
  // (v265) no worker will ever come (the browser refuses the registration): a take ends at once, the button back to
  // Take all stories, not left on Taking all (serviceWorker.ready never settles there)
  await step('take all: with the worker\'s registration refused, a take ends and the button can be pressed again', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } }), tp = await ctx.newPage(), out = [];
    tp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    await tp.addInitScript(() => { try { for (const k of ['collabAutoAll', 'collabAutoWelcome', 'tutorialHold', 'runAuto']) localStorage.setItem(k, 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('collabAskDefault', 'walk'); } catch (e) { /* storage blocked */ } });
    await tp.addInitScript(() => { if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new DOMException('refused by the test', 'SecurityError')); });
    try {
      await tp.goto(base + 'index.html');
      await tp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.offline && document.readyState === 'complete', null, { timeout: 60000 });
      const r = await tp.evaluate(async () => {
        const ok = await Promise.race([HOST.offline.take(false), new Promise(r => setTimeout(() => r('still waiting'), 5000))]);
        return { ok, want: HOST.offline.state().want, label: document.getElementById('btnTakeAll').textContent };
      });
      if (r.ok !== false || r.want || r.label !== 'Take all stories') out.push(JSON.stringify(r));
    } catch (e) { out.push(String(e && e.message || e)); }
    await ctx.close();
    errors.push(...out.map(o => 'take all, no worker: ' + o));
  });
});
block('frame rate', { timeout: 1200 }, async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const fp = await ctx.newPage();
  fp.on('pageerror', e => errors.push('frame rate: ' + (e.stack || e.message)));
  fp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('frame rate: ' + m.text()); });
  await fp.addInitScript(FPS_FAKE);
  // (the refresh rate this block checks is the one asked as a session starts: automatic quality's rate step kept last, as
  // before v151, so a slow machine's late frames do not ask 72 Hz in the middle of a step)
  await fp.addInitScript(() => { try { localStorage.setItem('xrRateStep', 'last'); } catch (e) { /* storage blocked */ } });
  // (leaving a page whose headset session has ended takes a few seconds in headless Chromium, more on a loaded machine)
  const open = async hash => {
    await fp.goto('about:blank', { timeout: 90000 });
    await fp.goto(base + 'index.html#' + hash, { timeout: 90000 });
    await fp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
  };
  const start = async (o = {}) => {
    await fp.evaluate(o => { Object.assign(window.__fp.o, o); window.__fp.asks = []; window.__fp.fov = []; HOST.cur.peek('xrStart("immersive-vr")'); }, o);
    await fp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await fp.evaluate(() => window.__fp.runUntil(null, 300));
  };
  const end = () => fp.evaluate(async () => { const s = HOST.session; if (s) { await s.end(); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } });
  const run = (ms, fn) => fp.evaluate(([ms, fn]) => window.__fp.runUntil(fn ? new Function('return (' + fn + ')')() : null, ms), [ms, fn ? String(fn) : '']);
  // a button of the open menu by its id on whichever tab has it (null: none, or greyed), pressed
  const press = id => fp.evaluate(async id => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); await window.__fp.runUntil(null, 120); return r ? r.label : null; }, id);
  const label = id => fp.evaluate(id => { HOST.collab.panelOpen(true); const r = HOST.collab.menuFind(id); return r ? r.label : null; }, id);
  const st = () => fp.evaluate(() => HOST.xr.hzState());
  const logs = ev => fp.evaluate(ev => window.__collabLog.filter(e => e.ev === ev).map(e => ({ want: e.want, list: e.list, asked: e.asked, got: e.got, why: e.why })), ev);
  await step('frame rate: a session asks for 90 Hz (of 72, 80, 90 and 120), the highest listed at or below the setting, and logs it; the Debug tab\'s row goes round the listed rates, asking again', async () => {
    const bad = [];
    await open('airports');
    if (await fp.evaluate(() => HOST.xr.hz()) !== 90 || await fp.evaluate(() => localStorage.getItem('xrHz')) !== null) bad.push('the default is not 90 Hz');
    // (the session code by concern, plan row MR, row 16: 05b's wrapper of HOST.xr.watch asks the rate of a new session,
    // layerWatch, before the ladder in 05 writes its open mark, and once a session: in order, the rate's ask and xrSteps)
    await fp.evaluate(() => {
      const seq = window.__seqHz = [], put = HOST.settings.put, rq = navigator.xr.requestSession;
      HOST.settings.put = function (k, v) { if (k === 'xrSteps') { try { if (JSON.parse(v).open) seq.push('open'); } catch (e) { /* none */ } } return put.apply(this, arguments); };
      navigator.xr.requestSession = async function () { const s = await rq.apply(this, arguments); const u = s.updateTargetFrameRate; if (u) s.updateTargetFrameRate = r => { seq.push('ask'); return u(r); }; return s; };
    });
    await start();
    const sq = await fp.evaluate(async () => { HOST.xr.watch(HOST.session); await window.__fp.runUntil(null, 60); return window.__seqHz.join(); });
    if (sq !== 'ask,open') bad.push('a new session (then watched again): the rate asked and the open mark went ' + sq + ', not ask,open once');
    const s0 = await st(), a0 = await fp.evaluate(() => window.__fp.asks.slice()), l0 = await logs('frame rate');
    if (a0.join() !== '90' || s0.asked !== 90 || s0.got !== 90 || s0.list.join() !== '72,80,90,120' || !s0.api) bad.push('the session asked ' + JSON.stringify(a0) + ', state ' + JSON.stringify(s0));
    if (!l0.some(e => e.want === 90 && e.asked === 90 && e.got === 90 && (e.list || []).join() === '72,80,90,120')) bad.push('not logged: ' + JSON.stringify(l0));
    // (the session's frameratechange heard and logged)
    if (!(await logs('frame rate change')).some(e => e.got === 90)) bad.push('frameratechange not logged: ' + JSON.stringify(await logs('frame rate change')));
    // the Debug tab's row: Refresh rate: 90 Hz, each press the next listed rate, asked again at once
    const seen = [await label('hz')];
    for (let k = 0; k < 4; k++) { await press('hz'); seen.push(await label('hz')); }
    const a1 = await fp.evaluate(() => window.__fp.asks.slice());
    if (seen.join('|') !== 'Refresh rate: 90 Hz|Refresh rate: 120 Hz|Refresh rate: 72 Hz|Refresh rate: 80 Hz|Refresh rate: 90 Hz') bad.push('the row went ' + seen.join(' -> '));
    if (a1.join() !== '90,120,72,80,90') bad.push('the presses asked ' + a1);
    if (await fp.evaluate(() => localStorage.getItem('xrHz')) !== '90') bad.push('the setting is not kept');
    // a setting the session does not list: the highest at or below it (100: 90), else the lowest (60: 72)
    await fp.evaluate(() => HOST.xr.setHz(100)); await run(60);
    await fp.evaluate(() => HOST.xr.setHz(60)); await run(60);
    const a2 = await fp.evaluate(() => window.__fp.asks.slice(5)), s2 = await st();
    if (a2.join() !== '90,72' || s2.want !== 60 || s2.asked !== 72) bad.push('100 and 60 asked ' + a2 + ': ' + JSON.stringify(s2));
    // (never a room's: not in HOST.xr.sig(), nothing in collab.state())
    if (/\b(60|72|90)\b/.test(await fp.evaluate(() => HOST.xr.sig()))) bad.push('in HOST.xr.sig(): ' + await fp.evaluate(() => HOST.xr.sig()));
    await fp.evaluate(() => HOST.xr.setHz(120));
    await end();
    // (setHz asks the session it was last asked of, HZ.s since row 16: with none running, nothing)
    const a4 = await fp.evaluate(async () => { const n = window.__fp.asks.length; HOST.xr.setHz(110); HOST.xr.setHz(120); await new Promise(r => setTimeout(r, 60)); return window.__fp.asks.slice(n); });
    if (a4.length) bad.push('setHz with no session asked ' + a4);
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  await step('frame rate: kept across a reload; #hz=72 in a link; a session without the frame-rate API asks nothing and the row is greyed', async () => {
    const bad = [];
    await open('airports');   // (the page loaded again)
    if (await fp.evaluate(() => HOST.xr.hz()) !== 120) bad.push('120 Hz not kept across a reload');
    await start();
    if ((await fp.evaluate(() => window.__fp.asks.slice())).join() !== '120') bad.push('the kept 120 Hz not asked: ' + await fp.evaluate(() => window.__fp.asks.join()));
    await end();
    await open('airports&hz=72');
    await start();
    const a = await fp.evaluate(() => window.__fp.asks.slice()), s = await st();
    if (a.join() !== '72' || s.want !== 72 || await fp.evaluate(() => localStorage.getItem('xrHz')) !== '72') bad.push('#hz=72: asked ' + a + ', ' + JSON.stringify(s));
    await end();
    await start({ api: false });
    const s3 = await st(), a3 = await fp.evaluate(() => window.__fp.asks.slice()), r3 = await label('hz');
    if (a3.length || s3.api !== false || s3.asked !== 0 || s3.list !== null) bad.push('without the API: asked ' + a3 + ', ' + JSON.stringify(s3));
    if (r3 !== null) bad.push('without the API the row is not greyed (it has a region: ' + r3 + ')');
    if (!(await logs('frame rate')).some(e => e.asked === 0 && e.list === null)) bad.push('without the API nothing logged');
    await end();
    await fp.evaluate(() => { window.__fp.o.api = true; HOST.xr.setHz(90); });
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  await step('frame rate: the read-out says "NN fps of RR Hz" and is coloured by the session\'s rate (green within 3 %, amber within 20 %, else red); without a rate as before', async () => {
    const bad = [];
    await start();
    const look = v => fp.evaluate(async v => { HOST.xr.setFps(true); HOST.collab.fpsTest(v); window.__fp.step(1); const S = HOST.collab.overlay().fps; return { text: S.text, col: S.col, vis: S.mesh.visible }; }, v);
    const G = '#3ee08f', A = '#ffb43b', Rd = '#ff7a59';
    for (const [v, col] of [[90, G], [88, G], [86, A], [72, A], [71, Rd], [40, Rd]]) {
      const r = await look(v);
      if (!r.vis || !r.text.startsWith(v + ' fps of 90 Hz') || r.col !== col) bad.push(`${v} of 90: ${JSON.stringify(r)} (want ${col})`);
    }
    await end();
    await start({ api: false });
    for (const [v, col] of [[72, G], [60, A], [50, Rd]]) {
      const r = await look(v);
      if (!r.text.startsWith(v + ' fps · ') && !r.text.startsWith(v + ' fps\n') || /Hz/.test(r.text.split('\n')[0]) || r.col !== col) bad.push(`${v} with no rate known: ${JSON.stringify(r)} (want ${col})`);
    }
    await fp.evaluate(() => HOST.xr.setFps(false));
    await end();
    await fp.evaluate(() => { window.__fp.o.api = true; });
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  // a room on this device with every story's station (Arrange all), the studio, All stories and Back to
  // the lobby; the headset lined up on its floor, in no circle
  await step('frame rate: station cards: each drawn once, at most one a frame, the nearest first, saying only their title and how many people are there; playing, pausing, pointing at one and carrying it draw nothing (its edge lit instead); someone walking into a circle draws its card once more; back faces hidden while the head is known', async () => {
    const bad = [];
    await open('airports&s=LCL&peer=off');
    await fp.waitForFunction(() => HOST.collab.code === 'LCL' && HOST.collab.local && HOST.collab.status === 'open', null, { timeout: 30000 });
    await fp.evaluate(() => { const c = HOST.collab; c.arrange({ x: 0, z: 0, yaw: 0 }); c.add('studio', { x: 3.2, z: 1.0, yaw: 0 }); c.add('all', { x: -1.6, z: 2.2, yaw: Math.PI }); c.add('lobby', { x: 0, z: 0, yaw: 0 }); });
    await fp.waitForFunction(() => HOST.collab.stations().length === HOST.list.length + 3 && !HOST.collab.internals().pending.size, null, { timeout: 10000 });
    // (each frame: how many cards were drawn in it; the uploads of the cards in view, three.js sending only what it draws;
    // F.point: a station pointed at, as a controller's ray would (an index no controller has, so the story's rays leave it);
    // F.walk: someone at a station, their presence kept fresh)
    await fp.evaluate(() => { const F = window.__fp; F.count = true; F.up = []; F.drawsPF = []; F.drawsAt = 0; F.order = []; F.seen = new Map(); F.point = ''; F.walk = '';
      F.onFrame = () => {
        const O = HOST.collab.overlay(), C = HOST.collab.internals(), n = O && O.cards ? [...O.cards.values()].reduce((a, c) => a + (c.drawn || 0), 0) : 0; F.drawsPF.push(n - F.drawsAt); F.drawsAt = n;
        if (O && O.cards) for (const [id, c] of O.cards) if ((c.drawn || 0) !== (F.seen.get(id) || 0)) { F.seen.set(id, c.drawn || 0); F.order.push(id); }
        if (F.point) C.hov.set(7, { target: { kind: 'station', id: F.point }, at: performance.now() }); else C.hov.delete(7);
        if (F.walk) C.pres.set('zz-walker', { id: 'zz-walker', st: F.walk, at: performance.now(), head: [0, 1.6, -2, 0, 0, 0, 1], hands: [] });
      }; });
    await start();
    // every card that shows (the lobby's at your feet fades away) shown and drawn once, one a frame, nearest first (each
    // drawn card in view uploaded in its own frame, never two in one)
    const shows = 'c => c.mesh.material.opacity > 0.02';
    const n = await fp.evaluate(s => window.__fp.runUntil(() => { const O = HOST.collab.overlay(), on = [...O.cards.values()].filter(eval(s)); return HOST.room.aligned && on.length > 15 && on.every(c => c.mesh.visible); }, 40000), shows);
    await run(300);
    const c0 = await fp.evaluate(s => { const O = HOST.collab.overlay(), F = window.__fp, cards = F.up.map(u => u.filter(x => x === 'texImage2D 560x330').length), on = [...O.cards.values()].filter(eval(s));
      return { aligned: HOST.room.aligned, n: on.length, shown: on.filter(c => c.mesh.visible).length, most: Math.max(0, ...cards), frames: cards.length, total: cards.reduce((a, b) => a + b, 0), drawsMost: Math.max(0, ...F.drawsPF), drawsAll: F.drawsPF.reduce((a, b) => a + b, 0),
        backs: [...O.cards.values()].filter(c => c.back.visible).length, hitBacks: [...O.cards.values()].filter(c => O.hit.includes(c.back)).length, drawn: on.map(c => c.drawn || 0),
        // (what each says: its kind or story, its kicker, its title, how many are there)
        says: [...O.cards].filter(([id, c]) => c.sig).map(([id, c]) => { const st = HOST.collab.stations().find(x => x.id === id); return { id, kind: st.kind || '', story: st.story, on: eval(s)(c), sig: c.sig.split('|') }; }),
        edges: [...O.cards.values()].filter(c => c.edge.visible).length, hitEdges: [...O.cards.values()].filter(c => O.hit.includes(c.edge)).length,
        // (how far from the head each card drawn first stood, in the order they were drawn: the nearest first)
        dist: F.order.map(id => { const s = HOST.collab.stations().find(x => x.id === id), h = HOST.room.internals().hr; return s ? +Math.hypot(s.x - h.x, s.z - h.z).toFixed(2) : -1; }) }; }, shows);
    if (!c0.aligned || c0.n < 16 || c0.shown !== c0.n) bad.push(`the cards did not all show in ${n} frames: ` + JSON.stringify(c0));
    if (c0.most > 1 || c0.drawsMost > 1 || c0.drawsAll < c0.n || !c0.total) bad.push(`${c0.drawsMost} cards were drawn and ${c0.most} sent to the GPU in one frame (${c0.drawsAll} drawn, ${c0.total} in view sent, in ${c0.frames} frames)`);
    if (c0.drawn.some(d => d !== 1)) bad.push('the cards were drawn more than once each: ' + JSON.stringify(c0.drawn));
    if (c0.backs || c0.hitBacks) bad.push(`${c0.backs} back faces shown, ${c0.hitBacks} pointable, with the head known`);
    if (c0.edges || c0.hitEdges) bad.push(`${c0.edges} edges lit with nothing pointed at, ${c0.hitEdges} pointable`);
    if (c0.dist.length < c0.n || c0.dist.some((d, k) => d < 0 || (k && d < c0.dist[k - 1] - 0.01))) bad.push('the cards were not drawn nearest first: ' + JSON.stringify(c0.dist));
    // what they say: four parts (its look, kicker, title, Nobody here), an All stories circle its own title
    const say = c0.says.filter(x => x.sig.length !== 4 || x.sig[3] !== 'Nobody here' || !x.sig[2] || (x.kind === 'all' && x.sig[2] !== 'All stories') || (!x.kind && x.sig[0] !== x.story));
    if (say.length) bad.push('the cards say ' + JSON.stringify(say));
    const story = c0.says.filter(x => x.on && !x.kind && x.story !== 'studio').map(x => x.id);
    const drawnNow = () => fp.evaluate(() => Object.fromEntries([...HOST.collab.overlay().cards].map(([id, c]) => [id, c.drawn || 0])));
    const sent = () => fp.evaluate(() => { const u = window.__fp.up.map(x => x.filter(y => y === 'texImage2D 560x330').length); window.__fp.up = []; return { sent: u.reduce((a, b) => a + b, 0), frames: u.length }; });
    const same = (a, b) => Object.keys(a).filter(id => a[id] !== b[id]);
    // every story's station playing, then paused at 1:03: no card drawn again or sent to the GPU
    const d0 = await drawnNow(); await sent();
    await fp.evaluate(() => { const c = HOST.collab, now = c.now ? c.now() : Date.now(); c.publish(c.stations().filter(s => !s.kind && s.story !== 'studio').map(s => ['st.' + s.id + '.play', { mode: 'story', t: 3, playing: true, at: now }])); });
    await run(2600);
    const d1 = await drawnNow(), s1 = await sent();
    if (same(d0, d1).length || s1.sent) bad.push(`while every story played, ${same(d0, d1).length} cards were drawn again and ${s1.sent} sent to the GPU in ${s1.frames} frames over 2.6 s`);
    await fp.evaluate(() => { const c = HOST.collab, now = c.now ? c.now() : Date.now(); c.publish(c.stations().filter(s => !s.kind && s.story !== 'studio').map(s => ['st.' + s.id + '.play', { mode: 'story', t: 63, playing: false, at: now }])); });
    await run(1500);
    const d2 = await drawnNow(), s2 = await sent();
    if (same(d1, d2).length || s2.sent) bad.push(`paused, ${same(d1, d2).length} cards were drawn again and ${s2.sent} sent to the GPU`);
    // pointed at: its edge lit, the card not drawn again; let go, the edge goes
    const pid = story[0];
    await fp.evaluate(id => { window.__fp.point = id; }, pid);
    await run(1000);
    const pt = await fp.evaluate(id => { const c = HOST.collab.overlay().cards.get(id); return { edge: c.edge.visible, op: +c.edge.material.opacity.toFixed(2), hover: c.hover, others: [...HOST.collab.overlay().cards].filter(([k, x]) => k !== id && x.edge.visible).length }; }, pid);
    await fp.evaluate(() => { window.__fp.point = ''; });
    await run(500);
    const ptOff = await fp.evaluate(id => HOST.collab.overlay().cards.get(id).edge.visible, pid);
    const d3 = await drawnNow(), s3 = await sent();
    if (!pt.edge || pt.op < 0.5 || !pt.hover || pt.others || ptOff) bad.push('pointed at, its edge: ' + JSON.stringify(pt) + ', let go ' + ptOff);
    if (same(d2, d3).length || s3.sent) bad.push(`pointing at a card drew ${same(d2, d3).length} cards again and sent ${s3.sent} to the GPU`);
    // carried by the grip (the right controller's squeezestart while it points at the card, its grip held): its edge lit,
    // the station moving, no card drawn again; put down, the edge goes
    const cid = story[1];
    const st0 = await fp.evaluate(id => { const s = HOST.collab.stations().find(x => x.id === id); return [s.x, s.z]; }, cid);
    await fp.evaluate(id => { const F = window.__fp, src = F.session.inputSources[0]; HOST.collab.internals().hov.set(0, { target: { kind: 'station', id }, at: performance.now() }); src.gamepad.buttons[1].pressed = true; src.gamepad.buttons[1].value = 1;
      F.session.dispatchEvent(Object.assign(new Event('squeezestart'), { inputSource: src })); }, cid);
    await run(800);
    const cr = await fp.evaluate(id => { const O = HOST.collab.overlay(), c = O.cards.get(id); return { edge: c.edge.visible, held: O.rings.get(id).g.scale.x > 1.1, grab: window.__collabLog.some(e => e.ev === 'station grab' && e.st === id) }; }, cid);
    await fp.evaluate(() => { const F = window.__fp, src = F.session.inputSources[0]; src.gamepad.buttons[1].pressed = false; src.gamepad.buttons[1].value = 0; F.session.dispatchEvent(Object.assign(new Event('squeezeend'), { inputSource: src })); });
    await run(500);
    const crOff = await fp.evaluate(id => { const O = HOST.collab.overlay(); return { edge: O.cards.get(id).edge.visible, held: O.rings.get(id).g.scale.x > 1.1, put: window.__collabLog.some(e => e.ev === 'station put' && e.st === id) }; }, cid);
    const d4 = await drawnNow(), s4 = await sent();
    if (!cr.edge || !cr.held || !cr.grab || crOff.edge || crOff.held || !crOff.put) bad.push('carried, its edge: ' + JSON.stringify(cr) + ', put down: ' + JSON.stringify(crOff) + ' (it stood at ' + st0 + ')');
    if (same(d3, d4).length || s4.sent) bad.push(`carrying a station drew ${same(d3, d4).length} cards again and sent ${s4.sent} to the GPU`);
    // someone walks into a circle: its card drawn once more (1 person here), no other; out again, once more (Nobody here)
    await fp.evaluate(id => { const C = HOST.collab.internals(); if (!C.members.some(m => m.id === 'zz-walker')) C.members.push({ id: 'zz-walker', name: 'Walker', color: '#ff8a65', kind: 'vr', here: true }); window.__fp.walk = id; }, pid);
    await run(4000, `() => HOST.collab.overlay().cards.get(${JSON.stringify(pid)}).sig.split('|')[3] === '1 person here'`); await run(800);
    const w1 = await fp.evaluate(id => HOST.collab.overlay().cards.get(id).sig.split('|')[3], pid), d5 = await drawnNow(), s5 = await sent();
    if (w1 !== '1 person here' || JSON.stringify(same(d4, d5)) !== JSON.stringify([pid]) || d5[pid] !== d4[pid] + 1 || s5.sent > 1) bad.push(`someone walked into a circle: its card says ${w1}, drawn ${d5[pid] - d4[pid]} times more, ${same(d4, d5).length} cards drawn again, ${s5.sent} sent to the GPU`);
    await fp.evaluate(() => { const C = HOST.collab.internals(); window.__fp.walk = ''; C.pres.delete('zz-walker'); C.members = C.members.filter(m => m.id !== 'zz-walker'); });
    await run(4000, `() => HOST.collab.overlay().cards.get(${JSON.stringify(pid)}).sig.split('|')[3] === 'Nobody here'`); await run(500);
    const d6 = await drawnNow();
    if (JSON.stringify(same(d5, d6)) !== JSON.stringify([pid]) || d6[pid] !== d5[pid] + 1) bad.push(`they walked out: ${same(d5, d6).length} cards drawn again (${d6[pid] - d5[pid]} times its own)`);
    await fp.evaluate(() => { window.__fp.onFrame = null; HOST.collab.internals().hov.delete(7); });
    await end();
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  await step('frame rate: the menu: the Debug tab\'s read-outs sent line by line as the frame rate changes, the whole menu not (the row on the GPU the canvas\'s); people walking into circles redraw only Circles', async () => {
    const bad = [];
    await start();
    await fp.evaluate(async () => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('debug'); HOST.collab.stripMs(0); await window.__fp.runUntil(null, 400); window.__fp.up = []; });
    const s0 = await fp.evaluate(() => HOST.collab.strip());
    if (!s0.lines || !s0.lines.some(l => l.startsWith('Frame rate: '))) bad.push('the Debug tab has no read-outs: ' + JSON.stringify(s0));
    // the frame rate changes three times (a frame each, after the second's own count would)
    const rows = await fp.evaluate(async () => {
      const O = HOST.collab.overlay(), S = O.panel, R = HOST.renderer, gl = R.getContext(), out = [];
      const gpu = (x, y, w, h) => {   // (the menu's texture as the GPU has it: a row read back, top row first, as on the canvas)
        const wt = R.properties.get(S.tex).__webglTexture, prev = gl.getParameter(gl.FRAMEBUFFER_BINDING), fb = gl.createFramebuffer(), px = new Uint8Array(w * h * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wt, 0);
        gl.readPixels(x, S.h - y - h, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.bindFramebuffer(gl.FRAMEBUFFER, prev); gl.deleteFramebuffer(fb);
        const o = new Uint8ClampedArray(w * h * 4); for (let r = 0; r < h; r++) o.set(px.subarray((h - 1 - r) * w * 4, (h - r) * w * 4), r * w * 4); return o;
      };
      // (how many pixels of two rows differ by more than 30 in a colour)
      const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 30 || Math.abs(a[i + 1] - b[i + 1]) > 30 || Math.abs(a[i + 2] - b[i + 2]) > 30) d++; return d; };
      for (const v of [61, 47, 88]) {
        const P = HOST.collab.strip(), k = P.lines.findIndex(l => l.startsWith('Frame rate: ')), x = P.x, y = P.at + k * P.lh, w = Math.ceil(P.w), h = P.lh;
        const before = S.ctx.getImageData(x, y, w, h).data.slice(), v0 = S.tex.version;
        HOST.collab.fpsTest(v); window.__fp.step(2);
        const after = S.ctx.getImageData(x, y, w, h).data, g = gpu(x, y, w, h), P2 = HOST.collab.strip();
        out.push({ v, line: P2.lines[k], ver: S.tex.version - v0, rows: P2.rows - P.rows, patched: P2.patched - P.patched, canvasChanged: diff(before, after), gpuVsCanvas: diff(g, after), gpuVsOld: diff(g, before) });
      }
      return { out, up: window.__fp.up.flat() };
    });
    for (const r of rows.out) {
      if (!r.line.startsWith('Frame rate: ' + r.v + ' frames a second · the headset at 90 Hz')) bad.push('the line says ' + r.line + ' for ' + r.v);
      if (r.ver || !r.patched || !(r.canvasChanged > 20) || r.gpuVsCanvas > 2 || !(r.gpuVsOld > 20)) bad.push('the read-out row ' + JSON.stringify(r));
    }
    const whole = rows.up.filter(x => x === 'texImage2D 720x1920').length, part = rows.up.filter(x => /^texSubImage2D 652x30$/.test(x)).length;
    if (whole || part < 3) bad.push(`as the frame rate changed: the whole menu sent ${whole} times, its row ${part} times (${rows.up.join(', ')})`);
    // presence: someone at a station, then another: on Settings and Debug nothing drawn again, on Circles the menu is
    const ver = tab => fp.evaluate(async tab => {
      const C = HOST.collab.internals(), S = HOST.collab.overlay().panel;
      HOST.collab.menuTab(tab); window.__fp.step(2);
      const v0 = (S.draws || 0), st = HOST.collab.stations()[0].id, st2 = HOST.collab.stations()[1].id;   // (v145: a whole redraw after the first is sent as a patch, so the texture's version no longer moves: count the draws)
      if (!C.members.some(m => m.id === 'zz-walker')) C.members.push({ id: 'zz-walker', name: 'Walker', color: '#ff8a65', kind: 'vr', here: true });
      window.__fp.step(1);
      const v1 = (S.draws || 0);
      // (v222: a change from outside the menu is looked for at most every 100 ms, so each walk waits that long before its frames)
      for (const s of [st, st2]) { C.pres.set('zz-walker', { id: 'zz-walker', st: s, at: performance.now(), head: [0, 1.6, -2, 0, 0, 0, 1], hands: [] }); await new Promise(r => setTimeout(r, 120)); window.__fp.step(2); }
      return [v1 - v0, (S.draws || 0) - v1];
    }, tab);
    const vs = await ver('settings'), vd = await ver('debug'), vc = await ver('circles');
    if (vs[1] || vd[1]) bad.push(`someone walking between circles drew the Settings tab ${vs[1]} and the Debug tab ${vd[1]} times`);
    if (!(vc[1] >= 2)) bad.push(`someone walking between circles drew the Circles tab ${vc[1]} times (not each time)`);
    // and the Debug tab well under the canvas: its height as drawn
    const hd = await fp.evaluate(() => { HOST.collab.menuTab('debug'); window.__fp.step(2); return HOST.collab.overlay().panel.vis; });
    console.log('      (the Debug tab in a room on this device with 20 stations is ' + hd + ' px tall)');
    if (hd > 1500) bad.push('the Debug tab is ' + hd + ' px tall');
    await fp.evaluate(() => { HOST.collab.stripMs(200); HOST.collab.panelOpen(false); window.__fp.count = false; });
    await end();
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  await step('frame rate: Foveation (as the story sets it, 0, 0.5, 1; set on the layer after the story\'s frame, once each) and Resolution (100, 90, 80 %, from the next session); kept, set by a link', async () => {
    const bad = [];
    await open('airports');
    if (await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale()].join()) !== 'auto,auto') bad.push('the defaults are ' + await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale()].join()));
    // (v145: auto is the default; the v136 flow starts from the story's own value and a scale of 1, set by hand, which win over auto)
    await fp.evaluate(() => { HOST.xr.setFov('story'); HOST.xr.setScale(1); });
    await start();
    const f0 = await fp.evaluate(() => window.__fp.fov.slice()), init0 = await fp.evaluate(() => window.__fp.layerInit);
    if (f0.join() !== '0.5' || !init0 || init0.framebufferScaleFactor !== 1) bad.push('as the story sets it: foveation set ' + JSON.stringify(f0) + ', the layer ' + JSON.stringify(init0));
    const seen = [];
    for (let k = 0; k < 4; k++) {
      await press('fov');
      const r = await fp.evaluate(async () => { const n = window.__fp.fov.length; await window.__fp.runUntil(null, 150); return { label: HOST.collab.menuFind('fov') && HOST.collab.menuFind('fov').label, sets: window.__fp.fov.slice(), now: HOST.xr.fovNow(), fov: HOST.xr.fov(), more: window.__fp.fov.length - n }; });
      seen.push(r);
    }
    const sets = seen[3].sets, labels = seen.map(r => r.label).join('|');
    if (labels !== 'Foveation: 0|Foveation: 0.5|Foveation: 1|Foveation: auto') bad.push('the row went ' + labels);
    // (0.5, then 0, 0.5, 1 and the story's 0.5 back: each set once, nothing set frame after frame)
    if (sets.slice(0, 4).join() !== '0.5,0,0.5,1' || seen.some(r => r.more)) bad.push('foveation set ' + JSON.stringify(sets) + ' (more frame by frame: ' + seen.map(r => r.more) + ')');
    // a story that sets its own again (as one taking over the session does) is set back
    await fp.evaluate(() => HOST.xr.setFov(0));
    await fp.evaluate(async () => { const bl = HOST.session.renderState.baseLayer; bl.fixedFoveation = 0.5; await window.__fp.runUntil(null, 150); });
    if (await fp.evaluate(() => HOST.xr.fovNow()) !== 0) bad.push('a story\'s own foveation was not set back: ' + await fp.evaluate(() => HOST.xr.fovNow()));
    // Resolution: each press the next, from the next session
    const rs = [];
    for (let k = 0; k < 2; k++) { await press('scale'); rs.push(await label('scale') + ' ' + await fp.evaluate(() => HOST.xr.scale() + '/' + HOST.xr.scaleNow())); }
    if (rs.join('|') !== 'Resolution: 90 % 0.9/1|Resolution: 80 % 0.8/1') bad.push('the resolution row went ' + rs.join(' -> '));
    await fp.evaluate(() => HOST.xr.setScale(0.9));
    await end();
    await start();
    const init1 = await fp.evaluate(() => window.__fp.layerInit), now1 = await fp.evaluate(() => [HOST.xr.scale(), HOST.xr.scaleNow(), HOST.xr.fov(), HOST.xr.fovNow()]);
    if (!init1 || init1.framebufferScaleFactor !== 0.9 || now1.join() !== '0.9,0.9,0,0') bad.push('the next session: the layer ' + JSON.stringify(init1) + ', ' + JSON.stringify(now1));
    await end();
    // kept across a reload; links
    await open('airports');
    const k1 = await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale(), localStorage.getItem('xrFov'), localStorage.getItem('xrScale')].join());
    if (k1 !== '0,0.9,0,0.9') bad.push('not kept across a reload: ' + k1);
    await open('airports&fov=1&scale=80');
    const k2 = await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale()].join());
    await open('airports&fov=story&scale=1');
    const k3 = await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale()].join());
    if (k2 !== '1,0.8' || k3 !== 'story,1') bad.push('links: #fov=1&scale=80 gave ' + k2 + ', #fov=story&scale=1 ' + k3);
    if (bad.length) errors.push(...bad.map(b => 'frame rate: ' + b));
  });
  await ctx.close();
});
// People's bodies (v164, --only bodies; the owner, 18 November 2026: "body with feet possible for everyone even just
// headset and controllers"): a pretend Quest (FPS_FAKE: three.js r128's own WebXR path, its floor 1.6 m under the head)
// in a room on this device, others fed through HOST.collab.presIn as if heard. A
// person walking a curve with grips is one body in one draw (and its glows in one more, however many people), their
// planted feet on the floor, stepping by turns and never both up, both planted once they stand; four people still two
// draws; Bodies off gives heads and hands; a jump of 3 m plants the feet again under them; My body off by default, on
// your own body drawn (the self flag, the head and neck folded away, its feet on the floor under you); in AR (the session
// made AR as it runs: a pretend headset has no spots to line up by) a person in the room gets no body and one elsewhere
// does, and My body none; (v299) a person behind the headset or 3 m to its side is neither solved nor drawn, one ahead
// is, and one beside the view whose hand reaches into it is. bodies.js and ik.js are loaded on demand: the first body
// waits for them
block('bodies', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 200 } });
  const bp = await ctx.newPage();
  bp.on('pageerror', e => errors.push('bodies: ' + (e.stack || e.message)));
  bp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('bodies: ' + m.text()); });
  await bp.addInitScript(FPS_FAKE);
  const open = async (mode) => {
    await bp.goto('about:blank', { timeout: 90000 });
    await bp.goto(base + 'index.html#airports&s=BDY&peer=off', { timeout: 90000 });
    await bp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    await bp.waitForFunction(() => HOST.collab.code === 'BDY' && HOST.collab.local && HOST.collab.status === 'open', null, { timeout: 30000 });
    await bp.evaluate(mode => HOST.cur.peek('xrStart("' + mode + '")'), mode);
    await bp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await bp.evaluate(() => window.__fp.runUntil(() => HOST.room.aligned, 5000));
  };
  // people fed for a while of real time (the shell's frames are timed by the clock: a frame each few ms, as fast as this
  // machine draws them; the relay's time stamped): ids and where each is at time t, the seconds since the first feed (a
  // function's text: { x, z, yaw, h, g: false for no grips }); each frame's bodies' info for the ids in watch kept
  const feed = (people, secs, watch) => bp.evaluate(async ([people, secs, watch]) => {
    const C = HOST.collab, F = window.__fp, T = THREE, W = window.__bw = window.__bw || { t0: performance.now() - 1 };
    const q = yaw => new T.Quaternion().setFromEuler(new T.Euler(-0.1, Math.PI + yaw, 0, 'YXZ')).toArray();
    const grip = (b, s) => { const R = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), b.yaw), p = new T.Vector3(0.2 * s, 1.0, 0.25).applyQuaternion(R);
      // (held naturally, as the smoke test's HOLD(b.yaw + Math.PI, 0): the grips' -z ahead, +y up, facing as the head)
      return [b.x + p.x, p.y, b.z + p.z, ...new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), b.yaw + Math.PI).toArray()]; };
    const fns = people.map(P => new Function('t', 'return (' + P.at + ')(t)'));
    const seen = [], end = performance.now() + secs * 1000;
    for (let k = 0; performance.now() < end; k++) {
      W.t = (performance.now() - W.t0) / 1000;
      const ts = Math.round(C.now());
      // (each person's place is given as seen from the head at the origin facing -z: put where the seat has this head,
      // window.__xrSeat, so the same person stands as far ahead of it; with the seat at the origin nothing moves)
      people.forEach((P, i) => { const b0 = fns[i](W.t), S = window.__xrSeat, sp = S.p({ x: b0.x, y: 0, z: b0.z }), b = Object.assign({}, b0, { x: sp.x, z: sp.z, yaw: b0.yaw + S.yaw }); C.presIn(P.id, { st: '', head: [b.x, b.h || 1.62, b.z, ...q(b.yaw)], hands: [], g: b.g === false ? [null, null] : [grip(b, 1), grip(b, -1)], ts }); });
      F.step(1);
      if (HOST.collab.menu) HOST.collab.panelOpen(false);
      const O = C.overlay().people;
      seen.push(Object.fromEntries([['t', W.t]].concat((watch || []).map(id => { const o = O.get(id); return [id, o ? { body: !!o.asBody, avatar: o.avatar.visible, head: o.e && o.e.p.toArray(), info: o.body ? HOST.bodies.info(o.body) : null } : null]; }))));
      await new Promise(r => setTimeout(r, 4));
    }
    return seen;
  }, [people, secs, watch]);
  const forget = () => bp.evaluate(() => { HOST.collab.internals().pres.clear(); window.__fp.step(2); });
  const state = () => bp.evaluate(() => { const s = HOST.collab.bodyState(), m = HOST.bodies && HOST.bodies.meshes(), O = HOST.collab.overlay(), C = HOST.collab.internals();
    const I = m && m.body ? m.body.geometry.attributes.aInst.array : null;
    return Object.assign(s, { heads: O && O.people ? [...O.people.values()].filter(o => o.avatar.visible && !o.asBody).length : 0, count: m && m.body ? m.body.geometry.instanceCount : 0,
      seat: [window.__xrSeat.x, window.__xrSeat.z], selfRows: I ? Array.from({ length: m.body.geometry.instanceCount }, (_, k) => I[k * 4 + 2]).filter(v => v === 1).length : 0, myBody: HOST.xr.body(), stored: localStorage.getItem('xrBody') }); });
  // (draws a frame: each of the two meshes' renders over n frames, by the pretend headset's two eyes)
  const draws = n => bp.evaluate(n => { const a = HOST.bodies.stats().calls; window.__fp.step(n); const b = HOST.bodies.stats().calls; return { body: (b.body - a.body) / n / 2, halo: (b.halo - a.halo) / n / 2 }; }, n);
  // (standing until 0.6 s, then 2.75 m along an arc of 2.2 m at 0.55 m/s, turning with it, then standing from 5.6 s)
  const WALK = 't => { const a = Math.min(Math.max(t - 0.6, 0), 5) * 0.25; return { x: -1 + 2.2 * Math.sin(a), z: -2 - 2.2 * (1 - Math.cos(a)), yaw: Math.PI / 2 + a }; }';

  await step('bodies: a person walking a curve with grips is one body (loaded on demand): one draw for the bodies, one for their glows; the planted feet on the floor, steps by turns, never both feet up; standing, both planted; four people still two draws', async () => {
    const bad = [];
    await open('immersive-vr');
    const s0 = await state();
    if (s0.ready || s0.myBody || s0.stored !== null || !s0.on) bad.push('before anyone: ' + JSON.stringify({ ready: s0.ready, my: s0.myBody, stored: s0.stored, on: s0.on }) + ' (want bodies on, not loaded yet, My body off and unset)');
    await feed([{ id: 'w1', at: WALK }], 0.2);
    await bp.waitForFunction(() => HOST.collab.bodyState().ready || !!HOST.collab.bodyState().err, null, { timeout: 20000 });
    await bp.evaluate(() => { window.__bw = null; });   // (the walk's clock from now)
    const seen = await feed([{ id: 'w1', at: WALK }], 7.4, ['w1']);
    const s1 = await state(), d1 = await draws(10);
    if (!s1.ready || s1.err || !s1.can) bad.push('bodies.js not ready: ' + JSON.stringify({ ready: s1.ready, can: s1.can, err: s1.err }));
    if (s1.count !== 1 || s1.heads !== 0 || !s1.stats || s1.stats.n !== 1) bad.push(`one person: ${s1.count} body instances, ${s1.heads} heads (want 1 body, no head)`);
    if (d1.body !== 1 || d1.halo !== 1) bad.push('the draws a frame (an eye): ' + JSON.stringify(d1) + ' (want one for the bodies, one for their glows)');
    // the walk (0.6 to 5.6 s): the planted feet on the floor, which foot lifts each time (by turns), frames with both up
    let lifts = [], both = 0, low = 1, high = 0, last = null;
    seen.forEach(f => {
      const I = f.w1 && f.w1.info;
      if (!I || !I.on.length || f.t > 6.2) return;
      if (!f.w1.body) both += 1000;
      if (!I.on[0] && !I.on[1]) both++;
      I.on.forEach((o, i) => { if (o) { low = Math.min(low, I.feet[i][1]); high = Math.max(high, I.feet[i][1]); } if (last && last[i] && !o) lifts.push(i); });
      last = I.on.slice();
    });
    const turns = lifts.slice(1).filter((s, i) => s !== lifts[i]).length / Math.max(1, lifts.length - 1);
    console.log(`      (walking 2.75 m: ${lifts.length} steps, ${Math.round(turns * 100)} % by turns, ${both} frames with both feet up; the planted ankles ${low.toFixed(3)} to ${high.toFixed(3)} m up; ${seen.length} frames)`);
    if (lifts.length < 6 || turns < 0.8 || both) bad.push('walking 2.75 m along a curve: ' + JSON.stringify({ steps: lifts.length, byTurns: turns, bothUp: both }) + ' (want 6 steps at least, 80 % by turns, never both feet up)');
    if (!(low > 0.05 && high < 0.12)) bad.push(`the planted feet (their ankles) from ${low.toFixed(3)} to ${high.toFixed(3)} m over the floor (want on the floor: 5 to 12 cm)`);
    // standing (5.6 s on): both planted after a second, no step in the last two
    const stand = seen.filter(f => f.t >= 6.6), I0 = stand[0] && stand[0].w1.info, I1 = stand[stand.length - 1] && stand[stand.length - 1].w1.info;
    if (!I0 || !I1 || !I1.on[0] || !I1.on[1] || I1.steps !== I0.steps || stand.some(f => !f.w1.info.on[0] || !f.w1.info.on[1])) bad.push('standing again: ' + JSON.stringify({ first: I0 && I0.on, last: I1 && I1.on, steps: [I0 && I0.steps, I1 && I1.steps] }) + ' (want both planted, no steps)');
    // four people: four instances, still two draws
    await feed(['w1', 'p2', 'p3', 'p4'].map((id, i) => ({ id, at: `t => ({ x: ${-1.5 + i}, z: -2.5, yaw: 0, g: ${i !== 3} })` })), 1);
    const s4 = await state(), d4 = await draws(10);
    // (what a body costs here, SwiftShader's machine: the solver and the bones' row, a person a frame; the frame's draw calls)
    const cost = await bp.evaluate(() => { const B = HOST.bodies, add = B.add; let ms = 0, n = 0; B.add = (b, I) => { const t = performance.now(), r = add(b, I); ms += performance.now() - t; n++; return r; };
      try { window.__fp.step(60); } finally { B.add = add; } return { perPerson: ms / Math.max(1, n), n }; });
    console.log(`      (four bodies: ${cost.perPerson.toFixed(3)} ms a person a frame to pose and write, over ${cost.n}; draws an eye a frame: bodies ${d4.body}, glows ${d4.halo})`);
    if (s4.count !== 4 || s4.heads !== 0) bad.push(`four people: ${s4.count} body instances, ${s4.heads} heads`);
    if (d4.body !== 1 || d4.halo !== 1) bad.push('four people, the draws a frame (an eye): ' + JSON.stringify(d4));
    const one = await bp.evaluate(() => { const o = HOST.collab.overlay().people.get('p4'); return o && o.body ? HOST.bodies.info(o.body).hands : null; });
    if (!one || one[0] !== 0 || one[1] !== 0) bad.push('a person with no grips: their hands not hanging: ' + JSON.stringify(one));
    // (v216) controllers held naturally ahead (facing +z here, turned by the seat's yaw as feed turns the person): both
    // hands point ahead along them, the palms in
    const way = await bp.evaluate(() => { const o = HOST.collab.overlay().people.get('w1'); const I = o && o.body ? HOST.bodies.info(o.body) : null; return I ? { aim: I.aim, palm: I.palm } : null; });
    const Y = await bp.evaluate(() => window.__xrSeat.yaw), turn = v => [Math.cos(Y) * v[0] + Math.sin(Y) * v[2], v[1], -Math.sin(Y) * v[0] + Math.cos(Y) * v[2]];
    if (!way || !AIM_OK(way.aim[0], turn([0, 0, 1]), 20) || !AIM_OK(way.aim[1], turn([0, 0, 1]), 20) || !AIM_OK(way.palm[0], turn([-1, 0, 0]), 30) || !AIM_OK(way.palm[1], turn([1, 0, 0]), 30)) bad.push('controllers held naturally ahead: the hands not along them, palms in: ' + JSON.stringify(way));
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });

  await step('bodies: Bodies off draws heads and hands (the menu\'s This headset row, kept), on again bodies; a jump of 3 m plants the feet again under the person', async () => {
    const bad = [];
    const press = id => bp.evaluate(id => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); window.__fp.step(2); HOST.collab.panelOpen(false); return r ? r.label : null; }, id);
    const l0 = await press('bodies');
    const ppl = ['w1', 'p2', 'p3', 'p4'].map((id, i) => ({ id, at: `t => ({ x: ${-1.5 + i}, z: -2.5, yaw: 0 })` }));
    await feed(ppl, 0.3);
    const s1 = await state(), kept = await bp.evaluate(() => localStorage.getItem('collabBodies'));
    if (l0 !== 'Bodies: on' || s1.on || s1.count !== 0 || s1.heads !== 4 || kept !== 'off') bad.push('Bodies off: ' + JSON.stringify({ label: l0, on: s1.on, bodies: s1.count, heads: s1.heads, kept }) + ' (want no bodies, four heads, kept as off)');
    const l1 = await press('bodies');
    await feed(ppl, 0.3);
    const s2 = await state();
    if (l1 !== 'Bodies: off' || !s2.on || s2.count !== 4 || s2.heads !== 0) bad.push('Bodies on again: ' + JSON.stringify({ label: l1, bodies: s2.count, heads: s2.heads }));
    // a jump: standing, then 3 m away at once; the feet at the new place within a frame of it showing, no steps walked there
    await feed([{ id: 'w1', at: 't => ({ x: -1.5, z: -2.5, yaw: 0 })' }], 1);
    const j = await feed([{ id: 'w1', at: 't => ({ x: 1.5, z: -2.5, yaw: 0 })' }], 0.6, ['w1']);
    const J0 = await bp.evaluate(() => { const v = window.__xrSeat.p({ x: 1.5, y: 0, z: -2.5 }); return [v.x, v.z]; });   // (the new place, as feed puts it by the seat)
    const at = j.findIndex(f => f.w1 && f.w1.head && Math.hypot(f.w1.head[0] - J0[0], f.w1.head[2] - J0[1]) < 0.1), J = at >= 0 && j[Math.min(j.length - 1, at + 1)].w1.info, last = j[j.length - 1].w1.info;
    const under = J && J.feet.every(p => Math.hypot(p[0] - J0[0], p[2] - J0[1]) < 0.35);
    if (at < 0 || !under || !J.on[0] || !J.on[1] || last.steps > 1) bad.push('a jump of 3 m: ' + JSON.stringify({ shownAt: at, feet: J && J.feet.map(p => p.map(v => +v.toFixed(2))), on: J && J.on, steps: last && last.steps }) + ' (want both feet planted under the new place at once, not walked there)');
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });

  await step('bodies: My body off by default; on (the Settings row, kept), your own body is drawn too, its head and neck folded away; off again, gone', async () => {
    const bad = [];
    const press = id => bp.evaluate(id => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); window.__fp.step(2); HOST.collab.panelOpen(false); return r ? r.label : null; }, id);
    await forget();
    const ppl = [{ id: 'w1', at: 't => ({ x: 0, z: -2.5, yaw: 0 })' }];
    await feed(ppl, 0.3);
    const s0 = await state();
    if (s0.myBody || s0.self || s0.count !== 1 || s0.selfRows) bad.push('My body off by default: ' + JSON.stringify({ my: s0.myBody, self: !!s0.self, bodies: s0.count }));
    const l0 = await press('mybody');
    await feed(ppl, 1);
    const s1 = await state();
    if (l0 !== 'My body: off' || !s1.myBody || s1.stored !== 'on' || s1.count !== 2 || s1.selfRows !== 1 || !s1.self) bad.push('My body on: ' + JSON.stringify({ label: l0, my: s1.myBody, stored: s1.stored, bodies: s1.count, selfRows: s1.selfRows }));
    else {
      const S = s1.self;
      if (!(S.neck < 0.001)) bad.push('your own body\'s head and neck not folded away: the neck scaled ' + S.neck);
      if (!S.on[0] || !S.on[1] || !S.feet.every(p => p[1] - s1.selfFloor > 0.05 && p[1] - s1.selfFloor < 0.12 && Math.hypot(p[0] - s1.seat[0], p[2] - s1.seat[1]) < 0.4)) bad.push('your own feet not on the floor under you: ' + JSON.stringify({ feet: S.feet, floor: s1.selfFloor }));
      if (!(S.hands[0] > 0.9 && S.hands[1] > 0.9)) bad.push('your own hands not on your controllers: ' + JSON.stringify(S.hands));
    }
    const l1 = await press('mybody');
    await feed(ppl, 0.3);
    const s2 = await state();
    if (l1 !== 'My body: on' || s2.myBody || s2.count !== 1 || s2.selfRows) bad.push('My body off again: ' + JSON.stringify({ label: l1, my: s2.myBody, bodies: s2.count, selfRows: s2.selfRows }));
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });

  // (v299, shared.js bodySeen: each eye's four sides, widened by 5 degrees, against a capsule of 1.1 m round a body's head's
  // vertical) four people about the pretend headset (FPS_FAKE: 96 degrees each way), each facing it: one ahead is drawn;
  // one behind and one 3 m to its right (drawn before v299: a cone round the eye's diagonal and a 1.6 m ball took it in)
  // are neither solved nor drawn (bodies.js: away); one beside the view whose right hand reaches into it (the hand's fist
  // inside the view by 4 degrees or more, the body outside it) is drawn. Places in the head's frame, put by the seat
  await step('bodies: out of view (v299): a person behind the headset and one 3 m to its right are not drawn, one ahead is, and one beside the view whose hand reaches into it is', async () => {
    const bad = [];
    await forget();
    const r = await bp.evaluate(async () => {
      const C = HOST.collab, F = window.__fp, S = window.__xrSeat, T = THREE, c = Math.cos(S.yaw), n = Math.sin(S.yaw);
      // (a place in the head's frame and back: x to the right, -z ahead, y over the floor)
      const toHead = v => ({ x: c * (v[0] - S.x) - n * (v[2] - S.z), y: v[1], z: n * (v[0] - S.x) + c * (v[2] - S.z) });
      const face = (x, z) => new T.Quaternion().setFromEuler(new T.Euler(-0.1, Math.atan2(x, z) + S.yaw, 0, 'YXZ')).toArray();
      const P = { ahead: [0, -2.5], behind: [0, 3], right: [3, 0], hand: [2.5 * Math.sin(57 * Math.PI / 180), -2.5 * Math.cos(57 * Math.PI / 180)] };
      // (the hand's grip: 0.75 m from the person's vertical towards the middle of the view, square to the view's right side)
      const side = [-Math.cos(48 * Math.PI / 180), -Math.sin(48 * Math.PI / 180)], hp = P.hand, gp = [hp[0] + 0.75 * side[0], 1.45, hp[1] + 0.75 * side[1]];
      const t0 = performance.now();
      while (performance.now() - t0 < 900) {
        const ts = Math.round(C.now());
        for (const [id, [x, z]] of Object.entries(P)) {
          const q = face(x, z), h = S.p({ x, y: 0, z }), g = id === 'hand' ? S.p({ x: gp[0], y: gp[1], z: gp[2] }) : null;
          C.presIn('v' + id, { st: '', head: [h.x, 1.62, h.z, ...q], hands: [], g: [null, g ? [g.x, g.y, g.z, ...q] : null], ts });
        }
        F.step(1);
        await new Promise(r => setTimeout(r, 4));
      }
      const O = C.overlay().people, out = {};
      for (const id of Object.keys(P)) {
        const o = O.get('v' + id), B = o && o.body;
        out[id] = B ? { away: !!B.away, asBody: !!o.asBody, hand: B.H ? +B.H[1].w.toFixed(2) : null } : null;
      }
      // (the hand's fist and the body's middle in the head's frame: how far inside the view's right side, in degrees)
      const B = O.get('vhand') && O.get('vhand').body, inside = v => { const h = toHead(v); return 48 - Math.atan2(h.x, -h.z) * 180 / Math.PI; };
      out.fist = B ? +inside(HOST.bodies.point(B, 'rfist')).toFixed(1) : null;
      out.chest = B ? +inside(HOST.bodies.point(B, 'chest')).toFixed(1) : null;
      out.rows = HOST.bodies.stats().n;
      return out;
    });
    console.log(`      (ahead ${JSON.stringify(r.ahead)}, behind ${JSON.stringify(r.behind)}, 3 m right ${JSON.stringify(r.right)}, the hand ${JSON.stringify(r.hand)}: its fist ${r.fist} degrees inside the view, its chest ${r.chest}; ${r.rows} rows drawn)`);
    if (!r.ahead || r.ahead.away || !r.ahead.asBody) bad.push('the person ahead not drawn as a body: ' + JSON.stringify(r.ahead));
    if (!r.behind || !r.behind.away) bad.push('the person behind the headset drawn (want neither solved nor drawn): ' + JSON.stringify(r.behind));
    if (!r.right || !r.right.away) bad.push('the person 3 m to the right drawn (want neither solved nor drawn): ' + JSON.stringify(r.right));
    if (!(r.fist >= 4) || !(r.chest < 0)) bad.push(`the test's own: the hand's fist ${r.fist} degrees inside the view, its chest ${r.chest} (want the fist 4 or more inside, the chest outside)`);
    else if (!r.hand || r.hand.away || !r.hand.asBody) bad.push('the person beside the view whose hand reaches into it not drawn: ' + JSON.stringify(r.hand));
    if (r.rows !== 2) bad.push(`${r.rows} bodies drawn (want 2: ahead and the hand)`);
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });

  await step('bodies: in AR a person in the room with you gets no body (the real one is there), one elsewhere does; My body never in AR', async () => {
    const bad = [];
    await forget();
    await bp.evaluate(() => { window.__fp.session.environmentBlendMode = 'alpha-blend'; HOST.mode = 'immersive-ar'; });
    await bp.evaluate(() => { HOST.xr.setBody(true); const C = HOST.collab.internals(); C.members.push({ id: 'in1', name: 'Here', color: '#46d9ff', kind: 'ar', here: true }, { id: 'out1', name: 'Away', color: '#ff5ad9', kind: 'vr', here: false }); });
    const seen = await feed([{ id: 'in1', at: 't => ({ x: -0.6, z: -2, yaw: 0 })' }, { id: 'out1', at: 't => ({ x: 0.6, z: -2, yaw: 0 })' }], 1.2, ['in1', 'out1']);
    await bp.waitForFunction(() => HOST.collab.bodyState().ready, null, { timeout: 20000 });
    const f = (await feed([{ id: 'in1', at: 't => ({ x: -0.6, z: -2, yaw: 0 })' }, { id: 'out1', at: 't => ({ x: 0.6, z: -2, yaw: 0 })' }], 0.3, ['in1', 'out1'])).pop(), s = await state();
    if (!f.in1 || f.in1.body || f.in1.avatar) bad.push('in AR, a person in the room: ' + JSON.stringify(f.in1 && { body: f.in1.body, avatar: f.in1.avatar }) + ' (want neither a body nor a head)');
    if (!f.out1 || !f.out1.body) bad.push('in AR, a person elsewhere: no body ' + JSON.stringify(f.out1 && { body: f.out1.body, avatar: f.out1.avatar }));
    if (s.count !== 1 || s.selfRows) bad.push(`in AR: ${s.count} bodies, ${s.selfRows} of them your own (want one, theirs: My body is VR only)`);
    await bp.evaluate(() => { HOST.xr.setBody(false); window.__fp.session.environmentBlendMode = 'opaque'; HOST.mode = 'immersive-vr'; });
    if (seen.length < 10) bad.push('in AR: nothing fed');
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });
  // (v173, the tutorial's guide) a story's own set, on a page: HOST.needBodies() loads bodies.js; a set of two drawn by a
  // camera into a picture of its own, one figure with a look (the emblem hidden, lights dark, power 0.4, a flash); the
  // people's set's stats untouched by it; a figure with no look gives the same pixels (within 2 a channel) drawn by the
  // people's set, by a story's set, and by the people's set again with a story's set made, drawn and disposed meanwhile;
  // hiding the emblem changes the picture, hiding every part leaves it empty
  await step('bodies: a story\'s set: on a page, two figures in one draw with their own look; the people\'s set untouched, its pixels the same with or without another set', async () => {
    const bad = [], sp = await ctx.newPage();
    sp.on('pageerror', e => errors.push('bodies (a story\'s set): ' + (e.stack || e.message)));
    await sp.goto(base + 'index.html#airports', { timeout: 90000 });
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.renderer, null, { timeout: 60000 });
    const r = await sp.evaluate(async () => {
      const ready = await HOST.needBodies();
      if (!ready) return { ready };
      const L = HOST.bodies, T = THREE, R = HOST.renderer, w = 120, h = 150, rt = new T.WebGLRenderTarget(w, h);
      const cam = new T.PerspectiveCamera(40, w / h, 0.1, 20); cam.position.set(0.3, 1.1, 2.6); cam.lookAt(0, 0.95, 0); cam.updateMatrixWorld();
      const I = (x, look) => Object.assign({ head: [x, 1.62, 0, 0, 1, 0, 0], g: [null, null], floor: 0, toWorld: null, rgb: [0.27, 0.85, 1], self: false, dt: 0, jump: true }, look || {});
      const shot = sc => { const was = R.getRenderTarget(), xr = R.xr.enabled; R.xr.enabled = false; R.setRenderTarget(rt); R.setClearColor(0x000000, 1); R.clear(); R.render(sc, cam);
        const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, px); R.setRenderTarget(was); R.xr.enabled = xr; return px; };
      const diff = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
      const lit = a => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 30) n++; return n; };
      const people = look => { const sc = new T.Scene(), B = L.person('p1'); L.attach(sc); L.begin(5000); L.add(B, I(0, look)); L.end(); const px = shot(sc); sc.remove(L.meshes().body, L.meshes().halo); return px; };
      const story = look => { const sc = new T.Scene(), S = L.set(2); S.attach(sc); S.begin(5000); S.add(L.person('p1'), I(0, look)); S.end(); const px = shot(sc); S.dispose(); return px; };
      const a = people(), s0 = L.stats();
      // (two figures in a set of two, one with a look; a third refused: the cap)
      const sc = new T.Scene(), S = L.set(2);
      S.attach(sc); S.begin(5000);
      const added = [S.add(L.person('g1'), I(-0.4, { hide: 2, dark: 1 << 6, power: 0.4, flash: [5, 0.8] })), S.add(L.person('g2'), I(0.4)), S.add(L.person('g3'), I(0))];
      S.end(); const two = lit(shot(sc)), st = S.stats(), s1 = L.stats();
      S.dispose();
      const c = story(), a2 = people(), hid = story({ hide: 2 }), none = story({ hide: 511 });
      return { ready, added, n: st.n, cap: st.cap, calls: st.calls.body, two, same: JSON.stringify([s0.n, s0.cap, s0.calls, s0.parent]) === JSON.stringify([s1.n, s1.cap, s1.calls, s1.parent]),
        bySet: diff(a, c), again: diff(a, a2), hidden: diff(a, hid), empty: lit(none), lit: lit(a), disposed: S.stats().ok };
    });
    await sp.close();
    if (!r.ready) bad.push('HOST.needBodies() did not resolve true on a page');
    else {
      if (r.added.join() !== 'true,true,false' || r.n !== 2 || r.cap !== 2 || r.calls < 1 || r.two < 200) bad.push('a set of two: ' + JSON.stringify({ added: r.added, n: r.n, cap: r.cap, draws: r.calls, lit: r.two }) + ' (want two added, the third refused, drawn)');
      if (!r.same) bad.push('the people\'s set\'s stats changed while a story\'s set drew');
      if (r.lit < 200 || r.bySet > 2 || r.again > 2) bad.push('pixels: ' + JSON.stringify({ lit: r.lit, byStorySet: r.bySet, againAfterASet: r.again }) + ' (want a figure, the same within 2 a channel)');
      if (r.hidden < 30 || r.empty) bad.push('the look: ' + JSON.stringify({ hidingTheEmblem: r.hidden, everyPartHiddenLit: r.empty }) + ' (want a change, and nothing drawn)');
      if (r.disposed) bad.push('a disposed set still says ok');
    }
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });
  // The one loader (17 December 2026, plan row MR, row 10): bodies.js comes through HOST.mods after ik.js, from the app's
  // root with its fingerprint; one of another release (here a byte added on its way) is refused as the other modules'
  // are: null, no HOST.bodies, not counted as failed, and not asked for again
  await step('bodies: through the one loader, ik.js then bodies.js from the app\'s root with their fingerprints; a bodies.js of another release refused, asked for once', async () => {
    // (a context of its own with no service worker, which would answer before the route)
    const bad = [], lc = await browser.newContext({ viewport: { width: 320, height: 200 }, serviceWorkers: 'block' }), sp = await lc.newPage(), asked = [], warns = [];
    await sp.route(/\/bodies\.js(\?|$)/, async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()) + '\n// another release\n' }); });
    sp.on('request', r => { if (/\/(ik|bodies)\.js(\?|$)/.test(r.url())) asked.push(r.url()); });
    sp.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
    await sp.goto(base + 'index.html#stories', { timeout: 90000 });
    await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.mods, null, { timeout: 60000 });
    const r = await sp.evaluate(async () => {
      const x = await HOST.mods.load('bodies'), again = await HOST.mods.load('bodies');
      return { x: x === null, again: again === null, bodies: !!HOST.bodies, ik: typeof self.makeIK === 'function', failed: HOST.mods.failed('bodies'), loaded: HOST.mods.loaded() };
    });
    await lc.close();
    const fp = /\?v=[0-9a-f]{16}$/, root = new URL(base).href, at = f => asked.findIndex(u => u.startsWith(root + f + '?v='));
    if (!(r.x && r.again && !r.bodies && !r.failed && !r.loaded.includes('bodies'))) bad.push('a bodies.js of another release not refused (want null twice, no HOST.bodies, not failed): ' + JSON.stringify(r));
    if (!r.ik || !r.loaded.includes('ik')) bad.push('ik.js (makeIK) not loaded first: ' + JSON.stringify(r));
    if (asked.length !== 2 || !asked.every(u => fp.test(u)) || at('ik.js') !== 0 || at('bodies.js') !== 1) bad.push(`want ik.js then bodies.js, once each, from ${root} with ?v=<fingerprint>: ${JSON.stringify(asked)}`);
    if (!warns.some(w => /bodies\.js on the server is of another release/.test(w))) bad.push('no warning that bodies.js is of another release');
    if (bad.length) errors.push(...bad.map(b => 'bodies: ' + b));
  });
  await bp.evaluate(async () => { const s = HOST.session; if (s) await s.end(); }).catch(() => 0);
  await ctx.close();
});
