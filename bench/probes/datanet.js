// A bench probe (tools/bench/SPEC.md 10): the studio's first data network (kind w, docs/agents/studio.md "Data networks")
// on the headset, after an open step of a scene that holds one (bench/plans/datanet.json). args.do:
// - 'load' (the default): waits (args.wait s, default 120) until its data is drawn and every picture page is read, a
//   segment measured meanwhile when args.measure (s), and says its state, what NETD draws (nodes, pages, links, draws,
//   the look), the budgets it is over (NETD's DRAW), its long stages' times in their frames (stages: tables, read and
//   make each one frame's work; verify the fingerprint's hashing, its sum, most in a frame and frames; ms), the picture
//   pages every data network of the scene holds on the chip (pagesMB, as ETC2) and the renderer's counts;
// - 'select': the pretend hand (hand 1, three.js's space) aimed from beside the head at the node nearest the middle of the
//   view whose own ray finds it first, held there (the hand's pick, every 100 ms), its name read over it, then the
//   trigger: the node selected (the room's wr on a page in no room: this device's), its links lit and its card;
// - 'clear': the selection let go as a person does it (the same node alone pressed again), else through Clear the
//   selection (DN_ACT, the pane's own act), so nothing of the job stays;
// - 'set' (step 17): one of the network's switches as a press makes it (STUDIO.dnetBench: an edit an Undo step, nothing
//   saved on the bench), args.set and args.k: 'kind' (only the pack's kind k on; -1: as the data says), 'kinds' (every
//   kind on), 'hubs' (k 0 every hub kind hidden, 1 shown), 'layers' (k 1 every layer on, 0 as the data says), 'lay'
//   (layout k: it glides 1.5 s, so a measure step right after it measures the glide), 'marks' (the map's labels, k 0 or
//   1), 'pics' and 'names' (this device's sharp pictures and names near the eye, k 0 or 1), 'reset' (as the data says,
//   the first layout, this device's switches on); says what is drawn after three frames (the kinds on and their links,
//   the hidden nodes, the layout, gliding or not, the draws);
// - 'near' (step 17): waits (args.wait s, default 20) until the sharp pictures near the eye stop changing (none asked
//   for or under way, the same shown for 1 s), and says them (wanted, on the chip, shown, sent, failed, the atlas's
//   bytes), the names near the eye and the labels, the draws and the budgets it is over.
// Read-only otherwise: every expression is fixed here (no job text is evaluated: 'set' picks one of a list made here);
// the card's link is never pressed.
HOST.bench.probe('datanet', async (api, args) => {
  const A = args && typeof args === 'object' ? args : {}, what = ['load', 'select', 'clear', 'set', 'near'].includes(A.do) ? A.do : 'load';
  const STATE = "(() => { const it = DN.list[0]; if (!it) return null; const s = STUDIO.dnet(it.id); return { id: it.id, name: String(it.rec.name || ''), src: String(it.rec.src || ''), look: it.rec.look || 'pictures', state: s.state, why: s.why, n: s.n, m: s.m, layouts: s.layouts, stats: s.stats, over: s.over, usable: s.usable, sel: s.sel ? s.sel.n : [], card: s.card, picture: s.picture, hov: s.hov, tip: s.tip, stages: s.stages, pagesMB: s.pagesMB }; })()";
  // (the node to aim at: the selected one for a clear, else the one nearest the view's middle; its ray from where the
  // pretend hand stands (0.25 m right, 0.3 m down, 0.2 m ahead of the head, as the bench's presets) must find it first)
  const aim = sel => "(() => { const it = DN.list[0]; if (!it || !dnUsable(it)) return null; const D = it.dn, n = D.P.n, W = wrOf(it);"
    + (sel ? " const only = W && W.fp === D.P.fp && W.n.length ? W.n[W.n.length - 1] : -1; if (only < 0) return null;" : " const only = -1;")
    + " const head = XR.head.clone(), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(XR.headQ); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize();"
    + " const o = head.clone().add(new THREE.Vector3(-fw.z * 0.25, -0.3, fw.x * 0.25)).addScaledVector(fw, 0.2), rc = new THREE.Raycaster(), p = new THREE.Vector3(), d = new THREE.Vector3();"
    + " const step = only >= 0 ? 1 : Math.max(1, Math.floor(n / 800)); let best = null, tried = 0;"
    + " for (let i = only >= 0 ? only : 0; i < (only >= 0 ? only + 1 : n); i += step) { dnNodeAt(it, i, p); d.subVectors(p, head); const dist = d.length(); if (dist < 0.3) continue;"
    + " const cos = d.dot(fw) / dist; if (best && cos <= best.cos) continue; tried++; rc.set(o, d.subVectors(p, o).normalize()); const h = dnetHit(rc); if (!h || h.part !== 'node' || h.i !== i) continue;"
    + " best = { i, cos: Math.round(cos * 1000) / 1000, dist: Math.round(dist * 100) / 100, o: o.toArray(), p: p.toArray(), name: dnName(it, i) }; }"
    + " return best ? Object.assign(best, { tried }) : { none: true, tried }; })()";
  const S = () => api.peek(STATE);
  const r2 = v => Math.round(v * 100) / 100;
  // (step 17: the fixed steps 'set' may take, each a fixed expression; and what is drawn after one)
  const SETS = { kinds: "STUDIO.dnetBench('kinds', 0)", reset: "STUDIO.dnetBench('reset', 0)" };
  for (let k = -1; k < 32; k++) SETS['kind' + k] = "STUDIO.dnetBench('kind', " + k + ')';
  for (let k = 0; k < 8; k++) SETS['lay' + k] = "STUDIO.dnetBench('lay', " + k + ')';
  for (const op of ['hubs', 'layers', 'marks', 'pics', 'names']) for (const k of [0, 1]) SETS[op + k] = "STUDIO.dnetBench('" + op + "', " + k + ')';
  const DRAWN = "(() => { const it = DN.list[0], net = it && it.dn && it.dn.net; if (!net) return null; const s = net.stats(); return { gliding: net.gliding(), layout: net.layoutNow(), links: s.links, kinds: s.kinds, hidden: s.hidden, draws: s.draws, sel: s.sel, lit: s.lit, near: s.near, sharp: s.sharp, names: s.names, axes: s.axes, labels: s.labels, over: net.over() }; })()";
  let s = S();
  if (!s) return { story: api.story(), why: 'no data network in this scene' };
  if (what === 'load') {
    const t0 = performance.now(), sec = Math.min(600, Math.max(5, +A.wait || 120));
    const seg = A.measure ? api.measure(Math.min(120, Math.max(1, +A.measure))) : null;
    const done = x => !!x && (x.state === 'failed' || x.state === 'none' || x.state === 'convert' || (x.state === 'ready' && x.stats && x.stats.loaded + x.stats.failed >= x.stats.pages));
    let late = '';
    try { await api.until(() => done(S()), sec * 1000); } catch (e) { late = 'not drawn with every page within ' + sec + ' s'; }
    const ms = Math.round(performance.now() - t0);
    s = S();
    const out = { story: api.story(), item: s.id, name: s.name, src: s.src, look: s.look, state: s.state, why: s.why || late, ms, n: s.n, links: s.m, layouts: s.layouts, stats: s.stats, over: s.over, stages: s.stages, pagesMB: s.pagesMB };
    if (seg) out.seg = await seg;
    const R = api.renderer();
    if (R) out.renderer = R.info;
    return out;
  }
  if (what === 'set') {
    const key = String(A.set || '') + (A.set === 'kinds' || A.set === 'reset' ? '' : String(Number.isInteger(+A.k) ? +A.k : 0));
    if (!Object.prototype.hasOwnProperty.call(SETS, key)) throw new Error('no such step: ' + key.slice(0, 40));
    const r = api.peek(SETS[key]);
    if (!r) throw new Error('the network is not ready (state ' + s.state + ')');
    await api.frames(3);
    const d = api.peek(DRAWN);
    return { story: api.story(), item: s.id, set: key, kinds: r.kinds, show: r.show, rec: { lay: r.rec.lay || null, kinds: r.rec.kinds || null, hide: r.rec.hide || null, layers: r.rec.layers || null, marks: r.rec.marks !== false }, dev: r.dev, marks: r.marks,
      drawn: d && { gliding: d.gliding, layout: s.layouts[d.layout], links: d.links, kinds: d.kinds.map((x, q) => (r.kinds ? r.kinds[q] : 'all') + ' ' + (x.on ? x.drawn : 'off')), hidden: d.hidden, draws: d.draws, axes: d.axes, over: d.over } };
  }
  if (what === 'near') {
    const sec = Math.min(120, Math.max(2, +A.wait || 20)), t0 = performance.now();
    let last = '', since = performance.now(), late = '';
    try {
      await api.until(() => {
        const d = api.peek(DRAWN);
        if (!d) return false;
        const k = [d.sharp.want, d.sharp.asking, d.sharp.shown, d.sharp.resident].join();
        if (k !== last) { last = k; since = performance.now(); }
        return !d.sharp.on || (d.sharp.asking === 0 && performance.now() - since >= 1000);
      }, sec * 1000);
    } catch (e) { late = 'still changing after ' + sec + ' s'; }
    const d = api.peek(DRAWN);
    return { story: api.story(), item: s.id, ms: Math.round(performance.now() - t0), late, near: d && d.near, sharp: d && d.sharp, names: d && d.names, axes: d && d.axes, labels: d && d.labels, draws: d && d.draws, over: d && d.over };
  }
  if (!s.usable) throw new Error('the network is not one a hand may point at now (state ' + s.state + (s.why ? ': ' + s.why : '') + ')');
  const pressAt = (a, sec, n) => api.rays({ hand: 1, world: true, sec, path: [{ at: 0, p: a.o, look: a.p }, { at: sec, p: a.o, look: a.p }], press: n ? [{ at: 1, down: true }, { at: 1.2, down: false }] : [] });
  if (what === 'clear') {
    if (!s.sel.length) return { story: api.story(), item: s.id, was: [], how: 'nothing selected' };
    const a = api.peek(aim(true));
    if (a && !a.none) {
      const r = await pressAt(a, 2, 1);
      const after = S();
      if (!after.sel.length) return { story: api.story(), item: s.id, was: s.sel, how: 'pressed again', node: a.i, pressed: r.pressed };
    }
    api.peek('DN_ACT.dnClear(DN.list[0] && DN.list[0].id)');
    const after = S();
    if (after.sel.length) throw new Error('the selection stayed: ' + JSON.stringify(after.sel));
    return { story: api.story(), item: s.id, was: s.sel, how: 'Clear the selection', aimed: a || null };
  }
  const a = api.peek(aim(false));
  if (!a || a.none) throw new Error('no node a ray from the hand finds first (' + (a ? a.tried : 0) + ' tried)');
  const run = pressAt(a, 2.5, 1);
  await api.wait(800);   // (the pick held: what the hand points at, before its trigger)
  const mid = S();
  const r = await run;
  await api.frames(3);
  const after = S();
  const ok = after.sel.length === 1 && after.sel[0] === a.i;
  if (!ok) throw new Error('the trigger on node ' + a.i + ' left the selection ' + JSON.stringify(after.sel));
  return { story: api.story(), item: s.id, node: a.i, name: a.name, dist: a.dist, cos: a.cos, tried: a.tried, hovered: mid.hov === a.i, tip: mid.tip, frames: r.frames, hovers: r.hovers, pressed: r.pressed,
    sel: after.sel, lit: after.stats ? after.stats.lit : null, card: after.card, picture: after.picture, draws: after.stats ? after.stats.draws : null, at: { o: a.o.map(r2), p: a.p.map(r2) } };
});
