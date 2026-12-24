// ---------------------------------------------------------- story packages --
// A story in a folder of its own, packages/<key>/ (tools/packages/SPEC.md, docs/agents/packages.md): story.json, main.js
// (the same HOST.register contract as stories/<key>.js) and its files, listed in packages/index.json by
// tools/packages/scan.mjs. The index is read at start (the boot waits for it a moment at most: HOST.packages.ready) and
// again with the list of stories (HOST.live); a missing or bad file means no packages, quietly. Each package becomes an
// entry of HOST.list after the app's own (list: 'stories'), one of the Experiments screen (list: 'experiments', v188:
// HOST.menu; with earlier: true too, v404, its card is on the set Earlier experiments behind it) or a hidden one (list: 'hidden': its address, HOST.go, and the Stories screen in developer mode), with pkg,
// base, fp and iconUrl; HOST.meta finds both. One written for a newer Story
// API (api above HOST.storyApi) or a newer shell (needs) is never loaded: its card says so. The index's order (written
// by the scan from each story.json's order, v274; every one of the app's stories) sorts HOST.list, so a story keeps its
// card's place when it moves; the packages it names are the app's own (app: true; icon names its stations' miniature,
// intro marks an introduction, as in stories/list.js)
HOST.storyApi = 1;
HOST.packages = (function () {
  const P = { all: [], reading: null, ran: {}, read: false, order: [] };
  const KEY = /^[a-z][a-z0-9-]{1,30}$/, HEX = /^[0-9a-f]{16}$/, COL = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  const str = (v, d) => (typeof v === 'string' && v.trim() ? v.slice(0, 600) : d);
  const appKey = k => (self.STORY_LIST || []).concat(self.STORY_EXTRA || []).some(m => m && m.key === k);
  // an index entry as a list entry (the fields of stories/list.js, defaults from title and kick), or null when it is not one
  function entry(o) {
    if (!o || typeof o !== 'object' || !KEY.test(o.key) || appKey(o.key) || !HEX.test(o.fp) || !Number.isInteger(o.api) || !str(o.title)) return null;
    const files = o.files && typeof o.files === 'object' && !Array.isArray(o.files) ? o.files : {};
    if (!HEX.test(files['main.js'] || '')) return null;
    const title = str(o.title), kick = str(o.kick, 'Story package'), me = HOST.shell;
    const old = o.api > HOST.storyApi || (Number.isInteger(o.needs) && !!me.id && o.needs > me.n) || (o.engine !== undefined && !(Number.isInteger(o.engine) && o.engine >= 1));
    const m = { key: o.key, kick, title, col: COL.test(o.col) ? o.col : '#8fd3ff', desc: str(o.desc, ''),
      page: str(o.page, title + ': ' + kick), brand: str(o.brand, title), sub: str(o.sub, kick), aria: str(o.aria, 'Interactive 3D story: ' + title),
      thing: str(o.thing, 'scene'), loading: str(o.loading, 'Loading ' + title), len: old ? 'Needs a newer version of the app' : str(o.len, ''),
      pkg: true, base: 'packages/' + o.key + '/', fp: o.fp, api: o.api, list: o.list === 'hidden' || o.list === 'experiments' ? o.list : 'stories', files };
    if (o.life === true) m.life = true;
    if (o.earlier === true && m.list === 'experiments') m.earlier = true;
    if (o.intro === true) m.intro = true;
    if (typeof o.icon === 'string' && /^[a-z][a-z0-9-]*\.[a-z0-9-]+$/.test(o.icon)) m.icon = o.icon;
    if (typeof o.minis === 'string' && /^[a-z0-9][a-z0-9_-]*\.js$/.test(o.minis) && HEX.test(files[o.minis] || '')) m.minis = o.minis;   // (its miniatures: HOST.lowpoly)
    if (P.order.includes(o.key)) m.app = true;
    if (Number.isInteger(o.needs)) m.needs = o.needs;
    if (Number.isInteger(o.engine) && o.engine >= 1) m.engine = o.engine;   // (v276: put together when it opens, HOST.loadLate; another engine value is refused above)
    if (o.aside === true) m.aside = true;   // (its program compiled aside: HOST.loadAside)
    if (old) m.refused = true;
    if (typeof o.version === 'string') m.version = o.version.slice(0, 60);
    if (typeof o.authors === 'string') m.authors = o.authors.slice(0, 300);
    if (HEX.test(files['icon.png'] || '')) m.iconUrl = m.base + 'icon.png?v=' + files['icon.png'];
    return m;
  }
  // the app's own entries and the listed packages (HOST.live's take keeps them in step with stories/list.js)
  const listed = () => P.all.filter(m => m.list === 'stories');
  // a list in the index's order (stable: a key it does not name keeps its place among the others, after those it names)
  const sort = list => {
    if (!P.order.length) return list;
    const r = (m, i) => { const j = P.order.indexOf(m.key); return j >= 0 ? j : P.order.length + i; };
    return list.map((m, i) => [r(m, i), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  function merge() {
    const next = sort(HOST.list.filter(s => !s.pkg).concat(listed()));
    // (the story on show keeps its card, as HOST.live keeps a story's)
    const cur = HOST.list.find(s => s.pkg && s.key === HOST.curKey);
    if (cur && !next.some(s => s.key === cur.key)) next.push(cur);
    if (JSON.stringify(next) === JSON.stringify(HOST.list)) return false;
    HOST.list.splice(0, HOST.list.length, ...next);
    HOST.listRev++;
    return true;
  }
  // read packages/index.json (again): true when the list changed. A package already run here whose fingerprint changed
  // is taken as a story whose file changed (HOST.live: on show, swapped at a quiet moment; else fetched fresh next time)
  function read() {
    if (P.reading) return P.reading;
    if (location.protocol === 'file:') return Promise.resolve(false);
    return (P.reading = (async () => {
      let j = null;
      try { const r = await fetch('packages/index.json', { cache: 'no-store' }); if (r.ok) j = await r.json(); } catch (e) { /* no packages here */ }
      P.reading = null;
      // (an index that could not be read, offline or a failed fetch, leaves the list as last read: never emptied, v240 review)
      P.fail = !(j && typeof j === 'object' && Array.isArray(j.packages));
      if (P.fail && P.read) return false;
      const was = P.all, all = [], reread = P.read;
      if (j && typeof j === 'object' && Array.isArray(j.order)) P.order = j.order.filter(k => typeof k === 'string' && KEY.test(k));
      if (j && typeof j === 'object' && Array.isArray(j.packages)) for (const o of j.packages) { const m = entry(o); if (m && !all.some(x => x.key === m.key)) all.push(m); }
      // (a package on show that left the index keeps its entry until another story starts)
      const cur = was.find(m => m.key === HOST.curKey);
      if (cur && !all.some(m => m.key === cur.key)) all.push(cur);
      // (MR2 row 2: why a package failed to start stays on its entry read again, until it starts: startFailed, HOST.run)
      for (const m of all) { const o = was.find(x => x.key === m.key); if (o && o.failed && o !== m) m.failed = o.failed; }
      P.all = all; P.read = true;
      for (const m of all) if (P.ran[m.key] && P.ran[m.key] !== m.fp && HOST.live && HOST.live.changed) HOST.live.changed(m.key);
      const changed = merge() || JSON.stringify(was) !== JSON.stringify(all);
      if (changed && HOST.cards) { HOST.cards(); HOST.chrome(HOST.picking); }
      // (a package changed since this page read the index: all stories taken here, its new files too, else its new main.js;
      // at the first read only when a story's main.js or miniatures changed since this device last read the index (a
      // package published with no new release, which no worker install takes, v220 review): only what changed is fetched)
      if (changed && reread && HOST.offline) HOST.offline.again();
      if (!reread && j && HOST.offline) {
        const sig = all.filter(m => m.list !== 'hidden').map(m => m.key + ' ' + m.fp + ' ' + (m.minis ? m.files[m.minis] : '')).join('\n');
        const had = HOST.settings.raw('pkgMains');   // (storage blocked: nothing asked)
        HOST.settings.put('pkgMains', sig);
        if (had && had !== sig) HOST.offline.again();
      }
      return changed;
    })());
  }
  const first = read();
  return {
    read,
    // the boot: the first read, or ms at most (a slow or missing file must not hold the start; it is merged when it comes)
    ready: ms => Promise.race([first.catch(() => false), new Promise(r => setTimeout(r, ms))]),
    get: key => P.all.find(m => m.key === key),
    // (the last read of the index came and was whole; false before the first read or after a failed one)
    ok: () => !!P.read && !P.fail,
    all: () => P.all.slice(), hidden: () => P.all.filter(m => m.list === 'hidden'), listed, sort,
    // (the Experiments screen's: list "experiments", in the index's order, v188; HOST.menu)
    experiments: () => sort(P.all.filter(m => m.list === 'experiments')),
    // the fingerprint of the package as last run here (set by HOST.load)
    ran(key, fp) { if (fp !== undefined) P.ran[key] = fp; return P.ran[key]; },
    state: () => P,   // (for tests)
  };
})();
