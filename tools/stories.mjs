// Where each of the app's stories is (docs/packages-migration.md, G2): the one way the tests and tools find a story's
// file, its sources, its build and its narrations, whether it is still a file of stories/ (stories/list.js) or has moved
// into a story package (packages/<key>/, its story.json's order naming its place). A story that moves stays in every check.
//   import { stories } from './stories.mjs';
//   const S = stories(root);   // root: the app's folder (default: this file's parent's parent)
//   S.list    the stories in the Stories screen's order (the packages whose story.json has an order, by it, ties by key,
//             an introduction last, as tools/packages/scan.mjs orders the index; an old tree's packages/order.json when
//             no story.json has one; then stories/list.js's): { key, pkg, file, src, build, narrations, narration(lang), meta }
//   S.extra   the pages that are not stories (STORY_EXTRA: the studio; the design room until v217, parked), the same shape
//   S.all     both; S.get(key) one of them (or a package of anyone's, by its folder), or null
//   S.keys    S.list's keys; S.order: that order's keys (empty when there is none)
//   S.listed  every story on a set of cards (the second modularity review, row 5), as the page's own HOST.stories() gives
//             them, in its order, less those it refuses: HOST.list (stories/list.js's entries and the packages of the
//             Stories screen, list "stories" or none), then the Experiments set's (list "experiments"), each sorted by the
//             index's order, a key it does not name after those it names; never a hidden one (list: "hidden", on no set of
//             cards: new.mjs writes that) nor one the page refuses (a newer Story API or a newer shell than this tree's
//             page). Read from packages/index.json, the page's own list (an old tree without one: the folders, as the scan
//             would list them). S.listedKeys its keys. The tests that take every story (the smoke test's per-story
//             steps, the room test's per-story part) and the bench's plans (others) read these, so a new story is in
//             them once it is on a set of cards, without a word in any test; tools/bench/test.mjs holds them equal to
//             the bench page's own list on a real page
// file: the story's file (stories/<key>.js or packages/<key>/main.js: built from src/, every story since December 2026), relative to root;
// src: its sources' folder (tools/<key> or packages/<key>/src; null for a story without sources (none since December 2026; before, a hand-written one), whose src/ held only its
// miniatures' sources); build: its build script or
// null; narrations: its recordings that are there (the first language first); narration(lang): where its recording in
// that language is or would go (audio/narration[-<key>][-<lang>].mp3, or packages/<key>/audio/narration[-<lang>].mp3).
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return null; } };

