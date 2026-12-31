// What the panel says while a network is on show, and what a press on it means. A file of helpers, not a set: it reads NETSHOW (which network), NETMAP (the words), the data (every number is counted here, none is typed),
// and the sets that hang there (their nodes' places).
//   NETCARD.net()            the network on show: one of NETMAP.NETS, or ''
//   NETCARD.words(sel)       what the panel says (engine/e4_explore.js, wordsNow): { title, text, keys, fact, is, src }: a network's own card, or, with one node chosen, its name, where it stands and how many it is joined to; null: no network on show
//   NETCARD.more(sel, go)    what one may press under it: rows of { words } or { items: [{ id, label, on, act }], n: how many a line }: up to nine of a node's partners, the way back to the whole. go(sel): what a press does
//   NETCARD.hit(ray)         the node nearest to a ray (THREE.Ray, the world's): { sel: as X.sel has it ('map:GRB2', 'cell:31', 'gene:HNF1A', 'body:liver', 'air:VIE', 'air:VIE-SYD' the way between two), at: its place in the world }, or null
//   NETCARD.name(sel)        what the tip at the pointer says of it: [its name, a few words]
const NETCARD = (() => {
  const nf = NETMAP.nf, upper = s => s.charAt(0).toUpperCase() + s.slice(1), HANG = { map: 'net_map', cells: 'net_cells', unit: 'net_unit', touch: 'net_touch', ending: 'net_end' };
  const READY = new Set(), net = () => { let best = '', most = .5; for (const k in NETMAP.NETS) { const a = NETSHOW.now['net_' + k]; if (a >= most) { most = a; best = k; } } if (best && !READY.has(best)) { if (FACTS[best] && !FACTS[best]()) return ''; READY.add(best); } return best; };      // (not before what it says can be counted: a card drawn sooner would keep the place's own words)
  // the set that draws it: the hall's own, or a wing's
  const setOf = k => { if (k === 'body') return GL.sets.net_body; if (k === 'limb') return GL.sets.net_limb; const w = WINGS.on.get(WINGS.PLACE[NETSHOW.at.at]); return w && w.up[HANG[k] || 'net_small']; };
  const B = NETDATA.body, who = o => B.names[B.organs.indexOf(o)] || o, low = s => s.charAt(0).toLowerCase() + s.slice(1), of = o => B.links.filter(l => B.organs[l[0]] === o || B.organs[l[1]] === o).map(l => [B.organs[l[0]] === o ? B.organs[l[1]] : B.organs[l[0]], l[2]]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const list = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]);
  const globe = () => { const w = WINGS.on.get('globe'); return w && w.W; };
  const town = () => { const w = WINGS.on.get('vienna'); return w && w.W && w.W.lines.net ? w.W.lines : null; };
  const FACTS = {
    city: () => { const w = town(); return w && w.net.facts(); },
    body: () => { const L = [...B.links].sort((a, b) => b[2] - a[2]), of2 = l => [low(B.names[l[0]]), low(B.names[l[1]])]; return { scans: B.scans, people: B.people, healthy: B.healthy, cancer: B.cancer, male: B.male, p: B.p, organs: B.organs.length, links: B.links.length, less: B.links.filter(l => l[2] < 0).length, bold: B.links.filter(l => Math.abs(l[2]) >= NETMAP.STRONG).length, most: of2(L[0]), least: of2(L[L.length - 1]) }; },
    organ: () => ({ name: o => upper(who(o)), of, links: B.links.length, say: o => { const L = of(o), a = L.filter(l => l[1] > 0).map(l => low(who(l[0]))), b = L.filter(l => l[1] < 0).map(l => low(who(l[0]))); return [...(a.length ? [[true, `more here, more there: ${list(a)}`]] : []), ...(b.length ? [[false, `more here, less there: ${list(b)}`]] : [])]; } }),
    cells: () => { const C = NETDATA.cells; let r = 0; for (let i = 0; i < C.links.length; i += 3) r = Math.max(r, Math.hypot(C.pts[2 * C.links[i]] - C.pts[2 * C.links[i + 1]], C.pts[2 * C.links[i] + 1] - C.pts[2 * C.links[i + 1] + 1])); return { cells: C.pts.length / 2, links: C.links.length / 3, side: C.tile, reach: Math.ceil(r) }; },
    routes: () => { const w = globe(); return w && w.net.facts(); }, vienna: () => { const w = globe(); return w && w.net.facts(); },
    map: () => { const s = setOf('map') || {}; return Object.assign(NETPROT.facts(), { way: NETMAP.WAY.who.length, others: Math.max(0, (s.lines || 0) - NETMAP.WAY.who.length + 1) }); },
    limb: () => { const N = NETDATA.limb.nodes, nerves = N.filter(q => q[3] === 'nerve').length; return { nerves, muscles: N.length - nerves }; },
    unit: () => (setOf('unit') || {}).facts, touch: () => (setOf('touch') || {}).facts,
  };
  for (const k of ['gate', 'gene', 'synapse', 'ending', 'arm', 'heart']) FACTS[k] = () => ({ [k]: { nodes: NETDATA.small[k].nodes.length, links: NETDATA.small[k].links.length } });
  // ---- one node: { name, tag, lines, more: [[sel, label], ...], all }
  function node(sel) {
    const [k, v] = sel.split(':'); if (!v) return null;
    if (k === 'map') { const i = NETPROT.find(v); if (i < 0) return null; const c = NETPROT.card(i), w = NETMAP.WAY.who.find(q => q[0] === v); return { name: w && w[3] !== v ? `${upper(w[3])} (${v})` : c.name, tag: upper(c.address), lines: [...(w ? [w[2]] : []), `Its main address: ${low(c.address)}.${c.also.length ? ` Also seen: ${list(c.also.slice(0, 3).map(low))}.` : ''}`, `Known to meet ${nf(c.links)} other protein${c.links === 1 ? '' : 's'}${c.self ? ', and its own kind' : ''}.${(setOf('map') || {}).most < c.links ? ` ${nf(setOf('map').most)} of them are drawn.` : ''}`, ...(c.held ? ['It has been caught with the flu\'s own proteins.'] : [])], more: c.partners.map(p => ['map:' + p, p]), all: c.links, source: 'Links: Menche and others, Science 2015. Addresses: Human Protein Atlas.' }; }
    if (k === 'cell') { const s = setOf('cells'), i = +v; if (!s || !(i < s.n)) return null; const d = s.G.deg[i]; return { name: 'One liver cell', tag: '', lines: [d ? `${nf(d)} other cell${d === 1 ? ' lies' : 's lie'} near enough to be joined to it.` : 'No other cell lies near enough to be joined to it.'], more: [], all: d, source: 'HistoPLUS, CC BY 4.0.' }; }
    if (k === 'air' && v.includes('-')) { const w = globe(), P = w && w.net.between(sel); if (!w) return null; const [a, b] = v.split('-').map(c => w.net.name(w.net.find(c))); if (!a[0] || !b[0]) return null; const by = P ? P.slice(1, -1).map(i => w.net.name(i)[1]) : [];
      return { name: `${a[1]} to ${b[1]}`, tag: '', lines: [!P ? 'There is no way between them on this map.' : by.length ? `${by.length === 1 ? 'One change' : nf(by.length) + ' changes'}, in ${list(by)}.` : 'There is a direct flight.'], more: (P || []).map(i => { const n = w.net.name(i); return ['air:' + n[0], n[1]]; }), all: 0, source: 'OpenFlights, 2014, ODbL.' }; }
    if (k === 'air') { const w = globe(), i = w ? w.net.find(v) : -1; if (i < 0) return null; const [code, city, land, d] = w.net.name(i); return { name: `${city} (${code})`, tag: '', lines: [`${land}. Direct flights to ${nf(d)} other airport${d === 1 ? '' : 's'}.`], more: w.net.mates(i).slice(0, 12).map(j => { const n = w.net.name(j); return ['air:' + n[0], n[1]]; }), all: d, source: 'OpenFlights, 2014, ODbL.' }; }
    if (k === 'city') { const w = town(), N = w && w.net, s = N ? N.names.indexOf(v) : -1; if (s < 0) return null; const Y = w.wayOf(s), of = N.of[s].map(l => N.lines[l]), U = of.filter(l => l.under).map(l => l.name), M = of.filter(l => !l.under).map(l => l.name), say = l => (N.lines[l.line].under ? `the ${N.lines[l.line].name}` : `tram ${N.lines[l.line].name}`);
      return { name: v, tag: '', lines: [Y.stops ? `${upper(list(Y.legs.map((l, i) => (i ? `then ${say(l)} from ${N.names[l.from]}` : say(l)))))}: ${nf(Y.stops)} stop${Y.stops === 1 ? '' : 's'}, ${Y.changes ? `${nf(Y.changes)} change${Y.changes === 1 ? '' : 's'}` : 'no change'}. Then a walk through the park to our hall.` : 'Our own station. From here it is a walk through the park to our hall.'], fact: [U.length ? U.join(', ') : '', M.length ? `tram${M.length === 1 ? '' : 's'} ${M.join(', ')}` : ''].filter(Boolean).join('; '), more: [], all: 0, source: 'The way with the fewest changes, and of those the one with the fewest stops: worked out here, on the network.\nWiener Linien, CC BY 4.0. Data source: City of Vienna, data.wien.gv.at.' }; }
    if (k === 'touch') { const s = setOf('touch'), i = +v; if (!s || !(i < s.n)) return null; return { name: 'One touch point', tag: '', lines: [`Another cell touches this one here. Which cell it comes from is not known.`, `Along the branches it is ${nf(s.far[i])} thousandths of a millimetre to the cell's body.`], more: [], all: 0, source: 'H01, Shapson-Coe and others, Science 2024, CC BY 4.0.' }; }
    if (k === 'body') { const L = of(v); if (!L.length) return null; return { name: upper(who(v)), tag: '', lines: [`Compare many people: more sugar here tends to go with more, or less, in these.`], keys: NETMAP.card('organ', FACTS.organ(), { organ: v }).keys, more: L.map(l => ['body:' + l[0], upper(who(l[0]))]), all: L.length, source: 'Geist and others, Med 2025, CC BY 4.0.' }; }
    if (k === 'limb') {
      const D = NETDATA.limb, name = c => D.nodes.find(q => q[0] === c), n = name(v); if (!n) return null; const mine = s => D.links.filter(l => l[2] === s && (l[0] === v || l[1] === v)).map(l => name(l[0] === v ? l[1] : l[0])), up = mine(1), against = mine(-1), nerve = n[3] === 'nerve';
      return { name: upper(n[1]), tag: '', lines: [n[2], nerve ? `It drives the ${list(up.map(q => q[1]))}.` : `The ${list(up.map(q => q[1]))} drives it.`, ...(against.length ? [`It pulls against the ${list(against.map(q => q[1]))}.`] : [])], more: [...up, ...against].map(q => ['limb:' + q[0], q[3] === 'nerve' ? 'its nerve' : q[1]]), all: up.length + against.length, source: [...new Set([n[4], ...D.links.filter(l => l[0] === v || l[1] === v).flatMap(l => l[3].split(', ').map(s => (/^PubMed/.test(s) ? s : 'PubMed ' + s)))])].join(', ') + ' (StatPearls).' };
    }
    if (k === 'unit') { const f = FACTS.unit(); if (!f) return null; return { name: 'One muscle fibre', tag: '', lines: ['It pulls when its nerve cell fires, together with a couple of hundred others.'], more: [], all: 0, source: 'Gath and Stålberg, 1981.' }; }
    const D = NETDATA.small && NETDATA.small[k]; if (!D) return null; const i = D.nodes.findIndex(n => n[0] === v); if (i < 0) return null; const Q = D.links.filter(l => l[0] === i || l[1] === i), P = Q.map(l => D.nodes[l[0] === i ? l[1] : l[0]][0]), by = Q.some(l => l[3]) ? [...new Set(Q.map(l => l[3] || 'Menche and others 2015'))] : [];      // (by: where its links are read, if each has its own source)
    const pl = NETMAP.PLAIN[k][v]; return { name: pl && pl[0].toUpperCase() !== v ? `${upper(pl[0])} (${v})` : pl ? pl[0] : v, tag: '', lines: [D.nodes[i][1], P.length ? `Joined to ${nf(P.length)} of the others here.` : 'Joined to none of the others here.'], more: P.slice(0, 12).map(p => [k + ':' + p, p]), all: P.length, source: `Links: ${by.length ? by.join(', ') : 'Menche and others, Science 2015'}. Place: ${D.nodes[i][2]}.` };
  }
  // (what was chosen in one network says nothing in the next)
  const fits = (sel, k) => sel.split(':')[0] === (k === 'cells' ? 'cell' : k === 'routes' || k === 'vienna' ? 'air' : k);
  const chosen = (sel, k) => (sel && fits(sel, k) && node(sel)) || null;
  function words(sel) {
    const k = net(); if (!k) return null; const n = chosen(sel, k); if (n) return { title: n.name, text: n.lines.join(' '), keys: n.keys, fact: n.fact || '', is: '', src: n.source };
    const f = FACTS[k] && FACTS[k](); if (!f) return null; const c = NETMAP.card(k, f, { flu: sel === 'flu', near: TRIP.view.lw < -3.2 }); return { title: c.title, text: c.lines.join(' '), keys: c.keys, dots: c.dots, fact: c.count, is: c.is, src: c.source };
  }
  function more(sel, go) {
    const k = net(); if (!k) return []; const n = chosen(sel, k), R = [];
    if (n) { const all = NETDATA.small[k] && n.all <= 12, L = n.more.slice(0, all ? 12 : 9); if (L.length > 1 && k !== 'body') { if (n.all > L.length) R.push({ words: `${L.length} of the ${nf(n.all)}:` }); R.push({ n: L.some(q => q[1].length > 12) ? 2 : L.length > 9 ? 4 : 3, h: L.length > 9 ? 62 : 74, items: L.map(([s, l]) => ({ id: 'mate:' + s, label: l, act: () => go(s) })) }); } R.push({ items: [{ id: 'mate:all', label: 'The whole network', act: () => go('') }] }); return R; }
    const f = FACTS[k] && FACTS[k](); if (!f) return R;
    if (k === 'routes') R.push({ items: [{ id: 'towers', label: 'Airports as towers', on: sel === 'air:^', act: () => go(sel === 'air:^' ? '' : 'air:^') }] });
    if (k === 'map' && NETSHOW.at.at === 'nose') R.push({ items: [{ id: 'flu', label: 'What the flu holds on to', on: sel === 'flu', act: () => go(sel === 'flu' ? '' : 'flu') }] });
    return R;
  }
  const _i = typeof THREE === 'undefined' ? null : new THREE.Matrix4(), _o = _i && new THREE.Vector3(), _d = _i && new THREE.Vector3();
  function hit(ray) {
    const k = net(); if (k === 'routes') { const w = globe(), i = w ? w.net.pick(ray) : -1; return i >= 0 ? { sel: w.net.next(X.sel, i), at: ray.at(3, new THREE.Vector3()) } : null; } if (k === 'vienna') { const w = globe(), i = w ? w.via.pick(ray) : -1; return i >= 0 ? { sel: 'air:' + w.net.name(i)[0], at: ray.at(3, new THREE.Vector3()) } : null; }
    if (k === 'city') { const w = town(), i = w ? w.pick(ray) : -1; return i >= 0 ? { sel: 'city:' + w.net.names[i], at: ray.at(3, new THREE.Vector3()) } : null; }
    const s = k && setOf(k); if (!s) return null; if (s.plateOf) { const i = NETSAY.hit(ray), sel = i >= 0 ? s.plateOf(i) : ''; if (sel) return { sel, at: ray.at(3, new THREE.Vector3()) }; } if (s.hit) return s.hit(ray); if (!s.pos) return null; const g = s.th.parent; g.updateWorldMatrix(true, false); _i.copy(g.matrixWorld).invert(); _o.copy(ray.origin).applyMatrix4(_i); _d.copy(ray.direction).transformDirection(_i);
    const P = s.seen ? s.seen() : s.pos, i = NETMAP.pick([_o.x, _o.y, _o.z], [_d.x, _d.y, _d.z], P, P.length / 3, s.near || .014, s.shown, s.balls); if (i < 0) return null;
    return { sel: k === 'map' ? 'map:' + NETPROT.name(i) : k === 'cells' ? 'cell:' + i : s.nameOf(i), at: new THREE.Vector3(P[3 * i], P[3 * i + 1], P[3 * i + 2]).applyMatrix4(g.matrixWorld) };
  }
  const name = sel => { const n = sel && node(sel); return n ? [n.name, n.all ? `: joined to ${nf(n.all)}` : ''] : null; };
  return { net, words, more, hit, name, node, facts: k => FACTS[k] && FACTS[k]() };
})();
