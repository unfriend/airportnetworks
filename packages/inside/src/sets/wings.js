// The wings as the story runs: each organ's own program (packages/inside/wings/<name>.js, written by src/wings.mjs), fetched when the view goes to that organ, built and sent to the card a little each
// frame beside the running picture, and let go again when others need the room. A file of helpers, not a set.
//   WINGS.step(dt)          each frame (engine/e4_explore.js): the work of those on their way
//   WINGS.gate(rail, lw, now)    the narrowest the view may go on this rail just now: never past a level that is not there (sets/hand.js);   WINGS.wide(now)   the widest, on the way out of the hall
//   WINGS.drive(S, V)       each frame before the sets are laid: tells each wing where the view stands in its branch, and what of it shows
//   WINGS.busy(end, lw)     what is still missing of what shows at that place: 0 nothing, else how much of it is there, .01 to .99, or -1: something of it could not be had and will not come;   WINGS.fail  an organ whose wing could not be had
// A wing with a place (place: 'vienna', 'globe') hangs on the world itself: outdoors, wherever the view goes to; the nearest to the hall is fetched as soon as nothing else is asked for.
// A wing's set is GL.sets['<wing>:<set>'], in SET_ORDER as if it were ours. How a wing is described: src/SPEC.md, section 9.3; WING_LIST: src/build.mjs.
const WINGS = (() => {
  const on = new Map(), PLACE = {}, S0 = {}, BIG = { page: 420, xr: 260 };   // (megabytes of all wings together; what was on show in the last six seconds is never let go: a wing larger than this would be made again for ever)
  for (const n in WING_LIST) if (WING_LIST[n].organ) PLACE[WING_LIST[n].organ] = n;
  const OUT = Object.keys(WING_LIST).filter(n => WING_LIST[n].place).sort((a, b) => low(a) - low(b)); function low(n) { return Math.min(...Object.values(WING_LIST[n].sets).map(s => s.lw[3])); }
  const jobs = new Map(); let give = null, rest = 0, heard = false;   // (jobs: the work on each wing, which waits where it is while another is wanted more; rest: seconds the view has stood still)
  // what of the shell a wing may use, name by name (src/wings.mjs, HOSTS), and all that its program is handed (GIVES)
  const shell = { pkgUrl: (k, f) => HOST.pkgUrl(k, f), get session() { return HOST.session; }, get bench() { return HOST.bench; } };
  const gives = () => give || (give = { K, FX, FXK, THREE, HOST: shell, GL, XR, APP, KEY, T, TEXT, FITS, ROOT, VIEW: TRIP.view, TURN, late, late8, inSlices, bitsOf, inTurn, LENS, LOOK, D2R, clamp, smooth, makeKit, tagsOf, NETMAP, NETKIT, NETPROT, NETSHOW, NETDATA, netMapSet });
  // a wing: what is known of it, what has come of it (make: its program; W: that program's own things; at: how far each set has got), and when it was last wanted
  const wing = n => { let w = on.get(n); if (!w) on.set(n, w = { name: n, D: WING_LIST[n], make: null, W: null, up: {}, used: 0, mb: 0, t: 0, asked: 0, fail: '', parts: Object.keys(WING_LIST[n].sets) }); return w; };
  function fetchIt(w) {
    if (w.asked) return; w.asked = 1; if (!heard) { heard = true; document.addEventListener('inside-wing', e => { const w = on.get(e.detail.name); if (w) w.make = e.detail.make; }); }
    const s = document.createElement('script'); s.src = HOST.pkgUrl(KEY, `wings/${w.name}.js`); s.onload = () => { s.remove(); if (!w.make) w.fail = 'it said nothing'; }; s.onerror = () => { s.remove(); w.asked = 0; w.fail = 'it could not be fetched'; }; document.head.appendChild(s);
  }
  const wants = (w, fork) => w.parts.filter(k => !w.D.sets[k].fork || w.D.sets[k].fork === fork);
  // a set made, hung, sent and drawn once unseen, a turn at a time
  function* setUp(w, k) {
    const W = w.W, id = w.name + ':' + k, d = W.SETS[k], ms = () => Math.max(1, TURN.end - performance.now()); API.at = id + ' files';
    while (d.prep && !d.prep(ms())) yield LOAD_WAIT;
    API.at = id + ' made'; const g = d.bits ? d.bits(K) : null; let s; if (g) { let r; while (!(r = g.next()).done) yield true; s = r.value; } else s = d(K);
    s.group.visible = false; if (s.params) for (const p in s.params) if (W.S[k][p] === undefined) W.S[k][p] = s.params[p]; if (W.made) W.made(k, s);
    const up = s.update, X = W.S[k]; s.update = (S, t, dt) => up.call(s, X, t, dt); s.setAlpha(0); s.wing = w.name; if (!W.root) GL.world.add(s.group); else if (!W.root.parent) GL.world.add(W.root); yield LOAD_REST;
    API.at = id + ' sent'; sendFind(s.group); yield* sendAll(); yield LOAD_REST;
    GL.sets[id] = s; SET_ORDER.push(id); wingLabels(id, s, X); w.up[k] = s; w.mb += weigh(s.group);
  }
  // everything of it to the card, and each program's first drawing where nobody sees it, one a frame (the load's own sendFirst draws nothing ahead on a page; here the picture is running)
  function* sendAll() {
    while (SEND.ask.length) { yield* sendSome(); yield LOAD_REST; } while (SEND.q.length) yield LOAD_REST; const seen = new Set(), t0 = performance.now(); API.at = API.at.replace('sent', 'drawn');
    while (SEND.draw.length) {
      let i = SEND.draw.findIndex(p => sendReady(p.m)); if (i < 0) { if (performance.now() - t0 < 12000) { yield LOAD_WAIT; continue; } i = 0; }
      const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = CARD.prog(GL.renderer, m); if (q && seen.has(q)) continue; if (q) seen.add(q); if (q && q.getUniforms) { sendPlaces(q); yield LOAD_REST; } if (BODY.test) continue;
      const st = o.isPoints ? new THREE.Points(g, m) : o.isLineSegments ? new THREE.LineSegments(g, m) : o.isLine ? new THREE.Line(g, m) : new THREE.Mesh(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount; st.frustumCulled = false; if (o.onBeforeRender) st.onBeforeRender = o.onBeforeRender; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
      try { sendDraw(st); } catch (e) { console.warn(KEY + ': not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; } yield LOAD_REST;
    }
  }
  // what a set holds of the card, in megabytes, about
  function weigh(root) { let b = 0; const seen = new Set(), one = t => { if (t && t.isTexture && !seen.has(t)) { seen.add(t); const im = Array.isArray(t.image) ? t.image[0] : t.image; if (im) b += (im.width || 1) * (im.height || 1) * (im.depth || 1) * (t.format === THREE.RedFormat ? 1 : 4) * 1.33; } }; root.traverse(o => { const g = o.geometry; if (g && !seen.has(g)) { seen.add(g); for (const k in g.attributes) { const a = g.attributes[k].data || g.attributes[k]; if (!seen.has(a)) { seen.add(a); b += a.array.byteLength; } } if (g.index) b += g.index.array.byteLength; } for (const m of [].concat(o.material || [])) { one(m.map); for (const k in m.uniforms || {}) one(m.uniforms[k].value); } }); return b / 1e6; }
  function* bring(w) {
    API.at = w.name + ' fetched'; while (!w.make) { fetchIt(w); if (w.fail) return; yield LOAD_WAIT; }
    if (!w.W) { yield LOAD_REST; API.at = w.name + ' program'; w.W = w.make(gives()); if (w.W.models) { w.W.models.sender = sendNow; w.W.models.asker = askNow; w.W.models.lazyFX(true); w.W.models.open(w.D.files); } yield LOAD_REST; }
    for (;;) { const k = next(w); if (!k) return; yield* setUp(w, k); }
  }
  // of what the view will need, first what shows where it stands or is about to be, then the wider before the narrower
  let want = { name: '', fork: '', lw: 0, at: 0 }, hint = '';
  // (outdoors: what is missing of each place's between where the view is and where it goes to, then of whatever lies nearest the hall; the network's own only with the network, and never waited for)
  const need = (w, k, a, b) => { const s = w.D.sets[k]; return !w.up[k] && (s.net ? TRIP.view.net : true) && (a === undefined || (Math.min(a, b) < s.lw[0] && Math.max(a, b) > s.lw[3])); };
  const outer = (lw, at) => { const a = OUT.map(wing).filter(w => !w.fail), one = a.find(w => w.parts.some(k => need(w, k, lw, at))) || (Math.max(lw, at) > -.6 ? a.find(w => w.D.place === 'vienna' && w.parts.some(k => need(w, k))) : null); return one ? one.name : ''; };
  const miss = lw => { let n = 0, up = 0; for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (s.net || lw >= s.lw[0] || lw <= s.lw[3]) continue; n++; if (w.up[k]) up++; else if (w.fail) return -1; } } return up === n ? 0 : Math.max(.01, Math.min(.99, (up + .5 * PACE.part) / n)); };
  function next(w) { let best = null, least = 1e9; for (const k of wants(w, w.name === want.name ? want.fork : '')) { if (w.up[k]) continue; const l = w.D.sets[k].lw, v = w.D.place ? (w.D.sets[k].net ? 50 : 0) + Math.max(0, l[3] - want.at, want.at - l[0]) : (want.lw < l[0] && want.lw > l[3] ? 0 : 100) - l[0]; if (v < least) { least = v; best = k; } } return best; }
  function drop(w) {
    const keep = new Set(), all = new Set(), eat = (root, into) => root.traverse(o => { if (o.geometry) into.add(o.geometry); for (const m of [].concat(o.material || [])) { into.add(m); if (m.map) into.add(m.map); for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture) into.add(v); } } }), ids = w.parts.map(k => w.name + ':' + k);
    for (const k of w.parts) if (w.up[k]) eat(w.up[k].group, all); for (const id of ids) { const s = GL.sets[id], i = SET_ORDER.indexOf(id); if (i >= 0) SET_ORDER.splice(i, 1); if (s && !w.W.root) GL.world.remove(s.group); delete GL.sets[id]; } if (w.W.root) GL.world.remove(w.W.root); wingLabels(w.name); eat(GL.scene, keep);
    for (const x of all) if (!keep.has(x)) { x.dispose(); SEND.seen.delete(x); } if (w.W.models) w.W.models.dispose(); if (w.W.dispose) w.W.dispose(); w.W = null; w.up = {}; w.mb = 0; w.fail = ''; jobs.delete(w.name);
  }
  // what the wings hold, and the one that was wanted longest ago
  function held() { let mb = 0, old = null; for (const w of on.values()) if (w.W) { mb += w.mb; if (w.name !== want.name && performance.now() - w.used > 6000 && (!old || w.used < old.used)) old = w; } return [mb, old]; }
  // while one stands and looks: the organs' wings one after another, as many as there is room for, so that a way in need not wait
  function soon(xr) { if (BODY.test || (navigator.connection && navigator.connection.saveData) || held()[0] + 80 > BIG[xr ? 'xr' : 'page']) return null; for (const o of ORGANS) if (PLACE[o]) { const w = wing(PLACE[o]); if (!w.fail && (!w.W || next(w))) return w; } return null; }
  const API = {
    on, PLACE, get work() { const w = want.name && on.get(want.name); return !!w && !w.fail && (!w.W || !!next(w)); },   // (work: something of the wing that is wanted is still missing)
    // who is wanted: the organ the view goes to, or stands in
    ask(organ, fork, lw, at = lw) { let n = PLACE[organ] || ''; want.at = at; if (!n || (WINGS.ready(organ, fork) && at > -.1)) n = outer(lw, at) || n; if (at > -.6) for (const o of OUT) if (o === 'vienna' ? at < 6.3 : at > 5.6) wing(o).used = performance.now(); want.name = n; want.fork = fork; want.lw = lw; if (n) wing(n).used = performance.now(); },
    step(dt, xr, waits, still, dark) {
      const t0 = performance.now(), ms = xr ? (dark ? 8 : waits ? 4 : 2) : dark ? 30 : waits ? 14 : 6; for (const w of on.values()) if (w.W) w.t += dt; rest = still ? rest + dt : 0;
      let w = want.name ? wing(want.name) : null; if (w && (w.fail || (w.W && !next(w)))) w = null; if (!w && hint) { w = wing(hint); if (w.fail || (w.W && !next(w))) { w = null; hint = ''; } } if (!w && rest > 1.2) w = soon(xr);
      if (!w) { const [mb, old] = held(); if (old && mb > BIG[xr ? 'xr' : 'page']) drop(old); return; }
      let job = jobs.get(w.name), r = null; if (!job) jobs.set(w.name, job = bring(w));
      // (something to the card first; then a piece of work, as long as the turn lasts)
      const was = PACE.ms; PACE.ms = ms; TURN.end = t0 + ms; try {
        if (SEND.q.length) sendTurn(xr ? 5e5 : waits ? 2e6 : 1e6); do { r = job.next(); } while (!r.done && r.value === true && performance.now() < TURN.end); if (r.done) jobs.delete(w.name);
      } catch (e) { console.error(e); w.fail = String(e.message || e); jobs.delete(w.name); } finally { TURN.end = Infinity; PACE.ms = was; }
      const d = performance.now() - t0; if (d > API.worst) API.worst = d; if (API.log) API.log.push([d, API.at, r && (r.done ? 'done' : String(r.value))]);
    },
    // an organ pointed at, or whose name is: its wing is begun, before anybody asks for it
    fore(organ) { if (PLACE[organ]) hint = PLACE[organ]; },
    worst: 0, log: null, at: '',   // (what a test reads: the longest turn, ms; with log a list, each turn: ms, what, how it ended)
    ready(organ, fork) { const n = PLACE[organ]; if (!n) return true; const w = on.get(n); return !!(w && w.W && wants(w, fork).every(k => w.up[k])); },
    gate(r, lw, now) { if (now > .25) for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (!s.net && !w.up[k] && now >= s.lw[0]) lw = Math.max(lw, s.lw[0]); } } const n = PLACE[r.organ]; if (!n) return lw; const w = wing(n); let g = lw; for (const k of wants(w, r.fork)) if (!w.up[k]) g = Math.max(g, w.D.sets[k].lw[0]); return g; },
    wide(now) { let c = 99; for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (!s.net && !w.up[k] && now <= s.lw[3] + .001) c = Math.min(c, s.lw[3]); } } return c; },
    busy(end, lw) { const [, o, f] = end.split('.'), n = PLACE[o]; if (!n || lw > .3) return miss(lw); const w = wing(n), L = wants(w, f || '').filter(k => lw < w.D.sets[k].lw[0] && lw > w.D.sets[k].lw[3]), up = L.filter(k => w.up[k]).length; return up === L.length ? 0 : w.fail ? -1 : Math.max(.01, Math.min(.99, (up + .5 * PACE.part) / L.length)); },
    failed(organ) { const w = on.get(PLACE[organ]); return w ? w.fail : ''; }, again(organ) { const w = on.get(PLACE[organ]); if (w) { w.fail = ''; w.asked = w.make ? 1 : 0; } },
    drive(S, V, dt) {
      for (const w of on.values()) {
        if (!w.W) continue; const d = w.D; let any = false; if (d.place) { outdoors(w, S, V, dt); continue; } if (V.organ === d.organ) w.who = V.who; for (const k in w.up) { S[w.name + ':' + k + '_a'] = 0; const l = d.sets[k].lw; if (V.lw < l[0] && V.lw > l[3]) any = true; }
        if (!any || !w.who) continue; const M = mountOf(w.who, d.organ, w.M || (w.M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 })), O = TRIP.own, q = w.V || (w.V = { f: [0, 0, 0], q: [0, 0, 0, 1], lw: 0, t: 0, dt: 0, netOn: 0 });
        // (the view in the branch's own frame: metres from its SITE. On the way to another organ what is left behind goes on standing there while the body closes over it, as long as it is near)
        for (let c = 0; c < 3; c++) _d[c] = (O.f[c] - M.at[c]) / M.k; if (V.organ !== d.organ && (!BODY.kind[w.who + (WAYS[d.organ].opens || 'open')] || Math.hypot(_d[0], _d[1], _d[2]) > 5 * Math.pow(10, O.lw))) continue; wayPath.back(M.q, _d, q.f); const [ax, ay, az, aw] = O.q, [bx, by, bz, bw] = M.q; q.q[0] = aw * bx + ax * bw + ay * bz - az * by; q.q[1] = aw * by - ax * bz + ay * bw + az * bx; q.q[2] = aw * bz + ax * by - ay * bx + az * bw; q.q[3] = aw * bw - ax * bx - ay * by - az * bz;
        q.lw = O.lw - Math.log10(M.k); q.who = w.who; q.organ = d.organ; q.fork = V.organ === d.organ ? V.fork : ''; q.look = V.look; q.net = V.net; q.nets = V.nets; q.tip = V.tip || 0; q.ar = !!V.ar; q.netOn = V.netOn; q.xr = V.xr; q.end = V.end; q.t = w.t; q.dt = dt; w.W.drive(q); for (const k in w.up) S[w.name + ':' + k + '_a'] = w.W.on[k];
      }
    },
    dispose() { for (const w of on.values()) if (w.W) { if (w.W.models) w.W.models.dispose(); if (w.W.dispose) w.W.dispose(); } on.clear(); jobs.clear(); },
  }, _d = [0, 0, 0];
  // (a place stands in the world as it is: the view is told in the world's own metres)
  function outdoors(w, S, V, dt) {
    const O = TRIP.own, q = w.V || (w.V = { f: O.f, q: O.q, lw: 0, t: 0, dt: 0, netOn: 0 }); let any = false; for (const k in w.up) { S[w.name + ':' + k + '_a'] = 0; const l = w.D.sets[k].lw; if (O.lw < l[0] && O.lw > l[3]) any = true; }
    if (w.W.root) w.W.root.visible = any; if (!any) return; w.used = performance.now(); q.f = O.f; q.q = O.q; q.lw = O.lw; q.look = V.look; q.net = V.net; q.netOn = V.netOn; q.xr = V.xr; q.ar = !!LOOK.o.ar; q.end = V.end; q.t = w.t; q.dt = dt; w.W.drive(q); for (const k in w.up) S[w.name + ':' + k + '_a'] = w.W.on[k];
  }
  return API;
})();
// names a set shows between two widths, from the wider: [[its words' key (lbl.<key>, and lbl.<key>.is, what it is), where (the level's own units; or a function), from, to], ...]: { anchors, labels }
function tagsOf(TRIP) {
  return (L, list) => {
    const anchors = { origin: [0, 0, 0] }, v = new THREE.Vector3(), sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), has = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), labels = list.map(([k, at, a, b, minor], i) => { const id = 'n' + i, q = [0, 0, 0]; anchors[id] = () => { const p = typeof at === 'function' ? at() : at; v.set(p[0], p[1], p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position); q[0] = v.x; q[1] = v.y; q[2] = v.z; return q; };
      return { text: () => (has('lbl.' + k + '.is') ? [T('lbl.' + k), T('lbl.' + k + '.is')] : [T('lbl.' + k)]), at: id, minor: !!minor, alpha: () => (L.on ? sm((a - L.lw) / .08) * sm((L.lw - b) / .08) : 0) }; });
    return { anchors, labels };
  };
}
// the names a wing's sets give (where our words, text.json, have them): made as the set comes, gone with it
function wingLabels(id, s, X) {
  if (!s) { for (let i = LBL.sets.length - 1; i >= 0; i--) if (LBL.sets[i].set.startsWith(id + ':')) { const L = LBL.sets[i]; if (typeof dropSprite === 'function' && L.sp) dropSprite(L); L.el.remove(); LBL.sets.splice(i, 1); } return; }
  for (const L of s.labels || []) { const fn = typeof L.text === 'function' ? L.text : null, [b, r] = fn ? fn() : L.text; if (!b || /^lbl\./.test(b)) continue; LBL.sets.push({ kind: 'set', el: labelEl(`<b>${esc(b)}</b>${sfxSpan(r || '')}`, L.cls), set: id, at: L.at, alpha: L.alpha ? () => L.alpha(X) : null, minor: !!L.minor, o: -1, fn, tx: fn ? b + '|' + r : '', none: false, cls: L.cls }); }
}
