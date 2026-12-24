// ================================================================ EXPLORE ==
const about_ = k => T('scene.' + k + '.about', num({ hall: FACTS.N, web: FACTS.P, europe: FACTS.countries }[k] || 0));
const SCENES = [
  ['table', T('scene.table'), about_('table')],
  ['hall', T('scene.hall'), about_('hall')],
  ['entry', T('scene.entry'), about_('entry')],
  ['genome', T('scene.genome'), about_('genome')],
  ['pair', T('scene.pair'), about_('pair')],
  ['clot', T('scene.clot'), about_('clot')],
  ['web', T('scene.web'), about_('web')],
  ['airway', T('scene.airway'), about_('airway')],
  ['europe', T('scene.europe'), about_('europe')],
];
const TABS = [['scenes', T('tab.scenes')], ['subs', T('tab.subs')]];
const SB = () => EXPO.subs(), isSub = i => Number.isInteger(i) && i >= 0 && i < FACTS.N;
const XDEF = { sub: { first: -1, kind: 'int', ok: v => v >= -1 && v < FACTS.N, set: i => pickSub(i, false) } };
const COLLAB_V = 1;
const PX = { miss: '' };
const QUICK = ['bap', 'caffeine', 'limonene', 'pill', 'ozone', 'endrin', 'heparin'];
const subName = i => SB().label[i], subLine = i => EXPO.fams[SB().fam[i]].name;
const PANES = {
  scenes: () => sceneRows(),
  subs: () => {
    const i = X.sub, rows = [{ search: T('x.s.search', num(FACTS.N)), label: T('x.s.search', num(FACTS.N)) }];
    if (i < 0) return rows.concat({ sub: PX.miss ? T('x.s.miss', PX.miss) : T('x.s.empty'), lines: 3, gap: 14 }, { chips: QUICK.map(k => ({ id: 'q:' + k, label: subName(EXPO.ids[k]), act: () => pickSub(EXPO.ids[k]) })), px: 23, h: 50 }, { note: T('x.note'), room: 40, lines: 3 });
    const S = SB(), g = S.comm[i]; rows.push({ title: subName(i), px: 32, lh: 40 }, { sub: subLine(i), lines: 2 }, { stats: [[T('x.s.genes'), num(S.ngenes[i])], [T('x.s.links'), num(S.deg[i])], [T('x.s.ill'), num(S.near[i])]] });
    if (g < 20) rows.push({ head: T('x.s.group') }, { sub: EXPO.groups[g].label, lines: 2 });
    rows.push({ chips: [{ id: 'sclear', label: T('x.clear'), act: () => pickSub(-1) }], px: 24, h: 52 }, { note: T('x.note'), room: 40, lines: 3 }); return rows;
  },
};
//#use @explore-std -STEP
//#use statsHtml~2 listHtml itemAttrs searchBox attachSuggest
const STEP = new Set(['hall_close']);
// ---------------------------------------------------------------- search --
const matches = (q, limit = 8) => SB().find(q, limit);
const searchItem = i => [subName(i), T('x.s.line', num(SB().ngenes[i]), subLine(i)), ''];
const SEARCH_KEY = '/';
function searchPick(i, text) { if (i === null || i === undefined) { const m = matches(text, 1); i = m.length ? m[0] : -1; if (i < 0) { pickSub(-1, false); PX.miss = String(text); renderAll(); return; } } pickSub(i); }
// --------------------------------------------------------------- actions --
function pickSub(i, ui = true) { X.sub = isSub(i) ? i : -1; PX.miss = ''; if (ui && X.sub >= 0) sfxAct('pick', X.scene, null); renderAll(); }
// the story shows none of what was picked: it is put away while the story runs and comes back with explore mode (e7_app.js, every frame)
let lit = null;
function showPicked() { const on = APP.mode === 'explore'; if (on === lit) return; lit = on; }
