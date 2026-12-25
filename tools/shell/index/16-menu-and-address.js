// The Stories screen's three sets of cards (v188; the owner, 23 November 2026: "add one card at the end called experiments
// that opens another cards arch menu with the hidden and experimental things that are not in the main menu"), the same
// on the page (HOST.cards) and in the headset (the card arch: cards(), built again as HOST.listRev changes): the main
// one (HOST.list, then a card Experiments), the Experiments one (the story packages with list "experiments" in their
// story.json, then a card Earlier experiments and a card back to the main one) and, since v404, the earlier one (the owner,
// 24 December 2026: "add a new card for old stories under experiments and move most of what we currently have in
// experiments into that"): the Experiments packages whose story.json also says "earlier": true, the link cards and
// developer mode's, then a card back to Experiments. Which one shows is this device's (never in a room's state); a story
// started from any of them brings its own set back the next time the Stories screen opens (follow). The cards' keys,
// experiments, earlier and stories, are words the address uses (#experiments and #earlier open the Stories screen on
// that set). To everything but these cards an earlier experiment is an experiment (HOST.packages.experiments(),
// HOST.stories(), a shared room's lists)
HOST.menu = (function () {
  const M = { at: 'main' };
  const EXP = { key: 'experiments', menu: 'experiments', kick: 'More to explore', title: 'Experiments', col: '#c9a6ff',
    desc: 'Stories told again with every picture new, still being worked on.', len: 'Opens more cards' };
  const EARLIER = { key: 'earlier', menu: 'earlier', kick: 'More to explore', title: 'Earlier experiments', col: '#c9a6ff',
    desc: 'The experiments before these: first tries, tests, starters and tools. They work as the stories do.', len: 'Opens more cards' };
  const BACK = { key: 'stories', menu: 'main', kick: 'Back', title: 'Network stories', col: '#46d9ff',
    desc: 'Back to the main stories.', len: 'Opens the main cards' };
  // (the earlier set's last card: the Experiments card's key, so a press opens that set as from the main one; back: its arrow)
  const BACKX = { key: 'experiments', menu: 'experiments', back: true, kick: 'Back', title: 'Experiments', col: '#46d9ff',
    desc: 'Back to the experiments.', len: 'Opens the Experiments cards' };
  // (v200: cards on the Experiments set, on the earlier one since v404, that open a page at an address, not a story package:
  // the studio, and the studio on its tracker guide, visiting. Each has a key of its own, never a story's; it is no story either: HOST.stories(),
  // Arrange all and a room's Add never see it. A link opens its page with its address's words, which the page reads as it
  // starts: the studio's &scenes, &scene and &visit)
  const LINKS = [
    { key: 'studio-card', menu: 'link', open: 'studio', tail: '', kick: 'Make your own', title: 'Studio', col: '#ffb43b',
      desc: 'Your own models, sounds and trigger cubes placed life size in the room. Its Scene pane opens the example scenes.', len: 'Opens the studio' },
    { key: 'tracker-guide', menu: 'link', open: 'studio', tail: '&scenes=examples&scene=tracker-guide&visit', kick: 'Trackers', title: 'Tracker guide', col: '#3ee0c8',
      desc: 'Ways to wear trackers, from eleven on the whole body to a headset alone, each on a robot that moves as a performer would. Walk round the stands.', len: 'A studio scene, about 15 m to walk' },
  ];
  // (v230; the owner, 28 November 2026: "can you add these as a story card under experiments when dev mode is on?") Two
  // cards on the earlier set while developer mode is on, after the links and before the card back: the performance
  // run's two parts (perfrun.js, HOST.perfRun). No stories and no pages: a press starts the part as #perfrun or #handson
  // does (its card asks Enter VR, Enter AR or this page; in a headset session it begins at once; in a shared room it
  // refuses), and like the links they are never in HOST.stories(), Arrange all, a room's Add or the packages. The length
  // is perfrun.js's own estimate (minutes()), known once the file has come: it is asked for as the cards first show, and
  // the cards are made again when it is here. Each draws its own small picture (svg, the page's card; the arch draws none)
  const prLen = part => { const P = HOST.perfRun, m = P && P.minutes ? Math.round(+P.minutes(part)) : 0; return m > 0 ? 'About ' + m + (m === 1 ? ' minute' : ' minutes') + (part === 'hands' ? ', with you' : ', by itself') : 'Developer mode'; };
  const TOOLS = [
    { key: 'perfrun-card', menu: 'link', run: 'run', kick: 'Developer mode', title: 'Performance run', col: '#9dff6a',
      desc: 'Plays every story and some studio scenes by itself, chapter by chapter, and measures every frame.', get len() { return prLen('run'); },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#9dff6a" stroke-opacity=".45"/><path d="M9 30A13 13 0 0 1 35 30" fill="none" stroke="#3c5072" stroke-width="4" stroke-linecap="round"/><path d="M9 30A13 13 0 0 1 28.5 18.74" fill="none" stroke="#9dff6a" stroke-width="4" stroke-linecap="round"/><path d="M22 30L29.5 21.5" stroke="#e7eef8" stroke-width="2.4" stroke-linecap="round"/><circle cx="22" cy="30" r="3" fill="#e7eef8"/><path d="M9 37.5h26" stroke="#9dff6a" stroke-width="1.6" stroke-dasharray="2.2 2.2" stroke-opacity=".7"/></svg>' },
    { key: 'handson-card', menu: 'link', run: 'hands', kick: 'Developer mode', title: 'Hands-on test', col: '#ff9ec4',
      desc: 'One card at a time asks you to do what only a person can: the panel, the menu, the grip, the sticks, walking about.', get len() { return prLen('hands'); },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#ff9ec4" stroke-opacity=".45"/><rect x="14" y="19" width="8" height="18" rx="4" fill="#4a5874" transform="rotate(-14 18 28)"/><circle cx="17" cy="14.5" r="7.5" fill="none" stroke="#9db4ff" stroke-width="3"/><circle cx="17" cy="14.5" r="2.4" fill="#e7eef8"/><path d="M26 29l4 4 8-9" fill="none" stroke="#ff9ec4" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    // (v232: the headset bench, bench.js: a press switches bench mode on or off on this device)
    { key: 'bench-card', menu: 'link', bench: true, kick: 'Developer mode', title: 'Headset bench', col: '#ffb43b',
      desc: 'Lets the cloud run tests on this device by itself: open stories, measure, take pictures. Never in a shared room.', get len() { return HOST.bench && HOST.bench.on() ? 'On: press to switch off' : 'Off: press to switch on'; },
      svg: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="8" fill="#10223a" stroke="#ffb43b" stroke-opacity=".45"/><rect x="8" y="14" width="28" height="14" rx="7" fill="#3c5072"/><circle cx="16" cy="21" r="4" fill="#ffb43b"/><circle cx="28" cy="21" r="4" fill="#ffb43b"/><path d="M14 33h16" stroke="#9db4ff" stroke-width="3" stroke-linecap="round"/><path d="M22 6v6" stroke="#ffb43b" stroke-width="3" stroke-linecap="round"/></svg>' },
  ];
  // (the developer tools as folders, plan row MR, row 10, step 4: the performance run is a developer tool in extras/perfrun/,
  // and its two cards show only while the extras' index lists it, HOST.extras.listed: a copy without the folder offers
  // neither. Its load waits for the index, so the cards are made again once it is read, whether the run came or not)
  const NORUN = TOOLS.filter(l => !l.run);
  const tools = () => {
    if (!(HOST.dev && HOST.dev.on())) return [];
    if (!HOST.perfRun && !M.prAsked && HOST.mods) { M.prAsked = true; HOST.mods.load('perfRun').then(() => { HOST.listRev++; if (HOST.cards) HOST.cards(); }); }   // (its length)
    return HOST.extras && HOST.extras.listed && HOST.extras.listed('perfRun') ? TOOLS : NORUN;
  };
  const exps = () => (HOST.packages ? HOST.packages.experiments() : []);
  const old = m => m.earlier === true;   // (story.json's "earlier": true, HOST.packages)
  const which = key => (key === EXP.key || key === EARLIER.key ? key : 'main');
  // (plan row AC) the stories switched off in the shared room this device is in (shared.js, the room's storiesoff key: a Set,
  // or null outside such a room, and on a page that is at no All stories circle: its own pick there is its own): their cards
  // are left out of every set, here and in the headset (the studio's two cards with the studio); with every one off there is
  // no card at all, and the Stories screen says so (none)
  const offs = () => { const f = HOST.collab && HOST.collab.cardsOff ? HOST.collab.cardsOff() : null; return f && f.size ? f : null; };
  const api = {
    get at() { return M.at; },
    // a card of the menu itself (not a story)
    is: key => key === EXP.key || key === EARLIER.key || key === BACK.key,
    // a card that opens a page at an address (LINKS), or undefined
    link: key => LINKS.find(l => l.key === key) || TOOLS.find(l => l.key === key),
    // open a link card's page: its address first (the page reads it as it starts), then the page; the page already on
    // show is started again, so it reads the new address. In a shared room the page is started as any story there
    go(key) {
      const l = api.link(key), meta = l && l.open && HOST.meta(l.open);
      if (l && l.run) { HOST.mods.load('perfRun').then(P => { if (P && P.start) P.start({ part: l.run }); }); return true; }   // (developer mode's: the performance run)
      if (l && l.bench) { HOST.mods.load('bench').then(Bn => { if (Bn) { Bn.set(!Bn.on(), 'bench mode was switched off'); HOST.listRev++; if (HOST.cards) HOST.cards(); } }); return true; }   // (and the headset bench: bench.js)
      if (!meta || HOST.busy) return false;
      M.link = l.open;   // (its page is on this set of cards: the Stories screen opens on it again, follow)
      if (HOST.collab && HOST.collab.joined) { HOST.start(l.open); return true; }
      const h = '#' + l.open + l.tail;
      if (HOST.curKey === l.open && HOST.cur) HOST.rerun(meta, h).then(ok => { if (ok) HOST.closePicker(); }); else HOST.start(l.open, h);   // (v246: a newer file first, HOST.rerun)
      return true;
    },
    // the set a story's card is in
    of: key => { const m = exps().find(m => m.key === key); return (m ? old(m) : key === M.link) ? 'earlier' : m ? 'experiments' : 'main'; },
    // the cards of the set on show: stories, then the cards to the other sets (none to an empty one)
    cards: () => {
      const f = offs(), ex = f ? exps().filter(m => !f.has(m.key)) : exps(), ln = LINKS.filter(l => HOST.meta(l.open) && !(f && f.has(l.open)));
      if (M.at === 'earlier') return ex.filter(old).concat(ln, tools(), [BACKX]);
      if (M.at === 'experiments') return ex.filter(m => !old(m)).concat(ex.some(old) || ln.length || (HOST.dev && HOST.dev.on()) ? [EARLIER] : [], [BACK]);
      return (f ? HOST.list.filter(m => !f.has(m.key)) : HOST.list).concat(ex.length || (f && ln.length) ? [EXP] : []);
    },
    // every story switched off in this shared room (AC): no card in any set (kept until the list or the room's key
    // changes: the headset's Stories screen asks it as it draws, and a new list a frame would be garbage)
    none: () => {
      const f = offs();
      if (!f) return false;
      if (M.noneF !== f || M.noneRev !== HOST.listRev) { M.noneF = f; M.noneRev = HOST.listRev; M.none = !HOST.list.some(m => !f.has(m.key)) && !exps().some(m => !f.has(m.key)) && !LINKS.some(l => HOST.meta(l.open) && !f.has(l.open)); }
      return M.none;
    },
    title: () => (M.at === 'earlier' ? EARLIER.title : M.at === 'experiments' ? EXP.title : api.none() ? 'No stories here' : 'Network stories'),
    // show another set (a card's key or 'main' / 'experiments' / 'earlier'): both Stories screens change at once
    open(key) {
      const w = which(key);
      if (w === M.at) return false;
      M.at = w; HOST.listRev++;
      if (HOST.cards) HOST.cards();
      if (HOST.onStories || HOST.picking) HOST.setUrl(true); else HOST.chrome(false);
      if (HOST.picking) setTimeout(() => { const c = document.querySelector('#picker .card'); if (c) c.focus(); }, 0);
      return true;
    },
    follow(key) { api.open(api.of(key)); },
  };
  return api;
})();
// the address says where you are, so it can be shared: #stories on the Stories
// screen (page or headset), #<key> in a story (#airports, #pet ...); in a shared
// room #s=XYZ (the same on every headset there: Quest shared spaces are per page URL). It replaces the address, except
// how = 'push' (the page's Stories screen closing onto a story: an entry of its own, so the back button comes back) and
// 'back' (the Stories screen opened over such an entry: back to the one under it), HOST.hist.
// (v273) In a headset session the page is not seen, and a new address or title there made the browser miss the next
// frame (17 to 20 ms on the Quest 3, its own work after the call, at every opening and closing of a story's Stories
// screen: docs/headset-runs-2026-12-03.md, part 9): the address and the title wait for the session's end (HOST.urlLater,
// written by the end listener of HOST.xr.request); onStories changes at once, and a shared room's address goes at once
// too, into or out of one (Quest shared spaces go by the page's address; while in one the address is the room's and does
// not change); how = 'push' or 'back' are a replace in a session anyway (HOST.hist: no entries while one runs), so only
// whether it was the Stories screen is kept; how = 'now': at once (the shell's own Stories
// screen as its session starts, HOST.home.enterBare: no frame drawn yet)
HOST.urlLater = null;
// the address for where you are (the Stories screen or the story), as setUrl writes it; (v273) a developer note taken in a
// session reads it too (notes.js), the page's own address waiting for the session's end
HOST.addr = function (stories) {
  return (this.collab && this.collab.hash()) || (stories ? (this.menu.at === 'main' ? '#stories' : '#' + this.menu.at) : '#' + this.curKey + (this.arrange ? this.arrange.tail(this.curKey) : ''));
};
HOST.setUrl = function (stories, how) {
  this.onStories = !!stories;   // (the Stories screen, page or headset: no story on show, for the menu's Panels row)
  const h = this.addr(stories);
  const room = h !== location.hash && (/^#s=/.test(h) || /^#s=/.test(location.hash));
  if (this.session && how !== 'now' && !room) { this.urlLater = !!stories; return; }
  this.urlLater = null;
  if (!(how && this.hist[how] && this.hist[how](h))) this.hist.replace(h);
  this.chrome(stories);
};
// the title in the tab and the top bar: the app on the Stories screen, the story inside a story
HOST.chrome = function (stories) {
  // (no count of stories anywhere: "just say network stories, no number needed", the owner, 23 November 2026)
  const meta = this.meta(this.curKey), app = stories || !meta, at = this.menu.at;
  document.body.classList.toggle('nostory', !this.curKey);   // (v219: the start page, no story started: nothing to play or explore)
  // (a story in another language than story.json's gives its own name: its words hook, null or absent for meta's)
  let W = null;
  if (!app && this.cur && typeof this.cur.words === 'function') { try { W = this.cur.words(); } catch (e) { this.storyFault('words', e); } }
  W = W || meta;
  document.title = app ? this.menu.title() : W.page;
  document.querySelector('#top .brand').innerHTML = app ? `Networks<span>${at === 'earlier' ? 'earlier experiments' : at === 'experiments' ? 'experiments' : 'the stories'}</span>` : `${W.brand}<span>${W.sub}</span>`;
  document.getElementById('pickTitle').textContent = this.menu.title();
  document.querySelector('#picker .lede').textContent = at === 'earlier' ? 'First tries, short pieces, tests and tools. The last card goes back.'
    : at === 'experiments' ? 'Stories told again with every picture new. The last cards open the earlier experiments and go back.'
    : 'The same ideas, very different networks. Each story takes a few minutes, then it is yours to explore.';
};
// how many stories, in words up to twenty; an entry with intro (the tutorial) is not counted. Shown nowhere since v188 (no
// count of stories): kept for story packages built before it, whose headset Stories screen still says it
HOST.count = function () {
  const n = this.list.filter(s => !s.intro).length;
  return ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
    'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n - 1] || String(n);
};
