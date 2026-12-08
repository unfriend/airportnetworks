// A loaded machine stood in for: Playwright with every page's main thread slowed (Chromium's own CPU throttling,
// Emulation.setCPUThrottlingRate), so a check that fails only under load can be caught alone, without loading the
// machine that others share. Every test that reads PLAYWRIGHT_MODULE takes it:
//   PLAYWRIGHT_MODULE=$PWD/tools/lib/slow.mjs SLOW_RATE=6 node tools/collab.mjs --net
// SLOW_RATE: how many times slower (default 4; 6 caught collab --net's load-only fault, 8 December 2026). It slows a
// page's scripts, not its drawing (SwiftShader runs in the GPU process) nor the relay. SLOW_PLAYWRIGHT: the Playwright
// to wrap (default 'playwright', through the node_modules symlink).
const pw = await import(process.env.SLOW_PLAYWRIGHT || 'playwright');
const RATE = +process.env.SLOW_RATE || 4;
const slowCtx = ctx => {
  const open = ctx.newPage.bind(ctx);
  ctx.newPage = async (...a) => {
    const p = await open(...a);
    try { await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: RATE }); } catch (e) { console.log('slow.mjs: no throttling (' + e.message + ')'); }
    return p;
  };
  return ctx;
};
const launch = async o => {
  const b = await pw.chromium.launch(o);
  const ctx = b.newContext.bind(b);
  b.newContext = async (...a) => slowCtx(await ctx(...a));
  // (a page of the browser's own gets a context of its own, closed with it, as Playwright's newPage does: slowed too)
  b.newPage = async (...a) => { const c = await b.newContext(...a), p = await c.newPage(); p.on('close', () => c.close().catch(() => {})); return p; };
  return b;
};
export const chromium = new Proxy(pw.chromium, { get: (t, k) => k === 'launch' ? launch : (typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
export const devices = pw.devices, errors = pw.errors;
export default { ...(pw.default || pw), chromium };
