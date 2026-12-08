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
//   the first layout, this device's switches on, the look as made); NA, the look (k the value times 100, one of 25, 50,
//   75, 100, 150, 200, 300, 400, 600, 800; held within the record's range): 'nodeK' (node size), 'nodeB' (node
//   brightness), 'picK' (picture size), 'linkW' (link thickness, 100 a pixel), 'linkB' (link brightness), 'nameK' (name
//   size), 'look' (every look field back to 1); says what is drawn after three frames (the kinds on and their links,
//   the hidden nodes, the layout, gliding or not, the draws, the look as NETD draws it and the thick links drawn);
// - 'near' (step 17): waits (args.wait s, default 20) until the sharp pictures near the eye stop changing (none asked
//   for or under way, the same shown for 1 s), and says them (wanted, on the chip, shown, sent, failed, the atlas's
//   bytes), the names near the eye and the labels, the draws and the budgets it is over, and the eye's projection: the
//   vertical scale the near query used (p11.used: in a headset the eye's own since step 17's follow-up, DN_XR_P11 (p11.guess,
//   0.835) only until an eye is known) beside the eye's
//   own (p11.eye, read from the shell's eye camera's projection matrix: a read of a matrix, no pose asked), and the
//   largest near node's drawn pixels (nearPx);
// - 'flip' (the review of step 17): one switch flipped every args.every s (2) while args.sec s (8) are measured, so each
//   switch's frame lies inside the stretch and its longest frame (seg.max) shows the switch's hitch (NETD's filter walks
//   every node, the links are chosen again, the selection lit again; hubs in the net layout also glide): args.set 'hubs'
//   (every hub kind hidden, then shown), 'layers' (every layer on, then as the data says), 'kinds' (every kind, then as
//   the data says), 'marks', 'pics' or 'names' (off, then on), 'lays' (layout 3, then layout 1: each a 1.5 s glide; the
//   meme set's tags and net), NA: 'thick' (links 4 px, then 1 px: the thick links made and filled, then dropped) or
//   'node' (node size x4, then x1: uniforms only); left at the second of each pair (as the data says), but the NA two:
//   their field put back as the record had it before the flip;
// - 'walk' (the review of step 17): the head moved through the network while args.sec s (10) are measured: from where
//   the job's view put it, args.m metres (1.5) straight ahead and back again, args.per s (3) each way, a step every
//   args.step s (0.1), through the shell's own bench offset (HOST.xr.benchShift: the story sees a head that moves; the
//   segment's view.moved says how far), so the sharp pictures and the names near the eye change all the time (fetches,
//   decodes, uploads, names painted); then the head back where it was, and what is near said as 'near' says it.
// - 'card' (V2, the network viewer outside editing): with a node's card shown, args.k 1 carries the card as a hand's grip does
//   (the viewer's own grip, carry and let go: its record's card written held, then let go) to a shared place 0.5 m nearer
//   the head and 0.35 m up, beside the network's front; k 0 puts it beside the network again (Back, DN_ACT.dnBack); says
//   the place, whether it was drawn again (the card's draws before and after: a move never draws it) and the record's card,
//   after three frames
// Read-only otherwise: every expression is fixed here (no job text is evaluated: 'set' picks one of a list made here);
// the card's link is never pressed.
HOST.bench.probe('datanet', async (api, args) => {
  const A = args && typeof args === 'object' ? args : {}, what = ['load', 'select', 'clear', 'set', 'near', 'flip', 'walk', 'card'].includes(A.do) ? A.do : 'load';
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
  // (what hand 1 points at now, as the studio's own pointing holds it; the network's last presses)
  const HOVER = "(() => { const c = XR.ctrls[1], h = c && c.hover; return h ? { kind: h.kind, i: h.i === undefined ? null : h.i, part: h.part || null } : null; })()";
  const LOG = '(DN.log || []).slice(-3)';
  const r2 = v => Math.round(v * 100) / 100;
  // (step 17: the fixed steps 'set' may take, each a fixed expression; and what is drawn after one)
  const SETS = { kinds: "STUDIO.dnetBench('kinds', 0)", reset: "STUDIO.dnetBench('reset', 0)" };
  for (let k = -1; k < 32; k++) SETS['kind' + k] = "STUDIO.dnetBench('kind', " + k + ')';
  for (let k = 0; k < 8; k++) SETS['lay' + k] = "STUDIO.dnetBench('lay', " + k + ')';
  for (const op of ['hubs', 'layers', 'marks', 'pics', 'names']) for (const k of [0, 1]) SETS[op + k] = "STUDIO.dnetBench('" + op + "', " + k + ')';
  // (NA: the look, k the value times 100: nodeK200 is node size x2, linkW400 links 4 px; 'look' every look field back to 1)
  SETS.look = "STUDIO.dnetBench('look', 0)";
  for (const op of ['nodeK', 'nodeB', 'picK', 'linkW', 'linkB', 'nameK']) for (const k of [25, 50, 75, 100, 150, 200, 300, 400, 600, 800]) SETS[op + k] = "STUDIO.dnetBench('" + op + "', " + k + ')';
  const DRAWN = "(() => { const it = DN.list[0], net = it && it.dn && it.dn.net; if (!net) return null; const s = net.stats(); return { gliding: net.gliding(), layout: net.layoutNow(), links: s.links, kinds: s.kinds, hidden: s.hidden, draws: s.draws, sel: s.sel, lit: s.lit, near: s.near, nearPx: s.nearPx, p11: s.p11, guess: DN_XR_P11, sharp: s.sharp, names: s.names, axes: s.axes, labels: s.labels, look: s.look, over: net.over() }; })()";
  // (the eye's own projection, its vertical scale: the first eye camera the shell locked (HOST.xrEyes, the ArrayCamera
  // left out), its matrix read and nothing asked of it; null on a page)
  const eyeP11 = () => { try { const E = HOST.xrEyes ? [...HOST.xrEyes].filter(c => c && !c.isArrayCamera && c.projectionMatrix) : []; return E.length ? Math.round(E[0].projectionMatrix.elements[5] * 1000) / 1000 : null; } catch (e) { return null; } };
  const nearOut = d => d && { near: d.near, nearPx: d.nearPx, p11: { used: d.p11, guess: d.guess, eye: eyeP11() }, sharp: d.sharp, names: d.names, axes: d.axes, labels: d.labels, draws: d.draws, over: d.over };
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
    const key = String(A.set || '') + (A.set === 'kinds' || A.set === 'reset' || A.set === 'look' ? '' : String(Number.isInteger(+A.k) ? +A.k : 0));
    if (!Object.prototype.hasOwnProperty.call(SETS, key)) throw new Error('no such step: ' + key.slice(0, 40));
    const r = api.peek(SETS[key]);
    if (!r) throw new Error('the network is not ready (state ' + s.state + ')');
    await api.frames(3);
    const d = api.peek(DRAWN);
    return { story: api.story(), item: s.id, set: key, kinds: r.kinds, show: r.show, rec: { lay: r.rec.lay || null, kinds: r.rec.kinds || null, hide: r.rec.hide || null, layers: r.rec.layers || null, marks: r.rec.marks !== false }, dev: r.dev, marks: r.marks, look: r.look,
      drawn: d && { gliding: d.gliding, layout: s.layouts[d.layout], links: d.links, kinds: d.kinds.map((x, q) => (r.kinds ? r.kinds[q] : 'all') + ' ' + (x.on ? x.drawn : 'off')), hidden: d.hidden, draws: d.draws, axes: d.axes, thick: d.look ? d.look.thick : 0, over: d.over } };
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
    return Object.assign({ story: api.story(), item: s.id, ms: Math.round(performance.now() - t0), late }, nearOut(api.peek(DRAWN)));
  }
  if (what === 'flip') {
    // (the NA two name their record field third: its value read before, put back after)
    const FLIPS = { hubs: ['hubs0', 'hubs1'], layers: ['layers1', 'layers0'], kinds: ['kinds', 'kind-1'], marks: ['marks0', 'marks1'], pics: ['pics0', 'pics1'], names: ['names0', 'names1'], lays: ['lay3', 'lay1'], thick: ['linkW400', 'linkW100', 'linkW'], node: ['nodeK400', 'nodeK100', 'nodeK'] };
    const key = Object.prototype.hasOwnProperty.call(FLIPS, A.set) ? A.set : 'hubs', pair = FLIPS[key];
    const was = pair[2] ? +api.peek("(() => { const it = DN.list[0], v = it && it.rec['" + pair[2] + "']; return typeof v === 'number' ? v : 1; })()") || 1 : 1;
    const sec = Math.min(60, Math.max(2, +A.sec || 8)), every = Math.min(10, Math.max(0.5, +A.every || 2));
    if (!api.peek(SETS[pair[1]])) throw new Error('the network is not ready (state ' + s.state + ')');   // (from where it is put back)
    await api.frames(3);
    const seg = api.measure(sec), t0 = performance.now();
    let n = 0;
    try {
      while (performance.now() - t0 < (sec - every / 2) * 1000) { api.peek(SETS[pair[n % 2]]); n++; await api.wait(every * 1000); }
    } finally { if (pair[2]) api.peek("STUDIO.dnetBench('" + pair[2] + "', " + Math.round(was * 100) + ')'); else if (n % 2) api.peek(SETS[pair[1]]); }
    const g = await seg;
    return Object.assign({ story: api.story(), item: s.id, set: key, flips: n, every, seg: g }, pair[2] ? { back: { [pair[2]]: was } } : {});
  }
  if (what === 'walk') {
    const X = typeof HOST !== 'undefined' && HOST.xr;
    if (!X || !X.benchShift || !X.benchShiftOf || !api.session()) throw new Error('the head can be moved only in a headset session with the bench\'s fixed view');
    const was = X.benchShiftOf(), v0 = was || { x: 0, y: 0, z: 0 };
    const sec = Math.min(60, Math.max(2, +A.sec || 10)), m = Math.min(4, Math.max(0.2, +A.m || 1.5)), per = Math.min(20, Math.max(0.5, +A.per || 3)), dt = Math.min(1, Math.max(0.05, +A.step || 0.1));
    const q = v0.q || [0, 0, 0, 1], fw = [-2 * (q[0] * q[2] + q[3] * q[1]), -2 * (q[1] * q[2] - q[3] * q[0]), -(1 - 2 * (q[0] * q[0] + q[1] * q[1]))];   // (the shift's own -z: where its head looks)
    let done = false, k = 0;
    const seg = api.measure(sec).finally(() => { done = true; }), t0 = performance.now();
    try {
      while (!done && performance.now() - t0 < (sec + 60) * 1000) {
        const t = ((performance.now() - t0) / 1000) % (2 * per), u = t < per ? t / per : 2 - t / per;   // (there and back)
        X.benchShift(Object.assign({}, v0, { x: v0.x + fw[0] * u * m, y: v0.y + fw[1] * u * m, z: v0.z + fw[2] * u * m })); k++;
        await api.wait(dt * 1000);
      }
    } finally { X.benchShift(was); }
    const g = await seg;
    return Object.assign({ story: api.story(), item: s.id, m, per, moves: k, seg: g }, nearOut(api.peek(DRAWN)));
  }
  if (what === 'card') {
    // (a fixed expression each: k 1 the grip's way, from the card as drawn to 0.5 m along the network's facing and 0.35 m up;
    // k 0 Back; the draws counted on either side)
    const CARD = { 1: "(() => { const it = DN.list[0], D = it && it.dn; if (!D || !D.card || !D.card.visible) return null; const d0 = D.draws || 0; GL.world.updateMatrixWorld(true); D.card.updateMatrixWorld(true);"
      + " const M = D.card.matrixWorld.clone(), off = D.cardGrip(M); if (!off) return { refused: true }; const n = new THREE.Vector3(0, 0, 1).applyQuaternion(it.holder.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(0.5);"
      + " D.cardCarry(new THREE.Matrix4().makeTranslation(n.x, 0.35, n.z).multiply(M), off); const held = !!(it.rec.card && it.rec.card.h); D.cardLetGo(); return { d0, held }; })()",
      0: "(() => { const it = DN.list[0], D = it && it.dn; if (!D) return null; const d0 = D.draws || 0; DN_ACT.dnBack(it.id); return { d0 }; })()" };
    const k = +A.k === 0 ? 0 : 1, r = api.peek(CARD[k]);
    if (!r) throw new Error('no card shown (select a node first)');
    if (r.refused) throw new Error('the card may not be moved now');
    await api.frames(3);
    const after = api.peek("(() => { const it = DN.list[0], D = it.dn; return { draws: D.draws || 0, pose: D.cp ? { p: D.cp.p.slice(), q: D.cp.q.slice() } : null, card: it.rec.card || null, at: D.card.position.toArray() }; })()");
    return { story: api.story(), item: s.id, k, held: !!r.held, redrawn: after.draws - r.d0, pose: after.pose, rec: after.card && { p: after.card.p, q: after.card.q, ts: after.card.ts, h: after.card.h || 0 }, at: after.at.map(r2) };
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
  const mid = S(), midH = api.peek(HOVER);
  // (the shell's thing the ray met first, when it did: the shell's own record of a press there, HOST.notesLink.pinHit)
  let midShell = null;
  if (midH && midH.kind === 'shell') try { const ph = HOST.notesLink && HOST.notesLink.pinHit ? HOST.notesLink.pinHit(1) : null; midShell = ph ? ph.hit : null; } catch (e) { midShell = String(e && e.message || e).slice(0, 80); }
  const r = await run;
  await api.frames(3);
  const after = S();
  const ok = after.sel.length === 1 && after.sel[0] === a.i;
  // (a failure says what the hand pointed at before its trigger, the presses and frames the step made, and the network's
  // last presses: where the trigger went)
  if (!ok) throw new Error('the trigger on node ' + a.i + ' left the selection ' + JSON.stringify(after.sel) + ' (' + JSON.stringify({ hover: midH, shell: midShell, hov: mid.hov, pressed: r.pressed, frames: r.frames, hovers: r.hovers, usable: after.usable, log: api.peek(LOG) }) + ')');
  return { story: api.story(), item: s.id, node: a.i, name: a.name, dist: a.dist, cos: a.cos, tried: a.tried, hovered: mid.hov === a.i, tip: mid.tip, frames: r.frames, hovers: r.hovers, pressed: r.pressed,
    sel: after.sel, lit: after.stats ? after.stats.lit : null, card: after.card, picture: after.picture, draws: after.stats ? after.stats.draws : null, at: { o: a.o.map(r2), p: a.p.map(r2) } };
});
