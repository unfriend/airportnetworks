// The room test's round homeRound (--home): what it checks, docs/agents/testing.md ("Shared rooms").
import { launch } from '../lib/browser.mjs';
import { routeThree } from '../lib/three.mjs';
import { LAUNCH_ARGS, THREE_REV, check, def, errors, port, root } from './head.mjs';

// ---- the relay the main site offers (homeRound, v120; --home runs only it, also in the main run, a minute): HOME_RELAY in
// shared.js, by the page's host. A browser of its own takes the main site's name (stories.lbi-netmed.com) and the test
// place's (stories.lab.lbi-netmed.com) for this machine, the page served by the test relay (as http: the offer goes by the
// host alone), its /api turned away as GitHub Pages has none, and nothing let out to any other address (the offered
// relay's real one included). As the main site the page offers https://main.lab.lbi-netmed.com (homeRelay(), the Shared
// dialog's box naming it) and sends it nothing before a password is typed; as the test place's name and on 127.0.0.1 it
// offers none
async function homeRound() {
  const SITE = 'stories.lbi-netmed.com', LAB = 'stories.lab.lbi-netmed.com', OFFER = 'https://main.lab.lbi-netmed.com';
  const b2 = await launch('rooms', { args: [...LAUNCH_ARGS, `--host-resolver-rules=MAP ${SITE} 127.0.0.1, MAP ${LAB} 127.0.0.1`] });
  // the page at host: { host, offer: homeRelay(), box: the dialog's offer shown, what: its words, sent: what it tried
  // to reach that was turned away (its own /api, any other address) }
  const look = async host => {
    const ctx = await b2.newContext({ viewport: { width: 900, height: 700 }, serviceWorkers: 'block' }), sent = [];
    await routeThree(ctx, THREE_REV, root);
    await ctx.addInitScript(() => { try { localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* storage blocked */ } });
    await ctx.route(u => u.hostname !== host || u.port !== String(port) || /^\/api\//.test(u.pathname), r => { sent.push(r.request().url()); return r.abort(); });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    try {
      await page.goto(`http://${host}:${port}/index.html#stories&peer=off&net=home`, { timeout: 90000 });
      await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
      const r = await page.evaluate(async () => {
        await HOST.collab.detect(); HOST.collab.dialog(true); await new Promise(res => setTimeout(res, 400));
        const d = document.querySelector('#shared .sh-home'), w = document.querySelector('#shared .sh-homewhat');
        return { host: location.hostname, offer: HOST.collab.homeRelay(), served: HOST.collab.relay || '', box: !!d && !d.hidden && !d.closest('[hidden]') && getComputedStyle(d).display !== 'none', what: w ? w.textContent : '' };
      });
      return Object.assign(r, { sent: sent.filter(u => !/fonts\.(googleapis|gstatic)\.com/.test(u)) });
    } finally { await ctx.close(); }
  };
  try {
    const m = await look(SITE);
    check(`home relay: the main site (${SITE}) offers ${OFFER} in the Shared dialog while no relay is in use, and sends it nothing before a password is typed`,
      m.host === SITE && m.offer === OFFER && !m.served && m.box && m.what.includes(OFFER.replace('https://', '')) && !m.sent.some(u => new URL(u).hostname !== SITE), JSON.stringify(m));
    const l = await look(LAB), h = await look('127.0.0.1');
    check(`home relay: the test place's name (${LAB}) and this machine (127.0.0.1) offer none`, l.host === LAB && !l.offer && !l.box && h.host === '127.0.0.1' && !h.offer && !h.box,
      JSON.stringify({ l, h }));
  } finally { await b2.close(); }
}
// ------------------- the relay the main site offers (HOME_RELAY, by the page's host; a browser of its own) --
def('homeRound', { flag: 'home', about: 'only the relay the main site offers: homeRound, a browser of its own that takes the site\'s names for this machine (main)', main: true, stories: false }, () => homeRound());
