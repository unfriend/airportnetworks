// The meme set's tag links and the measurement of a rule against tags that are usernames (tools/nets/SPEC.md, "The meme
// set"). Each tag weighs its rarity, idf = ln(n / the items carrying it); two items' score is the cosine of their tag sets
// so weighed (every tag in the length, only tags on at least minDf items in the overlap); each item keeps its k strongest
// at min or more, and a pair kept from either side is one link at the higher score.
//   import { tagLinks, userTagRules } from './tags.mjs';

// T: one array of tags an item (empty for none); o: { k: 5, min: 0.15, minDf: 2, drop (a Set of tags left out) } ->
// { links: Map 'i j' (i < j) -> score, best (each item's kept [score, j] pairs), df (Map tag -> items), idf, n, linked,
//   median, most, none (items with no tag shared by another) }
export function tagLinks(T, o = {}) {
  const K = o.k || 5, TH = o.min == null ? 0.15 : o.min, MD = o.minDf || 2, drop = o.drop || null, n = T.length;
  const S = T.map(ts => [...new Set((ts || []).filter(t => !(drop && drop.has(t))))].sort());
  const df = new Map();
  for (const ts of S) for (const t of ts) df.set(t, (df.get(t) || 0) + 1);
  const idf = new Map();
  for (const [t, c] of df) idf.set(t, Math.log(n / c));
  const post = new Map();
  S.forEach((ts, i) => { for (const t of ts) if (df.get(t) >= MD) { let p = post.get(t); if (!p) post.set(t, p = []); p.push(i); } });
  const norm = S.map(ts => Math.sqrt(ts.reduce((a, t) => a + idf.get(t) ** 2, 0)) || 1);
  const links = new Map(), best = new Array(n);
  let none = 0;
  const acc = new Float64Array(n), mark = new Uint8Array(n), touched = [];
  for (let i = 0; i < n; i++) {
    for (const t of S[i]) {
      if (df.get(t) < MD) continue;
      const w = idf.get(t) ** 2;
      for (const j of post.get(t)) if (j !== i) { if (!mark[j]) { mark[j] = 1; touched.push(j); } acc[j] += w; }
    }
    // (the k largest by score, ties to the larger index, as Python's heapq.nlargest over (score, j) gives them)
    const cand = [];
    for (const j of touched) { cand.push([acc[j] / (norm[i] * norm[j]), j]); acc[j] = 0; mark[j] = 0; }
    touched.length = 0;
    cand.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const top = cand.slice(0, K).filter(c => c[0] >= TH);
    best[i] = top;
    if (!top.length) none++;
    for (const [s, j] of top) { const key = i < j ? i + ' ' + j : j + ' ' + i, v = links.get(key); if (v === undefined || s > v) links.set(key, s); }
  }
  const deg = new Map();
  for (const key of links.keys()) for (const x of key.split(' ')) deg.set(x, (deg.get(x) || 0) + 1);
  const dv = [...deg.values()].sort((a, b) => a - b);
  return { links, best, df, idf, n, none, linked: deg.size, median: dv.length ? dv[dv.length >> 1] : 0, most: dv.length ? dv[dv.length - 1] : 0, S };
}

// the tags two items share, rarest first (a tag link's note)
export const shared = (R, i, j, k = 3) => R.S[i].filter(t => R.S[j].includes(t) && R.df.get(t) >= 2).sort((a, b) => R.idf.get(b) - R.idf.get(a)).slice(0, k);

// the rules against username tags, measured (none applied here). shape: a single word with a letter and a digit that is no
// entry's name (cotter548, j0aco777, but also covid-19, tf2, e3, 80s); users: a tag that is a user's address on the pages
// (/users/<slug>: authors, editors, commenters), as it is or with its dashes as spaces, and no entry's name (KYM's "--N"
// endings are kept: james--11 is no tag james); lonely: a shape tag (no decade: 80s, 1990s) on 2 or more items of which at
// least 80 % of the pairs share no other tag (a name put on unrelated entries: mijuzz7, humanity.gone24). A tag on one item
// makes no link at all; it only lengthens that item's tag set. -> { shape, users, lonely } each { tags (Set), distinct,
// often (on 2 or more items), uses, examples }
export function userTagRules(T, users, names) {
  const df = new Map(), items = new Map();
  T.forEach((ts, i) => { for (const t of new Set(ts || [])) { df.set(t, (df.get(t) || 0) + 1); } });
  const shapeRe = /^(?=[^ ]*[a-z])(?=[^ ]*[0-9])[a-z0-9_.\-]+$/;
  const isShape = t => shapeRe.test(t) && !names.has(t);
  T.forEach((ts, i) => { for (const t of new Set(ts || [])) if (isShape(t) && df.get(t) >= 2) { if (!items.has(t)) items.set(t, []); items.get(t).push(i); } });
  const sets = new Map();
  const tagSet = i => { let x = sets.get(i); if (!x) sets.set(i, x = new Set((T[i] || []).filter(t => df.get(t) >= 2))); return x; };
  const lonely = t => {
    const it = items.get(t);
    if (!it || it.length < 2 || it.length > 400 || /^(\d0|1\d\d0|20\d0)s$/.test(t)) return false;
    let pairs = 0, alone = 0;
    for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) {
      pairs++;
      const A = tagSet(it[a]), B = tagSet(it[b]);
      let other = false;
      for (const x of A) if (x !== t && B.has(x)) { other = true; break; }
      if (!other) alone++;
    }
    return alone >= 0.8 * pairs;
  };
  const userNames = new Set();
  for (const u of users) for (const v of [u, u.replace(/[-_]+/g, ' ')]) if (v.length >= 3) userNames.add(v);
  const rule = test => {
    const tags = new Set([...df.keys()].filter(test));
    const list = [...tags].sort((a, b) => df.get(b) - df.get(a) || (a < b ? -1 : 1));
    return { tags, distinct: tags.size, often: list.filter(t => df.get(t) >= 2).length, uses: list.reduce((a, t) => a + df.get(t), 0),
      examples: list.slice(0, 25).map(t => `${t} (${df.get(t)})`) };
  };
  return { shape: rule(isShape), users: rule(t => userNames.has(t) && !names.has(t)), lonely: rule(lonely) };
}
// what leaving a rule's tags out does to the tag links: { links, lost, gained, itemsChanged }
export function compareLinks(A, B) {
  let lost = 0, gained = 0;
  for (const k of A.links.keys()) if (!B.links.has(k)) lost++;
  for (const k of B.links.keys()) if (!A.links.has(k)) gained++;
  let changed = 0;
  for (let i = 0; i < A.best.length; i++) { const a = A.best[i].map(x => x[1]).join(','), b = B.best[i].map(x => x[1]).join(','); if (a !== b) changed++; }
  return { links: B.links.size, lost, gained, itemsChanged: changed };
}
