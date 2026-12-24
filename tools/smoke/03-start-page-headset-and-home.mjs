import { base, block, browser, errors, group, page, step } from './head.mjs';
import { LAND_CHECK, homeContext } from './02-start-page-and-headset.mjs';
block('start page headset', async () => {
  await step('start page headset: Enter VR from the start page opens the shell\'s own Stories screen with no story, the trigger on a card starts its story in the session, leaving or failing is the start page or the cards again; without a home of api 2 the first story plays with no Stories button (v270; before, the landing); in a joined shared room the same home, a story run meanwhile taking the session over (v294, R2)', async () => {
    const ctx = await homeContext(), out = [];
    const shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS.replace(/\/?$/, '/') + name + '.png' }); };
    const sp = await ctx.newPage();
    sp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    const fresh = async () => {
      await sp.goto(base + 'index.html');
      await sp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 30000 });
    };
    // Enter VR to the home, bare, every card drawn
    const enterHome = async () => {
      await sp.click('#btnVR');
      await sp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards && HOST.home.state().src.every(Boolean), null, { timeout: 90000 });
    };
    // the start page as it is with no story: what (c), (h), (j) and (i) must come back to
    const startPage = () => sp.evaluate(() => ({ key: HOST.curKey, cur: !!HOST.cur, session: !!HOST.session, picking: HOST.picking, vr: !document.getElementById('btnVR').hidden,
      gone: document.getElementById('loading').classList.contains('gone'), hash: location.hash, nostory: document.body.classList.contains('nostory'), landingVR: !!HOST.landingVR,
      inputs: HOST.inputs.length, here: document.querySelectorAll('#picker .card.here').length, home: HOST.home ? HOST.home.mode : 'none', homeL: HOST.home ? HOST.home.state().listeners : 0,
      words: [document.getElementById('btnAR').title, document.getElementById('gl').getAttribute('aria-label'), document.getElementById('nogl').textContent].join(' | ') }));
    const isStart = r => !r.key && !r.cur && !r.session && r.picking && r.vr && r.gone && (r.hash === '#stories' || r.hash === '') && r.nostory && !r.landingVR && !r.inputs && !r.here
      && (r.home === 'off' || r.home === 'none') && !r.homeL
      && r.words === 'Mixed reality: the network floats in your room | Interactive 3D network | This app needs WebGL, which this browser has turned off.';   // (the start page's own words: HOST.bare's leave)
    // (v270) with no usable home (home.js missing or older than api 2): the first story opens in the session at its start and plays, with no Stories button on its panel (D6: the way out is the
    // shell's menu, Exit), its controllers handed over and its trigger heard
    const firstOpen = () => sp.waitForFunction(() => HOST.curKey && HOST.curKey === HOST.menu.cards()[0].key && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 });
    const noHome = () => sp.evaluate(async () => {
      const s = window.__fp.session, P = HOST.cur.peek;
      await window.__fp.runUntil(() => P('XR.main.regions.length > 0'), 3000);
      const t0 = P('APP.t');
      await window.__fp.runUntil(null, 600);
      const x = s.inputSources[0], c = P('XR.ctrls'), ev = t => { const e = new Event(t); e.inputSource = x; e.frame = window.__fp.frame(); s.dispatchEvent(e); };
      const was = c[0].wantPress;
      ev('selectstart');
      const heard = c[0].wantPress;
      c[0].wantPress = was; ev('select'); ev('selectend');
      return { key: HOST.curKey, first: HOST.menu.cards()[0].key, session: !!HOST.session, ended: !!s.ended, ok: P('xrHomeOK()'), stories: P('XR.stories'), inStory: P('XR.inStory'),
        playing: P('APP.playing'), mode: P('APP.mode'), t: [t0, P('APP.t')], ids: P('XR.main.regions.map(r => r.id)'), heard, srcs: c.map(k => !!k.src), home: HOST.home ? HOST.home.mode : 'none' };
    });
    const playsNoHome = d => d.key === d.first && d.session && !d.ended && !d.ok && !d.stories && d.inStory && d.playing && d.mode === 'story' && d.t[1] > d.t[0]
      && d.ids.length && !d.ids.includes('stories') && d.heard && d.srcs.every(Boolean) && d.home !== 'hosted' && d.home !== 'bare';
    try {
      // (a) the home, from the start page
      await fresh();
      if (process.env.SHOTS) { await sp.waitForTimeout(1500); await shot(sp, 'start-page-fresh'); }   // (the boot's loading line gone)
      await enterHome();
      await sp.waitForFunction(() => { const OV = HOST.collab.overlay(); return OV.root && OV.root.parent === HOST.home.scene; }, null, { timeout: 10000 }).catch(() => {});
      const a = await sp.evaluate(async () => {
        const S = HOST.home.state(), seat = window.__xrSeat, W = window.__hw, OV = HOST.collab.overlay();
        // the trigger, the controller pointing at nothing: the home hears it and asks the shell's press on its next frame
        window.__away(0); window.__away(1);
        await window.__fp.runUntil(() => !HOST.home.hovered(0) && !HOST.home.hovered(1), 2000);
        const p0 = HOST.collab.press, got = [];
        HOST.collab.press = i => { got.push(i); return p0(i); };
        try { window.__ev('selectstart', 0); await window.__fp.runUntil(() => got.length, 2000); window.__ev('select', 0); window.__ev('selectend', 0); await window.__fp.runUntil(null, 200); } finally { HOST.collab.press = p0; }
        return { key: HOST.curKey, cur: !!HOST.cur, session: !!HOST.session, mode: S.mode, shown: S.shown, cards: S.cards, menu: HOST.menu.cards().length, drawn: S.drawn, allAt: W.allAt, maxN: W.maxN,
          src: S.src, listeners: S.listeners, gpair: S.gpair, rig: S.rig, seat: [seat.x, 1.6, seat.z, seat.yaw], built: HOST.loading.built(), hash: location.hash,
          stage: HOST.stage() === HOST.home.scene, hung: !!(OV.root && OV.root.parent === HOST.home.scene), eyes: HOST.xrEyes ? HOST.xrEyes.size : 0,
          pressed: got.join(), after: { key: HOST.curKey, busy: HOST.busy, mode: HOST.home.mode, armed: HOST.home.state().armed } };
      });
      const yawD = Math.abs(Math.atan2(Math.sin(a.rig[3] - a.seat[3]), Math.cos(a.rig[3] - a.seat[3])));
      if (a.key || a.cur || !a.session || a.mode !== 'bare' || !a.shown || a.built || a.hash !== '#stories') out.push('(a) Enter VR from the start page: not the bare home: ' + JSON.stringify(a));
      if (a.cards !== a.menu + 1 || a.drawn !== a.cards || !(a.allAt > 0 && a.allAt <= 40) || a.maxN > 2) out.push('(a) the cards (one a story and the header, all drawn within 40 frames, two first draws a frame at most): ' + JSON.stringify(a));
      if (!a.src.every(Boolean) || a.listeners !== 3 || a.gpair !== 1) out.push('(a) the controllers announced late, the listeners: ' + JSON.stringify(a));
      if (!a.rig.slice(0, 3).every((v, i) => Math.abs(v - a.seat[i]) < 1e-3) || !(yawD < 1e-3)) out.push('(a) the cards not in front of the head (the seat): ' + JSON.stringify({ rig: a.rig, seat: a.seat }));
      if (!a.stage || !a.hung || a.eyes < 3) out.push('(a) HOST.stage(), the menu\'s overlay in the home\'s scene, the eye lock: ' + JSON.stringify(a));
      if (a.pressed !== '0' || a.after.key || a.after.busy || a.after.mode !== 'bare' || a.after.armed.some(Boolean)) out.push('(a) the trigger on the home (pointing at nothing): ' + JSON.stringify({ pressed: a.pressed, after: a.after }));
      // (b2) the trigger down on the first card, up on the second: nothing starts
      const b2 = await sp.evaluate(async () => {
        const land = HOST.home.parts().land;
        window.__aim(1, 0);
        await window.__fp.runUntil(() => HOST.home.hovered(0) && land[1].hover, 3000);
        const on1 = !!land[1].hover;
        window.__ev('selectstart', 0);
        await window.__fp.runUntil(() => HOST.home.state().armed[0], 2000);
        const armed = HOST.home.state().armed[0];
        window.__aim(2, 0);
        await window.__fp.runUntil(() => land[2].hover && !land[1].hover, 3000);
        const on2 = !!land[2].hover;
        window.__ev('select', 0); window.__ev('selectend', 0);
        await window.__fp.runUntil(null, 400);
        return { on1, armed, on2, key: HOST.curKey, busy: HOST.busy, mode: HOST.home.mode, armedAfter: HOST.home.state().armed[0] };
      });
      if (!b2.on1 || !b2.armed || !b2.on2 || b2.key || b2.busy || b2.mode !== 'bare' || b2.armedAfter) out.push('(b2) down on one card, up on another: ' + JSON.stringify(b2));
      // (b) the trigger down and up on the first card: its story in the same session, at the home's place
      const b0 = await sp.evaluate(async () => {
        const land = HOST.home.parts().land, s = window.__fp.session;
        window.__aim(1, 0);
        await window.__fp.runUntil(() => HOST.home.hovered(0) && land[1].hover, 3000);
        window.__b = { s: HOST.session, srcs: s.inputSources.slice(), rp: HOST.home.parts().rig.position.toArray(), first: HOST.menu.cards()[0].key, tex: HOST.renderer.info.memory.textures };
        if (!land[1].hover) return 'the ray at the first card did not light it';
        window.__ev('selectstart', 0);
        await window.__fp.runUntil(() => HOST.home.state().armed[0], 2000);
        if (!HOST.home.state().armed[0]) return 'the trigger on the first card did not arm it';
        window.__ev('select', 0); window.__ev('selectend', 0);
        return '';
      });
      if (b0) out.push('(b) ' + b0);
      else {
        await sp.waitForFunction(() => HOST.curKey === window.__b.first && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 });
        await sp.waitForTimeout(300);
        const b = await sp.evaluate(() => {
          const B = window.__b, c = HOST.cur.peek('XR.ctrls'), rp = HOST.cur.peek('GL.rig.position').toArray(), S = HOST.home.state(), OV = HOST.collab.overlay();
          return { key: HOST.curKey, same: HOST.session === B.s, on: HOST.cur.peek('XR.on'), inStory: HOST.cur.peek('XR.inStory'), stories: HOST.cur.peek('XR.stories'), landingVR: !!HOST.landingVR,
            kept: c.every((k, i) => k.src && k.src === B.srcs[i]), d: Math.max(...rp.map((v, i) => Math.abs(v - B.rp[i]))), off: HOST.cur.peek('XR.globeOff.toArray()'),
            mode: S.mode, listeners: S.listeners, cards: S.cards, picking: HOST.picking, stage: HOST.stage() === HOST.cur.collab.scene(), hung: !!(OV.root && OV.root.parent === HOST.cur.collab.scene()),
            tex: [B.tex, HOST.renderer.info.memory.textures], hon: S.on, shown: S.shown, menu: HOST.menu.cards().length, onRig: !!(HOST.home.parts().land[0] && HOST.home.parts().land[0].mesh.parent && HOST.home.parts().land[0].mesh.parent.parent === HOST.cur.peek('GL.rig')) };
        });
        if (!b.same || !b.on || !b.inStory || b.stories || b.landingVR || !b.kept || !(b.d < 1e-6) || !b.off.every(Number.isFinite) || b.picking) out.push('(b) the first card pressed on the home: ' + JSON.stringify(b));
        // (v270: the story hosts the shell's Stories screen, HOST.home.hosted: the same cards kept, closed, on its rig, the
        // home's two session listeners; before v270 the home let go of everything here)
        if (b.mode !== 'hosted' || b.hon !== 'story' || !b.onRig || b.shown || b.listeners !== 2 || b.cards !== b.menu + 1 || !b.stage || !b.hung) out.push('(b) the home at the hand-over (hosted by the story, its cards kept and closed): ' + JSON.stringify(b));
      }
      // (c) the session ended on the home
      await fresh();
      await enterHome();
      await sp.evaluate(async () => { await HOST.session.end(); });
      await sp.waitForFunction(() => !HOST.curKey && !HOST.session && !HOST.busy && HOST.home.mode === 'off', null, { timeout: 10000 }).catch(() => {});
      await sp.waitForTimeout(500);
      const c = await startPage();
      if (!isStart(c)) out.push('(c) the session ended on the home: ' + JSON.stringify(c));
      await sp.mouse.move(0, 0);
      await shot(sp, 'start-page-after-home');
      // (h) a card pressed on the home, the session ended while that story loads, and its load failing: the home goes too,
      // the start page with no story (the review of v267, on the landing: leave waited on HOST.busy and nobody asked again)
      let let1 = null;
      await sp.route('**/packages/airports/main.js*', async r => { await new Promise(ok => { let1 = ok; }); await r.abort(); });
      await fresh();
      await enterHome();
      const h0 = await sp.evaluate(() => {
        const r = HOST.home.parts().land[1].regions.find(q => q.id === 'card');
        if (!r) return 'no card region drawn';
        if (HOST.menu.cards()[0].key !== 'airports') return 'the first card is not airports: ' + HOST.menu.cards()[0].key;
        r.fn();
        return '';
      });
      if (h0) out.push('(h) ' + h0);
      else {
        await sp.waitForFunction(() => HOST.busy, null, { timeout: 10000 }).catch(() => {});
        for (let i = 0; i < 100 && !let1; i++) await sp.waitForTimeout(50);
        await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
        if (let1) let1();
        await sp.waitForFunction(() => !HOST.busy && !HOST.curKey && !HOST.session, null, { timeout: 30000 }).catch(() => {});
        await sp.waitForTimeout(4500);   // (the failed load's line goes after 4 s)
        const h = await startPage();
        if (!isStart(h)) out.push('(h) a card pressed, the session ended, its story failing: ' + JSON.stringify(h));
      }
      await sp.unroute('**/packages/airports/main.js*');
      // (g2) a card whose story does not load: the session and the cards stay, the reason on their header (v268: before, the
      // session ended)
      await sp.route('**/packages/airports/main.js*', r => r.abort());
      await fresh();
      await enterHome();
      await sp.evaluate(() => { const r = HOST.home.parts().land[1].regions.find(q => q.id === 'card'); if (r) r.fn(); });
      await sp.waitForFunction(() => !HOST.busy && HOST.home.state().msg, null, { timeout: 30000 }).catch(() => {});
      await sp.evaluate(() => window.__fp.runUntil(null, 300));
      const g2 = await sp.evaluate(() => { const S = HOST.home.state(); return { mode: S.mode, msg: S.msg, shown: S.shown, drawn: S.drawn, cards: S.cards, session: !!HOST.session, ended: !!window.__fp.session.ended, key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy }; });
      if (g2.mode !== 'bare' || !/airports|Network theory/.test(g2.msg) || !/\.$/.test(g2.msg) || /\.\.$/.test(g2.msg) || !g2.shown || g2.drawn !== g2.cards || !g2.session || g2.ended || g2.key || g2.cur || g2.busy) out.push('(g2) a card whose story did not load: ' + JSON.stringify(g2));
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      await sp.unroute('**/packages/airports/main.js*');
      // (d) home.js missing (v270: before, the landing): the first story in the same session, at its start, playing, with no
      // Stories button (D6)
      await sp.route('**/home.js*', r => r.abort());
      await fresh();
      const d0 = await sp.evaluate(() => ({ home: typeof HOST.home, use: HOST.bare.useHome() }));
      await sp.click('#btnVR');
      await firstOpen().catch(() => {});
      const d = await noHome();
      if (d0.home !== 'undefined' || d0.use || !playsNoHome(d)) out.push('(d) home.js missing, the first story plays with no Stories button: ' + JSON.stringify([d0, d]));
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      await sp.unroute('**/home.js*');
      // (d2) home.js of another release (an old cache's answer: api 0, then api 1, slice 1's): the first story plays, no
      // Stories button (v270's stories ask for api 2: xrHomeOK; before, the landing)
      for (const api of [0, 1]) {
        await sp.route('**/home.js*', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: api ? `HOST.home = { ok: true, api: 1, mode: 'off', enterBare() { return false; }, leave() { return false; }, exit() { return false; }, xrPose() { return null; }, say() {}, state() { return { mode: 'off', listeners: 0 }; } };` : 'HOST.home = { ok: true, api: 0 };' }));
        await fresh();
        const d2u = await sp.evaluate(() => HOST.bare.useHome());
        if (!api) {
          await sp.click('#btnVR');
          await firstOpen().catch(() => {});
          const d2 = await noHome();
          if (d2u || !playsNoHome(d2)) out.push('(d2) home.js of another release (api 0): ' + JSON.stringify(Object.assign(d2, { use: d2u })));
        } else {
          // (api 1 is a usable bare home; a story opened in a session from its own page asks for api 2: no Stories button)
          await sp.goto(base + 'index.html#' + await sp.evaluate(() => HOST.menu.cards()[0].key));
          await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.cur && HOST.loading.built(), null, { timeout: 120000 });
          await sp.evaluate(() => { HOST.closePicker && HOST.closePicker(); return HOST.cur.peek('xrStart("immersive-vr")'); });
          await sp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session && HOST.cur.peek('XR.on'), null, { timeout: 30000 }).catch(() => {});
          const d2 = await noHome();
          // (HOST.putPlace, a live swap's, of a place saved on a Stories screen: with no hosting home the story stays shown, S4)
          d2.put = await sp.evaluate(() => { HOST.putPlace({ landing: true, inStory: false, mode: 'story', t: 0, playing: true }); return { stories: HOST.cur.peek('XR.stories'), inStory: HOST.cur.peek('XR.inStory') }; });
          if (!d2u || d2.ok || d2.stories || d2.ids.includes('stories') || !d2.ids.length || d2.home === 'hosted' || d2.put.stories || !d2.put.inStory) out.push('(d2) home.js api 1 and a story in a session (and putPlace): ' + JSON.stringify(Object.assign(d2, { use: d2u })));
        }
        await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
        await sp.unroute('**/home.js*');
      }
      // (k) a usable home.js whose enterBare fails (returns false, then throws), each after setting mode 'bare' and a
      // listener: the session ends, 'Could not start VR: ...' is said, the end's leave lets the home go (exit), the start page
      await sp.route('**/home.js*', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: `HOST.home = { ok: true, api: 1, mode: 'off', n: 0, exits: 0, how: 'false',
        enterBare() { this.mode = 'bare'; this.n = 1; if (this.how === 'throw') throw new Error('a test fault'); return false; },
        leave() { return false; }, exit() { if (this.mode !== 'bare') return false; this.mode = 'off'; this.n = 0; this.exits++; return true; },
        xrPose() { return null; }, say() {}, state() { return { mode: this.mode, listeners: this.n }; } };` }));
      await fresh();
      for (const how of ['false', 'throw']) {
        await sp.evaluate(h => { HOST.home.how = h; HOST.home.exits = 0; }, how);
        const ku = await sp.evaluate(() => HOST.bare.useHome());
        await sp.click('#btnVR');
        await sp.waitForFunction(() => !HOST.session && window.__fp.session && window.__fp.session.ended && HOST.home.exits && !HOST.bare.state().busy, null, { timeout: 30000 }).catch(() => {});
        await sp.waitForTimeout(300);
        const k = await startPage();
        const kx = await sp.evaluate(() => ({ exits: HOST.home.exits, msg: document.getElementById('xrmsg').style.display === 'block' ? document.getElementById('xrmsg').textContent : '' }));
        const want = how === 'throw' ? /^Could not start VR: a test fault$/ : /^Could not start VR: the Stories screen did not open$/;
        if (!ku || !isStart(k) || kx.exits !== 1 || !want.test(kx.msg)) out.push(`(k) enterBare ${how === 'throw' ? 'throwing' : 'returning false'}: ` + JSON.stringify(Object.assign(k, kx, { use: ku })));
      }
      await sp.unroute('**/home.js*');
      // (e) home.js missing: the first story in the same session, playing, and no other story's file asked for on the way
      // (before v270 the landing's main.js was asked for first, the first story only where that failed)
      await sp.route('**/home.js*', r => r.abort());
      await fresh();
      const eFirst = await sp.evaluate(() => HOST.menu.cards()[0].key), eOthers = [];
      await sp.route('**/packages/*/main.js*', r => { const m = /\/packages\/([^/]+)\/main\.js/.exec(r.request().url()); if (m && m[1] !== eFirst) eOthers.push(m[1]); return r.continue(); });
      await sp.click('#btnVR');
      await firstOpen().catch(() => {});
      const e = await noHome();
      if (!playsNoHome(e) || eOthers.length) out.push('(e) home.js missing, only the first story\'s file: ' + JSON.stringify(Object.assign(e, { eOthers })));
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      await sp.unroute('**/packages/*/main.js*');
      // (f) home.js and every story missing: the session ends, the start page says why (v220)
      await sp.route('**/packages/*/main.js*', r => r.abort());
      await fresh();
      await sp.click('#btnVR');
      await sp.waitForFunction(() => !HOST.session && !HOST.busy && window.__fp.session && window.__fp.session.ended, null, { timeout: 30000 }).catch(() => {});
      await sp.waitForTimeout(300);
      const f = await sp.evaluate(() => ({ session: !!HOST.session, ended: !!(window.__fp.session && window.__fp.session.ended), landing: HOST.landingVR, mode: HOST.mode, inputs: HOST.inputs.length,
        picking: HOST.picking, cur: !!HOST.cur, msg: document.getElementById('xrmsg').style.display === 'block' ? document.getElementById('xrmsg').textContent : '' }));
      if (f.session || !f.ended || f.landing || f.mode || f.inputs || !f.picking || f.cur || !/headset view ended/.test(f.msg)) out.push('(f) home.js and every story missing: ' + JSON.stringify(f));
      await sp.unroute('**/packages/*/main.js*');
      // (j) home.js missing, the session ends while the first story still loads (its file held back until then; before v270, the
      // landing's): the start page with no story (HOST.bare's took and leave, the v270 review)
      let free = null;
      await sp.route('**/packages/airports/main.js*', async r => { await new Promise(ok => { free = ok; }); await r.continue(); });
      await fresh();
      await sp.click('#btnVR');
      await sp.waitForFunction(() => HOST.busy && HOST.session, null, { timeout: 30000 }).catch(() => {});
      for (let i = 0; i < 100 && !free; i++) await sp.waitForTimeout(50);
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      if (!free) out.push('(j) the first story never asked for its file: nothing was tested');
      else free();
      await sp.waitForFunction(() => !HOST.busy && !HOST.curKey && !HOST.session, null, { timeout: 30000 }).catch(() => {});
      await sp.waitForTimeout(500);
      const j = await startPage();
      if (!isStart(j)) out.push('(j) home.js missing, the session ended while the first story loaded: ' + JSON.stringify(j));
      await sp.unroute('**/packages/airports/main.js*');
      // (k) home.js missing, Enter VR refused (a permission declined): the first story then picked on the page stays (enter left
      // no mark for took: the v270 review)
      await fresh();
      await sp.evaluate(() => { window.__xrReq = HOST.xr.request; HOST.xr.request = () => Promise.reject(new Error('denied')); });
      await sp.click('#btnVR');
      await sp.waitForFunction(() => /Could not start VR/.test(document.getElementById('xrmsg').textContent), null, { timeout: 10000 }).catch(() => {});
      await sp.evaluate(() => { HOST.xr.request = window.__xrReq; HOST.start('airports'); });
      await sp.waitForFunction(() => HOST.curKey === 'airports' && HOST.cur && !HOST.busy, null, { timeout: 30000 }).catch(() => {});
      await sp.waitForTimeout(500);
      const k = await sp.evaluate(() => ({ key: HOST.curKey, cur: !!HOST.cur, session: !!HOST.session, msg: document.getElementById('xrmsg').textContent }));
      if (k.key !== 'airports' || !k.cur || k.session || !/Could not start VR/.test(k.msg)) out.push('(k) home.js missing, Enter VR refused: the story then picked on the page did not stay ' + JSON.stringify(k));
      await sp.unroute('**/home.js*');
      // (l) R1: a story key this app does not know, started while a headset session shows the bare home (HOST.start of it,
      // then the address): the session and the home stay as they were, no story, nothing loading (a bench job's room steps
      // stand on that home)
      await fresh();
      await enterHome();
      const l0 = await sp.evaluate(() => { window.__ses = HOST.session; return HOST.home.mode; });
      await sp.evaluate(() => { HOST.start('nosuchstory'); });
      await sp.waitForTimeout(1500);
      await sp.evaluate(() => { location.hash = '#nosuchstory'; });
      await sp.waitForTimeout(1500);
      const l = await sp.evaluate(() => ({ same: !!HOST.session && HOST.session === window.__ses, home: HOST.home.mode, shown: HOST.home.shown(), key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy }));
      if (l0 !== 'bare' || !l.same || l.home !== 'bare' || !l.shown || l.key || l.cur || l.busy) out.push('(l) an unknown story key in a headset session on the home: ' + JSON.stringify(Object.assign({ before: l0 }, l)));
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      await sp.waitForFunction(() => !HOST.session, null, { timeout: 30000 }).catch(() => {});
      // (m) v294, R2: in a joined shared room (HOST.collab.joined faked before the press, put back after) Enter VR from the
      // start page opens the bare home with no story at the seat's head (until v293 the first story loaded as a hidden
      // carrier); HOST.go, as the room's goTo asks for a circle's story, loads it in the same session, the home handing over
      const fakeJoined = () => sp.evaluate(() => { if (!window.__jdSet) { window.__jd = Object.getOwnPropertyDescriptor(HOST.collab, 'joined'); window.__jdSet = true; } Object.defineProperty(HOST.collab, 'joined', { get: () => true, configurable: true }); });
      const realJoined = () => sp.evaluate(() => { if (!window.__jdSet) return !!HOST.collab.joined; const d = window.__jd; if (d) Object.defineProperty(HOST.collab, 'joined', d); else delete HOST.collab.joined; window.__jdSet = false; return !!HOST.collab.joined; });
      const seatDiff = (rig, seat) => Math.max(...rig.slice(0, 3).map((v, k) => Math.abs(v - seat[k])), Math.abs(Math.atan2(Math.sin(rig[3] - seat[3]), Math.cos(rig[3] - seat[3]))));
      await fresh();
      await fakeJoined();
      try {
        // (R2 review: a home that does not open is said, not a 90 s throw that ends the block; (m2) needs it too)
        const mIn = await enterHome().then(() => '', e => String(e && e.message || e).split('\n')[0]);
        if (mIn) {
          out.push('(m) Enter VR from the start page in a joined room did not open the home (' + mIn + '): ' + JSON.stringify(await sp.evaluate(() => ({ key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy,
            session: !!HOST.session, home: HOST.home ? HOST.home.mode : 'none', bare: HOST.bare.state(), useHome: HOST.bare.useHome(), joined: !!HOST.collab.joined }))));
          await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
          await sp.waitForFunction(() => !HOST.session, null, { timeout: 30000 }).catch(() => {});
        } else {
          const m = await sp.evaluate(() => { const S = HOST.home.state(), seat = window.__xrSeat; window.__m = { s: HOST.session, rp: HOST.home.parts().rig.position.toArray() };
            return { key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, session: !!HOST.session, joined: !!HOST.collab.joined, mode: S.mode, shown: S.shown, listeners: S.listeners, gpair: S.gpair,
              rig: S.rig, seat: [seat.x, 1.6, seat.z, seat.yaw], stage: HOST.stage() === HOST.home.scene, built: HOST.loading.built(), loaded: Object.keys(HOST.factories || {}) };
          });
          if (!m.joined || m.key || m.cur || m.busy || !m.session || m.mode !== 'bare' || m.listeners !== 3 || m.gpair !== 1 || !m.stage || m.built || m.loaded.length) out.push('(m) Enter VR from the start page in a joined room: not the bare home with no story: ' + JSON.stringify(m));
          if (!(seatDiff(m.rig, m.seat) < 1e-3)) out.push('(m) the home in a joined room not in front of the head (the seat): ' + JSON.stringify({ rig: m.rig, seat: m.seat }));
          await sp.evaluate(() => { HOST.go('hello'); });
          await sp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 }).catch(() => {});
          await sp.evaluate(() => window.__fp.runUntil(null, 300));
          const m2 = await sp.evaluate(() => { const M = window.__m, rp = HOST.cur ? HOST.cur.peek('GL.rig.position').toArray() : [NaN, NaN, NaN];
            return { key: HOST.curKey, same: !!HOST.session && HOST.session === M.s, ended: !!window.__fp.session.ended, on: !!(HOST.cur && HOST.cur.peek('XR.on')), home: HOST.home.mode,
              d: Math.max(...rp.map((v, k) => Math.abs(v - M.rp[k]))), stories: HOST.cur ? HOST.cur.peek('XR.stories') : null, msg: document.getElementById('xrmsg').style.display === 'block' ? document.getElementById('xrmsg').textContent : '' };
          });
          if (m2.key !== 'hello' || !m2.same || m2.ended || !m2.on || m2.home !== 'hosted' || !(m2.d < 1e-6) || m2.msg) out.push('(m) HOST.go from the home in a joined room: the story not in the same session at the home\'s place: ' + JSON.stringify(m2));
          await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
          await sp.waitForFunction(() => !HOST.session, null, { timeout: 30000 }).catch(() => {});
          // (m2) the session ends on the home in a joined room: the start page with no story, still joined (until v293 the
          // carrier story's page, the first story loaded)
          await fresh();
          await fakeJoined();
          await enterHome();
          await sp.evaluate(async () => { await HOST.session.end(); });
          await sp.waitForFunction(() => !HOST.curKey && !HOST.session && !HOST.busy && HOST.home.mode === 'off', null, { timeout: 10000 }).catch(() => {});
          await sp.waitForTimeout(500);
          const m3 = await startPage();
          m3.joined = await sp.evaluate(() => !!HOST.collab.joined);
          if (!isStart(m3) || !m3.joined) out.push('(m2) the session ended on the home in a joined room: not the start page with no story: ' + JSON.stringify(m3));
        }
        // (n) v294, R2: a story that runs while the session is asked for (the request held back; HOST.go as the room's goTo,
        // in a joined room): it takes the session over (it runs again once the session is on), never the home refusing it
        // and the session ending with "the Stories screen did not open"
        await fresh();
        await fakeJoined();
        await sp.evaluate(() => { window.__xrReq = HOST.xr.request; window.__xrGo = null; HOST.xr.request = (mode, extra) => new Promise(ok => { window.__xrGo = () => ok(window.__xrReq(mode, extra)); }); });
        try {
          await sp.click('#btnVR');
          await sp.waitForFunction(() => !!window.__xrGo && HOST.bare.state().busy, null, { timeout: 10000 }).catch(() => {});
          await sp.evaluate(() => { HOST.go('hello'); });
          await sp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && !HOST.busy && HOST.loading.built(), null, { timeout: 120000 }).catch(() => {});
          const n0 = await sp.evaluate(() => { window.__cur0 = HOST.cur; return { key: HOST.curKey, session: !!HOST.session, held: !!window.__xrGo, on: !!(HOST.cur && HOST.cur.peek('XR.on')) }; });
          await sp.evaluate(() => { if (window.__xrGo) window.__xrGo(); });
          await sp.waitForFunction(() => HOST.session && HOST.curKey === 'hello' && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 }).catch(() => {});
          await sp.evaluate(() => window.__fp.runUntil(null, 300));
          const n = await sp.evaluate(() => ({ key: HOST.curKey, session: !!HOST.session && HOST.session === window.__fp.session, ended: !!(window.__fp.session && window.__fp.session.ended), on: !!(HOST.cur && HOST.cur.peek('XR.on')),
            home: HOST.home.mode, busy: HOST.bare.state().busy, rerun: !!HOST.cur && HOST.cur !== window.__cur0, msg: document.getElementById('xrmsg').style.display === 'block' ? document.getElementById('xrmsg').textContent : '',
            // (R2 review: the story placed at the seat's head, as the home is in (m); never at the room's origin)
            rig: HOST.cur ? HOST.cur.peek('[GL.rig.position.x, GL.rig.position.y, GL.rig.position.z, new THREE.Euler().setFromQuaternion(GL.rig.quaternion, "YXZ").y]') : null,
            seat: [window.__xrSeat.x, 1.6, window.__xrSeat.z, window.__xrSeat.yaw] }));
          if (n0.key !== 'hello' || n0.session || !n0.held || n0.on) out.push('(n) a story run while the session was asked for: nothing was tested: ' + JSON.stringify(n0));
          else if (n.key !== 'hello' || !n.session || n.ended || !n.on || !n.rerun || n.home === 'bare' || n.busy || /Could not start/.test(n.msg)) out.push('(n) a story run while the session was asked for, in a joined room: it did not take the session over: ' + JSON.stringify(n));
          else if (!(n.rig && seatDiff(n.rig, n.seat) < 1e-3)) out.push('(n) the story that took the session over not placed at the head (the seat): ' + JSON.stringify({ rig: n.rig, seat: n.seat }));
        } finally { await sp.evaluate(() => { if (window.__xrReq) HOST.xr.request = window.__xrReq; }); }
        await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
        await sp.waitForFunction(() => !HOST.session, null, { timeout: 30000 }).catch(() => {});
      } finally { await realJoined(); }
      // (i) #landing on a page, a key this app does not know since the landing package went (v292; before, a hidden package
      // the shell refused to start): the start page, no story; HOST.start of it starts nothing and asks for no update (the
      // shell's live.missing: the latest release has no such story either), the index has no such package, and developer
      // mode's cards (the hidden packages) show none
      await sp.goto(base + 'index.html#landing');
      await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.picking && document.getElementById('loading').classList.contains('gone'), null, { timeout: 30000 });
      await sp.waitForTimeout(500);
      const i = await sp.evaluate(async () => {
        HOST.start('landing');
        await new Promise(ok => setTimeout(ok, 1500));   // (live.missing reads the index and version.json again first)
        const was = HOST.dev.on(); HOST.dev.set(true); HOST.cards();
        const card = !!document.querySelector('#picker [data-story="landing"]');
        HOST.dev.set(was); HOST.cards();
        return { key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, picking: HOST.picking, card, home: HOST.home ? HOST.home.mode : 'none',
          pkg: !!HOST.packages.get('landing'), asked: HOST.live.question };
      });
      if (i.key || i.cur || i.busy || !i.picking || i.card || i.home !== 'off' || i.pkg || i.asked) out.push('(i) #landing on a page: ' + JSON.stringify(i));
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'start page headset: ' + o));
  });
});
// The shell's own Stories screen (HOST.home, home.js, v268), bare, as the pretend headset uses it, beyond the way in and
// out above:
//  - the headset menu on it: every tab opens with no 'frame failed' or 'home ray failed' line in the room's log, Recenter
//    is the home's, the menu cannot open with nowhere to hang (no stage: an unseen menu), the welcome shows there;
//  - the eye lock holds on its scene (a draw hook meddling with the eye cameras moves nothing, the eyes at the seat's head);
//  - an anchored place: the cards follow HOST.anchor.frame, Recenter does not move them; Anchor on stores the home's place;
//  - the Update question (HOST.live) hangs in its scene; a pretend hand announced only to three.js's controller group (the
//    bench's way, no input source in the session) points at the cards, and its going hides its ray;
//  - a saved place handed to the story a card starts (XR.globeOff), the trigger on a story's controller after the
//    hand-over leaves the home alone, toBare where the story stood with its controllers, its listener pair added once;
//  - the cards the same pixels as the landing's (the pasted drawing and its stand-ins);
//  - a reload on it: the start page with Enter VR to continue, which opens it again;
//  - (v294, R2) enterBare in a joined shared room: the home, its cards hidden away from every station
block('home', async () => {
  // the menu, the eye lock, anchors, the pretend hand, the Update question
  await step('home: on the shell\'s own Stories screen the menu opens every tab and Recenter is its own, the eye lock holds, an anchor holds the cards, a pretend hand points, the Update question hangs there; in a joined room enterBare opens it, the cards hidden away from every station (v294, R2)', async () => {
    const ctx = await homeContext(), out = [];
    const hp = await ctx.newPage();
    hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text()); });
    try {
      await hp.goto(base + 'index.html');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 30000 });
      await hp.click('#btnVR');
      await hp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().drawn === HOST.home.state().cards && HOST.home.state().src.every(Boolean)
        && HOST.collab.overlay().root && HOST.collab.overlay().root.parent === HOST.home.scene, null, { timeout: 90000 });
      // the menu: every tab, frames between; Recenter the home's; no stage, no menu
      const m = await hp.evaluate(async () => {
        const F = window.__fp, n0 = window.__collabLog.length, o = { tabs: [] }, OV = HOST.collab.overlay();
        window.__away(0); window.__away(1);
        HOST.collab.panelOpen(true); await F.runUntil(null, 200);
        o.open = !!(HOST.collab.menu && OV.panelG && OV.panelG.visible);
        for (const t of ['story', 'settings', 'circles', 'debug', 'story']) { HOST.collab.menuTab(t); await F.runUntil(null, 250); o.tabs.push(HOST.collab.menuTab()); }
        HOST.collab.menuTab('settings'); OV.panel.sig = ''; await F.runUntil(null, 250);
        const rc = OV.panel.regions.find(r => r.id === 'recenter'), h0 = HOST.home.recenter, got = [];
        o.recenter = rc ? { fn: typeof rc.fn } : null;
        HOST.home.recenter = () => { got.push(1); return h0(); };
        try { if (rc && rc.fn) rc.fn(); } finally { HOST.home.recenter = h0; }
        o.recentered = got.length;
        await F.runUntil(null, 200);
        HOST.collab.panelOpen(false); await F.runUntil(null, 200);
        // no stage (as with no story and no home): the overlay leaves the scene and the menu does not open
        const st = HOST.stage;
        HOST.stage = () => null;
        try {
          await F.runUntil(null, 200);
          o.noStage = { parent: !!OV.root.parent };
          HOST.collab.panelOpen(true); await F.runUntil(null, 200);
          o.noStage.menu = !!HOST.collab.menu;
        } finally { HOST.stage = st; }
        HOST.collab.panelOpen(false);
        await F.runUntil(() => OV.root.parent === HOST.home.scene, 2000);
        o.back = OV.root.parent === HOST.home.scene;
        // the welcome (Getting around) shows on the home, as it did on the landing
        HOST.collab.autoWelcome(true);
        await F.runUntil(() => HOST.collab.welcome().shown, 6000);
        o.welcome = HOST.collab.welcome().shown;
        HOST.collab.autoWelcome(false); await F.runUntil(null, 100);
        o.fails = window.__collabLog.slice(n0).filter(e => /^(frame failed|home ray failed)$/.test(e.ev)).map(e => e.ev + ': ' + (e.e || ''));
        return o;
      });
      if (!m.open || m.tabs.join() !== 'story,settings,circles,debug,story') out.push('the menu on the home, every tab: ' + JSON.stringify(m));
      if (!m.recenter || m.recenter.fn !== 'function' || m.recentered !== 1) out.push('the menu\'s Recenter on the home is not the home\'s: ' + JSON.stringify(m));
      if (m.noStage.parent || m.noStage.menu || !m.back) out.push('no stage: the overlay hung nowhere, the menu not opened, back on the home after: ' + JSON.stringify(m));
      if (!m.welcome) out.push('the welcome did not show on the home');
      if (m.fails.length) out.push('the room\'s log: ' + m.fails.slice(0, 3).join(' | '));
      // the eye lock on the home's scene (as the 'eye lock' block's probes): the eyes stay where three.js put them, at the head
      const e = await hp.evaluate(async () => {
        const sc = HOST.home.scene, F = window.__fp, R = { eyes: new Set(), arr: 0, bad: [], at: [] }, was = new Map();
        await F.runUntil(null, 400);   // (some thirty frames first)
        const same = (a, b) => a.elements.every((v, i) => Math.abs(v - b.elements[i]) < 1e-9);
        const meddle = c => { const v = new THREE.Vector3(), q = new THREE.Quaternion(), d = new THREE.Vector3(); c.getWorldDirection(d); c.getWorldPosition(v); c.getWorldQuaternion(q); c.lookAt(1, 2, 3); c.position.set(0, 0, 0); c.updateMatrix(); c.updateMatrixWorld(true); c.updateWorldMatrix(true, true); };
        const tri = () => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
        const probe = (order, transparent, fn) => { const p = new THREE.Mesh(tri(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent })); p.frustumCulled = false; p.renderOrder = order; p.onBeforeRender = (rd, s, c) => fn(c); sc.add(p); return p; };
        const ps = [
          probe(-1e9, false, c => { R.eyes.add(c); was.set(c, [c.matrixWorld.clone(), c.matrixWorldInverse.clone()]); R.at.push(new THREE.Vector3().setFromMatrixPosition(c.matrixWorld).toArray()); }),
          probe(0, false, c => meddle(c)),
          probe(1e9, true, c => { const w = was.get(c); if (!w || !same(c.matrixWorld, w[0]) || !same(c.matrixWorldInverse, w[1])) R.bad.push(c.isArrayCamera ? 'array' : 'eye ' + c.layers.mask); }),
        ];
        try { F.step(3); } finally { for (const p of ps) sc.remove(p); }
        const S = window.__xrSeat, far = Math.max(...R.at.map(a => Math.hypot(a[0] - S.x, a[1] - 1.6, a[2] - S.z)));
        return { eyes: R.eyes.size, bad: [...new Set(R.bad)].join(), locked: HOST.xrEyes ? HOST.xrEyes.size : 0, far };
      });
      if (e.eyes < 2 || e.bad || e.locked !== 3 || !(e.far < 0.05)) out.push('the eye lock on the home: ' + JSON.stringify(e));
      // an anchored place: the cards where HOST.anchor.frame has them, Recenter leaves them; Anchor on stores the home's place
      const an = await hp.evaluate(async () => {
        const F = window.__fp, A = HOST.anchor, fr0 = A.frame, o = {};
        A.frame = () => ({ p: [1, 1.6, -1], yaw: 0.5 });
        try {
          await F.runUntil(null, 150);
          o.rig = HOST.home.state().rig;
          HOST.home.recenter(); await F.runUntil(null, 150);
          o.after = HOST.home.state().rig;
        } finally { A.frame = fr0; }
        A.set(true);
        await F.runUntil(() => A.held(), 3000);
        const s = A.saved();
        o.on = { held: A.held(), off: s && s.off, pp: s && s.pp, pr: s && s.pr };
        A.set(false);
        try { localStorage.removeItem('xrAnchor'); localStorage.removeItem('xrPlace'); } catch (e2) { /* storage blocked */ }
        HOST.home.recenter(); await F.runUntil(null, 150);
        return o;
      });
      const at = (r, x) => r && x.every((v, i) => Math.abs(v - r[i]) < 1e-6);
      if (!at(an.rig, [1, 1.6, -1, 0.5]) || !at(an.after, [1, 1.6, -1, 0.5])) out.push('the cards on an anchored place (HOST.anchor.frame), Recenter: ' + JSON.stringify(an));
      const fin = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
      if (!an.on.held || !fin(an.on.off, 3) || !fin(an.on.pp, 3) || !Number.isFinite(an.on.pr)) out.push('Anchor on the home: no place stored from HOST.home.xrPose(): ' + JSON.stringify(an.on));
      // a pretend hand announced only to three.js's controller group, the session listing no input source (a headset on a
      // desk, the bench's): its ray reaches the cards; disconnected, the ray goes
      const ph = await hp.evaluate(async () => {
        const F = window.__fp, s = F.session, r = HOST.renderer, g = r.xr.getController(1), srcs = s.inputSources, bn = HOST.bench, o = {};
        const S = window.__xrSeat, M = window.__aimM(2, 1), W = S.m(M, S.H);
        const lines = () => HOST.home.scene.children.filter(c => c.isLine && c.visible).length;
        const fake = { handedness: 'left', targetRayMode: 'tracked-pointer', profiles: ['oculus-touch-v3'], gamepad: null, hand: null };
        s.inputSources = [];
        HOST.bench = { pre(t, f) { if (f) { g.matrix.fromArray(W); g.matrixWorld.copy(g.matrix); g.visible = true; } }, post() {}, on: () => false, hold: () => false, hush: () => false };
        try {
          await F.runUntil(() => lines() === 0, 1000);
          o.none = lines();
          g.dispatchEvent({ type: 'connected', data: fake });
          await F.runUntil(() => HOST.home.hovered(1), 3000);
          o.src = HOST.home.state().src[1]; o.hovered = HOST.home.hovered(1); o.lines = lines(); o.lit = !!HOST.home.parts().land[2].hover;
          const org = new THREE.Vector3().setFromMatrixPosition(g.matrix), dir = new THREE.Vector3(0, 0, -1).transformDirection(g.matrix), hit = HOST.home.ray(1, org, dir);
          o.ray = hit ? hit.key : null;
          g.dispatchEvent({ type: 'disconnected', data: fake });
          await F.runUntil(() => !HOST.home.hovered(1), 2000);
          await F.runUntil(null, 100);
          o.gone = { src: HOST.home.state().src[1], hovered: HOST.home.hovered(1), lines: lines() };
        } finally {
          if (bn === undefined) delete HOST.bench; else HOST.bench = bn;
          s.inputSources = srcs;
          g.dispatchEvent({ type: 'connected', data: srcs[1] });
        }
        await F.runUntil(null, 100);
        o.restored = HOST.home.state().src;
        return o;
      });
      if (ph.none !== 0 || !ph.src || !ph.hovered || ph.lines !== 1 || !ph.lit || !/^h:2:/.test(ph.ray || '') || ph.gone.src || ph.gone.hovered || ph.gone.lines !== 0 || !ph.restored.every(Boolean)) out.push('a pretend hand (connected to the group only): ' + JSON.stringify(ph));
      // the Update question (HOST.live) on the home: in its scene, shown; gone with the question
      const uq = await hp.evaluate(async () => {
        const L = HOST.live.state(), XQ = HOST.live.xr(), was = L.ask, F = window.__fp, o = {};
        L.ask = { kind: 'shell', key: '', text: 'A new version of the app is ready.', hidden: false };
        try {
          for (let i = 0; i < 4; i++) { HOST.live.xrTick(); F.step(1); }
          o.parent = !!XQ.mesh && XQ.mesh.parent === HOST.home.scene; o.visible = !!(XQ.mesh && XQ.mesh.visible);
          o.cam = XQ.cam === HOST.home.parts().cam;
        } finally { L.ask = was; }
        HOST.live.xrTick();
        o.after = !!(XQ.mesh && XQ.mesh.visible);
        return o;
      });
      if (!uq.parent || !uq.visible || !uq.cam || uq.after) out.push('the Update question on the home: ' + JSON.stringify(uq));
      // (v294, R2) in a joined shared room (HOST.collab.joined faked, HOST.room.inRoom and away stubbed: in the room, at no
      // station; all put back): enterBare opens the home (until v293 it refused), its cards hidden away from every station,
      // one listener pair, then exit lets it go
      const jr = await hp.evaluate(async () => {
        const C = HOST.collab, R = HOST.room, d = Object.getOwnPropertyDescriptor(C, 'joined'), stub = { inRoom: R.inRoom, away: R.away, cards: R.cards }, s = HOST.session, o = { exit: HOST.home.exit() }, g0 = HOST.home.state().gpair;
        const put = () => { if (d) Object.defineProperty(C, 'joined', d); else delete C.joined; Object.assign(R, stub); };
        const seen = () => HOST.home.parts().land.filter(P => P.mesh.visible).length;
        Object.defineProperty(C, 'joined', { get: () => true, configurable: true });
        R.inRoom = () => true; R.away = () => true;
        try {
          o.ok = HOST.home.enterBare(s);
          await window.__fp.runUntil(() => HOST.home.state().frames > 5, 3000);
          await window.__fp.runUntil(null, 200);
          const S = HOST.home.state();
          Object.assign(o, { mode: S.mode, shown: S.shown, cards: S.cards, seen: seen(), listeners: S.listeners, gpair: S.gpair === g0, frames: S.frames,
            stage: HOST.stage() === HOST.home.scene, key: HOST.curKey, cur: !!HOST.cur, same: HOST.session === s });
          // (R2 review: the contrast) at an All stories circle (HOST.room.cards stubbed true) the same home shows its cards;
          // the room left (joined and the stubs put back) they show again, as the design's paths 6 and 9
          R.cards = () => true;
          await window.__fp.runUntil(() => HOST.home.state().shown && seen() > 0, 3000);
          o.atAll = { shown: HOST.home.state().shown, seen: seen() };
          R.cards = () => false;
          await window.__fp.runUntil(() => !HOST.home.state().shown && !seen(), 3000);
          o.away2 = { shown: HOST.home.state().shown, seen: seen() };
          put();
          await window.__fp.runUntil(() => HOST.home.state().shown && seen() > 0, 3000);
          o.left = { shown: HOST.home.state().shown, seen: seen(), joined: !!C.joined, mode: HOST.home.state().mode };
          o.exit2 = HOST.home.exit();
          const T = HOST.home.state();
          o.after = { mode: T.mode, listeners: T.listeners };
        } finally { put(); }
        o.joined = !!C.joined;
        return o;
      });
      if (!jr.exit || jr.ok !== true || jr.mode !== 'bare' || jr.shown || !jr.cards || jr.seen || jr.listeners !== 3 || !jr.gpair || !(jr.frames > 5) || !jr.stage || jr.key || jr.cur || !jr.same) out.push('enterBare in a joined room (R2: the home, its cards hidden away from every station): ' + JSON.stringify(jr));
      if (!jr.atAll || !jr.atAll.shown || !jr.atAll.seen || !jr.away2 || jr.away2.shown || jr.away2.seen) out.push('the home in a joined room: its cards not shown at an All stories circle, or not hidden again away from it: ' + JSON.stringify(jr));
      if (!jr.left || !jr.left.shown || !jr.left.seen || jr.left.joined || jr.left.mode !== 'bare') out.push('the home in a joined room, the room left: its cards not back: ' + JSON.stringify(jr));
      if (!jr.exit2 || jr.after.mode !== 'off' || jr.after.listeners || jr.joined) out.push('enterBare in a joined room, then exit: ' + JSON.stringify(jr));
      await hp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'home: ' + o));
  });
  // the hand-over with a saved place, toBare, the listeners, the cards against the landing's, a reload
  await step('home: a card hands a saved place to its story, toBare goes back where the story stood, the listeners stay one pair, a story hosts the same cards and pixels (v270), a reload gives Enter VR to continue', async () => {
    const ctx = await homeContext(), out = [];
    const hp = await ctx.newPage();
    hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text()); });
    const bare = () => hp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards && HOST.home.state().src.every(Boolean), null, { timeout: 90000 });
    const built = key => hp.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), key, { timeout: 120000 });
    try {
      await hp.goto(base + 'index.html');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 30000 });
      await hp.click('#btnVR');
      await bare();
      // a saved place (HOST.anchor.saved): the story a card starts takes its scene's offset (a finite Vector3, xrAdopt)
      const s0 = await hp.evaluate(async () => {
        const land = HOST.home.parts().land, A = HOST.anchor;
        window.__sv = A.saved;
        A.saved = () => ({ off: [0.1, 0, 0], s: 1, pp: [-0.5, 0, -0.8], pr: 0.6, q: null, pq: null });
        window.__aim(1, 0);
        await window.__fp.runUntil(() => HOST.home.hovered(0) && land[1].hover, 3000);
        window.__ev('selectstart', 0);
        await window.__fp.runUntil(() => HOST.home.state().armed[0], 2000);
        const armed = HOST.home.state().armed[0];
        window.__ev('select', 0); window.__ev('selectend', 0);
        return { armed, first: HOST.menu.cards()[0].key };
      });
      if (!s0.armed) out.push('the trigger on the first card did not arm it: ' + JSON.stringify(s0));
      else {
        await built(s0.first);
        const s1 = await hp.evaluate(async () => {
          HOST.anchor.saved = window.__sv;
          const S = HOST.home.state(), o = { off: HOST.cur.peek('XR.globeOff.toArray()'), listeners: S.listeners, mode: S.mode };
          // the trigger on a story's controller: nothing of the home's
          window.__away(0);
          await window.__fp.runUntil(null, 150);
          const g = HOST.renderer.xr.getController(0);
          g.dispatchEvent({ type: 'selectstart', data: window.__fp.session.inputSources[0] }); g.dispatchEvent({ type: 'selectend', data: window.__fp.session.inputSources[0] });
          await window.__fp.runUntil(null, 150);
          const T = HOST.home.state();
          o.trig = { mode: T.mode, armed: T.armed, key: HOST.curKey };
          return o;
        });
        // (v270: the story hosts the home's cards, closed: hosted mode and its two session listeners; before, 'off' and none)
        if (!(s1.off.every(Number.isFinite) && Math.abs(s1.off[0] - 0.1) < 1e-9 && Math.abs(s1.off[1]) < 1e-9 && Math.abs(s1.off[2]) < 1e-9) || s1.listeners !== 2 || s1.mode !== 'hosted') out.push('a saved place handed to the story: ' + JSON.stringify(s1));
        if (s1.trig.mode !== 'hosted' || s1.trig.armed.some(Boolean) || s1.trig.key !== s0.first) out.push('the trigger on a story\'s controller after the hand-over: ' + JSON.stringify(s1.trig));
        // toBare from the story: the home where the story's frame stood, its controllers, one listener pair
        const tb = await hp.evaluate(async () => {
          const rp = HOST.cur.peek('GL.rig.position').toArray(), srcs = HOST.cur.peek('XR.ctrls').map(c => c.src), ok = HOST.home.toBare();
          await window.__fp.runUntil(() => HOST.home.state().drawn === HOST.home.state().cards, 20000);
          const S = HOST.home.state();
          return { ok, key: HOST.curKey, cur: !!HOST.cur, mode: S.mode, d: Math.max(...rp.map((v, i) => Math.abs(v - S.rig[i]))), src: S.src, kept: HOST.inputs.every((x, i) => x && x === srcs[i]),
            gpair: S.gpair, listeners: S.listeners, picking: HOST.picking, msg: S.msg };
        });
        if (!tb.ok || tb.key !== '' || tb.cur || tb.mode !== 'bare' || !(tb.d < 1e-6) || !tb.src.every(Boolean) || !tb.kept || tb.gpair !== 1 || tb.listeners !== 3 || !tb.picking || tb.msg) out.push('toBare from the story: ' + JSON.stringify(tb));
      }
      // (v270, T-2) the cards a story hosts are the bare home's, pixel for pixel, but for the header (Back to the story) and the
      // story's own card (Resume): both rays at nothing, the bare cards' hashes (HOST.home.cards()), then a story started in
      // this session and its Stories screen opened (before v270: the same pixels as the landing package's own cards)
      const hh = await hp.evaluate(async () => {
        const F = window.__fp;
        window.__away(0); window.__away(1);
        await F.runUntil(() => !HOST.home.hovered(0) && !HOST.home.hovered(1), 2000);
        await F.runUntil(null, 300);
        window.__cards0 = HOST.home.parts().land.slice();
        return HOST.home.cards();
      });
      const hk = await hp.evaluate(() => HOST.menu.cards()[1].key);
      await hp.evaluate(k => HOST.start(k), hk);
      await built(hk);
      const lh = await hp.evaluate(async () => {
        const F = window.__fp;
        HOST.cur.peek('(XR.stories = true, XR.inStory = true, APP.playing = false, 1)');
        await F.runUntil(() => HOST.home.state().shown && HOST.home.cards().every(c => c.hash && c.visible), 20000);
        await F.runUntil(null, 300);
        const L = HOST.home.parts().land;
        return { cards: HOST.home.cards(), mode: HOST.home.mode, same: L.length === window.__cards0.length && L.every((P, k) => P === window.__cards0[k]),
          onRig: !!(L[0] && L[0].mesh.parent && L[0].mesh.parent.parent === HOST.cur.peek('GL.rig')), back: L[0] ? L[0].regions.map(r => r.id).join() : '' };
      });
      const diff = hh.map((c, k) => (c.key === 'head' || c.key === hk || (lh.cards[k] && c.hash === lh.cards[k].hash && c.key === lh.cards[k].key) ? '' : k)).filter(k => k !== '');
      const mine = hh.findIndex(c => c.key === hk);
      if (hh.length !== lh.cards.length || hh.length < 3 || diff.length || lh.mode !== 'hosted' || !lh.same || !lh.onRig || lh.back !== 'back') out.push('the hosted cards and the bare home\'s (0: the header): ' + JSON.stringify({ bare: hh.length, hosted: lh.cards.length, differ: diff, mode: lh.mode, same: lh.same, onRig: lh.onRig, back: lh.back }));
      if (mine < 1 || hh[mine].hash === lh.cards[mine].hash) out.push('the story\'s own card in its hosted Stories screen is drawn as on the bare home (no Resume): ' + JSON.stringify({ mine, key: hk }));
      // the layout of the hosted cards (as LAND_CHECK checked every story's own, before v270)
      const lc = await hp.evaluate(c => { try { HOST.cur.peek('(() => ' + c + ')()'); return ''; } catch (e) { return e.message; } }, LAND_CHECK);
      if (lc) out.push('the hosted Stories screen: ' + lc);
      // the story put away, the home again (the same card objects: kept): a reload on it (an update, a shell file changed) is the
      // start page with Enter VR to continue, which opens it again
      const back = await hp.evaluate(async () => { const ok = HOST.home.toBare(); await window.__fp.runUntil(() => HOST.home.state().drawn === HOST.home.state().cards, 20000); const L = HOST.home.parts().land; return { ok, gpair: HOST.home.state().gpair, same: L.length === window.__cards0.length && L.every((P, k) => P === window.__cards0[k]) }; });
      if (!back.ok || back.gpair !== 1 || !back.same) out.push('toBare from the second story, a third bare entry, the same cards: ' + JSON.stringify(back));
      await hp.evaluate(() => HOST.live.reload('asked'));
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.picking && !document.getElementById('xrgo').hidden, null, { timeout: 60000 }).catch(() => {});
      const r0 = await hp.evaluate(() => { const B = HOST.live.state().back; return { key: HOST.curKey, go: document.getElementById('xrgo').hidden ? '' : document.getElementById('xrgo').textContent, session: !!HOST.session, back: B ? { key: B.key, home: B.home, xr: B.xr } : null }; });
      let r1 = null;
      if (r0.go) {
        await hp.click('#xrgo');
        await hp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare', null, { timeout: 60000 }).catch(() => {});
        r1 = await hp.evaluate(() => ({ mode: HOST.home.mode, key: HOST.curKey, cur: !!HOST.cur }));
        await hp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      }
      if (r0.key || r0.go !== 'Enter VR to continue' || r0.session || !r0.back || r0.back.home !== 1 || r0.back.xr !== 'immersive-vr' || !r1 || r1.mode !== 'bare' || r1.key || r1.cur) out.push('a reload on the home: ' + JSON.stringify({ r0, r1 }));
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'home: ' + o));
  });
  // (v270, T-11) the shell's Stories screen hosted by a story (HOST.home api 2, hosted(XR_HOME) the last line of the
  // story's xrBegin): in a session a story started itself (never the home's bare mode), its Stories button opens the home's
  // cards on the story's rig, the story's own ray lights a card (the home's point), its press arms it and the home's
  // release starts that story exactly once in the same session; HOST.teardown takes the cards off the old rig, the next story
  // hosts the same objects, Back on the header closes the screen through the story's hook; away in a shared room the cards
  // hide and take no ray (at an All stories circle they show); the session's end frees them and the home's listeners
  await step('home: hosted: Stories in a story shows the shell\'s cards on the story\'s rig, a card opens another story in the same session, the same cards hang there, Back returns, a room\'s away hides them, the session\'s end frees them', async () => {
    const ctx = await homeContext(), out = [];
    const hp = await ctx.newPage();
    hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
    hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text()); });
    const built = key => hp.waitForFunction(k => HOST.curKey === k && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), key, { timeout: 120000 });
    // the story's Stories button, pressed as a click on its main panel's region; then the cards up and drawn
    const stories = () => hp.evaluate(async () => {
      const F = window.__fp, P = HOST.cur.peek;
      await F.runUntil(() => P('XR.main.regions.some(r => r.id === "stories")'), 5000);
      const r = P('XR.main.regions.find(r => r.id === "stories")');
      if (!r) return { button: false, ids: P('XR.main.regions.map(r => r.id)') };
      r.fn();
      await F.runUntil(() => HOST.home.state().shown && HOST.home.cards().every(c => c.visible && c.hash), 20000);
      const S = HOST.home.state(), L = HOST.home.parts().land, rig = P('GL.rig');
      // (where they stand from the head at its seat, the review: their middle, the header's, in front of the eyes at reading
      // distance, not at the room's origin; its face towards the eyes)
      let at = null;
      if (L[0]) {
        rig.updateMatrixWorld(true);
        const h = P('XR.head').clone(), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(P('XR.headQ')), c = L[0].mesh.getWorldPosition(new THREE.Vector3());
        const to = c.clone().sub(h), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L[0].mesh.getWorldQuaternion(new THREE.Quaternion()));
        fw.y = 0; to.y = 0;
        at = { d: c.distanceTo(h), ahead: fw.normalize().angleTo(to.clone().normalize()), faces: -n.setY(0).normalize().dot(to.normalize()), seat: Math.hypot(h.x - window.__xrSeat.x, h.z - window.__xrSeat.z) };
      }
      return { button: true, stories: P('XR.stories'), mode: S.mode, shown: S.shown, on: S.on, cards: S.cards, menu: HOST.menu.cards().length, listeners: S.listeners, gpair: S.gpair, at,
        onRig: !!(L[0] && L[0].mesh.parent && L[0].mesh.parent.parent === rig), visible: HOST.home.cards().filter(c => c.visible).length, world: P('GL.world.visible'), main: P('XR.main.mesh.visible') };
    });
    try {
      // (a) a session the story started (its own xrStart from its page, never HOST.bare.enter)
      await hp.goto(base + 'index.html#airports');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.loading.built(), null, { timeout: 120000 });
      await hp.evaluate(() => { HOST.closePicker && HOST.closePicker(); return HOST.cur.peek('xrStart("immersive-vr")'); });
      await hp.waitForFunction(() => window.__fp.session && HOST.session === window.__fp.session && HOST.cur.peek('XR.on') && HOST.home.state().cards > 1, null, { timeout: 30000 }).catch(() => {});
      const a0 = await hp.evaluate(() => { const S = HOST.home.state(); return { mode: S.mode, api: S.api, cards: S.cards, shown: S.shown, listeners: S.listeners, bare: HOST.bare.state ? !!HOST.bare.state().busy : false }; });
      if (a0.mode !== 'hosted' || a0.api !== 2 || !(a0.cards > 1) || a0.shown || a0.listeners !== 2) out.push('(a) a session a story started: the home hosted from its first frames, the cards built and closed: ' + JSON.stringify(a0));
      const a1 = await stories();
      if (!a1.button || !a1.stories || a1.mode !== 'hosted' || !a1.shown || a1.on !== 'story' || a1.cards !== a1.menu + 1 || a1.visible !== a1.cards || !a1.onRig || a1.listeners !== 2 || a1.gpair !== 1 || a1.world || a1.main) out.push('(a) Stories in the story: ' + JSON.stringify(a1));
      const cardsAt = A => !!(A && A.at && A.at.seat < 0.05 && A.at.d > 0.5 && A.at.d < 2.5 && A.at.ahead < 0.6 && A.at.faces > 0.7);
      if (!cardsAt(a1)) out.push('(a) the hosted cards not in front of the head at its seat, facing it: ' + JSON.stringify(a1.at));
      const lc = await hp.evaluate(c => { try { HOST.cur.peek('(() => ' + c + ')()'); return ''; } catch (e) { return e.message; } }, LAND_CHECK);
      if (lc) out.push('(a) the hosted Stories screen: ' + lc);
      // the story's own ray on the card of another story: the home's point, the card lit; the story's press arms it, the home's
      // release starts it, once
      const T = await hp.evaluate(() => { const L = HOST.menu.cards(), k = L.findIndex(s => s.key !== 'airports' && !s.menu); return { k: k + 1, key: L[k].key }; });
      const a2 = await hp.evaluate(async T => {
        const F = window.__fp, land = HOST.home.parts().land;
        window.__rig1 = HOST.cur.peek('GL.rig'); window.__land1 = land.slice();
        window.__aim(T.k, 0);
        await F.runUntil(() => HOST.home.hovered(0) && land[T.k].hover, 3000);
        const c = HOST.cur.peek('XR.ctrls[0]'), hook = HOST.cur.peek('XR_HOME');
        const o = { hovered: HOST.home.hovered(0), kind: c.hover && c.hover.kind, same: !!(c.hover && c.hover.point === hook.hover(0)), lit: land[T.k].hover };
        const go0 = HOST.go, calls = window.__goCalls = [];
        HOST.go = k => { calls.push(k); return go0(k); };
        window.__ev('selectstart', 0);
        await F.runUntil(() => HOST.home.state().armed[0], 2000);
        o.armed = HOST.home.state().armed[0];
        window.__ev('select', 0); window.__ev('selectend', 0);
        await new Promise(r => setTimeout(r, 0));
        o.calls = calls.slice();
        return o;
      }, T);
      if (!a2.hovered || a2.kind !== 'shell' || !a2.same || a2.lit !== 'card' || !a2.armed || a2.calls.join() !== T.key) out.push('(a) a card pressed in the story (its ray, its press, the home\'s release, one switch): ' + JSON.stringify(a2));
      await built(T.key).catch(() => {});
      await hp.waitForTimeout(300);
      const a3 = await hp.evaluate(() => {
        const S = HOST.home.state(), L = HOST.home.parts().land, g = L[0] && L[0].mesh.parent, old = window.__rig1;
        return { key: HOST.curKey, calls: window.__goCalls.length, same: HOST.session === window.__fp.session, mode: S.mode, on: S.on, shown: S.shown, offOld: !old.children.includes(g),
          onNew: !!(g && g.parent === HOST.cur.peek('GL.rig')), objs: L.length === window.__land1.length && L.every((P, k) => P === window.__land1[k]), visible: HOST.home.cards().filter(c => c.visible).length,
          stories: HOST.cur.peek('XR.stories'), inStory: HOST.cur.peek('XR.inStory') };
      });
      if (a3.key !== T.key || a3.calls !== 1 || !a3.same || a3.mode !== 'hosted' || a3.on !== 'story' || a3.shown || !a3.offOld || !a3.onNew || !a3.objs || a3.visible || a3.stories || !a3.inStory) out.push('(a) the next story (one switch, the same session, the same card objects off the old rig and on its own, closed): ' + JSON.stringify(a3));
      // its Stories screen: the same cards, its own card Resume; Back on the header: the story's hook, no switch
      const a4 = await stories();
      if (!a4.button || !a4.shown || !a4.onRig || a4.visible !== a4.cards || !cardsAt(a4)) out.push('(a) Stories in the second story: ' + JSON.stringify(a4));
      const a5 = await hp.evaluate(async () => {
        const F = window.__fp, P = HOST.home.parts().land[0], m = P.mesh, r = P.regions.find(x => x.id === 'back'), S = window.__xrSeat;
        if (!r) return { back: false };
        m.updateMatrixWorld(true);
        const w = new THREE.Vector3(((r.x + r.w / 2) / P.w - 0.5) * m.geometry.parameters.width, (0.5 - (r.y + r.h / 2) / P.h) * m.geometry.parameters.height, 0).applyMatrix4(m.matrixWorld);
        const hp = w.applyMatrix4(new THREE.Matrix4().fromArray(Array.from(S.M)).invert()); hp.y -= S.H;
        const o = new THREE.Vector3(0.2, -0.35, -0.3), L = new THREE.Matrix4().lookAt(o, hp, new THREE.Vector3(0, 1, 0)); L.setPosition(o);
        window.__fp.session.inputSources[0].targetRaySpace.matrix = new Float32Array(L.elements);
        await F.runUntil(() => HOST.home.hovered(0) && P.hover === 'back', 3000);
        const hov = P.hover;
        window.__goCalls.length = 0;
        window.__ev('selectstart', 0);
        await F.runUntil(() => HOST.home.state().armed[0], 2000);
        window.__ev('select', 0); window.__ev('selectend', 0);
        await new Promise(r => setTimeout(r, 0));
        await F.runUntil(null, 200);
        return { back: true, hov, stories: HOST.cur.peek('XR.stories'), inStory: HOST.cur.peek('XR.inStory'), go: window.__goCalls.length, shown: HOST.home.state().shown,
          visible: HOST.home.cards().filter(c => c.visible).length, world: HOST.cur.peek('GL.world.visible') };
      });
      if (!a5.back || a5.hov !== 'back' || a5.stories || !a5.inStory || a5.go || a5.shown || a5.visible || !a5.world) out.push('(a) Back on the hosted header: ' + JSON.stringify(a5));
      // (e) in a shared room, away from every station (HOST.room stubbed): hidden, no ray; at an All stories circle: shown
      const e = await hp.evaluate(async () => {
        const F = window.__fp, R = HOST.room, was = { away: R.away, inRoom: R.inRoom, cards: R.cards }, hook = HOST.cur.peek('XR_HOME'), o = {};
        HOST.cur.peek('XR.stories = true');
        await F.runUntil(() => HOST.home.state().shown, 3000);
        const open0 = hook.open;
        try {
          R.away = () => true; R.inRoom = () => true; R.cards = () => false;
          hook.open = () => true;   // (the story closes its own screen away from every station, xrBegin: the home's own rule held up here)
          await F.runUntil(null, 200);
          o.away = { shown: HOST.home.state().shown, visible: HOST.home.cards().filter(c => c.visible).length, ray: HOST.home.ray(0, new THREE.Vector3(window.__xrSeat.x, 1.6, window.__xrSeat.z), new THREE.Vector3(0, 0, -1)) };
          R.cards = () => true;
          await F.runUntil(null, 200);
          o.circle = { shown: HOST.home.state().shown };
        } finally { hook.open = open0; Object.assign(R, was); }
        HOST.cur.peek('XR.stories = false');
        await F.runUntil(null, 100);
        return o;
      });
      if (e.away.shown || e.away.visible || e.away.ray !== null || !e.circle.shown) out.push('(e) away in a room the cards hide, at an All stories circle they show: ' + JSON.stringify(e));
      // (T-9's second half, the review) the list changed during the session (the Experiments set opened: HOST.listRev): the
      // hosted cards built again from HOST.menu.cards() within frames; then the main set again
      const lr = await hp.evaluate(async () => {
        const F = window.__fp, keys = () => HOST.home.cards().map(c => c.key).join(), want = () => ['head'].concat(HOST.menu.cards().map(c => c.key)).join(), o = { k0: keys() };
        try {
          HOST.menu.open('experiments');
          await F.runUntil(() => keys() === want(), 3000);
          o.k1 = keys(); o.want = want();
        } finally { HOST.menu.open('main'); }
        await F.runUntil(() => keys() === want(), 3000);
        o.k2 = keys(); o.back = want();
        return o;
      });
      if (lr.k1 !== lr.want || lr.k1 === lr.k0 || lr.k2 !== lr.back) out.push('a list change in the session: the hosted cards not built again from it: ' + JSON.stringify(lr));
      // the session's end in a hosted story: the cards freed, the home off, no listeners
      await hp.evaluate(async () => { await HOST.session.end(); });
      await hp.waitForFunction(() => !HOST.session && HOST.home.mode === 'off', null, { timeout: 10000 }).catch(() => {});
      const z = await hp.evaluate(() => { const S = HOST.home.state(); return { mode: S.mode, cards: S.cards, listeners: S.listeners, on: S.on, session: !!HOST.session }; });
      if (z.mode !== 'off' || z.cards || z.listeners || z.on || z.session) out.push('the session ended in a hosted story: ' + JSON.stringify(z));
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'home: hosted: ' + o));
  });
  // (v271) the cards warmed in the background: in a session a story began (never the bare home, so no card was drawn), its
  // Stories screen never opened, every card is drawn and on the graphics chip within a bounded number of frames
  // (HOST.home.state().warm), at most one step (a draw or an upload) a frame and at least 6 frames (WARM.gap) between two,
  // no card shown meanwhile, and no step once all are warm; the cards built again for the other set (HOST.menu.open, as a
  // story of the other set does) are warmed again, but not in a shared room away from every station (a pretend HOST.room),
  // not while a trigger is held, not while the story builds its own sets (a pretend GL.jobPend); the first opening then
  // draws no card again and shows them all at once. HOST.home.warm false (v270's way): nothing drawn before the opening,
  // which draws them (two first draws a frame)
  await step('home: warm: in a session a story began, the closed Stories cards are drawn and sent in the background one step every 6 frames or more and never shown, again after a set change, never away in a room, with a trigger held or while the story builds its sets; the first opening draws none again; HOST.home.warm false draws nothing before it (v271); a hold older than HOST.home.warmHold no longer holds it back, by the polled button or the grip\'s event (v272)', async () => {
    const ctx = await homeContext(), out = [];
    try {
      for (const warm of [true, false]) {
        const hp = await ctx.newPage(), tag = warm ? '(warm) ' : '(warm false) ';
        hp.on('pageerror', e => out.push(tag + 'page error: ' + (e.stack || e.message)));
        hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push(tag + 'console: ' + m.text()); });
        await hp.goto(base + 'index.html#airports');
        await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.loading.built(), null, { timeout: 120000 });
        const r = await hp.evaluate(async warm => {
          const F = window.__fp, W = { frames: 0, maxStep: 0, shown: 0, visible: 0, last: 0, doneAt: 0, lastAt: 0, minGap: 1e9, whys: {} };
          HOST.home.warm = warm;
          if (HOST.closePicker) HOST.closePicker();
          HOST.cur.peek('xrStart("immersive-vr")');
          const t0 = performance.now();
          while (!(F.session && HOST.session === F.session && HOST.cur.peek('XR.on') && F.session.inputSources.length === 2)) {
            if (performance.now() - t0 > 30000) return { err: 'no session' };
            await new Promise(res => setTimeout(res, 20));
          }
          window.__away(0); window.__away(1);   // (no ray on a card: no hover to draw)
          const prev = F.onFrame;
          F.onFrame = () => {
            if (prev) prev();
            const S = HOST.home.state(), n = S.warm.draws + S.warm.uploads;
            W.frames++; W.maxStep = Math.max(W.maxStep, n - W.last);
            if (n > W.last) { if (W.lastAt) W.minGap = Math.min(W.minGap, W.frames - W.lastAt); W.lastAt = W.frames; }
            W.last = n; W.whys[S.warm.why] = (W.whys[S.warm.why] || 0) + 1;
            if (S.shown) W.shown++;
            W.visible = Math.max(W.visible, HOST.home.parts().land.filter(P => P.mesh.visible && P.mesh.material.opacity > 0).length);   // (v273: the unseen draw, opacity 0, is not shown)
            if (!W.doneAt && S.warm.of > 1 && S.warm.done === S.warm.of) W.doneAt = W.frames;
          };
          if (warm) await F.runUntil(() => W.doneAt, 60000); else await F.runUntil(() => W.frames >= 400, 60000);
          const S0 = HOST.home.state();
          const o = { frames: W.frames, doneAt: W.doneAt, mode: S0.mode, cards: S0.cards, drawn: S0.drawn, warm: S0.warm, hashed: HOST.home.cards().filter(c => c.hash).length };
          if (warm && W.doneAt) {
            const steps = () => { const w = HOST.home.state().warm; return w.draws + w.uploads; }, done = () => { const w = HOST.home.state().warm; return w.of > 1 && w.done === w.of; };
            const frames = async n => { for (let k = 0; k < n; k++) { F.step(1); await new Promise(res => setTimeout(res, 4)); } };
            const run = async n => { const k = steps(); W.whys = {}; await frames(n); const w = HOST.home.state().warm; return { steps: steps() - k, done: w.done, of: w.of, whys: Object.assign({}, W.whys) }; };
            // all warm: nothing more done
            o.quiet = await run(300);
            // a shared room away from every station (a pretend room's answers), the other set's cards built: none warmed there
            const R = HOST.room, was = R ? { inRoom: R.inRoom, cards: R.cards, away: R.away } : null;
            if (R) { R.inRoom = () => true; R.cards = () => false; if (!R.away) R.away = () => true; } else HOST.room = { away: () => true, inRoom: () => true, cards: () => false };
            // (the story told it never was in the room before the room's answers go back: leaving a room opens its Stories screen
            // as for a new wearer, xrFreshStart, which would draw the cards itself)
            try { o.rebuilt1 = HOST.menu.open('experiments'); o.away = await run(150); } finally { HOST.cur.peek('XR.inRoom = false'); if (R) Object.assign(R, was); else delete HOST.room; }
            o.awayDone = await F.runUntil(done, 60000);
            // a trigger held, then the story building its sets between frames (a pretend GL.jobPend): none warmed meanwhile
            const pad = F.session.inputSources[0].gamepad;
            o.rebuilt2 = HOST.menu.open('main');
            pad.buttons[0].pressed = true;
            // (v272) a fresh hold blocks; the same hold, older than the limit (HOST.home.warmHold, 5,000 ms, set below the
            // time held so far), no longer does: the cards warm and why is no longer hands. Then the grip's event, as a pinch
            o.limit0 = HOST.home.warmHold;
            try {
              o.hands = await run(150);
              const tH = performance.now(); HOST.home.warmHold = 200;
              o.old = await run(150); o.old.ms = Math.round(performance.now() - tH);
              HOST.home.warmHold = null; o.limit1 = HOST.home.warmHold;
              // released, then pressed again at the default limit: a new hold's clock starts afresh and blocks again
              pad.buttons[0].pressed = false; await frames(30); pad.buttons[0].pressed = true;
              o.again = await run(100);
            } finally { pad.buttons[0].pressed = false; HOST.home.warmHold = null; }
            const g1 = HOST.renderer.xr.getController(1);
            o.rebuilt3 = HOST.menu.open('experiments');
            g1.dispatchEvent({ type: 'squeezestart', data: F.session.inputSources[1] });
            try {
              o.grip = await run(100);
              HOST.home.warmHold = 200;
              o.gripOld = await run(150);
            } finally { g1.dispatchEvent({ type: 'squeezeend', data: F.session.inputSources[1] }); HOST.home.warmHold = null; }
            o.rebuilt4 = HOST.menu.open('main');
            const jp = HOST.cur.peek('GL.jobPend');   // (airports builds no set between frames: its GL.jobPend stays as set here)
            HOST.cur.peek('GL.jobPend = true');
            try { o.prime = await run(150); } finally { HOST.cur.peek('GL.jobPend = ' + JSON.stringify(jp === undefined ? false : jp)); }
            o.handsDone = await F.runUntil(done, 60000);
            await F.runUntil(null, 2500);   // (a whole round of the sweep: a card whose look changed meanwhile drawn again)
            o.bad = HOST.home.state().warm.bad;
          }
          o.maxStep = W.maxStep; o.minGap = W.minGap; o.shown = W.shown; o.visible = W.visible; o.stories = HOST.cur.peek('XR.stories');
          const L = HOST.home.parts().land, nd0 = L.map(P => P.nd || 0);
          // the story's own Stories button, as a press on its main panel's region
          await F.runUntil(() => HOST.cur.peek('XR.main.regions.some(r => r.id === "stories")'), 5000);
          const b = HOST.cur.peek('XR.main.regions.find(r => r.id === "stories")');
          if (!b) { o.button = false; return o; }
          b.fn();
          o.openFrames = await F.runUntil(() => HOST.home.state().shown && L.every(P => P.mesh.visible), 20000);
          await F.runUntil(null, 200);
          o.redrawn = L.map((P, k) => (P.nd || 0) - nd0[k]).filter(Boolean).length;
          const S1 = HOST.home.state();
          o.after = { shown: S1.shown, drawn: S1.drawn, cards: S1.cards, visible: L.filter(P => P.mesh.visible).length };
          F.onFrame = prev;
          return o;
        }, warm);
        if (r.err || r.button === false) out.push(tag + JSON.stringify(r));
        else if (warm) {
          if (r.mode !== 'hosted' || !(r.cards > 1) || !r.doneAt || r.doneAt > 1500 || r.drawn !== r.cards || r.hashed !== r.cards || r.warm.done !== r.cards || !r.warm.on) out.push(tag + 'every card drawn and sent within 1,500 frames, the screen closed: ' + JSON.stringify(r));
          if (r.maxStep > 1 || r.minGap < 6 || r.shown || r.visible || r.stories) out.push(tag + 'one step a frame at most, 6 frames or more between two, no card shown while it warmed: ' + JSON.stringify(r));
          if (r.quiet && r.quiet.steps) out.push(tag + 'no step once every card is warm: ' + JSON.stringify(r));
          if (!r.rebuilt1 || !r.away || r.away.steps || !(r.away.done < r.away.of) || !r.awayDone || r.awayDone > 1500) out.push(tag + 'in a shared room away from every station the other set\'s cards are not warmed, and are once back: ' + JSON.stringify(r));
          if (!r.rebuilt2 || !r.hands || r.hands.steps || !(r.hands.done < r.hands.of) || !r.hands.whys.hands) out.push(tag + 'nothing warmed while a trigger is held: ' + JSON.stringify(r));
          if (r.limit0 !== 5000 || r.limit1 !== 5000 || !r.old || !(r.old.steps > 0) || (r.old.whys.hands || 0) > 1 || !r.again || r.again.steps || !r.again.whys.hands) out.push(tag + 'a hold older than the limit (HOST.home.warmHold, 5,000 ms by default) no longer holds the warming back, and why is no longer hands; released and pressed again, it holds it back again: ' + JSON.stringify(r));
          if (!r.rebuilt3 || !r.grip || r.grip.steps || !r.grip.whys.hands || !r.gripOld || !(r.gripOld.steps > 0) || (r.gripOld.whys.hands || 0) > 1) out.push(tag + 'a grip held (its event, as a pinch) holds the warming back, and no longer once older than the limit: ' + JSON.stringify(r));
          if (!r.rebuilt4 || !r.prime || r.prime.steps || !r.prime.whys.build || !r.handsDone || r.handsDone > 1500 || r.bad) out.push(tag + 'nothing warmed while the story builds its sets, all warmed after: ' + JSON.stringify(r));
          if (r.redrawn || r.openFrames > 2 || !r.after.shown || r.after.visible !== r.after.cards) out.push(tag + 'the first opening draws no card again and shows them all at once: ' + JSON.stringify(r));
        } else {
          if (r.warm.on || r.drawn || r.warm.draws || r.warm.uploads || r.hashed || r.shown || r.visible) out.push(tag + 'nothing drawn before the opening: ' + JSON.stringify(r));
          if (!r.after.shown || r.after.drawn !== r.after.cards || r.after.visible !== r.after.cards || r.redrawn !== r.after.cards) out.push(tag + 'the opening draws every card: ' + JSON.stringify(r));
        }
        await hp.close();
      }
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'home: warm: ' + o));
  });
  // (v273) the opening and closing of a story's Stories screen in a headset (docs/headset-runs-2026-12-03.md, part 9): the
  // address and the page's title stay as they are during the session (writing them made the Quest 3's browser miss the next
  // frame, at every opening and closing) and are written once it ends; before the first opening every card was drawn once by
  // the renderer, unseen (opacity 0, one at a time, put back the next frame: warm.used), so the opening has nothing new for
  // the graphics chip; the opening sends no whole card (no card's texture version moves); (v274) a card lit by a ray, and
  // unlit, is sent whole (as v272: on the Quest 3 the bands' sends were followed by a late frame, part 10), and only with the
  // bench's switch home.bands (a stand-in HOST.bench.ab) sends only its outline's bands (P.hb, panelPatch), the light
  // changing no pixel outside them; a card lit as the screen closes, the ray still on it as it opens again, is not drawn
  // again at the opening (v273 drew it dark in the opening's frame and lit 60 ms later); a shared room's address, going
  // into one and out of it, is written at once (a stand-in HOST.collab.hash). Only airports: the shell's setUrl and the
  // home's cards are the same for every story and the studio. It fails on v272 (the address and title change at the
  // opening, no card is used before it) and on v273 (a lit card is sent in bands, and drawn again as the screen reopens)
  await step('home: open frame: in a headset session the address and title wait for its end, the cards are drawn unseen before the first opening, which sends no whole card, a lit card is sent whole (only its outline\'s bands with the bench switch), and a card lit as the screen opens again is not drawn again', async () => {
    const ctx = await homeContext(), out = [];
    try {
      const hp = await ctx.newPage();
      hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
      hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text()); });
      await hp.goto(base + 'index.html#airports');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.loading.built(), null, { timeout: 120000 });
      const r = await hp.evaluate(async () => {
        const F = window.__fp, o = {}, L = () => HOST.home.parts().land;
        if (HOST.closePicker) HOST.closePicker();
        HOST.cur.peek('xrStart("immersive-vr")');
        const t0 = performance.now();
        while (!(F.session && HOST.session === F.session && HOST.cur.peek('XR.on') && F.session.inputSources.length === 2)) {
          if (performance.now() - t0 > 30000) return { err: 'no session' };
          await new Promise(res => setTimeout(res, 20));
        }
        window.__away(0); window.__away(1);   // (no ray on a card)
        // the warming and its unseen draws: at most one card shown at a time, never seen, each put back
        const W = { seen: 0, many: 0, primed: 0 }, prev = F.onFrame;
        F.onFrame = () => { if (prev) prev(); const v = L().filter(P => P.mesh.visible); W.many = Math.max(W.many, v.length); W.seen += v.filter(P => P.mesh.material.opacity > 0).length; W.primed += v.length; };
        try { o.usedAt = await F.runUntil(() => { const w = HOST.home.state().warm; return w.of > 1 && w.used === w.of; }, 30000); } finally { F.onFrame = prev; }
        await F.runUntil(null, 100);
        o.W = W; o.warm = HOST.home.state().warm; o.opac = L().filter(P => P.mesh.material.opacity !== 1 || !P.mesh.frustumCulled).length;
        const hist = { n: 0 }, rs = history.replaceState, ps = history.pushState;
        history.replaceState = function () { hist.n++; return rs.apply(this, arguments); };
        history.pushState = function () { hist.n++; return ps.apply(this, arguments); };
        const at0 = { hash: location.hash, title: document.title }, ver0 = L().map(P => P.tex.version), nd0 = L().map(P => P.nd || 0);
        try {
          // the story's own Stories button, as a press on its main panel's region
          await F.runUntil(() => HOST.cur.peek('XR.main.regions.some(r => r.id === "stories")'), 5000);
          const b = HOST.cur.peek('XR.main.regions.find(r => r.id === "stories")');
          if (!b) return { err: 'no Stories button' };
          b.fn();
          o.openFrames = await F.runUntil(() => HOST.home.state().shown && L().every(P => P.mesh.visible), 5000);
          await F.runUntil(null, 200);
          o.open = { hash: location.hash, title: document.title, hist: hist.n, onStories: HOST.onStories, later: HOST.urlLater,
            whole: L().filter((P, k) => P.tex.version !== ver0[k]).length, drawn: L().filter((P, k) => (P.nd || 0) !== nd0[k]).length };
          // (v274) a ray on the second card, then away: sent whole (as v272), never in bands, and unlit it is as before. Then with
          // the bench's switch home.bands on (a stand-in HOST.bench.ab, as a bench job sets it): only its outline's bands sent,
          // the whole card never; the light changes no pixel outside those bands (so the card on the graphics chip is the
          // canvas), and unlit it is as before, exactly
          const k = 2, P = L()[k], px = () => P.cx.getImageData(0, 0, P.cv.width, P.cv.height).data;
          const diff = (a, b) => { const d = { n: 0, inside: 0 }; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { const q = i >> 2, x = q % P.cv.width, y = (q / P.cv.width) | 0; d.n++; if (x >= 32 && x < P.cv.width - 32 && y >= 32 && y < P.cv.height - 32) d.inside++; } return d; };
          const A = px();
          let v0 = P.tex.version, pa0 = P.patched || 0;
          window.__aim(k, 0);
          o.litW = await F.runUntil(() => P.hover === 'card' && P.tex.version > v0, 3000);
          o.lightW = { whole: P.tex.version - v0, patched: (P.patched || 0) - pa0, hb: !!P.hb };
          v0 = P.tex.version; pa0 = P.patched || 0;
          window.__away(0);
          o.unlitW = await F.runUntil(() => !P.hover && P.tex.version > v0, 3000);
          o.darkW = Object.assign({ whole: P.tex.version - v0, patched: (P.patched || 0) - pa0 }, diff(A, px()));
          const B0 = HOST.bench;
          HOST.bench = Object.assign(Object.create(B0 || null), { ab: (n, d) => (n === 'home.bands' ? true : B0 && B0.ab ? B0.ab(n, d) : d) });
          try {
            const v1 = P.tex.version, pa1 = P.patched || 0;
            window.__aim(k, 0);
            o.lit = await F.runUntil(() => P.hover === 'card' && (P.patched || 0) >= pa1 + 4, 3000);
            o.light = Object.assign({ whole: P.tex.version - v1, patched: (P.patched || 0) - pa1 }, diff(A, px()));
            const pa2 = P.patched || 0, v2 = P.tex.version;
            window.__away(0);
            o.unlit = await F.runUntil(() => !P.hover && (P.patched || 0) >= pa2 + 4, 3000);
            o.dark = Object.assign({ whole: P.tex.version - v2, patched: (P.patched || 0) - pa2 }, diff(A, px()));
          } finally { if (B0 === undefined) delete HOST.bench; else HOST.bench = B0; }
          // (v274) a card lit as the screen closes, the ray still on it as it opens again: drawn and sent nothing at the
          // opening, lit all through (v273 drew it dark in the opening's frame, then lit 60 ms later)
          const v3 = P.tex.version;
          window.__aim(k, 0);
          o.relit = await F.runUntil(() => P.hover === 'card' && P.tex.version > v3, 3000);
          HOST.cur.peek('XR_HOME.back()');
          await F.runUntil(() => !HOST.home.state().shown, 3000);
          await F.runUntil(null, 300);
          const nd3 = P.nd || 0, v4 = P.tex.version, pa4 = P.patched || 0;
          await F.runUntil(() => HOST.cur.peek('XR.main.regions.some(r => r.id === "stories")'), 5000);
          HOST.cur.peek('XR.main.regions.find(r => r.id === "stories")').fn();
          o.again = { frames: await F.runUntil(() => HOST.home.state().shown && L().every(Q => Q.mesh.visible), 5000) };
          await F.runUntil(null, 300);
          Object.assign(o.again, { hover: P.hover, drawn: (P.nd || 0) - nd3, whole: P.tex.version - v4, patched: (P.patched || 0) - pa4 });
          window.__away(0);
          await F.runUntil(() => !P.hover, 3000);
          // Back to the story (the hook's back, as the header's Back to the story)
          HOST.cur.peek('XR_HOME.back()');
          await F.runUntil(() => !HOST.home.state().shown, 3000);
          await F.runUntil(null, 200);
          o.close = { hash: location.hash, title: document.title, hist: hist.n, onStories: HOST.onStories, later: HOST.urlLater };
          // a change asked for in the session (here the Stories screen's address, as a set change asks for it) waits, and is
          // written once the session ends
          HOST.setUrl(true);
          o.asked = { hash: location.hash, later: HOST.urlLater };
          // going into a shared room in the session, and out of it, writes its address at once (Quest shared spaces go by the
          // page's address); in it, an opening leaves the room's address as it is (a stand-in room address: no relay here)
          if (HOST.collab) {
            const real = HOST.collab.hash;
            try {
              HOST.collab.hash = () => '#s=OPNFRM';
              HOST.setUrl(false);
              o.join = { hash: location.hash, later: HOST.urlLater };
              HOST.setUrl(true);
              o.inRoom = { hash: location.hash, later: HOST.urlLater };
            } finally { HOST.collab.hash = real; }
            HOST.setUrl(false);
            o.leave = { hash: location.hash, later: HOST.urlLater };
            HOST.setUrl(true);
          }
        } finally { history.replaceState = rs; history.pushState = ps; }
        await HOST.session.end();
        const t1 = performance.now();
        while (performance.now() - t1 < 5000 && !(!HOST.session && location.hash === '#stories')) await new Promise(res => setTimeout(res, 20));
        o.ended = { session: !!HOST.session, hash: location.hash, title: document.title, later: HOST.urlLater };
        o.at0 = at0;
        return o;
      });
      if (r.err) out.push(JSON.stringify(r));
      else {
        if (!r.usedAt || r.W.seen || r.W.many > 1 || r.W.primed < r.warm.of || r.opac || r.warm.used !== r.warm.of) out.push('every card drawn once by the renderer before the first opening, unseen, one at a time, and put back: ' + JSON.stringify({ usedAt: r.usedAt, W: r.W, warm: r.warm, opac: r.opac }));
        if (!r.openFrames || r.openFrames > 2 || r.open.whole || r.open.drawn) out.push('the opening shows every card at once and sends or draws none again: ' + JSON.stringify(r.open));
        if (r.open.hash !== r.at0.hash || r.open.title !== r.at0.title || r.open.hist || !r.open.onStories || r.open.later !== true) out.push('the opening in a session leaves the address and title as they were (onStories at once, the address later): ' + JSON.stringify({ at0: r.at0, open: r.open }));
        if (!r.litW || r.lightW.whole < 1 || r.lightW.patched || r.lightW.hb || !r.unlitW || r.darkW.whole < 1 || r.darkW.patched || r.darkW.n) out.push('a card lit and unlit is sent whole, never in bands, and unlit is as before: ' + JSON.stringify({ lit: r.litW, light: r.lightW, unlit: r.unlitW, dark: r.darkW }));
        if (!r.lit || r.light.whole || r.light.patched < 4 || !r.light.n || r.light.inside || !r.unlit || r.dark.whole || r.dark.patched < 4 || r.dark.n) out.push('with the bench switch home.bands a card lit and unlit sends only its outline\'s bands, the light changing no pixel outside them, and unlit is as before: ' + JSON.stringify({ lit: r.lit, light: r.light, unlit: r.unlit, dark: r.dark }));
        if (!r.relit || !r.again.frames || r.again.frames > 2 || r.again.hover !== 'card' || r.again.drawn || r.again.whole || r.again.patched) out.push('a card lit as the screen closes and opens again, the ray on it, is drawn and sent nothing at the opening: ' + JSON.stringify({ relit: r.relit, again: r.again }));
        if (r.close.hash !== r.at0.hash || r.close.title !== r.at0.title || r.close.hist || r.close.onStories || r.close.later !== false) out.push('the closing in a session leaves the address and title as they were: ' + JSON.stringify(r.close));
        if (!r.join || r.join.hash !== '#s=OPNFRM' || r.join.later !== null || r.inRoom.hash !== '#s=OPNFRM' || r.inRoom.later !== true || r.leave.hash !== r.at0.hash || r.leave.later !== null) out.push('going into a shared room in a session and out of it writes the address at once: ' + JSON.stringify({ at0: r.at0, join: r.join, inRoom: r.inRoom, leave: r.leave }));
        if (r.asked.hash !== r.at0.hash || r.asked.later !== true || r.ended.session || r.ended.hash !== '#stories' || r.ended.later !== null || r.ended.title === r.at0.title) out.push('an address asked for in the session is written once it ends: ' + JSON.stringify({ asked: r.asked, ended: r.ended }));
      }
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'home: open frame: ' + o));
  });
});
// The design room was parked at v217 (the owner, 26 November 2026) and its sources deleted on 7 December 2026: not in STORY_EXTRA, no card,
// and #design, HOST.go('design') and HOST.start('design') behave as any key this device does not know (nothing starts)
group('parked', () => step('parked: the design room is not offered, and asking for it starts nothing', async () => {
  const r = await page.evaluate(async () => {
    const was = HOST.curKey;
    HOST.start('design'); HOST.go('design');
    await new Promise(res => setTimeout(res, 600));
    return { meta: !!HOST.meta('design'), extra: (self.STORY_EXTRA || []).map(m => m.key).join(), card: !!document.querySelector('#picker [data-story="design"]'), stories: HOST.stories().some(s => s.key === 'design'), was, now: HOST.curKey, busy: !!HOST.busy };
  });
  if (r.meta || r.extra !== 'studio' || r.card || r.stories || r.now !== r.was || r.busy) errors.push('parked design room: ' + JSON.stringify(r));
  await page.evaluate(() => HOST.openPicker());
}));
// The three sets of cards (networks-v404; the owner, 24 December 2026: "add a new card for old stories under experiments and
// move most of what we currently have in experiments into that"): the main one, Experiments and, behind a card there,
// Earlier experiments (HOST.menu, tools/shell/index/16-menu-and-address.js; story.json's "earlier": true). What each set
// holds against story.json is the block packages order's
block('card sets', async () => {
  const J = JSON.stringify;
  // the page: #earlier opens the third set with nothing started; each set's title, brand line, lede and address, and the
  // way there and back by its cards; every story on one set only, HOST.menu.of naming it; the stories switched off in a
  // shared room (a pretend HOST.collab.cardsOff) gone from every set, an empty set without its card, none() with all off;
  // a story started from the third set brings it back
  await step('card sets: on the page #earlier opens Earlier experiments, its last card goes back to Experiments and theirs to the main stories, each set with its own words and address; every story on one set; stories switched off are gone from all three; a story started there brings its set back', async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }), out = [];
    try {
      const p = await ctx.newPage();
      p.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
      await p.goto(base + 'index.html#earlier');
      await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.picking && HOST.menu.at === 'earlier' && document.querySelector('#picker .card[data-story="hello"]'), null, { timeout: 60000 });
      const at = () => p.evaluate(() => ({ at: HOST.menu.at, hash: location.hash, tab: document.title, title: document.getElementById('pickTitle').textContent, brand: document.querySelector('#top .brand span').textContent,
        lede: document.querySelector('#picker .lede').textContent, keys: [...document.querySelectorAll('#picker .card')].map(c => c.dataset.story), cards: HOST.menu.cards().map(c => c.key), cur: HOST.curKey || '', exp: document.getElementById('picker').classList.contains('exp') }));
      const old = await at();
      await p.click('#picker .card[data-story="experiments"]');
      const ex = await at();
      await p.click('#picker .card[data-story="stories"]');
      const main = await at();
      await p.click('#picker .card[data-story="experiments"]');
      const ex2 = await at();
      await p.click('#picker .card[data-story="earlier"]');
      const old2 = await at();
      const words = [[old, 'earlier', '#earlier', 'Earlier experiments', 'earlier experiments', /^First tries/, 'experiments'], [ex, 'experiments', '#experiments', 'Experiments', 'experiments', /^Stories told again/, 'stories'], [main, 'main', '#stories', 'Network stories', 'the stories', /^The same ideas/, 'experiments']];
      for (const [g, w, hash, title, brand, lede, last] of words)
        if (g.at !== w || g.hash !== hash || g.title !== title || g.tab !== title || g.brand !== brand || !lede.test(g.lede) || g.keys[g.keys.length - 1] !== last || J(g.keys) !== J(g.cards) || g.cur || g.exp !== (w !== 'main')) out.push('the set ' + w + ': ' + J(g));
      if (J(ex2) !== J(ex) || J(old2) !== J(old)) out.push('a set opened again differs: ' + J([ex2, old2]));
      if (ex.keys[ex.keys.length - 2] !== 'earlier' || main.keys.includes('earlier')) out.push('the card Earlier experiments: ' + J([ex.keys, main.keys]));
      const all = await p.evaluate(() => HOST.stories().map(m => [m.key, HOST.menu.of(m.key)]));
      const bad = all.filter(([k, w]) => [['main', main], ['experiments', ex], ['earlier', old]].some(([n, g]) => g.keys.includes(k) !== (n === w)));
      if (bad.length || !['main', 'experiments', 'earlier'].every(w => all.some(a => a[1] === w))) out.push('a story on another set than its own, or on two: ' + J(bad.length ? bad : all));
      // (plan row AC) switched off: one of each set; every earlier one, with the studio; every experiment; everything
      const off = await p.evaluate(() => {
        const was = HOST.collab.cardsOff, of = w => HOST.stories().map(m => m.key).filter(k => HOST.menu.of(k) === w), three = ['main', 'experiments', 'earlier'].map(w => of(w)[1]), S = { three };
        const look = list => { const f = new Set(list); HOST.collab.cardsOff = () => f; HOST.listRev++; const o = { none: HOST.menu.none() }; for (const w of ['main', 'experiments', 'earlier']) { HOST.menu.open(w); o[w] = HOST.menu.cards().map(c => c.key); if (w === 'main') o.title = HOST.menu.title(); } return o; };
        try {
          S.one = look(three); S.old = look(of('earlier').concat('studio')); S.exps = look(of('experiments').concat(of('earlier'), 'studio')); S.all = look(HOST.stories().map(m => m.key).concat('studio'));
        } finally { HOST.collab.cardsOff = was; HOST.listRev++; HOST.menu.open('main'); HOST.menu.open('earlier'); }
        return S;
      });
      const less = g => g.keys.filter(k => !off.three.includes(k));
      if (off.one.none || J(off.one.main) !== J(less(main)) || J(off.one.experiments) !== J(less(ex)) || J(off.one.earlier) !== J(less(old)) || off.three.some(k => !k)) out.push('one of each set switched off: ' + J(off));
      if (off.old.none || off.old.experiments.includes('earlier') || J(off.old.earlier) !== J(['experiments']) || off.old.main[off.old.main.length - 1] !== 'experiments') out.push('every earlier one switched off: ' + J(off.old));
      if (off.exps.none || off.exps.main.includes('experiments') || J(off.exps.experiments) !== J(['stories'])) out.push('every experiment switched off: ' + J(off.exps));
      if (!off.all.none || off.all.main.length || off.all.title !== 'No stories here' || J(off.all.experiments) !== J(['stories']) || J(off.all.earlier) !== J(['experiments'])) out.push('everything switched off: ' + J(off.all));
      if (J((await at()).keys) !== J(old.keys)) out.push('the cards back: ' + J(await at()));
      // a story of the third set, started by its card: its set again
      await p.click('#picker .card[data-story="hello"]');
      await p.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && !HOST.busy && !HOST.picking, null, { timeout: 90000 });
      const in1 = await p.evaluate(() => location.hash);
      await p.evaluate(() => HOST.openPicker());
      const again = await at();
      if (in1 !== '#hello' || again.at !== 'earlier' || again.hash !== '#earlier' || J(again.keys) !== J(old.keys)) out.push('a story started from the third set does not bring it back: ' + J([in1, again]));
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'card sets: page: ' + o));
  });
  // the headset (the shell's own Stories screen, HOST.home): from the main arch to Experiments by a controller's trigger, on
  // to the third by a pretend hand's pinch, back by the trigger, and there again; each arch all its cards, in order, in two
  // rows, none further to the side than 62.5 degrees nor over its neighbour; the session one and the same; a card of the
  // third set starts its story in it, whose Stories screen shows that set
  await step('card sets: in the headset the arch goes to Experiments, on to Earlier experiments and back, by the trigger and by a pinch, every arch laid out whole; a card of the third set starts its story in the session, whose Stories screen shows that set again', async () => {
    const ctx = await homeContext(), out = [];
    try {
      const hp = await ctx.newPage();
      hp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message)));
      hp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) out.push('console: ' + m.text()); });
      await hp.goto(base + 'index.html');
      await hp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 30000 });
      await hp.click('#btnVR');
      await hp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards && HOST.home.state().src.every(Boolean), null, { timeout: 90000 });
      const arch = () => hp.evaluate(async () => {
        const F = window.__fp, want = () => HOST.menu.cards().map(c => c.key).join(), up = () => { const S = HOST.home.state(); return S.shown && S.drawn === S.cards && HOST.home.cards().slice(1).map(c => c.key).join() === want(); };
        await F.runUntil(up, 20000);
        const L = HOST.home.parts().land.slice(1), n = L.length, per = Math.ceil(n / 2), q = L.map(P => P.mesh.position), side = v => Math.atan2(v.x, -v.z) * 180 / Math.PI;
        const near = q.some((v, k) => k && k !== per && v.distanceTo(q[k - 1]) < 0.375), rows = new Set(q.slice(0, per).map(v => v.y.toFixed(3))).size === 1 && new Set(q.slice(per).map(v => v.y.toFixed(3))).size === 1;
        return { up: up(), at: HOST.menu.at, title: HOST.menu.title(), keys: HOST.menu.cards().map(c => c.key), n, side: Math.max(...q.map(v => Math.abs(side(v)))), near, rows, visible: L.every(P => P.mesh.visible), same: HOST.session === (window.__s0 = window.__s0 || HOST.session), key: HOST.curKey || '' };
      });
      // a card pressed: by the right controller's trigger, or (hand) by a pinch of a pretend left hand, announced to three.js's
      // controller group alone (no gamepad), as in the block home
      const press = (key, hand) => hp.evaluate(async ([key, hand]) => {
        const F = window.__fp, land = HOST.home.parts().land, k = HOST.menu.cards().findIndex(c => c.key === key) + 1, s = F.session, o = { k };
        if (!k) return o;
        if (!hand) {
          window.__aim(k, 0);
          o.lit = await F.runUntil(() => HOST.home.hovered(0) && land[k].hover, 3000) && !!land[k].hover;
          window.__ev('selectstart', 0);
          await F.runUntil(() => HOST.home.state().armed[0], 2000);
          o.armed = !!HOST.home.state().armed[0];
          window.__ev('select', 0); window.__ev('selectend', 0);
          await F.runUntil(null, 60);
          window.__away(0);
          return o;
        }
        const g = HOST.renderer.xr.getController(1), srcs = s.inputSources, bn = HOST.bench, S = window.__xrSeat, W = S.m(window.__aimM(k, 1), S.H);
        const fake = { handedness: 'left', targetRayMode: 'tracked-pointer', profiles: ['generic-hand-select'], gamepad: null, hand: new Map() };
        s.inputSources = [];
        HOST.bench = { pre(t, f) { if (f) { g.matrix.fromArray(W); g.matrixWorld.copy(g.matrix); g.visible = true; } }, post() {}, on: () => false, hold: () => false, hush: () => false };
        try {
          await F.runUntil(null, 100);
          g.dispatchEvent({ type: 'connected', data: fake });
          await F.runUntil(() => HOST.home.hovered(1) && land[k].hover, 3000);
          o.lit = !!land[k].hover; o.hand = HOST.home.state().src[1];
          g.dispatchEvent({ type: 'selectstart', data: fake });
          await F.runUntil(() => HOST.home.state().armed[1], 2000);
          o.armed = !!HOST.home.state().armed[1];
          g.dispatchEvent({ type: 'select', data: fake }); g.dispatchEvent({ type: 'selectend', data: fake });
          await F.runUntil(null, 60);
          g.dispatchEvent({ type: 'disconnected', data: fake });
          await F.runUntil(null, 60);
        } finally {
          if (bn === undefined) delete HOST.bench; else HOST.bench = bn;
          s.inputSources = srcs;
          g.dispatchEvent({ type: 'connected', data: srcs[1] });
        }
        return o;
      }, [key, !!hand]);
      const good = (A, at, title, last) => A.up && A.at === at && A.title === title && A.keys.slice(-last.length).join() === last.join() && A.side <= 62.5 && !A.near && A.rows && A.visible && A.same && !A.key;
      const main = await arch();
      if (!good(main, 'main', 'Network stories', ['experiments'])) out.push('the main arch: ' + J(main));
      const way = [['experiments', false, 'experiments', 'Experiments', ['earlier', 'stories']], ['earlier', true, 'earlier', 'Earlier experiments', ['tracker-guide', 'experiments']],
        ['experiments', true, 'experiments', 'Experiments', ['earlier', 'stories']], ['stories', false, 'main', 'Network stories', ['experiments']], ['experiments', true, 'experiments', 'Experiments', ['earlier', 'stories']], ['earlier', false, 'earlier', 'Earlier experiments', ['tracker-guide', 'experiments']]];
      let ok = true;
      for (const [key, hand, at, title, last] of way) {
        const P = await press(key, hand), A = await arch();
        if (!P.lit || !P.armed || !good(A, at, title, last)) { ok = false; out.push('the card ' + key + (hand ? ' pinched' : ' by the trigger') + ': ' + J([P, A])); break; }
      }
      if (ok) {
        const P = await press('hello');
        await hp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 }).catch(() => out.push('hello did not start from the third set: ' + J(P)));
        const B = await hp.evaluate(async () => {
          const F = window.__fp, P = HOST.cur && HOST.curKey === 'hello' && HOST.cur.peek;
          if (!P) return null;
          await F.runUntil(() => P('XR.main.regions.some(r => r.id === "stories")'), 5000);
          const r = P('XR.main.regions.find(r => r.id === "stories")');
          if (r) r.fn();
          await F.runUntil(() => HOST.home.state().shown && HOST.home.cards().every(c => c.visible && c.hash), 20000);
          return { button: !!r, shown: HOST.home.state().shown, at: HOST.menu.at, title: HOST.menu.title(), addr: HOST.addr(true), same: HOST.session === window.__s0, keys: HOST.home.cards().slice(1).map(c => c.key).join(), want: HOST.menu.cards().map(c => c.key).join() };
        });
        if (!B || !B.button || !B.shown || B.at !== 'earlier' || B.title !== 'Earlier experiments' || B.addr !== '#earlier' || !B.same || B.keys !== B.want || !B.keys.includes('hello')) out.push('the Stories screen of a story started from the third set: ' + J(B));
      }
      await hp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'card sets: headset: ' + o));
  });
});
