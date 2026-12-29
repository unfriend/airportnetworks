// The script a headset runs for shoot.mjs (a bench script job: api and args are the bench's, tools/bench/SPEC.md 14). It stands at each place of Inside us in turn, waits until all of it is there, measures, and takes a picture.
//   args: { at: [[end, lw or null, 'closed' | 'open' | 'glass', network?], ...], sec, pics, w, from? } ; with ride: true each place is ridden to from the one before (at the pace named) and the ride itself is measured
const J = s => api.peek(s), rows = [], err = [], on = e => err.push(String((e.error && e.error.stack) || e.message || e.reason || e).slice(0, 400)); addEventListener('error', on); addEventListener('unhandledrejection', on);
const free = async () => { try { return navigator.deviceMemory; } catch (e) { return 0; } };
J("(() => { if (APP.mode !== 'explore') APP.enterExplore(); APP.playing = false; return 1; })()"); await api.wait(600);
const busy = (e, lw) => J(`(() => { const [e, l] = ${JSON.stringify([e, lw])}; return (WINGS.busy(e, l === null ? TREE.home : l) || (BODY.wait && BODY.wait()) || BODY.dark > 0 || HAND.riding) ? 1 : 0; })()`);
const tris = () => J("(() => { const o = {}; for (const n in GL.sets) { let q = 0, d = 0; GL.sets[n].group.traverseVisible(m => { const g = m.geometry; if (!g || !m.material || m.material.visible === false) return; const all = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0; q += Math.min(g.drawRange.count, all) / 3 * (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e7) : m.isInstancedMesh ? m.count : 1); d++; }); if (q > 50) o[n] = [Math.round(q / 1000), d]; } return o; })()");
const calm = async (e, lw, most) => { let n = 0; const t0 = Date.now(); while (n < 5 && Date.now() - t0 < most) { n = busy(e, lw) ? 0 : n + 1; await api.wait(120); } return n >= 5 ? Math.round((Date.now() - t0) / 100) / 10 : -1; };
for (const [e, l, look, net] of args.at) {
  const o = { at: e, lw: l, look: look || 'closed', net: !!net }; try {
    if (args.ride) { J(`(() => { HAND.speed = ${JSON.stringify(args.pace || 'normal')}; X.net = ${!!net}; bodyGo(${JSON.stringify(e)}, ${l === null ? 'TREE.home' : l}, ''); return 1; })()`); o.w0 = Date.now(); const m = await api.measure(args.sec); o.w1 = Date.now(); o.lw = J('HAND.lw'); Object.assign(o, m); }
    else {
      J(`(() => { const k = ${JSON.stringify(o.look)}; X.look = k; BODY.open = +(k === 'open'); BODY.glass = +(k === 'glass'); X.net = ${!!net}; BODY.net = +X.net; bodyStand(${JSON.stringify(e)}, ${l === null ? 'TREE.home' : l}); return 1; })()`);
      o.ready = await calm(e, l, 60000); o.lw = J('HAND.lw'); await api.wait(500); o.w0 = Date.now(); const m = await api.measure(args.sec); o.w1 = Date.now(); Object.assign(o, { hz: m.hz, mean: m.mean, p95: m.p95, max: m.max, miss: m.miss, n: m.n, js: m.js, calls: m.calls, tri: m.tri }); }
    o.sets = tris(); o.failed = J("Object.keys(WING_LIST).map(n => WINGS.failed(n) && n + ': ' + WINGS.failed(n)).filter(Boolean).join(' ')");
    if (args.pics) { const p = await api.pic({ w: args.w || 960, q: .85 }); o.pic = p && p.n; }
  } catch (x) { o.err = String(x && x.message || x).slice(0, 300); if (/step ended|stopped|cancel/.test(o.err)) break; }
  rows.push(o); }
removeEventListener('error', on); removeEventListener('unhandledrejection', on);
return { rows, err: err.slice(0, 12), card: api.renderer().info.memory, programs: api.renderer().info.programs, made: J('JSON.stringify([LINKS.missed.slice(0, 8), LINKS.took])') };