export function stories(root = HERE) {
  const at = (...p) => path.join(root, ...p), has = (...p) => fs.existsSync(at(...p));
  const ctx = { self: {} };
  try { vm.runInNewContext(fs.readFileSync(at('stories', 'list.js'), 'utf8'), ctx, { filename: 'stories/list.js' }); } catch (e) { /* none */ }
  const L = Array.isArray(ctx.self.STORY_LIST) ? ctx.self.STORY_LIST : [], X = Array.isArray(ctx.self.STORY_EXTRA) ? ctx.self.STORY_EXTRA : [];
  const pkgMeta = k => json(at('packages', k, 'story.json'));
  // (the order: each story.json's own since 4 December 2026; before, packages/order.json, read for an old tree)
  const placed = (has('packages') ? fs.readdirSync(at('packages')).sort() : []).map(k => [k, pkgMeta(k)]).filter(([, m]) => m && Number.isInteger(m.order) && m.list !== 'hidden');
  const oj = placed.length ? null : json(at('packages', 'order.json'));
  const order = placed.length ? placed.sort(([a, x], [b, y]) => (!!x.intro - !!y.intro) || x.order - y.order || (a < b ? -1 : 1)).map(([k]) => k)
    : oj && Array.isArray(oj.order) ? oj.order.filter(k => typeof k === 'string') : [];
  // (the branches for a story that is not a package, `stories/<key>.js` and the old `audio/` narrations, stay for old trees:
  // tools/update.mjs reads an old commit's tree through this file; no story in today's tree takes them)
  function one(key, meta, pkg) {
    const file = pkg ? `packages/${key}/main.js` : `stories/${key}.js`;
    const src = pkg ? (has('packages', key, 'src', 'build.mjs') ? `packages/${key}/src` : null) : (has('tools', key, 'build.mjs') ? `tools/${key}` : null);
    const build = src && has(src, 'build.mjs') ? `${src}/build.mjs` : null;
    const narration = lang => (pkg ? `packages/${key}/audio/narration${lang ? '-' + lang : ''}.mp3`
      : key === 'airports' && !lang ? 'audio/narration.mp3' : `audio/narration-${key}${lang ? '-' + lang : ''}.mp3`);
    // (the first language's file, then the others: narration-<lang>.mp3 beside it)
    const dir = pkg ? `packages/${key}/audio` : 'audio';
    const first = narration(), re = pkg ? /^narration(-[a-z]+)?\.mp3$/ : new RegExp(`^narration-${key}(-[a-z]+)?\\.mp3$`);
    const others = has(dir) ? fs.readdirSync(at(dir)).filter(f => re.test(f) && `${dir}/${f}` !== first).sort().map(f => `${dir}/${f}`) : [];
    const narrations = (has(first) ? [first] : []).concat(others);
    return { key, pkg, file, src, build, narrations, narration, meta: meta || {} };
  }
  const list = [], seen = new Set();
  const add = (k, m, pkg) => { if (!seen.has(k)) { seen.add(k); list.push(one(k, m, pkg)); } };
  const inList = k => L.find(m => m && m.key === k);
  // the order first (every story, moved or not), then any listed story it leaves out, in stories/list.js's order
  for (const k of order) { if (inList(k)) add(k, inList(k), false); else if (has('packages', k, 'story.json')) add(k, pkgMeta(k), true); }
  for (const m of L) if (m && m.key) add(m.key, m, false);
  const extra = X.filter(m => m && m.key).map(m => one(m.key, m, false));
  const all = list.concat(extra);
  // (every story on a set of cards, by the page's rule: tools/shell/index/10-story-packages.js (entry, listed, sort, merge,
  // experiments) and 14-starting-and-swapping-stories.js (HOST.stories); the smoke test's STORY_KEYS and the bench page's
  // storyKeys() are that list less the refused. The packages as the page reads them: the index's entries in its order,
  // each one the page would take (its key, not a key of stories/list.js, its Story API a whole number, a title, main.js);
  // refused as the page refuses: a newer Story API than the page's, a newer shell than its (needs), an engine not a
  // whole number from 1)
  const KEY = /^[a-z][a-z0-9-]{1,30}$/, page = (() => { try { return fs.readFileSync(at('index.html'), 'utf8'); } catch (e) { return ''; } })();
  const api = +((page.match(/HOST\.storyApi = (\d+)/) || [])[1] || 1), shell = page.match(/\bshell: \{ n: (\d+), id: '([0-9a-f]+)'/);
  const ix = json(at('packages', 'index.json'));
  const pks = ix && Array.isArray(ix.packages) ? ix.packages
    : (has('packages') ? fs.readdirSync(at('packages')).sort() : []).filter(k => has('packages', k, 'main.js')).map(k => pkgMeta(k)).filter(m => m && typeof m === 'object')
      .sort((a, b) => (order.includes(a.key) ? order.indexOf(a.key) : order.length) - (order.includes(b.key) ? order.indexOf(b.key) : order.length) || (a.key < b.key ? -1 : 1));
  const ixOrder = ix && Array.isArray(ix.order) ? ix.order.filter(k => typeof k === 'string' && KEY.test(k)) : ix ? [] : order;
  const takes = o => o && typeof o === 'object' && KEY.test(o.key) && !L.concat(X).some(m => m && m.key === o.key) && Number.isInteger(o.api) && typeof o.title === 'string' && !!o.title.trim()
    && (!ix || (o.files && typeof o.files === 'object' && /^[0-9a-f]{16}$/.test(o.files['main.js'] || '') && /^[0-9a-f]{16}$/.test(o.fp || '')));
  const refused = o => o.api > api || (Number.isInteger(o.needs) && !!shell && o.needs > +shell[1]) || (o.engine !== undefined && !(Number.isInteger(o.engine) && o.engine >= 1));
  const P = [];
  for (const o of pks) if (takes(o) && !P.some(m => m.key === o.key)) P.push(o);
  const sortP = arr => (ixOrder.length ? arr.map((m, i) => [ixOrder.includes(m.key) ? ixOrder.indexOf(m.key) : ixOrder.length + i, m]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : arr);
  const kind = o => (o.list === 'hidden' || o.list === 'experiments' ? o.list : 'stories');
  const shown = sortP(L.filter(m => m && m.key).map(m => ({ key: m.key, own: m })).concat(P.filter(o => kind(o) === 'stories')));
  const exps = sortP(P.filter(o => kind(o) === 'experiments')).filter(o => !shown.some(m => m.key === o.key));
  const listed = shown.concat(exps).filter(o => o.own || !refused(o)).map(o => (o.own ? one(o.key, o.own, false) : one(o.key, pkgMeta(o.key) || o, true)));
  return {
    list, extra, all, order, keys: list.map(s => s.key), listed, listedKeys: listed.map(s => s.key),
    get: key => all.find(s => s.key === key) || (has('packages', key, 'story.json') ? one(key, pkgMeta(key), true) : null),
  };
}
