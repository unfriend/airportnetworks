// EXPO: the story's data in one place (src/SPEC.md, section 3): the numbers it quotes (facts.js, generated), its colours, the places where two chapters meet, and what the
// data files hold, decoded once when first asked for (data/subs.bin, genes.bin, web.bin through MODELS; data/more/*.bin only in explore mode). The app computes nothing
// scientific: every number is looked up here.
const EXPO = (() => {
  const F = typeof EXPO_FACTS !== 'undefined' ? EXPO_FACTS : require('./facts.js'), once = f => { let v; return () => (v === undefined ? (v = f()) : v); }, A = (f, k) => MODELS.arr(f, k), lines = u => new TextDecoder().decode(u).split('\n');
  // the things we follow keep one colour all through the story; threads are gold, dew is the light of a grey morning
  const colours = { thread: '#f2c271', dew: '#dcebf5', bap: '#ff8a3c', caffeine: '#8fd3ff', limonene: '#ffe066', pill: '#f4f1ea', des: '#ff7f9f', zea: '#b79bff', ozone: '#79d2ff', asthma: '#ff9d7a', endrin: '#c3e35a', heparin: '#5fd6c2', ee: '#ff9ec4', dye: '#ffc45c', clobazam: '#9aa8ff', blood: '#c23a34', dna: '#e9c48f' };
  // a chemical family's colour (by its number in fams), a group's (by its number in groups; the rest: grey)
  // (the groups' colours are the authors', but for the three the story lights: two of theirs are greys)
  const SPOKEN = { 2: '#ffa63d', 8: '#ff6488', 15: '#52e0cf' };
  const FAM2 = ['#6fc3ee', '#5f8fd0', '#ff8a3c', '#b9bcc4', '#f0b357', '#f7d98c', '#d9745a', '#c14f52', '#f3e3c8', '#b9627d', '#8d9a6b', '#7a6bb0'];
  // names as the databases have them, in one spelling: a plain word begins with a capital (never a prefix: p-cresol, beta-carotene); shouted illnesses are said quietly, two names tied by a hyphen keep their capitals (Kenny-Caffey)
  const ring = s => s.replace(/([a-z])\(([a-l](?:,[a-z\d]+)*)\)(?=[a-z]{4})/g, '$1[$2]'), tidy = s => { s = ring(s); return /^[a-z]{4,}(?![a-z]*-)/.test(s) ? s[0].toUpperCase() + s.slice(1) : s; };   // (benzo[a]pyrene: chemists write the fused side in square brackets)
  const calm = L => { const small = new Set(); L.forEach(s => { if (/[a-z]/.test(s)) (s.match(/[A-Za-z]+/g) || []).forEach((w, i) => { if (i && w === w.toLowerCase()) small.add(w); }); });
    const say = (w, own) => { const l = w.toLowerCase(); return w.length < 2 || /^[IVX]+[A-D]?$/.test(w) || (w.length < 4 && !small.has(l)) ? w : own && !/^(LIKE|RELATED|TYPE|ASSOCIATED|LINKED)$/.test(w) ? w[0] + l.slice(1) : l; };
    return L.map(s => { s = s.replace(/ \((disorder|finding)\)$/i, ''); if (!/[A-Z]{5}/.test(s) || /[a-z]{2}/.test(s)) return tidy(s);
      const t = s.replace(/[A-Z]+(-[A-Z]+)*/g, c => { const ws = c.split('-'), own = ws.length > 1 && ws[0].length > 3 && !small.has(ws[0].toLowerCase()); return ws.map(w => say(w, own)).join('-'); }); return t[0].toUpperCase() + t.slice(1); }); };
  // shown by the name used here (the voice's own: paracetamol, oestradiol); looked up by the database's, and found by either
  const HERE = { Acetaminophen: 'Paracetamol', Estradiol: 'Oestradiol', Estrone: 'Oestrone', Estriol: 'Oestriol', 'Ethinyl Estradiol': 'Ethinylestradiol', Epinephrine: 'Adrenaline', Norepinephrine: 'Noradrenaline', Albuterol: 'Salbutamol', Aluminum: 'Aluminium' };
  // substances (data/subs.bin): each by its number, 0 to N - 1; the first NN are in the network
  const subs = once(() => {
    const M = MODELS.meta('subs'), g = k => A('subs', k), own = lines(g('label')).map(tidy), low = own.map(s => s.toLowerCase()), label = own.map(s => HERE[s] || s), here = label.map(s => s.toLowerCase()), net = g('net');
    return { N: M.N, NN: M.NN, label, net, at: i => [net[3 * i] / 32767, net[3 * i + 1] / 32767, net[3 * i + 2] / 32767], fam: g('fam'), cls: g('cls'), comm: g('comm'), mid: g('mid'), fine: g('fine'), pat: g('pat'), haz: g('haz'), ngenes: g('ngenes'), nppi: g('nppi'), maxdeg: g('maxdeg'), deg: g('deg'), near: g('near'), close: g('close'), links: g('links'), lw: g('lw'),
      // the substance of this name, whatever its capitals: a name that is not there is a fault of ours, said at once
      called(name) { const i = low.indexOf(name.toLowerCase()); if (i < 0) throw Error('no substance is called ' + name); return i; },
      // the substances nearest to i in the net, by its strongest threads: [which, how strong 0 to 1]
      partners(i, n = 12) { const L = this.links, w = this.lw, o = []; for (let k = 0; k < L.length && o.length < n; k += 2) if (L[k] === i || L[k + 1] === i) o.push([L[k] === i ? L[k + 1] : L[k], w[k / 2] / 255]); return o; },
      // substances whose name holds q, the best studied first
      find(q, n = 20) { q = ring(String(q || '').trim().toLowerCase()); if (!q) return []; const full = more.names, o = []; for (let i = 0; i < M.N; i++) if (low[i].includes(q) || here[i].includes(q) || (full && full[i].toLowerCase().includes(q))) o.push(i); const r = i => (low[i] === q || here[i] === q ? 0 : low[i].startsWith(q) || here[i].startsWith(q) ? 1 : 2), N = this.ngenes; return o.sort((a, b) => r(a) - r(b) || N[b] - N[a] || a - b).slice(0, n); } };
  });
  // genes (data/genes.bin): where each lies, and which substances touch it
  const genes = once(() => {
    const M = MODELS.meta('genes'), g = k => A('genes', k), sym = lines(g('sym')), off = g('off'), gene = g('gene'), ix = new Map(sym.map((s, i) => [s, i]));
    return { G: M.G, sym, chr: g('chr'), pos: g('pos'), nsub: g('nsub'), g2p: g('g2p'), names: M.chr, len: M.len, cen: M.cen, ix, of: s => gene.subarray(off[s], off[s + 1]),   // (the genes substance s touches)
      touching(k) { const o = []; for (let s = 0; s + 1 < off.length; s++) for (let j = off[s]; j < off[s + 1]; j++) if (gene[j] === k) { o.push(s); break; } return o; } };   // (the substances that touch gene k)
  });
  // the web of proteins (data/web.bin), the best connected first; where each hangs: turn of the spiral, angle (0 to 65535, a whole turn)
  const web = once(() => { const M = MODELS.meta('web'), g = k => A('web', k), sym = lines(g('sym')); return { P: M.P, web: M.web, first: M.first, hub: M.hub, lone: M.lone, sym, ix: new Map(sym.map((s, i) => [s, i])), deg: g('deg'), turn: g('turn'), ang: g('ang'), links: g('links'), stepHub: g('stepHub'), stepLone: g('stepLone'), pat: k => g('pat').subarray(M.patOff[k], M.patOff[k + 1]), patSub: M.patSub, asthma: g('asthma'), ozone: g('ozone'), pathN: g('pathN'), path: g('path'), harm: g('harm') }; });
  // explore mode's own (data/more/): asked for when a pane first needs them; null until they are there
  const more = { names: null, dis: null, ask() {
    if (!this.names && MODELS.prep('more/names')) this.names = lines(A('more/names', 'full')).map(tidy);
    if (!this.dis && MODELS.prep('more/dis')) { const g = k => A('more/dis', k), name = calm(lines(g('name'))), off = g('off'), gene = g('gene'), cs = g('cs'), cd = g('cd'), cz = g('cz'), cc = g('cc'), low = name.map(s => s.toLowerCase()), near = g('near'), by = (key, v, n) => { const o = []; for (let j = 0; j < key.length; j++) if (key[j] === v) o.push({ s: cs[j], d: cd[j], z: cz[j] / 100, cit: cc[j] }); return o.sort((a, b) => a.z - b.z).slice(0, n); };
      this.dis = { D: name.length, name, near, genes: d => gene.subarray(off[d], off[d + 1]), ofSub: (s, n = 12) => by(cs, s, n), ofDis: (d, n = 12) => by(cd, d, n), pair: (s, d) => { for (let j = 0; j < cs.length; j++) if (cs[j] === s && cd[j] === d) return { z: cz[j] / 100, cit: cc[j] }; return null; }, find: (q, n = 12) => { q = String(q || '').trim().toLowerCase(); if (!q) return []; const o = []; for (let d = 0; d < name.length; d++) if (low[d].includes(q)) o.push(d); return o.sort((a, b) => (low[a] === q ? 0 : low[a].startsWith(q) ? 1 : 2) - (low[b] === q ? 0 : low[b].startsWith(q) ? 1 : 2) || near[b] - near[a]).slice(0, n); } }; }
    return !!(this.names && this.dis);
  } };
  // where two chapters meet: the same thing in the same place, the same size and colour in both sets (src/SPEC.md, section 5). A place: x, y, z in either set's frame; r: half its size
  const join = {
    three: { limonene: { at: [-.52, .10, .10], r: .17 }, bap: { at: [0, .24, .18], r: .21 }, caffeine: { at: [.52, .06, .10], r: .17 }, view: [0, 6, 2.6, 0, .1, 0] },   // table -> hall
    bap: { at: [0, 0, 0], r: .30, view: [18, 14, 2.3, 0, 0, 0] },         // hall -> entry: the molecule from the toast, alone in the middle
    gene: { at: [0, 0, 0], view: [0, 6, 1.7, 0, 0, 0] },                  // entry -> genome: the gene that was switched on, a point of light on a thread that runs up and down
    pair: { des: { at: [-.55, .30, .25], r: .20 }, zea: { at: [.55, .30, .25], r: .20 }, view: [0, 8, 2.7, 0, .05, 0] },   // genome -> pair -> hall
    four: { heparin: { at: [-.66, .52, .2], r: .24 }, ee: { at: [-.2, .62, .2], r: .17 }, dye: { at: [.24, .62, .2], r: .18 }, clobazam: { at: [.64, .52, .2], r: .15 }, view: [0, 5, 2.6, 0, .16, 0] },   // hall -> clot
    drop: { at: [0, .06, .1], r: .05, view: [0, 4, 2.2, 0, .06, 0] },     // clot -> web: one round drop on a thread
    ozone: { at: [0, .05, .55], r: .13, view: [0, 6, 2.6, 0, 0, 0] },     // web -> airway
    sun: { at: [-.75, .62, -.35], view: [0, 10, 3.2, 0, .1, 0] },         // airway -> europe -> table: light low from the left, the sun just over the hills in the table's window
  };
  return { facts: F.facts, ids: F.ids, fams: F.fams.map((f, i) => Object.assign({}, f, { col: FAM2[i] })), groups: F.groups.map((g, i) => (SPOKEN[i] ? Object.assign({}, g, { col: SPOKEN[i] }) : g)), clot: F.clot, countries: F.countries, endrin: F.endrin, shared: F.shared, sharedIx: F.sharedIx, colours, pats: ['#ff8a5c', '#ffd166', '#7fd0c0', '#8f9ac4'], subs, genes, web, more, join, lines };
})();
if (typeof module !== 'undefined') module.exports = { EXPO };
