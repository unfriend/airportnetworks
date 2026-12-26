// What the panel says while a network is on show, and what a press on it means. A file of helpers, not a set: it reads NETSHOW (which network), NETMAP (the words), the data (every number is counted here, none is typed),
// and the sets that hang there (their nodes' places).
//   NETCARD.net()            the network on show: one of NETMAP.NETS, or ''
//   NETCARD.rows(sel, go)    the panel's rows: a network's own card, or, with one node chosen, its name, where it stands, how many it is joined to and up to twelve of them, each a chip. go(sel): what a chip does
//   NETCARD.hit(ray)         the node nearest to a ray (THREE.Ray, the world's): { sel: as X.sel has it ('map:GRB2', 'cell:31', 'gene:HNF1A', 'body:liver', 'air:VIE', 'air:VIE-SYD' the way between two), at: its place in the world }, or null
//   NETCARD.name(sel)        what the tip at the pointer says of it: [its name, a few words]
const NETCARD = (() => {
  const nf = NETMAP.nf, upper = s => s.charAt(0).toUpperCase() + s.slice(1), HANG = { map: 'net_map', cells: 'net_cells', unit: 'net_unit', touch: 'net_touch', ending: 'net_end' };
  const net = () => { let best = '', most = .5; for (const k in NETMAP.NETS) { const a = NETSHOW.now['net_' + k]; if (a >= most) { most = a; best = k; } } return best; };
  // the set that draws it: the hall's own, or a wing's
  const setOf = k => { if (k === 'body' || k === 'organ') return GL.sets.net_body; const w = WINGS.on.get(WINGS.PLACE[NETSHOW.at.at]); return w && w.up[HANG[k] || 'net_small']; };
  const B = NETDATA.body, who = o => B.names[B.organs.indexOf(o)] || o, low = s => s.charAt(0).toLowerCase() + s.slice(1), of = o => B.links.filter(l => B.organs[l[0]] === o || B.organs[l[1]] === o).map(l => [B.organs[l[0]] === o ? B.organs[l[1]] : B.organs[l[0]], l[2]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const list = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
  const globe = () => { const w = WINGS.on.get('globe'); return w && w.W; };
  const FACTS = {
    body: () => ({ scans: B.scans, cancer: B.cancer, male: B.male, organs: B.organs.length, links: B.links.length, less: B.links.filter(l => l[2] < 0).length }),
    organ: () => ({ name: o => upper(who(o)), of, links: B.links.length, say: o => { const L = of(o), a = L.filter(l => l[1] > 0).map(l => low(who(l[0]))), b = L.filter(l => l[1] < 0).map(l => low(who(l[0]))); return [...(a.length ? [`Together with it (blue): ${list(a)}.`] : []), ...(b.length ? [`The other way (rose, broken): ${list(b)}.`] : [])]; } }),
    cells: () => { const C = NETDATA.cells; let r = 0; for (let i = 0; i < C.links.length; i += 3) r = Math.max(r, Math.hypot(C.pts[2 * C.links[i]] - C.pts[2 * C.links[i + 1]], C.pts[2 * C.links[i] + 1] - C.pts[2 * C.links[i + 1] + 1])); return { cells: C.pts.length / 2, links: C.links.length / 3, side: C.tile, reach: Math.ceil(r) }; },
    routes: () => { const w = globe(); return w && w.net.facts(); }, vienna: () => { const w = globe(); return w && w.net.facts(); },
    map: () => NETPROT.facts(),
    unit: () => (setOf('unit') || {}).facts, touch: () => (setOf('touch') || {}).facts,
  };
  for (const k of ['gate', 'gene', 'synapse', 'ending', 'arm', 'heart']) FACTS[k] = () => ({ [k]: { nodes: NETDATA.small[k].nodes.length, links: NETDATA.small[k].links.length } });
  // ---- one node: { name, tag, lines, more: [[sel, label], ...], all }
  function node(sel) {
    const [k, v] = sel.split(':'); if (!v) return null;
    if (k === 'map') { const i = NETPROT.find(v); if (i < 0) return null; const c = NETPROT.card(i); return { name: c.name, tag: upper(c.address), lines: [`Its main address: ${low(c.address)}.${c.also.length ? ` Also seen: ${list(c.also.slice(0, 3).map(low))}.` : ''}`, `Known to meet ${nf(c.links)} other protein${c.links === 1 ? '' : 's'}${c.self ? ', and its own kind' : ''}.${(setOf('map') || {}).most < c.links ? ` ${nf(setOf('map').most)} of them are drawn.` : ''}`, ...(c.held ? ['The flu\'s own proteins are known to hold on to it.'] : [])], more: c.partners.map(p => ['map:' + p, p]), all: c.links, source: 'Links: Menche and others, Science 2015. Addresses: Human Protein Atlas.' }; }
    if (k === 'cell') { const s = setOf('cells'), i = +v; if (!s || !(i < s.n)) return null; const d = s.G.deg[i]; return { name: 'One liver cell', tag: '', lines: [d ? `${nf(d)} other cell${d === 1 ? ' lies' : 's lie'} near enough to be joined to it.` : 'No other cell lies near enough to be joined to it.'], more: [], all: d, source: 'HistoPLUS, CC BY 4.0.' }; }
    if (k === 'air' && v.includes('-')) { const w = globe(), P = w && w.net.between(sel); if (!w) return null; const [a, b] = v.split('-').map(c => w.net.name(w.net.find(c))); if (!a[0] || !b[0]) return null; const by = P ? P.slice(1, -1).map(i => w.net.name(i)[1]) : [];
      return { name: `${a[1]} to ${b[1]}`, tag: '', lines: [!P ? 'There is no way between them on this map.' : by.length ? `${by.length === 1 ? 'One change' : nf(by.length) + ' changes'}, in ${list(by)}.` : 'There is a direct flight.'], more: (P || []).map(i => { const n = w.net.name(i); return ['air:' + n[0], n[1]]; }), all: 0, source: 'OpenFlights, ODbL.' }; }
    if (k === 'air') { const w = globe(), i = w ? w.net.find(v) : -1; if (i < 0) return null; const [code, city, land, d] = w.net.name(i); return { name: `${city} (${code})`, tag: '', lines: [`${land}. Direct flights to ${nf(d)} other airport${d === 1 ? '' : 's'}.`], more: w.net.mates(i).slice(0, 12).map(j => { const n = w.net.name(j); return ['air:' + n[0], n[1]]; }), all: d, source: 'OpenFlights, ODbL.' }; }
    if (k === 'touch') { const s = setOf('touch'), i = +v; if (!s || !(i < s.n)) return null; return { name: 'One touch point', tag: '', lines: [`Another cell touches this one here. Which cell it comes from is not known.`, `Along the branches it is ${nf(s.far[i])} thousandths of a millimetre to the cell's body.`], more: [], all: 0, source: 'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.' }; }
    if (k === 'body') { const L = of(v); if (!L.length) return null; return { name: upper(who(v)), tag: '', lines: FACTS.organ().say(v), more: L.map(l => ['body:' + l[0], upper(who(l[0]))]), all: L.length, source: 'Geist and others, Med 2025, CC BY 4.0.' }; }
    const D = NETDATA.small && NETDATA.small[k]; if (!D) return null; const i = D.nodes.findIndex(n => n[0] === v); if (i < 0) return null; const P = D.links.filter(l => l[0] === i || l[1] === i).map(l => D.nodes[l[0] === i ? l[1] : l[0]][0]);
    return { name: v, tag: '', lines: [D.nodes[i][1], `Joined to ${nf(P.length)} of the others here.`], more: P.slice(0, 12).map(p => [k + ':' + p, p]), all: P.length, source: `Links: Menche and others, Science 2015. Place: ${D.nodes[i][2]}.` };
  }
  // (what was chosen in one network says nothing in the next)
  const fits = (sel, k) => sel.split(':')[0] === (k === 'cells' ? 'cell' : k === 'organ' ? 'body' : k === 'routes' || k === 'vienna' ? 'air' : k);
  function rows(sel, go) {
    const k = net(); if (!k) return null; const n = sel && fits(sel, k) && node(sel);
    if (n) { const R = [{ title: n.name, px: 40, lh: 50, lines: 1, gap: 8 }, { sub: n.lines.join(' '), px: 28, lh: 39, lines: 5, col: 'ink', gap: 12 }]; if (n.more.length) R.push({ head: n.all > n.more.length ? `${n.more.length} of the ${nf(n.all)}` : 'All of them', chips: () => n.more.map(([s, l]) => ({ id: 'mate:' + s, label: l, act: () => go(s) })), px: 22, h: 46, gap: 10 }); R.push({ note: n.source, px: 21, lh: 28, lines: 2, gap: 8 }, { chips: [{ id: 'mate:all', label: 'The whole network', act: () => go('') }], px: 24, h: 52, gap: 18 }); return R; }
    const f = FACTS[k] && FACTS[k](); if (!f) return null; const o = k === 'organ' ? { organ: NETSHOW.at.organ || NETSHOW.at.at } : { flu: sel === 'flu' }; const c = NETMAP.card(k, f, o);
    const R = [{ title: c.title, px: 40, lh: 50, lines: 1, gap: 8 }, { sub: c.lines.join(' '), px: 28, lh: 39, lines: 7, col: 'ink', gap: 10 }]; if (c.count) R.push({ sub: c.count, px: 24, lh: 34, lines: 2, gap: 8 }); R.push({ note: c.source, px: 21, lh: 28, lines: 3, gap: 18 });
    if (k === 'routes') R.push({ chips: [{ id: 'towers', label: 'Airports as towers', on: sel === 'air:^', act: () => go(sel === 'air:^' ? '' : 'air:^') }], px: 24, h: 52, gap: 18 });
    if (k === 'map' && NETSHOW.at.at === 'nose') R.push({ chips: [{ id: 'flu', label: `The ${nf(f.held)} the flu holds on to`, on: sel === 'flu', act: () => go(sel === 'flu' ? '' : 'flu') }], px: 24, h: 52, gap: 18 });
    return R;
  }
  const _i = typeof THREE === 'undefined' ? null : new THREE.Matrix4(), _o = _i && new THREE.Vector3(), _d = _i && new THREE.Vector3();
  function hit(ray) {
    const k = net(); if (k === 'routes') { const w = globe(), i = w ? w.net.pick(ray) : -1; return i >= 0 ? { sel: w.net.next(X.sel, i), at: ray.at(3, new THREE.Vector3()) } : null; } if (k === 'vienna') { const w = globe(), i = w ? w.via.pick(ray) : -1; return i >= 0 ? { sel: 'air:' + w.net.name(i)[0], at: ray.at(3, new THREE.Vector3()) } : null; }
    const s = k && setOf(k); if (!s) return null; if (s.hit) return s.hit(ray); if (!s.pos) return null; const g = s.th.parent; g.updateWorldMatrix(true, false); _i.copy(g.matrixWorld).invert(); _o.copy(ray.origin).applyMatrix4(_i); _d.copy(ray.direction).transformDirection(_i);
    const P = s.seen ? s.seen() : s.pos, i = NETMAP.pick([_o.x, _o.y, _o.z], [_d.x, _d.y, _d.z], P, P.length / 3, s.near || .014, s.shown, s.balls); if (i < 0) return null;
    return { sel: k === 'map' ? 'map:' + NETPROT.name(i) : k === 'cells' ? 'cell:' + i : s.nameOf(i), at: new THREE.Vector3(P[3 * i], P[3 * i + 1], P[3 * i + 2]).applyMatrix4(g.matrixWorld) };
  }
  const name = sel => { const n = sel && node(sel); return n ? [n.name, n.all ? `: joined to ${nf(n.all)}` : ''] : null; };
  return { net, rows, hit, name, node, facts: k => FACTS[k] && FACTS[k]() };
})();
